/* ==========================================================================
   SMART BOARD · SPEED SKETCH STUDIO (Vanilla ES6+ Port & Classroom Upgrade)
   --------------------------------------------------------------------------
   Inspired by AI Studio Remix-Speed-Sketch, rebuilt natively for English
   Adventure Academy Grade 3 & Grade 4 Smartboards (CEFR A1, age 8-10):
   - Velocity-tapered quadratic spline canvas (high-contrast 4m readability)
   - Lobby -> Live Stage (100dvh, 0px scroll) -> Drawing Gallery & Podium
   - Dual Judge Modes:
       1) AI Robot Judge: tries Gemini Decisions API (gemini-decision-1),
          seamlessly falls back to Gemini Flash Vision JSON or Supabase
          smartboard-ai Edge Function, with anti-letter-writing check &
          1-tap Teacher "Count It!" grace button.
       2) Class Guess (Pictionary): 100% offline/free! "Hold to Peek" secret
          word shield + 3-Point Full-Sentence speaking frame ("I think it is
          a ___!") + 4 Monster Team scoring.
   - Pin winning student drawings directly onto the Smart Board canvas!
   ========================================================================== */
(function (root) {
  'use strict';

  const SB = root.SB;
  if (!SB) return;
  const { $, esc, toast, AU, AI, HANDLERS } = SB;

  const PIN_STORAGE_KEY = 'smartboard.pin';
  const FLASH_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.6-flash',
    'gemini-flash-latest',
    'gemini-3.5-flash'
  ];

  const INK_HEX = '#0f172a';
  const PAPER_HEX = '#fffdf9';
  const SNAPSHOT_PX = 384;
  const THUMB_W = 480;
  const THUMB_H = 320;
  const MIN_INK_PX = 36;
  const LIVE_DEBOUNCE_MS = 1400;
  const MIN_API_GAP_MS = 950;
  const CELEBRATE_MS = 4500;

  const TEAMS = [
    { id: 'ember', name: 'Emberwing',   color: '#ff5fa2', dark: '#c93474', soft: '#ffe4f0', img: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'aqua',  name: 'Aquafind',    color: '#4f9dff', dark: '#256fd1', soft: '#e0efff', img: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'spark', name: 'Sparktail',   color: '#ffb320', dark: '#c98200', soft: '#fff3d1', img: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'flora', name: 'Florasprout', color: '#2fc58a', dark: '#1b9466', soft: '#dcfce7', img: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  const TIERS = {
    easy:   { id: 'easy',   stars: '★',   label: 'Explorer',    durationSec: 45, winThreshold: 0.30 },
    medium: { id: 'medium', stars: '★★',  label: 'Detective',   durationSec: 30, winThreshold: 0.45 },
    hard:   { id: 'hard',   stars: '★★★', label: 'Star Artist', durationSec: 25, winThreshold: 0.60 }
  };

  /* Child-safe, drawable A1 concrete nouns with emojis, Turkish helpers, and lookalike distractors */
  const WORD_BANK = {
    cat:            { label: 'Cat',            emoji: '🐱', tr: 'kedi',          sentence: 'The cat sleeps on the warm mat.',         sim: ['dog', 'rabbit', 'lion', 'tiger', 'mouse'] },
    dog:            { label: 'Dog',            emoji: '🐶', tr: 'köpek',         sentence: 'My friendly dog likes to run.',           sim: ['cat', 'rabbit', 'horse', 'bear', 'wolf'] },
    fish:           { label: 'Fish',           emoji: '🐟', tr: 'balık',         sentence: 'The orange fish can swim fast.',          sim: ['dolphin', 'whale', 'shark', 'octopus', 'boat'] },
    bird:           { label: 'Bird',           emoji: '🐦', tr: 'kuş',           sentence: 'The little bird sings in the tree.',      sim: ['owl', 'parrot', 'duck', 'butterfly', 'airplane'] },
    rabbit:         { label: 'Rabbit',         emoji: '🐰', tr: 'tavşan',        sentence: 'The white rabbit hops in the garden.',    sim: ['cat', 'dog', 'mouse', 'kangaroo', 'squirrel'] },
    butterfly:      { label: 'Butterfly',      emoji: '🦋', tr: 'kelebek',       sentence: 'A colourful butterfly flies high.',       sim: ['bee', 'bird', 'flower', 'dragonfly', 'angel'] },
    spider:         { label: 'Spider',         emoji: '🕷️', tr: 'örümcek',       sentence: 'A spider has eight long legs.',           sim: ['ant', 'crab', 'octopus', 'sun', 'bee'] },
    octopus:        { label: 'Octopus',        emoji: '🐙', tr: 'ahtapot',       sentence: 'An octopus has eight arms in the sea.',   sim: ['spider', 'jellyfish', 'crab', 'starfish', 'sun'] },
    turtle:         { label: 'Turtle',         emoji: '🐢', tr: 'kaplumbağa',    sentence: 'A turtle walks slowly with its shell.',   sim: ['snail', 'frog', 'crab', 'ladybug', 'hat'] },
    lion:           { label: 'Lion',           emoji: '🦁', tr: 'aslan',         sentence: 'The lion is king of the jungle.',         sim: ['cat', 'tiger', 'bear', 'sun', 'dog'] },
    elephant:       { label: 'Elephant',       emoji: '🐘', tr: 'fil',           sentence: 'An elephant has big ears and a trunk.',   sim: ['camel', 'horse', 'bear', 'dinosaur', 'cloud'] },
    bee:            { label: 'Bee',            emoji: '🐝', tr: 'arı',           sentence: 'The busy bee makes sweet honey.',         sim: ['butterfly', 'ant', 'bird', 'spider', 'flower'] },
    frog:           { label: 'Frog',           emoji: '🐸', tr: 'kurbağa',       sentence: 'The green frog can jump very high.',      sim: ['turtle', 'rabbit', 'duck', 'fish', 'crab'] },
    snail:          { label: 'Snail',          emoji: '🐌', tr: 'salyangoz',     sentence: 'The little snail carries its round house.', sim: ['turtle', 'snake', 'mushroom', 'lollipop', 'cloud'] },
    owl:            { label: 'Owl',            emoji: '🦉', tr: 'baykuş',        sentence: 'The wise owl wakes up at night.',         sim: ['bird', 'cat', 'penguin', 'parrot', 'bat'] },
    apple:          { label: 'Apple',          emoji: '🍎', tr: 'elma',          sentence: 'I eat a crunchy red apple.',              sim: ['orange', 'strawberry', 'cherry', 'heart', 'tomato'] },
    banana:         { label: 'Banana',         emoji: '🍌', tr: 'muz',           sentence: 'Monkeys love sweet yellow bananas.',      sim: ['moon', 'boat', 'carrot', 'boomerang', 'smile'] },
    pizza:          { label: 'Pizza',          emoji: '🍕', tr: 'pizza',         sentence: 'We share a warm cheese pizza.',           sim: ['cake', 'cheese', 'pyramid', 'watermelon', 'cookie'] },
    cake:           { label: 'Cake',           emoji: '🎂', tr: 'pasta',         sentence: 'We eat cake at the birthday party.',      sim: ['cupcake', 'candle', 'hat', 'crown', 'house'] },
    ice_cream:      { label: 'Ice cream',      emoji: '🍦', tr: 'dondurma',      sentence: 'I love cold ice cream in summer.',        sim: ['cupcake', 'lollipop', 'tree', 'mushroom', 'carrot'] },
    carrot:         { label: 'Carrot',         emoji: '🥕', tr: 'havuç',         sentence: 'Rabbits love crunchy orange carrots.',    sim: ['ice_cream', 'banana', 'pencil', 'rocket', 'tree'] },
    book:           { label: 'Book',           emoji: '📖', tr: 'kitap',         sentence: 'I open my book and read a story.',        sim: ['door', 'window', 'map', 'backpack', 'television'] },
    pencil:         { label: 'Pencil',         emoji: '✏️', tr: 'kalem',         sentence: 'I draw a picture with my pencil.',        sim: ['ruler', 'crayon', 'carrot', 'rocket', 'candle'] },
    scissors:       { label: 'Scissors',       emoji: '✂️', tr: 'makas',         sentence: 'Cut the paper with the scissors.',        sim: ['glasses', 'bicycle', 'key', 'spoon', 'clock'] },
    backpack:       { label: 'Backpack',       emoji: '🎒', tr: 'sırt çantası',  sentence: 'I put my books in my backpack.',          sim: ['book', 'clock', 'lantern', 'house', 'door'] },
    clock:          { label: 'Clock',          emoji: '🕰️', tr: 'saat',          sentence: 'The clock on the wall shows nine.',       sim: ['compass', 'sun', 'pizza', 'bicycle', 'cookie'] },
    glasses:        { label: 'Glasses',        emoji: '👓', tr: 'gözlük',        sentence: 'Barnaby wears round brass glasses.',      sim: ['bicycle', 'scissors', 'binoculars', 'eyes', 'car'] },
    bicycle:        { label: 'Bicycle',        emoji: '🚲', tr: 'bisiklet',      sentence: 'I ride my bicycle in the park.',          sim: ['glasses', 'car', 'scooter', 'scissors', 'clock'] },
    pyramid:        { label: 'Pyramid',        emoji: '🔺', tr: 'piramit',       sentence: 'The golden pyramid stands in Egypt.',     sim: ['mountain', 'tent', 'pizza', 'house', 'castle'] },
    crown:          { label: 'Crown',          emoji: '👑', tr: 'taç',           sentence: 'The pharaoh wears a golden crown.',       sim: ['hat', 'cake', 'castle', 'mountain', 'star'] },
    camel:          { label: 'Camel',          emoji: '🐪', tr: 'deve',          sentence: 'The camel walks across the desert.',      sim: ['horse', 'giraffe', 'elephant', 'dog', 'mountain'] },
    sun:            { label: 'Sun',            emoji: '☀️', tr: 'güneş',         sentence: 'The bright yellow sun shines today.',     sim: ['star', 'flower', 'spider', 'clock', 'orange'] },
    snake:          { label: 'Snake',          emoji: '🐍', tr: 'yılan',         sentence: 'The long snake slides in the sand.',      sim: ['river', 'snail', 'rope', 'worm', 'rainbow'] },
    boat:           { label: 'Boat',           emoji: '⛵', tr: 'tekne',         sentence: 'The wooden boat sails on the Nile.',      sim: ['ship', 'banana', 'hat', 'fish', 'island'] },
    palm_tree:      { label: 'Palm tree',      emoji: '🌴', tr: 'palmiye',       sentence: 'A tall palm tree grows by the sea.',      sim: ['tree', 'flower', 'umbrella', 'mushroom', 'sun'] },
    key:            { label: 'Key',            emoji: '🔑', tr: 'anahtar',       sentence: 'This golden key opens the tiny door.',    sim: ['scissors', 'spoon', 'guitar', 'lollipop', 'anchor'] },
    shield:         { label: 'Shield',         emoji: '🛡️', tr: 'kalkan',        sentence: 'The brave knight holds a blue shield.',   sim: ['heart', 'door', 'kite', 'leaf', 'book'] },
    teacup:         { label: 'Teacup',         emoji: '☕', tr: 'çay fincanı',   sentence: 'The Hatter pours tea into a teacup.',     sim: ['bowl', 'hat', 'bucket', 'boat', 'cake'] },
    mushroom:       { label: 'Mushroom',       emoji: '🍄', tr: 'mantar',        sentence: 'A red mushroom grows in Wonderland.',     sim: ['umbrella', 'tree', 'ice_cream', 'lamp', 'hat'] },
    heart:          { label: 'Heart',          emoji: '❤️', tr: 'kalp',          sentence: 'The Queen has a ruby heart crown.',       sim: ['apple', 'strawberry', 'shield', 'balloon', 'leaf'] },
    castle:         { label: 'Castle',         emoji: '🏰', tr: 'kale / şato',   sentence: 'The big stone castle has tall towers.',   sim: ['house', 'crown', 'bridge', 'lighthouse', 'door'] },
    door:           { label: 'Door',           emoji: '🚪', tr: 'kapı',          sentence: 'Alice opens the small wooden door.',      sim: ['window', 'book', 'house', 'television', 'bed'] },
    flower:         { label: 'Flower',         emoji: '🌸', tr: 'çiçek',         sentence: 'A bright pink flower blooms today.',      sim: ['sun', 'tree', 'palm_tree', 'star', 'butterfly'] },
    hat:            { label: 'Hat',            emoji: '🎩', tr: 'şapka',         sentence: 'He wears a tall funny hat.',              sim: ['crown', 'mushroom', 'boat', 'cake', 'umbrella'] },
    lantern:        { label: 'Lantern',        emoji: '🏮', tr: 'fener',         sentence: 'Our warm lantern glows in the dark.',     sim: ['lighthouse', 'clock', 'backpack', 'candle', 'bell'] },
    ship:           { label: 'Ship',           emoji: '🚢', tr: 'gemi',          sentence: 'The treasure ship sails to the island.',  sim: ['boat', 'anchor', 'island', 'whale', 'car'] },
    anchor:         { label: 'Anchor',         emoji: '⚓', tr: 'çapa',          sentence: 'Drop the heavy anchor in the harbour.',   sim: ['key', 'umbrella', 'hook', 'cross', 'sword'] },
    island:         { label: 'Island',         emoji: '🏝️', tr: 'ada',           sentence: 'A palm tree grows on Lantern Island.',    sim: ['palm_tree', 'boat', 'mountain', 'cloud', 'hat'] },
    compass:        { label: 'Compass',        emoji: '🧭', tr: 'pusula',        sentence: 'The golden compass points north.',        sim: ['clock', 'sun', 'wheel', 'star', 'pizza'] },
    bridge:         { label: 'Bridge',         emoji: '🌉', tr: 'köprü',         sentence: 'Walk across the wooden bridge.',          sim: ['rainbow', 'castle', 'fence', 'ladder', 'table'] },
    lighthouse:     { label: 'Lighthouse',     emoji: '🗼', tr: 'deniz feneri',  sentence: 'The tall lighthouse guides the ships.',   sim: ['castle', 'candle', 'rocket', 'lantern', 'tree'] },
    star:           { label: 'Star',           emoji: '⭐', tr: 'yıldız',        sentence: 'A bright gold star shines in the sky.',   sim: ['sun', 'snowflake', 'flower', 'crown', 'kite'] },
    tree:           { label: 'Tree',           emoji: '🌳', tr: 'ağaç',          sentence: 'A green tree grows in our garden.',       sim: ['palm_tree', 'mushroom', 'flower', 'broccoli', 'cloud'] },
    treasure_chest: { label: 'Treasure chest', emoji: '🧰', tr: 'hazine sandığı',sentence: 'Open the wooden treasure chest!',         sim: ['book', 'house', 'backpack', 'cake', 'door'] },
    rainbow:        { label: 'Rainbow',        emoji: '🌈', tr: 'gökkuşağı',     sentence: 'A seven-colour rainbow fills the sky.',   sim: ['bridge', 'cloud', 'sun', 'umbrella', 'banana'] },
    cloud:          { label: 'Cloud',          emoji: '☁️', tr: 'bulut',         sentence: 'A fluffy white cloud floats above.',      sim: ['sheep', 'tree', 'island', 'hat', 'pillow'] },
    moon:           { label: 'Moon',           emoji: '🌙', tr: 'ay',            sentence: 'The silver crescent moon shines tonight.',sim: ['banana', 'boat', 'sun', 'star', 'rainbow'] },
    umbrella:       { label: 'Umbrella',       emoji: '☂️', tr: 'şemsiye',       sentence: 'Take your umbrella in the rain.',         sim: ['mushroom', 'palm_tree', 'anchor', 'hat', 'kite'] },
    rocket:         { label: 'Rocket',         emoji: '🚀', tr: 'roket',         sentence: 'The silver rocket flies to the moon.',    sim: ['pencil', 'airplane', 'lighthouse', 'carrot', 'candle'] },
    car:            { label: 'Car',            emoji: '🚗', tr: 'araba',         sentence: 'The red car drives down the street.',     sim: ['bus', 'bicycle', 'boat', 'glasses', 'shoe'] },
    house:          { label: 'House',          emoji: '🏠', tr: 'ev',            sentence: 'My family lives in a warm house.',        sim: ['castle', 'tent', 'door', 'pyramid', 'arrow'] },
    hand:           { label: 'Hand',           emoji: '✋', tr: 'el',            sentence: 'Raise your hand to speak in English.',    sim: ['tree', 'star', 'flower', 'fork', 'crab'] },
    board:          { label: 'Board',          emoji: '📋', tr: 'tahta',         sentence: 'Look at the smart board together.',       sim: ['television', 'book', 'window', 'door', 'table'] },
    circle:         { label: 'Circle',         emoji: '⭕', tr: 'daire',         sentence: 'Draw a big round circle on the board.',   sim: ['sun', 'clock', 'cookie', 'moon', 'wheel'] },
    chair:          { label: 'Chair',          emoji: '🪑', tr: 'sandalye',      sentence: 'Sit down quietly on your chair.',         sim: ['table', 'bed', 'ladder', 'door', 'house'] },
    table:          { label: 'Table',          emoji: '🪵', tr: 'masa',          sentence: 'Put your notebook on the table.',         sim: ['chair', 'bed', 'bridge', 'door', 'television'] },
    window:         { label: 'Window',         emoji: '🪟', tr: 'pencere',       sentence: 'Sunlight shines through the window.',     sim: ['door', 'book', 'television', 'house', 'board'] },
    dragon:         { label: 'Dragon',         emoji: '🐉', tr: 'ejderha',       sentence: 'The friendly green dragon can fly.',      sim: ['snake', 'bird', 'lion', 'camel', 'butterfly'] },
    fox:            { label: 'Fox',            emoji: '🦊', tr: 'tilki',         sentence: 'The clever orange fox holds a lantern.',  sim: ['cat', 'dog', 'rabbit', 'wolf', 'lion'] },
    bell:           { label: 'Bell',           emoji: '🔔', tr: 'zil',           sentence: 'The golden school bell rings at nine.',   sim: ['hat', 'lantern', 'mushroom', 'umbrella', 'cupcake'] }
  };

  /* Extra background distractor nouns for the blind 100+ option Decisions pool */
  const EXTRA_DISTRACTORS = [
    'airplane', 'ant', 'balloon', 'bed', 'bell', 'binoculars', 'bowl', 'broom', 'bucket', 'bus',
    'candle', 'chair', 'cheese', 'cherry', 'cookie', 'crayon', 'crab', 'cupcake', 'dolphin', 'duck',
    'drum', 'eye', 'fence', 'fork', 'giraffe', 'guitar', 'hammer', 'hand', 'helicopter', 'horse',
    'jellyfish', 'kangaroo', 'kite', 'ladder', 'ladybug', 'lamp', 'leaf', 'lemon', 'lollipop', 'map',
    'microphone', 'monkey', 'mountain', 'mouse', 'orange', 'parrot', 'pear', 'penguin', 'piano', 'pillow',
    'pineapple', 'pumpkin', 'rain', 'river', 'robot', 'rope', 'ruler', 'scooter', 'shark', 'sheep',
    'shoe', 'skateboard', 'smile', 'snowman', 'snowflake', 'sock', 'spoon', 'squirrel', 'starfish', 'strawberry',
    'table', 'television', 'tent', 'tiger', 'tomato', ' toothbrush', 'train', 'truck', 'violin', 'watermelon',
    'whale', 'wheel', 'window', 'wolf', 'worm'
  ].map((s) => s.trim().replace(/\s+/g, '_'));

  const DECKS = [
    { id: 'lesson',     icon: '📚', name: "Today's Lesson",  sub: 'From Lesson Words', words: [] },
    { id: 'animals',    icon: '🐾', name: 'Animals & Pets',  sub: 'Grade 3 & 4 A1',    words: ['cat', 'dog', 'fish', 'bird', 'rabbit', 'butterfly', 'spider', 'octopus', 'turtle', 'lion', 'elephant', 'bee', 'frog', 'snail', 'owl'] },
    { id: 'schoolfood', icon: '🍎', name: 'Food & School',   sub: 'Everyday Words',    words: ['apple', 'banana', 'pizza', 'cake', 'ice_cream', 'carrot', 'book', 'pencil', 'scissors', 'backpack', 'clock', 'glasses', 'bicycle', 'house', 'car'] },
    { id: 'egypt',      icon: '🏺', name: 'Ancient Egypt',   sub: 'Grade 3 World',     words: ['pyramid', 'crown', 'camel', 'sun', 'snake', 'boat', 'palm_tree', 'key', 'shield', 'cat', 'star', 'lantern'] },
    { id: 'wonderland', icon: '🎩', name: 'Wonderland',      sub: 'Grade 4 World',     words: ['crown', 'rabbit', 'teacup', 'key', 'clock', 'mushroom', 'heart', 'castle', 'door', 'flower', 'hat', 'butterfly'] },
    { id: 'lantern',    icon: '🏮', name: 'Lantern Island',  sub: 'Island Treasures',  words: ['lantern', 'ship', 'anchor', 'island', 'compass', 'bridge', 'lighthouse', 'star', 'fish', 'tree', 'treasure_chest', 'rainbow'] }
  ];

  /* Non-drawable grammar/sight/verb tokens skipped or unwrapped when pulling from Lesson Words */
  const NON_DRAWABLE = new Set([
    'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'do', 'does', 'did', 'can', 'cannot', 'have', 'has',
    'what', 'where', 'who', 'when', 'why', 'how', 'which', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her',
    'our', 'their', 'in', 'on', 'under', 'next', 'between', 'behind', 'from', 'with', 'because', 'and', 'but', 'or',
    'yes', 'no', 'not', 'very', 'good', 'bad', 'big', 'small', 'fast', 'slow', 'like', 'love', 'want', 'go', 'went',
    'open', 'close', 'raise', 'stand', 'sit', 'up', 'down', 'look', 'at', 'take', 'write', 'name', 'draw', 'listen',
    'repeat', 'point', 'to', 'quiet', 'please', 'thank', 'you', 'hello', 'goodbye', 'read', 'say', 'speak', 'spell'
  ]);

  /* Turn raw lesson words or imperative phrases ("open your book") into clean drawable nouns ("book") */
  function extractDrawableWords(rawList, allowArbitraryCustom) {
    const out = [];
    const seen = new Set();
    (rawList || []).forEach((item) => {
      const cleanStr = String(item || '').trim();
      if (!cleanStr) return;
      const directId = slugId(cleanStr);
      if (WORD_BANK[directId] || EXTRA_DISTRACTORS.includes(directId)) {
        if (!seen.has(directId)) { seen.add(directId); out.push(directId); }
        return;
      }
      // Check tokens inside multi-word lesson instructions (e.g. "open your book" -> "book")
      const tokens = cleanStr.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      let matchedToken = false;
      for (let i = 0; i < tokens.length; i++) {
        const tok = tokens[i];
        const sing = tok.endsWith('es') && WORD_BANK[tok.slice(0, -2)] ? tok.slice(0, -2)
          : (tok.endsWith('s') && WORD_BANK[tok.slice(0, -1)] ? tok.slice(0, -1) : tok);
        if (WORD_BANK[sing] || EXTRA_DISTRACTORS.includes(sing)) {
          if (!seen.has(sing)) { seen.add(sing); out.push(sing); }
          matchedToken = true;
        }
      }
      if (matchedToken) return;
      // Single concrete word not in NON_DRAWABLE (or explicit custom teacher word)
      if (tokens.length === 1 && tokens[0].length >= 2 && !NON_DRAWABLE.has(tokens[0])) {
        if (!seen.has(tokens[0])) { seen.add(tokens[0]); out.push(tokens[0]); }
      } else if (allowArbitraryCustom && tokens.length >= 2) {
        const rest = tokens.filter((t) => !NON_DRAWABLE.has(t));
        if (rest.length === 1 && !seen.has(rest[0])) {
          seen.add(rest[0]); out.push(rest[0]);
        } else if (rest.length > 1 && !seen.has(directId)) {
          seen.add(directId); out.push(cleanStr);
        }
      }
    });
    return out;
  }

  function isGeminiKey(k) {
    return /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(String(k || '').trim());
  }
  function getStoredPin() {
    try { return (root.localStorage.getItem(PIN_STORAGE_KEY) || '').trim(); } catch (e) { return ''; }
  }
  function hasAnyLiveAI() {
    const p = getStoredPin();
    if (isGeminiKey(p)) return true;
    if (AI && AI.mode === 'supabase' && p && p.length >= 4) return true;
    return false;
  }

  function slugId(raw) {
    return String(raw || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  }
  function humanLabel(idOrWord) {
    const s = String(idOrWord || '').replace(/_/g, ' ').trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Mystery';
  }
  function fallbackSentenceFor(wordStr) {
    const clean = humanLabel(wordStr).toLowerCase();
    if (!clean) return 'I can draw it!';
    if (/\s/.test(clean) && !/(tree|cream|chest)$/.test(clean)) {
      return `Look at my ${clean}!`;
    }
    if (/s$/.test(clean) && !/(glass|compass|octopus|bus|dress)$/.test(clean)) {
      return `They are ${clean}!`;
    }
    const art = /^[aeiou]/i.test(clean) ? 'an' : 'a';
    return `It is ${art} ${clean}!`;
  }

  function wordEntry(rawWord) {
    const id = slugId(rawWord);
    if (WORD_BANK[id]) return Object.assign({ id }, WORD_BANK[id]);
    const lex = AI && AI.lookup ? AI.lookup(rawWord) : null;
    const lbl = (lex && lex.word) ? humanLabel(lex.word) : humanLabel(rawWord);
    return {
      id: id || 'mystery',
      label: lbl,
      emoji: (lex && lex.emoji) || '🎨',
      tr: (lex && lex.turkish) || '',
      sentence: (lex && lex.sentence) || fallbackSentenceFor(lbl),
      sim: ['cat', 'sun', 'house', 'star', 'flower']
    };
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ------------------------------------------------------------------
     1. VELOCITY-TAPERED QUADRATIC SPLINE BRUSH & SNAPSHOT ENGINE
     ------------------------------------------------------------------ */
  function clamp01(v) { return !Number.isFinite(v) ? 0 : (v < 0 ? 0 : (v > 1 ? 1 : v)); }

  function velocityWidth(speedPxPerMs) {
    const minW = 4.4, maxW = 8.4;
    const n = clamp01(speedPxPerMs / 2.2);
    return maxW - (maxW - minW) * n;
  }

  function totalInkLengthPx(strokes, w, h) {
    let total = 0;
    for (let s = 0; s < strokes.length; s++) {
      const pts = strokes[s].points;
      if (!pts || !pts.length) continue;
      if (pts.length === 1) { total += 6; continue; }
      for (let i = 1; i < pts.length; i++) {
        total += Math.hypot((pts[i].x - pts[i - 1].x) * w, (pts[i].y - pts[i - 1].y) * h);
      }
    }
    return total;
  }

  function paintStrokes(ctx, strokes, drawW, drawH, widthMult, forceColor) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let s = 0; s < strokes.length; s++) {
      const st = strokes[s];
      const pts = st.points;
      if (!pts || !pts.length) continue;
      const col = forceColor || st.color || INK_HEX;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;

      if (pts.length === 1) {
        const p = pts[0];
        const r = Math.max(2.2, p.w * 0.54 * widthMult);
        ctx.beginPath();
        ctx.arc(p.x * drawW, p.y * drawH, r, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      if (pts.length === 2) {
        const p0 = pts[0], p1 = pts[1];
        ctx.lineWidth = (p0.w + p1.w) * 0.5 * widthMult;
        ctx.beginPath();
        ctx.moveTo(p0.x * drawW, p0.y * drawH);
        ctx.lineTo(p1.x * drawW, p1.y * drawH);
        ctx.stroke();
        continue;
      }

      const first = pts[0], second = pts[1];
      ctx.lineWidth = first.w * widthMult;
      ctx.beginPath();
      ctx.moveTo(first.x * drawW, first.y * drawH);
      ctx.lineTo((first.x + second.x) * 0.5 * drawW, (first.y + second.y) * 0.5 * drawH);
      ctx.stroke();

      for (let i = 1; i < pts.length - 1; i++) {
        const prev = pts[i - 1], curr = pts[i], next = pts[i + 1];
        ctx.lineWidth = curr.w * widthMult;
        ctx.beginPath();
        ctx.moveTo((prev.x + curr.x) * 0.5 * drawW, (prev.y + curr.y) * 0.5 * drawH);
        ctx.quadraticCurveTo(
          curr.x * drawW,
          curr.y * drawH,
          (curr.x + next.x) * 0.5 * drawW,
          (curr.y + next.y) * 0.5 * drawH
        );
        ctx.stroke();
      }

      const penult = pts[pts.length - 2], last = pts[pts.length - 1];
      ctx.lineWidth = last.w * widthMult;
      ctx.beginPath();
      ctx.moveTo((penult.x + last.x) * 0.5 * drawW, (penult.y + last.y) * 0.5 * drawH);
      ctx.lineTo(last.x * drawW, last.y * drawH);
      ctx.stroke();
    }
  }

  function renderSnapshotDataUrl(strokes, srcW, srcH, dstW, dstH, padPx, boost, bgHex, forceColor) {
    const c = document.createElement('canvas');
    c.width = dstW; c.height = dstH;
    const g = c.getContext('2d');
    if (!g) return '';
    g.fillStyle = bgHex || '#FFFFFF';
    g.fillRect(0, 0, dstW, dstH);
    if (strokes.length && srcW > 0 && srcH > 0) {
      const aw = Math.max(40, dstW - padPx * 2);
      const ah = Math.max(40, dstH - padPx * 2);
      const fit = Math.min(aw / srcW, ah / srcH);
      const fw = srcW * fit, fh = srcH * fit;
      g.save();
      g.translate((dstW - fw) * 0.5, (dstH - fh) * 0.5);
      paintStrokes(g, strokes, fw, fh, Math.max(0.8, fit * boost), forceColor);
      g.restore();
    }
    return c.toDataURL('image/png');
  }

  /* ------------------------------------------------------------------
     2. FAST, RESILIENT LIVE AI JUDGE (Gemini 3.5/3.6 Flash Vision -> Edge)
     ------------------------------------------------------------------ */
  let cachedFlashModel = '';
  const deadFlashModels = new Set();
  const noThinkingModels = new Set();

  function fetchWithTimeout(url, options, timeoutMs) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = 0;
    if (ctrl) {
      timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 12000);
    }
    const opts = ctrl ? Object.assign({}, options, { signal: ctrl.signal }) : options;
    return fetch(url, opts).finally(() => { if (timer) clearTimeout(timer); });
  }

  function extractJsonObject(rawText) {
    const cleaned = String(rawText || '').trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/, '')
      .trim();
    try { return JSON.parse(cleaned); } catch (e) { /* try substring */ }
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Malformed JSON response');
  }

  function normalizeGuessKey(rawKey, optionSet, targetId) {
    const k = slugId(rawKey);
    if (!k) return '';
    if (k === targetId || optionSet.has(k)) return k;
    if (k.endsWith('es') && optionSet.has(k.slice(0, -2))) return k.slice(0, -2);
    if (k.endsWith('s') && optionSet.has(k.slice(0, -1))) return k.slice(0, -1);
    if (k.includes(targetId) || (targetId.length >= 4 && targetId.includes(k))) return targetId;
    return k;
  }

  function buildBlindPool(targetWord) {
    const set = new Set([targetWord.id]);
    (targetWord.sim || []).forEach((s) => set.add(slugId(s)));
    const bankIds = shuffle(Object.keys(WORD_BANK).concat(EXTRA_DISTRACTORS));
    for (let i = 0; i < bankIds.length && set.size < 96; i++) {
      if (bankIds[i]) set.add(bankIds[i]);
    }
    return Array.from(set).sort();
  }

  function orderedFlashModels() {
    const list = [];
    if (cachedFlashModel && !deadFlashModels.has(cachedFlashModel)) list.push(cachedFlashModel);
    FLASH_MODELS.forEach((m) => {
      if (!deadFlashModels.has(m) && !list.includes(m)) list.push(m);
    });
    return list.length ? list : FLASH_MODELS.slice();
  }

  async function callFlashVisionOnce(apiKey, model, base64Png, prompt, useThinking) {
    const genCfg = { responseMimeType: 'application/json' };
    if (useThinking && /^gemini-3\./i.test(model) && !noThinkingModels.has(model)) {
      genCfg.thinkingConfig = { thinkingLevel: 'MINIMAL' };
    }
    const r = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { inlineData: { mimeType: 'image/png', data: base64Png } },
              { text: prompt }
            ]
          }],
          generationConfig: genCfg
        })
      },
      12000
    );
    return r;
  }

  async function evaluateViaGeminiFlash(apiKey, base64Png, optionIds, targetWord, winThreshold) {
    // Compact shuffled blind candidate list of 36 nouns (never naming which one is target!)
    const subset = new Set([targetWord.id]);
    (targetWord.sim || []).forEach((s) => subset.add(slugId(s)));
    const shuf = shuffle(optionIds);
    for (let i = 0; i < shuf.length && subset.size < 36; i++) subset.add(shuf[i]);
    const blindList = Array.from(subset).sort();
    const optionSet = new Set(blindList);

    const prompt =
      'You judge a child\'s 30-second classroom quick-draw line sketch on a white board. ' +
      'Allowed labels: ' + blindList.join(', ') + ', unfinished_lines, random_scribble. ' +
      'Return ONLY valid JSON {"guesses":[{"id":"exact_label_from_list","prob":0.55}],"writtenWords":false} ' +
      'with your top 4 guesses as decimals 0.0 to 1.0 summing to <= 1.0. ' +
      'Set writtenWords=true ONLY if the child wrote readable alphabet letters or words spelling the object instead of drawing. ' +
      'Be encouraging to simple kid drawings (stick shapes, circles, triangles count once recognizable).';

    const models = orderedFlashModels();
    let lastErr = null;
    for (let m = 0; m < models.length; m++) {
      const model = models[m];
      try {
        let r = await callFlashVisionOnce(apiKey, model, base64Png, prompt, true);
        // If this model rejected thinkingConfig with 400, retry once without thinkingConfig
        if (r.status === 400 && !noThinkingModels.has(model)) {
          noThinkingModels.add(model);
          r = await callFlashVisionOnce(apiKey, model, base64Png, prompt, false);
        }
        if (!r.ok) {
          const err = new Error('Flash HTTP ' + r.status);
          err.status = r.status;
          lastErr = err;
          if (r.status === 401 || r.status === 403) {
            err.code = 'BAD_KEY';
            throw err;
          }
          if (r.status === 404) {
            deadFlashModels.add(model);
            if (cachedFlashModel === model) cachedFlashModel = '';
            continue;
          }
          if (r.status === 429) {
            err.code = 'RATE_LIMIT';
            continue;
          }
          if (r.status === 400 || r.status === 500 || r.status === 503) continue;
          throw err;
        }
        const j = await r.json();
        const parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
        const raw = parts.filter((p) => p && typeof p.text === 'string' && !p.thought).map((p) => p.text).join('').trim();
        const parsed = extractJsonObject(raw);
        const probs = {};
        (parsed.guesses || []).forEach((g) => {
          if (!g || !g.id) return;
          const k = normalizeGuessKey(g.id, optionSet, targetWord.id);
          let p = Number(g.prob);
          if (!Number.isFinite(p)) p = 0;
          if (p > 1 && p <= 100) p = p / 100;
          if (k) probs[k] = Math.max(probs[k] || 0, clamp01(p));
        });
        cachedFlashModel = model;
        return scoreProbabilities(probs, !!parsed.writtenWords, optionIds, targetWord, winThreshold, model);
      } catch (e) {
        lastErr = e;
        if (e && e.code === 'BAD_KEY') throw e;
      }
    }
    throw lastErr || new Error('Gemini vision unavailable');
  }

  async function evaluateViaSmartBoardEdge(base64Png, optionIds, targetWord, winThreshold) {
    // Uses the existing Smart Board AI.call('neat') Edge Function when a verified Supabase PIN is active
    const res = await AI.call('neat', { image: base64Png, hintWords: [] }, 10000);
    if (!res || res.busy) throw new Error('Edge AI busy');
    const isCheat = res.kind === 'text' && String(res.read || '').replace(/[^a-zA-Z]/g, '').length >= 2;
    const rawGuess = slugId(res.drawingGuess || res.corrected || res.read || '');
    const probs = {};
    if (rawGuess) {
      const hitTarget = rawGuess === targetWord.id || rawGuess.includes(targetWord.id) || targetWord.id.includes(rawGuess);
      probs[hitTarget ? targetWord.id : rawGuess] = hitTarget ? 0.82 : 0.58;
    }
    (res.alternatives || []).slice(0, 2).forEach((alt, idx) => {
      const aid = slugId(alt);
      if (aid && !probs[aid]) probs[aid] = 0.22 - idx * 0.08;
    });
    return scoreProbabilities(probs, isCheat, optionIds, targetWord, winThreshold, 'edge');
  }

  function scoreProbabilities(probs, isCheat, optionIds, targetWord, winThreshold, engine) {
    const allKeys = optionIds.slice();
    Object.keys(probs).forEach((k) => {
      if (k !== 'unfinished_lines' && k !== 'random_scribble' && !allKeys.includes(k)) allKeys.push(k);
    });
    const entries = allKeys.map((id) => [id, clamp01(probs[id] || 0)]).sort((a, b) => b[1] - a[1]);
    const topHunches = entries.slice(0, 3).map(([id, prob]) => ({
      id,
      label: (WORD_BANK[id] && WORD_BANK[id].label) || humanLabel(id),
      emoji: (WORD_BANK[id] && WORD_BANK[id].emoji) || '✏️',
      probability: prob,
      isTarget: id === targetWord.id
    }));
    const targetProb = clamp01(probs[targetWord.id] || 0);
    const topNonNoise = entries[0] ? entries[0][0] : '';
    const unfinProb = clamp01((probs.unfinished_lines || 0) + (probs.random_scribble || 0));
    const isSolved = !isCheat && targetProb >= winThreshold && (topNonNoise === targetWord.id || targetProb >= winThreshold + 0.12);
    return {
      topHunches,
      targetProbability: targetProb,
      winThreshold,
      unfinishedProbability: unfinProb,
      isWrittenWordsCheat: isCheat,
      isSolved,
      engine
    };
  }

  async function evaluateLiveSketch(base64Png, optionIds, targetWord, winThreshold) {
    const pin = getStoredPin();
    if (isGeminiKey(pin)) {
      return evaluateViaGeminiFlash(pin, base64Png, optionIds, targetWord, winThreshold);
    }
    if (AI && AI.mode === 'supabase' && pin && pin.length >= 4) {
      return evaluateViaSmartBoardEdge(base64Png, optionIds, targetWord, winThreshold);
    }
    const noKeyErr = new Error('NO_KEY');
    noKeyErr.code = 'NO_KEY';
    throw noKeyErr;
  }

  /* ------------------------------------------------------------------
     3. GAME STATE & FULL-SCREEN OVERLAY CONTROLLER
     ------------------------------------------------------------------ */
  let rootEl = null;
  const G = {
    open: false,
    screen: 'lobby',        // 'lobby' | 'stage' | 'podium'
    judgeMode: 'ai',        // 'ai' | 'class'
    deckId: 'animals',
    customWords: [],
    lessonWordsCache: [],
    lessonTitle: '',
    teamMode: 'teams',      // 'teams' | 'solo'
    roundsPerTeam: 1,       // 1 => 4 rounds, 2 => 8 rounds (solo = 5 rounds)
    tierId: 'medium',
    inkColor: INK_HEX,

    deck: [],
    roundIdx: 0,
    phase: 'playing',       // 'playing' | 'won' | 'timeout' | 'skipped'
    teamScores: [0, 0, 0, 0],
    records: [],

    strokes: [],
    activeStroke: null,
    activePointerId: null,
    canvasW: 680,
    canvasH: 440,

    timerStarted: false,
    roundStartPerf: null,
    pausedElapsedMs: 0,
    remainingSec: 30,
    rafId: 0,
    advanceTimer: 0,

    optionIds: [],
    roundToken: 1,
    inFlight: false,
    pendingSnap: null,
    lastLiveEvalPerf: 0,
    lastApiStartPerf: 0,
    lastSnapInkPx: 0,
    rateLimitUntil: 0,
    retryTimer: 0,
    liveEval: null,
    bestGuess: null,
    isReading: false,
    latencyMs: null,
    apiNotice: '',
    peeking: false
  };
  let canvasResizeObs = null;
  let winEndStrokeHandler = null;

  function activeTeamIdx() {
    return G.teamMode === 'teams' ? (G.roundIdx % TEAMS.length) : -1;
  }

  async function refreshLessonWords() {
    try {
      const L = root.SmartLessons;
      if (!L || !L.current) return;
      const cur = await L.current();
      const raw = (cur && Array.isArray(cur.words)) ? cur.words : [];
      const clean = extractDrawableWords(raw, false);
      G.lessonWordsCache = clean;
      G.lessonTitle = (cur && cur.title) || "Today's Lesson";
      DECKS[0].words = clean;
      DECKS[0].sub = clean.length >= 4 ? `${clean.length} drawable nouns` : (clean.length ? `${clean.length} nouns + Starter A1` : 'Starter Classroom Nouns');
    } catch (e) { /* keep fallback */ }
  }

  function activeDeckWordIds() {
    if (G.deckId === 'custom' && G.customWords.length) {
      return G.customWords.slice();
    }
    const d = DECKS.find((x) => x.id === G.deckId) || DECKS[1];
    if (d.id === 'lesson') {
      const base = (d.words || []).slice();
      const pad = ['book', 'pencil', 'backpack', 'clock', 'chair', 'table', 'board', 'scissors'];
      for (let i = 0; i < pad.length && base.length < 8; i++) {
        if (!base.includes(pad[i])) base.push(pad[i]);
      }
      return base;
    }
    return (d.words && d.words.length >= 4) ? d.words.slice() : DECKS[1].words.slice();
  }

  function buildRoundDeck() {
    const totalRounds = G.teamMode === 'teams' ? (TEAMS.length * G.roundsPerTeam) : 5;
    const poolIds = activeDeckWordIds();
    const entries = shuffle(poolIds).map(wordEntry);
    const out = [];
    while (out.length < totalRounds) {
      for (let i = 0; i < entries.length && out.length < totalRounds; i++) {
        out.push(entries[i]);
      }
    }
    return out;
  }

  function ensureOverlay() {
    if (rootEl) return rootEl;
    rootEl = document.createElement('div');
    rootEl.id = 'ssOverlay';
    rootEl.className = 'ss-overlay hidden';
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-label', 'Speed Sketch Classroom Studio');
    document.body.appendChild(rootEl);
    return rootEl;
  }

  function openStudio(argString) {
    ensureOverlay();
    const rawItems = String(argString || '')
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    G.customWords = rawItems.length ? extractDrawableWords(rawItems, true) : [];

    // Default to AI Robot Judge if a key/PIN is present, otherwise Class Guess
    G.judgeMode = hasAnyLiveAI() ? 'ai' : 'class';
    if (G.customWords.length) {
      G.deckId = 'custom';
      G._pickedDeckOnce = true;
    }
    G.open = true;
    G.screen = 'lobby';
    rootEl.classList.remove('hidden');
    AU.pop();
    refreshLessonWords().then(() => {
      if (G.open && G.screen === 'lobby') {
        if (!G.customWords.length && G.lessonWordsCache.length >= 4 && G.deckId === 'animals' && !G._pickedDeckOnce) {
          G.deckId = 'lesson';
        }
        render();
      }
    });
    render();
  }

  function closeStudio() {
    stopLoops();
    G.open = false;
    if (rootEl) rootEl.classList.add('hidden');
    AU.pop();
  }

  function stopLoops() {
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
    if (G.advanceTimer) { clearTimeout(G.advanceTimer); G.advanceTimer = 0; }
    if (G.retryTimer) { clearTimeout(G.retryTimer); G.retryTimer = 0; }
    if (canvasResizeObs) { try { canvasResizeObs.disconnect(); } catch (e) {} canvasResizeObs = null; }
    if (winEndStrokeHandler) {
      root.removeEventListener('pointerup', winEndStrokeHandler);
      root.removeEventListener('pointercancel', winEndStrokeHandler);
      winEndStrokeHandler = null;
    }
    G.roundToken += 1;
    G.pendingSnap = null;
    G.inFlight = false;
    G.isReading = false;
    G.peeking = false;
  }

  /* ------------------------------------------------------------------
     4. ROUND LIFECYCLE, TIMER & LIVE AI QUEUE
     ------------------------------------------------------------------ */
  function startRun() {
    AU.sparkle();
    G.deck = buildRoundDeck();
    G.roundIdx = 0;
    G.teamScores = [0, 0, 0, 0];
    G.records = [];
    G.screen = 'stage';
    setupRound(0);
  }

  function setupRound(idx) {
    stopLoops();
    const spec = TIERS[G.tierId] || TIERS.medium;
    G.roundIdx = idx;
    G.phase = 'playing';
    G.strokes = [];
    G.activeStroke = null;
    G.activePointerId = null;
    G.timerStarted = false;
    G.roundStartPerf = null;
    G.pausedElapsedMs = 0;
    G.remainingSec = spec.durationSec;
    G.liveEval = null;
    G.bestGuess = null;
    G.latencyMs = null;
    G.apiNotice = '';
    G.lastSnapInkPx = 0;
    G.lastApiStartPerf = 0;
    G.peeking = false;
    G.inkColor = INK_HEX;
    const word = G.deck[G.roundIdx] || wordEntry('cat');
    G.optionIds = buildBlindPool(word);
    render();
    requestAnimationFrame(() => {
      bindAndPaintCanvas();
      if (G.judgeMode === 'ai' && SB.opts && SB.opts.speak) {
        AU.speak('Draw ' + word.label, { rate: 0.9 });
      }
    });
  }

  function elapsedSecNow() {
    const spec = TIERS[G.tierId] || TIERS.medium;
    const live = G.roundStartPerf != null ? (performance.now() - G.roundStartPerf) : 0;
    return Math.min(spec.durationSec, Math.max(0, (G.pausedElapsedMs + live) / 1000));
  }

  function startClockIfNeeded() {
    if (G.timerStarted || G.phase !== 'playing') return;
    G.timerStarted = true;
    G.roundStartPerf = performance.now();
    G.lastLiveEvalPerf = G.roundStartPerf;
    let lastWholeSec = Math.ceil(G.remainingSec);

    const tick = () => {
      if (!G.open || G.screen !== 'stage' || G.phase !== 'playing') return;
      const spec = TIERS[G.tierId] || TIERS.medium;
      const rem = Math.max(0, spec.durationSec - elapsedSecNow());
      G.remainingSec = rem;
      const clockEl = rootEl && rootEl.querySelector('#ssClockVal');
      const barEl = rootEl && rootEl.querySelector('#ssTimeFill');
      if (clockEl) {
        clockEl.textContent = rem.toFixed(1) + 's';
        clockEl.parentElement.classList.toggle('is-urgent', rem <= 7);
      }
      if (barEl) {
        barEl.style.transform = `scaleX(${clamp01(rem / spec.durationSec).toFixed(4)})`;
      }
      const whole = Math.ceil(rem);
      if (whole !== lastWholeSec && whole <= 5 && whole >= 1) {
        lastWholeSec = whole;
        AU.tick();
      }
      if (rem <= 0) {
        finishRound('timeout');
        return;
      }
      G.rafId = requestAnimationFrame(tick);
    };
    G.rafId = requestAnimationFrame(tick);
  }

  function captureThumbUrl() {
    const all = G.activeStroke ? G.strokes.concat([G.activeStroke]) : G.strokes;
    return renderSnapshotDataUrl(all, G.canvasW, G.canvasH, THUMB_W, THUMB_H, 20, 1.12, PAPER_HEX, null);
  }

  function captureBlindBase64() {
    const all = G.activeStroke ? G.strokes.concat([G.activeStroke]) : G.strokes;
    const url = renderSnapshotDataUrl(all, G.canvasW, G.canvasH, SNAPSHOT_PX, SNAPSHOT_PX, 18, 1.32, '#FFFFFF', '#000000');
    const idx = url.indexOf(',');
    return idx >= 0 ? url.slice(idx + 1) : '';
  }

  function queueAiEvaluation(forceNow) {
    if (G.judgeMode !== 'ai' || G.phase !== 'playing') return;
    const all = G.activeStroke ? G.strokes.concat([G.activeStroke]) : G.strokes;
    const inkPx = totalInkLengthPx(all, G.canvasW, G.canvasH);
    if (inkPx < MIN_INK_PX) return;
    if (!forceNow && Math.abs(inkPx - G.lastSnapInkPx) < 18 && G.liveEval) return;
    const b64 = captureBlindBase64();
    if (!b64) return;
    G.lastSnapInkPx = inkPx;
    G.pendingSnap = { b64, token: G.roundToken, word: G.deck[G.roundIdx] || wordEntry('cat'), force: !!forceNow };
    pumpAiQueue();
  }

  async function pumpAiQueue() {
    if (G.inFlight || !G.pendingSnap) return;
    const now = performance.now();
    const waitRate = G.rateLimitUntil - now;
    const waitGap = G.pendingSnap.force ? 0 : (G.lastApiStartPerf + MIN_API_GAP_MS - now);
    const delayMs = Math.max(waitRate, waitGap);
    if (delayMs > 40) {
      if (!G.retryTimer) {
        G.retryTimer = setTimeout(() => {
          G.retryTimer = 0;
          pumpAiQueue();
        }, Math.min(3500, Math.ceil(delayMs)));
      }
      updateJudgePanelDom();
      return;
    }

    const job = G.pendingSnap;
    G.pendingSnap = null;
    if (job.token !== G.roundToken || G.phase !== 'playing') return;

    G.inFlight = true;
    G.isReading = true;
    G.lastApiStartPerf = performance.now();
    updateJudgePanelDom();
    const t0 = performance.now();
    const spec = TIERS[G.tierId] || TIERS.medium;

    try {
      const ev = await evaluateLiveSketch(job.b64, G.optionIds, job.word, spec.winThreshold);
      if (job.token !== G.roundToken || G.phase !== 'playing') return;
      G.latencyMs = Math.round(performance.now() - t0);
      G.apiNotice = '';
      G.rateLimitUntil = 0;
      const wasCheat = !!(G.liveEval && G.liveEval.isWrittenWordsCheat);
      G.liveEval = ev;

      if (ev.isWrittenWordsCheat && !wasCheat) {
        AU.softFail();
      }
      const lead = ev.topHunches[0];
      if (!ev.isWrittenWordsCheat && lead && lead.probability > ((G.bestGuess && G.bestGuess.probability) || 0)) {
        G.bestGuess = lead;
      }
      updateJudgePanelDom();

      if (ev.isSolved) {
        finishRound('won', { by: 'AI Robot', prob: ev.targetProbability });
      }
    } catch (err) {
      if (job.token !== G.roundToken || G.phase !== 'playing') return;
      if (err && err.code === 'NO_KEY') {
        G.apiNotice = 'NO_KEY';
      } else if (err && err.code === 'BAD_KEY') {
        G.apiNotice = '🔑 Gemini key was refused (401/403) — check your key in ⚙️ Lobby or switch to Class Guess!';
      } else if (err && (err.code === 'RATE_LIMIT' || err.status === 429)) {
        G.rateLimitUntil = performance.now() + 3000;
        G.apiNotice = '⏳ Robot cooling down (3s) — keep drawing or tap "🔍 Guess"!';
      } else {
        G.apiNotice = '⏳ Robot took a breath — keep drawing or tap "🔍 Guess"!';
      }
      updateJudgePanelDom();
    } finally {
      G.inFlight = false;
      if (G.pendingSnap && G.pendingSnap.token === G.roundToken && G.phase === 'playing') {
        pumpAiQueue();
      } else {
        G.isReading = false;
        updateJudgePanelDom();
      }
    }
  }

  function finishRound(outcome, meta) {
    if (G.phase !== 'playing') return;
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
    G.roundToken += 1;
    G.pendingSnap = null;
    if (G.activeStroke && G.activeStroke.points.length) {
      G.strokes.push(G.activeStroke);
    }
    G.activeStroke = null;
    G.activePointerId = null;
    G.isReading = false;
    G.peeking = false;

    const spec = TIERS[G.tierId] || TIERS.medium;
    const elapsed = outcome === 'timeout' ? spec.durationSec : Math.max(0.2, elapsedSecNow());
    G.roundStartPerf = null;
    G.pausedElapsedMs = elapsed * 1000;
    G.remainingSec = Math.max(0, spec.durationSec - elapsed);
    G.phase = outcome;

    const word = G.deck[G.roundIdx];
    const artistTeam = activeTeamIdx();
    let guessTeam = (meta && typeof meta.guessTeam === 'number') ? meta.guessTeam : -1;

    if (outcome === 'won') {
      AU.correct();
      if (artistTeam >= 0) G.teamScores[artistTeam] += 10;
      if (guessTeam >= 0 && guessTeam !== artistTeam) G.teamScores[guessTeam] += 10;
      setTimeout(() => {
        if (G.open && SB.opts && SB.opts.speak) {
          AU.speak(`${word.label}! ${word.sentence}`, { rate: 0.88 });
        }
      }, 260);
    } else if (outcome === 'timeout') {
      AU.softFail();
      if (SB.opts && SB.opts.speak) AU.speak(`It was ${word.label}!`, { rate: 0.88 });
    } else {
      AU.pop();
    }

    const bestLabel = outcome === 'won'
      ? ((meta && meta.by) || word.label)
      : (G.bestGuess ? `${G.bestGuess.label} (${Math.round(G.bestGuess.probability * 100)}%)` : 'Good try!');

    G.records.push({
      roundNumber: G.roundIdx + 1,
      word,
      outcome,
      elapsedSec: elapsed,
      teamIdx: artistTeam,
      guessTeamIdx: guessTeam,
      prob: (meta && meta.prob) || (G.bestGuess && G.bestGuess.probability) || 0,
      badgeText: bestLabel,
      thumb: captureThumbUrl()
    });

    if (outcome === 'skipped') {
      nextRoundOrPodium();
      return;
    }

    render();
    requestAnimationFrame(() => bindAndPaintCanvas());
    G.advanceTimer = setTimeout(() => {
      nextRoundOrPodium();
    }, CELEBRATE_MS);
  }

  function nextRoundOrPodium() {
    if (G.advanceTimer) { clearTimeout(G.advanceTimer); G.advanceTimer = 0; }
    if (G.roundIdx + 1 >= G.deck.length) {
      stopLoops();
      G.screen = 'podium';
      AU.fanfare();
      render();
      return;
    }
    setupRound(G.roundIdx + 1);
  }

  /* Dedicated Smart Board card builder for pinned student drawings (zero "AI PICTURE" mislabelling!) */
  if (SB.BUILDERS) {
    SB.BUILDERS.sketch_card = function (body, o) {
      const d = o.data || {};
      body.className += ' card ss-board-card';
      body.innerHTML =
        `<div class="ss-bc-head" style="--tc:${esc(d.teamColor || '#4f9dff')};--ts:${esc(d.teamSoft || '#eef8ff')}">` +
          (d.teamImg ? `<img src="${esc(d.teamImg)}" alt="" draggable="false">` : `<span>🎨</span>`) +
          `<b>${esc(d.teamName ? d.teamName + ' Sketch' : 'Class Sketch')}</b>` +
          `<small>${esc(d.badge || '')}</small>` +
        `</div>` +
        `<div class="ss-bc-frame"><img alt="${esc(d.label || 'Sketch')}" draggable="false"></div>` +
        `<div class="ss-bc-foot">` +
          `<div class="ss-bc-txt"><b>${esc(d.emoji || '🎨')} ${esc(d.label || '')}</b><small>${esc(d.sentence || '')}</small></div>` +
          `<button type="button" class="ss-bc-say" title="Hear English sentence">🔊</button>` +
        `</div>`;
      body.querySelector('.ss-bc-frame img').src = d.src || '';
      const sayBtn = body.querySelector('.ss-bc-say');
      if (sayBtn) {
        sayBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        sayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          AU.speak(`${d.label || ''}. ${d.sentence || ''}`, { rate: 0.86 });
        });
      }
    };
  }

  function pinDrawingsToBoard() {
    const wonOrDrawn = G.records.filter((r) => r.thumb);
    if (!wonOrDrawn.length) { closeStudio(); return; }
    const sz = SB.size ? SB.size() : { W: 1920, H: 1080 };
    const startX = 96;
    const availW = Math.max(640, (sz.W || 1600) - startX - 40);
    const cols = Math.min(4, Math.max(2, Math.floor(availW / 304)), wonOrDrawn.length);
    const pitchX = Math.min(316, Math.floor(availW / cols));
    const pitchY = 288;
    wonOrDrawn.forEach((rec, idx) => {
      const col = idx % cols, row = Math.floor(idx / cols);
      const t = rec.teamIdx >= 0 ? TEAMS[rec.teamIdx] : null;
      SB.addObject('sketch_card', {
        src: rec.thumb,
        label: rec.word.label,
        emoji: rec.word.emoji,
        sentence: rec.word.sentence,
        badge: rec.outcome === 'won' ? `✓ ${rec.elapsedSec.toFixed(1)}s` : 'Sketch',
        teamName: t ? t.name : '',
        teamColor: t ? t.color : '#4f9dff',
        teamSoft: t ? t.soft : '#eef8ff',
        teamImg: t ? t.img : ''
      }, { x: startX + col * pitchX, y: 86 + row * pitchY });
    });
    AU.sparkle();
    toast(`📌 Pinned ${wonOrDrawn.length} student sketches onto the Smart Board!`);
    closeStudio();
  }

  function awardPlatformXP() {
    const wins = G.records.filter((r) => r.outcome === 'won').length;
    const xp = Math.max(5, wins * 5);
    try {
      if (root.parent && root.parent !== root) {
        root.parent.postMessage({ type: 'eaa:award-xp', xp, source: 'speed-sketch', reason: 'Speed Sketch English Studio' }, '*');
      }
      if (root.AdventureAcademy && typeof root.AdventureAcademy.awardXP === 'function') {
        root.AdventureAcademy.awardXP(xp, 'Speed Sketch Studio');
      }
    } catch (e) { /* safe standalone fallback */ }
    AU.fanfare();
    toast(`⭐ Celebrated +${xp} XP for great English sketching & speaking!`);
  }

  /* ------------------------------------------------------------------
     5. INTERACTIVE CANVAS BINDING
     ------------------------------------------------------------------ */
  function repaintStageCanvas() {
    const canvas = rootEl && rootEl.querySelector('#ssCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(200, Math.round(rect.width));
    const cssH = Math.max(180, Math.round(rect.height));
    G.canvasW = cssW;
    G.canvasH = cssH;

    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    const pw = Math.round(cssW * dpr), ph = Math.round(cssH * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAPER_HEX;
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle light-blue notebook guide dots for kids
    ctx.fillStyle = 'rgba(79, 157, 255, 0.14)';
    for (let gx = 36; gx < cssW - 20; gx += 44) {
      for (let gy = 36; gy < cssH - 20; gy += 44) {
        ctx.fillRect(gx, gy, 2, 2);
      }
    }

    const all = G.activeStroke ? G.strokes.concat([G.activeStroke]) : G.strokes;
    paintStrokes(ctx, all, cssW, cssH, 1, null);
  }

  function readPoint(canvas, e, prev) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width), h = Math.max(1, rect.height);
    const x = clamp01((e.clientX - rect.left) / w);
    const y = clamp01((e.clientY - rect.top) / h);
    const t = performance.now();
    if (!prev) return { x, y, t, w: 6.4 };
    const dist = Math.hypot((x - prev.x) * w, (y - prev.y) * h);
    const dt = Math.max(1, t - prev.t);
    const tw = velocityWidth(dist / dt);
    return { x, y, t, w: prev.w * 0.62 + tw * 0.38 };
  }

  function bindAndPaintCanvas() {
    const canvas = rootEl && rootEl.querySelector('#ssCanvas');
    if (!canvas) return;
    repaintStageCanvas();
    if (canvas._ssBound) return;
    canvas._ssBound = true;

    if (typeof ResizeObserver === 'function' && canvas.parentElement) {
      if (canvasResizeObs) { try { canvasResizeObs.disconnect(); } catch (e) {} }
      canvasResizeObs = new ResizeObserver(() => {
        if (G.open && G.screen === 'stage') repaintStageCanvas();
      });
      canvasResizeObs.observe(canvas.parentElement);
    }

    const commitActiveStroke = (triggerAi) => {
      const done = G.activeStroke;
      G.activeStroke = null;
      G.activePointerId = null;
      if (!done || !done.points.length || G.phase !== 'playing') return;
      G.strokes.push(done);
      repaintStageCanvas();
      syncCanvasToolButtons();
      if (triggerAi) {
        G.lastLiveEvalPerf = performance.now();
        queueAiEvaluation(false);
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (G.phase !== 'playing') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      // If a previous touch/palm left a dangling stroke, commit it cleanly so drawing NEVER freezes!
      if (G.activeStroke && G.activeStroke.points.length) {
        commitActiveStroke(false);
      }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      startClockIfNeeded();
      const pt = readPoint(canvas, e, null);
      G.activePointerId = e.pointerId;
      G.activeStroke = { color: G.inkColor, points: [pt] };
      const hint = rootEl.querySelector('#ssStartHint');
      if (hint) hint.classList.add('hidden');
      repaintStageCanvas();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (G.phase !== 'playing' || G.activePointerId !== e.pointerId || !G.activeStroke) return;
      const pts = G.activeStroke.points;
      const prev = pts[pts.length - 1];
      const next = readPoint(canvas, e, prev);
      if (Math.hypot((next.x - prev.x) * G.canvasW, (next.y - prev.y) * G.canvasH) < 1.6) return;
      pts.push(next);
      repaintStageCanvas();
      const now = performance.now();
      if (now - G.lastLiveEvalPerf >= LIVE_DEBOUNCE_MS) {
        G.lastLiveEvalPerf = now;
        queueAiEvaluation(false);
      }
    });

    const endStroke = (e) => {
      if (G.activePointerId !== e.pointerId) return;
      try { if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      commitActiveStroke(true);
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    if (winEndStrokeHandler) {
      root.removeEventListener('pointerup', winEndStrokeHandler);
      root.removeEventListener('pointercancel', winEndStrokeHandler);
    }
    winEndStrokeHandler = endStroke;
    root.addEventListener('pointerup', winEndStrokeHandler);
    root.addEventListener('pointercancel', winEndStrokeHandler);
  }

  function syncCanvasToolButtons() {
    if (!rootEl) return;
    const u = rootEl.querySelector('#ssBtnUndo');
    const c = rootEl.querySelector('#ssBtnClear');
    const dis = G.phase !== 'playing' || G.strokes.length === 0;
    if (u) u.disabled = dis;
    if (c) c.disabled = dis;
  }

  /* ------------------------------------------------------------------
     6. FAST DOM PATCH FOR LIVE AI HUNCH BARS (60fps, zero flicker)
     ------------------------------------------------------------------ */
  function renderAiHunchesHtml() {
    const ev = G.liveEval;
    const spec = TIERS[G.tierId] || TIERS.medium;
    const winPct = Math.round(spec.winThreshold * 100);

    if (G.apiNotice === 'NO_KEY' || !hasAnyLiveAI()) {
      return `<div class="ss-ai-nokey">
        <div class="ss-ai-bot">🤖</div>
        <b>Robot needs a Gemini key!</b>
        <p>Connect your teacher Gemini key in ⚙️ Lobby, or play 100% free <b>Class Guess</b> right now:</p>
        <button type="button" class="ss-switch-class-btn" id="ssBtnQuickClass">👥 Switch to Class Guess</button>
      </div>`;
    }
    const noticeBanner = G.apiNotice ? `<div class="ss-ai-notice ss-compact">${esc(G.apiNotice)}</div>` : '';
    if (!ev) {
      if (G.apiNotice) return noticeBanner;
      return `<div class="ss-ai-empty">
        <div class="ss-ai-bot">🤖</div>
        <p>Start drawing! I will try to guess your picture in real time.</p>
        <span class="ss-ai-goal">Target confidence to win: <b>${winPct}%</b></span>
      </div>`;
    }
    if (ev.isWrittenWordsCheat) {
      return `${noticeBanner}<div class="ss-ai-cheat">
        <div class="ss-cheat-ico">🔤</div>
        <div>
          <b>No letters or words!</b>
          <p>Erase the letters and draw a picture so the robot can guess fairly.</p>
        </div>
      </div>`;
    }

    const bars = (ev.topHunches || []).map((h, i) => {
      const pct = Math.round(clamp01(h.probability) * 100);
      return `<div class="ss-hunch ${h.isTarget ? 'is-target' : ''} ${i === 0 ? 'is-lead' : ''}">
        <div class="ss-hunch-top">
          <span class="ss-hunch-lbl">${esc(h.emoji)} ${esc(h.label)}</span>
          <span class="ss-hunch-pct">${pct}%</span>
        </div>
        <div class="ss-hunch-track">
          <div class="ss-hunch-fill" style="transform:scaleX(${clamp01(h.probability).toFixed(3)})"></div>
        </div>
      </div>`;
    }).join('');

    const tPct = Math.round(clamp01(ev.targetProbability) * 100);
    return `${noticeBanner}<div class="ss-hunches-list">${bars}</div>
      <div class="ss-target-meter">
        <div class="ss-tm-top">
          <span>🎯 Target Match</span>
          <b>${tPct}% / ${winPct}%</b>
        </div>
        <div class="ss-tm-track">
          <div class="ss-tm-fill" style="transform:scaleX(${clamp01(ev.targetProbability / Math.max(0.01, spec.winThreshold)).toFixed(3)})"></div>
        </div>
      </div>`;
  }

  function updateJudgePanelDom() {
    if (!rootEl || G.screen !== 'stage' || G.judgeMode !== 'ai') return;
    const body = rootEl.querySelector('#ssAiLiveBody');
    const dot = rootEl.querySelector('#ssAiPulse');
    const lat = rootEl.querySelector('#ssAiLatency');
    if (body) {
      body.innerHTML = renderAiHunchesHtml();
      const qBtn = body.querySelector('#ssBtnQuickClass');
      if (qBtn) qBtn.addEventListener('click', () => {
        G.judgeMode = 'class';
        AU.pop();
        render();
        requestAnimationFrame(() => bindAndPaintCanvas());
      });
    }
    if (dot) dot.classList.toggle('is-reading', !!G.isReading);
    if (lat) lat.textContent = G.isReading ? 'Thinking…' : (G.latencyMs ? `${G.latencyMs}ms` : 'Watching');
  }

  /* ------------------------------------------------------------------
     7. VIEWS: LOBBY -> LIVE STAGE -> PODIUM GALLERY
     ------------------------------------------------------------------ */
  function renderLobby() {
    const aiReady = hasAnyLiveAI();
    const totalRounds = G.teamMode === 'teams' ? (TEAMS.length * G.roundsPerTeam) : 5;

    const deckCards = (G.customWords.length
      ? [{ id: 'custom', icon: '✨', name: 'Custom Teacher List', sub: `${G.customWords.length} words`, words: G.customWords }].concat(DECKS)
      : DECKS
    ).map((d) => `
      <button type="button" class="ss-deck-btn ${G.deckId === d.id ? 'active' : ''}" data-deck="${esc(d.id)}">
        <span class="ss-deck-ico">${d.icon}</span>
        <span class="ss-deck-txt">
          <b>${esc(d.name)}</b>
          <small>${esc(d.sub)}</small>
        </span>
      </button>
    `).join('');

    const tierBtns = Object.keys(TIERS).map((k) => {
      const t = TIERS[k];
      return `<button type="button" class="ss-pill-btn ${G.tierId === k ? 'active' : ''}" data-tier="${k}">
        <span>${t.stars} ${esc(t.label)}</span>
        <small>${t.durationSec}s</small>
      </button>`;
    }).join('');

    return `
      <div class="ss-shell ss-lobby">
        <header class="ss-topbar">
          <div class="ss-brand">
            <span class="ss-brand-badge">🎨</span>
            <div>
              <h1>Speed Sketch Studio</h1>
              <p>Fast 30-second English drawing &amp; speaking game show!</p>
            </div>
          </div>
          <div class="ss-top-actions">
            <span class="ss-ai-badge ${aiReady ? 'ok' : 'warn'}">${aiReady ? '● Live Gemini Connected' : '○ Offline / Class Mode Ready'}</span>
            <button type="button" class="ss-close-btn" id="ssBtnClose" title="Back to Smart Board">✕ Board</button>
          </div>
        </header>

        <div class="ss-lobby-grid">
          <section class="ss-card">
            <h2>1. Who Guesses the Drawing?</h2>
            <div class="ss-mode-pair">
              <button type="button" class="ss-mode-card ${G.judgeMode === 'ai' ? 'active' : ''}" data-jmode="ai">
                <span class="ss-mc-ico">🤖</span>
                <div>
                  <b>AI Robot Judge</b>
                  <p>Everyone sees the word — draw fast so the AI Robot guesses it before time runs out!</p>
                </div>
              </button>
              <button type="button" class="ss-mode-card ${G.judgeMode === 'class' ? 'active' : ''}" data-jmode="class">
                <span class="ss-mc-ico">👥</span>
                <div>
                  <b>Class Guess (Pictionary)</b>
                  <p>100% Free &amp; Offline! Artist peeks secretly at the word while teams shout full English sentences!</p>
                </div>
              </button>
            </div>

            ${G.judgeMode === 'ai' && !aiReady ? `
              <div class="ss-key-box">
                <span>🔑 Paste your Gemini key once for live AI Robot guessing (saved only on this PC), or pick <b>Class Guess</b>!</span>
                <div class="ss-key-row">
                  <input id="ssInlineKey" type="password" placeholder="AIza… or AQ.… Gemini key" autocomplete="off">
                  <button type="button" class="ss-mini-go" id="ssSaveKey">Connect Key</button>
                </div>
              </div>
            ` : ''}

            <h2>2. Players &amp; Speed</h2>
            <div class="ss-row-split">
              <div class="ss-team-toggle">
                <button type="button" class="ss-pill-btn ${G.teamMode === 'teams' ? 'active' : ''}" data-tmode="teams">
                  <span>🏆 4 Monster Teams</span>
                  <small>Fair turns + scoreboard</small>
                </button>
                <button type="button" class="ss-pill-btn ${G.teamMode === 'solo' ? 'active' : ''}" data-tmode="solo">
                  <span>🌟 Whole Class Co-op</span>
                  <small>5 quick rounds</small>
                </button>
              </div>
              ${G.teamMode === 'teams' ? `
                <div class="ss-rounds-toggle">
                  <button type="button" class="ss-chip-sm ${G.roundsPerTeam === 1 ? 'active' : ''}" data-rpt="1">4 Rounds (1/team)</button>
                  <button type="button" class="ss-chip-sm ${G.roundsPerTeam === 2 ? 'active' : ''}" data-rpt="2">8 Rounds (2/team)</button>
                </div>
              ` : ''}
            </div>

            <div class="ss-tier-row">${tierBtns}</div>
          </section>

          <section class="ss-card">
            <h2>3. Pick Word Deck (${totalRounds} Rounds)</h2>
            <div class="ss-decks-grid">${deckCards}</div>
            <div class="ss-deck-preview">
              <div class="ss-dp-head">
                <b>🎯 Words in This Deck:</b>
                <span>🗣️ Target: <em>"I think it is a / an ___!"</em></span>
              </div>
              <div class="ss-dp-chips">
                ${activeDeckWordIds().slice(0, 10).map((wid) => {
                  const w = wordEntry(wid);
                  return `<span class="ss-dp-chip">${esc(w.emoji)} ${esc(w.label)}</span>`;
                }).join('')}
              </div>
              <div class="ss-custom-row">
                <input id="ssCustomInput" type="text" placeholder="✏️ Or type custom words: dragon, castle, lantern, fox…" value="${esc(G.deckId === 'custom' ? G.customWords.map((w) => wordEntry(w).label).join(', ') : '')}" autocomplete="off">
                <button type="button" class="ss-chip-sm ss-custom-go" id="ssBtnUseCustom">Use Words</button>
              </div>
            </div>
            <div class="ss-start-row">
              <div class="ss-teams-preview">
                ${TEAMS.map((t) => `<span class="ss-mon-chip" style="--tc:${t.color};--ts:${t.soft}"><img src="${t.img}" alt="${esc(t.name)}" loading="lazy" decoding="async"><b>${esc(t.name)}</b></span>`).join('')}
              </div>
              <button type="button" class="ss-start-btn" id="ssBtnStart">▶ Start Speed Sketch!</button>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderStage() {
    const word = G.deck[G.roundIdx] || wordEntry('cat');
    const spec = TIERS[G.tierId] || TIERS.medium;
    const tIdx = activeTeamIdx();
    const activeTeam = tIdx >= 0 ? TEAMS[tIdx] : null;
    const showTr = !!(SB.opts && SB.opts.turkish && word.tr);
    const artPath = SB.findArt ? SB.findArt(word.label.toLowerCase()) : '';
    const artUrl = artPath ? ('../' + artPath) : '';

    const swatches = [
      { c: INK_HEX, lbl: 'Ink' },
      { c: '#2563eb', lbl: 'Blue' },
      { c: '#e11d48', lbl: 'Red' },
      { c: '#16a34a', lbl: 'Green' },
      { c: '#d97706', lbl: 'Amber' }
    ].map((sw) => `<button type="button" class="ss-ink-dot ${G.inkColor === sw.c ? 'active' : ''}" data-ink="${sw.c}" style="background:${sw.c}" title="${sw.lbl}"></button>`).join('');

    const teamHud = G.teamMode === 'teams'
      ? `<div class="ss-team-strip">
          ${TEAMS.map((t, i) => `
            <div class="ss-team-pill ${i === tIdx ? 'is-turn' : ''}" style="--tc:${t.color};--td:${t.dark};--ts:${t.soft}">
              <img src="${t.img}" alt="${esc(t.name)}" decoding="async">
              <span class="ss-tp-nm">${esc(t.name)}</span>
              <b class="ss-tp-pts">${G.teamScores[i]}</b>
            </div>
          `).join('')}
        </div>`
      : '';

    const promptHtml = G.judgeMode === 'ai'
      ? `<div class="ss-prompt-box">
          <span class="ss-prompt-tag">DRAW THIS:</span>
          <strong class="ss-prompt-word">${esc(word.emoji)} ${esc(word.label)}</strong>
          ${showTr ? `<span class="ss-prompt-tr">${esc(word.tr)}</span>` : ''}
          <button type="button" class="ss-icon-btn" id="ssBtnSayWord" title="Hear word aloud">🔊</button>
        </div>`
      : `<div class="ss-prompt-box ss-secret-box">
          <button type="button" class="ss-peek-btn ${G.peeking ? 'is-peeking' : ''}" id="ssBtnPeek">
            ${G.peeking
              ? `<span class="ss-peek-reveal">${artUrl ? `<img src="${esc(artUrl)}" alt="">` : `<span>${esc(word.emoji)}</span>`} <b>${esc(word.label)}</b> ${showTr ? `<small>(${esc(word.tr)})</small>` : ''}</span>`
              : `<span>👀 Artist Only: Hold Here to Peek Secret Word!</span>`}
          </button>
        </div>`;

    const rightPanelHtml = G.judgeMode === 'ai'
      ? `<aside class="ss-judge-panel">
          <div class="ss-jp-head">
            <span class="ss-ai-dot" id="ssAiPulse"></span>
            <b>🤖 AI Robot Brain</b>
            <small id="ssAiLatency">Watching</small>
          </div>
          <div class="ss-jp-body" id="ssAiLiveBody">${renderAiHunchesHtml()}</div>
          <div class="ss-jp-foot ss-jp-foot-row">
            <button type="button" class="ss-ctrl-btn ss-guess-now-btn" id="ssBtnGuessNow" ${G.phase !== 'playing' || !hasAnyLiveAI() ? 'disabled' : ''} title="Ask the AI Robot to check the sketch right now">🔍 Guess</button>
            <button type="button" class="ss-grace-btn" id="ssBtnGraceWin" ${G.phase !== 'playing' ? 'disabled' : ''} title="Teacher override: award the win for a good drawing!">✓ Count It!</button>
          </div>
        </aside>`
      : `<aside class="ss-judge-panel ss-class-panel">
          <div class="ss-jp-head">
            <b>🗣️ Class: Speak a Full Sentence!</b>
          </div>
          <div class="ss-speak-scaffold">
            <div class="ss-trap-line"><span>❌ 1-Word Trap:</span> <s>"Cat."</s></div>
            <div class="ss-hero-line"><span>✅ 3-Point Sentence:</span> <b>"I think it is a ___!"</b></div>
          </div>
          <div class="ss-award-box">
            <p class="ss-award-lbl">${G.teamMode === 'teams' ? 'Tap the Team that guessed it in English:' : 'Tap when the class shouts the full sentence:'}</p>
            ${G.teamMode === 'teams'
              ? `<div class="ss-team-award-grid">
                  ${TEAMS.map((t, i) => `
                    <button type="button" class="ss-team-win-btn" data-winteam="${i}" style="--tc:${t.color};--td:${t.dark};--ts:${t.soft}" ${G.phase !== 'playing' ? 'disabled' : ''}>
                      <img src="${t.img}" alt="">
                      <span><b>${esc(t.name)}</b><small>+10 pts</small></span>
                    </button>
                  `).join('')}
                </div>`
              : `<button type="button" class="ss-big-win-btn" id="ssBtnClassGuessed" ${G.phase !== 'playing' ? 'disabled' : ''}>🎉 Class Guessed It!</button>`}
          </div>
        </aside>`;

    const bannerHtml = G.phase !== 'playing'
      ? `<div class="ss-round-banner is-${G.phase}">
          <div class="ss-rb-card">
            <div class="ss-rb-top">
              <span class="ss-rb-ico">${G.phase === 'won' ? '🎉' : '⏰'}</span>
              <div>
                <h3>${G.phase === 'won' ? `Awesome! It's ${esc(word.label)}!` : `Time's Up! It was ${esc(word.label)}!`}</h3>
                <p class="ss-rb-sent">"${esc(word.sentence)}"</p>
              </div>
              ${artUrl ? `<img class="ss-rb-art" src="${esc(artUrl)}" alt="${esc(word.label)}">` : `<span class="ss-rb-emoji">${esc(word.emoji)}</span>`}
            </div>
            <div class="ss-rb-actions">
              <button type="button" class="ss-say-sent-btn" id="ssBtnSaySentence">🔊 Say Sentence Together</button>
              <button type="button" class="ss-next-btn" id="ssBtnNextNow">${G.roundIdx + 1 >= G.deck.length ? '🏆 See Drawing Gallery ➜' : 'Next Round ➜'}</button>
            </div>
          </div>
        </div>`
      : '';

    return `
      <div class="ss-shell ss-stage">
        <header class="ss-stage-hud">
          <div class="ss-hud-left">
            <span class="ss-round-pill">Round ${G.roundIdx + 1} / ${G.deck.length}</span>
            ${activeTeam ? `<span class="ss-turn-pill" style="--tc:${activeTeam.color};--ts:${activeTeam.soft}"><img src="${activeTeam.img}" alt=""><b>${esc(activeTeam.name)}'s Turn!</b></span>` : ''}
          </div>
          ${promptHtml}
          <div class="ss-hud-right">
            <div class="ss-clock-pill ${G.remainingSec <= 7 ? 'is-urgent' : ''}">
              <span>⏱️</span>
              <b id="ssClockVal">${G.remainingSec.toFixed(1)}s</b>
            </div>
            <button type="button" class="ss-ctrl-btn" id="ssBtnSkip" ${G.phase !== 'playing' ? 'disabled' : ''} title="Skip word">Skip ⏭</button>
            <button type="button" class="ss-close-btn" id="ssBtnLobby" title="Back to Lobby">⚙️</button>
            <button type="button" class="ss-close-btn" id="ssBtnClose" title="Exit to Board">✕</button>
          </div>
        </header>

        <div class="ss-time-track"><div class="ss-time-fill" id="ssTimeFill" style="transform:scaleX(${clamp01(G.remainingSec / spec.durationSec).toFixed(4)})"></div></div>
        ${teamHud}

        <div class="ss-stage-main">
          <div class="ss-canvas-wrap">
            <canvas id="ssCanvas" class="ss-canvas"></canvas>
            ${!G.timerStarted && G.phase === 'playing' ? `<div class="ss-start-hint" id="ssStartHint">✏️ Touch &amp; draw here — timer starts on your first line!</div>` : ''}
            <div class="ss-canvas-tools">
              <div class="ss-ink-swatches">${swatches}</div>
              <div class="ss-canvas-btns">
                <button type="button" class="ss-ctrl-btn" id="ssBtnUndo" ${G.strokes.length === 0 || G.phase !== 'playing' ? 'disabled' : ''}>↶ Undo</button>
                <button type="button" class="ss-ctrl-btn" id="ssBtnClear" ${G.strokes.length === 0 || G.phase !== 'playing' ? 'disabled' : ''}>🧹 Clear</button>
              </div>
            </div>
            ${bannerHtml}
          </div>
          ${rightPanelHtml}
        </div>
      </div>
    `;
  }

  function renderPodium() {
    const wins = G.records.filter((r) => r.outcome === 'won').length;
    const cards = G.records.map((rec) => {
      const t = rec.teamIdx >= 0 ? TEAMS[rec.teamIdx] : null;
      return `
        <div class="ss-gal-card is-${rec.outcome}">
          <div class="ss-gal-img-wrap">
            <img src="${rec.thumb}" alt="${esc(rec.word.label)}">
            <span class="ss-gal-badge">${rec.outcome === 'won' ? `✓ ${rec.elapsedSec.toFixed(1)}s` : (rec.outcome === 'skipped' ? 'Skipped' : 'Time')}</span>
            ${t ? `<span class="ss-gal-team" style="background:${t.color}"><img src="${t.img}" alt="">${esc(t.name)}</span>` : ''}
          </div>
          <div class="ss-gal-meta">
            <div class="ss-gal-words">
              <b>${esc(rec.word.emoji)} ${esc(rec.word.label)}</b>
              <p>${esc(rec.word.sentence)}</p>
            </div>
            <button type="button" class="ss-say-pill ss-gal-say" data-say="${esc(rec.word.label + '. ' + rec.word.sentence)}" title="Hear word & sentence">🔊 Say Together</button>
          </div>
        </div>
      `;
    }).join('');

    let podiumTeams = '';
    if (G.teamMode === 'teams') {
      const ranked = TEAMS.map((t, i) => ({ t, pts: G.teamScores[i] })).sort((a, b) => b.pts - a.pts);
      podiumTeams = `<div class="ss-podium-teams">
        ${ranked.map((r, idx) => `
          <div class="ss-pod-chip ${idx === 0 && r.pts > 0 ? 'is-first' : ''}" style="--tc:${r.t.color};--ts:${r.t.soft}">
            <span class="ss-pod-rank">${idx === 0 && r.pts > 0 ? '👑' : `#${idx + 1}`}</span>
            <img src="${r.t.img}" alt="">
            <b>${esc(r.t.name)}</b>
            <strong>${r.pts} pts</strong>
          </div>
        `).join('')}
      </div>`;
    }

    return `
      <div class="ss-shell ss-podium">
        <header class="ss-topbar">
          <div class="ss-brand">
            <span class="ss-brand-badge">🏆</span>
            <div>
              <h1>Class Sketch Gallery! (${wins} / ${G.records.length} Solved)</h1>
              <p>Tap any drawing to hear its English sentence, or pin them all onto the Smart Board!</p>
            </div>
          </div>
          <div class="ss-top-actions">
            <button type="button" class="ss-pin-btn" id="ssBtnPinBoard">📌 Put Drawings on Board</button>
            <button type="button" class="ss-xp-btn" id="ssBtnAwardXP">⭐ Celebrate +XP</button>
            <button type="button" class="ss-start-btn ss-sm" id="ssBtnReplay">🔄 Play Again</button>
            <button type="button" class="ss-close-btn" id="ssBtnClose">✕ Board</button>
          </div>
        </header>

        ${podiumTeams}
        <div class="ss-gallery-grid">${cards}</div>
      </div>
    `;
  }

  function render() {
    if (!rootEl) return;
    rootEl.innerHTML = G.screen === 'lobby'
      ? renderLobby()
      : (G.screen === 'stage' ? renderStage() : renderPodium());
    wireEvents();
  }

  function wireEvents() {
    if (!rootEl) return;
    const on = (sel, ev, fn) => { const el = rootEl.querySelector(sel); if (el) el.addEventListener(ev, fn); };

    on('#ssBtnClose', 'click', closeStudio);
    on('#ssBtnLobby', 'click', () => { stopLoops(); G.screen = 'lobby'; AU.pop(); render(); });

    if (G.screen === 'lobby') {
      rootEl.querySelectorAll('[data-jmode]').forEach((b) => b.addEventListener('click', () => {
        G.judgeMode = b.dataset.jmode; AU.pop(); render();
      }));
      rootEl.querySelectorAll('[data-tmode]').forEach((b) => b.addEventListener('click', () => {
        G.teamMode = b.dataset.tmode; AU.pop(); render();
      }));
      rootEl.querySelectorAll('[data-rpt]').forEach((b) => b.addEventListener('click', () => {
        G.roundsPerTeam = Number(b.dataset.rpt) || 1; AU.pop(); render();
      }));
      rootEl.querySelectorAll('[data-tier]').forEach((b) => b.addEventListener('click', () => {
        G.tierId = b.dataset.tier; AU.pop(); render();
      }));
      rootEl.querySelectorAll('[data-deck]').forEach((b) => b.addEventListener('click', () => {
        G._pickedDeckOnce = true;
        G.deckId = b.dataset.deck; AU.pop(); render();
      }));
      const applyCustomWords = () => {
        const inp = rootEl.querySelector('#ssCustomInput');
        const raw = inp ? inp.value.trim() : '';
        if (!raw) return;
        const parsed = extractDrawableWords(raw.split(/[,\n]+/), true);
        if (!parsed.length) { toast('Type concrete nouns like: cat, pyramid, lantern, crown'); return; }
        G.customWords = parsed;
        G.deckId = 'custom';
        G._pickedDeckOnce = true;
        AU.sparkle();
        render();
      };
      on('#ssBtnUseCustom', 'click', applyCustomWords);
      on('#ssCustomInput', 'keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustomWords(); } });
      on('#ssSaveKey', 'click', () => {
        const inp = rootEl.querySelector('#ssInlineKey');
        const val = inp ? inp.value.trim() : '';
        if (!val) return;
        if (AI && typeof AI.setPin === 'function') AI.setPin(val);
        else { try { root.localStorage.setItem(PIN_STORAGE_KEY, val); } catch (e) {} }
        cachedFlashModel = '';
        deadFlashModels.clear();
        noThinkingModels.clear();
        G.rateLimitUntil = 0;
        AU.sparkle();
        toast('🤖 Gemini key connected on this computer!');
        render();
      });
      on('#ssBtnStart', 'click', startRun);
      return;
    }

    if (G.screen === 'stage') {
      on('#ssBtnSayWord', 'click', () => {
        const w = G.deck[G.roundIdx];
        if (w) AU.speak(w.label, { rate: 0.85 });
      });

      const peekBtn = rootEl.querySelector('#ssBtnPeek');
      if (peekBtn) {
        const word = G.deck[G.roundIdx] || wordEntry('cat');
        const showTr = !!(SB.opts && SB.opts.turkish && word.tr);
        const artPath = SB.findArt ? SB.findArt(word.label.toLowerCase()) : '';
        const artUrl = artPath ? ('../' + artPath) : '';
        const renderPeekInner = () => {
          peekBtn.classList.toggle('is-peeking', G.peeking);
          peekBtn.innerHTML = G.peeking
            ? `<span class="ss-peek-reveal">${artUrl ? `<img src="${esc(artUrl)}" alt="">` : `<span>${esc(word.emoji)}</span>`} <b>${esc(word.label)}</b> ${showTr ? `<small>(${esc(word.tr)})</small>` : ''}</span>`
            : `<span>👀 Artist Only: Hold Here to Peek Secret Word!</span>`;
        };
        const stopPeek = () => {
          if (!G.peeking) return;
          G.peeking = false;
          renderPeekInner();
        };
        peekBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (G.peeking) return;
          G.peeking = true;
          renderPeekInner();
          root.addEventListener('pointerup', stopPeek, { once: true });
          root.addEventListener('pointercancel', stopPeek, { once: true });
          root.addEventListener('blur', stopPeek, { once: true });
        });
        peekBtn.addEventListener('pointerleave', stopPeek);
      }

      rootEl.querySelectorAll('[data-ink]').forEach((b) => b.addEventListener('click', () => {
        G.inkColor = b.dataset.ink;
        AU.pop();
        rootEl.querySelectorAll('[data-ink]').forEach((x) => x.classList.toggle('active', x === b));
      }));

      on('#ssBtnUndo', 'click', () => {
        if (G.phase !== 'playing' || !G.strokes.length) return;
        G.strokes.pop();
        AU.pop();
        repaintStageCanvas();
        syncCanvasToolButtons();
        if (totalInkLengthPx(G.strokes, G.canvasW, G.canvasH) < MIN_INK_PX) {
          G.roundToken += 1;
          G.pendingSnap = null;
          G.isReading = false;
          G.liveEval = null;
          updateJudgePanelDom();
        } else {
          queueAiEvaluation();
        }
      });

      on('#ssBtnClear', 'click', () => {
        if (G.phase !== 'playing' || !G.strokes.length) return;
        G.roundToken += 1;
        G.pendingSnap = null;
        G.strokes = [];
        G.activeStroke = null;
        G.isReading = false;
        G.liveEval = null;
        AU.pop();
        repaintStageCanvas();
        syncCanvasToolButtons();
        updateJudgePanelDom();
      });

      on('#ssBtnSkip', 'click', () => finishRound('skipped'));
      on('#ssBtnGuessNow', 'click', () => {
        G.rateLimitUntil = 0;
        G.apiNotice = '';
        AU.pop();
        queueAiEvaluation(true);
      });
      on('#ssBtnGraceWin', 'click', () => finishRound('won', { by: 'Teacher Star', prob: 1 }));
      on('#ssBtnClassGuessed', 'click', () => finishRound('won', { by: 'Whole Class', prob: 1 }));
      on('#ssBtnQuickClass', 'click', () => {
        G.judgeMode = 'class';
        AU.pop();
        render();
        requestAnimationFrame(() => bindAndPaintCanvas());
      });

      rootEl.querySelectorAll('[data-winteam]').forEach((b) => b.addEventListener('click', () => {
        const ti = Number(b.dataset.winteam);
        finishRound('won', { by: TEAMS[ti] ? TEAMS[ti].name : 'Team', guessTeam: ti, prob: 1 });
      }));

      on('#ssBtnSaySentence', 'click', () => {
        if (G.advanceTimer) { clearTimeout(G.advanceTimer); G.advanceTimer = 0; }
        const w = G.deck[G.roundIdx];
        if (w) AU.speak(w.sentence, { rate: 0.84 });
      });
      on('#ssBtnNextNow', 'click', nextRoundOrPodium);
      return;
    }

    if (G.screen === 'podium') {
      on('#ssBtnPinBoard', 'click', pinDrawingsToBoard);
      on('#ssBtnAwardXP', 'click', awardPlatformXP);
      on('#ssBtnReplay', 'click', () => { G.screen = 'lobby'; AU.pop(); render(); });
      rootEl.querySelectorAll('.ss-gal-say').forEach((b) => b.addEventListener('click', () => {
        AU.speak(b.dataset.say, { rate: 0.86 });
      }));
    }
  }

  root.addEventListener('resize', () => {
    if (G.open && G.screen === 'stage') repaintStageCanvas();
  });

  root.addEventListener('keydown', (e) => {
    if (!G.open) return;
    const typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeStudio();
      return;
    }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      e.stopPropagation();
      const undoBtn = rootEl && rootEl.querySelector('#ssBtnUndo');
      if (undoBtn && !undoBtn.disabled) undoBtn.click();
      return;
    }
    if (e.key === '/' || e.key === 'Delete' || e.key === 'Backspace') {
      e.stopPropagation();
    }
  }, true);

  /* Wire into Smart Board commands & topbar button (bulletproof against load-order races!) */
  HANDLERS.sketch = function (arg) {
    openStudio(arg);
  };

  function wireSketchTopBtn() {
    const topBtn = $('#btnSketch');
    if (!topBtn || topBtn._ssWired) return;
    topBtn._ssWired = true;
    topBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openStudio('');
    });
  }
  wireSketchTopBtn();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireSketchTopBtn);
  SB.onStart = SB.onStart || [];
  SB.onStart.push(wireSketchTopBtn);
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('#btnSketch') : null;
    if (btn && !btn._ssWired) {
      wireSketchTopBtn();
      openStudio('');
    }
  });

  root.SpeedSketch = { open: openStudio, close: closeStudio, state: () => G };
})(window);
