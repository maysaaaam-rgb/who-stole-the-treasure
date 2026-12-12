/* ═══════════════════════════════════════════════════════════════
   Lantern Island 3D Dusk Beach — Characters Module
   island/lantern/js/characters.js

   Exports window.LanternCharacters:
     createCharacters(scene, BeachMath, opts) -> Promise<{
       player: { group, setPose(mode), setPosition(x,y,z), setYaw(y), getPosition() },
       keeper: { group, lanternLight, lanternPos(), isTalking, setTalking(bool) },
       isKeeperStandIn: boolean,
       update(dt, elapsed, playerState, callbacks),
       triggerPlayerWave()
     }>

   Notes:
   - Classic script (no ES modules, no CDNs). Expects global THREE, THREE.GLTFLoader,
     and optionally THREE.BufferGeometryUtils.
   - Kid avatar loading, skeleton cloning, A-pose arm-splay relaxation, bone-based
     idle/walk/wave poses, and team shirt texture swap are cleanly adapted from
     island/planet/planet.js.
   - Reuses existing assets relative to island/lantern.html:
       planet/models/kid-boy.glb
       planet/models/kid-girl.glb
       planet/models/tex/kid-boy-<team>.jpg
       planet/models/tex/kid-girl-<team>.jpg
   - Future Tripo Keeper model hook:
       Drop the finished model at island/lantern/models/keeper.glb and either set
       KEEPER_GLB_READY = true below, pass opts.keeperGlb = true, or open the page
       with ?keeperGlb=1. Kept disabled by default so the page makes ZERO 404 requests.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  // Set to true once island/lantern/models/keeper.glb exists on disk.
  var KEEPER_GLB_READY = false;
  var KEEPER_GLB_URL = 'lantern/models/keeper.glb';

  var VALID_TEAMS = { pink: 1, blue: 1, yellow: 1, green: 1 };
  var KID_HEIGHT = 1.55;
  var KEEPER_HEIGHT = 1.85;

  // Reusable scratch math objects (zero per-frame GC churn)
  var AX_L = new T3.Vector3(1, 0, 0);
  var AX_U = new T3.Vector3(0, 1, 0);
  var AX_F = new T3.Vector3(0, 0, 1);
  var _bq = new T3.Quaternion();
  var _bpw = new T3.Quaternion();
  var _bpwi = new T3.Quaternion();
  var _brq = new T3.Quaternion();
  var _bax = new T3.Vector3();
  var _tmpVec = new T3.Vector3();

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function sanitizeTeam(team) {
    var t = String(team || 'yellow').toLowerCase();
    return VALID_TEAMS[t] ? t : 'yellow';
  }

  function groundY(BeachMath, x, z) {
    if (BeachMath && typeof BeachMath.heightAt === 'function') {
      var h = BeachMath.heightAt(x, z);
      return Number.isFinite(h) ? h : 0;
    }
    return 0;
  }

  /* ---------- Soft Procedural Textures (Contact Shadow & Lantern Halo) ---------- */
  var _shadowTex = null;
  function getContactShadowTexture() {
    if (_shadowTex) return _shadowTex;
    var cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    var ctx = cv.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(32, 22, 46, 0.46)');
    g.addColorStop(0.55, 'rgba(32, 22, 46, 0.22)');
    g.addColorStop(1.0, 'rgba(32, 22, 46, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _shadowTex = new T3.CanvasTexture(cv);
    if (T3.SRGBColorSpace) _shadowTex.colorSpace = T3.SRGBColorSpace;
    return _shadowTex;
  }

  function makeContactShadow(radius) {
    var geo = new T3.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    var mat = new T3.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    var mesh = new T3.Mesh(geo, mat);
    mesh.position.y = 0.028;
    mesh.renderOrder = 2;
    return mesh;
  }

  var _glowTex = null;
  function getLanternGlowTexture() {
    if (_glowTex) return _glowTex;
    var cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    var ctx = cv.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0.0, 'rgba(255, 250, 220, 0.95)');
    g.addColorStop(0.24, 'rgba(255, 206, 108, 0.68)');
    g.addColorStop(0.55, 'rgba(255, 152, 52, 0.24)');
    g.addColorStop(1.0, 'rgba(255, 118, 24, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _glowTex = new T3.CanvasTexture(cv);
    if (T3.SRGBColorSpace) _glowTex.colorSpace = T3.SRGBColorSpace;
    return _glowTex;
  }

  /* ---------- Asset Loaders ---------- */
  function loadGLB(url) {
    return new Promise(function (resolve) {
      if (!T3 || !T3.GLTFLoader) {
        resolve(null);
        return;
      }
      var loader = new T3.GLTFLoader();
      loader.load(
        url,
        function (gltf) { resolve(gltf); },
        undefined,
        function () { resolve(null); }
      );
    });
  }

  function loadTexture(url) {
    return new Promise(function (resolve) {
      var loader = new T3.TextureLoader();
      loader.load(
        url,
        function (tex) {
          tex.flipY = false;
          if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
          tex.anisotropy = 4;
          resolve(tex);
        },
        undefined,
        function () { resolve(null); }
      );
    });
  }

  /* ---------- Kid Avatar Rig & Pose Helper (adapted from island/planet/planet.js) ---------- */
  function cloneSkinnedScene(gltfScene) {
    var clone = gltfScene.clone(true);
    var cloneBones = {};
    clone.traverse(function (o) {
      if (o.isBone) cloneBones[o.name] = o;
    });
    clone.traverse(function (o) {
      if (o.isSkinnedMesh && o.skeleton) {
        var bones = o.skeleton.bones.map(function (b) { return cloneBones[b.name] || b; });
        var invs = o.skeleton.boneInverses.map(function (m) { return m.clone(); });
        o.skeleton = new T3.Skeleton(bones, invs);
        o.bind(o.skeleton, o.bindMatrix.clone());
      }
    });
    return clone;
  }

  // Procedural full-joint skeletal pose evaluator (pelvis counter-twist, shoulders, elbows, knees, ankles)
  function evalKidPose(mode, t, phase, seed, strideAmp) {
    var P = {
      thighL: 0, thighR: 0, kneeL: 0.06, kneeR: 0.06, footL: 0, footR: 0,
      armL: 0, armR: 0, liftL: 0.09, liftR: 0.09, elbowL: -0.26, elbowR: -0.26,
      shL: 0, shR: 0, hipY: 0, hipR: 0,
      lean: 0, twist: 0, headP: 0, headY: 0, headR: 0, bob: 0, bodyR: 0, bodyP: 0, jump: 0
    };
    var amp = strideAmp != null ? strideAmp : 1.0;
    var s, c;

    if (mode === 'walk') {
      s = Math.sin(phase);
      c = Math.cos(phase);
      // Clean, natural human walking stride (zero foot-skating or twisting)
      P.thighL = -0.46 * s * amp;
      P.thighR = 0.46 * s * amp;
      P.kneeL = 0.08 + 0.54 * amp * Math.max(0, -Math.sin(phase - 0.85));
      P.kneeR = 0.08 + 0.54 * amp * Math.max(0, Math.sin(phase - 0.85));
      P.footL = -0.16 * amp * Math.max(0, c);
      P.footR = -0.16 * amp * Math.max(0, -c);
      P.armL = 0.48 * s * amp;
      P.armR = -0.48 * s * amp;
      P.elbowL = -0.26 - 0.22 * amp * Math.max(0, s);
      P.elbowR = -0.26 - 0.22 * amp * Math.max(0, -s);
      P.liftL = 0.10;
      P.liftR = 0.10;
      P.lean = 0.07 * amp;
      P.twist = 0.10 * s * amp;
      P.headP = -0.03;
      P.bob = (0.032 * Math.abs(c) - 0.01) * amp;
    } else if (mode === 'run') {
      s = Math.sin(phase);
      c = Math.cos(phase);
      // Smooth athletic human jog/sprint (balanced knee lift & bent arms, zero flailing)
      P.thighL = -0.76 * s;
      P.thighR = 0.76 * s;
      P.kneeL = 0.16 + 0.96 * Math.max(0, -Math.sin(phase - 0.8));
      P.kneeR = 0.16 + 0.96 * Math.max(0, Math.sin(phase - 0.8));
      P.footL = -0.24 * Math.max(0, c);
      P.footR = -0.24 * Math.max(0, -c);
      P.armL = 0.78 * s;
      P.armR = -0.78 * s;
      P.elbowL = -0.92 - 0.24 * Math.max(0, s);
      P.elbowR = -0.92 - 0.24 * Math.max(0, -s);
      P.liftL = 0.14;
      P.liftR = 0.14;
      P.lean = 0.16;
      P.twist = 0.16 * s;
      P.headP = -0.09;
      P.bob = 0.055 * Math.abs(c) - 0.016;
    } else if (mode === 'crouch') {
      // Natural crouched pose with sneakers planted firmly ON the sand (zero sinking)
      P.thighL = -0.78;
      P.thighR = -0.72;
      P.kneeL = 1.32;
      P.kneeR = 1.24;
      P.footL = -0.36;
      P.footR = -0.34;
      P.lean = 0.34;
      P.headP = -0.22;
      P.armL = 0.38;
      P.armR = 0.38;
      P.elbowL = -0.82;
      P.elbowR = -0.82;
      P.liftL = 0.22;
      P.liftR = 0.22;
      P.bob = -0.14 + 0.012 * Math.sin(t * 2.6);
    } else if (mode === 'jump') {
      // Athletic mid-air jump pose (bent pumping arms & tucked knees — zero T-pose!)
      P.thighL = -0.76;
      P.thighR = -0.44;
      P.kneeL = 1.22;
      P.kneeR = 0.90;
      P.footL = 0.28;
      P.footR = 0.24;
      P.liftL = 0.58;
      P.liftR = 0.58;
      P.armL = 1.05;
      P.armR = 0.88;
      P.elbowL = -0.95;
      P.elbowR = -0.85;
      P.lean = 0.16;
      P.headP = -0.14;
    } else if (mode === 'fly') {
      // Sleek superhero gliding flight pose (arms swept back dynamically, pitched forward — zero T-pose!)
      P.liftL = 0.48 + 0.08 * Math.sin(t * 4.8);
      P.liftR = 0.48 + 0.08 * Math.sin(t * 4.8);
      P.armL = -0.82 + 0.08 * Math.cos(t * 3.4);
      P.armR = -0.82 + 0.08 * Math.cos(t * 3.4);
      P.elbowL = -0.38;
      P.elbowR = -0.38;
      P.bodyP = 0.42;
      P.bodyR = 0.14 * Math.sin(t * 2.4);
      P.lean = 0.16;
      P.headP = -0.32;
      P.headY = 0.14 * Math.sin(t * 1.6);
      P.thighL = -0.22 + 0.07 * Math.sin(t * 4.2);
      P.thighR = -0.32 - 0.07 * Math.sin(t * 4.2);
      P.kneeL = 0.34;
      P.kneeR = 0.44;
      P.footL = 0.34;
      P.footR = 0.38;
      P.bob = 0.10 * Math.sin(t * 3.8);
    } else if (mode === 'cheer') {
      // Joyful celebration cheer: both arms raised high, happy bounce, bright upward gaze!
      var ch = Math.sin(t * 9.5);
      P.liftL = 2.68 + 0.14 * ch;
      P.liftR = 2.68 - 0.14 * ch;
      P.armL = 0.25;
      P.armR = 0.25;
      P.elbowL = -0.35 + 0.22 * ch;
      P.elbowR = -0.35 - 0.22 * ch;
      P.lean = -0.08;
      P.headP = -0.16;
      P.headY = 0.16 * Math.sin(t * 4.5);
      P.bob = 0.085 * Math.abs(Math.sin(t * 6.2));
      P.kneeL = 0.16 * Math.max(0, -ch);
      P.kneeR = 0.16 * Math.max(0, ch);
    } else if (mode === 'wave') {
      P.headY = 0.28;
      P.headR = -0.07;
      P.lean = -0.04;
      P.bodyR = -0.04;
      P.liftR = 2.62;
      P.armR = -0.12;
      P.elbowR = -0.35 + 0.52 * Math.sin(t * 10.8);
      P.liftL = 0.14;
      P.elbowL = -0.28;
      P.bob = 0.016 * Math.sin(t * 6.5);
    } else {
      // Natural relaxed explorer idle (arms down at sides, gentle breathing + soft beach gaze)
      P.lean = 0.024 * Math.sin(t * 1.9 + seed);
      P.headY = 0.24 * Math.sin(t * 0.6 + seed);
      P.headP = 0.04 * Math.sin(t * 1.2 + seed);
      P.armL = 0.045 * Math.sin(t * 1.9 + seed);
      P.armR = -0.045 * Math.sin(t * 1.9 + seed);
      P.bodyR = 0.02 * Math.sin(t * 1.05 + seed);
      P.bob = 0.012 * Math.sin(t * 3.1 + seed);
      P.kneeL = 0.07 + 0.04 * Math.max(0, Math.sin(t * 1.05 + seed));
      P.kneeR = 0.07 + 0.04 * Math.max(0, -Math.sin(t * 1.05 + seed));
    }
    return P;
  }

  function buildPlayerAvatar(opts) {
    var kind = opts.isGirl ? 'girl' : 'boy';
    var team = sanitizeTeam(opts.team);
    var bodyUrl = 'planet/models/kid-' + kind + '.glb';
    var texUrl = 'planet/models/tex/kid-' + kind + '-' + team + '.jpg';

    return Promise.all([loadGLB(bodyUrl), loadTexture(texUrl)]).then(function (res) {
      var gltf = res[0];
      var tex = res[1];

      var group = new T3.Group();
      group.name = 'LanternPlayer';
      var bodyG = new T3.Group();
      var inner = new T3.Group();
      group.add(bodyG);
      bodyG.add(inner);

      var shadowDisc = makeContactShadow(0.46);
      group.add(shadowDisc);

      // Soft golden stardust aura shown whenever the explorer is flying
      var flyAuraMat = new T3.SpriteMaterial({
        map: getLanternGlowTexture(),
        color: 0xffdc72,
        transparent: true,
        opacity: 0.0,
        blending: T3.AdditiveBlending,
        depthWrite: false
      });
      var flyAura = new T3.Sprite(flyAuraMat);
      flyAura.position.set(0, 0.85, -0.18);
      flyAura.scale.set(2.1, 2.1, 1);
      bodyG.add(flyAura);

      var bones = {};
      var rest = {};
      var outL = 0.68;
      var outR = 0.68;

      if (gltf && gltf.scene) {
        var model = cloneSkinnedScene(gltf.scene);
        inner.add(model);

        model.traverse(function (o) {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = false;
            o.frustumCulled = false;
            if (o.material) {
              o.material = o.material.clone();
              o.material.metalness = 0.0;
              o.material.roughness = 0.72;
              if (tex) {
                o.material.map = tex;
              }
              o.material.needsUpdate = true;
            }
          }
          if (o.isBone) {
            var k = o.name.replace(/^mixamorig:?/, '');
            bones[k] = o;
            rest[k] = o.quaternion.clone();
          }
        });

        // Normalize height cleanly to 1.55m and ground feet at y = 0 (at identity rotation)
        group.updateMatrixWorld(true);
        var box = new T3.Box3().setFromObject(model);
        var rawH = Math.max(box.max.y - box.min.y, 0.01);
        var s = KID_HEIGHT / rawH;
        model.scale.multiplyScalar(s);
        model.position.y -= box.min.y * s;
        group.updateMatrixWorld(true);

        // Align model front strictly to +Z using LeftArm -> RightArm vector (from planet.js)
        if (bones.LeftArm && bones.RightArm) {
          var pa = new T3.Vector3();
          var pb = new T3.Vector3();
          bones.LeftArm.getWorldPosition(pa);
          bones.RightArm.getWorldPosition(pb);
          var left = pa.sub(pb);
          left.y = 0;
          if (left.lengthSq() > 1e-6) {
            left.normalize();
            var fwd = new T3.Vector3().crossVectors(left, AX_U).normalize();
            inner.rotation.y = -Math.atan2(fwd.x, fwd.z);
            group.updateMatrixWorld(true);
          }
        }

        // Measure A-pose arm splay angles so idle relaxes arms naturally down to sides
        if (bones.LeftArm && bones.LeftForeArm && bones.RightArm && bones.RightForeArm) {
          var measureArm = function (armName, foreName, sg) {
            var p1 = new T3.Vector3();
            var p2 = new T3.Vector3();
            bones[armName].getWorldPosition(p1);
            bones[foreName].getWorldPosition(p2);
            var d = p2.sub(p1);
            return Math.atan2(sg * d.x, -d.y);
          };
          outL = measureArm('LeftArm', 'LeftForeArm', 1);
          outR = measureArm('RightArm', 'RightForeArm', -1);
        }
      } else {
        // Minimal safety fallback if GLB ever failed to decode
        var teamHex = { pink: 0xff5fa2, blue: 0x4f9dff, yellow: 0xffb320, green: 0x2fc58a }[team] || 0xffb320;
        var fbBody = new T3.Mesh(
          new T3.CapsuleGeometry(0.24, 0.65, 8, 12),
          new T3.MeshStandardMaterial({ color: teamHex, roughness: 0.72 })
        );
        fbBody.position.y = 0.65;
        fbBody.castShadow = true;
        var fbHead = new T3.Mesh(
          new T3.SphereGeometry(0.22, 14, 12),
          new T3.MeshStandardMaterial({ color: 0xffd2b3, roughness: 0.72 })
        );
        fbHead.position.y = 1.28;
        fbHead.castShadow = true;
        inner.add(fbBody, fbHead);
      }

      var seed = 1.7;
      var pose = 'idle';
      var stateT = 0;
      var walkPhase = 0;
      var waveTimer = 0;
      var flyMode = false;
      var flyBoostTimer = 0;
      var flyBoostLift = 0;
      var curP = evalKidPose('idle', 0, 0, seed, 1.0);

      function rotBone(name, axis, ang) {
        if (!ang) return;
        var b = bones[name];
        if (!b || !b.parent) return;
        bodyG.getWorldQuaternion(_bq);
        _bax.copy(axis).applyQuaternion(_bq);
        _brq.setFromAxisAngle(_bax, ang);
        b.parent.getWorldQuaternion(_bpw);
        _bpwi.copy(_bpw).invert();
        b.quaternion.premultiply(_bpwi.multiply(_brq).multiply(_bpw));
      }

      function setPoseInternal(mode) {
        var next = (mode === 'walk' || mode === 'run' || mode === 'wave' || mode === 'fly' || mode === 'crouch' || mode === 'jump') ? mode : 'idle';
        if (pose !== next) {
          pose = next;
          stateT = 0;
        }
      }

      function updateRig(dt, speed) {
        var safeDt = clamp(dt || 0.016, 0.001, 0.1);
        stateT += safeDt;

        if (flyBoostTimer > 0) {
          flyBoostTimer = Math.max(0, flyBoostTimer - safeDt);
          var boostArc = Math.sin((flyBoostTimer / 2.8) * Math.PI);
          flyBoostLift += (Math.max(0, boostArc) * 1.95 - flyBoostLift) * Math.min(1, safeDt * 10);
          setPoseInternal('fly');
        } else {
          flyBoostLift += (0 - flyBoostLift) * Math.min(1, safeDt * 9);
        }

        if (waveTimer > 0) {
          waveTimer -= safeDt;
          if (waveTimer <= 0 && pose === 'wave') {
            setPoseInternal(flyMode ? 'fly' : 'idle');
          }
        }

        var effSpeed = typeof speed === 'number' && Number.isFinite(speed) ? Math.max(0, speed) : null;
        if (flyMode || flyBoostTimer > 0) {
          setPoseInternal('fly');
        } else if (pose !== 'crouch' && pose !== 'jump' && effSpeed !== null) {
          if (effSpeed > 4.25) {
            waveTimer = 0;
            setPoseInternal('run');
          } else if (effSpeed > 0.22) {
            // Walking cancels a lingering wave smoothly
            waveTimer = 0;
            setPoseInternal('walk');
          } else if (effSpeed <= 0.08 && waveTimer <= 0 && (pose === 'walk' || pose === 'run' || pose === 'fly')) {
            setPoseInternal('idle');
          }
        }

        var strideAmp = 1.0;
        if (pose === 'run') {
          var rVal = effSpeed !== null ? effSpeed : 6.0;
          walkPhase += safeDt * clamp(rVal * 2.05, 9.5, 13.8);
        } else if (pose === 'walk') {
          var sVal = effSpeed !== null ? effSpeed : 3.4;
          var freq = clamp(sVal * 2.25, 4.2, 11.5);
          walkPhase += safeDt * freq;
          strideAmp = clamp(sVal / 3.2, 0.45, 1.15);
        }

        var tgt = evalKidPose(pose, stateT, walkPhase, seed, strideAmp);
        var fast = (pose === 'walk' || pose === 'run' || pose === 'wave' || pose === 'fly');
        var rate = 1 - Math.exp(-safeDt * (fast ? 17 : 10));
        for (var key in tgt) {
          curP[key] += (tgt[key] - curP[key]) * rate;
        }

        var isAirborne = flyMode || flyBoostLift > 0.06;
        bodyG.position.set(0, curP.bob + curP.jump + flyBoostLift, 0);
        bodyG.rotation.set(0, 0, 0);
        if (curP.bodyP) bodyG.rotateOnAxis(AX_L, curP.bodyP);
        if (curP.bodyR) bodyG.rotateOnAxis(AX_F, curP.bodyR);
        if (flyBoostTimer > 0) {
          bodyG.rotateOnAxis(AX_U, (2.8 - flyBoostTimer) * 2.25);
        }
        // Golden flying aura glow & altitude-scaled contact shadow
        var targetAura = isAirborne ? 0.65 : 0.0;
        flyAuraMat.opacity += (targetAura - flyAuraMat.opacity) * Math.min(1, safeDt * 8);
        var auraScale = 2.0 + 0.24 * Math.sin(stateT * 5.0);
        flyAura.scale.set(auraScale, auraScale, 1);
        var shadowScale = isAirborne ? 0.52 : 1.0;
        shadowDisc.scale.set(shadowScale, 1, shadowScale);
        group.updateMatrixWorld(true);

        for (var n in rest) {
          bones[n].quaternion.copy(rest[n]);
        }

        rotBone('Spine', AX_L, curP.lean * 0.5);
        rotBone('Spine1', AX_L, curP.lean * 0.3);
        rotBone('Spine1', AX_U, curP.twist);
        rotBone('Spine2', AX_L, curP.lean * 0.2);
        rotBone('Neck', AX_L, curP.headP * 0.4);
        rotBone('Head', AX_L, curP.headP * 0.6 - curP.lean * 0.4);
        rotBone('Head', AX_U, curP.headY);
        rotBone('Head', AX_F, curP.headR);
        rotBone('LeftArm', AX_F, -(outL - curP.liftL));
        rotBone('RightArm', AX_F, (outR - curP.liftR));
        rotBone('LeftArm', AX_L, -curP.armL);
        rotBone('RightArm', AX_L, -curP.armR);
        rotBone('LeftForeArm', AX_L, curP.elbowL);
        rotBone('RightForeArm', AX_L, curP.elbowR);
        rotBone('LeftUpLeg', AX_L, curP.thighL);
        rotBone('RightUpLeg', AX_L, curP.thighR);
        rotBone('LeftLeg', AX_L, curP.kneeL);
        rotBone('RightLeg', AX_L, curP.kneeR);
        rotBone('LeftFoot', AX_L, curP.footL - (curP.kneeL - 0.06) * 0.35 - curP.thighL * 0.3);
        rotBone('RightFoot', AX_L, curP.footR - (curP.kneeR - 0.06) * 0.35 - curP.thighR * 0.3);
      }

      // Snap immediately into relaxed idle pose on frame 0 (never A-pose!)
      updateRig(0.016, 0);

      // ---------- Live 3D Texture Swap & Wearable Shop Gear (Hat / Backpack / Parrot / Aura) ----------
      var currentKind = kind;
      var currentTeam = team;
      var gearSlots = { hat: null, backpack: null, pet: null, auraColor: null };
      var gearCache = {};

      // Floating companion pivot attached to bodyG so parrot ALWAYS stays with jumping/crouching/flying!
      var petPivot = new T3.Group();
      petPivot.position.set(0.58, 1.36, -0.04);
      bodyG.add(petPivot);

      // Subtle tasteful magical shop aura shimmer
      var shopAuraMat = new T3.SpriteMaterial({
        map: getLanternGlowTexture(),
        color: 0xffd268,
        transparent: true,
        opacity: 0.0,
        blending: T3.AdditiveBlending,
        depthWrite: false
      });
      var shopAura = new T3.Sprite(shopAuraMat);
      shopAura.position.set(0, 0.85, -0.18);
      shopAura.scale.set(1.45, 1.45, 1);
      bodyG.add(shopAura);

      function applyTextureToModel(targetObj, newTex) {
        if (!targetObj || !newTex) return;
        targetObj.traverse(function (o) {
          if (o.isMesh && o.material) {
            o.material.map = newTex;
            o.material.needsUpdate = true;
          }
        });
      }

      function setAppearance(nextOpts) {
        nextOpts = nextOpts || {};
        var nextKind = nextOpts.isGirl ? 'girl' : 'boy';
        var nextTeam = sanitizeTeam(nextOpts.team || currentTeam);
        currentTeam = nextTeam;
        var nextTexUrl = 'planet/models/tex/kid-' + nextKind + '-' + nextTeam + '.jpg';

        if (nextKind === currentKind) {
          return loadTexture(nextTexUrl).then(function (newTex) {
            applyTextureToModel(inner, newTex);
          });
        }

        currentKind = nextKind;
        var nextBodyUrl = 'planet/models/kid-' + nextKind + '.glb';
        return Promise.all([loadGLB(nextBodyUrl), loadTexture(nextTexUrl)]).then(function (pair) {
          var nextGltf = pair[0];
          var nextTex = pair[1];
          if (!nextGltf || !nextGltf.scene) return;

          // Clear previous model & bone map
          while (inner.children.length > 0) {
            inner.remove(inner.children[0]);
          }
          inner.rotation.set(0, 0, 0);
          bones = {};
          rest = {};

          var nextModel = cloneSkinnedScene(nextGltf.scene);
          // Measure bounds in local origin BEFORE adding to positioned group so model never shifts underground!
          nextModel.updateMatrixWorld(true);
          var nb = new T3.Box3().setFromObject(nextModel);
          var nh = Math.max(nb.max.y - nb.min.y, 0.01);
          var ns = KID_HEIGHT / nh;
          nextModel.scale.multiplyScalar(ns);
          nextModel.position.y -= nb.min.y * ns;

          inner.add(nextModel);
          nextModel.traverse(function (o) {
            if (o.isMesh) {
              o.castShadow = true;
              o.receiveShadow = false;
              o.frustumCulled = false;
              if (o.material) {
                o.material = o.material.clone();
                o.material.metalness = 0.0;
                o.material.roughness = 0.72;
                if (nextTex) o.material.map = nextTex;
                o.material.needsUpdate = true;
              }
            }
            if (o.isBone) {
              var k = o.name.replace(/^mixamorig:?/, '');
              bones[k] = o;
              rest[k] = o.quaternion.clone();
            }
          });

          // Temporarily zero group yaw & bodyG rotation so alignment & arm-splay measure in clean local space!
          var savedYaw = group.rotation.y;
          group.rotation.y = 0;
          bodyG.rotation.set(0, 0, 0);
          group.updateMatrixWorld(true);
          if (bones.LeftArm && bones.RightArm) {
            var pa2 = new T3.Vector3();
            var pb2 = new T3.Vector3();
            bones.LeftArm.getWorldPosition(pa2);
            bones.RightArm.getWorldPosition(pb2);
            var lf = pa2.sub(pb2);
            lf.y = 0;
            if (lf.lengthSq() > 1e-6) {
              lf.normalize();
              var fw = new T3.Vector3().crossVectors(lf, AX_U).normalize();
              inner.rotation.y = -Math.atan2(fw.x, fw.z);
              group.updateMatrixWorld(true);
            }
          }
          if (bones.LeftArm && bones.LeftForeArm && bones.RightArm && bones.RightForeArm) {
            var measureArm2 = function (armName, foreName, sg) {
              var p1 = new T3.Vector3();
              var p2 = new T3.Vector3();
              bones[armName].getWorldPosition(p1);
              bones[foreName].getWorldPosition(p2);
              var d = p2.sub(p1);
              return Math.atan2(sg * d.x, -d.y);
            };
            outL = measureArm2('LeftArm', 'LeftForeArm', 1);
            outR = measureArm2('RightArm', 'RightForeArm', -1);
          }
          group.rotation.y = savedYaw;
          group.updateMatrixWorld(true);
          updateRig(0.016, 0);
          // Re-attach currently equipped hat/backpack onto new skeleton
          setGear(lastGearState);
        });
      }

      function attachGearGLB(url, parentObj, cfg, slotKey) {
        if (gearSlots[slotKey] && gearSlots[slotKey].parent) {
          gearSlots[slotKey].parent.remove(gearSlots[slotKey]);
          gearSlots[slotKey] = null;
        }
        if (!url || !parentObj) return;
        var finishAttach = function (srcScene) {
          if (!srcScene) return;
          var obj = srcScene.clone(true);
          obj.traverse(function (o) {
            if (o.isMesh) {
              o.castShadow = true;
              o.receiveShadow = false;
            }
          });
          var b = new T3.Box3().setFromObject(obj);
          var sz = new T3.Vector3();
          var ctr = new T3.Vector3();
          b.getSize(sz);
          b.getCenter(ctr);
          var maxDim = Math.max(sz.x, sz.y, sz.z, 0.01);
          var sc = (cfg.targetSize || 0.36) / maxDim;
          obj.scale.setScalar(sc);
          obj.position.set(
            (cfg.pos[0] || 0) - ctr.x * sc,
            (cfg.pos[1] || 0) - ctr.y * sc,
            (cfg.pos[2] || 0) - ctr.z * sc
          );
          if (cfg.rotY) obj.rotation.y = cfg.rotY;
          parentObj.add(obj);
          gearSlots[slotKey] = obj;
        };
        if (gearCache[url]) {
          finishAttach(gearCache[url]);
        } else {
          loadGLB(url).then(function (g) {
            if (g && g.scene) {
              gearCache[url] = g.scene;
              finishAttach(g.scene);
            }
          });
        }
      }

      var lastGearState = {};
      function setGear(gear) {
        lastGearState = gear || {};
        // 1. Hat (snugly fitted on top of hair, crown sized neatly)
        var hatUrl = null;
        var hatCfg = { targetSize: 0.39, pos: [0, 1.45, 0.02], rotY: 0 };
        if (lastGearState.hat === 'hat-explorer') {
          hatUrl = 'planet/models/hat-explorer.glb';
        } else if (lastGearState.hat === 'hat-crown') {
          hatUrl = 'planet/models/hat-crown.glb';
          hatCfg = { targetSize: 0.27, pos: [0, 1.40, 0.0], rotY: 0 };
        }
        attachGearGLB(hatUrl, bodyG, hatCfg, 'hat');

        // 2. Adventure Backpack snugly seated on upper/mid back
        var bpUrl = lastGearState.backpack === 'bp-adv-bag' ? 'planet/models/bp-adv-bag.glb' : null;
        attachGearGLB(bpUrl, bodyG, { targetSize: 0.43, pos: [0, 0.94, -0.22], rotY: Math.PI }, 'backpack');

        // 3. Flying Island Parrot Companion beside right shoulder (parented to bodyG!)
        var petUrl = lastGearState.pet === 'pet-parrot' ? 'planet/models/parrot.glb' : null;
        attachGearGLB(petUrl, petPivot, { targetSize: 0.38, pos: [0, 0, 0], rotY: 0.25 }, 'pet');

        // 4. Subtle Magical Shop Aura
        var auraMap = {
          'aura-stars': 0xffe066,
          'aura-fire': 0xff6b35,
          'aura-wings': 0x64d2ff,
          'aura-knight': 0xc8a2ff
        };
        var hex = auraMap[lastGearState.aura];
        if (hex) {
          shopAuraMat.color.setHex(hex);
          shopAuraMat.opacity = 0.26;
        } else {
          shopAuraMat.opacity = 0.0;
        }
      }

      var origUpdateRig = updateRig;
      updateRig = function (dt, speed) {
        origUpdateRig(dt, speed);
        // Keep hat & backpack naturally synced to torso lean during crouch/run/fly
        if (gearSlots.hat) {
          gearSlots.hat.position.z = 0.01 + curP.lean * 0.40;
          gearSlots.hat.position.y = 1.45 - Math.abs(curP.lean) * 0.14;
          gearSlots.hat.rotation.x = curP.lean * 0.50;
        }
        if (gearSlots.backpack) {
          gearSlots.backpack.position.z = -0.22 + curP.lean * 0.24;
          gearSlots.backpack.position.y = 0.94 - Math.abs(curP.lean) * 0.06;
          gearSlots.backpack.rotation.x = -curP.lean * 0.65;
        }
        if (gearSlots.pet) {
          // Yuka-style smooth spring-steering companion hover (swoops ahead when sprinting/flying!)
          var petDt = clamp(dt || 0.016, 0.001, 0.1);
          var moveFactor = typeof speed === 'number' ? Math.min(1, speed / 5.5) : 0;
          var targetPetX = 0.56 + Math.sin(stateT * 1.9) * 0.08;
          var targetPetY = 1.38 + moveFactor * 0.16 + Math.sin(stateT * 4.2) * 0.09;
          var targetPetZ = -0.06 + moveFactor * 0.28 + Math.cos(stateT * 2.4) * 0.06;
          var pBlend = 1 - Math.exp(-petDt * 7.5);
          petPivot.position.x += (targetPetX - petPivot.position.x) * pBlend;
          petPivot.position.y += (targetPetY - petPivot.position.y) * pBlend;
          petPivot.position.z += (targetPetZ - petPivot.position.z) * pBlend;
          petPivot.rotation.z = Math.sin(stateT * 4.6) * (0.08 + moveFactor * 0.12);
          petPivot.rotation.x = moveFactor * 0.24;
        }
        if (shopAuraMat.opacity > 0.01) {
          var sPulse = 1.42 + Math.sin(stateT * 3.6) * 0.14;
          shopAura.scale.set(sPulse, sPulse, 1);
        }
      };

      return {
        group: group,
        setPose: function (mode) {
          if (mode === 'wave') waveTimer = 1.9;
          else waveTimer = 0;
          setPoseInternal(mode);
        },
        setPosition: function (x, y, z) {
          var py = (typeof y === 'number' && Number.isFinite(y)) ? y : 0;
          group.position.set(x, py, z);
        },
        setYaw: function (y) {
          group.rotation.y = y || 0;
        },
        getPosition: function () {
          return group.position.clone();
        },
        triggerWave: function () {
          waveTimer = 1.9;
          setPoseInternal('wave');
        },
        setFlying: function (on) {
          flyMode = !!on;
          setPoseInternal(flyMode ? 'fly' : 'idle');
        },
        triggerFlyCelebration: function (dur) {
          flyBoostTimer = typeof dur === 'number' ? dur : 2.8;
          setPoseInternal('fly');
        },
        clearFlyCelebration: function () {
          flyBoostTimer = 0;
          flyBoostLift = 0;
          if (!flyMode) {
            curP.bodyP = 0;
            curP.bodyR = 0;
            bodyG.position.set(0, 0, 0);
            bodyG.rotation.set(0, 0, 0);
            setPoseInternal('idle');
          }
        },
        setAppearance: setAppearance,
        setGear: setGear,
        _updateRig: updateRig
      };
    });
  }

  /* ---------- Vertex-Colored Geometry Batcher (keeps Keeper draw calls ultra-low) ---------- */
  function makeBakedMesh(parts, material, castShadow, receiveShadow) {
    var geos = [];
    var m4 = new T3.Matrix4();
    var q = new T3.Quaternion();
    var e = new T3.Euler();
    var p = new T3.Vector3();
    var sc = new T3.Vector3();
    var col = new T3.Color();

    for (var i = 0; i < parts.length; i++) {
      var item = parts[i];
      var g = item.geo.index ? item.geo.toNonIndexed() : item.geo.clone();
      item.geo.dispose();
      if (g.attributes.uv) g.deleteAttribute('uv');

      p.set(
        item.pos ? item.pos[0] : 0,
        item.pos ? item.pos[1] : 0,
        item.pos ? item.pos[2] : 0
      );
      e.set(
        item.rot ? item.rot[0] : 0,
        item.rot ? item.rot[1] : 0,
        item.rot ? item.rot[2] : 0
      );
      q.setFromEuler(e);
      sc.set(
        item.scale ? item.scale[0] : 1,
        item.scale ? item.scale[1] : 1,
        item.scale ? item.scale[2] : 1
      );
      m4.compose(p, q, sc);
      g.applyMatrix4(m4);
      if (!g.attributes.normal) g.computeVertexNormals();

      var count = g.attributes.position.count;
      var colors = new Float32Array(count * 3);
      col.set(item.color);
      for (var c = 0; c < count; c++) {
        colors[c * 3] = col.r;
        colors[c * 3 + 1] = col.g;
        colors[c * 3 + 2] = col.b;
      }
      g.setAttribute('color', new T3.BufferAttribute(colors, 3));
      geos.push(g);
    }

    var merged = null;
    if (T3.BufferGeometryUtils && typeof T3.BufferGeometryUtils.mergeGeometries === 'function') {
      merged = T3.BufferGeometryUtils.mergeGeometries(geos, false);
    }

    if (merged) {
      for (var j = 0; j < geos.length; j++) geos[j].dispose();
      var mesh = new T3.Mesh(merged, material);
      mesh.castShadow = !!castShadow;
      mesh.receiveShadow = !!receiveShadow;
      return mesh;
    }

    // Fallback group if BufferGeometryUtils is unavailable
    var fallbackGroup = new T3.Group();
    for (var k = 0; k < geos.length; k++) {
      var m = new T3.Mesh(geos[k], material);
      m.castShadow = !!castShadow;
      m.receiveShadow = !!receiveShadow;
      fallbackGroup.add(m);
    }
    return fallbackGroup;
  }

  /* ---------- Real Glowing Brass Lantern ---------- */
  function buildLanternProp() {
    var pivot = new T3.Group();
    pivot.name = 'KeeperLantern';

    var brassMat = new T3.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.34,
      metalness: 0.68
    });

    // Brass frame: bail handle, domed cap, finial ring, 4 corner struts, warm base dish
    // Origin (0, 0, 0) is the top handle grip inside the Keeper's hand; body hangs downward (-Y).
    var brassParts = [
      // Hanging ring & handle arch
      { geo: new T3.TorusGeometry(0.055, 0.012, 8, 16), color: 0xe3b142, pos: [0, -0.025, 0] },
      // Top cap dome & rim
      { geo: new T3.CylinderGeometry(0.045, 0.12, 0.065, 12), color: 0xd69f34, pos: [0, -0.095, 0] },
      { geo: new T3.CylinderGeometry(0.135, 0.135, 0.022, 12), color: 0xb98224, pos: [0, -0.13, 0] },
      // Bottom base dish & foot
      { geo: new T3.CylinderGeometry(0.132, 0.115, 0.036, 12), color: 0xb98224, pos: [0, -0.355, 0] },
      { geo: new T3.CylinderGeometry(0.105, 0.125, 0.026, 12), color: 0x99691b, pos: [0, -0.382, 0] }
    ];

    // 4 protective brass cage struts around the glass core
    for (var i = 0; i < 4; i++) {
      var ang = (i * Math.PI) / 2 + Math.PI / 4;
      brassParts.push({
        geo: new T3.CylinderGeometry(0.011, 0.011, 0.225, 6),
        color: 0xdba73a,
        pos: [Math.cos(ang) * 0.108, -0.242, Math.sin(ang) * 0.108]
      });
    }

    var brassMesh = makeBakedMesh(brassParts, brassMat, true, false);
    pivot.add(brassMesh);

    // Glowing warm glass core
    var glassMat = new T3.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffa834,
      emissiveIntensity: 2.35,
      roughness: 0.22,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92
    });
    var glassCore = new T3.Mesh(new T3.CylinderGeometry(0.088, 0.084, 0.205, 14), glassMat);
    glassCore.position.set(0, -0.242, 0);
    pivot.add(glassCore);

    // Bright inner candle flame teardrop
    var flameMat = new T3.MeshBasicMaterial({ color: 0xfff8db });
    var flame = new T3.Mesh(new T3.SphereGeometry(0.042, 10, 8), flameMat);
    flame.scale.set(0.85, 1.45, 0.85);
    flame.position.set(0, -0.25, 0);
    pivot.add(flame);

    // Soft additive radial halo sprite
    var glowMat = new T3.SpriteMaterial({
      map: getLanternGlowTexture(),
      color: 0xffcf70,
      transparent: true,
      opacity: 0.88,
      blending: T3.AdditiveBlending,
      depthWrite: false
    });
    var glowSprite = new T3.Sprite(glowMat);
    glowSprite.position.set(0, -0.242, 0);
    glowSprite.scale.set(1.25, 1.25, 1);
    glowSprite.renderOrder = 5;
    pivot.add(glowSprite);

    // Real THREE.PointLight illuminating the dusk sand and approaching child
    var light = new T3.PointLight(0xffb84d, 3.0, 15, 1.5);
    light.position.set(0, -0.242, 0);
    pivot.add(light);

    return {
      pivot: pivot,
      light: light,
      glassCore: glassCore,
      glassMat: glassMat,
      flame: flame,
      glowSprite: glowSprite,
      glowMat: glowMat
    };
  }

  /* ---------- Charming Pixar-Toy Stand-In Keeper ---------- */
  function buildStandInKeeper() {
    var group = new T3.Group();
    group.name = 'LanternKeeperStandIn';

    var shadowDisc = makeContactShadow(0.56);
    group.add(shadowDisc);

    var bodyPivot = new T3.Group();
    group.add(bodyPivot);

    // Shared warm satin cartoon material (receives real PointLight glow nicely)
    var satinMat = new T3.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.66,
      metalness: 0.02
    });
    var glossyMat = new T3.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.14,
      metalness: 0.08
    });
    var buttonMat = new T3.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.32,
      metalness: 0.62
    });

    // 1. Torso, yellow raincoat, pockets, collar, cozy scarf, trousers & rain boots
    var coatYellow = 0xffc125;
    var coatDeep = 0xe89e14;
    var bootNavy = 0x263b5e;
    var pantBlue = 0x354f78;
    var soleGold = 0xf4b62c;
    var scarfTeal = 0x2b6e82;

    var bodyParts = [
      // Left & right chunky rain boots + soles + trousers
      { geo: new T3.CylinderGeometry(0.108, 0.122, 0.34, 14), color: bootNavy, pos: [-0.155, 0.21, 0.0] },
      { geo: new T3.CylinderGeometry(0.108, 0.122, 0.34, 14), color: bootNavy, pos: [0.155, 0.21, 0.0] },
      { geo: new T3.CapsuleGeometry(0.102, 0.13, 8, 12), color: bootNavy, pos: [-0.155, 0.095, 0.06], rot: [Math.PI / 2, 0, 0] },
      { geo: new T3.CapsuleGeometry(0.102, 0.13, 8, 12), color: bootNavy, pos: [0.155, 0.095, 0.06], rot: [Math.PI / 2, 0, 0] },
      { geo: new T3.CylinderGeometry(0.118, 0.122, 0.032, 12), color: soleGold, pos: [-0.155, 0.018, 0.04], scale: [1.0, 1.0, 1.38] },
      { geo: new T3.CylinderGeometry(0.118, 0.122, 0.032, 12), color: soleGold, pos: [0.155, 0.018, 0.04], scale: [1.0, 1.0, 1.38] },
      { geo: new T3.CylinderGeometry(0.118, 0.112, 0.24, 12), color: pantBlue, pos: [-0.155, 0.43, 0.0] },
      { geo: new T3.CylinderGeometry(0.118, 0.112, 0.24, 12), color: pantBlue, pos: [0.155, 0.43, 0.0] },

      // Yellow raincoat bell torso + soft rounded hem + plush shoulders
      { geo: new T3.CylinderGeometry(0.245, 0.375, 0.78, 18), color: coatYellow, pos: [0, 0.85, 0] },
      { geo: new T3.TorusGeometry(0.358, 0.038, 10, 22), color: coatDeep, pos: [0, 0.47, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: new T3.SphereGeometry(0.265, 16, 12), color: coatYellow, pos: [0, 1.20, 0], scale: [1.14, 0.64, 0.94] },
      // Front coat placket & two cozy rounded patch pockets (all soft rounded shapes)
      { geo: new T3.CapsuleGeometry(0.044, 0.64, 6, 10), color: coatDeep, pos: [0, 0.84, 0.28], rot: [-0.16, 0, 0], scale: [1.0, 1.0, 0.55] },
      { geo: new T3.SphereGeometry(0.088, 12, 10), color: coatDeep, pos: [-0.21, 0.68, 0.22], rot: [-0.15, -0.58, 0], scale: [1.05, 0.92, 0.42] },
      { geo: new T3.SphereGeometry(0.088, 12, 10), color: coatDeep, pos: [0.21, 0.68, 0.22], rot: [-0.15, 0.58, 0], scale: [1.05, 0.92, 0.42] },
      // Upturned raincoat collar & warm knitted scarf inside
      { geo: new T3.TorusGeometry(0.185, 0.055, 10, 18), color: coatDeep, pos: [0, 1.255, 0.01], rot: [Math.PI / 2 + 0.12, 0, 0] },
      { geo: new T3.TorusGeometry(0.145, 0.042, 10, 16), color: scarfTeal, pos: [0, 1.29, 0.01], rot: [Math.PI / 2, 0, 0] }
    ];
    bodyPivot.add(makeBakedMesh(bodyParts, satinMat, true, true));

    // Brass coat buttons (3 chunky shiny buttons down the front)
    var buttonParts = [
      { geo: new T3.SphereGeometry(0.026, 10, 8), color: 0xe3b142, pos: [0, 1.07, 0.285], scale: [1, 1, 0.55] },
      { geo: new T3.SphereGeometry(0.026, 10, 8), color: 0xe3b142, pos: [0, 0.89, 0.315], scale: [1, 1, 0.55] },
      { geo: new T3.SphereGeometry(0.026, 10, 8), color: 0xe3b142, pos: [0, 0.71, 0.345], scale: [1, 1, 0.55] }
    ];
    bodyPivot.add(makeBakedMesh(buttonParts, buttonMat, false, false));

    // 2. Expressive Head Group (pivots at neck y = 1.28 to track child and nod when talking)
    var headPivot = new T3.Group();
    headPivot.position.set(0, 1.28, 0.01);
    bodyPivot.add(headPivot);

    var skinTone = 0xffcfb0;
    var noseTone = 0xf4a585;
    var cheekPink = 0xff8a8a;
    var beardWhite = 0xf7f9fe;
    var smileCoral = 0xc9555e;

    var headParts = [
      // Round warm face + ears + cute button nose + rosy cheeks
      { geo: new T3.SphereGeometry(0.235, 18, 14), color: skinTone, pos: [0, 0.20, 0], scale: [1.0, 1.04, 0.98] },
      { geo: new T3.SphereGeometry(0.052, 10, 8), color: skinTone, pos: [-0.228, 0.19, -0.01] },
      { geo: new T3.SphereGeometry(0.052, 10, 8), color: skinTone, pos: [0.228, 0.19, -0.01] },
      { geo: new T3.SphereGeometry(0.056, 12, 10), color: noseTone, pos: [0, 0.18, 0.232] },
      { geo: new T3.SphereGeometry(0.054, 10, 8), color: cheekPink, pos: [-0.142, 0.145, 0.188], scale: [1.1, 0.72, 0.52] },
      { geo: new T3.SphereGeometry(0.054, 10, 8), color: cheekPink, pos: [0.142, 0.145, 0.188], scale: [1.1, 0.72, 0.52] },

      // Bushy friendly white eyebrows
      { geo: new T3.CapsuleGeometry(0.022, 0.068, 6, 8), color: beardWhite, pos: [-0.088, 0.292, 0.202], rot: [0, 0, Math.PI / 2 - 0.16] },
      { geo: new T3.CapsuleGeometry(0.022, 0.068, 6, 8), color: beardWhite, pos: [0.088, 0.292, 0.202], rot: [0, 0, Math.PI / 2 + 0.16] },

      // Fluffy sculpted white beard (overlapping soft puffs + sideburns + curly mustache)
      { geo: new T3.SphereGeometry(0.142, 14, 12), color: beardWhite, pos: [0, 0.015, 0.15], scale: [1.14, 1.04, 0.84] },
      { geo: new T3.SphereGeometry(0.102, 12, 10), color: beardWhite, pos: [0, -0.092, 0.158], scale: [1.06, 0.96, 0.78] },
      { geo: new T3.SphereGeometry(0.112, 12, 10), color: beardWhite, pos: [-0.122, 0.055, 0.128] },
      { geo: new T3.SphereGeometry(0.112, 12, 10), color: beardWhite, pos: [0.122, 0.055, 0.128] },
      { geo: new T3.SphereGeometry(0.082, 10, 8), color: beardWhite, pos: [-0.182, 0.132, 0.068] },
      { geo: new T3.SphereGeometry(0.082, 10, 8), color: beardWhite, pos: [0.182, 0.132, 0.068] },
      // Fluffy back-of-head white hair peeking under the hat brim
      { geo: new T3.SphereGeometry(0.14, 12, 10), color: beardWhite, pos: [0, 0.15, -0.135], scale: [1.35, 0.82, 0.8] },
      // Plump mustache curls
      { geo: new T3.SphereGeometry(0.064, 12, 10), color: beardWhite, pos: [-0.066, 0.122, 0.228], scale: [1.32, 0.72, 0.78], rot: [0, 0, 0.2] },
      { geo: new T3.SphereGeometry(0.064, 12, 10), color: beardWhite, pos: [0.066, 0.122, 0.228], scale: [1.32, 0.72, 0.78], rot: [0, 0, -0.2] },
      // Warm friendly smile tucked under mustache
      { geo: new T3.SphereGeometry(0.042, 10, 8), color: smileCoral, pos: [0, 0.072, 0.23], scale: [1.35, 0.52, 0.45] },

      // Classic chunky yellow brimmed rain hat (sou'wester tilted gently back so eyes shine!)
      { geo: new T3.CylinderGeometry(0.24, 0.375, 0.056, 20), color: coatYellow, pos: [0, 0.345, -0.025], rot: [-0.14, 0, 0] },
      { geo: new T3.TorusGeometry(0.362, 0.026, 8, 22), color: coatDeep, pos: [0, 0.325, -0.028], rot: [Math.PI / 2 - 0.14, 0, 0] },
      { geo: new T3.CylinderGeometry(0.19, 0.242, 0.18, 18), color: coatYellow, pos: [0, 0.445, -0.04], rot: [-0.14, 0, 0] },
      { geo: new T3.SphereGeometry(0.194, 16, 10), color: coatYellow, pos: [0, 0.528, -0.052], scale: [1.0, 0.56, 1.0], rot: [-0.14, 0, 0] },
      { geo: new T3.TorusGeometry(0.236, 0.024, 8, 20), color: bootNavy, pos: [0, 0.372, -0.03], rot: [Math.PI / 2 - 0.14, 0, 0] }
    ];
    headPivot.add(makeBakedMesh(headParts, satinMat, true, true));

    // Glossy Pixar-style dark-ink eyes with crisp white sparkle catchlights
    var eyeParts = [
      { geo: new T3.SphereGeometry(0.037, 12, 10), color: 0x2b1d40, pos: [-0.086, 0.228, 0.205] },
      { geo: new T3.SphereGeometry(0.037, 12, 10), color: 0x2b1d40, pos: [0.086, 0.228, 0.205] },
      { geo: new T3.SphereGeometry(0.013, 8, 8), color: 0xffffff, pos: [-0.074, 0.242, 0.235] },
      { geo: new T3.SphereGeometry(0.013, 8, 8), color: 0xffffff, pos: [0.098, 0.242, 0.235] }
    ];
    headPivot.add(makeBakedMesh(eyeParts, glossyMat, false, false));

    // 3. Left Arm (anatomical left = +X) — holds the glowing brass lantern out welcomingly
    var leftArmPivot = new T3.Group();
    leftArmPivot.position.set(0.285, 1.15, 0.02);
    bodyPivot.add(leftArmPivot);

    var leftArmParts = [
      // Upper arm reaching slightly out and forward
      { geo: new T3.CapsuleGeometry(0.076, 0.22, 8, 12), color: coatYellow, pos: [0.05, -0.10, 0.08], rot: [0.68, 0, 0.28] },
      // Forearm extending forward so the lantern hangs clearly in front of him
      { geo: new T3.CapsuleGeometry(0.072, 0.22, 8, 12), color: coatYellow, pos: [0.095, -0.09, 0.25], rot: [1.38, 0, 0.12] },
      // Rolled cuff & cozy hand gripping the lantern bail
      { geo: new T3.TorusGeometry(0.074, 0.02, 8, 14), color: coatDeep, pos: [0.108, -0.068, 0.35], rot: [0.18, 0.1, 0] },
      { geo: new T3.SphereGeometry(0.072, 12, 10), color: skinTone, pos: [0.112, -0.055, 0.405] }
    ];
    leftArmPivot.add(makeBakedMesh(leftArmParts, satinMat, true, true));

    // Attach real glowing lantern directly to the Keeper's left hand!
    var lantern = buildLanternProp();
    lantern.pivot.position.set(0.112, -0.075, 0.415);
    leftArmPivot.add(lantern.pivot);

    // 4. Right Arm (anatomical right = -X) — free hand that waves warmly at the child!
    var rightArmPivot = new T3.Group();
    rightArmPivot.position.set(-0.285, 1.15, 0.02);
    bodyPivot.add(rightArmPivot);

    var rightArmParts = [
      // Sleeve pointing down (-Y) from shoulder pivot so rotating Z/X swings & raises cleanly
      { geo: new T3.CapsuleGeometry(0.076, 0.36, 8, 12), color: coatYellow, pos: [-0.03, -0.22, 0.02], rot: [-0.08, 0, -0.12] },
      { geo: new T3.TorusGeometry(0.074, 0.02, 8, 14), color: coatDeep, pos: [-0.055, -0.40, 0.04], rot: [Math.PI / 2, 0, -0.12] },
      { geo: new T3.SphereGeometry(0.072, 12, 10), color: skinTone, pos: [-0.062, -0.46, 0.05] },
      // Cute mitten thumb
      { geo: new T3.SphereGeometry(0.032, 8, 8), color: skinTone, pos: [-0.015, -0.44, 0.09] }
    ];
    rightArmPivot.add(makeBakedMesh(rightArmParts, satinMat, true, true));

    return {
      group: group,
      bodyPivot: bodyPivot,
      headPivot: headPivot,
      leftArmPivot: leftArmPivot,
      rightArmPivot: rightArmPivot,
      lantern: lantern,
      isStandIn: true
    };
  }

  /* ---------- Optional Future Tripo Keeper GLB Wrapper ---------- */
  function buildKeeperModel(wantGlb) {
    if (!wantGlb) {
      return Promise.resolve(buildStandInKeeper());
    }
    return loadGLB(KEEPER_GLB_URL).then(function (gltf) {
      if (!gltf || !gltf.scene) {
        return buildStandInKeeper();
      }
      var group = new T3.Group();
      group.name = 'LanternKeeperGLB';
      group.add(makeContactShadow(0.56));

      var bodyPivot = new T3.Group();
      group.add(bodyPivot);

      var model = gltf.scene.clone(true);
      model.traverse(function (o) {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (o.material) {
            o.material.metalness = Math.min(o.material.metalness || 0, 0.25);
            o.material.roughness = Math.max(0.58, o.material.roughness || 0.72);
          }
        }
      });
      bodyPivot.add(model);
      bodyPivot.updateMatrixWorld(true);
      var box = new T3.Box3().setFromObject(model);
      var s = KEEPER_HEIGHT / Math.max(box.max.y - box.min.y, 0.01);
      model.scale.multiplyScalar(s);
      model.position.y -= box.min.y * s;

      var lantern = buildLanternProp();
      lantern.pivot.position.set(0.42, 1.12, 0.42);
      bodyPivot.add(lantern.pivot);

      return {
        group: group,
        bodyPivot: bodyPivot,
        headPivot: null,
        leftArmPivot: null,
        rightArmPivot: null,
        lantern: lantern,
        isStandIn: false
      };
    });
  }

  /* ---------- Public Entry Point: createCharacters ---------- */
  function createCharacters(scene, BeachMath, opts) {
    opts = opts || {};
    var isGirl = !!(opts.isGirl != null ? opts.isGirl : opts.girl);
    var team = sanitizeTeam(opts.team);
    var queryGlb = !!(root.location && /[?&]keeperGlb=1(?:&|$)/.test(root.location.search || ''));
    var wantKeeperGlb = !!(KEEPER_GLB_READY || opts.keeperGlb || queryGlb);

    var startPos = (BeachMath && BeachMath.START_POS) || { x: -8, z: -2.5 };
    var keeperPos = (BeachMath && BeachMath.KEEPER_POS) || { x: 10, z: 0.2 };

    return Promise.all([
      buildPlayerAvatar({ isGirl: isGirl, team: team }),
      buildKeeperModel(wantKeeperGlb)
    ]).then(function (results) {
      var playerRig = results[0];
      var keeperRig = results[1];

      // Position child cleanly on walkable sand facing toward the Keeper & cove
      var startY = groundY(BeachMath, startPos.x, startPos.z);
      playerRig.setPosition(startPos.x, startY, startPos.z);
      var startYaw = Math.atan2(keeperPos.x - startPos.x, keeperPos.z - startPos.z);
      playerRig.setYaw(startYaw);
      scene.add(playerRig.group);

      // Position Keeper cleanly on sand facing the beach & child
      var keeperY = groundY(BeachMath, keeperPos.x, keeperPos.z);
      keeperRig.group.position.set(keeperPos.x, keeperY, keeperPos.z);
      var baseKeeperYaw = Math.atan2(startPos.x - keeperPos.x, startPos.z - keeperPos.z);
      keeperRig.group.rotation.y = baseKeeperYaw;
      scene.add(keeperRig.group);
      keeperRig.group.updateMatrixWorld(true);

      // Keeper interactive state
      var keeperBodyYaw = baseKeeperYaw;
      var keeperHeadYaw = 0;
      var keeperHeadPitch = 0;
      var waveBlend = 0;
      var hasWaved = false;
      var hasGreeted = false;

      var keeperApi = {
        group: keeperRig.group,
        lanternLight: keeperRig.lantern.light,
        lanternPos: function () {
          keeperRig.group.updateMatrixWorld(true);
          return keeperRig.lantern.glassCore.getWorldPosition(new T3.Vector3());
        },
        isTalking: false,
        setTalking: function (flag) {
          keeperApi.isTalking = !!flag;
        }
      };

      var playerApi = {
        group: playerRig.group,
        setPose: playerRig.setPose,
        setPosition: function (x, y, z) {
          var py = (typeof y === 'number' && Number.isFinite(y)) ? y : groundY(BeachMath, x, z);
          playerRig.setPosition(x, py, z);
        },
        setYaw: playerRig.setYaw,
        getPosition: playerRig.getPosition
      };

      // Sky-inspired cozy explorer neck scarf (collar ring + tapered flowing tail)
      var TEAM_SCARF_HEX = { pink: 0xff5fa2, blue: 0x4f9dff, yellow: 0xffb320, green: 0x2fc58a };
      var scarfSegs = 6;
      var scarfGeo = new T3.PlaneGeometry(0.085, 0.27, 1, scarfSegs);
      scarfGeo.translate(0, -0.135, 0);
      var scarfMat = new T3.MeshStandardMaterial({
        color: TEAM_SCARF_HEX[sanitizeTeam(opts.team)] || 0xffb320,
        emissive: new T3.Color(TEAM_SCARF_HEX[sanitizeTeam(opts.team)] || 0xffb320),
        emissiveIntensity: 0.14,
        roughness: 0.72,
        side: T3.DoubleSide
      });
      var scarfCollar = new T3.Mesh(new T3.TorusGeometry(0.105, 0.028, 8, 16), scarfMat);
      scarfCollar.rotation.x = Math.PI * 0.5;
      scarfCollar.position.set(0, 1.18, 0.01);
      playerRig.group.add(scarfCollar);

      var scarfMesh = new T3.Mesh(scarfGeo, scarfMat);
      scarfMesh.position.set(0.03, 1.17, -0.10);
      scarfMesh.rotation.x = 0.24;
      playerRig.group.add(scarfMesh);

      var origSetAppearance = playerRig.setAppearance;
      playerRig.setAppearance = function (ap) {
        if (ap && ap.team) {
          var hx = TEAM_SCARF_HEX[sanitizeTeam(ap.team)] || 0xffb320;
          scarfMat.color.setHex(hx);
          scarfMat.emissive.setHex(hx);
        }
        return origSetAppearance ? origSetAppearance(ap) : undefined;
      };

      // Tripo / Mixamo AnimationMixer Cross-Fade Hook (threejs-gltf-loading Pattern 2 & 3)
      // Activates when ?tripoKid=1 is passed (0 failed requests while island/lantern/models/kid/ is empty)
      var tripoMixer = null;
      var tripoActions = {};
      var tripoCurrent = null;
      var wantTripoKid = /[?&]tripoKid=1(?:&|$)/.test((root.location && root.location.search) || '');
      if (wantTripoKid) {
        var clipDefs = [
          ['idle',  'lantern/models/kid/kid_idle.glb'],
          ['walk',  'lantern/models/kid/kid_walk.glb'],
          ['run',   'lantern/models/kid/kid_run.glb'],
          ['jump',  'lantern/models/kid/kid_jump.glb'],
          ['wave',  'lantern/models/kid/kid_wave.glb'],
          ['cheer', 'lantern/models/kid/kid_cheer.glb']
        ];
        Promise.all(clipDefs.map(function (cd) { return loadGLB(cd[1]); })).then(function (loaded) {
          var baseGltf = loaded[0];
          if (!baseGltf || !baseGltf.scene) return;
          var modelRoot = baseGltf.scene;
          modelRoot.traverse(function (n) {
            if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; }
          });
          // Normalize height to ~1.35 m child scale
          var box = new T3.Box3().setFromObject(modelRoot);
          var sz = box.getSize(new T3.Vector3());
          if (sz.y > 0.01) {
            var s = 1.35 / sz.y;
            modelRoot.scale.setScalar(s);
            box.setFromObject(modelRoot);
            modelRoot.position.y -= box.min.y;
          }
          // Swap procedural visual mesh for rigged Tripo root while keeping shadow & scarf
          playerRig.group.children.forEach(function (ch) {
            if (ch !== scarfMesh && ch !== scarfCollar && ch.renderOrder !== 2) ch.visible = false;
          });
          playerRig.group.add(modelRoot);
          tripoMixer = new T3.AnimationMixer(modelRoot);
          for (var ci2 = 0; ci2 < loaded.length; ci2++) {
            var g = loaded[ci2];
            if (g && g.animations && g.animations.length) {
              tripoActions[clipDefs[ci2][0]] = tripoMixer.clipAction(g.animations[0]);
            }
          }
          if (tripoActions.idle) {
            tripoCurrent = tripoActions.idle;
            tripoCurrent.play();
          }
        });
      }

      function transitionTripoPose(poseName) {
        if (!tripoMixer) return;
        var next = tripoActions[poseName] || tripoActions.idle;
        if (!next || next === tripoCurrent) return;
        next.reset().play();
        if (tripoCurrent) tripoCurrent.crossFadeTo(next, 0.24, false);
        tripoCurrent = next;
      }

      var wasAirborne = false;
      var landSquash = 0;
      var runLean = 0;

      function update(dt, elapsed, playerState, callbacks) {
        var safeDt = clamp(dt || 0.016, 0.001, 0.1);
        var t = typeof elapsed === 'number' && Number.isFinite(elapsed) ? elapsed : 0;

        // 1. Update child avatar animation (synced with playerState.speed)
        var speed = (playerState && typeof playerState.speed === 'number') ? playerState.speed : undefined;
        if (tripoMixer) {
          var wantClip = (playerState && playerState.pose) || (speed > 4.2 ? 'run' : (speed > 0.2 ? 'walk' : 'idle'));
          transitionTripoPose(wantClip);
          tripoMixer.update(safeDt);
        } else {
          playerRig._updateRig(safeDt, speed);
        }

        // Avatar feel (game-feel Pattern 3): jump takeoff stretch + landing squash with spring overshoot
        var isRun = !!(playerState && playerState.running);
        var isWalk = !!(playerState && playerState.walking);
        var isAir = !!(playerState && (playerState.jumping || playerState.flying));
        if (!wasAirborne && isAir) {
          landSquash = -0.85; // Negative = vertical takeoff stretch
        } else if (wasAirborne && !isAir) {
          landSquash = 1.0;   // Positive = landing impact squash
        }
        wasAirborne = isAir;
        if (Math.abs(landSquash) > 0.001) {
          var sign = landSquash > 0 ? 1 : -1;
          landSquash = sign * Math.max(0, Math.abs(landSquash) - safeDt * 4.4);
          // Damped sine overshoot: squashes/stretches, overshoots slightly, settles cleanly at 1.0
          var p = 1 - Math.abs(landSquash);
          var wave = Math.sin(p * Math.PI * 1.45) * Math.exp(-p * 2.4) * sign;
          var sy = 1 - wave * 0.19;
          var sxz = 1 / Math.sqrt(Math.max(0.65, sy)); // Volume-preserving!
          playerRig.group.scale.set(sxz, sy, sxz);
        } else {
          playerRig.group.scale.set(1, 1, 1);
        }
        var wantLean = isRun ? 0.11 : (isWalk ? 0.045 : 0);
        runLean += (wantLean - runLean) * (1 - Math.exp(-8.0 * safeDt));
        playerRig.group.rotation.x = runLean;

        // Vertex-animated cozy explorer scarf billowing naturally with movement speed & golden-hour breeze
        var sPos = scarfGeo.attributes.position;
        var spFactor = Math.min(1.5, (speed || 0) * 0.32 + 0.22);
        for (var vi = 0; vi < sPos.count; vi++) {
          var row = Math.floor(vi / 2);
          var u = row / scarfSegs;
          var waveX = Math.sin(t * (3.0 + spFactor * 2.8) - u * 3.8) * (0.02 + u * 0.08 * spFactor);
          var trailZ = -u * (0.10 + spFactor * 0.24) + Math.cos(t * 2.4 - u * 2.8) * 0.025 * u;
          var side = (vi % 2 === 0 ? -0.048 : 0.048) * (1 - u * 0.30);
          sPos.setXYZ(vi, side + waveX, -u * 0.34, trailZ);
        }
        sPos.needsUpdate = true;

        // Read live child position (prefer playerState coordinates if provided, else group.position)
        var px = playerRig.group.position.x;
        var py = playerRig.group.position.y;
        var pz = playerRig.group.position.z;
        if (playerState) {
          if (typeof playerState.x === 'number' && typeof playerState.z === 'number') {
            px = playerState.x;
            pz = playerState.z;
            if (typeof playerState.y === 'number') py = playerState.y;
          } else if (playerState.position && typeof playerState.position.x === 'number') {
            px = playerState.position.x;
            py = typeof playerState.position.y === 'number' ? playerState.position.y : py;
            pz = playerState.position.z;
          }
        }

        // 2. Keeper distance & proximity callbacks (wave <= 6.0m, greet <= 3.0m, reset > 4.8m)
        var kx = keeperRig.group.position.x;
        var ky = keeperRig.group.position.y;
        var kz = keeperRig.group.position.z;
        var dx = px - kx;
        var dz = pz - kz;
        var dist = Math.hypot(dx, dz);

        var wantWave = dist <= 6.0;
        if (wantWave && !hasWaved) {
          hasWaved = true;
          if (callbacks && typeof callbacks.onKeeperWave === 'function') {
            callbacks.onKeeperWave();
          }
        } else if (dist > 7.2 && hasWaved) {
          hasWaved = false;
        }

        if (dist <= 3.0 && !hasGreeted) {
          hasGreeted = true;
          if (callbacks && typeof callbacks.onKeeperGreet === 'function') {
            callbacks.onKeeperGreet();
          }
        } else if (dist > 4.8 && hasGreeted) {
          hasGreeted = false;
        }

        // 3. Smoothly turn Keeper's head (and gently turn body) to track the child
        var desiredYaw = dist > 0.15 ? Math.atan2(dx, dz) : baseKeeperYaw;
        var bodyDelta = wrapAngle(desiredYaw - keeperBodyYaw);
        keeperBodyYaw = wrapAngle(keeperBodyYaw + bodyDelta * (1 - Math.exp(-safeDt * 2.2)));
        keeperRig.group.rotation.y = keeperBodyYaw;

        // Gentle warm breathing + friendly talking bounce
        var talkBob = keeperApi.isTalking ? Math.abs(Math.sin(t * 7.2)) * 0.022 : 0;
        keeperRig.bodyPivot.position.y = Math.sin(t * 2.1) * 0.014 + talkBob;
        keeperRig.bodyPivot.rotation.z = Math.sin(t * 1.15) * 0.018;

        if (keeperRig.headPivot) {
          var targetHeadYaw = clamp(wrapAngle(desiredYaw - keeperBodyYaw), -0.68, 0.68);
          var eyeDy = (ky + 1.48) - (py + 1.28);
          var targetHeadPitch = clamp(Math.atan2(eyeDy, Math.max(1.4, dist)) * 0.72, -0.15, 0.28);
          var hRate = 1 - Math.exp(-safeDt * 6.5);
          keeperHeadYaw += (targetHeadYaw - keeperHeadYaw) * hRate;
          keeperHeadPitch += (targetHeadPitch - keeperHeadPitch) * hRate;

          var talkNod = keeperApi.isTalking ? Math.sin(t * 8.4) * 0.065 : Math.sin(t * 1.6) * 0.018;
          keeperRig.headPivot.rotation.y = keeperHeadYaw;
          keeperRig.headPivot.rotation.x = keeperHeadPitch + talkNod;
          keeperRig.headPivot.rotation.z = keeperApi.isTalking ? Math.sin(t * 4.2) * 0.05 : Math.sin(t * 0.9) * 0.025;
        }

        // 4. Right hand friendly wave when child <= 6.0m (or conversational gesture while talking)
        var targetWaveBlend = (wantWave || keeperApi.isTalking) ? 1.0 : 0.0;
        waveBlend += (targetWaveBlend - waveBlend) * (1 - Math.exp(-safeDt * 6.5));

        if (keeperRig.rightArmPivot) {
          var idleRotZ = -0.08 + Math.sin(t * 2.1) * 0.03;
          var idleRotX = 0.06;
          var waveRotZ, waveRotX;
          if (keeperApi.isTalking) {
            // Warm open welcoming gesture while speaking
            waveRotZ = -0.85 - Math.sin(t * 5.2) * 0.24;
            waveRotX = -0.65 + Math.cos(t * 4.1) * 0.16;
          } else {
            // Cheerful high overhead wave welcoming the child across the beach
            waveRotZ = -2.35 + Math.sin(t * 8.8) * 0.34;
            waveRotX = 0.22 + Math.cos(t * 4.4) * 0.08;
          }
          keeperRig.rightArmPivot.rotation.z = idleRotZ + (waveRotZ - idleRotZ) * waveBlend;
          keeperRig.rightArmPivot.rotation.x = idleRotX + (waveRotX - idleRotX) * waveBlend;
        }

        // 5. Left arm & lantern gentle organic pendulum sway + real candle flicker
        var leftArmPitch = 0;
        if (keeperRig.leftArmPivot) {
          var liftWhenNear = wantWave ? -0.14 : 0.0;
          leftArmPitch = liftWhenNear + Math.sin(t * 1.8) * 0.035;
          keeperRig.leftArmPivot.rotation.x = leftArmPitch;
          keeperRig.leftArmPivot.rotation.z = Math.cos(t * 1.4) * 0.025;
        }

        var lan = keeperRig.lantern;
        lan.pivot.rotation.z = Math.sin(t * 2.35) * 0.075;
        lan.pivot.rotation.x = -leftArmPitch + Math.cos(t * 1.9) * 0.055;

        // Organic warm candle flicker (centered near intensity 3.0..3.6)
        var flicker =
          Math.sin(t * 6.7) * 0.18 +
          Math.sin(t * 13.9 + 1.2) * 0.11 +
          Math.cos(t * 21.3 + 0.4) * 0.06;
        lan.light.intensity = 3.25 + flicker;
        lan.glassMat.emissiveIntensity = 2.25 + flicker * 0.65;

        var flameScale = 1.0 + flicker * 0.14;
        lan.flame.scale.set(0.85 * flameScale, 1.45 * flameScale, 0.85 * flameScale);

        var haloScale = 1.22 + flicker * 0.24;
        lan.glowSprite.scale.set(haloScale, haloScale, 1);
        lan.glowMat.opacity = clamp(0.84 + flicker * 0.16, 0.68, 0.98);
      }

      return {
        player: playerApi,
        keeper: keeperApi,
        isKeeperStandIn: keeperRig.isStandIn,
        update: update,
        triggerPlayerWave: playerRig.triggerWave,
        setPlayerFlying: playerRig.setFlying,
        triggerPlayerFly: playerRig.triggerFlyCelebration,
        clearPlayerFlyBoost: playerRig.clearFlyCelebration,
        setPlayerAppearance: playerRig.setAppearance,
        setPlayerGear: playerRig.setGear
      };
    });
  }

  root.LanternCharacters = {
    createCharacters: createCharacters,
    KEEPER_GLB_READY: KEEPER_GLB_READY
  };
})(window);
