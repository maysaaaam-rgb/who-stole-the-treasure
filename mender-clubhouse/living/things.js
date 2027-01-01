/* Everything a child can own: names, sizes, prices, good places, and the sentences. */
window.LivingThings = (() => {
  // can: S = on something, F = floor, W = wall
  const TOYS = {
    me: { name: 'me', h: 112, can: 'SF', free: 1 }, teddy: { name: 'teddy', h: 88, can: 'SF', free: 1 }, ball: { name: 'ball', h: 62, can: 'F', free: 1 }, plant: { name: 'plant', h: 62, can: 'SF', free: 1 }, guitar: { name: 'guitar', h: 190, can: 'WF', r: .22, free: 1 },
    star: { name: 'star lamp', h: 92, can: 'SF', price: 45 }, robot: { name: 'robot', h: 88, can: 'SF', price: 60 }, boat: { name: 'boat', h: 80, can: 'SF', price: 35 }, clock: { name: 'clock', h: 78, can: 'SW', price: 30 },
    globe: { name: 'globe', h: 76, can: 'SF', price: 50 }, cactus: { name: 'cactus', h: 62, can: 'SF', price: 15 }, drum: { name: 'drum', h: 64, can: 'SF', price: 40 }, fish: { name: 'fish tank', h: 84, can: 'SF', price: 110 } };
  // colours: k = what changes, v = its picture, first one of each is free
  const COLOURS = {
    wall_blue: { k: 'wall', v: 'blue', name: 'blue paint', price: 30, home: 'My wall is blue.' }, wall_green: { k: 'wall', v: 'green', name: 'green paint', price: 30, home: 'My wall is green.' }, wall_coral: { k: 'wall', v: 'coral', name: 'pink paint', price: 30, home: 'My wall is pink.' }, wall_night: { k: 'wall', v: 'night', name: 'night paint', price: 50, home: 'My wall is like the night sky.' },
    bed_red: { k: 'bed', v: 'red', name: 'red blanket', price: 40, home: 'My blanket is red.' }, bed_stars: { k: 'bed', v: 'stars', name: 'star blanket', price: 55, home: 'My blanket has stars.' },
    rug_stars: { k: 'rug', v: 'stars', name: 'blue rug', price: 40, home: 'My rug is blue.' }, rug_leaf: { k: 'rug', v: 'leaf', name: 'green rug', price: 40, home: 'My rug is green.' } };
  const FREE = { wall: { v: 'cream', home: 'My wall is cream.' }, bed: { v: '', home: 'My blanket is blue and white.' }, rug: { v: '', home: 'My rug has many colours.' } };
  const WHERE = { bed: 'on the bed', shelf: 'on the bookshelf', desk: 'on the desk', fridge: 'on the fridge', sill: 'by the window', rug: 'on the rug', side: 'next to the toy box', floor: 'on the floor', wall: 'on the wall', box: 'in the toy box' };
  const KIND = { bed: 'S', shelf: 'S', desk: 'S', fridge: 'S', sill: 'S', rug: 'F', side: 'F', floor: 'F', wall: 'W', box: 'SFW' };
  const where = (id, spot) => { const w = WHERE[spot.replace(/\d/, '')]; return id === 'me' ? 'I am ' + w + '.' : 'The ' + TOYS[id].name + ' is ' + w + '.'; };
  const fits = (id, spot) => { const k = spot.replace(/\d/, ''); return k === 'box' ? id !== 'me' : TOYS[id].can.includes(KIND[k]); };
  const ask = id => { const n = (TOYS[id] || COLOURS[id]).name; return 'Can I have the ' + n + ', please?'; }, like = id => 'I like the ' + TOYS[id].name + '!';
  const FURN = { bookshelf: 'bookshelf', tv: 'TV', desk: 'desk' }, furn = (f, slot) => f === 'bed' ? (slot === 'L' ? 'The bed is next to the fridge.' : 'The bed is by the window.') : 'The ' + FURN[f] + ' is ' + (slot === 'B' ? 'next to the bed.' : 'in the corner.');
  const lines = () => { const r = []; for (const id in TOYS) { for (const k in WHERE) if (fits(id, k)) r.push(where(id, k)); if (TOYS[id].price) r.push(ask(id), like(id)); } for (const c in COLOURS) r.push(ask(c), COLOURS[c].home); for (const k in FREE) r.push(FREE[k].home); for (const f in FURN) r.push(furn(f, 'A'), furn(f, 'B')); r.push(furn('bed', 'L'), furn('bed', 'R')); return r; };
  /* what this child has (saved on this device; demo coins until the homework gives them) */
  const CODE = ((location.hash || '').match(/^#([A-Za-z0-9]{6})$/) || [])[1], MINE = CODE ? '_c' + [...CODE.toUpperCase()].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(36) : ''; // each code has its own room on this device
  const TAIL = (/[?&]test\b/.test(location.search) ? '_test' : '') + (!CODE && /[?&]teacher\b/.test(location.search) ? '_teacher' : '') + (!CODE && /[?&]grade=4\b/.test(location.search) ? '_g4' : '') + MINE, KEY = 'mender_room' + (TAIL || '_v1'), TOY_KEY = 'mender_block_toy' + MINE, START = { coins: CODE ? 0 : /[?&]rich\b/.test(location.search) ? 300 : 20, sky: 'snowy', hw: { part: 0, at: [0, 0, 0], xp: 0, words: {}, idea: '', photo: '' }, own: [], furn: { A: 'bookshelf', B: 'tv', D: 'desk', bed: 'R' }, wall: 'cream', bed: '', rug: '', at: { me: 'desk1', teddy: 'bed1', ball: 'floor1', plant: 'sill1', guitar: 'wall1' }, liked: [] };
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.at || !S.furn || /[?&]new\b/.test(location.search)) S = JSON.parse(JSON.stringify(START));
  if (!S.hw) S.hw = JSON.parse(JSON.stringify(START.hw)); if (/[?&]week=done\b/.test(location.search)) { S.hw.part = 3; S.hw.at = [99, 99, 99]; S.hw.idea = S.hw.idea || (/_g4/.test(TAIL) ? 'I like funny stories because they make me laugh.' : 'My machine finds my shoes.'); }
  if (!S.hw.unit) S.hw.unit = /_g4/.test(TAIL) ? 'g4u1' : 'g3u1';
  const unit = u => { if (S.hw.unit === u) return; S.past = S.past || {}; S.past[S.hw.unit] = S.hw; S.hw = { ...JSON.parse(JSON.stringify(START.hw)), ...S.past[u], unit: u }; delete S.past[u]; }; // each unit has its own homework book; the old ones stay
  let gone = false; const forget = () => { gone = true; try { for (const k of Object.keys(localStorage)) if (k === KEY || k === 'mender_figure' + TAIL || k === TOY_KEY) localStorage.removeItem(k); } catch (e) {} };
  const keep = () => { if (gone) return; const put = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }; if (put(S)) return; try { for (const k of Object.keys(localStorage)) if (k.startsWith('mender_figure')) localStorage.removeItem(k); } catch (e) {} const no = h => ({ ...h, photo: '' }), past = Object.fromEntries(Object.entries(S.past || {}).map(([u, h]) => [u, no(h)])); if (!put({ ...S, past })) put({ ...S, past, hw: no(S.hw) }); }, // the phone is full: first the small figure goes, then the photo; never the homework
     save = () => { S.dirty = 1; keep(); if (window.LivingCloud) LivingCloud.touch(); },
     recordPlay = (k, v) => { S.play = S.play || {}; S.play[k] = v; save(); },
     mutate = fn => { if (typeof fn === 'function') fn(S); save(); };
  const DAILY_GAME_COIN_CAP = 15;
  function earnGameCoins(n) {
    if (CODE) return { added: 0, total: S.coins || 0, left: 0 }; // real pupils' purse is owned by cloud; no fake local coins
    const amt = Math.max(0, Math.floor(+n || 0));
    if (!amt) return { added: 0, total: S.coins || 0, left: DAILY_GAME_COIN_CAP };
    const now = new Date(), day = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    S.play = S.play || {};
    if (S.play.coinDay !== day) { S.play.coinDay = day; S.play.coinToday = 0; }
    const left0 = Math.max(0, DAILY_GAME_COIN_CAP - (+S.play.coinToday || 0));
    const added = Math.min(amt, left0);
    if (added > 0) {
      S.play.coinToday = (+S.play.coinToday || 0) + added;
      S.coins = (+S.coins || 0) + added;
      S.dirty = 1;
      save();
    }
    return { added, total: S.coins || 0, left: Math.max(0, DAILY_GAME_COIN_CAP - (+S.play.coinToday || 0)) };
  }
  const price = id => (window.LivingCloud && LivingCloud.on && LivingCloud.C.toys[id]) || (TOYS[id] || COLOURS[id]).price, has = id => S.own.includes(id);
  return { TOYS, COLOURS, FREE, START, where, fits, ask, like, furn, lines, price, has, save, keep, recordPlay, mutate, unit, forget, earnGameCoins, DAILY_GAME_COIN_CAP, CODE, TAIL, MINE, TOY_KEY, me: () => S, set: v => { S = v; save(); } };
})();
