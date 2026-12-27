/*
 * Monster Café — 3D Rapier physics, spring-damper finger hand, real mixed liquid levels,
 * steam/smoke/flame/melting-ice, living guests, voice + word-builder English, and saved menu.
 */
(() => {
  'use strict';

  const Sim = typeof CafeSim !== 'undefined' ? CafeSim : (typeof require === 'function' ? require('./cafe-sim.js') : null);
  const FOODS = Sim.FOODS, FOOD_KEYS = Sim.FOOD_KEYS, GUESTS = Sim.GUESTS;
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

  const T = {
    welcome:  'Welcome to Monster Café!',
    here:     'Here you go!',
    coming:   'Coming right up!',
    mix:      'Mix, mix, mix!',
    blend:    'Into the blender!',
    heat:     'Into the hot pot!',
    cool:     'Into the ice box! Nice and cold.',
    melt:     'The ice is melting in the hot food!',
    bake:     'Into the warm oven!',
    burn:     'Oh no! Too long in the oven — it is smoky!',
    cut:      'Chop, chop!',
    stack:    'Right on top!',
    cup:      'In a cosy cup.',
    bowl:     'In a warm bowl.',
    plate:    'On the plate.',
    needFood: 'Ask your helper for some food first!',
    onMenu:   'Ooh, something on your menu looks delicious today!',
    savedMenu:'What a great dish! It is on your menu now.',
    nameIt:   'Give your dish a good name!',
    fresh:    'A clean counter! Ready to cook.',
    trySay:   'Ask the guest, ask for food, or tell the kitchen what to do.'
  };

  const lines = () => [...new Set([...Sim.lines(), ...Object.values(T)])].filter(Boolean);

  if (typeof document === 'undefined' || !document.getElementById('c')) {
    (typeof window === 'undefined' ? globalThis : window).LivingCafe = {
      lines,
      sim: Sim,
      hear: Sim.hear,
      answer: Sim.answer,
      dish: Sim.dish,
      taste: Sim.taste
    };
    return;
  }

  const $ = id => document.getElementById(id);
  const snd = LivingSound, V = THREE, RA = RAPIER;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---- Persistent progress & child's own menu in S.play.cafe ---- */
  function cafeSave() {
    const S = LivingThings.me();
    S.play = S.play || {};
    if (!S.play.cafe || typeof S.play.cafe !== 'object') {
      S.play.cafe = { at: 0, stars: {}, menu: [] };
    }
    S.play.cafe.stars = S.play.cafe.stars || {};
    S.play.cafe.menu = Array.isArray(S.play.cafe.menu) ? S.play.cafe.menu : [];
    if (typeof S.play.cafe.at !== 'number') S.play.cafe.at = 0;
    return S.play.cafe;
  }

  function recordMenuDish(name, d, g, starCount) {
    const C = cafeSave();
    const cleanName = cap((name || '').trim()).slice(0, 44);
    if (cleanName) {
      const idx = C.menu.findIndex(m => m.name.toLowerCase() === cleanName.toLowerCase());
      const entry = {
        name: cleanName,
        items: d.items.map(([k, n]) => [k, n]),
        steps: d.steps.slice(),
        colour: d.colour,
        vessel: d.vessel,
        who: g.who,
        stars: starCount
      };
      if (idx >= 0) C.menu[idx] = entry;
      else C.menu.unshift(entry);
      if (C.menu.length > 12) C.menu.length = 12;
    }
    C.stars[g.id] = Math.max(C.stars[g.id] || 0, starCount);
    const gIdx = GUESTS.indexOf(g);
    if (gIdx >= 0) C.at = Math.max(C.at || 0, Math.min(GUESTS.length - 1, gIdx + 1));
    LivingThings.me().dirty = 1;
    LivingThings.save();
  }

  /* ---- Three.js Renderer & Warm Café Lighting ---- */
  const ren = new V.WebGLRenderer({
    canvas: $('c'),
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: /[?&]test/.test(location.search)
  });
  ren.outputColorSpace = V.SRGBColorSpace;
  ren.toneMapping = V.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.1;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = V.PCFSoftShadowMap;

  const sc = new V.Scene();
  const cam = new V.PerspectiveCamera(27, 1, 0.1, 80);

  const lampLight = new V.DirectionalLight('#ffe8be', 2.45);
  lampLight.position.set(-2.5, 8.5, 8.5);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  Object.assign(lampLight.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 26 });
  lampLight.shadow.bias = -0.0008;
  lampLight.shadow.normalBias = 0.03;

  const hemiLight = new V.HemisphereLight('#cde2ff', '#8a5d3b', 0.98);
  const stoveGlow = new V.PointLight('#ff8a36', 0, 5.5);
  stoveGlow.position.set(2.3, -0.7, 0.9);
  sc.add(lampLight, hemiLight, stoveGlow);

  /* ---- Texture registry & optional #FF00FF chroma key for Part 9 sprites ---- */
  const TEX = {}, IMG = {}, texWatchers = {};

  function prepareSpriteImage(img, keyOutMagenta) {
    if (!keyOutMagenta) return img;
    try {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (!w || !h) return img;
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const cx = cv.getContext('2d');
      cx.drawImage(img, 0, 0);
      const corner = cx.getImageData(0, 0, 1, 1).data;
      if (corner[3] < 250) return img; // already cut-out transparent webp
      if (corner[0] > 200 && corner[1] < 70 && corner[2] > 200) {
        const id = cx.getImageData(0, 0, w, h), d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          if (r > 185 && g < 95 && b > 185 && r + b - g * 2 > 240) {
            d[i + 3] = 0;
          } else if (r > 165 && g < 120 && b > 165 && r + b - g * 2 > 180) {
            d[i + 3] = Math.max(0, Math.min(255, 255 - (r + b - g * 2 - 180) * 3));
          }
        }
        cx.putImageData(id, 0, 0);
        return cv;
      }
    } catch (e) {}
    return img;
  }

  function loadTex(name, src, opts = {}) {
    return new Promise(done => {
      livingPic(src, rawImg => {
        const srcImg = prepareSpriteImage(rawImg, opts.chroma);
        const t = new V.Texture(srcImg);
        t.colorSpace = V.SRGBColorSpace;
        t.anisotropy = 4;
        if (opts.repeat) t.wrapS = t.wrapT = V.RepeatWrapping;
        t.needsUpdate = true;
        TEX[name] = t;
        IMG[name] = srcImg;
        if (texWatchers[name]) {
          for (const fn of texWatchers[name]) fn(t, srcImg);
        }
        done(t);
      }, () => done(null), !!opts.first);
    });
  }

  function onTex(name, fn) {
    if (TEX[name]) fn(TEX[name], IMG[name]);
    (texWatchers[name] = texWatchers[name] || []).push(fn);
  }

  /* ---- Physics Constants (Spring Hand from blocks-phys.js — ZERO teleport/setLinvel) ---- */
  const STEP = 1 / 120;
  const GRAVITY = -18.5;
  const COUNTER_Y = -1.38;

  const HAND_K_XY = 520;
  const HAND_A_MAX = 92;
  const HAND_F_MAX = 460;
  const HAND_K_Z = 48;
  const HAND_C_Z = 11;
  const HAND_ANG_K = 14;
  const HAND_ANG_C = 2.8;

  /* Station coordinates along the wooden counter */
  const STATIONS = {
    blender: { id: 'blender', x: -3.55, y: COUNTER_Y, innerW: 0.76, floor: 0.96, wallH: 0.92, pic: 'k_blender', h: 2.0,  step: 'blend' },
    icebox:  { id: 'icebox',  x: -1.85, y: COUNTER_Y, innerW: 0.72, floor: 0.24, wallH: 1.0,  pic: 'k_icebox',  h: 1.55, step: 'cool'  },
    vessel:  { id: 'vessel',  x:  0.00, y: COUNTER_Y, innerW: 1.02, floor: 0.52, wallH: 0.36, pic: 'k_plate',   h: 0.8,  step: 'serve' },
    pot:     { id: 'pot',     x:  1.72, y: COUNTER_Y, innerW: 1.14, floor: 0.52, wallH: 0.4, pic: 'k_pot',     h: 1.15, step: 'heat'  },
    oven:    { id: 'oven',    x:  3.80, y: COUNTER_Y, innerW: 0.92, floor: 0.55, wallH: 0.75, pic: 'k_oven',    h: 1.85, step: 'bake'  }
  };

  /* A tall phone: the blender and the oven stand on two wall shelves above, so everything is big enough for a finger */
  const TALL = innerWidth / innerHeight < 0.75, SHELF = 2.25, EDGE = TALL ? 2.72 : 4.85;
  if (TALL) {
    Object.assign(STATIONS.blender, { x: -1.85, y: COUNTER_Y + SHELF });
    Object.assign(STATIONS.oven, { x: 1.85, y: COUNTER_Y + SHELF });
    STATIONS.icebox.x = -1.95; STATIONS.pot.x = 1.85; STATIONS.oven.h = 1.6; STATIONS.oven.innerW = 0.86; STATIONS.oven.floor = 0.48;
  }
  addEventListener('resize', () => { if (innerWidth / innerHeight < 0.75 !== TALL && Math.abs(innerWidth - innerHeight) > 80) location.reload(); });

  /* Where each painted thing is open: middle (x, y) and size of its opening, as parts of the picture; h = its height on the counter */
  const PIC = {
    k_blender: { x: 0.42 }, k_icebox: { x: 0.645 }, k_oven: { x: 0.63 }, k_plate: { x: 0.5, h: 0.8 },
    k_pot: { x: 0.5, y: 0.24, rx: 0.34, ry: 0.19 }, k_cup: { x: 0.375, y: 0.165, rx: 0.33, ry: 0.13, h: 1.12 }, k_bowl: { x: 0.5, y: 0.205, rx: 0.45, ry: 0.17, h: 1.1 }
  };
  function dressStation(st, name) { // the whole picture behind the food, its front part before the food
    const im = IMG[name], c = PIC[name]; if (!im) return;
    const h = c.h || st.cfg.h, w = h * im.width / im.height, x = (0.5 - c.x) * w, y = h * 0.5 - 0.05;
    [[st.picMesh, st.picMat, TEX[name]], [st.frontMesh, st.frontMat, TEX[name + '_front']]].forEach(([m, mat, t]) => {
      m.visible = !!t; if (!t) return;
      m.geometry.dispose(); m.geometry = new V.PlaneGeometry(w, h); m.position.set(x, y, 0);
      mat.map = t; mat.visible = true; mat.needsUpdate = true;
    });
    st.top = c.y ? { x: x + (c.x - 0.5) * w, y: y + (0.5 - c.y) * h, rx: c.rx * w, ry: c.ry * h } : null;
    st.fbMesh.visible = false;
  }

  let world = null, eventQueue = null;
  let bodies = [], iceCubes = [], stationObjs = {}, staticCols = [];
  let guestActors = [];
  let held = null, pullGoals = [];
  let guestIndex = 0, G = GUESTS[0], manualGuest = false;
  let dishItems = [], dishSteps = [], curDish = Sim.dish([], []);
  let askedHelpful = false, dishName = '', lastTaste = null, visitStars = [0, 0, 0];
  let activeStation = 'vessel', heatGlow = 0, blendSpin = 0;
  let mode = 'play', run = 0, rec = null;
  let view = { w: 10, h: 6, cy: 0.25, top: 3.2 };

  /* ---- HUD Toast & Guest Bubble ---- */
  function showSay(t, quiet) {
    if (!t) return;
    const el = $('say');
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(showSay.t);
    showSay.t = setTimeout(() => el.classList.remove('on'), Math.max(2500, t.length * 85));
    if (!quiet) return snd.read(t);
  }

  function showBub(t, speakIt) {
    const b = $('bub');
    if (t) b.textContent = t;
    b.classList.toggle('on', !!t);
    clearTimeout(showBub.t);
    if (t) showBub.t = setTimeout(() => b.classList.remove('on'), Math.max(3200, t.length * 95));
    if (t && speakIt) return snd.read(t);
  }

  /* ---- Rapier Quaternion & Spring Helpers ---- */
  function rotVec(q, v) {
    const tx = 2 * (q.y * v.z - q.z * v.y);
    const ty = 2 * (q.z * v.x - q.x * v.z);
    const tz = 2 * (q.x * v.y - q.y * v.x);
    return {
      x: v.x + q.w * tx + (q.y * tz - q.z * ty),
      y: v.y + q.w * ty + (q.z * tx - q.x * tz),
      z: v.z + q.w * tz + (q.x * ty - q.y * tx)
    };
  }
  const invRotVec = (q, v) => rotVec({ x: -q.x, y: -q.y, z: -q.z, w: q.w }, v);

  function effInvMass(body, r, nx, ny, nz) {
    const invM = body.invMass();
    const pi = body.principalInertia();
    const iAvg = Math.max(1e-4, (pi.x + pi.y + pi.z) / 3);
    const cx = r.y * nz - r.z * ny;
    const cy = r.z * nx - r.x * nz;
    const cz = r.x * ny - r.y * nx;
    return invM + (cx * cx + cy * cy + cz * cz) / iAvg;
  }

  /* ---- Build Static Counter & Hollow U-Shaped Kitchen Vessels ---- */
  function buildCounterAndStations() {
    /* Main wooden café counter across bottom third */
    const counterBody = world.createRigidBody(RA.RigidBodyDesc.fixed().setTranslation(0, COUNTER_Y - 1.2, 0));
    const counterCol = world.createCollider(
      RA.ColliderDesc.cuboid(6.8, 1.2, 2.2).setFriction(0.76).setRestitution(0.08),
      counterBody
    );
    staticCols.push(counterCol);

    const counterMat = new V.MeshStandardMaterial({ color: '#a87246', roughness: 0.88, metalness: 0.02 });
    onTex('t_wood', t => {
      t.repeat.set(4, 3);
      counterMat.map = t;
      counterMat.color.set('#d7a87c');
      counterMat.needsUpdate = true;
    });
    const counterMesh = new V.Mesh(new V.BoxGeometry(12.4, 9, 2.5), counterMat);
    counterMesh.position.set(0, COUNTER_Y - 4.5, 0);
    counterMesh.receiveShadow = true;
    sc.add(counterMesh);

    /* Subtle counter trim lip */
    const trimMesh = new V.Mesh(
      new V.BoxGeometry(12.4, 0.1, 2.56),
      new V.MeshStandardMaterial({ color: '#7a4d2b', roughness: 0.8 })
    );
    trimMesh.position.set(0, COUNTER_Y - 0.04, 0);
    trimMesh.receiveShadow = true;
    sc.add(trimMesh);

    if (TALL) for (const x of [-1, 1]) {
      const w = x > 0 ? 1.9 : 1.5, cx = x > 0 ? 1.95 : -2.1, y = COUNTER_Y + SHELF - 0.07;
      staticCols.push(world.createCollider(RA.ColliderDesc.cuboid(w * 0.5, 0.07, 0.6).setFriction(0.76), world.createRigidBody(RA.RigidBodyDesc.fixed().setTranslation(cx, y, 0))));
      const m = new V.Mesh(new V.BoxGeometry(w, 0.14, 1.2), counterMat);
      m.position.set(cx, y, 0); m.castShadow = m.receiveShadow = true; sc.add(m);
    }

    /* Invisible left/right table edge bumpers so rolling eggs stay inside view unless tossed high */
    for (const sx of [-EDGE - 0.15, EDGE + 0.15]) {
      const b = world.createRigidBody(RA.RigidBodyDesc.fixed().setTranslation(sx, COUNTER_Y + 0.5, 0));
      world.createCollider(RA.ColliderDesc.cuboid(0.15, TALL ? 6 : 0.7, 1.8).setFriction(0.5), b);
    }

    /* Build each kitchen station with hollow physical walls + painted sprite + real liquid fill mesh */
    for (const key of Object.keys(STATIONS)) {
      const S = STATIONS[key];
      const sb = world.createRigidBody(RA.RigidBodyDesc.fixed().setTranslation(S.x, S.y, 0));
      const baseH = S.floor;
      const wallT = 0.09;
      const hw = S.innerW * 0.5;
      const wh = S.wallH;

      /* Bottom floor of vessel */
      world.createCollider(RA.ColliderDesc.cuboid(hw + wallT, baseH * 0.5, 0.56).setTranslation(0, baseH * 0.5, 0).setFriction(0.75), sb);
      /* Left & right vessel walls so dropped foods pile up inside */
      world.createCollider(RA.ColliderDesc.cuboid(wallT * 0.5, wh * 0.5, 0.54).setTranslation(-hw - wallT * 0.5, baseH + wh * 0.5, 0).setFriction(0.45), sb);
      world.createCollider(RA.ColliderDesc.cuboid(wallT * 0.5, wh * 0.5, 0.54).setTranslation( hw + wallT * 0.5, baseH + wh * 0.5, 0).setFriction(0.45), sb);
      /* The rim leans outwards a little, so food that touches it slides in, not out */
      const low = TALL && (key === 'icebox' || key === 'pot'), lip = low ? 0.1 : 0.2, ang = 0.62;
      S.lip = low ? 0.16 : 0.34;
      if (key !== 'vessel') for (const sd of [-1, 1]) {
        world.createCollider(RA.ColliderDesc.cuboid(wallT * 0.4, lip, 0.54)
          .setTranslation(sd * (hw + wallT * 0.5 + Math.sin(ang) * lip), baseH + wh + Math.cos(ang) * lip, 0)
          .setRotation({ x: 0, y: 0, z: Math.sin(-sd * ang * 0.5), w: Math.cos(ang * 0.5) }).setFriction(0.05), sb);
      }
      /* Front & back Z confinement walls inside the vessel */
      world.createCollider(RA.ColliderDesc.cuboid(hw + wallT, wh * 0.5, 0.08).setTranslation(0, baseH + wh * 0.5, -0.52), sb);
      world.createCollider(RA.ColliderDesc.cuboid(hw + wallT, wh * 0.5, 0.08).setTranslation(0, baseH + wh * 0.5,  0.52), sb);

      const group = new V.Group();
      group.position.set(S.x, S.y, 0);

      /* Fallback 3D physical vessel body (hidden automatically once painted .webp arrives) */
      const fbColor = key === 'pot' ? '#6c7a86' : key === 'blender' ? '#9ad0dc' : key === 'oven' ? '#59473d' : key === 'icebox' ? '#b8e3f6' : '#f7efe1';
      const fbMat = new V.MeshStandardMaterial({
        color: fbColor,
        roughness: key === 'blender' || key === 'icebox' ? 0.25 : 0.65,
        metalness: key === 'pot' || key === 'oven' ? 0.35 : 0.05,
        transparent: key === 'blender' || key === 'icebox',
        opacity: key === 'blender' || key === 'icebox' ? 0.68 : 1
      });
      const fbMesh = new V.Mesh(
        new V.CylinderGeometry(hw + 0.08, hw * 0.92 + 0.06, wh + baseH, 22, 1, key !== 'oven'),
        fbMat
      );
      fbMesh.position.set(0, (wh + baseH) * 0.5, 0);
      fbMesh.castShadow = fbMesh.receiveShadow = true;
      group.add(fbMesh);

      /* The painted thing in two layers; the food is drawn between them */
      const layer = order => {
        const mat = new V.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false, depthTest: false, depthWrite: false, visible: false });
        const m = new V.Mesh(new V.PlaneGeometry(1, 1), mat); m.renderOrder = order; m.visible = false; group.add(m); return [m, mat];
      };
      const [picMesh, picMat] = layer(1), [frontMesh, frontMat] = layer(5);

      /* Real mixed-colour liquid level mesh inside the vessel */
      const liqMat = new V.MeshStandardMaterial({
        color: '#f5dc49',
        roughness: 0.2,
        metalness: 0.04,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        opacity: 0.88
      });
      const liqMesh = new V.Mesh(key === 'pot' || key === 'vessel' ? new V.CircleGeometry(1, 40) : new V.PlaneGeometry(hw * 1.8, 1), liqMat);
      liqMesh.renderOrder = 2;
      liqMesh.visible = false;
      liqMesh.position.set(0, baseH + 0.05, 0);
      group.add(liqMesh);

      sc.add(group);
      stationObjs[key] = { cfg: S, body: sb, group, fbMesh, picMesh, picMat, frontMesh, frontMat, liqMesh, liqMat, liqLv: 0, liqCol: new V.Color('#f5dc49') };

      const applyStationPic = picName => {
        const go = () => { if (key !== 'vessel' || currentVesselPic() === picName) dressStation(stationObjs[key], picName); };
        onTex(picName, go); onTex(picName + '_front', go);
      };
      if (key === 'vessel') {
        ['k_plate', 'k_bowl', 'k_cup'].forEach(applyStationPic);
      } else {
        applyStationPic(S.pic);
      }
    }
  }

  function currentVesselPic() {
    return curDish.vessel === 'cup' ? 'k_cup' : curDish.vessel === 'bowl' ? 'k_bowl' : 'k_plate';
  }

  function syncVesselAppearance() {
    const st = stationObjs.vessel;
    if (!st) return;
    const want = currentVesselPic();
    if (TEX[want] && IMG[want]) {
      dressStation(st, want);
    } else {
      const h = want === 'k_cup' ? 0.62 : want === 'k_bowl' ? 0.42 : 0.18;
      const r = want === 'k_cup' ? 0.36 : want === 'k_bowl' ? 0.55 : 0.72;
      st.fbMesh.geometry.dispose();
      st.fbMesh.geometry = new V.CylinderGeometry(r, r * 0.82, h, 22);
      st.fbMesh.position.y = h * 0.5;
    }
  }

  /* ---- Spawn Real Physical Food Bodies (Rapier 3D) ---- */
  function makeFoodGeometry(F) {
    const [sx, sy, sz] = F.size;
    if (F.shape === 'egg') {
      const g = new V.SphereGeometry(sx * 0.52, 18, 14);
      g.scale(1.22, 0.96, 0.96);
      return g;
    }
    if (F.shape === 'ball') return new V.SphereGeometry(sx * 0.5, 18, 14);
    if (F.shape === 'long') {
      const g = new V.CapsuleGeometry(sy * 0.48, Math.max(0.12, sx - sy), 6, 12);
      g.rotateZ(Math.PI * 0.5);
      return g;
    }
    if (F.shape === 'pour') return new V.CylinderGeometry(sx * 0.42, sx * 0.46, sy, 16);
    return new V.BoxGeometry(sx, sy, sz);
  }

  function spawnFoodBody(foodId, x, y) {
    const F = FOODS[foodId];
    if (!F || !world) return null;
    const [sx, sy, sz] = F.size;
    const picKey = 'f_' + foodId;

    const group = new V.Group();
    const fbMat = new V.MeshStandardMaterial({
      color: F.colour,
      roughness: F.liquid >= 0.7 ? 0.3 : 0.72,
      metalness: 0.02
    });
    const fbMesh = new V.Mesh(makeFoodGeometry(F), fbMat);
    fbMesh.castShadow = fbMesh.receiveShadow = true;
    group.add(fbMesh);

    const spriteH = Math.max(sx, sy) * 1.18;
    const spMat = new V.MeshBasicMaterial({ transparent: true, alphaTest: 0.18, toneMapped: false, visible: false });
    const spMesh = new V.Mesh(new V.PlaneGeometry(spriteH, spriteH), spMat);
    spMesh.position.z = 0.05;
    spMesh.renderOrder = 3; spMat.depthWrite = false;
    group.add(spMesh);

    onTex(picKey, (t, im) => {
      const aspect = (im.width || 1) / (im.height || 1);
      spMesh.geometry.dispose();
      spMesh.geometry = new V.PlaneGeometry(spriteH * aspect, spriteH);
      spMat.map = t;
      spMat.visible = true;
      spMat.needsUpdate = true;
      fbMesh.visible = false;
    });

    sc.add(group);

    const angle = (Math.random() - 0.5) * (F.shape === 'flat' ? 0.18 : 0.6);
    const rbDesc = RA.RigidBodyDesc.dynamic()
      .setTranslation(x, y, (Math.random() - 0.5) * 0.12)
      .setRotation({ x: 0, y: 0, z: Math.sin(angle * 0.5), w: Math.cos(angle * 0.5) })
      .setLinearDamping(F.shape === 'egg' || F.shape === 'ball' ? 0.03 : 0.12)
      .setAngularDamping(F.shape === 'egg' || F.shape === 'ball' ? 0.04 : 0.38)
      .setCcdEnabled(true);
    const body = world.createRigidBody(rbDesc);

    let cd;
    if (F.shape === 'egg') {
      /* Rolling ovoid capsule so an egg truly rolls across the counter */
      cd = RA.ColliderDesc.capsule(0.08, sy * 0.4)
        .setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 })
        .setFriction(0.38)
        .setRestitution(0.18);
    } else if (F.shape === 'ball') {
      cd = RA.ColliderDesc.ball(sx * 0.48)
        .setFriction(0.44)
        .setRestitution(0.22);
    } else if (F.shape === 'long') {
      cd = RA.ColliderDesc.capsule(Math.max(0.08, (sx - sy) * 0.45), sy * 0.46)
        .setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 })
        .setFriction(0.58)
        .setRestitution(0.12);
    } else if (F.shape === 'pour') {
      cd = RA.ColliderDesc.cylinder(sy * 0.46, sx * 0.42)
        .setFriction(0.65)
        .setRestitution(0.08);
    } else {
      /* Flat foods (bread, cheese, fish, chocolate) land flat and stack cleanly */
      cd = RA.ColliderDesc.cuboid(sx * 0.5, sy * 0.5, sz * 0.5)
        .setFriction(0.82)
        .setRestitution(0.05);
    }
    cd.setDensity(1.1 + F.filling * 0.4);
    const col = world.createCollider(cd, body);

    const entry = {
      food: foodId,
      info: F,
      group,
      fbMesh,
      fbMat,
      spMesh,
      body,
      col,
      sx, sy, sz,
      cutScale: 1,
      born: performance.now(),
      lastHit: 0,
      vPrev: 0
    };
    bodies.push(entry);
    return entry;
  }

  function removeFoodBody(b) {
    const idx = bodies.indexOf(b);
    if (idx >= 0) bodies.splice(idx, 1);
    if (held && held.b === b) held = null;
    pullGoals = pullGoals.filter(g => g.b !== b);
    sc.remove(b.group);
    if (b.body && world) {
      try { world.removeRigidBody(b.body); } catch (e) {}
    }
  }

  function clearDishBodies() {
    for (const b of bodies.slice()) removeFoodBody(b);
    for (const ic of iceCubes.slice()) removeIceCube(ic);
    pullGoals = [];
    for (const k of Object.keys(stationObjs)) {
      stationObjs[k].liqLv = 0;
      stationObjs[k].liqMesh.visible = false;
    }
  }

  /* ---- Physical Melting Ice Cubes ---- */
  function spawnIceCubes(targetX, hotMelt, targetY) {
    for (let i = 0; i < 3; i++) {
      const s = 0.21;
      const mesh = new V.Mesh(
        new V.BoxGeometry(s, s, s),
        new V.MeshStandardMaterial({ color: '#dff5ff', roughness: 0.12, transparent: true, opacity: 0.82 })
      );
      mesh.castShadow = true;
      sc.add(mesh);
      const body = world.createRigidBody(
        RA.RigidBodyDesc.dynamic()
          .setTranslation(targetX + (i - 1) * 0.22, (targetY ?? COUNTER_Y) + 1.45 + i * 0.22, 0)
          .setLinearDamping(0.15)
      );
      const col = world.createCollider(
        RA.ColliderDesc.cuboid(s * 0.5, s * 0.5, s * 0.5).setDensity(0.92).setFriction(0.03).setRestitution(0.1),
        body
      );
      iceCubes.push({ mesh, body, col, melt: 1, rate: hotMelt ? 0.58 : 0.12 });
    }
  }

  function removeIceCube(ic) {
    const idx = iceCubes.indexOf(ic);
    if (idx >= 0) iceCubes.splice(idx, 1);
    sc.remove(ic.mesh);
    if (ic.body && world) {
      try { world.removeRigidBody(ic.body); } catch (e) {}
    }
  }

  /* ---- Steam, Smoke & Flame Particle Pool (Painted x_steam, x_smoke, x_flame) ---- */
  const puffs = [];
  function spawnPuff(kind, x, y, z = 0.25) {
    if (puffs.length >= 34) return;
    const texName = kind === 'steam' ? 'x_steam' : kind === 'smoke' ? 'x_smoke' : 'x_flame';
    const fallbackCol = kind === 'steam' ? '#fffaf2' : kind === 'smoke' ? '#3a332e' : '#ff7b24';
    if (!TEX[texName]) return; // painted steam only
    const mat = new V.MeshBasicMaterial({
      map: TEX[texName] || null,
      color: TEX[texName] ? '#ffffff' : fallbackCol,
      transparent: true,
      opacity: kind === 'flame' ? 0.9 : 0.55,
      depthWrite: false,
      toneMapped: false
    });
    const sz = kind === 'flame' ? 0.44 : 0.52;
    const mesh = new V.Mesh(new V.PlaneGeometry(sz, sz), mat);
    mesh.position.set(x + (Math.random() - 0.5) * 0.34, y, z);
    mesh.renderOrder = 6;
    sc.add(mesh);
    puffs.push({
      kind, mesh, mat,
      vx: (Math.random() - 0.5) * (kind === 'flame' ? 0.6 : 0.28),
      vy: kind === 'flame' ? (1.1 + Math.random() * 0.8) : (0.75 + Math.random() * 0.45),
      age: 0,
      life: kind === 'flame' ? 0.55 : 1.55
    });
  }

  function stepPuffs(dt) {
    const st = stationObjs[activeStation] || stationObjs.vessel;
    if (st && !curDish.empty) {
      if (curDish.burnt && Math.random() < dt * 7.5) {
        spawnPuff('smoke', st.cfg.x, st.cfg.y + st.cfg.floor + st.cfg.wallH + 0.18);
      } else if (curDish.hot && Math.random() < dt * 6.5) {
        spawnPuff('steam', st.cfg.x, st.cfg.y + st.cfg.floor + st.cfg.wallH + 0.16);
      }
    }
    if (heatGlow > 0) {
      heatGlow = Math.max(0, heatGlow - dt * 0.55);
      stoveGlow.intensity = heatGlow * 3.2;
      if (Math.random() < dt * 10) {
        spawnPuff('flame', STATIONS.pot.x + (Math.random() - 0.5) * 0.4, COUNTER_Y + 0.08, 0.48);
      }
    } else {
      stoveGlow.intensity = curDish.hot && activeStation === 'pot' ? 1.1 : 0;
    }

    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      if (p.age >= p.life) {
        sc.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mat.dispose();
        puffs.splice(i, 1);
        continue;
      }
      const u = p.age / p.life;
      p.mesh.position.x += (p.vx + Math.sin(p.age * 4 + i) * 0.18) * dt;
      p.mesh.position.y += p.vy * dt;
      const scVal = p.kind === 'flame' ? (1.15 - u * 0.65) : (0.7 + u * 0.95);
      p.mesh.scale.setScalar(scVal);
      p.mat.opacity = (p.kind === 'flame' ? 0.92 : 0.55) * (1 - u) * Math.min(1, u * 4.5);
    }
  }

  /* ---- Living Monster Guests Behind the Counter ---- */
  function clearGuests() {
    for (const g of guestActors) sc.remove(g.mesh);
    guestActors = [];
  }

  function spawnGuestsForVisit(visitObj) {
    clearGuests();
    const list = visitObj.pair ? visitObj.pair : [visitObj.who];
    list.forEach((who, idx) => {
      const x = list.length === 2 ? (idx === 0 ? -0.92 : 0.92) : 0;
      const h = list.length === 2 ? 2.15 : 2.38;
      const mat = new V.MeshBasicMaterial({
        map: TEX[who] || null,
        color: TEX[who] ? '#ffffff' : '#f4b860',
        transparent: true,
        alphaTest: 0.2,
        toneMapped: false
      });
      const im = IMG[who];
      const w = im ? h * im.width / im.height : h * 0.85;
      const mesh = new V.Mesh(new V.PlaneGeometry(w, h), mat);
      mesh.position.set(x, COUNTER_Y + h * 0.44, -0.95);
      sc.add(mesh);
      const actor = {
        who, x, baseY: COUNTER_Y + h * 0.44, h, mesh, mat,
        mood: '', hop: 0, gag: '', gagT: 0, lean: 0, lookX: 0
      };
      onTex(who, (t, image) => {
        if (!actor.mood) {
          const nw = h * image.width / image.height;
          mesh.geometry.dispose();
          mesh.geometry = new V.PlaneGeometry(nw, h);
          mat.map = t;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;
        }
      });
      guestActors.push(actor);
    });
  }

  function setGuestMood(mood, gag = '') {
    for (const a of guestActors) {
      a.mood = mood;
      a.gag = gag;
      a.gagT = gag ? 2.2 : 0;
      if (mood === 'cheer') a.hop = 2.4;
      const key = a.who + (mood ? '_' + mood : '');
      if (TEX[key]) {
        a.mat.map = TEX[key];
        a.mat.needsUpdate = true;
      }
    }
  }

  function stepGuests(dt, clock) {
    let focusX = 0;
    if (held && held.b) focusX = held.b.body.translation().x;
    else if (bodies.length) focusX = bodies[bodies.length - 1].body.translation().x;
    else if (stationObjs[activeStation]) focusX = stationObjs[activeStation].cfg.x;

    const hasAroma = !curDish.empty && (curDish.hot || curDish.sweet > 0.8 || curDish.spicy > 0.4 || activeStation === 'vessel');

    guestActors.forEach((a, i) => {
      const breath = 1 + 0.022 * Math.sin(clock * 2.5 + i * 1.4);
      a.lookX += (Math.max(-1, Math.min(1, (focusX - a.x) * 0.25)) - a.lookX) * Math.min(1, dt * 5);
      const targetLean = hasAroma ? 1 : 0;
      a.lean += (targetLean - a.lean) * Math.min(1, dt * 3.2);
      if (a.hop > 0) a.hop = Math.max(0, a.hop - dt * 1.7);
      if (a.gagT > 0) a.gagT = Math.max(0, a.gagT - dt);

      let dx = a.lookX * 0.14;
      let dy = Math.abs(Math.sin(a.hop * Math.PI)) * 0.28 - a.lean * 0.08 * (0.6 + 0.4 * Math.sin(clock * 3.6));
      let dz = a.lean * 0.22;
      let rotZ = -a.lookX * 0.05;
      let sx = 2 - breath, sy = breath;

      if (a.gagT > 0) {
        if (a.gag === 'shiver') {
          dx += Math.sin(clock * 48) * 0.09;
          rotZ += Math.sin(clock * 44) * 0.06;
        } else if (a.gag === 'sneeze') {
          const u = a.gagT;
          dy += u > 1.5 ? 0.14 : u > 1.1 ? -0.22 : 0;
          rotZ += u > 1.5 ? -0.14 : u > 1.1 ? 0.22 : 0;
        } else if (a.gag === 'face') {
          rotZ += Math.sin(clock * 16) * 0.13;
          sx *= 1 + Math.sin(clock * 14) * 0.07;
        } else if (a.gag === 'fire') {
          dy += 0.1;
          if (Math.random() < dt * 16) {
            spawnPuff('flame', a.x + (Math.random() - 0.5) * 0.3, a.baseY + 0.22, -0.4);
          }
        }
      }

      a.mesh.position.set(a.x + dx, a.baseY + dy, -0.95 + dz);
      a.mesh.scale.set(sx, sy, 1);
      a.mesh.rotation.z = rotZ;
    });

    /* Keep guest speech bubble anchored cleanly above guest(s) inside screen bounds */
    if (guestActors.length) {
      const midX = guestActors.reduce((s, a) => s + a.mesh.position.x, 0) / guestActors.length;
      const topY = Math.max(...guestActors.map(a => a.baseY + a.h * 0.46));
      const p = new V.Vector3(midX, topY, -0.9).project(cam);
      const b = $('bub');
      const halfW = Math.max(80, b.offsetWidth * 0.5 + 12);
      const sx = Math.max(halfW, Math.min(innerWidth - halfW, (p.x + 1) * 0.5 * innerWidth));
      const minTop = innerHeight < 480 ? 64 : 88;
      const sy = Math.max(minTop + b.offsetHeight, Math.min(innerHeight * 0.54, (1 - p.y) * 0.5 * innerHeight));
      b.style.left = sx + 'px';
      b.style.top = sy + 'px';
    }
  }

  /* ---- Guide Physical Foods Toward a Target Kitchen Vessel Using Real Impulses (Zero Teleport) ---- */
  function guideFoodsToStation(stationKey, filterFood) {
    const st = stationObjs[stationKey];
    if (!st) return;
    pullGoals = [];
    bodies.forEach((b, i) => {
      if (filterFood && b.food !== filterFood) return;
      const p = b.body.translation();
      const inside = Math.abs(p.x - st.cfg.x) < st.cfg.innerW * 0.48 && p.y < st.cfg.y + st.cfg.floor + st.cfg.wallH + 0.3 && p.y > st.cfg.y - 0.1;
      if (!inside) {
        pullGoals.push({
          b,
          tx: st.cfg.x + ((i % 3) - 1) * 0.04,
          ty: st.cfg.y + st.cfg.floor + st.cfg.wallH + st.cfg.lip + 0.34,
          rim: st.cfg.y + st.cfg.floor + st.cfg.wallH + st.cfg.lip + 0.16,
          wait: pullGoals.length * 0.24,
          ttl: 2.6
        });
      }
    });
  }

  function recomputeDish() {
    curDish = Sim.dish(dishItems, dishSteps);
    syncVesselAppearance();

    /* Update liquid level & real mixed colour in the active vessel */
    for (const k of Object.keys(stationObjs)) {
      const st = stationObjs[k];
      const isHere = k === activeStation && !curDish.empty && (
        k !== 'oven' && k !== 'icebox' && (curDish.isDrink || curDish.blended || curDish.cooked || (k === 'pot' && curDish.hot))
      );
      st.targetLv = isHere ? Math.max(0.22, curDish.liquidLevel) : 0;
      if (isHere) st.liqCol.set(curDish.colour);
    }

    /* Update visual bake/burnt tint on solid food meshes */
    for (const b of bodies) {
      if (curDish.burnt) b.fbMat.color.set('#3d2b1f');
      else if (curDish.baked) b.fbMat.color.set(F_TINT(b.info.colour, '#c97e2c', 0.28));
      else b.fbMat.color.set(b.info.colour);
    }
    syncServeDefaults();
  }

  function F_TINT(hexA, hexB, t) {
    const c = new V.Color(hexA).lerp(new V.Color(hexB), t);
    return '#' + c.getHexString();
  }

  /* ---- Execute Kitchen Actions Physically ---- */
  function applyKitchenSteps(steps) {
    if (!dishItems.length) {
      snd.play('flump', 0.4);
      showSay(T.needFood);
      return;
    }
    let lastLine = '';
    for (const op of steps) {
      const wasHot = curDish.hot;
      dishSteps.push(op);

      if (op === 'heat') {
        activeStation = 'pot';
        heatGlow = 1;
        guideFoodsToStation('pot');
        snd.play('bubble', 0.65, 1.0);
        lastLine = T.heat;
      } else if (op === 'blend') {
        activeStation = 'blender';
        blendSpin = 1.2;
        guideFoodsToStation('blender');
        snd.play('flutter', 0.6, 1.35);
        lastLine = T.blend;
      } else if (op === 'bake') {
        activeStation = 'oven';
        guideFoodsToStation('oven');
        const tempDish = Sim.dish(dishItems, dishSteps);
        if (tempDish.burnt) {
          snd.play('crackle', 0.7, 0.75);
          lastLine = T.burn;
        } else {
          snd.play('crackle', 0.55, 1.05);
          lastLine = T.bake;
        }
      } else if (op === 'cool') {
        const targetSt = activeStation === 'vessel' ? 'icebox' : activeStation;
        if (activeStation === 'vessel') {
          activeStation = 'icebox';
          guideFoodsToStation('icebox');
        }
        spawnIceCubes(stationObjs[targetSt].cfg.x, wasHot, stationObjs[targetSt].cfg.y);
        snd.play('crunch', 0.55, 1.25);
        lastLine = wasHot ? T.melt : T.cool;
      } else if (op === 'mix') {
        blendSpin = Math.max(blendSpin, 0.65);
        for (const b of bodies) {
          b.body.wakeUp();
          b.body.applyImpulse({ x: (Math.random() - 0.5) * 0.9, y: 0.65, z: 0 }, true);
        }
        snd.play('bubble', 0.45, 1.25);
        lastLine = T.mix;
      } else if (op.startsWith('cut')) {
        const target = op.split(':')[1];
        const matching = bodies.filter(b => !target || b.food === target);
        for (const b of matching) {
          b.cutScale = 0.76;
          b.body.wakeUp();
          b.body.applyImpulse({ x: -0.35, y: 0.55, z: 0 }, true);
        }
        if (matching[0] && bodies.length < 22) {
          const p = matching[0].body.translation();
          const half = spawnFoodBody(matching[0].food, p.x + 0.24, p.y + 0.12);
          if (half) half.cutScale = 0.76;
        }
        snd.play('crunch', 0.6, 1.4);
        lastLine = T.cut;
      } else if (op.startsWith('put:')) {
        const [, topFood, botFood] = op.split(':');
        const bot = bodies.find(b => b.food === botFood);
        const topB = bodies.find(b => b.food === topFood && b !== bot);
        activeStation = 'vessel';
        if (bot && topB) {
          const bp = bot.body.translation();
          pullGoals.push(
            { b: bot, tx: 0, ty: COUNTER_Y + 0.95, ttl: 0.75 },
            { b: topB, tx: 0, ty: bp.y + 0.55, ttl: 0.9 }
          );
        }
        snd.play('click', 0.55, 0.95);
        lastLine = T.stack;
      } else if (op === 'cup' || op === 'bowl' || op === 'plate') {
        activeStation = 'vessel';
        guideFoodsToStation('vessel');
        snd.play('click', 0.5, 1.15);
        lastLine = T[op];
      }
    }
    recomputeDish();
    if (lastLine) showSay(lastLine);
    ui();
  }

  /* ---- Deliver Ordered Foods From the Helper ---- */
  function deliverFoodOrder(items) {
    let totalSpawned = 0;
    for (const [foodId, amt] of items) {
      dishItems.push([foodId, amt]);
      const pieces = Math.max(1, Math.min(12, Math.round(amt < 1 ? 1 : amt)));
      for (let k = 0; k < pieces && bodies.length < 26; k++) {
        const spreadX = -0.75 + ((totalSpawned + k) % 5) * 0.38 + (Math.random() - 0.5) * 0.1;
        const dropY = Math.min(view.top - 0.35, COUNTER_Y + 2.35 + (totalSpawned + k) * 0.28);
        const b = spawnFoodBody(foodId, spreadX, dropY);
        if (b && amt < 1) b.cutScale = 0.75;
      }
      totalSpawned += pieces;
    }
    recomputeDish();
    snd.play('flutter', 0.5, 1.15);
    showSay(totalSpawned > 2 ? T.coming : T.here);
    ui();
  }

  /* ---- Serve & Taste ---- */
  async function serveCurrentDish(parsedServe) {
    const r = ++run;
    activeStation = 'vessel';
    guideFoodsToStation('vessel');
    recomputeDish();

    if (parsedServe && parsedServe.name) dishName = parsedServe.name;
    const namedGood = !!(parsedServe && parsedServe.good) || Sim.goodServe(dishName, curDish);
    const res = Sim.taste(G, curDish, { helped: askedHelpful, named: namedGood });
    lastTaste = res;

    if (res.happy) {
      visitStars = [1, askedHelpful ? 1 : 0, namedGood ? 1 : 0];
      const totalStars = visitStars[0] + visitStars[1] + visitStars[2];
      setGuestMood('cheer', 'cheer');
      snd.play('clap', 0.7);
      recordMenuDish(dishName, curDish, G, totalStars);
      showBub(res.says, true);
      await wait(1650);
      if (r !== run) return res;
      mode = 'won';
      ui();
    } else {
      visitStars = [0, 0, 0];
      setGuestMood('oops', res.gag || '');
      if (res.gag === 'fire') snd.play('crackle', 0.75, 0.85);
      else if (res.gag === 'sneeze') snd.play('flutter', 0.65, 1.5);
      else if (res.gag === 'shiver') snd.play('bell_sleepy', 0.5, 1.3);
      else snd.play('flump', 0.45, 0.95);
      showBub(res.says, true);
      setTimeout(() => { if (r === run && mode === 'play') setGuestMood(''); }, 3200);
      ui();
    }
    return res;
  }

  /* ---- Master English Entry Point: LivingCafe.say(text) ---- */
  function say(text) {
    if (typeof text !== 'string' || !text.trim()) return null;
    stopMic();

    /* If we are on the celebration card naming an unnamed dish */
    if (mode === 'won' && !visitStars[2]) {
      const h = Sim.hear(text);
      const candidate = (h && h.kind === 'serve' && h.name) ? h.name : cap(text.trim().replace(/[.!?]+$/g, ''));
      if (candidate && candidate.split(/\s+/).length >= 2) {
        dishName = candidate;
        visitStars[2] = 1;
        recordMenuDish(dishName, curDish, G, visitStars[0] + visitStars[1] + visitStars[2]);
        snd.play('note', 0.6, 1.3);
        showSay(T.savedMenu);
        ui();
        return { kind: 'serve', name: dishName, good: true, stars: visitStars };
      }
    }

    if (mode !== 'play') {
      mode = 'play';
      ui();
    }

    const parsed = Sim.hear(text);
    if (!parsed) {
      showSay(T.trySay);
      return null;
    }

    if (parsed.kind === 'question') {
      const qRes = Sim.ask(G, text);
      if (qRes.helped) askedHelpful = true;
      setGuestMood('think');
      snd.play('note', 0.4, 1.2);
      showBub(qRes.says, true);
      const r = run;
      setTimeout(() => { if (r === run && mode === 'play') setGuestMood(''); }, 2600);
      ui();
      return { kind: 'question', says: qRes.says, helped: qRes.helped, secret: qRes.secret };
    }

    if (parsed.kind === 'order') {
      deliverFoodOrder(parsed.items);
      return { kind: 'order', items: parsed.items, dish: curDish };
    }

    if (parsed.kind === 'do') {
      applyKitchenSteps(parsed.steps);
      return { kind: 'do', steps: parsed.steps, dish: curDish };
    }

    if (parsed.kind === 'serve') {
      serveCurrentDish(parsed);
      return { kind: 'serve', name: parsed.name, good: parsed.good, taste: lastTaste, dish: curDish };
    }

    return null;
  }

  /* ---- Visit Lifecycle: LivingCafe.guest(i) ---- */
  function freshCounter(announce) {
    clearDishBodies();
    dishItems = [];
    dishSteps = [];
    dishName = '';
    lastTaste = null;
    activeStation = 'vessel';
    heatGlow = 0;
    blendSpin = 0;
    recomputeDish();
    if (announce) {
      snd.play('paper', 0.4);
      showSay(T.fresh);
    }
    ui();
  }

  function guest(i) {
    manualGuest = true;
    run++;
    stopMic();
    snd.hush();
    const resolved = Sim.resolveGuest(i);
    guestIndex = Math.max(0, GUESTS.indexOf(resolved));
    G = GUESTS[guestIndex];
    mode = 'play';
    askedHelpful = false;
    visitStars = [0, 0, 0];
    freshCounter(false);
    spawnGuestsForVisit(G);
    snd.play('door', 0.5);

    const r = run;
    const saved = cafeSave().menu.find(m => Sim.taste(G, Sim.dish(m.items, m.steps)).happy);
    (async () => {
      await showBub(G.hello, true);
      if (r !== run || !saved) return;
      await wait(450);
      if (r !== run || mode !== 'play') return;
      showSay(T.onMenu);
    })();

    ui();
    return state();
  }

  /* ---- Word-Builder State & Compact Responsive Paper Bar ---- */
  let barKind = 'ask';
  let askSlots = ['Do you like', 'lemon'];
  let orderSlots = ['two', 'lemon'];
  let cookSlots = ['Heat it', 'apple', 'cheese', 'bread'];
  let serveSlots = ['hot', 'lemon', 'tea'];
  let openSlot = null;

  const ASK_HEADS = ['Do you like', 'Can you eat', 'Do you want', 'Are you', 'What can\'t you eat'];
  const WANT_OPTS = ['something hot', 'something cold', 'a drink', 'soup', 'something sweet', 'something spicy', 'something crunchy'];
  const ARE_OPTS = ['hungry or thirsty', 'cold'];
  const AMOUNTS = ['a', 'two', 'three', 'four', 'five', 'ten', 'some', 'a little', 'a lot of'];
  const COOK_ACTS = ['Mix it', 'Blend it', 'Heat it', 'Cool it', 'Bake it', 'Cut', 'Put on'];
  const SERVE_ADJS = ['hot', 'cold', 'sweet', 'spicy', 'crunchy', 'golden', 'snowy', 'sunny', 'cosy'];
  const SERVE_KINDS = ['drink', 'tea', 'smoothie', 'soup', 'stew', 'toast', 'bake', 'bowl', 'plate', 'surprise'];

  function syncServeDefaults() {
    if (curDish.empty) return;
    if (curDish.hot) serveSlots[0] = 'hot';
    else if (curDish.cold) serveSlots[0] = 'cold';
    else if (curDish.crunchy) serveSlots[0] = 'crunchy';
    else if (curDish.sweet >= 1.1) serveSlots[0] = 'sweet';
    else serveSlots[0] = 'cosy';

    const topFood = curDish.items.slice().sort((a, b) => b[1] - a[1])[0];
    if (topFood) serveSlots[1] = topFood[0];

    if (curDish.isDrink) serveSlots[2] = curDish.hot ? 'tea' : 'drink';
    else if (curDish.isSoup) serveSlots[2] = 'soup';
    else if (curDish.counts.bread) serveSlots[2] = 'toast';
    else if (curDish.baked) serveSlots[2] = 'bake';
    else serveSlots[2] = 'bowl';
  }

  function formatOrderWords(amt, foodId) {
    const F = FOODS[foodId] || FOODS.lemon;
    if (amt === 'a') return (F.article === 'an' ? 'an' : 'a') + ' ' + F.name;
    const pluralize = !F.mass && ['two', 'three', 'four', 'five', 'ten', 'some', 'a lot of'].includes(amt);
    return amt + ' ' + (pluralize ? F.plural : F.name);
  }

  function currentBuiltSentence() {
    if (barKind === 'ask') {
      const h = askSlots[0];
      if (h === 'What can\'t you eat') return 'What can\'t you eat?';
      return h + ' ' + askSlots[1] + '?';
    }
    if (barKind === 'order') {
      return cap(formatOrderWords(orderSlots[0], orderSlots[1])) + ', please.';
    }
    if (barKind === 'do') {
      const a = cookSlots[0];
      if (a === 'Cut') return 'Cut the ' + cookSlots[1] + '.';
      if (a === 'Put on') return 'Put the ' + cookSlots[2] + ' on the ' + cookSlots[3] + '.';
      return a + '.';
    }
    return 'Here is ' + serveSlots[0] + ' ' + serveSlots[1] + ' ' + serveSlots[2] + '.';
  }

  const mkBtn = (txt, fn, cls = '') => {
    const b = document.createElement('button');
    b.className = 'blk ' + cls;
    b.textContent = txt;
    b.onclick = e => { e.stopPropagation(); snd.play('click', 0.45); fn(); };
    return b;
  };

  const mkRnd = (id, label, fn, cls = '') => {
    const b = document.createElement('button');
    b.className = 'rnd ' + cls;
    if (id) b.id = id;
    b.setAttribute('aria-label', label);
    b.onclick = e => { e.stopPropagation(); fn(); };
    return b;
  };

  function starRow(arrOrCount, cls = '') {
    const e = document.createElement('div');
    e.className = 'stars ' + cls;
    for (let i = 0; i < 3; i++) {
      const m = new Image();
      m.src = 'blocks/g_star.webp';
      m.alt = '';
      const lit = Array.isArray(arrOrCount) ? !!arrOrCount[i] : i < arrOrCount;
      if (!lit) m.className = 'dim';
      e.append(m);
    }
    return e;
  }

  function closePick() {
    openSlot = null;
    const p = $('pick');
    p.classList.add('off');
    p.classList.remove('foods');
    document.querySelectorAll('.slot').forEach(b => b.classList.remove('open'));
  }

  function togglePick(key, options, currentVal, onChoose, isFoodsGrid = false) {
    const p = $('pick');
    if (openSlot === key) {
      closePick();
      return;
    }
    openSlot = key;
    p.replaceChildren();
    p.classList.toggle('foods', !!isFoodsGrid);
    for (const opt of options) {
      const label = typeof opt === 'object' ? opt.label : opt;
      const val = typeof opt === 'object' ? opt.val : opt;
      const b = mkBtn(label, () => {
        onChoose(val);
        closePick();
        ui();
      }, val === currentVal ? 'gold' : '');
      if (isFoodsGrid && FOODS[val]) {
        b.classList.add('foodpic');
        b.style.setProperty('--fp', `url(cafe/f_${val}.webp)`);
      }
      p.append(b);
    }
    p.classList.remove('off');
    const askEl = $('ask') || $('dock');
    const bottomPx = Math.max(66, innerHeight - askEl.getBoundingClientRect().top + 8);
    p.style.bottom = bottomPx + 'px';
    document.querySelectorAll('.slot').forEach(b => b.classList.toggle('open', b.dataset.k === key));
  }

  function ui() {
    const d = $('dock'), sh = $('sheet'), box = sh.firstElementChild;
    closePick();
    d.replaceChildren();
    d.classList.toggle('off', mode !== 'play');
    sh.classList.toggle('off', mode !== 'won' && mode !== 'menu');
    document.body.dataset.mode = mode;

    if (mode === 'play') {
      const askBox = document.createElement('div');
      askBox.id = 'ask';

      const modeLabels = { ask: 'Ask ?', order: 'Food +', do: 'Cook', serve: 'Serve !' };
      const modeOpts = [
        { val: 'ask', label: 'Ask ?' },
        { val: 'order', label: 'Food +' },
        { val: 'do', label: 'Cook' },
        { val: 'serve', label: 'Serve !' }
      ];
      const modeBtn = mkBtn(modeLabels[barKind], () => {
        togglePick('mode', modeOpts, barKind, v => {
          barKind = v;
          if (v === 'serve') syncServeDefaults();
        });
      }, 'slot mode');
      modeBtn.dataset.k = 'mode';
      askBox.append(modeBtn);

      if (barKind === 'ask') {
        const b0 = mkBtn(askSlots[0], () => {
          togglePick('a0', ASK_HEADS, askSlots[0], v => {
            askSlots[0] = v;
            if (v === 'Do you want') askSlots[1] = WANT_OPTS[0];
            else if (v === 'Are you') askSlots[1] = ARE_OPTS[0];
            else if (!FOODS[askSlots[1]]) askSlots[1] = 'lemon';
          });
        }, 'slot');
        b0.dataset.k = 'a0';
        askBox.append(b0);

        if (askSlots[0] !== 'What can\'t you eat') {
          const isWant = askSlots[0] === 'Do you want';
          const isAre = askSlots[0] === 'Are you';
          const list = isWant ? WANT_OPTS : isAre ? ARE_OPTS : FOOD_KEYS;
          if (!list.includes(askSlots[1])) askSlots[1] = list[0];
          const b1 = mkBtn(askSlots[1], () => {
            togglePick('a1', list, askSlots[1], v => { askSlots[1] = v; }, !isWant && !isAre);
          }, 'slot');
          b1.dataset.k = 'a1';
          askBox.append(b1, '?');
        } else {
          askBox.append('?');
        }
      } else if (barKind === 'order') {
        const amtLabel = orderSlots[0] === 'a' && FOODS[orderSlots[1]].article === 'an' ? 'an' : orderSlots[0];
        const b0 = mkBtn(amtLabel, () => {
          togglePick('o0', AMOUNTS, orderSlots[0], v => { orderSlots[0] = v; });
        }, 'slot');
        b0.dataset.k = 'o0';
        const F = FOODS[orderSlots[1]];
        const foodWord = !F.mass && ['two', 'three', 'four', 'five', 'ten', 'some', 'a lot of'].includes(orderSlots[0]) ? F.plural : F.name;
        const b1 = mkBtn(foodWord, () => {
          togglePick('o1', FOOD_KEYS, orderSlots[1], v => { orderSlots[1] = v; }, true);
        }, 'slot');
        b1.dataset.k = 'o1';
        askBox.append(b0, b1);
      } else if (barKind === 'do') {
        const b0 = mkBtn(cookSlots[0], () => {
          togglePick('c0', COOK_ACTS, cookSlots[0], v => { cookSlots[0] = v; });
        }, 'slot');
        b0.dataset.k = 'c0';
        askBox.append(b0);
        if (cookSlots[0] === 'Cut') {
          const b1 = mkBtn(cookSlots[1], () => {
            togglePick('c1', FOOD_KEYS, cookSlots[1], v => { cookSlots[1] = v; }, true);
          }, 'slot');
          b1.dataset.k = 'c1';
          askBox.append(b1);
        } else if (cookSlots[0] === 'Put on') {
          const b2 = mkBtn(cookSlots[2], () => {
            togglePick('c2', FOOD_KEYS, cookSlots[2], v => { cookSlots[2] = v; }, true);
          }, 'slot');
          b2.dataset.k = 'c2';
          const b3 = mkBtn(cookSlots[3], () => {
            togglePick('c3', FOOD_KEYS, cookSlots[3], v => { cookSlots[3] = v; }, true);
          }, 'slot');
          b3.dataset.k = 'c3';
          askBox.append(b2, 'on', b3);
        }
      } else if (barKind === 'serve') {
        askBox.append('Here is');
        const b0 = mkBtn(serveSlots[0], () => {
          togglePick('s0', SERVE_ADJS, serveSlots[0], v => { serveSlots[0] = v; });
        }, 'slot');
        b0.dataset.k = 's0';
        const b1 = mkBtn(serveSlots[1], () => {
          togglePick('s1', FOOD_KEYS, serveSlots[1], v => { serveSlots[1] = v; }, true);
        }, 'slot');
        b1.dataset.k = 's1';
        const b2 = mkBtn(serveSlots[2], () => {
          togglePick('s2', SERVE_KINDS, serveSlots[2], v => { serveSlots[2] = v; });
        }, 'slot');
        b2.dataset.k = 's2';
        askBox.append(b0, b1, b2);
      }

      const micBtn = SR() ? mkRnd('mic', 'Speak', toggleMic, rec ? 'on' : '') : null;
      const goLabel = barKind === 'serve' ? 'Serve!' : 'Say';
      const goBtn = mkBtn(goLabel, () => say(currentBuiltSentence()), 'gold go');
      const clearBtn = dishItems.length ? mkBtn('Clear', () => freshCounter(true), 'soft') : null;

      d.append(...[micBtn, askBox, goBtn, clearBtn].filter(Boolean));
    }

    if (mode === 'won') {
      box.replaceChildren();
      box.classList.remove('menubook');
      box.append(starRow(visitStars, 'big'));
      const face = new Image();
      face.src = '../../assets/monsters/art/' + G.who + '_growing_cheer.webp';
      face.className = 'face';
      face.alt = '';
      box.append(face);

      const p1 = document.createElement('p');
      p1.textContent = dishName ? ('On your menu: ' + dishName) : 'Name your dish for your menu!';
      box.append(p1);

      if (!visitStars[1]) {
        const hint = document.createElement('p');
        hint.className = 's';
        hint.textContent = 'Tip: Ask the guest a question first for the second star!';
        box.append(hint);
      }

      if (!visitStars[2]) {
        const nameRow = document.createElement('div');
        nameRow.className = 'row';
        const quickName = cap(serveSlots[0] + ' ' + serveSlots[1] + ' ' + serveSlots[2]);
        nameRow.append(mkBtn(quickName, () => say('Here is ' + quickName + '.'), 'gold'));
        if (SR()) nameRow.append(mkRnd('mic', 'Say a name', toggleMic, rec ? 'on' : ''));
        box.append(nameRow);
      }

      const actions = document.createElement('div');
      actions.className = 'row';
      actions.append(
        mkBtn(guestIndex < GUESTS.length - 1 ? 'Next guest' : 'Guest 1', () => guest((guestIndex + 1) % GUESTS.length), 'gold'),
        mkBtn('Cook again', () => { mode = 'play'; freshCounter(false); ui(); }),
        mkBtn('My menu', () => { mode = 'menu'; ui(); })
      );
      box.append(actions);
    }

    if (mode === 'menu') {
      box.replaceChildren();
      box.classList.toggle('menubook', !!TEX.o_menu);
      const C = cafeSave();

      const title = document.createElement('p');
      title.textContent = 'My Café Menu';
      box.append(title);

      if (C.menu.length) {
        const list = document.createElement('div');
        list.className = 'menulist';
        for (const m of C.menu.slice(0, 4)) {
          const item = document.createElement('div');
          item.className = 'menuitem';
          const dot = document.createElement('i');
          dot.style.background = m.colour || '#f4b860';
          const span = document.createElement('span');
          span.textContent = m.name;
          item.append(dot, span);
          list.append(item);
        }
        box.append(list);
      } else {
        const emptyP = document.createElement('p');
        emptyP.className = 's';
        emptyP.textContent = 'Cook a happy dish to put it in your menu book!';
        box.append(emptyP);
      }

      const visitsRow = document.createElement('div');
      visitsRow.className = 'visits';
      GUESTS.forEach((gv, idx) => {
        const st = C.stars[gv.id] || 0;
        const unlocked = idx <= (C.at || 0) || st > 0 || idx === guestIndex;
        const vb = mkBtn(String(idx + 1) + (st ? ' ★' + st : ''), () => {
          if (unlocked) guest(idx);
        }, idx === guestIndex ? 'gold' : unlocked ? '' : 'shut');
        visitsRow.append(vb);
      });
      box.append(visitsRow);

      const closeRow = document.createElement('div');
      closeRow.className = 'row';
      closeRow.append(mkBtn('Back to counter', () => { mode = 'play'; ui(); }, 'gold'));
      box.append(closeRow);
    }

    requestAnimationFrame(size);
  }

  /* ---- Speech Recognition (Microphone First) ---- */
  function stopMic() {
    if (rec) {
      const r = rec;
      rec = null;
      r.onend = r.onresult = null;
      try { r.abort(); } catch (e) {}
    }
  }

  function toggleMic() {
    if (!SR()) return;
    if (rec) {
      stopMic();
      ui();
      return;
    }
    snd.hush();
    const r = rec = new (SR())();
    r.lang = 'en-US';
    r.maxAlternatives = 4;
    r.interimResults = true;
    let handled = false;
    r.onresult = e => {
      for (const res of e.results) {
        if (!res.isFinal) {
          $('say').textContent = res[0].transcript;
          $('say').classList.add('on');
          continue;
        }
        for (const alt of res) {
          if (!handled && Sim.hear(alt.transcript)) {
            handled = true;
            say(alt.transcript);
            break;
          }
        }
        if (!handled && res[0]) {
          handled = true;
          say(res[0].transcript);
        }
      }
    };
    r.onend = () => {
      if (rec !== r) return;
      rec = null;
      ui();
    };
    try { r.start(); } catch (e) { rec = null; }
    ui();
  }

  /* ---- Pointer Spring-Damper Hand & Direct Café Taps ---- */
  const raycaster = new V.Raycaster();
  const dragPlane = new V.Plane(new V.Vector3(0, 0, 1), 0);
  let tapStart = null;

  function screenToWorld(cx, cy) {
    raycaster.setFromCamera(new V.Vector2((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2), cam);
    const out = new V.Vector3();
    raycaster.ray.intersectPlane(dragPlane, out);
    return out;
  }

  addEventListener('pointerdown', e => {
    if (e.target !== $('c') || mode !== 'play') return;
    if (openSlot) { closePick(); return; }
    const pt = screenToWorld(e.clientX, e.clientY);
    tapStart = { x: e.clientX, y: e.clientY, wx: pt.x, wy: pt.y, id: e.pointerId };

    /* Find closest physical food body under finger */
    let best = null, bestD = 0.58;
    for (const b of bodies) {
      const p = b.body.translation();
      const d = Math.hypot(pt.x - p.x, pt.y - p.y) - Math.max(b.sx, b.sy) * 0.35;
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }

    if (best) {
      const p = best.body.translation();
      const q = best.body.rotation();
      const local = invRotVec(q, { x: pt.x - p.x, y: pt.y - p.y, z: 0 });
      best.body.wakeUp();
      pullGoals = pullGoals.filter(g => g.b !== best);
      held = {
        id: e.pointerId,
        b: best,
        local,
        to: { x: pt.x, y: pt.y },
        vel: { x: 0, y: 0 },
        moved: false
      };
      snd.play('paper', 0.25);
    }
  });

  addEventListener('pointermove', e => {
    if (!held || e.pointerId !== held.id) return;
    const pt = screenToWorld(e.clientX, e.clientY);
    const dx = pt.x - held.to.x, dy = pt.y - held.to.y;
    const clampedY = Math.max(COUNTER_Y + 0.16, Math.min(view.top - 0.15, pt.y));
    const clampedX = Math.max(0.2 - EDGE, Math.min(EDGE - 0.2, pt.x));
    if (Math.hypot(dx, dy) < 0.85) {
      held.vel.x += (Math.max(-18, Math.min(18, dx / STEP)) - held.vel.x) * 0.35;
      held.vel.y += (Math.max(-18, Math.min(18, dy / STEP)) - held.vel.y) * 0.35;
    }
    held.to.x = clampedX;
    held.to.y = clampedY;
    held.moved = true;
    held.b.body.wakeUp();
  });

  function onPointerRelease(e) {
    const wasTap = tapStart && tapStart.id === e.pointerId && Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) < 12;
    const tapW = tapStart;
    tapStart = null;

    if (held && e.pointerId === held.id) {
      const dropped = held.b;
      held = null;
      const dp = dropped.body.translation();
      /* Check if cheese was physically placed on bread */
      if (dropped.food === 'cheese') {
        const bread = bodies.find(b => b.food === 'bread' && Math.abs(b.body.translation().x - dp.x) < 0.55 && dp.y >= b.body.translation().y);
        if (bread && !dishSteps.includes('put:cheese:bread')) {
          dishSteps.push('put:cheese:bread');
          recomputeDish();
        }
      }
      /* Pre-cue the matching kitchen verb on the word bar when food is dropped into a station */
      for (const k of ['pot', 'blender', 'oven', 'icebox']) {
        if (Math.abs(dp.x - STATIONS[k].x) < STATIONS[k].innerW * 0.65 && dp.y > STATIONS[k].y - 0.2 && (!TALL || dp.y < STATIONS[k].y + 2)) {
          barKind = 'do';
          cookSlots[0] = k === 'pot' ? 'Heat it' : k === 'blender' ? 'Blend it' : k === 'oven' ? 'Bake it' : 'Cool it';
          ui();
          break;
        }
      }
      return;
    }

    /* Quick tap on guest or kitchen station switches word-builder bar naturally */
    if (wasTap && tapW && mode === 'play') {
      const nearGuest = guestActors.find(a => Math.hypot(tapW.wx - a.mesh.position.x, tapW.wy - a.mesh.position.y) < 1.25);
      if (nearGuest) {
        nearGuest.hop = 0.9;
        barKind = 'ask';
        showBub(G.hello, true);
        ui();
        return;
      }
      for (const k of Object.keys(STATIONS)) {
        const S = STATIONS[k];
        if (Math.abs(tapW.wx - S.x) < S.innerW * 0.7 && Math.abs(tapW.wy - (S.y + S.h * 0.45)) < S.h * 0.65) {
          if (k === 'vessel') {
            barKind = 'serve';
            syncServeDefaults();
          } else {
            barKind = 'do';
            cookSlots[0] = k === 'pot' ? 'Heat it' : k === 'blender' ? 'Blend it' : k === 'oven' ? 'Bake it' : 'Cool it';
          }
          snd.play('click', 0.4);
          ui();
          return;
        }
      }
    }
  }
  addEventListener('pointerup', onPointerRelease);
  addEventListener('pointercancel', onPointerRelease);

  /* ---- Pure Force/Impulse Physics Step ---- */
  function stepPhysics() {
    if (!world) return;

    /* 1. Spring-damper finger hand (mirrors blocks-phys.js) */
    if (held && bodies.includes(held.b)) {
      const b = held.b, body = b.body;
      const p = body.translation(), q = body.rotation(), com = body.worldCom();
      const v = body.linvel(), w = body.angvel();
      const rel = rotVec(q, held.local);
      const pg = { x: p.x + rel.x, y: p.y + rel.y, z: p.z + rel.z };
      const rCom = { x: pg.x - com.x, y: pg.y - com.y, z: pg.z - com.z };
      const vg = {
        x: v.x + (w.y * rCom.z - w.z * rCom.y),
        y: v.y + (w.z * rCom.x - w.x * rCom.z)
      };

      const m = body.mass();
      const handC = 2 * 0.85 * Math.sqrt(HAND_K_XY * m);
      const maxF = Math.min(HAND_F_MAX, m * HAND_A_MAX);
      const denX = 1 + STEP * effInvMass(body, rCom, 1, 0, 0) * (handC + STEP * HAND_K_XY);
      const denY = 1 + STEP * effInvMass(body, rCom, 0, 1, 0) * (handC + STEP * HAND_K_XY);

      let fx = (HAND_K_XY * (held.to.x - pg.x) + handC * (held.vel.x - vg.x)) / denX;
      let fy = (HAND_K_XY * (held.to.y - pg.y) + handC * (held.vel.y - vg.y)) / denY - m * GRAVITY * 0.85;
      const fMag = Math.hypot(fx, fy);
      if (fMag > maxF) {
        fx *= maxF / fMag;
        fy *= maxF / fMag;
      }

      const denZ = 1 + STEP * body.invMass() * (HAND_C_Z + STEP * HAND_K_Z);
      const fz = Math.max(-55, Math.min(55, (-HAND_K_Z * com.z - HAND_C_Z * v.z) / denZ));

      body.applyImpulseAtPoint({ x: fx * STEP, y: fy * STEP, z: 0 }, pg, true);
      body.applyImpulse({ x: 0, y: 0, z: fz * STEP }, true);

      /* Gentle planar torque keeps food facing camera without freezing real Z spin */
      const tx = (-HAND_ANG_K * q.x - HAND_ANG_C * w.x) * m * 0.14;
      const ty = (-HAND_ANG_K * q.y - HAND_ANG_C * w.y) * m * 0.14;
      body.applyTorqueImpulse({ x: tx * STEP, y: ty * STEP, z: -w.z * 0.04 * m * STEP }, true);

      if (!held.moved) {
        held.vel.x *= 0.72;
        held.vel.y *= 0.72;
      }
      held.moved = false;
    }

    /* 2. Gentle physical arc forces when helper/kitchen guides food into a pot or blender */
    for (let i = pullGoals.length - 1; i >= 0; i--) {
      const g = pullGoals[i];
      if (g.wait > 0) { g.wait -= STEP; continue; }
      g.ttl -= STEP;
      if (g.ttl <= 0 || !bodies.includes(g.b) || (held && held.b === g.b)) {
        pullGoals.splice(i, 1);
        continue;
      }
      const body = g.b.body, p = body.translation(), v = body.linvel(), m = body.mass();
      /* like a careful hand: up in a free place, over the edge, then let go exactly above */
      const near = Math.abs(g.tx - p.x) < 0.11, lane = g.rim != null && !near && p.y < g.rim;
      const free = TALL && g.ty > COUNTER_Y + SHELF ? (g.tx > 0 ? 0.55 : -0.85) : p.x;
      const dx = Math.max(-1.1, Math.min(1.1, (lane ? free : g.tx) - p.x)), dy = Math.max(-1, Math.min(1.2, g.ty - p.y));
      if (g.rim != null ? near && p.y > g.rim - 0.1 && Math.abs(v.x) < 0.8 : Math.hypot(dx, dy) < 0.25) {
        if (g.rim != null) body.applyImpulse({ x: -v.x * m * 0.9, y: -Math.max(0, v.y) * m, z: 0 }, true);
        pullGoals.splice(i, 1);
        continue;
      }
      const fx = (dx * 42 - v.x * 10) * m;
      const fy = (dy * 48 - v.y * 8 - GRAVITY) * m;
      body.applyImpulse({ x: fx * STEP, y: fy * STEP, z: (-p.z * 18 - v.z * 5) * m * STEP }, true);
    }

    /* 3. Blender swirl impulse */
    if (blendSpin > 0) {
      blendSpin = Math.max(0, blendSpin - STEP);
      const bx = STATIONS.blender.x;
      for (const b of bodies) {
        const p = b.body.translation();
        if (Math.abs(p.x - bx) < 0.7 && p.y > STATIONS.blender.y - 0.1) {
          const m = b.body.mass();
          b.body.applyImpulse({ x: Math.sin(performance.now() * 0.03 + p.y * 5) * 8 * m * STEP, y: 4.5 * m * STEP, z: 0 }, true);
        }
      }
    }

    /* 4. Gentle Z-plane guide on all free foods so nothing drifts behind or out of the counter */
    for (const b of bodies) {
      if (held && held.b === b) continue;
      const p = b.body.translation();
      if (Math.abs(p.z) > 0.08 && !b.body.isSleeping()) {
        const v = b.body.linvel(), m = b.body.mass();
        b.body.applyImpulse({ x: 0, y: 0, z: (-p.z * 14 - v.z * 3.5) * m * STEP }, false);
      }
    }

    world.timestep = STEP;
    world.step();

    /* 5. Impact sounds & bounds safety */
    const now = performance.now();
    for (const b of bodies.slice()) {
      const p = b.body.translation(), v = b.body.linvel();
      const sp = Math.hypot(v.x, v.y);
      if (b.vPrev - sp > 2.3 && now - b.lastHit > 130 && (!held || held.b !== b)) {
        b.lastHit = now;
        const sName = b.info.liquid >= 0.7 ? 'bubble' : b.info.crunchy ? 'crunch' : 'drum';
        snd.play(sName, Math.min(0.45, (b.vPrev - sp) * 0.07), 1.05);
      }
      b.vPrev = sp;
      if (p.y < -8 || Math.abs(p.x) > 8.5) {
        /* Return dropped food gently onto counter ledge via new spawn rather than losing child's food */
        const fid = b.food;
        removeFoodBody(b);
        spawnFoodBody(fid, 0, COUNTER_Y + 1.8);
      }
    }
  }

  /* ---- Responsive Camera Framing Across 390x844, 844x390, 1366x768, 1920x1080 ---- */
  function size() {
    const w = innerWidth, h = innerHeight;
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    ren.setSize(w, h, false);
    cam.aspect = w / h;

    const dockH = (mode === 'play' && $('dock') && !$('dock').classList.contains('off')) ? $('dock').offsetHeight : 64;
    const topPad = h < 480 ? 58 : 74;
    const usableFrac = Math.max(0.42, 1 - (dockH + topPad) / h);

    const needW = TALL ? 5.75 : 9.5;
    const bottomY = COUNTER_Y - 0.35;
    const topNeedY = TALL ? 3.6 : 1.95;
    const spanY = topNeedY - bottomY;

    const k = Math.max(needW / w, spanY / (h * usableFrac));
    view.w = k * w;
    view.h = k * h;
    const midUsablePx = topPad + (h - topPad - dockH) * 0.52;
    const cyOffset = (midUsablePx - h * 0.5) * k;
    const cy = (bottomY + topNeedY) * 0.5 + cyOffset;
    view.cy = cy;
    view.top = cy + view.h * 0.5;

    const dist = (h * k * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
    cam.position.set(0, cy + 0.55, dist + 0.65);
    cam.lookAt(0, cy - 0.05, 0);
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size);

  /* ---- Animation Loop ---- */
  let lastT = performance.now(), acc = 0, clock = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    clock += dt;

    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 8) {
      stepPhysics();
      acc -= STEP;
      steps++;
    }
    if (steps >= 8) acc = 0;

    /* Sync food meshes & pop-in spring */
    for (const b of bodies) {
      const p = b.body.translation(), r = b.body.rotation();
      if (curDish.blended) b.cutScale += (0.55 - b.cutScale) * Math.min(1, dt * 3); // the blender makes small pieces
      const u = Math.min(1, (now - b.born) / 240);
      const pop = (u < 1 ? 1 + 1.5 * Math.pow(u - 1, 3) + 0.6 * Math.pow(u - 1, 2) : 1) * b.cutScale;
      b.group.position.set(p.x, p.y, p.z);
      b.group.quaternion.set(r.x, r.y, r.z, r.w);
      b.group.scale.setScalar(pop);
    }

    /* Sync melting ice cubes */
    for (const ic of iceCubes.slice()) {
      ic.melt -= dt * ic.rate;
      if (ic.melt <= 0.12) {
        removeIceCube(ic);
        continue;
      }
      const p = ic.body.translation(), r = ic.body.rotation();
      ic.mesh.position.set(p.x, p.y, p.z);
      ic.mesh.quaternion.set(r.x, r.y, r.z, r.w);
      ic.mesh.scale.setScalar(ic.melt);
    }

    /* Sync real mixed liquid level & colour inside vessels */
    for (const k of Object.keys(stationObjs)) {
      const st = stationObjs[k];
      const tgt = st.targetLv || 0;
      st.liqLv += (tgt - st.liqLv) * Math.min(1, dt * 5.5);
      if (st.liqLv > 0.03 && (k !== 'vessel' || st.top)) { // a flat plate holds no drink
        st.liqMesh.visible = true;
        if (st.top) {
          st.liqMesh.scale.set(st.top.rx * 0.97, st.top.ry * 0.94, 1);
          st.liqMesh.position.set(st.top.x, st.top.y - (1 - Math.min(1, st.liqLv)) * 0.16, 0);
        } else {
          const lh = Math.max(0.05, st.cfg.wallH * 0.85 * st.liqLv);
          st.liqMesh.scale.y = lh;
          st.liqMesh.position.y = st.cfg.floor + lh * 0.5;
        }
        st.liqMat.color.lerp(st.liqCol, Math.min(1, dt * 6));
      } else {
        st.liqMesh.visible = false;
      }
    }

    stepPuffs(dt);
    stepGuests(dt, clock);
    ren.render(sc, cam);
  }

  /* ---- Top Chrome Buttons (Back to Mender Games Room, Sound, Menu Book) ---- */
  const goHome = () => {
    try { sessionStorage.setItem('mender_go', 'games'); } catch (e) {}
    location.href = 'index.html' + location.search + location.hash;
  };
  $('back').onclick = () => {
    if (mode !== 'play') {
      mode = 'play';
      ui();
      return;
    }
    goHome();
  };
  $('sound').onclick = () => {
    snd.toggle();
    $('sound').classList.toggle('off', !snd.isOn());
  };
  $('sound').classList.toggle('off', !snd.isOn());
  $('menuBtn').onclick = () => {
    snd.play('paper', 0.45);
    mode = mode === 'menu' ? 'play' : 'menu';
    ui();
  };

  /* ---- Public Test & Inspection API: window.LivingCafe ---- */
  function state() {
    return {
      ready: !!world,
      mode,
      guestIndex,
      guestId: G.id,
      who: G.who,
      withWho: G.withWho || null,
      hello: G.hello,
      bub: $('bub').textContent,
      say: $('say').textContent,
      asked: askedHelpful,
      dishName,
      items: curDish.items,
      steps: curDish.steps,
      dish: curDish,
      lastTaste,
      stars: visitStars.slice(),
      starCount: visitStars[0] + visitStars[1] + visitStars[2],
      menu: cafeSave().menu.slice(),
      bodies: bodies.map(b => ({
        food: b.food,
        x: +b.body.translation().x.toFixed(2),
        y: +b.body.translation().y.toFixed(2),
        vx: +b.body.linvel().x.toFixed(2),
        vy: +b.body.linvel().y.toFixed(2)
      }))
    };
  }

  function pt(x, y, z = 0) {
    const v = new V.Vector3(x, y, z).project(cam);
    return [(v.x + 1) * 0.5 * innerWidth, (1 - v.y) * 0.5 * innerHeight];
  }

  window.LivingCafe = {
    sim: Sim,
    lines,
    state,
    say,
    guest,
    clear: () => freshCounter(false),
    pt,
    stations: () => {
      const out = {};
      for (const k of Object.keys(STATIONS)) {
        const S = STATIONS[k];
        out[k] = pt(S.x, S.y + S.h * 0.45);
      }
      return out;
    },
    skip: (sec = 1) => {
      const n = Math.max(1, Math.round(sec / STEP));
      for (let i = 0; i < n; i++) stepPhysics();
      return state();
    }
  };

  /* ---- Fast Startup: Monsters & Rapier Immediately, Part 9 Café Art Non-Blocking ---- */
  (async () => {
    const monsterLoads = ['florasprout', 'emberwing', 'aquafind', 'sparktail'].flatMap(n =>
      ['', '_cheer', '_oops', '_think'].map(k =>
        loadTex(n + k, '../../assets/monsters/art/' + n + '_growing' + k + '.webp', { first: true })
      )
    );
    await Promise.all([
      ...monsterLoads,
      loadTex('b_cafe', 'cafe/b_cafe.webp', { first: true }).then(t => { if (t) $('back3').style.backgroundImage = 'url(cafe/b_cafe.webp)'; }),
      loadTex('t_wood', 'blocks/t_wood.webp', { repeat: true, first: true }),
      ...['k_pot', 'k_blender', 'k_oven', 'k_icebox', 'k_plate'].flatMap(k => [
        loadTex(k, 'cafe/' + k + '.webp', { chroma: true, first: true }),
        ...(k !== 'k_plate' ? [loadTex(k + '_front', 'cafe/' + k + '_front.webp', { first: true })] : [])
      ]),
      document.fonts ? document.fonts.load('900 40px Nunito').catch(() => {}) : Promise.resolve(),
      RA.init()
    ]);

    world = new RA.World({ x: 0, y: GRAVITY, z: 0 });
    if (world.integrationParameters) world.integrationParameters.numSolverIterations = 10;
    else world.numSolverIterations = 10;

    buildCounterAndStations();
    size();

    /* Background non-blocking load of all Part 9 painted café pictures */
    loadTex('b_cafe', 'cafe/b_cafe.webp').then(t => {
      if (t) $('back3').style.backgroundImage = 'url(cafe/b_cafe.webp)';
    });
    loadTex('o_menu', 'cafe/o_menu.webp').then(t => {
      if (t) $('menuBtn').style.backgroundImage = 'url(cafe/o_menu.webp)';
    });
    for (const f of FOOD_KEYS) loadTex('f_' + f, 'cafe/f_' + f + '.webp', { chroma: true });
    for (const k of ['k_pot', 'k_blender', 'k_oven', 'k_icebox', 'k_cup', 'k_bowl', 'k_plate']) {
      loadTex(k, 'cafe/' + k + '.webp', { chroma: true });
      if (k !== 'k_plate') loadTex(k + '_front', 'cafe/' + k + '_front.webp');
    }
    for (const x of ['x_steam', 'x_smoke', 'x_flame']) {
      loadTex(x, 'cafe/' + x + '.webp', { chroma: true });
    }

    if (!manualGuest) {
      const startIdx = Math.min(GUESTS.length - 1, cafeSave().at || 0);
      guest(startIdx);
    } else {
      spawnGuestsForVisit(G);
      if (dishItems.length && !bodies.length) {
        const savedItems = dishItems.slice();
        dishItems = [];
        deliverFoodOrder(savedItems);
      }
      ui();
    }

    const loop = t => {
      frame(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(t => {
      lastT = t;
      loop(t);
    });
  })();
})();
