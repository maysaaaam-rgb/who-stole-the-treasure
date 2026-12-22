/* ==========================================================================
   FIELD JOURNAL & GRAPHIC NOVEL LESSON CONTROLLER (app.js)
   4 Connected Beats: 1. Watch (5m) -> 2. Interactive Comic (8m) ->
                      3. 60s 2P/3D Games (14m) -> 4. Speak & Field-Note (8m)
   ========================================================================== */
(function (root) {
  'use strict';

  var AudioEng = root.StoryAudio;

  var BEATS = [
    { id: 'watch',  num: '1', label: 'Watch & Hook',       mins: 5 },
    { id: 'comic',  num: '2', label: 'Interactive Comic',  mins: 8 },
    { id: 'play',   num: '3', label: '2P & 3D Games',      mins: 14 },
    { id: 'action', num: '4', label: 'Speak & Field Note', mins: 8 }
  ];

  var writingDone = false; // the +25 team points are given once
  var TEAMS = [
    { id: 'pink',   name: 'Emberwing',   avatar: '../season2/art/m_emberwing.webp',   score: 0 },
    { id: 'blue',   name: 'Aquafind',    avatar: '../season2/art/m_aquafind.webp',    score: 0 },
    { id: 'yellow', name: 'Sparktail',   avatar: '../season2/art/m_sparktail.webp',   score: 0 },
    { id: 'green',  name: 'Florasprout', avatar: '../season2/art/m_florasprout.webp', score: 0 }
  ];

  var COMIC_PANELS = [
    {
      num: 'Panel 1 · Cairo',
      fact: 'Book p. 72',
      img: 'art/scene_1_cairo_book.webp',
      clip: 'act_1',
      text: 'Jannah opened an <span class="np-hl">ancient</span> golden book in Cairo. Bright light swirled around her red <span class="np-hl">glasses</span>!'
    },
    {
      num: 'Panel 2 · River Nile',
      fact: '3,500+ years ago',
      img: 'art/scene_2_nile_chariot.webp',
      clip: 'act_2',
      text: 'WHOOSH! Beside the Nile, a smiling <span class="np-hl">pharaoh</span> rode past in a fast golden <span class="np-hl">chariot</span>!'
    },
    {
      num: 'Panel 3 · Vault',
      fact: 'Keep memories safe',
      img: 'art/scene_3_capsule_vault.webp',
      clip: 'act_4',
      text: 'Jannah packed special objects inside a golden <span class="np-hl">time capsule</span> to share with kids in the <span class="np-hl">future</span>!'
    },
    {
      num: 'Panel 4 · Future City',
      fact: '50 years ahead!',
      img: 'art/card_future.webp',
      clip: 'act_5',
      text: 'What would YOU put inside a <span class="np-hl">time capsule</span> for children in the <span class="np-hl">future</span> to discover?'
    }
  ];

  var GAMES = [
    { id: 'runner2d', label: '60s 2P Split-Screen Runner 2D', url: 'runner2d.html' },
    { id: 'cannon3d', label: '3D Monster Cannon (Egypt Set)', url: '../games/cannon3d/index.html?teams=4&rounds=2&board=1&set=g3-u5-vocab' },
    { id: 'bowling3d', label: '3D Monster Bowling (Story Set)', url: '../games/bowling3d/index.html?teams=4&rounds=2&board=1&set=g3-u5-timebook' }
  ];

  var PEER_QS = [
    { q: 'WHO rode in the golden chariot beside the Nile?', img: 'art/card_pharaoh.webp', clip: 'qw_who' },
    { q: 'WHAT did Jannah wear on her eyes in Cairo?',      img: 'art/card_glasses.webp', clip: 'qw_what' },
    { q: 'WHEN will children open our golden time capsule?', img: 'art/card_future.webp',  clip: 'qw_when' }
  ];

  var WORD_BANK = [
    { word: 'pharaoh',      img: 'art/card_pharaoh.webp',      clip: 'w_pharaoh' },
    { word: 'chariot',      img: 'art/card_chariot.webp',      clip: 'w_chariot' },
    { word: 'ancient',      img: 'art/card_ancient_book.webp', clip: 'w_ancient' },
    { word: 'glasses',      img: 'art/card_glasses.webp',      clip: 'w_glasses' },
    { word: 'time capsule', img: 'art/card_time_capsule.webp', clip: 'w_capsule' },
    { word: 'future',       img: 'art/card_future.webp',       clip: 'w_future' }
  ];

  var state = {
    beatIdx: 0,
    done: {},
    activeTeam: 0,
    activePanel: 0,
    gameIdx: 0,
    showBank: true,
    timerSec: 300,
    timerOn: false
  };

  function $(id) { return document.getElementById(id); }

  /* Lightweight 60fps Celebration Confetti */
  function burstConfetti(n) {
    var c = $('fxCanvas');
    if (!c) return;
    var ctx = c.getContext('2d');
    c.width = root.innerWidth; c.height = root.innerHeight;
    var cols = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#ffe47a'];
    var pts = [];
    for (var i = 0; i < (n || 60); i++) {
      pts.push({
        x: c.width * (0.25 + Math.random() * 0.5), y: c.height * 0.3,
        vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 9,
        s: 8 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25,
        col: cols[i % cols.length]
      });
    }
    var frames = 0;
    function step() {
      frames++;
      ctx.clearRect(0, 0, c.width, c.height);
      var alive = 0;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.rot += p.vr;
        if (p.y < c.height + 24) {
          alive++;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.65);
          ctx.restore();
        }
      }
      if (alive > 0 && frames < 110) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    requestAnimationFrame(step);
  }

  function renderBeatsNav() {
    var nav = $('beatNav');
    if (!nav) return;
    nav.innerHTML = BEATS.map(function (b, i) {
      var cls = 'beat-pill' + (i === state.beatIdx ? ' active' : (state.done[b.id] ? ' done' : ''));
      return '<button type="button" class="' + cls + '" data-bi="' + i + '">' +
        '<span class="beat-num">' + b.num + '</span>' +
        '<span>' + b.label + ' (' + b.mins + 'm)</span>' +
      '</button>';
    }).join('');
    nav.querySelectorAll('.beat-pill').forEach(function (btn) {
      btn.onclick = function () { goBeat(Number(btn.getAttribute('data-bi') || 0)); };
    });
    if ($('prevBeatBtn')) $('prevBeatBtn').disabled = (state.beatIdx === 0);
    if ($('nextBeatBtn')) $('nextBeatBtn').disabled = (state.beatIdx === BEATS.length - 1);
  }

  function renderTeams() {
    var el = $('fjTeams');
    if (!el) return;
    el.innerHTML = TEAMS.map(function (t, i) {
      return '<button type="button" class="t-chip ' + t.id + (i === state.activeTeam ? ' turn' : '') + '" data-ti="' + i + '" title="Tap to select or award +10 pts">' +
        '<img src="' + t.avatar + '" alt="' + t.name + '">' +
        '<span>' + t.name + ' · ' + t.score + '</span>' +
      '</button>';
    }).join('');
    el.querySelectorAll('.t-chip').forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute('data-ti') || 0);
        if (state.activeTeam === i) { TEAMS[i].score += 10; AudioEng.correct(); }
        else { state.activeTeam = i; AudioEng.tap(); }
        renderTeams();
      };
    });
  }

  function goBeat(nextIdx) {
    if (nextIdx < 0 || nextIdx >= BEATS.length) return;
    var prevIdx = state.beatIdx;
    state.done[BEATS[prevIdx].id] = true;
    var dir = nextIdx >= prevIdx ? 1 : -1;
    state.beatIdx = nextIdx;
    var beat = BEATS[nextIdx];
    state.timerSec = beat.mins * 60;
    state.timerOn = true;
    paintTimer();
    AudioEng.pageTurn();
    renderBeatsNav();

    var stage = $('fjStage');
    var oldPane = stage.querySelector('.beat-pane:not(.exiting)');
    var pane = document.createElement('section');
    pane.className = 'beat-pane ' + (dir >= 0 ? 'in-right' : 'in-left');
    renderBeatInto(beat.id, pane);
    stage.appendChild(pane);

    void pane.offsetWidth;
    pane.classList.remove('in-right', 'in-left');
    if (oldPane) {
      oldPane.classList.add('exiting', dir >= 0 ? 'out-left' : 'out-right');
      setTimeout(function () { if (oldPane.parentNode) oldPane.remove(); }, 480);
    }
  }

  function renderBeatInto(id, pane) {
    if (id === 'watch')  renderWatch(pane);
    else if (id === 'comic')  renderComic(pane);
    else if (id === 'play')   renderPlay(pane);
    else if (id === 'action') renderAction(pane);
  }

  /* ========================================================================
     BEAT 1 — WATCH: AUTO-FITTED 16:9 VIDEO CINEMA + CLICKABLE CHAPTERS
     ======================================================================== */
  function renderWatch(pane) {
    pane.innerHTML =
      '<div class="watch-grid">' +
        '<div class="comic-card video-cinema">' +
          '<video id="hookVideo" src="../season2/video/mystery-intro.mp4" poster="art/scene_theater_stage.webp" controls playsinline></video>' +
          '<div class="video-chapter-bar">' +
            '<button type="button" class="fj-btn gold sm" data-seek="0">00:00 The Spark</button>' +
            '<button type="button" class="fj-btn sm" data-seek="3">00:03 Cairo Portal</button>' +
            '<button type="button" class="fj-btn sm" data-seek="6">00:06 Golden Egypt</button>' +
            '<button type="button" class="fj-btn blue sm" id="introVoiceBtn">Listen Intro</button>' +
          '</div>' +
        '</div>' +
        '<div class="comic-card hook-panel">' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<span class="hook-tag">BEAT 1 · WATCH &amp; WONDER (5 MIN)</span>' +
            '<h1 class="hook-heading">If you could send ONE message 50 years into the future, what would you put inside?</h1>' +
            '<div class="pre-watch-list">' +
              '<div class="pw-item" data-clip="qw_who"><span class="pw-num">1</span><span>Watch for <strong>WHO</strong> rules Ancient Egypt.</span></div>' +
              '<div class="pw-item" data-clip="qw_what"><span class="pw-num">2</span><span>Spot <strong>WHAT</strong> bright red thing Jannah wears.</span></div>' +
              '<div class="pw-item" data-clip="qw_when"><span class="pw-num">3</span><span>Think: <strong>WHEN</strong> will kids open our Time Capsule?</span></div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="fj-btn green" id="toComicBtn" style="width:100%;font-size:1.12rem">Open the 4-Panel Interactive Comic &rarr;</button>' +
        '</div>' +
      '</div>';

    var vid = pane.querySelector('#hookVideo');
    pane.querySelectorAll('[data-seek]').forEach(function (b) {
      b.onclick = function () {
        AudioEng.tap();
        if (vid) { vid.currentTime = Number(b.getAttribute('data-seek') || 0); vid.play().catch(function () {}); }
      };
    });
    pane.querySelector('#introVoiceBtn').onclick = function () { AudioEng.speakClip('welcome', 'Welcome to The Golden Time Capsule!'); };
    pane.querySelectorAll('.pw-item').forEach(function (it) {
      it.onclick = function () { AudioEng.tap(); AudioEng.speakClip(it.getAttribute('data-clip'), it.textContent); };
    });
    pane.querySelector('#toComicBtn').onclick = function () { goBeat(1); };
  }

  /* ========================================================================
     BEAT 2 — READ: 4-PANEL INTERACTIVE GRAPHIC NOVEL (ZERO STICKERS!)
     ======================================================================== */
  function renderComic(pane) {
    pane.innerHTML =
      '<div class="comic-grid-4">' +
        COMIC_PANELS.map(function (p, i) {
          return '<article class="comic-card novel-panel' + (i === state.activePanel ? ' active' : '') + '" data-pi="' + i + '">' +
            '<div class="np-art-wrap">' +
              '<img src="' + p.img + '" alt="' + p.num + '">' +
              '<span class="np-badge">' + p.num + '</span>' +
              '<span class="np-fact-pill">' + p.fact + '</span>' +
            '</div>' +
            '<div class="np-caption">' +
              '<div class="np-text">' + p.text + '</div>' +
              '<button type="button" class="fj-btn gold sm" data-play="' + i + '">Listen</button>' +
            '</div>' +
          '</article>';
        }).join('') +
      '</div>';

    pane.querySelectorAll('.novel-panel').forEach(function (card) {
      card.onclick = function () {
        var i = Number(card.getAttribute('data-pi') || 0);
        state.activePanel = i;
        AudioEng.tap();
        AudioEng.speakClip(COMIC_PANELS[i].clip, COMIC_PANELS[i].text.replace(/<[^>]+>/g, ''));
        pane.querySelectorAll('.novel-panel').forEach(function (c, idx) { c.classList.toggle('active', idx === i); });
      };
    });
  }

  /* ========================================================================
     BEAT 3 — PLAY: 60s 2P SPLIT-SCREEN 2D RUNNER + 3D ARENA HUB
     ======================================================================== */
  function renderPlay(pane) {
    var cur = GAMES[state.gameIdx];
    pane.innerHTML =
      '<div class="play-wrap">' +
        '<div class="play-tabs">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            GAMES.map(function (g, i) {
              return '<button type="button" class="fj-btn sm ' + (i === state.gameIdx ? 'gold' : '') + '" data-gi="' + i + '">' + g.label + '</button>';
            }).join('') +
          '</div>' +
          '<a class="fj-btn blue sm" href="' + cur.url + '" target="_blank" rel="noopener">Open Full-Screen Tab</a>' +
        '</div>' +
        '<div class="comic-card play-frame">' +
          '<iframe src="' + cur.url + '" title="' + cur.label + '" allow="autoplay; fullscreen"></iframe>' +
        '</div>' +
      '</div>';

    pane.querySelectorAll('[data-gi]').forEach(function (b) {
      b.onclick = function () {
        state.gameIdx = Number(b.getAttribute('data-gi') || 0);
        AudioEng.tap();
        renderPlay(pane);
      };
    });
  }

  /* ========================================================================
     BEAT 4 — SPEAK & CALM FIELD-NOTE EXIT (ROCK-STILL WRITING TEXT!)
     ======================================================================== */
  function renderAction(pane) {
    pane.innerHTML =
      '<div class="action-grid">' +
        '<div class="comic-card speak-col">' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<span class="hook-tag">3-MINUTE SPEAKING CHECK · TEAMS ANSWER ALOUD</span>' +
            PEER_QS.map(function (pq, i) {
              return '<div class="obs-card" data-pq="' + i + '">' +
                '<img src="' + pq.img + '" alt="Clue">' +
                '<div style="font-weight:900;font-size:1.14rem;flex:1">' + pq.q + '</div>' +
                '<span class="fj-btn gold sm">Listen</span>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<button type="button" class="fj-btn green" id="teamSpeakWinBtn" style="width:100%">Team Spoke Clearly! (+20 Pts)</button>' +
        '</div>' +

        '<div class="comic-card exit-col">' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
              '<span class="hook-tag" style="background:var(--gold);color:var(--ink)">5-MINUTE CALM FIELD-NOTE EXIT</span>' +
              '<button type="button" class="fj-btn sm" id="toggleBankBtn">' + (state.showBank ? 'Hide Word Bank' : 'Show Word Bank') + '</button>' +
            '</div>' +
            '<div class="starter-box">In Ancient Egypt, I saw a _______. I put my _______ in a time capsule for the future!</div>' +
            (state.showBank
              ? '<div class="wb-grid">' + WORD_BANK.map(function (wb, idx) {
                  return '<button type="button" class="wb-pill" data-wb="' + idx + '"><img src="' + wb.img + '" alt="' + wb.word + '"><span>' + wb.word + '</span></button>';
                }).join('') + '</div>'
              : '') +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<button type="button" class="fj-btn green" id="celebrateWritingBtn">Celebrate Class Writing XP!</button>' +
            '<a class="fj-btn blue" href="../season2/floor-homework.html" target="_blank" rel="noopener">Lantern Floor Homework</a>' +
            '<a class="fj-btn gold" href="printable-exit-slip.html" target="_blank" rel="noopener">Print Exit Slips</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    pane.querySelectorAll('.obs-card').forEach(function (c) {
      c.onclick = function () {
        var pq = PEER_QS[Number(c.getAttribute('data-pq') || 0)];
        AudioEng.tap();
        if (pq) AudioEng.speakClip(pq.clip, pq.q);
      };
    });
    pane.querySelector('#teamSpeakWinBtn').onclick = function () {
      TEAMS[state.activeTeam].score += 20;
      state.activeTeam = (state.activeTeam + 1) % TEAMS.length;
      AudioEng.fanfare();
      burstConfetti(55);
      renderTeams();
    };
    pane.querySelector('#toggleBankBtn').onclick = function () {
      state.showBank = !state.showBank;
      AudioEng.tap();
      renderAction(pane);
    };
    pane.querySelectorAll('.wb-pill').forEach(function (b) {
      b.onclick = function () {
        var wb = WORD_BANK[Number(b.getAttribute('data-wb') || 0)];
        AudioEng.tap();
        if (wb) AudioEng.speakClip(wb.clip, wb.word);
      };
    });
    pane.querySelector('#celebrateWritingBtn').onclick = function () {
      if (!writingDone) TEAMS.forEach(function (t) { t.score += 25; });
      writingDone = true;
      AudioEng.fanfare();
      burstConfetti(100);
      renderTeams();
      if (window.EAALessonXp) window.EAALessonXp.ask({ grade: 'g3', lesson: 's2-theater', title: 'Storybook Theater' });
    };
  }

  function paintTimer() {
    var m = Math.floor(state.timerSec / 60), s = state.timerSec % 60;
    if ($('timerTxt')) $('timerTxt').textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  function init() {
    renderTeams();
    renderBeatsNav();
    $('prevBeatBtn').onclick = function () { goBeat(state.beatIdx - 1); };
    $('nextBeatBtn').onclick = function () { goBeat(state.beatIdx + 1); };
    $('timerBtn').onclick = function () { state.timerOn = !state.timerOn; AudioEng.tap(); };
    $('guideBtn').onclick = function () { $('guideBg').classList.add('open'); AudioEng.tap(); };
    $('closeGuideBtn').onclick = function () { $('guideBg').classList.remove('open'); };
    $('guideBg').onclick = function (e) { if (e.target === $('guideBg')) $('guideBg').classList.remove('open'); };
    $('fsBtn').onclick = function () {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      else document.exitFullscreen().catch(function () {});
    };

    setInterval(function () {
      if (!state.timerOn || state.timerSec <= 0) return;
      state.timerSec--;
      paintTimer();
      if (state.timerSec === 0) { state.timerOn = false; AudioEng.bell(); }
    }, 1000);

    var m = location.search.match(/[?&]beat=(\d+)/);
    var start = m ? Math.min(BEATS.length - 1, Math.max(0, Number(m[1]))) : 0;
    goBeat(start);
  }

  root.FieldJournalLesson = { go: goBeat };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
