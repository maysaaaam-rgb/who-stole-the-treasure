/* Season 2 Make-Up Mission 2 Data — Sentence Builders & Past-Tense / "so" Grammar Rescue (Grades 3 & 4)
   Targets December Written Exam Part C (Past Tense, "so" vs "but", Comparatives, Prepositions)
   and Part D1 (4-Chunk Sentence Order — 33% in 3B!). 100% English, zero public blame. */
window.MAKEUP2_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · Sentence & Past-Tense Rescue',
      bookBadge: 'Book pp. 78–83 & Units 1–5 Grammar',
      bgImg: '../magic-book/art/bg_g3_egypt_street.webp',
      videoSrc: '../season2/video/walkout-tunnel.mp4',
      videoPoster: '../season2/video/walkout-tunnel.webp',
      youtubeId: 'g-uW_KheiEc',
      youtubeTitle: 'Past Tense Action Chant (1-min Warm-Up)',
      setId: 's2-g3-makeup2',
      storyClip: 'story_g3',
      storyIntro: 'The desert wind scrambled 6 Cairo sentences! Spot the Time Signal (Yesterday / Last week) and snap the 4 chunks in order: Capital first, Full Stop last!',
      storyBeats: [
        {
          title: '1. Time-Signal Detective: Last Week & Yesterday',
          text: 'LAST WEEK we WENT to the market, and LAST SUMMER we WENT to the sea!',
          tpr: 'TPR: Point your thumb over your shoulder ("Yesterday / Last week!") and march forward ("WENT!").'
        },
        {
          title: '2. The Museum Mystery: Was Missing & Stole',
          text: 'YESTERDAY the painting WAS missing, because a sneaky thief STOLE the money!',
          tpr: 'TPR: Put hands on cheeks ("Was missing!") and tiptoe like a museum detective ("Stole!").'
        },
        {
          title: '3. Faster Than & Thank You For',
          text: 'My machine is FASTER THAN yours — and THANK YOU FOR the delicious feast in Türkiye!',
          tpr: 'TPR: Zoom one hand ahead ("Faster than!"), then bow warmly ("Thank you FOR!").'
        }
      ],
      qwItems: [
        { q: 'WHEN?', clue: 'When did we go to the sea? ("Last summer we went to the sea.")', answer: 'A past time (Last summer)', clip: 'qw_g3_1', options: ['A past time (Last summer)', 'A person (the thief)', 'A thing (a machine)', 'A school subject'] },
        { q: 'WHO?', clue: 'Who stole the money in the story?', answer: 'A person (the thief)', clip: 'qw_g3_2', options: ['A place (the market)', 'A person (the thief)', 'A time (yesterday)', 'A colour'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened to the valuable painting yesterday?', answer: 'A past state (It was missing!)', clip: 'qw_g3_3', options: ['A past state (It was missing!)', 'A person’s name', 'A country', 'A number'] },
        { q: 'WHERE FROM?', clue: 'Where are you from? ("I am from Türkiye. I am Turkish.")', answer: 'Country & nationality', clip: 'qw_g3_4', options: ['A time (Saturday)', 'A food (apples)', 'Country & nationality', 'A verb'] },
        { q: 'WHICH ONE?', clue: 'Which machine is faster than the old one?', answer: 'Comparing two things (-er than)', clip: 'qw_g3_5', options: ['Comparing two things (-er than)', 'A birthday month', 'A place', 'A person'] }
      ],
      puzzles: [
        {
          id: 'thief',
          img: '../exam-week/media/words/money.webp',
          examTag: 'Exam D1 #1 & Part C #2',
          clue: 'Rule: Capital letter chunk FIRST ("The thief") · Full stop chunk LAST ("money.")',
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
          examTag: 'Exam D1 #2 & Part C #1',
          clue: 'Rule: [Who: Mum] → [Action: buys] → [What: apples] → [Where: at the market.]',
          roles: ['1 · Who (Capital)', '2 · Action', '3 · What', '4 · Where + Dot'],
          chunks: ['Mum', 'buys', 'apples', 'at the market.'],
          sentence: 'Mum buys apples at the market.',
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
          examTag: 'Exam D1 #4 (4-Chunk Past)',
          clue: 'Rule: Time opener with Capital ("Last summer") → Who + Verb ("we went") → Where ("to" + "the sea.")',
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
          examTag: 'Exam D1 #3 & Part C #5',
          clue: 'Rule: Always pair "thankful FOR" / "Thank you FOR" + the gift at the end!',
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
          examTag: 'Exam Part C #4 (was vs is)',
          clue: 'Rule: "Yesterday" + ONE painting = WAS missing!',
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
          examTag: 'Exam Part C #3 (-er than)',
          clue: 'Rule: When you compare two things with THAN, add -ER ("faster than")!',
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
        }
      ],
      handsOn: [
        {
          modeLabel: '4-Child Physical Jumbo Card Line-Up (3B D1 Rescue!)',
          mixedCards: ['money.', 'The thief', 'the', 'stole'],
          orderedCards: ['The thief', 'stole', 'the', 'money.'],
          answer: 'The thief stole the money.',
          tpr: 'Call 4 volunteers to the board (or tap two cards to swap)! Class coaches: "Capital letter FIRST! Full stop LAST!" Then everyone writes it on mini-whiteboards!'
        },
        {
          modeLabel: '4-Child Time-Signal Line-Up + Whiteboard Race',
          mixedCards: ['the sea.', 'we went', 'Last summer', 'to'],
          orderedCards: ['Last summer', 'we went', 'to', 'the sea.'],
          answer: 'Last summer we went to the sea.',
          tpr: '4 new volunteers line up in order, swim 3 strokes together, and everyone holds up mini-whiteboards on "3-2-1 Show me!"'
        },
        {
          modeLabel: 'Flags Walk: Country → Nationality Quick-Fire',
          mixedCards: ['Turkish.', 'from Türkiye.', 'I am', 'I’m'],
          orderedCards: ['I am', 'from Türkiye.', 'I’m', 'Turkish.'],
          answer: 'I am from Türkiye. I’m Turkish.',
          tpr: 'Stand tall, point to our home map ("I am from Türkiye!"), and salute proudly ("I’m Turkish!")!'
        }
      ],
      speaking: [
        { text: 'Last week we went to the busy market in Cairo.', clip: 'sp_g3_1' },
        { text: 'Yesterday the painting was missing, because a thief stole it!', clip: 'sp_g3_2' },
        { text: 'I am from Türkiye, I am Turkish, and we are thankful for our friends!', clip: 'sp_g3_3' }
      ],
      exit: {
        starter: 'Last week we went to the _______. Yesterday a thief _______!',
        wordBank: ['market', 'museum', 'sea', 'stole the money', 'stole the painting', 'was missing', 'faster than', 'thankful for'],
        bonus: 'Bonus 2nd Sentence (for fast finishers): Write 1 comparative or thank-you sentence using FASTER THAN or THANK YOU FOR.',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: went, stole, was missing, faster than!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Studio · Past Tense, "so" & Sentence Builders',
      bookBadge: 'Book pp. 78–83 & Units 1–5 Grammar',
      bgImg: '../magic-book/art/bg_g4_studio.webp',
      videoSrc: '../season2/video/tv-intro.mp4',
      videoPoster: '../season2/video/tv-intro.webp',
      youtubeId: 'g-uW_KheiEc',
      youtubeTitle: 'Past Tense & Connectors Rhythm (1-min Warm-Up)',
      setId: 's2-g4-makeup2',
      storyClip: 'story_g4',
      storyIntro: 'Inky mixed up our Wonderland connectors and past verbs! Spot "Yesterday" for past tense, use "SO" for results, and snap all 4 chunks into order!',
      storyBeats: [
        {
          title: '1. Cause & Result Magic: "SO" vs "BUT"',
          text: 'It was very cold outside, SO the water changed to ice! (Result = SO!)',
          tpr: 'TPR: Hug your arms and shiver ("Very cold!"), then freeze like an ice statue ("SO it changed to ice!").'
        },
        {
          title: '2. Wonderland Yesterday Verbs: Was, Fell & Chased',
          text: 'YESTERDAY Alice WAS sleepy, she FELL down the hole, and the puppy CHASED the rabbit!',
          tpr: 'TPR: Yawn ("Was sleepy!"), crouch down ("Fell!"), and jog in place ("Chased the rabbit!").'
        },
        {
          title: '3. Comparatives & World Friends: Louder Than, German & Japanese',
          text: 'A big drum is LOUDER THAN a bell! Max is from GERMANY (GERMAN) and Kenji is from JAPAN (JAPANESE)!',
          tpr: 'TPR: Boom a giant drum ("Louder than!"), then wave hello to Germany, Japan, and Türkiye!'
        }
      ],
      qwItems: [
        { q: 'WHY / RESULT?', clue: 'It was very cold, ___ the water changed to ice.', answer: 'SO (shows the result!)', clip: 'qw_g4_1', options: ['SO (shows the result!)', 'BUT (shows a surprise)', 'OR (shows a choice)', 'THAN'] },
        { q: 'WHEN?', clue: 'Yesterday Alice ___ very sleepy under the tree.', answer: 'WAS (past of is)', clip: 'qw_g4_2', options: ['IS (right now)', 'ARE (many people)', 'WAS (past of is)', 'FLYING'] },
        { q: 'WHERE FROM?', clue: 'I’m from Germany. What is my nationality?', answer: 'I’m German.', clip: 'qw_g4_3', options: ['I’m Germany.', 'I’m German.', 'I’m Japanese.', 'I’m winter.'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened when Alice chased the rabbit?', answer: 'Alice fell down the hole.', clip: 'qw_g4_4', options: ['Alice fell down the hole.', 'Shelves in a library.', 'Nine years old.', 'Very quiet.'] },
        { q: 'WHICH IS LOUDER?', clue: 'A big drum is ___ than a small bell.', answer: 'louder (-er than)', clip: 'qw_g4_5', options: ['loud', 'louder (-er than)', 'loudest', 'loudly'] }
      ],
      puzzles: [
        {
          id: 'ice',
          img: '../exam-week/media/words/ice.webp',
          examTag: 'Exam Part C #2 (so vs but)',
          clue: 'Rule: Cold → Ice is a CAUSE & RESULT, so link the two clauses with "so"!',
          roles: ['1 · Cause (Capital)', '2 · Result Link', '3 · Subject', '4 · Result + Dot'],
          chunks: ['It was cold,', 'so', 'the water', 'changed to ice.'],
          sentence: 'It was cold, so the water changed to ice.',
          trapBefore: 'It was very cold,',
          trapAfter: 'the water changed to ice.',
          trapAns: 'so',
          trapOpts: ['so', 'but', 'or'],
          trapClue: 'Cold weather MAKES water turn to ice (a result) → choose SO!',
          shortLabel: 'so (result)',
          clip: 'pz_g4_1'
        },
        {
          id: 'fell',
          img: '../exam-week/media/words/fell.webp',
          examTag: 'Exam D1 #4 & Irregular Past',
          clue: 'Rule: [When/Who with Capital] → [Past Verb: fell] → [Where: down the hole.]',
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
          id: 'coach',
          img: '../exam-week/media/words/coach.webp',
          examTag: 'Exam D1 #1 (Word Order)',
          clue: 'Rule: Capital starter ("Our") + Person ("coach") + Verb ("is") + Describing word ("kind.")',
          roles: ['1 · Whose (Capital)', '2 · Person', '3 · Verb', '4 · Adjective + Dot'],
          chunks: ['Our', 'coach', 'is', 'kind.'],
          sentence: 'Our coach is kind.',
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
          examTag: 'Exam D1 #2 & A2 Nationality',
          clue: 'Rule: "from + Country (Germany)" → "I am + Nationality (German)."',
          roles: ['1 · Country Part 1', '2 · Country Part 2', '3 · Who + Am', '4 · Nationality + Dot'],
          chunks: ['I am', 'from Germany.', 'I’m', 'German.'],
          sentence: 'I am from Germany. I’m German.',
          trapBefore: 'I’m from Germany. I’m',
          trapAfter: 'and I love music!',
          trapAns: 'German',
          trapOpts: ['German', 'Germany', 'Japanese'],
          trapClue: 'After "from" use the Country (Germany); after "I’m" use the Nationality (German)!',
          shortLabel: 'Germany → German',
          clip: 'pz_g4_4'
        },
        {
          id: 'library',
          img: '../exam-week/media/words/library.webp',
          examTag: 'Exam D1 #3 & Present -ing',
          clue: 'Rule: Capital article ("The") + Place ("library") + Verb ("is") + Adjective ("quiet.")',
          roles: ['1 · Article (Capital)', '2 · Place', '3 · Verb', '4 · Adjective + Dot'],
          chunks: ['The', 'library', 'is', 'quiet.'],
          sentence: 'The library is quiet.',
          trapBefore: 'Look up! The swallow is',
          trapAfter: 'in the sky right now.',
          trapAns: 'flying',
          trapOpts: ['flying', 'fly', 'flew'],
          trapClue: '"Look up! ... is ___ right now" needs IS + -ING (is flying)!',
          shortLabel: 'is flying',
          clip: 'pz_g4_5'
        },
        {
          id: 'louder',
          img: '../exam-week/media/words/loud.webp',
          examTag: 'Exam Part C #4 (-er than)',
          clue: 'Rule: Comparing a big drum and a bell with THAN → use LOUDER THAN!',
          roles: ['1 · Thing 1', '2 · Verb', '3 · -er + than', '4 · Thing 2 + Dot'],
          chunks: ['A big drum', 'is', 'louder than', 'a bell.'],
          sentence: 'A big drum is louder than a bell.',
          trapBefore: 'A big drum is',
          trapAfter: 'than a small bell.',
          trapAns: 'louder',
          trapOpts: ['louder', 'loud', 'loudest'],
          trapClue: 'Spot the word "than"! Before "than", always add -ER (louder than / bigger than)!',
          shortLabel: 'louder than',
          clip: 'pz_g4_6'
        }
      ],
      handsOn: [
        {
          modeLabel: '4-Child Physical Connector Line-Up ("so" vs "but")',
          mixedCards: ['changed to ice.', 'so', 'It was cold,', 'the water'],
          orderedCards: ['It was cold,', 'so', 'the water', 'changed to ice.'],
          answer: 'It was cold, so the water changed to ice.',
          tpr: '4 volunteers hold the 4 chunks at the front (or tap two cards to swap)! Class checks: "Cause first, SO in the middle, Result + Dot last!" Write on mini-whiteboards!'
        },
        {
          modeLabel: '4-Child Wonderland Past-Tense Line-Up',
          mixedCards: ['down the hole.', 'Alice', 'fell', 'Yesterday'],
          orderedCards: ['Yesterday', 'Alice', 'fell', 'down the hole.'],
          answer: 'Yesterday Alice fell down the hole.',
          tpr: 'Swap into order, act out falling into Wonderland, and flash mini-whiteboards on "3-2-1 Show me!"'
        },
        {
          modeLabel: 'Flags Walk: Türkiye → Turkish · Germany → German · Japan → Japanese',
          mixedCards: ['Japanese.', 'from Japan.', 'Kenji is', 'He is'],
          orderedCards: ['Kenji is', 'from Japan.', 'He is', 'Japanese.'],
          answer: 'Kenji is from Japan. He is Japanese.',
          tpr: 'Chant all 3 pairs as a class: "Türkiye → Turkish! Germany → German! Japan → Japanese!"'
        }
      ],
      speaking: [
        { text: 'Yesterday Alice was sleepy, and she fell down the rabbit hole!', clip: 'sp_g4_1' },
        { text: 'It was very cold outside, so the water changed to ice.', clip: 'sp_g4_2' },
        { text: 'My friend is from Germany — he is German, and his drum is louder than mine!', clip: 'sp_g4_3' }
      ],
      exit: {
        starter: 'It was very cold, so _______. Yesterday Alice _______!',
        wordBank: ['the water changed to ice', 'birds flew south', 'was very sleepy', 'fell down the hole', 'chased the rabbit', 'louder than a bell', 'German', 'Turkish'],
        bonus: 'Bonus 2nd Sentence (for fast finishers): Write 1 sentence with LOUDER THAN / BIGGER THAN or "I’m from Türkiye. I’m Turkish."',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: was sleepy, so, louder than, German & Japanese!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Smartboard (1920×1080): open season2-makeup2-sentences/index.html and pick G3 Egypt (3A/3B) or G4 Wonderland (4A/4B).',
      'Desks: mini-whiteboards + markers (or notebooks) + 4 blank A4 sheets for the 4-Child Living Sentence Line-Up in Block 5.',
      'Optional Print: printable-exit-slip.html (4 slips/A4) or worksheet.html (1-page Grammar & Word-Order sheet).',
      'Class Board open in a second tab to award Writing XP at minute 33.'
    ],
    scripts: {
      qw: '“Hands on heads! Look at the Question Word and time signal — does WHEN ask for a time or a place? Team captains, tap!” (2 min)',
      video: '“Eyes on the screen! Watch our story hook, then stand up for 3 Grammar-Detective TPR moves — point back for Yesterday/Last week!” (6 min)',
      build: '“4-Chunk Sentence Builder! Which chunk has the CAPITAL letter? Tap chunks 1, 2, 3, 4 in order — then switch to Grammar Traps to test Part C!” (6 min)',
      game3d: '“Tug of War 3D! Pull the rope for your team by solving Past Tense, Comparatives, and Sentence-Order questions with set s2-g3-makeup2 / s2-g4-makeup2!” (7 min)',
      handson: '“Living Sentence Line-Up! 4 volunteers come up — each child represents one chunk. Class, coach them: Swap! Capital first, full stop last! Everybody write it on mini-whiteboards!” (5 min)',
      speak: '“3-Sentence Speaking Showdown! Listen to the model voice, then read aloud together with clear past-tense endings so all 4 monsters cheer!” (4 min)',
      exit: '“Quiet 5-minute Exit Sentence! Complete the starter on the board using the Word Bank. Check Capital Letter, Finger Spaces, and Full Stop — then earn +10 Writing XP!” (5 min)'
    },
    profiles: [
      'Oral-strong, paper-blocked: Let them be one of the 4 Living Word volunteers in Block 5 first, then write 1 clause at a time.',
      'New / developing baseline (especially 3B D1 word order): Keep Sentence Order mode ON so numbered role slots (1 Capital → 2 Verb → 3–4 End + Dot) scaffold every sentence.',
      'Strong finishers (4B & top 3A/4A): Switch Block 3 to Grammar Traps (Exam C) and challenge them with the Gold Bonus comparative/nationality sentence in Block 7.'
    ]
  }
};
