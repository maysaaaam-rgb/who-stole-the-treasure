/* Season 2 Make-Up Mission 1 Data — Speaking-First Picture & Missing-Letter Rescue (Grades 3 & 4)
   Targets December Written Exam Parts A2 (heard words), B1 (picture -> word), B2 (missing vowels),
   and D2 (Question Words), with a rich 35-minute Speaking-First flow. 100% English, zero pupil names. */
window.MAKEUP1_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', lip: '#c93272', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', lip: '#256bd1', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', lip: '#c98000', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', lip: '#198d60', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  rewardReminder: '🌟 Earn +10 Speaking & Writing XP toward our Weekly Class Reward (Terrace / Speaking Room / Movie Day)!',
  rewardShort: '🌟 +10 XP → Weekly Class Reward (Terrace / Speaking Room / Movie Day)',

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · Picture & Speaking Rescue',
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Ancient Egypt',
      objectives: [
        'I can spell & say 8 Egypt words in full sentences.',
        'I can answer WHO, WHERE, WHAT & WHEN questions aloud!'
      ],
      videoClip: '../magic-book/extras/g3_vid_hook.mp4',
      videoTitle: 'Ancient Egypt · Lantern Island Story Clip',
      bgImg: '../season2-lesson1-rescue/art/bg_egypt.jpg',
      setId: 's2-g3-makeup1',
      storyClip: 'story_g3',
      storyIntro: 'A desert wind blew the letters off 8 Cairo Market treasures! Let’s say each word loud and proud to rescue them!',
      warmupChant: 'We are word heroes! We look, we say, we spell, we shine!',
      storyBeats: [
        {
          title: '1. Shiny Mirror & Coins at the Market',
          text: 'At the busy Cairo MARKET, a shopper paid with shiny COINS and smiled into a golden MIRROR!',
          chant: 'At the market, I see a mirror and shiny coins!',
          tpr: 'Act It Out: Hold up a pretend mirror, smile big, and count 3 shiny coins!',
          img: '../exam-week/media/words/market.webp',
          clip: 'w_g3_mirror'
        },
        {
          title: '2. Solving the Harvest Problem',
          text: 'A kind CLASSMATE had a big PROBLEM carrying apples from the autumn HARVEST, so we helped together!',
          chant: 'My classmate and I solved the harvest problem!',
          tpr: 'Act It Out: Tap your chin ("Hmm, a problem!"), then lift a big apple basket together!',
          img: '../exam-week/media/words/harvest.webp',
          clip: 'w_g3_harvest'
        },
        {
          title: '3. Saving a Happy Memory',
          text: 'We placed a photo inside a TIME CAPSULE to keep our happy MEMORY safe for the future!',
          chant: 'My time capsule saves a happy memory!',
          tpr: 'Act It Out: Snap a pretend photo ("Click!") and lock it inside a treasure box!',
          img: '../exam-week/media/words/time-capsule.webp',
          clip: 'w_g3_memory'
        }
      ],
      qwItems: [
        {
          q: 'WHO?',
          clue: 'Who helped carry the harvest basket?',
          answer: 'A person (my classmate)',
          speakModel: 'WHO asks for a person! My classmate helped carry the basket!',
          clip: 'qw_g3_1',
          options: ['A person (my classmate)', 'A place (the market)', 'A time (last summer)', 'A past action']
        },
        {
          q: 'WHERE?',
          clue: 'Where did Mum buy fresh apples?',
          answer: 'A place (at the market)',
          speakModel: 'WHERE asks for a place! Mum bought apples at the market!',
          clip: 'qw_g3_2',
          options: ['A thing (a mirror)', 'A place (at the market)', 'A person (a friend)', 'A number']
        },
        {
          q: 'WHAT?',
          clue: 'What did you see in the mirror?',
          answer: 'A thing / face',
          speakModel: 'WHAT asks for a thing! I saw my smiling face in the mirror!',
          clip: 'qw_g3_3',
          options: ['A time (in summer)', 'A place (Cairo)', 'A thing / face', 'A past action']
        },
        {
          q: 'WHEN?',
          clue: 'When is the autumn harvest?',
          answer: 'A time (in autumn)',
          speakModel: 'WHEN asks for a time! The harvest is in autumn!',
          clip: 'qw_g3_4',
          options: ['A place (museum)', 'A time (in autumn)', 'A person (classmate)', 'A thing (coins)']
        },
        {
          q: 'WHAT HAPPENED?',
          clue: 'What happened to the missing letters?',
          answer: 'A past action',
          speakModel: 'WHAT HAPPENED asks for a past action! The wind blew the letters away!',
          clip: 'qw_g3_5',
          options: ['A past action', 'A school subject', 'A person', 'A colour']
        }
      ],
      words: [
        {
          word: 'MIRROR',
          missingIdx: [1, 4],
          distractors: ['A', 'E', 'U'],
          img: '../exam-week/media/words/mirror.webp',
          hint: 'You look in a _______ to see your own face.',
          sentenceFrame: 'I look in a MIRROR and see my smiling face!',
          pairPrompt: 'Tell your partner: "In the morning, I look in a mirror!"',
          soloChallenge: 'Make your own sentence with MIRROR!',
          examTag: 'Rescue Word 1 · Mirror',
          clip: 'w_g3_mirror'
        },
        {
          word: 'PROBLEM',
          missingIdx: [2, 5],
          distractors: ['A', 'I', 'U'],
          img: '../exam-week/media/words/problem.webp',
          hint: 'Clever teams work together to solve a _______.',
          sentenceFrame: 'My team works together to solve a big PROBLEM!',
          pairPrompt: 'Tell your partner: "We can solve this problem together!"',
          soloChallenge: 'Say a sentence using PROBLEM and SOLVE!',
          examTag: 'Rescue Word 2 · Problem',
          clip: 'w_g3_problem'
        },
        {
          word: 'HARVEST',
          missingIdx: [1, 4],
          distractors: ['O', 'I', 'U'],
          img: '../exam-week/media/words/harvest.webp',
          hint: 'Farmers pick ripe fruit and grain at the autumn _______.',
          sentenceFrame: 'Farmers pick fresh apples at the autumn HARVEST!',
          pairPrompt: 'Tell your partner: "The autumn harvest gives us fresh food!"',
          soloChallenge: 'Say what farmers pick at the HARVEST!',
          examTag: 'Rescue Word 3 · Harvest',
          clip: 'w_g3_harvest'
        },
        {
          word: 'CLASSMATE',
          missingIdx: [2, 6],
          distractors: ['E', 'O', 'I'],
          img: '../exam-week/media/words/classmate.webp',
          hint: 'A friend who learns in the same room with you is your _______.',
          sentenceFrame: 'My kind CLASSMATE helps me in English class!',
          pairPrompt: 'Point to your partner and say: "You are my great classmate!"',
          soloChallenge: 'Tell the class one nice thing about a CLASSMATE!',
          examTag: 'Rescue Word 4 · Classmate',
          clip: 'w_g3_classmate'
        },
        {
          word: 'MEMORY',
          missingIdx: [1, 3],
          distractors: ['A', 'U', 'I'],
          img: '../exam-week/media/words/memory.webp',
          hint: 'A photo helps us keep a happy _______ from the past.',
          sentenceFrame: 'This photo keeps a happy MEMORY from our trip!',
          pairPrompt: 'Tell your partner: "I have a happy memory from summer!"',
          soloChallenge: 'Share a sentence with the word MEMORY!',
          examTag: 'Rescue Word 5 · Memory',
          clip: 'w_g3_memory'
        },
        {
          word: 'MARKET',
          missingIdx: [1, 4],
          distractors: ['I', 'O', 'U'],
          img: '../exam-week/media/words/market.webp',
          hint: 'People buy fresh fruit and bread at the busy _______.',
          sentenceFrame: 'At the MARKET, Mum buys fresh apples and bread!',
          pairPrompt: 'Tell your partner: "Let’s go to the market today!"',
          soloChallenge: 'Say ONE thing you can buy at the MARKET!',
          examTag: 'Rescue Word 6 · Market',
          clip: ''
        },
        {
          word: 'COINS',
          missingIdx: [1, 2],
          distractors: ['A', 'E', 'U'],
          img: '../exam-week/media/words/coins.webp',
          hint: 'At the market, we paid for apples with shiny round _______.',
          sentenceFrame: 'I paid for fresh apples with shiny round COINS!',
          pairPrompt: 'Tell your partner: "I have five shiny coins in my pocket!"',
          soloChallenge: 'Say a sentence using PAID and COINS!',
          examTag: 'Rescue Word 7 · Coins',
          clip: 'w_g3_coins'
        },
        {
          word: 'TIME CAPSULE',
          missingIdx: [1, 6, 9],
          distractors: ['O', 'I', 'E'],
          img: '../exam-week/media/words/time-capsule.webp',
          hint: 'We put a photo and a letter inside our _______.',
          sentenceFrame: 'We put a photo in our TIME CAPSULE for the future!',
          pairPrompt: 'Tell your partner: "Let’s put a drawing in our time capsule!"',
          soloChallenge: 'What would YOU put in a TIME CAPSULE? Say it!',
          examTag: 'Rescue Word 8 · Time Capsule',
          clip: ''
        }
      ],
      micBattle: [
        {
          title: 'Battle 1 · Look in the Mirror',
          img: '../exam-week/media/words/mirror.webp',
          targetWord: 'MIRROR',
          prompt: 'Look at the picture! What do you do with a mirror every morning?',
          clue: 'Every morning, I look in a MIRROR and brush my hair!',
          model: 'Every morning, I look in a mirror and see my smiling face!',
          clip: 'w_g3_mirror'
        },
        {
          title: 'Battle 2 · Busy Market Day',
          img: '../exam-week/media/words/market.webp',
          targetWord: 'MARKET',
          prompt: 'Where are they? Tell us what you can buy at the market!',
          clue: 'At the MARKET, I can buy fresh apples and bread.',
          model: 'At the market, I can buy fresh apples, fruit, and bread.',
          clip: ''
        },
        {
          title: 'Battle 3 · Shiny Gold Coins',
          img: '../exam-week/media/words/coins.webp',
          targetWord: 'COINS',
          prompt: 'How did you pay at the market? Use the word COINS!',
          clue: 'At the market, I paid for apples with shiny COINS.',
          model: 'At the market, I paid for apples with shiny coins.',
          clip: 'sp_g3_1'
        },
        {
          title: 'Battle 4 · Solve the Problem!',
          img: '../exam-week/media/words/problem.webp',
          targetWord: 'PROBLEM',
          prompt: 'Oh no! Something is broken. How do you fix a problem?',
          clue: 'My classmate and I work together to solve a tricky PROBLEM!',
          model: 'My kind classmate helped me solve a tricky problem.',
          clip: 'sp_g3_2'
        },
        {
          title: 'Battle 5 · Autumn Harvest Basket',
          img: '../exam-week/media/words/harvest.webp',
          targetWord: 'HARVEST',
          prompt: 'What happens at harvest time? Say a full sentence!',
          clue: 'At the autumn HARVEST, farmers pick ripe apples and grain.',
          model: 'At the autumn harvest, farmers pick ripe apples and grain.',
          clip: 'w_g3_harvest'
        },
        {
          title: 'Battle 6 · My Kind Classmate',
          img: '../exam-week/media/words/classmate.webp',
          targetWord: 'CLASSMATE',
          prompt: 'Point to a friend and make a sentence with CLASSMATE!',
          clue: 'My CLASSMATE sits next to me and helps me learn English!',
          model: 'My classmate sits next to me and helps me learn English!',
          clip: 'w_g3_classmate'
        },
        {
          title: 'Battle 7 · A Happy Memory',
          img: '../exam-week/media/words/memory.webp',
          targetWord: 'MEMORY',
          prompt: 'Why do we take photos? Use the word MEMORY!',
          clue: 'A photo helps us keep a happy MEMORY from the past!',
          model: 'A photo helps us keep a happy memory from the past!',
          clip: 'w_g3_memory'
        },
        {
          title: 'Battle 8 · Inside the Time Capsule',
          img: '../exam-week/media/words/time-capsule.webp',
          targetWord: 'TIME CAPSULE',
          prompt: 'What will you hide inside your time capsule? Say a full sentence!',
          clue: 'We put a mirror and a photo in our TIME CAPSULE!',
          model: 'We put a mirror and a photo in our time capsule for a happy memory!',
          clip: 'sp_g3_3'
        },
        {
          title: 'Battle 9 · Boss Combo (2 Words!)',
          img: '../exam-week/media/words/basket.webp',
          targetWord: 'MARKET + HARVEST',
          prompt: 'Boss Round! Use TWO words in one sentence: MARKET and HARVEST (or COINS)!',
          clue: 'After the HARVEST, we sold fresh apples at the MARKET for COINS!',
          model: 'After the harvest, we sold fresh apples at the market for shiny coins!',
          clip: ''
        }
      ],
      handsOn: [
        {
          modeLabel: 'Back-Writing Pair Round + Mini-Whiteboard',
          scrambled: ['at the market.', 'apples', 'buys', 'Mum'],
          answer: 'Mum buys apples at the market.',
          tpr: 'Trace MARKET on your partner’s back, say the sentence aloud, then write it!'
        },
        {
          modeLabel: 'Whiteboard Missing-Vowel Race',
          scrambled: ['solved', 'a big', 'My classmate', 'problem.'],
          answer: 'My classmate solved a big problem.',
          tpr: 'Give your classmate a high-five and shout "Problem solved!"'
        },
        {
          modeLabel: 'Time-Capsule Memory Builder',
          scrambled: ['a special', 'saves', 'My time capsule', 'memory.'],
          answer: 'My time capsule saves a special memory.',
          tpr: 'Pretend to lock your time capsule and say the sentence twice!'
        }
      ],
      exit: {
        starter: 'At the market, I saw a _______. My classmate and I _______!',
        wordBank: ['mirror', 'coins', 'harvest', 'problem', 'memory', 'market', 'time capsule', 'helped'],
        bonus: 'Bonus 2nd Sentence: Write 1 sentence using PROBLEM, HARVEST, or MEMORY with a capital letter and full stop.',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: mirror, problem, harvest, classmate, market, coins!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Studio · Picture & Speaking Rescue',
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Wonderland',
      objectives: [
        'I can spell & say 8 Wonderland words in full sentences.',
        'I can answer WHO, WHERE, WHAT & WHEN questions aloud!'
      ],
      videoClip: '../magic-book/extras/g4_vid_hook.mp4',
      videoTitle: 'Wonderland Studio · Lantern Island Story Clip',
      bgImg: '../season2-lesson1-rescue/art/bg_wonderland.jpg',
      setId: 's2-g4-makeup1',
      storyClip: 'story_g4',
      storyIntro: 'A gust of Wonderland wind blew the letters off 8 studio words! Let’s say every word and sentence aloud to rescue them!',
      warmupChant: 'We are Wonderland speakers! We look, we say, we spell, we shine!',
      storyBeats: [
        {
          title: '1. Tall Library Shelves & Sleepy Alice',
          text: 'In the quiet library, tall books stood on wooden SHELVES while SLEEPY Alice dreamed of Wonderland!',
          chant: 'Books stand on tall shelves while sleepy Alice rests!',
          tpr: 'Act It Out: Reach high to put a book on a shelf, then rest your cheek on your hands!',
          img: '../exam-week/media/words/shelves.webp',
          clip: 'w_g4_shelves'
        },
        {
          title: '2. Flying Swallow & Clean Electric Car',
          text: 'Outside, a swift SWALLOW flew south to SURVIVE winter while a clean ELECTRIC car rolled silently past!',
          chant: 'Swallows fly south to survive, and electric cars stay clean!',
          tpr: 'Act It Out: Swoop your arms like a fast bird, then steer a quiet electric car!',
          img: '../exam-week/media/words/swallow.webp',
          clip: 'w_g4_swallow'
        },
        {
          title: '3. Drum Noise & Rhythm from Germany',
          text: 'In the studio, our friend from GERMANY clapped a steady RHYTHM and turned loud NOISE into music!',
          chant: 'Our friend from Germany turns loud noise into rhythm!',
          tpr: 'Act It Out: Clap a 4-beat rhythm (clap-clap, tap-tap!) and wave a baton!',
          img: '../exam-week/media/words/rhythm.webp',
          clip: 'w_g4_rhythm'
        }
      ],
      qwItems: [
        {
          q: 'WHO?',
          clue: 'Who clapped a steady rhythm in the band?',
          answer: 'A person (our friend)',
          speakModel: 'WHO asks for a person! Our friend clapped a steady rhythm!',
          clip: 'qw_g4_1',
          options: ['A person (our friend)', 'A place (Germany)', 'A time (in winter)', 'A past action']
        },
        {
          q: 'WHERE?',
          clue: 'Where are you from? ("I’m from Germany. I’m German.")',
          answer: 'A country / place',
          speakModel: 'WHERE asks for a place! I am from Germany. I am German!',
          clip: 'qw_g4_2',
          options: ['A past action', 'A country / place', 'A musical drum', 'A time']
        },
        {
          q: 'WHAT?',
          clue: 'What sits neatly on the library shelves?',
          answer: 'Things (books)',
          speakModel: 'WHAT asks for things! Many books sit on the wooden shelves!',
          clip: 'qw_g4_3',
          options: ['A time (Saturday)', 'A person (coach)', 'Things (books)', 'A place']
        },
        {
          q: 'WHAT HAPPENED?',
          clue: 'What happened when winter came?',
          answer: 'A past action (the swallow flew south)',
          speakModel: 'WHAT HAPPENED asks for a past action! The swallow flew south to survive!',
          clip: 'qw_g4_4',
          options: ['A past action (the swallow flew south)', 'A country name', 'A person’s age', 'A library shelf']
        },
        {
          q: 'WHEN?',
          clue: 'When do swallows fly south to survive?',
          answer: 'A time (before winter)',
          speakModel: 'WHEN asks for a time! Swallows fly south before winter!',
          clip: 'qw_g4_5',
          options: ['A place (studio)', 'A time (before winter)', 'A thing (electric car)', 'A person']
        }
      ],
      words: [
        {
          word: 'SHELVES',
          missingIdx: [2, 5],
          distractors: ['A', 'I', 'O'],
          img: '../exam-week/media/words/shelves.webp',
          hint: 'In the library, the books sit neatly on the wooden _______.',
          sentenceFrame: 'In the library, the books sit on tall wooden SHELVES!',
          pairPrompt: 'Tell your partner: "Put the books neatly on the shelves!"',
          soloChallenge: 'Say a sentence about library SHELVES!',
          examTag: 'Rescue Word 1 · Shelves',
          clip: 'w_g4_shelves'
        },
        {
          word: 'SWALLOW',
          missingIdx: [2, 5],
          distractors: ['E', 'I', 'U'],
          img: '../exam-week/media/words/swallow.webp',
          hint: 'A _______ is a swift bird that flies to warm lands in winter.',
          sentenceFrame: 'A swift SWALLOW flies south when winter comes!',
          pairPrompt: 'Tell your partner: "Swallows fly south in winter!"',
          soloChallenge: 'Tell the class what a SWALLOW does in winter!',
          examTag: 'Rescue Word 2 · Swallow',
          clip: 'w_g4_swallow'
        },
        {
          word: 'ELECTRIC',
          missingIdx: [0, 2, 6],
          distractors: ['A', 'O', 'U'],
          img: '../exam-week/media/words/electric.webp',
          hint: 'An _______ car runs on a battery and keeps the air clean!',
          sentenceFrame: 'ELECTRIC cars are clean, quiet, and good for Earth!',
          pairPrompt: 'Tell your partner: "Electric cars keep our air clean!"',
          soloChallenge: 'Say why ELECTRIC cars are great!',
          examTag: 'Rescue Word 3 · Electric',
          clip: 'w_g4_electric'
        },
        {
          word: 'SURVIVE',
          missingIdx: [1, 4],
          distractors: ['A', 'O', 'E'],
          img: '../exam-week/media/words/survive.webp',
          hint: 'Birds fly south and bears hibernate so they can _______ winter.',
          sentenceFrame: 'Animals need food and shelter to SURVIVE in winter!',
          pairPrompt: 'Tell your partner: "Bears hibernate to survive the cold!"',
          soloChallenge: 'Say how an animal can SURVIVE winter!',
          examTag: 'Rescue Word 4 · Survive',
          clip: 'w_g4_survive'
        },
        {
          word: 'SLEEPY',
          missingIdx: [2, 3],
          distractors: ['A', 'I', 'O'],
          img: '../exam-week/media/words/sleepy.webp',
          hint: 'After a long day of reading, Alice felt very _______.',
          sentenceFrame: 'Yesterday I stayed up late, so I felt very SLEEPY!',
          pairPrompt: 'Yawn and tell your partner: "I feel sleepy after a long day!"',
          soloChallenge: 'When do you feel SLEEPY? Say a full sentence!',
          examTag: 'Rescue Word 5 · Sleepy',
          clip: 'w_g4_sleepy'
        },
        {
          word: 'NOISE',
          missingIdx: [1, 2],
          distractors: ['A', 'U', 'E'],
          img: '../exam-week/media/words/noise.webp',
          hint: 'Please be quiet in the library — do not make loud _______.',
          sentenceFrame: 'In the library, we must not make loud NOISE!',
          pairPrompt: 'Whisper to your partner: "Shh! No loud noise in the library!"',
          soloChallenge: 'Say where you hear loud NOISE!',
          examTag: 'Rescue Word 6 · Noise',
          clip: ''
        },
        {
          word: 'RHYTHM',
          missingIdx: [2],
          distractors: ['I', 'E', 'A', 'O'],
          img: '../exam-week/media/words/rhythm.webp',
          hint: 'Tricky Y-vowel! Clap your hands to the drum’s steady _______.',
          sentenceFrame: 'Let’s clap our hands to the drum’s steady RHYTHM!',
          pairPrompt: 'Clap 4 beats and say: "I love this music rhythm!"',
          soloChallenge: 'Say a sentence using DRUM and RHYTHM!',
          examTag: 'Rescue Word 7 · Rhythm',
          clip: 'w_g4_rhythm'
        },
        {
          word: 'GERMANY',
          missingIdx: [1, 4],
          distractors: ['I', 'O', 'U'],
          img: '../exam-week/media/words/germany.webp',
          hint: 'Our friend lives in _______ — he is German!',
          sentenceFrame: 'My friend is from GERMANY. He is German!',
          pairPrompt: 'Ask & answer: "Where are you from?" — "I’m from Germany!"',
          soloChallenge: 'Say both: country GERMANY and nationality GERMAN!',
          examTag: 'Rescue Word 8 · Germany',
          clip: ''
        }
      ],
      micBattle: [
        {
          title: 'Battle 1 · Tall Library Shelves',
          img: '../exam-week/media/words/shelves.webp',
          targetWord: 'SHELVES',
          prompt: 'Look at the library! Where do the books sit?',
          clue: 'In the quiet library, the books sit on tall wooden SHELVES.',
          model: 'In the quiet library, the books sit on tall wooden shelves.',
          clip: 'sp_g4_1'
        },
        {
          title: 'Battle 2 · Swift Swallow',
          img: '../exam-week/media/words/swallow.webp',
          targetWord: 'SWALLOW',
          prompt: 'What bird is this, and where does it fly in winter?',
          clue: 'A SWALLOW flies south to warm lands in winter!',
          model: 'Swallows fly south to survive in winter!',
          clip: 'w_g4_swallow'
        },
        {
          title: 'Battle 3 · Clean Electric Car',
          img: '../exam-week/media/words/electric.webp',
          targetWord: 'ELECTRIC',
          prompt: 'Describe this car! Use ELECTRIC, CLEAN, or QUIET.',
          clue: 'An ELECTRIC car is clean, quiet, and uses a battery!',
          model: 'Swallows fly south to survive in winter, and electric cars are clean!',
          clip: 'sp_g4_2'
        },
        {
          title: 'Battle 4 · Survive the Winter',
          img: '../exam-week/media/words/survive.webp',
          targetWord: 'SURVIVE',
          prompt: 'How do animals survive cold winter weather? Say a sentence!',
          clue: 'Bears hibernate and birds fly south to SURVIVE in winter.',
          model: 'Bears hibernate and swallows fly south to survive in winter.',
          clip: 'w_g4_survive'
        },
        {
          title: 'Battle 5 · Feeling Sleepy',
          img: '../exam-week/media/words/sleepy.webp',
          targetWord: 'SLEEPY',
          prompt: 'How does this character feel? Make a full sentence with SLEEPY!',
          clue: 'It was late at night, so I felt very SLEEPY!',
          model: 'Yesterday I read under a tree and felt very sleepy.',
          clip: 'w_g4_sleepy'
        },
        {
          title: 'Battle 6 · Too Much Noise!',
          img: '../exam-week/media/words/noise.webp',
          targetWord: 'NOISE',
          prompt: 'Look at the sound waves! Make a sentence with LOUD NOISE!',
          clue: 'Big traffic makes loud NOISE, so I cover my ears!',
          model: 'Please be quiet in the library and do not make loud noise!',
          clip: ''
        },
        {
          title: 'Battle 7 · Clap the Rhythm!',
          img: '../exam-week/media/words/rhythm.webp',
          targetWord: 'RHYTHM',
          prompt: 'Clap 4 beats and say a full sentence with RHYTHM!',
          clue: 'We clap our hands and dance to the steady drum RHYTHM!',
          model: 'Let’s clap our hands to the drum’s steady rhythm!',
          clip: 'sp_g4_3'
        },
        {
          title: 'Battle 8 · Where Are You From?',
          img: '../exam-week/media/words/germany.webp',
          targetWord: 'GERMANY',
          prompt: 'Say the country AND nationality aloud!',
          clue: 'I’m from GERMANY. I’m German!',
          model: 'I’m from Germany. I’m German!',
          clip: ''
        },
        {
          title: 'Battle 9 · Boss Combo (2 Words!)',
          img: '../exam-week/media/words/library.webp',
          targetWord: 'SHELVES + NOISE',
          prompt: 'Boss Round! Use TWO words in one sentence: SHELVES and NOISE (or SLEEPY)!',
          clue: 'There is no loud NOISE near the library SHELVES, so I feel calm!',
          model: 'In the quiet library, there is no loud noise near the tall wooden shelves!',
          clip: ''
        }
      ],
      handsOn: [
        {
          modeLabel: 'Back-Writing Pair Round + Mini-Whiteboard',
          scrambled: ['are', 'clean', 'Electric cars', 'and quiet.'],
          answer: 'Electric cars are clean and quiet.',
          tpr: 'Trace ELECTRIC or RHYTHM on your partner’s back, say it aloud, then write!'
        },
        {
          modeLabel: 'Winter Survival Sentence Builder',
          scrambled: ['fly south', 'Swallows', 'in winter.', 'to survive'],
          answer: 'Swallows fly south to survive in winter.',
          tpr: 'Spread your wings like a swallow and shout the sentence together!'
        },
        {
          modeLabel: 'Countries & Nationalities Quick Check',
          scrambled: ['Germany.', 'from', 'I’m', 'German!', 'I’m'],
          answer: 'I’m from Germany. I’m German!',
          tpr: 'Salute proudly and say both sentences loud and clear!'
        }
      ],
      exit: {
        starter: 'In winter, swallows _______ to survive. Electric cars are _______!',
        wordBank: ['fly south', 'survive', 'clean', 'quiet', 'shelves', 'sleepy', 'noise', 'rhythm', 'Germany / German'],
        bonus: 'Bonus 2nd Sentence: Write 1 sentence with RHYTHM, NOISE, or SHELVES using a capital letter and full stop.',
        lanternFloorNote: 'Play Lantern Floor tonight and practise: shelves, swallow, electric, survive, sleepy, noise, rhythm, Germany!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Open season2-makeup1-words/index.html on the smartboard and pick G3 Egypt or G4 Wonderland.',
      'Follow the bright 1-2-3 Action Bar at the top of EVERY block — zero guesswork for teacher or students.',
      'Zero auto-advance! You control the exact speaking pace. Use the 3-Stage Speaking Ladder (Whole Class → Pair → Solo 1v1) on every word.',
      'Have mini-whiteboards + markers (or notebooks) ready for Blocks 6 & 7, plus optional printable-exit-slip.html.'
    ],
    scripts: {
      hook: 'Teacher Says: "Eyes on our Storybook! Tap each scene, act out the move together, and shout our big warm-up chant!"',
      qw: 'Teacher Says: "Hands on heads! Look at the Question Word. Tap the right answer, then WHOLE CLASS says the full Q & A sentence before I tap Next!"',
      spell: 'Teacher Says: "Look at the 3D picture! 1) Say the word aloud twice. 2) Tap the missing letters. 3) Climb the 3-Stage Speaking Ladder: Whole Class → Pair Speak → Solo 1v1!"',
      battle: 'Teacher Says: "1 vs 1 Mic Battle! Two players stand up! Look at the picture and say a FULL English sentence. Toggle Sentence Clue if they need help, then tap +10 for their Team Monster!"',
      game3d: 'Teacher Says: "3D Arena Time! Say the English answer aloud first, tap it on the board, then take your 3D shot! Tap Open Full Screen in New Tab if you want a full-monitor view."',
      handson: 'Teacher Says: "Back-Writing + Whiteboard Race! Trace one rescued word on your partner’s back, unscramble the sentence aloud, then markers up!"',
      exit: 'Teacher Says: "Speak-Then-Write Exit Ticket! Tell your partner your sentence first, then write it using the Word Bank and check all 3 boxes!"'
    },
    profiles: [
      'Oral-strong, writing-shy: Let them shine in Block 4 (1v1 Mic Battle) and say their Exit Sentence aloud before writing 1 short clause.',
      'Developing learners: Keep "Missing Vowels" mode & "Show Sentence Clue" ON during Blocks 3 & 4, and pair with a supportive partner.',
      'Fast finishers (3B/4B stars): Toggle Block 3 to "Full Word Tiles", turn OFF "Sentence Clue" in Block 4, and challenge them with the Boss Combo!'
    ]
  }
};
