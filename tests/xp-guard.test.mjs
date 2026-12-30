import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../js/xp-guard.js');

const TT = {
  'class-4a': { 1: [{ t: '10:30' }, { t: '11:15' }] },
  'class-3a': { 1: [{ t: '13:30' }] },
  'class-4b': { 2: [{ t: '16:05' }], 4: [{ t: '09:00' }] }
};
// Monday 28 December 2026
const at = (h, m, day = 28) => new Date(2026, 11, day, h, m).getTime();
const ask = (now, amount, extra = {}) => R.verdict({ now, timetable: TT, amount, ...extra });

test('XP is open in a lesson and 5 minutes on each side', () => {
  assert.equal(ask(at(10, 25), 5), '');
  assert.equal(ask(at(11, 12), 5), '');
  assert.equal(ask(at(12, 0), 5), '');
  assert.equal(ask(at(10, 24), 5), 'closed');
  assert.equal(ask(at(12, 8), 100), 'closed');
});

test('weekends are closed, an extra lesson opens them', () => {
  const sat = at(9, 30, 26);
  assert.equal(ask(sat, 5), 'closed');
  assert.equal(ask(sat, 5, { pass: { from: sat - 1000, until: sat + 1000 } }), '');
  assert.equal(ask(sat, 5, { pass: { from: sat - 5000, until: sat - 1000 } }), 'closed');
});

test('50 XP or more needs the code, plus or minus, but not a Lantern Floor prize', () => {
  assert.equal(ask(at(11, 0), 49), '');
  assert.equal(ask(at(11, 0), 50), 'code');
  assert.equal(ask(at(11, 0), -50), 'code');
  assert.equal(ask(at(11, 0), 50, { bigOk: true }), '');
  assert.equal(ask(at(11, 0), 60, { sizeFree: R.isFloorPrize('Lantern Floor Champion (+30 Star Bonus)') }), '');
  assert.equal(R.isFloorPrize('Lantern Floor Phone Arena Training'), false);
});

test('next opening is found today, tomorrow and after a weekend', () => {
  assert.deepEqual(R.nextOpening(at(12, 8), TT), { day: 'today', time: '13:25' });
  assert.deepEqual(R.nextOpening(at(18, 0), TT), { day: 'tomorrow', time: '16:00' });
  assert.deepEqual(R.nextOpening(at(9, 0, 26), TT), { day: 'Monday', time: '10:25' });
});

test('an empty saved day uses the built-in timetable', () => {
  const tt = R.pickTimetable({ 'class-4b': { 2: [{ t: '09:00' }], 4: [] } }, TT);
  assert.equal(tt['class-4b'][2][0].t, '09:00');
  assert.equal(tt['class-4b'][4][0].t, '09:00');
  assert.equal(tt['class-4a'][1].length, 2);
});

test('the outside-lesson list has only hand-given, active, unmarked changes, in groups', () => {
  const tx = (id, ts, o = {}) => ({ id, studentId: 'p1', amount: 100, reason: 'Homework', source: 'Teacher', status: 'active', timestamp: new Date(ts).toISOString(), ...o });
  const groups = R.outside([
    tx('a', at(12, 8)), tx('b', at(12, 9)), tx('c', at(12, 40)),
    tx('lesson', at(11, 0)), tx('gone', at(12, 8), { status: 'voided' }), tx('seen', at(12, 8)),
    tx('lap', at(20, 0), { source: 'Teacher · laptop' }), tx('extra', at(20, 0), { source: 'Teacher · board, extra lesson' }),
    tx('game', at(20, 0), { source: 'Games Collection' }), tx('club', at(20, 0), { reason: 'Clubhouse homework' }),
    tx('old', at(12, 0, 1)), tx('board', at(20, 0), { source: 'Teacher · board', amount: -10 })
  ], TT, { now: at(21, 0), days: 14, okIds: ['seen'] });
  assert.deepEqual(groups.map((g) => g.list.map((t) => t.id)), [['board'], ['c'], ['a', 'b']]);
  assert.equal(groups[2].sum, 200);
  assert.equal(groups[2].label, 'Monday 28 December, 12:08 to 12:09');
});
