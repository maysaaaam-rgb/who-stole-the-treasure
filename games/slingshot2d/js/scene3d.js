/* ============================================================================
   LANTERN SLINGSHOT 3D PRO — TRUE 2.5D THREE.JS + KIT3D FLAGSHIP RENDERER
   - Real Three.js 0.169 WebGL scene with GameQualityCore commercial sunlight,
     PCFSoftShadowMap, StylizedWater turquoise ocean, loaded 3D GLB island
     landmarks (castle, windmill, hot-air balloon, pirate ship, lighthouse,
     trees), and rising glowing 3D paper lanterns!
   - Real 65-bone Rigged 3D GLB Class Kids (kid-boy.glb / kid-girl.glb +
     Blender 5.3 SprintRun / BoardHop / SprintSet / TugWin / SideCheer clips!)
     + Real 3D GLB Team Monsters (emberwing, aquafind, sparktail, florasprout)
     + Chunky 3D Volumetric Animals + Articulated 3D Lantern Imps & Shielded
     Giant 3D King Imp Boss!
   - Real 3D Textured Wood/Glass/Stone Towers, 3D TNT Barrels, 3D Golden
     Treasure Chests, 3D Rolling Boulders, 3D Bouncy Toadstools, 3D Swinging
     Iron Wrecking Balls, plus full-3D (+Z/-Z) shattering debris, fireball
     explosions, coin fountains, shield shatter bursts & victory confetti!
   ============================================================================ */
