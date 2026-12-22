/* ==========================================================================
   EGYPT WORD RUNNER 2D — REAL 60FPS PARALLAX PLATFORMER ENGINE
   - 6-Frame Animated Character Sprite Sheet (Run 0-3, Jump 4, Cheer 5)
   - 3-Layer Scrolling Parallax 2D Egypt World (Sky, Pyramids, Nile, Sandstone)
   - Real Gravity, Double-Jump, Landing Squash, Floating Platforms & Hitboxes
   - 40ms Hit-Stop, Micro Screen-Shake, Sand Dust, Confetti & Neural Voices
   ========================================================================== */
(function (root) {
  'use strict';

  var AudioEng = root.StoryAudio;
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720;
  var GROUND_Y = 580;

  var WORDS = [
    { word: 'PHARAOH', art: 'art/card_pharaoh.webp',      clip: 'w_pharaoh', text: 'Pharaoh. The pharaoh drove a golden chariot.' },
    { word: 'CHARIOT', art: 'art/card_chariot.webp',      clip: 'w_chariot', text: 'Chariot. The golden chariot has two fast wheels.' },
    { word: 'ANCIENT', art: 'art/card_ancient_book.webp', clip: 'w_ancient', text: 'Ancient. Jannah opened an ancient golden book.' },
    { word: 'GLASSES', art: 'art/card_glasses.webp',      clip: 'w_glasses', text: 'Glasses. Red glasses!' },
    { word: 'CAPSULE', art: 'art/card_time_capsule.webp', clip: 'w_capsule', text: 'Time capsule!' },
    { word: 'FUTURE',  art: 'art/card_future.webp',       clip: 'w_future',  text: 'Future!' }
  ];

  var TEAMS = [
    { id: 'pink',   name: 'Emberwing',   avatar: '../season2/art/m_emberwing.webp',   score: 0 },
    { id: 'blue',   name: 'Aquafind',    avatar: '../season2/art/m_aquafind.webp',    score: 0 },
    { id: 'yellow', name: 'Sparktail',   avatar: '../season2/art/m_sparktail.webp',   score: 0 },
    { id: 'green',  name: 'Florasprout', avatar: '../season2/art/m_florasprout.webp', score: 0 }
  ];

  var wordIdx = 0;
  var letterPos = 0;
  var activeTeam = 0;

  // Sprite sheet image (6 uniform frames: 0-3 run, 4 jump, 5 cheer)
  var spriteImg = new Image();
  var spriteReady = false;
  spriteImg.onload = function () { spriteReady = true; };
  spriteImg.src = 'art/jannah_spritesheet.webp';

  // Camera & World Scroll State (Delta-time locked, Fun 275px/s default!)
  var worldX = 0;
  var speedMode = 1; // 0 = Calm (215), 1 = Fun (275), 2 = Turbo (355)
  var SPEEDS = [
    { label: 'Speed: Calm',  pxPerSec: 215 },
    { label: 'Speed: Fun',   pxPerSec: 275 },
    { label: 'Speed: Turbo', pxPerSec: 355 }
  ];
  var hearts = 3;
  var roundSec = 60.0; // Exact 1-minute (60s) round per player!
  var splitMode = false; // 2-Player Split-Screen Smartboard Duel (Left vs Right!)
  var pausedForTurn = false;
  var timeSec = 0;
  var spawnAccum = 0;
  var hitstopSec = 0;
  var shakeSec = 0;
  var cheerSec = 0;
  var lastTs = 0;

  // Second player for 2P Split-Screen Smartboard Mode (Team 2 on Right Half!)
  var player2 = {
    x: 210, y: 420, w: 118, h: 132, vy: 0,
    gravity: 1450, jumpPower: -740, onGround: false, jumpsLeft: 2,
    scaleX: 1, scaleY: 1, frame: 0, frameAccum: 0, wobbleSec: 0,
    letterPos: 0, score: 0
  };
  var orbs2 = [];
  var platforms2 = [];

  // Player Physics State (seconds-based, floaty kid-friendly jump arc!)
  var player = {
    x: 210,
    y: 420,
    w: 132,
    h: 146,
    vy: 0,
    gravity: 1450,
    jumpPower: -740,
    onGround: false,
    jumpsLeft: 2,
    scaleX: 1,
    scaleY: 1,
    frame: 0,
    frameAccum: 0,
    wobbleSec: 0
  };

  // World Entities
  var platforms = [];
  var orbs = [];
  var particles = [];
  var popups = [];
  var clouds = [];
  var birds = [];

  function resize() {
    W = canvas.width = root.innerWidth;
    H = canvas.height = root.innerHeight;
    GROUND_Y = Math.round(H * 0.80);
    player.x = Math.round(Math.min(260, W * 0.18));
    if (player.y + player.h > GROUND_Y) {
      player.y = GROUND_Y - player.h;
      player.onGround = true;
    }
  }

  function seedSky() {
    clouds = [];
    for (var i = 0; i < 6; i++) {
      clouds.push({ x: Math.random() * W, y: 70 + Math.random() * (H * 0.2), s: 0.7 + Math.random() * 0.65, spd: 0.35 + Math.random() * 0.35 });
    }
    birds = [];
    for (var b = 0; b < 4; b++) {
      birds.push({ x: Math.random() * W, y: 90 + Math.random() * (H * 0.18), spd: 1.4 + Math.random() * 1.1, flap: Math.random() * 6.28 });
    }
  }

  function renderHud() {
    var cur = WORDS[wordIdx];
    var pic = document.getElementById('wordPic');
    if (pic) pic.src = cur.art;
    var slots = document.getElementById('wordSlots');
    if (slots) {
      slots.innerHTML = cur.word.split('').map(function (ch, idx) {
        var got = idx < letterPos;
        var isNext = idx === letterPos;
        var cls = 'w-slot' + (got ? ' got' : (isNext ? ' next' : ''));
        return '<span class="' + cls + '">' + (got || isNext ? ch : '') + '</span>';
      }).join('');
    }
    var tp = document.getElementById('timerPill');
    if (tp) {
      var s = Math.max(0, Math.ceil(roundSec));
      var mm = Math.floor(s / 60), ss = s % 60;
      tp.textContent = (mm < 10 ? '0' + mm : mm) + ':' + (ss < 10 ? '0' + ss : ss);
    }
    var hp = document.getElementById('heartsPill');
    if (hp) {
      hp.style.display = splitMode ? 'none' : '';
      hp.textContent = '❤️'.repeat(Math.max(0, hearts)) + '🤍'.repeat(Math.max(0, 3 - hearts));
    }
    var jh = document.querySelector('.jump-hint');
    if (jh) {
      jh.textContent = splitMode
        ? '2P SPLIT-SCREEN: TAP LEFT (or W) = P1 JUMP · TAP RIGHT (or ↑) = P2 JUMP!'
        : 'TAP SCREEN or SPACE = JUMP (Tap twice = DOUBLE JUMP!)';
    }
    var tb = document.getElementById('teamsBar');
    if (tb) {
      tb.innerHTML = TEAMS.map(function (t, i) {
        return '<div class="tpill ' + t.id + (i === activeTeam ? ' turn' : '') + '">' +
          '<img src="' + t.avatar + '" alt="' + t.name + '">' +
          '<span>' + t.name + ' ' + t.score + '</span>' +
        '</div>';
      }).join('');
    }
  }

  function spawnParticles(x, y, count, color, isDust) {
    var cols = color ? [color, '#ffe47a', '#ffffff'] : ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#ffe47a'];
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = isDust ? (1 + Math.random() * 3) : (3 + Math.random() * 9);
      particles.push({
        x: x, y: y,
        vx: isDust ? (-2 - Math.random() * 2.5) : Math.cos(ang) * spd,
        vy: isDust ? (-0.8 - Math.random() * 2) : Math.sin(ang) * spd - 3,
        r: isDust ? (8 + Math.random() * 10) : (5 + Math.random() * 6),
        c: isDust ? '#f5dca8' : cols[i % cols.length],
        alpha: 1,
        isDust: !!isDust
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    popups.push({ x: x, y: y, vy: -2.2, text: text, color: color || '#199162', alpha: 1 });
  }

  function spawnWave() {
    var cur = WORDS[wordIdx];
    var needed = cur.word[letterPos] || cur.word[0];
    var decoys = 'BDFKLMNPQRSTVWXYZ'.replace(needed, '');
    var decoy = decoys[Math.floor(Math.random() * decoys.length)];

    // Spawn a jumpable golden sandstone platform occasionally
    var highY = GROUND_Y - 165 - Math.random() * 55;
    if (Math.random() > 0.4) {
      platforms.push({ x: W + 110, y: highY + 56, w: 205, h: 30 });
    }

    // Spawn the glowing target letter orb cleanly reachable on ground or 1-tap jump
    var isHigh = Math.random() > 0.45;
    var targetY = isHigh ? highY : (GROUND_Y - 82);
    orbs.push({
      x: W + 205,
      y: targetY,
      r: 38,
      ch: needed,
      isTarget: true,
      bob: Math.random() * 6.28
    });

    // Spawn decoy on the OPPOSITE vertical lane (never blocking landing!)
    if (Math.random() > 0.45) {
      orbs.push({
        x: W + 205,
        y: isHigh ? (GROUND_Y - 76) : (GROUND_Y - 225),
        r: 28,
        ch: decoy,
        isTarget: false,
        bob: Math.random() * 6.28
      });
    }
  }

  function doJumpFor(pObj) {
    AudioEng.ensure();
    if (pausedForTurn || pObj.jumpsLeft <= 0) return;
    var isDouble = !pObj.onGround;
    pObj.vy = isDouble ? (pObj.jumpPower * 0.92) : pObj.jumpPower;
    pObj.onGround = false;
    pObj.jumpsLeft--;
    pObj.scaleX = 0.82;
    pObj.scaleY = 1.2;
    AudioEng.tap();
    spawnParticles(pObj.x + pObj.w * 0.5, pObj.y + pObj.h, isDouble ? 10 : 7, null, true);
  }
  function doJump() { doJumpFor(player); }

  function updatePhysics(dt) {
    if (pausedForTurn) return;
    timeSec += dt;
    // Exact 60-second per-player round countdown!
    var prevSec = Math.ceil(roundSec);
    roundSec = Math.max(0, roundSec - dt);
    if (Math.ceil(roundSec) !== prevSec) {
      var tp = document.getElementById('timerPill');
      if (tp) {
        var s = Math.ceil(roundSec);
        var mm = Math.floor(s / 60), ss = s % 60;
        tp.textContent = (mm < 10 ? '0' + mm : mm) + ':' + (ss < 10 ? '0' + ss : ss);
      }
      if (roundSec <= 0) {
        pausedForTurn = true;
        AudioEng.bell();
        var ov = document.getElementById('turnOverlay');
        var tt = document.getElementById('turnTitle');
        var ts = document.getElementById('turnSub');
        if (splitMode) {
          var p1Pts = TEAMS[0].score, p2Pts = TEAMS[1].score;
          if (tt) tt.textContent = 'TIME\'S UP! 60-Second Battle Complete!';
          if (ts) ts.textContent = 'Left (' + TEAMS[0].name + '): ' + p1Pts + ' pts  vs  Right (' + TEAMS[1].name + '): ' + p2Pts + ' pts!';
        } else {
          if (tt) tt.textContent = 'TIME\'S UP! 1-Minute Round Over!';
          if (ts) ts.textContent = 'Great run, ' + TEAMS[activeTeam].name + '! Pass the smartboard to ' + TEAMS[(activeTeam + 1) % TEAMS.length].name + '!';
        }
        if (ov) ov.classList.add('open');
        return;
      }
    }
    if (hitstopSec > 0) { hitstopSec -= dt; return; }
    if (shakeSec > 0) shakeSec -= dt;
    if (cheerSec > 0) cheerSec -= dt;
    if (player.wobbleSec > 0) player.wobbleSec -= dt;

    var curSpeed = SPEEDS[speedMode].pxPerSec;
    var stepPx = curSpeed * dt;

    // Smoothly relax squash-and-stretch back to 1,1
    var relax = Math.min(1, dt * 10);
    player.scaleX += (1 - player.scaleX) * relax;
    player.scaleY += (1 - player.scaleY) * relax;

    worldX += stepPx;

    // Gravity & Vertical Integration (delta-time locked!)
    var prevBottom = player.y + player.h;
    player.vy += player.gravity * dt;
    player.y += player.vy * dt;
    player.onGround = false;

    // Check Floating Platform Landings (one-way from above!)
    for (var p = platforms.length - 1; p >= 0; p--) {
      var pf = platforms[p];
      pf.x -= stepPx;
      if (pf.x + pf.w < -80) { platforms.splice(p, 1); continue; }
      var inX = (player.x + player.w * 0.72) > pf.x && (player.x + player.w * 0.28) < (pf.x + pf.w);
      if (player.vy >= 0 && inX && prevBottom <= pf.y + 18 && (player.y + player.h) >= pf.y) {
        player.y = pf.y - player.h;
        player.vy = 0;
        if (!player.onGround) { player.scaleX = 1.18; player.scaleY = 0.84; }
        player.onGround = true;
        player.jumpsLeft = 2;
      }
    }

    // Ground Collision
    if (player.y + player.h >= GROUND_Y) {
      if (player.vy > 220) {
        player.scaleX = 1.22;
        player.scaleY = 0.8;
        spawnParticles(player.x + player.w * 0.5, GROUND_Y, 6, null, true);
      }
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumpsLeft = 2;
    }

    // Sprite Sheet Frame Animation (8.5 fps calm run cycle, Jump frame 4, Cheer frame 5)
    if (cheerSec > 0) {
      player.frame = 5;
    } else if (!player.onGround) {
      player.frame = 4;
    } else {
      player.frameAccum += dt;
      if (player.frameAccum >= 0.115) {
        player.frameAccum = 0;
        player.frame = (player.frame + 1) % 4;
        if (player.frame === 0 || player.frame === 2) {
          spawnParticles(player.x + player.w * 0.35, GROUND_Y - 2, 2, null, true);
        }
      }
    }

    // Spawn Letter Orbs & Platforms rhythmically (~1.65s apart)
    spawnAccum += dt;
    if (spawnAccum >= 1.65 || orbs.length === 0) {
      spawnAccum = 0;
      spawnWave();
    }

    // Update Orbs & Check Fair Nintendo-Style Hitboxes (generous on rewards, forgiving on hazards!)
    var px = player.x + player.w * 0.5;
    var py = player.y + player.h * 0.5;
    for (var i = orbs.length - 1; i >= 0; i--) {
      var o = orbs[i];
      o.x -= stepPx;
      o.bob += dt * 4.2;
      var oy = o.y + Math.sin(o.bob) * 8;
      if (o.x < -80) { orbs.splice(i, 1); continue; }

      var dx = px - o.x;
      var dy = py - oy;
      var dist = Math.hypot(dx, dy);
      var cur = WORDS[wordIdx];
      var isRight = (o.ch === cur.word[letterPos]);
      var hitRadius = isRight ? (o.r + 68) : (o.r + 30);

      if (dist < hitRadius) {
        if (isRight) {
          orbs.splice(i, 1);
          letterPos++;
          hitstopSec = 0.04;
          shakeSec = 0.14;
          AudioEng.correct();
          spawnParticles(o.x, oy, 26, '#ffb320', false);
          spawnPopup(o.x, oy - 24, '+' + o.ch + '!', '#199162');

          if (letterPos >= cur.word.length) {
            TEAMS[activeTeam].score += 25;
            AudioEng.fanfare();
            AudioEng.speakClip(cur.clip, cur.text);
            cheerSec = 1.3;
            spawnParticles(player.x + player.w * 0.5, player.y, 70, null, false);
            spawnPopup(W * 0.5, H * 0.34, cur.word + '! +25 PTS!', '#ff5fa2');
            wordIdx = (wordIdx + 1) % WORDS.length;
            letterPos = 0;
            hearts = 3;
            activeTeam = (activeTeam + 1) % TEAMS.length;
            orbs = [];
            spawnAccum = 0.8;
          }
          renderHud();
        } else if (player.wobbleSec <= 0) {
          // Only lose a heart when not in invincibility blink!
          orbs.splice(i, 1);
          hearts = Math.max(0, hearts - 1);
          player.wobbleSec = 1.1; // 1.1s safe invincibility after a miss!
          shakeSec = 0.2;
          hitstopSec = 0.045;
          AudioEng.softFail();
          spawnParticles(o.x, oy, 18, '#ff5fa2', false);
          spawnPopup(o.x, oy - 24, 'Oops! -1 ❤️ (Need ' + cur.word[letterPos] + ')', '#c93373');
          renderHud();
          if (hearts <= 0) {
            pausedForTurn = true;
            var ov = document.getElementById('turnOverlay');
            var tt = document.getElementById('turnTitle');
            var ts = document.getElementById('turnSub');
            if (tt) tt.textContent = TEAMS[activeTeam].name + ' lost 3 Hearts!';
            if (ts) ts.textContent = 'Target word: ' + cur.word + ' — Pass the smartboard to ' + TEAMS[(activeTeam + 1) % TEAMS.length].name + '!';
            if (ov) ov.classList.add('open');
          }
        }
      }
    }

    // Update Player 2 physics & letter pickups when in 2P Split-Screen Mode!
    if (splitMode) {
      var halfW = W * 0.5;
      player2.x = Math.round(halfW + Math.min(140, halfW * 0.16));
      player2.scaleX += (1 - player2.scaleX) * relax;
      player2.scaleY += (1 - player2.scaleY) * relax;
      player2.vy += player2.gravity * dt;
      player2.y += player2.vy * dt;
      if (player2.y + player2.h >= GROUND_Y) {
        if (player2.vy > 220) { player2.scaleX = 1.2; player2.scaleY = 0.82; }
        player2.y = GROUND_Y - player2.h;
        player2.vy = 0;
        player2.onGround = true;
        player2.jumpsLeft = 2;
      }
      if (!player2.onGround) player2.frame = 4;
      else {
        player2.frameAccum += dt;
        if (player2.frameAccum >= 0.115) { player2.frameAccum = 0; player2.frame = (player2.frame + 1) % 4; }
      }
      // Spawn P2 orbs on right half
      if (orbs2.length === 0) {
        var wCur = WORDS[wordIdx];
        var ch2 = wCur.word[player2.letterPos] || wCur.word[0];
        orbs2.push({ x: W - 20, y: Math.random() > 0.45 ? (GROUND_Y - 190) : (GROUND_Y - 82), r: 34, ch: ch2, isTarget: true, bob: 0 });
      }
      var p2x = player2.x + player2.w * 0.5, p2y = player2.y + player2.h * 0.5;
      for (var j = orbs2.length - 1; j >= 0; j--) {
        var o2 = orbs2[j];
        o2.x -= stepPx;
        o2.bob += dt * 4.2;
        var o2y = o2.y + Math.sin(o2.bob) * 8;
        if (o2.x < halfW + 24) { orbs2.splice(j, 1); continue; }
        if (Math.hypot(p2x - o2.x, p2y - o2y) < o2.r + 64) {
          orbs2.splice(j, 1);
          player2.letterPos++;
          AudioEng.correct();
          spawnParticles(o2.x, o2y, 20, '#4f9dff', false);
          spawnPopup(o2.x, o2y - 24, '+' + o2.ch + '!', '#226ad1');
          if (player2.letterPos >= WORDS[wordIdx].word.length) {
            TEAMS[1].score += 25;
            player2.letterPos = 0;
            AudioEng.fanfare();
            spawnPopup(W * 0.75, H * 0.34, TEAMS[1].name + ' +25!', '#4f9dff');
            renderHud();
          }
        }
      }
    }

    // Update Particles & Floating Score Popups (delta-time scaled)
    var dt60 = dt * 60;
    for (var k = particles.length - 1; k >= 0; k--) {
      var pt = particles[k];
      pt.x += pt.vx * dt60; pt.y += pt.vy * dt60;
      if (!pt.isDust) pt.vy += 0.28 * dt60;
      pt.alpha -= (pt.isDust ? 0.028 : 0.02) * dt60;
      if (pt.alpha <= 0) particles.splice(k, 1);
    }
    for (var u = popups.length - 1; u >= 0; u--) {
      var pop = popups[u];
      pop.y += pop.vy * dt60; pop.alpha -= 0.016 * dt60;
      if (pop.alpha <= 0) popups.splice(u, 1);
    }
  }

  /* ========================================================================
     3-LAYER SCROLLING PARALLAX EGYPT WORLD RENDERER (60FPS)
     ======================================================================== */
  function drawWorld() {
    ctx.save();
    if (shakeSec > 0) {
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
    }

    // 1. Bright Sunny Daylight Sky Gradient
    var sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#5bb8ff');
    sky.addColorStop(0.65, '#c7ebff');
    sky.addColorStop(1, '#fff3cf');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Rotating Golden Sun Glow
    ctx.save();
    ctx.translate(W * 0.78, H * 0.22);
    ctx.rotate(timeSec * 0.22);
    for (var r = 0; r < 10; r++) {
      ctx.rotate(Math.PI / 5);
      ctx.fillStyle = 'rgba(255, 240, 170, 0.2)';
      ctx.beginPath();
      ctx.moveTo(-14, 0); ctx.lineTo(-44, -220); ctx.lineTo(44, -220); ctx.lineTo(14, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe169';
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Drifting Clouds & Flapping Birds
    clouds.forEach(function (c) {
      c.x -= c.spd;
      if (c.x < -120) c.x = W + 120;
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.arc(28, -9, 32, 0, Math.PI * 2); ctx.arc(60, 0, 25, 0, Math.PI * 2);
      ctx.fill(); ctx.restore();
    });
    birds.forEach(function (b) {
      b.x -= b.spd; b.flap += 0.16;
      if (b.x < -40) b.x = W + 40;
      var w = Math.sin(b.flap) * 7;
      ctx.strokeStyle = '#5c4028'; ctx.lineWidth = 2.6; ctx.beginPath();
      ctx.moveTo(b.x - 10, b.y + w); ctx.quadraticCurveTo(b.x - 4, b.y - 6, b.x, b.y);
      ctx.quadraticCurveTo(b.x + 4, b.y - 6, b.x + 10, b.y + w); ctx.stroke();
    });

    // 2. FAR PARALLAX (0.22x): Great Pyramids & Warm Golden Dunes
    var farOff = (worldX * 0.22) % 900;
    for (var gx = -farOff - 200; gx < W + 400; gx += 900) {
      // Big Pyramid
      ctx.fillStyle = '#e8bd6d';
      ctx.beginPath(); ctx.moveTo(gx + 160, GROUND_Y - 120); ctx.lineTo(gx + 340, GROUND_Y - 355); ctx.lineTo(gx + 520, GROUND_Y - 120); ctx.fill();
      ctx.fillStyle = '#cf9e4c';
      ctx.beginPath(); ctx.moveTo(gx + 340, GROUND_Y - 355); ctx.lineTo(gx + 520, GROUND_Y - 120); ctx.lineTo(gx + 395, GROUND_Y - 120); ctx.fill();
      // Small Pyramid
      ctx.fillStyle = '#f0ca7d';
      ctx.beginPath(); ctx.moveTo(gx + 460, GROUND_Y - 120); ctx.lineTo(gx + 580, GROUND_Y - 270); ctx.lineTo(gx + 700, GROUND_Y - 120); ctx.fill();
    }

    // 3. MID PARALLAX (0.52x): Turquoise River Nile + Ripples + Swaying Palm Trees
    ctx.fillStyle = '#39b6e8';
    ctx.fillRect(0, GROUND_Y - 124, W, 62);
    ctx.fillStyle = '#7fd8f2';
    for (var rx = -((worldX * 0.65) % 140); rx < W + 140; rx += 140) {
      ctx.fillRect(rx, GROUND_Y - 106, 56, 5);
      ctx.fillRect(rx + 60, GROUND_Y - 84, 42, 4);
    }

    var midOff = (worldX * 0.52) % 420;
    for (var mx = -midOff - 100; mx < W + 200; mx += 420) {
      var sway = Math.sin(timeSec * 2.1 + mx * 0.01) * 7;
      // Palm Trunk
      ctx.strokeStyle = '#9c6230'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx, GROUND_Y - 62); ctx.quadraticCurveTo(mx + sway, GROUND_Y - 140, mx + sway * 1.5, GROUND_Y - 210); ctx.stroke();
      // Palm Fronds
      ctx.fillStyle = '#4fa83a';
      for (var f = -2; f <= 2; f++) {
        ctx.save(); ctx.translate(mx + sway * 1.5, GROUND_Y - 210); ctx.rotate(f * 0.55 + sway * 0.02);
        ctx.beginPath(); ctx.ellipse(32, 0, 38, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }

    // 4. FOREGROUND GROUND (1.0x): Golden Sandstone Road Blocks
    ctx.fillStyle = '#f3d38a';
    ctx.fillRect(0, GROUND_Y - 64, W, 64);
    ctx.fillStyle = '#d99b52';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#ffcf4a';
    ctx.fillRect(0, GROUND_Y, W, 12);

    var tileOff = worldX % 110;
    ctx.strokeStyle = '#b87a36'; ctx.lineWidth = 3;
    for (var tx = -tileOff; tx < W + 110; tx += 110) {
      ctx.strokeRect(tx, GROUND_Y + 12, 110, 56);
    }

    // Floating Sandstone Platforms
    platforms.forEach(function (pf) {
      ctx.fillStyle = '#ffe484';
      ctx.strokeStyle = '#b87400'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(pf.x, pf.y, pf.w, pf.h, 12); ctx.fill(); ctx.stroke();
    });

    // Floating Golden Letter Orbs
    orbs.forEach(function (o) {
      var oy = o.y + Math.sin(o.bob) * 9;
      ctx.save();
      if (o.isTarget) {
        var glow = ctx.createRadialGradient(o.x, oy, 8, o.x, oy, o.r + 22);
        glow.addColorStop(0, 'rgba(255, 228, 122, 0.85)');
        glow.addColorStop(1, 'rgba(255, 179, 32, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(o.x, oy, o.r + 22, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = o.isTarget ? '#ffb320' : '#eef6ff';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(o.x, oy, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2b1d40';
      ctx.font = '700 34px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.ch, o.x, oy + 2);
      ctx.restore();
    });

    // 5. PLAYER CHARACTER (6-FRAME ANIMATED SPRITE SHEET!)
    // Ground Contact Shadow
    var distFromGround = Math.max(0, GROUND_Y - (player.y + player.h));
    var shadowScale = Math.max(0.35, 1 - distFromGround / 300);
    ctx.fillStyle = 'rgba(43, 29, 64, 0.26)';
    ctx.beginPath();
    ctx.ellipse(player.x + player.w * 0.5, GROUND_Y + 4, 48 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    var wobbleX = player.wobbleSec > 0 ? Math.sin(player.wobbleSec * 36) * 8 : 0;
    ctx.translate(player.x + player.w * 0.5 + wobbleX, player.y + player.h);
    if (!player.onGround) ctx.rotate(Math.max(-0.22, Math.min(0.22, player.vy * 0.0003)));
    ctx.scale(player.scaleX, player.scaleY);

    if (spriteReady) {
      var fw = spriteImg.width / 6;
      var fh = spriteImg.height;
      ctx.drawImage(spriteImg, player.frame * fw, 0, fw, fh, -player.w * 0.5, -player.h, player.w, player.h);
    } else {
      ctx.fillStyle = '#ff5fa2';
      ctx.beginPath(); ctx.roundRect(-40, -110, 80, 110, 24); ctx.fill();
    }
    ctx.restore();

    // 2P Split-Screen Divider, P2 Orbs & P2 Running Sprite!
    if (splitMode) {
      var midX = W * 0.5;
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(midX, 0); ctx.lineTo(midX, H); ctx.stroke();
      ctx.fillStyle = 'rgba(255,95,162,0.92)';
      ctx.beginPath(); ctx.roundRect(midX - 190, 86, 170, 36, 999); ctx.fill();
      ctx.fillStyle = 'rgba(79,157,255,0.92)';
      ctx.beginPath(); ctx.roundRect(midX + 20, 86, 170, 36, 999); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 17px Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('P1: ' + TEAMS[0].name, midX - 105, 110);
      ctx.fillText('P2: ' + TEAMS[1].name, midX + 105, 110);

      orbs2.forEach(function (o2) {
        var o2y = o2.y + Math.sin(o2.bob) * 8;
        ctx.fillStyle = '#4f9dff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(o2.x, o2y, o2.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '700 32px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(o2.ch, o2.x, o2y + 2);
      });

      ctx.translate(player2.x + player2.w * 0.5, player2.y + player2.h);
      ctx.scale(player2.scaleX, player2.scaleY);
      if (spriteReady) {
        var fw2 = spriteImg.width / 6;
        ctx.drawImage(spriteImg, player2.frame * fw2, 0, fw2, spriteImg.height, -player2.w * 0.5, -player2.h, player2.w, player2.h);
      }
      ctx.restore();
    }

    // Particles & Floating Popups
    particles.forEach(function (pt) {
      ctx.save(); ctx.globalAlpha = Math.max(0, pt.alpha); ctx.fillStyle = pt.c;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    popups.forEach(function (pop) {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.font = '700 34px Fredoka, Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    });

    ctx.restore();
  }

  function loop(now) {
    if (!lastTs) lastTs = now;
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    updatePhysics(dt);
    drawWorld();
    requestAnimationFrame(loop);
  }

  // Controls: Smartboard Multi-Touch (Left half = P1, Right half = P2 in Split Mode!) + Keyboard
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (splitMode && e.clientX > W * 0.5) doJumpFor(player2);
    else doJumpFor(player);
  });
  root.addEventListener('keydown', function (e) {
    if (e.code === 'Space' || e.code === 'KeyW') { e.preventDefault(); doJumpFor(player); }
    else if (e.code === 'ArrowUp' || e.code === 'Enter') {
      e.preventDefault();
      if (splitMode) doJumpFor(player2); else doJumpFor(player);
    }
  });

  document.getElementById('splitBtn').onclick = function () {
    splitMode = !splitMode;
    document.getElementById('splitBtn').textContent = splitMode ? '2P Split: ON' : '2P Split: OFF';
    roundSec = 60.0;
    orbs = []; orbs2 = [];
    player2.letterPos = 0;
    AudioEng.tap();
    renderHud();
  };
  document.getElementById('speedBtn').onclick = function () {
    speedMode = (speedMode + 1) % SPEEDS.length;
    document.getElementById('speedBtn').textContent = SPEEDS[speedMode].label;
    AudioEng.tap();
  };
  function resumeTurn(advanceTeam) {
    if (advanceTeam) activeTeam = (activeTeam + 1) % TEAMS.length;
    hearts = 3;
    roundSec = 60.0;
    letterPos = 0;
    player2.letterPos = 0;
    orbs = []; orbs2 = [];
    platforms = [];
    pausedForTurn = false;
    var ov = document.getElementById('turnOverlay');
    if (ov) ov.classList.remove('open');
    AudioEng.tap();
    renderHud();
  }
  document.getElementById('retryTurnBtn').onclick = function () { resumeTurn(false); };
  document.getElementById('nextTeamBtn').onclick = function () { resumeTurn(true); };

  document.getElementById('hearBtn').onclick = function () {
    var cur = WORDS[wordIdx];
    AudioEng.speakClip(cur.clip, cur.text);
  };
  document.getElementById('wordHud').onclick = function () {
    var cur = WORDS[wordIdx];
    AudioEng.speakClip(cur.clip, cur.text);
  };
  document.getElementById('skipBtn').onclick = function () {
    wordIdx = (wordIdx + 1) % WORDS.length;
    letterPos = 0;
    orbs = [];
    AudioEng.tap();
    renderHud();
  };

  resize();
  seedSky();
  renderHud();
  root.addEventListener('resize', resize);
  requestAnimationFrame(loop);
})(window);
