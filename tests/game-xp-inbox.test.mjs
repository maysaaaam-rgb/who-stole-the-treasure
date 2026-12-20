import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const EAAXpLedger = require('../js/xp-ledger.js');
const EAAGameXpInbox = require('../js/game-xp-inbox.js');

function createMemoryStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

test('GameXpInbox enqueues and drains once per pupil with single persistence write (no double cloud write)', () => {
  const storage = createMemoryStorage();
  const state = {
    students: [
      { id: 'student-3a-201', classId: 'class-3a', name: 'Pupil 201', xp: 100, totalXP: 100, xpHistory: [] },
      { id: 'student-3a-202', classId: 'class-3a', name: 'Pupil 202', xp: 200, totalXP: 200, xpHistory: [] }
    ],
    xpTransactions: []
  };
  const persistence = EAAXpLedger.createMemoryPersistenceAdapter();
  const ledger = EAAXpLedger.createLedger({
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    getTransactions: () => state.xpTransactions,
    setTransactions: (list) => { state.xpTransactions = list; },
    persistence
  });

  const queued = EAAGameXpInbox.enqueueGameXp([
    { id: 'slingshot2d-r1-201', studentId: 'student-3a-201', amount: 15, reason: 'Lantern Slingshot Pro', gameTitle: 'Lantern Slingshot Pro' },
    { id: 'slingshot2d-r1-202', studentId: 'student-3a-202', amount: 15, reason: 'Lantern Slingshot Pro', gameTitle: 'Lantern Slingshot Pro' }
  ], { storage });

  assert.equal(queued.queued, 2);

  const drained = EAAGameXpInbox.drainGameInbox({
    storage,
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    award: (entry) => ledger.applyMutation({
      kind: 'delta',
      studentId: entry.studentId,
      amount: entry.amount,
      reason: entry.reason,
      source: 'Games Collection',
      type: 'game',
      id: 'tx_' + entry.id,
      sourceId: entry.id,
      icon: entry.icon || '🎮',
      classId: entry.classId || null
    })
  });

  assert.equal(drained.processed, 2);
  assert.equal(drained.totalXp, 30);
  assert.equal(state.students[0].xp, 115);
  assert.equal(state.students[1].xp, 215);
  // Single persistence write per pupil — never double-written by bridge!
  assert.equal(persistence.savedStudents.length, 2);
  assert.equal(persistence.savedTransactions.length, 2);

  // Re-submitting and draining the exact same IDs awards 0 duplicate XP
  EAAGameXpInbox.enqueueGameXp([
    { id: 'slingshot2d-r1-201', studentId: 'student-3a-201', amount: 15, reason: 'Lantern Slingshot Pro' }
  ], { storage });
  const secondDrain = EAAGameXpInbox.drainGameInbox({
    storage,
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    award: (entry) => ledger.applyMutation({
      kind: 'delta',
      studentId: entry.studentId,
      amount: entry.amount,
      reason: entry.reason,
      sourceId: entry.id
    })
  });
  assert.equal(secondDrain.processed, 0);
  assert.equal(state.students[0].xp, 115);
});

test('GameXpInbox retains unhydrated pupils under 7 days and expires stale entries over 7 days', () => {
  const now = 1_700_000_000_000;
  const storage = createMemoryStorage();
  EAAGameXpInbox.enqueueGameXp([
    { id: 'fresh-1', studentId: 'student-missing', amount: 10, ts: now - 3600_000 },
    { id: 'stale-1', studentId: 'student-missing', amount: 10, ts: now - 8 * 86_400_000 }
  ], { storage, clock: () => now });

  const drained = EAAGameXpInbox.drainGameInbox({
    storage,
    clock: () => now,
    getStudent: () => null,
    award: () => { throw new Error('Should not award unknown student'); }
  });

  assert.equal(drained.processed, 0);
  const remaining = JSON.parse(storage.getItem(EAAGameXpInbox.INBOX_KEY));
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, 'fresh-1');
});

