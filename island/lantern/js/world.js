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

    // 1. Fixed Golden-Hour Sky Dome (#FCD6A8 peach -> #F7C59F soft gold -> #BFE3DD pale teal)
    var skyGeo = new THREE.SphereGeometry(185, 28, 18);
    var sPos = skyGeo.attributes.position;
    var sCol = new Float32Array(sPos.count * 3);
    var cHorizon = new THREE.Color(0xFCD6A8);
    var cMid = new THREE.Color(0xF7C59F);
    var cTop = new THREE.Color(0xBFE3DD);
    var cSunWarm = new THREE.Color(0xFFD68A);
    var sunDir = new THREE.Vector3(-0.96, 0.16, 0.0).normalize(); // Low western sun over the sea
    var tmp = new THREE.Color();
    var v = new THREE.Vector3();
    for (var si = 0; si < sPos.count; si++) {
      v.fromBufferAttribute(sPos, si).normalize();
      var elev = Math.max(0, v.y);
      if (elev < 0.28) {
        tmp.copy(cHorizon).lerp(cMid, elev / 0.28);
      } else {
        tmp.copy(cMid).lerp(cTop, Math.pow((elev - 0.28) / 0.72, 0.85));
      }
      var sunDot = Math.max(0, v.dot(sunDir));
      tmp.lerp(cSunWarm, Math.pow(sunDot, 5) * 0.55);
      sCol[si * 3] = tmp.r; sCol[si * 3 + 1] = tmp.g; sCol[si * 3 + 2] = tmp.b;
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    var skyMesh = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    worldGroup.add(skyMesh);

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
    sunSprite.scale.set(42, 42, 1);
    worldGroup.add(sunSprite);

    // Soft golden-hour fog
    scene.fog = new THREE.FogExp2(0xE8C8B0, 0.0058);

    // 2. Fixed Golden-Hour Lighting (Warm Sunset Gold #F4B860 vs Cool Violet-Blue Shadows #5B5F97)
    var hemiLight = new THREE.HemisphereLight(0xFCD6A8, 0x5B5F97, 0.68);
    scene.add(hemiLight);

    var sunLight = new THREE.DirectionalLight(0xF4B860, 2.35);
    sunLight.position.set(-48, 20, 4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.camera.near = 6;
    sunLight.shadow.camera.far = 115;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    // Warm rim light from the east-south so characters pop warmly
    var rimLight = new THREE.DirectionalLight(0xFFE0A8, 0.55);
    rimLight.position.set(28, 16, 22);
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
    var terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.88, metalness: 0.02, flatShading: true
    }));
    terrainMesh.receiveShadow = true;
    worldGroup.add(terrainMesh);

    // 4. Teal Sea (#1F8A8A shallow -> #0F5257 deep teal) + Soft Shoreline Foam Ring
    var seaGeo = new THREE.PlaneGeometry(360, 360, 44, 44);
    seaGeo.rotateX(-Math.PI * 0.5);
    var wPos = seaGeo.attributes.position;
    var wCol = new Float32Array(wPos.count * 3);
    var cSeaShallow = new THREE.Color(0x1F8A8A);
    var cSeaDeep = new THREE.Color(0x0F5257);
    for (var wi = 0; wi < wPos.count; wi++) {
      var wx = wPos.getX(wi), wz = wPos.getZ(wi);
      var wr = Math.hypot(wx, wz);
      tmp.copy(cSeaShallow).lerp(cSeaDeep, smoothstep(30, 120, wr));
      wCol[wi * 3] = tmp.r; wCol[wi * 3 + 1] = tmp.g; wCol[wi * 3 + 2] = tmp.b;
    }
    seaGeo.setAttribute('color', new THREE.BufferAttribute(wCol, 3));
    var seaMesh = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.32, metalness: 0.12, transparent: true, opacity: 0.92, flatShading: true
    }));
    seaMesh.position.y = -0.05;
    worldGroup.add(seaMesh);

    // Soft circular foam ring hugging the 30 m shoreline
    var foamGeo = new THREE.RingGeometry(29.3, 30.8, 56);
    foamGeo.rotateX(-Math.PI * 0.5);
    var foamMat = new THREE.MeshBasicMaterial({ color: 0xFFF5DD, transparent: true, opacity: 0.36, depthWrite: false });
    var foamMesh = new THREE.Mesh(foamGeo, foamMat);
    foamMesh.position.y = 0.04;
    worldGroup.add(foamMesh);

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
      // Wide flared gnarled roots + sturdy trunk
      var roots = new THREE.CylinderGeometry(1.35, 2.55, 2.2, 8);
      roots.translate(0, 1.1, 0);
      barkParts.push(colorize(THREE, roots, 0x6E4B32));

      var trunk = new THREE.CylinderGeometry(0.95, 1.45, 5.2, 8);
      trunk.translate(0, 4.4, 0);
      barkParts.push(colorize(THREE, trunk, 0x7A5438));

      // 6 sweeping wide branches radiating out
      var branchAngles = [0.2, 1.25, 2.3, 3.35, 4.4, 5.45];
      for (var bi = 0; bi < branchAngles.length; bi++) {
        var ba = branchAngles[bi];
        var bLen = 4.6 + (bi % 2) * 0.8;
        var bGeo = new THREE.CylinderGeometry(0.22, 0.48, bLen, 6);
        bGeo.translate(0, bLen * 0.5, 0);
        bGeo.rotateZ(-0.98);
        bGeo.rotateY(ba);
        bGeo.translate(0, 5.6 + (bi % 2) * 0.5, 0);
        barkParts.push(colorize(THREE, bGeo, 0x744E34));
      }

      var barkMesh = new THREE.Mesh(mergeGeos(THREE, barkParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.9, flatShading: true
      }));
      barkMesh.castShadow = true;
      barkMesh.receiveShadow = true;
      treeGroup.add(barkMesh);

      // Layered lush sage-to-olive foliage clusters (lighter on top!)
      var leafParts = [];
      var canopyClusters = [
        { x:  0.0, y: 9.6, z:  0.0, r: 4.4 },
        { x:  3.4, y: 8.2, z:  1.4, r: 3.1 },
        { x: -3.5, y: 8.3, z:  1.2, r: 3.2 },
        { x:  1.5, y: 8.4, z: -3.4, r: 3.0 },
        { x: -1.8, y: 8.1, z: -3.2, r: 2.9 },
        { x:  0.4, y: 8.0, z:  3.6, r: 3.0 },
        { x: -3.2, y: 7.4, z: -1.6, r: 2.5 },
        { x:  3.3, y: 7.5, z: -1.8, r: 2.5 }
      ];
      for (var ci = 0; ci < canopyClusters.length; ci++) {
        var cl = canopyClusters[ci];
        var cg = new THREE.IcosahedronGeometry(cl.r, 1);
        cg.scale(1.12, 0.72, 1.12);
        cg.translate(cl.x, cl.y, cl.z);
        leafParts.push(colorize(THREE, cg, function (x, y, z, outC) {
          var topMix = smoothstep(6.2, 12.2, y);
          outC.copy(cGrassDark).lerp(cGrassLight, topMix);
          if (x < -1.0) outC.lerp(new THREE.Color(0xF4B860), 0.14 * topMix);
        }));
      }
      canopyMesh = new THREE.Mesh(mergeGeos(THREE, leafParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.82, flatShading: true
      }));
      canopyMesh.castShadow = true;
      canopyMesh.receiveShadow = true;
      treeGroup.add(canopyMesh);
    }

    // Glowing golden heart inside the Lantern Tree (grows brighter 0/10 -> 10/10!)
    var treeLight = new THREE.PointLight(0xFFC857, 1.6, 28, 1.4);
    treeLight.position.set(0, 7.6, 0);
    treeGroup.add(treeLight);

    var treeGlowMat = new THREE.SpriteMaterial({
      map: sunGlowTex, color: 0xFFC857, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var treeGlow = new THREE.Sprite(treeGlowMat);
    treeGlow.position.set(0, 8.2, 0);
    treeGlow.scale.set(13, 13, 1);
    treeGroup.add(treeGlow);

    // 10 hanging branch anchor points around the Lantern Tree where lit lanterns fly up & hang!
    var treeBranchAnchors = [];
    for (var ai = 0; ai < 10; ai++) {
      var ang = (ai / 10) * Math.PI * 2 + 0.3;
      var rad = 3.2 + (ai % 2) * 1.15;
      treeBranchAnchors.push({
        x: Math.cos(ang) * rad,
        y: treeY + 5.7 + (ai % 3) * 0.75,
        z: Math.sin(ang) * rad
      });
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

    // 8. Sparse Natural Details between stops (1 InstancedMesh grass tufts + 5 palms + few smooth rocks)
    var grassGeo = new THREE.ConeGeometry(0.14, 0.55, 4);
    grassGeo.translate(0, 0.27, 0);
    var grassMat = new THREE.MeshStandardMaterial({ color: 0x7FA36B, roughness: 0.85, flatShading: true });
    var grassCount = 90;
    var grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    var dummy = new THREE.Object3D();
    var placedG = 0;
    for (var gi = 0; gi < 260 && placedG < grassCount; gi++) {
      var ga = rand() * Math.PI * 2;
      var gr = 4.5 + rand() * 21.5;
      var gx = Math.cos(ga) * gr;
      var gz = Math.sin(ga) * gr;
      if (BeachMath.pathDistance(gx, gz) < 2.2) continue;
      var gy = BeachMath.heightAt(gx, gz);
      dummy.position.set(gx, gy - 0.03, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, (rand() - 0.5) * 0.22);
      dummy.scale.setScalar(0.75 + rand() * 0.65);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placedG++, dummy.matrix);
    }
    grassInst.count = placedG;
    grassInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(grassInst);

    // 5 painterly low-poly palms well off the loop path
    var palmSpots = [
      { x: 13.0, z: 11.2 }, { x: 14.2, z: -9.5 }, { x: -11.5, z: -13.2 },
      { x: -14.5, z: 6.0 }, { x: 4.5, z: -13.8 }
    ];
    var palmParts = [];
    for (var pi = 0; pi < palmSpots.length; pi++) {
      var ps = palmSpots[pi];
      var py = BeachMath.heightAt(ps.x, ps.z);
      var pTrunk = new THREE.CylinderGeometry(0.15, 0.26, 4.4, 6);
      pTrunk.rotateZ(0.14 * (pi % 2 ? 1 : -1));
      pTrunk.translate(ps.x, py + 2.1, ps.z);
      palmParts.push(colorize(THREE, pTrunk, 0x8E6444));
      for (var fr = 0; fr < 5; fr++) {
        var fa = (fr / 5) * Math.PI * 2 + pi;
        var frond = new THREE.ConeGeometry(0.55, 2.3, 4);
        frond.rotateX(1.22);
        frond.rotateY(fa);
        frond.translate(ps.x + Math.sin(fa) * 0.9, py + 4.35, ps.z + Math.cos(fa) * 0.9);
        palmParts.push(colorize(THREE, frond, fr % 2 ? 0x7FA36B : 0x5E8C54));
      }
    }
    var palmsMesh = new THREE.Mesh(mergeGeos(THREE, palmParts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.85, flatShading: true
    }));
    palmsMesh.castShadow = true;
    worldGroup.add(palmsMesh);

    // Few smooth painterly rocks at BeachMath.OBSTACLES (kind === 'rock')
    var rockParts = [];
    for (var oi = 0; oi < BeachMath.OBSTACLES.length; oi++) {
      var ob = BeachMath.OBSTACLES[oi];
      if (ob.kind !== 'rock') continue;
      var ry = BeachMath.heightAt(ob.x, ob.z);
      var rg = new THREE.DodecahedronGeometry(ob.r * 0.88, 0);
      rg.scale(1.15, 0.68, 1.05);
      rg.translate(ob.x, ry + ob.r * 0.35, ob.z);
      rockParts.push(colorize(THREE, rg, 0x8D8596));
    }
    if (rockParts.length) {
      var rocksMesh = new THREE.Mesh(mergeGeos(THREE, rockParts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.9, flatShading: true
      }));
      rocksMesh.castShadow = true;
      rocksMesh.receiveShadow = true;
      worldGroup.add(rocksMesh);
    }

    var glowRatio = 0;
    var flashTimer = 0;

    function setLanternGlow(ratio) {
      glowRatio = clamp(Number(ratio) || 0, 0, 1);
      treeLight.intensity = 1.6 + glowRatio * 5.2;
      treeGlowMat.opacity = 0.25 + glowRatio * 0.65;
      var sc = 13 + glowRatio * 9;
      treeGlow.scale.set(sc, sc, 1);
      hemiLight.intensity = 0.68 + glowRatio * 0.22;
    }

    function triggerCelebrationFlash(dur) {
      flashTimer = Math.max(flashTimer, dur || 3.5);
    }

    function setLowQuality(low) {
      if (low) sunLight.castShadow = false;
    }

    function update(dt, elapsed) {
      var safeDt = clamp(dt || 0.016, 0.001, 0.08);
      // Gentle boat bob & foam shimmer
      boatMesh.position.y = 0.08 + Math.sin(elapsed * 1.6) * 0.06;
      boatMesh.rotation.z = Math.sin(elapsed * 1.3) * 0.05;
      foamMat.opacity = 0.28 + 0.12 * Math.sin(elapsed * 1.8);
      foamMesh.scale.setScalar(1.0 + 0.008 * Math.sin(elapsed * 1.5));

      // Gentle canopy breathing & celebration golden flash
      canopyMesh.rotation.y = Math.sin(elapsed * 0.45) * 0.025;
      if (flashTimer > 0) {
        flashTimer = Math.max(0, flashTimer - safeDt);
        var pulse = 0.5 + 0.5 * Math.sin(elapsed * 10);
        treeLight.intensity = 6.8 + pulse * 4.5;
        treeGlowMat.opacity = 0.78 + pulse * 0.22;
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
