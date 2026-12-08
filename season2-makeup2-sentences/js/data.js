/* Season 2 Make-Up Mission 2 Data — Speaking-First 35-Min Smartboard Lesson (Grades 3 & 4)
   Targets December Written Exam Part C (Past Tense, "so" vs "but", Comparatives, Prepositions)
   and Part D1 (4-Chunk Sentence Order — 3B rescue!). 100% English, zero public blame, zero pupil names. */
window.MAKEUP2_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  speakingModes: [
    { icon: '📣', label: 'Whole Class Shout!', tip: 'Everyone stands up and says the full sentence together!' },
    { icon: '🤝', label: 'Partner Say!', tip: 'Turn to your partner and say the full sentence twice!' },
    { icon: '🎤', label: 'Team Captain Says It!', tip: 'Active team captain says it clearly, then the team echoes!' }
  ],

  rewardReminder: '🌟 Earn +10 Speaking & Writing XP toward our Weekly Class Reward (Terrace / Speaking Room / Movie Day)!',
  rewardShort: '🌟 +10 XP → Weekly Class Reward (Terrace / Speaking Room / Movie Day)',

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · Time-Detective Speaking Rescue',
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Ancient Egypt',
      objectives: [
        'I can build 4-chunk past-tense sentences (Capital → Dot).',
        'I can spot Yesterday / Last week signals & speak past verbs!'
      ],
      videoClip: '../magic-book/extras/g3_vid_hook.mp4',
      videoTitle: 'Ancient Egypt · Time-Detective Story Clip',
      bgImg: '../magic-book/art/bg_g3_egypt_street.webp',
      setId: 's2-g3-makeup2',
      storyClip: 'story_g3',

      /* Block 1: Storybook Time-Detective Speaking Hook (NO Veo video) */
      hook: {
        sceneImg: '../magic-book/art/bg_g3_egypt_street.webp',
        charImg: '../magic-book/art/c_g3_jannah.webp',
        propImg: '../magic-book/art/o_g3_timebook.webp',
        headline: 'Time-Detective Speaking Hook: Yesterday & Last Week',
        storyPrompt: 'The desert wind scrambled Cairo’s sentences! Spot the Time Signal (Yesterday / Last week) and speak the PAST verb loud and clear!',
        leftColTitle: 'NOW (Today)',
        rightColTitle: 'PAST (Yesterday / Last week)',
        contrasts: [
          { now: 'Today we GO',      past: 'Yesterday we WENT',         speak: 'Today we go. Yesterday we went to the market!' },
          { now: 'Thieves STEAL',    past: 'Yesterday a thief STOLE',   speak: 'Yesterday a thief stole the money!' },
          { now: 'It IS missing',    past: 'Yesterday it WAS missing',  speak: 'Yesterday the painting was missing!' },
          { now: 'Today I PAY',      past: 'Last Saturday I PAID',      speak: 'Last Saturday Lucy paid with coins!' }
        ],
        chants: [
          {
            badge: 'Chant 1 · Point Back!',
            line: 'LAST WEEK we WENT to the market, and LAST SUMMER we WENT to the sea!',
            tpr: 'Point thumb over shoulder ("Last week!") + march 3 steps ("WENT!")'
          },
          {
            badge: 'Chant 2 · Museum Mystery',
            line: 'YESTERDAY the painting WAS missing — a sneaky thief STOLE the money!',
            tpr: 'Hands on cheeks ("Was missing!") + tiptoe like a detective ("Stole!")'
          },
          {
            badge: 'Chant 3 · Faster & Thankful',
            line: 'My machine is FASTER THAN yours — and THANK YOU FOR the food!',
            tpr: 'Zoom one hand forward ("Faster than!") + warm bow ("Thank you FOR!")'
          }
        ]
      },

      /* Block 2: Question Words & Time Signals */
      qwItems: [
        { q: 'WHEN?', clue: 'When did we go to the sea? ("Last summer we went to the sea.")', answer: 'A past time (Last summer)', clip: 'qw_g3_1', options: ['A past time (Last summer)', 'A person (the thief)', 'A thing (a machine)', 'A school subject'] },
        { q: 'WHO?', clue: 'Who stole the money in the story?', answer: 'A person (the thief)', clip: 'qw_g3_2', options: ['A place (the market)', 'A person (the thief)', 'A time (yesterday)', 'A colour'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened to the valuable painting yesterday?', answer: 'A past state (It was missing!)', clip: 'qw_g3_3', options: ['A past state (It was missing!)', 'A person’s name', 'A country', 'A number'] },
        { q: 'WHERE FROM?', clue: 'Where are you from? ("I am from Türkiye. I am Turkish.")', answer: 'Country & nationality', clip: 'qw_g3_4', options: ['A time (Saturday)', 'A food (apples)', 'Country & nationality', 'A verb'] },
        { q: 'WHICH ONE?', clue: 'Which machine is faster than the old one?', answer: 'Comparing two things (-er than)', clip: 'qw_g3_5', options: ['Comparing two things (-er than)', 'A birthday month', 'A place', 'A person'] }
      ],

      /* Block 3: 8 Rich Rounds — 4-Chunk Sentence Train (3B Rescue!) & Past/Grammar Traps */
      puzzles: [
        {
          id: 'thief',
          img: '../exam-week/media/words/stole.webp',
          examTag: 'Round 1 · Exam D1 & Past Verb',
          clue: 'Capital letter FIRST ("The thief") · Full stop LAST ("money.")',
          roles: ['1 · Who (Capital)', '2 · Past Verb', '3 · Little Word', '4 · What + Dot'],
          chunks: ['The thief', 'stole', 'the', 'money.'],
          sentence: 'The thief stole the money.',
          trapBefore: 'Yesterday the thief',
          trapAfter: 'the money!',
          trapAns: 'stole',
          trapOpts: ['stole', 'steal', 'steals'],
          trapClue: 'Time Signal: "Yesterday" needs the PAST verb (steal → stole)!',
          shortLabel: 'stole',
          clip: 'pz_g3_1'
        },
        {
          id: 'market',
          img: '../exam-week/media/words/market.webp',
          examTag: 'Round 2 · Past "went"',
          clue: 'Time opener ("Last week") → Who + Past Verb ("we went") → Place ("to" + "the market.")',
          roles: ['1 · When (Capital)', '2 · Who + Verb', '3 · Direction', '4 · Place + Dot'],
          chunks: ['Last week', 'we went', 'to', 'the market.'],
          sentence: 'Last week we went to the market.',
          trapBefore: 'Last week we',
          trapAfter: 'to the market.',
          trapAns: 'went',
          trapOpts: ['went', 'go', 'goes'],
          trapClue: 'Time Signal: "Last week" needs the PAST of go (go → went)!',
          shortLabel: 'went',
          clip: 'pz_g3_2'
        },
        {
          id: 'summer',
          img: '../exam-week/media/words/summer.webp',
          examTag: 'Round 3 · 4-Chunk Past',
          clue: 'Time opener ("Last summer") → Who + Verb ("we went") → Where ("to" + "the sea.")',
          roles: ['1 · When (Capital)', '2 · Who + Verb', '3 · Direction', '4 · Place + Dot'],
          chunks: ['Last summer', 'we went', 'to', 'the sea.'],
          sentence: 'Last summer we went to the sea.',
          trapBefore: 'Last Saturday Lucy',
          trapAfter: 'for apples with coins.',
          trapAns: 'paid',
          trapOpts: ['paid', 'pay', 'paying'],
          trapClue: 'Time Signal: "Last Saturday" needs the PAST of pay (pay → paid)!',
          shortLabel: 'paid',
          clip: 'pz_g3_3'
        },
        {
          id: 'thankful',
          img: '../exam-week/media/words/thankful.webp',
          examTag: 'Round 4 · "thankful for"',
          clue: 'Always pair "thankful FOR" / "Thank you FOR" + the gift at the end!',
          roles: ['1 · Who + Are', '2 · Feeling', '3 · Magic Link', '4 · What + Dot'],
          chunks: ['We are', 'thankful', 'for', 'the food.'],
          sentence: 'We are thankful for the food.',
          trapBefore: 'Thank you',
          trapAfter: 'the lovely present!',
          trapAns: 'for',
          trapOpts: ['for', 'at', 'in'],
          trapClue: 'Phrase Rule: We always say "Thank you FOR..." and "thankful FOR..."!',
          shortLabel: 'Thank you for',
          clip: 'pz_g3_4'
        },
        {
          id: 'missing',
          img: '../exam-week/media/words/missing.webp',
          examTag: 'Round 5 · "was missing"',
          clue: '"Yesterday" + ONE painting = WAS missing!',
          roles: ['1 · When (Capital)', '2 · One Thing', '3 · Past Be', '4 · State + Dot'],
          chunks: ['Yesterday', 'the painting', 'was', 'missing.'],
          sentence: 'Yesterday the painting was missing.',
          trapBefore: 'Yesterday the valuable painting',
          trapAfter: 'missing.',
          trapAns: 'was',
          trapOpts: ['was', 'is', 'are'],
          trapClue: 'Time Signal: "Yesterday" + 1 painting needs WAS (not is/are)!',
          shortLabel: 'was missing',
          clip: 'pz_g3_5'
        },
        {
          id: 'faster',
          img: '../exam-week/media/words/machine.webp',
          examTag: 'Round 6 · "-er than"',
          clue: 'Comparing two things with THAN → add -ER ("faster than")!',
          roles: ['1 · Thing 1', '2 · Verb', '3 · -er + than', '4 · Thing 2 + Dot'],
          chunks: ['My machine', 'is', 'faster than', 'yours.'],
          sentence: 'My machine is faster than yours.',
          trapBefore: 'My new machine is',
          trapAfter: 'than your machine.',
          trapAns: 'faster',
          trapOpts: ['faster', 'fast', 'fastest'],
          trapClue: 'Spot the word "than"! Before "than", choose -ER (faster than)!',
          shortLabel: 'faster than',
          clip: 'pz_g3_6'
        },
        {
          id: 'museum',
          img: '../exam-week/media/words/museum.webp',
          examTag: 'Round 7 · Past "saw"',
          clue: 'Time opener ("Yesterday") → Who + Past Verb ("we saw") → What ("a gold" + "statue.")',
          roles: ['1 · When (Capital)', '2 · Who + Past', '3 · Describing', '4 · Thing + Dot'],
          chunks: ['Yesterday', 'we saw', 'a gold', 'statue.'],
          sentence: 'Yesterday we saw a gold statue.',
          trapBefore: 'Yesterday we',
          trapAfter: 'a gold statue at the museum.',
          trapAns: 'saw',
          trapOpts: ['saw', 'see', 'sees'],
          trapClue: 'Time Signal: "Yesterday" needs the PAST of see (see → saw)!',
          shortLabel: 'saw',
          clip: null
        },
        {
          id: 'turkey',
          img: '../exam-week/media/words/turkey.webp',
          examTag: 'Round 8 · Country & Nationality',
          clue: 'After "from" say the Country (Türkiye) · After "I am" say the Nationality (Turkish)!',
          roles: ['1 · Who (Capital)', '2 · Country', '3 · Who + Am', '4 · Nationality + Dot'],
          chunks: ['I am', 'from Türkiye.', 'I am', 'Turkish.'],
          sentence: 'I am from Türkiye. I am Turkish.',
          trapBefore: 'I am from Türkiye. I am',
          trapAfter: '!',
          trapAns: 'Turkish',
          trapOpts: ['Turkish', 'Türkiye', 'Japan'],
          trapClue: 'Country = Türkiye · Nationality = Turkish!',
          shortLabel: 'Turkish',
          clip: null
        }
      ],

      /* Block 4: Live Speaking Battle (1 vs 1 / Team Sentence Showdown — Speak BEFORE Reveal!) */
      speakingBattles: [
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/stole.webp',
          clues: ['Yesterday', 'the thief', 'steal → ?', 'the money'],
          answer: 'Yesterday the thief stole the money!',
          hint: 'Spot "Yesterday" → steal becomes STOLE!',
          clip: 'pz_g3_1'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/market.webp',
          clues: ['Last week', 'we', 'go → ?', 'to the market'],
          answer: 'Last week we went to the market.',
          hint: 'Spot "Last week" → go becomes WENT!',
          clip: 'pz_g3_2'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/painting.webp',
          clues: ['Yesterday', 'the painting', 'is → ?', 'missing'],
          answer: 'Yesterday the painting was missing.',
          hint: 'Yesterday + 1 painting → WAS missing!',
          clip: 'pz_g3_5'
        },
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/paid.webp',
          clues: ['Last Saturday', 'Lucy', 'pay → ?', 'with coins'],
          answer: 'Last Saturday Lucy paid with coins.',
          hint: 'Spot "Last Saturday" → pay becomes PAID!',
          clip: null
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/machine.webp',
          clues: ['My machine', 'is', 'fast → ? than', 'yours'],
          answer: 'My machine is faster than yours.',
          hint: 'Before THAN, add -ER → FASTER THAN!',
          clip: 'pz_g3_6'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/thankful.webp',
          clues: ['We are', 'thankful', 'for / at ?', 'the food'],
          answer: 'We are thankful for the food.',
          hint: 'Magic phrase: thankful FOR!',
          clip: 'pz_g3_4'
        }
      ],

      /* Block 6: Physical Off-Screen Sentence Line-Up */
      handsOn: [
        {
          modeLabel: '4-Child Jumbo Card Line-Up (3B Word-Order Rescue!)',
          mixedCards: ['money.', 'The thief', 'the', 'stole'],
          orderedCards: ['The thief', 'stole', 'the', 'money.'],
          answer: 'The thief stole the money.',
          scriptSteps: [
            'Call 4 volunteers to the front — each holds 1 big card.',
            'Class shouts "SWAP!" — Capital FIRST, Full Stop LAST!',
            'Whole class shouts the sentence + writes on mini-whiteboards!'
          ]
        },
        {
          modeLabel: 'Time-Signal Line-Up: "Last summer we went..."',
          mixedCards: ['the sea.', 'we went', 'Last summer', 'to'],
          orderedCards: ['Last summer', 'we went', 'to', 'the sea.'],
          answer: 'Last summer we went to the sea.',
          scriptSteps: [
            'Call 4 new volunteers to hold the 4 mixed cards.',
            'Ask: "Which card has the CAPITAL letter?" Move it to #1!',
            'Everyone swims 3 strokes, shouts the sentence, and writes it!'
          ]
        },
        {
          modeLabel: 'Museum Mystery Line-Up: "was missing"',
          mixedCards: ['missing.', 'was', 'Yesterday', 'the painting'],
          orderedCards: ['Yesterday', 'the painting', 'was', 'missing.'],
          answer: 'Yesterday the painting was missing.',
          scriptSteps: [
            '4 volunteers line up in scrambled order at the board.',
            'Teams coach them: "Yesterday FIRST! missing. LAST!"',
            'Whole class acts surprised and reads it loud & clear!'
          ]
        },
        {
          modeLabel: 'Flags Walk: Country → Nationality',
          mixedCards: ['Turkish.', 'from Türkiye.', 'I am', 'I’m'],
          orderedCards: ['I am', 'from Türkiye.', 'I’m', 'Turkish.'],
          answer: 'I am from Türkiye. I’m Turkish.',
          scriptSteps: [
            'Stand tall! 4 volunteers hold the 4 cards in mixed order.',
            'Class puts "I am from Türkiye." first, then "I’m Turkish."!',
            'Salute proudly and shout both sentences together!'
          ]
        }
      ],

      /* Block 7: Exit Sentence */
      exit: {
        starter: 'Last week we went to the _______. Yesterday a thief _______!',
        wordBank: ['market', 'museum', 'sea', 'stole the money', 'stole the painting', 'was missing', 'faster than', 'thankful for'],
        bonus: 'Gold Bonus Sentence: Write 1 sentence using FASTER THAN or THANK YOU FOR.',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: went, stole, was missing, faster than!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Studio · SO vs BUT & Past Tense Speaking',
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Wonderland',
      objectives: [
        'I can build 4-chunk past-tense sentences and use SO / BUT!',
        'I can spot time & reason signals and speak clearly aloud!'
      ],
      videoClip: '../magic-book/extras/g4_vid_hook.mp4',
      videoTitle: 'Wonderland Studio · Sound Detectives Story Clip',
      bgImg: '../magic-book/art/bg_g4_studio.webp',
      setId: 's2-g4-makeup2',
      storyClip: 'story_g4',

      /* Block 1: Storybook Time-Detective Speaking Hook (NO Veo video) */
      hook: {
        sceneImg: '../magic-book/art/bg_g4_studio.webp',
        charImg: '../magic-book/art/c_g4_lina.webp',
        propImg: '../magic-book/art/o_g4_bigdrum.webp',
        headline: 'Wonderland Speaking Hook: SO vs BUT & Yesterday',
        storyPrompt: 'Inky scrambled our connectors and past verbs! Use SO for a Result, BUT for a Surprise, and Yesterday for Past Tense!',
        leftColTitle: 'GRAMMAR SIGNAL',
        rightColTitle: 'SPEAK IT ALOUD!',
        contrasts: [
          { now: 'RESULT = SO',        past: 'It was cold, SO water changed to ice.', speak: 'It was cold, so the water changed to ice.' },
          { now: 'SURPRISE = BUT',     past: 'It was cold, BUT we played outside!',   speak: 'It was cold, but we played outside!' },
          { now: 'PAST = WAS / FELL',  past: 'Yesterday Alice WAS sleepy & FELL!',    speak: 'Yesterday Alice was sleepy and fell down the hole!' },
          { now: 'COMPARE = -ER THAN', past: 'A big drum is LOUDER THAN a bell!',     speak: 'A big drum is louder than a bell!' }
        ],
        chants: [
          {
            badge: 'Chant 1 · SO = Result!',
            line: 'It was very cold outside, SO the water changed to ice!',
            tpr: 'Hug arms and shiver ("Very cold!") → freeze like an ice statue ("SO... ice!")'
          },
          {
            badge: 'Chant 2 · BUT = Surprise!',
            line: 'It was very cold outside, BUT we still played in the park!',
            tpr: 'Shiver ("Very cold!") → jump up with arms wide ("BUT we played!")'
          },
          {
            badge: 'Chant 3 · Yesterday Verbs',
            line: 'YESTERDAY Alice WAS sleepy, she FELL down the hole, and the puppy CHASED the rabbit!',
            tpr: 'Yawn ("Was sleepy!") → crouch ("Fell!") → jog in place ("Chased!")'
          }
        ]
      },

      /* Block 2: Question Words & Signals */
      qwItems: [
        { q: 'RESULT = ?', clue: 'It was very cold, ___ the water changed to ice.', answer: 'SO (shows the result!)', clip: 'qw_g4_1', options: ['SO (shows the result!)', 'BUT (shows a surprise)', 'OR (shows a choice)', 'THAN'] },
        { q: 'WHEN?', clue: 'Yesterday Alice ___ very sleepy under the tree.', answer: 'WAS (past of is)', clip: 'qw_g4_2', options: ['IS (right now)', 'ARE (many people)', 'WAS (past of is)', 'FLYING'] },
        { q: 'WHERE FROM?', clue: 'I’m from Germany. What is my nationality?', answer: 'I’m German.', clip: 'qw_g4_3', options: ['I’m Germany.', 'I’m German.', 'I’m Japanese.', 'I’m winter.'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened when Alice chased the rabbit?', answer: 'Alice fell down the hole.', clip: 'qw_g4_4', options: ['Alice fell down the hole.', 'Shelves in a library.', 'Nine years old.', 'Very quiet.'] },
        { q: 'WHICH IS LOUDER?', clue: 'A big drum is ___ than a small bell.', answer: 'louder (-er than)', clip: 'qw_g4_5', options: ['loud', 'louder (-er than)', 'loudest', 'loudly'] }
      ],

      /* Block 3: 8 Rich Rounds — 4-Chunk Sentence Train & SO vs BUT / Past Bridge Builder */
      puzzles: [
        {
          id: 'ice',
          img: '../exam-week/media/words/ice.webp',
          examTag: 'Round 1 · SO (Result!)',
          clue: 'Cold → Ice is a CAUSE & RESULT, so bridge the two halves with "so"!',
          roles: ['1 · Cause (Capital)', '2 · Result Link', '3 · Subject', '4 · Result + Dot'],
          chunks: ['It was cold,', 'so', 'the water', 'changed to ice.'],
          sentence: 'It was cold, so the water changed to ice.',
          trapBefore: 'It was very cold,',
          trapAfter: 'the water changed to ice.',
          trapAns: 'so',
          trapOpts: ['so', 'but', 'or'],
          trapClue: 'Cold weather MAKES water turn to ice (a RESULT) → choose SO!',
          shortLabel: 'so (result)',
          clip: 'pz_g4_1'
        },
        {
          id: 'winter-but',
          img: '../exam-week/media/words/winter.webp',
          examTag: 'Round 2 · BUT (Surprise!)',
          clue: 'Cold weather + STILL playing outside is a SURPRISE → bridge with "but"!',
          roles: ['1 · Fact (Capital)', '2 · Surprise Link', '3 · Who + Past', '4 · Where + Dot'],
          chunks: ['It was cold,', 'but', 'we played', 'outside.'],
          sentence: 'It was cold, but we played outside.',
          trapBefore: 'It was very cold,',
          trapAfter: 'we still played outside!',
          trapAns: 'but',
          trapOpts: ['but', 'so', 'or'],
          trapClue: 'Cold weather yet we STILL played (a SURPRISE) → choose BUT!',
          shortLabel: 'but (surprise)',
          clip: null
        },
        {
          id: 'fell',
          img: '../exam-week/media/words/fell.webp',
          examTag: 'Round 3 · Irregular Past "fell"',
          clue: 'Time opener ("Yesterday") → Who ("Alice") → Past Verb ("fell") → Where ("down the hole.")',
          roles: ['1 · When (Capital)', '2 · Who', '3 · Past Verb', '4 · Where + Dot'],
          chunks: ['Yesterday', 'Alice', 'fell', 'down the hole.'],
          sentence: 'Yesterday Alice fell down the hole.',
          trapBefore: 'Yesterday Alice',
          trapAfter: 'very sleepy under the tree.',
          trapAns: 'was',
          trapOpts: ['was', 'is', 'are'],
          trapClue: 'Time Signal: "Yesterday" + Alice (1 person) needs WAS!',
          shortLabel: 'was / fell',
          clip: 'pz_g4_2'
        },
        {
          id: 'chased',
          img: '../exam-week/media/words/chased.webp',
          examTag: 'Round 4 · Past "chased"',
          clue: 'Time opener ("Yesterday") → Who ("the puppy") → Past Verb ("chased") → Who ("the rabbit.")',
          roles: ['1 · When (Capital)', '2 · Who', '3 · Past Verb', '4 · Target + Dot'],
          chunks: ['Yesterday', 'the puppy', 'chased', 'the rabbit.'],
          sentence: 'Yesterday the puppy chased the rabbit.',
          trapBefore: 'Yesterday the puppy',
          trapAfter: 'the white rabbit.',
          trapAns: 'chased',
          trapOpts: ['chased', 'chase', 'chasing'],
          trapClue: 'Time Signal: "Yesterday" needs the past tense verb (chase → chased)!',
          shortLabel: 'chased',
          clip: 'pz_g4_3'
        },
        {
          id: 'germany',
          img: '../exam-week/media/words/germany.webp',
          examTag: 'Round 5 · Country & Nationality',
          clue: '"from + Country (Germany)" → "I’m + Nationality (German)."',
          roles: ['1 · Who (Capital)', '2 · Country', '3 · Who + Am', '4 · Nationality + Dot'],
          chunks: ['I am', 'from Germany.', 'I’m', 'German.'],
          sentence: 'I am from Germany. I’m German.',
          trapBefore: 'I’m from Germany. I’m',
          trapAfter: 'and I love music!',
          trapAns: 'German',
          trapOpts: ['German', 'Germany', 'Japanese'],
          trapClue: 'After "from" use Country (Germany); after "I’m" use Nationality (German)!',
          shortLabel: 'Germany → German',
          clip: 'pz_g4_4'
        },
        {
          id: 'library',
          img: '../exam-week/media/words/library.webp',
          examTag: 'Round 6 · SO (Quiet → Whisper)',
          clue: 'Quiet library → we whispered (CAUSE & RESULT) → bridge with "so"!',
          roles: ['1 · Place (Capital)', '2 · State', '3 · Result Link', '4 · Action + Dot'],
          chunks: ['The library', 'was quiet,', 'so', 'we whispered.'],
          sentence: 'The library was quiet, so we whispered.',
          trapBefore: 'The library was very quiet,',
          trapAfter: 'we whispered softly.',
          trapAns: 'so',
          trapOpts: ['so', 'but', 'than'],
          trapClue: 'Because the library was quiet, the RESULT was whispering → choose SO!',
          shortLabel: 'quiet, so...',
          clip: 'pz_g4_5'
        },
        {
          id: 'louder',
          img: '../exam-week/media/words/loud.webp',
          examTag: 'Round 7 · "-er than"',
          clue: 'Comparing a big drum and a bell with THAN → use LOUDER THAN!',
          roles: ['1 · Thing 1', '2 · Verb', '3 · -er + than', '4 · Thing 2 + Dot'],
          chunks: ['A big drum', 'is', 'louder than', 'a bell.'],
          sentence: 'A big drum is louder than a bell.',
          trapBefore: 'A big drum is',
          trapAfter: 'than a small bell.',
          trapAns: 'louder',
          trapOpts: ['louder', 'loud', 'loudest'],
          trapClue: 'Spot the word "than"! Before "than", always add -ER (louder than)!',
          shortLabel: 'louder than',
          clip: 'pz_g4_6'
        },
        {
          id: 'swallow',
          img: '../exam-week/media/words/swallow.webp',
          examTag: 'Round 8 · SO vs BUT Mastery',
          clue: 'Winter came → birds flew south (RESULT = SO)!',
          roles: ['1 · Cause (Capital)', '2 · Result Link', '3 · Who', '4 · Past Action + Dot'],
          chunks: ['It was winter,', 'so', 'the birds', 'flew south.'],
          sentence: 'It was winter, so the birds flew south.',
          trapBefore: 'I was very tired,',
          trapAfter: 'I still finished my homework!',
          trapAns: 'but',
          trapOpts: ['but', 'so', 'or'],
          trapClue: 'Tired yet STILL finished (a SURPRISE!) → choose BUT!',
          shortLabel: 'tired, but...',
          clip: null
        }
      ],

      /* Block 4: Live Speaking Battle (1 vs 1 / Team Sentence Showdown — Speak BEFORE Reveal!) */
      speakingBattles: [
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/ice.webp',
          clues: ['It was cold', 'SO (result)', 'the water', 'changed to ice'],
          answer: 'It was cold, so the water changed to ice.',
          hint: 'Cause → Result uses SO!',
          clip: 'pz_g4_1'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/winter.webp',
          clues: ['It was cold', 'BUT (surprise)', 'we played', 'outside'],
          answer: 'It was cold, but we played outside!',
          hint: 'Surprise / opposite uses BUT!',
          clip: null
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/fell.webp',
          clues: ['Yesterday', 'Alice', 'fall → ?', 'down the hole'],
          answer: 'Yesterday Alice fell down the hole.',
          hint: 'Spot "Yesterday" → fall becomes FELL!',
          clip: 'pz_g4_2'
        },
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/chased.webp',
          clues: ['Yesterday', 'the puppy', 'chase → ?', 'the rabbit'],
          answer: 'Yesterday the puppy chased the rabbit.',
          hint: 'Spot "Yesterday" → chase becomes CHASED!',
          clip: 'pz_g4_3'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/loud.webp',
          clues: ['A big drum', 'is', 'loud → ? than', 'a bell'],
          answer: 'A big drum is louder than a bell.',
          hint: 'Before THAN, add -ER → LOUDER THAN!',
          clip: 'pz_g4_6'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/japan.webp',
          clues: ['Kenji is', 'from Japan', 'He is', 'Japan → ?'],
          answer: 'Kenji is from Japan. He is Japanese.',
          hint: 'Country = Japan · Nationality = Japanese!',
          clip: null
        }
      ],

      /* Block 6: Physical Off-Screen Sentence Line-Up */
      handsOn: [
        {
          modeLabel: '4-Child Connector Line-Up ("SO" = Result!)',
          mixedCards: ['changed to ice.', 'so', 'It was cold,', 'the water'],
          orderedCards: ['It was cold,', 'so', 'the water', 'changed to ice.'],
          answer: 'It was cold, so the water changed to ice.',
          scriptSteps: [
            'Call 4 volunteers to the front — each holds 1 big card.',
            'Class shouts "SWAP!" — Cause FIRST, SO in the middle, Dot LAST!',
            'Whole class shouts the sentence + writes on mini-whiteboards!'
          ]
        },
        {
          modeLabel: '4-Child Surprise Line-Up ("BUT" = Surprise!)',
          mixedCards: ['outside.', 'but', 'we played', 'It was cold,'],
          orderedCards: ['It was cold,', 'but', 'we played', 'outside.'],
          answer: 'It was cold, but we played outside.',
          scriptSteps: [
            'Call 4 new volunteers to hold the 4 mixed cards.',
            'Ask: "Result or Surprise?" Put BUT right in the middle!',
            'Class shouts it loud and flashes mini-whiteboards on 3-2-1!'
          ]
        },
        {
          modeLabel: 'Wonderland Past-Tense Line-Up',
          mixedCards: ['down the hole.', 'Alice', 'fell', 'Yesterday'],
          orderedCards: ['Yesterday', 'Alice', 'fell', 'down the hole.'],
          answer: 'Yesterday Alice fell down the hole.',
          scriptSteps: [
            '4 volunteers hold the scrambled Wonderland cards.',
            'Class coaches: "Yesterday (Capital) FIRST! down the hole. LAST!"',
            'Act out falling down the hole and read the sentence together!'
          ]
        },
        {
          modeLabel: 'Flags Walk: Japan → Japanese · Germany → German',
          mixedCards: ['Japanese.', 'from Japan.', 'Kenji is', 'He is'],
          orderedCards: ['Kenji is', 'from Japan.', 'He is', 'Japanese.'],
          answer: 'Kenji is from Japan. He is Japanese.',
          scriptSteps: [
            '4 volunteers arrange the country sentence, then the nationality!',
            'Chant all 3 pairs: Türkiye → Turkish! Germany → German! Japan → Japanese!',
            'Partner check: "Where are you from? I’m from Türkiye. I’m Turkish!"'
          ]
        }
      ],

      /* Block 7: Exit Sentence */
      exit: {
        starter: 'It was very cold, so _______. Yesterday Alice _______!',
        wordBank: ['the water changed to ice', 'birds flew south', 'but we played outside', 'was very sleepy', 'fell down the hole', 'chased the rabbit', 'louder than a bell', 'German'],
        bonus: 'Gold Bonus Sentence: Write 1 sentence using BUT (surprise) or LOUDER THAN.',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: so vs but, was sleepy, fell, louder than!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Smartboard (1920×1080 or 1366×768): pick G3 Egypt (3B) or G4 Wonderland (4A / 4B) in the top-left switch.',
      'EVERY block has a numbered 1-2-3 Action Bar at the top and ZERO auto-advance — you control every "Next →" tap so students have plenty of speaking time.',
      'Desks: mini-whiteboards + markers (or notebooks) + 4 blank A4 sheets for the Physical Sentence Line-Up in Block 6.',
      'Optional Print: printable-exit-slip.html (4 slips/A4) or worksheet.html (1-page Grammar & Word-Order sheet).'
    ],
    scripts: {
      hook: '“Eyes up! Tap each contrast pair on the board — I say NOW, you shout PAST (or SO vs BUT)! Then stand up for our 3 TPR Speaking Chants!” (5 min)',
      qw: '“Hands on heads! Look at the Question Word or signal. Tap the answer — then EVERYONE repeats the answer aloud before I click Next!” (3 min)',
      build: '“8 Rounds! Tap the 4 chunks in order (Capital FIRST, Full Stop LAST) — or switch to SO/BUT & Past Traps. When a sentence finishes, do the Speaking Prompt before clicking Next!” (8 min)',
      battle: '“Speaking Battle! Look at the picture and clue tiles. SPEAK the full sentence aloud BEFORE I tap Reveal Answer — then check with audio and win +10!” (5 min)',
      game3d: '“Tug of War 3D! Tap Open Full Screen in New Tab for max projector size, and pull the rope using set s2-g3-makeup2 / s2-g4-makeup2!” (5 min)',
      handson: '“Living Sentence Line-Up! 4 volunteers come up with cards. Use the 30s or 60s timer while the class shouts SWAP — then everyone reads it and writes it!” (5 min)',
      exit: '“First tell your partner your sentence aloud, then write it cleanly with Capital, Finger Spaces, and Full Stop to earn +10 Writing XP!” (4 min)'
    },
    profiles: [
      'Oral-strong, paper-blocked: Let them lead Block 4 Speaking Battle and be a Living Word volunteer in Block 6 before writing 1 sentence in Block 7.',
      'New / developing baseline (especially 3B D1 word order): Stay in 4-Chunk Sentence Train (all 8 rounds!) so numbered slots (1 Capital → 2 Verb → 3–4 Dot) build confidence.',
      'Strong finishers (4A & 4B): Run SO vs BUT & Past Traps in Block 3, push 1-vs-1 duels in Block 4, and add the Gold Bonus sentence in Block 7.'
    ]
  }
};
