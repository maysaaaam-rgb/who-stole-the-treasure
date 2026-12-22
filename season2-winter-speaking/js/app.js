/* ============================================================================
   WINTER SPEAKING ADVENTURE SHOW — INTERACTIVE SMARTBOARD ENGINE
   Supports Grade 3 (Winter Market & Cafe) & Grade 4 (Dream Weekend & Mystery)
   ============================================================================ */
(function () {
  'use strict';

  var TEAMS = [
    { id: 'pink', name: 'Emberwing', color: '#FF5FA2', img: '../assets/monsters/emberwing_stage_growing.webp' },
    { id: 'blue', name: 'Aquafind', color: '#4F9DFF', img: '../assets/monsters/aquafind_stage_growing.webp' },
    { id: 'yellow', name: 'Sparktail', color: '#FFB320', img: '../assets/monsters/sparktail_stage_growing.webp' },
    { id: 'green', name: 'Florasprout', color: '#2FC58A', img: '../assets/monsters/florasprout_stage_growing.webp' }
  ];

  var params = new URLSearchParams(window.location.search);
  var initialGrade = params.get('grade') === 'g4' ? 'g4' : 'g3';
  var initialStep = Math.max(0, Math.min(6, parseInt(params.get('step') || '0', 10) || 0));

  var state = {
    grade: initialGrade,
    step: 0,
    doneSteps: { g3: {}, g4: {} },
    scores: { g3: [0, 0, 0, 0], g4: [0, 0, 0, 0] },
    activeTeam: -1,
    spinningCafe: false,
    lantern: 14,
    mainTimerSec: 3600,
    mainTimerRunning: false,
    mainTimerId: null,
    miniTimerSec: 0,
    miniTimerId: null,
    snowOn: true,
    // Interactive block sub-states
    qwIdx: 0,
    qwSolved: false,
    hookIdx: 0,
    hookHidden: false,
    hookTab: params.get('hookTab') === 'tiles' ? 'tiles' : 'menu',
    tileIdx: 0,
    tilePlaced: [],
    tileShuffled: [],
    spinState: {
      item: '2 Hot Chocolates',
      price: '7 Coins',
      mood: 'In a Big Hurry',
      twist: 'TOO EXPENSIVE! Customer only has 4 coins — bargain politely!',
      swapped: false
    },
    charIdx: 0,
    charHidden: false,
    charShowClues: false,
    mysteryClues: {},
    mysteryCleared: {},
    mysterySolved: false,
    mysteryView: 'pedestal',
    spotRound: params.get('spotRound') === '1' ? 1 : 0,
    spotCoverB: false,
    spotFound: { 0: {}, 1: {} },
    spotLastText: 'Tap directly on Picture A or Picture B when a team spots a difference and speaks both halves!',
    sceneIdx: 0,
    sceneTwistOpen: false,
    wordBankOpen: false,
    xpAwarded: false
  };

  function L() { return window.WINTER_LESSONS[state.grade]; }
  function B() { return L().blocks[state.step]; }
  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var t = $('toast-banner');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function fmtTime(sec) {
    var s = Math.max(0, sec | 0);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function clearMiniTimer() {
    if (state.miniTimerId) {
      clearInterval(state.miniTimerId);
      state.miniTimerId = null;
    }
  }

  function startMiniTimer(seconds, labelId) {
    clearMiniTimer();
    state.miniTimerSec = seconds;
    var el = $(labelId);
    if (el) el.textContent = fmtTime(state.miniTimerSec);
    WinterAudio.tap();
    state.miniTimerId = setInterval(function () {
      state.miniTimerSec--;
      var node = $(labelId);
      if (node) node.textContent = fmtTime(state.miniTimerSec);
      if (state.miniTimerSec <= 0) {
        clearMiniTimer();
        WinterAudio.bell();
        showToast('Time is up! Ring the bell and swap or share!');
      }
    }, 1000);
  }

  function chargeLantern(delta) {
    state.lantern = Math.min(100, Math.max(14, state.lantern + delta));
    $('lantern-fill').style.width = state.lantern + '%';
    $('lantern-pct').textContent = state.lantern + '%';
  }

  /* ---- Confetti & GPU Snowfall ---- */
  var confettiPieces = [];
  var confettiRaf = null;
  function launchConfetti(count) {
    var cv = $('confetti-canvas');
    var cx = cv.getContext('2d');
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    var colors = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#F4B860', '#FFFFFF'];
    for (var i = 0; i < (count || 65); i++) {
      confettiPieces.push({
        x: cv.width * (0.2 + Math.random() * 0.6),
        y: cv.height * 0.28,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 10 - 3,
        size: 6 + Math.random() * 7,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 0.22,
        color: colors[i % colors.length],
        life: 95 + Math.random() * 45
      });
    }
    if (!confettiRaf) {
      (function tick() {
        cx.clearRect(0, 0, cv.width, cv.height);
        for (var j = confettiPieces.length - 1; j >= 0; j--) {
          var p = confettiPieces[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.rot += p.vrot;
          p.life--;
          if (p.life <= 0) { confettiPieces.splice(j, 1); continue; }
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.rot);
          cx.globalAlpha = Math.min(1, p.life / 30);
          cx.fillStyle = p.color;
          cx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          cx.restore();
        }
        if (confettiPieces.length > 0) {
          confettiRaf = requestAnimationFrame(tick);
        } else {
          confettiRaf = null;
          cx.clearRect(0, 0, cv.width, cv.height);
        }
      })();
    }
  }

  function initSnow() {
    var cv = $('snow-canvas');
    var cx = cv.getContext('2d');
    var flakes = [];
    function resize() {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    for (var i = 0; i < 42; i++) {
      flakes.push({
        x: Math.random() * cv.width,
        y: Math.random() * cv.height,
        r: 2 + Math.random() * 3.8,
        vy: 0.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.45,
        gold: i % 6 === 0
      });
    }
    (function draw() {
      cx.clearRect(0, 0, cv.width, cv.height);
      if (state.snowOn) {
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.y * 0.012) * 0.35;
          if (f.y > cv.height + 10) { f.y = -10; f.x = Math.random() * cv.width; }
          if (f.x < -10) f.x = cv.width + 10;
          if (f.x > cv.width + 10) f.x = -10;
          cx.beginPath();
          cx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          cx.fillStyle = f.gold ? 'rgba(255, 217, 125, 0.55)' : 'rgba(255, 255, 255, 0.68)';
          cx.fill();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---- HUD & Scoreboard Rendering ---- */
  function renderTeams() {
    var wrap = $('team-strip');
    var sc = state.scores[state.grade];
    wrap.innerHTML = TEAMS.map(function (t, i) {
      var turnCls = state.activeTeam === i ? ' active-turn' : '';
      return (
        '<div class="team-chip' + turnCls + '" id="team-chip-' + i + '" style="--team-color:' + t.color + '">' +
          '<div class="team-id">' +
            '<img class="team-avatar" src="' + t.img + '" alt="' + esc(t.name) + '">' +
            '<span class="team-name">' + esc(t.name) + '</span>' +
          '</div>' +
          '<div class="team-controls">' +
            '<span class="team-score" id="team-score-' + i + '">' + sc[i] + '</span>' +
            '<button class="team-plus" data-team="' + i + '" aria-label="Add star to ' + esc(t.name) + '">+1</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    wrap.querySelectorAll('.team-plus').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-team'), 10);
        awardTeam(idx, 1);
      });
    });
  }

  function awardTeam(idx, pts) {
    state.scores[state.grade][idx] += pts;
    var sEl = $('team-score-' + idx);
    var cEl = $('team-chip-' + idx);
    if (sEl) sEl.textContent = state.scores[state.grade][idx];
    if (cEl) {
      cEl.classList.remove('bump');
      void cEl.offsetWidth;
      cEl.classList.add('bump');
      setTimeout(function () { cEl.classList.remove('bump'); }, 240);
    }
    chargeLantern(3);
    WinterAudio.win();
    launchConfetti(28);
  }

  function renderStepRail() {
    var rail = $('step-rail');
    var blocks = L().blocks;
    var done = state.doneSteps[state.grade];
    rail.innerHTML = blocks.map(function (b, i) {
      var cls = 'step-dot' + (i === state.step ? ' active' : '') + (done[i] ? ' done' : '');
      return '<button class="' + cls + '" data-step="' + i + '" title="' + esc(b.title) + ' (' + b.mins + ' min)">' + (i + 1) + '</button>';
    }).join('');
    rail.querySelectorAll('.step-dot').forEach(function (btn) {
      btn.addEventListener('click', function () {
        goStep(parseInt(btn.getAttribute('data-step'), 10));
      });
    });
  }

  function renderGuide() {
    var lesson = L();
    var blk = B();
    $('guide-kicker').textContent = lesson.badge;
    $('guide-title').textContent = lesson.title;
    var html =
      '<div class="guide-block">' +
        '<h4>Current Block · ' + esc(blk.title) + ' (' + blk.mins + ' min)</h4>' +
        '<p>' + esc(blk.guide) + '</p>' +
      '</div>' +
      '<div class="guide-block">' +
        '<h4>3-Tier Zero-Shame Differentiation</h4>' +
        lesson.differentiation.map(function (d) { return '<p style="margin-bottom:6px">' + esc(d) + '</p>'; }).join('') +
      '</div>' +
      '<div class="guide-block">' +
        '<h4>Full 60-Minute Pacing Overview</h4>' +
        lesson.blocks.map(function (b, i) {
          return '<p style="margin-bottom:4px"><strong>' + (i + 1) + '. ' + esc(b.title) + '</strong> — ' + b.mins + ' min</p>';
        }).join('') +
      '</div>';
    $('guide-body').innerHTML = html;
  }

  /* ---- Block Renderers ---- */
  function renderQWords(blk) {
    var q = blk.questions[state.qwIdx];
    return (
      '<div class="split-hero">' +
        '<div class="art-frame">' +
          '<img src="' + blk.art + '" alt="' + esc(L().title) + '">' +
          '<div class="art-caption-pill">' + esc(L().title) + '</div>' +
        '</div>' +
        '<div class="qw-box">' +
          '<div class="qw-progress">' +
            '<span>Question ' + (state.qwIdx + 1) + ' of ' + blk.questions.length + '</span>' +
            '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-play-intro">' +
              '<svg class="ic ic-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
              '<span>Play Welcome Voice</span>' +
            '</button>' +
          '</div>' +
          '<div class="qw-question">' + esc(q.q).replace('____', '<span class="qw-blank">' + (state.qwSolved ? esc(q.ans) : '______') + '</span>') + '</div>' +
          '<div class="qw-answer-clue">' + esc(q.clue) + '</div>' +
          '<div class="qw-choices">' +
            q.opts.map(function (o) {
              var cls = 'choice-btn' + (state.qwSolved && o === q.ans ? ' correct' : '');
              return '<button class="' + cls + '" data-opt="' + esc(o) + '">' + esc(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="action-row" style="justify-content:flex-end">' +
            '<button class="ui-btn ui-btn-teal ui-btn-sm" id="btn-qw-next">' + (state.qwIdx < blk.questions.length - 1 ? 'Next Question' : 'Restart Sprint') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function wireQWords(blk) {
    var q = blk.questions[state.qwIdx];
    var introBtn = $('btn-play-intro');
    if (introBtn) introBtn.addEventListener('click', function () {
      WinterAudio.voice(blk.voiceIntro, L().subtitle);
    });
    document.querySelectorAll('.choice-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var opt = btn.getAttribute('data-opt');
        if (opt === q.ans) {
          state.qwSolved = true;
          WinterAudio.win();
          launchConfetti(38);
          chargeLantern(4);
          renderStage();
        } else {
          WinterAudio.wrong();
          btn.classList.add('soft-wrong', 'wobble');
          setTimeout(function () { btn.classList.remove('wobble'); }, 400);
        }
      });
    });
    var nextBtn = $('btn-qw-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      WinterAudio.tap();
      state.qwSolved = false;
      state.qwIdx = (state.qwIdx + 1) % blk.questions.length;
      renderStage();
    });
  }

  function initTileRound(blk) {
    if (!blk.tileSnap || !blk.tileSnap.length) return;
    var item = blk.tileSnap[state.tileIdx % blk.tileSnap.length];
    state.tilePlaced = [];
    var arr = item.chunks.map(function (c, i) { return { text: c, origIdx: i }; });
    // Deterministic-safe Fisher-Yates shuffle that avoids already-sorted order
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    if (arr.every(function (x, i) { return x.origIdx === i; }) && arr.length > 1) {
      var t0 = arr[0]; arr[0] = arr[1]; arr[1] = t0;
    }
    state.tileShuffled = arr;
  }

  function renderHook(blk) {
    var cur = blk.items[state.hookIdx];
    var tabBar =
      '<div class="action-row" style="justify-content:space-between">' +
        '<div class="action-row">' +
          '<button class="ui-btn ' + (state.hookTab === 'menu' ? 'ui-btn-teal' : 'ui-btn-ivory') + ' ui-btn-sm" id="btn-tab-menu">Picture Stalls &amp; Memory</button>' +
          '<button class="ui-btn ' + (state.hookTab === 'tiles' ? 'ui-btn-gold' : 'ui-btn-ivory') + ' ui-btn-sm" id="btn-tab-tiles">2D Tile-Snap Game (' + (blk.tileSnap ? blk.tileSnap.length : 0) + ' Rounds)</button>' +
        '</div>' +
      '</div>';

    if (state.hookTab === 'tiles' && blk.tileSnap && blk.tileSnap.length) {
      if (!state.tileShuffled.length) initTileRound(blk);
      var item = blk.tileSnap[state.tileIdx % blk.tileSnap.length];
      var complete = state.tilePlaced.length === item.chunks.length;
      return (
        '<div class="spinner-stage" style="flex:1">' +
          tabBar +
          '<div class="tile-stage">' +
            '<div class="action-row" style="justify-content:space-between">' +
              '<span class="stage-kicker">2D Tile-Snap · Round ' + ((state.tileIdx % blk.tileSnap.length) + 1) + ' / ' + blk.tileSnap.length + ' · ' + esc(item.prompt) + '</span>' +
              '<div class="action-row">' +
                '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-tile-reset">Shuffle Again</button>' +
                '<button class="ui-btn ui-btn-teal ui-btn-sm" id="btn-tile-next">Next Sentence</button>' +
              '</div>' +
            '</div>' +
            '<div class="tile-track">' +
              (state.tilePlaced.length
                ? state.tilePlaced.map(function (txt) { return '<span class="snap-tile snapped">' + esc(txt) + '</span>'; }).join('')
                : '<span style="color:var(--ink-soft);font-weight:800;font-size:18px">Tap the word chunks below in the EXACT right order to build the 3-point sentence!</span>') +
            '</div>' +
            '<div class="tile-pool">' +
              (complete
                ? '<div class="spot-reveal-bar" style="width:100%;background:#E8F9F1;border-color:var(--green);color:#126142">PERFECT SENTENCE! Say it aloud together and award +1 Monster Star!</div>'
                : state.tileShuffled.map(function (obj, i) {
                    var used = state.tilePlaced.indexOf(obj.text) !== -1;
                    if (used) return '';
                    return '<button class="snap-tile" data-tile-idx="' + i + '">' + esc(obj.text) + '</button>';
                  }).join('')) +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="spinner-stage" style="flex:1">' +
        tabBar +
        '<div class="split-hero">' +
          '<div class="art-frame">' +
            '<img src="' + blk.art + '" alt="' + esc(blk.title) + '">' +
            '<div class="art-caption-pill">' + esc(cur.word) + ' · ' + esc(cur.price) + '</div>' +
          '</div>' +
          '<div class="spinner-stage">' +
            '<div class="vocab-grid">' +
              blk.items.map(function (it, i) {
                return (
                  '<button class="vocab-card' + (i === state.hookIdx ? ' active' : '') + '" data-idx="' + i + '">' +
                    '<span class="vocab-word">' + esc(it.word) + '</span>' +
                    '<span class="vocab-price">' + esc(it.price) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            '<div class="sentence-compare">' +
              '<div class="trap-card">' +
                '<div class="spin-label" style="color:#8E3B2E">1-Word Trap (0 Stars)</div>' +
                '<div class="trap-strike">' + esc(cur.trap) + '</div>' +
              '</div>' +
              '<div class="star-sentence-card">' +
                '<div>' +
                  '<div class="spin-label" style="color:var(--teal-deep)">3-Point Full Sentence (Steal From the Question!)</div>' +
                  '<div class="star-sentence-text">' + (state.hookHidden ? '• • • SAY IT FROM MEMORY! • • •' : esc(cur.star)) + '</div>' +
                '</div>' +
                '<div class="action-row">' +
                  '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-hook-hide">' + (state.hookHidden ? 'Reveal' : 'Hide (Memory)') + '</button>' +
                  '<button class="ui-btn ui-btn-teal ui-btn-sm" id="btn-speak-cur">' +
                    '<svg class="ic ic-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
                    '<span>Listen</span>' +
                  '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function wireHook(blk) {
    var mBtn = $('btn-tab-menu');
    var tBtn = $('btn-tab-tiles');
    if (mBtn) mBtn.addEventListener('click', function () { state.hookTab = 'menu'; WinterAudio.tap(); renderStage(); });
    if (tBtn) tBtn.addEventListener('click', function () {
      state.hookTab = 'tiles';
      initTileRound(blk);
      WinterAudio.tap();
      renderStage();
    });

    if (state.hookTab === 'tiles' && blk.tileSnap && blk.tileSnap.length) {
      var item = blk.tileSnap[state.tileIdx % blk.tileSnap.length];
      document.querySelectorAll('[data-tile-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var obj = state.tileShuffled[parseInt(btn.getAttribute('data-tile-idx'), 10)];
          var expected = item.chunks[state.tilePlaced.length];
          if (obj.text === expected) {
            state.tilePlaced.push(obj.text);
            if (state.tilePlaced.length === item.chunks.length) {
              WinterAudio.win();
              WinterAudio.voice('', item.chunks.join(' '));
              launchConfetti(50);
              chargeLantern(5);
            } else {
              WinterAudio.tap();
            }
            renderStage();
          } else {
            WinterAudio.wrong();
            btn.classList.add('wobble');
            setTimeout(function () { btn.classList.remove('wobble'); }, 380);
          }
        });
      });
      var rBtn = $('btn-tile-reset');
      if (rBtn) rBtn.addEventListener('click', function () { initTileRound(blk); WinterAudio.tap(); renderStage(); });
      var nBtn = $('btn-tile-next');
      if (nBtn) nBtn.addEventListener('click', function () {
        state.tileIdx = (state.tileIdx + 1) % blk.tileSnap.length;
        initTileRound(blk);
        WinterAudio.tap();
        renderStage();
      });
      return;
    }

    document.querySelectorAll('.vocab-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var idx = parseInt(card.getAttribute('data-idx'), 10);
        state.hookIdx = idx;
        var it = blk.items[idx];
        WinterAudio.tap();
        WinterAudio.voice(it.audio, it.star);
        renderStage();
      });
    });
    var sp = $('btn-speak-cur');
    if (sp) sp.addEventListener('click', function () {
      var it = blk.items[state.hookIdx];
      WinterAudio.voice(it.audio, it.star);
    });
    var hd = $('btn-hook-hide');
    if (hd) hd.addEventListener('click', function () {
      state.hookHidden = !state.hookHidden;
      WinterAudio.tap();
      renderStage();
    });
  }

  function renderPair(blk) {
    if (blk.mode === 'cafe-spinner') {
      var sp = state.spinState;
      return (
        '<div class="split-hero">' +
          '<div class="spinner-stage">' +
            '<div class="art-frame" style="flex:1">' +
              '<img src="' + blk.art + '" alt="Winter Cafe">' +
              '<div class="art-caption-pill">' + (sp.swapped ? 'SWAPPED: Partner B = Customer · Partner A = Shopkeeper' : 'ROUND 1: Partner A = Customer · Partner B = Shopkeeper') + '</div>' +
            '</div>' +
            '<div class="action-row">' +
              blk.modelLines.map(function (m, i) {
                return '<button class="ui-btn ui-btn-ivory ui-btn-sm" data-model="' + i + '">' + (i + 1) + '. ' + esc(m.role) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="spinner-stage">' +
            '<div class="spin-result-row">' +
              '<div class="spin-slot"><div class="spin-label">Order Item</div><div class="spin-val">' + esc(sp.item) + '</div></div>' +
              '<div class="spin-slot"><div class="spin-label">Price</div><div class="spin-val">' + esc(sp.price) + '</div></div>' +
              '<div class="spin-slot"><div class="spin-label">Customer Mood</div><div class="spin-val">' + esc(sp.mood) + '</div></div>' +
            '</div>' +
            '<div class="twist-banner">PROBLEM TWIST: ' + esc(sp.twist) + '</div>' +
            '<div class="action-row">' +
              '<button class="ui-btn ui-btn-gold" id="btn-spin-cafe">Spin New Order</button>' +
              '<button class="ui-btn ui-btn-teal" id="btn-swap-roles">Swap Partner Roles</button>' +
              '<button class="ui-btn ui-btn-ivory" id="btn-pair-timer">Start 3:00 Pair Timer</button>' +
              '<span class="mini-timer-badge" id="pair-timer-lbl">' + fmtTime(state.miniTimerSec || blk.timerSec) + '</span>' +
            '</div>' +
            '<div class="tier-stack">' +
              blk.tiers.map(function (t) {
                var txt = t.text.replace(/\[ITEM\]/g, sp.item).replace(/\[PRICE\]/g, sp.price).replace(/\[MOOD\]/g, sp.mood);
                return '<div class="tier-row"><span class="tier-badge ' + t.cls + '">' + esc(t.lvl) + '</span><span class="tier-text">' + esc(txt) + '</span></div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    // Grade 4 Stand-Up Interview Board
    return (
      '<div class="spinner-stage" style="flex:1">' +
        '<div class="action-row" style="justify-content:space-between">' +
          '<div class="action-row">' +
            '<button class="ui-btn ui-btn-gold" id="btn-pair-timer">Start 4:00 Stand-Up Mingle</button>' +
            '<span class="mini-timer-badge" id="pair-timer-lbl">' + fmtTime(state.miniTimerSec || blk.timerSec) + '</span>' +
          '</div>' +
          '<span class="stage-kicker">Step 1: Stand Up · Step 2: Ask 3 Friends · Step 3: Report Back!</span>' +
        '</div>' +
        '<div class="interview-grid">' +
          blk.questions.map(function (q, i) {
            return (
              '<button class="interview-card" data-int="' + i + '">' +
                '<span class="interview-num">' + q.num + '</span>' +
                '<span class="interview-q">' + esc(q.q) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
        '<div class="tier-grid-3">' +
          blk.tiers.map(function (t) {
            return '<div class="tier-row"><span class="tier-badge ' + t.cls + '">' + esc(t.lvl) + '</span><span class="tier-text">' + esc(t.text) + '</span></div>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function wirePair(blk) {
    var tBtn = $('btn-pair-timer');
    if (tBtn) tBtn.addEventListener('click', function () {
      startMiniTimer(blk.timerSec, 'pair-timer-lbl');
    });
    if (blk.mode === 'cafe-spinner') {
      document.querySelectorAll('[data-model]').forEach(function (b) {
        b.addEventListener('click', function () {
          var m = blk.modelLines[parseInt(b.getAttribute('data-model'), 10)];
          WinterAudio.voice(m.audio, m.text);
          showToast(m.role + ': "' + m.text + '"');
        });
      });
      var spinBtn = $('btn-spin-cafe');
      if (spinBtn) spinBtn.addEventListener('click', function () {
        if (state.spinningCafe) return;
        state.spinningCafe = true;
        var ticks = 0;
        var maxTicks = 9;
        var timer = setInterval(function () {
          ticks++;
          state.spinState.item = blk.spinItems[Math.floor(Math.random() * blk.spinItems.length)];
          state.spinState.price = blk.spinPrices[Math.floor(Math.random() * blk.spinPrices.length)];
          state.spinState.mood = blk.spinMoods[Math.floor(Math.random() * blk.spinMoods.length)];
          if (blk.spinTwists) state.spinState.twist = blk.spinTwists[Math.floor(Math.random() * blk.spinTwists.length)];
          var slots = document.querySelectorAll('.spin-slot');
          if (slots.length >= 3) {
            slots[0].querySelector('.spin-val').textContent = state.spinState.item;
            slots[1].querySelector('.spin-val').textContent = state.spinState.price;
            slots[2].querySelector('.spin-val').textContent = state.spinState.mood;
            slots.forEach(function (sl) { sl.classList.add('spinning'); });
          }
          var tb = document.querySelector('.twist-banner');
          if (tb) tb.textContent = 'PROBLEM TWIST: ' + state.spinState.twist;
          WinterAudio.tap();
          if (ticks >= maxTicks) {
            clearInterval(timer);
            state.spinningCafe = false;
            WinterAudio.win();
            launchConfetti(24);
            renderStage();
          }
        }, 78);
      });
      var swapBtn = $('btn-swap-roles');
      if (swapBtn) swapBtn.addEventListener('click', function () {
        state.spinState.swapped = !state.spinState.swapped;
        WinterAudio.bell();
        showToast('Roles swapped! New Customer & new Shopkeeper!');
        renderStage();
      });
    } else {
      document.querySelectorAll('[data-int]').forEach(function (b) {
        b.addEventListener('click', function () {
          var q = blk.questions[parseInt(b.getAttribute('data-int'), 10)];
          WinterAudio.voice(q.audio, q.q);
        });
      });
    }
  }

  function renderGroup(blk) {
    if (blk.mode === 'charades') {
      var c = blk.cards[state.charIdx];
      return (
        '<div class="split-hero">' +
          '<div class="art-frame">' +
            '<img src="' + blk.art + '" alt="Winter Charades">' +
            '<div class="art-caption-pill">Card ' + (state.charIdx + 1) + ' / ' + blk.cards.length + ' · Zero Turkish!</div>' +
          '</div>' +
          '<div class="charades-card">' +
            '<div class="action-row" style="justify-content:space-between">' +
              '<span class="stage-kicker">Hot-Seat Player: Face Away From Board!</span>' +
              '<span class="mini-timer-badge" id="char-timer-lbl">' + fmtTime(state.miniTimerSec || blk.timerSec) + '</span>' +
            '</div>' +
            '<div class="secret-word-box">' +
              '<div class="spin-label">Secret Winter Action</div>' +
              '<div class="secret-word">' + (state.charHidden ? '• • • HIDDEN • • •' : esc(c.word)) + '</div>' +
            '</div>' +
            (c.taboo
              ? '<div class="taboo-row"><strong style="color:#8B2214;font-size:15px">FORBIDDEN WORDS (DO NOT SAY):</strong>' + c.taboo.map(function (w) { return '<span class="taboo-badge">✕ ' + esc(w) + '</span>'; }).join('') + '</div>'
              : '') +
            '<div class="clue-pills">' +
              (state.charShowClues
                ? c.clues.map(function (cl, i) { return '<span class="clue-pill">Clue ' + (i + 1) + ': ' + esc(cl) + '</span>'; }).join('')
                : '<span class="clue-pill">Tap "Show 3 English Clues" if teammates need a hint!</span>') +
            '</div>' +
            '<div class="action-row" style="justify-content:center">' +
              '<button class="ui-btn ui-btn-gold" id="btn-char-timer">Start 45s Clock</button>' +
              '<button class="ui-btn ui-btn-ivory" id="btn-char-hide">' + (state.charHidden ? 'Show Secret Word' : 'Hide Word') + '</button>' +
              '<button class="ui-btn ui-btn-teal" id="btn-char-clues">' + (state.charShowClues ? 'Hide Clues' : 'Show 3 English Clues') + '</button>' +
              '<button class="ui-btn ui-btn-green" id="btn-char-next">Next Secret Card</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    // Grade 4 Snow Globe Mystery Detective Board
    var artSrc = state.mysteryView === 'suspects' ? blk.artSuspects : blk.artPedestal;
    var openClues = Object.keys(state.mysteryClues).filter(function (k) { return state.mysteryClues[k]; }).length;
    return (
      '<div class="split-hero">' +
        '<div class="spinner-stage">' +
          '<div class="art-frame" style="flex:1">' +
            '<img src="' + artSrc + '" alt="Snow Globe Mystery">' +
            '<div class="art-caption-pill">' + (state.mysteryView === 'suspects' ? 'The 4 Lodge Suspects' : 'Crime Scene · Clues Unlocked: ' + openClues + ' / ' + blk.clues.length) + '</div>' +
          '</div>' +
          '<div class="action-row">' +
            '<button class="ui-btn ' + (state.mysteryView === 'pedestal' ? 'ui-btn-teal' : 'ui-btn-ivory') + ' ui-btn-sm" id="btn-view-ped">Crime Scene</button>' +
            '<button class="ui-btn ' + (state.mysteryView === 'suspects' ? 'ui-btn-teal' : 'ui-btn-ivory') + ' ui-btn-sm" id="btn-view-sus">Suspect Lineup</button>' +
            '<button class="ui-btn ui-btn-gold ui-btn-sm" id="btn-solve-mystery">' + (state.mysterySolved ? 'Replay Case Solved!' : 'Reveal Solution') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="spinner-stage">' +
          '<div class="suspect-grid">' +
            blk.suspects.map(function (s) {
              var cleared = !!state.mysteryCleared[s.id];
              var caught = state.mysterySolved && s.isCulprit;
              var cls = 'suspect-btn' + (cleared ? ' cleared' : '') + (caught ? ' culprit' : '');
              return (
                '<div class="' + cls + '" data-sus="' + s.id + '">' +
                  (s.img ? '<img class="suspect-portrait" src="' + s.img + '" alt="' + esc(s.name) + '">' : '') +
                  (caught ? '<span class="suspect-stamp stamp-caught">CAUGHT!</span>' : (cleared ? '<span class="suspect-stamp stamp-cleared">CLEARED</span>' : '')) +
                  '<div class="suspect-name">' + esc(s.name) + '</div>' +
                  '<div class="suspect-role">' + esc(s.role) + '</div>' +
                  (state.mysterySolved ? '' : '<button class="accuse-mini" data-accuse="' + s.id + '">Accuse!</button>') +
                '</div>'
              );
            }).join('') +
          '</div>' +
          '<div class="clue-list">' +
            blk.clues.map(function (cl) {
              var open = !!state.mysteryClues[cl.id];
              return (
                '<button class="clue-card' + (open ? ' unlocked' : '') + '" data-clue="' + cl.id + '">' +
                  (open ? '' : '<span class="clue-seal"><svg class="ic" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>') +
                  '<span class="clue-title">' + esc(cl.title) + (open ? ' · Tap to Listen' : '') + '</span>' +
                  '<span class="clue-text">' + (open ? esc(cl.text) : 'Sealed Team Envelope — tap to unlock & read aloud!') + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="spot-reveal-bar" style="font-size:15px">' +
            (state.mysterySolved ? esc(blk.threeFinger) : 'Tap suspects to cross them out after each clue, then reveal the 3-Finger Story!') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function wireGroup(blk) {
    if (blk.mode === 'charades') {
      $('btn-char-timer').addEventListener('click', function () {
        startMiniTimer(blk.timerSec, 'char-timer-lbl');
      });
      $('btn-char-hide').addEventListener('click', function () {
        state.charHidden = !state.charHidden;
        WinterAudio.tap();
        renderStage();
      });
      $('btn-char-clues').addEventListener('click', function () {
        state.charShowClues = !state.charShowClues;
        WinterAudio.tap();
        renderStage();
      });
      $('btn-char-next').addEventListener('click', function () {
        clearMiniTimer();
        state.miniTimerSec = blk.timerSec;
        state.charIdx = (state.charIdx + 1) % blk.cards.length;
        state.charHidden = false;
        state.charShowClues = false;
        WinterAudio.win();
        renderStage();
      });
      return;
    }

    $('btn-view-ped').addEventListener('click', function () { state.mysteryView = 'pedestal'; WinterAudio.tap(); renderStage(); });
    $('btn-view-sus').addEventListener('click', function () { state.mysteryView = 'suspects'; WinterAudio.tap(); renderStage(); });
    document.querySelectorAll('[data-sus]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-sus');
        state.mysteryCleared[id] = !state.mysteryCleared[id];
        WinterAudio.tap();
        renderStage();
      });
    });
    document.querySelectorAll('[data-accuse]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-accuse');
        var sus = blk.suspects.find(function (x) { return x.id === id; });
        if (!sus) return;
        if (sus.isCulprit) {
          state.mysterySolved = true;
          state.mysteryView = 'suspects';
          WinterAudio.fanfare();
          WinterAudio.voice(blk.solveAudio, blk.threeFinger);
          launchConfetti(90);
          chargeLantern(14);
          showToast('BRILLIANT DEDUCTION! Penguin Skier caught!');
          renderStage();
        } else {
          WinterAudio.wrong();
          var card = btn.closest('.suspect-btn');
          if (card) { card.classList.add('wobble'); setTimeout(function () { card.classList.remove('wobble'); }, 400); }
          showToast(sus.alibiFail || 'Check the clues again — this suspect has an alibi!');
        }
      });
    });
    document.querySelectorAll('[data-clue]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = parseInt(b.getAttribute('data-clue'), 10);
        state.mysteryClues[id] = true;
        var cl = blk.clues.find(function (x) { return x.id === id; });
        if (cl) WinterAudio.voice(cl.audio, cl.text);
        chargeLantern(4);
        renderStage();
      });
    });
    $('btn-solve-mystery').addEventListener('click', function () {
      state.mysterySolved = true;
      state.mysteryView = 'suspects';
      WinterAudio.fanfare();
      WinterAudio.voice(blk.solveAudio, blk.threeFinger);
      launchConfetti(80);
      chargeLantern(12);
      renderStage();
    });
  }

  function renderGame3D(blk) {
    return (
      '<div class="game3d-wrap">' +
        '<div class="game3d-bar">' +
          '<strong style="color:var(--teal-deep);font-size:16px">Pre-loaded with today’s ' + esc(L().title) + ' speaking questions!</strong>' +
          '<div class="action-row">' +
            '<a class="ui-btn ui-btn-ivory ui-btn-sm" href="' + blk.iframeUrl + '" target="_blank" rel="noopener" style="text-decoration:none">Open Fullscreen Tab</a>' +
            '<button class="ui-btn ui-btn-gold ui-btn-sm" id="btn-3d-charge">+15% Lantern Energy</button>' +
          '</div>' +
        '</div>' +
        '<iframe class="game3d-frame" src="' + blk.iframeUrl + '" title="' + esc(blk.gameName) + '" allow="autoplay; fullscreen"></iframe>' +
      '</div>'
    );
  }

  function wireGame3D() {
    var c = $('btn-3d-charge');
    if (c) c.addEventListener('click', function () {
      chargeLantern(15);
      WinterAudio.fanfare();
      launchConfetti(60);
      showToast('Amazing 3D Speaking Round! Shared Lantern charged!');
    });
  }

  function renderShowdown(blk) {
    if (blk.mode === 'spot-diff') {
      var rnd = blk.rounds[state.spotRound];
      var foundMap = state.spotFound[state.spotRound] || {};
      var foundCount = Object.keys(foundMap).filter(function (k) { return foundMap[k]; }).length;
      function hotspotLayer(side) {
        return rnd.diffs.map(function (d) {
          var found = !!foundMap[d.id];
          return (
            '<button class="spot-hotspot' + (found ? ' found' : '') + '" data-spot="' + d.id + '" style="left:' + d.x + '%;top:' + d.y + '%" aria-label="Difference spot ' + d.id + ' on Picture ' + side + '">' +
              (found ? '<span class="spot-ring-num">' + d.id + '</span>' : '') +
            '</button>'
          );
        }).join('');
      }
      return (
        '<div class="spinner-stage" style="flex:1">' +
          '<div class="action-row" style="justify-content:space-between">' +
            '<div class="action-row">' +
              blk.rounds.map(function (r, idx) {
                return '<button class="ui-btn ' + (idx === state.spotRound ? 'ui-btn-teal' : 'ui-btn-ivory') + ' ui-btn-sm" data-spot-round="' + idx + '">' + esc(r.name) + '</button>';
              }).join('') +
            '</div>' +
            '<div class="action-row">' +
              '<button class="ui-btn ' + (state.spotCoverB ? 'ui-btn-gold' : 'ui-btn-ivory') + ' ui-btn-sm" id="btn-spot-cover">' + (state.spotCoverB ? 'Uncover Picture B' : 'Memory Cover B') + '</button>' +
              (foundCount > 0 ? '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-spot-reset">Reset Round</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="spot-compare">' +
            '<div class="art-frame spot-frame" data-spot-miss="1"><img src="' + rnd.artA + '" alt="Picture A">' + hotspotLayer('A') + '<div class="art-caption-pill">Picture A</div></div>' +
            '<div class="art-frame spot-frame" data-spot-miss="1"><img src="' + rnd.artB + '" alt="Picture B">' + hotspotLayer('B') + (state.spotCoverB ? '<div class="spot-cover-overlay"><span>MEMORY MODE!</span><span style="font-size:15px;opacity:.88">Describe Picture B from memory!</span></div>' : '') + '<div class="art-caption-pill">Picture B</div></div>' +
          '</div>' +
          '<div class="spot-list">' +
            '<span class="stage-kicker" style="padding:7px 14px">Found: ' + foundCount + ' / ' + rnd.diffs.length + '</span>' +
            rnd.diffs.map(function (d) {
              var found = !!foundMap[d.id];
              return '<button class="spot-pill' + (found ? ' found' : '') + '" data-diff="' + d.id + '">' + (found ? '✓ ' + esc(d.label) : '? #' + d.id) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="spot-reveal-bar">' + esc(state.spotLastText) + '</div>' +
        '</div>'
      );
    }

    // Grade 4 Scene-Card Role-Play Showdown with Live Twist
    var sc = blk.scenes[state.sceneIdx];
    return (
      '<div class="split-hero">' +
        '<div class="art-frame">' +
          '<img src="' + blk.art + '" alt="Winter Scene">' +
          '<div class="art-caption-pill">' + esc(sc.title) + '</div>' +
        '</div>' +
        '<div class="charades-card">' +
          '<div class="action-row" style="justify-content:space-between">' +
            '<span class="stage-kicker">90s Prep · 4-Line Improv + Live Twist</span>' +
            '<span class="mini-timer-badge" id="scene-timer-lbl">' + fmtTime(state.miniTimerSec || blk.timerSec) + '</span>' +
          '</div>' +
          '<div class="qw-answer-clue" style="font-size:clamp(0.98rem,1.35vw,1.2rem)">' + esc(sc.setup) + '</div>' +
          '<div class="tier-stack">' +
            sc.lines.map(function (ln, i) {
              return '<div class="tier-row" style="padding:7px 14px"><span class="tier-badge t' + ((i % 3) + 1) + '">Act ' + (i + 1) + '</span><span class="tier-text" style="font-size:clamp(0.9rem,1.2vw,1.1rem)">' + esc(ln) + '</span></div>';
            }).join('') +
          '</div>' +
          (state.sceneTwistOpen ? '<div class="twist-banner">' + esc(sc.twist) + '</div>' : '') +
          '<div class="action-row">' +
            '<button class="ui-btn ui-btn-gold ui-btn-sm" id="btn-scene-twist">' + (state.sceneTwistOpen ? 'Hide Twist' : 'DROP LIVE TWIST!') + '</button>' +
            '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-scene-spin">Next Scene</button>' +
            '<button class="ui-btn ui-btn-teal ui-btn-sm" id="btn-scene-voice">Listen</button>' +
            '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-scene-timer">90s Timer</button>' +
            '<button class="ui-btn ui-btn-green ui-btn-sm" id="btn-star-clap">Star Applause</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function wireShowdown(blk) {
    if (blk.mode === 'spot-diff') {
      var rnd = blk.rounds[state.spotRound];
      function revealSpot(id) {
        var d = rnd.diffs.find(function (x) { return x.id === id; });
        if (!d) return;
        state.spotFound[state.spotRound] = state.spotFound[state.spotRound] || {};
        var isNew = !state.spotFound[state.spotRound][id];
        state.spotFound[state.spotRound][id] = true;
        state.spotLastText = d.text;
        WinterAudio.win();
        WinterAudio.voice(d.audio, d.text);
        if (isNew) {
          launchConfetti(42);
          chargeLantern(5);
        }
        renderStage();
      }
      document.querySelectorAll('[data-spot-round]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.spotRound = parseInt(b.getAttribute('data-spot-round'), 10);
          state.spotCoverB = false;
          state.spotLastText = 'Tap directly on Picture A or Picture B when a team spots a difference and speaks both halves!';
          WinterAudio.tap();
          renderStage();
        });
      });
      var covBtn = $('btn-spot-cover');
      if (covBtn) covBtn.addEventListener('click', function () {
        state.spotCoverB = !state.spotCoverB;
        WinterAudio.tap();
        renderStage();
      });
      document.querySelectorAll('[data-spot]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          revealSpot(parseInt(b.getAttribute('data-spot'), 10));
        });
      });
      document.querySelectorAll('[data-diff]').forEach(function (b) {
        b.addEventListener('click', function () {
          revealSpot(parseInt(b.getAttribute('data-diff'), 10));
        });
      });
      document.querySelectorAll('[data-spot-miss]').forEach(function (frame) {
        frame.addEventListener('click', function () {
          WinterAudio.wrong();
          showToast('Look closer! Compare Picture A and Picture B carefully!');
        });
      });
      var resetBtn = $('btn-spot-reset');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        state.spotFound[state.spotRound] = {};
        state.spotLastText = 'Tap directly on Picture A or Picture B when a team spots a difference and speaks both halves!';
        WinterAudio.tap();
        renderStage();
      });
      return;
    }

    var sc = blk.scenes[state.sceneIdx];
    $('btn-scene-twist').addEventListener('click', function () {
      state.sceneTwistOpen = !state.sceneTwistOpen;
      if (state.sceneTwistOpen) {
        WinterAudio.fanfare();
        showToast('SURPRISE TWIST DROPPED! Improvise in English!');
      } else {
        WinterAudio.tap();
      }
      renderStage();
    });
    $('btn-scene-spin').addEventListener('click', function () {
      clearMiniTimer();
      state.miniTimerSec = blk.timerSec;
      state.sceneIdx = (state.sceneIdx + 1) % blk.scenes.length;
      state.sceneTwistOpen = false;
      WinterAudio.tap();
      renderStage();
    });
    $('btn-scene-voice').addEventListener('click', function () {
      WinterAudio.voice(sc.audio, sc.setup);
    });
    $('btn-scene-timer').addEventListener('click', function () {
      startMiniTimer(blk.timerSec, 'scene-timer-lbl');
    });
    $('btn-star-clap').addEventListener('click', function () {
      WinterAudio.clap();
      launchConfetti(60);
      chargeLantern(8);
      showToast('Bravo, Star Chair performers!');
    });
  }

  function renderExit(blk) {
    var sc = state.scores[state.grade];
    var bestIdx = 0;
    for (var i = 1; i < sc.length; i++) {
      if (sc[i] > sc[bestIdx]) bestIdx = i;
    }
    var winTeam = TEAMS[bestIdx];
    return (
      '<div class="split-hero">' +
        '<div class="art-frame">' +
          '<img src="' + blk.art + '" alt="Lantern Celebration">' +
          '<div class="art-caption-pill">Shared Lantern Finale · 100% Goal!</div>' +
        '</div>' +
        '<div class="exit-panel">' +
          '<div class="action-row" style="justify-content:space-between">' +
            '<span class="stage-kicker">Quiet 5-Minute Exit Writing</span>' +
            '<div class="action-row">' +
              '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-exit-voice">Listen</button>' +
              '<button class="ui-btn ui-btn-ivory ui-btn-sm" id="btn-toggle-bank">' + (state.wordBankOpen ? 'Hide Word Bank' : 'Show Word Bank') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="exit-starter">' + esc(blk.starter) + '</div>' +
          (state.wordBankOpen
            ? '<div class="word-bank">' + blk.wordBank.map(function (w) { return '<span class="bank-chip">' + esc(w) + '</span>'; }).join('') + '</div>'
            : '') +
          '<div class="check-strip">' +
            '<span class="check-badge">✓ Capital Letters</span>' +
            '<span class="check-badge">✓ Finger Spaces</span>' +
            '<span class="check-badge">✓ Because</span>' +
            '<span class="check-badge">✓ Full Stops ( . )</span>' +
          '</div>' +
          (state.xpAwarded
            ? '<div class="podium-banner">' +
                '<div class="podium-winner">' +
                  '<img src="' + winTeam.img + '" alt="' + esc(winTeam.name) + '">' +
                  '<div><div class="spin-label">Today’s Monster Show Champion!</div><strong style="font-size:20px">' + esc(winTeam.name) + ' · ' + sc[bestIdx] + ' Stars</strong></div>' +
                '</div>' +
                '<a class="ui-btn ui-btn-teal ui-btn-sm" href="../season2/floor.html" target="_blank" rel="noopener" style="text-decoration:none">Open Lantern Floor</a>' +
              '</div>'
            : '<div class="bonus-box">' + esc(blk.bonus) + '</div>') +
          '<div class="action-row" style="justify-content:space-between">' +
            '<button class="ui-btn ui-btn-green ui-btn-lg" id="btn-award-xp">' + (state.xpAwarded ? 'Give Writing XP · Lantern 100%!' : 'Award Writing XP & Crown Winner!') + '</button>' +
            '<a class="ui-btn ui-btn-ivory ui-btn-sm" href="../season2/floor.html" target="_blank" rel="noopener" style="text-decoration:none">Lantern Floor Homework</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function wireExit(blk) {
    $('btn-exit-voice').addEventListener('click', function () {
      WinterAudio.voice(blk.voice, blk.starter);
    });
    $('btn-toggle-bank').addEventListener('click', function () {
      state.wordBankOpen = !state.wordBankOpen;
      WinterAudio.tap();
      renderStage();
    });
    $('btn-award-xp').addEventListener('click', function () {
      state.xpAwarded = true;
      state.doneSteps[state.grade][state.step] = true;
      state.lantern = 100;
      $('lantern-fill').style.width = '100%';
      $('lantern-pct').textContent = '100%';
      WinterAudio.fanfare();
      launchConfetti(120);
      if (window.EAALessonXp) window.EAALessonXp.ask({ grade: state.grade, lesson: 's2-winter', title: 'Winter Speaking Show' });
      try {
        window.dispatchEvent(new CustomEvent('eaa:award-xp', {
          detail: { source: 'season2-winter-speaking', grade: state.grade, skill: 'Writing', amount: 10 }
        }));
      } catch (e) {}
      renderStepRail();
      renderStage();
    });
  }

  /* ---- Master Stage Renderer ---- */
  function renderStage() {
    var lesson = L();
    var blk = B();
    var bgUrl = blk.art || blk.artA || blk.artPedestal || lesson.heroArt;
    $('stage-backdrop').style.backgroundImage = 'url("' + bgUrl + '")';

    var bodyHtml = '';
    if (blk.id === 'qwords') bodyHtml = renderQWords(blk);
    else if (blk.id === 'hook') bodyHtml = renderHook(blk);
    else if (blk.id === 'pair') bodyHtml = renderPair(blk);
    else if (blk.id === 'group') bodyHtml = renderGroup(blk);
    else if (blk.id === 'game3d') bodyHtml = renderGame3D(blk);
    else if (blk.id === 'showdown') bodyHtml = renderShowdown(blk);
    else if (blk.id === 'exit') bodyHtml = renderExit(blk);

    var card = $('stage-card');
    card.innerHTML =
      '<div class="stage-head">' +
        '<div>' +
          '<span class="stage-kicker">' + esc(blk.kicker) + '</span>' +
          '<h1 class="stage-title">' + esc(blk.title) + '</h1>' +
          '<p class="stage-sub">' + esc(blk.sub) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="stage-body">' + bodyHtml + '</div>';

    // Wire current block
    if (blk.id === 'qwords') wireQWords(blk);
    else if (blk.id === 'hook') wireHook(blk);
    else if (blk.id === 'pair') wirePair(blk);
    else if (blk.id === 'group') wireGroup(blk);
    else if (blk.id === 'game3d') wireGame3D(blk);
    else if (blk.id === 'showdown') wireShowdown(blk);
    else if (blk.id === 'exit') wireExit(blk);

    // Update bottom bar
    $('step-badge').textContent = 'Block ' + (state.step + 1) + ' / ' + lesson.blocks.length;
    $('step-title-mini').textContent = blk.short + ' · ' + blk.title;
    $('step-mins-pill').textContent = blk.mins + ' min';
    $('btn-prev').disabled = state.step === 0;
    $('btn-next').disabled = state.step === lesson.blocks.length - 1;

    renderStepRail();
    renderGuide();
  }

  function goStep(idx) {
    clearMiniTimer();
    var max = L().blocks.length - 1;
    var next = Math.max(0, Math.min(max, idx));
    if (next > state.step) {
      state.doneSteps[state.grade][state.step] = true;
      chargeLantern(10);
    }
    state.step = next;
    state.miniTimerSec = B().timerSec || 0;
    WinterAudio.tap();
    renderStage();
  }

  function switchGrade(g) {
    if (g !== 'g3' && g !== 'g4') return;
    clearMiniTimer();
    state.grade = g;
    state.step = 0;
    state.qwIdx = 0;
    state.qwSolved = false;
    state.hookIdx = 0;
    state.xpAwarded = false;
    document.body.classList.toggle('grade-g3', g === 'g3');
    document.body.classList.toggle('grade-g4', g === 'g4');
    $('btn-grade-g3').classList.toggle('active', g === 'g3');
    $('btn-grade-g4').classList.toggle('active', g === 'g4');
    renderTeams();
    renderStage();
    showToast('Switched to ' + L().title);
  }

  /* ---- Global Controls & Keyboard Clicker ---- */
  function wireHUD() {
    $('btn-grade-g3').addEventListener('click', function () { switchGrade('g3'); });
    $('btn-grade-g4').addEventListener('click', function () { switchGrade('g4'); });
    $('btn-prev').addEventListener('click', function () { goStep(state.step - 1); });
    $('btn-next').addEventListener('click', function () { goStep(state.step + 1); });

    $('btn-timer').addEventListener('click', function () {
      state.mainTimerRunning = !state.mainTimerRunning;
      $('btn-timer').classList.toggle('running', state.mainTimerRunning);
      WinterAudio.tap();
      if (state.mainTimerRunning) {
        state.mainTimerId = setInterval(function () {
          state.mainTimerSec = Math.max(0, state.mainTimerSec - 1);
          $('timer-label').textContent = fmtTime(state.mainTimerSec);
          if (state.mainTimerSec === 0) {
            clearInterval(state.mainTimerId);
            state.mainTimerRunning = false;
            WinterAudio.bell();
          }
        }, 1000);
      } else {
        clearInterval(state.mainTimerId);
      }
    });

    function spinActiveTeam() {
      var steps = 0;
      var total = 8 + Math.floor(Math.random() * 4);
      var iv = setInterval(function () {
        steps++;
        state.activeTeam = (state.activeTeam + 1) % TEAMS.length;
        renderTeams();
        WinterAudio.tap();
        if (steps >= total) {
          clearInterval(iv);
          WinterAudio.win();
          showToast('Active Team Turn: ' + TEAMS[state.activeTeam].name + '!');
        }
      }, 85);
    }
    if ($('btn-pick-team')) $('btn-pick-team').addEventListener('click', spinActiveTeam);
    if ($('btn-replay-intro')) $('btn-replay-intro').addEventListener('click', function () { WinterAudio.tap(); openCurtain(); });
    $('sfx-bell').addEventListener('click', function () { WinterAudio.bell(); showToast('Attention Bell!'); });
    $('sfx-clap').addEventListener('click', function () { WinterAudio.clap(); launchConfetti(45); showToast('Class Applause!'); });
    $('sfx-fanfare').addEventListener('click', function () { WinterAudio.fanfare(); launchConfetti(80); showToast('Victory Fanfare!'); });
    $('btn-music').addEventListener('click', function () {
      var on = WinterAudio.toggleMusic();
      $('btn-music').classList.toggle('active', on);
      showToast(on ? 'Background Music ON' : 'Background Music OFF');
    });
    $('btn-snow').addEventListener('click', function () {
      state.snowOn = !state.snowOn;
      $('btn-snow').classList.toggle('active', state.snowOn);
    });
    $('btn-snow').classList.add('active');

    $('btn-full').addEventListener('click', function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen().catch(function () {});
      }
    });

    function toggleGuide(open) {
      $('guide-drawer').classList.toggle('open', open);
      $('drawer-backdrop').classList.toggle('open', open);
      $('guide-drawer').setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    $('btn-guide').addEventListener('click', function () { WinterAudio.tap(); toggleGuide(true); });
    $('btn-guide-close').addEventListener('click', function () { toggleGuide(false); });
    $('drawer-backdrop').addEventListener('click', function () { toggleGuide(false); });

    // Wireless clicker & arrow keys
    window.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') goStep(state.step + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') goStep(state.step - 1);
      else if (e.key === 't' || e.key === 'T') spinActiveTeam();
      else if (e.key === 'Escape') { toggleGuide(false); closeCurtain(); }
    });
  }

  function openCurtain() {
    var lesson = L();
    var c = $('intro-curtain');
    var v = $('curtain-video');
    if (!c || !v) return;
    $('curtain-badge').textContent = lesson.badge;
    $('curtain-title').textContent = lesson.title;
    $('curtain-sub').textContent = lesson.subtitle;
    v.poster = lesson.heroArt;
    v.src = lesson.introVideo || '';
    c.classList.add('open');
    c.setAttribute('aria-hidden', 'false');
  }

  function closeCurtain() {
    var c = $('intro-curtain');
    var v = $('curtain-video');
    if (v) { try { v.pause(); } catch (e) {} }
    if (c) {
      c.classList.remove('open');
      c.setAttribute('aria-hidden', 'true');
    }
  }

  // Boot
  initSnow();
  wireHUD();
  if ($('btn-curtain-play')) $('btn-curtain-play').addEventListener('click', function () {
    var v = $('curtain-video');
    if (v) { v.currentTime = 0; v.play().catch(function () {}); }
  });
  if ($('btn-curtain-start')) $('btn-curtain-start').addEventListener('click', function () {
    WinterAudio.fanfare();
    closeCurtain();
  });
  switchGrade(initialGrade);
  if (initialStep > 0) {
    goStep(initialStep);
  } else if (params.get('curtain') !== '0') {
    openCurtain();
  }
})();
