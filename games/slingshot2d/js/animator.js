/* ============================================================================
   LANTERN SLINGSHOT PRO — V10 FULL-BODY PLATFORM AVATAR & PIXAR SPRITE ENGINE
   100% Authentic Platform Full-Body Pupil Avatars (synced directly with
   js/pupil-avatars.js + Platform Shop clothes/capes/wings/jetpacks/crowns/auras)
   across 3 live poses per pupil (stand + smile, wave + wink, cheer + laugh)!
   PLUS 100% High-Res Pixar 3D Props, 8-Frame Furry Imp Sheet & 8-Frame VFX!
   ============================================================================ */
(function (root) {
  'use strict';

  var BUILTIN_KID_IDS = [
    'student-3a-206', 'student-3b-220', 'student-3a-224', 'student-4b-208',
    'student-3a-209', 'student-3a-211', 'student-3a-219', 'student-3a-229',
    'student-3a-354', 'student-3b-352', 'student-3b-353', 'student-4b-306',
    'student-4b-322', 'student-4b-338'
  ];

  var HEAD_BASE = '../../assets/avatars/heads/';
  var WEAR_BASE = '../../assets/avatars/wear/';

  // Real Platform Shop outfits paired with each team color & Shop Gear perk!
  var TEAM_BASE_OUTFITS = {
    pink:   { tee: '#ff5fa2', clothing: 'clothing-hero',      backpack: 'cs-hero-cape',      shoes: 'av-shoes-red' },
    blue:   { tee: '#4f9dff', clothing: 'cs-my-lantern-robe', backpack: 'cs-my-firefly-wings', shoes: 'av-shoes-starlight' },
    yellow: { tee: '#ffb320', clothing: 'cs-space-suit',      backpack: 'cs-jetpack',        shoes: 'av-shoes-gold' },
    green:  { tee: '#2fc58a', clothing: 'cs-knight-armor',    backpack: 'cs-leaf-cape',      shoes: 'av-shoes-royal' }
  };

  var GEAR_WEAR_OVERRIDES = {
    wings: { backpack: 'cs-my-phoenix-wings' },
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
    return !!(im && im.complete && im.naturalWidth > 0);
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

  // Preload 100% High-Res Pixar 3D World Props, 8-Frame Imp Sheet & 8-Frame Explosion VFX
  var props = {
    slingshot: getImg('art/prop_slingshot.webp'),
    mushroom:  getImg('art/prop_mushroom.webp'),
    wreckball: getImg('art/prop_wreckball.webp'),
    boulder:   getImg('art/prop_boulder.webp'),
    impSheet:  getImg('art/imp_sheet_4x2.webp'),
    expSheet:  getImg('art/vfx_explosion_4x2.webp'),
    crown:     getImg(WEAR_BASE + 'hat-crown.webp'),
    helm:      getImg(WEAR_BASE + 'cs-knight-helm.webp'),
    wings:     getImg(WEAR_BASE + 'cs-my-phoenix-wings.webp')
  };

  /* ---- Full-Body Official Platform Pupil Avatar Compositor Cache ---- */
  // Cache key: `${studentId}|${heroId}|${gearId}|${stance}` -> HTMLImageElement (full composed 384x650 avatar!)
  var composedAvatarCache = {};
  var composedAvatarPending = {};

  function getPA() {
    try {
      if (root.parent && root.parent !== root && root.parent.PupilAvatars && root.parent.PupilAvatars._compose) {
        return root.parent.PupilAvatars;
      }
    } catch (e) {}
    return (root.PupilAvatars && root.PupilAvatars._compose) ? root.PupilAvatars : null;
  }

  function requestFullAvatar(studentId, heroId, gearId, stance) {
    var gKey = gearId || 'none';
    var key = studentId + '|' + heroId + '|' + gKey + '|' + stance;
    if (composedAvatarCache[key]) return composedAvatarCache[key];
    if (composedAvatarPending[key]) return null;

    var PA = getPA();
    if (!PA || typeof PA._compose !== 'function') return null;

    composedAvatarPending[key] = true;
    var exprSuf = stance === 'cheer' ? '-laugh' : (stance === 'wave' ? '-wink' : '');
    var headUrl = HEAD_BASE + studentId + exprSuf + '.webp';
    var fallbackUrl = HEAD_BASE + studentId + '.webp';

    loadImgPromise(headUrl).then(function (im) {
      return im || loadImgPromise(fallbackUrl);
    }).then(function (headImg) {
      if (!headImg) { delete composedAvatarPending[key]; return; }

      var baseOut = TEAM_BASE_OUTFITS[heroId] || TEAM_BASE_OUTFITS.pink;
      var wear = {
        clothing: baseOut.clothing,
        backpack: baseOut.backpack,
        shoes: baseOut.shoes
      };
      var gOv = GEAR_WEAR_OVERRIDES[gKey];
      if (gOv) {
        Object.keys(gOv).forEach(function (slot) { wear[slot] = gOv[slot]; });
      }

      var choice = {
        skin: 'auto',
        tee: baseOut.tee,
        stance: stance,
        wear: wear
      };
      var poseKind = stance === 'cheer' ? 'dedicated-laugh' : (stance === 'wave' ? 'dedicated-wink' : 'smile');

      return PA._compose(choice, headImg, {}, poseKind, studentId).then(function (dataUrl) {
        if (!dataUrl) return;
        var outIm = new Image();
        outIm.onload = function () {
          composedAvatarCache[key] = outIm;
        };
        outIm.src = dataUrl;
      });
    }).catch(function () {
      delete composedAvatarPending[key];
    });

    return null;
  }

  function getFullAvatarOrBest(studentId, heroId, gearId, stance) {
    var gKey = gearId || 'none';
    var exact = requestFullAvatar(studentId, heroId, gKey, stance);
    if (ready(exact)) return exact;
    // Fallback to already-composed 'stand' pose while 'wave'/'cheer' finishes composing (0 flicker!)
    var standKey = studentId + '|' + heroId + '|' + gKey + '|stand';
    if (ready(composedAvatarCache[standKey])) return composedAvatarCache[standKey];
    // Or check live parent PupilAvatars pictureFor(studentId) if signed in
    try {
      var PA = getPA();
      if (PA && typeof PA.pictureFor === 'function') {
        var liveUrl = PA.pictureFor(studentId);
        if (liveUrl && liveUrl.indexOf('head_demo') < 0) {
          var lim = getImg(liveUrl);
          if (ready(lim)) return lim;
        }
      }
    } catch (e) {}
    return null;
  }

  function preloadKid(studentId, heroId, gearId) {
    getImg(HEAD_BASE + studentId + '.webp');
    getImg(HEAD_BASE + studentId + '-laugh.webp');
    getImg(HEAD_BASE + studentId + '-wink.webp');
    if (heroId) {
      requestFullAvatar(studentId, heroId, gearId || 'none', 'stand');
      requestFullAvatar(studentId, heroId, gearId || 'none', 'wave');
      requestFullAvatar(studentId, heroId, gearId || 'none', 'cheer');
    }
  }

  // Pre-compose initial 4 team kids right after PupilAvatars boots!
  setTimeout(function () {
    var defaults = [
      ['student-3a-206', 'pink', 'wings'],
      ['student-3b-220', 'blue', 'crown'],
      ['student-3a-224', 'yellow', 'aura'],
      ['student-4b-208', 'green', 'helm']
    ];
    defaults.forEach(function (d) { preloadKid(d[0], d[1], d[2]); });
  }, 120);

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ============================================================================
     1. FULL-BODY OFFICIAL PLATFORM PUPIL AVATAR ANIMATOR (ZERO HEAD-PASTE SEAMS!)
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

    // Pick authentic full-body Platform Avatar stance!
    var stance = 'stand';
    if (st === 'fly' || st === 'cheer') {
      stance = 'cheer';
    } else if (st === 'aim') {
      stance = pull > 0.65 ? 'cheer' : 'wave';
    } else if (st === 'queue') {
      var qCycle = (t * 0.95 + ph) % 4.8;
      stance = qCycle > 3.5 ? 'cheer' : (qCycle > 2.0 ? 'wave' : 'stand');
    } else if (st === 'dizzy') {
      stance = 'wave';
    }

    // Trigger background composition for all 3 poses so switching is instant & seamless
    requestFullAvatar(studentId, heroId, gearId, 'stand');
    requestFullAvatar(studentId, heroId, gearId, 'wave');
    requestFullAvatar(studentId, heroId, gearId, 'cheer');
    var avImg = getFullAvatarOrBest(studentId, heroId, gearId, stance);

    // Living animation curves (breathing, hopping, aiming lean, superhero flight banking!)
    var sx = 1, sy = 1, bobY = 0, rot = 0;
    if (st === 'idle') {
      var br = Math.sin(t * 3.8 + ph) * 0.04;
      sx = 1 + br; sy = 1 - br;
      bobY = Math.sin(t * 3.8 + ph) * r * 0.05;
    } else if (st === 'queue') {
      var hop = (stance === 'cheer') ? Math.abs(Math.sin(t * 7.5 + ph)) * r * 0.42
        : (stance === 'wave' ? Math.abs(Math.sin(t * 4.5 + ph)) * r * 0.14 : Math.sin(t * 3 + ph) * r * 0.04);
      bobY = -hop;
      rot = Math.sin(t * 2.8 + ph) * 0.06;
    } else if (st === 'cheer') {
      bobY = -Math.abs(Math.sin(t * 9.5 + ph)) * r * 0.55;
      rot = Math.sin(t * 9.5 + ph) * 0.14;
    } else if (st === 'aim') {
      sx = 1 + pull * 0.14;
      sy = 1 - pull * 0.10;
      rot = -0.26 * pull;
    } else if (st === 'fly') {
      var flyAng = Math.atan2(p.velY || 0, Math.max(2, p.velX || 8));
      // Lean superhero forward into the flight trajectory!
      rot = clamp(flyAng + 0.55, -0.55, 1.35);
      var spd = Math.hypot(p.velX || 0, p.velY || 0);
      var str = clamp(spd * 0.012, 0, 0.18);
      sx = 1 - str * 0.5; sy = 1 + str;
    } else if (st === 'dizzy') {
      rot = p.angle || 0;
      var sq = p.squash || 0;
      sx = 1 + sq * 0.25; sy = 1 - sq * 0.2;
    }

    ctx.save();
    ctx.translate(p.x, p.y + bobY);

    // Meadow contact shadow in waiting queue
    if (st === 'queue' || st === 'cheer') {
      ctx.fillStyle = 'rgba(22, 38, 14, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, r * 1.15 - bobY, r * 0.80, r * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Power / flight energy glow behind full-body avatar
    if (p.glow || (st === 'aim' && pull > 0.45)) {
      var gRad = r * (2.0 + Math.sin(t * 14) * 0.12);
      var ag = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, gRad);
      ag.addColorStop(0, p.glow || p.aura || '#FFD24C');
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = st === 'fly' ? 0.55 : 0.34;
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, 0, gRad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.rotate(rot);
    ctx.scale(sx, sy);

    // Draw 100% OFFICIAL FULL-BODY PIXAR PLATFORM AVATAR (crop bottom 6.5% pedestal disc so sneakers stand right on grass!)
    if (ready(avImg)) {
      var cropH = avImg.naturalHeight * 0.935;
      var drawH = r * 3.75;
      var drawW = drawH * (avImg.naturalWidth / cropH);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(avImg, 0, 0, avImg.naturalWidth, cropH, -drawW * 0.5, -drawH * 0.58, drawW, drawH);
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    } else {
      // Instant fallback while first-frame compose runs (~40ms)
      var hFallback = getImg(HEAD_BASE + studentId + '.webp');
      if (ready(hFallback)) {
        var fSz = r * 2.2;
        ctx.drawImage(hFallback, -fSz * 0.5, -fSz * 0.5, fSz, fSz);
      }
    }

    ctx.restore();
  }

  /* ============================================================================
     2. PIXAR MONSTER / ANIMAL CUT-OUT SPRITE ANIMATOR (ZERO VECTOR SHAPES)
     ============================================================================ */
  function drawSpriteHeroRig(ctx, p) {
    var r = p.r;
    var t = p.time || 0;
    var st = p.state || 'idle';
    var ph = p.phase || 0;
    var pull = clamp(p.pullRatio || 0, 0, 1);
    var im = (st === 'fly' || (st === 'aim' && pull > 0.55)) ? (p.flyImg || p.img) : p.img;

    var sx = 1, sy = 1, bobY = 0, tilt = 0;
    if (st === 'idle') {
      var br = Math.sin(t * 3.8 + ph) * 0.06;
      sx = 1 + br; sy = 1 - br;
      bobY = Math.sin(t * 3.8 + ph) * r * 0.06;
    } else if (st === 'queue') {
      var hop = Math.pow(Math.max(0, Math.sin(t * 4.4 + ph)), 2.5);
      bobY = -hop * r * 0.42;
      sx = 1 - hop * 0.1; sy = 1 + hop * 0.12;
      tilt = Math.sin(t * 2.5 + ph) * 0.10;
    } else if (st === 'cheer') {
      var ch = Math.abs(Math.sin(t * 9.5 + ph));
      bobY = -ch * r * 0.5;
      sx = 1 - ch * 0.12; sy = 1 + ch * 0.14;
      tilt = Math.sin(t * 10 + ph) * 0.22;
    } else if (st === 'aim') {
      sx = 1 + pull * 0.2; sy = 1 - pull * 0.15;
      tilt = -0.18 * pull;
    } else if (st === 'fly') {
      var spd = Math.hypot(p.velX || 0, p.velY || 0);
      var stretch = clamp(spd * 0.016, 0, 0.22);
      sx = 1 + stretch; sy = 1 - stretch * 0.65;
    }

    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    if (st === 'queue' || st === 'cheer') {
      ctx.fillStyle = 'rgba(22, 38, 14, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, r * 0.92 - bobY, r * 0.75, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (st === 'fly') ctx.rotate(clamp(Math.atan2(p.velY || 0, Math.max(2, p.velX || 8)), -0.9, 0.9));
    else ctx.rotate((p.angle || 0) + tilt);
    ctx.scale(sx, sy);

    if ((st === 'fly' || (st === 'aim' && pull > 0.5)) && ready(props.wings)) {
      var wf = 1 + Math.sin(t * 22) * 0.18;
      ctx.save(); ctx.scale(wf, 1 / Math.sqrt(wf));
      ctx.drawImage(props.wings, -r * 1.6, -r * 1.05, r * 3.2, r * 2.6);
      ctx.restore();
    }
    if (ready(im)) {
      var aspect = im.naturalWidth / im.naturalHeight;
      var drawH = r * 2.85;
      var drawW = drawH * aspect;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
      ctx.drawImage(im, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();
  }

  /* ============================================================================
     3. 8-FRAME ANIMATED PIXAR FURRY LANTERN IMP SPRITE SHEET (TRUE VIDEO LOOP!)
     ============================================================================ */
  function drawImpRig(ctx, p) {
    var r = p.r;
    var t = p.time || 0;
    var ph = p.phase || 0;
    var panic = clamp(p.panic || 0, 0, 1);
    var hurt = (p.hpRatio != null && p.hpRatio < 0.72);

    var col = 0, row = 0;
    if (hurt) {
      row = 1; col = 3;
    } else if (panic > 0.35) {
      row = 1;
      var pSeq = [0, 1, 2, 1];
      col = pSeq[Math.floor(t * 9.5 + ph * 2) % pSeq.length];
    } else {
      row = 0;
      col = Math.floor(t * 3.6 + ph) % 4;
    }

    var breath = Math.sin(t * 4.2 + ph) * 0.04;
    var jitterX = panic > 0.35 ? Math.sin(t * 46 + ph) * r * 0.09 * panic : 0;
    var sway = hurt ? Math.sin(t * 6.5 + ph) * 0.12 : (panic > 0.35 ? Math.sin(t * 18 + ph) * 0.08 : Math.sin(t * 2.2 + ph) * 0.04);

    ctx.save();
    ctx.translate(p.x + jitterX, p.y);
    ctx.rotate((p.angle || 0) + sway);

    ctx.fillStyle = 'rgba(22, 14, 38, 0.30)';
    ctx.beginPath(); ctx.ellipse(0, r * 0.96, r * 0.80, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();

    if (!hurt) {
      var lPulse = 0.28 + Math.sin(t * 10 + ph) * 0.11;
      var lg = ctx.createRadialGradient(r * 0.72, r * 0.32, r * 0.08, r * 0.72, r * 0.32, r * 1.15);
      lg.addColorStop(0, 'rgba(255, 224, 118, ' + (lPulse + 0.18) + ')');
      lg.addColorStop(1, 'rgba(255, 190, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(r * 0.72, r * 0.32, r * 1.15, 0, Math.PI * 2); ctx.fill();
    }

    ctx.scale(1 + breath, 1 - breath);

    if (ready(props.impSheet)) {
      var cw = props.impSheet.naturalWidth / 4;
      var ch = props.impSheet.naturalHeight / 2;
      var drawSz = r * 2.65;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
      ctx.drawImage(
        props.impSheet,
        col * cw, row * ch, cw, ch,
        -drawSz * 0.5, -drawSz * 0.60, drawSz, drawSz
      );
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    }

    if (p.tier === 'boss' && ready(props.crown)) {
      ctx.save();
      var cBob = (row === 0 && col === 1) ? -r * 0.16 : Math.sin(t * 6 + ph) * r * 0.04;
      ctx.translate(-r * 0.26, -r * 0.62 + cBob);
      ctx.rotate(-0.12 + Math.sin(t * 4 + ph) * 0.04);
      var cSz = r * 2.25;
      ctx.drawImage(props.crown, -cSz * 0.42, -cSz * 0.52, cSz, cSz);
      ctx.restore();
    }

    if (p.tier === 'helmet' && ready(props.helm)) {
      ctx.save();
      var hBob = (row === 0 && col === 1) ? -r * 0.14 : 0;
      ctx.translate(0, -r * 0.60 + hBob);
      var hSz = r * 2.05;
      ctx.drawImage(props.helm, 0, 0, props.helm.naturalWidth, props.helm.naturalHeight * 0.52, -hSz * 0.5, -hSz * 0.56, hSz, hSz * 0.52);
      ctx.restore();
    }

    ctx.restore();
  }

  /* ============================================================================
     4. 8-FRAME PIXAR MOVIE EXPLOSION VFX SPRITE SHEET (ADDITIVE SCREEN BLEND!)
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
    preloadKid: preloadKid,
    drawKidHeroRig: drawKidHeroRig,
    drawSpriteHeroRig: drawSpriteHeroRig,
    drawImpRig: drawImpRig,
    drawExplosionVfx: drawExplosionVfx
  };
})(window);
