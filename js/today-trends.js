/* ============================================================================
   LANTERN KIDS DAILY — LIVING INTERACTIVE CLASSROOM MAGAZINE (A1 · G3–G4)
   Dedicated break-time & free-time English magazine inside the Today page:
   - Editorial Masthead + Buzz Stars Counter + Scrolling Fun-Fact Ticker
   - Interactive Cover Story Spread (Pixar 3D covers, clickable talking A1
     dictionary words, Read Aloud narrator, live reactions & 1-tap Mini-Quiz!)
   - Live Smartboard "Would You Rather?" Class Voting Bar (4 topics, live %)
   - 60-Second Break Challenge Spinner + Built-In Countdown Timer + Web Audio
   - Curated Shelf: Clean Viral Songs, Kid-Safe TikTok Clips, A1 Kid News & Lab
   - Full-Screen 4-Meter Smartboard Magazine Reader Modal (Esc to close)
   ============================================================================ */
(function (root) {
  'use strict';

  var ISSUE = 'Issue #20 · Unit 1 Special';
  var UPDATED = '20 Dec 2026';
  var DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/1muQ0NPef6fkP2aoua6-uSgZvKn0MnUDx';

  var LISTEN_SONGS = [
    { id: 's-lantern', title: 'Light the Lantern! (Full Sung Anthem)', sub: 'Original Studio Vocals · Sing Together!', img: 'season2/art/bg_great_lantern.webp', src: 'season2/audio/music/lf_song.mp3' },
    { id: 's-g3u1',    title: 'G3 Unit 1: Clara\'s Inventor Chant', sub: 'Ava & Andrew Hosts · Clap & Sing!', img: 'games/unit1-studio/art/u1_g3_story_plan.webp', src: 'games/unit1-studio/audio/u1_g3_song.mp3' },
    { id: 's-g4u1',    title: 'G4 Unit 1: Wake Up Your Brain Chant', sub: 'Ava & Andrew Hosts · Wonderland Beat!', img: 'games/unit1-studio/art/u1_g4_wonderland_door.webp', src: 'games/unit1-studio/audio/u1_g4_song.mp3' },
    { id: 's-karaoke', title: 'Light the Lantern (Karaoke Instrumental)', sub: 'Sing your own class verses!', img: 'season2/art/bg_tv_studio.webp', src: 'season2/audio/music/lf_song_instrumental.mp3' },
    { id: 's-meadow',  title: 'Golden Meadow Fair (Calm Reading Music)', sub: 'Play softly during silent reading or drawing!', img: 'assets/buzz/cover_wildlife.webp', src: 'season2/audio/music/lf_theme_loop.mp3' },
    { id: 's-picnic',  title: 'Carousel Workshop Beat (Upbeat Studio)', sub: 'Happy background music for partner work!', img: 'assets/buzz/cover_studio.webp', src: 'season2/audio/music/lf_walkout_loop.mp3' }
  ];
  var jukeAudio = null, jukeId = '';

  var TICKER_FACTS = [
    'FUN FACT: Octopuses have THREE hearts and blue blood!',
    'WORD OF THE DAY: UNBELIEVABLE — try using it in a sentence!',
    'SPACE WOW: A new 3D map of the Milky Way found trillions of stars!',
    'QUICK SPEAK: Name 3 winter words in 5 seconds!',
    'ROBOT NEWS: Soft silicone robots can glow brightly when they wiggle!',
    'CHALLENGE: Swap "Good!" for "Brilliant!" or "Fantastic!" today!'
  ];

  var CATS = [
    { id: 'all',    label: 'All Magazine' },
    { id: 'news',   label: 'Kid News (A1)' },
    { id: 'songs',  label: 'Songs & Dance' },
    { id: 'tiktok', label: 'TikTok & Clips' },
    { id: 'sparks', label: 'Interactive Lab' }
  ];

  var ITEMS = [
    /* ---- UNIT 1 PIXAR CINEMA + GOOGLE DRIVE DIRECT PLAY ---- */
    {
      id: 'u1-g3-cinema',
      featured: true,
      cat: 'news',
      badge: 'Unit 1 Video · Drive + Offline',
      grade: 'Grade 3 · Unit 1',
      img: 'games/unit1-studio/art/u1_g3_story_plan.webp',
      title: 'Watch Now: Clara\'s Clever Robot Workshop (Pixar Trailer!)',
      hook: 'Watch Clara draw her blueprint, test her wild cleaning robot, and tidy her room — plays directly here AND saved to your Google Drive!',
      story: [
        'First, Clara draws a clever blueprint plan. Next, she snaps on rolling wheels and a soft broom!',
        'Watch the 21-second animated Pixar trailer directly inside The Buzz, then jump into the 3-round touch-drag workshop game!'
      ],
      vocab: [
        { w: 'invent', def: 'make something brand new for the first time' },
        { w: 'plan', def: 'drawings and steps before you build' },
        { w: 'tidy', def: 'clean and neat with everything in place' },
        { w: 'improve', def: 'make an idea work even better' }
      ],
      quiz: {
        q: 'What does Clara draw FIRST before building her robot?',
        opts: ['A mud bucket', 'A clever blueprint plan', 'Giant soap bubbles'],
        ans: 1
      },
      ask: 'What would YOU invent to tidy your room? -> "First I would invent..."',
      localVideo: 'games/unit1-studio/video/u1_g3_intro.mp4',
      driveId: '1GKoZ8i0On6WuuTsKzkbbKZ5DYK28UzIg',
      playLabel: 'Watch Video Here',
      localRoute: 'games/unit1-studio/index.html?grade=3',
      localBtn: 'Open G3 Studio'
    },
    {
      id: 'u1-g4-cinema',
      featured: true,
      cat: 'news',
      badge: 'Unit 1 Video · Drive + Offline',
      grade: 'Grade 4 · Unit 1',
      img: 'games/unit1-studio/art/u1_g4_wonderland_door.webp',
      title: 'Watch Now: Wake Up Your Brain & Alice\'s Golden Door!',
      hook: 'Today the sleepy Brain tried to quit — until Alice opened the tiny golden Wonderland door! Watch directly here or from your Google Drive!',
      story: [
        'Every time you read a story, your brain lobes wake up for a real workout so you can visualize magical worlds!',
        'Watch the animated Pixar trailer right inside The Buzz, then open the interactive Kids E-Magazine!'
      ],
      vocab: [
        { w: 'visualize', def: 'paint a moving movie inside your mind' },
        { w: 'lobes', def: 'different working zones inside your brain' },
        { w: 'workout', def: 'exercise that makes your brain stronger' },
        { w: 'journey', def: 'an exciting trip through a magical world' }
      ],
      quiz: {
        q: 'What wakes up your brain lobes and makes pathways faster?',
        opts: ['Taking a nap all day', 'Reading exciting books', 'Throwing a toy mallet'],
        ans: 1
      },
      ask: 'What do you visualize behind Alice\'s golden door? -> "Behind the door, I visualize..."',
      localVideo: 'games/unit1-studio/video/u1_g4_intro.mp4',
      driveId: '1OUA9Wik_kwm6oQRtEJG54-L__Sr8Sw9r',
      playLabel: 'Watch Video Here',
      localRoute: 'games/unit1-studio/index.html?grade=4',
      localBtn: 'Open G4 Studio'
    },
    /* ---- HEADLINE KID NEWS (FEATURED COVER STORIES WITH DIRECT BUZZ VIDEOS!) ---- */
    {
      id: 'news-soft-robots',
      featured: true,
      cat: 'news',
      badge: 'Robot News · Watch Direct',
      grade: 'G3–G4 · A1',
      img: 'assets/buzz/cover_robots.webp',
      title: 'Scientists Built Glowing "Soft" Robots Like an Octopus!',
      hook: 'Engineers created squishy silicone robots that glow brightly when they bend and wiggle — with zero heavy metal parts! Watch the Buzz video right here!',
      story: [
        'Most robots are made of hard metal and loud motors. Now, clever scientists built a brand-new kind of "soft" robot made from squishy, flexible silicone.',
        'Inside the robot are tiny glowing fibers. Whenever the robot bends or waves its arms, it lights up in bright cyan and coral colours — without needing heavy wires!',
        'Engineers say these gentle octopus robots could one day help doctors, explore deep oceans, and pick up delicate objects without breaking them.'
      ],
      vocab: [
        { w: 'flexible',   def: 'able to bend easily without breaking' },
        { w: 'glow',       def: 'to shine softly with warm light' },
        { w: 'octopus',    def: 'a clever sea animal with 8 arms' },
        { w: 'engineer',   def: 'a person who designs and builds machines' }
      ],
      quiz: {
        q: 'What makes these new soft robots special?',
        opts: ['They are made of heavy stone', 'They bend smoothly and glow with light', 'They can only swim in hot lava'],
        ans: 1
      },
      ask: 'What would your glowing soft robot help you do? -> "My robot would help me..."',
      localVideo: 'assets/buzz/video/buzz_robots.mp4',
      playLabel: 'Watch Video Here'
    },
    {
      id: 'news-galaxy-map',
      featured: true,
      cat: 'news',
      badge: 'Space News · Watch Direct',
      grade: 'G3–G4 · A1',
      img: 'assets/buzz/cover_galaxy.webp',
      title: 'A Giant 3D Map Shows Trillions of Hidden Stars in Our Galaxy!',
      hook: 'A powerful space telescope built the biggest 3D map of the Milky Way ever created — watch our narrated Space Short directly inside The Buzz!',
      story: [
        'For years, astronomers used a special space observatory called Gaia to watch our sky every single day.',
        'Scientists just shared an amazing 3D map of our Milky Way galaxy! It shows where billions of stars live, how fast they move, and which planets orbit nearby.',
        'Young astronomers around the world can now zoom through our cosmic neighbourhood like a real spaceship map!'
      ],
      vocab: [
        { w: 'galaxy',    def: 'a giant city of billions of stars in space' },
        { w: 'telescope', def: 'a tool that helps us see faraway stars' },
        { w: 'hidden',    def: 'secret or not easy to see at first' },
        { w: 'orbit',     def: 'to travel in a circle around a star or planet' }
      ],
      quiz: {
        q: 'What did the Gaia space telescope help scientists build?',
        opts: ['A giant pizza oven', 'A 3D map of our Milky Way galaxy', 'An underground subway train'],
        ans: 1
      },
      ask: 'If you had a spaceship, which planet would you visit? -> "I would visit... because..."',
      localVideo: 'assets/buzz/video/buzz_galaxy.mp4',
      playLabel: 'Watch Video Here'
    },
    {
      id: 'news-animal-bots',
      featured: true,
      cat: 'news',
      badge: 'Animal News · Watch Direct',
      grade: 'G3–G4 · A1',
      img: 'assets/buzz/cover_wildlife.webp',
      title: 'Undercover Penguin Robots Help Scientists Protect Wildlife!',
      hook: 'Nature engineers built cute solar-powered robot penguins with tiny cameras — watch the animated Buzz Nature Short right here!',
      story: [
        'Wild animals get shy when humans walk too close with big cameras. So nature scientists invented a brilliant idea: undercover animal robots!',
        'This cute baby-penguin robot rolls softly on tiny snow treads and charges using a mini solar panel on its back.',
        'Real penguins walk right up to say hello! That helps scientists check their health and protect icy habitats around the world.'
      ],
      vocab: [
        { w: 'undercover', def: 'working in disguise to blend in' },
        { w: 'solar',      def: 'powered by bright sunlight' },
        { w: 'protect',    def: 'to keep someone or something safe' },
        { w: 'wildlife',   def: 'wild animals living free in nature' }
      ],
      quiz: {
        q: 'Why do scientists use a robot penguin instead of walking close?',
        opts: ['So real penguins stay calm and unafraid', 'Because penguins love video games', 'To race down ski slopes'],
        ans: 0
      },
      ask: 'Which animal robot would you invent? -> "I would invent a robot... because..."',
      localVideo: 'assets/buzz/video/buzz_penguins.mp4',
      playLabel: 'Watch Video Here'
    },

    /* ---- CLEAN VIRAL SONGS & DANCE BREAKS ---- */
    {
      id: 'song-hot-to-go',
      cat: 'songs',
      badge: 'Viral Song · 3 min',
      grade: 'G3–G4',
      img: 'assets/buzz/cover_studio.webp',
      title: 'KIDZ BOP — HOT TO GO! (Clean Letter-Spelling Dance)',
      hook: 'Spell giant letters in the air with your arms! Massive favourite for 8–10 year olds — pure classroom rhythm & alphabet energy.',
      story: [
        'Stand up behind your chair and get both arms ready! Every time the chorus plays, spell the letters big and bold in the air.',
        'After the song stops, challenge a partner to spell their favourite English word in the air while you guess it!'
      ],
      vocab: [
        { w: 'spell',  def: 'to say or make each letter of a word' },
        { w: 'rhythm', def: 'a strong, steady musical beat' },
        { w: 'chorus', def: 'the catchy part of a song that repeats' },
        { w: 'energy', def: 'power to move, dance, and shine' }
      ],
      ask: 'Which letter move was the funniest? -> "My favourite move was..."',
      localVideo: 'season2/video/tv-intro.mp4',
      ytId: 'xaRNvJLWT0E',
      playLabel: 'Play Video Here'
    },
    {
      id: 'song-freeze-dance',
      cat: 'songs',
      badge: 'Brain Break · 3 min',
      grade: 'G3–G4',
      img: 'season2-winter-speaking/art/g4_hero_weekend.webp',
      title: 'Winter Freeze Dance Challenge · Classroom Movement Break',
      hook: 'Follow the beat, jump over snowy obstacles, and FREEZE like a statue when the music stops! Zero chaos, 100% smiles.',
      story: [
        'Watch the screen carefully — jump, duck, and dance to the beat!',
        'When FREEZE flashes, hold your funniest winter statue pose and tell the class: "I froze like a giant snowman!"'
      ],
      vocab: [
        { w: 'freeze',  def: 'to stop completely like a statue' },
        { w: 'dodge',   def: 'to move quickly out of the way' },
        { w: 'balance', def: 'to stay steady without falling over' },
        { w: 'statue',  def: 'a figure that stands completely still' }
      ],
      ask: 'What pose did you freeze in? -> "I froze like a..."',
      localVideo: 'season2/video/walkout-tunnel.mp4',
      ytId: '2UcZWXvgMZE',
      playLabel: 'Play Video Here'
    },
    {
      id: 'song-dynamite',
      cat: 'songs',
      badge: 'Sing-Along · 3 min',
      grade: 'G3–G4',
      img: 'season2/art/bg_tv_studio.webp',
      title: 'Clean Classroom Pop: Can’t Stop the Feeling! Sing-Along',
      hook: 'Bright, clean lyric sing-alongs so students read and sing real English lines aloud together directly on the smartboard.',
      story: [
        'Turn the smartboard into a mini concert stage! Follow the English lyrics on screen and spot action verbs as you sing.',
        'Bonus round: Pause the song and ask teams to shout ONE English word they heard three times!'
      ],
      vocab: [
        { w: 'shine',   def: 'to glow brightly like a star' },
        { w: 'lyrics',  def: 'the written words of a song' },
        { w: 'feeling', def: 'an emotion like happy or excited' },
        { w: 'stage',   def: 'the platform where singers perform' }
      ],
      ask: 'Which English word did you sing loudest? -> "I sang the word..."',
      localVideo: 'season2/video/launch-intro.mp4',
      ytId: 'ru0K8uYEZWw',
      playLabel: 'Play Video Here'
    },

    /* ---- KID-SAFE SHORT CLIPS & DRIVE CINEMA ---- */
    {
      id: 'tt-science-wow',
      cat: 'tiktok',
      badge: 'Short Clip · 1 min',
      grade: 'G3–G4',
      img: 'assets/buzz/cover_robots.webp',
      title: '30-Second Classroom Science: Pause & Predict Magic!',
      hook: 'Play right here on the smartboard — hit PAUSE halfway through and ask the class to predict what happens next in English!',
      story: [
        'Play the clip directly inside the Buzz Cinema below and hit PAUSE halfway through!',
        'Ask teams: "What will happen next?" Students answer: "I think it will bubble / freeze / turn blue!" Then press PLAY to see who was right!'
      ],
      vocab: [
        { w: 'experiment', def: 'a fun science test to see what happens' },
        { w: 'predict',    def: 'to guess what will happen next' },
        { w: 'melt',       def: 'to turn from solid ice into water' },
        { w: 'bubble',     def: 'tiny round pockets of air rising up' }
      ],
      ask: 'What happened in the clip? -> "First it bubbled, then it changed colour!"',
      localVideo: 'season2/video/mystery-intro.mp4',
      ytId: '4MHn9Q5NtdY',
      playLabel: 'Play Video Here'
    },
    {
      id: 'tt-english-riddles',
      cat: 'tiktok',
      badge: 'Riddle Clip · 2 min',
      grade: 'G3–G4',
      img: 'season2-winter-speaking/art/g3_hero_market.webp',
      title: '5-Second English Picture & Brain Riddles (Live Cinema)',
      hook: 'Fast countdown riddle video directly inside Buzz — teams race the clock to shout a full 3-point English sentence!',
      story: [
        'Watch the riddle clip together right inside the Buzz Cinema player.',
        'Before the timer hits zero, teams raise their hands and answer in a FULL sentence — never a 1-word answer!'
      ],
      vocab: [
        { w: 'riddle',  def: 'a clever word puzzle with a fun answer' },
        { w: 'clue',    def: 'a helpful hint that solves a mystery' },
        { w: 'timer',   def: 'a clock that counts down seconds' },
        { w: 'solve',   def: 'to find the right answer' }
      ],
      ask: 'Can you beat the clock? -> "I think the answer is... because..."',
      localVideo: 'season2/video/tv-intro.mp4',
      ytId: '6lK0m_fH23U',
      playLabel: 'Play Video Here'
    },
    {
      id: 'tt-animal-dubbing',
      cat: 'tiktok',
      badge: 'Dubbing Clip · 3 min',
      grade: 'G3–G4',
      img: 'season2/art/bg_tv_studio.webp',
      title: 'Funny Talking Animals -> Live Smartboard Voice Dubbing!',
      hook: 'Mute the inline video clip right here and let pairs invent hilarious English voices — or jump into Voice Actor Showdown!',
      story: [
        'Step 1: Play the inline animal clip below and press MUTE.',
        'Step 2: Two students become the live voice actors on the smartboard! Or launch our built-in Voice Actor Showdown!'
      ],
      vocab: [
        { w: 'dubbing',   def: 'recording your own funny voice over a video' },
        { w: 'whisper',   def: 'to speak very quietly' },
        { w: 'shout',     def: 'to speak loudly with big energy' },
        { w: 'character', def: 'a person or animal in a story' }
      ],
      ask: 'What is the animal saying? -> "Hey! Give me my snack right now!"',
      localVideo: 'season2/video/launch-intro.mp4',
      ytId: 'EQ1HKCYJM5U',
      playLabel: 'Play Video Here',
      localRoute: 'voice-actor-showdown/index.html',
      localBtn: 'Voice Showdown'
    },

    /* ---- INTERACTIVE BREAK LAB ---- */
    {
      id: 'spark-slingshot-break',
      cat: 'sparks',
      badge: 'Live Arcade · 3 min',
      grade: 'G3–G4',
      img: 'games/slingshot2d/art/bg_valley.webp',
      title: 'Break-Time Arena: 1 Fast Round of Lantern Slingshot Pro!',
      hook: 'Reward great break-time English with 1 shot per team using students’ real full-body avatars, Shop gear & 4 independent fortresses!',
      story: [
        'Each team picks their Hero Power (Dash, Split, Bomb, or Slam) and Shop Gear (Phoenix Wings, Royal Crown, Lantern Aura, or Knight Helm).',
        'Before pulling the slingshot, the shooter says ONE full English sentence about their shot!'
      ],
      vocab: [
        { w: 'launch',   def: 'to send something flying through the air' },
        { w: 'fortress', def: 'a strong castle tower built from blocks' },
        { w: 'target',   def: 'the goal you are aiming to hit' },
        { w: 'victory',  def: 'winning a challenge or race' }
      ],
      ask: 'Report your shot! -> "I launched my hero and smashed the icy tower!"',
      localRoute: 'games/slingshot2d/index.html?mode=arcade',
      localBtn: 'Play Slingshot Pro'
    },
    {
      id: 'spark-motion-break',
      cat: 'sparks',
      badge: 'Body Move · 3 min',
      grade: 'G3–G4',
      img: 'assets/buzz/cover_studio.webp',
      title: 'Stand Up & Move: 1 Quick Round of Lantern Motion Arena!',
      hook: 'Wave your hands in front of the smartboard camera to slice floating English words and catch glowing lanterns during free time!',
      story: [
        'Pick two volunteers to stand in front of the webcam and get ready to move!',
        'The whole class cheers and reads every floating English word aloud as the players slice them!'
      ],
      vocab: [
        { w: 'slice',  def: 'to swipe quickly through the air' },
        { w: 'catch',  def: 'to grab something before it falls' },
        { w: 'camera', def: 'a lens that sees your body move' },
        { w: 'cheer',  def: 'to clap and encourage your teammates' }
      ],
      ask: 'Which word was hardest to catch? -> "The fastest word was..."',
      localRoute: 'games/motion-arena/index.html',
      localBtn: 'Open Motion Arena'
    },
    {
      id: 'spark-word-power',
      cat: 'sparks',
      badge: 'Word Upgrade · 1 min',
      grade: 'G3–G4',
      img: 'assets/buzz/cover_galaxy.webp',
      title: 'Word Upgrade Challenge: Ban "Good!" -> Say "UNBELIEVABLE!"',
      hook: 'Make "good" and "nice" secret forbidden words for 5 minutes! Every time a student upgrades to "brilliant", "fantastic", or "unbelievable", cheer!',
      story: [
        'Write GOOD on the board and cross it out with a smile!',
        'Every time someone wants to describe a song, game, or snack, they must pick a Power Word: Brilliant · Fantastic · Unbelievable · Extraordinary!'
      ],
      vocab: [
        { w: 'brilliant',     def: 'super bright, clever, or awesome' },
        { w: 'fantastic',     def: 'wonderful and super exciting' },
        { w: 'unbelievable',  def: 'so amazing it feels like magic' },
        { w: 'extraordinary', def: 'very special and better than usual' }
      ],
      ask: 'Upgrade this sentence! -> "Our winter game was unbelievable!"'
    }
  ];

  var POLLS = [
    {
      q: 'Would You Rather...',
      a: 'Sleep in a Cozy Igloo',
      b: 'Ride a Giant Penguin',
      frame: 'I would rather ___ because ___.'
    },
    {
      q: 'Would You Rather...',
      a: 'Own a Glowing Octopus Robot',
      b: 'Wear a Flying Rocket Jetpack',
      frame: 'I would pick ___ because ___.'
    },
    {
      q: 'Would You Rather...',
      a: 'Talk to Every Wild Animal',
      b: 'Explore a Brand-New Planet',
      frame: 'I would choose ___ because ___.'
    },
    {
      q: 'Would You Rather...',
      a: 'Have Snow Days All Winter',
      b: 'Have Sunny Beach Days All Year',
      frame: 'I prefer ___ because ___.'
    }
  ];

  var BREAK_SPINS = [
    { title: 'Freeze Like a Glowing Robot!',     tip: 'Dance for 10 seconds, then freeze like a squishy robot and say: "I am a glowing robot!"' },
    { title: '5-Second Word Chain!',             tip: 'Start with SNOW -> W... -> next pupil says an English word starting with the last letter!' },
    { title: 'Spell HOT TO GO in the Air!',      tip: 'Stand up and draw giant H-O-T-T-O-G-O letters with both arms while chanting aloud!' },
    { title: 'Mute Animal Voice Dubbing!',       tip: 'Pick 2 students to act like a hungry penguin & a sleepy bear talking in English!' },
    { title: 'Whisper -> Normal -> SHOUT!',      tip: 'Say "This break is unbelievable!" first in a tiny whisper, then normal, then stadium cheer!' },
    { title: '3-Clue Mystery Animal!',           tip: 'One student gives 3 clues ("It is grey. It swims. It lives on ice.") — class guesses in a full sentence!' },
    { title: 'Word Upgrade Sprint!',             tip: 'Say 3 cooler English words instead of "GOOD" before the 60-second timer ends!' },
    { title: '1-Shot Slingshot Bonus!',          tip: 'Pick one star speaker to take a bonus slingshot shot in Lantern Slingshot Pro!' }
  ];

  /* ---- Live State ---- */
  var state = {
    cat: 'all',
    heroIdx: 0,
    stars: 0,
    pollIdx: 0,
    votesA: 0,
    votesB: 0,
    quizSolved: {},
    reactions: {},     // id -> { woah: 0, fun: 0, mind: 0 }
    activeDef: null,   // { w, def }
    spinIdx: 0,
    spinning: false,
    timerSec: 60,
    timerRunning: false,
    timerHandle: null,
    readerId: null
  };

  /* ---- Polyphonic Web Audio Micro-Feedback (Zero Harsh Beeps!) ---- */
  var actx = null;
  function playTone(freqs, dur, type, vol, stag) {
    try {
      if (!actx) {
        var AC = root.AudioContext || root.webkitAudioContext;
        if (AC) actx = new AC();
      }
      if (!actx) return;
      if (actx.state === 'suspended') actx.resume().catch(function () {});
      var now = actx.currentTime;
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'triangle';
        o.frequency.setValueAtTime(f, now + i * (stag || 0.045));
        g.gain.setValueAtTime(0.001, now + i * (stag || 0.045));
        g.gain.linearRampToValueAtTime(vol || 0.12, now + i * (stag || 0.045) + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * (stag || 0.045) + (dur || 0.25));
        o.connect(g); g.connect(actx.destination);
        o.start(now + i * (stag || 0.045));
        o.stop(now + i * (stag || 0.045) + (dur || 0.25) + 0.04);
      });
    } catch (e) {}
  }
  function sfxWin()  { playTone([523.25, 659.25, 783.99, 1046.5], 0.34, 'triangle', 0.13, 0.055); }
  function sfxSoft() { playTone([246.94, 220.0], 0.26, 'sine', 0.10, 0.08); }
  function sfxPop()  { playTone([587.33, 880.0], 0.14, 'sine', 0.09, 0.025); }
  function sfxTick() { playTone([740], 0.045, 'triangle', 0.07, 0); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function speakText(text) {
    if (!text || !root.speechSynthesis) return;
    try {
      root.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1.05;
      root.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function stopSpeak() {
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {}
  }

  var CUSTOM_KEY = 'eaa_buzz_custom_v1';
  function loadCustomItems() {
    try {
      var raw = localStorage.getItem(CUSTOM_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveCustomItems(arr) {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr || [])); } catch (e) {}
  }
  function allItems() {
    return loadCustomItems().concat(ITEMS);
  }
  function parseVideoLink(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var dm = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/.exec(s) || /[?&]id=([a-zA-Z0-9_-]{10,})/.exec(s);
    if (dm) return { driveId: dm[1] };
    var ym = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/.exec(s);
    if (ym) return { ytId: ym[1] };
    if (/^[a-zA-Z0-9_-]{20,}$/.test(s)) return { driveId: s };
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return { ytId: s };
    return null;
  }

  function featuredList() {
    return allItems().filter(function (x) { return x.featured; });
  }

  function findItem(id) {
    var list = allItems();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function reactState(id) {
    if (!state.reactions[id]) state.reactions[id] = { woah: 0, fun: 0, mind: 0 };
    return state.reactions[id];
  }

  function addStars(n) {
    state.stars += n;
    var el = document.getElementById('mag-stars-num');
    if (el) {
      el.textContent = String(state.stars);
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }
  }

  function iconSvg(name) {
    var d = {
      songs:  '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
      tiktok: '<rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 16 12 10 15 10 9"/>',
      news:   '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M10 6h8"/><path d="M10 10h8"/><path d="M10 14h4"/>',
      sparks: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      vol:    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
      book:   '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      star:   '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      ext:    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
      spin:   '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'
    };
    return '<svg class="mg-ic" viewBox="0 0 24 24">' + (d[name] || d.sparks) + '</svg>';
  }

  /* ---- Cover Story Interactive Spread ---- */
  function renderCoverHtml() {
    var feats = featuredList();
    var it = feats[state.heroIdx % feats.length];
    var rx = reactState(it.id);
    var solved = !!state.quizSolved[it.id];

    var vocabHtml = (it.vocab || []).map(function (v) {
      return '<button type="button" class="mg-vocab" onclick="TodayTrends.defineWord(\'' + esc(v.w) + '\',\'' + esc(v.def) + '\')">' +
        iconSvg('vol') + '<span>' + esc(v.w) + '</span></button>';
    }).join('');

    var defHtml = state.activeDef
      ? '<div class="mg-def-box"><b>' + esc(state.activeDef.w) + ':</b> ' + esc(state.activeDef.def) + '</div>'
      : '<div class="mg-def-box hint">Tap any teal word above to hear it &amp; see its A1 meaning!</div>';

    var quizHtml = '';
    if (it.quiz) {
      quizHtml = '<div class="mg-quiz">' +
        '<div class="mg-quiz-q">' + iconSvg('star') + '<span>Quick Brain Check (+5 Buzz Stars): ' + esc(it.quiz.q) + '</span></div>' +
        '<div class="mg-quiz-opts">' +
          it.quiz.opts.map(function (opt, idx) {
            var cls = 'mg-qbtn' + (solved && idx === it.quiz.ans ? ' ok' : '');
            return '<button type="button" class="' + cls + '" onclick="TodayTrends.answerQuiz(\'' + esc(it.id) + '\',' + idx + ',this)">' + esc(opt) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    return '<div class="mg-cover np-today-card">' +
      '<div class="mg-cover-media">' +
        '<img src="' + esc(it.img) + '" alt="' + esc(it.title) + '" decoding="async">' +
        '<span class="mg-seal">COVER STORY · ' + (state.heroIdx % feats.length + 1) + ' / ' + feats.length + '</span>' +
        '<div class="mg-reacts">' +
          '<button type="button" class="mg-rx" onclick="TodayTrends.react(\'' + esc(it.id) + '\',\'woah\')">Woah <b>' + rx.woah + '</b></button>' +
          '<button type="button" class="mg-rx" onclick="TodayTrends.react(\'' + esc(it.id) + '\',\'fun\')">Cool <b>' + rx.fun + '</b></button>' +
          '<button type="button" class="mg-rx" onclick="TodayTrends.react(\'' + esc(it.id) + '\',\'mind\')">Mind Blown <b>' + rx.mind + '</b></button>' +
        '</div>' +
      '</div>' +
      '<div class="mg-cover-body">' +
        '<div class="mg-cover-meta">' +
          '<span class="mg-pill-cat">' + iconSvg(it.cat) + '<span>' + esc(it.badge) + '</span></span>' +
          '<span class="mg-pill-grade">' + esc(it.grade) + '</span>' +
          '<button type="button" class="mg-next-cover" onclick="TodayTrends.nextCover()">Next Cover Story →</button>' +
        '</div>' +
        '<h3 class="mg-cover-title">' + esc(it.title) + '</h3>' +
        '<p class="mg-cover-hook">' + esc(it.hook) + '</p>' +
        '<div class="mg-vocab-row">' + vocabHtml + '</div>' +
        defHtml +
        quizHtml +
        '<div class="mg-cover-acts">' +
          '<button type="button" class="mg-btn mg-btn-gold" onclick="TodayTrends.speak(\'' + esc(it.id) + '\')">' + iconSvg('vol') + '<span>Read Aloud</span></button>' +
          '<button type="button" class="mg-btn mg-btn-teal" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\')">' + iconSvg('book') + '<span>Big Screen Reader</span></button>' +
          (it.url ? '<a class="mg-btn mg-btn-ivory" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + iconSvg('ext') + '<span>' + esc(it.btn) + '</span></a>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---- Live Smartboard Widgets: Poll + 60-Second Break Spinner ---- */
  function renderWidgetsHtml() {
    var poll = POLLS[state.pollIdx % POLLS.length];
    var total = state.votesA + state.votesB;
    var pctA = total ? Math.round((state.votesA / total) * 100) : 50;
    var pctB = total ? (100 - pctA) : 50;

    var brk = BREAK_SPINS[state.spinIdx % BREAK_SPINS.length];
    var mm = Math.floor(state.timerSec / 60);
    var ss = ('0' + (state.timerSec % 60)).slice(-2);

    return '<div class="mg-widgets">' +
      /* Live Would-You-Rather Class Poll */
      '<div class="mg-widget mg-poll">' +
        '<div class="mg-w-head">' +
          '<div><span class="mg-w-kicker">LIVE CLASS VOTE · SPEAKING DEBATE</span><h4 class="mg-w-title">' + esc(poll.q) + '</h4></div>' +
          '<div class="mg-w-mini-btns">' +
            '<button type="button" class="mg-mini-btn" onclick="TodayTrends.resetPoll()">Reset</button>' +
            '<button type="button" class="mg-mini-btn teal" onclick="TodayTrends.nextPoll()">Next Poll →</button>' +
          '</div>' +
        '</div>' +
        '<div class="mg-poll-grid">' +
          '<button type="button" class="mg-vote-btn pink" onclick="TodayTrends.vote(\'a\')">' +
            '<span class="mg-v-lbl">OPTION A</span>' +
            '<strong>' + esc(poll.a) + '</strong>' +
            '<span class="mg-v-count">' + state.votesA + (state.votesA === 1 ? ' vote (' : ' votes (') + pctA + '%)</span>' +
          '</button>' +
          '<button type="button" class="mg-vote-btn blue" onclick="TodayTrends.vote(\'b\')">' +
            '<span class="mg-v-lbl">OPTION B</span>' +
            '<strong>' + esc(poll.b) + '</strong>' +
            '<span class="mg-v-count">' + state.votesB + (state.votesB === 1 ? ' vote (' : ' votes (') + pctB + '%)</span>' +
          '</button>' +
        '</div>' +
        '<div class="mg-bar" aria-label="Live poll split">' +
          '<div class="mg-bar-a" style="width:' + pctA + '%"></div>' +
          '<div class="mg-bar-b" style="width:' + pctB + '%"></div>' +
        '</div>' +
        '<div class="mg-frame"><b>3-Point Speaking Frame:</b> "' + esc(poll.frame) + '"</div>' +
      '</div>' +

      /* 60-Second Break Challenge Spinner + Countdown */
      '<div class="mg-widget mg-spinner">' +
        '<div class="mg-w-head">' +
          '<div><span class="mg-w-kicker">INSTANT 2-MINUTE BRAIN BREAK</span><h4 class="mg-w-title">Classroom Challenge Spinner</h4></div>' +
          '<span class="mg-timer-pill' + (state.timerRunning ? ' live' : '') + '" id="mg-timer-readout">' + mm + ':' + ss + '</span>' +
        '</div>' +
        '<div class="mg-spin-stage' + (state.spinning ? ' spinning' : '') + '" id="mg-spin-stage">' +
          '<div class="mg-spin-title">' + esc(brk.title) + '</div>' +
          '<p class="mg-spin-tip">' + esc(brk.tip) + '</p>' +
        '</div>' +
        '<div class="mg-spin-acts">' +
          '<button type="button" class="mg-btn mg-btn-gold" onclick="TodayTrends.spinBreak()">' + iconSvg('spin') + '<span>Spin a Break!</span></button>' +
          '<button type="button" class="mg-btn mg-btn-teal" onclick="TodayTrends.toggleTimer()"><span>' + (state.timerRunning ? 'Pause Timer' : 'Start 60s Timer') + '</span></button>' +
          '<button type="button" class="mg-btn mg-btn-ivory" onclick="TodayTrends.resetTimer()">Reset</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---- Magazine Cards Shelf (Direct In-Platform Cinema & Reader — Zero External Bounce) ---- */
  function renderCardsHtml(cat) {
    var src = allItems();
    var list = cat === 'all' ? src : src.filter(function (x) { return x.cat === cat; });
    return list.map(function (it) {
      var wordsHtml = (it.vocab || []).map(function (v) {
        return '<button type="button" class="mg-chip-w" onclick="TodayTrends.defineWord(\'' + esc(v.w) + '\',\'' + esc(v.def) + '\')" title="' + esc(v.def) + '">' + esc(v.w) + '</button>';
      }).join('');
      var hasVid = !!(it.driveId || it.ytId || it.localVideo);
      var acts = '<button type="button" class="mg-cbtn ' + (hasVid ? 'gold' : 'teal') + '" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\')">' +
        (hasVid ? esc(it.playLabel || 'Play Video Here') : 'Read Page Here') + '</button>' +
        '<button type="button" class="mg-cbtn" onclick="TodayTrends.speak(\'' + esc(it.id) + '\')">Listen</button>';
      if (it.localRoute) {
        acts += '<a class="mg-cbtn teal" href="' + esc(it.localRoute) + '">' + esc(it.localBtn || 'Launch') + '</a>';
      }
      if (it.isCustom) {
        acts += '<button type="button" class="mg-cbtn" onclick="TodayTrends.removeDriveVideo(\'' + esc(it.id) + '\')">Remove</button>';
      }
      return '<article class="mg-card mg-cat-' + esc(it.cat) + '">' +
        '<div class="mg-card-img" style="cursor:pointer" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\')">' +
          '<img src="' + esc(it.img || 'season2/art/bg_tv_studio.webp') + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">' +
          '<span class="mg-card-badge">' + iconSvg(it.cat) + '<span>' + esc(it.badge) + '</span></span>' +
          '<span class="mg-card-grade">' + esc(it.grade) + '</span>' +
        '</div>' +
        '<div class="mg-card-body">' +
          '<h3 class="mg-card-title">' + esc(it.title) + '</h3>' +
          '<p class="mg-card-hook">' + esc(it.hook) + '</p>' +
          '<div class="mg-card-words">' + wordsHtml + '</div>' +
          '<div class="mg-card-ask"><b>Ask the Class:</b> ' + esc(it.ask) + '</div>' +
          '<div class="mg-card-acts">' + acts + '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderCinemaHtml(it, mode) {
    if (mode === 'drive' && it.driveId) {
      return '<div class="mg-cinema-box"><iframe src="https://drive.google.com/file/d/' + encodeURIComponent(it.driveId) + '/preview" allow="autoplay; fullscreen" allowfullscreen title="' + esc(it.title) + '"></iframe></div>';
    }
    if (mode === 'yt' && it.ytId) {
      return '<div class="mg-cinema-box"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(it.ytId) + '?rel=0&modestbranding=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen title="' + esc(it.title) + '"></iframe></div>';
    }
    if (mode === 'local' && it.localVideo) {
      return '<div class="mg-cinema-box"><video id="mg-local-vid" controls playsinline poster="' + esc(it.img || '') + '" src="' + esc(it.localVideo) + '"></video></div>';
    }
    return '<div class="mg-modal-hero"><img src="' + esc(it.img || 'season2/art/bg_tv_studio.webp') + '" alt="' + esc(it.title) + '"></div>';
  }

  /* ---- Full-Screen 4-Meter Smartboard Cinema & Interactive Magazine Modal ---- */
  function openReader(id, forcedMode) {
    var it = findItem(id);
    if (!it) return;
    state.readerId = id;
    sfxPop();
    var old = document.getElementById('mg-reader-modal');
    if (old) old.remove();

    var hasVid = !!(it.driveId || it.ytId || it.localVideo);
    var mode = forcedMode || (it.driveId ? 'drive' : (it.ytId ? 'yt' : (it.localVideo ? 'local' : 'image')));
    var rx = reactState(it.id);
    var paras = (it.story || [it.hook]).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var vocab = (it.vocab || []).map(function (v) {
      return '<button type="button" class="mg-vocab lg" onclick="TodayTrends.defineWord(\'' + esc(v.w) + '\',\'' + esc(v.def) + '\')">' +
        iconSvg('vol') + '<span>' + esc(v.w) + '</span><em>' + esc(v.def) + '</em></button>';
    }).join('');

    var sourceSwitch = '';
    if (hasVid) {
      sourceSwitch = '<div class="mg-src-bar">' +
        (it.driveId ? '<button type="button" class="mg-cbtn' + (mode === 'drive' ? ' teal' : '') + '" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\',\'drive\')">Google Drive Player</button>' : '') +
        (it.ytId ? '<button type="button" class="mg-cbtn' + (mode === 'yt' ? ' teal' : '') + '" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\',\'yt\')">Direct Video Player</button>' : '') +
        (it.localVideo ? '<button type="button" class="mg-cbtn' + (mode === 'local' ? ' teal' : '') + '" onclick="TodayTrends.openReader(\'' + esc(it.id) + '\',\'local\')">Offline Classroom Clip</button>' : '') +
        '<label class="mg-cbtn gold" style="cursor:pointer">Play MP4 From Flash Disk<input type="file" accept="video/*,.mp4,.webm" style="display:none" onchange="TodayTrends.loadLocalVideo(this)"></label>' +
      '</div>';
    }

    var wrap = document.createElement('div');
    wrap.id = 'mg-reader-modal';
    wrap.className = 'mg-modal-back';
    wrap.innerHTML =
      '<div class="mg-modal-sheet" role="dialog" aria-modal="true" aria-label="' + esc(it.title) + '">' +
        '<div class="mg-modal-top">' +
          '<span class="mg-pill-cat">' + iconSvg(it.cat) + '<span>LANTERN KIDS DAILY · ' + esc(it.badge) + '</span></span>' +
          '<button type="button" class="mg-close-btn" onclick="TodayTrends.closeReader()">Close ✕</button>' +
        '</div>' +
        '<div id="mg-cinema-slot">' + renderCinemaHtml(it, mode) + '</div>' +
        sourceSwitch +
        '<h2 class="mg-modal-title">' + esc(it.title) + '</h2>' +
        '<div class="mg-modal-story">' + paras + '</div>' +
        '<div class="mg-modal-vocab-grid">' + vocab + '</div>' +
        '<div class="mg-modal-ask"><b>Class Speaking Challenge:</b> ' + esc(it.ask) + '</div>' +
        '<div class="mg-modal-foot">' +
          '<button type="button" class="mg-btn mg-btn-gold" onclick="TodayTrends.speak(\'' + esc(it.id) + '\')">' + iconSvg('vol') + '<span>Read Full Story Aloud</span></button>' +
          '<button type="button" class="mg-btn mg-btn-ivory" onclick="TodayTrends.stopSpeak()">Stop Voice</button>' +
          '<button type="button" class="mg-rx dark" onclick="TodayTrends.react(\'' + esc(it.id) + '\',\'woah\')">Woah <b id="mg-mrx-woah">' + rx.woah + '</b></button>' +
          '<button type="button" class="mg-rx dark" onclick="TodayTrends.react(\'' + esc(it.id) + '\',\'mind\')">Mind Blown <b id="mg-mrx-mind">' + rx.mind + '</b></button>' +
          (it.localRoute ? '<a class="mg-btn mg-btn-teal" href="' + esc(it.localRoute) + '">' + esc(it.localBtn) + '</a>' : '') +
        '</div>' +
      '</div>';

    wrap.addEventListener('mousedown', function (ev) { if (ev.target === wrap) closeReader(); });
    document.body.appendChild(wrap);
    document.addEventListener('keydown', onModalEsc);
  }

  function loadLocalVideo(input) {
    if (!input || !input.files || !input.files[0]) return;
    var url = URL.createObjectURL(input.files[0]);
    var slot = document.getElementById('mg-cinema-slot');
    if (slot) {
      slot.innerHTML = '<div class="mg-cinema-box"><video controls autoplay playsinline src="' + url + '"></video></div>';
    }
  }

  function openDriveModal() {
    var old = document.getElementById('mg-reader-modal');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'mg-reader-modal';
    wrap.className = 'mg-modal-back';
    wrap.innerHTML =
      '<div class="mg-modal-sheet" style="width:min(640px,95vw)" role="dialog" aria-modal="true" aria-label="Connect Google Drive Video">' +
        '<div class="mg-modal-top">' +
          '<span class="mg-pill-cat">' + iconSvg('tiktok') + '<span>CONNECT GOOGLE DRIVE OR YOUTUBE CLIP</span></span>' +
          '<button type="button" class="mg-close-btn" onclick="TodayTrends.closeReader()">Close ✕</button>' +
        '</div>' +
        '<p style="margin:0;font-weight:700;color:#5C4A38">Save any TikTok, science clip, or song video to your Google Drive (set sharing to "Anyone with link"), then paste the link here to play it <b>directly inside The Buzz</b> without ever leaving the platform!</p>' +
        '<input id="mg-drv-title" style="padding:11px 14px;border-radius:13px;border:2px solid #E4D6BA;font:800 1rem inherit" placeholder="Clip Title (e.g. Cool Ice Science Trick)">' +
        '<input id="mg-drv-link" style="padding:11px 14px;border-radius:13px;border:2px solid #E4D6BA;font:800 1rem inherit" placeholder="Paste Google Drive link or YouTube URL...">' +
        '<input id="mg-drv-ask" style="padding:11px 14px;border-radius:13px;border:2px solid #E4D6BA;font:800 1rem inherit" placeholder="Ask the Class prompt (e.g. What happened first?)">' +
        '<div id="mg-drv-err" style="color:#C23372;font-weight:900;font-size:.9rem"></div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
          '<button type="button" class="mg-btn mg-btn-ivory" onclick="TodayTrends.closeReader()">Cancel</button>' +
          '<button type="button" class="mg-btn mg-btn-teal" onclick="TodayTrends.saveDriveVideo()">Save &amp; Play Inside Buzz</button>' +
        '</div>' +
      '</div>';
    wrap.addEventListener('mousedown', function (ev) { if (ev.target === wrap) closeReader(); });
    document.body.appendChild(wrap);
  }

  function saveDriveVideo() {
    var titleEl = document.getElementById('mg-drv-title');
    var linkEl = document.getElementById('mg-drv-link');
    var askEl = document.getElementById('mg-drv-ask');
    var errEl = document.getElementById('mg-drv-err');
    var parsed = parseVideoLink(linkEl && linkEl.value);
    if (!parsed) {
      if (errEl) errEl.textContent = 'Please paste a valid Google Drive share link or YouTube URL.';
      return;
    }
    var item = {
      id: 'drv-' + Date.now(),
      isCustom: true,
      cat: 'tiktok',
      badge: parsed.driveId ? 'My Drive Video' : 'Direct Video',
      grade: 'G3–G4',
      img: 'season2/art/bg_tv_studio.webp',
      title: (titleEl && titleEl.value.trim()) || 'Classroom Drive Clip',
      hook: 'Saved directly to Lantern Kids Daily — plays right on the smartboard with zero external tabs!',
      story: ['Watch together inside the Buzz Cinema screen, pause midway, and ask teams to predict in full English sentences!'],
      vocab: [
        { w: 'predict', def: 'guess what happens next' },
        { w: 'describe', def: 'tell what you see clearly' }
      ],
      ask: (askEl && askEl.value.trim()) || 'What did you notice in the video? -> "I noticed that..."',
      driveId: parsed.driveId || '',
      ytId: parsed.ytId || '',
      playLabel: 'Play Video Here'
    };
    var list = loadCustomItems();
    list.unshift(item);
    saveCustomItems(list);
    var grid = document.getElementById('tb-grid');
    if (grid) grid.innerHTML = renderCardsHtml(state.cat);
    openReader(item.id);
  }

  function removeDriveVideo(id) {
    var list = loadCustomItems().filter(function (x) { return x.id !== id; });
    saveCustomItems(list);
    var grid = document.getElementById('tb-grid');
    if (grid) grid.innerHTML = renderCardsHtml(state.cat);
  }

  function onModalEsc(ev) { if (ev.key === 'Escape') closeReader(); }

  function closeReader() {
    stopSpeak();
    state.readerId = null;
    document.removeEventListener('keydown', onModalEsc);
    var m = document.getElementById('mg-reader-modal');
    if (m) m.remove();
  }

  /* ---- CSS (Neo-Pop Adventure Editorial: Pure White Cards, Electric Lime Stickers, Vibrant Tangerine CTAs & Jet-Black Tabs) ---- */
  function css() {
    return '<style id="tb-buzz-css">' +
      '.mg-wrap{margin:24px 0 12px;border-radius:26px;background:#FFF8EE;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);box-shadow:0 12px 30px rgba(20,20,20,.07);overflow:hidden;color:#141414;font-family:"Plus Jakarta Sans","Nunito",system-ui,sans-serif}' +
      '.mg-mast{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 22px;background:#C8FF00;border-bottom:1.5px solid rgba(20,20,20,.14);color:#141414}' +
      '.mg-brand{display:flex;flex-direction:column;gap:2px}' +
      '.mg-kicker{font-size:11px;font-weight:900;letter-spacing:.09em;text-transform:uppercase;color:#141414;opacity:.76}' +
      '.mg-h2{margin:0;font-family:"Anton","Barlow Condensed",Impact,sans-serif!important;font-size:clamp(1.5rem,2.4vw,2.05rem);font-weight:400!important;letter-spacing:.025em;text-transform:uppercase;line-height:1.05;color:#141414!important}' +
      '.mg-mast-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '.mg-issue{font-size:11.5px;font-weight:900;padding:5px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid #141414;color:#141414;box-shadow:0 3px 0 #141414;transform:rotate(-2deg)}' +
      '.mg-stars-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 13px;border-radius:999px;background:#141414;color:#FFFFFF;font-weight:900;font-size:13px;font-variant-numeric:tabular-nums;border:1.5px solid #141414}' +
      '.mg-stars-pill .mg-ic{stroke:#C8FF00;fill:#C8FF00}' +
      '#mag-stars-num.pop{display:inline-block;animation:mgPop .35s cubic-bezier(.175,.885,.32,1.275)}' +
      '@keyframes mgPop{0%{transform:scale(1)}50%{transform:scale(1.45)}100%{transform:scale(1)}}' +

      /* Live Scrolling Ticker */
      '.mg-ticker{position:relative;overflow:hidden;background:#141414;color:#FFFFFF;padding:8px 0;font-size:13px;font-weight:800;white-space:nowrap}' +
      '.mg-ticker-track{display:inline-flex;gap:38px;padding-left:18px;animation:mgMarquee 34s linear infinite}' +
      '.mg-ticker:hover .mg-ticker-track{animation-play-state:paused}' +
      '.mg-t-item{display:inline-flex;align-items:center;gap:8px}.mg-t-dot{color:#C8FF00}' +
      '@keyframes mgMarquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}' +

      '.mg-inner{padding:18px 20px 22px;display:flex;flex-direction:column;gap:18px}' +
      '.mg-ic{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}' +

      /* Cover Story Hero Spread */
      '.mg-cover{display:grid;grid-template-columns:1.08fr 1.15fr;gap:18px;padding:16px;border-radius:24px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);box-shadow:0 10px 24px rgba(20,20,20,.06)}' +
      '.mg-cover-media{position:relative;border-radius:18px;overflow:hidden;min-height:260px;background:#141414}' +
      '.mg-cover-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s ease}' +
      '.mg-cover:hover .mg-cover-media img{transform:scale(1.03)}' +
      '.mg-seal{position:absolute;top:12px;left:12px;padding:5px 13px;border-radius:999px;background:#C8FF00;border:2px solid #141414;color:#141414;font-size:11px;font-weight:900;letter-spacing:.06em;box-shadow:0 4px 0 #141414;transform:rotate(-2deg)}' +
      '.mg-reacts{position:absolute;left:10px;right:10px;bottom:10px;display:flex;gap:6px;flex-wrap:wrap}' +
      '.mg-rx{font:900 12px inherit;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.95);border:1.5px solid #141414;border-bottom:3px solid #141414;color:#141414;cursor:pointer;display:inline-flex;align-items:center;gap:5px;transition:transform .14s cubic-bezier(.175,.885,.32,1.275)}' +
      '.mg-rx:active{transform:translateY(2px)}.mg-rx b{color:#FF5A1F;font-variant-numeric:tabular-nums}.mg-rx.dark{background:#FAF7F0}' +
      '.mg-cover-body{display:flex;flex-direction:column;gap:10px;min-width:0}' +
      '.mg-cover-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '.mg-pill-cat{display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;background:#FAF7F0;border:1.5px solid rgba(20,20,20,.12);font-size:11.5px;font-weight:900;color:#141414}' +
      '.mg-pill-grade{padding:4px 10px;border-radius:999px;background:#C8FF00;border:1.5px solid #141414;color:#141414;font-size:11px;font-weight:900}' +
      '.mg-next-cover{margin-left:auto;font:900 12px inherit;padding:6px 13px;border-radius:999px;background:#141414;border:1.5px solid #141414;color:#FFFFFF;cursor:pointer;transition:transform .14s cubic-bezier(.175,.885,.32,1.275)}' +
      '.mg-next-cover:active{transform:translateY(2px)}' +
      '.mg-cover-title{margin:0;font-family:"Anton","Barlow Condensed",Impact,sans-serif!important;font-size:clamp(1.28rem,2vw,1.68rem);font-weight:400!important;letter-spacing:.02em;text-transform:uppercase;line-height:1.12;color:#141414}' +
      '.mg-cover-hook{margin:0;font-size:14px;font-weight:700;line-height:1.45;color:#6B655D}' +
      '.mg-vocab-row{display:flex;flex-wrap:wrap;gap:6px}' +
      '.mg-vocab{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:999px;background:#FAF7F0;border:1.5px solid rgba(20,20,20,.14);border-bottom:3px solid rgba(20,20,20,.18);color:#141414;font:900 12.5px inherit;cursor:pointer;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .15s}' +
      '.mg-vocab:hover{background:#C8FF00;border-color:#141414}' +
      '.mg-vocab:active{transform:translateY(2px)}.mg-vocab.lg{flex-direction:column;align-items:flex-start;border-radius:14px;padding:10px 12px;text-align:left}.mg-vocab.lg em{font-style:normal;font-size:12px;font-weight:700;color:#6B655D}' +
      '.mg-def-box{padding:8px 12px;border-radius:14px;background:#F5FFD1;border:1.5px solid #141414;font-size:13px;font-weight:800;color:#141414}.mg-def-box.hint{background:#FAF7F0;border:1.5px dashed rgba(20,20,20,.20);color:#6B655D;font-size:12px}' +
      '.mg-quiz{padding:11px 13px;border-radius:16px;background:#FAF7F0;border:1.5px solid rgba(20,20,20,.10);display:flex;flex-direction:column;gap:7px}' +
      '.mg-quiz-q{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:900;color:#141414}' +
      '.mg-quiz-opts{display:flex;flex-wrap:wrap;gap:6px}' +
      '.mg-qbtn{font:800 12px inherit;padding:6px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.14);border-bottom:3px solid rgba(20,20,20,.18);color:#141414;cursor:pointer;transition:transform .14s,background-color .14s}' +
      '.mg-qbtn:hover{background:#FFF4D6}' +
      '.mg-qbtn.ok{background:#C8FF00;border-color:#141414;border-bottom-color:#141414;color:#141414;font-weight:900}' +
      '.mg-qbtn.wobble{animation:mgWobble .34s ease;background:#FFE8DE;border-color:#FF5A1F}' +
      '@keyframes mgWobble{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
      '.mg-cover-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:2px}' +

      /* Shared Neo-Pop Tactile 3D Pill Buttons */
      '.mg-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;font:900 13px inherit;text-decoration:none;cursor:pointer;border:1.5px solid transparent;border-bottom-width:4px;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .15s}' +
      '.mg-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.mg-btn-gold{background:#FF5A1F;border-color:#CC3C08;border-bottom-color:#CC3C08;color:#FFFFFF;box-shadow:0 5px 14px rgba(255,90,31,.24)}' +
      '.mg-btn-gold:hover{background:#FF6B35}' +
      '.mg-btn-teal{background:#141414;border-color:#141414;border-bottom-color:#000000;color:#FFFFFF}' +
      '.mg-btn-teal:hover{background:#2A2A2A}' +
      '.mg-btn-ivory{background:#FFFFFF;border-color:rgba(20,20,20,.16);border-bottom-color:rgba(20,20,20,.22);color:#141414}' +
      '.mg-btn-ivory:hover{background:#F5F2EB}' +

      /* Two Interactive Smartboard Widgets */
      '.mg-widgets{display:grid;grid-template-columns:1.1fr 1fr;gap:16px}' +
      '.mg-widget{padding:16px 18px;border-radius:24px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);box-shadow:0 8px 22px rgba(20,20,20,.05);display:flex;flex-direction:column;gap:10px}' +
      '.mg-w-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
      '.mg-w-kicker{display:block;font-size:10.5px;font-weight:900;letter-spacing:.08em;color:#FF5A1F;text-transform:uppercase}' +
      '.mg-w-title{margin:2px 0 0;font-family:"Anton","Barlow Condensed",Impact,sans-serif!important;font-size:19px;font-weight:400!important;letter-spacing:.02em;text-transform:uppercase;color:#141414}' +
      '.mg-w-mini-btns{display:flex;gap:5px}' +
      '.mg-mini-btn{font:900 11.5px inherit;padding:5px 11px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.14);border-bottom:3px solid rgba(20,20,20,.18);color:#141414;cursor:pointer}' +
      '.mg-mini-btn.teal{background:#C8FF00;border-color:#141414;border-bottom-color:#141414;color:#141414}' +
      '.mg-poll-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.mg-vote-btn{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 13px;border-radius:18px;border:2px solid transparent;border-bottom-width:5px;text-align:left;cursor:pointer;font-family:inherit;transition:transform .14s cubic-bezier(.175,.885,.32,1.275)}' +
      '.mg-vote-btn:active{transform:translateY(3px);border-bottom-width:2px}' +
      '.mg-vote-btn.pink{background:#FFF3EC;border-color:#FF5A1F;border-bottom-color:#CC3C08;color:#141414}' +
      '.mg-vote-btn.blue{background:#F4FFD1;border-color:#141414;border-bottom-color:#141414;color:#141414}' +
      '.mg-v-lbl{font-size:10px;font-weight:900;letter-spacing:.06em;opacity:.75}.mg-vote-btn strong{font-size:14px;line-height:1.2}' +
      '.mg-v-count{font-size:12px;font-weight:900;font-variant-numeric:tabular-nums;color:#141414}' +
      '.mg-bar{height:11px;border-radius:999px;overflow:hidden;display:flex;background:#F1EFEA}' +
      '.mg-bar-a{background:#FF5A1F;transition:width .3s ease}.mg-bar-b{background:#141414;transition:width .3s ease}' +
      '.mg-frame{font-size:12.5px;font-weight:800;color:#141414;background:#FAF7F0;border:1.5px dashed rgba(20,20,20,.18);border-radius:12px;padding:7px 11px}' +

      '.mg-timer-pill{font-size:18px;font-weight:900;font-variant-numeric:tabular-nums;padding:5px 14px;border-radius:999px;background:#FAF7F0;border:1.5px solid #141414;color:#141414}' +
      '.mg-timer-pill.live{background:#FF5A1F;border-color:#CC3C08;color:#FFFFFF}' +
      '.mg-spin-stage{padding:13px 15px;border-radius:16px;background:#FAF7F0;border:1.5px solid rgba(20,20,20,.10);min-height:84px;display:flex;flex-direction:column;justify-content:center;gap:4px}' +
      '.mg-spin-stage.spinning{background:#F5FFD1;border-color:#141414;box-shadow:0 0 0 3px rgba(200,255,0,.55)}' +
      '.mg-spin-title{font-size:16px;font-weight:900;color:#141414}.mg-spin-tip{margin:0;font-size:13px;font-weight:700;color:#6B655D;line-height:1.35}' +
      '.mg-spin-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}' +

      /* Tabs & Editorial Shelf Grid */
      '.mg-shelf-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
      '.mg-shelf-title{margin:0;font-family:"Anton","Barlow Condensed",Impact,sans-serif!important;font-size:21px;font-weight:400!important;letter-spacing:.025em;text-transform:uppercase;color:#141414}' +
      '.mg-tabs{display:flex;gap:7px;flex-wrap:wrap}' +
      '.mg-tab{font:900 13px inherit;padding:7px 15px;border-radius:999px;border:1.5px solid rgba(20,20,20,.14);border-bottom:4px solid rgba(20,20,20,.18);background:#FFFFFF;color:#141414;cursor:pointer;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .14s,color .14s}' +
      '.mg-tab:hover{background:#F5F2EB}' +
      '.mg-tab:active{transform:translateY(2px);border-bottom-width:2px}' +
      '.mg-tab.on{background:#141414;border-color:#141414;border-bottom-color:#000000;color:#FFFFFF}' +

      '.mg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:15px}' +
      '.mg-card{display:flex;flex-direction:column;border-radius:22px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);overflow:hidden;box-shadow:0 8px 20px rgba(20,20,20,.05);transition:transform .18s cubic-bezier(.175,.885,.32,1.275),border-color .15s}' +
      '.mg-card:hover{transform:translateY(-3px);border-color:#141414}' +
      '.mg-card-img{position:relative;aspect-ratio:16/9;overflow:hidden;background:#141414}' +
      '.mg-card-img img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.mg-card-badge{position:absolute;left:9px;top:9px;display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.95);border:1.5px solid #141414;font-size:11px;font-weight:900;color:#141414}' +
      '.mg-card-grade{position:absolute;right:9px;top:9px;padding:3px 9px;border-radius:999px;background:#C8FF00;border:1.5px solid #141414;color:#141414;font-size:10.5px;font-weight:900}' +
      '.mg-card-body{padding:14px 15px 15px;display:flex;flex-direction:column;gap:8px;flex:1}' +
      '.mg-card-title{margin:0;font-size:15.5px;font-weight:900;line-height:1.25;color:#141414}' +
      '.mg-card-hook{margin:0;font-size:12.5px;font-weight:700;line-height:1.38;color:#6B655D}' +
      '.mg-card-words{display:flex;flex-wrap:wrap;gap:5px}' +
      '.mg-chip-w{font:900 11.5px inherit;padding:3px 9px;border-radius:999px;background:#FAF7F0;border:1px solid rgba(20,20,20,.14);color:#141414;cursor:pointer;transition:background-color .14s,color .14s}' +
      '.mg-chip-w:hover{background:#C8FF00;border-color:#141414;color:#141414}' +
      '.mg-card-ask{font-size:12px;font-weight:700;color:#141414;background:#FAF7F0;border:1.5px dashed rgba(20,20,20,.16);border-radius:12px;padding:7px 10px;line-height:1.3}' +
      '.mg-card-ask b{color:#FF5A1F}' +
      '.mg-card-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:4px}' +
      '.mg-cbtn{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 12px;border-radius:999px;font:900 12px inherit;text-decoration:none;cursor:pointer;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.14);border-bottom:3px solid rgba(20,20,20,.18);color:#141414;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .14s}' +
      '.mg-cbtn:active{transform:translateY(2px);border-bottom-width:1px}' +
      '.mg-cbtn.gold{background:#FF5A1F;border-color:#CC3C08;border-bottom-color:#CC3C08;color:#FFFFFF}' +
      '.mg-cbtn.teal{background:#141414;border-color:#141414;border-bottom-color:#000000;color:#FFFFFF}' +

      /* Full-Screen 4-Meter Smartboard Magazine Reader Modal */
      '.mg-modal-back{position:fixed;inset:0;z-index:100020;background:rgba(20,20,20,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px}' +
      '.mg-modal-sheet{width:min(920px,96vw);max-height:92dvh;overflow-y:auto;background:#FFF8EE;border:2px solid #141414;border-radius:26px;padding:20px 24px;box-shadow:0 28px 70px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:14px;color:#141414}' +
      '.mg-modal-top{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
      '.mg-close-btn{font:900 14px inherit;padding:7px 16px;border-radius:999px;background:#141414;border:1.5px solid #141414;color:#FFFFFF;cursor:pointer}' +
      '.mg-modal-hero{border-radius:18px;overflow:hidden;max-height:310px}.mg-modal-hero img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.mg-cinema-box{position:relative;width:100%;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#141414;border:2px solid #141414;box-shadow:0 10px 26px rgba(0,0,0,.22)}' +
      '.mg-cinema-box iframe,.mg-cinema-box video{width:100%;height:100%;border:0;display:block;object-fit:cover}' +
      '.mg-src-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
      '.mg-modal-title{margin:0;font-family:"Anton","Barlow Condensed",Impact,sans-serif!important;font-size:clamp(1.45rem,2.6vw,2.1rem);font-weight:400!important;letter-spacing:.02em;text-transform:uppercase;line-height:1.12}' +
      '.mg-modal-story p{margin:0 0 10px;font-size:clamp(1.02rem,1.4vw,1.2rem);font-weight:700;line-height:1.55;color:#2E2B27}' +
      '.mg-modal-vocab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}' +
      '.mg-modal-ask{padding:12px 16px;border-radius:16px;background:#C8FF00;border:1.5px solid #141414;font-size:1.05rem;font-weight:800;color:#141414}' +
      '.mg-modal-foot{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
      '.mg-juke-wrap{padding:16px 18px;border-radius:24px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);box-shadow:0 8px 22px rgba(20,20,20,.05);display:flex;flex-direction:column;gap:12px}' +
      '.mg-juke-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:10px}' +
      '.mg-juke-card{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding:9px 11px;border-radius:16px;border:1.5px solid rgba(20,20,20,.09);background:#FAF7F0;transition:border-color .15s,background-color .15s}' +
      '.mg-juke-card.on{border-color:#141414;background:#C8FF00;box-shadow:0 6px 16px rgba(20,20,20,.12)}' +
      '.mg-juke-card img{width:52px;height:42px;border-radius:10px;object-fit:cover;border:1px solid rgba(20,20,20,.12)}' +
      '.mg-juke-card b{display:block;font-size:13px;line-height:1.18;color:#141414}' +
      '.mg-juke-card small{display:block;font-size:11px;font-weight:700;color:#6B655D}' +
      '.mg-juke-card.on small{color:#141414}' +
      '@media(max-width:960px){.mg-cover,.mg-widgets{grid-template-columns:1fr}.mg-cover-media{min-height:210px}}' +
      '@media(max-width:600px){.mg-mast{padding:14px}.mg-inner{padding:12px}.mg-poll-grid{grid-template-columns:1fr}.mg-issue{transform:none}}' +
      '</style>';
  }

  function renderJukeboxHtml() {
    return '<div class="mg-juke-wrap np-today-card">' +
      '<div class="mg-w-head">' +
        '<div><span class="mg-w-kicker">Listen Together · 6-Song Classroom Jukebox</span><h3 class="mg-w-title">Sing-Along Songs &amp; Warm Studio Music</h3></div>' +
        '<a class="mg-btn mg-btn-gold" style="min-height:36px;padding:0 14px;font-size:12px" href="e-magazine/index.html">Open Full Kids E-Magazine →</a>' +
      '</div>' +
      '<div class="mg-juke-grid">' + LISTEN_SONGS.map(function (s) {
        var on = jukeId === s.id;
        return '<div class="mg-juke-card' + (on ? ' on' : '') + '">' +
          '<img src="' + esc(s.img) + '" alt="" decoding="async">' +
          '<div style="min-width:0"><b>' + esc(s.title) + '</b><small>' + esc(s.sub) + '</small></div>' +
          '<button type="button" class="mg-btn ' + (on ? 'mg-btn-teal' : 'mg-btn-gold') + '" style="min-height:34px;padding:0 12px;font-size:12px" onclick="TodayTrends.playSong(\'' + s.id + '\')">' + (on ? 'Stop' : 'Play') + '</button>' +
        '</div>';
      }).join('') + '</div>' +
    '</div>';
  }

  function playSong(id) {
    if (jukeId === id && jukeAudio) {
      try { jukeAudio.pause(); jukeAudio.currentTime = 0; } catch (e) {}
      jukeId = '';
      var slot0 = document.getElementById('mg-juke-slot');
      if (slot0) slot0.innerHTML = renderJukeboxHtml();
      return;
    }
    if (jukeAudio) { try { jukeAudio.pause(); } catch (e) {} }
    var found = LISTEN_SONGS.filter(function (x) { return x.id === id; })[0];
    if (!found) return;
    jukeAudio = new Audio(found.src);
    jukeAudio.volume = 0.9;
    jukeId = found.id;
    jukeAudio.play().catch(function () {});
    jukeAudio.onended = function () {
      jukeId = '';
      var sl = document.getElementById('mg-juke-slot');
      if (sl) sl.innerHTML = renderJukeboxHtml();
    };
    addStars(2);
    var slot = document.getElementById('mg-juke-slot');
    if (slot) slot.innerHTML = renderJukeboxHtml();
  }

  function renderHtml() {
    var tickerDouble = TICKER_FACTS.concat(TICKER_FACTS).map(function (t) {
      return '<span class="mg-t-item"><span class="mg-t-dot">✦</span>' + esc(t) + '</span>';
    }).join('');
    var tabs = CATS.map(function (c) {
      return '<button type="button" class="mg-tab' + (c.id === state.cat ? ' on' : '') + '" data-cat="' + c.id + '" onclick="TodayTrends.setCat(\'' + c.id + '\')">' + esc(c.label) + '</button>';
    }).join('');

    return css() +
      '<section class="mg-wrap" id="td-buzz-section" aria-label="Lantern Kids Daily Interactive Magazine">' +
        '<header class="mg-mast">' +
          '<div class="mg-brand">' +
            '<span class="mg-kicker">Interactive Classroom Break-Time Magazine · Grade 3 &amp; 4</span>' +
            '<h2 class="mg-h2">Lantern Kids Daily</h2>' +
          '</div>' +
          '<div class="mg-mast-r">' +
            '<a class="mg-btn mg-btn-gold" style="min-height:34px;padding:0 12px;font-size:12px" href="e-magazine/index.html">Open Kids E-Magazine</a>' +
            '<a class="mg-btn mg-btn-ivory" style="min-height:34px;padding:0 11px;font-size:12px" href="' + DRIVE_FOLDER_URL + '" target="_blank" rel="noopener">My Drive Videos</a>' +
            '<button type="button" class="mg-btn mg-btn-teal" style="min-height:34px;padding:5px 12px;font-size:12px" onclick="TodayTrends.openDriveModal()">+ Connect Drive / Video</button>' +
            '<span class="mg-issue">' + esc(ISSUE) + ' · ' + esc(UPDATED) + '</span>' +
            '<span class="mg-stars-pill" title="Earned from quizzes, word taps & breaks">' + iconSvg('star') + '<span>Buzz Stars:</span> <b id="mag-stars-num">' + state.stars + '</b></span>' +
          '</div>' +
        '</header>' +
        '<div class="mg-ticker" aria-label="Daily English Fun Facts"><div class="mg-ticker-track">' + tickerDouble + '</div></div>' +
        '<div class="mg-inner">' +
          '<div id="mg-cover-slot">' + renderCoverHtml() + '</div>' +
          '<div id="mg-juke-slot">' + renderJukeboxHtml() + '</div>' +
          '<div id="mg-widgets-slot">' + renderWidgetsHtml() + '</div>' +
          '<div class="mg-shelf-head">' +
            '<h3 class="mg-shelf-title">Browse Magazine Editions</h3>' +
            '<div class="mg-tabs" id="tb-tabs" role="tablist">' + tabs + '</div>' +
          '</div>' +
          '<div class="mg-grid" id="tb-grid">' + renderCardsHtml(state.cat) + '</div>' +
        '</div>' +
      '</section>';
  }

  /* ---- Interactive Actions ---- */
  function refreshCover() {
    var slot = document.getElementById('mg-cover-slot');
    if (slot) slot.innerHTML = renderCoverHtml();
  }
  function refreshWidgets() {
    var slot = document.getElementById('mg-widgets-slot');
    if (slot) slot.innerHTML = renderWidgetsHtml();
  }

  function setCat(cat) {
    state.cat = cat || 'all';
    sfxPop();
    var tabs = document.querySelectorAll('#tb-tabs .mg-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('on', tabs[i].getAttribute('data-cat') === state.cat);
    }
    var grid = document.getElementById('tb-grid');
    if (grid) grid.innerHTML = renderCardsHtml(state.cat);
  }

  function nextCover() {
    state.heroIdx = (state.heroIdx + 1) % featuredList().length;
    state.activeDef = null;
    sfxPop();
    refreshCover();
  }

  function defineWord(w, def) {
    state.activeDef = { w: w, def: def };
    sfxPop();
    addStars(1);
    speakText(w + '. ' + def);
    refreshCover();
  }

  function react(id, key) {
    var rx = reactState(id);
    if (rx[key] != null) rx[key]++;
    sfxPop();
    addStars(1);
    refreshCover();
    var mEl = document.getElementById('mg-mrx-' + key);
    if (mEl) mEl.textContent = String(rx[key]);
  }

  function answerQuiz(id, idx, btn) {
    var it = findItem(id);
    if (!it || !it.quiz) return;
    if (idx === it.quiz.ans) {
      if (!state.quizSolved[id]) {
        state.quizSolved[id] = true;
        addStars(5);
      }
      sfxWin();
      refreshCover();
    } else {
      sfxSoft();
      if (btn) {
        btn.classList.remove('wobble');
        void btn.offsetWidth;
        btn.classList.add('wobble');
      }
    }
  }

  function vote(side) {
    if (side === 'a') state.votesA++; else state.votesB++;
    sfxPop();
    addStars(1);
    refreshWidgets();
  }
  function resetPoll() { state.votesA = 0; state.votesB = 0; sfxPop(); refreshWidgets(); }
  function nextPoll() {
    state.pollIdx = (state.pollIdx + 1) % POLLS.length;
    state.votesA = 0; state.votesB = 0;
    sfxPop();
    refreshWidgets();
  }

  function spinBreak() {
    if (state.spinning) return;
    state.spinning = true;
    var steps = 11 + Math.floor(Math.random() * 6);
    var cur = 0;
    function stepSpin() {
      state.spinIdx = (state.spinIdx + 1) % BREAK_SPINS.length;
      sfxTick();
      refreshWidgets();
      cur++;
      if (cur < steps) {
        setTimeout(stepSpin, 55 + cur * 14);
      } else {
        state.spinning = false;
        sfxWin();
        addStars(2);
        refreshWidgets();
      }
    }
    stepSpin();
  }

  function toggleTimer() {
    if (state.timerRunning) {
      clearInterval(state.timerHandle);
      state.timerRunning = false;
      refreshWidgets();
      return;
    }
    if (state.timerSec <= 0) state.timerSec = 60;
    state.timerRunning = true;
    sfxPop();
    refreshWidgets();
    state.timerHandle = setInterval(function () {
      state.timerSec--;
      if (state.timerSec <= 0) {
        state.timerSec = 0;
        clearInterval(state.timerHandle);
        state.timerRunning = false;
        sfxWin();
      }
      var el = document.getElementById('mg-timer-readout');
      if (el) {
        var mm = Math.floor(state.timerSec / 60);
        var ss = ('0' + (state.timerSec % 60)).slice(-2);
        el.textContent = mm + ':' + ss;
        el.classList.toggle('live', state.timerRunning);
      } else {
        clearInterval(state.timerHandle);
        state.timerRunning = false;
      }
    }, 1000);
  }

  function resetTimer() {
    clearInterval(state.timerHandle);
    state.timerRunning = false;
    state.timerSec = 60;
    sfxPop();
    refreshWidgets();
  }

  function speakItem(id) {
    var it = findItem(id);
    if (!it) return;
    var body = (it.story && it.story.length) ? it.story.join(' ') : it.hook;
    speakText(it.title + '. ' + body + ' ' + it.ask.replace(/->/g, 'For example:'));
  }

  root.TodayTrends = {
    issue: ISSUE,
    updated: UPDATED,
    items: ITEMS,
    renderHtml: renderHtml,
    setCat: setCat,
    nextCover: nextCover,
    defineWord: defineWord,
    react: react,
    answerQuiz: answerQuiz,
    vote: vote,
    resetPoll: resetPoll,
    nextPoll: nextPoll,
    spinBreak: spinBreak,
    toggleTimer: toggleTimer,
    resetTimer: resetTimer,
    openReader: openReader,
    closeReader: closeReader,
    openDriveModal: openDriveModal,
    saveDriveVideo: saveDriveVideo,
    removeDriveVideo: removeDriveVideo,
    loadLocalVideo: loadLocalVideo,
    parseVideoLink: parseVideoLink,
    playSong: playSong,
    speak: speakItem,
    stopSpeak: stopSpeak
  };
})(typeof window !== 'undefined' ? window : this);
