/* Close things you hold: the pop-up books and the shelf of books. Every picture is painted by Gemini (living/craft).
   Also the small kit that all close things share (library, lanterns, dressing corner, prizes, games). */
(() => {
  const I = {}, WANT = {}; // pictures, loaded once
  const path = n => /^(\.\.|https?:|data:|blob:)/.test(n) ? n : (n.includes('/') ? n : 'craft/' + n) + (/\.\w{3,4}(\?|$)/.test(n) ? '' : '.webp');
  const need = n => WANT[n] = WANT[n] || new Promise(ok => livingPic(path(n), i => { I[n] = i; ok(i); }, () => { delete WANT[n]; ok(null); }, true));
  const all = async list => { const L = ['hw/block', 'hw/block_gold', 'hw/star', 'room/coin', ...list]; for (let k = 0; ; k++) { const r = await Promise.all(L.map(need)); if (k > 1 || r.every(Boolean)) return r; await wait(1500); } }, wait = ms => new Promise(r => setTimeout(r, ms));
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, back = v => { v = Math.max(0, Math.min(1, v)); const c = 1.9; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };

  function Kit(api) {
    const { fx } = api, vw = () => api.vw(), vh = () => api.vh(), INK = '#3b2a1a';
    const tall = () => vw() < vh() * 1.05, low = () => vh() < 480;
    const big = () => vw() >= 1600 && vh() >= 900 ? 1.35 : 1; // the class board: everything is read from 4 metres
    const area = () => tall() ? { x: 10, y: 98, w: vw() - 20, h: vh() - 98 - 104 } : big() > 1 ? { x: 136, y: 20, w: vw() - 272, h: vh() - 20 - 146 } : low() ? { x: 98, y: 8, w: vw() - 196, h: vh() - 8 - 78 } : { x: 104, y: 16, w: vw() - 208, h: vh() - 16 - 112 };
    const im = n => typeof n === 'string' ? I[n] : n;
    function put(n, x, y, w, h, o = {}) { // centred on x,y
      const i = im(n); if (!i || (o.al ?? 1) <= .01) return; fx.save(); fx.globalAlpha = (o.al ?? 1) * api.dim(); fx.translate(x, y); if (o.rot) fx.rotate(o.rot); if (o.sx || o.sy) fx.scale(o.sx ?? 1, o.sy ?? 1); if (o.add) fx.globalCompositeOperation = 'lighter';
      if (o.cut) { const [a, b, c, d] = o.cut; fx.drawImage(i, a * i.width, b * i.height, c * i.width, d * i.height, -w / 2, -h / 2, w, h); } else fx.drawImage(i, -w / 2, -h / 2, w, h); fx.restore();
    }
    function fit(n, x, y, w, h, o) { const i = im(n); if (!i) return [0, 0]; const k = Math.min(w / i.width, h / i.height); put(i, x, y, i.width * k, i.height * k, o); return [i.width * k, i.height * k]; }
    function cover(n, o = {}) { const i = im(n); if (!i) return; const k = Math.max(vw() / i.width, vh() / i.height) * (o.z || 1.03); put(i, vw() / 2 + (o.x || 0), vh() * .5 + (o.y || 0), i.width * k, i.height * k, o); }
    const glow = (x, y, w, h, al) => api.spr('glow', 0, 2, x, y, w, h, al, 1);
    const shade = (x, y, w, h, al) => { const g = api.shadow(); if (g) put(g, x, y, w, h, { al: al ?? .5 }); };
    function text(s, x, y, size, max, o = {}) { // words in the middle of x,y; smaller and on more lines when there is no room
      if (!s) return 0; const n = o.lines || 1, font = f => fx.font = `900 ${f}px Nunito,sans-serif`; let f = size, L; const split = () => { font(f); const r = [''], q = String(s).split(' '); for (const w of q) { const t = r[r.length - 1] ? r[r.length - 1] + ' ' + w : w; if (fx.measureText(t).width > max && r[r.length - 1]) r.push(w); else r[r.length - 1] = t; } return r; };
      for (let k = 0; k < 24; k++) { L = split(); if (L.length <= n && Math.max(...L.map(l => fx.measureText(l).width)) <= max + 1) break; f *= .94; }
      fx.save(); fx.globalAlpha = (o.al ?? 1) * api.dim(); fx.fillStyle = o.c || INK; fx.textAlign = 'center'; fx.textBaseline = 'middle'; if (o.halo) { fx.lineJoin = 'round'; fx.lineWidth = f * .28; fx.strokeStyle = o.halo; } const lh = f * 1.2; L.forEach((l, i) => { const Y = y + (i - (L.length - 1) / 2) * lh; if (o.halo) fx.strokeText(l, x, Y); fx.fillText(l, x, Y); }); fx.restore(); return L.length * lh;
    }
    const paper = (s, x, y, size, max, o = {}) => { // words on the small wooden sign
      fx.font = `900 ${size}px Nunito,sans-serif`; const w = Math.min(max, fx.measureText(s).width + size * 2.4), h = o.h || size * 2.1; put(o.gold ? 'hw/block_gold' : 'hw/block', x, y, w, h, { al: o.al }); text(s, x, y - h * .04, size, w - size * 1.5, o); return w; };
    let hits = []; const clear = () => { hits = []; }, hot = (x, y, w, h, f, id) => hits.push({ x: x - w / 2, y: y - h / 2, w, h, f, id }), find = (x, y) => { for (let k = hits.length; k--;) { const q = hits[k]; if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return q; } return null; };
    return { put, fit, cover, glow, shade, text, paper, area, tall, low, big, vw, vh, clear, hot, find, hits: () => hits, INK, I, need, all, wait, ease, back };
  }

  /* ---- one open pop-up book ---- */
  function LivingBook(api) {
    const K = Kit(api), { snd } = api, W = LivingWords; let on = false, B = null, P = [], p = 0, old = -1, tt = 1, t0 = 0, now = 0, run = 0, hush = false, jump = 0, quiz = null, ready = false;
    const wordPage = w => ({ pic: w.pic, big: W.cap(w.w), b: w.s, read: [W.cap(w.w) + '.', w.s] });
    const make = b => b.words ? [...b.words.map(wordPage), { quiz: b.words }] : b.make ? b.make() : b.pages.map(q => ({ ...q, read: q.read || [q.a, q.b] }));
    async function open(b) {
      const r = ++run; B = b; P = make(b); p = 0; old = -1; tt = 0; hush = false; quiz = null; on = true; ready = false; api.changed(); snd.play('paper', .6);
      await K.all(['b_book', 's_book', ...(b.id === 'crane' ? ['crane1', 'crane2', 'crane3', 'crane4'] : []), ...P.slice(0, 2).flatMap(q => [q.pic, q.fig, ...(q.stickers ? q.stickers.map(s => s.pic) : [])].filter(n => typeof n === 'string'))]); if (r !== run) return; ready = true; tt = 0; read(r);
      K.all(P.flatMap(q => q.quiz ? q.quiz.map(w => w.pic) : [q.pic, q.fig, ...(q.stickers ? q.stickers.map(s => s.pic) : [])].filter(n => typeof n === 'string')));
    }
    async function read(r) { const q = P[p]; if (q.quiz) { ask(true); return; } if (hush || !q.read) return; await wait(900); for (const s of q.read) { if (r !== run || !on) return; await snd.read(s); if (r !== run || !on) return; await wait(320); } }
    function turn(d) { const n = p + d; if (n < 0 || n >= P.length || tt < .55) return; old = p; p = n; tt = 0; dir = d; quiz = null; snd.hush(); snd.play('paper', .7); const r = ++run; api.changed(); K.all([P[p].pic, P[p].fig, ...(P[p].stickers ? P[p].stickers.map(s => s.pic) : [])].filter(x => typeof x === 'string')); read(r); }
    let dir = 1;
    function ask(first) { const w = P[p].quiz; if (first || !quiz) quiz = { list: w.map((_, i) => i).sort(() => Math.random() - .5), k: 0, ok: -1, miss: -1, mt: 0, n: 0, tried: false }; const q = w[quiz.list[quiz.k]], r = run; setTimeout(() => { if (on && r === run) snd.read(q.q); }, first ? 1000 : 150); }
    async function pick(i) { const w = P[p].quiz; if (!quiz || quiz.ok >= 0 || quiz.done) return; const good = quiz.list[quiz.k]; if (i !== good) { quiz.miss = i; quiz.mt = 1; quiz.tried = true; snd.play('bell_sleepy', .35, .9); const r = run; snd.read(W.cap(w[i].w) + '.').then(() => wait(250)).then(() => { if (r === run && quiz && quiz.ok < 0) snd.read(w[good].q); }); return; }
      quiz.ok = i; if (!quiz.tried) quiz.n++; snd.play('note', .5, 1 + quiz.k * .12); const r = run; await wait(200); await snd.read(w[i].s); await wait(500); if (r !== run || !on) return; if (++quiz.k >= w.length) { quiz.done = true; quiz.ok = -1; finish(); snd.play('clap', .6); } else { quiz.ok = -1; quiz.tried = false; ask(); } api.changed(); }
    function finish() { const S = LivingThings.me(); S.read = S.read || {}; S.read[B.id] = (S.read[B.id] || 0) + 1; LivingThings.save(); }
    function geo() { const a = K.area(), T = K.tall(), h = T ? Math.min(a.h * .4, 330) : a.h * .4, w = T ? K.vw() * .99 : Math.min(a.w, h * 2.75), x = K.vw() / 2, top = a.y + a.h - h; return { a, T, x, w, h, top, fold: top + h * .16, room: top + h * .16 - a.y }; }
    function stand(q, g, v, t) { // the picture stands up from the fold of the book
      if (!q || v <= .01) return; if (q.quiz) { cards(q, g, v, t); return; } if (q.stickers) { stickers(q, g, v, t); return; } const i = typeof q.pic === 'string' ? I[q.pic] : q.pic, sway = api.look()[0]; if (!i) { if (q.pic) need(q.pic); return; } const k = Math.min(g.room * .84 / i.height, (g.T ? K.vw() * .94 : g.w * .78) / i.width), w = i.width * k, h = i.height * k, sy = Math.min(1.06, back(v));
      K.shade(g.x, g.fold + 2, w * 1.25, 44, .7); const x = K.fx; api.fx.save(); api.fx.translate(g.x, g.fold); api.fx.transform(1, 0, sway * 1.6 + Math.sin(t * .8) * .004, Math.max(.001, sy), 0, 0);
      if (!q.free) { api.fx.globalAlpha = api.dim() * .5; api.fx.fillStyle = '#1c0f08'; api.fx.fillRect(-w / 2 + 6, -h + 7, w, h); api.fx.globalAlpha = api.dim(); } api.fx.globalAlpha = api.dim(); const b = 1 + (jump > 0 ? Math.sin(jump * Math.PI) * .05 : 0); api.fx.scale(b, b); api.fx.drawImage(i, -w / 2, -h, w, h); if (!q.free) { api.fx.strokeStyle = '#fff8ec'; api.fx.lineWidth = Math.max(4, w * .012); api.fx.strokeRect(-w / 2, -h, w, h); }
      if (q.fig && I[q.fig]) { const f = I[q.fig], fh = h * (q.fh || .6), fw = fh * f.width / f.height; api.fx.drawImage(f, -fw / 2 + (q.fx || 0) * w + Math.sin(t) * 3, -fh - h * .04 - Math.abs(Math.sin(t * 1.6)) * 5, fw, fh); }
      if (q.act) crane(q.act, w, h, now - t0, t); api.fx.restore(); if (v > .9) K.hot(g.x, g.fold - h / 2, w, h, () => { jump = 1; snd.play('flutter', .4); if (!hush && q.read) snd.read(q.read[0]); }, 'pic');
    }
    function crane(act, w, h, v, t) { // the little crane flies through the page
      const u = ease(v / 5), f = Math.floor(t * 5) % 2 ? 'crane2' : 'crane3', S = { sit: ['crane1', -.13, .285, 0, .15], fly: [f, -.42 + u * .62, .62 + Math.sin(t * 1.4) * .05, -.06, .25], low: [f, -.44 + u * .24, .52 + Math.sin(t * 1.6) * .025, .04, .22], up: [f, -.36 + u * .16, .16 + u * .3 + Math.sin(t * 1.3) * .02, -.22, .22], light: ['crane4', -.46 + u * .3, .66 - u * .1 + Math.sin(t * 1.5) * .02, .03, .25], home: ['crane1', .0, .1, 0, .2] }[act], i = I[S[0]]; if (!i) return; const cw = w * S[4], ch = cw * i.height / i.width; if (act === 'light') { const g = [S[1] * w + cw * .4, -S[2] * h]; api.spr('glow', 0, 2, g[0], g[1], cw * 1.5, cw * 1.3, .7, 1); api.fx.globalAlpha = api.dim(); }
      api.fx.save(); api.fx.translate(S[1] * w, -S[2] * h); api.fx.rotate(S[3] + Math.sin(t * 1.2) * .03); api.fx.drawImage(i, -cw / 2, -ch / 2, cw, ch); api.fx.restore();
    }
    function stickers(q, g, v, t) { // 7 daily street surprise stickers on a warm parchment pop-up board
      const list = q.stickers, sy = Math.min(1.04, back(v)), bw = Math.min(g.T ? K.vw() * .92 : g.w * .82, g.room * 1.75), bh = Math.min(g.room * .86, bw * .62), x0 = g.x, y0 = g.fold - 4, f = api.fx;
      K.shade(x0, g.fold + 2, bw * 1.08, 38, .65); f.save(); f.globalAlpha = api.dim(); f.translate(x0, y0); f.transform(1, 0, api.look()[0] * 1.2, Math.max(.001, sy), 0, 0);
      f.fillStyle = '#fbf3df'; f.strokeStyle = '#c99a3b'; f.lineWidth = Math.max(3, bw * .009); f.beginPath(); f.roundRect(-bw / 2, -bh, bw, bh, 22); f.fill(); f.stroke();
      const padX = bw * .06, padY = bh * .09, rowH = (bh - padY * 2) / 2, cw = (bw - padX * 2) / 4;
      list.forEach((s, idx) => {
        const row = idx < 4 ? 0 : 1, inRow = row === 0 ? 4 : list.length - 4, col = row === 0 ? idx : idx - 4;
        const cx = (col - (inRow - 1) / 2) * cw, cy = -bh + padY + (row + .5) * rowH, box = Math.min(cw * .86, rowH * .86);
        f.save(); f.translate(cx, cy);
        f.fillStyle = s.got ? '#fff9eb' : 'rgba(201,154,59,0.12)'; f.strokeStyle = s.got ? '#d9a441' : 'rgba(154,122,85,0.45)'; f.lineWidth = s.got ? 2.5 : 2;
        if (!s.got) f.setLineDash([6, 5]); f.beginPath(); f.roundRect(-box / 2, -box / 2, box, box, 14); f.fill(); f.stroke(); f.setLineDash([]);
        if (s.got) {
          const im = I[s.pic]; if (!im) need(s.pic);
          if (im) { const sc = Math.min((box * .76) / im.width, (box * .68) / im.height), iw = im.width * sc, ih = im.height * sc; f.save(); f.rotate(Math.sin(t * 1.6 + idx) * .04); f.drawImage(im, -iw / 2, -ih / 2 - box * .06, iw, ih); f.restore(); }
          const st = I['hw/star']; if (st) f.drawImage(st, box * .22, -box * .46, box * .26, box * .26);
          K.text(s.label, 0, box * .37, Math.max(10, box * .15), box * .92, { c: '#5a3a1a', lines: 1 });
        } else {
          K.text('?', 0, -box * .04, box * .36, box * .6, { c: '#b3956e' });
        }
        f.restore();
        if (v > .9 && s.got) K.hot(x0 + cx, y0 + cy, box, box, () => { jump = 1; snd.play('note', .5, 1 + idx * .08); if (s.say) snd.read(s.say); }, 'stk' + idx);
      });
      f.restore();
    }
    function cards(q, g, v, t) { // six small pictures: which one is it?
      if (quiz && quiz.done) { const s = Math.min(g.room * .5, 190); for (let k = 0; k < 6; k++) { const i = I[q.quiz[k].pic]; if (i) K.put(i, g.x + (k - 2.5) * Math.min(g.w / 6.4, s * .8), g.fold - s * .55 - Math.abs(Math.sin(t * 2.4 + k * .7)) * 14, s * .72, s * .72, { rot: Math.sin(t + k) * .06 }); } return; }
      const wd = g.T ? K.vw() * .94 : Math.min(g.a.w, g.room * 1.62), s = Math.min(wd / 3, g.room / 2) * .96; q.quiz.forEach((w, k) => { const x = g.x + (k % 3 - 1) * s * 1.02, y = g.fold - s * 1.5 + (k > 2 ? s : 0) - 4, i = I[w.pic]; if (!i) return; const ok = quiz && quiz.ok === k, no = quiz && quiz.miss === k && quiz.mt > 0, z = s * .93 * (ok ? 1.09 : 1); if (ok) K.glow(x, y, s * 1.9, s * 1.9, .8); K.put(i, x + (no ? Math.sin(quiz.mt * 26) * 7 * quiz.mt : 0), y, z, z * back(v * 1.4 - k * .06), { al: quiz && quiz.ok >= 0 && !ok ? .45 : 1 }); K.hot(x, y, s, s, () => pick(k), 'card' + k); });
    }
    function words(q, g, al) { // ink on the two pages
      if (al <= 0 || !q) return; const T = g.T, y = g.top + g.h * .56, max = g.w * (T ? .37 : .34), L = g.x - g.w * (T ? .22 : .213), R = g.x + g.w * (T ? .22 : .213), big = T ? 24 : Math.max(K.low() ? 16 : 20, Math.min(40 * K.big(), g.h * .13)), rows = Math.max(1, Math.min(6, Math.floor(g.h * .6 / (big * 1.2)))), o = { al };
      if (q.quiz) { const c = quiz && !quiz.done ? q.quiz[quiz.list[quiz.k]] : null; if (quiz && quiz.done) { K.text('You read this book!', L, y, big, max, { ...o, lines: 3 }); K.text(quiz.n + ' of ' + q.quiz.length + ' right the first time', R, y, big * .85, max, { ...o, lines: 3, c: '#1f6f78' }); } else if (c) { K.text(c.q, L, y, big * .92, max, { ...o, lines: 5 }); K.text(quiz.ok >= 0 ? c.s : 'Tap the picture.', R, y, big * .92, max, { ...o, lines: 5, c: quiz.ok >= 0 ? '#1f6f78' : '#9a7a55' }); } return; }
      if (hush) { K.text('Now you tell the story.', L, y, big, max, { ...o, lines: 4, c: '#9a7a55' }); return; }
      if (q.big) K.text(q.big, L, y, big * 1.35, max, { ...o, lines: 2 }); else K.text(q.a, L, y, big, max, { ...o, lines: rows }); K.text(q.b, R, y, big, max, { ...o, lines: rows, c: q.big ? K.INK : '#1f6f78' });
    }
    function draw(t, dt) {
      now += dt; jump = Math.max(0, jump - dt * 2.2); if (quiz) quiz.mt = Math.max(0, quiz.mt - dt * 1.6); K.clear(); K.cover('b_book', { x: -api.look()[0] * 200 }); if (!ready) return; const was = tt; tt = Math.min(1, tt + dt / 1.15); if (was < .5 && tt >= .5) t0 = now; const g = geo(), bk = I.s_book; if (!bk) return;
      K.shade(g.x, g.top + g.h * .97, g.w * 1.1, g.h * .5, .6); K.put(bk, g.x, g.top + g.h / 2, g.w, g.h); const out = 1 - ease(tt / .32), inn = (tt - .5) / .5, first = old < 0; if (!first && out > 0) stand(P[old], g, out, t); words(first ? null : P[old], g, 1 - tt / .3); 
      if (!first && tt > .22 && tt < .72) { const v = ease((tt - .22) / .5), c = Math.cos(v * Math.PI) * dir, R = c > 0; api.fx.save(); api.fx.globalAlpha = api.dim(); api.fx.translate(g.x, 0); api.fx.transform(Math.abs(c) * (R ? 1 : -1), Math.sin(v * Math.PI) * -.1 * (R ? 1 : -1), 0, 1, 0, 0); api.fx.drawImage(bk, bk.width * .5, 0, bk.width * .47, bk.height * .93, 0, g.top - Math.sin(v * Math.PI) * g.h * .12, g.w * .47, g.h * .93); api.fx.restore(); }
      if (inn > 0) stand(P[p], g, first ? inn : inn, t); words(P[p], g, (tt - .7) / .3);
      if (!P[p].quiz || (quiz && quiz.done)) for (let i = 0; i < P.length; i++) K.put('hw/star', g.x + (i - (P.length - 1) / 2) * 20, g.top + g.h * .93, i === p ? 20 : 13, i === p ? 20 : 13, { al: i <= p ? 1 : .3 });
    }
    function bar() { if (!on) return []; const q = P[p], r = [], more = p < P.length - 1; if (p > 0) r.push(['prev', 'Page back', () => turn(-1)]); if (q.go) r.push(['', q.go[0], q.go[1]]); if (q.quiz && !(quiz && quiz.done)) r.push(['ear', 'Listen again', () => { const w = q.quiz; if (quiz) snd.read(w[quiz.list[quiz.k]].q); }]); else if (q.read && !hush) r.push(['ear', 'Listen again', () => { const n = ++run; readNow(n); }]);
      if (more) r.push(['next', 'Next page', () => turn(1)]); else if (q.quiz) r.push(['', 'Read it again', () => open(B)]); else if (B.wide) r.push(['', hush ? 'Read it again' : 'I tell it', () => { if (!hush) finish(); hush = !hush; old = p; p = 0; tt = 0; dir = -1; const n = ++run; snd.play('paper', .7); api.changed(); if (hush) snd.read('Now you tell the story.'); else read(n); }]); return r; }
    async function readNow(r) { for (const s of P[p].read) { if (r !== run) return; await snd.read(s); await wait(250); } }
    function close() { if (!on) return false; run++; on = false; snd.hush(); snd.play('paper', .5); api.changed(); return true; }
    let dn = null; return { on: () => on, open, draw, bar, back: close, close, down: (x, y) => { dn = [x, y]; }, up: (x, y) => { if (!dn) return; const d = x - dn[0]; dn = null; if (Math.abs(d) > 60) { turn(d < 0 ? 1 : -1); return; } const h = K.find(x, y); if (h) h.f(); }, state: () => ({ on, id: B && B.id, p, n: P.length, quiz: quiz && { ...quiz }, hush, tt }), hits: K.hits };
  }

  /* ---- books lying on the table: choose one ---- */
  function LivingShelf(api) {
    const K = Kit(api), { snd } = api; let on = false, S = null, tab = 0, t0 = 0, now = 0;
    const load = l => K.all(['b_book', 'cover0', 'cover1', 'cover2', 'cover3', 'cover4', ...l.flatMap(b => [b.pic, ...(b.ready || [])]).filter(n => typeof n === 'string')]);
    function open(s) { S = s; on = true; tab = s.tab || 0; t0 = now; load(list()); snd.play('paper', .5); if (s.say) snd.read(s.say); api.changed(); }
    const list = () => S.tabs ? S.tabs[tab].list : S.list;
    function draw(t, dt) {
      now += dt; K.clear(); K.cover('b_book', { x: -api.look()[0] * 200 }); const a = K.area(), T = K.tall(), L = list(), n = L.length, title = Math.max(22, Math.min(36 * K.big(), K.vh() * .046)); K.text(S.title, K.vw() / 2, T ? a.y + 8 : a.y + title * .7, title, K.vw() - (T ? 40 : 230), { c: '#fff8ec', lines: 2 }); const y0 = a.y + title * (T ? 1.5 : 1.6), H = a.y + a.h - y0;
      const cols = T ? 2 : n, rows = Math.ceil(n / cols), cw = Math.min(a.w / cols, T ? 220 : 250 * K.big()), ch = H / rows, fs = Math.max(15, Math.min(22 * K.big(), cw * .092)), sg = fs * 2.9, bh = Math.min(ch - sg - 6, (cw - 14) / .662), bw = bh * .662;
      L.forEach((b, i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, x = K.vw() / 2 + (i % cols - (inRow - 1) / 2) * cw, v = back((now - t0) * 2.2 - i * .14), y = y0 + ch * r + (ch - sg) / 2 + (1 - v) * 60, rot = [-.025, .018, -.012, .024, -.02][i % 5], C = I['cover' + b.cover]; if (!C || v <= 0) return; K.shade(x, y + bh * .48, bw * 1.3, bh * .22, .6); api.fx.save(); api.fx.translate(x, y); api.fx.rotate(rot);
        K.put(C, 0, 0, bw, bh, { al: Math.min(1, v * 2) }); const i2 = typeof b.pic === 'string' ? I[b.pic] : b.pic; if (i2) { const k = Math.min(bw * .5 / i2.width, bh * .42 / i2.height); K.shade(bw * .12, bh * .06, i2.width * k * 1.3, i2.height * k * 1.3, .5); K.put(i2, bw * .12, bh * .05, i2.width * k, i2.height * k); }
        if (b.star) for (let s = 0; s < Math.min(3, b.star); s++) K.put('hw/star', -bw * .295, -bh * .36 + s * bw * .19, bw * .17, bw * .17); api.fx.restore(); K.put('hw/block', x, y + bh / 2 + sg * .5, cw - 8, sg, { al: Math.min(1, v * 2) }); K.text(b.title, x, y + bh / 2 + sg * .47, fs, cw - 40, { lines: 2 }); K.hot(x, y + sg / 2, bw, bh + sg, () => { snd.play('click', .5); b.f(); }, 'book' + i); });
    }
    const bar = () => on && S.tabs ? S.tabs.map((q, i) => ['', q.name, () => { tab = i; t0 = now; S.pick && S.pick(i); snd.play('paper', .5); load(list()); api.changed(); }, i !== tab ? 'soft' : '']) : [];
    const close = () => { if (!on) return false; on = false; api.changed(); return true; };
    return { on: () => on, open, draw, bar, back: close, close, down() {}, up: (x, y) => { const h = K.find(x, y); if (h) h.f(); }, state: () => ({ on, tab, n: S ? list().length : 0 }), hits: K.hits };
  }
  const T = { tell: 'Now you tell the story.', lib: 'Which book would you like?', mine: 'This is my book.', words: 'I know these words.', idea: 'This is my idea.', art: 'I looked at these drawings.', games: 'I played these games.', none: 'My homework book is on the desk.' };
  Object.assign(window, { LivingKit: Kit, LivingBook, LivingShelf, LivingCraft: { I, need, all, wait, ease, back, T, lines: () => Object.values(T) } });
})();
