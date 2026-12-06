/* Season 2 Lesson 2 Data — Unit 5 Launch Adventure for Grade 3 (Ancient Egypt) & Grade 4 (Wonderland Studio) */
window.LESSON2_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing' },
    { id: 'blue',   name: 'Aquafind' },
    { id: 'yellow', name: 'Sparktail' },
    { id: 'green',  name: 'Florasprout' }
  ],
  grades: {
    g3: {
      label: 'G3 Egypt',
      worldName: 'Ancient Egypt · The Time Book (Unit 5)',
      bgImg: '../season2-lesson1-rescue/art/bg_egypt.jpg',
      videoSrc: '../season2/video/mystery-intro.mp4',
      videoPoster: '../season2/video/mystery-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      setVocab: 'g3-u5-vocab',
      setStory: 'g3-u5-timebook',
      setMega:  'g3-u5-mega',
      storyIntro: 'Jannah opened a magical Time Book in Cairo and stepped right into Ancient Egypt! Help her return home!',
      storyBeats: [
        { title: '1. The Magic Time Book', text: 'Jannah lived in Cairo. One night she opened an ANCIENT book and stepped onto an old street!', tpr: 'TPR: Open an imaginary heavy book and look around in surprise!' },
        { title: '2. The Pharaoh’s Chariot', text: 'A royal PHARAOH rode past in a golden CHARIOT! Everyone thought Jannah’s glasses looked STRANGE.', tpr: 'TPR: Pretend to drive a two-wheeled chariot and put on glasses!' },
        { title: '3. Safe in the Future', text: 'She put special OBJECTS inside a TIME CAPSULE for the FUTURE and waved goodbye!', tpr: 'TPR: Place an imaginary golden treasure inside a capsule and close the lid!' }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who rode in the golden chariot?', answer: 'A person (the pharaoh)', options: ['A person (the pharaoh)', 'A place (Cairo)', 'A time (yesterday)', 'A thing (glasses)'] },
        { q: 'WHERE?', clue: 'Where does Jannah live?', answer: 'A place (Cairo)', options: ['A thing (chariot)', 'A place (Cairo)', 'A person (guards)', 'A past action'] },
        { q: 'WHAT?', clue: 'What did Jannah put in front of her eyes?', answer: 'A thing (red glasses)', options: ['A time', 'A person', 'A thing (red glasses)', 'A place'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened when she opened the book?', answer: 'A past action', options: ['A past action', 'A place', 'A person', 'A number'] }
      ],
      handsOn: [
        { scrambled: ['chariot.', 'a', 'rode', 'pharaoh', 'The'], answer: 'The pharaoh rode a chariot.', tpr: 'Stand tall like a pharaoh holding chariot reins!' },
        { scrambled: ['red', 'wore', 'Jannah', 'glasses.'], answer: 'Jannah wore red glasses.', tpr: 'Make circles around your eyes like Jannah’s red glasses!' },
        { scrambled: ['ancient', 'is', 'Egypt', 'place.', 'an'], answer: 'Egypt is an ancient place.', tpr: 'Make a giant pyramid triangle above your head!' }
      ],
      words: ['pharaoh', 'chariot', 'ancient', 'glasses', 'surprised', 'time capsule', 'future', 'objects'],
      exit: {
        starter: 'In Ancient Egypt, I saw a _______. It was _______!',
        wordBank: ['pharaoh', 'chariot', 'ancient', 'glasses', 'surprised', 'time capsule', 'objects', 'Cairo'],
        bonus: 'Bonus 2nd Sentence: Write what you would put inside a time capsule for the future ("I put a _______ in my time capsule.").',
        lanternFloorNote: 'Practice 4 Unit 5 words (pharaoh, chariot, ancient, time capsule) on Lantern Floor tonight!'
      }
    },

    g4: {
      label: 'G4 Wonderland',
      worldName: 'Wonderland Studio · Make Some Noise (Unit 5)',
      bgImg: '../season2-lesson1-rescue/art/bg_wonderland.jpg',
      videoSrc: '../season2/video/tv-intro.mp4',
      videoPoster: '../season2/video/tv-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      setVocab: 'g4-u5-vocab',
      setStory: 'g4-u5-foley',
      setMega:  'g4-u5-mega',
      storyIntro: 'Welcome to the Wonderland Foley Sound Studio! Discover how movie sound artists & Beethoven create magic with sound!',
      storyBeats: [
        { title: '1. Shh! Making a Movie', text: 'In a quiet STUDIO, FOLEY ARTISTS create footsteps, rain, and thunder using everyday objects!', tpr: 'TPR: Put a finger to your lips ("Shh!") then tap softly like rain!' },
        { title: '2. Loud & Proud Sounds', text: 'Listen for the OU spelling: LOUD, SOUND, PROUD, SHOUT! Movie artists HAVE TO match every step!', tpr: 'TPR: Cup hands around ears to listen, then conduct like an orchestra!' },
        { title: '3. Beethoven’s Ninth', text: 'Even when Beethoven could not hear, he wrote a grand SYMPHONY — music like rolling thunder!', tpr: 'TPR: Wave both arms smoothly like a symphony conductor!' }
      ],
      qwItems: [
        { q: 'WHO?', clue: 'Who makes sound effects for movies?', answer: 'A person (Foley artist)', options: ['A person (Foley artist)', 'A place (studio)', 'A time', 'A thing (drum)'] },
        { q: 'WHERE?', clue: 'Where do sound artists record movie sounds?', answer: 'A place (a studio)', options: ['A thing', 'A place (a studio)', 'A person', 'A past action'] },
        { q: 'WHAT?', clue: 'What did Beethoven write?', answer: 'A thing (a symphony)', options: ['A time', 'A person', 'A thing (a symphony)', 'A place'] },
        { q: 'WHAT HAPPENED?', clue: 'What happened at the concert hall?', answer: 'A past action', options: ['A past action', 'A place', 'A person', 'A number'] }
      ],
      handsOn: [
        { scrambled: ['quiet.', 'be', 'have to', 'We', 'studio', 'in the'], answer: 'We have to be quiet in the studio.', tpr: 'Whisper "Shh!" and tiptoe silently in place!' },
        { scrambled: ['loud', 'made', 'sound.', 'The drum', 'a'], answer: 'The drum made a loud sound.', tpr: 'Tap a big booming drum beat on your knees!' },
        { scrambled: ['like', 'thunder.', 'sounds', 'The music'], answer: 'The music sounds like thunder.', tpr: 'Stretch arms wide and rumble like distant thunder!' }
      ],
      words: ['studio', 'sound', 'loud', 'proud', 'shout', 'symphony', 'have to', 'quiet'],
      exit: {
        starter: 'In the sound studio, we have to _______. The music sounds like _______!',
        wordBank: ['be quiet', 'listen', 'loud', 'sound', 'proud', 'thunder', 'rain', 'symphony'],
        bonus: 'Bonus 2nd Sentence: Write one simile using "like" (e.g., "The rain sounds like tiny drums.").',
        lanternFloorNote: 'Practice 4 Unit 5 OU words (loud, sound, proud, shout) and "have to" on Lantern Floor tonight!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Open season2-lesson2-adventure/index.html on the smartboard and select G3 Egypt or G4 Wonderland.',
      'Have mini-whiteboards + markers (or notebooks) ready for Blocks 5 & 7.',
      'Optional: Print 4-per-page Exit Slips (printable-exit-slip.html) for Block 7.'
    ],
    scripts: {
      qw: 'Teacher Says: "2-minute Question Words sprint! Look at WHO, WHERE, WHAT, and WHAT HAPPENED — team captains tap the matching answer type!"',
      video: 'Teacher Says: "Watch the Veo intro, then stand up together for our 3 Unit 5 TPR story moves!"',
      pen3d: 'Teacher Says: "Penalty Kick 3D! Solve the Unit 5 vocabulary question as a team, then pick a corner and score!"',
      race3d: 'Teacher Says: "Team Race 3D! Every right story answer boosts your 3D team runner down the track!"',
      handson: 'Teacher Says: "Quick 3-minute book check on pages 72–75, then markers up! Unscramble the sentence in 60 seconds and act it out!"',
      board3d: 'Teacher Says: "3D Adventure Board! Roll the 3D dice, answer the Mega Mix question aloud, and race to the golden finish!"',
      exit: 'Teacher Says: "Quiet 5-minute Exit Sentence! Check capital letter, finger spaces, and full stop — then award Writing XP!"'
    },
    profiles: [
      'Oral-strong, paper-blocked: Say the Exit Sentence aloud first, then write 1 chunk at a time.',
      'New / zero-baseline pupils: Keep Word Bank ON and pair with a desk buddy.',
      'Strong finishers (4B & top 3A/4A): Write the Gold Bonus 2nd Sentence (Time Capsule / Simile).'
    ]
  }
};
