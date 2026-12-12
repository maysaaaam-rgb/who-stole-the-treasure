/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Tap-to-Walk, Keyboard Movement & Sand Footprints
   island/lantern/js/walk.js
   Exports: window.LanternWalk = { createWalkController }
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  var WALK_SPEED = 3.55;      // m/s brisk friendly child walking pace
  var RUN_SPEED = 6.15;       // m/s athletic sprint pace (Shift or long-distance tap!)
  var FLY_SPEED = 6.45;       // m/s joyful sky-gliding pace
  var FLY_ALTITUDE = 2.05;    // meters above sand when flying
  var STEP_DIST = 0.72;       // meters between alternating sand footprints
  var FOOTPRINT_POOL = 28;    // fixed mesh pool -> zero GC churn, low draw calls
  var DRY_FADE_SEC = 6.0;     // dry sand footprint fade duration
  var WET_FADE_SEC = 2.0;     // near-water footprint wash-away duration

  function shortestAngleDiff(from, to) {
    var d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function makeFootprintTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);

    // 1. Soft sunlit displaced-sand rim (blends naturally into both dusk and lit sand)
    ctx.save();
    ctx.translate(68, 66);
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.bezierCurveTo(26, -54, 31, -24, 22, 2);
    ctx.bezierCurveTo(18, 14, 16, 22, 19, 34);
    ctx.bezierCurveTo(20, 47, 11, 55, -2, 55);
    ctx.bezierCurveTo(-15, 55, -21, 46, -19, 33);
    ctx.bezierCurveTo(-16, 21, -13, 13, -19, 0);
    ctx.bezierCurveTo(-28, -22, -24, -54, 0, -54);
    ctx.closePath();
    var rimGrad = ctx.createRadialGradient(4, 2, 18, 2, 2, 58);
    rimGrad.addColorStop(0, 'rgba(220, 172, 124, 0.24)');
    rimGrad.addColorStop(0.82, 'rgba(220, 172, 124, 0.16)');
    rimGrad.addColorStop(1, 'rgba(220, 172, 124, 0.0)');
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.restore();

    // 2. Deep dark recessed sneaker sole (forefoot + narrow arch + distinct heel pad)
    ctx.save();
    ctx.translate(64, 64);

    // Forefoot / ball of sneaker
    ctx.beginPath();
    ctx.moveTo(2, -52);
    ctx.bezierCurveTo(26, -52, 30, -24, 21, -2);
    ctx.bezierCurveTo(15, 10, -10, 12, -17, -2);
    ctx.bezierCurveTo(-26, -22, -22, -52, 2, -52);
    ctx.closePath();
    var foreGrad = ctx.createRadialGradient(2, -22, 4, 2, -20, 34);
    foreGrad.addColorStop(0, 'rgba(60, 32, 16, 0.95)');
    foreGrad.addColorStop(0.68, 'rgba(82, 46, 24, 0.86)');
    foreGrad.addColorStop(1, 'rgba(104, 62, 34, 0.20)');
    ctx.fillStyle = foreGrad;
    ctx.fill();

    // Narrow curved arch connector
    ctx.beginPath();
    ctx.ellipse(-3, 12, 11, 12, -0.18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(88, 52, 28, 0.62)';
    ctx.fill();

    // Distinct rounded sneaker heel depression
    ctx.beginPath();
    ctx.ellipse(-2, 34, 17, 19, -0.06, 0, Math.PI * 2);
    var heelGrad = ctx.createRadialGradient(-2, 34, 3, -2, 34, 20);
    heelGrad.addColorStop(0, 'rgba(56, 29, 14, 0.94)');
    heelGrad.addColorStop(0.72, 'rgba(80, 44, 22, 0.84)');
    heelGrad.addColorStop(1, 'rgba(104, 62, 34, 0.16)');
    ctx.fillStyle = heelGrad;
    ctx.fill();

    // Subtle crisp sneaker tread ridges across forefoot & heel
    ctx.strokeStyle = 'rgba(42, 20, 9, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    var treadY = [-38, -26, -14, 28, 40];
    for (var t = 0; t < treadY.length; t++) {
      var ty = treadY[t];
      var tw = ty < 0 ? (ty === -38 ? 11 : 15) : 11;
      ctx.beginPath();
      ctx.moveTo(-tw, ty);
      ctx.lineTo(tw, ty);
      ctx.stroke();
    }
    ctx.restore();

    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function makeTargetRingTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);

    // Soft outer warm golden glow
    var glow = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
    glow.addColorStop(0.0, 'rgba(255, 240, 168, 0.42)');
    glow.addColorStop(0.52, 'rgba(255, 198, 72, 0.14)');
    glow.addColorStop(0.70, 'rgba(255, 208, 92, 0.92)');
    glow.addColorStop(0.82, 'rgba(255, 179, 32, 0.55)');
    glow.addColorStop(1.0, 'rgba(255, 179, 32, 0.0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();

    // Crisp bright inner ring stroke
    ctx.strokeStyle = 'rgba(255, 246, 196, 0.96)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(64, 64, 44, 0, Math.PI * 2);
    ctx.stroke();

    // Small glowing center dot
    ctx.fillStyle = 'rgba(255, 248, 214, 0.9)';
    ctx.beginPath();
    ctx.arc(64, 64, 7, 0, Math.PI * 2);
    ctx.fill();

    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createWalkController(opts) {
    var scene = opts.scene;
    var camera = opts.camera;
    var domElement = opts.domElement;
    var BeachMath = opts.BeachMath;
    var world = opts.world;
    var player = opts.player;
    var audio = opts.audio;

    var startX = BeachMath.START_POS.x;
    var startZ = BeachMath.START_POS.z;
    var startY = BeachMath.heightAt(startX, startZ);
    var initYaw = Math.atan2(
      BeachMath.KEEPER_POS.x - startX,
      BeachMath.KEEPER_POS.z - startZ
    );

    var state = {
      x: startX,
      y: startY,
      z: startZ,
      yaw: initYaw,
      speed: 0,
      walking: false,
      flying: false,
      flyHeight: 0,
      pose: 'idle',
      target: null,
      lastTapClamped: false
    };

    var wasWalking = false;
    var lastSentPose = 'idle';
    var flyingMode = false;
    var returningToShore = false;
    var sprintToggle = false;
    var crouchToggle = false;
    var target = { active: false, x: startX, z: startZ, clamped: false };
    var stallTimer = 0;

    function isFlyBounds(x, z) {
      return x >= -25 && x <= 25 && z >= -11 && z <= 9.5;
    }

    if (player) {
      if (player.setPosition) player.setPosition(state.x, state.y, state.z);
      if (player.setYaw) player.setYaw(state.yaw);
      if (player.setPose) player.setPose('idle');
    }

    // Reusable scratch vectors/matrices (zero per-frame GC allocations)
    var raycaster = new T3.Raycaster();
    var pointerNdc = new T3.Vector2();
    var camFwd = new T3.Vector3();
    var tmpN = new T3.Vector3();
    var tmpHeading = new T3.Vector3();
    var tmpX = new T3.Vector3();
    var tmpY = new T3.Vector3();
    var tmpMat = new T3.Matrix4();

    function orientToSand(mesh, x, z, headingYaw) {
      var eps = 0.28;
      var hx = (BeachMath.heightAt(x + eps, z) - BeachMath.heightAt(x - eps, z)) / (2 * eps);
      var hz = (BeachMath.heightAt(x, z + eps) - BeachMath.heightAt(x, z - eps)) / (2 * eps);
      tmpN.set(-hx, 1, -hz).normalize();
      tmpHeading.set(Math.sin(headingYaw), 0, Math.cos(headingYaw));
      tmpX.crossVectors(tmpHeading, tmpN);
      if (tmpX.lengthSq() < 1e-6) tmpX.set(1, 0, 0);
      else tmpX.normalize();
      tmpY.crossVectors(tmpN, tmpX).normalize();
      tmpMat.makeBasis(tmpX, tmpY, tmpN);
      mesh.quaternion.setFromRotationMatrix(tmpMat);
    }

    // ---------- Golden Pulsing Target Ring (1 draw call) ----------
    var ringTex = makeTargetRingTexture();
    var ringMat = new T3.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    });
    var ringMesh = new T3.Mesh(new T3.PlaneGeometry(1.15, 1.15), ringMat);
    ringMesh.visible = false;
    ringMesh.renderOrder = 3;
    scene.add(ringMesh);
    var ringAlpha = 0;

    function placeTargetRing(x, z) {
      var y = BeachMath.heightAt(x, z);
      ringMesh.position.set(x, y + 0.045, z);
      orientToSand(ringMesh, x, z, 0);
      ringAlpha = 1.0;
      ringMesh.visible = true;
    }

    // ---------- Footprint Mesh Pool (28 decals, ~2x bigger & deeper, zero GC churn) ----------
    var fpTex = makeFootprintTexture();
    var fpGeo = new T3.PlaneGeometry(0.46, 0.70);
    var footprints = [];
    for (var i = 0; i < FOOTPRINT_POOL; i++) {
      var mat = new T3.MeshBasicMaterial({
        map: fpTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      var m = new T3.Mesh(fpGeo, mat);
      m.visible = false;
      m.renderOrder = 2;
      scene.add(m);
      footprints.push({
        mesh: m,
        mat: mat,
        active: false,
        age: 0,
        maxLife: DRY_FADE_SEC,
        baseOpacity: 0.52,
        nearWater: false
      });
    }

    var fpCursor = 0;
    var fpActiveCount = 0;
    var fpTotalCount = 0;
    var stepAccum = 0;
    var footSide = -1;

    // Pooled Volumetric-Style Soft Sand-Dust Cloud Sprites (zero GC churn, smooth opacity fade!)
    function makeDustCloudTexture() {
      var c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      var ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 128, 128);
      // 3 overlapping soft radial puffs for an organic warm sand-cloud silhouette
      var puffs = [
        { x: 64, y: 66, r: 46, a: 0.56 },
        { x: 46, y: 58, r: 34, a: 0.44 },
        { x: 82, y: 60, r: 34, a: 0.42 },
        { x: 64, y: 46, r: 30, a: 0.36 }
      ];
      for (var pi = 0; pi < puffs.length; pi++) {
        var pf = puffs[pi];
        var g = ctx.createRadialGradient(pf.x, pf.y, 4, pf.x, pf.y, pf.r);
        g.addColorStop(0.0, 'rgba(252, 236, 202, ' + pf.a + ')');
        g.addColorStop(0.55, 'rgba(240, 212, 166, ' + (pf.a * 0.55) + ')');
        g.addColorStop(1.0, 'rgba(232, 198, 148, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
        ctx.fill();
      }
      var tex = new T3.CanvasTexture(c);
      if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }

    var DUST_POOL = 24;
    var dustTex = makeDustCloudTexture();
    var dustSlots = [];
    var dustCursor = 0;
    for (var di = 0; di < DUST_POOL; di++) {
      var dMat = new T3.SpriteMaterial({
        map: dustTex,
        color: 0xFFF3D6,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      var dSp = new T3.Sprite(dMat);
      dSp.visible = false;
      dSp.renderOrder = 3;
      scene.add(dSp);
      dustSlots.push({
        active: false, sprite: dSp, mat: dMat,
        x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0,
        age: 0, maxLife: 0.65, baseScale: 0.35, baseOpacity: 0.72
      });
    }

    function spawnSandDust(x, y, z, count, spread) {
      var n = count || 2;
      var sp = spread || 0.75;
      for (var k = 0; k < n; k++) {
        var ds = dustSlots[dustCursor];
        dustCursor = (dustCursor + 1) % DUST_POOL;
        var ang = Math.random() * Math.PI * 2;
        var spd = (0.28 + Math.random() * 0.52) * sp;
        ds.active = true;
        ds.x = x + (Math.random() - 0.5) * 0.18;
        ds.y = y + 0.12;
        ds.z = z + (Math.random() - 0.5) * 0.18;
        ds.vx = Math.cos(ang) * spd;
        ds.vy = 0.42 + Math.random() * 0.36;
        ds.vz = Math.sin(ang) * spd;
        ds.age = 0;
        ds.maxLife = 0.52 + Math.random() * 0.28;
        ds.baseScale = 0.34 + Math.random() * 0.24;
        ds.baseOpacity = 0.68 + Math.random() * 0.18;
        ds.sprite.position.set(ds.x, ds.y, ds.z);
        ds.sprite.scale.setScalar(ds.baseScale * 0.6);
        ds.mat.opacity = ds.baseOpacity;
        ds.sprite.visible = true;
      }
    }

    var wasGroundedForDust = true;

    function stampFootprint(px, pz, yaw, side) {
      // Right vector for +Z forward character is (-cos(yaw), sin(yaw))
      var rx = -Math.cos(yaw);
      var rz = Math.sin(yaw);
      var fx = px + rx * side * 0.17;
      var fz = pz + rz * side * 0.17;
      var fy = BeachMath.heightAt(fx, fz);

      var slot = footprints[fpCursor];
      fpCursor = (fpCursor + 1) % FOOTPRINT_POOL;

      var nearWater = !!(BeachMath.isNearWater && BeachMath.isNearWater(fx, fz));
      slot.active = true;
      slot.age = 0;
      slot.nearWater = nearWater;
      slot.maxLife = nearWater ? WET_FADE_SEC : DRY_FADE_SEC;
      slot.baseOpacity = nearWater ? 0.96 : 0.88;

      slot.mesh.position.set(fx, fy + 0.022, fz);
      orientToSand(slot.mesh, fx, fz, yaw + side * 0.07);
      slot.mesh.scale.set(side < 0 ? -1 : 1, 1, 1);
      slot.mat.opacity = slot.baseOpacity;
      slot.mesh.visible = true;

      fpTotalCount++;
      spawnSandDust(fx, fy, fz, 2, 0.58);
      if (audio && audio.playStep) audio.playStep();
    }

    // ---------- Keeper Personal Space Helper ----------
    var KEEPER_MIN_DIST = 1.45;
    function isClearOfKeeper(x, z) {
      if (!BeachMath.KEEPER_POS) return true;
      return Math.hypot(x - BeachMath.KEEPER_POS.x, z - BeachMath.KEEPER_POS.z) >= 1.25;
    }

    function isClearOfLandmarks(x, z) {
      var list = (root.LanternExpansion && root.LanternExpansion.LANDMARK_COLLIDERS) || [];
      for (var i = 0; i < list.length; i++) {
        var o = list[i];
        if (Math.hypot(x - o.x, z - o.z) < o.r + 0.42) return false;
      }
      var npcs = (root.LanternCh1Stops && root.LanternCh1Stops.STOP_COLLIDERS) || [];
      for (var j = 0; j < npcs.length; j++) {
        var n = npcs[j];
        if (Math.hypot(x - n.x, z - n.z) < n.r + 0.35) return false;
      }
      return true;
    }

    function canStandAt(x, z) {
      return BeachMath.isWalkable(x, z) && isClearOfKeeper(x, z) && isClearOfLandmarks(x, z);
    }

    function applyKeeperBuffer(fromX, fromZ, dest) {
      if (!BeachMath.KEEPER_POS) return dest;
      var kx = BeachMath.KEEPER_POS.x;
      var kz = BeachMath.KEEPER_POS.z;
      var dx = dest.x - kx;
      var dz = dest.z - kz;
      var dist = Math.hypot(dx, dz);
      if (dist < KEEPER_MIN_DIST) {
        var ax = fromX - kx;
        var az = fromZ - kz;
        var ad = Math.hypot(ax, az) || 1;
        var bx = kx + (ax / ad) * KEEPER_MIN_DIST;
        var bz = kz + (az / ad) * KEEPER_MIN_DIST;
        if (BeachMath.isWalkable(bx, bz)) {
          return { x: bx, z: bz, clamped: true };
        }
      }
      return dest;
    }

    // ---------- Public walkTo (clamped by BeachMath on ground, free flight over shallow sea in Fly Mode!) ----------
    function walkTo(tx, tz, walkOpts) {
      var res;
      if (flyingMode) {
        var fx = Math.max(-25, Math.min(25, tx));
        var fz = Math.max(-11, Math.min(9.5, tz));
        res = { x: fx, z: fz, clamped: (fx !== tx || fz !== tz) };
      } else {
        res = applyKeeperBuffer(state.x, state.z, BeachMath.clampWalkTarget(state.x, state.z, tx, tz));
      }
      target.x = res.x;
      target.z = res.z;
      target.clamped = !!res.clamped;
      target.active = Math.hypot(res.x - state.x, res.z - state.z) > 0.18;
      state.target = target.active ? { x: res.x, z: res.z } : null;
      state.lastTapClamped = target.clamped;
      stallTimer = 0;

      placeTargetRing(res.x, res.z);
      if (walkOpts && walkOpts.fromTap && audio && audio.playTap) {
        audio.playTap();
      }
      return { x: res.x, z: res.z, clamped: target.clamped };
    }

    // ---------- Tap / Click Raycasting ----------
    function handleTapAt(clientX, clientY) {
      if (!domElement || !camera || !world) return null;
      if (opts && typeof opts.isInputBlocked === 'function' && opts.isInputBlocked()) return null;
      if (audio && audio.unlock) audio.unlock();

      var rect = domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      var ground = (world.getGroundMeshes && world.getGroundMeshes()) || [];
      var sea = (world.getSeaMeshes && world.getSeaMeshes()) || [];
      var meshes = ground.concat(sea).filter(Boolean);
      if (!meshes.length) return null;

      raycaster.setFromCamera(pointerNdc, camera);
      if (opts && typeof opts.onTapRay === 'function' && opts.onTapRay(raycaster)) {
        return null;
      }
      var hits = raycaster.intersectObjects(meshes, true);
      if (!hits.length) return null;

      var pt = hits[0].point;
      return walkTo(pt.x, pt.z, { fromTap: true });
    }

    var downInfo = null;
    var lastTapMs = 0;

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      if (audio && audio.unlock) audio.unlock();
      downInfo = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }

    function onPointerUp(e) {
      if (!downInfo) return;
      if (downInfo.id !== undefined && e.pointerId !== undefined && downInfo.id !== e.pointerId) return;
      var dist = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
      downInfo = null;
      lastTapMs = performance.now();
      // Only treat short taps (<= 10px) as tap-to-walk so dragging orbits the camera cleanly!
      if (dist <= 10) {
        handleTapAt(e.clientX, e.clientY);
      }
    }

    function onPointerCancel() {
      downInfo = null;
    }

    function onClick(e) {
      // Fallback for synthetic click events without prior pointerup
      if (performance.now() - lastTapMs < 320) return;
      lastTapMs = performance.now();
      handleTapAt(e.clientX, e.clientY);
    }

    if (domElement) {
      domElement.addEventListener('pointerdown', onPointerDown);
      domElement.addEventListener('pointerup', onPointerUp);
      domElement.addEventListener('pointercancel', onPointerCancel);
      domElement.addEventListener('click', onClick);
    }

    // ---------- Keyboard (WASD / Arrow Keys + Shift Run + C Crouch + J Jump) ----------
    var keys = Object.create(null);
    var jumpY = 0;
    var jumpVy = 0;

    function mapKey(e) {
      var c = e.code || '';
      var k = (e.key || '').toLowerCase();
      if (c === 'KeyW' || c === 'ArrowUp' || k === 'w' || k === 'arrowup') return 'up';
      if (c === 'KeyS' || c === 'ArrowDown' || k === 's' || k === 'arrowdown') return 'down';
      if (c === 'KeyA' || c === 'ArrowLeft' || k === 'a' || k === 'arrowleft') return 'left';
      if (c === 'KeyD' || c === 'ArrowRight' || k === 'd' || k === 'arrowright') return 'right';
      if (c === 'ShiftLeft' || c === 'ShiftRight' || k === 'shift') return 'shift';
      if (c === 'KeyC' || k === 'c') return 'crouch';
      if (c === 'KeyJ' || k === 'j') return 'jump';
      return '';
    }

    function onKeyDown(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (opts && typeof opts.isInputBlocked === 'function' && opts.isInputBlocked()) return;
      var dir = mapKey(e);
      if (!dir) return;
      if (audio && audio.unlock) audio.unlock();
      if (dir === 'jump' && !flyingMode && jumpY <= 0.01) {
        jumpVy = 5.4;
      }
      keys[dir] = true;
      if (e.code && e.code.indexOf('Arrow') === 0) e.preventDefault();
    }

    function onKeyUp(e) {
      var dir = mapKey(e);
      if (!dir) return;
      keys[dir] = false;
    }

    function onWindowBlur() {
      keys.up = keys.down = keys.left = keys.right = keys.shift = keys.crouch = keys.jump = false;
    }

    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('keyup', onKeyUp);
    root.addEventListener('blur', onWindowBlur);

    // ---------- Smooth Inertia Velocity & Virtual Touch Joystick ----------
    var velX = 0;
    var velZ = 0;
    var joyX = 0;
    var joyY = 0;

    function setJoystick(jx, jy) {
      joyX = Math.max(-1, Math.min(1, Number(jx) || 0));
      joyY = Math.max(-1, Math.min(1, Number(jy) || 0));
    }

    // ---------- Frame Update ----------
    function update(dt, elapsed) {
      var safeDt = Math.min(Math.max(dt || 0, 0), 0.08);
      var prevX = state.x;
      var prevZ = state.z;

      var moveFwd = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + joyY;
      var moveRight = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joyX;
      var moveMag = Math.hypot(moveFwd, moveRight);
      var usingKeys = moveMag > 0.12;

      if (usingKeys) {
        target.active = false;
        state.target = null;

        camera.getWorldDirection(camFwd);
        camFwd.y = 0;
        if (camFwd.lengthSq() < 1e-5) camFwd.set(1, 0, 0);
        else camFwd.normalize();

        // Right on XZ plane is (-camFwd.z, camFwd.x)
        var rightX = -camFwd.z;
        var rightZ = camFwd.x;

        var dirX = camFwd.x * moveFwd + rightX * moveRight;
        var dirZ = camFwd.z * moveFwd + rightZ * moveRight;
        var len = Math.hypot(dirX, dirZ) || 1;
        dirX /= len;
        dirZ /= len;

        var isCrouchNow = !!(keys.crouch || crouchToggle);
        var isSprintNow = !!(keys.shift || sprintToggle);
        var keyMoveSpeed = flyingMode
          ? FLY_SPEED
          : (isCrouchNow ? 1.85 : (isSprintNow ? RUN_SPEED : WALK_SPEED));

        // Smooth acceleration/steering inertia (PUBG/Genshin feel!)
        var accel = 1 - Math.exp(-safeDt * 12.5);
        velX += (dirX * keyMoveSpeed - velX) * accel;
        velZ += (dirZ * keyMoveSpeed - velZ) * accel;

        var nx = state.x + velX * safeDt;
        var nz = state.z + velZ * safeDt;

        if (flyingMode ? isFlyBounds(nx, nz) : canStandAt(nx, nz)) {
          state.x = nx;
          state.z = nz;
        } else if (flyingMode ? isFlyBounds(nx, state.z) : canStandAt(nx, state.z)) {
          state.x = nx;
        } else if (flyingMode ? isFlyBounds(state.x, nz) : canStandAt(state.x, nz)) {
          state.z = nz;
        }

        var keyYaw = Math.atan2(dirX, dirZ);
        state.yaw += shortestAngleDiff(state.yaw, keyYaw) * Math.min(1, safeDt * 11.5);
      } else {
        // Gentle braking inertia decay when keys released
        var brake = Math.exp(-safeDt * 14.0);
        velX *= brake;
        velZ *= brake;
        if (Math.hypot(velX, velZ) < 0.05) { velX = 0; velZ = 0; }
      }
      if (!usingKeys && target.active) {
        var tdx = target.x - state.x;
        var tdz = target.z - state.z;
        var tdist = Math.hypot(tdx, tdz);

          if (tdist <= 0.20) {
            if (BeachMath.isWalkable(target.x, target.z)) {
              state.x = target.x;
              state.z = target.z;
            }
            target.active = false;
            state.target = null;
            returningToShore = false;
          } else {
            var speedFactor = tdist < 0.85 ? Math.max(0.45, tdist / 0.85) : 1.0;
            var isCrouchTap = !!(keys.crouch || crouchToggle);
            var wantSprint = !flyingMode && !returningToShore && !isCrouchTap && (keys.shift || sprintToggle || tdist > 3.6);
            var activeSpeed = (flyingMode || returningToShore) ? FLY_SPEED : (isCrouchTap ? 1.85 : (wantSprint ? RUN_SPEED : WALK_SPEED));
            var moveStep = Math.min(tdist, activeSpeed * speedFactor * safeDt);
            var ux = tdx / tdist;
            var uz = tdz / tdist;
            var nextX = state.x + ux * moveStep;
            var nextZ = state.z + uz * moveStep;

            if ((flyingMode || returningToShore) ? isFlyBounds(nextX, nextZ) : canStandAt(nextX, nextZ)) {
              state.x = nextX;
              state.z = nextZ;
              stallTimer = 0;
              if (returningToShore && BeachMath.isWalkable(state.x, state.z)) {
                returningToShore = false;
                target.active = false;
                state.target = null;
              }
            } else {
            // Smooth multi-angle obstacle steering around logs/rocks/landmarks
            var angles = [0.65, -0.65, 1.15, -1.15, 1.55, -1.55];
            var bestX = state.x;
            var bestZ = state.z;
            var bestD = Infinity;
            var slid = false;
            for (var ai = 0; ai < angles.length; ai++) {
              var ang = angles[ai];
              var ca = Math.cos(ang);
              var sa = Math.sin(ang);
              var rx = ux * ca - uz * sa;
              var rz = ux * sa + uz * ca;
              var cx = state.x + rx * moveStep * 0.95;
              var cz = state.z + rz * moveStep * 0.95;
              if (canStandAt(cx, cz)) {
                var cd = Math.hypot(target.x - cx, target.z - cz);
                if (cd < bestD) {
                  bestD = cd;
                  bestX = cx;
                  bestZ = cz;
                  slid = true;
                }
              }
            }
            if (slid) {
              state.x = bestX;
              state.z = bestZ;
              stallTimer = 0;
            } else {
              stallTimer += safeDt;
              if (stallTimer > 1.1) {
                target.active = false;
                state.target = null;
              }
            }
          }

          var moveDx = state.x - prevX;
          var moveDz = state.z - prevZ;
          var targetYaw = Math.hypot(moveDx, moveDz) > 1e-4
            ? Math.atan2(moveDx, moveDz)
            : Math.atan2(ux, uz);
          state.yaw += shortestAngleDiff(state.yaw, targetYaw) * Math.min(1, safeDt * 11.0);
        }
      }

      // Ground height, smooth flight altitude, real jump gravity & horizontal speed
      if (!flyingMode && (jumpY > 0 || jumpVy !== 0)) {
        jumpY += jumpVy * safeDt;
        jumpVy -= 14.5 * safeDt;
        if (jumpY <= 0) {
          jumpY = 0;
          jumpVy = 0;
        }
      } else if (flyingMode) {
        jumpY = 0;
        jumpVy = 0;
      }

      var baseGroundY = BeachMath.heightAt(state.x, state.z);
      var targetFlyH = (flyingMode || returningToShore)
        ? (FLY_ALTITUDE + 0.24 * Math.sin((elapsed || 0) * 3.1))
        : 0;
      state.flyHeight += (targetFlyH - state.flyHeight) * Math.min(1, safeDt * 6.5);
      if (!flyingMode && !returningToShore && state.flyHeight < 0.01) state.flyHeight = 0;
      state.flying = flyingMode || returningToShore || state.flyHeight > 0.15;
      state.y = baseGroundY + state.flyHeight + jumpY;

      var moved = Math.hypot(state.x - prevX, state.z - prevZ);
      var instSpeed = safeDt > 1e-4 ? (moved / safeDt) : 0;
      state.speed += (instSpeed - state.speed) * Math.min(1, safeDt * 14.0);
      if (state.speed < 0.04) state.speed = 0;
      var crouchingNow = !!(keys.crouch || crouchToggle);
      state.walking = !state.flying && jumpY <= 0.02 && !crouchingNow && state.speed > 0.22;
      state.running = !state.flying && jumpY <= 0.02 && !crouchingNow && state.speed > 4.25;
      state.pose = state.flying
        ? 'fly'
        : (jumpY > 0.04
          ? 'jump'
          : (crouchingNow
            ? 'crouch'
            : (state.running ? 'run' : (state.walking ? 'walk' : 'idle'))));

      // When standing close to the Keeper, gently turn to face him
      if (!state.walking && !target.active && BeachMath.KEEPER_POS) {
        var kdx = BeachMath.KEEPER_POS.x - state.x;
        var kdz = BeachMath.KEEPER_POS.z - state.z;
        if (Math.hypot(kdx, kdz) <= 3.3) {
          var faceKeeperYaw = Math.atan2(kdx, kdz);
          state.yaw += shortestAngleDiff(state.yaw, faceKeeperYaw) * Math.min(1, safeDt * 5.0);
        }
      }

      // Update child avatar (ONLY call setPose when pose actually changes so wave/fly timers are never clobbered!)
      if (player) {
        if (player.setPosition) player.setPosition(state.x, state.y, state.z);
        if (player.setYaw) player.setYaw(state.yaw);
        if (player.setPose && state.pose !== lastSentPose) {
          player.setPose(state.pose);
          lastSentPose = state.pose;
        }
      }
      wasWalking = state.walking;

      // Stamp alternating left/right footprints every ~0.72m (only while grounded!)
      if (moved > 0.0001 && state.flyHeight < 0.35 && jumpY < 0.05) {
        stepAccum += moved;
        var stamped = 0;
        while (stepAccum >= STEP_DIST && stamped < 2) {
          stepAccum -= STEP_DIST;
          footSide = -footSide;
          stampFootprint(state.x, state.z, state.yaw, footSide);
          stamped++;
        }
      }

      // Fade footprints (6.0s dry sand, 2.0s near water)
      var activeCount = 0;
      for (var j = 0; j < FOOTPRINT_POOL; j++) {
        var fp = footprints[j];
        if (!fp.active) continue;
        fp.age += safeDt;
        if (fp.age >= fp.maxLife) {
          fp.active = false;
          fp.mesh.visible = false;
          fp.mat.opacity = 0;
        } else {
          var remain = 1 - fp.age / fp.maxLife;
          fp.mat.opacity = fp.baseOpacity * Math.pow(remain, 1.35);
          if (fp.nearWater) {
            var spread = 1 + (1 - remain) * 0.25;
            fp.mesh.scale.set(spread, spread, 1);
          }
          activeCount++;
        }
      }
      fpActiveCount = activeCount;

      // Landing sand-dust cloud burst + animate soft volumetric-style sprite puffs
      var groundedNow = state.flyHeight < 0.35 && jumpY < 0.05;
      if (!wasGroundedForDust && groundedNow) {
        spawnSandDust(state.x, BeachMath.heightAt(state.x, state.z), state.z, 6, 1.15);
      }
      wasGroundedForDust = groundedNow;
      for (var dIdx = 0; dIdx < DUST_POOL; dIdx++) {
        var dp = dustSlots[dIdx];
        if (!dp.active) continue;
        dp.age += safeDt;
        if (dp.age >= dp.maxLife) {
          dp.active = false;
          dp.sprite.visible = false;
          dp.mat.opacity = 0;
        } else {
          var tD = dp.age / dp.maxLife;
          dp.x += dp.vx * safeDt;
          dp.y += dp.vy * safeDt;
          dp.z += dp.vz * safeDt;
          // Gentle air drag & soft upward drift like real beach sand mist
          dp.vx *= Math.max(0, 1 - 2.4 * safeDt);
          dp.vz *= Math.max(0, 1 - 2.4 * safeDt);
          dp.vy = Math.max(-0.15, dp.vy - 0.85 * safeDt);
          var scD = dp.baseScale * (0.55 + tD * 1.45);
          dp.sprite.position.set(dp.x, dp.y, dp.z);
          dp.sprite.scale.setScalar(scD);
          // Smooth bell fade-in then soft dissolve
          dp.mat.opacity = dp.baseOpacity * Math.sin(Math.min(1, tD * 2.5) * Math.PI * 0.5) * Math.pow(1 - tD, 1.4);
        }
      }

      // Animate pulsing golden target ring
      if (ringMesh.visible) {
        if (target.active) {
          ringAlpha = Math.min(1, ringAlpha + safeDt * 4.5);
        } else {
          ringAlpha = Math.max(0, ringAlpha - safeDt * 3.0);
          if (ringAlpha <= 0.01) ringMesh.visible = false;
        }
        var pulse = 0.88 + 0.16 * Math.sin((elapsed || 0) * 5.2);
        ringMesh.scale.set(pulse, pulse, 1);
        ringMat.opacity = ringAlpha * (0.76 + 0.2 * Math.sin((elapsed || 0) * 5.2));
      }
    }

    function setFlying(on) {
      flyingMode = !!on;
      if (flyingMode) {
        returningToShore = false;
      } else if (!BeachMath.isWalkable(state.x, state.z)) {
        // Smooth airborne glide back to nearest dry beach sand (never stuck in water!)
        var safe = BeachMath.clampWalkTarget(BeachMath.START_POS.x, BeachMath.START_POS.z, state.x, state.z);
        returningToShore = true;
        target.x = safe.x;
        target.z = safe.z;
        target.active = true;
        state.target = { x: safe.x, z: safe.z };
      }
      state.flying = flyingMode || returningToShore;
      lastSentPose = state.flying ? 'fly' : (state.walking ? 'walk' : 'idle');
      if (player && player.setPose) {
        player.setPose(lastSentPose);
      }
    }

    function isFlying() {
      return flyingMode;
    }

    function triggerJump() {
      if (!flyingMode && jumpY <= 0.01) {
        crouchToggle = false;
        jumpVy = 5.6;
        return true;
      }
      return false;
    }

    function setSprinting(on) {
      sprintToggle = !!on;
      if (sprintToggle) crouchToggle = false;
    }

    function isSprinting() {
      return sprintToggle;
    }

    function setCrouching(on) {
      crouchToggle = !!on;
      if (crouchToggle) sprintToggle = false;
    }

    function isCrouching() {
      return crouchToggle;
    }

    function getState() {
      return {
        x: state.x,
        y: state.y,
        z: state.z,
        yaw: state.yaw,
        speed: state.speed,
        walking: state.walking,
        flying: state.flying,
        flyHeight: state.flyHeight,
        pose: state.pose,
        target: state.target ? { x: state.target.x, z: state.target.z } : null,
        lastTapClamped: state.lastTapClamped
      };
    }

    function getFootprintCount() {
      return fpActiveCount;
    }

    function getTotalFootprints() {
      return fpTotalCount;
    }

    function dispose() {
      if (domElement) {
        domElement.removeEventListener('pointerdown', onPointerDown);
        domElement.removeEventListener('pointerup', onPointerUp);
        domElement.removeEventListener('pointercancel', onPointerCancel);
        domElement.removeEventListener('click', onClick);
      }
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('keyup', onKeyUp);
      root.removeEventListener('blur', onWindowBlur);
    }

    return {
      update: update,
      walkTo: walkTo,
      handleTapAt: handleTapAt,
      setFlying: setFlying,
      isFlying: isFlying,
      triggerJump: triggerJump,
      setSprinting: setSprinting,
      isSprinting: isSprinting,
      setCrouching: setCrouching,
      isCrouching: isCrouching,
      setJoystick: setJoystick,
      getState: getState,
      getFootprintCount: getFootprintCount,
      getTotalFootprints: getTotalFootprints,
      dispose: dispose
    };
  }

  root.LanternWalk = {
    createWalkController: createWalkController
  };
})(window);
