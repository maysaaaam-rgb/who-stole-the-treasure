/* ═══════════════════════════════════════════════════════════════
   Lantern Island · 5 Chapter 1 Stops (LAYOUT.svg & IDENTITY.md)
   island/lantern/js/ch1_stops.js
   - Exact LAYOUT.svg loop coordinates + 3–5 painterly low-poly props per stop
   - Same character scale as kid avatars (1.55 m humanoids, 1.05 m Flint parrot)
   - AnimationMixer crossfade ready for Mixamo GLBs + gentle living idle fallback
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  // Exact LAYOUT.svg loop order: 1 Captain Billy -> 2 Silver -> 3 Benbow -> 4 Flint -> 5 Keeper at Tree
  var STOP_CONFIGS = [
    { stopNum: 3, loopIdx: 1, id: 'captain', name: "Captain Billy's Dock",    icon: '⚓', model: 'planet/models/char-captain.glb', x:  15.2, z:  15.2, rotY: -0.75, r: 0.95 },
    { stopNum: 2, loopIdx: 2, id: 'cook',    name: "Silver's Kitchen Stall",  icon: '🍳', model: 'planet/models/char-cook.glb',    x:  20.2, z:  -7.4, rotY: -1.80, r: 0.95 },
    { stopNum: 1, loopIdx: 3, id: 'benbow',  name: "Benbow's Campfire",       icon: '🐆', model: 'planet/models/char-benbow.glb',  x:  -1.9, z: -21.4, rotY:  0.15, r: 0.95 },
    { stopNum: 4, loopIdx: 4, id: 'flint',   name: "Flint's Rock Perch",      icon: '🦜', model: 'planet/models/char-flint.glb',   x: -21.4, z:  -1.9, rotY:  1.45, r: 0.90 },
    { stopNum: 5, loopIdx: 5, id: 'keeper',  name: 'The Keeper (Lantern Tree)', icon: '🏮', model: null,                           x:  -3.0, z:   7.4, rotY:  0.30, r: 0.00 }
  ];

  var STOP_COLLIDERS = STOP_CONFIGS
    .filter(function (s) { return s.r > 0; })
    .map(function (s) { return { x: s.x, z: s.z, r: s.r, kind: 'ch1-npc' }; });

  function colorize(geo, hex) {
    var g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    Object.keys(g.attributes).forEach(function (k) {
      if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    });
    var c = new T3.Color(hex);
    var cnt = g.attributes.position.count;
    var arr = new Float32Array(cnt * 3);
    for (var i = 0; i < cnt; i++) {
      arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T3.BufferAttribute(arr, 3));
    return g;
  }

  function merge(list) {
    var u = T3.BufferGeometryUtils || root.BufferGeometryUtils;
    return (u && u.mergeGeometries && list.length > 1) ? u.mergeGeometries(list, false) : list[0];
  }

  // Build 3–5 clean painterly low-poly themed props per stop (strictly outside path)
  function buildStopProps(cfg, BeachMath) {
    var parts = [];
    var px = cfg.x, pz = cfg.z;
    if (cfg.id === 'captain') {
      // Captain Billy's Dock: small dock planks, rowing boat, rope coil, crate
      var dock = new T3.BoxGeometry(2.2, 0.2, 2.8); dock.translate(2.2, 0.35, 1.8);
      var crate = new T3.BoxGeometry(0.75, 0.75, 0.75); crate.translate(1.4, 0.75, 1.0);
      var rope = new T3.TorusGeometry(0.32, 0.09, 6, 10); rope.rotateX(Math.PI * 0.5); rope.translate(2.5, 0.52, 2.3);
      var boat = new T3.CylinderGeometry(0.45, 0.7, 2.1, 6); boat.rotateZ(Math.PI * 0.5); boat.scale(1, 0.5, 1); boat.translate(3.5, 0.15, 2.9);
      parts.push(colorize(dock, 0x8B5E3C), colorize(crate, 0xC99A3B), colorize(rope, 0xE2C99A), colorize(boat, 0x9C6840));
    } else if (cfg.id === 'cook') {
      // Silver's Kitchen Stall: little stall with coral awning, cooking pot, fish crate
      var counter = new T3.BoxGeometry(2.1, 0.95, 1.0); counter.translate(3.0, 0.48, -0.3);
      var p1 = new T3.CylinderGeometry(0.07, 0.08, 2.2, 6); p1.translate(2.1, 1.1, -0.7);
      var p2 = new T3.CylinderGeometry(0.07, 0.08, 2.2, 6); p2.translate(3.9, 1.1, -0.7);
      var awning = new T3.BoxGeometry(2.4, 0.16, 1.5); awning.rotateX(0.22); awning.translate(3.0, 2.25, -0.3);
      var pot = new T3.CylinderGeometry(0.32, 0.28, 0.42, 8); pot.translate(2.6, 1.15, -0.3);
      var fCrate = new T3.BoxGeometry(0.7, 0.55, 0.6); fCrate.translate(3.6, 0.28, 0.6);
      parts.push(colorize(counter, 0x8B5E3C), colorize(p1, 0x744E34), colorize(p2, 0x744E34),
        colorize(awning, 0xF08A5D), colorize(pot, 0x3B2A1A), colorize(fCrate, 0xC99A3B));
    } else if (cfg.id === 'benbow') {
      // Benbow's Campfire: campfire ring, 2 log seats, small canvas tent
      var fire = new T3.ConeGeometry(0.45, 0.85, 6); fire.translate(0, 0.45, -2.2);
      var log1 = new T3.CylinderGeometry(0.22, 0.22, 1.5, 6); log1.rotateZ(Math.PI * 0.5); log1.translate(-1.3, 0.22, -2.2);
      var log2 = new T3.CylinderGeometry(0.22, 0.22, 1.5, 6); log2.rotateZ(Math.PI * 0.5); log2.translate(1.3, 0.22, -2.2);
      var tent = new T3.ConeGeometry(1.55, 1.85, 4); tent.rotateY(Math.PI * 0.25); tent.translate(-2.2, 0.92, -3.5);
      parts.push(colorize(fire, 0xFFC857), colorize(log1, 0x7A5438), colorize(log2, 0x7A5438), colorize(tent, 0xF3E2C0));
    } else if (cfg.id === 'flint') {
      // Flint's Rock Perch: sculpted rocks + driftwood perch facing sunset & Treasure Island
      var r1 = new T3.DodecahedronGeometry(1.15, 0); r1.scale(1.2, 0.75, 1.0); r1.translate(-2.8, 0.55, 0.2);
      var r2 = new T3.DodecahedronGeometry(0.85, 0); r2.translate(-2.0, 0.35, -1.2);
      var perch = new T3.CylinderGeometry(0.11, 0.16, 2.2, 6); perch.rotateZ(0.55); perch.translate(-2.4, 1.25, 0.1);
      parts.push(colorize(r1, 0x8D8596), colorize(r2, 0x7A7385), colorize(perch, 0x9E7B5B));
    } else if (cfg.id === 'keeper') {
      // The Keeper at the Lantern Tree: wooden bench + small lantern stand
      var bench = new T3.BoxGeometry(1.7, 0.16, 0.55); bench.translate(-1.9, 0.52, 0.4);
      var leg1 = new T3.BoxGeometry(0.14, 0.52, 0.48); leg1.translate(-2.55, 0.26, 0.4);
      var leg2 = new T3.BoxGeometry(0.14, 0.52, 0.48); leg2.translate(-1.25, 0.26, 0.4);
      var stand = new T3.CylinderGeometry(0.08, 0.12, 1.5, 6); stand.translate(1.4, 0.75, -0.5);
      parts.push(colorize(bench, 0x8B5E3C), colorize(leg1, 0x6E4A2E), colorize(leg2, 0x6E4A2E), colorize(stand, 0x7A5438));
    }
    if (!parts.length) return null;
    var mesh = new T3.Mesh(merge(parts), new T3.MeshStandardMaterial({
      vertexColors: true, roughness: 0.86, flatShading: true
    }));
    mesh.position.set(px, BeachMath.heightAt(px, pz) - 0.04, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeRingTex() {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 18, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(240, 138, 93, 0.16)');
    g.addColorStop(0.68, 'rgba(240, 138, 93, 0.72)');
    g.addColorStop(0.86, 'rgba(255, 200, 87, 0.92)');
    g.addColorStop(1.0, 'rgba(240, 138, 93, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function loadGLB(url) {
    return new Promise(function (resolve) {
      if (!url || !T3 || !T3.GLTFLoader) { resolve(null); return; }
      new T3.GLTFLoader().load(url, function (gltf) { resolve(gltf || null); }, undefined, function () { resolve(null); });
    });
  }

  function createCh1Stops(scene, BeachMath, opts) {
    opts = opts || {};
    var grade = opts.grade === 3 ? 3 : 4;
    if (root.Ch1Progress && typeof root.Ch1Progress.setActiveGrade === 'function') {
      try { root.Ch1Progress.setActiveGrade(grade); } catch (e) {}
    }

    var group = new T3.Group();
    group.name = 'LanternCh1StopsGroup';
    scene.add(group);

    var ringTex = makeRingTex();
    var ringGeo = new T3.PlaneGeometry(2.1, 2.1);
    var stops = [];

    for (var i = 0; i < STOP_CONFIGS.length; i++) {
      (function (cfg) {
        var y = BeachMath.heightAt(cfg.x, cfg.z);
        var ringMat = new T3.MeshBasicMaterial({
          map: ringTex, color: 0xF08A5D, transparent: true, opacity: 0.65, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
        });
        var ring = new T3.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI * 0.5;
        ring.position.set(cfg.x, y + 0.05, cfg.z);
        ring.renderOrder = 2;
        group.add(ring);

        var propsMesh = buildStopProps(cfg, BeachMath);
        if (propsMesh) group.add(propsMesh);

        var rec = {
          stopNum: cfg.stopNum, loopIdx: cfg.loopIdx, id: cfg.id, name: cfg.name, icon: cfg.icon,
          x: cfg.x, y: y, z: cfg.z, ring: ring, ringMat: ringMat, mesh: null, baseRotY: cfg.rotY || 0
        };
        stops.push(rec);

        if (cfg.model) {
          loadGLB(cfg.model).then(function (gltf) {
            if (!gltf || !gltf.scene) return;
            var obj = gltf.scene;
            obj.updateMatrixWorld(true);
            var box = new T3.Box3().setFromObject(obj);
            var sz = new T3.Vector3(), ctr = new T3.Vector3();
            box.getSize(sz); box.getCenter(ctr);
            // Same character scale as kid avatars (1.55 m)
            var targetH = cfg.id === 'flint' ? 1.05 : 1.55;
            var sc = targetH / Math.max(sz.y, 0.01);
            obj.scale.setScalar(sc);
            obj.position.set(-ctr.x * sc, -box.min.y * sc, -ctr.z * sc);
            obj.traverse(function (o) {
              if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
            });
            var wrap = new T3.Group();
            wrap.add(obj);
            wrap.position.set(cfg.x, y, cfg.z);
            wrap.rotation.y = cfg.rotY || 0;
            group.add(wrap);
            rec.mesh = wrap;
            rec.hasRiggedClips = !!(gltf.animations && gltf.animations.length);
            if (rec.hasRiggedClips && T3.AnimationMixer) {
              rec.mixer = new T3.AnimationMixer(obj);
              rec.clips = {};
              for (var ci = 0; ci < gltf.animations.length; ci++) {
                var cl = gltf.animations[ci];
                var n = String(cl.name || '').toLowerCase();
                if (n.indexOf('idle') >= 0) rec.clips.idle = rec.mixer.clipAction(cl);
                else if (n.indexOf('wave') >= 0) rec.clips.wave = rec.mixer.clipAction(cl);
                else if (n.indexOf('talk') >= 0) rec.clips.talk = rec.mixer.clipAction(cl);
                else if (n.indexOf('cheer') >= 0) rec.clips.cheer = rec.mixer.clipAction(cl);
              }
              if (!rec.clips.idle) rec.clips.idle = rec.mixer.clipAction(gltf.animations[0]);
              rec.activeAction = rec.clips.idle;
              rec.activeAction.play();
            }
          });
        }
      })(STOP_CONFIGS[i]);
    }

    function getMapPieceCount() {
      return (root.Ch1Progress && root.Ch1Progress.getStampCount) ? root.Ch1Progress.getStampCount(grade) : 0;
    }

    function isStopDone(stopNum) {
      return (root.Ch1Progress && root.Ch1Progress.getClueStars) ? root.Ch1Progress.getClueStars(grade, stopNum) > 0 : false;
    }

    function openStop(stopNum) {
      if (!root.Chapter1 || typeof root.Chapter1.openClue !== 'function') return false;
      if (root.Ch1Progress && root.Ch1Progress.setActiveGrade) {
        try { root.Ch1Progress.setActiveGrade(grade); } catch (e) {}
      }
      root.Chapter1.openClue(stopNum, 'easy');
      return true;
    }

    function getNearestStop(px, pz, maxDist) {
      var best = null, bestD = maxDist || 2.65;
      for (var i = 0; i < stops.length; i++) {
        var st = stops[i];
        var d = Math.hypot(px - st.x, pz - st.z);
        if (d < bestD) { bestD = d; best = st; }
      }
      return best;
    }

    function update(dt, elapsed, playerPos) {
      var safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.08);
      for (var i = 0; i < stops.length; i++) {
        var st = stops[i];
        var done = isStopDone(st.stopNum);
        if (st.mixer) st.mixer.update(safeDt);
        if (st.mesh) {
          var near = false;
          var targetYaw = st.baseRotY || 0;
          if (playerPos) {
            var dx = playerPos.x - st.x, dz = playerPos.z - st.z;
            var d = Math.hypot(dx, dz);
            if (d < 6.0) {
              targetYaw = Math.atan2(dx, dz);
              if (d < 3.6) near = true;
            }
          }
          var diff = targetYaw - st.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          st.mesh.rotation.y += diff * (1 - Math.exp(-5.0 * safeDt));

          var breath = Math.sin(elapsed * 2.2 + i * 1.3);
          var waveHop = near ? Math.abs(Math.sin(elapsed * 6.0 + i)) * 0.07 : 0;
          st.mesh.position.y = st.y + breath * 0.02 + waveHop;
          st.mesh.scale.set(1 + breath * 0.012, 1 + breath * 0.018, 1 + breath * 0.012);
          st.mesh.rotation.z = near ? Math.sin(elapsed * 7.5 + i) * 0.07 : 0;
        }
        if (st.ring && st.ringMat) {
          var pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.8 + i);
          st.ringMat.color.setHex(done ? 0x7FA36B : 0xF08A5D);
          st.ringMat.opacity = done ? 0.32 : (0.42 + pulse * 0.34);
          st.ring.scale.setScalar(done ? 0.88 : (0.94 + pulse * 0.14));
        }
      }
    }

    return {
      stops: stops, grade: grade, openStop: openStop, isStopDone: isStopDone,
      getMapPieceCount: getMapPieceCount, getNearestStop: getNearestStop, update: update,
      getState: function () { return { grade: grade, mapPieces: getMapPieceCount(), total: stops.length }; }
    };
  }

  root.LanternCh1Stops = { createCh1Stops: createCh1Stops, STOP_CONFIGS: STOP_CONFIGS, STOP_COLLIDERS: STOP_COLLIDERS };
})(window);
