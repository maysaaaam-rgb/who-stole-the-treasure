/* ==========================================================================
   Lantern Floor — Pure Duel, Undo/Bring-Back, Save/Resume, HW XP & Voice Gate
   Extracted from season2/floor.html so Node tests exercise the real state
   machine deterministically with zero DOM or browser requirements.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FloorEngine = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  /* ───────────────────────── 1. Duel State Machine ───────────────────────── */
  function createDuel(opts) {
    opts = opts || {};
    var c0 = opts.clocks ? Math.max(0, Number(opts.clocks[0]) || 0) : 45000;
    var c1 = opts.clocks ? Math.max(0, Number(opts.clocks[1]) || 0) : 45000;
    return {
      who: opts.who === 1 ? 1 : 0,
      clocks: [c0, c1],
      score: [0, 0],
      seq: 0,
      passLeft: 0,
      paused: false,
      ended: false,
      winner: null
    };
  }

  function answerRight(d) {
    if (!d || d.ended) return d;
    d.score[d.who] = (d.score[d.who] || 0) + 1;
    d.who = d.who === 0 ? 1 : 0;
    d.seq = (d.seq || 0) + 1;
    d.passLeft = 0;
    return d;
  }

  function passCard(d, penaltyMs) {
    if (!d || d.ended) return d;
    d.passLeft = Math.max(0, Number(penaltyMs) || 3000);
    return d;
  }

  function togglePause(d) {
    if (!d || d.ended) return d;
    d.paused = !d.paused;
    return d;
  }

  function tickDuel(d, dtMs) {
    if (!d || d.ended || d.paused) return d;
    var dt = Math.max(0, Number(dtMs) || 0);
    if (!dt) return d;
    if (d.passLeft > 0) {
      d.passLeft = Math.max(0, d.passLeft - dt);
    }
    var active = d.who === 1 ? 1 : 0;
    d.clocks[active] = Math.max(0, d.clocks[active] - dt);
    if (d.clocks[active] <= 0) {
      d.ended = true;
      d.winner = active === 0 ? 1 : 0;
    }
    return d;
  }

  /* ───────────────────────── 2. Two-Level Undo & Bring-Back ───────────────────────── */
  function pushDuelUndo(stack, d, maxSize) {
    if (!Array.isArray(stack) || !d) return;
    stack.push(clone(d));
    var cap = maxSize || 24;
    if (stack.length > cap) stack.splice(0, stack.length - cap);
  }

  function undoDuelAction(stack, d) {
    if (!Array.isArray(stack) || !stack.length || !d) return false;
    var prev = stack.pop();
    Object.assign(d, clone(prev));
    return true;
  }

  function createMatchHistory(maxSize) {
    var undoStack = [];
    var redoSnap = null;
    var cap = maxSize || 12;
    return {
      pushSnapshot: function (snap) {
        undoStack.push(clone(snap));
        if (undoStack.length > cap) undoStack.splice(0, undoStack.length - cap);
        redoSnap = null;
      },
      undoLastMatch: function (currentSnap) {
        if (!undoStack.length) return null;
        redoSnap = currentSnap ? clone(currentSnap) : null;
        return clone(undoStack.pop());
      },
      bringBack: function () {
        if (!redoSnap) return null;
        var out = clone(redoSnap);
        redoSnap = null;
        return out;
      },
      canUndo: function () { return undoStack.length > 0; },
      canBringBack: function () { return redoSnap !== null; }
    };
  }

  /* ───────────────────────── 3. Versioned Save / Resume ───────────────────────── */
  function saveMatchState(storage, key, state) {
    if (!storage || !key) return false;
    try {
      storage.setItem(key, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadMatchState(storage, key) {
    if (!storage || !key) return null;
    try {
      var raw = storage.getItem(key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  /* ───────────────────────── 4. Homework XP Reconciliation ───────────────────────── */
  function parseTxTimeMs(tx) {
    var ts = tx && (tx.timestamp || tx.createdAt || tx.created_at || '');
    if (ts) {
      var m = Date.parse(String(ts));
      if (!isNaN(m)) return m;
    }
    var dt = tx && tx.date ? String(tx.date) : '';
    if (dt) {
      var m2 = Date.parse(dt);
      if (!isNaN(m2)) return m2;
    }
    return 0;
  }

  function inspectStudentLedger(txs, localAppliedAmt, recentCutoffMs) {
    var paidHw = 0;
    var recentOther = 0;
    var recentNotes = [];
    var cutoff = Number(recentCutoffMs) || Date.parse('2026-12-11T00:00:00Z');
    var list = Array.isArray(txs) ? txs : [];
    for (var i = 0; i < list.length; i++) {
      var tx = list[i];
      if (!tx || tx.voided || tx.status === 'voided') continue;
      var amt = Number(tx.amount != null ? tx.amount : tx.points) || 0;
      if (amt <= 0) continue;
      var rsn = String(tx.reason || '');
      var ms = parseTxTimeMs(tx);
      var dayLbl = ms ? new Date(ms).toISOString().slice(5, 10) : String(tx.date || '').slice(0, 10);
      if (/lantern floor|phone arena|homework/i.test(rsn)) {
        paidHw += amt;
      } else if (ms >= cutoff) {
        recentOther += amt;
        recentNotes.push('+' + amt + ' (' + (dayLbl || 'recent') + (rsn ? ': ' + rsn.slice(0, 22) : '') + ')');
      }
    }
    var locAmt = Number(localAppliedAmt) || 0;
    if (locAmt > paidHw) paidHw = locAmt;
    return { paidHw: Math.round(paidHw), recentOther: Math.round(recentOther), recentNotes: recentNotes };
  }

  function calcPresetTargetXp(entry, mode) {
    entry = entry || {};
    if (mode === 'raw') return Number(entry.rawXp) || 0;
    if (mode === 'bonus') {
      if (entry.schoolRank === 1) return 100;
      if (entry.schoolRank <= 3) return 75;
      if (entry.schoolRank <= 10) return 50;
      return 25;
    }
    if (entry.schoolRank === 1) return 500;
    if (entry.schoolRank === 2) return 420;
    if (entry.schoolRank === 3) return 360;
    if (entry.schoolRank <= 10) return 300;
    if ((Number(entry.spoken) || 0) >= 100) return 200;
    return 100;
  }

  /* ───────────────────────── 5. Voice Turn Attribution Gate ───────────────────────── */
  function createVoiceTurnGate(opts) {
    opts = opts || {};
    var echoMs = Math.max(0, Number(opts.echoMs) || 1200);
    var usedSeq = {};
    var lastWord = '';
    var lastAt = -1e12;

    function norm(w) { return String(w || '').trim().toLowerCase(); }

    return {
      canAccept: function (ev) {
        ev = ev || {};
        var seq = ev.seq;
        var word = norm(ev.word);
        var now = Number(ev.now) || 0;
        if (usedSeq[seq]) return false;
        if (word && word === lastWord && (now - lastAt) < echoMs) return false;
        return true;
      },
      markAccepted: function (ev) {
        ev = ev || {};
        usedSeq[ev.seq] = 1;
        lastWord = norm(ev.word);
        lastAt = Number(ev.now) || 0;
      },
      onUndo: function (seq) {
        delete usedSeq[seq];
        lastWord = '';
        lastAt = -1e12;
      },
      reset: function () {
        usedSeq = {};
        lastWord = '';
        lastAt = -1e12;
      }
    };
  }

  return {
    createDuel: createDuel,
    answerRight: answerRight,
    passCard: passCard,
    togglePause: togglePause,
    tickDuel: tickDuel,
    pushDuelUndo: pushDuelUndo,
    undoDuelAction: undoDuelAction,
    createMatchHistory: createMatchHistory,
    saveMatchState: saveMatchState,
    loadMatchState: loadMatchState,
    inspectStudentLedger: inspectStudentLedger,
    calcPresetTargetXp: calcPresetTargetXp,
    createVoiceTurnGate: createVoiceTurnGate
  };
});
