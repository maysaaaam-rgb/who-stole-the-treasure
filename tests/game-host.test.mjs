import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const EAAGameHost = require('../js/eaa-game-host.js');

test('EAAGameHost creates collision-free run IDs and shuffles decks without mutating input', () => {
  const id1 = EAAGameHost.createRunId('slingshot2d', 's0', 1, 1700000000000);
  const id2 = EAAGameHost.createRunId('slingshot2d', 's0', 2, 1700000000000);
  assert.notEqual(id1, id2);
  assert.ok(id1.startsWith('s0-r1-'));

  const orig = ['a', 'b', 'c', 'd'];
  const copy = EAAGameHost.shuffleQuestions(orig, () => 0.25);
  assert.deepEqual(orig, ['a', 'b', 'c', 'd']);
  assert.equal(copy.length, 4);
  assert.deepEqual([...copy].sort(), ['a', 'b', 'c', 'd']);
});

test('EAAGameHost audio pool reuses idle channels and respects mute state', () => {
  const created = [];
  const pool = EAAGameHost.createAudioPool({
    maxChannels: 2,
    createAudio: () => {
      const a = { src: '', volume: 1, currentTime: 0, paused: true, ended: false, plays: 0, play() { this.paused = false; this.plays++; return Promise.resolve(); } };
      created.push(a);
      return a;
    }
  });

  assert.equal(pool.play('sfx/a.mp3', 0.6), true);
  assert.equal(pool.play('sfx/b.mp3', 0.7), true);
  assert.equal(created.length, 2);

  // Mark channel 0 idle -> next play reuses it rather than allocating a 3rd
  created[0].ended = true;
  assert.equal(pool.play('sfx/c.mp3', 0.8), true);
  assert.equal(created.length, 2);
  assert.equal(created[0].src, 'sfx/c.mp3');

  // Muted pool skips playback cleanly
  pool.setMuted(true);
  assert.equal(pool.play('sfx/d.mp3', 0.8), false);
});

test('EAAGameHost fullscreen toggle falls back to parent postMessage inside iframe', () => {
  const posted = [];
  const btn = {
    textContent: '',
    title: '',
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(ev, fn) { if (ev === 'click') this._click = fn; },
    removeEventListener(ev, fn) { if (ev === 'click' && this._click === fn) this._click = null; }
  };
  const fakeDoc = {
    fullscreenElement: null,
    fullscreenEnabled: false,
    documentElement: {},
    addEventListener() {},
    removeEventListener() {}
  };
  const fakeWin = {
    parent: { postMessage(msg) { posted.push(msg); } },
    addEventListener() {},
    removeEventListener() {}
  };

  const unbind = EAAGameHost.bindFullscreenButton(btn, { doc: fakeDoc, win: fakeWin });
  btn._click();

  assert.equal(posted.length, 1);
  assert.equal(posted[0].type, 'eaa:request-fullscreen');
  assert.equal(posted[0].action, 'toggle');

  unbind();
  assert.equal(btn._click, null);
});
