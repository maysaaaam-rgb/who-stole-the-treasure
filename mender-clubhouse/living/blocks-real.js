/* Word Blocks (Real Physics — Stage 2: Moving Things).
   Every block, wheel, boat, car and monster is a free 3D body driven only by real forces:
   weight, grip, bounce, a force-limited spring hand, a stiff rope and big hook,
   revolute wheel axles with velocity motors, multi-part Archimedes water buoyancy and drag,
   and an upright-balanced monster whose foot push never exceeds its surface grip. */
(() => {
  'use strict';

  const SIZE = {
    block: { small: [0.8, 0.8], big: [1.5, 1.5], long: [3.2, 0.4], tall: [0.8, 2.4] },
    wheel: { small: [0.8, 0.8], big: [1.3, 1.3] },
    roof:  { small: [1.6, 0.8], big: [3.4, 1.3] }
  };
  const COL = { red: '#e0533f', blue: '#4f93dd', yellow: '#f2bd3d', green: '#58b368' };
  const MAT_TEX = { wooden: 't_wood', metal: 't_metal', ice: 't_ice', rubber: 't_rubber', stone: 't_stone' };
  const SLOTS = [['small', 'big', 'long', 'tall'], Object.keys(COL), Object.keys(MAT_TEX), Object.keys(SIZE)];
  const phrase = w => 'a ' + w.join(' ');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const dims = w => SIZE[w[3]][w[0]];
  const fit = w => {
    if (w[2] === 'wood') w[2] = 'wooden';
    if (!SIZE[w[3]]) w[3] = 'block';
    if (!SIZE[w[3]][w[0]]) w[0] = 'big';
    if (!COL[w[1]]) w[1] = 'yellow';
    if (!MAT_TEX[w[2]]) w[2] = 'wooden';
    return w;
  };

  /* the sentence starts empty: the child decides every word. EMPTY = what stands on a word that is not chosen yet, ASK = how the monster asks for it */
  const EMPTY = ['size?', 'colour?', 'made of?', 'what?'], ASK = ['How big is it?', 'What colour is it?', 'What is it made of?', 'What do you need?'];
  const FIRST = [3, 0, 1, 2]; // he asks for the thing first, then its size, colour and material
  const tidy = w => { if (w[3] && w[0] && !SIZE[w[3]][w[0]]) w[0] = ''; return w; }; // a wheel is never long or tall
  const lacks = w => FIRST.find(i => !w[i]) ?? -1;

  /* English sentences and jobs kept verbatim (§2 & §5) */
  const JOBS = [
    { id: 'bridge', name: 'Bridge', who: 'florasprout', few: 3, test: 'Walk!', 3: ['I want to cross the river.', 'Please build a bridge.', 'Be careful: ice is slippery!'], 4: ['I want to cross the river, but there is no bridge.', 'Please build one. Be careful, because ice is slippery.'], win: 'Thank you! I like your bridge.', bad: 'Splash! The water is cold!', stuck: 'I can\'t walk here. Make it flat.', slip: 'Whoa! The ice is too slippery!', hint: 'Put a tall block in the water first.', say: ['My bridge is strong.'], toy: 'This is my bridge.' },
    { id: 'tower', name: 'Tower', who: 'emberwing', few: 4, test: 'Wind!', 3: ['Can you build a tall tower?', 'It must be taller than the lamp.', 'The wind is strong today!'], 4: ['Can you build a tower that is taller than the lamp?', 'The wind is strong today, so think about heavy blocks.'], win: 'Your tower is still standing!', bad: 'The wind was too strong!', stuck: 'It is not taller than the lamp.', hint: 'Stone and metal are heavy.', say: ['My tower is taller than the lamp.'], toy: 'This is my tower.' },
    { id: 'house', name: 'House', who: 'aquafind', few: 3, test: 'Rain!', 3: ['The cat needs a house.', 'It is going to rain.', 'Ice melts in warm rain.'], 4: ['The cat needs a house, because it is going to rain.', 'Don\'t use ice on top. It melts in warm rain.'], win: 'The cat is dry and happy!', bad: 'Oh no! The cat is wet!', stuck: 'Oh no! The cat is wet!', hint: 'First two walls, then a big roof.', say: ['The cat is dry.', 'The roof is on top.'], toy: 'This is my house.' },
    { id: 'boat', name: 'Boat', who: 'sparktail', few: 2, test: 'Jump in!', 3: ['I can\'t swim!', 'Please build a boat for me.', 'Some blocks float. Some blocks sink.'], 4: ['I can\'t swim, so I need a boat.', 'Which blocks float, and which blocks sink? Try them!'], win: 'Wow! Your boat floats!', bad: 'Help! The boat is sinking!', hint: 'Wood floats. Metal sinks.', say: ['My boat floats.'], toy: 'This is my boat.' },
    { id: 'steps', name: 'Steps', who: 'emberwing', few: 3, test: 'Climb!', 3: ['I want the star.', 'It is very high.', 'I can only jump on small steps.'], 4: ['The star is very high, and I can only jump a little.', 'Please build some steps for me.'], win: 'I have the star! Thank you!', bad: 'This step is too high for me.', stuck: 'This step is too high for me.', hint: 'Start low. Then go higher.', say: ['My steps go up.'], toy: 'These are my steps.' },
    { id: 'wall', name: 'Wall', who: 'aquafind', few: 3, test: 'Ball!', 3: ['A big stone ball is coming!', 'The cat is sleeping.', 'Please stop the ball!'], 4: ['A big stone ball is going to roll down the hill.', 'Please stop it before it wakes the cat!'], win: 'You stopped the ball!', bad: 'Oh no! The cat is awake!', hint: 'Light blocks move. Heavy blocks stay.', say: ['My wall is heavy.', 'The cat is sleeping.'], toy: 'This is my wall.' },
    { id: 'car', name: 'Car', who: 'sparktail', few: 3, test: 'Drive!', 3: ['I am late for the party!', 'Please build a car for me.', 'Put wheels on a long block.'], 4: ['I am late for the party, so I need a fast car.', 'Put the wheels on a long block, and I will sit on top.'], win: 'What a great car!', bad: 'Oops! I fell off the car!', stuck: 'The car can\'t get there.', nowheel: 'A car needs two wheels.', hint: 'Move a wheel onto the block. It stays there.', say: ['My car has two wheels.'], toy: 'This is my car.' },
    { id: 'shake', name: 'Shaking ground', who: 'florasprout', few: 4, test: 'Shake!', 3: ['The ground is going to shake!', 'Build a high tower.', 'It must not fall down.'], 4: ['The ground is going to shake very hard.', 'Build a tower higher than me that doesn\'t fall down.'], win: 'It is still standing! Well done!', bad: 'Crash! It fell down!', stuck: 'Make it higher, please.', hint: 'Make it wide at the bottom.', say: ['My tower did not fall down.'], toy: 'This is my strong tower.' },
    { id: 'free', name: 'My own idea', who: 'florasprout', few: 99, test: 'It is ready!', 3: ['Build anything you want!', 'A robot? A castle? A train?'], 4: ['Build anything you want!', 'Then tell me about it.'], win: 'Wow! Tell me about it.', hint: 'You can use wheels and roofs too.', say: ['I built this!'], toy: 'I built this!' }
  ];
  const T = {
    hi: 'What do you need? Tell me!',
    many: 'That is enough blocks!',
    say: 'Say: a long red metal block.',
    none: 'You need some blocks first.',
    tell: 'Now tell me about it!',
    well: 'Well done, builder!',
    hot: 'The ice is melting!',
    on: 'The wheel is on!',
    home: 'It is in your room now.',
    again: 'Try again! You can do it.'
  };
  const ALL = SLOTS[3].flatMap(d => Object.keys(SIZE[d]).flatMap(a => SLOTS[1].flatMap(b => SLOTS[2].map(c => [a, b, c, d]))));
  const lines = () => [...JOBS.flatMap(j => [...j[3], ...j[4], j.win, j.bad, j.stuck, j.slip, j.nowheel, j.hint, j.toy, ...j.say]), ...Object.values(T), ...ASK, ...ALL.map(w => cap(phrase(w)) + '.')].filter(Boolean);

  function words(text, least = 2) {
    const t = ' ' + text.toLowerCase().replace(/[^a-z ]/g, ' ') + ' ';
    const like = {
      wooden: 'wooden|wood|would', metal: 'metal|medal|mental', ice: 'ice|eyes|nice', rubber: 'rubber|robber', stone: 'stone|stones',
      red: 'red|read', blue: 'blue|blew', yellow: 'yellow', green: 'green|grin',
      small: 'small|little', big: 'big|pig', long: 'long', tall: 'tall|toll',
      block: 'block|blocks|black|blog', wheel: 'wheel|wheels|will|we ll', roof: 'roof|roofs|rough|woof'
    };
    const r = SLOTS.map(S => S.find(w => new RegExp(' (' + like[w] + ') ').test(t)) || '');
    return r.filter(Boolean).length >= least ? r : null;
  }

  if (typeof document === 'undefined' || !document.getElementById('c')) {
    (typeof window === 'undefined' ? globalThis : window).LivingBlocks = { lines, words, JOBS, phrase };
    return;
  }

  /* Stage 2 opens Bridge, Boat, Steps, Car, and My own idea; the other four stay closed */
  const OPEN_IDS = new Set(['bridge', 'boat', 'steps', 'car', 'free']);
  const OPEN_ORDER = JOBS.map((j, i) => OPEN_IDS.has(j.id) ? i : -1).filter(i => i >= 0);
  const FREE_INDEX = JOBS.findIndex(j => j.id === 'free');

  const $ = id => document.getElementById(id);
  const snd = window.LivingSound;
  const V = window.THREE;
  const BP = window.BlocksPhys;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const S = window.LivingThings.me();
  const g4 = /^g4/.test((S.hw || {}).unit || '') ? 4 : 3;
  const D = BP.DEPTH;

  const TEX = {}, IMG = {}, GEO_CACHE = {}, LBL_CACHE = {};
  const byPhysId = new Map();
  const ropeViews = new Map();
  const puffs = [];
  const rings = [];

  let phys = null;
  let job = 0, J = JOBS[0];
  let B = [];
  let pickd = ['', '', '', ''];
  let mode = 'load';
  let sel = null, drag = null, pal = null, waterView = null;
  let stageMeshes = [];
  let props = [];
  let freeEdgeX = 4.55;
  let run = 0, rec = null, slot = -1, said = [], used = 0, spoke = 0, idle = 0, lost = 0, stars = [0, 0, 0];
  let testBest = 0, testStill = 0; // how far the monster came, and for how long he came no further
  let testT = 0, swimFailT = 0, boatStayT = 0, shelfStayT = 0, carBlock = null, carMotorOn = false;
  let view = { w: 12, h: 7, top: 6.4, cy: 2.5, cx: 0, dist: 16, dock: 90, k: 0.015 };
  let camShake = 0, camShakeT = 0;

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
  const cam = new V.PerspectiveCamera(26, 1, 0.1, 100);
  const sun = new V.DirectionalLight('#fff0d2', 2.65);
  sun.position.set(-5.2, 11.5, 9.2);
  sun.castShadow = true;
  const shSize = 1024;
  sun.shadow.mapSize.set(shSize, shSize);
  Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 10, bottom: -5, near: 1.5, far: 36 });
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.008;
  sc.add(sun, new V.HemisphereLight('#dfeeff', '#8a6a4a', 0.92));

  const load = (n, src) => new Promise(ok => window.livingPic(src, i => {
    const t = new V.Texture(i);
    t.colorSpace = V.SRGBColorSpace;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = V.RepeatWrapping;
    t.needsUpdate = true;
    TEX[n] = t;
    IMG[n] = i;
    ok();
  }, () => ok()));

  const say = (t, quiet) => {
    $('say').textContent = t;
    $('say').classList.add('on');
    clearTimeout(say.t);
    say.t = setTimeout(() => $('say').classList.remove('on'), Math.max(2600, t.length * 95));
    return quiet ? 0 : snd.read(t);
  };

  /* 3D geometry matching Rapier colliders flush to < 0.1 mm so shadows touch with zero gap */
  function round(w, h, d) {
    const r = Math.min(0.065, w * 0.14, h * 0.14, d * 0.22);
    const s = new V.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x, -h / 2);
    s.lineTo(x, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
    s.lineTo(w / 2, y);
    s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
    s.lineTo(-x, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y);
    s.lineTo(-w / 2, -y);
    s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
    const g = new V.ExtrudeGeometry(s, {
      depth: Math.max(0.01, d - r * 2),
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: 0.0001,
      bevelSegments: 2,
      curveSegments: 5
    });
    g.translate(0, 0, -Math.max(0.01, d - r * 2) / 2);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.42 + 0.5, u.getY(i) * 0.42 + 0.5);
    return g;
  }

  function zUV(g) {
    const p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < u.count; i++) {
      const side = Math.abs(n.getZ(i)) < 0.5;
      u.setXY(
        i,
        side ? (Math.abs(n.getX(i)) > 0.7 ? p.getY(i) : p.getX(i)) * 0.42 : p.getX(i) * 0.42 + 0.5,
        side ? p.getZ(i) * 0.42 : p.getY(i) * 0.42 + 0.5
      );
    }
    return g;
  }

  function shape(w, sx, sy) {
    const key = w[3] + ':' + w[0];
    if (GEO_CACHE[key]) return GEO_CACHE[key];
    let g;
    if (w[3] === 'block') {
      g = zUV(round(sx, sy, D));
    } else if (w[3] === 'wheel') {
      const s = new V.Shape();
      s.absarc(0, 0, sx / 2 - 0.04, 0, Math.PI * 2, false);
      g = new V.ExtrudeGeometry(s, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 2,
        curveSegments: 40
      });
      g.translate(0, 0, -0.17);
      g = zUV(g);
    } else {
      const s = new V.Shape();
      s.moveTo(-sx / 2, -sy / 2);
      s.lineTo(sx / 2, -sy / 2);
      s.lineTo(0, sy / 2);
      s.closePath();
      g = new V.ExtrudeGeometry(s, { depth: D, bevelEnabled: false });
      g.translate(0, 0, -D / 2);
      g = zUV(g);
    }
    GEO_CACHE[key] = g;
    return g;
  }

  function label(word, x, y, cacheKey) {
    if (LBL_CACHE[cacheKey]) return LBL_CACHE[cacheKey];
    const c = document.createElement('canvas');
    const W = 512, H = Math.max(96, Math.round(W * y / x));
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.translate(W / 2, H / 2);
    const up = H > W * 1.6;
    if (up) g.rotate(-Math.PI / 2);
    const L = up ? H : W, Dp = up ? W : H;
    let f = Math.min(Dp * 0.62, 200);
    do { g.font = '900 ' + f + 'px Nunito,sans-serif'; f *= 0.94; } while (g.measureText(word).width > L * 0.8);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = f * 0.16;
    g.lineJoin = 'round';
    g.strokeStyle = '#fff8ecd9';
    g.strokeText(word, 0, 0);
    g.fillStyle = '#3b2a1a';
    g.fillText(word, 0, 0);
    const t = new V.CanvasTexture(c);
    t.colorSpace = V.SRGBColorSpace;
    LBL_CACHE[cacheKey] = t;
    return t;
  }

  function attachVisual(pb) {
    const w = pb.w;
    const sx = pb.sx, sy = pb.sy, wh = w[3] === 'wheel';
    const matName = w[2];
    const mat = new V.MeshStandardMaterial({
      map: TEX[MAT_TEX[matName]] || null,
      color: new V.Color(COL[w[1]]).lerp(new V.Color('#ffffff'), matName === 'ice' ? 0.34 : 0.1),
      roughness: matName === 'metal' ? 0.34 : matName === 'ice' ? 0.12 : matName === 'rubber' ? 0.68 : 0.84,
      metalness: matName === 'metal' ? 0.42 : 0,
      transparent: matName === 'ice',
      opacity: matName === 'ice' ? 0.84 : 1
    });
    const mesh = new V.Mesh(shape(w, sx, sy), mat);
    mesh.castShadow = mesh.receiveShadow = true;

    const lx = wh ? sx * 0.8 : w[3] === 'roof' ? sx * 0.5 : sx * 0.96;
    const ly = wh ? sy * 0.5 : w[3] === 'roof' ? sy * 0.5 : sy * 0.96;
    const word = matName === 'wooden' ? 'wood' : matName;
    const tagTex = label(word, lx, ly, word + ':' + w[3] + ':' + w[0]);
    const tagMat = new V.MeshBasicMaterial({ map: tagTex, transparent: true, depthWrite: false });
    const tagZ = (wh ? BP.WHEEL_HALF_DEPTH : D / 2) + 0.012;
    const tagY = w[3] === 'roof' ? -sy * 0.2 : 0;

    const tagFront = new V.Mesh(new V.PlaneGeometry(lx, ly), tagMat);
    tagFront.position.set(0, tagY, tagZ);
    const tagBack = new V.Mesh(new V.PlaneGeometry(lx, ly), tagMat);
    tagBack.position.set(0, tagY, -tagZ);
    tagBack.rotation.y = Math.PI;
    mesh.add(tagFront, tagBack);
    sc.add(mesh);

    const entry = {
      phys: pb,
      w: pb.w,
      mesh,
      body: pb.body,
      col: pb.col,
      sx,
      sy,
      sz: pb.sz,
      zShift: 0,
      born: performance.now(),
      squash: 0,
      squashT: 9
    };
    mesh.userData.entry = entry;
    B.push(entry);
    byPhysId.set(pb.id, entry);
    return entry;
  }

  function spawnBlock(spec, x, y, a = 0, z = 0) {
    const w = fit(BP.parseSpec(spec));
    const pb = phys.addBlock(w, x, y, z, a);
    return attachVisual(pb);
  }

  const parkOff = () => 1.15 - (innerWidth < 500 ? 108 : 138) * view.k - 0.75;
  function spawnOnRope(spec, x) {
    const w = fit(BP.parseSpec(spec));
    const pb = phys.deliverBlock(w, x, view.top, { parkOffset: parkOff() }); // below the words, so the hook can be seen
    return attachVisual(pb);
  }

  function removeEntry(entry, fromPhys) {
    if (!entry) return;
    sc.remove(entry.mesh);
    entry.mesh.material.dispose();
    byPhysId.delete(entry.phys.id);
    B = B.filter(q => q !== entry);
    if (sel === entry) sel = null;
    if (drag && drag.entry === entry) drag = null;
    if (!fromPhys) phys.removeBlock(entry.phys);
  }

  /* Visual particles: watercolour dust puffs (g_dust), ice chips (t_ice), splashes (g_splash) & water rings (g_ring) */
  const unitPlane = new V.PlaneGeometry(1, 1);

  function spawnDust(pt, count, scaleBase, isIceChip) {
    const tex = isIceChip ? TEX.t_ice : TEX.g_dust;
    if (!tex) return;
    for (let i = 0; i < count; i++) {
      if (puffs.length >= 28) {
        const old = puffs.shift();
        sc.remove(old.mesh);
        old.mesh.material.dispose();
      }
      const mat = new V.MeshBasicMaterial({
        map: tex,
        color: isIceChip ? '#e8f7ff' : '#fff6e8',
        transparent: true,
        opacity: isIceChip ? 0.88 : 0.68,
        depthWrite: false,
        toneMapped: false
      });
      const m = new V.Mesh(unitPlane, mat);
      const ang = (Math.random() - 0.5) * Math.PI * 0.9;
      const spd = (isIceChip ? 2.4 : 1.3) * (0.5 + Math.random() * 0.8);
      const s0 = scaleBase * (0.75 + Math.random() * 0.55);
      m.position.set(
        pt.x + (Math.random() - 0.5) * 0.35,
        pt.y + (Math.random() - 0.2) * 0.18,
        pt.z + 0.58 + Math.random() * 0.15
      );
      m.rotation.z = Math.random() * Math.PI * 2;
      m.scale.set(s0, s0, 1);
      sc.add(m);
      puffs.push({
        mesh: m,
        vx: Math.sin(ang) * spd,
        vy: Math.cos(ang) * spd * (isIceChip ? 1.15 : 0.55) + 0.35,
        vz: (Math.random() - 0.5) * 0.5,
        vr: (Math.random() - 0.5) * 5,
        grav: isIceChip ? -14 : 0.6,
        minY: -9,
        s0,
        grow: isIceChip ? -0.35 : 1.25,
        age: 0,
        life: isIceChip ? 0.38 : 0.44,
        op0: mat.opacity
      });
    }
  }

  function spawnSplash(info) {
    const k = Math.max(0.2, Math.min(1, info.intensity || 0.45));
    const splashTex = TEX.g_splash || TEX.g_dust;
    if (splashTex) {
      const n = TEX.g_splash ? (1 + Math.round(k * 3)) : (2 + Math.round(k * 3));
      for (let i = 0; i < n; i++) {
        if (puffs.length >= 28) {
          const old = puffs.shift();
          sc.remove(old.mesh);
          old.mesh.material.dispose();
        }
        const mat = new V.MeshBasicMaterial({
          map: splashTex,
          color: TEX.g_splash ? '#ffffff' : '#dff4ff',
          transparent: true,
          opacity: TEX.g_splash ? 0.92 : 0.76,
          depthWrite: false,
          toneMapped: false
        });
        const m = new V.Mesh(unitPlane, mat);
        const spread = (i / Math.max(1, n - 1) - 0.5) * (0.7 + k * 0.8) + (Math.random() - 0.5) * 0.25;
        const s0 = (TEX.g_splash ? 0.55 : 0.26) * (0.7 + k * 0.9);
        m.position.set(info.x + spread * 0.45, info.y + 0.08, info.z + D * 0.5 + 0.16);
        m.rotation.z = -spread * 0.45;
        m.scale.set(s0, s0, 1);
        m.renderOrder = 4;
        sc.add(m);
        puffs.push({
          mesh: m,
          vx: spread * (1.5 + k * 1.8),
          vy: (2.2 + k * 3.4) * (0.78 + Math.random() * 0.35),
          vz: 0,
          vr: -spread * 1.8,
          grav: -15.5,
          minY: info.y - 0.05,
          s0,
          grow: 0.45,
          age: 0,
          life: 0.42 + k * 0.22,
          op0: mat.opacity
        });
      }
    }

    if (TEX.g_ring) {
      if (rings.length >= 10) {
        const old = rings.shift();
        sc.remove(old.mesh);
        old.mesh.material.dispose();
      }
      const mat = new V.MeshBasicMaterial({
        map: TEX.g_ring,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        side: V.DoubleSide,
        toneMapped: false
      });
      const m = new V.Mesh(unitPlane, mat);
      const s0 = 0.42 + k * 0.45;
      m.position.set(info.x, info.y + 0.035, info.z + 0.18);
      m.rotation.x = -Math.PI * 0.42;
      m.scale.set(s0, s0, 1);
      m.renderOrder = 4;
      sc.add(m);
      rings.push({
        mesh: m,
        baseY: info.y,
        s0,
        s1: s0 + 0.9 + k * 1.35,
        age: 0,
        life: 0.72 + k * 0.25,
        op0: 0.82
      });
    }
  }

  function updatePuffs(dt) {
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      if (p.age >= p.life) {
        sc.remove(p.mesh);
        p.mesh.material.dispose();
        puffs.splice(i, 1);
        continue;
      }
      const u = p.age / p.life;
      p.vy += p.grav * dt;
      p.mesh.position.x += p.vx * dt;
      const minY = p.minY !== undefined ? p.minY : 0.03;
      p.mesh.position.y = Math.max(minY, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.z += p.vr * dt;
      const scNow = Math.max(0.04, p.s0 * (1 + p.grow * u));
      p.mesh.scale.set(scNow, scNow, 1);
      p.mesh.material.opacity = p.op0 * (1 - u * u);
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.life) {
        sc.remove(r.mesh);
        r.mesh.material.dispose();
        rings.splice(i, 1);
        continue;
      }
      const u = r.age / r.life;
      const s = r.s0 + (r.s1 - r.s0) * (1 - (1 - u) * (1 - u));
      const wy = (phys && phys.waterLevel(r.mesh.position.x)) ?? r.baseY;
      r.mesh.position.y = wy + 0.035;
      r.mesh.scale.set(s, s, 1);
      r.mesh.material.opacity = r.op0 * (1 - u);
    }
  }

  /* Rope & hook rendering (runs gracefully if g_rope or g_hook is not yet painted) */
  function syncRopes(alpha) {
    const seen = new Set();
    for (const r of phys.ropes) {
      seen.add(r.id);
      let rv = ropeViews.get(r.id);
      if (!rv) {
        rv = { ropeMesh: null, ropeTex: null, horiz: false, hookMesh: null, hookH: 1.05 };
        ropeViews.set(r.id, rv);
      }
      if (!rv.ropeMesh && TEX.g_rope && IMG.g_rope) {
        rv.horiz = IMG.g_rope.width > IMG.g_rope.height * 1.3;
        rv.ropeTex = TEX.g_rope.clone();
        rv.ropeTex.wrapS = rv.ropeTex.wrapT = V.RepeatWrapping;
        rv.ropeTex.colorSpace = V.SRGBColorSpace;
        rv.ropeTex.needsUpdate = true;
        const rMat = new V.MeshBasicMaterial({
          map: rv.ropeTex,
          transparent: true,
          alphaTest: 0.14,
          depthWrite: false,
          side: V.DoubleSide,
          toneMapped: false
        });
        rv.ropeMesh = new V.Mesh(unitPlane, rMat);
        rv.ropeMesh.renderOrder = 2;
        sc.add(rv.ropeMesh);
      }
      if (!rv.hookMesh && TEX.g_hook && IMG.g_hook) {
        const aspect = IMG.g_hook.width / Math.max(1, IMG.g_hook.height);
        const hMat = new V.MeshBasicMaterial({
          map: TEX.g_hook,
          transparent: true,
          alphaTest: 0.18,
          depthWrite: false,
          side: V.DoubleSide,
          toneMapped: false
        });
        rv.hookMesh = new V.Mesh(unitPlane, hMat);
        rv.hookMesh.scale.set(rv.hookH * aspect, rv.hookH, 1);
        rv.hookMesh.renderOrder = 3;
        sc.add(rv.hookMesh);
      }

      const rs = phys.ropeState(r, alpha);
      const topAnchorY = Math.max(rs.ay, view.top + 1.5);
      const dx = rs.hx - rs.ax;
      const dy = rs.hy - topAnchorY;
      const dz = rs.hz - rs.az;
      const tiltZ = Math.atan2(dx, -dy);

      const hookLift = rv.hookMesh ? rv.hookH * 0.84 : 0;
      const endX = rs.hx - Math.sin(tiltZ) * hookLift;
      const endY = rs.hy + Math.cos(tiltZ) * hookLift;
      const endZ = rs.hz;
      const segDx = endX - rs.ax, segDy = endY - topAnchorY;
      const segLen = Math.max(0.05, Math.hypot(segDx, segDy));

      if (rv.ropeMesh) {
        const thick = 0.2 - Math.min(0.04, rs.stretch * 0.3);
        rv.ropeMesh.position.set((rs.ax + endX) * 0.5, (topAnchorY + endY) * 0.5, (rs.az + endZ) * 0.5 + 0.02);
        if (rv.horiz) {
          rv.ropeMesh.rotation.set(0, 0, tiltZ - Math.PI / 2);
          rv.ropeMesh.scale.set(segLen, thick, 1);
          rv.ropeTex.repeat.set(segLen / (thick * 9), 1);
        } else {
          rv.ropeMesh.rotation.set(0, 0, tiltZ);
          rv.ropeMesh.scale.set(thick, segLen, 1);
          rv.ropeTex.repeat.set(1, segLen / (thick * 9));
        }
      }
      if (rv.hookMesh) {
        rv.hookMesh.position.set(
          rs.hx - Math.sin(tiltZ) * (rv.hookH * 0.4),
          rs.hy + Math.cos(tiltZ) * (rv.hookH * 0.4),
          rs.hz + 0.045
        );
        rv.hookMesh.rotation.set(0, 0, tiltZ);
      }
    }

    for (const [id, rv] of ropeViews.entries()) {
      if (!seen.has(id)) {
        if (rv.ropeMesh) { sc.remove(rv.ropeMesh); rv.ropeMesh.material.dispose(); }
        if (rv.ropeTex) rv.ropeTex.dispose();
        if (rv.hookMesh) { sc.remove(rv.hookMesh); rv.hookMesh.material.dispose(); }
        ropeViews.delete(id);
      }
    }
  }

  function onHit(hit) {
    snd.play(hit.sound, hit.vol, hit.rate);
    if (hit.secondarySound && hit.dv > 1.5) {
      snd.play(hit.secondarySound, Math.min(0.45, hit.vol * 0.52), 1.04);
    }

    const eA = hit.a && !hit.a.isGround && !hit.a.isMonster ? byPhysId.get(hit.a.id) : null;
    const eB = hit.b && !hit.b.isGround && !hit.b.isMonster ? byPhysId.get(hit.b.id) : null;
    for (const e of [eA, eB]) {
      if (e && e.w[2] === 'rubber') {
        e.squash = Math.max(e.squash, Math.min(0.22, hit.dv * 0.022));
        e.squashT = 0;
      }
    }

    if ((hit.matA === 'ice' || hit.matB === 'ice') && hit.dv > 3.1) {
      spawnDust(hit.point, Math.min(5, 2 + Math.floor(hit.dv * 0.35)), 0.16, true);
    }
    if (hit.dv > 3.6) {
      const n = Math.min(4, 1 + Math.floor((hit.dv - 2.5) * 0.45));
      spawnDust(hit.point, n, Math.min(0.62, 0.28 + hit.impulse * 0.003), false);
    }
    if (hit.impulse > 42) {
      camShake = Math.max(camShake, Math.min(0.055, (hit.impulse - 42) * 0.00032));
      camShakeT = 0;
    }
  }

  function onOut(pb) {
    const entry = byPhysId.get(pb.id);
    if (entry) {
      removeEntry(entry, true);
      snd.play('paper', 0.3);
    }
  }

  function onWheel(wheel, block, attached) {
    const entry = byPhysId.get(wheel.id);
    if (attached) {
      if (entry) {
        entry.squash = 0.08;
        entry.squashT = 0;
      }
      snd.play('click', 0.7, 0.72);
      if (mode === 'build') say(T.on);
    } else if (mode === 'build') {
      snd.play('paper', 0.3, 0.92);
    }
  }

  function onSplash(info) {
    const k = Math.max(0.15, Math.min(1, info.intensity || 0.4));
    snd.play('bubble', Math.min(0.85, 0.32 + k * 0.52), +(0.95 - k * 0.28).toFixed(2));
    spawnSplash(info);
  }

  function pic(n, h) {
    const i = IMG[n];
    if (!i) return null;
    const m = new V.Mesh(
      new V.PlaneGeometry(h * i.width / i.height, h),
      new V.MeshBasicMaterial({ map: TEX[n], transparent: true, alphaTest: 0.25, toneMapped: false })
    );
    sc.add(m);
    return m;
  }

  function prop(n, h, x, y, z = -0.4) {
    const m = pic(n, h);
    if (m) {
      m.position.set(x, y, z);
      props.push(m);
    }
    return m;
  }

  const VIEW = {
    bridge: [10.6, -3.1, 4.4], tower: [10.3, -0.75, 7.6], house: [8.8, -0.75, 6.2],
    boat: [9.4, -2.3, 4.6], steps: [10.6, -0.75, 6.2], wall: [10.6, -0.75, 5.6],
    car: [10.8, -0.75, 5.2], shake: [9.4, -0.75, 7], free: [9.6, -0.75, 6.8]
  };
  const BACK = { bridge: 'b_river', boat: 'b_lake', house: 'b_garden', wall: 'b_hill', car: 'b_hill', steps: 'b_hill' };

  function disposeMesh(m) {
    if (!m) return;
    sc.remove(m);
    if (Array.isArray(m.material)) m.material.forEach(x => x.dispose());
    else if (m.material) m.material.dispose();
    if (m.geometry && m.geometry !== unitPlane) m.geometry.dispose();
  }

  function wipe() {
    run++;
    stopMic();
    snd.hush();
    for (const e of B.slice()) removeEntry(e, true);
    if (phys) phys.clear(true);
    syncRopes(1);
    for (const m of stageMeshes) disposeMesh(m);
    stageMeshes = [];
    if (waterView) {
      disposeMesh(waterView.front);
      disposeMesh(waterView.topMesh);
      if (waterView.frontMap) waterView.frontMap.dispose();
      if (waterView.topMap) waterView.topMap.dispose();
      waterView = null;
    }
    if (pal && pal.mesh) disposeMesh(pal.mesh);
    pal = null;
    for (const m of props) disposeMesh(m);
    props = [];
    for (const p of puffs) { sc.remove(p.mesh); p.mesh.material.dispose(); }
    puffs.length = 0;
    for (const r of rings) { sc.remove(r.mesh); r.mesh.material.dispose(); }
    rings.length = 0;
    carBlock = null;
    carMotorOn = false;
    sel = drag = null;
    bub('');
  }

  function addStageWall(x, y, w, h, texName, tint, topTex, pOpts = {}) {
    const d = pOpts.d ?? 3.2;
    const z = pOpts.z ?? 0;
    phys.addGround({
      x, y, z, w, h, d,
      friction: pOpts.friction ?? 0.82,
      restitution: pOpts.restitution ?? 0.05
    });
    if (texName) {
      const front = new V.MeshStandardMaterial({
        map: TEX[texName] || null,
        color: tint || '#ffffff',
        roughness: 0.88
      });
      const geom = zUV(round(w, h, d));
      const mats = (topTex && TEX[topTex])
        ? [front, new V.MeshStandardMaterial({ map: TEX[topTex], roughness: 1 })]
        : front;
      const mesh = new V.Mesh(geom, mats);
      mesh.position.set(x, y, z);
      mesh.receiveShadow = mesh.castShadow = true;
      sc.add(mesh);
      stageMeshes.push(mesh);
      return mesh;
    }
    return null;
  }

  function mkTable(lawn) {
    const gw = 30, gh = 14, gd = 14, gz = -1.2;
    addStageWall(0, -7, gw, gh, lawn ? 't_bank' : 't_wood', lawn ? '#ffffff' : '#c08a58', lawn ? 't_grass' : '', {
      d: gd,
      z: gz,
      friction: 0.75
    });
  }

  function mkSea(x, top, w, h) {
    const fg = new V.PlaneGeometry(w, h);
    const fu = fg.attributes.uv;
    for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) * w * 0.16, fu.getY(i) * h * 0.16);
    const frontMap = TEX.t_water ? TEX.t_water.clone() : null;
    if (frontMap) {
      frontMap.wrapS = frontMap.wrapT = V.RepeatWrapping;
      frontMap.needsUpdate = true;
    }
    const front = new V.Mesh(fg, new V.MeshBasicMaterial({
      map: frontMap,
      color: frontMap ? '#ffffff' : '#3f8fb0',
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      toneMapped: false
    }));
    front.position.set(x, top - h * 0.5, D * 0.5 + 0.5);
    front.renderOrder = 3;
    sc.add(front);

    /* Horizontal 3D water-surface sheet so floating blocks visibly cut the waterline in 3D */
    const tg = new V.PlaneGeometry(w, 2.8);
    const tu = tg.attributes.uv;
    for (let i = 0; i < tu.count; i++) tu.setXY(i, tu.getX(i) * w * 0.16, tu.getY(i) * 0.5);
    const topMap = TEX.t_water ? TEX.t_water.clone() : null;
    if (topMap) {
      topMap.wrapS = topMap.wrapT = V.RepeatWrapping;
      topMap.needsUpdate = true;
    }
    const topMesh = new V.Mesh(tg, new V.MeshBasicMaterial({
      map: topMap,
      color: topMap ? '#e8f9ff' : '#58a9c8',
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: V.DoubleSide,
      toneMapped: false
    }));
    topMesh.rotation.x = -Math.PI * 0.5;
    topMesh.position.set(x, top, -0.3);
    topMesh.renderOrder = 2;
    sc.add(topMesh);

    return { front, topMesh, top, h, frontMap, topMap };
  }

  function mkPal(x, y) {
    const m = pic(J.who, 1.75);
    pal = {
      mesh: m,
      startX: x,
      startY: y,
      x,
      y,
      z: 0.3,
      hop: 0,
      face: 1,
      squash: 0,
      squashT: 9,
      autoMood: ''
    };
    if (m) m.position.set(x, y + 0.17, 0.3);
  }

  const tex = (m, n) => { if (m && TEX[n]) { m.material.map = TEX[n]; m.material.needsUpdate = true; } };
  const mood = m => {
    if (!pal) return;
    pal.explicitMood = m || '';
    tex(pal.mesh, J.who + (m ? '_' + m : ''));
  };

  function bub(t) {
    const b = $('bub');
    if (t) b.textContent = t;
    b.classList.toggle('on', !!t);
    clearTimeout(bub.t);
    if (t) bub.t = setTimeout(() => b.classList.remove('on'), Math.max(2600, t.length * 95));
  }
  const talk = t => { bub(t); return snd.read(t); };

  async function note() {
    const r = run;
    for (const s of J[g4]) {
      await snd.read(s);
      if (r !== run) return;
      await wait(220);
    }
  }

  function scene(arg) {
    let idx = FREE_INDEX;
    if (typeof arg === 'string') {
      const found = JOBS.findIndex(j => j.id === arg);
      if (found >= 0) idx = found;
    } else if (typeof arg === 'number' && JOBS[arg]) {
      idx = arg;
    }
    if (!OPEN_IDS.has(JOBS[idx].id)) idx = FREE_INDEX;

    wipe();
    job = idx;
    J = JOBS[idx];
    said = [];
    spoke = 0;
    idle = 0;
    lost = 0;
    testT = 0;
    swimFailT = 0;
    boatStayT = 0;
    shelfStayT = 0;
    stars = [0, 0, 0];
    pickd = ['', '', '', '']; testBest = testStill = 0;

    const id = J.id;
    $('back3').style.backgroundImage = 'url(blocks/' + (BACK[id] || 'b_table') + '.webp)';

    if (id === 'bridge') {
      for (const s of [-1, 1]) {
        addStageWall(s * 11.3, -8, 16, 16, 't_bank', '', 't_grass');
        addStageWall(s * 2.95, -8.4, 0.7, 16, 't_bank', '#d8cdbd');
        for (let k = 0; k < 4; k++) prop('g_tuft', 0.5, s * (4.6 + k * 2.3), -0.12, 1.68);
      }
      addStageWall(0, -9.8, 5.3, 14, 't_bank', '#8fa7b0');
      phys.addWater({ level: -1.95, x: 0, w: 5.3, waves: 0.05 });
      waterView = mkSea(0, -1.95, 5.25, 5);
      mkPal(-4.25, 0.7);
    } else if (id === 'boat') {
      /* Real lake with waves; gentle current turns on during Jump in! so loose boats drift without running away mid-build */
      phys.addWater({ level: 0, x: 0, w: 40, waves: 0.055, drift: 0 });
      waterView = mkSea(0, 0, 40, 9);
      for (const s of [-1, 1]) addStageWall(s * 5.8, 0, 1, 20, '');
      addStageWall(0, -6, 30, 1, '');
      /* Grassy left shore ledge where Sparktail waits dry before jumping/lowering onto the boat */
      addStageWall(-5.3, -3.95, 2.5, 8, 't_bank', '', 't_grass');
      prop('g_tuft', 0.7, -4.2, -0.02, 1.68);
      mkPal(-4.25, 0.75);
    } else if (id === 'steps') {
      mkTable(true);
      for (let k = -4; k < 5; k++) prop('g_tuft', 0.5, k * 2.3, -0.1, 1.68);
      addStageWall(5.2, 1.2, 3.4, 2.4, 't_bank', '', 't_grass');
      prop('g_tuft', 0.5, 4.6, 2.32, 1.68);
      prop('g_star', 0.95, 4.35, 3.0, 0.3);
      mkPal(-4.05, 0.7);
    } else if (id === 'car') {
      mkTable(true);
      for (let k = -4; k < 5; k++) prop('g_tuft', 0.5, k * 2.3, -0.1, 1.68);
      for (const x of [0.4, 2.1]) {
        addStageWall(x, -0.075, 0.7, 0.3, 't_stone', '#cdbf9f', '', { friction: 0.95 });
      }
      prop('g_flag', 1.7, 4.3, 0.8, -0.4);
      mkPal(-4.05, 0.7);
    } else {
      /* "My own idea": wooden table with low, real wooden edges around it so blocks & wheels stay in view */
      mkTable(false);
      freeEdgeX = innerWidth < innerHeight ? 3.55 : 4.55;
      addStageWall(-freeEdgeX, 0.22, 0.36, 0.48, 't_wood', '#b9804e', '', { d: 3.0, z: -0.05, friction: 0.78 });
      addStageWall( freeEdgeX, 0.22, 0.36, 0.48, 't_wood', '#b9804e', '', { d: 3.0, z: -0.05, friction: 0.78 });
      addStageWall(0, 0.22, freeEdgeX * 2 + 0.36, 0.48, 't_wood', '#ad7545', '', { d: 0.36, z: -1.45, friction: 0.78 });
      addStageWall(0, 0.08, freeEdgeX * 2 + 0.36, 0.2,  't_wood', '#c99362', '', { d: 0.28, z:  1.35, friction: 0.78 });
      mkPal(innerWidth < innerHeight ? -2.95 : -3.85, 0.7);
    }

    mode = 'note';
    size();
    ui();
    note();
  }

  /* ---- UI & voice (same layout, buttons >= 56 px, paper style) ---- */
  const btn = (t, f, c = '') => {
    const b = document.createElement('button');
    b.className = 'blk ' + c;
    b.textContent = t;
    b.onclick = () => { snd.play('click', 0.5); f(); };
    return b;
  };
  const rnd = (id, l, f) => {
    const b = document.createElement('button');
    b.className = 'rnd ' + (id === 'ear' ? 'ear' : '');
    if (id !== 'ear') b.id = id;
    b.setAttribute('aria-label', l);
    b.onclick = f;
    return b;
  };
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const won = () => { S.play = S.play || {}; return S.play.build = S.play.build || {}; };
  const row = (n, c = '') => {
    const e = document.createElement('div');
    e.className = 'stars ' + c;
    for (let i = 0; i < 3; i++) {
      const m = new Image();
      m.src = 'blocks/g_star.webp';
      m.alt = '';
      if (!(Array.isArray(n) ? n[i] : i < n)) m.className = 'dim';
      e.append(m);
    }
    return e;
  };

  function nextOpenAfter(idx) {
    const pos = OPEN_ORDER.indexOf(idx);
    return (pos >= 0 && pos < OPEN_ORDER.length - 1) ? OPEN_ORDER[pos + 1] : -1;
  }

  function ui() {
    const d = $('dock'), h = $('sheet'), box = h.firstElementChild;
    const P = (t, c = '') => { const p = document.createElement('p'); p.textContent = t; p.className = c; box.append(p); return p; };
    const R = (...L) => { const r = document.createElement('div'); r.className = 'row'; r.append(...L.filter(Boolean)); box.append(r); };
    slot = -1;
    $('pick').classList.add('off');
    d.replaceChildren();
    d.classList.toggle('off', mode !== 'build');
    h.classList.toggle('off', mode !== 'note' && mode !== 'told');
    $('map').classList.toggle('off', mode !== 'map');
    document.body.dataset.mode = mode;

    if (mode === 'map') {
      const L = $('jobs');
      L.replaceChildren();
      const W = won();
      JOBS.forEach((j, i) => {
        if (!OPEN_IDS.has(j.id)) return; // a place that is not built yet is not shown
        const b = btn(j.name, () => scene(i), W[j.id] ? '' : 'gold');
        if (j.id !== 'free') b.append(row(W[j.id] || 0));
        L.append(b);
      });
    }
    if (mode === 'build') {
      const a = document.createElement('div');
      a.id = 'ask';
      a.append('I need a');
      pickd.forEach((w, i) => {
        const b = btn(w || EMPTY[i], () => open(i), w ? 'slot' : 'slot empty');
        b.dataset.i = i;
        a.append(b);
      });
      a.append('please.');
      const m = SR() ? btn(rec ? 'I am listening' : 'Say it', mic, 'gold talk') : null;
      if (m) { m.id = 'mic2'; if (rec) m.classList.add('on'); }
      const hasPlaced = B.some(b => !b.phys.hanging);
      d.append(a, ...[
        m,
        getBtn(m),
        btn(J.test, test, hasPlaced ? 'go' : ''),
        btn('Note', () => { mode = 'note'; run++; ui(); note(); }, 'note-btn')
      ].filter(Boolean));
    }
    if (mode === 'note') {
      box.replaceChildren();
      const f = new Image();
      f.src = '../../assets/monsters/art/' + J.who + '_growing.webp';
      f.className = 'face';
      f.alt = '';
      box.append(f);
      for (const s of J[g4]) P(s);
      R(
        btn('Build', () => { run++; snd.hush(); mode = 'build'; ui(); if (!B.length) say(T.hi); }, 'gold'),
        rnd('ear', 'Listen again', () => { run++; note(); }),
        btn('Town', () => map())
      );
    }
    if (mode === 'told') {
      box.replaceChildren();
      if (J.id !== 'free') box.append(row(stars, 'big'));
      P(!said.every(q => q.y) ? T.tell : stars[1] || J.id === 'free' ? T.well : 'Can you do it with ' + J.few + ' blocks?');
      said.forEach(q => {
        const e = P(q.t, 'told' + (q.y ? ' yes' : ''));
        e.onclick = async () => {
          const r = ++run;
          if (Array.isArray(q.v)) {
            for (const part of q.v) {
              if (r !== run) return;
              await snd.read(part);
            }
          } else {
            snd.read(q.v || q.t);
          }
          if (!SR()) { q.y = 1; e.classList.add('yes'); heard(); }
        };
      });
      const m = SR() ? rnd('mic', 'Say it', mic) : null;
      if (m) m.classList.toggle('on', !!rec);
      const nxt = nextOpenAfter(job);
      R(
        m,
        btn('To my room', takeHome),
        btn(nxt >= 0 ? 'Next' : 'Town', () => nxt >= 0 ? scene(nxt) : map(), 'gold'),
        btn('Change it', () => { stopMic(); resetTestActor(); mode = 'build'; ui(); })
      );
    }
    requestAnimationFrame(size);
  }

  function getBtn(m) { const b = btn(m ? 'Get it' : 'Ask', () => make()); b.id = 'get'; b.classList.toggle('gold', !m || lacks(pickd) < 0); b.classList.toggle('wait', lacks(pickd) >= 0); return b; }
  function slots() { // the words on the sentence, and is it ready?
    document.querySelectorAll('.slot').forEach((q, k) => { q.textContent = pickd[k] || EMPTY[k]; q.classList.toggle('empty', !pickd[k]); });
    const g = $('get'), no = lacks(pickd) >= 0; if (g) { g.classList.toggle('wait', no); g.classList.toggle('gold', !no || !SR()); }
  }
  function askFor() { // something is missing: the monster asks, and the words for it open
    const i = lacks(pickd); if (i < 0) return false; run++; $('say').classList.remove('on'); mood('think'); talk(ASK[i]); setTimeout(() => mode === 'build' && pal && pal.explicitMood === 'think' && mood(''), 2600);
    slot = -1; open(i); idle = 0; return true;
  }

  function map() {
    wipe();
    mode = 'map';
    $('back3').style.backgroundImage = 'url(blocks/b_town.webp)';
    ui();
  }

  const opts = i => i === 0 ? Object.keys(SIZE[pickd[3] || 'block']) : SLOTS[i];

  function open(i) {
    const p = $('pick');
    if (slot === i) { slot = -1; p.classList.add('off'); mark(); return; }
    slot = i;
    p.replaceChildren();
    for (const w of opts(i)) {
      const b = btn(w, () => {
        pickd[i] = w;
        tidy(pickd);
        slots();
        slot = -1;
        p.classList.add('off');
        mark();
        idle = 0;
        const nx = [i + 1, i + 2, i + 3].map(k => k % 4).find(k => !pickd[k]); // the next empty word opens by itself
        if (nx !== undefined) open(nx);
      }, w === pickd[i] ? 'gold' : '');
      if (i === 1) b.style.color = '#' + new V.Color(COL[w]).multiplyScalar(0.42).getHexString();
      p.append(b);
    }
    p.classList.remove('off');
    p.style.bottom = innerHeight - $('ask').getBoundingClientRect().top + 8 + 'px';
    mark();
  }

  const mark = () => document.querySelectorAll('.slot').forEach((b, i) => b.classList.toggle('open', i === slot));

  function make(voice) {
    if (mode !== 'build') return;
    if (B.length >= 14) { talk(T.many); return; }
    if (askFor()) return;
    slot = -1;
    $('pick').classList.add('off');
    mark();
    const p = fit(pickd.slice());
    const [sx, sy] = dims(p), low = view.top + parkOff() - 1.15 - sy - 0.35; // it must not come down on the building
    const maxSpan = J.id === 'free' ? (freeEdgeX - sx * 0.5 - 0.35) : (view.w / 2 - sx / 2 - 0.35);
    const half = Math.max(0.4, Math.min(view.w / 2 - sx / 2 - 0.35, maxSpan));
    const minX = J.id === 'boat' ? -3.1 : -half;
    let x = 0;
    for (const c of [0, 2.2, -2.1, 3.0, -2.9, 3.8, -3.7]) {
      if (c >= minX && c <= half && !B.some(b => Math.abs(b.phys.curr.x - c) < (Math.max(b.sx, b.sy) + sx) * 0.5 + 0.3 && b.phys.curr.y + b.sy / 2 > low)) {
        x = c;
        break;
      }
    }
    sel = spawnOnRope(p, x);
    idle = 0;
    if (voice) {
      spoke++;
      snd.play('note', 0.5, 1.3);
      if (pal) pal.hop = 1;
    } else {
      snd.play('flutter', 0.4, 1.2);
    }
    say(cap(phrase(p)) + '.');
  }

  function stopMic() {
    if (rec) {
      const r = rec;
      rec = null;
      r.onend = r.onresult = null;
      try { r.abort(); } catch (e) {}
    }
  }

  function mic() {
    if (rec) { stopMic(); ui(); return; }
    snd.hush();
    run++;
    const r = rec = new (SR())();
    r.lang = 'en-US';
    r.maxAlternatives = 5;
    r.interimResults = true;
    let got = false;
    r.onresult = e => {
      for (const q of e.results) {
        if (!q.isFinal) {
          $('say').textContent = q[0].transcript;
          $('say').classList.add('on');
          continue;
        }
        for (const a of q) if (!got) got = hear(a.transcript);
      }
    };
    r.onend = () => {
      if (rec !== r) return;
      rec = null;
      ui();
      if (!got && mode === 'build') say(T.say);
    };
    try { r.start(); } catch (e) { rec = null; }
    ui();
    if (mode === 'build') {
      $('say').textContent = lacks(pickd) < 0 ? cap(phrase(pickd)) + '...' : 'I need a...';
      $('say').classList.add('on');
      clearTimeout(say.t);
    }
  }

  const keep = () => {
    const W = won();
    W[J.id] = Math.max(W[J.id] || 0, stars[0] + stars[1] + stars[2]);
    S.dirty = 1;
    window.LivingThings.save();
  };

  function heard() {
    if (said.every(q => q.y)) {
      stars[2] = 1;
      keep();
      snd.play('clap', 0.6);
      say(T.well);
      ui();
    }
  }

  function hear(t) {
    if (mode === 'told') {
      const h = ' ' + t.toLowerCase().replace(/[^a-z ]/g, '') + ' ';
      const k = said.filter(q => {
        const w = q.t.toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(x => x.length > 2);
        return !q.y && w.filter(x => h.includes(' ' + x + ' ')).length >= Math.max(2, w.length * 0.6);
      });
      k.forEach(q => { q.y = 1; });
      if (k.length) { snd.play('note', 0.5, 1.2); ui(); heard(); }
      return !!k.length;
    }
    const w = words(t, lacks(pickd) >= 0 ? 1 : 2); // one word is enough when he asked for it
    if (!w || mode !== 'build') return false;
    if (w[0] && !w[3] && pickd[3] && !SIZE[pickd[3]][w[0]]) w[3] = 'block';
    pickd = tidy(pickd.map((o, i) => w[i] || o));
    setTimeout(() => { if (mode !== 'build') return; ui(); make(1); }, 60);
    return true;
  }

  /* ---- Stage 2 Live Physics Tests: Bridge, Boat, Steps, Car & My own idea ---- */
  const NUM = ['', '', 'two ', 'three ', 'four ', 'five ', 'six '];

  function findBestCarChassis() {
    const counts = new Map();
    for (const b of B) {
      if (b.w[3] !== 'wheel') continue;
      const host = (b.phys.axle && b.phys.axle.block) || (b.phys._pull && b.phys._pull.block);
      if (host) counts.set(host, (counts.get(host) || 0) + 1);
    }
    let best = null, bestN = 0;
    for (const [blk, n] of counts.entries()) {
      if (n > bestN) { bestN = n; best = blk; }
    }
    return bestN >= 2 ? best : null;
  }

  function resetTestActor() {
    if (phys) {
      phys.walk(0);
      phys.stopMotor();
      phys.removeMonster();
      if (phys.water) phys.water.drift = 0;
    }
    carBlock = null;
    carMotorOn = false;
    testT = 0;
    swimFailT = 0;
    boatStayT = 0;
    shelfStayT = 0;
    if (pal) {
      pal.x = pal.startX;
      pal.y = pal.startY;
      pal.face = 1;
      pal.squash = 0;
      pal.autoMood = '';
      mood('');
    }
  }

  function test() {
    if (mode !== 'build') return;
    if (phys.held) phys.release();
    drag = null;

    /* Remove any ungrabbed blocks still dangling on delivery ropes */
    B.filter(b => b.phys.hanging).forEach(b => removeEntry(b, false));

    if (!B.length && J.id !== 'bridge' && J.id !== 'steps') {
      talk(T.none);
      return;
    }

    if (J.id === 'car') {
      const chassis = findBestCarChassis();
      if (!chassis) {
        mood('think');
        talk(J.nowheel);
        return;
      }
      carBlock = chassis;
    }

    stopMic();
    run++;
    snd.hush();
    used = B.length;
    sel = null;
    testT = 0;
    testBest = -99;
    testStill = 0;
    swimFailT = 0;
    boatStayT = 0;
    shelfStayT = 0;
    carMotorOn = false;
    J.why = '';
    mood('');

    if (J.id === 'free') {
      win();
      return;
    }

    mode = 'test';
    ui();

    if (J.id === 'bridge') {
      phys.addMonster({ x: pal.startX, y: pal.startY + 0.02, jump: 0.65 });
      phys.walk(1);
    } else if (J.id === 'steps') {
      phys.addMonster({ x: pal.startX, y: pal.startY + 0.02, jump: 1.0 });
      phys.walk(1);
    } else if (J.id === 'boat') {
      if (phys.water) phys.water.drift = 0.16;
      /* Pick main floating boat deck; hop from shore if moored nearby, or lower gently on the rope hook */
      const afloat = B.filter(b => b.phys.curr.y > -1.3);
      const pool = afloat.length ? afloat : B;
      const main = pool.slice().sort((a, b) => (b.sx * b.sy + b.phys.curr.y) - (a.sx * a.sy + a.phys.curr.y))[0];
      const bx = Math.max(-3.3, Math.min(3.8, main ? main.phys.curr.x : 0));
      const deckY = Math.max(-0.05, phys.surfaceAt(bx, 8));
      if (bx <= -2.15) {
        const m = phys.addMonster({ x: -4.05, y: 0.78, jump: 0 });
        const dx = Math.max(0.5, bx - (-4.05));
        const tArc = 0.46;
        const vx = dx / tArc;
        const vy = (deckY + 0.75 - 0.78 + 0.5 * (-BP.GRAVITY) * tArc * tArc) / tArc;
        phys.impulse(m, { x: m.mass * vx, y: m.mass * Math.min(7.8, Math.max(3.6, vy)), z: 0 });
        snd.play('bounce', 0.45, 1.15);
      } else {
        phys.addMonster({
          x: bx,
          y: deckY + 0.73,
          jump: 0,
          ropeTop: view.top,
          lowerTime: 0.82,
          releaseTime: 0.9
        });
        snd.play('flutter', 0.45, 0.9);
      }
    } else if (J.id === 'car') {
      const cx = carBlock.curr.x;
      const topY = Math.max(carBlock.curr.y + carBlock.sy * 0.5, phys.surfaceAt(cx, 9));
      phys.addMonster({ x: cx, y: topY + 0.73, jump: 0 });
      phys.walk(0);
      snd.play('flutter', 0.45, 0.92);
    }
  }

  function testStep(dt) {
    if (mode !== 'test' || !phys || !phys.monster) return;
    testT += dt;
    if (J.id === 'steps' || J.id === 'bridge') { // no metre further and no step higher for five seconds: he says so, he does not hop on and on
      const far = phys.monster.curr.x + Math.max(0, phys.monster.curr.y); if (far > testBest + 0.12) { testBest = far; testStill = 0; } else testStill += dt;
    }
    const id = J.id;
    const m = phys.monster;
    const mp = m.curr;
    const mv = m.body.linvel();

    if (id === 'bridge') {
      if (m.state === 'swim' || m.wet >= 0.34) {
        if (swimFailT === 0) phys.walk(0);
        swimFailT += dt;
        /* Let the monster swim up to the top and bob visibly before the kind failure message */
        if (swimFailT >= 0.85) lose(J.bad);
        return;
      }
      if (m.slipTime > 1.75) {
        snd.play('crunch', 0.5, 1.35);
        phys.walk(0);
        lose(J.slip);
      } else if (mp.x > 3.85 && mp.y > -0.25 && m.wet < 0.2) {
        phys.walk(0);
        win();
      } else if (m.stuckTime > 2.4 || testStill > 5 || testT > 16 || mp.y < -6) {
        phys.walk(0);
        lose(J.stuck);
      }
    } else if (id === 'boat') {
      if (m.hanging) return;
      if (m.state === 'swim' || m.wet >= 0.3) {
        swimFailT += dt;
        if (swimFailT >= 0.8) lose(J.bad);
        return;
      }
      boatStayT += dt;
      if (boatStayT >= 6.0 && m.wet < 0.24 && mp.y > -0.3) {
        win();
      } else if (testT > 11 || mp.y < -3) {
        lose(J.bad);
      }
    } else if (id === 'steps') {
      const onShelf = mp.x > 3.8 && mp.y > 2.94 && (m.state === 'walk' || m.state === 'stand');
      if (onShelf) {
        shelfStayT += dt;
        if (mp.x >= 4.15 || shelfStayT >= 0.22) {
          phys.walk(0);
          win();
        }
      } else {
        shelfStayT = 0;
        if (m.stuckTime > 2.35 || testStill > 5 || m.jumps > 13 || testT > 24 || mp.y < -4) {
          phys.walk(0);
          lose(J.stuck);
        }
      }
    } else if (id === 'car') {
      if (!carBlock || !carBlock.body || !carBlock.body.isValid()) {
        phys.stopMotor();
        lose(J.stuck);
        return;
      }
      if (!carMotorOn && testT >= 0.42) {
        carMotorOn = true;
        phys.startMotor(-7.8, 4.0);
      }
      const cp = carBlock.curr;
      const ridingCar = m.onBlock !== null || mp.y > 0.92;
      if (testT > 0.75 && !ridingCar && mp.y < 0.84 && Math.abs(mv.y) < 1.2) {
        phys.stopMotor();
        lose(J.bad);
      } else if (cp.x > 3.25 && mp.x > 2.95 && ridingCar) {
        phys.stopMotor();
        win();
      } else if (testT > 9.5 || cp.x < -8 || mp.y < -3) {
        phys.stopMotor();
        lose(J.stuck);
      }
    }
  }

  async function lose(reason) {
    if (mode !== 'test') return;
    const r = ++run;
    J.why = reason;
    mode = 'lost';
    phys.walk(0);
    phys.stopMotor();
    mood('oops');
    ui();
    await talk(reason);
    if (r !== run) return;
    await wait(650);
    if (r !== run) return;
    /* Building stays exactly as it fell; only the monster returns to its start */
    resetTestActor();
    mode = 'build';
    ui();
    lost++;
    if (lost % 2 === 0 && J.hint) {
      mood('think');
      talk(J.hint);
    }
  }

  async function win() {
    const r = ++run;
    mode = 'won';
    if (phys) {
      phys.walk(0);
      phys.stopMotor();
    }
    ui();
    mood('cheer');
    if (pal) pal.hop = 3;
    snd.play('clap', 0.7);
    stars = [1, used <= J.few ? 1 : 0, 0];
    keep();
    lost = 0;
    const seen = {};
    B.forEach(b => { seen[phrase(b.w)] = (seen[phrase(b.w)] || 0) + 1; });
    said = [
      ...Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, n]) => ({
        t: 'I used ' + (n > 1 ? (NUM[n] || 'many ') + p.slice(2) + 's' : p) + '.',
        v: [n > 1 ? 'I used ' + (NUM[n] || 'many ').trim() + ' of these:' : 'I used', cap(p) + '.']
      })),
      ...J.say.map(t => ({ t }))
    ];
    await talk(J.win);
    if (r !== run) return;
    await wait(900);
    if (r !== run) return;
    mode = 'told';
    ui();
    snd.read(T.tell);
  }

  function takeHome() {
    if (!B.length) return;
    const hid = [];
    sc.traverse(o => {
      if (o.isMesh && o.visible && !B.some(b => b.mesh === o || b.mesh === o.parent)) {
        o.visible = false;
        hid.push(o);
      }
    });
    const bx = new V.Box3();
    B.forEach(b => bx.expandByObject(b.mesh));
    const c = bx.getCenter(new V.Vector3()), z = bx.getSize(new V.Vector3());
    const m = Math.max(0.4, Math.max(z.x, z.y) * 0.54);
    const oc = new V.OrthographicCamera(-z.x * 0.54, z.x * 0.54, z.y * 0.54, -z.y * 0.54, 0.1, 60);
    oc.position.set(c.x, c.y, 30);
    const k = 300 / (m * 2), pr = ren.getPixelRatio();
    ren.setPixelRatio(1);
    ren.setSize(Math.max(8, Math.round(z.x * 1.08 * k)), Math.max(8, Math.round(z.y * 1.08 * k)), false);
    ren.render(sc, oc);
    const cv = document.createElement('canvas');
    cv.width = ren.domElement.width;
    cv.height = ren.domElement.height;
    cv.getContext('2d').drawImage(ren.domElement, 0, 0);
    hid.forEach(o => { o.visible = true; });
    ren.setPixelRatio(pr);
    size();
    try {
      localStorage.setItem(LivingThings.TOY_KEY || 'mender_block_toy', JSON.stringify({
        img: cv.toDataURL('image/webp', 0.86),
        say: J.toy,
        tall: z.y / Math.max(0.2, z.x)
      }));
    } catch (e) {}
    snd.play('note', 0.6, 1.4);
    say(T.home);
  }

  /* ---- 3D Spring Hand & Torque Turn ---- */
  const rayc = new V.Raycaster();
  const depthPlane = new V.Plane(new V.Vector3(0, 0, 1), 0);
  const tmpNDC = new V.Vector2();
  const tmpInvQ = new V.Quaternion();
  const tmpLocal = new V.Vector3();

  function screenRay(cx, cy) {
    tmpNDC.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2);
    rayc.setFromCamera(tmpNDC, cam);
    return rayc.ray;
  }

  function rayAtZ(cx, cy, zPlane) {
    const ray = screenRay(cx, cy);
    depthPlane.constant = -zPlane;
    const out = new V.Vector3();
    return ray.intersectPlane(depthPlane, out) || out.set(0, 0, zPlane);
  }

  function pickBlock3D(cx, cy) {
    const ray = screenRay(cx, cy);
    /* Prefer picking an attached wheel first when tapping right over a wheel on a block */
    const wheelMeshes = B.filter(b => b.w[3] === 'wheel').map(b => b.mesh);
    if (wheelMeshes.length) {
      const wHits = rayc.intersectObjects(wheelMeshes, false);
      if (wHits.length && wHits[0].object.userData.entry) {
        return { entry: wHits[0].object.userData.entry, point: wHits[0].point };
      }
    }
    const hits = rayc.intersectObjects(B.map(b => b.mesh), false);
    if (hits.length) {
      const entry = hits[0].object.userData.entry;
      if (entry) return { entry, point: hits[0].point };
    }
    /* Small-finger touch forgiveness around 3D oriented boxes */
    let best = null, bestDist = 0.38;
    const closest = new V.Vector3();
    for (const o of B) {
      ray.closestPointToPoint(o.mesh.position, closest);
      tmpInvQ.copy(o.mesh.quaternion).invert();
      tmpLocal.copy(closest).sub(o.mesh.position).applyQuaternion(tmpInvQ);
      const d = o.w[3] === 'wheel'
        ? Math.max(Math.hypot(tmpLocal.x, tmpLocal.y) - o.sx * 0.5, Math.abs(tmpLocal.z) - o.sz * 0.5)
        : Math.max(Math.abs(tmpLocal.x) - o.sx * 0.5, Math.abs(tmpLocal.y) - o.sy * 0.5, Math.abs(tmpLocal.z) - o.sz * 0.5);
      if (d < bestDist) {
        bestDist = d;
        best = { entry: o, point: closest.clone() };
      }
    }
    return best;
  }

  addEventListener('pointerdown', e => {
    if (e.target !== $('c') || mode !== 'build') return;
    idle = 0;
    if (slot >= 0) open(slot);

    const picked = pickBlock3D(e.clientX, e.clientY);
    if (!picked) {
      sel = null;
      const q = rayAtZ(e.clientX, e.clientY, 0);
      if (pal && Math.hypot(q.x - pal.x, q.y - pal.y) < 1.05) {
        pal.hop = 1;
        talk(J[g4][0]);
      }
      return;
    }

    const entry = picked.entry;
    sel = entry;
    const bz = entry.phys.curr.z;
    const grabPt = { x: picked.point.x, y: picked.point.y, z: bz };
    const q0 = rayAtZ(e.clientX, e.clientY, 0);
    phys.grab(entry.phys, grabPt, { x: grabPt.x, y: grabPt.y });
    drag = {
      entry,
      id: e.pointerId,
      dx: grabPt.x - q0.x,
      dy: grabPt.y - q0.y
    };
    snd.play('paper', 0.25);
  });

  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || !phys.held) return;
    const q = rayAtZ(e.clientX, e.clientY, 0);
    phys.moveHand(q.x + drag.dx, q.y + drag.dy);
  });

  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    phys.release();
    if (pal) pal.hop = Math.max(pal.hop, 0.45);
    const g = [...document.querySelectorAll('#dock .blk')].find(q => q.textContent === J.test);
    if (g && B.some(b => !b.phys.hanging)) g.classList.add('go');
  }
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  function spin(d) {
    const target = (drag && drag.entry) || sel;
    if (!target || mode !== 'build') return;
    phys.turn(d, target.phys);
    snd.play('click', 0.4);
  }
  $('tl').onclick = () => spin(1);
  $('tr').onclick = () => spin(-1);

  addEventListener('keydown', e => {
    if (mode !== 'build') return;
    if (e.key === 'ArrowLeft') spin(1);
    else if (e.key === 'ArrowRight') spin(-1);
  });

  /* Tall-phone closer framing: use empty space above and zoom closer when the place allows it */
  function size() {
    const w = innerWidth, h = innerHeight;
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, w < 900 ? 1.6 : 2));
    ren.setSize(w, h, false);
    cam.aspect = w / h;
    const dock = (mode === 'build' && $('dock').offsetHeight) || view.dock || 90;
    if (mode === 'build') view.dock = dock;

    const [baseNeed, baseBottom, hi] = VIEW[J.id];
    const portrait = Math.max(0, Math.min(1, (0.96 - w / Math.max(1, h)) / 0.48));
    const portraitNeedMap = {
      free: freeEdgeX * 2 + 0.55,
      boat: 9.3,
      bridge: 9.5,
      steps: 9.8,
      car: 10.3
    };
    const pNeed = portraitNeedMap[J.id] || baseNeed;
    const need = baseNeed + (pNeed - baseNeed) * portrait;
    const bottom = baseBottom - portrait * (J.id === 'bridge' ? 0.55 : J.id === 'boat' ? 0.7 : 1.05);
    const cx = J.id === 'car' ? (-0.08 * portrait) : (J.id === 'steps' ? (0.1 * portrait) : J.id === 'boat' ? (-0.5 * portrait) : J.id === 'bridge' ? (-0.35 * portrait) : 0);

    const use = Math.max(0.3, 1 - (dock + 14) / h);
    const k = Math.max(need / w, (hi - bottom) / (h * use));
    view.k = k;
    view.w = k * w;
    view.top = bottom - (dock + 14) * k + h * k;
    const dist = h * k / 2 / Math.tan(cam.fov * Math.PI / 360);
    const cy = view.top - h * k / 2;
    view.cy = cy;
    view.cx = cx;
    view.dist = dist;
    cam.position.set(cx, cy + 1.1, dist + D / 2);
    cam.lookAt(cx, cy, 0);
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size);

  function syncVisuals(alpha, dt, now) {
    const nowMs = now ?? performance.now();
    for (const b of B) {
      const p = phys.pose(b.phys, alpha);
      const k = Math.min(1, (nowMs - b.born) / 240);
      const pop = k < 1 ? 1 + 1.5 * Math.pow(k - 1, 3) + 0.65 * Math.pow(k - 1, 2) : 1;

      let sx = pop, sy = pop, sz = pop;
      if (b.squash > 0.002) {
        b.squashT += dt;
        const osc = b.squash * Math.exp(-14 * b.squashT) * Math.cos(28 * b.squashT);
        if (Math.abs(osc) < 0.002 && b.squashT > 0.26) b.squash = 0;
        else {
          sy *= (1 - osc);
          sx *= (1 + osc * 0.62);
          sz *= (1 + osc * 0.38);
        }
      }

      /* Smoothly seat attached wheels onto the front axle face so the whole wheel & word stay visible */
      const wantZShift = (b.w[3] === 'wheel' && (b.phys.axle || b.phys._pull))
        ? (D * 0.5 + BP.WHEEL_HALF_DEPTH + 0.015)
        : 0;
      b.zShift += (wantZShift - b.zShift) * Math.min(1, dt * 16);
      if (Math.abs(b.zShift) > 1e-4) {
        const zOff = BP.rotVec({ x: p.qx, y: p.qy, z: p.qz, w: p.qw }, { x: 0, y: 0, z: b.zShift });
        b.mesh.position.set(p.x + zOff.x, p.y + zOff.y, p.z + zOff.z);
      } else {
        b.mesh.position.set(p.x, p.y, p.z);
      }

      b.mesh.quaternion.set(p.qx, p.qy, p.qz, p.qw);
      b.mesh.scale.set(sx, sy, sz);
      b.mesh.material.emissive.set(b === sel && mode === 'build' ? '#4a3208' : '#000000');
    }

    syncRopes(alpha);
    updatePuffs(dt);

    if (waterView && phys && phys.water) {
      const wy = phys.waterLevel(0) ?? waterView.top;
      waterView.front.position.y = wy - waterView.h * 0.5;
      waterView.topMesh.position.y = wy;
      if (waterView.frontMap) waterView.frontMap.offset.x = -clock * 0.022;
      if (waterView.topMap) {
        waterView.topMap.offset.x = -clock * 0.026;
        waterView.topMap.offset.y = Math.sin(clock * 0.7) * 0.04;
      }
    }

    if (camShake > 0.0005) {
      camShakeT += dt;
      const damp = Math.exp(-16 * camShakeT);
      const ox = Math.sin(camShakeT * 52) * camShake * damp * 0.45;
      const oy = Math.cos(camShakeT * 64) * camShake * damp;
      cam.position.set(view.cx + ox, view.cy + 1.1 + oy, view.dist + D / 2);
      if (damp < 0.03) {
        camShake = 0;
        cam.position.set(view.cx, view.cy + 1.1, view.dist + D / 2);
      }
    }
  }

  function updatePal(alpha, dt) {
    if (!pal || !pal.mesh) return;
    const m = phys && phys.monster;
    let px = pal.startX;
    let py = pal.startY;
    let pz = pal.z;
    let tiltZ = 0;
    let stepHop = 0;
    let sxExtra = 1;
    let syExtra = 1;
    let desiredFace = 1;

    if (m && m.body && m.body.isValid()) {
      const mp = phys.pose(m, alpha);
      const mv = m.body.linvel();
      px = mp.x;
      py = mp.y;
      pz = mp.z + 0.32;
      pal.x = px;
      pal.y = py;

      if (m.squash > 0.005) {
        pal.squash = Math.max(pal.squash, m.squash);
        pal.squashT = 0;
        m.squash = 0;
      }

      if (m.state === 'walk') {
        stepHop = Math.abs(Math.sin(m.stepPhase)) * 0.11;
        tiltZ = m.lean + Math.sin(m.stepPhase) * 0.065;
      } else if (m.state === 'slip') {
        stepHop = Math.abs(Math.sin(m.stepPhase)) * 0.07;
        tiltZ = m.lean + Math.sin(m.stepPhase * 1.4) * 0.24;
      } else if (m.state === 'jump') {
        syExtra = 1.07;
        sxExtra = 0.94;
        tiltZ = m.lean;
      } else if (m.state === 'swim') {
        stepHop = Math.sin(clock * 4.2) * 0.05 - 0.16;
        tiltZ = m.lean + Math.sin(clock * 3.4) * 0.14;
        if (TEX.g_ring && Math.random() < dt * 2.2) {
          const wy = phys.waterLevel(px) ?? py;
          spawnSplash({ x: px, y: wy, z: mp.z, intensity: 0.12 });
        }
      } else {
        tiltZ = m.lean;
      }

      /* Arms-up expression when losing balance, slipping on ice, or splashing */
      if (!pal.explicitMood && mode === 'test') {
        const offBalance = Math.abs(m.lean) > 0.27 || m.state === 'slip' || m.state === 'swim';
        const nextAuto = offBalance ? 'oops' : '';
        if (nextAuto !== pal.autoMood) {
          pal.autoMood = nextAuto;
          tex(pal.mesh, J.who + (nextAuto ? '_' + nextAuto : ''));
        }
      }

      desiredFace = m.walkDir !== 0 ? m.walkDir : (Math.abs(mv.x) > 0.25 ? Math.sign(mv.x) : 1);
    } else {
      pal.x = px;
      pal.y = py;
      const look = (drag && drag.entry)
        ? drag.entry.mesh.position.x
        : sel
          ? sel.mesh.position.x
          : px + 1;
      desiredFace = look >= px ? 1 : -1;
    }

    if (pal.squash > 0.002) {
      pal.squashT += dt;
      const osc = pal.squash * Math.exp(-13 * pal.squashT) * Math.cos(26 * pal.squashT);
      if (Math.abs(osc) < 0.002 && pal.squashT > 0.28) pal.squash = 0;
      else {
        syExtra *= (1 - osc);
        sxExtra *= (1 + osc * 0.65);
      }
    }

    if (pal.hop > 0) pal.hop = Math.max(0, pal.hop - dt * 1.6);
    pal.face += (desiredFace - pal.face) * Math.min(1, dt * 8.5);
    const f = Math.abs(pal.face) < 0.15 ? 0.15 * Math.sign(pal.face || 1) : pal.face;
    const br = 1 + 0.018 * Math.sin(clock * 2.6);

    const baseLift = (m && (m.state === 'ride' || J.id === 'boat' && !m.hanging)) ? 0.12 : 0.17;
    pal.mesh.position.set(px, py + baseLift + stepHop + Math.abs(Math.sin(pal.hop * Math.PI)) * 0.38, pz);
    pal.mesh.rotation.z = Math.max(-0.65, Math.min(0.65, tiltZ));
    pal.mesh.scale.set(f * (2 - br) * sxExtra, br * syExtra, 1);

    V0.set(px, py + 1.25, 0).project(cam);
    const b = $('bub'), bw = b.offsetWidth / 2 + 10;
    b.style.left = Math.max(bw, Math.min(innerWidth - bw, (V0.x + 1) / 2 * innerWidth)) + 'px';
    b.style.top = Math.max(150, (1 - V0.y) / 2 * innerHeight) + 'px';

    if (mode === 'build') {
      idle += dt;
      if (idle > 22) {
        idle = -20;
        mood('think');
        talk(J.hint);
        setTimeout(() => mode === 'build' && mood(''), 4000);
      }
    }
  }

  let last = performance.now(), clock = 0;
  const V0 = new V.Vector3();

  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });

  function frame(now) {
    const rawDt = (now - last) / 1000;
    last = now;
    /* Do not catch up if tab was hidden (§4.1) */
    const dt = rawDt > 0.2 ? BP.STEP : Math.max(0, Math.min(0.05, rawDt));
    clock += dt;

    let alpha = 1;
    if (phys && mode !== 'map') {
      const res = phys.advance(dt, 6);
      alpha = res.alpha;
      if (mode === 'test' && res.steps > 0) {
        testStep(res.steps * BP.STEP);
      }
      syncVisuals(alpha, dt, now);
    }

    updatePal(alpha, dt);

    const tn = $('turn');
    if (sel && mode === 'build' && !drag && sel.w[3] !== 'wheel') {
      const p = sel.mesh.position;
      const a = BP.zAngle(sel.phys.curr);
      const hh = Math.abs(Math.sin(a)) * sel.sx / 2 + Math.abs(Math.cos(a)) * sel.sy / 2 + 0.18;
      V0.set(p.x, p.y + hh, p.z + D / 2).project(cam);
      let ty = (1 - V0.y) / 2 * innerHeight;
      if (ty < 160) {
        V0.set(p.x, p.y - hh, p.z + D / 2).project(cam);
        ty = (1 - V0.y) / 2 * innerHeight + 66;
      }
      tn.classList.remove('off');
      tn.style.left = Math.max(80, Math.min(innerWidth - 80, (V0.x + 1) / 2 * innerWidth)) + 'px';
      tn.style.top = ty + 'px';
    } else {
      tn.classList.add('off');
    }

    ren.render(sc, cam);
  }

  const home = () => {
    try { sessionStorage.setItem('mender_go', 'games'); } catch (e) {}
    location.href = 'index.html' + location.search + location.hash;
  };
  $('back').onclick = () => mode === 'map' ? home() : map();
  $('sound').onclick = () => { snd.toggle(); $('sound').classList.toggle('off', !snd.isOn()); };
  $('sound').classList.toggle('off', !snd.isOn());

  (async () => {
    /* Load g_hook, g_rope, g_dust, g_splash and g_ring without blocking startup if any are not painted yet */
    ['g_hook', 'g_rope', 'g_dust', 'g_splash', 'g_ring'].forEach(n => load(n, 'blocks/' + n + '.webp'));

    await Promise.all([
      ...Object.values(MAT_TEX).map(t => load(t, 'blocks/' + t + '.webp')),
      ...['florasprout', 'emberwing', 'aquafind', 'sparktail'].flatMap(n =>
        ['', '_cheer', '_oops', '_think'].map(k => load(n + k, '../../assets/monsters/art/' + n + '_growing' + k + '.webp'))
      ),
      ...['t_bank', 't_grass', 't_water', 'g_tuft', 'g_star', 'g_stone_ball', 'g_flag'].map(n => load(n, 'blocks/' + n + '.webp')),
      load('cat', 'craft/m_cat_sleep.webp'),
      load('cat2', 'craft/m_cat_wake.webp'),
      load('lamp', 'blocks/lamp.webp'),
      document.fonts.load('900 40px Nunito'),
      window.RAPIER.init()
    ]);

    phys = BP.create(window.RAPIER, {
      ground: false,
      bounds: { minY: -9, maxX: 17, maxZ: 16 },
      onHit,
      onOut,
      onWheel,
      onSplash
    });
    size();

    const qJob = new URLSearchParams(location.search).get('job');
    if (qJob && OPEN_IDS.has(qJob)) scene(qJob);
    else if (Object.keys(won()).length) map();
    else scene(0);

    const loop = t => { frame(t); requestAnimationFrame(loop); };
    requestAnimationFrame(t => { last = t; loop(t); });
  })();

  window.LivingBlocks = {
    lines,
    words,
    JOBS,
    phrase,
    hear,
    make,
    test,
    scene,
    add: (w, x, y, a = 0, z = 0) => {
      const e = spawnBlock(w, x, y, a, z);
      if (e.w[3] === 'wheel') phys.attachWheel(e.phys);
      return e;
    },
    map,
    takeHome,
    skip: n => {
      if (!phys) return mode;
      const steps = Math.max(0, Math.round(n * 120));
      for (let i = 0; i < steps && (mode === 'test' || mode === 'build'); i++) {
        phys.step(1);
        if (mode === 'test') testStep(BP.STEP);
      }
      syncVisuals(1, BP.STEP, performance.now());
      updatePal(1, BP.STEP);
      ren.render(sc, cam);
      return mode;
    },
    clear: () => B.slice().forEach(b => removeEntry(b, false)),
    state: () => ({
      why: J.why,
      mode,
      job,
      id: J.id,
      n: B.length,
      top: +(phys ? phys.top() : 0).toFixed(2),
      said,
      stars,
      used,
      bub: $('bub').textContent,
      walker: phys && phys.monster ? {
        x: +phys.monster.curr.x.toFixed(2),
        y: +phys.monster.curr.y.toFixed(2),
        z: +phys.monster.curr.z.toFixed(2),
        state: phys.monster.state,
        lean: +phys.monster.lean.toFixed(3),
        wet: +phys.monster.wet.toFixed(2)
      } : null,
      ball: null,
      ropes: phys ? phys.ropes.length : 0,
      blocks: B.map(b => {
        const c = b.phys.curr;
        return [
          b.w.join(' ') + (b.phys.hanging ? ' ROPE' : '') + (b.phys.axle ? ' ON' : ''),
          +c.x.toFixed(2),
          +c.y.toFixed(2),
          +c.z.toFixed(2)
        ];
      })
    }),
    build: () => {
      if (mode === 'map') scene(FREE_INDEX);
      run++;
      snd.hush();
      resetTestActor();
      mode = 'build';
      ui();
    },
    pt: (x, y, z = 0) => {
      const v = new V.Vector3(x, y, z).project(cam);
      return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
    },
    phys: () => phys
  };
})();
