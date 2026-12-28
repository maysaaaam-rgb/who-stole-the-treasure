/* The museum with the pupils' own drawings. This file loads after stories.js and takes the place of its museum. Nothing else in the clubhouse changes.
   Three example drawings stay. The other frames are empty until the teacher says yes to a drawing (island/js/club-art.js).
   Names: a child's first name and class come only from the cloud, only with a pupil's code. No code = a demo that stays on this device.
   The cloud part is sql/club_art.sql. While it is not switched on, a pupil sees the examples and the empty frames, and there is no "send" button. */
(() => {
  const ML = window.MuseumLines, g = (t, p) => ({ v: 'guide', t, p }), c = (t, p) => ({ v: 'child', t, p }), SAYS = g('The artist says:');
  const EX = [
    { id: 'm_robot', r: [363, 193, 523, 305], title: 'My robot', word: 'My robot can clean my room.', talk: [g('This is a very important robot.'), g('It has three arms. Why three?'), g('One arm is for cleaning.', [.25, .5]), g('Two arms are for cake.', [.75, .45]), SAYS, c('My robot can clean my room.'), g('I need this robot.')] },
    { id: 'm_moon', r: [379, 392, 504, 556], title: 'Sleepy moon', word: 'The moon is round and sleepy.', talk: [g('The moon is wearing pyjamas.', [.5, .6]), g('That is right. It works all night.'), SAYS, c('The moon is round and sleepy.'), g('Please be quiet. Do not wake the moon.', [.5, .35])] },
    { id: 'm_potato', r: [895, 392, 1020, 556], title: 'Big potato', word: 'Potatoes grow in the soil.', talk: [g('This is a potato. It is bigger than the house.', [.5, .55]), g('The museum is very proud.'), SAYS, c('Potatoes grow in the soil.'), g('Yes. This one needs a lot of soil.'), g('And a lot of butter.')] }
  ];
  const M = { hello: g('Good evening. Welcome to the museum.'), tap: 'Tap a picture.', tour: g('Please follow me. Be very quiet.'), cheer: g('Thank you. The artist is happy.'), end: g('The tour is finished. I need a nap.'), sign: 'All drawings are welcome!', easel: 'This place is for your drawing.', easel2: 'Show your drawing to your teacher.' };
  const R = [[363, 193, 523, 305], [618, 193, 782, 305], [875, 193, 1038, 305], [379, 392, 504, 556], [637, 392, 761, 556], [895, 392, 1020, 556]], HOLE = [1, 2, 4]; // the six painted frames; the first room keeps the examples in 0, 3 and 5
  const I = {}, wait = ms => new Promise(r => setTimeout(r, ms)), img = (k, first) => new Promise(ok => { if (I[k]) { ok(); return; } livingPic('art/' + k + '.webp', i => { I[k] = i; ok(); }, ok, first); });
  livingPic('hw/crayon.webp', i => { I.crayon = i; });
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };

  /* ---- the drawings: from the cloud with a code, from this device in the demo ---- */
  const L = LivingThings, CODE = L.CODE, here = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = new URLSearchParams(location.search), CFG = window.SUPABASE_CONFIG || {}, URL0 = (here && Q.get('cloud')) || CFG.url || '', KEY = CFG.anonKey || 'pretend';
  const DEMO = 'mender_art_demo', OUT = 'mender_art_out' + L.TAIL, isPic = u => /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(u || '');
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  async function call(name, args) { // {off:1} = this part of the cloud is not switched on; null = no internet
    if (!URL0) return null; const a = new AbortController(), t = setTimeout(() => a.abort(), 20000);
    try { const r = await fetch(URL0 + '/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ p_code: CODE, ...args }), signal: a.signal }); return r.status === 404 ? { off: 1 } : r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(t); }
  }
  let kids = [], mine = null, live = !CODE, at0 = 0, onKids = () => {}; const pics = {};
  async function fetchKids(force) {
    if (!CODE) { const d = get(DEMO, []); kids = d.filter(q => q.status === 'approved').reverse(); mine = d.length ? d[d.length - 1] : null; onKids(); return; }
    if (!force && Date.now() - at0 < 15000) return; at0 = Date.now(); const o = await call('club_art_list'); if (!o) return; if (o.off || !o.ok) { live = false; onKids(); return; } live = true; kids = o.art || []; mine = o.mine || null; for (const id in pics) if (!kids.some(k => k.id === id)) delete pics[id]; onKids();
  }
  function face(k) { // the photo of one drawing, only when its frame is on the screen
    const p = pics[k.id]; if (p) return p.i || null; const o = pics[k.id] = { i: null };
    (async () => { const u = CODE ? await call('club_art_photo', { p_id: k.id }) : k.photo; if (!isPic(u)) { if (u === null) setTimeout(() => { if (pics[k.id] === o) delete pics[k.id]; }, 8000); return; } const i = new Image(); i.src = u; try { await i.decode(); o.i = i; } catch (e) {} })(); return null;
  }
  const rooms = () => kids.length <= 3 ? 1 : 1 + Math.ceil((kids.length - 3) / 6); let told = Math.floor(Math.random() * 3);
  function hang(k) { const l = (k.lines && k.lines.length ? k.lines : [ML.OPEN[0], ML.CLOSE[0]]).map(t => g(String(t))), end = l.length > 1 ? l.pop() : null; return { id: 'kid', kid: k, title: k.name + (k.cls ? ', ' + k.cls : ''), talk: [...l, ...(k.sentence ? [SAYS, c(k.sentence)] : []), ...(end ? [end] : [])] }; }
  function slots(n) { // what hangs in the six frames of room n
    const F = [], own = n === 0 ? kids.slice(0, 3) : kids.slice(3 + (n - 1) * 6, 9 + (n - 1) * 6); let e = 0, j = 0;
    for (let i = 0; i < 6; i++) { let a; if (n === 0 && !HOLE.includes(i)) a = { ...EX[e++] }; else { const k = own[j++]; a = k ? hang(k) : { id: 'empty', empty: 1, title: 'Your place?', talk: [] }; } a.r = R[i]; F.push(a); } return F;
  }

  /* ---- the museum ---- */

  function LivingMuseum(api) {
    const { fx, at, spr, snd, parts, rnd } = api; let page = 0, F = slots(0); let foc = -1, run = 0, guide = 'sleep', gT = 0, tour = false, hop = 0, base = null, warm = F.map(() => 0), sw = F.map(() => [0, 0]), side = 0;
    const load = first => (fetchKids(), Promise.all([...EX.map(a => a.id), 'plate', 'easel', 'sign', 'guide1', 'guide2', 'guide3', 'guide4'].map(k => img(k, first)))), POSE = { sleep: 'guide1', calm: 'guide2', talk: 'guide3', up: 'guide4' };
    const pose = p => { if (guide === 'sleep' && p !== 'sleep') hop = 1; guide = p; gT = 0; };
    function pic(i, x, y, h, al, rot, sy) { if (!i) return; const w = h * i.width / i.height; fx.save(); fx.globalAlpha = al * api.dim(); fx.translate(x, y); if (rot) fx.rotate(rot); if (sy) fx.scale(1, sy); fx.drawImage(i, -w / 2, -h, w, h); fx.restore(); }
    function foot(x, y, w, z) { const k = api.shadow(); if (k) { fx.globalAlpha = .6 * api.dim(); fx.drawImage(k, x - w * .62 * z, y - 12 * z, w * 1.24 * z, 24 * z); } }
    const words = (t, x, y, f, max) => { fx.globalAlpha = api.dim(); fx.fillStyle = '#3b2a1a'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${f}px Nunito,sans-serif`; const w = fx.measureText(t).width; if (w > max) fx.font = `900 ${f * max / w}px Nunito,sans-serif`; fx.fillText(t, x, y); };
    function draw(t, dt, z) {
      gT += dt; hop = Math.max(0, hop - dt * 2.2); if (guide === 'calm' && gT > 40 && foc < 0) guide = 'sleep'; side += ((foc >= 0 ? 1 : 0) - side) * (1 - Math.exp(-dt * 4));
      F.forEach((a, i) => { const p = at(a.r[0], a.r[1], .25), q = at(a.r[2], a.r[3], .25), w = q[0] - p[0], h = q[1] - p[1], im = a.kid ? face(a.kid) : a.empty ? null : I[a.id]; warm[i] += ((foc === i ? 1 : 0) - warm[i]) * (1 - Math.exp(-dt * 3)); const S = sw[i]; S[1] += (-90 * S[0] - 5 * S[1]) * dt; S[0] += S[1] * dt; if (!im && !a.empty && !a.kid) return;
        fx.save(); fx.globalAlpha = api.dim(); fx.beginPath(); fx.rect(p[0], p[1], w, h); fx.clip(); if (a.empty || a.kid) { fx.fillStyle = '#f3e7cf'; fx.fillRect(p[0], p[1], w, h); } // cream paper: the whole drawing is always seen, never cut
        if (im) { const k = (a.kid ? Math.min(w * .94 / im.width, h * .94 / im.height) : Math.max(w / im.width, h / im.height)) * (1 + Math.abs(S[0]) * .3), iw = im.width * k, ih = im.height * k; fx.translate(p[0] + w / 2, p[1] + h / 2); fx.rotate(S[0]); fx.drawImage(im, -iw / 2, -ih / 2, iw, ih); }
        else if (a.empty) { fx.setLineDash([7 * z, 6 * z]); fx.lineWidth = 2 * z; fx.strokeStyle = '#b9966a'; fx.strokeRect(p[0] + 10 * z, p[1] + 10 * z, w - 20 * z, h - 20 * z); fx.setLineDash([]); if (I.crayon) { const ch = Math.min(w, h) * .5, cw = ch * I.crayon.width / I.crayon.height; fx.globalAlpha *= .8; fx.translate(p[0] + w / 2, p[1] + h / 2 + Math.sin(t * 1.3 + i) * 3 * z); fx.rotate(Math.sin(t * .8 + i) * .05); fx.drawImage(I.crayon, -cw / 2, -ch / 2, cw, ch); } } fx.restore();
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
    async function open(i, inTour) { if (F[i].empty) F[i].talk = [g(ML.EMPTY[(told++) % 3])]; // the guide speaks about one drawing; true when nobody stopped him
      const r = ++run; foc = i; look(i); if (guide === 'sleep') pose('calm'); snd.play('click', .4); api.changed(); await wait(1100); if (r !== run) return false; let k = 0;
      for (const l of F[i].talk) { if (l === F[i].talk[F[i].talk.length - 1]) await wait(650); if (r !== run) return false; look(i, l.p); if (l.v === 'child') { pose('calm'); sw[i][1] = .5; } else pose(k++ % 2 ? 'up' : 'talk'); await snd.tell(l.t); if (r !== run) return false; pose('calm'); await wait(380); if (r !== run) return false; }
      look(i); const S = LivingThings.me(); if (!F[i].empty) { (S.seen = S.seen || {})[F[i].kid ? 'kid_' + F[i].kid.id : F[i].id] = 1; LivingThings.save(); } return true;
    }
    function close() { run++; foc = -1; tour = false; pose('calm'); snd.quiet(); api.home(); api.changed(); }
    async function start() { if (tour) return; const r = ++run; tour = true; pose('talk'); api.changed(); await snd.tell(M.tour.t); if (r !== run) return; for (let i = 0; i < F.length; i++) { if (F[i].empty) continue; const me = run + 1; if (!await open(i, true)) return; if (me !== run) return; await wait(900); if (me !== run) return; } const e = ++run; tour = false; foc = -1; api.home(); api.changed(); pose('talk'); await snd.tell(M.end.t); if (e === run) pose('sleep'); }
    async function clap() { const r = ++run, i = foc; tour = false; snd.quiet(); snd.play('clap', .7); sw[i][1] = 1.6; const q = F[i].r; for (let k = 0; k < 14; k++) parts.push({ n: 'glow', g: 2, f: 3, x: rnd(q[0] - 16, q[2] + 16), y: rnd(q[1], q[3]), vx: rnd(-12, 12), vy: rnd(-26, -8), grav: 0, l: rnd(.6, 1.5), r: rnd(10, 24), a: 0, w: 0, add: 1 }); await wait(1300); if (r !== run) return; pose('up'); await snd.tell(M.cheer.t); if (r === run) pose('calm'); }
    const bar = () => foc >= 0 ? [['ear', 'Listen again', () => open(foc)], ['clap', 'Clap', clap], ['next', 'Next drawing', () => open(after(foc))]].slice(F[foc].empty ? 2 : 0).concat(F[foc].empty && Send.ok() ? [['', 'Send my drawing', () => Send.open()]] : []) : tour ? [] : [['', 'Take the tour', start], ...(rooms() > 1 ? [['', 'Next room', turn, 'soft']] : []), ...(Send.ok() ? [['', 'Send my drawing', () => Send.open(), 'soft']] : [])];
    const after = i => { for (let k = 1; k <= 6; k++) if (!F[(i + k) % 6].empty) return (i + k) % 6; return i; }, turn = () => { run++; snd.play('paper', .6); page = (page + 1) % rooms(); F = slots(page); sw.forEach(q => { q[1] = .7; }); api.changed(); };
    onKids = () => { if (foc >= 0 || tour) return; page = Math.min(page, rooms() - 1); F = slots(page); api.changed(); };
    function tap(x, y) {
      if (foc >= 0) { const r = F[foc].r; if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) { sw[foc][1] = .9; snd.play('paper', .4); } return; }
      const i = F.findIndex(a => x > a.r[0] - 24 && x < a.r[2] + 24 && y > a.r[1] - 26 && y < a.r[3] + 24); if (x > 885 && x < 976 && y > 588) { snd.play('click', .4); snd.say(ML.SIGN); return; }
      if (x > 225 && x < 360 && y > 470) { const r = ++run; if (guide === 'sleep') { pose('talk'); snd.tell(M.hello.t).then(() => { if (r === run) pose('calm'); }); } else { hop = 1; start(); } return; }
      if (i >= 0) { tour = false; open(i); return; } if (x > 1015 && x < 1160 && y > 515) { const r = ++run; snd.play('paper', .5); snd.tell(M.easel).then(() => wait(200)).then(() => { if (r === run && Send.ok()) Send.open(); else if (r === run) snd.say(M.easel2); }); return; }
      if (x < 195 && y > 110 && y < 425) snd.say(api.night());
    }
    return { load, draw, tap, bar, back: () => { if (foc >= 0 || tour) { close(); return true; } return false; }, reset: () => { fetchKids(); page = 0; F = slots(0); run++; foc = -1; tour = false; guide = 'sleep'; gT = 0; side = 0; }, leave: () => { run++; snd.quiet(); foc = -1; tour = false; }, state: () => ({ foc, tour, guide, page, rooms: rooms(), frames: F.map(a => a.kid ? 'kid' : a.empty ? 'empty' : a.id) }), open, start };
  }

  /* ---- a child sends a drawing: a photo, "Yes, send it", and the teacher sees it first ---- */
  const Send = (() => {
    const css = document.createElement('style'); css.textContent = '#send{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#1a120ccc;padding:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none}#send>div{box-sizing:border-box;width:min(94vw,620px);max-height:calc(100dvh - 24px);overflow:auto;background:#fff8ec;color:#3b2a1a;border-radius:28px;border:4px solid #c99a3b;padding:20px 18px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;font-weight:900}#send p{margin:0;font-size:clamp(1.15rem,4.6vw,1.6rem);line-height:1.3}#send small{font-size:15px;font-weight:700;color:#6b4a2f;line-height:1.35}#send img{max-width:100%;max-height:44dvh;border-radius:10px;border:10px solid #fff;box-shadow:0 4px 16px #3b2a1a55}#send .rowb{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}#send label.blk{position:relative;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}#send label input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}#in .musend{min-width:0}@media(max-height:480px){#send img{max-height:38dvh}#send>div{gap:8px;padding:12px}}'; document.head.appendChild(css);
    const snd = window.LivingSound, ok = () => live; let box = null, busy = false;
    const close = () => { if (box) box.remove(); box = null; snd.hush(); };
    function paper(text, small, pic, btns) { // one paper: words, a picture and some wooden buttons
      if (!box) { box = document.createElement('div'); box.id = 'send'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Send my drawing'); document.body.appendChild(box); } const d = document.createElement('div'); box.replaceChildren(d);
      const p = document.createElement('p'); p.textContent = text; d.appendChild(p); if (pic) { const i = new Image(); i.src = pic; i.alt = 'My drawing'; d.appendChild(i); } if (small) { const s = document.createElement('small'); s.textContent = small; d.appendChild(s); }
      const r = document.createElement('div'); r.className = 'rowb'; d.appendChild(r); for (const [t, f, cls, file] of btns) { const b = document.createElement(file ? 'label' : 'button'); b.className = 'blk ' + (cls || ''); const s = document.createElement('span'); s.textContent = t; b.appendChild(s); if (file) { const n = document.createElement('input'); n.type = 'file'; n.accept = 'image/*'; n.setAttribute('aria-label', t); n.onchange = () => n.files[0] && f(n.files[0]); b.appendChild(n); } else b.onclick = f; r.appendChild(b); }
    }
    async function shrink(src) { // a new small picture: hidden photo data (place, phone) does not go with it
      const i = new Image(), u = typeof src === 'string' ? src : URL.createObjectURL(src); try { i.src = u; await i.decode(); for (const [side, q] of [[900, .8], [760, .76], [640, .7], [520, .62]]) { const k = Math.min(1, side / Math.max(i.naturalWidth, i.naturalHeight)), v = document.createElement('canvas'); v.width = Math.max(1, Math.round(i.naturalWidth * k)); v.height = Math.max(1, Math.round(i.naturalHeight * k)); const x = v.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, v.width, v.height); x.drawImage(i, 0, 0, v.width, v.height); const d = v.toDataURL('image/jpeg', q); if (d.length < 440000) return d; } } catch (e) {} finally { if (typeof src !== 'string') URL.revokeObjectURL(u); } return null;
    }
    function open(photo, sentence) {
      if (!live) return; if (!photo && mine && mine.status === 'pending') { status(); return; } if (photo) { ask(photo, sentence); return; }
      paper(mine && mine.status === 'approved' ? 'Your drawing is in the museum!' : mine && mine.status === 'kept' ? ML.SAFE : 'Do you want to send a drawing?', 'Take a photo of the paper only. No faces, please!', '', [['Choose a photo', f => ask(f, ''), 'gold', 1], ...(mine && mine.status === 'approved' ? [['Take it back', back, 'soft']] : []), ['Not now', close, 'soft']]);
    }
    async function ask(src, sentence) { paper('One moment, please.', '', '', []); const p = await shrink(src); if (!box) return; if (!p) { paper('This photo does not open.', 'Try another photo.', '', [['Choose a photo', f => ask(f, sentence), 'gold', 1], ['Not now', close, 'soft']]); return; }
      snd.voice('Only your drawing, please. No faces!'); paper('Send it to the museum?', 'Your teacher sees it first. Then your class can see it with your first name.', p, [['Yes, send it', () => go({ photo: p, sentence: sentence || '', unit: (L.me().hw || {}).unit || '', req: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12) }), 'gold'], ['Not now', close, 'soft']]); }
    async function go(o) {
      if (busy) return; busy = true; paper('Your drawing is on its way!', '', o.photo, []); let r;
      if (!CODE) { const d = get(DEMO, []); d.push({ id: o.req, name: 'Demo child', cls: '', sentence: o.sentence, unit: o.unit, photo: o.photo, lines: [], status: 'pending', at: Date.now() }); r = put(DEMO, d.slice(-14)) ? { ok: true } : { ok: false, error: 'full' }; }
      else { put(OUT, o); r = await call('club_art_send', { p_photo: o.photo, p_sentence: o.sentence, p_unit: o.unit, p_req: o.req }); }
      busy = false; if (!r) { if (box) paper('There is no internet now.', 'Your drawing waits on this phone. Try again later.', '', [['Try again', () => go(o), 'gold'], ['Later', close, 'soft']]); return false; }
      if (CODE) put(OUT, null); if (!r.ok) { if (box) { const T = { wait: ['Your last drawing is still waiting.', 'Your teacher will see it first.'], limit: ['Three drawings today. Wow!', 'You can send one more tomorrow.'] }[r.error] || ['Try again later.', '']; paper(T[0], T[1], '', [['OK', close, 'gold']]); } return true; }
      await fetchKids(true); if (box) { snd.play('coin', .5); snd.voice(ML.SENT[0]); paper(ML.SENT[0], ML.SENT[1], o.photo, [['OK', close, 'gold']]); } return true;
    }
    function status() { paper('Your drawing is waiting.', ML.SENT[1], '', [['OK', close, 'gold'], ['Take it back', back, 'soft']]); }
    async function back() { if (busy || !mine) return; busy = true; let r; if (!CODE) { put(DEMO, get(DEMO, []).filter(q => q.id !== mine.id)); r = { ok: true }; } else r = await call('club_art_remove', { p_id: mine.id }); busy = false; if (!r || !r.ok) { paper('Try again later.', '', '', [['OK', close, 'gold']]); return; } mine = null; await fetchKids(true); paper('You have your drawing back.', '', '', [['OK', close, 'gold']]); }
    const later = () => { const o = CODE && get(OUT, null); if (o && live && !busy && !box) go(o); }; addEventListener('online', later); // the internet came back: the same number, so it cannot arrive twice
    /* the homework book: one more button beside "Put it up", and the true words for parents */
    const page = document.getElementById('in'); if (page) new MutationObserver(() => {
      const cam = page.querySelector('#cam'), foot = page.querySelector('#foot'), shot = page.querySelector('#shot'); if (cam && foot && live && shot && /^data:image/.test(shot.getAttribute('src') || '') && !foot.querySelector('.musend')) { const b = document.createElement('button'); b.className = 'blk soft musend'; b.innerHTML = '<span>Send to the museum</span>'; b.onclick = () => { const h = L.me().hw || {}; if (mine && mine.status === 'pending') status(); else open(h.photo || shot.src, h.idea || ''); }; foot.appendChild(b); }
      const G = page.querySelector('.grown'); if (G && live && !G.dataset.art) { G.dataset.art = 1; const p = [...G.querySelectorAll('p')].find(x => /^Photo:/.test(x.textContent)); if (p) p.innerHTML = '<b>Photo:</b> the drawing stays on this phone. If the child taps "Send to the museum", the teacher sees it first. If the teacher says yes, the class can see it with the child\'s first name.'; }
    }).observe(page, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    const forget = L.forget; L.forget = () => { put(OUT, null); if (!CODE) put(DEMO, null); return forget(); }; // "Clean this phone" cleans this, too
    return { ok, open, close, later, busy: () => busy };
  })();
  window.LivingMuseum = LivingMuseum; window.MuseumKids = { again: () => fetchKids(true), kids: () => kids, total: () => EX.length + kids.length, hasNew: () => kids.some(k => !(L.me().seen || {})['kid_' + k.id]), mine: () => mine, live: () => live, send: Send };
  addEventListener('storage', e => { if (!CODE && e.key === DEMO) fetchKids(true); }); fetchKids().then(() => Send.later());
})();
