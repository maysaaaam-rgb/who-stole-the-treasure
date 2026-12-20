import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const EAAXpLedger = require('../js/xp-ledger.js');

function makeFixture(initialXp = 120) {
  const state = {
    students: [
      { id: 'student-3a-201', classId: 'class-3a', name: 'Pupil 201', xp: initialXp, totalXP: initialXp, xpHistory: [] },
      { id: 'student-3a-202', classId: 'class-3a', name: 'Pupil 202', xp: 50, totalXP: 50, xpHistory: [] }
    ],
    xpTransactions: []
  };
  let nowMs = 1_700_000_000_000;
  const persistence = EAAXpLedger.createMemoryPersistenceAdapter();
  const ledger = EAAXpLedger.createLedger({
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    getTransactions: () => state.xpTransactions,
    setTransactions: (list) => { state.xpTransactions = list; },
    persistence,
    clock: () => nowMs
  });
  return {
    state,
    persistence,
    ledger,
    advanceClock: (ms) => { nowMs += ms; }
  };
}

test('XPLedger delta award updates balance, history, intent and persists once', () => {
  const { state, persistence, ledger } = makeFixture(100);

  const res = ledger.applyMutation({
    kind: 'delta',
    studentId: 'student-3a-201',
    amount: 25,
    reason: 'Great speaking',
    source: 'Teacher',
    sourceId: 'award-1'
  });

  assert.equal(res.success, true);
  assert.equal(res.newTotalXP, 125);
  assert.equal(state.students[0].xp, 125);
  assert.equal(state.students[0].totalXP, 125);
  assert.equal(state.xpTransactions.length, 1);
  assert.equal(state.students[0].xpHistory.length, 1);
  assert.equal(persistence.savedStudents.length, 1);
  assert.equal(persistence.savedTransactions.length, 1);

  const intent = ledger.getIntent('student-3a-201');
  assert.equal(intent.absolute, false);
  assert.equal(intent.delta, 25);
});

test('XPLedger blocks duplicate sourceId without mutating XP or writing twice', () => {
  const { state, persistence, ledger } = makeFixture(100);

  const first = ledger.applyMutation({
    kind: 'delta',
    studentId: 'student-3a-201',
    amount: 15,
    reason: 'Slingshot Pro',
    sourceId: 'game-run-42'
  });
  const second = ledger.applyMutation({
    kind: 'delta',
    studentId: 'student-3a-201',
    amount: 15,
    reason: 'Slingshot Pro',
    sourceId: 'game-run-42'
  });

  assert.equal(first.success, true);
  assert.equal(second.duplicate, true);
  assert.equal(state.students[0].xp, 115);
  assert.equal(persistence.savedStudents.length, 1);
  assert.equal(persistence.savedTransactions.length, 1);
});

test('XPLedger absolute edit records delta tx, emits absolute intent, and persists only that student', () => {
  const { state, persistence, ledger } = makeFixture(200);

  const res = ledger.applyMutation({
    kind: 'absolute',
    studentId: 'student-3a-201',
    targetXP: 150,
    reason: 'Corrected typo'
  });

  assert.equal(res.success, true);
  assert.equal(res.newTotalXP, 150);
  assert.equal(res.transaction.amount, -50);
  assert.equal(res.transaction.type, 'manual_edit');
  assert.equal(state.students[0].xp, 150);
  assert.equal(persistence.savedStudents.length, 1);
  assert.equal(persistence.savedStudents[0].id, 'student-3a-201');
  assert.equal(ledger.getIntent('student-3a-201').absolute, true);
});

test('XPLedger void, restore, and update keep student XP and cloud intents synchronized', () => {
  const { state, persistence, ledger } = makeFixture(100);

  const award = ledger.applyMutation({
    kind: 'delta',
    studentId: 'student-3a-201',
    amount: 30,
    reason: 'Bonus'
  });
  assert.equal(state.students[0].xp, 130);

  const updated = ledger.applyMutation({
    kind: 'update',
    txId: award.transaction.id,
    updates: { amount: 20, reason: 'Adjusted bonus' }
  });
  assert.equal(updated.success, true);
  assert.equal(state.students[0].xp, 120);
  assert.equal(state.students[0].xpHistory[0].amount, 20);
  assert.equal(persistence.savedStudents.length, 2);

  const voided = ledger.applyMutation({
    kind: 'void',
    txId: award.transaction.id,
    voidReason: 'Accidental tap'
  });
  assert.equal(voided.success, true);
  assert.equal(state.students[0].xp, 100);

  const restored = ledger.applyMutation({
    kind: 'restore',
    txId: award.transaction.id
  });
  assert.equal(restored.success, true);
  assert.equal(state.students[0].xp, 120);
});

