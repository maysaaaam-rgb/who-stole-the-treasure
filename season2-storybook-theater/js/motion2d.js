/* ==========================================================================
   STORYBOOK THEATER — 60FPS 2D LIVING WORLD MOTION ENGINE (motion2d.js)
   Drifting Clouds · Rotating Sunbeams · Nile Water Ripples · Floating Lanterns
   Chariot Sand-Dust Plumes · Finger Magic Drag Trails · Shockwaves · Fireworks
   ========================================================================== */
(function (root) {
  'use strict';

  var canvas = null;
  var ctx = null;
  var W = 1280, H = 720;
  var currentAct = 'title';
  var t = 0;

  var clouds = [];
  var birds = [];
  var lanterns = [];
  var sparks = [];
  var dust = [];
  var trails = [];
  var rings = [];
  var rockets = [];
  var confetti = [];

  var pointerTrailActive = false;
  var pointerX = 0, pointerY = 0;
  var chariotDriveFrames = 0;
  var chariotX = 0.15;
  var rocketExhaustFrames = 0;
  var rocketY = 0.35;

  function init(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    root.addEventListener('resize', resize);

    // Seed living sky clouds
    for (var i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * W,
        y: 35 + Math.random() * (H * 0.24),
        s: 0.65 + Math.random() * 0.75,
        vx: 0.22 + Math.random() * 0.38
      });
    }

    // Seed gliding 2D birds
    for (var b = 0; b < 5; b++) {
      birds.push({
        x: Math.random() * W,
        y: 65 + Math.random() * (H * 0.22),
        vx: 0.9 + Math.random() * 1.1,
        flap: Math.random() * 6.28,
        size: 8 + Math.random() * 6
      });
    }

    // Seed floating Egypt lanterns
    for (var l = 0; l < 12; l++) {
      lanterns.push({
        x: Math.random() * W,
        y: Math.random() * (H * 0.72),
        vy: -0.25 - Math.random() * 0.4,
        sway: Math.random() * 6.28,
        r: 5 + Math.random() * 6
      });
    }

    // Seed ambient golden magic sparks
    for (var s = 0; s < 32; s++) {
      sparks.push({
        x: Math.random() * W,
        y: Math.random() * (H * 0.78),
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.35 - Math.random() * 0.65,
        r: 2 + Math.random() * 3.8,
        a: Math.random() * 6.28
      });
    }

    requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    W = canvas.width = root.innerWidth;
    H = canvas.height = root.innerHeight;
  }

  function setAct(actId) {
    currentAct = actId || 'title';
    chariotDriveFrames = 0;
    rocketExhaustFrames = 0;
  }

  function drawSunbeams(cx, cy, count, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.0025);
    for (var i = 0; i < count; i++) {
      ctx.rotate((Math.PI * 2) / count);
      var grad = ctx.createLinearGradient(0, 0, 0, -Math.max(W, H) * 0.85);
      grad.addColorStop(0, 'rgba(255, 240, 175, ' + alpha + ')');
      grad.addColorStop(1, 'rgba(255, 240, 175, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-95, -Math.max(W, H) * 0.85);
      ctx.lineTo(95, -Math.max(W, H) * 0.85);
      ctx.lineTo(18, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCloud(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.arc(28, -8, 34, 0, Math.PI * 2);
    ctx.arc(62, 0, 26, 0, Math.PI * 2);
    ctx.arc(30, 12, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBird(b) {
    b.x += b.vx;
    b.flap += 0.14;
    if (b.x > W + 40) { b.x = -40; b.y = 60 + Math.random() * (H * 0.22); }
    var wing = Math.sin(b.flap) * b.size * 0.7;
    ctx.save();
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.55)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x - b.size, b.y + wing);
    ctx.quadraticCurveTo(b.x - b.size * 0.4, b.y - b.size * 0.5, b.x, b.y);
    ctx.quadraticCurveTo(b.x + b.size * 0.4, b.y - b.size * 0.5, b.x + b.size, b.y + wing);
    ctx.stroke();
    ctx.restore();
  }

  function drawWaterRipples() {
    var baseY = H * 0.62;
    ctx.save();
    for (var i = 0; i < 14; i++) {
      var rx = ((i * 157 + t * (0.55 + (i % 3) * 0.25)) % (W + 160)) - 80;
      var ry = baseY + (i % 5) * (H * 0.028);
      var rw = 34 + Math.sin(t * 0.05 + i) * 14;
      ctx.strokeStyle = 'rgba(255, 250, 220, ' + (0.28 + 0.22 * Math.abs(Math.sin(t * 0.04 + i))).toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + rw, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLanterns() {
    ctx.save();
    for (var i = 0; i < lanterns.length; i++) {
      var l = lanterns[i];
      l.y += l.vy;
      l.sway += 0.025;
      l.x += Math.sin(l.sway) * 0.35;
      if (l.y < -30) { l.y = H * 0.76; l.x = Math.random() * W; }

      var g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r * 3.2);
      g.addColorStop(0, 'rgba(255, 232, 120, 0.75)');
      g.addColorStop(1, 'rgba(255, 179, 32, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd966';
      ctx.beginPath();
      ctx.roundRect(l.x - l.r * 0.65, l.y - l.r, l.r * 1.3, l.r * 1.9, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  /* Public FX triggers */
  function puffDust(x, y, count) {
    for (var i = 0; i < (count || 10); i++) {
      dust.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 14,
        vx: -1.8 - Math.random() * 2.8,
        vy: -0.6 - Math.random() * 1.8,
        r: 10 + Math.random() * 16,
        alpha: 0.72
      });
    }
  }

  function shockwave(x, y, color) {
    rings.push({ x: x, y: y, r: 14, maxR: 170, alpha: 0.95, color: color || '#ffe47a' });
  }

  function burst(n, cx, cy) {
    var colors = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#ffe47a'];
    var bx = cx || W * 0.5;
    var by = cy || H * 0.36;
    shockwave(bx, by, '#ffe47a');
    for (var i = 0; i < (n || 60); i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3 + Math.random() * 11;
      confetti.push({
        x: bx,
        y: by,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4,
        s: 7 + Math.random() * 8,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.28,
        c: colors[i % colors.length],
        life: 1
      });
    }
  }

  function launchFireworks(count) {
    var colors = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#ffe47a'];
    for (var i = 0; i < (count || 6); i++) {
      rockets.push({
        x: W * (0.16 + Math.random() * 0.68),
        y: H * 0.78,
        vy: -10 - Math.random() * 5,
        targetY: H * (0.12 + Math.random() * 0.26),
        color: colors[i % colors.length],
        delay: i * 14
      });
    }
  }

  function triggerChariotRoll(xNorm) {
    chariotX = xNorm;
    chariotDriveFrames = 55;
  }

  function triggerRocketBlast() {
    rocketExhaustFrames = 95;
    rocketY = 0.42;
    launchFireworks(8);
  }

  function setPointerTrail(active, x, y) {
    pointerTrailActive = active;
    if (active) {
      pointerX = x;
      pointerY = y;
      for (var i = 0; i < 2; i++) {
        trails.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.5,
          r: 4 + Math.random() * 6,
          alpha: 0.95,
          color: Math.random() > 0.5 ? '#ffe47a' : '#ff5fa2'
        });
      }
    }
  }

  function screenShake() {
    var el = document.getElementById('worldStage');
    if (!el) return;
    el.classList.remove('stage-shake');
    void el.offsetWidth;
    el.classList.add('stage-shake');
  }

  function loop() {
    t++;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 1. Act-specific living 2D environmental layers
    if (currentAct === 'title') {
      drawSunbeams(W * 0.5, H * 0.52, 10, 0.14);
      clouds.forEach(function (c) { c.x += c.vx; if (c.x > W + 110) c.x = -110; drawCloud(c); });
      birds.forEach(drawBird);
    } else if (currentAct === 'act1') {
      drawSunbeams(W * 0.22, H * 0.34, 6, 0.12);
    } else if (currentAct === 'act2' || currentAct === 'act3') {
      drawSunbeams(W * 0.48, H * 0.38, 8, 0.11);
      clouds.forEach(function (c) { c.x += c.vx; if (c.x > W + 110) c.x = -110; drawCloud(c); });
      birds.forEach(drawBird);
      drawWaterRipples();
      drawLanterns();
    } else if (currentAct === 'act4') {
      drawSunbeams(W * 0.5, H * 0.48, 12, 0.15);
    } else if (currentAct === 'act5') {
      drawSunbeams(W * 0.5, H * 0.2, 10, 0.13);
      clouds.forEach(function (c) { c.x += c.vx * 1.4; if (c.x > W + 110) c.x = -110; drawCloud(c); });
    }

    // 2. Chariot rolling sand-dust plume
    if (chariotDriveFrames > 0) {
      chariotDriveFrames--;
      chariotX = Math.min(0.82, chariotX + 0.004);
      if (chariotDriveFrames % 3 === 0) {
        puffDust(W * chariotX, H * 0.74, 3);
      }
    }

    // 3. Capsule rocket exhaust flames & smoke
    if (rocketExhaustFrames > 0) {
      rocketExhaustFrames--;
      rocketY -= 0.009;
      if (rocketY > -0.1) {
        for (var ex = 0; ex < 4; ex++) {
          trails.push({
            x: W * 0.5 + (Math.random() - 0.5) * 44,
            y: H * Math.max(0.05, rocketY + 0.12),
            vx: (Math.random() - 0.5) * 3,
            vy: 3 + Math.random() * 5,
            r: 12 + Math.random() * 14,
            alpha: 0.9,
            color: ex % 2 === 0 ? '#ff8c24' : '#ffe47a'
          });
        }
      }
    }

    // 4. Ambient golden magic sparks
    for (var s = 0; s < sparks.length; s++) {
      var sp = sparks[s];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.a += 0.04;
      if (sp.y < -10) { sp.y = H * 0.78; sp.x = Math.random() * W; }
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 236, 148, ' + (0.2 + 0.42 * Math.abs(Math.sin(sp.a))).toFixed(2) + ')';
      ctx.fill();
    }

    // 5. Sand dust clouds
    for (var d = dust.length - 1; d >= 0; d--) {
      var du = dust[d];
      du.x += du.vx; du.y += du.vy; du.r += 0.65; du.alpha -= 0.022;
      if (du.alpha <= 0) { dust.splice(d, 1); continue; }
      ctx.beginPath();
      ctx.arc(du.x, du.y, du.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(246, 218, 160, ' + du.alpha.toFixed(2) + ')';
      ctx.fill();
    }

    // 6. Magic finger drag trails & rocket flames
    for (var tr = trails.length - 1; tr >= 0; tr--) {
      var tp = trails[tr];
      tp.x += tp.vx; tp.y += tp.vy; tp.r *= 0.95; tp.alpha -= 0.032;
      if (tp.alpha <= 0 || tp.r < 0.8) { trails.splice(tr, 1); continue; }
      ctx.save();
      ctx.globalAlpha = tp.alpha;
      ctx.fillStyle = tp.color;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, tp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Expanding shockwave rings
    for (var rg = rings.length - 1; rg >= 0; rg--) {
      var rObj = rings[rg];
      rObj.r += 7;
      rObj.alpha -= 0.035;
      if (rObj.alpha <= 0) { rings.splice(rg, 1); continue; }
      ctx.save();
      ctx.globalAlpha = rObj.alpha;
      ctx.strokeStyle = rObj.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(rObj.x, rObj.y, rObj.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Fireworks rockets
    for (var rk = rockets.length - 1; rk >= 0; rk--) {
      var roc = rockets[rk];
      if (roc.delay > 0) { roc.delay--; continue; }
      roc.y += roc.vy;
      trails.push({ x: roc.x, y: roc.y, vx: (Math.random() - 0.5) * 1.2, vy: 1.5, r: 5, alpha: 0.9, color: roc.color });
      if (roc.y <= roc.targetY) {
        burst(42, roc.x, roc.y);
        rockets.splice(rk, 1);
      }
    }

    // 9. Confetti & radial stars
    for (var k = confetti.length - 1; k >= 0; k--) {
      var p = confetti[k];
      p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.rot += p.vr; p.life -= 0.012;
      if (p.y > H + 30 || p.life <= 0) { confetti.splice(k, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.65);
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }

  root.Motion2D = {
    init: init,
    setAct: setAct,
    puffDust: puffDust,
    shockwave: shockwave,
    burst: burst,
    launchFireworks: launchFireworks,
    triggerChariotRoll: triggerChariotRoll,
    triggerRocketBlast: triggerRocketBlast,
    setPointerTrail: setPointerTrail,
    screenShake: screenShake
  };
})(window);
