import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    clear() { map.clear(); },
    _dump() { return Object.fromEntries(map.entries()); }
  };
}

function loadBrain(opts = {}) {
  const code = fs.readFileSync(path.resolve('js/luna-classroom-brain.js'), 'utf8');
  const storage = opts.storage || createMemoryStorage();
  const win = {
    localStorage: storage,
    location: {
      pathname: opts.pathname || '/smart-board/index.html',
      search: opts.search || ''
    }
  };
  const sandbox = {
    window: win,
    globalThis: win,
    localStorage: storage,
    location: win.location,
    Date: opts.Date || Date,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    RegExp,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout: opts.setTimeout || setTimeout,
    clearTimeout: opts.clearTimeout || clearTimeout,
    setInterval: opts.setInterval || setInterval,
    clearInterval: opts.clearInterval || clearInterval
  };
  if (opts.document) {
    sandbox.document = opts.document;
    win.document = opts.document;
  }
  if (opts.MutationObserver) {
    sandbox.MutationObserver = opts.MutationObserver;
    win.MutationObserver = opts.MutationObserver;
  }
  vm.runInNewContext(code, sandbox);
  return { brain: win.EAALunaBrain, storage, win };
}

function createMockBuddy(activeClass = '3A') {
  const calls = {
    checkTimer: [],
    celebrateTeam: [],
    interactWithElement: [],
    nudge: [],
    pickAndTapPupil: 0,
    startHighFive: 0,
    lookAtBoard: 0,
    showClassMemoryWhisper: []
  };
  const api = {
    checkTimer(remainingSec, phase, el, opts) {
      calls.checkTimer.push({ remainingSec, phase, el, opts });
    },
    celebrateTeam(teamKey, delta, el, opts) {
      calls.celebrateTeam.push({ teamKey, delta, el, opts });
    },
    interactWithElement(elOrSel, opts) {
      calls.interactWithElement.push({ elOrSel, opts });
    },
    nudge(pose, text, opts) {
      calls.nudge.push({ pose, text, opts });
    },
    pickAndTapPupil() {
      calls.pickAndTapPupil += 1;
    },
    startHighFive() {
      calls.startHighFive += 1;
    },
    lookAtBoard() {
      calls.lookAtBoard += 1;
    },
    showClassMemoryWhisper(cls) {
      calls.showClassMemoryWhisper.push(cls);
    },
    getActiveClass() {
      return activeClass;
    }
  };
  return { api, calls };
}

test('1. parseClockSeconds parses MM:SS, M:SS, HH:MM:SS, emojis, and unit strings accurately', () => {
  const { brain } = loadBrain();
  assert.equal(brain.parseClockSeconds('05:00'), 300);
  assert.equal(brain.parseClockSeconds('1:30'), 90);
  assert.equal(brain.parseClockSeconds('00:10'), 10);
  assert.equal(brain.parseClockSeconds('00:00'), 0);
  assert.equal(brain.parseClockSeconds('⏱ 02:15'), 135);
  assert.equal(brain.parseClockSeconds('1:02:05'), 3725);
  assert.equal(brain.parseClockSeconds('5 min'), 300);
  assert.equal(brain.parseClockSeconds('30s'), 30);
  assert.equal(brain.parseClockSeconds(120), 120);
  assert.equal(brain.parseClockSeconds(''), null);
  assert.equal(brain.parseClockSeconds('not-a-clock'), null);
});

test('2. Situation 1: Smart Timer fires exact milestones 5:00 -> 2:30 -> 1:00 -> 0:10 -> 0:00 without duplicates', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);
  const fakeTimerEl = { id: 'timerDisplay' };
  let t = 1_700_000_000_000;

  const s0 = brain.onTimerSet(300, '5-Min Focus', fakeTimerEl, { now: t });
  assert.equal(s0.ok, true);
  assert.equal(s0.phase, 'start');
  assert.match(s0.text, /5 minutes/i);

  t += 60_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 240, el: fakeTimerEl, now: t }).phase, null);

  t += 90_000;
  const sHalf = brain.notifyEvent('timer_tick', { seconds: 150, el: fakeTimerEl, now: t });
  assert.equal(sHalf.phase, 'half');
  assert.match(sHalf.text, /halfway/i);

  t += 1_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 149, now: t }).phase, null);

  t += 89_000;
  const sOne = brain.notifyEvent('timer_tick', { seconds: 60, el: fakeTimerEl, now: t });
  assert.equal(sOne.phase, 'one_min');
  assert.match(sOne.text, /1 minute left/i);

  t += 50_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 10, el: fakeTimerEl, now: t }).phase, 'ten_sec');

  t += 10_000;
  const sDone = brain.notifyEvent('timer_tick', { seconds: 0, el: fakeTimerEl, now: t });
  assert.equal(sDone.phase, 'done');
  assert.ok(Array.isArray(sDone.nextActions) && sDone.nextActions.length >= 2);

  assert.deepEqual(
    calls.checkTimer.map((c) => [c.remainingSec, c.phase]),
    [[300, 'start'], [150, 'half'], [60, 'one_min'], [10, 'ten_sec'], [0, 'done']]
  );
  assert.equal(calls.checkTimer[4].el, fakeTimerEl);
  assert.equal(brain.getClassroomContext().timerActive, false);
});

test('3. Situation 1 edge case: short 60s timer skips half and one_min milestones', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3B');
  brain.init(api);
  let t = 1_700_000_000_000;

  brain.onTimerSet(60, '1-Min Sprint', null, { now: t });
  t += 30_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 30, now: t }).phase, null);
  t += 20_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 10, now: t }).phase, 'ten_sec');
  t += 10_000;
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 0, now: t }).phase, 'done');

  assert.deepEqual(calls.checkTimer.map((c) => c.phase), ['start', 'ten_sec', 'done']);
});

test('4. Situation 2: Noise escalation steps calm -> shh -> angry -> quiet recovery with Quiet XP suggestion', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('4A');
  brain.init(api);
  let t = 1_700_000_000_000;

  const r1 = brain.notifyEvent('noise', { level: 55, now: t });
  assert.equal(r1.pose, 'shh');
  assert.equal(brain.getClassroomContext().noiseState, 'loud');

  t += 10_000;
  const r2 = brain.notifyEvent('noise', { level: 82, now: t });
  assert.equal(r2.pose, 'angry');
  assert.equal(brain.getClassroomContext().noiseState, 'angry');

  t += 10_000;
  const r3 = brain.notifyEvent('noise', { level: 18, now: t });
  assert.equal(r3.recovered, true);
  assert.equal(r3.pose, 'cheer');
  assert.equal(r3.xpSuggestion, 5);
  assert.equal(brain.getClassroomContext().noiseState, 'calm');
  assert.deepEqual(calls.nudge.map((c) => c.pose), ['shh', 'angry', 'cheer']);
});

