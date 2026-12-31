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
