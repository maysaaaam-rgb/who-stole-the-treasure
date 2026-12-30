/**
 * ENGLISH ADVENTURE ACADEMY — GAME XP INBOX & ACTIVE ROSTER MODULE
 *
 * Single durable seam between standalone classroom games (2D, 3D, AR, Lantern Floor)
 * and the platform XP Ledger:
 *   - `enqueueGameXp(entries, opts)` writes validated entries to `eaa_games_points_inbox`
 *     (deduplicating against both queued and already-drained IDs) and notifies open tabs
 *     via `BroadcastChannel('eaa_games_xp')`.
 *   - `drainGameInbox(opts)` drains entries with strict idempotency (`DONE_KEY`) and
 *     routes each entry once into the XP Ledger (never dropping failed awards).
 *   - `resolveClassPupils(opts)` resolves active cohort pupils across parent/opener
 *     `schoolStore` or standalone `localStorage['eaa_master_school_v6']`.
 *   - `awardActiveClass(opts)` awards all active cohort pupils idempotently per `runId`.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAAGameXpInbox = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var INBOX_KEY = 'eaa_games_points_inbox';
  var DONE_KEY = 'eaa_games_points_done_v1';
  var MASTER_STORE_KEY = 'eaa_master_school_v6';
  var CHANNEL_NAME = 'eaa_games_xp';
  var MAX_DONE_HISTORY = 400;
  var RETENTION_MS = 7 * 86400000;

  function getDefaultStorage() {
    try {
      if (root && root.localStorage) return root.localStorage;
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) {}
    return null;
  }

  function readJson(storage, key, fallback) {
    if (!storage) return fallback;
    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(storage, key, value) {
    if (!storage) return false;
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clampAmount(raw) {
    return Math.max(1, Math.min(3000, Math.round(Number(raw) || 0)));
  }

  function isRealCohort(c) {
    if (!c || c.archived) return false;
    var g = String(c.grade || '').toLowerCase();
    return g !== 'system' && g !== 'sync';
  }

  function filterActiveCohortPupils(students, classId) {
    if (!Array.isArray(students)) return [];
    return students.filter(function (s) {
      if (!s || !s.id || s.archived) return false;
      if (!classId) return true;
      return s.classId === classId || s.class === classId;
    });
  }

  function broadcastInboxPing(channelFactory) {
    try {
      var ctor = channelFactory || (typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null);
      if (!ctor) return;
      var bc = new ctor(CHANNEL_NAME);
      bc.postMessage({ type: 'eaa:xp-inbox-updated', ts: Date.now() });
      if (typeof bc.close === 'function') bc.close();
    } catch (e) {}
  }

  function enqueueGameXp(entries, opts) {
    var options = opts || {};
    var storage = options.storage || getDefaultStorage();
    var nowFn = typeof options.clock === 'function' ? options.clock : function () { return Date.now(); };
    var list = Array.isArray(entries) ? entries : (entries ? [entries] : []);
    if (!list.length || !storage) return { queued: 0, entries: [] };

    var inbox = readJson(storage, INBOX_KEY, []);
    if (!Array.isArray(inbox)) inbox = [];
    var doneList = readJson(storage, DONE_KEY, []);
    if (!Array.isArray(doneList)) doneList = [];

    var knownIds = Object.create(null);
    for (var i = 0; i < inbox.length; i++) {
      if (inbox[i] && inbox[i].id) knownIds[inbox[i].id] = 1;
    }
    for (var d = 0; d < doneList.length; d++) {
      if (doneList[d]) knownIds[doneList[d]] = 1;
    }

    var added = [];
    var now = nowFn();
    for (var j = 0; j < list.length; j++) {
      var raw = list[j];
      if (!raw || !raw.studentId) continue;
      var id = String(raw.id || ('game_' + now + '_' + j + '_' + raw.studentId));
      if (knownIds[id]) continue;
      var normalized = {
        id: id,
        studentId: String(raw.studentId),
        amount: clampAmount(raw.amount),
        reason: String(raw.reason || raw.gameTitle || 'Classroom Game Reward'),
        gameTitle: String(raw.gameTitle || raw.reason || 'Classroom Game'),
        icon: raw.icon || '🎮',
        classId: raw.classId || null,
        ts: raw.ts != null ? Number(raw.ts) : now
      };
      inbox.push(normalized);
      knownIds[id] = 1;
      added.push(normalized);
    }

    if (added.length) {
      writeJson(storage, INBOX_KEY, inbox);
      if (options.broadcast !== false) {
        broadcastInboxPing(options.BroadcastChannel);
      }
    }
    return { queued: added.length, entries: added };
  }

  function drainGameInbox(opts) {
    var options = opts || {};
    var storage = options.storage || getDefaultStorage();
    var nowFn = typeof options.clock === 'function' ? options.clock : function () { return Date.now(); };
    var getStudent = options.getStudent;
    var award = options.award;

    if (!storage || typeof getStudent !== 'function' || typeof award !== 'function') {
      return { processed: 0, totalXp: 0, lastGameTitle: '', remaining: 0 };
    }

    var inbox = readJson(storage, INBOX_KEY, []);
    if (!Array.isArray(inbox) || !inbox.length) {
      return { processed: 0, totalXp: 0, lastGameTitle: '', remaining: 0 };
    }

    var doneList = readJson(storage, DONE_KEY, []);
    if (!Array.isArray(doneList)) doneList = [];
    var doneMap = Object.create(null);
    for (var i = 0; i < doneList.length; i++) doneMap[doneList[i]] = 1;

    var remaining = [];
    var processed = 0;
    var totalXp = 0;
    var lastGameTitle = '';
    var now = nowFn();

    for (var j = 0; j < inbox.length; j++) {
      var entry = inbox[j];
      if (!entry || !entry.id || !entry.studentId) continue;
      if (entry.done || doneMap[entry.id]) continue;

      var student = getStudent(entry.studentId);
      if (!student) {
        if (entry.ts && (now - Number(entry.ts) < RETENTION_MS)) {
          remaining.push(entry);
        }
        continue;
      }

      var amount = clampAmount(entry.amount);
      var res = award({
        id: entry.id,
        studentId: student.id || entry.studentId,
        amount: amount,
        reason: entry.reason || 'Classroom Game Reward',
        gameTitle: entry.gameTitle || entry.reason || '',
        icon: entry.icon || '🎮',
        classId: entry.classId || student.classId || student.class || null,
        ts: entry.ts,
        ok: entry.ok
      }, student);

      var isDuplicate = !!(res && res.duplicate);
      var isSuccess = !!(res && res.success !== false && !isDuplicate);
      if (!isSuccess && !isDuplicate) {
        // Award failed transiently: retain entry for retry if still within retention window.
        if (!entry.ts || (now - Number(entry.ts) < RETENTION_MS)) {
          remaining.push(entry);
        }
        continue;
      }

      doneMap[entry.id] = 1;
      doneList.push(entry.id);

      if (isSuccess) {
        processed++;
        totalXp += amount;
        lastGameTitle = entry.gameTitle || entry.reason || lastGameTitle;
      }
    }

    if (doneList.length > MAX_DONE_HISTORY) {
      doneList = doneList.slice(doneList.length - MAX_DONE_HISTORY);
    }

    writeJson(storage, DONE_KEY, doneList);
    writeJson(storage, INBOX_KEY, remaining);

    return {
      processed: processed,
      totalXp: totalXp,
      lastGameTitle: lastGameTitle,
      remaining: remaining.length
    };
  }

  function findStoreCandidates(hostWindow) {
    var wins = [];
    if (hostWindow) wins.push(hostWindow);
    try {
      if (root) {
        if (root.parent && root.parent !== root) wins.push(root.parent);
        if (root.opener && root.opener !== root) wins.push(root.opener);
        wins.push(root);
      }
    } catch (e) {}

    var seenStores = [];
    var candidates = [];
    for (var i = 0; i < wins.length; i++) {
      try {
        var w = wins[i];
        var st = w && (w.schoolStore || w.store);
        if (st && seenStores.indexOf(st) === -1) {
          seenStores.push(st);
          candidates.push({ win: w, store: st });
        }
      } catch (e) {}
    }
    return candidates;
  }

  function resolveClassPupils(opts) {
    var options = opts || {};
    var storage = options.storage || getDefaultStorage();
    var candidates = findStoreCandidates(options.hostWindow);

    for (var i = 0; i < candidates.length; i++) {
      var st = candidates[i].store;
      var win = candidates[i].win;
      try {
        var cls = typeof st.getActiveClass === 'function' ? st.getActiveClass() : null;
        var classId = (cls && isRealCohort(cls) && cls.id) ? cls.id : (st.state && st.state.activeClassId) || null;
        var rawList = (classId && typeof st.getStudentsByClass === 'function')
          ? (st.getStudentsByClass(classId) || [])
          : (st.state && Array.isArray(st.state.students) ? st.state.students : []);
        var active = filterActiveCohortPupils(rawList, classId);
        if (active.length) {
          return {
            classId: classId,
            className: (cls && cls.name) || classId || '',
            pupils: active,
            hostWindow: win,
            source: 'store'
          };
        }
      } catch (e) {}
    }

    // Standalone tab fallback: read cached master store snapshot from localStorage
    var snap = readJson(storage, MASTER_STORE_KEY, null);
    if (snap && Array.isArray(snap.students)) {
      var realCohorts = Array.isArray(snap.classes) ? snap.classes.filter(isRealCohort) : [];
      var activeClassId = snap.activeClassId || null;
      var clsObj = realCohorts.find(function (c) { return c.id === activeClassId; }) || null;
      var fromSnap = clsObj ? filterActiveCohortPupils(snap.students, clsObj.id) : [];

      if (!fromSnap.length) {
        for (var k = 0; k < realCohorts.length; k++) {
          var tryList = filterActiveCohortPupils(snap.students, realCohorts[k].id);
          if (tryList.length) {
            clsObj = realCohorts[k];
            activeClassId = clsObj.id;
            fromSnap = tryList;
            break;
          }
        }
      }
      if (!fromSnap.length) {
        fromSnap = filterActiveCohortPupils(snap.students, null);
      }

      if (fromSnap.length) {
        return {
          classId: clsObj ? clsObj.id : activeClassId,
          className: (clsObj && clsObj.name) || activeClassId || '',
          pupils: fromSnap,
          hostWindow: null,
          source: 'storage'
        };
      }
    }

    return { classId: null, className: '', pupils: [], hostWindow: null, source: 'none' };
  }

  function awardActiveClass(opts) {
    var options = opts || {};
    var storage = options.storage || getDefaultStorage();
    var resolved = resolveClassPupils({ hostWindow: options.hostWindow, storage: storage });
    var amount = clampAmount(options.amount || 15);
    var source = String(options.source || 'game');
    var gameTitle = String(options.gameTitle || options.reason || 'Classroom Game');
    var reason = String(options.reason || gameTitle);
    var runId = String(options.runId || Date.now());
    var icon = options.icon || '🎮';

    var entries = resolved.pupils.map(function (p) {
      return {
        id: source + ':' + runId + ':' + p.id,
        studentId: p.id,
        amount: amount,
        reason: reason,
        gameTitle: gameTitle,
        icon: icon,
        classId: resolved.classId || p.classId || null
      };
    });

    var queued = enqueueGameXp(entries, {
      storage: storage,
      clock: options.clock,
      broadcast: options.broadcast,
      BroadcastChannel: options.BroadcastChannel
    });

    if (queued.queued > 0 && typeof options.onQueued === 'function') {
      try { options.onQueued({ queued: queued.queued, amount: amount, classId: resolved.classId }); } catch (e) {}
    }

    // Notify host window if embedded so immediate celebration + inbox drain can run.
    if (queued.queued > 0) {
      try {
        var targetWin = resolved.hostWindow || (root && root.parent && root.parent !== root ? root.parent : null);
        if (targetWin && typeof targetWin.postMessage === 'function') {
          targetWin.postMessage({
            type: 'eaa:award-xp',
            xp: amount,
            source: source,
            reason: reason,
            pupils: queued.queued
          }, '*');
        }
        if (targetWin && targetWin.GamesPointsBridge && typeof targetWin.GamesPointsBridge.drain === 'function') {
          targetWin.GamesPointsBridge.drain().catch(function () {});
        }
      } catch (e) {}
    }

    return {
      queued: queued.queued,
      classId: resolved.classId,
      className: resolved.className,
      amount: amount
    };
  }

  return {
    INBOX_KEY: INBOX_KEY,
    DONE_KEY: DONE_KEY,
    MASTER_STORE_KEY: MASTER_STORE_KEY,
    CHANNEL_NAME: CHANNEL_NAME,
    enqueueGameXp: enqueueGameXp,
    drainGameInbox: drainGameInbox,
    resolveClassPupils: resolveClassPupils,
    awardActiveClass: awardActiveClass
  };
});
