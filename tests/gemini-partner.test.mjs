import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

test('Luna 4.0 anime buddy has all 12 VP9-Alpha WebM videos, 12 WebP fallbacks, and 14 voice MP3s', () => {
  const poses = ['idle', 'wave', 'think', 'talk', 'laugh', 'cheer', 'walk', 'jump', 'listen', 'shh', 'angry', 'calm'];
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
  for (const task of ['partner_notebook', 'partner_page', 'partner_drawing', 'partner_ask', 'partner_note']) {
    assert.ok(src.includes(task), `Missing task ${task} in smartboard-ai`);
  }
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
  Bridge.handleIncoming(Bridge.send({ type: 'luna_check_timer', seconds: 300, label: '5-Min Focus' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_fast_finisher', grade: '4' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_focus_mode', on: true }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_exit_wrap' }));
  // Verify repeated luna_situation with same situation id both trigger cleanly (no dedupe collision!)
  Bridge.handleIncoming(Bridge.send({ type: 'luna_situation', id: 'restless_reset' }));
  Bridge.handleIncoming(Bridge.send({ type: 'luna_situation', id: 'restless_reset' }));
  Bridge.handleIncoming(Bridge.send({ type: 'timer', seconds: 180, label: '3-Min Writing' }));

  assert.ok(calls.some(c => c[0] === 'pickAndTapPupil'));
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
    const brainIdx = html.indexOf('luna-classroom-brain.js?v=20261231b');
    const buddyIdx = html.indexOf('partner-buddy.js?v=20261231c');
    assert.ok(brainIdx > 0, `Missing luna-classroom-brain.js in ${p}`);
    assert.ok(buddyIdx > brainIdx, `luna-classroom-brain.js must load before partner-buddy.js in ${p}`);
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

  // 1) Dynamic baseline strictly clears #eaa-dock (768 - 690 + 10 = 88px >= 84px)
  assert.ok(B.getBaselineBottom() >= 84, `Expected Dock clearance >= 84px, got ${B.getBaselineBottom()}`);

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