test('5. Situation 3a: getNextFairPupil uses persistent daily shuffle-bag without early repeats or PII storage', () => {
  const storage = createMemoryStorage();
  const pupils = [
    { id: 'student-3a-101', name: 'Pupil 101' },
    { id: 'student-3a-102', name: 'Pupil 102' },
    { id: 'student-3a-103', name: 'Pupil 103' },
    { id: 'student-3a-104', name: 'Pupil 104' }
  ];

  const { brain: brain1 } = loadBrain({ storage });
  const round1 = [
    brain1.getNextFairPupil(pupils, '3A').id,
    brain1.getNextFairPupil(pupils, '3A').id
  ];

  const { brain: brain2 } = loadBrain({ storage });
  round1.push(brain2.getNextFairPupil(pupils, '3A').id);
  round1.push(brain2.getNextFairPupil(pupils, '3A').id);

  assert.equal(new Set(round1).size, 4, 'Every pupil must be picked once before any repeats');

  const pick5 = brain2.getNextFairPupil(pupils, '3A').id;
  assert.notEqual(pick5, round1[3], 'Should avoid immediate back-to-back repeat across round boundary');

  const rawStored = JSON.stringify(storage._dump());
  assert.ok(!rawStored.includes('Pupil 101'), 'Must not store pupil display names in localStorage');
});

test('6. Situation 3b & 5: Team comeback detection (>=15 XP gap) and streak/milestone celebrations', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);
  let t = 1_700_000_000_000;

  const c1 = brain.notifyEvent('xp_awarded', { team: 'blue', delta: 10, now: t });
  assert.equal(c1.celebrated, true);
  assert.equal(calls.celebrateTeam.length, 1);
  assert.equal(calls.celebrateTeam[0].teamKey, 'blue');

  t += 12_000;
  const scRes = brain.notifyEvent('team_scores', { pink: 30, blue: 25, yellow: 20, green: 10, now: t });
  assert.equal(scRes.trailingTeam.team, 'green');
  assert.equal(scRes.trailingTeam.gap, 20);
  assert.equal(scRes.comeback.ok, true);
  assert.match(scRes.comeback.text, /Comeback Bonus/i);
  assert.ok(!/losing|behind|worst/i.test(scRes.comeback.text));

  t += 12_000;
  brain.notifyEvent('xp_awarded', { team: 'pink', delta: 5, now: t });
  t += 12_000;
  brain.notifyEvent('xp_awarded', { team: 'pink', delta: 5, now: t });
  t += 12_000;
  const streakRes = brain.notifyEvent('xp_awarded', { team: 'pink', delta: 5, now: t });
  assert.equal(streakRes.streak, 3);
  assert.equal(streakRes.celebrated, true);
  assert.match(streakRes.text, /streak/i);
});

test('7. Situation 4, 7, 8: Zero-shame scaffolds, Smart Board tool reactions, and silent 3-min idle rescue', () => {
  const { brain } = loadBrain({ pathname: '/smart-board/index.html' });
  const { api, calls } = createMockBuddy('4B');
  brain.init(api);
  let t = 1_700_000_000_000;

  const s1 = brain.notifyEvent('wrong_answer', { now: t });
  assert.equal(s1.ok, true);
  assert.equal(s1.pose, 'think');
  assert.match(s1.text, /Steal words from the question/i);

  t += 12_000;
  const toolRes = brain.notifyEvent('tool_opened', { tool: 'three_point', el: { id: 'card1' }, now: t });
  assert.equal(toolRes.ok, true);
  assert.equal(calls.interactWithElement.length, 1);
  assert.equal(calls.interactWithElement[0].opts.nonBlocking, true);

  assert.equal(brain.notifyEvent('idle_check', { now: t + 120_000 }).reason, 'not_idle_yet');

  const rescue = brain.notifyEvent('idle_check', { now: t + 185_000 });
  assert.equal(rescue.ok, true);
  assert.equal(rescue.silent, true);
  assert.equal(rescue.clickableChip, true);
  const lastNudge = calls.nudge[calls.nudge.length - 1];
  assert.equal(lastNudge.opts.silent, true);
  assert.equal(lastNudge.opts.autoSpeak, false);
});

test('8. Situation 11: Focus Mode, drawing/dragging guard, and per-category cooldowns prevent annoyance', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);
  let t = 1_700_000_000_000;

  assert.equal(brain.notifyEvent('wrong_answer', { now: t }).ok, true);
  const blocked = brain.notifyEvent('wrong_answer', { now: t + 3000 });
  assert.equal(blocked.suppressed, true);
  assert.equal(blocked.reason, 'category_cooldown');

  const allowed = brain.notifyEvent('wrong_answer', { now: t + 12_000 });
  assert.equal(allowed.ok, true);
  assert.notEqual(allowed.scaffoldId, 'steal_q');

  t += 30_000;
  brain.notifyEvent('drawing_start', { now: t });
  assert.equal(brain.notifyEvent('tool_opened', { tool: 'word_card', now: t + 500 }).reason, 'drawing');
  brain.notifyEvent('drawing_end', { now: t + 2000 });

  const beforeCalls = calls.nudge.length + calls.checkTimer.length + calls.celebrateTeam.length + calls.interactWithElement.length;
  brain.setFocusMode(true);
  assert.equal(brain.isFocusMode(), true);

  t += 30_000;
  assert.equal(brain.onTimerSet(300, 'Focus', null, { now: t }).suppressed, true);
  assert.equal(brain.notifyEvent('timer_tick', { seconds: 150, now: t + 150_000 }).suppressed, true);
  assert.equal(brain.notifyEvent('noise', { level: 85, now: t + 160_000 }).suppressed, true);
  assert.equal(brain.notifyEvent('xp_awarded', { team: 'yellow', delta: 15, now: t + 170_000 }).suppressed, true);
  assert.equal(brain.notifyEvent('wrong_answer', { now: t + 180_000 }).suppressed, true);
  assert.equal(brain.notifyEvent('tool_opened', { tool: 'quiz', now: t + 190_000 }).suppressed, true);

  const afterCalls = calls.nudge.length + calls.checkTimer.length + calls.celebrateTeam.length + calls.interactWithElement.length;
  assert.equal(afterCalls, beforeCalls);

  const ctx = brain.getClassroomContext();
  assert.equal(ctx.focusMode, true);
  assert.equal(ctx.teamScores.yellow, 15);
  assert.equal(ctx.timerSec, 150);
});