test('ActiveRoster resolves real cohort pupils via schoolStore.getStudentsByClass (not broken cls.students)', () => {
  const mockHost = {
    schoolStore: {
      getActiveClass: () => ({ id: 'class-3a', name: '3A' }),
      getStudentsByClass: (cid) => cid === 'class-3a' ? [
        { id: 'student-3a-201', classId: 'class-3a', name: 'Pupil 201', archived: false },
        { id: 'student-3a-202', classId: 'class-3a', name: 'Pupil 202', archived: true },
        { id: 'student-3a-203', classId: 'class-3a', name: 'Pupil 203' }
      ] : []
    }
  };

  const resolved = EAAGameXpInbox.resolveClassPupils({ hostWindow: mockHost });
  assert.equal(resolved.classId, 'class-3a');
  assert.deepEqual(resolved.pupils.map((p) => p.id), ['student-3a-201', 'student-3a-203']);
});

test('ActiveRoster falls back to standalone localStorage eaa_master_school_v6 and awardActiveClass is idempotent per runId', () => {
  const storage = createMemoryStorage({
    eaa_master_school_v6: JSON.stringify({
      activeClassId: 'class-4a',
      classes: [{ id: 'class-4a', name: '4A' }],
      students: [
        { id: 'student-4a-301', classId: 'class-4a', name: 'Pupil 301' },
        { id: 'student-4a-302', classId: 'class-4a', name: 'Pupil 302' },
        { id: 'student-3a-201', classId: 'class-3a', name: 'Pupil 201' }
      ]
    })
  });

  const resolved = EAAGameXpInbox.resolveClassPupils({ storage });
  assert.equal(resolved.classId, 'class-4a');
  assert.deepEqual(resolved.pupils.map((p) => p.id), ['student-4a-301', 'student-4a-302']);

  const firstAward = EAAGameXpInbox.awardActiveClass({
    storage,
    source: 'motion-arena',
    gameTitle: 'Lantern Motion Arena',
    amount: 20,
    runId: 'run-99'
  });
  assert.equal(firstAward.queued, 2);
  assert.equal(firstAward.classId, 'class-4a');

  const inbox = JSON.parse(storage.getItem(EAAGameXpInbox.INBOX_KEY));
  assert.equal(inbox.length, 2);
  assert.equal(inbox[0].id, 'motion-arena:run-99:student-4a-301');
  assert.equal(inbox[0].amount, 20);

  // Calling awardActiveClass again with the same runId before drain queues 0
  const repeatBeforeDrain = EAAGameXpInbox.awardActiveClass({
    storage,
    source: 'motion-arena',
    gameTitle: 'Lantern Motion Arena',
    amount: 20,
    runId: 'run-99'
  });
  assert.equal(repeatBeforeDrain.queued, 0);

  // Drain entries, then repeat same runId after drain -> still queues 0 (deduped against DONE_KEY)
  const drained = EAAGameXpInbox.drainGameInbox({
    storage,
    getStudent: (id) => ({ id, classId: 'class-4a' }),
    award: () => ({ success: true })
  });
  assert.equal(drained.processed, 2);

  const repeatAfterDrain = EAAGameXpInbox.awardActiveClass({
    storage,
    source: 'motion-arena',
    gameTitle: 'Lantern Motion Arena',
    amount: 20,
    runId: 'run-99'
  });
  assert.equal(repeatAfterDrain.queued, 0);
});

test('GameXpInbox retains transiently failed awards instead of dropping or miscounting them', () => {
  const storage = createMemoryStorage();
  EAAGameXpInbox.enqueueGameXp([
    { id: 'fail-1', studentId: 'student-3a-201', amount: 15 }
  ], { storage });

  const first = EAAGameXpInbox.drainGameInbox({
    storage,
    getStudent: (id) => ({ id }),
    award: () => ({ success: false })
  });

  assert.equal(first.processed, 0);
  assert.equal(first.totalXp, 0);
  assert.equal(first.remaining, 1);

  // Subsequent retry succeeds cleanly
  const second = EAAGameXpInbox.drainGameInbox({
    storage,
    getStudent: (id) => ({ id }),
    award: () => ({ success: true })
  });
  assert.equal(second.processed, 1);
  assert.equal(second.totalXp, 15);
  assert.equal(second.remaining, 0);
});

