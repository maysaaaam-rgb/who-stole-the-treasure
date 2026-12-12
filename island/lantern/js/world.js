/* ═══════════════════════════════════════════════════════════════
   Lantern Island — Painterly Low-Poly Round Golden-Hour Island & Lantern Tree
   island/lantern/js/world.js
   Follows island/lantern/IDENTITY.md & island/lantern/LAYOUT.svg strictly:
   - Small round 60 m island in teal sea (#1F8A8A -> #0F5257)
   - Fixed golden hour: low western sun, sky #FCD6A8 -> #F7C59F -> #BFE3DD
   - Warm sunset gold (#F4B860) vs cool violet-blue shadows (#5B5F97)
   - Hero landmark: Giant Lantern Tree on central grassy hill (replaces lighthouse)
   - Balanced density: clear sandstone loop path, south pier + boat, Camp Plaza
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function colorize(THREE, rawGeo, hexOrFn) {
    var g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    Object.keys(g.attributes).forEach(function (k) {
      if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    });
    var pos = g.attributes.position;
    var arr = new Float32Array(pos.count * 3);
    var c = new THREE.Color();
    var isFn = typeof hexOrFn === 'function';
    if (!isFn) c.set(hexOrFn);
    for (var i = 0; i < pos.count; i++) {
      if (isFn) hexOrFn(pos.getX(i), pos.getY(i), pos.getZ(i), c, i);
      arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return g;
  }

  function mergeGeos(THREE, list) {
    if (!list.length) return new THREE.BufferGeometry();
    if (list.length === 1) return list[0];
    if (THREE.BufferGeometryUtils && THREE.BufferGeometryUtils.mergeGeometries) {
      var m = THREE.BufferGeometryUtils.mergeGeometries(list, false);
      if (m) return m;
    }
    return list[0];
  }

  function makeGlowTex(THREE, stops) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createWorld(scene, a, b, opts) {
    var BeachMath = (a && typeof a.heightAt === 'function') ? a : b;
    var renderer = (a && typeof a.heightAt === 'function') ? b : a;
    var worldOpts = opts || {};
    var isCompassTower = worldOpts.landmark === 'compass-tower';
    var THREE = root.THREE;
    var rand = mulberry32(20261128);
    var worldGroup = new THREE.Group();
    worldGroup.name = 'LanternIslandGoldenHour';
    scene.add(worldGroup);

    // 1. Fixed Golden-Hour Sky Dome (Rich Sunset Peach -> Warm Apricot -> Dreamy Sky-Teal)
    var skyGeo = new THREE.SphereGeometry(185, 28, 18);
    var sPos = skyGeo.attributes.position;
    var sCol = new Float32Array(sPos.count * 3);
    var cHorizon = new THREE.Color(0xFFBC80);
    var cMid = new THREE.Color(0xF8CB96);
    var cUpper = new THREE.Color(0x88C8CC);
    var cTop = new THREE.Color(0x5B93B8);
    var cSunWarm = new THREE.Color(0xFFE094);
    var sunDir = new THREE.Vector3(-0.92, 0.19, -0.22).normalize(); // Low western golden sun
    var tmp = new THREE.Color();
    var v = new THREE.Vector3();
    for (var si = 0; si < sPos.count; si++) {
      v.fromBufferAttribute(sPos, si).normalize();
      var elev = Math.max(0, v.y);
      if (elev < 0.22) {
        tmp.copy(cHorizon).lerp(cMid, elev / 0.22);
      } else if (elev < 0.56) {
        tmp.copy(cMid).lerp(cUpper, (elev - 0.22) / 0.34);
      } else {
        tmp.copy(cUpper).lerp(cTop, Math.pow((elev - 0.56) / 0.44, 0.9));
      }
      var sunDot = Math.max(0, v.dot(sunDir));
      tmp.lerp(cSunWarm, Math.pow(sunDot, 4) * 0.58);
      sCol[si * 3] = tmp.r; sCol[si * 3 + 1] = tmp.g; sCol[si * 3 + 2] = tmp.b;
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    var skyMesh = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    worldGroup.add(skyMesh);

    // Soft painterly golden-hour sky clouds (1 draw call, gentle drift)
    var cloudParts = [];
    var cloudDefs = [
      { x: -38, y: 26, z: -58, sx: 11, sy: 2.6, sz: 5.5 },
      { x:  18, y: 28, z: -66, sx: 14, sy: 3.0, sz: 6.0 },
      { x:  58, y: 24, z: -40, sx: 10, sy: 2.4, sz: 5.0 },
      { x: -64, y: 22, z: -10, sx: 12, sy: 2.8, sz: 5.5 },
      { x: -16, y: 31, z: -76, sx: 13, sy: 2.6, sz: 5.2 },
      { x:  44, y: 27, z:  44, sx: 11, sy: 2.5, sz: 5.0 }
    ];
    for (var cli = 0; cli < cloudDefs.length; cli++) {
      var cd = cloudDefs[cli];
      for (var puff = 0; puff < 3; puff++) {
        var pg = new THREE.IcosahedronGeometry(1.0, 1);
        var ox = (puff - 1) * cd.sx * 0.48;
        var oy = puff === 1 ? cd.sy * 0.32 : 0;
        var sc = puff === 1 ? 1.1 : 0.78;
        pg.scale(cd.sx * 0.46 * sc, cd.sy * sc, cd.sz * 0.55 * sc);
        pg.translate(cd.x + ox, cd.y + oy, cd.z);
        cloudParts.push(colorize(THREE, pg, function (x, y, z, outC) {
          var topMix = smoothstep(cd.y - cd.sy, cd.y + cd.sy * 1.1, y);
          outC.setHex(0xF6C49C).lerp(new THREE.Color(0xFFF3DE), topMix);
        }));
      }
    }
    var cloudsMesh = new THREE.Mesh(mergeGeos(THREE, cloudParts), new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.76, fog: false
    }));
    worldGroup.add(cloudsMesh);

    // Soft glowing western sun disc
    var sunGlowTex = makeGlowTex(THREE, [
      [0.0, 'rgba(255, 250, 224, 1.0)'],
      [0.25, 'rgba(255, 214, 128, 0.75)'],
      [0.65, 'rgba(244, 184, 96, 0.22)'],
      [1.0, 'rgba(244, 184, 96, 0.0)']
    ]);
    var sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xFFF2CC, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    sunSprite.position.copy(sunDir).multiplyScalar(150);
    sunSprite.scale.set(44, 44, 1);
    worldGroup.add(sunSprite);

    // Low-density warm golden-hour fog (keeps sea & horizon crisp, never muddy whiteout)
    scene.fog = new THREE.FogExp2(0xF2CFA8, 0.0030);

    // 2. Fixed Golden-Hour Lighting (Warm Sunset Gold #FFB85C vs Cool Violet-Blue Shadows #565B96)
    var hemiLight = new THREE.HemisphereLight(0xFFDAB0, 0x565B96, 0.72);
    scene.add(hemiLight);

    var sunLight = new THREE.DirectionalLight(0xFFB85C, 2.55);
    sunLight.position.set(-46, 23, -8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -28;
    sunLight.shadow.camera.right = 28;
    sunLight.shadow.camera.top = 28;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.camera.near = 6;
    sunLight.shadow.camera.far = 110;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    // Warm rim light from the east-south so characters and foliage pop warmly
    var rimLight = new THREE.DirectionalLight(0xFFE5B4, 0.65);
    rimLight.position.set(28, 16, 24);
    scene.add(rimLight);

    // 3. Painterly Low-Poly Round 60 m Island Terrain (Vertex-Colour Gradients)
    var terrainGeo = new THREE.PlaneGeometry(76, 76, 72, 72);
    terrainGeo.rotateX(-Math.PI * 0.5);
    var tPos = terrainGeo.attributes.position;
    var tCol = new Float32Array(tPos.count * 3);
    var cWetSand = new THREE.Color(0xE6D2AE);
    var cSand = new THREE.Color(0xF5E6C8);
    var cPath = new THREE.Color(0xE2C99A);
    var cPathEdge = new THREE.Color(0xD8B87E);
    var cGrassLight = new THREE.Color(0x7FA36B);
    var cGrassDark = new THREE.Color(0x4E7A4A);
    var cSeabed = new THREE.Color(0x166A6B);

    for (var ti = 0; ti < tPos.count; ti++) {
      var tx = tPos.getX(ti);
      var tz = tPos.getZ(ti);
      var ty = BeachMath.heightAt(tx, tz);
      tPos.setY(ti, ty);

      var r = Math.hypot(tx, tz);
      var pDist = BeachMath.pathDistance(tx, tz);

      if (r > 30.2) {
        tmp.copy(cWetSand).lerp(cSeabed, smoothstep(30.2, 35.5, r));
      } else if (r < 15.8) {
        // Central grassy hill: lighter sage on top, richer olive toward base
        var hillGrad = smoothstep(0, 15.8, r);
        tmp.copy(cGrassLight).lerp(cGrassDark, hillGrad * 0.72);
        if (r > 13.5) {
          tmp.lerp(cSand, smoothstep(13.5, 15.8, r));
        }
      } else {
        // Sandy outer ring: lighter cream near shore
        var shoreMix = smoothstep(26.5, 30.0, r);
        tmp.copy(cSand).lerp(cWetSand, shoreMix * 0.45);
      }

      // Sandstone loop path + pier spur + hill climb path
      if (pDist < 2.2) {
        var pBlend = 1.0 - smoothstep(1.1, 2.2, pDist);
        var edge = smoothstep(0.9, 1.8, pDist);
        var pathC = cPath.clone().lerp(cPathEdge, edge * 0.4);
        tmp.lerp(pathC, pBlend);
      }

      tCol[ti * 3] = tmp.r; tCol[ti * 3 + 1] = tmp.g; tCol[ti * 3 + 2] = tmp.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
    terrainGeo.computeVertexNormals();

    // Subtle painterly sand-ripple & grass grain texture (sRGB, tiled softly over vertex colors)
    var grainC = document.createElement('canvas');
    grainC.width = 256; grainC.height = 256;
    var gCtx = grainC.getContext('2d');
    gCtx.fillStyle = '#FFFFFF';
    gCtx.fillRect(0, 0, 256, 256);
    // Soft wind-blown sand ripple waves
    for (var ry0 = 0; ry0 < 256; ry0 += 16) {
      var rg0 = gCtx.createLinearGradient(0, ry0, 0, ry0 + 16);
      rg0.addColorStop(0.0, 'rgba(218, 198, 172, 0.14)');
      rg0.addColorStop(0.5, 'rgba(255, 252, 244, 0.10)');
      rg0.addColorStop(1.0, 'rgba(218, 198, 172, 0.14)');
      gCtx.fillStyle = rg0;
      gCtx.beginPath();
      gCtx.moveTo(0, ry0);
      for (var rx0 = 0; rx0 <= 256; rx0 += 32) {
        gCtx.lineTo(rx0, ry0 + Math.sin((rx0 / 256) * Math.PI * 2 + ry0 * 0.1) * 4.5);
      }
      gCtx.lineTo(256, ry0 + 16);
      gCtx.lineTo(0, ry0 + 16);
      gCtx.closePath();
      gCtx.fill();
    }
    // Fine warm sand speckle
    for (var sp0 = 0; sp0 < 520; sp0++) {
      var sx0 = (sp0 * 73) % 256;
      var sy0 = (sp0 * 139) % 256;
      gCtx.fillStyle = sp0 % 2 ? 'rgba(205, 178, 145, 0.12)' : 'rgba(255, 250, 236, 0.12)';
      gCtx.fillRect(sx0, sy0, 2, 2);
    }
    var terrainTex = new THREE.CanvasTexture(grainC);
    if (THREE.SRGBColorSpace) terrainTex.colorSpace = THREE.SRGBColorSpace;
    terrainTex.wrapS = THREE.RepeatWrapping;
    terrainTex.wrapT = THREE.RepeatWrapping;
    terrainTex.repeat.set(14, 14);

    var terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({
      vertexColors: true, map: terrainTex, roughness: 0.90, metalness: 0.02, flatShading: true
    }));
    terrainMesh.receiveShadow = true;
    worldGroup.add(terrainMesh);

    // 4. Sunlit Turquoise-Teal Sea (#24A8AA shallow -> #0E5664 deep) + Soft Shoreline Foam Ring
    var seaGeo = new THREE.PlaneGeometry(360, 360, 44, 44);
    seaGeo.rotateX(-Math.PI * 0.5);
    var wPos = seaGeo.attributes.position;
    var wCol = new Float32Array(wPos.count * 3);
    var cSeaShallow = new THREE.Color(0x28B4B4);
    var cSeaDeep = new THREE.Color(0x0E5262);
    for (var wi = 0; wi < wPos.count; wi++) {
      var wx = wPos.getX(wi), wz = wPos.getZ(wi);
      var wr = Math.hypot(wx, wz);
      tmp.copy(cSeaShallow).lerp(cSeaDeep, smoothstep(30, 115, wr));
      wCol[wi * 3] = tmp.r; wCol[wi * 3 + 1] = tmp.g; wCol[wi * 3 + 2] = tmp.b;
    }
    seaGeo.setAttribute('color', new THREE.BufferAttribute(wCol, 3));
    var seaMesh = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.26, metalness: 0.14, transparent: true, opacity: 0.94, flatShading: true
    }));
    seaMesh.position.y = -0.05;
    worldGroup.add(seaMesh);

    // Soft circular foam ring hugging the 30 m shoreline + golden western sun reflection on water
    var foamGeo = new THREE.RingGeometry(29.2, 31.0, 56);
    foamGeo.rotateX(-Math.PI * 0.5);
    var foamMat = new THREE.MeshBasicMaterial({ color: 0xFFF5DD, transparent: true, opacity: 0.38, depthWrite: false });
    var foamMesh = new THREE.Mesh(foamGeo, foamMat);
    foamMesh.position.y = 0.04;
    worldGroup.add(foamMesh);

    var sunReflGeo = new THREE.PlaneGeometry(58, 16);
    sunReflGeo.rotateX(-Math.PI * 0.5);
    var sunReflMat = new THREE.MeshBasicMaterial({
      map: sunGlowTex, color: 0xFFE09E, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var sunReflMesh = new THREE.Mesh(sunReflGeo, sunReflMat);
    sunReflMesh.position.set(-54, 0.06, -4);
    worldGroup.add(sunReflMesh);

    // 5. HERO LANDMARK ON HILLTOP (0, 0): The Lantern Tree (Ch1) OR Stone Compass Tower (Ch2)
    var treeY = BeachMath.heightAt(0, 0);
    var treeGroup = new THREE.Group();
    treeGroup.name = isCompassTower ? 'StoneCompassTower' : 'TheLanternTree';
    treeGroup.position.set(0, treeY - 0.25, 0);
    worldGroup.add(treeGroup);

    var canopyMesh = null;
    var compassNeedle = null;

    if (isCompassTower) {
      // Chapter 2 Hero Landmark: Painterly Low-Poly Stone Compass Tower + Rotating Golden Needle
      var stoneParts = [];
      var base1 = new THREE.CylinderGeometry(2.6, 3.2, 1.4, 8); base1.translate(0, 0.7, 0);
      var shaft = new THREE.CylinderGeometry(1.75, 2.35, 6.2, 8); shaft.translate(0, 4.4, 0);
      var crown = new THREE.CylinderGeometry(2.35, 1.9, 1.0, 8); crown.translate(0, 7.9, 0);
      var arch = new THREE.BoxGeometry(1.15, 2.1, 0.6); arch.translate(0, 1.5, 2.25);
      stoneParts.push(
        colorize(THREE, base1, 0x9E9186),
        colorize(THREE, shaft, 0xD6C3A5),
        colorize(THREE, crown, 0xC99A3B),
        colorize(THREE, arch, 0x3B2A1A)
      );
      // 4 Cardinal pillars (N, E, S, W) around the golden crown
      for (var cp = 0; cp < 4; cp++) {
        var ca = (cp / 4) * Math.PI * 2;
        var pil = new THREE.CylinderGeometry(0.24, 0.28, 2.1, 6);
        pil.translate(Math.cos(ca) * 1.75, 9.3, Math.sin(ca) * 1.75);
        stoneParts.push(colorize(THREE, pil, 0xE2C99A));
      }
      var capRoof = new THREE.ConeGeometry(2.5, 1.9, 8); capRoof.translate(0, 11.2, 0);
      stoneParts.push(colorize(THREE, capRoof, 0x1F8A8A));

      var towerMesh = new THREE.Mesh(mergeGeos(THREE, stoneParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.86, flatShading: true
      }));
      towerMesh.castShadow = true;
      towerMesh.receiveShadow = true;
      treeGroup.add(towerMesh);

      // Giant glowing golden compass rose + magnetic needle pointing west toward Treasure Island!
      var needleParts = [];
      var ring = new THREE.TorusGeometry(1.65, 0.14, 6, 16); ring.rotateX(Math.PI * 0.5);
      var ptrW = new THREE.ConeGeometry(0.32, 2.6, 4); ptrW.rotateZ(Math.PI * 0.5); ptrW.translate(-1.3, 0, 0);
      var ptrE = new THREE.ConeGeometry(0.26, 2.0, 4); ptrE.rotateZ(-Math.PI * 0.5); ptrE.translate(1.0, 0, 0);
      needleParts.push(colorize(THREE, ring, 0xFFC857), colorize(THREE, ptrW, 0xF08A5D), colorize(THREE, ptrE, 0xF4B860));
      compassNeedle = new THREE.Mesh(mergeGeos(THREE, needleParts), new THREE.MeshStandardMaterial({
        vertexColors: true, emissive: new THREE.Color(0xFFC857), emissiveIntensity: 0.45, roughness: 0.4, flatShading: true
      }));
      compassNeedle.position.set(0, 9.4, 0);
      treeGroup.add(compassNeedle);
      canopyMesh = compassNeedle;
    } else {
      var barkParts = [];
      // 6 sweeping gnarled buttress roots sloping DOWNWARD from trunk into the hilltop grass
      for (var ri2 = 0; ri2 < 6; ri2++) {
        var ra = (ri2 / 6) * Math.PI * 2 + 0.35;
        var rootGeo = new THREE.CylinderGeometry(0.62, 0.26, 3.0, 6);
        rootGeo.translate(0, -1.35, 0);
        rootGeo.rotateZ(0.76);
        rootGeo.rotateY(ra);
        rootGeo.translate(Math.cos(ra) * 0.78, 1.95, Math.sin(ra) * 0.78);
        barkParts.push(colorize(THREE, rootGeo, ri2 % 2 ? 0x6E492F : 0x7A5337));
      }

      // Smooth seamless ancient trunk (flared base -> sturdy waist -> wide upper crown fork)
      var trunkBase = new THREE.CylinderGeometry(1.24, 1.88, 2.4, 10);
      trunkBase.translate(0, 1.2, 0);
      var trunkMid = new THREE.CylinderGeometry(1.06, 1.24, 3.8, 10);
      trunkMid.translate(0, 4.3, 0);
      var trunkCrown = new THREE.CylinderGeometry(1.36, 1.06, 1.4, 10);
      trunkCrown.translate(0, 6.9, 0);
      barkParts.push(
        colorize(THREE, trunkBase, function (x, y, z, outC) {
          outC.setHex(0x6D482E).lerp(new THREE.Color(0x946644), smoothstep(-1.5, 1.5, -x));
        }),
        colorize(THREE, trunkMid, function (x, y, z, outC) {
          outC.setHex(0x734D32).lerp(new THREE.Color(0x9C6D49), smoothstep(-1.2, 1.2, -x));
        }),
        colorize(THREE, trunkCrown, function (x, y, z, outC) {
          outC.setHex(0x734D32).lerp(new THREE.Color(0x9A6B48), smoothstep(-1.2, 1.2, -x));
        })
      );

      // 6 sweeping wide branches radiating out into forked boughs
      var branchAngles = [0.2, 1.25, 2.3, 3.35, 4.4, 5.45];
      for (var bi = 0; bi < branchAngles.length; bi++) {
        var ba = branchAngles[bi];
        var bLen = 4.9 + (bi % 2) * 0.85;
        var bGeo = new THREE.CylinderGeometry(0.24, 0.52, bLen, 6);
        bGeo.translate(0, bLen * 0.5, 0);
        bGeo.rotateZ(-1.02);
        bGeo.rotateY(ba);
        bGeo.translate(-0.1, 5.6 + (bi % 2) * 0.45, 0);
        barkParts.push(colorize(THREE, bGeo, 0x795236));
      }

      var barkMesh = new THREE.Mesh(mergeGeos(THREE, barkParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.9, flatShading: true
      }));
      barkMesh.castShadow = true;
      barkMesh.receiveShadow = true;
      treeGroup.add(barkMesh);

      // Organic layered ancient bough canopy (16 flattened soft clouds of golden-sage foliage!)
      var leafParts = [];
      var canopyClusters = [
        // Broad crown tiers
        { x:  0.0, y: 10.1, z:  0.0, r: 4.1, sy: 0.56 },
        { x: -1.8, y: 10.6, z:  0.8, r: 2.9, sy: 0.58 },
        { x:  2.1, y: 10.3, z: -0.6, r: 2.8, sy: 0.55 },
        // Sweeping mid-boughs
        { x:  4.0, y:  8.5, z:  1.6, r: 3.1, sy: 0.54 },
        { x: -4.2, y:  8.6, z:  1.4, r: 3.2, sy: 0.54 },
        { x:  1.8, y:  8.7, z: -3.8, r: 3.0, sy: 0.56 },
        { x: -2.2, y:  8.4, z: -3.5, r: 2.9, sy: 0.55 },
        { x:  0.5, y:  8.3, z:  3.9, r: 3.1, sy: 0.54 },
        // Outer cascading bough tips (frames the hanging lanterns gracefully!)
        { x: -5.4, y:  7.5, z: -0.4, r: 2.3, sy: 0.52 },
        { x:  5.3, y:  7.6, z: -0.6, r: 2.2, sy: 0.52 },
        { x: -3.4, y:  7.6, z:  3.4, r: 2.4, sy: 0.54 },
        { x:  3.5, y:  7.5, z:  3.2, r: 2.3, sy: 0.52 },
        { x: -3.5, y:  7.5, z: -2.2, r: 2.5, sy: 0.54 },
        { x:  3.6, y:  7.6, z: -2.3, r: 2.4, sy: 0.54 },
        { x:  0.0, y:  7.6, z: -4.8, r: 2.2, sy: 0.52 },
        { x: -0.6, y:  7.4, z:  5.0, r: 2.1, sy: 0.50 }
      ];
      for (var ci = 0; ci < canopyClusters.length; ci++) {
        var cl = canopyClusters[ci];
        var cg = new THREE.IcosahedronGeometry(cl.r, 2);
        cg.scale(1.16, cl.sy, 1.16);
        cg.translate(cl.x, cl.y, cl.z);
        leafParts.push(colorize(THREE, cg, function (x, y, z, outC) {
          var topMix = smoothstep(6.2, 11.8, y);
          // Warm backlit sage-emerald underside -> sunlit golden-moss crown -> warm sunset tips on west
          outC.setHex(0x649654).lerp(new THREE.Color(0xA8CE72), topMix);
          var sunRim = smoothstep(1.5, -5.0, x) * (0.35 + topMix * 0.65);
          outC.lerp(new THREE.Color(0xF6C66A), sunRim * 0.28);
        }));
      }
      canopyMesh = new THREE.Mesh(mergeGeos(THREE, leafParts), new THREE.MeshStandardMaterial({
        vertexColors: true, emissive: new THREE.Color(0x3E5028), emissiveIntensity: 0.26, roughness: 0.80, flatShading: true
      }));
      canopyMesh.castShadow = true;
      canopyMesh.receiveShadow = true;
      treeGroup.add(canopyMesh);
    }

    // Glowing golden heart inside the Lantern Tree (grows brighter 0/10 -> 10/10!)
    var treeLight = new THREE.PointLight(0xFFC857, 2.6, 34, 1.3);
    treeLight.position.set(0, 7.6, 0);
    treeGroup.add(treeLight);

    var treeGlowMat = new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xFFD26A, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var treeGlow = new THREE.Sprite(treeGlowMat);
    treeGlow.position.set(0, 8.2, 0);
    treeGlow.scale.set(16, 16, 1);
    treeGroup.add(treeGlow);

    // 10 hanging branch anchor points around the Lantern Tree + stylized capped amber paper lanterns!
    var treeBranchAnchors = [];
    var treeLanternParts = [];
    var treeLanternCords = [];
    var treeLanternGlows = [];
    for (var ai = 0; ai < 10; ai++) {
      var ang = (ai / 10) * Math.PI * 2 + 0.3;
      var rad = 3.3 + (ai % 2) * 1.15;
      var lx = Math.cos(ang) * rad;
      var ly = 5.5 + (ai % 3) * 0.72;
      var lz = Math.sin(ang) * rad;
      treeBranchAnchors.push({
        x: lx,
        y: treeY + ly,
        z: lz
      });
      if (!isCompassTower) {
        var cord = new THREE.CylinderGeometry(0.025, 0.025, 1.5, 4);
        cord.translate(lx, ly + 0.75, lz);
        var capTop = new THREE.CylinderGeometry(0.14, 0.26, 0.14, 6);
        capTop.translate(lx, ly + 0.36, lz);
        var capBot = new THREE.CylinderGeometry(0.22, 0.12, 0.12, 6);
        capBot.translate(lx, ly - 0.36, lz);
        treeLanternCords.push(
          colorize(THREE, cord, 0x4E321D),
          colorize(THREE, capTop, 0x4E321D),
          colorize(THREE, capBot, 0x4E321D)
        );

        var bulb = new THREE.CylinderGeometry(0.24, 0.22, 0.62, 6);
        bulb.translate(lx, ly, lz);
        treeLanternParts.push(colorize(THREE, bulb, ai % 2 ? 0xFFD166 : 0xFFA544));

        var lgMat = new THREE.SpriteMaterial({
          map: sunGlowTex, color: 0xFFC452, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false
        });
        var lgSp = new THREE.Sprite(lgMat);
        lgSp.position.set(lx, ly, lz);
        lgSp.scale.set(2.2, 2.2, 1);
        treeGroup.add(lgSp);
        treeLanternGlows.push({ mat: lgMat, baseScale: 2.2, sprite: lgSp, phase: ai * 0.9 });
      }
    }
    var treeLanternMat = null;
    if (!isCompassTower && treeLanternParts.length) {
      var cordsMesh = new THREE.Mesh(mergeGeos(THREE, treeLanternCords), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.9, flatShading: true
      }));
      treeGroup.add(cordsMesh);
      treeLanternMat = new THREE.MeshStandardMaterial({
        vertexColors: true, emissive: new THREE.Color(0xFFB838), emissiveIntensity: 0.85, roughness: 0.35, flatShading: true
      });
      var treeLanternsMesh = new THREE.Mesh(mergeGeos(THREE, treeLanternParts), treeLanternMat);
      treeGroup.add(treeLanternsMesh);
    }

    // 6. South Pier + Moored Rowing Boat (at START south shoreline x=0, z=29..36)
    var pierParts = [];
    for (var pk = 0; pk < 8; pk++) {
      var plank = new THREE.BoxGeometry(2.6, 0.14, 0.72);
      plank.translate(0, 0.62, 29.0 + pk * 0.84);
      pierParts.push(colorize(THREE, plank, pk % 2 ? 0x8B5E3C : 0x9A6B46));
    }
    for (var pp = 0; pp < 4; pp++) {
      var pz = 29.5 + pp * 1.9;
      var pL = new THREE.CylinderGeometry(0.14, 0.16, 2.2, 6);
      pL.translate(-1.1, 0.0, pz);
      var pR = new THREE.CylinderGeometry(0.14, 0.16, 2.2, 6);
      pR.translate(1.1, 0.0, pz);
      pierParts.push(colorize(THREE, pL, 0x6E4A2E), colorize(THREE, pR, 0x6E4A2E));
    }
    var pierMesh = new THREE.Mesh(mergeGeos(THREE, pierParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.85, flatShading: true
    }));
    pierMesh.castShadow = true;
    pierMesh.receiveShadow = true;
    worldGroup.add(pierMesh);

    // Moored wooden boat gently bobbing beside pier
    var boatParts = [];
    var hull = new THREE.CylinderGeometry(0.65, 0.95, 2.8, 6);
    hull.rotateX(Math.PI * 0.5);
    hull.scale(1.0, 0.55, 1.0);
    boatParts.push(colorize(THREE, hull, 0x9C6840));
    var trim = new THREE.BoxGeometry(1.4, 0.12, 0.35);
    trim.translate(0, 0.25, 0);
    boatParts.push(colorize(THREE, trim, 0xC99A3B));
    var boatMesh = new THREE.Mesh(mergeGeos(THREE, boatParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.8, flatShading: true
    }));
    boatMesh.position.set(2.3, 0.08, 34.4);
    boatMesh.rotation.y = 0.28;
    worldGroup.add(boatMesh);

    // Distant sailboat gliding peacefully across the open western turquoise horizon (1 draw call!)
    var sailParts = [];
    var sHull = new THREE.CylinderGeometry(0.55, 0.85, 3.8, 6);
    sHull.rotateZ(Math.PI * 0.5);
    sHull.scale(1.0, 0.55, 0.85);
    sHull.translate(0, 0.32, 0);
    var sMast = new THREE.CylinderGeometry(0.06, 0.08, 4.4, 5);
    sMast.translate(0, 2.4, 0);
    var sMain = new THREE.ConeGeometry(1.45, 3.5, 3);
    sMain.scale(0.14, 1.0, 1.0);
    sMain.translate(0.18, 2.75, 0.55);
    var sJib = new THREE.ConeGeometry(0.95, 2.5, 3);
    sJib.scale(0.12, 1.0, 1.0);
    sJib.translate(0.18, 2.25, -0.72);
    var sFlag = new THREE.BoxGeometry(0.08, 0.28, 0.72);
    sFlag.translate(0, 4.55, -0.35);
    sailParts.push(
      colorize(THREE, sHull, 0x8C5836),
      colorize(THREE, sMast, 0x6E452A),
      colorize(THREE, sMain, 0xFFF4DF),
      colorize(THREE, sJib, 0xFCD6A8),
      colorize(THREE, sFlag, 0xF07855)
    );
    var sailboatMesh = new THREE.Mesh(mergeGeos(THREE, sailParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.72, flatShading: true
    }));
    sailboatMesh.position.set(-45, 0.05, -8);
    worldGroup.add(sailboatMesh);

    // Cozy warm bench-side ground lantern beside the Keeper's hilltop overlook
    var benchLanternY = BeachMath.heightAt(-4.85, 8.2);
    var benchGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xFFC857, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    benchGlow.position.set(-4.85, benchLanternY + 0.42, 8.2);
    benchGlow.scale.set(1.65, 1.65, 1);
    worldGroup.add(benchGlow);

    // 7. Camp Plaza (beside pier, south-west inside loop at (-11.5, 25.2))
    var plazaY = BeachMath.heightAt(-11.5, 25.2);
    var plazaParts = [];
    // Wood & parchment notice board
    var bPost1 = new THREE.CylinderGeometry(0.08, 0.1, 1.8, 6); bPost1.translate(-0.7, 0.9, 0);
    var bPost2 = new THREE.CylinderGeometry(0.08, 0.1, 1.8, 6); bPost2.translate(0.7, 0.9, 0);
    var bPanel = new THREE.BoxGeometry(1.65, 1.1, 0.12); bPanel.translate(0, 1.35, 0);
    var bPaper = new THREE.BoxGeometry(1.42, 0.86, 0.14); bPaper.translate(0, 1.35, 0.01);
    var bTrim = new THREE.BoxGeometry(1.75, 0.14, 0.24); bTrim.translate(0, 1.95, 0);
    plazaParts.push(
      colorize(THREE, bPost1, 0x7A5438), colorize(THREE, bPost2, 0x7A5438),
      colorize(THREE, bPanel, 0x8B5E3C), colorize(THREE, bPaper, 0xF3E2C0),
      colorize(THREE, bTrim, 0xF08A5D)
    );
    var plazaMesh = new THREE.Mesh(mergeGeos(THREE, plazaParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.85, flatShading: true
    }));
    plazaMesh.position.set(-11.5, plazaY, 25.2);
    plazaMesh.rotation.y = 0.45;
    plazaMesh.castShadow = true;
    worldGroup.add(plazaMesh);

    // 8. Lush Natural Details (Multi-blade grass tufts on hill ONLY + Stepping Stones + Curved Palms + Rocks)
    // 8a. 3-blade fanned grass tuft geometry (1 InstancedMesh = 1 draw call, zero sand spikes!)
    var tuftBlades = [];
    var bladeDefs = [
      { rx: 0.16, ry: 0.0,  rz:  0.22, h: 0.44, r: 0.075, col: 0x7BA662 },
      { rx: -0.18, ry: 2.1, rz: -0.16, h: 0.36, r: 0.065, col: 0x679150 },
      { rx: 0.12, ry: 4.2,  rz:  0.18, h: 0.30, r: 0.060, col: 0x91B86E }
    ];
    for (var bdi = 0; bdi < bladeDefs.length; bdi++) {
      var bd = bladeDefs[bdi];
      var bg = new THREE.ConeGeometry(bd.r, bd.h, 4);
      bg.translate(0, bd.h * 0.5, 0);
      bg.rotateX(bd.rx);
      bg.rotateZ(bd.rz);
      bg.rotateY(bd.ry);
      tuftBlades.push(colorize(THREE, bg, bd.col));
    }
    var grassGeo = mergeGeos(THREE, tuftBlades);
    var grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, flatShading: true });
    var grassCount = 130;
    var grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    var dummy = new THREE.Object3D();
    var placedG = 0;
    for (var gi = 0; gi < 420 && placedG < grassCount; gi++) {
      var ga = rand() * Math.PI * 2;
      var gr = 4.0 + rand() * 11.4; // Strictly on the grassy hill (r < 15.4), never on bare sand!
      var gx = Math.cos(ga) * gr;
      var gz = Math.sin(ga) * gr;
      if (BeachMath.pathDistance(gx, gz) < 2.1) continue;
      var gy = BeachMath.heightAt(gx, gz);
      dummy.position.set(gx, gy - 0.03, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, (rand() - 0.5) * 0.15);
      dummy.scale.setScalar(0.75 + rand() * 0.65);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placedG++, dummy.matrix);
    }
    grassInst.count = placedG;
    grassInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(grassInst);

    // 8b. Warm Sandstone Stepping Stones (aligned 100% with BeachMath painted paths, 1 draw call)
    var stoneStepParts = [];
    var stepPoints = [];
    // South pier spur (0, 23.6) -> (0, 21.5)
    stepPoints.push({ x: 0.0, z: 23.4, r: 0.44 }, { x: -0.1, z: 22.1, r: 0.40 });
    // Hill climb curve matching BeachMath.pathDistance: (-8.1, 19.9) -> (-3.0, 8.6)
    var climbWaypoints = [
      [-6.8, 18.2], [-5.6, 16.2], [-4.6, 14.2], [-4.0, 12.2], [-3.5, 10.3], [-3.2, 8.8]
    ];
    for (var cw = 0; cw < climbWaypoints.length; cw++) {
      stepPoints.push({ x: climbWaypoints[cw][0], z: climbWaypoints[cw][1], r: 0.42 + (cw % 2) * 0.08 });
    }
    // Gentle loop stepping stones around the 21.5 m ring
    for (var lp = 0; lp < 24; lp++) {
      var la = (lp / 24) * Math.PI * 2;
      var lx2 = Math.cos(la) * 21.5 + (rand() - 0.5) * 0.25;
      var lz2 = Math.sin(la) * 21.5 + (rand() - 0.5) * 0.25;
      stepPoints.push({ x: lx2, z: lz2, r: 0.38 + (lp % 3) * 0.06 });
    }
    for (var ssi = 0; ssi < stepPoints.length; ssi++) {
      var pt = stepPoints[ssi];
      var psy = BeachMath.heightAt(pt.x, pt.z);
      var sg = new THREE.CylinderGeometry(pt.r, pt.r * 1.06, 0.08, 6);
      sg.scale(1.12, 1.0, 0.86);
      sg.rotateY(rand() * Math.PI);
      sg.translate(pt.x, psy + 0.015, pt.z);
      stoneStepParts.push(colorize(THREE, sg, ssi % 2 ? 0xD9B784 : 0xCFA872));
    }
    // Cheerful golden-hour wildflowers blooming on the grassy hill (merged into 1 draw call!)
    var wildPalette = [0xFFD166, 0xFF8C69, 0xFFF2CC, 0xFFB347];
    for (var wf = 0; wf < 42; wf++) {
      var wa = rand() * Math.PI * 2;
      var wr = 5.2 + rand() * 9.2;
      var wx2 = Math.cos(wa) * wr;
      var wz2 = Math.sin(wa) * wr;
      if (BeachMath.pathDistance(wx2, wz2) < 2.2) continue;
      var wy2 = BeachMath.heightAt(wx2, wz2);
      var bloom = new THREE.DodecahedronGeometry(0.11 + (wf % 3) * 0.025, 0);
      bloom.scale(1.1, 0.65, 1.1);
      bloom.translate(wx2, wy2 + 0.14, wz2);
      stoneStepParts.push(colorize(THREE, bloom, wildPalette[wf % wildPalette.length]));
    }
    // Coastal beach details: coral starfish, cream seashells, shoreline pebbles & weathered driftwood (same 1 draw call!)
    var starSpots = [
      { x: -4.2, z: 24.4 }, { x: 4.8, z: 23.6 }, { x: -7.8, z: 22.8 },
      { x: 9.2, z: 22.4 }, { x: -12.6, z: 18.6 }, { x: 14.5, z: 14.8 }
    ];
    for (var stf = 0; stf < starSpots.length; stf++) {
      var sf = starSpots[stf];
      var sfy = BeachMath.heightAt(sf.x, sf.z);
      for (var arm = 0; arm < 5; arm++) {
        var aa = (arm / 5) * Math.PI * 2 + stf;
        var aGeo = new THREE.ConeGeometry(0.08, 0.28, 4);
        aGeo.rotateX(Math.PI * 0.5);
        aGeo.rotateY(aa);
        aGeo.translate(sf.x + Math.sin(aa) * 0.11, sfy + 0.03, sf.z + Math.cos(aa) * 0.11);
        stoneStepParts.push(colorize(THREE, aGeo, stf % 2 ? 0xF07855 : 0xFFA36C));
      }
    }
    // Cream seashells & smooth coastal pebbles tucked beside the foreground beach & path edges
    var shellSpots = [
      { x: -2.4, z: 22.8 }, { x: 2.8, z: 21.8 }, { x: -5.4, z: 20.6 }, { x: 5.8, z: 19.6 },
      { x: -1.8, z: 19.2 }, { x: 3.4, z: 24.8 }, { x: -6.2, z: 24.2 }, { x: 7.4, z: 17.4 },
      { x: -9.8, z: 16.4 }, { x: 1.6, z: 18.8 }, { x: -3.2, z: 25.4 }, { x: 6.2, z: 22.2 }
    ];
    for (var sh = 0; sh < shellSpots.length; sh++) {
      var sp2 = shellSpots[sh];
      var shy = BeachMath.heightAt(sp2.x, sp2.z);
      var shGeo = new THREE.DodecahedronGeometry(sh % 3 === 0 ? 0.14 : 0.10, 0);
      shGeo.scale(1.25, 0.55, 0.95);
      shGeo.rotateY(sh * 1.1);
      shGeo.translate(sp2.x, shy + 0.04, sp2.z);
      stoneStepParts.push(colorize(THREE, shGeo, sh % 3 === 0 ? 0xFFF2DC : (sh % 3 === 1 ? 0xE6C6A8 : 0xB8A6A0)));
    }
    // Two sun-bleached weathered driftwood logs with small branch stubs (well off path!)
    var driftLogs = [
      { x: 5.6, z: 25.4, ry: 0.42, len: 1.75 },
      { x: -9.4, z: 22.2, ry: -0.58, len: 1.55 }
    ];
    for (var dl = 0; dl < driftLogs.length; dl++) {
      var d = driftLogs[dl];
      var dy = BeachMath.heightAt(d.x, d.z);
      var logGeo = new THREE.CylinderGeometry(0.07, 0.14, d.len, 6);
      logGeo.rotateZ(Math.PI * 0.5);
      logGeo.rotateY(d.ry);
      logGeo.translate(d.x, dy + 0.06, d.z);
      var stubGeo = new THREE.CylinderGeometry(0.035, 0.07, 0.55, 5);
      stubGeo.rotateZ(Math.PI * 0.32);
      stubGeo.rotateY(d.ry + 0.55);
      stubGeo.translate(d.x + Math.cos(d.ry) * 0.25, dy + 0.14, d.z - Math.sin(d.ry) * 0.25);
      stoneStepParts.push(
        colorize(THREE, logGeo, 0xB89A78),
        colorize(THREE, stubGeo, 0xA88B6A)
      );
    }
    var steppingStonesMesh = new THREE.Mesh(mergeGeos(THREE, stoneStepParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.88, flatShading: true
    }));
    steppingStonesMesh.receiveShadow = true;
    worldGroup.add(steppingStonesMesh);

    // 8c. 5 Gracefully Curved Stylized Palms (segmented curving trunk + lush arched drooping fronds + coconuts, 1 draw call)
    var palmSpots = [
      { x: 13.0, z: 11.2 }, { x: 14.2, z: -9.5 }, { x: -11.5, z: -13.2 },
      { x: -14.5, z: 6.0 }, { x: 4.5, z: -13.8 }
    ];
    var palmParts = [];
    for (var pi = 0; pi < palmSpots.length; pi++) {
      var ps = palmSpots[pi];
      var py = BeachMath.heightAt(ps.x, ps.z);
      var leanDir = (pi * 1.37) % (Math.PI * 2);
      var leanX = Math.cos(leanDir), leanZ = Math.sin(leanDir);
      var curX = ps.x, curY = py, curZ = ps.z;
      var segs = 4;
      for (var sgIdx = 0; sgIdx < segs; sgIdx++) {
        var frac = sgIdx / segs;
        var nextFrac = (sgIdx + 1) / segs;
        var segH = 1.25;
        var rBot = 0.25 - frac * 0.08;
        var rTop = 0.25 - nextFrac * 0.08;
        var tilt = 0.08 + frac * 0.22;
        var sGeo = new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 6);
        sGeo.translate(0, segH * 0.5, 0);
        sGeo.rotateZ(-tilt * leanX);
        sGeo.rotateX(tilt * leanZ);
        sGeo.translate(curX, curY, curZ);
        palmParts.push(colorize(THREE, sGeo, sgIdx % 2 ? 0x8F6342 : 0x7E5436));
        curX += leanX * Math.sin(tilt) * segH;
        curY += Math.cos(tilt) * segH;
        curZ += leanZ * Math.sin(tilt) * segH;
      }
      // Small coconuts tucked under crown
      for (var cn = 0; cn < 3; cn++) {
        var ca2 = (cn / 3) * Math.PI * 2 + pi;
        var coco = new THREE.DodecahedronGeometry(0.16, 0);
        coco.translate(curX + Math.cos(ca2) * 0.22, curY - 0.14, curZ + Math.sin(ca2) * 0.22);
        palmParts.push(colorize(THREE, coco, 0x6B4226));
      }
      // 7 lush arched 2-segment drooping palm fronds
      for (var fr = 0; fr < 7; fr++) {
        var fa = (fr / 7) * Math.PI * 2 + pi * 0.6;
        var dirX = Math.sin(fa), dirZ = Math.cos(fa);
        // Inner gently rising broad leaf arch
        var f1 = new THREE.BoxGeometry(0.62, 0.08, 1.40);
        f1.translate(0, 0, 0.68);
        f1.rotateX(-0.18);
        f1.rotateY(fa);
        f1.translate(curX, curY + 0.08, curZ);
        palmParts.push(colorize(THREE, f1, fr % 2 ? 0x82B066 : 0x639452));
        // Outer gracefully drooping leaf tip
        var midX = curX + dirX * 1.32;
        var midY = curY + 0.28;
        var midZ = curZ + dirZ * 1.32;
        var f2 = new THREE.ConeGeometry(0.36, 1.55, 4);
        f2.rotateX(Math.PI * 0.5 + 0.68);
        f2.scale(1.18, 0.42, 1.0);
        f2.rotateY(fa);
        f2.translate(midX + dirX * 0.52, midY - 0.46, midZ + dirZ * 0.52);
        palmParts.push(colorize(THREE, f2, fr % 2 ? 0x99C474 : 0x72A35C));
      }
    }
    var palmsMesh = new THREE.Mesh(mergeGeos(THREE, palmParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.82, flatShading: true
    }));
    palmsMesh.castShadow = true;
    worldGroup.add(palmsMesh);

    // 8d. Smooth painterly rocks + nestled shrubs + crisp hill-rim bushes/stones + pier bollards (1 draw call!)
    var rockParts = [];
    for (var oi = 0; oi < BeachMath.OBSTACLES.length; oi++) {
      var ob = BeachMath.OBSTACLES[oi];
      if (ob.kind !== 'rock') continue;
      var ry = BeachMath.heightAt(ob.x, ob.z);
      var rg = new THREE.DodecahedronGeometry(ob.r * 0.88, 0);
      rg.scale(1.15, 0.68, 1.05);
      rg.translate(ob.x, ry + ob.r * 0.35, ob.z);
      rockParts.push(colorize(THREE, rg, function (x, y, z, outC) {
        var hi = smoothstep(ry, ry + ob.r * 1.1, y);
        outC.setHex(0x6D687E).lerp(new THREE.Color(0x9C929C), hi);
      }));
      // Cozy bush tucked beside each boulder so rocks feel grounded
      var bsh = new THREE.IcosahedronGeometry(ob.r * 0.42, 0);
      bsh.scale(1.1, 0.72, 1.1);
      bsh.translate(ob.x + ob.r * 0.62, ry + ob.r * 0.18, ob.z + ob.r * 0.35);
      rockParts.push(colorize(THREE, bsh, oi % 2 ? 0x6E9A59 : 0x5B854B));
    }
    // Crisp painterly hill-rim border: alternating low coastal bushes & sunlit stones at r = 14.2..15.6
    for (var hr = 0; hr < 26; hr++) {
      var ha = (hr / 26) * Math.PI * 2 + 0.14;
      var hRad = 14.3 + (hr % 3) * 0.48;
      var hx = Math.cos(ha) * hRad;
      var hz = Math.sin(ha) * hRad;
      if (BeachMath.pathDistance(hx, hz) < 2.6) continue;
      var hy = BeachMath.heightAt(hx, hz);
      if (hr % 3 === 0) {
        // Small sunlit coastal stone edging the hill transition
        var stg = new THREE.DodecahedronGeometry(0.46 + (hr % 2) * 0.14, 0);
        stg.scale(1.25, 0.58, 1.0);
        stg.rotateY(ha);
        stg.translate(hx, hy + 0.16, hz);
        rockParts.push(colorize(THREE, stg, 0x9A8E96));
      } else {
        // Multi-puff organic coastal sage-olive shrub hugging the hill base
        var rMain = 0.44 + (hr % 2) * 0.12;
        var fsh = new THREE.IcosahedronGeometry(rMain, 1);
        fsh.scale(1.15, 0.60, 1.10);
        fsh.translate(hx, hy + 0.18, hz);
        var fsh2 = new THREE.IcosahedronGeometry(rMain * 0.68, 1);
        fsh2.scale(1.1, 0.58, 1.05);
        fsh2.translate(hx + Math.cos(ha + 1.1) * rMain * 0.72, hy + 0.14, hz + Math.sin(ha + 1.1) * rMain * 0.72);
        rockParts.push(
          colorize(THREE, fsh, hr % 2 ? 0x74A45A : 0x5D8D4D),
          colorize(THREE, fsh2, hr % 2 ? 0x88B668 : 0x6D9C56)
        );
      }
    }
    // Two warm wooden mooring bollards with coiled rope rings flanking the South Pier entrance
    var bollards = [{ x: -1.65, z: 28.4 }, { x: 1.65, z: 28.4 }];
    for (var bi2 = 0; bi2 < bollards.length; bi2++) {
      var bl = bollards[bi2];
      var bly = BeachMath.heightAt(bl.x, bl.z);
      var post = new THREE.CylinderGeometry(0.16, 0.20, 0.92, 7);
      post.translate(bl.x, bly + 0.42, bl.z);
      var rope = new THREE.TorusGeometry(0.20, 0.045, 6, 12);
      rope.rotateX(Math.PI * 0.5);
      rope.translate(bl.x, bly + 0.56, bl.z);
      rockParts.push(
        colorize(THREE, post, 0x7C5436),
        colorize(THREE, rope, 0xD9B982)
      );
    }
    if (rockParts.length) {
      var rocksMesh = new THREE.Mesh(mergeGeos(THREE, rockParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.88, flatShading: true
      }));
      rocksMesh.castShadow = true;
      rocksMesh.receiveShadow = true;
      worldGroup.add(rocksMesh);
    }

    var glowRatio = 0;
    var flashTimer = 0;

    function setLanternGlow(ratio) {
      glowRatio = clamp(Number(ratio) || 0, 0, 1);
      treeLight.intensity = 2.4 + glowRatio * 5.2;
      treeGlowMat.opacity = 0.42 + glowRatio * 0.50;
      var sc = 16 + glowRatio * 9;
      treeGlow.scale.set(sc, sc, 1);
      hemiLight.intensity = 0.72 + glowRatio * 0.22;
      if (treeLanternMat) treeLanternMat.emissiveIntensity = 0.85 + glowRatio * 1.25;
    }

    function triggerCelebrationFlash(dur) {
      flashTimer = Math.max(flashTimer, dur || 3.5);
    }

    function setLowQuality(low) {
      if (low) sunLight.castShadow = false;
    }

    function update(dt, elapsed) {
      var safeDt = clamp(dt || 0.016, 0.001, 0.08);
      // Gentle boat bob, sailboat glide, foam shimmer & drifting golden clouds
      boatMesh.position.y = 0.08 + Math.sin(elapsed * 1.6) * 0.06;
      boatMesh.rotation.z = Math.sin(elapsed * 1.3) * 0.05;
      var sailAng = -2.92 + Math.sin(elapsed * 0.045) * 0.14;
      sailboatMesh.position.set(Math.cos(sailAng) * 46, 0.08 + Math.sin(elapsed * 1.4) * 0.08, Math.sin(sailAng) * 46);
      sailboatMesh.rotation.y = -sailAng + Math.PI * 0.5;
      sailboatMesh.rotation.z = Math.sin(elapsed * 1.1) * 0.04;
      foamMat.opacity = 0.30 + 0.12 * Math.sin(elapsed * 1.8);
      foamMesh.scale.setScalar(1.0 + 0.008 * Math.sin(elapsed * 1.5));
      sunReflMat.opacity = 0.28 + 0.10 * Math.sin(elapsed * 1.25);
      cloudsMesh.rotation.y = elapsed * 0.006;

      // Soft twinkling lantern halos in the Giant Lantern Tree
      for (var li = 0; li < treeLanternGlows.length; li++) {
        var lg = treeLanternGlows[li];
        var tw = 0.88 + 0.18 * Math.sin(elapsed * 2.2 + lg.phase);
        lg.mat.opacity = (0.44 + glowRatio * 0.40) * tw;
        lg.sprite.scale.setScalar(lg.baseScale * (0.94 + 0.10 * tw));
      }

      // Gentle canopy breathing & celebration golden flash
      canopyMesh.rotation.y = Math.sin(elapsed * 0.45) * 0.025;
      if (flashTimer > 0) {
        flashTimer = Math.max(0, flashTimer - safeDt);
        var pulse = 0.5 + 0.5 * Math.sin(elapsed * 10);
        treeLight.intensity = 7.4 + pulse * 4.5;
        treeGlowMat.opacity = 0.82 + pulse * 0.18;
      }
    }

    return {
      group: worldGroup,
      setLanternGlow: setLanternGlow,
      triggerCelebrationFlash: triggerCelebrationFlash,
      setLowQuality: setLowQuality,
      getTreeBranchPos: function (idx) {
        return treeBranchAnchors[idx % treeBranchAnchors.length];
      },
      update: update
    };
  }

  root.LanternWorld = { createWorld: createWorld };
})(window);
