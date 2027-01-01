import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function makeFakeRecognizerClass() {
  const instances = [];
  class FakeSR {
    constructor() {
      this.lang = '';
      this.interimResults = false;
      this.maxAlternatives = 1;
      this.onresult = null;
      this.onerror = null;
      this.onend = null;
      this.started = false;
      this.aborted = false;
      instances.push(this);
    }
    start() { this.started = true; }
    stop() { this.aborted = true; if (this.onend) this.onend(); }
    abort() { this.aborted = true; if (this.onend) this.onend(); }
    emitResult(texts, isFinal = true) {
      if (!this.onresult) return;
      const group = texts.map((t) => ({ transcript: t }));
      group.isFinal = isFinal;
      this.onresult({ results: [group] });
    }
    emitError(error) {
      if (this.onerror) this.onerror({ error });
      if (this.onend) this.onend();
    }
  }
  return { FakeSR, instances };
}

test('ClubhouseEars: phonetic L2 matching accepts A1 aliases and blocks false positives', () => {
  const E = require('../mender-clubhouse/living/ears.js');
  assert.equal(E.near('masheen', 'machine'), true);
  assert.equal(E.near('forrest', 'forest'), true);
  assert.equal(E.near('bowl', 'ball'), true);
  assert.equal(E.near('beer', 'bear'), false);
  assert.equal(E.near('bloom', 'broom'), false);
  assert.equal(E.near('fast', 'feast'), false);
  assert.equal(E.heard('the masheen cleans my room', 'the machine cleans my room', 'machine'), true);
  assert.equal(E.heard('i see a beer', 'i see a bear', 'bear'), false);
  assert.equal(E.levenshtein('cat', 'hat'), 1);
});

test('ClubhouseEars.createListener: hush before start, mic privacy flag, 2-miss card fallback, stop preemption, error fallback', () => {
  const E = require('../mender-clubhouse/living/ears.js');
  const { FakeSR, instances } = makeFakeRecognizerClass();
  const order = [];
  let micFlag = 0;
  let moving = true;
  const heard = [];
  let cardsEvents = 0;

  const listener = E.createListener({
    Recognizer: FakeSR,
    onHush: () => order.push('hush'),
    onMicUsed: () => { micFlag++; order.push('mic'); },
    isMoving: () => moving,
    knows: (t) => /\b(run|jump|stop)\b/i.test(t),
    onHeard: (alts) => {
      heard.push(alts);
      if (alts.some((t) => /\b(run|stop)\b/i.test(t))) return true;
      return false;
    },
    onCards: () => { cardsEvents++; }
  });

  // Start calls onHush BEFORE rec.start() and records privacy flag once
  listener.start();
  assert.equal(order[0], 'hush');
  assert.equal(micFlag, 1);
  assert.equal(instances[0].started, true);

  // Interim "stop" preempts immediately while moving
  instances[0].emitResult(['please stop now'], false);
  assert.deepEqual(heard[0], ['stop']);
  assert.equal(listener.state().cards, false);

  // Two consecutive misses reveal word cards automatically
  listener.start();
  instances[1].emitResult(['blah']);
  assert.equal(listener.state().miss, 1);
  assert.equal(listener.state().cards, false);
  listener.start();
  instances[2].emitResult(['zzz']);
  assert.equal(listener.state().miss, 2);
  assert.equal(listener.state().cards, true);
  assert.ok(cardsEvents >= 1);

  // Mic permission error sets cards = true immediately without throwing
  const errSR = makeFakeRecognizerClass();
  const l2 = E.createListener({ Recognizer: errSR.FakeSR, onHeard: () => false });
  l2.start();
  errSR.instances[0].emitError('not-allowed');
  assert.equal(l2.state().cards, true);
  assert.equal(l2.state().listening, false);

  // Watchdog timer stops a stalled recognizer cleanly
  const stallSR = makeFakeRecognizerClass();
  let timedOut = false;
  const l3 = E.createListener({
    Recognizer: stallSR.FakeSR,
    timeoutMs: 15,
    onHeard: () => false,
    onTimeout: () => { timedOut = true; }
  });
  return new Promise((resolve) => {
    l3.start();
    setTimeout(() => {
      assert.equal(timedOut, true);
      assert.equal(l3.state().listening, false);
      resolve();
    }, 35);
  });
});

test('Clubhouse callers delegate to ClubhouseEars and toybox fixes hush + mic notice', () => {
  const hw = fs.readFileSync('mender-clubhouse/living/homework.js', 'utf8');
  assert.match(hw, /ClubhouseEars\.heard/);
  if (fs.existsSync('mender-clubhouse/living/toywater.js')) {
    const tw = fs.readFileSync('mender-clubhouse/living/toywater.js', 'utf8');
    assert.match(tw, /ClubhouseEars\.createTalkDock/);
  }
  if (fs.existsSync('mender-clubhouse/living/toybox.js')) {
    const tb = fs.readFileSync('mender-clubhouse/living/toybox.js', 'utf8');
    assert.match(tb, /ClubhouseEars\.createListener/);
    assert.match(tb, /snd\.hush\(\)/);
    assert.match(tb, /me\.mic/);
  }
});
