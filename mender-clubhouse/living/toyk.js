/* Monster Café — The Wooden Toy Kitchen Inside the Child's Room (mender-clubhouse/living/toyk.js)
   Matches Claude's rug.html & friend3d.js architecture:
   - Layer 1 (#c3d): Claude's live rug/room.webp shader (twinkling fairy lights, window snow, pokable room toys)
     + Real 3D rigged Florasprout (blocks/flora.glb + blocks/flora_faces.webp via LivingFriend) lit by room-self PMREM IBL,
     standing large & waist-up directly behind the wooden toy kitchen counter.
   - Layer 2 (#fg): 100% cohesive Pixar wooden-toy kitchen workbench (toyk/*.webp) with tap + physical drag,
     live 3-stage toy egg browning, spatula scoop, brass bell, glass TIPS jar with stacked star coins,
     9 neural voice MP3s, A1 1-word voice shortcuts, and 2.2s mic heat-lock auto-resume. */
(async () => {
  'use strict';

  const V = THREE;
  const Loader = E3D_VENDOR.GLTFLoader;
  const snd = window.LivingSound;
  const $ = id => document.getElementById(id);
  const { sin, cos, min, max, abs, PI, exp, hypot } = Math;
  const clamp = (v, a, b) => max(a, min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOut = t => { const u = clamp(t, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };

  /* ---- 1. WebGL Room + Real 3D Rigged Florasprout (#c3d — Exact Claude rug.js Pipeline) ---- */
  const c3d = $('c3d');
  const fg = $('fg');
  const ctx = fg.getContext('2d');
  const bornAt = Date.now();
  c3d.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    if (Date.now() - bornAt > 6000) {
      const go = () => location.reload();
      if (document.hidden) document.addEventListener('visibilitychange', go, { once: true });
      else go();
    }
  });

  const PW = 1344, PH = 756, OFF = 294;
  const ren = new V.WebGLRenderer({ canvas: c3d, antialias: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = V.SRGBColorSpace;
  ren.toneMapping = V.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.14;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = V.PCFSoftShadowMap;
  ren.autoClear = false;

  const sc = new V.Scene();
  const cam = new V.PerspectiveCamera(32, 16 / 9, 0.2, 30);
  cam.position.set(0, 1.05, 4.35);
  cam.lookAt(0, 0.78, 0);

  const TL = new V.TextureLoader();
  const loadTex = async (u, srgb = 1) => {
    const t = await LivingFriend.again(() => TL.loadAsync(u));
    if (srgb) t.colorSpace = V.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  /* Load 2D Pixar Toy Kitchen Sprites */
  const IMG = {};
  const loadImg = (key, url) => new Promise(ok => {
    const im = new Image();
    im.onload = () => { IMG[key] = im; ok(im); };
    im.onerror = () => ok(null);
    im.src = url;
  });

  const [roomTex, snowTex, flora] = await Promise.all([
    loadTex('rug/room.webp', 0),
    loadTex('fx/snow.webp', 0),
    LivingFriend.load(V, Loader, 'blocks/flora'),
    loadImg('counter', 'toyk/counter.webp'),
    loadImg('stovePan', 'toyk/stove_pan.webp'),
    loadImg('bowl', 'toyk/bowl.webp'),
    loadImg('bowlFront', 'toyk/bowl_front.webp'),
    loadImg('egg', 'toyk/egg.webp'),
    loadImg('eggRaw', 'toyk/egg_raw.webp'),
    loadImg('eggGolden', 'toyk/egg_golden.webp'),
    loadImg('eggBurnt', 'toyk/egg_burnt.webp'),
    loadImg('spatula', 'toyk/spatula.webp'),
    loadImg('plate', 'toyk/plate.webp'),
    loadImg('bell', 'toyk/bell.webp'),
    loadImg('jar', 'toyk/jar.webp'),
    loadImg('jarFront', 'toyk/jar_front.webp'),
    loadImg('coin', 'toyk/starcoin.webp'),
    ...['bread', 'cheese', 'tomato', 'strawberry'].map(k => loadImg(k, 'toyk/' + k + '.webp')),
    loadImg('steam', 'toyk/x_steam.webp'),
    loadImg('smoke', 'toyk/x_smoke.webp')
  ]);
  snowTex.wrapS = snowTex.wrapT = V.RepeatWrapping;

  /* Live animated bedroom shader (exact Claude rug.js sky snow, twinkling fairy lights & pokable toys!) */
  const bg = {
    tR: { value: roomTex },
    tS: { value: snowTex },
    rect: { value: new V.Vector4(0, 0, PW, PH) },
    t: { value: 0 },
    party: { value: 0 },
    poke: { value: new V.Vector4(0, 0, 1, 0) }
  };
  const bgS = new V.Scene();
  const bgC = new V.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  bgS.add(new V.Mesh(new V.PlaneGeometry(2, 2), new V.ShaderMaterial({
    uniforms: bg,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 u;uniform sampler2D tR,tS;uniform vec4 rect,poke;uniform float t,party;
      vec3 at(vec2 p){return texture2D(tR,vec2(p.x/1344.,1.-(p.y+294.)/1344.)).rgb;}
      void main(){
        vec2 p=vec2(rect.x+u.x*rect.z,rect.y+(1.-u.y)*rect.w);
        vec2 d=p-poke.xy;float g=exp(-dot(d,d)/(poke.z*poke.z*.55));
        p-=vec2(d.x*-.10,(d.y-poke.z)*.12)*g*poke.w;
        vec3 c=at(p);
        float bulb=smoothstep(.93,1.,c.r)*smoothstep(.72,.9,c.g)*(1.-smoothstep(155.,180.,p.y));
        float n=floor(p.x/45.);
        c+=bulb*(.11*sin(t*1.6+n*1.9)+party*.35*sin(t*9.+n*2.1))*vec3(1.,.75,.4);
        vec2 wi=(p-vec2(921.,205.))/vec2(152.,118.);
        if(abs(wi.x)<1.&&abs(wi.y)<1.){
          float s=smoothstep(.08,.2,c.b-c.r)*(1.-smoothstep(.55,.8,c.r));
          vec2 a=p/105.;
          c+=s*.34*(texture2D(tS,vec2(a.x+sin(t*.3+a.y*2.)*.03,a.y*-1.+t*.10)).a*.8
                   +texture2D(tS,vec2(a.x*1.7+.4,a.y*-1.7+t*.15)).a*.5)*vec3(.9,.95,1.);
        }
        c*=1.+party*.05*sin(t*5.);
        gl_FragColor=vec4(c,1.);
      }`
  })));

  /* Room-self PMREM environment light (clean disposal — zero GPU leak!) */
  {
    const pm = new V.PMREMGenerator(ren);
    const es = new V.Scene();
    const rt = roomTex.clone();
    rt.colorSpace = V.SRGBColorSpace;
    rt.needsUpdate = true;
    const spGeo = new V.SphereGeometry(20, 24, 12), spMat = new V.MeshBasicMaterial({ map: rt, side: V.BackSide });
    const ciGeo = new V.CircleGeometry(5, 24), ciMat = new V.MeshBasicMaterial({ color: new V.Color(6.5, 5.5, 4.0) });
    es.add(new V.Mesh(spGeo, spMat));
    const l = new V.Mesh(ciGeo, ciMat);
    l.position.set(-2.5, 11, 8);
    l.lookAt(0, 0, 0);
    es.add(l);
    sc.environment = pm.fromScene(es, 0.03).texture;
    sc.environmentIntensity = 0.6;
    spGeo.dispose(); spMat.dispose(); ciGeo.dispose(); ciMat.dispose(); rt.dispose(); pm.dispose();
  }
  const sun = new V.DirectionalLight('#ffe8c4', 2.05);
  sun.position.set(-2.2, 6.2, 3.8);
  sc.add(sun, new V.HemisphereLight('#fff4e2', '#c89b6e', 0.55));

  /* Real 3D Rigged Florasprout standing large & waist-up right across the toy kitchen counter! */
  flora.group.scale.setScalar(1.38);
  flora.group.position.set(0, 0.14, 0.42);
  flora.group.rotation.y = 0;
  flora.mouth = () => (snd ? snd.mouth() : -1);
  sc.add(flora.group);

  /* Pokable painted background toys in the upper room (same delight as Claude's rug.js!) */
  const POKE = [
    [348, 445, 62, 'robot'],
    [868, 335, 58, 'note'],
    [1083, 462, 46, 'drum'],
    [440, 330, 80, 'click'],
    [235, 300, 120, 'thud'],
    [612, 78, 52, 'bell'],
    [1303, 315, 42, 'whistle']
  ];
  let pk = 9;

  /* ---- Crisp Geometric SVG Icons for Primary Action Pill ---- */
  const BTN_ICONS = {
    egg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4.4 0 7-3.4 7-8.2C19 8.6 15.8 2 12 2S5 8.6 5 13.8C5 18.6 7.6 22 12 22z"/><circle cx="12" cy="14" r="3"/></svg>',
    plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15" rx="9" ry="5"/><ellipse cx="12" cy="15" rx="5" ry="2.4"/><path d="M12 4v5"/><path d="M9 7l3 3 3-3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 12V9"/><path d="M9 9h6"/></svg>'
  };

  /* ---- Game State Machine (Milestone 1A Vertical Slice) ---- */
  const G = {
    stage: 'idle',        // 'idle' | 'cracking' | 'cooking' | 'flipping' | 'plated' | 'serving' | 'reacted'
    cookPct: 0,           // 0..100 (Golden Zone: 55..85)
    readyPinged: false,
    burnWarned: false,
    heatLocked: false,    // Instant speech-start heat freeze (Guardrail #3)
    heatLockTimer: 0,     // 2.2s auto-resume safety timeout
    result: '',           // 'golden' | 'raw' | 'burnt'
    tips: 0,
    served: 0,
    jarCoins: [],
    clock: 0,
    sizzleTick: 0,
    party: 0,
    isTall: false
  };

  const BUB_LINE = {
    cooking: 'A fried egg!',
    ready: 'It is ready!',
    hot: 'Take it out!',
    golden: 'Yum! Thank you!',
    raw: 'It is still raw!',
    burnt: 'Oh no! It is burnt!'
  };

  /* ---- Six orders. The child listens, remembers and makes the plate. `no` = food he does not want; `stack` = the order from bottom to top counts ---- */
  const ORDERS = [
    { need: { egg: 1 }, say: 'Hello! I want a fried egg, please!' },
    { need: { egg: 1, bread: 1, cheese: 1 }, say: 'I want an egg with bread and cheese, please!' },
    { need: { egg: 2, tomato: 1 }, no: 'cheese', say: 'Two eggs and one tomato, please! No cheese today.' },
    { need: { bread: 1, tomato: 2, strawberry: 1 }, no: 'egg', say: 'No eggs today! I want bread, two tomatoes and a strawberry.' },
    { need: { egg: 1, bread: 1, tomato: 1, strawberry: 1 }, no: 'cheese', say: 'I do not like cheese. One of everything else, please!' },
    { need: { bread: 1, cheese: 1, tomato: 1, egg: 1 }, stack: ['bread', 'cheese', 'tomato', 'egg'], say: 'Make me a tower! First bread, then cheese, then a tomato, and the egg on top!' }];
  const FOODS = ['bread', 'cheese', 'tomato', 'strawberry'];
  const NAME = { egg: 'An egg.', bread: 'Bread.', cheese: 'Cheese.', tomato: 'A tomato.', strawberry: 'A strawberry.' };
  const LACK = { egg: 'One more egg, please!', tomato: 'One more tomato, please!' };
  const MUCH = { egg: 'Too many eggs!', bread: 'Too much bread!', cheese: 'Too much cheese!', tomato: 'Too many tomatoes!', strawberry: 'Too many strawberries!' };
  const NO = { egg: 'I said no eggs!', cheese: 'I said no cheese!' };
  const me = () => { const S = LivingThings.me(); S.play = S.play || {}; return S; };
  let plate = [], gone = [], O = 0, memo = 0, run = 0, finished = false;
  const count = k => plate.filter(q => q.k === k).length;
  /* what is wrong with this plate? null = just right */
  function judge() {
    const o = ORDERS[O], e = plate.find(q => q.k === 'egg' && q.cook < 55), b = plate.find(q => q.k === 'egg' && q.cook > 85);
    if (e) return { t: BUB_LINE.raw, drop: e }; if (b) return { t: BUB_LINE.burnt, drop: b, hot: 1 };
    if (o.no && count(o.no)) return { t: NO[o.no] };
    for (const k of ['egg', ...FOODS]) if (count(k) > (o.need[k] || 0)) return { t: MUCH[k] };
    for (const k of ['egg', ...FOODS]) if (count(k) < (o.need[k] || 0)) return { t: count(k) ? LACK[k] : 'Where is my ' + k + '?' };
    if (o.stack && o.stack.some((k, i) => plate[i].k !== k)) return { t: 'That is not the right order. Listen again!' };
    return null;
  }

  /* ---- Responsive Layout (Phone 390x844 · Laptop 1366x768 · Smartboard 1920x1080) ---- */
  let W = 1366, H = 768, DPR = 1;
  const L = {
    counterY: 420,
    counterH: 348,
    bowl: { x: 180, y: 570, w: 175 },
    stove: { x: 470, y: 565, w: 320, panX: 490, panY: 500, eggW: 138, burnY: 545 },
    spatula: { x: 700, y: 585, w: 130, rot: -0.18 },
    plate: { x: 920, y: 575, w: 230, eggW: 136 },
    bell: { x: 1130, y: 575, w: 132 },
    jar: { x: 1245, y: 545, w: 115 }
  };

  function computeLayout() {
    W = innerWidth;
    H = innerHeight;
    DPR = min(devicePixelRatio || 1, W < 700 ? 2 : 1.5);
    ren.setPixelRatio(DPR);
    ren.setSize(W, H, false);
    fg.width = Math.round(W * DPR);
    fg.height = Math.round(H * DPR);
    fg.style.width = W + 'px';
    fg.style.height = H + 'px';

    const aspect = W / max(1, H);
    G.isTall = aspect < 0.85;

    if (G.isTall) {
      /* Portrait Phone (390x844): Cozy arched window & fairy lights behind 3D Florasprout + 2-row wooden toy workbench */
      L.counterY = H * 0.45;
      L.counterH = H - L.counterY;

      /* Crop rug/room.webp nicely so snowy window, fairy lights, TV & fridge frame Florasprout */
      const rw = min(680, 1344 * aspect * 1.15);
      const rh = rw / aspect;
      const rx = clamp(690 - rw * 0.5, 0, PW - rw);
      const ry = clamp(-20, -OFF, PH + OFF - rh);
      bg.rect.value.set(rx, ry, rw, rh);

      cam.aspect = aspect;
      cam.fov = 38;
      cam.position.set(0, 0.90, 3.85);
      cam.lookAt(0, 0.62, 0.42);
      cam.updateProjectionMatrix();
      flora.group.scale.setScalar(0.92);
      flora.group.position.set(0, 0.42, 0.42);

      const u = min(W, 430);
      const sy = L.counterY + L.counterH * 0.235;
      L.stove = { x: W * 0.28, y: sy, w: u * 0.47, panX: W * 0.28 + u * 0.024, panY: sy - u * 0.103, eggW: u * 0.182, burnY: sy - u * 0.023 };
      L.foods = FOODS.map((k, i) => ({ k, x: W * (0.14 + i * 0.24), y: L.counterY + L.counterH * 0.475, w: u * 0.165 }));
      L.plate = {
        x: W * 0.755, y: L.counterY + L.counterH * 0.25, w: u * 0.43, eggW: u * 0.215
      };
      L.bowl = {
        x: W * 0.17, y: L.counterY + L.counterH * 0.67, w: u * 0.235
      };
      L.spatula = {
        x: W * 0.41, y: L.counterY + L.counterH * 0.67, w: u * 0.19, rot: -0.18
      };
      L.bell = {
        x: W * 0.64, y: L.counterY + L.counterH * 0.67, w: u * 0.2
      };
      L.jar = {
        x: W * 0.86, y: L.counterY + L.counterH * 0.655, w: u * 0.15
      };
    } else {
      /* Landscape Laptop (1366x768) & Smartboard (1920x1080): Full cozy bedroom + spacious single-row toy kitchen counter */
      L.counterY = H * 0.555;
      L.counterH = H - L.counterY;

      const rw = PW;
      const rh = rw / aspect;
      const ry = clamp(PH * 0.52 - rh * 0.56, -OFF, PH + OFF - rh);
      bg.rect.value.set(0, ry, rw, rh);

      cam.aspect = aspect;
      cam.fov = 31;
      cam.position.set(0, 0.96, 4.15);
      cam.lookAt(0, 0.62, 0.42);
      cam.updateProjectionMatrix();
      flora.group.scale.setScalar(1.06);
      flora.group.position.set(0, 0.18, 0.42);

      const scK = min(W / 1366, H / 768);
      L.foods = FOODS.map((k, i) => ({ k, x: W * (0.635 + i * 0.079), y: L.counterY + L.counterH * 0.115, w: 86 * scK }));
      L.bowl = {
        x: W * 0.125, y: L.counterY + L.counterH * 0.37, w: 168 * scK
      };
      L.stove = {
        x: W * 0.330, y: L.counterY + L.counterH * 0.33, w: 315 * scK,
        panX: W * 0.330 + 18 * scK, panY: L.counterY + L.counterH * 0.33 - 70 * scK, eggW: 124 * scK,
        burnY: L.counterY + L.counterH * 0.33 - 14 * scK
      };
      L.spatula = {
        x: W * 0.505, y: L.counterY + L.counterH * 0.41, w: 136 * scK, rot: -0.18
      };
      L.plate = {
        x: W * 0.665, y: L.counterY + L.counterH * 0.465, w: 245 * scK, eggW: 134 * scK
      };
      L.bell = {
        x: W * 0.835, y: L.counterY + L.counterH * 0.46, w: 118 * scK
      };
      L.jar = {
        x: W * 0.94, y: L.counterY + L.counterH * 0.34, w: 108 * scK
      };
    }
  }
  addEventListener('resize', computeLayout);

  /* ---- Tactile Animation & Particle Queues ---- */
  let crackAnim = null;
  let shellParts = [];
  let flipAnim = null;
  let serveAnim = null;
  let plateSlide = 0;
  let plateBounce = 0;
  let bellSquash = 0;
  let bellRings = [];
  let flyingCoins = [];
  let particles = [];
  let floraTurnTarget = 0;

  function spawnParticle(kind, x, y, vx, vy, size, life, alpha) {
    if (particles.length >= 40) return;
    particles.push({ kind, x, y, vx, vy, size, life, t: 0, alpha, rot: rnd(-0.4, 0.4), vrot: rnd(-0.7, 0.7) });
  }

  /* ---- Speech Bubble & Wooden Block Dock Sync ---- */
  function setBubble(text, speakNow, isHot) {
    const b = $('bub'), bt = $('bub-txt');
    bt.textContent = text;
    b.classList.add('on');
    b.classList.toggle('hot', !!isHot);
    if (speakNow && snd) snd.read(text);
    memo = 3.4; // after a moment the words go away: the child must remember, or ask again
  }
  function tellOrder(v = true) { setBubble(finished ? 'You are a great cook!' : ORDERS[O].say, v, false); memo = O ? 5 + ORDERS[O].say.length * .06 : 1e9; if (v) flora.play(O ? 'talk' : 'wave'); }

  function setActionBtn(label, iconKey, styleClass, disabled) {
    const main = $('act-main');
    main.classList.remove('ready', 'hot');
    if (styleClass) main.classList.add(styleClass);
    $('act-ic').innerHTML = BTN_ICONS[iconKey] || '';
    $('act-txt').textContent = label;
    main.disabled = !!disabled;
  }

  function updateDock() {
    const bell = $('act-reset'), st = G.stage;
    bell.hidden = !plate.length || !['idle', 'cooking'].includes(st);
    if (finished) setActionBtn('Play again', 'egg', '', false);
    else if (st === 'idle') setActionBtn('Cook the egg!', 'egg', '', false);
    else if (st === 'cooking') setActionBtn('Take it out!', 'plate', G.cookPct > 85 ? 'hot' : G.cookPct >= 55 ? 'ready' : '', false);
    else if (st === 'cracking') setActionBtn('Cook the egg!', 'egg', '', true);
    else setActionBtn(st === 'flipping' ? 'Take it out!' : 'Ring the bell!', st === 'flipping' ? 'plate' : 'bell', '', true);
  }

  function updateHud() {
    $('hud-served').textContent = G.served > ORDERS.length ? G.served + ' ★' : G.served + ' / ' + ORDERS.length;
    const cEl = $('hud-coins');
    if (cEl) {
      if (LivingThings.CODE) {
        const stat = cEl.closest('.hud-stat');
        if (stat) stat.style.display = 'none';
        else cEl.style.display = 'none';
        const sep = $('hud') && $('hud').querySelector('.hud-sep');
        if (sep) sep.style.display = 'none';
      } else {
        cEl.textContent = LivingThings.me().coins || 0;
      }
    }
  }
  function popCoinBadge(n) {
    if (!n) return;
    const d = document.createElement('div');
    d.className = 'coin-pop';
    d.textContent = '+' + n + ' coins!';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1350);
  }

  /* ---- Core Gameplay Actions (Tap · Drag · Wooden Pill · Voice) ---- */
  function newOrder(n) {
    releaseHeatLock(); crackAnim = flipAnim = serveAnim = null; plateSlide = 0; run++;
    O = n; plate = []; finished = false; G.stage = 'idle'; G.cookPct = 0; G.party = 0; floraTurnTarget = 0;
    updateHud(); tellOrder(); updateDock();
  }
  /* a food comes to the plate (0 = from its place on the counter) */
  function addFood(k, n = 1, from) {
    if (finished || G.stage === 'serving' || G.stage === 'reacted') return false;
    for (let i = 0; i < n; i++) { if (plate.length >= 8) { snd.play('bounce', .4, .7); break; } const f = L.foods.find(q => q.k === k); plate.push({ k, cook: 70, t: -i * .16, sx: from ? from.x : f.x, sy: from ? from.y : f.y, id: Math.random() }); }
    snd.play('flutter', .5, 1.2); updateDock(); return true;
  }
  function takeOff(q) { if (!q || G.stage === 'serving' || G.stage === 'reacted') return false; const s = spot(plate.indexOf(q)); plate = plate.filter(o => o !== q); gone.push({ k: q.k, cook: q.cook, x: s.x, y: s.y, t: 0 }); snd.play('bounce', .45, 1.4); updateDock(); return true; }
  /* where the food number i lies on the plate */
  function spot(i) {
    const p = L.plate, ph = p.w * .64, y = p.y - ph * .08 - plateSlide * (G.isTall ? 26 : 38);
    if (ORDERS[O].stack) return { x: p.x + (i % 2 ? 1 : -1) * p.w * .015, y: y + ph * .1 - i * p.w * .105 };
    const n = plate.length, A = n < 2 ? [[0, 0]] : n < 3 ? [[-.17, 0], [.17, .03]] : n < 4 ? [[-.19, -.05], [.19, -.05], [0, .12]] : [[-.2, -.13], [.03, -.17], [.23, -.08], [-.16, .09], [.08, .1], [.27, .08], [-.04, -.03], [-.3, 0]], a = A[i] || [0, 0];
    return { x: p.x + a[0] * p.w, y: y + a[1] * ph * 1.2 };
  }

  function startCook(fromVoice, fromPos) {
    if (G.stage !== 'idle' || finished) return false;
    G.stage = 'cracking';
    G.cookPct = 0;
    G.readyPinged = false;
    G.burnWarned = false;
    floraTurnTarget = -0.22;
    updateDock();
    snd.play('click', 0.6);
    if (!fromVoice) snd.voice('Cook the egg!');

    const sx = fromPos ? fromPos.x : L.bowl.x;
    const sy = fromPos ? fromPos.y : L.bowl.y - L.bowl.w * 0.20;
    crackAnim = {
      t: 0, dur: fromPos ? 0.24 : 0.42,
      sx, sy,
      ex: L.stove.panX, ey: L.stove.panY - L.stove.w * 0.14
    };
  }

  function finishCrackIntoPan() {
    crackAnim = null;
    snd.play('crunch', 0.58, 1.3);
    snd.play('crackle', 0.58, 1.0);
    for (let i = 0; i < 2; i++) {
      shellParts.push({
        x: L.stove.panX, y: L.stove.panY - 14,
        vx: (i === 0 ? -1 : 1) * rnd(70, 110), vy: -rnd(115, 160),
        rot: i === 0 ? -0.4 : 0.4, vrot: (i === 0 ? -1 : 1) * 5.0,
        t: 0, life: 0.45, side: i === 0 ? -1 : 1
      });
    }
    for (let i = 0; i < 6; i++) {
      spawnParticle('steam', L.stove.panX + rnd(-30, 30), L.stove.panY - 10, rnd(-15, 15), -rnd(38, 72), rnd(34, 54), 0.9, 0.46);
    }
    G.stage = 'cooking';
    $('say').classList.remove('on');
    flora.play('idle');
    updateDock();
  }

  function plateEgg(fromVoice) {
    if (G.stage !== 'cooking') return;
    releaseHeatLock();
    G.stage = 'flipping';
    floraTurnTarget = 0.22;
    G.result = G.cookPct < 55 ? 'raw' : G.cookPct <= 85 ? 'golden' : 'burnt';
    updateDock();
    snd.play('flutter', 0.55, 1.2);
    if (!fromVoice) snd.voice('Take it out!');

    flipAnim = {
      t: 0, dur: 0.52,
      sx: L.stove.panX, sy: L.stove.panY,
      ex: L.plate.x, ey: L.plate.y - L.plate.w * 0.04
    };
  }

  function finishFlipToPlate() {
    flipAnim = null;
    plateBounce = 1;
    snd.play('bounce', 0.55, 1.2);
    if (G.result === 'golden') {
      for (let i = 0; i < 12; i++) {
        spawnParticle('sparkle', L.plate.x + rnd(-45, 45), L.plate.y - 12, rnd(-45, 45), -rnd(45, 95), rnd(12, 22), 0.9, 0.95);
      }
    }
    G.stage = 'idle'; floraTurnTarget = 0;
    plate.push({ k: 'egg', cook: G.cookPct, t: 9, id: Math.random() });
    if (flora.state === 'scared') flora.play('idle');
    setBubble(G.result === 'golden' ? NAME.egg : G.result === 'raw' ? BUB_LINE.raw : BUB_LINE.burnt, G.result !== 'golden', false);
    updateDock();
  }

  function ringBellAndServe(fromVoice) {
    if (G.stage !== 'idle' || !plate.length || finished) return false;
    G.stage = 'serving';
    floraTurnTarget = 0;
    bellSquash = 1;
    bellRings.push({ t: 0, dur: 0.65 });
    updateDock();
    snd.play('bell', 0.85, 1.12);
    serveAnim = { t: 0, dur: 0.48 };
  }

  function addJarCoin() {
    const idx = G.jarCoins.length;
    if (idx >= 24) return;
    const row = Math.floor(idx / 3);
    const col = (idx % 3) - 1;
    G.jarCoins.push({
      dx: col * 0.16 + rnd(-0.04, 0.04),
      dy: 0.34 - row * 0.075 + rnd(-0.015, 0.015),
      rot: rnd(-0.22, 0.22)
    });
  }

  function launchTipCoins(count) {
    for (let i = 0; i < count; i++) {
      flyingCoins.push({
        t: -i * 0.13, dur: 0.62,
        sx: L.plate.x, sy: L.plate.y - L.plate.w * 0.2,
        ex: L.jar.x, ey: L.jar.y - L.jar.w * 0.35
      });
    }
  }

  function finishServeReaction() {
    serveAnim = null; G.stage = 'reacted'; const bad = judge(), my = ++run, later = (ms, f) => setTimeout(() => { if (my === run) f(); }, ms);
    if (!bad) {
      G.served = Math.max(G.served + 1, O + 1); G.tips += 3; G.party = 1;
      const earned = LivingThings.earnGameCoins(2);
      updateHud(); popCoinBadge(earned.added);
      flora.play('laugh'); snd.play('clap', 0.65); launchTipCoins(3); setBubble(BUB_LINE.golden, true, false);
      const S = me(); S.play.orders = max(+S.play.orders || 0, G.served); S.play.orderAt = (O + 1) % ORDERS.length; S.dirty = 1; LivingThings.save();
      for (let i = 0; i < 16; i++) spawnParticle('sparkle', W * 0.5 + rnd(-120, 120), L.counterY - rnd(55, 185), rnd(-60, 60), -rnd(55, 125), rnd(14, 24), 1.05, 0.95);
      later(1700, () => {
        if (O < ORDERS.length - 1) return newOrder(O + 1);
        // Endless Café Rush after Order 6: seamlessly serve another fun combo instead of dead-ending!
        const nextRush = Math.floor(Math.random() * ORDERS.length);
        return newOrder(nextRush);
      });
    } else { // the plate comes back: the child can change it
      flora.play(bad.drop ? 'scared' : 'talk'); snd.play('flump', 0.5, 0.9); setBubble(bad.t, true, !!bad.hot);
      later(2400, () => { G.stage = 'idle'; plateSlide = 0; if (bad.drop) takeOff(bad.drop); updateDock(); });
    }
    updateDock();
  }

  function triggerMainAction() {
    if (finished) { G.served = 0; G.jarCoins = []; newOrder(0); }
    else if (G.stage === 'idle') startCook(false);
    else if (G.stage === 'cooking') plateEgg(false);
  }

  /* ---- Voice Timing Fairness: Speech-Start Heat-Lock + 2.2s Safety Timeout ---- */
  function engageHeatLock() {
    if (G.stage !== 'cooking') return;
    if (G.cookPct >= 50 && G.cookPct <= 88) {
      G.heatLocked = true;
      G.heatLockTimer = 2.2;
    }
  }
  function releaseHeatLock() {
    G.heatLocked = false;
    G.heatLockTimer = 0;
  }

  const NUM = { a: 1, an: 1, one: 1, two: 2, to: 2, too: 2, three: 3 };
  function handleVoiceText(text) {
    const w = String(text || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean), t = ' ' + w.join(' ') + ' ';
    if (!w.length) return false;
    if (finished) { if (/ (play|again|yes|start) /.test(t)) { triggerMainAction(); return true; } return false; }
    if (/ (repeat|again|what|listen) /.test(t) && !/ (egg|eggs) /.test(t)) { tellOrder(); return true; }
    const food = x => /^bread|^toast/.test(x) ? 'bread' : /^chees/.test(x) ? 'cheese' : /^tomato/.test(x) ? 'tomato' : /^strawberr/.test(x) ? 'strawberry' : null, off = / (no|not|away|remove|without) /.test(t); let hit = false;
    w.forEach((x, i) => { const k = food(x); if (!k) return; if (off) { const q = plate.filter(o => o.k === k).pop(); if (q && takeOff(q)) hit = true; } else if (addFood(k, NUM[w[i - 1]] || (+w[i - 1] > 0 ? min(3, +w[i - 1]) : 1))) hit = true; });
    if (off && / eggs? /.test(t)) { const q = plate.filter(o => o.k === 'egg').pop(); if (q && takeOff(q)) hit = true; }
    if (hit) return true; if (off) return false;
    if (G.stage === 'cooking' && / (stop|out|take|plate|ready|done|finish|off) /.test(t)) { plateEgg(true); return true; }
    if (G.stage === 'idle' && / (bell|ring|serve) /.test(t)) return ringBellAndServe(true) !== false;
    if (G.stage === 'idle' && / (cook|fry|eggs?) /.test(t)) return startCook(true) !== false;
    return false;
  }

  /* one touch = one sentence. While he speaks nothing is heard, so he never answers himself */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function setMic(on) {
    if (rec) { const old = rec; rec = null; old.onresult = old.onend = old.onspeechstart = old.onerror = null; try { old.abort(); } catch (e) {} }
    $('mic').classList.toggle('on', !!on); if (!on || !SR) { releaseHeatLock(); return; }
    snd.hush(); const r = rec = new SR(); let got = false, no = ''; r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = true; engageHeatLock(); const show = $('say');
    r.onspeechstart = () => engageHeatLock();
    r.onresult = e => { engageHeatLock(); for (const q of e.results) { show.textContent = q[0].transcript; show.classList.add('on'); if (q.isFinal && !got) for (const a of q) if (handleVoiceText(a.transcript)) { got = true; break; } } };
    r.onerror = e => { no = e.error || ''; };
    r.onend = () => { if (rec !== r) return; rec = null; $('mic').classList.remove('on'); releaseHeatLock(); if (/not-allowed|service-not-allowed|audio-capture/.test(no)) $('mic').hidden = true; else if (!got) snd.say('Say it again, please.'); setTimeout(() => show.classList.remove('on'), 1500); };
    try { r.start(); } catch (e) { rec = null; $('mic').classList.remove('on'); }
  }
  if (!SR) $('mic').hidden = true;
  else $('mic').onclick = () => setMic(!$('mic').classList.contains('on'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) setMic(false); });

  /* ---- Direct Tap + Physical Drag + Pokable Room Toys ---- */
  let drag = null;
  function hitTest(px, py) {
    for (const f of L.foods) if (hypot(px - f.x, py - f.y) < f.w * 0.56) return f.k;
    if (hypot(px - L.bell.x, py - L.bell.y) < L.bell.w * 0.62) return 'bell';
    if (hypot(px - L.bowl.x, py - L.bowl.y) < L.bowl.w * 0.62) return 'bowl';
    if (hypot(px - L.stove.x, py - L.stove.y) < L.stove.w * 0.50) return 'stove';
    if (hypot(px - L.plate.x, py - L.plate.y) < L.plate.w * 0.54) return 'plate';
    if (hypot(px - L.spatula.x, py - L.spatula.y) < L.spatula.w * 0.62) return 'spatula';
    if (py < L.counterY && abs(px - W * 0.5) < min(W * 0.24, 155) && py > L.counterY - H * 0.42) return 'flora';
    return null;
  }

  fg.addEventListener('pointerdown', ev => {
    const rect = fg.getBoundingClientRect();
    const px = ev.clientX - rect.left, py = ev.clientY - rect.top;
    const hit = hitTest(px, py);

    if (FOODS.includes(hit)) { drag = { kind: hit, x: px, y: py, startX: px, startY: py, moved: false }; fg.setPointerCapture(ev.pointerId); return; }
    if (hit === 'bowl' && G.stage === 'idle' && !finished) {
      drag = { kind: 'egg', x: px, y: py, startX: px, startY: py, moved: false };
      fg.setPointerCapture(ev.pointerId);
      return;
    }
    if ((hit === 'stove' || hit === 'spatula') && G.stage === 'cooking') {
      drag = { kind: 'spatula', x: px, y: py, startX: px, startY: py, moved: false };
      fg.setPointerCapture(ev.pointerId);
      return;
    }
    if (hit === 'stove' && G.stage === 'idle') {
      startCook(false);
    } else if (hit === 'plate') {
      let q = null, bd = L.plate.w * .2; plate.forEach((o, i) => { const s = spot(i), d = hypot(px - s.x, py - s.y); if (d <= bd) { bd = d; q = o; } });
      if (q) takeOff(q); else if (G.stage === 'cooking') plateEgg(false);
    } else if (hit === 'bell') {
      if (G.stage === 'idle' && plate.length) ringBellAndServe(false);
      else { bellSquash = 1; bellRings.push({ t: 0, dur: 0.55 }); snd.play('bell', 0.55, 1.18); }
    } else if (hit === 'flora') {
      snd.play('bounce', 0.4, 1.3);
      if (G.stage !== 'reacted') tellOrder();
    } else if (py < L.counterY) {
      /* Poke painted toys in the bedroom just like Claude's rug.js! */
      const v = bg.rect.value;
      const rx = v.x + (px / W) * v.z, ry = v.y + (py / H) * v.w;
      for (const p of POKE) {
        if (hypot(rx - p[0], ry - p[1]) < p[2]) {
          bg.poke.value.set(p[0], p[1], p[2], 0);
          pk = 0;
          snd.play(p[3], 0.5);
          break;
        }
      }
    }
  });

  fg.addEventListener('pointermove', ev => {
    if (!drag) return;
    const rect = fg.getBoundingClientRect();
    drag.x = ev.clientX - rect.left;
    drag.y = ev.clientY - rect.top;
    if (hypot(drag.x - drag.startX, drag.y - drag.startY) > 14) drag.moved = true;
  });

  fg.addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (FOODS.includes(d.kind)) { const p = L.plate; if (!d.moved || hypot(d.x - p.x, d.y - p.y) < p.w * .75) { if (addFood(d.kind, 1, d.moved ? { x: d.x, y: d.y } : null)) snd.voice(NAME[d.kind]); } }
    else if (d.kind === 'egg') {
      if (!d.moved || hypot(d.x - L.stove.x, d.y - L.stove.y) < L.stove.w * 0.72) {
        startCook(false, d.moved ? { x: d.x, y: d.y } : null);
      }
    } else if (d.kind === 'spatula') {
      if (!d.moved || hypot(d.x - L.plate.x, d.y - L.plate.y) < L.plate.w * 0.85) {
        plateEgg(false);
      }
    }
  });
  fg.addEventListener('pointercancel', () => { drag = null; });

  /* ---- UI Button Wiring ---- */
  $('act-main').onclick = triggerMainAction;
  $('act-reset').onclick = () => ringBellAndServe(false);
  $('bub').onclick = () => {
    if (G.stage !== 'reacted' && G.stage !== 'serving') tellOrder();
  };
  $('bub').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('bub').click(); } };
  $('back').onclick = () => {
    setMic(false);
    try { sessionStorage.setItem('mender_go', 'games'); } catch (e) {}
    location.href = 'index.html' + location.search + location.hash;
  };
  const earBtn = $('sound');
  const syncSound = () => earBtn.classList.toggle('off', !snd.isOn());
  earBtn.onclick = () => { snd.toggle(); syncSound(); };
  syncSound();

  /* ---- Floating Golden-Zone Thermometer ---- */
  function updateGaugeUI() {
    const gEl = $('gauge');
    const show = G.stage === 'cooking';
    gEl.classList.toggle('on', show);
    if (!show) return;

    // Dock cleanly onto stove front bezel so 390x844 phone NEVER collides with Florasprout OR the food row below!
    const gx = clamp(L.stove.x, 84, W - 84);
    const gy = clamp(L.stove.y + L.stove.w * (G.isTall ? 0.14 : 0.22), 180, H - 156);
    gEl.style.left = gx + 'px';
    gEl.style.top = gy + 'px';

    const pct = clamp(G.cookPct, 0, 100);
    $('g-fill').style.width = pct.toFixed(1) + '%';
    $('g-pin').style.left = pct.toFixed(1) + '%';
    const isGold = pct >= 55 && pct <= 85;
    const isHot = pct > 85;
    gEl.classList.toggle('golden', isGold);
    gEl.classList.toggle('hotwarn', isHot);
    gEl.classList.toggle('locked', G.heatLocked);
    $('g-state').textContent = isHot ? 'Too hot!' : isGold ? 'Golden! Ready!' : 'Sizzling…';
  }

  /* ---- Simulation Step ---- */
  function stepSim(dt) {
    G.clock += dt;
    bg.t.value = G.clock;
    bg.party.value = lerp(bg.party.value, G.party, min(1, dt * 3));
    if (pk < 1) {
      pk = min(1, pk + dt * 2.8);
      bg.poke.value.w = sin(pk * PI * 2.5) * (1 - pk);
    }

    /* Smooth 3D Florasprout rotation toward active station + live bone update */
    flora.group.rotation.y = lerp(flora.group.rotation.y, floraTurnTarget, min(1, dt * 5));
    flora.update(dt);
    if (memo > 0 && memo < 1e8 && (memo -= dt) <= 0 && !finished && snd.mouth() < 0) { $('bub-txt').textContent = O ? 'Listen again' : ORDERS[0].say; $('bub').classList.remove('hot'); }
    for (const q of plate) q.t += dt; gone = gone.filter(q => (q.t += dt) < .5);

    if (crackAnim) {
      crackAnim.t += dt;
      if (crackAnim.t >= crackAnim.dur) finishCrackIntoPan();
    }

    for (let i = shellParts.length - 1; i >= 0; i--) {
      const sh = shellParts[i];
      sh.t += dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 420 * dt;
      sh.rot += sh.vrot * dt;
      if (sh.t >= sh.life) shellParts.splice(i, 1);
    }

    if (G.stage === 'cooking') {
      if (G.heatLocked) {
        G.heatLockTimer -= dt;
        if (G.heatLockTimer <= 0) releaseHeatLock();
      } else {
        G.cookPct = min(100, G.cookPct + dt * (O ? 14.5 : 15.5));
      }

      if (G.cookPct >= 55 && !G.readyPinged) {
        G.readyPinged = true;
        snd.play('note', 0.65, 1.35);
        if (!O) { setBubble(BUB_LINE.ready, true, false); flora.play('wave'); }
        updateDock();
      }
      if (G.cookPct > 85) {
        if (!G.burnWarned) {
          G.burnWarned = true;
          flora.play('scared');
          setBubble(BUB_LINE.hot, true, true);
          updateDock();
        } else if (flora.state !== 'scared') {
          /* Keep Florasprout wide-eyed & scared the whole time the egg is overheating! */
          flora.play('scared');
        }
      }

      G.sizzleTick += dt;
      if (G.sizzleTick >= 0.22) {
        G.sizzleTick = 0;
        const isSmoke = G.cookPct > 84;
        spawnParticle(
          isSmoke ? 'smoke' : 'steam',
          L.stove.panX + rnd(-L.stove.eggW * 0.34, L.stove.eggW * 0.34),
          L.stove.panY - 10,
          rnd(-16, 16),
          -rnd(38, 72),
          isSmoke ? rnd(46, 70) : rnd(34, 54),
          isSmoke ? 1.15 : 0.9,
          isSmoke ? 0.58 : 0.40
        );
        if (!isSmoke && Math.random() < 0.5) {
          spawnParticle('bubble', L.stove.panX + rnd(-L.stove.eggW * 0.34, L.stove.eggW * 0.34), L.stove.panY + rnd(-8, 10), rnd(-10, 10), -rnd(16, 32), rnd(4, 9), 0.44, 0.85);
        }
      }
    }

    if (flipAnim) {
      flipAnim.t += dt;
      if (flipAnim.t >= flipAnim.dur) finishFlipToPlate();
    }

    if (plateBounce > 0) plateBounce = max(0, plateBounce - dt * 4.5);

    if (serveAnim) {
      serveAnim.t += dt;
      plateSlide = easeOut(serveAnim.t / serveAnim.dur);
      if (serveAnim.t >= serveAnim.dur) finishServeReaction();
    }

    if (bellSquash > 0) bellSquash = max(0, bellSquash - dt * 5.2);
    for (let i = bellRings.length - 1; i >= 0; i--) {
      bellRings[i].t += dt;
      if (bellRings[i].t >= bellRings[i].dur) bellRings.splice(i, 1);
    }

    for (let i = flyingCoins.length - 1; i >= 0; i--) {
      const fc = flyingCoins[i];
      fc.t += dt;
      if (fc.t >= fc.dur) {
        flyingCoins.splice(i, 1);
        addJarCoin();
        snd.play('coin', 0.48, rnd(0.96, 1.14));
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += dt;
      if (p.t >= p.life) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    updateGaugeUI();
  }

  /* ---- Foreground 2D Pixar Toy Workbench Drawing Helpers ---- */
  function drawSprite(im, cx, cy, w, rot = 0, sx = 1, sy = 1, alpha = 1) {
    if (!im) return;
    const h = w * (im.naturalHeight / im.naturalWidth);
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawShadow(cx, cy, rx, ry, alpha = 0.28) {
    ctx.save();
    const gr = ctx.createRadialGradient(cx, cy, rx * 0.14, cx, cy, rx);
    gr.addColorStop(0, `rgba(58, 30, 12, ${alpha})`);
    gr.addColorStop(0.65, `rgba(58, 30, 12, ${alpha * 0.55})`);
    gr.addColorStop(1, 'rgba(58, 30, 12, 0)');
    ctx.translate(cx, cy);
    ctx.scale(1, ry / max(1, rx));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHalo(cx, cy, rx, ry, rgb, strength) {
    if (strength <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / max(1, rx));
    const gr = ctx.createRadialGradient(0, 0, rx * 0.58, 0, 0, rx * 1.18);
    gr.addColorStop(0, `rgba(${rgb}, 0)`);
    gr.addColorStop(0.5, `rgba(${rgb}, ${(0.48 * strength).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.2, 0, PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawToyFriedEgg(cx, cy, w, cookPct, sizzleWob, rot = 0, bounce = 0) {
    const sx = 1 + sizzleWob * 0.02 + sin(bounce * PI) * 0.12;
    const sy = 1 - sizzleWob * 0.02 - sin(bounce * PI) * 0.10;
    if (cookPct < 55) {
      const blend = clamp((cookPct - 18) / 37, 0, 1);
      drawSprite(IMG.eggRaw, cx, cy, w, rot, sx, sy, 1);
      if (blend > 0.01) drawSprite(IMG.eggGolden, cx, cy, w, rot, sx, sy, blend);
    } else if (cookPct <= 85) {
      drawSprite(IMG.eggGolden, cx, cy, w, rot, sx, sy, 1);
    } else {
      const blend = clamp((cookPct - 85) / 11, 0, 1);
      drawSprite(IMG.eggGolden, cx, cy, w, rot, sx, sy, 1 - blend * 0.65);
      drawSprite(IMG.eggBurnt, cx, cy, w, rot, sx, sy, blend);
    }
  }

  function render() {
    /* 1. Render WebGL Live Bedroom + Real 3D Florasprout */
    ren.clear();
    ren.render(bgS, bgC);
    ren.clearDepth();
    ren.render(sc, cam);

    /* 2. Render Foreground Honey-Oak Toy Kitchen Counter + Pixar Toy Props */
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    /* Honey-Oak Counter Workbench (cleanly hides Florasprout's legs so he stands waist-up across the counter!) */
    const cnt = IMG.counter;
    if (cnt) {
      const dstY = L.counterY, dstH = L.counterH;
      const scC = max(W / cnt.naturalWidth, dstH / cnt.naturalHeight);
      const dw = cnt.naturalWidth * scC, dh = cnt.naturalHeight * scC;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, dstY, W, dstH);
      ctx.clip();
      ctx.drawImage(cnt, (W - dw) * 0.5, dstY + (dstH - dh), dw, dh);
      ctx.restore();

      /* Soft warm edge shadow anchoring Florasprout behind the oak counter */
      const edgeSh = ctx.createLinearGradient(0, dstY, 0, dstY + 22);
      edgeSh.addColorStop(0, 'rgba(66, 36, 14, 0.28)');
      edgeSh.addColorStop(1, 'rgba(66, 36, 14, 0)');
      ctx.fillStyle = edgeSh;
      ctx.fillRect(0, dstY, W, 22);
    }

    const pulse = 0.5 + 0.5 * sin(G.clock * 4.4);

    /* 1. Glass TIPS Jar (Back -> Stacked Chunky Star Coins -> Front Glass & Tag!) */
    {
      const j = L.jar;
      const jh = IMG.jar ? j.w * (IMG.jar.naturalHeight / IMG.jar.naturalWidth) : j.w * 1.2;
      drawShadow(j.x, j.y + jh * 0.42, j.w * 0.50, j.w * 0.22, 0.28);
      drawSprite(IMG.jar, j.x, j.y, j.w);
      if (IMG.coin && G.jarCoins.length) {
        const cw = j.w * 0.34;
        for (const c of G.jarCoins) {
          drawSprite(IMG.coin, j.x + c.dx * j.w, j.y + c.dy * jh, cw, c.rot);
        }
      }
      drawSprite(IMG.jarFront, j.x, j.y, j.w);
    }

    /* the four foods wait on the counter */
    for (const f of L.foods) { const im = IMG[f.k]; if (!im) continue; const h = f.w * im.naturalHeight / im.naturalWidth, mv = drag && drag.kind === f.k && drag.moved; drawShadow(f.x, f.y + h * .42, f.w * .5, f.w * .15, .3); drawSprite(im, f.x, f.y, f.w, 0, 1, 1, mv ? .35 : 1); }

    /* 2. Cream-and-Sage Ceramic Toy Plate */
    const plateY = L.plate.y - plateSlide * (G.isTall ? 26 : 38);
    {
      const p = L.plate;
      const ph = IMG.plate ? p.w * (IMG.plate.naturalHeight / IMG.plate.naturalWidth) : p.w * 0.58;
      const showPlateGlow = G.stage === 'cooking' && G.cookPct >= 55 && G.cookPct <= 85;
      if (showPlateGlow) drawHalo(p.x, plateY + ph * 0.14, p.w * 0.56, ph * 0.60, '38, 198, 122', 0.62 + pulse * 0.38);
      drawShadow(p.x, plateY + ph * 0.38, p.w * 0.50, ph * 0.34, 0.28);
      drawSprite(IMG.plate, p.x, plateY, p.w);

      const many = plate.length > 3 ? .8 : 1, wide = k => p.w * (k === 'egg' ? .5 : k === 'bread' ? .44 : k === 'cheese' ? .4 : k === 'tomato' ? .34 : .29) * (ORDERS[O].stack ? .92 : many);
      const list = plate.map((q, i) => ({ q, i, s: spot(i) })); if (!ORDERS[O].stack) list.sort((a, b) => a.s.y - b.s.y);
      for (const { q, s } of list) { if (q.t < 0) continue; const u = easeOut(q.t / .38), x = q.sx === undefined ? s.x : lerp(q.sx, s.x, u), y = q.sy === undefined ? s.y : lerp(q.sy, s.y, u) - sin(min(1, q.t / .38) * PI) * 60, w = wide(q.k); if (u >= 1) drawShadow(s.x, s.y + w * .3, w * .46, w * .14, .2); if (q.k === 'egg') drawToyFriedEgg(x, y, w, q.cook, 0, 0, q === plate[plate.length - 1] ? plateBounce : 0); else drawSprite(IMG[q.k], x, y, w); }
      for (const q of gone) { const u = q.t / .5; if (q.k === 'egg') { ctx.save(); ctx.globalAlpha = 1 - u; drawToyFriedEgg(q.x + u * 60, q.y - sin(u * PI) * 70 + u * 60, wide('egg'), q.cook, 0, u * 2); ctx.restore(); } else drawSprite(IMG[q.k], q.x + u * 60, q.y - sin(u * PI) * 70 + u * 60, wide(q.k), u * 2, 1, 1, 1 - u); }
    }

    /* 3. Cream Wooden Play Stove + Toy Iron Frying Pan + Live Glowing Burner Ring + 3-Stage Toy Egg */
    {
      const s = L.stove;
      const sh = IMG.stovePan ? s.w * (IMG.stovePan.naturalHeight / IMG.stovePan.naturalWidth) : s.w * 0.8;
      const isHot = G.stage === 'cooking';

      drawShadow(s.x, s.y + sh * 0.42, s.w * 0.50, sh * 0.22, 0.32);
      const shakeX = isHot && G.cookPct > 85 ? sin(G.clock * 46) * 2.2 : 0;
      drawSprite(IMG.stovePan, s.x + shakeX, s.y, s.w);

      /* Soft glowing warm orange play-stove burner ring beneath the frying pan while cooking! */
      if (isHot) {
        const glowA = 0.62 + sin(G.clock * 14) * 0.12 + (G.cookPct / 100) * 0.22;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const gr = ctx.createRadialGradient(s.panX, s.burnY, s.w * 0.08, s.panX, s.burnY, s.w * 0.32);
        gr.addColorStop(0, `rgba(255, 138, 34, ${glowA.toFixed(3)})`);
        gr.addColorStop(0.58, `rgba(255, 86, 16, ${(glowA * 0.65).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(255, 86, 16, 0)');
        ctx.translate(s.panX, s.burnY);
        ctx.scale(1, 0.48);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(0, 0, s.w * 0.34, 0, PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* Live 3-stage Pixar toy egg sizzling snugly inside the iron pan */
      if (G.stage === 'cooking') {
        const grow = clamp(G.cookPct / 6, 0.48, 1);
        const wob = sin(G.clock * 24);
        drawToyFriedEgg(s.panX + shakeX, s.panY, s.eggW * grow, G.cookPct, wob);
      }
    }

    /* 4. Pastel Baby-Blue Egg Bowl (Back -> 3 Wooden Farm Eggs -> Front Curved Lip!) */
    {
      const b = L.bowl;
      const bh = IMG.bowl ? b.w * (IMG.bowl.naturalHeight / IMG.bowl.naturalWidth) : b.w * 0.76;
      if (G.stage === 'idle' && !O && !plate.length) {
        drawHalo(b.x, b.y + bh * 0.22, b.w * 0.62, bh * 0.44, '244, 178, 52', 0.55 + pulse * 0.4);
      }
      drawShadow(b.x, b.y + bh * 0.40, b.w * 0.46, bh * 0.24, 0.30);
      drawSprite(IMG.bowl, b.x, b.y, b.w);

      const ew = b.w * 0.38;
      drawSprite(IMG.egg, b.x - b.w * 0.19, b.y - bh * 0.14, ew, -0.32);
      drawSprite(IMG.egg, b.x + b.w * 0.19, b.y - bh * 0.13, ew, 0.34);
      const showTopEgg = G.stage !== 'cracking' && !(drag && drag.kind === 'egg' && drag.moved);
      if (showTopEgg) {
        const bob = sin(G.clock * 3.0) * 3;
        drawSprite(IMG.egg, b.x, b.y - bh * 0.22 + bob, ew * 1.04, sin(G.clock * 1.5) * 0.06);
      }
      drawSprite(IMG.bowlFront, b.x, b.y, b.w);
    }

    /* 5. Brushed Antique-Brass Toy Service Bell */
    {
      const bl = L.bell;
      const bh = IMG.bell ? bl.w * (IMG.bell.naturalHeight / IMG.bell.naturalWidth) : bl.w * 0.90;
      if (G.stage === 'idle' && !O && plate.length) {
        drawHalo(bl.x, bl.y + bh * 0.24, bl.w * 0.68, bh * 0.44, '248, 186, 48', 0.65 + pulse * 0.35);
      }
      drawShadow(bl.x, bl.y + bh * 0.38, bl.w * 0.48, bh * 0.24, 0.32);
      const sq = sin(bellSquash * PI);
      drawSprite(IMG.bell, bl.x, bl.y + sq * 5, bl.w, 0, 1 + sq * 0.08, 1 - sq * 0.12);

      for (const r of bellRings) {
        const u = clamp(r.t / r.dur, 0, 1);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 118, ${((1 - u) * 0.88).toFixed(3)})`;
        ctx.lineWidth = 4 * (1 - u) + 1.5;
        ctx.beginPath();
        ctx.arc(bl.x, bl.y - bh * 0.12, bl.w * (0.38 + u * 0.68), -PI * 0.92, -PI * 0.08);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* 6. Hand-Carved Wooden Spatula (Resting, Dragged, or Scooping Egg!) */
    {
      const sp = L.spatula;
      if (flipAnim) {
        const u = clamp(flipAnim.t / flipAnim.dur, 0, 1);
        const ue = easeInOut(u);
        const arc = sin(u * PI) * (G.isTall ? 95 : 120);
        const ex = lerp(flipAnim.sx, flipAnim.ex, ue);
        const ey = lerp(flipAnim.sy, flipAnim.ey, ue) - arc;
        const rot = -sin(u * PI) * 0.25;
        drawSprite(IMG.spatula, ex + sp.w * 0.25, ey + sp.w * 0.24, sp.w * 1.08, rot - 0.18);
        drawToyFriedEgg(ex, ey, L.plate.eggW, G.cookPct, 0, rot);
      } else if (drag && drag.kind === 'spatula' && drag.moved) {
        drawSprite(IMG.spatula, drag.x + sp.w * 0.16, drag.y + sp.w * 0.18, sp.w * 1.12, -0.32);
      } else {
        drawShadow(sp.x, sp.y + sp.w * 0.22, sp.w * 0.42, sp.w * 0.16, 0.24);
        drawSprite(IMG.spatula, sp.x, sp.y, sp.w, sp.rot);
      }
    }

    /* 7. Dragged / Arcing Wooden Egg + Popping Shell Halves */
    if (drag && drag.kind === 'egg' && drag.moved) {
      drawSprite(IMG.egg, drag.x, drag.y, L.bowl.w * 0.44, -0.14, 1.08, 1.08);
    }
    if (drag && FOODS.includes(drag.kind) && drag.moved) drawSprite(IMG[drag.kind], drag.x, drag.y, L.foods[0].w * 1.15, -0.1);
    if (crackAnim) {
      const u = clamp(crackAnim.t / crackAnim.dur, 0, 1);
      const ex = lerp(crackAnim.sx, crackAnim.ex, easeOut(u));
      const ey = lerp(crackAnim.sy, crackAnim.ey, easeOut(u)) - sin(u * PI) * 110;
      drawSprite(IMG.egg, ex, ey, L.bowl.w * 0.42, u * 1.8);
    }
    for (const sh of shellParts) {
      const u = clamp(sh.t / sh.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = '#efd2ac';
      ctx.strokeStyle = '#9c6e44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, sh.side < 0 ? PI * 0.1 : PI * 0.9, sh.side < 0 ? PI * 1.1 : PI * 1.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    /* 8. Flying Golden Star Coins Arcing into the Glass TIPS Jar */
    for (const fc of flyingCoins) {
      if (fc.t < 0) continue;
      const u = clamp(fc.t / fc.dur, 0, 1);
      const cx = lerp(fc.sx, fc.ex, easeOut(u));
      const cy = lerp(fc.sy, fc.ey, easeOut(u)) - sin(u * PI) * 130;
      drawSprite(IMG.coin, cx, cy, L.jar.w * 0.40, u * 6.2);
    }

    /* 9. Steam, Smoke, Butter Bubbles & Golden Sparkles */
    for (const p of particles) {
      const u = clamp(p.t / p.life, 0, 1);
      const al = p.alpha * min(1, u * 4.5) * (1 - u);
      if (p.kind === 'steam' || p.kind === 'smoke') {
        const im = p.kind === 'smoke' ? IMG.smoke : IMG.steam;
        drawSprite(im, p.x, p.y, p.size * (0.85 + u * 0.75), p.rot, 1, 1, al);
      } else if (p.kind === 'bubble') {
        ctx.save();
        ctx.globalAlpha = al;
        ctx.fillStyle = '#ffe58f';
        ctx.strokeStyle = '#c98822';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + u * 0.5), 0, PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'sparkle') {
        ctx.save();
        ctx.globalAlpha = al;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const r = p.size * (0.6 + sin(u * PI) * 0.55);
        ctx.fillStyle = '#fff4ad';
        ctx.strokeStyle = '#d4901e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = k * PI / 4;
          const rad = k % 2 === 0 ? r : r * 0.36;
          if (k === 0) ctx.moveTo(cos(ang) * rad, sin(ang) * rad);
          else ctx.lineTo(cos(ang) * rad, sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ---- Boot ---- */
  computeLayout();
  { const Q = new URLSearchParams(location.search), at = Q.has('order') ? +Q.get('order') - 1 : +me().play.orderAt || 0; O = clamp(Math.floor(at) || 0, 0, ORDERS.length - 1); G.served = O; }
  tellOrder(false); flora.play('wave'); updateDock(); updateHud();
  addEventListener('pointerdown', () => setTimeout(() => { if (snd.mouth() < 0 && !plate.length && G.stage === 'idle') tellOrder(); }, 350), { once: true }); // the voice may start after the first touch

  let lastTs = 0;
  function animate(ts) {
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.001, 0.05) : 1 / 60;
    lastTs = ts;
    stepSim(dt);
    render();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  /* ---- Clean Debug/Test Hook for Multi-Viewport Automated Verification ---- */
  window.ToyKitchen = {
    state: () => ({
      stage: G.stage,
      cookPct: +G.cookPct.toFixed(1),
      heatLocked: G.heatLocked,
      result: G.result,
      tips: G.tips,
      served: G.served,
      jarCoins: G.jarCoins.length,
      floraState: flora.state,
      bub: $('bub-txt').textContent,
      actMain: $('act-txt').textContent,
      isTall: G.isTall
    }),
    startCook,
    plateEgg,
    ringBellAndServe,
    newOrder, addFood, judge, tellOrder, L, orders: ORDERS, plate: () => plate.map(q => q.k + (q.k === 'egg' ? Math.round(q.cook) : '')), spot,
    engageHeatLock,
    handleVoiceText,
    skip: secs => {
      const steps = Math.ceil(secs * 30);
      for (let i = 0; i < steps; i++) stepSim(1 / 30);
      render();
    }
  };
})();
