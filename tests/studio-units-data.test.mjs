import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const studioUnits = require(path.join(ROOT, 'studio', 'js', 'units-data.js'));

test('Studio Units 1-6: has all 12 Semester-1 units with exact Macmillan mapping', () => {
  assert.equal(studioUnits.UNITS.length, 12);
  assert.equal(studioUnits.byGrade(3).length, 6);
  assert.equal(studioUnits.byGrade(4).length, 6);

  // Critical historical Unit 3 grade fix verified against Macmillan Scope & Sequence PDFs
  const g3u3 = studioUnits.byId('g3-u3');
  const g4u3 = studioUnits.byId('g4-u3');
  assert.equal(g3u3.title, 'It Keeps Changing');
  assert.equal(g4u3.title, 'How Much Is It?');

  // Exact Macmillan Unit 6 titles & pages
  const g3u6 = studioUnits.byId('g3-u6');
  const g4u6 = studioUnits.byId('g4-u6');
  assert.equal(g3u6.title, 'Look What I Made');
  assert.equal(g3u6.pages, 'pp. 88–103');
  assert.equal(g4u6.title, 'That Looks Good');
  assert.equal(g4u6.pages, 'pp. 88–103');
});

test('Studio Units 1-6: every cover image, vocab mp3, and game route exists on disk (zero 404s)', () => {
  for (const u of studioUnits.UNITS) {
    assert.ok(u.cover, `${u.id} missing cover`);
    assert.ok(fs.existsSync(path.join(ROOT, u.cover)), `${u.id} cover missing on disk: ${u.cover}`);

    const gameFile = String(u.realGame.route || '').split('?')[0];
    assert.ok(fs.existsSync(path.join(ROOT, gameFile)), `${u.id} realGame missing on disk: ${gameFile}`);

    for (const v of u.vocab || []) {
      if (v.mp3) {
        assert.ok(fs.existsSync(path.join(ROOT, v.mp3)), `${u.id} vocab mp3 missing: ${v.mp3}`);
      }
    }
    for (const ex of u.extraGames || []) {
      const exFile = String(ex.route || '').split('?')[0];
      assert.ok(fs.existsSync(path.join(ROOT, exFile)), `${u.id} extraGame missing: ${exFile}`);
    }
  }
});

test('tokenizeReadAlong highlights phonics target words accurately', () => {
  const g3u6Tokens = studioUnits.tokenizeReadAlong('Why did the whale whisper near the wheel?', 'wh-');
  const flagged = g3u6Tokens.filter((t) => t.isPhonics).map((t) => t.clean);
  assert.deepEqual(flagged, ['why', 'whale', 'whisper', 'wheel']);

  const g4u6Tokens = studioUnits.tokenizeReadAlong('She sold cold gold lemonade from an old recipe.', 'final -old');
  const flaggedOld = g4u6Tokens.filter((t) => t.isPhonics).map((t) => t.clean);
  assert.deepEqual(flaggedOld, ['sold', 'cold', 'gold', 'old']);
});

test('Game Maker Unit 6 sets register cleanly with 18 questions each', () => {
  const code = fs.readFileSync(path.join(ROOT, 'game-maker', 'js', 'sets-unit6.js'), 'utf8');
  const sets = [];
  const sandbox = { window: { GM: { sets } } };
  vm.runInNewContext(code, sandbox);

  assert.equal(sets.length, 2);
  const g3 = sets.find((s) => s.id === 'g3-u6-mega');
  const g4 = sets.find((s) => s.id === 'g4-u6-mega');
  assert.ok(g3 && g4, 'Both g3-u6-mega and g4-u6-mega must register');
  assert.equal(g3.questions.length, 18);
  assert.equal(g4.questions.length, 18);
  for (const s of [g3, g4]) {
    for (const it of s.questions) {
      assert.ok(it.q && Array.isArray(it.choices) && it.choices.length >= 2, `Invalid item in ${s.id}`);
      assert.ok(it.choices.includes(it.a), `Answer missing from choices in ${s.id}: ${it.q}`);
    }
  }
});
