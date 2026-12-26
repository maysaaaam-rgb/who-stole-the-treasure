/* Behind the MENDER door: the hall with the season lanterns, the small library, and the games room.
   Lanterns: only the first ten hang there. Nobody is shown as last; my own way to the next lantern is only for me.
   All names here are made up. */
(() => {
  const C = LivingCraft, T = { hall: 'Welcome to our clubhouse!', wall: 'Look at our lanterns!', lib: 'This is our library.', games: 'Let us play!', up: 'My room is upstairs.', up2: 'I am a champion!', near: 'I am near the next lantern!', coat: 'It is warm inside.', snow: 'It is snowing!', which: 'Which book do we play with?', light: 'What a nice light!', shelf: 'Choose a book.', me: 'This is me.' };
  const NAMES = ['Red Fox', 'Snow Cat', 'Moon Owl', 'Blue Whale', 'Kind Panda', 'Fast Rabbit', 'Green Frog', 'Brave Lion', 'Tiny Bear', 'Quiet Deer'], XP = { season: [214, 186, 171, 150, 138, 121, 104, 92, 77, 66], week: [38, 34, 31, 27, 24, 20, 17, 13, 9, 6] };
  const RICH = /[?&]rich\b/.test(location.search), mine = k => (k === 'season' ? (RICH ? 165 : 58) : RICH ? 22 : 0) + (LivingThings.me().hw.xp || 0);
  function table(k) { const m = mine(k), all = [...NAMES.map((n, i) => ({ n, xp: XP[k][i] })), { n: 'Me', xp: m, me: 1 }].sort((a, b) => b.xp - a.xp || (a.me ? -1 : 0)), top = all.slice(0, 10), i = top.findIndex(q => q.me), next = i < 0 ? top[9].xp - m + 1 : i > 0 ? top[i - 1].xp - m + 1 : 0; return { top, me: m, at: i, next, sum: all.reduce((s, q) => s + q.xp, 0) + (k === 'season' ? 640 : 74) }; }
  const LAN = i => ['lan_gold', 'lan_silver', 'lan_copper'][i] || 'lan_cream';

  /* close to the wall: the lanterns with names */
  function Champs(api) {
    const K = LivingKit(api), { snd } = api; let on = false, tab = 'season', t0 = 0, now = 0;
    async function open() { on = true; t0 = now; api.changed(); snd.play('flutter', .4); await K.all(['b_wall', 'lan_gold', 'lan_silver', 'lan_copper', 'lan_cream']); t0 = now; snd.read(T.wall); }
    function lamp(q, i, x, y, h, t) { const I = K.I[LAN(i)]; if (!I) return; const v = K.back((now - t0) * 1.7 - (9 - i) * .09); if (v <= 0) return; const w = h * I.width / I.height, sw = Math.sin(t * .9 + i * 1.3) * .022, Y = y + h / 2; K.glow(x, Y, w * 2.1, h * 1.9, (i < 3 ? .55 : .34) + .05 * Math.sin(t * 2 + i) + (q.me ? .25 : 0)); api.fx.save(); api.fx.translate(x, y); api.fx.rotate(sw); K.put(I, 0, h / 2, w * v, h * v); if (v > .8) { const c = '#4a2508'; K.text(String(i + 1), 0, h * .355, h * .15, w * .5, { c }); K.text(q.n, 0, h * .54, h * .15, w * .8, { c, lines: 1 }); K.text(q.xp + ' XP', 0, h * .705, h * .115, w * .7, { c }); } api.fx.restore(); K.hot(x, Y, w, h, () => { snd.play('note', .5, 1 + (9 - i) * .08); if (q.me) snd.read(T.up2); }, 'lan' + i); }
    function draw(t, dt) { now += dt; K.clear(); K.cover('b_wall', { x: -api.look()[0] * 200 }); const a = K.area(), D = table(tab), tl = K.tall(), f = Math.max(17, Math.min(28, K.vw() * .032)), foot = f * 3.3, H = a.h - foot;
      if (tl) { const r1 = H * .36, r2 = H * .205, wd = a.w; [1, 0, 2].forEach((i, c) => lamp(D.top[i], i, K.vw() / 2 + (c - 1) * Math.min(wd * .325, r1 * .8), a.y + (i ? r1 * .14 : 0), Math.min(r1 * .86, wd * .4), t)); D.top.slice(3).forEach((q, k) => { const row = k < 2 ? 0 : k < 4 ? 1 : 2, inR = [2, 2, 3][row], c = k - [0, 2, 4][row]; lamp(q, k + 3, K.vw() / 2 + (c - (inR - 1) / 2) * wd * .32, a.y + r1 + row * r2 * 1.03 + 4, Math.min(r2, wd * .36), t); }); }
      else { const r1 = Math.min(H * .56, a.w * .27), r2 = Math.min(H * .44, a.w / 7 * 1.24); [1, 0, 2].forEach((i, c) => lamp(D.top[i], i, K.vw() / 2 + (c - 1) * r1 * .98, a.y + (i ? r1 * .1 : 0), r1 * (i ? .9 : 1), t)); D.top.slice(3).forEach((q, k) => lamp(q, k + 3, K.vw() / 2 + (k - 3) * Math.min(a.w / 7, r2 * .92), a.y + H - r2 + 2 + (k % 2 ? 6 : 0), r2 * .96, t)); }
      const y = a.y + a.h - foot + f * 1.1; K.paper(D.at === 0 ? 'I have the first lantern!' : 'Me: ' + D.me + ' XP. ' + D.next + ' more to the next lantern.', K.vw() / 2, y, f, a.w, { gold: true }); K.text('Together we have ' + D.sum + ' XP. Thank you, everyone!', K.vw() / 2, y + f * 1.75, f * .8, a.w, { c: '#fff8ec', lines: 1 }); }
    const go = k => { tab = k; t0 = now; snd.play('flutter', .4); api.changed(); }, bar = () => !on ? [] : [['', 'Season 2', () => go('season'), tab === 'season' ? '' : 'soft'], ['', 'This week', () => go('week'), tab === 'week' ? '' : 'soft']], close = () => { if (!on) return false; on = false; snd.hush(); api.changed(); return true; };
    return { on: () => on, open, draw, bar, back: close, close, down() {}, up: (x, y) => { const h = K.find(x, y); if (h) h.f(); }, state: () => ({ on, tab, ...table(tab) }), hits: K.hits };
  }

  /* my own book: what I have done */
  const things = async () => { const P = LivingPlatform, S = LivingThings.me(), w = Object.keys(S.hw.words || {}).filter(k => /^[a-z]+$/.test(k) && !/^(idea|train)/.test(k)), I = C.I; await P.load(); let me = null; try { me = P.trim(await P.paint()); } catch (e) {}
    const list = [{ pic: me || 'room/figure', free: 1, a: 'This is me.', b: (LivingCloud.on ? LivingCloud.C.name + '. ' : '') + 'I have ' + P.xp() + ' XP. I am at level ' + P.rank().level + '.', read: ['This is me.'] }];
    list.push(w.length ? { pic: w.includes('machine') ? 'hw/w_machine' : 'hw/w_' + w[0], a: C.T.words, b: w.slice(0, 8).join(', '), read: [C.T.words] } : { pic: 'room/book', free: 1, a: C.T.mine, b: C.T.none, read: [C.T.mine, C.T.none] });
    if (S.hw.idea) list.push({ pic: S.hw.photo || 'hw/s_plan', a: C.T.idea, b: S.hw.idea, read: [C.T.idea, S.hw.idea] });
    const seen = Object.keys(S.seen || {}); if (seen.length) list.push({ pic: 'art/' + seen[seen.length - 1], a: C.T.art, b: seen.length + ' of 6', read: [C.T.art] });
    const G = Object.keys(S.play || {}).map(k => GN[k]).filter(Boolean); if (G.length) list.push({ pic: 'craft/fish1', free: 1, a: C.T.games, b: G.join(', '), read: [C.T.games] }); return list; };
  const GN = { fish: 'Goldfish Scoop', river: 'Lantern River', quiz: 'Lantern Quiz', win: 'Paper Window' };
  const SNOW = { id: 'snowman', title: 'The Hungry Snowman', make: () => LivingStories.STORY.scenes.map((s, i) => ({ pic: 'art/' + s.bg, fig: [1, 2, 3, 0, 4][i] ? 'art/man' + [1, 2, 3, 0, 4][i] : null, fh: i === 2 ? .5 : .66, fx: i === 0 ? 0 : .06, a: s.say[0].t, b: s.say.slice(1).map(q => q.t).join(' '), read: s.say.map(q => q.t) })) };

  function LivingHall(api) { // the three painted places
    const { snd, fx, at, spr } = api, W = LivingWords, I = C.I, S = () => LivingThings.me(), rd = id => (S().read || {})[id] || 0; let wob = 0, hop = 0, lampT = 0, tubT = 0;
    const load = () => C.all(['lan_gold', 'lan_silver', 'lan_copper', 'lan_cream', 'fish1', 'fish2', 'fish3', 'fish4']);
    const rope = (r, x) => { const u = (x - 235) / 700; return r ? 184 + 56 * 4 * u * (1 - u) : 134 + 50 * 4 * u * (1 - u); };
    function lamp(q, i, x, y, h, t, z) { const im = I[LAN(i)]; if (!im) return; const p = at(x, y, .22), w = h * im.width / im.height, r = Math.sin(t * .8 + i) * .02 + Math.sin(wob * 9 + i) * .09 * wob, k = z; spr('glow', 0, 2, p[0], p[1] + h * .5 * k, w * 2.3 * k, h * 2.1 * k, (i < 3 ? .5 : .32) + .05 * Math.sin(t * 1.8 + i), 1); fx.save(); fx.globalAlpha = api.dim(); fx.translate(p[0], p[1]); fx.rotate(r); fx.drawImage(im, -w * k / 2, -h * .04 * k, w * k, h * k); if (i < 3) { fx.fillStyle = '#4a2508'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.font = `900 ${h * .3 * k}px Nunito,sans-serif`; fx.fillText(i + 1, 0, h * .44 * k); let f = h * .13; fx.font = `900 ${f * k}px Nunito,sans-serif`; const m = fx.measureText(q.n).width; if (m > w * .84 * k) fx.font = `900 ${f * k * w * .84 * k / m}px Nunito,sans-serif`; fx.fillText(q.n, 0, h * .68 * k); } fx.restore(); }
    function draw(sc, t, dt, z) {
      wob = Math.max(0, wob - dt * .7); hop = Math.max(0, hop - dt); lampT = Math.max(0, lampT - dt * .8); tubT = Math.max(0, tubT - dt);
      if (sc === 'hall') { const D = table('season').top; D.slice(3).forEach((q, k) => { const x = 300 + k * 95; lamp(q, k + 3, x, rope(0, x), 62, t, z); }); [[1, 408], [0, 588], [2, 768]].forEach(([i, x]) => lamp(D[i], i, x, rope(1, x), i ? 178 : 206, t, z)); { const p = at(120, 420, .3); spr('glow', 0, 2, p[0], p[1], 330 * z, 560 * z, .2 + .02 * Math.sin(t), 1); } win(t, dt, z, [1268, 152, 1344, 482]); }
      else if (sc === 'library') { [[425, 143], [968, 143], [1150, 560]].forEach((q, i) => { const p = at(q[0], q[1], .4); spr('glow', 0, 2, p[0], p[1], 330 * z, 300 * z, .3 + .03 * Math.sin(t * 1.6 + i * 2) + (i === 2 ? lampT * .5 : 0), 1); }); if (hop > 0) { const p = at(1250, 262, .4); spr('glow', 0, 2, p[0], p[1], 220 * z, 160 * z, hop * .6, 1); } win(t, dt, z, [56, 158, 164, 384], 1); }
    }
    function win(t, dt, z, r, round) { const a = at(r[0], r[1], .25), b = at(r[2], r[3], .25), w = b[0] - a[0], h = b[1] - a[1]; fx.save(); fx.beginPath(); if (round) fx.ellipse(a[0] + w / 2, a[1] + h / 2, w / 2, h / 2, 0, 0, 7); else fx.rect(a[0], a[1], w, h); fx.clip(); api.sky(t, dt, a[0], a[1], w, h, z, .5); fx.restore(); }
    const inr = (x, y, r) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
    function tap(sc, x, y) {
      if (sc === 'hall') { if (inr(x, y, [255, 112, 918, 610])) { wob = 1; snd.play('flutter', .4); api.champs(); } else if (inr(x, y, [-20, 130, 215, 720])) api.enter('library'); else if (inr(x, y, [940, 110, 1160, 640])) { snd.play('crunch', .4, .8); api.enter('stairs'); } else if (x > 1160 && y > 310 && y < 700) { snd.say(T.coat); snd.play('flump', .4); } else if (x > 1235) snd.say(T.snow); return; }
      if (sc === 'library') { if (inr(x, y, [300, 185, 566, 640])) stories(); else if (inr(x, y, [566, 185, 812, 640])) lessons(); else if (inr(x, y, [812, 185, 1080, 640])) my(); else if (inr(x, y, [1160, 215, 1344, 360])) { hop = 1; snd.play('flutter', .5); api.book(book(W.CRANE)); } else if (inr(x, y, [1085, 410, 1215, 680])) { lampT = 1; snd.play('click', .5); snd.say(T.light); } else if (inr(x, y, [20, 110, 200, 430])) snd.say(T.snow); else if (inr(x, y, [470, 560, 880, 740])) snd.say(T.shelf); return; }
      const g = GAME.findIndex(q => inr(x, y, q)); if (g >= 0) play(['fish', 'river', 'quiz', 'win'][g]);
    }
    let GAME = [[16, 320, 337, 680], [337, 320, 665, 680], [665, 320, 994, 680], [994, 320, 1330, 680]];
    const book = b => b;
    const stories = () => api.shelf({ title: 'Stories', say: T.shelf, list: [{ title: W.CRANE.title, cover: 1, pic: 'crane1', star: rd('crane'), f: () => api.book(W.CRANE) }, { title: SNOW.title, cover: 0, pic: 'art/man1', star: rd('snowman'), f: () => api.book({ ...SNOW, wide: 1 }) }, { title: W.STORY.title, cover: 4, pic: 'ours_1', star: rd('ours'), f: () => api.book({ ...W.STORY, wide: 1 }) }] });
    const units = f => ({ tab: S().grade || 0, pick: i => { S().grade = i; LivingThings.save(); }, tabs: [3, 4].map(g => ({ name: 'Grade ' + g, list: W.UNITS.filter(u => u.g === g).map((u, i) => ({ title: u.u + '. ' + u.title, cover: [0, 1, 2, 3, 4][i], pic: u.id + '_' + [0, 3, 0, 2, 0][i], star: rd(u.id), f: () => f(u) })) })) });
    const lessons = () => api.shelf({ title: 'Our lessons', say: T.shelf, ...units(u => api.book(u)) });
    const myBook = async () => { const p = await things(); api.book({ id: 'mine', make: () => p }); };
    const my = () => api.shelf({ title: 'My books', say: T.shelf, list: [{ title: 'What I did', cover: 0, pic: 'room/figure', f: myBook }, { title: 'Arctic homework', cover: 2, pic: 'g3u3_0', f: () => { location.href = '../../unit3-arctic-homework/index.html'; } }, { title: 'Lantern homework', cover: 3, pic: 'lan_gold', f: () => { location.href = '../../season2/floor-homework.html'; } }, { title: W.STORY.title, cover: 4, pic: 'ours_4', star: rd('ours'), f: () => api.book({ ...W.STORY, wide: 1 }) }] });
    const play = id => { snd.play('click', .6); api.shelf({ title: GN[id], say: T.which, ...units(u => api.game(id, u)) }); };
    const bar = sc => sc === 'hall' ? [['lantern', 'Our lanterns', api.champs], ['openbook', 'The library', () => api.enter('library')]] : [];
    return { load, draw, tap, bar, stories, lessons, my, myBook, play, T, games: g => { GAME = g; } };
  }
  Object.assign(window, { LivingHall, LivingChamps: Champs, LivingHallLines: () => [...Object.values(T)] });
})();
