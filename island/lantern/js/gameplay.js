/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Story Trail, Fly Energy & Flying Ring Coin Rush
   island/lantern/js/gameplay.js
   Exports: window.LanternGameplay = { createGameplay }
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  // 6 Scenic 3D Golden Sky Rings placed cleanly OUT OVER THE OPEN OCEAN (zero beach clutter!)
  var SKY_RING_SPOTS = [
    { x: -6.0, y: 3.15, z: 6.4, rotY: 0.12 },
    { x:  0.5, y: 3.30, z: 6.8, rotY: -0.05 },
    { x:  7.0, y: 3.35, z: 6.6, rotY: -0.18 },
    { x: 13.5, y: 3.25, z: 7.2, rotY: -0.32 },
    { x: 19.5, y: 3.20, z: 5.8, rotY: -0.58 },
    { x: -13.0, y: 3.15, z: 6.8, rotY: 0.28 }
  ];

  function makeGlowDotTex() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255, 255, 232, 1.0)');
    g.addColorStop(0.35, 'rgba(255, 214, 96, 0.85)');
    g.addColorStop(0.75, 'rgba(255, 172, 48, 0.25)');
    g.addColorStop(1.0, 'rgba(255, 172, 48, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function createGameplay(scene, BeachMath, opts) {
    opts = opts || {};
    var group = new T3.Group();
    group.name = 'LanternGameplayGroup';
    scene.add(group);

    var glowTex = makeGlowDotTex();

    // ---------- 1. Delicate 3D Firefly Breadcrumb Trail (10 subtle golden motes) ----------
    var TRAIL_COUNT = 10;
    var trailSprites = [];
    var trailMat = new T3.SpriteMaterial({
      map: glowTex,
      color: 0xffe488,
      transparent: true,
      opacity: 0.52,
      blending: T3.AdditiveBlending,
      depthWrite: false
    });
    for (var i = 0; i < TRAIL_COUNT; i++) {
      var sp = new T3.Sprite(trailMat);
      sp.scale.set(0.22, 0.22, 1);
      sp.visible = false;
      group.add(sp);
      trailSprites.push(sp);
    }

    // ---------- 2. Mini-Game 1: Flying Ring Coin Rush (6 Golden Sky Rings) ----------
    var ringGeo = new T3.TorusGeometry(0.92, 0.10, 10, 28);
    var skyRings = [];
    var ringsCollected = 0;

    for (var r = 0; r < SKY_RING_SPOTS.length; r++) {
      var cfg = SKY_RING_SPOTS[r];
      var mat = new T3.MeshStandardMaterial({
        color: 0xffd24c,
        emissive: new T3.Color(0xffa822),
        emissiveIntensity: 0.95,
        roughness: 0.26,
        metalness: 0.65
      });
      var mesh = new T3.Mesh(ringGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.rotation.y = cfg.rotY;
      group.add(mesh);

      var halo = new T3.Sprite(new T3.SpriteMaterial({
        map: glowTex,
        color: 0xffe680,
        transparent: true,
        opacity: 0.55,
        blending: T3.AdditiveBlending,
        depthWrite: false
      }));
      halo.scale.set(2.9, 2.9, 1);
      mesh.add(halo);

      skyRings.push({
        index: r,
        x: cfg.x,
        baseY: cfg.y,
        z: cfg.z,
        rotY: cfg.rotY,
        collected: false,
        mesh: mesh,
        mat: mat,
        halo: halo
      });
    }

    // ---------- 3. Rechargeable Magic Fly Energy (0..100%) ----------
    var flyEnergy = 100;
    var DRAIN_PER_SEC = 9.0;    // ~11s flight per full bar
    var REGEN_PER_SEC = 14.0;   // recharges on sand

    function addFlyEnergy(amount) {
      flyEnergy = Math.max(0, Math.min(100, flyEnergy + amount));
      return flyEnergy;
    }

    function getFlyEnergy() {
      return flyEnergy;
    }

    function resetRings() {
      ringsCollected = 0;
      for (var i = 0; i < skyRings.length; i++) {
        var R = skyRings[i];
        R.collected = false;
        R.mesh.visible = true;
        R.mesh.scale.setScalar(1);
        R.mat.color.setHex(0xffd24c);
        R.mat.emissive.setHex(0xffa822);
        R.halo.material.opacity = 0.55;
      }
    }

    function update(dt, elapsed, playerState, targetObj, isFlying, callbacks) {
      var safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.06);

      // Update Fly Energy
      if (isFlying) {
        flyEnergy = Math.max(0, flyEnergy - DRAIN_PER_SEC * safeDt);
        if (flyEnergy <= 0.1 && callbacks && typeof callbacks.onEnergyEmpty === 'function') {
          callbacks.onEnergyEmpty();
        }
      } else if (flyEnergy < 100) {
        flyEnergy = Math.min(100, flyEnergy + REGEN_PER_SEC * safeDt);
      }

      // Update 3D Glowing Story Trail from player -> active objective
      if (playerState && targetObj) {
        var dx = targetObj.x - playerState.x;
        var dz = targetObj.z - playerState.z;
        var dist = Math.hypot(dx, dz);
        var showTrail = dist > 2.4;
        for (var i = 0; i < TRAIL_COUNT; i++) {
          var sp = trailSprites[i];
          if (!showTrail) {
            sp.visible = false;
            continue;
          }
          // Animated flow moving smoothly toward the objective
          var frac = ((i / TRAIL_COUNT) + (elapsed * 0.28)) % 1.0;
          if (frac < 0.08 || frac > 0.94) {
            sp.visible = false;
            continue;
          }
          var tx = playerState.x + dx * frac;
          var tz = playerState.z + dz * frac;
          var ty = BeachMath.heightAt(tx, tz) + 0.34 + Math.sin(elapsed * 3.8 + i * 0.7) * 0.09;
          sp.position.set(tx, ty, tz);
          var sc = 0.16 + 0.10 * Math.sin(frac * Math.PI);
          sp.scale.set(sc, sc, 1);
          sp.visible = true;
        }
      } else {
        for (var j = 0; j < TRAIL_COUNT; j++) {
          trailSprites[j].visible = false;
        }
      }

      // Animate Sky Rings & detect fly-through collection!
      for (var r = 0; r < skyRings.length; r++) {
        var R = skyRings[r];
        if (R.collected) continue;
        R.mesh.position.y = R.baseY + Math.sin(elapsed * 2.2 + r * 1.1) * 0.22;
        R.mesh.rotation.y = R.rotY + Math.sin(elapsed * 1.4 + r) * 0.22;
        var pulse = 0.95 + 0.08 * Math.sin(elapsed * 3.6 + r);
        R.mesh.scale.setScalar(pulse);

        // Collect STRICTLY when actively flying high over the ocean (never from the beach or at spawn!)
        if (elapsed > 1.2 && isFlying && playerState && playerState.flyHeight >= 1.15) {
          var pDist = Math.hypot(
            playerState.x - R.x,
            (playerState.y + 0.85) - R.mesh.position.y,
            playerState.z - R.z
          );
          if (pDist < 2.0) {
            R.collected = true;
            R.mesh.visible = false;
            ringsCollected++;
            addFlyEnergy(25);
            if (callbacks && typeof callbacks.onRingCollected === 'function') {
              callbacks.onRingCollected({
                index: R.index,
                collected: ringsCollected,
                total: skyRings.length,
                allRings: ringsCollected >= skyRings.length
              });
            }
          }
        }
      }
    }

    function getState() {
      return {
        flyEnergy: Math.round(flyEnergy),
        ringsCollected: ringsCollected,
        ringsTotal: skyRings.length,
        allRings: ringsCollected >= skyRings.length
      };
    }

    return {
      update: update,
      addFlyEnergy: addFlyEnergy,
      getFlyEnergy: getFlyEnergy,
      resetRings: resetRings,
      getNextRing: function () {
        for (var i = 0; i < skyRings.length; i++) {
          if (!skyRings[i].collected) return skyRings[i];
        }
        return null;
      },
      getState: getState
    };
  }

  root.LanternGameplay = {
    createGameplay: createGameplay,
    SKY_RING_SPOTS: SKY_RING_SPOTS
  };
})(window);
