/* Season 2 Lesson 1 Data — Targeted Exam Recovery for Grade 3 (3A/3B) & Grade 4 (4A/4B) */
window.LESSON1_DATA = {
  steps: [
    { id: 'qw',      title: '1. Q-Words',     mins: 2, icon: '⚡' },
    { id: 'video',   title: '2. Veo Story',   mins: 6, icon: '🎬' },
    { id: 'spell',   title: '3. Word Tiles',  mins: 6, icon: '🔤' },
    { id: 'game3d',  title: '4. 3D Quest',    mins: 7, icon: '🏝️' },
    { id: 'handson', title: '5. Book & Strip',mins: 5, icon: '📖' },
    { id: 'speak',   title: '6. Speaking',    mins: 4, icon: '🎤' },
    { id: 'exit',    title: '7. Exit Line',   mins: 5, icon: '✏️' }
  ],

  teams: [
    { id: 'pink',   name: 'Emberwing',   icon: '🩷' },
    { id: 'blue',   name: 'Aquafind',    icon: '💙' },
    { id: 'yellow', name: 'Sparktail',   icon: '💛' },
    { id: 'green',  name: 'Florasprout', icon: '💚' }
  ],

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt Lantern Quest',
      videoSrc: '../season2/video/mystery-intro.mp4',
      videoPoster: '../season2/video/mystery-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Question Words Song (Curated 1-min Clip)',
      storyClip: 'story_g3',
      storyIntro: 'A playful desert breeze blew 5 magic words out of our Lantern Book! Let’s rescue them together!',
      storyBeats: [
        { title: '1. The Missing Museum Word', text: 'Yesterday our four monsters visited the sunny MUSEUM and saw a VALUABLE golden crown!', tpr: 'TPR: Make binoculars with your hands and gasp "Wow!"' },
        { title: '2. The Happy Feast', text: 'After the adventure, everyone shared a big FEAST and felt THANKFUL for their friends.', tpr: 'TPR: Put both hands on your heart and smile!' },
        { title: '3. Proud Travelers', text: 'When the Lantern Keeper asked "Where are you from?", they cheered: "I am from Türkiye! I am Turkish!"', tpr: 'TPR: Stand tall and point proudly to your chest!' }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who went to the museum?', answer: 'A person', clip: 'qw_who', options: ['A person', 'A place', 'A time', 'A past action'] },
        { q: 'WHERE?', clue: 'Where is the valuable crown?', answer: 'A place', clip: 'qw_where', options: ['A thing', 'A place', 'A person', 'A time'] },
        { q: 'WHAT?', clue: 'What did they eat at the feast?', answer: 'A thing', clip: 'qw_what', options: ['A time', 'A person', 'A thing', 'A place'] },
        { q: 'WHEN?', clue: 'When did we visit the museum?', answer: 'A time', clip: 'qw_when', options: ['A place', 'A time', 'A thing', 'A person'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened yesterday?', answer: 'A past action', clip: 'qw_happened', options: ['A past action', 'A place', 'A person', 'A number'] }
      ],
      words: [
        { word: 'VALUABLE', img: 'art/g3_valuable.jpg', hint: 'Worth a lot of gold — very special!', clip: 'w_valuable', examTag: '3B B2: 0/15 right' },
        { word: 'THANKFUL', img: 'art/g3_thankful.jpg', hint: 'Feeling happy and saying thank you.', clip: 'w_thankful', examTag: '3B A2: 2/15 right' },
        { word: 'MUSEUM',   img: 'art/g3_museum.jpg',   hint: 'A place where we see old treasures and art.', clip: 'w_museum', examTag: '3B B1: 0 exact' },
        { word: 'FEAST',    img: 'art/g3_feast.jpg',    hint: 'A big, happy meal with family and friends.', clip: 'w_feast', examTag: '3B B1: 1 exact' },
        { word: 'TURKISH',  img: 'art/g3_turkiye.jpg',  hint: 'I am from Türkiye. I am _______.', clip: 'w_turkiye', examTag: 'Core Sentence' }
      ],
      cannonRounds: [
        { prompt: 'Yesterday I _____ to the museum.', answer: 'went', choices: ['went', 'go', 'going'] },
        { prompt: 'The golden crown was very _____.', answer: 'valuable', choices: ['valuable', 'sleepy', 'quiet'] },
        { prompt: 'We shared a big _____ with our family.', answer: 'feast', choices: ['feast', 'pencil', 'rain'] },
        { prompt: 'I am _____ for my best friends.', answer: 'thankful', choices: ['thankful', 'angry', 'cold'] },
        { prompt: 'I am from Türkiye. I am _____.', answer: 'Turkish', choices: ['Turkish', 'museum', 'feast'] }
      ],
      handsOn: [
        { scrambled: ['museum', 'the', 'visited', 'We', 'yesterday.'], answer: 'We visited the museum yesterday.', tpr: 'Walk around your desk like you are looking at golden museum statues!' },
        { scrambled: ['painting.', 'saw', 'a', 'I', 'valuable'], answer: 'I saw a valuable painting.', tpr: 'Frame a picture in the air with your fingers and say "Valuable!"' },
        { scrambled: ['am', 'family.', 'thankful', 'I', 'my', 'for'], answer: 'I am thankful for my family.', tpr: 'Give your partner a friendly high-five and say "Thank you!"' }
      ],
      speaking: [
        { text: 'Yesterday I went to the museum.', clip: 's_g3_1' },
        { text: 'I saw a valuable golden crown.', clip: 's_g3_2' },
        { text: 'I am thankful and proud. I am from Türkiye!', clip: 's_g3_3' }
      ],
      exit: {
        starter: 'Yesterday I went to the _______. I saw a _______!',
        wordBank: ['museum', 'valuable', 'crown', 'painting', 'feast', 'thankful', 'happy', 'Turkish'],
        bonus: 'Bonus 2nd Sentence (for fast finishers): Write "I am thankful for _______." or "I am from Türkiye. I am Turkish."',
        lanternFloorNote: 'Ask your child to say and spell 3 rescue words (valuable, museum, thankful) on Lantern Floor tonight!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Lantern Rescue',
      videoSrc: '../season2/video/launch-intro.mp4',
      videoPoster: '../season2/video/launch-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Question Words Song (Curated 1-min Clip)',
      storyClip: 'story_g4',
      storyIntro: 'A swirling Wonderland wind scattered 5 key words from our Lantern Book! Can Grade 4 rescue every single one?',
      storyBeats: [
        { title: '1. The Secret Forest', text: 'Yesterday the team walked under a tall EVERGREEN tree and promised to PROTECT nature.', tpr: 'TPR: Stretch arms high like a tall evergreen tree!' },
        { title: '2. Magic in the Garden', text: 'A tiny seed GREW into a giant golden flower while a playful puppy CHASED a blue butterfly!', tpr: 'TPR: Squat low and grow tall slowly, then run in place!' },
        { title: '3. The Sunny Court', text: 'At the end of the quest, they scored a swish through the BASKETBALL HOOP! (Not "pota" — English only!)', tpr: 'TPR: Jump and shoot an imaginary basketball!' }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who chased the butterfly?', answer: 'A person / animal', clip: 'qw_who', options: ['A person / animal', 'A place', 'A time', 'A past action'] },
        { q: 'WHERE?', clue: 'Where did the evergreen tree grow?', answer: 'A place', clip: 'qw_where', options: ['A thing', 'A place', 'A person', 'A time'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened to the little seed?', answer: 'A past action', clip: 'qw_happened', options: ['A past action', 'A place', 'A person', 'A number'] },
        { q: 'WHEN?', clue: 'When did we protect the park?', answer: 'A time', clip: 'qw_when', options: ['A place', 'A time', 'A thing', 'A person'] },
        { q: 'WHAT?', clue: 'What did she throw the ball into?', answer: 'A thing', clip: 'qw_what', options: ['A time', 'A person', 'A thing', 'A place'] }
      ],
      words: [
        { word: 'PROTECT',   img: 'art/g4_protect.jpg',   hint: 'To keep nature, animals, and people safe.', clip: 'w_protect', examTag: '4A B2: 3/17 right' },
        { word: 'EVERGREEN', img: 'art/g4_evergreen.jpg', hint: 'A tree that stays green all year round.', clip: 'w_evergreen', examTag: '4A B1: 1 pupil' },
        { word: 'GREW',      img: 'art/g4_grew.jpg',      hint: 'Past tense of GROW (grow → ______).', clip: 'w_grew', examTag: '4A A2: 2/17 exact' },
        { word: 'CHASED',    img: 'art/g4_chased.jpg',    hint: 'Past tense of CHASE — ran after something!', clip: 'w_chased', examTag: '4A A2: 7/17 exact' },
        { word: 'HOOP',      img: 'art/g4_hoop.jpg',      hint: 'The ring and net on a basketball court!', clip: 'w_hoop', examTag: '4B B1: Turkish used' }
      ],
      cannonRounds: [
        { prompt: 'Past tense of GROW: The seed _____ tall!', answer: 'grew', choices: ['grew', 'growed', 'grow'] },
        { prompt: 'Past tense of CHASE: The puppy _____ the butterfly.', answer: 'chased', choices: ['chased', 'chase', 'chasing'] },
        { prompt: 'We must _____ our forest and animals.', answer: 'protect', choices: ['protect', 'evergreen', 'hoop'] },
        { prompt: 'An _____ tree stays green even in winter.', answer: 'evergreen', choices: ['evergreen', 'chased', 'grew'] },
        { prompt: 'She shot the ball into the basketball _____.', answer: 'hoop', choices: ['hoop', 'seed', 'book'] }
      ],
      handsOn: [
        { scrambled: ['tree.', 'an', 'saw', 'I', 'evergreen'], answer: 'I saw an evergreen tree.', tpr: 'Stand tall like an evergreen tree swaying in the wind!' },
        { scrambled: ['butterfly.', 'puppy', 'a', 'chased', 'The'], answer: 'The puppy chased a butterfly.', tpr: 'Flap your hands like a butterfly while your partner gently chases!' },
        { scrambled: ['must', 'nature!', 'protect', 'We'], answer: 'We must protect nature!', tpr: 'Cup your hands like you are holding planet Earth safely!' }
      ],
      speaking: [
        { text: 'Yesterday I went to the sunny park.', clip: 's_g4_1' },
        { text: 'I saw an evergreen tree and a puppy chased a butterfly.', clip: 's_g4_2' },
        { text: 'The flowers grew tall, and we must protect nature!', clip: 's_g4_3' }
      ],
      exit: {
        starter: 'Yesterday I saw _______. It _______!',
        wordBank: ['evergreen tree', 'protect', 'grew', 'chased', 'basketball hoop', 'puppy', 'butterfly', 'nature'],
        bonus: 'Bonus 2nd Sentence (for 4B & strong finishers): Add WHY or WHAT HAPPENED next using past tense (went / saw / grew / chased).',
        lanternFloorNote: 'Ask your child to practice 3 past-tense & nature words (protect, evergreen, grew, chased) on Lantern Floor tonight!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Open this lesson on the smartboard (1920×1080) and select Grade 3 or Grade 4 at the top.',
      'Have mini-whiteboards + markers (or notebooks) ready on desks for Blocks 5 & 7.',
      'Print 1 copy per 4 pupils of the Printable Exit Slip (button in Block 7) if using slips instead of notebooks.',
      'Optional: Open Class Board in another tab to award ✏️ Writing XP at minute 33.'
    ],
    scripts: {
      qw: 'Teacher Says: "Hands on heads! Look at the Question Word. If I ask WHERE, do I want a person or a place? Team captains, tap!"',
      video: 'Teacher Says: "Eyes on the Lantern screen! Watch the intro video, then stand up with me for our 3 TPR story moves!"',
      spell: 'Teacher Says: "Look at the 3D picture! Listen to the word first, say it twice aloud, then tap the golden letter tiles in order!"',
      game3d: 'Teacher Says: "Lantern Cannon 3D! Read the sentence on top, agree as a team, and tap the right wooden crate to fire the golden orb!"',
      handson: 'Teacher Says: "Markers up! Put these scrambled words in order on your mini-whiteboard in 60 seconds. Check your capital letter and full stop, then act it out!"',
      speak: 'Teacher Says: "Team voices together! Let’s read all 3 sentences like karaoke stars to charge our 4-Class Shared Lantern to 100%!"',
      exit: 'Teacher Says: "Quiet 5-minute Exit Sentence! Use the starter on the board. Need a word? Look at the Word Bank. Finished early? Try the Bonus 2nd Sentence for extra ✏️ Writing XP!"'
    },
    profiles: [
      'Oral-strong, paper-blocked: Let them say the sentence aloud to you first, then write just 1 short chunk at a time.',
      'New / zero-baseline pupils: Turn ON the quiet Word Bank toggle in Block 7 and pair with a friendly desk buddy for an early win.',
      'Strong finishers (4B & top 3A/4A): Point to the gold Bonus 2nd Sentence box — challenge them to link two past-tense verbs.'
    ]
  }
};
