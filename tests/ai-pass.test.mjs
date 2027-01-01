import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load({ local = '', cloud = '', status = 200, dbError = null }) {
  const store = { 'smartboard.pin': local }, writes = [], on = {};
  const w = {
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    addEventListener: (n, f) => { on[n] = f; },
    SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'a' },
    fetch: async () => ({ ok: status === 200, status }),
    supabaseClient: { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: cloud ? { pin: cloud } : null, error: dbError }) }) }),
      upsert: async (r) => { writes.push(r); return { error: null }; }
    }) }
  };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), { window: w });
  return { run: () => w.EAAAiPass.sync(), store, writes, on, w };
}

test('AI PIN: a new device gets it after sign-in', async () => {
  const d = load({ cloud: 'test-pin' });
  assert.equal(await d.run(), 'filled');
  assert.equal(d.store['smartboard.pin'], 'test-pin');
});
test('AI PIN: the first typed PIN is saved only when the server accepts it', async () => {
  const good = load({ local: 'test-pin' });
  assert.equal(await good.run(), 'saved');
  assert.equal(JSON.stringify(good.writes), JSON.stringify([{ id: 1, pin: 'test-pin' }]));
  const bad = load({ local: 'wrong', status: 401 });
  assert.equal(await bad.run(), 'kept');
  assert.equal(bad.writes.length, 0);
});
test('AI PIN: a wrong local PIN is repaired; an unknown answer changes nothing', async () => {
  const fix = load({ local: 'wrong', cloud: 'test-pin', status: 401 });
  assert.equal(await fix.run(), 'filled');
  const off = load({ local: 'maybe', cloud: 'test-pin', status: 503 });
  assert.equal(await off.run(), 'kept');
  assert.equal(off.store['smartboard.pin'], 'maybe');
});
test('AI PIN: a Gemini key is never copied to the cloud, and nothing happens without the table', async () => {
  const k = load({ local: 'AQ.not-a-real-key-only-a-test' });
  assert.equal(await k.run(), 'own-key');
  assert.equal(k.writes.length, 0);
  assert.equal(await load({ local: 'test-pin', dbError: { code: '42P01' } }).run(), 'not-ready');
});
test('AI PIN: the offline emergency unlock does not ask the cloud', () => {
  const d = load({ cloud: 'test-pin' });
  d.on['eaa:teacher-unlocked']({ detail: { offline: true } });
  assert.equal(d.store['smartboard.pin'], '');
});
test('AI PIN: it still works when the browser cannot save it, and a typed PIN is checked first', async () => {
  const full = load({ cloud: 'test-pin' });
  full.w.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.equal(await full.run(), 'filled');
  assert.equal(full.w.EAAAiPass.pin(), 'test-pin');
  const good = load({});
  const used = await good.w.EAAAiPass.use(' test-pin ');
  assert.equal(used.ok, true);
  assert.equal(await used.saving, 'saved');
  assert.equal(good.writes.length, 1);
  const bad = load({ status: 401 });
  assert.equal((await bad.w.EAAAiPass.use('nope')).ok, false);
  assert.equal(bad.w.EAAAiPass.pin(), '');
  assert.equal((await good.w.EAAAiPass.use('AQ.not-a-real-key-only-a-test')).ok, false);
});

/* Pairing lives inside EAAPartnerBridge now; verify EAAAiPass delegates cleanly without owning room keys. */
test('Pairing delegation: EAAAiPass.sync() delegates room sync to EAAPartnerBridge.syncRoom()', async () => {
  let calls = 0;
  const store = { 'smartboard.pin': 'test-pin' };
  const w = {
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
    addEventListener() {}, SUPABASE_CONFIG: { url: 'https://x.test' }, fetch: async () => ({ ok: true, status: 200 }),
    EAAPartnerBridge: { syncRoom: async () => { calls++; } },
    supabaseClient: { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { pin: 'test-pin' }, error: null }) }) })
    }) }
  };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), { window: w });
  await w.EAAAiPass.sync();
  assert.equal(calls, 1);
});

