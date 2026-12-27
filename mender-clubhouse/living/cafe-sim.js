/*
 * Monster Café — Pure simulation and natural-English parser (no DOM, runs in Node and browser).
 *
 * API used by tests and cafe.js:
 *   CafeSim.FOODS
 *     Map of the 18 foods (lemon, apple, banana, strawberry, orange, carrot, tomato, potato,
 *     egg, cheese, bread, rice, fish, honey, chocolate, milk, water, chilli) with real sensory,
 *     dietary and physical facts: sweet, sour, salty, spicy, soft, crunchy, hasMilk,
 *     isMeatOrFish, fruit, vegetable, needsCooking, liquid, filling, colour, shape, size.
 *
 *   CafeSim.GUESTS
 *     Array of 10 café visits using only Emberwing, Aquafind, Sparktail and Florasprout:
 *     1 need -> 2 needs -> hidden facts -> two guests sharing one dish -> "Surprise me!".
 *
 *   CafeSim.hear(text)
 *     Parses natural child speech or word-bar text (including small mistakes and spoken
 *     mishearings such as honey/hunny, two/to/too, flour/flower) into:
 *       { kind: 'question', topic, foods, text }
 *       { kind: 'order',    items: [[foodId, amount], ...], add, text }
 *       { kind: 'do',       steps: ['mix' | 'heat' | 'cool' | 'bake' | 'blend' | 'cut:...' | 'put:a:b' | ...], action, foods, text }
 *       { kind: 'serve',    name, good, text }
 *     or null when nothing meaningful is recognized.
 *
 *   CafeSim.answer(guestId, text)
 *     Returns the guest's truthful English sentence answering the child's question.
 *     (guestId may be a visit index 0..9, a visit id 'v1'..'v10', a monster name, or a guest object.)
 *
 *   CafeSim.dish(items, steps)
 *     Computes the real emergent facts of a dish from items (e.g. [['lemon', 2], ['honey', 1]])
 *     and ordered kitchen steps (e.g. ['mix', 'heat']). Order matters.
 *
 *   CafeSim.taste(guestId, dish, extra?)
 *     Compares the computed dish facts against what the guest(s) need and returns:
 *       { happy, stars, says, why, gag }
 */
