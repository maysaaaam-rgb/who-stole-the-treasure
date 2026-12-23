/* Board Game 3D — English Adventure Academy (Easy Peasy Arcade Upgrade)
   Plays at Board Game Meadow in Adventure Park (games/world, zone "board").
   A winding path of 30 colourful themed squares; each team's monster is its playing piece.
   Each turn: answer a question. Right → tap to roll the Giant Die (models/giant-dice.glb) with a 3D tumble and move!
   Wrong → one small step (nobody stands still).
   Ladders animate climbing rung by rung, slides animate curving down the chute, star squares sparkle and give +2.
   First to the treasure chest (models/chest-closed.glb -> opens to models/chest-open.glb with gold fountain!) wins;
   after MAX_ROUNDS the team furthest along wins. Points go to the Class Board at the end.
   Options: ?teams=2..4  ?rounds=4..12  ?set=<id>  ?noworld  ?demo=1  ?capture=1  ?howto=1 */
(function () {
  'use strict';
  var K = window.K3, T3 = window.THREE;
  var rnd = K.rnd, clamp = K.clamp, V = function (x, y, z) { return new T3.Vector3(x, y, z); };
  var IN_WORLD = !!K.World && !K.Q.has('noworld');
  K.init({ fov: 36, fogNear: 80, fogFar: 240 });
  var scene = K.scene;
  function syncBoardViewport() {
    var cv = K.renderer && K.renderer.domElement;
    if (!cv || !K.camera) return;
    var r = cv.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      K.camera.aspect = r.width / r.height;
      K.camera.updateProjectionMatrix();
    }
  }
  function onBoardFsChange() {
    syncBoardViewport();
    setTimeout(syncBoardViewport, 120);
    setTimeout(syncBoardViewport, 350);
  }
  document.addEventListener('fullscreenchange', onBoardFsChange);
  document.addEventListener('webkitfullscreenchange', onBoardFsChange);

  /* ---------------- studio board-game SFX layer ---------------- */
  function playBoardSfx(kind) {
    if (K.CAPTURE || K.muted || !K.sfx) return;
    var map = {
      hop: ['step', 0.8],
      die: ['dice', 0.9],
      ladder: ['ladder', 0.9],
      slide: ['slide', 0.9],
      star: ['star', 0.9],
      pop: ['pop', 0.85],
      chest: ['star', 1.0],
      win: ['win', 1.0]
    };
    var hit = map[kind];
    if (hit) K.sfx(hit[0], hit[1]);
  }

  var nTeams = clamp(+K.Q.get('teams') || 4, 2, 4), MAX_ROUNDS = clamp(+K.Q.get('rounds') || (K.calm && K.calm() ? 3 : 8), 1, 12);
  var TEAMS = [];
  function initTeams() {
    TEAMS = K.TEAMS.slice(0, nTeams).map(function (t) {
      return Object.assign({ pos: 0, rights: 0, stars: 0, ladders: 0, finished: 0 }, t);
    });
  }
  initTeams();
  var QS = K.questions('g3-u5-vocab');

  var GQC = window.GameQualityCore || null;
  K._gqcTheme = 'island';
  K.world.sky(0x78c4ff, 0xc8eaff, 0xfff0e0, 'island');
  K.world.lights();
  if (!GQC) K.world.clouds(14, -80, 80);
  if (!IN_WORLD) K.world.ground(0x6eb84c);

  /* ---------------- the board: 30 colourful themed squares winding in rows ---------------- */
  var N = 30, COLS = 6, STEP = 2.55, ROWS = 5;
  var LADDERS = { 3: 10, 14: 23, 17: 20 }, SLIDES = { 28: 21, 22: 15, 11: 2 }, STARS = { 6: 1, 18: 1, 26: 1 }, MYSTERY = { 8: 1, 16: 1, 24: 1 };
  function tilePos(n) {
    if (n <= 0) return V(-(COLS - 1) / 2 * STEP - STEP, 0, (ROWS - 1) / 2 * STEP);
    var i = n - 1, row = Math.floor(i / COLS), col = i % COLS;
    if (row % 2) col = COLS - 1 - col;
    return V((col - (COLS - 1) / 2) * STEP, 0, ((ROWS - 1) / 2 - row) * STEP);
  }

  var tiles = [], starCrystals = [], slideCurves = {}, slideExitPush = {}, boardGroup = new T3.Group(), podiumGroup = new T3.Group();
  scene.add(boardGroup);
  scene.add(podiumGroup);

  var chestSpot = tilePos(N).add(V(0, .55, 0));
  var chestAnchor = V(chestSpot.x + 1.18, .53, chestSpot.z - .98);
  var chestLidAnchor = chestAnchor.clone().add(V(0, .65, 0));
  var chestClosedMesh = null, chestOpenMesh = null, giantDiceMesh = null, trophyModel = null, chestLight = null;
  var flyingCoins = [];

  // Active turn 3D marker
  var turnMarker = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(new T3.RingGeometry(.55, .75, 32), new T3.MeshBasicMaterial({ color: 0xff5fa2, side: T3.DoubleSide, transparent: true, opacity: .88 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .04;
    g.add(ring);
    var arrow = new T3.Mesh(new T3.ConeGeometry(.16, .34, 12), new T3.MeshLambertMaterial({ color: 0xff5fa2, emissive: 0xff5fa2, emissiveIntensity: .38 }));
    arrow.rotation.x = Math.PI;
    arrow.position.y = 1.82;
    g.add(arrow);
    g.userData.ring = ring;
    g.userData.arrow = arrow;
    g.visible = false;
    scene.add(g);
    K.onFrame(function (dt, t) {
      if (!g.visible) return;
      arrow.position.y = 1.82 + Math.sin(t * 5.2) * .11;
      arrow.rotation.y = t * 2.4;
      var s = 1 + Math.sin(t * 4) * .08;
      ring.scale.set(s, s, 1);
    });
    return g;
  })();

  function updateTurnMarker(ti) {
    if (ti < 0 || ti >= nTeams || !holders[ti]) { turnMarker.visible = false; return; }
    var t = TEAMS[ti];
    turnMarker.visible = true;
    turnMarker.position.copy(holders[ti].position);
    turnMarker.userData.ring.material.color.setHex(t.hex);
    turnMarker.userData.arrow.material.color.setHex(t.hex);
    turnMarker.userData.arrow.material.emissive.setHex(t.hex);
  }

  var starGeo5 = (function () {
    var sh = new T3.Shape();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? 0.36 : 0.16;
      var a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r);
      else sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r);
    }
    sh.closePath();
    var g = new T3.ExtrudeGeometry(sh, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2 });
    g.center();
    return g;
  })();

  /* Pictures from the chosen question set go on the empty squares, so the board tells the lesson's story */
  var PICS = [], picKey = '';
  function lessonPics() {
    var list = (QS && QS.rawItems) ? QS.rawItems() : [], seen = {};
    return list.filter(function (q) { return q && q.img && !/^data:/.test(q.img) && !seen[q.img] && (seen[q.img] = 1); }).map(function (q) {
      var sent = q.sent || (/_+/.test(q.q) ? String(q.q).replace(/_+/g, q.a) : '');
      return { src: '../../' + String(q.img).replace(/^(\.\.\/)+/, ''), sentence: sent, img: null };
    });
  }
  function loadPics() {
    PICS = lessonPics();
    return Promise.all(PICS.map(function (p) {
      return new Promise(function (ok) {
        var im = new Image(), done = false, end = function (good) { if (!done) { done = true; p.img = good ? im : null; ok(); } };
        im.onload = function () { end(true); }; im.onerror = function () { end(false); }; setTimeout(function () { end(im.complete && im.naturalWidth > 0); }, 6000); im.src = p.src;
      });
    })).then(function () { PICS = PICS.filter(function (p) { return p.img; }); });
  }
  /* A square with no picture: one big, clear number in a soft team colour */
  function bigNumber(c, W, H, txt, fill, line) {
    c.fillStyle = fill; c.fillRect(21, 21, W - 42, H - 42);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 118px "Nunito", "Trebuchet MS", sans-serif';
    c.lineWidth = 14; c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.strokeText(txt, W / 2, H / 2 + 6);
    c.fillStyle = '#3a2a18'; c.fillText(txt, W / 2, H / 2 + 6);
  }
  var PLAIN = [['#ffd9e8', 0xff5fa2], ['#d6e8ff', 0x4f9dff], ['#fff0c2', 0xffb320], ['#d3f5e3', 0x2fc58a]];
  function buildBoard() {
    var plainI = -1;
    while (boardGroup.children.length) boardGroup.remove(boardGroup.children[0]);
    tiles = [];
    starCrystals = [];
    slideCurves = {};
    slideExitPush = {};

    // Board wooden table frame & sunny cream tabletop
    var base = new T3.Mesh(new T3.BoxGeometry(COLS * STEP + 4.0, .42, ROWS * STEP + 2.6), K.mat(0xc48b52));
    base.position.y = .05;
    base.receiveShadow = true;
    base.castShadow = true;
    boardGroup.add(base);

    var top = new T3.Mesh(new T3.BoxGeometry(COLS * STEP + 3.2, .08, ROWS * STEP + 1.9), K.mat(0xfff6e0));
    top.position.y = .29;
    top.receiveShadow = true;
    boardGroup.add(top);

    // Attached wooden Start Deck slab under START tile (0) + Giant Die monument (eliminates overhang!)
    var p0 = tilePos(0);
    var startDeckBase = new T3.Mesh(new T3.BoxGeometry(4.6, .42, 4.3), K.mat(0xc48b52));
    startDeckBase.position.set(p0.x - .85, .05, p0.z);
    startDeckBase.receiveShadow = true;
    startDeckBase.castShadow = true;
    boardGroup.add(startDeckBase);

    var startDeckTop = new T3.Mesh(new T3.BoxGeometry(3.95, .08, 3.65), K.mat(0xfff6e0));
    startDeckTop.position.set(p0.x - .85, .29, p0.z);
    startDeckTop.receiveShadow = true;
    boardGroup.add(startDeckTop);

    // Stepping-stone connector arrows between squares 0 -> 1 -> ... -> 30
    var connGeo = new T3.ConeGeometry(.14, .34, 3);
    var connMat = K.mat(0xd8bc8c);
    for (var cn = 0; cn < N; cn++) {
      var pA = tilePos(cn), pB = tilePos(cn + 1), mid = pA.clone().lerp(pB, .5);
      var cm = new T3.Mesh(connGeo, connMat);
      cm.position.set(mid.x, .34, mid.z);
      cm.lookAt(pB.x, .34, pB.z);
      cm.rotateX(Math.PI / 2);
      boardGroup.add(cm);
    }

    // Mario Party Neutral Path Palette (warm cream #fff9ec & soft linen #f3ead8 with warm wood trim)
    // Saturated colours reserved exclusively for Ladder (Emerald), Slide (Coral/Magenta), Star (Rich Gold), Mystery (Royal Violet)
    for (var n = 0; n <= N; n++) {
      var p = tilePos(n);
      var special = LADDERS[n] ? 'ladder' : SLIDES[n] ? 'slide' : STARS[n] ? 'star' : MYSTERY[n] ? 'mystery' : '';
      var fillHex = n === 0 ? '#fffdf7'
        : n === N ? '#ffe066'
        : special === 'ladder' ? '#7bf0b0'
        : special === 'slide' ? '#ff9ebb'
        : special === 'star' ? '#ffe45e'
        : special === 'mystery' ? '#cdb3ff'
        : PLAIN[n % 4][0];
      var rimHex = n === 0 ? 0x1fb878
        : n === N ? 0xd98a00
        : special === 'ladder' ? 0x169c62
        : special === 'slide' ? 0xe03372
        : special === 'star' ? 0xe09600
        : special === 'mystery' ? 0x7342e0
        : PLAIN[n % 4][1];
      var dest = LADDERS[n] || SLIDES[n] || 0;

      if (n > 0 && n < N && !special) plainI++;
      var pic = (n > 0 && n < N && !special && PICS.length && plainI % 2 === 0) ? PICS[(plainI / 2) % PICS.length].img : null;
      var face = K.canvasTex(256, 256, (function (n, special, fillHex, rimHex, dest, pic) {
        return function (c, W, H) {
          var hexStr = '#' + ('000000' + rimHex.toString(16)).slice(-6);
          c.fillStyle = fillHex;
          c.fillRect(0, 0, W, H);
          if (pic) {                                  // lesson picture, cropped to the square
            var sd = Math.min(pic.naturalWidth, pic.naturalHeight);
            c.drawImage(pic, (pic.naturalWidth - sd) / 2, (pic.naturalHeight - sd) / 2, sd, sd, 10, 10, W - 20, H - 20);
          }
          // Warm rounded border frame on tile top
          c.lineWidth = 18;
          c.strokeStyle = hexStr;
          c.strokeRect(12, 12, W - 24, H - 24);

          // Top-left corner square number on every numbered tile (1..30) so characters/props never cover digits!
          if (n > 0) {
            var numStr = String(n);
            var badgeW = numStr.length > 1 ? 92 : 68;
            c.fillStyle = 'rgba(255,255,255,0.95)';
            K.roundRect(c, 20, 20, badgeW, 64, 16);
            c.fill();
            c.lineWidth = 3;
            c.strokeStyle = hexStr;
            c.stroke();
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = special === 'ladder' ? '#0e6b42'
              : special === 'slide' ? '#a81c52'
              : special === 'star' ? '#8f5900'
              : special === 'mystery' ? '#4d23a8'
              : n === N ? '#8f5900'
              : '#4a3520';
            c.font = '900 52px "Nunito", "Trebuchet MS", sans-serif';
            if (!special && n !== N && !pic) return bigNumber(c, W, H, numStr, fillHex, hexStr);
            c.fillText(numStr, 20 + badgeW / 2, 55);
          }

          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#2b1d40';
          var maxW = W - 56;
          if (n === 0) {
            c.font = '900 50px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('START', W / 2, H / 2 - 20, maxW);
            c.fillStyle = '#148554';
            c.font = '900 40px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('🎲 GO!', W / 2, H / 2 + 38, maxW);
          } else if (n === N) {
            c.font = '900 66px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('🏆', W / 2 + 12, H / 2 - 4, maxW);
            c.fillStyle = '#7a4b00';
            c.font = '900 32px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('FINISH!', W / 2, H - 42, maxW);
          } else if (special === 'star') {
            c.font = '900 72px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('⭐', W / 2 + 10, H / 2 - 4, maxW);
            c.fillStyle = '#8f5900';
            c.font = '900 34px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('STAR +2!', W / 2, H - 42, maxW);
          } else if (special === 'mystery') {
            c.font = '900 72px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('❓', W / 2 + 10, H / 2 - 4, maxW);
            c.fillStyle = '#4d23a8';
            c.font = '900 32px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('MYSTERY!', W / 2, H - 42, maxW);
          } else if (special === 'ladder') {
            c.font = '900 62px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('🪜', W / 2 + 12, H / 2 - 4, maxW);
            c.fillStyle = '#0e6b42';
            c.font = '900 32px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('UP → ' + dest, W / 2, H - 42, maxW);
          } else if (special === 'slide') {
            c.font = '900 62px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('🛝', W / 2 + 12, H / 2 - 4, maxW);
            c.fillStyle = '#a81c52';
            c.font = '900 32px "Nunito", "Trebuchet MS", sans-serif';
            c.fillText('SLIDE → ' + dest, W / 2, H - 42, maxW);
          } else {
          }
        };
      })(n, special, fillHex, rimHex, dest, pic));

      var sideMat = new T3.MeshStandardMaterial({ color: rimHex, roughness: .42 });
      var topMat = new T3.MeshStandardMaterial({ color: 0xffffff, map: face, roughness: .35 });
      var tile = new T3.Mesh(new T3.BoxGeometry(STEP * .88, .24, STEP * .88), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
      tile.position.set(p.x, .43, p.z);
      tile.userData.y0 = .43;
      tile.castShadow = true;
      tile.receiveShadow = true;
      boardGroup.add(tile);
      tiles[n] = tile;

      // Floating 3D spinning 5-point golden star above every star square
      if (special === 'star') {
        var stGroup = new T3.Group();
        stGroup.position.set(p.x, 1.30, p.z - 0.35);
        var stMesh = new T3.Mesh(
          starGeo5,
          new T3.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffa800, emissiveIntensity: .38, roughness: .22, metalness: .22 })
        );
        stMesh.castShadow = true;
        stGroup.add(stMesh);
        boardGroup.add(stGroup);
        starCrystals.push({ group: stGroup, sq: n, basePos: V(p.x, 1.30, p.z - 0.35) });
      }
    }

    // Ladders: colourful chunky wooden rails and golden rungs (offset to tile edge so square numbers stay clear!)
    Object.keys(LADDERS).forEach(function (a) {
      var rawA = tilePos(+a), rawB = tilePos(LADDERS[a]);
      var dirAB = rawB.clone().sub(rawA).setY(0).normalize();
      var A = rawA.clone().addScaledVector(dirAB, 0.56).add(V(0, .56, 0));
      var B = rawB.clone().addScaledVector(dirAB, -0.56).add(V(0, .56, 0));
      var d = B.clone().sub(A), len = d.length(), g = new T3.Group();
      g.position.copy(A.clone().lerp(B, .5));
      g.position.y = .88;
      g.lookAt(B.x, .88, B.z);
      boardGroup.add(g);
      [-.32, .32].forEach(function (x) {
        var r = new T3.Mesh(new T3.BoxGeometry(.11, .11, len * .96), K.mat(0x169c62));
        r.position.x = x;
        r.castShadow = true;
        g.add(r);
      });
      var nRungs = Math.max(3, Math.round(len / .42));
      for (var k = 0; k < nRungs; k++) {
        var rung = new T3.Mesh(new T3.CylinderGeometry(.042, .042, .64, 8), K.mat(0xffd84a));
        rung.rotation.z = Math.PI / 2;
        rung.position.z = -len * .44 + k * (len * .88 / Math.max(1, nRungs - 1));
        g.add(rung);
      }
    });

    // Slides: smooth curved coral/magenta chutes anchored at tile corners + exit push vectors so characters never clip!
    Object.keys(SLIDES).forEach(function (a, si) {
      var destSq = SLIDES[a];
      var rawA = tilePos(+a), rawB = tilePos(destSq);
      var dirAB = rawB.clone().sub(rawA).setY(0).normalize();
      var side = V(-dirAB.z, 0, dirAB.x).normalize();
      var A = rawA.clone().addScaledVector(dirAB, 0.52).addScaledVector(side, 0.62);
      var B = rawB.clone().addScaledVector(dirAB, -0.56).addScaledVector(side, 0.62);
      // Push characters standing on destSq slightly away from the slide mouth B
      var away = rawB.clone().sub(B).setY(0);
      if (away.lengthSq() > 0.0001) {
        slideExitPush[destSq] = away.normalize().multiplyScalar(0.38);
      }
      // a real playground slide: flat at the top, a smooth drop, flat at the bottom
      var at = function (u, y) { return V(A.x + (B.x - A.x) * u, y, A.z + (B.z - A.z) * u); };
      var curve = new T3.CatmullRomCurve3([at(-.10, 1.52), at(.12, 1.48), at(.42, 1.08), at(.74, .74), at(1.0, .64), at(1.14, .63)]);
      slideCurves[+a] = curve;
      var sCol = [0xff5b8f, 0xff8a3d, 0x7a5cff][si % 3], half = .30, wall = .17, segs = 30;
      var prof = [[-half, wall], [-half * .86, .03], [-half * .4, 0], [half * .4, 0], [half * .86, .03], [half, wall]];
      var pos = [], idx = [], k, q;
      for (k = 0; k <= segs; k++) {
        var cp = curve.getPoint(k / segs);
        for (q = 0; q < prof.length; q++) pos.push(cp.x + side.x * prof[q][0], cp.y + prof[q][1], cp.z + side.z * prof[q][0]);
      }
      for (k = 0; k < segs; k++) for (q = 0; q < prof.length - 1; q++) {
        var o = k * prof.length + q, o2 = o + prof.length;
        idx.push(o, o2, o + 1, o + 1, o2, o2 + 1);
      }
      var cg = new T3.BufferGeometry();
      cg.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
      cg.setIndex(idx); cg.computeVertexNormals();
      var chute = new T3.Mesh(cg, new T3.MeshStandardMaterial({ color: sCol, roughness: .3, side: T3.DoubleSide }));
      chute.castShadow = true;
      boardGroup.add(chute);
      [-1, 1].forEach(function (sd) {                      // yellow hand rails and white legs
        var rail = new T3.CatmullRomCurve3(curve.points.map(function (pt) { return V(pt.x + side.x * half * sd, pt.y + wall, pt.z + side.z * half * sd); }));
        var rm = new T3.Mesh(new T3.TubeGeometry(rail, 30, .045, 8, false), K.mat(0xffd84a));
        rm.castShadow = true; boardGroup.add(rm);
        var tp = curve.getPoint(.06);
        var leg = new T3.Mesh(new T3.CylinderGeometry(.045, .055, tp.y - .5, 8), K.mat(0xffffff));
        leg.position.set(tp.x + side.x * half * sd, (tp.y - .5) / 2 + .52, tp.z + side.z * half * sd);
        leg.castShadow = true; boardGroup.add(leg);
      });
    });

    // Giant Dice monument seated squarely on the wooden Start Deck beside START square
    if (giantDiceMesh) {
      var monDie = giantDiceMesh.clone(true);
      monDie.scale.multiplyScalar(1.05);
      monDie.position.set(p0.x - 1.75, .34, p0.z - .45);
      monDie.rotation.y = .45;
      boardGroup.add(monDie);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(monDie, 0.95, { y: 0.02, opacity: 0.28 });
    }
    var bwHalf = (COLS * STEP + 3.9) * 0.5, bdHalf = (ROWS * STEP + 2.5) * 0.5;
    [[-bwHalf, -bdHalf, 0], [bwHalf, -bdHalf, 1], [p0.x - 2.95, bdHalf, 2], [bwHalf, bdHalf, 3]].forEach(function (cp) {
      var pole = new T3.Mesh(new T3.CylinderGeometry(.075, .095, 2.7, 10), new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .35 }));
      pole.position.set(cp[0], 1.45, cp[1]);
      pole.castShadow = true;
      boardGroup.add(pole);
      var fin = new T3.Mesh(new T3.SphereGeometry(.12, 10, 8), new T3.MeshStandardMaterial({ color: 0xffd84a, roughness: .3 }));
      fin.position.set(cp[0], 2.84, cp[1]);
      boardGroup.add(fin);
      var pGeo = new T3.PlaneGeometry(1.05, .52, 8, 2);
      pGeo.translate(.525, 0, 0);
      var pa = pGeo.attributes.position;
      for (var pi = 0; pi < pa.count; pi++) {
        var pu = Math.max(0, Math.min(1, pa.getX(pi) / 1.05));
        pa.setY(pi, pa.getY(pi) * (1 - pu * 0.65));
      }
      pGeo.computeVertexNormals();
      var fl = new T3.Mesh(pGeo, new T3.MeshStandardMaterial({ color: K.TEAMS[cp[2]].hex, roughness: .48, side: T3.DoubleSide }));
      fl.position.set(cp[0], 2.52, cp[1]);
      if (K.windify) K.windify(fl.material, 0.06, 0.7);
      boardGroup.add(fl);
    });

    // Cozy storybook meadow props: low white park fence rails along north edge + 4 chunky corner flower beds
    var fenceMat = new T3.MeshStandardMaterial({ color: 0xfffcf5, roughness: .42 });
    var fenceZ = -bdHalf - 0.88;
    var fenceStart = -bwHalf + 0.3, fenceEnd = bwHalf - 0.3, fenceSpan = fenceEnd - fenceStart;
    var nPosts = 9;
    for (var fp = 0; fp <= nPosts; fp++) {
      var fx = fenceStart + (fp / nPosts) * fenceSpan;
      var fPost = new T3.Mesh(new T3.BoxGeometry(.18, .72, .18), fenceMat);
      fPost.position.set(fx, .36, fenceZ);
      fPost.castShadow = true;
      fPost.receiveShadow = true;
      boardGroup.add(fPost);
      var fCap = new T3.Mesh(new T3.SphereGeometry(.12, 8, 6), fenceMat);
      fCap.position.set(fx, .74, fenceZ);
      boardGroup.add(fCap);
    }
    [.28, .54].forEach(function (ry) {
      var rail = new T3.Mesh(new T3.BoxGeometry(fenceSpan, .09, .08), fenceMat);
      rail.position.set((fenceStart + fenceEnd) * 0.5, ry, fenceZ);
      rail.castShadow = true;
      boardGroup.add(rail);
    });

    var flowerBedSpots = [
      [-bwHalf - 1.35, -bdHalf - 0.75],
      [bwHalf + 1.35, -bdHalf - 0.75],
      [p0.x - 3.65, bdHalf + 0.55],
      [bwHalf + 1.35, bdHalf + 0.45]
    ];
    var bedWoodMat = new T3.MeshStandardMaterial({ color: 0xb57c46, roughness: .58 });
    var bedGrassMat = new T3.MeshStandardMaterial({ color: 0x58b847, roughness: .7 });
    var stemMat = new T3.MeshStandardMaterial({ color: 0x3b9c3d, roughness: .6 });
    var bloomCols = [0xff6fa8, 0xffd84a, 0x66b8ff, 0xffffff, 0xff9457];
    var centerMat = new T3.MeshStandardMaterial({ color: 0xffc420, roughness: .35 });
    flowerBedSpots.forEach(function (spot, bi) {
      var fg = new T3.Group();
      fg.position.set(spot[0], 0, spot[1]);
      var rim = new T3.Mesh(new T3.CylinderGeometry(.82, .90, .20, 14), bedWoodMat);
      rim.position.y = .10;
      rim.receiveShadow = true;
      rim.castShadow = true;
      fg.add(rim);
      var mound = new T3.Mesh(new T3.CylinderGeometry(.72, .76, .16, 14), bedGrassMat);
      mound.position.y = .18;
      mound.receiveShadow = true;
      fg.add(mound);
      for (var fi = 0; fi < 6; fi++) {
        var fa = (fi / 6) * Math.PI * 2 + bi * 0.5;
        var fr = fi === 0 ? 0.08 : 0.44;
        var bx = Math.cos(fa) * fr, bz = Math.sin(fa) * fr;
        var stem = new T3.Mesh(new T3.CylinderGeometry(.032, .04, .24, 6), stemMat);
        stem.position.set(bx, .32, bz);
        fg.add(stem);
        var petalMat = new T3.MeshStandardMaterial({ color: bloomCols[(fi + bi) % bloomCols.length], roughness: .42 });
        var bloom = new T3.Mesh(new T3.DodecahedronGeometry(.13, 0), petalMat);
        bloom.scale.set(1.15, 0.65, 1.15);
        bloom.position.set(bx, .45, bz);
        bloom.castShadow = true;
        fg.add(bloom);
        var dot = new T3.Mesh(new T3.SphereGeometry(.055, 8, 6), centerMat);
        dot.position.set(bx, .50, bz);
        fg.add(dot);
      }
      boardGroup.add(fg);
    });

    // Closed & Open Treasure Chests aligned to shared chestAnchor + chestLight right above open lid!
    if (chestClosedMesh) {
      chestClosedMesh.position.copy(chestAnchor);
      chestClosedMesh.rotation.y = -.45;
      chestClosedMesh.visible = true;
      boardGroup.add(chestClosedMesh);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(chestClosedMesh, 1.05, { y: 0.02, opacity: 0.28 });
    }
    if (chestOpenMesh) {
      chestOpenMesh.position.copy(chestAnchor);
      chestOpenMesh.rotation.y = -.45;
      chestOpenMesh.visible = false;
      boardGroup.add(chestOpenMesh);
    }
    chestLight = new T3.PointLight(0xffd84a, 2.2, 8);
    chestLight.position.copy(chestLidAnchor).add(V(0, .9, 0));
    boardGroup.add(chestLight);
  }

  // Continuous star square rotation, sparkle bursts & flying gold coins from open treasure chest
  var starSparkTick = 0, fpsSamples = [], lastFpsT = performance.now();
  K.onFrame(function (dt, t) {
    var nowMs = performance.now(), realDt = (nowMs - lastFpsT) / 1000;
    lastFpsT = nowMs;
    if (realDt > 0.001 && realDt < 0.25) {
      fpsSamples.push(1 / realDt);
      if (fpsSamples.length > 90) fpsSamples.shift();
    }

    starSparkTick += dt;
    starCrystals.forEach(function (sc, i) {
      sc.group.rotation.y = t * 2.2 + i;
      sc.group.position.y = 1.22 + Math.sin(t * 3.5 + i * 1.4) * .14;
    });
    if (starSparkTick > .65 && starCrystals.length) {
      starSparkTick = 0;
      var pick = starCrystals[(Math.random() * starCrystals.length) | 0];
      K.fx.burst(pick.basePos, 6, { color: [0xffd84a, 0xffffff], speed: 1.8, size: .09, life: .45, gravity: 2 });
    }

    for (var ci = flyingCoins.length - 1; ci >= 0; ci--) {
      var fc = flyingCoins[ci];
      fc.age += dt;
      if (fc.age >= fc.life) {
        scene.remove(fc.mesh);
        flyingCoins.splice(ci, 1);
      } else {
        fc.vy -= 9.5 * dt;
        fc.mesh.position.x += fc.vx * dt;
        fc.mesh.position.y += fc.vy * dt;
        fc.mesh.position.z += fc.vz * dt;
        if (fc.mesh.position.y < .58) {
          fc.mesh.position.y = .58;
          fc.vy = Math.abs(fc.vy) * .42;
        }
        fc.mesh.rotation.y += 10 * dt;
        fc.mesh.rotation.x += 6 * dt;
      }
    }
  });

  function openTreasureChest() {
    if (chestClosedMesh) chestClosedMesh.visible = false;
    if (chestOpenMesh) {
      chestOpenMesh.visible = true;
      var s0 = chestOpenMesh.scale.clone();
      var t0 = K.now;
      var fn = K.onFrame(function () {
        var u = Math.min(1, (K.now - t0) / .45);
        var b = 1 + Math.sin(u * Math.PI) * .35;
        chestOpenMesh.scale.copy(s0).multiplyScalar(b);
        if (u >= 1) { chestOpenMesh.scale.copy(s0); K.offFrame(fn); }
      });
    }
    if (chestLight) chestLight.intensity = 5.5;
    // Dramatic hitstop + erupting 3D gold coins from the open chest!
    if (GQC && GQC.Juice) {
      GQC.Juice.hitstop(42);
      GQC.Juice.shakeCamera(0.28, 0.34);
      GQC.Juice.spawnBurst(scene, chestLidAnchor.clone(), 'stars', 22);
    } else {
      K.timeScale = 0.32;
      setTimeout(function () { K.timeScale = 1.0; }, 380);
      K.cam.shake(.28);
    }
    var coinGeo = new T3.CylinderGeometry(.18, .18, .05, 14);
    var coinMat = new T3.MeshStandardMaterial({ color: 0xffd84a, emissive: 0xffb320, emissiveIntensity: .35, roughness: .2, metalness: .4 });
    for (var i = 0; i < 24; i++) {
      var cm = new T3.Mesh(coinGeo, coinMat);
      cm.position.copy(chestLidAnchor);
      scene.add(cm);
      var a = rnd(0, Math.PI * 2), r = rnd(1.2, 3.8);
      flyingCoins.push({
        mesh: cm,
        vx: Math.cos(a) * r,
        vy: rnd(4.2, 7.5),
        vz: Math.sin(a) * r,
        age: 0,
        life: 2.2
      });
    }
  }

  /* ---------------- the Giant Die: 3D tumble + numbered pip faces ---------------- */
  var die = (function () {
    var PIPS = {
      1: [[.5, .5]],
      2: [[.27, .27], [.73, .73]],
      3: [[.25, .25], [.5, .5], [.75, .75]],
      4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]],
      5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
      6: [[.27, .22], [.73, .22], [.27, .5], [.73, .5], [.27, .78], [.73, .78]]
    };
    function face(v) {
      return new T3.MeshStandardMaterial({
        roughness: .25,
        map: K.canvasTex(256, 256, function (c, W, H) {
          c.fillStyle = '#fff9eb';
          c.fillRect(0, 0, W, H);
          c.lineWidth = 14;
          c.strokeStyle = '#ffd84a';
          c.strokeRect(8, 8, W - 16, H - 16);
          c.fillStyle = v === 1 ? '#ff5fa2' : v === 6 ? '#2fc58a' : '#4f9dff';
          PIPS[v].forEach(function (p) {
            c.beginPath();
            c.arc(p[0] * W, p[1] * H, 24, 0, Math.PI * 2);
            c.fill();
          });
        })
      });
    }
    // box faces: +x, -x, +y, -y, +z, -z  →  3, 4, 1, 6, 2, 5
    var m = new T3.Mesh(new T3.BoxGeometry(1.58, 1.58, 1.58), [face(3), face(4), face(1), face(6), face(2), face(5)]);
    m.castShadow = true;
    var g = new T3.Group();
    g.add(m);
    g.visible = false;
    scene.add(g);
    var UP = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
    return {
      attachTripo: function (tripoDie) {
        if (!tripoDie) return;
        // Clone a Tripo giant-dice aura ring under the die
        var pad = new T3.Mesh(new T3.CylinderGeometry(.92, 1.0, .14, 24), K.mat(0xffd84a));
        pad.position.y = -.75;
        g.add(pad);
      },
      roll: function (at, value, colorHex, done) {
        g.visible = true;
        g.position.copy(at).add(V(0, 3.6, 0));
        var t0 = K.now, spin = V(rnd(9, 14), rnd(7, 12), rnd(9, 14));
        var target = new T3.Quaternion()
          .setFromEuler(new T3.Euler(UP[value][0], UP[value][1], UP[value][2]))
          .premultiply(new T3.Quaternion().setFromAxisAngle(V(0, 1, 0), rnd(-.4, .4)));
        var start = null, popped = false;
        var fn = K.onFrame(function (dt) {
          var t = K.now - t0;
          if (t < .95) {
            m.rotation.x += spin.x * dt;
            m.rotation.y += spin.y * dt;
            m.rotation.z += spin.z * dt;
            var bounce = Math.abs(Math.sin(t * 7.5)) * 1.85 * (1 - t / .95);
            g.position.y = at.y + 1.35 + bounce;
            var sc = 1 + Math.sin(t * 15) * .08;
            m.scale.setScalar(sc);
          } else {
            if (!start) start = m.quaternion.clone();
            var u = Math.min(1, (t - .95) / .28);
            m.quaternion.copy(start).slerp(target, u);
            m.scale.setScalar(1 + Math.sin(u * Math.PI) * .18);
            g.position.y = at.y + 1.35;
            if (u >= 1 && !popped) {
              popped = true;
              K.offFrame(fn);
              K.sfx('pop');
              if (GQC && GQC.Juice) {
                GQC.Juice.hitstop(36);
                GQC.Juice.shakeCamera(0.16, 0.22);
                GQC.Juice.spawnBurst(scene, g.position.clone().add(V(0, .5, 0)), 'stars', 16);
                GQC.Juice.popupScore('🎲 ROLLED ' + value + '!', g.position.clone().add(V(0, .9, 0)), K.camera, '#ffb320');
              }
              playBoardSfx('die');
              K.fx.burst(g.position.clone().add(V(0, .6, 0)), 22, { color: [0xffd84a, colorHex || 0x4f9dff, 0xffffff], speed: 4.5, size: .14, life: .6 });
              K.fx.text('🎲 ' + value + '!', g.position.clone().add(V(0, 1.1, 0)), '#ffb320', 1.15);
              K.after(.65, function () { done(); });
            }
          }
        });
      },
      hide: function () { g.visible = false; }
    };
  })();

  /* ---------------- pieces: hopping square-by-square, climbing ladders, sliding chutes ---------------- */
  var mons = [], holders = [];
  K.onFrame(function (dt) {
    mons.forEach(function (m, i) {
      if (m) m.update(dt * (m._pace || 1));
      if (holders[i] && holders[i].userData.lab) {
        var lab = holders[i].userData.lab;
        var onStartPile = TEAMS[i] && TEAMS[i].pos === 0 && (phase === 'title' || TEAMS.filter(function (t) { return t.pos === 0; }).length > 1);
        lab.visible = phase !== 'title' && phase !== 'end' && (!onStartPile || i === turnI);
        // Keep depthTest: true on non-active team labels so foreground nameplates never draw over background players
        var isActiveTeam = i === turnI && (phase === 'ask' || phase === 'move');
        if (lab.material) {
          lab.material.depthTest = !isActiveTeam;
          lab.material.depthWrite = false;
        }
        lab.renderOrder = isActiveTeam ? 6 : 1;
      }
    });
  });
  function spotOn(n, ti) {
    var p = tilePos(n), here = TEAMS.filter(function (t) { return t.pos === n; }).length, k = ti % 4;
    var off = here > 1 || n === 0 ? [[-.52, -.45], [.52, -.45], [-.52, .45], [.52, .45]][k] : [0, 0];
    var sx = p.x + off[0], sz = p.z + off[1];
    // Offset characters slightly away from slide exit mouths so they never clip into slide chutes
    var push = slideExitPush[n];
    if (push) {
      var scale = here > 1 ? 0.55 : 1.0;
      sx += push.x * scale;
      sz += push.z * scale;
    }
    return V(sx, .55, sz);
  }
  function placeAll(except) {
    if (phase === 'end') return;
    holders.forEach(function (h, i) {
      if (!h) return;
      h.visible = i < nTeams;
      if (i < nTeams && i !== except) h.position.copy(spotOn(TEAMS[i].pos, i));
    });
  }
  function pulseTile(sq, hex) {
    var tl = tiles[sq];
    if (!tl) return;
    var y0 = tl.userData.y0 || .43, t0 = K.now;
    K.fx.puff(V(tl.position.x, .58, tl.position.z), 4, { color: hex || 0xffffff, size: .28 });
    var fn = K.onFrame(function () {
      var u = Math.min(1, (K.now - t0) / .24);
      tl.position.y = y0 - Math.sin(u * Math.PI) * .11;
      if (u >= 1) { tl.position.y = y0; K.offFrame(fn); }
    });
  }

  // Hop one square at a time with squash-and-stretch and tile depression
  function walk(ti, path, done) {
    var h = holders[ti], m = mons[ti], t = TEAMS[ti], k = 0;
    if (m) m.setState('hop');
    (function next() {
      if (k >= path.length) {
        h.scale.set(1, 1, 1);
        if (m) m.setState('idle');
        placeAll();
        updateTurnMarker(ti);
        return done();
      }
      var targetSq = path[k];
      var from = h.position.clone(), to = spotOn(targetSq, ti), t0 = K.now;
      t.pos = targetSq;
      h.rotation.set(0, Math.atan2(to.x - from.x, to.z - from.z), 0);
      var fn = K.onFrame(function () {
        var u = Math.min(1, (K.now - t0) / .33);
        h.position.lerpVectors(from, to, u);
        h.position.y = to.y + Math.sin(u * Math.PI) * .85;
        var sy = 1 + Math.sin(u * Math.PI) * .18;
        var sx = 1 / Math.sqrt(sy);
        h.scale.set(sx, sy, sx);
        updateTurnMarker(ti);
        if (u >= 1) {
          K.offFrame(fn);
          h.scale.set(1, 1, 1);
          K.sfx('step');
          playBoardSfx('hop');
          pulseTile(targetSq, t.hex);
          updateLiveProgressUI(ti);
          k++;
          next();
        }
      });
    })();
  }

  // Climb a ladder rung-by-rung with step bounces & sparkles
  function climbLadder(ti, fromSq, toSq, done) {
    var h = holders[ti], m = mons[ti], t = TEAMS[ti];
    var from = h.position.clone(), end = spotOn(toSq, ti), t0 = K.now, dur = 1.25;
    t.pos = toSq;
    t.ladders++;
    if (m) m.setState('cheer');
    h.rotation.set(0, Math.atan2(end.x - from.x, end.z - from.z), 0);
    var lastRung = -1;
    var fn = K.onFrame(function () {
      var u = Math.min(1, (K.now - t0) / dur);
      h.position.lerpVectors(from, end, u);
      var rungStep = Math.abs(Math.sin(u * Math.PI * 6)) * .38;
      h.position.y = end.y + Math.sin(u * Math.PI) * 1.35 + rungStep;
      h.rotation.z = Math.sin(u * Math.PI * 6) * .14;
      var curRung = Math.floor(u * 6);
      if (curRung !== lastRung) {
        lastRung = curRung;
        K.fx.burst(h.position.clone(), 5, { color: [0x2fc58a, 0xffd84a], speed: 2, size: .1, life: .35 });
      }
      updateTurnMarker(ti);
      if (u >= 1) {
        K.offFrame(fn);
        h.rotation.set(0, 0, 0);
        pulseTile(toSq, 0x2fc58a);
        updateLiveProgressUI(ti);
        if (m) m.setState('cheer');
        K.after(.85, function () {
          if (m) m.setState('idle');
          placeAll();
          done();
        });
      }
    });
  }

  // Slide down the exact curved 3D slide chute with banking & dizzy stars at the bottom
  function rideSlide(ti, fromSq, toSq, done) {
    var h = holders[ti], m = mons[ti], t = TEAMS[ti];
    var curve = slideCurves[fromSq];
    var from = h.position.clone(), end = spotOn(toSq, ti), t0 = K.now, dur = 1.05;
    t.pos = toSq;
    if (m) m.setState('tumble');
    var fn = K.onFrame(function () {
      var u = Math.min(1, (K.now - t0) / dur);
      var e = K.ease(u);
      if (curve) {
        var cp = curve.getPointAt(e);
        h.position.set(cp.x, cp.y + .12, cp.z);
      } else {
        h.position.lerpVectors(from, end, e);
        h.position.y = end.y + Math.sin(u * Math.PI) * 1.1;
      }
      h.rotation.y += .24;
      updateTurnMarker(ti);
      if (u >= 1) {
        K.offFrame(fn);
        h.position.copy(end);
        h.rotation.set(0, 0, 0);
        pulseTile(toSq, 0xff5fa2);
        updateLiveProgressUI(ti);
        if (m) m.setState('dizzy');
        var dz = K.dizzyStars(h, 1.45);
        K.after(.85, function () {
          dz.remove();
          if (m) m.setState('idle');
          placeAll();
          done();
        });
      }
    });
  }

  /* ---------------- camera (closer dynamic broadcast framing) ---------------- */
  function setFov(f) {
    if (K.camera.fov !== f) { K.camera.fov = f; K.camera.updateProjectionMatrix(); }
  }
  function shot(name, at) {
    K.cam.follow = null;
    var isPortrait = (K.camera.aspect || 1.5) < 0.9;
    setFov(/ask|follow|chest/.test(name) ? (isPortrait ? 46 : 34) : (isPortrait ? 48 : 38));
    if (name === 'title') {
      K.cam.follow = function () {
        var a = Math.sin(K.now * .16) * .20;
        K.cam.tPos.set(Math.sin(a) * 14.5 - 0.8, isPortrait ? 17.5 : 13.6, Math.cos(a) * (isPortrait ? 20.5 : 16.4));
        K.cam.tLook.set(-0.6, isPortrait ? -1.4 : -0.55, .4);
      };
      K.cam.k = 1.4;
    }
    if (name === 'board') K.cam.set(V(0, 12.6, 13.4), V(0, 0.2, -.4), 2.4);
    if (name === 'ask') {
      // Closer broadcast focus blending active kid & board path so characters stay large & clear above bottom-30% .qcard!
      var hi = typeof at === 'number' && holders[at] ? holders[at].position : (holders[turnI] ? holders[turnI].position : V(0, .55, 2));
      if (isPortrait) {
        K.cam.set(V(hi.x * .36, 9.6, hi.z + 13.2), V(hi.x * .5, -1.1, hi.z - 0.6), 2.6);
      } else {
        K.cam.set(V(hi.x * .48, 7.8, hi.z + 10.6), V(hi.x * .62, -0.35, hi.z - 0.6), 2.6);
      }
    }
    if (name === 'follow') {
      K.cam.follow = function () {
        var p = holders[at] ? holders[at].position : V(0, .55, 0);
        K.cam.tPos.set(p.x * .68, 5.8, p.z + 7.6);
        K.cam.tLook.set(p.x * .86, .65, p.z - .35);
      };
      K.cam.k = 3.0;
    }
    if (name === 'chest') {
      K.cam.set(V(chestAnchor.x + 1.8, 4.0, chestAnchor.z + 6.4), chestLidAnchor.clone(), 3.0);
    }
    if (name === 'end') {
      K.cam.follow = function () {
        var a = Math.sin(K.now * .28) * 1.4;
        K.cam.tPos.set(a, 3.1, 14.8);
        K.cam.tLook.set(0, 1.35, 7.2);
      };
      K.cam.k = 2;
    }
  }

  /* ---------------- 3-step How to Play Modal ---------------- */
  var HOWTO_STEPS = [
    { ico: '🎤', c: '#ff5fa2', t: '1. Answer the Question', s: 'Listen and tap the right answer for your team!' },
    { ico: '🎲', c: '#4f9dff', t: '2. Roll the Giant Die', s: 'Tap to roll the giant die and hop along the squares!' },
    { ico: '🏆', c: '#2fc58a', t: '3. Ladders, Stars & Treasure!', s: 'Climb green ladders, get plus two on stars, and open the treasure chest!' }
  ];
  function openHowTo(onClose) {
    var existing = document.querySelector('.bd-howto-modal');
    if (existing) existing.remove();
    var modal = K.ui.add(K.el('div', 'bd-howto-modal'));
    var card = K.el('div', 'bd-howto-card');
    card.innerHTML = '<h2 class="bd-howto-title">🎲 How to Play Board Game 3D</h2>';
    var grid = K.el('div', 'bd-steps');
    HOWTO_STEPS.forEach(function (st, idx) {
      var box = K.el('div', 'bd-step');
      box.style.setProperty('--sc', st.c);
      box.innerHTML =
        '<span class="bd-step-num">' + (idx + 1) + '</span>' +
        '<div class="bd-step-ico">' + st.ico + '</div>' +
        '<b>' + st.t + '</b>' +
        '<p>' + st.s + '</p>';
      var sayBtn = K.el('button', 'bd-step-say', '🔊 Listen');
      sayBtn.onclick = function () { K.sfx('hello'); K.say(st.s); };
      box.appendChild(sayBtn);
      grid.appendChild(box);
    });
    card.appendChild(grid);
    var closeBtn = K.el('button', 'btn green', '👍 Got It! Let’s Roll!');
    closeBtn.onclick = function () {
      try { localStorage.setItem('eaa_howto_board3d_v1', '1'); } catch (e) {}
      modal.remove();
      if (typeof onClose === 'function') onClose();
    };
    card.appendChild(closeBtn);
    modal.appendChild(card);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeBtn.onclick(); });
    K.say('How to play Board Game! Step 1: Listen and tap the right answer. Step 2: Roll the giant die and hop along the squares. Step 3: Climb ladders, hit stars for plus two, and reach the treasure chest!');
  }

  function addHelpTopButton() {
    var tb = document.querySelector('.topbtns');
    if (!tb || tb.querySelector('.bd-help-ibtn')) return;
    var hb = K.el('button', 'ibtn bd-help-ibtn', '❓');
    hb.title = 'How to Play';
    hb.onclick = function () { openHowTo(); };
    tb.insertBefore(hb, tb.firstChild);
  }

  /* ---------------- HUD & Live Race Progress ---------------- */
  var hud = null, turnBannerEl = null;
  function refresh(active) {
    if (hud) hud.refresh(active);
    updateTurnMarker(active);
    updateLiveProgressUI(active);
  }
  function updateLiveProgressUI(activeI) {
    if (turnBannerEl && activeI >= 0 && TEAMS[activeI]) {
      var t = TEAMS[activeI];
      turnBannerEl.style.setProperty('--c', t.c);
      turnBannerEl.innerHTML = '<span class="bd-turn-dot"></span><span>Round ' + (round + 1) + ' of ' + MAX_ROUNDS + ' · <b>Team ' + t.name + '’s Turn!</b> (Square ' + t.pos + ' / ' + N + ')</span>';
    }
  }

  /* ---------------- flow ---------------- */
  var phase = 'loading', round = 0, turnI = 0, demoN = 0, DEMO_WRONG = [3, 8, 12], winner = null;

  function rebuildSetup(newTeams, newRounds) {
    nTeams = clamp(newTeams || nTeams, 2, 4);
    MAX_ROUNDS = clamp(newRounds || MAX_ROUNDS, 1, 12);
    initTeams();
    placeAll();
  }

  function title() {
    phase = 'title';
    window.__k3phase = 'title';
    winner = null;
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    if (chestClosedMesh) chestClosedMesh.visible = true;
    if (chestOpenMesh) chestOpenMesh.visible = false;
    updateTurnMarker(-1);
    placeAll();
    K.ui.clear();
    shot('title');
    K.cam.snap();

    // Nintendo-style split Title Screen: top logo + open 3D board middle + compact bottom dock
    var shell = K.ui.add(K.el('div', 'bd-title-shell'));

    var topZone = K.el('div', 'bd-title-top');
    topZone.innerHTML =
      '<img class="logo" src="art/logo.png" alt="Board Game 3D" onerror="this.remove()">' +
      '<div class="say" style="--c:#ff5fa2">🎲 Roll the Giant Die · 🪜 Ladders · ⭐ +2 · 🏆 Treasure!</div>';
    shell.appendChild(topZone);

    var dock = K.el('div', 'bd-title-dock');
    var controls = K.el('div', 'bd-title-controls');

    var setup = K.el('div', 'bd-setup');
    var tGrp = K.el('div', 'bd-setup-grp', '<span>👥 Teams:</span>');
    var teamBtns = [];
    [2, 3, 4].forEach(function (nt) {
      var b = K.el('button', 'bd-pill' + (nt === nTeams ? ' on' : ''), String(nt));
      b.type = 'button';
      b.dataset.val = String(nt);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nt, MAX_ROUNDS);
        teamBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === nTeams); });
        renderClsSlot();
      };
      teamBtns.push(b);
      tGrp.appendChild(b);
    });

    var rGrp = K.el('div', 'bd-setup-grp', '<span>🔄 Rounds:</span>');
    var roundBtns = [];
    [3, 4, 6, 8].forEach(function (nr) {
      var b = K.el('button', 'bd-pill' + (nr === MAX_ROUNDS ? ' on' : ''), String(nr));
      b.type = 'button';
      b.dataset.val = String(nr);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nTeams, nr);
        roundBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === MAX_ROUNDS); });
      };
      roundBtns.push(b);
      rGrp.appendChild(b);
    });
    setup.appendChild(tGrp);
    setup.appendChild(rGrp);
    controls.appendChild(setup);

    var clsSlot = K.el('div', 'bd-title-cls');
    function renderClsSlot() {
      clsSlot.innerHTML = '';
      K.cls.setupRow(clsSlot, nTeams);
    }
    renderClsSlot();
    controls.appendChild(clsSlot);
    dock.appendChild(controls);

    var cta = K.el('div', 'bd-title-cta');
    var howBtn = K.el('button', 'btn soft', '❓ How to Play');
    howBtn.type = 'button';
    howBtn.onclick = function () { K.audio(); K.loadSounds(['hello']); openHowTo(); };
    var go = K.el('button', 'btn green', '▶ Play Board Game!');
    go.type = 'button';
    go.onclick = function () {
      K.audio();
      K.loadSounds(['hello', 'correct', 'wrong', 'dice', 'step', 'ladder', 'slide', 'star', 'pop', 'whoosh', 'win', 'music', 'crowd']);
      K.loop('music', .22);
      K.loop('crowd', .14);
      K.cls.assign(TEAMS);
      // the teacher may have changed the questions: put the new pictures on the board first
      go.disabled = true;
      loadPics().then(function () {
        var k2 = PICS.map(function (p) { return p.src; }).join();
        if (k2 !== picKey) { picKey = k2; buildBoard(); }
        start();
      });
    };
    cta.appendChild(howBtn);
    cta.appendChild(go);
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
    try { seenHowTo = K.Q.get('from') === 'lesson' || localStorage.getItem('eaa_howto_board3d_v1') === '1'; } catch (e) {}
    if (K.Q.has('howto') || (!seenHowTo && !K.DEMO && !K.CAPTURE)) {
      K.after(.35, function () { if (phase === 'title') openHowTo(); });
    }
    if (K.DEMO) K.after(2.0, function () { if (phase === 'title') go.onclick(); });
  }

  function start() {
    K.ui.clear();
    K.ui.topButtons();
    addHelpTopButton();
    hud = K.ui.teamBar(TEAMS, function (t) { return t.pos === N ? '🏆' : '▢ ' + t.pos; });
    turnBannerEl = K.ui.add(K.el('div', 'bd-turn-banner'));
    refresh(-1);
    round = 0;
    turnI = 0;
    nextTurn();
  }

  function promptRollDie(ti, onRolled) {
    var t = TEAMS[ti];
    var bar = K.ui.add(K.el('div', 'bd-roll-bar'));
    bar.style.setProperty('--c', t.c);
    var left = K.el('div', 'bd-roll-left');
    left.innerHTML = '<div>Tap on GOLD ⭐ = Big Roll!</div>' +
      '<div class="bd-roll-track"><div class="bd-roll-sweet"></div><div class="bd-roll-needle"></div></div>';
    var needle = left.querySelector('.bd-roll-needle');
    var btn = K.el('button', 'btn green', '🎲 Roll Die!');
    bar.appendChild(left);
    bar.appendChild(btn);

    var rolled = false, t0 = K.now, pos = 0.5, mountedAt = performance.now();
    bar.style.cursor = 'pointer';
    var fn = K.onFrame(function () {
      pos = 0.5 + 0.46 * Math.sin((K.now - t0) * 4.2);
      needle.style.left = (pos * 100).toFixed(1) + '%';
    });

    function trigger(fromAuto) {
      if (rolled) return;
      if (!fromAuto && performance.now() - mountedAt < 140) return;
      rolled = true;
      K.offFrame(fn);
      removeEventListener('keydown', onKey);
      K.renderer.domElement.removeEventListener('pointerdown', onCanvasTap);
      bar.remove();

      var isLucky = pos >= 0.40 && pos <= 0.64;
      var v = isLucky ? (4 + Math.floor(Math.random() * 3)) : (1 + Math.floor(Math.random() * 6));
      K.sfx('dice');
      if (isLucky) {
        K.fx.confetti(holders[ti].position.clone().add(V(0, 1.8, 0)), 45);
        K.ui.big('🍀 LUCKY ROLL!', .85, true);
      }
      die.roll(holders[ti].position.clone(), v, isLucky ? 0xffd84a : t.hex, function () {
        die.hide();
        K.ui.toast((isLucky ? '🍀 Lucky Roll! ' : '') + 'Team ' + t.name + ' rolled ' + v + '!', 1.4, t.c);
        K.say((isLucky ? 'Lucky roll! ' : '') + String(v));
        onRolled(v);
      });
    }
    function onCanvasTap(ev) {
      if (ev && ev.target !== K.renderer.domElement) return;
      trigger(false);
    }
    function onKey(e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); trigger(false); }
    }

    var lastActAt = 0;
    function safeTrigger() {
      var now = performance.now();
      if (now - lastActAt < 140) return;
      lastActAt = now;
      trigger(false);
    }
    bar.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      safeTrigger();
    });
    btn.onclick = function (ev) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      if (ev && ev.detail !== 0) return;
      safeTrigger();
    };
    addEventListener('keydown', onKey);
    K.renderer.domElement.addEventListener('pointerdown', onCanvasTap);
    if (K.DEMO || (K.isAI && K.isAI(t))) K.after(.52 + Math.random() * .25, function () { trigger(true); });
  }

  function nextTurn() {
    if (winner !== null) return finish();
    if (turnI >= nTeams) { turnI = 0; round++; }
    if (round >= MAX_ROUNDS) return finish();
    var t = TEAMS[turnI], ti = turnI, m = mons[ti];
    phase = 'ask';
    window.__k3phase = 'ask';
    refresh(ti);
    demoN++;
    if (ti === 0) K.ui.big('Round ' + (round + 1) + ' of ' + MAX_ROUNDS, 1.05, true);
    shot('ask');
    if (m) {
      m.setState('hello');
      K.after(.8, function () { if (phase === 'ask') m.setState('idle'); });
    }
    K.sfx('hello');
    var qItem = QS.next();
    K.after(ti === 0 ? 1.15 : .85, function () {
      K.ui.ask(qItem, t, {
        prompt: 'answer right to roll the Giant Die!',
        demoRight: DEMO_WRONG.indexOf(demoN) < 0,
        onAnswer: function (ok) {
          if (ok) {
            t.rights++;
            K.sfx('correct');
            if (m) m.setState('cheer');
            K.fx.burst(holders[ti].position.clone().add(V(0, 1.2, 0)), 18, { color: [t.hex, 0xffd84a], speed: 4, size: .14, life: .55 });
            shot('follow', ti);
            promptRollDie(ti, function (v) {
              move(ti, v);
            });
          } else {
            K.sfx('wrong');
            if (m) m.setState('sad');
            shot('follow', ti);
            var ansText = String((qItem && qItem.a) || '').trim();
            var fullSent = (qItem && qItem.q && /_+/.test(qItem.q) && ansText)
              ? String(qItem.q).replace(/_+/g, ansText)
              : ansText;
            if (ansText) {
              K.ui.toast('💡 Answer: ' + ansText + ' · +1 step!', 1.6, t.c);
              K.say(fullSent);
            } else {
              K.ui.toast('One little step forward…', 1.6, t.c);
            }
            K.after(1.6, function () { move(ti, 1); });
          }
        }
      });
    });
  }

  function move(ti, steps) {
    phase = 'move';
    window.__k3phase = 'move';
    var t = TEAMS[ti], target = Math.min(N, t.pos + steps), path = [];
    for (var n = t.pos + 1; n <= target; n++) path.push(n);
    walk(ti, path, function () {
      refresh(ti);
      land(ti);
    });
  }

  /* Calm Mode, mystery square: the whole class works, not only the team that is playing.
     Everyone writes one sentence about a picture, then sees a good sentence. The team moves 2 steps. */
  var picTurn = 0;
  function everyoneWrites(ti, done) {
    var t = TEAMS[ti], pool = PICS.filter(function (p) { return p.sentence; });
    var pic = pool[picTurn++ % pool.length], left = 25, shown = false;
    var veil = K.ui.add(K.el('div', 'bd-write'));
    veil.innerHTML = '<div class="bd-write-card"><img alt="" src="' + pic.src + '"><div class="bd-write-side"><h2>Everyone: write 1 sentence.</h2><p class="bd-write-s">Look at the picture. No talking.</p><div class="bd-write-t">' + left + '</div></div></div>';
    var btn = K.el('button', 'btn green', 'Show a sentence'); btn.type = 'button';
    veil.querySelector('.bd-write-side').appendChild(btn);
    var openAt = performance.now();
    var tm = setInterval(function () {
      if (K.hushed || shown) return;
      left--; veil.querySelector('.bd-write-t').textContent = Math.max(0, left);
      if (left <= 0) reveal();
    }, 1000);
    function reveal() {
      if (shown) return; shown = true; clearInterval(tm); openAt = performance.now();
      veil.querySelector('h2').textContent = 'Check your sentence.';
      veil.querySelector('.bd-write-s').textContent = pic.sentence;
      veil.querySelector('.bd-write-s').classList.add('is-ans');
      veil.querySelector('.bd-write-t').textContent = '✓';
      btn.textContent = 'Team ' + t.name + ' moves +2';
      K.say(pic.sentence);
    }
    btn.onclick = function () {
      if (performance.now() - openAt < 600) return;
      if (!shown) return reveal();
      btn.onclick = null; veil.remove(); done();
    };
    if (K.DEMO) { K.after(1.2, reveal); K.after(2.6, function () { if (veil.parentNode) { veil.remove(); done(); } }); }
  }

  function land(ti) {
    var t = TEAMS[ti], n = t.pos, at = tilePos(n).add(V(0, 2, 0));
    if (n >= N) {
      winner = ti;
      openTreasureChest();
      playBoardSfx('chest');
      K.sfx('win');
      K.fx.confetti(chestLidAnchor.clone().add(V(0, 1.4, 0)), 220);
      K.ui.big('🏆 Team ' + t.name + ' Opened the Treasure!', 2.2, true);
      K.say('Team ' + t.name + ' found the treasure!');
      if (mons[ti]) mons[ti].setState('cheer');
      return K.after(2.4, finish);
    }
    if (LADDERS[n]) {
      K.sfx('ladder');
      playBoardSfx('ladder');
      K.ui.big('🪜 LADDER UP! → #' + LADDERS[n], 1.25, true);
      K.fx.text('🪜 Up to ' + LADDERS[n] + '!', at, '#2fc58a', 1.3);
      K.say('Ladder! Climb up!');
      return climbLadder(ti, n, LADDERS[n], function () {
        refresh(ti);
        after();
      });
    }
    if (SLIDES[n]) {
      K.sfx('slide');
      K.ui.big('🛝 SLIDE! Wheee! → #' + SLIDES[n], 1.25, true);
      K.fx.text('🛝 Wheee!', at, '#ff5fa2', 1.3);
      K.say('Oh no, a slide! Wheee!');
      return rideSlide(ti, n, SLIDES[n], function () {
        refresh(ti);
        after();
      });
    }
    if (MYSTERY[n] && K.calm && K.calm() && PICS.some(function (p) { return p.sentence; })) {
      return everyoneWrites(ti, function () {
        var mPath = [];
        for (var mk = 1; mk <= 2; mk++) if (t.pos + mk <= N) mPath.push(t.pos + mk);
        walk(ti, mPath, function () { if (t.pos === N) return land(ti); placeAll(); after(); });
      });
    }
    if (MYSTERY[n]) {
      var others = [];
      for (var oi = 0; oi < nTeams; oi++) {
        if (oi !== ti && TEAMS[oi].pos > 0 && TEAMS[oi].pos !== t.pos) others.push(oi);
      }
      var closeOthers = others.filter(function (oi) {
        return Math.abs(TEAMS[oi].pos - t.pos) <= 6;
      });
      var rTwist = Math.random();
      if (closeOthers.length && rTwist < 0.38) {
        // SWAP SPACES only when gap <= 6 squares so it stays fun and fair!
        closeOthers.sort(function (a, b) { return TEAMS[b].pos - TEAMS[a].pos; });
        var targetIdx = closeOthers[0];
        var oldA = t.pos, oldB = TEAMS[targetIdx].pos;
        t.pos = oldB;
        TEAMS[targetIdx].pos = oldA;
        K.sfx('whoosh');
        K.ui.big('🔄 SWAP SPACES! Team ' + t.name + ' ⇄ ' + TEAMS[targetIdx].name + '!', 1.55, true);
        K.fx.confetti(at, 55);
        K.say('Mystery twist! Swap spaces!');
        placeAll();
        refresh(ti);
        return after();
      } else if (others.length && rTwist < 0.38) {
        // Gap > 6 squares: award a joyful +2 Team Boost instead of an unfair giant swap!
        K.sfx('star');
        K.ui.big('🚀 TEAM BOOST! +2 Steps!', 1.4, true);
        K.fx.text('🚀 +2 Boost!', at, '#2fc58a', 1.35);
        K.fx.burst(at, 28, { color: [0x2fc58a, 0xffd84a, t.hex], speed: 4.5, size: .16, life: .65 });
        K.say('Team boost! Two bonus steps!');
        return K.after(.75, function () {
          var bPath = [];
          for (var bk = n + 1; bk <= Math.min(N, n + 2); bk++) bPath.push(bk);
          walk(ti, bPath, function () {
            refresh(ti);
            land(ti);
          });
        });
      } else if (rTwist < 0.74) {
        // LUCKY SHORTCUT (+3 Steps!)
        K.sfx('star');
        K.ui.big('⚡ LUCKY SHORTCUT! +3 Steps!', 1.4, true);
        K.fx.text('⚡ +3 Steps!', at, '#2fc58a', 1.35);
        K.fx.burst(at, 30, { color: [0x2fc58a, 0xffd84a, 0xffffff], speed: 4.8, size: .16, life: .65 });
        K.say('Lucky shortcut! Three bonus steps!');
        return K.after(.75, function () {
          var sPath = [];
          for (var sk = n + 1; sk <= Math.min(N, n + 3); sk++) sPath.push(sk);
          walk(ti, sPath, function () {
            refresh(ti);
            land(ti);
          });
        });
      } else {
        // MYSTERY TRAP (-2 Steps animated as backward hops!)
        var backTo = Math.max(1, n - 2);
        var backPath = [];
        for (var bsq = n - 1; bsq >= backTo; bsq--) backPath.push(bsq);
        K.sfx('slide');
        K.ui.big('🌀 MYSTERY TRAP! Back 2 Steps!', 1.4, true);
        K.fx.text('🌀 −2 Steps!', at, '#9b7bff', 1.35);
        K.say('Whoa! Mystery trap! Two steps back!');
        return K.after(.75, function () {
          walk(ti, backPath, function () {
            refresh(ti);
            after();
          });
        });
      }
    }
    if (STARS[n]) {
      t.stars++;
      K.sfx('star');
      K.ui.big('⭐ STAR SQUARE! +2 Steps!', 1.25, true);
      K.fx.text('⭐ +2 Steps!', at, '#ffb320', 1.3);
      K.fx.burst(at, 26, { color: [0xffd84a, 0xffffff, t.hex], speed: 4.5, size: .16, life: .65 });
      K.say('Star square! Two bonus steps!');
      return K.after(.7, function () {
        var path = [];
        for (var k = n + 1; k <= Math.min(N, n + 2); k++) path.push(k);
        walk(ti, path, function () {
          refresh(ti);
          land(ti);
        });
      });
    }
    after();
    function after() {
      K.after(.85, function () {
        turnI++;
        nextTurn();
      });
    }
  }

  /* ---------------- 3-step 3D victory podium & end screen ---------------- */
  function buildPodium3D(order) {
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    var stepSpecs = [
      { rank: 1, x: 0,    h: 0.90, w: 1.9, col: 0xffd84a, ringCol: 0xe8a818, medBg: '#ffd84a', medBorder: '#fff6c2', medInk: '#6b4200' },
      { rank: 2, x: -2.1, h: 0.62, w: 1.7, col: 0xdce4f2, ringCol: 0x9aa8be, medBg: '#e4ecf7', medBorder: '#ffffff', medInk: '#39465c' },
      { rank: 3, x: 2.1,  h: 0.42, w: 1.7, col: 0xf0a868, ringCol: 0xc27134, medBg: '#f0a868', medBorder: '#ffe2c2', medInk: '#5c2c06' },
      { rank: 4, x: 4.1,  h: 0.28, w: 1.5, col: 0xe9e2f5, ringCol: 0xbcb0d6, medBg: '#e9e2f5', medBorder: '#ffffff', medInk: '#4a3568' }
    ];
    var pz = 7.4;
    order.forEach(function (ti, rk) {
      var sp = stepSpecs[rk] || stepSpecs[3], t = TEAMS[ti];
      var g = new T3.Group();
      g.position.set(sp.x, 0, pz);
      podiumGroup.add(g);

      // Gold / silver / bronze beveled pedestal base ring + trim collar
      var ringMat = new T3.MeshStandardMaterial({ color: sp.ringCol, roughness: .24, metalness: .32 });
      var bevelRing = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .59, sp.w * .65, .14, 32),
        ringMat
      );
      bevelRing.position.y = .28 + .07;
      bevelRing.castShadow = true;
      bevelRing.receiveShadow = true;
      g.add(bevelRing);

      var trimTorus = new T3.Mesh(new T3.TorusGeometry(sp.w * .57, .042, 10, 32), ringMat);
      trimTorus.rotation.x = Math.PI / 2;
      trimTorus.position.y = .28 + .14;
      g.add(trimTorus);

      var base = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .52, sp.w * .57, sp.h, 28),
        new T3.MeshStandardMaterial({ color: sp.col, roughness: .30, metalness: .10 })
      );
      base.position.y = .28 + sp.h / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      var cap = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * .55, sp.w * .55, .1, 28),
        new T3.MeshStandardMaterial({ color: t.hex, roughness: .3 })
      );
      cap.position.y = .28 + sp.h + .04;
      g.add(cap);

      // Embossed 1 / 2 / 3 medallion mounted on the front face of the podium cylinder
      var medR = Math.min(0.28, Math.max(0.16, sp.h * 0.36));
      var medTex = K.canvasTex(128, 128, (function (sp) {
        return function (c, W, H) {
          c.clearRect(0, 0, W, H);
          c.fillStyle = sp.medBg;
          c.beginPath();
          c.arc(W / 2, H / 2, W * 0.46, 0, Math.PI * 2);
          c.fill();
          c.lineWidth = 10;
          c.strokeStyle = sp.medBorder;
          c.stroke();
          c.lineWidth = 4;
          c.strokeStyle = sp.medInk;
          c.beginPath();
          c.arc(W / 2, H / 2, W * 0.36, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = sp.medInk;
          c.font = '900 64px "Nunito", "Trebuchet MS", sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(String(sp.rank), W / 2, H / 2 + 4);
        };
      })(sp));
      var medSideMat = new T3.MeshStandardMaterial({ color: sp.ringCol, roughness: .22, metalness: .35 });
      var medFaceMat = new T3.MeshStandardMaterial({ map: medTex, roughness: .26, metalness: .18 });
      var med = new T3.Mesh(
        new T3.CylinderGeometry(medR, medR, 0.06, 28),
        [medSideMat, medFaceMat, medSideMat]
      );
      med.rotation.x = Math.PI / 2;
      med.position.set(0, .28 + Math.max(medR + .06, sp.h * .56), sp.w * .54);
      med.castShadow = true;
      g.add(med);

      var numLab = K.label('#' + sp.rank + ' ' + t.name, t.c);
      numLab.scale.multiplyScalar(.64);
      numLab.position.set(0, .28 + sp.h + 1.55, 0);
      g.add(numLab);

      if (rk === 0 && trophyModel) {
        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(.45);
        tr.position.set(.56, .28 + sp.h + .05, sp.w * .34);
        g.add(tr);
      }

      var h = holders[ti];
      if (h) {
        h.children.forEach(function (c) { if (c.isSprite) c.visible = false; });
        h.position.set(sp.x - (rk === 0 ? .12 : 0), .32 + sp.h + .06, pz - .05);
        h.rotation.set(0, 0, 0);
        h.scale.set(1, 1, 1);
        if (mons[ti]) mons[ti].setState(rk === 0 ? 'cheer' : 'clap');
      }
    });
  }

  function finish() {
    phase = 'end';
    window.__k3phase = 'end';
    updateTurnMarker(-1);
    if (turnBannerEl) { turnBannerEl.remove(); turnBannerEl = null; }
    var hudEl = document.querySelector('.hud');
    if (hudEl) hudEl.remove();
    hud = null;
    openTreasureChest();

    var order = TEAMS.map(function (t, i) { return i; }).sort(function (a, b) {
      return (TEAMS[b].pos - TEAMS[a].pos) || (TEAMS[b].rights - TEAMS[a].rights);
    });
    var best = TEAMS[order[0]];
    buildPodium3D(order);

    shot('end');
    if (winner === null) {
      K.sfx('win');
      K.fx.confetti(V(0, 4.2, 7.4), 220);
      K.ui.big('🏆 Team ' + best.name + ' Wins!', 2.2, true);
      K.say('Team ' + best.name + ' wins the board game!');
    } else {
      K.fx.confetti(V(0, 4.2, 7.4), 180);
    }

    K.after(2.4, function () {
      var box = K.ui.add(K.el('div', 'endbox'));
      var rowsHtml = order.map(function (ti, k) {
        var t = TEAMS[ti];
        return '<div class="bd-table-row" style="--c:' + t.c + '">' +
          '<span class="bd-rank">' + (k + 1) + '</span>' +
          '<b>' + t.name + '</b>' +
          '<span>✓ ' + t.rights + ' right' + (t.stars ? ' · ⭐×' + t.stars : '') + (t.ladders ? ' · 🪜×' + t.ladders : '') + '</span>' +
          '<i>' + (t.pos >= N ? '🏆 Treasure!' : 'Square ' + t.pos) + '</i>' +
        '</div>';
      }).join('');

      box.innerHTML =
        '<div class="say" style="--c:' + best.c + ';font-size:1.45rem">🏆 Team ' + best.name + (best.pos >= N ? ' opened the Treasure Chest!' : ' got furthest (Square ' + best.pos + ')!') + '</div>' +
        '<div class="bd-table">' + rowsHtml + '</div>';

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
      if (K.Q.get('from') !== 'lesson') rows.appendChild(back);
      box.appendChild(rows);
      K.cls.pointsPanel(box, TEAMS, { game: 'board3d', title: 'Board Game 3D', scoreOf: function (t) { return t.pos * 10 + t.rights; } });
    });
  }

  /* ---------------- boot ---------------- */
  var loading = K.ui.add(K.el('div', 'loading', '<span>Setting up the board…</span>'));
  var worldP = IN_WORLD ? K.World.load({ zone: 'board', clear: true, skip: ['goal', 'bleachers', 'scoreboard', 'school', 'cottage', 'castle'] }).catch(function (e) { console.warn('world', e); K.world.ground(0x8fdc7a); return null; }) : Promise.resolve(null);
  var picsP = loadPics();
  worldP = Promise.all([worldP, picsP]).then(function (x) { picKey = PICS.map(function (p) { return p.src; }).join(); return x[0]; });
  var closedP = K.tryGLB('models/chest-closed.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.75) : null; });
  var openP = K.tryGLB('models/chest-open.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.88) : null; });
  var diceP = K.tryGLB('models/giant-dice.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.75) : null; });
  var trophyP = K.tryGLB('models/trophy.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.35) : null; });

  Promise.all([worldP, closedP, openP, diceP, trophyP].concat(K.TEAMS.map(function (t, i) { return K.makeCharacter(t, { kidsOnly: true, kid: i % 2 === 0 ? 'boy' : 'girl', kidHeight: 1.25 }); }))).then(function (res) {
    chestClosedMesh = res[1];
    chestOpenMesh = res[2];
    giantDiceMesh = res[3];
    trophyModel = res[4];
    die.attachTripo(giantDiceMesh);

    res.slice(5).forEach(function (ch, i) {
      ch._pace = 0.91 + (i % 4) * 0.055;
      var h = new T3.Group();
      h.add(ch.root);
      scene.add(h);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(h, 0.76, { y: 0.015, opacity: 0.28 });
      holders[i] = h;
      mons[i] = ch;
      var lab = K.label(K.TEAMS[i].name, K.TEAMS[i].c);
      lab.scale.multiplyScalar(.58);
      lab.position.y = ch.height + .35;
      if (lab.material) {
        lab.material.depthTest = true;
        lab.material.depthWrite = false;
      }
      lab.renderOrder = 1;
      h.add(lab);
      h.userData.lab = lab;
    });

    buildBoard();
    placeAll();
    loading.remove();
    title();
    window.__board3d = {
      getPhase: function () { return phase; },
      getFps: function () {
        if (!fpsSamples.length) return 60;
        var sum = fpsSamples.reduce(function (a, b) { return a + b; }, 0);
        return Math.round(sum / fpsSamples.length);
      },
      getTeams: function () { return TEAMS; },
      openHowTo: openHowTo,
      openChest: openTreasureChest,
      captureShot: function (mode) {
        K.ui.clear(); K.ui.topButtons(); addHelpTopButton();
        hud = K.ui.teamBar(TEAMS, function (t) { return t.pos === N ? '🏆' : '▢ ' + t.pos; });
        turnBannerEl = K.ui.add(K.el('div', 'bd-turn-banner'));
        die.hide();
        var demoPos = mode === 'chest' ? [30, 24, 18, 12] : [9, 6, 4, 2];
        TEAMS.forEach(function (t, i) { t.pos = demoPos[i] || 2; });
        placeAll();
        turnI = 0; round = 2;
        refresh(0);
        if (mode === 'question') {
          phase = 'ask'; window.__k3phase = 'ask';
          shot('ask', 0); K.cam.snap();
          K.ui.ask(QS.next(), TEAMS[0], { prompt: 'answer right to roll the Giant Die!', onAnswer: function () {} });
        } else if (mode === 'roll') {
          phase = 'ask'; window.__k3phase = 'ask';
          shot('follow', 0); K.cam.snap();
          promptRollDie(0, function () {});
        } else if (mode === 'chest') {
          phase = 'move'; window.__k3phase = 'move';
          openTreasureChest();
          if (mons[0]) mons[0].setState('cheer');
          K.ui.big('🏆 Team Pink Opened the Treasure!', 5, true);
          shot('chest'); K.cam.snap();
        }
      }
    };
    K.start();
  }).catch(function (e) {
    loading.innerHTML = '<span>Could not load 😢<br><small>' + e.message + '</small></span>';
    console.error(e);
  });
})();