test('Pairing delegation: EAAAiPass.fromAccount() fills PIN and delegates room sync to EAAPartnerBridge.syncRoomFromAccount()', async () => {
  const row = { pin: 'test-pin' };
  let roomSynced = 0;
  const tok = JSON.stringify({ access_token: 't', expires_at: Date.now() / 1000 + 900 });
  const store = { 'sb-x-auth-token': tok };
  const ls = { get length() { return Object.keys(store).length; }, key: (i) => Object.keys(store)[i], getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  const w = {
    localStorage: ls,
    sessionStorage: { length: 0 },
    addEventListener() {},
    SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'a' },
    EAAPartnerBridge: { syncRoomFromAccount: async () => { roomSynced++; return true; } },
    fetch: async (u) => {
      assert.match(u, /select=pin\b/);
      return { ok: true, json: async () => [{ ...row }] };
    }
  };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), { window: w });
  assert.equal(await w.EAAAiPass.fromAccount(), true);
  assert.equal(w.EAAAiPass.pin(), 'test-pin');
  assert.equal(roomSynced, 1);
  store['sb-x-auth-token'] = JSON.stringify({ access_token: 't', expires_at: 1 });
  assert.equal(await w.EAAAiPass.fromAccount(), false);
});

/* ---- Unified AI Pass & Gemini Gateway seam tests (TDD Red -> Green) ---- */
function loadGateway({ local = '', cloud = '', cfg = { url: 'https://x.test', anonKey: 'anon-1' }, fetchFn = null, throwQuota = false } = {}) {
  const store = {};
  if (local) store['smartboard.pin'] = local;
  const writes = [], events = [], on = {};
  const ls = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { if (throwQuota) throw new Error('QuotaExceededError'); store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const w = {
    localStorage: ls,
    addEventListener: (n, f) => { on[n] = f; },
    dispatchEvent: (ev) => { events.push(ev); },
    CustomEvent: function (type, init) { this.type = type; this.detail = init && init.detail; },
    SUPABASE_CONFIG: cfg,
    fetch: fetchFn || (async () => ({ ok: true, status: 200, json: async () => ({ ready: true, ok: true, data: {} }) })),
    supabaseClient: {
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: cloud ? { pin: cloud } : null, error: null }) }) }),
        upsert: async (r) => { writes.push(r); return { error: null }; }
      })
    }
  };
  const ctx = { window: w, fetch: w.fetch, localStorage: ls, AbortController, setTimeout, clearTimeout, Date, JSON, console };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), ctx);
  return { w, ctx, store, writes, events, on, AP: w.EAAAiPass };
}

test('Gateway credentials: isGeminiKey, mode, setLocal, clear, quota fallback, and onChange', async () => {
  const g = loadGateway();
  const seen = [];
  const off = g.AP.onChange((s) => seen.push(s));

  assert.equal(g.AP.isGeminiKey('AIza' + 'SyFakeKeyValueForUnitTest12345'), true);
  assert.equal(g.AP.isGeminiKey('AQ.FakeKeyValueForUnitTest12345678'), true);
  assert.equal(g.AP.isGeminiKey('AIzaShort'), false);
  assert.equal(g.AP.isGeminiKey('1234'), false);
  assert.equal(g.AP.mode(), 'none');

  g.AP.setLocal('test-pin');
  assert.equal(g.AP.pin(), 'test-pin');
  assert.equal(g.AP.mode(), 'edge');
  assert.equal(g.store['smartboard.pin'], 'test-pin');
  assert.equal(seen.at(-1).mode, 'edge');
  assert.equal(seen.at(-1).pin, 'test-pin');

  g.AP.setLocal('AQ.FakeKeyValueForUnitTest12345678');
  assert.equal(g.AP.mode(), 'direct');
  assert.equal(g.writes.length, 0, 'direct Gemini key must never be written to cloud');

  g.AP.clear();
  assert.equal(g.AP.pin(), '');
  assert.equal(g.AP.mode(), 'none');
  assert.equal(g.store['smartboard.pin'], undefined);
  assert.equal(seen.at(-1).pin, '');

  off();
  const beforeOff = seen.length;
  g.AP.setLocal('9999');
  assert.equal(seen.length, beforeOff);

  // Quota-full storage still works in memory and fires onChange
  const q = loadGateway({ cloud: 'cloud-pin', throwQuota: true });
  const qSeen = [];
  q.AP.onChange((s) => qSeen.push(s));
  assert.equal(await q.AP.sync(), 'filled');
  assert.equal(q.AP.pin(), 'cloud-pin');
  assert.equal(qSeen.at(-1).pin, 'cloud-pin');
});

const plain = (v) => JSON.parse(JSON.stringify(v));