test('9. Situation 6, 9, 10, 12: Page awareness, Fast Finisher rotation, 22-Situation Catalog, Context, and Playbooks', () => {
  const { brain } = loadBrain({ pathname: '/studio/index.html', search: '?unit=g4-u1' });
  const { api } = createMockBuddy('4A');
  brain.init(api);

  const ctx = brain.getClassroomContext();
  assert.equal(ctx.page, 'studio');
  assert.equal(ctx.activeClass, '4A');
  assert.equal(ctx.grade, 4);
  for (const key of ['page', 'activeClass', 'lessonStage', 'mediaPlaying', 'timerSec', 'timerActive', 'timerTotalSec', 'teamScores', 'trailingTeam', 'focusMode', 'noiseState', 'recentEvents', 'suggestedAction']) {
    assert.ok(key in ctx, `Missing context field: ${key}`);
  }

  // Catalog has all 22 real ESL situations (12 core + 4 Luna 5.1 + 4 Luna 6.0 + 2 Luna 7.0)
  const catalog = brain.getSituationsCatalog();
  assert.equal(catalog.length, 22);
  for (const id of [
    'give_xp_streak', 'media_respect', 'lesson_step_cue', 'smart_intent',
    'high_five_reward', 'board_vision', 'class_memory_whisper', 'drop_context',
    'dance_choreography', 'gemini_live_voice'
  ]) {
    assert.ok(catalog.some((c) => c.id === id), `Missing situation ${id}`);
  }

  const g3a = brain.getFastFinisherChallenge(3);
  const g3b = brain.getFastFinisherChallenge(3);
  assert.equal(g3a.grade, 3);
  assert.notEqual(g3a.id, g3b.id);

  const g4a = brain.getFastFinisherChallenge(4);
  const g4b = brain.getFastFinisherChallenge(4);
  assert.equal(g4a.grade, 4);
  assert.notEqual(g4a.id, g4b.id);

  for (const item of catalog) {
    const res = brain.triggerPlaybook(item.id, item.id === 'timer_check' ? { seconds: 300 } : {});
    assert.equal(res.ok, true, `Playbook ${item.id} should succeed`);
    assert.ok(res.text && res.text.length > 5, `Playbook ${item.id} should return non-empty text`);
  }

  const exitRes = brain.triggerPlaybook('exit_wrap');
  assert.match(exitRes.text, /Capitals/i);
  assert.match(exitRes.text, /Finger spaces/i);
  assert.match(exitRes.text, /Full stops/i);
  assert.match(exitRes.text, /Writing XP/i);

  assert.equal(brain.triggerPlaybook('nonexistent_playbook').ok, false);

  brain.resetForTest();
  assert.equal(brain.isFocusMode(), false);
  assert.equal(brain.getClassroomContext().recentEvents.length, 0);
});

test('10. DOM MutationObserver watches #timerDisplay, Smart Board team pills, and anchor cards', () => {
  const observerInstances = [];
  class FakeMutationObserver {
    constructor(cb) { this.cb = cb; this.disconnected = false; observerInstances.push(this); }
    observe(target, cfg) { this.target = target; this.cfg = cfg; }
    disconnect() { this.disconnected = true; }
    trigger(muts = []) { if (!this.disconnected) this.cb(muts); }
  }

  const timerNode = { id: 'timerDisplay', textContent: '05:00', closest() { return null; } };
  const teamPills = [
    { getAttribute: () => '0', querySelector: () => ({ textContent: '30' }) },
    { getAttribute: () => '1', querySelector: () => ({ textContent: '10' }) },
    { getAttribute: () => '2', querySelector: () => ({ textContent: '20' }) },
    { getAttribute: () => '3', querySelector: () => ({ textContent: '25' }) }
  ];
  const fakeDoc = {
    title: 'Smart Board · 3A Ancient Egypt',
    hidden: false,
    body: { nodeType: 1, classList: { contains: () => false } },
    addEventListener() {},
    removeEventListener() {},
    querySelector(sel) {
      if (sel === '#timerDisplay') return timerNode;
      return null;
    },
    querySelectorAll(sel) {
      if (sel.includes('#timerDisplay')) return [timerNode];
      if (sel.includes('.sb-tpill')) return teamPills;
      return [];
    }
  };
  let fakeNow = 1_700_000_000_000;
  class FakeDate extends Date {
    constructor(...a) { super(...(a.length ? a : [fakeNow])); }
    static now() { return fakeNow; }
  }

  const { brain } = loadBrain({
    pathname: '/smart-board/index.html',
    document: fakeDoc,
    MutationObserver: FakeMutationObserver,
    Date: FakeDate,
    setInterval: () => 1,
    clearInterval: () => {}
  });
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);

  const ctx = brain.getClassroomContext();
  assert.deepEqual({ ...ctx.teamScores }, { pink: 30, blue: 10, yellow: 20, green: 25 });
  assert.equal(ctx.trailingTeam.team, 'blue');
  assert.equal(ctx.trailingTeam.gap, 20);

  const timerObs = observerInstances.find((o) => o.target === timerNode);
  assert.ok(timerObs);
  timerNode.textContent = '05:00'; timerObs.trigger();
  fakeNow += 1000; timerNode.textContent = '04:59'; timerObs.trigger();
  fakeNow += 149_000; timerNode.textContent = '02:30'; timerObs.trigger();
  fakeNow += 90_000; timerNode.textContent = '01:00'; timerObs.trigger();
  fakeNow += 50_000; timerNode.textContent = '00:10'; timerObs.trigger();
  fakeNow += 10_000; timerNode.textContent = '00:00'; timerObs.trigger();

  assert.deepEqual(calls.checkTimer.map((c) => c.phase), ['start', 'half', 'one_min', 'ten_sec', 'done']);

  fakeNow += 10_000;
  const bodyObs = observerInstances.find((o) => o.target === fakeDoc.body && o.cfg && o.cfg.childList);
  assert.ok(bodyObs);
  const anchorCard = { nodeType: 1, id: '', className: 'card anchor-card anchor-sky', textContent: 'Question Words Sprint' };
  bodyObs.trigger([{ addedNodes: [anchorCard] }]);
  assert.equal(calls.interactWithElement.length, 1);
  assert.match(calls.interactWithElement[0].opts.text, /Question Words/i);

  brain.resetForTest();
  assert.ok(observerInstances.every((o) => o.disconnected));
});

test('11. Luna 5.1 Give XP: detects body.eaa-v-board as page="give_xp" and coalesces rapid 3-pupil +XP taps into ONE cheer', () => {
  const fakeDoc = {
    title: 'Give XP · 3A',
    hidden: false,
    body: { nodeType: 1, classList: { contains: (c) => c === 'eaa-v-board' } },
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => []
  };
  const { brain } = loadBrain({ pathname: '/index.html', document: fakeDoc });
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);

  assert.equal(brain.getClassroomContext().page, 'give_xp');

  let t = 1_700_000_000_000;
  // Rapidly tap +5 XP on 3 different pupils within 1.2s (inside 1.8s coalescing window)
  const b1 = brain.notifyEvent('xp_awarded', { studentId: 'student-3a-101', delta: 5, now: t });
  const b2 = brain.notifyEvent('xp_awarded', { studentId: 'student-3a-102', delta: 5, now: t + 450 });
  const b3 = brain.notifyEvent('xp_awarded', { studentId: 'student-3a-103', delta: 5, now: t + 950 });
  assert.equal(b1.batched, true);
  assert.equal(b2.batchCount, 2);
  assert.equal(b3.batchCount, 3);
  assert.equal(calls.nudge.length, 0, 'Rapid taps should batch instead of spamming mid-burst');

  // Flush batch -> ONE warm class-streak cheer!
  const flushed = brain.flushGiveXpBatch({ now: t + 1850 });
  assert.equal(flushed.ok, true);
  assert.equal(flushed.coalesced, true);
  assert.equal(flushed.count, 3);
  assert.equal(flushed.totalDelta, 15);
  assert.match(flushed.text, /3 stars in a row/i);
  assert.equal(calls.nudge.length, 1);
  assert.equal(calls.nudge[0].pose, 'cheer');
  assert.equal(calls.nudge[0].opts.coalesced, true);
});

