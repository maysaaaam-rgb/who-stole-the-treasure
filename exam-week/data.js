/* Ship Week (30 Nov - 4 Dec 2026): Captain Coral's ship visits the island; Inky the ink blot ate letters from 40 words.
   All content for the exam revision week lives here. Prepared by Claude, 29 Nov 2026.
   Game links are relative to the platform root. */
(function (root) {
  'use strict';

  var WORDS = {
    3: [
      { w: 'invent', u: 1 }, { w: 'machine', u: 1 }, { w: 'problem', u: 1 }, { w: 'plan', u: 1 }, { w: 'mirror', u: 1 }, { w: 'tidy', u: 1 },
      { w: 'harvest', u: 2 }, { w: 'festival', u: 2 }, { w: 'feast', u: 2 }, { w: 'grow', u: 2 }, { w: 'pick', u: 2 }, { w: 'thankful', u: 2 },
      { w: 'ice', u: 3 }, { w: 'change', u: 3 }, { w: 'clean', u: 3 }, { w: 'protect', u: 3 }, { w: 'nature', u: 3 }, { w: 'electric', u: 3, gold: true },
      { w: 'museum', u: 4 }, { w: 'painting', u: 4 }, { w: 'stole', u: 4 }, { w: 'missing', u: 4 }, { w: 'found', u: 4 }, { w: 'mountain', u: 4, gold: true },
      { w: 'past', u: 5 }, { w: 'went', u: 5 }, { w: 'saw', u: 5 }, { w: 'memory', u: 5 }, { w: 'history', u: 5, gold: true }, { w: 'time capsule', u: 5, gold: true },
      { w: 'classmate', u: 'M' }, { w: 'nurse', u: 'M' }, { w: 'library', u: 'M' }, { w: 'birthday', u: 'M' }, { w: 'desk', u: 'M' },
      { w: 'board', u: 'M' }, { w: 'Maths', u: 'M' }, { w: 'Music', u: 'M' }, { w: 'summer', u: 'M' }, { w: 'winter', u: 'M' }
    ],
    4: [
      { w: 'brain', u: 1 }, { w: 'rabbit', u: 1 }, { w: 'fell', u: 1 }, { w: 'chased', u: 1 }, { w: 'sleepy', u: 1 }, { w: 'shelves', u: 1 },
      { w: 'swallow', u: 2 }, { w: 'paid', u: 2 }, { w: 'grew', u: 2 }, { w: 'survive', u: 2 }, { w: 'evergreen', u: 2 }, { w: 'hibernate', u: 2, gold: true },
      { w: 'market', u: 3 }, { w: 'money', u: 3 }, { w: 'coins', u: 3 }, { w: 'trade', u: 3 }, { w: 'barter', u: 3 }, { w: 'valuable', u: 3, gold: true },
      { w: 'team', u: 4 }, { w: 'coach', u: 4 }, { w: 'captain', u: 4 }, { w: 'score', u: 4 }, { w: 'court', u: 4 }, { w: 'basket', u: 4 },
      { w: 'sound', u: 5 }, { w: 'noise', u: 5 }, { w: 'loud', u: 5 }, { w: 'quiet', u: 5 }, { w: 'melody', u: 5 }, { w: 'rhythm', u: 5, gold: true },
      { w: 'window', u: 'M' }, { w: 'door', u: 'M' }, { w: 'please', u: 'M' }, { w: 'Turkey', u: 'M' }, { w: 'Turkish', u: 'M' },
      { w: 'Germany', u: 'M' }, { w: 'German', u: 'M' }, { w: 'Japan', u: 'M' }, { w: 'Japanese', u: 'M' }, { w: 'forty', u: 'M', gold: true }
    ]
  };

  var UNIT_NAMES = {
    3: { 1: 'Unit 1 · What Does It Do?', 2: 'Unit 2 · Thank You', 3: 'Unit 3 · It Keeps Changing', 4: 'Unit 4 · What Happened?', 5: "Unit 5 · Let's Go Back", M: 'MEB · School Life + Classroom Life' },
    4: { 1: 'Unit 1 · I Love Reading', 2: 'Unit 2 · What Lives Here?', 3: 'Unit 3 · How Much Is It?', 4: 'Unit 4 · We Can Do It', 5: 'Unit 5 · Make Some Noise', M: 'MEB · Classroom Rules + Nationality' }
  };

  var CHECK = {
    3: ['invent', 'problem', 'harvest', 'festival', 'clean', 'nature', 'museum', 'stole', 'went', 'birthday'],
    4: ['brain', 'fell', 'survive', 'paid', 'market', 'coins', 'coach', 'score', 'noise', 'Turkish']
  };

  var NIGHTS = {
    3: [
      { day: 'after Lesson 1', words: ['invent', 'machine', 'problem', 'mirror', 'tidy'], frame: 'It cleans the ______ .' },
      { day: 'after Lesson 2', words: ['harvest', 'festival', 'feast', 'grow', 'thankful'], frame: 'I am thankful for ______ .' },
      { day: 'after Lesson 3', words: ['change', 'clean', 'protect', 'nature', 'ice'], frame: 'The ice was thin, so ______ .' },
      { day: 'after Lesson 5', words: ['classmate', 'nurse', 'library', 'birthday', 'Maths'], frame: 'My birthday is in ______ .' }
    ],
    4: [
      { day: 'after Lesson 1', words: ['brain', 'rabbit', 'fell', 'chased', 'shelves'], frame: 'Alice fell because ______ .' },
      { day: 'after Lesson 2', words: ['swallow', 'paid', 'grew', 'survive', 'evergreen'], frame: 'Bears sleep in winter so they can ______ .' },
      { day: 'after Lesson 3', words: ['market', 'money', 'coins', 'trade', 'barter'], frame: 'Paper money is easier to carry than ______ .' },
      { day: 'after Lesson 5', words: ['Turkey', 'Turkish', 'Japan', 'Japanese', 'window'], frame: "I'm from ______ . I'm ______ ." }
    ]
  };

  var EXAM_MAP = [
    { p: 'A', name: 'Listening', task: 'Listen and tick the picture. Listen and write the missing word.', pts: 20, icon: '👂' },
    { p: 'B', name: 'Words', task: 'Look at the picture and write the word. Fill in the missing letters.', pts: 25, icon: '🔤' },
    { p: 'C', name: 'Grammar', task: 'Circle the right word.', pts: 10, icon: '⭕' },
    { p: 'D', name: 'Sentences', task: 'Put the words in order. Answer in a FULL sentence (1 word = 1 point, full sentence = 3 points!).', pts: 25, icon: '🧩' },
    { p: 'E', name: 'Reading', task: 'Read and write True or False.', pts: 10, icon: '📖' },
    { p: 'F', name: 'Writing', task: 'Look at the picture and write 2-3 sentences.', pts: 10, icon: '✍️' }
  ];

  /* Story: Captain Coral (friendly) + Inky the ink blot (cheeky). Simple A1 English, read aloud to the class. */
  var STORY = {
    mon: {
      captain: 'Ahoy, Word Agents! I am Captain Coral, and this is my ship, the Golden Quill. I carry forty special words for your island. But oh no! Inky the ink blot hid on my ship. He ate letters from our words! Can you help me? Every day you can win a clue letter. On Friday, say the secret word and open the treasure chest!',
      inky: 'Hee hee! I am Inky. I love to eat letters. Yum, yum! Now you cannot spell the words. Bye-bye, words!'
    },
    tue: {
      captain: 'Good morning, agents! Great work yesterday. Today Inky is hiding in two new places. Look carefully, say the words, and write them in full sentences. Let\'s go!',
      inky: 'Grrr! You found my first letter. But today I am hiding again. You can\'t catch me!'
    },
    wed: {
      captain: 'Agents, Inky ran back in time, and then he ran into your school! Today we rescue the words from Unit 5 and the MEB book. Are you ready?',
      inky: 'Tick, tock! I am in the past now. And then I go to your school. Ha ha!'
    },
    thu: {
      captain: 'Today is the Vault Test! It is a practice. Show me you are ready for Friday. Did you lose a letter? You can win it back today!',
      inky: 'The vault is locked. Only real agents can open it. Are you real agents? I don\'t think so!'
    },
    fri: {
      captain: 'Final Mission, agents! Read every question two times. Take the words from the question. Write full sentences. Check your capital letters and full stops. I believe in you!',
      inky: 'Hee hee! This is my last chance. I am watching you, agents...',
      goodbye: 'Oh no, oh no! You found all my letters. You are real word HEROES! I give up. Bye-bye!'
    }
  };
  var CLUES = { mon: 'H', tue: 'E', wed: 'R', thu: 'O' };
  var SECRET = 'HERO';

  /* 7 lessons per class (the real timetable, 30 Nov - 4 Dec): 5 revision lessons + the written exam + the speaking test.
     Each class meets its lessons on its own days (SCHEDULE below). Step kinds: story, check, game, words, listen,
     sentences, scramble, reading, flags, numbers, report, exam, fix, speak, tips, chest */
  var SCHEDULE = {
    'class-4b': [['mon', '09:45'], ['tue', '09:00'], ['tue', '09:45'], ['wed', '12:45'], ['wed', '13:30'], ['fri', '14:15'], ['fri', '15:20']],
    'class-4a': [['mon', '10:30'], ['mon', '11:15'], ['tue', '15:20'], ['wed', '14:15'], ['wed', '15:20'], ['thu', '16:05'], ['thu', '16:55']],
    'class-3a': [['mon', '13:30'], ['mon', '14:15'], ['tue', '10:30'], ['tue', '11:15'], ['thu', '09:45'], ['fri', '10:30'], ['fri', '11:15']],
    'class-3b': [['mon', '16:05'], ['wed', '10:30'], ['wed', '11:15'], ['thu', '10:30'], ['thu', '11:15'], ['fri', '09:00'], ['fri', '09:45']]
  };
  /* which story message goes with each lesson */
  var STORY_FOR = ['mon', 'tue', 'wed', 'thu', 'thu', 'fri', 'fri'];
  /* which clue letter each lesson can win (lesson index 0-6) */
  var CLUE_FOR = ['H', 'E', 'R', '', 'O', '', ''];

  var L = {};

  function vault(g) {
    return { title: 'The Vault Test (practice exam)', kase: 'The Vault Test', unit: 'all', pages: 'Units 1–5 + MEB', steps: [
      { k: 'check', icon: '📝', name: 'Word Check again', min: 5, words: 'CHECK', do: 'The same 10 words as in Lesson 1. Pupils compare with their first paper.', out: 'Each pupil sees their own progress.' },
      { k: 'exam', icon: '🔒', name: 'Vault Test · practice paper', min: 22, do: 'Hand out the short practice paper (parts A-F, same layout as the exam). Read the listening part aloud. Start the timer.', out: 'Pupils know every question type before the exam.' },
      { k: 'tips', icon: '✅', name: 'Swap and mark', min: 8, do: 'Pupils swap papers and mark with the answer key. Each pupil circles their 3 most-missed words. Collect the papers for the fix-it stations.', out: 'Each pupil knows their 3 weak items.' }
    ] };
  }
  function fixit(g) {
    return { title: 'Fix it + full sentences + speaking', kase: 'Win back the lost letters', unit: 'all', pages: 'Word bank', steps: [
      { k: 'fix', icon: '🛠️', name: 'Fix-it Stations', min: 10, do: 'Spelling station: pupils practise their own wrong words from the Vault Test (use the word board). Sentence station: with you.', out: 'Pupils correct their own weak items.' },
      { k: 'game', icon: '🌉', name: 'Build the Bridge 3D', min: 10, game: { label: 'Build the Bridge (Grade ' + g + ')', url: 'build-the-bridge/index.html?grade=' + g }, do: 'One-word answers break the bridge. Full sentences build it!', out: 'Pupils turn one-word answers into full sentences.' },
      { k: 'speak', icon: '🎤', name: 'Agent Interview practice', min: 10, game: { label: 'Speaking pair cards (print)', url: 'speaking-quiz/worksheet.html?grade=' + g }, alt: { label: 'Talk Time Review', url: 'speak-review/index.html?grade=' + g + '&lesson=1' }, do: 'Pairs ask and answer the speaking cards in full sentences.', out: 'Every pupil answers 5 questions in full sentences.' },
      { k: 'report', icon: '📨', name: 'Exam tips + Night Mission 4', min: 5, clue: 'O', tips: true, do: "Read twice. Take the question's words. Capital letter and full stop. Lost a letter earlier? Win it back now, then win the letter O! Give out Night Mission 4.", out: 'Pupils remember 3 checks for the exam.' }
    ] };
  }
  function examDay(g) {
    return [
      { title: 'Final Mission · written + listening exam', kase: 'Final Mission', unit: 'all', pages: '—', steps: [
        { k: 'story', icon: '⚓', name: "Captain's last words", min: 2, do: 'Play the message. Calm voices. Pencils ready.', out: 'Pupils start calm and ready.' },
        { k: 'exam', icon: '🏁', name: 'Exam', min: 33, do: 'Hand out the exam. Read part A (listening) aloud. Start the 30-minute timer.', out: 'Final result per part.' }
      ] },
      { title: 'Agent Interview (speaking test) + Treasure Chest', kase: 'Agent Interview', unit: 'all', pages: '—', steps: [
        { k: 'speak', icon: '🎤', name: 'Agent Interview', min: 28, game: { label: 'Speaking Quiz Studio (Grade ' + g + ')', url: 'speaking-quiz/index.html?grade=' + g }, do: 'One pupil at a time, about 1 minute. The class draws and labels their favourite unit with 3 sentences.', out: 'Speaking score 0-10 for every pupil.' },
        { k: 'chest', icon: '💎', name: 'Say the secret word + open the chest', min: 7, do: "The class says the secret word. Play Inky's goodbye. Open the chest. Give XP to every agent.", out: 'A happy end to the week.' }
      ] }
    ];
  }

  L[3] = [
    { title: 'Exam Map + Units 1 and 2', kase: "Case 1 · The Inventor's Lab + the Harvest Festival", unit: 1, pages: 'GR2 pp. 8–39', steps: [
      { k: 'story', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of the exam. The rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission, the exam parts and why full sentences matter.' },
      { k: 'check', icon: '📝', name: 'Word Check (no marks)', min: 6, words: 'CHECK', do: 'Pupils write 1-10 on paper. Tap "Say next": each word is said twice. Collect the papers. Same words again in the Vault Test.', out: 'A starting score for every pupil.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 1 words', min: 8, words: ['invent', 'machine', 'problem', 'plan', 'mirror', 'tidy'], tip: 'Sound blend: cl- (clean, clock). Then Look - Say - Cover - Write - Check.', do: 'Words with missing letters: class says it, writes it, checks. Then "Listen & write".', out: 'Pupils spell 6 Unit 1 words from memory.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 2 words', min: 7, words: ['harvest', 'festival', 'feast', 'grow', 'pick', 'thankful'], tip: 'Sound blend: -st (harvest, festival, feast).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 2 words.' },
      { k: 'sentences', icon: '🧩', name: 'Sentence Mission · change one word', min: 7, items: [
        { q: 'What does it do?', a: 'It cleans the window.' },
        { q: 'What are you thankful for?', a: 'I am thankful for my family because they help me.' },
        { q: 'Is there a festival?', a: 'Yes, there is a big festival.' }
      ], do: 'Show the model. Pairs change ONE word, say it, then write 2 sentences. Bronze copy, Silver change, Gold own idea.', out: 'Pupils write 2 full sentences.' },
      { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 1', min: 4, report: ['invent', 'harvest', 'festival'], frame: 'I am thankful for ______ .', clue: 'H', do: 'Slips: 3 words + 1 sentence. 4 out of 5 slips all correct = the letter H! Give out Night Mission 1.', out: "Pupils know tonight's 5 words." }
    ] },
    { title: 'Units 3 and 4', kase: 'Case 2 · The Melting Ice + the Museum Robbery', unit: 3, pages: 'GR2 pp. 40–71', steps: [
      { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-2 (check homework first)', min: 4, words: ['mirror', 'tidy', 'festival', 'feast', 'grow'], do: 'Check Night Mission seals. Then rescue the 5 words.', out: 'Pupils recall Units 1-2 words a day later.' },
      { k: 'game', icon: '🎮', name: 'Training Ground · Unit 3 Arcade', min: 8, game: { label: 'Unit 3 Arcade (Grade 3)', url: 'unit2-arcade/index.html?grade=4&unit=3' }, alt: { label: 'Units 1-4 Revision Game', url: 'games/cannon3d/index.html?set=u14-g3' }, do: 'Letters mode. Answer cards on: everyone writes before the reveal.', out: 'Pupils spell Unit 3 words.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 3 words', min: 6, words: ['ice', 'change', 'clean', 'protect', 'nature', 'electric'], tip: 'Sound blend: -ng (change, long, strong).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 3 words.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 4 words', min: 6, words: ['museum', 'painting', 'stole', 'missing', 'found', 'mountain'], tip: 'Sound blend: -nd (found, hand, sand). Book pp. 70-71.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 4 words.' },
      { k: 'scramble', icon: '🧩', name: 'Sentence Mission · words in order', min: 7, items: ['The ice was thin, so it cracked.', 'In the Arctic there is ice, but here there is grass.', 'A man stole the painting.', 'The mountain is bigger than the house.'], do: 'Show the mixed-up words. Pairs say the sentence, then write it. Tap to check.', out: 'Pupils write 3 full sentences with so, but, a comparative and the past simple.' },
      { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 2', min: 4, report: ['change', 'museum', 'stole'], frame: 'The ice was thin, so ______ .', clue: 'E', do: '4 out of 5 slips all correct = the letter E! Give out Night Mission 2.', out: "Pupils know tonight's words." }
    ] },
    { title: 'Unit 5 + MEB book', kase: 'Case 3 · The Time Capsule + Inky at School', unit: 5, pages: 'GR2 pp. 72–87 + MEB Themes 1–2 (pp. __)', steps: [
      { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-4 (check homework first)', min: 4, words: ['invent', 'harvest', 'clean', 'museum', 'problem'], do: 'Check seals, then rescue the words.', out: 'Pupils recall mixed old words.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 5 words', min: 6, words: ['past', 'went', 'saw', 'memory', 'history', 'time capsule'], tip: 'Sound blend: -nt (went, tent, plant). went and saw are past words.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 5 words.' },
      { k: 'listen', icon: '👂', name: 'Listening Post (exam part A)', min: 5, items: [
        { s: 'We pick apples at the harvest festival.', gap: 'harvest' },
        { s: 'A man stole the painting.', gap: 'stole' },
        { s: 'Yesterday I went to the museum.', gap: 'went' },
        { s: 'The school nurse is in the office.', gap: 'nurse' },
        { s: 'My birthday is in winter.', gap: 'winter' }
      ], do: 'Pupils write 1-5. Play each sentence twice. They write the missing word. Then show the answers.', out: 'Pupils practise exam part A2 with mixed units.' },
      { k: 'game', icon: '📢', name: 'Training Ground · Classroom Instructions (MEB)', min: 8, game: { label: 'Classroom Instructions Challenge', url: 'classroom-instructions-challenge/index.html' }, alt: { label: 'Mystery Subject Lab', url: 'school-subjects-challenge/index.html' }, do: 'TPR: "Open your book and write your name." Pupils follow, then lead.', out: 'Pupils follow and give classroom instructions.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · MEB words', min: 6, words: ['classmate', 'nurse', 'library', 'birthday', 'desk', 'board', 'Maths', 'Music', 'summer', 'winter'], do: 'Missing letters, then Listen & write.', out: 'Pupils spell the 10 MEB words.' },
      { k: 'sentences', icon: '🧩', name: "Sentence Mission + Night Mission 3", min: 6, items: [
        { q: 'What did you see?', a: 'I saw a time capsule.' },
        { q: 'Where is the nurse?', a: 'She is in the office.' },
        { q: "When's your birthday?", a: 'My birthday is in May.' }
      ], report: ['went', 'nurse', 'birthday'], clue: 'R', do: 'Pupils answer by taking the question\'s words, on the slip. 4 out of 5 slips all correct = the letter R! Give out Night Mission 3.', out: 'Pupils write 2 full answers.' }
    ] },
    vault(3),
    fixit(3)
  ].concat(examDay(3));

  L[4] = [
    { title: 'Exam Map + Units 1 and 2', kase: 'Case 1 · Down the Rabbit Hole + the Secret Burrow', unit: 1, pages: 'GR3 pp. 8–39', steps: [
      { k: 'story', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of the exam. The rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission, the exam parts and why full sentences matter.' },
      { k: 'check', icon: '📝', name: 'Word Check (no marks)', min: 6, words: 'CHECK', do: 'Pupils write 1-10. Tap "Say next": each word is said twice. Collect the papers. Same words again in the Vault Test.', out: 'A starting score for every pupil.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 1 words', min: 8, words: ['brain', 'rabbit', 'fell', 'chased', 'sleepy', 'shelves'], tip: 'Clap the syllables (rab-bit, sleep-y, shel-ves). Then Look - Say - Cover - Write - Check.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 1 words from memory.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 2 words', min: 7, words: ['swallow', 'paid', 'grew', 'survive', 'evergreen', 'hibernate'], tip: 'Clap: hi-ber-nate, sur-vive, ev-er-green. paid and grew are irregular past.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 2 words.' },
      { k: 'sentences', icon: '🧩', name: 'Sentence Mission · change one part', min: 7, items: [
        { q: 'Why was Alice sleepy?', a: 'Alice was sleepy because the day was hot.' },
        { q: 'What happened to Alice?', a: 'Alice fell down the hole.' },
        { q: 'Why do bears sleep in winter?', a: 'Bears sleep in winter so they can survive.' }
      ], do: 'Pairs change one part, say it, write 2. Bronze copy, Silver change, Gold own idea.', out: 'Pupils write 2 full sentences with because / so they can.' },
      { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 1', min: 4, report: ['brain', 'fell', 'survive'], frame: 'Alice fell because ______ .', clue: 'H', do: '4 out of 5 slips all correct = the letter H! Give out Night Mission 1.', out: "Pupils know tonight's 5 words." }
    ] },
    { title: 'Units 3 and 4', kase: 'Case 2 · The Old Market + the Big Match', unit: 3, pages: 'GR3 pp. 40–71', steps: [
      { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-2 (check homework first)', min: 4, words: ['fell', 'chased', 'paid', 'grew', 'survive'], do: 'Check Night Mission seals, then rescue the words.', out: 'Pupils recall Units 1-2 words a day later.' },
      { k: 'game', icon: '🛒', name: 'Training Ground · Shop Counter', min: 7, game: { label: 'Shop Counter', url: 'unit3-shop/index.html' }, alt: { label: 'Unit 3 Arcade (Grade 4)', url: 'unit2-arcade/index.html?grade=3&unit=3' }, do: "How much is it? It's five dollars. Here you are. (4A: play 3 minutes longer.)", out: 'Pupils buy and sell in a 3-line dialogue.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 3 words', min: 6, words: ['market', 'money', 'coins', 'trade', 'barter', 'valuable'], tip: 'Clap: mar-ket, mon-ey, val-u-a-ble.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 3 words.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 4 words', min: 6, words: ['team', 'coach', 'captain', 'score', 'court', 'basket'], tip: 'Tricky: coach (oa), court (ou), captain (ai).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 4 words.' },
      { k: 'scramble', icon: '🧩', name: 'Sentence Mission · words in order', min: 8, items: ['Paper money is easier to carry than coins.', 'People bartered for food.', 'The captain is shooting the ball.', 'We always practise on Monday.'], do: 'Pairs say it, then write it. Tap to check.', out: 'Pupils write sentences with easier than, the past simple and the present continuous.' },
      { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 2', min: 4, report: ['market', 'coins', 'coach'], frame: 'Paper money is easier to carry than ______ .', clue: 'E', do: '4 out of 5 slips all correct = the letter E! Give out Night Mission 2.', out: "Pupils know tonight's words." }
    ] },
    { title: 'Unit 5 + MEB book', kase: 'Case 3 · The Sound Studio + Inky Around the World', unit: 5, pages: 'GR3 pp. 72–87 + MEB Units 1–2 (pp. __)', steps: [
      { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-4 (check homework first)', min: 4, words: ['brain', 'survive', 'market', 'team', 'captain'], do: 'Check seals, then rescue the words.', out: 'Pupils recall mixed old words.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · Unit 5 words', min: 6, words: ['sound', 'noise', 'loud', 'quiet', 'melody', 'rhythm'], tip: 'Tricky: ou in sound and loud, oi in noise, the hidden h in rhythm.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 5 words.' },
      { k: 'listen', icon: '👂', name: 'Listening Post (exam part A)', min: 5, items: [
        { s: 'The swallow paid him with a seed.', gap: 'paid' },
        { s: 'The team is on the court.', gap: 'court' },
        { s: 'A drum is very loud.', gap: 'loud' },
        { s: "I'm from Japan. I'm Japanese.", gap: 'Japanese' },
        { s: 'Open the window, please.', gap: 'window' }
      ], do: 'Play each sentence twice. Pupils write the missing word.', out: 'Pupils practise exam part A2 with mixed units.' },
      { k: 'flags', icon: '🌍', name: 'Flags Game (MEB)', min: 7, do: 'Show a flag. The class answers: "I\'m from Japan. I\'m Japanese."', out: 'Pupils match countries and nationalities in full sentences.' },
      { k: 'words', icon: '🔐', name: 'Code Lab · MEB words', min: 6, words: ['window', 'door', 'please', 'Turkey', 'Turkish', 'Germany', 'German', 'Japan', 'Japanese', 'forty'], do: 'Missing letters, then Listen & write.', out: 'Pupils spell the 10 MEB words.' },
      { k: 'sentences', icon: '🧩', name: 'Sentence Mission + Night Mission 3', min: 7, items: [
        { q: 'Where are you from?', a: "I'm from Turkey. I'm Turkish." },
        { q: 'May I come in?', a: 'Yes, you can.' },
        { q: 'Is a drum loud or quiet?', a: 'A drum is loud.' }
      ], report: ['Turkey', 'window', 'quiet'], clue: 'R', do: 'Pupils write 2 answers on the slip. 4 out of 5 slips all correct = the letter R! Give out Night Mission 3.', out: 'Pupils write 2 full answers.' }
    ] },
    vault(4),
    fixit(4)
  ].concat(examDay(4));

  var FLAGS = [
    { c: 'Turkey', n: 'Turkish', code: 'tr' }, { c: 'Germany', n: 'German', code: 'de' }, { c: 'Japan', n: 'Japanese', code: 'jp' },
    { c: 'England', n: 'English', code: 'gb-eng' }, { c: 'Italy', n: 'Italian', code: 'it' }, { c: 'Spain', n: 'Spanish', code: 'es' },
    { c: 'France', n: 'French', code: 'fr' }, { c: 'Russia', n: 'Russian', code: 'ru' }, { c: 'the USA', n: 'American', code: 'us' },
    { c: 'Azerbaijan', n: 'Azerbaijani', code: 'az' }
  ];

  var CLASSES = [
    { id: 'class-3a', name: '3A', grade: 3 }, { id: 'class-3b', name: '3B', grade: 3 },
    { id: 'class-4a', name: '4A', grade: 4 }, { id: 'class-4b', name: '4B', grade: 4 }
  ];
  var DAYS = [
    { id: 'mon', name: 'Monday', short: 'Mon', date: '2026-11-30' }, { id: 'tue', name: 'Tuesday', short: 'Tue', date: '2026-12-01' },
    { id: 'wed', name: 'Wednesday', short: 'Wed', date: '2026-12-02' }, { id: 'thu', name: 'Thursday', short: 'Thu', date: '2026-12-03' },
    { id: 'fri', name: 'Friday', short: 'Fri', date: '2026-12-04' }
  ];

  root.SHIP_WEEK = { WORDS: WORDS, UNIT_NAMES: UNIT_NAMES, CHECK: CHECK, NIGHTS: NIGHTS, EXAM_MAP: EXAM_MAP, STORY: STORY, CLUES: CLUES, SECRET: SECRET, LESSONS: L, SCHEDULE: SCHEDULE, STORY_FOR: STORY_FOR, CLUE_FOR: CLUE_FOR, FLAGS: FLAGS, CLASSES: CLASSES, DAYS: DAYS };
})(window);