test('Gateway status(): handles direct key, edge ready, bad_pin, offline, and empty PIN', async () => {
  const empty = loadGateway();
  assert.deepEqual(plain(await empty.AP.status()), { ok: false, ready: false, mode: 'none', error: 'no_pin', left: null });

  let directHit = 0;
  const direct = loadGateway({ local: 'AIza' + 'SyFakeKeyValueForUnitTest12345', fetchFn: async () => { directHit++; return { ok: true, status: 200 }; } });
  assert.deepEqual(plain(await direct.AP.status()), { ok: true, ready: true, mode: 'direct', error: '', left: null });
  assert.equal(directHit, 0);

  const okEdge = loadGateway({ local: '1234', fetchFn: async (u, o) => {
    assert.equal(u, 'https://x.test/functions/v1/smartboard-ai?action=status');
    assert.equal(o.headers['x-board-pin'], '1234');
    assert.equal(o.headers.apikey, 'anon-1');
    return { ok: true, status: 200, json: async () => ({ ready: true, left: { daily: 42 } }) };
  }});
  assert.deepEqual(plain(await okEdge.AP.status()), { ok: true, ready: true, mode: 'edge', error: '', left: { daily: 42 } });

  const badEdge = loadGateway({ local: 'bad', fetchFn: async () => ({ ok: false, status: 401, json: async () => ({ error: 'bad_pin' }) }) });
  assert.deepEqual(plain(await badEdge.AP.status()), { ok: false, ready: false, mode: 'edge', error: 'bad_pin', left: null });

  const offEdge = loadGateway({ local: '1234', fetchFn: async () => { throw new Error('Network down'); } });
  assert.deepEqual(plain(await offEdge.AP.status()), { ok: false, ready: false, mode: 'edge', error: 'offline', left: null });
});

test('Gateway callEdge(): sends task/headers and normalizes success, error, and offline results', async () => {
  const seen = [];
  const g = loadGateway({ local: '4321', fetchFn: async (u, o) => {
    seen.push({ u, o, body: JSON.parse(o.body) });
    if (seen.length === 1) return { ok: true, status: 200, json: async () => ({ ok: true, data: { reply: 'Hi!' }, model: 'gemini-4-neon', left: { d: 9 } }) };
    if (seen.length === 2) return { ok: false, status: 400, json: async () => ({ ok: false, error: 'bad_task', message: 'Unknown task' }) };
    throw new Error('offline');
  }});

  const r1 = await g.AP.callEdge('luna_chat', { text: 'hello' });
  assert.equal(seen[0].u, 'https://x.test/functions/v1/smartboard-ai');
  assert.equal(seen[0].o.headers['x-board-pin'], '4321');
  assert.equal(seen[0].o.headers.apikey, 'anon-1');
  assert.deepEqual(seen[0].body, { task: 'luna_chat', text: 'hello' });
  assert.deepEqual(plain(r1), { ok: true, status: 200, data: { reply: 'Hi!' }, model: 'gemini-4-neon', left: { d: 9 } });

  const r2 = await g.AP.callEdge('luna_chat', { text: 'hello' });
  assert.equal(r2.ok, false);
  assert.equal(r2.error, 'bad_task');
  assert.equal(r2.status, 400);

  const r3 = await g.AP.callEdge('partner_ask', { text: 'hi' });
  assert.equal(r3.ok, false);
  assert.equal(r3.offline, true);
});