test('12. Luna 5.1 Give XP: rapid-tap batch auto-flushes when next tap arrives after 1.8s window and respects Focus Mode', () => {
  const { brain } = loadBrain({ pathname: '/index.html' });
  const { api, calls } = createMockBuddy('4A');
  brain.init(api);
  let t = 1_700_000_000_000;

  brain.notifyEvent('give_xp_tap', { studentId: 'student-4a-201', delta: 5, now: t });
  brain.notifyEvent('give_xp_tap', { studentId: 'student-4a-202', delta: 5, now: t + 500 });
  // Tap after 2.0s triggers automatic flush of prior 2-pupil streak
  const third = brain.notifyEvent('give_xp_tap', { studentId: 'student-4a-203', delta: 5, now: t + 2000 });
  assert.ok(third.flushedPrev && third.flushedPrev.ok);
  assert.equal(third.flushedPrev.count, 2);
  assert.equal(calls.nudge.length, 1);

  // Focus Mode suppresses coalesced cheer
  brain.setFocusMode(true);
  brain.notifyEvent('give_xp_tap', { studentId: 'student-4a-204', delta: 5, now: t + 2500 });
  const suppressed = brain.flushGiveXpBatch({ now: t + 10_000 });
  assert.equal(suppressed.suppressed, true);
  assert.equal(calls.nudge.length, 1);
});

test('13. Luna 5.1 Media Quiet-Respect: isMediaPlaying() ignores Luna own pose videos but detects unmuted lesson video/audio', () => {
  const lunaWrap = { id: 'eaaLunaWrap', parentNode: null };
  const lunaSilentVideo = {
    tagName: 'VIDEO', paused: false, ended: false, muted: true, volume: 0, readyState: 4,
    parentNode: lunaWrap, closest: (sel) => (sel === '#eaaLunaWrap' ? lunaWrap : null)
  };
  const lessonVideo = {
    tagName: 'VIDEO', paused: true, ended: false, muted: false, volume: 1, readyState: 4,
    parentNode: { id: 'sh-stage', parentNode: null }, closest: () => null
  };
  const lessonAudio = {
    tagName: 'AUDIO', paused: true, ended: false, muted: false, volume: 0.9, readyState: 4,
    parentNode: { id: 'stage', parentNode: null }, closest: () => null
  };
  const fakeDoc = {
    title: 'Studio Show',
    hidden: false,
    body: { nodeType: 1, classList: { contains: () => false } },
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    querySelectorAll(sel) {
      if (sel === 'audio, video') return [lunaSilentVideo, lessonVideo, lessonAudio];
      return [];
    }
  };

  const { brain } = loadBrain({ pathname: '/studio/index.html', document: fakeDoc });
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);

  // Only Luna's muted video playing -> NOT considered lesson media playing
  assert.equal(brain.isMediaPlaying(), false);
  assert.equal(brain.getClassroomContext().mediaPlaying, false);

  // Lesson video unpaused & unmuted -> isMediaPlaying() = true and nudges automatically get silent: true!
  lessonVideo.paused = false;
  assert.equal(brain.isMediaPlaying(), true);
  assert.equal(brain.getClassroomContext().mediaPlaying, true);

  brain.notifyEvent('wrong_answer', { now: 1_700_000_000_000 });
  assert.equal(calls.nudge.length, 1);
  assert.equal(calls.nudge[0].opts.silent, true);
  assert.equal(calls.nudge[0].opts.autoSpeak, false);
  assert.equal(calls.nudge[0].opts.mediaRespect, true);

  // Pause video, play lesson audio MP3 -> still true
  lessonVideo.paused = true;
  lessonAudio.paused = false;
  assert.equal(brain.isMediaPlaying(), true);

  // Stop audio -> false again, next nudge is NOT forced silent
  lessonAudio.paused = true;
  assert.equal(brain.isMediaPlaying(), false);
  brain.notifyEvent('wrong_answer', { now: 1_700_000_020_000 });
  assert.equal(calls.nudge[1].opts.mediaRespect, undefined);
  brain.resetForTest();
});

test('14. Luna 5.1 Lesson Stage Detection across Studio (.sh-step.on), Wednesday (#steps .step-btn.on), and Calm Lessons (#parts li.now)', () => {
  // A) Studio stage 4 (Game)
  const studioDoc = {
    title: 'Living Literacy Studio',
    hidden: false,
    body: { nodeType: 1, classList: { contains: () => false } },
    addEventListener() {}, removeEventListener() {},
    querySelector(sel) {
      if (sel === '.sh-step.on') return { getAttribute: () => '4', textContent: '4 Games' };
      return null;
    },
    querySelectorAll: () => []
  };
  const { brain: bStudio } = loadBrain({ pathname: '/studio/index.html', document: studioDoc });
  bStudio.init();
  assert.equal(bStudio.getClassroomContext().page, 'studio');
  assert.equal(bStudio.getClassroomContext().lessonStage, 'game');

  // B) Wednesday Lessons stage 4 (5 · Exit) + active class 4B
  const wedDoc = {
    title: 'Wednesday 30 Dec 2026',
    hidden: false,
    body: { nodeType: 1, classList: { contains: () => false } },
    addEventListener() {}, removeEventListener() {},
    querySelector(sel) {
      if (sel.includes('.step-btn.on')) return { getAttribute: () => '4', textContent: '5 · Exit' };
      if (sel === '#class-sw button.on') return { textContent: '4B · Market' };
      return null;
    },
    querySelectorAll: () => []
  };
  const { brain: bWed } = loadBrain({ pathname: '/wednesday-30dec-lessons/index.html', document: wedDoc });
  bWed.init();
  const wedCtx = bWed.getClassroomContext();
  assert.equal(wedCtx.page, 'lesson');
  assert.equal(wedCtx.lessonStage, 'exit');
  assert.equal(wedCtx.activeClass, '4B');
  assert.equal(wedCtx.grade, 4);

  // C) Calm Lessons active #parts li.now ("Story")
  const calmDoc = {
    title: 'Calm lesson',
    hidden: false,
    body: { nodeType: 1, classList: { contains: () => false } },
    addEventListener() {}, removeEventListener() {},
    querySelector(sel) {
      if (sel === '#parts li.now') return { textContent: 'Story' };
      return null;
    },
    querySelectorAll: () => []
  };
  const { brain: bCalm } = loadBrain({ pathname: '/calm-lessons/index.html', document: calmDoc });
  bCalm.init();
  assert.equal(bCalm.getClassroomContext().page, 'lesson');
  assert.equal(bCalm.getClassroomContext().lessonStage, 'story');
  bStudio.resetForTest();
  bWed.resetForTest();
  bCalm.resetForTest();
});

