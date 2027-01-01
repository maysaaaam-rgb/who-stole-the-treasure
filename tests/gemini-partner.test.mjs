import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

test('Luna 7.0 anime buddy has all 13 VP9-Alpha WebM videos (incl. dance), 13 WebP fallbacks, and 14 voice MP3s', () => {
  const poses = ['idle', 'wave', 'think', 'talk', 'laugh', 'cheer', 'walk', 'jump', 'listen', 'shh', 'angry', 'calm', 'dance'];
  for (const p of poses) {
    const wm = path.resolve('assets/buddy/luna', `${p}.webm`);
    const wp = path.resolve('assets/buddy/luna', `${p}.webp`);
    assert.ok(fs.existsSync(wm), `Missing Luna VP9-Alpha WebM: ${wm}`);
    assert.ok(fs.existsSync(wp), `Missing Luna WebP fallback: ${wp}`);
    const wmSz = fs.statSync(wm).size;
    assert.ok(wmSz > 5000 && wmSz < 900000, `Unexpected size for ${p}.webm: ${wmSz} bytes`);
  }
  const voices = ['greet', 'laugh', 'sentence', 'writing', 'star', 'xp', 'think', 'timeup', 'listen', 'shh', 'angry', 'quiet_win', 'pick_kid', 'beat_clock'];
  for (const v of voices) {
    const vp = path.resolve('assets/buddy/luna/voice', `${v}.mp3`);
    assert.ok(fs.existsSync(vp), `Missing Luna voice MP3: ${vp}`);
    assert.ok(fs.statSync(vp).size > 2000, `Empty Luna voice MP3: ${vp}`);
  }
});

test('Supabase smartboard-ai Edge Function includes Gemini 4/Helium chain & all 5 partner schemas', () => {
  const src = fs.readFileSync(path.resolve('supabase/functions/smartboard-ai/index.ts'), 'utf8');
  for (const model of ['gemini-helium', 'gemini-4-carbon', 'gemini-3.5-flash-lite', 'gemini-nano-banana-2.1']) {
    assert.ok(src.includes(model), `Missing model ${model} in smartboard-ai`);
  }
  for (const task of ['partner_notebook', 'partner_page', 'partner_drawing', 'partner_ask', 'partner_note', 'partner_tts', 'partner_live_token']) {
    assert.ok(src.includes(task), `Missing task ${task} in smartboard-ai`);
  }
  assert.ok(src.includes('gemini-3.8-flash-lite-tts'), 'Missing gemini-3.8-flash-lite-tts in smartboard-ai');
  assert.ok(src.includes('gemini-live-1'), 'Missing gemini-live-1 in smartboard-ai');
});

