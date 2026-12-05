/* ═══════════════════════════════════════════════════════════════
   Lantern Island · 5-Lantern English Clue Quest
   island/lantern/js/quest.js
   Exports: window.LanternQuest = { createQuest, GRADE_CLUES }
   Zero CDNs, Zero ES Modules, Zero Free-Text Input
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;

  function mergeGeos(list) {
    var utils = T3.BufferGeometryUtils || root.BufferGeometryUtils;
    if (utils && typeof utils.mergeGeometries === 'function') {
      return utils.mergeGeometries(list, false);
    }
    return list[0];
  }

  function colorizeGeo(geo, hex) {
    var g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    if (g.attributes.uv) g.deleteAttribute('uv');
    var c = new T3.Color(hex);
    var count = g.attributes.position.count;
    var arr = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T3.BufferAttribute(arr, 3));
    return g;
  }

  function makeHaloTexture(innerColor, midColor, outerColor) {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, innerColor);
    g.addColorStop(0.32, midColor);
    g.addColorStop(0.7, outerColor);
    g.addColorStop(1.0, 'rgba(255, 170, 50, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  function makeBeckonRingTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    var g = ctx.createRadialGradient(64, 64, 16, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 224, 120, 0.28)');
    g.addColorStop(0.62, 'rgba(255, 190, 68, 0.14)');
    g.addColorStop(0.78, 'rgba(255, 214, 96, 0.92)');
    g.addColorStop(0.90, 'rgba(255, 176, 48, 0.45)');
    g.addColorStop(1.0, 'rgba(255, 176, 48, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 248, 206, 0.92)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.stroke();

    var tex = new T3.CanvasTexture(c);
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  // 5 Scenic Cove Spots (all verified walkable & clear of obstacles/Keeper)
  var LANTERN_SPOTS = [
    { id: 'driftwood', name: 'Driftwood Lantern', x: -2.8, z: -3.4, rotY: 0.35 },
    { id: 'shoreline', name: 'Shoreline Lantern', x: 3.6, z: 0.8, rotY: -0.4 },
    { id: 'cove', name: 'Cove Lantern', x: 14.4, z: -0.6, rotY: -1.1 },
    { id: 'headland', name: 'Lighthouse Path Lantern', x: 19.0, z: -3.0, rotY: -1.6 },
    { id: 'westdune', name: 'West Dune Lantern', x: -16.8, z: -2.6, rotY: 0.85 }
  ];

  // Book-unit English clues — ONLY the books' target words (checked by Claude, 27 Nov 2026):
  //   Grade 4: Global Readings 3, Unit 5 "Make Some Noise" (Words in Context p. 75 & p. 81, sound words p. 79)
  //   Grade 3: Global Readings 2, Unit 5 "Let's Go Back" (Words in Context p. 75 & p. 83)
  // 10 per grade (one per lantern). The right answer sits in a different button position each time.
  var GRADE_CLUES = {
    4: [
      {
        unit: 'Unit 5 · Make Some Noise',
        clue: 'He lived long ago. He wears metal armour and fights with a sword. Who is he?',
        options: ['an eagle', 'a knight', 'an artist'],
        answer: 'a knight',
        hint: 'Look at page 74: he runs through a castle!',
        say: 'A knight fights with a sword!'
      },
      {
        unit: 'Unit 5 · Make Some Noise',
        clue: 'People make movies and music in this special room. What is it?',
        options: ['a castle', 'a kitchen', 'a studio'],
        answer: 'a studio',
        hint: 'A Foley artist works here with microphones!',
        say: 'The Foley artist works in a studio!'
      },
      {
        unit: 'Unit 5 · Make Some Noise',
        clue: 'Beethoven was one. This person writes music. Who is it?',
        options: ['a composer', 'a knight', 'a student'],
        answer: 'a composer',
        hint: 'Beethoven wrote beautiful music!',
        say: 'Beethoven was a composer!'
      },
      {
        unit: 'Unit 5 · Make Some Noise',
        clue: 'A bee makes this sound when it flies. What is it?',
        options: ['CRUNCH!', 'BUZZ!', 'SQUEAK!'],
        answer: 'BUZZ!',
        hint: 'Say it slowly: bzzzzz...',
        say: 'A bee goes BUZZ!'
      },
      {
        unit: 'Unit 5 · Make Some Noise',
        clue: 'At the end, Beethoven could not hear any sounds. He was...',
        options: ['realistic', 'excited', 'deaf'],
        answer: 'deaf',
        hint: 'He could not hear the people clapping.',
        say: 'Beethoven was deaf.'
      },
      {
        unit: "Unit 5 · Make Some Noise",
        clue: "This large, strong bird flies very high. What is it?",
        options: ['a sword', 'an eagle', 'an orchestra'],
        answer: "an eagle",
        hint: "Beethoven lifts his arms like one!",
        say: "An eagle flies high!"
      },
      {
        unit: "Unit 5 · Make Some Noise",
        clue: "People make these sounds when they speak or sing. What are they?",
        options: ['voices', 'swords', 'knees'],
        answer: "voices",
        hint: "Movie makers record the actors’ ___.",
        say: "I can hear their voices!"
      },
      {
        unit: "Unit 5 · Make Some Noise",
        clue: "Foley artists ___ new sounds that are louder and clearer.",
        options: ['eat', 'bend', 'record'],
        answer: "record",
        hint: "They save sounds on a machine.",
        say: "They record new sounds!"
      },
      {
        unit: "Unit 5 · Make Some Noise",
        clue: "It looks and sounds just like real life. It is...",
        options: ['bored', 'realistic', 'plastic'],
        answer: "realistic",
        hint: "Foley sounds must sound real!",
        say: "The sounds are realistic!"
      },
      {
        unit: "Unit 5 · Make Some Noise",
        clue: "A creative person who makes art or sound. Who is it?",
        options: ['an artist', 'an eagle', 'a knight'],
        answer: "an artist",
        hint: "A Foley ___ makes movie sounds.",
        say: "A Foley artist makes sounds!"
      }
    ],
    3: [
      {
        unit: "Unit 5 · Let's Go Back",
        clue: 'He was a king of ancient Egypt. Who is he?',
        options: ['a student', 'a pharaoh', 'a horse'],
        answer: 'a pharaoh',
        hint: 'Jannah saw him on a golden throne!',
        say: 'The pharaoh was a king of Egypt!'
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: 'It has two wheels. Horses pull it. What is it?',
        options: ['a chariot', 'a spacecraft', 'a newspaper'],
        answer: 'a chariot',
        hint: 'Look at the big parade in Egypt!',
        say: 'Horses pull the chariot!'
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: 'It flies far away in space. What is it?',
        options: ['a chariot', 'a disc', 'a spacecraft'],
        answer: 'a spacecraft',
        hint: 'Voyager is one. It travels between the stars!',
        say: 'Voyager is a spacecraft!'
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: 'We read news and stories in these. What are they?',
        options: ['glasses', 'newspapers', 'horses'],
        answer: 'newspapers',
        hint: 'They are made of paper, and they have news!',
        say: 'I read newspapers!'
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: 'Very, very old, from long ago. Egypt is...',
        options: ['scared', 'surprised', 'ancient'],
        answer: 'ancient',
        hint: 'The pharaoh lived a long, long time ago.',
        say: 'Egypt is ancient!'
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: "The time that comes after now. What is it?",
        options: ['the past', 'the future', 'the night'],
        answer: "the future",
        hint: "Time capsules are for people in the ___.",
        say: "The time capsule is for the future!"
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: "Things you can see and touch. What are they?",
        options: ['sounds', 'dreams', 'objects'],
        answer: "objects",
        hint: "People put them in time capsules.",
        say: "Objects go in a time capsule!"
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: "A girl on the book looks like me! How ___!",
        options: ['hot', 'strange', 'tall'],
        answer: "strange",
        hint: "Unusual, not normal.",
        say: "How strange!"
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: "The planet where we live. What is it?",
        options: ['Earth', 'Egypt', 'a disc'],
        answer: "Earth",
        hint: "The gold disc has photos of it.",
        say: "We live on Earth!"
      },
      {
        unit: "Unit 5 · Let's Go Back",
        clue: "The guards are coming! Jannah feels...",
        options: ['happy', 'sleepy', 'scared'],
        answer: "scared",
        hint: "She turns and runs!",
        say: "Jannah was scared!"
      }
    ]
  };

  function buildLanternPostGeo() {
    var parts = [];
    // Sand base collar stone
    var stone = new T3.CylinderGeometry(0.28, 0.36, 0.22, 8);
    stone.translate(0, 0.08, 0);
    parts.push(colorizeGeo(stone, 0x7d7486));

    // Sturdy coastal oak post
    var post = new T3.CylinderGeometry(0.085, 0.115, 2.05, 8);
    post.translate(0, 1.05, 0);
    parts.push(colorizeGeo(post, 0x8e6442));

    // Warm brass post collar ring
    var band = new T3.CylinderGeometry(0.11, 0.11, 0.12, 8);
    band.translate(0, 1.88, 0);
    parts.push(colorizeGeo(band, 0xd8a246));

    // Top overhanging arm
    var arm = new T3.BoxGeometry(0.62, 0.1, 0.1);
    arm.translate(0.26, 2.02, 0);
    parts.push(colorizeGeo(arm, 0x7c5538));

    // Diagonal brace under arm
    var brace = new T3.BoxGeometry(0.36, 0.075, 0.075);
    brace.rotateZ(0.75);
    brace.translate(0.18, 1.84, 0);
    parts.push(colorizeGeo(brace, 0x7c5538));

    // Post finial knob
    var knob = new T3.SphereGeometry(0.11, 8, 6);
    knob.translate(0, 2.12, 0);
    parts.push(colorizeGeo(knob, 0xd8a246));

    // Hanging chain / rod at arm tip (x = 0.48)
    var hook = new T3.CylinderGeometry(0.025, 0.025, 0.2, 6);
    hook.translate(0.48, 1.9, 0);
    parts.push(colorizeGeo(hook, 0x3b3348));

    // Lantern metal roof cone
    var cap = new T3.ConeGeometry(0.27, 0.2, 6);
    cap.translate(0.48, 1.76, 0);
    parts.push(colorizeGeo(cap, 0x3f364e));

    // Lantern brass rim ring
    var topRim = new T3.CylinderGeometry(0.23, 0.24, 0.06, 6);
    topRim.translate(0.48, 1.65, 0);
    parts.push(colorizeGeo(topRim, 0xdfa848));

    // Lantern metal bottom tray
    var botTray = new T3.CylinderGeometry(0.21, 0.17, 0.09, 6);
    botTray.translate(0.48, 1.24, 0);
    parts.push(colorizeGeo(botTray, 0x3f364e));

    // 4 thin iron lantern corner struts
    for (var i = 0; i < 4; i++) {
      var ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      var strut = new T3.CylinderGeometry(0.018, 0.018, 0.42, 5);
      strut.translate(0.48 + Math.cos(ang) * 0.175, 1.45, Math.sin(ang) * 0.175);
      parts.push(colorizeGeo(strut, 0x3f364e));
    }

    var merged = mergeGeos(parts);
    merged.computeVertexNormals();
    return merged;
  }

  function createQuest(scene, BeachMath, opts) {
    opts = opts || {};
    var grade = (opts.grade === 3 || opts.grade === '3') ? 3 : 4;
    var clueSet = GRADE_CLUES[grade] || GRADE_CLUES[4];

    var rootGroup = new T3.Group();
    rootGroup.name = 'LanternQuestGroup';
    scene.add(rootGroup);

    var postGeo = buildLanternPostGeo();
    var postMat = new T3.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      metalness: 0.14
    });

    var glassGeo = new T3.CylinderGeometry(0.155, 0.135, 0.36, 6);
    var haloTex = makeHaloTexture(
      'rgba(255, 252, 224, 0.98)',
      'rgba(255, 206, 94, 0.62)',
      'rgba(255, 148, 42, 0.18)'
    );
    var poolTex = makeHaloTexture(
      'rgba(255, 244, 186, 0.92)',
      'rgba(255, 192, 74, 0.56)',
      'rgba(255, 144, 34, 0.16)'
    );
    var ringTex = makeBeckonRingTexture();
    var ringGeo = new T3.PlaneGeometry(2.15, 2.15);
    var hitGeo = new T3.CylinderGeometry(0.75, 0.85, 2.5, 8);
    var hitMat = new T3.MeshBasicMaterial({ visible: false });

    function makeSandConformingPoolGeo(cx, cz, size) {
      var g = new T3.PlaneGeometry(size, size, 10, 10);
      g.rotateX(-Math.PI * 0.5);
      var pos = g.attributes.position;
      for (var vi = 0; vi < pos.count; vi++) {
        var lx = pos.getX(vi);
        var lz = pos.getZ(vi);
        var gy = BeachMath.heightAt(cx + lx, cz + lz);
        pos.setY(vi, gy + 0.055);
      }
      g.computeVertexNormals();
      return g;
    }

    var lanterns = [];
    var hitMeshes = [];

    for (var i = 0; i < LANTERN_SPOTS.length; i++) {
      var spot = LANTERN_SPOTS[i];
      var clue = clueSet[i % clueSet.length];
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
        color: 0x6f86b2,
        emissive: new T3.Color(0x364a78),
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.05
      });
      var glassMesh = new T3.Mesh(glassGeo, glassMat);
      glassMesh.position.set(0.48, 1.45, 0);
      glassMesh.userData.lanternIndex = i;
      g.add(glassMesh);

      var haloMat = new T3.SpriteMaterial({
        map: haloTex,
        color: 0xffd56e,
        transparent: true,
        opacity: 0.0,
        blending: T3.AdditiveBlending,
        depthWrite: false
      });
      var halo = new T3.Sprite(haloMat);
      halo.position.set(0.48, 1.45, 0);
      halo.scale.set(3.4, 3.4, 1);
      g.add(halo);

      // Strong warm point light (intensity 0 until lit -> casts big golden glow onto sand & avatar!)
      var ptLight = new T3.PointLight(0xffb444, 0.0, 20.0, 1.2);
      ptLight.position.set(0.48, 1.55, 0);
      g.add(ptLight);

      // Invisible generous touch/click cylinder for easy kid tapping
      var hitMesh = new T3.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0.24, 1.2, 0);
      hitMesh.userData.lanternIndex = i;
      g.add(hitMesh);
      hitMeshes.push(hitMesh);

      // Ground beckon ring (visible while unlit)
      var ringMat = new T3.MeshBasicMaterial({
        map: ringTex,
        color: 0xffd86b,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      var ring = new T3.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(spot.x, y + 0.045, spot.z);
      ring.renderOrder = 2;
      rootGroup.add(ring);

      // Large warm golden pool of light conforming smoothly to the sand dunes (zero flat-plane clipping!)
      var poolCx = spot.x + Math.cos(spot.rotY) * 0.42;
      var poolCz = spot.z - Math.sin(spot.rotY) * 0.42;
      var poolMat = new T3.MeshBasicMaterial({
        map: poolTex,
        color: 0xffbf4e,
        transparent: true,
        opacity: 0.0,
        blending: T3.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      });
      var pool = new T3.Mesh(makeSandConformingPoolGeo(poolCx, poolCz, 7.4), poolMat);
      pool.position.set(poolCx, 0, poolCz);
      pool.renderOrder = 2;
      rootGroup.add(pool);

      rootGroup.add(g);

      lanterns.push({
        index: i,
        id: spot.id,
        name: spot.name,
        x: spot.x,
        y: y,
        z: spot.z,
        rotY: spot.rotY,
        clue: clue,
        lit: false,
        litProgress: 0,
        phase: i * 1.37 + 0.5,
        group: g,
        glassMat: glassMat,
        halo: halo,
        haloMat: haloMat,
        light: ptLight,
        ring: ring,
        ringMat: ringMat,
        pool: pool,
        poolMat: poolMat
      });
    }

    // ---------- Shared Lantern Ignition Sparks (1 draw call!) ----------
    var SPARK_COUNT = 64;
    var sparkPos = new Float32Array(SPARK_COUNT * 3);
    var sparkVel = new Float32Array(SPARK_COUNT * 3);
    var sparkLife = new Float32Array(SPARK_COUNT);
    for (var s = 0; s < SPARK_COUNT; s++) {
      sparkPos[s * 3 + 1] = -99;
      sparkLife[s] = 0;
    }
    var sparkGeo = new T3.BufferGeometry();
    sparkGeo.setAttribute('position', new T3.BufferAttribute(sparkPos, 3));
    var sparkMat = new T3.PointsMaterial({
      color: 0xffe478,
      size: 0.42,
      map: haloTex,
      transparent: true,
      opacity: 0.96,
      blending: T3.AdditiveBlending,
      depthWrite: false
    });
    var sparks = new T3.Points(sparkGeo, sparkMat);
    sparks.frustumCulled = false;
    rootGroup.add(sparks);
    var sparkCursor = 0;

    function spawnBurst(wx, wy, wz, count) {
      var n = count || 18;
      for (var k = 0; k < n; k++) {
        var idx = sparkCursor % SPARK_COUNT;
        sparkCursor++;
        var ang = Math.random() * Math.PI * 2;
        var spd = 0.6 + Math.random() * 1.9;
        sparkPos[idx * 3] = wx + (Math.random() - 0.5) * 0.25;
        sparkPos[idx * 3 + 1] = wy + (Math.random() - 0.5) * 0.2;
        sparkPos[idx * 3 + 2] = wz + (Math.random() - 0.5) * 0.25;
        sparkVel[idx * 3] = Math.cos(ang) * spd;
        sparkVel[idx * 3 + 1] = 1.4 + Math.random() * 2.1;
        sparkVel[idx * 3 + 2] = Math.sin(ang) * spd;
        sparkLife[idx] = 1.0 + Math.random() * 0.65;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    }

    // ---------- 5/5 Sea Fireworks System (1 draw call, rises & bursts over the sea for 3s!) ----------
    var FW_COUNT = 260;
    var fwPos = new Float32Array(FW_COUNT * 3);
    var fwVel = new Float32Array(FW_COUNT * 3);
    var fwCol = new Float32Array(FW_COUNT * 3);
    var fwLife = new Float32Array(FW_COUNT);
    for (var fi = 0; fi < FW_COUNT; fi++) {
      fwPos[fi * 3 + 1] = -99;
      fwLife[fi] = 0;
    }
    var fwGeo = new T3.BufferGeometry();
    fwGeo.setAttribute('position', new T3.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute('color', new T3.BufferAttribute(fwCol, 3));
    var fwMat = new T3.PointsMaterial({
      size: 0.92,
      map: haloTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      blending: T3.AdditiveBlending,
      depthWrite: false
    });
    var fwPoints = new T3.Points(fwGeo, fwMat);
    fwPoints.frustumCulled = false;
    fwPoints.renderOrder = 5;
    rootGroup.add(fwPoints);
    var fwCursor = 0;

    var FW_PALETTE = [
      new T3.Color(0xffe46b), // Bright gold
      new T3.Color(0xff6b9d), // Team pink coral
      new T3.Color(0x66d9ff), // Team sky blue
      new T3.Color(0xffa64d), // Sunset tangerine
      new T3.Color(0x5ef2a8)  // Team emerald
    ];

    function spawnSeaFirework(fx, fy, fz, paletteIdx) {
      var colA = FW_PALETTE[paletteIdx % FW_PALETTE.length];
      var colB = FW_PALETTE[(paletteIdx + 1) % FW_PALETTE.length];
      // Rising streak tail below burst
      for (var t = 0; t < 8; t++) {
        var tidx = fwCursor % FW_COUNT;
        fwCursor++;
        var frac = t / 8;
        fwPos[tidx * 3] = fx + (Math.random() - 0.5) * 0.18;
        fwPos[tidx * 3 + 1] = 1.2 + frac * (fy - 1.2);
        fwPos[tidx * 3 + 2] = fz + (Math.random() - 0.5) * 0.18;
        fwVel[tidx * 3] = (Math.random() - 0.5) * 0.4;
        fwVel[tidx * 3 + 1] = 2.6 + Math.random() * 1.4;
        fwVel[tidx * 3 + 2] = (Math.random() - 0.5) * 0.4;
        fwCol[tidx * 3] = 1.0;
        fwCol[tidx * 3 + 1] = 0.92;
        fwCol[tidx * 3 + 2] = 0.65;
        fwLife[tidx] = 0.65 + Math.random() * 0.4;
      }
      // Big spherical chrysanthemum burst over the sea
      for (var k = 0; k < 34; k++) {
        var idx = fwCursor % FW_COUNT;
        fwCursor++;
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        var spd = 2.8 + Math.random() * 4.4;
        var c = k % 3 === 0 ? colB : colA;
        fwPos[idx * 3] = fx;
        fwPos[idx * 3 + 1] = fy;
        fwPos[idx * 3 + 2] = fz;
        fwVel[idx * 3] = Math.sin(phi) * Math.cos(theta) * spd;
        fwVel[idx * 3 + 1] = Math.cos(phi) * spd * 0.92 + 1.4;
        fwVel[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
        fwCol[idx * 3] = c.r;
        fwCol[idx * 3 + 1] = c.g;
        fwCol[idx * 3 + 2] = c.b;
        fwLife[idx] = 1.35 + Math.random() * 0.95;
      }
      fwGeo.attributes.position.needsUpdate = true;
      fwGeo.attributes.color.needsUpdate = true;
    }

    var SEA_FIREWORK_PLAN = [
      { delay: 0.00, x: 14.0, y: 9.2,  z: 16.5, pal: 0 },
      { delay: 0.25, x: 22.5, y: 11.4, z: 18.0, pal: 1 },
      { delay: 0.65, x: 8.5,  y: 8.8,  z: 15.0, pal: 2 },
      { delay: 1.10, x: 18.0, y: 12.2, z: 20.0, pal: 3 },
      { delay: 1.55, x: 26.0, y: 10.2, z: 17.5, pal: 4 },
      { delay: 2.05, x: 12.0, y: 11.0, z: 18.5, pal: 0 },
      { delay: 2.50, x: 20.5, y: 12.6, z: 19.0, pal: 1 }
    ];

    var litCount = 0;
    var celebrationTimer = 0;
    var fwClock = -1;
    var fwLaunchedMask = 0;

    function triggerFireworks() {
      celebrationTimer = 3.2;
      fwClock = 0;
      fwLaunchedMask = 0;
      // Fire the first two sea fireworks right away so impact is instant!
      spawnSeaFirework(SEA_FIREWORK_PLAN[0].x, SEA_FIREWORK_PLAN[0].y, SEA_FIREWORK_PLAN[0].z, SEA_FIREWORK_PLAN[0].pal);
      fwLaunchedMask |= 1;
    }

    function getLanternWorldGlowPos(L) {
      var c = Math.cos(L.rotY);
      var s = Math.sin(L.rotY);
      return {
        x: L.x + c * 0.48,
        y: L.y + 1.45,
        z: L.z - s * 0.48
      };
    }

    function lightLantern(index) {
      var L = lanterns[index];
      if (!L) return { litCount: litCount, total: lanterns.length, allLit: litCount >= lanterns.length, newlyLit: false };
      var newlyLit = !L.lit;
      if (newlyLit) {
        L.lit = true;
        litCount++;
        L.glassMat.color.setHex(0xfff7c8);
        L.glassMat.emissive.setHex(0xffb42e);
        L.glassMat.emissiveIntensity = 1.95;
        L.ringMat.color.setHex(0xffb83c);

        var gp = getLanternWorldGlowPos(L);
        spawnBurst(gp.x, gp.y, gp.z, 24);

        if (litCount >= lanterns.length) {
          triggerFireworks();
        }
      }
      return {
        litCount: litCount,
        total: lanterns.length,
        ratio: litCount / lanterns.length,
        allLit: litCount >= lanterns.length,
        newlyLit: newlyLit,
        lantern: L
      };
    }

    function checkProximity(px, pz, maxDist) {
      var threshold = maxDist || 2.35;
      var best = null;
      var bestD = threshold;
      for (var i = 0; i < lanterns.length; i++) {
        var L = lanterns[i];
        if (L.lit) continue;
        var d = Math.hypot(px - L.x, pz - L.z);
        if (d < bestD) {
          bestD = d;
          best = L;
        }
      }
      return best;
    }

    function getNearestUnlit(px, pz) {
      var best = null;
      var bestD = Infinity;
      for (var i = 0; i < lanterns.length; i++) {
        var L = lanterns[i];
        if (L.lit) continue;
        var d = Math.hypot(px - L.x, pz - L.z);
        if (d < bestD) {
          bestD = d;
          best = L;
        }
      }
      return best;
    }

    function findLanternByRay(raycaster) {
      var hits = raycaster.intersectObjects(hitMeshes, false);
      if (!hits.length) return null;
      var idx = hits[0].object.userData.lanternIndex;
      return lanterns[idx] || null;
    }

    function reset() {
      litCount = 0;
      celebrationTimer = 0;
      fwClock = -1;
      fwLaunchedMask = 0;
      for (var i = 0; i < lanterns.length; i++) {
        var L = lanterns[i];
        L.lit = false;
        L.litProgress = 0;
        L.glassMat.color.setHex(0x6f86b2);
        L.glassMat.emissive.setHex(0x364a78);
        L.glassMat.emissiveIntensity = 0.45;
        L.haloMat.opacity = 0;
        L.light.intensity = 0;
        L.ringMat.color.setHex(0xffd86b);
        if (L.poolMat) L.poolMat.opacity = 0;
      }
    }

    function update(dt, elapsed) {
      var safeDt = Math.min(Math.max(dt || 0, 0), 0.06);

      for (var i = 0; i < lanterns.length; i++) {
        var L = lanterns[i];
        if (L.lit) {
          L.litProgress = Math.min(1, L.litProgress + safeDt * 2.8);
          var flicker = 1.0 + Math.sin(elapsed * 7.2 + L.phase) * 0.08 + Math.sin(elapsed * 12.7 + L.phase * 2) * 0.04;
          L.light.intensity = 6.4 * L.litProgress * flicker;
          L.haloMat.opacity = 0.88 * L.litProgress;
          var hScale = (3.4 + Math.sin(elapsed * 4.5 + L.phase) * 0.24) * (0.45 + 0.55 * L.litProgress);
          L.halo.scale.set(hScale, hScale, 1);
          L.ring.scale.setScalar(1.15);
          L.ringMat.opacity = 0.20 * L.litProgress;
          if (L.pool && L.poolMat) {
            L.poolMat.opacity = (0.58 + Math.sin(elapsed * 3.1 + L.phase) * 0.05) * L.litProgress;
          }
        } else {
          // Gentle golden beckon pulse on unlit lanterns so children spot them
          var pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.9 + L.phase);
          L.ring.scale.setScalar(0.9 + pulse * 0.24);
          L.ringMat.opacity = 0.48 + pulse * 0.38;
          L.glassMat.emissiveIntensity = 0.32 + pulse * 0.28;
          if (L.poolMat) L.poolMat.opacity = 0;
        }
      }

      // 3-second 5/5 Sea Fireworks + Lantern Sparkle Celebration
      if (fwClock >= 0) {
        fwClock += safeDt;
        for (var p = 0; p < SEA_FIREWORK_PLAN.length; p++) {
          if (!(fwLaunchedMask & (1 << p)) && fwClock >= SEA_FIREWORK_PLAN[p].delay) {
            fwLaunchedMask |= (1 << p);
            var spec = SEA_FIREWORK_PLAN[p];
            spawnSeaFirework(spec.x, spec.y, spec.z, spec.pal);
          }
        }
        if (fwClock > 3.2) {
          fwClock = -1;
        }
      }

      if (celebrationTimer > 0) {
        celebrationTimer -= safeDt;
        if (Math.random() < safeDt * 4.5) {
          var pick = lanterns[Math.floor(Math.random() * lanterns.length)];
          var gp = getLanternWorldGlowPos(pick);
          spawnBurst(gp.x, gp.y + 0.3, gp.z, 8);
        }
      }

      // Update lantern ignition firefly sparks
      var anySpark = false;
      for (var s = 0; s < SPARK_COUNT; s++) {
        if (sparkLife[s] > 0) {
          anySpark = true;
          sparkLife[s] -= safeDt;
          sparkPos[s * 3] += sparkVel[s * 3] * safeDt;
          sparkPos[s * 3 + 1] += sparkVel[s * 3 + 1] * safeDt;
          sparkPos[s * 3 + 2] += sparkVel[s * 3 + 2] * safeDt;
          sparkVel[s * 3] *= Math.pow(0.28, safeDt);
          sparkVel[s * 3 + 1] = sparkVel[s * 3 + 1] * Math.pow(0.45, safeDt) + 0.35 * safeDt;
          sparkVel[s * 3 + 2] *= Math.pow(0.28, safeDt);
          if (sparkLife[s] <= 0) {
            sparkPos[s * 3 + 1] = -99;
          }
        }
      }
      if (anySpark) {
        sparkGeo.attributes.position.needsUpdate = true;
      }

      // Update sea firework particles (gravity arcs & sparkling drift over water)
      var anyFw = false;
      for (var f = 0; f < FW_COUNT; f++) {
        if (fwLife[f] > 0) {
          anyFw = true;
          fwLife[f] -= safeDt;
          fwPos[f * 3] += fwVel[f * 3] * safeDt;
          fwPos[f * 3 + 1] += fwVel[f * 3 + 1] * safeDt;
          fwPos[f * 3 + 2] += fwVel[f * 3 + 2] * safeDt;
          fwVel[f * 3] *= Math.pow(0.55, safeDt);
          fwVel[f * 3 + 1] -= 3.6 * safeDt; // Graceful gravity arc
          fwVel[f * 3 + 2] *= Math.pow(0.55, safeDt);
          if (fwLife[f] <= 0 || fwPos[f * 3 + 1] < 0.2) {
            fwLife[f] = 0;
            fwPos[f * 3 + 1] = -99;
          }
        }
      }
      if (anyFw) {
        fwGeo.attributes.position.needsUpdate = true;
      }
    }

    function getState() {
      return {
        grade: grade,
        litCount: litCount,
        total: lanterns.length,
        ratio: litCount / lanterns.length,
        allLit: litCount >= lanterns.length,
        fireworksActive: fwClock >= 0 || celebrationTimer > 0,
        lanterns: lanterns.map(function (L) {
          return {
            index: L.index,
            id: L.id,
            name: L.name,
            x: L.x,
            y: L.y,
            z: L.z,
            lit: L.lit,
            answer: L.clue.answer
          };
        })
      };
    }

    return {
      grade: grade,
      lanterns: lanterns,
      getLanternWorldGlowPos: getLanternWorldGlowPos,
      findLanternByRay: findLanternByRay,
      checkProximity: checkProximity,
      getNearestUnlit: getNearestUnlit,
      lightLantern: lightLantern,
      triggerFireworks: triggerFireworks,
      reset: reset,
      update: update,
      getState: getState
    };
  }

  root.LanternQuest = {
    createQuest: createQuest,
    GRADE_CLUES: GRADE_CLUES,
    LANTERN_SPOTS: LANTERN_SPOTS
  };
})(window);
