/* The shop: painted shelves, a sleepy cat behind the counter, paper price tags, a paper bag to carry home. */
window.LivingShop = api => {
  const { fx, at, spr, snd, rnd, parts } = api, L = LivingThings, I = {}, PIC = { wall: { blue: 'pot_blue', green: 'pot_green', coral: 'pot_coral', night: 'pot_night' }, bed: { red: 'fold_red', stars: 'fold_stars' }, rug: { stars: 'roll_stars', leaf: 'roll_leaf' } };
  const pic = id => L.COLOURS[id] ? PIC[L.COLOURS[id].k][L.COLOURS[id].v] : id, G = [];
  [['robot', 582, 0], ['star', 692, 0], ['boat', 760, 0, 70], ['clock', 829, 0, 64], ['globe', 932, 0], ['fish', 1034, 0], ['drum', 582, 1], ['cactus', 692, 1], ['bed_red', 760, 1, 62], ['bed_stars', 829, 1, 62], ['rug_stars', 938, 1], ['rug_leaf', 1032, 1]].forEach(g => G.push({ id: g[0], x: g[1], y: g[2] ? 522 : 377, w: g[3] || 90, h: L.TOYS[g[0]] ? Math.min(92, L.TOYS[g[0]].h) : 62, d: .34, s: 0, sv: 0 }));
  ['wall_blue', 'wall_green', 'wall_coral', 'wall_night'].forEach((id, i) => G.push({ id, x: 610 + i * 96, y: 622, w: 90, h: 62, d: .74, s: 0, sv: 0 }));
  const load = first => Promise.all([...G.map(g => pic(g.id)), 'cat_calm', 'cat_sleep', 'cat_happy', 'tag', 'bag', 'coin'].filter(n => !I[n]).map(n => new Promise(ok => { livingPic('room/' + n + '.webp', i => { I[n] = i; ok(); }, ok, first); })));
  let cat = 'sleep', catT = 0, bell = 0, sel = null, bag = null, hop = 0;
  const wake = () => { if (cat === 'sleep') { cat = 'calm'; hop = 1; } catT = 0; }, sold = id => L.has(id), poor = id => L.price(id) > L.me().coins;
  function fit(g, i) { const r = i.width / i.height, w = Math.min(g.w, g.h * r); return [w, w / r]; }
  function img(i, x, y, w, h, al, rot) { fx.save(); fx.globalAlpha = al * api.dim(); fx.translate(x, y); if (rot) fx.rotate(rot); fx.drawImage(i, -w / 2, -h, w, h); fx.restore(); }
  function price(id, x, y, w, al) { // the paper tag lies on its side, so the number has room
    const T = I.tag; if (!T) return; const k = w / T.height, h = T.width * k; fx.save(); fx.globalAlpha = al * api.dim(); fx.translate(x, y); fx.save(); fx.rotate(-Math.PI / 2); fx.drawImage(T, -h * .42, -w * .6, h, w); fx.restore();
    fx.fillStyle = '#3b2a1a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${w * .3}px Nunito,sans-serif`; fx.fillText(L.price(id), w * .03, w * .02); fx.restore();
  }
  function draw(t, dt, z) {
    catT += dt; if (cat === 'calm' && catT > 30 && !sel) cat = 'sleep'; if (cat === 'happy' && catT > 6) { cat = 'calm'; catT = 0; } hop = Math.max(0, hop - dt * 2.4); bell = Math.max(0, bell - dt);
    for (const g of G) {
      if (sold(g.id)) continue; const i = I[pic(g.id)]; if (!i) continue; g.sv += (-190 * g.s - 9 * g.sv) * dt; g.s += g.sv * dt; const s = fit(g, i), p = at(g.x, g.y, g.d), out = sel && sel.id === g.id ? .25 : 1, sh = api.shadow();
      if (sh) { fx.globalAlpha = .55 * out; fx.drawImage(sh, p[0] - s[0] * .7 * z, p[1] - 10 * z, s[0] * 1.4 * z, 19 * z); } img(i, p[0], p[1], s[0] * z * (1 + g.s), s[1] * z * (1 - g.s), out);
      price(g.id, p[0], p[1] + 17 * z, 66 * z, 1);
    }
    const C = I['cat_' + cat]; if (C) { const h = 206, w = h * C.width / C.height, p = at(462, 603, .72), b = 1 + (cat === 'sleep' ? .014 : .007) * Math.sin(t * (cat === 'sleep' ? 1.4 : 2.4)); img(C, p[0], p[1] - Math.sin(hop * Math.PI) * 10 * z, w * z, h * z * b, 1, cat === 'sleep' ? Math.sin(t * .7) * .015 : 0); }
    if (bell > 0) { const p = at(1003, 585, .74); spr('glow', 0, 2, p[0], p[1], 130 * z, 120 * z, bell * .7, 1); } const l = at(426, 145, .45); spr('glow', 0, 2, l[0], l[1], 380 * z, 340 * z, .3 + .03 * Math.sin(t * 1.3), 1);
    doors(t, z); const show = sel || bag; if (!show) return; show.t += dt; const g = show.g, k = 1 - Math.pow(1 - Math.min(1, show.t / .45), 3), i = bag && bag.t > .5 && I.bag ? I.bag : I[pic(g.id)]; if (!i) return; // it comes to you
    const p = at(g.x, g.y, g.d), vw = api.vw(), vh = api.vh(), big = Math.min(vw * .62, vh * .4), r = i.width / i.height, H = Math.min(big, big / r), h = g.h * z + (H - g.h * z) * k, x = p[0] + (vw / 2 - p[0]) * k, y = p[1] + (vh * .62 - p[1]) * k + Math.sin(t * 2) * 5 * k;
    fx.globalAlpha = .45 * k; fx.fillStyle = '#1c0f08'; fx.fillRect(0, 0, vw, vh); spr('glow', 0, 2, x, y - h / 2, h * 2.6, h * 2.4, .5 * k, 1); img(i, x, y, h * r, h, 1, Math.sin(t * 1.6) * .03 + (bag ? Math.sin(bag.t * 16) * .06 * Math.max(0, 1 - bag.t) : 0));
  }
  const MIR = { x: 206, y: 738, h: 356, d: .8 }, TIC = { x: 768, y: 104, h: 104, d: .3 }; // the mirror leads to my clothes, the golden ticket to the real prizes
  function doors(t, z) { const A = LivingCraft.I, M = A.s_mirror, K = A.s_ticket, me = api.me && api.me(); if (M) { const p = at(MIR.x, MIR.y, MIR.d), h = MIR.h * z, w = h * M.width / M.height, s = api.shadow(); fx.globalAlpha = .6 * api.dim(); if (s) fx.drawImage(s, p[0] - w * .8, p[1] - 14 * z, w * 1.6, 26 * z); img(M, p[0], p[1], w, h, 1); if (me) { const q = h * .6; img(me, p[0], p[1] - h * .19, q * me.width / me.height, q, .92); } spr('glow', 0, 2, p[0], p[1] - h * .5, w * 1.7, h * 1.2, .12 + .03 * Math.sin(t * 1.4), 1); }
    if (K) { const p = at(TIC.x, TIC.y, TIC.d), h = TIC.h * z, w = h * K.width / K.height; spr('glow', 0, 2, p[0], p[1] + h * .5, w * 1.8, h * 2, .3 + .06 * Math.sin(t * 1.7), 1); fx.save(); fx.translate(p[0], p[1]); fx.rotate(Math.sin(t * 1.1) * .035); fx.globalAlpha = api.dim(); fx.drawImage(K, -w / 2, 0, w, h); const i = LivingCraft.I['hw/gift']; if (i) fx.drawImage(i, -h * .28, h * .34, h * .56, h * .56 * i.height / i.width); fx.restore(); } }
  let picked = 0; function pick(g) { picked = performance.now(); wake(); sel = { id: g.id, g, t: 0 }; g.sv = 3; snd.play('paper', .6); snd.say(L.ask(g.id)); api.changed(); }
  function close(quiet) { if (quiet) bag = null; if (!sel) return; sel = null; if (!quiet) { snd.play('bounce', .3); snd.say('No, thank you.'); } api.changed(); }
  let paying = false; async function buy() { // the thing's name when it is mine
    if (!sel || bag || paying) return false; const id = sel.id, g0 = sel.g; if (poor(id)) { sel.g.sv = 3; snd.say('I need more coins.'); return false; }
    const S = L.me(); if (LivingCloud.on) { paying = true; const no = await LivingCloud.buy(id); paying = false; if (no) { g0.sv = 3; snd.say(no === 'coins' ? 'I need more coins.' : 'Try again later.'); api.changed(); return false; } } else { S.coins -= L.price(id); S.own.push(id); if (L.TOYS[id]) S.at[id] = 'box'; L.save(); } bag = { g: g0, t: 0 }; sel = null; cat = 'happy'; catT = 0; hop = 1; snd.play('coin', .6); snd.say('Here you are!'); setTimeout(() => snd.play('paper', .6), 500);
    for (let i = 0; i < 8; i++) parts.push({ n: 'glow', g: 2, f: 3, x: 1180 + rnd(-40, 40), y: 520 + rnd(-30, 30), vx: 0, vy: -20, grav: 0, l: rnd(.6, 1.3), r: rnd(18, 36), a: 0, w: 0, add: 1 }); api.changed(); return id;
  }
  function tap(x, y) {
    if (bag) return; if (sel) { if (performance.now() - picked > 380) close(); return; }
    if (Math.abs(x - MIR.x) < 95 && y > MIR.y - MIR.h) { api.closet(); return; } if (Math.abs(x - TIC.x) < 85 && y > TIC.y - 15 && y < TIC.y + TIC.h) { api.prizes(); return; }
    let best = null, bd = 1e9; for (const g of G) if (!sold(g.id) && Math.abs(x - g.x) < 50 && y < g.y + 38 && y > g.y - Math.max(70, g.h) - 8) { const d = Math.abs(x - g.x); if (d < bd) { bd = d; best = g; } }
    if (best) { pick(best); return; }
    if (Math.abs(x - 1003) < 48 && y > 545 && y < 635) { bell = 1; snd.play('note', .6, 2); wake(); setTimeout(() => snd.say('Hello! What would you like?'), 350); return; }
    if (x > 1080 && x < 1270 && y > 460 && y < 625) { snd.play('coin', .4); snd.say('You get coins for your homework.'); return; }
    if (x > 385 && x < 535 && y > 390 && y < 610) { if (cat === 'sleep') snd.say('Shh! Ring the bell to wake the cat.'); else { hop = 1; snd.play('meow', .5); snd.say('Hello! What would you like?'); } catT = 0; return; }
    if (x > 100 && x < 235 && y > 140 && y < 540) { snd.say((() => { const s = LivingThings.me().sky || 'snowy'; return s === 'snowy' ? 'It is snowing!' : 'It is a ' + s + ' night.'; })()); snd.play('flump', .4); }
  }
  return { load, draw, tap, buy, close, canBuy: () => G.some(g => !sold(g.id) && !poor(g.id)), reset: () => { cat = 'sleep'; catT = 0; sel = bag = null; }, sel: () => sel && { id: sel.id, price: L.price(sel.id), poor: poor(sel.id), need: L.price(sel.id) - L.me().coins }, bagged: () => !!bag, state: () => ({ cat, sel: sel && sel.id, coins: L.me().coins, missing: [...new Set(G.map(g => pic(g.id)))].concat('cat_calm', 'cat_sleep', 'cat_happy', 'tag', 'bag', 'coin').filter(n => !I[n]) }), find: id => { const g = G.find(q => q.id === id); return [g.x, g.y - 30]; } };
};
