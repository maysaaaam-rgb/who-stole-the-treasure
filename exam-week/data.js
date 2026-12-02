/* Ship Week (30 Nov - 4 Dec 2026): Captain Coral's ship visits the island; Inky the ink blot ate letters from 40 words.
   All content for the exam revision week lives here. Prepared by Claude, 29 Nov 2026.
   Game links are relative to the platform root. */
(function (root) {
  'use strict';

  var WORDS = {
    3: [
      { w: 'invent', u: 1 }, { w: 'machine', u: 1 }, { w: 'problem', u: 1 }, { w: 'plan', u: 1 }, { w: 'mirror', u: 1 }, { w: 'tidy', u: 1 },
      { w: 'harvest', u: 2 }, { w: 'festival', u: 2 }, { w: 'feast', u: 2 }, { w: 'grow', u: 2 }, { w: 'pick', u: 2 }, { w: 'thankful', u: 2 },
      { w: 'market', u: 3 }, { w: 'money', u: 3 }, { w: 'coins', u: 3 }, { w: 'trade', u: 3 }, { w: 'barter', u: 3 }, { w: 'valuable', u: 3, gold: true },
      { w: 'museum', u: 4 }, { w: 'painting', u: 4 }, { w: 'stole', u: 4 }, { w: 'missing', u: 4 }, { w: 'found', u: 4 }, { w: 'mountain', u: 4, gold: true },
      { w: 'past', u: 5 }, { w: 'went', u: 5 }, { w: 'saw', u: 5 }, { w: 'memory', u: 5 }, { w: 'history', u: 5, gold: true }, { w: 'time capsule', u: 5, gold: true },
      { w: 'classmate', u: 'M' }, { w: 'nurse', u: 'M' }, { w: 'library', u: 'M' }, { w: 'birthday', u: 'M' }, { w: 'desk', u: 'M' },
      { w: 'board', u: 'M' }, { w: 'Maths', u: 'M' }, { w: 'Music', u: 'M' }, { w: 'summer', u: 'M' }, { w: 'winter', u: 'M' }
    ],
    4: [
      { w: 'brain', u: 1 }, { w: 'rabbit', u: 1 }, { w: 'fell', u: 1 }, { w: 'chased', u: 1 }, { w: 'sleepy', u: 1 }, { w: 'shelves', u: 1 },
      { w: 'swallow', u: 2 }, { w: 'paid', u: 2 }, { w: 'grew', u: 2 }, { w: 'survive', u: 2 }, { w: 'evergreen', u: 2 }, { w: 'hibernate', u: 2, gold: true },
      { w: 'ice', u: 3 }, { w: 'change', u: 3 }, { w: 'clean', u: 3 }, { w: 'protect', u: 3 }, { w: 'nature', u: 3 }, { w: 'electric', u: 3, gold: true },
      { w: 'team', u: 4 }, { w: 'coach', u: 4 }, { w: 'captain', u: 4 }, { w: 'score', u: 4 }, { w: 'court', u: 4 }, { w: 'basket', u: 4 },
      { w: 'sound', u: 5 }, { w: 'noise', u: 5 }, { w: 'loud', u: 5 }, { w: 'quiet', u: 5 }, { w: 'melody', u: 5 }, { w: 'rhythm', u: 5, gold: true },
      { w: 'window', u: 'M' }, { w: 'door', u: 'M' }, { w: 'please', u: 'M' }, { w: 'Turkey', u: 'M' }, { w: 'Turkish', u: 'M' },
      { w: 'Germany', u: 'M' }, { w: 'German', u: 'M' }, { w: 'Japan', u: 'M' }, { w: 'Japanese', u: 'M' }, { w: 'forty', u: 'M', gold: true }
    ]
  };

  var UNIT_NAMES = {
    3: { 1: 'Unit 1 · What Does It Do?', 2: 'Unit 2 · Thank You', 3: 'Unit 3 · How Much Is It?', 4: 'Unit 4 · What Happened?', 5: "Unit 5 · Let's Go Back", M: 'MEB · School Life + Classroom Life' },
    4: { 1: 'Unit 1 · I Love Reading', 2: 'Unit 2 · What Lives Here?', 3: 'Unit 3 · It Keeps Changing', 4: 'Unit 4 · We Can Do It', 5: 'Unit 5 · Make Some Noise', M: 'MEB · Classroom Rules + Nationality' }
  };

  var CHECK = {
    3: ['invent', 'problem', 'harvest', 'festival', 'market', 'coins', 'museum', 'stole', 'went', 'birthday'],
    4: ['brain', 'fell', 'survive', 'paid', 'ice', 'nature', 'coach', 'score', 'noise', 'Turkish']
  };

  var NIGHTS = {
    3: [
      { day: 'after Lesson 1', words: ['invent', 'machine', 'problem', 'mirror', 'tidy'], frame: 'It cleans the ______ .' },
      { day: 'after Lesson 2', words: ['harvest', 'festival', 'feast', 'grow', 'thankful'], frame: 'I am thankful for ______ .' },
      { day: 'after Lesson 3', words: ['market', 'money', 'coins', 'trade', 'barter'], frame: 'Paper money is easier to carry than ______ .' },
      { day: 'after Lesson 5', words: ['classmate', 'nurse', 'library', 'birthday', 'Maths'], frame: 'My birthday is in ______ .' }
    ],
    4: [
      { day: 'after Lesson 1', words: ['brain', 'rabbit', 'fell', 'chased', 'shelves'], frame: 'Alice fell because ______ .' },
      { day: 'after Lesson 2', words: ['swallow', 'paid', 'grew', 'survive', 'evergreen'], frame: 'Bears sleep in winter so they can ______ .' },
      { day: 'after Lesson 3', words: ['change', 'clean', 'protect', 'nature', 'ice'], frame: 'The ice was thin, so ______ .' },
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
     The teacher asked (29 Nov): about half of every lesson hands-on games in the classroom, half on the Smart Board.
     mode: 'hands' = pupils up and moving / building with their hands; 'board' = on the Smart Board.
     Step kinds: story, check, game, words, listen, sentences, scramble, reading, flags, numbers, report, exam, fix, speak, tips, chest, hands */
  var SCHEDULE = {
    'class-4b': [['mon', '09:45'], ['tue', '09:00'], ['tue', '09:45'], ['wed', '12:45'], ['wed', '13:30'], ['fri', '14:15'], ['fri', '15:20']],
    'class-4a': [['mon', '10:30'], ['mon', '11:15'], ['tue', '15:20'], ['wed', '14:15'], ['wed', '15:20'], ['thu', '16:05'], ['thu', '16:55']],
    'class-3a': [['mon', '13:30'], ['mon', '14:15'], ['tue', '10:30'], ['tue', '11:15'], ['thu', '09:45'], ['fri', '10:30'], ['fri', '11:15']],
    'class-3b': [['mon', '16:05'], ['wed', '10:30'], ['wed', '11:15'], ['thu', '10:30'], ['thu', '11:15'], ['fri', '09:00'], ['fri', '09:45']]
  };
  var STORY_FOR = ['mon', 'tue', 'wed', 'thu', 'thu', 'fri', 'fri'];
  var CLUE_FOR = ['H', 'E', 'R', '', 'O', '', ''];

  /* the hands-on games: same rules for both grades, the words change */
  var GAMES = {
    mime: { name: 'Mime & Write', icon: '🎭', need: 'Mini whiteboards (or paper) + markers', rules: [
      'Make 4 teams. One pupil comes to the front and gets a secret word from the teacher.',
      'The pupil acts the word. No talking!',
      'Every team writes the word on their whiteboard and holds it up when the teacher says "Show me!".',
      'Correct spelling = 1 point. Next actor from the next team.'] },
    lineup: { name: 'Sentence Line-up', icon: '🧍', need: 'Line-up word cards (🖨️ Printables → Line-up cards), one set per sentence', rules: [
      'Give each word card to one pupil. Mix them up!',
      'The pupils with cards stand in a line to make the sentence. The class helps: "Move! Stop!"',
      'When the line is right, the class reads it together.',
      'Everyone writes the full sentence: capital letter at the start, full stop at the end.'] },
    backwrite: { name: 'Back-writing', icon: '✍️', need: 'Paper and pencils', rules: [
      'Work in pairs. Pupil A turns around.',
      'The teacher shows a word to pupil B only. B writes it with a finger on A\'s back, slowly, one letter at a time.',
      'A writes the word on paper. Check together, then swap.'] },
    runtouch: { name: 'Tap Race', icon: '🎯', need: 'Nothing to print: the pictures are on the Smart Board (🎯 Tap race)', rules: [
      'Make 4 teams. Open the Tap race: the pictures are on the board.',
      'The board says a sentence two times.',
      'One pupil from each team runs and taps the right picture. First right tap = 1 point.',
      'Then everyone writes the missing word on their mini whiteboard.'] },
    tiles: { name: 'Whiteboard Spelling Race', icon: '🔤', need: 'Mini whiteboards and markers (or notebooks)', rules: [
      'Groups of 4 share one mini whiteboard.',
      'The teacher says a word two times.',
      'The group writes the word, shouts "Ready!" and holds it up on "Show me!".',
      'First correct group = 1 point. Then every pupil copies the word in their notebook.'] },
    hunt: { name: 'Classroom Hunt', icon: '🔎', need: 'Nothing to print: things in the classroom + notebooks', rules: [
      'Show the hunt list on the board (🔎 Hunt list).',
      'Pairs find each thing in the classroom (or look out of the window).',
      'Pairs write the word + one full sentence about it in their notebooks.',
      'Most correct sentences in 6 minutes wins.'] },
    potato: { name: 'Hot Potato Questions', icon: '🥔', need: 'A soft ball (or a rolled-up paper ball)', rules: [
      'Pupils pass the ball while the board says PASS!',
      'When the board says STOP!, the pupil with the ball answers the question.',
      'One word = 1 coin. A full sentence = 3 coins!',
      'The class says "Yes!" or helps to make it a full sentence.'] },
    snowball: { name: 'Snowball Fix', icon: '❄️', need: 'Paper', rules: [
      'Each pupil writes 1 word they got wrong in the Vault Test, spelled right, and 1 full sentence with it, on a piece of notebook paper.',
      'Crumple the paper into a snowball. On "Go!", throw it gently to the middle!',
      'Everyone picks up one snowball, reads it, and checks the spelling with a partner.',
      'Read the best sentences out loud.'] },
    flags: { name: 'Flags Walk', icon: '🌍', need: 'A small piece of notebook paper for each pupil (nothing to print)', rules: [
      'Show the flags on the board. Half the class writes a country, half writes a nationality, on a small piece of notebook paper.',
      'Walk and ask: "Where are you from?" Answer: "I\'m from Japan."',
      'Find your partner: "I\'m Japanese!" Sit down together.',
      'Pairs write their two sentences.'] },
    simon: { name: 'Simon Says (classroom words)', icon: '🙋', need: 'Nothing', rules: [
      'The teacher says "Simon says: open your book!" Everyone does it.',
      'Without "Simon says", don\'t move! If you move, you sit down.',
      'Winners lead the next round.',
      'Finish: the class writes 2 instructions on their whiteboards.'] },
    interview: { name: 'Agent Interview practice', icon: '🎤', need: 'Speaking pair cards (print from the button)', rules: [
      'Work in pairs. A asks a card question, B answers in a FULL sentence.',
      'A gives a thumbs up for a full sentence.',
      'Swap after 3 cards.'] }
  };
  function hands(id, min, extra) {
    var gm = GAMES[id], st = { k: 'hands', mode: 'hands', game: null, gid: id, icon: gm.icon, name: gm.name, min: min, rules: gm.rules, need: gm.need };
    for (var key in extra) if (Object.prototype.hasOwnProperty.call(extra, key)) st[key] = extra[key];
    return st;
  }

  var QUESTIONS = {
    3: ['What does it do?', 'What are you thankful for?', 'How much is the book?', 'Where was the Mona Lisa?', 'What did you see yesterday?', 'Where did you go yesterday?', "When's your birthday?", 'Where is the school nurse?', 'What is your favourite subject?', 'Is there a festival in your town?'],
    4: ['Why was Alice sleepy?', 'Why do bears sleep in winter?', 'What happened to the ice?', 'Are electric cars clean?', 'What is the captain doing?', 'Is a drum loud or quiet?', 'Where are you from?', 'May I go out?', 'What did the swallow give him?', 'What does a coach do?']
  };

  var L = {};

  function vault(g) {
    return { title: 'The Vault Test (practice exam)', kase: 'The Vault Test', unit: 'all', pages: 'Units 1–5 + MEB', steps: [
      { k: 'check', mode: 'board', icon: '📝', name: 'Word Check again', min: 5, words: 'CHECK', do: 'The same 10 words as in Lesson 1. Pupils compare with their first paper.', out: 'Each pupil sees their own progress.' },
      { k: 'game', mode: 'board', icon: '🔒', name: 'Vault Test on the board', min: 18, game: { label: 'Vault Test (Grade ' + g + ')', url: 'exam-week/vault.html?grade=' + g }, do: 'Pupils write 1-16 in their notebooks. The questions come one by one on the board (parts A-F, same layout as the exam); the board reads the listening two times.', out: 'Pupils know every question type before the exam.' },
      { k: 'tips', mode: 'hands', icon: '✅', name: 'Teacher for a minute (swap and mark)', min: 5, do: 'Open the answers at the end of the Vault Test. Pupils swap notebooks and mark with a red pen like a teacher. Each pupil circles their 3 most-missed words.', out: 'Each pupil knows their 3 weak items.' },
      hands('snowball', 7, { do: 'Each pupil writes one wrong word spelled right + one sentence, then the snowball fight!', out: 'Pupils fix their own mistakes and read sentences with a partner.' })
    ] };
  }
  function fixit(g) {
    return { title: 'Fix it + full sentences + speaking', kase: 'Win back the lost letters', unit: 'all', pages: 'Word bank', steps: [
      { k: 'game', mode: 'board', icon: '🌉', name: 'Build the Bridge 3D', min: 8, game: { label: 'Build the Bridge (Grade ' + g + ')', url: 'build-the-bridge/index.html?grade=' + g }, do: 'One-word answers break the bridge. Full sentences build it!', out: 'Pupils turn one-word answers into full sentences.' },
      hands('potato', 8, { questions: QUESTIONS[g], do: 'Pass the ball while the board says PASS. STOP: answer the question in a full sentence.', out: 'Pupils answer exam questions in full sentences.' }),
      { k: 'game', mode: 'board', icon: '✍️', name: 'Spelling Challenge on the Smart Board', min: 7, game: { label: 'Smart Board · Spelling challenge', url: 'smart-board/index.html' }, do: 'Tap "Spelling challenge". Two teams: one pupil from each team writes the word on the board with the pen. Use the words from the Vault Test.', out: 'Pupils spell their weak words in front of the class.' },
      hands('interview', 8, { game: { label: 'Speaking pair cards (print)', url: 'speaking-quiz/worksheet.html?grade=' + g }, do: 'Pairs ask and answer the speaking cards in full sentences.', out: 'Every pupil answers 5 questions in full sentences.' }),
      { k: 'report', mode: 'hands', icon: '📨', name: 'Exam tips + Night Mission 4', min: 4, clue: 'O', tips: true, do: "Read twice. Take the question's words. Capital letter and full stop. Lost a letter earlier? Win it back now, then win the letter O! Show Night Mission 4 on the board (🌙); pupils copy it into their notebooks.", out: 'Pupils remember 3 checks for the exam.' }
    ] };
  }
  function examDay(g) {
    return [
      { title: 'Final Mission · written + listening exam', kase: 'Final Mission', unit: 'all', pages: '—', steps: [
        { k: 'story', mode: 'board', icon: '⚓', name: "Captain's last words", min: 2, do: 'Play the message. Calm voices. Pencils ready.', out: 'Pupils start calm and ready.' },
        { k: 'exam', mode: 'paper', icon: '🏁', name: 'Exam', min: 33, do: 'Hand out the exam. Open 🎧 Exam listening: each sentence plays two times (the words are not shown on the board). Then start the 30-minute timer.', out: 'Final result per part.' }
      ] },
      { title: 'Agent Interview (speaking test) + Treasure Chest', kase: 'Agent Interview', unit: 'all', pages: '—', steps: [
        { k: 'speak', mode: 'board', icon: '🎤', name: 'Agent Interview', min: 28, game: { label: 'Speaking Quiz Studio (Grade ' + g + ')', url: 'speaking-quiz/index.html?grade=' + g }, do: 'One pupil at a time, about 1 minute. The class draws and labels their favourite unit with 3 sentences.', out: 'Speaking score 0-10 for every pupil.' },
        { k: 'chest', mode: 'board', icon: '💎', name: 'Say the secret word + open the chest', min: 7, do: "The class says the secret word. Play Inky's goodbye. Open the chest. Give XP to every agent.", out: 'A happy end to the week.' }
      ] }
    ];
  }

  L[3] = [
    { title: 'Exam Map + Units 1 and 2', kase: "Case 1 · The Inventor's Lab + the Harvest Festival", unit: 1, pages: 'GR2 pp. 8–39', steps: [
      { k: 'story', mode: 'board', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of the exam. The rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission and why full sentences matter.' },
      { k: 'check', mode: 'board', icon: '📝', name: 'Word Check (no marks)', min: 5, words: 'CHECK', do: 'Pupils write 1-10 on paper. Tap "Say next": each word is said twice. Collect the papers for the Vault Test.', out: 'A starting score for every pupil.' },
      hands('mime', 8, { words: ['invent', 'machine', 'problem', 'mirror', 'tidy', 'harvest', 'feast', 'grow', 'pick'], do: 'A pupil acts a Unit 1-2 word, teams write it. Use 🏆 Team scores.', out: 'Pupils spell Unit 1-2 words from a mime.' }),
      { k: 'game', mode: 'board', icon: '🎲', name: 'Bamboozle Unit 1', min: 7, game: { label: 'Bamboozle Unit 1', url: 'bamboozle/index.html?grade=3&unit=1' }, alt: { label: 'Unit 2 Arcade', url: 'unit2-arcade/index.html?grade=3' }, do: 'Teams pick cards. Everyone writes the answer before you reveal it.', out: 'Pupils answer Unit 1 questions in writing.' },
      hands('lineup', 7, { items: ['I am thankful for my family.', 'It cleans the window.', 'There is a big festival.'], do: 'Pupils with word cards line up to make the sentence, then everyone writes it.', out: 'Pupils build and write 3 full sentences.' }),
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 1', min: 5, report: ['invent', 'harvest', 'festival'], frame: 'I am thankful for ______ .', clue: 'H', do: 'Pupils write 3 words + 1 sentence in their notebooks. Check 5 notebooks: 4 all correct = the letter H! Show Night Mission 1 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's 5 words." }
    ] },
    { title: 'Units 3 and 4', kase: 'Case 2 · The Old Market + the Museum Robbery', unit: 3, pages: 'GR2 pp. 40–71', steps: [
      hands('backwrite', 5, { words: ['mirror', 'tidy', 'festival', 'feast', 'grow'], do: 'Check the Night Mission seals, then pairs back-write Unit 1-2 words.', out: 'Pupils recall Units 1-2 words a day later.' }),
      { k: 'game', mode: 'board', icon: '🛒', name: 'Shop Counter', min: 8, game: { label: 'Shop Counter', url: 'unit3-shop/index.html' }, alt: { label: 'Unit 3 Arcade (Grade 3)', url: 'unit2-arcade/index.html?grade=3&unit=3' }, do: "How much is it? It's five dollars. Here you are.", out: 'Pupils buy and sell in a 3-line dialogue.' },
      hands('runtouch', 7, { items: [
        { s: 'We buy fruit at the market.', gap: 'market' },
        { s: 'Coins are heavy.', gap: 'coins' },
        { s: 'The Mona Lisa was in the museum.', gap: 'museum' },
        { s: 'A man stole the painting.', gap: 'painting' },
        { s: 'The mountain was very angry.', gap: 'mountain' }
      ], do: 'Open the Tap race. Play a sentence, one pupil per team taps the right picture on the board, then everyone writes the word.', out: 'Pupils hear Unit 3-4 words in sentences and spell them (exam part A).' }),
      { k: 'scramble', mode: 'board', icon: '🧩', name: 'Word Order at the board', min: 7, items: ['Paper money is easier to carry than coins.', 'People bartered for food.', 'A man stole the painting.', 'The mountain is bigger than the house.'], do: 'One pupil from each team taps the words in order on the board. The class says it, then writes it.', out: 'Pupils write full sentences with easier than, a comparative and the past.' },
      hands('tiles', 5, { words: ['museum', 'stole', 'found', 'market', 'money', 'trade'], do: 'Say a word two times, groups write it on their mini whiteboard and hold it up.', out: 'Pupils spell Unit 3-4 words.' }),
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 2', min: 3, report: ['coins', 'museum', 'stole'], frame: 'Paper money is easier to carry than ______ .', clue: 'E', do: 'Notebooks: 3 words + 1 sentence. Check 5 notebooks: 4 all correct = the letter E! Show Night Mission 2 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's words." }
    ] },
    { title: 'Unit 5 + MEB book', kase: 'Case 3 · The Time Capsule + Inky at School', unit: 5, pages: 'GR2 pp. 72–87 + MEB Themes 1–2 (pp. __)', steps: [
      { k: 'game', mode: 'board', icon: '🚂', name: 'Time Train 3D', min: 8, game: { label: 'Time Train 3D', url: 'games/past/index.html' }, alt: { label: 'Time Capsule Mission', url: 'review-g3-time-capsule/index.html' }, do: 'Check the Night Mission seals first. went, saw, was, ran · didn\'t · Did ...? Answers in full sentences.', out: 'Pupils use past forms in questions and answers.' },
      hands('simon', 6, { do: 'Simon says with classroom instructions, then "Where is the nurse? She is in the office."', out: 'Pupils follow and give classroom instructions (MEB).' }),
      { k: 'words', mode: 'board', icon: '🔐', name: "Inky's Letters · Unit 5 + MEB", min: 6, words: ['past', 'went', 'saw', 'memory', 'time capsule', 'nurse', 'library', 'birthday', 'Maths', 'winter'], tip: 'Sound blend: -nt (went). Pupils come and say the missing letters.', do: 'Words with missing letters. Teams take turns to fill a word.', out: 'Pupils spell Unit 5 and MEB words.' },
      hands('hunt', 8, { words: ['desk', 'board', 'classmate', 'Maths', 'Music', 'winter'], do: 'Pairs find each thing in the room (a Maths book, something for Music, look out of the window for winter) and write the word + a sentence in their notebooks ("I saw a desk.", "My classmate is …").', out: 'Pupils write words and full sentences.' }),
      { k: 'listen', mode: 'board', icon: '👂', name: 'Listening Post', min: 4, items: [
        { s: 'Yesterday I went to the museum.', gap: 'went' },
        { s: 'The school nurse is in the office.', gap: 'nurse' },
        { s: 'My birthday is in winter.', gap: 'winter' },
        { s: 'We pick apples at the harvest festival.', gap: 'harvest' }
      ], do: 'Play each sentence twice. Pupils write the missing word.', out: 'Pupils practise exam part A2.' },
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 3', min: 3, report: ['went', 'nurse', 'birthday'], frame: 'My birthday is in ______ .', clue: 'R', do: 'Notebooks: 3 words + 1 sentence. Check 5 notebooks: 4 all correct = the letter R! Show Night Mission 3 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's words." }
    ] },
    vault(3),
    fixit(3)
  ].concat(examDay(3));

  L[4] = [
    { title: 'Exam Map + Units 1 and 2', kase: 'Case 1 · Down the Rabbit Hole + the Secret Burrow', unit: 1, pages: 'GR3 pp. 8–39', steps: [
      { k: 'story', mode: 'board', icon: '⚓', name: 'Ship Message + Exam Map', min: 3, do: "Play Captain Coral's message, then show the 6 parts of the exam. The rule: one word = 1 point, a full sentence = 3 points.", out: 'Pupils know the mission and why full sentences matter.' },
      { k: 'check', mode: 'board', icon: '📝', name: 'Word Check (no marks)', min: 5, words: 'CHECK', do: 'Pupils write 1-10. Tap "Say next": each word is said twice. Collect the papers for the Vault Test.', out: 'A starting score for every pupil.' },
      hands('mime', 8, { words: ['rabbit', 'fell', 'chased', 'sleepy', 'brain', 'swallow', 'paid', 'grew', 'hibernate'], do: 'A pupil acts a Unit 1-2 word, teams write it. Use 🏆 Team scores.', out: 'Pupils spell Unit 1-2 words from a mime.' }),
      { k: 'game', mode: 'board', icon: '🎲', name: 'Bamboozle Unit 1', min: 7, game: { label: 'Bamboozle Unit 1', url: 'bamboozle/index.html?grade=4&unit=1' }, alt: { label: 'Unit 2 Arcade', url: 'unit2-arcade/index.html?grade=4' }, do: 'Who / Where / Why questions. Everyone writes the answer before you reveal it.', out: 'Pupils answer Unit 1 questions in writing.' },
      hands('lineup', 7, { items: ['Alice was sleepy because the day was hot.', 'Bears sleep in winter so they can survive.', 'The swallow paid him with a seed.'], do: 'Pupils with word cards line up to make the sentence, then everyone writes it.', out: 'Pupils build and write 3 full sentences.' }),
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 1', min: 5, report: ['brain', 'fell', 'survive'], frame: 'Alice fell because ______ .', clue: 'H', do: 'Notebooks: 3 words + 1 sentence. Check 5 notebooks: 4 all correct = the letter H! Show Night Mission 1 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's 5 words." }
    ] },
    { title: 'Units 3 and 4', kase: 'Case 2 · The Melting Ice + the Big Match', unit: 3, pages: 'GR3 pp. 40–71', steps: [
      hands('backwrite', 5, { words: ['fell', 'chased', 'paid', 'grew', 'survive'], do: 'Check the Night Mission seals, then pairs back-write Unit 1-2 words.', out: 'Pupils recall Units 1-2 words a day later.' }),
      { k: 'game', mode: 'board', icon: '🕹️', name: 'Unit 3 Arcade (Letters)', min: 8, game: { label: 'Unit 3 Arcade (Grade 4)', url: 'unit2-arcade/index.html?grade=4&unit=3' }, alt: { label: 'Bamboozle Unit 3', url: 'bamboozle/index.html?grade=4&unit=3' }, do: 'Letters mode. Pupils come to the board in turns. (4A: play 3 minutes longer.)', out: 'Pupils spell Unit 3 words.' },
      hands('runtouch', 7, { items: [
        { s: 'The ice was thin, so it cracked.', gap: 'ice' },
        { s: 'Electric cars are clean.', gap: 'clean' },
        { s: 'We must protect nature.', gap: 'nature' },
        { s: 'The coach is happy.', gap: 'coach' },
        { s: 'She can score a basket.', gap: 'score' }
      ], do: 'Open the Tap race. Play a sentence, one pupil per team taps the right picture on the board, then everyone writes the word.', out: 'Pupils hear Unit 3-4 words in sentences and spell them (exam part A).' }),
      { k: 'scramble', mode: 'board', icon: '🧩', name: 'Word Order at the board', min: 7, items: ['The ice was thin, so it cracked.', 'In the Arctic there is ice, but here there is grass.', 'The captain is shooting the ball.', 'We always practise on Monday.'], do: 'One pupil from each team taps the words in order on the board. The class says it, then writes it.', out: 'Pupils write sentences with so, but, the past and the present continuous.' },
      hands('tiles', 5, { words: ['ice', 'change', 'protect', 'team', 'court', 'basket'], do: 'Say a word two times, groups write it on their mini whiteboard and hold it up.', out: 'Pupils spell Unit 3-4 words.' }),
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 2', min: 3, report: ['ice', 'nature', 'coach'], frame: 'The ice was thin, so ______ .', clue: 'E', do: 'Notebooks: 3 words + 1 sentence. Check 5 notebooks: 4 all correct = the letter E! Show Night Mission 2 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's words." }
    ] },
    { title: 'Unit 5 + MEB book', kase: 'Case 3 · The Sound Studio + Inky Around the World', unit: 5, pages: 'GR3 pp. 72–87 + MEB Units 1–2 (pp. __)', steps: [
      { k: 'game', mode: 'board', icon: '🦊', name: 'Sound Detectives', min: 8, game: { label: 'Sound Detectives', url: 'review-g4-sound-detectives/index.html' }, alt: { label: 'Foley Studio', url: 'foley-studio/index.html' }, do: 'Check the Night Mission seals first. "It sounds like rain." Answers in full sentences.', out: 'Pupils say what made a sound in a full sentence.' },
      hands('flags', 6, { do: 'Country and nationality cards: find your partner with "Where are you from?"', out: 'Pupils match countries and nationalities in full sentences (MEB).' }),
      { k: 'words', mode: 'board', icon: '🔐', name: "Inky's Letters · Unit 5 + MEB", min: 6, words: ['sound', 'noise', 'loud', 'quiet', 'rhythm', 'window', 'Turkish', 'German', 'Japanese', 'forty'], tip: 'Tricky: ou in sound and loud, oi in noise, the hidden h in rhythm.', do: 'Words with missing letters. Teams take turns to fill a word.', out: 'Pupils spell Unit 5 and MEB words.' },
      hands('hunt', 8, { words: ['window', 'door', 'loud', 'quiet', 'sound', 'noise', 'rhythm', 'melody'], do: 'Pairs find the window and the door, something loud, something quiet, something that makes a sound or a noise; clap a rhythm and hum a melody. They write the word + a sentence in their notebooks ("Open the window, please.", "A bell is loud.").', out: 'Pupils write words and full sentences.' }),
      { k: 'listen', mode: 'board', icon: '👂', name: 'Listening Post', min: 4, items: [
        { s: 'A drum is very loud.', gap: 'loud' },
        { s: "I'm from Japan. I'm Japanese.", gap: 'Japanese' },
        { s: 'Open the window, please.', gap: 'window' },
        { s: 'The swallow paid him with a seed.', gap: 'paid' }
      ], do: 'Play each sentence twice. Pupils write the missing word.', out: 'Pupils practise exam part A2.' },
      { k: 'report', mode: 'hands', icon: '📨', name: 'Agent Report + Night Mission 3', min: 3, report: ['Turkey', 'window', 'quiet'], frame: "I'm from ______ . I'm ______ .", clue: 'R', do: 'Notebooks: 3 words + 1 sentence. Check 5 notebooks: 4 all correct = the letter R! Show Night Mission 3 on the board (🌙); pupils copy it into their notebooks.', out: "Pupils know tonight's words." }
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

  /* the written exam's listening part (Part A), read two times each from the board; the sentences are never shown on screen */
  var EXAM_LISTEN = {"3": ["This machine can clean the window.", "Mum buys bread at the market.", "Oh no! The painting is missing!", "The nurse helps the children.", "It is cold and snowy in winter.", "I have got five coins in my bag.", "There is a big festival in our town.", "Last summer we went to the sea.", "We are thankful for the food.", "Sam's favourite subject is Maths."], "4": ["Look! A white rabbit!", "There is ice on the lake.", "Please be quiet in the library.", "Close the door, please.", "Our team is the best!", "Some birds can survive in winter.", "The dog chased the rabbit.", "I'm from Germany. I'm German.", "Electric cars are clean.", "The tree grew very tall."]};

  root.SHIP_WEEK = { EXAM_LISTEN: EXAM_LISTEN, WORDS: WORDS, UNIT_NAMES: UNIT_NAMES, CHECK: CHECK, NIGHTS: NIGHTS, EXAM_MAP: EXAM_MAP, STORY: STORY, CLUES: CLUES, SECRET: SECRET, LESSONS: L, GAMES: GAMES, QUESTIONS: QUESTIONS, SCHEDULE: SCHEDULE, STORY_FOR: STORY_FOR, CLUE_FOR: CLUE_FOR, FLAGS: FLAGS, CLASSES: CLASSES, DAYS: DAYS };
})(window);