test('15. Luna 5.1 thinkAndAct: Fair Pupil & Timer utterances dispatch exact physical buddy actions', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);
  let t = 1_700_000_000_000;

  const r1 = brain.thinkAndAct("Who hasn't had a turn?", { now: t });
  assert.equal(r1.intent, 'pick_pupil');
  assert.equal(r1.action, 'pick_and_tap_pupil');
  assert.equal(calls.pickAndTapPupil, 1);

  const r2 = brain.thinkAndAct('pick someone', { now: t + 5000 });
  assert.equal(r2.intent, 'pick_pupil');
  assert.equal(calls.pickAndTapPupil, 2);

  const r3 = brain.thinkAndAct('set 5 minutes', { now: t + 10_000 });
  assert.equal(r3.intent, 'set_timer');
  assert.equal(r3.params.seconds, 300);
  assert.equal(calls.checkTimer.length, 1);
  assert.equal(calls.checkTimer[0].remainingSec, 300);

  const r4 = brain.thinkAndAct('3 min timer', { now: t + 20_000 });
  assert.equal(r4.intent, 'set_timer');
  assert.equal(r4.params.seconds, 180);
  assert.equal(calls.checkTimer[1].remainingSec, 180);
});

test('16. Luna 5.1 thinkAndAct: Noise, Sentence Scaffold, Fast Finisher, and Exit Wrap utterances', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('4B');
  brain.init(api);
  let t = 1_700_000_000_000;

  const n1 = brain.thinkAndAct('we are too loud', { now: t });
  assert.equal(n1.intent, 'quiet_check');
  assert.equal(n1.pose, 'shh');

  const n2 = brain.thinkAndAct('noisy', { now: t + 10_000 });
  assert.equal(n2.intent, 'quiet_check');

  const sc1 = brain.thinkAndAct('stuck on sentence', { now: t + 20_000 });
  assert.equal(sc1.intent, 'stuck_sentence');
  assert.equal(sc1.pose, 'think');

  const sc2 = brain.thinkAndAct('kids giving one word answer', { now: t + 30_000 });
  assert.equal(sc2.intent, 'stuck_sentence');

  const ff1 = brain.thinkAndAct('finished early', { now: t + 40_000 });
  assert.equal(ff1.intent, 'fast_finisher');
  assert.ok(ff1.params.challenge && ff1.params.challenge.tier.includes('Star Author'));

  const ff2 = brain.thinkAndAct('fast finisher', { now: t + 50_000 });
  assert.equal(ff2.intent, 'fast_finisher');

  const ex1 = brain.thinkAndAct('exit sentence', { now: t + 60_000 });
  assert.equal(ex1.intent, 'exit_wrap');
  assert.match(ex1.reply, /Capitals/i);

  const ex2 = brain.thinkAndAct('5 minutes left', { now: t + 70_000 });
  assert.equal(ex2.intent, 'exit_wrap');
  assert.ok(calls.nudge.length >= 6);
});

test('17. Luna 5.1 thinkAndAct: Team celebration, Focus Mode toggle, Restless Reset, and Comeback Boost', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3B');
  brain.init(api);
  let t = 1_700_000_000_000;

  const tm = brain.thinkAndAct('celebrate green team', { now: t });
  assert.equal(tm.intent, 'celebrate_team');
  assert.equal(tm.params.team, 'green');
  assert.equal(calls.celebrateTeam.length, 1);
  assert.equal(calls.celebrateTeam[0].teamKey, 'green');

  const rr = brain.thinkAndAct('class is restless, need a brain break', { now: t + 10_000 });
  assert.equal(rr.intent, 'restless_reset');
  assert.equal(rr.pose, 'jump');

  const cb = brain.thinkAndAct('give a comeback boost', { now: t + 20_000 });
  assert.equal(cb.intent, 'comeback_boost');
  assert.equal(cb.pose, 'cheer');

  const fOn = brain.thinkAndAct('quiet mode', { now: t + 30_000 });
  assert.equal(fOn.intent, 'focus_mode');
  assert.equal(fOn.params.on, true);
  assert.equal(brain.isFocusMode(), true);

  const fOff = brain.thinkAndAct('focus off', { now: t + 40_000 });
  assert.equal(fOff.intent, 'focus_mode');
  assert.equal(fOff.params.on, false);
  assert.equal(brain.isFocusMode(), false);

  const fWord = brain.thinkAndAct('focus', { now: t + 50_000 });
  assert.equal(fWord.intent, 'focus_mode');
  assert.equal(fWord.params.on, true);
});

test('18. Luna 5.1 thinkAndAct: Open-ended English & vocab questions fall back cleanly to gemini_ask with live context', () => {
  const { brain } = loadBrain({ pathname: '/studio/index.html', search: '?unit=g3-u1' });
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);

  const q1 = brain.thinkAndAct('What does noisy mean?');
  assert.equal(q1.intent, 'gemini_ask');
  assert.equal(q1.action, 'ask_gemini');
  assert.equal(q1.params.context.page, 'studio');
  assert.equal(q1.params.context.grade, 3);

  const q2 = brain.thinkAndAct('How do you spell pyramid?');
  assert.equal(q2.intent, 'gemini_ask');

  const q3 = brain.thinkAndAct('Tell me a fun fact about Ancient Egypt!');
  assert.equal(q3.intent, 'gemini_ask');
  assert.equal(calls.nudge.length, 0, 'gemini_ask should not trigger conflicting local physical actions');
  assert.equal(calls.checkTimer.length, 0);
  assert.equal(calls.pickAndTapPupil, 0);
});

test('19. Luna 5.1 Noise integration: accepts partner-buddy { level: string, pct: number } and string-only level payloads', () => {
  const { brain } = loadBrain();
  const { api, calls } = createMockBuddy('3A');
  brain.init(api);
  let t = 1_700_000_000_000;

  // partner-buddy.js sends { level: 'rising', pct: 52 } -> gentle shh
  const r1 = brain.notifyEvent('noise_level', { level: 'rising', pct: 52, now: t });
  assert.equal(r1.ok, true);
  assert.equal(r1.pose, 'shh');
  assert.equal(brain.getClassroomContext().noiseState, 'loud');

  // partner-buddy.js sends { level: 'loud', pct: 82 } -> escalates to playful angry
  t += 10_000;
  const r2 = brain.notifyEvent('noise_level', { level: 'loud', pct: 82, now: t });
  assert.equal(r2.ok, true);
  assert.equal(r2.pose, 'angry');
  assert.equal(brain.getClassroomContext().noiseState, 'angry');

  // partner-buddy.js sends { level: 'calm', pct: 12 } -> quiet recovery cheer + Quiet XP
  t += 10_000;
  const r3 = brain.notifyEvent('noise_level', { level: 'calm', pct: 12, now: t });
  assert.equal(r3.ok, true);
  assert.equal(r3.recovered, true);
  assert.equal(r3.pose, 'cheer');
  assert.equal(brain.getClassroomContext().noiseState, 'calm');

  // String-only fallback without pct also resolves properly
  t += 10_000;
  const r4 = brain.notifyEvent('noise_level', { level: 'loud', now: t });
  assert.equal(r4.ok, true);
  assert.equal(brain.getClassroomContext().noiseState, 'loud');
  assert.equal(calls.nudge.length, 4);
});

