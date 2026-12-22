/* ==========================================================================
   SEASON 2 STORYBOOK THEATER — CONNECTED 35-MINUTE LESSON DATA
   Title: "The Golden Time Capsule" (Grade 3 · Unit 5: Let's Go Back, pp. 72–79)
   Exact Timing: 2 + 6 + 6 + 7 + 5 + 4 + 5 = 35 Minutes
   ========================================================================== */
window.STORYBOOK_LESSON = {
  id: 'season2-storybook-theater',
  title: 'The Golden Time Capsule',
  subtitle: 'A Living Storybook Theater Lesson · Ancient Egypt & Time Capsules',
  grade: 'Grade 3',
  unit: 'Season 2 · Unit 5 (Let\'s Go Back)',
  bookPages: 'Book pp. 72–75',
  totalMinutes: 35,

  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', avatar: '../season2/art/m_emberwing.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', avatar: '../season2/art/m_aquafind.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', avatar: '../season2/art/m_sparktail.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', avatar: '../season2/art/m_florasprout.webp' }
  ],

  chapters: [
    {
      id: 'prologue',
      num: '★',
      shortTitle: 'Theater',
      minutes: 0,
      guideMonster: '../season2/art/m_emberwing.webp',
      tag: 'Welcome Stage',
      bridgeClip: 'welcome',
      bridgeLine: 'Welcome to the Golden Time Book Theater! Press Play to open our magical picture story!'
    },
    {
      id: 'ch2_story',
      num: '1',
      shortTitle: 'Storybook',
      minutes: 6,
      guideMonster: '../season2/art/m_emberwing.webp',
      tag: 'Chapter 1 · Living Picture Story (6 min)',
      bridgeClip: 'bridge_2',
      bridgeLine: 'Step inside Cairo first! Look at the pictures, listen to Jannah\'s story, and tap every glowing clue!'
    },
    {
      id: 'ch1_locks',
      num: '2',
      shortTitle: '4 Locks',
      minutes: 2,
      guideMonster: '../season2/art/m_aquafind.webp',
      tag: 'Chapter 2 · Picture Question-Word Locks (2 min)',
      bridgeClip: 'bridge_1',
      bridgeLine: 'Now you know the story! Tap the matching picture to unlock WHO, WHERE, WHAT, and WHEN!'
    },
    {
      id: 'ch3_words',
      num: '3',
      shortTitle: '6 Words',
      minutes: 6,
      guideMonster: '../season2/art/m_sparktail.webp',
      tag: 'Chapter 3 · Picture-Word & Spelling Workshop (6 min)',
      bridgeClip: 'bridge_3',
      bridgeLine: 'Look at each story picture, listen to the word in context, and spell it with golden letter tiles!'
    },
    {
      id: 'ch4_arena3d',
      num: '4',
      shortTitle: '3D Game',
      minutes: 7,
      guideMonster: '../season2/art/m_florasprout.webp',
      tag: 'Chapter 4 · Flagship 3D Physics Game (7 min)',
      bridgeClip: 'bridge_4',
      bridgeLine: 'Words mastered! Aim the 3D Adventure Park Cannon with your team using today\'s Egypt words!'
    },
    {
      id: 'ch5_scribe',
      num: '5',
      shortTitle: 'Scribe Desk',
      minutes: 5,
      guideMonster: '../season2/art/m_aquafind.webp',
      tag: 'Chapter 5 · Book Check & Sentence Builder (5 min)',
      bridgeClip: 'bridge_5',
      bridgeLine: 'Open Student Book pp. 72–75, then tap the magnetic word chunks to build 3 royal sentences!'
    },
    {
      id: 'ch6_speak',
      num: '6',
      shortTitle: 'Voices',
      minutes: 4,
      guideMonster: '../season2/art/m_emberwing.webp',
      tag: 'Chapter 6 · Speaking Showdown (4 min)',
      bridgeClip: 'bridge_6',
      bridgeLine: 'Read our 3-sentence story aloud together as a team to charge the Shared Great Lantern to 100%!'
    },
    {
      id: 'ch7_exit',
      num: '7',
      shortTitle: 'Time Capsule',
      minutes: 5,
      guideMonster: '../season2/art/m_florasprout.webp',
      tag: 'Chapter 7 · Exit Sentence & Lantern Floor (5 min)',
      bridgeClip: 'bridge_7',
      bridgeLine: 'The Great Lantern is shining! Write 1 neat sentence in your notebook to seal our Time Capsule!'
    }
  ],

  locks: [
    {
      word: 'WHO?',
      hint: 'Person',
      clip: 'qw_who',
      question: 'Who rode in the golden chariot?',
      correct: 'The Pharaoh',
      options: [
        { label: 'The Pharaoh', sub: 'Person', img: 'art/card_pharaoh.webp' },
        { label: 'Sunny Cairo', sub: 'Place',  img: 'art/scene_1_cairo_book.webp' },
        { label: 'The Future',  sub: 'Time',   img: 'art/card_future.webp' },
        { label: 'Red Glasses', sub: 'Thing',  img: 'art/card_glasses.webp' }
      ]
    },
    {
      word: 'WHERE?',
      hint: 'Place',
      clip: 'qw_where',
      question: 'Where did Jannah live?',
      correct: 'Sunny Cairo',
      options: [
        { label: 'Ancient Book', sub: 'Thing',  img: 'art/card_ancient_book.webp' },
        { label: 'Sunny Cairo',  sub: 'Place',  img: 'art/scene_1_cairo_book.webp' },
        { label: 'The Pharaoh',  sub: 'Person', img: 'art/card_pharaoh.webp' },
        { label: 'The Future',   sub: 'Time',   img: 'art/card_future.webp' }
      ]
    },
    {
      word: 'WHAT?',
      hint: 'Thing',
      clip: 'qw_what',
      question: 'What did Jannah wear on her eyes?',
      correct: 'Red Glasses',
      options: [
        { label: 'River Nile',   sub: 'Place',  img: 'art/scene_2_nile_chariot.webp' },
        { label: 'The Pharaoh',  sub: 'Person', img: 'art/card_pharaoh.webp' },
        { label: 'Red Glasses',  sub: 'Thing',  img: 'art/card_glasses.webp' },
        { label: 'The Future',   sub: 'Time',   img: 'art/card_future.webp' }
      ]
    },
    {
      word: 'WHEN?',
      hint: 'Time',
      clip: 'qw_when',
      question: 'When will children open the time capsule?',
      correct: 'In the Future',
      options: [
        { label: 'In the Future', sub: 'Time',   img: 'art/card_future.webp' },
        { label: 'Sunny Cairo',   sub: 'Place',  img: 'art/scene_1_cairo_book.webp' },
        { label: 'Golden Chariot',sub: 'Thing',  img: 'art/card_chariot.webp' },
        { label: 'The Pharaoh',   sub: 'Person', img: 'art/card_pharaoh.webp' }
      ]
    }
  ],

  storyPages: [
    {
      id: 'video_hook',
      tabLabel: '🎬 Story Intro',
      isVideo: true,
      title: 'Prologue Film: A Spark from the Past',
      videoSrc: '../season2/video/mystery-intro.mp4',
      poster: 'art/scene_theater_stage.webp',
      clip: 'story_1',
      text: 'Jannah lived in Cairo. One evening, she opened an ancient golden book on her desk. Bright light swirled around her red glasses!',
      tpr: 'Stand up and open an imaginary heavy golden book with both hands!'
    },
    {
      id: 'page_1',
      tabLabel: '📖 Page 1: Cairo',
      title: '1. The Ancient Golden Book',
      image: 'art/scene_1_cairo_book.webp',
      clip: 'story_1',
      text: 'Jannah lived in Cairo. One evening, she opened an ancient golden book on her desk. Bright light swirled around her red glasses!',
      tpr: 'Make round circles around your eyes like Jannah\'s red glasses!',
      hotspots: [
        { id: 'hs1', x: 35, y: 60, label: 'Ancient Book', clip: 'hs_1_book', note: 'ANCIENT means very, very old! TPR: Open a giant heavy book with both hands!' },
        { id: 'hs2', x: 68, y: 73, label: 'Red Glasses', clip: 'hs_1_glasses', note: 'GLASSES help Jannah see clearly! TPR: Make round glasses over your eyes!' },
        { id: 'hs3', x: 19, y: 40, label: 'Sunny Cairo', clip: 'hs_1_window', note: 'CAIRO is a famous sunny city in Egypt! Wave out the sunny window!' }
      ]
    },
    {
      id: 'page_2',
      tabLabel: '📖 Page 2: The Nile',
      title: '2. The Pharaoh\'s Golden Chariot',
      image: 'art/scene_2_nile_chariot.webp',
      clip: 'story_2',
      text: 'Whoosh! Jannah stood beside the sunny River Nile! A smiling pharaoh rode past in a shiny golden chariot.',
      tpr: 'Hold imaginary chariot reins and drive across the desert!',
      hotspots: [
        { id: 'hs4', x: 46, y: 46, label: 'Pharaoh', clip: 'hs_2_pharaoh', note: 'A PHARAOH was a ruler of Ancient Egypt! TPR: Stand tall wearing a royal crown!' },
        { id: 'hs5', x: 60, y: 68, label: 'Chariot', clip: 'hs_2_chariot', note: 'A CHARIOT has two fast wheels! TPR: Hold the reins and ride fast!' },
        { id: 'hs6', x: 25, y: 28, label: 'Pyramids', clip: 'hs_2_pyramid', note: 'THE PYRAMIDS are giant stone triangles! TPR: Make a triangle roof above your head!' }
      ]
    },
    {
      id: 'page_3',
      tabLabel: '📖 Page 3: Capsule',
      title: '3. A Gift for the Future',
      image: 'art/scene_3_capsule_vault.webp',
      clip: 'story_3',
      text: 'Before going home, Jannah placed special objects inside a golden time capsule for children in the future!',
      tpr: 'Gently place a treasure inside an imaginary capsule and lock the lid!',
      hotspots: [
        { id: 'hs7', x: 50, y: 50, label: 'Time Capsule', clip: 'hs_3_capsule', note: 'A TIME CAPSULE keeps memories safe! TPR: Put a treasure inside and close the lid!' },
        { id: 'hs8', x: 26, y: 68, label: 'Objects', clip: 'hs_3_scroll', note: 'OBJECTS like scrolls and pens tell our story!' },
        { id: 'hs9', x: 75, y: 62, label: 'The Future', clip: 'hs_3_rocket', note: 'THE FUTURE is the time yet to come! TPR: Wave hello to children 50 years ahead!' }
      ]
    }
  ],

  vocab: [
    { id: 'pharaoh', word: 'pharaoh', spell: 'PHARAOH', art: 'art/card_pharaoh.webp', clip: 'w_pharaoh', sentence: 'The pharaoh wore a blue and gold crown.' },
    { id: 'chariot', word: 'chariot', spell: 'CHARIOT', art: 'art/card_chariot.webp', clip: 'w_chariot', sentence: 'The pharaoh rode a fast golden chariot.' },
    { id: 'ancient', word: 'ancient', spell: 'ANCIENT', art: 'art/card_ancient_book.webp', clip: 'w_ancient', sentence: 'Jannah opened an ancient golden book.' },
    { id: 'glasses', word: 'glasses', spell: 'GLASSES', art: 'art/card_glasses.webp', clip: 'w_glasses', sentence: 'Everyone looked at Jannah\'s red glasses.' },
    { id: 'capsule', word: 'time capsule', spell: 'CAPSULE', art: 'art/card_time_capsule.webp', clip: 'w_capsule', sentence: 'We put special objects inside a time capsule.' },
    { id: 'future',  word: 'future',  spell: 'FUTURE',  art: 'art/card_future.webp', clip: 'w_future', sentence: 'Children will open the box in the future.' }
  ],

  games3d: [
    { id: 'cannon',  label: '3D Monster Cannon',   url: '../games/cannon3d/index.html?teams=4&rounds=2&board=1&set=g3-u5-vocab' },
    { id: 'bowling', label: '3D Monster Bowling',  url: '../games/bowling3d/index.html?teams=4&rounds=2&board=1&set=g3-u5-timebook' },
    { id: 'penalty', label: '3D Penalty Shootout', url: '../games/penalty3d/index.html?teams=4&rounds=2&board=1&set=g3-u5-mega' }
  ],

  scribeSentences: [
    {
      clip: 'ho_1',
      img: 'art/card_chariot.webp',
      target: ['The pharaoh', 'rode', 'a golden', 'chariot.'],
      tpr: 'All teams: Stand up and drive your golden chariot for 3 seconds!'
    },
    {
      clip: 'ho_2',
      img: 'art/card_glasses.webp',
      target: ['Jannah', 'wore', 'bright red', 'glasses.'],
      tpr: 'All teams: Make bright red glasses over your eyes and smile!'
    },
    {
      clip: 'ho_3',
      img: 'art/card_time_capsule.webp',
      target: ['We made', 'a time capsule', 'for', 'the future.'],
      tpr: 'All teams: Close the golden capsule lid and wave to the future!'
    }
  ],

  speakingLadder: [
    { step: '1. Start', img: 'art/card_ancient_book.webp', clip: 'sp_1', line: 'Yesterday I opened an ancient golden book.' },
    { step: '2. Action', img: 'art/card_chariot.webp', clip: 'sp_2', line: 'I saw a pharaoh in a fast chariot!' },
    { step: '3. Future', img: 'art/card_time_capsule.webp', clip: 'sp_3', line: 'I put my red glasses in a time capsule for the future.' }
  ],

  exitTask: {
    starter: 'In Ancient Egypt, I saw a _______. It was _______!',
    wordBank: [
      { word: 'pharaoh',      img: 'art/card_pharaoh.webp' },
      { word: 'chariot',      img: 'art/card_chariot.webp' },
      { word: 'ancient book', img: 'art/card_ancient_book.webp' },
      { word: 'red glasses',  img: 'art/card_glasses.webp' },
      { word: 'time capsule', img: 'art/card_time_capsule.webp' },
      { word: 'future',       img: 'art/card_future.webp' }
    ],
    bonus: 'Gold Star 2nd Sentence: "I put my _______ in a time capsule for the future."',
    homeworkUrl: '../season2/floor-homework.html',
    moderatorUrl: '../season2/floor-homework.html?mod=1'
  },

  teacherGuide: {
    outcomes: [
      'Identify and pronounce 6 Unit 5 target words (pharaoh, chariot, ancient, glasses, time capsule, future) in story context.',
      'Match Question Words (Who, Where, What, When) to person, place, thing, and time without hesitation.',
      'Speak a connected 3-sentence past-simple story sequence aloud and write 1–2 complete Exit Sentences (capital letter + period).'
    ],
    prep: [
      'Open season2-storybook-theater/index.html on the classroom smartboard (1920×1080).',
      'Student Books closed until Chapter 5 (pp. 72–75); notebooks + pencils ready for Chapter 7.',
      'Optional: Print 4-per-page Exit Slips (printable-exit-slip.html) for quick portfolio collection.'
    ],
    scripts: [
      'Ch. 1 (2m): "Four golden locks guard our Time Book! Team captains, read the big blue Question Word and tap what it asks for!"',
      'Ch. 2 (6m): "Eyes on our Living Storybook! Listen to the words light up, then let\'s tap the 3 glowing circles in each picture and do the action together!"',
      'Ch. 3 (6m): "Tap a picture card to hear the word, then spell it on our golden letter tiles! Soft hints only — zero points lost!"',
      'Ch. 4 (7m): "Time for 3D Monster Cannon! Solve the Egypt word clue together, aim high, and knock down the crates!"',
      'Ch. 5 (5m): "Open your Student Book to pages 72–75 and point to the Pharaoh! Now help me tap the 4 chunks in order!"',
      'Ch. 6 (4m): "Every team reads our 3-sentence story aloud together to charge the Shared Great Lantern to 100%!"',
      'Ch. 7 (5m): "Calm writing time! Copy and complete our Time Capsule sentence with a capital letter and full stop."'
    ],
    profiles: [
      'Oral-strong, paper-blocked pupils: Whisper the completed sentence aloud to a buddy before writing.',
      'New / emergent A1 pupils: Leave the blue Word Bank ON and point to 1 noun + 1 adjective.',
      'Fast finishers: Complete the Gold Star 2nd Sentence ("I put my ___ in a time capsule for the future.").'
    ]
  }
};
