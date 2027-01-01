import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeStorage(backing = {}) {
  return {
    backing,
    getItem: (k) => (Object.prototype.hasOwnProperty.call(backing, k) ? backing[k] : null),
    setItem: (k, v) => { backing[k] = String(v); },
    removeItem: (k) => { delete backing[k]; },
    key: (i) => Object.keys(backing)[i],
    get length() { return Object.keys(backing).length; }
  };
}

function loadClubhouse({ hash = '#ABC123', search = '', backing = {}, withCloud = false, rpc = null } = {}) {
  const ls = makeStorage(backing);
  const listeners = {};
  const nodes = {};
  const win = {
    localStorage: ls,
    location: { hash, search, hostname: 'localhost', reload() {} },
    SUPABASE_CONFIG: { url: 'https://x.test', anonKey: 'anon' },
    document: {
      readyState: 'loading',
      body: { appendChild(el) { if (el.id) nodes[el.id] = el; } },
      getElementById: (id) => nodes[id] || null,
      createElement: () => ({ id: '', innerHTML: '', textContent: '', querySelector: () => ({ textContent: '', onclick: null }) }),
      addEventListener: (n, f) => { listeners[n] = f; }
    },
    addEventListener: (n, f) => { listeners[n] = f; },
    fetch: async () => ({ ok: false }),
    crypto: globalThis.crypto,
    URLSearchParams,
    AbortController,
    setTimeout,
    clearTimeout,
    Date,
    console
  };
  win.window = win;
  const ctx = {
    window: win,
    document: win.document,
    location: win.location,
    localStorage: ls,
    SUPABASE_CONFIG: win.SUPABASE_CONFIG,
    addEventListener: win.addEventListener,
    URLSearchParams,
    AbortController,
    fetch: win.fetch,
    crypto: globalThis.crypto,
    setTimeout,
    clearTimeout,
    Date,
    console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('mender-clubhouse/living/things.js', 'utf8'), ctx);
  ctx.LivingThings = win.LivingThings;
  if (withCloud) {
    vm.runInContext(fs.readFileSync('mender-clubhouse/living/cloud.js', 'utf8'), ctx);
    ctx.LivingCloud = win.LivingCloud;
    if (rpc && typeof win.LivingCloud.setRpc === 'function') {
      win.LivingCloud.setRpc(rpc);
    }
  }
  return { win, ls, backing, L: win.LivingThings, C: win.LivingCloud };
}

test('Clubhouse regression: sub-page without cloud.js marks S.dirty so club_open never overwrites progress', async () => {
  const sharedStorage = {};

  // Step 1: pupil plays on rug.html / toytable.html (loads things.js WITHOUT cloud.js)
  const sub = loadClubhouse({ hash: '#ABC123', backing: sharedStorage, withCloud: false });
  sub.L.recordPlay('bridges', 3);
  const savedKey = Object.keys(sharedStorage).find((k) => k.startsWith('mender_room'));
  assert.ok(savedKey, 'room key saved to localStorage');
  const rawSaved = JSON.parse(sharedStorage[savedKey]);
  assert.equal(rawSaved.dirty, 1, 'sub-page save MUST mark S.dirty = 1 even without cloud.js');
  assert.equal(rawSaved.play.bridges, 3);

  // Step 2: pupil returns to index.html#ABC123 (loads things.js + cloud.js); cloud holds older bridges: 0
  const pushedDocs = [];
  const main = loadClubhouse({
    hash: '#ABC123',
    backing: sharedStorage,
    withCloud: true,
    rpc: async (name, args) => {
      if (name === 'club_open') {
        return {
          coins: 50, xp: 300, level: 3, owned: [], toys: [], asks: [], homework: [],
          look: { tee: '#14b8a6', stance: 'stand', gender: 'boy', wear: {} },
          items: {}, toy_prices: {}, prizes: [], free_levels: false, first_name: 'Pupil', grade: '3',
          room: { play: { bridges: 0 }, hw: { unit: 'g3u1' } }
        };
      }
      if (name === 'club_save') {
        pushedDocs.push(args.p_doc);
        return { ok: true };
      }
      return { ok: true };
    }
  });

  const opened = await main.C.open();
  assert.equal(opened, true);
  assert.equal(main.L.me().play.bridges, 3, 'cloud_open must NOT overwrite dirty local progress');
  await new Promise((r) => setImmediate(r));
  assert.equal(pushedDocs.length, 1, 'dirty local progress must be pushed to cloud on return');
  assert.equal(pushedDocs[0].play.bridges, 3);
});

test('Clubhouse purse: real code never mints local coins; demo caps at 15/day and sets S.dirty', () => {
  const real = loadClubhouse({ hash: '#ABC123', withCloud: false });
  const r1 = real.L.earnGameCoins(10);
  assert.equal(r1.added, 0);
  assert.equal(real.L.me().coins, 0);

  const demo = loadClubhouse({ hash: '', withCloud: false });
  const d1 = demo.L.earnGameCoins(10);
  assert.equal(d1.added, 10);
  assert.equal(d1.left, 5);
  const d2 = demo.L.earnGameCoins(10);
  assert.equal(d2.added, 5);
  assert.equal(d2.left, 0);
  assert.equal(demo.L.me().dirty, 1);
});

test('Clubhouse cloud: buy() reuses same p_req UUID on offline retry, and concurrent look edits preserve S.wears', async () => {
  const reqIds = [];
  let failOnce = true;
  let releaseWear;
  const main = loadClubhouse({
    hash: '#ABC123',
    withCloud: true,
    rpc: async (name, args) => {
      if (name === 'club_open') {
        return {
          coins: 200, xp: 300, level: 3, owned: [], toys: [], asks: [], homework: [],
          look: { tee: '#14b8a6', stance: 'stand', gender: 'boy', wear: {} },
          items: {}, toy_prices: { robot: 60 }, prizes: [], free_levels: false, first_name: 'Pupil', grade: '3',
          room: { hw: { unit: 'g3u1' } }
        };
      }
      if (name === 'club_buy') {
        reqIds.push(args.p_req);
        if (failOnce) { failOnce = false; return null; } // offline
        return { ok: true, coins: 140, xp: 300, level: 3, owned: [], toys: ['robot'], asks: [], homework: [], look: { tee: '#14b8a6', stance: 'stand', gender: 'boy', wear: {} } };
      }
      if (name === 'club_wear') {
        await new Promise((r) => { releaseWear = r; });
        return { ok: true };
      }
      return { ok: true };
    }
  });

  await main.C.open();
  assert.equal(await main.C.buy('robot'), 'offline');
  assert.equal(await main.C.buy('robot'), '');
  assert.equal(reqIds.length, 2);
  assert.equal(reqIds[0], reqIds[1], 'retry after offline failure must reuse the same p_req idempotency key');

  // Change tee -> push starts -> wait until club_wear is in flight -> change tee again -> wears stays 1
  main.L.me().look.tee = '#ff5fa2';
  main.C.touch();
  const pushP = main.C.push(false);
  await new Promise((r) => setImmediate(r));
  main.L.me().look.tee = '#4f9dff';
  assert.equal(typeof releaseWear, 'function', 'club_wear should be in flight');
  releaseWear();
  await pushP;
  assert.equal(main.L.me().wears, 1, 'concurrent look edit during club_wear must keep S.wears = 1');
});
