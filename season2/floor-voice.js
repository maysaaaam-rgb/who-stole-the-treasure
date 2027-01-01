/* Lantern Floor — Full Automatic Voice Duel Engine + Local Voice Highlight Recorder
   Replay clips stay in this computer's memory and are dropped on the next duel or page close.
   Word recognition is the browser's own (Web Speech API): Chrome normally sends the sound to Google for that.
   Be kind: a close word that fits the picture is right ("trees" for forest). Strict only about WHOSE word it was.
   Modes:
     - 'off'        : Manual teacher tap (classic)
     - 'auto-a1'    : Full Automatic (A1 Forgiving) — accepts target, synonyms, phonetic near-matches,
                      and close kid words (e.g., "ball" for "football", "bear" for "polar bear") + spoken "pass" / "hint".
     - 'auto-exact' : Full Automatic (Exact + Synonyms) — accepts target word + true synonyms ("soccer" for "football")
                      while broad words wait for teacher tap or full word.
*/
(function (root) {
  'use strict';

  var STORE_KEY = 'eaa_floor_voice_mode_v1';
  var SpeechRec = root.SpeechRecognition || root.webkitSpeechRecognition || null;

  /* True synonyms accepted in BOTH 'auto-a1' and 'auto-exact' */
  var SYNONYMS = {
    'football': ['soccer', 'soccer ball', 'foot ball'],
    'volleyball': ['volley ball'],
    'basketball': ['basket ball'],
    'table tennis': ['ping pong', 'pingpong'],
    'baseball': ['base ball'],
    'goalkeeper': ['goalie', 'goal keeper', 'keeper'],
    'horse riding': ['horseriding', 'riding a horse', 'ride a horse', 'equestrian'],
    'cycling': ['bicycle', 'bike', 'biking', 'riding a bike'],
    'skating': ['ice skating', 'roller skating', 'rollerblading', 'skate'],
    'skiing': ['ski', 'skis'],
    'rock climbing': ['climbing', 'rock climb'],
    'french fries': ['fries', 'chips', 'french fry'],
    'hamburger': ['burger', 'cheeseburger'],
    'ice cream': ['icecream', 'gelato'],
    'police officer': ['policeman', 'policewoman', 'police', 'cop'],
    'firefighter': ['fireman', 'fire fighter'],
    'vet': ['veterinarian', 'animal doctor'],
    'chef': ['cook'],
    'little chef': ['chef', 'cook', 'young chef'],
    'maths': ['math', 'mathematics'],
    'gaudi mosaic': ['gaudi', 'mosaic', 'gaudi art'],
    'time capsule': ['capsule'],
    'old newspaper': ['newspaper'],
    'family dinner': ['dinner'],
    'fruit basket': ['fruits', 'fruit'],
    'full moon': ['moon'],
    'rice cakes': ['rice cake', 'mochi'],
    'thank you card': ['thank you', 'thanks card'],
    'piggy bank': ['piggybank', 'money box'],
    'price tag': ['price', 'tag'],
    'messy room': ['messy', 'untidy room'],
    'polar bear': ['white bear'],
    'arctic fox': ['white fox'],
    'electric car': ['ev', 'e car'],
    'solar panel': ['solar panels', 'solar'],
    'melting ice': ['glacier', 'ice melting'],
    'fish under ice': ['fish', 'ice fish'],
    'stick insect': ['walking stick'],
    'coconut shells': ['coconut', 'coconut shell'],
    'thunder sheet': ['thunder'],
    'nest': ['bird nest', 'birds nest', 'birdsnest'],
    'stage': ['theatre stage', 'theater stage', 'theatre', 'theater'],
    'nervous': ['worried', 'scared', 'anxious', 'shy'],
    'shelves': ['shelf', 'bookshelf', 'bookshelves', 'bookcase'],
    'spacecraft': ['spaceship', 'rocket'],
    'chariot': ['horse cart', 'carriage'],
    'pharaoh': ['faro', 'farrow', 'pharoah', 'faroh'],
    'barter': ['trade', 'swap', 'butter', 'border'],
    'dumplings': ['dumpling', 'manti'],
    'tacos': ['taco'],
    'waffle': ['waffles'],
    'pancake': ['pancakes'],
    'smoothie': ['milkshake', 'shake'],
    'painting': ['paint'],
    'drawing': ['draw'],
    'camping': ['camp'],
    'surfing': ['surf'],
    'kayaking': ['kayak', 'canoe'],
    'fencing': ['sword fighting'],
    'marathon': ['running', 'race'],
    'caterpillar': ['caterpillars'],
    'chameleon': ['chameleons', 'lizard'],
    'architect': ['architecture'],
    'archaeologist': ['archeologist'],
    'scoreboard': ['score board'],
    'skateboard': ['skate board'],
    'toolbox': ['tool box'],
    'classmate': ['classmates', 'friend'],
    'forty': ['40', 'fourty']
  };

  /* Extra close kid words accepted ONLY in 'auto-a1' (Forgiving A1) mode
     — e.g. a Grade 3 pupil saying "ball" for football or "tree" for forest! */
  var A1_CLOSE = {
    'painting': ['picture', 'art', 'draw', 'drawing', 'colours', 'colors', 'artist', 'brush'],
    'drawing': ['picture', 'art', 'painting', 'pencil', 'write', 'writing'],
    'architect': ['house', 'building', 'builder', 'plan', 'engineer'],
    'archaeologist': ['bones', 'bone', 'dig', 'digging', 'dinosaur', 'explorer'],
    'chameleon': ['gecko', 'iguana', 'reptile', 'green'],
    'nervous': ['sad', 'afraid', 'stress', 'stressed', 'sweat'],
    'stage': ['show', 'curtain', 'curtains', 'concert', 'light', 'lights'],
    'camping': ['tent', 'fire', 'campfire', 'forest'],
    'cycling': ['cycle', 'helmet', 'ride', 'riding'],
    'surfing': ['wave', 'waves', 'sea', 'board', 'water', 'beach'],
    'skating': ['skates', 'ice', 'dance'],
    'skiing': ['snow', 'mountain', 'winter'],
    'rock climbing': ['climb', 'rock', 'mountain', 'climber'],
    'marathon': ['run', 'runner', 'runners', 'sport'],
    'pancake': ['cake', 'cakes', 'honey', 'breakfast'],
    'waffle': ['cake', 'honey', 'breakfast'],
    'hamburger': ['sandwich', 'meat'],
    'tacos': ['wrap', 'meat', 'sandwich'],
    'dumplings': ['pasta', 'dough'],
    'chef': ['kitchen', 'cooking', 'food'],
    'little chef': ['kitchen', 'cooking', 'food', 'boy', 'girl'],
    'chariot': ['horse', 'horses', 'wheel', 'wheels'],
    'shelves': ['books', 'book', 'library'],
    'classmate': ['student', 'students', 'boy', 'girl', 'kids', 'children', 'school', 'friends'],
    'scoreboard': ['score', 'points', 'numbers'],
    'price tag': ['money', 'cost', 'shop', 'label'],
    'solar panel': ['sun', 'energy', 'electric', 'electricity'],
    'coconut shells': ['coconuts', 'nut', 'horse'],
    'thunder sheet': ['metal', 'storm', 'lightning'],
    'gaudi mosaic': ['colours', 'colors', 'lizard', 'art', 'spain', 'barcelona'],

    /* Sports & Action */
    'football': ['ball', 'kick', 'goal'],
    'volleyball': ['ball', 'volley', 'net'],
    'basketball': ['ball', 'basket', 'hoop'],
    'baseball': ['ball', 'bat'],
    'tennis': ['ball', 'racket'],
    'badminton': ['racket', 'shuttlecock'],
    'table tennis': ['ball', 'tennis', 'ping', 'pong'],
    'golf': ['ball', 'club'],
    'bowling': ['ball', 'pins', 'pin'],
    'goalkeeper': ['goal', 'glove', 'gloves'],
    'skateboard': ['skate', 'board', 'skating'],
    'stadium': ['arena', 'field', 'pitch'],
    'referee': ['whistle', 'judge'],
    'ballet': ['dance', 'dancer', 'dancing'],
    'gymnastics': ['gym', 'gymnast', 'flip'],
    'horse riding': ['horse', 'pony', 'ride', 'riding'],
    'karate': ['martial arts', 'kick', 'judo'],
    'archery': ['bow', 'arrow', 'arrows'],
    'trampoline': ['jump', 'jumping', 'bounce'],
    'fencing': ['sword', 'fence'],
    'kayaking': ['boat', 'paddle'],
    'parachute': ['skydiving', 'sky', 'fly'],
    'team': ['players', 'group', 'friends'],
    'coach': ['teacher', 'trainer', 'whistle'],
    'captain': ['leader', 'player'],
    'score': ['points', 'point', 'goal', 'win'],
    'court': ['field', 'pitch', 'basketball'],
    'basket': ['hoop', 'net', 'basketball'],
    'trophy': ['cup', 'award', 'prize', 'medal', 'winner'],

    /* Nature, Seasons & Weather */
    'forest': ['tree', 'trees', 'woods', 'jungle', 'nature'],
    'evergreen': ['tree', 'trees', 'pine', 'pine tree', 'christmas tree', 'green tree'],
    'nature': ['tree', 'trees', 'forest', 'outside', 'park', 'leaves', 'leaf'],
    'wood': ['tree', 'trees', 'log', 'logs', 'plank', 'timber'],
    'mountain': ['hill', 'hills', 'rock', 'rocks', 'peak'],
    'volcano': ['lava', 'fire', 'mountain', 'eruption'],
    'sunrise': ['sun', 'morning', 'sunset', 'sky'],
    'full moon': ['moon', 'night', 'sky'],
    'thunder': ['lightning', 'storm', 'cloud', 'rain'],
    'summer': ['sun', 'sunny', 'beach', 'hot', 'sea', 'holiday'],
    'winter': ['snow', 'cold', 'snowman', 'ice'],
    'melting ice': ['ice', 'melt', 'snow', 'water'],
    'fish under ice': ['fish', 'ice', 'water'],
    'grow': ['plant', 'seed', 'flower', 'water', 'tree', 'grew'],
    'grew': ['grow', 'plant', 'flower', 'tree'],

    /* Animals */
    'polar bear': ['bear', 'polar', 'white bear'],
    'arctic fox': ['white', 'animal', 'fox', 'arctic', 'white fox'],
    'panda': ['bear', 'panda bear'],
    'koala': ['bear', 'koala bear'],
    'dolphin': ['fish', 'whale', 'sea'],
    'shark': ['fish', 'jaws'],
    'turtle': ['tortoise', 'sea turtle'],
    'dinosaur': ['dino', 't rex', 'trex', 'dragon'],
    'horse': ['pony'],
    'rabbit': ['bunny', 'hare'],
    'fox': ['red fox', 'animal'],
    'owl': ['bird', 'night bird'],
    'penguin': ['bird', 'ice'],
    'flamingo': ['bird', 'pink bird'],
    'peacock': ['bird', 'feathers'],
    'swallow': ['bird'],
    'hedgehog': ['porcupine', 'spiky'],
    'snake': ['cobra', 'serpent'],
    'cheetah': ['leopard', 'tiger', 'cat', 'fast'],
    'octopus': ['squid', 'tentacles'],
    'platypus': ['duck', 'beaver'],
    'butterfly': ['bug', 'insect', 'wings'],
    'caterpillar': ['worm', 'bug'],
    'stick insect': ['bug', 'insect', 'stick'],
    'bird nest': ['bird', 'eggs', 'egg', 'tree'],
    'nest': ['bird', 'eggs', 'egg', 'tree'],
    'hibernate': ['sleep', 'sleeping', 'bear'],

    /* Food & Harvest */
    'ice cream': ['ice', 'cream', 'cone'],
    'french fries': ['potato', 'potatoes', 'fry'],
    'smoothie': ['juice', 'drink'],
    'croissant': ['bread', 'pastry'],
    'avocado': ['avocados', 'green'],
    'pasta': ['spaghetti', 'noodles', 'macaroni'],
    'lasagna': ['pasta', 'cheese'],
    'sushi': ['fish', 'rice', 'roll'],
    'strawberry': ['berry', 'fruit', 'strawberries'],
    'harvest': ['farm', 'wheat', 'corn', 'farmer', 'food', 'crop', 'crops'],
    'farmer': ['farm', 'tractor', 'man'],
    'festival': ['party', 'celebration', 'lantern', 'lanterns', 'parade'],
    'feast': ['dinner', 'food', 'party', 'meal', 'eat', 'eating'],
    'thankful': ['thanks', 'thank you', 'grateful', 'happy'],
    'thank you card': ['card', 'thank you', 'thanks', 'letter'],
    'fruit basket': ['fruit', 'fruits', 'basket', 'apple', 'apples'],
    'rice cakes': ['rice', 'cake', 'cakes', 'food'],
    'family dinner': ['family', 'dinner', 'meal', 'eat', 'eating', 'table'],
    'birthday': ['cake', 'party', 'candles', 'present'],

    /* Jobs & People */
    'police officer': ['officer', 'police'],
    'firefighter': ['fire', 'firetruck'],
    'astronaut': ['space', 'spaceman', 'rocket'],
    'pilot': ['plane', 'airplane', 'aeroplane', 'fly'],
    'engineer': ['builder', 'helmet', 'worker'],
    'surgeon': ['doctor', 'hospital', 'nurse'],
    'journalist': ['reporter', 'news', 'newspaper', 'writer'],
    'vet': ['doctor', 'animal'],
    'nurse': ['hospital', 'doctor'],
    'scientist': ['science', 'lab'],
    'magician': ['magic', 'wizard', 'hat'],
    'artist': ['painter', 'art'],
    'detective': ['magnifying glass', 'clue', 'spy'],
    'cashier': ['shop', 'store', 'pay'],

    /* Inventors, Tech, Arts & Music */
    'machine': ['robot', 'engine', 'gear', 'gears', 'factory'],
    'mirror': ['glass', 'reflection', 'look'],
    'invent': ['inventor', 'idea', 'lightbulb', 'light bulb', 'make', 'create'],
    'inventor': ['invent', 'idea', 'scientist', 'maker'],
    'problem': ['question', 'confused', 'think', 'thinking', 'hard'],
    'electric': ['electricity', 'lightning', 'power', 'plug', 'battery', 'energy'],
    'electric car': ['car', 'electric'],
    'tidy': ['clean', 'neat', 'room'],
    'plan': ['map', 'paper', 'blueprint', 'idea', 'draw'],
    'bridge': ['road', 'river', 'arch'],
    'toolbox': ['tools', 'tool', 'box', 'hammer'],
    'messy room': ['room', 'bedroom', 'dirty', 'toys'],
    'telescope': ['stars', 'space'],
    'microscope': ['science'],
    'origami': ['paper', 'fold'],
    'robotics': ['robot', 'robots'],
    'sculpture': ['statue', 'clay'],
    'compass': ['map', 'north'],
    'chess': ['board game', 'king', 'queen'],
    'camera': ['photo', 'picture'],
    'orchestra': ['band', 'musicians', 'music'],
    'composer': ['music', 'musician'],
    'microphone': ['mic', 'mike'],
    'drum': ['drums'],
    'violin': ['fiddle'],
    'guitar': ['guitars'],
    'piano': ['keyboard'],
    'music': ['song', 'sing', 'notes', 'note', 'sound'],
    'sound': ['hear', 'ear', 'noise', 'music', 'loud'],
    'loud': ['noise', 'noisy', 'shout', 'speaker', 'sound'],
    'noise': ['loud', 'noisy', 'sound'],
    'melody': ['music', 'song', 'tune', 'notes'],
    'rhythm': ['beat', 'drum', 'drums', 'music', 'clap'],

    /* Money, Market, School, Time & Mystery */
    'market': ['shop', 'store', 'bazaar', 'stall', 'buy', 'sell'],
    'money': ['cash', 'dollar', 'dollars', 'coins', 'coin', 'lira'],
    'trade': ['swap', 'barter', 'exchange', 'buy', 'sell'],
    'valuable': ['gold', 'treasure', 'jewel', 'jewels', 'diamond', 'expensive', 'gem'],
    'barter': ['money', 'exchange'],
    'coins': ['coin', 'money'],
    'wallet': ['purse', 'money'],
    'piggy bank': ['pig', 'piggy', 'bank'],
    'shells': ['shell', 'seashell', 'seashells', 'sea'],
    'paid': ['pay', 'buy', 'money'],
    'library': ['books', 'book'],
    'maths': ['numbers', 'math'],
    'quiet': ['shh', 'silent', 'silence'],
    'brain': ['head', 'mind', 'think', 'thinking'],
    'sleepy': ['sleep', 'sleeping', 'tired', 'yawn', 'bed'],
    'journey': ['trip', 'travel', 'adventure', 'walk', 'road', 'map'],
    'clock': ['watch', 'time', 'alarm'],
    'train': ['railway', 'locomotive'],
    'museum': ['art', 'gallery', 'building'],
    'missing': ['lost', 'gone', 'empty'],
    'stole': ['steal', 'thief', 'robber'],
    'chased': ['chase', 'run', 'running'],
    'found': ['find'],
    'history': ['old', 'past', 'ancient', 'book', 'time'],
    'memory': ['remember', 'brain', 'think', 'photo'],
    'survive': ['live', 'living', 'alive', 'safe'],
    'protect': ['safe', 'save', 'shield', 'help', 'guard'],
    'change': ['different', 'new', 'transform'],
    'old newspaper': ['paper', 'news'],
    'time capsule': ['time', 'box'],
    'pharaoh': ['king', 'egypt', 'mummy'],
    'pyramid': ['egypt', 'triangle'],
    'spacecraft': ['space'],
    'turkey': ['turkiye', 'turkish', 'flag'],
    'germany': ['german'],
    'japan': ['japanese'],
    'turkish': ['turkey', 'turkiye'],
    'german': ['germany'],
    'japanese': ['japan']
  };

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/['’\-_]/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stem(w) {
    if (w.length <= 3) return w;
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
    if (/ing$/.test(w) && w.length > 5) return w.slice(0, -3);
    if (/es$/.test(w) && w.length > 4 && /(sh|ch|x|z|s|o)es$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w) && !/ss$/.test(w) && w.length > 3) return w.slice(0, -1);
    if (/ed$/.test(w) && w.length > 4) return w.slice(0, -2);
    return w;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    var al = a.length, bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    if (Math.abs(al - bl) > 2) return 99;
    var prev = new Array(bl + 1), cur = new Array(bl + 1);
    for (var j = 0; j <= bl; j++) prev[j] = j;
    for (var i = 1; i <= al; i++) {
      cur[0] = i;
      var ca = a.charCodeAt(i - 1);
      for (var k = 1; k <= bl; k++) {
        var cost = ca === b.charCodeAt(k - 1) ? 0 : 1;
        cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + cost);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return prev[bl];
  }

  function tokenMatch(spokenTok, candTok, forgiving) {
    if (!spokenTok || !candTok) return false;
    if (spokenTok === candTok) return true;
    var ss = stem(spokenTok), cs = stem(candTok);
    if (ss === cs) return true;
    var maxLen = Math.max(spokenTok.length, candTok.length);
    var minLen = Math.min(spokenTok.length, candTok.length);
    // Forgiving phonetic edit distance for A1 pronunciation
    if (minLen >= 4) {
      var maxDist = (forgiving && maxLen >= 7) ? 2 : 1;
      if (levenshtein(spokenTok, candTok) <= maxDist || levenshtein(ss, cs) <= maxDist) return true;
    }
    // Common Turkish A1 vowel/consonant slips: th->d/t/z, w->v, ph->f
    if (forgiving && minLen >= 4) {
      var fp = function (x) {
        return x.replace(/ph/g, 'f').replace(/th/g, 'd').replace(/w/g, 'v').replace(/ck/g, 'k').replace(/c(?=[aou])/g, 'k').replace(/(.)\1+/g, '$1');
      };
      if (fp(ss) === fp(cs) || (minLen >= 5 && levenshtein(fp(ss), fp(cs)) <= 1)) return true;
    }
    return false;
  }

  function phraseInTokens(spokenNorm, spokenToks, cand, forgiving) {
    var cn = norm(cand);
    if (!cn) return false;
    if (spokenNorm === cn) return true;
    if ((' ' + spokenNorm + ' ').indexOf(' ' + cn + ' ') >= 0) return true;
    var cToks = cn.split(' ').filter(Boolean);
    if (cToks.length === 1) {
      for (var i = 0; i < spokenToks.length; i++) {
        if (tokenMatch(spokenToks[i], cToks[0], forgiving)) return true;
      }
      // Also handle joined compound words like "icecream" vs "ice cream"
      var joinedSpoken = spokenNorm.replace(/\s+/g, '');
      if (cToks[0].length >= 5 && joinedSpoken.indexOf(cToks[0]) >= 0) return true;
      return false;
    }
    // Multi-word candidate: check joined form ("tabletennis") OR every content word present
    var joinedCand = cToks.join('');
    var joinedSp = spokenNorm.replace(/\s+/g, '');
    if (joinedSp.indexOf(joinedCand) >= 0) return true;
    var allHit = cToks.every(function (ct) {
      return spokenToks.some(function (st) { return tokenMatch(st, ct, forgiving); });
    });
    if (allHit) return true;
    return false;
  }

  /**
   * Match a spoken transcript against the active picture word.
   * Returns: { action: 'right'|'pass'|'hint'|null, matched?: string, via?: string }
   */
  function matchWord(transcript, targetWord, mode, elapsedMs) {
    var forgiving = mode !== 'auto-exact';
    var sp = norm(transcript);
    if (!sp) return { action: null };
    var spToks = sp.split(' ').filter(Boolean);
    var tgt = norm(targetWord);

    // 1. Build candidate list for RIGHT answer
    var cands = [tgt];
    if (SYNONYMS[tgt]) cands = cands.concat(SYNONYMS[tgt]);
    if (forgiving && A1_CLOSE[tgt]) cands = cands.concat(A1_CLOSE[tgt]);

    for (var i = 0; i < cands.length; i++) {
      if (phraseInTokens(sp, spToks, cands[i], forgiving)) {
        return { action: 'right', matched: cands[i], via: i === 0 ? 'exact' : 'synonym' };
      }
    }

    // 2. In Forgiving A1 mode, also accept distinctive part of a multi-word target (e.g. "polar bear" -> "bear")
    if (forgiving) {
      var tToks = tgt.split(' ').filter(function (x) { return x.length >= 4 && x !== 'under' && x !== 'with' && x !== 'from'; });
      if (tToks.length >= 2) {
        for (var j = 0; j < tToks.length; j++) {
          if (phraseInTokens(sp, spToks, tToks[j], true)) {
            return { action: 'right', matched: tToks[j], via: 'part' };
          }
        }
      }
    }

    // 3. Spoken PASS / SKIP command (after 1100ms on card, and never if target starts with "pas" like "pasta")
    var canPass = (elapsedMs == null || elapsedMs >= 1100) && tgt.indexOf('pas') < 0 && tgt.indexOf('skip') < 0;
    if (canPass) {
      for (var p = 0; p < spToks.length; p++) {
        var tk = spToks[p];
        if (((tk === 'pass' || tk === 'skip') && spToks.length <= 3) || (tk === 'next' && spToks.length <= 2)) {
          return { action: 'pass', matched: tk, via: 'command' };
        }
      }
    }

    // 4. Spoken HINT command
    if (tgt !== 'hint' && tgt !== 'help') {
      for (var h = 0; h < spToks.length; h++) {
        if (spToks[h] === 'hint' || spToks[h] === 'clue') {
          return { action: 'hint', matched: spToks[h], via: 'command' };
        }
      }
    }

    return { action: null };
  }

  /* ============================================================
     Live Mic + SpeechRecognition + Local MediaRecorder Controller
     ============================================================ */
  var mode = 'off';
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved === 'off' || saved === 'auto-a1' || saved === 'auto-exact') mode = saved;
  } catch (e) {}

  var api = null; // wired by floor.html { getD, right, pass, showHint, sayWord, onAudioChange }
  var rec = null; // SpeechRecognition instance
  var recRunning = false;
  var shouldListen = false;
  var restartTimer = 0;
  var lockedUntil = 0;
  var cardShownAt = 0;
  var hintUsedForSeq = -1;
  var statusFlashTimer = 0;

  /* Whose word is it? Chrome keeps one growing list of what it heard, and the last words of a child can arrive
     when the other child already has the turn. used[i] = the part of result i that belongs to an earlier card. */
  var used = [], lastList = [], prevWord = '', carry = '', netFails = 0, startedAt = 0;
  var FRESH_MS = 700, ECHO_MS = 2000; // nobody can see a new picture and be heard in under 0.7 s
  function toks(t) { return norm(t).split(' ').filter(Boolean); }
  function useUp(list) { list.forEach(function (alts, i) { used[i] = norm(alts[0]).replace(/ /g, ''); }); }
  function newPart(alt, i, early) {
    var t = toks(alt), u = used[i] || '', n = 0;
    if (u) { while (t.length && n < u.length) n += t.shift().length; }
    if (early) {
      var pw = toks(prevWord);
      t = t.filter(function (x) { return pw.indexOf(x) < 0 && !(x.length > 2 && u.indexOf(x) >= 0); });
    }
    return t.join(' ');
  }
  function newCard() { useUp(lastList); carry = ''; }
  function sentenceMode() { return !!(api && api.isSentence && api.isSentence()); }

  // Live audio stream, volume meter, and local per-card MediaRecorder
  var micStream = null;
  var micActx = null;
  var analyser = null;
  var meterData = null;
  var meterRaf = 0;
  var mediaRec = null;
  var cardChunks = [];
  var cardClipMeta = null;
  var duelClips = []; // [{ word, whoName, url, via }] — revoked on next duel / unload
  var playingEl = null;

  function $(id) { return document.getElementById(id); }

  function saveMode(m) {
    mode = m;
    try { localStorage.setItem(STORE_KEY, m); } catch (e) {}
    syncUi();
    if (api && api.onAudioChange) api.onAudioChange();
  }

  function isActive() { return mode !== 'off'; }
  function isListening() { return isActive() && shouldListen; }

  function revokeClips() {
    if (playingEl) { try { playingEl.pause(); } catch (e) {} playingEl = null; }
    duelClips.forEach(function (c) { try { if (c.url) URL.revokeObjectURL(c.url); } catch (e) {} });
    duelClips = [];
  }
  root.addEventListener('beforeunload', revokeClips);

  function readTurnSnapshot() {
    if (api && typeof api.getSnapshot === 'function') return api.getSnapshot();
    var d = (api && typeof api.getD === 'function') ? api.getD() : null;
    if (!d) return null;
    return {
      ended: !!d.ended,
      paused: !!d.paused,
      lock: !!d.lock,
      hold: !!d.hold,
      passLeft: d.passLeft || 0,
      seq: d.seq || 0,
      who: d.who || 0,
      word: d.cur ? String(d.cur.w || '') : '',
      playerName: (d.pl && d.pl[d.who]) ? String(d.pl[d.who].name || '') : ''
    };
  }

  function setHudText(txt, stateCls, holdMs) {
    var el = $('voiceTxt'), hud = $('voiceHud');
    if (el) el.textContent = txt;
    if (hud) {
      hud.classList.remove('ok', 'warn', 'heard');
      if (stateCls) hud.classList.add(stateCls);
    }
    clearTimeout(statusFlashTimer);
    if (holdMs) {
      statusFlashTimer = setTimeout(function () {
        if (!shouldListen) return;
        var snap = readTurnSnapshot();
        var nm = snap ? snap.playerName : '';
        setHudText(nm ? ('Listening for ' + nm + '…') : 'Listening…');
      }, holdMs);
    }
  }

  function syncUi() {
    var chips = $('voiceChips');
    if (chips) {
      [].forEach.call(chips.querySelectorAll('.chip'), function (b) {
        b.classList.toggle('on', b.dataset.vm === mode);
      });
    }
    var vb = $('voiceBtn');
    if (vb) {
      vb.classList.toggle('active', isActive());
      vb.title = isActive() ? 'Auto Voice ON — tap to turn off (V)' : 'Turn ON Full Automatic Voice (V)';
      var lbl = vb.querySelector('.v-lbl');
      if (lbl) lbl.textContent = isActive() ? 'Auto' : 'Mic';
    }
    var vl = $('voiceLbl');
    if (vl) vl.textContent = isActive() ? 'Voice control (Google hears the words)' : 'Voice control';
    var sb = $('voiceSensBtn');
    if (sb) {
      sb.textContent = mode === 'auto-exact' ? '🎯 Exact' : '✨ A1 Forgiving';
      sb.title = mode === 'auto-exact'
        ? 'Exact + synonyms only (tap for A1 Forgiving, e.g. ball -> football)'
        : 'A1 Forgiving ON: accepts close kid words like ball -> football (tap for Exact)';
    }
    var st = $('stage');
    if (st) st.classList.toggle('voice-on', isActive());
    var hud = $('voiceHud');
    if (hud) hud.classList.toggle('on', isActive());
  }

  /* ---- Live Voice Meter (glowing avatar aura + 5-bar equalizer) ---- */
  function startMeter(stream) {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!micActx) micActx = new AC();
      if (micActx.state === 'suspended') micActx.resume().catch(function () {});
      var src = micActx.createMediaStreamSource(stream);
      analyser = micActx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      src.connect(analyser);
      meterData = new Uint8Array(analyser.frequencyBinCount);
      cancelAnimationFrame(meterRaf);
      (function loop() {
        if (!analyser || !shouldListen) {
          updateVoiceBars(0);
          return;
        }
        analyser.getByteFrequencyData(meterData);
        var sum = 0, n = Math.min(32, meterData.length);
        for (var i = 0; i < n; i++) sum += meterData[i];
        var avg = sum / (n * 255);
        var lvl = Math.min(1, avg * 2.8);
        updateVoiceBars(lvl);
        meterRaf = requestAnimationFrame(loop);
      })();
    } catch (e) {}
  }

  function updateVoiceBars(lvl) {
    var hud = $('voiceHud');
    if (hud) {
      var bars = hud.querySelectorAll('.vh-bars i');
      var mults = [0.65, 1.0, 1.25, 0.95, 0.6];
      for (var i = 0; i < bars.length; i++) {
        var h = Math.max(20, Math.min(100, Math.round(18 + lvl * 82 * mults[i])));
        bars[i].style.height = h + '%';
      }
      hud.classList.toggle('speaking', lvl > 0.14);
    }
    var dL = $('dL'), dR = $('dR');
    if (dL) dL.style.setProperty('--vlvl', dL.classList.contains('act') ? lvl.toFixed(2) : '0');
    if (dR) dR.style.setProperty('--vlvl', dR.classList.contains('act') ? lvl.toFixed(2) : '0');
  }

  /* ---- Local Per-Card Voice Clip Recorder (RAM only, zero cloud upload) ---- */
  function startCardRecording(D) {
    stopCardRecording(false);
    if (!micStream || typeof root.MediaRecorder === 'undefined' || !D || !D.cur) return;
    try {
      cardChunks = [];
      cardClipMeta = { word: D.cur.w, whoName: (D.pl && D.pl[D.who]) ? D.pl[D.who].name : 'Pupil' };
      var opts = {};
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        opts.mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4')) {
        opts.mimeType = 'audio/mp4';
      }
      mediaRec = new MediaRecorder(micStream, opts);
      mediaRec.ondataavailable = function (ev) {
        if (ev.data && ev.data.size > 0) cardChunks.push(ev.data);
      };
      mediaRec.start(250);
    } catch (e) {
      mediaRec = null;
    }
  }

  function stopCardRecording(saveClip, via) {
    if (!mediaRec) return;
    var mr = mediaRec;
    var chunksRef = cardChunks;
    var metaRef = cardClipMeta;
    mediaRec = null;
    cardChunks = [];
    cardClipMeta = null;
    try {
      if (saveClip && metaRef && duelClips.length < 12) {
        mr.onstop = function () {
          if (!chunksRef.length) return;
          try {
            var blob = new Blob(chunksRef, { type: mr.mimeType || 'audio/webm' });
            if (blob.size < 400) return;
            var url = URL.createObjectURL(blob);
            duelClips.push({ word: metaRef.word, whoName: metaRef.whoName, url: url, via: via || 'voice' });
          } catch (e) {}
        };
      } else {
        mr.onstop = null;
      }
      if (mr.state !== 'inactive') mr.stop();
    } catch (e) {}
  }

  function ensureMicStream() {
    if (micStream && micStream.active) return Promise.resolve(micStream);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(null);
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    }).then(function (s) {
      micStream = s;
      return s;
    }).catch(function () {
      return null;
    });
  }

  function releaseMicStream() {
    cancelAnimationFrame(meterRaf);
    updateVoiceBars(0);
    stopCardRecording(false);
    if (micStream) {
      try { micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      micStream = null;
    }
    analyser = null;
  }

  /* ---- Continuous Speech Recognition ---- */
  function handleList(list) {
    lastList = list;
    var D = api && api.getD ? api.getD() : null, now = performance.now();
    if (!D || D.ended || D.paused || D.lock || D.hold || D.passLeft > 0 || !D.cur || now < lockedUntil || now - cardShownAt < FRESH_MS) { useUp(list); return; }
    var early = now - cardShownAt < ECHO_MS, said = carry, alts = [];
    list.forEach(function (a, i) {
      var parts = a.map(function (x) { return newPart(x, i, early); });
      if (early && !parts[0]) { used[i] = norm(a[0]).replace(/ /g, ''); return; }
      said += ' ' + parts[0]; alts = parts.concat(alts);
    });
    alts = alts.filter(Boolean);
    if (carry) alts.push(carry);
    if (alts.length) handleTranscripts(alts, said);
  }
  function handleTranscripts(alts, said) {
    var D = api && api.getD ? api.getD() : null;
    if (!D || D.ended || D.paused || D.lock || D.hold || D.passLeft > 0 || !D.cur) return;
    var now = performance.now();
    if (now < lockedUntil) return;
    var elapsed = now - cardShownAt;

    var primary = alts[0] || '';
    if (primary) {
      setHudText('“' + primary.slice(0, 36) + '”', 'heard');
    }

    for (var i = 0; i < alts.length; i++) {
      var res = matchWord(alts[i], D.cur.w, mode, elapsed);
      if (!res.action) continue;
      if (res.action === 'right') {
        if (said != null && sentenceMode() && toks(said).length < toks(res.matched).length + 2) {
          setHudText('Good word! Now say the sentence.', 'heard');
          return;
        }
        lockedUntil = now + 950;
        var tag = res.via === 'exact' ? ('✓ “' + res.matched + '”') : ('✓ “' + res.matched + '” → ' + D.cur.w);
        setHudText(tag, 'ok', 900);
        if (api.right) api.right('voice');
        return;
      }
      if (res.action === 'pass') {
        lockedUntil = now + 1100;
        setHudText('⏭ Heard “' + res.matched + '” — Pass!', 'warn', 1000);
        if (api.pass) api.pass('voice');
        return;
      }
      if (res.action === 'hint' && hintUsedForSeq !== D.seq) {
        hintUsedForSeq = D.seq;
        setHudText('💡 Heard “hint”!', 'heard', 900);
        if (api.showHint) api.showHint();
        return;
      }
    }
  }

  function startSpeechRec() {
    if (!SpeechRec) {
      setHudText('This browser cannot hear words. Tap Right.', 'warn');
      return;
    }
    if (recRunning) return;
    clearTimeout(restartTimer);
    try {
      rec = new SpeechRec(); used = []; lastList = []; startedAt = performance.now(); var lost = false;
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;

      rec.onstart = function () {
        recRunning = true;
        var D = api && api.getD ? api.getD() : null;
        var nm = (D && D.pl && D.pl[D.who]) ? D.pl[D.who].name : '';
        setHudText(nm ? ('Listening for ' + nm + '…') : 'Listening…');
      };

      rec.onresult = function (ev) {
        if (!shouldListen) return;
        var list = [];
        for (var i = 0; i < ev.results.length; i++) {
          var r = ev.results[i], alts = [];
          for (var j = 0; j < r.length; j++) {
            if (r[j] && r[j].transcript) alts.push(r[j].transcript.trim());
          }
          list.push(alts.length ? alts : ['']);
        }
        netFails = 0;
        handleList(list);
      };

      rec.onerror = function (ev) {
        var err = ev && ev.error ? ev.error : '';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          shouldListen = false;
          setHudText('The mic is blocked. Tap Right.', 'warn');
          return;
        }
        if (err === 'network') {
          lost = true; netFails++;
          setHudText('No internet for the mic. Tap Right.', 'warn');
        }
      };

      rec.onend = function () {
        recRunning = false;
        if (shouldListen) {
          // the same card goes on: keep what the child already said
          lastList.forEach(function (a, i) { carry = (carry + ' ' + newPart(a[0], i, false)).trim(); }); lastList = []; used = [];
          var wait = lost ? Math.min(15000, 1500 * Math.pow(2, netFails)) : performance.now() - startedAt < 800 ? 1500 : 140;
          clearTimeout(restartTimer);
          restartTimer = setTimeout(function () {
            if (shouldListen && !recRunning) startSpeechRec();
          }, wait);
        }
      };

      rec.start();
    } catch (e) {
      recRunning = false;
    }
  }

  function stopSpeechRec() {
    clearTimeout(restartTimer);
    if (rec) {
      try { rec.onend = null; rec.onerror = null; rec.onresult = null; rec.stop(); } catch (e) {}
      rec = null;
    }
    recRunning = false;
  }

  function beginListening(D) {
    if (!isActive()) return;
    shouldListen = true;
    syncUi();
    if (api && api.onAudioChange) api.onAudioChange();
    setHudText('Starting mic…');
    ensureMicStream().then(function (stream) {
      if (!shouldListen) return;
      if (stream) {
        startMeter(stream);
        if (D && D.cur && !D.lock) startCardRecording(D);
      }
      startSpeechRec();
    });
  }

  function stopListening() {
    shouldListen = false;
    stopSpeechRec();
    releaseMicStream();
    syncUi();
    if (api && api.onAudioChange) api.onAudioChange();
  }

  /* ---- Render Instant Voice Highlights on Duel Result Screen ---- */
  function renderResultHighlights(resEl) {
    if (!resEl || !duelClips.length) return;
    var panel = resEl.querySelector('.panel');
    if (!panel) return;
    var box = document.createElement('div');
    box.className = 'res-voices';
    box.innerHTML = '<div class="rv-lbl">🎙️ Hear your voice again (deleted after this duel)</div><div class="rv-list"></div>';
    var list = box.querySelector('.rv-list');
    duelClips.slice(-6).forEach(function (c) {
      var wrap = document.createElement('span');
      wrap.className = 'rv-chip';
      var playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'rv-play';
      playBtn.innerHTML = '▶ <b>' + String(c.word).replace(/[<>&"]/g, '') + '</b> <small>' + String(c.whoName).replace(/[<>&"]/g, '') + '</small>';
      playBtn.onclick = function () {
        if (playingEl) { try { playingEl.pause(); } catch (e) {} }
        playingEl = new Audio(c.url);
        playBtn.classList.add('on');
        playingEl.onended = function () { playBtn.classList.remove('on'); };
        playingEl.play().catch(function () { playBtn.classList.remove('on'); });
      };
      var modBtn = document.createElement('button');
      modBtn.type = 'button';
      modBtn.className = 'rv-mod';
      modBtn.title = 'Hear model English voice';
      modBtn.textContent = '🔊';
      modBtn.onclick = function () {
        if (api && api.sayWord) api.sayWord(c.word);
      };
      wrap.appendChild(playBtn);
      wrap.appendChild(modBtn);
      list.appendChild(wrap);
    });
    var row = panel.querySelector('.row');
    if (row) panel.insertBefore(box, row);
    else panel.appendChild(box);
  }

  /* ---- Public Lifecycle Hooks for floor.html ---- */
  function init(hooks) {
    api = hooks || {};
    var chips = $('voiceChips');
    if (chips) {
      chips.onclick = function (e) {
        var b = e.target.closest('.chip');
        if (!b || !b.dataset.vm) return;
        saveMode(b.dataset.vm);
        // ask for the microphone now, not while a child's clock is running
        if (isActive()) ensureMicStream().then(function () { if (!shouldListen) releaseMicStream(); });
      };
    }
    var vb = $('voiceBtn');
    if (vb) {
      vb.onclick = function () { toggleInDuel(); };
    }
    var sb = $('voiceSensBtn');
    if (sb) {
      sb.onclick = function () {
        saveMode(mode === 'auto-exact' ? 'auto-a1' : 'auto-exact');
        setHudText(mode === 'auto-exact' ? '🎯 Exact + Synonyms mode' : '✨ A1 Forgiving mode (e.g. ball → football)', 'heard', 1400);
      };
    }
    syncUi();
  }

  function toggleInDuel() {
    var D = api && api.getD ? api.getD() : null;
    if (isActive()) {
      saveMode('off');
      stopListening();
    } else {
      saveMode('auto-a1');
      if (D && !D.ended && !D.paused) beginListening(D);
    }
  }

  function onDuelStart(D) {
    revokeClips();
    hintUsedForSeq = -1; prevWord = ''; carry = ''; netFails = 0;
    lockedUntil = performance.now() + 2600; // ignore 3-2-1 countdown announcer
    if (isActive()) beginListening(D);
    else syncUi();
  }

  function onCardShown(D) {
    newCard();
    if (D && D.cur && D.cur.w === prevWord) prevWord = ''; // undo: the same picture is back, the same word is right again
    cardShownAt = performance.now();
    lockedUntil = Math.max(lockedUntil, cardShownAt + 220);
    if (isActive() && shouldListen) {
      var nm = (D && D.pl && D.pl[D.who]) ? D.pl[D.who].name : '';
      setHudText(nm ? ('Listening for ' + nm + '…') : 'Listening…');
      startCardRecording(D);
    }
  }

  function onRight(D, via) {
    prevWord = D && D.cur ? D.cur.w : ''; newCard();
    lockedUntil = performance.now() + 950;
    stopCardRecording(true, via || 'manual');
  }

  function onPass(D) {
    prevWord = D && D.cur ? D.cur.w : ''; newCard();
    lockedUntil = performance.now() + 1100;
    stopCardRecording(false);
  }

  function onPause(paused) {
    if (!isActive()) return;
    if (paused) {
      stopListening(); // the microphone is really off during a pause
    } else {
      var D = api && api.getD ? api.getD() : null;
      if (D && !D.ended) beginListening(D);
    }
  }

  function onDuelEnd(D, resEl) {
    stopListening();
    // Wait a tick for last MediaRecorder onstop to flush its blob
    setTimeout(function () { renderResultHighlights(resEl); }, 180);
  }

  /* the show says the word itself (Word button): that is not a child's answer */
  function onHostWord(D) {
    if (D && !D.lock && isListening()) lockedUntil = Math.max(lockedUntil, performance.now() + 1700);
  }
  function shutDown() { stopListening(); revokeClips(); }
  root.addEventListener('pagehide', shutDown);

  root.FloorVoice = {
    onHostWord: onHostWord,
    shutDown: shutDown,
    init: init,
    mode: function () { return mode; },
    setMode: saveMode,
    isActive: isActive,
    isListening: isListening,
    toggleInDuel: toggleInDuel,
    onDuelStart: onDuelStart,
    onCardShown: onCardShown,
    onRight: onRight,
    onPass: onPass,
    onPause: onPause,
    onDuelEnd: onDuelEnd,
    /* Helpers for automated QA */
    matchWord: matchWord,
    simulateTranscript: function (txt) {
      lockedUntil = 0;
      cardShownAt = performance.now() - 2000;
      handleTranscripts([txt]);
    },
    _addMockClip: function (word, whoName) {
      duelClips.push({ word: word, whoName: whoName, url: '', via: 'voice' });
    }
  };
})(window);
