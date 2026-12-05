/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Pro World Expansion (Landmarks + Treasure Dig + Story Camp)
   island/lantern/js/expansion.js
   Exports: window.LanternExpansion = { createExpansion, STORY_BOOKS }
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  // Cleanly zoned 3D GLB Landmarks — mathematically verified 100% clear of ALL BeachMath.OBSTACLES boulders!
  var LANDMARKS = [
    // Zone 1: Cozy West Campfire Cove (every prop >= 3.5m clear of rocks & spawn)
    { url: 'planet/models/pirate-hut.glb',      x: -13.6, z: -10.8, rotY: 0.32,  targetH: 3.6,  r: 2.15, label: 'Story Hut' },
    { url: 'planet/models/campfire.glb',        x: -10.6, z: -8.4,  rotY: 0.2,   targetH: 0.85, r: 1.05, label: 'Campfire', fireLight: true },
    { url: 'planet/models/palm-hammock.glb',    x: -19.2, z: -4.6,  rotY: 0.55,  targetH: 2.75, r: 1.45, label: 'Hammock' },
    // Zone 2: Back-dune subtle marker (central beach stays 100% open & scenic!)
    { url: 'planet/models/signpost-arrows.glb', x: 1.2,   z: -8.2,  rotY: -0.22, targetH: 1.85, r: 0.70, label: 'Signpost' },
    // Zone 3: East Ridge Lookout (clear of Lighthouse & all East rocks!)
    { url: 'planet/models/lookout-tower.glb',   x: 12.2,  z: -10.8, rotY: -0.35, targetH: 5.0,  r: 2.25, label: 'Lookout Tower' }
  ];

  // Solid collision circles exported so BOTH player movement & camera safety respect landmarks!
  var LANDMARK_COLLIDERS = LANDMARKS.map(function (lm) {
    return { x: lm.x, z: lm.z, r: lm.r || 1.2, kind: 'landmark' };
  });

  // 3 Well-Spaced Hidden Treasure Spots on 100% clear sand
  var TREASURE_SPOTS = [
    { id: 'chest-west',   name: 'Campfire Treasure',  x: -14.2, z: -6.0, rewardCoins: 40, word4: 'a knight',    word3: 'a pharaoh' },
    { id: 'chest-mid',    name: 'Dune Treasure',      x: 4.5,   z: -6.8, rewardCoins: 40, word4: 'a studio',    word3: 'a chariot' },
    { id: 'chest-east',   name: 'Headland Treasure',  x: 15.8,  z: -2.4, rewardCoins: 40, word4: 'a composer',  word3: 'a spacecraft' }
  ];

  // Illustrated Interactive Story & Explanation Book (Grade 4 & Grade 3 Unit 5)
  var STORY_BOOKS = {
    4: {
      title: 'Unit 5 · Make Some Noise',
      pages: [
        {
          word: 'a knight',
          img: '../foley-studio/art/scene-castle.webp',
          actor: '../assets/store/items/cs-knight-armor.webp',
          text: 'Long ago, a knight wore shiny metal armour and ran through a big stone castle with a sword!',
          tip: 'Sound clue: Metal armour goes CLANK, CLANK!'
        },
        {
          word: 'a studio',
          img: '../magic-book/art/bg_g4_studio.webp',
          actor: '../magic-book/art/o_g4_soundprops.webp',
          text: 'In a movie studio, a Foley artist uses microphones and everyday props to create real movie sounds!',
          tip: 'Coconuts sound like horse hooves!'
        },
        {
          word: 'a composer',
          img: '../magic-book/art/bg_g4_stage.webp',
          actor: '../courtside-to-curtain/assets/art/role_musician.webp',
          text: 'Ludwig van Beethoven was a famous composer. A composer is a person who writes wonderful music.',
          tip: 'He wrote 9 famous symphonies!'
        },
        {
          word: 'BUZZ!',
          img: '../foley-studio/art/scene-forest.webp',
          actor: 'art/flat/g_beehive.webp',
          text: 'Sound words help stories come alive! A busy bee flies through the garden and goes BUZZ!',
          tip: 'Try saying it out loud: bzzzzz!'
        },
        {
          word: 'deaf',
          img: '../magic-book/art/bg_g4_stage.webp',
          actor: '../magic-book/art/o_g4_bigdrum.webp',
          text: 'Later in his life, Beethoven became deaf — he could not hear sounds, yet he still felt the music and wrote masterpieces!',
          tip: 'Now you are ready to light all 5 lanterns!'
        }
      ]
    },
    3: {
      title: "Unit 5 · Let's Go Back",
      pages: [
        {
          word: 'a pharaoh',
          img: '../magic-book/art/bg_g3_egypt_street.webp',
          actor: '../assets/egypt-book/egypt_pyramid.webp',
          text: 'Long ago, a pharaoh was the great king of ancient Egypt, sitting on a shining golden throne.',
          tip: 'Pyramids were built for the pharaohs!'
        },
        {
          word: 'a chariot',
          img: '../magic-book/art/bg_g3_egypt_street.webp',
          actor: '../magic-book/art/o_g3_chariot.webp',
          text: 'A chariot has two fast wheels and strong horses pull it through the royal parade in Egypt!',
          tip: 'Listen to the hooves: clip-clop, clip-clop!'
        },
        {
          word: 'a spacecraft',
          img: 'art/z4/s_z4_rockets.webp',
          actor: 'art/clean/z4/o_rocket.webp',
          text: 'Voyager is a brave spacecraft that flies far away between the stars carrying a golden record from Earth!',
          tip: '3... 2... 1... Blast off!'
        },
        {
          word: 'newspapers',
          img: '../magic-book/art/bg_g3_bedroom.webp',
          actor: '../magic-book/art/o_g3_timebook.webp',
          text: 'People read news and stories in newspapers, and sometimes put them inside a time capsule for the future!',
          tip: 'Made of paper, full of news!'
        },
        {
          word: 'ancient',
          img: '../assets/egypt-book/bg_egypt_board.webp',
          actor: '../assets/egypt-book/egypt_pyramid.webp',
          text: 'Ancient means very, very old — from thousands of years ago, like ancient Egypt!',
          tip: 'Now you are ready to light all 5 lanterns!'
        }
      ]
    }
  };

  function makeSparkleTex() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255, 240, 255, 1.0)');
    g.addColorStop(0.4, 'rgba(255, 110, 185, 0.8)');
    g.addColorStop(0.8, 'rgba(255, 195, 68, 0.25)');
    g.addColorStop(1.0, 'rgba(255, 195, 68, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function loadGLB(url) {
    return new Promise(function (resolve) {
      if (!T3 || !T3.GLTFLoader) { resolve(null); return; }
      new T3.GLTFLoader().load(
        url,
        function (gltf) { resolve(gltf && gltf.scene ? gltf.scene : null); },
        undefined,
        function () { resolve(null); }
      );
    });
  }

  function placeNormalizedGLB(sceneObj, targetH, x, y, z, rotY) {
    var wrap = new T3.Group();
    var obj = sceneObj.clone(true);
    obj.updateMatrixWorld(true);
    var box = new T3.Box3().setFromObject(obj);
    var size = new T3.Vector3();
    var ctr = new T3.Vector3();
    box.getSize(size);
    box.getCenter(ctr);
    var sc = targetH / Math.max(size.y, 0.01);
    obj.scale.setScalar(sc);
    obj.position.set(-ctr.x * sc, -box.min.y * sc, -ctr.z * sc);
    obj.traverse(function (o) {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    wrap.add(obj);
    wrap.position.set(x, y, z);
    wrap.rotation.y = rotY || 0;
    return wrap;
  }

  function createExpansion(scene, BeachMath, opts) {
    opts = opts || {};
    var group = new T3.Group();
    group.name = 'LanternExpansionGroup';
    scene.add(group);

    var fireLights = [];
    var sparkleTex = makeSparkleTex();

    // 1. Load & place scenic 3D landmarks asynchronously (zero blocking on first frame!)
    for (var i = 0; i < LANDMARKS.length; i++) {
      (function (lm) {
        loadGLB(lm.url).then(function (src) {
          if (!src) return;
          var y = BeachMath.heightAt(lm.x, lm.z) - 0.04;
          var placed = placeNormalizedGLB(src, lm.targetH, lm.x, y, lm.z, lm.rotY);
          group.add(placed);
          if (lm.fireLight) {
            var fl = new T3.PointLight(0xff8e36, 3.2, 13, 1.5);
            fl.position.set(lm.x, y + 0.85, lm.z);
            group.add(fl);
            fireLights.push(fl);
          }
        });
      })(LANDMARKS[i]);
    }

    // 2. Build 3 Interactive Buried Treasure Spots (X-mound -> Open 3D Chest!)
    var treasures = [];
    var dugCount = 0;
    var moundSrc = null;
    var openChestSrc = null;

    Promise.all([
      loadGLB('planet/models/x-mound.glb'),
      loadGLB('planet/models/chest-open.glb')
    ]).then(function (pair) {
      moundSrc = pair[0];
      openChestSrc = pair[1];
      for (var t = 0; t < treasures.length; t++) {
        var tr = treasures[t];
        if (moundSrc && !tr.dug) {
          tr.moundMesh = placeNormalizedGLB(moundSrc, 0.52, tr.x, tr.y - 0.03, tr.z, t * 0.9);
          group.add(tr.moundMesh);
        }
      }
    });

    for (var k = 0; k < TREASURE_SPOTS.length; k++) {
      var sp = TREASURE_SPOTS[k];
      var ty = BeachMath.heightAt(sp.x, sp.z);
      var glow = new T3.Sprite(new T3.SpriteMaterial({
        map: sparkleTex,
        color: 0xffd268,
        transparent: true,
        opacity: 0.42,
        blending: T3.AdditiveBlending,
        depthWrite: false
      }));
      glow.position.set(sp.x, ty + 0.38, sp.z);
      glow.scale.set(0.55, 0.55, 1);
      group.add(glow);

      treasures.push({
        index: k,
        id: sp.id,
        name: sp.name,
        x: sp.x,
        y: ty,
        z: sp.z,
        rewardCoins: sp.rewardCoins,
        word4: sp.word4,
        word3: sp.word3,
        dug: false,
        glow: glow,
        moundMesh: null,
        chestMesh: null
      });
    }

    function digTreasure(idx) {
      var tr = treasures[idx];
      if (!tr || tr.dug) return null;
      tr.dug = true;
      dugCount++;
      if (tr.moundMesh && tr.moundMesh.parent) {
        tr.moundMesh.parent.remove(tr.moundMesh);
      }
      if (tr.glow) {
        tr.glow.material.color.setHex(0xffe066);
        tr.glow.material.opacity = 0.45;
      }
      if (openChestSrc) {
        tr.chestMesh = placeNormalizedGLB(openChestSrc, 0.95, tr.x, tr.y - 0.02, tr.z, 0.3);
        group.add(tr.chestMesh);
      }
      return {
        treasure: tr,
        dugCount: dugCount,
        total: treasures.length,
        allDug: dugCount >= treasures.length
      };
    }

    function getNearestUndug(px, pz, maxDist) {
      var best = null;
      var bestD = maxDist || 2.5;
      for (var i = 0; i < treasures.length; i++) {
        var tr = treasures[i];
        if (tr.dug) continue;
        var d = Math.hypot(px - tr.x, pz - tr.z);
        if (d < bestD) {
          bestD = d;
          best = tr;
        }
      }
      return best;
    }

    function update(dt, elapsed) {
      for (var i = 0; i < fireLights.length; i++) {
        fireLights[i].intensity = 3.1 + Math.sin(elapsed * 8.4 + i) * 0.45 + Math.cos(elapsed * 14.2) * 0.2;
      }
      for (var t = 0; t < treasures.length; t++) {
        var tr = treasures[t];
        if (tr.glow) {
          tr.glow.position.y = tr.y + (tr.dug ? 0.82 : 0.36) + Math.sin(elapsed * 3.0 + t) * 0.08;
          var s = (tr.dug ? 0.55 : 0.52) + Math.sin(elapsed * 3.6 + t) * 0.08;
          tr.glow.scale.set(s, s, 1);
        }
      }
    }

    return {
      treasures: treasures,
      colliders: LANDMARK_COLLIDERS,
      campPos: { x: -10.6, z: -8.4 },
      digTreasure: digTreasure,
      getNearestUndug: getNearestUndug,
      update: update,
      getState: function () {
        return {
          dugCount: dugCount,
          total: treasures.length,
          allDug: dugCount >= treasures.length,
          treasures: treasures
        };
      }
    };
  }

  root.LanternExpansion = {
    createExpansion: createExpansion,
    STORY_BOOKS: STORY_BOOKS,
    TREASURE_SPOTS: TREASURE_SPOTS,
    LANDMARK_COLLIDERS: LANDMARK_COLLIDERS
  };
})(window);
