/* Homework in the world: the book on my desk, the word train on my rug, my drawing on my fridge, the magic window.
   Grade 3: "What does it do?", "Thank you". Grade 4: "I love reading", "What lives here?". From Unit 2 each homework is one small story (STORY). Three parts of about 5 minutes. No red X, no lost points; a missed word comes back once. */
(() => {
  const book = id => { const U = LivingWords.UNITS.find(u => u.id === id).words, by = f => Object.fromEntries(U.map(x => [x.w, f(x)])), P = by(x => x.pic); return { WORDS: by(x => x.s), FIND: by(x => x.q), NOT: by(x => x.not), pic: w => P[w] }; }; // the same words, sentences and questions as the library book
  /* One pack for each grade. Pictures are names for the craft kit: 'hw/w_mess' or 'g4u1_0' (= craft/g4u1_0). Grade 4 uses the same words as its library book and games. */
  const PACK = {
    g3u1: { title: 'Unit 1: What does it do?',
      ...book('g3u1'), WIPE: ['machine', 'mirror', 'broom'], LOOK: ['wheels', 'plan', 'toolbox', 'machine', 'mirror'], say: w => cap(w) + '.',
      TRAIN: [{ pic: 'hw/s_clean', q: 'What does it do?', w: ['It', 'cleans', 'my', 'messy', 'room.'] }, { pic: 'hw/s_mess', q: 'What is the problem?', w: ['The', 'robot', 'makes', 'a', 'mess.'] }, { pic: 'hw/s_plan', q: 'What do we do now?', w: ['We', 'make', 'a', 'new', 'plan.'] }],
      DO: ['cleans', 'makes', 'finds', 'carries'], WHAT: ['my room', 'my lunch', 'my shoes', 'my bag'], idea: (a, b) => 'My machine ' + a + ' ' + b + '.', ideaPic: 'hw/s_plan',
      T: { idea: 'What does your machine do?', draw: 'Draw your machine on paper.', fridge: 'My machine is on my fridge!' } },
    g4u1: { title: 'Unit 1: I love reading',
      WORDS: { brain: 'Your brain works when you read.', eye: 'Your eye sees the letters first.', muscle: 'Your brain gets strong, like a muscle.', library: 'The library is quiet and full of books.', notebook: 'I write new words in my notebook.', key: 'The small key opens the door.' },
      FIND: { brain: 'Which part of your body thinks?', eye: 'Which part of your body sees?', muscle: 'What gets stronger when you do sport?', library: 'Where can you borrow books?', notebook: 'Where can you write new words?', key: 'What do you need to open a locked door?' },
      WIPE: ['brain', 'library', 'key'], LOOK: ['muscle', 'eye', 'notebook', 'library', 'brain'], pic: w => 'g4u1_' + ['brain', 'eye', 'muscle', 'library', 'notebook', 'key'].indexOf(w), long: 1, say: w => PACK.g4u1.WORDS[w],
      TRAIN: [{ pic: 'g4u1_0', q: 'What happens when you read?', w: ['My brain', 'gets', 'stronger', 'when', 'I read.'] }, { pic: 'g4u1_3', q: 'Where do you read?', w: ['I read', 'in the', 'library', 'after', 'school.'] }, { pic: 'g4u1_4', q: 'What do you do with new words?', w: ['I write', 'new words', 'in', 'my', 'notebook.'] }],
      DO: ['funny stories', 'animal books', 'comic books', 'adventure stories'], WHAT: ['they are exciting', 'they make me laugh', 'I learn new words', 'they help my brain'], idea: (a, b) => 'I like ' + a + ' because ' + b + '.', ideaPic: 'g4u1_4',
      T: { idea: 'What do you like to read? Why?', draw: 'Draw your favourite book on paper.', fridge: 'My favourite book is on my fridge!' } },
    g3u2: { title: 'Unit 2: Thank you',
      ...book('g3u2'), WIPE: ['farmer', 'moon', 'basket'], LOOK: ['harvest', 'feast', 'card', 'farmer', 'moon'], say: w => cap(w) + '.',
      STORY: [{ w: 'moon', t: ['The moon is big tonight.', 'I want to make a feast!', 'Look out of the window with me.'] }, { w: 'basket', t: ['We need food for the feast.', 'The train can bring it!'] }, { w: 'card', t: ['Many people help us.', 'Who can you thank?'] }, { w: 'feast', t: ['The feast is ready.', 'Thank you, everyone!'] }],
      TRAIN: [{ pic: 'g3u2_0', q: 'Who grows our food?', w: ['The farmer', 'grows', 'our', 'food', 'every day.'] }, { pic: 'g3u2_3', q: 'What is in the basket?', w: ['The basket', 'is', 'full', 'of', 'fruit.'] }, { pic: 'g3u2_4', q: 'What do we eat with our family?', w: ['We', 'eat', 'a', 'big', 'feast.'] }],
      DO: ['Mum', 'Dad', 'Grandma', 'my friend'], WHAT: ['your help', 'the good food', 'the fun day', 'your kind words'], idea: (a, b) => 'Thank you, ' + a + ', for ' + b + '.', ideaPic: 'g3u2_5', tip: 'Give the card to them tomorrow!',
      T: { idea: 'Who do you want to thank?', draw: 'Make your thank you card on paper.', fridge: 'My thank you card is on my fridge!' } },
    g4u2: { title: 'Unit 2: What lives here?',
      ...book('g4u2'), WIPE: ['swallow', 'forest', 'nest'], LOOK: ['bear', 'leaves', 'cave', 'swallow', 'nest'], long: 1, say: w => PACK.g4u2.WORDS[w],
      STORY: [{ w: 'swallow', t: ['Listen! There is a bird at my window.', 'It is a swallow, and it is very cold.', 'Can we help it?'] }, { w: 'forest', t: ['The swallow is looking for a safe place.', 'Our train goes to the forest.'] }, { w: 'nest', t: ['The swallow is safe now.', 'Other animals need homes, too.'] }, { w: 'swallow', t: ['The swallow is flying to a warm place.', 'It says thank you for your help!'] }],
      TRAIN: [{ pic: 'g4u2_2', q: 'Why does the swallow fly away?', w: ['It flies', 'away', 'because', 'it is', 'cold.'] }, { pic: 'g4u2_1', q: 'Where does the bear sleep?', w: ['The bear', 'sleeps in', 'a cave', 'all', 'winter.'] }, { pic: 'g4u2_3', q: 'Why do birds build nests?', w: ['Birds', 'build nests', 'so they', 'can keep', 'eggs safe.'] }],
      DO: ['in the forest', 'in a cave', 'near a river', 'in a tall tree'], WHAT: ['it is safe there', 'it can find food there', 'it can sleep there', 'it can hide there'], idea: (a, b) => 'My animal lives ' + a + ' because ' + b + '.', ideaPic: 'g4u2_0',
      T: { idea: 'Where does your animal live? Why?', draw: 'Draw your animal and its home on paper.', fridge: 'My animal has a home on my fridge!' } } };
  const cap = w => w[0].toUpperCase() + w.slice(1), src = n => (n.includes('/') ? n : 'craft/' + n) + '.webp'; let P = PACK.g3u1;
  const SKY = ['snowy', 'rainy', 'windy', 'foggy', 'starry'], night = w => 'It is a ' + w + ' night.';
  const T = { menu: 'This is my homework book.', wipe: 'Wipe the window with your finger.', what: 'What is it?', again: 'Listen again.', say: 'Now you say it.', hear: 'I am listening.', mic: 'Tap the microphone and say it.', retry: 'Good try! Say it one more time.', good: 'Very good!', tried: 'Good try!', train: 'Put the words on the train.', coins: 'You get ten coins!', more: 'You get more coins!', light: 'Look! My room is brighter.', look: 'Look! Here comes the train!', all: 'My homework is finished. Good morning, Emberwing!', magic: 'Now my window is magic. Tap the window!', sky: 'Tap the yellow word.', next: 'All my homework is finished!', book: 'My homework book is on the desk.', later: 'Finish your homework. Then the window is magic.', open: 'Tap the letter.', write: 'Write your sentence, too.', faces: 'Only your drawing, please. No faces!' }, COMMON = Object.values(T); for (const k in PACK.g3u1.T) Object.defineProperty(T, k, { get: () => P.T[k] }); // the three lines that change with the grade
  const lines = () => [...COMMON, ...Object.values(PACK).flatMap(p => [...Object.values(p.T), ...Object.values(p.WORDS), ...Object.values(p.FIND), ...Object.keys(p.WORDS).map(w => cap(w) + '.'), ...(p.STORY || []).flatMap(s => s.t), ...(p.tip ? [p.tip] : []), ...p.TRAIN.flatMap(t => [t.q, t.w.join(' ')]), ...p.DO.flatMap(a => p.WHAT.map(b => p.idea(a, b)))]), ...SKY.map(night)];

  /* L2 phonetic-forgiving ASR matcher (transplanted from ears-l2.js philosophy for Turkish/Arabic A1 learners; zero voice saved) */
  const plain = s => s.toLowerCase().replace(/[^a-z ]/g, '').trim(), dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
  const L2_ALIASES = {
    eye: ['aye', 'eyes'], brain: ['brane', 'brains'], muscle: ['mussel', 'mussle', 'masel', 'muscles'],
    library: ['lieberry', 'liberry', 'liberary'], notebook: ['notbook', 'notebuk', 'notebooks'], key: ['ki', 'kee', 'keys'],
    machine: ['masheen', 'macheen', 'mashin', 'machines'], mirror: ['miror', 'mirrer', 'mirrors'],
    broom: ['brum', 'brooms'], wheels: ['wheel', 'weels', 'veels'],
    plan: ['plen', 'plans', 'blan'], toolbox: ['tulbox', 'toolboks'],
    farmer: ['farma', 'farmers'], harvest: ['harvist', 'harbest', 'harves'], moon: ['mun', 'moons'],
    basket: ['baskit', 'bascet', 'baskets'], feast: ['feasts'], card: ['cards'],
    swallow: ['sallow', 'swallows'], forest: ['forrest', 'forests'], nest: ['nests'],
    bear: ['bears'], leaves: ['leaf', 'leves', 'leave'], cave: ['caves'],
    cleans: ['clean', 'clins'], messy: ['massy'], robot: ['robet', 'robott', 'robots']
  };
  const L2_BLOCK = { broom: ['bloom'], feast: ['fast'], bear: ['beer'] };
  const normL2 = s => s.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/sh/g, 's').replace(/th/g, 't').replace(/(.)\1+/g, '$1');
  const near = (a, b) => {
    if (window.ClubhouseEars && typeof window.ClubhouseEars.near === 'function') return window.ClubhouseEars.near(a, b);
    if (!a || !b) return false;
    if (a === b) return true;
    const bl = L2_BLOCK[b]; if (bl && bl.includes(a)) return false;
    const al = L2_ALIASES[b]; if (al && al.includes(a)) return true;
    if (b.length >= 4 && normL2(a) === normL2(b)) return true;
    const maxD = b.length > 8 ? 2 : b.length > 4 ? 1 : 0;
    if (!maxD) return false;
    if (b.length <= 6 && a[0] !== b[0]) return false;
    return dist(a, b) <= maxD;
  };
  const SMALL = new Set('i it is a an the my me your in on to of and they are for with can all'.split(' '));
  function heard(text, want, focusWord) {
    if (window.ClubhouseEars && typeof window.ClubhouseEars.heard === 'function') return window.ClubhouseEars.heard(text, want, focusWord);
    const h = plain(text).split(/\s+/).filter(Boolean), w = plain(want).split(/\s+/).filter(Boolean);
    if (!h.length || !w.length) return false;
    const joined = h.join('');
    const fw = focusWord ? plain(focusWord) : '';
    const hasFocus = !fw || h.some(x => near(x, fw)) || near(joined, fw);
    if (w.length === 1) return h.some(x => near(x, w[0])) || near(joined, w[0]);
    if (w.length === 2 && fw) return hasFocus && h.some(x => near(x, w[0]) || near(x, w[1]));
    const left = h.slice(), hit = w.filter(x => { const i = left.findIndex(y => near(y, x)); if (i < 0) return false; left.splice(i, 1); return true; });
    const big = w.filter(x => !SMALL.has(x)), hitBig = hit.filter(x => !SMALL.has(x));
    const needBig = Math.max(Math.min(2, big.length), Math.ceil(big.length * 0.5));
    return hasFocus && ((big.length && hitBig.length >= needBig) || hit.length >= Math.ceil(w.length * 0.55));
  }
  let rec = null; const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  function listen(want, focusWord) { // 'yes', 'no' or 'off' (no microphone here)
    return new Promise(done => {
      const C = SR(); if (!C) { done('off'); return; } let over = false; const end = v => { if (over) return; over = true; clearTimeout(clock); try { rec && rec.abort(); } catch (e) {} rec = null; done(v); }, clock = setTimeout(() => end('no'), 7500), t0 = Date.now(); listen.stop = () => end('stop');
      const go = () => { if (over) return; const r = rec = new C(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.onresult = e => { for (const g of e.results) for (const a of g) if (heard(a.transcript, want, focusWord)) { end('yes'); return; } if ([...e.results].some(g => g.isFinal)) end('no'); }; r.onerror = e => { if (/not-allowed|service|audio-capture|network/.test(e.error)) end('off'); }; r.onend = () => { if (!over) { if (Date.now() - t0 < 7000) setTimeout(go, 250); else end('no'); } }; try { r.start(); } catch (e) { end('off'); } }; go();
    });
  }

  /* which homework is it? Unit 2 stays closed until the teacher explicitly flips OPEN_UNITS below to 1.
     Once opened, the next unit arrives on the Monday after the previous unit is finished (and must also exist in cloud pay). */
  const OPEN_UNITS = { g3u1: 1, g4u1: 1, g3u2: 0, g4u2: 0 };
  const CHAIN = { 3: ['g3u1', 'g3u2'], 4: ['g4u1', 'g4u2'] }, monday = t => { const d = new Date(t || 0); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return +d; };
  let pays = null; const more = u => { const c = CHAIN[u[1]], n = c[c.indexOf(u) + 1]; return !!n && !!OPEN_UNITS[n] && (!pays || pays[n + ':1'] !== undefined); };
  function unitFor(g, o) {
    const S = LivingThings.me(), c = CHAIN[g]; if (!c) return S.hw.unit; if (o) pays = o.pay || {}; const book = u => S.hw.unit === u ? S.hw : (S.past || {})[u] || {}, all = u => o ? [1, 2, 3].every(i => o.homework.includes(u + ':' + i)) : book(u).part > 2;
    if (!o && /[?&]unit=2\b/.test(location.search)) return c[1]; let i = 0; while (more(c[i]) && all(c[i]) && Date.now() >= monday(book(c[i]).done)) i++; return c[i];
  }

  function LivingHomework(api) {
    const { snd } = api, $ = id => document.getElementById(id), hw = $('hw'), page = $('in'), dock = $('dock'), L = LivingThings, TEACHER = !LivingCloud.on && /[?&]teacher\b/.test(location.search);
    const H = () => { const s = L.me(); P = PACK[s.hw && s.hw.unit] || PACK.g3u1; return s.hw = s.hw || { part: 0, at: [0, 0, 0], xp: 0, words: {}, idea: '', photo: '' }; };
    if (!LivingCloud.on && !/[?&]week=done\b/.test(location.search)) L.unit(unitFor(L.me().hw.unit[1])); const early = []; let mode = '', run = 0, train = null, sky = false, skipFn = null; // mode: '', 'book', 'train', 'sky'
    const wait = ms => new Promise(r => setTimeout(r, ms)), img = n => 'hw/' + n + '.webp', el = (h, box) => { box.innerHTML = h; return box; };
    const line = (t, quiet) => { const e = $('line'); if (e) e.textContent = t; if (!quiet) snd.voice(t); };
    const block = (t, extra) => `<button class="blk ${extra || ''}" data-w="${t}"><span>${t}</span></button>`, mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
    const alive = r => r === run, saved = () => { L.save(); api.changed(); };
    const press = (box, sel, r, f) => box.querySelectorAll(sel).forEach(b => b.onclick = () => { if (alive(r)) f(b); });
    const wrong = b => { b.classList.remove('wob'); void b.offsetWidth; b.classList.add('wob'); snd.play('bell_sleepy', .35, .9); };
    const slip = w => { const m = H().miss = H().miss || {}; m[w] = Math.min(99, (m[w] || 0) + 1); L.save(); }; // the teacher sees which words were hard
    const pay = (key, spoken) => { const h = H(); if (h.words[key]) return 0; h.words[key] = 1; const n = spoken ? 2 : 1; h.xp += n; L.save(); return n; }, plus = (n, box) => { if (!n || LivingCloud.on) return; const p = document.createElement('div'); p.className = 'plus'; p.textContent = '+' + n + ' XP'; box.appendChild(p); setTimeout(() => p.remove(), 1500); };

    /* say it: the microphone, or "I said it" (reveals after 5s or 1 retry — never traps shy A1 kids!) */
    function speak(r, want, key, box, vo, focusWord) {
      return new Promise(async done => {
        el(`<button class="rnd" id="mic" aria-label="Speak"></button>${block('I said it', 'soft')}<button class="rnd small" id="ear2" aria-label="Listen again"></button>`, box); $('ear2').onclick = () => { if (!busy) snd.voice(vo || want); }; if (SR() && !L.me().mic) $('micnote').textContent = 'The phone\'s own speech service hears the words. We save no voice.'; const mic = $('mic'), said = box.querySelector('.blk'); let tries = 0, busy = false, closed = false; const help = () => { if (!closed) said.hidden = false; }; said.hidden = !!SR(); setTimeout(help, 5000);
        const fin = async ok => { if (closed || !alive(r)) return; closed = true; listen.stop && listen.stop(); plus(pay(key, ok === true), box); snd.play('note', .5, 1.5); if (ok) { line(ok === true ? T.good : T.tried); await wait(1000); } else await wait(550); done(); };
        said.onclick = () => { if (tries > 0) slip(key.replace(/^w_/, '')); fin(false); };
        mic.onclick = async () => { if (busy || closed) return; busy = true; if (!L.me().mic) { L.me().mic = 1; L.save(); } snd.hush(); mic.classList.add('on'); line(T.hear, true); const v = await listen(want, focusWord); mic.classList.remove('on'); busy = false; if (closed || !alive(r) || v === 'stop') return; if (v === 'yes') fin(true); else if (v === 'off') { help(); line('Say it, then tap "I said it".', true); $('micnote').textContent = SR() ? 'The microphone is off here.' : 'To use the microphone, open this page in Chrome.'; mic.classList.add('dim'); } else if (++tries > 1) { slip(key.replace(/^w_/, '')); fin('tried'); } else { help(); line(T.retry); } };
      });
    }

    /* ---- the book ---- */
    const paper = (mid, foot) => el(`<div id="line"></div><div id="mid">${mid}</div><div id="foot">${foot || ''}</div><div id="micnote"></div>`, page);
    const addSkip = (box, label, fn) => { if (!TEACHER || !box) return; const b = document.createElement('button'); b.className = 'blk soft tskip'; b.innerHTML = `<span>${label}</span>`; b.onclick = () => { listen.stop && listen.stop(); snd.hush(); snd.play('paper', .5); fn(); }; box.appendChild(b); };
    function menu() {
      const r = ++run, h = H(), N = ['Words', 'Sentences', 'My idea'], g = h.unit[1] === '4' ? 4 : 3, u = h.unit[3] === '2' ? 2 : 1;
      const foot = TEACHER
        ? block('Grade ' + g, 'soft') + block('Unit ' + u, 'soft') + block('How it works', 'gold') + block('For parents', 'soft')
        : (LivingCloud.on ? '' : block('Grade ' + g, 'soft')) + block(h.part > 2 ? 'Receipt ✓' : 'For parents', h.part > 2 ? 'gold' : 'soft');
      paper('<div class="list">' + N.map((n, i) => `<button class="row ${i < h.part ? 'done' : i === h.part ? 'now' : TEACHER ? '' : 'zz'}" data-i="${i}"><b>${i + 1}</b><span>${n}</span><img src="${img('star')}" alt=""></button>`).join('') + '</div>', foot);
      if (TEACHER) $('foot').classList.add('tfoot');
      line(h.part > 2 ? T.next : T.menu);
      $('micnote').textContent = h.part > 2 && h.done
        ? 'Finished on ' + new Date(h.done).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '.' + (LivingHomework.more(h.unit) ? ' The next letter comes on Monday.' : '')
        : TEACHER ? (P.title || '') + ' · Teacher preview' : P.title || '';
      const fb = page.querySelectorAll('#foot .blk');
      if (TEACHER) {
        fb[0].onclick = () => { const ng = g === 4 ? 3 : 4; L.unit('g' + ng + 'u' + u); L.me().grade = ng === 4 ? 1 : 0; L.save(); snd.play('paper', .6); menu(); };
        fb[1].onclick = () => { const nu = u === 2 ? 1 : 2; L.unit('g' + g + 'u' + nu); L.save(); snd.play('paper', .6); menu(); };
        fb[2].onclick = () => { snd.play('paper', .6); guide(); };
        fb[3].onclick = () => { snd.play('paper', .6); parents(); };
      } else {
        fb[fb.length - 1].onclick = () => { snd.play('paper', .6); parents(); };
        if (!LivingCloud.on && fb.length > 1) fb[0].onclick = () => { const g4 = g !== 4; L.unit(LivingHomework.unitFor(g4 ? 4 : 3)); L.me().grade = g4 ? 1 : 0; L.save(); snd.play('paper', .6); menu(); };
      }
      press(page, '.row', r, b => { const i = +b.dataset.i; if (i > h.part && !TEACHER) { wrong(b); return; } snd.play('paper', .6); [words, sentences, myIdea][i](); });
    }
    function guide() { // visual teacher walkthrough inside the desk book (shown only in ?teacher mode)
      const r = ++run, h = H();
      const cards = [
        [src(P.pic(P.WIPE[0])), '1 · Words (5 min)', 'Wipe frost · Listen & find · Speak first (no red X)', 0],
        ['room/engine.webp', '2 · Sentences (5 min)', 'Tap words on the toy train · Drives onto the street', 1],
        ['hw/crayon.webp', '3 · My idea (5 min)', 'Build sentence · Ink writes · Draw & pin to fridge', 2]
      ];
      paper(`<div class="guide-grid">${cards.map(([im, t, d, i]) => `<div class="gcard"><img src="${im}" alt=""><div class="gcard-txt"><b>${t}</b><span>${d}</span></div>${block('Try', 'gold')}</div>`).join('')}</div><div class="payoff"><img src="${img('star')}" alt=""><span>Lights the room · Earns coins &amp; XP · Wakes Emberwing · Voice &amp; drawings stay private.</span></div>`, block('Magic Window', 'gold') + block('Back to book', 'soft'));
      $('foot').classList.add('tfoot');
      line('How homework works', true);
      $('micnote').textContent = (P.title || '') + ' · Tap Try for any part';
      page.querySelectorAll('.gcard .blk').forEach((b, i) => { b.onclick = () => { if (!alive(r)) return; snd.play('paper', .6); [words, sentences, myIdea][i](); }; });
      const fb = page.querySelectorAll('#foot .blk');
      fb[0].onclick = () => { if (!alive(r)) return; snd.play('paper', .6); hide(); magic(); };
      fb[1].onclick = () => { if (!alive(r)) return; snd.play('paper', .6); menu(); };
    }
    function parents() { // Bezos Trilingual Parent Receipt (EN / AR / TR): Done Today badge + exact privacy clarity + Clean button
      const r = ++run, h = H(), doneAll = h.part > 2;
      let lang = 'en'; try { lang = localStorage.getItem('mender_parent_lang') || 'en'; } catch (e) {}
      if (!/^(en|ar|tr)$/.test(lang)) lang = 'en';
      const hard = Object.entries(h.miss || {}).filter(([, c]) => c > 0).map(([w]) => w).slice(0, 5);
      const dtStr = h.done ? new Date(h.done).toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }) : '';
      const started = h.part > 0 || Object.keys(h.words || {}).length > 0;
      const COPY = {
        en: {
          dir: 'ltr', title: doneAll ? "Weekly English (3 × 5 min): DONE ✓" : `Weekly English (3 × 5 min): ${h.part} / 3`,
          parts: ['Words', 'Sentences', 'My idea'],
          hard: !started ? 'Not started yet — 3 short parts (5 min each).' : hard.length ? `Words to review together: ${hard.join(', ')}` : 'Words practised so far — no trouble spots recorded.',
          mic: `<b>Microphone:</b> the phone's own speech service (Google or Apple) hears the words. We save no voice. "I said it" works without it.`,
          photo: `<b>Photo:</b> The drawing stays on this phone. If the child taps "Send to the museum", the teacher sees it first. If the teacher says yes, the class can see it with the child's first name.`,
          teacher: `<b>The teacher sees:</b> what is finished, the hard words and the sentence. <b>Real prizes:</b> the teacher says yes or no; if no, the coins come back.`,
          clean: 'Clean this phone', sure: 'Yes, clean it'
        },
        ar: {
          dir: 'rtl', title: doneAll ? 'الواجب الأسبوعي (3 × 5 دقائق): مكتمل ✓' : `تقدّم الواجب (3 × 5 دقائق): ${h.part} من 3`,
          parts: ['الكلمات', 'الجمل', 'فكرتي'],
          hard: !started ? 'لم يبدأ بعد — 3 أجزاء قصيرة (5 دقائق لكل جزء).' : hard.length ? `كلمات مفيدة للمراجعة معاً: ${hard.join(' ، ')}` : 'تم التدرّب على الكلمات — لا توجد كلمات صعبة مسجّلة.',
          mic: `<b>الميكروفون:</b> خدمة النطق في الهاتف فقط تسمع الكلمات. لا نحفظ أي صوت أبداً، وزر "I said it" يعمل بدون ميكروفون.`,
          photo: `<b>صورة الرسمة:</b> تبقى على هذا الهاتف. إذا ضغط الطفل "Send to the museum"، تراها المعلمة أولاً، وإن وافقت تظهر للصف باسمه الأول فقط.`,
          teacher: `<b>ما تراه المعلمة:</b> ما تم إنجازه، الكلمات الصعبة، والجملة. <b>الجوائز الحقيقية:</b> توافق عليها المعلمة، وإن لم توافق تعود العملات للطفل.`,
          clean: 'تنظيف هذا الهاتف', sure: 'نعم، نظّف الهاتف'
        },
        tr: {
          dir: 'ltr', title: doneAll ? 'Haftalık İngilizce (3 × 5 dk): TAMAMLANDI ✓' : `Haftalık İngilizce (3 × 5 dk): ${h.part} / 3`,
          parts: ['Kelimeler', 'Cümleler', 'Benim Fikrim'],
          hard: !started ? 'Henüz başlanmadı — 3 kısa bölüm (her biri 5 dk).' : hard.length ? `Birlikte tekrar edilecek kelimeler: ${hard.join(', ')}` : 'Kelimeler çalışıldı — zorlanılan kelime kaydedilmedi.',
          mic: `<b>Mikrofon:</b> Kelimeleri yalnızca telefonun kendi konuşma servisi duyar. Ses kaydı tutulmaz. "I said it" butonu mikrofonsuz çalışır.`,
          photo: `<b>Çizim fotoğrafı:</b> Çizim bu telefonda kalır. Çocuk "Send to the museum" derse önce öğretmen görür; onaylarsa sınıf sadece ilk isimle görebilir.`,
          teacher: `<b>Öğretmen şunları görür:</b> tamamlanan bölümler, zor kelimeler ve cümle. <b>Gerçek ödüller:</b> öğretmen onaylar; reddedilirse jetonlar geri döner.`,
          clean: 'Bu telefonu temizle', sure: 'Evet, temizle'
        }
      };
      const render = () => {
        const c = COPY[lang];
        const pills = c.parts.map((n, i) => `<span class="rcpt-pill ${i < h.part ? 'ok' : ''}">${i < h.part ? '✓ ' : ''}${n}</span>`).join('');
        paper(
          `<div class="receipt" dir="${c.dir}">` +
            `<div class="rcpt-langs">` +
              `<button class="rlang ${lang === 'en' ? 'on' : ''}" data-l="en">English</button>` +
              `<button class="rlang ${lang === 'ar' ? 'on' : ''}" data-l="ar">العربية</button>` +
              `<button class="rlang ${lang === 'tr' ? 'on' : ''}" data-l="tr">Türkçe</button>` +
            `</div>` +
            `<div class="rcpt-badge ${doneAll ? 'done' : ''}"><span>${c.title}</span>${dtStr ? `<small>${dtStr}</small>` : ''}</div>` +
            `<div class="rcpt-grid">${pills}</div>` +
            `<div class="rcpt-note">${c.hard}</div>` +
            `<div class="grown"><p>${c.mic}</p><p>${c.photo}</p><p>${c.teacher}</p></div>` +
          `</div>`,
          block(c.clean, 'soft')
        );
        line(lang === 'ar' ? 'إيصال الأهل' : lang === 'tr' ? 'Veli Özeti' : 'For parents', true);
        page.querySelectorAll('.rlang').forEach(btn => {
          btn.onclick = () => { if (!alive(r)) return; lang = btn.dataset.l; try { localStorage.setItem('mender_parent_lang', lang); } catch (e) {} snd.play('click', .4); render(); };
        });
        let sure = false;
        page.querySelector('#foot .blk').onclick = async e => {
          if (!alive(r)) return;
          const b = e.currentTarget, t = b.querySelector('span');
          if (!sure) { sure = true; t.textContent = c.sure; b.classList.add('gold'); $('micnote').textContent = LivingCloud.on ? 'The room and coins stay safe with the teacher. The photo goes away.' : 'The room, coins and photo on this phone go away.'; return; }
          sure = false;
          if (LivingCloud.on) { await LivingCloud.push(); if (L.me().dirty || L.me().wears) { t.textContent = 'Try again later'; b.classList.remove('gold'); return; } }
          L.forget(); LivingCloud.gate ? LivingCloud.gate('This phone is clean.', true, true) : location.reload();
        };
      };
      render();
    }
    function scene(r, i) { // one page of the story: a picture and short lines, one after the other
      const s = P.STORY && P.STORY[i]; if (!s) return Promise.resolve();
      return new Promise(done => { let on = true; const go = () => { if (!on || !alive(r)) return; on = false; snd.hush(); snd.play('paper', .5); done(); }; paper(`<div class="pic big tale"><img src="${src(P.pic(s.w))}" alt=""></div>`, block(i === 3 ? 'Finish' : 'Next', 'gold')); press(page, '#foot .blk', r, go);
        let n = 0; const tell = async () => { const me = ++n; for (const t of s.t) { if (!on || !alive(r) || me !== n) return; line(t, true); await snd.read(t); await wait(450); } }; page.querySelector('.tale').onclick = () => { if (on && alive(r)) tell(); }; tell(); });
    }
    const starts = i => { const h = H(); if (h.at[i] >= 99) h.at[i] = 0; return h.at[i]; }, mark = (i, n) => { H().at[i] = n; L.save(); };
    async function words() {
      const r = ++run, miss = [];
      // Cross-day SRS: automatically pull up to 2 previously missed words from H().miss into today's review!
      const srsDue = Object.entries(H().miss || {}).filter(([w, c]) => c > 0 && P.WORDS[w]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w);
      const steps = [...P.WIPE.map(w => ['wipe', w]), ...P.LOOK.map(w => ['find', w]), ...srsDue.map(w => ['srs', w]), ...Object.keys(P.WORDS).map(w => ['say', w])];
      if (!starts(0)) await scene(r, 0); if (!alive(r)) return;
      for (let i = starts(0); i < steps.length; i++) {
        const [k, w] = steps[i]; mark(0, i);
        if (k === 'say' && miss.length) { for (const m of miss.splice(0)) { await find(r, m, true); if (!alive(r)) return; } }
        let jump = false;
        skipFn = () => { jump = true; };
        await (k === 'wipe' ? wipe : k === 'find' ? find : k === 'srs' ? ((rr, ww) => find(rr, ww, 'srs')) : sayWord)(r, w, miss);
        skipFn = null;
        if (!alive(r)) return;
        if (jump) { const nxt = steps.findIndex((s, j) => j > i && s[0] !== k); if (nxt < 0) break; i = nxt - 1; }
      }
      mark(0, 99); finish(0);
    }
    const dots = () => { const n = H().at[0]; return `<div class="dots">${Array.from({ length: P.WIPE.length + P.LOOK.length + Object.keys(P.WORDS).length }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`; };
    function wipe(r, w, miss) {
      return new Promise(done => {
        paper(`<div class="pic big"><img src="${src(P.pic(w))}" alt=""><canvas id="ice" width="480" height="480"></canvas></div>`, dots()); line(T.wipe); addSkip($('foot'), 'Next step →', () => { skipFn && skipFn(); done(); }); let shown = 0; const c = $('ice'), g = c.getContext('2d', { willReadFrequently: true }), ice = i => g.drawImage(i, 0, 0, 480, 480); let lastP = null, open = false, rub = 0; livingPic(img('frost_pane'), ice);
        const at = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 480, (e.clientY - b.top) / b.height * 480]; };
        const clear = () => { if (open) return; const d = g.getImageData(0, 0, 480, 480).data; let n = 0, k = 0; for (let y = 12; y < 480; y += 24) for (let x = 12; x < 480; x += 24) { k++; if (d[(y * 480 + x) * 4 + 3] < 90) n++; } if (n / k > .5) { open = true; c.style.opacity = 0; snd.play('note', .5, 1.25); setTimeout(() => alive(r) && choose(), 550); } };
        const move = e => { if (!lastP || open) return; const p = at(e); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (const [q, a] of [[96, .35], [70, 1]]) { g.globalAlpha = a; g.lineWidth = q; g.beginPath(); g.moveTo(...lastP); g.lineTo(p[0] + .1, p[1]); g.stroke(); } lastP = p; if (++rub % 14 === 1) snd.play('flutter', .18, 1.6); if (rub % 5 === 0) clear(); };
        setTimeout(async () => { for (let i = 0; i < 26 && alive(r) && !rub && !shown && !open; i++) { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 60; g.globalAlpha = .5; const f = u => [110 + u * 10, 150 + Math.sin(u * .9) * 34]; g.beginPath(); g.moveTo(...f(i)); g.lineTo(...f(i + 1)); g.stroke(); await wait(36); } }, 2600);
        c.onpointerdown = e => { shown = 1; try { c.setPointerCapture(e.pointerId); } catch (x) {} lastP = at(e); move(e); }; c.onpointermove = move; c.onpointerup = c.onpointercancel = () => { lastP = null; clear(); };
        function choose() { // speak first, with 5s soft "Words" fallback so shy kids are never stuck for 25s
          if (!SR()) { cards(); return; } line(T.what); el('<button class="rnd" id="mic" aria-label="Speak"></button>' + block('Words', 'soft'), $('foot')); addSkip($('foot'), 'Next step →', () => { over = true; skipFn && skipFn(); done(); }); const mic = $('mic'), showW = $('foot').querySelector('.blk:not(.tskip)'); showW.hidden = true; let tries = 0, busy = false, over = false; const help = () => { if (over || !alive(r) || !mic.isConnected) return; over = true; cards(); };
          showW.onclick = () => { if (!over && alive(r)) help(); };
          setTimeout(() => { if (!over && alive(r) && showW.isConnected) showW.hidden = false; if (!over && !busy && !tries && alive(r) && mic.isConnected) line(T.mic); }, 5000);
          if (!L.me().mic) $('micnote').textContent = 'The phone\'s own speech service hears the words. We save no voice.';
          mic.onclick = async () => { if (busy || over || !alive(r)) return; busy = true; if (!L.me().mic) { L.me().mic = 1; L.save(); } snd.hush(); mic.classList.add('on'); line(T.hear, true); const v = await listen(w, w); mic.classList.remove('on'); busy = false; if (over || !alive(r) || v === 'stop') return; $('micnote').textContent = '';
            if (v === 'yes') { over = true; mic.style.visibility = 'hidden'; snd.play('note', .5, 1.5); line(P.WORDS[w]); await wait(P.long ? 2600 : 1900); if (alive(r)) done(); } else if (v === 'off') help(); else if (++tries > 1) { if (!miss.includes(w)) { miss.push(w); slip(w); } help(); } else { showW.hidden = false; line(T.retry); } };
        }
        function cards() { const o = mix(Object.keys(P.WORDS).filter(x => x !== w)).slice(0, 1); line(T.what); el(mix([w, ...o]).map(x => block(x)).join(''), $('foot')); addSkip($('foot'), 'Next step →', () => { skipFn && skipFn(); done(); }); let ok = false; press(page, '#foot .blk:not(.tskip)', r, async b => { if (ok) return; if (b.dataset.w !== w) { wrong(b); if (!miss.includes(w)) { miss.push(w); slip(w); } snd.voice(P.WORDS[w]); page.querySelector(`#foot [data-w="${w}"]`).classList.add('gold'); return; } ok = true; b.classList.add('gold'); snd.play('note', .5, 1.5); line(P.WORDS[w]); await wait(2100); done(); }); }
      });
    }
    function find(r, w, back) {
      return new Promise(done => {
        const isReview = back === true || back === 'srs';
        const o = mix([w, ...mix(Object.keys(P.WORDS).filter(x => x !== w && !(w === 'mess' && x === 'tidy' && isReview) && !((P.NOT || {})[w] || []).includes(x))).slice(0, isReview ? 1 : 3)]);
        paper(`<div class="four ${o.length < 3 ? 'two' : ''}">${o.map(x => `<button class="pic" data-w="${x}"><img src="${src(P.pic(x))}" alt=""></button>`).join('')}</div>`, '<button class="rnd" id="ear" aria-label="Listen again"></button>');
        line(P.FIND[w]); $('ear').onclick = () => snd.voice(P.FIND[w]); addSkip($('foot'), 'Next step →', () => { skipFn && skipFn(); done(); });
        let ok = false, clean = true;
        press(page, '.pic', r, async b => {
          if (ok) return;
          if (b.dataset.w !== w) { clean = false; wrong(b); b.style.opacity = .45; if (Array.isArray(back) && !back.includes(w)) { back.push(w); slip(w); } snd.read(cap(b.dataset.w) + '.').then(() => wait(250)).then(() => { if (alive(r) && !ok) snd.voice(P.FIND[w]); }); return; }
          ok = true; b.classList.add('yes');
          if (clean && back === 'srs' && H().miss && H().miss[w] > 0) { H().miss[w]--; L.save(); }
          snd.play('note', .5, 1.5); line(P.WORDS[w]); await wait(1800); done();
        });
      });
    }
    async function sayWord(r, w) {
      const t = P.say(w), shown = P.long ? t.replace(new RegExp('\\b(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'i'), '<mark>$1</mark>') : w;
      paper(`<div class="pic big"><img src="${src(P.pic(w))}" alt=""></div><div class="word ${P.long ? 'long' : ''}">${shown}</div>`, '<div id="mouth"></div>'); line(T.say, true); snd.voice(t);
      await new Promise(done => { speak(r, P.long ? t : w, 'w_' + w, $('mouth'), t, w).then(done); addSkip($('foot'), 'Finish →', () => { skipFn && skipFn(); done(); }); });
    }

    /* ---- the word train: the real toy train on my rug ---- */
    async function sentences() {
      const r = ++run; if (!starts(1)) await scene(r, 1); if (!alive(r)) return; mode = 'train'; hw.classList.remove('on'); api.mode('train'); await wait(700); el('', page); if (!alive(r)) return; dock.classList.add('on');
      for (let i = starts(1); i < P.TRAIN.length; i++) {
        mark(1, i); const S = P.TRAIN[i]; train = { long: Math.max(...S.w.map(x => x.length)), words: Array(5).fill(''), i: 0, hop: 0 }; api.wagon(0); el(`<div id="line"></div><div class="pic card"><img src="${src(S.pic)}" alt=""></div><div id="mid2"></div><div id="micnote"></div>`, dock); line(S.q); await wait(1900); if (!alive(r)) return; if (i === 0) { line(T.train); await wait(2300); if (!alive(r)) return; } line(S.q, true); snd.voice(S.w.join(' '));
        let driveNow = false;
        await build(r, S, () => { driveNow = true; train.words = S.w.slice(); train.i = 5; });
        if (!alive(r)) return;
        if (driveNow) break;
        await wait(500); line(T.say, true); snd.voice(S.w.join(' ')); await speak(r, S.w.join(' '), 't_' + i, $('mid2')); if (!alive(r)) return; train.hop = 1.2; snd.play('whistle', .5); await wait(1300); if (!alive(r)) return;
      }
      mark(1, 99); dock.classList.remove('on'); el('', dock); api.go(); await wait(2600); if (!alive(r)) return; finish(1);
    }
    function build(r, S, onDrive) {
      return new Promise(done => {
        const box = $('mid2'); el(mix(S.w).map(w => block(w)).join('') + '<button class="rnd small" id="ear" aria-label="Listen again"></button>', box); $('ear').onclick = () => snd.voice(S.w.join(' ')); addSkip(box, 'Drive train →', () => { onDrive && onDrive(); done(); }); let bad = 0;
        press(box, '.blk:not(.tskip)', r, b => {
          if (b.classList.contains('used')) return; const want = S.w[train.i];
          if (b.dataset.w !== want) {
            wrong(b); bad++;
            if (bad === 1) snd.voice(S.w.join(' '));
            else if (bad === 2) { b.style.opacity = '.55'; snd.voice(S.w.join(' ')); }
            else { box.querySelector(`[data-w="${want}"]`).classList.add('gold'); snd.voice(S.w.join(' ')); }
            return;
          }
          bad = 0; box.querySelectorAll('.blk').forEach(x => { x.style.opacity = ''; }); const n = train.i++, a = b.getBoundingClientRect(), q = api.wagonAt(n), sp = b.cloneNode(true); b.classList.add('used'); b.classList.remove('gold'); sp.classList.remove('gold'); sp.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:30;pointer-events:none;transition:transform .42s cubic-bezier(.3,.7,.3,1)`; document.body.appendChild(sp); void sp.offsetWidth;
          sp.style.transform = `translate(${q[0] - a.left - a.width / 2}px,${q[1] - a.top - a.height / 2}px) scale(.6)`; setTimeout(() => { sp.remove(); if (!alive(r) || !train) return; train.words[n] = want; train.bump = n; train.hop = .3; snd.play('click', .7, 1 + n * .08); if (train.i < 5) api.wagon(train.i); else { api.wagon(2); snd.play('note', .5, 1.5); done(); } }, 430);
        });
      });
    }

    /* ---- my idea ---- */
    async function myIdea() {
      const r = ++run; mode = 'book'; let a = '', b = ''; await scene(r, 2); if (!alive(r)) return;
      const choose = (list, f) => new Promise(done => { el(list.map(x => block(x)).join(''), $('foot')); press(page, '#foot .blk', r, x => { snd.play('click', .6); done(x.dataset.w); }); });
      paper(`<img class="crayon" src="${img('crayon')}" alt=""><div class="mine ${P.long ? 'long' : ''}">${P.idea('<u id="ga"></u>', '<u id="gb"></u>')}</div>`, ''); line(T.idea); a = await choose(P.DO); $('ga').textContent = a; b = await choose(P.WHAT); $('gb').textContent = b; const s = P.idea(a, b); await wait(500); if (!alive(r)) return;
      paper(`<div class="ink ${P.long ? 'long' : ''}"><span>${s}</span><img src="${img('crayon')}" alt=""></div>`, '<div id="mouth"></div>'); snd.voice(s); snd.play('paper', .4); await wait(3000); if (!alive(r)) return; line(T.say, true); await speak(r, s, 'idea', $('mouth')); if (!alive(r)) return; H().idea = s; L.save();
      paper(`<div class="sheet"><img src="${img('sheet')}" alt=""><img id="shot" alt=""></div><div class="tip">Write your sentence, too: a capital letter, finger spaces, a full stop. Then take a photo of the paper only.${P.tip ? ' ' + P.tip : ''}</div>`, `<label class="rnd" id="cam" aria-label="Take a photo or choose one"><input type="file" accept="image/*"></label>${block('I drew it', 'soft')}`); line(T.draw, true); if (H().photo) $('shot').src = H().photo; (async () => { for (const t of [T.draw, T.write, T.faces, ...(P.tip ? [P.tip] : [])]) { if (!alive(r) || !$('cam')) return; await snd.read(t); await wait(300); } })();
      await new Promise(done => { page.querySelector('#cam input').onchange = async e => { const f = e.target.files[0]; if (!f || !alive(r)) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 640 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); H().photo = c.toDataURL('image/jpeg', .78); URL.revokeObjectURL(u); L.save(); $('shot').src = H().photo; snd.play('note', .5, 1.5); page.querySelector('#foot .blk span').textContent = 'Put it up'; page.querySelector('#foot .blk').classList.add('gold'); }; i.onerror = () => URL.revokeObjectURL(u); i.src = u; }; press(page, '#foot .blk', r, () => done()); });
      if (!alive(r)) return; await scene(r, 3); if (!alive(r)) return; mark(2, 99); hide(); api.fridge(); await wait(1500); if (!alive(r)) return; snd.play('click', .7); snd.say(T.fridge); await wait(2800); if (!alive(r)) return; finish(2);
    }

    /* ---- the end of a part: coins, light, and something new in the world ---- */
    async function finish(p) {
      const h = H(), first = h.part === p; const r = run; if (first) { h.part = p + 1; if (p === 2) h.done = Date.now(); if (!LivingCloud.on) L.me().coins += 10; saved(); }
      hide(); train = null; mode = ''; const paid = first && (!LivingCloud.on || await LivingCloud.part()); if (r !== run) return; if (paid) api.reward(); else api.mode(''); if (!first) return; if (paid) { snd.play('coin', .6); snd.say(LivingCloud.on ? T.more : T.coins); await wait(2300); } if (r !== run) return; api.light();
      if (p === 1) { await api.show(); return; } if (p === 2) { api.wake(); snd.say(T.all); await wait(4200); if (r === run && api.inRoom()) snd.say(T.magic); return; } snd.say(T.light);
    }
    const hide = () => { hw.classList.remove('on'); dock.classList.remove('on'); };
    async function open() { if (mode) return; mode = 'book'; const r = ++run; api.mode('book'); snd.play('paper', .6); await wait(650); if (!alive(r)) return; hw.classList.add('on'); H(); [...Object.keys(P.WORDS).map(P.pic), ...P.TRAIN.map(t => t.pic)].forEach(n => livingPic(src(n), i => { early.push(i); })); menu(); }
    function back() { if (!mode) return false; listen.stop && listen.stop(); run++; if (mode === 'book' && !page.querySelector('.list')) { menu(); snd.play('paper', .5); return true; } const was = mode; hide(); el('', dock); train = null; mode = ''; api.mode(''); if (was === 'train') { mode = 'book'; const r = run; api.mode('book'); setTimeout(() => { if (alive(r)) { hw.classList.add('on'); menu(); } }, 450); } return true; }

    /* ---- the magic window ---- */
    function magic() {
      if (H().part < 3 && !TEACHER) { snd.say(T.later); return; } mode = 'sky'; const r = ++run; el('', page); api.mode('sky'); const draw = () => el(`<div id="line"></div><div id="mid2" class="low">${block('It')}${block('is')}${block('a')}${block(L.me().sky || 'snowy', 'gold')}${block('night.')}</div>`, dock); draw(); dock.classList.add('on'); line(T.sky);
      const tap = () => press(dock, '.gold', r, () => { const s = L.me(), i = (SKY.indexOf(s.sky || 'snowy') + 1) % SKY.length; s.sky = SKY[i]; saved(); snd.play('flutter', .4); draw(); dock.querySelector('.gold').classList.add('pop'); line(night(s.sky)); tap(); }); tap();
    }
    return { open, back, magic, parents, mode: () => mode, train: () => train, part: () => H().part, idea: () => { const h = H(); return h.idea ? h : Object.values(L.me().past || {}).filter(x => x.idea).sort((a, b) => (b.done || 0) - (a.done || 0))[0] || h; }, sky: () => L.me().sky || 'snowy', T, leave: () => { if (mode) { run++; listen.stop && listen.stop(); hide(); el('', dock); train = null; mode = ''; } } };
  }
  window.LivingHomework = Object.assign(LivingHomework, { lines, heard, unitFor, more, pack: u => PACK[u || (LivingThings.me().hw || {}).unit] || PACK.g3u1 });
})();