test('GeminiPartner natural command parser chains multi-tool commands accurately', () => {
  const code = fs.readFileSync(path.resolve('partner/partner.js'), 'utf8');
  const stubEl = () => ({
    value: '', textContent: '', innerHTML: '', dataset: {}, style: {}, children: [],
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    querySelectorAll() { return []; }
  });
  const sandbox = {
    window: { SUPABASE_CONFIG: {}, speechSynthesis: null },
    document: { getElementById: stubEl, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: {},
    fetch: async () => ({ ok: false, status: 503, json: async () => ({}) })
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.localStorage = sandbox.localStorage;
  vm.runInNewContext(code, sandbox);

  const GP = sandbox.window.GeminiPartner;
  assert.ok(GP && typeof GP.parseNaturalCommand === 'function');

  const multi = GP.parseNaturalCommand('Start a 2 min timer, give Aquafind +10 XP, and add a pirate hat');
  assert.equal(multi.length, 3);
  assert.equal(multi[0].cmd.type, 'timer');
  assert.equal(multi[0].cmd.seconds, 120);
  assert.equal(multi[1].cmd.type, 'team_xp');
  assert.equal(multi[1].cmd.team, 'blue');
  assert.equal(multi[1].cmd.amount, 10);
  assert.equal(multi[2].cmd.type, 'avatar_preview');
  assert.equal(multi[2].cmd.item, 'pirate hat');

  const spot = GP.parseNaturalCommand('Steal from the question!');
  assert.equal(spot.length, 1);
  assert.equal(spot[0].cmd.type, 'beam_card');
});

test('Luna 5.0 choreographer exposes physical 2D engine, element interaction, timer & team celebration APIs', () => {
  const code = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  const created = [];
  const byId = {};
  const registerIdsFromHtml = (html) => {
    const matches = String(html || '').matchAll(/\bid="([^"]+)"/g);
    for (const m of matches) {
      if (!byId[m[1]]) {
        const sub = makeNode('div');
        sub.id = m[1];
        byId[m[1]] = sub;
      }
    }
  };
  const makeNode = (tag) => {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    const n = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      get innerHTML() { return _html; },
      set innerHTML(v) { _html = String(v || ''); registerIdsFromHtml(_html); },
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      childElementCount: 0,
      isConnected: true,
      parentNode: null,
      classList: {
        add(...xs) { xs.forEach(x => cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { if (typeof f === 'boolean') { if (f) cls.add(x); else cls.delete(x); } else if (cls.has(x)) cls.delete(x); else cls.add(x); },
        contains(x) { return cls.has(x); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      appendChild(c) { c.parentNode = n; n.children.push(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = n; n.children.unshift(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      removeChild(c) { const i = n.children.indexOf(c); if (i >= 0) n.children.splice(i, 1); c.parentNode = null; n.childElementCount = n.children.length; },
      addEventListener() {},
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 400, top: 20, right: 520, bottom: 64, width: 120, height: 44 }; },
      canPlayType() { return ''; },
      play: async () => {},
      pause() {},
      load() {}
    };
    created.push(n);
    return n;
  };
  const body = makeNode('body');
  const head = makeNode('head');
  const brainCalls = [];
  const doc = {
    readyState: 'complete',
    title: 'Smart Board',
    hidden: false,
    body,
    head,
    createElement(tag) { return makeNode(tag); },
    getElementById(id) { return byId[id] || created.find(x => x.id === id) || null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const sandbox = {
    window: {
      innerWidth: 1366,
      innerHeight: 768,
      addEventListener() {},
      getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
      EAALunaBrain: {
        init(api) { brainCalls.push(['init', Object.keys(api)]); },
        onTimerSet(s, l) { brainCalls.push(['onTimerSet', s, l]); },
        notifyEvent(t, d) { brainCalls.push(['notifyEvent', t, d]); },
        setFocusMode(on) { brainCalls.push(['setFocusMode', on]); },
        isFocusMode() { return false; },
        getNextFairPupil(list) { return list[0]; },
        getFastFinisherChallenge(g) { return 'Add because to your Grade ' + g + ' sentence!'; },
        getClassroomContext() { return { page: 'smart-board', timerSec: 300, timerActive: true, teamScores: { blue: 15 } }; },
        triggerPlaybook(id) { brainCalls.push(['triggerPlaybook', id]); return true; }
      }
    },
    document: doc,
    location: { pathname: '/smart-board/index.html' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: {},
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.navigator = sandbox.navigator;

  vm.runInNewContext(code, sandbox);

  const B = sandbox.window.EAAPartnerBuddy;
  assert.ok(B, 'EAAPartnerBuddy should mount');
  for (const fn of [
    'moveToPoint', 'interactWithElement', 'tapEffectOnElement', 'returnHomeEdge',
    'pickAndTapPupil', 'pickRandomPupil', 'checkTimer', 'celebrateTeam',
    'setFocusMode', 'isFocusMode', 'showFastFinisher', 'triggerSituation', 'nudge', 'getState'
  ]) {
    assert.equal(typeof B[fn], 'function', `EAAPartnerBuddy.${fn} must be a function`);
  }

  // Verify brain wiring happened on mount
  const initCall = brainCalls.find(c => c[0] === 'init');
  assert.ok(initCall, 'EAALunaBrain.init should be invoked by Luna 5.0');
  for (const m of ['interactWithElement', 'checkTimer', 'celebrateTeam', 'nudge', 'getActiveClass']) {
    assert.ok(initCall[1].includes(m), `buddyApi passed to EAALunaBrain.init must include ${m}`);
  }

  // Verify tapEffectOnElement marks DOM node with data-luna-tapped
  const mockTarget = makeNode('button');
  B.tapEffectOnElement(mockTarget, { color: '#F4B860', silentTap: true });
  assert.equal(mockTarget.getAttribute('data-luna-tapped'), '1');

  // Verify Focus Mode toggle syncs to brain
  assert.equal(B.setFocusMode(true, true), true);
  assert.ok(brainCalls.some(c => c[0] === 'setFocusMode' && c[1] === true));
  assert.equal(B.setFocusMode(false, true), false);

  // Verify triggerSituation delegates to EAALunaBrain.triggerPlaybook
  B.triggerSituation('restless_reset');
  assert.ok(brainCalls.some(c => c[0] === 'triggerPlaybook' && c[1] === 'restless_reset'));
});

test('GeminiPartnerBridge wires all Luna 5.0 commands and notifies EAALunaBrain on timer', () => {
  const code = fs.readFileSync(path.resolve('js/gemini-partner-bridge.js'), 'utf8');
  const calls = [];
  const byId = {};
  const makeNode = () => {
    let _html = '';
    return {
      id: '',
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v || '');
        for (const m of _html.matchAll(/\bid="([^"]+)"/g)) {
          if (!byId[m[1]]) byId[m[1]] = makeNode();
        }
      },
      textContent: '', style: {},
      classList: { add() {}, remove() {}, contains() { return false; } },
      appendChild() {},
      onclick: null
    };
  };
  const doc = {
    readyState: 'complete',
    head: { appendChild() {} },
    body: { appendChild(el) { if (el && el.id) byId[el.id] = el; } },
    createElement() { return makeNode(); },
    getElementById(id) { return byId[id] || null; },
    querySelector() { return null; },
    addEventListener() {}
  };
  const sandbox = {
    window: {
      EAAPartnerBuddy: {
        pickAndTapPupil(m) { calls.push(['pickAndTapPupil', m.type]); },
        startHighFive(n) { calls.push(['startHighFive', n]); },
        lookAtBoard() { calls.push(['lookAtBoard']); },
        performMove(mv) { calls.push(['performMove', mv]); },
        toggleLiveVoice(on) { calls.push(['toggleLiveVoice', on]); },
        checkTimer(s, p) { calls.push(['checkTimer', s, p]); },
        showFastFinisher(g) { calls.push(['showFastFinisher', g]); },
        setFocusMode(on) { calls.push(['setFocusMode', on]); },
        triggerSituation(id) { calls.push(['triggerSituation', id]); },
        onBridgeEvent(m) { calls.push(['onBridgeEvent', m.type]); }
      },
      EAALunaBrain: {
        onTimerSet(s, l) { calls.push(['brain.onTimerSet', s, l]); },
        triggerPlaybook(id) { calls.push(['brain.triggerPlaybook', id]); },
        notifyEvent(t, d) { calls.push(['brain.notifyEvent', t, d]); }
      }
    },
    document: doc,
    location: { pathname: '/smart-board/index.html' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  vm.runInNewContext(code, sandbox);

  const Bridge = sandbox.window.EAAPartnerBridge;
  assert.ok(Bridge && typeof Bridge.handleIncoming === 'function');

  Bridge.handleIncoming(Bridge.send({ type: 'luna_pick_tap' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_high_five', pupilName: 'Pupil103' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_look_board' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_move', move: 'dance' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_live_voice', on: true }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_check_timer', seconds: 300, label: '5-Min Focus' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_fast_finisher', grade: '4' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_focus_mode', on: true }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_exit_wrap' }));
  // Verify repeated luna_situation with same situation id both trigger cleanly (no dedupe collision!)
  Bridge.handleIncoming(Bridge.send({ type: 'luna_situation', id: 'restless_reset' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_situation', id: 'restless_reset' }));
  Bridge.handleIncoming(Bridge.send({ type: 'timer', seconds: 180, label: '3-Min Writing' }));

  assert.ok(calls.some(c => c[0] === 'pickAndTapPupil'));
  assert.ok(calls.some(c => c[0] === 'startHighFive' && c[1] === 'Pupil103'));
  assert.ok(calls.some(c => c[0] === 'lookAtBoard'));
  assert.ok(calls.some(c => c[0] === 'performMove' && c[1] === 'dance'));
  assert.ok(calls.some(c => c[0] === 'toggleLiveVoice' && c[1] === true));
  assert.ok(calls.some(c => c[0] === 'checkTimer' && c[1] === 300));
  assert.ok(calls.some(c => c[0] === 'showFastFinisher' && c[1] === '4'));
  assert.ok(calls.some(c => c[0] === 'setFocusMode' && c[1] === true));
  assert.ok(calls.some(c => c[0] === 'brain.triggerPlaybook' && c[1] === 'exit_wrap'));
  assert.equal(calls.filter(c => c[0] === 'brain.triggerPlaybook' && c[1] === 'restless_reset').length, 2);
  assert.ok(calls.some(c => c[0] === 'brain.onTimerSet' && c[1] === 180 && c[2] === '3-Min Writing'));
});

test('All 5 platform & lesson HTML pages load luna-classroom-brain.js before partner-buddy.js', () => {
  const pages = [
    'index.html',
    'smart-board/index.html',
    'studio/index.html',
    'calm-lessons/index.html',
    'wednesday-30dec-lessons/index.html'
  ];
  for (const p of pages) {
    const html = fs.readFileSync(path.resolve(p), 'utf8');
    const brainIdx = html.search(/luna-classroom-brain\.js(?:\?v=[^"']+)?/);
    const passIdx = html.search(/ai-pass\.js(?:\?v=[^"']+)?/);
    const liveIdx = html.search(/luna-live-voice\.js(?:\?v=[^"']+)?/);
    const buddyIdx = html.search(/partner-buddy\.js(?:\?v=[^"']+)?/);
    assert.ok(passIdx > 0, `Missing ai-pass.js in ${p}`);
    assert.ok(passIdx < liveIdx, `ai-pass.js must load before luna-live-voice.js in ${p}`);
    assert.ok(brainIdx > 0, `Missing luna-classroom-brain.js in ${p}`);
    assert.ok(liveIdx > brainIdx, `luna-live-voice.js must load after brain in ${p}`);
    assert.ok(buddyIdx > liveIdx, `luna-live-voice.js must load before partner-buddy.js in ${p}`);
  }
});

function loadBridge(opts = {}) {
  const store = { ...(opts.store || {}) }, shown = [], calls = [], clicks = [], channels = [];
  const nodes = {};
  const node = () => ({ style: {}, dataset: {}, set innerHTML(v) { shown.push(v); }, get innerHTML() { return ''; }, classList: { add() {}, remove() {} }, appendChild() {}, remove() {} });
  const doc = {
    readyState: 'complete', head: { appendChild() {} }, body: { appendChild(el) { if (el.id) nodes[el.id] = el; } },
    documentElement: { classList: { contains: () => !!opts.locked } },
    createElement: node, getElementById: (id) => nodes[id] || (/^epb/.test(id) ? (nodes[id] = node()) : null),
    querySelector: (q) => (opts.scoreboard && /data-sb-team/.test(q) ? { click() { clicks.push(q); } } : null), addEventListener() {}
  };
  const win = {
    document: doc, crypto: globalThis.crypto,
    supabaseClient: { channel(n) { channels.push(n); return { on() {}, subscribe() {}, send() {} }; }, removeChannel() {} },
    EAAPartnerBuddy: { onBridgeEvent(m) { calls.push(m.type); } }
  };
  const ls = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  vm.runInNewContext(fs.readFileSync(path.resolve('js/gemini-partner-bridge.js'), 'utf8'),
    { window: win, document: doc, location: { pathname: '/index.html' }, localStorage: ls, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, Uint8Array });
  return { B: win.EAAPartnerBridge, shown, calls, clicks, channels, nodes };
}

test('No pair code means no internet channel; old weak codes and the PIN do not open one', () => {
  assert.deepEqual(loadBridge().channels, []);
  assert.deepEqual(loadBridge({ store: { 'smartboard.pin': '1234', eaa_partner_room_v1: 'ROOM3B' } }).channels, []);
  const t = loadBridge(); const code = t.B.newRoomCode();
  assert.match(code, /^\d{10}$/);
  assert.deepEqual(t.channels, ['eaa_partner_p' + code]);
});

test('A locked platform ignores every message', () => {
  const t = loadBridge({ locked: true });
  t.B.handleIncoming({ msgId: 'x1', type: 'beam_card', title: 'Hello' });
  t.B.handleIncoming({ msgId: 'x2', type: 'buddy', action: 'talk', text: 'Hello' });
  assert.equal(t.shown.length, 0); assert.equal(t.calls.length, 0);
});

test('Team points always wait for the teacher, and nothing is claimed without a scoreboard', () => {
  const a = loadBridge({ scoreboard: true });
  a.B.handleIncoming({ msgId: 'y1', type: 'team_xp', team: 'blue', amount: 50, autoConfirm: true });
  assert.equal(a.clicks.length, 0); assert.equal(a.calls.length, 0);
  a.nodes.epbConfirmBtn.onclick(); assert.equal(a.clicks.length, 10);
  const b = loadBridge();
  b.B.handleIncoming({ msgId: 'y2', type: 'team_xp', team: 'blue', amount: 50, autoConfirm: true });
  assert.match(b.shown.join(''), /No points were given/);
});

test('Luna 5.1 enables Give XP with Dock clearance, stays locked on platform-locked, and routes thinkAndAct', async () => {
  const code = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  assert.ok(!code.includes('body.eaa-v-board #eaaLunaWrap'), 'Luna CSS must NOT hide Luna on Give XP (body.eaa-v-board)');
  assert.ok(code.includes('html.platform-locked #eaaLunaWrap'), 'Luna CSS must still hide Luna when platform-locked');

  const byId = {};
  const created = [];
  const makeNode = (tag) => {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    const n = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v || '');
        for (const m of _html.matchAll(/\bid="([^"]+)"/g)) {
          if (!byId[m[1]]) {
            const sub = makeNode('div');
            sub.id = m[1];
            byId[m[1]] = sub;
          }
        }
      },
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      childElementCount: 0,
      isConnected: true,
      parentNode: null,
      classList: {
        add(...xs) { xs.forEach(x => cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { if (typeof f === 'boolean') { if (f) cls.add(x); else cls.delete(x); } else if (cls.has(x)) cls.delete(x); else cls.add(x); },
        contains(x) { return cls.has(x); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      appendChild(c) { c.parentNode = n; n.children.push(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = n; n.children.unshift(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      removeChild(c) { const i = n.children.indexOf(c); if (i >= 0) n.children.splice(i, 1); c.parentNode = null; n.childElementCount = n.children.length; },
      addEventListener() {},
      contains() { return false; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 100, top: 200, right: 240, bottom: 340, width: 140, height: 140 }; },
      canPlayType() { return ''; },
      play: async () => {},
      pause() {},
      load() {}
    };
    created.push(n);
    return n;
  };

  const body = makeNode('body');
  body.classList.add('eaa-shell', 'eaa-v-board');
  const docEl = makeNode('html');
  const dockEl = makeNode('nav');
  dockEl.id = 'eaa-dock';
  dockEl.getBoundingClientRect = () => ({ left: 280, top: 690, right: 1086, bottom: 758, width: 806, height: 68 });
  byId['eaa-dock'] = dockEl;

  const tile1 = makeNode('div');
  tile1.id = 'cb-stu-1';
  tile1.setAttribute('data-id', 'stu-1');
  tile1.getBoundingClientRect = () => ({ left: 120, top: 140, right: 260, bottom: 290, width: 140, height: 150 });
  byId['cb-stu-1'] = tile1;

  const thinkCalls = [];
  let mediaPlaying = false;
  let fetchCalled = 0;

  const doc = {
    readyState: 'complete',
    title: 'Give XP · English Adventure Academy',
    hidden: false,
    documentElement: docEl,
    body,
    head: makeNode('head'),
    createElement: makeNode,
    getElementById: (id) => byId[id] || created.find(x => x.id === id) || null,
    querySelector: (sel) => (sel === '#eaa-dock' ? dockEl : null),
    querySelectorAll: (sel) => {
      if (sel === '#eaa-dock') return [dockEl];
      if (sel.includes('cb-st') || sel.includes('stu-1')) return [tile1];
      return [];
    },
    addEventListener() {}
  };

  const sandbox = {
    window: {
      innerWidth: 1366,
      innerHeight: 768,
      __eaa_auth_unlocked: true,
      addEventListener() {},
      getComputedStyle: () => ({ display: 'flex', visibility: 'visible', opacity: '1' }),
      schoolStore: {
        getActiveClass: () => ({ id: 'cls-3a', name: '3A' }),
        getStudentsByClass: () => [{ id: 'stu-1', name: 'Pupil 101', classId: 'cls-3a' }]
      },
      EAALunaBrain: {
        init() {},
        getNextFairPupil: (list) => list[0],
        isMediaPlaying: () => mediaPlaying,
        thinkAndAct: (q) => {
          thinkCalls.push(q);
          if (/5\s*min/i.test(q)) return { intent: 'timer_set', pose: 'talk', action: 'checkTimer', reply: '5 minutes set!', params: { seconds: 300 } };
          return { intent: 'gemini_ask' };
        }
      }
    },
    document: doc,
    location: { pathname: '/index.html' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: {},
    performance: { now: () => Date.now() },
    fetch: async () => { fetchCalled++; return { ok: false, json: async () => ({}) }; },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.navigator = sandbox.navigator;

  vm.runInNewContext(code, sandbox);
  const B = sandbox.window.EAAPartnerBuddy;

  // 1) Wide screen: she stands on the floor in the free corner beside the Dock; narrow screen: above the Dock
  assert.equal(B.getBaselineBottom(), 4);
  sandbox.window.innerWidth = 700;
  assert.ok(B.getBaselineBottom() >= 84, `Expected Dock clearance >= 84px, got ${B.getBaselineBottom()}`);
  sandbox.window.innerWidth = 1366;

  // 2) Give XP pickAndTapPupil is enabled and picks a real pupil (returns chosen pupil instead of null)
  const picked = B.pickAndTapPupil();
  assert.ok(picked && picked.id === 'stu-1', 'pickAndTapPupil must be enabled on Give XP and return chosen pupil');

  // 3) Media playback ducking respects EAALunaBrain.isMediaPlaying()
  assert.equal(B.isExternalMediaPlaying(), false);
  mediaPlaying = true;
  assert.equal(B.isExternalMediaPlaying(), true);

  // 4) thinkAndAct handles local classroom intent without network fetch
  const localRes = await B.answerWithGemini('set 5 minutes');
  assert.equal(localRes.intent, 'timer_set');
  assert.equal(fetchCalled, 0);
  assert.ok(thinkCalls.includes('set 5 minutes'));

  // 5) platform-locked strictly blocks pickAndTapPupil
  docEl.classList.add('platform-locked');
  assert.equal(B.pickAndTapPupil(), null);
});

test('Luna 5.2 ships zero-emoji geometric SVG VFX, lantern fireflies, double-ring tap, and triggerEffect API', () => {
  const code = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  assert.ok(!code.includes('💢'), 'Raw OS emoji 💢 must be replaced with crisp geometric SVG');
  assert.ok(code.includes('eaaLunaJuice'), 'Missing decoupled #eaaLunaJuice physics wrapper');
  assert.ok(code.includes('eaaLunaEmbers'), 'Missing ambient #eaaLunaEmbers fireflies');
  assert.ok(code.includes('eaaLunaFx'), 'Missing dedicated #eaaLunaFx SVG mood VFX layer');

  const byId = {};
  const created = [];
  const makeNode = (tag) => {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    const n = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v || '');
        for (const m of _html.matchAll(/\bid="([^"]+)"/g)) {
          if (!byId[m[1]]) {
            const sub = makeNode('div');
            sub.id = m[1];
            byId[m[1]] = sub;
          }
        }
      },
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      childElementCount: 0,
      isConnected: true,
      parentNode: null,
      classList: {
        add(...xs) { xs.forEach(x => cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { if (typeof f === 'boolean') { if (f) cls.add(x); else cls.delete(x); } else if (cls.has(x)) cls.delete(x); else cls.add(x); },
        contains(x) { return cls.has(x); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      appendChild(c) { c.parentNode = n; n.children.push(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = n; n.children.unshift(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      removeChild(c) { const i = n.children.indexOf(c); if (i >= 0) n.children.splice(i, 1); c.parentNode = null; n.childElementCount = n.children.length; },
      addEventListener() {},
      contains() { return false; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 300, top: 120, right: 440, bottom: 240, width: 140, height: 120 }; },
      canPlayType() { return ''; },
      play: async () => {},
      pause() {},
      load() {}
    };
    created.push(n);
    return n;
  };

  const body = makeNode('body');
  const doc = {
    readyState: 'complete',
    title: 'Smart Board',
    hidden: false,
    documentElement: makeNode('html'),
    body,
    head: makeNode('head'),
    createElement: makeNode,
    getElementById: (id) => byId[id] || created.find(x => x.id === id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {}
  };
  const sandbox = {
    window: {
      innerWidth: 1366,
      innerHeight: 768,
      addEventListener() {},
      getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' })
    },
    document: doc,
    location: { pathname: '/smart-board/index.html' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: {},
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.navigator = sandbox.navigator;

  vm.runInNewContext(code, sandbox);
  const B = sandbox.window.EAAPartnerBuddy;
  assert.equal(typeof B.triggerEffect, 'function');
  assert.equal(typeof B.burstSparks, 'function');
  assert.equal(typeof B.playLandingSquash, 'function');

  // Test all 6 triggerEffect modes
  for (const kind of ['stars', 'stomp', 'hush', 'think', 'listen', 'land']) {
    assert.equal(B.triggerEffect(kind), true, `triggerEffect('${kind}') should return true`);
  }
  assert.equal(B.triggerEffect('unknown_fx'), false);

  // Verify SVG mood VFX rendered cleanly into #eaaLunaFx
  const fx = byId['eaaLunaFx'];
  B.triggerEffect('stomp');
  assert.ok(fx.innerHTML.includes('<svg') && fx.innerHTML.includes('fx-anger-mark'), 'stomp should render crisp SVG anger mark');
  B.triggerEffect('think');
  assert.ok(fx.innerHTML.includes('fx-think-bulb') && fx.innerHTML.includes('<svg'), 'think should render thought bubbles + bulb SVG');
  B.triggerEffect('hush');
  assert.ok(fx.innerHTML.includes('fx-hush-ring'), 'hush should render teal hush-ripples');
  B.triggerEffect('listen');
  assert.ok(fx.innerHTML.includes('fx-listen-wrap') && fx.innerHTML.includes('<svg'), 'listen should render sound-wave arcs SVG');

  // Verify burstSparks obeys strict particle cap (<= 28)
  B.burstSparks('#FFD23E', 50);
  B.burstSparks('#4F9DFF', 50);
  assert.ok(byId['eaaLunaSparks'].childElementCount <= 28, 'burstSparks must obey particle cap <= 28');

  // Verify double-ring tapEffectOnElement spawns 2 concentric rings + 6 star sparks (and supports string color arg)
  const beforeBodyCount = body.children.length;
  const target = makeNode('button');
  B.tapEffectOnElement(target, '#4F9DFF');
  assert.equal(target.getAttribute('data-luna-tapped'), '1');
  const added = body.children.slice(beforeBodyCount);
  assert.equal(added.filter(n => n.className.includes('eaa-luna-tap-ring')).length, 2, 'Expected 2 staggered concentric tap rings');
  assert.equal(added.filter(n => n.className.includes('eaa-luna-tap-sp')).length, 6, 'Expected 6 radiating 4-point star sparks');
});

test('Luna 6.0 exposes High-Five, State Halo, Drag-Drop Context Magic, Look at Board, Class Memory & Predictive Chips', async () => {
  const code = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  const byId = {};
  const created = [];
  const makeNode = (tag) => {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    const n = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v || '');
        for (const m of _html.matchAll(/\bid="([^"]+)"/g)) {
          if (!byId[m[1]]) {
            const sub = makeNode('div');
            sub.id = m[1];
            byId[m[1]] = sub;
          }
        }
      },
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      childElementCount: 0,
      isConnected: true,
      parentNode: null,
      classList: {
        add(...xs) { xs.forEach(x => cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { if (typeof f === 'boolean') { if (f) cls.add(x); else cls.delete(x); } else if (cls.has(x)) cls.delete(x); else cls.add(x); },
        contains(x) { return cls.has(x); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      appendChild(c) { c.parentNode = n; n.children.push(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = n; n.children.unshift(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      removeChild(c) { const i = n.children.indexOf(c); if (i >= 0) n.children.splice(i, 1); c.parentNode = null; n.childElementCount = n.children.length; },
      addEventListener() {},
      contains() { return false; },
      closest(sel) { return (this._matches && this._matches(sel)) ? this : null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 260, top: 140, right: 400, bottom: 260, width: 140, height: 120 }; },
      canPlayType() { return ''; },
      play: async () => {},
      pause() {},
      load() {}
    };
    created.push(n);
    return n;
  };

  const pupilCard = makeNode('div');
  pupilCard.id = 'cb-stu-103';
  pupilCard.setAttribute('data-id', 'stu-103');
  pupilCard.textContent = 'Pupil103';
  pupilCard._matches = (sel) => sel.includes('gb-tile') || sel.includes('cb-st');

  const inkCanvas = makeNode('canvas');
  inkCanvas.id = 'inkCanvas';
  inkCanvas.width = 200;
  inkCanvas.height = 100;
  inkCanvas.getContext = () => ({
    getImageData: () => ({ data: new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255]) }),
    fillRect() {},
    drawImage() {}
  });
  inkCanvas.toDataURL = () => 'data:image/jpeg;base64,AAAA';
  byId['inkCanvas'] = inkCanvas;

  const store = {
    eaa_partner_notes_v1: JSON.stringify({
      '3B': [{ summary: 'Practiced harvest and barter', reviewNext: ['harvest', 'barter'], nextWarmup: 'Say a sentence with harvest!' }]
    })
  };
  const body = makeNode('body');
  const doc = {
    readyState: 'complete',
    title: 'Smart Board',
    hidden: false,
    documentElement: makeNode('html'),
    body,
    head: makeNode('head'),
    createElement(tag) {
      const el = makeNode(tag);
      if (tag === 'canvas') {
        el.getContext = () => ({ fillRect() {}, drawImage() {} });
        el.toDataURL = () => 'data:image/jpeg;base64,AAAA';
      }
      return el;
    },
    getElementById: (id) => byId[id] || created.find(x => x.id === id) || null,
    elementsFromPoint: () => [pupilCard],
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {}
  };

  const sandbox = {
    window: {
      innerWidth: 1366,
      innerHeight: 768,
      addEventListener() {},
      getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' })
    },
    document: doc,
    location: { pathname: '/smart-board/index.html' },
    localStorage: { getItem: (k) => store[k] || null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } },
    navigator: {},
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.navigator = sandbox.navigator;

  vm.runInNewContext(code, sandbox);
  const B = sandbox.window.EAAPartnerBuddy;

  // 1) State Halo modes
  for (const st of ['listening', 'thinking', 'speaking', 'idle']) {
    assert.equal(B.setVisualState(st), st);
    assert.equal(B.getState().visualState, st);
  }
  assert.ok(byId['eaaLunaStateHalo'], 'Missing #eaaLunaStateHalo');

  // 2) Drag & Drop on Pupil Card
  const dropped = B.handleDropOnTarget(320, 180);
  assert.ok(dropped && dropped.kind === 'pupil', 'handleDropOnTarget should detect dropped pupil card');
  assert.equal(pupilCard.getAttribute('data-luna-tapped'), '1');
  assert.ok(byId['eaaLunaBubbleTxt'].innerHTML.includes('luna-follow-row'), 'Drop on pupil should render Predictive Chips');

  // 3) High-Five Flow
  let awarded = false;
  assert.equal(B.startHighFive('Pupil103', () => { awarded = true; }), true);
  assert.equal(B.completeHighFive(), true);
  assert.equal(awarded, true, 'completeHighFive should invoke onAward callback');
  assert.ok(byId['eaaLunaBubbleTxt'].innerHTML.includes('HIGH FIVE'), 'completeHighFive should celebrate');

  // 4) Look at Board graceful fallback when offline/no key
  const lookRes = await B.lookAtBoard();
  assert.ok(lookRes && lookRes.hasInk, 'lookAtBoard should detect ink on #inkCanvas');
  assert.equal(lookRes.ok, false, 'without an AI answer Luna must not pretend she read the board');
  assert.match(lookRes.reply, /could not read/);
  assert.ok(byId['eaaLunaBubbleTxt'].innerHTML.includes('luna-follow-row'), 'lookAtBoard should include Predictive Chips');

  // 5) Class Memory Greeting
  const mem = B.showClassMemoryWhisper('3B');
  assert.ok(mem && mem.classId === '3B' && mem.text.includes('harvest'), 'showClassMemoryWhisper should surface class note');
});

test('Luna 6.1 executes voice actions safely (write_board, remove_item, clear confirm, open_view, switch_class, strict allowlist)', async () => {
  const code = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  const byId = {};
  const created = [];
  const makeNode = (tag) => {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    const n = {
      nodeType: 1,
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      value: '',
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v || '');
        for (const m of _html.matchAll(/\bid="([^"]+)"/g)) {
          if (!byId[m[1]]) {
            const sub = makeNode('div');
            sub.id = m[1];
            byId[m[1]] = sub;
          }
        }
      },
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      get lastElementChild() { return n.children[n.children.length - 1] || null; },
      get firstElementChild() { return n.children[0] || null; },
      childElementCount: 0,
      isConnected: true,
      parentNode: null,
      classList: {
        add(...xs) { xs.forEach(x => cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { if (typeof f === 'boolean') { if (f) cls.add(x); else cls.delete(x); } else if (cls.has(x)) cls.delete(x); else cls.add(x); },
        contains(x) { return cls.has(x); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      appendChild(c) { c.parentNode = n; n.children.push(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      insertBefore(c) { c.parentNode = n; n.children.unshift(c); n.childElementCount = n.children.length; if (c.id) byId[c.id] = c; return c; },
      removeChild(c) { const i = n.children.indexOf(c); if (i >= 0) n.children.splice(i, 1); c.parentNode = null; n.childElementCount = n.children.length; },
      addEventListener() {},
      contains() { return false; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 300, top: 80, right: 900, bottom: 200, width: 600, height: 120 }; },
      canPlayType() { return ''; },
      play: async () => {},
      pause() {},
      load() {}
    };
    created.push(n);
    return n;
  };

  let switchedView = '';
  let activeClassSet = '';
  let clearClicked = 0;
  let formSubmitted = 0;
  const cmdInput = makeNode('input'); cmdInput.id = 'cmdInput'; byId['cmdInput'] = cmdInput;
  const cmdForm = makeNode('form'); cmdForm.id = 'cmdForm'; cmdForm.requestSubmit = () => { formSubmitted++; }; byId['cmdForm'] = cmdForm;
  const btnClear = makeNode('button'); btnClear.id = 'btnClear'; btnClear.click = () => { clearClicked++; }; byId['btnClear'] = btnClear;

  const store = {};
  const body = makeNode('body');
  const doc = {
    readyState: 'complete',
    title: 'Smart Board',
    hidden: false,
    documentElement: makeNode('html'),
    body,
    head: makeNode('head'),
    createElement: makeNode,
    getElementById: (id) => byId[id] || created.find(x => x.id === id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {}
  };
  const sandbox = {
    window: {
      innerWidth: 1366,
      innerHeight: 768,
      addEventListener() {},
      getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
      switchView: (v) => { switchedView = v; },
      schoolStore: {
        getClasses: () => [{ id: 'cls-4a', name: '4A' }, { id: 'cls-3b', name: '3B' }],
        setActiveClass: (id) => { activeClassSet = id; }
      },
      EAALunaBrain: {
        SAFE_ACTION_TOOLS: ['write_board', 'draw_board', 'open_tool', 'remove_item', 'open_view', 'switch_class', 'set_timer'],
        init() {},
        planVoiceActions: (u) => {
          if (/write.*whale/i.test(u)) return { matched: true, actions: [{ tool: 'write_board', args: { text: 'I love whales!' } }, { tool: 'set_timer', args: { seconds: 300 } }] };
          return { matched: false, actions: [] };
        },
        getClassroomContext: () => ({ page: 'smartboard' }),
        onTimerSet() {},
        notifyEvent() {}
      }
    },
    document: doc,
    location: { pathname: '/smart-board/index.html' },
    localStorage: { getItem: (k) => store[k] || null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } },
    navigator: {},
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setTimeout: (fn) => { return 1; },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  };
  sandbox.window.document = doc;
  sandbox.window.location = sandbox.location;
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.navigator = sandbox.navigator;

  vm.runInNewContext(code, sandbox);
  const B = sandbox.window.EAAPartnerBuddy;

  // 1) Compound hearAndAct writes a readable board card + starts timer
  const res = await B.hearAndAct('write I love whales! and set 5 minutes');
  assert.equal(res.ok, true);
  assert.equal(byId['eaaLunaBoardCards'].children.length, 1);
  assert.ok(byId['eaaLunaBoardCards'].children[0].innerHTML.includes('I love whales!'));

  // 2) draw_board submits /draw command cleanly
  B.executeVoiceActions([{ tool: 'draw_board', args: { subject: 'blue whale' } }]);
  assert.equal(cmdInput.value, '/draw blue whale');
  assert.equal(formSubmitted, 1);

  // 3) clear_board ALWAYS asks 1-tap confirmation and NEVER wipes silently
  const clr = B.executeVoiceActions([{ tool: 'remove_item', args: { target: 'clear_board' } }]);
  assert.equal(clr.executed[0].awaitingConfirm, true);
  assert.equal(clearClicked, 0, 'clear_board must never silently wipe without confirmation');
  assert.ok(byId['lunaConfirmClearBtn'], 'Expected 1-tap Confirm Clear Board button');
  byId['lunaConfirmClearBtn'].onclick({ stopPropagation() {} });
  assert.equal(clearClicked, 1, 'Confirm button should trigger board clear');

  // 4) switch_class + open_view execute cleanly
  B.executeVoiceActions([
    { tool: 'switch_class', args: { classId: '4A' } },
    { tool: 'open_view', args: { target: 'give_xp' } }
  ]);
  assert.equal(activeClassSet, 'cls-4a');
  assert.equal(switchedView, 'board');

  // 5) Strict allowlist ignores unknown/arbitrary tools
  const bad = B.executeVoiceActions([{ tool: 'eval_arbitrary_js', args: { code: 'alert(1)' } }]);
  assert.equal(bad.ok, false);
  assert.equal(bad.executed.length, 0);
});

test('Luna 7.1 EAALunaLiveVoice defaults to youthful anime voice Leda, supports voice presets, anime style presets, and handles DataChannel function_call', () => {
  const code = fs.readFileSync(path.resolve('js/luna-live-voice.js'), 'utf8');
  const store = {};
  const sandbox = {
    window: {
      localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
      SUPABASE_CONFIG: {}
    },
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
    navigator: {},
    setTimeout, clearTimeout
  };
  vm.runInNewContext(code, sandbox);
  const LV = sandbox.window.EAALunaLiveVoice;
  assert.ok(LV && typeof LV.speakExpressive === 'function');
  assert.equal(typeof LV.startLiveSession, 'function');
  assert.equal(typeof LV.handleLiveEventForTest, 'function');
  assert.equal(typeof LV.canUseCloudVoice, 'function');
  assert.equal(typeof LV.getVoice, 'function');
  assert.equal(typeof LV.setVoice, 'function');

  // 0) Real youthful anime voice Leda default + allowlisted presets + 5 anime styles
  assert.equal(LV.DEFAULT_VOICE, 'Leda');
  assert.equal(LV.getVoice(), 'Leda');
  assert.deepEqual(Array.from(LV.ANIME_VOICES), ['Leda', 'Zephyr', 'Laomedeia', 'Aoede', 'Sadachbia']);
  assert.equal(LV.setVoice('Zephyr'), 'Zephyr');
  assert.equal(LV.getVoice(), 'Zephyr');
  assert.equal(LV.setVoice('AnaNeural'), 'Zephyr'); // rejected
  assert.equal(LV.setVoice('Leda'), 'Leda');
  for (const mood of ['cheerful', 'excited', 'gentle', 'angry', 'slow']) {
    assert.ok(LV.STYLE_PRESETS[mood] && LV.STYLE_PRESETS[mood].includes('anime'), `Missing anime style preset for ${mood}`);
  }

  // 1) Official v1beta/interactions TTS payload
  const tts = LV.buildTtsRequestBody('Great job, explorers!', { mood: 'excited' });
  assert.equal(tts.model, 'gemini-3.8-flash-lite-tts');
  assert.equal(tts.store, false);
  assert.equal(tts.response_format.type, 'audio');
  assert.equal(tts.generation_config.speech_config[0].voice, 'Leda');
  assert.equal(tts.input[0].content[0].annotations[0].type, 'speech_metadata');
  assert.ok(tts.input[0].content[0].annotations[0].style.includes('anime'));

  // 2) Official gemini-live-1 session payload
  const sess = LV.buildLiveSessionRequest('Class 3B Smart Board');
  assert.equal(sess.model, 'gemini-live-1');
  assert.equal(sess.store, false);
  assert.equal(sess.generation_config.thinking_level, 'minimal');
  assert.equal(sess.generation_config.speech_config[0].voice, 'Leda');
  assert.ok(sess.system_instruction.includes('anime'));
  assert.ok(sess.tools.some(t => t.name === 'perform_move'));
  assert.ok(sess.tools.some(t => t.name === 'write_board'));

  // 2b) Edge function also defaults to Leda and has zero AnaNeural / artificial pitch shifting
  const edgeSrc = fs.readFileSync(path.resolve('supabase/functions/smartboard-ai/index.ts'), 'utf8');
  assert.ok(edgeSrc.includes("'Leda'"), 'Edge function must default to Leda');
  assert.ok(!/AnaNeural|\+\d+\s*Hz/i.test(code), 'js/luna-live-voice.js must never use AnaNeural or +Hz pitch shift');
  assert.ok(!/AnaNeural|\+\d+\s*Hz/i.test(edgeSrc), 'smartboard-ai edge function must never use AnaNeural or +Hz pitch shift');

  // 3) Simulated DataChannel function_call -> perform_move('dance') -> function_result
  const toolCalls = [];
  const res = LV.handleLiveEventForTest(
    { event_type: 'function_call', call_id: 'c1', name: 'perform_move', arguments: { move: 'dance' } },
    { onToolCall: (name, args) => { toolCalls.push([name, args]); return { ok: true, moved: args.move }; } }
  );
  assert.equal(toolCalls.length, 1);
  assert.equal(toolCalls[0][0], 'perform_move');
  assert.equal(toolCalls[0][1].move, 'dance');
  assert.equal(res.sent.length, 1);
  assert.equal(res.sent[0].event_type, 'function_result');
  assert.equal(res.sent[0].call_id, 'c1');
  assert.equal(res.sent[0].is_error, false);

  // 4) Strict allowlist rejects unsafe function_call tool
  const blocked = LV.handleLiveEventForTest(
    { event_type: 'function_call', call_id: 'c2', name: 'run_shell', arguments: {} },
    { onToolCall: () => { throw new Error('Should never invoke disallowed tool'); } }
  );
  assert.equal(blocked.sent[0].event_type, 'function_result');
  assert.equal(blocked.sent[0].is_error, true);
});

test('Notebook checks start with the model that copies spelling exactly, and the quick model carries a warning', () => {
  const srv = fs.readFileSync(path.resolve('supabase/functions/smartboard-ai/index.ts'), 'utf8');
  assert.match(srv, /task === 'partner_notebook' \? \['gemini-helium'/);
  const phone = fs.readFileSync(path.resolve('partner/partner.js'), 'utf8');
  assert.match(phone, /the quick model answered/);
});

test('Phone voice: words go to Luna, points keep their confirm, and the board answers truthfully', async () => {
  const src = fs.readFileSync(path.resolve('js/gemini-partner-bridge.js'), 'utf8');
  const sent = [], heard = [];
  let locked = false;
  class BC { postMessage(m) { sent.push(m); } close() {} }
  const w = { BroadcastChannel: BC, __eaa_auth_unlocked: true, addEventListener() {} };
  w.EAAPartnerBuddy = { hearAndAct: async (t, o) => { heard.push([t, o.fromPhone]); return /shop/.test(t) ? { ok: true, executed: [{ tool: 'open_view', ok: true }], actions: [{ tool: 'open_view', args: {} }] } : { ok: false, source: 'none' }; } };
  const doc = { readyState: 'complete', addEventListener() {}, getElementById: (id) => (locked && id === 'platform-lock-screen' ? { style: {} } : null), querySelector: () => null,
    documentElement: { classList: { contains: (c) => locked && c === 'platform-locked' } }, body: { classList: { contains: (c) => locked && c === 'platform-locked' } } };
  w.document = doc;
  vm.runInNewContext(src, { window: w, document: doc, BroadcastChannel: BC, location: { pathname: '/index.html' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, Promise });
  const B = w.EAAPartnerBridge;
  B.handleIncoming({ type: 'luna_voice', msgId: 'v1', text: 'open the shop' });
  B.handleIncoming({ type: 'luna_voice', msgId: 'v2', text: 'blah' });
  await new Promise((r) => setImmediate(r));
  assert.deepEqual(heard, [['open the shop', true], ['blah', true]]);
  const ack = (id) => sent.find((m) => m.type === 'ack' && m.re === id);
  assert.deepEqual([ack('v1').ok, ack('v1').note], [true, 'Page opened']);
  assert.equal(ack('v2').ok, false);
  assert.match(ack('v2').note, /did not understand/);
});

test('Luna live voice: packed bytes on the second channel are read, transcripts keep their speaker, no names go back', () => {
  const code = fs.readFileSync(path.resolve('js/luna-live-voice.js'), 'utf8');
  const sandbox = { window: { localStorage: { getItem: () => '' } }, console, setTimeout, clearTimeout, TextDecoder };
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox); vm.runInContext(code, sandbox);
  const LV = sandbox.window.EAALunaLiveVoice;
  const bytes = new TextEncoder().encode('{"event_type":"function_call","call_id":"c1","name":"perform_move","arguments":{"move":"dance"}}').buffer;
  assert.equal(LV.readChannelMessage(bytes).name, 'perform_move');
  assert.equal(LV.readChannelMessage('{"a":1}').a, 1);
  assert.equal(LV.readChannelMessage('not json'), null);
  const heard = [];
  const cb = { onTranscript: (w, t, end) => heard.push([w, t, end]) };
  for (const e of [
    { event_type: 'output.transcript.start', transcript_id: 'tr_0', source: 'user' },
    { event_type: 'output.transcript.delta', transcript_id: 'tr_0', text: 'Hello ' },
    { event_type: 'output.transcript.delta', transcript_id: 'tr_0', text: 'Luna.' },
    { event_type: 'output.transcript.stop', transcript_id: 'tr_0' }
  ]) LV.handleLiveEventForTest(e, cb);
  assert.deepEqual(heard.at(-1), ['user', 'Hello Luna.', true]);
  assert.ok(LV.LIVE_MAX_MS <= 5 * 60 * 1000 && LV.LIVE_IDLE_MS <= 60 * 1000);
  const buddy = fs.readFileSync(path.resolve('js/partner-buddy.js'), 'utf8');
  assert.ok(buddy.includes("return { ok: !!(done && done.ok) };"));
  assert.ok(!/speakDynamic\((?:chosen\.name \+ ', your turn|cheerLine)/.test(buddy), 'a line with a child\'s name must use speakName');
});

/* ---- Milestone 2 (Candidate #2): Phone-Board Link TDD tests (Red -> Green) ---- */
function makeBridgeInstance({ locked = false, store = null, session = null, fetchFn = null, supabaseClient = null, isPartner = false } = {}) {
  const lsMap = { ...(store || {}) };
  const ssMap = { ...(session || {}) };
  const ls = {
    get length() { return Object.keys(lsMap).length; },
    key: (i) => Object.keys(lsMap)[i],
    getItem: (k) => (Object.prototype.hasOwnProperty.call(lsMap, k) ? lsMap[k] : null),
    setItem: (k, v) => { lsMap[k] = String(v); },
    removeItem: (k) => { delete lsMap[k]; }
  };
  const ss = {
    get length() { return Object.keys(ssMap).length; },
    key: (i) => Object.keys(ssMap)[i],
    getItem: (k) => (Object.prototype.hasOwnProperty.call(ssMap, k) ? ssMap[k] : null),
    setItem: (k, v) => { ssMap[k] = String(v); },
    removeItem: (k) => { delete ssMap[k]; }
  };
  const nodes = {};
  const node = () => ({ style: {}, dataset: {}, innerHTML: '', textContent: '', classList: { add() {}, remove() {} }, appendChild() {}, remove() {} });
  const doc = {
    readyState: 'complete',
    head: { appendChild() {} },
    body: { appendChild(el) { if (el && el.id) nodes[el.id] = el; } },
    documentElement: { classList: { contains: (c) => !!locked && c === 'platform-locked' } },
    createElement: node,
    getElementById: (id) => nodes[id] || null,
    querySelector: () => null,
    addEventListener() {}
  };
  const win = {
    document: doc,
    crypto: globalThis.crypto,
    localStorage: ls,
    sessionStorage: ss,
    SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'anon-1' },
    fetch: fetchFn || (async () => ({ ok: true, json: async () => [] })),
    supabaseClient: supabaseClient || null,
    addEventListener() {}
  };
  const ctx = {
    window: win,
    document: doc,
    location: { pathname: isPartner ? '/partner/index.html' : '/index.html' },
    localStorage: ls,
    sessionStorage: ss,
    fetch: win.fetch,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Uint8Array,
    Promise,
    Date,
    console
  };
  vm.runInNewContext(fs.readFileSync(path.resolve('js/gemini-partner-bridge.js'), 'utf8'), ctx);
  return { B: win.EAAPartnerBridge, win, lsMap, ssMap, nodes };
}

function makeLoopbackPair({ dropBoard = false } = {}) {
  const makeSide = (name) => {
    const handlers = {};
    return {
      peer: null,
      handlers,
      on(ev, fn) { handlers[ev] = fn; },
      send(ev, payload) {
        if (dropBoard && name === 'phone' && ev === 'cmd') return;
        const p = this.peer;
        if (p && p.handlers[ev]) queueMicrotask(() => p.handlers[ev](JSON.parse(JSON.stringify(payload))));
      },
      close() { handlers.cmd = null; handlers.ack = null; }
    };
  };
  const phone = makeSide('phone');
  const board = makeSide('board');
  phone.peer = board;
  board.peer = phone;
  return { phone, board };
}

test('Phone-Board Link: syncRoom auto-pairs two devices and rotateRoomCode wins without hidden storage flag', async () => {
  const sharedRow = { room: '' };
  const roomStore = {
    read: async () => sharedRow.room,
    write: async (code, onlyIfNull) => {
      if (onlyIfNull && sharedRow.room) return true;
      sharedRow.room = code;
      return true;
    }
  };
  const phone = makeBridgeInstance({ isPartner: true });
  const board = makeBridgeInstance({ isPartner: false });
  const seenCodes = [];
  phone.B.onRoomChange((c) => seenCodes.push(c));

  const code1 = await phone.B.syncRoom({ roomStore });
  const code2 = await board.B.syncRoom({ roomStore });
  assert.match(code1, /^\d{10}$/);
  assert.equal(code2, code1);
  assert.equal(board.B.getRoomCode(), code1);

  const rotated = phone.B.rotateRoomCode();
  assert.match(rotated, /^\d{10}$/);
  assert.notEqual(rotated, code1);
  assert.equal(seenCodes.at(-1), rotated);
  assert.equal(phone.lsMap['eaa.partner.room.new'], undefined, 'must not use legacy eaa.partner.room.new flag');

  await phone.B.syncRoom({ roomStore });
  await board.B.syncRoom({ roomStore });
  assert.equal(sharedRow.room, rotated);
  assert.equal(board.B.getRoomCode(), rotated);
});

test('Phone-Board Link: syncRoomFromAccount creates room when null and rejects expired token', async () => {
  const row = { room: null };
  const tok = JSON.stringify({ access_token: 'tok-1', expires_at: Date.now() / 1000 + 900 });
  const phone = makeBridgeInstance({
    isPartner: true,
    session: { 'sb-x-auth-token': tok },
    fetchFn: async (url, opts = {}) => {
      if (opts.method === 'PATCH') {
        const body = JSON.parse(opts.body);
        if (!row.room) row.room = body.room;
        return { ok: true, json: async () => [] };
      }
      return { ok: true, json: async () => [{ room: row.room }] };
    }
  });
  assert.equal(await phone.B.syncRoomFromAccount(), true);
  assert.match(row.room, /^\d{10}$/);
  assert.equal(phone.B.getRoomCode(), row.room);

  phone.ssMap['sb-x-auth-token'] = JSON.stringify({ access_token: 'tok-1', expires_at: 1 });
  assert.equal(await phone.B.syncRoomFromAccount(), false);
});

test('Phone-Board Link: request() resolves ok, locked, unpaired, and timedOut over loopback adapter', async () => {
  // Unpaired phone resolves immediately without waiting
  const unpaired = makeBridgeInstance({ isPartner: true });
  const uRes = await unpaired.B.request({ type: 'sfx', sound: 'bell' });
  assert.equal(uRes.ok, false);
  assert.equal(uRes.unpaired, true);
  assert.equal(uRes.timedOut, false);

  // Paired happy path over loopback
  const pair = makeLoopbackPair();
  const phone = makeBridgeInstance({ isPartner: true });
  const board = makeBridgeInstance({ isPartner: false });
  const code = phone.B.newRoomCode();
  board.B.setRoomCode(code);
  phone.B.setTransport(pair.phone);
  board.B.setTransport(pair.board);
  phone.B.connect(false);
  board.B.connect(true);

  const okRes = await phone.B.request({ type: 'timer_stop' }, { timeoutMs: 200 });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.note, 'Timer stopped');
  assert.equal(okRes.locked, false);
  assert.equal(okRes.timedOut, false);

  // Locked board replies locked: true
  const lockedPair = makeLoopbackPair();
  const lockedBoard = makeBridgeInstance({ isPartner: false, locked: true });
  lockedBoard.B.setRoomCode(code);
  phone.B.setTransport(lockedPair.phone);
  lockedBoard.B.setTransport(lockedPair.board);
  phone.B.connect(false);
  lockedBoard.B.connect(true);

  const lkRes = await phone.B.request({ type: 'sfx', sound: 'bell' }, { timeoutMs: 200 });
  assert.equal(lkRes.ok, false);
  assert.equal(lkRes.locked, true);
  assert.equal(lkRes.timedOut, false);

  // Silent board resolves timedOut: true
  const dropPair = makeLoopbackPair({ dropBoard: true });
  phone.B.setTransport(dropPair.phone);
  phone.B.connect(false);
  const toRes = await phone.B.request({ type: 'sfx', sound: 'bell' }, { timeoutMs: 25 });
  assert.equal(toRes.ok, false);
  assert.equal(toRes.timedOut, true);
});

test('Phone-Board Link: ping() returns ok, stops immediately on locked, unpaired, and timeout', async () => {
  const unpaired = makeBridgeInstance({ isPartner: true });
  assert.equal((await unpaired.B.ping()).status, 'unpaired');

  const phone = makeBridgeInstance({ isPartner: true });
  const board = makeBridgeInstance({ isPartner: false });
  const code = phone.B.newRoomCode();
  board.B.setRoomCode(code);

  const okPair = makeLoopbackPair();
  phone.B.setTransport(okPair.phone);
  board.B.setTransport(okPair.board);
  phone.B.connect(false);
  board.B.connect(true);
  const pOk = await phone.B.ping({ attempts: 2, intervalMs: 50 });
  assert.equal(pOk.ok, true);
  assert.equal(pOk.status, 'ok');

  // Locked stops after 1 attempt
  let sentCount = 0;
  const lkPair = makeLoopbackPair();
  const origSend = lkPair.phone.send.bind(lkPair.phone);
  lkPair.phone.send = (ev, payload) => { if (ev === 'cmd') sentCount++; origSend(ev, payload); };
  const lkBoard = makeBridgeInstance({ isPartner: false, locked: true });
  lkBoard.B.setRoomCode(code);
  phone.B.setTransport(lkPair.phone);
  lkBoard.B.setTransport(lkPair.board);
  phone.B.connect(false);
  lkBoard.B.connect(true);
  const pLk = await phone.B.ping({ attempts: 5, intervalMs: 50 });
  assert.equal(pLk.status, 'locked');
  assert.equal(sentCount, 1);

  // Silent board times out after requested attempts
  let dropCount = 0;
  const drPair = makeLoopbackPair({ dropBoard: true });
  const origDrop = drPair.phone.send.bind(drPair.phone);
  drPair.phone.send = (ev, payload) => { if (ev === 'cmd') dropCount++; origDrop(ev, payload); };
  phone.B.setTransport(drPair.phone);
  phone.B.connect(false);
  const pTo = await phone.B.ping({ attempts: 2, intervalMs: 15 });
  assert.equal(pTo.status, 'timeout');
  assert.equal(dropCount, 2);
});

test('Phone-Board Link: setCommandHandler seam + no leaked pairing/ack state in ai-pass or partner.js', async () => {
  const pair = makeLoopbackPair();
  const phone = makeBridgeInstance({ isPartner: true });
  const board = makeBridgeInstance({ isPartner: false });
  const code = phone.B.newRoomCode();
  board.B.setRoomCode(code);
  phone.B.setTransport(pair.phone);
  board.B.setTransport(pair.board);
  phone.B.connect(false);
  board.B.connect(true);

  const got = [];
  board.B.setCommandHandler(async (msg) => {
    got.push(msg.type);
    return { ok: true, note: 'Handled by custom seam' };
  });
  const res = await phone.B.request({ type: 'custom_test' }, { timeoutMs: 200 });
  assert.deepEqual(got, ['custom_test']);
  assert.equal(res.ok, true);
  assert.equal(res.note, 'Handled by custom seam');

  const aiPassSrc = fs.readFileSync(path.resolve('js/ai-pass.js'), 'utf8');
  const partnerSrc = fs.readFileSync(path.resolve('partner/partner.js'), 'utf8');
  assert.ok(!aiPassSrc.includes('eaa.partner.room.new'), 'ai-pass.js must not own room rotation key');
  assert.ok(!partnerSrc.includes('eaa.partner.room.new'), 'partner.js must not write room rotation flag');
  assert.ok(!partnerSrc.includes('pendingAck'), 'partner.js must not manage pendingAck timer state');
  assert.ok(!partnerSrc.includes('onLinkAck'), 'partner.js must not multiplex onLinkAck callbacks');
});
