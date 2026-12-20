/**
 * ENGLISH ADVENTURE ACADEMY — LIVING LITERACY CLASSROOM SHOW (studio/js/classroom-show.js)
 *
 * 35-Minute Modern Smartboard Show for all 12 Semester-1 Units (G3 U1-U6 & G4 U1-U6):
 *   Stage 1: Harvard See-Think-Wonder visual hook + 30s pair timer
 *   Stage 2: Dialogic Living Story (PEER/CROWD) + Words-in-Context + Phonics
 *   Stage 3: Singapore Fab Four 4-Team Roles + KitCollab Kid-Made Boss Question
 *   Stage 4: Launch Real Playable Unit Game (Build / Sculpt / Cook / Mix)
 *   Stage 5: Book Creator 3-Panel Avatar Comic + Author's Star Chair + Writing XP
 */
(function (root) {
  'use strict';

  var TEAMS = [
    { id: 'pink',   name: 'Emberwing',   role: 'Predictors',  color: '#FF5FA2', dark: '#C23372', tint: '#FFF0F7', img: '../assets/monsters/art/emberwing_growing.webp',   cheer: '../assets/monsters/art/emberwing_growing_cheer.webp',   think: '../assets/monsters/art/emberwing_growing_think.webp' },
    { id: 'blue',   name: 'Aquafind',    role: 'Clarifiers',  color: '#4F9DFF', dark: '#256CC7', tint: '#EFF6FF', img: '../assets/monsters/art/aquafind_growing.webp',    cheer: '../assets/monsters/art/aquafind_growing_cheer.webp',    think: '../assets/monsters/art/aquafind_growing_think.webp' },
    { id: 'yellow', name: 'Sparktail',   role: 'Questioners', color: '#FFB320', dark: '#C97F06', tint: '#FFFBEB', img: '../assets/monsters/art/sparktail_growing.webp',   cheer: '../assets/monsters/art/sparktail_growing_cheer.webp',   think: '../assets/monsters/art/sparktail_growing_think.webp' },
    { id: 'green',  name: 'Florasprout', role: 'Summarizers', color: '#2FC58A', dark: '#188B5D', tint: '#ECFDF5', img: '../assets/monsters/art/florasprout_growing.webp', cheer: '../assets/monsters/art/florasprout_growing_cheer.webp', think: '../assets/monsters/art/florasprout_growing_think.webp' }
  ];

  var STAGES = [
    { n: 1, name: 'See · Think · Wonder' },
    { n: 2, name: 'Living Story' },
    { n: 3, name: 'Fab Four' },
    { n: 4, name: 'Real Game' },
    { n: 5, name: 'Avatar Comic' }
  ];

  var ICO = {
    back: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    cheer: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>'
  };

  var SFX = {
    tap: '../game-maker/audio/ui_tap.mp3',
    right: '../game-maker/audio/answer_right.mp3',
    sparkle: '../game-maker/audio/sparkle.mp3',
    cheer: '../game-maker/audio/cheer_kids.mp3',
    fanfare: '../game-maker/audio/win_fanfare.mp3',
    bell: '../magic-book/extras/sounds/g4_bell.mp3'
  };

  var audio = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function speak(text, mp3Path) {
    if (audio.isMuted && audio.isMuted()) return;
    if (mp3Path) {
      audio.play('../' + mp3Path.replace(/^\/+/, ''), 0.85);
      return;
    }
    try {
      if (root.speechSynthesis) {
        root.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'en-US';
        u.rate = 0.88;
        u.pitch = 1.05;
        root.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function getUnitFromUrl() {
    var api = root.EAAStudioUnits;
    var p = new URLSearchParams(root.location.search || '');
    var id = p.get('unit') || 'g3-u6';
    return (api && api.byId(id)) || (api && api.UNITS[0]) || null;
  }

  var state = {
    unit: getUnitFromUrl(),
    stage: 1,
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    boosts: [false, false, false, false],
    timerSec: 35 * 60,
    timerOn: false,
    pairSec: 30,
    pairOn: false,
    stwIdx: 0,
    sceneIdx: 0,
    crowdOpen: false,
    activeVocab: null,
    fabReveal: [false, false, false, false],
    fabDone: [false, false, false, false],
    bossModal: false,
    bossQ: '',
    bossA: '',
    bossReveal: false,
    starChair: false,
    xpAwarded: false,
    comicTier: 2,
    comicPanels: [
      { team: 0, mood: 'img', text: '' },
      { team: 1, mood: 'think', text: '' },
      { team: 3, mood: 'cheer', text: '' }
    ]
  };

  function resetUnitPanels(u) {
    if (!u || !u.comicPrompts) return;
    state.comicPanels = u.comicPrompts.map(function (cp, i) {
      return { team: [0, 1, 3][i % 3], mood: i === 2 ? 'cheer' : 'img', text: cp.frame };
    });
    state.sceneIdx = 0;
    state.crowdOpen = false;
    state.activeVocab = null;
    state.stwIdx = 0;
    state.fabReveal = [false, false, false, false];
    state.fabDone = [false, false, false, false];
    state.xpAwarded = false;
    document.documentElement.style.setProperty('--u-accent', u.accent || '#1F8A8A');
    document.documentElement.style.setProperty('--u-dark', u.accentDark || '#0F5257');
  }
  resetUnitPanels(state.unit);

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  setInterval(function () {
    var dirty = false;
    if (state.timerOn && state.timerSec > 0) { state.timerSec--; dirty = true; }
    if (state.pairOn && state.pairSec > 0) {
      state.pairSec--;
      if (state.pairSec === 0) { state.pairOn = false; audio.play(SFX.bell, 0.8); }
      dirty = true;
    }
    if (dirty) {
      var tEl = document.getElementById('sh-timer-val');
      if (tEl) tEl.textContent = fmtTime(state.timerSec);
      var pEl = document.getElementById('sh-pair-val');
      if (pEl) pEl.textContent = state.pairSec + 's';
    }
  }, 1000);

  function addTeamPoints(idx, basePts) {
    var mult = state.boosts[idx] ? 2 : 1;
    state.scores[idx] += basePts * mult;
    state.boosts[idx] = false;
    audio.play(mult > 1 ? SFX.fanfare : SFX.right, 0.72);
    renderDock();
  }

  function renderHud() {
    var u = state.unit;
    var units = root.EAAStudioUnits ? root.EAAStudioUnits.UNITS : [];
    var opts = units.map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === u.id ? ' selected' : '') + '>G' + x.grade + ' · Unit ' + x.unit + ': ' + esc(x.title) + '</option>';
    }).join('');

    var rail = STAGES.map(function (st) {
      return '<button type="button" class="sh-step' + (state.stage === st.n ? ' on' : '') + '" data-stage="' + st.n + '">' +
        '<b>' + st.n + '</b><span>' + esc(st.name) + '</span></button>';
    }).join('');

    var muted = audio.isMuted && audio.isMuted();
    var hud = document.getElementById('sh-hud');
    hud.innerHTML =
      '<div class="sh-hud-left">' +
        '<a class="st-btn sm" href="../index.html#library" title="Back to Units 1-6 Journey Library">' + ICO.back + '<span>Library</span></a>' +
        '<select class="sh-select" id="sh-unit-sel" aria-label="Choose unit">' + opts + '</select>' +
      '</div>' +
      '<nav class="sh-rail" aria-label="Lesson stages">' + rail + '</nav>' +
      '<div class="sh-hud-right">' +
        '<button type="button" class="sh-timer tabular" id="sh-timer-btn" title="Start or pause 35-min timer">' + ICO.clock + '<span id="sh-timer-val">' + fmtTime(state.timerSec) + '</span></button>' +
        '<button type="button" class="st-btn sm icon-only" id="sh-bell" title="Classroom attention bell">' + ICO.bell + '</button>' +
        '<button type="button" class="st-btn sm icon-only gold" id="sh-cheer" title="Class cheer & sparkle">' + ICO.cheer + '</button>' +
        '<button type="button" class="st-btn sm icon-only" id="sh-mute" title="Toggle sound">' + (muted ? ICO.mute : ICO.vol) + '</button>' +
        '<button type="button" class="st-btn sm icon-only" id="sh-fs" title="Full screen">⛶</button>' +
      '</div>';

    document.getElementById('sh-unit-sel').addEventListener('change', function (e) {
      var found = root.EAAStudioUnits.byId(e.target.value);
      if (found) {
        state.unit = found;
        state.stage = 1;
        resetUnitPanels(found);
        try { root.history.replaceState(null, '', '?unit=' + encodeURIComponent(found.id)); } catch (err) {}
        renderAll();
      }
    });
    [].forEach.call(hud.querySelectorAll('[data-stage]'), function (b) {
      b.addEventListener('click', function () {
        audio.play(SFX.tap, 0.5);
        state.stage = Number(b.getAttribute('data-stage'));
        renderAll();
      });
    });
    document.getElementById('sh-timer-btn').addEventListener('click', function () {
      state.timerOn = !state.timerOn;
      audio.play(SFX.tap, 0.45);
    });
    document.getElementById('sh-bell').addEventListener('click', function () { audio.play(SFX.bell, 0.85); });
    document.getElementById('sh-cheer').addEventListener('click', function () { audio.play(SFX.cheer, 0.85); });
    document.getElementById('sh-mute').addEventListener('click', function () {
      audio.setMuted(!audio.isMuted());
      renderHud();
    });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('sh-fs'));
    }
  }

  function renderStage1(u) {
    var stw = u.seeThinkWonder || {};
    var stems = [
      { tag: '1 · SEE (Look Closely)', text: stw.seeStem || 'I see ___ .' },
      { tag: '2 · THINK (Your Idea)', text: stw.thinkStem || 'I think ___ .' },
      { tag: '3 · WONDER (Ask a Question)', text: stw.wonderStem || 'I wonder ___ ?' }
    ];
    return '<section class="sh-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><span style="font-size:.82rem;font-weight:900;color:var(--teal-dark);text-transform:uppercase">Grade ' + u.grade + ' · Unit ' + u.unit + ' (' + esc(u.pages) + ') · Harvard Visible Thinking</span>' +
        '<h1 style="margin:2px 0 0;font-size:clamp(1.25rem,2vw,1.7rem);font-weight:900">' + esc(u.title) + ' — ' + esc(u.theme) + '</h1></div>' +
        '<div style="display:flex;gap:8px">' +
          '<button type="button" class="st-btn sm gold tabular" id="sh-pair-btn">' + ICO.clock + '<span>Pair Talk: <b id="sh-pair-val">' + state.pairSec + 's</b></span></button>' +
          '<button type="button" class="st-btn sm teal" id="sh-say-bq">' + ICO.vol + '<span>Hear Big Question</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="stw-grid">' +
        '<div class="stw-art">' +
          '<img src="../' + esc(u.cover) + '" alt="' + esc(u.title) + '">' +
          '<div class="stw-bq"><small>Unit Big Question</small><h2>' + esc(u.bigQuestion) + '</h2></div>' +
        '</div>' +
        '<div class="stw-col">' +
          '<div style="background:#FFF8E8;border:2px solid #E4D6BA;border-radius:16px;padding:10px 14px;font-weight:800;font-size:.96rem;color:var(--muted)">' + esc(stw.prompt) + '</div>' +
          stems.map(function (s, idx) {
            return '<div class="stw-stem' + (state.stwIdx === idx ? ' on' : '') + '" data-stw="' + idx + '">' +
              '<span>' + esc(s.tag) + '</span><b>' + esc(s.text) + '</b></div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function vocabArtFor(v, u) {
    if (v && v.img) return '../' + v.img;
    return '../' + (u && u.cover ? u.cover : 'studio/art/journey_banner.webp');
  }

  function renderStage2(u) {
    var scenes = u.dialogicScenes || [];
    var sc = scenes[state.sceneIdx] || scenes[0] || { title: u.title, text: '', crowd: '' };
    var sceneImg = '../' + (sc.img || u.cover);
    var vocab = (u.vocab || []).slice(0, 6);
    var ph = u.phonics || { label: '', words: [] };
    var clueLine = state.activeVocab
      ? ('<b>' + esc(state.activeVocab.w.toUpperCase()) + ':</b> ' + esc(state.activeVocab.clue))
      : 'Tap any Pixar picture card to hear the word &amp; see its clue!';

    return '<section class="sh-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div class="scene-tabs">' +
          scenes.map(function (s, i) {
            return '<button type="button" class="st-btn sm' + (i === state.sceneIdx ? ' teal' : '') + '" data-scene="' + i + '">' + esc(s.title) + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<button type="button" class="st-btn sm gold" id="sh-read-scene">' + ICO.vol + '<span>Hear Story</span></button>' +
          '<button type="button" class="st-btn sm ' + (state.crowdOpen ? 'teal' : 'pink') + '" id="sh-toggle-crowd">' + (state.crowdOpen ? 'Hide Question' : 'Ask the Class!') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="story-grid">' +
        '<div class="story-left">' +
          '<div class="story-theater">' +
            '<img class="bg" src="' + esc(sceneImg) + '" alt="' + esc(sc.title) + '">' +
            '<div class="story-caption">' +
              '<p class="story-text">' + esc(sc.text) + '</p>' +
              (state.crowdOpen ? '<div class="crowd-box">' + esc(sc.crowd) + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="phonics-strip">' +
            '<b style="font-size:.86rem;color:#8A5A1E">Phonics (' + esc(ph.label) + '):</b>' +
            (ph.words || []).map(function (w) {
              return '<button type="button" class="ph-word" data-say="' + esc(w) + '">' + esc(w) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="story-right">' +
          '<div class="vocab-pic-grid">' +
            vocab.map(function (v, vi) {
              var lit = state.activeVocab && state.activeVocab.w === v.w;
              return '<button type="button" class="vocab-pic' + (lit ? ' lit' : '') + '" data-vidx="' + vi + '">' +
                '<div class="vp-art"><img src="' + esc(vocabArtFor(v, u)) + '" alt="' + esc(v.w) + '"></div>' +
                '<div class="vp-lbl">' + esc(v.w) + '</div>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="vocab-clue-bar">' + ICO.vol + '<span>' + clueLine + '</span></div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function renderStage3(u) {
    var ff = u.fabFour || {};
    var roles = [
      { key: 'predict',   label: 'PREDICT',   text: ff.predict },
      { key: 'clarify',   label: 'CLARIFY',   text: ff.clarify },
      { key: 'question',  label: 'QUESTION',  text: ff.question },
      { key: 'summarize', label: 'SUMMARIZE', text: ff.summarize }
    ];
    return '<section class="sh-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><span style="font-size:.82rem;font-weight:900;color:var(--teal-dark);text-transform:uppercase">Singapore Fab Four · Tap Each Monster to Reveal Its Mission!</span>' +
        '<h2 style="margin:2px 0 0;font-size:clamp(1.2rem,1.9vw,1.55rem);font-weight:900">4 Teams · 4 Detective Superpowers</h2></div>' +
        '<button type="button" class="st-btn sm pink" id="sh-open-boss">' + ICO.plus + '<span>Kid-Made Boss Question</span></button>' +
      '</div>' +
      '<div class="fab-grid">' +
        roles.map(function (r, idx) {
          var t = TEAMS[idx];
          var done = state.fabDone[idx];
          var open = state.fabReveal[idx] || done;
          return '<div class="fab-card' + (done ? ' done' : '') + '" style="--t-col:' + t.color + ';--t-dark:' + t.dark + ';--t-tint:' + t.tint + '">' +
            '<div class="fab-avatar"><img src="' + (done ? t.cheer : (open ? t.think : t.img)) + '" alt="' + esc(t.name) + '"></div>' +
            '<div class="fab-right">' +
              '<span class="fab-role-pill">' + esc(t.name) + ' · ' + esc(r.label) + '</span>' +
              (open
                ? '<p class="fab-prompt">' + esc(r.text) + '</p>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                    '<button type="button" class="st-btn sm ' + (done ? 'green' : 'teal') + '" data-fab-done="' + idx + '">' + (done ? '✓ +20 XP Awarded!' : '+20 XP Team Shared!') + '</button>' +
                  '</div>'
                : '<button type="button" class="st-btn gold" data-fab-open="' + idx + '" style="align-self:flex-start;min-height:52px">Reveal ' + esc(t.name) + '\'s Mission!</button>') +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  function renderStage4(u) {
    var rg = u.realGame || { title: 'Unit Builder Game', desc: '', route: 'games/unit-lab/index.html' };
    var extras = u.extraGames || [];
    return '<section class="sh-card">' +
      '<div class="game-launch">' +
        '<div class="gl-art"><img src="../' + esc(u.cover) + '" alt="' + esc(rg.title) + '"></div>' +
        '<div class="gl-info">' +
          '<span style="align-self:flex-start;background:#FFE4EC;color:#9F1239;border:1.5px solid #FF5FA2;border-radius:999px;padding:4px 12px;font-size:.78rem;font-weight:900;text-transform:uppercase">Hands-On Playable Game · Zero Fake Quizzes</span>' +
          '<h2>' + esc(rg.title) + '</h2>' +
          '<p>' + esc(rg.desc) + '</p>' +
          '<a class="st-btn pink gl-cta" href="../' + esc(rg.route) + '">' + ICO.play + '<span>Play ' + esc(rg.title) + ' Now</span></a>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            extras.map(function (ex) {
              return '<a class="st-btn sm" href="../' + esc(ex.route) + '">' + esc(ex.title) + '</a>';
            }).join('') +
            '<a class="st-btn sm gold" href="home.html?unit=' + encodeURIComponent(u.id) + '">' + ICO.home + '<span>Preview Home Mission</span></a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function renderStage5(u) {
    var cps = u.comicPrompts || [];
    return '<section class="sh-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><span style="font-size:.82rem;font-weight:900;color:var(--teal-dark);text-transform:uppercase">Book Creator 3-Panel Avatar Comic · Exit Writing</span>' +
        '<h2 style="margin:2px 0 0;font-size:clamp(1.15rem,1.8vw,1.5rem);font-weight:900">Capitals · Finger Spaces · Full Stops</h2></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="st-btn sm gold" id="sh-star-chair">' + ICO.cheer + '<span>Author\'s Star Chair</span></button>' +
          '<button type="button" class="st-btn sm ' + (state.xpAwarded ? 'green' : 'teal') + '" id="sh-award-xp">' + (state.xpAwarded ? 'Writing XP Sent to Class Board!' : 'Award +15 Writing XP to Class') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="comic-panels">' +
        state.comicPanels.map(function (p, i) {
          var t = TEAMS[p.team] || TEAMS[0];
          var imgSrc = p.mood === 'cheer' ? t.cheer : (p.mood === 'think' ? t.think : t.img);
          var lbl = (cps[i] && cps[i].label) || ('Panel ' + (i + 1));
          return '<div class="comic-panel">' +
            '<div class="cp-top">' +
              '<span class="cp-num">' + (i + 1) + ' · ' + esc(lbl) + '</span>' +
              '<div class="cp-pick">' +
                TEAMS.map(function (tm, ti) {
                  return '<button type="button" class="cp-mini' + (p.team === ti ? ' on' : '') + '" data-cp-team="' + i + ':' + ti + '" title="' + esc(tm.name) + '"><img src="' + tm.img + '" alt=""></button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="cp-hero"><img src="' + imgSrc + '" alt="' + esc(t.name) + '"></div>' +
            '<textarea class="cp-bubble" data-cp-text="' + i + '" aria-label="Panel ' + (i + 1) + ' speech bubble">' + esc(p.text) + '</textarea>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  function renderStage() {
    var u = state.unit;
    var stageEl = document.getElementById('sh-stage');
    if (state.stage === 1) stageEl.innerHTML = renderStage1(u);
    else if (state.stage === 2) stageEl.innerHTML = renderStage2(u);
    else if (state.stage === 3) stageEl.innerHTML = renderStage3(u);
    else if (state.stage === 4) stageEl.innerHTML = renderStage4(u);
    else stageEl.innerHTML = renderStage5(u);

    /* Wire stage interactions */
    var pairBtn = document.getElementById('sh-pair-btn');
    if (pairBtn) pairBtn.addEventListener('click', function () {
      if (state.pairSec === 0) state.pairSec = 30;
      state.pairOn = !state.pairOn;
      audio.play(SFX.tap, 0.5);
    });
    var bqBtn = document.getElementById('sh-say-bq');
    if (bqBtn) bqBtn.addEventListener('click', function () { speak(u.bigQuestion); });

    [].forEach.call(stageEl.querySelectorAll('[data-stw]'), function (el) {
      el.addEventListener('click', function () {
        state.stwIdx = Number(el.getAttribute('data-stw'));
        audio.play(SFX.tap, 0.45);
        renderStage();
      });
    });

    [].forEach.call(stageEl.querySelectorAll('[data-scene]'), function (b) {
      b.addEventListener('click', function () {
        state.sceneIdx = Number(b.getAttribute('data-scene'));
        state.crowdOpen = false;
        audio.play(SFX.tap, 0.45);
        renderStage();
      });
    });
    var crowdBtn = document.getElementById('sh-toggle-crowd');
    if (crowdBtn) crowdBtn.addEventListener('click', function () {
      state.crowdOpen = !state.crowdOpen;
      audio.play(SFX.sparkle, 0.65);
      renderStage();
    });
    var readBtn = document.getElementById('sh-read-scene');
    if (readBtn) readBtn.addEventListener('click', function () {
      var sc = (u.dialogicScenes || [])[state.sceneIdx];
      if (sc) speak(sc.text);
    });
    [].forEach.call(stageEl.querySelectorAll('[data-vidx]'), function (b) {
      b.addEventListener('click', function () {
        var v = (u.vocab || [])[Number(b.getAttribute('data-vidx'))];
        if (!v) return;
        state.activeVocab = v;
        audio.play(SFX.sparkle, 0.6);
        speak(v.w, v.mp3);
        renderStage();
      });
    });
    [].forEach.call(stageEl.querySelectorAll('[data-say]'), function (b) {
      b.addEventListener('click', function () {
        speak(b.getAttribute('data-say'), b.getAttribute('data-mp3'));
      });
    });
    [].forEach.call(stageEl.querySelectorAll('[data-fab-open]'), function (b) {
      b.addEventListener('click', function () {
        var idx = Number(b.getAttribute('data-fab-open'));
        state.fabReveal[idx] = true;
        audio.play(SFX.sparkle, 0.7);
        renderStage();
      });
    });

    [].forEach.call(stageEl.querySelectorAll('[data-fab-done]'), function (b) {
      b.addEventListener('click', function () {
        var idx = Number(b.getAttribute('data-fab-done'));
        if (!state.fabDone[idx]) {
          state.fabDone[idx] = true;
          addTeamPoints(idx, 20);
          renderStage();
        }
      });
    });
    var bossBtn = document.getElementById('sh-open-boss');
    if (bossBtn) bossBtn.addEventListener('click', function () {
      state.bossModal = true;
      state.bossReveal = false;
      renderModal();
    });

    [].forEach.call(stageEl.querySelectorAll('[data-cp-team]'), function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-cp-team').split(':');
        state.comicPanels[Number(parts[0])].team = Number(parts[1]);
        audio.play(SFX.tap, 0.4);
        renderStage();
      });
    });
    [].forEach.call(stageEl.querySelectorAll('[data-cp-text]'), function (ta) {
      ta.addEventListener('input', function () {
        state.comicPanels[Number(ta.getAttribute('data-cp-text'))].text = ta.value;
      });
    });
    var scBtn = document.getElementById('sh-star-chair');
    if (scBtn) scBtn.addEventListener('click', function () {
      audio.play(SFX.fanfare, 0.8);
      state.starChair = true;
      renderModal();
    });
    var xpBtn = document.getElementById('sh-award-xp');
    if (xpBtn) xpBtn.addEventListener('click', function () {
      if (state.xpAwarded) return;
      state.xpAwarded = true;
      audio.play(SFX.cheer, 0.85);
      if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
        root.EAAGameXpInbox.awardActiveClass({
          runId: 'studio-' + u.id + '-' + Date.now(),
          amount: 15,
          reason: 'Living Studio Writing XP: ' + u.title,
          gameTitle: 'Living Literacy Studio',
          icon: '✏️'
        });
      }
      renderStage();
    });
  }

  function renderDock() {
    var dock = document.getElementById('sh-dock');
    dock.innerHTML =
      '<div class="sh-teams">' +
        TEAMS.map(function (t, i) {
          return '<div class="sh-team' + (state.activeTeam === i ? ' on' : '') + '" style="--t-col:' + t.color + ';--t-dark:' + t.dark + ';--t-tint:' + t.tint + '" data-pick-team="' + i + '">' +
            '<img src="' + t.img + '" alt="' + esc(t.name) + '">' +
            '<div class="sh-team-meta"><b>' + esc(t.name) + '</b><span class="tabular">' + state.scores[i] + ' XP</span></div>' +
            '<button type="button" class="sh-pu' + (state.boosts[i] ? ' armed' : '') + '" data-boost="' + i + '" title="Arm Gimkit 2x Boost">2x</button>' +
            '<button type="button" class="st-btn sm" style="min-height:34px;padding:4px 9px" data-plus="' + i + '">+10</button>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="sh-nav-btns">' +
        '<button type="button" class="st-btn sm" id="sh-prev"' + (state.stage <= 1 ? ' disabled' : '') + '>' + ICO.prev + '<span>Back</span></button>' +
        '<button type="button" class="st-btn sm teal" id="sh-next"' + (state.stage >= 5 ? ' disabled' : '') + '><span>Next</span>' + ICO.next + '</button>' +
      '</div>';

    [].forEach.call(dock.querySelectorAll('[data-pick-team]'), function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        state.activeTeam = Number(el.getAttribute('data-pick-team'));
        audio.play(SFX.tap, 0.4);
        renderDock();
      });
    });
    [].forEach.call(dock.querySelectorAll('[data-boost]'), function (b) {
      b.addEventListener('click', function () {
        var idx = Number(b.getAttribute('data-boost'));
        state.boosts[idx] = !state.boosts[idx];
        audio.play(SFX.sparkle, 0.65);
        renderDock();
      });
    });
    [].forEach.call(dock.querySelectorAll('[data-plus]'), function (b) {
      b.addEventListener('click', function () {
        addTeamPoints(Number(b.getAttribute('data-plus')), 10);
      });
    });
    var prev = document.getElementById('sh-prev');
    var next = document.getElementById('sh-next');
    if (prev) prev.addEventListener('click', function () { if (state.stage > 1) { state.stage--; audio.play(SFX.tap, 0.45); renderAll(); } });
    if (next) next.addEventListener('click', function () { if (state.stage < 5) { state.stage++; audio.play(SFX.tap, 0.45); renderAll(); } });
  }

  function renderModal() {
    var mr = document.getElementById('sh-modal-root');
    if (!state.bossModal && !state.starChair) { mr.innerHTML = ''; return; }
    if (state.bossModal) {
      mr.innerHTML = '<div class="sh-modal-bg"><div class="sh-modal">' +
        '<h2 style="margin:0;font-weight:900">KitCollab · Kid-Made Boss Question</h2>' +
        '<p style="margin:0;color:var(--muted);font-weight:700">One team invents a tricky question from today\'s unit. Another team answers for +30 XP!</p>' +
        '<input id="boss-q" style="padding:12px;border-radius:14px;border:2px solid var(--border);font:800 1.05rem inherit" placeholder="Type the kids\' Boss Question..." value="' + esc(state.bossQ) + '">' +
        '<input id="boss-a" style="padding:12px;border-radius:14px;border:2px solid var(--border);font:800 1rem inherit" placeholder="Secret Answer (optional)..." value="' + esc(state.bossA) + '">' +
        (state.bossReveal && state.bossA ? '<div class="crowd-box">Answer: ' + esc(state.bossA) + '</div>' : '') +
        '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' +
          '<button type="button" class="st-btn sm gold" id="boss-rev">Reveal Answer</button>' +
          '<button type="button" class="st-btn sm green" id="boss-win">+30 XP to ' + esc(TEAMS[state.activeTeam].name) + '</button>' +
          '<button type="button" class="st-btn sm" id="boss-close">Close</button>' +
        '</div>' +
      '</div></div>';
      document.getElementById('boss-q').addEventListener('input', function (e) { state.bossQ = e.target.value; });
      document.getElementById('boss-a').addEventListener('input', function (e) { state.bossA = e.target.value; });
      document.getElementById('boss-rev').addEventListener('click', function () { state.bossReveal = true; audio.play(SFX.sparkle, 0.7); renderModal(); });
      document.getElementById('boss-win').addEventListener('click', function () { addTeamPoints(state.activeTeam, 30); state.bossModal = false; renderModal(); });
      document.getElementById('boss-close').addEventListener('click', function () { state.bossModal = false; renderModal(); });
      return;
    }
    if (state.starChair) {
      mr.innerHTML = '<div class="sh-modal-bg"><div class="sh-modal" style="width:min(1060px,100%)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<h2 style="margin:0;font-weight:900">Author\'s Star Chair · ' + esc(state.unit.title) + '</h2>' +
          '<button type="button" class="st-btn sm" id="sc-close">Close</button>' +
        '</div>' +
        '<div class="comic-panels">' +
          state.comicPanels.map(function (p, i) {
            var t = TEAMS[p.team] || TEAMS[0];
            return '<div class="comic-panel"><span class="cp-num">Panel ' + (i + 1) + '</span>' +
              '<div class="cp-hero"><img src="' + t.cheer + '" alt=""></div>' +
              '<div style="background:#FFFFFF;border:2px solid var(--ink);border-radius:14px;padding:12px;font-size:1.15rem;font-weight:900">' + esc(p.text) + '</div></div>';
          }).join('') +
        '</div>' +
      '</div></div>';
      document.getElementById('sc-close').addEventListener('click', function () { state.starChair = false; renderModal(); });
    }
  }

  function renderAll() {
    renderHud();
    renderStage();
    renderDock();
  }

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight' && state.stage < 5) { state.stage++; renderAll(); }
    if (e.key === 'ArrowLeft' && state.stage > 1) { state.stage--; renderAll(); }
  });

  if (state.unit) renderAll();
})(window);
