/* Season 2 Make-Up Mission 1 Data — Picture-to-Word & Missing-Letter Exam Rescue (Grades 3 & 4)
   Targets December Written Exam Parts A2 (heard words), B1 (picture -> word, 30% in 3A),
   B2 (missing vowels, 37-60%), and D2 (Question Words, 46-49%). 100% English, zero public blame. */
window.MAKEUP1_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · Picture & Letter Rescue',
      bookBadge: 'Book pp. 72–77 & Units 1–5 Words',
      bgImg: '../season2-lesson1-rescue/art/bg_egypt.jpg',
      videoSrc: '../season2/video/mystery-intro.mp4',
      videoPoster: '../season2/video/mystery-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Question Words Song (1-min Warm-Up)',
      setId: 's2-g3-makeup1',
      storyClip: 'story_g3',
      storyIntro: 'A desert sandstorm hid the vowels inside 6 important treasures in Cairo Market! Let’s rescue every picture and letter together!',
      storyBeats: [
        {
          title: '1. The Shiny Mirror at the Market',
          text: 'At the busy Cairo MARKET, Jannah paid with shiny COINS and looked into a golden MIRROR!',
          tpr: 'TPR: Hold up a pretend hand mirror, smile big, and count 3 shiny coins!'
        },
        {
          title: '2. Solving the Harvest Problem',
          text: 'A friendly CLASSMATE had a PROBLEM carrying apples from the autumn HARVEST, so the team helped!',
          tpr: 'TPR: Tap your chin ("Hmm, a problem!"), then carry a big basket of apples together!'
        },
        {
          title: '3. Saving a Special Memory',
          text: 'They placed a photo inside a TIME CAPSULE to keep their happy MEMORY safe for the future!',
          tpr: 'TPR: Snap a pretend photo ("Click!") and lock it safely inside a treasure capsule!'
        }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who helped carry the harvest basket?', answer: 'A person (my classmate)', clip: 'qw_g3_1', options: ['A person (my classmate)', 'A place (the market)', 'A time (last summer)', 'A past action'] },
        { q: 'WHERE?', clue: 'Where did Mum buy fresh apples?', answer: 'A place (at the market)', clip: 'qw_g3_2', options: ['A thing (a mirror)', 'A place (at the market)', 'A person (Lucy)', 'A number'] },
        { q: 'WHAT?', clue: 'What did you see in the mirror?', answer: 'A thing / face', clip: 'qw_g3_3', options: ['A time (in summer)', 'A place (Cairo)', 'A thing / face', 'A past action'] },
        { q: 'WHEN?', clue: 'When is Lucy’s birthday?', answer: 'A time (in summer)', clip: 'qw_g3_4', options: ['A place (museum)', 'A time (in summer)', 'A person (classmate)', 'A thing (coins)'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened to the missing letters?', answer: 'A past action', clip: 'qw_g3_5', options: ['A past action', 'A school subject', 'A person', 'A colour'] }
      ],
      words: [
        {
          word: 'MIRROR',
          masked: 'M _ R R _ R',
          missingIdx: [1, 4],
          distractors: ['A', 'E', 'U'],
          img: '../exam-week/media/words/mirror.webp',
          hint: 'You look in a _______ to see your own face.',
          examTag: 'Exam B1 Picture #2',
          clip: 'w_g3_mirror'
        },
        {
          word: 'PROBLEM',
          masked: 'P R _ B L _ M',
          missingIdx: [2, 5],
          distractors: ['A', 'I', 'U'],
          img: '../exam-week/media/words/problem.webp',
          hint: 'Clever young inventors work together to solve a _______.',
          examTag: 'Exam B2 #6 (pr _ bl _ m)',
          clip: 'w_g3_problem'
        },
        {
          word: 'HARVEST',
          masked: 'H _ R V _ S T',
          missingIdx: [1, 4],
          distractors: ['O', 'I', 'U'],
          img: '../exam-week/media/words/harvest.webp',
          hint: 'Farmers pick ripe fruit and grain at the autumn _______.',
          examTag: 'Exam B2 #7 (h _ rv _ st)',
          clip: 'w_g3_harvest'
        },
        {
          word: 'CLASSMATE',
          masked: 'C L _ S S M _ T E',
          missingIdx: [2, 6],
          distractors: ['E', 'O', 'I'],
          img: '../exam-week/media/words/classmate.webp',
          hint: 'A friend who learns in the same classroom with you is your _______.',
          examTag: 'Exam B2 #9 (cl _ ssm _ te)',
          clip: 'w_g3_classmate'
        },
        {
          word: 'MEMORY',
          masked: 'M _ M _ R Y',
          missingIdx: [1, 3],
          distractors: ['A', 'U', 'I'],
          img: '../exam-week/media/words/memory.webp',
          hint: 'A photo or souvenir helps us keep a happy _______ from the past.',
          examTag: 'Exam B2 #10 (m _ m _ ry)',
          clip: 'w_g3_memory'
        },
        {
          word: 'COINS',
          masked: 'C _ _ N S',
          missingIdx: [1, 2],
          distractors: ['A', 'E', 'U'],
          img: '../exam-week/media/words/coins.webp',
          hint: 'At the market, Lucy paid for apples with shiny round _______.',
          examTag: 'Exam A2 & Reading',
          clip: 'w_g3_coins'
        }
      ],
      handsOn: [
        {
          modeLabel: 'Back-Writing Pair Round + Mini-Whiteboard',
          scrambled: ['at the market.', 'apples', 'buys', 'Mum'],
          answer: 'Mum buys apples at the market.',
          tpr: 'Trace the word MARKET on your partner’s back, then write the full sentence on your mini-whiteboard!'
        },
        {
          modeLabel: 'Whiteboard Missing-Vowel Race',
          scrambled: ['solved', 'a big', 'My classmate', 'problem.'],
          answer: 'My classmate solved a big problem.',
          tpr: 'Give your classmate a thumbs-up and shout "Problem solved!"'
        },
        {
          modeLabel: 'Time-Capsule Memory Builder',
          scrambled: ['a special', 'saves', 'My time capsule', 'memory.'],
          answer: 'My time capsule saves a special memory.',
          tpr: 'Pretend to dig a hole, place your time capsule inside, and pat the sand!'
        }
      ],
      speaking: [
        { text: 'At the market, I paid for apples with shiny coins.', clip: 'sp_g3_1' },
        { text: 'My kind classmate helped me solve a tricky problem.', clip: 'sp_g3_2' },
        { text: 'We put a mirror and a photo in our time capsule for a happy memory!', clip: 'sp_g3_3' }
      ],
      exit: {
        starter: 'At the market, I saw a _______. My classmate and I _______!',
        wordBank: ['mirror', 'coins', 'harvest', 'problem', 'memory', 'time capsule', 'paid with coins', 'helped'],
        bonus: 'Bonus 2nd Sentence (for fast finishers): Write 1 sentence using PROBLEM, HARVEST, or MEMORY with a capital letter and full stop.',
        lanternFloorNote: 'Play Lantern Floor tonight and spell 4 rescued words: mirror, problem, harvest, classmate!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Studio · Picture & Letter Rescue',
      bookBadge: 'Book pp. 72–77 & Units 1–5 Words',
      bgImg: '../season2-lesson1-rescue/art/bg_wonderland.jpg',
      videoSrc: '../season2/video/launch-intro.mp4',
      videoPoster: '../season2/video/launch-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Question Words Song (1-min Warm-Up)',
      setId: 's2-g4-makeup1',
      storyClip: 'story_g4',
      storyIntro: 'Inky blew the tricky vowels out of 6 Wonderland Studio words! Let’s spot every picture and snap the missing letters back in place!',
      storyBeats: [
        {
          title: '1. Quiet Library Shelves & Sleepy Alice',
          text: 'In the quiet library, tall books stood on wooden SHELVES while SLEEPY Alice dreamed of Wonderland!',
          tpr: 'TPR: Reach high to place a book on a shelf, then rest your cheek on your hands ("Sleepy!").'
        },
        {
          title: '2. Flying Swallow & Clean Electric Car',
          text: 'Outside, a swift SWALLOW flew south to SURVIVE the winter while a clean ELECTRIC car rolled silently past!',
          tpr: 'TPR: Swoop your arms like a fast swallow, then steer a silent electric car!'
        },
        {
          title: '3. Drum Noise & Music Rhythm',
          text: 'In the studio, our friend from GERMANY clapped a steady RHYTHM and turned loud NOISE into music!',
          tpr: 'TPR: Clap a 4-beat rhythm (clap-clap, tap-tap!) and wave a conductor’s baton!'
        }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who clapped a steady rhythm in the band?', answer: 'A person (our friend / Kenji)', clip: 'qw_g4_1', options: ['A person (our friend / Kenji)', 'A place (Germany)', 'A time (in winter)', 'A past action'] },
        { q: 'WHERE?', clue: 'Where are you from? ("I’m from Germany. I’m German.")', answer: 'A country / place', clip: 'qw_g4_2', options: ['A past action', 'A country / place', 'A musical drum', 'A time'] },
        { q: 'WHAT?', clue: 'What sits neatly on the library shelves?', answer: 'Things (books)', clip: 'qw_g4_3', options: ['A time (Saturday)', 'A person (coach)', 'Things (books)', 'A place'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened when winter came?', answer: 'A past action (the swallow flew south)', clip: 'qw_g4_4', options: ['A past action (the swallow flew south)', 'A country name', 'A person’s age', 'A library shelf'] },
        { q: 'WHEN?', clue: 'When do birds fly south to survive?', answer: 'A time (before winter)', clip: 'qw_g4_5', options: ['A place (studio)', 'A time (before winter)', 'A thing (electric car)', 'A person'] }
      ],
      words: [
        {
          word: 'SHELVES',
          masked: 'S H _ L V _ S',
          missingIdx: [2, 5],
          distractors: ['A', 'I', 'O'],
          img: '../exam-week/media/words/shelves.webp',
          hint: 'In the library, the books sit neatly on the wooden _______.',
          examTag: 'Exam B1 Picture #1',
          clip: 'w_g4_shelves'
        },
        {
          word: 'SWALLOW',
          masked: 'S W _ L L _ W',
          missingIdx: [2, 5],
          distractors: ['E', 'I', 'U'],
          img: '../exam-week/media/words/swallow.webp',
          hint: 'A _______ is a graceful bird that flies to warm lands in winter.',
          examTag: 'Exam B1 Picture #3',
          clip: 'w_g4_swallow'
        },
        {
          word: 'ELECTRIC',
          masked: '_ L _ C T R _ C',
          missingIdx: [0, 2, 6],
          distractors: ['A', 'O', 'U'],
          img: '../speak-review/art/describe/g4-u3-electric-car.webp',
          hint: 'An _______ car runs on a battery and keeps the air clean!',
          examTag: 'Exam A2 #9 & B1 #5',
          clip: 'w_g4_electric'
        },
        {
          word: 'SURVIVE',
          masked: 'S _ R V _ V E',
          missingIdx: [1, 4],
          distractors: ['A', 'O', 'E'],
          img: '../exam-week/media/words/survive.webp',
          hint: 'Some birds fly south and bears hibernate so they can _______ in winter.',
          examTag: 'Exam A2 #6',
          clip: 'w_g4_survive'
        },
        {
          word: 'SLEEPY',
          masked: 'S L _ _ P Y',
          missingIdx: [2, 3],
          distractors: ['A', 'I', 'O'],
          img: '../exam-week/media/words/sleepy.webp',
          hint: 'Yesterday Alice read under a tree and felt very _______.',
          examTag: 'Exam B2 #6 (sl _ _ py)',
          clip: 'w_g4_sleepy'
        },
        {
          word: 'RHYTHM',
          masked: 'R H _ T H M',
          missingIdx: [2],
          distractors: ['I', 'E', 'A', 'O'],
          img: '../exam-week/media/words/rhythm.webp',
          hint: 'Tricky Y-vowel! Clap your hands to the drum’s steady _______.',
          examTag: 'Exam B2 #9 (rh _ thm)',
          clip: 'w_g4_rhythm'
        }
      ],
      handsOn: [
        {
          modeLabel: 'Back-Writing Pair Round + Mini-Whiteboard',
          scrambled: ['are', 'clean', 'Electric cars', 'and quiet.'],
          answer: 'Electric cars are clean and quiet.',
          tpr: 'Trace ELECTRIC or RHYTHM on your partner’s back, then write the sentence on your mini-whiteboard!'
        },
        {
          modeLabel: 'Winter Survival Sentence Builder',
          scrambled: ['fly south', 'Swallows', 'in winter.', 'to survive'],
          answer: 'Swallows fly south to survive in winter.',
          tpr: 'Spread your wings wide like a swallow gliding across the sky!'
        },
        {
          modeLabel: 'Countries & Nationalities Quick Check',
          scrambled: ['Germany.', 'from', 'I’m', 'German!', 'I’m'],
          answer: 'I’m from Germany. I’m German!',
          tpr: 'Point to the map, salute proudly, and say both sentences aloud!'
        }
      ],
      speaking: [
        { text: 'In the quiet library, the books sit on tall wooden shelves.', clip: 'sp_g4_1' },
        { text: 'Swallows fly south to survive in winter, and electric cars are clean!', clip: 'sp_g4_2' },
        { text: 'I’m from Türkiye, I’m Turkish — let’s clap to the drum rhythm!', clip: 'sp_g4_3' }
      ],
      exit: {
        starter: 'In winter, swallows _______ to survive. Electric cars are _______!',
        wordBank: ['fly south', 'survive', 'clean', 'quiet', 'shelves', 'sleepy', 'rhythm', 'Germany / German'],
        bonus: 'Bonus 2nd Sentence (for 4B & fast finishers): Write 1 sentence with RHYTHM, SHELVES, or "It was cold, so _______."',
        lanternFloorNote: 'Play Lantern Floor tonight and spell 4 rescued words: shelves, swallow, electric, rhythm!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Open season2-makeup1-words/index.html on the smartboard (1920×1080) and pick G3 Egypt or G4 Wonderland.',
      'Have mini-whiteboards + markers (or notebooks) ready on desks for Blocks 3, 5 & 7.',
      'Optional Print: printable-exit-slip.html (4 slips per A4 page, includes Missing-Letter mini-box + Exit Sentence).',
      'Zero Public Blame: Never show exam marks on screen — frame today as "Rescuing the Desert / Wonderland Puzzle Letters!"'
    ],
    scripts: {
      qw: 'Teacher Says: "Hands on heads! Look at the Question Word. Does WHERE ask for a person or a place? Team captains, tap!"',
      video: 'Teacher Says: "Eyes on the Lantern screen! Watch our story intro, then stand up together for 3 TPR moves with today’s rescued words!"',
      spell: 'Teacher Says: "Look closely at the colour 3D picture! First listen and say the word twice aloud, then tap the golden missing letters in order! Switch to Full Word Tiles for a bonus round!"',
      game3d: 'Teacher Says: "3D Arena Time! Solve the picture & spelling question as a team, then bowl a strike or fire the cannon!"',
      handson: 'Teacher Says: "Turn to your partner for 30 seconds of Back-Writing — trace one secret word on their back! Now markers up: unscramble the sentence in 60 seconds!"',
      speak: 'Teacher Says: "3-Sentence Karaoke Showdown! Tap a line to hear the model voice, then read all 3 aloud as a team so your Team Monster cheers and charges our Shared Lantern!"',
      exit: 'Teacher Says: "Quiet 5-minute Exit Sentence! Use the board starter and Word Bank. Tick Capital Letter, Finger Spaces, and Full Stop — then earn +10 Writing XP!"'
    },
    profiles: [
      'Oral-strong, paper-blocked: Let them tap the Missing Vowels first and say their Exit Sentence aloud before writing 1 short clause.',
      'New / developing baseline pupils: Keep Missing Vowels mode & Word Bank ON, and pair with a supportive desk buddy during Back-Writing.',
      'Strong finishers (4B & top 3A/4A): Toggle Block 3 to "Full Word Tiles" (no given letters!) and challenge them with the Gold Bonus 2nd Sentence.'
    ]
  }
};
