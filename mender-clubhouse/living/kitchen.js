/* Monster Café: an open kitchen. Real physics (Rapier), painted pictures (Gemini), and words that do things at once.
   No task and no "right answer": the child plays with food, the guest feels it. */
(() => {
  const $ = id => document.getElementById(id), snd = LivingSound, K = KitchenWords, FACT = CafeSim.FOODS, RA = RAPIER, c = $('c').getContext('2d'), DT = 1 / 120, wait = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* how each food is built: height of the picture, kind of body, its two half sizes (parts of the picture), its angle in the picture */
  const SHAPE = { strawberry: [.54, 'ball', .43], lemon: [.52, 'ball', .43], apple: [.62, 'ball', .42], egg: [.54, 'ball', .41], banana: [.74, 'box', .5, .2, .8], carrot: [.76, 'box', .56, .13, .85], chilli: [.7, 'box', .5, .17, -.78], chocolate: [.72, 'box', .3, .42, .45], milk: [.86, 'box', .19, .48, 0], water: [.8, 'box', .27, .47, 0], bread: [.58, 'box', .72, .42, 0], fish: [.56, 'box', .8, .34, 0], smoothie: [.7, 'box', .42, .45, 0] };
  const SIZE = [.64, 1.14, 1.9, 3], IMG = {}, tint = {};
  let vw, vh, S = 80, baseY = 500, cx = 0, half = 4.6, top = 6, TALL = innerWidth / Math.max(1, innerHeight) < .8, world = null, foods = [], puffs = [], gulps = [], pings = [], held = new Map(), last = null, clock = 0, shake = 0, touched = 0, rec = null;
  let shiftStars = 0, shiftDishes = [], lastTenCount = -1, finaleOn = false;
  const X = x => cx + x * S, Y = y => baseY - y * S, ux = px => (px - cx) / S, uy = py => (baseY - py) / S;
  const pic = (n, src, first) => new Promise(ok => livingPic(src, i => { IMG[n] = i; ok(); }, ok, first));
  const POSE = { hungry: '', open: '_cheer', chew: '', love: '_cheer', sour: '_oops', hot: '_oops', cold: '_oops', yuck: '_think', full: '_cheer', sleep: '' };

  /* ---- the kitchen things ---- */
  const M = { // x, y = foot; w = opening; f = floor; h = wall; H = height of the picture; ox = middle of the opening in the picture
    ice: { pic: 'k_icebox', w: .82, f: .27, h: 1.12, H: 1.75, ox: .645 }, pot: { pic: 'k_pot', w: 1.26, f: .34, h: .62, H: 1.3, ox: .5 }, mix: { pic: 'k_blender', w: .84, f: 1.05, h: 1.02, H: 2.2, ox: .42 } };
  let spin = 0, shelf = null, pup = null;
  const cafe = () => { const P = LivingThings.me(); P.play = P.play || {}; const C = P.play.cafe = P.play.cafe && typeof P.play.cafe === 'object' ? P.play.cafe : { at: 0, stars: {}, menu: [] }; C.mem = C.mem && typeof C.mem === 'object' ? C.mem : {}; return C; };
  const remember = () => { const P = LivingThings.me(), C = cafe(); C.table = foods.filter(b => !b.mix && !b.auto).slice(-9).map(b => ({ id: b.id, lv: b.lv, temp: +b.temp.toFixed(2), burnt: +b.burnt.toFixed(2) })); P.dirty = 1; LivingThings.save(); }; // the kitchen stays as the child left it
  function layout(first) {
    vw = innerWidth; vh = innerHeight; const d = Math.min(2, devicePixelRatio || 1), cv = $('c'); cv.width = vw * d; cv.height = vh * d; c.setTransform(d, 0, 0, d, 0, 0); const tall = vw / Math.max(1, vh) < .8; if (world && !first && tall !== TALL) { location.reload(); return; } TALL = tall;
    const dock = $('dock').offsetHeight + 14, free = vh - dock; S = TALL ? Math.min(vw / 5.5, free / 6) : Math.min(vw / 9.4, free / 4.75); cx = vw / 2; half = Math.min(vw / S / 2, TALL ? 2.75 : 5.6); baseY = vh - dock - Math.max(.5 * S, vh < 480 ? 26 : 50); top = baseY / S; guest.h = TALL ? 3.5 : 3.25;
    document.body.style.setProperty('--desk', baseY + 'px');
  }
  function build() {
    const wall = (x, y, w, h, a = 0, f = .5, r = .05) => world.createCollider(RA.ColliderDesc.cuboid(w, h, 1).setTranslation(x, y, 0).setRotation({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }).setFriction(f).setRestitution(r));
    wall(0, -1, 30, 1, 0, .8, .12); for (const s of [-1, 1]) wall(s * (half + .5), 10, .5, 30, 0, .3, .3);
    if (TALL) { M.ice.x = -1.95; M.pot.x = 1.88; M.mix.x = -2.02; M.mix.y = 2.02; M.pot.y = M.ice.y = 0; M.mix.H = 1.66; M.mix.f = .78; M.mix.h = .78; M.mix.w = .7; shelf = [-2.75, -1.32, 2.02]; wall(-2.04, 1.94, .74, .08, 0, .8); } else { M.mix.x = -Math.min(4, half - .75); M.ice.x = M.mix.x + 1.75; M.pot.x = Math.min(3, half - 1.1); M.mix.y = M.ice.y = M.pot.y = 0; }
    for (const m of Object.values(M)) { const w = m.w / 2; wall(m.x, m.y + m.f / 2, w + .08, m.f / 2, 0, .7); for (const s of [-1, 1]) { wall(m.x + s * (w + .05), m.y + m.f + m.h / 2, .05, m.h / 2, 0, .3); wall(m.x + s * (w + .13), m.y + m.f + m.h + .1, .04, .15, -s * .62, .05); } m.rim = m.y + m.f + m.h + .22; }
  }
  const inside = (b, m) => { const p = b.body.translation(); return Math.abs(p.x - m.x) < m.w * .62 && p.y > m.y + .1 && p.y < m.rim + b.r * .9; };

  /* ---- food ---- */
  function dims(b, k = b.k) { const s = SHAPE[b.id], im = IMG[b.id === 'smoothie' ? 'k_cup' : 'f_' + b.id], h = s[0] * k, w = im ? h * im.width / im.height : h; return { w, h, s }; }
  function shape(b) { const { w, h, s } = dims(b); b.r = Math.max(w, h) / 2; if (s[1] === 'ball') b.col.setRadius(Math.min(w, h) * s[2]); else b.col.setHalfExtents({ x: h * s[2], y: h * s[3], z: .3 }); }
  function add(id, x, y, o = {}) {
    if (!world) return null; while (foods.length > 38) { const old = foods.find(f => ![...held.values()].some(q => q.b === f)); if (!old) break; drop(old); }
    const s = SHAPE[id], a = o.a ?? rnd(-.5, .5), body = world.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(x, y, 0).setRotation({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }).enabledTranslations(true, true, false).enabledRotations(false, false, true).setAngularDamping(1.1).setLinearDamping(.08).setCcdEnabled(true));
    const d = (s[1] === 'ball' ? RA.ColliderDesc.ball(.2) : RA.ColliderDesc.cuboid(.2, .1, .3).setRotation({ x: 0, y: 0, z: Math.sin((s[4] || 0) / 2), w: Math.cos((s[4] || 0) / 2) })).setFriction(.6).setRestitution(s[1] === 'ball' ? .32 : .1).setDensity(1), col = world.createCollider(d, body);
    const b = { id, body, col, lv: o.lv ?? 1, k: .3, temp: o.temp || 0, cook: 0, done: false, burnt: 0, born: clock, hit: 0, v: 0, mix: o.mix || null, auto: null, hotPing: (o.temp || 0) >= .72 ? 1 : 0, coldPing: (o.temp || 0) <= -.72 ? 1 : 0 }; if (b.temp > 0) b.done = true; shape(b); foods.push(b); return b;
  }
  function drop(b) { const i = foods.indexOf(b); if (i < 0) return; foods.splice(i, 1); for (const [k, h] of held) if (h.b === b) held.delete(k); if (last === b) last = foods[foods.length - 1] || null; world.removeRigidBody(b.body); }
  const fact = b => { if (b.mix) return b.mix; const F = FACT[b.id]; return { sweet: F.sweet >= 1.5, sour: F.sour > 1.5, spicy: F.spicy > 1, crunchy: b.id === 'carrot', drink: b.id === 'milk' || b.id === 'water', raw: b.id === 'egg' && !b.done }; };
  const has = (b, w) => w === 'hot' ? b.temp > .45 : w === 'cold' ? b.temp < -.45 : w === 'big' ? b.lv >= 2 : w === 'small' ? b.lv === 0 : !!fact(b)[w];
  const name = b => K.phrase(b.id, b.lv, b.temp > .45 ? 1 : b.temp < -.45 ? -1 : 0);
  const tell = (t, voice = true) => { const e = $('say'); e.textContent = t; e.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => e.classList.remove('on'), 2300); if (voice && !guest.talking) snd.read(t); };
  const impulse = (b, x, y) => { const m = b.body.mass(); b.body.applyImpulse({ x: x * m, y: y * m, z: 0 }, true); };
  const puff = (n, x, y, o = {}) => { if (IMG[n] && puffs.length < 35) puffs.push({ n, x, y, vx: rnd(-.15, .15), vy: rnd(.6, 1), s: rnd(.3, .5), g: .5, l: 1.3, t: 0, al: .5, ...o }); };
  const ping = (label, x, y, kind) => { pings.push({ label, x, y, kind, t: 0, l: 1.85 }); if (pings.length > 6) pings.shift(); };
  const STAR_SVG = (lit) => '<svg viewBox="0 0 24 24" fill="' + (lit ? '#F4B860' : 'none') + '" stroke="' + (lit ? '#B67616' : '#C6B18D') + '" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  function countTen() { return guest.ten ? foods.filter(b => b.id === guest.ten).length : 0; }
  function renderShift(popFeast) {
    const el = $('shift'); if (!el) return;
    const inWarm = guest.step === 0 && !guest.ten && guest.mode === 'play';
    const tc = countTen();
    const warmHtml = '<div class="sh-warm"' + (inWarm ? '' : ' hidden') + '>' + [0, 1, 2].map(i => '<span class="sh-pip' + (guest.eaten > i ? ' on' : '') + '"></span>').join('') + '</div>';
    const starsHtml = '<div class="sh-stars">' + [0, 1, 2].map(i => '<span class="sh-slot' + (i < shiftStars ? ' lit' : guest.step === i + 1 ? ' now' : '') + '" data-slot="' + i + '">' + STAR_SVG(i < shiftStars) + '</span>').join('') + '</div>';
    const feastOn = !!guest.ten || guest.mode === 'feast' || guest.mode === 'sleep';
    const feastTxt = guest.mode === 'feast' || guest.mode === 'sleep' ? '10 / 10' : guest.ten ? Math.min(10, tc) + ' / 10' : '10×';
    const imgSrc = guest.ten ? 'cafe/f_' + guest.ten + '.webp' : '';
    const feastHtml = '<div class="sh-feast' + (feastOn ? ' on' : '') + (popFeast ? ' pop' : '') + '">' + (imgSrc ? '<img src="' + imgSrc + '" alt="">' : '') + '<span>' + feastTxt + '</span></div>';
    el.innerHTML = warmHtml + starsHtml + feastHtml;
  }
  function flyStarTo(slotIdx) {
    const slot = $('shift') && $('shift').querySelector('[data-slot="' + slotIdx + '"]');
    const m = guest.mouth(), sx = X(m.x), sy = Y(m.y);
    for (let i = 0; i < 14; i++) puff('glow', m.x + rnd(-.35, .35), m.y + rnd(-.15, .35), { vx: rnd(-1.1, 1.1), vy: rnd(.6, 1.8), s: rnd(.26, .48), g: .2, l: .95, al: .85 });
    if (!slot) return;
    const r = slot.getBoundingClientRect(), im = new Image();
    im.src = 'hw/star.webp'; im.className = 'fly-star';
    im.style.left = (sx - 22) + 'px'; im.style.top = (sy - 22) + 'px';
    document.body.appendChild(im);
    requestAnimationFrame(() => {
      im.style.transform = 'translate(' + (r.left + r.width / 2 - sx) + 'px,' + (r.top + r.height / 2 - sy) + 'px) scale(.65)';
      im.style.opacity = '.25';
    });
    setTimeout(() => { im.remove(); renderShift(); }, 720);
  }
  function showFinale(on) {
    finaleOn = !!on;
    const f = $('finale'); if (!f) return;
    if (finaleOn) {
      $('bub').classList.remove('on');
      const box = $('fin-dishes'); box.replaceChildren();
      const list = shiftDishes.length ? shiftDishes : ['Delicious meal!'];
      list.forEach(d => { const c1 = document.createElement('span'); c1.className = 'fin-chip'; c1.textContent = d; box.appendChild(c1); });
      const visits = cafe().visits || 1;
      $('fin-sub').textContent = visits > 1 ? 'Shift #' + visits + ' complete — saved to your Café!' : 'First full shift complete — great cooking, Chef!';
    }
    f.classList.toggle('on', finaleOn);
  }
  function spawnStarterFoods() {
    ['strawberry', 'chilli', 'egg', 'lemon'].forEach((id, i) => {
      const b = add(id, (TALL ? [-1, -.4, .3, .8] : [-1.6, -.9, .9, 1.5])[i], 2.4 + i * .4);
      last = b;
    });
  }

  /* ---- words: everything happens at once ---- */
  const place = i => { const w = TALL ? 1.05 : 1.75; return (i % 2 ? 1 : -1) * rnd(.35, w) + (TALL ? 0 : .1); };
  function call(id, n = 1, lv = 1, temp = 0, voice = true) {
    if (id === 'smoothie') { word('mix'); return; } n = Math.min(10, n); for (let i = 0; i < n; i++) setTimeout(() => { const b = add(id, place(i + (clock * 7 | 0)), top + .5 + (i % 3) * .5, { lv, temp }); if (b) { last = b; snd.play('flutter', .25, 1.5); } }, i * 110);
    tell(K.phrase(id, lv, temp, n), voice);
  }
  function go(b, m) { b.auto = { m, t: 0 }; } // it jumps into the pot or the ice box by itself
  function word(w) {
    touched = clock; if (guest.mode === 'sleep') { if (w === 'wake' || w === 'hello') guest.wake(); else guest.snore(); return; }
    if (w === 'jump') { guest.hop = 2; guest.say(K.G.jump); foods.forEach(b => impulse(b, rnd(-1, 1), rnd(3, 6))); snd.play('bounce', .5); return; } if (w === 'hello') { guest.hop = 1; guest.say(K.G.hello); return; }
    if (w === 'mix') { mixNow(); return; }
    if (w === 'stop') { let n = 0; foods.forEach(b => { b.auto = null; if (inside(b, M.pot)) { out(b, M.pot); n++; } }); if (n) snd.play('flutter', .5); return; }
    if (w === 'open') { guest.pose('open', 1.6); return; } const b = foods.includes(last) ? last : foods[foods.length - 1]; if (!b) { call(K.LIST[0]); return; } last = b;
    if (w === 'eat') { b.auto = { mouth: 1, t: 0 }; return; }
    if (w === 'more') { call(b.id, 1, b.lv, Math.round(b.temp)); return; } if (w === 'ten') { call(b.id, 10, b.lv > 1 ? 1 : b.lv, Math.round(b.temp)); return; }
    if (w === 'big' || w === 'giant') { b.lv = w === 'giant' ? 3 : Math.min(3, b.lv + 1); snd.play('bounce', .45, .75); impulse(b, 0, 2.2); } else if (w === 'small') { b.lv = Math.max(0, b.lv - 1); snd.play('bounce', .4, 1.7); impulse(b, 0, 1.4); }
    else if (w === 'hot' || w === 'cold') { const m = w === 'hot' ? M.pot : M.ice, v = w === 'hot' ? 1 : -1; if (b.lv > 1) b.near = v; else if (!inside(b, m)) go(b, m); tell(K.phrase(b.id, b.lv, v)); return; }
    tell(name(b));
  }
  function out(b, m) { const p = b.body.translation(); b.body.setLinvel({ x: 0, y: 0, z: 0 }, true); const up = Math.sqrt(2 * 18 * Math.max(.3, m.rim - p.y + .55 + b.r)), T = (up + Math.sqrt(up * up + 36 * Math.max(0, p.y))) / 18, land = m.x > 0 ? m.x - 1.5 : TALL ? -.75 : -.95, side = (land - m.x) / T; impulse(b, side, up); b.auto = null; b.free = clock; }
  function mixNow() { const L = foods.filter(b => inside(b, M.mix)); if (L.length) { spin = 1.5; snd.play('flutter', .7, .7); snd.play('robot', .25, 1.4); return; } const two = foods.filter(b => b.lv < 2 && !b.auto).slice(-2); if (two.length) mixing = { L: two, i: -1, t: clock + 6 }; }
  let mixing = null;
  function mixStep() { // one after the other, like a careful hand; then the blender starts
    const q = mixing; if (!q) return; const b = q.L[q.i]; if (b && foods.includes(b) && (b.auto || !inside(b, M.mix)) && clock < q.b) { if (!b.auto && !b.cooking && clock - (b.free || 0) > .6) go(b, M.mix); return; }
    if (++q.i < q.L.length && clock < q.t) { q.b = clock + 2.6; if (foods.includes(q.L[q.i])) go(q.L[q.i], M.mix); return; } mixing = null; if (foods.some(f => inside(f, M.mix))) mixNow();
  }
  function pour() {
    const L = foods.filter(b => inside(b, M.mix)); if (!L.length) return; const ids = L.map(b => b.id === 'smoothie' ? b.mix.ids : [b.id]).flat(), F = L.map(fact), avg = L.reduce((a, b) => a + b.temp, 0) / L.length, dish = CafeSim.dish(ids.map(i => [i, 1]), ['blend']), any = k => F.some(f => f[k]);
    const mix = { ids, colour: dish.colour, sweet: any('sweet') && !any('spicy'), sour: any('sour') && F.filter(f => f.sour).length * 2 >= F.length, spicy: any('spicy'), drink: true, odd: ids.some(i => ['fish', 'bread', 'egg'].includes(i)) && ids.length > 1 };
    L.forEach(drop); const b = add('smoothie', M.mix.x, M.mix.rim + .3, { lv: L.length > 4 ? 2 : 1, temp: avg, mix, a: 0 }); if (b) { last = b; b.k = .7; out(b, { ...M.mix, rim: M.mix.rim + .5 }); snd.play('bubble', .7); tell(name(b)); }
  }
  function hear(text) { const L = K.parse(text); if (guest.mode === 'sleep') { word(L.some(q => q.k === 'verb') ? 'wake' : ''); return L; } let made = null; L.forEach(q => { if (q.k === 'food') { const old = q.same && [...foods].reverse().find(b => b.id === q.id); if (old) { last = old; } else { call(q.id, q.n, q.size, q.temp, false); made = q; } } else if (q.k === 'many') { const b = last; if (b) call(b.id, q.n, b.lv, Math.round(b.temp), false); } else if (made) setTimeout(() => word(q.w), 260); else word(q.w); }); touched = clock; return L; }

  /* ---- the guest ---- */
  const guest = {
    who: 'sparktail', x: 0, h: 3.2, px: 0, fat: 0, hop: 0, now: 'hungry', until: 0, mode: 'play', eaten: 0, wish: null, step: 0, thirsty: false, busy: 0, queue: [], fire: 0, dir: 1, talking: 0, spoke: 0, tilt: 0, warned: 0,
    y: 0, vy: 0, crouch: 0, air: 0, power: 1, away: 0, refuse: 0, okd: null, hint: null, wind: 0, eye: null,
    mouth() { if (!pup) return { x: this.px - .04 * this.h, y: this.h * .63 + this.y }; const m = pup.mouth(), k = this.h * 1.12 / 640; return { x: this.px + m[0] * k, y: m[1] * k + this.y }; }, lift() { return this.y; },
    pose(p, t = 1.4) { this.now = p; this.until = clock + t; },
    async say(t, then) { const me = ++this.talking * 1; this.line = me; const b = $('bub'), bt = b.querySelector('.btxt') || b; bt.textContent = t; b.classList.toggle('has-wish', !!(this.wish || this.ten)); b.classList.add('on'); this.spoke = clock; clearTimeout(this.bt); await snd.read(t); if (this.line !== me) return; this.talking = 0; this.bt = setTimeout(() => { if ((this.wish || this.ten) && this.mode === 'play' && !this.thirsty) { bt.textContent = this.want(); b.classList.add('has-wish'); } else { b.classList.remove('on'); b.classList.remove('has-wish'); } }, 900); if (then) then(); },
    want() { return this.ten ? K.wantTen(this.ten) : this.wish ? K.want(this.wish) : K.G.hello; },
    next() { // after a while of free tasting: wishes, and in the end ten of something
      this.wish = null; this.ten = null; this.step++; if (this.step > 3) { this.ten = K.TEN[(clock | 0) % K.TEN.length]; lastTenCount = -1; renderShift(true); this.pose('hungry', 3); this.say(this.want()); return; }
      const L = K.WISH, w = this.visits ? L[Math.random() * L.length | 0] : L[this.step - 1]; this.wish = this.lastWish === w ? L[(L.indexOf(w) + 1) % L.length] : w; this.lastWish = this.wish; renderShift(); this.pose('hungry', 3); this.say(this.want());
    },
    can() { return this.mode === 'play' && clock > this.busy; },
    eat(b, quiet) {
      const m = this.mouth(), p = b.body.translation(); if (b.lv === 3 && !quiet) { this.busy = clock + 1.2; this.pose('yuck', 1.6); this.tilt = .2; impulse(b, (p.x > this.px ? 1 : -1) * 4, 3); snd.play('bounce', .7, .6); this.say(K.G.giant); return; }
      gulps.push({ b: { ...b }, x: p.x, y: p.y, t: 0 }); const f = { ...fact(b) }, B = { id: b.id, lv: b.lv, hot: has(b, 'hot'), cold: has(b, 'cold'), burnt: b.burnt > .6, mix: b.mix, f, name: name(b), ref: b }; drop(b); this.eaten++; this.fat = Math.min(1.25, this.fat + (quiet ? .1 : [.03, .07, .22][B.lv] || .1)); snd.play(f.drink ? 'bubble' : 'crunch', .5, quiet ? 1 + this.fat * .5 : 1); if (pup) { pup.s.hx.v += clamp(p.x - m.x, -1, 1) * 220; pup.s.hy.v += 130; pup.swallow(); if (B.lv > 1) pup.kick(-1.6); } if (quiet) return;
      this.busy = clock + (f.drink ? .7 : 1.05); this.pose('chew', 5); setTimeout(() => { if (pup) pup.swallow(); this.feel(B); remember(); }, f.drink ? 650 : 1000);
    },
    feel(B) {
      const f = B.f, G = K.G, all = !this.wish || this.wish.every(w => w === 'hot' ? B.hot : w === 'cold' ? B.cold : w === 'big' ? B.lv >= 2 : w === 'small' ? B.lv === 0 : f[w]);
      if (B.burnt) { this.pose('yuck', 2.6); for (let i = 0; i < 6; i++) puff('x_smoke', this.mouth().x, this.mouth().y, { vx: rnd(-.5, .5) }); this.say(G.burnt); return; }
      const mem = cafe().mem; if (f.raw) { mem.egg = 'raw'; this.pose('yuck', 2.4); this.say(G.raw); return; } if (f.odd) { this.pose('yuck', 2.6); this.tilt = -.15; this.say(G.odd); return; }
      if (f.spicy && !(this.wish && all)) { if (B.id === 'chilli') mem.chilli = 'bad'; this.thirsty = true; this.fire = 2.4; this.dir = last && last.body && foods.includes(last) && last.body.translation().x < 0 ? -1 : 1; this.pose('hot', 60); snd.play('crackle', .9, .9); this.say(G.spicy); return; }
      if (this.thirsty) { if (f.drink || B.cold) { this.thirsty = false; this.fire = 0; this.pose('love', 2.4); for (let i = 0; i < 8; i++) puff('x_steam', this.mouth().x + rnd(-.4, .4), this.mouth().y); this.say(G.better, () => this.after(B)); } else { this.pose('hot', 60); this.fire = 1; this.say(G.spicy); } return; }
      if (this.wish && all) { this.pose('love', 3.4); this.hop = 3; snd.play('clap', .7); this.keep(B.name); const nm = B.name[0].toUpperCase() + B.name.slice(1); shiftDishes.push(nm); const slotIdx = Math.min(2, shiftStars); shiftStars = Math.min(3, shiftStars + 1); flyStarTo(slotIdx); if (!B.mix && !mem.fav) mem.fav = B.id; this.say(G.love, () => { this.busy = clock + .3; setTimeout(() => this.mode === 'play' && this.next(), 700); }); return; }
      const miss = this.wish && this.wish.find(w => !(w === 'hot' ? B.hot : w === 'cold' ? B.cold : w === 'big' ? B.lv >= 2 : w === 'small' ? B.lv === 0 : f[w])), show = B.hot ? 'hot' : B.cold ? 'cold' : B.lv >= 2 ? 'big' : B.lv === 0 ? 'small' : f.sour ? 'sour' : f.sweet ? 'sweet' : f.crunchy ? 'crunchy' : f.drink ? 'drink' : B.id;
      this.pose({ hot: 'hot', cold: 'cold', sour: 'sour', small: 'hungry' }[show] || 'love', 2.3); if (show === 'hot') for (let i = 0; i < 5; i++) puff('x_steam', this.mouth().x, this.mouth().y, { vx: rnd(-.6, .6) }); if (show === 'cold') snd.play('bell_sleepy', .4, 1.6); if (show === 'sweet' || show === 'big') this.hop = 1;
      this.say(G[show] || G.next, () => miss ? this.say(G['no_' + miss]) : this.after(B));
    },
    after() { renderShift(); if (!this.wish && !this.ten && this.eaten >= 3 && this.mode === 'play') this.next(); },
    keep(n) { const P = LivingThings.me(), C = cafe(); C.menu = Array.isArray(C.menu) ? C.menu : []; const nm = n[0].toUpperCase() + n.slice(1), low = nm.toLowerCase(); if (!C.menu.some(m => String(m.name || '').toLowerCase() === low)) C.menu.unshift({ name: nm, items: [], steps: [], colour: '#f4b860', who: this.who, stars: 1 }); C.menu.length = Math.min(12, C.menu.length); P.dirty = 1; LivingThings.save(); },
    async feast() { // ten of them: one long, wonderful meal
      const targetId = this.ten; this.mode = 'feast'; renderShift(true); this.pose('open', 9); this.say(K.G.ten); await wait(1300); const L = foods.filter(b => b.id === targetId).slice(0, 12); L.forEach((b, i) => setTimeout(() => { if (foods.includes(b)) b.auto = { mouth: 1, t: 0, quiet: 1 }; }, i * 170)); await wait(L.length * 170 + 1500); L.forEach(b => foods.includes(b) && this.eat(b, true)); this.fat = 1.25; this.pose('full', 60); await wait(1300); this.wind = 1; snd.play('bubble', .6, .6); await wait(650); this.wind = 0; this.burp(); await wait(1900);
      if (targetId) shiftDishes.push('Ten ' + (K.phrase(targetId, 1, 0, 10).replace(/^ten\s+/i, '')));
      const finishSleep = () => {
        if (this.mode === 'sleep') return;
        this.mode = 'sleep'; this.pose('sleep', 1e9); this.visits = 1;
        const C = cafe(); C.visits = (C.visits || 0) + 1; remember();
        renderShift(); dock(); showFinale(true);
      };
      this.say(K.G.full, finishSleep);
      setTimeout(finishSleep, 4200);
    },
    burp() { shake = 1; this.fat = .8; if (pup) { pup.kick(3.4); pup.s.hy.v -= 500; pup.s.pitch.v += 7; } snd.play('drum', 1, .5); snd.play('bubble', 1, .45); const m = this.mouth(); foods.forEach(b => { const p = b.body.translation(), dx = p.x - m.x, d = Math.max(.6, Math.hypot(dx, p.y - m.y)); impulse(b, Math.sign(dx || 1) * 9 / d, rnd(4, 8) / Math.sqrt(d)); b.body.setAngvel({ x: 0, y: 0, z: rnd(-9, 9) }, true); }); for (let i = 0; i < 6; i++) puff('x_steam', m.x, m.y, { vx: rnd(-1.4, 1.4), s: .7 }); this.say(K.G.burp); },
    snore() { this.hop = .4; snd.play('bell_sleepy', .4, .7); },
    wake() {
      showFinale(false);
      // Full replay cleanup: clear leftover counter/pot/icebox/blender physics items
      mixing = null; spin = 0; life.b = false; pings = []; held.clear(); last = null;
      [...foods].forEach(drop);
      shiftStars = 0; shiftDishes = []; lastTenCount = -1;
      this.mode = 'play'; this.fat = 0; this.eaten = 0; this.step = 0; this.wish = this.ten = null; this.thirsty = false; this.fire = 0;
      this.hop = 2; this.pose('love', 2); snd.play('bell', .5);
      spawnStarterFoods(); remember(); renderShift(); dock(); this.say(K.G.wake);
    },
    step1(dt) {
      this.jump(dt); this.tilt *= Math.exp(-dt * 2.5); if (this.fat > .0 && this.mode === 'play' && !this.ten) this.fat = Math.max(0, this.fat - dt * .004); const m = this.mouth(); let near = null, nd = 9;
      for (const h of held.values()) { const p = h.b.body.translation(), d = Math.hypot(p.x - m.x, p.y - m.y) - h.b.r * .5; if (d < nd) { nd = d; near = h.b; } }
      const to = near && nd < 2.2 && this.mode === 'play' ? clamp((near.body.translation().x - this.x) * .35, -.42, .42) * (this.away ? -.8 : 1) : 0; this.px += (this.x + to - this.px) * Math.min(1, dt * 7);
      const no = near && nd < 1.7 && this.can() && this.minds(near); this.away = no; if (no) { this.refuse += dt; if (this.told !== near) { this.told = near; this.refuse = 0; this.pose('hungry', 1); if (pup) pup.twitch(); this.say(near.id === 'egg' ? K.G.cooked : K.G.again); } else if (this.refuse > 2.6) { this.okd = near; this.away = 0; this.say(K.G.bite); } }
      if (!no && this.can() && near && nd < 1.5 && this.now !== 'open') this.pose('open', .4); else if (this.now === 'open' && near && nd < 1.5) this.until = clock + .3;
      if (clock > this.until && this.now !== 'hungry') this.now = this.thirsty ? 'hot' : 'hungry';
      if (this.can()) for (const b of foods) { const p = b.body.translation(), v = b.body.linvel(), d = Math.hypot(p.x - m.x, p.y - m.y), h = [...held.values()].some(q => q.b === b), fast = clock - (b.thrown || -9) < 2 && Math.hypot(v.x, v.y) > 2; if (!b.auto && !b.cooking && clock - b.born > .8 && !this.minds(b) && d < (h ? .36 + b.r * .55 : fast ? .5 : 0)) { this.eat(b); break; } }
      if (this.ten && this.mode === 'play' && foods.filter(b => b.id === this.ten && clock - b.born > 1).length >= 10) this.feast();
      if (this.fire > 0) { this.fire -= dt; if (Math.random() < dt * 38) puff('x_flame', m.x + this.dir * .2, m.y, { vx: this.dir * rnd(2.6, 4.4), vy: rnd(-2.4, -.6), s: .45, g: 1.1, l: .75, al: .95, rot: -this.dir * 1.2 }); foods.forEach(b => { const p = b.body.translation(), dx = (p.x - m.x) * this.dir; if (dx > 0 && dx < 3.2 && p.y < m.y + .3) { b.temp = Math.min(1, b.temp + dt * 1.1); b.cook += dt * 3; if (b.temp > .7) b.done = true; } }); }
      if (this.mode === 'play' && !this.talking && clock - Math.max(touched, this.spoke) > 11) { this.pose('hungry', 3); this.hop = .8; const q = foods[Math.random() * foods.length | 0]; if (this.wish || this.ten) this.say(this.want()); else if (q) { this.eye = { b: q, t: clock + 2.5 }; this.say(K.G.please); } }
      this.live(dt, near, nd);
    },
    minds(b) { const m = cafe().mem; return b !== this.okd && !this.thirsty && !(this.wish && this.wish.includes('hot') && b.id !== 'egg') && (b.id === 'chilli' && m.chilli === 'bad' || b.id === 'egg' && m.egg === 'raw' && !b.done); }, // he remembers what hurt
    jump(dt) { // bend first, then fly, then land with weight: the table feels it
      if (this.air) { this.vy -= dt * 20; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.air = 0; if (pup) pup.kick(-3 * this.power); snd.play('thud', .3 * this.power, 1.2); shake = Math.max(shake, .12 * this.power); foods.forEach(b => { const p = b.body.translation(); if (p.y < 1 && Math.abs(p.x - this.px) < 2.4) impulse(b, rnd(-.2, .2), rnd(.8, 1.5) * this.power); }); } }
      else if (this.crouch > 0) { this.crouch -= dt; if (this.crouch <= 0) { this.power = Math.min(1, this.hop); this.hop = Math.max(0, this.hop - 1); this.vy = 4.5 * Math.sqrt(this.power); this.air = 1; if (pup) pup.kick(2.4); } } else if (this.hop > .05) this.crouch = .15;
    },
    live(dt, near, nd) { // where he looks and what his body does
      if (!pup) return; if (near && !foods.includes(near)) { near = null; nd = 9; } const m = this.mouth(), at = (x, y) => [clamp((x - m.x) / 2, -1, 1), clamp((m.y + .3 - y) / 2, -1, 1)], tr = b => { const p = b.body.translation(); return at(p.x, p.y); }; let look = null, reach = null, hands = null; this.hint = null;
      const fall = foods.find(b => clock - b.born < 1.1 && b.body.translation().y > .8), hold = near || (held.size ? [...held.values()][0].b : null), w = this.wish && this.mode === 'play' && !this.talking && clock - this.spoke > 3.2 && (this.wish.includes('hot') ? M.pot : this.wish.includes('cold') ? M.ice : null);
      if (this.wind) look = [0, -1]; else if (this.fire > 0) look = [this.dir, .5]; else if (hold) { look = tr(hold); if (nd < 1.6 && !this.away) { const p = hold.body.translation(); reach = look; const k = this.h * 1.12 / 640; hands = [(p.x - this.px) / k + 225, 640 - (p.y - this.y) / k]; } } else if (fall) look = tr(fall); else if (this.eye && clock < this.eye.t && foods.includes(this.eye.b)) { look = tr(this.eye.b); const p = this.eye.b.body.translation(), k = this.h * 1.12 / 640; hands = [(p.x - this.px) / k + 225, 640 - p.y / k]; } else if (this.talking) look = [0, .12]; else if (w && !foods.some(b => inside(b, w)) && (clock - this.spoke) % 4.5 > 1.6) { this.hint = w; look = at(w.x, w.y + 1); }
      const F = hold && hold.id === cafe().mem.fav && !this.away; if (F && this.told !== hold && nd < 3 && this.can() && !this.wish && !this.ten && !this.talking && clock - (this.sung || -99) > 40) { this.sung = clock; this.told = hold; this.say(K.fav(hold.id)); }
      const v = snd.mouth(), talk = !this.talking ? 0 : v >= 0 ? v : Math.max(0, Math.sin(clock * 19) * .5 + Math.sin(clock * 7.3) * .45), n = this.now === 'sleep' ? 'full' : this.now === 'yuck' ? 'sour' : this.now, vx = (this.px - (this.ox ?? this.px)) / Math.max(dt, .001); this.ox = this.px;
      pup.step(dt, { pose: n, look, reach, hands, talk, chew: this.now === 'chew', asleep: this.mode === 'sleep', away: this.away && look, squint: this.now === 'yuck' ? .25 : 0, crouch: this.crouch > 0 || this.wind, cold: this.now === 'cold', fire: this.fire > 0 || life.b, happy: this.now === 'love' || F, perk: F || !!near, sad: this.away || this.now === 'yuck', fat: this.wind ? .75 : n === 'full' ? Math.max(0, this.fat - .8) : this.fat * .8, vx: clamp(vx, -4, 4), vy: this.air ? this.vy : 0, tilt: this.tilt });
    },
    draw() {
      if (pup) { const k = this.h * 1.12 / 640, d = Math.min(2, devicePixelRatio || 1), v = pup.render(k * S * d); if (v) { // his own layer behind the kitchen: nothing is copied, so it stays fast
        const [w, h, pad] = pup.size, sk = this.now === 'cold' || this.now === 'hot' ? Math.sin(clock * 46) * .018 : 0, q = v.style, W = Math.round(w * k * S) + 'px', Hh = Math.round(h * k * S) + 'px'; if (q.width !== W || q.height !== Hh) { q.width = W; q.height = Hh; } q.transform = `translate3d(${(X(this.px + sk - w * k / 2) + (shake > 0 ? Math.sin(clock * 60) * 9 * shake : 0)).toFixed(1)}px,${(Y(this.y - .1 - pad * k + h * k) + (shake > 0 ? Math.cos(clock * 47) * 6 * shake : 0)).toFixed(1)}px,0)`; return; } }
      const g = IMG['g_' + this.now] || IMG[{ sleep: 'g_full', yuck: 'g_sour' }[this.now]], im = g || IMG['m' + POSE[this.now]] || IMG.m; if (!im) return; const own = !!g, br = Math.sin(clock * 2.4) * .014, f = this.now === 'full' || this.now === 'sleep' ? Math.max(0, this.fat - .8) : this.fat, cold = this.now === 'cold' || this.now === 'hot' ? Math.sin(clock * 46) * .02 : 0, h = this.h * (own ? 1.12 : 1.45), chew = this.now === 'chew' ? Math.sin(clock * 17) * .025 : 0;
      c.save(); c.translate(X(this.px + cold), Y(this.lift() - (own ? .1 : .5))); c.rotate(this.tilt + (this.px - this.x) * .12); c.scale(1 + f * .3 - br + chew, 1 + br - chew + f * .03); const w = h * im.width / im.height; c.drawImage(im, -w * S / 2, -h * S, w * S, h * S); c.restore();
    }
  };

  /* ---- hands (more than one finger) ---- */
  const pt = e => ({ x: clamp(ux(e.clientX), -half + .15, half - .15), y: clamp(uy(e.clientY), .12, top - .1) });
  addEventListener('pointerdown', e => {
    if (e.target !== $('c')) return; const first = !touched; touched = clock || .01; if (first && !guest.eaten) guest.say(cafe().visits || Object.keys(cafe().mem).length ? K.G.back : K.G.hello); const p = { x: ux(e.clientX), y: uy(e.clientY) }; let best = null, bd = 30 / S; for (const b of foods) { const q = b.body.translation(), d = Math.hypot(p.x - q.x, p.y - q.y) - b.r * .8; if (d < bd) { bd = d; best = b; } }
    if (best) { const q = best.body.translation(); best.auto = null; last = best; held.set(e.pointerId, { b: best, ox: clamp(p.x - q.x, -best.r * .5, best.r * .5), oy: clamp(p.y - q.y, -best.r * .5, best.r * .5), to: pt(e), a: angle(best) }); best.body.wakeUp(); snd.play('paper', .25); return; }
    if (Math.abs(p.x - M.mix.x) < 1 && p.y > M.mix.y - .1 && p.y < M.mix.rim + .2) { mixNow(); return; }
    if (Math.abs(p.x - guest.px) < 1.1 && p.y < guest.h) { if (guest.mode === 'sleep') guest.wake(); else if (guest.can() && !guest.talking) { guest.hop = 1.5; guest.pose('love', 1.4); guest.say(K.G.tickle); } }
  });
  addEventListener('pointermove', e => { const h = held.get(e.pointerId); if (h) { h.to = pt(e); touched = clock; } });
  const up = e => { const h = held.get(e.pointerId); if (h) { held.delete(e.pointerId); h.b.free = h.b.thrown = clock; const v = h.b.body.linvel(), s = Math.hypot(v.x, v.y); if (s > 11) h.b.body.setLinvel({ x: v.x * 11 / s, y: v.y * 11 / s, z: 0 }, true); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const angle = b => { const q = b.body.rotation(); return 2 * Math.atan2(q.z, q.w); };

  /* ---- one small step of the real world ---- */
  function step() {
    for (const h of held.values()) { const b = h.b, p = b.body.translation(), v = b.body.linvel(), m = b.body.mass(), heavy = SIZE[b.lv] > 1.5 ? 1 / Math.sqrt(SIZE[b.lv]) : 1, k = 420 * heavy; let ax = k * (h.to.x - h.ox - p.x) - 34 * v.x, ay = k * (h.to.y - h.oy - p.y) - 34 * v.y + 18; const a = Math.hypot(ax, ay), mx = 170 * heavy; if (a > mx) { ax *= mx / a; ay *= mx / a; } b.body.applyImpulse({ x: ax * m * DT, y: ay * m * DT, z: 0 }, true); const w = b.body.angvel().z; b.body.setAngvel({ x: 0, y: 0, z: w * .97 - clamp(ax, -60, 60) * .0045 - Math.sin(angle(b)) * .16 }, true); }
    for (const b of foods) if (b.auto) { const g = b.auto, p = b.body.translation(), v = b.body.linvel(), m = b.body.mass(), M1 = g.mouth ? guest.mouth() : null; g.t += DT; let tx, ty; if (M1) { tx = M1.x; ty = M1.y; if (Math.hypot(tx - p.x, ty - p.y) < .4 + b.r * .4 && (g.quiet || guest.can())) { b.eatMe = g.quiet ? 2 : 1; continue; } if (g.quiet && guest.now !== 'open') guest.pose('open', 1); } else { tx = g.m.x; ty = g.m.rim + b.r + .25; if (p.y < ty - .35 && Math.abs(p.x - tx) > .2) tx = Math.abs(p.x) > 1.2 && Math.abs(p.x - tx) < 1.4 ? tx - Math.sign(tx) * 1.35 : p.x; if (Math.abs(p.x - g.m.x) < .12 && p.y > ty - .35) { b.body.setLinvel({ x: 0, y: 0, z: 0 }, true); b.auto = null; b.cooking = g.m === M.mix ? null : g.m; b.free = clock; continue; } } if (g.t > 4) { b.auto = null; continue; }
      b.body.applyImpulse({ x: clamp((tx - p.x) * 60 - v.x * 13, -70, 70) * m * DT, y: (clamp((ty - p.y) * 60 - v.y * 13, -50, 70) + 18) * m * DT, z: 0 }, true); }
    if (spin > 0) for (const b of foods) if (inside(b, M.mix)) { const v = b.body.linvel(), p = b.body.translation(); b.body.setLinvel({ x: clamp(v.x + Math.sin(clock * 31 + b.born) * .9, -4, 4), y: p.y > M.mix.y + M.mix.f + M.mix.h * .55 ? Math.min(v.y, -1) : Math.min(v.y + rnd(0, .5), 3), z: 0 }, true); }
    world.timestep = DT; world.step();
  }
  function life(dt) {
    mixStep(); if (spin > 0) { spin -= dt; if (spin <= 0) pour(); }
    let burning = false;
    for (const b of [...foods]) {
      if (b.eatMe) { const q = b.eatMe; b.eatMe = 0; guest.eat(b, q === 2); continue; } const p = b.body.translation(), v = b.body.linvel(), sp = Math.hypot(v.x, v.y); if (p.y < -2 || Math.abs(p.x) > half + 2 || p.y > top + 9) { b.body.setTranslation({ x: 0, y: top, z: 0 }, true); b.body.setLinvel({ x: 0, y: 0, z: 0 }, true); }
      const box = b.lv < 2 && [M.mix, M.ice].find(m => inside(b, m)), k = SIZE[b.lv] * (box ? Math.min(1, box.w * .8 / (b.r * 2 / b.k)) : 1); if (Math.abs(b.k - k) > .01) { b.k += (k - b.k) * Math.min(1, dt * 9); if (Math.abs(b.k - k) < .012) b.k = k; shape(b); b.body.wakeUp(); }
      if (b.v - sp > 2.2 && clock - b.hit > .14) { b.hit = clock; const hard = b.v - sp, pot = inside(b, M.pot); snd.play(pot ? 'bell' : b.lv > 1 ? 'thud' : 'wood', Math.min(.5, hard * (pot ? .03 : .06)), pot ? .55 : b.lv > 1 ? 1.1 : { milk: 1.7, water: 1.7, egg: 1.5, banana: .85, fish: .7 }[b.id] || 1.15); if (b.lv === 3 && hard > 3.5) { shake = Math.max(shake, .4); foods.forEach(f => { if (f !== b && f.body.translation().y < 1.2) impulse(f, rnd(-.6, .6), rnd(1.4, 2.8)); }); if (pup) { pup.kick(2.6); pup.blinkNow(); pup.twitch(); } } } b.v = sp;
      const hot = inside(b, M.pot), ice = inside(b, M.ice);
      if (hot) {
        b.temp = Math.min(1, b.temp + dt * .55); b.cook += dt;
        if (b.temp > .7) b.done = true;
        if (b.temp >= .72 && !b.hotPing) {
          b.hotPing = 1; b.coldPing = 0;
          snd.play('note', .55, 1.45);
          for (let k = 0; k < 5; k++) puff('glow', M.pot.x + rnd(-.45, .45), M.pot.rim + rnd(-.1, .2), { vx: rnd(-.4, .4), vy: rnd(.6, 1.2), s: .32, g: .2, l: .8, al: .85 });
          ping(b.id === 'egg' ? 'Cooked!' : 'Hot!', M.pot.x, M.pot.rim + .35, 'hot');
        }
        if (Math.random() < dt * 2.4) snd.play('bubble', .16, rnd(.8, 1.5));
        if (b.cook > 7) { burning = true; b.burnt = Math.min(1, b.burnt + dt * .28); if (Math.random() < dt * 7) puff('x_smoke', p.x, M.pot.rim); }
      } else if (ice) {
        b.temp = Math.max(-1, b.temp - dt * .75);
        if (b.temp <= -.72 && !b.coldPing) {
          b.coldPing = 1; b.hotPing = 0;
          snd.play('note', .5, 1.85);
          for (let k = 0; k < 5; k++) puff('glow', M.ice.x + rnd(-.4, .4), M.ice.rim + rnd(-.1, .2), { vx: rnd(-.35, .35), vy: rnd(.5, 1.0), s: .3, g: .2, l: .8, al: .8 });
          ping('Cold!', M.ice.x, M.ice.rim + .35, 'cold');
        }
      } else if (b.near) { b.temp += clamp(b.near - b.temp, -dt * 1.3, dt * 1.3); if (Math.abs(b.temp - b.near) < .02) b.near = 0; if (b.temp > .7) b.done = true; } else { b.temp *= Math.exp(-dt * .008); if (Math.abs(b.temp) < .3) { b.hotPing = 0; b.coldPing = 0; } }
      if (b.cooking) { if (b.cooking === M.pot ? b.temp > .92 : b.temp < -.92) { const m = b.cooking; b.cooking = null; if (inside(b, m)) out(b, m); } else if (!inside(b, b.cooking) && clock - (b.free || 0) > 2 && sp < .5) b.cooking = null; }
      if (b.temp > .45 && Math.random() < dt * 1.6) puff('x_steam', p.x + rnd(-.1, .1), p.y + b.r * .6, { al: .34, s: .28 });
    }
    if (guest.ten && guest.mode === 'play') { const tc = countTen(); if (tc !== lastTenCount) { const up = tc > lastTenCount && lastTenCount >= 0; lastTenCount = tc; renderShift(up); } }
    if (burning && clock - guest.warned > 9 && guest.mode === 'play' && !guest.talking) { guest.warned = clock; guest.pose('yuck', 1.6); guest.say(K.G.burning); } if (burning !== life.b) { life.b = burning; const h = $('dock').querySelector('[data-w=hot],[data-w=stop]'); if (h) { h.dataset.w = burning ? 'stop' : 'hot'; h.textContent = burning ? 'stop!' : 'hot'; h.classList.toggle('gold', burning); } }
    for (const q of puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; } puffs = puffs.filter(q => q.t < q.l); for (const pg of pings) pg.t += dt; pings = pings.filter(pg => pg.t < pg.l); gulps.forEach(q => { q.t += dt * 4.6; }); gulps = gulps.filter(q => q.t < 1); shake = Math.max(0, shake - dt * 1.7); guest.step1(dt);
  }

  /* ---- painting ---- */
  function coloured(b) { // the painted food, a little blue when it is cold, warm when hot, black when burnt
    const n = b.id === 'smoothie' ? 'cup' + b.mix.colour : 'f_' + b.id, st = b.burnt > .3 ? 'b' + Math.round(b.burnt * 3) : b.temp < -.2 ? 'c' + Math.round(-b.temp * 3) : b.temp > .3 ? 'h' + Math.round(b.temp * 2) : '', key = n + st; if (tint[key]) return tint[key]; let im = IMG['f_' + b.id];
    if (b.id === 'smoothie') { const a = IMG.k_cup, f = IMG.k_cup_front; if (!a || !f) return null; im = document.createElement('canvas'); im.width = a.width; im.height = a.height; const g = im.getContext('2d'); g.drawImage(a, 0, 0); g.fillStyle = b.mix.colour; g.beginPath(); g.ellipse(a.width * .375, a.height * .185, a.width * .315, a.height * .12, 0, 0, 7); g.fill(); g.drawImage(f, 0, 0); }
    if (!im) return null; if (!st) return b.id === 'smoothie' ? tint[key] = im : im; const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const g = o.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; const v = +st[1]; g.globalAlpha = st[0] === 'b' ? .26 * v : st[0] === 'c' ? .17 * v : .11 * v; g.fillStyle = st[0] === 'b' ? '#1d120b' : st[0] === 'c' ? '#a5dcff' : '#ff6a1f'; g.fillRect(0, 0, o.width, o.height); return tint[key] = o;
  }
  function food(b, x, y, a, k) { const im = coloured(b); if (!im) return; const h = SHAPE[b.id][0] * k * S, w = h * im.width / im.height; c.save(); c.translate(X(x), Y(y)); c.rotate(-a); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
  function machine(m, front) { const im = IMG[m.pic + (front ? '_front' : '')]; if (!im) return; const h = m.H, w = h * im.width / im.height; if (!front && guest.hint === m && IMG.glow) { const i = IMG.glow, g = (2.6 + Math.sin(clock * 4) * .2) * S; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 + Math.sin(clock * 4) * .15; c.drawImage(i, 0, 0, i.width / 2, i.height / 2, X(m.x) - g / 2, Y(m.y + h * .5) - g / 2, g, g); c.restore(); } const j = m === M.mix && spin > 0 ? Math.sin(clock * 70) * .025 : 0; c.drawImage(im, X(m.x + (.5 - m.ox) * w - w / 2 + j), Y(m.y + h - .08), w * S, h * S); }
  let woodPat = null; const shadowPic = () => { if (shadowPic.c || !IMG.glow) return shadowPic.c; const n = 128, o = shadowPic.c = document.createElement('canvas'); o.width = o.height = n; const g = o.getContext('2d'), i = IMG.glow; g.drawImage(i, 0, 0, i.width / 2, i.height / 2, 0, 0, n, n); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c0f08'; g.fillRect(0, 0, n, n); return o; };
  function draw() {
    c.clearRect(0, 0, vw, vh); c.save(); if (shake > 0) c.translate(Math.sin(clock * 60) * 9 * shake, Math.cos(clock * 47) * 6 * shake); guest.draw();
    const y0 = Y(.16), w = IMG.wood; if (w) { woodPat = woodPat || c.createPattern(w, 'repeat'); c.save(); c.translate(0, y0); c.scale(.55, .3); c.fillStyle = woodPat; c.fillRect(-40, 0, vw / .55 + 80, .5 * S / .3); c.restore(); c.save(); c.translate(0, Y(-.34)); c.scale(.6, .6); c.fillStyle = woodPat; c.fillRect(-40, 0, vw / .6 + 80, (vh + 40) / .6); c.restore(); } else { c.fillStyle = '#a87246'; c.fillRect(-20, y0, vw + 40, vh); }
    c.fillStyle = 'rgba(58,28,10,.38)'; c.fillRect(-20, Y(-.34), vw + 40, vh); c.fillStyle = 'rgba(40,18,6,.4)'; c.fillRect(-20, Y(-.34), vw + 40, .05 * S); if (shelf && w) { c.save(); c.translate(X(shelf[0]), Y(shelf[2])); c.scale(.5, .5); c.fillStyle = woodPat; c.fillRect(0, 0, (shelf[1] - shelf[0]) * S / .5, .15 * S / .5); c.restore(); }
    const sh = shadowPic(); if (sh) { for (const m of Object.values(M)) if (!m.y) { c.globalAlpha = .55; c.drawImage(sh, X(m.x - m.w), Y(.14), m.w * 2 * S, .3 * S); } for (const b of foods) { const p = b.body.translation(), u = clamp(1 - (p.y - b.r) / 3, 0, 1); if (Object.values(M).some(m => inside(b, m))) continue; c.globalAlpha = .6 * u; const q = b.r * (2.2 - u * .3); c.drawImage(sh, X(p.x - q / 2), Y(.1), q * S, .22 * S); } c.globalAlpha = 1; }
    for (const m of Object.values(M)) machine(m); const H = new Set([...held.values()].map(h => h.b)), out = [];
    for (const b of foods) { const p = b.body.translation(), im = Object.values(M).some(m => inside(b, m)); if (im) { if ((b.temp >= .72 || b.temp <= -.72) && IMG.glow) { const g = b.r * 3.1 * S; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .18 * Math.sin(clock * 6); c.drawImage(IMG.glow, 0, 0, IMG.glow.width / 2, IMG.glow.height / 2, X(p.x) - g / 2, Y(p.y) - g / 2, g, g); c.restore(); } food(b, p.x, p.y, angle(b), b.k); } else out.push([b, p]); } for (const m of Object.values(M)) machine(m, true); out.sort((a, b) => H.has(a[0]) - H.has(b[0])).forEach(([b, p]) => food(b, p.x, p.y, angle(b), b.k));
    for (const g of gulps) { const m = guest.mouth(), u = g.t * g.t; food(g.b, g.x + (m.x - g.x) * u, g.y + (m.y - g.y) * u, g.t * 2, g.b.k * (1 - u * .85)); }
    for (const q of puffs) { const im = IMG[q.n]; if (!im) continue; const u = q.t / q.l, s = q.s * (1 + u * q.g * 1.6) * S; c.save(); c.globalAlpha = q.al * Math.min(1, u * 6) * (1 - u); c.translate(X(q.x), Y(q.y)); if (q.rot) c.rotate(q.rot); c.drawImage(im, -s / 2, -s * im.height / im.width / 2, s, s * im.height / im.width); c.restore(); }
    for (const pg of pings) {
      const u = pg.t / pg.l, rise = (1 - Math.pow(1 - Math.min(1, u * 2.2), 3)) * 28, al = u > .7 ? 1 - (u - .7) / .3 : Math.min(1, u * 8);
      const px = X(pg.x), py = Y(pg.y) - rise, hot = pg.kind === 'hot';
      c.save(); c.globalAlpha = al; c.font = '900 ' + Math.round(clamp(S * .24, 15, 24)) + 'px Nunito,sans-serif';
      const tw = c.measureText(pg.label).width + 26, th = clamp(S * .42, 30, 40);
      c.fillStyle = hot ? '#fff3d6' : '#e4f6ff'; c.strokeStyle = hot ? '#e58a1f' : '#2b8cc4'; c.lineWidth = 3;
      c.beginPath(); c.roundRect(px - tw / 2, py - th / 2, tw, th, th / 2); c.fill(); c.stroke();
      c.fillStyle = hot ? '#9a4308' : '#10547e'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(pg.label, px, py + 1); c.restore();
    }
    c.restore();
    const b = $('bub'); if (b.classList.contains('on')) {
      const hw = b.offsetWidth / 2 + 10, m = guest, side = !TALL; b.classList.toggle('side', side);
      const shEl = $('shift'), minTop = (shEl ? shEl.getBoundingClientRect().bottom : 58) + b.offsetHeight + 10;
      if (side) {
        b.style.left = clamp(X(m.px + m.h * .38) + hw, hw, vw - hw - 96) + 'px';
        b.style.top = Math.max(minTop, Y(m.h * .82 + m.lift())) + 'px';
      } else {
        const clearMix = Y(M.mix.y + M.mix.H) - 10;
        b.style.left = clamp(X(m.px), hw, vw - hw) + 'px';
        b.style.top = Math.max(minTop, Math.min(Y(m.h * 1.05 + m.lift()), clearMix)) + 'px';
      }
    }
  }

  /* ---- the words under the kitchen ---- */
  const FXW = ['big', 'small', 'hot', 'cold', 'ten', 'mix'];
  function dock() {
    const d = $('dock'); d.style.minHeight = d.offsetHeight > 90 ? d.offsetHeight + 'px' : ''; d.replaceChildren(); const row = cl => { const r = document.createElement('div'); r.className = cl; d.append(r); return r; }, btn = (r, t, cl, f) => { const b = document.createElement('button'); b.className = cl; b.textContent = t; b.onclick = () => f(b); r.append(b); return b; };
    if (guest.mode === 'sleep') { btn(row('words'), 'Wake up!', 'w gold wide', () => word('wake')); layoutSoon(); return; }
    const a = row('foods'); K.LIST.forEach(id => { const b = btn(a, id, 'f', () => { touched = clock; if (guest.mode === 'play') call(id); }); b.style.setProperty('--p', `url(cafe/f_${id}.webp)`); }); const r = row('words'); FXW.forEach(w => { btn(r, w, 'w', b => word(b.dataset.w)).dataset.w = w; }); layoutSoon();
  }
  const layoutSoon = () => requestAnimationFrame(() => layout()); let dockH = 0;

  /* ---- the microphone stays open: what the child says happens at once ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function listen(on) {
    if (rec) { const r = rec; rec = null; r.onend = r.onresult = null; try { r.abort(); } catch (e) {} } $('mic').classList.toggle('on', !!on); if (!on) return; const r = rec = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true; const done = {}; let timer = 0;
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (done[i] === undefined) done[i] = 0; const fire = () => { const w = t.split(/\s+/), fresh = w.slice(done[i]).join(' '); if (w.length <= done[i]) return; const L = K.parse(fresh), z = L[L.length - 1]; if (!z && e.results[i].isFinal && fresh && guest.can() && !guest.talking && clock - (listen.q || -9) > 8) { listen.q = clock; done[i] = w.length; tell(fresh, false); guest.tilt = .22; guest.say(K.G.what); return; } if (!z || !e.results[i].isFinal && (z.k === 'mod' || z.k === 'many')) return; done[i] = w.length; tell(fresh, false); hear(fresh); }; clearTimeout(timer); if (e.results[i].isFinal) fire(); else timer = setTimeout(fire, 420); } };
    r.onend = () => { if (rec === r) { rec = null; setTimeout(() => $('mic').classList.contains('on') && listen(true), 200); } }; r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { rec = null; $('mic').classList.remove('on'); $('mic').hidden = true; } }; try { r.start(); } catch (e) { rec = null; $('mic').classList.remove('on'); }
  }
  if (SR) $('mic').onclick = () => { touched = clock; listen(!$('mic').classList.contains('on')); }; else $('mic').hidden = true; document.addEventListener('visibilitychange', () => { if (document.hidden) listen(false); });
  const goBack = () => { try { sessionStorage.setItem('mender_go', 'games'); } catch (e) {} remember(); location.href = 'index.html' + location.search + location.hash; };
  $('back').onclick = goBack; $('fin-back').onclick = goBack; $('fin-wake').onclick = () => word('wake');
  const replayBub = () => { if (guest.mode !== 'play') return; touched = clock; guest.hop = Math.max(guest.hop, .7); guest.say(guest.want()); };
  $('bub').onclick = replayBub; $('bub').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); replayBub(); } };
  addEventListener('pagehide', () => world && remember()); const ear = $('sound'), se = () => ear.classList.toggle('off', !snd.isOn()); ear.onclick = () => { snd.toggle(); se(); }; se(); addEventListener('resize', () => { $('dock').style.minHeight = ''; layout(); });

  let lt = 0, acc = 0; function frame(t) { const dt = clamp((t - lt) / 1000, .001, .05); lt = t; tick(dt); draw(); requestAnimationFrame(frame); }
  function tick(dt) { clock += dt; acc += dt; let n = 0; while (acc >= DT && n < 7) { step(); acc -= DT; n++; } if (n >= 7) acc = 0; life(dt); }
  (async () => {
    dock(); const art = '../../assets/monsters/art/sparktail_growing'; await Promise.all([pic('m', art + '.webp', 1), pic('m_cheer', art + '_cheer.webp', 1), pic('m_oops', art + '_oops.webp', 1), pic('m_think', art + '_think.webp', 1), pic('wood', 'blocks/t_wood.webp', 1), pic('glow', 'fx/glow.webp', 1), ...K.LIST.map(f => pic('f_' + f, `cafe/f_${f}.webp`, 1)), ...Object.values(M).flatMap(m => [pic(m.pic, `cafe/${m.pic}.webp`, 1), pic(m.pic + '_front', `cafe/${m.pic}_front.webp`, 1)]), RA.init()]);
    layout(true); world = new RA.World({ x: 0, y: -18, z: 0 }); build(); const PO = Object.keys(SPARKTAIL), show = pic('g_hungry', 'cafe/g_hungry.webp', 1).then(() => { if (!IMG.g_hungry) return; try { pup = Puppet(SPARKTAIL, 'hungry'); if (pup) { pup.add('hungry', IMG.g_hungry); pup.cv.id = 'guest'; $('c').before(pup.cv); } } catch (e) { pup = null; } }); await show; PO.slice(1).forEach(p => pic('g_' + p, `cafe/g_${p}.webp`).then(() => pup && IMG['g_' + p] && pup.add(p, IMG['g_' + p]))); ['x_steam', 'x_smoke', 'x_flame'].forEach(n => pic(n, `cafe/${n}.webp`)); pic('k_cup', 'cafe/k_cup.webp'); pic('gold', 'hw/block_gold.webp'); pic('k_cup_front', 'cafe/k_cup_front.webp');
    const C0 = cafe(), was = Array.isArray(C0.table) && C0.table.filter(q => q && SHAPE[q.id] && q.id !== 'smoothie').slice(-9); guest.visits = C0.visits || 0; guest.hop = 2; if (was && was.length) was.forEach((q, i) => { const b = add(q.id, place(i), .8 + i * .35, { lv: clamp(q.lv | 0, 0, 3), temp: +q.temp || 0 }); b.burnt = +q.burnt || 0; last = b; }); else spawnStarterFoods(); renderShift(); snd.play('door', .5); guest.say(guest.visits || Object.keys(C0.mem).length ? K.G.back : K.G.hello); requestAnimationFrame(t => { lt = t; frame(t); });
  })();
  window.Kitchen = { ready: () => !!world, state: () => ({ clock: +clock.toFixed(1), mode: guest.mode, pose: guest.now, fat: +guest.fat.toFixed(2), eaten: guest.eaten, wish: guest.wish, ten: guest.ten || null, step: guest.step, thirsty: guest.thirsty, bub: ($('bub').querySelector('.btxt') || $('bub')).textContent, say: $('say').textContent, held: held.size, shift: { stars: shiftStars, dishes: shiftDishes.slice(), tenCount: countTen(), visits: cafe().visits || 0, finale: finaleOn, pings: pings.map(p => p.label) }, foods: foods.map(b => { const p = b.body.translation(); return { id: b.id, x: +p.x.toFixed(2), y: +p.y.toFixed(2), lv: b.lv, k: +b.k.toFixed(2), temp: +b.temp.toFixed(2), burnt: +b.burnt.toFixed(2) }; }) }), hear, word, call, skip: s => { for (let i = 0; i < s * 60; i++) tick(1 / 60); }, px: (x, y) => [X(x), Y(y)], mouth: () => { const m = guest.mouth(); return [X(m.x), Y(m.y)]; }, M, guest, pup: () => pup, cafe };
})();
