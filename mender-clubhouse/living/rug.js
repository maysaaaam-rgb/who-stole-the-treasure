/* The bridge on my rug: a game inside the child's room. The room is one Gemini painting; Florasprout, the blocks and the bridge are real 3D
   and stand on the painted rug, because the camera here is the camera of the painting. The child SAYS a block, it appears, and the hand builds. */
(async () => {
  const V = THREE, Loader = E3D_VENDOR.GLTFLoader, W = RugWords, snd = LivingSound, $ = id => document.getElementById(id), { sin, cos, min, max, abs, PI, exp, hypot } = Math, Q = new URLSearchParams(location.search), TEST = Q.has('test'), TRY = Q.has('rubber'); // ?rubber: the first bridge with wooden and rubber blocks, a try-out for the teacher
  const clamp = (x, a, b) => max(a, min(b, x)), again = LivingFriend.again;
  const Z = 1, U = .3, TOP = 2 * U, DEEP = .56; // the bridge stands on z = 1; one layer of blocks is .3 high
  const SIZE = { small: [.3, .3], big: [.6, .6], long: [1.5, .3] }, COL = { red: '#e8695f', blue: '#4d93ff', green: '#86cc66', yellow: '#f8c94f' }, TOY = ['#e98f9a', '#a99ad6', '#7fbf62', '#f3c04b', '#5b9fd8', '#e8a368'];
  // every bridge is a puzzle: only the blocks in `box` may be used; `hot` = he cannot walk on red; and he is heavy, so a bad bridge tips over
  const LEVELS = TRY ? [ // rubber throws him over the next hole; the second round needs the other word
    { x: -.55, gap: 1.1, hi: 2, box: { long: 1, big: 1, small: 1 }, say: 'Oh no! The bridge is broken. Can you help me?' },
    { x: -.55, gap: 1.1, hi: 2, box: { big: 1, small: 1 }, only: 'rubber', say: 'Now a rubber bridge!' },
    { x: -.55, gap: 1.1, hi: 2, box: { long: 1 }, only: 'wooden', say: 'Now a wooden bridge!' }] : [
    { x: -.55, gap: 1.1, hi: 2, box: { long: 1, small: 2 }, say: 'Oh no! The bridge is broken. Can you help me?' },
    { x: -.35, gap: 1.7, hi: 2, box: { big: 2, small: 3 }, say: 'No long blocks today! Can you make a bridge?' },
    { x: -.35, gap: 1.7, hi: 2, box: { long: 1, big: 1 }, say: 'Only two blocks today! Think first.' },
    { x: -.55, gap: 1.1, hi: 5, box: { long: 1, big: 1, small: 2 }, say: 'My house is up there! Can you make steps?' },
    { x: -.35, gap: 1.7, hi: 2, hot: 1, box: { long: 2, big: 1, small: 1 }, say: 'Be careful! Red is hot. I cannot walk on red.' },
    { x: -.5, gap: 1.7, hi: 5, hot: 1, box: { long: 1, big: 2, small: 2 }, say: 'My house is far and high! And red is hot.' }], LAST = LEVELS.length - 1;

  /* ---------- the painting and its camera ---------- */
  const PW = 1344, PH = 756, OFF = 294; // the painting is 1344 wide; the tall one has 294 more above and below
  const bornAt = Date.now();
  $('c').addEventListener('webglcontextlost', e => { e.preventDefault(); if (Date.now() - bornAt > 6000) { const go = () => location.reload(); if (document.hidden) document.addEventListener('visibilitychange', go, { once: true }); else go(); } });
  const ren = new V.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: TEST, alpha: TRY }); ren.toneMapping = V.ACESFilmicToneMapping; ren.toneMappingExposure = 1.16; ren.shadowMap.enabled = true; ren.shadowMap.type = V.PCFShadowMap; ren.autoClear = false;
  const sc = new V.Scene(), cam = new V.PerspectiveCamera(32.7275, PW / PH, .5, 40); cam.position.set(-.0067, 1.0477, 7.0078); cam.rotation.x = -.0103;
  const F0 = PH / 2 / Math.tan(32.7275 * PI / 360), px = (x, y, z = Z) => { const v = new V.Vector3(x, y, z).applyMatrix4(new V.Matrix4().compose(cam.position, cam.quaternion, new V.Vector3(1, 1, 1)).invert()); return [PW / 2 + F0 * v.x / -v.z, PH / 2 - F0 * v.y / -v.z]; };
  const TL = new V.TextureLoader(), tex = async (u, c = 1) => { const t = await again(() => TL.loadAsync(u)); if (c) t.colorSpace = V.SRGBColorSpace; t.anisotropy = 8; return t; };
  const [room, boatT, paint, splashT, starT, snowT, flora] = await Promise.all([tex('rug/room.webp', 0), tex('rug/boat.webp'), tex('rug/paint.webp'), tex('blocks/g_splash.webp'), tex('blocks/g_star.webp'), tex('fx/snow.webp', 0), LivingFriend.load(V, Loader, 'blocks/flora')]);
  paint.wrapS = paint.wrapT = snowT.wrapS = snowT.wrapT = V.RepeatWrapping;
  // the painting is alive: the cloth river moves, the lights glow, snow falls behind the window, toys jump a little when they are touched
  const bg = { tR: { value: room }, tS: { value: snowT }, rect: { value: new V.Vector4(0, 0, 1, 1) }, t: { value: 0 }, party: { value: 0 }, home: { value: 0 }, poke: { value: new V.Vector4(0, 0, 1, 0) } };
  const bgS = new V.Scene(), bgC = new V.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  bgS.add(new V.Mesh(new V.PlaneGeometry(2, 2), new V.ShaderMaterial({ uniforms: bg, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    varying vec2 u;uniform sampler2D tR,tS;uniform vec4 rect,poke;uniform float t,party,home;
    vec3 at(vec2 p){return texture2D(tR,vec2(p.x/1344.,1.-(p.y+294.)/1344.)).rgb;}
    float cloth(vec2 p){vec3 c=at(p);return smoothstep(.06,.16,c.b-c.r)*smoothstep(505.,530.,p.y)*(1.-smoothstep(868.,886.,p.x))*(1.-smoothstep(0.,14.,p.y-790.));}
    float win(vec2 p,float x,float y,float w,float h){vec2 d=(p-vec2(x,y))/vec2(w,h);return exp(-dot(d,d)*.8);}
    void main(){
      vec2 p=vec2(rect.x+u.x*rect.z,rect.y+(1.-u.y)*rect.w);
      vec2 d=p-poke.xy;float g=exp(-dot(d,d)/(poke.z*poke.z*.55));p-=vec2(d.x*-.10,(d.y-poke.z)*.12)*g*poke.w;
      float m=cloth(p);vec2 q=p;
      if(m>.01){float f=(p.y-500.)/200.;vec2 w=vec2(sin(p.x*.034-t*1.5+p.y*.05),cos(p.x*.027-t*1.15))*vec2(3.2,2.4)*(.4+f);float k=m*min(cloth(p+w*2.),cloth(p-w*2.));q=p+w*k;}
      vec3 c=at(q);
      if(m>.01)c+=m*.05*pow(max(0.,sin(p.x*.03+p.y*.06-t*1.7)),6.);
      float bulb=smoothstep(.93,1.,c.r)*smoothstep(.72,.9,c.g)*(1.-smoothstep(150.,175.,p.y));
      float n=floor(p.x/45.);c+=bulb*(.10*sin(t*1.6+n*1.9)+party*.35*sin(t*9.+n*2.1))*vec3(1.,.75,.4);
      vec2 wi=(p-vec2(921.,205.))/vec2(152.,118.);
      if(abs(wi.x)<1.&&abs(wi.y)<1.){float s=smoothstep(.08,.2,c.b-c.r)*(1.-smoothstep(.55,.8,c.r));vec2 a=p/105.;c+=s*.18*(texture2D(tS,vec2(a.x+sin(t*.3+a.y*2.)*.03,a.y*-1.+t*.10)).a*.8+texture2D(tS,vec2(a.x*1.7+.4,a.y*-1.7+t*.15)).a*.5)*vec3(.9,.95,1.);}
      float hw=win(p,919.5,495.,9.,9.)+win(p,895.,529.,7.,11.)+win(p,944.,533.,8.,11.)+win(p,981.,532.,6.,13.)+win(p,795.,503.,6.,8.)+win(p,836.,505.,6.,8.);float dk=1.-smoothstep(.25,.6,dot(c,vec3(.33)));c=mix(c,vec3(1.,.86,.42),min(1.,hw*1.6)*dk*home)+hw*home*vec3(.22,.14,.03);
      c*=1.+party*.05*sin(t*5.);
      gl_FragColor=vec4(c,1.);}` })));

  /* ---------- light: the lamp of the room (disposes PMREM & temp assets — zero GPU leak!) ---------- */
  {
    const pm = new V.PMREMGenerator(ren), es = new V.Scene(), rt = room.clone();
    rt.colorSpace = V.SRGBColorSpace; rt.needsUpdate = true;
    const spGeo = new V.SphereGeometry(20, 24, 12), spMat = new V.MeshBasicMaterial({ map: rt, side: V.BackSide });
    const ciGeo = new V.CircleGeometry(5, 24), ciMat = new V.MeshBasicMaterial({ color: new V.Color(7, 5.8, 4.2) });
    es.add(new V.Mesh(spGeo, spMat));
    const l = new V.Mesh(ciGeo, ciMat); l.position.set(-3, 12, 8); l.lookAt(0, 0, 0); es.add(l);
    sc.environment = pm.fromScene(es, .03).texture; sc.environmentIntensity = .55;
    spGeo.dispose(); spMat.dispose(); ciGeo.dispose(); ciMat.dispose(); rt.dispose(); pm.dispose();
  }
  const sun = new V.DirectionalLight('#ffe6bf', 2.1); sun.position.set(-2.6, 7.5, 2.6); sun.target.position.set(-.3, 0, .8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 16 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 7;
  sc.add(sun, sun.target, new V.HemisphereLight('#fff3df', '#c79a6b', .55));
  const floor = new V.Mesh(new V.PlaneGeometry(20, 9), new V.ShadowMaterial({ color: '#4a2a12', opacity: .3 })); floor.rotation.x = -PI / 2; floor.position.set(0, .001, 1.6); floor.receiveShadow = true; sc.add(floor);

  const blobT = (() => { const n = 64, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const x = (i % n) / 31.5 - 1, y = (i / n | 0) / 31.5 - 1, k = max(0, 1 - max(abs(x), abs(y)) ** 2 * .6 - (x * x + y * y) * .4); d.set([58, 32, 14, 255 * k ** 1.3], i * 4); } const t = new V.DataTexture(d, n, n); t.colorSpace = V.SRGBColorSpace; t.magFilter = V.LinearFilter; t.needsUpdate = true; return t; })();
  const blob = (w, d, o) => { const m = new V.Mesh(new V.PlaneGeometry(w, d), new V.MeshBasicMaterial({ map: blobT, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.rotation.x = -PI / 2; m.position.set(0, .003, Z); m.renderOrder = -1; sc.add(m); return m; };

  /* ---------- toy blocks: round edges, painted wood ---------- */
  const R = .045;
  const box = (w, h) => { const s = new V.Shape(), a = w / 2 - R, b = h / 2 - R, r = .03; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const poly = P => { const s = new V.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const arch = (w, h, r) => { const s = new V.Shape(), a = w / 2 - R, b = h / 2 - R; s.moveTo(-a, -b); s.lineTo(-r, -b); s.absarc(0, -b, r, PI, 0, true); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return s; };
  const G = {}, geo = (k, s) => G[k] || (G[k] = (() => { const g = new V.ExtrudeGeometry(s, { depth: DEEP - 2 * R, bevelEnabled: true, bevelSize: R, bevelThickness: R, bevelSegments: 6, curveSegments: 14 }); g.translate(0, 0, -(DEEP - 2 * R) / 2); return g; })());
  const mat = c => new V.MeshStandardMaterial({ color: c, map: paint, roughness: .55, bumpMap: paint, bumpScale: .12 });
  const STUFF = {}, OWN = { rubber: 'blue', wooden: 'yellow' }; if (TRY) for (const [n, f] of [['rubber', 't_rubber'], ['wooden', 't_wood']]) { const t = STUFF[n] = await tex('blocks/' + f + '.webp'); t.wrapS = t.wrapT = V.RepeatWrapping; t.repeat.set(1.3, 1.3); }
  const GREY = { rubber: 0.772, wooden: 0.645 }; // the middle brightness of each painting (linear)
  const stuffM = (n, c) => M[n + c] || (M[n + c] = new V.MeshStandardMaterial({ color: c, map: STUFF[n], roughness: n === 'rubber' ? .3 : .6, bumpMap: STUFF[n], bumpScale: n === 'rubber' ? .25 : 1.6, onBeforeCompile: q => { q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n{ float g = dot(texture2D(map, vMapUv).rgb, vec3(.333)); diffuseColor.rgb *= clamp(1. + (g - GREY) * GAIN, .35, 1.35); }`.replace('GREY', GREY[n].toFixed(3)).replace('GAIN', n === 'rubber' ? '1.' : '6.')); }, customProgramCacheKey: () => 'stuff' + n }));
  const M = {}, toyM = c => M[c] || (M[c] = mat(c)), mesh = (g, c) => { const m = new V.Mesh(g, toyM(c)); m.castShadow = m.receiveShadow = true; return m; };
  const spr = (t, w, h, o = {}) => new V.Mesh(new V.PlaneGeometry(w, h), new V.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, ...o }));

  /* ---------- the world: real weight ---------- */
  await RAPIER.init(); const world = new RAPIER.World({ x: 0, y: -9, z: 0 }); world.timestep = 1 / 60;
  const ground = world.createCollider(RAPIER.ColliderDesc.cuboid(20, .5, 3).setTranslation(0, -.5, Z).setFriction(1));
  let bank = [], blocks = [], L = 0, lv = LEVELS[0], edgeL = 0, edgeR = 0, endX = 0, startX = 0, mode = 'intro', moved = 0;
  const homeY = () => lv.hi * U;
  function solid(m, desc, x, y) { m.position.set(x, y, Z); sc.add(m); bank.push({ m, c: world.createCollider(desc.setTranslation(x, y, Z).setFriction(1)) }); return m; }
  function buildBanks() {
    bank.forEach(b => { sc.remove(b.m); if (b.c) world.removeCollider(b.c, false); }); bank = [];
    const D = .5, RUN = .7, d2 = DEEP / 2; edgeL = lv.x - lv.gap / 2; edgeR = lv.x + lv.gap / 2;
    const part = (g, c, w, h, x, y) => solid(mesh(g, c), RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d2), x, y);
    const wedge = (w, h, dir, c, x) => { const i = R * 1.0, P = dir > 0 ? [[-w / 2 + i * 2.6, -h / 2 + i], [w / 2 - i, -h / 2 + i], [w / 2 - i, h / 2 - i * 1.6]] : [[-w / 2 + i, -h / 2 + i], [w / 2 - i * 2.6, -h / 2 + i], [-w / 2 + i, h / 2 - i * 1.6]], H = []; for (const [a, b] of dir > 0 ? [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2]] : [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2]]) H.push(a, b, -d2, a, b, d2); solid(mesh(geo('w' + w + h + dir, poly(P)), c), RAPIER.ColliderDesc.convexHull(new Float32Array(H)), x, h / 2); };
    wedge(RUN, TOP, 1, TOY[2], edgeL - D - RUN / 2); part(geo('arch', arch(D, U, .13)), TOY[1], D, U, edgeL - D / 2, U / 2); part(geo('deck', box(D, U)), TOY[3], D, U, edgeL - D / 2, U * 1.5);
    for (let i = 0; i < lv.hi; i++) part(i ? geo('deck', box(D, U)) : geo('arch', arch(D, U, .13)), TOY[(i * 2 + 5) % 6], D, U, edgeR + D / 2, U * (i + .5));
    const run = lv.hi > 2 ? 1.15 : RUN; wedge(run, homeY(), -1, lv.hot ? TOY[1] : TOY[0], edgeR + D + run / 2);
    for (const [w, x] of [[D + RUN, edgeL - (D + RUN) / 2], [D + run, edgeR + (D + run) / 2]]) { const m = blob(w * 1.22, DEEP * 1.9, .62); m.position.x = x; bank.push({ m }); }
    // he waits on top of the first tower, next to the hole
    startX = edgeL - .44; endX = edgeR + D + run + (lv.gap > 1.5 ? .34 : .5);
  }
  let stock = []; const MINI = .42, SZ = 2.35;
  function buildBox() {
    stock.forEach(o => sc.remove(o.m, o.sh)); stock = []; const put = [], c = (lv.x - .27) * 214 / 276; let x = 0;
    for (const k of ['long', 'big', 'small']) { const n = lv.box[k] || 0, [w, h] = SIZE[k], per = k === 'long' ? 1 : k === 'big' ? n : 2; for (let i = 0; i < n; i++) put.push({ size: k, x: x + (i % per + .5) * w * MINI * 1.12, y: (Math.floor(i / per) + .5) * h * MINI }); if (n) x += min(per, n) * w * MINI * 1.12 + .13; }
    for (const o of put) { const [w, h] = SIZE[o.size]; o.x += c - (x - .13) / 2; o.m = mesh(geo('b' + w + h, box(w, h)), '#f0d3a4'); o.m.scale.setScalar(MINI); o.m.position.set(o.x, o.y, SZ); sc.add(o.m); o.sh = blob(w * MINI * 1.3, DEEP * MINI * 1.7, .5); o.sh.position.set(o.x, .003, SZ); stock.push(o); }
  }
  const left = k => stock.filter(o => !o.out && o.size === k).length;
  const giveBack = b => { if (b.o) { b.o.out = 0; b.o.m.visible = b.o.sh.visible = true; } };
  const phrase = W.phrase;
  function spawn(size, colour, stuff) {
    const o = stock.filter(q => !q.out && q.size === size).pop(); if (!o) return; o.out = 1; o.m.visible = o.sh.visible = false;
    const [w, h] = SIZE[size], m = mesh(geo('b' + w + h, box(w, h)), COL[colour]); if (stuff) m.material = stuffM(stuff, COL[colour]); let x = lv.x; for (const o of [0, .7, -.7, 1.3, -1.3]) if (!blocks.some(b => b.held && abs(b.body.translation().x - (lv.x + o)) < .9)) { x = lv.x + o; break; }
    const y = lv.hi > 2 ? 2.2 : 1.74, body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, Z).enabledTranslations(true, true, false).enabledRotations(false, false, true).setCcdEnabled(true).setLinearDamping(.1).setAngularDamping(1.2).setGravityScale(0));
    const col = world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2 - .004, h / 2 - .004, DEEP / 2).setFriction(1.1).setRestitution(.04).setDensity(.06), body);
    const b = { stuff, o, m, sh: blob(1, DEEP * 1.8, 0), body, col, size, colour, w, h, held: { x, y, a: 0, free: 1 }, born: 0, vy: 0, wet: 0 }; sc.add(m); m.scale.setScalar(.01); blocks.push(b); puff(x, y, starT, 7, .16); snd.play('note', .5, size === 'small' ? 1.35 : size === 'big' ? .85 : 1); return b;
  }
  const remove = b => { giveBack(b); sc.remove(b.m, b.sh); world.removeRigidBody(b.body); blocks = blocks.filter(x => x !== b); };
  const angle = b => { const r = b.body.rotation(); return 2 * Math.atan2(r.z, r.w); };
  /* how high is the way here? */
  const ray = new RAPIER.Ray({ x: 0, y: 4, z: Z }, { x: 0, y: -1, z: 0 });
  function high(x) { ray.origin.x = x; const h = world.castRay(ray, 5, true, undefined, undefined, undefined, undefined, c => { const b = blocks.find(q => q.col.handle === c.handle); return !(b && b.held); }); return h ? 4 - (h.timeOfImpact ?? h.toi) : 0; }
  const under = x => { ray.origin.x = x; const h = world.castRay(ray, 5, true, undefined, undefined, undefined, undefined, c => !blocks.some(q => q.held && q.col.handle === c.handle)); return h && abs(4 - (h.timeOfImpact ?? h.toi) - at.y) < .15 ? blocks.find(q => q.col.handle === h.collider.handle) || null : null; };
  const STEP = .5, HOLE = .22, hole = x => TRY && blocks.some(b => b.stuff === 'rubber' && !b.held && abs(b.body.translation().x - x) < b.w / 2 + .36) ? .36 : HOLE; // he can climb one layer or a leaning block, not two layers
  function ahead(x, y) { // can he make the next little step? 0 yes, 'hole', 'high'
    const n = high(x); if (max(n, high(x + .13)) - y > STEP) return 'high'; if (y - n <= STEP || !river(x)) return 0; // from the bank he may jump down
    for (let d = .04; d <= hole(x); d += .04) { const k = high(x + d); if (abs(k - y) <= STEP) return 0; } return 'hole';
  }
  const river = x => x > edgeL && x < edgeR;

  /* ---------- small magic (shared PlaneGeometry + material disposal — zero WebGL leak!) ---------- */
  const PART_GEO = new V.PlaneGeometry(1, 1);
  let bits = [];
  const killBit = b => { sc.remove(b.m); b.m.material.dispose(); };
  const puff = (x, y, t, n, s) => { for (let i = 0; i < n; i++) { const m = new V.Mesh(PART_GEO, new V.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.scale.set(s, s, 1); const a = i / n * 6.28 + Math.random(); m.position.set(x, y, Z + .4); m.renderOrder = 5; sc.add(m); bits.push({ m, vx: cos(a) * (.9 + Math.random() * .6), vy: sin(a) * .9 + .8, t: 0, r: (Math.random() - .5) * 5 }); } if (bits.length > 45) bits.splice(0, bits.length - 45).forEach(killBit); };
  const boat = spr(boatT, .5, .5 * boatT.image.height / boatT.image.width, { alphaTest: .05 }); const boatAt = { x: -2.02, y: .2, z: 2.5 }; boat.position.set(boatAt.x, boatAt.y, boatAt.z); sc.add(boat); const boatSh = blob(.56, .28, .48); boatSh.position.set(boatAt.x, .004, boatAt.z); let rock = 0, sail = 0;
  const POKE = [[348, 445, 62, 'robot'], [868, 335, 58, 'note'], [1083, 462, 46, 'drum'], [1105, 520, 62, 'whistle'], [187, 498, 34, 'bounce'], [122, 430, 44, 'bubble'], [440, 330, 80, 'click'], [235, 300, 120, 'thud'], [612, 78, 52, 'bell'], [1303, 315, 42, 'whistle'], [940, 505, 66, 'door'], [822, 485, 48, 'door']]; let pk = 9;

  /* ---------- talking ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms)); let hint = 0, misses = 0, rec = null, part = { size: '', colour: '', stuff: '' }, nudged = {};
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition; let cards = !SR();
  flora.group.scale.setScalar(1.12); sc.add(flora.group); flora.mouth = () => snd.mouth(); const foot = blob(.72, .56, .74); foot.renderOrder = 1;
  const syncPurse = () => { const p = $('purse'); if (p && LivingThings.CODE) { p.style.display = 'none'; return; } const el = $('purseN'); if (el) el.textContent = LivingThings.me().coins || 0; }; syncPurse(); if (TRY) $('purse').style.display = 'none';
  const popCoins = n => { if (!n) return; const d = document.createElement('div'); d.className = 'coin-pop'; d.textContent = '+' + n + ' coins!'; document.body.appendChild(d); setTimeout(() => d.remove(), 1350); };
  const me = flora.group.position, at = { x: 0, y: 0, go: 0, tx: 0, back: 0 }; let look = 0;
  function tell(t, act) { hint = 0; if (act) { flora.play(act); } snd.say(t); }
  const btn = (t, f, c = '') => { const b = document.createElement('button'); b.className = 'blk ' + c; b.innerHTML = t; b.onclick = f; return b; };
  function ui() {
    const m = $('main'); m.replaceChildren(); $('cards').classList.toggle('off2', !cards || mode !== 'build'); $('dock').classList.toggle('cards', cards); if (mode === 'won') { m.append(TRY ? btn(L ? 'Play again' : at.flew ? 'Now wood!' : 'Now rubber!', () => { snd.play('click', .5); start(L ? 0 : at.flew ? 2 : 1); }, 'gold') : btn(L < LAST ? 'Next bridge' : 'Play again', () => { snd.play('click', .5); start((L + 1) % LEVELS.length); }, 'gold')); return; } if (mode !== 'build') return;
    if (SR()) {
      const b = btn(rec ? 'Listening...' : 'Talk', mic, rec ? 'gold on' : 'gold'); b.id = 'mic'; m.append(b);
      const wb = btn(cards ? 'Hide words' : 'Words', () => { cards = !cards; snd.play('click', .4); ui(); }, cards ? 'on' : ''); wb.id = 'words-btn'; m.append(wb);
    }
    const g = btn('Go!', () => go()); g.id = 'go'; m.append(g);
    if (cards) { const c = $('cards'); c.replaceChildren(); for (const s in SIZE) { const n = left(s), q = btn(s + ' <b>' + n + '</b>', () => { part.size = s; done(); }, part.size === s ? 'on' : ''); q.style.opacity = n ? 1 : .45; c.append(q); } if (TRY) for (const k in STUFF) c.append(btn(`<i style="background:${COL[OWN[k]]} url(blocks/${k === 'rubber' ? 't_rubber' : 't_wood'}.webp) center/60px;background-blend-mode:multiply"></i>` + k, () => { part.stuff = k; done(); }, part.stuff === k ? 'on' : '')); else for (const k in COL) c.append(btn(`<i style="background:${COL[k]}"></i>` + k, () => { part.colour = k; done(); }, part.colour === k ? 'on' : '')); }
  }
  function done() { // the child has said (or touched) a part: ask for the rest, or make the block
    if (mode !== 'build') return; hint = 0;
    if (TRY && lv.only && part.stuff && part.stuff !== lv.only) { part.stuff = ''; ui(); return tell(lv.say, 'talk'); }
    if (part.size && !left(part.size)) { const s = part.size; part.size = ''; ui(); return tell('No more ' + s + ' blocks!', 'talk'); } if (!part.size) { ui(); return tell('How big is it?', 'talk'); } if (TRY) { if (!part.stuff) { ui(); return tell('What is it made of?', 'talk'); } part.colour = part.colour || OWN[part.stuff]; } if (!part.colour) { ui(); return tell('What colour is it?', 'talk'); }
    const b = spawn(part.size, part.colour, part.stuff), s = part.size; part = { size: '', colour: '', stuff: '' }; misses = 0; ui(); if (!b) return tell('No more ' + s + ' blocks!', 'talk'); tell(phrase(b)); return b;
  }
  function hear(text) { const h = W.hear(text, TRY); if (!h || mode !== 'build') return false; if (h.go) { go(); return true; } if (h.size) part.size = h.size; if (h.colour) part.colour = h.colour; if (h.stuff) part.stuff = h.stuff; done(); return true; }
  function stopMic() { if (rec) { const r = rec; rec = null; r.onend = r.onresult = null; try { r.abort(); } catch (e) {} } }
  function mic() {
    if (rec) { stopMic(); ui(); return; } snd.hush(); const r = rec = new (SR())(); r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = true; let got = false, no = '';
    r.onresult = e => { for (const q of e.results) { if (!q.isFinal) { $('say').textContent = q[0].transcript; $('say').classList.add('on'); continue; } for (const a of q) if (!got && W.hear(a.transcript, TRY)) { got = true; const t = a.transcript; setTimeout(() => hear(t), 60); } } };
    r.onerror = e => { no = e.error; }; r.onend = () => { if (rec !== r) return; rec = null; if (!got) { misses++; if (misses >= 2 || /not-allowed|service|audio-capture|network/.test(no)) cards = true; tell('Say it again, please.', 'talk'); } ui(); };
    try { r.start(); } catch (e) { rec = null; cards = true; } ui(); if (rec) { $('say').textContent = TRY ? 'A big ... block.' : 'A ... block.'; $('say').classList.add('on'); }
  }

  /* ---------- the story of one bridge (snappy pacing — 50%+ faster to first touch!) ---------- */
  async function start(n) {
    stopMic(); L = n; lv = LEVELS[n]; if (TRY) { at.jump = null; flora.group.rotation.z = 0; peek = 0; $('mine')?.remove(); document.body.classList.remove('kept'); } blocks.slice().forEach(remove); buildBanks(); buildBox(); mode = 'intro'; part = { size: '', colour: '', stuff: '' }; homeOn = 0; party = 0; nudged = {}; began = T; ui();
    at.x = edgeL - .5 - .7 - .35; at.y = 0; at.go = 0; me.set(at.x, 0, Z); world.step(); const my = ++moved; await wait(TEST ? 40 : 220); if (my !== moved) return; walk(startX); await new Promise(r => { arrive = r; }); if (my !== moved) return;
    tell(lv.say, n === 0 ? 'scared' : 'talk'); await wait(TEST ? 80 : 1050); if (my !== moved) return; mode = 'build'; hint = 0; ui();
  }
  let T = 0, began = 0; let arrive = null, party = 0, homeOn = 0; const walk = x => { at.tx = x; at.go = x > at.x ? 1 : -1; flora.play('walk'); };
  function go() { if (mode !== 'build') return; stopMic(); blocks.forEach(b => { if (b.held) drop(b); }); mode = 'cross'; at.t = null; at.flew = 0; blocks.forEach(b => { b.used = 0; }); ui(); snd.say('Here I go!'); const my = moved; setTimeout(() => { if (my === moved && mode === 'cross') walk(endX); }, TEST ? 50 : 620); }
  async function stop(why) {
    at.go = 0; const my = moved; mode = 'oops'; tell(why === 'hot' ? 'Ouch! Red is hot!' : why === 'move' ? 'Oh no! The bridge is moving!' : why === 'high' ? 'It is too high for me!' : 'Oh no! There is a big hole.', 'scared'); snd.play('flutter', .5); await wait(1450); if (my !== moved) return; walk(startX); await new Promise(r => { arrive = r; }); if (my !== moved) return; mode = 'build'; hint = 0; ui();
  }
  async function win() {
    at.go = 0; mode = 'home'; const my = moved;
    if (!TRY) { const earned = LivingThings.earnGameCoins(3); syncPurse(); popCoins(earned.added);
    const S = LivingThings.me(); S.play = S.play || {}; S.play.bridges = Math.max(+S.play.bridges || 0, L + 1); S.play.bridgeAt = (L + 1) % LEVELS.length; S.dirty = 1; LivingThings.save(); }
    party = 1; homeOn = 1; sail = 1; snd.play('clap', .6); snd.play('bell', .4); tell(L === LAST && !TRY ? 'You did it! Six bridges!' : 'I am home! Thank you!', 'wave');
    for (let i = 0; i < 3; i++) setTimeout(() => my === moved && puff(at.x + (i - 1) * .5, 1.5, starT, 9, .2), i * 240);
    await wait(1400); if (my !== moved) return; flora.play('laugh'); await wait(550); if (my !== moved) return; if (TRY) keepIt(); mode = 'won'; ui();
  }

  /* ---------- rubber: the block throws him, always the same way, and stars show where he lands ---------- */
  const flight = b => { const x = b.body.translation().x; let to = x + b.w / 2 + (b.size === 'small' ? .3 : .6); if (to < edgeR + .06 && to > edgeR - .1) to = edgeR + .06; return to; }, FLY = 1, arc = () => innerWidth / innerHeight < 1.1 ? .95 : .52; // on a wide screen the ceiling is low
  const dots = []; if (TRY) for (let i = 0; i < 9; i++) { const d = spr(starT, 1, 1, { opacity: .95 }); d.renderOrder = 6; d.visible = false; sc.add(d); dots.push(d); }
  function showWay() {
    const b = mode === 'build' ? blocks.filter(q => q.stuff === 'rubber' && q.born > .6 && !(q.held && q.held.free)).pop() : null; dots.forEach(d => { d.visible = !!b; }); if (!b) return;
    const t = b.body.translation(), x1 = flight(b), y0 = t.y + b.h / 2, y1 = high(x1); dots.forEach((d, i) => { const u = (i + 1) / dots.length, end = i === dots.length - 1, s = end ? .26 + sin(T * 5) * .03 : .075 + .02 * sin(T * 5 - i); d.position.set(t.x + (x1 - t.x) * u, y0 + (y1 - y0) * u + 4 * arc() * u * (1 - u) + (end ? .12 : 0), Z + DEEP / 2 + .06); d.scale.set(s, s, 1); });
  }
  function launch(b) { b.used = 1; b.push = 1; at.flew = 1; at.jump = { x0: at.x, y0: at.y, x1: flight(b), t: -.16, turn: flora.group.rotation.y }; at.jump.y1 = high(at.jump.x1); }
  function fly(dt) { // true while he is in the air
    const j = at.jump; if (!j) return false; const was = j.t; j.t += dt / FLY; if (j.t < 0) return true; if (was < 0) { flora.play('laugh'); snd.play('bounce', .8, .8); puff(j.x0, j.y0 + .1, starT, 7, .16); }
    const u = min(1, j.t); at.x = j.x0 + (j.x1 - j.x0) * u; at.y = j.y0 + (j.y1 - j.y0) * u + 4 * arc() * u * (1 - u); { const k = min(1, u * 5, (1 - u) * 5); flora.group.rotation.y = j.turn * (1 - k); flora.group.rotation.z = sin(u * 4 * PI) * .3 * k; } // we see his laughing face, and he wobbles in the air
    if (u < 1) return true; flora.group.rotation.y = j.turn; flora.group.rotation.z = 0; at.jump = null; at.y = high(at.x);
    if (j.back) { at.go = 0; flora.play('idle'); mode = 'build'; hint = 0; ui(); return true; }
    if (river(at.x) && at.y < .12) splash(); else { snd.play('thud', .35, 1.5); flora.play('walk'); at.t = null; } return true;
  }
  async function splash() { // the funny mistake: into the soft blue cloth, and he jumps out again
    at.go = 0; mode = 'oops'; const my = moved; for (const d of [-.34, .34]) puff(at.x + d, .12, splashT, 4, .24); snd.play('bubble', .9); snd.play('flump', .5); flora.play('laugh'); await wait(TEST ? 300 : 1500); if (my !== moved) return;
    snd.play('bounce', .5, 1.2); at.jump = { x0: at.x, y0: at.y, x1: startX, y1: TOP, t: 0, back: 1, turn: flora.group.rotation.y };
  }
  /* the child's own bridge, without the room behind it, goes to the room */
  function keepIt() {
    try {
      const x0 = edgeL - 1.25, x1 = edgeR + 1.25, a = innerWidth / innerHeight, l = px(x0, 0)[0], w0 = px(x1, 0)[0] - l, w = max(w0, 260 * a), h = w / a, top = px(0, 1.35)[1], hide = [flora.group, floor, boat, boatSh, foot, ...dots, ...bits.map(b => b.m), ...stock.flatMap(o => [o.m, o.sh]), ...samples.map(o => o.m), ...bank.filter(b => !b.c).map(b => b.m), ...blocks.map(b => b.sh)], was = hide.map(o => o.visible);
      hide.forEach(o => { o.visible = false; }); cam.setViewOffset(PW, PH, l - (w - w0) / 2, top, w, h); ren.setClearColor(0, 0); ren.clear(); ren.render(sc, cam);
      const cv = $('c'), k = cv.width / w, c = document.createElement('canvas'), g = c.getContext('2d'), H = min(cv.height, (px(0, -.12)[1] - top) * k), W0 = w0 * k; c.width = 420; c.height = Math.round(420 * H / W0); g.drawImage(cv, (cv.width - W0) / 2, 0, W0, H, 0, 0, c.width, c.height); hide.forEach((o, i) => { o.visible = was[i]; });
      const d = g.getImageData(0, 0, c.width, c.height).data; let t = 0; while (t < c.height && !d.subarray(t * c.width * 4, (t + 1) * c.width * 4).some((v, i) => i % 4 === 3 && v > 20)) t++; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height - t; if (o.height < 20) return; o.getContext('2d').drawImage(c, 0, -t);
      const img = o.toDataURL('image/webp', .9); localStorage.setItem(LivingThings.TOY_KEY, JSON.stringify({ img, say: 'I built this!' })); const i = new Image(); i.id = 'mine'; i.alt = 'My bridge'; i.src = img; document.body.append(i); document.body.classList.add('kept'); snd.play('paper', .6); snd.say('I built this!');
    } catch (e) { console.warn('bridge picture', e); }
  }
  /* two toys show the words: rubber hops, wood knocks */
  const samples = []; if (TRY) for (const [n, x] of [['rubber', -.92], ['wooden', .92]]) { const m = mesh(geo('b0.60.6', box(.6, .6)), COL[OWN[n]]); m.material = stuffM(n, COL[OWN[n]]); m.scale.setScalar(.36); samples.push({ n, m, x, t: 9 }); sc.add(m); }
  function showStuff(dt) { for (const o of samples) { o.t += dt; const up = o.n === 'rubber' ? abs(sin(T * 3.4)) * (o.t < 1.4 ? .42 : .15) : o.t < .5 ? sin(o.t * 6.28) * .06 : 0, q = o.n === 'rubber' ? 1 - .22 * max(0, 1 - up * 14) : 1; o.m.position.set((innerWidth < innerHeight * 1.1 ? lv.x - .08 + Math.sign(o.x) * .52 : (lv.x - .27) * 214 / 276 + o.x), .108 * q + up, innerWidth < innerHeight * 1.1 ? 3.3 : SZ); o.m.visible = !(cards && mode === 'build' && innerWidth < innerHeight * 1.1); o.m.scale.set(.36 / Math.sqrt(q), .36 * q, .36); o.m.rotation.z = o.n === 'wooden' && o.t < .5 ? sin(o.t * 25) * .12 : 0; } }
  let peek = 0, swipe = null;

  /* ---------- the hand ---------- */
  const rayc = new V.Raycaster(), P2 = new V.Vector2(), plane = new V.Plane(new V.Vector3(0, 0, 1), -Z - DEEP / 2), hitP = new V.Vector3(); let hand = null, taps = 0;
  const aim = e => { P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rayc.setFromCamera(P2, cam); return rayc.ray.intersectPlane(plane, hitP); };
  const lift = b => { b.held = { x: b.body.translation().x, y: b.body.translation().y, a: Math.round(angle(b) / (PI / 2)) * PI / 2 }; b.body.setGravityScale(0, true); b.col.setDensity(.06); b.wet = 0; };
  const drop = b => { b.held = null; b.col.setDensity(1); b.body.setGravityScale(1, true); const v = b.body.linvel(); b.body.setLinvel({ x: clamp(v.x, -.6, .6), y: min(0, v.y), z: 0 }, true); b.body.setAngvel({ x: 0, y: 0, z: 0 }, true); };
  $('c').addEventListener('pointerdown', e => {
    if (hand) return; aim(e); hint = 0; let best = null, bd = .24; if (mode === 'build') for (const b of blocks) { const t = b.body.translation(), a = angle(b), dx = hitP.x - t.x, dy = hitP.y - t.y, lx = abs(dx * cos(a) + dy * sin(a)) - b.w / 2, ly = abs(-dx * sin(a) + dy * cos(a)) - b.h / 2, d = max(lx, ly); if (d < bd) { bd = d; best = b; } }
    if (best) { const t = best.body.translation(); if (!best.held) lift(best); best.held.free = 0; hand = { id: e.pointerId, b: best, dx: t.x - hitP.x, dy: t.y - hitP.y, sx: e.clientX, sy: e.clientY, m: 0, t: performance.now() }; try { $('c').setPointerCapture(e.pointerId); } catch (x) {} snd.play('wood', .3, 1.4); return; }
    if (TRY) { const q = rayc.intersectObjects(samples.map(o => o.m))[0], o = q && samples.find(k => k.m === q.object); if (o) { o.t = 0; snd.play(o.n === 'rubber' ? 'bounce' : 'wood', .6); if (mode === 'build') snd.say(`A big ${OWN[o.n]} ${o.n} block.`); return; } if (mode === 'build') swipe = { id: e.pointerId, x: e.clientX, p: peek }; }
    const o = rayc.intersectObjects([flora.group, boat], true)[0]; if (o) { if (o.object === boat) { rock = 1; snd.play('whistle', .4, 1.2); } else if (mode === 'build' && flora.state !== 'laugh') { snd.play('bounce', .4, 1.3); tell(lv.say, 'talk'); } return; }
    const v = bg.rect.value, x = v.x + e.clientX / innerWidth * v.z, y = v.y + e.clientY / innerHeight * v.w; for (const p of POKE) if (hypot(x - p[0], y - p[1]) < p[2]) { bg.poke.value.set(p[0], p[1], p[2], 0); pk = 0; snd.play(p[3], .5); break; }
  });
  $('c').addEventListener('pointermove', e => { if (swipe && e.pointerId === swipe.id) peek = clamp(swipe.p - (e.clientX - swipe.x) / innerWidth * view.w / 214, -1.1, 1.5); if (!hand || e.pointerId !== hand.id) return; if (hypot(e.clientX - hand.sx, e.clientY - hand.sy) > 9) hand.m = 1; if (!hand.m || !aim(e)) return; const h = hand.b.held; if (!h) return; h.x = clamp(hitP.x + hand.dx, -3, 2.4); h.y = clamp(hitP.y + hand.dy, .16, 2.6); });
  const up = e => { if (swipe && e.pointerId === swipe.id) swipe = null; if (!hand || e.pointerId !== hand.id) return; const b = hand.b; if (hand.m) { nudged.move = 1; if (b.held) drop(b); } else if (b.held) { nudged.turn = 1; b.held.a += PI / 2; b.held.y = max(b.held.y, high(b.held.x) + max(b.w, b.h) / 2 + .12); b.held.free = 1; b.held.till = performance.now() + (b.born > 1.2 && b.was ? 650 : 1e9); snd.play('click', .4); } hand = null; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  $('back').onclick = () => { stopMic(); snd.hush(); try { sessionStorage.setItem('mender_go', 'games'); } catch (e) {} location.href = 'index.html' + location.search + location.hash; }; $('undo').onclick = () => { if (mode !== 'build') return; snd.play('paper', .5); const b = blocks.at(-1); if (b) { remove(b); hint = 0; ui(); } }; $('sound').onclick = () => $('sound').classList.toggle('off', !snd.toggle()); $('sound').classList.toggle('off', !snd.isOn());
  for (const u of ['block', 'block_gold']) { const i = new Image(); i.onerror = () => document.body.classList.add('plain'); i.src = 'hw/' + u + '.webp'; }

  /* ---------- the picture on this screen ---------- */
  let view = null; const goal = { x: 0, w: 1150 };
  function frameView(dt) {
    const a = innerWidth / innerHeight, tall = a < 1.1; let w, x, y, h;
    if (!tall) { w = clamp(max(1130, 640 * a), 900, 1344); h = w / a; const wide = lv.hi > 2 || lv.gap > 1.5, top = wide ? 756 : 690; if (h > top || wide) { h = min(top, 1344 / a); w = h * a; } x = clamp(px(-.5, 0)[0] - w / 2, 0, max(0, PW - w)); y = px(0, 0)[1] - h * (wide ? .765 : .735); }
    else { w = min(615, 1330 * a); h = w / a; let f = mode === 'intro' || mode === 'cross' || mode === 'oops' || mode === 'home' || mode === 'won' ? at.x + .38 : lv.x - (lv.gap > 1.5 ? .14 : .08); if (TRY && mode === 'intro' && T - began < 1.3) f = endX - .35; if (TRY && mode === 'build') { f += peek; const h = hand && hand.m && hand.b.held; if (h) f = clamp(f, h.x + hand.b.w / 2 - w / 428 + .12, h.x - hand.b.w / 2 + w / 428 - .12); } x = clamp(px(f, 0)[0] - w / 2, 0, PW - w); y = px(0, 0)[1] - h * .66; }
    y = clamp(y, -OFF, PH + OFF - h); if (!view || view.a !== a) view = { x, y, w, h, a }; const k = 1 - exp(-dt * 3.2); view.x += (x - view.x) * k; view.y += (y - view.y) * k; view.w += (w - view.w) * k; view.h = view.w / a;
    bg.rect.value.set(view.x, view.y, view.w, view.h); cam.setViewOffset(PW, PH, view.x, view.y, view.w, view.h);
  }
  const size = () => { ren.setPixelRatio(min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.5)); ren.setSize(innerWidth, innerHeight, false); }; addEventListener('resize', size); size();

  /* ---------- every moment ---------- */
  let acc = 0;
  function physics() {
    for (const b of blocks) if (b.held) { const h = b.held, t = b.body.translation(), y = h.y + (h.free ? sin(T * 2.4 + h.x) * .03 : 0); let vx = (h.x - t.x) * 14, vy = (y - t.y) * 14; const v = hypot(vx, vy), k = v > 7 ? 7 / v : 1; b.body.setLinvel({ x: vx * k, y: vy * k, z: 0 }, true); let d = h.a - angle(b); d = Math.atan2(sin(d), cos(d)); b.body.setAngvel({ x: 0, y: 0, z: d * 14 }, true); if (h.till && performance.now() > h.till && hand?.b !== b) drop(b); }
    if (mode === 'cross' && at.go && !(at.jump && at.jump.t >= 0)) { const u = under(at.x); if (u) u.body.applyImpulseAtPoint({ x: 0, y: -6.5 / 60, z: 0 }, { x: at.x, y: at.y, z: Z }, true); } // his weight
    world.step();
    for (const b of blocks.slice()) { const v = b.body.linvel(), t = b.body.translation(); if (!b.held) { b.was = 1; if (b.vy < -.9 && v.y > -.35) { const hard = min(1, -b.vy / 3.5); if (river(t.x) && t.y < .36 && !b.wet) { b.wet = 1; snd.play('bubble', .7); puff(t.x, .25, splashT, 6, .26); if (b.size === 'small' && b.stuff !== 'rubber' && lv.hi < 3 && mode === 'build') { flora.play('laugh'); snd.say('Plop! It is too small.'); } } else snd.play('wood', .25 + hard * .5, b.size === 'small' ? 1.3 : b.size === 'big' ? .8 : 1); } } b.vy = v.y; if (t.y < -2 || abs(t.x) > 4) remove(b); }
  }
  function him(dt) {
    let turn = look;
    if (fly(dt)) turn = null; else if (at.go) {
      const s = 1.12, v = flora.speed * 13 * .125 * .72 * .72 * s, nx = at.x + at.go * v * dt; const u = at.go > 0 && mode === 'cross' ? under(at.x) : null; if (u && at.t !== u) { at.t = u; at.a = angle(u); } if (u && u.stuff === 'rubber' && !u.used && at.x > u.body.translation().x - .04 && abs(sin(angle(u))) < .5) return launch(u); const why = at.go > 0 && mode === 'cross' ? (u && lv.hot && u.colour === 'red' ? 'hot' : u && abs(sin(angle(u) - at.a)) > .16 ? 'move' : ahead(nx + .14, at.y)) : 0; if (why) stop(why); else { at.x = nx; if ((at.tx - at.x) * at.go <= 0) { at.go = 0; flora.play('idle'); if (mode === 'cross') win(); else if (arrive) { const f = arrive; arrive = null; f(); } } }
      turn = at.go * PI / 2 * .86;
    } else turn = mode === 'build' || mode === 'intro' ? .42 : 0;
    if (turn === null) { flora.aim = null; flora.update(dt); me.set(at.x, at.y, Z); foot.position.set(at.x, (at.jump ? high(at.x) : at.y) + .006, Z); return; }
    const w = flora.state === 'walk'; flora.aim = null; let g = max(high(at.x), high(at.x + .04), high(at.x - .04)); if (at.go && at.y - g > STEP && river(at.x)) for (let d = .06; d <= hole(at.x); d += .04) { const q = [high(at.x + d), high(at.x - d)].filter(k => abs(k - at.y) <= STEP); if (q.length) { g = max(...q); break; } } at.y += (g - at.y) * (1 - exp(-dt * (g > at.y ? 15 : 9))); flora.group.rotation.y += (turn - flora.group.rotation.y) * (1 - exp(-dt * 8));
    flora.update(dt); if (w && at.go) { flora.speed += (1 - flora.speed) * (1 - exp(-dt * 12)); } me.set(at.x, at.y, Z); foot.position.set(at.x, at.y + .006, Z);
  }
  function tick(dt) {
    dt = min(dt, .05); T += dt; bg.t.value = T; bg.home.value += (homeOn - bg.home.value) * min(1, dt * 2.2); bg.party.value += (party - bg.party.value) * min(1, dt * 3); acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 4) { physics(); acc -= 1 / 60; }
    for (const b of blocks) { b.born += dt; const t = b.body.translation(), r = b.body.rotation(), k = min(1, b.born / .55), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; b.m.position.set(t.x, t.y, Z); b.m.quaternion.set(r.x, r.y, r.z, r.w); { const a = angle(b), W2 = abs(b.w * cos(a)) + abs(b.h * sin(a)), H2 = abs(b.h * cos(a)) + abs(b.w * sin(a)), lo = max(0, t.y - H2 / 2); b.sh.position.x = t.x; b.sh.scale.x = W2 * (1.28 + lo * .4); b.sh.material.opacity = river(t.x) || t.x < edgeL - 1.2 || t.x > edgeR + 1.2 ? .68 * max(0, 1 - lo / 1.6) ** 1.6 : 0; } b.m.scale.setScalar(max(.01, k < 1 ? MINI + (1 - MINI) * e : 1)); if (b.push > .01) { b.push *= exp(-dt * 3.4); const q = sin(b.push * 9) * b.push * .3; b.m.scale.set(1 + q * .6, 1 - q, 1); } if (k < 1) { const q = 1 - (1 - k) ** 3; b.m.position.set(b.o.x + (t.x - b.o.x) * q, b.o.y + (t.y - b.o.y) * q, SZ + (Z - SZ) * q); } }
    him(dt); bits = bits.filter(b => { b.t += dt; if (b.t > .9) { killBit(b); return false; } b.vy -= 3.4 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.rotation.z += b.r * dt; b.m.material.opacity = 1 - (b.t / .9) ** 2; return true; });
    rock *= exp(-dt * 1.4); if (sail) sail = max(0, sail - dt / 9); const bx = boatAt.x + sin(T * .5) * .05 + sin(sail * PI) * .5; boat.position.set(bx, boatAt.y + sin(T * 1.6) * .012, boatAt.z); boatSh.position.x = bx; boat.rotation.z = sin(T * 1.3) * .035 + sin(T * 9) * .16 * rock; pk += dt; bg.poke.value.w = pk < 1.2 ? sin(pk * 17) * exp(-pk * 3.6) * 1.3 : 0;
    if (mode === 'build' && !rec && !hand) { hint += dt; if (hint > (L ? 16 : 9)) { hint = -8; const f = blocks.find(b => b.held && b.held.free); if (f && !nudged.move) snd.say('Move it with your finger.'); else if (!blocks.length) snd.say(L ? lv.say : TRY ? 'Say: a big rubber block.' : 'Say: a long blue block.'); else if (blocks.length && !nudged.turn && blocks.length > 1) { nudged.turn = 1; snd.say('Touch it and it turns.'); } else snd.say('Is it ready? Say: go!'); } }
    if (TRY) { showWay(); showStuff(dt); }
    frameView(dt); ren.clear(); ren.render(bgS, bgC); ren.clearDepth(); ren.render(sc, cam);
  }
  let last = performance.now(); const loop = n => { tick((n - last) / 1000); last = n; requestAnimationFrame(loop); };
  window.RUG = { tick, spawn, hear, go, start, blocks: () => blocks, at, lv: () => lv, home: () => abs(at.x - endX) < .1 && at.x > edgeR + .5 && at.y < .1, mode: () => mode, high, dots, samples, peek: () => peek, px, view: () => view, drop, flora, put: (b, x, y, a = 0) => { b.held = { x, y, a }; }, screen: (x, y) => { const p = px(x, y, Z + DEEP / 2); return [(p[0] - view.x) / view.w * innerWidth, (p[1] - view.y) / view.h * innerHeight]; } };
  start(clamp(Math.floor(TRY ? 0 : Q.has('bridge') ? +Q.get('bridge') - 1 : +(LivingThings.me().play || {}).bridgeAt) || 0, 0, LAST)); if (!Q.has('film')) requestAnimationFrame(loop); else tick(.016); window.READY = 1;
})().catch(e => { console.error(e); window.livingStop && livingStop(); });
