/* My room: every picture is painted by Gemini (living/room). This file only places, moves and lights them. */
window.LivingRoom = api => {
  const { fx, at, spr, parts, rnd } = api, L = LivingThings, I = {}, N = {}, NIGHT = '#3d4b8e', { TOYS } = L;
  const O = {}, obj = (n, o) => (O[n] = { n, s: 0, sv: 0, a: 0, av: 0, j: 0, jv: 0, on: 0, t: 0, x: 0, y: 0, d: .5, h: 60, z: 1, ...o });
  obj('fridge', { x: 342, y: 654, h: 356, d: .34, sh: 1, say: 'The fridge is open. Yum!' });
  obj('bookshelf', { h: 196, sh: 1, say: 'So many books!' }); obj('tv', { h: 214, sh: 1, say: 'The moon is sleepy.' }); obj('bed', { w: 462, y: 664, d: .38, sh: 1, say: 'The bed is soft.' }); obj('desk', { h: 196, sh: 1, say: 'This is my desk.' });
  obj('desklamp', { h: 104 }); obj('mug', { h: 34, say: 'Mmm! Hot chocolate!' }); obj('book', { h: 34, say: 'This is my homework book.' }); obj('stool', { h: 122, sh: 1, say: 'Sit down, please.' });
  obj('rug', { x: 700, y: 742, w: 520, d: .62, flat: 1 }); obj('train', { x: 850, y: 678, h: 34, d: .5, say: 'Choo choo! Here comes the train.' }); obj('toybox', { x: 290, y: 738, h: 148, d: .72, sh: 1, say: 'My toys are in the box.' }); obj('emberwing', { x: 690, y: 716, h: 168, d: .68, sh: 1 }); obj('ceiling', { x: 640, y: 196, h: 118, d: .5 });
  obj('puzzle', { h: 74, d: .76, sh: 1, say: 'Move the pieces to the picture.' });
  obj('mybuild', { h: 118, d: .74, sh: 1, say: 'I built this!' }); // made in Word Blocks
  for (const id in TOYS) obj(id, { h: TOYS[id].h, toy: 1, spin: 0 });
  const CARS = ['engine', 'wagon1', 'wagon2', 'wagon3', 'wagon4', 'wagon5'], FURN = ['bookshelf', 'tv', 'desk'];
  const names = [...Object.keys(O).filter(n => n !== 'train' && n !== 'mybuild'), ...CARS, 'fridge_open', 'tvscreen', 'bed_red', 'bed_stars', 'rug_stars', 'rug_leaf', 'pot_blue', 'pot_green', 'pot_coral', 'pot_night', 'fold_red', 'fold_stars', 'roll_stars', 'roll_leaf', 'coin', 'tag', 'bag'], pic = n => n === 'me' ? 'figure' : n;
  const load = first => Promise.all(names.filter(n => !I[n]).map(n => new Promise(ok => { livingPic('room/' + pic(n) + '.webp', i => { I[n] = i; ok(); }, ok, first); })))
    .then(() => { for (const n in I) if (!N[n] && !/^(tvscreen|pot|fold|roll|coin|tag|bag)/.test(n)) { const c = document.createElement('canvas'), i = I[n]; c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = NIGHT; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); N[n] = c; } });

  const mate = LivingMate.make({ O, size: o => size(o) || [60, 60], room: () => R, lay: () => { lay(); seen(); }, use: (id, want) => use(O[id], want), say: t => say(t), play: (...a) => play(...a), parts, rnd, focus: x => api.focus(x), changed: () => api.changed(), keep: () => { L.save(); api.changed(); }, sleep: () => { pet = 'sleep'; petT = 0; api.changed(); }, train: () => train ? O.train.dx || 0 : null, weather: () => api.weather(), voice: api.voice, did: api.did, idea: () => api.idea() });
  const nightOf = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = NIGHT; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); return c; };
  const loadMate = () => mate.load().then(() => { for (const n in mate.P) { I['mate_' + n] = mate.P[n]; N['mate_' + n] = nightOf(mate.P[n]); } });
  const setMe = i => { I.me = i; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = NIGHT; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); N.me = c; }; // dressed in the shop

  function setMade() { let t = null; try { const raw = localStorage.getItem(L.TOY_KEY) || (!L.MINE && localStorage.getItem('mender_block_toy')); t = raw ? JSON.parse(raw) : null; } catch (e) {} if (!t || !/^data:image\/(webp|png);/.test(t.img)) return; const i = new Image(); i.onload = () => { O.mybuild.say = String(t.say || 'I built this!'); O.mybuild.h = Math.min(132, 150 * i.height / i.width); I.mybuild = i; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = NIGHT; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); N.mybuild = c; }; i.src = t.img; }

  /* ---- which room is open: mine (saved) or a friend's (look only) ---- */
  let R = L.me(), mine = true;
  function friend(i) {
    const F = [['bookshelf', 'tv', 'desk'], ['tv', 'desk', 'bookshelf'], ['desk', 'bookshelf', 'tv'], ['bookshelf', 'desk', 'tv'], ['tv', 'bookshelf', 'desk']][i % 5], W = ['green', 'cream', 'blue', 'coral', 'night'], T = [{ robot: 'shelf1', cactus: 'sill2', drum: 'rug2' }, { globe: 'desk1', boat: 'fridge1', clock: 'wall3' }, { star: 'shelf1', teddy: 'bed2', cactus: 'fridge1' }, { fish: 'shelf2', boat: 'sill1', ball: 'floor1' }][i % 4];
    return { own: Object.keys(T), furn: { A: F[0], B: F[1], D: F[2], bed: i % 2 ? 'L' : 'R' }, wall: W[(i * 2 + 1) % 5], bed: ['stars', 'red', ''][i % 3], rug: ['leaf', '', 'stars'][(i + (i >> 2)) % 3], at: { ...(T.clock ? {} : { guitar: 'wall1' }), ...(T.cactus === 'sill2' || T.boat === 'sill1' ? {} : { plant: 'sill1' }), ...T }, liked: [] };
  }
  /* ---- good places ---- */
  const SPOTS = ['bed1', 'bed2', 'shelf1', 'shelf2', 'desk1', 'fridge1', 'sill1', 'sill2', 'rug1', 'rug2', 'side1', 'floor1', 'wall1', 'wall2', 'wall3', 'wall4'];
  const slot = (k, f) => k === 'A' ? { x: 146, y: 662, d: .37, z: f === 'desk' ? .86 : 1 } : k === 'B' ? { x: R.furn.bed === 'L' ? 974 : 528, y: 654, d: .35, z: f === 'desk' ? .84 : f === 'bookshelf' ? .9 : 1 } : { x: 1184, y: 700, d: .56, z: f === 'tv' ? 1.08 : f === 'bookshelf' ? 1.1 : 1 };
  const bedAt = k => ({ x: k === 'L' ? 672 : 850, y: 664, d: .38 });
  function spot(p, id) { // where a small thing stands: x, floor line y, depth, drawing order
    const k = p.replace(/\d/, ''), n = +p.slice(-1), h = id ? TOYS[id].h : 70, b = O.bed, s = O.bookshelf, d = O.desk;
    if (k === 'bed') return { x: b.x + (n === 1 ? -92 : 22), y: b.y - 106, d: b.d + .02, o: b.y + .2 };
    if (k === 'shelf') return { x: s.x + (n === 1 ? -50 : 48) * s.z, y: s.y - 184 * s.z, d: s.d, o: s.y + .2 };
    if (k === 'desk') return { x: d.x + 26 * d.z, y: d.y - 183 * d.z, d: d.d, o: d.y + .1 };
    if (k === 'fridge') return { x: 342, y: 306, d: .34, o: 654.2 };
    if (k === 'sill') return { x: n === 1 ? 800 : R.furn.bed === 'L' ? 886 : 1000, y: 459, d: .25, o: 3 };
    if (k === 'rug') return n === 1 ? { x: 545, y: 722, d: .7, o: 722 } : { x: 822, y: 728, d: .72, o: 728 };
    if (k === 'side') return { x: 418, y: 730, d: .74, o: 739 };
    if (k === 'floor') return { x: 958, y: 731, d: .75, o: 739 };
    if (k === 'wall') { const c = [[612, 300], [505, 262], [1122, 300], [178, 330]][n - 1]; return { x: c[0], y: c[1] + h / 2, d: .25, o: 2, wall: 1 }; }
    return { x: 290, y: 690, d: .72, o: 739 };
  }
  function lay() { // put every thing where the room says
    for (const k of ['A', 'B', 'D']) { const f = R.furn[k], p = slot(k, f); Object.assign(O[f], p, { o: p.y, k }); }
    Object.assign(O.bed, bedAt(R.furn.bed), { o: 664 }); const d = O.desk, z = d.z;
    Object.assign(O.desklamp, { x: d.x + 82 * z, y: d.y - 179 * z, d: d.d, z, o: d.y + .1 }); Object.assign(O.mug, { x: d.x - 94 * z, y: d.y - 180 * z, d: d.d, z, o: d.y + .1 }); Object.assign(O.book, { x: d.x - 38 * z, y: d.y - 172 * z, d: d.d + .01, z, o: d.y + .15 });
    Object.assign(O.stool, d.k === 'A' ? { x: 84, y: 734, d: .74 } : d.k === 'B' ? { x: d.x + 96, y: 716, d: .66 } : { x: 1084, y: 730, d: .74 }); O.stool.o = O.stool.y; if (d.k === 'B' && R.furn.bed === 'R') O.stool.x = 470;
    Object.assign(O.puzzle, R.furn.A === 'desk' ? { x: 1200, y: 733 } : { x: 100, y: 733 }); O.puzzle.o = 744; Object.assign(O.mybuild, R.furn.A === 'desk' ? { x: 1096, y: 736 } : { x: 960, y: 734 }); O.mybuild.o = 743;
    O.fridge.o = 654; O.rug.o = 701; O.train.o = 702; O.toybox.o = 738; O.emberwing.o = mate.isOn() || mate.M.perch ? mate.order() : 716; O.ceiling.o = 900;
  }
  const seen = () => { // the things in this room, back to front
    const r = Object.values(O).filter(o => !o.toy && o.n !== 'desk' && o.n !== 'ceiling' && (mine || o.n !== 'puzzle' && o.n !== 'mybuild') && (o.n !== 'mybuild' || I.mybuild)); r.push(O.desk); const mv = mine ? mate.things() : {};
    for (const id in R.at) { const p = R.at[id]; if (p === 'box') continue; const q = mv[id] || spot(p, id), o = O[id]; o.up = q.fly; o.rot = q.r || 0; Object.assign(o, { x: q.x, y: q.y, d: q.d, o: q.o, wall: q.wall }); if (!q.hid) r.push(o); }
    return r.sort((a, b) => a.o - b.o).concat(O.ceiling);
  };

  let build = false, paper = null, pet = 'sleep', petT = 0, petLook = 0, train = null, later = [];
  const POSE = { sleep: 0, peek: 1, yawn: 2, awake: 3 }, say = t => api.snd.say(t), play = api.snd.play, soon = (t, f) => later.push({ t, f });
  const art = o => o.n === 'bed' && R.bed && I['bed_' + R.bed] ? 'bed_' + R.bed : o.n === 'rug' && R.rug && I['rug_' + R.rug] ? 'rug_' + R.rug : o.n;
  let watch = false; const glass = () => { const o = O.tv, s = size(o); return s ? { x: o.x - s[0] * .095, y: o.y - s[1] * .418, w: s[0] * .648, h: s[1] * .428, d: o.d } : { x: o.x, y: o.y - 90, w: 150, h: 80, d: o.d }; };
  const size = o => { const i = I[art(o)]; if (!i) return null; const f = o.n === 'emberwing' ? 4 : 1, r = i.width / f / i.height; return o.w ? [o.w, o.w / r] : [o.h * r * o.z, o.h * o.z]; };
  // one painting standing on its floor line, day and night versions mixed by the lamp
  function put(name, x, y, w, h, z, lamp, al, sx, sy, rot, cell, cells) {
    const i = I[name]; if (!i) return; const cw = i.width / (cells || 1), dim = api.dim(); fx.save(); fx.translate(x, y); if (rot) fx.rotate(rot); fx.scale(sx ?? 1, sy ?? 1);
    const go = (im, a) => { if (a > .01) { fx.globalAlpha = a * dim * al; fx.drawImage(im, (cell || 0) * cw, 0, cw, i.height, -w / 2 * z, -h * z, w * z, h * z); } };
    go(N[name] || i, 1); go(i, lamp); fx.restore();
  }
  function shade(o, z, s) { // soft shadow: the painted glow, turned dark
    const g = api.shadow(); if (!g || !s) return; if (o.wall) { const p = at(o.x, o.y - s[1] * .42, o.d); fx.globalAlpha = .34 * api.dim(); fx.drawImage(g, p[0] - s[0] * .62 * z, p[1] - s[1] * .5 * z, s[0] * 1.5 * z, s[1] * 1.16 * z); return; } const p = at(o.x, o.y - 3, o.d), k = 1 - Math.min(.6, o.j / 160), big = o.sh ? 1 : .6; fx.globalAlpha = (o.sh ? .62 : .45) * k * api.dim(); fx.drawImage(g, p[0] - s[0] * .72 * z * k, p[1] - 17 * big * z, s[0] * 1.44 * z * k, 34 * big * z);
  }
  const BOARD = k => [O.train.x + 118 - k * 43, O.train.y - O.train.h * .705]; // middle of the empty board on wagon k
  let shot = null, shotSrc = ''; const pin = { t: 9 };
  function onFridge(p, s, z, lamp, dt) { // my drawing, held by a magnet
    const H = api.idea(), S = api.art.sheet, M = api.art.magnet; if (!S) return; if (H.photo !== shotSrc) { shotSrc = H.photo; shot = null; if (shotSrc) { const i = new Image(); i.onload = () => { shot = i; }; i.src = shotSrc; } }
    pin.t += dt; const k = Math.min(1, pin.t / .5), e = 1 - (1 - k) * (1 - k), h = 92 * z * (1 + (1 - e) * 1.4), w = h * S.width / S.height, x = p[0] - 14 * z + (1 - e) * 160 * z, y = p[1] - s[1] * z * .77; fx.save(); fx.translate(x, y); fx.rotate(-.05 + (1 - e) * .5); fx.globalAlpha = api.dim() * Math.min(1, k * 3) * (.45 + .55 * lamp); fx.drawImage(S, -w / 2, -h / 2, w, h);
    if (shot) { const r = Math.min(w * .84 / shot.width, h * .84 / shot.height); fx.drawImage(shot, -shot.width * r / 2, -shot.height * r / 2, shot.width * r, shot.height * r); } else { fx.fillStyle = '#6b4a8a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${h * .1}px Nunito,sans-serif`; const q = H.idea.split(' '); [q.slice(0, 2), q.slice(2, 3), q.slice(3)].forEach((l, i) => fx.fillText(l.join(' '), 0, (i - .9) * h * .17 + h * .05)); }
    if (M) { const m = 15 * z; fx.drawImage(M, -m / 2, -h / 2 - m * .2, m, m * M.height / M.width); } fx.restore();
  }
  const starOn = () => O.star.on && R.at.star && R.at.star !== 'box';
  function draw(t, dt, z, lamp) {
    for (let i = later.length; i--;) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
    petT += dt; if (pet === 'peek' && petT > (mine && api.homework() < 3 && !quiet ? 1.6 : .9)) { pet = mine && api.homework() < 3 && !quiet ? 'sleep' : 'yawn'; petT = 0; } else if (pet === 'yawn' && petT > 1.3) { pet = 'awake'; petT = 0; O.emberwing.jv = 150; if (!quiet) say('Good morning, Emberwing!'); quiet = 0; } else if (pet === 'awake' && petT > (mine && api.homework() > 2 ? 90 : 26)) { pet = 'sleep'; petT = 0; }
    petLook += ((pet === 'awake' ? Math.max(-1, Math.min(1, ((api.pointer()[0] || 690) - 690) / 500)) : 0) - petLook) * Math.min(1, dt * 4);
    if (mine) mate.tick(dt); lay(); const list = seen(), hold = held && O[held.id]; if (hold && held.up) { hold.x = held.x; hold.y = held.y; hold.d = .5; hold.wall = 1; list.splice(list.indexOf(hold), 1); list.push(hold); }
    if (deco && !held) for (const o of list) if (o.toy) o.sv += Math.sin(t * 5 + o.x) * dt * 1.1; // small wiggle: "you can move me"
    let glowed = false;
    for (const o of list) {
      if (watch && o.o > O.tv.o && o.n !== 'tv' && o.n !== 'ceiling') continue; // nothing stands before the TV
      if (build && (mate.isOn() && /^mate/.test(o.n) || o.n === 'emberwing' || o.n === 'ball' || /^(rug|floor)/.test(R.at[o.n] || ''))) continue;
      if (!glowed && deco && held && o === hold && held.up) { glowed = true; lights(t, z); }
      o.sv += (-190 * o.s - 11 * o.sv) * dt; o.s = Math.max(-.07, Math.min(.12, o.s + o.sv * dt)); o.av += (-120 * o.a - 5 * o.av) * dt; o.a += o.av * dt;
      if (o.j > 0 || o.jv) { o.jv -= 620 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; if (o.jv < -90 && (o.n === 'ball' || o.n === 'teddy')) { o.jv *= -.62; if (o.n === 'ball') play('bounce', Math.min(.6, o.jv / 400)); } else o.jv = 0; o.sv += 1.1; } }
      const s = size(o);
      if (o.n === 'train') {
        let dx = 0; if (train) { train.v += dt; const v = train.v; dx = v < 4.2 ? Math.pow(v / 4.2, 1.7) * 760 : v < 7.6 ? -1150 * Math.pow(1 - (v - 4.2) / 3.4, 1.7) : 0; o.dx = dx; if (v > 7.6) train = null; else if (Math.random() < dt * 7) parts.push({ n: 'smoke', g: 4, f: 5 + Math.floor(rnd(0, 4)), x: o.x + 118 + dx, y: o.y - 44, vx: -14, vy: -20, grav: 0, l: rnd(.6, 1.1), r: rnd(20, 34), a: 0, w: .3 }); }
        // engine leads to the right, wagons follow; mirrored so the train faces the way it goes
        for (let k = 5; k >= 0; k--) { const i = I[CARS[k]]; if (!i) continue; const w = o.h * i.width / i.height, W = build && api.train(), hop = W && W.hop > 0 ? Math.abs(Math.sin(t * 15 + k)) * 1.6 * Math.min(1, W.hop * 2) : 0, p = at(o.x + 118 - k * 43 + dx, o.y - hop - (train ? Math.abs(Math.sin(t * 16 + k)) * 1.3 : 0), o.d); if (W && k > 0 && W.i === 5 - k) { const q = at(...BOARD(k), o.d); spr('glow', 0, 2, q[0], q[1], 92 * z, 76 * z, .55 + .25 * Math.sin(t * 4), 1); }
          put(CARS[k], p[0], p[1], w, o.h, z, build ? Math.max(lamp, .9) : lamp, 1, -(1 + o.s), 1 - o.s); const word = k > 0 && (W ? W.words[5 - k] : train && train.words ? train.words[5 - k] : ''); if (word) { const q = at(...BOARD(k), o.d), f = Math.min(10.5, 47 / (W ? W.long : Math.max(...train.words.map(x => x.length)))); fx.globalAlpha = api.dim(); fx.fillStyle = '#3b2a1a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${f * z}px Nunito,sans-serif`; fx.fillText(word, q[0] + (p[0] - at(o.x + 118 - k * 43, o.y, o.d)[0]), q[1] - hop * z); } }
        if (build && api.train()) api.train().hop -= dt;
        continue;
      }
      if (!s) continue; if ((o.sh || o.toy) && !(o.toy && o.up && mate.M.carry === o.n)) shade(o, z, s);
      const p = at(o.x, o.y - o.j, o.d); let rot = (o.toy ? TOYS[o.n].r && o.wall ? TOYS[o.n].r : 0 : 0) + o.a + (o.rot || 0), cell = 0, cells = 1, breathe = 0, sx = 1 + o.s;
      if (o.n === 'emberwing' && mate.isOn() && mate.draw((i, name, x, y, w, h, zz, l, sx2, sy2, r2) => put(name, x, y, w, h, zz, l, 1, sx2, sy2, r2), at(o.x, o.y, o.d), z, lamp, t)) continue;
      if (o.n === 'emberwing') { cells = 4; cell = POSE[pet]; breathe = (pet === 'sleep' ? .022 : .01) * Math.sin(t * (pet === 'sleep' ? 1.5 : 2.6)); rot += petLook * .07; }
      if (o.n === 'me' || o.n === 'globe') { if (o.spin > 0) { o.spin = Math.max(0, o.spin - dt / 1.1); const v = o.spin * o.spin * (3 - 2 * o.spin); sx *= o.n === 'me' ? Math.cos(v * Math.PI * 4) : 1 - .12 * Math.abs(Math.sin(v * Math.PI * 6)); } if (o.n === 'me') rot += Math.sin(t * 1.1) * .012; }
      if (o.n === 'robot' && o.on) { o.t += dt; rot += Math.sin(o.t * 11) * .07; if (o.t > 2.2) o.on = 0; }
      if (o.n === 'boat') rot += Math.sin(t * 1.3) * .018;
      if (o.n === 'ceiling') { // hangs from the top, so it swings from there
        const q = at(o.x, o.y - s[1], o.d); fx.save(); fx.translate(q[0], q[1]); fx.rotate(o.a + .012 * Math.sin(t * .8)); put('ceiling', 0, s[1] * z, s[0], s[1], z, lamp, 1); fx.restore(); spr('glow', 0, 2, p[0], p[1] - 24 * z, 420 * z, 330 * z, lamp * .3, 1); continue;
      }
      if (o.n === 'ball') { o.turn = o.up ? o.rot + (o.turn0 ?? (o.turn0 = o.turn || 0)) : (o.turn0 = undefined, (o.turn || 0) + (o.j > 0 ? dt * 5 : 0)); fx.save(); fx.translate(p[0], p[1] - s[1] / 2 * z); fx.rotate(o.turn); put('ball', 0, s[1] / 2 * z, s[0], s[1], z, lamp, 1); fx.restore(); continue; }
      const open = o.n === 'fridge' && o.on && I.fridge_open, i2 = open ? I.fridge_open : null, h2 = open ? s[1] * 1.075 : s[1], w2 = i2 ? h2 * i2.width / i2.height : s[0], up = o === hold && held.up ? 1.12 : 1, bright = open || o.n === 'star' && o.on ? Math.max(lamp, .8) : lamp;
      if (o.wall && TOYS[o.n]?.r === undefined && o !== hold) { /* flat on the wall */ }
      put(open ? 'fridge_open' : art(o), p[0] + (open ? (w2 - s[0]) / 2 * z : 0), p[1] + (open ? s[1] * .045 * z : 0), w2, h2, z, bright, 1, sx * up, (1 - o.s + breathe) * up, rot, cell, cells);
      if (o.n === 'tv' && !o.on && !watch && api.tvNew()) { const q = glass(), c = at(q.x, q.y, q.d); spr('glow', 0, 2, c[0], c[1], 330 * z, 250 * z, .42 + .16 * Math.sin(t * 2.2), 1); } // a new story
      if (o.n === 'tv' && watch) { const q = glass(), c = at(q.x, q.y, q.d), k = Math.min(1, (o.t += dt) * 3), im = api.tvPic(t, dt), w = q.w * z, h = q.h * z * k, r = Math.min(w, h) * .09; fx.save(); fx.globalAlpha = api.dim(); fx.beginPath(); fx.roundRect ? fx.roundRect(c[0] - w / 2, c[1] - h / 2, w, h, r) : fx.rect(c[0] - w / 2, c[1] - h / 2, w, h); fx.clip(); fx.drawImage(im, c[0] - w / 2, c[1] - h / 2, w, h); fx.restore(); spr('glow', 0, 2, c[0], c[1], w * 2.1, h * 2.1, .1 + .02 * Math.sin(t * 9), 1); }
      else if (o.n === 'tv' && o.on && I.tvscreen) { const k = Math.min(1, (o.t += dt) * 3), sw = s[0] * .56 * z, sh = s[1] * .385 * z * k, cx = p[0] - s[0] * .105 * z, cy = p[1] - s[1] * .425 * z; fx.globalAlpha = api.dim() * (.93 + .05 * Math.sin(t * 23)); fx.drawImage(I.tvscreen, 14, 14, 452, 332, cx - sw / 2, cy - sh / 2, sw, sh); spr('glow', 0, 2, cx, cy, 420 * z, 330 * z, .16 + .03 * Math.sin(t * 9), 1); }
      if (o.n === 'book' && mine && api.homework() < 3 && !build) spr('glow', 0, 2, p[0], p[1] - 14 * z, 190 * z, 130 * z, .5 + .22 * Math.sin(t * 2.6), 1); // new homework
      if (o.n === 'fridge' && mine && !open && api.idea()) onFridge(p, s, z, lamp, dt);
      if (o.n === 'desklamp') spr('glow', 0, 2, p[0], p[1] - s[1] * .62 * z, 210 * z, 190 * z, o.on * .5, 1);
      if (o.n === 'star') spr('glow', 0, 2, p[0], p[1] - s[1] * .62 * z, 250 * z, 230 * z, o.on * (.5 + .05 * Math.sin(t * 2)), 1);
      if (o.n === 'fish') spr('glow', 0, 2, p[0], p[1] - s[1] * .5 * z, 150 * z, 130 * z, .1 + .04 * Math.sin(t * 1.7), 1);
      if (o.n === 'mug') for (const k of [0, .5]) { const v = (t * .3 + k) % 1; spr('smoke', Math.min(15, 6 + Math.floor(v * 10)), 4, p[0] + v * 4 * z, p[1] - (38 + v * 26) * z, 34 * z, 40 * z, Math.sin(v * Math.PI) * .45); }
    }
    if (deco && held && !held.up) lights(t, z);
  }

  /* ---- decorate: take a thing, the good places glow, put it there ---- */
  let deco = false, held = null, grab = null, quiet = 0; const past = [];
  const used = () => new Set(Object.values(R.at)), isFurn = id => id === 'bed' || FURN.includes(id);
  function goodSpots() { // [name, x, y of the light]
    if (!held) return []; const id = held.id;
    if (id === 'bed') { const k = R.furn.bed === 'L' ? 'R' : 'L', p = bedAt(k); return [[k, p.x + (k === 'R' ? 90 : -90), 590]]; }
    if (isFurn(id)) return ['A', 'B', 'D'].filter(k => R.furn[k] !== id).map(k => { const p = slot(k, id); return [k, p.x, p.y - 100]; });
    const u = used(); return SPOTS.filter(p => L.fits(id, p) && (!u.has(p) || R.at[id] === p)).map(p => { const q = spot(p, id); return [p, q.x, q.y - Math.min(38, TOYS[id].h / 2)]; }).concat(id === 'me' ? [] : [['box', 290, 640]]);
  }
  function lights(t, z) { goodSpots().forEach((g, i) => { const q = at(g[1], g[2], .4), r = (isFurn(held.id) ? 230 : 104) * (1 + .08 * Math.sin(t * 4 + i)); spr('glow', 0, 2, q[0], q[1], r * z, r * z, .8 + .15 * Math.sin(t * 4 + i), 1); spr('glow', 3, 2, q[0], q[1], r * .55 * z, r * .55 * z, .8, 1, t * .4); }); }
  const box = o => o.n === 'train' ? [270, 46] : size(o);
  function under(x, y, list, tight) { for (let k = list.length; k--;) { const o = list[k]; if (o.flat) continue; const s = box(o); if (!s) continue; const pad = tight ? 4 : s[1] < 70 ? 10 : 0; if (Math.abs(x - o.x) <= s[0] / 2 + pad && y <= o.y + pad && y >= o.y - s[1] - pad) return o; } }
  const keep = () => { past.push(JSON.stringify({ at: R.at, furn: R.furn, wall: R.wall, bed: R.bed, rug: R.rug })); if (past.length > 30) past.shift(); api.changed(); };
  function drop(p) {
    const id = held.id; held = null; mate.free(id); if (isFurn(id)) { keep(); if (id === 'bed') R.furn.bed = p; else { const from = O[id].k, other = R.furn[p]; R.furn[p] = id; R.furn[from] = other; lay(); O[other].sv += 2; } lay(); O[id].sv += 3; play('flump', .7); say(L.furn(id, p)); }
    else { if (R.at[id] !== p) { keep(); R.at[id] = p; } O[id].sv += 3; O[id].wall = 0; play(p === 'box' ? 'crunch' : 'flump', .5, 1.5); if (p === 'box') O.toybox.sv += 3; say(L.where(id, p));
      if (TOYS[id].price && p !== 'box' && !R.liked.includes(id)) { R.liked.push(id); if (pet !== 'awake') { pet = 'peek'; petT = 0; quiet = 1; } soon(3.1, () => { petT = 0; pet = 'awake'; O.emberwing.jv = 190; say(L.like(id)); }); } }
    L.save(); api.changed();
  }
  const near = (x, y, far) => { let b = null, d = far; for (const g of goodSpots()) { const q = Math.hypot(x - g[1], y - g[2]); if (q < d) { d = q; b = g[0]; } } return b; };
  function down(x, y) {
    if (!deco) return false; lay(); const list = seen().filter(o => o.toy || isFurn(o.n) || o.n === 'toybox'), o = under(x, y, list); if (held && near(x, y, 74)) { grab = { spot: 1, x, y }; return true; }
    if (!o) { if (held) { held = null; return true; } return false; } grab = { id: o.n, x, y, dx: o.x - x, dy: o.y - y }; return true;
  }
  function move(x, y) { if (!grab || grab.spot) return; if (!grab.go && Math.hypot(x - grab.x, y - grab.y) < 9) return; if (grab.id === 'toybox') return; if (!grab.go) { grab.go = 1; held = { id: grab.id, up: 1 }; play('bounce', .3, 1.5); } held.x = x + grab.dx; held.y = y + grab.dy; }
  function up(x, y) {
    const g = grab; grab = null; if (!g) return; if (g.spot) { const p = near(x, y, 90); if (p) drop(p); return; }
    if (g.go) { const s = size(O[held.id]), cy = held.y - Math.min(38, s[1] / 2), p = near(held.x, isFurn(held.id) ? held.y - 100 : cy, isFurn(held.id) ? 260 : 135); if (p) drop(p); else { O[held.id].sv += 2; held = null; play('bounce', .3); } return; }
    if (g.id === 'toybox') { const id = Object.keys(R.at).find(k => R.at[k] === 'box'); O.toybox.sv += 2.6; if (id) take(id); else say('The toy box is ready.'); return; }
    if (held && held.id === g.id) { held = null; return; } held = { id: g.id }; O[g.id].sv += 3; play('bounce', .35, 1.4);
  }
  function take(id) { const u = used(), p = SPOTS.find(q => L.fits(id, q) && !u.has(q)); if (!p) { say('My room is full.'); return; } keep(); R.at[id] = p; held = { id }; O[id].jv = 190; api.focus(spot(p, id).x); play('paper', .4); say('Where is a good place?'); L.save(); }
  function undo() { const v = past.pop(); held = null; if (!v) return; Object.assign(R, JSON.parse(v)); for (const id of R.own) if (TOYS[id] && !R.at[id]) R.at[id] = 'box'; play('paper', .5); L.save(); api.changed(); }
  function colour(k) { // the next colour that I own
    const mineC = [L.FREE[k], ...Object.entries(L.COLOURS).filter(([id, c]) => c.k === k && R.own.includes(id)).map(e => e[1])]; if (mineC.length < 2) { say('You can buy more colours in the shop.'); return; }
    keep(); const i = mineC.findIndex(c => c.v === R[k]), c = mineC[(i + 1) % mineC.length]; R[k] = c.v; if (k !== 'wall') O[k].sv += 3; play('flump', .5, 1.3); say(c.home); L.save(); api.changed();
  }
  const has = k => Object.entries(L.COLOURS).some(([id, c]) => c.k === k && R.own.includes(id));
  const setDeco = v => { if (v) mate.stop(); deco = v && mine; held = null; grab = null; if (deco) say('You can move your things.'); else if (v === false && mine) past.length = 0; api.changed(); };
  function brought(id) { // home from the shop with something new
    if (L.COLOURS[id]) { const c = L.COLOURS[id]; soon(.5, () => { keep(); R[c.k] = c.v; if (c.k !== 'wall') O[c.k].sv += 3; play('flump', .7); say(c.home); L.save(); }); setDeco2(); return; }
    setDeco2(); soon(.5, () => take(id));
  }
  const setDeco2 = () => { deco = true; held = null; past.length = 0; api.changed(); };

  function tap(x, y) {
    lay(); const o = under(x, y, seen());
    if (o) {
      if (mine && (o.n === 'book' || o.n === 'desk')) { o.sv += 2; api.book(); return true; }
      if (mine && o.n === 'fridge' && !o.on && api.idea() && y < o.y - 215) { o.sv += 1; pin.t = .2; say(api.idea().idea); return true; }
      if (mine && o.n === 'bookshelf') { o.sv += 2; play('paper', .6); api.books(); return true; }
      if (o.n === 'puzzle') { o.sv += 2; api.puzzle(); return true; }
      if (o.n === 'tv') { o.sv += 1.4; api.tv(); return true; }
      if (o.n === 'emberwing' && mine && mate.isOn()) { o.sv += 2; o.jv = 150; say('Talk to me!'); play('flutter', .4); return true; } use(o); return true;
    }
    return glassTap(x, y);
  }
  function use(o, want) { // touch a thing: by my finger, or by the monster (want: 1 = on or open, 0 = off or closed)
    if (!o) return; if (o.n === 'toybox') { o.sv += 2.6; say(o.say); play('crunch', .5); return; } if (want !== undefined && (o.n === 'ceiling' ? !!api.lampOn() : !!o.on) === !!want && /^(ceiling|desklamp|fridge|star)$/.test(o.n)) { o.sv += 2; say(want ? 'It is on.' : 'It is off.'); return; } if (mate.isOn() && want !== undefined || mate.busy()) { if (o.n === 'tv') { if (want === 0) return; api.tv(); return; } if (o.n === 'book' || o.n === 'desk') { api.book(); return; } if (o.n === 'bookshelf') { api.books(); return; } if (o.n === 'puzzle') { api.puzzle(); return; } if (o.n === 'emberwing') return; }
    {
      o.sv += 2.6; const line = o.toy ? o.n === 'me' ? 'Hello! This is me.' : mate.whereIs(o.n) : o.n === 'fridge' && o.on ? 'Close the fridge.' : o.n === 'tv' && o.on ? 'Good night, moon.' : o.say; if (o.toy && o.n !== 'me' && api.voice && !api.voice(line) && api.hint) api.hint(line); else say(line);
      const S = { ball: ['bounce', .7], teddy: ['bounce', .4, .7], guitar: ['strum', .7], train: ['whistle', .5], fridge: ['door', .5], tv: ['click', .6], desklamp: ['click', .6], ceiling: ['click', .7, .8], bookshelf: ['paper', .6], book: ['paper', .6], bed: ['flump', .35, 1.4], emberwing: ['flutter', .5], me: ['flutter', .4, 1.4], star: ['note', .5, 1.5], robot: ['robot', .5], clock: ['clock', .6], drum: ['drum', .7], globe: ['flutter', .4], fish: ['bubble', .6], boat: ['bubble', .4, .7] }[o.n] || ['click', .35, .7]; play(...S);
      if (o.n === 'emberwing') { if (pet === 'sleep') { pet = 'peek'; petT = 0; say('Shh... Emberwing is sleeping.'); } else if (pet === 'awake') { petT = 0; o.jv = 210; say('Emberwing is happy!'); } }
      else if (o.n === 'me') { o.jv = 200; o.spin = 1; if (mine) api.meTap(); } else if (o.n === 'globe') o.spin = 1; else if (o.n === 'robot') { o.on = 1; o.t = 0; } else if (o.n === 'drum') o.jv = 60;
      else if (o.n === 'star') o.on = o.on ? 0 : 1;
      else if (o.n === 'ball' || o.n === 'teddy') { o.jv = o.n === 'ball' ? 330 : 190; }
      else if (o.n === 'guitar' || o.n === 'clock') o.av += 1.6; else if (o.n === 'plant' || o.n === 'cactus' || o.n === 'boat') o.av += 1;
      else if (o.n === 'train') { if (!train) train = { v: 0 }; }
      else if (o.n === 'fridge') { o.on = !o.on; }
      else if (o.n === 'desklamp') { o.on = o.on ? 0 : 1; say(o.on ? 'The lamp is on.' : 'The lamp is off.'); }
      else if (o.n === 'ceiling') { o.av += 1; api.lamp(); say(api.lampOn() ? 'The light is on.' : 'The light is off.'); }
    }
  }
  function glassTap(x, y) {
    if (x > 740 && x < 1065 && y > 140 && y < 455) { if (mine) { api.magic(); return true; } for (let i = 0; i < 6; i++) parts.push({ n: 'roofsnow', g: 3, f: i, x: x + rnd(-16, 16), y: y + rnd(-10, 10), vx: rnd(-14, 14), vy: rnd(-10, 10), l: rnd(.7, 1.2), r: rnd(20, 40), a: rnd(0, 6), w: .4 }); say((() => { const s = LivingThings.me().sky || 'snowy'; return s === 'snowy' ? 'It is snowing!' : 'It is a ' + s + ' night.'; })()); play('flump', .5); return true; }
  }
  const setBuild = v => { build = v; if (v) train = null; }, drive = w => { build = false; train = { v: 0, words: w }; play('whistle', .6); }, wake = () => { mate.off(); pet = 'awake'; petT = 0; quiet = 0; O.emberwing.jv = 230; };
  const setWatch = v => { watch = v; O.tv.t = 0; if (v) { deco = false; } };
  function reset(i, my) { mate.off(); build = false; watch = false; train = null; pet = my && api.homework() > 2 ? 'awake' : 'sleep'; petT = 0; later = []; deco = false; held = grab = null; past.length = 0; mine = !!my; R = my ? L.me() : friend(i); O.fridge.on = O.tv.on = O.desklamp.on = 0; O.star.on = mine ? O.star.on : 0; lay(); }
  return { mate, loadMate, talk: t => mine && mate.obey(t), has, ready: () => names.every(n => I[n]), setMade, setMe, setWatch, glass, setBuild, drive, wake, board: i => [...BOARD(5 - i), O.train.d], pinUp: () => { pin.t = 0; }, night: N, load, draw, tap, reset, down, move, up, undo, colour, setDeco, brought, pics: I, wall: () => R.wall, isDeco: () => deco, isMine: () => mine, canUndo: () => past.length > 0, busyHand: () => !!(held && held.up), starOn, state: () => ({ pet, deco, held: held && held.id, at: R.at, furn: R.furn, wall: R.wall, painted: Object.keys(I).length, missing: names.filter(n => !I[n]) }), spots: () => goodSpots(), find: id => [O[id].x, O[id].y] };
};
