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
      { day: 'Monday', words: ['invent', 'machine', 'problem', 'mirror', 'tidy'], frame: 'It cleans the ______ .' },
      { day: 'Tuesday', words: ['harvest', 'festival', 'feast', 'grow', 'thankful'], frame: 'I am thankful for ______ .' },
      { day: 'Wednesday', words: ['change', 'clean', 'protect', 'nature', 'ice'], frame: 'The ice was thin, so ______ .' },
      { day: 'Thursday', words: ['classmate', 'nurse', 'library', 'birthday', 'Maths'], frame: 'My birthday is in ______ .' }
    ],
    4: [
      { day: 'Monday', words: ['brain', 'rabbit', 'fell', 'chased', 'shelves'], frame: 'Alice fell because ______ .' },
      { day: 'Tuesday', words: ['swallow', 'paid', 'grew', 'survive', 'evergreen'], frame: 'Bears sleep in winter so they can ______ .' },
      { day: 'Wednesday', words: ['market', 'money', 'coins', 'trade', 'barter'], frame: 'Paper money is easier to carry than ______ .' },
      { day: 'Thursday', words: ['Turkey', 'Turkish', 'Japan', 'Japanese', 'window'], frame: "I'm from ______ . I'm ______ ." }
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

  /* Lessons. Step kinds: story, map, check, game, words, listen, sentences, scramble, reading, flags, numbers, report, exam, fix, speak, tips, chest */
  var L = {};

  L[3] = {
    mon: [
      { title: 'Exam Map + Unit 1', kase: "Case 1 · The Inventor's Lab", unit: 1, pages: 'GR2 pp. 8–23', steps: [
        { k: 'story', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of Friday's exam. Say the rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission, the exam parts and why full sentences matter.' },
        { k: 'check', icon: '📝', name: 'Word Check (no marks)', min: 6, words: 'CHECK', do: 'Pupils write 1-10 on paper. Tap "Say next": each word is said twice. Collect the papers. Same words again on Thursday.', out: 'A starting score for every pupil.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Bamboozle Unit 1', min: 10, game: { label: 'Bamboozle Unit 1', url: 'bamboozle/index.html?grade=3&unit=1' }, do: 'Teams pick cards. Before you reveal, EVERY pupil writes the answer on a whiteboard (What does it do? It cleans ... / First, Then, Last).', out: 'Pupils recall Unit 1 words and write each answer.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 1 words', min: 8, words: ['invent', 'machine', 'problem', 'plan', 'mirror', 'tidy'], tip: 'Sound blend: cl- (clean, clock). Then Look - Say - Cover - Write - Check.', do: 'Show each word with missing letters. Class says it, writes it, checks. Then "Listen & write" mode.', out: 'Pupils spell 6 Unit 1 words from memory.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · change one word', min: 5, items: [
          { q: 'What does it do?', a: 'It cleans the window.' },
          { q: 'What does it do?', a: 'It helps people.' },
          { q: 'What is the problem?', a: 'The room is a mess.' }
        ], do: 'Show the model. Pairs change ONE word and say it, then write 2 sentences. Bronze copy, Silver change, Gold own idea.', out: 'Pupils write 2 full sentences.' },
        { k: 'report', icon: '📨', name: 'Agent Report', min: 3, report: ['invent', 'problem', 'mirror'], frame: 'It cleans the ______ .', do: 'Pupils write the 3 words you say + 1 sentence on a slip. Collect the slips.', out: '3 words + 1 sentence show who needs help.' }
      ] },
      { title: 'Unit 2 · Thank You', kase: 'Case 2 · The Harvest Festival', unit: 2, pages: 'GR2 pp. 24–39', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Unit 1 words', min: 5, words: ['invent', 'machine', 'problem', 'mirror', 'tidy'], do: 'Inky ate letters! Show the words with missing letters. Pupils write the full word on whiteboards.', out: 'Pupils re-spell Unit 1 words after a short gap.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Unit 2 Arcade', min: 10, game: { label: 'Unit 2 Arcade (use Letters)', url: 'unit2-arcade/index.html?grade=3' }, alt: { label: 'Mountain Race Unit 2', url: 'unit2-revision/index.html?grade=3' }, do: 'Play the Letters mode. Every pupil writes the answer before you reveal.', out: 'Pupils build and spell Unit 2 words.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 2 words', min: 7, words: ['harvest', 'festival', 'feast', 'grow', 'pick', 'thankful'], tip: 'Sound blend: -st (harvest, festival, feast).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 2 words.' },
        { k: 'listen', icon: '👂', name: 'Listening Post (exam part A)', min: 6, items: [
          { s: 'We pick apples at the harvest festival.', gap: 'harvest' },
          { s: 'The family eats a big feast.', gap: 'feast' },
          { s: 'Rice and fruit grow in the field.', gap: 'grow' },
          { s: 'The children pick apples from the tree.', gap: 'pick' },
          { s: 'I am thankful for my family.', gap: 'thankful' }
        ], do: 'Pupils write 1-5. Play each sentence twice. They write the missing word. Then show the answers.', out: 'Pupils practise exam part A2.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · because', min: 4, items: [
          { q: 'What are you thankful for?', a: 'I am thankful for my family because they help me.' },
          { q: 'Is there a festival?', a: 'Yes, there is a big festival.' }
        ], do: 'Say it to a partner, then write 1 sentence.', out: 'Pupils write 1 full sentence with because.' },
        { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 1', min: 3, report: ['harvest', 'festival', 'grow'], frame: 'I am thankful for ______ .', clue: 'H', do: 'Slips: 3 words + 1 sentence. If 4 out of 5 slips are all correct, the class wins the letter H! Give out Night Mission 1.', out: 'Pupils know tonight\'s 5 words.' }
      ] }
    ],
    tue: [
      { title: 'Unit 3 · It Keeps Changing', kase: 'Case 3 · The Melting Ice', unit: 3, pages: 'GR2 pp. 40–55', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-2 (check homework first)', min: 5, words: ['mirror', 'tidy', 'festival', 'feast', 'grow'], do: 'Check Night Mission seals. Then rescue the 5 words.', out: 'Pupils recall Units 1-2 words a day later.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Unit 3 Arcade', min: 10, game: { label: 'Unit 3 Arcade (Grade 3)', url: 'unit2-arcade/index.html?grade=4&unit=3' }, do: 'Letters and Sentences modes. Answer cards on. (3B: stop 3 minutes early for extra spelling.)', out: 'Pupils spell Unit 3 words and build Unit 3 sentences.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 3 words', min: 7, words: ['ice', 'change', 'clean', 'protect', 'nature', 'electric'], tip: 'Sound blend: -ng (change, long, strong).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 3 words.' },
        { k: 'scramble', icon: '🧩', name: 'Sentence Mission · words in order', min: 10, items: ['The ice was thin.', 'The ice was thin, so it cracked.', 'In the Arctic there is ice, but here there is grass.', 'Electric cars are clean.'], do: 'Show the mixed-up words. Pairs say the sentence, then write it. Tap to check.', out: 'Pupils write 3 full sentences with so and but.' },
        { k: 'report', icon: '📨', name: 'Agent Report', min: 3, report: ['change', 'protect', 'nature'], frame: 'The ice was ______ .', do: 'Slips: 3 words + 1 sentence.', out: 'Slips show who still mixes up Unit 3 words.' }
      ] },
      { title: 'Unit 4 · What Happened?', kase: 'Case 4 · The Museum Robbery', unit: 4, pages: 'GR2 pp. 56–71', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Unit 3 words', min: 4, words: ['ice', 'change', 'clean', 'protect', 'nature'], do: 'Rescue the 5 words.', out: 'Pupils re-spell Unit 3 words.' },
        { k: 'listen', icon: '👂', name: 'Listening Post · the Mona Lisa case', min: 6, items: [
          { s: 'The Mona Lisa was in the museum.', gap: 'museum' },
          { s: 'A man stole the painting.', gap: 'stole' },
          { s: 'The painting was missing for two years.', gap: 'missing' },
          { s: 'The police found the painting.', gap: 'found' },
          { s: 'The mountain was very angry.', gap: 'mountain' }
        ], do: 'Play each sentence twice. Pupils write the missing word.', out: "Pupils recall the story's key words by ear." },
        { k: 'game', icon: '🎮', name: 'Training Ground · Units 1-4 Revision', min: 10, game: { label: 'Units 1-4 Revision Game', url: 'games/cannon3d/index.html?set=u14-g3' }, do: 'Answer cards on: everyone writes before the reveal.', out: 'Pupils answer mixed Unit 1-4 questions in writing.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 4 words', min: 7, words: ['museum', 'painting', 'stole', 'missing', 'found', 'mountain'], tip: 'Sound blend: -nd (found, hand, sand). Book pp. 70-71.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 4 words.' },
        { k: 'scramble', icon: '🧩', name: 'Sentence Mission · words in order', min: 5, items: ['A man stole the painting.', 'The mountain is bigger than the house.', 'The painting was missing.'], do: 'Pairs say it, then write it.', out: 'Pupils write 2 sentences with a comparative and the past simple.' },
        { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 2', min: 3, report: ['museum', 'stole', 'painting'], frame: 'A man stole the ______ .', clue: 'E', do: 'Slips: 3 words + 1 sentence. 4 out of 5 slips all correct = letter E! Give out Night Mission 2.', out: "Pupils know tonight's words." }
      ] }
    ],
    wed: [
      { title: "Unit 5 · Let's Go Back", kase: 'Case 5 · The Time Capsule', unit: 5, pages: 'GR2 pp. 72–87', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-4 (check homework first)', min: 5, words: ['invent', 'harvest', 'clean', 'museum', 'problem'], do: 'Check seals, then rescue the words.', out: 'Pupils recall mixed old words.' },
        { k: 'game', icon: '🚂', name: 'Training Ground · Time Train 3D', min: 10, game: { label: 'Time Train 3D', url: 'games/past/index.html' }, alt: { label: 'Time Capsule Mission', url: 'review-g3-time-capsule/index.html' }, do: 'went, saw, was, ran, said, put · didn\'t · Did ...? Pupils answer in full sentences.', out: 'Pupils use past forms in questions and answers.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 5 words', min: 7, words: ['past', 'went', 'saw', 'memory', 'history', 'time capsule'], tip: 'Sound blend: -nt (went, tent, plant).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 5 words.' },
        { k: 'reading', icon: '📖', name: 'Reading Room (exam part E)', min: 8, text: 'A time capsule is a box. People put things in it. Then they bury it. Many years later, people open it. They see things from the past. It is like a memory box.', items: [
          { s: 'A time capsule is a box.', t: true }, { s: 'People eat the things in it.', t: false }, { s: 'People bury the box.', t: true }, { s: 'They open it the next day.', t: false }, { s: 'It has things from the past.', t: true }
        ], main: 'A time capsule keeps things from the past.', do: 'Read together. Pupils write T or F for 1-5, then choose the main idea.', out: 'Pupils practise exam part E.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · take the question\'s words', min: 5, items: [
          { q: 'What did you see?', a: 'I saw a time capsule.' },
          { q: 'Where did you go?', a: 'I went to the museum.' },
          { q: 'Did you go to school?', a: 'Yes, I did. I went to school.' }
        ], report: ['past', 'went', 'saw'], do: 'Show the question, pupils answer by taking its words. Then the Agent Report slip: 3 words + 1 answer.', out: 'Pupils write 2 full past-simple answers.' }
      ] },
      { title: 'MEB · School Life + Classroom Life', kase: 'Case 6 · Inky at School', unit: 'M', pages: 'MEB Student Book Themes 1–2 (pp. __)', steps: [
        { k: 'game', icon: '📢', name: 'Training Ground · Classroom Instructions', min: 7, game: { label: 'Classroom Instructions Challenge', url: 'classroom-instructions-challenge/index.html' }, do: 'TPR: "Open your book and write your name." Pupils follow, then lead.', out: 'Pupils follow and give classroom instructions.' },
        { k: 'game', icon: '🔬', name: 'Training Ground · Mystery Subject Lab', min: 8, game: { label: 'Mystery Subject Lab', url: 'school-subjects-challenge/index.html' }, alt: { label: 'Daphne the School Detective', url: 'week4-g3-daphne/index.html' }, do: '"We made a picture. It\'s Art!" Groups guess the subject.', out: 'Pupils name school subjects in full sentences.' },
        { k: 'sentences', icon: '🏫', name: 'Who and Where', min: 5, items: [
          { q: 'Where is the nurse?', a: 'She is in the office.' },
          { q: 'Who is this?', a: 'This is my classmate.' },
          { q: "When's your birthday?", a: "It's in July." }
        ], do: 'Ask the class. Pupils answer in full sentences.', out: 'Pupils answer Where is ...? and When\'s your birthday?' },
        { k: 'words', icon: '🔐', name: 'Code Lab · MEB words', min: 7, words: ['classmate', 'nurse', 'library', 'birthday', 'desk', 'board', 'Maths', 'Music', 'summer', 'winter'], do: 'Missing letters, then Listen & write.', out: 'Pupils spell the 10 MEB words.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission', min: 5, items: [
          { q: "What's your favourite subject?", a: 'My favourite subject is Music.' },
          { q: "When's your birthday?", a: 'My birthday is in May.' }
        ], do: 'Pupils write 2 full answers.', out: 'Pupils write 2 full answers.' },
        { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 3', min: 3, report: ['nurse', 'library', 'birthday'], frame: 'My favourite subject is ______ .', clue: 'R', do: '4 out of 5 slips all correct = letter R! Give out Night Mission 3.', out: "Pupils know tonight's words." }
      ] }
    ],
    thu: [
      { title: 'The Vault Test (practice exam)', kase: 'The Vault Test', unit: 'all', pages: 'Units 1–5 + MEB', steps: [
        { k: 'check', icon: '📝', name: 'Word Check again', min: 5, words: 'CHECK', do: 'The same 10 words as Monday. Pupils compare with Monday later.', out: 'Each pupil sees their own progress.' },
        { k: 'exam', icon: '🔒', name: 'Vault Test · practice paper', min: 25, do: 'Hand out the half-length practice paper (parts A-F). Read the listening part aloud. Start the timer.', out: 'Pupils know every question type before Friday.' },
        { k: 'tips', icon: '✅', name: 'Swap and mark', min: 5, do: 'Pupils swap papers and mark with the answer key. Each pupil circles their 3 most-missed words.', out: 'Each pupil knows their 3 weak items.' }
      ] },
      { title: 'Fix it + full sentences + speaking', kase: 'Win back the lost letters', unit: 'all', pages: 'Word bank', steps: [
        { k: 'fix', icon: '🛠️', name: 'Fix-it Stations', min: 12, do: 'Spelling station: pupils practise their own wrong words (use the word board). Sentence station: with you. Lost a clue letter? Win it back here!', out: 'Pupils correct their own weak items.' },
        { k: 'game', icon: '🌉', name: 'Build the Bridge 3D', min: 10, game: { label: 'Build the Bridge (Grade 3)', url: 'build-the-bridge/index.html?grade=3' }, do: 'One-word answers break the bridge. Full sentences build it!', out: 'Pupils turn one-word answers into full sentences.' },
        { k: 'speak', icon: '🎤', name: 'Agent Interview practice', min: 10, game: { label: 'Speaking pair cards (print)', url: 'speaking-quiz/worksheet.html?grade=3' }, alt: { label: 'Talk Time Review', url: 'speak-review/index.html?grade=3&lesson=1' }, do: 'Pairs ask and answer the speaking cards in full sentences.', out: 'Every pupil answers 5 questions in full sentences.' },
        { k: 'report', icon: '📨', name: 'Exam tips + Night Mission 4', min: 3, clue: 'O', tips: true, do: 'Read twice. Take the question\'s words. Capital letter and full stop. Win the letter O! Give out Night Mission 4.', out: 'Pupils remember 3 checks for Friday.' }
      ] }
    ],
    fri: [
      { title: 'Final Mission · written + listening exam', kase: 'Final Mission', unit: 'all', pages: '—', steps: [
        { k: 'story', icon: '⚓', name: "Captain's last words", min: 2, do: 'Play the message. Calm voices. Pencils ready.', out: 'Pupils start calm and ready.' },
        { k: 'exam', icon: '🏁', name: 'Exam', min: 33, do: 'Hand out the exam. Read part A (listening) aloud. Start the 30-minute timer.', out: 'Final result per part.' }
      ] },
      { title: 'Agent Interview (speaking test) + Treasure Chest', kase: 'Agent Interview', unit: 'all', pages: '—', steps: [
        { k: 'speak', icon: '🎤', name: 'Agent Interview', min: 28, game: { label: 'Speaking Quiz Studio (Grade 3)', url: 'speaking-quiz/index.html?grade=3' }, do: 'One pupil at a time, about 1 minute. The class draws and labels their favourite unit with 3 sentences.', out: 'Speaking score 0-10 for every pupil.' },
        { k: 'chest', icon: '💎', name: 'Say the secret word + open the chest', min: 7, do: 'The class says the secret word. Play Inky\'s goodbye. Open the chest. Give XP to every agent.', out: 'A happy end to the week.' }
      ] }
    ]
  };

  L[4] = {
    mon: [
      { title: 'Exam Map + Unit 1', kase: 'Case 1 · Down the Rabbit Hole', unit: 1, pages: 'GR3 pp. 8–23', steps: [
        { k: 'story', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of Friday's exam. Say the rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission, the exam parts and why full sentences matter.' },
        { k: 'check', icon: '📝', name: 'Word Check (no marks)', min: 6, words: 'CHECK', do: 'Pupils write 1-10. Tap "Say next": each word is said twice. Collect the papers. Same words again on Thursday.', out: 'A starting score for every pupil.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Bamboozle Unit 1', min: 10, game: { label: 'Bamboozle Unit 1', url: 'bamboozle/index.html?grade=4&unit=1' }, do: 'Who / Where / Why questions, chased, fell. Every pupil writes the answer before the reveal.', out: 'Pupils answer Unit 1 questions in writing.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 1 words', min: 8, words: ['brain', 'rabbit', 'fell', 'chased', 'sleepy', 'shelves'], tip: 'Clap the syllables (rab-bit, sleep-y, shel-ves). Then Look - Say - Cover - Write - Check.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 1 words from memory.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · change one part', min: 5, items: [
          { q: 'Why was Alice sleepy?', a: 'Alice was sleepy because the day was hot.' },
          { q: 'What did the rabbit do?', a: 'The rabbit ran down a hole.' },
          { q: 'What happened to Alice?', a: 'Alice fell down the hole.' }
        ], do: 'Pairs change one part, say it, write 2. Bronze copy, Silver change, Gold own idea.', out: 'Pupils write 2 full sentences with because.' },
        { k: 'report', icon: '📨', name: 'Agent Report', min: 3, report: ['brain', 'fell', 'rabbit'], frame: 'Alice fell because ______ .', do: 'Slips: 3 words + 1 sentence.', out: '3 words + 1 sentence show who needs help.' }
      ] },
      { title: 'Unit 2 · What Lives Here?', kase: 'Case 2 · The Secret Burrow', unit: 2, pages: 'GR3 pp. 24–39', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Unit 1 words', min: 5, words: ['brain', 'rabbit', 'fell', 'chased', 'shelves'], do: 'Inky ate letters! Pupils write the full words.', out: 'Pupils re-spell Unit 1 words after a short gap.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Unit 2 Arcade', min: 10, game: { label: 'Unit 2 Arcade (use Letters)', url: 'unit2-arcade/index.html?grade=4' }, alt: { label: 'Mountain Race Unit 2', url: 'unit2-revision/index.html?grade=4' }, do: 'Letters mode. Answer cards on.', out: 'Pupils build and spell Unit 2 words.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 2 words', min: 7, words: ['swallow', 'paid', 'grew', 'survive', 'evergreen', 'hibernate'], tip: 'Clap: hi-ber-nate, sur-vive, ev-er-green. paid and grew are irregular past.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 2 words.' },
        { k: 'listen', icon: '👂', name: 'Listening Post (exam part A)', min: 6, items: [
          { s: 'The swallow paid him with a seed.', gap: 'paid' },
          { s: 'The plant grew very big.', gap: 'grew' },
          { s: 'Bears hibernate in winter.', gap: 'hibernate' },
          { s: 'Animals adapt so they can survive.', gap: 'survive' },
          { s: 'Pine trees are evergreen.', gap: 'evergreen' }
        ], do: 'Play each sentence twice. Pupils write the missing word.', out: 'Pupils practise exam part A2.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · so they can', min: 4, items: [
          { q: 'Why do bears sleep in winter?', a: 'Bears sleep in winter so they can survive.' },
          { q: 'Why is the hare white?', a: 'The hare turns white so it can hide in the snow.' }
        ], do: 'Change the animal, say it, write 1.', out: 'Pupils write 1 sentence with so they can.' },
        { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 1', min: 3, report: ['swallow', 'survive', 'grew'], frame: 'Bears sleep in winter so they can ______ .', clue: 'H', do: '4 out of 5 slips all correct = letter H! Give out Night Mission 1.', out: "Pupils know tonight's 5 words." }
      ] }
    ],
    tue: [
      { title: 'Unit 3 · How Much Is It?', kase: 'Case 3 · The Old Market', unit: 3, pages: 'GR3 pp. 40–55', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-2 (check homework first)', min: 4, words: ['fell', 'chased', 'paid', 'grew', 'survive'], do: 'Check Night Mission seals, then rescue the words.', out: 'Pupils recall Units 1-2 words a day later.' },
        { k: 'game', icon: '🛒', name: 'Training Ground · Shop Counter', min: 7, game: { label: 'Shop Counter', url: 'unit3-shop/index.html' }, do: 'How much is it? It\'s five dollars. Here you are. (4A: play 5 minutes longer.)', out: 'Pupils buy and sell in a 3-line dialogue.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Unit 3 Arcade', min: 8, game: { label: 'Unit 3 Arcade (Grade 4)', url: 'unit2-arcade/index.html?grade=3&unit=3' }, do: 'Letters mode. Answer cards on. (4A: 5 minutes shorter.)', out: 'Pupils spell Unit 3 words.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 3 words', min: 7, words: ['market', 'money', 'coins', 'trade', 'barter', 'valuable'], tip: 'Clap: mar-ket, mon-ey, val-u-a-ble.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 3 words.' },
        { k: 'scramble', icon: '🧩', name: 'Sentence Mission · words in order', min: 6, items: ['Paper money is easier to carry than coins.', 'People bartered for food.', 'How much is the book?'], do: 'Pairs say it, then write it.', out: 'Pupils write 2 sentences with easier than and the past simple.' },
        { k: 'report', icon: '📨', name: 'Agent Report', min: 3, report: ['market', 'coins', 'money'], frame: 'Paper money is easier to carry than ______ .', do: 'Slips: 3 words + 1 sentence.', out: 'Slips show who still mixes up money language.' }
      ] },
      { title: 'Unit 4 · We Can Do It', kase: 'Case 4 · The Big Match', unit: 4, pages: 'GR3 pp. 56–71', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Unit 3 words', min: 4, words: ['market', 'money', 'coins', 'trade', 'barter'], do: 'Rescue the 5 words.', out: 'Pupils re-spell Unit 3 words.' },
        { k: 'game', icon: '🎮', name: 'Training Ground · Units 1-4 Revision', min: 10, game: { label: 'Units 1-4 Revision Game', url: 'games/cannon3d/index.html?set=u14-g4' }, alt: { label: 'Courtside to Curtain 3D', url: 'courtside-to-curtain/index.html' }, do: 'Answer cards on.', out: 'Pupils answer mixed Unit 1-4 questions in writing.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 4 words', min: 7, words: ['team', 'coach', 'captain', 'score', 'court', 'basket'], tip: 'Tricky: coach (oa), court (ou), captain (ai).', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 4 words.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission · picture talk', min: 8, items: [
          { q: 'What is the captain doing?', a: 'She is shooting the ball.' },
          { q: 'What is the coach doing?', a: 'He is talking to the team.' },
          { q: 'When do you practise?', a: 'We always practise on Monday.' }
        ], do: 'Pairs say, then write 2 sentences.', out: 'Pupils write 2 sentences with the present continuous and always / usually.' },
        { k: 'listen', icon: '👂', name: 'Listening Post', min: 3, items: [
          { s: 'The coach is happy.', gap: 'coach' },
          { s: 'The team is on the court.', gap: 'court' },
          { s: 'She can score a basket.', gap: 'score' }
        ], do: 'Play twice. Pupils write the missing word.', out: 'Pupils practise exam part A2.' },
        { k: 'report', icon: '📨', name: 'Agent Report + Night Mission 2', min: 3, report: ['team', 'coach', 'score'], frame: 'The captain is ______ the ball.', clue: 'E', do: '4 out of 5 slips all correct = letter E! Give out Night Mission 2.', out: "Pupils know tonight's words." }
      ] }
    ],
    wed: [
      { title: 'Unit 5 · Make Some Noise', kase: 'Case 5 · The Sound Studio', unit: 5, pages: 'GR3 pp. 72–87', steps: [
        { k: 'words', icon: '🚨', name: 'Rescue Call · Units 1-4 (check homework first)', min: 5, words: ['brain', 'survive', 'market', 'team', 'captain'], do: 'Check seals, then rescue the words.', out: 'Pupils recall mixed old words.' },
        { k: 'game', icon: '🦊', name: 'Training Ground · Sound Detectives', min: 10, game: { label: 'Sound Detectives', url: 'review-g4-sound-detectives/index.html' }, alt: { label: 'Foley Studio', url: 'foley-studio/index.html' }, do: 'Pupils say what made the sound in a full sentence: "It sounds like rain."', out: 'Pupils say what made a sound in a full sentence.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · Unit 5 words', min: 7, words: ['sound', 'noise', 'loud', 'quiet', 'melody', 'rhythm'], tip: 'Tricky: ou in sound and loud, oi in noise, the hidden h in rhythm.', do: 'Missing letters, then Listen & write.', out: 'Pupils spell 6 Unit 5 words.' },
        { k: 'reading', icon: '📖', name: 'Reading Room (exam part E)', min: 8, text: 'Beethoven was a great music writer. He wrote beautiful melodies. When he was older, he could not hear well. But he did not stop. He felt the music and wrote it all down. His Ninth Symphony is very famous.', items: [
          { s: 'Beethoven wrote music.', t: true }, { s: 'He could hear very well when he was old.', t: false }, { s: 'He stopped writing music.', t: false }, { s: 'He wrote it all down.', t: true }, { s: 'His Ninth Symphony is famous.', t: true }
        ], do: 'Read together. Pupils write T or F for 1-5.', out: 'Pupils practise exam part E.' },
        { k: 'sentences', icon: '🧩', name: "Sentence Mission · take the question's words", min: 5, items: [
          { q: 'What did Beethoven write?', a: 'Beethoven wrote music.' },
          { q: 'Is a drum loud or quiet?', a: 'A drum is loud.' },
          { q: 'Where is it quiet?', a: 'It is quiet in the library.' }
        ], report: ['sound', 'noise', 'quiet'], do: 'Answer by taking the question\'s words. Then the Agent Report slip.', out: 'Pupils write 2 full answers.' }
      ] },
      { title: 'MEB · Classroom Rules + Nationality', kase: 'Case 6 · Inky Around the World', unit: 'M', pages: 'MEB Student Book Units 1–2 (pp. __)', steps: [
        { k: 'game', icon: '📢', name: 'Training Ground · Classroom Instructions', min: 8, game: { label: 'Classroom Instructions Challenge', url: 'classroom-instructions-challenge/index.html' }, alt: { label: "Captain Quiet's Space Mission", url: 'week4-g4-captain-quiet/index.html' }, do: '"Open the window, please." + "May I go out? Yes, you can. / Sorry, not right now."', out: 'Pupils follow instructions and ask for permission in full sentences.' },
        { k: 'flags', icon: '🌍', name: 'Flags Game', min: 8, do: 'Show a flag. The class answers: "I\'m from Japan. I\'m Japanese."', out: 'Pupils match countries and nationalities in full sentences.' },
        { k: 'numbers', icon: '🔢', name: 'Numbers 1-50 Bingo', min: 6, do: 'Pupils write 9 numbers (1-50) in a 3x3 grid. Tap "Next number". First full line shouts BINGO! (If Cartoon Characters was started, play "He can ... / She has got ..." guessing instead.)', out: 'Pupils recognise numbers up to 50 by ear.' },
        { k: 'words', icon: '🔐', name: 'Code Lab · MEB words', min: 7, words: ['window', 'door', 'please', 'Turkey', 'Turkish', 'Germany', 'German', 'Japan', 'Japanese', 'forty'], do: 'Missing letters, then Listen & write.', out: 'Pupils spell the 10 MEB words.' },
        { k: 'sentences', icon: '🧩', name: 'Sentence Mission + Night Mission 3', min: 6, items: [
          { q: 'Where are you from?', a: "I'm from Turkey. I'm Turkish." },
          { q: "What's her nationality?", a: 'She is Japanese.' },
          { q: 'May I come in?', a: 'Yes, you can.' }
        ], report: ['Turkey', 'Japan', 'window'], clue: 'R', do: 'Pupils write 2 answers on the slip. 4 out of 5 slips all correct = letter R! Give out Night Mission 3.', out: 'Pupils write 2 full answers.' }
      ] }
    ],
    thu: [
      { title: 'The Vault Test (practice exam)', kase: 'The Vault Test', unit: 'all', pages: 'Units 1–5 + MEB', steps: [
        { k: 'check', icon: '📝', name: 'Word Check again', min: 5, words: 'CHECK', do: 'The same 10 words as Monday.', out: 'Each pupil sees their own progress.' },
        { k: 'exam', icon: '🔒', name: 'Vault Test · practice paper', min: 25, do: 'Hand out the half-length practice paper (parts A-F). Read the listening part aloud. Start the timer.', out: 'Pupils know every question type before Friday.' },
        { k: 'tips', icon: '✅', name: 'Swap and mark', min: 5, do: 'Swap and mark with the answer key. Each pupil circles their 3 most-missed words.', out: 'Each pupil knows their 3 weak items.' }
      ] },
      { title: 'Fix it + full sentences + speaking', kase: 'Win back the lost letters', unit: 'all', pages: 'Word bank', steps: [
        { k: 'fix', icon: '🛠️', name: 'Fix-it Stations', min: 12, do: 'Spelling station: own wrong words (use the word board). Sentence station: with you. Lost a clue letter? Win it back here!', out: 'Pupils correct their own weak items.' },
        { k: 'game', icon: '🌉', name: 'Build the Bridge 3D', min: 10, game: { label: 'Build the Bridge (Grade 4)', url: 'build-the-bridge/index.html?grade=4' }, do: 'Full sentences build the bridge!', out: 'Pupils turn one-word answers into full sentences.' },
        { k: 'speak', icon: '🎤', name: 'Agent Interview practice', min: 10, game: { label: 'Speaking pair cards (print)', url: 'speaking-quiz/worksheet.html?grade=4' }, alt: { label: 'Talk Time Review', url: 'speak-review/index.html?grade=4&lesson=1' }, do: 'Pairs ask and answer in full sentences.', out: 'Every pupil answers 5 questions in full sentences.' },
        { k: 'report', icon: '📨', name: 'Exam tips + Night Mission 4', min: 3, clue: 'O', tips: true, do: "Read twice. Take the question's words. Capital letter and full stop. Win the letter O! Give out Night Mission 4.", out: 'Pupils remember 3 checks for Friday.' }
      ] }
    ],
    fri: [
      { title: 'Final Mission · written + listening exam', kase: 'Final Mission', unit: 'all', pages: '—', steps: [
        { k: 'story', icon: '⚓', name: "Captain's last words", min: 2, do: 'Play the message. Calm voices. Pencils ready.', out: 'Pupils start calm and ready.' },
        { k: 'exam', icon: '🏁', name: 'Exam', min: 33, do: 'Hand out the exam. Read part A (listening) aloud. Start the 30-minute timer.', out: 'Final result per part.' }
      ] },
      { title: 'Agent Interview (speaking test) + Treasure Chest', kase: 'Agent Interview', unit: 'all', pages: '—', steps: [
        { k: 'speak', icon: '🎤', name: 'Agent Interview', min: 28, game: { label: 'Speaking Quiz Studio (Grade 4)', url: 'speaking-quiz/index.html?grade=4' }, do: 'One pupil at a time, about 1 minute. The class draws and labels their favourite unit with 3 sentences.', out: 'Speaking score 0-10 for every pupil.' },
        { k: 'chest', icon: '💎', name: 'Say the secret word + open the chest', min: 7, do: "The class says the secret word. Play Inky's goodbye. Open the chest. Give XP to every agent.", out: 'A happy end to the week.' }
      ] }
    ]
  };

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

  root.SHIP_WEEK = { WORDS: WORDS, UNIT_NAMES: UNIT_NAMES, CHECK: CHECK, NIGHTS: NIGHTS, EXAM_MAP: EXAM_MAP, STORY: STORY, CLUES: CLUES, SECRET: SECRET, LESSONS: L, FLAGS: FLAGS, CLASSES: CLASSES, DAYS: DAYS };
})(window);
