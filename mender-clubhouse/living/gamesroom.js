/* The games room: five painted game places. Emberwing runs to the one you choose and tells you what you will do there.
   Everything you see is painted (Gemini). This code only moves, lights and writes the names on the empty boards. */
window.LivingGamesRoom = api => {
  const { snd, fx, at, spr } = api, W = 1344, FLOOR = 716, H = 138, P = {}, S = () => LivingThings.me();
  /* x = middle, sign = [x, y, width] of the board, box = where a touch counts, lamp = [x, y, size] of the light on it */
  const PLACES = [
    { id: 'fish', name: 'Goldfish Scoop', say: 'Let\'s catch a fish!', x: 222, sign: [229, 274, 152], box: [20, 330, 392, 756], stand: 340 },
    { id: 'machine', name: 'Crazy Machine', say: 'Let\'s build a crazy machine!', x: 450, sign: [450, 274, 152], box: [345, 330, 556, 756], stand: 505 },
    { id: 'cafe', name: 'Monster Café', on: 1, say: 'Let\'s cook for a guest!', x: 672, sign: [672, 274, 152], box: [556, 330, 790, 756], stand: 640 },
    { id: 'blocks', name: 'Bridge Builder', on: 1, say: 'Let\'s build something big!', x: 894, sign: [894, 274, 152], box: [790, 330, 1010, 756], stand: 780 },
    { id: 'river', name: 'Lantern River', say: 'Let\'s make a word!', x: 1155, sign: [1116, 274, 152], box: [1010, 330, 1344, 756], stand: 1120 }];
  /* only the games with on: 1 are open for the children. The teacher sees all of them with ?all in the link */
  const ALL = /[?&]all\b/.test(location.search), SOON = 'This game opens soon.', isOpen = i => ALL || !!PLACES[i].on;
  let sel = -1, going = 0, M = { x: 760, to: 760, up: 0, dir: -1, step: 0, hop: 0 }, light = PLACES.map(() => 0), wob = PLACES.map(() => 0), last = 0;
  const load = () => Promise.all([...['stand', 'walk1', 'walk2', 'jump', 'listen'].map(n => ['e_' + n, 'mate/e_' + n + '.webp']), ['star', 'hw/star.webp'], ['steam', 'cafe/x_steam.webp']].map(([n, f]) => new Promise(ok => livingPic(f, i => { P[n] = i; ok(); }, ok))));
  const stars = id => { const p = S().play || {}, v = Object.values, sum = o => v(o || {}).reduce((a, b) => a + (+b || 0), 0); if (id === 'blocks') return Math.min(3, Math.ceil((+p.bridges || 0) / 2)); if (id === 'cafe') return Math.min(3, Math.ceil((+p.orders || 0) / 2)); return Math.min(3, +p[id] || 0); };
  const side = i => { const q = PLACES[i]; if (phone()) return i === 0 ? q.x + 112 : q.x - 118; return q.stand || q.x + (q.x > 1000 ? -118 : 118); };
  const phone = () => api.vw() / api.vh() < .9;
  function pick(i, quiet) { // look at one place; Emberwing runs there
    sel = i; const q = PLACES[i]; M.to = side(i); wob[i] = 1; api.focus(q.x); if (!quiet) { snd.play('flutter', .4); snd.say(isOpen(i) ? q.say : SOON); } api.changed();
  }
  async function open(i) { // choose and go: the sentence first, then the game
    if (going) return; if (!isOpen(i)) { pick(i); return; } const r = going = performance.now(); if (sel !== i) pick(i); else { wob[i] = 1; snd.say(PLACES[i].say); } M.hop = 1; snd.play('click', .5);
    await new Promise(ok => setTimeout(ok, 1350)); if (going !== r) return; going = 0; if (!api.here()) return; const S1 = S(); S1.lastGame = PLACES[i].id; LivingThings.save(); api.go(PLACES[i].id);
  }
  function enter() { going = 0; const n = PLACES.findIndex(q => q.id === S().lastGame), i = n >= 0 && isOpen(n) ? n : 2; M.x = side(i) + (i > 2 ? -260 : 260); sel = i; M.to = side(i); api.changed(); setTimeout(() => { if (api.here() && sel === i) api.focus(PLACES[i].x); }, 60); }
  function tap(x, y) { const i = PLACES.findIndex(q => x > q.box[0] && x < q.box[2] && y > q.box[1] && y < q.box[3] || Math.abs(x - q.sign[0]) < 100 && Math.abs(y - q.sign[1]) < 62); if (Math.abs(x - M.x) < 55 && y > foot - H - 20) { M.hop = 1; snd.play('flutter', .5); snd.say('Which game do you want to play?'); return; } if (i >= 0) { if (phone() && sel !== i) pick(i); else open(i); } }
  function step(d) { pick((sel + d + PLACES.length) % PLACES.length); }
  const bar = () => phone() ? [['prev', 'The game before', () => step(-1)], ['', isOpen(sel < 0 ? 2 : sel) ? 'Play' : 'Soon', () => open(sel < 0 ? 2 : sel)], ['next', 'The next game', () => step(1)]] : [];
  function board(q, i, z) { // the name on the empty painted board
    const p = at(q.sign[0], q.sign[1], .35), w = q.sign[2] * z, on = light[i]; if (on > .02) spr('glow', 0, 2, p[0], p[1], w * 2.1, w * 1.15, .28 * on, 1); fx.save(); fx.globalAlpha = api.dim(); fx.translate(p[0], p[1]); fx.rotate(Math.sin(performance.now() / 90) * .03 * wob[i]); fx.textAlign = 'center'; fx.textBaseline = 'middle';
    const nm = isOpen(i) ? q.name : 'Soon', n = isOpen(i) ? stars(q.id) : 0, up = n ? -9 * z : 0; let f = 27 * z; fx.font = `900 ${f}px Nunito,sans-serif`; const m = fx.measureText(nm).width; if (m > w * .9) { f *= w * .9 / m; fx.font = `900 ${f}px Nunito,sans-serif`; }
    fx.lineJoin = 'round'; fx.lineWidth = Math.max(3, f * .18); fx.strokeStyle = on > .3 ? 'rgba(255,244,205,0.88)' : 'rgba(255,240,210,0.62)'; fx.strokeText(nm, 0, up); fx.fillStyle = '#2b1404'; fx.fillText(nm, 0, up); if (P.star) for (let k = 0; k < n; k++) { const s = 19 * z; fx.drawImage(P.star, (k - (n - 1) / 2) * s * 1.15 - s / 2, 7 * z, s, s); } fx.restore();
  }
  let foot = FLOOR; // never lower than the edge of the screen (a phone held sideways)
  function draw(t, dt, z) {
    { const a = at(0, 0, .8)[1], b = at(0, 756, .8)[1]; foot = Math.min(FLOOR, (api.vh() - a) / (b - a) * 756 - 14); }
    PLACES.forEach((q, i) => { light[i] += ((i === sel ? 1 : 0) - light[i]) * Math.min(1, dt * 5); wob[i] = Math.max(0, wob[i] - dt * 1.4); if (light[i] > .02) { const p = at(q.x, 520, .55); spr('glow', 0, 2, p[0], p[1], 360 * z, 400 * z, (.26 + .02 * Math.sin(t * 1.6 + i)) * light[i], 1); } });
    [[1067, 540, 90], [1098, 554, 90], [1133, 547, 90], [1179, 540, 90], [1219, 553, 90]].forEach(([x, y, r], i) => { const p = at(x, y, .6); spr('glow', 0, 2, p[0], p[1], r * z, r * z, .3 + .09 * Math.sin(t * 2.1 + i * 1.7), 1); });
    if (P.steam) for (let k = 0; k < 3; k++) { const u = (t * .22 + k / 3) % 1, p = at(624 + Math.sin(u * 6 + k) * 7, 484 - u * 52, .55), s = (18 + 24 * u) * z; fx.globalAlpha = api.dim() * .34 * Math.sin(u * Math.PI); fx.drawImage(P.steam, p[0] - s / 2, p[1] - s / 2, s, s * P.steam.height / P.steam.width); fx.globalAlpha = 1; }
    PLACES.forEach((q, i) => { // a closed place sleeps in the shade
      if (isOpen(i)) return; const a = at(q.box[0], q.box[1], .5), b = at(q.box[2], q.box[3] - 60, .5), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, R = (b[1] - a[1]) * .62, k = (b[0] - a[0]) / (b[1] - a[1]) * 1.05; fx.save(); fx.globalAlpha = api.dim(); fx.translate(cx, cy); fx.scale(k, 1); const g = fx.createRadialGradient(0, 0, R * .2, 0, 0, R); g.addColorStop(0, 'rgba(24,14,34,.5)'); g.addColorStop(.6, 'rgba(24,14,34,.36)'); g.addColorStop(1, 'rgba(24,14,34,0)'); fx.fillStyle = g; fx.fillRect(-R, -R, 2 * R, 2 * R); fx.restore(); });
    PLACES.forEach((q, i) => board(q, i, z));
    /* Emberwing */
    const d = M.to - M.x, far = Math.abs(d), v = Math.min(far, dt * Math.max(170, Math.min(620, far * 2.4))); if (far > 3) { M.x += Math.sign(d) * v; M.dir = Math.sign(d); M.step += v / 30; last = 0; } else last += dt;
    if (M.hop > 0) M.hop = Math.max(0, M.hop - dt * 1.9); const arc = M.hop > 0 ? 4 * M.hop * (1 - M.hop) * 44 : 0, n = arc > 5 ? 'jump' : far > 3 ? Math.floor(M.step) % 2 ? 'walk1' : 'walk2' : last > 7 && last % 9 > 7 ? 'listen' : 'stand', im = P['e_' + n] || P.e_stand; if (!im) return;
    const p = at(M.x, foot, .8), sh = api.shadow(), h = H * z, w = h * im.width / im.height, br = 1 + .012 * Math.sin(t * 2.6), look = PLACES[sel] ? Math.sign(PLACES[sel].x - M.x) || 1 : 1;
    if (sh) { fx.globalAlpha = api.dim() * (.5 - arc / 160); fx.drawImage(sh, p[0] - w * .52, p[1] - 11 * z, w * 1.04, 22 * z); }
    fx.save(); fx.globalAlpha = api.dim(); fx.translate(p[0], p[1] - arc * z); fx.scale(far > 3 ? M.dir : look, br); fx.drawImage(im, -w / 2, -h, w, h); fx.restore(); fx.globalAlpha = 1;
  }
  return { load, enter, draw, tap, bar, pick, open, PLACES, state: () => ({ sel, going: !!going, x: Math.round(M.x), stars: PLACES.map(q => stars(q.id)) }), leave: () => { going = 0; } };
};
window.LivingGamesRoom.lines = ['Let\'s catch a fish!', 'Let\'s build a crazy machine!', 'Let\'s cook for a guest!', 'Let\'s build something big!', 'Let\'s make a word!', 'Which game do you want to play?', 'This game opens soon.'];
