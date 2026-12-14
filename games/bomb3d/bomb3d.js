/* Bomb or Bonus 3D — English Adventure Academy (TV Game-Show Studio Edition)
   Plays on a sunlit TV Game-Show pavilion stage at the Funfair in Adventure Park (games/world).
   Answer right, pick a mystery chest (1..N), choose Keep It or Gift It, then sizzle & reveal:
   +20 Gold Coins, +30 Mega Treasure, x2 Double Bonus, Bomb Shield, Steal +15, or Silly Confetti Bomb (-10, min 0).
   Options: ?mode=keepgive|instant  ?teams=2..4  ?boxes=8|12|16  ?set=<id>  ?noworld  ?demo=1  ?capture=1  ?howto=1 */
(function () {
  'use strict';
  var K = window.K3, T3 = window.THREE;
  var rnd = K.rnd, clamp = K.clamp, V = function (x, y, z) { return new T3.Vector3(x, y, z); };
  var IN_WORLD = !!K.World && !K.Q.has('noworld');
  K.init({ fov: 36, fogNear: 85, fogFar: 250 });
  var scene = K.scene;

  function syncBombViewport() {
    var cv = K.renderer && K.renderer.domElement;
    if (!cv || !K.camera) return;
    var r = cv.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      K.camera.aspect = r.width / r.height;
      K.camera.updateProjectionMatrix();
    }
  }
  function onBombFsChange() {
    syncBombViewport();
    setTimeout(syncBombViewport, 120);
    setTimeout(syncBombViewport, 350);
  }
  document.addEventListener('fullscreenchange', onBombFsChange);
  document.addEventListener('webkitfullscreenchange', onBombFsChange);

  /* ---------------- studio game-show SFX layer (100% real .mp3 via K.sfx) ---------------- */
  function playSfx(name, vol) {
    if (K.CAPTURE || K.muted || !K.sfx) return;
    K.sfx(name, vol != null ? vol : 0.9);
  }

  /* ---------------- game configuration ---------------- */
  var nTeams = clamp(+K.Q.get('teams') || 4, 2, 4);
  var rawBoxes = +K.Q.get('boxes') || 12;
  var totalBoxes = rawBoxes <= 8 ? 8 : (rawBoxes >= 16 ? 16 : 12);
  var qMode = (K.Q.get('mode') || '').toLowerCase();
  var keepGiftMode = (qMode === 'instant' || qMode === 'classic') ? false : true;

  var ALL_TEAMS = K.TEAMS.map(function (t) {
    return Object.assign({ score: 0, boxesOpened: 0, bombsHit: 0, shield: false }, t);
  });
  var TEAMS = ALL_TEAMS.slice(0, nTeams);
  var QS = K.questions('g3-u5-vocab');

  /* ---------------- 6 rich kid-friendly TV Game-Show box outcomes ---------------- */
  var KINDS = {
    bonus:  { icon: '💰', short: '+20',  title: '💰 +20 GOLD COINS!',      sub: 'Shiny treasure coins!',              say: 'Gold coins! Plus twenty points!',        color: '#ffb320', cls: 'is-bonus',  pts: 20 },
    mega:   { icon: '👑', short: '+30',  title: '👑 +30 MEGA TREASURE!',   sub: 'Jackpot! Huge golden coin shower!',  say: 'Mega treasure! Plus thirty points! Wow!', color: '#ff9500', cls: 'is-mega',   pts: 30 },
    double: { icon: '⭐', short: '×2',   title: '⭐ ×2 DOUBLE BONUS!',     sub: 'Super score boost!',                 say: 'Double bonus! Super star boost!',        color: '#38bdf8', cls: 'is-double', pts: 0  },
    shield: { icon: '🛡️', short: '🛡️',  title: '🛡️ BOMB SHIELD!',         sub: 'Blocks the next Silly Bomb!',        say: 'Bomb shield! You are safe from the next bomb!', color: '#10b981', cls: 'is-shield', pts: 0  },
    steal:  { icon: '🎁', short: '+15',  title: '🎁 STEAL +15!',           sub: 'Playful treasure borrow!',           say: 'Steal fifteen points!',                  color: '#8b5cf6', cls: 'is-steal',  pts: 0  },
    bomb:   { icon: '💥', short: '💥',   title: '💥 SILLY CONFETTI BOMB!', sub: 'Boing! Silly poof cloud!',           say: 'Boing! A silly confetti bomb!',          color: '#ff5f6d', cls: 'is-bomb',   pts: -10 }
  };

  function makeDeck(count) {
    if (count === 8) {
      return K.shuffle(['bonus', 'bonus', 'mega', 'double', 'shield', 'steal', 'bomb', 'bomb']);
    }
    if (count === 16) {
      return K.shuffle([
        'bonus', 'bonus', 'bonus', 'bonus',
        'mega', 'mega',
        'double', 'double',
        'shield', 'shield',
        'steal', 'steal',
        'bomb', 'bomb', 'bomb', 'bomb'
      ]);
    }
    return K.shuffle([
      'bonus', 'bonus', 'bonus',
      'mega', 'mega',
      'double',
      'shield', 'shield',
      'steal',
      'bomb', 'bomb', 'bomb'
    ]);
  }
  var CONTENTS = makeDeck(totalBoxes);

  /* ---------------- sunlit TV Game-Show Treasure Stage ---------------- */
  var GQC = window.GameQualityCore || null;
  K._gqcTheme = 'festival';
  K.world.sky(0x78c4ff, 0xc8eaff, 0xfff0e0, 'festival');
  K.world.lights();
  if (!GQC) K.world.clouds(14, -80, 80);
  if (!IN_WORLD) K.world.ground(0x6eb84c);

  // Warm golden studio key & stage fill lights (bright daytime TV pavilion!)
  var studioKeyLight = new T3.DirectionalLight(0xfff1cc, 0.72);
  studioKeyLight.position.set(8, 16, 12);
  scene.add(studioKeyLight);

  var stageGlowLight = new T3.PointLight(0xffdd77, 0.85, 24, 1.4);
  stageGlowLight.position.set(0, 6.2, -1.6);
  scene.add(stageGlowLight);

  var STAGE_Z = -2.6, STAGE_R = 7.6, STAGE_H = 0.45;
  var podiumGroup = new T3.Group();
  scene.add(podiumGroup);
  var boxesGroup = new T3.Group();
  scene.add(boxesGroup);
  var stepsGroup = new T3.Group();
  scene.add(stepsGroup);

  var trophyModel = null, coinPileProto = null, bombProto = null, giftProtos = {};
  var stageSignGroup = null;
  var marqueeBulbs = [];
  var stripeMat = null, stageTopMat = null;

  (function buildStage() {
    var stripes = K.canvasTex(512, 64, function (c, w, h) {
      for (var i = 0; i < 16; i++) {
        c.fillStyle = i % 2 ? '#fffdf7' : '#ff5fa2';
        c.fillRect(i * w / 16, 0, w / 16 + 1, h);
      }
    });
    stripes.wrapS = T3.RepeatWrapping;
    stripes.repeat.set(3, 1);
    stageTopMat = new T3.MeshStandardMaterial({ color: 0xfff5db, roughness: 0.48, metalness: 0.04 });
    stripeMat = new T3.MeshLambertMaterial({ map: stripes });

    var base = new T3.Mesh(new T3.CylinderGeometry(STAGE_R, STAGE_R + 0.22, STAGE_H, 64, 1, false), [stripeMat, stageTopMat, stageTopMat]);
    base.position.set(0, STAGE_H / 2, STAGE_Z);
    base.receiveShadow = true;
    base.castShadow = true;
    scene.add(base);

    // Gleaming gold trim ring + inset stage carpet ring
    var stageRim = new T3.Mesh(
      new T3.TorusGeometry(STAGE_R + 0.05, 0.10, 14, 64),
      new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.24, metalness: 0.32 })
    );
    stageRim.rotation.x = Math.PI / 2;
    stageRim.position.set(0, STAGE_H, STAGE_Z);
    scene.add(stageRim);

    var innerRing = new T3.Mesh(
      new T3.RingGeometry(STAGE_R - 0.55, STAGE_R - 0.32, 64),
      new T3.MeshBasicMaterial({ color: 0xffb320, side: T3.DoubleSide, transparent: true, opacity: 0.65 })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(0, STAGE_H + 0.012, STAGE_Z);
    scene.add(innerRing);

    // Overhead TV Game-Show Sign Arch + Animated Chasing Marquee Light Bulbs
    stageSignGroup = new T3.Group();
    scene.add(stageSignGroup);

    var postMat = new T3.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.28, metalness: 0.08 });
    var goldMat = new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.22, metalness: 0.35 });
    [-5.65, 5.65].forEach(function (x) {
      var p = new T3.Mesh(new T3.CylinderGeometry(0.18, 0.22, 6.2, 16), postMat);
      p.position.set(x, 3.1, STAGE_Z - 4.55);
      p.castShadow = true;
      stageSignGroup.add(p);

      var collar = new T3.Mesh(new T3.CylinderGeometry(0.32, 0.36, 0.28, 16), goldMat);
      collar.position.set(x, 0.62, STAGE_Z - 4.55);
      stageSignGroup.add(collar);

      var ball = new T3.Mesh(new T3.SphereGeometry(0.38, 20, 14), goldMat);
      ball.position.set(x, 6.35, STAGE_Z - 4.55);
      stageSignGroup.add(ball);
    });

    // Backing gold marquee frame
    var signFrame = new T3.Mesh(
      new T3.BoxGeometry(10.85, 2.48, 0.24),
      new T3.MeshStandardMaterial({ color: 0xffb320, roughness: 0.26, metalness: 0.28 })
    );
    signFrame.position.set(0, 5.15, STAGE_Z - 4.62);
    signFrame.castShadow = true;
    stageSignGroup.add(signFrame);

    var signTex = K.canvasTex(1024, 224, function (c, w, h) {
      K.roundRect(c, 8, 8, w - 16, h - 16, 56);
      var bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#fffdf7');
      bg.addColorStop(1, '#fff3d2');
      c.fillStyle = bg;
      c.fill();
      c.lineWidth = 14;
      c.strokeStyle = '#ff5fa2';
      c.stroke();
      c.font = '900 112px Nunito, Trebuchet MS, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 20;
      c.strokeStyle = '#2b1d40';
      c.strokeText('BOMB OR BONUS', w / 2, h / 2 + 6);
      var g = c.createLinearGradient(0, 36, 0, 184);
      g.addColorStop(0, '#ffe45e');
      g.addColorStop(0.55, '#ffb320');
      g.addColorStop(1, '#ff7a2f');
      c.fillStyle = g;
      c.fillText('BOMB OR BONUS', w / 2, h / 2 + 6);
    });
    var sm = new T3.Mesh(new T3.PlaneGeometry(10.2, 2.18), new T3.MeshBasicMaterial({ map: signTex, transparent: true }));
    sm.position.set(0, 5.15, STAGE_Z - 4.46);
    stageSignGroup.add(sm);

    // 28 Animated Chasing Marquee Light Bulbs around the sign perimeter
    var bulbGeo = new T3.SphereGeometry(0.135, 10, 8);
    var bulbPts = [];
    var bx, by;
    for (bx = -5.1; bx <= 5.101; bx += 1.02) bulbPts.push([bx, 6.26]); // 11 top
    bulbPts.push([5.28, 5.70], [5.28, 5.15], [5.28, 4.60]);           // 3 right
    for (bx = 5.1; bx >= -5.101; bx -= 1.02) bulbPts.push([bx, 4.04]); // 11 bottom
    bulbPts.push([-5.28, 4.60], [-5.28, 5.15], [-5.28, 5.70]);        // 3 left
    bulbPts.forEach(function (pt, idx) {
      var bMat = new T3.MeshBasicMaterial({ color: 0xfff6c2 });
      var bulb = new T3.Mesh(bulbGeo, bMat);
      bulb.position.set(pt[0], pt[1], STAGE_Z - 4.44);
      stageSignGroup.add(bulb);
      marqueeBulbs.push({ mesh: bulb, mat: bMat, idx: idx });
    });

    // Colorful sunlit festival bunting from arch posts to front wings
    var flagCols = [0xff5fa2, 0x4f9dff, 0xffb320, 0x2fc58a];
    [-1, 1].forEach(function (s) {
      var a = V(s * 5.65, 5.85, STAGE_Z - 4.55), b = V(s * 7.8, 3.4, STAGE_Z + 5.5);
      for (var i = 0; i <= 12; i++) {
        var u = i / 12, p = a.clone().lerp(b, u);
        p.y -= Math.sin(u * Math.PI) * 0.85;
        var f = new T3.Mesh(new T3.ConeGeometry(0.22, 0.5, 3), K.mat(flagCols[i % 4]));
        f.rotation.x = Math.PI;
        f.position.copy(p).add(V(0, -0.25, 0));
        stageSignGroup.add(f);
      }
    });
  })();

  /* ---------------- Floating Sunlit Sparkle Dust Particles ---------------- */
  var sparkleDust = (function () {
    var count = 72;
    var positions = new Float32Array(count * 3);
    var speeds = new Float32Array(count);
    var phases = new Float32Array(count);
    for (var i = 0; i < count; i++) {
      var ang = rnd(0, Math.PI * 2);
      var rad = rnd(1.5, 8.8);
      positions[i * 3]     = Math.cos(ang) * rad;
      positions[i * 3 + 1] = rnd(0.8, 7.0);
      positions[i * 3 + 2] = STAGE_Z + Math.sin(ang) * rad * 0.85;
      speeds[i] = rnd(0.28, 0.65);
      phases[i] = rnd(0, Math.PI * 2);
    }
    var geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.BufferAttribute(positions, 3));
    var tex = K.canvasTex(64, 64, function (c, w, h) {
      var g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,252,220,1)');
      g.addColorStop(0.45, 'rgba(255,216,74,0.85)');
      g.addColorStop(1, 'rgba(255,216,74,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    var mat = new T3.PointsMaterial({
      map: tex,
      size: 0.34,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: T3.AdditiveBlending
    });
    var pts = new T3.Points(geo, mat);
    scene.add(pts);
    return { geo: geo, positions: positions, speeds: speeds, phases: phases, count: count };
  })();

  /* ---------------- Dramatic Translucent Golden Spotlight Cone ---------------- */
  var spotlight = (function () {
    var origin = V(0, 10.6, STAGE_Z + 1.4);
    var group = new T3.Group();
    group.position.copy(origin);
    scene.add(group);

    // Outer soft golden volumetric cone (apex at 0,0,0 pointing along +Z so lookAt aims it!)
    var outerGeo = new T3.ConeGeometry(1.75, 1, 32, 1, true);
    outerGeo.translate(0, -0.5, 0);
    outerGeo.rotateX(-Math.PI / 2);
    var outerMat = new T3.MeshBasicMaterial({
      color: 0xffe070,
      transparent: true,
      opacity: 0.085,
      blending: T3.AdditiveBlending,
      depthWrite: false,
      side: T3.FrontSide
    });
    var outerCone = new T3.Mesh(outerGeo, outerMat);
    group.add(outerCone);

    // Inner bright warm core cone
    var innerGeo = new T3.ConeGeometry(0.95, 1, 24, 1, true);
    innerGeo.translate(0, -0.5, 0);
    innerGeo.rotateX(-Math.PI / 2);
    var innerMat = new T3.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.055,
      blending: T3.AdditiveBlending,
      depthWrite: false,
      side: T3.FrontSide
    });
    var innerCone = new T3.Mesh(innerGeo, innerMat);
    group.add(innerCone);

    // Soft golden spotlight pool on the target pedestal
    var poolMat = new T3.MeshBasicMaterial({
      color: 0xffe46b,
      transparent: true,
      opacity: 0.22,
      blending: T3.AdditiveBlending,
      depthWrite: false,
      side: T3.FrontSide
    });
    var pool = new T3.Mesh(new T3.CircleGeometry(1.22, 32), poolMat);
    pool.rotation.x = -Math.PI / 2;
    scene.add(pool);

    var curTarget = V(0, STAGE_H + 0.5, STAGE_Z);
    var wantTarget = V(0, STAGE_H + 0.5, STAGE_Z);
    var lockedBox = null;
    var activeIntensity = 0.0;
    var wantIntensity = 0.0;

    function aimAt(box, strong) {
      lockedBox = box || null;
      if (box) {
        wantTarget.copy(box.holder.position).add(V(0, 0.25, 0));
        wantIntensity = strong ? 1.15 : 0.88;
      } else {
        wantIntensity = 0.0;
      }
    }

    function update(dt, t) {
      if (phase === 'end') {
        group.visible = false;
        pool.visible = false;
        return;
      }
      if (!lockedBox && (phase === 'title' || phase === 'pick')) {
        // Gentle sweeping showcase beam when no specific box is hovered
        wantTarget.set(Math.sin(t * 0.75) * 3.2, STAGE_H + 0.45, STAGE_Z + Math.cos(t * 0.5) * 1.1);
        wantIntensity = phase === 'pick' ? 0.65 : 0.48;
      }
      var lerpK = Math.min(1, dt * 10);
      curTarget.lerp(wantTarget, lerpK);
      activeIntensity += (wantIntensity - activeIntensity) * Math.min(1, dt * 8);

      var vis = activeIntensity > 0.03;
      group.visible = vis;
      pool.visible = vis;
      if (!vis) return;

      var dist = origin.distanceTo(curTarget);
      group.lookAt(curTarget);
      outerCone.scale.set(1, 1, dist + 0.5);
      innerCone.scale.set(1, 1, dist + 0.5);

      var pulse = 0.92 + 0.08 * Math.sin(t * 7);
      outerMat.opacity = 0.085 * activeIntensity * pulse;
      innerMat.opacity = 0.055 * activeIntensity * pulse;

      pool.position.set(curTarget.x, curTarget.y + 0.04, curTarget.z);
      var ps = 0.95 + 0.08 * Math.sin(t * 6);
      pool.scale.set(ps, ps, 1);
      poolMat.opacity = 0.22 * activeIntensity * pulse;
    }

    return { aimAt: aimAt, update: update };
  })();

  /* ---------------- 3D Physics FX: Flying Lids, Cartoon Poof Cloud, Bonus Coins & Power Cards ---------------- */
  var flyingObjs = [];
  K.onFrame(function (dt, t) {
    // Animate marquee chasing bulbs
    for (var m = 0; m < marqueeBulbs.length; m++) {
      var mb = marqueeBulbs[m];
      var wave = 0.5 + 0.5 * Math.sin(t * 7.2 - mb.idx * 0.58);
      if (wave > 0.55) {
        mb.mat.color.setHex(0xfffbe0);
        mb.mesh.scale.setScalar(1.0 + (wave - 0.55) * 0.45);
      } else {
        mb.mat.color.setHex(0xffb830);
        mb.mesh.scale.setScalar(0.86);
      }
    }

    // Animate sunlit sparkle dust
    var pArr = sparkleDust.positions;
    for (var s = 0; s < sparkleDust.count; s++) {
      pArr[s * 3 + 1] += sparkleDust.speeds[s] * dt;
      pArr[s * 3] += Math.sin(t * 1.1 + sparkleDust.phases[s]) * 0.14 * dt;
      if (pArr[s * 3 + 1] > 7.4) pArr[s * 3 + 1] = 0.7;
    }
    sparkleDust.geo.attributes.position.needsUpdate = true;

    // Update spotlight cone
    spotlight.update(dt, t);

    // Update flying physics objects
    for (var i = flyingObjs.length - 1; i >= 0; i--) {
      var fo = flyingObjs[i];
      fo.life += dt;
      if (fo.update) fo.update(dt, fo.life / fo.maxLife);
      if (fo.life >= fo.maxLife) {
        scene.remove(fo.mesh);
        flyingObjs.splice(i, 1);
      }
    }
  });

  function spawnFlyingLid(pos, colHex) {
    var g = new T3.Group();
    var lid = new T3.Mesh(
      new T3.BoxGeometry(0.98, 0.20, 0.98),
      new T3.MeshStandardMaterial({ color: colHex || 0xff5fa2, roughness: 0.28 })
    );
    var bow = new T3.Mesh(
      new T3.TorusKnotGeometry(0.19, 0.055, 28, 8),
      new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.22, metalness: 0.3 })
    );
    bow.position.y = 0.16;
    g.add(lid);
    g.add(bow);
    g.position.copy(pos);
    scene.add(g);

    var vx = rnd(-1.5, 1.5), vy = rnd(5.6, 7.2), vz = rnd(0.8, 2.3);
    var rx = rnd(5, 9), ry = rnd(4, 8), rz = rnd(-7, 7);
    flyingObjs.push({
      mesh: g,
      life: 0,
      maxLife: 1.05,
      update: function (dt) {
        vy -= 14.5 * dt;
        g.position.x += vx * dt;
        g.position.y += vy * dt;
        g.position.z += vz * dt;
        g.rotation.x += rx * dt;
        g.rotation.y += ry * dt;
        g.rotation.z += rz * dt;
      }
    });
  }

  // Zero-shame comic cartoon poof cloud on silly bomb
  var poofSphereGeo = new T3.SphereGeometry(0.42, 14, 12);
  function spawnPoofCloud(center) {
    var g = new T3.Group();
    g.position.copy(center);
    scene.add(g);
    var puffs = [];
    var cols = [0xfff8ec, 0xffe066, 0xff8743, 0xff5fa2, 0x9b7bff];
    for (var i = 0; i < 16; i++) {
      var mat = new T3.MeshStandardMaterial({
        color: cols[i % cols.length],
        roughness: 0.55,
        transparent: true,
        opacity: 0.95
      });
      var m = new T3.Mesh(poofSphereGeo, mat);
      var ang = (i / 16) * Math.PI * 2 + rnd(-0.2, 0.2);
      var rad = rnd(0.32, 1.25);
      puffs.push({
        mesh: m,
        mat: mat,
        dir: V(Math.cos(ang) * rad, rnd(-0.15, 1.05), Math.sin(ang) * rad),
        s0: rnd(0.65, 1.28)
      });
      g.add(m);
    }
    flyingObjs.push({
      mesh: g,
      life: 0,
      maxLife: 1.2,
      update: function (dt, u) {
        var e = 1 - Math.pow(1 - Math.min(1, u), 3);
        puffs.forEach(function (p) {
          p.mesh.position.copy(p.dir).multiplyScalar(0.25 + e * 1.55);
          p.mesh.scale.setScalar(p.s0 * (1 + Math.sin(u * Math.PI) * 0.85));
          p.mat.opacity = Math.max(0, 1 - u * u);
        });
      }
    });
  }

  var coinGeo = new T3.CylinderGeometry(0.20, 0.20, 0.06, 18);
  var coinMat = new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.20, metalness: 0.48 });
  function spawnBonusCoins(fromPos, toPos, count) {
    for (var i = 0; i < (count || 16); i++) {
      var m = new T3.Mesh(coinGeo, coinMat);
      m.rotation.x = Math.PI / 2;
      m.position.copy(fromPos);
      scene.add(m);
      var delay = i * 0.032;
      var arcH = rnd(1.9, 3.4);
      var spreadX = rnd(-0.55, 0.55);
      (function (mesh, d, ah, sx) {
        flyingObjs.push({
          mesh: mesh,
          life: -d,
          maxLife: 0.85,
          update: function (dt) {
            if (this.life < 0) { mesh.visible = false; return; }
            mesh.visible = true;
            var u = clamp(this.life / this.maxLife, 0, 1);
            mesh.position.lerpVectors(fromPos, toPos, u);
            mesh.position.x += Math.sin(u * Math.PI) * sx;
            mesh.position.y += Math.sin(u * Math.PI) * ah;
            mesh.rotation.y += 11 * dt;
            mesh.rotation.z += 7 * dt;
          }
        });
      })(m, delay, arcH, spreadX);
    }
  }

  function spawnFlyingCard(kind, fromPos, toPos) {
    var k = KINDS[kind];
    var tex = K.canvasTex(256, 340, function (c, w, h) {
      K.roundRect(c, 10, 10, w - 20, h - 20, 36);
      c.fillStyle = '#fffdf7';
      c.fill();
      c.lineWidth = 14;
      c.strokeStyle = k.color;
      c.stroke();
      c.font = '900 105px Nunito, Trebuchet MS, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(k.icon, w / 2, h * 0.40);
      c.font = '900 42px Nunito, Trebuchet MS, sans-serif';
      c.fillStyle = '#2b1d40';
      c.fillText(k.short, w / 2, h * 0.76);
    });
    var card = new T3.Mesh(
      new T3.BoxGeometry(1.12, 1.48, 0.08),
      new T3.MeshBasicMaterial({ map: tex })
    );
    card.position.copy(fromPos);
    scene.add(card);

    flyingObjs.push({
      mesh: card,
      life: 0,
      maxLife: 1.15,
      update: function (dt, u) {
        var e = K.ease(clamp(u, 0, 1));
        card.position.lerpVectors(fromPos, toPos, e);
        card.position.y += Math.sin(e * Math.PI) * 2.4;
        card.rotation.y = (1 - e) * Math.PI * 2;
        card.scale.setScalar(1 + Math.sin(e * Math.PI) * 0.35);
        if (Math.random() < 0.45) {
          K.fx.burst(card.position.clone(), 2, { color: [new T3.Color(k.color).getHex(), 0xffd84a], speed: 1.8, size: 0.1, life: 0.3 });
        }
      }
    });
  }

  /* ---------------- 3D Active Turn Ring & Arrow ---------------- */
  var turnMarker = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(
      new T3.TorusGeometry(0.88, 0.075, 12, 32),
      new T3.MeshBasicMaterial({ color: 0xff5fa2 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.12;
    g.add(ring);

    var cone = new T3.Mesh(
      new T3.ConeGeometry(0.25, 0.46, 16),
      new T3.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffa000, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    cone.rotation.x = Math.PI;
    cone.position.y = 2.45;
    g.add(cone);

    g.visible = false;
    scene.add(g);
    K.onFrame(function (dt, t) {
      if (!g.visible) return;
      ring.scale.setScalar(1 + Math.sin(t * 6) * 0.08);
      cone.visible = !/question|pick|open|keepgive/.test(phase);
      cone.position.y = 2.4 + Math.sin(t * 5.5) * 0.18;
      cone.rotation.y = t * 2.8;
    });
    return {
      set: function (ti) {
        if (ti < 0 || ti >= nTeams || !chars[ti]) { g.visible = false; return; }
        g.visible = true;
        ring.material.color.setHex(TEAMS[ti].hex);
        g.position.copy(chars[ti].holder.position);
      }
    };
  })();

  /* ---------------- Dynamic 8 / 12 / 16 Mystery Prize Chests ---------------- */
  var boxes = [], pickMode = false;
  var ROW_COLS = [0xff5fa2, 0x4f9dff, 0xffb320, 0x2fc58a];
  var RIBBON_COLS = [0xffd84a, 0xfffdf7, 0xff5fa2, 0xffe066];

  function computeSlots(count) {
    var slots = [];
    var rows;
    if (count === 8) {
      rows = [
        [STAGE_Z - 1.35, STAGE_H + 0.45],
        [STAGE_Z + 0.75, STAGE_H]
      ];
    } else if (count === 16) {
      rows = [
        [STAGE_Z - 2.65, STAGE_H + 1.35],
        [STAGE_Z - 1.15, STAGE_H + 0.90],
        [STAGE_Z + 0.35, STAGE_H + 0.45],
        [STAGE_Z + 1.85, STAGE_H]
      ];
    } else {
      rows = [
        [STAGE_Z - 2.0, STAGE_H + 0.90],
        [STAGE_Z - 0.3, STAGE_H + 0.45],
        [STAGE_Z + 1.4, STAGE_H]
      ];
    }
    var xs = [-3.45, -1.15, 1.15, 3.45];
    rows.forEach(function (row) {
      xs.forEach(function (x) { slots.push({ x: x, y: row[1], z: row[0] }); });
    });
    return slots;
  }

  function rebuildStageSteps(count) {
    while (stepsGroup.children.length) stepsGroup.remove(stepsGroup.children[0]);
    var stepDefs;
    if (count === 8) {
      stepDefs = [[STAGE_H + 0.225, STAGE_Z - 1.35, 2.0]];
    } else if (count === 16) {
      stepDefs = [
        [STAGE_H + 0.225, STAGE_Z - 1.15, 4.6],
        [STAGE_H + 0.675, STAGE_Z - 1.90, 3.1],
        [STAGE_H + 1.125, STAGE_Z - 2.65, 1.6]
      ];
    } else {
      stepDefs = [
        [STAGE_H + 0.225, STAGE_Z - 1.15, 3.4],
        [STAGE_H + 0.675, STAGE_Z - 2.00, 1.7]
      ];
    }
    stepDefs.forEach(function (s) {
      var st = new T3.Mesh(new T3.BoxGeometry(10.2, 0.45, s[2]), [stripeMat, stripeMat, stageTopMat, stageTopMat, stripeMat, stripeMat]);
      st.position.set(0, s[0], s[1]);
      st.receiveShadow = true;
      st.castShadow = true;
      stepsGroup.add(st);
    });
  }

  // Oversized 4m-smartboard-readable high-contrast 1..N medallion
  function numberBadgeSprite(num, colHex) {
    var hexStr = '#' + new T3.Color(colHex).getHexString();
    var tex = K.canvasTex(192, 192, function (c, w, h) {
      // Deep ink outer rim for crisp 4m classroom contrast
      c.beginPath();
      c.arc(w / 2, h / 2, 86, 0, Math.PI * 2);
      c.fillStyle = '#2b1d40';
      c.fill();
      // Vibrant colored ring
      c.beginPath();
      c.arc(w / 2, h / 2, 76, 0, Math.PI * 2);
      c.fillStyle = hexStr;
      c.fill();
      // Sunlit ivory face
      c.beginPath();
      c.arc(w / 2, h / 2, 62, 0, Math.PI * 2);
      c.fillStyle = '#fffdf7';
      c.fill();
      // Bold high-contrast numeral
      c.font = '900 84px Nunito, Trebuchet MS, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#2b1d40';
      c.fillText(String(num), w / 2, h / 2 + 4);
    });
    var s = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, alphaTest: 0.02 }));
    s.scale.set(0.84, 0.84, 1);
    return s;
  }

  function iconTag(kind) {
    var k = KINDS[kind];
    var tex = K.canvasTex(256, 128, function (c, w, h) {
      K.roundRect(c, 6, 10, w - 12, h - 20, 40);
      c.fillStyle = 'rgba(255,253,247,0.96)';
      c.fill();
      c.lineWidth = 10;
      c.strokeStyle = k.color;
      c.stroke();
      c.font = '900 54px Nunito, Trebuchet MS, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#2b1d40';
      c.fillText(k.icon + ' ' + (kind === 'bomb' ? 'BOOM' : k.short), w / 2, h / 2 + 4);
    });
    var s = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, opacity: 0.96, depthWrite: false, alphaTest: 0.02 }));
    s.scale.set(1.22, 0.61, 1);
    return s;
  }

  function fallbackGift(i) {
    var g = new T3.Group();
    var col = ROW_COLS[i % 4];
    var ribCol = RIBBON_COLS[(i + Math.floor(i / 4)) % 4];
    var body = new T3.Mesh(
      new T3.BoxGeometry(0.94, 0.72, 0.94),
      new T3.MeshStandardMaterial({ color: col, roughness: 0.34 })
    );
    body.position.y = 0.36;
    body.castShadow = true;
    g.add(body);

    var lid = new T3.Mesh(
      new T3.BoxGeometry(1.04, 0.22, 1.04),
      new T3.MeshStandardMaterial({ color: 0xfff5db, roughness: 0.28 })
    );
    lid.position.y = 0.82;
    lid.castShadow = true;
    g.add(lid);

    var ribMat = new T3.MeshStandardMaterial({ color: ribCol, roughness: 0.24, metalness: 0.18 });
    var r1 = new T3.Mesh(new T3.BoxGeometry(0.20, 0.98, 1.06), ribMat);
    r1.position.y = 0.48;
    g.add(r1);
    var r2 = new T3.Mesh(new T3.BoxGeometry(1.06, 0.98, 0.20), ribMat);
    r2.position.y = 0.48;
    g.add(r2);

    var bow = new T3.Mesh(
      new T3.TorusKnotGeometry(0.18, 0.05, 24, 6),
      new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.22, metalness: 0.35 })
    );
    bow.position.y = 1.02;
    g.add(bow);
    return g;
  }

  function addGoldenClasp(parent) {
    var claspMat = new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: 0.20, metalness: 0.48 });
    var plate = new T3.Mesh(new T3.BoxGeometry(0.28, 0.22, 0.09), claspMat);
    plate.position.set(0, 0.64, 0.56);
    parent.add(plate);
    var gem = new T3.Mesh(
      new T3.OctahedronGeometry(0.08, 0),
      new T3.MeshStandardMaterial({ color: 0xfff8c8, emissive: 0xffb320, emissiveIntensity: 0.55, roughness: 0.18 })
    );
    gem.position.set(0, 0.64, 0.62);
    parent.add(gem);
  }

  function makeBoxVisual(i) {
    var row = Math.floor(i / 4);
    var proto = row === 0 ? giftProtos.diamond : row === 1 ? giftProtos.gold : (i % 2 === 0 ? giftProtos.silver : giftProtos.bronze);
    if (!proto) proto = giftProtos.gift;
    var wrap = new T3.Group();
    if (proto) {
      var m = proto.clone(true);
      K.fitModel(m, 1.24);
      wrap.add(m);
    } else {
      var fb = fallbackGift(i);
      fb.scale.setScalar(1.16);
      wrap.add(fb);
    }
    addGoldenClasp(wrap);
    return wrap;
  }

  function rebuildBoxes() {
    while (boxesGroup.children.length) boxesGroup.remove(boxesGroup.children[0]);
    boxes = [];
    CONTENTS = makeDeck(totalBoxes);
    rebuildStageSteps(totalBoxes);
    var slots = computeSlots(totalBoxes);
    var boxScale = totalBoxes === 16 ? 0.88 : 1.0;

    slots.forEach(function (s, i) {
      var holder = new T3.Group();
      holder.position.set(s.x, s.y, s.z);
      holder.scale.setScalar(boxScale);
      boxesGroup.add(holder);

      var colHex = ROW_COLS[i % 4];
      var ped = new T3.Mesh(
        new T3.CylinderGeometry(0.66, 0.74, 0.15, 28),
        new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34 })
      );
      ped.position.y = 0.075;
      ped.receiveShadow = true;
      holder.add(ped);

      var pedRim = new T3.Mesh(
        new T3.TorusGeometry(0.67, 0.045, 10, 32),
        new T3.MeshStandardMaterial({ color: colHex, roughness: 0.28 })
      );
      pedRim.rotation.x = Math.PI / 2;
      pedRim.position.y = 0.145;
      holder.add(pedRim);

      var model = makeBoxVisual(i);
      var spin = new T3.Group();
      spin.position.y = 0.15;
      spin.add(model);

      var numBadge = numberBadgeSprite(i + 1, colHex);
      numBadge.position.set(0, 1.62, 0.22);
      spin.add(numBadge);
      holder.add(spin);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(holder, 0.85, { y: 0.01, opacity: 0.28 });

      // Big invisible touch volume so smartboard fingers never miss
      var hit = new T3.Mesh(
        new T3.BoxGeometry(1.9, 2.2, 1.9),
        new T3.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.95;
      holder.add(hit);

      var glow = new T3.Mesh(
        new T3.RingGeometry(0.72, 1.04, 36),
        new T3.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0, side: T3.DoubleSide, depthWrite: false })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.165;
      holder.add(glow);

      var box = {
        i: i,
        n: i + 1,
        colHex: colHex,
        kind: CONTENTS[i],
        holder: holder,
        spin: spin,
        model: model,
        numBadge: numBadge,
        hit: hit,
        glow: glow,
        open: false,
        hot: false,
        ph: rnd(0, 6),
        shake: 0
      };
      hit.userData.box = box;
      boxes.push(box);
    });
  }

  K.onFrame(function (dt, t) {
    boxes.forEach(function (b) {
      if (b.open) return;
      var hot = b.hot ? 1 : 0;
      b.spin.position.y = 0.15 + Math.abs(Math.sin(t * (hot ? 5.4 : 2.2) + b.ph)) * (0.06 + hot * 0.20);
      b.spin.rotation.y = Math.sin(t * 0.85 + b.ph) * 0.22;
      if (b.shake > 0) {
        var sh = Math.min(1.5, b.shake);
        b.spin.rotation.z = Math.sin(t * 46) * 0.17 * sh;
        b.spin.rotation.x = Math.cos(t * 38) * 0.12 * sh;
        var sq = 1 + Math.sin(t * 40) * 0.12 * sh;
        b.spin.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      } else {
        b.spin.rotation.z = 0;
        b.spin.rotation.x = 0;
        b.spin.scale.setScalar(1 + hot * 0.15);
      }
      b.glow.material.opacity = hot ? 0.95 : (pickMode ? 0.36 + 0.22 * Math.sin(t * 4.2 + b.ph) : 0);
    });
  });

  /* ---------------- team characters in front of the stage ---------------- */
  var chars = [], teamRings = [];
  function homeSpot(i) { return V((i - (nTeams - 1) / 2) * 2.7, 0, 5.4); }
  function syncCharactersForTeamCount() {
    TEAMS = ALL_TEAMS.slice(0, nTeams);
    chars.forEach(function (ch, i) {
      var vis = i < nTeams;
      ch.holder.visible = vis;
      if (teamRings[i]) teamRings[i].visible = vis;
      if (vis) {
        var sp = homeSpot(i);
        ch.holder.position.copy(sp);
        ch.holder.rotation.set(0, 0, 0);
        if (teamRings[i]) teamRings[i].position.copy(sp).setY(0.035);
      }
    });
  }
  K.onFrame(function (dt) {
    chars.forEach(function (c) { c.update(dt * (c._pace || 1)); });
  });

  /* ---------------- camera (TV game-show broadcast framing) ---------------- */
  function setFov(f) {
    if (K.camera.fov !== f) { K.camera.fov = f; K.camera.updateProjectionMatrix(); }
  }
  function shot(name, extra) {
    K.cam.follow = null;
    setFov(/question|pick|team|box/.test(name) ? 34 : 38);
    if (name === 'title') {
      K.cam.follow = function () {
        var a = K.now * 0.12;
        K.cam.tPos.set(Math.sin(a) * 3.0, 5.85, 16.0 + Math.cos(a) * 0.7);
        K.cam.tLook.set(0, 1.05, -2.2);
      };
      K.cam.k = 1.5;
    }
    if (name === 'stage') K.cam.set(V(0, 5.5, 13.8), V(0, 1.85, -2.5), 2.5);
    if (name === 'question') {
      K.cam.set(V(0, 4.5, 13.4), V(0, 1.15, -1.8), 2.6);
    }
    if (name === 'pick') {
      K.cam.set(V(0, 4.95, 10.6), V(0, 1.15, -2.4), 2.6);
    }
    if (name === 'team') {
      var p = chars[extra].holder.position;
      K.cam.set(V(p.x * 0.72, 2.0, p.z + 4.8), V(p.x, 1.05, p.z - 0.6), 3.0);
    }
    if (name === 'box') {
      var h = extra.holder.position;
      K.cam.set(V(h.x * 0.82, h.y + 2.85, h.z + 4.35), V(h.x, h.y + 0.68, h.z), 3.2);
    }
    if (name === 'boxClose') {
      var hc = extra.holder.position;
      K.cam.set(V(hc.x * 0.86, hc.y + 2.45, hc.z + 3.65), V(hc.x, hc.y + 0.72, hc.z), 3.6);
    }
    if (name === 'podium') {
      K.cam.follow = function () {
        var a = Math.sin(K.now * 0.3) * 0.48;
        K.cam.tPos.set(a * 1.8, 3.2, 11.6);
        K.cam.tLook.set(0, 1.1, 3.8);
      };
      K.cam.k = 2;
    }
  }

  /* ---------------- 3-step How to Play Modal ---------------- */
  var HOWTO_STEPS = [
    { ico: '🎤', c: '#ff5fa2', t: '1. Answer the Question', s: 'Listen and tap the right answer! Wrong answers still get a Lucky +5 Mini-Bonus!' },
    { ico: '🎁', c: '#4f9dff', t: '2. Pick & Keep or Gift!', s: 'Tap a 3D Mystery Box or number button, then choose Keep It or Gift It!' },
    { ico: '👑', c: '#ffb320', t: '3. Bonus, Shield or Poof!', s: 'Win Gold Coins, Mega Treasure, x2 Double, Bomb Shield, Steal, or watch out for the Silly Bomb!' }
  ];
  function openHowTo(onClose) {
    var existing = document.querySelector('.bm-howto-modal');
    if (existing) existing.remove();
    var modal = K.ui.add(K.el('div', 'bm-howto-modal'));
    var card = K.el('div', 'bm-howto-card');
    card.innerHTML = '<h2 class="bm-howto-title">🎁 How to Play Bomb or Bonus 3D</h2>';
    var grid = K.el('div', 'bm-steps');
    HOWTO_STEPS.forEach(function (st, idx) {
      var box = K.el('div', 'bm-step');
      box.style.setProperty('--sc', st.c);
      box.innerHTML =
        '<span class="bm-step-num">' + (idx + 1) + '</span>' +
        '<div class="bm-step-ico">' + st.ico + '</div>' +
        '<b>' + st.t + '</b>' +
        '<p>' + st.s + '</p>';
      var sayBtn = K.el('button', 'bm-step-say', '🔊 Listen');
      sayBtn.type = 'button';
      sayBtn.onclick = function () { playSfx('hello'); K.say(st.s); };
      box.appendChild(sayBtn);
      grid.appendChild(box);
    });
    card.appendChild(grid);

    var gotIt = K.el('button', 'btn green', '👍 Got it! Let\'s Play!');
    gotIt.type = 'button';
    gotIt.onclick = function () {
      try { localStorage.setItem('eaa_howto_bomb3d_v1', '1'); } catch (e) {}
      modal.remove();
      if (typeof onClose === 'function') onClose();
    };
    card.appendChild(gotIt);
    modal.appendChild(card);
    modal.addEventListener('click', function (e) { if (e.target === modal) gotIt.onclick(); });
    K.say('How to play Bomb or Bonus! Step 1: Answer the question. Step 2: Pick a mystery box and choose Keep it or Gift it. Step 3: Win gold coins, shields, or watch out for the silly confetti bomb!');
  }

  function addHelpTopButton() {
    var top = document.querySelector('.topbtns');
    if (!top || top.querySelector('.bm-help-ibtn')) return;
    var helpBtn = K.el('button', 'ibtn bm-help-ibtn', '❓');
    helpBtn.type = 'button';
    helpBtn.title = 'How to Play';
    helpBtn.onclick = function () { openHowTo(); };
    top.insertBefore(helpBtn, top.firstChild);
  }

  /* ---------------- HUD, Callout Banner & Cleanup Helpers ---------------- */
  var hud = null, active = 0, phase = 'loading', demoTurn = 0, DEMO_WRONG = [3, 8];
  var turnBannerEl = null, boxDockEl = null, keepBarEl = null, calloutEl = null;
  var currentPickFn = null;
  var runToken = 0;
  var fpsAvg = 60;
  K.onFrame(function (dt) {
    if (dt > 0.0005 && dt < 0.5) fpsAvg = fpsAvg * 0.92 + (1 / dt) * 0.08;
  });

  function openedCount() { return boxes.filter(function (b) { return b.open; }).length; }

  function clearBoxDock() {
    if (boxDockEl) { boxDockEl.remove(); boxDockEl = null; }
    currentPickFn = null;
  }
  function clearKeepBar() {
    if (keepBarEl) { keepBarEl.remove(); keepBarEl = null; }
  }
  function clearCallout() {
    if (calloutEl) { calloutEl.remove(); calloutEl = null; }
  }

  function showCallout(variantCls, titleText, subText, durationSec) {
    clearCallout();
    var el = K.ui.add(K.el('div', 'bm-callout ' + (variantCls || 'is-bonus')));
    el.innerHTML =
      '<div class="bm-callout-title">' + titleText + '</div>' +
      (subText ? '<div class="bm-callout-sub">' + subText + '</div>' : '');
    calloutEl = el;
    if (durationSec && durationSec > 0) {
      K.after(durationSec, function () {
        if (calloutEl === el) clearCallout();
      });
    }
    return el;
  }

  function refreshHud(activeIdx) {
    if (!hud) return;
    hud.refresh(activeIdx);
    // Sync .bm-shield-tag inside each team's .tpill
    TEAMS.forEach(function (t) {
      if (!t.pill) return;
      var tag = t.pill.querySelector('.bm-shield-tag');
      if (t.shield) {
        if (!tag) {
          tag = K.el('span', 'bm-shield-tag', '🛡️');
          tag.title = 'Bomb Shield Active!';
          t.pill.appendChild(tag);
        }
      } else if (tag) {
        tag.remove();
      }
    });
  }

  function updateTurnUI(ti, msg) {
    turnMarker.set(ti);
    if (!turnBannerEl) return;
    if (ti < 0 || ti >= nTeams) {
      turnBannerEl.style.display = 'none';
      return;
    }
    var t = TEAMS[ti];
    var left = Math.max(0, boxes.length - openedCount());
    turnBannerEl.style.display = 'inline-flex';
    turnBannerEl.style.setProperty('--c', t.c);
    turnBannerEl.innerHTML =
      '<span class="bm-turn-dot"></span>' +
      '<span>🎁 Team ' + K.esc(t.name) + '\'s Turn · ' + (msg || (left + ' Boxes Left!')) + '</span>';
  }

  /* ---------------- Nintendo-Style 100dvh Split Title Shell ---------------- */
  function title() {
    runToken++;
    phase = 'title';
    window.__k3phase = 'title';
    podiumGroup.visible = false;
    if (stageSignGroup) stageSignGroup.visible = true;
    clearBoxDock();
    clearKeepBar();
    clearCallout();
    spotlight.aimAt(null);
    turnMarker.set(-1);
    syncCharactersForTeamCount();
    setFocusBadges(null);
    shot('title');
    K.cam.snap();

    K.ui.clear();
    var shell = K.ui.add(K.el('div', 'bm-title-shell'));

    var topZone = K.el('div', 'bm-title-top');
    topZone.innerHTML =
      '<img class="logo" src="art/logo.png" alt="Bomb or Bonus 3D" onerror="this.remove()">' +
      '<div class="say" style="--c:#ff5fa2">🎁 Pick a Mystery Box · 💎 Keep or Gift · 💰 Bonus or Silly Bomb!</div>';
    shell.appendChild(topZone);

    var dock = K.el('div', 'bm-title-dock');
    var controls = K.el('div', 'bm-title-controls');

    var setup = K.el('div', 'bm-setup');

    // Mode: Keep/Gift | Instant
    var modeGrp = K.el('div', 'bm-setup-grp', '<span>🎀 Mode:</span>');
    var modeBtns = [];
    [[true, '💎 Keep / Gift'], [false, '⚡ Instant']].forEach(function (pair) {
      var b = K.el('button', 'bm-pill' + (keepGiftMode === pair[0] ? ' on' : ''), pair[1]);
      b.type = 'button';
      b.onclick = function () {
        playSfx('hello');
        keepGiftMode = pair[0];
        modeBtns.forEach(function (x, idx) { x.classList.toggle('on', (idx === 0) === keepGiftMode); });
      };
      modeBtns.push(b);
      modeGrp.appendChild(b);
    });

    // Teams: 2 3 4
    var teamGrp = K.el('div', 'bm-setup-grp', '<span>👥 Teams:</span>');
    var teamBtns = [];
    [2, 3, 4].forEach(function (cnt) {
      var b = K.el('button', 'bm-pill' + (cnt === nTeams ? ' on' : ''), String(cnt));
      b.type = 'button';
      b.dataset.val = String(cnt);
      b.onclick = function () {
        playSfx('hello');
        nTeams = cnt;
        syncCharactersForTeamCount();
        teamBtns.forEach(function (el) { el.classList.toggle('on', +el.dataset.val === nTeams); });
        renderClsSlot();
      };
      teamBtns.push(b);
      teamGrp.appendChild(b);
    });

    // Boxes: 8 12 16
    var boxGrp = K.el('div', 'bm-setup-grp', '<span>🎁 Boxes:</span>');
    var boxBtns = [];
    [8, 12, 16].forEach(function (bc) {
      var b = K.el('button', 'bm-pill' + (bc === totalBoxes ? ' on' : ''), String(bc));
      b.type = 'button';
      b.dataset.val = String(bc);
      b.onclick = function () {
        playSfx('hello');
        totalBoxes = bc;
        rebuildBoxes();
        boxBtns.forEach(function (el) { el.classList.toggle('on', +el.dataset.val === totalBoxes); });
      };
      boxBtns.push(b);
      boxGrp.appendChild(b);
    });

    setup.appendChild(modeGrp);
    setup.appendChild(teamGrp);
    setup.appendChild(boxGrp);
    controls.appendChild(setup);

    // K.cls.setupRow automatically mounts K.ui.setPicker, .k3-gm-optbar, and .clsbox inside clsSlot
    var clsSlot = K.el('div', 'bm-title-cls');
    function renderClsSlot() {
      clsSlot.innerHTML = '';
      K.cls.setupRow(clsSlot, nTeams);
      if (K.ui && typeof K.ui.gmOptions === 'function' && !clsSlot.querySelector('.k3-gm-optbar')) {
        K.ui.gmOptions(clsSlot);
      }
    }
    renderClsSlot();
    controls.appendChild(clsSlot);
    dock.appendChild(controls);

    var cta = K.el('div', 'bm-title-cta');
    var howBtn = K.el('button', 'btn soft', '❓ How to Play');
    howBtn.type = 'button';
    howBtn.onclick = function () { K.audio(); K.loadSounds(['hello']); openHowTo(); };
    var go = K.el('button', 'btn green', '▶ Start Game Show!');
    go.type = 'button';
    go.onclick = function () {
      K.audio();
      K.loadSounds(['hello', 'correct', 'wrong', 'pop', 'boom', 'fuse', 'win', 'whoosh', 'crowd', 'music']);
      K.loop('music', 0.20);
      K.loop('crowd', 0.12);
      K.cls.assign(TEAMS);
      start();
    };
    cta.appendChild(howBtn);
    cta.appendChild(go);
    dock.appendChild(cta);

    shell.appendChild(dock);
    K.ui.topButtons();
    addHelpTopButton();

    chars.slice(0, nTeams).forEach(function (c, i) {
      K.after(0.35 + i * 0.4, function () {
        if (phase === 'title') {
          c.setState('hello');
          K.after(1.3, function () { if (phase === 'title') c.setState('idle'); });
        }
      });
    });

    var seenHowTo = false;
    try { seenHowTo = localStorage.getItem('eaa_howto_bomb3d_v1') === '1'; } catch (e) {}
    if (K.Q.has('howto') || (!seenHowTo && !K.DEMO && !K.CAPTURE)) {
      K.after(0.35, function () { if (phase === 'title') openHowTo(); });
    }
    if (K.DEMO) K.after(2.0, function () { if (phase === 'title') go.onclick(); });
  }

  /* ---------------- Game Flow ---------------- */
  function start() {
    var tok = ++runToken;
    ALL_TEAMS.forEach(function (t) { t.score = 0; t.boxesOpened = 0; t.bombsHit = 0; t.shield = false; });
    syncCharactersForTeamCount();
    rebuildBoxes();
    if (stageSignGroup) stageSignGroup.visible = true;
    podiumGroup.visible = false;

    K.ui.clear();
    K.ui.topButtons();
    addHelpTopButton();
    hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' ⭐'; });
    refreshHud(-1);
    turnBannerEl = K.ui.add(K.el('div', 'bm-turn-banner'));
    turnBannerEl.style.display = 'none';

    phase = 'intro';
    window.__k3phase = 'intro';
    playSfx('whoosh');
    shot('stage');
    K.ui.toast(keepGiftMode ? '💎 Keep or Gift Mode · ' + totalBoxes + ' Mystery Boxes!' : '🎁 ' + totalBoxes + ' Mystery Boxes Ready!', 1.7, '#ff5fa2');
    K.after(1.5, function () {
      if (tok !== runToken) return;
      active = 0;
      turn();
    });
  }

  function turn() {
    var tok = runToken;
    phase = 'turn';
    window.__k3phase = 'turn';
    clearBoxDock();
    clearKeepBar();
    clearCallout();
    spotlight.aimAt(null);
    refreshHud(active);

    var ch = chars[active], team = TEAMS[active];
    updateTurnUI(active, 'Answer to pick a Mystery Box!');
    shot('team', active);
    ch.setState('bombhold');
    playSfx('hello');

    var qItem = QS.next();
    K.after(0.85, function () {
      if (tok !== runToken) return;
      ch.setState('idle');
      phase = 'question';
      window.__k3phase = 'question';
      shot('question');
      demoTurn++;
      K.ui.ask(qItem, team, {
        prompt: 'answer right to pick a mystery box!',
        demoRight: DEMO_WRONG.indexOf(demoTurn) < 0,
        onAnswer: function (ok) {
          if (tok !== runToken) return;
          if (!ok) return wrongAnswerEcho(ch, team, qItem);
          playSfx('correct');
          ch.setState('cheer');
          K.fx.burst(ch.holder.position.clone().add(V(0, 1.3, 0)), 18, { color: [team.hex, 0xffd84a], speed: 4, size: 0.14, life: 0.55 });
          K.after(0.7, function () {
            if (tok !== runToken) return;
            ch.setState('idle');
            pick(team);
          });
        }
      });
    });
  }

  /* ---- Zero-Shame ESL Echo + Lucky +5 Mini-Box ---- */
  function wrongAnswerEcho(ch, team, qItem) {
    var tok = runToken;
    phase = 'oops';
    window.__k3phase = 'oops';
    playSfx('wrong', 0.8);
    ch.setState('hop');

    var ansText = (qItem && qItem.a) ? String(qItem.a) : '';
    team.score += 5;
    refreshHud(active);
    if (hud) hud.bump(active);
    K.fx.burst(ch.holder.position.clone().add(V(0, 1.35, 0)), 16, { color: [0xffd84a, 0xc084fc], speed: 3.4, size: 0.13, life: 0.65 });

    showCallout(
      'is-wrong',
      '💡 Answer: ' + K.esc(ansText || 'Great try!'),
      '✨ Lucky +5 Mini-Bonus for Team ' + K.esc(team.name) + '!',
      2.35
    );
    K.say(ansText ? ('The answer is ' + ansText + '. Lucky plus five!') : 'Great try! Lucky plus five!');
    K.after(2.4, function () {
      if (tok !== runToken) return;
      ch.setState('idle');
      clearCallout();
      next();
    });
  }

  /* ---- Smartboard Quick-Pick Box Dock (.bm-box-dock) + Direct 3D Click ---- */
  var ray = new T3.Raycaster(), mouse = new T3.Vector2();
  function pick(team) {
    var tok = runToken;
    phase = 'pick';
    window.__k3phase = 'pick';
    clearKeepBar();
    clearCallout();
    shot('pick');
    K.say('Pick a mystery box!');
    pickMode = true;
    updateTurnUI(active, 'Pick a Mystery Box (1–' + boxes.length + ')!');

    clearBoxDock();
    var dock = K.ui.add(K.el('div', 'bm-box-dock'));
    dock.style.setProperty('--c', team.c);
    boxDockEl = dock;

    var head = K.el('div', 'bm-box-dock-head');
    var titleEl = K.el('span', 'bm-box-dock-title', '🎁 Team ' + K.esc(team.name) + ' — Pick a Mystery Box!');
    var randBtn = K.el('button', 'bm-rand-btn', '🎲 Random Box');
    randBtn.type = 'button';
    head.appendChild(titleEl);
    head.appendChild(randBtn);
    dock.appendChild(head);

    var grid = K.el('div', 'bm-box-grid');
    var btnByIdx = [];
    var done = false, canvas = K.renderer.domElement, hover = null;

    function setHoverBox(b) {
      if (hover && hover !== b) {
        hover.hot = false;
        if (btnByIdx[hover.i]) btnByIdx[hover.i].classList.remove('is-hovered');
      }
      hover = b;
      if (b && !b.open) {
        b.hot = true;
        if (btnByIdx[b.i]) btnByIdx[b.i].classList.add('is-hovered');
        spotlight.aimAt(b, false);
      } else {
        spotlight.aimAt(null);
      }
    }

    boxes.forEach(function (b) {
      var btn = K.el('button', 'bm-box-btn' + (b.open ? ' is-opened' : ''));
      btn.type = 'button';
      btn.style.setProperty('--bc', '#' + new T3.Color(b.colHex).getHexString());
      if (b.open) {
        btn.disabled = true;
        btn.innerHTML = '<span class="bm-box-ico">' + KINDS[b.kind].icon + '</span>';
        btn.title = 'Box #' + b.n + ' (' + KINDS[b.kind].short + ')';
      } else {
        btn.textContent = String(b.n);
        btn.title = 'Pick Mystery Box #' + b.n;
        btn.onmouseenter = function () { setHoverBox(b); };
        btn.onmouseleave = function () { if (hover === b) setHoverBox(null); };
        btn.onfocus = function () { setHoverBox(b); };
        btn.onblur = function () { if (hover === b) setHoverBox(null); };
        btn.onclick = function () { choose(b); };
      }
      btnByIdx[b.i] = btn;
      grid.appendChild(btn);
    });
    dock.appendChild(grid);

    randBtn.onclick = function () {
      var left = boxes.filter(function (x) { return !x.open; });
      if (!left.length) return;
      var pickB = left[(Math.random() * left.length) | 0];
      setHoverBox(pickB);
      choose(pickB);
    };

    function boxAt(e) {
      var r = canvas.getBoundingClientRect();
      mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(mouse, K.camera);
      var hits = ray.intersectObjects(boxes.filter(function (b) { return !b.open; }).map(function (b) { return b.hit; }), false);
      return hits.length ? hits[0].object.userData.box : null;
    }
    function onMove(e) {
      var b = boxAt(e);
      if (b !== hover) setHoverBox(b);
      canvas.style.cursor = b ? 'pointer' : '';
    }
    function onTap(e) {
      var b = boxAt(e);
      if (b) choose(b);
    }
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onTap);

    function choose(b) {
      if (done || !b || b.open || tok !== runToken) return;
      done = true;
      pickMode = false;
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onTap);
      canvas.style.cursor = '';
      clearBoxDock();
      boxes.forEach(function (x) { x.hot = false; });
      playSfx('pop');
      b.hot = true;
      spotlight.aimAt(b, true);
      K.after(0.28, function () {
        if (tok !== runToken) return;
        b.hot = false;
        decideOwner(team, b);
      });
    }

    currentPickFn = function (idx) {
      var target = (typeof idx === 'number' && boxes[idx] && !boxes[idx].open)
        ? boxes[idx]
        : boxes.find(function (x) { return !x.open; });
      if (target) choose(target);
    };

    if (K.DEMO || (K.isAI && K.isAI(team))) {
      K.after(0.85, function () {
        if (tok !== runToken || done) return;
        var left = boxes.filter(function (x) { return !x.open; });
        if (left.length) choose(left[(Math.random() * left.length) | 0]);
      });
    }
  }

  function setFocusBadges(focusBox) {
    boxes.forEach(function (bx) {
      if (bx.numBadge) bx.numBadge.visible = focusBox ? (bx === focusBox && !bx.open) : !bx.open;
      if (bx.revealBadge) bx.revealBadge.visible = focusBox ? (bx === focusBox) : true;
    });
    chars.forEach(function (c, idx) {
      if (!c) return;
      c.holder.children.forEach(function (ch) {
        if (ch.isSprite) ch.visible = !focusBox && idx < nTeams;
      });
    });
  }

  /* ---- Keep or Gift Classroom Dilemma (.bm-keep-bar) ---- */
  function decideOwner(team, b) {
    if (!keepGiftMode) return openBox(b, team, team, false);
    var tok = runToken;
    phase = 'keepgive';
    window.__k3phase = 'keepgive';
    setFocusBadges(b);
    shot('box', b);
    spotlight.aimAt(b, true);
    b.shake = 0.55;
    K.say('Keep it, or gift it to another team?');
    updateTurnUI(active, 'Box #' + b.n + ' — Keep It or Gift It?');

    clearKeepBar();
    var bar = K.ui.add(K.el('div', 'bm-keep-bar'));
    bar.style.setProperty('--c', team.c);
    keepBarEl = bar;

    var prompt = K.el('div', 'bm-keep-prompt', '🎁 Box #' + b.n + ' is wobbling! Keep it or Gift it?');
    var actions = K.el('div', 'bm-keep-actions');
    var keepBtn = K.el('button', 'bm-keep-btn is-keep', '💎 Keep It!');
    keepBtn.type = 'button';
    var giftBtn = K.el('button', 'bm-keep-btn is-gift', '🎁 Gift to Another Team!');
    giftBtn.type = 'button';
    actions.appendChild(keepBtn);
    actions.appendChild(giftBtn);

    var targets = K.el('div', 'bm-gift-targets');
    targets.style.display = 'none';
    var others = TEAMS.filter(function (t) { return t !== team; });
    var decided = false;

    function resolveOwner(owner, isGifted) {
      if (decided || tok !== runToken) return;
      decided = true;
      b.shake = 0;
      clearKeepBar();
      playSfx('pop');
      if (isGifted) {
        var oi = TEAMS.indexOf(owner);
        K.ui.toast('🎁 Team ' + team.name + ' gifted Box #' + b.n + ' to Team ' + owner.name + '!', 1.7, owner.c);
        if (chars[oi]) chars[oi].setState('shrug');
      }
      openBox(b, owner, team, isGifted);
    }

    keepBtn.onclick = function () { resolveOwner(team, false); };
    giftBtn.onclick = function () {
      playSfx('hello');
      targets.style.display = 'flex';
      giftBtn.classList.add('is-active');
    };

    others.forEach(function (ot) {
      var pill = K.el('button', 'bm-gift-pill', '🎁 ' + K.esc(ot.name) + ' (' + ot.score + ' ⭐)');
      pill.type = 'button';
      pill.style.setProperty('--tc', ot.c);
      pill.onclick = function () { resolveOwner(ot, true); };
      targets.appendChild(pill);
    });

    bar.appendChild(prompt);
    bar.appendChild(actions);
    bar.appendChild(targets);

    if (K.DEMO || (K.isAI && K.isAI(team))) {
      K.after(0.85, function () {
        if (decided || tok !== runToken) return;
        if (Math.random() < 0.55 || !others.length) resolveOwner(team, false);
        else resolveOwner(others[(Math.random() * others.length) | 0], true);
      });
    }
  }

  /* ---- 1.0s Sizzling Suspense Reveal -> Burst Lid Sky-High ---- */
  function openBox(b, owner, giver, given) {
    var tok = runToken;
    setFocusBadges(b);
    phase = 'open';
    window.__k3phase = 'open';
    shot('boxClose', b);
    spotlight.aimAt(b, true);
    b.shake = 1.45;
    owner.boxesOpened++;
    playSfx('fuse', 0.9);
    updateTurnUI(active, 'Opening Box #' + b.n + ' for Team ' + owner.name + '...');

    var topPos = b.holder.position.clone().add(V(0, 0.95, 0));
    var sizzleStart = K.now;
    var sizzleFn = K.onFrame(function () {
      if (tok !== runToken || K.now - sizzleStart > 1.02) { K.offFrame(sizzleFn); return; }
      if (Math.random() < 0.55) {
        K.fx.burst(topPos.clone().add(V(rnd(-0.25, 0.25), 0.15, rnd(-0.25, 0.25))), 2, {
          color: [0xffe45e, 0xff9f38, 0xffffff],
          speed: 2.8,
          size: 0.11,
          life: 0.34
        });
      }
    });

    K.after(1.0, function () {
      K.offFrame(sizzleFn);
      if (tok !== runToken) return;
      b.shake = 0;
      b.open = true;
      playSfx('pop', 0.95);
      spawnFlyingLid(topPos.clone(), b.colHex);
      K.fx.confetti(topPos.clone(), b.kind === 'bomb' ? 32 : 110);
      K.fx.puff(topPos.clone(), 7, { color: 0xffffff, size: 0.85 });
      b.spin.visible = false;
      b.glow.visible = false;
      if (b.kind === 'bomb') return revealBomb(b, owner);
      revealBonus(b, owner, giver, given);
    });
  }

  function leaveIcon(b) {
    var ic = iconTag(b.kind);
    ic.position.set(0, 0.86, 0);
    b.holder.add(ic);
    if ((b.kind === 'bonus' || b.kind === 'mega') && coinPileProto) {
      var cp = coinPileProto.clone(true);
      cp.position.set(0, 0.15, 0);
      b.holder.add(cp);
    }
  }

  function revealBomb(b, owner) {
    var tok = runToken;
    var oi = TEAMS.indexOf(owner), ch = chars[oi];
    var p = b.holder.position.clone().add(V(0, 0.85, 0));
    owner.bombsHit++;

    // Bomb Shield automatically blocks the Silly Bomb with a heroic +10 Bonus!
    if (owner.shield) {
      owner.shield = false;
      owner.score += 10;
      playSfx('star', 1.0);
      playSfx('correct', 0.9);
      K.fx.confetti(p.clone(), 120);
      K.fx.ring(p.clone(), 0x10b981, 5.8);
      if (GQC && GQC.Juice) {
        GQC.Juice.hitstop(36);
        GQC.Juice.spawnBurst(scene, p.clone(), 'stars', 20);
      }
      showCallout('is-blocked', '🛡️ SHIELD BLOCKED THE BOMB!', '+10 Heroic Bonus for Team ' + K.esc(owner.name) + '!', 2.3);
      K.say('Shield blocked the bomb! Plus ten heroic bonus!');
      ch.setState('cheer');
      shot('team', oi);
      refreshHud(active);
      if (hud) hud.bump(oi);
      leaveIcon(b);
      K.after(2.2, function () {
        if (tok !== runToken) return;
        ch.setState('idle');
        next();
      });
      return;
    }

    // Zero-shame Silly Confetti Bomb (-10, clamped at 0 minimum!)
    var bm = bombProto ? bombProto.clone(true) : new T3.Mesh(new T3.SphereGeometry(0.45, 22, 14), K.mat(0x3a3a48));
    if (bombProto) K.fitModel(bm, 1.0);
    else bm.position.y = 0.45;
    bm.position.copy(b.holder.position).add(V(0, 0.2, 0));
    scene.add(bm);

    var lost = Math.min(10, owner.score);
    owner.score = Math.max(0, owner.score - 10);

    K.after(0.28, function () {
      scene.remove(bm);
      if (tok !== runToken) return;
      if (GQC && GQC.Juice) {
        GQC.Juice.hitstop(42);
        GQC.Juice.shakeCamera(0.32, 0.34);
        GQC.Juice.spawnBurst(scene, p.clone(), 'splinters', 16);
      } else {
        K.cam.shake(0.42);
      }
      playSfx('boom', 0.95);
      spawnPoofCloud(p);
      K.fx.confetti(p.clone(), 75);
      K.fx.ring(p.clone(), 0xff5fa2, 6.2);

      showCallout(
        'is-bomb',
        '💥 SILLY CONFETTI BOMB!',
        lost > 0 ? ('Boing! Team ' + K.esc(owner.name) + ' −' + lost + ' pts (min 0)') : ('Boing! Safe at 0 pts — keep smiling!'),
        2.3
      );
      K.say(lost > 0 ? ('Boing! Silly confetti bomb! Minus ' + lost + '!') : 'Boing! Silly confetti bomb! Zero points lost!');

      ch.setState('dizzy');
      var stars = K.dizzyStars(ch.holder, ch.height + 0.32);
      shot('team', oi);
      refreshHud(active);
      if (hud) hud.bump(oi);
      leaveIcon(b);
      K.after(2.2, function () {
        stars.remove();
        if (tok !== runToken) return;
        ch.setState('idle');
        next();
      });
    });
  }

  function revealBonus(b, owner, giver, given) {
    var tok = runToken;
    var k = KINDS[b.kind], oi = TEAMS.indexOf(owner), ch = chars[oi];
    var p = b.holder.position.clone().add(V(0, 1.05, 0));
    var teamTargetPos = ch.holder.position.clone().add(V(0, 1.25, 0));

    if (GQC && GQC.Juice) {
      GQC.Juice.hitstop(36);
      GQC.Juice.squashStretch(b.holder, 1.24, 0.80, 1.24, 0.28);
      GQC.Juice.spawnBurst(scene, p.clone(), 'stars', 18);
    }
    K.fx.ring(p.clone(), new T3.Color(k.color).getHex(), 4.8);
    leaveIcon(b);

    if (b.kind === 'bonus') {
      owner.score += 20;
      playSfx('correct', 0.95);
      spawnBonusCoins(p.clone(), teamTargetPos, 18);
      showCallout('is-bonus', k.title, 'Team ' + K.esc(owner.name) + ' collects +20 Gold Coins!', 2.2);
      K.say(k.say);
      return reward(oi, ch, tok);
    }

    if (b.kind === 'mega') {
      owner.score += 30;
      playSfx('win', 0.95);
      spawnBonusCoins(p.clone(), teamTargetPos, 28);
      K.fx.confetti(p.clone(), 120);
      showCallout('is-mega', k.title, 'Jackpot! Team ' + K.esc(owner.name) + ' wins +30 points!', 2.3);
      K.say(k.say);
      return reward(oi, ch, tok);
    }

    if (b.kind === 'double') {
      var add = owner.score > 0 ? clamp(owner.score, 25, 40) : 25;
      owner.score += add;
      playSfx('star', 1.0);
      spawnFlyingCard('double', p.clone(), teamTargetPos);
      spawnBonusCoins(p.clone(), teamTargetPos, 16);
      showCallout('is-double', '⭐ ×2 DOUBLE BONUS! +' + add, 'Team ' + K.esc(owner.name) + ' blasts up the board!', 2.3);
      K.say('Double bonus! Plus ' + add + ' points!');
      return reward(oi, ch, tok);
    }

    if (b.kind === 'shield') {
      playSfx('star', 0.95);
      if (!owner.shield) {
        owner.shield = true;
        showCallout('is-shield', '🛡️ BOMB SHIELD!', 'Team ' + K.esc(owner.name) + ' is protected from the next Bomb!', 2.3);
        K.say(k.say);
      } else {
        owner.score += 15;
        spawnBonusCoins(p.clone(), teamTargetPos, 14);
        showCallout('is-shield', '🛡️ EXTRA SHIELD BONUS! +15', 'Already shielded — +15 Gold Coins!', 2.3);
        K.say('Extra shield bonus! Plus fifteen!');
      }
      return reward(oi, ch, tok);
    }

    if (b.kind === 'steal') {
      playSfx('whoosh', 0.95);
      playSfx('star', 0.85);
      var rivals = TEAMS.filter(function (t) { return t !== owner; });
      var leader = rivals.slice().sort(function (a, c) { return c.score - a.score; })[0];
      if (leader && leader.score > 0) {
        var li = TEAMS.indexOf(leader);
        var stolen = Math.min(15, leader.score);
        leader.score = Math.max(0, leader.score - stolen);
        owner.score += stolen;
        var leaderPos = chars[li].holder.position.clone().add(V(0, 1.25, 0));
        spawnFlyingCard('steal', p.clone(), teamTargetPos);
        spawnBonusCoins(leaderPos, teamTargetPos, 14);
        if (hud) hud.bump(li);
        chars[li].setState('shrug');
        K.after(1.3, function () { if (tok === runToken && chars[li]) chars[li].setState('idle'); });
        showCallout('is-steal', '🎁 STEAL +' + stolen + '!', 'Team ' + K.esc(owner.name) + ' borrows ' + stolen + ' pts from Team ' + K.esc(leader.name) + '!', 2.3);
        K.say('Team ' + owner.name + ' steals ' + stolen + ' points from Team ' + leader.name + '!');
      } else {
        owner.score += 15;
        spawnFlyingCard('steal', p.clone(), teamTargetPos);
        spawnBonusCoins(p.clone(), teamTargetPos, 14);
        showCallout('is-steal', '🎁 LUCKY TREASURE +15!', 'Team ' + K.esc(owner.name) + ' finds +15 Bonus Coins!', 2.3);
        K.say('Lucky treasure! Plus fifteen points!');
      }
      return reward(oi, ch, tok);
    }
  }

  function reward(oi, ch, tok) {
    shot('team', oi);
    ch.setState('cheer');
    refreshHud(active);
    if (hud) hud.bump(oi);
    K.fx.confetti(ch.holder.position.clone().add(V(0, 2.2, 0)), 75);
    K.after(2.2, function () {
      if (tok !== runToken) return;
      ch.setState('idle');
      next();
    });
  }

  function next() {
    setFocusBadges(null);
    refreshHud(-1);
    if (openedCount() >= boxes.length) return finish();
    active = (active + 1) % TEAMS.length;
    turn();
  }

  /* ---------------- Clean 3D Podium Finale ---------------- */
  function buildPodium3D(order) {
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    podiumGroup.visible = true;
    var stepSpecs = [
      { rank: 1, x: 0,    h: 1.25, w: 2.0,  col: 0xffd84a },
      { rank: 2, x: -2.2, h: 0.86, w: 1.75, col: 0xdce4f2 },
      { rank: 3, x: 2.2,  h: 0.62, w: 1.75, col: 0xf0a868 },
      { rank: 4, x: 4.2,  h: 0.40, w: 1.55, col: 0xe9e2f5 }
    ];
    var pz = 3.8;
    order.forEach(function (ti, rk) {
      var sp = stepSpecs[rk] || stepSpecs[3], t = TEAMS[ti];
      var g = new T3.Group();
      g.position.set(sp.x, 0, pz);
      podiumGroup.add(g);

      var base = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * 0.52, sp.w * 0.58, sp.h, 28),
        new T3.MeshStandardMaterial({ color: sp.col, roughness: 0.30, metalness: 0.12 })
      );
      base.position.y = sp.h / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      var cap = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * 0.55, sp.w * 0.55, 0.1, 28),
        new T3.MeshStandardMaterial({ color: t.hex, roughness: 0.28 })
      );
      cap.position.y = sp.h + 0.04;
      g.add(cap);

      var numLab = K.label('#' + sp.rank + ' ' + t.name, t.c);
      numLab.scale.multiplyScalar(0.66);
      numLab.position.set(0, sp.h + 2.05, 0);
      g.add(numLab);

      if (rk === 0 && trophyModel) {
        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(0.52);
        tr.position.set(0.60, sp.h + 0.05, 0.34);
        g.add(tr);
      }

      if (chars[ti]) {
        chars[ti].holder.children.forEach(function (c) { if (c.isSprite) c.visible = false; });
        chars[ti].holder.position.set(sp.x - (rk === 0 ? 0.12 : 0), sp.h + 0.06, pz);
        chars[ti].holder.rotation.set(0, 0, 0);
        chars[ti].setState(rk === 0 ? 'cheer' : 'clap');
      }
      if (teamRings[ti]) teamRings[ti].visible = false;
    });
  }

  function finish() {
    var tok = ++runToken;
    phase = 'end';
    window.__k3phase = 'end';
    pickMode = false;
    spotlight.aimAt(null);
    updateTurnUI(-1);

    // Cleanly remove gameplay HUD & overlays so Podium #1 is 100% unobstructed
    var hudEl = document.querySelector('.hud');
    if (hudEl) hudEl.remove();
    hud = null;
    if (turnBannerEl) { turnBannerEl.remove(); turnBannerEl = null; }
    clearBoxDock();
    clearKeepBar();
    clearCallout();
    var qWrap = document.querySelector('.qwrap');
    if (qWrap) qWrap.remove();

    var best = Math.max.apply(null, TEAMS.map(function (t) { return t.score; }));
    var winners = TEAMS.filter(function (t) { return t.score === best; });
    var order = TEAMS.map(function (t, i) { return i; }).sort(function (a, b) {
      return (TEAMS[b].score - TEAMS[a].score) || (TEAMS[b].boxesOpened - TEAMS[a].boxesOpened);
    });

    buildPodium3D(order);
    boxes.forEach(function (bx) {
      if (bx.numBadge) bx.numBadge.visible = false;
      if (bx.revealBadge) bx.revealBadge.visible = false;
    });
    shot('podium');
    playSfx('win', 1.0);
    playSfx('crowd', 0.55);
    K.fx.confetti(V(0, 4.8, 3.8), 240);
    var names = winners.map(function (t) { return t.name; }).join(' & ');
    K.ui.big(winners.length > 1 ? '🏆 ' + names + ' Tie!' : '🏆 Team ' + names + ' Wins!', 2.2, true);
    K.say(winners.length > 1 ? 'It is a tie!' : 'Team ' + names + ' wins the game show!');

    K.after(2.2, function () {
      if (tok !== runToken) return;
      var box = K.ui.add(K.el('div', 'endbox'));
      var rowsHtml = order.map(function (ti, k) {
        var t = TEAMS[ti];
        return '<div class="bm-table-row" style="--c:' + t.c + '">' +
          '<span class="bm-rank">' + (k + 1) + '</span>' +
          '<b>' + K.esc(t.name) + '</b>' +
          '<span>🎁 ' + t.boxesOpened + ' box' + (t.boxesOpened === 1 ? '' : 'es') + (t.bombsHit ? ' · 💥×' + t.bombsHit : '') + '</span>' +
          '<i>' + t.score + ' ⭐</i>' +
        '</div>';
      }).join('');

      box.innerHTML =
        '<div class="say" style="--c:' + winners[0].c + ';font-size:1.42rem">🏆 ' + (winners.length > 1 ? 'Tie: ' + K.esc(names) : 'Team ' + K.esc(names) + ' Wins!') + '</div>' +
        '<div class="bm-table">' + rowsHtml + '</div>';

      var rows = K.el('div', 'rows');
      var again = K.el('button', 'btn green', '↻ Play Again!');
      again.type = 'button';
      again.onclick = function () {
        location.href = location.pathname + (location.search || (keepGiftMode ? '?mode=keepgive' : '?mode=instant'));
      };
      var back = K.el('button', 'btn soft', '🏠 Back to Games');
      back.type = 'button';
      back.onclick = function () {
        try {
          if (window.parent && window.parent !== window && window.parent.ClassroomHub && typeof window.parent.ClassroomHub.closeOverlay === 'function') {
            window.parent.ClassroomHub.closeOverlay();
            return;
          }
        } catch (e) {}
        location.href = K.island ? K.island.backHref() : '../index.html';
      };
      rows.appendChild(again);
      rows.appendChild(back);
      box.appendChild(rows);
      K.cls.pointsPanel(box, TEAMS, {
        game: 'bomb3d',
        title: keepGiftMode ? 'Bomb or Bonus 3D (Keep/Gift)' : 'Bomb or Bonus 3D'
      });
    });
  }

  /* ---------------- Debug / QA Hook (window.__bomb3d) ---------------- */
  window.__bomb3d = {
    state: function () {
      return {
        phase: phase,
        keepGiftMode: keepGiftMode,
        nTeams: nTeams,
        totalBoxes: totalBoxes,
        active: active,
        openedCount: openedCount(),
        teams: TEAMS.map(function (t) {
          return { name: t.name, score: t.score, shield: !!t.shield, boxesOpened: t.boxesOpened, bombsHit: t.bombsHit };
        }),
        boxes: boxes.map(function (b) {
          return { n: b.n, kind: b.kind, open: b.open };
        })
      };
    },
    pickBox: function (idx) {
      if (typeof currentPickFn === 'function') {
        currentPickFn(idx);
        return true;
      }
      return false;
    },
    skipToEnd: function () {
      finish();
    },
    openHowTo: openHowTo,
    getFps: function () { return Math.round(fpsAvg); },
    captureShot: function (mode) {
      K.ui.clear(); K.ui.topButtons(); addHelpTopButton();
      hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' ⭐'; });
      turnBannerEl = K.ui.add(K.el('div', 'bm-turn-banner'));
      active = 0;
      refreshHud(0);
      chars.slice(0, nTeams).forEach(function (c, idx) {
        c.setState(idx === 0 ? 'bombhold' : 'clap');
      });
      if (mode === 'question') {
        phase = 'question'; window.__k3phase = 'question';
        pickMode = false;
        updateTurnUI(0, 'Answer to pick a Mystery Box!');
        shot('question'); K.cam.snap();
        K.ui.ask(QS.next(), TEAMS[0], { prompt: 'answer right to pick a mystery box!', onAnswer: function () {} });
      } else if (mode === 'pick') {
        phase = 'pick'; window.__k3phase = 'pick';
        pick(TEAMS[0]);
        K.cam.snap();
      } else if (mode === 'bomb') {
        phase = 'open'; window.__k3phase = 'open';
        pickMode = false;
        var b = boxes[Math.min(5, boxes.length - 1)];
        shot('boxClose', b); K.cam.snap();
        b.spin.visible = false;
        spawnPoofCloud(b.holder.position.clone().add(V(0, 0.85, 0)));
        showCallout('is-bomb', '💥 SILLY CONFETTI BOMB!', 'Boing! Silly poof cloud!', 5);
      }
    }
  };

  /* ---------------- boot ---------------- */
  var loading = K.ui.add(K.el('div', 'loading', '<span>Setting up the Game-Show Treasure Stage…</span>'));
  var worldP = IN_WORLD ? K.World.load({ zone: 'fair', skip: ['carousel', 'picnic-table', 'hot-air-balloon'] }).catch(function (e) { console.warn('world', e); K.world.ground(0xf3e2b8); return null; }) : Promise.resolve(null);
  var diamondP = K.tryGLB('models/box-diamond.glb').then(function (g) { if (g) giftProtos.diamond = g.scene; });
  var goldP = K.tryGLB('models/box-gold.glb').then(function (g) { if (g) giftProtos.gold = g.scene; });
  var silverP = K.tryGLB('models/box-silver.glb').then(function (g) { if (g) giftProtos.silver = g.scene; });
  var bronzeP = K.tryGLB('models/box-bronze.glb').then(function (g) { if (g) giftProtos.bronze = g.scene; });
  var giftP = K.tryGLB(K.ROOT + 'assets/3d/items/gift-box.glb').then(function (g) { if (g) giftProtos.gift = g.scene; });
  var bombP = K.tryGLB(K.ROOT + 'assets/3d/items/cartoon-bomb.glb').then(function (g) { if (g) bombProto = g.scene; });
  var coinP = K.tryGLB('models/coin-pile.glb').then(function (g) { if (g) coinPileProto = K.fitModel(g.scene, 0.85); });
  var trophyP = K.tryGLB('models/trophy.glb').then(function (g) { if (g) trophyModel = K.fitModel(g.scene, 1.35); });

  Promise.all([worldP, diamondP, goldP, silverP, bronzeP, giftP, bombP, coinP, trophyP].concat(
    ALL_TEAMS.map(function (t, i) { return K.makeCharacter(t, { kidsOnly: true, kid: i % 2 === 0 ? 'boy' : 'girl', kidHeight: 1.45 }); })
  )).then(function (res) {
    rebuildBoxes();
    res.slice(9).forEach(function (ch, i) {
      ch._pace = 0.91 + (i % 4) * 0.055;
      var h = new T3.Group();
      h.add(ch.root);
      scene.add(h);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(h, 0.82, { y: 0.015, opacity: 0.28 });
      ch.holder = h;
      chars.push(ch);

      var ring = new T3.Mesh(
        new T3.RingGeometry(0.55, 0.74, 32),
        new T3.MeshBasicMaterial({ color: ALL_TEAMS[i].hex })
      );
      ring.rotation.x = -Math.PI / 2;
      scene.add(ring);
      teamRings.push(ring);

      var lab = K.label(ALL_TEAMS[i].name, ALL_TEAMS[i].c);
      lab.scale.multiplyScalar(0.68);
      lab.position.y = ch.height + 0.42;
      h.add(lab);
    });
    syncCharactersForTeamCount();
    loading.remove();
    title();
    K.start();
  }).catch(function (e) {
    loading.innerHTML = '<span>Could not load 😢<br><small>' + e.message + '</small></span>';
    console.error(e);
  });
})();
