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

/* The phone and the board pair by themselves: a tiny copy of the teacher-only row, shared by two devices */
function device(row, room = '') {
  const store = { 'smartboard.pin': 'test-pin' }, on = {};
  const w = {
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
    addEventListener: (n, f) => { on[n] = f; }, SUPABASE_CONFIG: { url: 'https://x.test' }, fetch: async () => ({ ok: true, status: 200 }),
    EAAPartnerBridge: { getRoomCode: () => room, setRoomCode: (c) => { room = c; }, newRoomCode: () => (room = '5555555555') },
    supabaseClient: { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { ...row } }) }) }),
      upsert: async (r) => { Object.assign(row, r); return {}; },
      update: (v) => ({ eq: () => ({ is: async () => { if (!row.room) Object.assign(row, v); return {}; }, then: (ok) => { Object.assign(row, v); ok({}); } }) })
    }) }
  };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), { window: w });
  return { sync: () => w.EAAAiPass.sync(), room: () => room, set: (c) => { room = c; }, store };
}
test('Pairing: phone and board get the same number after sign-in, and a new number from the phone wins', async () => {
  const row = { id: 1, pin: 'test-pin' };
  const phone = device(row), board = device(row, '1111111111');
  await phone.sync(); await board.sync();
  assert.equal(phone.room(), '5555555555');
  assert.equal(board.room(), '5555555555');
  phone.set('2222222222'); phone.store['eaa.partner.room.new'] = '1';
  await phone.sync(); await board.sync();
  assert.equal(board.room(), '2222222222');
  assert.equal(phone.store['eaa.partner.room.new'], undefined);
});
test('Pairing: the phone page makes the number itself when there is none yet, with the sign-in this phone has', async () => {
  const row = { pin: 'test-pin', room: null }; let room = '';
  const tok = JSON.stringify({ access_token: 't', expires_at: Date.now() / 1000 + 900 });
  const store = { 'sb-x-auth-token': tok };
  const ls = { get length() { return Object.keys(store).length; }, key: (i) => Object.keys(store)[i], getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  const w = { localStorage: ls, sessionStorage: { length: 0 }, addEventListener() {}, SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'a' },
    EAAPartnerBridge: { getRoomCode: () => room, setRoomCode: (c) => { room = c; }, newRoomCode: () => (room = '7777777777') },
    fetch: async (u, o = {}) => { if (o.method === 'PATCH') { if (!row.room) Object.assign(row, JSON.parse(o.body)); } return { ok: true, json: async () => [{ ...row }] }; } };
  vm.runInNewContext(fs.readFileSync('js/ai-pass.js', 'utf8'), { window: w });
  assert.equal(await w.EAAAiPass.fromAccount(), true);
  assert.deepEqual([row.room, room, w.EAAAiPass.pin()], ['7777777777', '7777777777', 'test-pin']);
  store['sb-x-auth-token'] = JSON.stringify({ access_token: 't', expires_at: 1 });
  assert.equal(await w.EAAAiPass.fromAccount(), false);
});
