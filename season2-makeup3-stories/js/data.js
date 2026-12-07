/* Season 2 Make-Up Mission 3 Data — "Steal From the Question!" 3-Point Q&A & 3-Sentence Picture Story Rescue (Grades 3 & 4)
   Targets December Written Exam Part D2 (Full-Sentence Answers, 3 pts vs 1-word fragments)
   and Part F (10-pt 3-Sentence Picture Story: Museum Painting for G3 · Basketball Court for G4). */
window.MAKEUP3_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · 3-Point Answers & Picture Story Finale',
      bookBadge: 'Book pp. 84–87 & Units 1–5 Writing',
      bgImg: '../magic-book/art/bg_g3_garden_dig.webp',
      videoSrc: '../season2/video/walkout-tunnel.mp4',
      videoPoster: '../season2/video/walkout-tunnel.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Full-Sentence Q&A Warm-Up',
      setId: 's2-g3-makeup3',
      storyClip: 'story_g3',
      storyIntro: 'Welcome to our Friday Make-Up Finale! Learn the "Steal From the Question!" trick to win all 3 points, then tell a 3-Finger Picture Story with zero stress!',
      storyBeats: [
        {
          title: '1. Magic Trick: Steal Words From the Question!',
          text: 'Cross out WHAT — steal the words inside the question! "What is your favourite subject?" → "My favourite subject is Music." (3 Points!)',
          tpr: 'TPR: Make a big X with your arms ("Cross out WHAT!"), then scoop words toward your chest ("Steal the words!").'
        },
        {
          title: '2. The "DID + SEE → SAW" Time Machine',
          text: 'When a question asks "What DID you SEE yesterday?", DID + SEE turns into SAW! → "Yesterday I SAW a valuable painting."',
          tpr: 'TPR: Put binoculars to your eyes and shout "DID + SEE = SAW!"'
        },
        {
          title: '3. The 3-Finger Museum Story (1 Line per Finger!)',
          text: 'Finger 1: It is a valuable painting. Finger 2: It was in the museum. Finger 3: Yesterday it was missing!',
          tpr: 'TPR: Hold up 1, 2, 3 fingers proudly — three short clean sentences win all 10 points!'
        }
      ],
      qwItems: [
        { q: 'DID + SEE = ?', clue: '"What DID you SEE yesterday?" changes SEE into...', answer: 'SAW ("Yesterday I saw...")', clip: 'qw_g3_1', options: ['SAW ("Yesterday I saw...")', 'SEES', 'SEEING', 'TO SEE'] },
        { q: '3 POINTS!', clue: 'How do you win all 3 points on an exam question?', answer: 'Write a FULL sentence (Capital + Verb + .)', clip: 'qw_g3_2', options: ['Write just 1 word ("Music")', 'Write a FULL sentence (Capital + Verb + .)', 'Copy the question mark', 'Leave it blank'] },
        { q: 'WHAT DOES IT DO?', clue: '"What does your machine do?" asks for...', answer: 'An action ("My machine cleans my room.")', clip: 'qw_g3_3', options: ['An action ("My machine cleans my room.")', 'A birthday month', 'A country name', 'Just "Machine."'] },
        { q: 'WHERE DID SHE GO?', clue: '"Where did Lucy go on Saturday?" asks for...', answer: 'She went to the market and museum.', clip: 'qw_g3_4', options: ['Coins.', 'Saturday.', 'She went to the market and museum.', 'Yes, she did.'] },
        { q: '3 FINGERS!', clue: 'How many short sentences make a calm 10-point Picture Story?', answer: '3 short sentences (What · Where · What happened)', clip: 'qw_g3_5', options: ['3 short sentences (What · Where · What happened)', '1 single word', '20 long lines', 'No full stops'] }
      ],
      d2Questions: [
        {
          img: '../exam-week/media/words/saw.webp',
          examTag: 'Exam D2 #1 (did + see → saw)',
          qHtml: '<span class="cross-q">What did</span> <span class="steal-tag">you see yesterday</span>?',
          tip: 'Steal "yesterday", turn "you" into "I", and merge DID + SEE → SAW!',
          answer: 'Yesterday I saw a valuable painting.',
          options: [
            { text: 'Yesterday I saw a valuable painting.', tag: '3 PTS · Full Sentence' },
            { text: 'Painting.', tag: '1 PT · One Word Only' },
            { text: 'Yesterday I see a painting', tag: 'Trap · Present Verb' }
          ],
          shortLabel: 'Yesterday I saw...',
          clip: 'd2_g3_1'
        },
        {
          img: '../exam-week/media/words/music.webp',
          examTag: 'Exam D2 #2 (Steal 3 Words!)',
          qHtml: '<span class="cross-q">What</span> <span class="steal-tag">is your favourite subject</span>?',
          tip: 'Steal "favourite subject is" right out of the question!',
          answer: 'My favourite subject is Music.',
          options: [
            { text: 'Music.', tag: '1 PT · One Word Only' },
            { text: 'My favourite subject is Music.', tag: '3 PTS · Full Sentence' },
            { text: 'At school yesterday.', tag: 'Wrong Question Word' }
          ],
          shortLabel: 'My favourite subject...',
          clip: 'd2_g3_2'
        },
        {
          img: '../exam-week/media/words/machine.webp',
          examTag: 'Exam D2 #3 (does + verb → -s)',
          qHtml: '<span class="cross-q">What does</span> <span class="steal-tag">your machine do</span>?',
          tip: 'Start with "My machine..." and add an action verb with -s ("cleans / helps")!',
          answer: 'My machine cleans my room.',
          options: [
            { text: 'My machine cleans my room.', tag: '3 PTS · Full Sentence' },
            { text: 'Clean.', tag: '1 PT · One Word Only' },
            { text: 'In my school bag.', tag: 'Place, Not Action' }
          ],
          shortLabel: 'My machine cleans...',
          clip: 'd2_g3_3'
        },
        {
          img: '../exam-week/media/words/museum.webp',
          examTag: 'Exam Reading Q&A (did + go → went)',
          qHtml: '<span class="cross-q">Where did</span> <span class="steal-tag">Lucy go on Saturday</span>?',
          tip: 'DID + GO turns into WENT! Start with "She went to..."',
          answer: 'She went to the market and the museum.',
          options: [
            { text: 'Market.', tag: '1 PT · One Word Only' },
            { text: 'Shiny coins.', tag: 'Wrong Answer Type' },
            { text: 'She went to the market and the museum.', tag: '3 PTS · Full Sentence' }
          ],
          shortLabel: 'She went to...',
          clip: 'd2_g3_4'
        },
        {
          img: '../exam-week/media/words/turkey.webp',
          examTag: 'Country & Nationality 3-Pt Answer',
          qHtml: '<span class="cross-q">Where</span> <span class="steal-tag">are you from</span>?',
          tip: 'Turn "are you from" into "I am from..." + add your nationality!',
          answer: 'I am from Türkiye. I am Turkish.',
          options: [
            { text: 'I am from Türkiye. I am Turkish.', tag: '3 PTS · Full Sentence' },
            { text: 'Türkiye.', tag: '1 PT · One Word Only' },
            { text: 'Nine years old.', tag: 'Age, Not Place' }
          ],
          shortLabel: 'I am from Türkiye...',
          clip: 'd2_g3_5'
        },
        {
          img: '../exam-week/media/words/birthday.webp',
          examTag: 'When = Time Answer',
          qHtml: '<span class="cross-q">When</span> <span class="steal-tag">is your birthday</span>?',
          tip: 'Steal "birthday is" → "My birthday is in summer."',
          answer: 'My birthday is in summer.',
          options: [
            { text: 'Summer.', tag: '1 PT · One Word Only' },
            { text: 'My birthday is in summer.', tag: '3 PTS · Full Sentence' },
            { text: 'A big cake.', tag: 'Thing, Not Time' }
          ],
          shortLabel: 'My birthday is...',
          clip: 'd2_g3_6'
        }
      ],
      pictureStory: {
        title: 'Exam Part F · The Missing Museum Painting (10-Pt Story)',
        img: '../season2-lesson1-rescue/art/g3_museum.jpg',
        isScenePhoto: true,
        examTag: 'Exam Part F · 3-Finger Story',
        steps: [
          {
            finger: 'Finger 1 · What is it?',
            prompt: 'Look at the picture frame. Build Sentence 1:',
            answer: 'It is a valuable painting.',
            options: ['It is a valuable painting.', 'In the market.', 'Eight years old.'],
            clip: 'pf_g3_1'
          },
          {
            finger: 'Finger 2 · Where was it?',
            prompt: 'Tell where the painting hung. Build Sentence 2:',
            answer: 'It was on the wall in the museum.',
            options: ['Apples and coins.', 'It was on the wall in the museum.', 'My favourite subject.'],
            clip: 'pf_g3_2'
          },
          {
            finger: 'Finger 3 · What happened?',
            prompt: 'Tell the exciting mystery! Build Sentence 3:',
            answer: 'Yesterday it was missing, because a thief stole it!',
            options: ['Yesterday it was missing, because a thief stole it!', 'Blue and yellow.', 'Thank you for food.'],
            clip: 'pf_g3_3'
          }
        ]
      },
      handsOn: [
        {
          modeLabel: '3-Finger Story Strip #1 · The Museum Painting',
          lines: [
            ['Finger 1 · What is it?', 'It is a valuable painting.'],
            ['Finger 2 · Where was it?', 'It was in the museum.'],
            ['Finger 3 · What happened?', 'Yesterday it was missing!']
          ],
          tpr: 'Tap each card to reveal 1 finger at a time! Pairs tell the 3-finger story aloud, then write their favourite line on mini-whiteboards!'
        },
        {
          modeLabel: '3-Finger Story Strip #2 · Cairo Harvest Market',
          lines: [
            ['Finger 1 · Where did we go?', 'Last Saturday we went to the market.'],
            ['Finger 2 · What did we see?', 'We saw fresh harvest apples and a mirror.'],
            ['Finger 3 · What did we do?', 'We paid with shiny coins!']
          ],
          tpr: 'Hold up 3 fingers with your partner, act out paying with 3 shiny coins, and check capitals & full stops!'
        },
        {
          modeLabel: '3-Finger Story Strip #3 · Our Class Time Capsule',
          lines: [
            ['Finger 1 · What is it?', 'It is our class time capsule.'],
            ['Finger 2 · What is inside?', 'A photo and a toy are inside.'],
            ['Finger 3 · Why do we keep it?', 'It saves a happy memory for the future!']
          ],
          tpr: 'Pretend to lock your time capsule box and cheer for your partner’s 3-sentence story!'
        }
      ],
      speaking: [
        { text: 'It is a valuable golden painting.', clip: 'sp_g3_1' },
        { text: 'It was on the wall in the big museum.', clip: 'sp_g3_2' },
        { text: 'Yesterday it was missing, so the detectives found it!', clip: 'sp_g3_3' }
      ],
      exit: {
        starter: '1) It is a _______.  2) It was in the _______.  3) Yesterday _______!',
        lines: [
          { tag: 'Finger 1 · What?', prefix: 'It is a ', suffix: '.' },
          { tag: 'Finger 2 · Where?', prefix: 'It was in the ', suffix: '.' },
          { tag: 'Finger 3 · Action!', prefix: 'Yesterday ', suffix: '!' }
        ],
        wordBank: ['valuable painting', 'time capsule', 'golden mirror', 'museum', 'market', 'it was missing', 'I saw a pharaoh', 'a thief stole it'],
        bonus: 'Star Author Bonus: Add a 4th celebration sentence ("Everyone clapped and felt thankful!").',
        lanternFloorNote: 'Play Lantern Floor tonight to celebrate completing all 3 Week 1 Make-Up Missions!'
      }
    },

    g4: {
      label: 'Grade 4 (4A · 4B)',
      worldName: 'Wonderland Studio · 3-Point Answers & Picture Story Finale',
      bookBadge: 'Book pp. 84–87 & Units 1–5 Writing',
      bgImg: '../magic-book/art/bg_g4_stage.webp',
      videoSrc: '../season2/video/tv-intro.mp4',
      videoPoster: '../season2/video/tv-intro.webp',
      youtubeId: 'g7kK989HiRQ',
      youtubeTitle: 'Full-Sentence Q&A Warm-Up',
      setId: 's2-g4-makeup3',
      storyClip: 'story_g4',
      storyIntro: 'Welcome to our Make-Up Finale! Master the "Steal From the Question!" 3-point answer trick and write a calm 3-Finger Basketball Court Story!',
      storyBeats: [
        {
          title: '1. Magic Trick: Steal Words From the Question!',
          text: 'Cross out WHAT DOES — steal the subject! "What does a coach do?" → "A coach helps and teaches the team." (3 Points!)',
          tpr: 'TPR: Make a big X ("Cross out WHAT DOES!"), then blow a pretend coach whistle ("A coach helps the team!").'
        },
        {
          title: '2. "WHAT HAPPENED?" Always Needs a Past Action!',
          text: 'Never copy a random noun! "What happened to the ice?" → "The ice melted and changed to water."',
          tpr: 'TPR: Stand tall like an ice block, then slowly melt down ("The ice melted!").'
        },
        {
          title: '3. The 3-Finger Basketball Story (1 Line per Finger!)',
          text: 'Finger 1: It is a sunny basketball court. Finger 2: Two teams are playing. Finger 3: They throw the ball into the hoop!',
          tpr: 'TPR: Hold up 1, 2, 3 fingers, then jump-shoot a 3-pointer into the English HOOP / BASKET!'
        }
      ],
      qwItems: [
        { q: 'WHAT HAPPENED?', clue: '"What happened to the ice?" always asks for...', answer: 'A past action ("The ice melted.")', clip: 'qw_g4_1', options: ['A past action ("The ice melted.")', 'Just "Winter."', 'A country name', 'A person’s age'] },
        { q: 'WHAT DOES...?', clue: '"What does a coach do?" asks for...', answer: 'A habit/job ("A coach helps the team.")', clip: 'qw_g4_2', options: ['Just "Basketball."', 'A habit/job ("A coach helps the team.")', 'A time (yesterday)', 'A library shelf'] },
        { q: 'WHERE FROM?', clue: '"Where are you from?" wins 3 points with...', answer: 'I’m from Türkiye. I’m Turkish.', clip: 'qw_g4_3', options: ['Turkish.', 'Türkiye.', 'I’m from Türkiye. I’m Turkish.', 'Yes, I am.'] },
        { q: 'ENGLISH WORD!', clue: 'On the basketball court, players throw the ball into the...', answer: 'hoop / basket (100% English!)', clip: 'qw_g4_4', options: ['hoop / basket (100% English!)', 'shelf', 'swallow', 'ice'] },
        { q: '3 FINGERS!', clue: 'How do you write a 10-point Part F Picture Story with zero panic?', answer: '3 clear sentences (Place · Who · Action)', clip: 'qw_g4_5', options: ['1 single word', '3 clear sentences (Place · Who · Action)', 'No capitals', 'Copy the question'] }
      ],
      d2Questions: [
        {
          img: '../exam-week/media/words/coach.webp',
          examTag: 'Exam D2 #1 (does + do → -s)',
          qHtml: '<span class="cross-q">What does</span> <span class="steal-tag">a coach</span> <span class="cross-q">do</span>?',
          tip: 'Steal "A coach" and add an action verb with -s ("helps / trains")!',
          answer: 'A coach helps and teaches the team.',
          options: [
            { text: 'A coach helps and teaches the team.', tag: '3 PTS · Full Sentence' },
            { text: 'Basketball.', tag: '1 PT · One Word Only' },
            { text: 'On the sunny court.', tag: 'Place, Not Action' }
          ],
          shortLabel: 'A coach helps...',
          clip: 'd2_g4_1'
        },
        {
          img: '../exam-week/media/words/ice.webp',
          examTag: 'Exam D2 #2 (What happened?)',
          qHtml: '<span class="cross-q">What happened to</span> <span class="steal-tag">the ice</span>?',
          tip: 'Start with "The ice..." and tell the PAST action ("melted / cracked / changed to water")!',
          answer: 'The ice melted and changed to water.',
          options: [
            { text: 'Very cold winter.', tag: 'Fragment · No Verb' },
            { text: 'The ice melted and changed to water.', tag: '3 PTS · Full Sentence' },
            { text: 'Polar bear.', tag: 'Noun Only' }
          ],
          shortLabel: 'The ice melted...',
          clip: 'd2_g4_2'
        },
        {
          img: '../exam-week/media/words/turkey.webp',
          examTag: 'Exam D2 #3 (Country + Nationality)',
          qHtml: '<span class="cross-q">Where</span> <span class="steal-tag">are you from</span>?',
          tip: 'Turn "are you from" into "I’m from..." and add your nationality!',
          answer: 'I’m from Türkiye. I’m Turkish.',
          options: [
            { text: 'Turkish.', tag: '1 PT · One Word Only' },
            { text: 'Ten years old.', tag: 'Age, Not Place' },
            { text: 'I’m from Türkiye. I’m Turkish.', tag: '3 PTS · Full Sentence' }
          ],
          shortLabel: 'I’m from Türkiye...',
          clip: 'd2_g4_3'
        },
        {
          img: '../exam-week/media/words/rhythm.webp',
          examTag: 'Unit 5 Q&A (does + play → plays)',
          qHtml: '<span class="cross-q">What instrument does</span> <span class="steal-tag">Kenji play</span>?',
          tip: 'Steal "Kenji play", add -s ("plays"), and name the instrument!',
          answer: 'Kenji plays a loud drum in a band.',
          options: [
            { text: 'Kenji plays a loud drum in a band.', tag: '3 PTS · Full Sentence' },
            { text: 'Drum.', tag: '1 PT · One Word Only' },
            { text: 'He is from Japan.', tag: 'Answers Where, Not What' }
          ],
          shortLabel: 'Kenji plays a drum...',
          clip: 'd2_g4_4'
        },
        {
          img: '../exam-week/media/words/hibernate.webp',
          examTag: 'Why → "so they can survive"',
          qHtml: '<span class="cross-q">Why do</span> <span class="steal-tag">bears sleep in winter</span>?',
          tip: 'Steal "They sleep in winter..." and connect the reason with "so they can survive"!',
          answer: 'They sleep in winter so they can survive the cold.',
          options: [
            { text: 'Winter.', tag: '1 PT · One Word Only' },
            { text: 'They sleep in winter so they can survive the cold.', tag: '3 PTS · Full Sentence' },
            { text: 'In a green forest.', tag: 'Answers Where, Not Why' }
          ],
          shortLabel: 'so they can survive...',
          clip: 'd2_g4_5'
        },
        {
          img: '../exam-week/media/words/electric.webp',
          examTag: 'Unit 3 Clean Cars Q&A',
          qHtml: '<span class="cross-q">Why are</span> <span class="steal-tag">electric cars good</span>?',
          tip: 'Steal "Electric cars are..." → "Electric cars are clean and quiet."',
          answer: 'Electric cars are clean and do not make smoke.',
          options: [
            { text: 'Fast.', tag: '1 PT · One Word Only' },
            { text: 'At the station.', tag: 'Answers Where, Not Why' },
            { text: 'Electric cars are clean and do not make smoke.', tag: '3 PTS · Full Sentence' }
          ],
          shortLabel: 'Electric cars are clean...',
          clip: 'd2_g4_6'
        }
      ],
      pictureStory: {
        title: 'Exam Part F · The Basketball Court Match (10-Pt Story)',
        img: '../season2-lesson1-rescue/art/g4_hoop.jpg',
        isScenePhoto: true,
        examTag: 'Exam Part F · 3-Finger Story',
        steps: [
          {
            finger: 'Finger 1 · What place is it?',
            prompt: 'Name the place in clear English. Build Sentence 1:',
            answer: 'It is a sunny basketball court.',
            options: ['It is a sunny basketball court.', 'Very sleepy winter.', 'On the library shelves.'],
            clip: 'pf_g4_1'
          },
          {
            finger: 'Finger 2 · Who is playing?',
            prompt: 'Tell who is on the court right now. Build Sentence 2:',
            answer: 'Two teams are playing basketball together.',
            options: ['A loud drum.', 'Two teams are playing basketball together.', 'I’m from Germany.'],
            clip: 'pf_g4_2'
          },
          {
            finger: 'Finger 3 · What can they do?',
            prompt: 'Use the English word HOOP or BASKET! Build Sentence 3:',
            answer: 'They pass the ball and score in the hoop!',
            options: ['They pass the ball and score in the hoop!', 'The water changed to ice.', 'Quiet library.'],
            clip: 'pf_g4_3'
          }
        ]
      },
      handsOn: [
        {
          modeLabel: '3-Finger Story Strip #1 · Sunny Basketball Court',
          lines: [
            ['Finger 1 · Place', 'It is a sunny basketball court.'],
            ['Finger 2 · Who', 'Four children are playing on a team.'],
            ['Finger 3 · Action', 'They throw the ball into the hoop and win!']
          ],
          tpr: 'Tap each card to reveal 1 finger at a time! Pairs act out passing & shooting into the HOOP, then write 1 line on mini-whiteboards!'
        },
        {
          modeLabel: '3-Finger Story Strip #2 · Arctic Ice Rescue',
          lines: [
            ['Finger 1 · Weather', 'It was very cold in the Arctic.'],
            ['Finger 2 · What happened?', 'In spring, the thin ice cracked and melted!'],
            ['Finger 3 · Result', 'The polar bear swam safely to land.']
          ],
          tpr: 'Hold up 3 fingers with your partner, act out swimming to safety, and check capitals & full stops!'
        },
        {
          modeLabel: '3-Finger Story Strip #3 · Foley Sound Studio',
          lines: [
            ['Finger 1 · Place', 'We are in a quiet sound studio.'],
            ['Finger 2 · Who', 'Kenji claps a steady drum rhythm.'],
            ['Finger 3 · Comparison', 'The big drum is louder than the small bell!']
          ],
          tpr: 'Clap a 4-beat studio rhythm together and cheer for your partner’s 3-sentence story!'
        }
      ],
      speaking: [
        { text: 'It is a sunny outdoor basketball court.', clip: 'sp_g4_1' },
        { text: 'Two friendly teams are running and passing the ball.', clip: 'sp_g4_2' },
        { text: 'They throw the ball into the hoop and win together!', clip: 'sp_g4_3' }
      ],
      exit: {
        starter: '1) It is a _______.  2) Two teams are _______.  3) They score in the _______!',
        lines: [
          { tag: 'Finger 1 · Place', prefix: 'It is a ', suffix: '.' },
          { tag: 'Finger 2 · Who', prefix: 'Two teams are ', suffix: '.' },
          { tag: 'Finger 3 · Action!', prefix: 'They score in the ', suffix: '!' }
        ],
        wordBank: ['sunny basketball court', 'sound studio', 'playing basketball', 'working together', 'hoop', 'basket', 'the ice melted', 'A coach helps the team'],
        bonus: 'Star Author Bonus: Add a 4th sentence using SO ("They worked together, so they won the match!").',
        lanternFloorNote: 'Play Lantern Floor tonight to celebrate completing all 3 Week 1 Make-Up Missions!'
      }
    }
  },

  teacherGuide: {
    prep: [
      'Smartboard (1920×1080): open season2-makeup3-stories/index.html and pick G3 Egypt (3A/3B) or G4 Wonderland (4A/4B).',
      'Desks: mini-whiteboards + markers (or notebooks) and optional 4-up Printable 3-Sentence Story Exit Slips.',
      'Optional Print: printable-exit-slip.html (4 Story Strips/A4) or worksheet.html (1-page D2 & Part F Story sheet).',
      'Class Board open in a second tab to award Writing XP celebration at minute 33.'
    ],
    scripts: {
      qw: '“Hands on heads! Remember: a 1-word answer gets 1 point, a FULL sentence wins 3 points! Team captains, tap!” (2 min)',
      video: '“Magic Trick time! Cross out the question word with your arms, then scoop the words inside the question to start your answer!” (6 min)',
      storylab: '“First, spot the 3-Point Full Sentence in Exam D2! Then switch to 3-Finger Picture Story — 1 calm sentence per finger builds a 10-point story!” (6 min)',
      game3d: '“Sprint Race 3D! Pick the 3-point full sentence over the 1-word trap in set s2-g3-makeup3 / s2-g4-makeup3 to sprint across the finish line!” (7 min)',
      handson: '“3-Finger Story Strips! Tap Finger 1, Finger 2, Finger 3 on the board, tell the story in pairs, and write your favourite sentence on mini-whiteboards!” (5 min)',
      speak: '“Author’s Star Chair Showdown! Read all 3 story lines aloud as a team so Emberwing, Aquafind, Sparktail, and Florasprout cheer!” (4 min)',
      exit: '“Quiet 5-minute 3-Sentence Story Strip! Write your 3 short lines using the starters and Word Bank. Tick Capital, Spaces, and Full Stop for +10 Writing XP!” (5 min)'
    },
    profiles: [
      'Oral-strong, paper-blocked: Have them hold up 3 fingers and say their 3 short lines aloud first (5 seconds), then write 1 finger-line at a time.',
      'New / developing baseline pupils: Keep the 1-2-3 starters & Word Bank ON; reward any complete 1–2 sentence story with full Writing XP.',
      'Strong finishers (4B & top 3A/4A): Challenge them to add the 4th Star Author Bonus sentence linked with "so" or "because".'
    ]
  }
};
