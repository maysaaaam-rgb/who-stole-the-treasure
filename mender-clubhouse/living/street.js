/* Street things: every picture is painted by Gemini (living/fx). This file only places and moves them. */
window.LivingStreet = api => { const HOUSE = [176, 466, 262, 582]; // the small house on the left: he lives there
  const { at, spr, ART, parts, rnd, snd, glow } = api, fx = api.fx;
  const box = { x: 724, y: 642, h: 84, d: .57, t: -1, s: 0 }, snow = { x: 232, y: 730, h: 128, d: .85, m: 0, t: 0 }, bell = { x: 822, y: 176, h: 84, d: .5, a: 0, v: 0, ring: 0 };
  const door = { t: 0, on: 0, k: 0 }, wake = { t: 0 }, bright = Array(15).fill(0); let rail = null;
  const NOTE = [0, 2, 4, 7, 9, 12, 14, 9, 7, 4, 2, 0], tunes = i => Math.pow(2, (NOTE[i % 12] - 0) / 12);
  // where the cat can go: picture position, depth, pose (sit or peek), sentence
  const SPOTS = [{ x: 925, y: 657, d: .8, say: 'The cat is on the wall.' }, { x: 1200, y: 688, d: .84, say: 'The cat is on the wall.' }, { x: 84, y: 596, d: .83, peek: 1, say: 'The cat is behind the wall.' }];
  const cat = { i: 0, x: 925, y: 657, d: .8, f: 0, next: 2, run: 0, ask: 0 };
  const cells = (n, f, g, x, y, h, z, al, sx, sy, rot) => { const i = ART[n]; if (!i) return; const w = h * i.width / g / i.height; fx.save(); fx.translate(x, y); if (rot) fx.rotate(rot); fx.scale(sx || 1, sy || 1); spr(n, f, [g, 1], 0, -h * z / 2, w * z, h * z, al); fx.restore(); };
  const ground = (o, w, z) => { const g = api.shadow(); if (!g) return; const p = at(o.x, o.y - 2, o.d); fx.globalAlpha = .5 * api.dim(); fx.drawImage(g, p[0] - w * z, p[1] - 9 * z, w * 2 * z, 18 * z); };
  // one small surprise every day: a voice gives a clue, the child listens, looks and finds it
  const DAYS = [
    { n: 'fox', label: 'Snow fox', x: 1112, y: 664, h: 62, d: .62, clue: 'Someone is on my street. It is white and it has a long tail.', it: 'It is a snow fox.' },
    { n: 'kite', label: 'Kite', x: 1030, y: 215, h: 96, d: .2, air: 1, clue: 'Look up! It is in the sky and it loves the wind.', it: 'It is a kite.' },
    { n: 'mitten', label: 'Red mitten', x: 322, y: 706, h: 42, d: .85, clue: 'Someone lost something. It is red and warm.', it: 'It is a mitten.' },
    { n: 'bunny', label: 'Snow rabbit', x: 1062, y: 676, h: 36, d: .82, clue: 'Someone small is in the snow. It has green ears.', it: 'It is a snow rabbit.' },
    { n: 'cart', label: 'Food cart', x: 1190, y: 650, h: 122, d: .62, clue: 'Something smells good! It has two big wheels.', it: 'It is a food cart. The soup is hot!' },
    { n: 'owl', label: 'Owl', x: 1116, y: 383, h: 50, d: .5, clue: 'Someone is awake at night. It has big yellow eyes.', it: 'It is an owl.' },
    { n: 'parcel', label: 'Parcel', x: 770, y: 647, h: 46, d: .6, clue: 'The postman was here! It is a box with a red ribbon.', it: 'It is a parcel.' }];
  window.LivingStreetDays = DAYS;
  const now = new Date(), stamp = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate(), pick = +(/[?&]day=(\d)/.exec(location.search) || [])[1], day = DAYS[(pick >= 0 ? pick : Math.floor((Date.now() - now.getTimezoneOffset() * 6e4) / 864e5)) % 7], hunt = { idle: 0, said: 0, hop: 0 };
  const me = () => LivingThings.me(), found = () => me().found === stamp, clue = () => { hunt.said++; hunt.idle = 0; snd.say(day.clue); };
  if (!ART['day_' + day.n]) livingPic('fx/day_' + day.n + '.webp', i => { ART['day_' + day.n] = i; }, () => {});
  function surprise(t, dt, z) {
    const i = ART['day_' + day.n]; if (!i) return; hunt.hop = Math.max(0, hunt.hop - dt); hunt.idle += dt; if (!found() && hunt.said < 3 && hunt.idle > (hunt.said ? 24 : api.waiting() ? 16 : 3) && navigator.userActivation && navigator.userActivation.hasBeenActive) clue();
    const sway = day.air ? Math.sin(t * .9) : 0, p = at(day.x + sway * 9, day.y + (day.air ? Math.sin(t * 1.3) * 6 : 0), day.d), up = Math.abs(Math.sin(hunt.hop * 7)) * 12 * Math.min(1, hunt.hop), h = day.h * z, w = h * i.width / i.height, live = day.air ? 1 : 1 + .012 * Math.sin(t * 1.7); if (!day.air) ground(day, day.h * i.width / i.height * .5, z);
    if (hunt.hop > 0) spr('glow', 0, 2, p[0], p[1] - h * .5, h * 2.6, h * 2.4, .45 * Math.min(1, hunt.hop), 1); fx.save(); fx.globalAlpha = api.dim(); fx.translate(p[0], p[1] - up * z); fx.rotate(sway * .07); fx.scale(1, live); fx.drawImage(i, -w / 2, day.air ? -h / 2 : -h, w, h); fx.restore();
  }
  function find() { hunt.hop = 2; hunt.idle = 0; const first = !found(); if (first) { const S = me(); S.found = stamp; S.finds = S.finds || {}; S.finds[day.n] = stamp; LivingThings.save(); snd.play('clap', .5); } else snd.play('flutter', .4); snd.say(first ? 'You found it!' : day.it); if (first) setTimeout(() => snd.say(day.it), 1500); }
  // not open yet (living.js, OPEN): a knock wakes a light behind the curtain for a moment
  const knock = { games: 0, home: 0 };
  function closed(n) { if (knock[n] > .4) return; knock[n] = 2.6; if (n === 'home') { snd.play('wood', .7); setTimeout(() => snd.play('wood', .7), 230); setTimeout(() => snd.say('A new friend is coming soon!'), 700); } else { snd.play('bell_sleepy', .5); setTimeout(() => snd.say('The games open soon!'), 350); } }
  const call = { t: 0, n: 0 };
  function back(t, dt, z) { // things behind the snow and the cat
    for (const n in knock) knock[n] = Math.max(0, knock[n] - dt); const homeOn = api.open2('home'); if (knock.games) { const g = at(814, 556, .56); spr('glow', 0, 2, g[0], g[1], 200 * z, 150 * z, .55 * Math.min(1, knock.games), 1); }
    const HN = homeOn ? 'home_sign' : 'home_sign_off', HS = ART[HN]; if (HS) { const p = at(219, 488, .33), h = 43 * z, d = at(200, 552, .33); spr(HN, 0, 1, p[0], p[1], h * HS.width / HS.height, h, 1); if (homeOn || knock.home) spr('glow', 0, 2, d[0], d[1], 130 * z, 130 * z, homeOn ? .3 + .05 * Math.sin(t * 1.3) : .3 * Math.min(1, knock.home), 1); }
    const ice = ART.icicles; if (ice) for (let i = 0; i < 4; i++) { const p = at(612 + i * 90, 377.5 - i * 3.75, .5); fx.save(); fx.globalAlpha = .8 * api.dim(); fx.translate(p[0], p[1]); fx.rotate(-.042); fx.scale(i % 2 ? -1 : 1, 1); const w = 90 * z; fx.drawImage(ice, 0, ice.height * .235, ice.width, ice.height * .765, i % 2 ? -w : 0, 0, w, 20 * z); fx.restore(); }
    // the bell in its little tower
    bell.v += (-34 * bell.a - (bell.ring > 0 ? .25 : 1.6) * bell.v) * dt; bell.a += bell.v * dt; if (bell.ring > 0) { bell.ring -= dt; bell.v += Math.sin(t * 5.8) * dt * 5; }
    const T = ART.bell_tower, B = ART.bell; if (T && B) { const p = at(bell.x, bell.y, bell.d), w = bell.h * T.width / T.height, bh = bell.h * .56, q = at(bell.x, bell.y - bell.h * .69, bell.d);
      fx.save(); fx.translate(q[0], q[1]); fx.rotate(Math.max(-.6, Math.min(.6, bell.a))); spr('bell', 0, 1, 0, bh * z * .46, bh * z * B.width / B.height, bh * z, 1); fx.restore(); spr('bell_tower', 0, 1, p[0], p[1] - bell.h * z / 2, w * z, bell.h * z, 1);
      if (bell.ring > 0) spr('glow', 0, 2, q[0], q[1] + bh * z * .5, 170 * z, 170 * z, .22 * Math.min(1, bell.ring), 1); }
    // the MENDER door: the closed door from the painting swings on its hinge over the painted open door
    door.k += (door.on - door.k) * Math.min(1, dt * 4.5); if (door.on && (door.t -= dt) < 0) { door.on = 0; snd.play('door', .45, .9); }
    const O = ART.door_open, C = ART.door_shut; if (O && C && door.k > .004) { const R = api.DOOR, a = at(R[0], R[1], .56), b = at(R[2], R[3], .56), w = b[0] - a[0], h = b[1] - a[1];
      fx.globalAlpha = api.dim() * Math.min(1, door.k * 12); fx.drawImage(O, a[0], a[1], w, h); const al = Math.min(1, (1 - door.k) * 5); if (al > .02) { fx.globalAlpha *= al; fx.drawImage(C, a[0] + w * .04 * door.k, a[1], w * (1 - .46 * door.k), h); }
      spr('glow', 0, 2, (a[0] + b[0]) / 2, b[1], 210 * z, 130 * z, door.k * .55, 1); }
    if (rail) { rail.t += dt; const v = rail.t; if (v > 9.5) rail = null; else for (let k = 5; k >= 0; k--) { const i = api.pics()[k ? 'wagon' + k : 'engine']; if (!i) continue; const g = (v - .9) * 92 - k * 33; if (g < 0) continue; const x = 676 + g, y = 616 + Math.min(1, g / 60) * 14 + g * .008, p = at(x, y - Math.abs(Math.sin(t * 15 + k)) * .9, .6), h = 27 * z, w = h * i.width / i.height; fx.save(); fx.globalAlpha = api.dim() * Math.min(1, g / 14); fx.translate(p[0], p[1]); fx.scale(-1, 1); fx.drawImage(i, -w / 2, -h, w, h); fx.restore(); spr('glow', 0, 2, p[0], p[1] - h * .6, 66 * z, 50 * z, .4 * Math.min(1, g / 14), 1); if (k) { fx.globalAlpha = api.dim(); fx.fillStyle = '#3b2a1a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${Math.min(8.6, 36 / rail.w[5 - k].length) * z}px Nunito,sans-serif`; fx.fillText(rail.w[5 - k], p[0], p[1] - h * .705); } else if (Math.random() < dt * 9) parts.push({ n: 'smoke', g: 4, f: 5 + Math.floor(rnd(0, 4)), x: x + 9, y: y - 30, vx: -16, vy: -20, grav: 0, l: rnd(.8, 1.4), r: rnd(20, 36), a: 0, w: .3 }); } }
    // the postbox: flag up, letter out, the letter comes to you
    if (box.t >= 0) { box.t += dt; if (box.t >= .8 && box.t - dt < .8) { snd.play('paper', .6); snd.say('You have a letter!'); if (api.waiting()) setTimeout(() => { if (box.t > 0) snd.say('Tap the letter.'); }, 2300); } if (box.t > (api.waiting() ? 8.5 : 5.2)) box.t = -1; } box.s *= Math.exp(-dt * 6);
    // homework is waiting: the postbox calls by itself, also when there is no sound
    if (api.waiting() && box.t < 0 && (call.t += dt) > (call.n ? 7 : api.vw() < api.vh() ? 9 : 3)) { call.t = 0; box.s = .16; if (!call.n++) api.hint('You have a letter!'); } if (box.s > .01 && api.waiting() && box.t < 0) { const g = at(box.x, box.y - 45, box.d); spr('glow', 0, 2, g[0], g[1], 150 * z, 170 * z, Math.min(.5, box.s * 4), 1); }
    // gentle lights in the street: homework (postbox) -> shop (when you can buy something) -> museum (new approved drawing)
    if (!api.waiting() && api.shopReady && api.shopReady()) { const pulse = .26 + .16 * (.5 + .5 * Math.sin(t * 2.1)), g1 = at(428, 558, .56), g2 = at(441, 465, .56); spr('glow', 0, 2, g1[0], g1[1], 240 * z, 190 * z, pulse, 1); spr('glow', 0, 2, g2[0], g2[1], 145 * z, 88 * z, pulse * .85, 1); }
    if (api.museumNew && api.museumNew()) { const pulse = .28 + .18 * (.5 + .5 * Math.sin(t * 2.1 + 1.2)), m1 = at(946, 560, .56), m2 = at(945, 462, .56); spr('glow', 0, 2, m1[0], m1[1], 210 * z, 190 * z, pulse, 1); spr('glow', 0, 2, m2[0], m2[1], 150 * z, 88 * z, pulse * .9, 1); }
    ground(box, 26, z); const c = box.t < 0 ? (api.waiting() ? 1 : 0) : box.t < .45 ? 1 : 2, p = at(box.x, box.y, box.d); cells('postbox', c, 3, p[0], p[1], box.h, z, 1, 1 + box.s, 1 - box.s);
  }
  let spot = [0, 0, 0]; // where the letter is on the screen
  function letter(t, z) { // drawn last, over the snow
    if (box.t < .9 || !ART.letter) return; const v = box.t - .9, L = api.waiting() ? 7.6 : 4.3, k = 1 - Math.pow(1 - Math.min(1, v / .7), 3), o = Math.min(1, Math.max(0, (L - v) / .5)), p = at(box.x, box.y - 50, box.d), big = Math.min(api.vw(), api.vh()) * .29, h = 12 * z + (big - 12 * z) * k * (.6 + .4 * o);
    const x = p[0] + (api.vw() / 2 - p[0]) * k, y = p[1] + (api.vh() * .46 - p[1]) * k + Math.sin(t * 2) * 6 * k; spot = [x, y, h]; spr('glow', 0, 2, x, y, h * 2.6, h * 2.2, .4 * k * o, 1); spr('letter', 0, 1, x, y, h * ART.letter.width / ART.letter.height, h, o, 0, Math.sin(t * 1.4) * .05 + (1 - k) * -.5);
  }
  function front(t, dt, z) {
    snow.t += dt; if (snow.m === 1 && snow.t > .75) { snow.m = 2; snow.t = 0; snd.say('I am cold!'); } else if (snow.m === 2 && snow.t > 9) give(); else if (snow.m === 3 && snow.t > 3.4) { snow.m = 0; snow.t = 0; }
    ground(snow, 52, z); const p = at(snow.x + (snow.m === 2 ? Math.sin(t * 34) * .9 : 0), snow.y, snow.d), hop = snow.m === 3 ? Math.abs(Math.sin(snow.t * 6)) * 9 * Math.max(0, 1 - snow.t / 1.6) : 0; cells('snowman', snow.m, 4, p[0], p[1] - hop * z, snow.h, z, 1, 1, 1 + .008 * Math.sin(t * 1.4), snow.m === 0 ? Math.sin(t * .9) * .012 : 0);
    surprise(t, dt, z);
    // the cat
    if (cat.run) { cat.run += dt; const S = SPOTS[cat.i], F = SPOTS[cat.from], L = Math.abs(S.x - F.x) / 330 + .3, v = Math.min(1, cat.run / L); cat.x = F.x + (S.x - F.x) * v; cat.y = F.y + (S.y - F.y) * v - Math.abs(Math.sin(cat.run * 9)) * 5; cat.d = F.d + (S.d - F.d) * v; if (v >= 1) { cat.run = 0; cat.next = 2; snd.say(S.say); } }
    const S = SPOTS[cat.i], q = at(cat.x, cat.y, cat.d), dir = SPOTS[cat.i].x < SPOTS[cat.from || 0].x ? -1 : 1;
    if (cat.run) cells('cat_run', Math.floor(t * 8) % 2, 4, q[0], q[1] + 6 * z, 58, z, 1, dir, 1);
    else if (S.peek) cells('cat_run', 2, 4, q[0], q[1] - Math.sin(t * 1.1) * 1.5 * z, 50, z, 1);
    else { cat.next -= dt; if (cat.next < 0) { cat.f = [0, 0, 1, 2, 3][Math.floor(Math.random() * 5)]; cat.next = rnd(2.4, 6); } const ci = ART.cat; if (ci) { const h = 92 * z; spr('cat', cat.f, [4, 1], q[0], q[1] - h * .24, h * ci.width / 4 / ci.height, h * (1 + .012 * Math.sin(t * 1.6)), 1); } }
    // lanterns that were touched stay bright for a moment
    bright.forEach((b, i) => { if (b > 0) { bright[i] = Math.max(0, b - dt * .55); const l = api.LAMPS[i], g = at(l[0], l[1], l[3]); spr('glow', 0, 2, g[0], g[1], 150 * z, 150 * z, b, 1); } });
    if (wake.t > 0) { const v = 6 - wake.t; for (let i = 0; i < 12; i++) if (v > 2.6 + i * .16 && v - dt <= 2.6 + i * .16) lantern(i + 1); wake.t -= dt; }
  }
  const lantern = i => { bright[i] = 1; snd.play('note', .5, tunes(i - 1)); };
  const give = () => { snow.m = 3; snow.t = 0; snd.play('crunch', .5); snd.say('Thank you. I am warm now.'); };
  function ring() { bell.ring = 3.2; bell.v = 4; snd.play('bell', .75); }
  function morning() { wake.t = 6; setTimeout(ring, 700); setTimeout(() => snd.say('Good morning, clubhouse!'), 1500); for (let i = 0; i < 6; i++) setTimeout(() => api.slide(420 + i * 95, 250 + (i % 2) * 20), 900 + i * 180); api.fly(); }
  const hit = (x, y, o, w, pad) => Math.abs(x - o.x) < w / 2 + pad && y < o.y + pad && y > o.y - o.h - pad;
  function tap(x, y, pad, sx, sy) { // small things first
    hunt.idle = Math.min(hunt.idle, 1); const di = ART['day_' + day.n]; if (di && Math.abs(x - day.x) < day.h * di.width / di.height / 2 + pad && y < day.y + pad + (day.air ? day.h / 2 : 0) && y > day.y - day.h * (day.air ? .5 : 1) - pad) { find(); return true; }
    if (box.t > 1.3 && api.waiting() && Math.hypot(sx - spot[0], sy - spot[1]) < Math.max(70, spot[2] * .95)) { box.t = -1; api.open(); return true; }
    if (x > HOUSE[0] - pad && x < HOUSE[2] + pad && y > HOUSE[1] && y < HOUSE[3] + pad) { if (api.open2('home')) api.visit(); else closed('home'); return true; }
    const R = api.DOOR; if (x > R[0] - 8 && x < R[2] + 1 && y > R[1] - 4 && y < R[3] + 8) { if (!door.on) { door.on = 1; door.t = 5; api.hold(500); snd.play('door', .6); setTimeout(() => api.go('hall'), 450); } return true; }
    if (hit(x, y, box, 44, pad)) { if (box.t < 0) { box.t = 0; box.s = .12; snd.play('click', .7); } return true; }
    if (hit(x, y, snow, 84, pad)) { if (snow.m === 0) { snow.m = 1; snow.t = 0; snd.play('crunch', .7); } else if (snow.m === 2) give(); return true; }
    if (hit(x, y, bell, 50, pad * .6)) { if (api.allLit()) ring(); else { bell.v = 1.5; snd.play('bell_sleepy', .6); snd.say('Shh! The bell is sleepy. Light all the windows.'); } return true; }
    if (!cat.run && Math.abs(x - cat.x) < 40 + pad && y > cat.y - 75 - pad && y < cat.y + 26 + pad) { cat.from = cat.i; cat.i = (cat.i + 1) % SPOTS.length; cat.run = .001; snd.play('meow', .55); return true; }
    let b = -1, bd = 30 + pad; api.LAMPS.forEach((l, i) => { if (l[2] > 36.5 && i !== 0 && i !== 1 && i !== 14) return; const d = Math.hypot(x - l[0], y - l[1]); if (d < bd) { bd = d; b = i; } });
    if (b >= 0) { bright[b] = 1; snd.play('note', .6, b > 0 && b < 14 ? tunes(b === 1 ? 0 : b - 2) : .5); return true; }
    return false;
  }
  const pass = w => { rail = { t: 0, w }; door.on = 1; door.t = 4; snd.play('door', .6); setTimeout(() => snd.play('whistle', .6), 900); };
  function place(x, y) { const S = [[757, 436, 880, 610, 'games'], [579, 462, 704, 518, 'hall']].find(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]); if (!S) return false; if (S[4] === 'games' && !api.open2('games')) { closed('games'); return true; } snd.play('click', .5); api.go(S[4]); return true; }
  const cues = () => ({ homework: !!api.waiting(), shop: !api.waiting() && !!(api.shopReady && api.shopReady()), museum: !!(api.museumNew && api.museumNew()) });
  return { day, pass, cues, railX: () => rail ? 676 + Math.max(0, Math.min(620, (rail.t - .9) * 92 - 80)) : 0, back, front, letter, tap, place, morning, state: () => ({ box: box.t, snowman: snow.m, bell: +bell.a.toFixed(2), ring: bell.ring > 0, door: +door.k.toFixed(2), cat: cat.run ? 'run' : cat.i }) };
};
