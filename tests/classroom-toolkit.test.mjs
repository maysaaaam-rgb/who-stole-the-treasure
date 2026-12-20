import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Toolkit = require('../js/classroom-toolkit.js');

test('ClassroomToolkit formats timers, builds balanced class groups, and computes spinner winners cleanly', () => {
  assert.equal(Toolkit.formatTimer(0), '00:00');
  assert.equal(Toolkit.formatTimer(125), '02:05');
  assert.equal(Toolkit.formatTimer(-10), '00:00');

  const pupils = Array.from({ length: 10 }, (_, i) => ({ id: 's' + i, firstName: 'Pupil ' + i }));
  const byCount = Toolkit.buildBalancedGroups(pupils, 'count', 3, () => 0.42);
  assert.equal(byCount.length, 3);
  const sizes = byCount.map(g => g.students.length).sort();
  assert.deepEqual(sizes, [3, 3, 4]);
  // Every pupil placed exactly once
  const allPlaced = byCount.flatMap(g => g.students.map(s => s.id)).sort();
  assert.deepEqual(allPlaced, pupils.map(p => p.id).sort());

  const bySize = Toolkit.buildBalancedGroups(pupils, 'size', 4, () => 0.1);
  assert.equal(bySize.length, 3);

  const slices = ['A', 'B', 'C', 'D'];
  assert.ok(slices.includes(Toolkit.pickSpinnerWinner(0, slices)));
  assert.ok(slices.includes(Toolkit.pickSpinnerWinner(Math.PI * 1.25, slices)));
});
