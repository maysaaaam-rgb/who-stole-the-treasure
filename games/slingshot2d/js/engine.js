/* ============================================================================
   LANTERN SLINGSHOT PRO (V3 LIVING 2.5D STUDIO EDITION) — MATTER.JS ENGINE
   - 2.5D beveled wood/glass/stone/boulder textures + sizzling TNT fuse sparks
   - Living character animations: breathing squash-stretch, hop-into-slingshot arc,
     velocity stretch, elemental aura, blinking & panicking Lantern Imps!
   - 3-layer parallax: drifting sunbeams, flapping sky birds, swaying grass &
     foreground silhouettes, plus spring-damped slingshot band recoil!
   ============================================================================ */
(function (root) {
  'use strict';

  var M = root.Matter;
  var WORLD_W = 1760;
  var GROUND_Y = 660;
  var SLING_X = 250;
  var SLING_Y = GROUND_Y - 148;
  var MAX_PULL = 132;
  var LAUNCH_VEL = 0.168;

  var TEAM_REALMS = [
    { name: 'Ember Canyon',  tint: 'rgba(255, 95, 162, 0.08)', flag: '#FF5FA2' },
    { name: 'Aqua Harbor',   tint: 'rgba(79, 157, 255, 0.08)', flag: '#4F9DFF' },
    { name: 'Spark Spire',   tint: 'rgba(255, 179, 32, 0.08)', flag: '#FFB320' },
    { name: 'Flora Keep',    tint: 'rgba(47, 197, 138, 0.08)', flag: '#2FC58A' }
  ];

  // 4 Distinct Hero Roles available inside EVERY team!
  var HERO_ROLES = [
    { key: 'pink',   label: 'Dash',  powerName: 'FIRE DASH',    desc: 'Drag & release! Tap mid-air for blazing FIRE DASH!' },
    { key: 'blue',   label: 'Split', powerName: 'TRIPLE SPLIT', desc: 'Drag & release! Tap mid-air for TRIPLE WATER SPLIT!' },
    { key: 'yellow', label: 'Bomb',  powerName: 'SPARK BOMB',   desc: 'Drag & release! Tap mid-air to drop a SPARK BOMB!' },
    { key: 'green',  label: 'Slam',  powerName: 'METEOR SLAM',  desc: 'Drag & release! Tap mid-air for GIANT METEOR SLAM!' }
  ];

  var SHOP_GEARS = [
    { id: 'wings', label: 'Phoenix Wings', perk: '+15% Glide' },
    { id: 'crown', label: 'Royal Crown',   perk: '+25% Score' },
    { id: 'aura',  label: 'Lantern Aura',  perk: '+25% Blast' },
    { id: 'helm',  label: 'Knight Helm',   perk: '+35% Stone Smash' },
    { id: 'none',  label: 'No Shop Gear',  perk: 'Classic' }
  ];

  var MAT_CONF = {
    wood:    { hp: 38,  density: 0.0018, friction: 0.62, rest: 0.16, pts: 150, splinter: '#C6833A' },
    glass:   { hp: 18,  density: 0.0013, friction: 0.35, rest: 0.12, pts: 200, splinter: '#B6F0FF' },
    stone:   { hp: 105, density: 0.0038, friction: 0.78, rest: 0.08, pts: 300, splinter: '#8E8A82' },
    boulder: { hp: 180, density: 0.0052, friction: 0.48, rest: 0.36, pts: 400, splinter: '#7A766F' },
    tnt:     { hp: 14,  density: 0.0020, friction: 0.62, rest: 0.15, pts: 500, splinter: '#FF8C42' }
  };

  var SQUADS = {
    kids: [
      { id: 'pink',   name: 'Pink Hero',   studentId: 'student-3a-206', color: '#FF5FA2', aura: '#FF8C42', powerName: 'FIRE DASH',    desc: 'Drag & release! Tap mid-air for blazing FIRE DASH!',  img: '../../assets/avatars/heads/student-3a-206.webp' },
      { id: 'blue',   name: 'Blue Hero',   studentId: 'student-3b-220', color: '#4F9DFF', aura: '#7CE8FF', powerName: 'TRIPLE SPLIT', desc: 'Drag & release! Tap mid-air for TRIPLE WATER SPLIT!', img: '../../assets/avatars/heads/student-3b-220.webp' },
      { id: 'yellow', name: 'Yellow Hero', studentId: 'student-3a-224', color: '#FFB320', aura: '#FFE66D', powerName: 'SPARK BOMB',   desc: 'Drag & release! Tap mid-air to drop a SPARK BOMB!',   img: '../../assets/avatars/heads/student-3a-224.webp' },
      { id: 'green',  name: 'Green Hero',  studentId: 'student-4b-208', color: '#2FC58A', aura: '#7CF29C', powerName: 'METEOR SLAM',  desc: 'Drag & release! Tap mid-air for GIANT METEOR SLAM!',  img: '../../assets/avatars/heads/student-4b-208.webp' }
    ],
    monsters: [
      { id: 'pink',   name: 'Emberwing',   color: '#FF5FA2', aura: '#FF8C42', powerName: 'FIRE DASH',    desc: 'Drag & release! Tap mid-air for blazing FIRE DASH!',    img: 'art/hero_pink.webp' },
      { id: 'blue',   name: 'Aquafind',    color: '#4F9DFF', aura: '#7CE8FF', powerName: 'TRIPLE SPLIT', desc: 'Drag & release! Tap mid-air for TRIPLE WATER SPLIT!',   img: 'art/hero_blue.webp' },
      { id: 'yellow', name: 'Sparktail',   color: '#FFB320', aura: '#FFE66D', powerName: 'SPARK BOMB',   desc: 'Drag & release! Tap mid-air to drop a SPARK BOMB!',     img: 'art/hero_yellow.webp' },
      { id: 'green',  name: 'Florasprout', color: '#2FC58A', aura: '#7CF29C', powerName: 'METEOR SLAM',  desc: 'Drag & release! Tap mid-air for GIANT METEOR SLAM!',    img: 'art/hero_green.webp' }
    ],
    animals: [
      { id: 'pink',   name: 'Fen Fox',     color: '#FF5FA2', aura: '#FF8C42', powerName: 'FIRE DASH',    desc: 'Drag & release! Tap mid-air for blazing FIRE DASH!',    img: '../../season2/art/c_fen.webp' },
      { id: 'blue',   name: 'Pip Penguin', color: '#4F9DFF', aura: '#7CE8FF', powerName: 'TRIPLE SPLIT', desc: 'Drag & release! Tap mid-air for TRIPLE WATER SPLIT!',   img: '../../season2/art/c_pip.webp' },
      { id: 'yellow', name: 'Hoot Owl',    color: '#FFB320', aura: '#FFE66D', powerName: 'SPARK BOMB',   desc: 'Drag & release! Tap mid-air to drop a SPARK BOMB!',     img: '../../season2/art/c_hoot.webp' },
      { id: 'green',  name: 'Gull Buddy',  color: '#2FC58A', aura: '#7CF29C', powerName: 'METEOR SLAM',  desc: 'Drag & release! Tap mid-air for GIANT METEOR SLAM!',    img: '../../season2/art/c_gull.webp' }
    ]
  };

  function createEngine(canvas, callbacks) {
    var ctx = canvas.getContext('2d');
    var cb = callbacks || {};

    var squadKey = 'kids';
    var kidShuffleCursor = 0;
    function HEROES() { return SQUADS[squadKey]; }

    function shuffleKids() {
      var pool = (root.SlingAnimator && root.SlingAnimator.BUILTIN_KID_IDS) ? root.SlingAnimator.BUILTIN_KID_IDS : [];
      if (!pool.length) return;
      kidShuffleCursor = (kidShuffleCursor + 4) % pool.length;
      for (var i = 0; i < 4; i++) {
        var sid = pool[(kidShuffleCursor + i) % pool.length];
        SQUADS.kids[i].studentId = sid;
        SQUADS.kids[i].img = '../../assets/avatars/heads/' + sid + '.webp';
        if (root.SlingAnimator && root.SlingAnimator.preloadKid) root.SlingAnimator.preloadKid(sid);
      }
    }

    // If launched inside the signed-in Teacher Platform, pull real active class pupils' avatars in memory!
    (function syncLivePlatformPupils() {
      try {
        var pWin = (root.parent && root.parent !== root) ? root.parent : root;
        var st = pWin.schoolStore || pWin.SchoolStore;
        var PA = pWin.PupilAvatars;
        if (!st || !PA || typeof PA.pictureFor !== 'function') return;
        var cls = (typeof st.getActiveClass === 'function') ? st.getActiveClass() : null;
        var pupils = (cls && Array.isArray(cls.students)) ? cls.students : [];
        var withAv = pupils.filter(function (s) { return s && s.id && PA.pictureFor(s.id); });
        if (withAv.length >= 4) {
          for (var k = 0; k < 4; k++) {
            var sp = withAv[k];
            SQUADS.kids[k].studentId = sp.id;
            SQUADS.kids[k].img = PA.pictureFor(sp.id);
            SQUADS.kids[k].name = (sp.firstName || String(sp.name || '').split(' ')[0] || SQUADS.kids[k].name);
          }
        }
      } catch (e) {}
    })();

    var bgImg = new Image(); bgImg.src = 'art/bg_valley.webp';
    var blockTex = {
      wood:  new Image(),
      glass: new Image(),
      stone: new Image(),
      tnt:   new Image()
    };
    blockTex.wood.src  = 'art/tex_wood.webp';
    blockTex.glass.src = 'art/tex_glass.webp';
    blockTex.stone.src = 'art/tex_stone.webp';
    blockTex.tnt.src   = 'art/tex_tnt.webp';

    var impSprites = {
      idle:  new Image(),
      panic: new Image(),
      hurt:  new Image()
    };
    impSprites.idle.src  = 'art/imp_idle.webp';
    impSprites.panic.src = 'art/imp_panic.webp';
    impSprites.hurt.src  = 'art/imp_hurt.webp';

    var spriteCache = {};
    ['animals', 'monsters'].forEach(function (sk) {
      SQUADS[sk].forEach(function (h) {
        var im = new Image(); im.src = h.img;
        spriteCache[sk + '_' + h.id] = im;
        var fly = new Image();
        fly.src = sk === 'monsters' ? ('art/hero_' + h.id + '_fly.webp') : h.img;
        spriteCache[sk + '_' + h.id + '_fly'] = fly;
      });
    });

    var W = 1280, H = 720, baseScale = 1, scale = 1, camZoom = 1, camZoomTarget = 1, groundScreenY = 620;
    var camX = 0, camTargetX = 0, shake = 0, hitStopMs = 0, sloMoTimer = 0, timeSec = 0;

    // Elastic slingshot band recoil spring after release!
    var bandX = SLING_X, bandY = SLING_Y, bandVx = 0, bandVy = 0;

    // Hero leap-into-slingshot arc animation!
    var leapAnim = { active: false, t: 0, dur: 0.48, sx: SLING_X - 80, sy: GROUND_Y - 26 };

    var mEngine = M.Engine.create({
      gravity: { x: 0, y: 0.58, scale: 0.001 },
      enableSleeping: true
    });
    var world = mEngine.world;

    var raceMode = true;
    var teamWorlds = [null, null, null, null];
    var teamRoleIdx = [0, 1, 2, 3]; // Each team rotates through all 4 Hero Roles!
    var teamGear = ['wings', 'crown', 'aura', 'helm']; // Shop Gear equipped per team!
    var teamTotalImps = 0;
    var realmBanner = { text: '', sub: '', color: '#FF5FA2', life: 0 };

    var blocks = [];
    var imps = [];
    var projs = [];
    var bumpers = [];
    var pendulums = [];
    var particles = [];
    var debris = [];
    var scorches = [];
    var explosions = [];
    var feathers = [];
    var popups = [];
    var trail = [];
    var prevTrail = [];
    var shockwaves = [];
    var ribbon = [];

    var levelIdx = 0;
    var activeHeroIdx = 0;
    var stageWind = 0;
    var ammoLeft = 6;
    var canAim = false;
    var dragging = false;
    var panning = false;
    var panStartX = 0, panStartCam = 0;
    var pointerWorldX = SLING_X + 300, pointerWorldY = SLING_Y;
    var heroBlinkTimer = 2.0;
    var pullX = SLING_X, pullY = SLING_Y;
    var shotInFlight = false;
    var settleTimer = 0;
    var flightTimer = 0;
    var powerUsed = false;
    var shotsFired = 0;
    var previewTimer = 0;
    var levelClearedSent = false;
    var cheerTimer = 0;
    var flagPhase = 0;

    // Living world ambient actors
    var motes = [];
    for (var mi = 0; mi < 26; mi++) {
      motes.push({ x: Math.random() * WORLD_W, y: 80 + Math.random() * 480, r: 2 + Math.random() * 3.8, ph: Math.random() * 6.28 });
    }
    var windLeaves = [];
    for (var wi = 0; wi < 16; wi++) {
      windLeaves.push({ x: Math.random() * WORLD_W, y: 110 + Math.random() * 460, sz: 4 + Math.random() * 4.5, ph: Math.random() * 6.28 });
    }
    var skyBirds = [];
    for (var bi = 0; bi < 6; bi++) {
      skyBirds.push({ x: 180 + bi * 260, y: 110 + (bi % 3) * 48, spd: 26 + (bi % 3) * 10, ph: bi * 1.3, sz: 6 + (bi % 2) * 3 });
    }
    var grassTufts = [];
    for (var gi = 0; gi < 48; gi++) {
      grassTufts.push({
        x: gi * 38 + (gi % 3) * 9,
        h: 11 + (gi % 4) * 5,
        ph: gi * 0.7,
        flower: gi % 5 === 0 ? (gi % 10 === 0 ? '#FFD24C' : '#FF85B3') : null
      });
    }
    var fgBushes = [];
    for (var fi = 0; fi < 11; fi++) {
      fgBushes.push({ x: fi * 195 + 40, r: 28 + (fi % 3) * 14, ph: fi * 1.1 });
    }

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseScale = Math.max(0.76, Math.min(1.22, Math.min(W / 1280, H / 640)));
      if (W < 950) baseScale = Math.max(0.84, Math.min(1.08, H / 720));
      scale = baseScale * camZoom;
      groundScreenY = H - Math.round(98 * baseScale);
    }
    resize();
    window.addEventListener('resize', resize);

    function worldToScreen(wx, wy) {
      return {
        x: (wx - camX) * scale,
        y: groundScreenY - (GROUND_Y - wy) * scale
      };
    }

    function screenToWorld(sx, sy) {
      return {
        x: sx / scale + camX,
        y: GROUND_Y - (groundScreenY - sy) / scale
      };
    }

    function maxCamX() {
      return Math.max(0, WORLD_W - W / scale);
    }

    function aliveImpsCount() {
      var n = 0;
      for (var i = 0; i < imps.length; i++) if (!imps[i].dead) n++;
      return n;
    }

    function addPopup(wx, wy, text, color) {
      popups.push({ x: wx, y: wy, text: text, color: color || '#FFD24C', life: 1.0, sc: 1.35 });
    }

    function emitParticles(wx, wy, color, count, speed, kind) {
      for (var i = 0; i < count; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (0.3 + Math.random() * 0.9) * (speed || 260);
        particles.push({
          x: wx, y: wy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 150,
          size: 4 + Math.random() * 8,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 13,
          color: color,
          life: 0.5 + Math.random() * 0.5,
          kind: kind || 'rect'
        });
      }
    }

    function triggerLeapToSling() {
      leapAnim.active = true;
      leapAnim.t = 0;
      leapAnim.sx = SLING_X - 78;
      leapAnim.sy = GROUND_Y - 26;
      emitParticles(leapAnim.sx, GROUND_Y - 6, '#FFF3D6', 7, 110, 'smoke');
      if (SlingAudio && SlingAudio.hop) SlingAudio.hop();
    }

    function wakeAllNearby(wx, wy, radius) {
      var r2 = radius * radius;
      blocks.forEach(function (b) {
        if (b.dead) return;
        var dx = b.body.position.x - wx, dy = b.body.position.y - wy;
        if (dx * dx + dy * dy <= r2 || (Math.abs(dx) < 130 && b.body.position.y <= wy + 40)) {
          M.Sleeping.set(b.body, false);
        }
      });
      imps.forEach(function (m) {
        if (m.dead) return;
        var dx = m.body.position.x - wx, dy = m.body.position.y - wy;
        if (dx * dx + dy * dy <= r2 || (Math.abs(dx) < 130 && m.body.position.y <= wy + 40)) {
          M.Sleeping.set(m.body, false);
        }
      });
    }

    function spawnExplosionVfx(wx, wy, size) {
      explosions.push({ x: wx, y: wy, size: size || 260, t: 0, dur: 0.64 });
    }

    function activeRoleObj() {
      var rIdx = teamRoleIdx[activeHeroIdx % 4] % 4;
      return HERO_ROLES[rIdx];
    }

    function activeGearId() {
      var g = teamGear[activeHeroIdx % 4];
      return g === 'none' ? null : g;
    }

    function activeKidForRole(teamIdx, roleOffset) {
      var pool = (root.SlingAnimator && root.SlingAnimator.BUILTIN_KID_IDS) ? root.SlingAnimator.BUILTIN_KID_IDS : [];
      if (!pool.length) return HEROES()[teamIdx % 4].studentId;
      if (roleOffset === 0) return HEROES()[teamIdx % 4].studentId;
      return pool[(teamIdx * 3 + roleOffset + kidShuffleCursor) % pool.length];
    }

    function detonate(wx, wy, radius, forceMag) {
      var boostRad = activeGearId() === 'aura' ? radius * 1.25 : radius;
      SlingAudio.boom();
      hitStopMs = 58;
      shake = Math.min(28, shake + 22);
      cheerTimer = 1.4;
      spawnExplosionVfx(wx, wy, boostRad * 1.45);
      scorches.push({ x: wx, r: boostRad * 0.42, life: 1.0 });
      shockwaves.push({ x: wx, y: wy, r: 16, maxR: boostRad, life: 0.48, color: '#FF8C42' });
      shockwaves.push({ x: wx, y: wy, r: 10, maxR: boostRad * 0.72, life: 0.34, color: '#FFF3B0' });
      emitParticles(wx, wy, '#FF6B35', 24, 420, 'star');
      emitParticles(wx, wy, '#FFD24C', 20, 380, 'ember');
      emitParticles(wx, wy, '#3E3630', 14, 190, 'smoke');
      wakeAllNearby(wx, wy, boostRad * 1.6);
      radius = boostRad;

      blocks.forEach(function (b) {
        if (b.dead) return;
        var dx = b.body.position.x - wx, dy = b.body.position.y - wy;
        var d = Math.hypot(dx, dy);
        if (d < radius) {
          M.Sleeping.set(b.body, false);
          var falloff = 1 - d / radius;
          var nx = d > 1 ? dx / d : 0, ny = d > 1 ? dy / d : -1;
          M.Body.setVelocity(b.body, {
            x: b.body.velocity.x + nx * forceMag * falloff,
            y: b.body.velocity.y + (ny * forceMag - 8) * falloff
          });
          M.Body.setAngularVelocity(b.body, (Math.random() - 0.5) * 0.3 * falloff);
          damageBlock(b, 135 * falloff);
        }
      });

      imps.forEach(function (m) {
        if (m.dead) return;
        var dx = m.body.position.x - wx, dy = m.body.position.y - wy;
        var d = Math.hypot(dx, dy);
        if (d < radius) {
          M.Sleeping.set(m.body, false);
          var falloff = 1 - d / radius;
          M.Body.setVelocity(m.body, {
            x: m.body.velocity.x + (dx / Math.max(1, d)) * forceMag * falloff,
            y: m.body.velocity.y - 10 * falloff
          });
          damageImp(m, 105 * falloff);
        }
      });
    }

    function emitFeathers(wx, wy, color, count) {
      for (var i = 0; i < count; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 90 + Math.random() * 190;
        feathers.push({
          x: wx, y: wy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 110,
          rot: Math.random() * 6.28,
          ph: Math.random() * 6.28,
          len: 9 + Math.random() * 7,
          color: color,
          life: 1.4 + Math.random() * 0.9
        });
      }
    }

    function spawnBrokenDebris(b) {
      var bx = b.body.position.x, by = b.body.position.y;
      var ang = b.body.angle || 0;
      var bvx = b.body.velocity.x * 16, bvy = b.body.velocity.y * 12;

      if (b.mat === 'wood' || b.mat === 'tnt') {
        // TRUE TWO-HALF PLANK SPLIT! Plank snaps at center into 2 jagged-ended timber halves!
        var isTall = b.h > b.w * 1.35;
        var halfLen = (isTall ? b.h : b.w) * 0.5;
        var thick = isTall ? b.w : b.h;
        var axisX = isTall ? -Math.sin(ang) : Math.cos(ang);
        var axisY = isTall ? Math.cos(ang) : Math.sin(ang);
        [-1, 1].forEach(function (side) {
          debris.push({
            shape: 'plankHalf',
            side: side,
            x: bx + axisX * halfLen * 0.52 * side,
            y: by + axisY * halfLen * 0.52 * side,
            vx: bvx + axisX * (135 + Math.random() * 95) * side + (Math.random() - 0.5) * 60,
            vy: bvy - (155 + Math.random() * 110) + axisY * 80 * side,
            w: isTall ? thick : halfLen,
            h: isTall ? halfLen : thick,
            isTall: isTall,
            rot: ang,
            vrot: side * (5.5 + Math.random() * 6.5),
            mat: b.mat,
            life: 1.55 + Math.random() * 0.4
          });
        });
        // Plus flying jagged wood splinters + warm sawdust cloud!
        for (var sp = 0; sp < 6; sp++) {
          var sa = Math.random() * Math.PI * 2;
          var ssp = 170 + Math.random() * 240;
          debris.push({
            shape: 'splinter',
            x: bx + (Math.random() - 0.5) * b.w * 0.4,
            y: by + (Math.random() - 0.5) * b.h * 0.4,
            vx: bvx + Math.cos(sa) * ssp,
            vy: bvy + Math.sin(sa) * ssp - 160,
            w: 14 + Math.random() * 14,
            h: 4 + Math.random() * 4,
            rot: sa,
            vrot: (Math.random() - 0.5) * 22,
            mat: b.mat,
            life: 1.05 + Math.random() * 0.45
          });
        }
        emitParticles(bx, by, '#EBD0A0', 10, 145, 'smoke');
      } else if (b.mat === 'glass') {
        // Glittering diamond ice shards!
        for (var gi = 0; gi < 9; gi++) {
          var ga = Math.random() * Math.PI * 2;
          var gsp = 150 + Math.random() * 280;
          debris.push({
            shape: 'shard',
            x: bx + (Math.random() - 0.5) * b.w * 0.55,
            y: by + (Math.random() - 0.5) * b.h * 0.55,
            vx: bvx + Math.cos(ga) * gsp,
            vy: bvy + Math.sin(ga) * gsp - 175,
            w: 11 + Math.random() * 14,
            h: 8 + Math.random() * 11,
            rot: Math.random() * 6.28,
            vrot: (Math.random() - 0.5) * 20,
            mat: 'glass',
            life: 1.25 + Math.random() * 0.55
          });
        }
      } else {
        // Heavy jagged tumbling stone chunks + dust puff!
        for (var si = 0; si < 6; si++) {
          var ra = Math.random() * Math.PI * 2;
          var rsp = 110 + Math.random() * 210;
          debris.push({
            shape: 'chunk',
            x: bx + (Math.random() - 0.5) * b.w * 0.5,
            y: by + (Math.random() - 0.5) * b.h * 0.5,
            vx: bvx + Math.cos(ra) * rsp,
            vy: bvy + Math.sin(ra) * rsp - 150,
            w: 14 + Math.random() * 16,
            h: 12 + Math.random() * 14,
            rot: Math.random() * 6.28,
            vrot: (Math.random() - 0.5) * 12,
            mat: 'stone',
            life: 1.45 + Math.random() * 0.5
          });
        }
        emitParticles(bx, by, '#B8B4AC', 12, 165, 'smoke');
      }
    }

    function damageBlock(b, dmg) {
      if (b.dead || dmg <= 0) return;
      b.hp -= dmg;
      b.flash = 0.16;
      if (b.hp <= 0) {
        b.dead = true;
        var bx = b.body.position.x, by = b.body.position.y;
        M.World.remove(world, b.body);
        var mc = MAT_CONF[b.mat] || MAT_CONF.wood;
        var scoreGain = activeGearId() === 'crown' ? Math.round(mc.pts * 1.25) : mc.pts;
        if (cb.onScore) cb.onScore(scoreGain);
        addPopup(bx, by - 16, '+' + scoreGain, '#FFF3B0');
        spawnBrokenDebris(b);
        if (b.mat === 'wood' || b.mat === 'stone') hitStopMs = Math.max(hitStopMs, 26);
        var kind = b.mat === 'glass' ? 'shard' : (b.mat === 'stone' || b.mat === 'boulder' ? 'smoke' : 'rect');
        emitParticles(bx, by, mc.splinter, b.mat === 'glass' ? 22 : 14, 310, kind);
        wakeAllNearby(bx, by, 185);
        if (b.mat === 'tnt') detonate(bx, by, 245, 22);
        else SlingAudio.hit(b.mat, true);
      } else if (dmg > 12) {
        SlingAudio.hit(b.mat, false);
        emitParticles(b.body.position.x, b.body.position.y, (MAT_CONF[b.mat] || MAT_CONF.wood).splinter, 7, 175, b.mat === 'glass' ? 'shard' : 'rect');
      }
    }

    function damageImp(m, dmg) {
      if (m.dead || dmg <= 0) return;
      m.hp -= dmg;
      m.hurtTimer = 0.5;
      if (m.hp <= 0) {
        m.dead = true;
        var mx = m.body.position.x, my = m.body.position.y;
        M.World.remove(world, m.body);
        SlingAudio.impPop();
        hitStopMs = Math.max(hitStopMs, 42);
        shake = Math.min(22, shake + 10);
        cheerTimer = 1.6;
        var remaining = aliveImpsCount();
        if (remaining === 0) {
          // Dramatic Final-Imp Slow-Motion KO!
          sloMoTimer = 0.72;
          camZoomTarget = 1.12;
          addPopup(mx, my - 64, 'FINAL KO!', '#FF5FA2');
        }
        var pts = m.tier === 'boss' ? 2500 : (m.tier === 'helmet' ? 1500 : 1000);
        if (cb.onScore) cb.onScore(pts);
        addPopup(mx, my - 30, '+' + pts + '!', '#FFD24C');
        shockwaves.push({ x: mx, y: my, r: 10, maxR: 92, life: 0.38, color: '#FFD24C' });
        emitParticles(mx, my, '#FFD24C', 26, 360, 'star');
        emitParticles(mx, my, '#A991FF', 18, 270, 'smoke');
        if (cb.onTargetsChange) cb.onTargetsChange(remaining, teamTotalImps || imps.length);
        if (cb.onRaceUpdate) cb.onRaceUpdate(getTeamRaceSummary());
      } else if (dmg > 10) {
        SlingAudio.hit('stone', false);
        addPopup(m.body.position.x, m.body.position.y - m.r - 12, 'OUCH!', '#FFE66D');
        emitParticles(m.body.position.x, m.body.position.y - m.r * 0.5, '#D4D0C7', 8, 190, 'rect');
      }
    }

    M.Events.on(mEngine, 'collisionStart', function (ev) {
      ev.pairs.forEach(function (pair) {
        var A = pair.bodyA, B = pair.bodyB;
        var relSpd = Math.hypot(A.velocity.x - B.velocity.x, A.velocity.y - B.velocity.y);
        if (relSpd < 1.6) return;

        var metaA = A.eaaMeta, metaB = B.eaaMeta;
        [metaA, metaB].forEach(function (pm, idx) {
          if (!pm || pm.kind !== 'proj' || pm.ref.dead) return;
          var p = pm.ref;
          var other = idx === 0 ? B : A;
          // Bouncy Mushroom Trampoline check!
          if (other.eaaMeta && other.eaaMeta.kind === 'bumper') {
            var bmp = other.eaaMeta.ref;
            bmp.squash = 0.5;
            SlingAudio.boing();
            M.Body.setVelocity(p.body, { x: Math.max(8, p.body.velocity.x * 1.04), y: -15 });
            p.squash = 0.45;
            addPopup(bmp.x, bmp.y - 44, 'BOING!', '#FF85B3');
            emitParticles(bmp.x, bmp.y - 16, '#FFF3D6', 14, 240, 'star');
            return;
          }
          p.hitCount++;
          p.squash = 0.38;
          // Feather burst poof on projectile impact (iconic Angry Birds feathers!)
          if (p.hitCount <= 2) {
            emitFeathers(p.body.position.x, p.body.position.y, HEROES()[activeHeroIdx].color, 10);
            emitParticles(p.body.position.x, p.body.position.y, HEROES()[activeHeroIdx].aura, 8, 220, 'star');
            if (p.hitCount === 1 && relSpd > 7) addPopup(p.body.position.x, p.body.position.y - 34, 'BONK!', '#FFFFFF');
          }
          if (p.isEgg) {
            p.dead = true; M.World.remove(world, p.body);
            detonate(p.body.position.x, p.body.position.y, 200, 19);
          } else if (p.meteorSlam) {
            p.meteorSlam = false;
            detonate(p.body.position.x, p.body.position.y, 215, 21);
          }
          if (other.eaaMeta) wakeAllNearby(other.position.x, other.position.y, 220);
        });

        function applyHit(targetMeta, otherBody) {
          if (!targetMeta || targetMeta.ref.dead) return;
          var boost = (otherBody.eaaMeta && otherBody.eaaMeta.kind === 'proj') ? (otherBody.eaaMeta.ref.powerBoost || 1) : 1;
          var massMult = otherBody.isStatic ? 1.0 : Math.min(2.6, Math.max(0.7, otherBody.mass / 4.5));
          if (targetMeta.kind === 'block') {
            var b = targetMeta.ref;
            if (relSpd < 2.3) return;
            var dmg = (relSpd - 1.5) * 6.4 * boost * massMult;
            if (b.mat === 'glass') dmg *= 1.85;
            if ((b.mat === 'stone' || b.mat === 'boulder') && activeGearId() === 'helm') dmg *= 1.35;
            if (b.mat === 'tnt' && relSpd > 2.6) dmg = 999;
            if (dmg > 6) {
              if (relSpd > 8) shake = Math.min(16, shake + 4.5);
              damageBlock(b, dmg);
            }
          } else if (targetMeta.kind === 'imp') {
            var imp = targetMeta.ref;
            if (relSpd < 1.9) return;
            var idmg = (relSpd - 1.2) * 7.6 * boost * massMult;
            if (idmg > 5) damageImp(imp, idmg);
          }
        }
        applyHit(metaA, B);
        applyHit(metaB, A);
      });
    });

    function snapshotCurrentWorld() {
      return {
        blocks: blocks.filter(function (b) { return !b.dead; }).map(function (b) {
          return { mat: b.mat, x: b.body.position.x, y: b.body.position.y, angle: b.body.angle, w: b.w, h: b.h, r: b.r, hp: b.hp, maxHp: b.maxHp };
        }),
        imps: imps.filter(function (m) { return !m.dead; }).map(function (m) {
          return { tier: m.tier, x: m.body.position.x, y: m.body.position.y, angle: m.body.angle, r: m.r, hp: m.hp, maxHp: m.maxHp, bobPhase: m.bobPhase };
        }),
        prevTrail: prevTrail.slice(),
        ammoLeft: ammoLeft,
        shotsFired: shotsFired,
        totalImps: teamTotalImps
      };
    }

    function getTeamRaceSummary() {
      var lv = window.SLING_LEVELS[levelIdx] || { imps: [] };
      var defTotal = lv.imps.length;
      return [0, 1, 2, 3].map(function (ti) {
        if (ti === activeHeroIdx) {
          return { alive: aliveImpsCount(), total: teamTotalImps || defTotal, shots: shotsFired };
        }
        var snap = teamWorlds[ti];
        if (!snap) return { alive: defTotal, total: defTotal, shots: 0 };
        return { alive: snap.imps.length, total: snap.totalImps || defTotal, shots: snap.shotsFired || 0 };
      });
    }

    function showRealmBanner(teamIdx) {
      var h = HEROES()[teamIdx % HEROES().length];
      var rm = TEAM_REALMS[teamIdx % TEAM_REALMS.length];
      var title = h.name + '’s Fortress · ' + rm.name;
      realmBanner = {
        text: title,
        sub: aliveImpsCount() + ' / ' + (teamTotalImps || imps.length) + ' Imps Remaining',
        color: h.color,
        life: 2.1
      };
      if (cb.onRealmChange) cb.onRealmChange(title);
    }

    function buildWorldFromSnapshot(snap) {
      M.World.clear(world, false);
      var lv = window.SLING_LEVELS[levelIdx];
      stageWind = lv.wind || 0;
      ammoLeft = snap.ammoLeft != null ? snap.ammoLeft : (lv.ammo || 6);
      shotsFired = snap.shotsFired || 0;
      teamTotalImps = snap.totalImps || lv.imps.length;

      var ground = M.Bodies.rectangle(WORLD_W / 2, GROUND_Y + 60, WORLD_W + 900, 120, {
        isStatic: true, friction: 0.9, restitution: 0.1
      });
      M.World.add(world, ground);

      blocks = snap.blocks.map(function (b) {
        var mc = MAT_CONF[b.mat] || MAT_CONF.wood;
        var body = b.mat === 'boulder'
          ? M.Bodies.circle(b.x, b.y, b.r || 26, { density: mc.density, friction: mc.friction, restitution: mc.rest, frictionAir: 0.008 })
          : M.Bodies.rectangle(b.x, b.y, b.w, b.h, { density: mc.density, friction: mc.friction, restitution: mc.rest, frictionAir: 0.012 });
        M.Body.setAngle(body, b.angle || 0);
        var obj = { body: body, mat: b.mat, w: b.w, h: b.h, r: b.r || 0, hp: b.hp, maxHp: b.maxHp, dead: false, flash: 0 };
        body.eaaMeta = { kind: 'block', ref: obj };
        M.Sleeping.set(body, true);
        M.World.add(world, body);
        return obj;
      });

      imps = snap.imps.map(function (m, i) {
        var tier = m.tier || 'normal';
        var body = M.Bodies.circle(m.x, m.y, m.r, {
          density: tier === 'boss' ? 0.003 : 0.0018, friction: 0.7, restitution: 0.25
        });
        M.Body.setAngle(body, m.angle || 0);
        var obj = { body: body, r: m.r, tier: tier, hp: m.hp, maxHp: m.maxHp, dead: false, bobPhase: m.bobPhase || (i * 1.4), blinkTimer: 1.5 + i * 0.9, hurtTimer: 0, panic: 0 };
        body.eaaMeta = { kind: 'imp', ref: obj };
        M.Sleeping.set(body, true);
        M.World.add(world, body);
        return obj;
      });

      bumpers = (lv.bumpers || []).map(function (bm) {
        var my = GROUND_Y - bm.y;
        var body = M.Bodies.circle(bm.x, my, bm.r || 34, { isStatic: true, restitution: 1.1 });
        var obj = { body: body, x: bm.x, y: my, r: bm.r || 34, squash: 0 };
        body.eaaMeta = { kind: 'bumper', ref: obj };
        M.World.add(world, body);
        return obj;
      });

      pendulums = (lv.pendulums || []).map(function (pd) {
        var ax = pd.ax, ay = GROUND_Y - pd.ay;
        var bx = ax - 24, by = ay + pd.len;
        var ball = M.Bodies.circle(bx, by, pd.r || 30, { density: 0.008, restitution: 0.55, frictionAir: 0.004 });
        var chain = M.Constraint.create({ pointA: { x: ax, y: ay }, bodyB: ball, length: pd.len, stiffness: 0.92 });
        var obj = { ax: ax, ay: ay, body: ball, r: pd.r || 30, chain: chain };
        ball.eaaMeta = { kind: 'pendulum', ref: obj };
        M.World.add(world, [ball, chain]);
        return obj;
      });

      projs = []; particles = []; debris = []; scorches = []; explosions = []; feathers = []; popups = []; trail = []; ribbon = []; shockwaves = [];
      prevTrail = (snap.prevTrail || []).slice();
      dragging = false; panning = false; sloMoTimer = 0;
      pullX = SLING_X; pullY = SLING_Y;
      bandX = SLING_X; bandY = SLING_Y; bandVx = 0; bandVy = 0;
      shotInFlight = false; settleTimer = 0; flightTimer = 0; powerUsed = false; levelClearedSent = false;
      camX = 0; camTargetX = 0; previewTimer = 0; camZoomTarget = 1;
      if (cb.onTargetsChange) cb.onTargetsChange(aliveImpsCount(), teamTotalImps);
      if (cb.onRaceUpdate) cb.onRaceUpdate(getTeamRaceSummary());
    }

    function switchTeamWorld(nextTeamIdx) {
      var targetIdx = nextTeamIdx % HEROES().length;
      if (!raceMode) {
        activeHeroIdx = targetIdx;
        if (cb.onRaceUpdate) cb.onRaceUpdate(getTeamRaceSummary());
        return;
      }
      if (targetIdx === activeHeroIdx && teamWorlds[targetIdx]) {
        showRealmBanner(targetIdx);
        return;
      }
      teamWorlds[activeHeroIdx] = snapshotCurrentWorld();
      activeHeroIdx = targetIdx;
      if (teamWorlds[targetIdx]) {
        buildWorldFromSnapshot(teamWorlds[targetIdx]);
      } else {
        loadLevel(levelIdx, targetIdx, true);
      }
      triggerLeapToSling();
      showRealmBanner(targetIdx);
    }

    function loadLevel(idx, heroIdx, keepRaceSnapshots) {
      M.World.clear(world, false);
      levelIdx = idx % window.SLING_LEVELS.length;
      activeHeroIdx = heroIdx || 0;
      if (!keepRaceSnapshots) teamWorlds = [null, null, null, null];
      var lv = window.SLING_LEVELS[levelIdx];
      stageWind = lv.wind || 0;
      ammoLeft = lv.ammo || 6;
      teamTotalImps = lv.imps.length;

      var ground = M.Bodies.rectangle(WORLD_W / 2, GROUND_Y + 60, WORLD_W + 900, 120, {
        isStatic: true, friction: 0.9, restitution: 0.1
      });
      M.World.add(world, ground);

      blocks = lv.blocks.map(function (b) {
        var mc = MAT_CONF[b.mat] || MAT_CONF.wood;
        var my = GROUND_Y - b.y;
        var body = b.mat === 'boulder'
          ? M.Bodies.circle(b.x, my, b.r || 26, { density: mc.density, friction: mc.friction, restitution: mc.rest, frictionAir: 0.008 })
          : M.Bodies.rectangle(b.x, my, b.w, b.h, { density: mc.density, friction: mc.friction, restitution: mc.rest, frictionAir: 0.012 });
        var obj = { body: body, mat: b.mat, w: b.w || (b.r * 2), h: b.h || (b.r * 2), r: b.r || 0, hp: mc.hp, maxHp: mc.hp, dead: false, flash: 0 };
        body.eaaMeta = { kind: 'block', ref: obj };
        M.Sleeping.set(body, true);
        M.World.add(world, body);
        return obj;
      });

      imps = lv.imps.map(function (m, i) {
        var tier = m.tier || 'normal';
        var hp = tier === 'boss' ? 95 : (tier === 'helmet' ? 60 : 26);
        var r = m.r || (tier === 'boss' ? 38 : 27);
        var body = M.Bodies.circle(m.x, GROUND_Y - m.y, r, {
          density: tier === 'boss' ? 0.003 : 0.0018, friction: 0.7, restitution: 0.25
        });
        var obj = { body: body, r: r, tier: tier, hp: hp, maxHp: hp, dead: false, bobPhase: i * 1.4, blinkTimer: 1.5 + i * 0.9, hurtTimer: 0, panic: 0 };
        body.eaaMeta = { kind: 'imp', ref: obj };
        M.Sleeping.set(body, true);
        M.World.add(world, body);
        return obj;
      });

      // Interactive Bouncy Mushroom Trampolines!
      bumpers = (lv.bumpers || []).map(function (bm) {
        var my = GROUND_Y - bm.y;
        var body = M.Bodies.circle(bm.x, my, bm.r || 34, { isStatic: true, restitution: 1.1 });
        var obj = { body: body, x: bm.x, y: my, r: bm.r || 34, squash: 0 };
        body.eaaMeta = { kind: 'bumper', ref: obj };
        M.World.add(world, body);
        return obj;
      });

      // Swinging Chain Wrecking-Ball Pendulums (Real Matter.Constraint!)
      pendulums = (lv.pendulums || []).map(function (pd) {
        var ax = pd.ax, ay = GROUND_Y - pd.ay;
        var bx = ax - 24, by = ay + pd.len;
        var ball = M.Bodies.circle(bx, by, pd.r || 30, { density: 0.008, restitution: 0.55, frictionAir: 0.004 });
        var chain = M.Constraint.create({
          pointA: { x: ax, y: ay },
          bodyB: ball,
          length: pd.len,
          stiffness: 0.92
        });
        var obj = { ax: ax, ay: ay, body: ball, r: pd.r || 30, chain: chain };
        ball.eaaMeta = { kind: 'pendulum', ref: obj };
        M.World.add(world, [ball, chain]);
        return obj;
      });

      projs = []; particles = []; debris = []; scorches = []; explosions = []; feathers = []; popups = []; trail = []; prevTrail = []; shockwaves = []; ribbon = [];
      dragging = false; panning = false; sloMoTimer = 0;
      pullX = SLING_X; pullY = SLING_Y;
      bandX = SLING_X; bandY = SLING_Y; bandVx = 0; bandVy = 0;
      shotInFlight = false; settleTimer = 0; flightTimer = 0; powerUsed = false; shotsFired = 0; levelClearedSent = false;
      camX = keepRaceSnapshots ? 0 : maxCamX();
      camTargetX = keepRaceSnapshots ? 0 : maxCamX();
      previewTimer = keepRaceSnapshots ? 0 : 1.1;
      camZoomTarget = 1;
      triggerLeapToSling();
      if (raceMode) showRealmBanner(activeHeroIdx);
      if (cb.onTargetsChange) cb.onTargetsChange(aliveImpsCount(), teamTotalImps || imps.length);
      if (cb.onWindChange) cb.onWindChange(stageWind);
      if (cb.onRaceUpdate) cb.onRaceUpdate(getTeamRaceSummary());
    }

    function triggerMonsterPower() {
      if (!shotInFlight || powerUsed || !projs.length) return;
      var p = projs[0];
      if (!p || p.dead || p.hitCount > 0) return;
      powerUsed = true;
      var role = activeRoleObj();
      SlingAudio.power(role.key);
      shake = Math.min(18, shake + 7);
      var pos = p.body.position, vel = p.body.velocity;

      if (role.key === 'pink') {
        M.Body.setVelocity(p.body, { x: vel.x * 1.55, y: Math.min(vel.y * 0.45, 1.5) });
        p.powerBoost = 2.1; p.fireTrail = true; p.squash = 0.45;
        spawnExplosionVfx(pos.x, pos.y, 175);
        shockwaves.push({ x: pos.x, y: pos.y, r: 12, maxR: 120, life: 0.35, color: '#FF5FA2' });
        emitParticles(pos.x, pos.y, '#FF8C42', 22, 340, 'star');
        addPopup(pos.x, pos.y - 42, 'FIRE DASH!', '#FF5FA2');
      } else if (role.key === 'blue') {
        var spd = Math.hypot(vel.x, vel.y), ang = Math.atan2(vel.y, vel.x);
        [-0.22, 0.22].forEach(function (da) {
          var b2 = M.Bodies.circle(pos.x, pos.y, 21, { density: 0.0038, restitution: 0.35, friction: 0.4 });
          var p2 = { body: b2, r: 21, heroId: p.heroId, studentId: p.studentId, hitCount: 0, dead: false, powerBoost: 1.25, fireTrail: false, meteorSlam: false, isEgg: false, squash: 0.3 };
          b2.eaaMeta = { kind: 'proj', ref: p2 };
          M.Body.setVelocity(b2, { x: Math.cos(ang + da) * spd * 1.04, y: Math.sin(ang + da) * spd * 1.04 });
          M.World.add(world, b2);
          projs.push(p2);
        });
        shockwaves.push({ x: pos.x, y: pos.y, r: 12, maxR: 115, life: 0.35, color: '#4F9DFF' });
        emitParticles(pos.x, pos.y, '#7CE8FF', 22, 290, 'star');
        addPopup(pos.x, pos.y - 42, 'TRIPLE SPLIT!', '#4F9DFF');
      } else if (role.key === 'yellow') {
        var eggB = M.Bodies.circle(pos.x, pos.y + 18, 19, { density: 0.006, restitution: 0.2 });
        var eggP = { body: eggB, r: 19, heroId: 'egg', hitCount: 0, dead: false, powerBoost: 1.5, fireTrail: false, meteorSlam: false, isEgg: true, squash: 0 };
        eggB.eaaMeta = { kind: 'proj', ref: eggP };
        M.Body.setVelocity(eggB, { x: vel.x * 0.12, y: 13 });
        M.World.add(world, eggB);
        projs.push(eggP);
        M.Body.setVelocity(p.body, { x: vel.x * 1.1, y: -10 });
        shockwaves.push({ x: pos.x, y: pos.y, r: 10, maxR: 100, life: 0.35, color: '#FFB320' });
        emitParticles(pos.x, pos.y, '#FFD24C', 20, 290, 'star');
        addPopup(pos.x, pos.y - 42, 'SPARK BOMB!', '#FFB320');
      } else if (role.key === 'green') {
        M.Body.scale(p.body, 1.55, 1.55);
        p.r = 39; M.Body.setDensity(p.body, 0.009);
        M.Body.setVelocity(p.body, { x: vel.x * 0.2, y: 16 });
        p.powerBoost = 2.4; p.meteorSlam = true; p.squash = 0.4;
        spawnExplosionVfx(pos.x, pos.y, 190);
        shockwaves.push({ x: pos.x, y: pos.y, r: 14, maxR: 130, life: 0.35, color: '#2FC58A' });
        emitParticles(pos.x, pos.y, '#7CF29C', 22, 330, 'star');
        addPopup(pos.x, pos.y - 48, 'METEOR SLAM!', '#2FC58A');
      }
    }

    function launchProjectile() {
      var dx = SLING_X - pullX, dy = SLING_Y - pullY;
      if (Math.hypot(dx, dy) < 18) { pullX = SLING_X; pullY = SLING_Y; camZoomTarget = 1; return; }
      if (trail.length > 3) prevTrail = trail.map(function (t) { return { x: t.x, y: t.y }; });
      trail = []; ribbon = [];
      var hero = HEROES()[activeHeroIdx];
      var launchBoost = activeGearId() === 'wings' ? 1.10 : 1.0;
      var curRoleIdx = teamRoleIdx[activeHeroIdx % 4] % 4;
      var curStudent = activeKidForRole(activeHeroIdx, curRoleIdx);
      var b = M.Bodies.circle(pullX, pullY, 26, { density: 0.0068, restitution: 0.34, friction: 0.52, frictionAir: activeGearId() === 'wings' ? 0.0014 : 0.0025 });
      var p = { body: b, r: 26, heroId: hero.id, studentId: curStudent, hitCount: 0, dead: false, powerBoost: 1.35, fireTrail: false, meteorSlam: false, isEgg: false, squash: 0.38 };
      b.eaaMeta = { kind: 'proj', ref: p };
      M.Body.setVelocity(b, { x: dx * LAUNCH_VEL * launchBoost, y: dy * LAUNCH_VEL * launchBoost });
      M.World.add(world, b);
      projs = [p];

      // Trigger spring-damped slingshot band snap recoil!
      bandX = pullX; bandY = pullY;
      bandVx = dx * 18; bandVy = dy * 18;

      pullX = SLING_X; pullY = SLING_Y;
      shotInFlight = true; canAim = false; powerUsed = false; flightTimer = 0; settleTimer = 0;
      camZoomTarget = 0.96;
      shotsFired++; ammoLeft = Math.max(0, ammoLeft - 1);
      SlingAudio.launch();
      addPopup(SLING_X + 18, SLING_Y - 46, 'YAAH!', hero.color);
      emitParticles(SLING_X, SLING_Y, hero.aura, 12, 200, 'star');
      if (cb.onLaunch) cb.onLaunch(shotsFired, ammoLeft);
    }

    function celebrateUnusedBonus(onDone) {
      var bonusCount = Math.min(4, ammoLeft);
      if (bonusCount <= 0) { onDone(); return; }
      var fired = 0;
      var iv = setInterval(function () {
        fired++;
        var qx = SLING_X - 78 - (fired - 1) * 48;
        var qy = GROUND_Y - 28;
        SlingAudio.impPop();
        if (cb.onScore) cb.onScore(2000);
        addPopup(qx, qy - 36, '+2000 BONUS!', '#FFD24C');
        emitParticles(qx, qy, '#FFD24C', 24, 340, 'star');
        ammoLeft = Math.max(0, ammoLeft - 1);
        if (fired >= bonusCount) { clearInterval(iv); setTimeout(onDone, 650); }
      }, 320);
    }

    function getPos(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (SlingAudio && SlingAudio.unlock) SlingAudio.unlock();
      if (shotInFlight) { triggerMonsterPower(); return; }
      var pt = getPos(e), wp = screenToWorld(pt.x, pt.y);
      pointerWorldX = wp.x; pointerWorldY = wp.y;
      if (canAim && !leapAnim.active && (Math.hypot(wp.x - SLING_X, wp.y - SLING_Y) < 220 || (camX < 80 && pt.x < W * 0.42))) {
        dragging = true; previewTimer = 0; camTargetX = 0; camZoomTarget = 1.06;
        updatePull(wp.x, wp.y);
        canvas.setPointerCapture(e.pointerId);
      } else {
        panning = true;
        previewTimer = 0;
        panStartX = pt.x;
        panStartCam = camX;
        canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      var pt = getPos(e), wp = screenToWorld(pt.x, pt.y);
      pointerWorldX = wp.x; pointerWorldY = wp.y;
      if (dragging) {
        updatePull(wp.x, wp.y);
      } else if (panning) {
        var delta = (panStartX - pt.x) / scale;
        camTargetX = Math.max(0, Math.min(maxCamX(), panStartCam + delta));
        camX = camTargetX;
      }
    });
    canvas.addEventListener('pointerup', function () {
      if (panning) { panning = false; return; }
      if (!dragging) return;
      dragging = false;
      launchProjectile();
    });

    function updatePull(wx, wy) {
      var dx = wx - SLING_X, dy = wy - SLING_Y;
      var d = Math.hypot(dx, dy);
      if (d > MAX_PULL) { dx = dx / d * MAX_PULL; dy = dy / d * MAX_PULL; d = MAX_PULL; }
      pullX = SLING_X + dx;
      pullY = Math.min(GROUND_Y - 24, SLING_Y + dy);
      bandX = pullX; bandY = pullY;
      if (d > 85 && Math.random() < 0.35) {
        emitParticles(pullX, pullY, HEROES()[activeHeroIdx].aura, 1, 80, 'star');
      }
      SlingAudio.stretch(d / MAX_PULL);
    }

    function step(rawDt) {
      var dt = rawDt;
      if (sloMoTimer > 0) {
        sloMoTimer = Math.max(0, sloMoTimer - rawDt);
        dt = rawDt * 0.34;
      }
      timeSec += dt;
      if (hitStopMs > 0) { hitStopMs = Math.max(0, hitStopMs - rawDt * 1000); return; }
      bumpers.forEach(function (bm) { if (bm.squash > 0) bm.squash = Math.max(0, bm.squash - rawDt * 2.5); });

      flagPhase += dt * (2.6 + Math.abs(stageWind) * 2.5);
      if (cheerTimer > 0) cheerTimer = Math.max(0, cheerTimer - dt);
      heroBlinkTimer -= dt;
      if (heroBlinkTimer < -0.14) heroBlinkTimer = 2.0 + Math.random() * 2.4;

      // Slingshot band elastic recoil spring!
      if (!dragging) {
        var fx = (SLING_X - bandX) * 260;
        var fy = (SLING_Y - bandY) * 260;
        bandVx = (bandVx + fx * dt) * Math.pow(0.06, dt);
        bandVy = (bandVy + fy * dt) * Math.pow(0.06, dt);
        bandX += bandVx * dt;
        bandY += bandVy * dt;
      }

      // Leap-into-slingshot arc!
      if (leapAnim.active) {
        leapAnim.t += dt;
        if (leapAnim.t >= leapAnim.dur) {
          leapAnim.active = false;
          emitParticles(SLING_X, SLING_Y, '#FFF3D6', 6, 95, 'star');
        }
      }

      // Ambient birds, motes, wind leaves & TNT fuse sparks!
      skyBirds.forEach(function (bd) {
        bd.x += bd.spd * dt;
        bd.ph += dt * 7.5;
        if (bd.x > WORLD_W + 80) bd.x = -80;
      });
      motes.forEach(function (m) {
        m.ph += dt * 1.6; m.y -= 10 * dt;
        if (m.y < 40) { m.y = GROUND_Y - 60; m.x = Math.random() * WORLD_W; }
      });
      if (Math.abs(stageWind) > 0.2) {
        windLeaves.forEach(function (lf) {
          lf.x += stageWind * 75 * dt; lf.ph += dt * 4; lf.y += Math.sin(lf.ph) * 28 * dt;
          if (lf.x > WORLD_W + 40) lf.x = -40;
          if (lf.x < -40) lf.x = WORLD_W + 40;
        });
      }

      // Continuous sizzling sparks on TNT barrels!
      blocks.forEach(function (b) {
        if (b.dead) return;
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
        if (b.mat === 'tnt' && Math.random() < 0.28) {
          emitParticles(b.body.position.x, b.body.position.y - b.h * 0.62, Math.random() < 0.5 ? '#FFD24C' : '#FF6B35', 1, 75, 'star');
        }
      });

      // Flying projectiles: wind, ribbon wake, squash recovery
      var leadProjPos = null;
      projs.forEach(function (p, idx) {
        if (p.dead) return;
        if (idx === 0) leadProjPos = p.body.position;
        if (p.squash > 0) p.squash = Math.max(0, p.squash - dt * 2.4);
        if (p.hitCount === 0 && Math.abs(stageWind) > 0.1) {
          M.Body.applyForce(p.body, p.body.position, { x: stageWind * 0.00052, y: 0 });
        }
        if (idx === 0 && flightTimer < 3.4) {
          ribbon.push({ x: p.body.position.x, y: p.body.position.y, life: 0.45 });
          if (Math.random() < 0.55) {
            trail.push({ x: p.body.position.x, y: p.body.position.y, r: p.fireTrail ? 6.5 : 4.2, color: p.fireTrail ? '#FF8C42' : '#FFFFFF' });
          }
        }
        if (p.fireTrail && Math.random() < 0.75) {
          emitParticles(p.body.position.x, p.body.position.y, '#FF8C42', 1, 95, 'star');
        }
      });

      M.Engine.update(mEngine, Math.min(dt * 1000, 16.67));

      var anyMoving = false;
      projs.forEach(function (p) {
        if (p.dead) return;
        var pos = p.body.position;
        if (pos.x > WORLD_W + 280 || pos.x < -220 || pos.y > GROUND_Y + 200) {
          p.dead = true; M.World.remove(world, p.body); return;
        }
        if (Math.hypot(p.body.velocity.x, p.body.velocity.y) > 0.55) anyMoving = true;
      });
      blocks.forEach(function (b) {
        if (!b.dead && !b.body.isSleeping && Math.hypot(b.body.velocity.x, b.body.velocity.y) > 0.45) anyMoving = true;
      });
      imps.forEach(function (m) {
        if (m.dead) return;
        m.bobPhase += dt * 4.2;
        m.blinkTimer -= dt;
        if (m.blinkTimer < -0.14) m.blinkTimer = 1.8 + Math.random() * 2.2;
        if (m.hurtTimer > 0) m.hurtTimer = Math.max(0, m.hurtTimer - dt);
        // Live panic when aiming at max pull, projectile approaching, or tower waking!
        var danger = !m.body.isSleeping || (dragging && Math.hypot(SLING_X - pullX, SLING_Y - pullY) > 75);
        if (leadProjPos && Math.hypot(leadProjPos.x - m.body.position.x, leadProjPos.y - m.body.position.y) < 420) danger = true;
        var prevPanic = m.panic;
        m.panic += ((danger ? 1 : 0) - m.panic) * Math.min(1, dt * 10);
        // Spontaneous comic chatter so the castle feels ALIVE!
        if (prevPanic < 0.4 && m.panic >= 0.4 && Math.random() < 0.45) {
          addPopup(m.body.position.x, m.body.position.y - m.r - 16, Math.random() < 0.5 ? 'EEK!' : 'NOOO!', '#7CE8FF');
          if (SlingAudio && SlingAudio.impSqueak) SlingAudio.impSqueak();
        } else if (!danger && Math.random() < dt * 0.16) {
          addPopup(m.body.position.x, m.body.position.y - m.r - 14, Math.random() < 0.5 ? 'HEHE!' : '♪', '#FFF3B0');
        }
        if (m.body.position.x > WORLD_W + 150 || m.body.position.x < -120) { damageImp(m, 999); return; }
        if (!m.body.isSleeping && Math.hypot(m.body.velocity.x, m.body.velocity.y) > 0.45) anyMoving = true;
      });

      // Smooth dynamic camera pan + zoom!
      camZoom += (camZoomTarget - camZoom) * Math.min(1, dt * 4.5);
      scale = baseScale * camZoom;
      if (previewTimer > 0) {
        previewTimer -= dt;
        if (previewTimer <= 0) camTargetX = 0;
      } else if (shotInFlight && leadProjPos) {
        camTargetX = Math.max(0, Math.min(maxCamX(), leadProjPos.x - (W / scale) * 0.36));
      } else if (!dragging && !panning) {
        camZoomTarget = 1;
      }
      camX += (camTargetX - camX) * Math.min(1, dt * 4.8);
      if (shake > 0) shake = Math.max(0, shake - dt * 42);

      for (var dIdx = debris.length - 1; dIdx >= 0; dIdx--) {
        var db = debris[dIdx];
        db.vy += 880 * dt;
        db.x += db.vx * dt; db.y += db.vy * dt; db.rot += db.vrot * dt;
        if (db.y > GROUND_Y - 6) {
          db.y = GROUND_Y - 6;
          if (Math.abs(db.vy) > 150) emitParticles(db.x, GROUND_Y - 4, db.mat === 'stone' ? '#A8A39B' : '#D9BD8E', 3, 75, 'smoke');
          db.vy *= -0.36; db.vx *= 0.66; db.vrot *= 0.6;
        }
        db.life -= dt;
        if (db.life <= 0) debris.splice(dIdx, 1);
      }
      for (var exIdx = explosions.length - 1; exIdx >= 0; exIdx--) {
        explosions[exIdx].t += rawDt;
        if (explosions[exIdx].t >= explosions[exIdx].dur) explosions.splice(exIdx, 1);
      }
      for (var scIdx = scorches.length - 1; scIdx >= 0; scIdx--) {
        scorches[scIdx].life -= dt * 0.05;
        if (scorches[scIdx].life <= 0) scorches.splice(scIdx, 1);
      }
      for (var fIdx = feathers.length - 1; fIdx >= 0; fIdx--) {
        var ft = feathers[fIdx];
        ft.ph += dt * 7;
        ft.vx *= Math.pow(0.18, dt);
        ft.vy = Math.min(72, ft.vy + 160 * dt);
        ft.x += (ft.vx + Math.sin(ft.ph) * 48) * dt;
        ft.y += ft.vy * dt;
        ft.rot = Math.sin(ft.ph) * 0.7;
        ft.life -= dt;
        if (ft.life <= 0 || ft.y > GROUND_Y) feathers.splice(fIdx, 1);
      }

      for (var k = particles.length - 1; k >= 0; k--) {
        var pt = particles[k];
        pt.vy += (pt.kind === 'smoke' ? -120 : 620) * dt;
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += pt.vrot * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(k, 1);
      }
      for (var rIdx = ribbon.length - 1; rIdx >= 0; rIdx--) {
        ribbon[rIdx].life -= dt;
        if (ribbon[rIdx].life <= 0) ribbon.splice(rIdx, 1);
      }
      for (var pIdx = popups.length - 1; pIdx >= 0; pIdx--) {
        popups[pIdx].y -= 44 * dt;
        popups[pIdx].sc += (1 - popups[pIdx].sc) * Math.min(1, dt * 10);
        popups[pIdx].life -= dt * 0.85;
        if (popups[pIdx].life <= 0) popups.splice(pIdx, 1);
      }
      for (var sIdx = shockwaves.length - 1; sIdx >= 0; sIdx--) {
        var sw = shockwaves[sIdx];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 11);
        sw.life -= dt;
        if (sw.life <= 0) shockwaves.splice(sIdx, 1);
      }

      if (realmBanner.life > 0) realmBanner.life = Math.max(0, realmBanner.life - rawDt);

      if (shotInFlight) {
        flightTimer += dt;
        if (!anyMoving) settleTimer += dt; else settleTimer = 0;
        if (settleTimer > 0.9 || flightTimer > 6.8) {
          shotInFlight = false;
          camZoomTarget = 1;
          camTargetX = 0;
          projs.forEach(function (p) { if (!p.dead) M.World.remove(world, p.body); });
          projs = [];
          if (cb.onRaceUpdate) cb.onRaceUpdate(getTeamRaceSummary());
          if (aliveImpsCount() === 0 && !levelClearedSent) {
            levelClearedSent = true;
            celebrateUnusedBonus(function () { if (cb.onLevelClear) cb.onLevelClear(shotsFired, activeHeroIdx); });
          } else {
            // Rotate to the next hero role inside this team for their next turn!
            teamRoleIdx[activeHeroIdx % 4] = (teamRoleIdx[activeHeroIdx % 4] + 1) % 4;
            if (!raceMode) triggerLeapToSling();
            if (cb.onTurnEnd) cb.onTurnEnd();
          }
        }
      }
    }

    /* ---- 2.5D Studio Rendering ---- */
    function drawBg() {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#6BC3FF'); g.addColorStop(0.65, '#C8ECFF'); g.addColorStop(1, '#77C052');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (bgImg.complete && bgImg.naturalWidth > 0) {
        var parX = -camX * scale * 0.25;
        var drawW = Math.max(W * 1.25, H * (bgImg.naturalWidth / bgImg.naturalHeight));
        var drawH = drawW * (bgImg.naturalHeight / bgImg.naturalWidth);
        ctx.drawImage(bgImg, parX, H - drawH, drawW, drawH);
      }

      // Team Realm subtle sky glow in 4-Team Independent Fortress Race!
      if (raceMode) {
        var rm = TEAM_REALMS[activeHeroIdx % TEAM_REALMS.length];
        ctx.fillStyle = rm.tint;
        ctx.fillRect(0, 0, W, H * 0.65);
      }

      // Soft sunlit diagonal god-rays drifting gently across sky
      ctx.save();
      var rayShift = Math.sin(timeSec * 0.4) * 28;
      var rg = ctx.createLinearGradient(W * 0.72 + rayShift, 0, W * 0.32 + rayShift, H * 0.8);
      rg.addColorStop(0, 'rgba(255, 246, 200, 0.16)');
      rg.addColorStop(1, 'rgba(255, 246, 200, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(W * 0.62 + rayShift, 0); ctx.lineTo(W * 0.88 + rayShift, 0);
      ctx.lineTo(W * 0.46 + rayShift, H); ctx.lineTo(W * 0.16 + rayShift, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Flapping distant sky birds!
      ctx.save();
      ctx.strokeStyle = 'rgba(60, 82, 110, 0.55)';
      ctx.lineWidth = 2 * scale;
      ctx.lineCap = 'round';
      skyBirds.forEach(function (bd) {
        var sp = worldToScreen(bd.x, bd.y);
        var flap = Math.sin(bd.ph) * bd.sz * 0.7 * scale;
        var w = bd.sz * scale;
        ctx.beginPath();
        ctx.moveTo(sp.x - w, sp.y - flap);
        ctx.quadraticCurveTo(sp.x - w * 0.4, sp.y - w * 0.45, sp.x, sp.y);
        ctx.quadraticCurveTo(sp.x + w * 0.4, sp.y - w * 0.45, sp.x + w, sp.y - flap);
        ctx.stroke();
      });
      ctx.restore();

      // Golden floating lantern motes
      motes.forEach(function (m) {
        var sp = worldToScreen(m.x + Math.sin(m.ph) * 18, m.y);
        ctx.fillStyle = 'rgba(255, 232, 150, ' + (0.28 + Math.sin(m.ph) * 0.2) + ')';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, m.r * scale, 0, Math.PI * 2); ctx.fill();
      });

      // Wind streaks & leaves
      if (Math.abs(stageWind) > 0.2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.lineWidth = 2 * scale;
        windLeaves.forEach(function (lf) {
          var sp = worldToScreen(lf.x, lf.y);
          ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x - stageWind * 15 * scale, sp.y); ctx.stroke();
          ctx.fillStyle = '#89D866';
          ctx.beginPath(); ctx.ellipse(sp.x, sp.y, lf.sz * scale, lf.sz * 0.5 * scale, lf.ph, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }

      // Swaying mid-ground grass tufts & wildflowers right along the meadow edge!
      grassTufts.forEach(function (gt) {
        var sp = worldToScreen(gt.x, GROUND_Y);
        var sway = Math.sin(timeSec * 2.4 + gt.ph) * (3 + Math.abs(stageWind) * 2.5) * scale;
        ctx.strokeStyle = '#5BB33F';
        ctx.lineWidth = 3 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y + 2);
        ctx.quadraticCurveTo(sp.x + sway * 0.5, sp.y - gt.h * 0.5 * scale, sp.x + sway, sp.y - gt.h * scale);
        ctx.stroke();
        if (gt.flower) {
          ctx.fillStyle = gt.flower;
          ctx.beginPath(); ctx.arc(sp.x + sway, sp.y - gt.h * scale, 3.2 * scale, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Rich layered ground + soil pebbles + contact shadow under fortress!
      var grassGrad = ctx.createLinearGradient(0, groundScreenY, 0, H);
      grassGrad.addColorStop(0, '#6BC24A');
      grassGrad.addColorStop(0.18, '#468E32');
      grassGrad.addColorStop(0.24, '#8A5C35');
      grassGrad.addColorStop(0.65, '#6B4423');
      grassGrad.addColorStop(1, '#4A2E16');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, groundScreenY, W, H - groundScreenY);

      // Sunlit grass top bevel
      ctx.fillStyle = '#9CE678';
      ctx.fillRect(0, groundScreenY - 3, W, 6);

      // Ground Ambient Occlusion shadows beneath blocks & imps!
      ctx.save();
      ctx.fillStyle = 'rgba(20, 42, 14, 0.26)';
      blocks.forEach(function (b) {
        if (b.dead) return;
        var pos = b.body.position;
        if (GROUND_Y - pos.y < 140) {
          var sp = worldToScreen(pos.x, GROUND_Y);
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 3 * scale, Math.max(18, b.w * 0.55) * scale, 5.5 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.restore();
    }

    function drawForegroundParallax() {
      // Fast-moving sunlit foreground silhouettes at very bottom edge for 2.5D depth!
      ctx.save();
      fgBushes.forEach(function (fb) {
        var sx = (fb.x - camX * 1.32) * scale;
        var sy = H + 8 * scale;
        var sway = Math.sin(timeSec * 1.8 + fb.ph) * 4 * scale;
        ctx.fillStyle = 'rgba(38, 78, 28, 0.55)';
        ctx.beginPath();
        ctx.arc(sx + sway, sy, fb.r * scale, Math.PI, Math.PI * 2);
        ctx.arc(sx + fb.r * 0.65 * scale + sway, sy + 4, fb.r * 0.72 * scale, Math.PI, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    function drawWindFlag() {
      var base = worldToScreen(SLING_X + 115, GROUND_Y);
      ctx.save();
      // Wooden post with sunlit highlight
      ctx.strokeStyle = '#5B381B';
      ctx.lineWidth = 7 * scale; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(base.x, base.y - 86 * scale); ctx.stroke();
      ctx.fillStyle = '#FFD24C';
      ctx.beginPath(); ctx.arc(base.x, base.y - 88 * scale, 5 * scale, 0, Math.PI * 2); ctx.fill();

      var dir = stageWind === 0 ? 1 : (stageWind > 0 ? 1 : -1);
      var len = (24 + Math.abs(stageWind) * 15) * scale;
      var wave = Math.sin(flagPhase) * (3 + Math.abs(stageWind) * 2.8) * scale;
      var flagCol = raceMode ? TEAM_REALMS[activeHeroIdx % TEAM_REALMS.length].flag : (Math.abs(stageWind) > 0.2 ? '#FF5FA2' : '#F4B860');
      ctx.fillStyle = flagCol;
      ctx.strokeStyle = '#3B2A1A';
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - 84 * scale);
      ctx.quadraticCurveTo(base.x + dir * len * 0.5, base.y - 78 * scale + wave, base.x + dir * len, base.y - 73 * scale - wave * 0.6);
      ctx.lineTo(base.x, base.y - 58 * scale);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    function drawWaitingQueue() {
      var heroes = HEROES();
      var showCount = Math.min(3, Math.max(0, ammoLeft - 1));
      var leadPos = (projs.length && !projs[0].dead) ? projs[0].body.position : null;
      var curTeam = heroes[activeHeroIdx % heroes.length];
      var curRole = teamRoleIdx[activeHeroIdx % 4] % 4;
      for (var i = 0; i < showCount; i++) {
        // In 4-Team Race, show THIS team's other 3 superhero teammates cheering on the grass!
        var h = raceMode ? curTeam : heroes[(activeHeroIdx + i + 1) % heroes.length];
        var mateSid = raceMode ? activeKidForRole(activeHeroIdx, (curRole + i + 1) % 4) : h.studentId;
        var qx = SLING_X - 86 - i * 68;
        var qy = GROUND_Y - 28;
        var lookTargetX = leadPos ? leadPos.x : SLING_X + 220;
        var lookTargetY = leadPos ? leadPos.y : SLING_Y;
        var dlx = (lookTargetX - qx) / 300, dly = (lookTargetY - qy) / 300;
        drawHeroSprite(qx, qy, 24, h.id, 0, null, 1, 1, false, {
          state: cheerTimer > 0 ? 'cheer' : 'queue',
          studentId: mateSid,
          shopGear: activeGearId(),
          lookX: dlx, lookY: dly, phase: i * 1.9, blink: ((timeSec + i * 1.1) % 3.4) < 0.16
        });
      }
    }

    function drawSlingshotBack() {
      var base = worldToScreen(SLING_X, GROUND_Y);
      var fork = worldToScreen(SLING_X, SLING_Y);
      var pouch = worldToScreen(dragging ? pullX : bandX, dragging ? pullY : bandY);
      ctx.save();

      // High-Res 3D Pixar Carved Oak Slingshot on Mossy Stone Base (ZERO drawn wooden sticks!)
      var slingImg = root.SlingAnimator && root.SlingAnimator.props && root.SlingAnimator.props.slingshot;
      if (slingImg && root.SlingAnimator.ready(slingImg)) {
        var sh = 188 * scale;
        var sw = sh * (slingImg.naturalWidth / slingImg.naturalHeight);
        ctx.shadowColor = 'rgba(0,0,0,0.30)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(slingImg, base.x - sw * 0.5, base.y - sh * 0.94, sw, sh);
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      }

      // Dynamic elastic back leather strap stretching from right carved wooden horn to pouch
      ctx.strokeStyle = '#3B1E0B'; ctx.lineWidth = 8.5 * scale; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fork.x + 28 * scale, fork.y - 6 * scale); ctx.lineTo(pouch.x, pouch.y); ctx.stroke();

      // Leather pouch cradled behind hero
      if (canAim || dragging) {
        ctx.fillStyle = '#5B2D14'; ctx.strokeStyle = '#2F1507'; ctx.lineWidth = 2.5 * scale;
        ctx.beginPath(); ctx.arc(pouch.x - 10 * scale, pouch.y + 2 * scale, 16 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    function drawSlingshotFront() {
      var fork = worldToScreen(SLING_X, SLING_Y);
      var pouch = worldToScreen(dragging ? pullX : bandX, dragging ? pullY : bandY);
      ctx.save();
      // Dynamic elastic front leather strap stretching from left carved wooden horn to pouch
      ctx.strokeStyle = '#6A3818'; ctx.lineWidth = 8.5 * scale; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fork.x - 28 * scale, fork.y - 6 * scale); ctx.lineTo(pouch.x - 10 * scale, pouch.y + 2 * scale); ctx.stroke();
      ctx.restore();
    }

    function drawAimDots() {
      if (!dragging) return;
      var dx = SLING_X - pullX, dy = SLING_Y - pullY;
      if (Math.hypot(dx, dy) < 18) return;
      var vx = dx * LAUNCH_VEL, vy = dy * LAUNCH_VEL;
      var x = pullX, y = pullY;
      ctx.save();
      // Skill-based short aiming arc (only first 7 fading dots out of slingshot — never spoils exact castle impact!)
      for (var stepI = 1; stepI <= 21; stepI++) {
        vx += stageWind * 0.008; vy += 0.161; x += vx; y += vy;
        if (y > GROUND_Y - 8) break;
        if (stepI % 3 === 0) {
          var sp = worldToScreen(x, y);
          var alpha = Math.max(0.08, (1 - stepI / 23) * 0.88);
          ctx.fillStyle = stepI % 6 === 0 ? 'rgba(255,215,90,' + alpha + ')' : 'rgba(255,255,255,' + alpha + ')';
          ctx.strokeStyle = 'rgba(43, 29, 64, ' + (alpha * 0.45) + ')';
          ctx.lineWidth = 1.6 * scale;
          ctx.beginPath(); ctx.arc(sp.x, sp.y, (6.2 - stepI * 0.18) * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawHeroSprite(wx, wy, r, heroId, angle, glowColor, sx, sy, isFlying, rigExtra) {
      var sp = worldToScreen(wx, wy);
      var rad = r * scale;
      var heroes = HEROES();
      var heroObj = heroes[0];
      for (var hi = 0; hi < heroes.length; hi++) {
        if (heroes[hi].id === heroId) { heroObj = heroes[hi]; break; }
      }
      var ex = rigExtra || {};
      if (squadKey === 'kids' && root.SlingAnimator && root.SlingAnimator.drawKidHeroRig) {
        root.SlingAnimator.drawKidHeroRig(ctx, {
          x: sp.x, y: sp.y, r: rad * 1.08, heroId: heroId,
          studentId: ex.studentId || heroObj.studentId, color: heroObj.color, aura: heroObj.aura,
          shopGear: ex.shopGear != null ? ex.shopGear : activeGearId(),
          angle: angle || 0, time: timeSec, wind: stageWind,
          state: ex.state || (isFlying ? 'fly' : 'idle'),
          pullRatio: ex.pullRatio || 0,
          velX: ex.velX || 0, velY: ex.velY || 0,
          squash: ex.squash || 0,
          blink: !!ex.blink,
          phase: ex.phase || 0,
          glow: glowColor
        });
        return;
      }
      if (root.SlingAnimator && root.SlingAnimator.drawSpriteHeroRig) {
        root.SlingAnimator.drawSpriteHeroRig(ctx, {
          x: sp.x, y: sp.y, r: rad, heroId: heroId,
          img: spriteCache[squadKey + '_' + heroId],
          flyImg: spriteCache[squadKey + '_' + heroId + '_fly'],
          color: heroObj.color, aura: heroObj.aura,
          angle: angle || 0, time: timeSec,
          state: ex.state || (isFlying ? 'fly' : 'idle'),
          pullRatio: ex.pullRatio || 0,
          velX: ex.velX || 0, velY: ex.velY || 0,
          squash: ex.squash || 0,
          phase: ex.phase || 0,
          glow: glowColor
        });
        return;
      }
    }

    function drawBumpersAndPendulums() {
      var A = root.SlingAnimator;
      // 100% High-Res 3D Pixar Toadstool Mushroom Trampolines (ZERO hand-drawn ovals!)
      bumpers.forEach(function (bm) {
        var sp = worldToScreen(bm.x, bm.y);
        var rad = bm.r * scale;
        var sx = 1 + bm.squash * 0.34;
        var sy = 1 - bm.squash * 0.38;
        ctx.save();
        ctx.translate(sp.x, sp.y + rad * 0.45);
        ctx.scale(sx, sy);
        if (A && A.ready(A.props.mushroom)) {
          var mw = rad * 2.55;
          var mh = mw * (A.props.mushroom.naturalHeight / A.props.mushroom.naturalWidth);
          ctx.shadowColor = 'rgba(0,0,0,0.28)';
          ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
          ctx.drawImage(A.props.mushroom, -mw * 0.5, -mh * 0.88, mw, mh);
        }
        ctx.restore();
      });

      // Swinging Wrecking-Ball Chain Pendulums (High-Res 3D Pixar Brass-Studded Iron Ball!)
      pendulums.forEach(function (pd) {
        var anc = worldToScreen(pd.ax, pd.ay);
        var pos = worldToScreen(pd.body.position.x, pd.body.position.y);
        ctx.save();
        // Textured wood anchor pulley block using painted tex_wood.webp
        ctx.save();
        ctx.beginPath(); ctx.roundRect(anc.x - 22 * scale, anc.y - 11 * scale, 44 * scale, 22 * scale, 6 * scale);
        ctx.clip();
        if (blockTex.wood && blockTex.wood.complete && blockTex.wood.naturalWidth > 0) {
          ctx.drawImage(blockTex.wood, anc.x - 22 * scale, anc.y - 11 * scale, 44 * scale, 22 * scale);
        }
        ctx.restore();
        ctx.strokeStyle = '#3B200A'; ctx.lineWidth = 2.4 * scale;
        ctx.beginPath(); ctx.roundRect(anc.x - 22 * scale, anc.y - 11 * scale, 44 * scale, 22 * scale, 6 * scale); ctx.stroke();

        // Linked forged metallic chain rings
        var links = 7;
        ctx.strokeStyle = '#4B4F59'; ctx.lineWidth = 4 * scale;
        for (var li = 0; li <= links; li++) {
          var t = li / links;
          var lx = anc.x + (pos.x - anc.x) * t;
          var ly = anc.y + (pos.y - anc.y) * t;
          ctx.beginPath(); ctx.arc(lx, ly, 4.5 * scale, 0, Math.PI * 2); ctx.stroke();
        }
        // High-Res 3D Pixar Iron Wrecking Ball!
        var rad = pd.r * scale;
        if (A && A.ready(A.props.wreckball)) {
          var bw = rad * 2.15;
          var bh = bw * (A.props.wreckball.naturalHeight / A.props.wreckball.naturalWidth);
          ctx.shadowColor = 'rgba(0,0,0,0.34)';
          ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
          ctx.drawImage(A.props.wreckball, pos.x - bw * 0.5, pos.y - bh * 0.58, bw, bh);
        }
        ctx.restore();
      });
    }

    function drawBlock(b) {
      var pos = b.body.position;
      var sp = worldToScreen(pos.x, pos.y);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(b.body.angle);

      if (b.mat === 'boulder') {
        var rad = b.r * scale;
        var A = root.SlingAnimator;
        if (A && A.ready(A.props.boulder)) {
          var sz = rad * 2.12;
          ctx.shadowColor = 'rgba(0,0,0,0.30)';
          ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
          ctx.drawImage(A.props.boulder, -sz * 0.5, -sz * 0.5, sz, sz);
        }
        ctx.restore();
        return;
      }

      var bw = b.w * scale, bh = b.h * scale;
      var depth = 5 * scale;

      // 2.5D Dark Extruded Side/Bottom Bevel!
      ctx.fillStyle = b.mat === 'glass' ? 'rgba(30, 120, 165, 0.55)' : (b.mat === 'stone' ? '#4C4942' : (b.mat === 'tnt' ? '#6B1018' : '#734419'));
      ctx.beginPath();
      ctx.roundRect(-bw / 2 + depth * 0.45, -bh / 2 + depth * 0.55, bw, bh, 5 * scale);
      ctx.fill();

      // Main painted Pixar block texture clipped inside 2.5D rounded plank!
      var tex = blockTex[b.mat];
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5 * scale);
      ctx.clip();
      if (tex && tex.complete && tex.naturalWidth > 0) {
        if (b.mat === 'tnt') {
          ctx.drawImage(tex, -bw / 2, -bh / 2, bw, bh);
        } else {
          // Draw rotated if tall vertical column so wood grain runs along length!
          if (bh > bw * 1.4) {
            ctx.rotate(Math.PI / 2);
            ctx.drawImage(tex, -bh / 2, -bw / 2, bh, bw);
            ctx.rotate(-Math.PI / 2);
          } else {
            ctx.drawImage(tex, -bw / 2, -bh / 2, bw, bh);
          }
        }
      } else {
        ctx.fillStyle = b.mat === 'glass' ? '#8BE4FF' : (b.mat === 'stone' ? '#A29E96' : (b.mat === 'tnt' ? '#DF2C3A' : '#CF8F46'));
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      }
      ctx.restore();

      // Crisp cartoon outline + sunlit rim
      ctx.strokeStyle = b.mat === 'glass' ? '#1E7CA3' : (b.mat === 'stone' ? '#3E3B35' : (b.mat === 'tnt' ? '#5E0B13' : '#5D3410'));
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5 * scale);
      ctx.stroke();

      if (b.mat === 'tnt') {
        // Sizzling curved rope fuse + live pulsing spark on top!
        ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 3 * scale;
        ctx.beginPath(); ctx.moveTo(0, -bh / 2); ctx.quadraticCurveTo(6 * scale, -bh / 2 - 11 * scale, 2 * scale, -bh / 2 - 16 * scale); ctx.stroke();
        var sparkR = (4.8 + Math.sin(timeSec * 30) * 2.2) * scale;
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath(); ctx.arc(2 * scale, -bh / 2 - 16 * scale, sparkR, 0, Math.PI * 2); ctx.fill();
      }

      if (b.flash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (b.flash * 2.5) + ')';
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      }
      if (b.mat !== 'tnt' && b.hp < b.maxHp * 0.78) {
        var severe = b.hp < b.maxHp * 0.42;
        ctx.strokeStyle = b.mat === 'glass' ? 'rgba(255,255,255,0.92)' : '#2B1B0E';
        ctx.lineWidth = (severe ? 2.8 : 1.9) * scale;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.28, -bh * 0.30); ctx.lineTo(-bw * 0.04, -bh * 0.04); ctx.lineTo(bw * 0.26, bh * 0.24);
        ctx.moveTo(-bw * 0.04, -bh * 0.04); ctx.lineTo(-bw * 0.18, bh * 0.32);
        if (severe) {
          ctx.moveTo(bw * 0.22, -bh * 0.32); ctx.lineTo(bw * 0.02, bh * 0.05); ctx.lineTo(bw * 0.30, bh * 0.02);
          ctx.moveTo(-bw * 0.32, bh * 0.08); ctx.lineTo(bw * 0.02, bh * 0.05);
        }
        ctx.stroke();
        if (severe && b.mat === 'wood') {
          // Bright exposed inner splinter highlight along severe wood fracture!
          ctx.strokeStyle = '#F7DBA7';
          ctx.lineWidth = 1.4 * scale;
          ctx.beginPath();
          ctx.moveTo(-bw * 0.26, -bh * 0.28); ctx.lineTo(-bw * 0.02, -bh * 0.02); ctx.lineTo(bw * 0.24, bh * 0.22);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawImp(m) {
      var pos = m.body.position;
      var sp = worldToScreen(pos.x, pos.y + (m.body.isSleeping ? Math.sin(m.bobPhase) * 1.8 : 0));
      var rad = m.r * scale;
      var tx = (projs.length && !projs[0].dead) ? projs[0].body.position.x : SLING_X;
      var ty = (projs.length && !projs[0].dead) ? projs[0].body.position.y : SLING_Y;
      var lx = (tx - pos.x) / 360, ly = (ty - pos.y) / 360;

      if (root.SlingAnimator) {
        root.SlingAnimator.drawImpRig(ctx, {
          x: sp.x, y: sp.y, r: rad, angle: m.body.angle, time: timeSec,
          tier: m.tier, hpRatio: m.hp / m.maxHp, panic: m.panic,
          lookX: lx, lookY: ly, blink: m.blinkTimer < 0, phase: m.bobPhase
        });
      }

      if (m.hp < m.maxHp) {
        for (var si = 0; si < 3; si++) {
          var sa = timeSec * 5 + si * 2.09;
          var sx = sp.x + Math.cos(sa) * rad * 0.85;
          var sy = sp.y - rad * 1.25 + Math.sin(sa) * rad * 0.25;
          ctx.fillStyle = '#FFD24C';
          ctx.beginPath(); ctx.arc(sx, sy, 3.8 * scale, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (m.tier === 'boss' && m.hp < m.maxHp) {
        var bw = 70 * scale, bh = 9 * scale;
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(sp.x - bw / 2, sp.y - rad * 1.72, bw, bh);
        ctx.fillStyle = '#FF5FA2';
        ctx.fillRect(sp.x - bw / 2 + 1, sp.y - rad * 1.72 + 1, (bw - 2) * Math.max(0, m.hp / m.maxHp), bh - 2);
      }
    }

    function draw() {
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      drawBg();
      drawWindFlag();

      // Ghost Trail of previous shot
      if (prevTrail.length) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        prevTrail.forEach(function (pt) {
          var sp = worldToScreen(pt.x, pt.y);
          ctx.beginPath(); ctx.arc(sp.x, sp.y, 3.2 * scale, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Smooth glowing motion ribbon behind flying hero!
      if (ribbon.length > 1) {
        var hCol = HEROES()[activeHeroIdx].aura;
        ctx.save();
        ctx.lineCap = 'round';
        for (var ri = 1; ri < ribbon.length; ri++) {
          var a = worldToScreen(ribbon[ri - 1].x, ribbon[ri - 1].y);
          var b = worldToScreen(ribbon[ri].x, ribbon[ri].y);
          ctx.strokeStyle = hCol;
          ctx.globalAlpha = Math.max(0, ribbon[ri].life * 1.2);
          ctx.lineWidth = (ri / ribbon.length) * 14 * scale;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.restore();
      }

      trail.forEach(function (t) {
        var sp = worldToScreen(t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, t.r * scale, 0, Math.PI * 2); ctx.fill();
      });

      drawWaitingQueue();
      drawSlingshotBack();
      drawAimDots();

      if (leapAnim.active) {
        var u = Math.min(1, leapAnim.t / leapAnim.dur);
        var lx = leapAnim.sx + (SLING_X - leapAnim.sx) * u;
        var ly = leapAnim.sy + (SLING_Y - leapAnim.sy) * u - Math.sin(u * Math.PI) * 115;
        drawHeroSprite(lx, ly, 26, HEROES()[activeHeroIdx].id, u * Math.PI * 2, HEROES()[activeHeroIdx].aura, 0.92, 1.08, false, {
          state: 'cheer',
          studentId: activeKidForRole(activeHeroIdx, teamRoleIdx[activeHeroIdx % 4] % 4)
        });
      } else if (canAim || dragging) {
        var pullDist = Math.hypot(SLING_X - pullX, SLING_Y - pullY);
        var pullRatio = pullDist / MAX_PULL;
        var jitter = pullRatio > 0.78 ? (Math.random() - 0.5) * 3 : 0;
        var lean = dragging ? Math.atan2(SLING_Y - pullY, SLING_X - pullX) * 0.25 : 0;
        var aimLookX = dragging ? (SLING_X - pullX) / 80 : (pointerWorldX - SLING_X) / 360;
        var aimLookY = dragging ? (SLING_Y - pullY) / 80 : (pointerWorldY - SLING_Y) / 360;
        drawHeroSprite(pullX + jitter, pullY + jitter, 27, HEROES()[activeHeroIdx].id, lean, dragging ? HEROES()[activeHeroIdx].aura : null, 1, 1, false, {
          state: dragging ? 'aim' : 'idle',
          studentId: activeKidForRole(activeHeroIdx, teamRoleIdx[activeHeroIdx % 4] % 4),
          pullRatio: pullRatio,
          lookX: aimLookX, lookY: aimLookY,
          blink: !dragging && heroBlinkTimer < 0
        });
      }
      drawSlingshotFront();

      // Persisting TNT Blast Scorch Marks on the Meadow!
      scorches.forEach(function (sc) {
        var sp = worldToScreen(sc.x, GROUND_Y);
        ctx.save();
        ctx.globalAlpha = Math.min(0.65, sc.life * 0.65);
        ctx.fillStyle = '#2B1F16';
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y + 4 * scale, sc.r * scale, 11 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      drawBumpersAndPendulums();
      blocks.forEach(function (b) { if (!b.dead) drawBlock(b); });
      imps.forEach(function (m) { if (!m.dead) drawImp(m); });

      debris.forEach(function (db) {
        var sp = worldToScreen(db.x, db.y);
        var tex = blockTex[db.mat];
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(db.rot);
        ctx.globalAlpha = Math.min(1, db.life * 1.35);
        var dw = db.w * scale, dh = db.h * scale;

        if (db.shape === 'plankHalf') {
          // Jagged broken wooden plank half with exposed bright cream heartwood fracture!
          ctx.beginPath();
          if (db.isTall) {
            var edgeY = db.side < 0 ? dh / 2 : -dh / 2;
            var outerY = -edgeY;
            ctx.moveTo(-dw / 2, outerY);
            ctx.lineTo(dw / 2, outerY);
            ctx.lineTo(dw / 2, edgeY);
            ctx.lineTo(dw * 0.16, edgeY - db.side * 7 * scale);
            ctx.lineTo(-dw * 0.15, edgeY + db.side * 5 * scale);
            ctx.lineTo(-dw / 2, edgeY);
          } else {
            var edgeX = db.side < 0 ? dw / 2 : -dw / 2;
            var outerX = -edgeX;
            ctx.moveTo(outerX, -dh / 2);
            ctx.lineTo(edgeX, -dh / 2);
            ctx.lineTo(edgeX - db.side * 8 * scale, -dh * 0.15);
            ctx.lineTo(edgeX + db.side * 6 * scale, dh * 0.18);
            ctx.lineTo(edgeX, dh / 2);
            ctx.lineTo(outerX, dh / 2);
          }
          ctx.closePath();
          ctx.save();
          ctx.clip();
          if (tex && tex.complete && tex.naturalWidth > 0) ctx.drawImage(tex, -dw / 2, -dh / 2, dw, dh);
          else { ctx.fillStyle = '#C6833A'; ctx.fillRect(-dw / 2, -dh / 2, dw, dh); }
          ctx.restore();
          ctx.strokeStyle = '#4A280E'; ctx.lineWidth = 2 * scale; ctx.stroke();
          // Exposed bright fractured heartwood rim!
          ctx.strokeStyle = '#FCE1AE'; ctx.lineWidth = 2.6 * scale;
          ctx.beginPath();
          if (db.isTall) {
            var ey = db.side < 0 ? dh / 2 : -dh / 2;
            ctx.moveTo(dw / 2, ey); ctx.lineTo(dw * 0.16, ey - db.side * 7 * scale); ctx.lineTo(-dw * 0.15, ey + db.side * 5 * scale); ctx.lineTo(-dw / 2, ey);
          } else {
            var ex = db.side < 0 ? dw / 2 : -dw / 2;
            ctx.moveTo(ex, -dh / 2); ctx.lineTo(ex - db.side * 8 * scale, -dh * 0.15); ctx.lineTo(ex + db.side * 6 * scale, dh * 0.18); ctx.lineTo(ex, dh / 2);
          }
          ctx.stroke();
        } else if (db.shape === 'splinter') {
          ctx.fillStyle = '#E8B872'; ctx.strokeStyle = '#5D3410'; ctx.lineWidth = 1.2 * scale;
          ctx.beginPath();
          ctx.moveTo(-dw / 2, 0); ctx.lineTo(0, -dh / 2); ctx.lineTo(dw / 2, 0); ctx.lineTo(0, dh / 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (db.shape === 'shard') {
          // Glittering translucent diamond glass shard with specular flash!
          var glint = 0.65 + 0.35 * Math.sin(timeSec * 22 + db.rot * 3);
          ctx.fillStyle = 'rgba(182, 242, 255, ' + glint + ')';
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6 * scale;
          ctx.beginPath();
          ctx.moveTo(0, -dh * 0.7); ctx.lineTo(dw * 0.55, 0); ctx.lineTo(0, dh * 0.7); ctx.lineTo(-dw * 0.45, dh * 0.1);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (db.shape === 'chunk') {
          ctx.beginPath();
          ctx.moveTo(-dw * 0.45, -dh * 0.3); ctx.lineTo(dw * 0.15, -dh * 0.5); ctx.lineTo(dw * 0.5, -dh * 0.05);
          ctx.lineTo(dw * 0.3, dh * 0.48); ctx.lineTo(-dw * 0.38, dh * 0.42);
          ctx.closePath();
          ctx.save(); ctx.clip();
          if (tex && tex.complete && tex.naturalWidth > 0) ctx.drawImage(tex, -dw / 2, -dh / 2, dw, dh);
          else { ctx.fillStyle = '#928E85'; ctx.fillRect(-dw / 2, -dh / 2, dw, dh); }
          ctx.restore();
          ctx.strokeStyle = '#3E3B35'; ctx.lineWidth = 1.8 * scale; ctx.stroke();
        }
        ctx.restore();
      });

      projs.forEach(function (p) {
        if (p.dead) return;
        var pos = p.body.position;
        if (p.isEgg) {
          var sp = worldToScreen(pos.x, pos.y);
          ctx.save();
          ctx.fillStyle = '#FFD24C'; ctx.strokeStyle = '#A6751B'; ctx.lineWidth = 3 * scale;
          ctx.beginPath(); ctx.ellipse(sp.x, sp.y, 15 * scale, 20 * scale, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke(); ctx.restore();
        } else {
          drawHeroSprite(pos.x, pos.y, p.r, p.heroId, p.body.angle, p.fireTrail ? '#FF8C42' : HEROES()[activeHeroIdx].aura, 1, 1, p.hitCount === 0, {
            state: p.hitCount === 0 ? 'fly' : 'dizzy',
            studentId: p.studentId,
            velX: p.body.velocity.x, velY: p.body.velocity.y,
            lookX: p.body.velocity.x / 10, lookY: p.body.velocity.y / 10,
            squash: p.squash
          });
        }
      });

      feathers.forEach(function (ft) {
        var sp = worldToScreen(ft.x, ft.y);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(ft.rot);
        ctx.globalAlpha = Math.min(1, ft.life);
        ctx.fillStyle = ft.color;
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.ellipse(0, 0, ft.len * scale, ft.len * 0.36 * scale, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // 8-Frame Pixar Movie Explosion VFX Sprite Sheet (Screen-blended!)
      if (root.SlingAnimator && root.SlingAnimator.drawExplosionVfx) {
        explosions.forEach(function (ex) {
          var sp = worldToScreen(ex.x, ex.y);
          root.SlingAnimator.drawExplosionVfx(ctx, sp.x, sp.y, ex.size * scale, ex.t / ex.dur);
        });
      }

      shockwaves.forEach(function (sw) {
        var sp = worldToScreen(sw.x, sw.y);
        ctx.save();
        ctx.strokeStyle = sw.color; ctx.globalAlpha = Math.max(0, sw.life * 2); ctx.lineWidth = 6 * scale;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sw.r * scale, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });

      particles.forEach(function (pt) {
        var sp = worldToScreen(pt.x, pt.y);
        ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(pt.rot);
        ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color;
        if (pt.kind === 'shard') {
          ctx.beginPath(); ctx.moveTo(0, -pt.size * scale); ctx.lineTo(pt.size * 0.7 * scale, pt.size * 0.6 * scale); ctx.lineTo(-pt.size * 0.7 * scale, pt.size * 0.6 * scale); ctx.closePath(); ctx.fill();
        } else if (pt.kind === 'ember') {
          ctx.shadowColor = '#FF6B35'; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(0, 0, pt.size * 0.55 * scale, 0, Math.PI * 2); ctx.fill();
        } else if (pt.kind === 'star' || pt.kind === 'smoke') {
          ctx.beginPath(); ctx.arc(0, 0, pt.size * (pt.kind === 'smoke' ? 1.15 : 0.6) * scale, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillRect(-pt.size * 0.8 * scale, -pt.size * 0.3 * scale, pt.size * 1.6 * scale, pt.size * 0.6 * scale);
        }
        ctx.restore();
      });

      popups.forEach(function (pp) {
        var sp = worldToScreen(pp.x, pp.y);
        ctx.save();
        ctx.translate(sp.x, sp.y); ctx.scale(pp.sc, pp.sc);
        ctx.globalAlpha = Math.max(0, pp.life);
        ctx.font = '900 ' + Math.round(24 * scale) + 'px Nunito, sans-serif';
        ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#2D2014';
        ctx.strokeText(pp.text, 0, 0); ctx.fillStyle = pp.color; ctx.fillText(pp.text, 0, 0);
        ctx.restore();
      });

      drawForegroundParallax();

      // Floating Team Fortress Banner on turn switch in 4-Team Race!
      if (realmBanner.life > 0) {
        var ba = Math.min(1, realmBanner.life * 2.2);
        var by = Math.max(96, H * 0.16) - (1 - ba) * 14;
        ctx.save();
        ctx.globalAlpha = ba;
        ctx.font = '900 22px Nunito, sans-serif';
        var tw = Math.max(240, ctx.measureText(realmBanner.text).width + 54);
        ctx.fillStyle = 'rgba(250, 246, 238, 0.96)';
        ctx.strokeStyle = realmBanner.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(W / 2 - tw / 2, by - 26, tw, 60, 22);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3B2A1A';
        ctx.textAlign = 'center';
        ctx.fillText(realmBanner.text, W / 2, by);
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = realmBanner.color;
        ctx.fillText(realmBanner.sub, W / 2, by + 22);
        ctx.restore();
      }

      ctx.restore();
    }

    var lastTs = performance.now();
    function loop(ts) {
      var dt = Math.min(0.033, (ts - lastTs) / 1000);
      lastTs = ts;
      step(dt);
      draw();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return {
      getHeroes: HEROES,
      getRoles: function () { return HERO_ROLES; },
      getGears: function () { return SHOP_GEARS; },
      getActiveRoleIdx: function () { return teamRoleIdx[activeHeroIdx % 4] % 4; },
      setActiveRoleIdx: function (rIdx) { teamRoleIdx[activeHeroIdx % 4] = rIdx % 4; },
      getActiveGear: function () { return teamGear[activeHeroIdx % 4] || 'none'; },
      cycleActiveGear: function () {
        var cur = teamGear[activeHeroIdx % 4] || 'none';
        var ix = 0;
        for (var gi = 0; gi < SHOP_GEARS.length; gi++) { if (SHOP_GEARS[gi].id === cur) { ix = gi; break; } }
        var next = SHOP_GEARS[(ix + 1) % SHOP_GEARS.length];
        teamGear[activeHeroIdx % 4] = next.id;
        return next;
      },
      setSquad: function (sk) { if (SQUADS[sk]) squadKey = sk; },
      setRaceMode: function (flag) { raceMode = !!flag; },
      shuffleKids: shuffleKids,
      loadLevel: loadLevel,
      switchTeamWorld: switchTeamWorld,
      getRaceSummary: getTeamRaceSummary,
      setActiveHero: function (idx) { activeHeroIdx = idx % HEROES().length; },
      setCanAim: function (flag) { canAim = !!flag; },
      peekFortress: function () { camTargetX = maxCamX(); previewTimer = 1.6; },
      triggerPower: triggerMonsterPower,
      getAliveImps: aliveImpsCount
    };
  }

  root.createSlingshotEngine = createEngine;
})(window);