(root => {
  'use strict';

  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

  const FOODS = {
    lemon: {
      id: 'lemon', name: 'lemon', plural: 'lemons', article: 'a', mass: false,
      sweet: 0.2, sour: 3.2, salty: 0, spicy: 0,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: true, vegetable: false, needsCooking: false,
      liquid: 0.75, filling: 0.25, colour: '#f5dc49', color: '#f5dc49',
      shape: 'ball', size: [0.46, 0.38, 0.38]
    },
    apple: {
      id: 'apple', name: 'apple', plural: 'apples', article: 'an', mass: false,
      sweet: 1.6, sour: 0.45, salty: 0, spicy: 0,
      soft: false, crunchy: true, hasMilk: false, isMeatOrFish: false,
      fruit: true, vegetable: false, needsCooking: false,
      liquid: 0.45, filling: 0.7, colour: '#e04a3a', color: '#e04a3a',
      shape: 'ball', size: [0.5, 0.5, 0.5]
    },
    banana: {
      id: 'banana', name: 'banana', plural: 'bananas', article: 'a', mass: false,
      sweet: 2.0, sour: 0, salty: 0, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: true, vegetable: false, needsCooking: false,
      liquid: 0.25, filling: 1.0, colour: '#f4dc8c', color: '#f4dc8c',
      shape: 'long', size: [0.76, 0.26, 0.26]
    },
    strawberry: {
      id: 'strawberry', name: 'strawberry', plural: 'strawberries', article: 'a', mass: false,
      sweet: 2.1, sour: 0.55, salty: 0, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: true, vegetable: false, needsCooking: false,
      liquid: 0.6, filling: 0.4, colour: '#e63e59', color: '#e63e59',
      shape: 'ball', size: [0.38, 0.4, 0.38]
    },
    orange: {
      id: 'orange', name: 'orange', plural: 'oranges', article: 'an', mass: false,
      sweet: 1.6, sour: 1.05, salty: 0, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: true, vegetable: false, needsCooking: false,
      liquid: 0.8, filling: 0.6, colour: '#f5922d', color: '#f5922d',
      shape: 'ball', size: [0.52, 0.52, 0.52]
    },
    carrot: {
      id: 'carrot', name: 'carrot', plural: 'carrots', article: 'a', mass: false,
      sweet: 0.7, sour: 0, salty: 0.1, spicy: 0,
      soft: false, crunchy: true, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: true, needsCooking: false,
      liquid: 0.25, filling: 0.65, colour: '#ee7726', color: '#ee7726',
      shape: 'long', size: [0.78, 0.24, 0.24]
    },
    tomato: {
      id: 'tomato', name: 'tomato', plural: 'tomatoes', article: 'a', mass: false,
      sweet: 0.45, sour: 0.85, salty: 0.25, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: true, needsCooking: false,
      liquid: 0.75, filling: 0.6, colour: '#de3c2c', color: '#de3c2c',
      shape: 'ball', size: [0.48, 0.45, 0.48]
    },
    potato: {
      id: 'potato', name: 'potato', plural: 'potatoes', article: 'a', mass: false,
      sweet: 0.15, sour: 0, salty: 0.25, spicy: 0,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: true, needsCooking: true,
      liquid: 0.05, filling: 1.5, colour: '#ddc283', color: '#ddc283',
      shape: 'ball', size: [0.54, 0.42, 0.44]
    },
    egg: {
      id: 'egg', name: 'egg', plural: 'eggs', article: 'an', mass: false,
      sweet: 0.1, sour: 0, salty: 0.5, spicy: 0,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: true,
      liquid: 0.35, filling: 1.2, colour: '#f7ca4d', color: '#f7ca4d',
      shape: 'egg', size: [0.38, 0.48, 0.38]
    },
    cheese: {
      id: 'cheese', name: 'cheese', plural: 'cheeses', article: 'some', mass: true,
      sweet: 0.1, sour: 0.15, salty: 2.1, spicy: 0,
      soft: false, crunchy: false, hasMilk: true, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 0, filling: 1.2, colour: '#f4bc38', color: '#f4bc38',
      shape: 'flat', size: [0.64, 0.2, 0.56]
    },
    bread: {
      id: 'bread', name: 'bread', plural: 'breads', article: 'some', mass: true,
      sweet: 0.3, sour: 0, salty: 0.65, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 0, filling: 1.5, colour: '#c99355', color: '#c99355',
      shape: 'flat', size: [0.76, 0.22, 0.68]
    },
    rice: {
      id: 'rice', name: 'rice', plural: 'rice', article: 'some', mass: true,
      sweet: 0.15, sour: 0, salty: 0.1, spicy: 0,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: true,
      liquid: 0, filling: 1.6, colour: '#f4efe2', color: '#f4efe2',
      shape: 'pour', size: [0.54, 0.32, 0.54]
    },
    fish: {
      id: 'fish', name: 'fish', plural: 'fish', article: 'some', mass: true,
      sweet: 0, sour: 0, salty: 1.5, spicy: 0,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: true,
      fruit: false, vegetable: false, needsCooking: true,
      liquid: 0.05, filling: 1.8, colour: '#e59880', color: '#e59880',
      shape: 'flat', size: [0.84, 0.22, 0.44]
    },
    honey: {
      id: 'honey', name: 'honey', plural: 'honeys', article: 'some', mass: true,
      sweet: 3.2, sour: 0, salty: 0, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 0.65, filling: 0.35, colour: '#e8a226', color: '#e8a226',
      shape: 'pour', size: [0.42, 0.52, 0.42]
    },
    chocolate: {
      id: 'chocolate', name: 'chocolate', plural: 'chocolates', article: 'some', mass: true,
      sweet: 2.7, sour: 0, salty: 0.1, spicy: 0,
      soft: false, crunchy: false, hasMilk: true, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 0.15, filling: 0.85, colour: '#5e3622', color: '#5e3622',
      shape: 'flat', size: [0.62, 0.18, 0.46]
    },
    milk: {
      id: 'milk', name: 'milk', plural: 'milks', article: 'some', mass: true,
      sweet: 0.45, sour: 0, salty: 0.15, spicy: 0,
      soft: true, crunchy: false, hasMilk: true, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 1.0, filling: 0.7, colour: '#fffaf0', color: '#fffaf0',
      shape: 'pour', size: [0.44, 0.64, 0.44]
    },
    water: {
      id: 'water', name: 'water', plural: 'waters', article: 'some', mass: true,
      sweet: 0, sour: 0, salty: 0, spicy: 0,
      soft: true, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: false, needsCooking: false,
      liquid: 1.0, filling: 0.1, colour: '#b9e2f5', color: '#b9e2f5',
      shape: 'pour', size: [0.44, 0.6, 0.44]
    },
    chilli: {
      id: 'chilli', name: 'chilli', plural: 'chillies', article: 'a', mass: false,
      sweet: 0.1, sour: 0.1, salty: 0, spicy: 3.2,
      soft: false, crunchy: false, hasMilk: false, isMeatOrFish: false,
      fruit: false, vegetable: true, needsCooking: false,
      liquid: 0.05, filling: 0.1, colour: '#cf241d', color: '#cf241d',
      shape: 'long', size: [0.58, 0.18, 0.18]
    }
  };

  const FOOD_KEYS = Object.keys(FOODS);

  const KITCHEN = {
    pot:     { id: 'pot',     name: 'pot',     pic: 'k_pot',     step: 'heat'  },
    blender: { id: 'blender', name: 'blender', pic: 'k_blender', step: 'blend' },
    oven:    { id: 'oven',    name: 'oven',    pic: 'k_oven',    step: 'bake'  },
    icebox:  { id: 'icebox',  name: 'ice box', pic: 'k_icebox',  step: 'cool'  },
    knife:   { id: 'knife',   name: 'knife',   pic: '',          step: 'cut'   },
    cup:     { id: 'cup',     name: 'cup',     pic: 'k_cup',     step: 'cup'   },
    bowl:    { id: 'bowl',    name: 'bowl',    pic: 'k_bowl',    step: 'bowl'  },
    plate:   { id: 'plate',   name: 'plate',   pic: 'k_plate',   step: 'plate' }
  };

  /*
   * 10 visits using only our 4 monsters:
   *   v1..v2: 1 need
   *   v3..v4: 2 needs
   *   v5..v7: hidden fact matters right away
   *   v8..v9: two guests at one table wanting different things from ONE dish
   *   v10:    "Surprise me!"
   */
  const GUESTS = [
    {
      id: 'v1', visit: 1, who: 'sparktail', title: 'Sparktail in the snow',
      hello: 'Brrr! Look at the snow outside. I\'m so cold!',
      secretKey: 'sour',
      secretSay: 'Cold food makes me shiver, and I don\'t like very sour things without honey!',
      needs: { hot: true, noCold: true, maxSour: 1.8, maxSpicy: 2.0 },
      bonus: d => d.sweet >= 0.8 || d.crunchy,
      happySays: 'Mmm! That warmed me right up. Thank you!',
      greatSays: 'Oh, wonderful! My paws are warm and happy now!'
    },
    {
      id: 'v2', visit: 2, who: 'emberwing', title: 'Thirsty Emberwing',
      hello: 'Phew! My fire wings made me too warm, and I\'m really thirsty!',
      secretKey: 'noVegDrink',
      secretSay: 'I love cold fruit, milk, honey or chocolate drinks, not vegetables in my cup!',
      needs: { cold: true, isDrink: true, noPlainWater: true, noVegDrink: true, maxSpicy: 1.5, maxSour: 2.1, maxSalty: 1.2 },
      bonus: d => d.hasFruit || d.sweet >= 1.2,
      happySays: 'Ahh! Cool and refreshing! Just what I needed.',
      greatSays: 'Delicious! That cold drink cooled my wings right down!'
    },
    {
      id: 'v3', visit: 3, who: 'florasprout', title: 'Florasprout\'s sore throat',
      hello: 'I\'m cold, and my throat hurts.',
      secretKey: 'noFish',
      secretSay: 'I only eat plants, fruit, eggs and milk — I never eat fish!',
      needs: { hot: true, softOrLiquid: true, noCrunchy: true, noFish: true, maxSpicy: 0.25, maxSour: 1.65, maxSalty: 2.0 },
      bonus: d => d.hasHoney || d.isSoup || d.isDrink,
      happySays: 'Ahh, my throat feels so much better now. Thank you!',
      greatSays: 'So warm and gentle! My sore throat feels happy already!'
    },
    {
      id: 'v4', visit: 4, who: 'sparktail', title: 'Hungry Sparktail',
      hello: 'My tummy is rumbling! I\'m very hungry, and I want something crunchy!',
      secretKey: 'noSpicy',
      secretSay: 'Cold things make me shiver, and I don\'t like spicy chilli on my tongue!',
      needs: { crunchy: true, minFilling: 1.8, noCold: true, maxSpicy: 0.35, maxSour: 1.8 },
      bonus: d => d.hot && d.filling >= 2.4,
      happySays: 'Crunch, crunch! My tummy is full and happy!',
      greatSays: 'What a great crunch! That hit the spot!'
    },
    {
      id: 'v5', visit: 5, who: 'aquafind', title: 'Aquafind\'s sweet drink',
      hello: 'Hello! I would love a sweet drink today, please.',
      secretKey: 'noMilk',
      secretSay: 'I can\'t have milk, cheese or milk chocolate! Dairy makes me sneeze.',
      needs: { isDrink: true, minSweet: 0.95, noMilk: true, maxSour: 1.65, maxSpicy: 0.35, maxSalty: 0.9 },
      bonus: d => d.hasFruit && (d.cold || d.hot),
      happySays: 'Sip, sip! Sweet and fruity, and zero sneezes!',
      greatSays: 'Splash-tastic! That is my favourite sweet drink!'
    },
    {
      id: 'v6', visit: 6, who: 'emberwing', title: 'Emberwing\'s small flame',
      hello: 'My flame feels small today. I\'m hungry for a hot, spicy meal!',
      secretKey: 'noSweet',
      secretSay: 'Keep sweet things out of my dinner today — no honey, fruit or chocolate, please!',
      needs: { hot: true, minSpicy: 0.55, maxSpicy: 3.5, minFilling: 1.7, maxSweet: 0.85 },
      bonus: d => d.crunchy || d.isSoup,
      happySays: 'Roar! My flame is bright and warm again!',
      greatSays: 'Hot, savoury and spicy! My wings are glowing!'
    },
    {
      id: 'v7', visit: 7, who: 'aquafind', title: 'Aquafind after a swim',
      hello: 'I swam under the ice all morning! I\'m very hungry for a warm dinner.',
      secretKey: 'noMilk',
      secretSay: 'Please don\'t use milk or cheese — dairy makes me sneeze! I love fish, rice and vegetables.',
      needs: { hot: true, minFilling: 2.0, savoury: true, noMilk: true, maxSweet: 1.0, maxSpicy: 2.2 },
      bonus: d => d.isMeatOrFish || d.isSoup,
      happySays: 'Warm and filling after my icy swim! Thank you!',
      greatSays: 'What a wonderful hot dinner! I feel warm from head to tail!'
    },
    {
      id: 'v8', visit: 8, who: 'florasprout', withWho: 'sparktail', pair: ['florasprout', 'sparktail'],
      title: 'Florasprout and Sparktail together',
      hello: 'We want to share one warm dish! Florasprout wants fruit or honey, and Sparktail wants it crunchy and filling!',
      secretKey: 'pair8',
      secretSay: 'Florasprout doesn\'t eat fish, and Sparktail doesn\'t want cold food or spicy chilli!',
      needs: { hot: true, noCold: true, crunchy: true, minFilling: 1.7, fruitOrHoney: true, noFish: true, maxSpicy: 0.35, maxSour: 1.8 },
      bonus: d => d.hasFruit && d.hasHoney,
      happySays: 'Yum! Sweet and fruity for Florasprout, and crunchy for Sparktail!',
      greatSays: 'We both love every bite! Sharing one dish is the best!'
    },
    {
      id: 'v9', visit: 9, who: 'emberwing', withWho: 'aquafind', pair: ['emberwing', 'aquafind'],
      title: 'Emberwing and Aquafind together',
      hello: 'One hot soup for both of us! Emberwing wants it a little spicy, and Aquafind wants vegetables or fish!',
      secretKey: 'pair9',
      secretSay: 'Remember: Aquafind sneezes if there is milk or cheese, and don\'t make it too spicy for Aquafind!',
      needs: { hot: true, soupOrStew: true, minSpicy: 0.45, maxSpicy: 2.4, vegOrFish: true, noMilk: true, maxSweet: 1.2 },
      bonus: d => d.sour >= 0.35 || d.isMeatOrFish,
      happySays: 'Slurp! Spicy enough for Emberwing, and fresh and dairy-free for Aquafind!',
      greatSays: 'Best shared soup in town! Both our bowls are empty!'
    },
    {
      id: 'v10', visit: 10, who: 'florasprout', title: 'Chef\'s Surprise!',
      hello: 'Surprise me! Cook your own favourite special dish for me!',
      secretKey: 'noFish',
      secretSay: 'You can make a drink, a soup or a meal — just remember I don\'t eat fish!',
      needs: { surprise: true, noFish: true, maxSpicy: 2.4, maxSour: 2.0, maxSweet: 3.1, maxSalty: 2.4 },
      bonus: d => d.distinctCount >= 3 && (d.hot || d.cold),
      happySays: 'What a wonderful surprise! You are a real chef!',
      greatSays: 'Bravo, chef! That special dish belongs on your menu forever!'
    }
  ];

  const MONSTER_DEFAULT_VISIT = {
    sparktail: GUESTS[0],
    emberwing: GUESTS[5],
    florasprout: GUESTS[2],
    aquafind: GUESTS[4]
  };

  function resolveGuest(guestId) {
    if (!guestId && guestId !== 0) return GUESTS[0];
    if (typeof guestId === 'object' && guestId.needs) return guestId;
    if (typeof guestId === 'number') return GUESTS[Math.max(0, Math.min(GUESTS.length - 1, guestId))] || GUESTS[0];
    const s = String(guestId).trim().toLowerCase();
    if (/^\d+$/.test(s)) return GUESTS[Math.max(0, Math.min(GUESTS.length - 1, +s))] || GUESTS[0];
    const byId = GUESTS.find(g => g.id.toLowerCase() === s);
    if (byId) return byId;
    if (MONSTER_DEFAULT_VISIT[s]) return MONSTER_DEFAULT_VISIT[s];
    return GUESTS.find(g => g.who === s) || GUESTS[0];
  }

  /* ---- Spoken English & mishearing vocabulary ---- */
  const FOOD_SYNONYMS = [
    ['strawberry', /\b(strawberries|strawberry|stawberries|stawberry|strawbery|berries|berry)\b/g],
    ['chocolate',  /\b(chocolates|chocolate|choclate|choco|cocoa)\b/g],
    ['potato',     /\b(potatoes|potatos|potato|patatoes|patato)\b/g],
    ['tomato',     /\b(tomatoes|tomatos|tomato|tamatoes|tamato)\b/g],
    ['carrot',     /\b(carrots|carrot|carots|carot|karrots|karrot|karet)\b/g],
    ['banana',     /\b(bananas|banana|bannanas|bannana|bananna)\b/g],
    ['orange',     /\b(oranges|orange|orenges|orenge)\b/g],
    ['lemon',      /\b(lemons|lemon|lemmons|lemmon|limon)\b/g],
    ['apple',      /\b(apples|apple|aples|aple|appel)\b/g],
    ['chilli',     /\b(chillies|chilli|chilies|chili|chilly|hot peppers|hot pepper|peppers|pepper)\b/g],
    ['cheese',     /\b(cheeses|cheese|cheeze|chees|chese)\b/g],
    ['bread',      /\b(breads|bread|bred|loaves|loaf|toasts|flour|flower)\b/g],
    ['honey',      /\b(honeys|honey|hunny|honny|hunni|hani)\b/g],
    ['water',      /\b(waters|water|watter)\b/g],
    ['milk',       /\b(milks|milk|melk)\b/g],
    ['rice',       /\b(rices|rice|ries)\b/g],
    ['fish',       /\b(fishes|fish|fich)\b/g],
    ['egg',        /\b(eggs|egg|egs|eg)\b/g]
  ];

  const FOOD_WORD_RE = '(strawberries|strawberry|stawberries|stawberry|strawbery|berries|berry|chocolates|chocolate|choclate|choco|cocoa|potatoes|potatos|potato|patatoes|patato|tomatoes|tomatos|tomato|tamatoes|tamato|carrots|carrot|carots|carot|karrots|karrot|karet|bananas|banana|bannanas|bannana|bananna|oranges|orange|orenges|orenge|lemons|lemon|lemmons|lemmon|limon|apples|apple|aples|aple|appel|chillies|chilli|chilies|chili|chilly|peppers|pepper|cheeses|cheese|cheeze|chees|chese|breads|bread|bred|loaf|flour|flower|honeys|honey|hunny|honny|hunni|hani|waters|water|watter|milks|milk|melk|rices|rice|ries|fishes|fish|fich|eggs|egg|egs|eg)';

  const NUM_WORDS = {
    a: 1, an: 1, one: 1, won: 1,
    two: 2, couple: 2,
    three: 3, tree: 3,
    four: 4, fore: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8, ate: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12
  };

  function cleanText(raw) {
    let s = String(raw || '').toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[^a-z0-9'? ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    /* Context-aware spoken homophones before food words: "to lemons", "too eggs", "for apples", "won egg", "rise" */
    s = s.replace(new RegExp('\\b(to|too)\\s+(of\\s+)?' + FOOD_WORD_RE, 'g'), 'two $3');
    s = s.replace(new RegExp('\\b(for|fore)\\s+' + FOOD_WORD_RE, 'g'), 'four $2');
    s = s.replace(new RegExp('\\b(won)\\s+' + FOOD_WORD_RE, 'g'), 'one $2');
    s = s.replace(new RegExp('\\b(tree|free)\\s+' + FOOD_WORD_RE, 'g'), 'three $2');
    s = s.replace(new RegExp('\\b(ate)\\s+' + FOOD_WORD_RE, 'g'), 'eight $2');
    s = s.replace(/\brise\b/g, 'rice');
    return s;
  }

  function findFoodsInText(clean) {
    const hits = [];
    for (const [id, re] of FOOD_SYNONYMS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(clean))) {
        hits.push({ id, index: m.index, raw: m[0], end: m.index + m[0].length });
      }
    }
    hits.sort((a, b) => a.index - b.index || (b.end - b.index) - (a.end - a.index));
    const filtered = [];
    let lastEnd = -1;
    for (const h of hits) {
      if (h.index < lastEnd) continue;
      filtered.push(h);
      lastEnd = h.end;
    }
    return filtered;
  }

  function parseAmountBefore(prefix, rawWord, foodId) {
    const p = prefix.replace(/\b(of|more|fresh|raw|warm|hot|cold|sweet|nice|big|small)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (/\b(a lot|lots|many|plenty|tons|heaps)\s*$/.test(p)) return 4;
    if (/\b(a little|little|a bit|bit|a pinch|pinch|a drop|drop|tiny bit)\s*$/.test(p)) return 0.5;
    if (/\b(some|a few|few|couple)\s*$/.test(p)) return 2;
    const numMatch = p.match(/\b(\d+|one|won|two|three|tree|four|fore|five|six|seven|eight|ate|nine|ten|eleven|twelve|a|an)\s*$/);
    if (numMatch) {
      const tok = numMatch[1];
      if (/^\d+$/.test(tok)) return Math.max(1, Math.min(20, +tok));
      if (NUM_WORDS[tok] !== undefined) return NUM_WORDS[tok];
    }
    const isPlural = /(ies|es|s)$/.test(rawWord) && !['cheese', 'rice'].includes(rawWord);
    if (isPlural) return 2;
    if (FOODS[foodId] && FOODS[foodId].mass && /\b(with|and)\s*$/.test(p) && rawWord !== 'bread' && rawWord !== 'cheese' && rawWord !== 'fish') return 1;
    return 1;
  }

  function extractOrderItems(clean) {
    const hits = findFoodsInText(clean);
    if (!hits.length) return [];
    const map = new Map();
    let prevEnd = 0;
    for (const h of hits) {
      const seg = clean.slice(prevEnd, h.index);
      const amt = parseAmountBefore(seg, h.raw, h.id);
      map.set(h.id, +( (map.get(h.id) || 0) + amt ).toFixed(2));
      prevEnd = h.end;
    }
    return [...map.entries()];
  }

  function extractDoSteps(clean) {
    const clauses = clean.split(/\b(?:and then|then|after that|and|,)\b/).map(s => s.trim()).filter(Boolean);
    const steps = [];
    const foods = [];

    for (const cl of clauses) {
      const fHits = findFoodsInText(cl);
      for (const f of fHits) if (!foods.includes(f.id)) foods.push(f.id);

      /* "put the cheese on the bread" / "layer honey on bread" */
      const putOn = cl.match(/\b(?:put|place|spread|lay|layer)\b(.+)\b(?:on|onto|over|top of)\b(.+)/);
      if (putOn) {
        const f1 = findFoodsInText(putOn[1]);
        const f2 = findFoodsInText(putOn[2]);
        if (f1.length && f2.length) {
          steps.push('put:' + f1[0].id + ':' + f2[0].id);
          continue;
        }
        if (/\bplate\b/.test(putOn[2])) { steps.push('plate'); continue; }
      }

      let matchedClause = false;
      if (/\b(cut|chop|slice|dice|peel|knife)\b/.test(cl)) {
        if (fHits.length) {
          for (const f of fHits) steps.push('cut:' + f.id);
        } else {
          steps.push('cut');
        }
        matchedClause = true;
      }
      if (/\b(blender|blend|smoothie|puree|crush)\b/.test(cl)) {
        steps.push('blend');
        matchedClause = true;
      } else if (/\b(mix|stir|whisk|shake|combine)\b/.test(cl)) {
        steps.push('mix');
        matchedClause = true;
      }
      if (/\b(bake|oven|roast|grill)\b/.test(cl) || (/\btoast\b/.test(cl) && (/\b(toast it|toast the|in the)\b/.test(cl) || /^toast\b/.test(cl)))) {
        steps.push('bake');
        matchedClause = true;
      } else if (/\b(heat|warm|boil|simmer|stove|pot)\b/.test(cl) || /\bcook\b/.test(cl) || /\bmake it (hot|warm)\b/.test(cl)) {
        steps.push('heat');
        matchedClause = true;
      }
      if (/\b(cool|chill|freeze|ice\s*box|fridge)\b/.test(cl) || /\b(add|put|with)\s+(some\s+)?ice\b/.test(cl) || /\bmake it cold\b/.test(cl) || /^ice\b/.test(cl)) {
        steps.push('cool');
        matchedClause = true;
      }
      if (!matchedClause) {
        if (/\b(in|into|to|use)\s+(a\s+|the\s+)?cup\b/.test(cl) || /^cup$/.test(cl)) steps.push('cup');
        else if (/\b(in|into|to|use)\s+(a\s+|the\s+)?bowl\b/.test(cl) || /^bowl$/.test(cl)) steps.push('bowl');
        else if (/\b(on|onto|to|use)\s+(a\s+|the\s+)?plate\b/.test(cl) || /^plate$/.test(cl)) steps.push('plate');
      }
    }
    return { steps, foods };
  }

  function extractServeName(raw, clean) {
    const orig = String(raw || '').trim().replace(/[.!?]+$/g, '').trim();
    const patterns = [
      /^(?:here\s+is|here's|here\s+are|here\s+you\s+go[,!]?\s*(?:here\s+is)?|here\s+you\s+are[,!]?\s*(?:here\s+is)?)\s+(?:your\s+|a\s+|an\s+|some\s+|the\s+|my\s+)?(.+)$/i,
      /^(?:this\s+is\s+called|it\s+is\s+called|it's\s+called|i\s+call\s+(?:it|this)|named)\s+(.+)$/i,
      /^(?:this\s+is|i\s+made\s+you|i\s+made|i\s+cooked\s+you|i\s+cooked|try\s+my|try\s+this|enjoy\s+your|enjoy\s+this|have\s+some|have\s+a)\s+(?:your\s+|a\s+|an\s+|some\s+|the\s+|my\s+)?(.+)$/i,
      /^(.+?)\s+for\s+you$/i
    ];
    for (const re of patterns) {
      const m = orig.match(re);
      if (m && m[1]) {
        const n = m[1].replace(/\s*,?\s*please$/i, '').replace(/^(a|an|some|your|my|the)\s+/i, '').trim();
        if (n && !/^(it|this|you|meal|food|dish)$/i.test(n)) return cap(n);
      }
    }
    if (/^(here\s+you\s+(go|are)|serve(\s+it)?|eat\s+it|try\s+it|for\s+you|bon\s+appetit)$/i.test(clean.replace(/\?/g, ''))) {
      return '';
    }
    return '';
  }

  function detectQuestionTopic(clean, foods) {
    if (/\b(can't|cannot|not eat|not have|allerg|don't like|do not like|hate|bad for|never eat)\b/.test(clean)) return 'dislike';
    if (/\b(can you|are you allowed|okay for you|make you sneeze)\b/.test(clean) && foods.length) return 'can';
    if (foods.length && /\b(like|love|want|eat|drink|have|about)\b/.test(clean)) return 'like';
    if (/\b(hot|warm|cold|cool|ice|icy|heat)\b/.test(clean)) return 'temp';
    if (/\b(hungry|thirsty|drink|soup|eat|meal|snack|tummy)\b/.test(clean)) return 'hunger';
    if (/\b(spicy|chilli|hot pepper|fire)\b/.test(clean)) return 'spicy';
    if (/\b(sweet|sugar|dessert)\b/.test(clean)) return 'sweet';
    if (/\b(sour|tangy)\b/.test(clean)) return 'sour';
    if (/\b(salty|salt|savoury|savory)\b/.test(clean)) return 'salty';
    if (/\b(crunchy|crispy|soft|smooth|hard|chewy)\b/.test(clean)) return 'texture';
    if (/\b(feel|matter|wrong|hurt|throat|how are you|why)\b/.test(clean)) return 'feel';
    if (foods.length) return 'like';
    return 'open';
  }

  /*
   * CafeSim.hear(text)
   * Returns { kind: 'question' | 'order' | 'do' | 'serve', ... } or null.
   */
  function hear(text) {
    if (typeof text !== 'string' || !text.trim()) return null;
    const raw = text.trim();
    const hasQMark = /\?\s*$/.test(raw);
    const clean = cleanText(raw);
    const noQ = clean.replace(/\?/g, '').trim();
    if (!noQ) return null;

    /* 1. Serving & naming the dish */
    const isServe = !hasQMark && (
      /^(here\s+is|here's|here\s+are|here\s+you\s+go|here\s+you\s+are|this\s+is\s+(my|your|a|an|the|called)|it\s+is\s+called|it's\s+called|i\s+call\s+(it|this)|i\s+(made|cooked)\s+(you|this|a|an|some)|try\s+(my|this)|enjoy\s+(your|this)|bon\s+appetit)\b/.test(noQ) ||
      /^serve(\s+(it|this|the\s+dish|the\s+food|now))?$/.test(noQ) ||
      /\bfor\s+you$/.test(noQ) && !/^(can|could|do|what)\b/.test(noQ)
    );
    if (isServe) {
      const name = extractServeName(raw, noQ);
      const words = name.split(/\s+/).filter(w => w.length > 1);
      const good = words.length >= 2 || (words.length === 1 && words[0].length >= 4 && !FOODS[words[0].toLowerCase()]);
      return { kind: 'serve', name, good, text: raw };
    }

    /* 2. Asking the guest a question (careful not to catch "Can I have..." or "Can you give me...") */
    const isHelperAsk =
      /^(can|could|may)\s+i\s+(have|get|take|use|order)\b/.test(noQ) ||
      /\b(give|bring|pass|hand|fetch|get)\s+me\b/.test(noQ) ||
      /^(i\s+want|i\s+need|i'd\s+like|i\s+would\s+like|please\s+(give|bring|add|get))\b/.test(noQ);

    const looksLikeQuestion = !isHelperAsk && (
      /^(do|does|can|could|would|will|are|is|should|what|which|why|how|who|any)\b/.test(noQ) ||
      /\b(do|can|would|are)\s+you\b/.test(noQ) ||
      /\byou\s+(like|want|eat|drink|need|feel|prefer|love|hate)\b/.test(noQ) ||
      (hasQMark && !/\bplease$/.test(noQ))
    );
    if (looksLikeQuestion) {
      const foods = findFoodsInText(noQ).map(h => h.id);
      const topic = detectQuestionTopic(noQ, foods);
      return { kind: 'question', topic, foods, text: raw };
    }

    /* 3. Telling the kitchen what to do */
    const startsLikeOrder =
      isHelperAsk ||
      /^(add|more)\b/.test(noQ) && findFoodsInText(noQ).length > 0 ||
      /^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+|some|a\s+lot\s+of|lots\s+of|a\s+little)\b/.test(noQ) && findFoodsInText(noQ).length > 0;

    if (!startsLikeOrder) {
      const d = extractDoSteps(noQ);
      if (d.steps.length) {
        const firstAct = d.steps[0].split(':')[0];
        return { kind: 'do', steps: d.steps, action: firstAct, foods: d.foods, text: raw };
      }
    }

    /* 4. Asking the helper for food (or adding food to fix a dish) */
    const items = extractOrderItems(noQ);
    if (items.length) {
      /* Check if child combined an order with a trailing kitchen command, e.g. "add some milk and mix it" */
      const add = /^(add|more|put\s+in|plus)\b/.test(noQ) || /\bmore\b/.test(noQ);
      return { kind: 'order', items, add, text: raw };
    }

    /* Catch trailing kitchen actions even when phrased softly, e.g. "add some ice please" */
    const dFallback = extractDoSteps(noQ);
    if (dFallback.steps.length) {
      return { kind: 'do', steps: dFallback.steps, action: dFallback.steps[0].split(':')[0], foods: dFallback.foods, text: raw };
    }

    return null;
  }

  /* ---- Guest truthful Q&A (every possible line is finite & clean for voice files) ---- */
  const FOOD_ANSWERS = {
    noMilk: f => f === 'milk'
      ? 'No! I can\'t have milk. It makes me sneeze!'
      : 'No, ' + f + ' has milk in it, and milk makes me sneeze!',
    noFish: () => 'No thank you! I don\'t eat fish. I like plants and fruit!',
    noChilli: () => 'No chilli, please! Spicy food hurts my tongue.',
    yesChilli: () => 'Yes! I love chilli to make it spicy — just not ten chillies!',
    sourCareful: () => 'Lemon is nice only if you add honey so it is not too sour!',
    noSweet: () => 'Not today, thank you! I want a savoury dinner, not sweet food.',
    noVegDrink: () => 'Not in my drink! I want fruit, milk, honey or chocolate in my cup.',
    yesFood: f => 'Yes, I like ' + f + '!',
    okayFood: f => cap(f) + ' is fine with me!'
  };

  const TOPIC_ANSWERS = {
    tempHot: 'Yes, please! I want something nice and hot.',
    tempCold: 'I want something cold and refreshing, please!',
    tempNotCold: 'Not cold, please — cold things make me shiver! Warm is best.',
    tempAny: 'Warm or cool is fine — surprise me with something tasty!',
    hungerDrink: 'I\'m thirsty! I would love a nice drink in a cup.',
    hungerSoup: 'We would love a hot soup or stew in a bowl!',
    hungerSore: 'My throat hurts, so a hot drink or a smooth hot soup feels best.',
    hungerBig: 'I\'m very hungry! Please cook something filling for me.',
    hungerAny: 'A tasty drink, soup or meal would make me very happy!',
    spicyYes: 'Yes! Please put some chilli in it to make it spicy.',
    spicyNo: 'No spicy food for me, please! Keep it gentle.',
    spicyMild: 'Only a tiny bit, or none at all, please.',
    sweetYes: 'Yes, I would love something sweet today!',
    sweetNo: 'No thank you — I want a savoury meal today, not sweet.',
    sweetSome: 'A little sweetness from fruit or honey is very nice!',
    sourCareful: 'Not too sour, please! Balance lemon with something sweet.',
    sourOkay: 'A little fruity tang is delicious!',
    saltyYes: 'Yes, a savoury dinner with fish, rice, bread or vegetables sounds great!',
    saltyLow: 'No salty food in my sweet drink, please!',
    saltyOkay: 'A little savoury flavour is fine!',
    texCrunchy: 'Yes! Please bake it or make it nice and crunchy!',
    texSoft: 'Nothing crunchy, please! My throat needs something soft or liquid.',
    texOkay: 'Soft or crunchy is fine with me!'
  };

  function ask(guestId, text) {
    const g = resolveGuest(guestId);
    const N = g.needs;
    const clean = cleanText(text || '');
    const foods = findFoodsInText(clean).map(h => h.id);
    const topic = detectQuestionTopic(clean, foods);

    if (topic === 'dislike') {
      return { says: g.secretSay, helped: true, secret: true, topic };
    }

    if (foods.length) {
      const f = foods[0];
      const F = FOODS[f];
      if (N.noMilk && F.hasMilk) return { says: FOOD_ANSWERS.noMilk(f), helped: true, secret: true, topic: 'can' };
      if (N.noFish && F.isMeatOrFish) return { says: FOOD_ANSWERS.noFish(), helped: true, secret: true, topic: 'can' };
      if (f === 'chilli') {
        if (N.minSpicy) return { says: FOOD_ANSWERS.yesChilli(), helped: true, secret: false, topic: 'spicy' };
        if (N.maxSpicy !== undefined && N.maxSpicy <= 0.5) return { says: FOOD_ANSWERS.noChilli(), helped: true, secret: g.secretKey === 'noSpicy', topic: 'spicy' };
      }
      if (f === 'lemon' && N.maxSour !== undefined && N.maxSour <= 1.85) {
        return { says: FOOD_ANSWERS.sourCareful(), helped: true, secret: g.secretKey === 'sour', topic: 'sour' };
      }
      if (N.maxSweet !== undefined && N.maxSweet <= 1.0 && F.sweet >= 1.5) {
        return { says: FOOD_ANSWERS.noSweet(), helped: true, secret: g.secretKey === 'noSweet', topic: 'sweet' };
      }
      if (N.noVegDrink && F.vegetable) {
        return { says: FOOD_ANSWERS.noVegDrink(), helped: true, secret: true, topic: 'like' };
      }
      const likesIt =
        (N.isDrink && (F.liquid >= 0.4 || F.fruit || f === 'honey' || f === 'chocolate')) ||
        (N.minFilling && F.filling >= 1.0) ||
        (N.fruitOrHoney && (F.fruit || f === 'honey')) ||
        (N.vegOrFish && (F.vegetable || F.isMeatOrFish)) ||
        (N.savoury && (F.salty >= 0.5 || F.vegetable || f === 'rice' || f === 'egg')) ||
        (N.minSweet && F.sweet >= 1.4) ||
        N.surprise || N.hot;
      return { says: likesIt ? FOOD_ANSWERS.yesFood(f) : FOOD_ANSWERS.okayFood(f), helped: true, secret: false, topic: 'like' };
    }

    if (topic === 'temp') {
      if (N.hot) return { says: TOPIC_ANSWERS.tempHot, helped: true, secret: false, topic };
      if (N.cold) return { says: TOPIC_ANSWERS.tempCold, helped: true, secret: false, topic };
      if (N.noCold) return { says: TOPIC_ANSWERS.tempNotCold, helped: true, secret: true, topic };
      return { says: TOPIC_ANSWERS.tempAny, helped: true, secret: false, topic };
    }

    if (topic === 'hunger') {
      if (g.id === 'v3') return { says: TOPIC_ANSWERS.hungerSore, helped: true, secret: false, topic };
      if (N.isDrink) return { says: TOPIC_ANSWERS.hungerDrink, helped: true, secret: false, topic };
      if (N.soupOrStew) return { says: TOPIC_ANSWERS.hungerSoup, helped: true, secret: false, topic };
      if (N.minFilling) return { says: TOPIC_ANSWERS.hungerBig, helped: true, secret: false, topic };
      return { says: TOPIC_ANSWERS.hungerAny, helped: true, secret: false, topic };
    }

    if (topic === 'spicy') {
      if (N.minSpicy) return { says: TOPIC_ANSWERS.spicyYes, helped: true, secret: false, topic };
      if (N.maxSpicy !== undefined && N.maxSpicy <= 0.5) return { says: TOPIC_ANSWERS.spicyNo, helped: true, secret: g.secretKey === 'noSpicy', topic };
      return { says: TOPIC_ANSWERS.spicyMild, helped: true, secret: false, topic };
    }

    if (topic === 'sweet') {
      if (N.minSweet) return { says: TOPIC_ANSWERS.sweetYes, helped: true, secret: false, topic };
      if (N.maxSweet !== undefined && N.maxSweet <= 1.0) return { says: TOPIC_ANSWERS.sweetNo, helped: true, secret: g.secretKey === 'noSweet', topic };
      if (N.fruitOrHoney) return { says: TOPIC_ANSWERS.sweetSome, helped: true, secret: false, topic };
      return { says: TOPIC_ANSWERS.sweetSome, helped: true, secret: false, topic };
    }

    if (topic === 'sour') {
      if (N.maxSour !== undefined && N.maxSour <= 1.85) return { says: TOPIC_ANSWERS.sourCareful, helped: true, secret: g.secretKey === 'sour', topic };
      return { says: TOPIC_ANSWERS.sourOkay, helped: true, secret: false, topic };
    }

    if (topic === 'salty') {
      if (N.isDrink && N.maxSalty !== undefined && N.maxSalty <= 1.2) return { says: TOPIC_ANSWERS.saltyLow, helped: true, secret: false, topic };
      if (N.savoury || N.minFilling) return { says: TOPIC_ANSWERS.saltyYes, helped: true, secret: false, topic };
      return { says: TOPIC_ANSWERS.saltyOkay, helped: true, secret: false, topic };
    }

    if (topic === 'texture') {
      if (N.crunchy) return { says: TOPIC_ANSWERS.texCrunchy, helped: true, secret: false, topic };
      if (N.noCrunchy || N.softOrLiquid) return { says: TOPIC_ANSWERS.texSoft, helped: true, secret: false, topic };
      return { says: TOPIC_ANSWERS.texOkay, helped: true, secret: false, topic };
    }

    return { says: g.hello, helped: false, secret: false, topic: 'feel' };
  }

  function answer(guestId, text) {
    return ask(guestId, text).says;
  }

  /* ---- Colour mixing helper ---- */
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const h = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function normalizeItems(items) {
    const counts = {};
    if (!items) return counts;
    if (Array.isArray(items)) {
      for (const entry of items) {
        if (Array.isArray(entry)) {
          const id = String(entry[0] || '').toLowerCase();
          const n = Number(entry[1] ?? 1);
          if (FOODS[id] && n > 0) counts[id] = +((counts[id] || 0) + n).toFixed(2);
        } else if (typeof entry === 'string') {
          const id = entry.toLowerCase();
          if (FOODS[id]) counts[id] = +((counts[id] || 0) + 1).toFixed(2);
        } else if (entry && typeof entry === 'object') {
          const id = String(entry.id || entry.food || '').toLowerCase();
          const n = Number(entry.count ?? entry.amount ?? entry.n ?? 1);
          if (FOODS[id] && n > 0) counts[id] = +((counts[id] || 0) + n).toFixed(2);
        }
      }
    } else if (typeof items === 'object') {
      for (const k of Object.keys(items)) {
        const id = k.toLowerCase();
        const n = Number(items[k]);
        if (FOODS[id] && n > 0) counts[id] = +((counts[id] || 0) + n).toFixed(2);
      }
    }
    return counts;
  }

  function normalizeStepToken(step) {
    if (!step) return [];
    const s = String(step).trim().toLowerCase();
    if (/^(mix|stir|whisk)$/.test(s)) return ['mix'];
    if (/^(blend|blender|smoothie|puree)$/.test(s)) return ['blend'];
    if (/^(heat|pot|boil|cook|warm|stove)$/.test(s)) return ['heat'];
    if (/^(cool|ice|icebox|ice box|chill|freeze|cold)$/.test(s)) return ['cool'];
    if (/^(bake|oven|toast|roast)$/.test(s)) return ['bake'];
    if (/^(burn|burnt)$/.test(s)) return ['bake', 'bake'];
    if (/^(cup|bowl|plate)$/.test(s)) return [s];
    if (/^cut(:[a-z]+)?$/.test(s)) return [s];
    if (/^(put|on|stack):[a-z]+:[a-z]+$/.test(s)) return ['put:' + s.split(':').slice(1).join(':')];
    const parsed = extractDoSteps(cleanText(s));
    return parsed.steps;
  }

  /*
   * CafeSim.dish(items, steps)
   * Works out all emergent facts of the dish from ingredients, amounts, and ordered kitchen steps.
   */
  function dish(items, steps = []) {
    const counts = normalizeItems(items);
    const normItems = Object.entries(counts);
    const normSteps = [];
    for (const st of (Array.isArray(steps) ? steps : [steps])) {
      normSteps.push(...normalizeStepToken(st));
    }

    const totalCount = +normItems.reduce((a, [, n]) => a + n, 0).toFixed(2);
    const distinctCount = normItems.length;

    if (totalCount <= 0) {
      return {
        empty: true, items: [], counts: {}, steps: normSteps,
        totalCount: 0, distinctCount: 0,
        sweet: 0, sour: 0, salty: 0, spicy: 0, filling: 0,
        temp: 'room', hot: false, cold: false,
        mixed: false, blended: false, cooked: false, baked: false, burnt: false,
        cut: false, cutFoods: [], stacked: false, layers: [],
        eggHard: false, melted: false,
        rawBad: false, rawEgg: false, rawFoods: [],
        soft: false, crunchy: false,
        isDrink: false, isSoup: false,
        hasMilk: false, isMeatOrFish: false, hasFruit: false, hasVeg: false, hasHoney: false,
        tooMuch: false, extremeSpicy: false, plainWater: false,
        colour: '#e8dcc8', color: '#e8dcc8', vessel: 'plate'
      };
    }

    let temp = 'room', hot = false, cold = false;
    let mixed = false, blended = false, cooked = false, baked = false, bakeCount = 0, burnt = false;
    let cut = false, stacked = false, explicitVessel = '';
    const cutFoods = [];
    const layers = [];

    let eggState = counts.egg ? 'raw' : 'none';
    let cheeseSoft = false, chocSoft = false;
    const crunchySet = new Set();
    const softSet = new Set();
    const rawSet = new Set();

    for (const [id] of normItems) {
      const F = FOODS[id];
      if (F.crunchy) crunchySet.add(id);
      if (F.soft) softSet.add(id);
      if (F.needsCooking) rawSet.add(id);
    }

    /* Execute kitchen steps in exact chronological order */
    for (const op of normSteps) {
      if (op === 'mix') {
        mixed = true;
      } else if (op.startsWith('cut')) {
        cut = true;
        const target = op.split(':')[1];
        if (target && counts[target]) {
          if (!cutFoods.includes(target)) cutFoods.push(target);
        } else {
          for (const [id] of normItems) {
            if (!FOODS[id].liquid || FOODS[id].fruit || FOODS[id].vegetable) {
              if (!cutFoods.includes(id)) cutFoods.push(id);
            }
          }
        }
      } else if (op.startsWith('put:')) {
        const [, a, b] = op.split(':');
        stacked = true;
        layers.push([a, b]);
      } else if (op === 'blend') {
        blended = true;
        mixed = true;
        crunchySet.clear();
        for (const [id] of normItems) softSet.add(id);
      } else if (op === 'heat') {
        temp = 'hot'; hot = true; cold = false; cooked = true;
        rawSet.clear();
        if (counts.egg) eggState = 'hard';
        if (counts.cheese) { cheeseSoft = true; softSet.add('cheese'); }
        if (counts.chocolate) { chocSoft = true; softSet.add('chocolate'); }
        crunchySet.delete('apple');
        crunchySet.delete('carrot');
        for (const k of ['potato', 'rice', 'fish', 'carrot', 'apple', 'tomato']) {
          if (counts[k]) softSet.add(k);
        }
      } else if (op === 'bake') {
        bakeCount++;
        temp = 'hot'; hot = true; cold = false; cooked = true; baked = true;
        rawSet.clear();
        if (counts.egg) eggState = 'hard';
        if (counts.cheese) cheeseSoft = true;
        if (counts.chocolate) chocSoft = true;
        for (const k of ['bread', 'potato', 'cheese', 'fish', 'apple', 'carrot', 'rice']) {
          if (counts[k]) crunchySet.add(k);
        }
        if (blended && (counts.bread || counts.egg || counts.rice || counts.potato)) {
          crunchySet.add('crust');
        }
        if (bakeCount >= 2) burnt = true;
      } else if (op === 'cool') {
        temp = 'cold'; cold = true; hot = false;
        cheeseSoft = false;
        chocSoft = false;
      } else if (op === 'cup' || op === 'bowl' || op === 'plate') {
        explicitVessel = op;
      }
    }

    /* Raw taste sums and balanced intensity scores */
    const denom = Math.max(1.6, totalCount * 0.75);
    let sumSweet = 0, sumSour = 0, sumSalty = 0, sumSpicy = 0, filling = 0, liquidScore = 0;
    let hasMilk = false, isMeatOrFish = false, hasFruit = false, hasVeg = false;
    let rSum = 0, gSum = 0, bSum = 0, wSum = 0;

    for (const [id, n] of normItems) {
      const F = FOODS[id];
      sumSweet += F.sweet * n;
      sumSour += F.sour * n;
      sumSalty += F.salty * n;
      sumSpicy += F.spicy * n;
      filling += F.filling * n;
      liquidScore += F.liquid * n;
      if (F.hasMilk) hasMilk = true;
      if (F.isMeatOrFish) isMeatOrFish = true;
      if (F.fruit) hasFruit = true;
      if (F.vegetable && id !== 'chilli') hasVeg = true;

      const [cr, cg, cb] = hexToRgb(F.colour);
      const cw = n * (id === 'water' ? 0.32 : id === 'milk' ? 0.72 : 1.25);
      rSum += cr * cw; gSum += cg * cw; bSum += cb * cw; wSum += cw;
    }

    if (blended) {
      for (const [id, n] of normItems) {
        if (FOODS[id].fruit || FOODS[id].vegetable || id === 'egg') liquidScore += n * 0.65;
      }
    }
    if (hot && counts.chocolate && (counts.milk || counts.water)) {
      liquidScore += counts.chocolate * 0.7;
    }

    const rawSweet = sumSweet / denom;
    const rawSour = sumSour / denom;
    const rawSalty = sumSalty / denom;
    let rawSpicy = sumSpicy / denom;

    /* Milk, cheese and honey genuinely soothe capsaicin heat */
    const sootheUnits = (counts.milk || 0) + (counts.cheese || 0) * 0.8 + (counts.honey || 0) * 0.6;
    if (rawSpicy > 0 && sootheUnits > 0) {
      rawSpicy = Math.max(0.11, rawSpicy - sootheUnits * 0.35);
    }
    const chilliN = counts.chilli || 0;
    if (chilliN >= 5) rawSpicy += (chilliN - 3) * 0.6;

    /* Sweetness tempers sharp sourness (lemonade / honey-lemon tea) and vice versa */
    const sour = +(Math.max(rawSour * 0.18, rawSour - rawSweet * 0.65)).toFixed(2);
    const sweet = +(Math.max(rawSweet * 0.25, rawSweet - rawSour * 0.25)).toFixed(2);
    const salty = +rawSalty.toFixed(2);
    const spicy = +rawSpicy.toFixed(2);
    filling = +filling.toFixed(2);

    /* Form classification: drink vs soup vs solid dish */
    const hasHeavySolid = !!(counts.bread || counts.rice || counts.potato || counts.fish);
    const hasSavouryFood = !!(counts.fish || counts.potato || counts.tomato || counts.carrot || counts.rice || counts.cheese || counts.egg);
    const drinkOnlyFoods = normItems.every(([id]) =>
      ['water', 'milk', 'lemon', 'orange', 'honey', 'chocolate', 'chilli'].includes(id) ||
      (cutFoods.includes(id) && FOODS[id].fruit && (counts.water || counts.milk))
    );

    let isDrink = false;
    let isSoup = false;

    if (blended && !baked) {
      const soupLike = (counts.fish || counts.potato || counts.rice || counts.bread || counts.cheese || counts.tomato) &&
        (hot || counts.fish || counts.potato || counts.rice || counts.bread || counts.cheese || (counts.tomato && !hasFruit));
      const hotVegSoup = hot && counts.carrot && !hasFruit && sweet < 1.0;
      if (soupLike || hotVegSoup) isSoup = true;
      else isDrink = true;
    } else if (!baked) {
      if (hot && (counts.water || counts.milk || counts.tomato >= 2) && hasSavouryFood && !(counts.chocolate && !counts.tomato && !counts.fish && !counts.potato)) {
        isSoup = true;
      } else if (drinkOnlyFoods && liquidScore >= 0.7 && !hasHeavySolid) {
        isDrink = true;
      }
    }

    const rawFoods = [...rawSet];
    const rawEgg = rawSet.has('egg');
    const rawBad = rawFoods.length > 0;
    const crunchy = crunchySet.size > 0;
    const soft = !crunchy && !rawBad && (isDrink || isSoup || blended || cooked || normItems.every(([id]) => softSet.has(id)));
    const eggHard = eggState === 'hard';
    const melted = cheeseSoft || chocSoft;
    const tooMuch = totalCount > 14 || distinctCount > 7 || filling > 8.8;
    const extremeSpicy = chilliN >= 5 || spicy > 3.55;
    const plainWater = distinctCount === 1 && !!counts.water;

    const mixedHex = burnt
      ? '#3d2b1f'
      : wSum > 0 ? rgbToHex(rSum / wSum, gSum / wSum, bSum / wSum) : '#e8dcc8';

    const vessel = explicitVessel || (isDrink ? 'cup' : isSoup ? 'bowl' : 'plate');

    return {
      empty: false,
      items: normItems,
      counts,
      steps: normSteps,
      totalCount,
      distinctCount,
      sweet, sour, salty, spicy, filling,
      temp, hot, cold,
      mixed, blended, cooked, baked, burnt,
      cut, cutFoods, stacked, layers,
      eggHard, melted,
      rawBad, rawEgg, rawFoods,
      soft, crunchy,
      isDrink, isSoup,
      hasMilk,
      isMeatOrFish,
      hasFruit,
      hasVeg,
      hasHoney: !!counts.honey,
      tooMuch,
      extremeSpicy,
      plainWater,
      liquidLevel: +Math.min(1, liquidScore / 3.2).toFixed(2),
      colour: mixedHex,
      color: mixedHex,
      vessel
    };
  }

  /* Fixed reaction sentences so every single line can be voiced in lines() */
  const REACTIONS = {
    empty:        'There is nothing here! Please cook something for me.',
    too_much:     'Whoa! That is way too much food piled together!',
    burnt:        'Cough, cough! Oh no, it\'s burnt and smoky!',
    fire:         'WHOOSH! That\'s way too many chillies — I\'m breathing fire!',
    raw_egg_drink:'Yuck! There is a raw egg in my drink! Please heat or bake eggs.',
    raw_egg:      'Ooh, the egg is still raw! Please heat it or bake it.',
    raw_fish:     'Oh! The fish is still raw! Please heat it or bake it.',
    raw_potato:   'Crunch? Ouch, the potato is still raw! Please heat or bake it.',
    raw_rice:     'The rice is hard and raw! Please cook it in the pot or oven.',
    no_milk:      'Achoo! Excuse me! There is milk in this, and milk makes me sneeze!',
    no_fish:      'Oh! I don\'t eat fish. Could you make it without fish, please?',
    shiver:       'B-b-brrr! It\'s too cold for me! I\'m shivering!',
    too_cold:     'Brrr! It\'s too cold for me! Please heat it up.',
    too_hot:      'Phew! It\'s too hot for me! Please cool it down.',
    too_spicy:    'Whoa! It\'s too spicy for me!',
    not_spicy:    'Hmm, it\'s not spicy enough for me! Add a little chilli, please.',
    too_sour:     'Ooh! It\'s too sour for me!',
    too_sweet:    'Oh! It\'s too sweet for me!',
    not_sweet:    'It\'s not sweet enough! Could you add some fruit or honey?',
    too_salty:    'Oh! It\'s too salty for me!',
    too_crunchy:  'Ouch! It\'s too crunchy for my sore throat! Make it smooth or soft.',
    not_crunchy:  'Hmm, it\'s too soft! I wanted something crunchy from the oven.',
    too_dry:      'It\'s too dry! I\'m thirsty for a drink in a cup.',
    not_soup:     'It\'s too dry! We wanted a hot soup or stew in a bowl.',
    plain_water:  'Just plain water? Please mix in some fruit, honey or milk!',
    veg_drink:    'Ugh, vegetables in my cold drink? Fruit, milk or honey, please!',
    too_small:    'It\'s too small! I\'m still hungry for something more filling.',
    need_fruit:   'Florasprout is looking for some fruit or honey in our dish!',
    need_veg_fish:'Aquafind is looking for some vegetables or fish in our soup!',
    need_savoury: 'I wanted a real savoury dinner, not just a plain snack!',
    need_surprise:'Please use at least two foods and cook, blend or mix something special!'
  };

  function goodServe(text, d) {
    if (!text) return false;
    const h = hear(text);
    if (h && h.kind === 'serve' && h.good) return true;
    const w = cleanText(text).split(/\s+/).filter(x => x.length > 2);
    return w.length >= 2 && (!d || !d.empty);
  }

  /*
   * CafeSim.taste(guestId, dishObj, extra?)
   * Compares real dish facts against the guest's needs and hidden facts.
   * Returns { happy, stars, says, why, gag }.
   */
  function taste(guestId, dishInput, extra) {
    const g = resolveGuest(guestId);
    const N = g.needs;
    const d = (dishInput && typeof dishInput.totalCount === 'number')
      ? dishInput
      : dish(dishInput && dishInput.items ? dishInput.items : dishInput, dishInput && dishInput.steps ? dishInput.steps : []);

    const fail = (why, gag = '') => ({
      happy: false,
      stars: 0,
      says: REACTIONS[why] || REACTIONS.empty,
      why,
      gag
    });

    /* Universal physical & culinary checks first */
    if (d.empty) return fail('empty');
    if (d.burnt) return fail('burnt', 'smoke');
    if (d.extremeSpicy) return fail('fire', 'fire');
    if (d.tooMuch) return fail('too_much');
    if (d.rawEgg && (d.isDrink || d.blended)) return fail('raw_egg_drink', 'face');
    if (d.rawEgg) return fail('raw_egg', 'face');
    if (d.rawFoods.includes('fish')) return fail('raw_fish', 'face');
    if (d.rawFoods.includes('potato')) return fail('raw_potato', 'face');
    if (d.rawFoods.includes('rice')) return fail('raw_rice', 'face');

    /* Hidden dietary / monster body reactions */
    if (N.noMilk && d.hasMilk) return fail('no_milk', 'sneeze');
    if (N.noFish && d.isMeatOrFish) return fail('no_fish', 'face');
    if ((N.noCold || g.who === 'sparktail' || g.withWho === 'sparktail') && d.cold) return fail('shiver', 'shiver');

    /* Temperature checks */
    if (N.hot && !d.hot) return fail('too_cold', g.who === 'sparktail' ? 'shiver' : '');
    if (N.cold && d.hot) return fail('too_hot');
    if (N.cold && !d.cold) return fail('too_hot');

    /* Form & texture checks */
    if (N.noPlainWater && d.plainWater) return fail('plain_water');
    if (N.isDrink && !d.isDrink) return fail('too_dry');
    if (N.soupOrStew && !(d.isSoup || (d.hot && d.liquidLevel >= 0.35 && !d.crunchy))) return fail('not_soup');
    if (N.noVegDrink && d.hasVeg) return fail('veg_drink', 'face');
    if (N.noCrunchy && d.crunchy) return fail('too_crunchy');
    if (N.softOrLiquid && !(d.soft || d.isDrink || d.isSoup)) return fail('too_crunchy');
    if (N.crunchy && !d.crunchy) return fail('not_crunchy');

    /* Taste balance checks ("It's too ...") */
    if (N.maxSpicy !== undefined && d.spicy > N.maxSpicy) return fail('too_spicy', g.who === 'emberwing' ? 'fire' : 'face');
    if (N.minSpicy !== undefined && d.spicy < N.minSpicy) return fail('not_spicy');
    if (N.maxSour !== undefined && d.sour > N.maxSour) return fail('too_sour', 'face');
    if (N.maxSweet !== undefined && d.sweet > N.maxSweet) return fail('too_sweet');
    if (N.minSweet !== undefined && d.sweet < N.minSweet) return fail('not_sweet');
    if (N.maxSalty !== undefined && d.salty > N.maxSalty) return fail('too_salty');

    /* Hunger & special ingredient checks */
    if (N.minFilling !== undefined && d.filling < N.minFilling) return fail('too_small');
    if (N.fruitOrHoney && !(d.hasFruit || d.hasHoney)) return fail('need_fruit');
    if (N.vegOrFish && !(d.hasVeg || d.isMeatOrFish)) return fail('need_veg_fish');
    if (N.savoury && !(d.salty >= 0.35 || d.hasVeg || d.isMeatOrFish)) return fail('need_savoury');
    if (N.surprise && (d.distinctCount < 2 || d.steps.length < 1 || d.plainWater)) return fail('need_surprise');

    /* Happy guest! Compute stars */
    const hasBonus = !!(g.bonus && g.bonus(d));
    let stars;
    if (extra && (extra.helped !== undefined || extra.asked !== undefined || extra.named !== undefined || extra.served !== undefined)) {
      const s2 = (extra.helped || extra.asked) ? 1 : 0;
      const s3 = (extra.named || (typeof extra.served === 'string' ? goodServe(extra.served, d) : extra.served)) ? 1 : 0;
      stars = 1 + s2 + s3;
    } else {
      stars = hasBonus ? 3 : 2;
    }

    return {
      happy: true,
      stars,
      says: hasBonus ? g.greatSays : g.happySays,
      why: 'happy',
      gag: 'cheer'
    };
  }

  /* Complete deterministic list of every spoken sentence in CafeSim */
  function lines() {
    const out = new Set();
    for (const g of GUESTS) {
      out.add(g.hello);
      out.add(g.secretSay);
      out.add(g.happySays);
      out.add(g.greatSays);
    }
    for (const k of Object.keys(TOPIC_ANSWERS)) out.add(TOPIC_ANSWERS[k]);
    for (const k of Object.keys(REACTIONS)) out.add(REACTIONS[k]);
    out.add(FOOD_ANSWERS.noFish());
    out.add(FOOD_ANSWERS.noChilli());
    out.add(FOOD_ANSWERS.yesChilli());
    out.add(FOOD_ANSWERS.sourCareful());
    out.add(FOOD_ANSWERS.noSweet());
    out.add(FOOD_ANSWERS.noVegDrink());
    for (const f of FOOD_KEYS) {
      out.add(FOOD_ANSWERS.yesFood(f));
      out.add(FOOD_ANSWERS.okayFood(f));
      if (FOODS[f].hasMilk) out.add(FOOD_ANSWERS.noMilk(f));
    }
    return [...out];
  }

  const CafeSim = {
    FOODS,
    FOOD_KEYS,
    KITCHEN,
    GUESTS,
    REACTIONS,
    hear,
    ask,
    answer,
    dish,
    taste,
    goodServe,
    resolveGuest,
    lines
  };

  root.CafeSim = CafeSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = CafeSim;
})(typeof window === 'undefined' ? globalThis : window);
