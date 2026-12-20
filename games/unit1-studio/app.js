/**
 * ENGLISH ADVENTURE ACADEMY — UNIT 1 PIXAR LIVING STUDIO (games/unit1-studio/app.js)
 *
 * Built to the 6-Point Classroom Media & Smartboard Manifesto:
 *   1. 100% consistent Pixar-3D scenes (zero flat vector boxes/stickers)
 *   2. Action-first visual clue hotspots — English sentences reveal AFTER interaction
 *   3. Curious/funny failure frames (pillow-toss glitch / sleeping brain) — zero red X / buzzers
 *   4. Background music loop with automatic speech/SFX ducking (0.26 -> 0.06) + single audio queue
 *   5. 280ms palm-brush debounce, locked resolved targets, instant replay WITHOUT wiping team XP
 *   6. Image preloader + capped particle bursts (<= 40) + EAAGameXpInbox Class Board payout
 */
(function (root) {
  'use strict';

  var TEAMS = [
    { name: 'Emberwing',   c: '#FF5FA2', d: '#C23372', b: '#FFF0F7', img: '../../assets/monsters/art/emberwing_growing.webp',   cheer: '../../assets/monsters/art/emberwing_growing_cheer.webp' },
    { name: 'Aquafind',    c: '#4F9DFF', d: '#256CC7', b: '#EFF6FF', img: '../../assets/monsters/art/aquafind_growing.webp',    cheer: '../../assets/monsters/art/aquafind_growing_cheer.webp' },
    { name: 'Sparktail',   c: '#FFB320', d: '#C97F06', b: '#FFFBEB', img: '../../assets/monsters/art/sparktail_growing.webp',   cheer: '../../assets/monsters/art/sparktail_growing_cheer.webp' },
    { name: 'Florasprout', c: '#2FC58A', d: '#188B5D', b: '#ECFDF5', img: '../../assets/monsters/art/florasprout_growing.webp', cheer: '../../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  var SFX = {
    tap: '../../game-maker/audio/ui_tap.mp3',
    land: '../../game-maker/audio/block_land.mp3',
    sparkle: '../../game-maker/audio/sparkle.mp3',
    right: '../../game-maker/audio/answer_right.mp3',
    soft: '../../game-maker/audio/answer_soft.mp3',
    fanfare: '../../game-maker/audio/win_fanfare.mp3',
    cheer: '../../game-maker/audio/cheer_kids.mp3',
    invent: '../../season2/audio/words/invent.mp3',
    machine: '../../season2/audio/words/machine.mp3',
    bgm: '../../game-maker/audio/music_garden.mp3'
  };

  /* Audio Engine with BGM Ducking + Single-Channel Cue Queue */
  var pool = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  var bgm = null;
  var bgmOn = false;
  var duckTimer = 0;

  function ensureBgm() {
    if (bgm || typeof Audio === 'undefined') return;
    bgm = new Audio(SFX.bgm);
    bgm.loop = true;
    bgm.volume = 0.24;
  }
  function toggleBgm() {
    ensureBgm();
    if (!bgm) return;
    if (bgmOn) { bgm.pause(); bgmOn = false; }
    else { bgm.volume = 0.24; bgm.play().catch(function () {}); bgmOn = true; }
    renderHud();
  }
  function duckBgm(ms) {
    if (!bgm || !bgmOn) return;
    bgm.volume = 0.06;
    clearTimeout(duckTimer);
    duckTimer = setTimeout(function () { if (bgm && bgmOn) bgm.volume = 0.24; }, ms || 1400);
  }
  function playCue(src, vol) {
    if (pool.isMuted && pool.isMuted()) return;
    duckBgm(1200);
    pool.play(src, vol || 0.78);
  }

  /* Smartboard Palm-Brush Debounce (ignores accidental <280ms wrist/sleeve double-taps) */
  var lastTapTs = 0;
  function allowTap() {
    var now = Date.now();
    if (now - lastTapTs < 280) return false;
    lastTapTs = now;
    return true;
  }

  /* Both Grade 3 & Grade 4 Unit 1 Missions (Action-First, Zero Text Walls!) */
  var WORLDS = {
    3: {
      grade: 3,
      unitId: 'g3-u1',
      title: 'Grade 3 · Unit 1 · Clara\'s Invention Workshop',
      skill: 'Sequence (First → Next → Then) & cl- Blend',
      imgStart: 'art/u1_g3_messy.webp',
      imgFail:  'art/u1_g3_glitch.webp',
      imgWin:   'art/u1_g3_tidy.webp',
      hotspots: [
        {
          id: 'plan', x: 78, y: 58, label: '1 · Desk Clue',
          cue: 'Step 1 (FIRST): Look at the blueprint desk! What does a clever inventor do FIRST?',
          options: [
            { text: 'Draw a clear plan before building', ok: true, sfx: SFX.invent },
            { text: 'Turn the robot to turbo-spin right away!', ok: false, failMsg: 'Whoops! Floating pillows everywhere! Inventors ALWAYS draw a plan FIRST!' }
          ],
          reveal: 'First, Clara draws a clever plan on clean paper!'
        },
        {
          id: 'parts', x: 50, y: 66, label: '2 · Robot Parts',
          cue: 'Step 2 (NEXT): Tap the right parts to help the robot tidy the floor!',
          options: [
            { text: 'Attach rolling wheels and a soft broom arm', ok: true, sfx: SFX.machine },
            { text: 'Pour slippery soap bubbles on the rug!', ok: false, failMsg: 'Whoa! Slippery socks flying! Pick rolling wheels and a soft broom!' }
          ],
          reveal: 'Next, she connects rolling wheels and a soft broom to her machine!'
        },
        {
          id: 'improve', x: 24, y: 46, label: '3 · Test Switch',
          cue: 'Step 3 (THEN): Her first test throws a pillow! What makes a great inventor?',
          options: [
            { text: 'Smile, test the clue, and improve the plan!', ok: true, sfx: SFX.sparkle },
            { text: 'Hide under the blanket and quit!', ok: false, failMsg: 'Haha! The pillows are still floating — real inventors test and IMPROVE!' }
          ],
          reveal: 'Finally, Clara improves her clever machine and the whole room shines clean!'
        }
      ]
    },
    4: {
      grade: 4,
      unitId: 'g4-u1',
      title: 'Grade 4 · Unit 1 · Brain Hub & Wonderland Door',
      skill: 'Main Idea & Details · Past Simple (-ed)',
      imgStart: 'art/u1_g4_brain_quit.webp',
      imgFail:  'art/u1_g4_brain_quit.webp',
      imgWin:   'art/u1_g4_wonderland_door.webp',
      imgMid:   'art/u1_g4_brain_awake.webp',
      hotspots: [
        {
          id: 'vision', x: 25, y: 48, label: '1 · Blue Telescope',
          cue: 'Clue 1: The Brain Quit! Wake up the BLUE station — what job does it do?',
          options: [
            { text: 'Helps you SEE colors, shapes, and reading clues', ok: true, sfx: SFX.sparkle },
            { text: 'Takes a 10-hour cozy nap on the telescope', ok: false, failMsg: 'Zzz! The lightbulb stayed sleepy — the blue station powers VISION!' }
          ],
          reveal: 'Our brain\'s vision center helped us spot every clue in the room!'
        },
        {
          id: 'memory', x: 52, y: 36, label: '2 · Gold Library',
          cue: 'Clue 2: Wake the GOLDEN floating books! How does Memory help you learn?',
          options: [
            { text: 'Stores new words, stories, and past ideas', ok: true, sfx: SFX.right },
            { text: 'Erases every book before breakfast', ok: false, failMsg: 'Uh-oh! The cords tangled again — Memory stores our ideas and words!' }
          ],
          reveal: 'Our memory bank remembered the stories and connected brand-new ideas!'
        },
        {
          id: 'wonderland', x: 75, y: 60, label: '3 · Wonderland Key',
          cue: 'Clue 3: Brain Hub is AWAKE! Now unlock Alice\'s tiny Wonderland door:',
          options: [
            { text: 'Think curiously: use the tiny golden key & Drink Me clue!', ok: true, sfx: SFX.fanfare },
            { text: 'Kick the tiny wooden door without thinking!', ok: false, failMsg: 'Oops! The door stayed shut — Alice solved it with curious thinking!' }
          ],
          reveal: 'Alice thought carefully, unlocked the tiny golden door, and discovered Wonderland!'
        }
      ]
    }
  };

  /* Preload every Pixar-3D scene so swaps have 0ms white flash */
  Object.keys(WORLDS).forEach(function (g) {
    var w = WORLDS[g];
    [w.imgStart, w.imgFail, w.imgMid, w.imgWin].filter(Boolean).forEach(function (src) {
      var im = new Image(); im.src = src;
    });
  });

  function initialGrade() {
    var p = new URLSearchParams(root.location.search || '');
    return Number(p.get('grade')) === 4 ? 4 : 3;
  }

  var state = {
    grade: initialGrade(),
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    solved: {},       // hotspotId -> true (locked once resolved!)
    activeSpot: 0,
    phase: 'start',   // 'start' | 'fail' | 'mid' | 'win'
    revealText: '',
    toast: 'Tap a glowing hotspot on the scene to investigate!',
    particles: [],
    xpSent: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function spawnBurst(xFrac, yFrac) {
    /* Particle cap <= 40 for smooth 60fps on classroom laptops & tablets */
    var cols = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#FFF4D4'];
    for (var i = 0; i < 32 && state.particles.length < 40; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * 5.5;
      state.particles.push({
        xf: xFrac, yf: yFrac,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.2,
        r: 4 + Math.random() * 5, col: cols[i % cols.length], life: 1
      });
    }
  }

  function world() { return WORLDS[state.grade]; }

  function resetPuzzleKeepXp(newGrade) {
    if (newGrade === 3 || newGrade === 4) state.grade = newGrade;
    state.solved = {};
    state.activeSpot = 0;
    state.phase = 'start';
    state.revealText = '';
    state.toast = 'Tap a glowing hotspot on the scene — watch what happens!';
    try { root.history.replaceState(null, '', '?grade=' + state.grade); } catch (e) {}
    renderAll();
  }

  function currentSceneImage() {
    var w = world();
    var solvedCount = Object.keys(state.solved).length;
    if (state.phase === 'win' || solvedCount >= w.hotspots.length) return w.imgWin;
    if (state.phase === 'fail') return w.imgFail;
    if (w.imgMid && solvedCount >= 2) return w.imgMid;
    return w.imgStart;
  }

  function renderHud() {
    var w = world();
    var muted = pool.isMuted && pool.isMuted();
    document.getElementById('u1-hud').innerHTML =
      '<div class="u1-grp">' +
        '<a class="btn sm" href="../../index.html#today">← Today</a>' +
        '<a class="btn sm" href="../../studio/index.html?unit=' + esc(w.unitId) + '">35-Min Show</a>' +
        '<b style="font-size:1.02rem">' + esc(w.title) + '</b>' +
      '</div>' +
      '<div class="u1-grp">' +
        '<button type="button" class="btn sm ' + (state.grade === 3 ? 'teal' : '') + '" id="u1-g3">Grade 3 · Clara</button>' +
        '<button type="button" class="btn sm ' + (state.grade === 4 ? 'purple' : '') + '" id="u1-g4">Grade 4 · Brain</button>' +
        '<button type="button" class="btn sm ' + (bgmOn ? 'gold' : '') + '" id="u1-bgm">' + (bgmOn ? 'Music On' : 'Music Off') + '</button>' +
        '<button type="button" class="btn sm" id="u1-replay" title="Replay puzzle without wiping team XP">Instant Replay</button>' +
        '<button type="button" class="btn sm" id="u1-mute">' + (muted ? 'SFX Off' : 'SFX On') + '</button>' +
        '<button type="button" class="btn sm" id="u1-fs">⛶</button>' +
      '</div>';

    document.getElementById('u1-g3').addEventListener('click', function () { playCue(SFX.tap, 0.5); resetPuzzleKeepXp(3); });
    document.getElementById('u1-g4').addEventListener('click', function () { playCue(SFX.tap, 0.5); resetPuzzleKeepXp(4); });
    document.getElementById('u1-bgm').addEventListener('click', toggleBgm);
    document.getElementById('u1-replay').addEventListener('click', function () {
      playCue(SFX.tap, 0.5);
      resetPuzzleKeepXp(state.grade); /* Preserves state.scores! */
    });
    document.getElementById('u1-mute').addEventListener('click', function () { pool.setMuted(!pool.isMuted()); renderHud(); });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('u1-fs'));
    }
  }

  function renderStage() {
    var w = world();
    var solvedCount = Object.keys(state.solved).length;
    var allDone = solvedCount >= w.hotspots.length;
    var spot = w.hotspots[state.activeSpot] || w.hotspots[0];
    var spotLocked = !!state.solved[spot.id];
    var imgSrc = currentSceneImage();

    var imgCls = 'u1-scene-img';
    if (allDone) imgCls += ' zoom-win';
    else if (state.phase === 'fail') imgCls += ' curious-shake';

    document.getElementById('u1-stage').innerHTML =
      '<section class="u1-shell">' +
        '<div class="u1-viewport">' +
          '<img class="' + imgCls + '" src="' + esc(imgSrc) + '" alt="' + esc(w.title) + '">' +
          '<canvas id="u1-fx"></canvas>' +
          '<div class="u1-pill-top">' +
            '<span class="u1-badge">' + esc(w.skill) + '</span>' +
            '<span class="u1-badge tabular">' + solvedCount + ' / ' + w.hotspots.length + ' Solved</span>' +
          '</div>' +
          (allDone ? '' : w.hotspots.map(function (hs, idx) {
            var isDone = !!state.solved[hs.id];
            var isAct = idx === state.activeSpot && !allDone;
            return '<button type="button" class="u1-spot' + (isDone ? ' locked' : '') + (isAct ? ' active' : '') + '" style="left:' + hs.x + '%;top:' + hs.y + '%" data-spot="' + idx + '">' +
              (isDone ? '✓ ' : '') + esc(hs.label) +
            '</button>';
          }).join('')) +
          (state.revealText
            ? '<div class="u1-reveal-banner"><small>Say It Aloud Together (3-Point Sentence!)</small><b>' + esc(state.revealText) + '</b></div>'
            : '') +
        '</div>' +
        '<div class="u1-panel">' +
          '<div class="u1-prompt">' +
            '<small>' + esc(TEAMS[state.activeTeam].name) + '\'s Turn · Action-First Discovery</small>' +
            '<h2>' + (allDone ? 'Mission Complete! Watch the whole scene shine!' : esc(spot.cue)) + '</h2>' +
          '</div>' +
          '<div class="u1-choices">' +
            (allDone
              ? '<button type="button" class="btn ' + (state.xpSent ? 'green' : 'gold') + '" id="u1-xp" style="min-height:64px;font-size:1.1rem">' + (state.xpSent ? 'Class XP Sent to Class Board!' : 'Award +20 Unit 1 XP to Class Board') + '</button>' +
                '<button type="button" class="btn teal" id="u1-again" style="min-height:56px">Instant Replay (Keep Team XP!)</button>' +
                '<a class="btn" href="../../studio/home.html?unit=' + esc(w.unitId) + '" style="min-height:52px">Preview Home Read-Along Mission</a>'
              : spot.options.map(function (o, oi) {
                  return '<button type="button" class="btn u1-opt' + (spotLocked && o.ok ? ' locked' : '') + '" data-opt="' + oi + '"' + (spotLocked ? ' disabled' : '') + '>' + esc(o.text) + '</button>';
                }).join('')) +
          '</div>' +
          '<div class="u1-toast">' + esc(state.toast) + '</div>' +
        '</div>' +
      '</section>';

    [].forEach.call(document.querySelectorAll('[data-spot]'), function (btn) {
      btn.addEventListener('click', function () {
        if (!allowTap()) return;
        state.activeSpot = Number(btn.getAttribute('data-spot'));
        state.phase = 'start';
        playCue(SFX.tap, 0.5);
        renderStage();
      });
    });

    [].forEach.call(document.querySelectorAll('[data-opt]'), function (btn) {
      btn.addEventListener('click', function () {
        if (!allowTap() || spotLocked) return;
        var opt = spot.options[Number(btn.getAttribute('data-opt'))];
        if (opt.ok) {
          state.solved[spot.id] = true; /* Locked resolved target! */
          state.scores[state.activeTeam] += 25;
          state.revealText = spot.reveal;
          state.toast = 'Brilliant! +25 XP to ' + TEAMS[state.activeTeam].name + '! Read the glowing sentence together!';
          spawnBurst(spot.x / 100, spot.y / 100);
          playCue(opt.sfx || SFX.right, 0.82);
          state.activeTeam = (state.activeTeam + 1) % 4;

          var doneNow = Object.keys(state.solved).length;
          if (doneNow >= w.hotspots.length) {
            state.phase = 'win';
            playCue(SFX.fanfare, 0.88);
          } else {
            state.phase = 'mid';
            for (var n = 0; n < w.hotspots.length; n++) {
              if (!state.solved[w.hotspots[n].id]) { state.activeSpot = n; break; }
            }
          }
          renderAll();
        } else {
          /* Curious / funny failure state — zero harsh red X or buzzer! */
          state.phase = 'fail';
          state.toast = opt.failMsg || 'Haha! Curious glitch — look closely and try the other idea!';
          playCue(SFX.soft, 0.72);
          renderStage();
        }
      });
    });

    var xpBtn = document.getElementById('u1-xp');
    if (xpBtn) xpBtn.addEventListener('click', function () {
      if (state.xpSent) return;
      state.xpSent = true;
      playCue(SFX.cheer, 0.85);
      if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
        root.EAAGameXpInbox.awardActiveClass({
          runId: 'u1-studio-g' + state.grade + '-' + Date.now(),
          amount: 20,
          reason: w.title,
          gameTitle: 'Unit 1 Pixar Living Studio',
          icon: '✨'
        });
      }
      renderStage();
    });

    var againBtn = document.getElementById('u1-again');
    if (againBtn) againBtn.addEventListener('click', function () {
      playCue(SFX.tap, 0.5);
      resetPuzzleKeepXp(state.grade);
    });

    bindFx();
  }

  function renderDock() {
    document.getElementById('u1-dock').innerHTML = TEAMS.map(function (t, i) {
      return '<div class="u1-team' + (state.activeTeam === i ? ' on' : '') + '" style="--tc:' + t.c + ';--td:' + t.d + ';--tb:' + t.b + '" data-t="' + i + '">' +
        '<img src="' + t.img + '" alt="">' +
        '<div><b>' + esc(t.name) + '</b><span class="tabular">' + state.scores[i] + ' XP</span></div>' +
      '</div>';
    }).join('');
    [].forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      el.addEventListener('click', function () {
        if (!allowTap()) return;
        state.activeTeam = Number(el.getAttribute('data-t'));
        playCue(SFX.tap, 0.45);
        renderDock();
      });
    });
  }

  var raf = 0;
  function bindFx() {
    var c = document.getElementById('u1-fx');
    if (!c) return;
    if (raf) cancelAnimationFrame(raf);
    var ctx = c.getContext('2d');
    function frame() {
      var r = c.getBoundingClientRect();
      if (c.width !== Math.round(r.width) || c.height !== Math.round(r.height)) {
        c.width = Math.max(240, Math.round(r.width));
        c.height = Math.max(180, Math.round(r.height));
      }
      ctx.clearRect(0, 0, c.width, c.height);
      for (var i = state.particles.length - 1; i >= 0; i--) {
        var p = state.particles[i];
        if (p.px == null) { p.px = p.xf * c.width; p.py = p.yf * c.height; }
        p.px += p.vx; p.py += p.vy; p.vy += 0.16; p.life -= 0.024;
        if (p.life <= 0) { state.particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  function renderAll() {
    renderHud();
    renderStage();
    renderDock();
  }

  renderAll();
})(window);
