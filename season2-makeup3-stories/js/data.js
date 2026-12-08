/* Season 2 Make-Up Mission 3 Data — Speaking-First 35-Min Smartboard Lesson (Grades 3 & 4)
   "Steal From the Question!" 3-Point Q&A & 3-Sentence Picture Story Finale.
   100% English, zero MEB textbook references, zero public blame, zero pupil names. */
window.MAKEUP3_DATA = {
  teams: [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', mascot: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', mascot: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', mascot: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', mascot: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ],

  speakingModes: [
    { icon: '📣', label: 'Whole Class Shout!', tip: 'Everyone stands up and says the 3-point full sentence together!' },
    { icon: '🤝', label: 'Partner Say!', tip: 'Turn to your partner and say the full sentence twice!' },
    { icon: '🎤', label: 'Team Captain Says It!', tip: 'Active team captain speaks clearly, then the team echoes!' }
  ],

  rewardReminder: '🌟 Earn +10 Speaking & Writing XP toward our Weekly Class Reward (Terrace / Speaking Room / Movie Day)!',
  rewardShort: '🌟 +10 XP → Weekly Class Reward (Terrace / Speaking Room / Movie Day)',

  grades: {
    g3: {
      label: 'Grade 3 (3A · 3B)',
      worldName: 'Ancient Egypt · 3-Point Answers & Picture Story Finale',
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Ancient Egypt',
      objectives: [
        'I can steal words from a question to speak a 3-point full sentence.',
        'I can tell & write a 3-Finger Picture Story (What · Where · What happened!).'
      ],
      videoClip: '../season2/video/walkout-tunnel.mp4',
      videoTitle: 'Ancient Egypt · Lantern Island Finale Clip',
      bgImg: '../magic-book/art/bg_g3_garden_dig.webp',
      setId: 's2-g3-makeup3',
      storyClip: 'story_g3',

      /* Block 1: Storybook Speaking Hook (ZERO Veo autoplay!) */
      hook: {
        sceneImg: '../magic-book/art/bg_g3_garden_dig.webp',
        charImg: '../magic-book/art/c_g3_jannah.webp',
        propImg: '../magic-book/art/o_g3_timecapsule.webp',
        headline: '“Steal From the Question!” 3-Point Speaking Hook',
        storyPrompt: 'Welcome to our Lantern Island Finale! Cross out the question word, steal the gold words inside the question to win 3 points, then tell a 3-Finger Picture Story!',
        leftColTitle: '1-WORD TRAP (1 Pt)',
        rightColTitle: '3-POINT FULL SENTENCE (3 Pts!)',
        contrasts: [
          { trap: 'Painting.',     full: 'Yesterday I SAW a valuable painting.',   speak: 'Yesterday I saw a valuable painting.' },
          { trap: 'Music.',        full: 'My favourite subject is Music.',         speak: 'My favourite subject is Music.' },
          { trap: 'Market.',       full: 'She WENT to the market and museum.',     speak: 'She went to the market and the museum.' },
          { trap: 'Türkiye.',      full: 'I am from Türkiye. I am Turkish.',       speak: 'I am from Türkiye. I am Turkish.' }
        ],
        chants: [
          {
            badge: 'Chant 1 · Steal the Words!',
            line: 'Cross out WHAT — steal the words! My favourite subject IS Music!',
            tpr: 'Make a big X with your arms ("Cross out WHAT!"), then scoop words to your chest!'
          },
          {
            badge: 'Chant 2 · DID + SEE = SAW!',
            line: 'DID plus SEE turns into SAW! Yesterday I SAW a valuable painting!',
            tpr: 'Put binoculars to your eyes and shout "DID + SEE = SAW!"'
          },
          {
            badge: 'Chant 3 · 3-Finger Story!',
            line: 'Finger 1: It is a painting. Finger 2: It was in the museum. Finger 3: Yesterday it was missing!',
            tpr: 'Hold up 1, 2, 3 fingers proudly — three short clean sentences win all 10 points!'
          }
        ]
      },

      /* Block 2: Question Words & 3-Point Rule Sprint (Teacher-Paced) */
      qwItems: [
        { q: 'DID + SEE = ?', clue: '"What DID you SEE yesterday?" changes SEE into...', answer: 'SAW ("Yesterday I saw...")', clip: 'qw_g3_1', options: ['SAW ("Yesterday I saw...")', 'SEES', 'SEEING', 'TO SEE'] },
        { q: '3 POINTS!', clue: 'How do you win all 3 points on a question?', answer: 'Speak & write a FULL sentence (Capital + Verb + .)', clip: 'qw_g3_2', options: ['Say just 1 word ("Music")', 'Speak & write a FULL sentence (Capital + Verb + .)', 'Copy the question mark', 'Leave it blank'] },
        { q: 'WHAT DOES IT DO?', clue: '"What does your machine do?" asks for...', answer: 'An action ("My machine cleans my room.")', clip: 'qw_g3_3', options: ['An action ("My machine cleans my room.")', 'A birthday month', 'A country name', 'Just "Machine."'] },
        { q: 'WHERE DID SHE GO?', clue: '"Where did Lucy go on Saturday?" asks for...', answer: 'She went to the market and museum.', clip: 'qw_g3_4', options: ['Coins.', 'Saturday.', 'She went to the market and museum.', 'Yes, she did.'] },
        { q: '3 FINGERS!', clue: 'How many short sentences make a calm 10-point Picture Story?', answer: '3 short sentences (What · Where · What happened)', clip: 'qw_g3_5', options: ['3 short sentences (What · Where · What happened)', '1 single word', '20 long lines', 'No full stops'] }
      ],

      /* Block 3A: 3-Point Q&A Lab + 3-Stage Speaking Ladder */
      d2Questions: [
        {
          img: '../exam-week/media/words/saw.webp',
          examTag: 'Q1 · did + see → saw',
          qHtml: '<span class="cross-q">What did</span> <span class="steal-tag">you see yesterday</span>?',
          tip: 'Steal "yesterday", turn "you" into "I", and merge DID + SEE → SAW!',
          answer: 'Yesterday I saw a valuable painting.',
          pairPrompt: 'Partner A asks "What did you see yesterday?" → Partner B answers in a full sentence!',
          soloChallenge: '1v1 Challenge: Say what YOU saw yesterday in 1 full sentence without looking!',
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
          examTag: 'Q2 · Steal 3 Words!',
          qHtml: '<span class="cross-q">What</span> <span class="steal-tag">is your favourite subject</span>?',
          tip: 'Steal "favourite subject is" right out of the question!',
          answer: 'My favourite subject is Music.',
          pairPrompt: 'Ask your partner: "What is your favourite subject?" → Answer with a full sentence!',
          soloChallenge: '1v1 Challenge: Name YOUR real favourite school subject in a 3-point sentence!',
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
          examTag: 'Q3 · does + verb → -s',
          qHtml: '<span class="cross-q">What does</span> <span class="steal-tag">your machine do</span>?',
          tip: 'Start with "My machine..." and add an action verb with -s ("cleans / helps")!',
          answer: 'My machine cleans my room.',
          pairPrompt: 'Tell your partner what your dream machine does ("My machine ___s...").',
          soloChallenge: '1v1 Challenge: Invent a funny machine action using -s ("My machine makes pizza!")!',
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
          examTag: 'Q4 · did + go → went',
          qHtml: '<span class="cross-q">Where did</span> <span class="steal-tag">Lucy go on Saturday</span>?',
          tip: 'DID + GO turns into WENT! Start with "She went to..."',
          answer: 'She went to the market and the museum.',
          pairPrompt: 'Partner A asks "Where did Lucy go?" → Partner B answers with WENT!',
          soloChallenge: '1v1 Challenge: Tell where YOU went last weekend ("Last Saturday I went to...")!',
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
          examTag: 'Q5 · Country & Nationality',
          qHtml: '<span class="cross-q">Where</span> <span class="steal-tag">are you from</span>?',
          tip: 'Turn "are you from" into "I am from..." + add your nationality!',
          answer: 'I am from Türkiye. I am Turkish.',
          pairPrompt: 'Ask your partner "Where are you from?" → Answer with BOTH country & nationality!',
          soloChallenge: '1v1 Challenge: Say both sentences loudly and clearly with proud posture!',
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
          examTag: 'Q6 · When = Time Answer',
          qHtml: '<span class="cross-q">When</span> <span class="steal-tag">is your birthday</span>?',
          tip: 'Steal "birthday is" → "My birthday is in summer."',
          answer: 'My birthday is in summer.',
          pairPrompt: 'Ask your partner "When is your birthday?" → Answer with "My birthday is in..."!',
          soloChallenge: '1v1 Challenge: Say your real birthday month or season in a 3-point sentence!',
          options: [
            { text: 'Summer.', tag: '1 PT · One Word Only' },
            { text: 'My birthday is in summer.', tag: '3 PTS · Full Sentence' },
            { text: 'A big cake.', tag: 'Thing, Not Time' }
          ],
          shortLabel: 'My birthday is...',
          clip: 'd2_g3_6'
        }
      ],

      /* Block 3B: 3-Finger Picture Story + 3-Stage Speaking Ladder */
      pictureStory: {
        title: '3-Finger Picture Story · The Missing Museum Painting',
        img: '../season2-lesson1-rescue/art/g3_museum.jpg',
        isScenePhoto: true,
        examTag: '3-Finger Story · 10-Pt Target',
        steps: [
          {
            finger: 'Finger 1 · What is it?',
            prompt: 'Look at the picture frame. Build Sentence 1:',
            answer: 'It is a valuable painting.',
            pairPrompt: 'Hold up Finger 1 and tell your partner what it is!',
            soloChallenge: '1v1 Challenge: Point to the museum art and say Finger 1 clearly!',
            options: ['It is a valuable painting.', 'In the market.', 'Eight years old.'],
            clip: 'pf_g3_1'
          },
          {
            finger: 'Finger 2 · Where was it?',
            prompt: 'Tell where the painting hung. Build Sentence 2:',
            answer: 'It was on the wall in the museum.',
            pairPrompt: 'Hold up Finger 2 and tell your partner where it was!',
            soloChallenge: '1v1 Challenge: Say Finger 1 + Finger 2 together in one smooth breath!',
            options: ['Apples and coins.', 'It was on the wall in the museum.', 'My favourite subject.'],
            clip: 'pf_g3_2'
          },
          {
            finger: 'Finger 3 · What happened?',
            prompt: 'Tell the exciting mystery! Build Sentence 3:',
            answer: 'Yesterday it was missing, because a thief stole it!',
            pairPrompt: 'Hold up all 3 fingers and tell the whole mystery story to your partner!',
            soloChallenge: '1v1 Challenge: Perform all 3 sentences like a TV detective!',
            options: ['Yesterday it was missing, because a thief stole it!', 'Blue and yellow.', 'Thank you for food.'],
            clip: 'pf_g3_3'
          }
        ]
      },

      /* Block 4: Live 1 vs 1 Speaking Battle (Speak BEFORE Reveal!) */
      speakingBattles: [
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/saw.webp',
          clues: ['What did you see?', 'Yesterday', 'I + SAW', 'a valuable painting'],
          answer: 'Yesterday I saw a valuable painting.',
          hint: 'Cross out "What did" → DID + SEE turns into SAW!',
          clip: 'd2_g3_1'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/music.webp',
          clues: ['What is your favourite subject?', 'My favourite subject', 'is', 'Music'],
          answer: 'My favourite subject is Music.',
          hint: 'Steal "favourite subject is" right from the question!',
          clip: 'd2_g3_2'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/machine.webp',
          clues: ['What does your machine do?', 'My machine', 'clean → cleans', 'my room'],
          answer: 'My machine cleans my room.',
          hint: 'Use -s after "My machine" → cleans!',
          clip: 'd2_g3_3'
        },
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/museum.webp',
          clues: ['Where did Lucy go?', 'She', 'did + go → WENT', 'to the market & museum'],
          answer: 'She went to the market and the museum.',
          hint: 'DID + GO turns into WENT!',
          clip: 'd2_g3_4'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../season2-lesson1-rescue/art/g3_museum.jpg',
          clues: ['Finger 1: It is...', 'Finger 2: It was in...', 'Finger 3: Yesterday...'],
          answer: 'It is a valuable golden painting. It was on the wall in the big museum. Yesterday it was missing, so the detectives found it!',
          hint: 'Hold up 1, 2, 3 fingers — 1 calm sentence per finger!',
          clip: 'sp_g3_3'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/turkey.webp',
          clues: ['Where are you from?', 'I am from...', 'I am...'],
          answer: 'I am from Türkiye. I am Turkish.',
          hint: 'Country = Türkiye · Nationality = Turkish!',
          clip: 'd2_g3_5'
        }
      ],

      /* Block 6: Off-Screen 3-Finger Story Strips & Author's Star Chair */
      handsOn: [
        {
          modeLabel: '3-Finger Story Strip #1 · The Museum Painting',
          lines: [
            ['Finger 1 · What is it?', 'It is a valuable painting.'],
            ['Finger 2 · Where was it?', 'It was in the museum.'],
            ['Finger 3 · What happened?', 'Yesterday it was missing!']
          ],
          tpr: 'Tap each card to reveal 1 finger at a time! Pairs tell the 3-finger story aloud, then 1 volunteer takes the Author’s Star Chair!'
        },
        {
          modeLabel: '3-Finger Story Strip #2 · Cairo Harvest Market',
          lines: [
            ['Finger 1 · Where did we go?', 'Last Saturday we went to the market.'],
            ['Finger 2 · What did we see?', 'We saw fresh harvest apples and a mirror.'],
            ['Finger 3 · What did we do?', 'We paid with shiny coins!']
          ],
          tpr: 'Hold up 3 fingers with your partner, act out paying with 3 shiny coins, and cheer on the Star Chair!'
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

      /* Block 7: Exit Story Strip */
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
      seasonContext: 'Season 2 · Lantern Island · Week 1 · Wonderland Studio',
      objectives: [
        'I can turn questions into 3-point full sentences (A coach… / The ice melted!).',
        'I can tell & write a 3-Finger Picture Story (Place · Who · Action!).'
      ],
      videoClip: '../season2/video/tv-intro.mp4',
      videoTitle: 'Wonderland Studio · Lantern Island Finale Clip',
      bgImg: '../magic-book/art/bg_g4_stage.webp',
      setId: 's2-g4-makeup3',
      storyClip: 'story_g4',

      /* Block 1: Storybook Speaking Hook (ZERO Veo autoplay!) */
      hook: {
        sceneImg: '../magic-book/art/bg_g4_stage.webp',
        charImg: '../magic-book/art/c_g4_lina.webp',
        propImg: '../magic-book/art/o_g4_soundprops.webp',
        headline: '“Steal From the Question!” 3-Point Speaking Hook',
        storyPrompt: 'Welcome to our Wonderland Finale! Cross out the question word, steal the subject to win all 3 points, then tell a calm 3-Finger Basketball Court Story!',
        leftColTitle: '1-WORD TRAP (1 Pt)',
        rightColTitle: '3-POINT FULL SENTENCE (3 Pts!)',
        contrasts: [
          { trap: 'Basketball.',    full: 'A coach HELPS and teaches the team.',    speak: 'A coach helps and teaches the team.' },
          { trap: 'Cold winter.',   full: 'The ice MELTED and changed to water.',   speak: 'The ice melted and changed to water.' },
          { trap: 'Drum.',          full: 'Kenji PLAYS a loud drum in a band.',     speak: 'Kenji plays a loud drum in a band.' },
          { trap: 'Turkish.',       full: 'I’m from Türkiye. I’m Turkish.',         speak: 'I am from Türkiye. I am Turkish.' }
        ],
        chants: [
          {
            badge: 'Chant 1 · Steal the Subject!',
            line: 'Cross out WHAT DOES — steal A COACH! A coach HELPS and teaches the team!',
            tpr: 'Make a big X ("Cross out WHAT DOES!"), then blow a pretend coach whistle!'
          },
          {
            badge: 'Chant 2 · What Happened?',
            line: 'WHAT HAPPENED needs a PAST action! The ice MELTED and changed to water!',
            tpr: 'Stand tall like an ice block, then slowly melt down ("The ice melted!")'
          },
          {
            badge: 'Chant 3 · 3-Finger Court Story!',
            line: 'Finger 1: It is a sunny court. Finger 2: Two teams are playing. Finger 3: They score in the HOOP!',
            tpr: 'Hold up 1, 2, 3 fingers, then jump-shoot a 3-pointer into the English HOOP!'
          }
        ]
      },

      /* Block 2: Question Words & 3-Point Rule Sprint */
      qwItems: [
        { q: 'WHAT HAPPENED?', clue: '"What happened to the ice?" always asks for...', answer: 'A past action ("The ice melted.")', clip: 'qw_g4_1', options: ['A past action ("The ice melted.")', 'Just "Winter."', 'A country name', 'A person’s age'] },
        { q: 'WHAT DOES...?', clue: '"What does a coach do?" asks for...', answer: 'A habit/job ("A coach helps the team.")', clip: 'qw_g4_2', options: ['Just "Basketball."', 'A habit/job ("A coach helps the team.")', 'A time (yesterday)', 'A library shelf'] },
        { q: 'WHERE FROM?', clue: '"Where are you from?" wins 3 points with...', answer: 'I’m from Türkiye. I’m Turkish.', clip: 'qw_g4_3', options: ['Turkish.', 'Türkiye.', 'I’m from Türkiye. I’m Turkish.', 'Yes, I am.'] },
        { q: 'ENGLISH WORD!', clue: 'On the basketball court, players throw the ball into the...', answer: 'hoop / basket (100% English!)', clip: 'qw_g4_4', options: ['hoop / basket (100% English!)', 'shelf', 'swallow', 'ice'] },
        { q: '3 FINGERS!', clue: 'How do you build a 10-point Picture Story with zero panic?', answer: '3 clear sentences (Place · Who · Action)', clip: 'qw_g4_5', options: ['1 single word', '3 clear sentences (Place · Who · Action)', 'No capitals', 'Copy the question'] }
      ],

      /* Block 3A: 3-Point Q&A Lab + 3-Stage Speaking Ladder */
      d2Questions: [
        {
          img: '../exam-week/media/words/coach.webp',
          examTag: 'Q1 · does + do → -s',
          qHtml: '<span class="cross-q">What does</span> <span class="steal-tag">a coach</span> <span class="cross-q">do</span>?',
          tip: 'Steal "A coach" and add an action verb with -s ("helps / trains")!',
          answer: 'A coach helps and teaches the team.',
          pairPrompt: 'Partner A asks "What does a coach do?" → Partner B answers with -s!',
          soloChallenge: '1v1 Challenge: Tell what a coach or teacher does in a 3-point sentence!',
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
          examTag: 'Q2 · What happened?',
          qHtml: '<span class="cross-q">What happened to</span> <span class="steal-tag">the ice</span>?',
          tip: 'Start with "The ice..." and tell the PAST action ("melted / cracked / changed to water")!',
          answer: 'The ice melted and changed to water.',
          pairPrompt: 'Partner A asks "What happened to the ice?" → Partner B answers with MELTED!',
          soloChallenge: '1v1 Challenge: Act out melting and say the full past-tense sentence clearly!',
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
          examTag: 'Q3 · Country + Nationality',
          qHtml: '<span class="cross-q">Where</span> <span class="steal-tag">are you from</span>?',
          tip: 'Turn "are you from" into "I’m from..." and add your nationality!',
          answer: 'I’m from Türkiye. I’m Turkish.',
          pairPrompt: 'Ask your partner "Where are you from?" → Answer with BOTH sentences!',
          soloChallenge: '1v1 Challenge: Say your country and nationality loudly with zero hesitation!',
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
          examTag: 'Q4 · does + play → plays',
          qHtml: '<span class="cross-q">What instrument does</span> <span class="steal-tag">Kenji play</span>?',
          tip: 'Steal "Kenji play", add -s ("plays"), and name the instrument!',
          answer: 'Kenji plays a loud drum in a band.',
          pairPrompt: 'Partner A asks about Kenji → Partner B answers with PLAYS!',
          soloChallenge: '1v1 Challenge: Say what instrument YOU or a friend plays ("My friend plays...")!',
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
          examTag: 'Q5 · Why → "so they can survive"',
          qHtml: '<span class="cross-q">Why do</span> <span class="steal-tag">bears sleep in winter</span>?',
          tip: 'Steal "They sleep in winter..." and connect the reason with "so they can survive"!',
          answer: 'They sleep in winter so they can survive the cold.',
          pairPrompt: 'Partner A asks "Why do bears sleep in winter?" → Partner B uses SO!',
          soloChallenge: '1v1 Challenge: Speak the full SO sentence in one smooth breath!',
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
          examTag: 'Q6 · Clean Cars Q&A',
          qHtml: '<span class="cross-q">Why are</span> <span class="steal-tag">electric cars good</span>?',
          tip: 'Steal "Electric cars are..." → "Electric cars are clean and do not make smoke."',
          answer: 'Electric cars are clean and do not make smoke.',
          pairPrompt: 'Tell your partner why electric cars are good for our planet!',
          soloChallenge: '1v1 Challenge: Give a 3-point reason why electric cars help the Earth!',
          options: [
            { text: 'Fast.', tag: '1 PT · One Word Only' },
            { text: 'At the station.', tag: 'Answers Where, Not Why' },
            { text: 'Electric cars are clean and do not make smoke.', tag: '3 PTS · Full Sentence' }
          ],
          shortLabel: 'Electric cars are clean...',
          clip: 'd2_g4_6'
        }
      ],

      /* Block 3B: 3-Finger Picture Story + 3-Stage Speaking Ladder */
      pictureStory: {
        title: '3-Finger Picture Story · The Basketball Court Match',
        img: '../season2-lesson1-rescue/art/g4_hoop.jpg',
        isScenePhoto: true,
        examTag: '3-Finger Story · 10-Pt Target',
        steps: [
          {
            finger: 'Finger 1 · What place is it?',
            prompt: 'Name the place in clear English. Build Sentence 1:',
            answer: 'It is a sunny basketball court.',
            pairPrompt: 'Hold up Finger 1 and tell your partner the place!',
            soloChallenge: '1v1 Challenge: Point to the court and say Finger 1 loudly!',
            options: ['It is a sunny basketball court.', 'Very sleepy winter.', 'On the library shelves.'],
            clip: 'pf_g4_1'
          },
          {
            finger: 'Finger 2 · Who is playing?',
            prompt: 'Tell who is on the court right now. Build Sentence 2:',
            answer: 'Two teams are playing basketball together.',
            pairPrompt: 'Hold up Finger 2 and tell your partner who is playing!',
            soloChallenge: '1v1 Challenge: Say Finger 1 + Finger 2 together cleanly!',
            options: ['A loud drum.', 'Two teams are playing basketball together.', 'I’m from Germany.'],
            clip: 'pf_g4_2'
          },
          {
            finger: 'Finger 3 · What can they do?',
            prompt: 'Use the English word HOOP or BASKET! Build Sentence 3:',
            answer: 'They pass the ball and score in the hoop!',
            pairPrompt: 'Hold up all 3 fingers and tell the whole basketball story to your partner!',
            soloChallenge: '1v1 Challenge: Perform all 3 sentences like a live sports announcer!',
            options: ['They pass the ball and score in the hoop!', 'The water changed to ice.', 'Quiet library.'],
            clip: 'pf_g4_3'
          }
        ]
      },

      /* Block 4: Live 1 vs 1 Speaking Battle (Speak BEFORE Reveal!) */
      speakingBattles: [
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/coach.webp',
          clues: ['What does a coach do?', 'A coach', 'help → helps', 'the team'],
          answer: 'A coach helps and teaches the team.',
          hint: 'Steal "A coach" and add -s to the verb (helps / teaches)!',
          clip: 'd2_g4_1'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../exam-week/media/words/ice.webp',
          clues: ['What happened to the ice?', 'The ice', 'melt → MELTED', 'changed to water'],
          answer: 'The ice melted and changed to water.',
          hint: '"What happened?" always needs a PAST verb (melted)!',
          clip: 'd2_g4_2'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/rhythm.webp',
          clues: ['What does Kenji play?', 'Kenji', 'play → PLAYS', 'a loud drum'],
          answer: 'Kenji plays a loud drum in a band.',
          hint: 'Steal "Kenji", add -s (plays), and name the drum!',
          clip: 'd2_g4_4'
        },
        {
          mode: '⚔️ 1 vs 1 Duel',
          img: '../exam-week/media/words/hibernate.webp',
          clues: ['Why do bears sleep?', 'They sleep in winter', 'SO', 'survive the cold'],
          answer: 'They sleep in winter so they can survive the cold.',
          hint: 'Connect the reason with "so they can survive"!',
          clip: 'd2_g4_5'
        },
        {
          mode: '📣 Whole Team Chorus',
          img: '../season2-lesson1-rescue/art/g4_hoop.jpg',
          clues: ['Finger 1: Place', 'Finger 2: Two teams...', 'Finger 3: ...in the HOOP!'],
          answer: 'It is a sunny outdoor basketball court. Two friendly teams are running and passing the ball. They throw the ball into the hoop and win together!',
          hint: 'Use 100% English HOOP / BASKET on Finger 3!',
          clip: 'sp_g4_3'
        },
        {
          mode: '🎤 Captain Challenge',
          img: '../exam-week/media/words/electric.webp',
          clues: ['Why are electric cars good?', 'Electric cars are...', 'no smoke'],
          answer: 'Electric cars are clean and do not make smoke.',
          hint: 'Steal "Electric cars are..." to start your 3-point sentence!',
          clip: 'd2_g4_6'
        }
      ],

      /* Block 6: Off-Screen 3-Finger Story Strips & Author's Star Chair */
      handsOn: [
        {
          modeLabel: '3-Finger Story Strip #1 · Sunny Basketball Court',
          lines: [
            ['Finger 1 · Place', 'It is a sunny basketball court.'],
            ['Finger 2 · Who', 'Four children are playing on a team.'],
            ['Finger 3 · Action', 'They throw the ball into the hoop and win!']
          ],
          tpr: 'Tap each card to reveal 1 finger at a time! Pairs act out shooting into the HOOP, then 1 volunteer takes the Author’s Star Chair!'
        },
        {
          modeLabel: '3-Finger Story Strip #2 · Arctic Ice Rescue',
          lines: [
            ['Finger 1 · Weather', 'It was very cold in the Arctic.'],
            ['Finger 2 · What happened?', 'In spring, the thin ice cracked and melted!'],
            ['Finger 3 · Result', 'The polar bear swam safely to land.']
          ],
          tpr: 'Hold up 3 fingers with your partner, act out swimming to safety, and cheer on the Star Chair!'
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

      /* Block 7: Exit Story Strip */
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
      'Smartboard (1920×1080 or 1366×768): open season2-makeup3-stories/index.html and pick G3 Egypt (3A/3B) or G4 Wonderland (4A/4B).',
      'Desks: mini-whiteboards + markers (or notebooks) and optional 4-up Printable 3-Sentence Story Exit Slips.',
      'Optional Print: printable-exit-slip.html (4 Story Strips/A4) or worksheet.html (1-page 3-Point Q&A & Story sheet).',
      'Class Board open in a second tab to award Writing XP toward the Weekly Class Target (Terrace / Speaking Room / Movie Day).'
    ],
    scripts: {
      hook: '“Stand up! Cross out the question word with your arms, scoop the gold words, and shout the 3-point sentence! Optional Story Clip button is in the top right.” (5 min)',
      qw: '“Hands on heads! Remember: a 1-word answer gets 1 point, a FULL sentence wins 3 points! Team captains, tap, then class repeats!” (3 min)',
      storylab: '“First, spot the 3-Point Full Sentence and climb the 3-Stage Speaking Ladder (Whole Class → Pair → Solo)! Then switch to 3-Finger Picture Story!” (8 min)',
      battle: '“1 vs 1 Speaking Battle! Look at the 3D picture and clue tiles — SPEAK the full sentence BEFORE I tap Reveal!” (5 min)',
      game3d: '“Sprint Race 3D! Tap Open Full Screen in New Tab or play right here. Say the 3-point full sentence aloud, tap it, and race to the finish!” (5 min)',
      handson: '“3-Finger Story Strips & Author’s Star Chair! Tap Finger 1, 2, 3, rehearse in pairs with the 30s/60s timer, then cheer each team on the Star Chair!” (5 min)',
      exit: '“Quiet 4-minute 3-Sentence Story Strip! Speak your 3 lines to a partner first, then write them with Capital, Spaces, and Full Stop for +10 Writing XP!” (4 min)'
    },
    profiles: [
      'Oral-strong, paper-blocked: Have them hold up 3 fingers and say their 3 short lines aloud first (5 seconds), then write 1 finger-line at a time.',
      'New / developing baseline pupils: Keep the 1-2-3 starters & Word Bank ON; reward any complete 1–2 sentence story with full Writing XP.',
      'Strong finishers (4B & top 3A/4A): Challenge them to add the 4th Star Author Bonus sentence linked with "so" or "because".'
    ]
  }
};
