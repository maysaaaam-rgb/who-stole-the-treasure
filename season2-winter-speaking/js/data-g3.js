/* ============================================================================
   GRADE 3 (3A / 3B) — WINTER MARKET & CAFE ADVENTURE (60-MIN HARD SPEAKING SHOW)
   ============================================================================ */
window.WINTER_LESSONS = window.WINTER_LESSONS || {};
window.WINTER_LESSONS.g3 = {
  id: 'g3',
  badge: 'Grade 3 · 60-Min Hard Speaking Show',
  title: 'Winter Market & Café Adventure',
  subtitle: 'Negotiate prices with twists, beat Taboo Charades, solve 2 Spot-the-Difference rounds & fire 3D Cannons!',
  heroArt: 'art/g3_hero_market.webp',
  finishArt: 'art/g3_lantern_finish.webp',
  introVideo: '../season2/video/launch-intro.mp4',
  totalMins: 60,
  blocks: [
    {
      id: 'qwords',
      short: 'Q-Words',
      title: 'Question Words Hard Sprint (10 Challenges)',
      mins: 5,
      kicker: 'Block 1 · 5 Min · Brain-Stretching Warm-Up',
      sub: 'No hints! Read the answer carefully and pick the EXACT Question Word!',
      art: 'art/g3_hero_market.webp',
      voiceIntro: 'g3_intro',
      questions: [
        { q: '____ are these warm knitted mittens?', clue: 'Answer: "They are six golden coins."', ans: 'How much', opts: ['How much', 'How many', 'Which', 'Where'] },
        { q: '____ cinnamon cookies would your table like?', clue: 'Answer: "We would like four warm cookies, please."', ans: 'How many', opts: ['How many', 'How much', 'What', 'When'] },
        { q: '____ scarf do you prefer — the red one or the green one?', clue: 'Answer: "I prefer the green wool scarf!"', ans: 'Which', opts: ['Which', 'Who', 'Where', 'How many'] },
        { q: '____ do people wear thick boots in winter?', clue: 'Answer: "Because the streets are icy and freezing!"', ans: 'Why', opts: ['Why', 'What', 'When', 'Where'] },
        { q: '____ works behind the wooden cocoa counter?', clue: 'Answer: "The cheerful baker works behind the counter."', ans: 'Who', opts: ['Who', 'Whose', 'Which', 'Where'] },
        { q: '____ wooden sled is leaning against the snowy pine tree?', clue: 'Answer: "It is Leo’s blue wooden sled."', ans: 'Whose', opts: ['Whose', 'Who', 'What', 'How much'] },
        { q: '____ does the lantern parade start tonight?', clue: 'Answer: "It starts at half past five!"', ans: 'When', opts: ['When', 'Where', 'Why', 'How many'] },
        { q: '____ did the orange tabby cat jump just now?', clue: 'Answer: "It jumped onto the wooden barrel!"', ans: 'Where', opts: ['Where', 'When', 'Who', 'Which'] },
        { q: '____ happened to the snowman’s carrot nose?', clue: 'Answer: "A hungry rabbit nibbled it!"', ans: 'What', opts: ['What', 'Why', 'Where', 'How much'] },
        { q: '____ does the winter market stay open?', clue: 'Answer: "It stays open for four hours every evening."', ans: 'How long', opts: ['How long', 'How many', 'How much', 'When'] }
      ],
      guide: 'Teacher Says: "Hard mode — NO hints! Watch out for How much (price) vs How many (count), and Who vs Whose! Teams must say the full question aloud before tapping."'
    },
    {
      id: 'hook',
      short: 'Menu',
      title: 'Winter Market Stalls & Memory Sentence Challenge',
      mins: 8,
      kicker: 'Block 2 · 8 Min · Multi-Clause Speaking & Memory',
      sub: 'Listen once, then HIDE THE SENTENCE and challenge teams to say all 3 parts from memory!',
      art: 'art/g3_cafe_menu.webp',
      items: [
        { word: 'Hot Chocolate', price: '3 Coins', trap: 'Hot chocolate.', star: 'Excuse me, could I have two cups of hot chocolate with marshmallows, please?', audio: 'g3_item_01' },
        { word: 'Pumpkin Soup', price: '4 Coins', trap: 'Soup.', star: 'I would like a steaming bowl of pumpkin soup because my hands are freezing.', audio: 'g3_item_02' },
        { word: 'Winter Cake', price: '4 Coins', trap: 'Cake.', star: 'How much is a slice of frosted winter cake, and is it fresh today?', audio: 'g3_item_03' },
        { word: 'Cinnamon Cookies', price: '2 Coins', trap: 'Cookies.', star: 'Could we have three warm cinnamon cookies to share with our friends?', audio: 'g3_item_04' },
        { word: 'Warm Scarf', price: '5 Coins', trap: 'Red scarf.', star: 'I want to buy this red wool scarf because the wind is blowing hard.', audio: 'g3_item_05' },
        { word: 'Knitted Mittens', price: '4 Coins', trap: 'Mittens.', star: 'How much are these knitted mittens? Do you have a bigger size?', audio: 'g3_item_06' },
        { word: 'Wooden Sled', price: '8 Coins', trap: 'Sled.', star: 'Yesterday we rode our wooden sled down the snowy hill behind the square!', audio: 'g3_item_07' },
        { word: 'Golden Lantern', price: '6 Coins', trap: 'Lantern.', star: 'The golden lantern shines brightly above the market so everyone can see.', audio: 'g3_item_08' }
      ],
      tileSnap: [
        { prompt: 'Polite café order:', chunks: ['Excuse me,', 'could I have', 'two cups of', 'hot chocolate,', 'please?'] },
        { prompt: 'Ask the price:', chunks: ['How much', 'are these', 'warm knitted', 'mittens', 'today?'] },
        { prompt: 'Give a reason:', chunks: ['I want', 'to buy', 'a red scarf', 'because it is', 'freezing.'] },
        { prompt: 'Negotiate politely:', chunks: ['That is', 'too expensive,', 'do you have', 'something', 'cheaper?'] },
        { prompt: 'Compare two pictures:', chunks: ['In Picture A', 'the sled is blue,', 'whereas in Picture B', 'it is', 'yellow!'] }
      ],
      guide: 'Teacher Says: "Tap a card, listen once, then press HIDE SENTENCE! Then switch to the 2D TILE-SNAP GAME tab so teams race to snap scrambled 3-point sentences in order!"'
    },
    {
      id: 'pair',
      short: 'Café Twist',
      title: 'Hard Pair Role-Play · Café Spinner WITH SURPRISE TWIST!',
      mins: 12,
      kicker: 'Block 3 · 12 Min · Real-Life Negotiation (Zero Paper)',
      sub: 'Spin 4 reels — now with a PROBLEM TWIST! Solve the problem politely in English, then SWAP!',
      art: 'art/g3_cafe_menu.webp',
      mode: 'cafe-spinner',
      timerSec: 180,
      modelLines: [
        { role: 'Shopkeeper', text: 'Hello! Welcome to the Winter Café! What would you like today?', audio: 'g3_rp_01' },
        { role: 'Customer', text: 'Excuse me! Can I have a hot chocolate and a cookie, please?', audio: 'g3_rp_02' },
        { role: 'Shopkeeper', text: 'Of course! That is five golden coins. Here you are!', audio: 'g3_rp_03' },
        { role: 'Customer', text: 'Thank you very much! It smells delicious!', audio: 'g3_rp_04' }
      ],
      spinItems: ['2 Hot Chocolates', 'Pumpkin Soup & Bread', 'Winter Cake & Tea', '4 Cinnamon Cookies', 'Red Scarf & Mittens', 'A Wooden Sled', 'A Golden Lantern'],
      spinPrices: ['5 Coins', '7 Coins', '8 Coins', '10 Coins', '12 Coins'],
      spinMoods: ['Freezing Cold', 'In a Big Hurry', 'Super Hungry', 'Polite Royal', 'Very Shy'],
      spinTwists: [
        'SOLD OUT! Shopkeeper must suggest a different item!',
        'TOO EXPENSIVE! Customer only has 4 coins — bargain politely!',
        'ORDER FOR 3 FRIENDS! Ask for 3 different things at once!',
        'SPECIAL REQUEST! Ask for NO sugar & EXTRA marshmallows!',
        'CHANGE YOUR MIND! Swap your order right before paying!',
        'WRONG ITEM! Shopkeeper brings soup instead of cake — fix it politely!'
      ],
      tiers: [
        { lvl: '★ Explorers', cls: 't1', text: 'A: "Can I have [ITEM], please?"   ·   B: "Sorry! Do you want something else? It is [PRICE]."' },
        { lvl: '★★ Detectives', cls: 't2', text: 'A: "That is too expensive! I only have 4 coins."   ·   B: "No problem! Try this instead!"' },
        { lvl: '★★★ Star Authors', cls: 't3', text: 'Solve the FULL Twist in 4+ exchanges using "Excuse me", "instead", and "because"!' }
      ],
      guide: 'Teacher Says: "This time there is a 4th red TWIST card! You CANNOT finish in 2 lines — you must solve the twist politely in English! Run 3 minutes, ring the bell, SWAP roles, and spin a harder twist!"'
    },
    {
      id: 'group',
      short: 'Taboo Act',
      title: 'Hard 4-Team Movement · Winter Taboo Charades',
      mins: 10,
      kicker: 'Block 4 · 10 Min · Forbidden Words & Complex Actions',
      sub: 'Hot-seat player faces away! Teammates ACT or give clues — NEVER say the 2 RED FORBIDDEN WORDS!',
      art: 'art/g3_charades_scene.webp',
      mode: 'charades',
      timerSec: 45,
      cards: [
        { word: 'Slipping on Icy Stairs While Carrying Soup', taboo: ['ICE', 'SOUP'], clues: ['The ground is super slippery!', 'You are holding a hot bowl carefully.', 'Whoa — don’t spill it!'] },
        { word: 'Bargaining for a Scarf at the Market', taboo: ['SCARF', 'BUY'], clues: ['It is too expensive!', 'You wrap this warm wool thing around your neck.', 'Ask the shopkeeper for a lower price!'] },
        { word: 'Making a Snow Angel in Deep Snow', taboo: ['SNOW', 'ANGEL'], clues: ['Lie down on your back outside!', 'Move your arms and legs like wings.', 'Stand up to see your shape!'] },
        { word: 'Losing One Glove on a Windy Hill', taboo: ['GLOVE', 'WIND'], clues: ['One of your hands is suddenly freezing!', 'The air is blowing super fast.', 'Look behind you on the white slope!'] },
        { word: 'Drinking Hot Cocoa That Is Too Hot', taboo: ['COCOA', 'HOT'], clues: ['Hold a steaming mug with both hands.', 'Blow on it three times first!', 'Ouch — it burned your tongue!'] },
        { word: 'Building a Giant 3-Ball Snowman', taboo: ['SNOWMAN', 'CARROT'], clues: ['Roll a huge white ball until it is heavy.', 'Stack a medium one and a small one on top.', 'Add an orange vegetable for a nose!'] },
        { word: 'Riding a Fast Wooden Sled Together', taboo: ['SLED', 'HILL'], clues: ['Sit down and hold onto your friend!', 'Zoom super fast down a white slope.', 'Lean left and right to steer!'] },
        { word: 'Shaking Snow Off Your Heavy Winter Boots', taboo: ['BOOTS', 'FEET'], clues: ['You just came inside a warm cabin.', 'Stomp hard at the front door!', 'Don’t get the wooden floor wet!'] },
        { word: 'Spinning on Frozen Ice Skates', taboo: ['SKATE', 'ICE'], clues: ['Lace up special shoes with thin blades.', 'Glide smoothly across a frozen pond.', 'Twirl around without falling!'] },
        { word: 'Hanging Three Glowing Golden Lanterns', taboo: ['LANTERN', 'GOLD'], clues: ['Climb a small stool carefully.', 'Tie bright glowing lights across the stall roof.', 'Now the whole square sparkles!'] }
      ],
      guide: 'Teacher Says: "TABOO RULE! If any teammate says either RED forbidden word, we skip to the next card! They must describe around it in English or act out the whole multi-step scene!"'
    },
    {
      id: 'game3d',
      short: '3D Cannon',
      title: 'Flagship 3D Arena · Hard Cannon Island Speaking Blast',
      mins: 11,
      kicker: 'Block 5 · 11 Min · 16 Tricky Questions + 3D Physics',
      sub: 'Watch out for grammar traps (How much vs How many · buy vs to buy)! Speak the full sentence to fire!',
      iframeUrl: '../games/cannon3d/index.html?teams=4&rounds=2&board=1&set=s2-g3-winter-market',
      gameName: 'Cannon Island 3D',
      guide: 'Teacher Says: "16 harder questions pre-loaded! Before tapping, the team must explain WHY the other two choices are wrong, then chorus the correct sentence and FIRE!"'
    },
    {
      id: 'showdown',
      short: 'Spot 11',
      title: '2-Round Spot the Difference (Round 1: 5 · Round 2 HARD: 6!)',
      mins: 9,
      kicker: 'Block 6 · 9 Min · Visual Detective & Memory Flash',
      sub: 'Beat Round 1 (5 spots), then unlock Round 2 HARD (6 subtle bakery spots)! Try Memory Cover!',
      mode: 'spot-diff',
      rounds: [
        {
          name: 'Round 1 · Snowy Square (5 Spots)',
          artA: 'art/g3_spot_a.webp',
          artB: 'art/g3_spot_b.webp',
          diffs: [
            { id: 1, label: '1. Snowman’s Scarf', x: 19, y: 59, text: 'In Picture A, the snowman wears a RED scarf, whereas in Picture B it wears a GREEN scarf!', audio: 'g3_spot_01' },
            { id: 2, label: '2. Golden Lanterns', x: 57, y: 36, text: 'In Picture A, there are THREE golden lanterns, whereas in Picture B there are only TWO!', audio: 'g3_spot_02' },
            { id: 3, label: '3. Wooden Sled', x: 84, y: 66, text: 'In Picture A, the wooden sled is BLUE, whereas in Picture B the sled is YELLOW!', audio: 'g3_spot_03' },
            { id: 4, label: '4. Barrel Pet', x: 41, y: 55, text: 'In Picture A, an ORANGE CAT sits on the barrel, whereas in Picture B a BROWN PUPPY sits there!', audio: 'g3_spot_04' },
            { id: 5, label: '5. Hat & Snack', x: 61, y: 58, text: 'In Picture A, the child wears a RED hat with a MUG, whereas in Picture B a PURPLE hat with a COOKIE!', audio: 'g3_spot_05' }
          ]
        },
        {
          name: 'Round 2 HARD · Winter Bakery (6 Subtle Spots!)',
          artA: 'art/g3_spot_hard_a.webp',
          artB: 'art/g3_spot_hard_b.webp',
          diffs: [
            { id: 1, label: '1. Wall Clock Time', x: 21, y: 21, text: 'In Picture A, the wooden wall clock shows 3 o’clock, whereas in Picture B it shows 9 o’clock!', audio: 'g3_spot2_01' },
            { id: 2, label: '2. Wreath Ribbon', x: 64, y: 36, text: 'In Picture A, the pine wreath has a RED ribbon bow, whereas in Picture B the bow is missing!', audio: 'g3_spot2_02' },
            { id: 3, label: '3. Top-Right Shelf Toy', x: 84, y: 21, text: 'In Picture A, a BLUE PENGUIN sits on the top shelf, whereas in Picture B a BROWN TEDDY BEAR sits there!', audio: 'g3_spot2_03' },
            { id: 4, label: '4. Counter Teapot', x: 32, y: 78, text: 'In Picture A, the steaming teapot is SILVER, whereas in Picture B the teapot is GOLD!', audio: 'g3_spot2_04' },
            { id: 5, label: '5. Cupcake Topper', x: 56, y: 74, text: 'In Picture A, the cupcake has a STRAWBERRY on top, whereas in Picture B it has a YELLOW STAR!', audio: 'g3_spot2_05' },
            { id: 6, label: '6. Cat’s Cushion', x: 86, y: 90, text: 'In Picture A, the white cat sleeps on a GREEN cushion, whereas in Picture B the cushion is PURPLE!', audio: 'g3_spot2_06' }
          ]
        }
      ],
      guide: 'Teacher Says: "Start on Round 1 — try toggling COVER PICTURE B for a memory challenge! Then switch to Round 2 HARD (6 subtle differences in the Winter Bakery) where kids must use \'whereas\' or \'but\'!"'
    },
    {
      id: 'exit',
      short: 'Exit',
      title: '2-Sentence Exit Challenge & Shared Lantern Finale',
      mins: 5,
      kicker: 'Block 7 · 5 Min · Independent Writing & Writing XP',
      sub: 'Word Bank starts HIDDEN! Write 2 connected sentences before lighting the Great Lantern!',
      art: 'art/g3_lantern_finish.webp',
      voice: 'g3_exit',
      starter: '1. At the winter market, I want to buy ________ because ________.   2. Then I will ________ with ________.',
      wordBank: ['hot chocolate', 'pumpkin soup', 'cinnamon cookies', 'a warm scarf', 'knitted mittens', 'a wooden sled', 'it is freezing', 'it is too expensive', 'share it', 'ride down the hill'],
      bonus: 'Star Author Bonus: Add a 3rd sentence of dialogue! ("Excuse me, how much is this?")',
      guide: 'Teacher Says: "Word Bank is hidden by default so you try from memory first! Only toggle it on after 2 minutes if Explorers need spelling help. Check: 2 sentences, Capitals, Spaces, BECAUSE, and Full Stops!"'
    }
  ],
  differentiation: [
    '★ Explorers: Toggle Word Bank ON in Block 7, use the 1-line Café frame, and point + speak 1 half of Spot-the-Difference with a partner.',
    '★★ Detectives: Solve the Café Twist in 3+ turns, give 2 Taboo clues without forbidden words, and speak full "whereas" comparisons.',
    '★★★ Star Authors: Rebuild Block 2 sentences with Hide Sentence ON, negotiate all 4 Café turns, and write the 3-sentence Bonus Exit!'
  ]
};
