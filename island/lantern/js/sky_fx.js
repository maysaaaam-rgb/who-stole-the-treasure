/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Golden-Hour SkyFX (Lantern Tree, Western Treasure Island,
   Fake God Rays, Instanced Motes / Flowers / Moths, Wind Ribbons & Seabirds)
   island/lantern/js/sky_fx.js
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  function makeRadialTex(stops) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function makeRayTex() {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, 'rgba(255, 226, 150, 0.34)');
    g.addColorStop(0.5, 'rgba(244, 184, 96, 0.14)');
    g.addColorStop(1.0, 'rgba(244, 184, 96, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function makeRibbonTex() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 32;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, 'rgba(255, 245, 221, 0.0)');
    g.addColorStop(0.3, 'rgba(255, 245, 221, 0.32)');
    g.addColorStop(0.7, 'rgba(252, 214, 168, 0.24)');
    g.addColorStop(1.0, 'rgba(255, 245, 221, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 10, 256, 12);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function createSkyFX(scene, BeachMath) {
    var fxGroup = new T3.Group();
    fxGroup.name = 'LanternGoldenHourFX';
    scene.add(fxGroup);

    var warmGlowTex = makeRadialTex([
      [0.0, 'rgba(255, 252, 224, 0.96)'],
      [0.28, 'rgba(255, 200, 87, 0.58)'],
      [0.65, 'rgba(244, 184, 96, 0.18)'],
      [1.0, 'rgba(244, 184, 96, 0.0)']
    ]);
    var poolTex = makeRadialTex([
      [0.0, 'rgba(255, 200, 87, 0.48)'],
      [0.5, 'rgba(244, 184, 96, 0.20)'],
      [1.0, 'rgba(244, 184, 96, 0.0)']
    ]);
    var rayTex = makeRayTex();
    var ribbonTex = makeRibbonTex();

    // 1. Glow on Benbow's Campfire (-1.9, y+0.6, -23.6)
    var campY = BeachMath.heightAt(-1.9, -23.6);
    var campGlowMat = new T3.SpriteMaterial({
      map: warmGlowTex, color: 0xFFC857, transparent: true, opacity: 0.72, blending: T3.AdditiveBlending, depthWrite: false
    });
    var campGlow = new T3.Sprite(campGlowMat);
    campGlow.position.set(-1.9, campY + 0.75, -23.6);
    campGlow.scale.set(3.2, 3.2, 1);
    fxGroup.add(campGlow);

    // 2. Fake Golden-Hour God Rays slanting from the western sun (-X)
    var godRays = [];
    var rayGeo = new T3.PlaneGeometry(8.5, 36);
    var rayCfgs = [
      { x: -64, y: 14, z: -12, rz: 0.48, ry: Math.PI * 0.5, op: 0.22 },
      { x: -68, y: 15, z:   0, rz: 0.40, ry: Math.PI * 0.5, op: 0.26 },
      { x: -64, y: 13, z:  12, rz: 0.52, ry: Math.PI * 0.5, op: 0.20 }
    ];
    for (var ri = 0; ri < rayCfgs.length; ri++) {
      var rc = rayCfgs[ri];
      var rMat = new T3.MeshBasicMaterial({
        map: rayTex, color: 0xFCD6A8, transparent: true, opacity: rc.op,
        blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, fog: false
      });
      var rMesh = new T3.Mesh(rayGeo, rMat);
      rMesh.position.set(rc.x, rc.y, rc.z);
      rMesh.rotation.set(0, rc.ry, rc.rz);
      fxGroup.add(rMesh);
      godRays.push({ mat: rMat, baseOp: rc.op, phase: ri * 1.9 });
    }

    // 3. Treasure Island soft silhouette on the WESTERN horizon under the sun (-88, 0, 0)
    var horizonIsland = new T3.Group();
    horizonIsland.position.set(-88, -0.4, 0);
    var hiMat = new T3.MeshBasicMaterial({ color: 0x0F5257, transparent: true, opacity: 0.34, fog: false });
    var peak1 = new T3.Mesh(new T3.ConeGeometry(13, 12, 7), hiMat); peak1.position.set(0, 5.6, 0);
    var peak2 = new T3.Mesh(new T3.ConeGeometry(9.5, 8.0, 7), hiMat); peak2.position.set(1.5, 3.8, -10.5);
    var peak3 = new T3.Mesh(new T3.ConeGeometry(8.5, 6.6, 6), hiMat); peak3.position.set(2.0, 3.1, 10.2);
    var hiRimMat = new T3.SpriteMaterial({
      map: warmGlowTex, color: 0xFCD6A8, transparent: true, opacity: 0.22, blending: T3.AdditiveBlending, depthWrite: false, fog: false
    });
    var hiRim = new T3.Sprite(hiRimMat);
    hiRim.position.set(2, 6.2, 0);
    hiRim.scale.set(30, 14, 1);
    horizonIsland.add(peak1, peak2, peak3, hiRim);
    fxGroup.add(horizonIsland);

    // 4. Warm amber ground pools per lit lantern
    var lanternPools = [];
    var poolGeo = new T3.PlaneGeometry(5.2, 5.2);
    poolGeo.rotateX(-Math.PI * 0.5);

    // 5. Instanced floating light motes (1 draw call total)
    var MOTE_COUNT = 60;
    var moteInst = new T3.InstancedMesh(
      new T3.OctahedronGeometry(0.065, 0),
      new T3.MeshBasicMaterial({ color: 0xFFC857, transparent: true, opacity: 0.86, blending: T3.AdditiveBlending, depthWrite: false }),
      MOTE_COUNT
    );
    moteInst.frustumCulled = false;
    fxGroup.add(moteInst);
    var moteSeeds = [];
    for (var mi = 0; mi < MOTE_COUNT; mi++) {
      moteSeeds.push({ lanternIdx: mi % 10, ang: (mi * 2.399) % (Math.PI * 2), rad: 0.28 + (mi % 7) * 0.14, speed: 0.45 + (mi % 5) * 0.14, phase: (mi * 0.37) % 1.0 });
    }

    // 6. Instanced Coral & Gold Flowers blooming at >= 5 lanterns (1 draw call)
    var FLOWER_COUNT = 36;
    var flowerGeo = new T3.ConeGeometry(0.16, 0.22, 5);
    flowerGeo.rotateX(Math.PI); flowerGeo.translate(0, 0.16, 0);
    var flowerInst = new T3.InstancedMesh(flowerGeo, new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }), FLOWER_COUNT);
    flowerInst.frustumCulled = false;
    var flowerPalette = [0xF08A5D, 0xFFC857, 0xFCD6A8, 0xF4B860];
    var flowerSpots = [];
    var tmpCol = new T3.Color();
    for (var fi = 0; fi < FLOWER_COUNT; fi++) {
      var fa = (fi / FLOWER_COUNT) * Math.PI * 2 + 0.2;
      var fr = 6.5 + (fi % 5) * 1.9;
      var fx = Math.cos(fa) * fr, fz = Math.sin(fa) * fr;
      flowerSpots.push({ x: fx, y: BeachMath.heightAt(fx, fz), z: fz, phase: fi * 0.7 });
      tmpCol.setHex(flowerPalette[fi % flowerPalette.length]);
      flowerInst.setColorAt(fi, tmpCol);
    }
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    fxGroup.add(flowerInst);

    // 7. Instanced Glowing Moths at 10/10 lanterns (1 draw call)
    var MOTH_COUNT = 20;
    var mothInst = new T3.InstancedMesh(
      new T3.PlaneGeometry(0.18, 0.12),
      new T3.MeshBasicMaterial({ color: 0xFFF2B2, transparent: true, opacity: 0.9, blending: T3.AdditiveBlending, side: T3.DoubleSide, depthWrite: false }),
      MOTH_COUNT
    );
    mothInst.frustumCulled = false;
    fxGroup.add(mothInst);

    // 8. 3 Soft Wind Ribbons drifting gently across the island
    var windRibbons = [];
    var ribGeo = new T3.PlaneGeometry(6.5, 0.42, 8, 1);
    for (var wi = 0; wi < 3; wi++) {
      var wMesh = new T3.Mesh(ribGeo, new T3.MeshBasicMaterial({
        map: ribbonTex, color: 0xFFF5DD, transparent: true, opacity: 0.22, blending: T3.AdditiveBlending, side: T3.DoubleSide, depthWrite: false
      }));
      wMesh.position.set(-20 + wi * 18, 4.2 + wi * 1.2, -8 + wi * 8);
      fxGroup.add(wMesh);
      windRibbons.push({ mesh: wMesh, baseY: 4.2 + wi * 1.2, baseZ: -8 + wi * 8, speed: 1.45 + wi * 0.3, phase: wi * 2.1 });
    }

    // 9. Small Flock of 5 Seabirds gliding across the golden sky
    var birdGroup = new T3.Group();
    var wingGeo = new T3.BufferGeometry();
    wingGeo.setAttribute('position', new T3.BufferAttribute(new Float32Array([
      -0.45, 0.08, 0,  0, 0, -0.14,  0, 0, 0.14,
       0.45, 0.08, 0,  0, 0,  0.14,  0, 0, -0.14
    ]), 3));
    wingGeo.computeVertexNormals();
    var birdMat = new T3.MeshBasicMaterial({ color: 0x3B2A1A, side: T3.DoubleSide });
    var birds = [];
    for (var bi = 0; bi < 5; bi++) {
      var bm = new T3.Mesh(wingGeo, birdMat);
      bm.position.set(-bi * 1.3, (bi % 2) * 0.45, -bi * 0.8);
      birdGroup.add(bm);
      birds.push({ mesh: bm, phase: bi * 0.9 });
    }
    birdGroup.position.set(-40, 17, -14);
    fxGroup.add(birdGroup);

    // 10. Speaking Light Ring Burst
    var burstRingGeo = new T3.RingGeometry(0.35, 0.58, 28);
    burstRingGeo.rotateX(-Math.PI * 0.5);
    var activeBursts = [];

    function triggerSpeakingLightRing(x, y, z) {
      var mat = new T3.MeshBasicMaterial({
        color: 0xFFC857, transparent: true, opacity: 0.95, blending: T3.AdditiveBlending, side: T3.DoubleSide, depthWrite: false
      });
      var ring = new T3.Mesh(burstRingGeo, mat);
      ring.position.set(x, y + 1.1, z);
      fxGroup.add(ring);
      activeBursts.push({ mesh: ring, mat: mat, age: 0, maxAge: 1.4 });
    }

    var state = { litRatio: 0, litCount: 0, mapPieces: 0, flowerBloom: 0, mothFade: 0 };
    var _dummy = new T3.Object3D();

    function setProgress(litCount, totalLanterns, mapPieces) {
      state.litCount = litCount || 0;
      state.litRatio = totalLanterns > 0 ? Math.min(1, state.litCount / totalLanterns) : 0;
      if (typeof mapPieces === 'number') state.mapPieces = Math.max(0, Math.min(5, mapPieces));
      var mpRatio = state.mapPieces / 5;
      hiMat.opacity = 0.30 + mpRatio * 0.62;
      hiRimMat.opacity = 0.20 + mpRatio * 0.45;
    }

    function ensureLanternPools(lanterns) {
      if (lanternPools.length || !lanterns || !lanterns.length) return;
      for (var i = 0; i < lanterns.length; i++) {
        var L = lanterns[i];
        var pm = new T3.MeshBasicMaterial({ map: poolTex, color: 0xFFC857, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false });
        var pMesh = new T3.Mesh(poolGeo, pm);
        pMesh.position.set(L.x, L.y + 0.06, L.z);
        pMesh.renderOrder = 1;
        fxGroup.add(pMesh);
        lanternPools.push({ mesh: pMesh, mat: pm, lantern: L });
      }
    }

    function update(dt, elapsed, lanterns) {
      var safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.08);
      ensureLanternPools(lanterns);

      campGlowMat.opacity = 0.64 + 0.16 * Math.sin(elapsed * 5.6);
      for (var ri = 0; ri < godRays.length; ri++) {
        godRays[ri].mat.opacity = godRays[ri].baseOp * (0.78 + 0.22 * Math.sin(elapsed * 0.75 + godRays[ri].phase));
      }
      for (var pi = 0; pi < lanternPools.length; pi++) {
        var lp = lanternPools[pi];
        var tgt = (lp.lantern && lp.lantern.lit) ? (lp.lantern._spokenBoost ? 0.82 : 0.58) : 0;
        lp.mat.opacity += (tgt - lp.mat.opacity) * (1 - Math.exp(-3.0 * safeDt));
      }

      if (lanterns && lanterns.length) {
        for (var mi = 0; mi < MOTE_COUNT; mi++) {
          var ms = moteSeeds[mi];
          var L = lanterns[ms.lanternIdx % lanterns.length];
          if (L && L.lit) {
            var cyc = (elapsed * ms.speed * 0.28 + ms.phase) % 1.0;
            var ang = ms.ang + elapsed * 0.7;
            _dummy.position.set(L.x + Math.cos(ang) * ms.rad, L.y + 1.2 + cyc * 4.2, L.z + Math.sin(ang) * ms.rad);
            _dummy.scale.setScalar(Math.max(0.001, Math.sin(cyc * Math.PI) * (L._spokenBoost ? 1.35 : 1.0)));
          } else {
            _dummy.position.set(0, -50, 0);
            _dummy.scale.setScalar(0.001);
          }
          _dummy.updateMatrix();
          moteInst.setMatrixAt(mi, _dummy.matrix);
        }
        moteInst.instanceMatrix.needsUpdate = true;
      }

      state.flowerBloom += ((state.litCount >= 5 ? 1 : 0) - state.flowerBloom) * (1 - Math.exp(-2.2 * safeDt));
      for (var fi = 0; fi < FLOWER_COUNT; fi++) {
        var fs = flowerSpots[fi];
        _dummy.position.set(fs.x, fs.y, fs.z);
        _dummy.rotation.set(0, fs.phase, Math.sin(elapsed * 1.6 + fs.phase) * 0.08);
        _dummy.scale.setScalar(state.flowerBloom > 0.01 ? state.flowerBloom * (0.85 + 0.15 * Math.sin(elapsed * 2 + fs.phase)) : 0.0001);
        _dummy.updateMatrix();
        flowerInst.setMatrixAt(fi, _dummy.matrix);
      }
      flowerInst.instanceMatrix.needsUpdate = true;

      state.mothFade += ((state.litCount >= 10 ? 1 : 0) - state.mothFade) * (1 - Math.exp(-2.0 * safeDt));
      if (lanterns && lanterns.length) {
        for (var k = 0; k < MOTH_COUNT; k++) {
          var Lm = lanterns[k % lanterns.length];
          if (state.mothFade > 0.02 && Lm) {
            var a = elapsed * (1.8 + (k % 3) * 0.4) + k * 1.5;
            var r = 0.85 + (k % 4) * 0.2;
            _dummy.position.set(Lm.x + Math.cos(a) * r, Lm.y + 1.85 + Math.sin(elapsed * 3.5 + k) * 0.35, Lm.z + Math.sin(a) * r);
            _dummy.rotation.set(0, -a, Math.sin(elapsed * 14 + k) * 0.45);
            _dummy.scale.setScalar(state.mothFade);
          } else {
            _dummy.position.set(0, -50, 0);
            _dummy.scale.setScalar(0.0001);
          }
          _dummy.updateMatrix();
          mothInst.setMatrixAt(k, _dummy.matrix);
        }
        mothInst.instanceMatrix.needsUpdate = true;
      }

      for (var wi = 0; wi < windRibbons.length; wi++) {
        var wr = windRibbons[wi];
        wr.mesh.position.x += wr.speed * safeDt;
        if (wr.mesh.position.x > 28) wr.mesh.position.x = -28;
        wr.mesh.position.y = wr.baseY + Math.sin(elapsed * 1.4 + wr.phase) * 0.38;
      }

      var birdCycle = (elapsed * 0.055) % 1.0;
      birdGroup.position.x = -46 + birdCycle * 92;
      birdGroup.position.y = 16.5 + Math.sin(elapsed * 0.7) * 1.1;
      for (var bi = 0; bi < birds.length; bi++) {
        birds[bi].mesh.scale.y = 0.6 + 0.6 * Math.sin(elapsed * 5.8 + birds[bi].phase);
      }

      for (var s = activeBursts.length - 1; s >= 0; s--) {
        var b = activeBursts[s];
        b.age += safeDt;
        var t = b.age / b.maxAge;
        if (t >= 1) {
          fxGroup.remove(b.mesh); b.mat.dispose(); activeBursts.splice(s, 1);
        } else {
          var sc2 = 1 + t * 11.5;
          b.mesh.scale.set(sc2, sc2, sc2);
          b.mesh.position.y += safeDt * 0.9;
          b.mat.opacity = (1 - t) * 0.92;
        }
      }
    }

    return {
      setProgress: setProgress,
      triggerSpeakingLightRing: triggerSpeakingLightRing,
      update: update,
      getHorizonFocusPos: function () { return { x: -88, y: 5.0, z: 0 }; }
    };
  }

  root.LanternSkyFX = { createSkyFX: createSkyFX };
})(window);
