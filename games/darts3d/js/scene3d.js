/* Monster Darts Club 3D · Three.js 3D Wooden Cabinet, Sisal Board, Live Chalkboard, 3D Darts & Physics */
(function (root) {
  'use strict';

  var THREE = root.THREE;
  var SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  var BOARD_R = 2.18;          // total black board radius
  var SCORE_R = 1.66;          // double outer edge radius
  var INNER_BULL_R = 0.095 * SCORE_R;
  var OUTER_BULL_R = 0.215 * SCORE_R;
  var TRIPLE_IN_R  = 0.555 * SCORE_R;
  var TRIPLE_OUT_R = 0.655 * SCORE_R;
  var DOUBLE_IN_R  = 0.895 * SCORE_R;
  var DOUBLE_OUT_R = 1.000 * SCORE_R;

  var TEAM_HEX = [0xFF5FA2, 0x4F9DFF, 0xFFB320, 0x2FC58A];
  var TEAM_CSS = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A'];
  var TEAM_EMBLEM = ['flame', 'wave', 'bolt', 'leaf'];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- High-DPI Sisal Dartboard CanvasTexture ---------- */
  function createBoardTexture() {
    var size = 1024;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    var cx = size / 2, cy = size / 2;
    var pxPerUnit = (size * 0.485) / BOARD_R;
    var rScore = SCORE_R * pxPerUnit;

    // Deep charcoal sisal base
    g.fillStyle = '#17171B';
    g.fillRect(0, 0, size, size);

    // Outer subtle bevel circle
    var bgGrad = g.createRadialGradient(cx, cy, rScore * 0.85, cx, cy, BOARD_R * pxPerUnit);
    bgGrad.addColorStop(0, '#1D1D22');
    bgGrad.addColorStop(0.85, '#121216');
    bgGrad.addColorStop(1, '#262320');
    g.fillStyle = bgGrad;
    g.beginPath();
    g.arc(cx, cy, BOARD_R * pxPerUnit, 0, Math.PI * 2);
    g.fill();

    var step = (Math.PI * 2) / 20;
    for (var i = 0; i < 20; i++) {
      var a0 = -Math.PI / 2 - step / 2 + i * step;
      var a1 = a0 + step;
      var even = i % 2 === 0;

      // Single segments (warm cream vs rich charcoal-black)
      g.fillStyle = even ? '#1B1B20' : '#F4E8CC';
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, DOUBLE_OUT_R * pxPerUnit, a0, a1);
      g.closePath();
      g.fill();

      // Double ring (ruby red vs emerald green)
      g.fillStyle = even ? '#D62828' : '#1E824C';
      g.beginPath();
      g.arc(cx, cy, DOUBLE_OUT_R * pxPerUnit, a0, a1);
      g.arc(cx, cy, DOUBLE_IN_R * pxPerUnit, a1, a0, true);
      g.closePath();
      g.fill();

      // Triple ring
      g.beginPath();
      g.arc(cx, cy, TRIPLE_OUT_R * pxPerUnit, a0, a1);
      g.arc(cx, cy, TRIPLE_IN_R * pxPerUnit, a1, a0, true);
      g.closePath();
      g.fill();
    }

    // Outer bull (emerald) & Inner bull (ruby)
    g.fillStyle = '#1E824C';
    g.beginPath();
    g.arc(cx, cy, OUTER_BULL_R * pxPerUnit, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#D62828';
    g.beginPath();
    g.arc(cx, cy, INNER_BULL_R * pxPerUnit, 0, Math.PI * 2);
    g.fill();

    // Subtle organic sisal bristle micro-speckle (gives genuine tactile texture!)
    g.save();
    g.beginPath();
    g.arc(cx, cy, BOARD_R * pxPerUnit, 0, Math.PI * 2);
    g.clip();
    for (var n = 0; n < 4200; n++) {
      var rx = (Math.random() - 0.5) * size;
      var ry = (Math.random() - 0.5) * size;
      g.fillStyle = n % 2 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.045)';
      g.fillRect(cx + rx, cy + ry, 2, 2);
    }
    g.restore();

    // Crisp metallic spider wires
    g.strokeStyle = '#D4D9E2';
    g.lineWidth = 3.2;
    [INNER_BULL_R, OUTER_BULL_R, TRIPLE_IN_R, TRIPLE_OUT_R, DOUBLE_IN_R, DOUBLE_OUT_R].forEach(function (rr) {
      g.beginPath();
      g.arc(cx, cy, rr * pxPerUnit, 0, Math.PI * 2);
      g.stroke();
    });
    for (var j = 0; j < 20; j++) {
      var ang = -Math.PI / 2 - step / 2 + j * step;
      g.beginPath();
      g.moveTo(cx + Math.cos(ang) * OUTER_BULL_R * pxPerUnit, cy + Math.sin(ang) * OUTER_BULL_R * pxPerUnit);
      g.lineTo(cx + Math.cos(ang) * DOUBLE_OUT_R * pxPerUnit, cy + Math.sin(ang) * DOUBLE_OUT_R * pxPerUnit);
      g.stroke();
    }

    // Outer wire number ring + bold metallic white numbers
    var numR = (SCORE_R + (BOARD_R - SCORE_R) * 0.54) * pxPerUnit;
    g.strokeStyle = '#9BA3B0';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, (BOARD_R - 0.06) * pxPerUnit, 0, Math.PI * 2);
    g.stroke();

    g.font = '900 44px Nunito, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (var k = 0; k < 20; k++) {
      var na = -Math.PI / 2 + k * step;
      var nx = cx + Math.cos(na) * numR;
      var ny = cy + Math.sin(na) * numR;
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(0,0,0,0.75)';
      g.strokeText(String(SECTORS[k]), nx, ny);
      g.fillStyle = '#F8FAFC';
      g.fillText(String(SECTORS[k]), nx, ny);
    }

    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  /* ---------- Flight Wing Emblem CanvasTexture ---------- */
  function createFlightTexture(teamIdx, tier) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var g = c.getContext('2d');
    var base = TEAM_CSS[teamIdx % 4];
    var grad = g.createLinearGradient(0, 0, 256, 256);
    if (tier >= 2) {
      grad.addColorStop(0, '#FFF3B0');
      grad.addColorStop(0.5, base);
      grad.addColorStop(1, '#F59E0B');
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, base);
      grad.addColorStop(1, '#1E1B24');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    // Metallic diagonal stripe & team icon graphic
    g.strokeStyle = tier >= 2 ? '#FFE58F' : 'rgba(255,255,255,0.78)';
    g.lineWidth = 14;
    g.strokeRect(12, 12, 232, 232);

    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath();
    var emb = TEAM_EMBLEM[teamIdx % 4];
    if (emb === 'flame') {
      g.moveTo(128, 42);
      g.bezierCurveTo(185, 108, 195, 180, 128, 214);
      g.bezierCurveTo(60, 180, 72, 110, 128, 42);
    } else if (emb === 'wave') {
      g.arc(128, 128, 66, 0, Math.PI * 2);
    } else if (emb === 'bolt') {
      g.moveTo(148, 36); g.lineTo(74, 138); g.lineTo(126, 138);
      g.lineTo(106, 222); g.lineTo(186, 112); g.lineTo(132, 112);
    } else {
      g.moveTo(128, 44);
      g.quadraticCurveTo(202, 110, 128, 210);
      g.quadraticCurveTo(54, 110, 128, 44);
    }
    g.closePath();
    g.fill();

    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ---------- Build Machined 3D Dart Mesh ---------- */
  function buildDartMesh(teamIdx, tier) {
    var group = new THREE.Group();
    var col = TEAM_HEX[teamIdx % 4];
    var isGold = tier >= 2;
    var isChrome = tier === 1;

    // 1. Needle steel point (pointing toward -Z)
    var tipMat = new THREE.MeshStandardMaterial({ color: 0xD8E0EA, metalness: 0.9, roughness: 0.2 });
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.34, 12), tipMat);
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.17;
    group.add(tip);

    // 2. Knurled machined barrel (upgrades Steel -> Chrome -> Royal Gold)
    var barrelColor = isGold ? 0xFFD055 : (isChrome ? 0xE6EEF8 : 0xB8C4D4);
    var barrelMat = new THREE.MeshStandardMaterial({
      color: barrelColor,
      metalness: isGold ? 0.88 : 0.78,
      roughness: isGold ? 0.18 : 0.26,
      emissive: isGold ? 0x4A2E00 : 0x000000
    });
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.56, 16), barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.26;
    group.add(barrel);

    // 3 grip rings on barrel in team color
    var ringMat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.45, roughness: 0.35 });
    for (var r = 0; r < 3; r++) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.008, 8, 16), ringMat);
      ring.position.z = 0.12 + r * 0.14;
      group.add(ring);
    }

    // 3. Anodized colored shaft
    var shaftMat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.35, roughness: 0.32 });
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.48, 12), shaftMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.76;
    group.add(shaft);

    // 4. Sculpted 4-wing aerodynamic diamond flights with team emblem texture
    var fTex = createFlightTexture(teamIdx, tier);
    var fMat = new THREE.MeshStandardMaterial({
      map: fTex,
      side: THREE.DoubleSide,
      roughness: 0.26,
      metalness: isGold ? 0.52 : 0.22,
      emissive: col,
      emissiveIntensity: isGold ? 0.28 : 0.14
    });
    // Aerodynamic swept flight wing (X = radial width out from shaft, Y = length toward +Z tail)
    var fShape = new THREE.Shape();
    fShape.moveTo(0.015, 0.0);
    fShape.lineTo(0.18, 0.12);
    fShape.lineTo(0.25, 0.34);
    fShape.lineTo(0.19, 0.50);
    fShape.lineTo(0.015, 0.44);
    fShape.closePath();
    var finGeo = new THREE.ShapeGeometry(fShape);
    // Normalize UVs cleanly to [0..1] for emblem texture
    var posAttr = finGeo.attributes.position;
    var uvs = new Float32Array(posAttr.count * 2);
    for (var ui = 0; ui < posAttr.count; ui++) {
      uvs[ui * 2] = clamp(posAttr.getX(ui) / 0.26, 0, 1);
      uvs[ui * 2 + 1] = clamp(posAttr.getY(ui) / 0.50, 0, 1);
    }
    finGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    for (var f = 0; f < 4; f++) {
      var holder = new THREE.Group();
      holder.position.z = 0.88;
      holder.rotation.z = (Math.PI / 2) * f + Math.PI / 4;
      var fin = new THREE.Mesh(finGeo, fMat);
      // Rotate shape so local +Y maps to +Z (tail) while +X remains radial outward
      fin.rotation.x = Math.PI / 2;
      holder.add(fin);
      group.add(holder);
    }

    return group;
  }

  /* ---------- Live Chalkboard Texture for Left Cabinet Door ---------- */
  function createChalkboard() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    var g = c.getContext('2d');
    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;

    function render(teams, activeIdx, turnShots, round, maxRounds) {
      // Matte dark slate chalkboard
      var grad = g.createLinearGradient(0, 0, 512, 768);
      grad.addColorStop(0, '#222826');
      grad.addColorStop(1, '#151918');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 768);

      // Soft chalk dust haze
      g.fillStyle = 'rgba(255,255,255,0.035)';
      for (var i = 0; i < 65; i++) {
        g.beginPath();
        g.arc((i * 79) % 512, (i * 113) % 768, 18 + (i % 24), 0, Math.PI * 2);
        g.fill();
      }

      // Chalk border
      g.strokeStyle = 'rgba(248, 244, 227, 0.45)';
      g.lineWidth = 4;
      g.strokeRect(20, 20, 472, 728);

      // Header
      g.fillStyle = '#FFF5D6';
      g.font = '900 36px Nunito, sans-serif';
      g.textAlign = 'center';
      g.fillText('DARTS CLUB', 256, 78);

      g.fillStyle = '#A7D7C5';
      g.font = '800 24px Nunito, sans-serif';
      g.fillText('ROUND ' + round + ' OF ' + maxRounds, 256, 118);

      // Horizontal chalk line
      g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(42, 144);
      g.lineTo(470, 144);
      g.stroke();

      // Team rows
      var y = 210;
      var gap = teams.length <= 2 ? 130 : 102;
      teams.forEach(function (t, idx) {
        var isAct = idx === activeIdx;
        if (isAct) {
          g.fillStyle = 'rgba(255, 240, 185, 0.14)';
          g.fillRect(34, y - 48, 444, 78);
        }
        g.fillStyle = TEAM_CSS[t.idx % 4];
        g.font = '900 34px Nunito, sans-serif';
        g.textAlign = 'left';
        g.fillText((isAct ? '★ ' : '  ') + t.name.toUpperCase(), 48, y);

        g.fillStyle = '#FFFDF5';
        g.font = '900 44px Nunito, sans-serif';
        g.textAlign = 'right';
        g.fillText(String(t.score), 462, y + 4);
        y += gap;
      });

      // Bottom Turn Tally
      g.strokeStyle = 'rgba(255,255,255,0.32)';
      g.beginPath();
      g.moveTo(42, 616);
      g.lineTo(470, 616);
      g.stroke();

      g.fillStyle = '#FFE094';
      g.font = '800 24px Nunito, sans-serif';
      g.textAlign = 'center';
      g.fillText('THIS TURN', 256, 654);

      g.fillStyle = '#FFFFFF';
      g.font = '900 32px Nunito, sans-serif';
      var line = (turnShots && turnShots.length)
        ? turnShots.map(function (s) { return s.short; }).join('  ·  ')
        : '—   ·   —   ·   —';
      g.fillText(line, 256, 706);

      tex.needsUpdate = true;
    }

    return { tex: tex, render: render };
  }

  /* ---------- Exact Dartboard Scoring Math ---------- */
  function scoreAt(x, y) {
    var dist = Math.hypot(x, y);
    if (dist <= INNER_BULL_R) {
      return { pts: 50, mult: 2, num: 25, ring: 'bullseye', label: 'BULLSEYE!', short: 'BULL', sub: '+50 POINTS' };
    }
    if (dist <= OUTER_BULL_R) {
      return { pts: 25, mult: 1, num: 25, ring: 'outer_bull', label: 'OUTER BULL!', short: '25', sub: '+25 POINTS' };
    }
    if (dist > DOUBLE_OUT_R) {
      if (dist <= BOARD_R) {
        return { pts: 5, mult: 1, num: 0, ring: 'outer', label: 'OUTER RING', short: '+5', sub: '+5 EFFORT PTS' };
      }
      return { pts: 5, mult: 0, num: 0, ring: 'rim', label: 'WOOD BOUNCE!', short: 'RIM', sub: '+5 GOOD TRY!' };
    }
    // Clock angle starting from top (12 o'clock = 0 deg, clockwise)
    var ang = Math.atan2(x, y); // 0 at top (+Y), +PI/2 at right (+X)
    if (ang < 0) ang += Math.PI * 2;
    var step = (Math.PI * 2) / 20;
    var idx = Math.floor(((ang + step / 2) % (Math.PI * 2)) / step);
    var num = SECTORS[idx];

    if (dist >= TRIPLE_IN_R && dist <= TRIPLE_OUT_R) {
      return { pts: num * 3, mult: 3, num: num, ring: 'triple', label: 'TRIPLE ' + num + '!', short: 'T' + num, sub: '+' + (num * 3) + ' POINTS' };
    }
    if (dist >= DOUBLE_IN_R && dist <= DOUBLE_OUT_R) {
      return { pts: num * 2, mult: 2, num: num, ring: 'double', label: 'DOUBLE ' + num + '!', short: 'D' + num, sub: '+' + (num * 2) + ' POINTS' };
    }
    return { pts: num, mult: 1, num: num, ring: 'single', label: num + ' POINTS!', short: String(num), sub: '+' + num + ' PTS' };
  }

  /* ---------- Main 3D Scene Factory ---------- */
  function createScene(canvas, opts) {
    opts = opts || {};
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2B1A11);

    var camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
    var baseCamPos = new THREE.Vector3(0, -0.08, 8.9);
    var baseCamLook = new THREE.Vector3(0, -0.05, 0);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseCamLook);

    // Warm Clubhouse Lighting
    var hemi = new THREE.HemisphereLight(0xFFF3DE, 0x5A3A24, 0.78);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xFFF1D4, 1.65);
    keyLight.position.set(1.8, 5.2, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    var spot = new THREE.SpotLight(0xFFE5A8, 2.3, 18, Math.PI * 0.34, 0.55, 1.1);
    spot.position.set(0, 3.6, 3.3);
    spot.target.position.set(0, 0, 0);
    scene.add(spot);
    scene.add(spot.target);

    var texLoader = new THREE.TextureLoader();
    function loadTex(url) {
      var t = texLoader.load(url);
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }

    var arenaTextures = {
      clubhouse: loadTex('art/bg_clubhouse.webp'),
      mars: loadTex('art/bg_mars.webp'),
      theatre: loadTex('art/bg_theatre.webp')
    };
    var oakTex = loadTex('art/tex_oak.webp');
    oakTex.wrapS = oakTex.wrapT = THREE.RepeatWrapping;

    // 1. Full-bleed Pixar Arena Wall Plane
    var wallMat = new THREE.MeshBasicMaterial({ map: arenaTextures.clubhouse });
    var wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 10.5), wallMat);
    wallMesh.position.set(0, 0, -0.78);
    scene.add(wallMesh);

    // 2. 3D Hinged Honey-Oak Cabinet
    var cabinet = new THREE.Group();
    cabinet.position.set(0, 0.08, -0.22);
    scene.add(cabinet);

    var oakMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.46, metalness: 0.06 });
    var oakDarkMat = new THREE.MeshStandardMaterial({ map: oakTex, color: 0xC69C6D, roughness: 0.52, metalness: 0.05 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xE6B956, metalness: 0.85, roughness: 0.22 });
    var feltMat = new THREE.MeshStandardMaterial({ color: 0x16382E, roughness: 0.92, metalness: 0.02 });

    // Cabinet recessed emerald felt back
    var backBox = new THREE.Mesh(new THREE.BoxGeometry(5.1, 5.15, 0.24), feltMat);
    backBox.position.set(0, 0, -0.18);
    backBox.receiveShadow = true;
    cabinet.add(backBox);

    // Thick wooden frame beams (left, right, bottom, top)
    var sideL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.38, 0.48), oakMat);
    sideL.position.set(-2.62, 0, 0.02); sideL.castShadow = true; sideL.receiveShadow = true;
    cabinet.add(sideL);

    var sideR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.38, 0.48), oakMat);
    sideR.position.set(2.62, 0, 0.02); sideR.castShadow = true; sideR.receiveShadow = true;
    cabinet.add(sideR);

    var botBeam = new THREE.Mesh(new THREE.BoxGeometry(5.58, 0.34, 0.52), oakMat);
    botBeam.position.set(0, -2.62, 0.03); botBeam.castShadow = true; botBeam.receiveShadow = true;
    cabinet.add(botBeam);

    var topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.58, 0.34, 0.52), oakMat);
    topBeam.position.set(0, 2.62, 0.03); topBeam.castShadow = true; topBeam.receiveShadow = true;
    cabinet.add(topBeam);

    // Curved arched crown molding on top of cabinet (authentic Darts Club silhouette!)
    var crownShape = new THREE.Shape();
    crownShape.moveTo(-2.78, 0);
    crownShape.quadraticCurveTo(0, 0.96, 2.78, 0);
    crownShape.lineTo(2.78, -0.12);
    crownShape.lineTo(-2.78, -0.12);
    crownShape.closePath();
    var crownGeo = new THREE.ExtrudeGeometry(crownShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
    var crown = new THREE.Mesh(crownGeo, oakDarkMat);
    crown.position.set(0, 2.76, -0.18);
    crown.castShadow = true;
    cabinet.add(crown);

    // Overhead Brass Dartboard Lamp mounted above crown
    var lampGroup = new THREE.Group();
    lampGroup.position.set(0, 3.45, 0.35);
    var lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), brassMat);
    lampArm.rotation.x = Math.PI / 2;
    lampArm.position.set(0, 0, -0.32);
    lampGroup.add(lampArm);
    var lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.32, 20, 1, true), brassMat);
    lampShade.position.set(0, -0.08, 0.14);
    lampShade.rotation.x = 0.25;
    lampGroup.add(lampShade);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFFF7D1 }));
    bulb.position.set(0, -0.18, 0.14);
    lampGroup.add(bulb);
    cabinet.add(lampGroup);

    // Left Hinged Door (Chalkboard Scoreboard!)
    var leftHinge = new THREE.Group();
    leftHinge.position.set(-2.76, 0, 0.24);
    leftHinge.rotation.y = 0.34; // angled warmly open toward viewer
    cabinet.add(leftHinge);

    var leftDoor = new THREE.Mesh(new THREE.BoxGeometry(2.38, 5.26, 0.16), oakMat);
    leftDoor.position.set(-1.19, 0, 0);
    leftDoor.castShadow = true;
    leftDoor.receiveShadow = true;
    leftHinge.add(leftDoor);

    var chalkboard = createChalkboard();
    var chalkMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.94, 4.35),
      new THREE.MeshStandardMaterial({ map: chalkboard.tex, roughness: 0.88, metalness: 0.04 })
    );
    chalkMesh.position.set(-1.19, 0, 0.092);
    leftHinge.add(chalkMesh);

    // Brass hinges on left & right doors
    [-1.6, 1.6].forEach(function (hy) {
      var hL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.08), brassMat);
      hL.position.set(0, hy, 0.08);
      leftHinge.add(hL);
    });

    // Right Hinged Door (3D Team Dart Racks!)
    var rightHinge = new THREE.Group();
    rightHinge.position.set(2.76, 0, 0.24);
    rightHinge.rotation.y = -0.34;
    cabinet.add(rightHinge);

    var rightDoor = new THREE.Mesh(new THREE.BoxGeometry(2.38, 5.26, 0.16), oakMat);
    rightDoor.position.set(1.19, 0, 0);
    rightDoor.castShadow = true;
    rightDoor.receiveShadow = true;
    rightHinge.add(rightDoor);

    [-1.6, 1.6].forEach(function (hy) {
      var hR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.08), brassMat);
      hR.position.set(0, hy, 0.08);
      rightHinge.add(hR);
    });

    // Two carved dart racks on the right door (Top = active team's 3 darts, Bottom = next team's 3 darts)
    var rackBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 0.28), oakDarkMat);
    rackBarTop.position.set(1.19, 0.65, 0.18);
    rightHinge.add(rackBarTop);

    var rackBarBot = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 0.28), oakDarkMat);
    rackBarBot.position.set(1.19, -1.05, 0.18);
    rightHinge.add(rackBarBot);

    var rackDartsTop = [];
    var rackDartsBot = [];

    function rebuildRackDarts(activeTeamIdx, activeTier, nextTeamIdx, nextTier, dartsLeft) {
      rackDartsTop.forEach(function (d) { rightHinge.remove(d); });
      rackDartsBot.forEach(function (d) { rightHinge.remove(d); });
      rackDartsTop = [];
      rackDartsBot = [];
      for (var i = 0; i < 3; i++) {
        var dt = buildDartMesh(activeTeamIdx, activeTier);
        dt.scale.setScalar(0.82);
        dt.rotation.x = -Math.PI / 2; // pointing down into wooden rack!
        dt.position.set(0.68 + i * 0.51, 0.72, 0.24);
        dt.visible = i < Math.max(0, dartsLeft - 1); // 1 dart is held in foreground hand
        rightHinge.add(dt);
        rackDartsTop.push(dt);

        var db = buildDartMesh(nextTeamIdx, nextTier);
        db.scale.setScalar(0.82);
        db.rotation.x = -Math.PI / 2;
        db.position.set(0.68 + i * 0.51, -0.98, 0.24);
        rightHinge.add(db);
        rackDartsBot.push(db);
      }
    }

    // 3. The 3D Sisal Dartboard Cylinder (mounted at z = 0.08 in cabinet)
    var boardGroup = new THREE.Group();
    boardGroup.position.set(0, 0.08, 0.08);
    scene.add(boardGroup);

    var boardTex = createBoardTexture();
    var boardSideMat = new THREE.MeshStandardMaterial({ color: 0x1A181C, roughness: 0.75 });
    var boardFaceMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.72, metalness: 0.08 });
    var boardFaceGroup = new THREE.Group();
    boardFaceGroup.rotation.z = Math.PI / 2; // aligns 20 upright at 12 o'clock matching scoreAt(x,y)!
    boardGroup.add(boardFaceGroup);

    var boardCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(BOARD_R, BOARD_R, 0.26, 64),
      [boardSideMat, boardFaceMat, boardSideMat]
    );
    boardCyl.rotation.x = Math.PI / 2;
    boardCyl.position.z = -0.13;
    boardCyl.receiveShadow = true;
    boardCyl.castShadow = true;
    boardFaceGroup.add(boardCyl);

    // Metallic rim surround around board
    var boardRim = new THREE.Mesh(
      new THREE.TorusGeometry(BOARD_R + 0.03, 0.045, 14, 64),
      new THREE.MeshStandardMaterial({ color: 0x2B292E, metalness: 0.6, roughness: 0.35 })
    );
    boardRim.position.z = 0.01;
    boardGroup.add(boardRim);

    // Target-Wedge Mode Highlight Wedges (3 big luminous 120-degree sectors on the board!)
    var targetZonesGroup = new THREE.Group();
    targetZonesGroup.position.z = 0.025;
    targetZonesGroup.visible = false;
    boardGroup.add(targetZonesGroup);

    var ZONE_SPECS = [
      { start: Math.PI * 0.167, span: Math.PI * 0.666, color: 0xF59E0B, css: '#F59E0B', mid: Math.PI * 0.5 },   // Top-Center / Top-Left? Let's use clean 120 deg wedges:
    ];
    // Clean symmetrical 3-wedge layout: Top-Left (90°..210°), Top-Right (-30°..90°), Bottom (210°..330°) in standard math angles!
    var WEDGES = [
      { a0: Math.PI * (90 / 180),  a1: Math.PI * (210 / 180), color: 0xFF5FA2, css: '#FF5FA2' }, // Left-Upper
      { a0: Math.PI * (-30 / 180), a1: Math.PI * (90 / 180),  color: 0x4F9DFF, css: '#4F9DFF' }, // Right-Upper
      { a0: Math.PI * (210 / 180), a1: Math.PI * (330 / 180), color: 0x2FC58A, css: '#2FC58A' }  // Bottom
    ];
    var wedgeMeshes = [];
    WEDGES.forEach(function (w) {
      var shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.absarc(0, 0, SCORE_R, w.a0, w.a1, false);
      shape.closePath();
      var mat = new THREE.MeshBasicMaterial({ color: w.color, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
      var mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 28), mat);
      targetZonesGroup.add(mesh);
      wedgeMeshes.push(mesh);
    });

    // Hard level: a small round target under each word; from round 2 the words travel around the board
    var WORD_AT = [[-1.05, 0.72], [1.05, 0.72], [0, -1.16]];
    var hard = { on: false, r: 0.6, speed: 0 };
    var discMeshes = WORD_AT.map(function (p, i) {
      var g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: WEDGES[i].color, transparent: true, opacity: 0.42, side: THREE.DoubleSide })));
      var edge = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: 0xFFF8E8, side: THREE.DoubleSide }));
      edge.position.z = 0.004;
      g.add(edge);
      g.position.set(p[0], p[1], 0.008);
      g.visible = false;
      targetZonesGroup.add(g);
      return g;
    });
    function setChallenge(o) {
      hard.on = !!(o && o.on);
      hard.r = (o && o.r) || 0.6;
      hard.speed = hard.on ? (o.speed || 0) : 0;
      if (!hard.speed) targetZonesGroup.rotation.z = 0;
      wedgeMeshes.forEach(function (m) { m.visible = !hard.on; });
      discMeshes.forEach(function (m) { m.visible = hard.on; m.scale.setScalar(hard.r); });
    }

    // 4. Pro Contracting Focus Ring + Curved Trajectory Preview (Darts Club Pro Feel!)
    var reticle = new THREE.Group();
    reticle.position.set(0, 0, 0.045);
    reticle.visible = false;
    boardGroup.add(reticle);

    // Outer contracting Focus Ring (shrinks inward as player holds/aims -> turns golden-emerald at sweet spot!)
    var retFocus = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.24, 40),
      new THREE.MeshBasicMaterial({ color: 0xFFF3B0, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
    );
    // Inner sweet-spot reference ring
    var retSweet = new THREE.Mesh(
      new THREE.RingGeometry(0.145, 0.165, 32),
      new THREE.MeshBasicMaterial({ color: 0x22C55E, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    // Center precision dot
    var retInner = new THREE.Mesh(
      new THREE.CircleGeometry(0.042, 20),
      new THREE.MeshBasicMaterial({ color: 0xFF5FA2, transparent: true, opacity: 0.96, side: THREE.DoubleSide })
    );
    reticle.add(retFocus);
    reticle.add(retSweet);
    reticle.add(retInner);

    // Live 3D Curved Aim Arc Preview (bends left/right with hand tilt!)
    var arcGeo = new THREE.BufferGeometry();
    var arcPositions = new Float32Array(20 * 3);
    arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
    var arcMat = new THREE.LineBasicMaterial({ color: 0xFFE69A, transparent: true, opacity: 0.72 });
    var aimArcLine = new THREE.Line(arcGeo, arcMat);
    aimArcLine.visible = false;
    scene.add(aimArcLine);

    // 5. Foreground Ready Dart (100% unobstructed bottom-center hero!)
    var handDart = null;
    var handTeamIdx = 0;
    var handTier = 0;
    function setHandDart(teamIdx, tier, visible) {
      if (handDart) scene.remove(handDart);
      handTeamIdx = teamIdx;
      handTier = tier;
      handDart = buildDartMesh(teamIdx, tier);
      handDart.scale.setScalar(1.04);
      handDart.position.set(0, -0.58, 4.15);
      handDart.rotation.set(0.62, 0, 0);
      handDart.visible = visible !== false;
      scene.add(handDart);
      retInner.material.color.setHex(TEAM_HEX[teamIdx % 4]);
    }
    setHandDart(0, 0, true);

    // 6. Active Flying Dart + Stuck Darts + Bouncing Darts + Particles
    var stuckDarts = [];
    var bouncingDarts = [];
    var particles = [];
    var flying = null;

    var particleGeo = new THREE.OctahedronGeometry(0.065, 0);
    function spawnBurst(worldPos, colorHex, count) {
      var n = Math.min(count || 22, 36);
      for (var i = 0; i < n; i++) {
        var mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xFFF2A6 : colorHex });
        var m = new THREE.Mesh(particleGeo, mat);
        m.position.copy(worldPos);
        var ang = Math.random() * Math.PI * 2;
        var spd = 1.6 + Math.random() * 3.4;
        scene.add(m);
        particles.push({
          mesh: m,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 1.2,
          vz: 1.0 + Math.random() * 2.2,
          life: 0.65 + Math.random() * 0.35,
          maxLife: 0.95
        });
      }
    }

    function clearTurnDarts() {
      stuckDarts.forEach(function (s) { boardGroup.remove(s.mesh); });
      stuckDarts = [];
    }

    // Camera cinematic chase, slow-mo, hit-stop & hold state
    var camHold = { active: false, t: 0, dur: 0.62, pos: new THREE.Vector3(), look: new THREE.Vector3() };
    var shakeMag = 0;
    var hitStop = 0;

    function triggerImpactHold(bx, by, isHero) {
      if (!isHero) {
        shakeMag = 0.055;
        return;
      }
      shakeMag = 0.16;
      hitStop = 0.055; // crisp 55ms impact hit-stop!
      camHold.active = true;
      camHold.t = 0;
      camHold.dur = 0.72;
      var side = bx >= 0 ? -0.52 : 0.52;
      camHold.pos.set(bx * 0.62 + side, by * 0.56 + 0.16, 3.65);
      camHold.look.set(bx, by + 0.08, 0.14);
    }

    // Pro Flick Aiming State (Darts Club real pull power, hand tilt curve & contracting Focus Ring)
    var aimState = {
      enabled: false,
      dragging: false,
      startX: 0,
      startY: 0,
      aimX: 0,
      aimY: 0,
      curveX: 0,      // lateral hand tilt/curve (-1..+1)
      power: 0,       // normalized pull power (0..1)
      holdTime: 0,    // seconds held -> drives contracting Focus Ring!
      focusScale: 2.2,
      inSweetSpot: false,
      swayAmt: 0.18,
      samples: []     // recent pointer samples for authentic release flick velocity!
    };

    var onDartLanded = opts.onDartLanded || function () {};
    var onFirstTouch = opts.onFirstTouch || function () {};
    var onDartLaunched = opts.onDartLaunched || function () {};
    var onAimUpdate = opts.onAimUpdate || function () {};
    var onNeedAim = opts.onNeedAim || function () {};
    var onSlowMo = opts.onSlowMo || function () {};
    var onReleaseFeedback = opts.onReleaseFeedback || function () {};

    function updateAimArc(startV, endV, curveAmt) {
      var arr = aimArcLine.geometry.attributes.position.array;
      for (var i = 0; i < 20; i++) {
        var u = i / 19;
        var px = lerp(startV.x, endV.x, u) + Math.sin(u * Math.PI) * curveAmt * 0.72;
        var py = lerp(startV.y, endV.y, u) + Math.sin(u * Math.PI) * 0.65;
        var pz = lerp(startV.z, endV.z, u);
        arr[i * 3] = px;
        arr[i * 3 + 1] = py;
        arr[i * 3 + 2] = pz;
      }
      aimArcLine.geometry.attributes.position.needsUpdate = true;
    }

    function launchDartTo(tx, ty, launchOpts) {
      if (flying || !aimState.enabled) return;
      launchOpts = launchOpts || {};
      aimState.enabled = false;
      aimState.dragging = false;
      reticle.visible = false;
      aimArcLine.visible = false;
      onAimUpdate({ dragging: false, power: 0, sweet: false, curve: 0 });
      if (handDart) handDart.visible = false;

      var curveAmt = launchOpts.curve || 0;
      var predicted = scoreAt(tx, ty);
      var isHeroShot = launchOpts.forceHero ||
        predicted.ring === 'bullseye' ||
        predicted.ring === 'outer_bull' ||
        predicted.ring === 'triple' ||
        predicted.ring === 'double';

      var dart = buildDartMesh(handTeamIdx, handTier);
      dart.scale.setScalar(1.06);
      var startPos = new THREE.Vector3(clamp(tx * 0.22, -0.85, 0.85), -0.92, 4.35);
      var endPos = new THREE.Vector3(tx, ty + 0.08, 0.24);
      dart.position.copy(startPos);
      scene.add(dart);

      // Glowing ribbon trail
      var trailGeo = new THREE.BufferGeometry();
      var trailPositions = new Float32Array(16 * 3);
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      var trailMat = new THREE.LineBasicMaterial({
        color: isHeroShot ? 0xFFE27A : TEAM_HEX[handTeamIdx % 4],
        transparent: true,
        opacity: isHeroShot ? 0.95 : 0.75
      });
      var trailLine = new THREE.Line(trailGeo, trailMat);
      scene.add(trailLine);

      if (launchOpts.releaseText) {
        onReleaseFeedback(launchOpts.releaseText, launchOpts.releaseKind || '');
      }

      flying = {
        mesh: dart,
        trail: trailLine,
        hist: [],
        start: startPos,
        end: endPos,
        curve: curveAmt,
        tx: tx,
        ty: ty,
        u: 0,
        baseSpeed: isHeroShot ? 2.15 : 2.85,
        isHero: isHeroShot,
        slowMoTriggered: false,
        teamIdx: handTeamIdx,
        tier: handTier
      };
      onDartLaunched();
    }

    function finishFlight(f) {
      if (f.slowMoTriggered) onSlowMo(false);
      scene.remove(f.trail);
      f.trail.geometry.dispose();
      scene.remove(f.mesh);

      var res = scoreAt(f.tx, f.ty);
      var worldHit = new THREE.Vector3(f.tx, f.ty + 0.08, 0.18);

      // Determine target-wedge index (0, 1, 2) if in targets mode
      var hitWedge = -1;
      if (Math.hypot(f.tx, f.ty) <= BOARD_R) {
        var mathAng = Math.atan2(f.ty, f.tx);
        if (mathAng < -Math.PI / 6) mathAng += Math.PI * 2;
        for (var w = 0; w < WEDGES.length; w++) {
          if (mathAng >= WEDGES[w].a0 && mathAng < WEDGES[w].a1) {
            hitWedge = w;
            break;
          }
        }
      }
      if (hard.on) {
        hitWedge = -1;
        var turn = targetZonesGroup.rotation.z, near = hard.r;
        WORD_AT.forEach(function (p, i) {
          var wx = p[0] * Math.cos(turn) - p[1] * Math.sin(turn), wy = p[0] * Math.sin(turn) + p[1] * Math.cos(turn);
          var far = Math.hypot(f.tx - wx, f.ty - wy);
          if (far <= near) { near = far; hitWedge = i; }
        });
      }
      res.wedgeIdx = hitWedge;
      res.hitX = f.tx;
      res.hitY = f.ty;

      if (res.ring === 'rim') {
        var bd = buildDartMesh(f.teamIdx, f.tier);
        bd.scale.setScalar(0.95);
        bd.position.copy(worldHit);
        scene.add(bd);
        bouncingDarts.push({
          mesh: bd,
          vx: (f.tx >= 0 ? 1 : -1) * (1.2 + Math.random() * 0.8),
          vy: 1.6,
          vz: 2.2,
          rx: 5 + Math.random() * 4,
          ry: 4,
          life: 1.1
        });
        shakeMag = 0.08;
      } else {
        var sd = buildDartMesh(f.teamIdx, f.tier);
        sd.scale.setScalar(0.92);
        sd.position.set(f.tx, f.ty, 0.22);
        sd.rotation.set(0.06, -f.tx * 0.04 - f.curve * 0.08, 0);
        boardGroup.add(sd);
        stuckDarts.push({ mesh: sd, quiver: 1.0, baseRx: 0.06, baseRy: -f.tx * 0.04 - f.curve * 0.08 });

        var bigShot = f.isHero || res.ring === 'bullseye' || res.ring === 'triple' || res.ring === 'double' || res.ring === 'outer_bull';
        spawnBurst(worldHit, TEAM_HEX[f.teamIdx % 4], bigShot ? 36 : 12);
        triggerImpactHold(f.tx, f.ty, bigShot);
      }

      onDartLanded(res);
    }

    /* ---------- Authentic Darts Club Pro Flick Controls (Pull Power + Hand Tilt Curve + Focus Ring) ---------- */
    function onPointerDown(ev) {
      if (!aimState.enabled || flying) return;
      ev.preventDefault();
      onFirstTouch();

      aimState.dragging = true;
      aimState.startX = ev.clientX;
      aimState.startY = ev.clientY;
      aimState.holdTime = 0;
      aimState.focusScale = 2.2;
      aimState.inSweetSpot = false;
      aimState.samples = [{ x: ev.clientX, y: ev.clientY, t: performance.now() }];
      reticle.visible = true;
      aimArcLine.visible = true;
      updateProAim(ev.clientX, ev.clientY);
    }

    function updateProAim(cx, cy) {
      var rect = canvas.getBoundingClientRect();
      var dx = cx - aimState.startX;
      var dy = aimState.startY - cy; // upward drag = positive power!
      var power = clamp(dy / Math.max(170, rect.height * 0.34), 0, 1.15);
      aimState.power = clamp(power, 0, 1);

      // Horizontal hand drift creates authentic curve & lateral targeting
      var tiltNorm = clamp(dx / Math.max(140, rect.width * 0.26), -1.15, 1.15);
      aimState.curveX = tiltNorm;

      // Combine pull power (vertical reach) + pointer anchor smoothly so both deliberate aim & natural flick work!
      var powerY = (power - 0.56) * 3.1; // sweet spot ~0.56 -> dead-center Bullseye; stronger ~0.88 -> Triple 20!
      var ptrX = ((cx - rect.left) / rect.width - 0.5) * 2.0 * 2.25;
      var ptrY = (0.48 - (cy - rect.top) / rect.height) * 2.0 * 2.15;
      aimState.aimX = clamp(lerp(tiltNorm * 1.95, ptrX, 0.45), -2.35, 2.35);
      aimState.aimY = clamp(lerp(powerY, ptrY, 0.42), -2.35, 2.35);
      // Once the finger is on the board the ring sits under the finger, so a child hits what they point at
      var spot = fingerOnBoard(cx, cy);
      aimState.onBoard = spot ? clamp((2.75 - Math.hypot(spot.x, spot.y)) / 0.5, 0, 1) : 0;
      if (aimState.onBoard) {
        aimState.aimX = lerp(aimState.aimX, spot.x, aimState.onBoard * 0.92);
        aimState.aimY = lerp(aimState.aimY, spot.y, aimState.onBoard * 0.92);
      }

      var nowT = performance.now();
      aimState.samples.push({ x: cx, y: cy, t: nowT });
      while (aimState.samples.length > 7) aimState.samples.shift();

      onAimUpdate({
        dragging: true,
        power: aimState.power,
        sweet: aimState.inSweetSpot,
        curve: aimState.curveX
      });
    }

    function onPointerMove(ev) {
      if (!aimState.enabled || !aimState.dragging) return;
      ev.preventDefault();
      updateProAim(ev.clientX, ev.clientY);
    }

    // where on the board is this finger? (board units, null when the ray misses)
    var tapRay = new THREE.Raycaster(), tapPlane = new THREE.Plane(), tapHit = new THREE.Vector3();
    function fingerOnBoard(cx, cy) {
      var rect = canvas.getBoundingClientRect();
      tapRay.setFromCamera(new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, 1 - ((cy - rect.top) / rect.height) * 2), camera);
      boardGroup.updateMatrixWorld();
      var o = boardGroup.localToWorld(new THREE.Vector3(0, 0, 0.14)), n = new THREE.Vector3(0, 0, 1).transformDirection(boardGroup.matrixWorld);
      tapPlane.setFromNormalAndCoplanarPoint(n, o);
      return tapRay.ray.intersectPlane(tapPlane, tapHit) ? boardGroup.worldToLocal(tapHit) : null;
    }
    function putDartBack() {
      aimState.dragging = false;
      reticle.visible = false;
      aimArcLine.visible = false;
      onAimUpdate({ dragging: false, power: 0, sweet: false, curve: 0 });
    }

    function onPointerUp(ev) {
      if (!aimState.enabled || !aimState.dragging) return;
      ev.preventDefault();
      if (ev.type === 'pointercancel') { putDartBack(); return; }
      // A simple tap: on the board the dart flies to that spot; anywhere else nothing is wasted
      if (Math.hypot(ev.clientX - aimState.startX, ev.clientY - aimState.startY) < 16 && (!hard.on || aimState.holdTime < 0.35)) {
        if (hard.on) { putDartBack(); onNeedAim(); return; } // hard: a quick tap is not a throw, and no dart is lost
        var spot = fingerOnBoard(ev.clientX, ev.clientY);
        if (spot && Math.hypot(spot.x, spot.y) < 2.3) launchDartTo(spot.x + (Math.random() - 0.5) * 0.16, spot.y + (Math.random() - 0.5) * 0.16, { curve: 0 });
        else putDartBack();
        return;
      }
      updateProAim(ev.clientX, ev.clientY);

      // Compute authentic release flick velocity (px/sec) from last ~85ms of gesture
      var nowT = performance.now();
      var ref = aimState.samples[0] || { x: ev.clientX, y: ev.clientY, t: nowT - 16 };
      for (var i = aimState.samples.length - 1; i >= 0; i--) {
        if (nowT - aimState.samples[i].t >= 55) { ref = aimState.samples[i]; break; }
      }
      var dtSec = Math.max(0.025, (nowT - ref.t) / 1000);
      var vx = (ev.clientX - ref.x) / dtSec;
      var vy = (ref.y - ev.clientY) / dtSec; // upward flick velocity

      // Release curve & power physics!
      var flickBoostY = clamp((vy - 380) / 1900, -0.18, 0.42);
      var flickCurveX = clamp(vx / 1450, -0.55, 0.55);
      flickBoostY *= 1 - 0.6 * (aimState.onBoard || 0);
      var totalCurve = clamp(aimState.curveX * 0.55 + flickCurveX * 0.65, -1, 1);

      // Focus Ring precision: sweet-spot release gives laser precision; early/late hold adds real spread!
      var spread = aimState.inSweetSpot ? 0.025 : (aimState.focusScale > 1.35 ? 0.14 : 0.085);
      var finalX = clamp(reticle.position.x + flickCurveX * 0.45 + (Math.random() - 0.5) * spread, -2.35, 2.35);
      var finalY = clamp(reticle.position.y + flickBoostY + (Math.random() - 0.5) * spread, -2.35, 2.35);

      var relText = '';
      var relKind = '';
      if (aimState.inSweetSpot) {
        relText = 'PERFECT RELEASE!';
      } else if (Math.abs(totalCurve) > 0.42) {
        relText = totalCurve > 0 ? 'RIGHT CURVE!' : 'LEFT CURVE!';
        relKind = 'is-curve';
      } else if (vy > 750) {
        relText = 'POWER FLICK!';
      }

      launchDartTo(finalX, finalY, { curve: totalCurve, releaseText: relText, releaseKind: relKind });
    }

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    root.addEventListener('pointermove', onPointerMove, { passive: false });
    root.addEventListener('pointerup', onPointerUp, { passive: false });
    root.addEventListener('pointercancel', onPointerUp, { passive: false });

    /* ---------- Project 3D Target Wedge Anchors to 2D Screen for HTML Badges ---------- */
    var targetAnchors = [
      new THREE.Vector3(-1.05, 0.72, 0.14), // Left-Upper wedge
      new THREE.Vector3( 1.05, 0.72, 0.14), // Right-Upper wedge
      new THREE.Vector3( 0.00, -1.16, 0.14) // Bottom wedge
    ];
    function getTargetScreenPositions() {
      var rect = canvas.getBoundingClientRect();
      return targetAnchors.map(function (v) {
        var p = v.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), targetZonesGroup.rotation.z);
        boardGroup.localToWorld(p);
        p.project(camera);
        return {
          x: (p.x * 0.5 + 0.5) * rect.width,
          y: (-p.y * 0.5 + 0.5) * rect.height
        };
      });
    }

    /* ---------- Responsive Resize (Smartboard 1920x1080, Laptop 1366x768, Phone 390x844) ---------- */
    function resize() {
      var w = root.innerWidth || 1280;
      var h = root.innerHeight || 720;
      renderer.setSize(w, h, false);
      var aspect = w / Math.max(1, h);
      camera.aspect = aspect;

      if (aspect < 0.75) {
        // Portrait phone (390x844): frame entire round dartboard cleanly with zero edge clipping!
        camera.fov = 45;
        baseCamPos.set(0, 0.04, 10.65);
        baseCamLook.set(0, 0.02, 0);
        wallMesh.scale.set(1.8, 1.8, 1);
      } else if (aspect < 1.35) {
        // Tablet / 4:3 projector
        camera.fov = 44;
        baseCamPos.set(0, -0.05, 9.6);
        baseCamLook.set(0, -0.04, 0);
        wallMesh.scale.set(1.15, 1.15, 1);
      } else {
        // Widescreen laptop & 1920x1080 Smartboard: full open wooden cabinet + doors + brick/mars/theatre edges!
        camera.fov = 39;
        baseCamPos.set(0, -0.04, 9.2);
        baseCamLook.set(0, -0.03, 0);
        wallMesh.scale.set(1.08, 1.08, 1);
      }
      camera.updateProjectionMatrix();
      if (!camHold.active && !flying) {
        camera.position.copy(baseCamPos);
        camera.lookAt(baseCamLook);
      }
    }
    root.addEventListener('resize', resize);
    resize();

    /* ---------- Animation Loop ---------- */
    var lastTime = performance.now();
    var elapsed = 0;
    function tick(now) {
      requestAnimationFrame(tick);
      var rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Crisp 55ms impact hit-stop freeze frame on Bullseye / Triple!
      if (hitStop > 0) {
        hitStop -= rawDt;
        renderer.render(scene, camera);
        return;
      }

      var dt = rawDt;
      elapsed += dt;

      // the words travel only while a child is aiming; they stand still as soon as the dart flies
      if (hard.speed && aimState.enabled && !flying && targetZonesGroup.visible) targetZonesGroup.rotation.z += hard.speed * dt;

      // Subtle living overhead spotlight breath
      spot.intensity = 2.25 + Math.sin(elapsed * 1.6) * 0.12;

      // Foreground hand dart idle hover & pull-back / hand-tilt response
      if (handDart && handDart.visible) {
        if (aimState.dragging) {
          handDart.position.x = lerp(handDart.position.x, aimState.aimX * 0.36, dt * 14);
          handDart.position.y = lerp(handDart.position.y, -0.78 - aimState.power * 0.22, dt * 14);
          handDart.position.z = lerp(handDart.position.z, 4.30 + aimState.power * 0.30, dt * 12);
          handDart.rotation.x = lerp(handDart.rotation.x, 0.54 + aimState.power * 0.16, dt * 12);
          handDart.rotation.y = lerp(handDart.rotation.y, -aimState.curveX * 0.28, dt * 12);
          handDart.rotation.z = lerp(handDart.rotation.z, -aimState.curveX * 0.22, dt * 12);
        } else {
          handDart.position.x = lerp(handDart.position.x, Math.sin(elapsed * 1.4) * 0.06, dt * 6);
          handDart.position.y = lerp(handDart.position.y, -0.58 + Math.cos(elapsed * 2.1) * 0.03, dt * 6);
          handDart.position.z = lerp(handDart.position.z, 4.15, dt * 6);
          handDart.rotation.x = lerp(handDart.rotation.x, 0.62, dt * 6);
          handDart.rotation.y = lerp(handDart.rotation.y, 0, dt * 6);
          handDart.rotation.z = lerp(handDart.rotation.z, 0, dt * 6);
        }
      }

      // Contracting Focus Ring + Organic Breath Sway + Curved Aim Arc
      if (aimState.enabled && !flying && aimState.dragging) {
        aimState.holdTime += dt;
        // Shrinks from 2.25 -> 0.78 (sweet spot!) over 0.9s, holds sweet, then breathes wider slightly if held >1.6s
        var focusTarget = aimState.holdTime < 0.92
          ? lerp(2.25, 0.78, aimState.holdTime / 0.92)
          : (0.78 + Math.sin((aimState.holdTime - 0.92) * 3.0) * 0.22 + Math.max(0, aimState.holdTime - 1.55) * 0.26);
        aimState.focusScale = clamp(focusTarget, 0.72, 2.3);
        aimState.inSweetSpot = aimState.focusScale <= 0.96;

        // Fatigue tremor increases slightly if held too long; steady inside sweet spot!
        var fatigue = 1 + Math.max(0, aimState.holdTime - 1.5) * 0.45;
        var sway = aimState.swayAmt * (aimState.inSweetSpot ? 0.58 : 1.0) * fatigue * (hard.on ? 1.5 : 1);
        var sx = Math.sin(elapsed * 2.8) * sway;
        var sy = Math.cos(elapsed * 2.2) * sway;
        reticle.position.set(clamp(aimState.aimX + sx, -2.35, 2.35), clamp(aimState.aimY + sy, -2.35, 2.35), 0.045);

        retFocus.scale.setScalar(aimState.focusScale);
        retFocus.material.color.setHex(aimState.inSweetSpot ? 0x22C55E : 0xFFF3B0);
        retSweet.material.opacity = aimState.inSweetSpot ? 0.92 : 0.45;

        // Update 3D curved arc preview from foreground dart tip -> board target
        if (handDart) {
          var tipWorld = new THREE.Vector3(handDart.position.x, handDart.position.y + 0.14, handDart.position.z - 0.35);
          var endWorld = new THREE.Vector3(reticle.position.x, reticle.position.y + 0.08, 0.14);
          updateAimArc(tipWorld, endWorld, aimState.curveX);
          arcMat.color.setHex(aimState.inSweetSpot ? 0x4ADE80 : 0xFFE69A);
        }
      } else if (!aimState.dragging) {
        reticle.visible = false;
        aimArcLine.visible = false;
      }

      // Flying 3D dart curved parabolic arc + Cinematic Chase Camera + Slow-Motion!
      var desiredPos = baseCamPos.clone();
      var desiredLook = baseCamLook.clone();

      if (flying) {
        // Trigger dramatic 0.28x Slow-Motion right before Hero Impact (u in 0.48 .. 0.98)
        var inSlowMo = flying.isHero && flying.u >= 0.46 && flying.u < 0.99;
        if (inSlowMo && !flying.slowMoTriggered) {
          flying.slowMoTriggered = true;
          onSlowMo(true);
        }
        var timeMult = inSlowMo ? 0.30 : 1.0;
        flying.u = clamp(flying.u + dt * flying.baseSpeed * timeMult, 0, 1);

        var u = flying.u;
        var pos = new THREE.Vector3().lerpVectors(flying.start, flying.end, u);
        pos.y += Math.sin(u * Math.PI) * 0.78;
        pos.x += Math.sin(u * Math.PI) * flying.curve * 0.72; // authentic mid-air lateral curve!
        flying.mesh.position.copy(pos);

        // Aerodynamic tangent pitch + yaw + spin
        flying.mesh.rotation.x = Math.cos(u * Math.PI) * 0.46;
        flying.mesh.rotation.y = -(flying.end.x - flying.start.x) * 0.06 - Math.cos(u * Math.PI) * flying.curve * 0.22;
        flying.mesh.rotation.z = u * Math.PI * (flying.isHero ? 5.0 : 3.2);

        flying.hist.unshift(pos.clone());
        if (flying.hist.length > 16) flying.hist.pop();
        var arr = flying.trail.geometry.attributes.position.array;
        for (var ti = 0; ti < 16; ti++) {
          var hp = flying.hist[Math.min(ti, flying.hist.length - 1)] || pos;
          arr[ti * 3] = hp.x;
          arr[ti * 3 + 1] = hp.y;
          arr[ti * 3 + 2] = hp.z;
        }
        flying.trail.geometry.attributes.position.needsUpdate = true;

        // Cinematic Chase Camera follows the spinning dart!
        if (flying.isHero) {
          var sideOff = flying.tx >= 0 ? -0.58 : 0.58;
          desiredPos.set(
            lerp(baseCamPos.x, pos.x * 0.72 + sideOff, Math.min(1, u * 1.4)),
            lerp(baseCamPos.y, pos.y * 0.62 + 0.22, Math.min(1, u * 1.4)),
            lerp(baseCamPos.z, Math.max(3.55, pos.z + 2.75), Math.min(1, u * 1.35))
          );
          desiredLook.set(
            lerp(baseCamLook.x, flying.end.x, Math.min(1, u * 1.5)),
            lerp(baseCamLook.y, flying.end.y, Math.min(1, u * 1.5)),
            lerp(0, 0.14, u)
          );
        } else {
          // Crisp dynamic lean-in on normal throws
          desiredPos.z = baseCamPos.z - Math.sin(u * Math.PI) * 0.65;
          desiredLook.set(flying.end.x * 0.22, flying.end.y * 0.22, 0);
        }

        if (u >= 1) {
          var done = flying;
          flying = null;
          finishFlight(done);
        }
      } else if (camHold.active) {
        // Hold hero close-up on the quivering Bullseye / Triple dart, then glide back cleanly
        camHold.t += dt;
        var ht = camHold.t / camHold.dur;
        if (ht >= 1) {
          camHold.active = false;
        } else {
          var w = ht < 0.6 ? 1.0 : (1.0 - (ht - 0.6) / 0.4);
          desiredPos.lerp(camHold.pos, w);
          desiredLook.lerp(camHold.look, w);
        }
      }

      // Embedded darts physical impact quiver!
      stuckDarts.forEach(function (sd) {
        if (sd.quiver > 0.005) {
          sd.quiver *= Math.exp(-9.0 * dt);
          var wob = Math.sin(elapsed * 58) * 0.16 * sd.quiver;
          sd.mesh.rotation.x = sd.baseRx + wob;
          sd.mesh.rotation.y = sd.baseRy + wob * 0.65;
        }
      });

      // Bouncing rim-miss darts
      for (var bi = bouncingDarts.length - 1; bi >= 0; bi--) {
        var b = bouncingDarts[bi];
        b.life -= dt;
        b.vy -= 9.5 * dt;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.x += b.rx * dt;
        b.mesh.rotation.y += b.ry * dt;
        if (b.life <= 0) {
          scene.remove(b.mesh);
          bouncingDarts.splice(bi, 1);
        }
      }

      // Capped impact particles
      for (var pi = particles.length - 1; pi >= 0; pi--) {
        var p = particles[pi];
        p.life -= dt;
        p.vy -= 7.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += 6 * dt;
        p.mesh.rotation.y += 5 * dt;
        var sc = clamp(p.life / p.maxLife, 0, 1);
        p.mesh.scale.setScalar(sc);
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(pi, 1);
        }
      }

      // Target wedges gentle pulse
      if (targetZonesGroup.visible) {
        wedgeMeshes.forEach(function (wm, idx) {
          wm.material.opacity = 0.22 + Math.sin(elapsed * 3.2 + idx * 1.4) * 0.06;
        });
      }

      if (shakeMag > 0.002) {
        shakeMag *= Math.exp(-13 * dt);
        desiredPos.x += (Math.random() - 0.5) * shakeMag;
        desiredPos.y += (Math.random() - 0.5) * shakeMag;
      }
      var camFollowSpeed = flying && flying.isHero ? 14 : 9;
      camera.position.lerp(desiredPos, Math.min(1, dt * camFollowSpeed));
      camera.lookAt(desiredLook);

      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);

    return {
      setArena: function (arenaId) {
        wallMat.map = arenaTextures[arenaId] || arenaTextures.clubhouse;
        wallMat.needsUpdate = true;
      },
      setReadyToThrow: function (enabled, teamIdx, tier, nextTeamIdx, nextTier, dartsLeft) {
        aimState.enabled = !!enabled;
        aimState.dragging = false;
        aimState.swayAmt = tier >= 2 ? 0.08 : (tier === 1 ? 0.12 : 0.16);
        setHandDart(teamIdx, tier, !!enabled && dartsLeft > 0);
        rebuildRackDarts(teamIdx, tier, nextTeamIdx, nextTier, dartsLeft);
        reticle.visible = false;
        aimArcLine.visible = false;
        onAimUpdate({ dragging: false, power: 0, sweet: false, curve: 0 });
      },
      setChallenge: setChallenge,
      setTargetWedgesVisible: function (show) {
        targetZonesGroup.visible = !!show;
      },
      updateChalkboard: function (teams, activeIdx, turnShots, round, maxRounds) {
        chalkboard.render(teams, activeIdx, turnShots, round, maxRounds);
      },
      clearTurnDarts: clearTurnDarts,
      getTargetScreenPositions: getTargetScreenPositions,
      // Automated playtest / visual verification helpers
      demoAim: function (x, y, power, curve, holdSec) {
        onFirstTouch();
        aimState.enabled = true;
        aimState.dragging = true;
        aimState.aimX = x;
        aimState.aimY = y;
        aimState.power = power != null ? power : 0.68;
        aimState.curveX = curve != null ? curve : 0.35;
        aimState.holdTime = holdSec != null ? holdSec : 0.92;
        reticle.visible = true;
        aimArcLine.visible = true;
        onAimUpdate({ dragging: true, power: aimState.power, sweet: true, curve: aimState.curveX });
      },
      throwAt: function (x, y, launchOpts) {
        onFirstTouch();
        aimState.enabled = true;
        launchDartTo(x, y, launchOpts || { curve: 0.25, releaseText: 'PERFECT RELEASE!' });
      },
      resize: resize
    };
  }

  root.DartsScene3D = { create: createScene, scoreAt: scoreAt };
})(window);