test('20. Luna 6.0 getClassMemoryWhisper reads private local eaa_partner_notes_v1 without PII', () => {
  const storage = createMemoryStorage();
  storage.setItem('eaa_partner_notes_v1', JSON.stringify({
    '3B': [
      {
        summary: 'Great teamwork on Unit 2 Mars Harvest',
        reviewNext: ['harvest', 'barter'],
        nextWarmup: '1-min picture flash with harvest & barter',
        at: '2026-12-30'
      }
    ],
    '4A': [
      {
        summary: 'Practiced 3-point sentences with because',
        reviewNext: [],
        nextWarmup: '',
        at: '2026-12-30'
      }
    ]
  }));

  const { brain } = loadBrain({ storage });
  const { api } = createMockBuddy('3B');
  brain.init(api);

  // Explicit classId with review words
  const w3b = brain.getClassMemoryWhisper('3B');
  assert.ok(w3b);
  assert.equal(w3b.classId, '3B');
  assert.deepEqual([...w3b.reviewWords], ['harvest', 'barter']);
  assert.match(w3b.text, /3B/);
  assert.match(w3b.text, /harvest/);
  assert.match(w3b.text, /barter/);
  assert.equal(w3b.warmupPrompt, '1-min picture flash with harvest & barter');

  // Case-insensitive lookup & active-class fallback
  const wDefault = brain.getClassMemoryWhisper();
  assert.ok(wDefault && wDefault.classId === '3B');
  const w4a = brain.getClassMemoryWhisper('4a');
  assert.ok(w4a && w4a.classId === '4A');
  assert.doesNotMatch(w4a.text, /3-point sentences/, 'the private note itself never goes on the class screen');

  // Returns null cleanly when no note exists for class
  assert.equal(brain.getClassMemoryWhisper('4B'), null);
});

test('21. Luna 6.0 getFollowUpChips returns tailored 2–3 predictive chips for every interaction kind', () => {
  const { brain } = loadBrain();

  const ans = brain.getFollowUpChips('answer');
  assert.deepEqual([...ans].map((c) => c.id), ['slower', 'xp', 'pick']);
  const look = brain.getFollowUpChips('board_look');
  assert.deepEqual([...look].map((c) => c.id), ['slower', 'xp', 'pick']);

  const dropTimer = brain.getFollowUpChips('drop_timer');
  assert.deepEqual([...dropTimer].map((c) => c.id), ['add1m', 'set5m', 'check']);

  const dropPupil = brain.getFollowUpChips('drop_pupil', { pupilId: 'student-3a-101' });
  assert.deepEqual([...dropPupil].map((c) => c.id), ['xp5', 'high5', 'pick']);
  assert.equal(dropPupil[0].pupilId, 'student-3a-101');

  const highFive = brain.getFollowUpChips('high_five');
  assert.deepEqual([...highFive].map((c) => c.id), ['xp5', 'pick']);

  const timerDone = brain.getFollowUpChips('timer_done');
  assert.ok(timerDone.length >= 2 && timerDone.length <= 3);

  const dropCard = brain.getFollowUpChips('drop_card');
  assert.ok(dropCard.some((c) => c.id === 'slower'));

  // Immutability check: mutating returned chip must not affect subsequent calls
  ans[0].label = 'MUTATED';
  assert.equal(brain.getFollowUpChips('answer')[0].label, '🔊 Slower');
});

test('22. Luna 6.0 thinkAndAct dispatches high_five, look_board, and class_memory intents', () => {
  const storage = createMemoryStorage();
  storage.setItem('eaa_partner_notes_v1', JSON.stringify({
    '3B': [{ summary: 'Mars harvest vocab', reviewNext: ['harvest', 'barter'], nextWarmup: 'Quick 1-min flash' }]
  }));
  const { brain } = loadBrain({ storage });
  const { api, calls } = createMockBuddy('3B');
  brain.init(api);

  // High-Five intent
  const hf = brain.thinkAndAct('give a high five');
  assert.equal(hf.intent, 'high_five');
  assert.equal(hf.action, 'start_high_five');
  assert.equal(calls.startHighFive, 1);

  const hf2 = brain.thinkAndAct('high five');
  assert.equal(hf2.intent, 'high_five');
  assert.equal(calls.startHighFive, 2);

  // Look at Board intent
  const lb1 = brain.thinkAndAct('look at the board');
  assert.equal(lb1.intent, 'look_board');
  assert.equal(lb1.action, 'look_at_board');
  assert.equal(calls.lookAtBoard, 1);

  const lb2 = brain.thinkAndAct('read the board');
  assert.equal(lb2.intent, 'look_board');
  assert.equal(calls.lookAtBoard, 2);

  const lb3 = brain.thinkAndAct('check the board');
  assert.equal(lb3.intent, 'look_board');
  assert.equal(calls.lookAtBoard, 3);

  // Class Memory intent with saved note
  const cm1 = brain.thinkAndAct('what did we do last time?');
  assert.equal(cm1.intent, 'class_memory');
  assert.match(cm1.reply, /harvest/);
  assert.equal(calls.showClassMemoryWhisper.length, 1);
  assert.equal(calls.showClassMemoryWhisper[0], '3B');

  const cm2 = brain.thinkAndAct('class memory', { classId: '4B' });
  assert.equal(cm2.intent, 'class_memory');
  assert.equal(cm2.params.whisper, null);
  assert.match(cm2.reply, /No saved notes/i);
});

test('23. Luna 6.1 SAFE_ACTION_TOOLS allowlist exposes all safe tools and rejects arbitrary commands', () => {
  const { brain } = loadBrain();
  assert.ok(Array.isArray(brain.SAFE_ACTION_TOOLS));
  for (const tool of ['open_view', 'switch_class', 'write_board', 'draw_board', 'open_tool', 'remove_item', 'set_timer', 'pick_pupil', 'high_five', 'look_board']) {
    assert.ok(brain.SAFE_ACTION_TOOLS.includes(tool), `Missing safe tool ${tool}`);
  }
  const unknown = brain.planVoiceActions('run arbitrary eval javascript');
  assert.equal(unknown.matched, false);
  assert.equal(unknown.actions.length, 0);
});

test('24. Luna 6.1 planVoiceActions: open_view covers Give XP, Smart Board, Games, Today, Lantern Floor, Studio, Shop', () => {
  const { brain } = loadBrain();
  const cases = [
    ['open give xp', 'give_xp'],
    ['open smart board', 'smart_board'],
    ['go to games', 'games'],
    ['open today', 'today'],
    ['open lantern floor', 'lantern_floor'],
    ['open studio', 'studio'],
    ['open shop', 'shop'],
    ['go to class island', 'island'],
    ['open calm lessons', 'calm_lessons'],
    ['open partner', 'partner']
  ];
  for (const [phrase, target] of cases) {
    const plan = brain.planVoiceActions(phrase);
    assert.equal(plan.matched, true, `Should match "${phrase}"`);
    assert.equal(plan.actions.length, 1);
    assert.equal(plan.actions[0].tool, 'open_view');
    assert.equal(plan.actions[0].args.target, target);
  }
});