test('XPLedger reconcileCloudXp protects against stale overwrites, double-adds, and respects absolute edits', () => {
  const { ledger, advanceClock } = makeFixture(100);

  // Plain save without intent never lowers cloud truth
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 100, 140), 140);

  // Stale device awards +10 locally (100 -> 110) while cloud is already at 140 -> cloud becomes 150
  ledger.markIntent('student-3a-201', { delta: 10 });
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 110, 140), 150);

  // Saving the exact same award a second time must NOT add +10 again
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 150, 150), 150);

  // Explicit teacher absolute edit lowers cloud cleanly
  ledger.markIntent('student-3a-201', { absolute: true });
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 90, 150), 90);

  // After 30s TTL expires, intent is gone and plain save never lowers cloud
  advanceClock(31_000);
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 80, 90), 90);
});

test('XPLedger skips persistence when adapter is paused/read-only', () => {
  const state = {
    students: [{ id: 'student-3a-201', xp: 50, totalXP: 50, xpHistory: [] }],
    xpTransactions: []
  };
  const persistence = EAAXpLedger.createMemoryPersistenceAdapter({ canWrite: () => false });
  const ledger = EAAXpLedger.createLedger({
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    getTransactions: () => state.xpTransactions,
    setTransactions: (list) => { state.xpTransactions = list; },
    persistence
  });

  const res = ledger.applyMutation({
    kind: 'delta',
    studentId: 'student-3a-201',
    amount: 10,
    reason: 'Offline award'
  });

  assert.equal(res.success, true);
  assert.equal(state.students[0].xp, 60);
  assert.equal(persistence.savedStudents.length, 0);
  assert.equal(persistence.savedTransactions.length, 0);
});

test('XPLedger reconcileCloudXp does NOT resurrect voided/deducted XP within 30s window', () => {
  const { ledger } = makeFixture(100);

  // Award +20 resolves to 120
  ledger.markIntent('student-3a-201', { delta: 20 });
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 120, 100), 120);

  // Teacher immediately voids -20 within 30s -> resolves to 100
  ledger.markIntent('student-3a-201', { delta: -20 });
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 100, 120), 100);

  // Follow-up save must stay at 100, never resurrecting 120
  assert.equal(ledger.reconcileCloudXp('student-3a-201', 100, 100), 100);
});

test('XPLedger initializes undefined transaction list and runs onBeforePersist before saving student', () => {
  const state = {
    students: [{ id: 'student-3a-201', xp: 90, totalXP: 90, level: 1, xpHistory: [] }],
    xpTransactions: undefined
  };
  const persistence = EAAXpLedger.createMemoryPersistenceAdapter();
  const ledger = EAAXpLedger.createLedger({
    getStudent: (id) => state.students.find((s) => s.id === id) || null,
    getTransactions: () => state.xpTransactions,
    setTransactions: (list) => { state.xpTransactions = list; },
    onBeforePersist: ({ student }) => { if (student && student.xp >= 100) student.level = 2; },
    persistence
  });

  ledger.applyMutation({ kind: 'delta', studentId: 'student-3a-201', amount: 20, sourceId: 'dedup-1' });
  assert.equal(Array.isArray(state.xpTransactions), true);
  assert.equal(state.xpTransactions.length, 1);
  // Persisted student already reflects updated level computed in onBeforePersist!
  assert.equal(persistence.savedStudents[0].level, 2);

  // Duplicate sourceId is properly blocked against initialized transaction list
  const dup = ledger.applyMutation({ kind: 'delta', studentId: 'student-3a-201', amount: 20, sourceId: 'dedup-1' });
  assert.equal(dup.duplicate, true);
});

