// Lantern Floor voice mode: kind with words, fair about whose word it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../season2/' + f, import.meta.url), 'utf8');
const win = { addEventListener() {} };
const box = { window: win, document: { getElementById: () => null }, localStorage: { getItem: () => null, setItem() {} }, performance: { now: () => 5000 } };
vm.runInNewContext(read('floor-voice.js'), box);
const V = win.FloorVoice, right = (said, word, mode = 'auto-a1') => V.matchWord(said, word, mode, 3000).action;

test('close words are right in the kind mode', () => {
  for (const [said, word] of [['trees', 'forest'], ['tree', 'forest'], ['many trees', 'forest'], ['ball', 'football'], ['bear', 'polar bear'], ['tent', 'camping'], ['picture', 'painting'], ['snow', 'winter'], ['i dont know ball', 'tennis'], ['kichen', 'chef'], ['books', 'shelves'], ['run', 'marathon']])
    assert.equal(right(said, word), 'right', said + ' for ' + word);
});

test('every picture word wins when a child says it, in both modes', () => {
  const d = { window: {} }; vm.runInNewContext(read('floor-data.js') + ';window.__d = typeof FLOOR_DATA !== "undefined" ? FLOOR_DATA : window.FLOOR_DATA;', d);
  let n = 0;
  for (const g of [3, 4]) for (const c of d.window.__d[g]) for (const w of c.words) { n++; for (const m of ['auto-a1', 'auto-exact']) { assert.equal(right(w.w, w.w, m), 'right', w.w); assert.equal(right('it is a ' + w.w, w.w, m), 'right', w.w); } }
  assert.ok(n > 200);
});

test('a word that has nothing to do with the picture is not right', () => {
  for (const [said, word] of [['pizza', 'forest'], ['football', 'panda'], ['hello teacher', 'camera'], ['car', 'ice cream']]) assert.equal(right(said, word), null, said + ' for ' + word);
});

test('pass is a command, not a word inside talk', () => {
  assert.equal(right('pass', 'panda'), 'pass'); assert.equal(right('pass please', 'panda'), 'pass'); assert.equal(right('next', 'panda'), 'pass');
  assert.equal(right('what is next', 'panda'), null); assert.equal(right('can you pass me the pen', 'panda'), null);
});
