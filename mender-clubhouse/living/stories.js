/* Art and stories: the museum of messy drawings with its very serious guide, the paper theatre on my old TV, and the puzzle box.
   Every picture is painted by Gemini (living/art). Code only places, moves, cuts and lights them. All artists here are made up. */
(() => {
  const g = (t, p) => ({ v: 'guide', t, p }), c = (t, p) => ({ v: 'child', t, p }), SAYS = g('The artist says:');
  const ART6 = [
    { id: 'm_robot', r: [363, 193, 523, 305], title: 'My robot', word: 'My robot can clean my room.', talk: [g('This is a very important robot.'), g('It has three arms. Why three?'), g('One arm is for cleaning.', [.25, .5]), g('Two arms are for cake.', [.75, .45]), SAYS, c('My robot can clean my room.'), g('I need this robot.')] },
    { id: 'm_boat', r: [618, 193, 782, 305], title: 'The boat', word: 'My boat can float.', talk: [g('Please look at this boat.', [.5, .3]), g('The fish is bigger than the boat.', [.5, .7]), g('The boat is not afraid. I am afraid.'), SAYS, c('My boat can float.'), g('Very good. I hope the fish is not hungry.')] },
    { id: 'm_car', r: [875, 193, 1038, 305], title: 'The old car', word: 'This car is noisy because it is very old.', talk: [g('Shh. Can you hear this picture? I can.'), SAYS, c('This car is noisy because it is very old.'), g('I am also old.'), g('I am not noisy.')] },
    { id: 'm_moon', r: [379, 392, 504, 556], title: 'Sleepy moon', word: 'The moon is round and sleepy.', talk: [g('The moon is wearing pyjamas.', [.5, .6]), g('That is right. It works all night.'), SAYS, c('The moon is round and sleepy.'), g('Please be quiet. Do not wake the moon.', [.5, .35])] },
    { id: 'm_bear', r: [637, 392, 761, 556], title: 'The bear', word: 'Bears hibernate because winter is cold.', talk: [g('This bear is sleeping.', [.5, .6]), g('We asked him one question. He did not answer.'), SAYS, c('Bears hibernate because winter is cold.'), g('I like this bear. He is very clever.')] },
    { id: 'm_potato', r: [895, 392, 1020, 556], title: 'Big potato', word: 'Potatoes grow in the soil.', talk: [g('This is a potato. It is bigger than the house.', [.5, .55]), g('The museum is very proud.'), SAYS, c('Potatoes grow in the soil.'), g('Yes. This one needs a lot of soil.'), g('And a lot of butter.')] }
  ];
  const M = { hello: g('Good evening. Welcome to the museum.'), tap: 'Tap a picture.', tour: g('Please follow me. Be very quiet.'), cheer: g('Thank you. The artist is happy.'), end: g('The tour is finished. I need a nap.'), sign: 'All drawings are welcome!', easel: 'This place is for your drawing.', easel2: 'Show your drawing to your teacher.' };
  const n = t => ({ v: 'child', t }), s = t => ({ v: 'snow', t });
  const STORY = { title: 'The Hungry Snowman', by: 'A story by Lumi', scenes: [
    { bg: 't_night', say: [n('One cold night, a snowman was hungry.'), s('I want hot soup!')] },
    { bg: 't_kitchen', say: [n('He went into the kitchen.'), n('He made a big pot of soup.')] },
    { bg: 't_kitchen', say: [n('But the kitchen was very hot.'), s('Oh no! I am melting!')] },
    { bg: 't_snowin', say: [n('A little cat opened the window.'), n('The cold snow came in.')] },
    { bg: 't_day', say: [n('Now the snowman eats ice cream every day.'), s('Mmm! Ice cream is cold!'), n('The end.')] }] };
  const TV = { title: n('The Hungry Snowman. A story by Lumi.') };
  const PL = { hello: 'Move the pieces to the picture.', done: 'You did it!' };
  const CUT = {m_robot: [0.145, 0.238, 0.662, 0.662], m_boat: [0.147, 0.256, 0.712, 0.712], m_car: [0.081, 0.136, 0.756, 0.756], m_moon: [0.149, 0.111, 0.725, 0.725], m_bear: [0.045, 0.057, 0.887, 0.888], m_potato: [0.04, 0.093, 0.907, 0.907]}; // the puzzle shows the drawing close, so no piece is only white paper
  const PUZ = [...ART6.map(a => ({ id: a.id, word: a.word, c: CUT[a.id] })), { id: 't_snowin', word: 'The cold snow came in.' }, { id: 't_day', word: 'It is a sunny day.' }];
  const all = [...ART6.flatMap(a => a.talk), M.hello, M.tour, M.cheer, M.end, TV.title, ...STORY.scenes.flatMap(q => q.say)];
  const lines = () => [...new Set([...all.map(q => q.t), M.tap, M.sign, M.easel, M.easel2, ...Object.values(PL), ...PUZ.map(p => p.word)])], voices = () => Object.fromEntries(all.map(q => [q.t, q.v]));
  const I = {}, wait = ms => new Promise(r => setTimeout(r, ms)), img = (k, first) => new Promise(ok => { if (I[k]) { ok(); return; } livingPic('art/' + k + '.webp', i => { I[k] = i; ok(); }, ok, first); });
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };

  /* ---- the museum ---- */
  function LivingMuseum(api) {
    const { fx, at, spr, snd, parts, rnd } = api, F = ART6; let foc = -1, run = 0, guide = 'sleep', gT = 0, tour = false, hop = 0, base = null, warm = F.map(() => 0), sw = F.map(() => [0, 0]), side = 0;
    const load = first => Promise.all([...F.map(a => a.id), 'plate', 'easel', 'sign', 'guide1', 'guide2', 'guide3', 'guide4'].map(k => img(k, first))), POSE = { sleep: 'guide1', calm: 'guide2', talk: 'guide3', up: 'guide4' };
    const pose = p => { if (guide === 'sleep' && p !== 'sleep') hop = 1; guide = p; gT = 0; };
    function pic(i, x, y, h, al, rot, sy) { if (!i) return; const w = h * i.width / i.height; fx.save(); fx.globalAlpha = al * api.dim(); fx.translate(x, y); if (rot) fx.rotate(rot); if (sy) fx.scale(1, sy); fx.drawImage(i, -w / 2, -h, w, h); fx.restore(); }
    function foot(x, y, w, z) { const k = api.shadow(); if (k) { fx.globalAlpha = .6 * api.dim(); fx.drawImage(k, x - w * .62 * z, y - 12 * z, w * 1.24 * z, 24 * z); } }
    const words = (t, x, y, f, max) => { fx.globalAlpha = api.dim(); fx.fillStyle = '#3b2a1a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${f}px Nunito,sans-serif`; const w = fx.measureText(t).width; if (w > max) fx.font = `900 ${f * max / w}px Nunito,sans-serif`; fx.fillText(t, x, y); };
    function draw(t, dt, z) {
      gT += dt; hop = Math.max(0, hop - dt * 2.2); if (guide === 'calm' && gT > 40 && foc < 0) guide = 'sleep'; side += ((foc >= 0 ? 1 : 0) - side) * (1 - Math.exp(-dt * 4));
      F.forEach((a, i) => { const p = at(a.r[0], a.r[1], .25), q = at(a.r[2], a.r[3], .25), w = q[0] - p[0], h = q[1] - p[1], im = I[a.id]; warm[i] += ((foc === i ? 1 : 0) - warm[i]) * (1 - Math.exp(-dt * 3)); const S = sw[i]; S[1] += (-90 * S[0] - 5 * S[1]) * dt; S[0] += S[1] * dt; if (!im) return;
        fx.save(); fx.globalAlpha = api.dim(); fx.beginPath(); fx.rect(p[0], p[1], w, h); fx.clip(); const k = Math.max(w / im.width, h / im.height) * (1 + Math.abs(S[0]) * .3), iw = im.width * k, ih = im.height * k; fx.translate(p[0] + w / 2, p[1] + h / 2); fx.rotate(S[0]); fx.drawImage(im, -iw / 2, -ih / 2, iw, ih); fx.restore();
        const B = api.base(); if (B) { const u = B.width / 1344; fx.save(); fx.globalAlpha = api.dim() * (.75 - .3 * warm[i]); fx.globalCompositeOperation = 'multiply'; fx.drawImage(B, a.r[0] * u, a.r[1] * u, (a.r[2] - a.r[0]) * u, (a.r[3] - a.r[1]) * u, p[0], p[1], w, h); fx.restore(); } // the lamp light and the frame shadow fall on the paper
        spr('glow', 0, 2, p[0] + w / 2, p[1] - 8 * z, w * 1.9, h * 1.5, .1 + .32 * warm[i] + .02 * Math.sin(t * 1.4 + i), 1);
        const c0 = at((a.r[0] + a.r[2]) / 2, a.r[3] + 12, .26), ph = 27 * z; pic(I.plate, c0[0], c0[1] + ph * .5, ph, 1); if (I.plate) words(a.title, c0[0], c0[1] + ph * .03, 12.4 * z, 27 * I.plate.width / I.plate.height * .74 * z); });
      let p = at(112, 268, .4); fx.save(); fx.beginPath(); fx.ellipse(p[0], p[1], 50 * z, 108 * z, 0, 0, 7); fx.clip(); api.sky(t, dt, p[0] - 52 * z, p[1] - 110 * z, 104 * z, 220 * z, z, .5); fx.restore();
      const nap = guide === 'sleep', br = 1 + (nap ? .008 : .004) * Math.sin(t * (nap ? 1.5 : 2.6)); p = at(292, 724, .72); foot(p[0], p[1], 120, z); pic(I[POSE[guide]], p[0], p[1] - Math.sin(hop * Math.PI) * 12 * z, 262 * z, 1 - side, nap ? Math.sin(t * .75) * .02 : 0, br);
      const stay = 1 - side; if (stay < .02) { big(t); return; } p = at(1086, 736, .74); if (stay > .9) foot(p[0], p[1], 120, z); pic(I.easel, p[0], p[1], 214 * z, stay); p = at(930, 744, .8); if (I.sign) { if (stay > .9) foot(p[0], p[1], 90, z); pic(I.sign, p[0], p[1], 150 * z, stay); if (stay > .9) { const b = api.signBox, w = 150 * I.sign.width / I.sign.height * z, y0 = p[1] - 150 * z * (1 - b[1]), f = 12 * z; ['All', 'drawings are', 'welcome!'].forEach((l, i) => words(l, p[0] + (b[0] - .5) * w, y0 + (i - 1) * f * 1.12, f, w * b[2])); } }
      big(t);
    }
    function big(t) { if (side > .02) { const nap = guide === 'sleep', vw = api.vw(), vh = api.vh(), tall = vw < vh, h = vh * (tall ? .3 : .6), G = I[POSE[nap ? 'calm' : guide]], x = tall ? Math.min(vw * .17, vh * .1) : Math.max(vw * .13, h * .24); pic(G, x - (1 - ease(side)) * vw * .4, vh + h * (tall ? .04 : .1) - Math.sin(hop * Math.PI) * 14, h, 1, /talk|up/.test(guide) ? Math.sin(t * 3.1) * .012 : 0, 1 + (/talk|up/.test(guide) ? .008 : .003) * Math.sin(t * 9)); }
    }
    const look = (i, p) => { const r = F[i].r, vw = api.vw(), vh = api.vh(), tall = vw < vh, W = r[2] - r[0] + 46, H = r[3] - r[1] + 60, px = Math.min(vw * (tall ? .94 : .6) / W, vh * (tall ? .5 : .66) / H) * (p ? 1.12 : 1); api.cam((r[0] + r[2]) / 2 + (p ? (p[0] - .5) * (r[2] - r[0]) * .45 : 0), (r[1] + r[3]) / 2 + (p ? (p[1] - .5) * (r[3] - r[1]) * .4 : 0), px, tall ? 0 : .06, tall ? -.05 : -.02); };
    async function open(i, inTour) { // the guide speaks about one drawing; true when nobody stopped him
      const r = ++run; foc = i; look(i); if (guide === 'sleep') pose('calm'); snd.play('click', .4); api.changed(); await wait(1100); if (r !== run) return false; let k = 0;
      for (const l of F[i].talk) { if (l === F[i].talk[F[i].talk.length - 1]) await wait(650); if (r !== run) return false; look(i, l.p); if (l.v === 'child') { pose('calm'); sw[i][1] = .5; } else pose(k++ % 2 ? 'up' : 'talk'); await snd.tell(l.t); if (r !== run) return false; pose('calm'); await wait(380); if (r !== run) return false; }
      look(i); const S = LivingThings.me(); (S.seen = S.seen || {})[F[i].id] = 1; LivingThings.save(); return true;
    }
    function close() { run++; foc = -1; tour = false; pose('calm'); snd.quiet(); api.home(); api.changed(); }
    async function start() { if (tour) return; const r = ++run; tour = true; pose('talk'); api.changed(); await snd.tell(M.tour.t); if (r !== run) return; for (let i = 0; i < F.length; i++) { const me = run + 1; if (!await open(i, true)) return; if (me !== run) return; await wait(900); if (me !== run) return; } const e = ++run; tour = false; foc = -1; api.home(); api.changed(); pose('talk'); await snd.tell(M.end.t); if (e === run) pose('sleep'); }
    async function clap() { const r = ++run, i = foc; tour = false; snd.quiet(); snd.play('clap', .7); sw[i][1] = 1.6; const q = F[i].r; for (let k = 0; k < 14; k++) parts.push({ n: 'glow', g: 2, f: 3, x: rnd(q[0] - 16, q[2] + 16), y: rnd(q[1], q[3]), vx: rnd(-12, 12), vy: rnd(-26, -8), grav: 0, l: rnd(.6, 1.5), r: rnd(10, 24), a: 0, w: 0, add: 1 }); await wait(1300); if (r !== run) return; pose('up'); await snd.tell(M.cheer.t); if (r === run) pose('calm'); }
    const bar = () => foc >= 0 ? [['ear', 'Listen again', () => open(foc)], ['clap', 'Clap', clap], ['next', 'Next drawing', () => open((foc + 1) % F.length)]] : tour ? [] : [['', 'Take the tour', start]];
    function tap(x, y) {
      if (foc >= 0) { const r = F[foc].r; if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) { sw[foc][1] = .9; snd.play('paper', .4); } return; }
      const i = F.findIndex(a => x > a.r[0] - 24 && x < a.r[2] + 24 && y > a.r[1] - 26 && y < a.r[3] + 24); if (x > 885 && x < 976 && y > 588) { snd.play('click', .4); snd.say(M.sign); return; }
      if (x > 225 && x < 360 && y > 470) { const r = ++run; if (guide === 'sleep') { pose('talk'); snd.tell(M.hello.t).then(() => { if (r === run) pose('calm'); }); } else { hop = 1; start(); } return; }
      if (i >= 0) { tour = false; open(i); return; } if (x > 1015 && x < 1160 && y > 515) { const r = ++run; snd.play('paper', .5); snd.tell(M.easel).then(() => wait(300)).then(() => { if (r === run) snd.say(M.easel2); }); return; }
      if (x < 195 && y > 110 && y < 425) snd.say(api.night());
    }
    return { load, draw, tap, bar, back: () => { if (foc >= 0 || tour) { close(); return true; } return false; }, reset: () => { run++; foc = -1; tour = false; guide = 'sleep'; gT = 0; side = 0; }, leave: () => { run++; snd.quiet(); foc = -1; tour = false; }, state: () => ({ foc, tour, guide }), open, start };
  }

  /* ---- the TV: a paper theatre ---- */
  function LivingTV(api) {
    const { snd } = api, C = document.createElement('canvas'), G = C.getContext('2d'); C.width = 960; C.height = 690; let on = false, run = 0, sc = -1, t0 = 0, now = 0, prev = null, noise = 0, over = false, ask = null; const W = 960, H = 690;
    const load = () => Promise.all(['t_night', 't_kitchen', 't_snowin', 't_day', 'man1', 'man2', 'man3', 'man4', 'pot', 'cat', 'star', 'steam'].map(img));
    const pic = (k, x, y, h, rot, sx, sy, al) => { const i = I[k]; if (!i) return; const w = h * i.width / i.height; G.save(); G.globalAlpha = al ?? 1; G.translate(x, y); G.rotate(rot || 0); G.scale(sx ?? 1, sy ?? 1); G.shadowColor = '#0006'; G.shadowBlur = 14; G.shadowOffsetX = 7; G.shadowOffsetY = 9; G.drawImage(i, -w / 2, -h, w, h); G.restore(); }; // a paper figure throws a small shadow
    const walk = (v, a, b) => a + (b - a) * ease(v), bob = v => Math.abs(Math.sin(v * 6)) * 16, tilt = v => Math.sin(v * 6) * .07;
    function snow(v, wind, num) { const S = api.pics().snow; if (!S) return; for (let i = 0; i < num; i++) { const q = 22 + i * 7 % 26, u = (v * (.12 + i % 5 * .03) * (wind ? 2 : 1) + i * .137) % 1, x = ((i * .618 + (wind ? u * .9 : Math.sin(v + i) * .02)) % 1) * W; G.globalAlpha = .95; G.drawImage(S, (i % 4) * S.width / 4, (i >> 2) % 3 * S.height / 4, S.width / 4, S.height / 4, x, u * (H + 40) - 40, q, q); } G.globalAlpha = 1; }
    const act = [v => { const w = v / 2.4; pic('man1', walk(w, 1080, 520), 640 - (w < 1 ? bob(v) : 0), 400, w < 1 ? tilt(v) : Math.sin(v * 2.2) * .025, 1, 1 + .02 * Math.sin(v * 3)); snow(v, 0, 22); },
      v => { const w = v / 2.2; pic('man2', walk(w, -180, 340), 640 - (w < 1 ? bob(v) : 0), 400, w < 1 ? tilt(v) : Math.sin(v * 4) * .05); pic('pot', 640, 646 - Math.max(0, 1 - (v - 2.4) / .5) * 700, 230, v > 3 ? Math.sin(v * 5) * .03 : 0); if (v > 3.2) for (let k = 0; k < 3; k++) { const u = (v * .3 + k / 3) % 1; pic('steam', 640 + Math.sin(u * 6 + k) * 22, 420 - u * 240, 90 + u * 80, 0, 1, 1, Math.sin(u * Math.PI) * .9); } },
      v => { const m = ease((v - 2) / 4); pic('pot', 690, 646, 230, Math.sin(v * 7) * .04); for (let k = 0; k < 5; k++) { const u = (v * .34 + k / 5) % 1; pic('steam', 150 + k * 165 + Math.sin(u * 5 + k) * 30, 560 - u * 420, 110 + u * 110, 0, 1, 1, Math.sin(u * Math.PI) * .85); } if (v < 1.6) pic('man2', 360, 640, 400, Math.sin(v * 5) * .04); else pic('man3', 360 + Math.sin(v * 20) * 3, 646, 330, 0, 1 + m * .16, 1 - m * .22); },
      v => { const j = Math.min(1, v / 1.1), back = ease((v - 4) / 2); pic('cat', 190 + walk(v / 1.1, -260, 40), 640 - Math.sin(j * Math.PI) * 260, 190, (1 - j) * -.5); if (back < 1) pic('man3', 520, 646, 330, 0, 1.16 - back * .16, .78 + back * .4, 1 - Math.max(0, back - .7) / .3); if (back > .7) pic('man1', 520, 640, 400, 0, 1, 1, (back - .7) / .3); snow(v, 1, 46); },
      v => { pic('man4', 500, 640 - bob(v * .55) * 1.3, 410, Math.sin(v * 3.3) * .06); pic('cat', walk(v / 2, 1100, 770), 646 - (v < 2 ? bob(v) : 0), 180, v < 2 ? tilt(v) : Math.sin(v * 2) * .04); }];
    function page(k, v) { const b = I[k < 0 ? 't_night' : STORY.scenes[k].bg]; if (b) { const q = 1.05 + .02 * Math.sin(v * .4), r = Math.max(W / b.width, H / b.height) * q; G.globalAlpha = 1; G.drawImage(b, W / 2 - b.width * r / 2 + Math.sin(v * .3) * 8, H / 2 - b.height * r / 2, b.width * r, b.height * r); }
      if (k >= 0) { act[k](v); return; } for (let i = 0; i < 5; i++) pic('star', 130 + i * 175, 190 + (i % 2) * 40 + Math.sin(v * 2 + i) * 9, 80, Math.sin(v * 1.6 + i) * .2); snow(v, 0, 14); G.fillStyle = '#fff8ec'; G.strokeStyle = '#1c2350'; G.lineWidth = 16; G.lineJoin = 'round'; G.textAlign = 'center'; G.textBaseline = 'middle'; for (const [l, y, f] of [['The Hungry', 330, 104], ['Snowman', 440, 104], [STORY.by, 560, 52]]) { G.font = `900 ${f}px Nunito,sans-serif`; G.strokeText(l, W / 2, y); G.fillText(l, W / 2, y); } }
    function paint(t, dt) { // the picture on the glass
      now += dt; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.fillStyle = '#1c2350'; G.fillRect(0, 0, W, H); const v = now - t0; page(sc, v); if (prev && v < .7) { const k = ease(v / .7); G.save(); G.translate(-k * W * 1.1, k * 40); G.rotate(-k * .12); G.globalAlpha = 1; G.drawImage(prev, 0, 0); G.restore(); } // the old sheet of paper is pulled away
      noise = Math.max(0, noise - dt * 1.3); if (noise > 0) { const f = api.pics().frost_pane || api.pics().snow2; if (f) { G.globalAlpha = Math.min(1, noise * 1.4); G.fillStyle = '#20242e'; G.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) G.drawImage(f, Math.random() * f.width * .5, Math.random() * f.height * .5, f.width * .5, 26, -20, i * 80 + Math.random() * 40, W + 40, 34 + Math.random() * 40); } }
      G.globalAlpha = 1; return C;
    }
    const go = k => { prev = prev || document.createElement('canvas'); prev.width = W; prev.height = H; prev.getContext('2d').drawImage(C, 0, 0); sc = k; t0 = now; };
    function promptTV(r, opts) {
      return new Promise(done => {
        ask = {
          opts: opts.map(([label, good]) => ['', label, () => {
            if (r !== run) return;
            if (good) {
              ask = null; snd.play('note', .6, 1.4); snd.say('Very good!'); api.changed();
              setTimeout(() => { if (r === run) done(true); }, 900);
            } else {
              snd.play('bounce', .45, .85); snd.say('Good try!');
            }
          }, ''])
        };
        api.changed();
      });
    }
    async function play() {
      const r = ++run; on = true; over = false; ask = null; sc = -1; t0 = now; prev = null; noise = 1.3; api.watch(true); snd.quiet(); snd.play('click', .6); snd.play('crackle', .5); api.changed();
      await Promise.all([Promise.race([load(), wait(9000)]), wait(1400)]); if (r !== run) return;
      await snd.tell(TV.title.t); await wait(450);
      for (let k = 0; k < STORY.scenes.length; k++) {
        if (r !== run) return; go(k); snd.play('paper', .5); await wait(k === 0 ? 1300 : 950);
        for (const l of STORY.scenes[k].say) { if (r !== run) return; await snd.tell(l.t); if (r !== run) return; await wait(380); }
        if (k === 2) { await promptTV(r, [['Open the window!', true], ['More soup!', false]]); if (r !== run) return; }
        else if (k === 4) { await promptTV(r, [['Cold ice cream', true], ['Hot soup', false]]); if (r !== run) return; }
        else await wait(k === 3 ? 900 : 300);
      }
      if (r !== run) return; over = true; ask = null;
      const S = LivingThings.me();
      if (!S.story) { S.story = 1; if (!LivingCloud.on) S.coins = (S.coins || 0) + 2; LivingThings.save(); }
      snd.play('clap', .6); api.changed();
    }
    function stop() { if (!on) return false; run++; on = false; over = false; ask = null; snd.quiet(); snd.play('click', .5); api.watch(false); api.changed(); return true; }
    return { load, play, stop, back: stop, paint, on: () => on, leave: () => { run++; on = false; over = false; ask = null; }, bar: () => ask ? ask.opts : over ? [['ear', 'Watch again', play]] : [], isNew: () => !LivingThings.me().story, state: () => ({ on, sc, over, ask: !!(ask && ask.opts), run }), jump: (k, v) => { sc = k; t0 = now - (v || 3); prev = null; noise = 0; } };
  }

  /* ---- the puzzle box: 12 big pieces ---- */
  function LivingPuzzle(api) {
    const { snd } = api, box = document.getElementById('puz'), cv = box.querySelector('canvas'), x = cv.getContext('2d'), say = document.getElementById('pw'); let on = false, P = [], B = null, cur = null, hand = null, D = 1, vw = 0, vh = 0, shine = 0, over = false, raf = 0, run = 0;
    const S = () => { const s = LivingThings.me(); return s.puz = s.puz || { i: 0, done: [] }; }, tab = (i, j, k) => ((i * 7 + j * 13 + k * 5) % 2 ? 1 : -1);
    function edge(c, ax, ay, bx, by, d) { // one side of a jigsaw piece
      if (!d) { c.lineTo(bx, by); return; } const dx = bx - ax, dy = by - ay, nx = dy * d, ny = -dx * d, p = (u, v) => [ax + dx * u + nx * v, ay + dy * u + ny * v]; c.lineTo(...p(.37, 0)); c.bezierCurveTo(...p(.44, .02), ...p(.40, .09), ...p(.37, .13)); c.bezierCurveTo(...p(.31, .27), ...p(.69, .27), ...p(.63, .13)); c.bezierCurveTo(...p(.60, .09), ...p(.56, .02), ...p(.63, 0)); c.lineTo(bx, by);
    }
    function shape(c, p, w, h) { const { i, j } = p, { nx, ny } = B; c.beginPath(); c.moveTo(0, 0); edge(c, 0, 0, w, 0, j ? -tab(i, j - 1, 1) : 0); edge(c, w, 0, w, h, i < nx - 1 ? tab(i, j, 0) : 0); edge(c, w, h, 0, h, j < ny - 1 ? tab(i, j, 1) : 0); edge(c, 0, h, 0, 0, i ? -tab(i - 1, j, 0) : 0); c.closePath(); }
    function close() { const i = I[cur.id], c = cur.c; if (!i || !c) return i; if (cur.pic) return cur.pic; const k = document.createElement('canvas'), w = i.width * c[2], h = i.height * c[3]; k.width = w; k.height = h; k.getContext('2d').drawImage(i, i.width * c[0], i.height * c[1], w, h, 0, 0, w, h); return cur.pic = k; }
    function lay() {
      vw = innerWidth; vh = innerHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = vw * D; cv.height = vh * D; const im = close(); if (!im) return; const r = im.width / im.height, tall = vw < vh, nx = r > 1 ? 4 : 3, ny = r > 1 ? 3 : 4, top = tall ? 92 : vh < 480 ? 14 : 86, foot = vh < 480 ? 66 : 96;
      let h = tall ? vh * .47 : vh - top - foot, w = h * r; if (w > vw * (tall ? .9 : .5)) { w = vw * (tall ? .9 : .5); h = w / r; } B = { x: (vw - w) / 2, y: tall ? top : top + (vh - top - foot - h) / 2, w, h, nx, ny, pw: w / nx, ph: h / ny };
      const pad = Math.max(B.pw, B.ph) * .3, order = P.length ? P : Array.from({ length: 12 }, (_, k) => ({ i: k % nx, j: Math.floor(k / nx), k, s: 1, x: 0, y: 0, in: S().done.includes(k), hx: 0, hy: 0 })); if (!P.length) { P = order; const m = P.map((_, k) => k).sort(() => Math.random() - .5); P.forEach((p, k) => p.home = m[k]); }
      const free = []; if (tall) { const y0 = B.y + B.h + (vh < 700 ? 52 : 74), rows = 3, cols = 4, ch = (vh - y0 - 8) / rows; for (let k = 0; k < 12; k++) free.push([vw * (k % cols + .5) / cols, y0 + ch * (Math.floor(k / cols) + .5), Math.min(1, vw / cols / (B.pw * 1.45), ch / (B.ph * 1.45))]); }
      else { const m = B.x - 10, cols = 2, rows = 3, y0 = vh < 480 ? 76 : 100, ch = (vh - y0 - 12) / rows; for (let k = 0; k < 12; k++) { const L = k < 6, q = k % 6; free.push([(L ? 34 : vw - m + 6) + (m - 40) * (q % cols + .5) / cols, y0 + ch * (Math.floor(q / cols) + .5), Math.min(1, (m - 40) / cols / (B.pw * 1.5), ch / (B.ph * 1.5))]); } }
      for (const p of P) { const f = free[p.home]; p.hx = f[0]; p.hy = f[1]; p.hs = Math.max(f[2], 56 / Math.min(B.pw, B.ph)); if (p.hs > 1) p.hs = 1; if (!p.in) { p.x = p.hx; p.y = p.hy; p.s = p.hs; } else { p.x = B.x + (p.i + .5) * B.pw; p.y = B.y + (p.j + .5) * B.ph; p.s = 1; }
        const c = document.createElement('canvas'); c.width = (B.pw + pad * 2) * D; c.height = (B.ph + pad * 2) * D; const g2 = c.getContext('2d'); g2.scale(D, D); g2.translate(pad, pad); shape(g2, p, B.pw, B.ph); g2.save(); g2.clip(); g2.drawImage(im, -p.i * B.pw, -p.j * B.ph, B.w, B.h); shape(g2, p, B.pw, B.ph); g2.lineWidth = 3; g2.strokeStyle = '#ffffff70'; g2.stroke(); g2.restore(); g2.lineWidth = 1.2; g2.strokeStyle = '#5a3a2255'; g2.stroke(); p.c = c; p.pad = pad; }
      show();
    }
    const show = () => { const w = cur.word.split(' '), m = over ? w.length : Math.floor(P.filter(p => p.in).length / 12 * w.length); say.innerHTML = w.map((q, i) => `<b class="${i < m ? 'on' : ''}">${q}</b>`).join(' '); say.style.top = B.y + B.h + (vh < 480 ? 6 : 14) + 'px'; say.className = over ? 'all' : ''; if (vw > vh) { say.style.left = B.x - 6 + 'px'; say.style.width = B.w + 12 + 'px'; } else say.style.left = say.style.width = ''; };
    function draw(still) {
      if (!on) return; const T = I.p_table; x.setTransform(D, 0, 0, D, 0, 0); if (T) { const r = Math.max(vw / T.width, vh / T.height); x.drawImage(T, vw / 2 - T.width * r / 2, vh / 2 - T.height * r / 2, T.width * r, T.height * r); }
      x.fillStyle = '#fff8ec'; x.shadowColor = '#0008'; x.shadowBlur = 16; x.fillRect(B.x - 7, B.y - 7, B.w + 14, B.h + 14); x.shadowBlur = 0; x.globalAlpha = .2; x.drawImage(close(), B.x, B.y, B.w, B.h); x.globalAlpha = 1;
      for (const p of [...P].sort((a, b) => (b.in - a.in) || (a === hand) - (b === hand))) { if (p !== hand) { const tx = p.in ? B.x + (p.i + .5) * B.pw : p.hx, ty = p.in ? B.y + (p.j + .5) * B.ph : p.hy, ts = p.in ? 1 : p.hs; p.x += (tx - p.x) * .24; p.y += (ty - p.y) * .24; p.s += (ts - p.s) * .24; } else p.s += (1.06 - p.s) * .3; x.save(); x.translate(p.x, p.y); x.scale(p.s, p.s); if (!p.in) { x.shadowColor = '#0009'; x.shadowBlur = (p === hand ? 20 : 8) * D; x.shadowOffsetY = (p === hand ? 12 : 4) * D; } x.drawImage(p.c, -B.pw / 2 - p.pad, -B.ph / 2 - p.pad, B.pw + p.pad * 2, B.ph + p.pad * 2); x.restore(); }
      if (over) { x.save(); x.beginPath(); x.rect(B.x, B.y, B.w, B.h); x.clip(); x.globalAlpha = Math.min(1, shine); x.drawImage(close(), B.x, B.y, B.w, B.h); const Gl = api.pics().glow; shine += .02; if (Gl) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.max(0, 1 - Math.abs(shine - 1)); x.drawImage(Gl, 0, 0, Gl.width / 2, Gl.height / 2, B.x - B.w * .6 + shine * B.w * .6, B.y - B.h * .3, B.w, B.h * 1.6); } x.restore(); x.globalAlpha = 1; }
      if (still !== true) raf = requestAnimationFrame(draw);
    }
    const hit = (a, b) => { let best = null, bd = 1e9; for (const p of P) if (!p.in) { const r = Math.max(34, Math.max(B.pw, B.ph) * p.s * .62), d = Math.hypot(a - p.x, b - p.y); if (d < r && d < bd) { bd = d; best = p; } } return best; };
    cv.onpointerdown = e => { if (over || hand) return; const p = hit(e.clientX, e.clientY); if (!p) return; hand = p; hand.id = e.pointerId; hand.dx = p.x - e.clientX; hand.dy = p.y - e.clientY - (e.pointerType === 'touch' ? 26 : 0); try { cv.setPointerCapture(e.pointerId); } catch (q) {} p.x = e.clientX + p.dx; p.y = e.clientY + p.dy; snd.play('paper', .25, 1.5); };
    cv.onpointermove = e => { if (!hand || hand.id !== e.pointerId) return; hand.x = e.clientX + hand.dx; hand.y = e.clientY + hand.dy; };
    cv.onpointerup = cv.onpointercancel = e => { if (!hand || hand.id !== e.pointerId) return; const p = hand; hand = null; const d = Math.hypot(p.x - (B.x + (p.i + .5) * B.pw), p.y - (B.y + (p.j + .5) * B.ph)); if (e.type === 'pointerup' && d < Math.min(B.pw, B.ph) * .55) { p.in = true; S().done.push(p.k); LivingThings.save(); snd.play('click', .8, 1 + S().done.length * .05); show(); if (P.every(q => q.in)) finish(); } else snd.play('flutter', .25, 1.5); };
    async function finish() { const r = ++run; over = true; shine = 0; show(); snd.play('note', .6, 1.25); setTimeout(() => snd.play('note', .5, 1.5), 180); S().i = (S().i + 1) % PUZ.length; S().done = []; LivingThings.save(); api.changed(); await wait(900); if (r !== run) return; await snd.tell(PL.done); await wait(200); if (r === run) snd.voice(cur.word); }
    async function open() { const r = ++run; on = true; over = false; P = []; cur = PUZ[S().i % PUZ.length]; api.changed(); snd.play('door', .4, 1.4); await Promise.all([img('p_table'), img(cur.id)]); if (r !== run || !I[cur.id]) { if (r === run) stop(); return; } lay(); box.classList.add('on'); cancelAnimationFrame(raf); draw(); snd.say(PL.hello); }
    function stop() { if (!on) return false; run++; on = false; hand = null; cancelAnimationFrame(raf); box.classList.remove('on'); snd.quiet(); snd.play('door', .35, 1.2); api.changed(); return true; }
    addEventListener('resize', () => { if (on && cur && I[cur.id]) { hand = null; lay(); } });
    return { open, stop, back: stop, on: () => on, bar: () => over ? [['ear', 'Listen again', () => snd.voice(cur.word)], ['next', 'Next puzzle', open]] : [], draw, state: () => ({ on, over, cur: cur && cur.id, in: P.filter(p => p.in).length, P, B }) };
  }
  Object.assign(window, { LivingMuseum, LivingTV, LivingPuzzle, LivingStories: { lines, voices, ART6, STORY } });
})();
