/* Wednesday 23 Dec 2026 — Live Missions Studio Data Pack
 * All image & video paths verified relative to wednesday-live-missions/
 * Zero real pupil data. Zero raw OS emoji chrome.
 */

window.WED_DATA = {
  stages: [
    { id: 1, short: 'Hook',      title: 'Hook & Question Sprint',       mins: '3m' },
    { id: 2, short: 'Drill',     title: 'Whole-Class Action Drill',     mins: '6m' },
    { id: 3, short: 'Mission',   title: 'Real-Context Live Mission',    mins: '12m' },
    { id: 4, short: 'Showdown',  title: 'Showdown & Judge Stage',       mins: '7m' },
    { id: 5, short: 'Exit',      title: 'Real-Context Exit Studio',     mins: '5m' },
    { id: 6, short: 'Lesson 2',  title: 'Lesson 2 Launchpad',           mins: '35m' }
  ],

  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', dark: '#c73271', crest: 'flame' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', dark: '#2468bf', crest: 'drop' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', dark: '#bd7c00', crest: 'bolt' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', dark: '#1a8d5f', crest: 'leaf' }
  ],

  questionWords: [
    { word: 'WHAT',  gesture: 'Open both hands wide',    answer: 'A thing or action',    example: 'What did you buy?' },
    { word: 'WHERE', gesture: 'Hand above eyes looking', answer: 'A place',              example: 'Where is the café?' },
    { word: 'WHO',   gesture: 'Point left and right',    answer: 'A person or animal',   example: 'Who helped the bird?' },
    { word: 'WHEN',  gesture: 'Tap your wrist watch',    answer: 'A time or day',        example: 'When did it rain?' },
    { word: 'WHY',   gesture: 'Tap forehead and shrug',  answer: 'A reason (because...)', example: 'Why did you pay?' }
  ],

  classes: {
    '3B': {
      code: '3B',
      label: 'Grade 3B',
      schedule: '10:30 L1 + 11:15 L2',
      themeTitle: 'Pop-Up Winter Street Café',
      hookAudio: '3b_hook',
      ruleAudio: '3b_rule_mission',
      heroArt: '../season2-winter-speaking/art/g3_hero_market.webp',
      heroCaption: 'What can you buy at the Winter Street Café today?',
      slingshotUrl: '../games/slingshot2d/index.html?set=s2-g3-winter-market',
      slingshotLabel: 'Winter Market Slingshot',
      slingshotSub: 'LIVE EASY Set pre-loaded with café drinks, prices, and polite English!',
      slingshotArt: '../season2-winter-speaking/art/g3_hero_market.webp',
      floorUrl: '../season2/floor.html?class=3B',
      floorArt: '../season2-winter-speaking/art/g3_lantern_finish.webp',
      cornerArt: '../season2-winter-speaking/art/g3_charades_scene.webp',
      stage4Games: [
        { label: 'Winter Speaking Show', url: '../season2-winter-speaking/index.html?grade=g3' },
        { label: 'Slingshot 2D (Easy)',  url: '../games/slingshot2d/index.html?set=s2-g3-winter-market' }
      ],
      drillMode: 'cafe',
      cafeHotspots: [
        { id: 'cocoa',  x: 19, y: 74, label: '1', img: 'art/cocoa.webp',   audio: 'cafe_cocoa',  name: 'Hot Cocoa',    price: '2 coins', isMenu: true,    phrase: 'Can I have hot cocoa, please?' },
        { id: 'soup',   x: 38, y: 71, label: '2', img: 'art/soup.webp',    audio: 'cafe_soup',   name: 'Warm Soup',    price: '3 coins', isMenu: true,    phrase: 'Can I have warm soup, please?' },
        { id: 'cake',   x: 60, y: 66, label: '3', img: 'art/cake.webp',    audio: 'cafe_cake',   name: 'Snow Cake',    price: '2 coins', isMenu: true,    phrase: 'Can I have snow cake, please?' },
        { id: 'cookie', x: 79, y: 65, label: '4', img: 'art/cookies.webp', audio: 'cafe_cookie', name: 'Star Cookies', price: '1 coin',  isMenu: true,    phrase: 'Can I have star cookies, please?' },
        { id: 'tea',    x: null, y: null, label: '', img: null,            audio: 'cafe_tea',    name: 'Honey Tea',    price: '1 coin',  isMenu: true,    phrase: 'Can I have honey tea, please?' },
        { id: 'muffin', x: null, y: null, label: '', img: null,            audio: 'cafe_muffin', name: 'Cozy Muffin',  price: '2 coins', isMenu: true,    phrase: 'Can I have a cozy muffin, please?' },
        { id: 'scarf',  x: 56, y: 42, label: '5', img: 'art/scarf.webp',   audio: 'cafe_scarf',  name: 'Warm Scarf',   price: '',        isLookSay: true, phrase: 'It is freezing! I need a scarf.' },
        { id: 'sled',   x: 93, y: 47, label: '6', img: 'art/sled.webp',    audio: 'cafe_sled',   name: 'Red Sled',     price: '',        isLookSay: true, phrase: 'Look! There is a red sled outside.' }
      ],
      spotSets: {
        easy: {
          title: 'Easy · Market Stall',
          imgA: '../season2-winter-speaking/art/g3_spot_a.webp',
          imgB: '../season2-winter-speaking/art/g3_spot_b.webp',
          clues: [
            '1. Snowman scarf: red to green',
            '2. Barrel animal: cat to dog',
            '3. Hanging lanterns: 3 to 2',
            '4. Child hat: red to purple',
            '5. Drink to food: cocoa to cookie',
            '6. Sled color: blue to yellow'
          ]
        },
        hard: {
          title: 'Hard · Cozy Bakery',
          imgA: '../season2-winter-speaking/art/g3_spot_hard_a.webp',
          imgB: '../season2-winter-speaking/art/g3_spot_hard_b.webp',
          clues: [
            '1. Wreath ribbon: red bow gone',
            '2. Shelf toy: penguin to teddy',
            '3. Teapot: silver to gold',
            '4. Cupcake top: berry to star',
            '5. Boots on floor: 2 to 1',
            '6. Cat pillow: green to purple'
          ]
        }
      },
      missions: {
        A: {
          title: 'Pop-Up Winter Street Café',
          sub: 'Chefs stand ready · Customers order politely with coins!',
          steps: ['LOOK & ORDER', 'SERVE & COUNT COINS', 'FREEZE ON BELL!'],
          ruleAudio: '3b_rule_mission',
          ruleText: 'Fold your menu tent! Chefs stand ready, customers check your secret mission card, and order politely in English!',
          roleA: 'Customer',
          roleB: 'Chef',
          roleHelps: [
            { role: 'Customer', line: 'Can I have ___, please?' },
            { role: 'Chef', line: 'That is ___ coins, please!' }
          ],
          showMenuRef: true,
          artA: '../season2-winter-speaking/art/g3_hero_market.webp',
          artB: '../season2-winter-speaking/art/g3_cafe_menu.webp',
          demo: [
            { audio: '3b_demo_a', speaker: 'A', role: 'Customer', text: 'Excuse me! I am freezing! Can I have one hot cocoa and one warm soup, please?' },
            { audio: '3b_demo_b', speaker: 'B', role: 'Chef',     text: 'Of course! Here you are. That is five gold coins, please!' },
            { audio: '3b_demo_c', speaker: 'A', role: 'Customer', text: 'Thank you very much! Have a happy winter day!' }
          ],
          phrases: [
            '<strong>Customer:</strong> Can I have ___, please?',
            '<strong>Chef:</strong> Here you are! That is ___ coins.',
            '<strong>Bonus:</strong> I only have five coins!'
          ]
        },
        B: {
          title: 'Find Your Café Match',
          sub: 'Swap mission cards across the room to match drink + price!',
          steps: ['READ YOUR CARD', 'ASK & MATCH FRIEND', 'FREEZE ON BELL!'],
          ruleAudio: '3b_rule_b',
          ruleText: 'Find Your Café Match. Step one: Read your card. Step two: Ask and match a friend. Step three: Freeze on bell!',
          roleA: 'Seeker',
          roleB: 'Helper',
          roleHelps: [
            { role: 'Seeker', line: 'Do you have ___ for ___ coins?' },
            { role: 'Helper', line: 'Yes, I do! / Sorry, try again!' }
          ],
          artA: '../season2-winter-speaking/art/g3_charades_scene.webp',
          artB: '../season2-winter-speaking/art/g3_cafe_menu.webp',
          demo: [
            { audio: '3b_b1', speaker: 'A', role: 'Seeker', text: 'Do you have hot cocoa for two coins?' },
            { audio: '3b_b2', speaker: 'B', role: 'Helper', text: 'Yes! Here you are! Let us stand together!' },
            { audio: '3b_b3', speaker: 'A', role: 'Seeker', text: 'Thank you very much! Have a happy winter day!' }
          ],
          phrases: [
            '<strong>Ask:</strong> Do you have ___?',
            '<strong>Answer:</strong> Yes, I do! / Sorry, try again!',
            '<strong>Check:</strong> We are a café match!'
          ]
        },
        C: {
          title: 'Spot the Impostor Order',
          sub: 'Table teams spot which customer order does NOT match the menu!',
          steps: ['LISTEN CLOSELY', 'CHECK THE MENU', 'FREEZE ON BELL!'],
          ruleAudio: '3b_rule_c',
          ruleText: 'Spot the Impostor Order. Step one: Listen closely. Step two: Check the menu. Step three: Freeze on bell!',
          roleA: 'Detective',
          roleB: 'Waiter',
          roleHelps: [
            { role: 'Detective', line: 'Is this warm soup?' },
            { role: 'Waiter', line: 'No! That is snow cake!' }
          ],
          artA: '../season2-winter-speaking/art/g3_spot_a.webp',
          artB: '../season2-winter-speaking/art/g3_spot_b.webp',
          demo: [
            { audio: '3b_c1', speaker: 'A', role: 'Detective', text: 'I ordered hot cocoa, NOT a cookie!' },
            { audio: '3b_c2', speaker: 'B', role: 'Waiter',    text: 'Oops! Here is your warm cocoa. Thank you!' },
            { audio: '3b_c3', speaker: 'A', role: 'Detective', text: 'Thank you very much! Have a happy winter day!' }
          ],
          phrases: [
            '<strong>Check:</strong> Is this warm soup?',
            '<strong>Fix:</strong> No! That is snow cake!',
            '<strong>Say:</strong> We found the impostor!'
          ]
        }
      },
      exit: {
        doorModel: 'Today I bought hot cocoa and warm soup for five coins.',
        wordBank: ['hot cocoa', 'warm soup', 'snow cake', 'star cookies', 'honey tea', 'cozy muffin', 'please', 'coins', 'freezing', 'scarf'],
        lieItems: [
          { text: 'I drank hot cocoa at the winter café.', isLie: false },
          { text: 'A polite customer says "please" and "thank you."', isLie: false },
          { text: 'I bought a giant blue elephant for one coin!', isLie: true }
        ],
        comic: [
          { img: '../season2-winter-speaking/art/g3_hero_market.webp', label: '1. WHO', cap: 'I walked to the winter café.' },
          { img: '../season2-winter-speaking/art/g3_cafe_menu.webp',   label: '2. ACTION', cap: 'I ordered hot cocoa and soup.' },
          { img: '../season2-winter-speaking/art/g3_lantern_finish.webp', label: '3. SAY!', cap: '"Five coins? Thank you!"' }
        ]
      },
      corners: [
        { q: 'It is snowing! What hot drink do you order?', ans: 0, opts: [
          { label: 'Hot cocoa, please!', img: 'art/cocoa.webp' },
          { label: 'Cold ice cream',     img: '../season2/art/words/ice-cream.webp' },
          { label: 'A blue sled',        img: 'art/sled_blue.webp' },
          { label: 'A warm scarf',       img: 'art/scarf.webp' }
        ]},
        { q: 'Which order is POLITE and a full sentence?', ans: 1, opts: [
          { label: 'Cocoa!' },
          { label: 'Can I have hot cocoa, please?' },
          { label: 'Give me cocoa now!' },
          { label: 'Soup, soup, soup!' }
        ]},
        { q: 'The café chef gives you soup. What do you say?', ans: 2, opts: [
          { label: 'Go away!' },
          { label: 'Goodbye, snow!' },
          { label: 'Thank you very much!' },
          { label: 'Two cookies!' }
        ]}
      ],
      guide: [
        { t: 'Stage 1 · Hook (3m)', d: 'Lead the 2-min Question Words gesture chant. Spotlight g3_hero_market.webp and play 3b_hook.mp3.' },
        { t: 'Stage 2 · Action Drill (6m)', d: 'Tap all 6 Café menu items (Hot Cocoa 2, Warm Soup 3, Snow Cake 2, Star Cookies 1, Honey Tea 1, Cozy Muffin 2) plus Look and say words (Warm Scarf, Red Sled). Switch to Spot-6 for a fast team race!' },
        { t: 'Stage 3 · Live Mission (12m)', d: 'Hand out 1-fold Menu Tents & Secret Customer cards (Print Kit p.1). Play demo audio, run 5:00 Round 1, ring bell, SWITCH ROLES for Round 2 (5:00)!' },
        { t: 'Stage 4 · Showdown (7m)', d: 'Spin random pair spotlight. Seated teams hold up fingers for Loud Voice, Full Sentence, and Kind/Polite (+5 Audience Coach points!).' },
        { t: 'Stage 5 · Exit Studio (5m)', d: 'Pick Secret Door, 2 Truths & 1 Lie, or 3-Box Comic. Run the 4:00 writing timer and read your sentence at the door!' },
        { t: 'Block 2 · Lesson 2 (35m)', d: 'Launch Winter Market Slingshot 2D (EASY set), run 4-Corner Body Vote, and open Lantern Floor.' },
        { t: '3-Tier Support', d: 'Explorers: echo Menu Tent frames. Detectives: add coin total + "please/thank you". Star Authors: handle a surprise allergy/sold-out request!' }
      ]
    },

    '4B': {
      code: '4B',
      label: 'Grade 4B',
      schedule: '12:45 L1 + 13:30 L2',
      themeTitle: 'Barter-to-Money Market & Snow Lodge',
      hookAudio: '4b_hook',
      ruleAudio: '4b_rule_mission',
      heroArt: '../unit3-g3-lessons/art/s_barter_farmers.webp',
      heroAltArt: '../unit3-g3-lessons/art/s_shell_market.webp',
      heroCaption: 'Zero coins. Zero bills. How do you trade for dinner?',
      slingshotUrl: '../games/slingshot2d/index.html?set=s2-g4-winter-mystery',
      slingshotLabel: 'Winter Mystery Slingshot',
      slingshotSub: 'LIVE EASY Set covering trade, money, and Snow Lodge mystery clues!',
      slingshotArt: '../season2-winter-speaking/art/g4_hero_weekend.webp',
      floorUrl: '../season2/floor.html?class=4B',
      floorArt: '../season2-winter-speaking/art/g4_victory_globe.webp',
      cornerArt: '../season2-winter-speaking/art/g4_suspects_scene.webp',
      stage4Games: [
        { label: 'Unit 3 Lab Studio',    url: '../games/unit-lab/index.html?unit=g4-u3' },
        { label: 'Voice Actor Showdown', url: '../voice-actor-showdown/index.html' }
      ],
      drillMode: 'trade',
      tradeRounds: [
        {
          prompt: 'I have a loud goat, but the baker only wants small, easy pay!',
          scene: '../unit3-g3-lessons/art/s_barter_farmers.webp',
          answer: 1,
          note: 'Gold coins are small, light, and easy to count!',
          options: [
            { label: 'Heavy Grain',  img: '../unit3-g3-lessons/art/w_grain.webp' },
            { label: 'Gold Coin',    img: '../unit3-g3-lessons/art/w_coin.webp' },
            { label: 'Hot Pizza',    img: '../unit3-g3-lessons/art/w_pizza.webp' },
            { label: 'Another Goat', img: '../unit3-g3-lessons/art/w_goat.webp' }
          ]
        },
        {
          prompt: 'Long ago, people had no metal coins. They traded pretty ocean items!',
          scene: '../unit3-g3-lessons/art/s_shell_market.webp',
          answer: 2,
          note: 'Cowrie shells were one of the first kinds of money!',
          options: [
            { label: 'Credit Card',   img: '../unit3-g3-lessons/art/w_credit_card.webp' },
            { label: 'Hot Pizza',     img: '../unit3-g3-lessons/art/w_pizza.webp' },
            { label: 'Cowrie Shells', img: '../unit3-g3-lessons/art/w_cowrie_shells.webp' },
            { label: 'Saving Jar',    img: '../unit3-g3-lessons/art/w_jar_saving.webp' }
          ]
        },
        {
          prompt: 'Your pocket is full of heavy coins. What is flat and light to carry?',
          scene: '../unit3-g3-lessons/art/w_pocket.webp',
          answer: 0,
          note: 'Paper bills fit neatly inside a wallet!',
          options: [
            { label: 'Paper Bill', img: '../unit3-g3-lessons/art/w_bill.webp' },
            { label: 'Farm Goat',  img: '../unit3-g3-lessons/art/w_goat.webp' },
            { label: 'Bag of Grain', img: '../unit3-g3-lessons/art/w_grain.webp' },
            { label: 'Cashier',    img: '../unit3-g3-lessons/art/w_cashier.webp' }
          ]
        },
        {
          prompt: 'At a modern store, you tap to pay with no paper and no coins!',
          scene: '../unit3-g3-lessons/art/s_cashier_no.webp',
          answer: 3,
          note: 'A credit card pays fast at the cashier!',
          options: [
            { label: 'Barter Trade', img: '../unit3-g3-lessons/art/w_bartered.webp' },
            { label: 'Gold Coin',    img: '../unit3-g3-lessons/art/w_coin.webp' },
            { label: 'Cowrie Shell', img: '../unit3-g3-lessons/art/w_cowrie_shells.webp' },
            { label: 'Credit Card',  img: '../unit3-g3-lessons/art/w_credit_card.webp' }
          ]
        },
        {
          prompt: 'You want to buy a bike next month. How do you save your coins?',
          scene: '../unit3-g3-lessons/art/w_wallet.webp',
          answer: 1,
          note: 'Put coins in a saving jar to reach a big goal!',
          options: [
            { label: 'Pizza Slice', img: '../unit3-g3-lessons/art/w_pizza.webp' },
            { label: 'Saving Jar',  img: '../unit3-g3-lessons/art/w_jar_saving.webp' },
            { label: 'Goat Trade',  img: '../unit3-g3-lessons/art/w_goat.webp' },
            { label: 'Shells',      img: '../unit3-g3-lessons/art/w_cowrie_shells.webp' }
          ]
        }
      ],
      missions: {
        A: {
          title: 'Barter Chaos → Gold Coin Market',
          sub: 'Round 1: Barter only (no money!) · Round 2: Unlock 3 gold coins!',
          steps: ['CHECK YOUR WISH', 'BARTER OR PAY COINS', 'FREEZE ON BELL!'],
          ruleAudio: '4b_rule_mission',
          ruleText: 'Round one: no money allowed! Try to barter for your secret wish item. When the bell rings, grab your three gold coins for Round two!',
          roleA: 'Buyer',
          roleB: 'Seller',
          roleHelps: [
            { role: 'Buyer', line: 'I have ___. Money is easier!' },
            { role: 'Seller', line: 'It costs ___ coins, please!' }
          ],
          artA: '../unit3-g3-lessons/art/w_bartered.webp',
          artB: '../unit3-g3-lessons/art/w_coin.webp',
          demo: [
            { audio: '4b_demo_a', speaker: 'A', role: 'Buyer',  text: 'Hello! I have fresh fish, but I really need warm boots. Do you want to barter?' },
            { audio: '4b_demo_b', speaker: 'B', role: 'Seller', text: 'Sorry, I do not need fish! Do you have gold coins? The boots cost two coins!' },
            { audio: '4b_demo_c', speaker: 'A', role: 'Buyer',  text: 'Yes! Here are two coins. Money is easier!' }
          ],
          phrases: [
            '<strong>Round 1:</strong> I have ___. Do you want to barter?',
            '<strong>Round 2:</strong> How much does ___ cost?',
            '<strong>Easy:</strong> Money is easier!'
          ]
        },
        B: {
          title: 'Snow Lodge Detectives',
          sub: 'Interview Bear, Fox, Owl and Penguin. Who dropped the lantern?',
          steps: ['READ ALIBI CARD', 'ASK WHERE & WHEN', 'FREEZE ON BELL!'],
          ruleAudio: '4b_rule_b',
          ruleText: 'Snow Lodge Detectives. Step one: Read your alibi card. Step two: Ask where and when. Step three: Freeze on bell!',
          roleA: 'Detective',
          roleB: 'Suspect',
          roleHelps: [
            { role: 'Detective', line: 'Where were you?' },
            { role: 'Suspect', line: 'I was in the ___.' },
            { role: 'Guess', line: 'I think it was ___!' }
          ],
          artA: '../unit2-forest-lessons/art/ranger_rosa_wave.webp',
          artB: '../season2-winter-speaking/art/sus_bear.webp',
          demo: [
            { audio: '4b_b1', speaker: 'A', role: 'Detective', text: "Where were you at four o'clock?" },
            { audio: '4b_b2', speaker: 'B', role: 'Suspect',   text: 'I was in the kitchen. I made soup!' },
            { audio: '4b_b3', speaker: 'A', role: 'Detective', text: "Thank you! Let's ask the next suspect." }
          ],
          phrases: [
            '<strong>Ask:</strong> Where were you?',
            '<strong>Answer:</strong> I was in the ___.',
            '<strong>Guess:</strong> I think it was ___!'
          ]
        },
        C: {
          title: 'Time-Travel Cashiers',
          sub: 'Serve Ancient Shell shoppers, Gold Coin buyers, and modern Card tappers!',
          steps: ['SPOT THE ERA', 'CHOOSE RIGHT PAYMENT', 'FREEZE ON BELL!'],
          ruleAudio: '4b_rule_c',
          ruleText: 'Time-Travel Cashiers. Step one: Spot the era. Step two: Choose the right payment. Step three: Freeze on bell!',
          roleA: 'Time Traveler',
          roleB: 'Cashier',
          roleHelps: [
            { role: 'Time Traveler', line: 'Can I pay with shells?' },
            { role: 'Cashier', line: 'Today we use coins, bills or cards!' }
          ],
          artA: '../unit3-g3-lessons/art/w_cowrie_shells.webp',
          artB: '../unit3-g3-lessons/art/w_credit_card.webp',
          demo: [
            { audio: '4b_c1', speaker: 'A', role: 'Time Traveler', text: 'I am from long ago! Can I pay with shells?' },
            { audio: '4b_c2', speaker: 'B', role: 'Cashier',       text: 'Sorry! Today we use coins, bills or cards. It is two coins.' },
            { audio: '4b_c3', speaker: 'A', role: 'Time Traveler', text: 'OK! Here are two coins. Thank you!' }
          ],
          phrases: [
            '<strong>Past:</strong> Long ago, people bartered ___.',
            '<strong>Now:</strong> Today we pay with ___.',
            '<strong>Easy:</strong> Money is easier!'
          ]
        }
      },
      exit: {
        doorModel: 'People invented money because bartering heavy goats was hard.',
        wordBank: ['bartered', 'coin', 'bill', 'credit card', 'cashier', 'cowrie shells', 'wallet', 'valuable', 'because'],
        lieItems: [
          { text: 'Long ago, people bartered grain and goats.', isLie: false },
          { text: 'A paper bill fits easily inside a wallet.', isLie: false },
          { text: 'Ancient farmers paid with Wi-Fi credit cards!', isLie: true }
        ],
        comic: [
          { img: '../unit3-g3-lessons/art/s_barter_farmers.webp', label: '1. PROBLEM', cap: 'Trading a goat was hard!' },
          { img: '../unit3-g3-lessons/art/w_coin.webp',           label: '2. IDEA',    cap: 'People made gold coins.' },
          { img: '../unit3-g3-lessons/art/w_credit_card.webp',    label: '3. TODAY!',  cap: '"Tap to pay, cashier!"' }
        ]
      },
      corners: [
        { q: 'Which item is SMALL and EASY to carry in a wallet?', ans: 2, opts: [
          { label: 'A live goat',   img: '../unit3-g3-lessons/art/w_goat.webp' },
          { label: 'Heavy grain',   img: '../unit3-g3-lessons/art/w_grain.webp' },
          { label: 'Paper bill',    img: '../unit3-g3-lessons/art/w_bill.webp' },
          { label: 'A hot pizza',   img: '../unit3-g3-lessons/art/w_pizza.webp' }
        ]},
        { q: 'Who works at the store counter and takes your payment?', ans: 0, opts: [
          { label: 'Cashier',       img: '../unit3-g3-lessons/art/w_cashier.webp' },
          { label: 'Penguin',       img: '../season2-winter-speaking/art/sus_penguin.webp' },
          { label: 'Goat',          img: '../unit3-g3-lessons/art/w_goat.webp' },
          { label: 'Saving jar',    img: '../unit3-g3-lessons/art/w_jar_saving.webp' }
        ]},
        { q: 'What did people do BEFORE money existed?', ans: 1, opts: [
          { label: 'Tapped credit cards', img: '../unit3-g3-lessons/art/w_credit_card.webp' },
          { label: 'Bartered items',      img: '../unit3-g3-lessons/art/s_barter_farmers.webp' },
          { label: 'Used phone apps',     img: '../unit3-g3-lessons/art/w_cell_phone.webp' },
          { label: 'Saved in jars',       img: '../unit3-g3-lessons/art/w_jar_saving.webp' }
        ]}
      ],
      guide: [
        { t: 'Stage 1 · Hook (3m)', d: 'Run Question Words sprint. Show split Barter vs Shell Market reveal and play 4b_hook.mp3.' },
        { t: 'Stage 2 · Trade Flipper (6m)', d: 'Whole class Stands/Sits to vote on all 5 real trade problems. Tap card to reveal and award +5 points!' },
        { t: 'Stage 3 · Live Mission (12m)', d: 'Choice A uses Print Kit p.2 Market Cards + Gold Coins (Round 1 = NO coins! Round 2 = unlock coins!). Run 5:00 per round. Choice B uses Snow Lodge Alibi Cards (Answer: Ski Penguin dropped the lantern).' },
        { t: 'Stage 4 · Showdown (7m)', d: 'Spin team spotlight. Reward active audience judges (+5 Coach points) and optionally open Unit Lab or Voice Actor Showdown.' },
        { t: 'Stage 5 · Exit Studio (5m)', d: 'Use "because" for Star Authors! Run the 4:00 writing timer with Secret Door, 2 Truths & 1 Lie, or 3-Box Comic.' },
        { t: 'Block 2 · Lesson 2 (35m)', d: 'Play Winter Mystery Slingshot 2D (EASY set), built-in 4-Corner Vote, and Lantern Floor.' },
        { t: '3-Tier Support', d: 'Explorers: point & say "I want ___." Detectives: "How much is ___?" Star Authors: explain WHY coins beat bartering using "because".' }
      ]
    },

    '4A': {
      code: '4A',
      label: 'Grade 4A',
      schedule: '14:15 L1 + 15:20 L2',
      themeTitle: 'Animal Rescue Vet Clinic & Channel 4 News',
      hookAudio: '4a_hook',
      ruleAudio: '4a_rule_mission',
      heroArt: '../unit2-forest-lessons/art/bg_village_day.webp',
      heroVideo: '../unit2-g4-tomorrow/media/u2_g4_swallow_trailer.mp4',
      heroCaption: 'Breaking News: A baby swallow fell in the cold rain!',
      slingshotUrl: '../games/slingshot2d/index.html?set=s2-g4-winter-mystery',
      slingshotLabel: 'Winter Mystery Slingshot',
      slingshotSub: 'LIVE EASY Set for 4A team showdown after the Vet Clinic & News broadcast!',
      slingshotArt: '../unit2-forest-lessons/art/bg_seed_glow.webp',
      floorUrl: '../season2/floor.html?class=4A',
      floorArt: '../unit2-forest-lessons/art/go_ne_happy.webp',
      cornerArt: '../unit2-forest-lessons/art/ranger_rosa_wave.webp',
      stage4Games: [
        { label: 'Unit 2 Bomb 3D (Pro)', url: '../games/bomb3d/index.html?set=u2-g4-pro' },
        { label: 'Voice Actor Showdown', url: '../voice-actor-showdown/index.html' }
      ],
      drillMode: 'ai',
      aiDeck: [
        { word: 'rain',  parts: ['r', 'ai', 'n'],   isAi: true,  audio: 'ai_rain',      img: null, icon: 'rain',                                             clue: 'Cold winter rain!' },
        { word: 'paid',  parts: ['p', 'ai', 'd'],   isAi: true,  audio: 'ai_paid',      img: '../unit2-forest-lessons/art/coins.webp',       clue: 'I paid two coins.' },
        { word: 'cat',   parts: ['c', 'a', 't'],    isAi: false, audio: 'ai_cat', img: '../season2/art/words/cat.webp',                                            clue: 'Short a — NOT long ai!' },
        { word: 'train', parts: ['tr', 'ai', 'n'],  isAi: true,  audio: 'ai_train',     img: '../unit2-forest-lessons/art/train_rain.webp',  clue: 'The fast blue train.' },
        { word: 'snail', parts: ['sn', 'ai', 'l'],  isAi: true,  audio: 'ai_snail',     img: '../unit2-forest-lessons/art/snail_letter.webp', clue: 'Snail brings a letter.' },
        { word: 'dog',   parts: ['d', 'o', 'g'],    isAi: false, audio: 'ai_dog', img: '../season2/art/words/dog.webp',                                            clue: 'Short o — NOT long ai!' },
        { word: 'tail',  parts: ['t', 'ai', 'l'],   isAi: true,  audio: 'ai_tail',      img: '../unit2-forest-lessons/art/baby_swallow.webp', clue: 'The bird hurt its tail.' },
        { word: 'chain', parts: ['ch', 'ai', 'n'],  isAi: true,  audio: 'ai_chain',     img: null, icon: 'chain',                                            clue: 'Strong metal chain!' },
        { word: 'red',   parts: ['r', 'e', 'd'],    isAi: false, audio: 'ai_red', img: null, icon: 'red',                                            clue: 'Short e — NOT long ai!' }
      ],
      missions: {
        A: {
          title: 'Animal Rescue Vet Clinic',
          sub: 'Vets hold clipboards · Rescuers report what happened using "ai" words!',
          steps: ['REPORT THE INJURY', 'TREAT & PAY COINS', 'FREEZE ON BELL!'],
          ruleAudio: '4a_rule_mission',
          ruleText: "Vets, hold your rescue clipboard! Rescuers, tell the vet what happened using an 'ai' word like rain, tail, paid, or wait. Switch roles when the bell rings!",
          roleA: 'Rescuer',
          roleB: 'Vet Doctor',
          roleHelps: [
            { role: 'Rescuer', line: 'My bird hurt its tail in the rain!' },
            { role: 'Vet Doctor', line: 'I will wrap its tail. Two coins, please!' }
          ],
          artA: '../unit2-forest-lessons/art/baby_swallow.webp',
          artB: '../unit2-forest-lessons/art/vet.webp',
          demo: [
            { audio: '4a_demo_a', speaker: 'A', role: 'Rescuer',    text: 'Help, Doctor! My baby swallow fell in the rain and hurt its tail!' },
            { audio: '4a_demo_b', speaker: 'B', role: 'Vet Doctor', text: "Don't worry! Wait right here. I will wrap its tail gently. That is two coins, please." },
            { audio: '4a_demo_c', speaker: 'A', role: 'Rescuer',    text: 'Thank you! I paid the vet because I love my bird!' }
          ],
          phrases: [
            '<strong>Rescuer:</strong> My ___ fell in the rain and hurt its tail!',
            '<strong>Vet:</strong> I will help! That is ___ coins, please.',
            '<strong>ai Words:</strong> rain · paid · train · snail · tail · chain'
          ]
        },
        B: {
          title: 'Channel 4 Live Breaking News',
          sub: 'Reporter, Cameraman, Eyewitness & Sound FX broadcast the swallow rescue!',
          steps: ['ROLL CAMERA!', 'REPORT WHAT HAPPENED', 'HOLD UP PRODUCER SIGN!'],
          ruleAudio: '4a_rule_b',
          ruleText: 'Channel 4 Live Breaking News. Step one: Roll camera! Step two: Report what happened. Step three: Hold up your producer sign!',
          roleA: 'Reporter',
          roleB: 'Eyewitness',
          roleHelps: [
            { role: 'Reporter', line: 'What happened to the baby bird?' },
            { role: 'Eyewitness', line: 'Kind Go-Ne helped it in the rain!' }
          ],
          artA: '../unit2-forest-lessons/art/ranger_rosa_wave.webp',
          artB: '../unit2-forest-lessons/art/house_roof.webp',
          demo: [
            { audio: '4a_b1', speaker: 'A', role: 'Reporter',   text: 'Breaking news! A baby swallow fell in the cold rain!' },
            { audio: '4a_b2', speaker: 'B', role: 'Eyewitness', text: 'I saw kind Go-Ne rescue the bird and pay the vet!' },
            { audio: '4a_b3', speaker: 'A', role: 'Reporter',   text: 'Now the swallow is safe and brings a golden seed gift!' }
          ],
          phrases: [
            '<strong>Live!</strong> Welcome to Channel 4 Breaking News!',
            '<strong>Ask:</strong> What happened? Who helped the bird?',
            '<strong>Audience:</strong> Hold up LOUDER / FULL SENTENCE / 5 STARS!'
          ]
        },
        C: {
          title: 'Kind vs. Greedy Partner Hunt',
          sub: 'Compare Go-Ne and Wen-Shu — give advice for a happy village!',
          steps: ['COMPARE CHARACTERS', 'SHARE KIND ADVICE', 'FREEZE ON BELL!'],
          ruleAudio: '4a_rule_c',
          ruleText: 'Kind versus Greedy Partner Hunt. Step one: Compare characters. Step two: Share kind advice. Step three: Freeze on bell!',
          roleA: 'Go-Ne',
          roleB: 'Story Coach',
          roleHelps: [
            { role: 'Go-Ne', line: 'I paid the vet because I love my bird!' },
            { role: 'Story Coach', line: 'Kind hearts grow golden gifts!' }
          ],
          artA: '../unit2-forest-lessons/art/go_ne_happy.webp',
          artB: '../unit2-forest-lessons/art/seed_gold.webp',
          demo: [
            { audio: '4a_c1', speaker: 'A', role: 'Go-Ne',       text: 'I helped the baby swallow because it needed care!' },
            { audio: '4a_c2', speaker: 'B', role: 'Story Coach', text: 'Kind hearts grow golden gifts! Never be greedy!' },
            { audio: '4a_c3', speaker: 'A', role: 'Go-Ne',       text: 'Thank you! I paid the vet because I love my bird!' }
          ],
          phrases: [
            '<strong>Kind:</strong> Go-Ne helped the swallow because ___.',
            '<strong>Greedy:</strong> Do not throw a stone at birds!',
            '<strong>Moral:</strong> Kindness brings the best gift.'
          ]
        }
      },
      exit: {
        doorModel: 'I paid the vet two coins because the baby swallow hurt its tail in the rain.',
        wordBank: ['rain', 'paid', 'train', 'snail', 'tail', 'chain', 'swallow', 'vet', 'because', 'kind'],
        lieItems: [
          { text: 'The baby swallow hurt its tail in the cold rain.', isLie: false },
          { text: 'Go-Ne was kind and helped the little bird.', isLie: false },
          { text: 'The snail drove a rocket ship to the moon!', isLie: true }
        ],
        comic: [
          { img: '../unit2-forest-lessons/art/baby_swallow.webp', label: '1. WHO',    cap: 'A baby swallow fell in the rain.' },
          { img: '../unit2-forest-lessons/art/vet.webp',          label: '2. ACTION', cap: 'I paid the vet two coins.' },
          { img: '../unit2-forest-lessons/art/seed_gold.webp',    label: '3. GIFT!',  cap: '"Thank you for being kind!"' }
        ]
      },
      corners: [
        { q: 'Which word has the LONG /ai/ sound like RAIN?', ans: 1, opts: [
          { label: 'cat' },
          { label: 'snail' },
          { label: 'red' },
          { label: 'dog' }
        ]},
        { q: 'Who helped the hurt baby swallow get better?', ans: 0, opts: [
          { label: 'The kind vet',  img: '../unit2-forest-lessons/art/vet.webp' },
          { label: 'A stone',       img: '../unit2-forest-lessons/art/slingshot_stone.webp' },
          { label: 'The cold rain', img: '../unit2-forest-lessons/art/train_rain.webp' },
          { label: 'An old house',  img: '../unit2-forest-lessons/art/house_roof.webp' }
        ]},
        { q: 'What gift did the mother swallow bring to kind Go-Ne?', ans: 3, opts: [
          { label: 'A train',       img: '../unit2-forest-lessons/art/train_rain.webp' },
          { label: 'Three eggs',    img: '../unit2-forest-lessons/art/nest_eggs.webp' },
          { label: 'An owl',        img: '../unit2-forest-lessons/art/owl.webp' },
          { label: 'A golden seed', img: '../unit2-forest-lessons/art/seed_gold.webp' }
        ]}
      ],
      guide: [
        { t: 'Stage 1 · Freeze-Frame Hook (3m)', d: 'Question Words sprint + Play u2_g4_swallow_trailer.mp4! Hit FREEZE AT CLIMAX and take a 1/2/3 finger prediction poll!' },
        { t: 'Stage 2 · ai Stand/Sit Arena (6m)', d: 'Play each audio word. Whole class STANDS for long ai (rain, paid, train, snail, tail, chain) and SITS for trick words (cat, dog, red)!' },
        { t: 'Stage 3 · Live Mission (12m)', d: 'Choice A uses Vet Clipboards (Print Kit p.3). Choice B uses Channel 4 News Badges + Producer Hold-Up Signs so seated kids stay active! Run 5:00 per round.' },
        { t: 'Stage 4 · Showdown (7m)', d: 'Spotlight news crews / vet pairs. Award Audience Coach +5 points and launch Unit 2 Bomb 3D or Voice Actor Showdown.' },
        { t: 'Stage 5 · Exit Studio (5m)', d: 'Target 1–2 "ai" words + "because" in Secret Door / 2 Truths & 1 Lie / 3-Box Comic. Run the 4:00 writing timer!' },
        { t: 'Block 2 · Lesson 2 (35m)', d: 'Launch Winter Mystery Slingshot 2D (EASY set), built-in 4-Corner Body Vote, and Lantern Floor.' },
        { t: '3-Tier Support', d: 'Explorers: say one "ai" word + point to clipboard box. Detectives: 3-point vet sentence. Star Authors: broadcast a 3-sentence news update with "because"!' }
      ]
    }
  }
};
