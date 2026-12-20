/**
 * ENGLISH ADVENTURE ACADEMY — UNIT 1 PIXAR LIVING ADVENTURE (games/unit1-studio/app.js)
 *
 * ZERO text worksheets! Built for 8–10 year olds 4 meters from the smartboard:
 *   - ACT 1: Animated 3-Scene Pixar Cartoon Story (Ken Burns motion, floating sparkles, 1 bold line + voice)
 *   - ACT 2: Visual Drag-and-Drop / Tap-to-Fly Build Game with REAL Pixar-3D object picture cards
 *            (80% picture + 1–2 BIG words ONLY!), flying object trail, golden shockwaves,
 *            and hilarious animated soap-bubble / mud / sleepy-Zzz / boing-mallet gag effects!
 *   - ACT 3: Grand Celebration Finale + cheering monsters + Class Board XP + Instant Replay (keeps XP!)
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
    whoosh: '../../game-maker/audio/whoosh_soft.mp3',
    land: '../../game-maker/audio/block_land.mp3',
    sparkle: '../../game-maker/audio/sparkle.mp3',
    bubble: '../../game-maker/audio/bubble_pop.mp3',
    right: '../../game-maker/audio/answer_right.mp3',
    soft: '../../game-maker/audio/answer_soft.mp3',
    fanfare: '../../game-maker/audio/win_fanfare.mp3',
    cheer: '../../game-maker/audio/cheer_kids.mp3',
    invent: '../../season2/audio/words/invent.mp3',
    machine: '../../season2/audio/words/machine.mp3',
    bgm: '../../game-maker/audio/music_garden.mp3'
  };

  var pool = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  var bgm = null, bgmOn = false, duckTimer = 0;
  function toggleBgm() {
    if (!bgm && typeof Audio !== 'undefined') { bgm = new Audio(SFX.bgm); bgm.loop = true; }
    if (!bgm) return;
    if (bgmOn) { bgm.pause(); bgmOn = false; }
    else { bgm.volume = 0.24; bgm.play().catch(function () {}); bgmOn = true; }
    renderHud();
  }
  function duckBgm(ms) {
    if (!bgm || !bgmOn) return;
    bgm.volume = 0.06;
    clearTimeout(duckTimer);
    duckTimer = setTimeout(function () { if (bgm && bgmOn) bgm.volume = 0.24; }, ms || 1300);
  }
  function playSfx(src, vol) {
    if (pool.isMuted && pool.isMuted()) return;
    duckBgm(1100);
    pool.play(src, vol || 0.8);
  }
  function speakShort(text, mp3) {
    if (pool.isMuted && pool.isMuted()) return;
    if (mp3) { playSfx(mp3, 0.88); return; }
    try {
      if (root.speechSynthesis) {
        duckBgm(1600);
        root.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.08;
        root.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  /* Smartboard Palm-Brush Debounce (280ms) */
  var lastTap = 0;
  function allowTap() {
    var now = Date.now();
    if (now - lastTap < 280) return false;
    lastTap = now;
    return true;
  }

  var WORLDS = {
    3: {
      grade: 3, unitId: 'g3-u1',
      title: 'Grade 3 · Unit 1 · Clara\'s Robot Workshop',
      story: [
        { img: 'art/u1_g3_messy.webp',      tag: 'Scene 1 of 3', line: 'Oh no! Socks and books are everywhere!' },
        { img: 'art/u1_g3_story_plan.webp', tag: 'Scene 2 of 3', line: 'Clara smiles: "Let\'s INVENT a clever cleaning machine!"' },
        { img: 'art/u1_g3_glitch.webp',     tag: 'Scene 3 of 3', line: 'Whoa! Help build the 4 right robot parts!' }
      ],
      imgStart: 'art/u1_g3_messy.webp',
      imgMid:   'art/u1_g3_story_plan.webp',
      imgFail:  'art/u1_g3_glitch.webp',
      imgWin:   'art/u1_g3_tidy.webp',
      goalHint: 'Drag or tap 4 REAL robot parts onto the workshop!',
      winChant: 'Look! Clara\'s clever robot cleaned the whole room!',
      cards: [
        { id: 'plan',    label: 'PLAN',    img: 'art/part_plan.webp',    ok: true,  mp3: SFX.invent,  chant: 'First, draw a clever PLAN!' },
        { id: 'wheels',  label: 'WHEELS',  img: 'art/part_wheels.webp',  ok: true,  mp3: SFX.machine, chant: 'Next, snap on rolling WHEELS!' },
        { id: 'broom',   label: 'BROOM',   img: 'art/part_broom.webp',   ok: true,  chant: 'Then, attach a soft BROOM!' },
        { id: 'mirror',  label: 'MIRROR',  img: 'art/part_mirror.webp',  ok: true,  chant: 'Add a shiny MIRROR sensor!' },
        { id: 'bubbles', label: 'BUBBLES', img: 'art/part_bubbles.webp', ok: false, gag: 'bubbles', chant: 'Haha! Giant soap BUBBLES everywhere! Try a robot part!' },
        { id: 'mud',     label: 'MUD',     img: 'art/part_mud.webp',     ok: false, gag: 'mud',     chant: 'Splat! MUD makes the bedroom messier! Try again!' }
      ]
    },
    4: {
      grade: 4, unitId: 'g4-u1',
      title: 'Grade 4 · Unit 1 · Brain Hub & Wonderland',
      story: [
        { img: 'art/u1_g4_brain_quit.webp',   tag: 'Scene 1 of 3', line: 'Zzz! Today the Brain decided to QUIT and nap!' },
        { img: 'art/u1_g4_story_alice.webp',  tag: 'Scene 2 of 3', line: 'Alice peeks into Wonderland — the tiny door is locked!' },
        { img: 'art/u1_g4_brain_awake.webp',  tag: 'Scene 3 of 3', line: 'Power up 4 magic tools to wake the Brain & open Wonderland!' }
      ],
      imgStart: 'art/u1_g4_brain_quit.webp',
      imgMid:   'art/u1_g4_brain_awake.webp',
      imgFail:  'art/u1_g4_brain_quit.webp',
      imgWin:   'art/u1_g4_wonderland_door.webp',
      goalHint: 'Drag or tap 4 MAGIC tools onto the glowing scene!',
      winChant: 'Woohoo! Our bright brain unlocked Alice\'s Wonderland door!',
      cards: [
        { id: 'vision', label: 'TELESCOPE', img: 'art/part_vision.webp', ok: true,  chant: 'Power up VISION to see every clue!' },
        { id: 'memory', label: 'MEMORY',    img: 'art/part_memory.webp', ok: true,  chant: 'Open MEMORY to remember stories!' },
        { id: 'key',    label: 'GOLD KEY',  img: 'art/part_key.webp',    ok: true,  chant: 'Grab the tiny GOLDEN KEY!' },
        { id: 'potion', label: 'POTION',    img: 'art/part_potion.webp', ok: true,  chant: 'Add the glowing DRINK ME potion!' },
        { id: 'sleep',  label: 'PILLOW',    img: 'art/part_sleep.webp',  ok: false, gag: 'zzz',    chant: 'Zzz! A fluffy PILLOW made the Brain sleepy again!' },
        { id: 'hammer', label: 'MALLET',    img: 'art/part_hammer.webp', ok: false, gag: 'boing',  chant: 'Boing! A squeaky toy MALLET won\'t open Wonderland!' }
      ]
    }
  };

  /* Preload all 20 Pixar images so every animation is instant */
  Object.keys(WORLDS).forEach(function (g) {
    var w = WORLDS[g];
    [w.imgStart, w.imgMid, w.imgFail, w.imgWin].concat(w.story.map(function (s) { return s.img; }))
      .concat(w.cards.map(function (c) { return c.img; }))
      .forEach(function (src) { var im = new Image(); im.src = src; });
  });

  function getGrade() {
    var p = new URLSearchParams(root.location.search || '');
    return Number(p.get('grade')) === 4 ? 4 : 3;
  }

  var state = {
    grade: getGrade(),
    act: 'story',       // 'story' | 'build'
    storyIdx: 0,
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    built: [],          // array of card objects placed (max 4)
    mood: 'start',      // 'start' | 'mid' | 'fail' | 'win'
    animCls: '',
    chant: '',
    xpSent: false,
    fx: []              // unified particle engine (stars, bubbles, mud, zzz, rings) capped <= 45
  };

  function world() { return WORLDS[state.grade]; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function switchGrade(g, startAct) {
    state.grade = g === 4 ? 4 : 3;
    state.act = startAct || 'story';
    state.storyIdx = 0;
    state.built = [];
    state.mood = 'start';
    state.animCls = '';
    state.chant = world().goalHint;
    state.fx = [];
    try { root.history.replaceState(null, '', '?grade=' + state.grade); } catch (e) {}
    renderAll();
  }

  /* Unified Capped Particle & Visual Gag Engine (<= 45 live shapes, 60fps!) */
  function spawnFx(kind) {
    var cols = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#FFF4D4', '#FFFFFF'];
    if (kind === 'stars') {
      state.fx.push({ kind: 'ring', x: 0.5, y: 0.45, r: 16, life: 1, col: '#FFB320' });
      for (var i = 0; i < 34 && state.fx.length < 45; i++) {
        var a = Math.random() * Math.PI * 2, sp = 2.5 + Math.random() * 6.5;
        state.fx.push({ kind: 'star', x: 0.5, y: 0.45, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.4, r: 5 + Math.random() * 6, col: cols[i % cols.length], life: 1 });
      }
    } else if (kind === 'bubbles') {
      for (var b = 0; b < 28 && state.fx.length < 45; b++) {
        state.fx.push({ kind: 'bubble', x: 0.1 + Math.random() * 0.8, y: 0.95 + Math.random() * 0.15, vx: (Math.random() - 0.5) * 1.4, vy: -(2.2 + Math.random() * 3.2), r: 14 + Math.random() * 22, life: 1 });
      }
    } else if (kind === 'mud') {
      for (var m = 0; m < 18 && state.fx.length < 45; m++) {
        state.fx.push({ kind: 'mud', x: 0.15 + Math.random() * 0.7, y: 0.2 + Math.random() * 0.55, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, r: 14 + Math.random() * 18, life: 1 });
      }
    } else if (kind === 'zzz') {
      for (var z = 0; z < 14 && state.fx.length < 45; z++) {
        state.fx.push({ kind: 'zzz', x: 0.25 + Math.random() * 0.5, y: 0.75 + Math.random() * 0.2, vx: (Math.random() - 0.5) * 1.2, vy: -(1.4 + Math.random() * 1.6), r: 22 + Math.random() * 16, life: 1 });
      }
    } else {
      for (var k = 0; k < 20 && state.fx.length < 45; k++) {
        var ang = Math.random() * Math.PI * 2;
        state.fx.push({ kind: 'star', x: 0.5, y: 0.45, vx: Math.cos(ang) * 5, vy: Math.sin(ang) * 5, r: 9, col: '#FF5FA2', life: 1 });
      }
    }
  }

  /* Flying Sprite Arc from Card -> World Scene! */
  function flyCardToWorld(cardEl, cardObj, onArrive) {
    var box = document.getElementById('world-box');
    if (!cardEl || !box) { onArrive(); return; }
    var r1 = cardEl.getBoundingClientRect();
    var r2 = box.getBoundingClientRect();
    var sp = document.createElement('div');
    sp.className = 'fly-sprite';
    sp.innerHTML = '<img src="' + esc(cardObj.img) + '" alt="">';
    sp.style.left = (r1.left + r1.width / 2 - 56) + 'px';
    sp.style.top  = (r1.top + r1.height / 2 - 56) + 'px';
    document.body.appendChild(sp);
    playSfx(SFX.whoosh, 0.7);
    requestAnimationFrame(function () {
      sp.style.left = (r2.left + r2.width * 0.5 - 56) + 'px';
      sp.style.top  = (r2.top + r2.height * 0.44 - 56) + 'px';
      sp.style.transform = 'scale(1.18) rotate(12deg)';
    });
    setTimeout(function () {
      sp.style.opacity = '0';
      sp.style.transform = 'scale(0.35)';
      onArrive();
      setTimeout(function () { sp.remove(); }, 220);
    }, 460);
  }

  function applyCard(cardObj) {
    var w = world();
    if (state.built.some(function (x) { return x.id === cardObj.id; })) return;
    if (cardObj.ok) {
      state.built.push(cardObj);
      state.scores[state.activeTeam] += 25;
      state.chant = cardObj.chant;
      state.animCls = 'bounce';
      spawnFx('stars');
      playSfx(SFX.land, 0.78);
      playSfx(SFX.sparkle, 0.75);
      speakShort(cardObj.label, cardObj.mp3);
      state.activeTeam = (state.activeTeam + 1) % 4;
      if (state.built.length >= 4) {
        state.mood = 'win';
        state.chant = w.winChant;
        playSfx(SFX.fanfare, 0.9);
      } else if (state.built.length >= 2) {
        state.mood = 'mid';
      } else {
        state.mood = 'start';
      }
    } else {
      state.mood = 'fail';
      state.animCls = 'wiggle';
      state.chant = cardObj.chant;
      spawnFx(cardObj.gag || 'bubbles');
      playSfx(cardObj.gag === 'bubbles' ? SFX.bubble : SFX.soft, 0.85);
    }
    renderStage();
    renderDock();
  }

  function renderHud() {
    var w = world();
    var muted = pool.isMuted && pool.isMuted();
    document.getElementById('u1-hud').innerHTML =
      '<div class="u1-grp">' +
        '<a class="btn sm" href="../../index.html#today">← Today</a>' +
        '<b style="font-size:1.02rem">' + esc(w.title) + '</b>' +
      '</div>' +
      '<div class="u1-grp">' +
        '<button type="button" class="btn sm ' + (state.grade === 3 ? 'teal' : '') + '" id="u1-g3">G3 · Clara</button>' +
        '<button type="button" class="btn sm ' + (state.grade === 4 ? 'purple' : '') + '" id="u1-g4">G4 · Brain</button>' +
        '<button type="button" class="btn sm ' + (state.act === 'story' ? 'pink' : '') + '" id="u1-act-story">Cartoon Story</button>' +
        '<button type="button" class="btn sm ' + (state.act === 'build' ? 'gold' : '') + '" id="u1-act-build">Build Game</button>' +
        '<button type="button" class="btn sm ' + (bgmOn ? 'green' : '') + '" id="u1-bgm">' + (bgmOn ? 'Music On' : 'Music Off') + '</button>' +
        '<button type="button" class="btn sm" id="u1-replay">Instant Replay</button>' +
        '<button type="button" class="btn sm" id="u1-mute">' + (muted ? 'SFX Off' : 'SFX On') + '</button>' +
        '<button type="button" class="btn sm" id="u1-fs">⛶</button>' +
      '</div>';

    document.getElementById('u1-g3').onclick = function () { playSfx(SFX.tap, 0.5); switchGrade(3, 'story'); };
    document.getElementById('u1-g4').onclick = function () { playSfx(SFX.tap, 0.5); switchGrade(4, 'story'); };
    document.getElementById('u1-act-story').onclick = function () { playSfx(SFX.tap, 0.5); state.act = 'story'; state.storyIdx = 0; renderAll(); };
    document.getElementById('u1-act-build').onclick = function () { playSfx(SFX.tap, 0.5); state.act = 'build'; if (!state.chant) state.chant = world().goalHint; renderAll(); };
    document.getElementById('u1-bgm').onclick = toggleBgm;
    document.getElementById('u1-replay').onclick = function () { playSfx(SFX.tap, 0.5); switchGrade(state.grade, 'build'); };
    document.getElementById('u1-mute').onclick = function () { pool.setMuted(!pool.isMuted()); renderHud(); };
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('u1-fs'));
    }
  }

  function renderStoryAct() {
    var w = world();
    var sc = w.story[state.storyIdx] || w.story[0];
    var isLast = state.storyIdx >= w.story.length - 1;
    document.getElementById('u1-stage').innerHTML =
      '<section class="story-cinema">' +
        '<img class="bg" src="' + esc(sc.img) + '" alt="' + esc(sc.line) + '">' +
        '<canvas id="vfx-canvas"></canvas>' +
        '<div class="story-top">' +
          '<div class="story-dots">' + w.story.map(function (_, i) { return '<span class="story-dot' + (i === state.storyIdx ? ' on' : '') + '"></span>'; }).join('') + '</div>' +
          '<button type="button" class="btn sm gold" id="st-skip">Jump to Build Game →</button>' +
        '</div>' +
        '<div class="story-bar">' +
          '<div style="flex:1"><span class="story-sub">' + esc(sc.tag) + '</span><p class="story-line">' + esc(sc.line) + '</p></div>' +
          '<div style="display:flex;gap:8px;flex:none">' +
            '<button type="button" class="btn gold" id="st-hear">Hear Voice</button>' +
            '<button type="button" class="btn ' + (isLast ? 'pink' : 'teal') + '" id="st-next" style="min-height:54px;font-size:1.06rem">' + (isLast ? 'Play Build Game! →' : 'Next Scene →') + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    document.getElementById('st-skip').onclick = function () { playSfx(SFX.sparkle, 0.7); state.act = 'build'; state.chant = w.goalHint; renderAll(); };
    document.getElementById('st-hear').onclick = function () { speakShort(sc.line); };
    document.getElementById('st-next').onclick = function () {
      if (!allowTap()) return;
      playSfx(SFX.sparkle, 0.7);
      if (isLast) { state.act = 'build'; state.chant = w.goalHint; renderAll(); }
      else { state.storyIdx++; spawnFx('stars'); renderStage(); }
    };
    bindVfx(true);
  }

  function renderBuildAct() {
    var w = world();
    var allDone = state.built.length >= 4;
    var imgSrc = allDone ? w.imgWin : (state.mood === 'fail' ? w.imgFail : (state.mood === 'mid' ? w.imgMid : w.imgStart));

    document.getElementById('u1-stage').innerHTML =
      '<section class="build-shell">' +
        '<div class="world-box" id="world-box">' +
          '<img class="world-img ' + esc(state.animCls) + '" src="' + esc(imgSrc) + '" alt="' + esc(w.title) + '">' +
          '<canvas id="vfx-canvas"></canvas>' +
          (allDone ? '' : '<div class="drop-ring">DROP<br>HERE!</div>') +
          '<div class="belt">' +
            [0, 1, 2, 3].map(function (i) {
              var b = state.built[i];
              return '<div class="belt-slot' + (b ? ' filled' : '') + '">' + (b ? '<img src="' + esc(b.img) + '" alt="' + esc(b.label) + '">' : (i + 1)) + '</div>';
            }).join('') +
            '<div class="belt-chant"><small>' + esc(TEAMS[state.activeTeam].name) + '\'s Turn · ' + state.built.length + ' / 4 Built</small><b>' + esc(state.chant || w.goalHint) + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="tray-col">' +
          '<div class="tray-banner">' +
            '<b>' + (allDone ? 'AWESOME BUILD!' : 'DRAG OR TAP A PICTURE!') + '</b>' +
            '<span class="tabular" style="font-weight:900;color:var(--teal-d)">' + state.built.length + ' / 4</span>' +
          '</div>' +
          (allDone
            ? '<div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:12px;text-align:center">' +
                '<div style="display:flex;gap:10px">' + TEAMS.map(function (t) { return '<img src="' + t.cheer + '" alt="" style="width:74px;height:74px;object-fit:contain">'; }).join('') + '</div>' +
                '<button type="button" class="btn ' + (state.xpSent ? 'green' : 'gold') + '" id="win-xp" style="width:100%;min-height:62px;font-size:1.12rem">' + (state.xpSent ? 'Class XP Sent to Class Board!' : 'Award +20 Unit 1 XP to Class!') + '</button>' +
                '<button type="button" class="btn teal" id="win-again" style="width:100%;min-height:54px">Play Again (Keep Team XP!)</button>' +
                '<button type="button" class="btn purple" id="win-other" style="width:100%;min-height:50px">Switch to Grade ' + (state.grade === 3 ? '4 · Brain & Wonderland' : '3 · Clara\'s Workshop') + '</button>' +
              '</div>'
            : '<div class="tray-grid">' +
                w.cards.map(function (c) {
                  var used = state.built.some(function (x) { return x.id === c.id; });
                  return '<button type="button" class="pic-card' + (used ? ' used' : '') + '" draggable="' + (!used) + '" data-card="' + esc(c.id) + '">' +
                    (used ? '<span class="pic-tag">✓</span>' : '') +
                    '<div class="pic-art"><img src="' + esc(c.img) + '" alt="' + esc(c.label) + '"></div>' +
                    '<div class="pic-lbl">' + esc(c.label) + '</div>' +
                  '</button>';
                }).join('') +
              '</div>') +
        '</div>' +
      '</section>';

    state.animCls = '';

    var wBox = document.getElementById('world-box');
    if (wBox && !allDone) {
      wBox.addEventListener('dragover', function (e) { e.preventDefault(); wBox.classList.add('drop-hot'); });
      wBox.addEventListener('dragleave', function () { wBox.classList.remove('drop-hot'); });
      wBox.addEventListener('drop', function (e) {
        e.preventDefault();
        wBox.classList.remove('drop-hot');
        var cid = e.dataTransfer && e.dataTransfer.getData('text/plain');
        var cardObj = w.cards.filter(function (x) { return x.id === cid; })[0];
        if (cardObj && allowTap()) applyCard(cardObj);
      });
    }

    [].forEach.call(document.querySelectorAll('[data-card]'), function (btn) {
      var cid = btn.getAttribute('data-card');
      var cardObj = w.cards.filter(function (x) { return x.id === cid; })[0];
      if (!cardObj) return;
      btn.addEventListener('dragstart', function (e) {
        if (e.dataTransfer) e.dataTransfer.setData('text/plain', cid);
      });
      btn.addEventListener('click', function () {
        if (!allowTap()) return;
        flyCardToWorld(btn, cardObj, function () { applyCard(cardObj); });
      });
    });

    var wxp = document.getElementById('win-xp');
    if (wxp) wxp.onclick = function () {
      if (state.xpSent) return;
      state.xpSent = true;
      playSfx(SFX.cheer, 0.9);
      if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
        root.EAAGameXpInbox.awardActiveClass({
          runId: 'u1-pixar-g' + state.grade + '-' + Date.now(),
          amount: 20,
          reason: w.title,
          gameTitle: 'Unit 1 Pixar Living Adventure',
          icon: '✨'
        });
      }
      renderStage();
    };
    var wag = document.getElementById('win-again');
    if (wag) wag.onclick = function () { playSfx(SFX.tap, 0.5); switchGrade(state.grade, 'build'); };
    var wot = document.getElementById('win-other');
    if (wot) wot.onclick = function () { playSfx(SFX.tap, 0.5); switchGrade(state.grade === 3 ? 4 : 3, 'story'); };

    bindVfx(false);
  }

  function renderStage() {
    if (state.act === 'story') renderStoryAct();
    else renderBuildAct();
  }

  function renderDock() {
    document.getElementById('u1-dock').innerHTML = TEAMS.map(function (t, i) {
      return '<div class="u1-team' + (state.activeTeam === i ? ' on' : '') + '" style="--tc:' + t.c + ';--td:' + t.d + ';--tb:' + t.b + '" data-t="' + i + '">' +
        '<img src="' + (state.mood === 'win' ? t.cheer : t.img) + '" alt="">' +
        '<div><b>' + esc(t.name) + '</b><span class="tabular">' + state.scores[i] + ' XP</span></div>' +
      '</div>';
    }).join('');
    [].forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      el.onclick = function () {
        if (!allowTap()) return;
        state.activeTeam = Number(el.getAttribute('data-t'));
        playSfx(SFX.tap, 0.45);
        renderDock();
      };
    });
  }

  var raf = 0;
  function bindVfx(ambientSparkles) {
    var c = document.getElementById('vfx-canvas');
    if (!c) return;
    if (raf) cancelAnimationFrame(raf);
    var ctx = c.getContext('2d');
    var amb = [];
    for (var a = 0; a < 16; a++) {
      amb.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 3.5, sp: 0.0008 + Math.random() * 0.0014, ph: Math.random() * 6.28 });
    }
    function tick(now) {
      var r = c.getBoundingClientRect();
      if (c.width !== Math.round(r.width) || c.height !== Math.round(r.height)) {
        c.width = Math.max(240, Math.round(r.width));
        c.height = Math.max(180, Math.round(r.height));
      }
      var W = c.width, H = c.height;
      ctx.clearRect(0, 0, W, H);

      /* Gentle ambient floating golden fireflies / sparkles */
      for (var j = 0; j < amb.length; j++) {
        var sp = amb[j];
        sp.y -= sp.sp;
        if (sp.y < -0.05) { sp.y = 1.05; sp.x = Math.random(); }
        ctx.globalAlpha = (ambientSparkles ? 0.65 : 0.4) * (0.5 + 0.5 * Math.sin(now / 500 + sp.ph));
        ctx.fillStyle = '#FFE89E';
        ctx.beginPath(); ctx.arc(sp.x * W, sp.y * H, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (var i = state.fx.length - 1; i >= 0; i--) {
        var p = state.fx[i];
        if (p.px == null) { p.px = p.x * W; p.py = p.y * H; }
        if (p.kind === 'ring') {
          p.r += 11; p.life -= 0.035;
          if (p.life <= 0) { state.fx.splice(i, 1); continue; }
          ctx.globalAlpha = p.life;
          ctx.strokeStyle = p.col; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2); ctx.stroke();
        } else if (p.kind === 'bubble') {
          p.px += p.vx + Math.sin(now / 260 + i) * 0.8;
          p.py += p.vy; p.life -= 0.012;
          if (p.life <= 0 || p.py < -30) { state.fx.splice(i, 1); continue; }
          ctx.globalAlpha = p.life * 0.85;
          ctx.fillStyle = 'rgba(180, 238, 255, 0.35)';
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(p.px - p.r * 0.3, p.py - p.r * 0.3, p.r * 0.22, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'mud') {
          p.px += p.vx; p.py += p.vy; p.life -= 0.018;
          if (p.life <= 0) { state.fx.splice(i, 1); continue; }
          ctx.globalAlpha = p.life * 0.9;
          ctx.fillStyle = '#6F4E37';
          ctx.beginPath(); ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === 'zzz') {
          p.px += p.vx; p.py += p.vy; p.life -= 0.014;
          if (p.life <= 0) { state.fx.splice(i, 1); continue; }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 3;
          ctx.font = '900 ' + Math.round(p.r) + 'px Nunito, sans-serif';
          ctx.strokeText('Z', p.px, p.py); ctx.fillText('Z', p.px, p.py);
        } else {
          p.px += p.vx; p.py += p.vy; p.vy += 0.16; p.life -= 0.022;
          if (p.life <= 0) { state.fx.splice(i, 1); continue; }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.col;
          ctx.beginPath(); ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  function renderAll() {
    renderHud();
    renderStage();
    renderDock();
  }

  renderAll();
})(window);