test('Gateway callGemini(): strips thought parts & fences, cools down 429/404, retries without thinkingConfig, stops on 401', async () => {
  const g = loadGateway({ local: 'AIza' + 'SyFakeKeyValueForUnitTest12345' });
  const calls = [];
  const fakeFetch = async (url, opts) => {
    const model = url.match(/models\/([^:]+):/)[1];
    const body = JSON.parse(opts.body);
    calls.push({ model, hasThinking: !!(body.generationConfig && body.generationConfig.thinkingConfig) });
    if (model === 'm-dead') return { ok: false, status: 404 };
    if (model === 'm-rate') return { ok: false, status: 429 };
    if (model === 'm-think' && body.generationConfig && body.generationConfig.thinkingConfig) return { ok: false, status: 400 };
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [
          { thought: true, text: 'secret reasoning' },
          { text: '```json\n{"ok":true,"word":"cat"}\n```' }
        ] } }]
      })
    };
  };

  const r1 = await g.AP.callGemini({
    models: ['m-dead', 'm-rate', 'm-think'],
    parts: [{ text: 'hi' }],
    thinkingConfig: { thinkingLevel: 'MINIMAL' }
  }, { fetchFn: fakeFetch });

  assert.equal(r1.ok, true);
  assert.equal(r1.model, 'm-think');
  assert.deepEqual(r1.data, { ok: true, word: 'cat' });
  assert.deepEqual(calls, [
    { model: 'm-dead', hasThinking: true },
    { model: 'm-rate', hasThinking: true },
    { model: 'm-think', hasThinking: true },
    { model: 'm-think', hasThinking: false }
  ]);

  // Second call skips cooled-down m-dead & m-rate and already knows m-think rejects thinkingConfig
  calls.length = 0;
  const r2 = await g.AP.callGemini({
    models: ['m-dead', 'm-rate', 'm-think'],
    parts: [{ text: 'hi again' }],
    thinkingConfig: { thinkingLevel: 'MINIMAL' }
  }, { fetchFn: fakeFetch });
  assert.equal(r2.ok, true);
  assert.deepEqual(calls, [{ model: 'm-think', hasThinking: false }]);

  // clearModelCache() resets cooldowns
  g.AP.clearModelCache();
  calls.length = 0;
  await g.AP.callGemini({ models: ['m-dead', 'm-think'], parts: [{ text: 'reset' }] }, { fetchFn: fakeFetch });
  assert.equal(calls[0].model, 'm-dead');

  // 401/403 stops immediately with BAD_KEY without trying later models
  calls.length = 0;
  const rBad = await g.AP.callGemini({ models: ['m-a', 'm-b'], parts: [{ text: 'x' }] }, {
    fetchFn: async (url) => { calls.push(url); return { ok: false, status: 401 }; }
  });
  assert.equal(rBad.ok, false);
  assert.equal(rBad.code, 'BAD_KEY');
  assert.equal(calls.length, 1);
});

test('Gateway callInteractions(): posts to v1beta/interactions with x-goog-api-key', async () => {
  const g = loadGateway({ local: 'AQ.FakeKeyValueForUnitTest12345678' });
  const hits = [];
  const res = await g.AP.callInteractions('/abc/auth_tokens', { ttl: 60 }, {
    fetchFn: async (url, opts) => {
      hits.push({ url, key: opts.headers['x-goog-api-key'], body: JSON.parse(opts.body) });
      return { ok: true, status: 200, json: async () => ({ token: 'ephem-1' }) };
    }
  });
  assert.equal(hits[0].url, 'https://generativelanguage.googleapis.com/v1beta/interactions/abc/auth_tokens');
  assert.equal(hits[0].key, 'AQ.FakeKeyValueForUnitTest12345678');
  assert.deepEqual(hits[0].body, { ttl: 60 });
  assert.deepEqual(plain(res), { ok: true, status: 200, json: { token: 'ephem-1' }, timedOut: false });
});

test('Regression: SmartAI sees a cloud PIN synced by EAAAiPass after script load without reload', async () => {
  const store = {};
  const ls = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const w = {
    localStorage: ls,
    navigator: { onLine: true },
    addEventListener() {},
    dispatchEvent() {},
    CustomEvent: function (t, i) { this.type = t; this.detail = i && i.detail; },
    SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'a' },
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ ready: true, left: null }) }),
    supabaseClient: { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { pin: 'synced-pin' }, error: null }) }) }),
      upsert: async () => ({ error: null })
    }) }
  };
  w.window = w;
  const ctx = { window: w, localStorage: ls, navigator: w.navigator, fetch: w.fetch, AbortController, setTimeout, clearTimeout, Date, JSON, console };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync('smart-board/js/ai.js', 'utf8'), ctx);

  assert.equal(w.SmartAI.hasPin(), false);
  assert.equal(await w.EAAAiPass.sync(), 'filled');
  assert.equal(w.SmartAI.hasPin(), true);
  await new Promise((r) => setImmediate(r));
  assert.equal(w.SmartAI.mode, 'supabase');
});

test('Regression: EAAAiPass.use syncs PINs to cloud and partner.js routes save/clear through EAAAiPass', async () => {
  const g = loadGateway();
  const res = await g.AP.use('7788');
  assert.equal(res.ok, true);
  assert.equal(await res.saving, 'saved');
  assert.equal(g.writes.length, 1);

  const partnerSrc = fs.readFileSync('partner/partner.js', 'utf8');
  assert.match(partnerSrc, /EAAAiPass\.use\(/);
  assert.match(partnerSrc, /EAAAiPass\.clear\(/);
  assert.match(partnerSrc, /EAAAiPass\.callGemini\(/);
  assert.match(partnerSrc, /EAAAiPass\.callEdge\(/);
  assert.match(partnerSrc, /EAAAiPass\.status\(/);
});
