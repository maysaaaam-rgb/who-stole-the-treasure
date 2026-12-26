/* Homework in the world: the book on my desk, the word train on my rug, my drawing on my fridge, the magic window.
   Grade 3 Unit 1 "What Does It Do?". Three parts of about 5 minutes. No red X, no lost points; a missed word comes back once. */
(() => {
  const WORDS = { mirror: 'It is a mirror.', parachute: 'It is a parachute.', machine: 'It is a machine.', hexagon: 'It is a hexagon.', mess: 'It is a mess.', plan: 'It is a plan.', tidy: 'The room is tidy.', eraser: 'It is an eraser.' };
  const FIND = { mess: 'Find the mess.', plan: 'Find the plan.', tidy: 'Find the tidy room.', eraser: 'Find the eraser.', mirror: 'Find the mirror.', parachute: 'Find the parachute.', machine: 'Find the machine.', hexagon: 'Find the hexagon.' };
  const WIPE = ['mirror', 'parachute', 'machine', 'hexagon'], LOOK = ['mess', 'plan', 'tidy', 'eraser'];
  const TRAIN = [{ pic: 's_clean', q: 'What does it do?', w: ['It', 'cleans', 'my', 'messy', 'room.'] }, { pic: 's_mess', q: 'What is the problem?', w: ['The', 'robot', 'makes', 'a', 'mess.'] }, { pic: 's_plan', q: 'What do we do now?', w: ['We', 'make', 'a', 'new', 'plan.'] }];
  const DO = ['cleans', 'makes', 'finds', 'carries'], WHAT = ['my room', 'my lunch', 'my shoes', 'my bag'], idea = (a, b) => 'My machine ' + a + ' ' + b + '.';
  const SKY = ['snowy', 'rainy', 'windy', 'foggy', 'starry'], night = w => 'It is a ' + w + ' night.';
  const T = { menu: 'This is my homework book.', wipe: 'Wipe the window with your finger.', what: 'What is it?', again: 'Listen again.', say: 'Now you say it.', hear: 'I am listening.', retry: 'Good try! Say it one more time.', good: 'Very good!', tried: 'Good try!', train: 'Put the words on the train.', idea: 'What does your machine do?', draw: 'Draw your machine on paper.', fridge: 'My machine is on my fridge!', coins: 'You get ten coins!', more: 'You get more coins!', light: 'Look! My room is brighter.', look: 'Look! Here comes the train!', all: 'My homework is finished. Good morning, Emberwing!', magic: 'Now my window is magic. Tap the window!', sky: 'Tap the yellow word.', next: 'All my homework is finished!', book: 'My homework book is on the desk.', later: 'Finish your homework. Then the window is magic.', open: 'Tap the letter.' };
  const lines = () => [...Object.values(T), ...Object.values(WORDS), ...Object.values(FIND), ...Object.keys(WORDS).map(w => w[0].toUpperCase() + w.slice(1) + '.'), ...TRAIN.flatMap(t => [t.q, t.w.join(' ')]), ...DO.flatMap(a => WHAT.map(b => idea(a, b))), ...SKY.map(night)];

  /* the browser listens (it may send the sound to Google or Apple to find the words); our app saves no voice */
  const plain = s => s.toLowerCase().replace(/[^a-z ]/g, '').trim(), dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
  const near = (a, b) => a === b || dist(a, b) <= (b.length > 7 ? 3 : b.length > 4 ? 2 : b.length > 2 ? 1 : 0);
  function heard(text, want) { const h = plain(text).split(/\s+/), w = plain(want).split(/\s+/), joined = h.join(''); if (w.length === 1) return h.some(x => near(x, w[0])) || near(joined, w[0]); return w.filter(x => h.some(y => near(y, x))).length >= Math.ceil(w.length * .6); }
  let rec = null; const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  function listen(want) { // 'yes', 'no' or 'off' (no microphone here)
    return new Promise(done => {
      const C = SR(); if (!C) { done('off'); return; } let over = false; const end = v => { if (over) return; over = true; clearTimeout(clock); try { rec && rec.abort(); } catch (e) {} rec = null; done(v); }, clock = setTimeout(() => end('no'), 20000), t0 = Date.now(); listen.stop = () => end('stop');
      const go = () => { if (over) return; const r = rec = new C(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.onresult = e => { for (const g of e.results) for (const a of g) if (heard(a.transcript, want)) { end('yes'); return; } if ([...e.results].some(g => g.isFinal)) end('no'); }; r.onerror = e => { if (/not-allowed|service|audio-capture|network/.test(e.error)) end('off'); }; r.onend = () => { if (!over) { if (Date.now() - t0 < 19000) setTimeout(go, 250); else end('no'); } }; try { r.start(); } catch (e) { end('off'); } }; go();
    });
  }

  function LivingHomework(api) {
    const { snd } = api, $ = id => document.getElementById(id), hw = $('hw'), page = $('in'), dock = $('dock'), L = LivingThings;
    const H = () => { const s = L.me(); return s.hw = s.hw || { part: 0, at: [0, 0, 0], xp: 0, words: {}, idea: '', photo: '' }; };
    let mode = '', run = 0, train = null, sky = false; // mode: '', 'book', 'train', 'sky'
    const wait = ms => new Promise(r => setTimeout(r, ms)), img = n => 'hw/' + n + '.webp', el = (h, box) => { box.innerHTML = h; return box; };
    const line = (t, quiet) => { const e = $('line'); if (e) e.textContent = t; if (!quiet) snd.voice(t); };
    const block = (t, extra) => `<button class="blk ${extra || ''}" data-w="${t}"><span>${t}</span></button>`, mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
    const alive = r => r === run, saved = () => { L.save(); api.changed(); };
    const press = (box, sel, r, f) => box.querySelectorAll(sel).forEach(b => b.onclick = () => { if (alive(r)) f(b); });
    const wrong = b => { b.classList.remove('wob'); void b.offsetWidth; b.classList.add('wob'); snd.play('bell_sleepy', .35, .9); };
    const pay = (key, spoken) => { const h = H(); if (h.words[key]) return 0; h.words[key] = 1; const n = spoken ? 2 : 1; h.xp += n; L.save(); return n; }, plus = (n, box) => { if (!n || LivingCloud.on) return; const p = document.createElement('div'); p.className = 'plus'; p.textContent = '+' + n + ' XP'; box.appendChild(p); setTimeout(() => p.remove(), 1500); };

    /* say it: the microphone, or "I said it" */
    function speak(r, want, key, box) {
      return new Promise(async done => {
        el(`<button class="rnd" id="mic" aria-label="Speak"></button>${block('I said it', 'soft')}`, box); const mic = $('mic'), said = box.querySelector('.blk'); let tries = 0, busy = false, closed = false; said.style.opacity = .35; setTimeout(() => said.style.opacity = '', 1800); const t0 = Date.now();
        const fin = async ok => { if (closed || !alive(r)) return; closed = true; listen.stop && listen.stop(); plus(pay(key, ok === true), box); snd.play('note', .5, 1.5); if (ok) { line(ok === true ? T.good : T.tried); await wait(1100); } else await wait(650); done(); };
        said.onclick = () => { if (Date.now() - t0 > 1500) fin(false); };
        mic.onclick = async () => { if (busy || closed) return; busy = true; snd.hush(); mic.classList.add('on'); line(T.hear, true); const v = await listen(want); mic.classList.remove('on'); busy = false; if (closed || !alive(r) || v === 'stop') return; if (v === 'yes') fin(true); else if (v === 'off') { line('Say it, then tap "I said it".', true); $('micnote').textContent = SR() ? 'The microphone is off here.' : 'To use the microphone, open this page in Chrome.'; mic.classList.add('dim'); } else if (++tries > 1) fin('tried'); else line(T.retry); };
      });
    }

    /* ---- the book ---- */
    const paper = (mid, foot) => el(`<div id="line"></div><div id="mid">${mid}</div><div id="foot">${foot || ''}</div><div id="micnote"></div>`, page);
    function menu() {
      const r = ++run, h = H(), N = ['Words', 'Sentences', 'My idea']; paper('<div class="list">' + N.map((n, i) => `<button class="row ${i < h.part ? 'done' : i === h.part ? 'now' : 'zz'}" data-i="${i}"><b>${i + 1}</b><span>${n}</span><img src="${img('star')}" alt=""></button>`).join('') + '</div>', ''); line(h.part > 2 ? T.next : T.menu);
      press(page, '.row', r, b => { const i = +b.dataset.i; if (i > h.part) { wrong(b); return; } snd.play('paper', .6); [words, sentences, myIdea][i](); });
    }
    const starts = i => { const h = H(); if (h.at[i] >= 99) h.at[i] = 0; return h.at[i]; }, mark = (i, n) => { H().at[i] = n; L.save(); };
    async function words() {
      const r = ++run, miss = [], steps = [...WIPE.map(w => ['wipe', w]), ...LOOK.map(w => ['find', w]), ...Object.keys(WORDS).map(w => ['say', w])];
      for (let i = starts(0); i < steps.length; i++) { const [k, w] = steps[i]; mark(0, i); if (k === 'say' && miss.length) { for (const m of miss.splice(0)) { await find(r, m, true); if (!alive(r)) return; } } await (k === 'wipe' ? wipe : k === 'find' ? find : sayWord)(r, w, miss); if (!alive(r)) return; }
      mark(0, 99); finish(0);
    }
    const dots = () => { const n = H().at[0]; return `<div class="dots">${Array.from({ length: 16 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`; };
    function wipe(r, w, miss) {
      return new Promise(done => {
        paper(`<div class="pic big"><img src="${img('w_' + w)}" alt=""><canvas id="ice" width="480" height="480"></canvas></div>`, dots()); line(T.wipe); const c = $('ice'), g = c.getContext('2d', { willReadFrequently: true }), ice = i => g.drawImage(i, 0, 0, 480, 480); let lastP = null, open = false, rub = 0; livingPic(img('frost_pane'), ice);
        const at = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 480, (e.clientY - b.top) / b.height * 480]; };
        const clear = () => { if (open) return; const d = g.getImageData(0, 0, 480, 480).data; let n = 0, k = 0; for (let y = 12; y < 480; y += 24) for (let x = 12; x < 480; x += 24) { k++; if (d[(y * 480 + x) * 4 + 3] < 90) n++; } if (n / k > .5) { open = true; c.style.opacity = 0; snd.play('note', .5, 1.25); setTimeout(() => alive(r) && choose(), 550); } };
        const move = e => { if (!lastP || open) return; const p = at(e); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (const [q, a] of [[96, .35], [70, 1]]) { g.globalAlpha = a; g.lineWidth = q; g.beginPath(); g.moveTo(...lastP); g.lineTo(p[0] + .1, p[1]); g.stroke(); } lastP = p; if (++rub % 14 === 1) snd.play('flutter', .18, 1.6); if (rub % 5 === 0) clear(); };
        c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch (x) {} lastP = at(e); move(e); }; c.onpointermove = move; c.onpointerup = c.onpointercancel = () => { lastP = null; clear(); };
        function choose() { const o = mix(Object.keys(WORDS).filter(x => x !== w)).slice(0, 1); line(T.what); el(mix([w, ...o]).map(x => block(x)).join(''), $('foot')); let ok = false; press(page, '#foot .blk', r, async b => { if (ok) return; if (b.dataset.w !== w) { wrong(b); if (!miss.includes(w)) miss.push(w); snd.voice(WORDS[w]); page.querySelector(`#foot [data-w="${w}"]`).classList.add('gold'); return; } ok = true; b.classList.add('gold'); snd.play('note', .5, 1.5); line(WORDS[w]); await wait(2100); done(); }); }
      });
    }
    function find(r, w, back) {
      return new Promise(done => {
        const o = mix([w, ...mix(Object.keys(WORDS).filter(x => x !== w && !(w === 'mess' && x === 'tidy' && back === true))).slice(0, back === true ? 1 : 3)]); paper(`<div class="four ${o.length < 3 ? 'two' : ''}">${o.map(x => `<button class="pic" data-w="${x}"><img src="${img('w_' + x)}" alt=""></button>`).join('')}</div>`, '<button class="rnd" id="ear" aria-label="Listen again"></button>'); line(FIND[w]); $('ear').onclick = () => snd.voice(FIND[w]); let ok = false;
        press(page, '.pic', r, async b => { if (ok) return; if (b.dataset.w !== w) { wrong(b); b.style.opacity = .45; if (back !== true && !back.includes(w)) back.push(w); snd.voice(FIND[w]); return; } ok = true; b.classList.add('yes'); snd.play('note', .5, 1.5); line(WORDS[w]); await wait(2000); done(); });
      });
    }
    async function sayWord(r, w) { paper(`<div class="pic big"><img src="${img('w_' + w)}" alt=""></div><div class="word">${w}</div>`, '<div id="mouth"></div>'); line(T.say, true); snd.voice(w[0].toUpperCase() + w.slice(1) + '.'); await speak(r, w, 'w_' + w, $('mouth')); }

    /* ---- the word train: the real toy train on my rug ---- */
    async function sentences() {
      const r = ++run; mode = 'train'; hw.classList.remove('on'); api.mode('train'); await wait(700); el('', page); if (!alive(r)) return; dock.classList.add('on');
      for (let i = starts(1); i < TRAIN.length; i++) {
        mark(1, i); const S = TRAIN[i]; train = { long: Math.max(...S.w.map(x => x.length)), words: Array(5).fill(''), i: 0, hop: 0 }; api.wagon(0); el(`<div id="line"></div><div class="pic card"><img src="${img(S.pic)}" alt=""></div><div id="mid2"></div><div id="micnote"></div>`, dock); line(S.q); await wait(1900); if (!alive(r)) return; if (i === 0) { line(T.train); await wait(2300); if (!alive(r)) return; } line(S.q, true); snd.voice(S.w.join(' ')); await build(r, S); if (!alive(r)) return;
        await wait(500); line(T.say, true); snd.voice(S.w.join(' ')); await speak(r, S.w.join(' '), 't_' + i, $('mid2')); if (!alive(r)) return; train.hop = 1.2; snd.play('whistle', .5); await wait(1300); if (!alive(r)) return;
      }
      mark(1, 99); dock.classList.remove('on'); el('', dock); api.go(); await wait(2600); if (!alive(r)) return; finish(1);
    }
    function build(r, S) {
      return new Promise(done => {
        const box = $('mid2'); el(mix(S.w).map(w => block(w)).join('') + '<button class="rnd small" id="ear" aria-label="Listen again"></button>', box); $('ear').onclick = () => snd.voice(S.w.join(' ')); let bad = 0;
        press(box, '.blk', r, b => {
          if (b.classList.contains('used')) return; const want = S.w[train.i]; if (b.dataset.w !== want) { wrong(b); if (++bad > 1) { box.querySelector(`[data-w="${want}"]`).classList.add('gold'); snd.voice(S.w.join(' ')); } return; }
          bad = 0; const n = train.i++, a = b.getBoundingClientRect(), q = api.wagonAt(n), sp = b.cloneNode(true); b.classList.add('used'); b.classList.remove('gold'); sp.classList.remove('gold'); sp.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:30;pointer-events:none;transition:transform .42s cubic-bezier(.3,.7,.3,1)`; document.body.appendChild(sp); void sp.offsetWidth;
          sp.style.transform = `translate(${q[0] - a.left - a.width / 2}px,${q[1] - a.top - a.height / 2}px) scale(.6)`; setTimeout(() => { sp.remove(); if (!alive(r) || !train) return; train.words[n] = want; train.bump = n; train.hop = .3; snd.play('click', .7, 1 + n * .08); if (train.i < 5) api.wagon(train.i); else { api.wagon(2); snd.play('note', .5, 1.5); done(); } }, 430);
        });
      });
    }

    /* ---- my idea ---- */
    async function myIdea() {
      const r = ++run; mode = 'book'; let a = '', b = '';
      const choose = (list, f) => new Promise(done => { el(list.map(x => block(x)).join(''), $('foot')); press(page, '#foot .blk', r, x => { snd.play('click', .6); done(x.dataset.w); }); });
      paper(`<img class="crayon" src="${img('crayon')}" alt=""><div class="mine">My machine <u id="ga"></u> <u id="gb"></u>.</div>`, ''); line(T.idea); a = await choose(DO); $('ga').textContent = a; b = await choose(WHAT); $('gb').textContent = b; const s = idea(a, b); await wait(500); if (!alive(r)) return;
      paper(`<div class="ink"><span>${s}</span><img src="${img('crayon')}" alt=""></div>`, '<div id="mouth"></div>'); snd.voice(s); snd.play('paper', .4); await wait(3000); if (!alive(r)) return; line(T.say, true); await speak(r, s, 'idea', $('mouth')); if (!alive(r)) return; H().idea = s; L.save();
      paper(`<div class="sheet"><img src="${img('sheet')}" alt=""><img id="shot" alt=""></div><div class="tip">Then take a photo. Only the drawing, please: no faces.</div>`, `<label class="rnd" id="cam" aria-label="Take a photo or choose one"><input type="file" accept="image/*"></label>${block('I drew it', 'soft')}`); line(T.draw); if (H().photo) $('shot').src = H().photo; setTimeout(() => { if (alive(r) && $('cam')) snd.voice('Only your drawing, please. No faces!'); }, 4200);
      await new Promise(done => { page.querySelector('#cam input').onchange = async e => { const f = e.target.files[0]; if (!f || !alive(r)) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 640 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); H().photo = c.toDataURL('image/jpeg', .78); URL.revokeObjectURL(u); L.save(); $('shot').src = H().photo; snd.play('note', .5, 1.5); page.querySelector('#foot .blk span').textContent = 'Put it up'; page.querySelector('#foot .blk').classList.add('gold'); }; i.onerror = () => URL.revokeObjectURL(u); i.src = u; }; press(page, '#foot .blk', r, () => done()); });
      if (!alive(r)) return; mark(2, 99); hide(); api.fridge(); await wait(1500); if (!alive(r)) return; snd.play('click', .7); snd.say(T.fridge); await wait(2800); if (!alive(r)) return; finish(2);
    }

    /* ---- the end of a part: coins, light, and something new in the world ---- */
    async function finish(p) {
      const h = H(), first = h.part === p; const r = run; if (first) { h.part = p + 1; if (!LivingCloud.on) L.me().coins += 10; saved(); }
      hide(); train = null; mode = ''; const paid = first && (!LivingCloud.on || await LivingCloud.part()); if (r !== run) return; if (paid) api.reward(); else api.mode(''); if (!first) return; if (paid) { snd.play('coin', .6); snd.say(LivingCloud.on ? T.more : T.coins); await wait(2300); } if (r !== run) return; api.light();
      if (p === 1) { await api.show(); return; } if (p === 2) { api.wake(); snd.say(T.all); await wait(4200); if (r === run && api.inRoom()) snd.say(T.magic); return; } snd.say(T.light);
    }
    const hide = () => { hw.classList.remove('on'); dock.classList.remove('on'); };
    async function open() { if (mode) return; mode = 'book'; const r = ++run; api.mode('book'); snd.play('paper', .6); await wait(650); if (!alive(r)) return; hw.classList.add('on'); menu(); }
    function back() { if (!mode) return false; listen.stop && listen.stop(); run++; if (mode === 'book' && !page.querySelector('.list')) { menu(); snd.play('paper', .5); return true; } const was = mode; hide(); el('', dock); train = null; mode = ''; api.mode(''); if (was === 'train') { mode = 'book'; const r = run; api.mode('book'); setTimeout(() => { if (alive(r)) { hw.classList.add('on'); menu(); } }, 450); } return true; }

    /* ---- the magic window ---- */
    function magic() {
      if (H().part < 3) { snd.say(T.later); return; } mode = 'sky'; const r = ++run; el('', page); api.mode('sky'); const draw = () => el(`<div id="line"></div><div id="mid2" class="low">${block('It')}${block('is')}${block('a')}${block(L.me().sky || 'snowy', 'gold')}${block('night.')}</div>`, dock); draw(); dock.classList.add('on'); line(T.sky);
      const tap = () => press(dock, '.gold', r, () => { const s = L.me(), i = (SKY.indexOf(s.sky || 'snowy') + 1) % SKY.length; s.sky = SKY[i]; saved(); snd.play('flutter', .4); draw(); dock.querySelector('.gold').classList.add('pop'); line(night(s.sky)); tap(); }); tap();
    }
    return { open, back, magic, mode: () => mode, train: () => train, part: () => H().part, idea: () => H(), sky: () => L.me().sky || 'snowy', T, leave: () => { if (mode) { run++; listen.stop && listen.stop(); hide(); el('', dock); train = null; mode = ''; } } };
  }
  window.LivingHomework = Object.assign(LivingHomework, { lines, heard });
})();
