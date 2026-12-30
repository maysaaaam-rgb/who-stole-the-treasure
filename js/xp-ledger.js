/**
 * ENGLISH ADVENTURE ACADEMY — DEEP XP LEDGER & CLOUD RECONCILIATION MODULE
 *
 * Single source of truth for:
 *   1. XP Ledger mutations (`delta`, `absolute`, `void`, `restore`, `update`)
 *   2. Strict `sourceId` duplicate protection
 *   3. XP Intent tracking (`delta` vs `absolute`, 30-second TTL) & cloud reconciliation
 *   4. Persistence Adapter seam (`createSupabasePersistenceAdapter`, `createMemoryPersistenceAdapter`)
 *
 * Pure ES6+ UMD module — runs identically in browser `<script>` and headless Node `node --test`.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAAXpLedger = api;
    var sharedIntents = api.createIntentTracker();
    root.EAAXpIntents = sharedIntents;
    if (!root.markXpIntent) {
      root.markXpIntent = function (studentOrId, intent) {
        sharedIntents.markIntent(studentOrId, intent);
      };
    }
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var INTENT_TTL_MS = 30000;

  function toStudentKey(studentOrId) {
    if (studentOrId == null) return '';
    if (typeof studentOrId === 'object') {
      return studentOrId.id != null ? String(studentOrId.id) : '';
    }
    return String(studentOrId);
  }

  function resolveLedgerType(explicitType, category, source, reason) {
    var allowed = ['homework', 'quiz', 'participation', 'badge', 'behavior', 'game', 'manual_edit'];
    if (explicitType && allowed.indexOf(String(explicitType)) !== -1) return String(explicitType);
    if (category === 'needs_work') return 'behavior';
    var combined = (String(source || '') + ' ' + String(reason || '')).toLowerCase();
    if (combined.indexOf('homework') !== -1 || combined.indexOf('quest') !== -1) return 'homework';
    if (combined.indexOf('quiz') !== -1 || combined.indexOf('test') !== -1) return 'quiz';
    if (combined.indexOf('badge') !== -1 || combined.indexOf('milestone') !== -1) return 'badge';
    if (combined.indexOf('game') !== -1) return 'game';
    return 'participation';
  }

  function setTxAmount(tx, xp) {
    tx.amount = xp;
    tx.points = xp;
    tx.xpAmount = xp;
    tx.xp = xp;
    return tx;
  }

  function makeHistoryEntry(tx, nowDate, balanceAfter) {
    return {
      id: tx.id,
      amount: tx.amount,
      type: tx.type,
      reason: tx.reason,
      date: nowDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      time: nowDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: tx.timestamp,
      balanceAfter: balanceAfter
    };
  }

  function createIntentTracker(clockFn) {
    var nowFn = typeof clockFn === 'function' ? clockFn : function () { return Date.now(); };
    var intents = Object.create(null);
    var seq = 0;

    function prune(key) {
      var now = nowFn();
      var list = (intents[key] || []).filter(function (e) { return (now - e.at) < INTENT_TTL_MS; });
      if (!list.length) {
        delete intents[key];
        return [];
      }
      intents[key] = list;
      return list;
    }

    function markIntent(studentOrId, intent) {
      var key = toStudentKey(studentOrId);
      if (!key || !intent) return;
      var now = nowFn();
      var list = prune(key);
      var id = 'xpi-' + now + '-' + (++seq);
      if (intent.absolute) {
        intents[key] = [{ id: id, at: now, absolute: true, delta: 0 }];
      } else {
        list.push({ id: id, at: now, absolute: false, delta: Number(intent.delta) || 0, target: undefined });
        intents[key] = list;
      }
    }

    function getIntent(studentOrId) {
      var key = toStudentKey(studentOrId);
      if (!key) return null;
      var list = prune(key);
      if (!list.length) return null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].absolute) return list[i];
      }
      var totalDelta = 0;
      for (var j = 0; j < list.length; j++) {
        totalDelta += Number(list[j].delta) || 0;
      }
      return {
        absolute: false,
        delta: totalDelta,
        at: list[list.length - 1].at,
        entries: list
      };
    }

    function reconcileCloudXp(studentOrId, localXp, cloudXp) {
      var local = Math.max(0, Number(localXp) || 0);
      var cloud = Math.max(0, Number(cloudXp) || 0);
      var intent = getIntent(studentOrId);
      if (!intent) return Math.max(local, cloud);
      if (intent.absolute) return local;

      var list = intent.entries || [];
      var unresolved = [];
      var hasResolved = false;
      var lastResolved = 0;
      var lastResolvedDelta = 0;
      for (var i = 0; i < list.length; i++) {
        if (typeof list[i].target === 'number') {
          hasResolved = true;
          lastResolved = list[i].target;
          lastResolvedDelta = Number(list[i].delta) || 0;
        } else {
          unresolved.push(list[i]);
        }
      }
      if (!unresolved.length) {
        if (!hasResolved) return Math.max(local, cloud);
        // Most recent resolved target wins; only allow cloud growth when last operation was positive.
        return lastResolvedDelta > 0 ? Math.max(lastResolved, cloud) : lastResolved;
      }
      var pendingDelta = 0;
      for (var j = 0; j < unresolved.length; j++) {
        pendingDelta += Number(unresolved[j].delta) || 0;
      }
      var base = hasResolved
        ? (pendingDelta < 0 ? lastResolved : Math.max(cloud, lastResolved))
        : cloud;
      var viaCloud = Math.max(0, base + pendingDelta);
      var resolved = pendingDelta >= 0 ? Math.max(local, viaCloud) : viaCloud;
      for (var k = 0; k < unresolved.length; k++) {
        unresolved[k].target = resolved;
      }
      return resolved;
    }

    return {
      markIntent: markIntent,
      getIntent: getIntent,
      reconcileCloudXp: reconcileCloudXp,
      clear: function () { intents = Object.create(null); }
    };
  }

  function createMemoryPersistenceAdapter(opts) {
    var options = opts || {};
    var canWriteFn = typeof options.canWrite === 'function' ? options.canWrite : function () { return true; };
    var savedStudents = [];
    var savedTransactions = [];

    return {
      savedStudents: savedStudents,
      savedTransactions: savedTransactions,
      canWrite: canWriteFn,
      saveStudent: function (student) {
        if (!canWriteFn()) return Promise.resolve({ success: false, paused: true });
        savedStudents.push(Object.assign({}, student));
        return Promise.resolve({ success: true });
      },
      saveXPTransaction: function (tx) {
        if (!canWriteFn()) return Promise.resolve({ success: false, paused: true });
        savedTransactions.push(Object.assign({}, tx));
        return Promise.resolve({ success: true });
      }
    };
  }

  function createSupabasePersistenceAdapter(getSupabaseFn) {
    function getClient() {
      return typeof getSupabaseFn === 'function' ? getSupabaseFn() : null;
    }
    return {
      canWrite: function () {
        var sb = getClient();
        return !!(sb && sb.isConfigured && (!sb._canWriteTeacherCloud || sb._canWriteTeacherCloud()));
      },
      saveStudent: function (student) {
        var sb = getClient();
        if (!sb || !sb.isConfigured || !student) return Promise.resolve({ success: false });
        return sb.saveStudent(student).catch(function (err) { return { success: false, error: err && err.message }; });
      },
      saveXPTransaction: function (tx) {
        var sb = getClient();
        if (!sb || !sb.isConfigured || !tx) return Promise.resolve({ success: false });
        return sb.saveXPTransaction(tx).catch(function (err) { return { success: false, error: err && err.message }; });
      }
    };
  }

  function createLedger(deps) {
    var d = deps || {};
    var nowFn = typeof d.clock === 'function' ? d.clock : function () { return Date.now(); };
    var intents = d.intents || createIntentTracker(nowFn);
    var persistence = d.persistence || null;
    var onBeforePersist = typeof d.onBeforePersist === 'function' ? d.onBeforePersist : null;
    var resolveTypeFn = typeof d.resolveType === 'function' ? d.resolveType : resolveLedgerType;

    function getTxList() {
      var list = d.getTransactions ? d.getTransactions() : null;
      if (!Array.isArray(list)) {
        list = [];
        if (d.setTransactions) d.setTransactions(list);
      }
      return list;
    }

    function persist(tx, student) {
      if (!persistence) return;
      if (persistence.canWrite && !persistence.canWrite()) return;
      if (tx && typeof persistence.saveXPTransaction === 'function') {
        Promise.resolve(persistence.saveXPTransaction(tx)).catch(function () {});
      }
      if (student && typeof persistence.saveStudent === 'function') {
        Promise.resolve(persistence.saveStudent(student)).catch(function () {});
      }
    }

    function buildTransaction(student, xp, fields, nowDate, balanceAfter) {
      var tx = {
        id: fields.id || ('tx_' + nowDate.getTime() + '_' + Math.random().toString(36).slice(2, 6)),
        studentId: student.id,
        skillId: fields.skillId || null,
        type: fields.type,
        reason: fields.reason,
        category: fields.category,
        icon: fields.icon,
        date: fields.date || nowDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: fields.timestamp || nowDate.toISOString(),
        teacherId: fields.teacherId || fields.createdBy || 'Teacher',
        createdBy: fields.createdBy || fields.teacherId || fields.source || 'Teacher',
        source: fields.source || 'teacher_feedback',
        classId: fields.classId || student.classId || student.class || null,
        sourceId: fields.sourceId || null,
        balanceAfter: balanceAfter,
        status: 'active'
      };
      return setTxAmount(tx, xp);
    }

    function applyBalanceAndHistory(student, nextXp, tx, nowDate) {
      student.xp = nextXp;
      student.totalXP = nextXp;
      student.xpUpdatedAt = nowDate.toISOString();
      if (tx) {
        tx.balanceAfter = nextXp;
        getTxList().push(tx);
        if (!Array.isArray(student.xpHistory)) student.xpHistory = [];
        student.xpHistory.unshift(makeHistoryEntry(tx, nowDate, nextXp));
      }
    }

    function finishMutation(kind, student, tx, shouldPersistStudent) {
      if (onBeforePersist) onBeforePersist({ kind: kind, student: student, tx: tx });
      persist(tx, shouldPersistStudent !== false ? student : null);
    }

    function applyDelta(cmd) {
      var student = d.getStudent ? d.getStudent(cmd.studentId) : null;
      if (!student) return null;

      var txs = getTxList();
      var xp = parseInt(cmd.amount, 10) || 0;
      var category = cmd.category || (xp < 0 ? 'needs_work' : 'positive');
      var resolvedType = resolveTypeFn(cmd.type, category, cmd.source, cmd.reason);

      if (cmd.sourceId) {
        var existing = txs.find(function (t) {
          return (t.studentId === cmd.studentId || t.studentId === student.id ||
            (student.studentIdNumber && t.studentId === student.studentIdNumber)) &&
            t.sourceId === cmd.sourceId &&
            t.status !== 'voided';
        });
        if (existing) {
          return {
            success: false,
            duplicate: true,
            transaction: existing,
            student: student,
            newTotalXP: Number(student.xp) || 0,
            reason: existing.reason,
            amount: existing.amount,
            points: existing.points,
            xp: existing.xp
          };
        }
      }

      var nowDate = new Date(nowFn());
      var updatedXP = Math.max(0, (Number(student.xp) || 0) + xp);
      var tx = buildTransaction(student, xp, {
        id: cmd.id,
        skillId: cmd.skillId,
        type: resolvedType,
        reason: cmd.reason || (xp >= 0 ? 'Positive Classroom Contribution' : 'Needs Focus'),
        category: category,
        icon: cmd.icon || (xp > 0 ? '⭐' : '💭'),
        date: cmd.date,
        timestamp: cmd.timestamp,
        teacherId: cmd.teacherId,
        createdBy: cmd.createdBy,
        source: cmd.source,
        classId: cmd.classId,
        sourceId: cmd.sourceId
      }, nowDate, updatedXP);

      applyBalanceAndHistory(student, updatedXP, tx, nowDate);
      intents.markIntent(student, cmd.isAbsolute ? { absolute: true } : { delta: xp });
      finishMutation('delta', student, tx, true);

      return {
        success: true,
        duplicate: false,
        transaction: tx,
        student: student,
        newTotalXP: updatedXP,
        reason: tx.reason,
        amount: xp,
        points: xp,
        xp: xp
      };
    }

    function applyAbsolute(cmd) {
      var student = d.getStudent ? d.getStudent(cmd.studentId) : null;
      if (!student) return null;

      var parsedXP = Math.max(0, parseInt(cmd.targetXP, 10) || 0);
      var before = (cmd.oldXP != null) ? Math.max(0, Number(cmd.oldXP) || 0) : Math.max(0, Number(student.xp) || 0);
      var delta = parsedXP - before;
      var nowDate = new Date(nowFn());

      var tx = delta !== 0 ? buildTransaction(student, delta, {
        id: 'tx_edit_' + nowDate.getTime() + '_' + Math.random().toString(36).slice(2, 6),
        type: 'manual_edit',
        reason: (cmd.reason || 'Teacher manual edit') + ' (edit ' + before + ' → ' + parsedXP + ' XP)',
        category: delta > 0 ? 'positive' : 'needs_work',
        icon: '✏️',
        teacherId: cmd.teacherId || 'Teacher',
        createdBy: cmd.createdBy || 'Teacher',
        source: cmd.source || 'Teacher'
      }, nowDate, parsedXP) : null;

      applyBalanceAndHistory(student, parsedXP, tx, nowDate);
      intents.markIntent(student, { absolute: true });
      finishMutation('absolute', student, tx, true);

      return {
        success: true,
        transaction: tx,
        student: student,
        newTotalXP: parsedXP,
        delta: delta
      };
    }

    function applyVoidToggle(cmd, makeVoided) {
      var txs = getTxList();
      var tx = txs.find(function (t) { return t.id === cmd.txId; });
      if (!tx) return { success: false };
      if (makeVoided && tx.status === 'voided') return { success: true, alreadyVoided: true, transaction: tx };
      if (!makeVoided && tx.status !== 'voided') return { success: true, alreadyActive: true, transaction: tx };

      var nowIso = new Date(nowFn()).toISOString();
      if (makeVoided) {
        tx.status = 'voided';
        tx.isVoided = true;
        tx.voidReason = cmd.voidReason || 'Removed by teacher';
        tx.voidedAt = nowIso;
      } else {
        tx.status = 'active';
        tx.isVoided = false;
        delete tx.voidReason;
        delete tx.voidedAt;
      }

      var student = d.getStudent ? d.getStudent(tx.studentId) : null;
      if (student) {
        if (Array.isArray(student.xpHistory)) {
          var h = student.xpHistory.find(function (e) { return e.id === cmd.txId; });
          if (h) {
            h.status = tx.status;
            h.isVoided = tx.isVoided;
            if (makeVoided) {
              h.voidReason = tx.voidReason;
              h.voidedAt = nowIso;
            } else {
              delete h.voidReason;
              delete h.voidedAt;
            }
          }
        }
        var signedDelta = (makeVoided ? -1 : 1) * (Number(tx.amount) || 0);
        student.xp = Math.max(0, (Number(student.xp) || 0) + signedDelta);
        student.totalXP = student.xp;
        student.xpUpdatedAt = nowIso;
        intents.markIntent(student, { delta: signedDelta });
      }

      finishMutation(makeVoided ? 'void' : 'restore', student, tx, true);
      return { success: true, transaction: tx, student: student };
    }

    function applyUpdate(cmd) {
      var txs = getTxList();
      var tx = txs.find(function (t) { return t.id === cmd.txId; });
      if (!tx) return { success: false };
      var updates = cmd.updates || {};
      var oldAmt = Number(tx.amount) || 0;
      var nextAmt = updates.amount !== undefined ? (parseInt(updates.amount, 10) || 0) : oldAmt;
      var delta = nextAmt - oldAmt;

      setTxAmount(tx, nextAmt);
      if (updates.reason !== undefined) tx.reason = updates.reason;
      if (updates.category !== undefined) tx.category = updates.category;
      if (updates.skillId !== undefined) tx.skillId = updates.skillId;
      if (updates.icon !== undefined) tx.icon = updates.icon;
      tx.updatedAt = new Date(nowFn()).toISOString();

      var student = d.getStudent ? d.getStudent(tx.studentId) : null;
      var studentChanged = false;
      if (student) {
        if (tx.status !== 'voided' && delta !== 0) {
          student.xp = Math.max(0, (Number(student.xp) || 0) + delta);
          student.totalXP = student.xp;
          student.xpUpdatedAt = tx.updatedAt;
          tx.balanceAfter = student.xp;
          intents.markIntent(student, { delta: delta });
          studentChanged = true;
        }
        if (Array.isArray(student.xpHistory)) {
          var h = student.xpHistory.find(function (e) { return e.id === cmd.txId; });
          if (h) {
            h.amount = nextAmt;
            if (updates.reason !== undefined) h.reason = updates.reason;
            if (studentChanged) h.balanceAfter = student.xp;
          }
        }
      }

      finishMutation('update', student, tx, studentChanged);
      return { success: true, transaction: tx, student: student, delta: delta };
    }

    function applyMutation(cmd) {
      if (!cmd || !cmd.kind) return null;
      if (cmd.kind === 'delta') return applyDelta(cmd);
      if (cmd.kind === 'absolute') return applyAbsolute(cmd);
      if (cmd.kind === 'void') return applyVoidToggle(cmd, true);
      if (cmd.kind === 'restore') return applyVoidToggle(cmd, false);
      if (cmd.kind === 'update') return applyUpdate(cmd);
      return null;
    }

    return {
      applyMutation: applyMutation,
      markIntent: intents.markIntent,
      getIntent: intents.getIntent,
      reconcileCloudXp: intents.reconcileCloudXp
    };
  }

  return {
    INTENT_TTL_MS: INTENT_TTL_MS,
    resolveLedgerType: resolveLedgerType,
    createIntentTracker: createIntentTracker,
    createMemoryPersistenceAdapter: createMemoryPersistenceAdapter,
    createSupabasePersistenceAdapter: createSupabasePersistenceAdapter,
    createLedger: createLedger
  };
});
