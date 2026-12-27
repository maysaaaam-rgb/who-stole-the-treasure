/* The monster that does what I say in English.
   1. hear(text, W): a sentence becomes things to do. Works without a page (tests run it in Node).
      W = { has: id => is it in this room, last: 'ball' (what "it" means), wait: a sentence that still needs a word, asleep: true }
      gives { todo: [{ do, a, rel, b, n, how }] } or { ask, wait } (a real question back) or { say } (an answer) or null.
      a = the thing, rel + b = the place: ['under', 'bed'].
   2. make(api): its body in the room. It walks, jumps in a real curve, carries, drops and throws. Every picture is painted by Gemini (living/mate). */
(root => {
  /* ---- 1. ears ---- */
  const NAMES = { // what a child may call it, and what the phone may hear
    ball: 'ball|balls|bowl|boll|bald|bold', teddy: 'teddy bear|teddy|tedi|teddies|bear|ted|toy bear', plant: 'plant|flower|plants|planet', guitar: 'guitar|qatar|gita', star: 'star lamp|star light|star|stars', robot: 'robot|robert|robots',
    boat: 'boat|ship|both|boot|bot', clock: 'clock|watch|clocks|o clock', globe: 'globe|world|earth|glob', cactus: 'cactus|cactuses', drum: 'drum|drums|dream', fish: 'fish tank|fishtank|fish|aquarium', me: 'my toy|my figure|the boy|the girl|figure|boy|girl',
    train: 'train|trains|wagon', mug: 'hot chocolate|mug|cup|chocolate|drink', book: 'homework book|homework|book', puzzle: 'puzzle|puzzles', desklamp: 'desk lamp|table lamp|lamp', ceiling: 'ceiling lamp|big light|light|lights|ceiling', mybuild: 'my tower|my car|my building|tower|building', drawing: 'my drawing|drawing|my picture|picture|my idea|idea|my paper|paper',
    bed: 'bed|bad|blanket|pillow', fridge: 'fridge|frige|refrigerator|bridge|freezer', tv: 'tv|television|t v|telly', desk: 'desk|table|disk', bookshelf: 'bookshelf|book shelf|bookcase|shelf|shelves|books', stool: 'stool|chair|seat|school', toybox: 'toy box|toybox|toys box|box', rug: 'rug|carpet|mat', sill: 'window sill|windowsill|window|windows', floor: 'floor|ground|flower floor', wall: 'wall', head: 'your head|head|her head|his head', door: 'door', room: 'room|bedroom', here: 'to me|here|me' };
  const TOYS = ['ball', 'teddy', 'plant', 'guitar', 'star', 'robot', 'boat', 'clock', 'globe', 'cactus', 'drum', 'fish', 'me'], HEAVY = ['bed', 'fridge', 'tv', 'desk', 'bookshelf', 'stool', 'toybox', 'rug', 'ceiling', 'desklamp', 'puzzle', 'mybuild', 'drawing', 'wall', 'floor', 'sill', 'door', 'room', 'train', 'book', 'mug'];
  const WORD = Object.entries(NAMES).flatMap(([id, s]) => s.split('|').map(w => [w, id])).sort((a, b) => b[0].length - a[0].length);
  const PREPS = [['on top of', 'on'], ['next to', 'next'], ['in front of', 'front'], ['out of', 'from'], ['inside', 'in'], ['into', 'in'], ['onto', 'on'], ['under', 'under'], ['below', 'under'], ['behind', 'behind'], ['beside', 'next'], ['near', 'next'], ['by', 'next'], ['over', 'over'], ['from', 'from'], ['off', 'from'], ['on', 'on'], ['in', 'in'], ['at', 'next'], ['to', 'to'], ['around', 'around'], ['between', 'next']];
  const VERBS = [ // the first one found wins
    ['wake', /\b(wake|walk) up\b|\bget up\b|\bgood morning\b/], ['sleep', /\bgo to sleep\b|\bgo to bed\b(?! room)|\bgood night\b|\bsleep\b|\btake a nap\b|\blie down\b|\brest\b/], ['stop', /\bstop\b|\bwait\b/],
    ['tidy', /\b(tidy|clean)( up)?\b/], ['on', /\b(turn|switch) (?:.* )?on\b|\b(turn|switch) on\b|\blight on\b/], ['off', /\b(turn|switch) (?:.* )?(off|of)\b|\blight off\b/], ['open', /\bopen\b/], ['shut', /\b(close|shut|clothes)\b/],
    ['throw', /\b(throw|through|toss|drop kick)\b/], ['kick', /\b(kick|kik|roll)\b/], ['bring', /\b(bring|get|give|fetch|pass|show)\b/], ['put', /\b(put|place|leave|drop|move|carry|take .* (to|on|in|under|behind|next)|hide .* (under|behind|in))\b/], ['pick', /\b(pick up|pick|hold|take|carry|catch|lift)\b/], ['hug', /\b(hug|kiss|love)\b/],
    ['dance', /\b(dance|dense|dancing)\b/], ['spin', /\b(spin|turn around|turn round|turn)\b/], ['hide', /\bhide\b/], ['fly', /\b(fly|flight)\b/], ['jump', /\b(jump|chump|hop|jumping)\b/], ['sit', /\b(sit|seat)\b/], ['hello', /\b(hello|hi|wave|say hello)\b/], ['drink', /\bdrink\b/], ['eat', /\b(eat|bite)\b/], ['play', /\b(play|hit|bang|ring)\b/], ['read', /\bread\b/], ['ride', /\b(ride|drive)\b/], ['push', /\b(push|pull)\b/],
    ['look', /\b(look out|look at|look|watch|see)\b/], ['find', /\b(find|look for)\b/], ['go', /\b(go|walk|run|come|climb|stand|move)\b/], ['use', /\b(touch|use|water|shake|wash|help|make|do|start)\b/] ];
  const SAY = { name: 'My name is Emberwing!', fine: 'I am happy. Thank you!', thanks: 'You are welcome!', yes: 'Yes, I can!', hungry: 'Yes! I love apples.', cold: 'No, I am warm.', like: 'I like you. And I like the ball!', what: 'I do not understand. Say it again, please.', where: 'Where?', which: 'Which one?', again: 'Again?' };
  const NUM = { once: 1, one: 1, twice: 2, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const clean = t => ' ' + String(t).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const strip = t => t.replace(/ (please|now|okay|ok|hey|emberwing|ember wing|can you|could you|will you|i want you to|you have to|lets|very|a little|big|small|little|nice|some) /g, ' ').replace(/ (please|now|can you|could you|the|a|an|my|your|this|that|his|her) (?!head)/g, ' ').replace(/ (please|now|can you|could you|the|a|an|my|this|that) /g, ' ').replace(/ +/g, ' ');
  function nouns(t) { // [{ id, i, j }] in order, longest names first
    const out = []; let s = t; for (const [w, id] of WORD) for (let i; (i = s.indexOf(' ' + w + ' ')) >= 0;) { out.push({ id, i, j: i + w.length + 1, w }); s = s.slice(0, i + 1) + '#'.repeat(w.length) + s.slice(i + 1 + w.length); } return out.sort((a, b) => a.i - b.i);
  }
  function clause(t, W) { // one thing to do
    const c = { do: '', a: '', rel: '', b: '', n: 1, how: '' }, raw = t; let s = strip(t);
    for (const [v, r] of VERBS) if (r.test(v === 'sleep' ? raw : s)) { c.do = v; break; }
    let m = s.match(/ (\w+|\d+) times? /); if (m) c.n = Math.min(10, NUM[m[1]] || +m[1] || 1); else if (/ twice /.test(s)) c.n = 2; if (/ (fast|quickly|quick|hurry) /.test(s) || / run /.test(s)) c.how = 'fast'; if (/ (slowly|slow|quietly) /.test(s)) c.how = 'slow'; if (/ high /.test(s)) c.how = 'high';
    const N = nouns(s); for (const n of N) { // is there a place word just before it?
      const before = s.slice(0, n.i + 1), p = PREPS.find(q => before.endsWith(' ' + q[0] + ' ')); n.p = p ? p[1] : ''; if (n.id === 'here') n.p = n.p || 'to';
    }
    if (/ (up|down) (on|in) /.test(s)) c.how = c.how; const place = N.find(n => n.p && n.p !== 'from' && !(n.p === 'to' && / listen to /.test(s))); if (place) { c.rel = place.p; c.b = place.id; } const thing = N.find(n => n !== place && n.p !== 'from' && n.id !== 'here') || (place ? null : N.find(n => n.id !== 'here')); if (thing) c.a = thing.id;
    else if (/ (it|them|one) /.test(s)) c.a = 'it'; else if (/ (toy|something|thing) /.test(s)) c.a = 'toy'; if (!c.b && / (here|me) /.test(s) && /bring|pick|go|throw|put/.test(c.do)) { c.rel = 'to'; c.b = 'here'; } if (/ there /.test(s) && !c.b) c.b = W.lastPlace || '';
    return c;
  }
  const QUESTIONS = [[/what( is|s)? your name|who are you/, 'name'], [/how are you/, 'fine'], [/thank you|thanks|good job|well done|i love you|good (boy|girl)/, 'thanks'], [/are you (hungry|thirsty)/, 'hungry'], [/are you cold/, 'cold'], [/what do you (like|love)/, 'like'], [/can you (fly|jump|dance|hear)\s*$/, 'yes']];
  function hear(text, W = {}) {
    const raw = clean(String(text).replace(/[,;.!?]+(?=\s*\w)/g, ' then ')).replace(/ (then )+/g, ' then ').replace(/ (put|take|throw|carry|lift|pick up|hide|kick) (little )?me /, ' $1 figure '); if (raw.trim().length < 2) return null; const has = W.has || (() => true);
    if (/\b(dont|do not|never)\b/.test(raw)) return { say: 'Okay! I will not.', glad: 1 };
    const q = QUESTIONS.find(x => x[0].test(raw.trim())); if (q) return { say: SAY[q[1]], glad: 1 };
    if (/ where( is|s| are)? /.test(raw)) { const n = nouns(strip(raw)).find(x => x.id !== 'here'); return n ? { todo: [{ do: 'find', a: n.id, n: 1 }] } : { say: SAY.which }; }
    if (/ what can you see | what do you see | whats? (is )?the weather | how is the weather /.test(raw)) return { todo: [{ do: 'look', a: 'sill', n: 1 }] };
    const bits = raw.trim().split(/ (?:and then|then|after that|and|but first) /).map(clean).filter(b => b.trim()); let list = bits.map(b => clause(b, W));
    if (W.wait && !list[0].do) { const w = { ...W.wait }, c = list[0]; if (c.b) { w.b = c.b; w.rel = c.rel; } if (c.a) { if (w.need === 'b') { w.b = c.a; w.rel = 'on'; } else w.a = c.a; } if (c.b && !w.a && w.need === 'a') w.a = c.b; delete w.need; list[0] = w; }
    list.forEach((c, i) => { const p = list[i - 1]; if (!c.do && p && p.do && (c.a || c.b)) { c.do = p.do; if (c.b && !p.b) { p.b = c.b; p.rel = c.rel; } else if (!c.b && p.b) { c.b = p.b; c.rel = p.rel; } } });
    list = list.filter(c => c.do); if (!list.length) return null; let it = W.last || '';
    for (const c of list) {
      if (c.a === 'it') c.a = it || ''; if (c.b === 'it') c.b = it; if (/^(go|jump|hide|sit|fly)$/.test(c.do) && !c.b && c.a) { c.b = c.a; c.a = ''; c.rel = c.rel || (c.do === 'go' ? 'next' : 'on'); }
      if (c.do === 'hide' && c.a) c.do = 'put'; if (c.do === 'look' && !c.a) c.a = c.b || 'sill'; if (/^(on|off|open|shut|play|read|eat|drink|hug|push|use|find)$/.test(c.do) && !c.a && c.b && c.b !== 'here') { c.a = c.b; c.b = ''; }
      if (c.do === 'on' || c.do === 'off') { if (!c.a) c.a = 'ceiling'; } if (c.do === 'drink') c.a = 'mug'; if (c.do === 'play' && !c.a) c.a = 'ball'; if (c.do === 'read' && (!c.a || / a (book|story) /.test(raw))) c.a = 'bookshelf'; if (c.do === 'ride') c.a = 'train'; if (c.do === 'eat' && !c.a) c.a = 'fridge'; if (c.do === 'spin' && c.a) c.do = 'use';
      if (/^(put|bring|pick|throw|kick|hug|push)$/.test(c.do)) {
        if (!c.a && c.b && c.b !== 'here' && c.do !== 'put') { c.a = c.b; c.b = c.rel = ''; }
        if (c.a === 'toy' || !c.a) { const own = TOYS.filter(t => t !== 'me' && has(t)), two = own.filter(t => t === 'ball' || t === 'teddy').concat(own).slice(0, 2); return { ask: SAY.which, two, wait: { ...c, a: '', need: 'a' } }; }
        if (c.do === 'put' && !c.b) return { ask: SAY.where, a: c.a, wait: { ...c, need: 'b' } };
        if (c.do === 'bring' && c.b !== 'here') { if (c.b) c.do = 'put'; else { c.rel = 'to'; c.b = 'here'; } }
      }
      if (c.a && TOYS.includes(c.a) && !has(c.a)) return { say: 'I cannot see it here.', gone: c.a }; if (c.b && TOYS.includes(c.b) && !has(c.b)) return { say: 'I cannot see it here.', gone: c.b }; if (c.a) it = c.a;
    }
    return { todo: list, last: it, lastPlace: list[list.length - 1].b };
  }

  /* words the child can touch instead of speaking: every sentence that comes out is a good one */
  const TAPS = { start: ['Bring me', 'Put', 'Throw', 'Jump', 'Go', 'Hide', 'Turn on', 'Open', 'Dance!', 'Tidy up!'], verb: { 'Bring me': 'a', Put: 'ab', Throw: 'a', Jump: 'b', Go: 'b', Hide: 'b', 'Turn on': ['the light.', 'the lamp.', 'the TV.'], Open: ['the fridge.', 'the toy box.', 'the book.'] },
    rel: { Put: ['on', 'under', 'next to', 'behind', 'in'], Jump: ['on', 'over'], Go: ['to', 'behind', 'under'], Hide: ['behind', 'under'] }, place: { on: ['the bed.', 'the fridge.', 'the desk.', 'the stool.', 'the rug.', 'your head.'], under: ['the bed.', 'the desk.', 'the stool.'], 'next to': ['the bed.', 'the TV.', 'the toy box.', 'the stool.'], behind: ['the fridge.', 'the bed.', 'the toy box.'], in: ['the toy box.', 'the fridge.'], over: ['the stool.', 'the toy box.', 'the ball.'], to: ['the window.', 'the fridge.', 'the desk.', 'the bed.'] } };
  const REL = { on: 'on', under: 'under', next: 'next to', behind: 'behind', front: 'in front of', in: 'in' }, LAND = { bed: 'the bed', fridge: 'the fridge', tv: 'the TV', desk: 'the desk', bookshelf: 'the bookshelf', stool: 'the stool', toybox: 'the toy box', head: 'my head', sill: 'the window' };

  /* ---- 2. body ---- */
  const G = 1500, POSES = { stand: 1, walk1: 1, walk2: 1, jump: 1.02, carry: 1, listen: 1, puzzled: 1, look: 1 }, H = 150;
  function make(api) {
    const { O, say, play, parts, rnd } = api, P = {}, M = { on: false, x: 690, y: 716, o: 716, up: 0, dir: 1, pose: 'stand', carry: '', perch: null }, free = []; let q = [], act = null, step = 0, vx = 0, idle = 0, W = { last: '', wait: null, lastPlace: '' }, ear = false, count = 0, spin = 0, sway = 0, nod = 0;
    const load = () => Promise.all(Object.keys(POSES).map(n => new Promise(ok => livingPic('mate/e_' + n + '.webp', i => { P[n] = i; ok(); }, ok))));
    const pos = () => { const R = api.room(); return R.pos = R.pos || {}; }, wide = id => { const s = O[id] && api.size(O[id]); return s ? s[0] : 60; }, tall = id => { const s = O[id] && api.size(O[id]); return s ? s[1] : 60; };
    const TOP = { bed: [0, 106], fridge: [0, 348], tv: [0, 150], bookshelf: [0, 190], desk: [26, 182], stool: [0, 116], toybox: [0, 96], puzzle: [0, 56], sill: [0, 0] }, SILL = { x: 899, y: 459, o: 3 };
    const inside = x => Math.max(66, Math.min(1214, x));
    function place(p, w) { // a place in words becomes a place in the room: x, y (what it stands on), o (what is in front)
      if (p.rel === 'free') return { x: p.x, y: p.y, d: .73, o: p.y }; const b = p.b; if (b === 'head') return { x: M.x, y: M.y - M.up - H * .93, d: .68, o: M.o + .2 }; if (b === 'sill') return p.rel === 'on' || p.rel === 'in' ? { x: SILL.x + (p.k || 0), y: SILL.y, d: .25, o: 3 } : { x: SILL.x - 20, y: 700, d: .6, o: 700 };
      if (b === 'here') return { x: 640 + (p.k || 0), y: 742, d: .78, o: 742 }; if (b === 'floor' || b === 'room' || b === 'door' || b === 'wall') return { x: b === 'door' ? 1190 : 560 + (p.k || 0), y: 736, d: .75, o: 736 }; if (b === 'rug') return { x: 700 + (p.k || -90), y: 728, d: .72, o: 728 };
      const t = O[b]; if (!t || api.room().at[b] === 'box') return { x: 640, y: 736, d: .75, o: 736 }; const bw = wide(b), toy = TOYS.includes(b), z = t.z || 1, ty = toy && pos()[b] ? place(pos()[b], bw) : t, side = ty.x + bw / 2 + w / 2 + 8 < 1230 && !(p.side < 0) ? 1 : -1;
      if (p.rel === 'on' || p.rel === 'over') { const k = TOP[b] || [0, tall(b) * .92]; return { x: inside(ty.x + k[0] * z + (p.k || 0)), y: ty.y - k[1] * (toy ? 1 : z), d: ty.d, o: (ty.o || ty.y) + .3 }; }
      if (p.rel === 'under') return toy ? { x: ty.x, y: ty.y + 2, d: ty.d, o: ty.o - .4 } : { x: b === 'bed' ? ty.x - bw * .36 : ty.x + (p.k || 0), y: ty.y + (b === 'bed' ? 12 : 2), d: ty.d, o: (ty.o || ty.y) - .4 };
      if (p.rel === 'behind') return { x: inside(ty.x + side * (bw / 2 + w * .02)), y: ty.y - 3, d: ty.d, o: (ty.o || ty.y) - .4 }; if (p.rel === 'in') return b === 'fridge' ? { x: ty.x - 18, y: ty.y - 196, d: ty.d, o: 654.1, hid: !O.fridge.on } : { x: ty.x, y: ty.y - 60, d: ty.d, o: ty.y - .3 };
      if (p.rel === 'front') return { x: ty.x, y: Math.min(744, ty.y + 40), d: .7, o: Math.min(744, ty.y + 40) }; const y = toy ? ty.y : Math.max(ty.y + 6, 676); return { x: inside(ty.x + side * (bw / 2 + w / 2 + 6)), y, d: ty.d, o: y };
    }
    const whereIs = id => { const p = pos()[id]; if (!p || p.rel === 'free') return LivingThings.where(id, p ? 'floor1' : api.room().at[id] || 'floor1'); return (id === 'me' ? 'I am ' : 'The ' + LivingThings.TOYS[id].name + ' is ') + REL[p.rel] + ' ' + (LAND[p.b] || (p.b === 'rug' ? 'the rug' : p.b === 'floor' ? 'the floor' : p.b === 'me' ? 'my figure' : 'the ' + (LivingThings.TOYS[p.b] || {}).name)) + '.'; };

    /* small steps: each one is a function (dt, s) that is true when it is finished; s is its own memory */
    const stand = () => { M.pose = M.carry ? 'carry' : 'stand'; };
    const walk = (x, y, how) => (dt, s) => {
      if (!s.go) { s.go = 1; if (M.perch) { const p = M.perch; M.perch = null; q.unshift(walk(x, y, how)); q.unshift(leap(inside(x > p.x ? p.x + 40 : p.x - 40), 712, 712, 26)); return true; } } const dx = x - M.x, dy = y - M.y, d = Math.hypot(dx, dy), top = how === 'fast' ? 460 : how === 'slow' ? 110 : 250; if (d < 3) { M.x = x; M.y = M.o = y; vx = 0; stand(); return true; }
      vx = Math.min(top, vx + 900 * dt, Math.sqrt(2 * 900 * d) + 12); const k = Math.min(d, vx * dt); M.x += dx / d * k; M.y += dy / d * k; M.o = M.y; if (Math.abs(dx) > 4) M.dir = Math.sign(dx); const was = step; step += k / 34; if (Math.floor(step) !== Math.floor(was)) { play('flump', .1, 1.9); if (Math.random() < .3) parts.push({ n: 'smoke', g: 4, f: 9, x: M.x - M.dir * 20, y: M.y - 6, vx: -M.dir * 20, vy: -8, grav: 0, l: .4, r: 22, a: 0, w: 0 }); }
      M.pose = M.carry ? 'carry' : Math.floor(step) % 2 ? 'walk1' : 'walk2'; M.up = Math.abs(Math.sin(step * Math.PI)) * 6; api.focus(M.x); return false;
    };
    const leap = (x, y, o, peak, perch, soft) => (dt, s) => { // a real throw of the whole body: only gravity after the push
      if (!s.go) { s.go = 1; s.t = 0; s.x = M.x; s.y = M.y; s.w = 0; } if (s.w < .13) { s.w += dt; O.emberwing.sv -= 9 * dt * 60 * .25; if (s.w < .13) return false; const top = Math.min(s.y, y) - (peak || 60); s.v = Math.sqrt(2 * G * (s.y - top)); s.T = s.v / G + Math.sqrt(2 * (y - top) / G); if (Math.abs(x - s.x) > 4) M.dir = Math.sign(x - s.x); play('flutter', .4); M.o = Math.max(M.o, o); }
      s.t = Math.min(s.T, s.t + dt); const k = s.t / s.T, Y = s.y - s.v * s.t + G * s.t * s.t / 2; M.x = s.x + (x - s.x) * k; M.y = s.y + (y - s.y) * k; M.up = M.y - Y; M.pose = M.carry ? 'carry' : 'jump'; api.focus(M.x); if (k < 1) return false;
      M.up = 0; M.y = y; M.o = o; M.perch = perch ? { x, y } : null; O.emberwing.sv += 2.4; stand(); land(perch, s.v); return true;
    };
    function land(on, v) { play('flump', .5, on === 'bed' ? .8 : 1.2); if (on && O[on]) { O[on].sv += on === 'bed' ? 1.6 : .7; for (const id in api.room().at) { const p = pos()[id], n = api.room().at[id]; if (p ? p.b === on && p.rel === 'on' : on === 'bed' && /^bed/.test(n)) O[id].jv = Math.max(O[id].jv, 90 + rnd(0, 60)); } } }
    const reach = (Y, f) => (dt, s) => { // hands up to a high thing: jump just high enough, do it at the top where the speed is zero
      const need = M.y - H * .5 - Y; if (need < 16) { s.t = (s.t || 0) + dt; O.emberwing.a += .5 * dt; if (s.t < .16) return false; f(); return true; } if (!s.t) { s.t = 1e-6; s.v = Math.sqrt(2 * G * need); play('flutter', .5); O.emberwing.sv -= 2; }
      s.t += dt; M.up = Math.max(0, s.v * s.t - G * s.t * s.t / 2); M.pose = M.carry ? 'carry' : 'jump'; if (!s.did && s.t >= s.v / G) { s.did = 1; f(); } if (s.t < 2 * s.v / G) return false; M.up = 0; stand(); O.emberwing.sv += 2; play('flump', .4, 1.2); return true;
    };
    const pause = t => (dt, s) => (s.t = (s.t || 0) + dt) >= t, run = f => () => { f(); return true; }, speak = t => run(() => { if (t) say(t); }), pose = (n, t) => (dt, s) => { M.pose = n; return (s.t = (s.t || 0) + dt) >= t && (stand(), true); };
    const hopN = (n, high) => (dt, s) => { s.t = (s.t || 0) + dt; const v = high ? 760 : 520, T = 2 * v / G; const i = Math.floor(s.t / (T + .1)), u = s.t - i * (T + .1); if (i >= n) { M.up = 0; stand(); return true; } if (i !== s.i) { s.i = i; play('flutter', .35, 1 + i * .06); if (i) { O.emberwing.sv += 2; count = i; } } M.up = Math.max(0, v * u - G * u * u / 2); M.pose = M.up > 6 ? 'jump' : 'stand'; return false; };

    const own = id => id in api.room().at, whereNow = id => { if (pos()[id]) return place(pos()[id], wide(id)); const o = O[id]; return { x: o.x, y: o.y, o: o.o, d: o.d }; };
    const grabAt = id => { const w = whereNow(id), h = tall(id) / 2; return { ...w, Y: w.y - h }; };
    function fallOff(id) { // what stood on it falls down to the floor
      for (const k in pos()) if (pos()[k].b === id && k !== id) { const w = whereNow(k), y = pos()[k].rel === 'on' ? 728 + rnd(-8, 8) : Math.max(700, Math.min(742, w.y)); pos()[k] = { rel: 'free', x: inside(w.x), y }; O[k].j = Math.max(0, y - w.y); O[k].jv = 0; if (O[k].j > 30) play('flump', .4, 1.2); }
    }
    function unbox(id) { if (api.room().at[id] === 'box') { O.toybox.sv += 3; play('crunch', .5); } }
    function fetch(id, how) { // walk there and take it
      if (M.carry === id) return []; const L = M.carry ? letGo() : [], boxed = api.room().at[id] === 'box'; const c = [];
      c.push((dt, s) => { const g = boxed ? { x: 290, y: 738, Y: 680 } : grabAt(id); q.unshift(walk(inside(g.x + (g.x > M.x ? -34 : 34)), Math.max(700, Math.min(740, g.o > 690 && g.o < 760 ? g.o + 1 : 704)), how), run(() => { M.dir = g.x > M.x ? 1 : -1; }), reach(g.Y, () => { unbox(id); fallOff(id); M.carry = id; W.last = id; delete pos()[id]; api.room().at[id] = 'floor1'; O[id].sv += 2; sway = 0; play('bounce', .3, 1.5); }), pause(.12)); return true; }); return L.concat(c);
    }
    const settle = (id, p) => { M.carry = M.carry === id ? '' : M.carry; delete pos()[id]; api.room().at[id] = 'floor1'; if (p.at) api.room().at[id] = p.at; else pos()[id] = p; if (p.at === 'box') play('crunch', .5); else { const w = place0(id), h = Math.max(0, w.y - (M.y - M.up - H * .42)); O[id].j = Math.min(90, h); O[id].jv = 0; play('flump', .4, 1.5); } O[id].sv += 3; if (p.b && O[p.b]) O[p.b].sv += 1; api.keep(); };
    const place0 = id => { const c = M.carry; M.carry = ''; api.lay(); const w = whereNow(id); M.carry = c; return w; }; // where it will stand, not where it is in my wings now
    function spotFor(id, rel, b) { // the tidy painted places first; if they are taken, just beside
      if (b === 'toybox' && (rel === 'in' || rel === 'on' && id !== 'me') && id !== 'me') return { at: 'box' }; if (rel === 'to') rel = b === 'here' || b === 'floor' || b === 'rug' ? 'on' : 'next'; if (rel === 'in') rel = b === 'fridge' ? 'in' : 'on'; if (rel === 'over' || rel === 'around') rel = 'next'; if (rel === 'on' && b === 'wall') { const f = ['wall1', 'wall2', 'wall3', 'wall4'].find(n => !Object.values(api.room().at).includes(n)); return LivingThings.fits(id, 'wall1') && f ? { at: f } : { rel: 'free', x: 505, y: 726, fall: 1 }; }
      const used = Object.entries(pos()).filter(([k, p]) => k !== id && p.rel === rel && p.b === b).length, N = { bed: ['bed1', 'bed2'], bookshelf: ['shelf1', 'shelf2'], desk: ['desk1'], fridge: ['fridge1'], sill: ['sill1', 'sill2'], rug: ['rug1', 'rug2'], floor: ['floor1', 'side1'] }[b], u = Object.entries(api.room().at).filter(([k]) => k !== id && !pos()[k]).map(e => e[1]);
      if (rel === 'on' && N) { const f = N.find(n => !u.includes(n) && LivingThings.fits(id, n)); if (f) return { at: f }; } const taken = N && rel === 'on' ? N.filter(n => u.includes(n)).length : 0, k = [0, 62, -62, 120, -120, 170][Math.min(5, used + taken)]; return { rel, b, k, side: rel === 'next' || rel === 'behind' ? used % 2 ? -1 : 1 : 0 };
    }
    function putDown(id, p, how) { return [(dt, s) => {
      const R = api.room(), keepAt = R.at[id], old = pos()[id]; if (p.at) { R.at[id] = p.at; delete pos()[id]; } else pos()[id] = p; if (p.b === 'head') { q.unshift(run(() => { settle(id, p); O[id].j = 0; })); R.at[id] = keepAt; return true; }
      const g = p.at === 'box' ? { x: 290, y: 690, o: 738 } : { ...place0(id) }; R.at[id] = keepAt; if (old) pos()[id] = old; else delete pos()[id]; const low = g.o > 690 && g.o < 760; q.unshift(walk(inside(g.x + (g.x > M.x ? -40 : 40)), low ? Math.max(700, Math.min(744, g.o + 1)) : 704, how), run(() => { M.dir = g.x > M.x ? 1 : -1; }), reach(g.y - tall(id) * .5, () => settle(id, p)), pause(.2)); return true; }]; }
    const letGo = () => [run(() => { const id = M.carry; if (id) settle(id, { rel: 'free', x: inside(M.x + M.dir * 62), y: Math.min(742, Math.max(706, M.y + 4)) }); }), pause(.15)];
    const BOUNCE = { ball: .74, teddy: .28, me: .2, globe: .5 };
    function toss(id, v, u) { M.carry = ''; delete pos()[id]; free.push({ id, x: M.x + M.dir * 40, y: M.y - M.up - H * .55, g: Math.min(738, M.y + 6), vx: v, vy: -u, r: 0, t: 0 }); play('flutter', .5, 1.3); }
    function fly(dt) { // things in the air: gravity, floor, walls. A round thing rolls on, a soft one stops.
      for (let i = free.length; i--;) { const f = free[i], e = BOUNCE[f.id] ?? .2, ball = f.id === 'ball' || f.id === 'globe', half = wide(f.id) / 2; f.t += dt; f.vy += G * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < half + 14 || f.x > 1266 - half) { f.x = f.x < 640 ? half + 14 : 1266 - half; f.vx *= -.6; play('bounce', .4); }
        if (f.y >= f.g) { f.y = f.g; if (f.vy > 120) { f.vy *= -e; f.vx *= ball ? .86 : .5; O[f.id].sv += 1.4; play(f.id === 'ball' ? 'bounce' : 'flump', Math.min(.6, f.vy / -700 + .1)); } else { f.vy = 0; f.vx *= Math.exp(-dt * (ball ? 1.1 : 7)); } } f.r += f.vx * dt / half * (ball ? 1 : .25);
        if (f.y >= f.g - .5 && Math.abs(f.vy) < 30 && Math.abs(f.vx) < 14 || f.t > 9) { free.splice(i, 1); api.room().at[f.id] = 'floor1'; pos()[f.id] = { rel: 'free', x: f.x, y: f.g }; api.keep(); } }
    }

    const goTo = (rel, b, how) => (dt, s) => { // the monster itself goes to a place
      const w = 100, p = place({ rel: rel === 'to' ? 'next' : rel, b, side: 0 }, w), high = p.y < 640; if (b === 'here') { q.unshift(walk(640, 742, how)); return true; }
      if (b === 'rug' || b === 'floor' || b === 'room') { q.unshift(walk(b === 'rug' ? 690 : 600, 722, how)); return true; } if (rel === 'on' || rel === 'in') { if (b === 'sill') { p.x = 900; } const perch = b; q.unshift(walk(inside(p.x + (M.x < p.x ? -90 : 90)), 706, how), leap(p.x, p.y, p.o, high ? 46 : 60, perch)); return true; }
      if (rel === 'over') { const t = O[b] || { x: 640, y: 720 }, bw = wide(b), h = tall(b), L = M.x < t.x ? -1 : 1; q.unshift(walk(inside(t.x + L * (bw / 2 + 66)), Math.max(700, Math.min(742, t.y)), how), leap(inside(t.x - L * (bw / 2 + 66)), Math.max(700, Math.min(742, t.y)), Math.max(700, t.y) + 1, h + 26)); return true; }
      if (rel === 'behind' || rel === 'under') { const o = p.o; q.unshift(walk(inside(p.x + 60), 700, how), walkIn(p.x, p.y, o)); return true; } q.unshift(walk(p.x, Math.max(700, Math.min(740, p.y + 24)), how)); return true;
    };
    const walkIn = (x, y, o) => (dt, s) => { const d = Math.hypot(x - M.x, y - M.y), k = Math.min(d, 130 * dt); if (d < 2) { M.o = o; M.perch = { x, y }; stand(); return true; } M.x += (x - M.x) / d * k; M.y += (y - M.y) / d * k; M.o = o; M.dir = x > M.x ? 1 : -1; step += k / 34; M.pose = Math.floor(step) % 2 ? 'walk1' : 'walk2'; return false; };
    const visit = (id, how) => (dt, s) => { const g = id === 'sill' ? { x: 899, o: 654 } : own(id) || TOYS.includes(id) ? grabAt(id) : { x: O[id] ? O[id].x + (id === 'bed' ? -60 : 0) : 640, o: O[id] ? O[id].o : 700 }, off = id === 'sill' ? 0 : (g.x > M.x ? -1 : 1) * Math.min(76, 20 + (O[id] ? wide(id) / 3 : 0)); q.unshift(walk(inside(g.x + off), id === 'sill' ? 704 : Math.max(702, Math.min(742, (g.o || 700) + 14)), how), run(() => { M.dir = off > 0 ? -1 : 1; })); return true; };
    const poke = (id, want) => reach(id === 'ceiling' ? 200 : id === 'sill' ? 560 : (O[id] ? O[id].y - tall(id) * .5 : 600), () => api.use(id, want));

    const LOVE = ['OK!', 'Here you are!', 'Done!', 'Yes!'];
    function plan(c) { // one thing to do becomes small steps
      const a = c.a, how = c.how, toy = TOYS.includes(a), end = [];
      if (/^(put|bring|pick|throw|kick|hug|push)$/.test(c.do) && !toy) { if (a === 'mug') return [visit('mug', how), poke('mug')]; return [visit(a, how), run(() => { if (O[a]) { O[a].av += .4; O[a].sv += 1; } O.emberwing.sv += 2; play('crunch', .3, .7); }), pause(.5), run(() => { if (O[a]) O[a].av -= .4; play('crunch', .3, .8); }), pose('puzzled', .3), speak(a === 'book' ? 'No! That is my homework book.' : 'It is too heavy!'), pose('puzzled', 1.4)]; }
      switch (c.do) {
        case 'bring': return [...fetch(a, how), walk(640, 742, how), run(() => { M.dir = 1; }), speak('Here you are!'), pose('carry', .8), ...letGo()];
        case 'pick': return [...fetch(a, how), speak('I have it!')];
        case 'put': { const swap = c.b === a; if (swap) return [pose('puzzled', .2), speak('That is funny! I cannot do that.'), pose('puzzled', 1.2)]; return [...fetch(a, how), run(() => { const p = spotFor(a, c.rel || 'on', c.b); q.unshift(...putDown(a, p, how), run(() => { if (p.fall) { O[a].j = 180; O[a].jv = 0; say('Oh no! It falls down.'); } else say(api.voice(whereIs(a)) ? whereIs(a) : 'Like this?'); }), (dt, s) => { if (M.x > 960 && !M.perch && !q.length) q.unshift(walk(900, 726)); return true; }); })]; }
        case 'throw': case 'kick': if (a === 'fish' || a === 'plant' || a === 'cactus') return [visit(a, how), pose('puzzled', .3), speak(a === 'fish' ? 'Oh no! Not the fish!' : 'Oh no! It is alive.'), pose('puzzled', 1.2)]; return [...fetch(a, how), run(() => { const t = c.b && c.b !== 'here' && O[c.b] ? O[c.b].x : c.b === 'here' ? 640 : M.x < 640 ? 1100 : 180, d = t - M.x; M.dir = Math.sign(d) || 1; const kick = c.do === 'kick', u = kick ? 260 : 620, T = 2 * u / G + .1; O.emberwing.sv += 2; toss(a, Math.max(-900, Math.min(900, d / T * (kick ? .8 : .62))), u); }), pose('jump', .25), pause(1), speak('Wow! Look at it go!')];
        case 'hug': return [...fetch(a, how), run(() => { O[a].sv += 4; O.emberwing.sv += 3; play('note', .4, 1.3); }), speak(LivingThings.TOYS[a].price ? LivingThings.like(a) : 'I like it!'), pause(1.2), ...letGo()];
        case 'on': case 'off': case 'open': case 'shut': return [visit(a, how), poke(a, /^(on|open)$/.test(c.do) ? 1 : 0), pause(.4)];
        case 'play': case 'use': case 'read': case 'drink': return a === 'drawing' ? [visit('fridge', how), pose('look', .7), speak(api.idea && api.idea() ? api.idea().idea : 'I cannot see it here.')] : O[a] || a === 'sill' ? [visit(a, how), ...Array(Math.min(4, c.n)).fill(0).flatMap(() => [poke(a), pause(a === 'drum' ? .35 : .7)])] : [pose('puzzled', 1), speak(SAY.what)];
        case 'ride': return [walk(870, 706, how), leap(882, 664, 703, 60, 'train'), run(() => { api.use('train'); }), (dt, s) => { const x = api.train(); if (x === null) { M.x = 882; return !!s.go; } s.go = 1; M.x = 882 + x; M.y = 664; M.o = 703; M.dir = x < (s.x || 0) ? -1 : 1; s.x = x; M.pose = 'stand'; return false; }, speak('Choo choo! Here comes the train.')];
        case 'eat': return a === 'fridge' ? [visit('fridge', how), poke('fridge', 1), pause(1.2), speak('Yum! Thank you.'), poke('fridge', 0)] : [visit(a, how), pose('puzzled', .4), speak('I cannot eat that!'), pose('puzzled', 1.4)];
        case 'find': return a === 'drawing' ? [visit('fridge', how), pose('look', .7), speak(api.idea && api.idea() ? api.idea().idea : 'I cannot see it here.')] : TOYS.includes(a) ? [run(() => { if (api.room().at[a] !== 'box') q.unshift(visit(a, how)); else q.unshift(visit('toybox', how)); }), speak(whereIs(a)), run(() => { O[a].sv += 3; }), pose('look', .8)] : [visit(a, how), speak('Here it is!')];
        case 'look': return a === 'sill' ? [visit('sill', how), pose('look', .5), speak(api.weather()), pose('look', 2)] : a === 'drawing' ? [visit('fridge', how), pose('look', .7), speak(api.idea && api.idea() ? api.idea().idea : 'I cannot see it here.')] : [visit(a, how), pose('look', 1), speak(TOYS.includes(a) ? whereIs(a) : 'I see it!')];
        case 'jump': return c.b && c.b !== 'here' ? c.b === 'ceiling' || c.b === 'desklamp' ? [visit(c.b), reach(150, () => { O[c.b].av += 1.6; play('note', .4); }), speak('Wow! That is high!')] : [goTo(c.rel === 'over' ? 'over' : 'on', c.b, how), ...(c.n > 1 ? [hopN(c.n)] : []), run(() => { if (c.b === 'bed' && c.n > 1) O.bed.sv += 2; })] : [hopN(c.n, how === 'high'), speak(c.n > 1 ? '' : 'Up! Up!')];
        case 'fly': return [...(c.b ? [goTo('on', c.b, how)] : [leap(inside(M.x + (M.x < 640 ? 330 : -330)), 716, 716, 330)]), speak('I can fly!')];
        case 'go': case 'sit': return [c.b ? goTo(c.do === 'sit' ? 'on' : c.rel === 'to' ? 'next' : c.rel, c.b, how) : c.do === 'sit' ? pose('stand', .3) : walk(inside(M.x < 640 ? 980 : 320), 722, how), run(() => { O.emberwing.sv += 1.5; }), speak(c.b && LAND[c.b] && c.b !== 'head' && REL[c.do === 'sit' ? 'on' : c.rel === 'to' ? 'next' : c.rel] ? 'I am ' + REL[c.do === 'sit' ? 'on' : c.rel === 'to' ? 'next' : c.rel] + ' ' + LAND[c.b] + '.' : '')];
        case 'hide': return [goTo(c.rel === 'under' ? 'under' : 'behind', c.b && O[c.b] ? c.b : 'fridge', 'fast'), pause(.5), speak('Can you see me?'), hopN(3, true), pose('look', .3)];
        case 'dance': return [...(toy ? fetch(a, how) : []), run(() => { play('strum', .6); }), dance(), speak('I love dancing!'), ...(toy ? letGo() : [])]; case 'spin': return [run(() => { spin = Math.max(1, c.n); play('flutter', .5); }), pause(.9 * Math.max(1, c.n))];
        case 'hello': return [pose('listen', .2), speak('Hello! Nice to see you!'), hopN(1)]; case 'sleep': return [speak('Good night!'), goTo('on', 'bed'), pause(.3), run(() => { api.sleep(); M.on = false; })]; case 'wake': return [hopN(2), speak('Good morning!')];
        case 'tidy': { const F = Object.keys(api.room().at).filter(t => t !== 'me' && api.room().at[t] !== 'box' && (pos()[t] ? pos()[t].rel !== 'on' || /floor|here|rug/.test(pos()[t].b) : /^(floor|rug|side)/.test(api.room().at[t]))); return F.length ? [...F.flatMap(t => [...fetch(t, 'fast'), ...putDown(t, { at: 'box' }, 'fast')]), speak('Now my room is tidy!')] : [speak('My room is tidy!')]; }
        case 'stop': return [];
      } return [pose('puzzled', 1), speak(SAY.what)];
    }
    const dance = () => (dt, s) => { s.t = (s.t || 0) + dt; const b = s.t * 3.2; M.up = Math.abs(Math.sin(b * Math.PI)) * 26; M.dir = Math.floor(b / 2) % 2 ? 1 : -1; O.emberwing.a = Math.sin(b * Math.PI) * .12; M.pose = Math.floor(b) % 2 ? 'jump' : 'stand'; if (s.t < 3.1) return false; M.up = 0; stand(); return true; };

    function obey(text) { // true when it understood
      const asleep = !M.on, r = hear(text, { has: own, last: W.last, wait: W.wait, lastPlace: W.lastPlace }); idle = 0; if (!r) { if (M.on) { M.pose = 'puzzled'; nod = 1.6; } return false; }
      if (asleep) { if (!r.todo || !/^(wake|hello)$/.test(r.todo[0].do)) { say('Say: Wake up!'); O.emberwing.sv += 2; return true; } wake(); r.todo.shift(); if (!r.todo.length) return true; }
      W.wait = r.wait || null; if (r.say) { if (!act) { M.pose = r.glad ? 'listen' : 'puzzled'; nod = 1.6; } if (r.glad) O.emberwing.jv = 150; say(r.say); return true; } if (r.ask) { M.pose = 'puzzled'; nod = 2; say(r.two && r.two.includes('ball') && r.two.includes('teddy') ? 'Which one? The ball or the teddy?' : r.ask); return true; }
      if (r.last) W.last = r.last; W.lastPlace = r.lastPlace || ''; q = []; act = null; if (M.up) M.up = 0; O.emberwing.a = 0; for (const c of r.todo) q.push((dt, s) => { q.unshift(...plan(c)); return true; }); if (r.todo.some(c => /^(jump|dance|hide|put|throw)$/.test(c.do))) api.did(r.todo); return true;
    }
    function wake() { const o = O.emberwing; M.on = true; M.x = o.x; M.y = o.y; M.o = o.o || 716; M.pose = 'listen'; nod = 1.4; o.jv = 170; idle = 0; M.perch = o.o && Math.abs(o.o - o.y) > 5 ? { x: o.x, y: o.y } : null; say('Good morning!'); play('flutter', .5); api.changed(); }
    function tick(dt) { // called for every picture before the room is drawn
      fly(dt); if (!M.on) return; if (nod > 0) { nod -= dt; if (nod <= 0 && !act) stand(); } const s0 = act; if (!act && q.length) act = { f: q.shift(), s: {} }; let n = 0; while (act && n++ < 40) { const done = act.f(dt, act.s); if (!done) break; act = q.length ? { f: q.shift(), s: {} } : null; dt = Math.min(dt, .004); }
      if (!act) { if (s0) { stand(); api.changed(); } idle += dt; if (nod <= 0) { const f = Math.floor(idle / 7); if (f !== M.f) { M.f = f; if (f % 3 === 1) { O.emberwing.jv = 90; M.dir = -M.dir; } else if (f % 3 === 2) { M.pose = 'listen'; nod = 1.5; } } } if (idle > 75) { idle = 0; q.push(...plan({ do: 'sleep', n: 1 })); } } if (spin > 0) spin = Math.max(0, spin - dt / .9); const o = O.emberwing; o.x = M.x; o.y = M.y; o.d = .5 + (M.y - 600) / 640; o.z = 1; const c = M.carry && O[M.carry]; if (c) sway += ((-M.dir * vx * .0002) - sway) * Math.min(1, dt * 6);
    }
    function things() { // where my things are now: carried, flying, or put somewhere by a sentence
      const R = api.room(), out = {}; for (const id in pos()) if (R.at[id] && R.at[id] !== 'box') out[id] = place(pos()[id], wide(id)); for (const f of free) out[f.id] = { x: f.x, y: f.y, d: .73, o: f.g, r: f.r, fly: 1 }; if (M.carry) { const h = tall(M.carry); out[M.carry] = { x: M.x + M.dir * 46, y: M.y - M.up - H * .42 + h * .42, d: O.emberwing.d, o: M.o + .4, r: sway, fly: 1 }; } return out;
    }
    function draw(put, p, z, lamp, t) { const n = P[M.pose] ? M.pose : 'stand', i = P[n]; if (!i) return false; const o = O.emberwing, h = H * POSES[n] * (i.fit || 1), sx = Math.cos(spin * Math.PI * 2) * (n === 'listen' || n === 'puzzled' || n === 'look' ? 1 : M.dir), br = .012 * Math.sin(t * 2.6); put(i, 'mate_' + n, p[0], p[1] - (M.up + o.j) * z, h * i.width / i.height, h, z, lamp, sx * (1 + o.s), 1 - o.s + br, o.a); return true; }
    const stop = () => { q = []; act = null; if (M.carry) settle(M.carry, { rel: 'free', x: inside(M.x + M.dir * 50), y: 728 }); M.up = 0; };
    return { load, mind: () => ({ last: W.last, wait: W.wait, lastPlace: W.lastPlace }), obey, wake, tick, draw, things, whereIs, stop, place, M, P, free: id => { delete pos()[id]; }, off: () => { stop(); free.splice(0).forEach(f => { pos()[f.id] = { rel: 'free', x: inside(f.x), y: f.g }; }); M.on = false; O.emberwing.x = 690; O.emberwing.y = 716; }, busy: () => !!act || q.length > 0 || free.length > 0, order: () => M.o, isOn: () => M.on, state: () => ({ on: M.on, x: Math.round(M.x), y: Math.round(M.y), up: Math.round(M.up), o: M.o, pose: M.pose, carry: M.carry, busy: !!act || q.length > 0, left: q.length, flying: free.length, wait: W.wait, last: W.last, pos: JSON.parse(JSON.stringify(pos())) }) };
  }
  const lines = () => { const T = root.LivingThings, r = [...Object.values(SAY), 'Okay! I will not.', 'Say: Wake up!', 'Good morning!', 'Good night!', 'Here you are!', 'I have it!', 'It is too heavy!', 'No! That is my homework book.', 'It is on.', 'It is off.', 'That is funny! I cannot do that.', 'Oh no! It falls down.', 'Like this?', 'Oh no! Not the fish!', 'Oh no! It is alive.', 'Wow! Look at it go!', 'I like it!', 'Yum! Thank you.', 'I cannot eat that!', 'Here it is!', 'I see it!', 'Wow! That is high!', 'Up! Up!', 'I can fly!', 'Can you see me?', 'I love dancing!', 'Hello! Nice to see you!', 'Now my room is tidy!', 'My room is tidy!', 'I cannot see it here.', 'Which one? The ball or the teddy?', 'Talk to me!'];
    for (const b in LAND) for (const k in REL) { if (b === 'head' && k !== 'on' || k === 'in' && b !== 'fridge' || k === 'under' && !/bed|desk|stool|tv/.test(b) || k === 'behind' && b === 'sill' || b === 'sill' && k !== 'next') continue; const w = REL[k] + ' ' + LAND[b] + '.'; if (b !== 'head') r.push('I am ' + w); for (const id in T.TOYS) r.push((id === 'me' ? 'I am ' : 'The ' + T.TOYS[id].name + ' is ') + w); } return [...new Set(r)]; };
  root.LivingMate = { hear, make, lines, TAPS, SAY, NAMES, TOYS };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof window !== 'undefined')
/* Talking to it: the microphone first; words to touch are always there as help. */
window.LivingTalk = api => {
  const { snd, room } = api, T = LivingMate.TAPS, SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, path = null, miss = 0; const box = document.createElement('div'); box.id = 'talk'; document.body.appendChild(box);
  const on = () => room.mate.isOn(), own = () => { const R = LivingThings.me().at; return ['ball', 'teddy', 'guitar', 'plant', 'star', 'robot', 'boat', 'clock', 'globe', 'cactus', 'drum', 'fish'].filter(i => R[i]).slice(0, 8); };
  function next() { // which words can come now
    if (!on()) return ['Wake up!']; if (!path.length) return T.start; const v = path[0], k = T.verb[v]; if (Array.isArray(k)) return k; const n = path.length; if (k[0] === 'a' && n === 1) return own().map(i => 'the ' + LivingThings.TOYS[i].name + (k === 'a' ? '.' : '')); const r = k[0] === 'a' ? 2 : 1; if (n === r) return T.rel[v]; const same = path[1] ? path[1] + '.' : ''; return T.place[path[r]].filter(p => p !== same);
  }
  function show() { if (!path) { box.className = ''; box.replaceChildren(); api.changed(); return; } const s = document.createElement('div'), w = document.createElement('div'); s.className = 'sent'; s.textContent = path.length ? path.join(' ') + ' …' : on() ? 'Make a sentence.' : 'Say it or touch it.'; if (path.length) { const b = document.createElement('button'); b.className = 'rnd small'; b.style.backgroundImage = 'url(hw/prev.webp)'; b.setAttribute('aria-label', 'One word back'); b.onclick = () => { path.pop(); show(); }; s.prepend(b); }
    w.className = 'ws'; next().forEach(t => { const b = document.createElement('button'); b.className = 'blk soft'; b.innerHTML = `<span>${t}</span>`; b.onclick = () => { snd.play('click', .4, 1.3); path.push(t); if (/[.!]$/.test(t)) { const all = path.join(' '); path = null; show(); told([all]); } else show(); }; w.append(b); }); box.replaceChildren(s, w); box.className = 'on'; api.changed(); }
  function told(list) { // what the phone heard, best guess first
    const R = LivingThings.me().at, ok = list.find(t => LivingMate.hear(t, { has: i => i in R, ...room.mate.mind() })) || list[0]; if (!ok) return false; api.hint(ok.charAt(0).toUpperCase() + ok.slice(1)); const good = room.talk(ok); if (good) miss = 0; else { miss++; setTimeout(() => { snd.say(on() ? LivingMate.SAY.what : 'Say: Wake up!'); if (miss > 1) { miss = 0; path = []; show(); } }, 900); } api.changed(); return good; }
  function stop() { if (rec) { const r = rec; rec = null; r.onend = r.onresult = r.onerror = null; try { r.abort(); } catch (e) {} } api.changed(); }
  function listen() { if (rec) { stop(); return; } snd.quiet(); api.focus(room.find('emberwing')[0]); const r = rec = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 5; let got = false; r.onresult = e => { if (got) return; got = true; const L = []; for (const q of e.results) for (const a of q) L.push(a.transcript.trim()); told(L); }; r.onerror = () => {}; r.onend = () => { if (rec !== r) return; rec = null; if (!got) { path = path || []; show(); } api.changed(); }; try { r.start(); } catch (e) { stop(); } api.changed(); }
  const bar = () => [...(SR ? [['mic', 'Talk to Emberwing', listen]] : []), ['', path ? 'Close' : on() ? 'Words' : 'Wake up', () => { path = path ? null : []; if (path) api.focus(room.find('emberwing')[0]); show(); }, 'soft']];
  return { bar, told, listen, close: () => { stop(); if (path) { path = null; show(); } }, hearing: () => !!rec, open: () => { path = []; show(); }, state: () => ({ path, words: path ? next() : null, mic: !!SR }) };
};