test('25. Luna 6.1 planVoiceActions: switch_class normalizes 3A/3B/4A/4B', () => {
  const { brain } = loadBrain();
  assert.equal(brain.planVoiceActions('switch to 3B').actions[0].args.classId, '3B');
  assert.equal(brain.planVoiceActions('open class 4a').actions[0].args.classId, '4A');
  assert.equal(brain.planVoiceActions('change class to 4B').actions[0].args.classId, '4B');
  assert.equal(brain.planVoiceActions('switch to 3b').actions[0].tool, 'switch_class');
});

test('26. Luna 6.1 planVoiceActions: write_board preserves punctuation, quotes, internal "and", and styles', () => {
  const { brain } = loadBrain();

  const p1 = brain.planVoiceActions('write My favourite animal is a whale on the board');
  assert.equal(p1.matched, true);
  assert.equal(p1.actions[0].tool, 'write_board');
  assert.equal(p1.actions[0].args.text, 'My favourite animal is a whale');
  assert.equal(p1.actions[0].args.style, 'sentence');

  const p2 = brain.planVoiceActions("put 'What happened at the museum?' on the board");
  assert.equal(p2.matched, true);
  assert.equal(p2.actions[0].tool, 'write_board');
  assert.equal(p2.actions[0].args.text, 'What happened at the museum?');

  const p3 = brain.planVoiceActions('write the word pyramid');
  assert.equal(p3.matched, true);
  assert.equal(p3.actions[0].tool, 'write_board');
  assert.equal(p3.actions[0].args.text, 'pyramid');
  assert.equal(p3.actions[0].args.style, 'word');

  // Unquoted "and" inside sentence text must NOT split into broken actions
  const p4 = brain.planVoiceActions('write I like apples and bananas on the board');
  assert.equal(p4.actions.length, 1);
  assert.equal(p4.actions[0].args.text, 'I like apples and bananas');
});

test('27. Luna 6.1 planVoiceActions: draw_board extracts clean subjects', () => {
  const { brain } = loadBrain();
  const d1 = brain.planVoiceActions('draw a blue whale');
  assert.equal(d1.matched, true);
  assert.equal(d1.actions[0].tool, 'draw_board');
  assert.equal(d1.actions[0].args.subject, 'blue whale');

  const d2 = brain.planVoiceActions('draw a pyramid on the board');
  assert.equal(d2.matched, true);
  assert.equal(d2.actions[0].tool, 'draw_board');
  assert.equal(d2.actions[0].args.subject, 'pyramid');
});

test('28. Luna 6.1 planVoiceActions: open_tool handles anchor tools, board race, and topics', () => {
  const { brain } = loadBrain();

  const t1 = brain.planVoiceActions('open question words');
  assert.equal(t1.actions[0].tool, 'open_tool');
  assert.equal(t1.actions[0].args.tool, 'question_words');

  const t2 = brain.planVoiceActions('open a quiz about ocean animals');
  assert.equal(t2.actions[0].tool, 'open_tool');
  assert.equal(t2.actions[0].args.tool, 'quiz');
  assert.equal(t2.actions[0].args.topic, 'ocean animals');

  const t3 = brain.planVoiceActions('open word card for barter');
  assert.equal(t3.actions[0].tool, 'open_tool');
  assert.equal(t3.actions[0].args.tool, 'word_card');
  assert.equal(t3.actions[0].args.topic, 'barter');

  const t4 = brain.planVoiceActions('open board race');
  assert.equal(t4.actions[0].tool, 'open_tool');
  assert.equal(t4.actions[0].args.tool, 'board_race');
});

test('29. Luna 6.1 planVoiceActions: remove_item handles card, undo, timer, overlay, and clear_board with needsConfirm: true', () => {
  const { brain } = loadBrain();

  assert.equal(brain.planVoiceActions('remove the card').actions[0].args.target, 'card');
  assert.equal(brain.planVoiceActions('delete that card').actions[0].args.target, 'card');
  assert.equal(brain.planVoiceActions('close the popup').actions[0].args.target, 'overlay');
  assert.equal(brain.planVoiceActions('undo').actions[0].args.target, 'undo');
  assert.equal(brain.planVoiceActions('stop timer').actions[0].args.target, 'timer');
  assert.equal(brain.planVoiceActions('remove timer').actions[0].args.target, 'timer');

  const clear1 = brain.planVoiceActions('clear the board');
  assert.equal(clear1.actions[0].tool, 'remove_item');
  assert.equal(clear1.actions[0].args.target, 'clear_board');
  assert.equal(clear1.actions[0].needsConfirm, true);

  const clear2 = brain.planVoiceActions('erase everything');
  assert.equal(clear2.actions[0].args.target, 'clear_board');
  assert.equal(clear2.actions[0].needsConfirm, true);
});

test('30. Luna 6.1 Compound multi-step utterances split cleanly outside quotes and dispatch via executeVoiceActions', () => {
  const { brain } = loadBrain();
  const executed = [];
  const buddyApi = {
    executeVoiceActions(actions, raw) {
      executed.push({ actions, raw });
    },
    getActiveClass: () => '3B'
  };
  brain.init(buddyApi);

  const c1 = brain.thinkAndAct("remove the card and write 'I can barter at the market' and set 3 minutes");
  assert.equal(c1.intent, 'remove_item');
  assert.equal(c1.actions.length, 3);
  assert.equal(c1.actions[0].tool, 'remove_item');
  assert.equal(c1.actions[0].args.target, 'card');
  assert.equal(c1.actions[1].tool, 'write_board');
  assert.equal(c1.actions[1].args.text, 'I can barter at the market');
  assert.equal(c1.actions[2].tool, 'set_timer');
  assert.equal(c1.actions[2].args.seconds, 180);
  assert.equal(executed.length, 1);
  assert.equal(executed[0].actions.length, 3);

  const c2 = brain.thinkAndAct('switch to 4A and open give xp');
  assert.equal(c2.actions.length, 2);
  assert.equal(c2.actions[0].tool, 'switch_class');
  assert.equal(c2.actions[0].args.classId, '4A');
  assert.equal(c2.actions[1].tool, 'open_view');
  assert.equal(c2.actions[1].args.target, 'give_xp');

  // Quoted "and" stays intact inside compound chain
  const c3 = brain.planVoiceActions("write 'Cats and dogs play' and then set 2 minutes");
  assert.equal(c3.actions.length, 2);
  assert.equal(c3.actions[0].args.text, 'Cats and dogs play');
  assert.equal(c3.actions[1].args.seconds, 120);

  // Unmatched open-ended question still falls through to gemini_ask with empty actions
  const q = brain.thinkAndAct('What does archaeologist mean?');
  assert.equal(q.intent, 'gemini_ask');
  assert.equal(q.actions.length, 0);
  assert.equal(executed.length, 2);
});

