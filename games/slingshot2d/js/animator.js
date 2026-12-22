/* ============================================================================
   LANTERN SLINGSHOT PRO — V13 FLAGSHIP 2-BONE SKELETAL & RAGDOLL ENGINE
   - Class Kids: TRUE 11-PART 2-BONE PIXAR SKELETON!
       • Upper Arm + Forearm/Hand (real Shoulder + Elbow joints!)
       • Thigh + Shin/Sneaker (real Hip + Knee joints!)
       • Articulated Torso + Neck + Expressive Head (smile / wink / laugh)
       • Spring-mounted Shop Hats/Crowns/Helms
       • Dual-hinge Flapping Wings OR 5-node Dynamic Wave Cape
       • Zero white sticker outlines, zero frozen paper cutouts!
   - 4 Team Monsters (Emberwing, Aquafind, Sparktail, Florasprout):
       • Sliced multi-part Pixar rigs with flapping wings/fins, moving arms &
         feet, flickering crest + live elemental micro-VFX (fire sparks, aqua
         bubbles, lightning arcs, leaf sparkles) & dizzy stars!
   - Animals Squad (Fen Fox, Pip Penguin, Hoot Owl, Gull):
       • Auto-sliced head/ears, flapping side wings/paws & kicking feet!
   - Lantern Imps:
       • Independent twitching/pinning ears, head ducking, waving/panicking arms,
         physics-pendulum glowing lantern, wagging tail, shuffling/kicking feet,
         flying sweat-drops in terror, and full ragdoll tumble on knockback!
   ============================================================================ */
