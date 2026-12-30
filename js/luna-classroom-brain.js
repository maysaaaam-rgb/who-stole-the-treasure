/* ==========================================================================
   Luna 5.1 — Adaptive Classroom Situation & Pedagogy Brain (EAALunaBrain)
   English Adventure Academy (Grade 3 Ancient Egypt & Grade 4 Wonderland, A1)
   - Pure vanilla JS (UMD/IIFE: works in browser window.EAALunaBrain & Node)
   - Zero npm dependencies, zero real pupil names/photos/PII
   - 16 Real ESL Classroom Situations:
       1–12: Smart Timer, Noise Escalation, Fair Pupil & Comeback Balance,
             Zero-Shame Scaffolds, Team Streaks, Page/Grade Awareness,
             Smart Board Tools, 3-Min Idle Rescue, Star Author Fast Finishers,
             5-Min Exit Wrap-Up, Anti-Annoyance & Focus Mode, Live Gemini Context
       13–16 (Luna 5.1): Give XP Rapid-Tap Streak Coalescing, Lesson Media
             Quiet-Respect (isMediaPlaying), Lesson Step Transition Awareness
             (lessonStage), and Zero-Latency Natural Intent Engine (thinkAndAct)
   ========================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAALunaBrain = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  /* ------------------------------------------------------------------ Constants */
  var FOCUS_KEY = 'eaa_luna_focus_v1';
  var FAIRBAG_KEY = 'eaa_luna_fairbag_v1';
  var MAX_RECENT_EVENTS = 15;
  var IDLE_THRESHOLD_MS = 180000; // 3 minutes
  var DRAWING_STALE_MS = 15000;
  var COMEBACK_GAP_XP = 15;
  var GIVE_XP_BATCH_WINDOW_MS = 1800; // 1.8s rapid-tap coalescing window

  var TEAM_KEYS = ['pink', 'blue', 'yellow', 'green'];
  var TEAM_META = {
    pink:   { key: 'pink',   idx: 0, name: 'Pink · Emberwing',    shortName: 'Pink',   col: '#ff5fa2' },
    blue:   { key: 'blue',   idx: 1, name: 'Blue · Aquafind',     shortName: 'Blue',   col: '#4f9dff' },
    yellow: { key: 'yellow', idx: 2, name: 'Yellow · Sparktail',  shortName: 'Yellow', col: '#ffb320' },
    green:  { key: 'green',  idx: 3, name: 'Green · Florasprout', shortName: 'Green',  col: '#2fc58a' }
  };

  var COOLDOWNS_MS = {
    global_min_gap: 4000,
    timer:          6000,
    noise:          8000,
    noise_recovery: 8000,
    comeback:       45000,
    scaffold:       10000,
    celebration:    7000,
    give_xp_streak: 6500,
    tool:           15000,
    lesson_step:    12000,
    idle_rescue:    180000
  };

  var SCAFFOLDS = [
    {
      id: 'steal_q',
      text: 'Good try! Steal words from the question to build a 3-point sentence!',
      tip: 'Steal from the question!'
    },
    {
      id: 'starter_itis',
      text: 'Almost! Try starting with "It is…" or "I can see…". You\'ve got this!',
      tip: 'Try starting with "It is…"'
    },
    {
      id: 'clue_word',
      text: 'Check the clue word first: What (thing), Where (place), Who (person), or When (time)?',
      tip: 'Check the clue word!'
    },
    {
      id: 'partner_whisper',
      text: 'So close! Whisper your full sentence to a partner, then share it with the class!',
      tip: 'Partner whisper first!'
    },
    {
      id: 'three_fingers',
      text: 'Nice effort! Use our 3-Finger Story: What · Where · What happened!',
      tip: 'Use 3-Finger Story!'
    }
  ];

  var FAST_FINISHER_POOLS = {
    3: [
      {
        id: 'g3_because',
        grade: 3,
        tier: '★★★ Star Author',
        title: 'Add a "because…" Reason',
        prompt: 'Stretch your sentence with "because"! Example: "I like the pyramid because it is huge."',
        sentenceFrame: 'I like ___ because ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g3_dialogue',
        grade: 3,
        tier: '★★★ Star Author',
        title: 'Add Explorer Dialogue',
        prompt: 'Make a character speak! Add one line with speech marks: "Look!" said the explorer.',
        sentenceFrame: '"___!" said ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g3_second_clue',
        grade: 3,
        tier: '★★★ Star Author',
        title: 'Write a 2nd Mystery Clue',
        prompt: 'Write a second riddle clue about today\'s word so a friend can guess it!',
        sentenceFrame: 'It is ___. It has ___. What is it?',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g3_draw_label',
        grade: 3,
        tier: '★★★ Star Author',
        title: 'Draw & Label 3 Details',
        prompt: 'Draw a quick picture for your sentence and label 3 English details with arrows!',
        sentenceFrame: '1. ___  2. ___  3. ___',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g3_three_finger',
        grade: 3,
        tier: '★★★ Star Author',
        title: '3-Finger Mini Story',
        prompt: 'Write 3 short sentences: 1) What is it? 2) Where is it? 3) What happened next?',
        sentenceFrame: 'It is ___. It is in ___. Then ___.',
        bonusXp: 5,
        badge: 'Star Author'
      }
    ],
    4: [
      {
        id: 'g4_because',
        grade: 4,
        tier: '★★★ Star Author',
        title: 'Wonderland "because…" Upgrade',
        prompt: 'Explain your idea with "because"! Example: "I think Alice was brave because she asked questions."',
        sentenceFrame: 'I think ___ because ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g4_dialogue',
        grade: 4,
        tier: '★★★ Star Author',
        title: 'Add Character Dialogue',
        prompt: 'Add a spoken line between two characters! Remember speech marks and who spoke.',
        sentenceFrame: '"___?" asked ___. "___!" replied ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g4_second_clue',
        grade: 4,
        tier: '★★★ Star Author',
        title: 'Write a 2nd Detective Clue',
        prompt: 'Create a 2-clue detective riddle using today\'s vocabulary for the Author\'s Star Chair!',
        sentenceFrame: 'Clue 1: It is ___. Clue 2: You can ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g4_draw_label',
        grade: 4,
        tier: '★★★ Star Author',
        title: 'Sketch & Label 3 Details',
        prompt: 'Sketch the scene in your notebook and label 3 clever English details (noun + adjective)!',
        sentenceFrame: 'e.g. tall gate · glowing key · quiet garden',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'g4_boss_q',
        grade: 4,
        tier: '★★★ Star Author',
        title: 'Write a Boss Question',
        prompt: 'Write one "Where", "Who", or "What happened" question for a classmate to answer in 3 points!',
        sentenceFrame: 'What happened when ___?',
        bonusXp: 5,
        badge: 'Star Author'
      }
    ],
    general: [
      {
        id: 'gen_because',
        grade: null,
        tier: '★★★ Star Author',
        title: 'Stretch with "because…"',
        prompt: 'Add "because…" to your sentence to give an awesome reason!',
        sentenceFrame: 'I think ___ because ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'gen_dialogue',
        grade: null,
        tier: '★★★ Star Author',
        title: 'Add Speaking Dialogue',
        prompt: 'Write one short thing your character says out loud!',
        sentenceFrame: '"___!" said ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'gen_second_clue',
        grade: null,
        tier: '★★★ Star Author',
        title: 'Write a 2nd Clue',
        prompt: 'Write a second clue for today\'s word so a friend can guess it!',
        sentenceFrame: 'Clue 2: It can ___.',
        bonusXp: 5,
        badge: 'Star Author'
      },
      {
        id: 'gen_draw_label',
        grade: null,
        tier: '★★★ Star Author',
        title: 'Draw & Label 3 Details',
        prompt: 'Draw your idea and label 3 details in neat English!',
        sentenceFrame: 'Label 1 · Label 2 · Label 3',
        bonusXp: 5,
        badge: 'Star Author'
      }
    ]
  };

  var TOOL_REACTIONS = {
    question_words: {
      pose: 'wave',
      text: 'Question Words Sprint! Match What, Where, Who, When, and What happened!',
      phase: 'warmup',
      stage: 'warmup'
    },
    three_point: {
      pose: 'think',
      text: '3-Point Sentence time! No 1-word traps — steal words from the question!',
      phase: 'practice',
      stage: 'practice'
    },
    exit_sentence: {
      pose: 'wave',
      text: '5-Min Exit Sentence! Check Capitals, Finger spaces, and Full stops!',
      phase: 'exit',
      stage: 'exit'
    },
    word_card: {
      pose: 'wave',
      text: 'Lesson words are up! Tap any word to listen and repeat together!',
      phase: 'discovery',
      stage: 'story'
    },
    quiz: {
      pose: 'think',
      text: 'Quiz time! Team huddle first — then tap your best answer!',
      phase: 'game',
      stage: 'game'
    },
    board_race: {
      pose: 'jump',
      text: 'Board Race! Pens ready — neat spelling wins the point!',
      phase: 'game',
      stage: 'game'
    },
    speed_sketch: {
      pose: 'cheer',
      text: 'Speed Sketch! Look closely and shout the English word!',
      phase: 'game',
      stage: 'game'
    }
  };

  var STAGE_CUES = {
    warmup:   { pose: 'wave',  text: 'Warm-up time! Eyes on the screen and Question Words ready!' },
    story:    { pose: 'think', text: 'Story stage! Listen closely for key English words!' },
    practice: { pose: 'wave',  text: 'Practice time! Build full 3-point sentences together!' },
    game:     { pose: 'jump',  text: 'Game time! Team huddle and show your best English!' },
    exit:     { pose: 'wave',  text: 'Exit Sentence time! Check Capitals, Finger spaces, and Full stops!' },
    general:  { pose: 'wave',  text: 'Explorers ready! Let\'s make great English sentences!' }
  };

  var SITUATIONS_CATALOG = [
    {
      id: 'timer_check',
      number: 1,
      title: 'Smart Timer Watcher',
      category: 'timer',
      trigger: 'DOM timer mutations or onTimerSet / timer_tick',
      description: 'Tracks classroom timers and gives calm milestones at start, halfway (>=120s), 1 min (>=90s), 10s, and done (00:00) with next-step actions.',
      defaultPose: 'wave',
      sampleLine: '5 minutes on the clock! Let\'s focus!'
    },
    {
      id: 'quiet_check',
      number: 2,
      title: 'Noise Escalation & Calm Recovery',
      category: 'noise',
      trigger: 'noise_level / mic RMS escalation',
      description: 'Steps gently from shh to playful foot-stomp angry if loudness persists, then celebrates quiet recovery with a Quiet XP suggestion.',
      defaultPose: 'shh',
      sampleLine: 'Shhh… soft voices please, explorers!'
    },
    {
      id: 'comeback_boost',
      number: 3,
      title: 'Fair Participation & Team Balance',
      category: 'comeback',
      trigger: 'getNextFairPupil & team gap >= 15 XP',
      description: 'Daily persistent shuffle-bag ensures every pupil gets a fair turn, while monitoring 4-team scores for non-shaming Comeback Bonus chances.',
      defaultPose: 'cheer',
      sampleLine: 'Comeback Bonus chance! Earn +10 XP with a 3-point sentence!'
    },
    {
      id: 'stuck_sentence',
      number: 4,
      title: 'Zero-Shame Mistake & Stuck Silence Scaffold',
      category: 'scaffold',
      trigger: 'wrong_answer or stuck_sentence event',
      description: 'Delivers warm, rotating A1 sentence scaffolds ("Steal from the question!", "Try starting with It is…") with zero shame or buzzers.',
      defaultPose: 'think',
      sampleLine: 'Good try! Steal words from the question to build a 3-point sentence!'
    },
    {
      id: 'streak_celebration',
      number: 5,
      title: 'Streak & Milestone Celebration',
      category: 'celebration',
      trigger: 'xp_awarded (+10/+25/+50 milestones or 3-streak)',
      description: 'Notices big team XP awards, score milestones, and hot streaks, inviting Luna to run over and celebrate the winning team badge.',
      defaultPose: 'jump',
      sampleLine: 'Woohoo! Team milestone unlocked!'
    },
    {
      id: 'lesson_phase',
      number: 6,
      title: 'Lesson Phase & Page Awareness',
      category: 'context',
      trigger: 'Active page & grade detection (Give XP / Class Island / Smart Board / G3 Ancient Egypt / G4 Wonderland)',
      description: 'Detects Give XP, Class Island, Smart Board, Studio, and Lesson pages and adapts prompts to Grade 3 Ancient Egypt or Grade 4 Wonderland.',
      defaultPose: 'wave',
      sampleLine: 'Explorers ready! Let\'s warm up with Question Words!'
    },
    {
      id: 'tool_reaction',
      number: 7,
      title: 'Smart Board Tool & Activity Reactions',
      category: 'tool',
      trigger: 'Opening Question Words, 3-Point Sentence, Exit Sentence, Word Card, Quiz, or Board Race',
      description: 'Observes Smart Board cards and games opening and triggers non-blocking contextual tips right beside the card.',
      defaultPose: 'wave',
      sampleLine: '3-Point Sentence time! No 1-word traps — steal from the question!'
    },
    {
      id: 'restless_reset',
      number: 8,
      title: 'Transition / Idle Dead-Air Rescue',
      category: 'idle_rescue',
      trigger: '3+ min board inactivity or 1-tap restless reset',
      description: 'Rescues dead air silently with a clickable chip ("20s stretch or Question Words warm-up?") and provides a 2-min restless reset.',
      defaultPose: 'jump',
      sampleLine: '20s stretch or Question Words warm-up?'
    },
    {
      id: 'fast_finisher',
      number: 9,
      title: 'Fast-Finisher ★★★ Star Author Challenges',
      category: 'extension',
      trigger: 'getFastFinisherChallenge(grade) or fast_finisher playbook',
      description: 'Rotates rich A1 extension tasks (add "because…", dialogue, 2nd clue, draw & label 3 details) so early finishers stay proud and engaged.',
      defaultPose: 'think',
      sampleLine: '★★★ Star Author Challenge: Stretch your sentence with "because…"!'
    },
    {
      id: 'exit_wrap',
      number: 10,
      title: '5-Minute Exit Sentence Wrap-Up',
      category: 'exit',
      trigger: 'exit_wrap playbook or end-of-lesson timer',
      description: 'Guides the final 5-minute writing routine: Capitals · Finger spaces · Full stops + 1-tap Writing XP reminder.',
      defaultPose: 'wave',
      sampleLine: '5-Min Exit Sentence! Check Capitals, Finger spaces & Full stops!'
    },
    {
      id: 'focus_mode',
      number: 11,
      title: 'Anti-Annoyance Respect & Focus Mode',
      category: 'focus',
      trigger: 'setFocusMode(on), drawing/dragging, and per-category cooldowns',
      description: 'Enforces strict cooldowns, stays silent while the teacher draws or drags, and lets Focus Mode quiet Luna completely.',
      defaultPose: 'calm',
      sampleLine: 'Focus Mode is on — Luna is staying quiet and small.'
    },
    {
      id: 'live_context',
      number: 12,
      title: 'Live Gemini Context Builder',
      category: 'context',
      trigger: 'getClassroomContext() & Gemini Talk prompt injection',
      description: 'Builds a live structured snapshot of page, active class, lessonStage, timer, team scores, trailing team, noise, media state, recent events, and next suggested move.',
      defaultPose: 'talk',
      sampleLine: 'Live classroom snapshot ready for Gemini Co-Teacher.'
    },
    {
      id: 'give_xp_streak',
      number: 13,
      title: 'Give XP Rapid-Tap Streak Celebration',
      category: 'give_xp_streak',
      trigger: '2–4+ rapid +XP taps within 1.8s on Give XP (body.eaa-v-board)',
      description: 'Coalesces rapid pupil +XP awards on Give XP into one warm, zero-lag class-streak cheer instead of queueing back-to-back animations.',
      defaultPose: 'cheer',
      sampleLine: '3 stars in a row! Awesome effort, class!'
    },
    {
      id: 'media_respect',
      number: 14,
      title: 'Lesson Audio & Video Quiet-Respect',
      category: 'media',
      trigger: 'isMediaPlaying() detects unmuted lesson <audio> or <video>',
      description: 'Automatically marks Luna nudges silent whenever a Veo story clip, unit song, or neural voiceover MP3 is playing so voices never overlap.',
      defaultPose: 'calm',
      sampleLine: 'Lesson video/audio playing — Luna stays silently visual.'
    },
    {
      id: 'lesson_step_cue',
      number: 15,
      title: 'Lesson Step Transition Awareness',
      category: 'lesson_step',
      trigger: 'Stage/slide switch in Studio, Calm Lessons, or Wednesday Lessons',
      description: 'Reads active lesson step indicators (Warm-Up, Story, Practice, Game, Exit) and updates lessonStage context and gentle transition cues.',
      defaultPose: 'wave',
      sampleLine: 'Exit Sentence time! Check Capitals, Finger spaces, and Full stops!'
    },
    {
      id: 'smart_intent',
      number: 16,
      title: 'Adaptive Thinking & Natural Intent Engine',
      category: 'intent',
      trigger: 'EAALunaBrain.thinkAndAct(utterance)',
      description: 'Classifies real classroom teacher/student phrases locally with zero latency and triggers matching physical actions or hands off to Gemini Q&A.',
      defaultPose: 'talk',
      sampleLine: 'Understood! Running the right classroom action right now.'
    }
  ];

  /* ------------------------------------------------------------------ Internal State */
  var buddy = null;
  var state = createFreshState();
  var observers = [];
  var observedTimerNodes = [];
  var domListeners = [];
  var idleInterval = 0;
  var giveXpBatchTimer = 0;

  function createFreshState() {
    return {
      initialized: false,
      focusMode: false,
      page: 'unknown',
      pagePath: '',
      lessonPhase: 'board',
      lessonStage: 'general', // 'warmup' | 'story' | 'practice' | 'game' | 'exit' | 'general'
      lastDetectedStage: '',
      activeClass: '',
      grade: null,

      // Media playback override (for tests or explicit notification)
      mediaPlayingOverride: null,

      // Give XP rapid-tap coalescing batch
      giveXpBatch: {
        count: 0,
        totalDelta: 0,
        studentIds: [],
        firstTapAt: 0,
        lastTapAt: 0
      },

      // Timer state
      timerSec: 0,
      timerTotalSec: 0,
      timerActive: false,
      timerLabel: '',
      timerEl: null,
      milestonesFired: {},
      lastDomTimerText: '',

      // Noise state
      noiseState: 'calm', // 'calm' | 'rising' | 'loud' | 'angry' | 'recovering'
      noiseEscalated: false,
      loudTicks: 0,

      // Team scores & streaks
      teamScores: { pink: 0, blue: 0, yellow: 0, green: 0 },
      lastAwardedTeam: '',
      teamStreakCount: 0,
      lastComebackAlertTeam: '',
      milestonesCelebrated: { pink: 0, blue: 0, yellow: 0, green: 0 },

      // Anti-annoyance & drawing/idle tracking
      isDrawing: false,
      drawingStartedAt: 0,
      lastActivityAt: Date.now(),
      lastNudgeAt: 0,
      cooldowns: {},
      seenDomTools: {},

      // Rotation bags
      scaffoldIdx: 0,
      fastFinisherBags: { '3': [], '4': [], general: [] },
      memoryFairBags: {},

      // Recent events ring buffer
      recentEvents: []
    };
  }

  /* ------------------------------------------------------------------ Storage & Utility Helpers */
  function safeStorageGet(key) {
    try {
      if (root && root.localStorage) return root.localStorage.getItem(key);
    } catch (e) {}
    return null;
  }

  function safeStorageSet(key, val) {
    try {
      if (root && root.localStorage) root.localStorage.setItem(key, val);
    } catch (e) {}
  }

  function safeStorageRemove(key) {
    try {
      if (root && root.localStorage) root.localStorage.removeItem(key);
    } catch (e) {}
  }

  function getNow(explicitNow) {
    return typeof explicitNow === 'number' && !isNaN(explicitNow) ? explicitNow : Date.now();
  }

  function todayStamp(nowMs) {
    var d = new Date(getNow(nowMs));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return y + '-' + (m.length < 2 ? '0' + m : m) + '-' + (day.length < 2 ? '0' + day : day);
  }

  function shuffleArray(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function normalizeTeamKey(raw) {
    if (raw == null) return null;
    if (typeof raw === 'number') return TEAM_KEYS[raw] || null;
    var s = String(raw).trim().toLowerCase();
    if (!s) return null;
    if (TEAM_META[s]) return s;
    if (s === '0' || s.indexOf('pink') !== -1 || s.indexOf('ember') !== -1) return 'pink';
    if (s === '1' || s.indexOf('blue') !== -1 || s.indexOf('aqua') !== -1) return 'blue';
    if (s === '2' || s.indexOf('yellow') !== -1 || s.indexOf('spark') !== -1) return 'yellow';
    if (s === '3' || s.indexOf('green') !== -1 || s.indexOf('flora') !== -1) return 'green';
    return null;
  }

  function parseClockSeconds(str) {
    if (typeof str === 'number' && isFinite(str) && str >= 0) return Math.floor(str);
    if (str == null) return null;
    var s = String(str).trim();
    if (!s) return null;

    // Match HH:MM:SS or MM:SS anywhere in string (handles "⏱ 05:00", "01:30", "1:30")
    var hms = s.match(/(\d{1,2}):(\d{2}):(\d{2})/);
    if (hms) {
      return (parseInt(hms[1], 10) * 3600) + (parseInt(hms[2], 10) * 60) + parseInt(hms[3], 10);
    }
    var ms = s.match(/(\d{1,3}):(\d{2})/);
    if (ms) {
      return (parseInt(ms[1], 10) * 60) + parseInt(ms[2], 10);
    }

    // Match "5m 30s", "5 min", "30s", "45 sec"
    var mins = s.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\b/i);
    var secs = s.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/i);
    if (mins || secs) {
      var total = 0;
      if (mins) total += Math.round(parseFloat(mins[1]) * 60);
      if (secs) total += parseInt(secs[1], 10);
      return total;
    }

    // Pure numeric string
    if (/^\d+$/.test(s)) {
      return parseInt(s, 10);
    }
    return null;
  }

  function formatFriendlyDuration(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    if (s >= 60 && s % 60 === 0) {
      var m = s / 60;
      return m === 1 ? '1 minute' : (m + ' minutes');
    }
    if (s >= 60) {
      var mm = Math.floor(s / 60);
      var rr = s % 60;
      return mm + 'm ' + rr + 's';
    }
    return s === 1 ? '1 second' : (s + ' seconds');
  }

  function recordEvent(type, summary, nowMs) {
    state.recentEvents.push({
      type: String(type || 'event'),
      summary: String(summary || '').slice(0, 120),
      at: getNow(nowMs)
    });
    if (state.recentEvents.length > MAX_RECENT_EVENTS) {
      state.recentEvents.splice(0, state.recentEvents.length - MAX_RECENT_EVENTS);
    }
  }

  /* ------------------------------------------------------------------ Situation 14: Media Quiet-Respect */
  function isInsideLunaWrap(el) {
    if (!el) return false;
    if (el.id === 'eaaLunaWrap') return true;
    if (typeof el.closest === 'function') {
      try {
        if (el.closest('#eaaLunaWrap')) return true;
      } catch (e) {}
    }
    var p = el.parentNode;
    while (p) {
      if (p.id === 'eaaLunaWrap') return true;
      p = p.parentNode;
    }
    return false;
  }

  function isMediaPlaying() {
    if (typeof state.mediaPlayingOverride === 'boolean') {
      return state.mediaPlayingOverride;
    }
    if (typeof document === 'undefined' || !document.querySelectorAll) return false;
    var nodes = document.querySelectorAll('audio, video');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || isInsideLunaWrap(el)) continue;
      if (el.paused === false && !el.ended && !el.muted && (el.volume == null || el.volume > 0)) {
        if (el.readyState == null || el.readyState >= 2) {
          return true;
        }
      }
    }
    return false;
  }

  function applyMediaDucking(opts) {
    var out = Object.assign({}, opts || {});
    if (isMediaPlaying()) {
      out.silent = true;
      out.autoSpeak = false;
      out.mediaRespect = true;
    }
    return out;
  }

  /* ------------------------------------------------------------------ Cooldowns & Anti-Annoyance */
  function isCurrentlyDrawing(nowMs) {
    if (!state.isDrawing) return false;
    var now = getNow(nowMs);
    if (state.drawingStartedAt && (now - state.drawingStartedAt) > DRAWING_STALE_MS) {
      state.isDrawing = false;
      state.drawingStartedAt = 0;
      return false;
    }
    return true;
  }

  function canEmit(category, opts) {
    opts = opts || {};
    var now = getNow(opts.now);
    if (state.focusMode && !opts.force) {
      return { ok: false, reason: 'focus_mode' };
    }
    if (isCurrentlyDrawing(now) && !opts.force && !opts.allowWhileDrawing) {
      return { ok: false, reason: 'drawing' };
    }
    if (!opts.ignoreCooldown && !opts.force) {
      var catCd = COOLDOWNS_MS[category];
      if (catCd && state.cooldowns[category] && (now - state.cooldowns[category]) < catCd) {
        return { ok: false, reason: 'category_cooldown' };
      }
      if (!opts.ignoreGlobalGap && state.lastNudgeAt && (now - state.lastNudgeAt) < COOLDOWNS_MS.global_min_gap) {
        return { ok: false, reason: 'global_cooldown' };
      }
    }
    return { ok: true, now: now };
  }

  function markEmitted(category, nowMs) {
    var now = getNow(nowMs);
    state.lastNudgeAt = now;
    if (category) state.cooldowns[category] = now;
  }

  function callBuddyNudge(pose, text, opts) {
    if (!buddy) return false;
    var finalOpts = applyMediaDucking(opts);
    if (typeof buddy.nudge === 'function') {
      try {
        buddy.nudge(pose, text, finalOpts);
        return true;
      } catch (e) {}
    }
    var fn = buddy[pose] || buddy.wave || buddy.talk;
    if (typeof fn === 'function') {
      try {
        fn(text);
        return true;
      } catch (e) {}
    }
    return false;
  }

  function callBuddyInteract(elOrSel, opts) {
    if (!buddy) return false;
    var finalOpts = applyMediaDucking(opts);
    if (typeof buddy.interactWithElement === 'function') {
      try {
        buddy.interactWithElement(elOrSel, finalOpts);
        return true;
      } catch (e) {}
    }
    return callBuddyNudge(finalOpts.pose || 'wave', finalOpts.text || '', finalOpts);
  }

  function callBuddyCheckTimer(remSec, phase, el, opts) {
    if (!buddy) return false;
    var finalOpts = applyMediaDucking(opts);
    if (typeof buddy.checkTimer === 'function') {
      try {
        buddy.checkTimer(remSec, phase, el || state.timerEl || findTimerElement(), finalOpts);
        return true;
      } catch (e) {}
    }
    return callBuddyNudge(finalOpts.pose || 'wave', finalOpts.text || '', finalOpts);
  }

  function callBuddyCelebrateTeam(teamKey, delta, el, opts) {
    if (!buddy) return false;
    var finalOpts = applyMediaDucking(opts);
    if (typeof buddy.celebrateTeam === 'function') {
      try {
        buddy.celebrateTeam(teamKey, delta, el || findTeamElement(teamKey), finalOpts);
        return true;
      } catch (e) {}
    }
    var meta = TEAM_META[teamKey] || TEAM_META.blue;
    return callBuddyNudge('jump', finalOpts.text || ('Woohoo! ' + meta.name + ' +' + delta + ' XP!'), finalOpts);
  }

  /* ------------------------------------------------------------------ Page, Class, Lesson Stage & DOM Readers */
  function isGiveXpBody() {
    if (typeof document === 'undefined' || !document.body || !document.body.classList) return false;
    return document.body.classList.contains('eaa-v-board');
  }

  function detectPage(pathnameOverride) {
    var path = String(
      pathnameOverride != null
        ? pathnameOverride
        : ((root && root.location && root.location.pathname) || '')
    ).replace(/\\/g, '/');
    state.pagePath = path;

    if (isGiveXpBody() && pathnameOverride == null) {
      state.page = 'give_xp';
      return state.page;
    }

    if (/\/smart-board(\/|$)/i.test(path)) {
      state.page = 'smartboard';
    } else if (/\/studio(\/|$)/i.test(path)) {
      state.page = 'studio';
    } else if (/\/(calm-lessons|wednesday-30dec-lessons|tuesday-29dec-lessons|season2)(\/|$)/i.test(path)) {
      state.page = 'lesson';
    } else if (!path || path === '/' || /\/index\.html$/i.test(path)) {
      state.page = isGiveXpBody() ? 'give_xp' : 'island';
    } else {
      state.page = 'platform';
    }
    return state.page;
  }

  function mapTextToLessonStage(rawText) {
    var s = String(rawText || '').trim().toLowerCase();
    if (!s) return null;
    if (/\b(exit|wrap|writing\s*xp|capitals|finger\s*spaces|comic|finish|outro)\b/.test(s)) return 'exit';
    if (/\b(game|3d|race|quiz|sketch|slap|arena|challenge|play|cannon|bowling|bomb)\b/.test(s)) return 'game';
    if (/\b(warm[\s-]?up|hook|video|spotlight|polaroid|question\s*words|see[\s-]?think|intro|look)\b/.test(s)) return 'warmup';
    if (/\b(story|read|motion|listen|song|cinema|scene|words|vocab)\b/.test(s)) return 'story';
    if (/\b(practice|lab|write|writing|build|drag|sentence|fab\s*four|3-point|three[\s-]?point|pair|dictate|match)\b/.test(s)) return 'practice';
    return null;
  }

  function detectLessonStageFromDom() {
    if (typeof document === 'undefined' || !document.querySelector) {
      return state.lessonStage || 'general';
    }

    // 1) Studio Classroom Show: .sh-step.on[data-stage="1..5"]
    var shStep = document.querySelector('.sh-step.on');
    if (shStep) {
      var stNum = parseInt(shStep.getAttribute ? shStep.getAttribute('data-stage') : '', 10);
      if (stNum === 1) return 'warmup';
      if (stNum === 2) return 'story';
      if (stNum === 3) return 'practice';
      if (stNum === 4) return 'game';
      if (stNum === 5) return 'exit';
      var mappedSh = mapTextToLessonStage(shStep.textContent);
      if (mappedSh) return mappedSh;
    }

    // 2) Wednesday Cinema & Living Motion Lessons: #steps .step-btn.on[data-s="0..4"]
    var wedStep = document.querySelector('#steps .step-btn.on, .steps .step-btn.on');
    if (wedStep) {
      var ds = parseInt(wedStep.getAttribute ? wedStep.getAttribute('data-s') : '', 10);
      if (ds === 0) return 'warmup';
      if (ds === 1) return 'story';
      if (ds === 2) return 'practice';
      if (ds === 3) return 'game';
      if (ds === 4) return 'exit';
      var mappedWed = mapTextToLessonStage(wedStep.textContent);
      if (mappedWed) return mappedWed;
    }

    // 3) Calm Lessons: #parts li.now + #stage h1 / .do
    var calmPart = document.querySelector('#parts li.now');
    if (calmPart) {
      var mappedCalm = mapTextToLessonStage(calmPart.textContent);
      if (mappedCalm) return mappedCalm;
    }

    // 4) Generic slide/stage headings across lessons
    var heading = document.querySelector('.stage-title, #sh-stage h1, #sh-stage h2, #stage h1, .ppp-pill, [data-lesson-stage]');
    if (heading) {
      var explicitAttr = heading.getAttribute ? heading.getAttribute('data-lesson-stage') : '';
      if (explicitAttr && /^(warmup|story|practice|game|exit|general)$/.test(explicitAttr)) {
        return explicitAttr;
      }
      var mappedHead = mapTextToLessonStage(heading.textContent);
      if (mappedHead) return mappedHead;
    }

    return state.lessonStage || 'general';
  }

  function syncLessonStage(opts) {
    opts = opts || {};
    var nextStage = opts.stage || detectLessonStageFromDom();
    if (!nextStage) return state.lessonStage;
    var prevStage = state.lessonStage;
    state.lessonStage = nextStage;
    if (nextStage !== 'general') state.lessonPhase = nextStage;

    if (opts.notify && nextStage !== prevStage && nextStage !== 'general') {
      var now = getNow(opts.now);
      state.lastDetectedStage = nextStage;
      recordEvent('lesson_step_cue', 'Stage -> ' + nextStage, now);
      var gate = canEmit('lesson_step', { now: now, force: opts.force });
      if (gate.ok) {
        var cue = STAGE_CUES[nextStage] || STAGE_CUES.general;
        markEmitted('lesson_step', now);
        callBuddyNudge(cue.pose, cue.text, {
          category: 'lesson_step',
          lessonStage: nextStage,
          silent: isMediaPlaying()
        });
      }
    }
    return state.lessonStage;
  }

  function detectActiveClassAndGrade() {
    var cls = '';
    try {
      if (buddy && typeof buddy.getActiveClass === 'function') {
        var fromBuddy = buddy.getActiveClass();
        if (typeof fromBuddy === 'string') cls = fromBuddy;
        else if (fromBuddy && (fromBuddy.name || fromBuddy.id)) cls = String(fromBuddy.name || fromBuddy.id);
      }
    } catch (e) {}

    if (!cls && typeof document !== 'undefined' && document.querySelector) {
      var wedCls = document.querySelector('#class-sw button.on');
      if (wedCls && wedCls.textContent) {
        var mCls = String(wedCls.textContent).match(/\b([34][AB])\b/i);
        if (mCls) cls = mCls[1].toUpperCase();
      }
    }

    if (!cls) {
      try {
        if (root && root.schoolStore && typeof root.schoolStore.getActiveClass === 'function') {
          var ac = root.schoolStore.getActiveClass();
          if (ac && (ac.name || ac.id)) cls = String(ac.name || ac.id);
        }
      } catch (e) {}
    }

    if (!cls) {
      cls = String(safeStorageGet('adventure_active_class') || '');
    }

    if (cls) state.activeClass = cls;

    var grade = state.grade;
    var probe = cls + ' ' + ((root && root.location && root.location.search) || '') + ' ' + ((typeof document !== 'undefined' && document.title) || '');
    if (/\b3[AB]\b|grade\s*3|\bg3\b|ancient\s*egypt/i.test(probe)) grade = 3;
    else if (/\b4[AB]\b|grade\s*4|\bg4\b|wonderland/i.test(probe)) grade = 4;
    state.grade = grade;
    return { activeClass: state.activeClass, grade: state.grade };
  }

  function findTimerElement() {
    if (typeof document === 'undefined' || !document.querySelector) return null;
    var selectors = [
      '#eaaPartnerTimer.on',
      '#timerPill.running',
      '#timerDisplay',
      '#tpClock',
      '#timerBtn',
      '#btnTimer',
      '#eaaPartnerTimer',
      '#sh-timer-btn',
      '#sh-timer-val',
      '#btn-timer',
      '#stage .left',
      '[data-timer-display]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el) return el;
    }
    return null;
  }

  function findTeamElement(teamKey) {
    if (typeof document === 'undefined' || !document.querySelector) return null;
    var meta = TEAM_META[teamKey];
    if (!meta) return null;
    var selectors = [
      '[data-sb-team="' + meta.idx + '"]',
      '[data-team="' + meta.key + '"]',
      '[data-team="' + meta.idx + '"]',
      '#sbTeams [data-team="' + meta.key + '"]',
      '.team-pill[data-team="' + meta.key + '"]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el) return el;
    }
    return null;
  }

  function readDomTeamScores() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return null;
    var found = false;
    var next = {
      pink: state.teamScores.pink,
      blue: state.teamScores.blue,
      yellow: state.teamScores.yellow,
      green: state.teamScores.green
    };

    // 1) Smart Board 4-team pills: .sb-tpill[data-sb-team="0..3"] span
    var sbPills = document.querySelectorAll('.sb-tpill[data-sb-team]');
    for (var i = 0; i < sbPills.length; i++) {
      var btn = sbPills[i];
      var tk = normalizeTeamKey(btn.getAttribute('data-sb-team'));
      var sp = btn.querySelector ? btn.querySelector('span') : null;
      var num = parseInt((sp ? sp.textContent : btn.textContent || '').replace(/[^0-9-]/g, ''), 10);
      if (tk && !isNaN(num)) {
        next[tk] = num;
        found = true;
      }
    }

    // 2) Generic #sbTeams / .team-score / [data-team] / lesson .team-pill
    var teamEls = document.querySelectorAll('[data-team]');
    for (var j = 0; j < teamEls.length; j++) {
      var el = teamEls[j];
      var key = normalizeTeamKey(el.getAttribute('data-team'));
      if (!key) continue;
      var scoreEl = el.querySelector ? (el.querySelector('.team-score') || el.querySelector('.sc') || el.querySelector('span')) : null;
      var rawTxt = scoreEl ? scoreEl.textContent : el.textContent;
      var m = String(rawTxt || '').match(/-?\d+/);
      if (m) {
        next[key] = parseInt(m[0], 10);
        found = true;
      }
    }

    // 3) Give XP Team Pods: .cb-team-pod (.cb-team-meta h3 + .cb-team-xp-val)
    var pods = document.querySelectorAll('.cb-team-pod');
    for (var p = 0; p < pods.length; p++) {
      var pod = pods[p];
      var h3 = pod.querySelector ? pod.querySelector('.cb-team-meta h3') : null;
      var val = pod.querySelector ? (pod.querySelector('.cb-team-month-val') || pod.querySelector('.cb-team-xp-val')) : null;
      var podKey = normalizeTeamKey(h3 ? h3.textContent : '');
      var podNum = parseInt(String(val ? val.textContent : '').replace(/[^0-9-]/g, ''), 10);
      if (podKey && !isNaN(podNum)) {
        next[podKey] = podNum;
        found = true;
      }
    }

    if (found) {
      state.teamScores = next;
    }
    return found ? next : null;
  }

  /* ------------------------------------------------------------------ Situation 1: Smart Timer */
  function buildTimerMessage(phase, totalSec) {
    if (phase === 'start') {
      return formatFriendlyDuration(totalSec) + ' on the clock! Let\'s focus!';
    }
    if (phase === 'half') {
      if (state.page === 'smartboard' && state.lessonPhase === 'game') {
        return 'Halfway there! Keep teamwork strong, explorers!';
      }
      return 'Halfway! Check capitals & finger spaces!';
    }
    if (phase === 'one_min') {
      return '1 minute left — finish your sentence!';
    }
    if (phase === 'ten_sec') {
      return '10 seconds left — eyes ready!';
    }
    return 'Time\'s up! Share a 3-point sentence or award Writing XP!';
  }

  function onTimerSet(seconds, label, el, opts) {
    opts = opts || {};
    var sec = parseClockSeconds(seconds);
    if (sec == null || sec <= 0) return { ok: false, reason: 'invalid_seconds' };
    var now = getNow(opts.now);

    state.timerTotalSec = sec;
    state.timerSec = sec;
    state.timerActive = true;
    state.timerLabel = String(label || '').trim();
    state.timerEl = el || findTimerElement();
    state.milestonesFired = { start: true };
    state.lastActivityAt = now;

    recordEvent('timer_set', (state.timerLabel ? state.timerLabel + ' · ' : '') + formatFriendlyDuration(sec), now);

    var gate = canEmit('timer', { now: now, force: opts.force, ignoreCooldown: true });
    if (!gate.ok) {
      return { ok: false, suppressed: true, reason: gate.reason, phase: 'start', seconds: sec };
    }

    var msg = buildTimerMessage('start', sec);
    markEmitted('timer', now);
    callBuddyCheckTimer(sec, 'start', state.timerEl, {
      pose: 'wave',
      text: msg,
      label: state.timerLabel,
      totalSec: sec
    });
    return { ok: true, phase: 'start', seconds: sec, text: msg };
  }

  function processTimerTick(remainingSec, el, opts) {
    opts = opts || {};
    var rem = parseClockSeconds(remainingSec);
    if (rem == null) return { ok: false, reason: 'invalid_seconds' };
    var now = getNow(opts.now);

    if (el) state.timerEl = el;
    var prevSec = state.timerSec;
    state.timerSec = rem;

    // Auto-adopt timer if DOM started ticking without explicit onTimerSet
    if (!state.timerActive && rem > 0) {
      state.timerActive = true;
      if (!state.timerTotalSec || rem > state.timerTotalSec) {
        state.timerTotalSec = rem;
        state.milestonesFired = {};
      }
      if (!state.milestonesFired.start) {
        state.milestonesFired.start = true;
        recordEvent('timer_start', formatFriendlyDuration(state.timerTotalSec), now);
        var startGate = canEmit('timer', { now: now, ignoreGlobalGap: true });
        if (startGate.ok) {
          var sMsg = buildTimerMessage('start', state.timerTotalSec);
          markEmitted('timer', now);
          callBuddyCheckTimer(rem, 'start', state.timerEl, { pose: 'wave', text: sMsg, totalSec: state.timerTotalSec });
          return { ok: true, phase: 'start', seconds: rem, text: sMsg };
        }
        return { ok: false, suppressed: true, reason: startGate.reason, phase: 'start' };
      }
    }

    if (!state.timerActive && rem === 0 && prevSec <= 0 && state.milestonesFired.done) {
      return { ok: false, reason: 'already_done' };
    }

    var total = state.timerTotalSec || Math.max(prevSec, rem);
    var phase = null;

    // Evaluate highest-priority milestone first so big jumps never spam earlier milestones
    if (rem <= 0 && !state.milestonesFired.done) {
      phase = 'done';
    } else if (rem > 0 && rem <= 10 && total >= 25 && !state.milestonesFired.ten_sec) {
      phase = 'ten_sec';
    } else if (rem > 10 && rem <= 60 && total >= 90 && !state.milestonesFired.one_min) {
      phase = 'one_min';
    } else if (rem > 60 && total >= 120 && rem <= Math.floor(total / 2) && !state.milestonesFired.half) {
      phase = 'half';
    }

    if (!phase) {
      return { ok: true, phase: null, seconds: rem };
    }

    state.milestonesFired[phase] = true;
    if (phase === 'done') {
      state.timerActive = false;
      state.timerSec = 0;
    }

    recordEvent('timer_' + phase, phase + ' (' + rem + 's)', now);

    // Timer milestones are one-shot per run; allow them to fire reliably even during fast-forward tests
    var gate = canEmit('timer', {
      now: now,
      force: opts.force,
      ignoreCooldown: true,
      ignoreGlobalGap: true,
      allowWhileDrawing: phase === 'done'
    });
    if (!gate.ok) {
      return { ok: false, suppressed: true, reason: gate.reason, phase: phase, seconds: rem };
    }

    var msg = buildTimerMessage(phase, total);
    var extra = {
      pose: phase === 'done' ? 'jump' : (phase === 'half' ? 'think' : 'wave'),
      text: msg,
      totalSec: total,
      subtle: phase === 'ten_sec',
      silent: phase === 'ten_sec',
      nextActions: phase === 'done'
        ? [
            { id: 'share_sentence', label: 'Share a 3-Point Sentence' },
            { id: 'award_writing_xp', label: 'Award Writing XP' }
          ]
        : undefined
    };

    markEmitted('timer', now);
    callBuddyCheckTimer(rem, phase, state.timerEl, extra);
    return { ok: true, phase: phase, seconds: rem, text: msg, nextActions: extra.nextActions };
  }

  /* ------------------------------------------------------------------ Situation 2: Noise Escalation & Recovery */
  function resolveNoiseLevel(detail) {
    if (typeof detail.pct === 'number' && isFinite(detail.pct)) return detail.pct;
    if (typeof detail.level === 'number' && isFinite(detail.level)) return detail.level;
    if (typeof detail.rms === 'number' && isFinite(detail.rms)) return Math.round(detail.rms * 380);
    if (typeof detail.level === 'string') {
      var tag = detail.level.trim().toLowerCase();
      if (tag === 'angry' || tag === 'very_loud' || tag === 'critical') return 90;
      if (tag === 'loud' || tag === 'high') return 80;
      if (tag === 'rising' || tag === 'medium' || tag === 'warn') return 55;
      if (tag === 'calm' || tag === 'quiet' || tag === 'low') return 10;
    }
    return 0;
  }

  function handleNoiseEvent(detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    var level = resolveNoiseLevel(detail);
    level = Math.max(0, Math.min(100, level));
    var levelTag = typeof detail.level === 'string' ? detail.level.trim().toLowerCase() : '';

    if (level >= 70) {
      state.loudTicks += 1;
      var shouldEscalate = detail.sustained === true || levelTag === 'angry' || state.noiseState === 'loud' || state.noiseState === 'angry' || state.loudTicks >= 2 || level >= 88;
      if (shouldEscalate) {
        state.noiseState = 'angry';
        state.noiseEscalated = true;
        recordEvent('noise_angry', 'Noise high (' + level + '%)', now);
        var gateA = canEmit('noise', { now: now, force: detail.force });
        if (!gateA.ok) return { ok: false, suppressed: true, reason: gateA.reason, noiseState: state.noiseState };
        var angryTxt = 'Whoa, way too noisy! Quiet in 3… 2… 1!';
        markEmitted('noise', now);
        callBuddyNudge('angry', angryTxt, { category: 'noise', voiceKey: 'angry', level: level });
        return { ok: true, noiseState: 'angry', pose: 'angry', text: angryTxt };
      }
      state.noiseState = 'loud';
      recordEvent('noise_shh', 'Noise rising (' + level + '%)', now);
      var gateS1 = canEmit('noise', { now: now, force: detail.force });
      if (!gateS1.ok) return { ok: false, suppressed: true, reason: gateS1.reason, noiseState: state.noiseState };
      var shhTxt1 = 'Shhh… soft voices please, explorers!';
      markEmitted('noise', now);
      callBuddyNudge('shh', shhTxt1, { category: 'noise', voiceKey: 'shh', level: level });
      return { ok: true, noiseState: 'loud', pose: 'shh', text: shhTxt1 };
    }

    if (level >= 45) {
      state.loudTicks = Math.max(1, state.loudTicks);
      state.noiseState = 'loud';
      recordEvent('noise_shh', 'Voices rising (' + level + '%)', now);
      var gateS = canEmit('noise', { now: now, force: detail.force });
      if (!gateS.ok) return { ok: false, suppressed: true, reason: gateS.reason, noiseState: state.noiseState };
      var shhTxt = 'Shhh… soft voices please, explorers!';
      markEmitted('noise', now);
      callBuddyNudge('shh', shhTxt, { category: 'noise', voiceKey: 'shh', level: level });
      return { ok: true, noiseState: 'loud', pose: 'shh', text: shhTxt };
    }

    // Calm level (<= 30) after loud/angry -> celebrate quiet recovery!
    if (level <= 30 && (state.noiseState === 'loud' || state.noiseState === 'angry' || state.noiseEscalated)) {
      state.loudTicks = 0;
      state.noiseState = 'calm';
      state.noiseEscalated = false;
      recordEvent('noise_recovered', 'Class calmed down!', now);
      var gateR = canEmit('noise_recovery', { now: now, force: detail.force });
      if (!gateR.ok) return { ok: false, suppressed: true, reason: gateR.reason, noiseState: 'calm' };
      var calmTxt = 'Yay! Thank you, quiet stars! Bonus +5 Quiet XP?';
      markEmitted('noise_recovery', now);
      callBuddyNudge('cheer', calmTxt, {
        category: 'noise_recovery',
        voiceKey: 'quiet_win',
        suggestAction: 'award_quiet_xp',
        xpSuggestion: 5
      });
      return { ok: true, noiseState: 'calm', recovered: true, pose: 'cheer', text: calmTxt, xpSuggestion: 5 };
    }

    state.loudTicks = 0;
    if (level <= 30) state.noiseState = 'calm';
    else state.noiseState = 'rising';
    return { ok: true, noiseState: state.noiseState };
  }

  /* ------------------------------------------------------------------ Situation 3: Fair Pupil & Team Balance */
  function loadFairBagStore(nowMs) {
    var today = todayStamp(nowMs);
    var raw = safeStorageGet(FAIRBAG_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && parsed.bags && typeof parsed.bags === 'object') {
          return parsed;
        }
      } catch (e) {}
    }
    if (state.memoryFairBags && state.memoryFairBags.date === today) {
      return state.memoryFairBags;
    }
    return { date: today, bags: {} };
  }

  function saveFairBagStore(store) {
    state.memoryFairBags = store;
    safeStorageSet(FAIRBAG_KEY, JSON.stringify(store));
  }

  function pupilKeyOf(pupil, idx) {
    if (pupil == null) return 'p_' + idx;
    if (typeof pupil === 'string') return pupil;
    return String(pupil.id || pupil.studentId || ('p_' + idx));
  }

  function getNextFairPupil(pupils, classId, opts) {
    if (!Array.isArray(pupils) || pupils.length === 0) return null;
    opts = opts || {};
    var clsKey = String(classId || state.activeClass || 'default');
    var store = loadFairBagStore(opts.now);
    var entry = store.bags[clsKey] || { remaining: [], picked: [], lastId: '' };

    var byId = {};
    var validIds = [];
    for (var i = 0; i < pupils.length; i++) {
      var id = pupilKeyOf(pupils[i], i);
      if (!byId[id]) {
        byId[id] = pupils[i];
        validIds.push(id);
      }
    }

    var remaining = (entry.remaining || []).filter(function (id) { return !!byId[id]; });
    var picked = (entry.picked || []).filter(function (id) { return !!byId[id]; });

    var known = {};
    remaining.forEach(function (id) { known[id] = 1; });
    picked.forEach(function (id) { known[id] = 1; });
    var newcomers = validIds.filter(function (id) { return !known[id]; });
    if (newcomers.length) {
      remaining = shuffleArray(remaining.concat(newcomers));
    }

    if (remaining.length === 0) {
      remaining = shuffleArray(validIds);
      picked = [];
      if (remaining.length > 1 && remaining[remaining.length - 1] === entry.lastId) {
        var swapTmp = remaining[0];
        remaining[0] = remaining[remaining.length - 1];
        remaining[remaining.length - 1] = swapTmp;
      }
    }

    var chosenId = remaining.pop();
    picked.push(chosenId);
    store.bags[clsKey] = {
      remaining: remaining,
      picked: picked,
      lastId: chosenId
    };
    saveFairBagStore(store);
    recordEvent('fair_pupil_pick', 'Picked from fair bag (' + remaining.length + ' left)', opts.now);
    return byId[chosenId] || pupils[0];
  }

  function computeTrailingTeam() {
    var scores = state.teamScores;
    var leader = null;
    var leaderScore = -Infinity;
    var lowest = null;
    var lowestScore = Infinity;

    for (var i = 0; i < TEAM_KEYS.length; i++) {
      var k = TEAM_KEYS[i];
      var sc = Number(scores[k]) || 0;
      if (sc > leaderScore) {
        leaderScore = sc;
        leader = k;
      }
      if (sc < lowestScore) {
        lowestScore = sc;
        lowest = k;
      }
    }

    var gap = leaderScore - lowestScore;
    if (leaderScore <= 0 || gap < COMEBACK_GAP_XP || !lowest || lowest === leader) {
      return null;
    }
    return {
      team: lowest,
      teamName: TEAM_META[lowest].name,
      score: lowestScore,
      leader: leader,
      leaderScore: leaderScore,
      gap: gap
    };
  }

  function maybeSuggestComeback(opts) {
    opts = opts || {};
    var trailing = computeTrailingTeam();
    if (!trailing) return null;
    var now = getNow(opts.now);
    var gate = canEmit('comeback', { now: now, force: opts.force });
    if (!gate.ok) return { ok: false, suppressed: true, reason: gate.reason, trailingTeam: trailing };

    state.lastComebackAlertTeam = trailing.team;
    var txt = 'Comeback Bonus chance! ' + trailing.teamName + ' can earn +10 XP with a 3-point sentence!';
    markEmitted('comeback', now);
    recordEvent('comeback_boost', trailing.team + ' gap ' + trailing.gap + ' XP', now);
    callBuddyNudge('cheer', txt, {
      category: 'comeback',
      team: trailing.team,
      bonusXp: 10,
      trailingTeam: trailing
    });
    return { ok: true, trailingTeam: trailing, text: txt, pose: 'cheer' };
  }

  /* ------------------------------------------------------------------ Situation 13: Give XP Rapid-Tap Batching */
  function clearGiveXpBatch() {
    if (giveXpBatchTimer) {
      clearTimeout(giveXpBatchTimer);
      giveXpBatchTimer = 0;
    }
    state.giveXpBatch = {
      count: 0,
      totalDelta: 0,
      studentIds: [],
      firstTapAt: 0,
      lastTapAt: 0
    };
  }

  function flushGiveXpBatch(opts) {
    opts = opts || {};
    if (giveXpBatchTimer) {
      clearTimeout(giveXpBatchTimer);
      giveXpBatchTimer = 0;
    }
    var b = state.giveXpBatch;
    if (!b || b.count <= 0) {
      return { ok: false, reason: 'empty_batch', count: 0 };
    }
    var count = b.count;
    var totalDelta = b.totalDelta;
    var uniquePupils = b.studentIds.length || count;
    var now = getNow(opts.now);
    clearGiveXpBatch();

    if (count < 2 && totalDelta < 10 && !opts.force) {
      return { ok: true, coalesced: false, count: count, totalDelta: totalDelta, quiet: true };
    }

    var gate = canEmit('give_xp_streak', { now: now, force: opts.force });
    if (!gate.ok) {
      return { ok: false, suppressed: true, reason: gate.reason, count: count, totalDelta: totalDelta };
    }

    var text = count >= 2
      ? (count + ' stars in a row! Awesome effort, class!')
      : ('Woohoo! +' + totalDelta + ' XP! Great English effort!');
    markEmitted('give_xp_streak', now);
    recordEvent('give_xp_streak', count + ' rapid awards (+' + totalDelta + ' XP)', now);
    callBuddyNudge('cheer', text, {
      category: 'give_xp_streak',
      voiceKey: 'xp',
      count: count,
      uniquePupils: uniquePupils,
      totalDelta: totalDelta,
      coalesced: count >= 2
    });
    return {
      ok: true,
      coalesced: count >= 2,
      count: count,
      uniquePupils: uniquePupils,
      totalDelta: totalDelta,
      pose: 'cheer',
      text: text
    };
  }

  function recordGiveXpTap(detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    var delta = Number(detail.delta != null ? detail.delta : detail.amount);
    if (isNaN(delta) || delta <= 0) delta = 5;
    var sid = detail.studentId ? String(detail.studentId) : '';
    var flushedPrev = null;

    // If a previous batch window (>= 1.8s) already expired, flush it cleanly first
    if (state.giveXpBatch.count > 0 && (now - state.giveXpBatch.firstTapAt) >= GIVE_XP_BATCH_WINDOW_MS) {
      flushedPrev = flushGiveXpBatch({ now: now, force: detail.force });
    }

    if (state.giveXpBatch.count === 0) {
      state.giveXpBatch.firstTapAt = now;
    }
    state.giveXpBatch.count += 1;
    state.giveXpBatch.totalDelta += delta;
    state.giveXpBatch.lastTapAt = now;
    if (sid && state.giveXpBatch.studentIds.indexOf(sid) === -1) {
      state.giveXpBatch.studentIds.push(sid);
    }

    state.lastActivityAt = now;
    recordEvent('give_xp_tap', '+' + delta + ' XP (batch ' + state.giveXpBatch.count + ')', now);

    // In browser DOM mode (when caller didn't pass explicit synthetic timestamp), auto-flush smoothly after quiet gap
    if (typeof detail.now !== 'number' && typeof setTimeout === 'function') {
      if (giveXpBatchTimer) clearTimeout(giveXpBatchTimer);
      var remainingWindow = Math.max(450, GIVE_XP_BATCH_WINDOW_MS - (now - state.giveXpBatch.firstTapAt));
      giveXpBatchTimer = setTimeout(function () {
        giveXpBatchTimer = 0;
        flushGiveXpBatch();
      }, Math.min(950, remainingWindow));
      if (giveXpBatchTimer && typeof giveXpBatchTimer.unref === 'function') giveXpBatchTimer.unref();
    }

    return {
      ok: true,
      batched: true,
      batchCount: state.giveXpBatch.count,
      batchTotalDelta: state.giveXpBatch.totalDelta,
      flushedPrev: flushedPrev
    };
  }

  /* ------------------------------------------------------------------ Situation 4: Zero-Shame Scaffold */
  function handleScaffoldEvent(type, detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    recordEvent(type, detail.word || detail.prompt || 'A1 sentence scaffold', now);

    var gate = canEmit('scaffold', { now: now, force: detail.force });
    if (!gate.ok) return { ok: false, suppressed: true, reason: gate.reason };

    var pick = SCAFFOLDS[state.scaffoldIdx % SCAFFOLDS.length];
    state.scaffoldIdx += 1;

    markEmitted('scaffold', now);
    callBuddyNudge('think', pick.text, {
      category: 'scaffold',
      voiceKey: 'sentence',
      zeroShame: true,
      scaffoldId: pick.id
    });
    return { ok: true, pose: 'think', text: pick.text, tip: pick.tip, scaffoldId: pick.id };
  }

  /* ------------------------------------------------------------------ Situation 5: Streak & Milestone XP */
  function handleXpAwarded(detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    var teamKey = normalizeTeamKey(detail.team != null ? detail.team : detail.teamKey);
    var delta = Number(detail.delta != null ? detail.delta : detail.amount);
    if (isNaN(delta)) delta = 5;

    // On Give XP (or individual student award without team), coalesce rapid taps cleanly
    if (!teamKey && (state.page === 'give_xp' || detail.studentId)) {
      return recordGiveXpTap(detail);
    }

    if (teamKey) {
      if (typeof detail.score === 'number' && !isNaN(detail.score)) {
        state.teamScores[teamKey] = detail.score;
      } else {
        state.teamScores[teamKey] = Math.max(0, (state.teamScores[teamKey] || 0) + delta);
      }

      if (state.lastAwardedTeam === teamKey) {
        state.teamStreakCount += 1;
      } else {
        state.lastAwardedTeam = teamKey;
        state.teamStreakCount = 1;
      }
    }

    state.lastActivityAt = now;
    recordEvent('xp_awarded', (teamKey || 'class') + ' +' + delta + ' XP', now);

    if (!teamKey) {
      return { ok: true, celebrated: false };
    }

    var score = state.teamScores[teamKey];
    var prevMilestone = state.milestonesCelebrated[teamKey] || 0;
    var hitMilestone = 0;
    var thresholds = [10, 25, 50, 75, 100, 125, 150, 200];
    for (var i = 0; i < thresholds.length; i++) {
      if (score >= thresholds[i] && thresholds[i] > prevMilestone) {
        hitMilestone = thresholds[i];
      }
    }

    var isBigAward = delta >= 10;
    var isStreak = state.teamStreakCount >= 3;
    var celebrated = false;
    var result = {
      ok: true,
      team: teamKey,
      delta: delta,
      score: score,
      streak: state.teamStreakCount,
      milestone: hitMilestone,
      celebrated: false,
      trailingTeam: computeTrailingTeam()
    };

    if (isBigAward || hitMilestone || isStreak) {
      var gate = canEmit('celebration', { now: now, force: detail.force });
      if (gate.ok) {
        if (hitMilestone) state.milestonesCelebrated[teamKey] = hitMilestone;
        var meta = TEAM_META[teamKey];
        var msg = isStreak
          ? ('Hot streak! ' + meta.name + ' is on a ' + state.teamStreakCount + 'x streak! +' + delta + ' XP!')
          : (hitMilestone
              ? ('Milestone! ' + meta.name + ' reached ' + score + ' XP!')
              : ('Woohoo! ' + meta.name + ' +' + delta + ' XP!'));
        markEmitted('celebration', now);
        callBuddyCelebrateTeam(teamKey, delta, detail.el, {
          text: msg,
          streak: state.teamStreakCount,
          milestone: hitMilestone
        });
        celebrated = true;
        result.celebrated = true;
        result.text = msg;
      } else {
        result.suppressed = true;
        result.reason = gate.reason;
      }
    }

    if (!celebrated) {
      var cb = maybeSuggestComeback({ now: now, force: detail.force });
      if (cb && cb.ok) result.comebackAlert = cb;
    }

    return result;
  }

  /* ------------------------------------------------------------------ Situation 7: Smart Board Tools */
  function handleToolOpened(detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    var toolId = String(detail.tool || detail.id || '').toLowerCase().replace(/[\s-]+/g, '_');
    var spec = TOOL_REACTIONS[toolId];
    if (!spec) return { ok: false, reason: 'unknown_tool' };

    state.lessonPhase = spec.phase || state.lessonPhase;
    if (spec.stage) state.lessonStage = spec.stage;
    state.lastActivityAt = now;
    recordEvent('tool_opened', toolId, now);

    var gate = canEmit('tool', { now: now, force: detail.force });
    if (!gate.ok) return { ok: false, suppressed: true, reason: gate.reason, tool: toolId };

    markEmitted('tool', now);
    callBuddyInteract(detail.el || null, {
      pose: spec.pose,
      text: spec.text,
      nonBlocking: true,
      category: 'tool',
      tool: toolId
    });
    return { ok: true, tool: toolId, pose: spec.pose, text: spec.text };
  }

  /* ------------------------------------------------------------------ Situation 8: Idle Dead-Air Rescue */
  function handleIdleCheck(detail) {
    detail = detail || {};
    var now = getNow(detail.now);
    var elapsed = typeof detail.elapsedMs === 'number' ? detail.elapsedMs : (now - state.lastActivityAt);
    if (elapsed < IDLE_THRESHOLD_MS) {
      return { ok: false, reason: 'not_idle_yet', elapsedMs: elapsed };
    }
    if (state.timerActive) {
      return { ok: false, reason: 'timer_running', elapsedMs: elapsed };
    }

    var gate = canEmit('idle_rescue', { now: now, force: detail.force });
    if (!gate.ok) return { ok: false, suppressed: true, reason: gate.reason, elapsedMs: elapsed };

    var txt = '20s stretch or Question Words warm-up?';
    markEmitted('idle_rescue', now);
    recordEvent('idle_rescue', 'Silent dead-air suggestion chip shown', now);
    callBuddyNudge('wave', txt, {
      category: 'idle_rescue',
      silent: true,
      autoSpeak: false,
      clickableChip: true,
      actions: [
        { id: 'restless_reset', label: '20s Stretch' },
        { id: 'question_words', label: 'Question Words' }
      ]
    });
    return { ok: true, silent: true, clickableChip: true, text: txt, pose: 'wave' };
  }

  /* ------------------------------------------------------------------ Situation 9: Fast Finisher */
  function getFastFinisherChallenge(grade) {
    var g = grade != null ? Number(grade) : state.grade;
    var poolKey = (g === 3 || g === 4) ? String(g) : 'general';
    var pool = FAST_FINISHER_POOLS[g === 3 ? 3 : (g === 4 ? 4 : 'general')];
    var bag = state.fastFinisherBags[poolKey];
    if (!bag || bag.length === 0) {
      bag = shuffleArray(pool);
      state.fastFinisherBags[poolKey] = bag;
    }
    var item = bag.pop();
    return Object.assign({}, item);
  }

  /* ------------------------------------------------------------------ Situation 11: Focus Mode */
  function setFocusMode(on) {
    state.focusMode = !!on;
    safeStorageSet(FOCUS_KEY, state.focusMode ? '1' : '0');
    recordEvent('focus_mode', state.focusMode ? 'ON' : 'OFF');
    return state.focusMode;
  }

  function isFocusMode() {
    return !!state.focusMode;
  }

  /* ------------------------------------------------------------------ Situation 16: Natural Intent Engine (thinkAndAct) */
  function parseNaturalSeconds(text) {
    var s = String(text || '').toLowerCase();
    var mMin = s.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\b/);
    var mSec = s.match(/(\d+)\s*(?:s|sec|secs|second|seconds)\b/);
    if (mMin || mSec) {
      var total = 0;
      if (mMin) total += Math.round(parseFloat(mMin[1]) * 60);
      if (mSec) total += parseInt(mSec[1], 10);
      if (total > 0) return total;
    }
    var clk = parseClockSeconds(s);
    if (clk && clk > 0) return clk;
    return null;
  }

  function thinkAndAct(utterance, opts) {
    opts = opts || {};
    var raw = String(utterance || '').trim();
    var low = raw.toLowerCase();
    var now = getNow(opts.now);
    var dryRun = !!opts.dryRun;

    if (!raw) {
      return { intent: 'gemini_ask', pose: 'listen', action: 'ask_gemini', reply: '', params: { utterance: '' } };
    }

    state.lastActivityAt = now;

    // Guard: explicit English vocabulary/spelling questions always route straight to Gemini Q&A
    if (/^(?:what\s+does|how\s+do\s+you\s+(?:spell|say)|what\s+is\s+the\s+meaning\s+of|why\s+(?:is|are|do|did))\b/i.test(low)) {
      recordEvent('smart_intent', 'gemini_ask', now);
      return {
        intent: 'gemini_ask',
        pose: 'think',
        action: 'ask_gemini',
        reply: '',
        params: { utterance: raw, context: getClassroomContext() }
      };
    }

    // 1) Focus Mode / Quiet Luna
    if (/^focus$/i.test(low) || /\b(focus\s*mode|quiet\s*mode|quiet\s*luna|luna\s*be\s*quiet|stay\s*quiet|mute\s*luna|unmute\s*luna|focus\s*off|focus\s*on)\b/i.test(low)) {
      var turnOn = !/\b(off|disable|stop|unmute|wake|normal|end)\b/i.test(low);
      if (!dryRun) setFocusMode(turnOn);
      var fReply = turnOn ? 'Focus Mode is ON — I will stay quiet and small.' : 'Focus Mode is OFF — I am ready to help!';
      recordEvent('smart_intent', 'focus_mode:' + (turnOn ? 'on' : 'off'), now);
      return { intent: 'focus_mode', pose: 'calm', action: 'focus_mode', reply: fReply, params: { on: turnOn } };
    }

    // 2) Exit Sentence / Wrap-Up (check BEFORE generic timer so "5 minutes left" routes to exit_wrap!)
    if (/\b(exit\s*sentence|wrap[\s-]?up|writing\s*xp|5\s*min(?:ute)?s?\s*left|five\s*minutes?\s*left|end\s*of\s*(?:the\s*)?lesson|check\s*capitals)\b/i.test(low)) {
      var exitRes = dryRun
        ? { pose: 'wave', text: '5-Min Exit Sentence! Check Capitals · Finger spaces · Full stops — then earn Writing XP!' }
        : triggerPlaybook('exit_wrap', { now: now, force: true });
      recordEvent('smart_intent', 'exit_wrap', now);
      return {
        intent: 'exit_wrap',
        pose: exitRes.pose || 'wave',
        action: 'exit_wrap',
        reply: exitRes.text,
        params: { checklist: ['Capitals', 'Finger spaces', 'Full stops'] }
      };
    }

    // 3) Timer ("set 5 minutes", "3 min timer", "put 2 minutes on the clock", "30 second timer")
    if (/\b(timer|countdown|clock|stopwatch)\b/i.test(low) || /\b(?:set|start|put|give\s*us)\s+(?:a\s+)?\d+\s*(?:m|min|mins|minute|minutes|s|sec|secs|second|seconds)\b/i.test(low)) {
      var secs = parseNaturalSeconds(low) || 300;
      var tLabel = formatFriendlyDuration(secs) + ' Focus';
      var tMsg = formatFriendlyDuration(secs) + ' on the clock! Let\'s focus!';
      if (!dryRun) {
        onTimerSet(secs, tLabel, opts.el || null, { now: now, force: true });
      }
      recordEvent('smart_intent', 'set_timer:' + secs + 's', now);
      return {
        intent: 'set_timer',
        pose: 'wave',
        action: 'check_timer',
        reply: tMsg,
        params: { seconds: secs, label: tLabel }
      };
    }

    // 4) Pick a Fair Pupil ("who hasn't had a turn?", "pick someone", "pick a kid", "whose turn")
    if (/\b(who\s+hasn['’]?t\s+had\s+a\s+turn|whose\s+turn|who['’]?s\s+next|pick\s+(?:a\s+)?(?:kid|student|pupil|someone|child|explorer)|choose\s+(?:a\s+)?(?:kid|student|pupil|someone)|fair\s+pick|random\s+(?:kid|student|pupil))\b/i.test(low)) {
      var pReply = 'Let\'s pick a fair turn from today\'s class!';
      if (!dryRun && buddy) {
        if (typeof buddy.pickAndTapPupil === 'function') {
          try { buddy.pickAndTapPupil(); } catch (e) {}
        } else if (typeof buddy.pickRandomPupil === 'function') {
          try { buddy.pickRandomPupil(); } catch (e) {}
        } else {
          callBuddyNudge('jump', pReply, { category: 'smart_intent' });
        }
      }
      recordEvent('smart_intent', 'pick_pupil', now);
      return { intent: 'pick_pupil', pose: 'jump', action: 'pick_and_tap_pupil', reply: pReply, params: {} };
    }

    // 5) Noise / Too Loud ("too loud", "noisy", "voices down", "shh")
    if (/\b(too\s+loud|too\s+noisy|very\s+loud|so\s+loud|noisy|voices\s+down|shh+|quiet\s+check|be\s+quiet|class\s+is\s+(?:too\s+)?loud)\b/i.test(low)) {
      var escalated = /\b(way\s+too|very|super|really)\b/i.test(low);
      var nPose = escalated ? 'angry' : 'shh';
      var nReply = escalated
        ? 'Whoa, way too noisy! Quiet in 3… 2… 1!'
        : 'Shhh… soft voices please! Hold calm for +5 Quiet XP!';
      if (!dryRun) {
        state.noiseState = escalated ? 'angry' : 'loud';
        callBuddyNudge(nPose, nReply, { category: 'noise', voiceKey: nPose, xpSuggestion: 5 });
      }
      recordEvent('smart_intent', 'quiet_check:' + nPose, now);
      return { intent: 'quiet_check', pose: nPose, action: 'quiet_check', reply: nReply, params: { escalated: escalated } };
    }

    // 6) Stuck on Sentence / 1-Word Answer Scaffold
    if (/\b(stuck\s+on\s+(?:a\s+)?sentence|stuck\s+sentence|one[\s-]?word\s+answer|1[\s-]?word|steal\s+from\s+the\s+question|help\s+with\s+(?:a\s+)?sentence|full\s+sentence\s+help|class\s+is\s+stuck|silence\s+help)\b/i.test(low)) {
      var scRes = dryRun
        ? { pose: 'think', text: SCAFFOLDS[0].text, scaffoldId: SCAFFOLDS[0].id }
        : triggerPlaybook('stuck_sentence', { now: now, force: true });
      recordEvent('smart_intent', 'stuck_sentence', now);
      return {
        intent: 'stuck_sentence',
        pose: scRes.pose || 'think',
        action: 'stuck_sentence',
        reply: scRes.text,
        params: { tip: scRes.tip || 'Steal from the question!' }
      };
    }

    // 7) Fast Finisher / Star Author Challenge
    if (/\b(finished\s+early|fast\s*finisher|star\s*author|i['’]?m\s+done|we\s+finished|extra\s+challenge|done\s+early|finished\s+writing)\b/i.test(low)) {
      var gMatch = low.match(/grade\s*([34])|\bg([34])\b/);
      var gNum = gMatch ? Number(gMatch[1] || gMatch[2]) : state.grade;
      var ffRes = dryRun
        ? (function () { var c = getFastFinisherChallenge(gNum); return { pose: 'think', text: c.tier + ': ' + c.title + ' — ' + c.prompt, challenge: c }; })()
        : triggerPlaybook('fast_finisher', { grade: gNum, now: now, force: true });
      recordEvent('smart_intent', 'fast_finisher', now);
      return {
        intent: 'fast_finisher',
        pose: ffRes.pose || 'think',
        action: 'fast_finisher',
        reply: ffRes.text,
        params: { grade: gNum, challenge: ffRes.challenge }
      };
    }

    // 8) Celebrate Team ("celebrate green team", "cheer for blue", "pink team +10")
    var teamHit = low.match(/\b(pink|blue|yellow|green|emberwing|aquafind|sparktail|florasprout)\b/);
    if (teamHit && /\b(celebrate|cheer|yay|won|win|awesome|bonus|xp|points|go\s+team|applause|great\s+job|\+\d+)\b/i.test(low)) {
      var tKey = normalizeTeamKey(teamHit[1]);
      var amtMatch = low.match(/\+?\s*(\d{1,2})\s*(?:xp|points|pts)?\b/);
      var delta = amtMatch ? Math.max(1, Math.min(50, parseInt(amtMatch[1], 10))) : 10;
      var tMeta = TEAM_META[tKey];
      var cReply = 'Woohoo! Celebrate ' + tMeta.name + ' (+' + delta + ' XP)!';
      if (!dryRun) {
        state.teamScores[tKey] = (state.teamScores[tKey] || 0) + delta;
        callBuddyCelebrateTeam(tKey, delta, opts.el || null, { text: cReply });
      }
      recordEvent('smart_intent', 'celebrate_team:' + tKey, now);
      return {
        intent: 'celebrate_team',
        pose: 'jump',
        action: 'celebrate_team',
        reply: cReply,
        params: { team: tKey, delta: delta }
      };
    }

    // 9) Comeback Boost
    if (/\b(comeback|trailing\s+team|boost\s+(?:a\s+)?team|catch[\s-]?up\s+bonus)\b/i.test(low)) {
      var cbRes = dryRun
        ? { pose: 'cheer', text: 'Comeback Bonus! Share a 3-point sentence for +10 Bonus XP!', team: (computeTrailingTeam() || {}).team || 'blue' }
        : triggerPlaybook('comeback_boost', { now: now, force: true });
      recordEvent('smart_intent', 'comeback_boost', now);
      return {
        intent: 'comeback_boost',
        pose: cbRes.pose || 'cheer',
        action: 'comeback_boost',
        reply: cbRes.text,
        params: { team: cbRes.team }
      };
    }

    // 10) Restless Reset / Brain Break
    if (/\b(restless|brain\s*break|stretch\s*break|20s\s*stretch|reset\s+(?:the\s+)?class|class\s+is\s+(?:restless|tired|wiggly))\b/i.test(low)) {
      var rrRes = dryRun
        ? { pose: 'jump', text: '2-Min Reset! Stand up, reach for the sky, take 3 calm breaths, and sit ready!' }
        : triggerPlaybook('restless_reset', { now: now, force: true });
      recordEvent('smart_intent', 'restless_reset', now);
      return {
        intent: 'restless_reset',
        pose: rrRes.pose || 'jump',
        action: 'restless_reset',
        reply: rrRes.text,
        params: { durationSec: 120 }
      };
    }

    // 11) Fallback to Open-Ended Gemini Q&A (with full live context)
    recordEvent('smart_intent', 'gemini_ask', now);
    return {
      intent: 'gemini_ask',
      pose: 'think',
      action: 'ask_gemini',
      reply: '',
      params: {
        utterance: raw,
        context: getClassroomContext()
      }
    };
  }

  /* ------------------------------------------------------------------ Situation 12: Context & Playbooks */
  function buildSuggestedAction() {
    if (!state.timerActive && state.milestonesFired.done && state.timerTotalSec > 0) {
      return { id: 'exit_wrap', label: 'Share a 3-Point Sentence & Award Writing XP', reason: 'Timer finished' };
    }
    if (state.noiseState === 'angry' || state.noiseState === 'loud') {
      return { id: 'quiet_check', label: 'Calm Check & Bonus Quiet XP', reason: 'Class noise rose' };
    }
    var trailing = computeTrailingTeam();
    if (trailing) {
      return {
        id: 'comeback_boost',
        label: 'Offer Comeback Bonus to ' + trailing.teamName,
        reason: 'Keep all 4 teams energized (' + trailing.gap + ' XP gap)'
      };
    }
    var lastEv = state.recentEvents[state.recentEvents.length - 1];
    if (lastEv && (lastEv.type === 'wrong_answer' || lastEv.type === 'stuck_sentence')) {
      return { id: 'stuck_sentence', label: 'Steal-From-the-Question Scaffold', reason: 'Support full sentence speaking' };
    }
    if (state.lessonStage === 'exit' || state.lessonPhase === 'exit') {
      return { id: 'exit_wrap', label: '5-Min Exit Sentence Check', reason: 'Wrap up with Writing XP' };
    }
    if (state.page === 'give_xp') {
      return { id: 'pick_pupil', label: 'Pick a Fair Pupil & Award Speaking XP', reason: 'Give XP board active' };
    }
    return {
      id: 'fast_finisher',
      label: 'Pick Fair Pupil or Star Author Challenge',
      reason: 'Smooth active lesson flow'
    };
  }

  function getClassroomContext() {
    detectPage();
    detectActiveClassAndGrade();
    syncLessonStage({ notify: false });
    readDomTeamScores();

    var trailing = computeTrailingTeam();
    return {
      page: state.page,
      activeClass: state.activeClass || 'default',
      grade: state.grade,
      lessonPhase: state.lessonPhase,
      lessonStage: state.lessonStage,
      mediaPlaying: isMediaPlaying(),
      timerSec: state.timerSec,
      timerActive: state.timerActive,
      timerTotalSec: state.timerTotalSec,
      timerLabel: state.timerLabel,
      teamScores: {
        pink: state.teamScores.pink,
        blue: state.teamScores.blue,
        yellow: state.teamScores.yellow,
        green: state.teamScores.green
      },
      trailingTeam: trailing,
      focusMode: state.focusMode,
      noiseState: state.noiseState,
      recentEvents: state.recentEvents.slice(),
      suggestedAction: buildSuggestedAction()
    };
  }

  function getSituationsCatalog() {
    return SITUATIONS_CATALOG.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function triggerPlaybook(id, opts) {
    opts = opts || {};
    var key = String(id || '').trim().toLowerCase();
    var now = getNow(opts.now);

    if (opts.respectFocus && state.focusMode && !opts.force) {
      return { ok: false, suppressed: true, reason: 'focus_mode', id: key };
    }

    state.lastActivityAt = now;

    if (key === 'restless_reset') {
      var resetTxt = '2-Min Reset! Stand up, reach for the sky, take 3 calm breaths, and sit ready!';
      recordEvent('playbook_restless_reset', 'Restless reset triggered', now);
      callBuddyNudge('jump', resetTxt, { category: 'restless_reset', voiceKey: 'beat_clock', durationSec: 120 });
      return { ok: true, id: key, pose: 'jump', text: resetTxt, durationSec: 120 };
    }

    if (key === 'stuck_sentence') {
      var sc = handleScaffoldEvent('stuck_sentence', { now: now, force: true });
      return { ok: true, id: key, pose: sc.pose, text: sc.text, tip: sc.tip };
    }

    if (key === 'comeback_boost') {
      readDomTeamScores();
      var trailing = computeTrailingTeam();
      var targetTeam = normalizeTeamKey(opts.team) || (trailing && trailing.team) || 'blue';
      var meta = TEAM_META[targetTeam];
      var cbTxt = 'Comeback Bonus! ' + meta.name + ' — share a 3-point sentence for +10 Bonus XP!';
      recordEvent('playbook_comeback_boost', targetTeam, now);
      callBuddyInteract(opts.el || findTeamElement(targetTeam), {
        pose: 'cheer',
        text: cbTxt,
        team: targetTeam,
        bonusXp: 10
      });
      return { ok: true, id: key, pose: 'cheer', text: cbTxt, team: targetTeam, bonusXp: 10 };
    }

    if (key === 'quiet_check') {
      var qTxt = 'Shhh… quiet voices! Hold calm for 10 seconds to earn +5 Quiet XP!';
      state.noiseState = 'loud';
      recordEvent('playbook_quiet_check', 'Quiet check triggered', now);
      callBuddyNudge('shh', qTxt, { category: 'noise', voiceKey: 'shh', xpSuggestion: 5 });
      return { ok: true, id: key, pose: 'shh', text: qTxt, xpSuggestion: 5 };
    }

    if (key === 'exit_wrap') {
      state.lessonPhase = 'exit';
      state.lessonStage = 'exit';
      var exitTxt = '5-Min Exit Sentence! Check Capitals · Finger spaces · Full stops — then earn Writing XP!';
      recordEvent('playbook_exit_wrap', 'Exit sentence wrap-up', now);
      var exitCard = (typeof document !== 'undefined' && document.querySelector)
        ? document.querySelector('.anchor-card.anchor-emerald')
        : null;
      if (exitCard) {
        callBuddyInteract(exitCard, {
          pose: 'wave',
          text: exitTxt,
          voiceKey: 'writing',
          checklist: ['Capitals', 'Finger spaces', 'Full stops'],
          xpLabel: 'Writing XP'
        });
      } else {
        callBuddyNudge('wave', exitTxt, {
          category: 'exit_wrap',
          voiceKey: 'writing',
          checklist: ['Capitals', 'Finger spaces', 'Full stops'],
          xpLabel: 'Writing XP'
        });
      }
      return {
        ok: true,
        id: key,
        pose: 'wave',
        text: exitTxt,
        checklist: ['Capitals', 'Finger spaces', 'Full stops'],
        xpLabel: 'Writing XP'
      };
    }

    if (key === 'fast_finisher') {
      var ch = getFastFinisherChallenge(opts.grade);
      var ffTxt = ch.tier + ': ' + ch.title + ' — ' + ch.prompt;
      recordEvent('playbook_fast_finisher', ch.id, now);
      callBuddyNudge('think', ffTxt, { category: 'fast_finisher', challenge: ch });
      return { ok: true, id: key, pose: 'think', text: ffTxt, challenge: ch };
    }

    if (key === 'timer_check') {
      if (opts.seconds != null) {
        var started = onTimerSet(opts.seconds, opts.label || 'Focus Timer', opts.el, { now: now, force: true });
        return Object.assign({ id: key, pose: 'wave' }, started);
      }
      var phase = state.timerActive ? (state.timerSec <= 10 ? 'ten_sec' : (state.timerSec <= 60 ? 'one_min' : 'start')) : 'done';
      var rem = state.timerSec || 0;
      var tTxt = state.timerActive
        ? (formatFriendlyDuration(rem) + ' left on the clock! Keep going!')
        : 'Ready to start a 5-minute focus timer?';
      recordEvent('playbook_timer_check', rem + 's (' + phase + ')', now);
      callBuddyCheckTimer(rem, phase, opts.el || state.timerEl, { pose: 'wave', text: tTxt });
      return { ok: true, id: key, pose: 'wave', text: tTxt, seconds: rem, phase: phase };
    }

    if (key === 'streak_celebration') {
      var sTeam = normalizeTeamKey(opts.team) || state.lastAwardedTeam || 'blue';
      var sDelta = Number(opts.delta) || 10;
      var sTxt = 'Woohoo! ' + TEAM_META[sTeam].name + ' +' + sDelta + ' XP!';
      recordEvent('playbook_streak', sTeam + ' +' + sDelta, now);
      callBuddyCelebrateTeam(sTeam, sDelta, opts.el, { text: sTxt });
      return { ok: true, id: key, pose: 'jump', text: sTxt, team: sTeam, delta: sDelta };
    }

    if (key === 'lesson_phase') {
      var info = detectActiveClassAndGrade();
      var worldLabel = info.grade === 3 ? 'Ancient Egypt' : (info.grade === 4 ? 'Wonderland' : 'Adventure Academy');
      var lpTxt = 'Welcome to ' + worldLabel + '! Ready for Question Words and 3-Point Sentences?';
      recordEvent('playbook_lesson_phase', worldLabel, now);
      callBuddyNudge('wave', lpTxt, { category: 'lesson_phase', grade: info.grade });
      return { ok: true, id: key, pose: 'wave', text: lpTxt, grade: info.grade };
    }

    if (key === 'tool_reaction') {
      var toolRes = handleToolOpened({ tool: opts.tool || 'question_words', el: opts.el, now: now, force: true });
      return Object.assign({ id: key }, toolRes);
    }

    if (key === 'focus_mode') {
      var nextFocus = typeof opts.on === 'boolean' ? opts.on : !state.focusMode;
      setFocusMode(nextFocus);
      return {
        ok: true,
        id: key,
        pose: 'calm',
        focusMode: nextFocus,
        text: nextFocus ? 'Focus Mode ON — Luna will stay quiet.' : 'Focus Mode OFF — Luna is ready to help!'
      };
    }

    if (key === 'live_context') {
      var ctx = getClassroomContext();
      return { ok: true, id: key, pose: 'talk', text: ctx.suggestedAction.label, context: ctx };
    }

    if (key === 'give_xp_streak') {
      var count = Number(opts.count) || Math.max(2, state.giveXpBatch.count || 3);
      var gTxt = count + ' stars in a row! Awesome effort, class!';
      recordEvent('playbook_give_xp_streak', count + ' stars', now);
      callBuddyNudge('cheer', gTxt, { category: 'give_xp_streak', count: count, coalesced: true });
      return { ok: true, id: key, pose: 'cheer', text: gTxt, count: count };
    }

    if (key === 'media_respect') {
      var playing = isMediaPlaying();
      var mTxt = playing
        ? 'Lesson media is playing — Luna is staying silently visual.'
        : 'No lesson media playing — Luna voice is ready.';
      return { ok: true, id: key, pose: 'calm', text: mTxt, mediaPlaying: playing };
    }

    if (key === 'lesson_step_cue') {
      var stg = syncLessonStage({ stage: opts.stage, notify: false });
      var cue = STAGE_CUES[stg] || STAGE_CUES.general;
      recordEvent('playbook_lesson_step_cue', stg, now);
      callBuddyNudge(cue.pose, cue.text, { category: 'lesson_step', lessonStage: stg });
      return { ok: true, id: key, pose: cue.pose, text: cue.text, lessonStage: stg };
    }

    if (key === 'smart_intent') {
      var actRes = thinkAndAct(opts.utterance || opts.text || 'pick a kid', { now: now });
      return Object.assign({ ok: true, id: key, text: actRes.reply || actRes.intent }, actRes);
    }

    return { ok: false, reason: 'unknown_playbook', id: key };
  }

  /* ------------------------------------------------------------------ Central Event Router */
  function notifyEvent(type, detail) {
    detail = detail || {};
    var t = String(type || '').trim().toLowerCase();
    var now = getNow(detail.now);

    if (t === 'timer_set') {
      return onTimerSet(detail.seconds != null ? detail.seconds : detail.remainingSec, detail.label, detail.el, { now: now, force: detail.force });
    }
    if (t === 'timer_tick') {
      var sec = detail.seconds != null ? detail.seconds : detail.remainingSec;
      return processTimerTick(sec, detail.el, { now: now, force: detail.force });
    }
    if (t === 'timer_done') {
      return processTimerTick(0, detail.el, { now: now, force: detail.force });
    }
    if (t === 'timer_stop' || t === 'timer_pause') {
      state.timerActive = false;
      recordEvent(t, 'Timer paused/stopped', now);
      return { ok: true, timerActive: false };
    }
    if (t === 'noise' || t === 'noise_level') {
      return handleNoiseEvent(detail);
    }
    if (t === 'wrong_answer' || t === 'mistake' || t === 'stuck_sentence' || t === 'stuck_silence') {
      return handleScaffoldEvent(t, detail);
    }
    if (t === 'give_xp_tap' || t === 'pupil_xp') {
      return recordGiveXpTap(detail);
    }
    if (t === 'give_xp_flush') {
      return flushGiveXpBatch({ now: now, force: detail.force });
    }
    if (t === 'xp_awarded' || t === 'team_xp') {
      return handleXpAwarded(detail);
    }
    if (t === 'team_scores') {
      for (var i = 0; i < TEAM_KEYS.length; i++) {
        var k = TEAM_KEYS[i];
        if (typeof detail[k] === 'number' && !isNaN(detail[k])) {
          state.teamScores[k] = detail[k];
        }
      }
      state.lastActivityAt = now;
      recordEvent('team_scores', 'Scores updated', now);
      var cb = maybeSuggestComeback({ now: now, force: detail.force });
      return { ok: true, teamScores: Object.assign({}, state.teamScores), trailingTeam: computeTrailingTeam(), comeback: cb };
    }
    if (t === 'tool_opened' || t === 'activity_opened') {
      return handleToolOpened(detail);
    }
    if (t === 'media_state') {
      state.mediaPlayingOverride = typeof detail.playing === 'boolean' ? detail.playing : null;
      recordEvent('media_state', state.mediaPlayingOverride ? 'playing' : 'stopped', now);
      return { ok: true, mediaPlaying: isMediaPlaying() };
    }
    if (t === 'drawing_start' || t === 'drag_start') {
      state.isDrawing = true;
      state.drawingStartedAt = now;
      state.lastActivityAt = now;
      return { ok: true, isDrawing: true };
    }
    if (t === 'drawing_end' || t === 'drag_end') {
      state.isDrawing = false;
      state.drawingStartedAt = 0;
      state.lastActivityAt = now;
      return { ok: true, isDrawing: false };
    }
    if (t === 'activity' || t === 'user_interaction') {
      state.lastActivityAt = now;
      return { ok: true, lastActivityAt: now };
    }
    if (t === 'idle_check') {
      return handleIdleCheck(detail);
    }
    if (t === 'page_change' || t === 'lesson_phase' || t === 'lesson_step') {
      if (detail.pathname) detectPage(detail.pathname);
      if (detail.page) state.page = String(detail.page);
      if (detail.phase) state.lessonPhase = String(detail.phase);
      if (detail.stage) syncLessonStage({ stage: String(detail.stage), notify: detail.notify !== false, now: now, force: detail.force });
      if (detail.grade) state.grade = Number(detail.grade);
      if (detail.activeClass) state.activeClass = String(detail.activeClass);
      recordEvent('lesson_phase', state.page + ':' + state.lessonStage, now);
      return { ok: true, page: state.page, lessonPhase: state.lessonPhase, lessonStage: state.lessonStage };
    }
    if (t === 'fast_finisher' || t === 'exit_wrap' || t === 'restless_reset' || t === 'quiet_check' || t === 'comeback_boost') {
      return triggerPlaybook(t, detail);
    }

    state.lastActivityAt = now;
    recordEvent(t || 'custom', detail.summary || '', now);
    return { ok: true, type: t };
  }

  /* ------------------------------------------------------------------ DOM Observers (Browser Only) */
  function disconnectDomHooks() {
    for (var i = 0; i < observers.length; i++) {
      try { observers[i].disconnect(); } catch (e) {}
    }
    observers = [];
    for (var k = 0; k < observedTimerNodes.length; k++) {
      try { delete observedTimerNodes[k].__eaaLunaObserved; } catch (e) {}
    }
    observedTimerNodes = [];
    for (var j = 0; j < domListeners.length; j++) {
      var item = domListeners[j];
      try { item.target.removeEventListener(item.type, item.fn, item.opts); } catch (e) {}
    }
    domListeners = [];
    if (idleInterval) {
      clearInterval(idleInterval);
      idleInterval = 0;
    }
    if (giveXpBatchTimer) {
      clearTimeout(giveXpBatchTimer);
      giveXpBatchTimer = 0;
    }
  }

  function addDomListener(target, type, fn, opts) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, fn, opts);
    domListeners.push({ target: target, type: type, fn: fn, opts: opts });
  }

  function inspectDomTimerNode(el) {
    if (!el) return;
    var txt = String(el.textContent || '').trim();
    if (!txt || txt === state.lastDomTimerText) return;
    var sec = parseClockSeconds(txt);
    if (sec == null) return;

    var pill = el.closest ? (el.closest('#timerPill') || el.closest('#eaaPartnerTimer')) : null;
    var isRunning = false;
    if (pill) {
      isRunning = pill.classList.contains('running') || pill.classList.contains('on') || pill.classList.contains('done');
    } else if (state.timerActive || (state.lastDomTimerText && parseClockSeconds(state.lastDomTimerText) > sec)) {
      isRunning = true;
    }

    var prevParsed = parseClockSeconds(state.lastDomTimerText);
    state.lastDomTimerText = txt;

    if (!isRunning && !(prevParsed != null && sec === prevParsed - 1)) {
      return;
    }
    if (!state.timerActive && prevParsed != null && sec < prevParsed) {
      state.timerTotalSec = prevParsed;
      state.milestonesFired = {};
    }
    processTimerTick(sec, pill || el);
  }

  function classifySmartBoardNode(node) {
    if (!node || node.nodeType !== 1) return null;
    var cls = String(node.className || '');
    var id = String(node.id || '');
    if (id === 'raceOverlay' || /\brace\b/.test(cls)) return 'board_race';
    if (/\bspeed-sketch\b/.test(cls)) return 'speed_sketch';
    if (/\bwords-card\b/.test(cls) || (node.querySelector && node.querySelector('.words-card'))) return 'word_card';
    if (/\bchallenge-card\b|\bquiz-card\b/.test(cls) || (node.querySelector && node.querySelector('.challenge-card,.quiz-card'))) return 'quiz';
    var anchor = /\banchor-card\b/.test(cls) ? node : (node.querySelector && node.querySelector('.anchor-card'));
    if (anchor) {
      var acls = String(anchor.className || '');
      var txt = String(anchor.textContent || '');
      if (/\banchor-sky\b/.test(acls) || /Question Words/i.test(txt)) return 'question_words';
      if (/\banchor-amber\b/.test(acls) || /Steal From the Question|3-Point/i.test(txt)) return 'three_point';
      if (/\banchor-emerald\b/.test(acls) || /Exit Sentence/i.test(txt)) return 'exit_sentence';
    }
    return null;
  }

  function attachDomWatchers() {
    if (typeof document === 'undefined' || !document.body) return;
    disconnectDomHooks();

    // 1) Drawing / Dragging anti-annoyance guard
    var onPointerDown = function (e) {
      state.lastActivityAt = Date.now();
      var tgt = e && e.target;
      if (tgt && (tgt.id === 'inkCanvas' || tgt.id === 'liveCanvas' || (tgt.closest && tgt.closest('#curtainOverlay, .obj.dragging')))) {
        state.isDrawing = true;
        state.drawingStartedAt = Date.now();
      }
    };
    var onPointerUp = function () {
      state.lastActivityAt = Date.now();
      if (state.isDrawing) {
        state.isDrawing = false;
        state.drawingStartedAt = 0;
      }
    };
    var onKey = function () {
      state.lastActivityAt = Date.now();
    };
    addDomListener(document, 'pointerdown', onPointerDown, true);
    addDomListener(document, 'pointerup', onPointerUp, true);
    addDomListener(document, 'pointercancel', onPointerUp, true);
    addDomListener(document, 'keydown', onKey, true);

    // 2) Smart Board Team Strip & Give XP pupil/team click watcher
    var onClick = function (e) {
      var tgt = e && e.target;
      if (!tgt || !tgt.closest) return;

      // 2a) Give XP rapid pupil XP taps (.cb-add button, .cb-addb, .cb-st[data-id], .gb-tile[data-id])
      if (isGiveXpBody()) {
        // Ignore utility buttons (minus, absent, menu)
        if (tgt.closest('.cb-minus, .cb-att, .cb-mn')) return;
        var xpBtn = tgt.closest('.cb-add button, .cb-addb');
        var kidTile = xpBtn ? xpBtn.closest('.cb-st[data-id], .gb-tile[data-id]') : tgt.closest('.cb-st[data-id], .gb-tile[data-id]');
        if (kidTile && !kidTile.classList.contains('off')) {
          var sid = kidTile.getAttribute('data-id') || '';
          var amtTxt = xpBtn ? String(xpBtn.textContent || '') : '';
          var mAmt = amtTxt.match(/\+\s*(\d+)/);
          var amt = mAmt ? parseInt(mAmt[1], 10) : 5;
          recordGiveXpTap({ studentId: sid, delta: amt });
          return;
        }
        var teamAward = tgt.closest('.cb-team-award-btn');
        if (teamAward) {
          var pod = teamAward.closest('.cb-team-pod');
          var h3 = pod && pod.querySelector ? pod.querySelector('.cb-team-meta h3') : null;
          var pKey = normalizeTeamKey(h3 ? h3.textContent : '');
          var mTa = String(teamAward.textContent || '').match(/\+\s*(\d+)/);
          var taDelta = mTa ? parseInt(mTa[1], 10) : 5;
          if (pKey) {
            setTimeout(function () {
              readDomTeamScores();
              handleXpAwarded({ team: pKey, delta: taDelta, el: pod });
            }, 40);
          }
          return;
        }
      }

      // 2b) Smart Board / Lesson team pills
      var teamBtn = tgt.closest('.sb-tpill[data-sb-team], [data-team]');
      if (teamBtn) {
        var tk = normalizeTeamKey(teamBtn.getAttribute('data-sb-team') || teamBtn.getAttribute('data-team'));
        if (!tk) return;
        setTimeout(function () {
          var prev = state.teamScores[tk] || 0;
          readDomTeamScores();
          var next = state.teamScores[tk] || 0;
          var delta = next - prev;
          if (delta > 0) {
            handleXpAwarded({ team: tk, delta: delta, score: next, el: teamBtn });
          }
        }, 30);
      }
    };
    addDomListener(document, 'click', onClick, true);

    // 3) MutationObservers for body view switching (Give XP), Timer displays, Lesson steps, & Smart Board cards
    if (typeof MutationObserver === 'function') {
      // 3a) Watch document.body class changes (detects switching to/from Give XP body.eaa-v-board)
      var bodyClassObs = new MutationObserver(function () {
        var prevPage = state.page;
        detectPage();
        if (state.page !== prevPage) {
          recordEvent('page_change', state.page);
          if (state.page === 'give_xp') readDomTeamScores();
        }
      });
      bodyClassObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      observers.push(bodyClassObs);

      // 3b) Watch Timer displays & timer wrappers
      var observeTimerTargets = function () {
        var timerNodes = document.querySelectorAll('#tpClock, #eptNum, #timerDisplay, #sh-timer-val, #sh-pair-val, #stage .left, [data-timer-display]');
        for (var i = 0; i < timerNodes.length; i++) {
          var tn = timerNodes[i];
          if (tn.__eaaLunaObserved) continue;
          tn.__eaaLunaObserved = true;
          observedTimerNodes.push(tn);
          var tObs = new MutationObserver((function (node) {
            return function () { inspectDomTimerNode(node); };
          })(tn));
          tObs.observe(tn, { characterData: true, childList: true, subtree: true });
          observers.push(tObs);
        }
        var timerWraps = document.querySelectorAll('#timerPill, #eaaPartnerTimer');
        for (var w = 0; w < timerWraps.length; w++) {
          var tw = timerWraps[w];
          if (tw.__eaaLunaObserved) continue;
          tw.__eaaLunaObserved = true;
          observedTimerNodes.push(tw);
          var wObs = new MutationObserver((function (wrapNode) {
            return function () {
              if (wrapNode.classList && (wrapNode.classList.contains('running') || wrapNode.classList.contains('on'))) {
                var innerClock = wrapNode.querySelector('#tpClock, #eptNum, #timerDisplay');
                if (innerClock) {
                  var sec = parseClockSeconds(innerClock.textContent);
                  if (sec && !state.timerActive) {
                    onTimerSet(sec, 'Classroom Timer', wrapNode);
                  }
                }
              }
            };
          })(tw));
          wObs.observe(tw, { attributes: true, attributeFilter: ['class'] });
          observers.push(wObs);
        }
      };
      observeTimerTargets();

      // 3c) Watch lesson step/stage containers (#sh-hud, #parts, #steps)
      var stepContainers = document.querySelectorAll('#sh-hud, #parts, #steps');
      for (var s = 0; s < stepContainers.length; s++) {
        var stepObs = new MutationObserver(function () {
          syncLessonStage({ notify: false });
        });
        stepObs.observe(stepContainers[s], { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        observers.push(stepObs);
      }

      // 3d) Watch Smart Board #objLayer & #board for activity cards / Board Race / dynamic #eaaPartnerTimer / .cb-burst
      var bodyObs = new MutationObserver(function (muts) {
        var checkTimers = false;
        for (var m = 0; m < muts.length; m++) {
          var added = muts[m].addedNodes;
          if (!added || !added.length) continue;
          for (var k = 0; k < added.length; k++) {
            var nd = added[k];
            if (!nd || nd.nodeType !== 1) continue;
            if (nd.id === 'eaaPartnerTimer' || nd.id === 'timerDisplay' || (nd.querySelector && nd.querySelector('#eptNum, #timerDisplay, #tpClock'))) {
              checkTimers = true;
            }
            var toolType = classifySmartBoardNode(nd);
            if (toolType) {
              handleToolOpened({ tool: toolType, el: nd });
            }
          }
        }
        if (checkTimers) observeTimerTargets();
      });
      bodyObs.observe(document.body, { childList: true, subtree: true });
      observers.push(bodyObs);
    }

    // 4) Gentle idle dead-air checker (every 30s on active Smart Board / lesson pages)
    if (state.page === 'smartboard' || state.page === 'studio' || state.page === 'lesson') {
      idleInterval = setInterval(function () {
        if (typeof document !== 'undefined' && document.hidden) return;
        handleIdleCheck({ now: Date.now() });
      }, 30000);
      if (idleInterval && typeof idleInterval.unref === 'function') idleInterval.unref();
    }
  }

  /* ------------------------------------------------------------------ Init & Reset */
  function init(buddyApi) {
    buddy = buddyApi || buddy || {};
    state.initialized = true;

    var savedFocus = safeStorageGet(FOCUS_KEY);
    if (savedFocus === '1') state.focusMode = true;
    else if (savedFocus === '0') state.focusMode = false;

    detectPage();
    detectActiveClassAndGrade();
    syncLessonStage({ notify: false });
    readDomTeamScores();
    state.lastActivityAt = Date.now();

    if (typeof document !== 'undefined' && document.body) {
      attachDomWatchers();
    }
    return api;
  }

  function resetForTest() {
    disconnectDomHooks();
    buddy = null;
    state = createFreshState();
    safeStorageRemove(FOCUS_KEY);
    safeStorageRemove(FAIRBAG_KEY);
  }

  /* ------------------------------------------------------------------ Public API */
  var api = {
    init: init,
    onTimerSet: onTimerSet,
    onTimerTick: processTimerTick,
    notifyEvent: notifyEvent,
    setFocusMode: setFocusMode,
    isFocusMode: isFocusMode,
    isMediaPlaying: isMediaPlaying,
    thinkAndAct: thinkAndAct,
    flushGiveXpBatch: flushGiveXpBatch,
    getFastFinisherChallenge: getFastFinisherChallenge,
    getNextFairPupil: getNextFairPupil,
    getClassroomContext: getClassroomContext,
    getSituationsCatalog: getSituationsCatalog,
    triggerPlaybook: triggerPlaybook,
    resetForTest: resetForTest,
    parseClockSeconds: parseClockSeconds
  };

  return api;
});
