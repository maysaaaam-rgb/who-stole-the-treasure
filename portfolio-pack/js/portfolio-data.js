/* ==========================================================================
   English Adventure Press — Dual-Grade A5 ANIME MYSTERY Storybooks
   Book 1 (g3): Pharaoh Tuti and the Runaway Scarab (3A Sun / 3B Moon)
   Book 2 (g4): Alice in 2027: The Mirror Portal Mystery! (4A Sun / 4B Moon)
   ========================================================================== */

window.EAA_MYSTERY_BOOKS = {
  g3: {
    id: 'g3',
    tabLabel: 'Grade 3 · Old Egypt',
    edA: '3A',
    edB: '3B',
    gameSetId: 's2-g3-mystery',
    twinGradeLabel: 'Grade 4 (4A / 4B)',
    shortTitle: 'Pharaoh Tuti and the Runaway Scarab',
    vocabWords: [
      { word: 'SCARAB',  hint: 'The golden clockwork beetle with secret gears', img: 'assets/g3-ch1-p3.jpg' },
      { word: 'SEAL',    hint: 'The red lotus wax lock snapped on Tuti’s box',  img: 'assets/g3-ch1-p2.jpg' },
      { word: 'SHADOW',  hint: 'The hooded figure who turned the star-key',     img: 'assets/g3-ch1-p4.jpg' },
      { word: 'KEYHOLE', hint: 'Hidden star lock with a left-hand scratch',     img: 'assets/g3-ch2-p10.jpg' },
      { word: 'LOTUS',   hint: 'The golden royal flower that woke the crystal', img: 'assets/g3-ch3-p16.jpg' },
      { word: 'CRYSTAL', hint: 'Blazing Sun gem that saved the Nile Lantern',   img: 'assets/g3-ch3-p17.jpg' }
    ],
    questionSprint: [
      { q: '____ broke the royal wax seal at dawn?', ans: 'Who', full: 'A shadowy suspect broke the royal wax seal at dawn.', wrong: ['Where', 'When'] },
      { q: '____ did the Golden Scarab fly first?', ans: 'Where', full: 'The Golden Scarab flew to the Pyramid Market.', wrong: ['Who', 'How old'] },
      { q: '____ crumbs were stuck on the golden latch?', ans: 'What', full: 'Purple honey-fig crumbs were stuck on the latch.', wrong: ['Who', 'Where'] },
      { q: '____ was Merchant Zaki baking bread at the market?', ans: 'When', full: 'Merchant Zaki was baking bread at sunrise.', wrong: ['Who', 'What'] }
    ],
    exitPrompts: {
      question: 'Where did the Golden Scarab fly, and what clue did the crew find?',
      badTrap: 'Pyramid Market.',
      goodModel: 'The Golden Scarab flew to the Pyramid Market, and they found a left-hand scratch.',
      starterA: 'The Golden Scarab flew to the ________.',
      starterB: 'I suspect ________ because ________.',
      wordBank: ['Pyramid Market', 'wax seal', 'honey-figs', 'left hand', 'Golden Lotus', 'Sun Crystal']
    },
    cover: {
      img: 'assets/g3-cover.jpg',
      alt: 'Pharaoh Tuti and Mimi chasing the glowing clockwork scarab under a starry Nile sky while a hooded shadow holds a star-key',
      series: 'A Nile River Anime Mystery',
      titleMain: 'Pharaoh Tuti',
      titleSub: 'and the Runaway Scarab',
      backEyebrow: 'An Ancient Egypt Anime Mystery',
      backLead: 'A broken royal seal.<br />A shadow in the mist.<br />One liar across four classes!',
      backBlurb: '6:00 AM. The Great Festival Lantern goes dark — and Pharaoh Tuti’s locked Golden Scarab box is cracked open with a snapped wax seal! Someone on the royal boat turned its secret key in the dark. Catch the runaway scarab and unmask the shadow before sunset!',
      backTeaser: 'Five suspects. Three hidden clues. Can your class catch the liar?',
      ruleA: 'This is the <strong>Class 3A Sun Edition</strong>. Half of the clues are hidden in <strong>Class 3B</strong> and <strong>Grade 4</strong> — interview them in English to crack the Royal Cipher!',
      ruleB: 'This is the <strong>Class 3B Moon Edition</strong>. Half of the clues are hidden in <strong>Class 3A</strong> and <strong>Grade 4</strong> — interview them in English to crack the Royal Cipher!',
      castLine: 'Showcase Roles: Pharaoh Tuti · Queen Nefer · Scribe Layla · Captain Rami · Guard Omar · Merchant Zaki · Tomb Mummy',
      pubSub: 'Folded A5 Anime Mystery Reader · Grade 3 Showcase'
    },
    chapters: [
      /* ---------------- G3 CHAPTER 1 (PAGES 1-2) ---------------- */
      {
        num: 1,
        pages: [1, 2],
        title: 'Morning on the River Nile',
        sceneTitle: 'The Shadow & The Broken Seal',
        leftTip: 'Tap any bubble!',
        rightTip: 'Roles: Tuti · Nefer · Layla · Rami · Omar · Mimi',
        nextTeaser: 'Turn the page for Chapter 2: Chaos at the Pyramid Market →',
        leftPanels: [
          {
            num: 1, wide: true, img: 'assets/g3-ch1-p1.jpg', pos: 'center 52%',
            narrator: { text: '6:00 AM. A strange cold mist covered the River Nile…', pitch: 0.96 },
            bubbles: [
              { role: 'rami', name: 'Captain Rami', text: '“The Festival Lantern just went dark! The river is losing light!”', say: 'The Festival Lantern just went dark! The river is losing light!', pitch: 1.0, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 39%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“Only Tuti’s Golden Scarab can wake the Sun Crystal — open the vault!”', say: "Only Tuti's Golden Scarab can wake the Sun Crystal — open the vault!", pitch: 1.12, tail: 'tail-dl', style: 'top: 6px; left: 53%; max-width: 43%;' }
            ]
          },
          {
            num: 2, wide: false, fitW: true, bg: '#2e4665', img: 'assets/g3-ch1-p2.jpg',
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“WAIT — the wax seal is BROKEN! Who opened my box?!”', say: 'Wait — the wax seal is broken! Who opened my box?!', pitch: 1.06, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'nefer', name: 'Queen Nefer', text: '“Not me, brother… I haven’t moved since dawn.”', say: "Not me, brother... I haven't moved since dawn.", pitch: 1.08, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 3, wide: false, fitW: true, bg: '#0a1c2b', img: 'assets/g3-ch1-p3.jpg',
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“IMPOSSIBLE! Someone wound the secret key — IT’S ESCAPING!”', say: "Impossible! Someone wound the secret key — it's escaping!", pitch: 1.1, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 68%;' }
            ],
            sfx: { text: 'KRR-ZING!', style: 'top: 29%; right: 8%; color: #f59e0b; transform: rotate(-7deg);' }
          }
        ],
        rightPanels: [
          {
            num: 4, wide: false, fitW: true, bg: '#0d101c', img: 'assets/g3-ch1-p4.jpg',
            narrator: { text: 'Someone on THIS boat wound the star-key in the dark…', pitch: 0.94 },
            bubbles: [
              { role: 'mimi', name: 'Mimi', text: '“MRRROW!”', say: 'Meow! I saw who did it!', pitch: 1.32, tail: 'tail-dr', style: 'bottom: 24%; right: 6px; max-width: 38%;' }
            ]
          },
          {
            num: 5, wide: false, fitW: true, bg: '#4a5472', img: 'assets/g3-ch1-p5.jpg',
            bubbles: [
              { role: 'omar', name: 'Guard Omar', text: '“W-wait! Why look at ME?! I didn’t touch it!”', say: "Wait! Why look at me?! I didn't touch it!", pitch: 1.05, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 47%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“Look! A torn map — it flew to the Pyramid Market!”', say: 'Look! A torn map — it flew to the Pyramid Market!', pitch: 1.13, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 49%;' }
            ]
          },
          {
            num: 6, wide: true, img: 'assets/g3-ch1-p6.jpg', pos: 'center 52%',
            narrator: { text: 'One of these five friends is LYING… and the Nile goes dark at sunset!', pitch: 0.95 },
            bubbles: [
              { role: 'rami', name: 'Captain Rami', text: '“Brace yourselves… the Market hides more than spices!”', say: 'Brace yourselves... the Pyramid Market hides more than spices!', pitch: 1.0, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 39%;' },
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Nobody leaves until we unmask the shadow!”', say: 'Nobody leaves until we unmask the shadow!', pitch: 1.08, tail: 'tail-dl', style: 'top: 6px; left: 55%; max-width: 41%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>3A CLUE #1:</strong> Sticky purple <strong>honey-fig crumbs</strong> are on the broken wax latch!',
          ask: 'Ask 3B: “Who ate honey-figs today?”',
          say: 'Clue 1 for Class 3 A. Sticky purple honey-fig crumbs are on the broken wax latch! Ask a detective in Class 3 B: Who ate honey-figs today?'
        },
        clueB: {
          html: '<strong>3B CLUE #1:</strong> Layla, Nefer, Omar &amp; Zaki ate figs (<strong>Rami hates figs!</strong>)',
          ask: 'Ask 3A: “What was on the broken latch?”',
          say: 'Clue 1 for Class 3 B. Layla, Nefer, Omar and Zaki ate figs, while Captain Rami hates figs! Ask Class 3 A: What was on the broken latch?'
        }
      },

      /* ---------------- G3 CHAPTER 2 (PAGES 3-4) ---------------- */
      {
        num: 2,
        pages: [3, 4],
        title: 'Chaos at the Pyramid Market!',
        sceneTitle: 'Eyes in the Dark',
        leftTip: 'Watch everyone’s LEFT hand!',
        rightTip: 'Roles: Tuti · Nefer · Layla · Zaki · Omar · Mimi',
        nextTeaser: 'Next: Chapter 3 — Trapped in the Sleepy Mummy’s Tomb! →',
        leftPanels: [
          {
            num: 7, wide: true, img: 'assets/g3-ch2-p7.jpg', pos: 'center 55%',
            narrator: { text: 'Shadows stretched across the Pyramid Market as the crew gave chase!', pitch: 0.96 },
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Don’t lose that glowing trail — block the alley!”', say: "Don't lose that glowing trail — block the alley!", pitch: 1.08, tail: 'tail-dl', style: 'top: 41px; left: 9px; max-width: 37%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“Wait… someone here knows where it’s heading!”', say: "Wait... someone here knows where it's heading!", pitch: 1.13, tail: 'tail-dl', style: 'top: 6px; left: 53%; max-width: 43%;' }
            ]
          },
          {
            num: 8, wide: false, fitW: true, bg: '#29272d', img: 'assets/g3-ch2-p8.jpg',
            bubbles: [
              { role: 'zaki', name: 'Merchant Zaki', text: '“W-why stare at me?! I’ve been stirring spice all day!”', say: "Why stare at me?! I've been stirring spice all day!", pitch: 1.0, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'omar', name: 'Guard Omar', text: '“O-okay, I hid ONE honey-fig! That’s not a crime!”', say: "Okay, I hid one honey-fig! That's not a crime!", pitch: 1.05, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 9, wide: false, fitW: true, bg: '#423f64', img: 'assets/g3-ch2-p9.jpg',
            bubbles: [
              { role: 'nefer', name: 'Queen Nefer', text: '“Careful… secrets slip easily if you drop them.”', say: 'Careful... secrets slip easily if you drop them.', pitch: 1.08, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“Hmm… watch which hand everyone uses!”', say: 'Hmm... watch which hand everyone uses!', pitch: 1.14, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          }
        ],
        rightPanels: [
          {
            num: 10, wide: false, fitW: true, bg: '#1a2130', img: 'assets/g3-ch2-p10.jpg',
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“A hidden star keyhole under the gold trim?!”', say: 'A hidden star keyhole under the gold trim?!', pitch: 1.08, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“And a fresh silver scratch on the LEFT side!”', say: 'And a fresh silver scratch on the left side!', pitch: 1.14, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 11, wide: false, fitW: true, bg: '#232543', img: 'assets/g3-ch2-p11.jpg',
            bubbles: [
              { role: 'zaki', name: 'Merchant Zaki', text: '“Gasp! Nobody enters that cursed Pyramid Tomb!”', say: 'Gasp! Nobody enters that cursed Pyramid Tomb!', pitch: 1.0, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 58%;' },
              { role: 'mimi', name: 'Mimi', text: '“HISSS-MEOW!”', say: 'Hiss meow!', pitch: 1.34, tail: 'tail-dl', style: 'top: 4px; right: 5px; max-width: 38%;' }
            ]
          },
          {
            num: 12, wide: true, img: 'assets/g3-ch2-p12.jpg', pos: 'center 54%',
            narrator: { text: 'Cold wind blew from the dark stairs… and TWO GOLDEN EYES opened!', pitch: 0.94 },
            bubbles: [
              { role: 'omar', name: 'Guard Omar', text: '“S-STOP! Something in the dark is WATCHING us!!”', say: 'Stop! Something in the dark is watching us!!', pitch: 1.06, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 39%;' },
              { role: 'nefer', name: 'Queen Nefer', text: '“Don’t turn back now. Raise the torch, Tuti!”', say: "Don't turn back now. Raise the torch, Tuti!", pitch: 1.09, tail: 'tail-dl', style: 'top: 6px; left: 53%; max-width: 43%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>3A CLUE #2:</strong> The silver scratch proves a <strong>LEFT-HANDED</strong> culprit!',
          ask: 'Ask 3B: “Which suspects are left-handed?”',
          say: 'Clue 2 for Class 3 A. The silver scratch proves a left-handed culprit! Ask Class 3 B: Which suspects are left-handed?'
        },
        clueB: {
          html: '<strong>3B CLUE #2:</strong> <strong>Nefer, Zaki &amp; Rami</strong> are LEFT-handed (<strong>Omar &amp; Layla right!</strong>)',
          ask: 'Ask 3A: “Which hand scratched the lock?”',
          say: 'Clue 2 for Class 3 B. Nefer, Zaki, and Rami are left-handed, clearing Omar and Layla! Ask Class 3 A: Which hand scratched the lock?'
        }
      },

      /* ---------------- G3 CHAPTER 3 (PAGES 5-6) ---------------- */
      {
        num: 3,
        pages: [5, 6],
        title: 'The Sleepy Mummy’s Secret Tomb!',
        sceneTitle: 'Trapped in the Pyramid',
        leftTip: 'Check Zaki’s sunrise alibi!',
        rightTip: 'Roles: Tuti · Nefer · Layla · Omar · Mummy · Mimi',
        nextTeaser: 'Next: Chapter 4 — Showdown at the Grand Nile Festival! →',
        leftPanels: [
          {
            num: 13, wide: true, img: 'assets/g3-ch3-p13.jpg', pos: 'center 54%',
            narrator: { text: 'BOOM! The heavy stone door slammed shut — trapping them inside!', pitch: 0.94 },
            bubbles: [
              { role: 'omar', name: 'Guard Omar', text: '“WE’RE LOCKED IN! Who pulled that lever?!”', say: "We're locked in! Who pulled that lever?!", pitch: 1.06, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 37%;' },
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Stay calm! Follow Mimi toward that golden chamber!”', say: 'Stay calm! Follow Mimi toward that golden chamber!', pitch: 1.08, tail: 'tail-dr', style: 'top: 6px; left: 52%; max-width: 44%;' }
            ]
          },
          {
            num: 14, wide: false, fitW: true, bg: '#37251a', img: 'assets/g3-ch3-p14.jpg',
            bubbles: [
              { role: 'omar', name: 'Guard Omar', text: '“AAAAGH! THE TOMB GUARDIAN IS AWAKE!!”', say: 'Aaaagh! The Tomb Guardian is awake!!', pitch: 1.08, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 47%;' },
              { role: 'mummy', name: 'Tomb Mummy', text: '“WHO DARES… *yaaawn*… oh! Did you bring snacks?”', say: 'Who dares... yaaawn... oh! Did you bring snacks?', pitch: 0.92, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 49%;' }
            ]
          },
          {
            num: 15, wide: false, fitW: true, bg: '#121b27', img: 'assets/g3-ch3-p15.jpg',
            bubbles: [
              { role: 'mummy', name: 'Tomb Mummy', text: '“Merchant Zaki baked me this bread at the market at 6:00 AM!”', say: 'Merchant Zaki baked me this bread at the market at six A M!', pitch: 0.93, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'layla', name: 'Scribe Layla', text: '“WAIT — then Zaki wasn’t at the Palace Dock! He’s innocent!”', say: "Wait — then Zaki wasn't at the Palace Dock! He's innocent!", pitch: 1.15, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          }
        ],
        rightPanels: [
          {
            num: 16, wide: false, fitW: true, bg: '#091721', img: 'assets/g3-ch3-p16.jpg',
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“The scarab wasn’t running away — it’s a KEY!”', say: "The scarab wasn't running away — it's a key!", pitch: 1.08, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 54%;' },
              { role: 'mimi', name: 'Mimi', text: '“MRR-OW!”', say: 'Meow!', pitch: 1.34, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 40%;' }
            ],
            sfx: { text: 'CLACK-GLOW!', style: 'bottom: 10%; left: 34%; color: #38bdf8;' }
          },
          {
            num: 17, wide: false, fitW: true, bg: '#0d131f', img: 'assets/g3-ch3-p17.jpg',
            bubbles: [
              { role: 'layla', name: 'Scribe Layla', text: '“The lost Sun Crystal! Someone LED us here to save the Nile!”', say: 'The lost Sun Crystal! Someone led us here to save the Nile!', pitch: 1.15, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'nefer', name: 'Queen Nefer', text: '“…Sometimes a royal secret is the only way.”', say: 'Sometimes a royal secret is the only way.', pitch: 1.08, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          },
          {
            num: 18, wide: true, img: 'assets/g3-ch3-p18.jpg', pos: 'center 52%',
            narrator: { text: 'Through a secret passage they burst out — as the last sunlight faded!', pitch: 0.96 },
            bubbles: [
              { role: 'mummy', name: 'Tomb Mummy', text: '“Run, young Pharaoh! Ten minutes till nightfall!”', say: 'Run, young Pharaoh! Ten minutes till nightfall!', pitch: 0.93, tail: 'tail-dr', style: 'top: 41px; left: 8px; max-width: 37%;' },
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“To the harbor — AND tonight I unmask our secret mastermind!”', say: 'To the harbor — and tonight I unmask our secret mastermind!', pitch: 1.08, tail: 'tail-dl', style: 'top: 6px; left: 50%; max-width: 46%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>3A CLUE #3:</strong> <strong>Zaki</strong> was 2 miles away at 6:00 AM — <strong>NOT at the dock!</strong>',
          ask: 'Ask Grade 4: “What flower crown is on Alice’s Mirror?”',
          say: 'Clue 3 for Class 3 A. Merchant Zaki was two miles away at six A M, clearing him! Now ask a Grade 4 detective: What royal flower crown is carved on Alice’s Magic Mirror?'
        },
        clueB: {
          html: '<strong>3B CLUE #3:</strong> A <strong>Golden Lotus</strong> woke the vault — check who wears one!',
          ask: 'Ask 3A: “Is Zaki cleared?” + Ask G4 about the Mirror!',
          say: 'Clue 3 for Class 3 B. A Golden Lotus woke the vault! Ask Class 3 A about Zaki’s alibi, and ask Grade 4 what royal flower crown is on Alice’s Mirror!'
        }
      },

      /* ---------------- G3 CHAPTER 4 (PAGES 7-8) ---------------- */
      {
        num: 4,
        pages: [7, 8],
        title: 'The Grand Nile Festival!',
        sceneTitle: 'Unmasking the Mastermind',
        leftTip: 'Act out your role loud & proud!',
        rightTip: 'All 7 Roles On Stage · Final Cipher on Page 10!',
        nextTeaser: 'Turn to Pages 9–10: Suspect Casefile & Sealed 5-Glyph Cipher →',
        leftPanels: [
          {
            num: 19, wide: true, img: 'assets/g3-ch4-p19.jpg', pos: 'center 54%',
            narrator: { text: 'Night fell over the River Nile. The shattered beacon stood cold and dark…', pitch: 0.95 },
            bubbles: [
              { role: 'rami', name: 'Captain Rami', text: '“The river is pitch-black! Where is Pharaoh Tuti?!”', say: 'The river is pitch-black! Where is Pharaoh Tuti?!', pitch: 1.0, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 38%;' },
              { role: 'zaki', name: 'Merchant Zaki', text: '“Wait — look up on the temple steps! A golden light!”', say: 'Wait — look up on the temple steps! A golden light!', pitch: 1.02, tail: 'tail-dl', style: 'top: 6px; left: 49%; max-width: 42%;' }
            ]
          },
          {
            num: 20, wide: false, fitW: true, bg: '#2b345c', img: 'assets/g3-ch4-p20.jpg',
            bubbles: [
              { role: 'nefer', name: 'Queen Nefer', text: '“Faster, Tuti! Before the last lantern dies!”', say: 'Faster, Tuti! Before the last lantern dies!', pitch: 1.1, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 47%;' },
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Stand back — igniting the Sun Crystal!”', say: 'Stand back — igniting the Sun Crystal!', pitch: 1.08, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 49%;' }
            ]
          },
          {
            num: 21, wide: false, fitW: true, bg: '#49495b', img: 'assets/g3-ch4-p21.jpg',
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“AWAKEN, LIGHT OF THE NILE!”', say: 'Awaken, light of the Nile!', pitch: 1.08, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 46%;' },
              { role: 'rami', name: 'Captain Rami', text: '“INCREDIBLE! The whole river is glowing gold!”', say: 'Incredible! The whole river is glowing gold!', pitch: 1.02, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 50%;' }
            ],
            sfx: { text: 'FWOOSH-SHINE!', style: 'bottom: 10%; left: 31%; color: #fbbf24;' }
          }
        ],
        rightPanels: [
          {
            num: 22, wide: false, fitW: true, bg: '#172e50', img: 'assets/g3-ch4-p22.jpg',
            bubbles: [
              { role: 'omar', name: 'Guard Omar', text: '“Whew! Sweet mango juice and honey cakes!”', say: 'Whew! Sweet mango juice and honey cakes!', pitch: 1.05, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'mummy', name: 'Tomb Mummy', text: '“Best night in three thousand years!”', say: 'Best night in three thousand years!', pitch: 0.93, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 23, wide: false, fitW: true, bg: '#151a31', img: 'assets/g3-ch4-p23.jpg', imgStyle: 'height: 79%; object-position: center bottom;',
            bubbles: [
              { role: 'layla', name: 'Scribe Layla', text: '“One truth remains: Figs… Left Hand… Golden Lotus!”', say: 'One truth remains: Figs... Left Hand... and a Golden Lotus!', pitch: 1.15, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 51%;' },
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Case closed! I know who was under that hood!”', say: 'Case closed! I know who was under that hood!', pitch: 1.08, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 45%;' }
            ]
          },
          {
            num: 24, wide: true, img: 'assets/g3-ch4-p24.jpg', pos: 'center 52%',
            narrator: { text: 'The mastermind’s 5-letter name is locked on Page 10 — can you crack it?', pitch: 0.96 },
            bubbles: [
              { role: 'tuti', name: 'Pharaoh Tuti', text: '“Now it’s YOUR turn, detectives — who broke the seal?”', say: "Now it's your turn, detectives — who broke the seal?", pitch: 1.08, tail: 'tail-dc', style: 'top: 40px; left: 10px; max-width: 40%;' },
              { role: 'nefer', name: 'Queen Nefer', text: '“Shhh… decode the 5 Royal Glyphs to prove it.”', say: 'Shhh... decode the five Royal Glyphs to prove it.', pitch: 1.09, tail: 'tail-dl', style: 'top: 6px; left: 54%; max-width: 42%;' }
            ]
          }
        ],
        finaleStrip: {
          html: '<strong>SHOWCASE STAGE CHALLENGE:</strong> Pick your character role and perform all 6 panels with dramatic anime voices!',
          ask: 'Crack the Cipher on Page 10 →',
          say: 'Showcase Stage Challenge! Pick your character role and perform all six panels with dramatic anime voices, then crack the Royal Cipher on Page 10!'
        }
      }
    ],
    casefile: {
      eyebrow: 'Royal Detective Casefile',
      heading: 'Who Was the Hooded Shadow?',
      checkLabels: ['Ate figs?', 'Left-hand?', 'At dock?'],
      suspects: [
        { name: 'Scribe Layla',  role: 'Royal Scribe', img: 'assets/sus-layla.jpg' },
        { name: 'Captain Rami',  role: 'Boat Captain', img: 'assets/sus-rami.jpg' },
        { name: 'Merchant Zaki', role: 'Spice Baker',  img: 'assets/sus-zaki.jpg' },
        { name: 'Guard Omar',    role: 'Palace Guard', img: 'assets/sus-omar.jpg' },
        { name: 'Queen Nefer',   role: 'Royal Sister', img: 'assets/sus-nefer.jpg' }
      ],
      interviews: [
        { twin: true,  clueLabel: 'Clue #1 (Figs):' },
        { twin: true,  clueLabel: 'Clue #2 (Hand):' },
        { twin: false, otherGrade: 'Grade 4', clueLabel: 'Mirror Crest:' }
      ],
      cipherHeading: 'The Sealed 5-Glyph Royal Cipher',
      cipherDesc: 'The secret mastermind’s 5-letter name is <strong>sealed in royal hieroglyphs</strong> so nobody can peek on Day 1! Combine your clues from <strong>Class 3A</strong>, <strong>Class 3B</strong>, and <strong>Grade 4’s Magic Mirror</strong>:',
      glyphs: ['waves', 'sun', 'lotus', 'sun', 'pyramid'],
      hints: [
        'Ch. 1 (3A + 3B) → Fig Clue',
        'Ch. 2 (3A + 3B) → Left-Hand Scratch',
        'Ch. 3 + Grade 4 Mirror → Center Lotus Glyph!'
      ],
      crossGradeTitle: 'GRADE 3 ↔ GRADE 4 TIME-PORTAL CLUE:',
      crossGradePrompt: 'Ask a <strong>4A or 4B student</strong> in English:<br /><em>“Excuse me! Which royal flower crown is carved on Alice’s Magic Mirror in 2027?”</em>'
    }
  },

  /* ========================================================================
     BOOK 2 (GRADE 4): ALICE IN 2027 — THE MIRROR PORTAL MYSTERY!
     ======================================================================== */
  g4: {
    id: 'g4',
    tabLabel: 'Grade 4 · Alice in 2027',
    edA: '4A',
    edB: '4B',
    gameSetId: 's2-g4-mystery',
    twinGradeLabel: 'Grade 3 (3A / 3B)',
    shortTitle: 'Alice in 2027: The Mirror Portal Mystery!',
    vocabWords: [
      { word: 'MIRROR',   hint: 'The Golden Lotus time portal into 2027',        img: 'assets/g4-ch1-p1.jpg' },
      { word: 'HACKER',   hint: 'The mysterious coder who deleted the footage',  img: 'assets/g4-ch1-p6.jpg' },
      { word: 'SNEAKER',  hint: 'Bright red high-top shoe caught on camera',     img: 'assets/g4-ch2-p9.jpg' },
      { word: 'GLASSES',  hint: 'Purple lenses worn by Hatter Leo',              img: 'assets/g4-ch2-p10.jpg' },
      { word: 'SCANNER',  hint: 'Human thumbprint lock that cleared Chesh Cat',  img: 'assets/g4-ch3-p14.jpg' },
      { word: 'BATTERY',  hint: 'Glowing 2027 solar cube that saved Wonderland', img: 'assets/g4-ch3-p16.jpg' }
    ],
    questionSprint: [
      { q: '____ hacked the Golden Lotus Mirror keypad?', ans: 'Who', full: 'A secret coder hacked the Golden Lotus Mirror keypad.', wrong: ['Where', 'When'] },
      { q: '____ spilled beside the hacked museum mirror?', ans: 'What', full: 'Pink strawberry boba spilled beside the mirror.', wrong: ['Who', 'Where'] },
      { q: '____ did the shadow hide at the end of Chapter 1?', ans: 'Where', full: 'The shadow hid inside the Robot Boba Café.', wrong: ['Who', 'When'] },
      { q: '____ happened when Alice plugged in the Solar Battery?', ans: 'What', full: 'Wonderland’s frozen Clock Tower chimed again!', wrong: ['Who', 'Where'] }
    ],
    exitPrompts: {
      question: 'Why did the mystery coder open the 2027 Mirror Portal?',
      badTrap: 'Solar battery.',
      goodModel: 'The mystery coder opened the portal because Wonderland’s clock froze at six.',
      starterA: 'In 2027, Alice and Dash found ________.',
      starterB: 'I suspect ________ because ________.',
      wordBank: ['strawberry boba', 'red sneakers', 'no glasses', 'Solar Battery', 'Golden Scarab', 'frozen clock']
    },
    cover: {
      img: 'assets/g4-cover.jpg',
      alt: 'Alice stepping through the glowing Golden Lotus Magic Mirror into twilight 2027 with Dash Rabbit',
      series: 'A Wonderland × 2027 Anime Mystery',
      titleMain: 'Alice in 2027',
      titleSub: 'The Mirror Portal Mystery!',
      backEyebrow: 'A Time-Portal Anime Whodunit',
      backLead: 'Time froze at 6:00.<br />Cameras erased.<br />One secret hacker across four classes!',
      backBlurb: 'Wonderland freezes mid-second like a glitched video game — and someone hacks the Golden Lotus Mirror into twilight 2027! Someone in Alice’s own crew erased the security cameras and left three tiny clues behind. Unmask the hacker before the portal seals forever!',
      backTeaser: 'Five suspects. Deleted cameras. Can your class decode the truth?',
      ruleA: 'This is the <strong>Class 4A Sun Edition</strong>. Half of the clues are hidden in <strong>Class 4B</strong> and <strong>Grade 3</strong> — interview them in English to decode the 2027 Cipher!',
      ruleB: 'This is the <strong>Class 4B Moon Edition</strong>. Half of the clues are hidden in <strong>Class 4A</strong> and <strong>Grade 3</strong> — interview them in English to decode the 2027 Cipher!',
      castLine: 'Showcase Roles: Alice · Dash Rabbit · Hatter Leo · Judge Ruby · Maya Hare · Chesh Cat · Boba Bot',
      pubSub: 'Folded A5 Anime Mystery Reader · Grade 4 Showcase'
    },
    chapters: [
      /* ---------------- G4 CHAPTER 1 (PAGES 1-2) ---------------- */
      {
        num: 1,
        pages: [1, 2],
        title: 'Through the Lotus Mirror into 2027!',
        sceneTitle: 'The Glitch & The Shadow',
        leftTip: 'Tap any bubble!',
        rightTip: 'Roles: Alice · Dash · Leo · Ruby · Maya · Chesh',
        nextTeaser: 'Turn the page for Chapter 2: Lockdown at the Robot Boba Café →',
        leftPanels: [
          {
            num: 1, wide: true, img: 'assets/g4-ch1-p1.jpg', pos: 'center 44%',
            narrator: { text: '6:00 PM. Wonderland froze mid-second — and the Lotus Mirror cracked open!', pitch: 0.95 },
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“WHOA! We tumbled straight into a 2027 museum!”', say: 'Whoa! We tumbled straight into a 2027 museum!', pitch: 1.12, tail: 'tail-dl', style: 'top: 40px; left: 20%; max-width: 35%;' },
              { role: 'maya', name: 'Maya Hare', text: '“Impossible… who typed the secret override code?!”', say: 'Impossible... who typed the secret override code?!', pitch: 1.14, tail: 'tail-dl', style: 'top: 6px; right: 8px; max-width: 43%;' }
            ]
          },
          {
            num: 2, wide: false, fitW: true, bg: '#a18b6e', img: 'assets/g4-ch1-p2.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Wait — the keypad was HACKED! And fresh pink boba spilled!”', say: 'Wait — the keypad was hacked! And fresh pink boba spilled!', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'dash', name: 'Dash Rabbit', text: '“Worse! If that portal closes, Wonderland stays frozen FOREVER!”', say: 'Worse! If that portal closes, Wonderland stays frozen forever!', pitch: 1.16, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          },
          {
            num: 3, wide: false, fitW: true, bg: '#817f7b', img: 'assets/g4-ch1-p3.jpg',
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“MY CROWN! It’s glitching like a ghost hologram!”', say: "My crown! It's glitching like a ghost hologram!", pitch: 1.06, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'maya', name: 'Maya Hare', text: '“LOOK! A dark shadow just slipped out the glass doors!”', say: 'Look! A dark shadow just slipped out the glass doors!', pitch: 1.14, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          }
        ],
        rightPanels: [
          {
            num: 4, wide: false, fitW: true, bg: '#4a4e8c', img: 'assets/g4-ch1-p4.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Glowing pink drops on the street — don’t lose them, Dash!”', say: "Glowing pink drops on the street — don't lose them, Dash!", pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'dash', name: 'Dash Rabbit', text: '“Not my boba — I HATE sweet boba! Turbo mode!”', say: 'Not my boba — I hate sweet boba! Turbo mode!', pitch: 1.16, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ],
            sfx: { text: 'VZZ-ZOOM!', style: 'bottom: 12%; left: 32%; color: #38bdf8; transform: rotate(-6deg);' }
          },
          {
            num: 5, wide: false, fitW: true, bg: '#627689', img: 'assets/g4-ch1-p5.jpg',
            bubbles: [
              { role: 'maya', name: 'Maya Hare', text: '“Watch out — a security drone is scanning us!”', say: 'Watch out — a security drone is scanning us!', pitch: 1.14, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'chesh', name: 'Chesh Cat', text: '“Hehehe… hunting a hacker? Check the Boba Café!”', say: 'Hehehe... hunting a hacker? Check the Boba Cafe!', pitch: 1.02, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 6, wide: true, img: 'assets/g4-ch1-p6.jpg', pos: 'center 50%',
            narrator: { text: 'Inside the café window, a pitch-black shadow moved behind the glass…', pitch: 0.94 },
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“FREEZE! Someone is hiding inside that café right now!”', say: 'Freeze! Someone is hiding inside that cafe right now!', pitch: 1.07, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 39%;' },
              { role: 'leo', name: 'Hatter Leo', text: '“…Strange. The door has been locked from the inside.”', say: 'Strange... The door has been locked from the inside.', pitch: 1.02, tail: 'tail-dr', style: 'top: 6px; right: 8px; max-width: 43%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>4A CLUE #1:</strong> Fresh <strong>pink strawberry boba</strong> spilled on the hacked keypad!',
          ask: 'Ask 4B: “Who ordered strawberry boba today?”',
          say: 'Clue 1 for Class 4 A. Fresh pink strawberry boba spilled on the hacked keypad! Ask Class 4 B: Who ordered strawberry boba today?'
        },
        clueB: {
          html: '<strong>4B CLUE #1:</strong> <strong>Leo, Ruby &amp; Maya</strong> ordered boba (<strong>Dash hates boba!</strong>)',
          ask: 'Ask 4A: “What spilled on the keypad?”',
          say: 'Clue 1 for Class 4 B. Leo, Ruby, and Maya ordered strawberry boba, clearing Dash! Ask Class 4 A: What spilled on the keypad?'
        }
      },

      /* ---------------- G4 CHAPTER 2 (PAGES 3-4) ---------------- */
      {
        num: 2,
        pages: [3, 4],
        title: 'Chaos at the Robot Boba Café!',
        sceneTitle: 'The Deleted Security Footage',
        leftTip: 'Check shoes & glasses!',
        rightTip: 'Roles: Alice · Dash · Leo · Ruby · Maya · Boba Bot · Chesh',
        nextTeaser: 'Next: Chapter 3 — Alarm Atop the Solar Science Tower! →',
        leftPanels: [
          {
            num: 7, wide: true, img: 'assets/g4-ch2-p7.jpg', pos: 'center 58%',
            narrator: { text: 'Inside the café, everyone eyed each other across the glowing tables…', pitch: 0.95 },
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“Nobody moves! One of us hacked that Mirror — confess!”', say: 'Nobody moves! One of us hacked that Mirror — confess!', pitch: 1.07, tail: 'tail-dr', style: 'top: 41px; left: 9px; max-width: 38%;' },
              { role: 'bot', name: 'Boba Bot', text: '“ALERT! Museum security video was DELETED ten minutes ago!”', say: 'Alert! Museum security video was deleted ten minutes ago!', pitch: 1.22, tail: 'tail-dl', style: 'top: 6px; right: 8px; max-width: 44%;' }
            ]
          },
          {
            num: 8, wide: false, fitW: true, bg: '#a59379', img: 'assets/g4-ch2-p8.jpg',
            bubbles: [
              { role: 'leo', name: 'Hatter Leo', text: '“GAH! Boba Bot! I’m blind without my purple glasses!”', say: "Gah! Boba Bot! I'm blind without my purple glasses!", pitch: 1.04, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'dash', name: 'Dash Rabbit', text: '“Wait — did someone push the robot to distract us?!”', say: 'Wait — did someone push the robot to distract us?!', pitch: 1.16, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ],
            sfx: { text: 'CRASH-SPLASH!', style: 'bottom: 10%; left: 31%; color: #ec4899;' }
          },
          {
            num: 9, wide: false, fitW: true, bg: '#656975', img: 'assets/g4-ch2-p9.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Aha! Backup frame recovered — a BRIGHT RED sneaker!”', say: 'Aha! Backup frame recovered — a bright red sneaker!', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'ruby', name: 'Judge Ruby', text: '“Don’t look at me! My sneakers are pure silver!”', say: "Don't look at me! My sneakers are pure silver!", pitch: 1.07, tail: 'tail-dl', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          }
        ],
        rightPanels: [
          {
            num: 10, wide: false, fitW: true, bg: '#b2946a', img: 'assets/g4-ch2-p10.jpg',
            bubbles: [
              { role: 'leo', name: 'Hatter Leo', text: '“Zoom in on the mirror glass — the hacker wore NO glasses!”', say: 'Zoom in on the mirror glass — the hacker wore no glasses!', pitch: 1.04, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'alice', name: 'Alice', text: '“Then Leo is cleared too! Who else is left?!”', say: 'Then Leo is cleared too! Who else is left?!', pitch: 1.12, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          },
          {
            num: 11, wide: false, fitW: true, bg: '#8b7360', img: 'assets/g4-ch2-p11.jpg',
            bubbles: [
              { role: 'dash', name: 'Dash Rabbit', text: '“OUTSIDE! Chesh’s drone stole a golden vault keycard!”', say: "Outside! Chesh's drone stole a golden vault keycard!", pitch: 1.16, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'chesh', name: 'Chesh Cat', text: '“Catch me at the Solar Tower… before the alarm sounds!”', say: 'Catch me at the Solar Tower... before the alarm sounds!', pitch: 1.02, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          },
          {
            num: 12, wide: true, img: 'assets/g4-ch2-p12.jpg', pos: 'center 56%',
            narrator: { text: 'Sirens echoed across the glass Sky-Bridge as twilight darkened!', pitch: 0.95 },
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“Is Chesh the hacker?! After that drone!”', say: 'Is Chesh the hacker?! After that drone!', pitch: 1.07, tail: 'tail-dr', style: 'top: 41px; left: 10px; max-width: 37%;' },
              { role: 'maya', name: 'Maya Hare', text: '“Hurry — the Solar Science Tower is going into lockdown!”', say: 'Hurry — the Solar Science Tower is going into lockdown!', pitch: 1.14, tail: 'tail-dl', style: 'top: 6px; left: 52%; max-width: 44%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>4A CLUE #2:</strong> Backup cam = <strong>RED high-top sneakers</strong> &amp; <strong>NO glasses!</strong>',
          ask: 'Ask 4B: “Who wears glasses or silver shoes?”',
          say: 'Clue 2 for Class 4 A. Backup camera shows bright red high-top sneakers and no glasses! Ask Class 4 B: Who wears purple glasses or silver shoes?'
        },
        clueB: {
          html: '<strong>4B CLUE #2:</strong> <strong>Leo needs purple glasses</strong> &amp; <strong>Ruby wears silver shoes!</strong>',
          ask: 'Ask 4A: “What did the backup cam catch?”',
          say: 'Clue 2 for Class 4 B. Hatter Leo needs purple glasses, and Judge Ruby wears silver shoes! Ask Class 4 A: What did the backup camera catch?'
        }
      },

      /* ---------------- G4 CHAPTER 3 (PAGES 5-6) ---------------- */
      {
        num: 3,
        pages: [5, 6],
        title: 'Secret of the Solar Science Tower!',
        sceneTitle: 'The Twist Inside the Vault',
        leftTip: 'Spot the Grade 3 Scarab lock!',
        rightTip: 'Roles: Alice · Dash · Leo · Ruby · Maya · Chesh',
        nextTeaser: 'Next: Chapter 4 — Final Countdown at the Mirror Stage! →',
        leftPanels: [
          {
            num: 13, wide: true, img: 'assets/g4-ch3-p13.jpg', pos: 'center 56%',
            narrator: { text: 'Red warning lights pulsed atop the Solar Science Tower!', pitch: 0.95 },
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Cornered you, Chesh! Did YOU hack the Lotus Mirror?!”', say: 'Cornered you, Chesh! Did you hack the Lotus Mirror?!', pitch: 1.12, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 39%;' },
              { role: 'chesh', name: 'Chesh Cat', text: '“Me? Hehehe… look at the vault lock before you accuse a cat!”', say: 'Me? Hehehe... look at the vault lock before you accuse a cat!', pitch: 1.02, tail: 'tail-dr', style: 'top: 6px; right: 8px; max-width: 44%;' }
            ]
          },
          {
            num: 14, wide: false, fitW: true, bg: '#8e7a6b', img: 'assets/g4-ch3-p14.jpg',
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“WHAT?! It’s a HUMAN thumbprint biometric scanner!”', say: "What?! It's a human thumbprint biometric scanner!", pitch: 1.07, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'chesh', name: 'Chesh Cat', text: '“Fuzzy cat beans, detective — zero thumbprints!”', say: 'Fuzzy cat beans, detective — zero thumbprints!', pitch: 1.02, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 15, wide: false, fitW: true, bg: '#827d77', img: 'assets/g4-ch3-p15.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Wait… an Ancient Egyptian GOLDEN SCARAB seal?!”', say: 'Wait... an Ancient Egyptian Golden Scarab seal?!', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'leo', name: 'Hatter Leo', text: '“Grade 3’s mystery book is connected to THIS vault!”', say: "Grade 3's mystery book is connected to this vault!", pitch: 1.04, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          }
        ],
        rightPanels: [
          {
            num: 16, wide: false, fitW: true, bg: '#797879', img: 'assets/g4-ch3-p16.jpg',
            bubbles: [
              { role: 'dash', name: 'Dash Rabbit', text: '“Look at the hologram… Wonderland’s frozen Clock Tower!”', say: "Look at the hologram... Wonderland's frozen Clock Tower!", pitch: 1.16, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 48%;' },
              { role: 'alice', name: 'Alice', text: '“The hacker came to get a 2027 Solar Battery to SAVE us!”', say: 'The hacker came to get a 2027 Solar Battery to save us!', pitch: 1.12, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 48%;' }
            ]
          },
          {
            num: 17, wide: false, fitW: true, bg: '#9a9380', img: 'assets/g4-ch3-p17.jpg', imgStyle: 'height: 78%; object-position: center bottom;',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“They hid their name so nobody would stop the rescue…”', say: 'They hid their name so nobody would stop the rescue...', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'maya', name: 'Maya Hare', text: '“…Then let’s finish the mission before the portal dies!”', say: "Then let's finish the mission before the portal dies!", pitch: 1.14, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ]
          },
          {
            num: 18, wide: true, img: 'assets/g4-ch3-p18.jpg', pos: 'center 56%',
            narrator: { text: 'WARNING: THREE MINUTES UNTIL MIRROR PORTAL COLLAPSE!', pitch: 0.94 },
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“THREE MINUTES?! Run like your crown depends on it!!”', say: 'Three minutes?! Run like your crown depends on it!!', pitch: 1.07, tail: 'tail-dc', style: 'top: 41px; left: 10px; max-width: 40%;' },
              { role: 'dash', name: 'Dash Rabbit', text: '“Hold tight — maximum turbo back to the Museum!”', say: 'Hold tight — maximum turbo back to the Museum!', pitch: 1.16, tail: 'tail-dr', style: 'top: 6px; right: 10px; max-width: 42%;' }
            ]
          }
        ],
        clueA: {
          html: '<strong>4A CLUE #3:</strong> Biometric lock = <strong>HUMAN thumbprint</strong> (<strong>Chesh cleared!</strong>)',
          ask: 'Ask Grade 3: “What golden bug unlocks your Sun Crystal?”',
          say: 'Clue 3 for Class 4 A. The biometric lock needed a human thumbprint, clearing Chesh! Now ask Grade 3: What golden insect unlocks the Sun Crystal in your Egypt book?'
        },
        clueB: {
          html: '<strong>4B CLUE #3:</strong> An Egyptian <strong>Golden Scarab</strong> links 2027 to Grade 3!',
          ask: 'Ask 4A: “Why is Chesh cleared?” + Ask G3!',
          say: 'Clue 3 for Class 4 B. An Egyptian Golden Scarab links 2027 to Grade 3! Ask Class 4 A why Chesh is cleared, and ask Grade 3 about the Golden Scarab!'
        }
      },

      /* ---------------- G4 CHAPTER 4 (PAGES 7-8) ---------------- */
      {
        num: 4,
        pages: [7, 8],
        title: 'The 2027 Return-Portal Game Show!',
        sceneTitle: 'Unmasking the Secret Coder',
        leftTip: 'Practise out loud!',
        rightTip: 'All 7 Roles On Stage · Final Cipher on Page 10!',
        nextTeaser: 'Turn to Pages 9–10: Suspect Casefile & Sealed 5-Glyph Cipher →',
        leftPanels: [
          {
            num: 19, wide: true, img: 'assets/g4-ch4-p19.jpg', pos: 'center 56%',
            narrator: { text: 'Ten seconds left! Sparks crackled as the Lotus Mirror turned dark…', pitch: 0.95 },
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“FIVE… FOUR… ALICE, PLUG IT IN NOW!!”', say: 'Five... four... Alice, plug it in now!!', pitch: 1.07, tail: 'tail-dl', style: 'top: 41px; left: 8px; max-width: 38%;' },
              { role: 'alice', name: 'Alice', text: '“Got it! Everybody brace for the shockwave!”', say: 'Got it! Everybody brace for the shockwave!', pitch: 1.12, tail: 'tail-dl', style: 'top: 6px; right: 8px; max-width: 42%;' }
            ]
          },
          {
            num: 20, wide: false, fitW: true, bg: '#666a75', img: 'assets/g4-ch4-p20.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“SOLAR BATTERY CONNECTED — MAXIMUM CHARGE!”', say: 'Solar Battery connected — maximum charge!', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 49%;' },
              { role: 'maya', name: 'Maya Hare', text: '“Look! The time-stream is reconnecting!”', say: 'Look! The time-stream is reconnecting!', pitch: 1.14, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 47%;' }
            ],
            sfx: { text: 'ZAP-SURGE!', style: 'bottom: 11%; left: 33%; color: #38bdf8;' }
          },
          {
            num: 21, wide: false, fitW: true, bg: '#9b7e5e', img: 'assets/g4-ch4-p21.jpg',
            bubbles: [
              { role: 'ruby', name: 'Judge Ruby', text: '“MY REAL GOLDEN CROWN! Time is moving again!”', say: 'My real golden crown! Time is moving again!', pitch: 1.07, tail: 'tail-dr', style: 'top: 4px; left: 5px; max-width: 47%;' },
              { role: 'leo', name: 'Hatter Leo', text: '“Listen — Wonderland’s Clock Tower is chiming!”', say: "Listen — Wonderland's Clock Tower is chiming!", pitch: 1.04, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 49%;' }
            ],
            sfx: { text: 'DING-DONG!', style: 'bottom: 11%; left: 16%; color: #fbbf24;' }
          }
        ],
        rightPanels: [
          {
            num: 22, wide: false, fitW: true, bg: '#80807c', img: 'assets/g4-ch4-p22.jpg',
            bubbles: [
              { role: 'dash', name: 'Dash Rabbit', text: '“Whew! Ice-cold carrot juice for my nerves!”', say: 'Whew! Ice-cold carrot juice for my nerves!', pitch: 1.16, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 47%;' },
              { role: 'bot', name: 'Boba Bot', text: '“BEEP-VICTORY! Portal stabilized at one hundred percent!”', say: 'Beep victory! Portal stabilized at one hundred percent!', pitch: 1.22, tail: 'tail-dl', style: 'top: 4px; right: 5px; max-width: 49%;' }
            ]
          },
          {
            num: 23, wide: false, fitW: true, bg: '#686c76', img: 'assets/g4-ch4-p23.jpg',
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Only ONE suspect fits: Pink Boba… Red Shoes… NO Glasses!”', say: 'Only one suspect fits: Pink Boba... Red Shoes... and No Glasses!', pitch: 1.12, tail: 'tail-dl', style: 'top: 4px; left: 5px; max-width: 50%;' },
              { role: 'dash', name: 'Dash Rabbit', text: '“Case closed! I know our secret Wonderland coder!”', say: 'Case closed! I know our secret Wonderland coder!', pitch: 1.16, tail: 'tail-dr', style: 'top: 4px; right: 5px; max-width: 46%;' }
            ]
          },
          {
            num: 24, wide: true, img: 'assets/g4-ch4-p24.jpg', pos: 'center 56%',
            narrator: { text: 'The coder’s 5-letter code name is locked on Page 10 — can you crack it?', pitch: 0.96 },
            bubbles: [
              { role: 'alice', name: 'Alice', text: '“Your turn, detectives — who hacked the Lotus Mirror?”', say: 'Your turn, detectives — who hacked the Lotus Mirror?', pitch: 1.12, tail: 'tail-dc', style: 'top: 40px; left: 10px; max-width: 40%;' },
              { role: 'ruby', name: 'Judge Ruby', text: '“Shhh… decode the 5 Portal Glyphs to prove it!”', say: 'Shhh... decode the five Portal Glyphs to prove it!', pitch: 1.07, tail: 'tail-dl', style: 'top: 6px; right: 8px; max-width: 43%;' }
            ]
          }
        ],
        finaleStrip: {
          html: '<strong>SHOWCASE STAGE CHALLENGE:</strong> Pick your character role and act out all 6 panels with dramatic anime expression!',
          ask: 'Decode the Cipher on Page 10 →',
          say: 'Showcase Stage Challenge! Pick your character role and act out all six panels with dramatic anime expression, then decode the Cipher on Page 10!'
        }
      }
    ],
    casefile: {
      eyebrow: '2027 Detective Casefile',
      heading: 'Who Hacked the Lotus Mirror?',
      checkLabels: ['Pink boba?', 'Red shoes?', 'No glasses?'],
      suspects: [
        { name: 'Dash Rabbit', role: 'Time Courier', img: 'assets/sus-dash.jpg' },
        { name: 'Hatter Leo',  role: 'Tea Inventor', img: 'assets/sus-leo.jpg' },
        { name: 'Chesh Cat',   role: 'Drone DJ',     img: 'assets/sus-chesh.jpg' },
        { name: 'Judge Ruby',  role: 'Show Host',    img: 'assets/sus-ruby.jpg' },
        { name: 'Maya Hare',   role: 'March Coder',  img: 'assets/sus-maya.jpg' }
      ],
      interviews: [
        { twin: true,  clueLabel: 'Clue #1 (Boba):' },
        { twin: true,  clueLabel: 'Clue #2 (Shoes):' },
        { twin: false, otherGrade: 'Grade 3', clueLabel: 'Scarab Lock:' }
      ],
      cipherHeading: 'The Sealed 5-Glyph Portal Cipher',
      cipherDesc: 'The secret hacker’s 5-letter Wonderland code name is <strong>locked in 5 portal glyphs</strong> so nobody can peek on Day 1! Combine your clues from <strong>Class 4A</strong>, <strong>Class 4B</strong>, and <strong>Grade 3’s Egypt Book</strong>:',
      glyphs: ['mirror', 'boba', 'sneaker', 'clock', 'heart'],
      hints: [
        'Ch. 1 (4A + 4B) → Boba Clue',
        'Ch. 2 (4A + 4B) → Red Sneaker & No-Glasses Clue',
        'Ch. 3 + Grade 3 Scarab → Thumbprint Vault Clue!'
      ],
      crossGradeTitle: 'GRADE 4 ↔ GRADE 3 TIME-PORTAL CLUE:',
      crossGradePrompt: 'Ask a <strong>3A or 3B student</strong> in English:<br /><em>“Excuse me! What golden insect unlocks the Sun Crystal in your Ancient Egypt book?”</em>'
    }
  }
};
