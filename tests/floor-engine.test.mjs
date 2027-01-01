import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

test('FloorEngine: duel state machine handles right answer, pass-drain, pause freeze, and timeout win', () => {
  const FE = require('../season2/floor-engine.js');
  const d = FE.createDuel({ clocks: [45000, 45000], who: 0 });
  assert.equal(d.who, 0);
  assert.equal(d.seq, 0);

  // Right answer swaps active turn, advances card seq, clears passLeft, increments score
  FE.answerRight(d);
  assert.equal(d.who, 1);
  assert.equal(d.seq, 1);
  assert.equal(d.score[0], 1);
  assert.equal(d.passLeft, 0);

  // Pass starts 3000ms pass-drain; pausing freezes BOTH clock and passLeft
  FE.passCard(d, 3000);
  assert.equal(d.passLeft, 3000);
  FE.tickDuel(d, 1000);
  assert.equal(d.passLeft, 2000);
  assert.equal(d.clocks[1], 44000);

  FE.togglePause(d);
  assert.equal(d.paused, true);
  FE.tickDuel(d, 5000);
  assert.equal(d.passLeft, 2000, 'pause must freeze passLeft');
  assert.equal(d.clocks[1], 44000, 'pause must freeze active clock');

  // Unpause & drain to 0 -> duel ends with opponent (0) as winner
  FE.togglePause(d);
  FE.tickDuel(d, 50000);
  assert.equal(d.ended, true);
  assert.equal(d.winner, 0);
});

test('FloorEngine: 2-level duel undo and post-duel bring-back history work cleanly', () => {
  const FE = require('../season2/floor-engine.js');
  const d = FE.createDuel({ clocks: [40000, 40000], who: 0 });
  const stack = [];
  FE.pushDuelUndo(stack, d);
  FE.answerRight(d);
  FE.tickDuel(d, 3000);
  assert.equal(d.who, 1);
  assert.equal(d.seq, 1);

  const restored = FE.undoDuelAction(stack, d);
  assert.equal(restored, true);
  assert.equal(d.who, 0);
  assert.equal(d.seq, 0);
  assert.equal(d.clocks[1], 40000);

  // Post-duel match history undo + bring-back
  const hist = FE.createMatchHistory();
  hist.pushSnapshot({ tiles: ['A', 'A'] });
  const undone = hist.undoLastMatch({ tiles: ['A', 'B'] });
  assert.deepEqual(undone, { tiles: ['A', 'A'] });
  assert.equal(hist.canBringBack(), true);
  const redone = hist.bringBack();
  assert.deepEqual(redone, { tiles: ['A', 'B'] });
  assert.equal(hist.canBringBack(), false);
});

test('FloorEngine: saveMatchState/loadMatchState round-trips safely and tolerates corrupt storage', () => {
  const FE = require('../season2/floor-engine.js');
  const map = {};
  const ls = {
    getItem: (k) => (k in map ? map[k] : null),
    setItem: (k, v) => { map[k] = String(v); }
  };
  FE.saveMatchState(ls, 'eaa_floor_state_v2_test', { round: 4, tiles: [0, 1] });
  assert.deepEqual(FE.loadMatchState(ls, 'eaa_floor_state_v2_test'), { round: 4, tiles: [0, 1] });

  map['eaa_floor_state_v2_bad'] = '{not-valid-json';
  assert.equal(FE.loadMatchState(ls, 'eaa_floor_state_v2_bad'), null);
});

test('FloorEngine: inspectStudentLedger and calcPresetTargetXp match Fair Finish Line rules', () => {
  const FE = require('../season2/floor-engine.js');
  const txs = [
    { amount: 120, reason: 'Lantern Floor Homework', timestamp: '2026-12-10T10:00:00Z' },
    { amount: 50, reason: 'Lantern Floor Duel', voided: true, timestamp: '2026-12-10T11:00:00Z' },
    { amount: 30, reason: 'Great Speaking', timestamp: '2026-12-15T10:00:00Z' }
  ];
  const r = FE.inspectStudentLedger(txs, 80, Date.parse('2026-12-11T00:00:00Z'));
  assert.equal(r.paidHw, 120);
  assert.equal(r.recentOther, 30);

  const rLocal = FE.inspectStudentLedger(txs, 200, Date.parse('2026-12-11T00:00:00Z'));
  assert.equal(rLocal.paidHw, 200, 'localApplied floor must be respected when higher than ledger');

  assert.equal(FE.calcPresetTargetXp({ schoolRank: 1, spoken: 50, rawXp: 300 }, 'tiers'), 500);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 2, spoken: 50, rawXp: 300 }, 'tiers'), 420);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 3, spoken: 50, rawXp: 300 }, 'tiers'), 360);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 8, spoken: 50, rawXp: 300 }, 'tiers'), 300);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 20, spoken: 120, rawXp: 300 }, 'tiers'), 200);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 20, spoken: 20, rawXp: 300 }, 'tiers'), 100);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 1, spoken: 50, rawXp: 300 }, 'bonus'), 100);
  assert.equal(FE.calcPresetTargetXp({ schoolRank: 2, spoken: 50, rawXp: 300 }, 'raw'), 300);
});

test('FloorEngine.createVoiceTurnGate: blocks trailing echo and duplicate seq, re-enables on undo', () => {
  const FE = require('../season2/floor-engine.js');
  const gate = FE.createVoiceTurnGate({ echoMs: 1200 });

  assert.equal(gate.canAccept({ seq: 0, word: 'apple', now: 1000 }), true);
  gate.markAccepted({ seq: 0, word: 'apple', now: 1000 });
  assert.equal(gate.canAccept({ seq: 0, word: 'apple', now: 1100 }), false, 'duplicate on same seq must be blocked');
  assert.equal(gate.canAccept({ seq: 1, word: 'apple', now: 1500 }), false, 'trailing echo within echoMs must be blocked');
  assert.equal(gate.canAccept({ seq: 1, word: 'apple', now: 2500 }), true, 'same word after echoMs is allowed');

  gate.onUndo(0);
  assert.equal(gate.canAccept({ seq: 0, word: 'apple', now: 2600 }), true, 'undo re-enables restored card seq');
});

test('FloorRuntime.queueFloorXp routes through EAAGameXpInbox and prevents duplicates', () => {
  const FR = require('../season2/floor-runtime.js');
  const queued = [];
  const inbox = {
    enqueueGameXp: (entry) => {
      if (queued.some((q) => q.id === entry.id)) return { queued: false };
      queued.push(entry);
      return { queued: true };
    }
  };
  const r1 = FR.queueFloorXp({ inbox, id: 'gxp_1', studentId: 's1', classId: 'c1', amount: 15, reason: 'Duel Win' });
  const r2 = FR.queueFloorXp({ inbox, id: 'gxp_1', studentId: 's1', classId: 'c1', amount: 15, reason: 'Duel Win' });
  assert.equal(r1.success, true);
  assert.equal(r1.queued, true);
  assert.equal(r2.success, true);
  assert.equal(r2.duplicate, true);
  assert.equal(queued.length, 1);

  const floorHtml = fs.readFileSync('season2/floor.html', 'utf8');
  assert.match(floorHtml, /floor-engine\.js/);
  assert.match(floorHtml, /FR\.queueFloorXp\(/);
  assert.match(floorHtml, /FloorEngine\.inspectStudentLedger\(/);
  assert.match(floorHtml, /FloorEngine\.calcPresetTargetXp\(/);
});
