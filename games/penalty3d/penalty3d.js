/* Penalty Shootout 3D — English Adventure Academy
   Plays on the Football Pitch in Adventure Park (games/world).
   Right answer: your player steps up to take the penalty kick — pull back (or tap a target zone) to aim and shoot past the goalkeeper!
   Wrong answer: no kick this turn, and the turn passes to the next team.
   Options: ?teams=2..4  ?kicks=1..6 (per team)  ?set=<id>  ?noworld  ?demo=1  ?capture=1  ?howto=1 */
(function () {
  'use strict';
  var K = window.K3, T3 = window.THREE;
  var rnd = K.rnd, clamp = K.clamp, lerp = K.lerp, V = function (x, y, z) { return new T3.Vector3(x, y, z); };
  var IN_WORLD = !!K.World && !K.Q.has('noworld');
  K.init({ fov: 36, fogNear: 90, fogFar: 260 });
  var scene = K.scene;

  /* ---------------- rich procedural stadium audio layer ---------------- */
  function playPenaltySfx(kind) {
    var a = K.audio ? K.audio() : null;
    if (!a || K.CAPTURE || K.muted) return;
    var now = a.currentTime;
    try {
      if (kind === 'boot') {
        // Deep leather ball thump + turf brush
        var osc = a.createOscillator(), g = a.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(148, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.14);
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g); g.connect(a.destination);
        osc.start(now); osc.stop(now + 0.17);
      } else if (kind === 'net') {
        // Nylon net ripple swish + bright C-major stadium chord swell
        var len = Math.floor(a.sampleRate * 0.28);
        var buf = a.createBuffer(1, len, a.sampleRate), ch0 = buf.getChannelData(0);
        for (var i = 0; i < len; i++) ch0[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
        var src = a.createBufferSource(); src.buffer = buf;
        var flt = a.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1850; flt.Q.value = 1.4;
        var ng = a.createGain(); ng.gain.setValueAtTime(0.22, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        src.connect(flt); flt.connect(ng); ng.connect(a.destination);
        src.start(now);
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, idx) {
          var o = a.createOscillator(), og = a.createGain();
          o.type = 'triangle'; o.frequency.value = f;
          og.gain.setValueAtTime(0.001, now + idx * 0.045);
          og.gain.linearRampToValueAtTime(0.08, now + idx * 0.045 + 0.03);
          og.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.42);
          o.connect(og); og.connect(a.destination);
          o.start(now + idx * 0.045); o.stop(now + idx * 0.045 + 0.44);
        });
      } else if (kind === 'glove') {
        // Padded leather catch thud
        var o2 = a.createOscillator(), g2 = a.createGain();
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(195, now);
        o2.frequency.exponentialRampToValueAtTime(72, now + 0.11);
        g2.gain.setValueAtTime(0.26, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        o2.connect(g2); g2.connect(a.destination);
        o2.start(now); o2.stop(now + 0.13);
      } else if (kind === 'ping') {
        // Metallic crossbar / goalpost double-harmonic ring
        [680, 1185].forEach(function (f) {
          var o3 = a.createOscillator(), g3 = a.createGain();
          o3.type = 'sine'; o3.frequency.value = f;
          g3.gain.setValueAtTime(0.14, now);
          g3.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
          o3.connect(g3); g3.connect(a.destination);
          o3.start(now); o3.stop(now + 0.38);
        });
      }
    } catch (e) {}
  }

  var nTeams = clamp(+K.Q.get('teams') || 4, 2, 4);
  var KICKS = clamp(+K.Q.get('kicks') || 3, 1, 6);

  var ALL_TEAMS = K.TEAMS.map(function (t) {
    return Object.assign({ score: 0, kicks: 0, history: [] }, t);
  });
  var TEAMS = ALL_TEAMS.slice(0, nTeams);
  var QS = K.questions('g3-u5-vocab');

  /* pitch geometry (local metres): goal line at x = GX, shooting towards -X */
  var GX = -20, GW = 7.32, GH = 2.44, GD = 2.2, SPOT = GX + 11;
  var TARGETS = [
    [-2.6, 1.85, '↖ Top Left'],
    [0,    1.95, '⬆ Top Center'],
    [2.6,  1.85, '↗ Top Right'],
    [-2.6, .55,  '↙ Low Left'],
    [0,    .50,  '⬇ Low Center'],
    [2.6,  .55,  '↘ Low Right']
  ]; // [z, y, label]

  /* ---------------- world & Tripo props (GameQualityCore Calibrated Stadium) ---------------- */
  var GQC = window.GameQualityCore || null;
  K._gqcTheme = 'stadium';
  K.world.sky(0x78c4ff, 0xc8eaff, 0xfff0e0, 'stadium');
  K.world.lights();
  if (!GQC) K.world.clouds(14, -80, 80);
  if (!IN_WORLD) K.world.ground(0x6eb84c);

  var propGroup = new T3.Group();
  scene.add(propGroup);
  var podiumGroup = new T3.Group();
  scene.add(podiumGroup);
  var goalBoardModel = null, flagpoleModel = null, trophyModel = null;

  // Pitch markings
  (function lines() {
    var m = new T3.MeshBasicMaterial({ color: 0xffffff });
    function line(x, z, w, d) {
      var l = new T3.Mesh(new T3.PlaneGeometry(w, d), m);
      l.rotation.x = -Math.PI / 2;
      l.position.set(x, .03, z);
      scene.add(l);
    }
    line(GX, 0, .12, 30);                                                                                       // goal line
    line(GX + 16.5 / 2, -10, 16.5, .12); line(GX + 16.5 / 2, 10, 16.5, .12); line(GX + 16.5, 0, .12, 20.12);   // penalty box
    line(GX + 2.75, -4.6, 5.5, .12); line(GX + 2.75, 4.6, 5.5, .12); line(GX + 5.5, 0, .12, 9.32);             // goal box
    var spot = new T3.Mesh(new T3.CircleGeometry(.14, 20), m);
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(SPOT, .031, 0);
    scene.add(spot);
    var arc = new T3.Mesh(new T3.RingGeometry(9.1, 9.22, 48, 1, -Math.PI * .29, Math.PI * .58), m);
    arc.rotation.x = -Math.PI / 2;
    arc.position.set(SPOT, .03, 0);
    scene.add(arc);
    line(5, 0, .12, 30);                                                                                        // halfway line
    // Crisp mown olive-emerald stadium turf stripes (#6EB84C / #5DA441)
    [-17.5, -7.5, 2.5].forEach(function (x) {
      var s = new T3.Mesh(new T3.PlaneGeometry(5, 30), K.mat(0x5da441));
      s.rotation.x = -Math.PI / 2;
      s.position.set(x, .015, 0);
      s.receiveShadow = true;
      scene.add(s);
    });
    // Perimeter stadium advertising hoardings & corner flags (framing the pitch without blocking sightlines)
    var boardCols = [0xff5fa2, 0x4f9dff, 0xffb320, 0x2fc58a];
    for (var hi = 0; hi < 6; hi++) {
      var hb = new T3.Mesh(new T3.BoxGeometry(.22, .72, 3.6), new T3.MeshStandardMaterial({ color: boardCols[hi % 4], roughness: .48 }));
      hb.position.set(GX - 3.4, .36, -10.5 + hi * 4.2);
      hb.castShadow = true; hb.receiveShadow = true;
      scene.add(hb);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(hb, 1.4, { y: -0.34, opacity: 0.24 });
    }
    [[-15, 1], [15, -1]].forEach(function (cf, ci) {
      var pole = new T3.Mesh(new T3.CylinderGeometry(.04, .04, 1.45, 8), new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }));
      pole.position.set(GX, .72, cf[0]); pole.castShadow = true; scene.add(pole);
      var fl = new T3.Mesh(new T3.PlaneGeometry(.55, .36), new T3.MeshStandardMaterial({ color: ci ? 0xff5fa2 : 0xffb320, side: T3.DoubleSide }));
      fl.position.set(GX, 1.24, cf[0] + cf[1] * .28); fl.rotation.y = Math.PI / 2;
      if (K.windify) K.windify(fl.material, 0.06, 0.5);
      scene.add(fl);
    });
  })();

  function placeDecorModels() {
    while (propGroup.children.length) propGroup.remove(propGroup.children[0]);
    if (goalBoardModel) {
      var gbRot = Math.PI * .38;
      var gb = goalBoardModel.clone(true);
      gb.position.set(GX - 4.5, 0, -7.2);
      gb.rotation.y = gbRot;
      propGroup.add(gb);
      // Paint live scoreboard directly onto world-scale plane flush on goal-board frame (never inside scaled gb!)
      if (!board) {
        var cv = document.createElement('canvas');
        cv.width = 512; cv.height = 232;
        board = { ctx: cv.getContext('2d'), tex: new T3.CanvasTexture(cv) };
        board.tex.colorSpace = T3.SRGBColorSpace;
      }
      var scr = new T3.Mesh(new T3.PlaneGeometry(2.42, 1.36), new T3.MeshBasicMaterial({ map: board.tex }));
      scr.position.set(GX - 4.5 + Math.sin(gbRot) * 0.24, 2.20, -7.2 + Math.cos(gbRot) * 0.24);
      scr.rotation.y = gbRot;
      propGroup.add(scr);
      boardDraw();
    }
    if (flagpoleModel) {
      [-1, 1].forEach(function (s) {
        var fp = flagpoleModel.clone(true);
        fp.position.set(GX - .4, 0, s * 8.6);
        fp.rotation.y = Math.PI / 2;
        propGroup.add(fp);
      });
    }
    if (trophyModel) {
      [-1, 1].forEach(function (s) {
        var ped = new T3.Mesh(
          new T3.CylinderGeometry(.48, .58, .62, 18),
          new T3.MeshStandardMaterial({ color: 0xfff8ec, roughness: .35 })
        );
        ped.position.set(GX - 1.8, .31, s * 5.8);
        ped.castShadow = true;
        propGroup.add(ped);

        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(.6);
        tr.position.set(GX - 1.8, .63, s * 5.8);
        tr.rotation.y = Math.PI / 2;
        propGroup.add(tr);
      });
    }
  }

  /* ---------------- goal with a springy deformable net ---------------- */
  var net = { A: 0, V: 0, y: 1, z: 0 };
  (function buildGoal() {
    var g = new T3.Group();
    g.position.set(GX, 0, 0);
    scene.add(g);
    var white = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .28 });
    [-GW / 2, GW / 2].forEach(function (z) {
      var p = new T3.Mesh(new T3.CylinderGeometry(.075, .075, GH, 16), white);
      p.position.set(0, GH / 2, z);
      p.castShadow = true;
      g.add(p);
    });
    var bar = new T3.Mesh(new T3.CylinderGeometry(.075, .075, GW + .15, 16), white);
    bar.rotation.x = Math.PI / 2;
    bar.position.y = GH;
    bar.castShadow = true;
    g.add(bar);

    [-GW / 2, GW / 2].forEach(function (z) {
      var b = new T3.Mesh(new T3.CylinderGeometry(.032, .032, Math.hypot(GD, GH), 8), K.mat(0xdddddd));
      b.position.set(-GD / 2, GH / 2, z);
      b.rotation.z = -Math.atan2(GD, GH);
      g.add(b);
      var gb = new T3.Mesh(new T3.CylinderGeometry(.032, .032, GD, 8), K.mat(0xdddddd));
      gb.rotation.z = Math.PI / 2;
      gb.position.set(-GD / 2, .03, z);
      g.add(gb);
    });
    var tex = K.canvasTex(256, 256, function (c, w) {
      c.clearRect(0, 0, w, w);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 5;
      for (var i = 0; i <= 8; i++) {
        c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke();
        c.beginPath(); c.moveTo(0, i * 32); c.lineTo(256, i * 32); c.stroke();
      }
    });
    tex.wrapS = tex.wrapT = T3.RepeatWrapping;
    function netMat(rx, ry) {
      var t = tex.clone();
      t.needsUpdate = true;
      t.repeat.set(rx, ry);
      return new T3.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .4, side: T3.DoubleSide });
    }
    var backGeo = new T3.PlaneGeometry(GW, Math.hypot(GD, GH), 32, 14);
    var back = new T3.Mesh(backGeo, netMat(GW / .6, Math.hypot(GD, GH) / .6));
    back.position.set(-GD / 2, GH / 2, 0);
    back.rotation.set(0, Math.PI / 2, 0);
    back.rotateX(-Math.atan2(GD, GH));
    g.add(back);
    net.mesh = back;
    net.base = backGeo.attributes.position.array.slice();

    [-1, 1].forEach(function (s) {
      var sh = new T3.Shape();
      sh.moveTo(0, 0); sh.lineTo(-GD, 0); sh.lineTo(0, GH); sh.lineTo(0, 0);
      var side = new T3.Mesh(new T3.ShapeGeometry(sh), netMat(GD / .6, GH / .6));
      side.position.z = s * GW / 2;
      g.add(side);
    });
  })();

  K.onFrame(function (dt, t) {
    net.V += (-58 * net.A - 4.8 * net.V) * dt;
    net.A += net.V * dt;
    var p = net.mesh.geometry.attributes.position, b = net.base, H = Math.hypot(GD, GH), sig2 = 2 * 1.15 * 1.15;
    for (var i = 0; i < p.count; i++) {
      var x = b[i * 3], y = b[i * 3 + 1];
      var wy = (y + H / 2) / H * GH;
      var d2 = (x + net.z) * (x + net.z) + (wy - net.y) * (wy - net.y);
      var edge = Math.min(1, (GW / 2 - Math.abs(x)) / .8) * Math.min(1, (H / 2 - Math.abs(y)) / .5);
      p.array[i * 3 + 2] = -net.A * Math.exp(-d2 / sig2) * Math.max(0, edge) + Math.sin(t * 2.2 + x) * .018;
    }
    p.needsUpdate = true;
  });

  /* target circles in the goal mouth + random Golden 2x Bonus Corner */
  var CORNER_IDXS = [0, 2, 3, 5];
  var goldenTargetIdx = -1;
  var goldBadgeTex = K.canvasTex(256, 96, function (c) {
    c.fillStyle = '#ffd84a';
    c.strokeStyle = '#2b1d40';
    c.lineWidth = 8;
    c.beginPath();
    c.roundRect(10, 12, 236, 72, 36);
    c.fill();
    c.stroke();
    c.font = '900 46px Nunito, Trebuchet MS, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#2b1d40';
    c.fillText('🌟 2×', 128, 50);
  });
  var targets = TARGETS.map(function (tz, i) {
    var g = new T3.Group();
    var ringMat = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, side: T3.DoubleSide, depthTest: false });
    var ring = new T3.Mesh(new T3.RingGeometry(.42, .56, 32), ringMat);
    var fill = new T3.Mesh(
      new T3.CircleGeometry(.42, 32),
      new T3.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .38, side: T3.DoubleSide, depthTest: false })
    );
    var num = K.canvasTex(128, 128, function (c) {
      c.font = '900 84px Nunito, Trebuchet MS, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 10;
      c.strokeStyle = '#2b1d40';
      c.strokeText(i + 1, 64, 70);
      c.fillStyle = '#fff';
      c.fillText(i + 1, 64, 70);
    });
    var lab = new T3.Mesh(new T3.PlaneGeometry(.5, .5), new T3.MeshBasicMaterial({ map: num, transparent: true, depthTest: false }));
    var goldBadge = new T3.Mesh(
      new T3.PlaneGeometry(1.05, .40),
      new T3.MeshBasicMaterial({ map: goldBadgeTex, transparent: true, depthTest: false, side: T3.DoubleSide })
    );
    goldBadge.position.set(0, .74, 0);
    goldBadge.visible = false;
    [ring, fill, lab, goldBadge].forEach(function (m) { m.renderOrder = 8; g.add(m); });
    g.rotation.y = Math.PI / 2;
    g.position.set(GX + .05, tz[1], -tz[0]);
    g.visible = false;
    scene.add(g);
    g.userData = { i: i, fill: fill, ring: ring, goldBadge: goldBadge };
    return g;
  });
  K.onFrame(function (dt, t) {
    targets.forEach(function (g, i) {
      if (g.visible) {
        var isGold = (i === goldenTargetIdx);
        var s = 1 + (isGold ? .12 : .08) * Math.sin(t * (isGold ? 7 : 5) + i);
        g.scale.setScalar(s * (g.userData.hot ? 1.28 : (isGold ? 1.16 : 1)));
        g.userData.fill.material.color.setHex(isGold ? 0xffb320 : 0xffd84a);
        g.userData.fill.material.opacity = g.userData.hot ? .86 : (isGold ? .68 : .38);
        g.userData.ring.material.color.setHex(isGold ? 0xffd84a : 0xffffff);
        g.userData.goldBadge.visible = isGold;
      }
    });
  });

  /* ---------------- scoreboard screen (on the world's scoreboard) ---------------- */
  var board = null;
  function boardDraw() {
    if (!board) return;
    var c = board.ctx, w = 512, h = 232;
    c.fillStyle = '#2b1d40';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffd84a';
    c.font = '900 34px Nunito, Trebuchet MS, sans-serif';
    c.textAlign = 'center';
    c.fillText('⚽ PENALTIES', w / 2, 40);
    TEAMS.forEach(function (t, i) {
      var x = (i + .5) * w / TEAMS.length;
      c.fillStyle = t.c;
      c.font = '900 26px Nunito, Trebuchet MS, sans-serif';
      c.fillText(t.name, x, 100);
      c.fillStyle = '#fff';
      c.font = '900 64px Nunito, Trebuchet MS, sans-serif';
      c.fillText(t.score, x, 170);
      c.fillStyle = 'rgba(255,255,255,.65)';
      c.font = '700 20px Nunito, Trebuchet MS, sans-serif';
      c.fillText(t.kicks + '/' + KICKS, x, 205);
    });
    board.tex.needsUpdate = true;
  }
  function makeBoard(pos) {
    var cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 232;
    board = { ctx: cv.getContext('2d'), tex: new T3.CanvasTexture(cv) };
    board.tex.colorSpace = T3.SRGBColorSpace;
    var m = new T3.Mesh(new T3.PlaneGeometry(4.4, 2), new T3.MeshBasicMaterial({ map: board.tex }));
    m.position.copy(pos);
    scene.add(m);
    boardDraw();
  }

  /* ---------------- crowd on the stands with rolling Mexican Wave ---------------- */
  var crowdHype = 0;
  function fillStands(stands) {
    if (!stands || !stands.length) {
      stands = [{ x: GX + 5, z: -13, r: 0 }, { x: GX + 5, z: 13, r: 180 }];
    }
    var bodyG = new T3.CapsuleGeometry(.19, .28, 4, 8), headG = new T3.SphereGeometry(.16, 12, 8);
    var capG = new T3.SphereGeometry(.168, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    var armG = new T3.CapsuleGeometry(.055, .20, 4, 6);
    var cols = [0xff5fa2, 0x4f9dff, 0xffb320, 0x2fc58a, 0x9b7bff, 0xff9f68, 0xffffff];
    var skin = [0xffd9b8, 0xf1c39b, 0xc98d63, 0x8d5a3b];
    var spots = [];
    stands.forEach(function (s) {
      for (var r = 0; r < 4; r++) {
        for (var i = 0; i < 10; i++) {
          if (Math.random() < .14) continue;
          spots.push({
            x: s.x - 3.6 + i * .8 + rnd(-.1, .1),
            y: .55 * (r + 1) + .32,
            z: s.z + (s.r === 180 ? -1 : 1) * (1.5 - r),
            ph: rnd(0, 6),
            sp: rnd(5, 9),
            colIdx: i
          });
        }
      }
    });
    var fanMat = new T3.MeshStandardMaterial({ roughness: 0.58, metalness: 0.02 });
    var body = new T3.InstancedMesh(bodyG, fanMat, spots.length);
    var head = new T3.InstancedMesh(headG, fanMat, spots.length);
    var caps = new T3.InstancedMesh(capG, fanMat, spots.length);
    var armL = new T3.InstancedMesh(armG, fanMat, spots.length);
    var armR = new T3.InstancedMesh(armG, fanMat, spots.length);
    var c = new T3.Color();
    spots.forEach(function (s, i) {
      var shirtCol = cols[i % cols.length];
      var capCol = cols[(i + 2) % cols.length];
      body.setColorAt(i, c.setHex(shirtCol));
      head.setColorAt(i, c.setHex(skin[(i * 3) % skin.length]));
      caps.setColorAt(i, c.setHex(capCol));
      armL.setColorAt(i, c.setHex(shirtCol));
      armR.setColorAt(i, c.setHex(shirtCol));
    });
    [body, head, caps, armL, armR].forEach(function (im) {
      if (im.computeBoundingSphere) im.computeBoundingSphere();
      scene.add(im);
    });
    body.castShadow = true;
    var m4 = new T3.Matrix4(), qA = new T3.Quaternion(), vP = new T3.Vector3(), vS = new T3.Vector3(1, 1, 1), zAx = new T3.Vector3(0, 0, 1);
    K.onFrame(function (dt, t) {
      crowdHype = Math.max(.12, crowdHype - dt * .24);
      spots.forEach(function (s, i) {
        var wave = Math.max(0, Math.sin(t * 3.8 - s.x * .48 - s.z * .2)) * (.16 + crowdHype * .28);
        var hop = Math.max(0, Math.sin(t * s.sp * (.5 + crowdHype * .7) + s.ph)) * (.04 + crowdHype * .28);
        var j = wave + hop;
        m4.makeTranslation(s.x, s.y + j, s.z);
        body.setMatrixAt(i, m4);
        m4.makeTranslation(s.x, s.y + j + .41, s.z);
        head.setMatrixAt(i, m4);
        m4.makeTranslation(s.x, s.y + j + .43, s.z);
        caps.setMatrixAt(i, m4);
        var cheerAng = 0.45 + (wave + crowdHype) * 1.45 + Math.sin(t * 7 + s.ph) * 0.25;
        qA.setFromAxisAngle(zAx, cheerAng);
        m4.compose(vP.set(s.x - 0.23, s.y + j + 0.16, s.z), qA, vS);
        armL.setMatrixAt(i, m4);
        qA.setFromAxisAngle(zAx, -cheerAng);
        m4.compose(vP.set(s.x + 0.23, s.y + j + 0.16, s.z), qA, vS);
        armR.setMatrixAt(i, m4);
      });
      body.instanceMatrix.needsUpdate = true;
      head.instanceMatrix.needsUpdate = true;
      caps.instanceMatrix.needsUpdate = true;
      armL.instanceMatrix.needsUpdate = true;
      armR.instanceMatrix.needsUpdate = true;
    });
  }

  /* ---------------- ball + 3D flight spin trail ---------------- */
  var ball = new T3.Group();
  scene.add(ball);
  (function makeBall() {
    var tex = K.canvasTex(256, 128, function (c, w, h) {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2b1d40';
      for (var i = 0; i < 10; i++) {
        var x = (i % 5) * 52 + (i < 5 ? 10 : 36), y = i < 5 ? 34 : 92;
        c.beginPath();
        for (var k = 0; k < 5; k++) {
          var a = k / 5 * Math.PI * 2 - Math.PI / 2;
          c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
        }
        c.fill();
      }
    });
    var m = new T3.Mesh(new T3.SphereGeometry(.11, 24, 16), new T3.MeshLambertMaterial({ map: tex }));
    m.castShadow = true;
    ball.add(m);
    ball.userData.mesh = m;
  })();
  K.tryGLB(K.ROOT + 'assets/3d/items/soccer-ball.glb').then(function (g) {
    if (!g) return;
    ball.remove(ball.userData.mesh);
    var m = K.fitModel(g.scene, .22);
    m.position.y -= .11;
    ball.add(m);
    ball.userData.mesh = m;
  });

  var ballTrailRings = [];
  var trailRingGeo = new T3.TorusGeometry(.13, .022, 8, 18);
  function spawnBallTrailRing(pos, colHex) {
    var mat = new T3.MeshBasicMaterial({ color: colHex || 0xffd84a, transparent: true, opacity: .78 });
    var m = new T3.Mesh(trailRingGeo, mat);
    m.position.copy(pos);
    m.rotation.y = Math.PI / 2;
    scene.add(m);
    ballTrailRings.push({ mesh: m, mat: mat, life: 0, maxLife: .38 });
  }
  function clearBallTrail() {
    while (ballTrailRings.length) {
      scene.remove(ballTrailRings.pop().mesh);
    }
  }

  function resetBall() {
    ball.position.set(SPOT, .11, 0);
    ball.rotation.set(0, 0, 0);
    ballFly = null;
    ballPhys = null;
    ballHeldByKeeper = false;
    clearBallTrail();
  }

  var ballFly = null, ballPhys = null, ballHeldByKeeper = false, trailTimer = 0;
  var _handLPos = new T3.Vector3(), _handRPos = new T3.Vector3();
  K.onFrame(function (dt) {
    if (ballHeldByKeeper && keeper && keeper.hands && keeper.hands.length === 2) {
      keeper.root.updateMatrixWorld(true);
      keeper.hands[0].getWorldPosition(_handLPos);
      keeper.hands[1].getWorldPosition(_handRPos);
      ball.position.lerpVectors(_handLPos, _handRPos, 0.5);
      ball.position.x += 0.08;
      ball.position.y = Math.max(0.13, ball.position.y);
    }
    for (var i = ballTrailRings.length - 1; i >= 0; i--) {
      var tr = ballTrailRings[i];
      tr.life += dt;
      var tu = tr.life / tr.maxLife;
      tr.mesh.scale.setScalar(1 + tu * .9);
      tr.mat.opacity = Math.max(0, .78 * (1 - tu));
      if (tr.life >= tr.maxLife) {
        scene.remove(tr.mesh);
        ballTrailRings.splice(i, 1);
      }
    }

    if (ballFly) {
      ballFly.t += dt;
      var u = clamp(ballFly.t / ballFly.dur, 0, 1);
      var p = ballFly.from.clone().lerp(ballFly.to, u);
      p.y += Math.sin(u * Math.PI) * ballFly.arc;
      p.z += Math.sin(u * Math.PI) * ballFly.curve;
      ball.position.copy(p);
      ball.rotation.z += dt * 20;
      ball.rotation.x += dt * 11;

      trailTimer += dt;
      if (trailTimer >= 0.028) {
        trailTimer = 0;
        spawnBallTrailRing(p, ballFly.colHex || 0xffd84a);
        K.fx.puff(p.clone(), 1, { color: 0xffffff, size: .24, life: .32, opacity: .55 });
      }
      if (u >= 1) {
        var f = ballFly.done;
        ballFly = null;
        if (f) f();
      }
    }
    if (ballPhys) {
      var b = ballPhys;
      b.v.y -= 12 * dt;
      b.v.multiplyScalar(1 - .6 * dt);
      ball.position.addScaledVector(b.v, dt);
      if (ball.position.y < .11) {
        ball.position.y = .11;
        if (Math.abs(b.v.y) > 1) {
          b.v.y = -b.v.y * .5;
          K.sfx('thud', .4);
        } else b.v.y = 0;
        b.v.x *= .9;
        b.v.z *= .9;
      }
      if (b.inGoal) {
        ball.position.x = Math.max(GX - GD + .15, Math.min(GX - .15, ball.position.x));
        ball.position.z = clamp(ball.position.z, -GW / 2 + .15, GW / 2 - .15);
      }
      ball.rotation.z -= b.v.x * dt * 8;
    }
  });

  /* ---------------- 3D Active Turn Ring & Arrow ---------------- */
  var turnMarker = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(
      new T3.TorusGeometry(.78, .07, 12, 32),
      new T3.MeshBasicMaterial({ color: 0x2fc58a })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = .12;
    g.add(ring);

    var cone = new T3.Mesh(
      new T3.ConeGeometry(.24, .44, 16),
      new T3.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffa000, emissiveIntensity: .35, roughness: .25 })
    );
    cone.rotation.x = Math.PI;
    cone.position.y = 2.4;
    g.add(cone);

    g.visible = false;
    scene.add(g);
    K.onFrame(function (dt, t) {
      if (!g.visible) return;
      ring.scale.setScalar(1 + Math.sin(t * 6) * .08);
      // Hide floating overhead cone during close broadcast shots so it never photobombs the top edge!
      cone.visible = !/question|aim|kick|walk/.test(phase);
      cone.position.y = 2.35 + Math.sin(t * 5.5) * .16;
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

  /* ---------------- characters ---------------- */
  var chars = [], teamRings = [], keeper = null;
  function lineupSpot(i) { return V(-3.4 + i * 1.55, 0, 8.2); }
  function kickerReadySpot() { return V(SPOT + 2.45, 0, 1.05); }
  function holderize(ch, pos) {
    var h = new T3.Group();
    h.add(ch.root);
    scene.add(h);
    ch.holder = h;
    h.position.copy(pos);
    return h;
  }
  function syncCharactersForTeamCount() {
    TEAMS = ALL_TEAMS.slice(0, nTeams);
    chars.forEach(function (ch, i) {
      var vis = i < nTeams;
      ch.holder.visible = vis;
      if (teamRings[i]) teamRings[i].visible = vis;
      if (vis) {
        var sp = (phase === 'title' && i === 0) ? kickerReadySpot() : lineupSpot(i);
        ch.holder.position.copy(sp);
        ch.holder.rotation.set(0, 0, 0);
        ch.root.rotation.set(0, (phase === 'title' && i === 0) ? (-Math.PI / 2 - 0.22) : Math.atan2(SPOT - sp.x, -sp.z), 0);
        if (teamRings[i]) teamRings[i].position.copy(sp).setY(.035);
      }
    });
    boardDraw();
  }
  K.onFrame(function (dt, t) {
    var showLabels = phase === 'turn';
    chars.forEach(function (c, i) {
      var pace = c._pace || 1;
      c.update(dt * pace);
      if (c.label) c.label.visible = showLabels && i < nTeams;
      // Subtle grounded weight-shift bounce for waiting sideline kids (no robotic stillness)
      if (i < nTeams && (phase === 'question' || phase === 'aim') && i !== active) {
        c.holder.position.y = Math.max(0, Math.sin(t * 2.2 * pace + (c._phase || i)) * 0.03);
      }
    });
    if (keeper) {
      keeper.update(dt * (keeper._pace || 1));
      if (keeper.label) keeper.label.visible = /turn|question|aim/.test(phase);
      // Keeper stays alert on the goal line shifting lightly side-to-side during question & aim
      if (phase === 'question' || phase === 'aim') {
        var sway = Math.sin(t * 2.15 + 0.4) * (phase === 'aim' ? 0.52 : 0.34);
        keeper.holder.position.x = GX + 0.72;
        keeper.holder.position.z = lerp(keeper.holder.position.z, sway, Math.min(1, dt * 6));
        keeper.holder.position.y = Math.abs(Math.sin(t * 4.3)) * 0.025;
        keeper.holder.rotation.set(0, 0, 0);
        keeper.root.rotation.y = Math.PI / 2 + Math.atan2(ball.position.z - keeper.holder.position.z, ball.position.x - keeper.holder.position.x) * 0.35;
      }
    }
  });

  /* ---------------- camera ---------------- */
  function fov(f) {
    if (K.camera.fov !== f) {
      K.camera.fov = f;
      K.camera.updateProjectionMatrix();
    }
  }
  function shot(name, extra) {
    K.cam.follow = null;
    var isPortrait = (K.camera.aspect || 1.5) < 0.9;
    fov(/question|aim|ball|run|goalcam|replaycam|celebrate/.test(name) ? (isPortrait ? 43 : 34) : (isPortrait ? 45 : 38));
    if (name === 'title') {
      K.cam.follow = function () {
        var a = K.now * .12;
        K.cam.tPos.set(SPOT + 7.2 + Math.sin(a) * 1.4, 3.15, 3.2 + Math.cos(a) * 0.95);
        K.cam.tLook.set(GX + 3.2, 0.22, 0.05);
      };
      K.cam.k = 1.8;
    }
    if (name === 'lineup') K.cam.set(V(SPOT + 6.4, 2.1, 4.8), V(SPOT - 1.4, 0.95, 0.6), 2.8);
    if (name === 'question') {
      // Broadcast over-the-shoulder duel: active kicker full-body in right foreground, ball on spot, keeper & goal clearly above bottom-30% .qcard
      if (isPortrait) {
        K.cam.set(V(SPOT + 7.35, 2.18, 1.45), V(GX + 1.4, 0.35, 0.12), 2.8);
      } else {
        K.cam.set(V(SPOT + 6.75, 1.98, 3.65), V(GX + 4.8, 0.58, 0.10), 2.8);
      }
    }
    if (name === 'aim') {
      // Classic behind-the-kicker penalty broadcast angle showing full kicker, ball, keeper & all 6 goal targets
      if (isPortrait) {
        K.cam.set(V(SPOT + 7.15, 2.14, 0.28), V(GX + 1.0, 0.52, 0), 2.8);
      } else {
        K.cam.set(V(SPOT + 6.55, 2.02, 0.42), V(GX + 1.5, 0.72, 0), 2.8);
      }
    }
    if (name === 'run') {
      fov(33);
      K.cam.set(V(SPOT + 4.85, 1.48, 2.35), V(GX + 3.2, 0.92, 0), 3.4);
    }
    if (name === 'ball') {
      fov(33);
      K.cam.k = 4.4;
      K.cam.follow = function () {
        var p = ball.position;
        K.cam.tPos.set(Math.max(GX + 5.6, p.x + 4.6), 1.58, p.z * .38 + 1.15);
        K.cam.tLook.set(GX, 1.05, p.z * .52);
      };
    }
    if (name === 'goalcam') {
      fov(32);
      K.cam.set(V(GX + 5.2, 1.42, 4.5), V(GX - .45, 1.05, (extra || 0) * 0.65), 3.4);
    }
    if (name === 'replaycam') {
      fov(32);
      // Dramatic second-camera angle from the opposite front corner of the six-yard box
      var sideZ = (extra || 0) >= 0 ? -5.4 : 5.4;
      K.cam.set(V(GX + 4.1, 1.38, sideZ), V(GX - .3, 1.08, (extra || 0) * .5), 4.4);
    }
    if (name === 'celebrate') {
      fov(34);
      K.cam.follow = function () {
        var c = extra.holder.position;
        K.cam.tPos.set(c.x + 2.6, 1.52, c.z + 2.6);
        K.cam.tLook.set(c.x, 0.96, c.z);
      };
      K.cam.k = 2.8;
    }
    if (name === 'podium') {
      fov(36);
      K.cam.follow = function () {
        var a = Math.sin(K.now * .3) * .45;
        K.cam.tPos.set(SPOT + 6.4, 3.2, a * 1.5);
        K.cam.tLook.set(SPOT - 1.2, .45, 0);
      };
      K.cam.k = 2.2;
    }
  }

  /* ---------------- 3-step How to Play Modal ---------------- */
  var HOWTO_STEPS = [
    { ico: '🎤', c: '#ff5fa2', t: '1. Answer the Question', s: 'Listen and tap the right answer to earn your penalty kick!' },
    { ico: '🎯', c: '#4f9dff', t: '2. Pull Back & Release!', s: 'Hold the slingshot ball stick, pull back to aim into the green zone, then LET GO to shoot!' },
    { ico: '⚽', c: '#2fc58a', t: '3. Shoot Past the Keeper!', s: 'Score into the rippling net and watch the slow-mo goal replay!' }
  ];
  function openHowTo(onClose) {
    var existing = document.querySelector('.pn-howto-modal');
    if (existing) existing.remove();
    var modal = K.ui.add(K.el('div', 'pn-howto-modal'));
    var card = K.el('div', 'pn-howto-card');
    card.innerHTML = '<h2 class="pn-howto-title">⚽ How to Play Penalty Shootout 3D</h2>';
    var grid = K.el('div', 'pn-steps');
    HOWTO_STEPS.forEach(function (st, idx) {
      var box = K.el('div', 'pn-step');
      box.style.setProperty('--sc', st.c);
      box.innerHTML =
        '<span class="pn-step-num">' + (idx + 1) + '</span>' +
        '<div class="pn-step-ico">' + st.ico + '</div>' +
        '<b>' + st.t + '</b>' +
        '<p>' + st.s + '</p>';
      var sayBtn = K.el('button', 'pn-step-say', '🔊 Listen');
      sayBtn.onclick = function () { K.sfx('hello'); K.say(st.s); };
      box.appendChild(sayBtn);
      grid.appendChild(box);
    });
    card.appendChild(grid);

    var gotIt = K.el('button', 'btn green', '👍 Got it! Kick Off!');
    gotIt.onclick = function () {
      try { localStorage.setItem('eaa_howto_penalty3d_v1', '1'); } catch (e) {}
      modal.remove();
      if (typeof onClose === 'function') onClose();
    };
    card.appendChild(gotIt);
    modal.appendChild(card);
    K.say('How to play Penalty Shootout! Step 1: Answer the question. Step 2: Aim at the goal. Step 3: Shoot past the keeper to score!');
  }

  function addHelpTopButton() {
    var top = document.querySelector('.topbtns');
    if (!top || top.querySelector('.pn-help-ibtn')) return;
    var helpBtn = K.el('button', 'ibtn pn-help-ibtn', '❓');
    helpBtn.title = 'How to Play';
    helpBtn.onclick = function () { openHowTo(); };
    top.insertBefore(helpBtn, top.firstChild);
  }

  /* ---------------- HUD: turn banner & live shootout scorecard ---------------- */
  var hud, active = 0, round = 1, phase = 'loading', demoTurn = 0, DEMO_WRONG = [2, 6];
  var turnBannerEl = null, liveBoardEl = null;
  var fpsAvg = 60;
  K.onFrame(function (dt) {
    if (dt > 0.0005 && dt < 0.5) fpsAvg = fpsAvg * 0.92 + (1 / dt) * 0.08;
  });
  window.__penalty3d = {
    openHowTo: openHowTo,
    getFps: function () { return Math.round(fpsAvg); },
    startNow: function () {
      if (phase === 'title') {
        K.cls.assign(TEAMS);
        start();
      }
    },
    captureShot: function (mode) {
      if (phase === 'title') { K.cls.assign(TEAMS); start(); }
      var ch = chars[active] || chars[0], team = TEAMS[active] || TEAMS[0];
      if (!ch || !team) return;
      hideAim();
      K.ui.clear(); K.ui.topButtons(); addHelpTopButton();
      hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' ⚽'; });
      hud.refresh(active);
      turnBannerEl = K.ui.add(K.el('div', 'pn-turn-banner'));
      liveBoardEl = K.ui.add(K.el('div', 'pn-live-board'));
      updateLiveScoreUI(active);
      resetBall();
      keeperHome();
      ch.holder.position.copy(kickerReadySpot());
      ch.holder.rotation.set(0, 0, 0);
      ch.root.rotation.set(0, -Math.PI / 2 - 0.18, 0);
      if (ch.playClip) ch.playClip('SoccerReady', { fade: 0.05 });
      if (mode === 'question') {
        phase = 'question'; window.__k3phase = 'question';
        updateTurnUI(active, 'Kick 1 of ' + KICKS + ' · Answer right to shoot!');
        shot('question'); K.cam.snap();
        K.ui.ask(QS.next(), team, { prompt: 'answer right to take the penalty kick!', onAnswer: function () {} });
      } else if (mode === 'aim') {
        phase = 'aim'; window.__k3phase = 'aim';
        aim(ch, team);
        showAim(-0.42, 0.72);
        K.cam.snap();
      } else if (mode === 'timing') {
        phase = 'aim'; window.__k3phase = 'aim';
        goldenTargetIdx = 0;
        ch.holder.position.set(SPOT + 2.25, 0, .88);
        ch.root.rotation.set(0, -Math.PI / 2 - .28, 0);
        targets.forEach(function (tg, ti) { tg.visible = true; tg.userData.hot = (ti === 0); });
        shot('aim');
        if (K.cam.follow) K.cam.follow(0);
        K.cam.snap();
        openStrikeTimingBar(ch, team, 0, { noAuto: true });
      } else if (mode === 'kick') {
        phase = 'kick'; window.__k3phase = 'kick';
        updateTurnUI(active, 'SHOOT!');
        ch.holder.position.set(SPOT + 0.48, 0, 0.22);
        ch.root.rotation.set(0, -Math.PI / 2 - 0.14, 0);
        if (ch.playClip) ch.playClip('SoccerKick', { once: true, speed: 1.35, fade: 0, restart: true });
        if (K._step) K._step(0.21);
        shot('run'); K.cam.snap();
      } else if (mode === 'goal') {
        phase = 'kick'; window.__k3phase = 'kick';
        var s = { z: -2.4, y: 1.72, power: 0.76 };
        var d = { outcome: 'goal', target: V(GX - 0.2, 1.72, -2.4), keeperZ: 1.8 };
        ch.holder.position.set(SPOT + 0.48, 0, 0.22);
        ch.root.rotation.set(0, -Math.PI / 2 - 0.14, 0);
        keeperDive(1.8, 1.0, 0.55, true);
        if (K._step) K._step(0.45);
        ball.position.copy(d.target);
        net.y = d.target.y; net.z = d.target.z; net.A = 0.78; net.V = 6;
        shot('goalcam', d.target.z); K.cam.snap();
        K.ui.big('🌟 TOP CORNER GOAL!', 5, true);
      } else if (mode === 'save') {
        phase = 'kick'; window.__k3phase = 'kick';
        var d2 = { outcome: 'save', soft: false, target: V(GX - 0.1, 1.15, -2.1), keeperZ: -2.1 };
        ch.holder.position.set(SPOT + 0.48, 0, 0.22);
        keeperDive(-2.1, 1.15, 0.55, true);
        if (K._step) K._step(0.48);
        ballHeldByKeeper = true;
        if (K._step) K._step(0.04);
        shot('goalcam', d2.target.z); K.cam.snap();
        K.ui.big('🧤 GREAT SAVE!', 5, true);
      }
    }
  };

  function updateTurnUI(ti, msg) {
    turnMarker.set(ti);
    if (!turnBannerEl) return;
    if (ti < 0 || ti >= nTeams) {
      turnBannerEl.style.display = 'none';
      return;
    }
    var t = TEAMS[ti];
    turnBannerEl.style.display = 'inline-flex';
    turnBannerEl.style.setProperty('--c', t.c);
    turnBannerEl.innerHTML =
      '<span class="pn-turn-dot"></span>' +
      '<span>⚽ Team ' + t.name + '\'s Kick · ' + (msg || ('Kick ' + round + ' of ' + KICKS)) + '</span>';
  }

  function renderKickDots(t) {
    var html = '';
    for (var k = 0; k < KICKS; k++) {
      var res = t.history[k];
      if (res === 'goal') html += '<span class="pn-kdot goal">⚽</span>';
      else if (res) html += '<span class="pn-kdot miss">✕</span>';
      else html += '<span class="pn-kdot">·</span>';
    }
    return html;
  }

  function updateLiveScoreUI(activeTi) {
    if (!liveBoardEl) return;
    var rows = TEAMS.map(function (t, i) {
      return '<div class="pn-live-row' + (i === activeTi ? ' on' : '') + '" style="--c:' + t.c + '">' +
        '<b>' + t.name + '</b>' +
        '<div class="pn-kdots">' + renderKickDots(t) + '</div>' +
        '<span>' + t.score + '</span>' +
      '</div>';
    }).join('');
    liveBoardEl.innerHTML = '<div class="pn-live-head">⚽ Shootout (' + round + '/' + KICKS + ')</div>' + rows;
  }

  /* ---------------- flow ---------------- */
  function title() {
    phase = 'title';
    window.__k3phase = 'title';
    podiumGroup.visible = false;
    syncCharactersForTeamCount();
    shot('title');
    K.cam.snap();

    K.ui.clear();
    var box = K.ui.add(K.el('div', 'endbox'));
    box.innerHTML =
      '<img class="logo" src="art/logo.png" alt="Penalty Shootout 3D" onerror="this.remove()">' +
      '<div class="say" style="--c:#2fc58a;font-size:1.45rem">⚽ Penalty Shootout — answer right, aim at the goal, and SHOOT!</div>';

    // Quick Setup Row: Teams (2..4) and Kicks per team (2..5)
    var setup = K.el('div', 'pn-setup');
    var teamGrp = K.el('div', 'pn-setup-grp', '<span>👥 Teams:</span>');
    [2, 3, 4].forEach(function (cnt) {
      var b = K.el('button', 'pn-pill' + (cnt === nTeams ? ' on' : ''), String(cnt));
      b.onclick = function () {
        nTeams = cnt;
        syncCharactersForTeamCount();
        teamGrp.querySelectorAll('.pn-pill').forEach(function (el) { el.classList.remove('on'); });
        b.classList.add('on');
        box.querySelectorAll('.setpick, .clsbox').forEach(function (el) { el.remove(); });
        K.cls.setupRow(box, nTeams);
      };
      teamGrp.appendChild(b);
    });

    var kickGrp = K.el('div', 'pn-setup-grp', '<span>⚽ Kicks:</span>');
    [2, 3, 5].forEach(function (kc) {
      var b = K.el('button', 'pn-pill' + (kc === KICKS ? ' on' : ''), kc + ' kicks');
      b.onclick = function () {
        KICKS = kc;
        boardDraw();
        kickGrp.querySelectorAll('.pn-pill').forEach(function (el) { el.classList.remove('on'); });
        b.classList.add('on');
      };
      kickGrp.appendChild(b);
    });
    setup.appendChild(teamGrp);
    setup.appendChild(kickGrp);
    box.appendChild(setup);

    var rows = K.el('div', 'rows');
    var howBtn = K.el('button', 'btn soft', '❓ How to Play');
    howBtn.onclick = function () { openHowTo(); };
    var go = K.el('button', 'btn green', '▶ Kick Off!');
    go.onclick = function () {
      K.audio();
      K.loadSounds(['hello', 'correct', 'wrong', 'whistle', 'kick', 'goal', 'save', 'post', 'boo', 'win', 'whoosh', 'thud']);
      K.cls.assign(TEAMS);
      start();
    };
    var qp = K.el('button', 'btn k3-quickplay-btn', '⚡ Quick Play');
    qp.type = 'button';
    qp.title = 'Skip flashcards & jump straight into Round 1 with the active question pack';
    qp.onclick = function () {
      if (K.gm) K.gm.remDone = true;
      go.onclick();
    };
    rows.appendChild(howBtn);
    rows.appendChild(go);
    rows.appendChild(qp);
    box.appendChild(rows);
    K.cls.setupRow(box, nTeams);
    K.ui.topButtons();
    addHelpTopButton();

    chars.slice(0, nTeams).forEach(function (c, i) {
      K.after(.35 + i * .4, function () {
        if (phase === 'title') {
          c.setState('hello');
          K.after(1.3, function () { if (phase === 'title') c.setState('idle'); });
        }
      });
    });

    var seenHowTo = false;
    try { seenHowTo = localStorage.getItem('eaa_howto_penalty3d_v1') === '1'; } catch (e) {}
    if (K.Q.has('howto') || (!seenHowTo && !K.DEMO && !K.CAPTURE)) {
      K.after(.35, function () { if (phase === 'title') openHowTo(); });
    }
    if (K.DEMO) K.after(2.0, function () { if (phase === 'title') go.onclick(); });
  }

  function start() {
    K.ui.clear();
    K.ui.topButtons();
    addHelpTopButton();
    hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' ⚽'; });
    hud.refresh(-1);
    turnBannerEl = K.ui.add(K.el('div', 'pn-turn-banner'));
    turnBannerEl.style.display = 'none';
    liveBoardEl = K.ui.add(K.el('div', 'pn-live-board'));
    updateLiveScoreUI(-1);

    phase = 'intro';
    window.__k3phase = 'intro';
    K.sfx('whistle');
    K.sfx('whoosh');
    K.cam.set(V(GX + 16, 7, 14), V(GX, 1, 0), 1.2);
    K.after(1.6, function () { active = 0; turn(); });
  }

  function turn() {
    phase = 'turn';
    window.__k3phase = 'turn';
    hud.refresh(active);
    boardDraw();
    updateTurnUI(active, 'Kick ' + round + ' of ' + KICKS + ' · Answer right to shoot!');
    updateLiveScoreUI(active);

    var ch = chars[active], team = TEAMS[active];
    keeperHome();
    if (keeper.playClip) keeper.playClip('KeeperReady', { fade: 0.14 });
    else keeper.setState('keeper');

    // Step active kicker up to the penalty arc so both kicker + ball + keeper share the broadcast frame!
    var from = ch.holder.position.clone(), to = kickerReadySpot(), stepT = 0, stepDur = 0.72;
    if (ch.playClip) ch.playClip('SprintRun', { speed: 1.05, fade: 0.12 });
    else ch.setState('run');
    shot('question');
    K.sfx('hello');

    var stepFn = K.onFrame(function (dt) {
      stepT += dt;
      var u = clamp(stepT / stepDur, 0, 1);
      ch.holder.position.lerpVectors(from, to, K.ease(u));
      turnMarker.set(active);
      var dir = to.clone().sub(from);
      if (dir.lengthSq() > 0.01) ch.root.rotation.y = Math.atan2(dir.x, dir.z);
      if (u >= 1) {
        K.offFrame(stepFn);
        ch.root.rotation.y = -Math.PI / 2 - 0.26;
        if (ch.playClip) ch.playClip('SoccerReady', { fade: 0.16 });
        else ch.setState('idle');
        phase = 'question';
        window.__k3phase = 'question';
        shot('question');
        demoTurn++;
        K.ui.ask(QS.next(), team, {
          prompt: 'answer right to take the penalty kick!',
          demoRight: DEMO_WRONG.indexOf(demoTurn) < 0,
          onAnswer: function (ok) {
            if (!ok) return noKick(ch, team);
            K.sfx('correct');
            K.fx.burst(ch.holder.position.clone().add(V(0, 1.2, 0)), 18, { color: [team.hex, 0xffd84a], speed: 4, size: .14, life: .55 });
            walkToBall(ch, function () { aim(ch, team); });
          }
        });
      }
    });
  }

  /* wrong answer: no kick at all, the turn passes on */
  function noKick(ch, team) {
    phase = 'oops';
    window.__k3phase = 'oops';
    team.kicks++;
    team.history.push('miss');
    boardDraw();
    updateLiveScoreUI(active);
    ch.playClip ? ch.playClip('HandsHead', { fade: 0.16 }) : ch.setState('headhands');
    keeper.playClip ? keeper.playClip('TugWin', { fade: 0.16 }) : keeper.setState('cheer');
    K.sfx('wrong');
    K.ui.big('No kick this turn!', 1.25, true);
    K.ui.toast('Good try! Next team steps up to the spot.', 1.8, team.c);
    K.after(1.9, next);
  }

  function walkToBall(ch, done) {
    phase = 'walk';
    window.__k3phase = 'walk';
    // Short confident settle into aiming stance behind the penalty spot
    var from = ch.holder.position.clone(), to = V(SPOT + 2.25, 0, .88), t = 0, dur = .36;
    var fn = K.onFrame(function (dt) {
      t += dt;
      var u = clamp(t / dur, 0, 1);
      ch.holder.position.lerpVectors(from, to, K.ease(u));
      turnMarker.set(active);
      ch.root.rotation.y = lerp(ch.root.rotation.y, -Math.PI / 2 - .28, Math.min(1, dt * 10));
      if (u >= 1) {
        K.offFrame(fn);
        if (ch.playClip) ch.playClip('SoccerReady', { fade: 0.15 });
        else ch.setState('idle');
        ch.root.rotation.y = -Math.PI / 2 - .28;
        done();
      }
    });
    shot('aim');
  }

  /* ---- aiming: pull back and let go, OR tap one of the 6 target zones ---- */
  var aimArrow = (function () {
    var g = new T3.Group(), m = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthTest: false });
    var shaft = new T3.Mesh(new T3.BoxGeometry(1, .03, .16), m);
    shaft.position.x = -.5;
    g.add(shaft);
    var head = new T3.Mesh(new T3.ConeGeometry(.22, .45, 3), m);
    head.rotation.z = Math.PI / 2;
    head.rotation.x = Math.PI / 2;
    g.add(head);
    g.children.forEach(function (c) { c.renderOrder = 9; });
    g.visible = false;
    scene.add(g);
    g.userData.m = m;
    return g;
  })();

  var reticle = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(new T3.RingGeometry(.28, .38, 32), new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide, depthTest: false }));
    var dot = new T3.Mesh(new T3.CircleGeometry(.08, 16), new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide, depthTest: false }));
    ring.renderOrder = dot.renderOrder = 9;
    g.add(ring);
    g.add(dot);
    g.rotation.y = Math.PI / 2;
    g.visible = false;
    scene.add(g);
    g.userData.ring = ring;
    return g;
  })();

  var SOFT = .38, STRONG = .82;
  function shotFrom(angle, power) {
    var z = -(angle / (Math.PI / 4)) * 4.55;
    var y = .22 + power * 1.82 + Math.max(0, power - STRONG) * 15.5;
    return { z: z, y: y, power: power };
  }
  function zoneColor(p) { return p < SOFT ? 0x8fc3ff : p <= STRONG ? 0x34c991 : 0xff5f5f; }
  function zoneText(p) { return p < SOFT ? 'Too soft' : p <= STRONG ? '⚡ Sweet Power!' : '🔥 Over the bar!'; }
  var WARMUP_RETICLE = K.Q.get('warmup') === '1';
  function showAim(angle, power) {
    var s = shotFrom(angle, power), col = zoneColor(power);
    aimArrow.visible = true;
    aimArrow.position.set(SPOT - .18, .06, 0);
    aimArrow.rotation.y = Math.atan2(-s.z, GX - SPOT);
    // Single short honest muzzle/kick pointer (0.65m..1.60m — never a full-pitch cheat line!)
    aimArrow.scale.set(.65 + power * .95, 1, 1);
    aimArrow.userData.m.color.setHex(col);
    if (GQC && GQC.Juice) GQC.Juice.setPullTension(ball, power * 0.9);
    reticle.visible = WARMUP_RETICLE;
    if (WARMUP_RETICLE) {
      reticle.position.set(GX + .06, Math.min(s.y, GH + .9), s.z);
      reticle.userData.ring.material.color.setHex(col);
    }
    if (meter) {
      meter.fill.style.height = (power * 100) + '%';
      meter.fill.style.background = '#' + col.toString(16).padStart(6, '0');
      meter.lab.textContent = zoneText(power);
    }
  }
  function hideAim() {
    aimArrow.visible = false;
    reticle.visible = false;
    targets.forEach(function (tg) { tg.visible = false; tg.userData.hot = false; });
    if (meter) { meter.el.remove(); meter = null; }
  }
  var meter = null;
  function makeMeter(team) {
    var el = K.ui.add(K.el('div', 'powermeter'));
    el.innerHTML = '<div class="pm-bar"><div class="pm-zone"></div><div class="pm-fill"></div></div><div class="pm-lab">Pull!</div>';
    el.style.setProperty('--c', team.c);
    meter = { el: el, fill: el.querySelector('.pm-fill'), lab: el.querySelector('.pm-lab') };
  }

  function playPullTick(power) {
    try {
      var ctx = K.sfxCtx && K.sfxCtx();
      if (!ctx) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(220 + power * 340, t);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.05);
    } catch (e) {}
  }

  function openStrikeTimingBar(ch, team, idx, opts) {
    opts = opts || {};
    var tz = TARGETS[idx] || TARGETS[0];
    var isGolden = (idx === goldenTargetIdx);
    phase = 'aim';
    window.__k3phase = 'aim';
    targets.forEach(function (tg, i) { tg.visible = true; tg.userData.hot = (i === idx); });
    updateTurnUI(active, '⚡ Target #' + (idx + 1) + (isGolden ? ' (🌟 2× GOLDEN!)' : '') + ' — Tap GREEN to STRIKE!');

    var bar = K.ui.add(K.el('div', 'pn-strike-bar'));
    bar.style.setProperty('--c', isGolden ? '#ffb320' : team.c);
    var left = K.el('div', 'pn-strike-left');
    left.innerHTML =
      '<div class="pn-strike-lbl">⚽ #' + (idx + 1) + ' ' + tz[2] + (isGolden ? ' <span class="pn-gold-pill">🌟 2×</span>' : '') + ' — Tap GREEN!</div>' +
      '<div class="pn-strike-track"><div class="pn-strike-sweet"></div><div class="pn-strike-needle"></div></div>' +
      '<div class="pn-strike-legend"><span class="z-bad">Weak/Wide</span><span class="z-ok">Normal</span><span class="z-max">🚀 TOP-CORNER ROCKET!</span><span class="z-ok">Normal</span><span class="z-bad">Weak/Wide</span></div>';
    var needle = left.querySelector('.pn-strike-needle');
    var btn = K.el('button', 'btn green', '⚽ STRIKE!');
    bar.appendChild(left);
    bar.appendChild(btn);

    var done = false, t0 = K.now, needlePos = 0.5, mountedAt = performance.now();
    var wallTimer = null, lastActAt = 0;
    var baseAngle = clamp(-(tz[0] / 4.55) * (Math.PI / 4), -Math.PI / 3, Math.PI / 3);
    var basePower = clamp((tz[1] - 0.22) / 1.82, 0.52, 0.78);
    showAim(baseAngle, basePower);

    var fn = K.onFrame(function () {
      needlePos = 0.5 + 0.46 * Math.sin((K.now - t0) * 5.2);
      needle.style.left = (needlePos * 100).toFixed(1) + '%';
    });

    function lockStrike(fromAuto) {
      if (done) return;
      var now = performance.now();
      if (!fromAuto && (now - mountedAt < 140 || now - lastActAt < 140)) return;
      if (!fromAuto) lastActAt = now;
      done = true;
      if (wallTimer) clearTimeout(wallTimer);
      K.offFrame(fn);
      removeEventListener('keydown', onKey);
      K.renderer.domElement.removeEventListener('pointerdown', onCanvasTap);
      bar.remove();
      hideAim();
      K.sfx('whoosh');

      var tier = 'normal', shotPower = basePower, zOff = 0;
      if (needlePos >= 0.42 && needlePos <= 0.58) {
        tier = 'rocket';
        shotPower = Math.max(basePower, 0.78);
      } else if (needlePos < 0.25 || needlePos > 0.75) {
        tier = 'weak';
        shotPower = 0.32;
        if (needlePos > 0.75) zOff = (tz[0] >= 0 ? 1 : -1) * 0.45;
      }
      var s = {
        z: tz[0] + zOff,
        y: tz[1],
        power: shotPower,
        accuracyTier: tier,
        targetIdx: idx,
        isGolden: isGolden
      };
      kick(ch, team, s);
    }

    function onKey(e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lockStrike(false); }
    }
    function onCanvasTap(ev) {
      if (ev && ev.target !== K.renderer.domElement) return;
      lockStrike(false);
    }

    bar.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      lockStrike(false);
    });
    btn.onclick = function (ev) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      if (ev && ev.detail !== 0) return;
      lockStrike(false);
    };
    addEventListener('keydown', onKey);
    K.renderer.domElement.addEventListener('pointerdown', onCanvasTap);

    if (!opts.noAuto) {
      if (K.DEMO || (K.isAI && K.isAI(team))) {
        K.after(.45 + Math.random() * .38, function () { lockStrike(true); });
      } else {
        wallTimer = setTimeout(function () { lockStrike(true); }, 8000);
      }
    }
  }

  function aim(ch, team) {
    phase = 'aim';
    window.__k3phase = 'aim';
    goldenTargetIdx = CORNER_IDXS[Math.floor(Math.random() * CORNER_IDXS.length)];
    var goldLabel = '#' + (goldenTargetIdx + 1) + ' ' + TARGETS[goldenTargetIdx][2];
    shot('aim');
    makeMeter(team);
    updateTurnUI(active, 'Tap a target 1–6 or pull back! 🌟 2× Corner: ' + goldLabel);
    targets.forEach(function (tg) { tg.visible = true; tg.userData.hot = false; });

    // Full-pitch touch/drag fallback so kids can also pull anywhere on screen
    var pad = K.ui.add(K.el('div', 'aimpad'));
    pad.style.cssText = 'position:fixed;inset:0;touch-action:none;cursor:grab;z-index:20';

    // Tactile Slingshot Stick Dock (Hold -> Pull Back to Aim & Charge -> Release to Kick!)
    var slingDock = K.ui.add(K.el('div', 'pn-sling-dock'));
    slingDock.style.setProperty('--c', team.c);
    slingDock.innerHTML =
      '<div class="pn-sling-head"><span class="pn-sling-badge">🎯 AIM &amp; STRIKE</span><span class="pn-gold-pill">🌟 2× Corner: #' + (goldenTargetIdx + 1) + '</span><span class="pn-sling-hint">Tap a goal target <b>1–6</b> or pull back!</span></div>' +
      '<div class="pn-sling-stage">' +
        '<div class="pn-sling-arc"></div>' +
        '<div class="pn-sling-band" id="pn-sling-band"></div>' +
        '<div class="pn-sling-anchor"></div>' +
        '<button type="button" class="pn-sling-knob" id="pn-sling-knob" aria-label="Hold and pull back to shoot">⚽</button>' +
        '<div class="pn-sling-meter-readout" id="pn-sling-readout">Tap target 1–6 or pull back!</div>' +
      '</div>';

    var stageEl = slingDock.querySelector('.pn-sling-stage');
    var knobEl = slingDock.querySelector('#pn-sling-knob');
    var bandEl = slingDock.querySelector('#pn-sling-band');
    var readoutEl = slingDock.querySelector('#pn-sling-readout');

    var start = null, dragMode = null, angle = 0, power = 0, done = false;
    var holdTime = 0, lastTickBin = -1, spaceCharging = false, spaceDir = 1;
    var MAX_PULL = 86; // px max travel inside slingshot dock

    function highlightNearestTarget(s) {
      var bestIdx = -1, bestD = 999;
      TARGETS.forEach(function (tz, i) {
        var d = Math.hypot(tz[0] - s.z, tz[1] - s.y);
        if (d < bestD) { bestD = d; bestIdx = i; }
      });
      targets.forEach(function (tg, i) { tg.userData.hot = (power >= SOFT && power <= STRONG && i === bestIdx && bestD < 1.5); });
    }

    function paintStick(dx, dy, ang, pwr) {
      knobEl.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (1 + pwr * 0.14).toFixed(2) + ')';
      var dist = Math.hypot(dx, dy);
      var rot = Math.atan2(dy, dx) * (180 / Math.PI);
      bandEl.style.width = Math.max(0, dist) + 'px';
      bandEl.style.transform = 'rotate(' + rot.toFixed(1) + 'deg)';
      var colHex = '#' + zoneColor(pwr).toString(16).padStart(6, '0');
      bandEl.style.background = colHex;
      knobEl.style.borderColor = colHex;
      readoutEl.textContent = pwr < 0.08 ? 'Pull back to aim!' : (zoneText(pwr) + ' (' + Math.round(pwr * 100) + '%)');
      readoutEl.style.color = pwr > STRONG ? '#d92626' : (pwr >= SOFT ? '#138a5e' : '#2b1d40');
      var bin = Math.floor(pwr * 10);
      if (bin !== lastTickBin && pwr > 0.12) { lastTickBin = bin; playPullTick(pwr); }
      showAim(ang, pwr);
      highlightNearestTarget(shotFrom(ang, pwr));
    }

    // Subtle natural tension tremble if player holds at high power > 1.1s (adds genuine skill!)
    var swayFn = K.onFrame(function (dt) {
      if (done) return;
      if (spaceCharging) {
        holdTime += dt;
        power = clamp(power + spaceDir * dt * 0.88, 0.06, 1.0);
        if (power >= 1.0) spaceDir = -1;
        else if (power <= 0.08) spaceDir = 1;
        var kdx = Math.sin(angle) * power * MAX_PULL;
        var kdy = Math.cos(angle) * power * MAX_PULL * 0.85;
        paintStick(kdx, kdy, angle, power);
      } else if (start && power > 0.14) {
        holdTime += dt;
        if (holdTime > 1.1) {
          var wobble = Math.sin(holdTime * 9.5) * 0.032 * Math.min(1, (holdTime - 1.1) / 1.4) * (0.5 + power * 0.8);
          showAim(clamp(angle + wobble, -Math.PI / 3, Math.PI / 3), power);
        }
      }
    });

    function applyDrag(clientX, clientY) {
      var dx = clientX - start.x;
      var dy = clientY - start.y;
      // Pulling DOWNWARD (dy > 0) pulls the slingshot back to kick FORWARD toward the goal!
      var pullY = Math.max(8, dy);
      var len = Math.hypot(dx, pullY);
      if (dy < 8 && Math.hypot(dx, dy) < 12) return;
      var scaleMax = dragMode === 'stick' ? MAX_PULL : Math.min(innerWidth, innerHeight) * 0.34;
      power = clamp(len / scaleMax, 0, 1);
      // Pull left (dx < 0) shoots right (angle < 0), pull right (dx > 0) shoots left (angle > 0) — true slingshot physics!
      angle = clamp(Math.atan2(dx, pullY), -Math.PI / 3, Math.PI / 3);
      var clampedLen = Math.min(MAX_PULL, (len / scaleMax) * MAX_PULL);
      var visDx = Math.sin(angle) * clampedLen;
      var visDy = Math.cos(angle) * clampedLen * 0.82;
      paintStick(visDx, visDy, angle, power);
    }

    function beginDrag(e, mode) {
      if (done) return;
      e.preventDefault();
      e.stopPropagation();
      dragMode = mode;
      holdTime = 0;
      if (mode === 'stick') {
        var r = stageEl.getBoundingClientRect();
        start = { x: r.left + r.width / 2, y: r.top + 34 };
        knobEl.classList.add('pulling');
        try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
      } else {
        start = { x: e.clientX, y: e.clientY };
        pad.style.cursor = 'grabbing';
        try { pad.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyDrag(e.clientX, e.clientY);
    }
    function tryTapGoalTarget(clientX, clientY) {
      if (!K.camera || !targets || !targets.length) return -1;
      var rect = (K.renderer && K.renderer.domElement && K.renderer.domElement.getBoundingClientRect)
        ? K.renderer.domElement.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      var bestI = -1, bestDist = Math.max(72, Math.round(rect.width * 0.055)), proj = new T3.Vector3();
      targets.forEach(function (tg, idx) {
        if (!tg || !tg.visible) return;
        proj.copy(tg.position).project(K.camera);
        if (proj.z > 1) return;
        var sx = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
        var sy = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
        var d = Math.hypot(clientX - sx, clientY - sy);
        if (d < bestDist) { bestDist = d; bestI = idx; }
      });
      return bestI;
    }
    function shootAtTargetIdx(idx) {
      var tz = TARGETS[idx];
      if (!tz || done) return false;
      done = true;
      K.offFrame(swayFn);
      removeEventListener('pointermove', moveDrag);
      removeEventListener('pointerup', endDrag);
      removeEventListener('pointercancel', endDrag);
      removeEventListener('keydown', keyDown);
      removeEventListener('keyup', keyUp);
      pad.remove();
      slingDock.remove();
      if (meter) { meter.el.remove(); meter = null; }
      openStrikeTimingBar(ch, team, idx);
      return true;
    }

    function moveDrag(e) { if (start) applyDrag(e.clientX, e.clientY); }
    function endDrag(e) {
      if (!start) return;
      if (e && typeof e.clientX === 'number') applyDrag(e.clientX, e.clientY);
      // Apply any live hold wobble at release moment
      if (holdTime > 1.1) {
        var wobble = Math.sin(holdTime * 9.5) * 0.032 * Math.min(1, (holdTime - 1.1) / 1.4) * (0.5 + power * 0.8);
        angle = clamp(angle + wobble, -Math.PI / 3, Math.PI / 3);
      }
      var wasQuickTap = e && typeof e.clientX === 'number' && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 16;
      start = null;
      dragMode = null;
      knobEl.classList.remove('pulling');
      pad.style.cursor = 'grab';
      if (power >= 0.16) {
        fire();
      } else if (wasQuickTap) {
        var hitIdx = tryTapGoalTarget(e.clientX, e.clientY);
        if (hitIdx >= 0 && shootAtTargetIdx(hitIdx)) return;
        power = 0; angle = 0;
        paintStick(0, 0, 0, 0);
        aimArrow.visible = false;
        readoutEl.textContent = 'Pull back the stick or tap a goal target 1–6!';
      } else {
        power = 0; angle = 0;
        paintStick(0, 0, 0, 0);
        aimArrow.visible = false;
        readoutEl.textContent = 'Pull back further & let go!';
      }
    }

    stageEl.addEventListener('pointerdown', function (e) { beginDrag(e, 'stick'); });
    pad.addEventListener('pointerdown', function (e) { beginDrag(e, 'pad'); });
    addEventListener('pointermove', moveDrag);
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);

    function keyDown(e) {
      if (done) return;
      if (e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        shootAtTargetIdx(+e.key - 1);
        return;
      }
      if (e.key === 'ArrowLeft') { e.preventDefault(); angle = clamp(angle + .06, -Math.PI / 3, Math.PI / 3); paintStick(Math.sin(angle) * Math.max(24, power * MAX_PULL), Math.cos(angle) * Math.max(24, power * MAX_PULL) * 0.82, angle, Math.max(power, 0.2)); }
      if (e.key === 'ArrowRight') { e.preventDefault(); angle = clamp(angle - .06, -Math.PI / 3, Math.PI / 3); paintStick(Math.sin(angle) * Math.max(24, power * MAX_PULL), Math.cos(angle) * Math.max(24, power * MAX_PULL) * 0.82, angle, Math.max(power, 0.2)); }
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        spaceCharging = true;
        spaceDir = 1;
        power = Math.max(power, 0.12);
        knobEl.classList.add('pulling');
      }
    }
    function keyUp(e) {
      if (done) return;
      if ((e.key === ' ' || e.key === 'Enter') && spaceCharging) {
        e.preventDefault();
        spaceCharging = false;
        knobEl.classList.remove('pulling');
        if (power >= 0.16) fire();
      }
    }
    addEventListener('keydown', keyDown);
    addEventListener('keyup', keyUp);

    function fire() {
      if (done) return;
      done = true;
      K.offFrame(swayFn);
      removeEventListener('pointermove', moveDrag);
      removeEventListener('pointerup', endDrag);
      removeEventListener('pointercancel', endDrag);
      removeEventListener('keydown', keyDown);
      removeEventListener('keyup', keyUp);
      knobEl.style.transform = 'translate(0px, -14px) scale(0.92)';
      bandEl.style.width = '0px';
      K.sfx('whoosh');
      var s = shotFrom(angle, power);
      if (goldenTargetIdx >= 0 && TARGETS[goldenTargetIdx]) {
        var gtz = TARGETS[goldenTargetIdx];
        if (Math.hypot(s.z - gtz[0], s.y - gtz[1]) < 1.15) s.isGolden = true;
      }
      K.after(.18, function () {
        pad.remove();
        slingDock.remove();
        hideAim();
        kick(ch, team, s);
      });
    }
    if (K.DEMO || (K.isAI && K.isAI(team))) {
      var pickIdx = Math.random() < 0.5 ? goldenTargetIdx : Math.floor(Math.random() * TARGETS.length);
      K.after(.55, function () { shootAtTargetIdx(pickIdx >= 0 ? pickIdx : 0); });
    }
  }

  /* decide what happens: skill + timing first, then a smart diving goalkeeper duel */
  function decide(s) {
    var az = Math.abs(s.z);
    if (s.y > GH + .10) return { outcome: 'over', target: V(GX - .6, s.y + .4, s.z) };
    if (az > GW / 2 + .10) return { outcome: 'wide', target: V(GX - .6, Math.max(.4, s.y), s.z) };
    if (az > GW / 2 - .18 || s.y > GH - .15) return { outcome: 'post', target: V(GX, Math.min(s.y, GH), clamp(s.z, -GW / 2, GW / 2)) };
    var target = V(GX - .2, s.y, s.z);
    var zone = s.z < -1.25 ? -1 : s.z > 1.25 ? 1 : 0;

    // Mistimed red-zone kick: keeper dives smartly to save (or shot slices wide!)
    if (s.accuracyTier === 'weak') {
      if (Math.random() < 0.24) {
        var wideZ = (s.z >= 0 ? 1 : -1) * (GW / 2 + 0.55);
        return { outcome: 'wide', target: V(GX - .6, Math.max(.45, s.y), wideZ), keeperZ: zone * 1.8 };
      }
      return { outcome: 'save', soft: false, target: target, keeperZ: s.z };
    }
    if (s.power < SOFT) return { outcome: 'save', soft: true, target: target, keeperZ: s.z };

    var r = Math.random();
    if (s.accuracyTier === 'rocket') {
      // Green-zone top-corner rocket! Nearly unstoppable in the corners; keeper only has a small chance on center shots
      var rocketSaveChance = zone === 0 ? 0.34 : 0.10;
      var rSaved = r < rocketSaveChance;
      var wrongDive = zone === 0 ? (Math.random() < 0.5 ? -1 : 1) : -zone;
      return { outcome: rSaved ? 'save' : 'goal', target: target, keeperZ: rSaved ? s.z : wrongDive * 2.4 };
    }

    // Smarter goalkeeper on normal/slingshot kicks: high save rate on center shots, real diving duel on corners!
    var saveChance = zone === 0 ? 0.62 : (az > 2.72 && s.power >= 0.64 ? 0.28 : 0.42);
    var saved = r < saveChance;
    var diveSide = saved ? s.z : ((zone === 0 ? (Math.random() < 0.5 ? -1 : 1) : -zone) * 2.4);
    return { outcome: saved ? 'save' : 'goal', target: target, keeperZ: diveSide };
  }

  function kick(ch, team, s) {
    phase = 'kick';
    window.__k3phase = 'kick';
    var d = decide(s);
    // Plant foot firmly right beside the penalty spot so right boot sweeps cleanly through the ball!
    var from = ch.holder.position.clone(), to = V(SPOT + .48, 0, .22), t = 0;
    if (ch.playClip) ch.playClip('SprintRun', { speed: 1.48, fade: 0.10 });
    else ch.setState('run');
    ch.speed = 5;
    shot('run');
    var fn = K.onFrame(function (dt) {
      t += dt;
      var u = clamp(t / .56, 0, 1);
      ch.holder.position.lerpVectors(from, to, K.ease(u));
      ch.holder.position.y = 0;
      ch.root.rotation.y = lerp(ch.root.rotation.y, -Math.PI / 2 - .14, Math.min(1, dt * 12));
      ch.holder.rotation.z = Math.sin(u * Math.PI) * 0.11; // authentic athletic forward run lean
      if (u >= 1) {
        K.offFrame(fn);
        ch.holder.rotation.z = 0;
        if (ch.playClip) ch.playClip('SoccerKick', { once: true, speed: 1.35, fade: 0.06, restart: true });
        else ch.setState('kick');
        // Exact foot-to-ball strike timing + follow-through step
        K.after(.21, function () {
          strike(ch, team, s, d);
          var ft = 0, fFrom = ch.holder.position.clone(), fTo = V(SPOT + .14, 0, .14);
          var ffn = K.onFrame(function (fdt) {
            ft += fdt;
            var fu = clamp(ft / .34, 0, 1);
            ch.holder.position.lerpVectors(fFrom, fTo, K.ease(fu));
            if (fu >= 1) K.offFrame(ffn);
          });
        });
      }
    });
  }

  function strike(ch, team, s, d) {
    K.sfx('kick');
    playPenaltySfx('boot');
    if (GQC && GQC.Juice) {
      GQC.Juice.squashStretch(ball, 1.32, 0.74, 1.32, 0.28);
      GQC.Juice.shakeCamera(0.14 + s.power * 0.12, 0.22);
      GQC.Juice.spawnBurst(scene, V(SPOT, .14, 0), 'dust', 12);
    } else {
      K.cam.shake(.08 + s.power * .12);
    }
    K.fx.puff(V(SPOT, .08, 0), 6 + Math.round(s.power * 6), { color: 0xe9f6d8, size: .48 });
    var dur = lerp(1.05, .48, s.power);
    var diveDur = d.soft ? Math.max(.52, dur * .82) : Math.max(.52, dur * .88);
    K.after(d.soft ? .18 : .05, function () {
      keeperDive(d.keeperZ !== undefined ? d.keeperZ : rnd(-1.5, 1.5), d.outcome === 'save' ? d.target.y : rnd(.6, 1.5), diveDur, d.outcome === 'save' && !d.soft);
    });
    ballFly = {
      t: 0,
      dur: dur,
      from: ball.position.clone(),
      to: d.target,
      arc: d.outcome === 'over' ? 1.1 : .15 + (1 - s.power) * .5,
      curve: s.z * -.08,
      colHex: team.hex,
      done: function () { arrive(ch, team, s, d); }
    };
    shot('ball');
    if (d.outcome === 'goal' || (d.outcome === 'save' && !d.soft)) {
      K.timeScale = .65;
      setTimeout(function () { if (phase === 'kick') K.timeScale = 1; }, 420);
    }
  }

  function keeperDive(z, y, dur, forceDive) {
    var h = keeper.holder, z0 = h.position.z, t = 0, side = Math.sign(z - z0) || 1;
    var reach = Math.min(3.3, Math.abs(z - z0)), walk = !forceDive && dur > .75 && reach < 1.0;
    keeper.root.rotation.y = Math.PI / 2;
    if (keeper.playClip) {
      keeper.playClip(walk ? 'KeeperReady' : (side > 0 ? 'KeeperDiveL' : 'KeeperDiveR'), { once: !walk, speed: 1.25, fade: 0.08, restart: true });
    } else {
      keeper.setState(walk ? 'keeper' : 'dive');
    }
    var targetTilt = reach < .6 ? .36 : (y > 1.35 ? .94 : 1.18);
    var apex = Math.min(.88, Math.max(.42, y * .54));
    var landY = targetTilt > 0.85 ? 0.24 : 0.06; // hip rests ON grass rather than clipping through turf
    var fn = K.onFrame(function (dt) {
      t += dt;
      var u = clamp(t / dur, 0, 1);
      if (walk) {
        h.position.z = z0 + side * reach * K.ease(u);
        h.position.y = Math.sin(u * Math.PI) * .18;
        h.rotation.x = 0;
        if (u >= 1) { h.position.y = 0; K.offFrame(fn); }
        return;
      }
      var eu = K.ease(u);
      h.position.z = z0 + side * reach * eu;
      h.position.y = Math.sin(u * Math.PI) * apex + eu * landY;
      h.rotation.x = side * Math.pow(u, 0.72) * targetTilt;
      if (u >= 1) {
        K.offFrame(fn);
        K.fx.puff(h.position.clone().setY(.12), 7, { color: 0xe9f6d8, size: .45 });
      }
    });
  }

  // Second-camera slow-motion goal replay!
  function playSlowMoGoalReplay(team, s, d, onDone) {
    var badge = K.ui.add(K.el('div', 'pn-replay-badge'));
    badge.innerHTML = '<span class="pn-replay-rec"></span><span>🎥 SLOW-MO GOAL REPLAY</span>';

    keeperHome();
    resetBall();
    shot('replaycam', d.target.z);
    K.timeScale = 0.36;

    var replayDur = .46;
    keeperDive(d.keeperZ !== undefined ? d.keeperZ : 1.5, rnd(.6, 1.5), replayDur * .92, true);
    ballFly = {
      t: 0,
      dur: replayDur,
      from: V(SPOT, .11, 0),
      to: d.target.clone(),
      arc: .15 + (1 - s.power) * .45,
      curve: s.z * -.08,
      colHex: team.hex,
      done: function () {
        net.y = d.target.y;
        net.z = d.target.z;
        net.V = 11;
        ballPhys = { v: V(-3, -1, 0), inGoal: true };
        K.fx.ring(d.target.clone(), team.hex, 3.8);
        setTimeout(function () {
          K.timeScale = 1;
          badge.remove();
          if (onDone) onDone();
        }, 420);
      }
    };
  }

  function reaction(ch, good, after) {
    K.after(.3, function () {
      keeper.holder.rotation.set(0, 0, 0);
      keeper.holder.position.y = 0;
      if (ch.playClip) ch.playClip(good ? 'TugWin' : 'HandsHead', { fade: 0.16 });
      else ch.setState(good ? 'cheer' : 'headhands');
      if (keeper.playClip) keeper.playClip(good ? 'HandsHead' : 'TugWin', { fade: 0.16 });
      else keeper.setState(good ? 'sad' : 'cheer');
      shot('celebrate', ch);
    });
    K.after(after, next);
  }

  function arrive(ch, team, s, d) {
    var o = d.outcome, target = d.target;
    team.kicks++;
    team.history.push(o === 'goal' ? 'goal' : 'miss');
    boardDraw();
    updateLiveScoreUI(active);

    if (o === 'goal') {
      K.timeScale = 1;
      net.y = target.y;
      net.z = target.z;
      net.V = 11.5;
      ballPhys = { v: V(-3, -1, 0), inGoal: true };
      var isGoldGoal = !!s.isGolden;
      team.score += isGoldGoal ? 2 : 1;
      goldenTargetIdx = -1;
      boardDraw();
      updateLiveScoreUI(active);
      K.sfx('goal');
      playPenaltySfx('net');
      crowdHype = 1;
      var goalPop = isGoldGoal ? '🌟 GOLDEN 2× GOAL! (+2)' : (s.accuracyTier === 'rocket' ? '🚀 ROCKET GOAL! ⚽' : (Math.abs(target.z) > 2.65 ? 'TOP CORNER! ⚽' : '+1 GOAL! ⚽'));
      var goalBig = isGoldGoal ? '🌟 GOLDEN 2× GOAL! (+2)' : (s.accuracyTier === 'rocket' ? '🚀 TOP-CORNER ROCKET!' : (Math.abs(target.z) > 2.65 ? '🌟 TOP CORNER GOAL!' : '⚽ GOAL!'));
      if (GQC && GQC.Juice) {
        GQC.Juice.hitstop(42);
        GQC.Juice.shakeCamera(isGoldGoal ? 0.34 : 0.28, 0.34);
        GQC.Juice.spawnBurst(scene, target.clone(), 'stars', isGoldGoal ? 26 : 18);
        GQC.Juice.popupScore(goalPop, target.clone(), K.camera, isGoldGoal ? '#ffb320' : team.c);
      } else {
        K.cam.shake(.32);
      }
      K.fx.confetti(V(GX - 1, 3, 0), isGoldGoal ? 220 : 160);
      K.fx.ring(target.clone(), isGoldGoal ? 0xffd84a : team.hex, isGoldGoal ? 5.0 : 4.2);
      K.ui.big(goalBig, 1.55, true);
      shot('goalcam', target.z);
      hud.refresh(active);
      hud.bump(active);

      // Trigger Second-Camera Slow-Mo Goal Replay after initial celebration!
      K.after(1.05, function () {
        playSlowMoGoalReplay(team, s, d, function () {
          reaction(ch, true, 1.5);
        });
      });
    } else if (o === 'save') {
      K.timeScale = 1;
      ballPhys = null;
      ballHeldByKeeper = true;
      K.sfx('save');
      playPenaltySfx('glove');
      if (GQC && GQC.Juice) {
        GQC.Juice.hitstop(36);
        GQC.Juice.shakeCamera(0.18, 0.24);
        GQC.Juice.spawnBurst(scene, target.clone(), 'dust', 10);
      } else {
        K.cam.shake(.2);
      }
      K.ui.big(d.soft ? '🧤 Too soft — easy catch!' : '🧤 GREAT SAVE!', 1.4, true);
      shot('goalcam', target.z);
      K.after(.8, function () { ballHeldByKeeper = false; ballPhys = { v: V(4, 3, rnd(-1, 1)) }; });
      reaction(ch, false, 2.4);
    } else if (o === 'post') {
      K.timeScale = 1;
      K.sfx('post');
      playPenaltySfx('ping');
      if (GQC && GQC.Juice) {
        GQC.Juice.hitstop(42);
        GQC.Juice.shakeCamera(0.24, 0.28);
        GQC.Juice.spawnBurst(scene, target.clone(), 'splinters', 12);
      } else {
        K.cam.shake(.25);
      }
      K.fx.ring(target.clone(), 0xffffff, 3);
      ballPhys = { v: V(5, 2, -Math.sign(target.z || 1) * 2.5) };
      K.ui.big(target.y >= GH - .02 ? '💥 Off the crossbar!' : '💥 Off the post!', 1.35, true);
      shot('goalcam', 0);
      reaction(ch, false, 2.2);
    } else {
      ballPhys = { v: V(-6, o === 'over' ? 2 : 0, o === 'wide' ? Math.sign(target.z) * 2 : 0) };
      K.sfx('boo');
      K.ui.big(o === 'over' ? '🚀 Over the bar!' : '💨 Wide!', 1.35, true);
      reaction(ch, false, 2.1);
    }
  }

  function next() {
    var ch = chars[active];
    K.fx.puff(ch.holder.position.clone().setY(.3), 8, { size: .9 });
    ch.holder.position.copy(lineupSpot(active));
    ch.root.rotation.set(0, -.3, 0);
    ch.setState('idle');
    keeperHome();
    resetBall();
    active++;
    if (active >= TEAMS.length) { active = 0; round++; }
    if (round > KICKS) return finish();
    turn();
  }

  function keeperHome() {
    var h = keeper.holder;
    h.position.set(GX + .7, 0, 0);
    h.rotation.set(0, 0, 0);
    keeper.setState('keeper');
  }

  /* ---------------- 3-step 3D victory podium & end screen ---------------- */
  function buildPodium3D(order) {
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    podiumGroup.visible = true;
    // Camera in 'podium' shot is at x = SPOT + 6.8 looking towards -X (x = SPOT - 1.2), so +Z is on the left
    var stepSpecs = [
      { rank: 1, z: 0,    h: 1.22, w: 1.9, col: 0xffd84a },
      { rank: 2, z: 2.1,  h: 0.85, w: 1.7, col: 0xdce4f2 },
      { rank: 3, z: -2.1, h: 0.62, w: 1.7, col: 0xf0a868 },
      { rank: 4, z: -4.1, h: 0.40, w: 1.5, col: 0xe9e2f5 }
    ];
    var px = SPOT - 1.2;
    order.forEach(function (ti, rk) {
      var sp = stepSpecs[rk] || stepSpecs[3], t = TEAMS[ti];
      var g = new T3.Group();
      g.position.set(px, 0, sp.z);
      podiumGroup.add(g);

      var base = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .52, sp.w * .58, sp.h, 28),
        new T3.MeshStandardMaterial({ color: sp.col, roughness: .32, metalness: .08 })
      );
      base.position.y = sp.h / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      var cap = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .55, sp.w * .55, .1, 28),
        new T3.MeshStandardMaterial({ color: t.hex, roughness: .3 })
      );
      cap.position.y = sp.h + .04;
      g.add(cap);

      var numLab = K.label('#' + sp.rank + ' ' + t.name, t.c);
      numLab.scale.multiplyScalar(.66);
      numLab.position.set(0, sp.h + 2.15, 0);
      g.add(numLab);

      if (rk === 0 && trophyModel) {
        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(.52);
        tr.position.set(.35, sp.h + .05, -.58);
        tr.rotation.y = Math.PI / 2;
        g.add(tr);
      }

      if (chars[ti]) {
        chars[ti].holder.position.set(px, sp.h + .06, sp.z + (rk === 0 ? .12 : 0));
        chars[ti].holder.rotation.set(0, 0, 0);
        chars[ti].root.rotation.set(0, Math.PI / 2, 0);
        chars[ti].setState(rk === 0 ? 'cheer' : 'clap');
      }
      if (teamRings[ti]) teamRings[ti].visible = false;
    });
  }

  function finish() {
    phase = 'end';
    window.__k3phase = 'end';
    updateTurnUI(-1);
    if (turnBannerEl) turnBannerEl.remove();
    if (liveBoardEl) liveBoardEl.remove();
    hud.refresh(-1);
    boardDraw();

    var best = Math.max.apply(null, TEAMS.map(function (t) { return t.score; }));
    var winners = TEAMS.filter(function (t) { return t.score === best; });
    var order = TEAMS.map(function (t, i) { return i; }).sort(function (a, b) {
      return TEAMS[b].score - TEAMS[a].score;
    });

    buildPodium3D(order);
    keeperHome();
    keeper.setState('clap');
    shot('podium');
    K.sfx('win');
    crowdHype = 1;
    K.fx.confetti(V(SPOT - 1.2, 4.2, 0), 240);
    var names = winners.map(function (t) { return t.name; }).join(' & ');
    K.ui.big(winners.length > 1 ? '🏆 ' + names + ' Tie!' : '🏆 Team ' + names + ' Wins!', 2.3, true);
    K.say(winners.length > 1 ? 'It is a tie!' : 'Team ' + names + ' wins the penalty shootout!');

    K.after(2.4, function () {
      var box = K.ui.add(K.el('div', 'endbox'));
      var rowsHtml = order.map(function (ti, k) {
        var t = TEAMS[ti];
        return '<div class="pn-table-row" style="--c:' + t.c + '">' +
          '<span class="pn-rank">' + (k + 1) + '</span>' +
          '<b>' + t.name + '</b>' +
          '<div class="pn-kdots">' + renderKickDots(t) + '</div>' +
          '<i>' + t.score + ' / ' + KICKS + ' ⚽</i>' +
        '</div>';
      }).join('');

      box.innerHTML =
        '<div class="say" style="--c:' + winners[0].c + ';font-size:1.42rem">🏆 ' + (winners.length > 1 ? 'Tie: ' + names : 'Team ' + names + ' Wins the Shootout!') + '</div>' +
        '<div class="pn-table">' + rowsHtml + '</div>';

      var rows = K.el('div', 'rows');
      var again = K.el('button', 'btn green', '↻ Play again');
      again.onclick = function () { location.href = location.pathname + location.search; };
      var back = K.el('button', 'btn soft', '🏠 Back to games');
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
      K.cls.pointsPanel(box, TEAMS, { game: 'penalty3d', title: 'Penalty Shootout 3D' });
    });
  }

  /* ---------------- boot ---------------- */
  var loading = K.ui.add(K.el('div', 'loading', '<span>Getting the pitch ready…</span>'));
  var worldP = IN_WORLD ? K.World.load({ zone: 'penalty', clear: true, skip: ['goal', 'scoreboard', 'school', 'cottage', 'castle'] }).catch(function (e) { console.warn('world', e); K.world.ground(0x6fd07a); return null; }) : Promise.resolve(null);
  var keeperP = K.loadGLB(K.ROOT + 'assets/3d/characters/kid-boy.glb').then(function (g) { return new K.Kid(g, 1.62); });
  var gbP = K.tryGLB('models/goal-board.glb').then(function (g) { return g ? K.fitModel(g.scene, 4.4) : null; });
  var fpP = K.tryGLB('models/team-flagpole.glb').then(function (g) { return g ? K.fitModel(g.scene, 3.8) : null; });
  var trP = K.tryGLB('models/trophy.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.35) : null; });

  Promise.all([worldP, keeperP, gbP, fpP, trP].concat(ALL_TEAMS.map(function (t) {
    return K.loadGLB(K.ROOT + 'assets/3d/characters/kid-' + (t.kid === 'girl' ? 'girl' : 'boy') + '.glb').then(function (g) {
      var kid = new K.Kid(g, 1.45);
      if (K.teamShirt) K.teamShirt(kid, t.kid === 'girl' ? 'girl' : 'boy', t);
      return kid;
    });
  }))).then(function (res) {
    var W = res[0];
    keeper = res[1];
    goalBoardModel = res[2];
    flagpoleModel = res[3];
    trophyModel = res[4];
    placeDecorModels();

    res.slice(5).forEach(function (ch, i) {
      ch._pace = 0.91 + (i % 4) * 0.055;
      ch._phase = i * 1.37;
      chars.push(ch);
      holderize(ch, lineupSpot(i));
      var sp0 = lineupSpot(i);
      ch.root.rotation.y = Math.atan2(SPOT - sp0.x, -sp0.z);
      var ring = new T3.Mesh(new T3.RingGeometry(.45, .62, 32), new T3.MeshBasicMaterial({ color: ALL_TEAMS[i].hex }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(sp0).setY(.035);
      scene.add(ring);
      teamRings.push(ring);

      var lab = K.label(ALL_TEAMS[i].name, ALL_TEAMS[i].c);
      lab.position.y = ch.height + .45;
      ch.holder.add(lab);
      ch.label = lab;
    });

    keeper._pace = 1.02;
    keeper.hands = [];
    holderize(keeper, V(GX + .7, 0, 0));
    keeper.root.rotation.y = Math.PI / 2;
    ['LeftHand', 'RightHand'].forEach(function (n, hi) {
      var b = null;
      keeper.root.traverse(function (o) { if (o.isBone && o.name.replace(/^mixamorig:?/, '') === n) b = o; });
      if (b) {
        keeper.hands.push(b);
        // Sculpted padded goalkeeper glove (gold shell + white latex palm + dark cuff)
        var gloveGrp = new T3.Group();
        var palm = new T3.Mesh(new T3.BoxGeometry(.095, .135, .055), new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: .42 }));
        palm.position.set(0, .055, 0);
        var grip = new T3.Mesh(new T3.BoxGeometry(.085, .12, .022), new T3.MeshStandardMaterial({ color: 0xfffdf8, roughness: .65 }));
        grip.position.set(0, .055, .025);
        var thumb = new T3.Mesh(new T3.BoxGeometry(.042, .062, .038), new T3.MeshStandardMaterial({ color: 0xffb320, roughness: .42 }));
        thumb.position.set(hi === 0 ? .058 : -.058, .035, .01);
        thumb.rotation.z = hi === 0 ? -.38 : .38;
        var cuff = new T3.Mesh(new T3.CylinderGeometry(.044, .048, .05, 10), new T3.MeshStandardMaterial({ color: 0x2b1d40, roughness: .5 }));
        cuff.position.set(0, -.025, 0);
        gloveGrp.add(palm, grip, thumb, cuff);
        var s = 1 / Math.max(0.001, b.getWorldScale(V(0, 0, 0)).x);
        gloveGrp.scale.setScalar(s);
        b.add(gloveGrp);
      }
    });
    var kl = K.label('Keeper', '#9b7bff', 200);
    kl.position.y = 2.1;
    keeper.holder.add(kl);
    keeper.label = kl;
    Promise.all([
      K.loadAnimClips(K.ROOT + 'assets/3d/characters/kid-sports-anims.glb').catch(function () { return []; }),
      K.loadAnimClips(K.ROOT + 'assets/3d/characters/kid-tug-anims.glb').catch(function () { return []; })
    ]).then(function (clipSets) {
      var allClips = (clipSets[0] || []).concat(clipSets[1] || []);
      chars.forEach(function (c) { if (c && c.attachClips) { c.attachClips(allClips); c.playClip('SoccerReady', { startPhase: Math.random() }); } });
      if (keeper && keeper.attachClips) { keeper.attachClips(allClips); keeper.playClip('KeeperReady'); }
    });
    keeper.setState('keeper');

    if (W && W.map) {
      var z = W.zone;
      var stands = W.map.pieces.filter(function (p) { return p.p === 'bleachers'; }).map(function (p) { return { x: p.x - z.x, z: p.z - z.z, r: p.r }; });
      fillStands(stands);
    } else {
      fillStands([]);
    }
    if (!board) makeBoard(V(GX - 4.5, 2.38, -7.2));
    syncCharactersForTeamCount();
    resetBall();
    if (GQC && GQC.Atmosphere) {
      GQC.Atmosphere.addBlobShadow(ball, 0.42, { y: -0.095, opacity: 0.34 });
      if (keeper && keeper.holder) GQC.Atmosphere.addBlobShadow(keeper.holder, 0.92, { y: 0.015, opacity: 0.28 });
      chars.forEach(function (ch) { if (ch && ch.holder) GQC.Atmosphere.addBlobShadow(ch.holder, 0.85, { y: 0.015, opacity: 0.26 }); });
    }
    loading.remove();
    title();
    K.start();
  }).catch(function (e) {
    loading.innerHTML = '<span>Could not load 😢<br><small>' + e.message + '</small></span>';
    console.error(e);
  });
})();