(function (root) {
  'use strict';

  var T3 = root.THREE;
  var K  = root.K3;
  var GQC = root.GameQualityCore || {};

  // Coordinate bridge: Matter.js 2D (x:0..1760, ground y:660) -> Three.js 3D meters
  var ORIGIN_X = 760;
  var GROUND_Y = 660;
  var M2W = 0.025; // 40 Matter px = 1.0 Three.js meter
  var SLING_MX = 420;   // same as SLING_X in engine.js
  var VIEW_W = 33;      // metres of world that must always fit across the screen (line of friends -> far side of the tower)
  function m2x(mx) { return (mx - ORIGIN_X) * M2W; }
  function m2y(my) { return (GROUND_Y - my) * M2W; }

  function createScene3D(canvas3d) {
    if (!T3 || !canvas3d) return null;

    var renderer = new T3.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    renderer.setSize(root.innerWidth, root.innerHeight, false);

    var scene = new T3.Scene();
    var camera = new T3.PerspectiveCamera(34, root.innerWidth / Math.max(1, root.innerHeight), 0.5, 420);
    camera.position.set(-2, 5.4, 27);
    camera.lookAt(-2, 3.0, 0);

    // 1. Commercial Sunlit Island Atmosphere (SRGB + ACESFilmic + PCFSoftShadowMap + Clouds + SkyDome)
    var atmo = null;
    if (GQC.Atmosphere && GQC.Atmosphere.applyCommercialAtmosphere) {
      atmo = GQC.Atmosphere.applyCommercialAtmosphere(renderer, scene, 'island', {
        shadowBounds: 36,
        fogDensity: 0.0019,
        exposure: 1.06
      });
    } else {
      scene.background = new T3.Color(0x7bd3ff);
      var sun = new T3.DirectionalLight(0xfff2d6, 2.4);
      sun.position.set(28, 42, 24);
      sun.castShadow = true;
      scene.add(sun);
      scene.add(new T3.HemisphereLight(0x9ce0ff, 0xc49a6c, 0.6));
    }

    // Dedicated Front Pixar Character Fill Light (keeps 3D Kid, Monster, Animal & Imp faces bright & expressive!)
    var charKeyLight = new T3.DirectionalLight(0xfff6ea, 0.95);
    charKeyLight.position.set(4, 10, 24);
    charKeyLight.castShadow = false;
    charKeyLight.userData.keepLight = true;
    scene.add(charKeyLight);

    // Dynamic explosion flash PointLight (reused at zero allocation cost!)
    var blastLight = new T3.PointLight(0xffaa33, 0, 28, 1.5);
    blastLight.position.set(0, 6, 3);
    blastLight.userData.keepLight = true;
    scene.add(blastLight);
    var blastLightIntensity = 0;

    // Shared Pixar Character Material Polish & Soft Radial Contact Shadow Disc!
    var _shadowDiscTex = null;
    function getContactShadowTex() {
      if (_shadowDiscTex) return _shadowDiscTex;
      var cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
      var g = cv.getContext('2d');
      var gr = g.createRadialGradient(48, 48, 6, 48, 48, 46);
      gr.addColorStop(0, 'rgba(32, 22, 14, 0.48)');
      gr.addColorStop(0.55, 'rgba(32, 22, 14, 0.22)');
      gr.addColorStop(1, 'rgba(32, 22, 14, 0)');
      g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
      _shadowDiscTex = new T3.CanvasTexture(cv);
      return _shadowDiscTex;
    }
    var _shadowDiscGeo = new T3.PlaneGeometry(1, 1);
    _shadowDiscGeo.rotateX(-Math.PI / 2);
    function makeContactShadow(radius) {
      var m = new T3.Mesh(_shadowDiscGeo, new T3.MeshBasicMaterial({
        map: getContactShadowTex(), transparent: true, depthWrite: false
      }));
      m.scale.setScalar((radius || 0.85) * 2);
      m.position.y = 0.035;
      return m;
    }

    function polishCharMaterials(rootObj, boost) {
      if (!rootObj) return;
      var b = boost != null ? boost : 0.20;
      rootObj.traverse(function (o) {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = false;
        var mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(function (mat) {
          if (!mat || !mat.isMeshStandardMaterial) return;
          mat.metalness = Math.min(mat.metalness || 0, 0.14);
          mat.roughness = Math.max(0.46, Math.min(0.76, mat.roughness || 0.62));
          if (mat.map) {
            mat.emissive = new T3.Color(0xfff4ea);
            mat.emissiveMap = mat.map;
            mat.emissiveIntensity = b;
          } else if (mat.color) {
            mat.emissive = mat.color.clone();
            mat.emissiveIntensity = b * 0.65;
          }
          mat.needsUpdate = true;
        });
      });
    }

    // 2. Shared High-Res Textures (loaded once from local art/)
    var texLoader = new T3.TextureLoader();
    function loadTex(url, repeatX, repeatY) {
      var tx = texLoader.load(url);
      if (T3.SRGBColorSpace) tx.colorSpace = T3.SRGBColorSpace;
      tx.wrapS = tx.wrapT = T3.RepeatWrapping;
      if (repeatX || repeatY) tx.repeat.set(repeatX || 1, repeatY || 1);
      return tx;
    }

    var texWood   = loadTex('art/tex_wood.webp');
    var texGlass  = loadTex('art/tex_glass.webp');
    var texStone  = loadTex('art/tex_stone.webp');
    var texTnt    = loadTex('art/tex_tnt.webp');
    var texGrass  = loadTex('../../assets/3d/home/tex/grass.jpg', 10, 4);
    var texCliff  = loadTex('../../assets/3d/home/tex/cliff.jpg', 8, 1);
    var texCobble = loadTex('../../assets/3d/home/tex/cobble.jpg', 2, 2);

    // 3. Stylized Turquoise Ocean + Sculpted Sunlit 3D Island Plateau + Distant Islands!
    var oceanMesh = null;
    if (GQC.Water && GQC.Water.createStylizedWater) {
      oceanMesh = GQC.Water.createStylizedWater({ size: 420 });
      oceanMesh.position.y = -2.35;
      scene.add(oceanMesh);
    } else {
      var waterMat = new T3.MeshStandardMaterial({ color: 0x1cb5cc, roughness: 0.25, metalness: 0.1 });
      oceanMesh = new T3.Mesh(new T3.PlaneGeometry(420, 420), waterMat);
      oceanMesh.rotation.x = -Math.PI / 2;
      oceanMesh.position.y = -2.35;
      scene.add(oceanMesh);
    }

    // Main playable 3D Island Plateau (top surface cleanly at y = 0.0!)
    var islandGroup = new T3.Group();
    scene.add(islandGroup);

    // Rocky cliff foundation
    var cliffMat = new T3.MeshStandardMaterial({ map: texCliff, color: 0xd9c29b, roughness: 0.88 });
    var cliffMesh = new T3.Mesh(new T3.BoxGeometry(56, 3.0, 12.6), cliffMat);
    cliffMesh.position.set(1.5, -1.78, -1.6);
    cliffMesh.receiveShadow = true;
    islandGroup.add(cliffMesh);

    // Lush emerald-olive meadow turf cap (y = 0.0 top plane!)
    var grassMat = new T3.MeshStandardMaterial({ map: texGrass, color: 0x86db5c, roughness: 0.80 });
    var turfMesh = new T3.Mesh(new T3.BoxGeometry(56.6, 0.56, 13.2), grassMat);
    turfMesh.position.set(1.5, -0.28, -1.6);
    turfMesh.receiveShadow = true;
    islandGroup.add(turfMesh);

    // Sunlit sandy shoreline tucked behind the grassy cliff edge (never creates flat beige bar at bottom!)
    var sandMat = new T3.MeshStandardMaterial({ color: 0xf5d698, roughness: 0.86 });
    var beachMesh = new T3.Mesh(new T3.CylinderGeometry(31, 35, 1.4, 24), sandMat);
    beachMesh.scale.set(1.05, 1, 0.28);
    beachMesh.position.set(1.5, -2.75, -7.2);
    beachMesh.receiveShadow = true;
    islandGroup.add(beachMesh);

    // Deep rich earth skirt under front cliff face so foreground looks sculpted down to the bottom edge
    var earthSkirtMat = new T3.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.92 });
    var earthSkirt = new T3.Mesh(new T3.BoxGeometry(64, 8.0, 12.2), earthSkirtMat);
    earthSkirt.position.set(1.5, -6.5, -1.6);
    islandGroup.add(earthSkirt);

    // Cobblestone circle plaza under the 3D slingshot
    var padMat = new T3.MeshStandardMaterial({ map: texCobble, color: 0xefe3cb, roughness: 0.85 });
    var padMesh = new T3.Mesh(new T3.CylinderGeometry(2.35, 2.65, 0.14, 20), padMat);
    padMesh.position.set(m2x(SLING_MX), 0.03, 0);
    padMesh.receiveShadow = true;
    islandGroup.add(padMesh);

    // Rolling 3D background hills & islands for deep Nintendo / Sky atmosphere
    var hillMat1 = new T3.MeshStandardMaterial({ color: 0x67b84f, roughness: 0.85 });
    var hillMat2 = new T3.MeshStandardMaterial({ color: 0x549e58, roughness: 0.90 });
    [
      { x: -24, y: -1.6, z: -15, rx: 12, ry: 5.5, rz: 8, mat: hillMat1 },
      { x: -6,  y: -1.8, z: -19, rx: 14, ry: 4.5, rz: 8, mat: hillMat2 },
      { x: 23,  y: -1.5, z: -15, rx: 13, ry: 6.2, rz: 9, mat: hillMat1 },
      { x: 42,  y: -2.0, z: -28, rx: 18, ry: 8.0, rz: 12, mat: hillMat2 },
      { x: -42, y: -2.0, z: -26, rx: 17, ry: 7.0, rz: 11, mat: hillMat2 }
    ].forEach(function (h) {
      var m = new T3.Mesh(new T3.SphereGeometry(1, 18, 12), h.mat);
      m.scale.set(h.rx, h.ry, h.rz);
      m.position.set(h.x, h.y, h.z);
      m.receiveShadow = true;
      islandGroup.add(m);
    });

    // 3B. FIVE DISTINCT 3D WORLD BIOMES (Meadow · Glacier · Pirate Cove · Ember Volcano · Starlight Castle!)
    var BIOMES = [
      { // 0: Sunlit Meadow Outpost
        name: 'Sunlit Meadow',
        skyZenith: 0x3b9eff, skyMid: 0x87d1ff, skyHorizon: 0xffe6be, sunCol: 0xfff7e0,
        sunLight: 0xfff2d6, sunInt: 2.5, hemiSky: 0x9ce0ff, hemiGnd: 0xc9a87c, hemiInt: 0.55,
        fogCol: 0xdff2ff, grass: 0x86db5c, cliff: 0xd9c29b, skirt: 0x5c3a1e, pad: 0xefe3cb,
        hill1: 0x67b84f, hill2: 0x549e58,
        waterS: 0x26c6da, waterM: 0x1282c8, waterD: 0x0d5ea6, waterF: 0xffffff,
        lanternCount: 10, weather: 'meadow'
      },
      { // 1: Crystal Glacier Conservatory
        name: 'Crystal Glacier',
        skyZenith: 0x2a7fe6, skyMid: 0x9bdcff, skyHorizon: 0xedf9ff, sunCol: 0xf4fcff,
        sunLight: 0xeaf7ff, sunInt: 2.45, hemiSky: 0xcceeff, hemiGnd: 0x9ec4e0, hemiInt: 0.65,
        fogCol: 0xe6f6ff, grass: 0xdef7ff, cliff: 0x9bc4df, skirt: 0x4b7496, pad: 0xd6eef7,
        hill1: 0xbce8f7, hill2: 0x8bc6e6,
        waterS: 0x66e6ff, waterM: 0x2299dd, waterD: 0x13599c, waterF: 0xf4fdff,
        lanternCount: 6, weather: 'snow'
      },
      { // 2: Sunset Pirate Cove
        name: 'Sunset Pirate Cove',
        skyZenith: 0x4b79d6, skyMid: 0xffa66b, skyHorizon: 0xffe09c, sunCol: 0xffd275,
        sunLight: 0xffd599, sunInt: 2.65, hemiSky: 0xffc694, hemiGnd: 0xb87e52, hemiInt: 0.58,
        fogCol: 0xffe2be, grass: 0xd8c66c, cliff: 0xc9945b, skirt: 0x694222, pad: 0xe8d5b0,
        hill1: 0x8db858, hill2: 0x689448,
        waterS: 0x2ad4c8, waterM: 0x148aa8, waterD: 0x0c4c70, waterF: 0xfff3d4,
        lanternCount: 8, weather: 'palm'
      },
      { // 3: Ember Volcano Citadel
        name: 'Ember Volcano',
        skyZenith: 0x4aa3f0, skyMid: 0xa9dcff, skyHorizon: 0xffd9a8, sunCol: 0xfff0c8,
        sunLight: 0xffedcc, sunInt: 2.55, hemiSky: 0xbfe3ff, hemiGnd: 0xc99a72, hemiInt: 0.62,
        fogCol: 0xffe9d0, grass: 0xf0b56e, cliff: 0xc98a5c, skirt: 0x7a4a30, pad: 0xf0dcc0,
        hill1: 0xe08e5a, hill2: 0xc9744f,
        waterS: 0x4fd8d0, waterM: 0x1f9dbd, waterD: 0x12678f, waterF: 0xffffff,
        lanternCount: 12, weather: 'embers'
      },
      { // 4: Royal Starlight Castle
        name: 'Starlight Castle',
        skyZenith: 0x263480, skyMid: 0x6e59b5, skyHorizon: 0xffc882, sunCol: 0xffe39e,
        sunLight: 0xffe8b8, sunInt: 2.35, hemiSky: 0x9eb8ff, hemiGnd: 0x574c78, hemiInt: 0.62,
        fogCol: 0xc9bef2, grass: 0x56b86a, cliff: 0x9c92a8, skirt: 0x3b3554, pad: 0xe4daf2,
        hill1: 0x478c62, hill2: 0x396966,
        waterS: 0x3896e8, waterM: 0x1b52a8, waterD: 0x0f2766, waterF: 0xffe9b0,
        lanternCount: 22, weather: 'lanterns'
      }
    ];

    var biomeGroups = [];
    for (var bgi = 0; bgi < 5; bgi++) {
      var bgGrp = new T3.Group();
      bgGrp.visible = (bgi === 0);
      scene.add(bgGrp);
      biomeGroups.push(bgGrp);
    }

    // Colorful 3D wildflowers on Meadow & Starlight biomes
    var flowerCols = [0xff6ca8, 0xffd24c, 0xffffff, 0x70d6ff];
    var fStemGeo = new T3.CylinderGeometry(0.03, 0.04, 0.35, 5);
    var fHeadGeo = new T3.SphereGeometry(0.11, 7, 6);
    var fStemMat = new T3.MeshStandardMaterial({ color: 0x4ca638, roughness: 0.8 });
    [0, 4].forEach(function (bi) {
      for (var fi = 0; fi < 34; fi++) {
        var fx = -21 + fi * 1.28 + Math.sin(fi * 3.1) * 0.4;
        var fz = (fi % 2 === 0 ? -2.8 - (fi % 4) * 0.85 : 2.2 + (fi % 3) * 0.55);
        var fg = new T3.Group();
        var st = new T3.Mesh(fStemGeo, fStemMat); st.position.y = 0.16;
        var hd = new T3.Mesh(fHeadGeo, new T3.MeshStandardMaterial({ color: flowerCols[fi % flowerCols.length], roughness: 0.5 }));
        hd.position.y = 0.34;
        fg.add(st, hd);
        fg.position.set(fx, 0, fz);
        biomeGroups[bi].add(fg);
      }
    });

    // Sculpted 3D Crystal Ice Spires for Stage 2 (Crystal Glacier)!
    var iceCrystalMat = new T3.MeshStandardMaterial({ color: 0x8ef2ff, emissive: 0x2288cc, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.86 });
    [[-21, 5.2, -11], [-12, 3.6, -15], [14, 4.4, -14], [22, 6.2, -12], [-17, 2.2, -4.6], [19.5, 2.6, -4.5]].forEach(function (cp, ci) {
      var spire = new T3.Mesh(new T3.ConeGeometry(cp[1] * 0.34, cp[1], 6), iceCrystalMat);
      spire.position.set(cp[0], cp[1] * 0.42, cp[2]);
      spire.rotation.z = (ci % 2 === 0 ? 0.12 : -0.14);
      spire.castShadow = true;
      biomeGroups[1].add(spire);
    });

    // Glowing 3D Volcanic Magma Crystals & Basalt Pillars for Stage 4 (Ember Volcano)!
    var basaltMat = new T3.MeshStandardMaterial({ color: 0xb98a72, roughness: 0.92 });
    var magmaMat  = new T3.MeshBasicMaterial({ color: 0xff7722 });
    [[-20, 5.0, -10], [-11, 3.8, -14], [19, 5.8, -11], [23, 4.2, -7]].forEach(function (vp) {
      var col = new T3.Mesh(new T3.CylinderGeometry(0.65, 1.35, vp[1], 6), basaltMat);
      col.position.set(vp[0], vp[1] * 0.4, vp[2]);
      var glow = new T3.Mesh(new T3.SphereGeometry(0.55, 8, 6), magmaMat);
      glow.position.set(vp[0], vp[1] * 0.85, vp[2]);
      biomeGroups[3].add(col, glow);
    });

    // Lazy-Load 3D GLB Biome Landmarks ONLY when that Biome is entered (instant <0.4s hero boot!)
    var animatedProps = [];
    function placeGLB(biomeIdx, relPath, x, y, z, targetHeight, rotY, bobAmp) {
      if (!K || !K.loadGLB) return;
      K.loadGLB('../../assets/3d/' + relPath).then(function (g) {
        if (!g || !g.scene) return;
        var obj = g.scene.clone(true);
        var box = new T3.Box3().setFromObject(obj);
        var sz = new T3.Vector3();
        box.getSize(sz);
        // Guard against flat/wide props exploding in scale when sz.y is tiny!
        var refDim = Math.max(0.01, sz.y, Math.max(sz.x, sz.z) * 0.45);
        var sc = targetHeight / refDim;
        obj.scale.setScalar(sc);
        var box2 = new T3.Box3().setFromObject(obj);
        obj.position.set(x, y - box2.min.y, z);
        if (rotY) obj.rotation.y = rotY;
        obj.traverse(function (c) {
          if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; }
        });
        biomeGroups[biomeIdx].add(obj);
        if (bobAmp) animatedProps.push({ obj: obj, baseY: obj.position.y, amp: bobAmp, ph: Math.random() * 6.28 });
      }).catch(function () {});
    }

    var BIOME_GLB_SPECS = [
      [ // 0: Sunlit Meadow Outpost
        ['home/windmill.glb',        -22.5,  2.4, -13.5, 6.2,  0.45, 0],
        ['home/castle.glb',           23.0,  3.1, -14.0, 7.6, -0.35, 0],
        ['home/hot-air-balloon.glb',  -4.5, 11.8, -19.0, 4.6,  0.20, 0.55],
        ['home/ship.glb',              5.5, -2.3, -24.0, 5.4,  1.20, 0.22],
        ['home/lighthouse.glb',      -14.0, -1.8, -26.0, 8.2,  0.30, 0],
        ['world/tree-blossom.glb',   -17.4,  0.0,  -7.4, 4.2,  0.40, 0],
        ['world/tree-round.glb',      -3.6,  0.0,  -7.6, 3.6,  1.20, 0],
        ['world/tree-round.glb',       1.2,  0.0,  -6.6, 4.0,  2.10, 0],
        ['world/tree-blossom.glb',    18.8,  0.0,  -5.6, 4.8, -0.60, 0],
        ['world/tree-round.glb',      22.5,  0.0,  -4.4, 4.2,  0.80, 0],
        ['world/bush.glb',            -1.6,  0.0,  -6.4, 1.2,  0.30, 0],
        ['world/rock.glb',           -20.5,  0.0,  -3.6, 1.7,  0.60, 0],
        ['world/rock.glb',            20.6,  0.0,  -3.2, 1.8, -0.40, 0]
      ],
      [ // 1: Crystal Glacier Conservatory
        ['home/library.glb',         -21.5,  2.3, -13.5, 6.4,  0.40, 0],
        ['home/castle.glb',           22.5,  3.0, -14.0, 7.6, -0.35, 0],
        ['home/hot-air-balloon.glb',   2.5, 11.4, -19.0, 4.5, -0.25, 0.55],
        ['world/tree-pine.glb',      -18.2,  0.0,  -5.4, 5.2,  0.40, 0],
        ['world/nature/Pine_1.glb',   -3.8,  0.0,  -7.2, 3.8,  1.20, 0],
        ['world/tree-pine.glb',       -0.8,  0.0,  -6.6, 4.6,  2.00, 0],
        ['world/nature/Pine_1.glb',   18.4,  0.0,  -5.6, 5.2, -0.50, 0],
        ['world/tree-pine.glb',       22.2,  0.0,  -4.6, 4.8,  0.70, 0],
        ['world/rock.glb',           -19.8,  0.0,  -3.4, 1.8,  0.50, 0],
        ['world/rock.glb',            20.4,  0.0,  -3.4, 1.8, -0.50, 0]
      ],
      [ // 2: Sunset Pirate Cove
        ['home/lighthouse.glb',      -20.5,  1.6, -14.5, 8.0,  0.35, 0],
        ['world/pirate/Ship_Small.glb', 16.5, -2.1, -21.0, 6.2, -0.95, 0.28],
        ['home/ship.glb',             -7.0, -2.3, -24.5, 5.6,  0.85, 0.24],
        ['world/pirate/Environment_PalmTree_1.glb', -18.5, 0.0, -5.2, 5.6,  0.30, 0],
        ['world/pirate/Environment_PalmTree_2.glb',  -3.6, 0.0, -7.2, 4.2,  1.40, 0],
        ['world/pirate/Environment_PalmTree_3.glb',   1.0, 0.0, -6.4, 4.8, -0.80, 0],
        ['world/pirate/Environment_PalmTree_1.glb',  18.8, 0.0, -5.2, 5.6, -0.50, 0],
        ['world/pirate/Environment_PalmTree_2.glb',  22.6, 0.0, -4.4, 5.0,  0.70, 0],
        ['world/pirate/Prop_Barrel.glb',             -1.4, 0.0, -5.8, 1.2, 0.40, 0],
        ['world/pirate/Prop_Barrel.glb',             20.2, 0.0, -3.4, 1.4, -0.30, 0]
      ],
      [ // 3: Ember Volcano Citadel
        ['home/colosseum.glb',       -21.5,  0.4, -14.5, 6.2,  0.40, 0],
        ['home/castle.glb',           22.5,  2.9, -14.0, 7.6, -0.40, 0],
        ['world/nature/TwistedTree_1.glb', -18.2, 0.0, -5.2, 4.8,  0.40, 0],
        ['world/nature/TwistedTree_1.glb',  -3.6, 0.0, -7.2, 3.6,  1.80, 0],
        ['world/nature/TwistedTree_1.glb',  19.0, 0.0, -5.4, 5.0, -0.60, 0],
        ['world/rock.glb',           -19.6,  0.0,  -3.5, 2.0,  0.60, 0],
        ['world/rock.glb',            20.6,  0.0,  -3.4, 2.1, -0.50, 0],
        ['world/props/Banner_2.glb',  -1.6,  0.0,  -6.2, 2.8,  0.25, 0],
        ['world/props/Banner_2.glb',  17.4,  0.0,  -4.2, 3.2, -0.25, 0]
      ],
      [ // 4: Royal Starlight Castle
        ['home/library.glb',         -22.0,  2.4, -13.5, 6.6,  0.42, 0],
        ['home/castle.glb',           22.5,  3.1, -13.5, 8.2, -0.35, 0],
        ['home/hot-air-balloon.glb',  -3.0, 11.8, -18.5, 4.8,  0.15, 0.55],
        ['home/lighthouse.glb',      -13.5, -1.6, -25.5, 8.4,  0.25, 0],
        ['world/tree-blossom.glb',   -18.5,  0.0,  -5.4, 4.8,  0.30, 0],
        ['world/tree-round.glb',      -3.6,  0.0,  -7.6, 3.6,  1.20, 0],
        ['world/tree-blossom.glb',    18.8,  0.0,  -5.6, 5.0, -0.60, 0],
        ['world/props/Banner_1.glb',  -1.6,  0.0,  -6.2, 2.8,  0.20, 0],
        ['world/props/Banner_1.glb',  17.2,  0.0,  -4.0, 3.3, -0.20, 0],
        ['world/rock.glb',           -20.5,  0.0,  -3.6, 1.7,  0.60, 0],
        ['world/rock.glb',            20.6,  0.0,  -3.2, 1.8, -0.40, 0]
      ]
    ];
    var loadedBiomes = {};
    function ensureBiomeLoaded(bi) {
      if (loadedBiomes[bi] || !BIOME_GLB_SPECS[bi]) return;
      loadedBiomes[bi] = true;
      BIOME_GLB_SPECS[bi].forEach(function (sp) {
        placeGLB(bi, sp[0], sp[1], sp[2], sp[3], sp[4], sp[5], sp[6]);
      });
    }
    // Load Biome 0 gently after heroes start streaming!
    setTimeout(function () { ensureBiomeLoaded(0); }, 250);

    // Rising Glowing 3D Paper Lanterns + Falling Snow / Rising Embers Weather System!
    var skyLanterns3D = [];
    var lanternGeo = new T3.CylinderGeometry(0.24, 0.19, 0.44, 8);
    var lanternMat = new T3.MeshBasicMaterial({ color: 0xffd766 });
    var haloGeo    = new T3.SphereGeometry(0.55, 8, 6);
    var haloMat    = new T3.MeshBasicMaterial({ color: 0xffc84a, transparent: true, opacity: 0.24, depthWrite: false });
    for (var li = 0; li < 22; li++) {
      var lg = new T3.Group();
      lg.add(new T3.Mesh(lanternGeo, lanternMat), new T3.Mesh(haloGeo, haloMat));
      var lx = -22 + (li % 11) * 4.3 + (li % 3) * 0.9;
      var ly = 1.6 + (li % 6) * 2.5;
      var lz = -8.5 - (li % 4) * 3.8;
      lg.position.set(lx, ly, lz);
      lg.visible = (li < 10);
      scene.add(lg);
      skyLanterns3D.push({ g: lg, vy: 0.36 + (li % 3) * 0.18, ph: li * 1.15 });
    }

    var weatherGroup = new T3.Group();
    scene.add(weatherGroup);
    var weatherParts = [];
    var snowMat = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
    var emberMat = new T3.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.92 });
    var weatherGeo = new T3.SphereGeometry(0.11, 6, 6);
    for (var wpi = 0; wpi < 36; wpi++) {
      var wm = new T3.Mesh(weatherGeo, snowMat);
      wm.position.set(-22 + Math.random() * 44, Math.random() * 16, -6 + Math.random() * 10);
      wm.visible = false;
      weatherGroup.add(wm);
      weatherParts.push({ m: wm, spd: 1.2 + Math.random() * 1.6, ph: Math.random() * 6.28 });
    }

    var currentBiomeIdx = 0;
    function setBiome(idx) {
      var bi = ((idx || 0) % BIOMES.length + BIOMES.length) % BIOMES.length;
      currentBiomeIdx = bi;
      ensureBiomeLoaded(bi);
      var B = BIOMES[bi];
      biomeGroups.forEach(function (g, i) { g.visible = (i === bi); });

      if (atmo && atmo.skyDome && atmo.skyDome.material && atmo.skyDome.material.uniforms) {
        var u = atmo.skyDome.material.uniforms;
        if (u.uZenith)  u.uZenith.value.setHex(B.skyZenith);
        if (u.uMid)     u.uMid.value.setHex(B.skyMid);
        if (u.uHorizon) u.uHorizon.value.setHex(B.skyHorizon);
        if (u.uSunCol)  u.uSunCol.value.setHex(B.sunCol);
      }
      if (atmo && atmo.sun)  { atmo.sun.color.setHex(B.sunLight); atmo.sun.intensity = B.sunInt; }
      if (atmo && atmo.hemi) { atmo.hemi.color.setHex(B.hemiSky); atmo.hemi.groundColor.setHex(B.hemiGnd); atmo.hemi.intensity = B.hemiInt; }
      if (scene.fog) scene.fog.color.setHex(B.fogCol);

      // Crisp pure snow turf on Crystal Glacier, rocky basalt on Volcano, lush grass elsewhere!
      grassMat.map = (bi === 1) ? null : texGrass;
      grassMat.roughness = (bi === 1) ? 0.58 : 0.80;
      grassMat.color.setHex(bi === 1 ? 0xeaf8ff : B.grass);
      grassMat.needsUpdate = true;
      cliffMat.color.setHex(B.cliff);
      earthSkirtMat.color.setHex(B.skirt);
      padMat.color.setHex(B.pad);
      hillMat1.color.setHex(B.hill1);
      hillMat2.color.setHex(B.hill2);

      if (oceanMesh && oceanMesh.material && oceanMesh.material.uniforms) {
        var ou = oceanMesh.material.uniforms;
        if (ou.uShallow)  ou.uShallow.value.setHex(B.waterS);
        if (ou.uMid)      ou.uMid.value.setHex(B.waterM);
        if (ou.uDeep)     ou.uDeep.value.setHex(B.waterD);
        if (ou.uFoam)     ou.uFoam.value.setHex(B.waterF);
        if (ou.uFogColor) ou.uFogColor.value.setHex(B.fogCol);
      }
      skyLanterns3D.forEach(function (lt, i) { lt.g.visible = (i < B.lanternCount); });
      var showWeather = (B.weather === 'snow' || B.weather === 'embers');
      weatherParts.forEach(function (wp) {
        wp.m.visible = showWeather;
        wp.m.material = (B.weather === 'embers') ? emberMat : snowMat;
      });
    }

    // 4. REAL 3D CARVED OAK Y-FORK SLINGSHOT + LIVE 3D STRETCHING RUBBER TUBES!
    var slingX3 = m2x(SLING_MX), slingY3 = m2y(660 - 148);
    var slingGroup = new T3.Group();
    slingGroup.position.set(slingX3, 0, 0);
    scene.add(slingGroup);

    var barkMat = new T3.MeshStandardMaterial({ map: texWood, color: 0xc07a3c, roughness: 0.78 });
    var wrapMat = new T3.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.72 });
    var rockBaseMat = new T3.MeshStandardMaterial({ color: 0x8b8e85, roughness: 0.90 });

    // Mossy stone base
    var sBase = new T3.Mesh(new T3.DodecahedronGeometry(1.08, 1), rockBaseMat);
    sBase.scale.set(1.25, 0.42, 1.15);
    sBase.position.y = 0.25;
    sBase.castShadow = true; sBase.receiveShadow = true;
    slingGroup.add(sBase);

    // Main trunk
    var trunk = new T3.Mesh(new T3.CylinderGeometry(0.32, 0.44, 2.35, 12), barkMat);
    trunk.position.y = 1.32;
    trunk.castShadow = true; trunk.receiveShadow = true;
    slingGroup.add(trunk);

    // Leather grip wraps around trunk
    for (var wi = 0; wi < 3; wi++) {
      var wr = new T3.Mesh(new T3.TorusGeometry(0.37, 0.065, 8, 16), wrapMat);
      wr.rotation.x = Math.PI / 2 + (wi - 1) * 0.12;
      wr.position.y = 1.05 + wi * 0.28;
      slingGroup.add(wr);
    }

    // The Y opens ACROSS the screen, so from the back row it reads as a slingshot at once.
    // One arm stands a little behind the hero and one a little in front.
    var FORK_X = 0.98, FORK_Z = 0.46, TIP_Y = 4.05;
    var tipMat = new T3.MeshStandardMaterial({ color: 0xffc24a, roughness: 0.35, metalness: 0.35 });
    var hornTipBackPos  = new T3.Vector3(slingX3 - FORK_X, TIP_Y, -FORK_Z);
    var hornTipFrontPos = new T3.Vector3(slingX3 + FORK_X, TIP_Y,  FORK_Z);
    [-1, 1].forEach(function (sd) {
      var from = new T3.Vector3(0, 2.25, 0), to = new T3.Vector3(sd * FORK_X, TIP_Y, sd * FORK_Z);
      var mid = new T3.Vector3(sd * FORK_X * 0.86, 2.75, sd * FORK_Z * 0.8);
      var horn = new T3.Mesh(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(from, mid, to), 12, 0.27, 10), barkMat);
      horn.castShadow = true;
      var cap = new T3.Mesh(new T3.CylinderGeometry(0.33, 0.33, 0.3, 14), tipMat);
      cap.position.copy(to); cap.castShadow = true;
      slingGroup.add(horn, cap);
    });

    // Live 3D stretching rubber bands & 3D leather pouch!
    var bandMat = new T3.MeshStandardMaterial({ color: 0xd8402f, roughness: 0.52, emissive: 0xff6b24, emissiveIntensity: 0 });
    var bandGeo = new T3.CylinderGeometry(0.13, 0.13, 1, 8);
    var bandBack3D  = new T3.Mesh(bandGeo, bandMat);
    var bandFront3D = new T3.Mesh(bandGeo, bandMat);
    bandBack3D.castShadow = true; bandFront3D.castShadow = true;
    scene.add(bandBack3D, bandFront3D);

    var pouch3D = new T3.Mesh(
      new T3.SphereGeometry(0.46, 12, 10),
      new T3.MeshStandardMaterial({ color: 0x6b3214, roughness: 0.65 })
    );
    pouch3D.scale.set(0.65, 1.0, 1.35);
    pouch3D.castShadow = true;
    scene.add(pouch3D);

    // Team Wind Flag beside slingshot
    var flagGroup = new T3.Group();
    flagGroup.position.set(m2x(SLING_MX - 170), 0, -2.6);
    flagGroup.scale.setScalar(1.25);
    var pole = new T3.Mesh(new T3.CylinderGeometry(0.055, 0.065, 2.6, 8), wrapMat);
    pole.position.y = 1.3; pole.castShadow = true;
    var flagMat = new T3.MeshStandardMaterial({ color: 0xff5fa2, roughness: 0.5, side: T3.DoubleSide });
    var flagMesh = new T3.Mesh(new T3.ConeGeometry(0.42, 1.15, 3), flagMat);
    flagMesh.rotation.z = -Math.PI / 2;
    flagMesh.position.set(0.55, 2.25, 0);
    flagGroup.add(pole, flagMesh);
    scene.add(flagGroup);

    var _tmpV1 = new T3.Vector3(), _tmpV2 = new T3.Vector3(), _upY = new T3.Vector3(0, 1, 0);
    function orientTube(mesh, pA, pB, thick) {
      _tmpV1.subVectors(pB, pA);
      var len = Math.max(0.05, _tmpV1.length());
      mesh.position.copy(pA).addScaledVector(_tmpV1, 0.5);
      mesh.scale.set(thick, len, thick);
      _tmpV2.copy(_tmpV1).normalize();
      mesh.quaternion.setFromUnitVectors(_upY, _tmpV2);
    }

    // 5. TRUE 3D CHARACTER FACTORY (STYLED 65-BONE GLB KIDS, REAL 3D GLB MONSTERS & REAL 3D GLB ANIMALS!)
    var charPool = { kids: [], monsters: [], animals: [] };
    var queuePool = { kids: [], monsters: [], animals: [] };
    var activeSquad = 'kids';
    var activeHeroIdx = 0;

    // 12 Calibrated 3D Outfit Combos (Crowns, Spiky Wigs, Phoenix/Fairy Wings, Capes, Goggles, Jetpacks!)
    var KID_STYLE_SETS = [
      [
        ['hat-crown', 'cs-my-phoenix-wings'],
        ['av-wig-blue-spikes', 'cs-hero-cape', 'glasses-goggles'],
        ['hat-star-clip', 'cs-fairy-wings', 'neck-star'],
        ['hat-explorer', 'cs-leaf-cape', 'bp-explorer']
      ],
      [
        ['av-wig-pink-bob', 'cs-fairy-wings', 'glasses-round'],
        ['cs-detective-cap', 'cs-jetpack'],
        ['cs-wiz-hat', 'cs-my-galaxy-cape'],
        ['cs-knight-helm', 'cs-hero-cape']
      ],
      [
        ['hat-flower', 'cs-my-galaxy-cape'],
        ['cs-pirate-hat', 'cs-hero-cape'],
        ['av-wig-rainbow', 'bp-mini-wings'],
        ['cs-ranger-hat', 'cs-jetpack']
      ]
    ];
    var kidStyleCycle = 0;

    function applyKidStyle(ch, slotIdx) {
      if (!ch || !ch.wearItems) return;
      if (!ch._baseChildSet) {
        ch._baseChildSet = new Set(ch.root.children.slice());
      } else {
        ch.root.children.slice().forEach(function (child) {
          if (!ch._baseChildSet.has(child)) ch.root.remove(child);
        });
      }
      if (ch._itemSyncs) ch._itemSyncs.length = 0;
      var items = KID_STYLE_SETS[kidStyleCycle % KID_STYLE_SETS.length][slotIdx % 4];
      ch.wearItems(items).then(function () {
        polishCharMaterials(ch.root, 0.22);
      }).catch(function () {});
    }

    function shuffleKidStyles() {
      kidStyleCycle = (kidStyleCycle + 1) % KID_STYLE_SETS.length;
      for (var i = 0; i < 4; i++) {
        if (charPool.kids[i]) applyKidStyle(charPool.kids[i], i);
      }
    }

    // Real 3D GLB Animals (Kiwi Parrot, Sunny Puppy, Coco Teddy, Berry Bat) — Grounded Squash-Hop Animation & Contact Shadows!
    var ANIMAL_GLBS = [
      { file: 'items/cs-vamp-bat.glb', h: 2.15, yaw: 0 },
      { file: 'items/pet-puppy.glb',   h: 2.05, yaw: 0 },
      { file: 'items/cs-teddy.glb',    h: 2.25, yaw: 0 },
      { file: 'items/cs-parrot.glb',   h: 2.25, yaw: 0 }
    ];

    function makeAnimal3D(idx, targetHeight) {
      var spec = ANIMAL_GLBS[idx % 4];
      var h = targetHeight || spec.h;
      var rootG = new T3.Group();
      var bodyG = new T3.Group();
      var shDisc = makeContactShadow(h * 0.42);
      rootG.add(shDisc, bodyG);

      // Lightweight instant-boot placeholder swapped cleanly for the real 3D GLB the instant it resolves!
      var placeholder = new T3.Mesh(
        new T3.SphereGeometry(0.52, 12, 10),
        new T3.MeshStandardMaterial({ color: [0xff5fa2, 0x4f9dff, 0xffb320, 0x2fc58a][idx % 4], roughness: 0.45 })
      );
      placeholder.position.y = 0.65;
      placeholder.castShadow = true;
      bodyG.add(placeholder);

      if (K && K.loadGLB) {
        K.loadGLB('../../assets/3d/' + spec.file).then(function (g) {
          if (!g || !g.scene) return;
          bodyG.remove(placeholder);
          var obj = g.scene.clone(true);
          var box = new T3.Box3().setFromObject(obj);
          var sz = new T3.Vector3(); box.getSize(sz);
          var maxDim = Math.max(0.01, sz.y, sz.x * 0.8);
          obj.scale.setScalar(h / maxDim);
          var box2 = new T3.Box3().setFromObject(obj);
          var ctr2 = new T3.Vector3(); box2.getCenter(ctr2);
          obj.position.set(-ctr2.x, -box2.min.y, -ctr2.z);
          if (spec.yaw) obj.rotation.y = spec.yaw;
          polishCharMaterials(obj, 0.18);
          bodyG.add(obj);
        }).catch(function () {});
      }

      var curState = 'idle', stT = idx * 0.7;
      return {
        root: rootG, body: bodyG, shadow: shDisc,
        setState: function (s) { if (curState !== s) { curState = s; stT = 0; } },
        update: function (dt) {
          stT += dt;
          if (curState === 'cheer' || curState === 'win') {
            // Grounded Pixar anticipation-squash + joyful hop (rests cleanly on pedestal between jumps!)
            var cyc = Math.sin(stT * 6.2);
            var air = Math.max(0, cyc - 0.18) * 1.22;
            var squash = Math.max(0, -cyc) * 0.16;
            bodyG.position.y = air * 0.58;
            bodyG.rotation.set(0, Math.sin(stT * 3.6) * 0.28, Math.sin(stT * 6.2) * 0.10);
            bodyG.scale.set(1 + squash - air * 0.08, 1 - squash + air * 0.12, 1 + squash - air * 0.08);
            shDisc.scale.setScalar(h * 0.84 * (1 - air * 0.28));
          } else if (curState === 'fly') {
            bodyG.position.y = Math.sin(stT * 22) * 0.06;
            bodyG.rotation.set(0.75, 0, Math.sin(stT * 18) * 0.12);
            bodyG.scale.set(0.94, 1.10, 0.94);
            shDisc.visible = false;
          } else if (curState === 'tumble') {
            bodyG.position.y = 0;
            bodyG.rotation.set(stT * 6.5, stT * 4.5, stT * 7.5);
            bodyG.scale.set(1, 1, 1);
            shDisc.visible = false;
          } else if (curState === 'run' || curState === 'walk' || curState === 'hop') {
            var hp = Math.max(0, Math.sin(stT * 12));
            bodyG.position.y = hp * 0.30;
            bodyG.rotation.set(0.14, 0, Math.sin(stT * 12) * 0.10);
            bodyG.scale.set(1 + (1 - hp) * 0.08, 1 - (1 - hp) * 0.08, 1);
            shDisc.visible = true;
          } else if (curState === 'ready') {
            bodyG.position.y = 0;
            bodyG.rotation.set(-0.22, 0, Math.sin(stT * 26) * 0.03);
            bodyG.scale.set(1.12, 0.86, 1.12);
            shDisc.visible = false;
          } else if (curState === 'clap' || curState === 'wave') {
            var ch = Math.max(0, Math.sin(stT * 7.2) - 0.15) * 1.18;
            bodyG.position.y = ch * 0.26;
            bodyG.rotation.set(0, Math.sin(stT * 5.2) * 0.22, Math.sin(stT * 7.2) * 0.10);
            bodyG.scale.set(1, 1 + ch * 0.08, 1);
            shDisc.visible = true;
          } else {
            var br = Math.sin(stT * 3.2);
            bodyG.position.y = 0;
            bodyG.rotation.set(0, Math.sin(stT * 1.4) * 0.14, 0);
            bodyG.scale.set(1 - br * 0.03, 1 + br * 0.04, 1 - br * 0.03);
            shDisc.visible = true;
          }
        }
      };
    }

    // Priority-Ordered Character Loader (Active squad loads FIRST in <0.4s — zero empty podium!)
    var teams3D = (K && K.TEAMS) ? K.TEAMS : [
      { name: 'Pink', c: '#ff5fa2', hex: 0xff5fa2, kid: 'girl', mon: 'emberwing' },
      { name: 'Blue', c: '#4f9dff', hex: 0x4f9dff, kid: 'boy', mon: 'aquafind' },
      { name: 'Yellow', c: '#ffb320', hex: 0xffb320, kid: 'girl', mon: 'sparktail' },
      { name: 'Green', c: '#2fc58a', hex: 0x2fc58a, kid: 'boy', mon: 'florasprout' }
    ];

    var loadedSquads = { kids: false, monsters: false, animals: false };
    function ensureSquadLoaded(sk) {
      if (loadedSquads[sk]) return;
      loadedSquads[sk] = true;
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var tm = teams3D[idx];
          if (sk === 'animals') {
            var aniHero = makeAnimal3D(idx, ANIMAL_GLBS[idx].h);
            aniHero.root.visible = false;
            scene.add(aniHero.root);
            charPool.animals[idx] = aniHero;
            return;
          }
          if (!K || !K.makeCharacter) return;
          if (sk === 'kids') {
            // Chunky, Heroic, Bright Pixar-Lit 65-Bone 3D Kid with calibrated 3D Crown/Wig/Wings/Cape & ZERO T-pose frame!
            var heroItems = KID_STYLE_SETS[kidStyleCycle % KID_STYLE_SETS.length][idx % 4];
            K.makeCharacter(tm, { kidsOnly: true, kid: tm.kid, kidHeight: 2.85, items: heroItems }).then(function (ch) {
              ch.root.visible = false;
              ch._baseWidthScale = 1.15;
              var shD = makeContactShadow(0.85);
              ch.root.add(shD); ch.shadow = shD;
              ch.setState('idle'); ch.update(0.016);
              scene.add(ch.root);
              charPool.kids[idx] = ch;
              polishCharMaterials(ch.root, 0.24);
              if (ch._shirtDone) ch._shirtDone.then(function () { polishCharMaterials(ch.root, 0.24); });
              setTimeout(function () { polishCharMaterials(ch.root, 0.24); }, 900);
            }).catch(function () {});
          } else if (sk === 'monsters') {
            // Bold, Glossy 3D GLB Team Monsters with Pixar Face Glow & Contact Shadows!
            K.makeCharacter(tm, { monHeight: 2.68 }).then(function (ch) {
              ch.root.visible = false;
              var shD = makeContactShadow(1.02);
              ch.root.add(shD); ch.shadow = shD;
              polishCharMaterials(ch.root, 0.20);
              if (idx === 2) ch.root.traverse(function (c) { if (c.isMesh && c.material && c.material.map) { c.material.color.setHex(0xffc436); if (c.material.emissive) c.material.emissive.setHex(0xffc436); } }); // the Yellow team looks yellow
              scene.add(ch.root);
              charPool.monsters[idx] = ch;
            }).catch(function () {});
          }
        })(i);
      }
    }
    var bootSquad = (new URLSearchParams(root.location.search).get('squad')) || 'monsters';
    if (bootSquad !== 'kids' && bootSquad !== 'animals') bootSquad = 'monsters';
    ensureSquadLoaded(bootSquad);

    // Clone pool for Triple Split extra flying projectiles & real 3D Cartoon Bomb GLB for Spark Bomb!
    var bombGLBProto = null;
    if (K && K.loadGLB) {
      K.loadGLB('../../assets/3d/items/cartoon-bomb.glb').then(function (g) {
        if (g && g.scene) bombGLBProto = g.scene;
      }).catch(function () {});
    }

    var extraProjMeshes = [];
    function getExtraProjMesh(idx, colorHex, isBomb) {
      while (extraProjMeshes.length <= idx) {
        var g = new T3.Group();
        var orb = new T3.Mesh(
          new T3.SphereGeometry(0.58, 16, 14),
          new T3.MeshStandardMaterial({ color: colorHex || 0x4f9dff, emissive: colorHex || 0x4f9dff, emissiveIntensity: 0.45, roughness: 0.25 })
        );
        orb.castShadow = true;
        var ring = new T3.Mesh(
          new T3.TorusGeometry(0.74, 0.08, 8, 18),
          new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
        );
        var bombHolder = new T3.Group();
        bombHolder.visible = false;
        g.add(orb, ring, bombHolder);
        g.visible = false;
        scene.add(g);
        extraProjMeshes.push({ g: g, orb: orb, ring: ring, bombHolder: bombHolder, hasBombModel: false });
      }
      var item = extraProjMeshes[idx];
      if (isBomb && bombGLBProto) {
        if (!item.hasBombModel) {
          var bm = bombGLBProto.clone(true);
          var bb = new T3.Box3().setFromObject(bm), bs = new T3.Vector3(); bb.getSize(bs);
          bm.scale.setScalar(1.35 / Math.max(0.01, Math.max(bs.x, bs.y, bs.z)));
          var bb2 = new T3.Box3().setFromObject(bm), bc2 = new T3.Vector3(); bb2.getCenter(bc2);
          bm.position.set(-bc2.x, -bc2.y, -bc2.z);
          bm.traverse(function (c) { if (c.isMesh) { c.castShadow = true; } });
          item.bombHolder.add(bm);
          item.hasBombModel = true;
        }
        item.orb.visible = false;
        item.bombHolder.visible = true;
      } else {
        item.orb.visible = true;
        item.bombHolder.visible = false;
        item.orb.material.color.setHex(colorHex || 0x4f9dff);
        item.orb.material.emissive.setHex(colorHex || 0x4f9dff);
      }
      return item;
    }

    // Translucent 3D Sky Wind Streaks (visibly sweep left/right on windy stages!)
    var windStreaks3D = [];
    var windStreakGeo = new T3.BoxGeometry(2.6, 0.06, 0.06);
    var windStreakMat = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42 });
    for (var wsi = 0; wsi < 12; wsi++) {
      var wsM = new T3.Mesh(windStreakGeo, windStreakMat);
      wsM.position.set(-22 + wsi * 4.2, 2.5 + (wsi % 4) * 2.4, -3.5 - (wsi % 3) * 2.5);
      wsM.visible = false;
      scene.add(wsM);
      windStreaks3D.push({ m: wsM, spd: 5.5 + (wsi % 3) * 2.2, ph: wsi * 1.1 });
    }

    // 6. PIXAR-SCULPTED 3D LANTERN IMPS & GIANT ROYAL KING IMP BOSS (Painted Fur PBR + Glossy Pixar Eyes + Real GLB Hats/Crowns/Capes!)
    var impGearGLBs = {};
    var impGearPromises = {};
    function getImpGearGLB(key, relFile) {
      if (impGearGLBs[key]) return Promise.resolve(impGearGLBs[key]);
      if (impGearPromises[key]) return impGearPromises[key];
      if (!K || !K.loadGLB) return Promise.resolve(null);
      impGearPromises[key] = K.loadGLB('../../assets/3d/items/' + relFile).then(function (g) {
        if (g && g.scene) { impGearGLBs[key] = g.scene; return g.scene; }
        return null;
      }).catch(function () { return null; });
      return impGearPromises[key];
    }
    var IMP_GEAR_FILES = {
      knight: 'cs-knight-helm.glb',
      crown:  'cs-big-crown.glb',
      cape:   'cs-vamp-cape.glb',
      pirate: 'cs-pirate-hat.glb',
      beanie: 'cs-beanie.glb',
      wiz:    'cs-wiz-hat.glb'
    };
    setTimeout(function () {
      Object.keys(IMP_GEAR_FILES).forEach(function (gk) { getImpGearGLB(gk, IMP_GEAR_FILES[gk]); });
    }, 220);

    function mountImpGLB(parent, key, targetH, x, y, z, rotY) {
      var holder = new T3.Group();
      parent.add(holder);
      getImpGearGLB(key, IMP_GEAR_FILES[key]).then(function (proto) {
        if (!proto) return;
        var obj = proto.clone(true);
        var b0 = new T3.Box3().setFromObject(obj), s0 = new T3.Vector3(); b0.getSize(s0);
        var sc = targetH / Math.max(0.01, Math.max(s0.y, s0.x * 0.65));
        obj.scale.setScalar(sc);
        var b1 = new T3.Box3().setFromObject(obj), c1 = new T3.Vector3(); b1.getCenter(c1);
        obj.position.set(x - c1.x, y - b1.min.y, z - c1.z);
        if (rotY) obj.rotation.y = rotY;
        polishCharMaterials(obj, 0.18);
        holder.add(obj);
      });
      return holder;
    }

    // Hand-Painted Procedural Pixar Fur & Belly PBR Textures (warm velvet gradient + soft brushstroke grain!)
    function makeImpFurTex(isBoss) {
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      var g = cv.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, 256);
      if (isBoss) {
        gr.addColorStop(0.0, '#7848c8');
        gr.addColorStop(0.5, '#5e32a8');
        gr.addColorStop(1.0, '#442080');
      } else {
        gr.addColorStop(0.0, '#9d7be6');
        gr.addColorStop(0.5, '#7e58c9');
        gr.addColorStop(1.0, '#5d3ba0');
      }
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      // Soft painterly fur wisps
      for (var i = 0; i < 220; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(30,12,60,0.07)';
        g.beginPath();
        g.ellipse(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 8 + Math.random() * 14, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
        g.fill();
      }
      var tx = new T3.CanvasTexture(cv);
      if (T3.SRGBColorSpace) tx.colorSpace = T3.SRGBColorSpace;
      return tx;
    }

    // Glossy Layered Pixar Eye Texture (Soft Sclera + Radiant Amber/Emerald Iris + Deep Pupil + Crisp Twin Star Catchlights!)
    function makeImpEyeTex(isBoss) {
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      var g = cv.getContext('2d');
      g.fillStyle = '#fffaf4'; g.fillRect(0, 0, 256, 256);
      // Soft upper eyelid ambient shadow on sclera
      var sh = g.createLinearGradient(0, 0, 0, 128);
      sh.addColorStop(0, 'rgba(90, 68, 120, 0.30)');
      sh.addColorStop(1, 'rgba(90, 68, 120, 0)');
      g.fillStyle = sh; g.fillRect(0, 0, 256, 128);
      // Outer iris ring centered on UV front (u=0.5, v=0.5)
      var cx = 128, cy = 128;
      var irisG = g.createRadialGradient(cx, cy + 8, 14, cx, cy, 56);
      if (isBoss) {
        irisG.addColorStop(0.0, '#ffe878');
        irisG.addColorStop(0.55, '#ff9c24');
        irisG.addColorStop(0.88, '#c94114');
        irisG.addColorStop(1.0, '#5a1a10');
      } else {
        irisG.addColorStop(0.0, '#8ef7ff');
        irisG.addColorStop(0.55, '#24b8d6');
        irisG.addColorStop(0.88, '#165e94');
        irisG.addColorStop(1.0, '#10284c');
      }
      g.fillStyle = irisG;
      g.beginPath(); g.arc(cx, cy, 56, 0, Math.PI * 2); g.fill();
      // Deep velvet pupil
      g.fillStyle = '#1b102b';
      g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
      // Crisp Pixar double white specular catchlights!
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(cx - 17, cy - 17, 13, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + 15, cy + 14, 6, 0, Math.PI * 2); g.fill();
      var tx = new T3.CanvasTexture(cv);
      if (T3.SRGBColorSpace) tx.colorSpace = T3.SRGBColorSpace;
      return tx;
    }

    var impFurTexNormal = makeImpFurTex(false);
    var impFurTexBoss   = makeImpFurTex(true);
    var impEyeTexNormal = makeImpEyeTex(false);
    var impEyeTexBoss   = makeImpEyeTex(true);

    // Sculpted Organic Pear-Chibi Torso LatheGeometry (smooth goblin belly + tapered shoulders!)
    var impTorsoPts = [
      new T3.Vector2(0.01, -0.52),
      new T3.Vector2(0.36, -0.48),
      new T3.Vector2(0.56, -0.26),
      new T3.Vector2(0.59,  0.02),
      new T3.Vector2(0.49,  0.28),
      new T3.Vector2(0.34,  0.44),
      new T3.Vector2(0.01,  0.48)
    ];
    var impTorsoGeo = new T3.LatheGeometry(impTorsoPts, 24);

    // Curved Swept Organic Goblin Ear Lathe/Profile
    var impEarPts = [
      new T3.Vector2(0.02, 0.56),
      new T3.Vector2(0.11, 0.40),
      new T3.Vector2(0.17, 0.22),
      new T3.Vector2(0.15, 0.04),
      new T3.Vector2(0.08, 0.0)
    ];
    var impEarGeo = new T3.LatheGeometry(impEarPts, 12);

    function buildImp3D(tier, mRadius) {
      var sc = (mRadius * M2W) / 0.65;
      var rootG = new T3.Group();
      var bodyG = new T3.Group();
      var impSh = makeContactShadow(0.68);
      impSh.position.y = -0.58;
      rootG.add(impSh, bodyG);

      var isBoss   = (tier === 'boss');
      var isHelmet = (tier === 'helmet');
      var furTex   = isBoss ? impFurTexBoss : impFurTexNormal;
      var furMat   = new T3.MeshStandardMaterial({
        map: furTex, emissive: 0xfff0ff, emissiveMap: furTex, emissiveIntensity: 0.16,
        roughness: 0.66, metalness: 0.02
      });
      var bellyMat = new T3.MeshStandardMaterial({
        color: isBoss ? 0x8ef7e8 : 0xaef4ea, emissive: 0x62d9cc, emissiveIntensity: 0.14, roughness: 0.62
      });
      var innerEarMat = new T3.MeshStandardMaterial({ color: 0xffa6c9, emissive: 0xff80b0, emissiveIntensity: 0.15, roughness: 0.58 });
      var leatherMat  = new T3.MeshStandardMaterial({ color: 0x693818, roughness: 0.65 });
      var buckleMat   = new T3.MeshStandardMaterial({ color: 0xffc83c, roughness: 0.28, metalness: 0.72, emissive: 0x553300, emissiveIntensity: 0.2 });
      var hornMat     = new T3.MeshStandardMaterial({ color: 0xffe09c, roughness: 0.36, metalness: 0.12 });
      var footMat     = new T3.MeshStandardMaterial({ color: 0x4dbab8, roughness: 0.58 });
      var eyeMat      = new T3.MeshStandardMaterial({
        map: isBoss ? impEyeTexBoss : impEyeTexNormal,
        emissive: 0xffffff, emissiveMap: isBoss ? impEyeTexBoss : impEyeTexNormal, emissiveIntensity: 0.24,
        roughness: 0.08, metalness: 0.05
      });
      var lidMat      = new T3.MeshStandardMaterial({ color: isBoss ? 0x5b30a4 : 0x7a55c6, roughness: 0.62 });
      var mouthMat    = new T3.MeshStandardMaterial({ color: 0x45122b, roughness: 0.8 });
      var fangMat     = new T3.MeshStandardMaterial({ color: 0xfffcf2, roughness: 0.25 });

      // Smooth Organic Pear-Chibi Torso + Soft Mint Belly + Adventurer Belt & Gold Buckle!
      var torso = new T3.Mesh(impTorsoGeo, furMat);
      torso.scale.set(1.06, 1.0, 0.94); torso.castShadow = true; torso.receiveShadow = true;
      var belly = new T3.Mesh(new T3.SphereGeometry(0.41, 18, 14), bellyMat);
      belly.scale.set(1.05, 1.02, 0.72); belly.position.set(0, -0.06, 0.30);
      var belt = new T3.Mesh(new T3.TorusGeometry(0.55, 0.075, 10, 24), leatherMat);
      belt.rotation.x = Math.PI / 2; belt.position.set(0, -0.22, 0.0); belt.scale.set(1.04, 0.94, 1);
      var buckle = new T3.Mesh(new T3.BoxGeometry(0.22, 0.18, 0.12), buckleMat);
      buckle.position.set(0, -0.22, 0.54);
      bodyG.add(torso, belly, belt, buckle);

      // Articulated Sculpted Pixar Chibi Head!
      var headG = new T3.Group();
      headG.position.set(0, 0.54, 0.02);
      bodyG.add(headG);

      var head = new T3.Mesh(new T3.SphereGeometry(0.49, 22, 18), furMat);
      head.scale.set(1.16, 0.96, 0.98); head.castShadow = true;
      headG.add(head);

      // Sculpted Puffed Cheeks & Cute Cheek Blush!
      var blushMat = new T3.MeshBasicMaterial({ color: 0xff8ec0, transparent: true, opacity: 0.52 });
      [-0.31, 0.31].forEach(function (cx) {
        var cheek = new T3.Mesh(new T3.SphereGeometry(0.16, 12, 10), furMat);
        cheek.scale.set(1.15, 0.85, 0.8); cheek.position.set(cx, -0.10, 0.31);
        var bl = new T3.Mesh(new T3.SphereGeometry(0.085, 10, 8), blushMat);
        bl.scale.set(1.3, 0.65, 0.35); bl.position.set(cx * 1.02, -0.09, 0.43);
        headG.add(cheek, bl);
      });

      // Curved Swept Organic Goblin Ears with Pink Inner Ear Shells!
      var earL = new T3.Group(); earL.position.set(-0.46, 0.10, -0.02);
      var earLM = new T3.Mesh(impEarGeo, furMat); earLM.rotation.z = 1.28; earLM.scale.set(1.0, 1.0, 0.55);
      var earLI = new T3.Mesh(impEarGeo, innerEarMat); earLI.rotation.z = 1.28; earLI.scale.set(0.65, 0.78, 0.32); earLI.position.set(-0.08, 0.02, 0.05);
      earL.add(earLM, earLI);
      var earR = new T3.Group(); earR.position.set( 0.46, 0.10, -0.02);
      var earRM = new T3.Mesh(impEarGeo, furMat); earRM.rotation.z = -1.28; earRM.scale.set(1.0, 1.0, 0.55);
      var earRI = new T3.Mesh(impEarGeo, innerEarMat); earRI.rotation.z = -1.28; earRI.scale.set(0.65, 0.78, 0.32); earRI.position.set(0.08, 0.02, 0.05);
      earR.add(earRM, earRI);
      headG.add(earL, earR);

      // Smooth Curved Ivory-Gold Horns
      [-0.25, 0.25].forEach(function (hx) {
        var hn = new T3.Mesh(new T3.CapsuleGeometry(0.065, 0.16, 6, 10), hornMat);
        hn.position.set(hx, 0.42, 0.08);
        hn.rotation.z = hx < 0 ? 0.36 : -0.36;
        headG.add(hn);
      });

      // Glossy Layered Pixar Eyes + Animated Blinking Upper Eyelids + Expressive Sculpted Brows!
      var eyes = [], lids = [], brows = [];
      var browMat = new T3.MeshStandardMaterial({ color: 0x3b2466, roughness: 0.48 });
      [-0.21, 0.21].forEach(function (ex) {
        var eye = new T3.Mesh(new T3.SphereGeometry(0.165, 18, 16), eyeMat);
        eye.position.set(ex, 0.05, 0.38);
        eye.rotation.y = -Math.PI / 2; // Align canvas UV center (u=0.5) cleanly forward (+Z)!
        var lid = new T3.Mesh(new T3.SphereGeometry(0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), lidMat);
        lid.position.set(ex, 0.05, 0.38);
        lid.rotation.x = -0.92; // Wide-open mischievous Pixar eyes; animates for blink & panic!
        var br = new T3.Mesh(new T3.CapsuleGeometry(0.036, 0.17, 6, 8), browMat);
        br.rotation.z = Math.PI / 2 + (ex < 0 ? -0.18 : 0.18);
        br.position.set(ex, 0.25, 0.44);
        headG.add(eye, lid, br);
        eyes.push(eye); lids.push(lid); brows.push(br);
      });

      // Cute Turned-Up Teal Button Snout & Mischievous Grin with 2 Tiny Cute Ivory Fangs!
      var tuftMat = new T3.MeshStandardMaterial({ color: 0x62e8df, emissive: 0x34b8b0, emissiveIntensity: 0.15, roughness: 0.52 });
      var snout = new T3.Mesh(new T3.SphereGeometry(0.085, 12, 10), tuftMat);
      snout.scale.set(1.25, 0.82, 0.85); snout.position.set(0, -0.06, 0.48);

      var mouthG = new T3.Group();
      mouthG.position.set(0, -0.20, 0.42);
      var mouth = new T3.Mesh(new T3.SphereGeometry(0.16, 14, 10), mouthMat);
      mouth.scale.set(1.22, 0.42, 0.52);
      var fangL = new T3.Mesh(new T3.ConeGeometry(0.035, 0.09, 6), fangMat);
      fangL.rotation.x = Math.PI; fangL.position.set(-0.08, 0.04, 0.06);
      var fangR = fangL.clone(); fangR.position.x = 0.08;
      mouthG.add(mouth, fangL, fangR);
      headG.add(snout, mouthG);

      // Real 3D GLB Royal Big Crown + Cape (Boss) OR Real 3D GLB Knight Helm (Helmet) OR Biome GLB Hat (Normal)!
      var helmObj = null;
      if (isBoss) {
        helmObj = mountImpGLB(headG, 'crown', 0.68, 0, 0.44, 0.02, 0);
        mountImpGLB(bodyG, 'cape', 1.25, 0, -0.45, -0.42, Math.PI);
        if (!helmObj) {
          var cRing = new T3.Mesh(new T3.CylinderGeometry(0.36, 0.30, 0.26, 12), buckleMat);
          cRing.position.set(0, 0.54, 0); headG.add(cRing); helmObj = cRing;
        }
      } else if (isHelmet) {
        helmObj = mountImpGLB(headG, 'knight', 0.92, 0, 0.08, 0.02, 0);
        if (!helmObj) {
          var dome = new T3.Mesh(new T3.SphereGeometry(0.51, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), new T3.MeshStandardMaterial({ color: 0xc2ccd6, roughness: 0.28, metalness: 0.72 }));
          dome.position.set(0, 0.08, 0); headG.add(dome); helmObj = dome;
        }
      } else {
        var biomeHat = currentBiomeIdx === 2 ? 'pirate' : (currentBiomeIdx === 1 ? 'beanie' : (currentBiomeIdx === 4 ? 'wiz' : null));
        if (biomeHat) helmObj = mountImpGLB(headG, biomeHat, biomeHat === 'wiz' ? 0.85 : 0.62, 0, 0.36, 0.0, 0);
        if (!helmObj) {
          // Cute fluffy turquoise hair tuft
          for (var ti = -1; ti <= 1; ti++) {
            var tf = new T3.Mesh(new T3.CapsuleGeometry(0.055, 0.14, 6, 8), tuftMat);
            tf.position.set(ti * 0.10, 0.46, 0.12); tf.rotation.z = -ti * 0.35;
            headG.add(tf);
          }
        }
      }

      // Articulated Sculpted Arms + Mitten Paws + Detailed Brass & Glowing Flame Lantern!
      var armGeo = new T3.CapsuleGeometry(0.115, 0.28, 8, 10);
      var pawGeo = new T3.SphereGeometry(0.125, 10, 8);
      var armL = new T3.Group(); armL.position.set(-0.56, 0.16, 0.05);
      var armLM = new T3.Mesh(armGeo, furMat); armLM.position.y = -0.16; armLM.castShadow = true;
      var pawL = new T3.Mesh(pawGeo, footMat); pawL.position.y = -0.34; armL.add(armLM, pawL);
      bodyG.add(armL);

      var armR = new T3.Group(); armR.position.set(0.56, 0.16, 0.05);
      var armRM = new T3.Mesh(armGeo, furMat); armRM.position.y = -0.16; armRM.castShadow = true;
      var pawR = new T3.Mesh(pawGeo, footMat); pawR.position.y = -0.34; armR.add(armRM, pawR);
      var lanternPend = new T3.Group(); lanternPend.position.set(0.06, -0.36, 0.16);
      var lHandle = new T3.Mesh(new T3.TorusGeometry(0.09, 0.022, 6, 12), buckleMat);
      var lCap = new T3.Mesh(new T3.ConeGeometry(0.19, 0.13, 8), leatherMat); lCap.position.y = -0.08;
      var lGlass = new T3.Mesh(
        new T3.CylinderGeometry(0.14, 0.11, 0.28, 8),
        new T3.MeshStandardMaterial({ color: 0xffdf70, emissive: 0xffb830, emissiveIntensity: 0.95, roughness: 0.2 })
      );
      lGlass.position.y = -0.26;
      var lBase = new T3.Mesh(new T3.CylinderGeometry(0.14, 0.15, 0.06, 8), leatherMat); lBase.position.y = -0.42;
      lanternPend.add(lHandle, lCap, lGlass, lBase);
      armR.add(lanternPend);
      bodyG.add(armR);

      // Sculpted Chunky Feet + Cute Curled Tail
      var footGeo = new T3.SphereGeometry(0.19, 12, 10);
      var footL = new T3.Mesh(footGeo, footMat); footL.scale.set(0.95, 0.62, 1.35); footL.position.set(-0.24, -0.52, 0.10);
      var footR = footL.clone(); footR.position.x = 0.24;
      var tail = new T3.Mesh(new T3.CapsuleGeometry(0.06, 0.26, 6, 8), footMat);
      tail.rotation.z = 1.15; tail.position.set(-0.48, -0.26, -0.26);
      bodyG.add(footL, footR, tail);

      // Giant Boss Translucent Rotating 3D Crystal Energy Shield!
      var shieldMesh = null;
      if (isBoss) {
        var sGeo = new T3.IcosahedronGeometry(1.22, 1);
        var sMat = new T3.MeshStandardMaterial({
          color: 0x55e6ff, emissive: 0x22b8ff, emissiveIntensity: 0.55,
          transparent: true, opacity: 0.30, roughness: 0.12, metalness: 0.18,
          side: T3.DoubleSide
        });
        shieldMesh = new T3.Mesh(sGeo, sMat);
        var wire = new T3.Mesh(
          new T3.IcosahedronGeometry(1.24, 1),
          new T3.MeshBasicMaterial({ color: 0xc2f8ff, wireframe: true, transparent: true, opacity: 0.45 })
        );
        shieldMesh.add(wire);
        shieldMesh.position.y = 0.18;
        rootG.add(shieldMesh);
      }

      rootG.scale.setScalar(sc);
      rootG.rotation.y = -0.28; // Expressive 3/4 face toward slingshot & camera!

      return {
        root: rootG, body: bodyG, head: headG, earL: earL, earR: earR,
        armL: armL, armR: armR, lantern: lanternPend, footL: footL, footR: footR,
        tail: tail, mouth: mouth, eyes: eyes, lids: lids, brows: brows, shield: shieldMesh, helm: helmObj,
        baseScale: sc
      };
    }

    // 7. REAL 3D BLOCKS, TREASURE CHESTS, BOULDERS, TOADSTOOLS & WRECKING BALLS!
    var dynamicWorldGroup = new T3.Group();
    scene.add(dynamicWorldGroup);

    var blockMeshes   = new Map();
    var impMeshes     = new Map();
    var chestMeshes   = new Map();
    var bumperMeshes  = new Map();
    var pendulumMeshes = new Map();

    var matWood3D  = new T3.MeshStandardMaterial({ map: texWood,  roughness: 0.78, metalness: 0.04 });
    var matStone3D = new T3.MeshStandardMaterial({ map: texStone, roughness: 0.86, metalness: 0.08 });
    var matGlass3D = new T3.MeshStandardMaterial({ map: texGlass, color: 0xb8f4ff, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.82 });
    var matTnt3D   = new T3.MeshStandardMaterial({ map: texTnt,   color: 0xff4c4c, roughness: 0.55 });
    var matIron3D  = new T3.MeshStandardMaterial({ color: 0x3b404d, roughness: 0.36, metalness: 0.78 });

    function makeBlockMesh(b) {
      var g = new T3.Group();
      if (b.mat === 'boulder') {
        var br = (b.r || 26) * M2W;
        var rock = new T3.Mesh(new T3.DodecahedronGeometry(br, 1), matStone3D.clone());
        rock.castShadow = true; rock.receiveShadow = true;
        g.add(rock);
        g.userData.mainMesh = rock;
      } else if (b.mat === 'tnt') {
        var tw = b.w * M2W, th = b.h * M2W;
        var keg = new T3.Mesh(new T3.CylinderGeometry(tw * 0.48, tw * 0.48, th, 14), matTnt3D.clone());
        keg.castShadow = true; keg.receiveShadow = true;
        var hoop1 = new T3.Mesh(new T3.TorusGeometry(tw * 0.48, 0.05, 6, 16), matIron3D);
        hoop1.rotation.x = Math.PI / 2; hoop1.position.y = th * 0.32;
        var hoop2 = hoop1.clone(); hoop2.position.y = -th * 0.32;
        var spark = new T3.Mesh(new T3.SphereGeometry(0.16, 8, 8), new T3.MeshBasicMaterial({ color: 0xfff08a }));
        spark.position.set(0.08, th * 0.58, 0);
        g.add(keg, hoop1, hoop2, spark);
        g.userData.mainMesh = keg;
        g.userData.spark = spark;
      } else {
        var bw = b.w * M2W, bh = b.h * M2W, bd = 1.65;
        var baseM = b.mat === 'glass' ? matGlass3D : (b.mat === 'stone' ? matStone3D : matWood3D);
        var mesh = new T3.Mesh(new T3.BoxGeometry(bw, bh, bd), baseM.clone());
        mesh.castShadow = true; mesh.receiveShadow = true;
        g.add(mesh);
        g.userData.mainMesh = mesh;
      }
      return g;
    }

    // Preload real 3D GLB Pirate Golden Treasure Chest for castle vaults!
    var chestGLBProto = null;
    if (K && K.loadGLB) {
      K.loadGLB('../../assets/3d/world/pirate/Prop_Chest_Gold.glb').then(function (g) {
        if (g && g.scene) chestGLBProto = g.scene;
      }).catch(function () {});
    }

    function makeChestMesh(ch) {
      var g = new T3.Group();
      var w = (ch.w || 52) * M2W, h = (ch.h || 42) * M2W, d = 1.15;
      if (chestGLBProto) {
        var mod = chestGLBProto.clone(true);
        var b0 = new T3.Box3().setFromObject(mod), s0 = new T3.Vector3(); b0.getSize(s0);
        mod.scale.setScalar((h * 1.15) / Math.max(0.01, s0.y));
        var b1 = new T3.Box3().setFromObject(mod), c1 = new T3.Vector3(); b1.getCenter(c1);
        mod.position.set(-c1.x, -c1.y, -c1.z);
        mod.traverse(function (c) {
          if (!c.isMesh) return;
          c.castShadow = true; c.receiveShadow = true;
          (Array.isArray(c.material) ? c.material : [c.material]).forEach(function (mt) { mt.metalness = 0.1; if (mt.emissive && mt.map) { mt.emissiveMap = mt.map; mt.emissive.setHex(0xffa544); mt.emissiveIntensity = 0.5; if (mt.color) mt.color.setHex(0xffc27a); } });
        });
        g.add(mod);
      } else {
        var oakM  = new T3.MeshStandardMaterial({ map: texWood, color: 0x9b5a22, roughness: 0.65 });
        var goldM = new T3.MeshStandardMaterial({ color: 0xffcc33, roughness: 0.26, metalness: 0.78, emissive: 0x664400, emissiveIntensity: 0.25 });
        var baseBox = new T3.Mesh(new T3.BoxGeometry(w, h * 0.62, d), oakM);
        baseBox.position.y = -h * 0.18; baseBox.castShadow = true; baseBox.receiveShadow = true;
        var lid = new T3.Mesh(new T3.CylinderGeometry(d * 0.5, d * 0.5, w, 12, 1, false, 0, Math.PI), oakM);
        lid.rotation.z = Math.PI / 2; lid.position.y = h * 0.12; lid.castShadow = true;
        var trimL = new T3.Mesh(new T3.BoxGeometry(w * 0.12, h * 0.85, d + 0.08), goldM); trimL.position.x = -w * 0.34;
        var trimR = trimL.clone(); trimR.position.x = w * 0.34;
        var clasp = new T3.Mesh(new T3.BoxGeometry(w * 0.22, h * 0.26, 0.14), goldM);
        clasp.position.set(0, h * 0.08, d * 0.52);
        g.add(baseBox, lid, trimL, trimR, clasp);
      }
      var glow = new T3.Mesh(
        new T3.SphereGeometry(w * 0.85, 10, 8),
        new T3.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.07, depthWrite: false })
      );
      g.add(glow);
      g.userData.glow = glow;
      return g;
    }

    function makeBumperMesh(bm) {
      var g = new T3.Group();
      var r = (bm.r || 34) * M2W;
      var stalk = new T3.Mesh(
        new T3.CylinderGeometry(r * 0.42, r * 0.58, r * 0.88, 12),
        new T3.MeshStandardMaterial({ color: 0xfdf2d8, roughness: 0.72 })
      );
      stalk.position.y = r * 0.44; stalk.castShadow = true;
      var cap = new T3.Mesh(
        new T3.SphereGeometry(r * 1.05, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new T3.MeshStandardMaterial({ color: 0xff4278, roughness: 0.32 })
      );
      cap.position.y = r * 0.72; cap.scale.y = 0.72; cap.castShadow = true;
      var spotMat = new T3.MeshBasicMaterial({ color: 0xfff8e8 });
      for (var si = 0; si < 5; si++) {
        var sa = (si / 5) * Math.PI * 2;
        var sp = new T3.Mesh(new T3.SphereGeometry(r * 0.18, 8, 6), spotMat);
        sp.position.set(Math.cos(sa) * r * 0.65, r * 1.10, Math.sin(sa) * r * 0.65);
        g.add(sp);
      }
      var ring = new T3.Mesh(
        new T3.TorusGeometry(r * 1.15, 0.07, 8, 22),
        new T3.MeshBasicMaterial({ color: 0xffd24c, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = Math.PI / 2; ring.position.y = r * 0.12;
      g.add(stalk, cap, ring);
      g.userData.ring = ring;
      return g;
    }

    function makePendulumMesh(pd) {
      var g = new T3.Group();
      var anc = new T3.Mesh(new T3.BoxGeometry(1.15, 0.55, 1.15), matWood3D);
      anc.position.set(m2x(pd.ax), m2y(pd.ay), 0); anc.castShadow = true;
      g.add(anc);
      var links = [];
      var linkGeo = new T3.TorusGeometry(0.13, 0.04, 6, 10);
      for (var i = 0; i < 8; i++) {
        var lk = new T3.Mesh(linkGeo, matIron3D);
        lk.rotation.y = (i % 2) * (Math.PI / 2);
        g.add(lk);
        links.push(lk);
      }
      var br = (pd.r || 30) * M2W;
      var ball = new T3.Mesh(new T3.SphereGeometry(br, 16, 14), matIron3D);
      ball.castShadow = true;
      // Brass spikes around wrecking ball!
      for (var k = 0; k < 6; k++) {
        var sp = new T3.Mesh(new T3.ConeGeometry(0.11, 0.28, 6), tipMat);
        var ka = (k / 6) * Math.PI * 2;
        sp.position.set(Math.cos(ka) * br, Math.sin(ka) * br, 0);
        sp.rotation.z = ka - Math.PI / 2;
        ball.add(sp);
      }
      g.add(ball);
      return { g: g, anc: anc, links: links, ball: ball };
    }

    // 8. FULL-3D (+Z / -Z) SHATTERING DEBRIS, EXPLOSION FIREBALLS, COINS & CONFETTI!
    var vfxGroup = new T3.Group();
    scene.add(vfxGroup);
    var debris3D = [];
    var blasts3D = [];
    var coins3D  = [];
    var trail3D  = [];
    var trailGeo3D = new T3.SphereGeometry(0.24, 10, 8);
    var trailSpawnAcc = 0;

    var woodDebrisGeo  = new T3.BoxGeometry(0.85, 0.24, 0.36);
    var glassDebrisGeo = new T3.OctahedronGeometry(0.32, 0);
    var stoneDebrisGeo = new T3.DodecahedronGeometry(0.34, 0);
    var coinGeo3D      = new T3.CylinderGeometry(0.28, 0.28, 0.08, 12);
    var coinMat3D      = new T3.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.2, metalness: 0.85, emissive: 0x664400, emissiveIntensity: 0.35 });
    var gemMat3D       = new T3.MeshStandardMaterial({ color: 0x3bf2ff, roughness: 0.1, metalness: 0.2, emissive: 0x1199dd, emissiveIntensity: 0.55 });
    var shieldShardMat = new T3.MeshBasicMaterial({ color: 0x8ef7ff, transparent: true, opacity: 0.88 });

    function spawn3DDebris(mx, my, mat, count, vxBase, vyBase) {
      var wx = m2x(mx), wy = m2y(my);
      var geo = mat === 'glass' ? glassDebrisGeo : (mat === 'stone' || mat === 'boulder' ? stoneDebrisGeo : woodDebrisGeo);
      var m3  = mat === 'glass' ? matGlass3D : (mat === 'stone' || mat === 'boulder' ? matStone3D : (mat === 'tnt' ? matTnt3D : matWood3D));
      var n = Math.min(12, count || 7);
      for (var i = 0; i < n; i++) {
        var mesh = new T3.Mesh(geo, m3);
        var sc = 0.65 + Math.random() * 0.75;
        mesh.scale.setScalar(sc);
        mesh.position.set(wx + (Math.random() - 0.5) * 0.8, wy + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 1.1);
        mesh.castShadow = true;
        vfxGroup.add(mesh);
        debris3D.push({
          m: mesh,
          vx: (vxBase || 0) * 0.25 + (Math.random() - 0.5) * 9.5,
          vy: (vyBase || 0) * -0.18 + 3.2 + Math.random() * 7.2,
          vz: (Math.random() - 0.32) * 10.5, // Bias slightly toward camera (+Z) for dramatic 3D shatter!
          rx: (Math.random() - 0.5) * 11,
          ry: (Math.random() - 0.5) * 11,
          rz: (Math.random() - 0.5) * 11,
          life: 1.45 + Math.random() * 0.65
        });
      }
    }

    function spawn3DExplosion(mx, my, radius, colorHex) {
      var wx = m2x(mx), wy = m2y(my);
      var rad3 = Math.max(1.8, (radius || 180) * M2W);
      blastLight.position.set(wx, wy + 1.2, 2.5);
      blastLight.color.setHex(colorHex || 0xff9933);
      blastLightIntensity = 12;

      // Fiery core sphere + glowing shockwave torus ring!
      var core = new T3.Mesh(
        new T3.SphereGeometry(0.6, 16, 12),
        new T3.MeshBasicMaterial({ color: colorHex || 0xffcc44, transparent: true, opacity: 0.92 })
      );
      core.position.set(wx, wy, 0.2);
      vfxGroup.add(core);
      blasts3D.push({ m: core, t: 0, dur: 0.44, maxSc: rad3 * 1.15, kind: 'core' });

      var ring = new T3.Mesh(
        new T3.TorusGeometry(0.85, 0.16, 10, 24),
        new T3.MeshBasicMaterial({ color: colorHex || 0xff8833, transparent: true, opacity: 0.92 })
      );
      ring.position.set(wx, wy, 0.4);
      vfxGroup.add(ring);
      blasts3D.push({ m: ring, t: 0, dur: 0.52, maxSc: rad3 * 1.65, kind: 'ring' });

      // Bright sunny cartoon cloud & golden ember puffs billowing in 3D (never muddy brown!)
      var isDash = (colorHex === 0xff5fa2 || colorHex === 0x55e6ff || colorHex === 0x2fc58a);
      var puffCount = isDash ? 5 : 8;
      for (var i = 0; i < puffCount; i++) {
        var puffCol = isDash ? (i % 2 ? colorHex : 0xfff5d6) : (i % 2 ? 0xfff0d4 : 0xffaa44);
        var sm = new T3.Mesh(
          new T3.SphereGeometry(0.28 + Math.random() * 0.22, 10, 8),
          new T3.MeshStandardMaterial({ color: puffCol, emissive: puffCol, emissiveIntensity: 0.28, roughness: 0.85, transparent: true, opacity: 0.72 })
        );
        sm.position.set(wx + (Math.random() - 0.5) * 1.1, wy + (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 1.0);
        vfxGroup.add(sm);
        debris3D.push({
          m: sm, vx: (Math.random() - 0.5) * 4.4, vy: 2.2 + Math.random() * 3.4, vz: (Math.random() - 0.4) * 3.5,
          rx: 1, ry: 1, rz: 1, life: 0.52 + Math.random() * 0.25, isSmoke: true
        });
      }
    }

    function spawn3DCoins(mx, my, count) {
      var wx = m2x(mx), wy = m2y(my);
      var n = count || 24;
      for (var i = 0; i < n; i++) {
        var isGem = (i % 5 === 0);
        var mesh = new T3.Mesh(isGem ? glassDebrisGeo : coinGeo3D, isGem ? gemMat3D : coinMat3D);
        mesh.rotation.x = Math.PI / 2;
        mesh.position.set(wx + (Math.random() - 0.5) * 0.6, wy + 0.3, (Math.random() - 0.5) * 0.6);
        vfxGroup.add(mesh);
        coins3D.push({
          m: mesh,
          vx: (Math.random() - 0.5) * 9.5,
          vy: 5.5 + Math.random() * 7.5,
          vz: (Math.random() - 0.35) * 7.5,
          spin: 9 + Math.random() * 8,
          life: 1.9 + Math.random() * 0.7
        });
      }
    }

    function spawn3DDust(mx, my, count, colorHex) {
      var wx = m2x(mx), wy = Math.max(0.15, m2y(my));
      var n = Math.min(10, count || 6);
      var col = colorHex || 0xf3ead4;
      for (var i = 0; i < n; i++) {
        var dMesh = new T3.Mesh(
          new T3.SphereGeometry(0.18 + Math.random() * 0.16, 8, 6),
          new T3.MeshStandardMaterial({ color: col, roughness: 0.95, transparent: true, opacity: 0.72 })
        );
        dMesh.position.set(wx + (Math.random() - 0.5) * 0.7, wy + 0.08, (Math.random() - 0.5) * 0.6);
        vfxGroup.add(dMesh);
        debris3D.push({
          m: dMesh,
          vx: (Math.random() - 0.5) * 3.8,
          vy: 1.2 + Math.random() * 2.2,
          vz: (Math.random() - 0.5) * 2.6,
          rx: 1, ry: 1, rz: 1,
          life: 0.42 + Math.random() * 0.2,
          isSmoke: true
        });
      }
    }

    function spawn3DShieldShatter(mx, my) {
      var wx = m2x(mx), wy = m2y(my);
      spawn3DExplosion(mx, my, 120, 0x55e6ff);
      for (var i = 0; i < 16; i++) {
        var sh = new T3.Mesh(glassDebrisGeo, shieldShardMat);
        sh.scale.setScalar(0.75 + Math.random() * 0.55);
        sh.position.set(wx, wy, 0.2);
        vfxGroup.add(sh);
        var ang = (i / 16) * Math.PI * 2;
        debris3D.push({
          m: sh, vx: Math.cos(ang) * 8.5, vy: Math.sin(ang) * 7.5 + 2.5, vz: (Math.random() - 0.3) * 8.5,
          rx: 10, ry: 12, rz: 9, life: 1.15
        });
      }
    }

    // Free GPU memory of one-off effects (dust, fire, trails). Shared shapes and materials are kept.
    var keepGeo = [], keepMat = [];
    function drop(parent, obj) {
      parent.remove(obj);
      obj.traverse(function (c) {
        if (!c.isMesh) return;
        if (c.geometry && keepGeo.indexOf(c.geometry) < 0) c.geometry.dispose();
        if (c.material && !Array.isArray(c.material) && keepMat.indexOf(c.material) < 0) c.material.dispose();
      });
    }

    function clearWorldMeshes() {
      blockMeshes.forEach(function (m) { dynamicWorldGroup.remove(m); }); blockMeshes.clear();
      impMeshes.forEach(function (o) { dynamicWorldGroup.remove(o.root); }); impMeshes.clear();
      chestMeshes.forEach(function (m) { dynamicWorldGroup.remove(m); }); chestMeshes.clear();
      bumperMeshes.forEach(function (m) { dynamicWorldGroup.remove(m); }); bumperMeshes.clear();
      pendulumMeshes.forEach(function (p) { dynamicWorldGroup.remove(p.g); }); pendulumMeshes.clear();
      debris3D.forEach(function (db) { drop(vfxGroup, db.m); }); debris3D.length = 0;
      blasts3D.forEach(function (bl) { drop(vfxGroup, bl.m); }); blasts3D.length = 0;
      coins3D.forEach(function (cn) { drop(vfxGroup, cn.m); }); coins3D.length = 0;
      trail3D.forEach(function (tr) { drop(vfxGroup, tr.m); }); trail3D.length = 0;
      blastLightIntensity = 0; blastLight.intensity = 0;
    }

    keepGeo.push(woodDebrisGeo, glassDebrisGeo, stoneDebrisGeo, coinGeo3D, trailGeo3D);
    keepMat.push(matWood3D, matGlass3D, matStone3D, matTnt3D, coinMat3D, gemMat3D, shieldShardMat);

    // 9. EXACT 3D->2D PROJECTION SO 2D OVERLAY TEXT/ARC MATCHES 3D PIXEL-PERFECTLY!
    var _projV = new T3.Vector3();
    function projectMatterToScreen(mx, my, zOff) {
      _projV.set(m2x(mx), m2y(my), zOff || 0).project(camera);
      return {
        x: (_projV.x * 0.5 + 0.5) * root.innerWidth,
        y: (-_projV.y * 0.5 + 0.5) * root.innerHeight
      };
    }

    function resize() {
      var w = root.innerWidth, h = Math.max(1, root.innerHeight);
      camera.aspect = w / h; camSnap = true;
      camera.updateProjectionMatrix();
      setQuality(qualityStep);
    }
    root.addEventListener('resize', resize);

    // Speed keeper: if frames stay slow, draw a little less instead of making the class wait.
    var qualityStep = 0, slowTime = 0, graceTime = 3;
    function setQuality(n) {
      qualityStep = n;
      var pr = Math.min(2, root.devicePixelRatio || 1);
      renderer.setPixelRatio([pr, Math.min(1, pr), Math.min(1, pr) * 0.75, Math.min(1, pr) * 0.5][n]);
      renderer.setSize(root.innerWidth, Math.max(1, root.innerHeight), false);
      if (n >= 2 && renderer.shadowMap.enabled) {
        renderer.shadowMap.enabled = false;
        scene.traverse(function (o) {
          if (o.isLight) o.castShadow = false;
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
        });
      }
    }
    function governor(frame) {
      if (frame > 0.6 || qualityStep >= 3) return;            // tab was hidden, or already lightest
      if (graceTime > 0) { graceTime -= frame; return; }       // let loading finish first
      slowTime = frame > 0.036 ? slowTime + frame : Math.max(0, slowTime - frame * 2);
      if (slowTime > 1.4) { slowTime = 0; graceTime = 1; setQuality(qualityStep + 1); }
    }

    // 9B. DEDICATED 3D VICTORY PODIUM STAGE (Gold/Silver/Bronze Marble Tiers + Spinning 3D Trophy + 3D Confetti!)
    var podiumGroup = new T3.Group();
    podiumGroup.position.set(0, 0, 2.2);
    podiumGroup.visible = false;
    scene.add(podiumGroup);

    var podiumMarbleMat = new T3.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.42, metalness: 0.08 });
    var podiumGoldMat   = new T3.MeshStandardMaterial({ color: 0xffc93c, roughness: 0.24, metalness: 0.78, emissive: 0x664400, emissiveIntensity: 0.22 });
    var podiumSilverMat = new T3.MeshStandardMaterial({ color: 0xd6e4f2, roughness: 0.28, metalness: 0.65 });
    var podiumBronzeMat = new T3.MeshStandardMaterial({ color: 0xd98a54, roughness: 0.34, metalness: 0.55 });
    var podiumSlots = [
      { x:  0.0, h: 1.85, w: 2.35, trim: podiumGoldMat },   // #1 Champion (tallest center!)
      { x: -2.85, h: 1.25, w: 2.15, trim: podiumSilverMat }, // #2 Silver Left
      { x:  2.85, h: 0.90, w: 2.15, trim: podiumBronzeMat }, // #3 Bronze Right
      { x:  5.45, h: 0.45, w: 2.15, trim: podiumMarbleMat }  // #4 Low step
    ];
    podiumSlots.forEach(function (sl) {
      var base = new T3.Mesh(new T3.BoxGeometry(sl.w, 1, 2.25), podiumMarbleMat);
      base.castShadow = true; base.receiveShadow = true;
      var cap = new T3.Mesh(new T3.BoxGeometry(sl.w + 0.18, 0.18, 2.42), sl.trim);
      cap.castShadow = true;
      var frontMed = new T3.Mesh(new T3.CylinderGeometry(0.36, 0.36, 0.08, 16), sl.trim);
      frontMed.rotation.x = Math.PI / 2;
      podiumGroup.add(base, cap, frontMed);
      sl.base = base; sl.cap = cap; sl.med = frontMed;
    });
    // Teams that share a place stand at the same height, on the same colour.
    function layoutPodium(places) {
      podiumSlots.forEach(function (sl, i) {
        var on = i < podiumRanked.length, like = podiumSlots[Math.min(3, ((places && places[i]) || i + 1) - 1)];
        sl.now = like.h;
        sl.base.visible = sl.cap.visible = on; sl.med.visible = on && like.h > 0.6;
        sl.base.scale.y = like.h; sl.base.position.set(sl.x, like.h * 0.5, 0);
        sl.cap.position.set(sl.x, like.h - 0.06, 0); sl.cap.material = like.trim;
        sl.med.position.set(sl.x, like.h * 0.52, 1.15); sl.med.material = like.trim;
      });
    }

    // Golden celebration arch & warm podium spotlight behind #1 Champion!
    var archMesh = new T3.Mesh(new T3.TorusGeometry(4.4, 0.16, 10, 32, Math.PI), podiumGoldMat);
    archMesh.position.set(0, 0.3, -1.35);
    podiumGroup.add(archMesh);

    // Spinning 3D Golden Trophy GLB floating above #1!
    var trophySpinNode = new T3.Group();
    trophySpinNode.position.set(0, 4.95, -0.45);
    podiumGroup.add(trophySpinNode);
    if (K && K.loadGLB) {
      K.loadGLB('../../assets/3d/items/acc-trophy.glb').then(function (g) {
        if (!g || !g.scene) return;
        var tr = g.scene.clone(true);
        var tb = new T3.Box3().setFromObject(tr), ts = new T3.Vector3(); tb.getSize(ts);
        tr.scale.setScalar(1.35 / Math.max(0.01, ts.y));
        var tb2 = new T3.Box3().setFromObject(tr), tc2 = new T3.Vector3(); tb2.getCenter(tc2);
        tr.position.set(-tc2.x, -tc2.y, -tc2.z);
        tr.traverse(function (c) { if (c.isMesh) { c.castShadow = true; } });
        trophySpinNode.add(tr);
      }).catch(function () {});
    }

    // Continuous 3D Celebration Confetti Shower on Podium!
    var podiumConfetti = [];
    var confCols3D = [0xff5fa2, 0x4f9dff, 0xffd24c, 0x2fc58a, 0xffffff, 0xff8c42];
    var confGeo3D = new T3.BoxGeometry(0.24, 0.12, 0.04);
    for (var pcf = 0; pcf < 42; pcf++) {
      var cm3 = new T3.Mesh(confGeo3D, new T3.MeshBasicMaterial({ color: confCols3D[pcf % confCols3D.length] }));
      cm3.position.set((Math.random() - 0.5) * 11, 2.0 + Math.random() * 6.5, (Math.random() - 0.5) * 4.5);
      podiumGroup.add(cm3);
      podiumConfetti.push({
        m: cm3,
        vy: -1.4 - Math.random() * 1.4,
        rx: (Math.random() - 0.5) * 8,
        ry: (Math.random() - 0.5) * 8,
        ph: Math.random() * 6.28
      });
    }

    var podiumMode = false;
    var camSnap = true;
    var podiumRanked = [0, 1, 2, 3];
    function setPodiumMode(active, rankedIndices, places) {
      podiumMode = !!active;
      if (Array.isArray(rankedIndices) && rankedIndices.length) {
        podiumRanked = rankedIndices.slice();
        layoutPodium(places);
      }
      podiumGroup.visible = podiumMode;
      camSnap = !podiumMode;
      slingGroup.visible = !podiumMode;
      bandBack3D.visible = !podiumMode;
      bandFront3D.visible = !podiumMode;
      pouch3D.visible = !podiumMode;
      flagGroup.visible = !podiumMode;
      dynamicWorldGroup.visible = !podiumMode;
    }

    // 10. PER-FRAME SYNC & CINEMATIC 2.5D WIDE CAMERA (SHOWS SLINGSHOT + ENTIRE CASTLE!)
    var camCurX = m2x(742), camCurY = 6.9, camCurZ = 43.0, camLookX = m2x(742), camLookY = 4.05;
    var lastTime = 0;

    function syncAndRender(st) {
      var dt = Math.min(0.05, Math.max(0.001, st.dt || 0.016));
      var t  = st.timeSec || (lastTime + dt);
      lastTime = t;
      activeSquad = st.squadKey || 'kids';
      ensureSquadLoaded(activeSquad);
      activeHeroIdx = st.activeHeroIdx || 0;

      // Update atmosphere & turquoise ocean waves
      if (atmo && atmo.update) atmo.update(t, camera);
      if (oceanMesh && oceanMesh.userData && oceanMesh.userData.update) oceanMesh.userData.update(t);
      if (blastLightIntensity > 0) {
        blastLightIntensity = Math.max(0, blastLightIntensity - dt * 36);
        blastLight.intensity = blastLightIntensity;
      }

      // Gently bob sky landmarks, rising valley sky lanterns & Biome Weather (Snow / Embers)!
      animatedProps.forEach(function (ap) {
        ap.obj.position.y = ap.baseY + Math.sin(t * 1.4 + ap.ph) * ap.amp;
      });
      skyLanterns3D.forEach(function (lt) {
        if (!lt.g.visible) return;
        lt.g.position.y += lt.vy * dt;
        lt.g.position.x += Math.sin(t * 1.2 + lt.ph) * 0.15 * dt;
        if (lt.g.position.y > 16.5) lt.g.position.y = 1.2;
      });
      var curWeather = BIOMES[currentBiomeIdx] ? BIOMES[currentBiomeIdx].weather : 'meadow';
      if (curWeather === 'snow' || curWeather === 'embers') {
        var dirY = (curWeather === 'embers') ? 1 : -1;
        weatherParts.forEach(function (wp) {
          wp.m.position.y += dirY * wp.spd * dt;
          wp.m.position.x += Math.sin(t * 1.8 + wp.ph) * 0.45 * dt;
          if (dirY < 0 && wp.m.position.y < 0.2) wp.m.position.y = 15.8;
          if (dirY > 0 && wp.m.position.y > 16.0) wp.m.position.y = 0.2;
        });
      }

      // 3D VICTORY PODIUM STAGE MODE — Dancing 3D Champions + Spinning 3D Trophy + 3D Confetti Orbit Camera!
      if (podiumMode) {
        ['kids', 'monsters', 'animals'].forEach(function (sk) {
          charPool[sk].forEach(function (ch) { if (ch) ch.root.visible = false; });
          queuePool[sk].forEach(function (ch) { if (ch) ch.root.visible = false; });
        });
        trophySpinNode.rotation.y = t * 1.65;
        trophySpinNode.position.y = 4.95 + Math.sin(t * 3.0) * 0.18;
        podiumConfetti.forEach(function (cf) {
          cf.m.position.y += cf.vy * dt;
          cf.m.position.x += Math.sin(t * 3.2 + cf.ph) * 0.55 * dt;
          cf.m.rotation.x += cf.rx * dt;
          cf.m.rotation.y += cf.ry * dt;
          if (cf.m.position.y < 0.1) cf.m.position.y = 7.8;
        });
        var squadArr = charPool[activeSquad] || [];
        for (var rk = 0; rk < Math.min(4, podiumRanked.length); rk++) {
          var teamIdxP = podiumRanked[rk] % 4;
          var chP = squadArr[teamIdxP];
          var sl = podiumSlots[rk];
          if (!chP || !sl) continue;
          chP.root.visible = true;
          var bwP = chP._baseWidthScale || 1.0;
          chP.root.scale.set(bwP, 1, bwP);
          if (chP.shadow) chP.shadow.visible = true;
          chP.root.position.set(sl.x, sl.now, 2.2);
          chP.root.rotation.set(0, Math.sin(t * 1.8 + rk) * 0.22, 0);
          chP.setState(sl.now === podiumSlots[0].h ? 'win' : 'clap');
          chP.update(dt);
        }
        var pLerp = 1 - Math.exp(-dt * 4.5);
        var pCamX = Math.sin(t * 0.42) * 1.9;
        camCurX  += (pCamX - camCurX) * pLerp;
        camCurY  += (4.45 - camCurY) * pLerp;
        camCurZ  += (Math.max(22.5, 15.5 / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect)) - camCurZ) * pLerp;
        camLookX += (0.0 - camLookX) * pLerp;
        camLookY += ((camera.aspect < 1 ? -4.6 : 1.35) - camLookY) * pLerp;
        camera.position.set(camCurX, camCurY, camCurZ);
        camera.lookAt(camLookX, camLookY, 2.2);
        renderer.render(scene, camera);
        return;
      }

      // Team flag waving with wind
      if (st.flagColor) flagMat.color.set(st.flagColor);
      flagMesh.rotation.y = Math.sin(t * (4 + Math.abs(st.stageWind || 0) * 3)) * 0.35;

      // Sync Blocks
      var liveBlocks = new Set();
      (st.blocks || []).forEach(function (b) {
        if (b.dead) return;
        liveBlocks.add(b);
        var mesh = blockMeshes.get(b);
        if (!mesh) {
          mesh = makeBlockMesh(b);
          dynamicWorldGroup.add(mesh);
          blockMeshes.set(b, mesh);
        }
        mesh.position.set(m2x(b.body.position.x), m2y(b.body.position.y), 0);
        mesh.rotation.z = -b.body.angle;
        if (mesh.userData.mainMesh && b.mat !== 'tnt') {
          var hpR = Math.max(0.2, b.hp / Math.max(1, b.maxHp));
          if (b.flash > 0) {
            mesh.userData.mainMesh.material.emissive.setHex(0xffffff);
            mesh.userData.mainMesh.material.emissiveIntensity = b.flash * 4;
          } else {
            mesh.userData.mainMesh.material.emissive.setHex(hpR < 0.55 ? 0x3b1808 : 0x000000);
            mesh.userData.mainMesh.material.emissiveIntensity = hpR < 0.55 ? 0.25 : 0;
          }
        }
        if (mesh.userData.spark) {
          var spS = 0.8 + Math.sin(t * 32) * 0.45;
          mesh.userData.spark.scale.setScalar(spS);
        }
      });
      blockMeshes.forEach(function (mesh, key) {
        if (!liveBlocks.has(key)) { dynamicWorldGroup.remove(mesh); blockMeshes.delete(key); }
      });

      // Sync 3D Golden Treasure Chests!
      var liveChests = new Set();
      (st.chests || []).forEach(function (ch) {
        if (ch.opened) return;
        liveChests.add(ch);
        var cm = chestMeshes.get(ch);
        if (!cm) {
          cm = makeChestMesh(ch);
          dynamicWorldGroup.add(cm);
          chestMeshes.set(ch, cm);
        }
        cm.position.set(m2x(ch.body.position.x), m2y(ch.body.position.y), 0);
        cm.rotation.z = -ch.body.angle;
        if (cm.userData.glow) cm.userData.glow.scale.setScalar(0.92 + Math.sin(t * 5) * 0.14);
      });
      chestMeshes.forEach(function (m, k) {
        if (!liveChests.has(k)) { dynamicWorldGroup.remove(m); chestMeshes.delete(k); }
      });

      // Sync 3D Bouncy Mushrooms
      var liveBumpers = new Set();
      (st.bumpers || []).forEach(function (bm) {
        liveBumpers.add(bm);
        var bmMesh = bumperMeshes.get(bm);
        if (!bmMesh) {
          bmMesh = makeBumperMesh(bm);
          dynamicWorldGroup.add(bmMesh);
          bumperMeshes.set(bm, bmMesh);
        }
        bmMesh.position.set(m2x(bm.x), m2y(bm.y) - (bm.r * M2W) * 0.6, 0);
        var sq = bm.squash || 0;
        bmMesh.scale.set(1 + sq * 0.35, 1 - sq * 0.42, 1 + sq * 0.35);
      });
      bumperMeshes.forEach(function (m, k) {
        if (!liveBumpers.has(k)) { dynamicWorldGroup.remove(m); bumperMeshes.delete(k); }
      });

      // Sync 3D Swinging Iron Wrecking Balls
      var livePends = new Set();
      (st.pendulums || []).forEach(function (pd) {
        livePends.add(pd);
        var pm = pendulumMeshes.get(pd);
        if (!pm) {
          pm = makePendulumMesh(pd);
          dynamicWorldGroup.add(pm.g);
          pendulumMeshes.set(pd, pm);
        }
        var ax = m2x(pd.ax), ay = m2y(pd.ay);
        var bx = m2x(pd.body.position.x), by = m2y(pd.body.position.y);
        pm.ball.position.set(bx, by, 0);
        pm.ball.rotation.z = -pd.body.angle;
        pm.links.forEach(function (lk, li) {
          var u = (li + 0.5) / pm.links.length;
          lk.position.set(ax + (bx - ax) * u, ay + (by - ay) * u, 0);
        });
      });
      pendulumMeshes.forEach(function (p, k) {
        if (!livePends.has(k)) { dynamicWorldGroup.remove(p.g); pendulumMeshes.delete(k); }
      });

      // Sync 3D Articulated Imps & Shielded Giant 3D King Imp Boss!
      var liveImps = new Set();
      (st.imps || []).forEach(function (m) {
        if (m.dead) return;
        liveImps.add(m);
        var obj = impMeshes.get(m);
        if (!obj) {
          obj = buildImp3D(m.tier, m.r);
          dynamicWorldGroup.add(obj.root);
          impMeshes.set(m, obj);
        }
        var ph = m.bobPhase || 0;
        var panic = m.panic || 0;
        var duck  = m.duck || 0;
        var air = !m.body.isSleeping && Math.hypot(m.body.velocity.x, m.body.velocity.y) > 2.2;
        obj.root.position.set(m2x(m.body.position.x), m2y(m.body.position.y), 0);
        obj.root.rotation.z = -m.body.angle;

        // Live 3D body animation: taunt wave, panic arms overhead, ducking head, damage shiver, swinging lantern!
        var hurtShiver = (m.hurtTimer > 0) ? Math.sin(t * 48) * 0.18 * (m.hurtTimer * 2) : 0;
        var hopY = (panic > 0.4 && !air) ? Math.abs(Math.sin(t * 14 + ph)) * 0.22 : Math.sin(t * 4 + ph) * 0.04;
        obj.body.position.set(hurtShiver, hopY - duck * 0.16, 0);
        var hurtSq = (m.hurtTimer > 0) ? m.hurtTimer * 0.28 : 0;
        obj.body.scale.set(1 + duck * 0.14 + hurtSq, 1 - duck * 0.22 - hurtSq * 0.8, 1 + duck * 0.12 + hurtSq);
        obj.head.position.y = 0.48 - duck * 0.22;
        obj.head.rotation.z = panic > 0.35 ? Math.sin(t * 22 + ph) * 0.20 : Math.sin(t * 3 + ph) * 0.08;
        obj.earL.rotation.z = panic > 0.35 ? -0.45 + Math.sin(t * 26 + ph) * 0.2 : Math.sin(t * 5 + ph) * 0.12;
        obj.earR.rotation.z = panic > 0.35 ?  0.45 - Math.sin(t * 26 + ph) * 0.2 : -Math.sin(t * 5 + ph) * 0.12;
        // Mouth opens wide screaming in panic, blinking eyelids & expressive eyebrows!
        obj.mouth.scale.set(1.22 + panic * 0.32, 0.42 + panic * 1.05, 0.52);
        var blinkNow = (m.blinkTimer < 0) ? 1 : 0;
        if (obj.lids && obj.lids.length === 2) {
          var lidAng = blinkNow ? 0.35 : (panic > 0.35 ? -1.35 : -0.92);
          obj.lids[0].rotation.x = lidAng;
          obj.lids[1].rotation.x = lidAng;
        }
        if (obj.brows && obj.brows.length === 2) {
          obj.brows[0].rotation.z = Math.PI / 2 - 0.18 + panic * 0.52;
          obj.brows[1].rotation.z = Math.PI / 2 + 0.18 - panic * 0.52;
          obj.brows[0].position.y = 0.25 + panic * 0.06;
          obj.brows[1].position.y = 0.25 + panic * 0.06;
        }
        // Arms throw high overhead in terror or wave cheekily!
        obj.armL.rotation.z = air ? (2.2 + Math.sin(t * 24 + ph) * 0.8) : (panic > 0.3 ? (2.4 + Math.sin(t * 20 + ph) * 0.38) : (0.35 + Math.sin(t * 6 + ph) * 0.35));
        obj.armR.rotation.z = air ? (-2.2 - Math.sin(t * 24 + ph) * 0.8) : (panic > 0.3 ? (-2.4 - Math.sin(t * 20 + ph) * 0.38) : (-0.45 + Math.sin(t * 5 + ph) * 0.28));
        obj.lantern.rotation.z = Math.sin(t * (panic > 0.3 ? 16 : 4.8) + ph) * (panic > 0.3 ? 0.55 : 0.22);
        obj.footL.rotation.x = air ? Math.sin(t * 24 + ph) * 0.8 : Math.sin(t * 6 + ph) * 0.18;
        obj.footR.rotation.x = air ? -Math.sin(t * 24 + ph) * 0.8 : -Math.sin(t * 6 + ph) * 0.18;
        obj.tail.rotation.y  = Math.sin(t * (panic > 0.3 ? 20 : 8) + ph) * 0.55;

        // Rotating 3D Boss Energy Shield!
        if (obj.shield) {
          obj.shield.visible = (m.shield > 0);
          if (m.shield > 0) {
            obj.shield.rotation.y = t * 1.4;
            obj.shield.rotation.x = Math.sin(t * 1.1) * 0.35;
          }
        }
      });
      impMeshes.forEach(function (obj, k) {
        if (!liveImps.has(k)) { dynamicWorldGroup.remove(obj.root); impMeshes.delete(k); }
      });

      // 3D Sky Wind Streaks visibly sweep in wind direction!
      var wMag = Math.abs(st.stageWind || 0);
      var wDir = (st.stageWind || 0) >= 0 ? 1 : -1;
      windStreaks3D.forEach(function (ws) {
        ws.m.visible = (wMag > 0.2);
        if (wMag > 0.2) {
          ws.m.position.x += wDir * ws.spd * (0.7 + wMag * 0.45) * dt;
          ws.m.position.y += Math.sin(t * 3 + ws.ph) * 0.4 * dt;
          if (wDir > 0 && ws.m.position.x > 24) ws.m.position.x = -24;
          if (wDir < 0 && ws.m.position.x < -24) ws.m.position.x = 24;
        }
      });

      // Sync 3D Slingshot Stretching Rubber Bands, Elastic Fork Flex & Pouch!
      var pouchPos3 = new T3.Vector3(m2x(st.pouchX), m2y(st.pouchY), 0);
      var pr3 = st.pullRatio || 0;
      var pullThick = 1.0 - pr3 * 0.34;
      bandMat.emissiveIntensity = pr3 > 0.25 ? (pr3 - 0.25) * 1.45 : 0;
      // Subtle physical flex of the oak slingshot fork as bands pull back & snap forward!
      var bandOffX = (st.pouchX - SLING_MX) * M2W;
      var targetForkBend = Math.max(-0.11, Math.min(0.11, -bandOffX * 0.032));
      slingGroup.rotation.z += (targetForkBend - slingGroup.rotation.z) * Math.min(1, dt * 18);
      var flexShiftX = -Math.sin(slingGroup.rotation.z) * 3.88;
      var liveBackTip  = new T3.Vector3(hornTipBackPos.x + flexShiftX,  hornTipBackPos.y,  hornTipBackPos.z);
      var liveFrontTip = new T3.Vector3(hornTipFrontPos.x + flexShiftX, hornTipFrontPos.y, hornTipFrontPos.z);
      orientTube(bandBack3D,  liveBackTip,  pouchPos3, pullThick);
      orientTube(bandFront3D, liveFrontTip, pouchPos3, pullThick);
      pouch3D.position.copy(pouchPos3);
      pouch3D.position.x -= 0.22;

      // Sync Active 3D Hero Character with TRUE Center-of-Mass Pivot & Zero Underground Clipping!
      ['kids', 'monsters', 'animals'].forEach(function (sk) {
        charPool[sk].forEach(function (ch) { if (ch) ch.root.visible = false; });
        queuePool[sk].forEach(function (ch) { if (ch) ch.root.visible = false; });
      });

      var heroCh = charPool[activeSquad][activeHeroIdx % 4];
      var leadWorldX = m2x(SLING_MX);
      if (heroCh && st.heroState) {
        var hs = st.heroState;
        heroCh.root.visible = true;
        var wxH = m2x(hs.x), wyH = m2y(hs.y);
        leadWorldX = wxH;
        var hScale = hs.heroScale || 1.0;
        var bwH = heroCh._baseWidthScale || 1.0;
        var sqH = hs.squash || 0;
        heroCh.root.scale.set(hScale * bwH * (1 + sqH * 0.16), hScale * (1 - sqH * 0.14), hScale * bwH * (1 + sqH * 0.16));
        if (heroCh.shadow) heroCh.shadow.visible = (hs.mode === 'walk' || (hs.mode === 'tumble' && hs.onGround));

        if (hs.mode === 'walk') {
          heroCh.root.position.set(wxH, 0.0, 0);
          heroCh.root.rotation.set(0, Math.PI * 0.36, 0);
          heroCh.setState('run');
        } else if (hs.mode === 'leap') {
          heroCh.root.position.set(wxH, Math.max(0.0, wyH - (hs.feetOffset || 0)), 0);
          heroCh.root.rotation.set(0, Math.PI * 0.38, -0.14);
          heroCh.setState('hop');
        } else if (hs.mode === 'aim') {
          var tremble = (hs.pullRatio || 0) > 0.78 ? Math.sin(t * 44) * 0.045 : 0;
          var leanBack = (hs.pullRatio || 0) * 0.34 - (hs.aimAngle || 0) * 0.22;
          heroCh.root.position.set(wxH + tremble, Math.max(0.15, wyH - (hs.feetOffset || 1.25)), 0);
          heroCh.root.rotation.set(0, Math.PI * 0.34, leanBack);
          heroCh.setState('ready');
        } else if (hs.mode === 'idle') {
          heroCh.root.position.set(wxH, Math.max(0.15, wyH - (hs.feetOffset || 1.25)), 0);
          heroCh.root.rotation.set(0, Math.PI * 0.28, 0);
          heroCh.setState('idle');
        } else if (hs.mode === 'fly') {
          // True aerodynamic pitch aligned to parabolic velocity vector, pivoted around Center of Mass!
          var fang = Math.atan2(-(hs.velY || 0), Math.max(1.5, hs.velX || 8));
          var rotZ = Math.max(-1.05, Math.min(1.05, fang * 0.72));
          var halfH = (hs.centerHalfH || 1.0) * hScale;
          heroCh.root.rotation.set(0, Math.PI / 2, rotZ);
          heroCh.root.position.set(
            wxH + Math.sin(rotZ) * halfH * 0.65,
            Math.max(0.05, wyH - Math.cos(rotZ) * halfH * 0.75),
            0
          );
          heroCh.setState('fly');
          // Spawn glowing 3D power trail spheres along the flight arc!
          trailSpawnAcc += dt;
          if (trailSpawnAcc >= (hs.fireTrail ? 0.022 : 0.042)) {
            trailSpawnAcc = 0;
            var tCol = hs.fireTrail ? 0xff7b29 : (hs.auraColor || 0xffe680);
            var tMesh = new T3.Mesh(
              trailGeo3D,
              new T3.MeshBasicMaterial({ color: tCol, transparent: true, opacity: hs.fireTrail ? 0.88 : 0.65 })
            );
            tMesh.position.set(wxH, wyH, (Math.random() - 0.5) * 0.3);
            tMesh.scale.setScalar(hs.fireTrail ? 1.55 : 0.92);
            vfxGroup.add(tMesh);
            trail3D.push({ m: tMesh, life: hs.fireTrail ? 0.55 : 0.65, maxLife: hs.fireTrail ? 0.55 : 0.65 });
          }
        } else if (hs.mode === 'tumble') {
          var halfHT = (hs.centerHalfH || 1.0) * hScale;
          if (hs.onGround && (hs.speed || 0) < 1.8) {
            // Hero settled on the grass -> cleanly upright on feet dusting off / cheering!
            heroCh.root.rotation.set(0, Math.PI / 2 - 0.35, 0);
            heroCh.root.position.set(wxH, 0.0, 0);
            heroCh.setState(st.cheerTimer > 0 ? 'cheer' : 'idle');
          } else {
            // Center-of-mass ragdoll tumble with strict ground floor clamp (never sinks through meadow!)
            var tRotZ = -(hs.angle || 0) * 0.72;
            heroCh.root.rotation.set(0, Math.PI / 2 + Math.sin(t * 7) * 0.35, tRotZ);
            heroCh.root.position.set(
              wxH + Math.sin(tRotZ) * halfHT * 0.55,
              Math.max(0.05, wyH - Math.abs(Math.cos(tRotZ)) * halfHT * 0.65),
              0
            );
            heroCh.setState('tumble');
          }
        }
        heroCh.update(dt);
      }

      // Sync Extra Split Projectiles (Triple Split Orbs & Real 3D Cartoon Bomb GLB!)
      extraProjMeshes.forEach(function (em) { em.g.visible = false; });
      (st.extraProjs || []).forEach(function (ep, idx) {
        var em = getExtraProjMesh(idx, ep.isEgg ? 0xffd24c : 0x4f9dff, !!ep.isEgg);
        em.g.visible = true;
        em.g.position.set(m2x(ep.x), Math.max(0.25, m2y(ep.y)), 0);
        em.ring.rotation.x = t * 8 + idx;
        em.ring.rotation.y = t * 6;
        if (ep.isEgg) {
          em.bombHolder.rotation.z = -(ep.angle || t * 5);
          em.bombHolder.rotation.y = t * 3.5;
        }
      });

      // The other teams wait in line (next team first), watch the flight and cheer.
      (st.waiting || []).forEach(function (teamIdx, qi) {
        var qCh = charPool[activeSquad][teamIdx % 4];
        if (!qCh || teamIdx === activeHeroIdx) return;
        qCh.root.visible = true;
        var bwQ = (qCh._baseWidthScale || 1.0) * 0.78;
        qCh.root.scale.set(bwQ, 0.78, bwQ);
        if (qCh.shadow) qCh.shadow.visible = true;
        var qx3 = m2x(SLING_MX + 95 + qi * 76); // beside the sling, behind the flight path
        qCh.root.position.set(qx3, 0.0, -2.4);
        var trackYaw = st.shotInFlight ? Math.min(Math.PI * 0.42, Math.max(0.28, Math.atan2(leadWorldX - qx3, 11.0))) : (Math.PI * 0.2);
        qCh.root.rotation.set(0, trackYaw, 0);
        qCh.setState(st.cheerTimer > 0 ? 'cheer' : (st.shotInFlight ? 'clap' : 'idle'));
        qCh.update(dt);
      });

      // Fade & shrink glowing 3D flight trail spheres
      for (var ti3 = trail3D.length - 1; ti3 >= 0; ti3--) {
        var tr = trail3D[ti3];
        tr.life -= dt;
        var ratio = Math.max(0, tr.life / tr.maxLife);
        tr.m.material.opacity = ratio * 0.78;
        tr.m.scale.multiplyScalar(1 - dt * 1.1);
        if (tr.life <= 0) { drop(vfxGroup, tr.m); trail3D.splice(ti3, 1); }
      }

      // Update 3D Shatter Debris, Explosions & Golden Coin Fountains!
      for (var di = debris3D.length - 1; di >= 0; di--) {
        var db = debris3D[di];
        db.vy += (db.isSmoke ? 1.8 : -22.5) * dt;
        db.m.position.x += db.vx * dt;
        db.m.position.y += db.vy * dt;
        db.m.position.z += db.vz * dt;
        db.m.rotation.x += db.rx * dt;
        db.m.rotation.y += db.ry * dt;
        db.m.rotation.z += db.rz * dt;
        if (!db.isSmoke && db.m.position.y < 0.16) {
          db.m.position.y = 0.16;
          db.vy *= -0.38; db.vx *= 0.68; db.vz *= 0.68;
        }
        if (db.isSmoke) {
          db.m.scale.multiplyScalar(1 + dt * 0.62);
          db.m.material.opacity = Math.max(0, db.life * 0.95);
        }
        db.life -= dt;
        if (db.life <= 0) { drop(vfxGroup, db.m); debris3D.splice(di, 1); }
      }

      for (var bi = blasts3D.length - 1; bi >= 0; bi--) {
        var bl = blasts3D[bi];
        bl.t += dt;
        var u = Math.min(1, bl.t / bl.dur);
        var sc = 0.3 + Math.sin(u * Math.PI * 0.5) * bl.maxSc;
        bl.m.scale.setScalar(sc);
        bl.m.material.opacity = Math.max(0, (1 - u) * 0.9);
        if (bl.kind === 'ring') bl.m.rotation.y += dt * 4;
        if (u >= 1) { drop(vfxGroup, bl.m); blasts3D.splice(bi, 1); }
      }

      for (var ci = coins3D.length - 1; ci >= 0; ci--) {
        var cn = coins3D[ci];
        cn.vy -= 21 * dt;
        cn.m.position.x += cn.vx * dt;
        cn.m.position.y += cn.vy * dt;
        cn.m.position.z += cn.vz * dt;
        cn.m.rotation.z += cn.spin * dt;
        if (cn.m.position.y < 0.22) {
          cn.m.position.y = 0.22;
          cn.vy *= -0.52; cn.vx *= 0.76; cn.vz *= 0.76;
        }
        cn.life -= dt;
        if (cn.life <= 0) { drop(vfxGroup, cn.m); coins3D.splice(ci, 1); }
      }

      // Fit camera: the whole play field fills the width of ANY screen (smartboard, laptop, phone).
      var tanH = Math.tan(camera.fov * Math.PI / 360);
      var fitZ = Math.max(VIEW_W / (2 * tanH * camera.aspect), 13.2 / (2 * tanH));
      var targetZ = fitZ * (st.camZoom3D || 1);
      var viewH = 2 * targetZ * tanH;
      // Grass line sits about a quarter up on a wide board, and higher on a tall phone.
      var groundAt = camera.aspect < 1 ? 0.40 : 0.235;
      var midY = viewH * (0.5 - groundAt);
      var targetWorldX = m2x(st.camCenterMatterX != null ? st.camCenterMatterX : 860);

      var lerpK = camSnap ? 1 : 1 - Math.exp(-dt * 5.8);
      camSnap = false;
      camCurX  += (targetWorldX - camCurX) * lerpK;
      camCurY  += (midY + targetZ * 0.045 - camCurY) * lerpK;
      camCurZ  += (targetZ - camCurZ) * lerpK;
      camLookX += (targetWorldX - camLookX) * lerpK;
      camLookY += (midY - camLookY) * lerpK;

      var sh = (st.shake || 0) * 0.028;
      var shX = sh > 0 ? Math.sin(t * 58) * sh : 0;
      var shY = sh > 0 ? Math.cos(t * 71) * sh : 0;

      camera.position.set(camCurX + shX, camCurY + shY, camCurZ);
      camera.lookAt(camLookX + shX * 0.5, camLookY + shY * 0.5, 0);

      renderer.render(scene, camera);
    }

    return {
      syncAndRender: syncAndRender,
      clearWorldMeshes: clearWorldMeshes,
      setBiome: setBiome,
      shuffleKidStyles: shuffleKidStyles,
      setPodiumMode: setPodiumMode,
      spawn3DDebris: spawn3DDebris,
      spawn3DExplosion: spawn3DExplosion,
      spawn3DCoins: spawn3DCoins,
      spawn3DDust: spawn3DDust,
      spawn3DShieldShatter: spawn3DShieldShatter,
      projectMatterToScreen: projectMatterToScreen,
      resize: resize,
      governor: governor,
      getQuality: function () { return qualityStep; }
    };
  }

  root.Slingshot3D = { create: createScene3D };
})(window);
