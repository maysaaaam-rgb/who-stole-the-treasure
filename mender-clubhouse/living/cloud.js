/* The way to the real platform. Only when the link has the child's code: .../living/#CODE. No code = the demo, nothing is sent.
   The cloud decides everything about coins, clothes, toys, prizes and homework pay. This page only asks and shows the answer.
   The drawing's photo stays on the device unless the child taps "Send to the museum" (the teacher sees it first). We never save or send the child's voice; but the browser's own listening (Chrome: Google, Safari: Apple) hears it to find the words. */
window.LivingCloud = (() => {
  const LIVE = window.SUPABASE_CONFIG ? SUPABASE_CONFIG.url : ''; // the real address and the public key come from the platform's own settings file
  const L = LivingThings, CODE = L.CODE, here = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = new URLSearchParams(location.search), URL0 = (here && Q.get('cloud')) || LIVE, KEY = window.SUPABASE_CONFIG ? SUPABASE_CONFIG.anonKey : 'pretend';
  if (!CODE) return { on: false, touch() {} };
  addEventListener('hashchange', () => location.reload());
  const S = L.me(), ROOM = ['furn', 'wall', 'bed', 'rug', 'at', 'liked', 'sky', 'play', 'read', 'finds'], UNIT = () => S.hw.unit + ':', C = { xp: 0, level: 1, items: {}, toys: {}, prizes: [], free: false, name: '', grade: '' };
  let live = false, face = null, timer = 0, opened = 0, sent = S.known && S.look ? JSON.stringify([S.look.wear, S.look.tee, S.look.stance]) : '', reqs = {}, paying = null, no = {}, going = null, rpcAdapter = null, done; const ready = new Promise(r => done = r);
  const changed = () => api.changed && api.changed(), look = () => JSON.stringify([S.look.wear, S.look.tee, S.look.stance]);
  const setRpc = fn => { rpcAdapter = typeof fn === 'function' ? fn : null; };
  async function call(name, args, keep) { // the answer, or null when there is no internet (guard Chrome's 64 KB keepalive cap)
    if (rpcAdapter) { try { return await rpcAdapter(name, args || {}, keep); } catch (e) { return null; } }
    if (!URL0) return null; const c = new AbortController(), t = setTimeout(() => c.abort(), 12000), body = JSON.stringify({ p_code: CODE, ...args });
    try { const r = await fetch(URL0 + '/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body, signal: c.signal, keepalive: !!keep && body.length < 58000 }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(t); }
  }
  function apply(o) { // the cloud's answer into my purse, my closet and my room
    if (!o || o.coins === undefined) return; S.coins = o.coins; C.xp = o.xp; C.level = o.level; S.closet = o.owned; S.own = o.toys;
    S.asks = o.asks.map(a => ({ id: a.id, price: a.price, at: Date.parse(a.at), st: { pending: 'wait', declined: 'no' }[a.status] || 'yes', real: (C.prizes.find(p => p.id === a.id) || {}).real }));
    for (const id of S.own) if (L.TOYS[id] && !S.at[id]) S.at[id] = 'box'; for (const id in S.at) if (L.TOYS[id] && !L.TOYS[id].free && !S.own.includes(id)) delete S.at[id];
    for (const k in L.FREE) if (S[k] !== L.FREE[k].v && !S.own.some(id => L.COLOURS[id] && L.COLOURS[id].k === k && L.COLOURS[id].v === S[k])) S[k] = L.FREE[k].v;
    const paid = o.homework.filter(h => h.startsWith(UNIT())).map(h => +h.slice(UNIT().length)); S.hw.part = Math.max(S.hw.part, 0, ...paid); for (let i = 0; i < S.hw.part; i++) S.hw.at[i] = 99; C.paid = paid;
    if (!S.look || !S.wears) { S.look = { head: 'own', tee: o.look.tee || (S.look && S.look.tee) || '#14b8a6', stance: o.look.stance || 'stand', gender: o.look.gender || 'boy', wear: { ...o.look.wear } }; sent = look(); }
    L.keep(); changed();
  }
  async function open() { // hello: who am I, what do I have
    if (going) return going; return going = (async () => {
      const o = await call('club_open'); going = null; if (!o) { if (S.known) { live = false; done(); } else gate('Try again later.', true); return false; } if (o.error) { live = false; gate(o.error === 'wait' ? 'Let\'s wait ten minutes.' : 'This code is not right.', false); return false; }
      gate(''); live = true; no = {}; opened = Date.now(); Object.assign(C, { items: o.items, toys: o.toy_prices, prizes: o.prizes, free: o.free_levels, name: o.first_name, grade: o.grade });
      const old = o.room && o.room.hw, u0 = old && (old.unit || 'g3u1'), P = S.past = S.past || {}, less = h => ({ idea: h.idea || '', miss: h.miss, done: h.done, part: h.got || h.part || 0 }); // the finished units come from the cloud too, so a new phone knows them
      if (old) for (const [u, h] of [...Object.entries(old.past || {}), [u0, less(old)]]) if (u === S.hw.unit) { S.hw.done = S.hw.done || h.done; S.hw.idea = S.hw.idea || h.idea; S.hw.miss = S.hw.miss || h.miss; } else if (!P[u] || !P[u].idea) P[u] = { ...P[u], ...h };
      if (/[34]/.test(o.grade) && window.LivingHomework && typeof LivingHomework.unitFor === 'function') L.unit(LivingHomework.unitFor(o.grade, o));
      if (!S.dirty && o.room) { for (const k of ROOM) if (o.room[k] !== undefined) S[k] = o.room[k]; if (S.play && S.play.finds) { S.finds = S.play.finds; delete S.play.finds; } if (o.room.hw && (o.room.hw.unit || 'g3u1') === S.hw.unit) S.hw = { ...S.hw, ...o.room.hw, part: S.hw.part, photo: S.hw.photo, xp: S.hw.xp }; }
      S.known = 1; apply(o); done(); if (api.fresh) api.fresh(); if (S.dirty || S.wears) push(); pay(); board(); return true;
    })();
  }
  /* my room and my clothes: saved a moment after the last change */
  function touch() { S.dirty = 1; if (S.known && S.look && look() !== sent) S.wears = 1; clearTimeout(timer); timer = setTimeout(push, 1500); }
  async function push(keep) {
    clearTimeout(timer); if (!S.known) return; const was = S.look && look(), doc = {}; for (const k of ROOM) if (S[k] !== undefined) doc[k] = S[k]; if (S.finds) doc.play = { ...S.play, finds: S.finds }; doc.hw = { unit: S.hw.unit, done: S.hw.done, at: S.hw.at, words: S.hw.words, idea: S.hw.idea, miss: S.hw.miss, got: S.hw.part, past: Object.fromEntries(Object.entries(S.past || {}).filter(([u, h]) => h.part || h.idea).map(([u, h]) => [u, { idea: h.idea, miss: h.miss, done: h.done, part: h.part }])) };
    if (S.dirty) { S.dirty = 0; const r = await call('club_save', { p_doc: doc }, keep); if (!r || !r.ok) S.dirty = 1; } if (S.wears) { const r = await call('club_wear', { p_look: { wear: S.look.wear, tee: S.look.tee, stance: S.look.stance } }, keep); if (r && r.ok) { if (look() === was) { S.wears = 0; sent = was; } else timer = setTimeout(push, 800); } } L.keep();
  }
  /* one try has one number: if the internet stops in the middle, the next try cannot pay twice */
  async function act(name, key, args) { const id = name + ':' + key, req = reqs[id] = reqs[id] || (crypto.randomUUID ? crypto.randomUUID() : 'r' + Date.now() + Math.random().toString(36).slice(2)); const o = await call(name, { ...args, p_req: req }); if (!o) { live = false; return 'offline'; } live = true; delete reqs[id]; apply(o); return o.ok ? '' : o.error || 'item'; }
  const buy = id => act('club_buy', id, { p_item: id }), ask = async id => { const r = await act('club_ask', id, { p_prize: id }); if (!r) open(); return r; };
  function pay() { // every finished homework part that is not paid yet. True when all is paid.
    return paying = paying || (async () => { await null; for (let i = 1; i <= S.hw.part; i++) { if ((C.paid || []).includes(i) || no[i]) continue; const o = await call('club_homework', { p_part: UNIT() + i }); if (!o) { paying = null; return false; } apply(o); if (!o.ok) no[i] = 1; } paying = null; return !no[S.hw.part]; })();
  }
  const part = () => Promise.race([(async () => { if (paying) await paying; return pay(); })(), new Promise(r => setTimeout(r, 5000, false))]);
  /* the lantern wall: the ten best of my class, with nicknames. When it cannot come, only my own lantern hangs there. */
  let boardAt = 0; async function board() { if (C.board && Date.now() - boardAt < 20000) return C.board; const o = await call('club_board'); if (o && o.ok) { C.board = o; boardAt = Date.now(); } return C.board; }
  /* my own face, from my portrait on the platform */
  const getFace = () => face = face || (async () => { const u = await call('club_picture'); if (!/^data:image\//.test(u || '')) { if (u === null && !live) face = null; return null; } const i = new Image(); i.src = u; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight; if (h <= w * 1.12) return i;
    const c = document.createElement('canvas'), top = .006 * h, s = .515 * h - top; c.width = c.height = 512; c.getContext('2d').drawImage(i, .422 * w - s / 2, top, s, s, 0, 0, 512, 512); return c; })().catch(() => null);
  /* one paper with one line, when I cannot come in */
  function gate(t, again, fresh) { let g = document.getElementById('gate'); if (!t) { if (g) g.remove(); return; } if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.appendChild(g); } g.innerHTML = '<div><p></p><button class="blk gold"><span></span></button></div>'; g.querySelector('p').textContent = t; g.querySelector('span').textContent = fresh ? 'Open again' : again ? 'Try again' : 'Ask my teacher'; g.querySelector('button').onclick = () => { LivingSound.voice(t); if (fresh) location.reload(); else if (again) open(); }; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.dirty || S.wears) push(true); } else if (Date.now() - opened > 20000) open(); }); addEventListener('online', () => open());
  const api = { on: true, C, ready, open, touch, push, buy, ask, part, board, gate, setRpc, face: getFace, live: () => live, state: () => ({ live, name: C.name, coins: S.coins, xp: C.xp, dirty: S.dirty, wears: S.wears, part: S.hw.part, paid: C.paid }), changed: null, fresh: null };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => open()); else setTimeout(open, 0); return api;
})();
