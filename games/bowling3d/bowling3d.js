/* Bowling 3D — English Adventure Academy (Wii Sports / Nintendo Switch Tactile Pro Edition)
   Plays at the Bowling Green in Adventure Park (games/world, zone "bowl").
   One lane per team, side by side. Each frame:
     1. Answer an A1 ESL question:
        - Right → Heavy Pro Golden Strike Ball (wider sweet-spot, golden glow, extra pin-carry!)
        - Wrong → Light Practice Ball + encouraging echo of the right answer (everyone still bowls!)
     2. Position your ball (◀ ▶ or drag), pick Spin Hook (↶ Left / ⬆ Straight / ↷ Right),
        adjust Aim Angle with a live curved 3D trajectory guide, and tap 🎳 BOWL! in the Golden Sweet-Spot!
     3. Real 2-ball frames with 3D mechanical sweep bar, Strike (X, +5 bonus) & Spare (/, +3 bonus),
        Golden Bonus Pin (+3), 10-pin chain-reaction physics, 3D shockwave rings, and dramatic pin-deck camera!
   Options: ?teams=2..4  ?rounds=1..5  ?set=<id>  ?noworld  ?demo=1  ?capture=1  ?howto=1 */
(function () {
  'use strict';
  var K = window.K3, T3 = window.THREE;
  var rnd = K.rnd, clamp = K.clamp, V = function (x, y, z) { return new T3.Vector3(x, y, z); };
  var IN_WORLD = !!K.World && !K.Q.has('noworld');
  K.init({ fov: 36, fogNear: 80, fogFar: 240 });
  var scene = K.scene;

  function syncBowlingViewport() {
    var cv = K.renderer && K.renderer.domElement;
    if (!cv || !K.camera) return;
    var r = cv.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      K.camera.aspect = r.width / r.height;
      K.camera.updateProjectionMatrix();
    }
  }
  function onBowlingFsChange() {
    syncBowlingViewport();
    setTimeout(syncBowlingViewport, 120);
    setTimeout(syncBowlingViewport, 350);
  }
  document.addEventListener('fullscreenchange', onBowlingFsChange);
  document.addEventListener('webkitfullscreenchange', onBowlingFsChange);

  /* ---------------- rich polyphonic Web Audio bowling alley SFX layer ---------------- */
  function playBowlSfx(kind) {
    var a = K.audio ? K.audio() : null;
    if (!a || K.CAPTURE || K.muted) return;
    var now = a.currentTime;
    try {
      if (kind === 'pins') {
        [680, 910, 1180, 820, 1340, 1020].forEach(function (f, i) {
          var o = a.createOscillator(), g = a.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(f, now + i * 0.028);
          o.frequency.exponentialRampToValueAtTime(f * 0.56, now + i * 0.028 + 0.095);
          g.gain.setValueAtTime(0.11, now + i * 0.028);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.028 + 0.105);
          o.connect(g); g.connect(a.destination);
          o.start(now + i * 0.028); o.stop(now + i * 0.028 + 0.11);
        });
      } else if (kind === 'strike') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
          var o2 = a.createOscillator(), g2 = a.createGain();
          o2.type = 'triangle'; o2.frequency.value = f;
          g2.gain.setValueAtTime(0.11, now + i * 0.055);
          g2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.48);
          o2.connect(g2); g2.connect(a.destination);
          o2.start(now + i * 0.055); o2.stop(now + i * 0.055 + 0.50);
        });
      } else if (kind === 'spare') {
        [523.25, 659.25, 783.99, 987.77].forEach(function (f, i) {
          var o3 = a.createOscillator(), g3 = a.createGain();
          o3.type = 'sine'; o3.frequency.value = f;
          g3.gain.setValueAtTime(0.10, now + i * 0.06);
          g3.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.36);
          o3.connect(g3); g3.connect(a.destination);
          o3.start(now + i * 0.06); o3.stop(now + i * 0.06 + 0.38);
        });
      } else if (kind === 'sweet') {
        [587.33, 880.0].forEach(function (f, i) {
          var o4 = a.createOscillator(), g4 = a.createGain();
          o4.type = 'sine'; o4.frequency.value = f;
          g4.gain.setValueAtTime(0.09, now + i * 0.04);
          g4.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.22);
          o4.connect(g4); g4.connect(a.destination);
          o4.start(now + i * 0.04); o4.stop(now + i * 0.04 + 0.24);
        });
      } else if (kind === 'tick') {
        var ot = a.createOscillator(), gt = a.createGain();
        ot.type = 'sine'; ot.frequency.setValueAtTime(640, now);
        ot.frequency.exponentialRampToValueAtTime(480, now + 0.04);
        gt.gain.setValueAtTime(0.055, now);
        gt.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        ot.connect(gt); gt.connect(a.destination);
        ot.start(now); ot.stop(now + 0.05);
      }
    } catch (e) {}
  }

  /* ---------------- teams & authentic 2-ball frame scoreboard state ---------------- */
  var nTeams = clamp(+K.Q.get('teams') || 4, 2, 4), ROUNDS = clamp(+K.Q.get('rounds') || 3, 1, 5);
  var TEAMS = [];

  function makeEmptyFrames(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
      arr.push({ r1: null, r2: null, isStrike: false, isSpare: false, done: false, bonus: 0, cum: null });
    }
    return arr;
  }

  function initTeams() {
    TEAMS = K.TEAMS.slice(0, nTeams).map(function (t) {
      return Object.assign({
        score: 0,
        strikes: 0,
        spares: 0,
        rolls: [],
        frames: makeEmptyFrames(ROUNDS)
      }, t);
    });
    if (typeof lanes !== 'undefined' && lanes && lanes.length) {
      lanes.forEach(function (ln, idx) { if (TEAMS[idx]) ln.team = TEAMS[idx]; });
    }
  }
  initTeams();
  var QS = K.questions('g3-u5-vocab');

  function formatFrameSymbols(fr) {
    if (!fr || fr.r1 === null) return ['', ''];
    if (fr.isStrike) return ['', 'X'];
    var s1 = fr.r1 === 0 ? '-' : String(fr.r1);
    if (fr.r2 === null) return [s1, ''];
    var s2 = fr.isSpare ? '/' : (fr.r2 === 0 ? '-' : String(fr.r2));
    return [s1, s2];
  }

  /* ---------------- sky, lights & environment (GameQualityCore Warm Boardwalk Alley) ---------------- */
  var GQC = window.GameQualityCore || null;
  K._gqcTheme = 'alley';
  K.world.sky(0x78c4ff, 0xc8eaff, 0xfff0e0, 'alley');
  K.world.lights();
  if (!GQC) K.world.clouds(14, -80, 80);
  if (!IN_WORLD) K.world.ground(0x6eb84c);

  var LANE_W = 2.10, HALF = LANE_W / 2, GAP = 1.38, FOUL_Z = 7.5, HEAD_Z = -6.2, PIT_Z = -9.4;
  var BALL_R = 0.32, PIN_R = 0.20, PIN_H = 1.24;
  var HOOK_ACCEL = 3.15; // matched identically by 3D trajectory ribbon & physics step!

  function laneX(i) { return (i - (nTeams - 1) / 2) * (LANE_W + GAP); }

  var woodTex = K.canvasTex(256, 1024, function (c, W, H) { // glossy oiled maple boards
    for (var b = 0; b < 10; b++) {
      var g = 212 + ((b * 29) % 22);
      c.fillStyle = 'rgb(' + (g + 24) + ',' + (g - 6) + ',' + (g - 62) + ')';
      c.fillRect(b * W / 10, 0, W / 10, H);
      c.fillStyle = 'rgba(130,78,24,.14)';
      c.fillRect(b * W / 10, 0, 2, H);
    }
    for (var k = 0; k < 70; k++) {
      c.fillStyle = 'rgba(160,95,30,.055)';
      c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 2, 35 + Math.random() * 85);
    }
    // Oiled front sheen transitioning to crisp backend maple
    var gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(255,255,255,0.16)');
    gr.addColorStop(0.45, 'rgba(255,248,225,0.05)');
    gr.addColorStop(0.75, 'rgba(255,242,205,0.08)');
    gr.addColorStop(1, 'rgba(255,255,255,0.18)');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  });

  var arenaGroup = new T3.Group();
  scene.add(arenaGroup);
  var podiumGroup = new T3.Group();
  scene.add(podiumGroup);
  var lanes = [], alleyModel = null, trophyModel = null, charHolders = [], mons = [];

  // Active turn 3D marker
  var turnMarker = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(new T3.RingGeometry(.34, .44, 24), new T3.MeshBasicMaterial({ color: 0xff5fa2, side: T3.DoubleSide, transparent: true, opacity: .82 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .03;
    g.add(ring);
    var arrow = new T3.Mesh(new T3.ConeGeometry(.055, .12, 10), new T3.MeshLambertMaterial({ color: 0xff5fa2, emissive: 0xff5fa2, emissiveIntensity: .35 }));
    arrow.rotation.x = Math.PI;
    arrow.position.y = 1.18;
    g.add(arrow);
    g.userData.ring = ring;
    g.userData.arrow = arrow;
    g.visible = false;
    scene.add(g);
    K.onFrame(function (dt, t) {
      if (!g.visible) return;
      arrow.position.y = 1.18 + Math.sin(t * 5.2) * .06;
      arrow.rotation.y = t * 2.4;
      var s = 1 + Math.sin(t * 4) * .06;
      ring.scale.set(s, s, 1);
    });
    return g;
  })();

  function setTurnMarker(i) {
    if (i < 0 || i >= TEAMS.length) { turnMarker.visible = false; return; }
    var t = TEAMS[i], spot = monSpot(i);
    turnMarker.visible = true;
    turnMarker.position.copy(spot);
    turnMarker.userData.ring.material.color.setHex(t.hex);
    turnMarker.userData.arrow.material.color.setHex(t.hex);
    turnMarker.userData.arrow.material.emissive.setHex(t.hex);
    lanes.forEach(function (L, li) {
      if (L.hoodMat) L.hoodMat.emissiveIntensity = (li === i) ? .48 : .08;
    });
  }

  function buildLanes() {
    while (arenaGroup.children.length) arenaGroup.remove(arenaGroup.children[0]);
    lanes = [];
    var totalW = nTeams * (LANE_W + GAP) + 2.4;
    var deck = new T3.Mesh(new T3.BoxGeometry(totalW, .32, 21.5), K.mat(0xe6d2b2));
    deck.position.set(0, .1, -.8);
    deck.receiveShadow = true;
    arenaGroup.add(deck);

    var curb = new T3.Mesh(new T3.BoxGeometry(totalW + .4, .18, .45), K.mat(0xfff8ec));
    curb.position.set(0, .28, FOUL_Z + 2.85);
    arenaGroup.add(curb);

    var laneMat = new T3.MeshStandardMaterial({ map: woodTex, roughness: .20, metalness: .05 });
    for (var i = 0; i < nTeams; i++) {
      var x = laneX(i), t = TEAMS[i], g = new T3.Group();
      g.position.x = x;
      arenaGroup.add(g);

      var laneLen = FOUL_Z - PIT_Z + 1.4;
      var lane = new T3.Mesh(new T3.BoxGeometry(LANE_W, .14, laneLen), laneMat);
      lane.position.set(0, .3, (FOUL_Z + PIT_Z) / 2 - .3);
      lane.receiveShadow = true;
      g.add(lane);

      [-1, 1].forEach(function (s) {
        var gut = new T3.Mesh(
          new T3.CylinderGeometry(.28, .28, FOUL_Z - PIT_Z, 16, 1, true, -Math.PI / 2, Math.PI),
          K.mat(0xb8c4d0, { side: T3.DoubleSide })
        );
        gut.rotation.x = Math.PI / 2;
        gut.position.set(s * (HALF + .28), .36, (FOUL_Z + PIT_Z) / 2);
        g.add(gut);

        var rail = new T3.Mesh(
          new T3.BoxGeometry(.16, .28, FOUL_Z - PIT_Z),
          new T3.MeshStandardMaterial({ color: t.hex, roughness: .32, metalness: .06 })
        );
        rail.position.set(s * (HALF + .66), .43, (FOUL_Z + PIT_Z) / 2);
        rail.castShadow = true;
        g.add(rail);
      });

      // Foul line + 7 rangefinder aiming arrows
      var fl = new T3.Mesh(new T3.PlaneGeometry(LANE_W, .1), new T3.MeshBasicMaterial({ color: 0x2b1d40 }));
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(0, .38, FOUL_Z);
      g.add(fl);
      for (var a = 0; a < 7; a++) {
        var ar = new T3.Mesh(new T3.ConeGeometry(.085, .28, 3), new T3.MeshBasicMaterial({ color: t.hex }));
        ar.rotation.x = -Math.PI / 2;
        ar.position.set((a - 3) * .31, .38, 1.5 - Math.abs(a - 3) * .28);
        g.add(ar);
      }

      // Pin deck back wall, bright team hood & sign
      var wall = new T3.Mesh(new T3.BoxGeometry(LANE_W + 1.5, 1.85, .36), K.mat(0xfff5de));
      wall.position.set(0, 1.1, PIT_Z - .6);
      wall.castShadow = true;
      g.add(wall);

      var hoodMat = new T3.MeshStandardMaterial({ color: t.hex, emissive: t.hex, emissiveIntensity: .12, roughness: .3 });
      var stripe = new T3.Mesh(new T3.BoxGeometry(LANE_W + 1.56, .38, .44), hoodMat);
      stripe.position.set(0, 1.82, PIT_Z - .58);
      g.add(stripe);

      // Pin setter side cheeks
      [-1, 1].forEach(function (s) {
        var cheek = new T3.Mesh(new T3.BoxGeometry(.18, 1.65, 2.2), K.mat(0xfff8ec));
        cheek.position.set(s * (HALF + .66), 1.02, PIT_Z + .45);
        cheek.castShadow = true;
        g.add(cheek);
      });

      // 3D Mechanical Sweep Bar parked cleanly up in the pin-setter hood
      var sweepBar = new T3.Group();
      var sBeam = new T3.Mesh(
        new T3.BoxGeometry(LANE_W + 0.16, 0.22, 0.16),
        new T3.MeshStandardMaterial({ color: 0x2b1d40, roughness: 0.35, metalness: 0.25 })
      );
      sweepBar.add(sBeam);
      var sAccent = new T3.Mesh(
        new T3.BoxGeometry(LANE_W + 0.18, 0.06, 0.18),
        new T3.MeshStandardMaterial({ color: t.hex, emissive: t.hex, emissiveIntensity: 0.28, roughness: 0.25 })
      );
      sAccent.position.y = 0.02;
      sweepBar.add(sAccent);
      sweepBar.position.set(0, 1.68, HEAD_Z + 1.05);
      sweepBar.visible = false;
      g.add(sweepBar);

      // Ball return rack beside approach
      var rack = new T3.Group();
      rack.position.set(-HALF - .55, .26, FOUL_Z + .85);
      var rBase = new T3.Mesh(new T3.BoxGeometry(.38, .32, 1.35), K.mat(0xfff8ec));
      rBase.position.y = .16;
      rack.add(rBase);
      var rHood = new T3.Mesh(new T3.CylinderGeometry(.2, .2, .42, 14), K.mat(t.hex));
      rHood.rotation.x = Math.PI / 2;
      rHood.position.set(0, .34, -.42);
      rack.add(rHood);
      [0, .34].forEach(function (bz, bi) {
        var sb = new T3.Mesh(new T3.SphereGeometry(.14, 14, 10), new T3.MeshStandardMaterial({ color: bi ? 0xffffff : t.hex, roughness: .22 }));
        sb.position.set(0, .42, bz);
        rack.add(sb);
      });
      g.add(rack);

      var lab = K.label(t.name, t.c);
      lab.scale.multiplyScalar(.92);
      lab.position.set(0, 2.65, PIT_Z - .6);
      g.add(lab);

      lanes.push({ i: i, x: x, group: g, team: t, pins: [], hoodMat: hoodMat, sweepBar: sweepBar });
    }

    // Flanking golden trophies on sunny pedestals + Tripo Bowling Alley Clubhouse
    var w = nTeams * (LANE_W + GAP) + 1.8;
    [-1, 1].forEach(function (s) {
      var ped = new T3.Mesh(new T3.CylinderGeometry(.55, .65, .9, 18), K.mat(0xfff8ec));
      ped.position.set(s * (w / 2 + 1.15), .45, PIT_Z - .8);
      ped.castShadow = true;
      arenaGroup.add(ped);
      if (trophyModel) {
        var tr = trophyModel.clone(true);
        tr.position.set(s * (w / 2 + 1.15), .92, PIT_Z - .8);
        tr.rotation.y = -s * .35;
        arenaGroup.add(tr);
      }
    });

    if (alleyModel) {
      var bh = alleyModel.clone(true);
      bh.position.set(0, 0, PIT_Z - 4.35);
      arenaGroup.add(bh);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(bh, 4.8, { y: 0.02, opacity: 0.25 });
    }

    // Perimeter festive boardwalk lantern posts & fluttering pennants
    [-1, 1].forEach(function (side) {
      var pxEdge = side * (totalW * 0.5 + 0.85);
      [-5.5, 0.5, 6.5].forEach(function (pz, li) {
        var post = new T3.Mesh(new T3.CylinderGeometry(.09, .12, 3.3, 10), new T3.MeshStandardMaterial({ color: 0x5c3d28, roughness: .75 }));
        post.position.set(pxEdge, 1.65, pz);
        post.castShadow = true;
        arenaGroup.add(post);
        var bulb = new T3.Mesh(new T3.SphereGeometry(.24, 12, 10), new T3.MeshBasicMaterial({ color: 0xfff3b8 }));
        bulb.position.set(pxEdge, 3.4, pz);
        arenaGroup.add(bulb);
        var pen = new T3.Mesh(new T3.ConeGeometry(.24, .58, 4), new T3.MeshStandardMaterial({ color: K.TEAMS[(li + (side > 0 ? 2 : 0)) % 4].hex, roughness: .5 }));
        pen.rotation.z = side * Math.PI * 0.5;
        pen.position.set(pxEdge - side * .32, 2.85, pz);
        if (K.windify) K.windify(pen.material, 0.05, 0.6);
        arenaGroup.add(pen);
        if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(post, 0.65, { y: -1.62, opacity: 0.24 });
      });
    });

    lanes.forEach(rackPins);
  }

  /* ---------------- shiny pins & pro/practice bowling balls ---------------- */
  var pinProfile = [[0, 0], [.09, 0], [.12, .08], [.165, .24], [.15, .38], [.09, .56], [.065, .66], [.088, .76], [.092, .84], [.065, .92], [0, .95]].map(function (p) { return new T3.Vector2(p[0], p[1]); });
  var pinGeo = new T3.LatheGeometry(pinProfile, 22);
  var pinWhite = new T3.MeshStandardMaterial({ color: 0xfffdf9, roughness: .18, metalness: .04 });
  var pinGold = new T3.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffb320, emissiveIntensity: .24, roughness: .18, metalness: .48 });
  var pinCrimson = new T3.MeshStandardMaterial({ color: 0xe63946, roughness: .22 });
  var PIN_SPOTS = (function () {
    var s = [], d = .52;
    for (var r = 0; r < 4; r++) for (var k = 0; k <= r; k++) s.push([(k - r / 2) * d * 1.15, HEAD_Z - r * d * 1.0]);
    return s;
  })();

  function makePin(t, isGold) {
    var g = new T3.Group(), body = new T3.Mesh(pinGeo, isGold ? pinGold : pinWhite);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    var bandMat = new T3.MeshStandardMaterial({ color: isGold ? 0xfff8dc : t.hex, roughness: .25 });
    [.64, .74].forEach(function (y, bi) {
      var band = new T3.Mesh(new T3.CylinderGeometry(.075, .079, .045, 18), bi === 0 ? pinCrimson : bandMat);
      band.position.y = y;
      g.add(band);
    });
    g.scale.setScalar(isGold ? 1.42 : 1.34);
    if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(g, 0.28, { y: 0.008, opacity: 0.28 });
    return g;
  }

  function rackPins(lane) {
    lane.pins.forEach(function (p) { lane.group.remove(p.mesh); });
    var goldIdx = 1 + Math.floor(Math.random() * 9); // 1 gleaming Golden Bonus Pin (+3!) per rack
    lane.pins = PIN_SPOTS.map(function (s, pi) {
      var isGold = pi === goldIdx;
      var m = makePin(lane.team, isGold);
      m.position.set(s[0], .37, s[1]);
      lane.group.add(m);
      return {
        idx: pi,
        mesh: m, x: s[0], y: .37, z: s[1],
        vx: 0, vy: 0, vz: 0,
        wx: 0, wy: 0, wz: 0,
        isGold: isGold,
        active: true,
        down: false, moving: false, fall: 0, axis: V(1, 0, 0),
        hitByBall: false
      };
    });
  }

  function sweepFallenPins(lane, onDone) {
    // Animate mechanical sweep bar cleanly across the pin deck, hide fallen pins, keep standing pins upright!
    var bar = lane.sweepBar;
    if (!bar) {
      finalizeSweep(lane);
      if (onDone) onDone();
      return;
    }
    bar.visible = true;
    bar.position.set(0, 1.68, HEAD_Z + 1.05);
    var prog = 0, cleared = false;
    var fn = K.onFrame(function (dt) {
      prog += dt * 1.75; // ~0.58s brisk sweep
      if (prog < 0.30) {
        var k1 = prog / 0.30;
        bar.position.y = 1.68 + (0.58 - 1.68) * k1;
        bar.position.z = HEAD_Z + 1.05;
      } else if (prog < 0.72) {
        var k2 = (prog - 0.30) / 0.42;
        bar.position.y = 0.58;
        bar.position.z = (HEAD_Z + 1.05) + ((PIT_Z + 0.35) - (HEAD_Z + 1.05)) * k2;
        if (k2 > 0.45 && !cleared) {
          cleared = true;
          finalizeSweep(lane);
        }
      } else if (prog < 1.0) {
        var k3 = (prog - 0.72) / 0.28;
        bar.position.y = 0.58 + (1.68 - 0.58) * k3;
        bar.position.z = (PIT_Z + 0.35) + ((HEAD_Z + 1.05) - (PIT_Z + 0.35)) * k3;
      } else {
        bar.visible = false;
        bar.position.set(0, 1.68, HEAD_Z + 1.05);
        K.offFrame(fn);
        if (onDone) onDone();
      }
    });
  }

  function finalizeSweep(lane) {
    lane.pins.forEach(function (p) {
      if (p.down || !p.active) {
        p.active = false;
        p.mesh.visible = false;
      } else {
        // Re-center standing pins crisply for Ball 2 Spare shot
        var spot = PIN_SPOTS[p.idx];
        p.x = spot[0]; p.y = .37; p.z = spot[1];
        p.vx = p.vy = p.vz = 0;
        p.wx = p.wy = p.wz = 0;
        p.moving = false;
        p.fall = 0;
        p.hitByBall = false;
        p.mesh.visible = true;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.quaternion.set(0, 0, 0, 1);
      }
    });
  }

  var ballGeo = new T3.SphereGeometry(BALL_R, 28, 20);
  function makeBall(t, isPro) {
    var g = new T3.Group();
    var mat = isPro
      ? new T3.MeshStandardMaterial({ color: t.hex, emissive: 0xffc830, emissiveIntensity: 0.20, roughness: 0.13, metalness: 0.26 })
      : new T3.MeshStandardMaterial({ color: t.hex, roughness: 0.22, metalness: 0.06 });
    var b = new T3.Mesh(ballGeo, mat);
    b.castShadow = true;
    g.add(b);
    [[-.08, .1], [.08, .1], [0, -.04]].forEach(function (h) {
      var hole = new T3.Mesh(new T3.CircleGeometry(.045, 12), new T3.MeshBasicMaterial({ color: 0x2b1d40 }));
      hole.position.set(h[0], h[1], BALL_R - .004);
      b.add(hole);
    });
    var swirlCol = isPro ? 0xffd84a : 0xffffff;
    var sw = new T3.Mesh(new T3.TorusGeometry(BALL_R * .99, isPro ? .030 : .022, 8, 32), new T3.MeshStandardMaterial({ color: swirlCol, emissive: isPro ? 0xffb320 : 0x000000, emissiveIntensity: isPro ? 0.35 : 0, roughness: 0.2 }));
    sw.rotation.y = Math.PI / 2;
    b.add(sw);
    if (isPro) {
      var sw2 = new T3.Mesh(new T3.TorusGeometry(BALL_R * .99, .018, 8, 32), new T3.MeshStandardMaterial({ color: 0xfff8dc, roughness: 0.2 }));
      sw2.rotation.x = Math.PI / 2;
      b.add(sw2);
    }
    g.userData.spin = b;
    return g;
  }

  /* ---------------- ball spin trail & 3D shockwave impact rings ---------------- */
  var trails = [], shockwaves = [];
  var trailGeo = new T3.RingGeometry(.08, .22, 16);
  trailGeo.rotateX(-Math.PI / 2);
  function spawnTrail(wx, wy, wz, hex, isPro, isSweet) {
    var col = (isSweet || isPro) ? 0xffd84a : hex;
    var mat = new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: .78, side: T3.DoubleSide, depthWrite: false });
    var m = new T3.Mesh(trailGeo, mat);
    m.position.set(wx, wy, wz);
    scene.add(m);
    trails.push({ mesh: m, mat: mat, age: 0, life: .44 });
  }

  var shockGeo = new T3.RingGeometry(0.18, 0.34, 36);
  shockGeo.rotateX(-Math.PI / 2);
  function spawnShockwave(wx, wy, wz, hex, maxScale) {
    var mat = new T3.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.92, side: T3.DoubleSide, depthWrite: false });
    var m = new T3.Mesh(shockGeo, mat);
    m.position.set(wx, wy, wz);
    scene.add(m);
    shockwaves.push({ mesh: m, mat: mat, age: 0, life: 0.62, maxScale: maxScale || 5.2 });
  }

  /* ---------------- analytical curved 3D trajectory guide (matches physics 1:1!) ---------------- */
  function computeTrajectoryPoints(startX, aimAngleDeg, spin, isPro, oilDir) {
    var angleRad = (aimAngleDeg * Math.PI) / 180;
    var speed = (isPro ? 11.4 : 9.8);
    var vx = Math.sin(angleRad) * speed;
    var vz = -Math.cos(angleRad) * speed;
    var x = startX;
    var z = FOUL_Z - 0.15;
    var dt = 0.025;
    var pts = [{ x: x, z: z }];
    var hookMult = isPro ? 1.15 : 0.92;

    for (var i = 0; i < 68; i++) {
      // Oiled front half (z > 0.2): gentle glide; dry backend (z <= 0.2): crisp Magnus hook bite!
      var dryFactor = z < 0.2 ? Math.min(1, (0.2 - z) / 5.4) : 0.14;
      var hookAccel = (spin * HOOK_ACCEL * hookMult + (oilDir || 0) * 0.65) * dryFactor;
      vx += hookAccel * dt;
      x += vx * dt;
      z += vz * dt;
      if (Math.abs(x) > HALF - 0.04) {
        x = Math.sign(x) * (HALF + 0.26);
        vx = 0;
      }
      pts.push({ x: x, z: z });
      if (z <= HEAD_Z - 0.35) break;
    }
    return pts;
  }

  var aimGuideGroup = new T3.Group();
  var aimRibbonMat = new T3.MeshBasicMaterial({
    color: 0xffd84a,
    transparent: true,
    opacity: 0.78,
    side: T3.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  var aimRibbonMesh = new T3.Mesh(new T3.BufferGeometry(), aimRibbonMat);
  aimGuideGroup.add(aimRibbonMesh);

  var aimRingMat = new T3.MeshBasicMaterial({
    color: 0xffd84a,
    transparent: true,
    opacity: 0.95,
    side: T3.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  var aimTargetRing = new T3.Mesh(new T3.RingGeometry(0.14, 0.24, 28), aimRingMat);
  aimTargetRing.rotation.x = -Math.PI / 2;
  aimTargetRing.position.y = 0.398;
  aimGuideGroup.add(aimTargetRing);
  aimGuideGroup.visible = false;
  scene.add(aimGuideGroup);

  var previewBall = null;
  function clearPreviewBall() {
    if (previewBall) {
      if (previewBall.parent) previewBall.parent.remove(previewBall);
      previewBall = null;
    }
  }

  function updateAimRibbon(lane, startX, aimAngleDeg, spin, isPro) {
    var pts = computeTrajectoryPoints(startX, aimAngleDeg, spin, isPro, lane._oilDir || 0);
    if (pts.length < 2) return;
    var verts = [], idxs = [], y = 0.396;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var next = pts[Math.min(i + 1, pts.length - 1)];
      var prev = pts[Math.max(i - 1, 0)];
      var dx = next.x - prev.x, dz = next.z - prev.z;
      var len = Math.hypot(dx, dz) || 1;
      dx /= len; dz /= len;
      var nx = -dz, nz = dx;
      var t = i / (pts.length - 1);
      var halfW = 0.088 * (1 - t * 0.42);
      verts.push(lane.x + p.x - nx * halfW, y, p.z - nz * halfW);
      verts.push(lane.x + p.x + nx * halfW, y, p.z + nz * halfW);
      if (i < pts.length - 1) {
        var base = i * 2;
        idxs.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
    var oldGeo = aimRibbonMesh.geometry;
    var newGeo = new T3.BufferGeometry();
    newGeo.setAttribute('position', new T3.Float32BufferAttribute(verts, 3));
    newGeo.setIndex(idxs);
    newGeo.computeVertexNormals();
    aimRibbonMesh.geometry = newGeo;
    if (oldGeo) oldGeo.dispose();

    aimRibbonMat.color.setHex(isPro ? 0xffd84a : lane.team.hex);
    aimRingMat.color.setHex(isPro ? 0xffd84a : 0xffffff);
    var endPt = pts[pts.length - 1];
    aimTargetRing.position.set(lane.x + endPt.x, 0.399, endPt.z);

    if (previewBall) {
      previewBall.position.set(startX, 0.37 + BALL_R, FOUL_Z - 0.15);
    }
  }

  /* ---------------- weighty 10-pin chain-reaction physics & impact slow-mo ---------------- */
  var roll = null, slowMoTimer = null;
  function triggerImpactSlowMo(pos, color, isHeavy) {
    if (slowMoTimer) clearTimeout(slowMoTimer);
    spawnShockwave(pos.x, 0.41, pos.z, isHeavy ? 0xffd84a : color, isHeavy ? 5.6 : 3.8);
    if (GQC && GQC.Juice) {
      GQC.Juice.hitstop(isHeavy ? 46 : 34);
      GQC.Juice.shakeCamera(isHeavy ? 0.28 : 0.18, 0.32);
      GQC.Juice.spawnBurst(scene, pos, 'stars', isHeavy ? 24 : 14);
    } else {
      K.timeScale = 0.28;
      K.cam.shake(isHeavy ? .26 : .18);
      slowMoTimer = setTimeout(function () {
        K.timeScale = 1.0;
        slowMoTimer = null;
      }, 340);
    }
    K.fx.burst(pos, isHeavy ? 32 : 20, { color: [0xffd84a, 0xffffff, color], speed: 5.4, size: .16, life: .68 });
  }

  function stepPhysics(h) {
    if (!roll) return;
    var L = roll.lane, b = roll;
    if (!b.done) {
      // Exact same oiled-front + dry-backend Magnus curve hook as trajectory preview!
      if (!b.gutter && b.z > HEAD_Z - 0.4) {
        var dryFactor = b.z < 0.2 ? Math.min(1, (0.2 - b.z) / 5.4) : 0.14;
        var hookAccel = (b.spin * HOOK_ACCEL * b.hookMult + (L._oilDir || 0) * 0.65) * dryFactor;
        b.vx += hookAccel * h;
      }
      b.x += b.vx * h;
      b.z += b.vz * h;

      if (!b.gutter && Math.abs(b.x) > HALF - 0.04) {
        b.gutter = true;
        b.x = Math.sign(b.x) * (HALF + .28);
        b.vx = 0;
        b.spin = 0;
        K.sfx('gutter');
        K.fx.text('Gutter!', V(L.x + b.x, 1.4, b.z), '#8a9099', .9);
      }

      if (!b.gutter) {
        L.pins.forEach(function (p) {
          if (!p.active) return;
          var dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz);
          if (d < BALL_R + PIN_R * 1.06 && !p.hitByBall) {
            p.hitByBall = true;
            if (!b.hitFirstPin) {
              b.hitFirstPin = true;
              playBowlSfx('pins');
              triggerImpactSlowMo(V(L.x + p.x, .82, p.z), L.team.hex, b.isPro || b.sweet);
            }
            var nx = dx / (d || 1), nz = dz / (d || 1);
            var carry = (b.power || 1) * (b.massFactor || 1) * (b.sweet ? 1.14 : 1.0);
            p.vx = (b.vx * .68 + nx * 4.4) * carry;
            p.vz = (b.vz * .64 + nz * 4.2) * carry;
            p.vy = (1.85 + Math.random() * 1.65) * carry;
            knock(p);
            // Heavier Pro Golden Ball plows through the 1-3 pocket with minimal deflection!
            var deflect = 0.85 / (b.massFactor || 1);
            b.vz *= (0.91 + (b.isPro ? 0.03 : 0));
            b.vx -= nx * deflect;
          }
        });
      }
      if (b.z < PIT_Z + .25) { b.done = true; b.settle = 1.45; }
    } else {
      b.settle -= h;
    }

    // Weighty pin-to-pin chain reactions, cheek-wall messenger rebounds & 3D tumbling
    L.pins.forEach(function (p) {
      if (!p.active || (!p.down && !p.moving)) return;
      var sp = Math.hypot(p.vx, p.vz);
      if (sp > .03 || p.y > .375) {
        p.x += p.vx * h;
        p.z += p.vz * h;
        p.y += p.vy * h;
        p.vy -= 12.2 * h;
        if (p.y <= .37) {
          p.y = .37;
          if (p.vy < -.55) p.vy = -p.vy * .34;
          else p.vy = 0;
        }
        // Cheek-wall rebound for authentic flying messenger pins!
        var wallLim = HALF + 0.50;
        if (p.z < HEAD_Z + 1.2 && Math.abs(p.x) > wallLim) {
          p.x = Math.sign(p.x) * wallLim;
          p.vx = -p.vx * 0.62;
        }
        var f = Math.max(0, 1 - 2.15 * h);
        p.vx *= f;
        p.vz *= f;

        L.pins.forEach(function (q) {
          if (q === p || !q.active || q.down) return;
          var dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
          if (d < PIN_R * 2.75 && sp > 1.25) {
            var nx = dx / (d || 1), nz = dz / (d || 1);
            var chainBoost = b.sweet ? 1.12 : (b.isPro ? 1.06 : 0.96);
            q.vx = (p.vx * .64 + nx * 2.15) * chainBoost;
            q.vz = (p.vz * .64 + nz * 2.15) * chainBoost;
            q.vy = 1.15 + Math.random() * 1.1;
            knock(q);
            p.vx *= .66;
            p.vz *= .66;
          }
        });
      }
    });
  }

  function knock(p) {
    if (p.down) return;
    p.down = true;
    p.moving = true;
    var v = V(p.vx, 0, p.vz);
    if (v.lengthSq() < .01) v.set(0, 0, -1);
    p.axis = V(v.z, 0, -v.x).normalize();
    p.fall = 0;
    p.wy = rnd(-10, 10);
  }

  var ACC = 0, trailTick = 0, fpsSamples = [], lastFpsT = performance.now();
  K.onFrame(function (dt, t) {
    var nowMs = performance.now(), realDt = (nowMs - lastFpsT) / 1000;
    lastFpsT = nowMs;
    if (realDt > 0.001 && realDt < 0.25) {
      fpsSamples.push(1 / realDt);
      if (fpsSamples.length > 90) fpsSamples.shift();
    }

    ACC += Math.min(dt, .05);
    var H = 1 / 120;
    while (ACC >= H) { stepPhysics(H); ACC -= H; }

    // Pulse trajectory target ring during aim
    if (aimGuideGroup.visible) {
      var rp = 1 + Math.sin(t * 5.2) * 0.12;
      aimTargetRing.scale.set(rp, rp, 1);
    }

    lanes.forEach(function (L) {
      L.pins.forEach(function (p) {
        if (!p.active) return;
        if (p.down && p.fall < Math.PI / 2) {
          p.fall = Math.min(Math.PI / 2, p.fall + dt * 9.2);
        }
        p.mesh.position.set(p.x, p.y + (p.down ? Math.sin(p.fall) * PIN_R * .75 : 0), p.z);
        if (p.down) {
          p.mesh.quaternion.setFromAxisAngle(p.axis, -p.fall);
          if (Math.hypot(p.vx, p.vz) > .25) {
            p.mesh.rotateY(p.wy * dt);
          }
        }
        if (p.z < PIT_Z - .25 || Math.abs(p.x) > HALF + .95) p.mesh.visible = false;
      });
    });

    if (roll && roll.mesh) {
      var b = roll;
      b.age = (b.age || 0) + dt;
      if (b.age > 4.6 && (!b.done || b.settle > 0)) {
        b.done = true;
        b.settle = 0;
      }
      b.mesh.position.set(b.x, b.gutter ? .12 + BALL_R * .2 : .37 + BALL_R, b.z);
      // True 3D rolling spin + Magnus side-hook rotation
      b.mesh.userData.spin.rotation.x += (b.vz * dt / BALL_R) * 1.15;
      b.mesh.userData.spin.rotation.z -= (b.vx * dt * 1.4 + b.spin * dt * 5.5);
      b.mesh.userData.spin.rotation.y -= b.spin * dt * 3.2;

      trailTick += dt;
      if (!b.done && !b.gutter && trailTick > .032) {
        trailTick = 0;
        spawnTrail(b.lane.x + b.x, .39, b.z + .15, b.lane.team.hex, b.isPro, b.sweet);
      }
      if (b.z < PIT_Z) b.mesh.visible = false;
    }

    for (var ti = trails.length - 1; ti >= 0; ti--) {
      var tr = trails[ti];
      tr.age += dt;
      var k = tr.age / tr.life;
      if (k >= 1) {
        scene.remove(tr.mesh);
        tr.mat.dispose();
        trails.splice(ti, 1);
      } else {
        tr.mat.opacity = (1 - k) * .68;
        var sc = 1 + k * .75;
        tr.mesh.scale.set(sc, sc, 1);
      }
    }

    for (var si = shockwaves.length - 1; si >= 0; si--) {
      var sw = shockwaves[si];
      sw.age += dt;
      var sk = sw.age / sw.life;
      if (sk >= 1) {
        scene.remove(sw.mesh);
        sw.mat.dispose();
        shockwaves.splice(si, 1);
      } else {
        var ease = 1 - Math.pow(1 - sk, 3);
        var sc2 = 1 + ease * sw.maxScale;
        sw.mesh.scale.set(sc2, sc2, 1);
        sw.mat.opacity = (1 - sk) * 0.88;
      }
    }
  });

  /* ---------------- tactile Wii Sports Aim, Spin & Oscillating Power Dock ---------------- */
  var activeAimCleanup = null;

  function aim(lane, isPro, ballNum, done) {
    if (activeAimCleanup) { activeAimCleanup(); activeAimCleanup = null; }

    var posLimit = HALF * 0.72;
    var lanePosX = 0;
    var aimAngleDeg = 0;
    var spin = 0; // -1 = Left Hook, 0 = Straight, +1 = Right Hook

    // Oil Slick twist (~30% of Ball 1 turns): visible glossy oil shimmer on the lane
    if (ballNum === 1) {
      var oilDir = Math.random() < 0.30 ? (Math.random() < 0.5 ? -1 : 1) : 0;
      lane._oilDir = oilDir;
      if (lane._oilMesh) { lane.group.remove(lane._oilMesh); lane._oilMesh = null; }
      if (oilDir !== 0) {
        var om = new T3.Mesh(
          new T3.CircleGeometry(0.66, 28),
          new T3.MeshBasicMaterial({ color: 0x4fd2ff, transparent: true, opacity: 0.42, side: T3.DoubleSide })
        );
        om.rotation.x = -Math.PI / 2;
        om.scale.set(0.9, 1.85, 1);
        om.position.set(oilDir * 0.16, 0.378, 0.6);
        lane.group.add(om);
        lane._oilMesh = om;
      }
    }

    // Live 3D preview ball at the foul line + curved trajectory ribbon
    clearPreviewBall();
    previewBall = makeBall(lane.team, isPro);
    if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(previewBall, 0.40, { y: -BALL_R + 0.015, opacity: 0.32 });
    lane.group.add(previewBall);
    aimGuideGroup.visible = true;
    updateAimRibbon(lane, lanePosX, aimAngleDeg, spin, isPro);

    // Sweet-spot zone: wider & friendlier for Pro Golden Strike Ball!
    var sweetMin = isPro ? 0.68 : 0.72;
    var sweetMax = isPro ? 0.92 : 0.88;
    var meterPos = 0.25, meterDir = 1;
    var meterSpeed = isPro ? 1.15 : 1.38;

    var dock = K.ui.add(K.el('div', 'bw-bowl-dock' + (isPro ? ' is-golden' : '')));
    dock.style.setProperty('--c', lane.team.c);

    // Top row: Position Pad, Aim Angle Pad, Spin Hook Pills
    var topRow = K.el('div', 'bw-dock-row');

    // 1. Lane Position Pad
    var posPad = K.el('div', 'bw-pos-pad');
    var posL = K.el('button', 'bw-pos-btn', '◀');
    posL.type = 'button'; posL.title = 'Move Left';
    var posReadout = K.el('span', 'bw-pos-readout', 'Center');
    var posR = K.el('button', 'bw-pos-btn', '▶');
    posR.type = 'button'; posR.title = 'Move Right';
    posPad.appendChild(posL);
    posPad.appendChild(posReadout);
    posPad.appendChild(posR);

    // 2. Aim Angle Pad
    var angPad = K.el('div', 'bw-angle-pad');
    var angL = K.el('button', 'bw-pos-btn', '↖');
    angL.type = 'button'; angL.title = 'Aim Left';
    var angReadout = K.el('span', 'bw-pos-readout', '0°');
    var angR = K.el('button', 'bw-pos-btn', '↗');
    angR.type = 'button'; angR.title = 'Aim Right';
    angPad.appendChild(angL);
    angPad.appendChild(angReadout);
    angPad.appendChild(angR);

    // 3. Spin Hook Pills
    var spinGrp = K.el('div', 'bw-spin-group');
    var spinSpecs = [
      { v: -1, lbl: '↶ Left' },
      { v: 0,  lbl: '⬆ Straight' },
      { v: 1,  lbl: '↷ Right' }
    ];
    var spinBtns = spinSpecs.map(function (sp) {
      var b = K.el('button', 'bw-spin-pill' + (sp.v === spin ? ' on' : ''), sp.lbl);
      b.type = 'button';
      b.dataset.spin = String(sp.v);
      b.onclick = function (e) {
        e.stopPropagation();
        spin = sp.v;
        playBowlSfx('tick');
        syncAimUI();
      };
      spinGrp.appendChild(b);
      return b;
    });

    topRow.appendChild(posPad);
    topRow.appendChild(angPad);
    topRow.appendChild(spinGrp);
    dock.appendChild(topRow);

    // Bottom row: Oscillating Power Meter + Giant BOWL! CTA
    var botRow = K.el('div', 'bw-dock-row');
    var pwrWrap = K.el('div', 'bw-power-wrap');
    var ballTag = isPro ? '✨ Golden Strike Ball' : '🎳 Practice Ball';
    var oilTag = lane._oilDir ? (' · 🧊 Oil ' + (lane._oilDir > 0 ? '➡' : '⬅')) : '';
    var pwrHead = K.el('div', 'bw-power-head');
    var pwrLbl = K.el('span', '', ballTag + ' · Ball ' + ballNum + oilTag);
    var pwrPct = K.el('span', '', 'Power 25%');
    pwrHead.appendChild(pwrLbl);
    pwrHead.appendChild(pwrPct);
    var pwrTrack = K.el('div', 'bw-power-track');
    var pwrFill = K.el('div', 'bw-power-fill');
    var pwrSweet = K.el('div', 'bw-power-sweet', 'MAX');
    pwrSweet.style.left = Math.round(sweetMin * 100) + '%';
    pwrSweet.style.width = Math.round((sweetMax - sweetMin) * 100) + '%';
    var pwrNeedle = K.el('div', 'bw-power-needle');
    pwrTrack.appendChild(pwrFill);
    pwrTrack.appendChild(pwrSweet);
    pwrTrack.appendChild(pwrNeedle);
    pwrWrap.appendChild(pwrHead);
    pwrWrap.appendChild(pwrTrack);

    var bowlBtn = K.el('button', 'bw-bowl-btn' + (isPro ? ' is-golden' : ''), '🎳 BOWL!');
    bowlBtn.type = 'button';

    botRow.appendChild(pwrWrap);
    botRow.appendChild(bowlBtn);
    dock.appendChild(botRow);

    function syncAimUI() {
      lanePosX = clamp(lanePosX, -posLimit, posLimit);
      aimAngleDeg = clamp(aimAngleDeg, -10, 10);
      var pct = Math.round((lanePosX / posLimit) * 100);
      posReadout.textContent = Math.abs(pct) < 10 ? 'Center' : (pct < 0 ? 'Left ' + Math.abs(pct) + '%' : 'Right ' + pct + '%');
      angReadout.textContent = (aimAngleDeg > 0 ? '+' : '') + aimAngleDeg + '°';
      spinBtns.forEach(function (b) { b.classList.toggle('on', +b.dataset.spin === spin); });
      updateAimRibbon(lane, lanePosX, aimAngleDeg, spin, isPro);
    }

    posL.onclick = function (e) { e.stopPropagation(); lanePosX -= 0.14; playBowlSfx('tick'); syncAimUI(); };
    posR.onclick = function (e) { e.stopPropagation(); lanePosX += 0.14; playBowlSfx('tick'); syncAimUI(); };
    angL.onclick = function (e) { e.stopPropagation(); aimAngleDeg -= 2; playBowlSfx('tick'); syncAimUI(); };
    angR.onclick = function (e) { e.stopPropagation(); aimAngleDeg += 2; playBowlSfx('tick'); syncAimUI(); };

    // Smooth 60fps oscillating power meter
    var fn = K.onFrame(function (dt) {
      meterPos += meterDir * meterSpeed * dt;
      if (meterPos >= 1) { meterPos = 1; meterDir = -1; }
      else if (meterPos <= 0.16) { meterPos = 0.16; meterDir = 1; }
      var p = Math.round(meterPos * 100);
      pwrFill.style.width = p + '%';
      pwrNeedle.style.left = p + '%';
      pwrPct.textContent = 'Power ' + p + '%';
    });

    // Direct 3D canvas drag to slide lane position (and flick up to release!)
    var dragging = false, dragStartX = 0, dragStartY = 0, dragOrigPos = 0;
    var cv = K.renderer.domElement;
    function onPtrDown(ev) {
      if (ev.target !== cv) return;
      dragging = true;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      dragOrigPos = lanePosX;
    }
    function onPtrMove(ev) {
      if (!dragging) return;
      var dx = ev.clientX - dragStartX;
      lanePosX = dragOrigPos + (dx / Math.max(window.innerWidth * 0.28, 180)) * posLimit;
      syncAimUI();
    }
    function onPtrUp(ev) {
      if (!dragging) return;
      dragging = false;
      var dy = dragStartY - ev.clientY;
      // Upward flick on canvas (> 55px) releases the ball!
      if (dy > 55) releaseBall(false);
    }

    var mountedAt = performance.now(), released = false;
    var autoTimers = [];

    function cleanupAim() {
      autoTimers.forEach(clearTimeout);
      autoTimers = [];
      K.offFrame(fn);
      dock.remove();
      removeEventListener('keydown', onKey);
      cv.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerup', onPtrUp);
      aimGuideGroup.visible = false;
      clearPreviewBall();
      activeAimCleanup = null;
    }
    activeAimCleanup = cleanupAim;

    function releaseBall(fromAuto) {
      if (released) return;
      if (!fromAuto && performance.now() - mountedAt < 220) return;
      released = true;
      cleanupAim();
      var isSweet = meterPos >= sweetMin && meterPos <= sweetMax;
      var speedMult = isSweet ? 1.18 : (0.76 + meterPos * 0.36);
      if (isSweet) playBowlSfx('sweet');
      done(lanePosX, aimAngleDeg, spin, speedMult, isSweet);
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault(); lanePosX -= 0.12; syncAimUI();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault(); lanePosX += 0.12; syncAimUI();
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault(); aimAngleDeg -= 2; syncAimUI();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault(); aimAngleDeg += 2; syncAimUI();
      } else if (e.key === '1') {
        spin = -1; syncAimUI();
      } else if (e.key === '2') {
        spin = 0; syncAimUI();
      } else if (e.key === '3') {
        spin = 1; syncAimUI();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        releaseBall(false);
      }
    }

    bowlBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      releaseBall(false);
    });
    addEventListener('keydown', onKey);
    cv.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointermove', onPtrMove);
    window.addEventListener('pointerup', onPtrUp);

    var autoRoll = K.DEMO || (K.isAI && K.isAI(lane.team));
    if (autoRoll) {
      // Smart AI lines up a pocket shot with curve hook!
      autoTimers.push(setTimeout(function () {
        if (released) return;
        spin = Math.random() < 0.5 ? -1 : 1;
        lanePosX = -spin * 0.24 + rnd(-0.12, 0.12);
        aimAngleDeg = -spin * 2;
        syncAimUI();
      }, 360));
      autoTimers.push(setTimeout(function () {
        if (!released) releaseBall(true);
      }, 900 + Math.random() * 350));
    }
  }

  /* ---------------- characters & live hand-held bowling ball ---------------- */
  var heldBall = null, heldBallOwner = -1, _handPos = new T3.Vector3();
  function showHeldBall(ti, isPro) {
    hideHeldBall();
    if (ti < 0 || ti >= nTeams || !TEAMS[ti]) return;
    heldBall = makeBall(TEAMS[ti], isPro);
    heldBall.scale.setScalar(0.68);
    scene.add(heldBall);
    heldBallOwner = ti;
  }
  function hideHeldBall() {
    if (heldBall) { scene.remove(heldBall); heldBall = null; }
    heldBallOwner = -1;
  }

  K.onFrame(function (dt) {
    mons.forEach(function (m) { if (m) m.update(dt * (m._pace || 1)); });
    if (heldBall && heldBallOwner >= 0 && mons[heldBallOwner]) {
      var m0 = mons[heldBallOwner];
      var rb = m0.bones && m0.bones.RightHand;
      if (rb && charHolders[heldBallOwner] && charHolders[heldBallOwner].visible) {
        m0.root.updateMatrixWorld(true);
        rb.getWorldPosition(_handPos);
        heldBall.position.copy(_handPos).add(V(0, -0.06, -0.10));
        heldBall.visible = true;
      } else {
        heldBall.visible = false;
      }
    }
    var camPos = K.camera ? K.camera.position : null;
    charHolders.forEach(function (h, i) {
      if (!h) return;
      if (i >= nTeams) { h.visible = false; return; }
      if (phase === 'end' || phase === 'title') { h.visible = true; return; }
      var tooClose = camPos ? (camPos.distanceTo(h.position) < 4.1) : false;
      var hideForAimOrRoll = ((phase === 'roll' || phase === 'aim') && i === turnI && camPos && camPos.z > FOUL_Z - 1.5);
      h.visible = !(tooClose || hideForAimOrRoll);
    });
    if (phase === 'roll') {
      turnMarker.visible = false;
    } else if (phase === 'ask' || phase === 'aim') {
      var mTooClose = camPos ? (camPos.distanceTo(turnMarker.position) < 3.1) : false;
      turnMarker.visible = !mTooClose && turnI >= 0 && turnI < nTeams;
      if (turnMarker.userData.arrow) turnMarker.userData.arrow.visible = false;
    }
  });

  function monSpot(i) { return V(laneX(i) - HALF * 0.58, .26, FOUL_Z + 1.45); }
  function placeCharacters() {
    charHolders.forEach(function (h, i) {
      if (!h) return;
      h.visible = i < nTeams;
      if (i < nTeams) {
        h.position.copy(monSpot(i));
        h.rotation.y = Math.PI;
      }
    });
  }

  /* ---------------- camera (Wii Sports chase & dramatic low-angle pin-deck action!) ---------------- */
  function setFov(f) {
    if (K.camera.fov !== f) { K.camera.fov = f; K.camera.updateProjectionMatrix(); }
  }
  function shot(name, lane) {
    K.cam.follow = null;
    var isPortrait = (K.camera.aspect || 1.5) < 0.9;
    setFov(/ask|aim|roll|pins/.test(name) ? (isPortrait ? 46 : 36) : (isPortrait ? 48 : 38));
    if (name === 'title') {
      K.cam.follow = function () {
        var sway = nTeams >= 4 ? 0.9 : 1.5;
        var a = Math.sin(K.now * .18) * sway;
        var zBack = (nTeams >= 4 ? FOUL_Z + 12.2 : (nTeams === 3 ? FOUL_Z + 10.6 : FOUL_Z + 8.8)) + (isPortrait ? 3.5 : 0);
        var yCam = (nTeams >= 4 ? 5.9 : (nTeams === 3 ? 5.2 : 4.7)) + (isPortrait ? 1.1 : 0);
        K.cam.tPos.set(a, yCam, zBack);
        K.cam.tLook.set(0, isPortrait ? -0.45 : .12, -2.4);
      };
      K.cam.k = 1.5;
    }
    if (name === 'ask') {
      if (isPortrait) {
        var xP = lane ? lane.x * 0.28 : 0;
        K.cam.set(V(xP, 5.1, FOUL_Z + 9.4), V(xP, -1.15, -3.6), 2.5);
      } else {
        var zAsk = nTeams >= 4 ? FOUL_Z + 8.2 : FOUL_Z + 6.4;
        var yAsk = nTeams >= 4 ? 4.35 : 3.9;
        var xFocus = nTeams >= 4 ? lane.x * 0.42 : lane.x * 0.65;
        K.cam.set(V(xFocus, yAsk, zAsk), V(xFocus, -0.35, -3.5), 2.5);
      }
    }
    if (name === 'aim') K.cam.set(V(lane.x, 2.30, FOUL_Z + 4.95), V(lane.x, .38, -3.2), 3.0);
    if (name === 'roll') {
      K.cam.follow = function () {
        var z = roll ? Math.max(roll.z, HEAD_Z + 1.4) : 0;
        var bx = roll ? roll.x : 0;
        var progress = clamp((FOUL_Z - z) / (FOUL_Z - HEAD_Z), 0, 1);
        var yFollow = 2.05 - progress * 0.58;
        K.cam.tPos.set(lane.x + bx * .42, yFollow, z + 3.15);
        K.cam.tLook.set(lane.x + bx * .18, .44, Math.min(z - 3.8, HEAD_Z - 0.5));
      };
      K.cam.k = 4.2;
    }
    if (name === 'pins') {
      // Dramatic low-angle side pin-deck sports broadcast camera!
      var sideSign = (roll && roll.spin < 0) ? -1 : 1;
      K.cam.set(V(lane.x + sideSign * 1.48, 1.32, HEAD_Z + 2.75), V(lane.x, .48, HEAD_Z - .75), 4.2);
    }
    if (name === 'end') {
      K.cam.follow = function () {
        var a = Math.sin(K.now * .28) * 1.3;
        K.cam.tPos.set(a, 3.15, FOUL_Z + 7.6);
        K.cam.tLook.set(0, 1.35, FOUL_Z + 1.0);
      };
      K.cam.k = 2;
    }
  }

  /* ---------------- 3-step How to Play Modal ---------------- */
  var HOWTO_STEPS = [
    { ico: '🎤', c: '#ff5fa2', t: '1. Answer to Power Up', s: 'Answer right for the Golden Strike Ball! Wrong answer? You still get a Practice Ball!' },
    { ico: '🎯', c: '#4f9dff', t: '2. Position, Spin & Aim', s: 'Move left or right, choose your curve spin, and watch the live 3D guide!' },
    { ico: '🎳', c: '#2fc58a', t: '3. Hit the Gold Zone!', s: 'Tap BOWL in the bright gold zone! Knock all 10 for a STRIKE (X) or finish them for a SPARE (/)!' }
  ];
  function openHowTo(onClose) {
    var existing = document.querySelector('.bw-howto-modal');
    if (existing) existing.remove();
    var modal = K.ui.add(K.el('div', 'bw-howto-modal'));
    var card = K.el('div', 'bw-howto-card');
    card.innerHTML = '<h2 class="bw-howto-title">🎳 How to Play Bowling 3D</h2>';
    var grid = K.el('div', 'bw-steps');
    HOWTO_STEPS.forEach(function (st, idx) {
      var box = K.el('div', 'bw-step');
      box.style.setProperty('--sc', st.c);
      box.innerHTML =
        '<span class="bw-step-num">' + (idx + 1) + '</span>' +
        '<div class="bw-step-ico">' + st.ico + '</div>' +
        '<b>' + st.t + '</b>' +
        '<p>' + st.s + '</p>';
      var sayBtn = K.el('button', 'bw-step-say', '🔊 Listen');
      sayBtn.type = 'button';
      sayBtn.onclick = function () { K.sfx('hello'); K.say(st.s); };
      box.appendChild(sayBtn);
      grid.appendChild(box);
    });
    card.appendChild(grid);
    var closeBtn = K.el('button', 'btn green', '👍 Got It! Let’s Bowl!');
    closeBtn.type = 'button';
    closeBtn.onclick = function () {
      try { localStorage.setItem('eaa_howto_bowling3d_v1', '1'); } catch (e) {}
      modal.remove();
      if (typeof onClose === 'function') onClose();
    };
    card.appendChild(closeBtn);
    modal.appendChild(card);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeBtn.onclick(); });
    K.say('How to play Bowling! Step 1: Answer right for the Golden Strike Ball. Step 2: Move left or right and pick your spin hook. Step 3: Tap Bowl in the gold zone for a strike or spare!');
  }

  function addHelpTopButton() {
    var tb = document.querySelector('.topbtns');
    if (!tb || tb.querySelector('.bw-help-ibtn')) return;
    var hb = K.el('button', 'ibtn bw-help-ibtn', '❓');
    hb.type = 'button';
    hb.title = 'How to Play';
    hb.onclick = function () { openHowTo(); };
    tb.insertBefore(hb, tb.firstChild);
  }

  /* ---------------- live turn banner, authentic frame strip & team scoreboard ---------------- */
  var hud = null, turnBannerEl = null, liveBoardEl = null, frameStripEl = null, calloutEl = null, calloutTimer = null;

  function showCallout(titleText, kind, durationMs, subText) {
    if (calloutEl) { calloutEl.remove(); calloutEl = null; }
    if (calloutTimer) { clearTimeout(calloutTimer); calloutTimer = null; }
    var html = '<span class="bw-callout-title">' + titleText + '</span>' +
      (subText ? '<span class="bw-callout-sub">' + subText + '</span>' : '');
    calloutEl = K.ui.add(K.el('div', 'bw-callout' + (kind ? (' is-' + kind) : ''), html));
    calloutTimer = setTimeout(function () {
      if (calloutEl) { calloutEl.remove(); calloutEl = null; }
      calloutTimer = null;
    }, durationMs || 1800);
  }

  function updateLiveScoreUI(activeI, actionHint) {
    if (turnBannerEl && activeI >= 0 && TEAMS[activeI]) {
      var t = TEAMS[activeI];
      turnBannerEl.style.setProperty('--c', t.c);
      var suffix = actionHint || ('<b>Team ' + t.name + '’s Turn!</b> (Ball ' + ballInFrame + ')');
      turnBannerEl.innerHTML = '<span class="bw-turn-dot"></span><span>Frame ' + (round + 1) + ' of ' + ROUNDS + ' · ' + suffix + '</span>';
    }

    // Authentic Bowling Frame Strip for the active team (showing X Strikes & / Spares!)
    if (frameStripEl && activeI >= 0 && TEAMS[activeI]) {
      var at = TEAMS[activeI];
      frameStripEl.style.setProperty('--c', at.c);
      var fHtml = at.frames.map(function (fr, fi) {
        var syms = formatFrameSymbols(fr);
        var c1 = syms[0], c2 = syms[1];
        var cls1 = c1 === '-' ? ' is-gutter' : '';
        var cls2 = c2 === 'X' ? ' is-strike' : (c2 === '/' ? ' is-spare' : (c2 === '-' ? ' is-gutter' : ''));
        return '<div class="bw-frame-box' + (fi === round ? ' is-current' : '') + (fi === ROUNDS - 1 ? ' is-final' : '') + '">' +
          '<div class="bw-frame-num"><span>F' + (fi + 1) + '</span></div>' +
          '<div class="bw-frame-rolls">' +
            '<span class="bw-roll-chip' + cls1 + '">' + c1 + '</span>' +
            '<span class="bw-roll-chip' + cls2 + '">' + c2 + '</span>' +
          '</div>' +
          '<div class="bw-frame-sum">' + (fr.cum !== null ? fr.cum : '') + '</div>' +
        '</div>';
      }).join('');
      frameStripEl.innerHTML = fHtml +
        '<div class="bw-frame-total"><small>' + at.name + '</small><b>' + at.score + '</b></div>';
    }

    // Multi-team compact scorecard
    if (liveBoardEl) {
      var rowsHtml = TEAMS.map(function (t, ti) {
        var cells = [];
        for (var r = 0; r < ROUNDS; r++) {
          var fr = t.frames[r];
          var cls = '', txt = '·';
          if (fr && fr.r1 !== null) {
            if (fr.isStrike) { cls = ' strike'; txt = 'X'; }
            else if (fr.isSpare) { cls = ' spare'; txt = '/'; }
            else if (fr.r2 !== null) { txt = String(fr.r1 + fr.r2); }
            else { txt = String(fr.r1); }
          }
          cells.push('<span class="bw-fcell' + cls + '">' + txt + '</span>');
        }
        return '<div class="bw-live-row' + (ti === activeI ? ' on' : '') + '" style="--c:' + t.c + '">' +
          '<b>' + t.name + '</b>' +
          '<div class="bw-live-frames">' + cells.join('') + '</div>' +
          '<span class="bw-live-tot">' + t.score + '</span>' +
        '</div>';
      }).join('');
      liveBoardEl.innerHTML = '<div class="bw-live-head">🎳 Scorecard · ' + ROUNDS + ' Frames</div>' + rowsHtml;
    }
  }

  /* ---------------- game flow ---------------- */
  var phase = 'loading', round = 0, turnI = 0, ballInFrame = 1, activeIsPro = true;
  var demoN = 0, DEMO_WRONG = [3, 7], uiRunId = 0;

  function afterWall(ms, fn) {
    var tok = uiRunId;
    return setTimeout(function () { if (tok === uiRunId) fn(); }, ms);
  }

  function rebuildSetup(newTeams, newRounds) {
    nTeams = clamp(newTeams || nTeams, 2, 4);
    ROUNDS = clamp(newRounds || ROUNDS, 1, 5);
    initTeams();
    buildLanes();
    placeCharacters();
  }

  /* ---------------- Nintendo-style Split 100dvh Title Screen ---------------- */
  function title() {
    uiRunId++;
    if (activeAimCleanup) activeAimCleanup();
    clearPreviewBall();
    aimGuideGroup.visible = false;
    phase = 'title';
    window.__k3phase = 'title';
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    setTurnMarker(-1);
    K.ui.clear();
    shot('title');
    K.cam.snap();

    var shell = K.ui.add(K.el('div', 'bw-title-shell'));

    var topZone = K.el('div', 'bw-title-top');
    topZone.innerHTML =
      '<img class="logo" src="art/logo.png" alt="Bowling 3D" onerror="this.remove()">' +
      '<div class="say" id="bw-sub-rules" style="--c:#ff5fa2">🎳 Spin, curve &amp; bowl for STRIKES (X) &amp; SPARES (/) · ' + ROUNDS + ' frames!</div>';
    shell.appendChild(topZone);

    var dock = K.el('div', 'bw-title-dock');
    var controls = K.el('div', 'bw-title-controls');

    // Interactive Teams (2..4) and Frames (2..5) selector row — updates IN PLACE without re-calling title()!
    var setup = K.el('div', 'bw-setup');
    var tGrp = K.el('div', 'bw-setup-grp', '<span>👥 Teams:</span>');
    var teamBtns = [];
    [2, 3, 4].forEach(function (nt) {
      var b = K.el('button', 'bw-pill' + (nt === nTeams ? ' on' : ''), String(nt));
      b.type = 'button';
      b.dataset.val = String(nt);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nt, ROUNDS);
        teamBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === nTeams); });
        renderClsSlot();
      };
      teamBtns.push(b);
      tGrp.appendChild(b);
    });

    var rGrp = K.el('div', 'bw-setup-grp', '<span>🎳 Frames:</span>');
    var roundBtns = [];
    [2, 3, 4, 5].forEach(function (nr) {
      var b = K.el('button', 'bw-pill' + (nr === ROUNDS ? ' on' : ''), String(nr));
      b.type = 'button';
      b.dataset.val = String(nr);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nTeams, nr);
        roundBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === ROUNDS); });
        var sub = document.getElementById('bw-sub-rules');
        if (sub) sub.innerHTML = '🎳 Spin, curve &amp; bowl for STRIKES (X) &amp; SPARES (/) · ' + ROUNDS + ' frames!';
      };
      roundBtns.push(b);
      rGrp.appendChild(b);
    });
    setup.appendChild(tGrp);
    setup.appendChild(rGrp);
    controls.appendChild(setup);

    var clsSlot = K.el('div', 'bw-title-cls');
    function renderClsSlot() {
      clsSlot.innerHTML = '';
      K.cls.setupRow(clsSlot, nTeams);
    }
    renderClsSlot();
    controls.appendChild(clsSlot);
    dock.appendChild(controls);

    var cta = K.el('div', 'bw-title-cta');
    var rows = K.el('div', 'rows');
    var howBtn = K.el('button', 'btn soft', '❓ How to Play');
    howBtn.type = 'button';
    howBtn.onclick = function () { K.audio(); K.loadSounds(['hello']); openHowTo(); };
    var go = K.el('button', 'btn green', '▶ Play Bowling!');
    go.type = 'button';
    go.onclick = function () {
      K.audio();
      K.loadSounds(['hello', 'correct', 'wrong', 'roll', 'strike', 'pins', 'gutter', 'whoosh', 'win', 'music', 'crowd']);
      K.loop('music', .22);
      K.loop('crowd', .14);
      K.cls.assign(TEAMS);
      start();
    };
    rows.appendChild(howBtn);
    rows.appendChild(go);
    cta.appendChild(rows);
    dock.appendChild(cta);

    shell.appendChild(dock);
    K.ui.topButtons();
    addHelpTopButton();

    mons.slice(0, nTeams).forEach(function (m, i) {
      K.after(.35 + i * .4, function () {
        if (phase === 'title' && m) {
          m.setState('hello');
          K.after(1.3, function () { if (phase === 'title') m.setState('idle'); });
        }
      });
    });

    var seenHowTo = false;
    try { seenHowTo = localStorage.getItem('eaa_howto_bowling3d_v1') === '1'; } catch (e) {}
    if (K.Q.has('howto') || (!seenHowTo && !K.DEMO && !K.CAPTURE)) {
      afterWall(350, function () { if (phase === 'title') openHowTo(); });
    }
    if (K.DEMO) afterWall(1600, function () { if (phase === 'title') go.onclick(); });
  }

  function start() {
    uiRunId++;
    initTeams();
    lanes.forEach(rackPins);
    K.ui.clear();
    K.ui.topButtons();
    addHelpTopButton();
    hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' 🎳'; });
    turnBannerEl = K.ui.add(K.el('div', 'bw-turn-banner'));
    frameStripEl = K.ui.add(K.el('div', 'bw-frame-strip'));
    liveBoardEl = K.ui.add(K.el('div', 'bw-live-board'));
    hud.refresh(-1);
    round = 0;
    turnI = 0;
    ballInFrame = 1;
    nextTurn();
  }

  function beginAimPhase(lane, isPro, ballNum) {
    var t = lane.team, m = mons[lane.i];
    shot('aim', lane);
    showHeldBall(lane.i, isPro);
    afterWall(220, function () {
      phase = 'aim';
      window.__k3phase = 'aim';
      var hint = ballNum === 2
        ? '✨ <b>Team ' + t.name + '</b>: Ball 2 — Go for the SPARE!'
        : (isPro ? '🌟 <b>Team ' + t.name + '</b>: Golden Ball! Aim, Spin &amp; Bowl!' : '🎳 <b>Team ' + t.name + '</b>: Practice Ball! Aim &amp; Bowl!');
      updateLiveScoreUI(lane.i, hint);
      if (m) m.setState('ready');
      aim(lane, isPro, ballNum, function (x, angleDeg, spin, speedMult, isSweet) {
        hideHeldBall();
        bowl(lane, x, angleDeg, spin, isPro, speedMult, isSweet);
      });
    });
  }

  function nextTurn() {
    if (turnI >= nTeams) { turnI = 0; round++; }
    if (round >= ROUNDS) return finish();
    var lane = lanes[turnI], t = lane.team, m = mons[turnI];
    ballInFrame = 1;
    activeIsPro = true;
    phase = 'ask';
    window.__k3phase = 'ask';
    hud.refresh(turnI);
    setTurnMarker(turnI);
    updateLiveScoreUI(turnI, '🎤 <b>Team ' + t.name + '</b>: Answer for the Golden Strike Ball!');
    demoN++;
    rackPins(lane);
    if (turnI === 0) K.ui.big('Frame ' + (round + 1) + ' of ' + ROUNDS, 1.2, true);
    shot('ask', lane);
    if (m) {
      m.setState('hello');
      afterWall(650, function () { if (phase === 'ask') m.setState('ready'); });
    }
    K.sfx('hello');
    afterWall(450, function () {
      if (phase !== 'ask') return;
      var qObj = QS.next();
      K.ui.ask(qObj, t, {
        prompt: 'answer right for the Golden Strike Ball!',
        demoRight: DEMO_WRONG.indexOf(demoN) < 0,
        onAnswer: function (ok) {
          activeIsPro = !!ok;
          if (ok) {
            K.sfx('correct');
            if (m) m.setState('cheer');
            K.fx.burst(monSpot(turnI).add(V(0, 1.2, 0)), 22, { color: [t.hex, 0xffd84a], speed: 4.2, size: .14, life: .55 });
            K.ui.toast('✨ GOLDEN STRIKE BALL UNLOCKED!', 1.4, '#ffb320');
            beginAimPhase(lane, true, 1);
          } else {
            // Zero-shame ESL: echo right answer aloud & still let the child aim, spin & bowl with a Practice Ball!
            K.sfx('wrong');
            if (m) m.setState('sad');
            var rightAns = qObj && (qObj.a || qObj.ans || (qObj.opts && qObj.opts[qObj.ok]));
            if (rightAns && typeof rightAns === 'string') {
              K.say('Good try! The answer is: ' + rightAns + '. Now roll your practice ball!');
            } else {
              K.say('Good try! Roll your practice ball!');
            }
            K.ui.toast('🎳 Practice Ball! Aim &amp; bowl your best!', 1.6, t.c);
            afterWall(650, function () {
              beginAimPhase(lane, false, 1);
            });
          }
        }
      });
    });
  }

  function bowl(lane, x, angleDeg, spin, isPro, speedMult, isSweet) {
    phase = 'roll';
    window.__k3phase = 'roll';
    var t = lane.team, m = mons[lane.i], ball = makeBall(t, isPro);
    if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(ball, 0.42, { y: -BALL_R + 0.015, opacity: 0.34 });
    if (GQC && GQC.Juice) GQC.Juice.squashStretch(ball, 1.24, 0.80, 1.24, 0.26);
    lane.group.add(ball);

    var pwr = speedMult || 1;
    var baseSpeed = (isPro ? 10.6 : 9.2) * pwr;
    var angleRad = ((angleDeg || 0) * Math.PI) / 180;
    roll = {
      lane: lane,
      mesh: ball,
      x: clamp(x, -HALF + .1, HALF - .1),
      z: FOUL_Z - .15,
      vx: Math.sin(angleRad) * baseSpeed,
      vz: -Math.cos(angleRad) * baseSpeed,
      spin: spin || 0,
      hookMult: isPro ? 1.15 : 0.92,
      massFactor: isPro ? 1.26 : 0.90,
      isPro: !!isPro,
      power: pwr,
      sweet: !!isSweet,
      gutter: false,
      hitFirstPin: false,
      done: false,
      settle: 0
    };

    if (isSweet) {
      K.ui.toast('⚡ GOLDEN SWEET-SPOT POWER!', 1.25, '#2fc58a');
      K.fx.burst(V(lane.x + roll.x, .6, FOUL_Z - .4), 18, { color: [0xffd84a, t.hex], speed: 3.8, size: .14, life: .5 });
    }
    if (m) {
      m.root.parent.rotation.y = Math.PI;
      m.setState('bowl');
      K.after(.95, function () { m.setState('idle'); });
    }
    K.sfx('roll');
    shot('roll', lane);

    var speedPill = K.ui.add(K.el('div', 'bw-speed-pill', '<small>SPEED</small><b>' + Math.round(baseSpeed * 2.65) + ' km/h</b>'));
    var fn = K.onFrame(function () {
      if (roll && roll.z < HEAD_Z + 2.8 && !roll.camPins) {
        roll.camPins = true;
        shot('pins', lane);
      }
      if (roll && roll.done && roll.settle <= 0) {
        K.offFrame(fn);
        if (speedPill) speedPill.remove();
        result(lane);
      }
    });
  }

  function result(lane) {
    K.timeScale = 1.0;
    var t = TEAMS[lane.i] || lane.team, m = mons[lane.i];
    var fr = t.frames[round];
    var knockedNow = lane.pins.filter(function (p) { return p.active && p.down; }).length;
    var standingAfter = lane.pins.filter(function (p) { return p.active && !p.down; }).length;
    var goldDownNow = lane.pins.some(function (p) { return p.active && p.isGold && p.down; });

    if (roll && roll.mesh) lane.group.remove(roll.mesh);
    roll = null;

    var head = V(lane.x, 1.85, HEAD_Z);
    var goldBonus = goldDownNow ? 3 : 0;

    if (ballInFrame === 1) {
      fr.r1 = knockedNow;
      var isStrike = knockedNow === 10;
      if (isStrike) {
        fr.isStrike = true;
        fr.done = true;
        fr.bonus = 5 + goldBonus;
        var strikePts = 10 + fr.bonus;
        t.score += strikePts;
        fr.cum = t.score;
        t.strikes++;
        t.rolls.push(10);

        if (lane._oilMesh) { lane.group.remove(lane._oilMesh); lane._oilMesh = null; lane._oilDir = 0; }
        hud.refresh(lane.i); hud.bump(lane.i); updateLiveScoreUI(lane.i);

        K.sfx('strike');
        playBowlSfx('strike');
        showCallout('⚡ STRIKE! 🎳', 'strike', 2100, '+' + strikePts + ' pts' + (goldDownNow ? ' (includes 🌟 +3 Golden Pin!)' : ' (+5 Strike Bonus!)'));
        spawnShockwave(lane.x, 0.42, HEAD_Z, 0xffd84a, 6.8);
        spawnShockwave(lane.x, 0.44, HEAD_Z, t.hex, 5.2);
        K.fx.confetti(head.clone().add(V(0, 1.1, 0)), 180);
        if (GQC && GQC.Juice) GQC.Juice.popupScore('⚡ STRIKE! +' + strikePts, head.clone(), K.camera, '#ffb320');
        K.say('Strike! Amazing roll!');
        K.cam.shake(.34);
        if (m) m.setState('cheer');

        afterWall(2100, function () {
          if (m) { m.setState('idle'); m.root.parent.rotation.y = 0; }
          turnI++;
          nextTurn();
        });
      } else {
        // Ball 1 left pins standing -> award Ball 1 pins + Golden Pin if hit, sweep fallen pins, and launch Ball 2 Spare shot!
        var ball1Pts = knockedNow + goldBonus;
        t.score += ball1Pts;
        fr.bonus += goldBonus;
        hud.refresh(lane.i); hud.bump(lane.i); updateLiveScoreUI(lane.i);

        if (goldDownNow) {
          showCallout('🌟 GOLDEN PIN! +3 Bonus!', 'golden', 1400);
        }
        if (knockedNow > 0) {
          K.sfx('pins');
          K.fx.text('+' + ball1Pts + ' pins! (' + standingAfter + ' left)', head, t.c, 1.25);
          if (GQC && GQC.Juice) GQC.Juice.popupScore('+' + ball1Pts + ' PINS!', head.clone(), K.camera, t.c);
          K.say(knockedNow + (knockedNow === 1 ? ' pin! ' : ' pins! ') + 'Roll Ball 2 for a spare!');
          if (m) m.setState(knockedNow >= 6 ? 'cheer' : 'clap');
        } else {
          K.fx.text('Gutter · Ball 2!', head, '#8a9099', 1.1);
          K.say('Good try! Roll Ball 2!');
          if (m) m.setState('shrug');
        }

        ballInFrame = 2;
        afterWall(1350, function () {
          sweepFallenPins(lane, function () {
            beginAimPhase(lane, activeIsPro, 2);
          });
        });
      }
    } else {
      // Ball 2 (Spare Attempt!)
      fr.r2 = knockedNow;
      fr.done = true;
      var isSpare = standingAfter === 0;
      if (lane._oilMesh) { lane.group.remove(lane._oilMesh); lane._oilMesh = null; lane._oilDir = 0; }

      var spareBonus = isSpare ? 3 : 0;
      var ball2Pts = knockedNow + spareBonus + goldBonus;
      t.score += ball2Pts;
      fr.bonus += spareBonus + goldBonus;
      fr.cum = t.score;
      t.rolls.push(fr.r1 + fr.r2);

      if (isSpare) t.spares++;
      hud.refresh(lane.i); hud.bump(lane.i); updateLiveScoreUI(lane.i);

      if (isSpare) {
        fr.isSpare = true;
        updateLiveScoreUI(lane.i);
        K.sfx('strike');
        playBowlSfx('spare');
        showCallout('✨ SPARE! /', 'spare', 2000, '+' + ball2Pts + ' pts (+3 Spare Bonus!)');
        spawnShockwave(lane.x, 0.42, HEAD_Z, 0x4f9dff, 5.8);
        K.fx.confetti(head.clone().add(V(0, 1.0, 0)), 120);
        if (GQC && GQC.Juice) GQC.Juice.popupScore('✨ SPARE! +' + ball2Pts, head.clone(), K.camera, '#4f9dff');
        K.say('Spare! Great finish!');
        if (m) m.setState('cheer');
      } else if (knockedNow > 0) {
        K.sfx('pins');
        if (goldDownNow) showCallout('🌟 GOLDEN PIN! +3', 'golden', 1400);
        K.fx.text('+' + ball2Pts + (ball2Pts === 1 ? ' pin!' : ' pins!'), head, t.c, 1.25);
        if (GQC && GQC.Juice) GQC.Juice.popupScore('+' + ball2Pts, head.clone(), K.camera, t.c);
        K.say((fr.r1 + fr.r2) + ' pins total!');
        if (m) m.setState('clap');
      } else {
        K.fx.text((fr.r1 + fr.r2) + ' pins total', head, '#8a9099', 1.1);
        K.say('Good frame!');
        if (m) m.setState('idle');
      }

      afterWall(1850, function () {
        if (m) { m.setState('idle'); m.root.parent.rotation.y = 0; }
        turnI++;
        nextTurn();
      });
    }
  }

  /* ---------------- 3-step 3D victory podium & clean end screen (zero HUD overlap!) ---------------- */
  function buildPodium3D(order) {
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    var stepSpecs = [
      { rank: 1, x: 0,    h: 0.95, w: 1.9, col: 0xffd84a, medal: '1' },
      { rank: 2, x: -2.1, h: 0.68, w: 1.7, col: 0xdce4f2, medal: '2' },
      { rank: 3, x: 2.1,  h: 0.48, w: 1.7, col: 0xf0a868, medal: '3' },
      { rank: 4, x: 4.1,  h: 0.32, w: 1.5, col: 0xe9e2f5, medal: '4' }
    ];
    var pz = FOUL_Z + 1.15;
    order.forEach(function (ti, rk) {
      var sp = stepSpecs[rk] || stepSpecs[3], t = TEAMS[ti];
      var g = new T3.Group();
      g.position.set(sp.x, 0, pz);
      podiumGroup.add(g);

      var base = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .52, sp.w * .58, sp.h, 28),
        new T3.MeshStandardMaterial({ color: sp.col, roughness: .32, metalness: .08 })
      );
      base.position.y = .18 + sp.h / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      var cap = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .55, sp.w * .55, .1, 28),
        new T3.MeshStandardMaterial({ color: t.hex, roughness: .3 })
      );
      cap.position.y = .18 + sp.h + .04;
      g.add(cap);

      var numLab = K.label('#' + sp.rank + ' ' + t.name, t.c);
      numLab.scale.multiplyScalar(.68);
      numLab.position.set(0, .18 + sp.h + 1.85, 0);
      g.add(numLab);

      if (rk === 0 && trophyModel) {
        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(.45);
        tr.position.set(.56, .18 + sp.h + .05, sp.w * .34);
        g.add(tr);
      }

      var m = mons[ti];
      if (m && m.root.parent) {
        m.root.parent.children.forEach(function (c) { if (c.isSprite) c.visible = false; });
        m.root.parent.position.set(sp.x - (rk === 0 ? .12 : 0), .22 + sp.h + .06, pz - .05);
        m.root.parent.rotation.set(0, 0, 0);
        m.setState(rk === 0 ? 'cheer' : 'clap');
      }
    });
  }

  function finish() {
    phase = 'end';
    window.__k3phase = 'end';
    if (activeAimCleanup) activeAimCleanup();
    clearPreviewBall();
    aimGuideGroup.visible = false;
    setTurnMarker(-1);

    // Hide .hud and gameplay overlays so the Podium winner never overlaps the top bar!
    var hudNode = document.querySelector('.hud');
    if (hudNode) hudNode.remove();
    if (turnBannerEl) { turnBannerEl.remove(); turnBannerEl = null; }
    if (frameStripEl) { frameStripEl.remove(); frameStripEl = null; }
    if (liveBoardEl) { liveBoardEl.remove(); liveBoardEl = null; }
    if (calloutEl) { calloutEl.remove(); calloutEl = null; }

    var order = TEAMS.map(function (t, i) { return i; }).sort(function (a, b) {
      return TEAMS[b].score - TEAMS[a].score;
    });
    var best = TEAMS[order[0]];
    buildPodium3D(order);

    shot('end');
    K.sfx('win');
    K.fx.confetti(V(0, 4.2, FOUL_Z + 1), 240);
    K.after(.8, function () { K.fx.confetti(V(-2.2, 3.8, FOUL_Z + 1), 120); K.fx.confetti(V(2.2, 3.8, FOUL_Z + 1), 120); });
    K.ui.big('🏆 Team ' + best.name + ' Wins!', 2.3, true);
    K.say('Team ' + best.name + ' wins the bowling trophy!');

    afterWall(2000, function () {
      var box = K.ui.add(K.el('div', 'endbox'));
      var tableRows = order.map(function (ti, rk) {
        var t = TEAMS[ti];
        var cells = t.frames.map(function (fr) {
          var cls = fr.isStrike ? ' strike' : (fr.isSpare ? ' spare' : '');
          var txt = fr.isStrike ? 'X' : (fr.isSpare ? '/' : (fr.r1 === null ? '·' : String((fr.r1 || 0) + (fr.r2 || 0))));
          return '<span class="bw-fcell' + cls + '">' + txt + '</span>';
        }).join('');
        var badges = (t.strikes ? '⚡×' + t.strikes + ' ' : '') + (t.spares ? '✨×' + t.spares + ' ' : '');
        return '<div class="bw-table-row" style="--c:' + t.c + '">' +
          '<span class="bw-rank">' + (rk + 1) + '</span>' +
          '<b>' + t.name + '</b>' +
          '<div class="bw-live-frames">' + cells + '</div>' +
          '<i>' + (badges ? badges + '· ' : '') + t.score + ' pts</i>' +
        '</div>';
      }).join('');

      box.innerHTML =
        '<div class="say" style="--c:' + best.c + ';font-size:1.5rem">🏆 Team ' + best.name + ' · ' + best.score + ' points!</div>' +
        '<div class="bw-table">' + tableRows + '</div>';

      var rows = K.el('div', 'rows');
      var again = K.el('button', 'btn green', '↻ Play again');
      again.type = 'button';
      again.onclick = function () { location.href = location.pathname + location.search; };
      var back = K.el('button', 'btn soft', '🏠 Back to games');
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
      K.cls.pointsPanel(box, TEAMS, { game: 'bowling3d', title: 'Bowling 3D', scoreOf: function (t) { return t.score; } });
    });
  }

  /* ---------------- boot ---------------- */
  var loading = K.ui.add(K.el('div', 'loading', '<span>Polishing the lanes…</span>'));
  var worldP = IN_WORLD ? K.World.load({ zone: 'bowl', clear: true, clearPad: 8.5, skip: ['goal', 'bleachers', 'scoreboard', 'school', 'cottage', 'castle'] }).catch(function (e) { console.warn('world', e); K.world.ground(0x8fdc7a); return null; }) : Promise.resolve(null);
  var alleyP = K.tryGLB('models/bowling-alley.glb').then(function (g) { return g ? K.fitModel(g.scene, 9.6) : null; });
  var trophyP = K.tryGLB('models/trophy.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.35) : null; });

  Promise.all([worldP, alleyP, trophyP].concat(K.TEAMS.map(function (t, i) { return K.makeCharacter(t, { kidsOnly: true, kid: i % 2 === 0 ? 'boy' : 'girl', kidHeight: 1.38 }); }))).then(function (res) {
    alleyModel = res[1];
    trophyModel = res[2];
    res.slice(3).forEach(function (ch, i) {
      ch._pace = 0.91 + (i % 4) * 0.055;
      var h = new T3.Group();
      h.add(ch.root);
      scene.add(h);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(h, 0.72, { y: 0.015, opacity: 0.28 });
      charHolders[i] = h;
      mons[i] = ch;
    });
    buildLanes();
    placeCharacters();
    loading.remove();
    title();

    window.__bowling3d = {
      getPhase: function () { return phase; },
      getFps: function () {
        if (!fpsSamples.length) return 60;
        var sum = fpsSamples.reduce(function (a, b) { return a + b; }, 0);
        return Math.round(sum / fpsSamples.length);
      },
      getTeams: function () { return TEAMS; },
      openHowTo: openHowTo,
      captureShot: function (mode) {
        if (activeAimCleanup) activeAimCleanup();
        clearPreviewBall();
        aimGuideGroup.visible = false;
        K.ui.clear(); K.ui.topButtons(); addHelpTopButton();
        hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' 🎳'; });
        turnBannerEl = K.ui.add(K.el('div', 'bw-turn-banner'));
        frameStripEl = K.ui.add(K.el('div', 'bw-frame-strip'));
        liveBoardEl = K.ui.add(K.el('div', 'bw-live-board'));
        hideHeldBall();
        turnI = 0; round = 0; ballInFrame = 1;
        var lane = lanes[0];
        rackPins(lane);
        hud.refresh(0); setTurnMarker(0); updateLiveScoreUI(0);
        if (mode === 'question') {
          phase = 'ask'; window.__k3phase = 'ask';
          shot('ask', lane); K.cam.snap();
          K.ui.ask(QS.next(), lane.team, { prompt: 'answer right for the Golden Strike Ball!', onAnswer: function () {} });
        } else if (mode === 'aim') {
          phase = 'aim'; window.__k3phase = 'aim';
          showHeldBall(0, true);
          shot('aim', lane); K.cam.snap();
          aim(lane, true, 1, function () {});
        } else if (mode === 'pins') {
          phase = 'roll'; window.__k3phase = 'roll';
          lane.pins.forEach(function (p, pi) {
            if (pi < 9) { p.down = true; p.fall = 1.15; p.x += (pi % 2 ? 0.25 : -0.25); p.z -= 0.4; }
          });
          spawnShockwave(lane.x, 0.42, HEAD_Z, 0xffd84a, 4.2);
          shot('pins', lane); K.cam.snap();
          showCallout('⚡ STRIKE! +15 pts', 'strike', 5000);
        } else if (mode === 'end') {
          TEAMS.forEach(function (t, i) { t.score = 38 - i * 6; t.strikes = i === 0 ? 2 : 1; });
          finish();
        }
      }
    };
    K.start();
  }).catch(function (e) {
    loading.innerHTML = '<span>Could not load 😢<br><small>' + e.message + '</small></span>';
    console.error(e);
  });
})();
