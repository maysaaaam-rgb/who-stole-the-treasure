/* Games Room: ONLY our 2 finished, high-craft 3D games (Monster Café + Bridge Builder). Zero "Soon" dead ends! */
window.LivingGamesRoom = api => {
  const { snd, fx, at, spr } = api;
  const FLOOR = 654, H = 132, P = {}, S = () => LivingThings.me();

  // Only our 2 real open stations — warm, inviting, zero dimmed "Soon" clutter
  const PLACES = [
    { id: 'cafe',   name: 'Monster Café',   say: "Let's cook for a guest!",    x: 672, sign: [672, 274, 146], box: [450, 290, 785, 756], stand: 556 },
    { id: 'blocks', name: 'Bridge Builder', say: "Let's build something big!", x: 894, sign: [894, 274, 146], box: [786, 290, 1120, 756], stand: 995 }
  ];

  let sel = 0, going = 0, last = 0, foot = FLOOR;
  const M = { x: 620, to: 620, up: 0, dir: 1, step: 0, hop: 0 };
  const light = PLACES.map(() => 0), wob = PLACES.map(() => 0);

  const load = () => Promise.all([
    ...['stand', 'walk1', 'walk2', 'jump', 'listen'].map(n => ['e_' + n, 'mate/e_' + n + '.webp']),
    ['star', 'hw/star.webp'],
    ['steam', 'toyk/x_steam.webp']
  ].map(([n, f]) => new Promise(ok => livingPic(f, i => { P[n] = i; ok(); }, ok))));

  const stars = id => {
    const p = S().play || {};
    if (id === 'blocks') return Math.min(3, Math.ceil((+p.bridges || 0) / 2));
    if (id === 'cafe') return Math.min(3, Math.ceil((+p.orders || 0) / 2));
    return 0;
  };

  const phone = () => api.vw() / api.vh() < 0.9;
  const side = i => PLACES[i].stand;

  function pick(i, quiet) {
    sel = i;
    const q = PLACES[i];
    M.to = side(i);
    wob[i] = 1;
    api.focus(q.x);
    if (!quiet) { snd.play('flutter', 0.4); snd.say(q.say); }
    api.changed();
  }

  async function open(i) {
    if (going) return;
    const r = going = performance.now();
    if (sel !== i) pick(i);
    else { wob[i] = 1; snd.say(PLACES[i].say); }
    M.hop = 1;
    snd.play('click', 0.5);
    // Snappy 480ms hop-and-launch instead of sluggish 1350ms wait!
    await new Promise(ok => setTimeout(ok, 480));
    if (going !== r) return;
    going = 0;
    if (!api.here()) return;
    const S1 = S();
    S1.lastGame = PLACES[i].id;
    LivingThings.save();
    api.go(PLACES[i].id);
  }

  function enter() {
    going = 0;
    const n = PLACES.findIndex(q => q.id === S().lastGame);
    const i = n >= 0 ? n : 0;
    M.x = side(i) + (i === 0 ? -180 : 180);
    sel = i;
    M.to = side(i);
    api.changed();
    setTimeout(() => { if (api.here() && sel === i) api.focus(PLACES[i].x); }, 60);
  }

  function tap(x, y) {
    const i = PLACES.findIndex(q =>
      (x > q.box[0] && x < q.box[2] && y > q.box[1] && y < q.box[3]) ||
      (Math.abs(x - q.sign[0]) < 110 && Math.abs(y - q.sign[1]) < 64)
    );
    if (Math.abs(x - M.x) < 55 && y > foot - H - 20) {
      M.hop = 1;
      snd.play('flutter', 0.5);
      snd.say('Which game do you want to play?');
      return;
    }
    if (i >= 0) {
      if (phone() && sel !== i) pick(i);
      else open(i);
      return;
    }
    // Playful feedback on the 3 decorative background props so nothing in the room feels dead on tap
    const PROPS = [
      { box: [55, 470, 330, 740], snd: 'bubble', say: 'Which game do you want to play?' },
      { box: [330, 440, 515, 740], snd: 'wood',   say: 'Which game do you want to play?' },
      { box: [1015, 440, 1320, 740], snd: 'note', say: 'Which game do you want to play?' }
    ];
    const pr = PROPS.find(p => x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]);
    if (pr) {
      M.hop = 1;
      snd.play(pr.snd, 0.55);
      snd.say(pr.say);
    }
  }

  function step(d) { pick((sel + d + PLACES.length) % PLACES.length); }

  const bar = () => [
    ['', 'Monster Café', () => open(0), sel === 0 ? 'gold' : 'soft'],
    ['', 'Bridge Builder', () => open(1), sel === 1 ? 'gold' : 'soft']
  ];

  function board(q, i, z) {
    const p = at(q.sign[0], q.sign[1], 0.35), w = q.sign[2] * z, on = light[i];
    if (on > 0.02) spr('glow', 0, 2, p[0], p[1], w * 2.2, w * 1.2, 0.32 * on, 1);
    fx.save();
    fx.globalAlpha = api.dim();
    fx.translate(p[0], p[1]);
    fx.rotate(Math.sin(performance.now() / 90) * 0.03 * wob[i]);
    fx.textAlign = 'center';
    fx.textBaseline = 'middle';
    const n = stars(q.id), up = n ? -9 * z : 0;
    let f = 28 * z;
    fx.font = `900 ${f}px Nunito,sans-serif`;
    const m = fx.measureText(q.name).width;
    if (m > w * 0.86) { f *= (w * 0.86) / m; fx.font = `900 ${f}px Nunito,sans-serif`; }
    fx.lineJoin = 'round';
    fx.lineWidth = Math.max(3, f * 0.18);
    fx.strokeStyle = on > 0.3 ? 'rgba(255,244,205,0.94)' : 'rgba(255,240,210,0.72)';
    fx.strokeText(q.name, 0, up);
    fx.fillStyle = '#2b1404';
    fx.fillText(q.name, 0, up);
    if (P.star) {
      for (let k = 0; k < n; k++) {
        const s = 20 * z;
        fx.drawImage(P.star, (k - (n - 1) / 2) * s * 1.15 - s / 2, 7 * z, s, s);
      }
    }
    fx.restore();
  }

  function draw(t, dt, z) {
    const a = at(0, 0, 0.8)[1], b = at(0, 756, 0.8)[1];
    foot = Math.min(FLOOR, ((api.vh() - 96 - a) / (b - a)) * 756);

    PLACES.forEach((q, i) => {
      light[i] += ((i === sel ? 1 : 0) - light[i]) * Math.min(1, dt * 6);
      wob[i] = Math.max(0, wob[i] - dt * 1.6);
      const p = at(q.x, 520, 0.55);
      spr('glow', 0, 2, p[0], p[1], 370 * z, 410 * z, (0.14 + 0.16 * light[i] + 0.02 * Math.sin(t * 1.6 + i)), 1);
    });

    if (P.steam) {
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.22 + k / 3) % 1;
        const p = at(624 + Math.sin(u * 6 + k) * 7, 484 - u * 52, 0.55);
        const s = (18 + 24 * u) * z;
        fx.globalAlpha = api.dim() * 0.34 * Math.sin(u * Math.PI);
        fx.drawImage(P.steam, p[0] - s / 2, p[1] - s / 2, s, s * P.steam.height / P.steam.width);
        fx.globalAlpha = 1;
      }
    }

    PLACES.forEach((q, i) => board(q, i, z));

    // Emberwing
    const d = M.to - M.x, far = Math.abs(d), v = Math.min(far, dt * Math.max(220, Math.min(680, far * 2.8)));
    if (far > 3) { M.x += Math.sign(d) * v; M.dir = Math.sign(d); M.step += v / 30; last = 0; } else last += dt;
    if (M.hop > 0) M.hop = Math.max(0, M.hop - dt * 2.2);
    const arc = M.hop > 0 ? 4 * M.hop * (1 - M.hop) * 44 : 0;
    const pose = arc > 5 ? 'jump' : far > 3 ? (Math.floor(M.step) % 2 ? 'walk1' : 'walk2') : (last > 7 && last % 9 > 7 ? 'listen' : 'stand');
    const im = P['e_' + pose] || P.e_stand;
    if (!im) return;

    const p = at(M.x, foot, 0.8), sh = api.shadow(), h = H * z, w = h * im.width / im.height;
    const br = 1 + 0.012 * Math.sin(t * 2.6);
    const look = PLACES[sel] ? Math.sign(PLACES[sel].x - M.x) || 1 : 1;
    if (sh) {
      fx.globalAlpha = api.dim() * (0.58 - arc / 160);
      fx.drawImage(sh, p[0] - w * 0.55, p[1] - 12 * z, w * 1.1, 24 * z);
    }
    fx.save();
    fx.globalAlpha = api.dim();
    fx.translate(p[0], p[1] - arc * z);
    fx.scale(far > 3 ? M.dir : look, br);
    fx.drawImage(im, -w / 2, -h, w, h);
    fx.restore();
    fx.globalAlpha = 1;
  }

  return {
    load, enter, draw, tap, bar, pick, open, PLACES,
    state: () => ({ sel, going: !!going, x: Math.round(M.x), stars: PLACES.map(q => stars(q.id)) }),
    leave: () => { going = 0; }
  };
};
window.LivingGamesRoom.lines = [
  "Let's cook for a guest!",
  "Let's build something big!",
  'Which game do you want to play?'
];
