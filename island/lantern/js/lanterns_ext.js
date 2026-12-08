/* ═══════════════════════════════════════════════════════════════
   Lantern Island · 10-Lantern Wrapper + Flying Lanterns into Lantern Tree
   island/lantern/js/lanterns_ext.js (Zero Edits to quest.js)
   - Places ALL 10 lanterns at exact LAYOUT.svg coordinates (BeachMath.LANTERN_COORDS)
   - Each lit lantern launches a glowing amber lantern along an arc into The Lantern Tree!
   - Smooth camera occlusion fade (0.24 opacity) for blocking posts & NPCs
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  function colorizeGeo(geo, hex) {
    var g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (g.attributes.uv) g.deleteAttribute('uv');
    var c = new T3.Color(hex);
    var cnt = g.attributes.position.count;
    var arr = new Float32Array(cnt * 3);
    for (var i = 0; i < cnt; i++) {
      arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T3.BufferAttribute(arr, 3));
    return g;
  }

  function buildPostGeo() {
    var parts = [];
    var stone = new T3.CylinderGeometry(0.28, 0.36, 0.22, 8);
    stone.translate(0, 0.08, 0);
    parts.push(colorizeGeo(stone, 0x8d8596));
    var post = new T3.CylinderGeometry(0.085, 0.115, 2.05, 8);
    post.translate(0, 1.05, 0);
    parts.push(colorizeGeo(post, 0x8b5e3c));
    var arm = new T3.BoxGeometry(0.62, 0.1, 0.1);
    arm.translate(0.26, 2.02, 0);
    parts.push(colorizeGeo(arm, 0x7c5538));
    var cap = new T3.ConeGeometry(0.27, 0.2, 6);
    cap.translate(0.48, 1.76, 0);
    parts.push(colorizeGeo(cap, 0x3b2a1a));
    var bot = new T3.CylinderGeometry(0.21, 0.17, 0.09, 6);
    bot.translate(0.48, 1.24, 0);
    parts.push(colorizeGeo(bot, 0x3b2a1a));
    var utils = T3.BufferGeometryUtils || root.BufferGeometryUtils;
    var merged = (utils && utils.mergeGeometries) ? utils.mergeGeometries(parts, false) : parts[0];
    merged.computeVertexNormals();
    return merged;
  }

  function makeGlowTex(inner, mid, outer) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(0.75, outer);
    g.addColorStop(1.0, 'rgba(255,200,87,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function makePillarTex() {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0.0,  'rgba(255, 240, 180, 0.0)');
    g.addColorStop(0.10, 'rgba(255, 200, 87, 0.50)');
    g.addColorStop(0.45, 'rgba(244, 184, 96, 0.24)');
    g.addColorStop(1.0,  'rgba(244, 184, 96, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function wrapQuestWith10Lanterns(baseQuest, scene, BeachMath, grade, world) {
    if (!baseQuest || !root.LanternQuest || !root.LanternQuest.GRADE_CLUES) return baseQuest;
    var clues = root.LanternQuest.GRADE_CLUES[grade === 3 ? 3 : 4] || [];
    var spots = BeachMath.LANTERN_COORDS || [];
    if (clues.length < 10 || spots.length < 10) return baseQuest;

    var extGroup = new T3.Group();
    extGroup.name = 'LanternQuest10RoundIsland';
    scene.add(extGroup);

    // Reposition baseQuest.lanterns[0..4] cleanly onto the round island loop path (without editing quest.js!)
    for (var b = 0; b < Math.min(5, baseQuest.lanterns.length); b++) {
      var bL = baseQuest.lanterns[b];
      var bs = spots[b];
      var by = BeachMath.heightAt(bs.x, bs.z);
      bL.id = bs.id;
      bL.name = bs.name;
      bL.x = bs.x;
      bL.y = by;
      bL.z = bs.z;
      bL.rotY = bs.rotY;
      if (bL.group) {
        bL.group.position.set(bs.x, by, bs.z);
        bL.group.rotation.y = bs.rotY;
      }
      if (bL.ring) {
        bL.ring.position.set(bs.x, by + 0.05, bs.z);
      }
    }

    var postGeo = buildPostGeo();
    var postMat = new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, flatShading: true });
    var glassGeo = new T3.CylinderGeometry(0.155, 0.135, 0.36, 6);
    var haloTex = makeGlowTex('rgba(255,252,224,0.98)', 'rgba(255,200,87,0.58)', 'rgba(244,184,96,0.16)');
    var ringGeo = new T3.PlaneGeometry(2.1, 2.1);
    var hitGeo = new T3.CylinderGeometry(0.75, 0.85, 2.5, 8);
    var hitMat = new T3.MeshBasicMaterial({ visible: false });

    var extraLanterns = [];
    var extraHits = [];

    for (var i = 5; i < 10; i++) {
      var spot = spots[i];
      var clue = clues[i];
      var y = BeachMath.heightAt(spot.x, spot.z);

      var g = new T3.Group();
      g.position.set(spot.x, y, spot.z);
      g.rotation.y = spot.rotY;
      g.userData.lanternIndex = i;

      var postMesh = new T3.Mesh(postGeo, postMat);
      postMesh.castShadow = true;
      postMesh.receiveShadow = true;
      postMesh.userData.lanternIndex = i;
      g.add(postMesh);

      var glassMat = new T3.MeshStandardMaterial({
        color: 0x7b88a8,
        emissive: new T3.Color(0x5B5F97),
        emissiveIntensity: 0.42,
        roughness: 0.25
      });
      var glassMesh = new T3.Mesh(glassGeo, glassMat);
      glassMesh.position.set(0.48, 1.45, 0);
      glassMesh.userData.lanternIndex = i;
      g.add(glassMesh);

      var haloMat = new T3.SpriteMaterial({
        map: haloTex, color: 0xFFC857, transparent: true, opacity: 0.0, blending: T3.AdditiveBlending, depthWrite: false
      });
      var halo = new T3.Sprite(haloMat);
      halo.position.set(0.48, 1.45, 0);
      halo.scale.set(2.3, 2.3, 1);
      g.add(halo);

      var ptLight = new T3.PointLight(0xFFC857, 0.0, 14.0, 1.5);
      ptLight.position.set(0.48, 1.45, 0);
      g.add(ptLight);

      var hitMesh = new T3.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0.24, 1.2, 0);
      hitMesh.userData.lanternIndex = i;
      g.add(hitMesh);
      extraHits.push(hitMesh);

      var ringMat = new T3.MeshBasicMaterial({
        map: haloTex, color: 0xFFC857, transparent: true, opacity: 0.58, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      var ring = new T3.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(spot.x, y + 0.05, spot.z);
      ring.renderOrder = 2;
      extGroup.add(ring);
      extGroup.add(g);

      extraLanterns.push({
        index: i, id: spot.id, name: spot.name, x: spot.x, y: y, z: spot.z, rotY: spot.rotY,
        clue: clue, lit: false, litProgress: 0, phase: i * 1.13 + 0.4,
        group: g, glassMat: glassMat, halo: halo, haloMat: haloMat, light: ptLight, ring: ring, ringMat: ringMat
      });
    }

    var allLanterns = baseQuest.lanterns.concat(extraLanterns);

    // Soft light pillars + per-lantern fade materials + flying tree-lantern orbs!
    var pillarTex = makePillarTex();
    var pillarGeo = new T3.CylinderGeometry(0.16, 0.52, 9.5, 10, 1, true);
    pillarGeo.translate(0, 4.75, 0);
    var flyOrbGeo = new T3.OctahedronGeometry(0.32, 1);
    var flyLanterns = [];

    // 1-draw-call 3D Golden Celebration Spark Pool (erupts when any lantern lights!)
    var SPARK_N = 48;
    var sparkPos = new Float32Array(SPARK_N * 3);
    var sparkVel = new Float32Array(SPARK_N * 3);
    var sparkLife = new Float32Array(SPARK_N);
    var sparkGeo = new T3.BufferGeometry();
    sparkGeo.setAttribute('position', new T3.BufferAttribute(sparkPos, 3));
    var sparkMat = new T3.PointsMaterial({
      map: haloTex,
      color: 0xFFE07A,
      size: 0.72,
      transparent: true,
      opacity: 0.0,
      blending: T3.AdditiveBlending,
      depthWrite: false
    });
    var sparkPts = new T3.Points(sparkGeo, sparkMat);
    sparkPts.frustumCulled = false;
    sparkPts.visible = false;
    extGroup.add(sparkPts);

    function triggerLanternBurst(x, y, z) {
      sparkPts.visible = true;
      sparkMat.opacity = 0.96;
      for (var s = 0; s < SPARK_N; s++) {
        var ang = (s / SPARK_N) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        var spd = 1.6 + Math.random() * 2.8;
        sparkPos[s * 3] = x + (Math.random() - 0.5) * 0.25;
        sparkPos[s * 3 + 1] = y + (Math.random() - 0.5) * 0.25;
        sparkPos[s * 3 + 2] = z + (Math.random() - 0.5) * 0.25;
        sparkVel[s * 3] = Math.cos(ang) * spd;
        sparkVel[s * 3 + 1] = 2.6 + Math.random() * 3.4;
        sparkVel[s * 3 + 2] = Math.sin(ang) * spd;
        sparkLife[s] = 0.85 + Math.random() * 0.55;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    }

    for (var pi = 0; pi < allLanterns.length; pi++) {
      var Ln = allLanterns[pi];
      var pMat = new T3.MeshBasicMaterial({
        map: pillarTex, color: 0xFFC857, transparent: true, opacity: 0.0,
        blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide
      });
      var pillar = new T3.Mesh(pillarGeo, pMat);
      var rot = Ln.rotY || 0;
      pillar.position.set(Ln.x + Math.cos(rot) * 0.48, Ln.y + 1.35, Ln.z - Math.sin(rot) * 0.48);
      pillar.visible = false;
      pillar.renderOrder = 3;
      extGroup.add(pillar);
      Ln._pillar = pillar;
      Ln._pillarMat = pMat;
      Ln._pillarLit = 0;

      // Clone post/glass materials for individual camera-occlusion fading
      Ln._fadeMats = [];
      Ln._fadeAlpha = 1.0;
      if (Ln.group && typeof Ln.group.traverse === 'function') {
        Ln.group.traverse(function (obj) {
          if (!obj.isMesh || !obj.material || obj.material.visible === false) return;
          if (obj.material === Ln.ringMat) return;
          var cloned = obj.material.clone();
          cloned.transparent = true;
          cloned.opacity = 1.0;
          obj.material = cloned;
          Ln._fadeMats.push(cloned);
          if (obj.geometry && obj.geometry.type === 'CylinderGeometry' && Ln.glassMat && cloned.emissive) {
            Ln.glassMat = cloned;
          }
        });
      }
    }

    function launchLanternToTree(idx) {
      var L = allLanterns[idx];
      if (!L || L._launchedToTree) return;
      L._launchedToTree = true;
      var target = (world && typeof world.getTreeBranchPos === 'function')
        ? world.getTreeBranchPos(idx)
        : { x: Math.cos(idx * 0.62) * 3.5, y: 9.8, z: Math.sin(idx * 0.62) * 3.5 };
      var orbGroup = new T3.Group();
      var orbMat = new T3.MeshBasicMaterial({ color: 0xFFE699 });
      var orb = new T3.Mesh(flyOrbGeo, orbMat);
      var glow = new T3.Sprite(new T3.SpriteMaterial({
        map: haloTex, color: 0xFFC857, transparent: true, opacity: 0.9, blending: T3.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(2.2, 2.2, 1);
      orbGroup.add(orb, glow);
      orbGroup.position.set(L.x, L.y + 1.6, L.z);
      extGroup.add(orbGroup);
      flyLanterns.push({
        group: orbGroup,
        sx: L.x, sy: L.y + 1.6, sz: L.z,
        tx: target.x, ty: target.y, tz: target.z,
        t: 0, phase: idx * 0.9
      });
    }

    function updateCameraOcclusion(camPos, playerPos, dt, extraOccluders) {
      if (!camPos || !playerPos) return;
      var safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.08);
      var ax = camPos.x, az = camPos.z, bx = playerPos.x, bz = playerPos.z;
      var vx = bx - ax, vz = bz - az;
      var lenSq = vx * vx + vz * vz;
      if (lenSq < 0.05) return;
      var segLen = Math.sqrt(lenSq);
      var lerpA = 1 - Math.exp(-10.0 * safeDt);

      function fadeTarget(x, z, mats, currentAlpha, radiusBoost) {
        var wx = x - ax, wz = z - az;
        var t = (wx * vx + wz * vz) / lenSq;
        var blocking = false;
        if (t > 0.03 && t < 0.96) {
          var perpDist = Math.hypot(x - (ax + vx * t), z - (az + vz * t));
          var threshold = ((t * segLen) < 3.0 ? 1.55 : 1.22) + (radiusBoost || 0);
          if (perpDist < threshold) blocking = true;
        }
        var nextAlpha = currentAlpha + ((blocking ? 0.24 : 1.0) - currentAlpha) * lerpA;
        for (var m = 0; m < mats.length; m++) {
          mats[m].opacity = nextAlpha;
          mats[m].depthWrite = nextAlpha > 0.65;
        }
        return nextAlpha;
      }

      for (var i = 0; i < allLanterns.length; i++) {
        var L = allLanterns[i];
        if (!L._fadeMats || !L._fadeMats.length) continue;
        L._fadeAlpha = fadeTarget(L.x, L.z, L._fadeMats, L._fadeAlpha, 0.05);
      }
      if (extraOccluders && extraOccluders.length) {
        for (var j = 0; j < extraOccluders.length; j++) {
          var oc = extraOccluders[j];
          if (!oc || !oc.mesh) continue;
          if (!oc._fadeMats) {
            oc._fadeMats = [];
            oc._fadeAlpha = 1.0;
            oc.mesh.traverse(function (o) {
              if (!o.isMesh || !o.material || o.material.visible === false) return;
              var cl = o.material.clone();
              cl.transparent = true;
              cl.opacity = 1.0;
              o.material = cl;
              oc._fadeMats.push(cl);
            });
          }
          if (oc._fadeMats.length) {
            oc._fadeAlpha = fadeTarget(oc.x, oc.z, oc._fadeMats, oc._fadeAlpha, oc.r || 0.35);
          }
        }
      }
    }

    function boostLanternGlow(idx) {
      var L = allLanterns[idx];
      if (!L) return;
      L._spokenBoost = true;
      if (L.light) L.light.intensity = Math.max(L.light.intensity || 0, 4.4);
      if (L.halo) L.halo.scale.set(2.9, 2.9, 1);
      if (L._pillarMat) L._pillarMat.opacity = 0.62;
    }

    function countLit() {
      var n = 0;
      for (var i = 0; i < allLanterns.length; i++) if (allLanterns[i].lit) n++;
      return n;
    }

    function lightLantern(idx) {
      var res;
      if (idx < 5) {
        var r0 = baseQuest.lightLantern(idx);
        var lc = countLit();
        res = { litCount: lc, total: allLanterns.length, ratio: lc / allLanterns.length, allLit: lc >= allLanterns.length, newlyLit: r0.newlyLit, lantern: r0.lantern };
      } else {
        var L = allLanterns[idx];
        var newlyLit = L && !L.lit;
        if (newlyLit) {
          L.lit = true;
          L.glassMat.color.setHex(0xFFF5C0);
          L.glassMat.emissive.setHex(0xFFC857);
          L.glassMat.emissiveIntensity = 1.45;
          L.ringMat.color.setHex(0xFFC857);
        }
        var lc2 = countLit();
        if (lc2 >= allLanterns.length && typeof baseQuest.triggerFireworks === 'function') baseQuest.triggerFireworks();
        res = { litCount: lc2, total: allLanterns.length, ratio: lc2 / allLanterns.length, allLit: lc2 >= allLanterns.length, newlyLit: newlyLit, lantern: L };
      }
      launchLanternToTree(idx);
      var litL = allLanterns[idx];
      if (litL) {
        litL._bounceT = 1.0;
        var rotL = litL.rotY || 0;
        triggerLanternBurst(litL.x + Math.cos(rotL) * 0.48, litL.y + 1.55, litL.z - Math.sin(rotL) * 0.48);
      }
      return res;
    }

    return {
      grade: baseQuest.grade,
      lanterns: allLanterns,
      getLanternWorldGlowPos: baseQuest.getLanternWorldGlowPos,
      findLanternByRay: function (raycaster) {
        var bHit = baseQuest.findLanternByRay(raycaster);
        if (bHit) return bHit;
        var hits = raycaster.intersectObjects(extraHits, false);
        return hits.length ? (allLanterns[hits[0].object.userData.lanternIndex] || null) : null;
      },
      checkProximity: function (px, pz, maxDist) {
        var threshold = maxDist || 2.35;
        var best = null, bestD = threshold;
        for (var i = 0; i < allLanterns.length; i++) {
          var L = allLanterns[i];
          if (L.lit) continue;
          var d = Math.hypot(px - L.x, pz - L.z);
          if (d < bestD) { bestD = d; best = L; }
        }
        return best;
      },
      getNearestUnlit: function (px, pz) {
        var best = null, bestD = Infinity;
        for (var i = 0; i < allLanterns.length; i++) {
          var L = allLanterns[i];
          if (L.lit) continue;
          var d = Math.hypot(px - L.x, pz - L.z);
          if (d < bestD) { bestD = d; best = L; }
        }
        return best;
      },
      lightLantern: lightLantern,
      triggerFireworks: function () { if (baseQuest.triggerFireworks) baseQuest.triggerFireworks(); },
      reset: function () {
        baseQuest.reset();
        for (var i = 0; i < extraLanterns.length; i++) {
          var L = extraLanterns[i];
          L.lit = false; L.litProgress = 0;
          L.glassMat.color.setHex(0x7b88a8);
          L.glassMat.emissive.setHex(0x5B5F97);
          L.glassMat.emissiveIntensity = 0.42;
          L.haloMat.opacity = 0; L.light.intensity = 0;
        }
        for (var p = 0; p < allLanterns.length; p++) {
          var Lp = allLanterns[p];
          Lp._pillarLit = 0; Lp._launchedToTree = false; Lp._spokenBoost = false;
          if (Lp._pillar) Lp._pillar.visible = false;
          if (Lp._pillarMat) Lp._pillarMat.opacity = 0;
        }
        for (var f = 0; f < flyLanterns.length; f++) {
          extGroup.remove(flyLanterns[f].group);
        }
        flyLanterns.length = 0;
      },
      updateCameraOcclusion: updateCameraOcclusion,
      boostLanternGlow: boostLanternGlow,
      update: function (dt, elapsed) {
        baseQuest.update(dt, elapsed);
        var safeDt = Math.min(Math.max(dt || 0, 0), 0.06);
        for (var i = 0; i < extraLanterns.length; i++) {
          var L = extraLanterns[i];
          if (L.lit) {
            L.litProgress = Math.min(1, L.litProgress + safeDt * 2.6);
            var flick = 1.0 + Math.sin(elapsed * 7.2 + L.phase) * 0.08;
            L.light.intensity = 3.15 * L.litProgress * flick;
            L.haloMat.opacity = 0.78 * L.litProgress;
            L.ringMat.opacity = 0.34 * L.litProgress;
          } else {
            var pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.9 + L.phase);
            L.ring.scale.setScalar(0.9 + pulse * 0.2);
            L.ringMat.opacity = 0.42 + pulse * 0.34;
          }
        }
        for (var k = 0; k < allLanterns.length; k++) {
          var Lk = allLanterns[k];
          if (Lk._bounceT > 0 && Lk.group) {
            Lk._bounceT = Math.max(0, Lk._bounceT - safeDt * 1.9);
            var bt = 1.0 - Lk._bounceT;
            var damp = Math.exp(-bt * 4.2);
            var sy = 1.0 + Math.sin(bt * Math.PI * 3.0) * 0.24 * damp;
            var sxz = 1.0 - (sy - 1.0) * 0.45;
            Lk.group.scale.set(sxz, sy, sxz);
            if (Lk._bounceT === 0) Lk.group.scale.set(1, 1, 1);
          }
          if (!Lk._pillar || !Lk._pillarMat) continue;
          if (Lk.lit) {
            Lk._pillar.visible = true;
            Lk._pillarLit = Math.min(1, (Lk._pillarLit || 0) + safeDt * 1.15);
            Lk._pillarMat.opacity = 0.40 * Lk._pillarLit * (0.88 + 0.12 * Math.sin(elapsed * 1.7 + k));
            Lk._pillar.scale.set(1.0, 0.25 + 0.75 * Lk._pillarLit, 1.0);
          }
        }
        // Update 3D golden lantern burst sparks
        if (sparkPts.visible) {
          var aliveAny = false;
          var maxLife = 0;
          for (var si = 0; si < SPARK_N; si++) {
            if (sparkLife[si] > 0) {
              aliveAny = true;
              sparkLife[si] = Math.max(0, sparkLife[si] - safeDt);
              if (sparkLife[si] > maxLife) maxLife = sparkLife[si];
              sparkVel[si * 3 + 1] -= 5.8 * safeDt;
              sparkPos[si * 3] += sparkVel[si * 3] * safeDt;
              sparkPos[si * 3 + 1] += sparkVel[si * 3 + 1] * safeDt;
              sparkPos[si * 3 + 2] += sparkVel[si * 3 + 2] * safeDt;
            } else {
              sparkPos[si * 3 + 1] = -99;
            }
          }
          sparkGeo.attributes.position.needsUpdate = true;
          sparkMat.opacity = Math.min(0.95, maxLife * 1.15);
          if (!aliveAny) sparkPts.visible = false;
        }
        // Animate flying lanterns along graceful golden arc up into The Lantern Tree branches!
        for (var f = 0; f < flyLanterns.length; f++) {
          var fl = flyLanterns[f];
          if (fl.t < 1.0) {
            fl.t = Math.min(1.0, fl.t + safeDt * 0.52);
            var u = fl.t * fl.t * (3 - 2 * fl.t);
            var arcY = Math.sin(u * Math.PI) * 5.2;
            fl.group.position.set(
              fl.sx + (fl.tx - fl.sx) * u,
              fl.sy + (fl.ty - fl.sy) * u + arcY,
              fl.sz + (fl.tz - fl.sz) * u
            );
          } else {
            // Gently sway hanging from the Lantern Tree branch
            fl.group.position.set(
              fl.tx + Math.sin(elapsed * 1.5 + fl.phase) * 0.12,
              fl.ty + Math.cos(elapsed * 1.8 + fl.phase) * 0.08,
              fl.tz
            );
          }
        }
      },
      getState: function () {
        var lc = countLit();
        return {
          grade: baseQuest.grade,
          litCount: lc,
          total: allLanterns.length,
          ratio: lc / allLanterns.length,
          allLit: lc >= allLanterns.length,
          lanterns: allLanterns.map(function (L) {
            return { index: L.index, id: L.id, name: L.name, x: L.x, y: L.y, z: L.z, lit: L.lit, answer: L.clue.answer };
          })
        };
      }
    };
  }

  root.LanternExt = { wrapQuestWith10Lanterns: wrapQuestWith10Lanterns };
})(window);