(function (root) {
  'use strict';

  var BUILTIN_KID_IDS = [
    'student-3a-206', 'student-3b-220', 'student-3a-224', 'student-4b-208',
    'student-3a-209', 'student-3a-211', 'student-3a-219', 'student-3a-229',
    'student-3a-354', 'student-3b-352', 'student-3b-353', 'student-4b-306',
    'student-4b-322', 'student-4b-338'
  ];

  var AV_BASE   = '../../assets/avatars/';
  var HEAD_BASE = AV_BASE + 'heads/';
  var WEAR_BASE = AV_BASE + 'wear/';

  var TEAM_BASE_OUTFITS = {
    pink:   { tee: '#ff5fa2', cape: '#FF4F96', capeRim: '#FFD24C', clothing: 'clothing-hero',      backpack: 'cs-hero-cape',        shoes: 'av-shoes-red' },
    blue:   { tee: '#4f9dff', cape: '#3B8CFF', capeRim: '#7CE8FF', clothing: 'cs-my-lantern-robe', backpack: 'cs-my-firefly-wings', shoes: 'av-shoes-starlight' },
    yellow: { tee: '#ffb320', cape: '#FFB320', capeRim: '#FFF3B0', clothing: 'cs-space-suit',      backpack: 'cs-jetpack',          shoes: 'av-shoes-gold' },
    green:  { tee: '#2fc58a', cape: '#27B87E', capeRim: '#B9FBC0', clothing: 'cs-knight-armor',    backpack: 'cs-leaf-cape',        shoes: 'av-shoes-royal' }
  };

  var GEAR_WEAR_OVERRIDES = {
    wings: { backpack: 'cs-my-phoenix-wings', hasWings: true },
    crown: { hat: 'hat-crown' },
    aura:  { aura: 'cs-my-lantern-aura' },
    helm:  { hat: 'cs-knight-helm' }
  };

  var imgCache = {};
  function getImg(src) {
    if (!src) return null;
    if (!imgCache[src]) {
      var im = new Image();
      im.src = src;
      imgCache[src] = im;
    }
    return imgCache[src];
  }
  function ready(im) {
    return !!(im && (im instanceof HTMLCanvasElement ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0)));
  }
  function loadImgPromise(src) {
    return new Promise(function (resolve) {
      var im = getImg(src);
      if (!im) { resolve(null); return; }
      if (im.complete) { resolve(im.naturalWidth > 0 ? im : null); return; }
      im.addEventListener('load', function () { resolve(im); }, { once: true });
      im.addEventListener('error', function () { resolve(null); }, { once: true });
    });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function mkCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  var rawSlingshot = getImg('art/prop_slingshot.webp');
  var props = {
    slingshot: rawSlingshot,
    slingshotClean: null,
    mushroom:  getImg('art/prop_mushroom.webp'),
    wreckball: getImg('art/prop_wreckball.webp'),
    boulder:   getImg('art/prop_boulder.webp'),
    impIdle:   getImg('art/imp_idle.webp'),
    impPanic:  getImg('art/imp_panic.webp'),
    impHurt:   getImg('art/imp_hurt.webp'),
    impSheet:  getImg('art/imp_sheet_4x2.webp'),
    expSheet:  getImg('art/vfx_explosion_4x2.webp'),
    crown:     getImg(WEAR_BASE + 'hat-crown.webp'),
    helm:      getImg(WEAR_BASE + 'cs-knight-helm.webp'),
    wings:     getImg(WEAR_BASE + 'cs-my-phoenix-wings.webp'),
    bodyLight: getImg(AV_BASE + 'body_light.webp'),
    skinMask:  getImg(AV_BASE + 'skin_mask.webp')
  };

  /* Clean static left-side hanging strap & white inner negative space off prop_slingshot.webp
     while preserving 100% of the chunky left wooden fork horn! */
  function getCleanSlingshot() {
    if (props.slingshotClean) return props.slingshotClean;
    if (!ready(rawSlingshot)) return rawSlingshot;
    var w = rawSlingshot.naturalWidth, h = rawSlingshot.naturalHeight;
    var c = mkCanvas(w, h);
    var g = c.getContext('2d');
    g.drawImage(rawSlingshot, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.moveTo(0, h * 0.25);
    g.lineTo(w * 0.17, h * 0.27);
    g.quadraticCurveTo(w * 0.28, h * 0.44, w * 0.35, h * 0.56);
    g.lineTo(w * 0.31, h * 0.68);
    g.lineTo(0, h * 0.68);
    g.closePath();
    g.fill();
    props.slingshotClean = c;
    props.slingshot = c;
    return c;
  }

  var wingPairCache = {};
  function getWingPair(src) {
    if (wingPairCache[src]) return wingPairCache[src];
    var im = getImg(src);
    if (!ready(im)) return null;
    var w = im.naturalWidth, h = im.naturalHeight;
    var half = Math.ceil(w * 0.52);
    var leftC = mkCanvas(half, h);
    leftC.getContext('2d').drawImage(im, 0, 0, half, h, 0, 0, half, h);
    var rightC = mkCanvas(half, h);
    rightC.getContext('2d').drawImage(im, w - half, 0, half, h, 0, 0, half, h);
    var pair = { left: leftC, right: rightC, w: half, h: h };
    wingPairCache[src] = pair;
    return pair;
  }

  function sliceBodyPart(srcCanvas, x0, y0, w, h, clipFn) {
    var c = mkCanvas(w, h);
    var g = c.getContext('2d');
    g.save();
    if (clipFn) {
      g.beginPath();
      clipFn(g, w, h);
      g.closePath();
      g.clip();
    }
    g.drawImage(srcCanvas, x0, y0, w, h, 0, 0, w, h);
    g.restore();
    return c;
  }

  function sampleSkinRgbFromHead(headImg) {
    try {
      var c = mkCanvas(64, 64);
      var g = c.getContext('2d');
      g.drawImage(headImg, 0, 0, 64, 64);
      var d = g.getImageData(20, 32, 24, 18).data;
      var r = 0, gr = 0, b = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 200 && d[i] > 95 && d[i] > d[i + 2] + 8) {
          r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++;
        }
      }
      if (n > 20) return [Math.round(r / n), Math.round(gr / n), Math.round(b / n)];
    } catch (e) {}
    return [222, 166, 128];
  }

  function tintBodySkin(bodyImg, maskImg, targetRgb) {
    var W = 512, H = 768;
    var c = mkCanvas(W, H);
    var g = c.getContext('2d');
    g.drawImage(bodyImg, 0, 0, W, H);
    if (!ready(maskImg)) return c;
    try {
      var bd = g.getImageData(0, 0, W, H), bp = bd.data;
      var mc = mkCanvas(W, H), mg = mc.getContext('2d');
      mg.drawImage(maskImg, 0, 0, W, H);
      var mp = mg.getImageData(0, 0, W, H).data;
      var sr = targetRgb[0] / 236, sg = targetRgb[1] / 190, sb = targetRgb[2] / 160;
      for (var i = 0, n = W * H * 4; i < n; i += 4) {
        var m = mp[i];
        if (m > 40 && bp[i + 3] > 10) {
          var k = clamp((m - 40) / 180, 0, 1);
          bp[i]     = clamp(Math.round(bp[i]     * (1 - k + k * sr)), 0, 255);
          bp[i + 1] = clamp(Math.round(bp[i + 1] * (1 - k + k * sg)), 0, 255);
          bp[i + 2] = clamp(Math.round(bp[i + 2] * (1 - k + k * sb)), 0, 255);
        }
      }
      g.putImageData(bd, 0, 0);
    } catch (e) {}
    return c;
  }

  /* ============================================================================
     1. TRUE 11-PART 2-BONE PIXAR CLASS KID SKELETAL RIG BUILDER
     Splits dressed 512x768 Pixar body into:
       - Torso (pelvis/spine/neck)
       - Upper Arm L + Forearm/Hand L (Shoulder + Elbow joint caps!)
       - Upper Arm R + Forearm/Hand R (Shoulder + Elbow joint caps!)
       - Thigh L + Shin/Sneaker L     (Hip + Knee joint caps!)
       - Thigh R + Shin/Sneaker R     (Hip + Knee joint caps!)
       - Expressive Head (smile/wink/laugh) + Hat/Crown + Flapping Wings/Cape
     ============================================================================ */
  var kidRigCache = {};
  var kidRigPending = {};

  function buildArticulatedKidRig(studentId, heroId, gearId) {
    var gKey = gearId || 'none';
    var key = studentId + '|' + heroId + '|' + gKey;
    if (kidRigCache[key]) return kidRigCache[key];
    if (kidRigPending[key]) return null;
    kidRigPending[key] = true;

    var baseOut = TEAM_BASE_OUTFITS[heroId] || TEAM_BASE_OUTFITS.pink;
    var gOv = GEAR_WEAR_OVERRIDES[gKey] || {};
    var clothId = baseOut.clothing;
    var shoesId = baseOut.shoes;
    var hatId   = gOv.hat || null;
    var bpId    = gOv.backpack || baseOut.backpack;

    Promise.all([
      loadImgPromise(HEAD_BASE + studentId + '.webp'),
      loadImgPromise(HEAD_BASE + studentId + '-laugh.webp'),
      loadImgPromise(HEAD_BASE + studentId + '-wink.webp'),
      loadImgPromise(AV_BASE + 'body_light.webp'),
      loadImgPromise(AV_BASE + 'skin_mask.webp'),
      clothId ? loadImgPromise(WEAR_BASE + clothId + '.webp') : Promise.resolve(null),
      shoesId ? loadImgPromise(WEAR_BASE + shoesId + '.webp') : Promise.resolve(null),
      hatId   ? loadImgPromise(WEAR_BASE + hatId + '.webp')   : Promise.resolve(null),
      bpId    ? loadImgPromise(WEAR_BASE + bpId + '.webp')    : Promise.resolve(null)
    ]).then(function (res) {
      var headSmile = res[0];
      if (!headSmile) { delete kidRigPending[key]; return; }
      var headLaugh = res[1] || headSmile;
      var headWink  = res[2] || headSmile;
      var bodyLight = res[3];
      var skinMask  = res[4];
      var clothImg  = res[5];
      var shoesImg  = res[6];
      var hatImg    = res[7];
      var bpImg     = res[8];
      if (!bodyLight) { delete kidRigPending[key]; return; }

      var skinRgb = sampleSkinRgbFromHead(headSmile);
      var gradedBody = tintBodySkin(bodyLight, skinMask, skinRgb);

      var comp = mkCanvas(512, 768);
      var cg = comp.getContext('2d');
      cg.drawImage(gradedBody, 0, 0, 512, 768);
      if (clothImg) cg.drawImage(clothImg, 0, 0, 512, 768);
      if (shoesImg) cg.drawImage(shoesImg, 0, 0, 512, 768);

      // First extract full clean Left & Right arms (no torso bleed)
      var fullArmL = sliceBodyPart(comp, 36, 112, 168, 356, function (g) {
        g.moveTo(0, 0); g.lineTo(132, 0);
        g.arc(124, 56, 36, -Math.PI * 0.5, Math.PI * 0.25, false);
        g.lineTo(138, 128); g.lineTo(116, 166); g.lineTo(94, 356); g.lineTo(0, 356);
      });
      var fullArmR = sliceBodyPart(comp, 308, 112, 168, 356, function (g) {
        g.moveTo(168, 0); g.lineTo(36, 0);
        g.arc(44, 56, 36, -Math.PI * 0.5, Math.PI * 0.75, true);
        g.lineTo(30, 128); g.lineTo(52, 166); g.lineTo(74, 356); g.lineTo(168, 356);
      });

      // Split Left Arm into UPPER ARM (shoulder 124,54 -> elbow 78,158) + FOREARM/HAND (elbow 78,158 -> hand)
      var upperArmL = sliceBodyPart(fullArmL, 0, 0, 168, 200, function (g) {
        g.rect(0, 0, 168, 158);
        g.arc(78, 158, 30, 0, Math.PI, false);
      });
      var foreArmL = sliceBodyPart(fullArmL, 0, 124, 140, 232, function (g) {
        // Elbow inside foreArmL is at (78, 34)
        g.arc(78, 34, 30, Math.PI, 0, false);
        g.lineTo(140, 34); g.lineTo(140, 232); g.lineTo(0, 232); g.lineTo(0, 34);
      });

      // Split Right Arm into UPPER ARM (shoulder 44,54 -> elbow 90,158) + FOREARM/HAND (elbow 90,158 -> hand)
      var upperArmR = sliceBodyPart(fullArmR, 0, 0, 168, 200, function (g) {
        g.rect(0, 0, 168, 158);
        g.arc(90, 158, 30, 0, Math.PI, false);
      });
      var foreArmR = sliceBodyPart(fullArmR, 28, 124, 140, 232, function (g) {
        // Elbow inside foreArmR is at (62, 34)
        g.arc(62, 34, 30, Math.PI, 0, false);
        g.lineTo(140, 34); g.lineTo(140, 232); g.lineTo(0, 232); g.lineTo(0, 34);
      });

      // TORSO + NECK + PELVIS CAP
      var torso = sliceBodyPart(comp, 152, 34, 208, 404, function (g) {
        g.moveTo(58, 0); g.lineTo(150, 0);
        g.quadraticCurveTo(186, 62, 184, 146);
        g.lineTo(176, 358);
        g.quadraticCurveTo(104, 404, 32, 358);
        g.lineTo(24, 146);
        g.quadraticCurveTo(22, 62, 58, 0);
      });

      // Extract full clean Left & Right Legs first
      var fullLegL = sliceBodyPart(comp, 146, 376, 114, 382, function (g) {
        g.arc(64, 42, 46, Math.PI, 0, false);
        g.lineTo(110, 42); g.lineTo(110, 382); g.lineTo(0, 382); g.lineTo(0, 42);
      });
      var fullLegR = sliceBodyPart(comp, 252, 376, 114, 382, function (g) {
        g.arc(50, 42, 46, Math.PI, 0, false);
        g.lineTo(114, 42); g.lineTo(114, 382); g.lineTo(4, 382); g.lineTo(4, 42);
      });

      // Split Left Leg into THIGH L (hip 64,42 -> knee 58,198) + SHIN/SHOE L (knee 58,198 -> sole)
      var thighL = sliceBodyPart(fullLegL, 0, 0, 114, 240, function (g) {
        g.rect(0, 0, 114, 198);
        g.arc(58, 198, 36, 0, Math.PI, false);
      });
      var shinL = sliceBodyPart(fullLegL, 0, 160, 114, 222, function (g) {
        // Knee inside shinL is at (58, 38)
        g.arc(58, 38, 36, Math.PI, 0, false);
        g.lineTo(114, 38); g.lineTo(114, 222); g.lineTo(0, 222); g.lineTo(0, 38);
      });

      // Split Right Leg into THIGH R (hip 50,42 -> knee 56,198) + SHIN/SHOE R (knee 56,198 -> sole)
      var thighR = sliceBodyPart(fullLegR, 0, 0, 114, 240, function (g) {
        g.rect(0, 0, 114, 198);
        g.arc(56, 198, 36, 0, Math.PI, false);
      });
      var shinR = sliceBodyPart(fullLegR, 0, 160, 114, 222, function (g) {
        // Knee inside shinR is at (56, 38)
        g.arc(56, 38, 36, Math.PI, 0, false);
        g.lineTo(114, 38); g.lineTo(114, 222); g.lineTo(0, 222); g.lineTo(0, 38);
      });

      var isWingPack = !!(bpId && bpId.indexOf('wing') >= 0);
      var wingPair = (isWingPack && bpId) ? getWingPair(WEAR_BASE + bpId + '.webp') : null;

      kidRigCache[key] = {
        headSmile: headSmile, headLaugh: headLaugh, headWink: headWink,
        torso: torso,
        upperArmL: upperArmL, foreArmL: foreArmL,
        upperArmR: upperArmR, foreArmR: foreArmR,
        thighL: thighL, shinL: shinL,
        thighR: thighR, shinR: shinR,
        hatImg: hatImg, bpImg: bpImg, bpId: bpId,
        isWingPack: isWingPack, wingPair: wingPair,
        capeCol: baseOut.cape, capeRim: baseOut.capeRim
      };
    }).catch(function () {
      delete kidRigPending[key];
    });

    return null;
  }

  function preloadKid(studentId, heroId, gearId) {
    getImg(HEAD_BASE + studentId + '.webp');
    getImg(HEAD_BASE + studentId + '-laugh.webp');
    getImg(HEAD_BASE + studentId + '-wink.webp');
    if (heroId) buildArticulatedKidRig(studentId, heroId, gearId || 'none');
  }

  if (!root.THREE) setTimeout(function () { // flat drawings are only needed when 3D is not available
    [
      ['student-3a-206', 'pink', 'wings'],
      ['student-3b-220', 'blue', 'crown'],
      ['student-3a-224', 'yellow', 'aura'],
      ['student-4b-208', 'green', 'helm']
    ].forEach(function (d) { preloadKid(d[0], d[1], d[2]); });
  }, 80);

  /* ============================================================================
     2. TRUE ARTICULATED MULTI-PART PIXAR MONSTER & ANIMAL RIG SLICER
     ============================================================================ */
  var monsterRigCache = {};
  var MONSTER_MAPS = {
    pink: {
      core:  [0.21, 0.25, 0.58, 0.62],
      wingL: { box: [0.00, 0.30, 0.25, 0.34], piv: [0.22, 0.45] },
      wingR: { box: [0.75, 0.30, 0.25, 0.34], piv: [0.78, 0.45] },
      crest: { box: [0.34, 0.00, 0.32, 0.31], piv: [0.50, 0.26] },
      armL:  { box: [0.09, 0.56, 0.16, 0.28], piv: [0.22, 0.64] },
      armR:  { box: [0.75, 0.56, 0.16, 0.28], piv: [0.78, 0.64] },
      footL: { box: [0.26, 0.82, 0.23, 0.18], piv: [0.38, 0.84] },
      footR: { box: [0.51, 0.82, 0.23, 0.18], piv: [0.62, 0.84] }
    },
    blue: {
      core:  [0.16, 0.22, 0.68, 0.72],
      wingL: { box: [0.00, 0.32, 0.20, 0.36], piv: [0.18, 0.50] },
      wingR: { box: [0.80, 0.32, 0.20, 0.36], piv: [0.82, 0.50] },
      crest: { box: [0.26, 0.00, 0.48, 0.28], piv: [0.50, 0.24] },
      footL: { box: [0.03, 0.70, 0.24, 0.30], piv: [0.22, 0.75] },
      footR: { box: [0.73, 0.70, 0.24, 0.30], piv: [0.78, 0.75] }
    },
    yellow: {
      core:  [0.13, 0.21, 0.74, 0.67],
      wingL: { box: [0.04, 0.00, 0.34, 0.35], piv: [0.28, 0.28] },
      wingR: { box: [0.62, 0.00, 0.34, 0.35], piv: [0.72, 0.28] },
      armL:  { box: [0.00, 0.52, 0.17, 0.28], piv: [0.15, 0.61] },
      armR:  { box: [0.83, 0.52, 0.17, 0.28], piv: [0.85, 0.61] },
      footL: { box: [0.21, 0.83, 0.26, 0.17], piv: [0.34, 0.85] },
      footR: { box: [0.53, 0.83, 0.26, 0.17], piv: [0.66, 0.85] }
    },
    green: {
      core:  [0.12, 0.23, 0.76, 0.65],
      crest: { box: [0.22, 0.00, 0.58, 0.29], piv: [0.50, 0.25] },
      armL:  { box: [0.00, 0.55, 0.16, 0.27], piv: [0.14, 0.63] },
      armR:  { box: [0.84, 0.55, 0.16, 0.27], piv: [0.86, 0.63] },
      footL: { box: [0.20, 0.83, 0.27, 0.17], piv: [0.34, 0.85] },
      footR: { box: [0.53, 0.83, 0.27, 0.17], piv: [0.66, 0.85] }
    }
  };

  // Universal articulated rig map for the Animals squad (Fen Fox, Pip Penguin, Hoot Owl, Gull Buddy)
  var ANIMAL_FALLBACK_MAP = {
    core:  [0.18, 0.44, 0.64, 0.44],
    crest: { box: [0.12, 0.00, 0.76, 0.48], piv: [0.50, 0.45] }, // Expressive articulated head & ears!
    armL:  { box: [0.00, 0.44, 0.24, 0.36], piv: [0.22, 0.54] }, // Left wing / paw
    armR:  { box: [0.76, 0.44, 0.24, 0.36], piv: [0.78, 0.54] }, // Right wing / paw
    footL: { box: [0.20, 0.82, 0.30, 0.18], piv: [0.36, 0.84] },
    footR: { box: [0.50, 0.82, 0.30, 0.18], piv: [0.64, 0.84] }
  };

  function getMonsterRig(heroId, srcImg, isAnimal) {
    if (!ready(srcImg)) return null;
    var map = isAnimal ? ANIMAL_FALLBACK_MAP : MONSTER_MAPS[heroId];
    if (!map) return null;
    var k = (isAnimal ? 'ani_' : 'mon_') + heroId + '_' + srcImg.src;
    if (monsterRigCache[k]) return monsterRigCache[k];

    var W = srcImg.naturalWidth, H = srcImg.naturalHeight;
    function cropRect(box) {
      var sx = Math.round(box[0] * W), sy = Math.round(box[1] * H);
      var sw = Math.max(2, Math.round(box[2] * W)), sh = Math.max(2, Math.round(box[3] * H));
      var c = mkCanvas(sw, sh);
      c.getContext('2d').drawImage(srcImg, sx, sy, sw, sh, 0, 0, sw, sh);
      return { cv: c, sx: sx, sy: sy, sw: sw, sh: sh };
    }

    var coreC = mkCanvas(W, H);
    var cg = coreC.getContext('2d');
    var cb = map.core;
    cg.save();
    cg.beginPath();
    cg.ellipse(
      (cb[0] + cb[2] * 0.5) * W,
      (cb[1] + cb[3] * 0.5) * H,
      cb[2] * 0.53 * W,
      cb[3] * 0.54 * H,
      0, 0, Math.PI * 2
    );
    cg.clip();
    cg.drawImage(srcImg, 0, 0, W, H);
    cg.restore();

    var rig = { W: W, H: H, core: coreC, parts: {}, isAnimal: !!isAnimal };
    ['wingL', 'wingR', 'crest', 'armL', 'armR', 'footL', 'footR'].forEach(function (pk) {
      if (!map[pk]) return;
      var cr = cropRect(map[pk].box);
      rig.parts[pk] = {
        cv: cr.cv,
        sx: cr.sx, sy: cr.sy, sw: cr.sw, sh: cr.sh,
        pivX: map[pk].piv[0] * W,
        pivY: map[pk].piv[1] * H
      };
    });
    monsterRigCache[k] = rig;
    return rig;
  }

  /* ============================================================================
     3. TRUE ARTICULATED LANTERN IMP RIG SLICER (Idle / Panic / Hurt)
     ============================================================================ */
  var impRigCache = {};
  function getImpRig(kind) {
    if (impRigCache[kind]) return impRigCache[kind];
    var src = kind === 'panic' ? props.impPanic : (kind === 'hurt' ? props.impHurt : props.impIdle);
    if (!ready(src)) return null;
    var W = src.naturalWidth, H = src.naturalHeight;

    var isPanic = (kind === 'panic');
    var head = sliceBodyPart(src, W * 0.16, 0, W * 0.68, H * 0.56, function (g, w, h) {
      g.ellipse(w * 0.50, h * 0.56, w * 0.44, h * 0.46, 0, 0, Math.PI * 2);
      g.rect(w * 0.16, 0, w * 0.68, h * 0.45);
    });
    var earL = sliceBodyPart(src, 0, H * 0.10, W * 0.28, H * 0.28, null);
    var earR = sliceBodyPart(src, W * 0.72, H * 0.10, W * 0.28, H * 0.28, null);
    var torso = sliceBodyPart(src, W * 0.24, H * 0.48, W * 0.52, H * 0.44, function (g, w, h) {
      g.ellipse(w * 0.50, h * 0.50, w * 0.48, h * 0.48, 0, 0, Math.PI * 2);
    });
    var armL = isPanic
      ? sliceBodyPart(src, 0, H * 0.28, W * 0.30, H * 0.34, null)
      : sliceBodyPart(src, W * 0.12, H * 0.54, W * 0.22, H * 0.28, null);
    var armR = isPanic
      ? sliceBodyPart(src, W * 0.70, H * 0.28, W * 0.30, H * 0.26, null)
      : sliceBodyPart(src, W * 0.68, H * 0.46, W * 0.32, H * 0.14, null);
    var lantern = isPanic
      ? sliceBodyPart(src, W * 0.76, H * 0.52, W * 0.22, H * 0.26, null)
      : sliceBodyPart(src, W * 0.84, H * 0.58, W * 0.16, H * 0.22, null);
    var tail  = sliceBodyPart(src, W * 0.06, H * 0.72, W * 0.22, H * 0.18, null);
    var footL = sliceBodyPart(src, W * 0.22, H * 0.85, W * 0.28, H * 0.15, null);
    var footR = sliceBodyPart(src, W * 0.50, H * 0.85, W * 0.28, H * 0.15, null);

    var rig = {
      W: W, H: H, isPanic: isPanic,
      head: head, earL: earL, earR: earR, torso: torso,
      armL: armL, armR: armR, lantern: lantern, tail: tail,
      footL: footL, footR: footR
    };
    impRigCache[kind] = rig;
    return rig;
  }

  /* ============================================================================
     4. LIVE 2-BONE SPRING-DAMPED RAGDOLL PHYSICS (SHOULDER+ELBOW, HIP+KNEE!)
     ============================================================================ */
  function createRagdoll() {
    return {
      armL: 0, vArmL: 0, elbowL: 0, vElbowL: 0,
      armR: 0, vArmR: 0, elbowR: 0, vElbowR: 0,
      legL: 0, vLegL: 0, kneeL: 0,  vKneeL: 0,
      legR: 0, vLegR: 0, kneeR: 0,  vKneeR: 0,
      head: 0, vHead: 0,
      wing: 0, vWing: 0,
      impactTimer: 0
    };
  }

  function kickRagdoll(rg, impX, impY, spin) {
    if (!rg) return;
    var mag = clamp(Math.hypot(impX || 0, impY || 0), 0.6, 18);
    var dir = (impX || 0) >= 0 ? 1 : -1;
    rg.vArmL   += (-dir * mag * 2.1 + (Math.random() - 0.5) * 10);
    rg.vElbowL += ( dir * mag * 2.8 + (Math.random() - 0.5) * 12);
    rg.vArmR   += ( dir * mag * 2.2 + (Math.random() - 0.5) * 10);
    rg.vElbowR += (-dir * mag * 2.8 + (Math.random() - 0.5) * 12);
    rg.vLegL   += ( dir * mag * 1.6 + (Math.random() - 0.5) * 8);
    rg.vKneeL  += (-dir * mag * 2.2 + (Math.random() - 0.5) * 10);
    rg.vLegR   += (-dir * mag * 1.6 + (Math.random() - 0.5) * 8);
    rg.vKneeR  += ( dir * mag * 2.2 + (Math.random() - 0.5) * 10);
    rg.vHead   += (-dir * mag * 1.2 + (spin || 0) * 6);
    rg.vWing   += (mag * 2.5);
    rg.impactTimer = Math.min(2.6, Math.max(rg.impactTimer, 0.85 + mag * 0.09));
  }

  function stepRagdoll(rg, dt, angVel) {
    if (!rg) return;
    var spinKick = clamp((angVel || 0) * 20, -16, 16);
    function upd(pk, vk, k, damp, lim, kick) {
      var a = -k * rg[pk] - damp * rg[vk] + (kick || 0);
      rg[vk] += a * dt;
      rg[pk] = clamp(rg[pk] + rg[vk] * dt, -lim, lim);
    }
    upd('armL',   'vArmL',   40, 5.0, 2.3,  spinKick * 0.85);
    upd('elbowL', 'vElbowL', 34, 4.4, 1.8, -spinKick * 1.15);
    upd('armR',   'vArmR',   40, 5.0, 2.3, -spinKick * 0.85);
    upd('elbowR', 'vElbowR', 34, 4.4, 1.8,  spinKick * 1.15);
    upd('legL',   'vLegL',   44, 5.4, 1.6, -spinKick * 0.55);
    upd('kneeL',  'vKneeL',  36, 4.6, 1.5,  spinKick * 0.90);
    upd('legR',   'vLegR',   44, 5.4, 1.6,  spinKick * 0.55);
    upd('kneeR',  'vKneeR',  36, 4.6, 1.5, -spinKick * 0.90);
    upd('head',   'vHead',   52, 6.2, 0.75, -spinKick * 0.35);
    upd('wing',   'vWing',   32, 4.2, 1.6,  Math.abs(spinKick) * 0.75);
    if (rg.impactTimer > 0) rg.impactTimer = Math.max(0, rg.impactTimer - dt);
  }

  /* 5-Segment Wave Hero Cape with rich gradient fold shading! */
  function drawFlowingCape(ctx, s, col, rimCol, t, wind, velX, velY, st, pull) {
    var spd = Math.hypot(velX || 0, velY || 0);
    var sweep = st === 'fly' ? clamp(spd * 0.095, 0.55, 1.55) : (st === 'aim' ? 0.38 + pull * 0.72 : (st === 'walk' || st === 'leap' ? 0.62 : 0.20 + Math.abs(wind || 0) * 0.20));
    var freq = st === 'fly' ? 23 : (st === 'walk' ? 14 : 7.2);
    var w1 = Math.sin(t * freq) * (9 + sweep * 15) * s;
    var w2 = Math.cos(t * (freq * 0.88) + 1.2) * (12 + sweep * 19) * s;
    var backX = -(44 + sweep * 96) * s;
    var dropY = (st === 'fly' ? 135 : 215) * s;

    ctx.save();
    var grad = ctx.createLinearGradient(0, -110 * s, backX, dropY);
    grad.addColorStop(0, col);
    grad.addColorStop(1, '#1E1432');
    ctx.fillStyle = col;
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = Math.max(1.5, 4.2 * s);
    ctx.beginPath();
    ctx.moveTo(-44 * s, -112 * s);
    ctx.lineTo(44 * s, -112 * s);
    ctx.bezierCurveTo(
      (58 + backX * 0.35) * s, (-10 + w1) * s,
      (36 + backX * 0.75) * s, (dropY * 0.65 + w2) * s,
      (54 + backX) * s, (dropY + w1 * 0.75) * s
    );
    ctx.quadraticCurveTo(
      (backX * 0.86) * s, (dropY + 26 * s + w2 * 0.65),
      (-54 + backX) * s, (dropY - 6 * s - w1 * 0.65)
    );
    ctx.bezierCurveTo(
      (-48 + backX * 0.65) * s, (dropY * 0.55 - w2 * 0.5) * s,
      (-58 + backX * 0.25) * s, (10 - w1 * 0.5) * s,
      -44 * s, -112 * s
    );
    ctx.closePath();
    ctx.fill();
    // Subtle translucent fold highlight
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-18 * s, -108 * s);
    ctx.quadraticCurveTo(backX * 0.45, dropY * 0.4 + w1 * 0.5, backX * 0.75, dropY * 0.85 + w2 * 0.5);
    ctx.lineTo(backX * 0.55, dropY * 0.82 + w2 * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    ctx.restore();
  }

  /* Helper: Orbiting Golden Dizzy Stars above crashed/hurt characters */
  function drawDizzyStars(ctx, x, y, rad, t) {
    ctx.save();
    for (var i = 0; i < 3; i++) {
      var a = t * 6.5 + i * 2.094;
      var sx = x + Math.cos(a) * rad * 0.95;
      var sy = y + Math.sin(a) * rad * 0.26;
      var sz = (0.14 + 0.05 * Math.sin(a)) * rad;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 4 + i);
      ctx.fillStyle = '#FFE055';
      ctx.strokeStyle = '#9E6200';
      ctx.lineWidth = Math.max(1, rad * 0.04);
      ctx.beginPath();
      for (var k = 0; k < 10; k++) {
        var r2 = (k % 2 === 0) ? sz : sz * 0.45;
        var ang = k * Math.PI / 5;
        if (k === 0) ctx.moveTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
        else ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /* ============================================================================
     5. DRAW 2-BONE ARTICULATED CLASS KID RIG (ELBOWS + KNEES + VERLET CAPE!)
     ============================================================================ */
  function drawKidHeroRig(ctx, p) {
    var r = p.r;
    var t = p.time || 0;
    var st = p.state || 'idle';
    var ph = p.phase || 0;
    var pull = clamp(p.pullRatio || 0, 0, 1);
    var studentId = p.studentId || BUILTIN_KID_IDS[0];
    var heroId = p.heroId || 'pink';
    var gearId = p.shopGear || 'none';
    var rg = p.ragdoll || null;
    var roleKey = p.roleKey || heroId;
    var powerUsed = !!p.powerUsed;

    var rig = buildArticulatedKidRig(studentId, heroId, gearId);

    // 2-BONE JOINT ANGLES (Upper + Lower Limbs!)
    // Canvas +Y down:
    //   armL (left): +rot = UP/OUTWARD | elbowL: -rot = bends forearm inward/upward
    //   armR (right): -rot = UP/OUTWARD | elbowR: +rot = bends forearm inward/upward
    //   legL/R: +rot = swings leg back-left, -rot = swings leg forward-right
    //   kneeL/R: +rot = bends shin BACKWARD like a real running knee!
    var bodyRot = 0, bobY = 0, sx = 1, sy = 1;
    var torsoLean = 0, headRot = 0;
    var armLRot = 0, elbowLRot = 0;
    var armRRot = 0, elbowRRot = 0;
    var legLRot = 0, kneeLRot  = 0;
    var legRRot = 0, kneeRRot  = 0;
    var wingFlap = 0;
    var expr = 'smile';

    if (st === 'walk') {
      // REAL 2-BONE ATHLETIC RUNNING STRIDE WITH KNEE LIFT & PUMPING ELBOWS!
      var wc = t * 14.8 + ph;
      var sL = Math.sin(wc);
      var sR = -sL;
      legLRot  = sL * 0.68;
      kneeLRot = Math.max(0, Math.cos(wc)) * 0.92 + 0.12;
      legRRot  = sR * 0.68;
      kneeRRot = Math.max(0, -Math.cos(wc)) * 0.92 + 0.12;
      armLRot   =  sL * 0.62 + 0.16;
      elbowLRot = -0.58 - Math.max(0, -sL) * 0.35;
      armRRot   =  sL * 0.62 - 0.16;
      elbowRRot = -0.58 - Math.max(0,  sL) * 0.35;
      torsoLean = 0.20 + Math.abs(sL) * 0.05;
      headRot   = -0.10 + Math.sin(wc * 2) * 0.06;
      bobY      = -Math.abs(Math.cos(wc)) * r * 0.30;
      wingFlap  = Math.sin(wc * 2) * 0.30;
      expr = 'laugh';
    } else if (st === 'leap') {
      // ANTICIPATION CROUCH -> EXPLOSIVE TUCKED-KNEE LEAP -> LANDING ABSORB!
      var u = clamp(p.leapProgress || 0.5, 0, 1);
      var arch = Math.sin(u * Math.PI);
      if (u < 0.15) {
        // Quick crouch squat right before takeoff
        var sq = u / 0.15;
        bobY = sq * r * 0.24;
        legLRot = -0.45 * sq; kneeLRot = 0.95 * sq;
        legRRot = -0.35 * sq; kneeRRot = 0.95 * sq;
        armLRot =  0.45 * sq; elbowLRot = -0.5 * sq;
        armRRot =  0.45 * sq; elbowRRot = -0.5 * sq;
        torsoLean = 0.24 * sq;
      } else {
        // Mid-air athletic tuck leap!
        armLRot   =  2.15 * arch + 0.25;
        elbowLRot = -0.42 * arch;
        armRRot   = -2.15 * arch - 0.25;
        elbowRRot =  0.42 * arch;
        legLRot   = -0.68 * arch;
        kneeLRot  =  1.15 * arch;
        legRRot   =  0.42 * arch;
        kneeRRot  =  0.88 * arch;
        torsoLean = lerp(-0.15, 0.25, u);
        headRot   = -0.18 * arch;
        wingFlap  = Math.sin(t * 30) * 0.68;
        sx = 1 - arch * 0.10; sy = 1 + arch * 0.13;
      }
      expr = 'laugh';
    } else if (st === 'idle') {
      var br = Math.sin(t * 3.6 + ph);
      bobY = br * r * 0.04;
      sx = 1 + br * 0.025; sy = 1 - br * 0.025;
      armLRot   =  0.14 + Math.sin(t * 2.8 + ph) * 0.12;
      elbowLRot = -0.18 - Math.sin(t * 2.8 + ph) * 0.08;
      armRRot   = -0.14 - Math.sin(t * 2.8 + ph + 0.5) * 0.12;
      elbowRRot =  0.18 + Math.sin(t * 2.8 + ph + 0.5) * 0.08;
      legLRot   =  0.07; kneeLRot = 0.04;
      legRRot   = -0.07; kneeRRot = 0.04;
      headRot   = clamp((p.lookY || 0) * 0.22, -0.22, 0.22) + Math.sin(t * 2.1 + ph) * 0.05;
      wingFlap  = Math.sin(t * 4.5 + ph) * 0.18;
      expr = p.blink ? 'wink' : 'smile';
    } else if (st === 'aim') {
      // REAL 2-BONE GRAB & BRACE! Arms reach out AND elbows bend gripping the straps; front knee braces!
      var strain = pull > 0.70 ? Math.sin(t * 44) * 0.055 * pull : 0;
      torsoLean = -0.34 * pull + strain;
      armLRot   = -0.88 * pull - 0.25 + strain * 1.4;
      elbowLRot = -0.58 * pull;
      armRRot   = -0.78 * pull - 0.35 - strain * 1.4;
      elbowRRot = -0.45 * pull;
      // Front leg bends at knee bracing against the slingshot; back leg digs in!
      legRRot   = -0.68 * pull - 0.10;
      kneeRRot  =  0.76 * pull;
      legLRot   =  0.52 * pull + 0.12;
      kneeLRot  =  0.28 * pull;
      headRot   =  0.24 * pull + clamp((p.lookY || 0) * 0.18, -0.25, 0.25);
      wingFlap  = 0.28 + pull * 0.52 + Math.sin(t * (14 + pull * 18)) * (0.16 + pull * 0.26);
      sx = 1 + pull * 0.09; sy = 1 - pull * 0.07;
      expr = pull > 0.62 ? 'laugh' : 'wink';
    } else if (st === 'fly') {
      // DYNAMIC 2-BONE SUPERHERO FLIGHT & SIGNATURE POWER POSES!
      var flyAng = Math.atan2(p.velY || 0, Math.max(2, p.velX || 8));
      bodyRot = clamp(flyAng + 0.74, -0.45, 1.55);
      var fl = Math.sin(t * 24 + ph);
      if (powerUsed && roleKey === 'green') {
        // METEOR SLAM: tucked knees-to-chest cannonball stomp!
        armLRot = 1.65; elbowLRot = -1.25;
        armRRot = -1.65; elbowRRot = 1.25;
        legLRot = -0.95; kneeLRot = 1.45;
        legRRot = -0.75; kneeRRot = 1.40;
        bodyRot = clamp(flyAng + 0.18, -0.45, 0.75);
      } else if (powerUsed && roleKey === 'yellow') {
        // SPARK BOMB: acrobatic high-spread pose!
        armLRot =  2.15 + fl * 0.25; elbowLRot = -0.35;
        armRRot = -2.15 - fl * 0.25; elbowRRot =  0.35;
        legLRot = -0.55; kneeLRot = 1.10;
        legRRot =  0.35; kneeRRot = 0.85;
      } else {
        // SUPERMAN DIVE: front arm punches straight forward, back elbow tucks, trailing knees flex!
        armRRot   = -2.35 + fl * 0.14; elbowRRot = 0.12;
        armLRot   =  0.48 - fl * 0.18; elbowLRot = -0.62 - fl * 0.15;
        legLRot   =  0.26 + fl * 0.24; kneeLRot  = 0.34 + Math.max(0, fl) * 0.38;
        legRRot   = -0.18 - fl * 0.24; kneeRRot  = 0.42 + Math.max(0, -fl) * 0.38;
      }
      headRot  = -0.35;
      wingFlap = Math.sin(t * 28 + ph) * 0.76;
      var spd = Math.hypot(p.velX || 0, p.velY || 0);
      var str = clamp(spd * 0.010, 0, 0.14);
      sx = 1 - str * 0.35; sy = 1 + str;
      expr = 'laugh';
    } else if (st === 'dizzy' || st === 'tumble') {
      // REAL 2-BONE SPRING-DAMPED RAGDOLL LIMB FLAILING ON CRASH!
      bodyRot = p.angle || 0;
      var flail = Math.sin(t * 22 + ph) * (rg ? clamp(rg.impactTimer, 0, 1) : 0.5);
      armLRot   = (rg ? rg.armL   : 0) + 1.42 + flail * 0.65;
      elbowLRot = (rg ? rg.elbowL : 0) - 0.55 - flail * 0.55;
      armRRot   = (rg ? rg.armR   : 0) - 1.42 - flail * 0.65;
      elbowRRot = (rg ? rg.elbowR : 0) + 0.55 + flail * 0.55;
      legLRot   = (rg ? rg.legL   : 0) + 0.42 - flail * 0.45;
      kneeLRot  = (rg ? rg.kneeL  : 0) + 0.62 + Math.abs(flail) * 0.55;
      legRRot   = (rg ? rg.legR   : 0) - 0.42 + flail * 0.45;
      kneeRRot  = (rg ? rg.kneeR  : 0) + 0.48 + Math.abs(flail) * 0.55;
      headRot   = (rg ? rg.head   : 0) + Math.sin(t * 14) * 0.24;
      wingFlap  = (rg ? rg.wing   : 0) * 0.48;
      var sq = p.squash || 0;
      sx = 1 + sq * 0.22; sy = 1 - sq * 0.18;
      expr = 'wink';
    } else if (st === 'queue') {
      // Alive cheering teammates waving with bent elbows, bouncing knees & tracking the flying hero!
      var qWave = (t * 1.15 + ph) % 4.4;
      var isWaving = qWave > 2.2 && qWave < 3.6;
      var isHopping = qWave >= 3.6;
      var step = Math.sin(t * 4.2 + ph);
      var hopCurve = Math.abs(Math.sin(t * 9.5 + ph));
      bobY = isHopping ? -hopCurve * r * 0.48 : -Math.abs(step) * r * 0.08;
      torsoLean = step * 0.06;
      legLRot   = isHopping ?  0.34 * hopCurve :  step * 0.18;
      kneeLRot  = isHopping ?  0.55 * hopCurve : Math.max(0, -step) * 0.22;
      legRRot   = isHopping ? -0.34 * hopCurve : -step * 0.18;
      kneeRRot  = isHopping ?  0.55 * hopCurve : Math.max(0,  step) * 0.22;
      armLRot   = isHopping ? (2.15 + Math.sin(t * 16 + ph) * 0.35) : (0.18 + step * 0.15);
      elbowLRot = isHopping ? (-0.38 - Math.sin(t * 16 + ph) * 0.22) : -0.18;
      armRRot   = (isWaving || isHopping) ? (-2.15 - Math.sin(t * 15 + ph) * 0.40) : (-0.18 - step * 0.15);
      elbowRRot = (isWaving || isHopping) ? (0.42 + Math.sin(t * 15 + ph) * 0.32) : 0.18;
      headRot   = clamp((p.lookY || 0) * 0.28, -0.30, 0.25) + Math.sin(t * 3.5 + ph) * 0.07;
      wingFlap  = Math.sin(t * (isHopping ? 18 : 6) + ph) * (isHopping ? 0.50 : 0.20);
      expr = isHopping ? 'laugh' : (isWaving ? 'wink' : 'smile');
    } else if (st === 'cheer') {
      // VICTORY DANCE! High star-jumps, rhythmic fist-pumping elbows, scissor knees!
      var beat = Math.sin(t * 10.5 + ph);
      var jump = Math.abs(beat);
      bobY = -jump * r * 0.68;
      torsoLean = Math.sin(t * 5.25 + ph) * 0.15;
      armLRot   =  2.22 + Math.sin(t * 21 + ph) * 0.38;
      elbowLRot = -0.42 - Math.abs(Math.sin(t * 21 + ph)) * 0.38;
      armRRot   = -2.22 - Math.sin(t * 21 + ph) * 0.38;
      elbowRRot =  0.42 + Math.abs(Math.sin(t * 21 + ph)) * 0.38;
      legLRot   =  0.50 * jump; kneeLRot = 0.65 * jump;
      legRRot   = -0.50 * jump; kneeRRot = 0.65 * jump;
      headRot   = Math.sin(t * 10.5 + ph) * 0.20;
      wingFlap  = Math.sin(t * 22 + ph) * 0.66;
      sx = 1 - jump * 0.08; sy = 1 + jump * 0.11;
      expr = 'laugh';
    }

    ctx.save();
    ctx.translate(p.x, p.y + bobY);

    if (st === 'queue' || st === 'cheer' || st === 'walk') {
      var shScale = clamp(1 + bobY / (r * 2.2), 0.50, 1.05);
      ctx.fillStyle = 'rgba(20, 38, 14, 0.30)';
      ctx.beginPath();
      ctx.ellipse(0, r * 1.24 - bobY, r * 0.88 * shScale, r * 0.20 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (p.glow || (st === 'aim' && pull > 0.40) || gearId === 'aura') {
      var gRad = r * (2.2 + Math.sin(t * 14) * 0.14);
      var ag = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, gRad);
      ag.addColorStop(0, p.glow || p.aura || '#FFD24C');
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = st === 'fly' ? 0.58 : 0.35;
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, 0, gRad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.rotate(bodyRot);
    ctx.scale(sx, sy);

    if (!rig) {
      var hFb = getImg(HEAD_BASE + studentId + '.webp');
      if (ready(hFb)) {
        var fSz = r * 2.2;
        ctx.drawImage(hFb, -fSz * 0.5, -fSz * 0.5, fSz, fSz);
      }
      ctx.restore();
      return;
    }

    var s = (r * 4.20) / 860;

    ctx.save();
    ctx.translate(0, 115 * s);
    ctx.rotate(torsoLean);

    // 1. BACK LAYER: Dual-Hinge Flapping Wings OR Flowing Wave Cape
    if (rig.isWingPack && rig.wingPair) {
      var wp = rig.wingPair;
      var wDrawH = 385 * s;
      var wDrawW = wDrawH * (wp.w / wp.h);
      ctx.save(); ctx.translate(-32 * s, -170 * s); ctx.rotate(-0.18 - wingFlap);
      ctx.drawImage(wp.left, -wDrawW * 0.88, -wDrawH * 0.45, wDrawW, wDrawH);
      ctx.restore();
      ctx.save(); ctx.translate(32 * s, -170 * s); ctx.rotate(0.18 + wingFlap);
      ctx.drawImage(wp.right, -wDrawW * 0.12, -wDrawH * 0.45, wDrawW, wDrawH);
      ctx.restore();
    } else {
      drawFlowingCape(ctx, s, rig.capeCol, rig.capeRim, t, p.wind, p.velX, p.velY, st, pull);
    }

    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 7; ctx.shadowOffsetY = 3;

    // 2. REAR ARM (2-BONE: Upper Arm L -> Elbow L -> Forearm/Hand L)
    ctx.save();
    ctx.translate(-74 * s, -206 * s);
    ctx.rotate(armLRot);
    ctx.drawImage(rig.upperArmL, -124 * s, -54 * s, 168 * s, 200 * s);
    // Elbow L at (-46, +104) relative to shoulder
    ctx.translate(-46 * s, 104 * s);
    ctx.rotate(elbowLRot);
    ctx.drawImage(rig.foreArmL, -78 * s, -34 * s, 140 * s, 232 * s);
    ctx.restore();

    // 3. LEFT LEG (2-BONE: Thigh L -> Knee L -> Shin/Sneaker L)
    ctx.save();
    ctx.translate(-42 * s, -8 * s);
    ctx.rotate(legLRot);
    ctx.drawImage(rig.thighL, -64 * s, -42 * s, 114 * s, 240 * s);
    // Knee L at (-6, +156) relative to hip
    ctx.translate(-6 * s, 156 * s);
    ctx.rotate(kneeLRot);
    ctx.drawImage(rig.shinL, -58 * s, -38 * s, 114 * s, 222 * s);
    ctx.restore();

    // 4. RIGHT LEG (2-BONE: Thigh R -> Knee R -> Shin/Sneaker R)
    ctx.save();
    ctx.translate(42 * s, -8 * s);
    ctx.rotate(legRRot);
    ctx.drawImage(rig.thighR, -50 * s, -42 * s, 114 * s, 240 * s);
    // Knee R at (+6, +156) relative to hip
    ctx.translate(6 * s, 156 * s);
    ctx.rotate(kneeRRot);
    ctx.drawImage(rig.shinR, -56 * s, -38 * s, 114 * s, 222 * s);
    ctx.restore();

    // 5. TORSO + SHOP OUTFIT
    ctx.drawImage(rig.torso, -104 * s, -366 * s, 208 * s, 404 * s);

    // 6. FRONT ARM (2-BONE: Upper Arm R -> Elbow R -> Forearm/Hand R)
    ctx.save();
    ctx.translate(74 * s, -206 * s);
    ctx.rotate(armRRot);
    ctx.drawImage(rig.upperArmR, -44 * s, -54 * s, 168 * s, 200 * s);
    // Elbow R at (+46, +104) relative to shoulder
    ctx.translate(46 * s, 104 * s);
    ctx.rotate(elbowRRot);
    ctx.drawImage(rig.foreArmR, -62 * s, -34 * s, 140 * s, 232 * s);
    ctx.restore();

    // 7. ARTICULATED PIXAR HEAD + SPRING-MOUNTED SHOP HAT/CROWN
    var headImg = expr === 'laugh' ? rig.headLaugh : (expr === 'wink' ? rig.headWink : rig.headSmile);
    var headSz = 332 * s;
    ctx.save();
    ctx.translate(0, -296 * s);
    ctx.rotate(headRot);
    ctx.drawImage(headImg, -headSz * 0.5, -headSz * 0.80, headSz, headSz);

    if (ready(rig.hatImg)) {
      var hLag = -headRot * 0.28 + Math.sin(t * 10 + ph) * 0.04;
      ctx.save();
      ctx.translate(0, -headSz * 0.62);
      ctx.rotate(hLag);
      var hSz = headSz * 0.96;
      ctx.drawImage(rig.hatImg, -hSz * 0.5, -hSz * 0.58, hSz, hSz);
      ctx.restore();
    }
    ctx.restore(); // end head

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.restore(); // end pelvis

    // Dizzy spinning stars right above head after crash!
    if ((st === 'tumble' || st === 'dizzy') && rg && rg.impactTimer > 0.15) {
      drawDizzyStars(ctx, 0, -r * 1.45, r * 0.95, t);
    }

    ctx.restore(); // end root
  }

  /* ============================================================================
     6. DRAW ARTICULATED PIXAR TEAM MONSTERS & ANIMALS (WITH LIVE ELEMENTAL VFX!)
     ============================================================================ */
  function drawSpriteHeroRig(ctx, p) {
    var r = p.r;
    var t = p.time || 0;
    var st = p.state || 'idle';
    var ph = p.phase || 0;
    var pull = clamp(p.pullRatio || 0, 0, 1);
    var rg = p.ragdoll || null;
    var heroId = p.heroId || 'pink';
    var isAnimal = (p.squadKey === 'animals');

    var rig = getMonsterRig(heroId, p.img, isAnimal);

    var sx = 1, sy = 1, bobY = 0, bodyRot = 0;
    var wingAng = 0, crestRot = 0, crestScaleY = 1;
    var armLRot = 0, armRRot = 0, footLRot = 0, footRRot = 0;

    if (st === 'walk') {
      var wc = t * 14.5 + ph;
      var stride = Math.sin(wc);
      footLRot =  stride * 0.66;
      footRRot = -stride * 0.66;
      armLRot  =  stride * 0.62;
      armRRot  =  stride * 0.62;
      wingAng  = Math.sin(wc * 2) * 0.42;
      crestRot = -stride * 0.18;
      bobY     = -Math.abs(Math.cos(wc)) * r * 0.28;
      bodyRot  = 0.14 + stride * 0.06;
    } else if (st === 'leap') {
      var u = clamp(p.leapProgress || 0.5, 0, 1);
      var arch = Math.sin(u * Math.PI);
      wingAng  = Math.sin(t * 28) * 0.78;
      armLRot  =  1.15 * arch;
      armRRot  = -1.15 * arch;
      footLRot =  0.58 * arch;
      footRRot = -0.48 * arch;
      crestScaleY = 1 + arch * 0.24;
      sx = 1 - arch * 0.12; sy = 1 + arch * 0.15;
    } else if (st === 'idle') {
      var br = Math.sin(t * 4.0 + ph);
      sx = 1 + br * 0.045; sy = 1 - br * 0.045;
      bobY = br * r * 0.05;
      wingAng = Math.sin(t * 7.5 + ph) * 0.28;
      crestRot = Math.sin(t * 5.2 + ph) * 0.12;
      crestScaleY = 1 + Math.sin(t * 11 + ph) * 0.09;
      armLRot =  Math.sin(t * 3.5 + ph) * 0.18;
      armRRot = -Math.sin(t * 3.5 + ph) * 0.18;
    } else if (st === 'aim') {
      var shakeA = pull > 0.7 ? Math.sin(t * 42) * 0.06 * pull : 0;
      sx = 1 + pull * 0.19; sy = 1 - pull * 0.14;
      bodyRot = -0.22 * pull + shakeA;
      wingAng = -0.35 * pull + Math.sin(t * (14 + pull * 18)) * (0.28 + pull * 0.28);
      armLRot = -0.95 * pull;
      armRRot = -0.75 * pull;
      footLRot =  0.62 * pull;
      footRRot = -0.52 * pull;
      crestRot = -0.34 * pull + shakeA * 2;
      crestScaleY = 1 + pull * 0.30;
    } else if (st === 'fly') {
      bodyRot = clamp(Math.atan2(p.velY || 0, Math.max(2, p.velX || 8)), -0.85, 0.85);
      var spd = Math.hypot(p.velX || 0, p.velY || 0);
      var str = clamp(spd * 0.015, 0, 0.20);
      sx = 1 + str; sy = 1 - str * 0.55;
      wingAng  = Math.sin(t * 28 + ph) * 0.86;
      armLRot  =  0.95 + Math.sin(t * 22) * 0.22;
      armRRot  = -0.95 - Math.sin(t * 22) * 0.22;
      footLRot =  0.46 + Math.sin(t * 24) * 0.28;
      footRRot = -0.36 - Math.sin(t * 24) * 0.28;
      crestRot = -0.45 + Math.sin(t * 26) * 0.18;
      crestScaleY = 1.24;
    } else if (st === 'dizzy' || st === 'tumble') {
      bodyRot = p.angle || 0;
      var fl = Math.sin(t * 22 + ph) * (rg ? clamp(rg.impactTimer, 0, 1) : 0.5);
      wingAng  = (rg ? rg.wing : 0) * 0.58 + fl * 0.58;
      armLRot  = (rg ? rg.armL : 0) + 0.85 + fl * 0.65;
      armRRot  = (rg ? rg.armR : 0) - 0.85 - fl * 0.65;
      footLRot = (rg ? rg.legL : 0) + fl * 0.55;
      footRRot = (rg ? rg.legR : 0) - fl * 0.55;
      crestRot = (rg ? rg.head : 0) * 0.65;
      var sq = p.squash || 0;
      sx = 1 + sq * 0.25; sy = 1 - sq * 0.2;
    } else if (st === 'queue') {
      var hop = Math.pow(Math.max(0, Math.sin(t * 4.5 + ph)), 2.2);
      bobY = -hop * r * 0.48;
      sx = 1 - hop * 0.08; sy = 1 + hop * 0.11;
      bodyRot = Math.sin(t * 2.8 + ph) * 0.09;
      wingAng = Math.sin(t * 10 + ph) * 0.48 + hop * 0.42;
      armLRot =  hop * 0.95 + Math.sin(t * 6 + ph) * 0.25;
      armRRot = -hop * 0.95 - Math.sin(t * 6 + ph) * 0.25;
      footLRot =  hop * 0.48;
      footRRot = -hop * 0.48;
      crestRot = Math.sin(t * 6 + ph) * 0.18;
    } else if (st === 'cheer') {
      var ch = Math.abs(Math.sin(t * 10 + ph));
      bobY = -ch * r * 0.62;
      bodyRot = Math.sin(t * 10 + ph) * 0.18;
      wingAng = Math.sin(t * 24 + ph) * 0.80;
      armLRot =  1.25 + Math.sin(t * 20 + ph) * 0.42;
      armRRot = -1.25 - Math.sin(t * 20 + ph) * 0.42;
      footLRot =  0.55 * ch;
      footRRot = -0.55 * ch;
      crestScaleY = 1 + ch * 0.28;
    }

    ctx.save();
    ctx.translate(p.x, p.y + bobY);

    if (st === 'queue' || st === 'cheer' || st === 'walk') {
      var shS = clamp(1 + bobY / (r * 2.2), 0.5, 1.05);
      ctx.fillStyle = 'rgba(22, 38, 14, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, r * 1.02 - bobY, r * 0.82 * shS, r * 0.18 * shS, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (p.glow || (st === 'aim' && pull > 0.45)) {
      var gR = r * (1.95 + Math.sin(t * 14) * 0.14);
      var ag = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, gR);
      ag.addColorStop(0, p.glow || p.aura || '#FFD24C');
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save(); ctx.globalAlpha = st === 'fly' ? 0.54 : 0.32;
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, 0, gR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.rotate(bodyRot);
    ctx.scale(sx, sy);

    if (rig) {
      var drawH = r * 3.18;
      var sc = drawH / rig.H;
      var ox = -rig.W * 0.5, oy = -rig.H * 0.5;

      function drawPart(pk, rot, scX, scY) {
        var pt = rig.parts[pk];
        if (!pt) return;
        ctx.save();
        ctx.translate((pt.pivX + ox) * sc, (pt.pivY + oy) * sc);
        ctx.rotate(rot);
        if (scX || scY) ctx.scale(scX || 1, scY || 1);
        ctx.drawImage(pt.cv, (pt.sx - pt.pivX) * sc, (pt.sy - pt.pivY) * sc, pt.sw * sc, pt.sh * sc);
        ctx.restore();
      }

      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 9; ctx.shadowOffsetY = 4;

      drawPart('wingL', -wingAng);
      drawPart('wingR',  wingAng);
      drawPart('footL',  footLRot);
      drawPart('footR',  footRRot);
      drawPart('crest',  crestRot, 1, crestScaleY);
      ctx.drawImage(rig.core, ox * sc, oy * sc, rig.W * sc, rig.H * sc);
      drawPart('armL',   armLRot);
      drawPart('armR',   armRRot);

      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      // Live elemental micro-VFX on the 4 Team Monsters!
      if (!isAnimal) {
        ctx.save();
        if (heroId === 'pink') {
          // Flickering flame embers dancing above Emberwing's crest
          var fAlpha = 0.55 + Math.sin(t * 22 + ph) * 0.35;
          ctx.fillStyle = 'rgba(255, 224, 96, ' + fAlpha + ')';
          ctx.beginPath();
          ctx.arc(Math.sin(t * 14 + ph) * r * 0.22, -r * 1.45 - Math.abs(Math.sin(t * 10)) * r * 0.25, r * 0.14, 0, Math.PI * 2);
          ctx.fill();
        } else if (heroId === 'yellow' && (st === 'aim' || st === 'fly' || Math.sin(t * 9 + ph) > 0.55)) {
          // Crackling golden lightning arc between Sparktail's horns!
          ctx.strokeStyle = '#FFF3A0'; ctx.lineWidth = Math.max(1.5, r * 0.08);
          ctx.beginPath();
          ctx.moveTo(-r * 0.55, -r * 1.15);
          ctx.lineTo(-r * 0.15, -r * 1.32 + Math.sin(t * 50) * r * 0.12);
          ctx.lineTo( r * 0.15, -r * 1.05 - Math.sin(t * 50) * r * 0.12);
          ctx.lineTo( r * 0.55, -r * 1.15);
          ctx.stroke();
        } else if (heroId === 'blue') {
          // Translucent sparkling aqua bubbles bobbing above Aquafind!
          ctx.strokeStyle = 'rgba(220, 250, 255, 0.85)'; ctx.lineWidth = 1.4;
          var by = -r * 1.35 - ((t * 18 + ph * 10) % 14) * (r * 0.03);
          ctx.beginPath(); ctx.arc(Math.sin(t * 6 + ph) * r * 0.35, by, r * 0.12, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
    }

    if ((st === 'tumble' || st === 'dizzy') && rg && rg.impactTimer > 0.15) {
      drawDizzyStars(ctx, 0, -r * 1.25, r * 0.85, t);
    }

    ctx.restore();
  }

  /* ============================================================================
     7. TRUE ARTICULATED LIVE LANTERN IMP TARGET RIG (SWEAT DROPS + DUCK + PENDULUM!)
     ============================================================================ */
  function drawImpRig(ctx, p) {
    var r = p.r;
    var t = p.time || 0;
    var ph = p.phase || 0;
    var panic = clamp(p.panic || 0, 0, 1);
    var duck = clamp(p.duck || 0, 0, 1);
    var hurt = (p.hpRatio != null && p.hpRatio < 0.72);
    var rg = p.ragdoll || null;
    var airborne = !!p.airborne;

    var kind = hurt ? 'hurt' : (panic > 0.28 ? 'panic' : 'idle');
    var rig = getImpRig(kind) || getImpRig('idle');

    var pacePhase = t * 3.4 + ph;
    var tauntCycle = (t * 0.85 + ph) % 4.6;
    var isTaunting = !hurt && panic <= 0.28 && !airborne && tauntCycle > 3.1;

    var shuffleX = (!airborne && !hurt && panic <= 0.28) ? Math.sin(pacePhase * 0.7) * r * 0.14 : 0;
    var jitterX  = panic > 0.28 ? Math.sin(t * 48 + ph) * r * 0.12 * panic : 0;
    var hopY     = isTaunting ? -Math.abs(Math.sin(t * 10 + ph)) * r * 0.24
      : (panic > 0.45 && !airborne ? -Math.abs(Math.sin(t * 14 + ph)) * r * 0.20 * panic : 0);

    var breath = Math.sin(t * 4.4 + ph) * 0.04;
    var bodySX = 1 + breath + duck * 0.18;
    var bodySY = 1 - breath - duck * 0.24;

    var headDuckY = duck * r * 0.40;
    var headTilt  = hurt ? Math.sin(t * 12 + ph) * 0.24
      : (panic > 0.28 ? Math.sin(t * 22 + ph) * 0.18 : clamp((p.lookY || 0) * 0.18, -0.18, 0.18) + Math.sin(pacePhase) * 0.08);

    var earPin = panic > 0.28 ? -0.48 * panic : (duck * -0.45);
    var earTwitchL = earPin + Math.sin(t * (panic > 0.28 ? 28 : 5.5) + ph) * (panic > 0.28 ? 0.20 : 0.11);
    var earTwitchR = -earPin - Math.sin(t * (panic > 0.28 ? 28 : 5.5) + ph + 0.6) * (panic > 0.28 ? 0.20 : 0.11);

    var armLRot = airborne
      ? ((rg ? rg.armL : 0) - 1.2 + Math.sin(t * 24 + ph) * 0.68)
      : (panic > 0.28 ? (-0.30 + Math.sin(t * 24 + ph) * 0.42) : (isTaunting ? (-0.88 + Math.sin(t * 14 + ph) * 0.48) : Math.sin(pacePhase) * 0.16));
    var armRRot = airborne
      ? ((rg ? rg.armR : 0) + 1.2 - Math.sin(t * 24 + ph) * 0.68)
      : (panic > 0.28 ? (0.30 - Math.sin(t * 24 + ph) * 0.42) : (isTaunting ? (0.38 + Math.sin(t * 12 + ph) * 0.30) : Math.sin(pacePhase + 1.2) * 0.18));

    var footLRot = airborne ? (Math.sin(t * 26 + ph) * 0.78) : (Math.sin(pacePhase * 1.4) * (isTaunting ? 0.38 : 0.18));
    var footRRot = airborne ? (-Math.sin(t * 26 + ph) * 0.78) : (-Math.sin(pacePhase * 1.4) * (isTaunting ? 0.38 : 0.18));
    var tailWag  = Math.sin(t * (panic > 0.28 ? 22 : 8.5) + ph) * (panic > 0.28 ? 0.46 : 0.30);
    var lanternSwing = Math.sin(t * (panic > 0.28 ? 16 : 4.8) + ph) * (panic > 0.28 ? 0.58 : 0.24) - (p.angle || 0) * 0.75;

    ctx.save();
    ctx.translate(p.x + shuffleX + jitterX, p.y + hopY);
    ctx.rotate((p.angle || 0) + (hurt ? Math.sin(t * 7 + ph) * 0.12 : Math.sin(pacePhase) * 0.04));

    if (!airborne) {
      ctx.fillStyle = 'rgba(22, 14, 38, 0.30)';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.98 - hopY, r * 0.80, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(bodySX, bodySY);

    if (rig) {
      var drawH = r * 2.62;
      var sc = drawH / rig.H;
      var ox = -rig.W * 0.5, oy = -rig.H * 0.56;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
      ctx.shadowBlur = 9; ctx.shadowOffsetY = 4;

      // 1. Wagging Tail
      ctx.save();
      ctx.translate((rig.W * 0.24 + ox) * sc, (rig.H * 0.78 + oy) * sc);
      ctx.rotate(tailWag);
      ctx.drawImage(rig.tail, (-rig.W * 0.18) * sc, (-rig.H * 0.06) * sc, rig.tail.width * sc, rig.tail.height * sc);
      ctx.restore();

      // 2. Left & Right Feet
      ctx.save();
      ctx.translate((rig.W * 0.36 + ox) * sc, (rig.H * 0.86 + oy) * sc);
      ctx.rotate(footLRot);
      ctx.drawImage(rig.footL, (-rig.W * 0.14) * sc, (-rig.H * 0.01) * sc, rig.footL.width * sc, rig.footL.height * sc);
      ctx.restore();

      ctx.save();
      ctx.translate((rig.W * 0.64 + ox) * sc, (rig.H * 0.86 + oy) * sc);
      ctx.rotate(footRRot);
      ctx.drawImage(rig.footR, (-rig.W * 0.14) * sc, (-rig.H * 0.01) * sc, rig.footR.width * sc, rig.footR.height * sc);
      ctx.restore();

      // 3. Torso
      ctx.drawImage(rig.torso, (rig.W * 0.24 + ox) * sc, (rig.H * 0.48 + oy) * sc, rig.torso.width * sc, rig.torso.height * sc);

      // 4. Left Arm
      ctx.save();
      var alPivX = rig.isPanic ? rig.W * 0.27 : rig.W * 0.31;
      var alPivY = rig.isPanic ? rig.H * 0.56 : rig.H * 0.60;
      ctx.translate((alPivX + ox) * sc, (alPivY + oy) * sc);
      ctx.rotate(armLRot);
      var alSrcX = rig.isPanic ? 0 : rig.W * 0.12;
      var alSrcY = rig.isPanic ? rig.H * 0.28 : rig.H * 0.54;
      ctx.drawImage(rig.armL, (alSrcX - alPivX) * sc, (alSrcY - alPivY) * sc, rig.armL.width * sc, rig.armL.height * sc);
      ctx.restore();

      // 5. Right Arm + Swinging Glowing Lantern Pendulum
      ctx.save();
      var arPivX = rig.isPanic ? rig.W * 0.73 : rig.W * 0.70;
      var arPivY = rig.isPanic ? rig.H * 0.56 : rig.H * 0.58;
      ctx.translate((arPivX + ox) * sc, (arPivY + oy) * sc);
      ctx.rotate(armRRot);
      var arSrcX = rig.isPanic ? rig.W * 0.70 : rig.W * 0.68;
      var arSrcY = rig.isPanic ? rig.H * 0.28 : rig.H * 0.46;
      ctx.drawImage(rig.armR, (arSrcX - arPivX) * sc, (arSrcY - arPivY) * sc, rig.armR.width * sc, rig.armR.height * sc);

      var handX = rig.isPanic ? (rig.W * 0.84 - arPivX) * sc : (rig.W * 0.91 - arPivX) * sc;
      var handY = rig.isPanic ? (rig.H * 0.53 - arPivY) * sc : (rig.H * 0.57 - arPivY) * sc;
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(lanternSwing);
      if (!hurt) {
        var lPulse = 0.28 + Math.sin(t * 10 + ph) * 0.11;
        var lg = ctx.createRadialGradient(0, rig.H * 0.14 * sc, r * 0.06, 0, rig.H * 0.14 * sc, r * 0.95);
        lg.addColorStop(0, 'rgba(255, 224, 118, ' + (lPulse + 0.22) + ')');
        lg.addColorStop(1, 'rgba(255, 190, 60, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(0, rig.H * 0.14 * sc, r * 0.95, 0, Math.PI * 2); ctx.fill();
      }
      ctx.drawImage(rig.lantern, -rig.lantern.width * 0.48 * sc, -rig.H * 0.02 * sc, rig.lantern.width * sc, rig.lantern.height * sc);
      ctx.restore();
      ctx.restore();

      // 6. Articulated Head + Independent Twitching / Pinning Ears
      ctx.save();
      ctx.translate(0, (rig.H * 0.50 + oy) * sc + headDuckY);
      ctx.rotate(headTilt);

      ctx.save();
      ctx.translate((-rig.W * 0.26) * sc, (-rig.H * 0.26) * sc);
      ctx.rotate(earTwitchL);
      ctx.drawImage(rig.earL, (-rig.W * 0.24) * sc, (-rig.H * 0.14) * sc, rig.earL.width * sc, rig.earL.height * sc);
      ctx.restore();

      ctx.save();
      ctx.translate((rig.W * 0.26) * sc, (-rig.H * 0.26) * sc);
      ctx.rotate(earTwitchR);
      ctx.drawImage(rig.earR, (-rig.W * 0.04) * sc, (-rig.H * 0.14) * sc, rig.earR.width * sc, rig.earR.height * sc);
      ctx.restore();

      ctx.drawImage(rig.head, (-rig.W * 0.34) * sc, (-rig.H * 0.50) * sc, rig.head.width * sc, rig.head.height * sc);

      if (p.tier === 'boss' && ready(props.crown)) {
        ctx.save();
        ctx.translate(-r * 0.22, -r * 1.15);
        ctx.rotate(-0.10 + Math.sin(t * 5 + ph) * 0.05);
        var cSz = r * 2.15;
        ctx.drawImage(props.crown, -cSz * 0.42, -cSz * 0.50, cSz, cSz);
        ctx.restore();
      }
      if (p.tier === 'helmet' && ready(props.helm)) {
        ctx.save();
        ctx.translate(0, -r * 1.12);
        var hSz = r * 1.95;
        ctx.drawImage(props.helm, 0, 0, props.helm.naturalWidth, props.helm.naturalHeight * 0.52, -hSz * 0.5, -hSz * 0.54, hSz, hSz * 0.52);
        ctx.restore();
      }

      // Flying cartoon sweat drops shooting off brow when panicking!
      if (panic > 0.52 && !hurt) {
        var swPhase = (t * 4.5 + ph) % 1;
        ctx.save();
        ctx.globalAlpha = 1 - swPhase;
        ctx.fillStyle = '#9BF0FF';
        ctx.strokeStyle = '#1E7CA3';
        ctx.lineWidth = 1.2;
        [-1, 1].forEach(function (side) {
          var sx2 = side * (r * 0.65 + swPhase * r * 0.55);
          var sy2 = -r * 0.92 - Math.sin(swPhase * Math.PI) * r * 0.38;
          ctx.beginPath();
          ctx.ellipse(sx2, sy2, r * 0.10, r * 0.16, side * 0.45, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      }

      ctx.restore(); // end head
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    }

    if (hurt || airborne) {
      drawDizzyStars(ctx, 0, -r * 1.38, r * 0.85, t);
    }

    ctx.restore();
  }

  /* ============================================================================
     8. 8-FRAME PIXAR MOVIE EXPLOSION VFX SPRITE SHEET
     ============================================================================ */
  function drawExplosionVfx(ctx, x, y, size, progress) {
    if (!ready(props.expSheet) || progress < 0 || progress >= 1) return;
    var frame = Math.min(7, Math.floor(progress * 8));
    var col = frame % 4;
    var row = Math.floor(frame / 4);
    var cw = props.expSheet.naturalWidth / 4;
    var ch = props.expSheet.naturalHeight / 2;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
    ctx.drawImage(
      props.expSheet,
      col * cw, row * ch, cw, ch,
      x - size * 0.5, y - size * 0.5, size, size
    );
    ctx.restore();
  }

  root.SlingAnimator = {
    BUILTIN_KID_IDS: BUILTIN_KID_IDS,
    HEAD_BASE: HEAD_BASE,
    props: props,
    ready: ready,
    getCleanSlingshot: getCleanSlingshot,
    createRagdoll: createRagdoll,
    kickRagdoll: kickRagdoll,
    stepRagdoll: stepRagdoll,
    preloadKid: preloadKid,
    drawKidHeroRig: drawKidHeroRig,
    drawSpriteHeroRig: drawSpriteHeroRig,
    drawImpRig: drawImpRig,
    drawExplosionVfx: drawExplosionVfx
  };
})(window);