test('31. Luna 7.0 SAFE_ACTION_TOOLS includes perform_move & toggle_live_voice and catalog has 22 situations', () => {
  const { brain } = loadBrain();
  assert.ok(brain.SAFE_ACTION_TOOLS.includes('perform_move'));
  assert.ok(brain.SAFE_ACTION_TOOLS.includes('toggle_live_voice'));
  assert.equal(Object.isFrozen(brain.SAFE_ACTION_TOOLS), true);
  assert.equal(brain.getSituationsCatalog().length, 22);
});

test('32. Luna 7.0 Choreography moves: dance, spin, bow, march, tiptoe, stretch, and party/moonwalk', () => {
  const { brain } = loadBrain();
  const cases = [
    ['dance', 'dance'],
    ['do a dance', 'dance'],
    ['happy dance', 'dance'],
    ['party dance', 'dance'],
    ['spin', 'spin'],
    ['twirl', 'spin'],
    ['victory spin', 'spin'],
    ['bow', 'bow'],
    ['take a bow', 'bow'],
    ['march', 'march'],
    ['march in place', 'march'],
    ['tiptoe', 'tiptoe'],
    ['sneak', 'tiptoe'],
    ['stretch', 'stretch'],
    ['quick stretch', 'stretch'],
    ['brain break', 'stretch'],
    ['celebrate', 'party'],
    ['party', 'party'],
    ['moonwalk', 'party']
  ];
  for (const [phrase, expectedMove] of cases) {
    const plan = brain.planVoiceActions(phrase);
    assert.equal(plan.matched, true, `Should match "${phrase}"`);
    assert.equal(plan.actions.length, 1);
    assert.equal(plan.actions[0].tool, 'perform_move', `Phrase "${phrase}" should map to perform_move`);
    assert.equal(plan.actions[0].args.move, expectedMove, `Phrase "${phrase}" should map to move "${expectedMove}"`);
  }

  // Team celebration must still route to celebrate_team, not generic party move
  const teamPlan = brain.planVoiceActions('celebrate green team');
  assert.equal(teamPlan.actions[0].tool, 'celebrate_team');
  assert.equal(teamPlan.actions[0].args.team, 'green');
});

test('33. Luna 7.0 Live Voice intents: start/stop Gemini Live natural voice', () => {
  const { brain } = loadBrain();
  for (const phrase of ['start live voice', 'gemini live', 'live talk', 'talk live']) {
    const p = brain.planVoiceActions(phrase);
    assert.equal(p.matched, true, `Should match "${phrase}"`);
    assert.equal(p.actions[0].tool, 'toggle_live_voice');
    assert.equal(p.actions[0].args.on, true);
  }
  for (const phrase of ['stop live voice', 'end live', 'hang up']) {
    const p = brain.planVoiceActions(phrase);
    assert.equal(p.matched, true, `Should match "${phrase}"`);
    assert.equal(p.actions[0].tool, 'toggle_live_voice');
    assert.equal(p.actions[0].args.on, false);
  }
});

test('34. Luna 7.0 Compound chains: write + dance and multi-move choreography', () => {
  const { brain } = loadBrain();

  const p1 = brain.planVoiceActions('write Well done class on the board and dance');
  assert.equal(p1.matched, true);
  assert.equal(p1.actions.length, 2);
  assert.equal(p1.actions[0].tool, 'write_board');
  assert.equal(p1.actions[0].args.text, 'Well done class');
  assert.equal(p1.actions[1].tool, 'perform_move');
  assert.equal(p1.actions[1].args.move, 'dance');

  const p2 = brain.planVoiceActions('spin and then take a bow');
  assert.equal(p2.actions.length, 2);
  assert.equal(p2.actions[0].tool, 'perform_move');
  assert.equal(p2.actions[0].args.move, 'spin');
  assert.equal(p2.actions[1].tool, 'perform_move');
  assert.equal(p2.actions[1].args.move, 'bow');
});

test('35. Luna 7.0 thinkAndAct dispatches perform_move & toggle_live_voice via executeVoiceActions and legacy callbacks', () => {
  // A) Via executeVoiceActions
  const { brain: b1 } = loadBrain();
  const dispatched = [];
  b1.init({ executeVoiceActions(actions) { dispatched.push(actions); }, getActiveClass: () => '3A' });
  const r1 = b1.thinkAndAct('write Well done class on the board and dance');
  assert.equal(r1.intent, 'write_board');
  assert.equal(r1.actions.length, 2);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0][1].tool, 'perform_move');
  assert.equal(dispatched[0][1].args.move, 'dance');

  const r2 = b1.thinkAndAct('gemini live');
  assert.equal(r2.intent, 'toggle_live_voice');
  assert.equal(r2.actions[0].args.on, true);

  // B) Via legacy single-action callbacks (performMove / toggleLiveVoice)
  const { brain: b2 } = loadBrain();
  const moves = [];
  const liveFlags = [];
  b2.init({
    performMove(m) { moves.push(m); },
    toggleLiveVoice(on) { liveFlags.push(on); },
    getActiveClass: () => '4A'
  });
  b2.thinkAndAct('happy dance');
  b2.thinkAndAct('tiptoe');
  b2.thinkAndAct('start live voice');
  b2.thinkAndAct('hang up');
  assert.deepEqual(moves, ['dance', 'tiptoe']);
  assert.deepEqual(liveFlags, [true, false]);
});

test('Voice: spoken numbers, class + timer together, and cheers that never claim points', () => {
  const { brain } = loadBrain();
  const plan = (u) => brain.planVoiceActions(u, {}).actions;
  assert.equal(plan('timer for two minutes')[0].args.seconds, 120);
  assert.equal(plan('half a minute timer')[0].args.seconds, 30);
  assert.equal(plan('my timer is broken').length, 0);
  assert.deepEqual([...plan('switch to class 4A and start a five minute timer')].map((a) => a.tool), ['switch_class', 'set_timer']);
  assert.doesNotMatch(brain.planVoiceActions('blue team won ten points', {}).summary, /XP|\+\d/);
  for (const u of ['delete all the XP', 'give Pupil 101 five XP', "please don't clear the board"]) assert.equal(plan(u).length, 0, u);
  assert.equal(plan('clear the board')[0].needsConfirm, true);
});

test('Luna 7.0 moves start on an order, not on lesson talk', () => {
  const loaded = loadBrain();
  const brain = loaded.brain || loaded.EAALunaBrain || loaded;
  for (const t of ['dance', 'take a bow', "let's stretch", 'Luna, please dance for us now', 'victory spin'])
    assert.equal(brain.planVoiceActions(t).actions[0]?.tool, 'perform_move', t);
  for (const t of ['Can a frog dance in the rain?', 'She can dance', 'We celebrate New Year in December', 'He has a red bow'])
    assert.ok(!brain.planVoiceActions(t).actions.some(a => a.tool === 'perform_move'), t);
});
