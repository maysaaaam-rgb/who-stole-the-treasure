/* Monster Café: words are magic. This file only understands words (no page, runs in Node too).
   "two big cold strawberries" -> two big cold strawberries fall. "bigger!" -> the last food grows. Wrong grammar is fine. */
(root => {
  const LIST = ['strawberry', 'lemon', 'chilli', 'egg', 'fish', 'banana', 'carrot', 'chocolate', 'milk', 'water'];
  const MASS = new Set(['bread', 'chocolate', 'milk', 'water']), PL = { fish: 'fish', strawberry: 'strawberries', chilli: 'chillies' };
  const W = {}; LIST.forEach(f => { W[f] = f; W[PL[f] || f + 's'] = f; });
  Object.assign(W, { chili: 'chilli', chilies: 'chilli', chilly: 'chilli', chile: 'chilli', pepper: 'chilli', strawberrys: 'strawberry', berry: 'strawberry', berries: 'strawberry', fishes: 'fish', choco: 'chocolate', limon: 'lemon', leman: 'lemon', carrots: 'carrot', ex: 'egg', smoothie: 'smoothie', smoothies: 'smoothie', juice: 'smoothie' });
  const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const MOD = { big: 'big', bigger: 'big', large: 'big', long: 'big', huge: 'giant', giant: 'giant', enormous: 'giant', biggest: 'giant', small: 'small', smaller: 'small', little: 'small', tiny: 'small', hot: 'hot', warm: 'hot', hotter: 'hot', heat: 'hot', cook: 'hot', cold: 'cold', colder: 'cold', cool: 'cold', freeze: 'cold', frozen: 'cold', ice: 'cold', icy: 'cold' };
  const VERB = { mix: 'mix', blend: 'mix', more: 'more', again: 'more', another: 'more', stop: 'stop', out: 'stop', jump: 'jump', dance: 'jump', hello: 'hello', hi: 'hello', wake: 'wake', eat: 'eat', open: 'open' };
  function parse(text) {
    const T = String(text || '').toLowerCase().replace(/['’]/g, '').replace(/\b10\b/g, 'ten').replace(/\b([1-9])\b/g, (_, d) => Object.keys(NUM)[+d + 1]).split(/[^a-z]+/).filter(Boolean), out = [];
    let n = 0, mods = [], same = false, more = false; const adj = m => m.length;
    const put = id => { const size = mods.includes('giant') ? 3 : mods.filter(m => m === 'big').length ? Math.min(3, 1 + mods.filter(m => m === 'big').length) : mods.includes('small') ? 0 : 1, temp = mods.includes('hot') ? 1 : mods.includes('cold') ? -1 : 0; out.push({ k: 'food', id, n: Math.min(10, n || 1), size, temp, same }); n = 0; mods = []; same = more = false; };
    for (let i = 0; i < T.length; i++) { const w = T[i];
      if (W[w]) put(W[w]); else if (MOD[w]) mods.push(MOD[w]); else if (w === 'make' || w === 'the' || w === 'it' || w === 'this') { if (w !== 'it' && w !== 'this') same = true; } else if (NUM[w]) n = Math.max(n, NUM[w]); else if (VERB[w] === 'more') more = true; else if (VERB[w]) out.push({ k: 'verb', w: VERB[w] }); }
    if (adj(mods)) mods.forEach(m => out.push({ k: 'mod', w: m })); else if (more) out.push({ k: 'verb', w: 'more' }); if (n > 1) out.push({ k: 'many', n });
    return out;
  }
  function phrase(id, size = 1, temp = 0, n = 1) { // what the voice says for this food
    const m = MASS.has(id), t = temp > 0 ? 'hot ' : temp < 0 ? 'cold ' : '';
    if (n > 1) return m ? 'a lot of ' + id : (Object.keys(NUM)[n + 1]) + ' ' + (PL[id] || id + 's');
    if (m) return (size === 0 ? 'a little ' : size > 1 ? 'a lot of ' : 'some ') + t + id;
    const s = ['small ', '', 'big ', 'giant '][size] + t + id; return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  }
  const WISH = [['cold'], ['hot', 'sweet'], ['big', 'sour'], ['cold', 'sour'], ['big', 'sweet'], ['small', 'hot'], ['cold', 'sweet'], ['big', 'cold'], ['small', 'sour'], ['hot']];
  const want = w => 'I want something ' + w.join(' and ') + '!', TEN = ['strawberry', 'banana', 'carrot', 'lemon'];
  const G = { back: "You're back! I'm hungry!", again: 'No, no! Not the chilli again!', cooked: 'Is it cooked?', bite: 'OK. Just one bite!', hello: "Hello! I'm so hungry!", please: 'Can I have that, please?', spicy: 'Hot, hot, hot! Water, please!', better: 'Ahh! Much better. Thank you!', hot: "Ooh! It's hot!", cold: "Brrr! It's cold!", sour: 'Ooh! So sour!', sweet: 'Mmm! So sweet!', crunchy: 'Crunch, crunch! Yum!', fish: 'Yum! I love fish!', bread: 'Yum! Nice bread!', drink: 'Ahh! I was thirsty.', raw: "Yuck! The egg isn't cooked.", egg: 'Yum! A nice egg!', burnt: "Yuck! It's burnt!", odd: "Yuck! What's in it?", small: "It's so small!", big: "Wow! It's so big!", giant: "It's too big for my mouth!", love: "Yes! That's it! I love it!", no_cold: "But it isn't cold.", no_hot: "But it isn't hot.", no_big: "But it isn't big.", no_small: "But it isn't small.", no_sweet: "But it isn't sweet.", no_sour: "But it isn't sour.", burning: "Look! It's burning!", tickle: 'Hee hee! That tickles!', burp: 'Oh! Excuse me!', full: "I'm so full. Thank you! Good night!", wake: "Good morning! I'm hungry again!", jump: 'Look! I can jump!', what: "What's that?", ten: 'Wow! Ten! All for me!', next: "Mmm! What's next?" };
  const wantTen = id => "I'm very hungry! I want ten " + (PL[id] || id + 's') + '!';
  const fav = id => 'Ooh! I love ' + (MASS.has(id) ? id : PL[id] || id + 's') + '!';
  const guestLines = () => [...LIST.map(fav), ...Object.values(G), ...WISH.map(want), ...TEN.map(wantTen)];
  const lines = () => { const L = new Set(); [...LIST, 'smoothie'].forEach(id => { for (const s of [0, 1, 2, 3]) for (const t of [-1, 0, 1]) L.add(phrase(id, s, t)); if (id !== 'smoothie') for (let n = 2; n <= 10; n++) L.add(phrase(id, 1, 0, n)); }); return [...L]; };
  const api = { LIST, MASS, parse, phrase, WISH, want, wantTen, fav, TEN, G, guestLines, lines };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; root.KitchenWords = api;
})(typeof window === 'undefined' ? globalThis : window);
