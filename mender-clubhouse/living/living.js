/* Living painting: our own painted art, given depth, light, water and snow. No library. */
(() => {
  const snd = LivingSound, GLASS = [.201, .106, .801, .869], DOOR = [648.5, 517, 698.5, 615.5];
  const W = 1344, H = 756, $ = id => document.getElementById(id);
  const gl = $('gl').getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
  if (!gl) { document.body.style.background = 'url(street_lit.webp) center/cover'; return; } // a very old phone: the painting, standing still
  const born = Date.now(); $('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); if (Date.now() - born > 8000) { const go = () => location.reload(); if (document.hidden) document.addEventListener('visibilitychange', go, { once: true }); else go(); } }); // a tired phone drops the painting: open it again, everything is saved
  const fx = $('fx').getContext('2d');
  // the 20 real windows in the painting: x0 y0 x1 y1
  const WIN = [[861,177,898,228],[385,225,422,267],[489,202,539,258],[666,194,704,252],[759,182,801,243],[446,288,502,349],[526,283,582,340],[651,285,702,340],[715,278,769,340],[781,273,832,334],[853,268,896,326],[362,305,398,355],[409,302,434,353],[345,401,378,450],[394,397,432,450],[446,388,501,449],[523,385,578,450],[681,390,720,444],[764,385,827,445],[868,382,922,443]];
  const lit = WIN.map((_, i) => [0, 3, 4, 6, 9, 11, 15, 18].includes(i) ? 1 : 0), glow = Float32Array.from(lit);
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,M;uniform vec2 cam,look;uniform float zoom,t,room,dim,lamp;uniform vec2 span;uniform vec4 win[20];uniform float g[20];
  const vec2 S=vec2(1344.,756.);
  void main(){vec2 p=cam+(v-.5)*span/zoom;vec2 par=look/zoom;
    vec2 uv=p;                                   // walk from near to far through the depth
    float hi=1.,lo=0.;for(int i=0;i<=24;i++){float d=1.-float(i)/24.;if(texture2D(M,clamp(p-par*(d-.5),0.,1.)).r>=d){lo=d;break;}hi=d;}
    for(int i=0;i<6;i++){float d=(hi+lo)*.5;if(texture2D(M,clamp(p-par*(d-.5),0.,1.)).r>=d)lo=d;else hi=d;}uv=p-par*(lo-.5);
    uv=clamp(uv,.001,.999);vec3 m=texture2D(M,uv).rgb;vec2 px=uv*S;
    uv+=m.g*vec2(sin(px.y*.32+t*1.7)+sin(px.y*.13-t*1.1),cos(px.x*.05+t))*vec2(.0016,.0008);
    vec3 a=texture2D(A,uv).rgb,b=texture2D(B,uv).rgb;vec3 col=a;
    if(room<.5){float on=0.,halo=0.;for(int i=0;i<20;i++){vec4 w=win[i];vec2 c=(w.xy+w.zw)*.5,h=(w.zw-w.xy)*.5;vec2 e=abs(px-c)-h-3.;
        on=max(on,g[i]*smoothstep(4.,-1.,max(e.x,e.y)));halo+=g[i]*exp(-length(max(e,0.))*.075)*(.93+.07*sin(t*1.9+float(i)*2.1));}
      vec2 dc=(px-vec2(616.,130.))/vec2(62.,52.);on=max(on,smoothstep(1.,.8,length(dc)));
      col=mix(a,b,on);col+=min(halo,1.4)*vec3(.10,.055,.015)*col*2.;
      
    }else{float l=length((px-vec2(640.,170.))/S*vec2(1.5,1.));float win=step(766.,px.x)*step(px.x,1032.)*step(168.,px.y)*step(px.y,432.)*(px.y<301.?step(length(px-vec2(899.,301.)),134.):1.);
      vec3 night=col*vec3(.23,.29,.55)+vec3(.0,.012,.045);vec3 day=col*(1.+.2*exp(-l*3.)*(1.+.05*sin(t*2.)));
      float sky=win*smoothstep(-.02,.1,col.b-col.r);col=mix(mix(night,col*1.1,sky*.9),day,lamp);col+=m.b*lamp*.12;}
    vec2 q=v-.5;col*=1.-dot(q,q)*.42;gl_FragColor=vec4(col*dim,1.);}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); const loc = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['A','B','M','cam','look','zoom','t','room','dim','lamp','span','win','g'].forEach(n => U[n] = gl.getUniformLocation(P, n));
  // what is not open yet is painted closed (a curtain, a dark door), in the light street and in the sleeping one
  const OPEN = { games: 1, home: 1 }, open2 = n => !!OPEN[n] || /[?&]all\b/.test(location.search); // 1 = open for the children. The teacher sees everything with ?all in the link.
  const SHUT = { games: [.555272, .665155, .09949, .134543], sign: [.560374, .568405, .088435, .083144], home: [.120748, .559335, .091837, .204082] }, SHUTF = { games: 'games_shut', sign: 'games_sign_off', home: 'home_shut' }, shutPic = {}, shutImg = n => shutPic[n] = shutPic[n] || new Promise(ok => livingPic('fx/' + SHUTF[n] + '.webp', ok, () => ok(null), 1));
  async function closing(src, im) {
    const L = /exterior_|street_(lit|sleep)\.webp/.test(src) ? Object.keys(SHUT).filter(n => !open2(n === 'sign' ? 'games' : n)) : []; if (!L.length) return im; const c = document.createElement('canvas'), g = c.getContext('2d'), w = c.width = im.width, h = c.height = im.height; g.drawImage(im, 0, 0);
    for (const n of L) { const p = await shutImg(n), r = SHUT[n]; if (!p) continue; const q = document.createElement('canvas'), k = q.getContext('2d'); q.width = p.width; q.height = p.height; k.drawImage(p, 0, 0); if (/sleep/.test(src) && n === 'games') { k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(12,16,52,.5)'; k.fillRect(0, 0, q.width, q.height); } g.drawImage(q, r[0] * w, r[1] * h, r[2] * w, r[3] * h); }
    return c;
  }
  const tex = (src, first) => new Promise((ok, no) => { livingPic(src, async im => { im = await closing(src, im); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); ok(x); }, no, first); });

  const slow = { n: 0, t: 0, cap: 1.5 };
  let vw, vh, dpr, span = [1, 1], scene = 'street', T = {};
  const cam = { x: .5, y: .5, z: 1.06 }, goal = { x: .5, y: .5, z: 1.06 }, look = [0, 0], lookGoal = [0, 0], lk = [0, 0]; // lk = look, calmer when we are very close
  let down = null, dim = 0, dimGoal = 1, lamp = 1, lampGoal = 1, busy = false, star = null, puff = 0;
  function size() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, slow.cap);
    for (const id of ['gl', 'fx']) { $(id).width = vw * dpr; $(id).height = vh * dpr; }
    gl.viewport(0, 0, vw * dpr, vh * dpr); const a = vw / vh, A = W / H; span = a > A ? [1, A / a] : [a / A, 1];
  }
  addEventListener('resize', size); size();
  const toPic = (x, y) => [(cam.x + (x / vw - .5) * span[0] / cam.z) * W, (cam.y + (y / vh - .5) * span[1] / cam.z) * H];
  const toScr = (x, y) => [((x / W - cam.x) * cam.z / span[0] + .5) * vw, ((y / H - cam.y) * cam.z / span[1] + .5) * vh];
  const keep = o => { for (const [k, i] of [['x', 0], ['y', 1]]) { const h = span[i] / o.z / 2 + .012; o[k] = h >= .5 ? .5 : Math.min(1 - h, Math.max(h, o[k])); } };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* the flight: the camera goes to the window until the glass fills the screen; behind the glass is the real room */
  const MINE = 9, SHOP = [352, 520, 505, 600], MUS = [919, 528, 976, 622], HOLES = { shop: SHOP, museum: MUS, hall: DOOR, games: [764, 519, 868, 591], library: [84, 205, 188, 640], stairs: [950, 330, 1060, 560] }, FROM = { library: 'hall' }; let fly = null; // window 9 is my own room
  const LV = [.42, .62, .82, 1], mineLv = () => LV[Math.min(3, LivingThings.me().hw.part)], lampFor = i => i === MINE ? mineLv() : 1; let full = 1;
  const inn = () => scene !== 'street', home = sc => ({ x: span[0] < .8 ? ({ shop: .72, hall: .44, library: .51, games: .655 }[sc] || .54) : .5, y: .5, z: 1.06 });
  const hole = i => HOLES[i] || WIN[i], nearW = w => { return Math.max(span[0] * W / (w[2] - w[0]), span[1] * H / (w[3] - w[1])) * 1.45; };
  const until = async (f, n = 120) => { for (let k = 0; k < n && !f(); k++) await wait(50); };
  function peek(sc = scene) { // a still picture of the room, exactly as the child will see it
    const S = { scene, lamp, dim, cam: { ...cam }, look: [...look] }; scene = sc; if (S.scene !== sc) { lamp = full; Object.assign(cam, home(sc)); } dim = 1;
    const l = lampGoal; lampGoal = lamp; frame(last * 1000, true); lampGoal = l; const c = document.createElement('canvas'); c.width = $('gl').width; c.height = $('gl').height; const g = c.getContext('2d'); g.drawImage($('gl'), 0, 0); g.drawImage($('fx'), 0, 0);
    scene = S.scene; lamp = S.lamp; dim = S.dim; Object.assign(cam, S.cam); [look[0], look[1]] = S.look; return c;
  }
  function drawFly(z) {
    const w = fly.w, flat = typeof fly.i === 'string', a = at(w[0], w[1], .5), b = at(w[2], w[3], .5), ww = b[0] - a[0], hh = b[1] - a[1], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, f = (lo, hi) => { const v = Math.max(0, Math.min(1, Math.log(cam.z / lo) / Math.log(hi / lo))); return v * v * (3 - 2 * v); }, al = f(2, 5), al2 = f(1.7, 3.6);
    if (al > .01) { const cover = Math.max(ww, hh * vw / vh) * 1.04, sw = Math.min(vw, cover), sh = sw * vh / vw, k = Math.min(1, cover / vw), m = k * k * k, r = ww / 2;
      fx.save(); fx.globalAlpha = al; fx.beginPath(); if (fly.round) fx.ellipse(cx, cy, ww / 2, hh / 2, 0, 0, 7); else if (flat && fly.i !== 'museum') fx.rect(a[0], a[1], ww, hh); else { fx.moveTo(a[0], b[1]); fx.lineTo(a[0], a[1] + r * .8); fx.ellipse(cx, a[1] + r * .8, r, r * .8, 0, Math.PI, 0); fx.lineTo(b[0], b[1]); } fx.closePath(); fx.clip();
      fx.drawImage(fly.pic, cx + (vw / 2 - cx) * m - sw / 2, cy + (vh / 2 - cy) * m - sh / 2, sw, sh); fx.restore(); }
    const F = ART.window_close; if (F && !fly.round && !flat) { const g = GLASS, fw = ww / (g[2] - g[0]), fh = hh / (g[3] - g[1]); fx.globalAlpha = al2; fx.drawImage(F, a[0] - g[0] * fw, a[1] - g[1] * fh, fw, fh); }
  }
  let touchedAt = -1, cameAt = 0; addEventListener('pointerdown', () => { touchedAt = performance.now(); }, true); // when the child touches something, the picture stops walking by itself
  async function enter(i) { // i = a window, or 'shop'
    if (busy) return; busy = true; const w = hole(i), from = scene; if (i === 'stairs') i = MINE; const sc = typeof i === 'string' ? i : 'room'; snd.play(sc !== 'room' ? 'door' : 'click', .6); full = sc === 'room' ? lampFor(i) : 1; if (sc === 'room') { if (i !== MINE) lit[i] = 1; room.reset(i, i === MINE); } else if (sc === 'shop') shop.reset(); else if (sc === 'museum') museum.reset();
    { const full2 = () => sc === 'room' ? room.ready() : T[sc] && (sc !== 'shop' || !shop.state().missing.length) && (sc !== 'museum' || mReady); if (!full2()) { const say = setTimeout(() => hint('One moment, please.'), 700); if (sc === 'room') room.load(true); else { if (!T[sc]) { swap(sc, sc + '.webp', true); swap(sc + 'Map', sc + '_map.webp', true); } if (sc === 'shop') shop.load(true); else if (sc === 'museum') mLoad(true); } await until(full2, 300); clearTimeout(say); } } await wait(320); // slow internet: we wait at the door, never in an empty room
    fly = { i, w, from, pic: peek(sc), round: i === 1 }; goal.x = (w[0] + w[2]) / 2 / W; goal.y = (w[1] + w[3]) / 2 / H; goal.z = nearW(w); snd.play('flutter', .3, .7); await until(() => cam.z > goal.z * .82);
    scene = sc; lamp = full; lampGoal = full; Object.assign(cam, home(sc)); Object.assign(goal, home(sc)); if (sc === 'shop' && span[0] < .8) goal.x = .43; at0 = i; fly = null; snd.inside(1); busy = false; cameAt = performance.now(); ui();
    if (sc === 'games') hall.toys.enter(); if (HALLS[sc]) snd.say(hall.T[HALLS[sc]]); else if (sc === 'shop') snd.say('Welcome to the shop!'); else if (sc === 'museum') hint('Tap a picture.'); else { snd.say(i === MINE ? 'This is my room.' : 'This is my friend\'s room.'); if (i === MINE && hw.part() < 3) setTimeout(() => { if (scene === 'room' && at0 === MINE && !hw.mode() && !room.isDeco() && touchedAt < cameAt) { const b = room.find('book'); if (span[0] < .8) { goal.x = b[0] / W; keep(goal); } snd.say(hw.T.book); } }, 2800); }
  }
  /* his home is a page of its own (home/): the camera flies through his door, the last of the flight is dark, then his page opens */
  const YARD = [181, 522, 218, 579]; let veil = null;
  async function visit() {
    if (busy) return; busy = true; snd.play('door', .6); snd.say("Let's go to his house."); let was = 'bedroom'; try { was = JSON.parse(localStorage.getItem('home1' + LivingThings.MINE)).room; } catch (e) {}
    const src = 'home/' + (was === 'kitchen' ? 'k_' : '') + 'room' + (vw / vh < .8 ? '_tall' : '') + '.webp', c = document.createElement('canvas'); c.width = $('gl').width; c.height = $('gl').height; let ok = 0;
    livingPic(src, i => { const g = c.getContext('2d'), k = Math.max(c.width / i.width, c.height / i.height); g.drawImage(i, (c.width - i.width * k) / 2, (c.height - i.height * k) / 2, i.width * k, i.height * k); ok = 1; }, () => { ok = 1; }, 1); await until(() => ok, 60);
    fly = { i: 'home', w: YARD, from: 'street', pic: c }; goal.x = (YARD[0] + YARD[2]) / 2 / W; goal.y = (YARD[1] + YARD[3]) / 2 / H; goal.z = Math.max(3.6, 2.6 * span[0]); await until(() => Math.abs(cam.x - goal.x) < .02, 60); goal.z = nearW(YARD); snd.play('flutter', .3, .7); await until(() => cam.z > goal.z * .72);
    if (!veil) { veil = document.createElement('div'); veil.id = 'veil'; document.body.appendChild(veil); await wait(30); } veil.className = 'on'; await wait(380); location.href = 'home/index.html' + location.search + location.hash;
  }
  addEventListener('pageshow', e => { if (e.persisted && veil) location.reload(); }); // the phone's own back button: start the street again
  const HALLS = { hall: 'hall', library: 'lib', games: 'games' };
  let at0 = MINE, flash = 0;
  async function leave() {
    if (busy) return; hw.leave(); tv.leave(); puzzle.stop(); museum.leave(); room.setWatch(false); room.setBuild(false); hall.toys.leave(); busy = true; const w = hole(at0), pic = peek(); if (scene === 'shop') shop.close(1); const to = FROM[scene] || 'street'; fly = { i: at0, w, from: to, pic, round: at0 === 1 }; scene = to; full = lamp = lampGoal = 1; ui(); snd.inside(to === 'street' ? 0 : 1); snd.play('flutter', .3, .6);
    Object.assign(cam, { x: (w[0] + w[2]) / 2 / W, y: (w[1] + w[3]) / 2 / H, z: nearW(w) }); Object.assign(goal, to === 'street' ? { x: span[0] < .8 ? cam.x : .5, y: .5, z: 1.06 } : home(to)); await until(() => cam.z < 1.5); fly = null; busy = false; if (to !== 'street') at0 = to; ui();
  }
  let held = 0; const hold = ms => { held = performance.now() + ms; }; // on the way somewhere: other taps wait
  async function buy() { const id = await shop.buy(); if (!id) return; hold(60000); await wait(2300); await leave(); snd.say('Let\'s go home.'); await wait(500); await enter(MINE); held = 0; room.brought(id); } // straight home with the bag
  function ui() { // only the buttons that make sense here
    const O = over(); if (O) $('say').classList.remove('on'); const M = mode(), R = scene === 'room' && !M, d = R && room.isDeco(), q = scene === 'shop' && !O && !shop.bagged() ? shop.sel() : null, on = (n, v) => $(n).classList.toggle('on', !!v);
    on('back', O || inn() && !(scene === 'shop' && shop.bagged())); on('brush', R && room.isMine() && !talk.state().path); $('brush').classList.toggle('busy', !!d); for (const n of ['wall', 'blanket', 'rugs', 'undo']) on(n, d); if (d) for (const [n, k] of [['wall', 'wall'], ['blanket', 'bed'], ['rugs', 'rug']]) $(n).classList.toggle('dim', !room.has(k)); $('undo').classList.toggle('dim', !room.canUndo());
    { const A = $('art'), L = O ? O.bar() : M && !hw.mode() ? (puzzle.on() ? puzzle : tv).bar() : scene === 'museum' ? museum.bar() : scene === 'shop' && !q && !shop.bagged() ? [['hanger', 'Get dressed', () => closet.open()], ['gift', 'Real prizes', () => prizes.open()]] : R && dressT ? [['hanger', 'Get dressed', () => closet.open()]] : R && room.isMine() && !d ? talk.bar() : hall.bar(scene), k = L.map(b => b[0] + b[1] + (b[3] || '')).join(); if (A.dataset.k !== k) { A.dataset.k = k; A.replaceChildren(...L.map(([c, t, f, s]) => { const b = document.createElement('button'); if (c) { b.className = 'rnd'; b.style.backgroundImage = `url(hw/${c}.webp)`; b.setAttribute('aria-label', t); } else { b.className = 'blk ' + (s || 'gold'); b.innerHTML = `<span>${t}</span>`; } b.onclick = f; return b; })); } A.classList.toggle('on', L.length > 0 && !busy); A.classList.toggle('side', !O && (puzzle.on() || tv.on() || scene === 'shop' || scene === 'room')); A.classList.toggle('toys', !O && scene === 'games'); $('coins').classList.toggle('left', !!O); $('say').classList.toggle('tv', tv.on() || puzzle.on()); A.classList.toggle('guide', scene === 'museum' && museum.state().foc >= 0); }
    { const m = $('art').querySelector('[aria-label="Talk to Emberwing"]'); if (m) m.classList.toggle('hear', talk.hearing()); if ((!R || d || busy) && talk.state().path) talk.close(); }
    on('coins', O ? O.coins : scene === 'shop' || flash); $('coinN').textContent = LivingThings.me().coins; on('buy', q); if (q) { $('buyT').textContent = q.poor ? q.need + ' more' : 'Buy'; $('buyN').textContent = q.poor ? '' : q.price; $('buy').classList.toggle('poor', q.poor); }
  }
  $('back').onclick = () => { const O = over(); if (O) { O.back(); return; } if (hw.back() || puzzle.back() || tv.back() || scene === 'museum' && museum.back()) return; if (scene === 'shop' && shop.sel()) shop.close(); else leave(); }; $('buy').onclick = buy; $('brush').onclick = () => { snd.play('click', .5); const v = !room.isDeco(); room.setDeco(v); if (!v) snd.say('I like my room!'); }; $('undo').onclick = () => room.undo(); $('wall').onclick = () => room.colour('wall'); $('blanket').onclick = () => room.colour('bed'); $('rugs').onclick = () => room.colour('rug');
  const ear = $('sound'), showEar = () => { ear.classList.toggle('off', !snd.isOn()); ear.setAttribute('aria-label', snd.isOn() ? 'Sound is on' : 'Sound is off'); }; ear.onclick = () => { snd.toggle(); showEar(); }; showEar();
  /* ---- effects: every picture below is painted by Gemini (living/fx). Code only moves them. ---- */
  const ART = {}, img = n => new Promise(ok => livingPic('fx/' + n + '.webp', i => { ART[n] = i; ok(); }, ok));
  const parts = [], rnd = (a, b) => a + Math.random() * (b - a);
  function slide(x, y) { for (let i = 0; i < 9; i++) parts.push({ n: 'roofsnow', g: 3, f: i, x: x + rnd(-45, 45), y: y + rnd(-8, 8), vx: rnd(-22, 22), vy: rnd(-25, 10), l: rnd(1.1, 1.7), r: rnd(24, 46), a: rnd(0, 6), w: rnd(-1.2, 1.2) }); }
  function twinkle(i) { const w = WIN[i], x = (w[0] + w[2]) / 2, y = (w[1] + w[3]) / 2; for (let k = 0; k < 5; k++) parts.push({ n: 'glow', g: 2, f: 3, x: x + rnd(-34, 34), y: y + rnd(-38, 30), vx: 0, vy: -9, grav: 0, l: rnd(.6, 1.4), r: rnd(16, 34), a: 0, w: 0, add: 1 }); }
  function spr(n, f, g, x, y, w, h, al, add, rot) { // one painted cell, centred
    const i = ART[n]; if (!i || al <= .01) return; const gx = Array.isArray(g) ? g[0] : g, gy = Array.isArray(g) ? g[1] : g, cw = i.width / gx, ch = i.height / gy;
    fx.globalAlpha = Math.min(1, al) * dim; fx.globalCompositeOperation = add ? 'lighter' : 'source-over';
    if (rot) { fx.save(); fx.translate(x, y); fx.rotate(rot); x = y = 0; }
    fx.drawImage(i, (f % gx) * cw, Math.floor(f / gx) * ch, cw, ch, x - w / 2, y - h / 2, w, h); if (rot) fx.restore(); fx.globalCompositeOperation = 'source-over';
  }
  const at = (x, y, d) => toScr(x + lk[0] / cam.z * (d - .5) * W, y + lk[1] / cam.z * (d - .5) * H); // stays glued to the painting
  let shadowPic = null, ptr = [690, 500];
  const shadow = () => { if (!shadowPic && ART.glow) { const g = ART.glow, n = g.width / 2; shadowPic = document.createElement('canvas'); shadowPic.width = shadowPic.height = n; const c = shadowPic.getContext('2d'); c.drawImage(g, 0, 0, n, n, 0, 0, n, n); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1c0f08'; c.fillRect(0, 0, n, n); } return shadowPic; };
  let mePlain = null; const shop = LivingShop({ me: () => mePlain || room.pics.me, closet: () => closet.open(), prizes: () => prizes.open(), snd, fx, at, spr, parts, rnd, shadow, dim: () => dim, vw: () => vw, vh: () => vh, changed: () => ui() });
  const mode = () => over() ? 'over' : hw.mode() || (puzzle.on() ? 'puzzle' : tv.on() ? 'tv' : ''), hint = t => { const e = $('say'); e.textContent = t; e.classList.add('on'); clearTimeout(snd.say.t); snd.say.t = setTimeout(() => e.classList.remove('on'), 4200); }; // words without a voice: nothing speaks by itself in the museum
  let mReady = false; const mLoad = first => museum.load(first).then(() => { mReady = true; }); let mBase = null; livingPic('museum.webp', i => { mBase = i; });
  const museum = LivingMuseum({ snd, fx, at, spr, parts, rnd, shadow, signBox: [.5, .185, .8], dim: () => dim, vw: () => vw, vh: () => vh, base: () => mBase, sky: (...a) => sky(...a), night: () => 'It is a ' + weather() + ' night.', changed: () => ui(), home: () => Object.assign(goal, home('museum')), cam: (x, y, px, ox, oy) => { goal.z = Math.max(1.06, zFor(px)); goal.x = x / W - ox * span[0] / goal.z; goal.y = y / H - oy * span[1] / goal.z; keep(goal); } });
  /* close things: books, lanterns, clothes, prizes, games. One at a time in front of the painting (the first open one in this list). */
  let shut = 0, ovk = 0, dressT = 0, OV = []; const over = () => OV.find(o => o.on());
  const near2 = { snd, fx, at, spr, shadow, dim: () => ovk, look: () => look, vw: () => vw, vh: () => vh, me: () => room.pics.me, dressed: () => figure(), shelf: () => { [fish, river].forEach(o => o.on() && o.close()); }, changed: () => { if (!over()) { ovk = 0; dim = .3; } ui(); } };
  const book = LivingBook(near2), shelf = LivingShelf(near2), closet = LivingCloset(near2), prizes = LivingPrizes(near2), champs = LivingChamps(near2), fish = LivingGames.Fish(near2), river = LivingGames.River(near2), machine = LivingMachine(near2); OV = [book, machine, fish, river, closet, prizes, champs, shelf];
  const hall = LivingHall({ shadow, vw: () => vw, vh: () => vh, here: () => scene === 'games' && !busy && !over(), focus: x => { if (scene === 'games' && span[0] < .8) { goal.x = x / W; keep(goal); } }, changed: () => ui(),  pic: () => room.pics.me, snd, fx, at, spr, dim: () => dim, sky: (...a) => sky(...a), enter: i => enter(i), champs: () => champs.open(), book: b => book.open(b), shelf: s => shelf.open(s), machine: () => machine.open(), blocks: () => { snd.hush(); location.href = 'rug.html' + location.search + location.hash; }, cafe: () => { snd.hush(); location.href = 'toyk.html' + location.search + location.hash; }, game: (id, u) => id === 'fish' ? fish.open(u) : river.open(u) });
  const FK = 'mender_figure' + LivingThings.TAIL; // the little stand-up figure of me, in the same clothes as in the mirror
  async function figure() { const P = LivingPlatform; let a; try { a = await P.paint(); } catch (e) {} if (!a) return; a = P.trim(a); mePlain = a; const s = await LivingCraft.need('s_base'), k = 300 / a.height, w = Math.round(Math.max(a.width * k, 190)), c = document.createElement('canvas'); c.width = w; c.height = 330; const g = c.getContext('2d'); if (s) { const bw = 188; g.drawImage(s, (w - bw) / 2, 330 - bw * s.height / s.width, bw, bw * s.height / s.width); } g.drawImage(a, (w - a.width * k) / 2, 0, a.width * k, 300); room.setMe(c); try { if (LivingCloud.on) localStorage.removeItem(FK); else localStorage.setItem(FK, c.toDataURL('image/webp', .9)); } catch (e) {} } // a real child's face is never kept on the phone
  const oldFigure = () => new Promise(ok => { let u; try { u = localStorage.getItem(FK); } catch (e) {} if (!u) { ok(); return; } const i = new Image(); i.onload = () => { room.setMe(i); ok(); }; i.onerror = ok; i.src = u; });
  const tv = LivingTV({ snd, pics: () => ART, changed: () => ui(), watch: v => { room.setWatch(v); if (!v) { centre(); keep(goal); return; } const g = room.glass(), px = Math.min(vw * .94 / g.w, vh * (vw < vh ? .5 : .74) / g.h); goal.z = Math.max(1.06, zFor(px)); goal.x = g.x / W; goal.y = g.y / H - .035 * span[1] / goal.z; keep(goal); } });
  const puzzle = LivingPuzzle({ snd, pics: () => ART, changed: () => ui() });
  const pxu = () => vw / span[0] * cam.z / W, zFor = p => p * W * span[0] / vw, centre = () => Object.assign(goal, { x: span[0] < .8 ? .54 : .5, y: .5, z: 1.06 });
  const hw = LivingHomework({ snd, changed: () => ui(), inRoom: () => scene === 'room', wake: () => room.wake(),
    mode: m => { room.setDeco(null); room.setBuild(m === 'train'); if (m === 'book') { const b = room.find('book'); Object.assign(goal, { x: b[0] / W, y: (b[1] - 10) / H, z: 3 }); } else if (m === 'train') hwWagon(0); else if (m === 'sky') { const p = Math.min(vw * .94 / 300, vh * .7 / 300); goal.z = Math.max(1.06, zFor(p)); goal.x = 899 / W; goal.y = 301 / H + .12 * span[1] / goal.z; } else centre(); keep(goal); ui(); },
    wagon: i => hwWagon(i), wagonAt: i => { const b = room.board(i); return at(...b); },
    go: () => { const w = hw.train().words.slice(); lastW = w; room.drive(w); centre(); },
    fridge: () => { room.pinUp(); Object.assign(goal, { x: 342 / W, y: 430 / H, z: 1.9 }); keep(goal); },
    reward: () => { flash = 1; centre(); ui(); const c = $('coins').getBoundingClientRect(); for (let i = 0; i < 10; i++) { const m = new Image(); m.src = 'room/coin.webp'; m.className = 'fly'; m.style.left = vw / 2 - 28 + 'px'; m.style.top = vh * .55 + 'px'; document.body.appendChild(m); setTimeout(() => { m.style.transform = `translate(${c.left - vw / 2 + 30}px,${c.top - vh * .55}px) scale(.6)`; m.style.opacity = .2; }, 40 + i * 90); setTimeout(() => m.remove(), 1100 + i * 90); } setTimeout(() => { flash = 0; ui(); }, 5200); },
    light: () => { full = mineLv(); lampGoal = full; lit[MINE] = [.35, .5, .75, 1][hw.part()]; snd.play('note', .5, 1.25); },
    show: async () => { await leave(); await wait(500); street.pass(lastW || ['We', 'make', 'a', 'new', 'plan.']); setTimeout(() => snd.say(hw.T.look), 1500); const z = Math.max(1.06, Math.min(3, zFor(vw * .8 / 250))), id = setInterval(() => { const x = street.railX(); if (scene !== 'street' || busy || !x) { clearInterval(id); if (scene === 'street' && !busy) { goal.z = 1.06; keep(goal); } return; } goal.z = z; goal.x = x / W; goal.y = 600 / H - .08 * span[1] / z; keep(goal); }, 60); } });
  let lastW = null; lit[MINE] = [.35, .5, .75, 1][hw.part()]; glow[MINE] = lit[MINE];
  function hwWagon(i) { const p = Math.max(Math.min(vw * .8 / 300, vh * .24 / 34), 2.5); goal.z = zFor(p); const all = p * 300 < vw * .95, b = room.board(i); goal.x = (all ? 862 : b[0] + 20) / W; goal.y = (b[1] + 8) / H - (vw < vh ? .06 : vh < 480 ? .15 : .23) * span[1] / goal.z; keep(goal); }
  const room = LivingRoom({ meTap: () => { dressT = 1; ui(); clearTimeout(figure.t); figure.t = setTimeout(() => { dressT = 0; ui(); }, 9000); }, books: () => hall.my(), tv: () => tv.play(), tvNew: () => tv.isNew(), tvPic: (t, dt) => tv.paint(t, dt), puzzle: () => puzzle.open(), homework: () => hw.part(), idea: () => hw.idea().idea ? hw.idea() : null, train: () => hw.train(), book: () => hw.open(), magic: () => hw.magic(), art: ART, changed: () => ui(), focus: x => { if (span[0] < .8) { goal.x = x / W; keep(goal); } }, snd, hint, fx, at, spr, parts, rnd, shadow, dim: () => dim, pointer: () => ptr, lamp: () => { lampGoal = lampGoal ? 0 : full; }, lampOn: () => lampGoal, voice: (v => t => v.has(t))(new Set(LivingMate.lines())), weather: () => weather() === 'snowy' ? 'It is snowing!' : 'It is a ' + weather() + ' night.', did: () => { const S = LivingThings.me(); S.said = (S.said || 0) + 1; } });
  const talk = LivingTalk({ snd, room, hint, focus: x => { if (span[0] < .8) { goal.x = x / W; keep(goal); } }, changed: () => ui() });
  const LAMPS = [[153,470,70,.8],[299,482,44,.5],[169,441,34,.33],[196,447,34,.33],[222,450,34,.33],[250,447,34,.33],[277,441,34,.33],[304,432,34,.33],[1146,424,36,.33],[1178,431,36,.33],[1210,435,36,.33],[1243,435,36,.33],[1277,431,36,.33],[1310,424,36,.33],[1260,480,46,.5]];
  const birds = [{ x: 657, y: 601, d: .74, t: 9 }, { x: 541, y: 597, d: .74, t: 14 }].map(b => ({ ...b, away: 0 }));
  const SIGNS = [[405, 450, 73, 30], [584, 472, 115, 40], [766, 446, 92, 33], [893, 444, 105, 35], [764, 519, 104, 72], [177, 479, 84, 26, .33]]; // x y w h of the bulbs
  const street = LivingStreet({ open2, hint: t => hint(t), visit, hold, go: i => enter(i), fx, at, spr, ART, parts, rnd, snd, glow, shadow, LAMPS, DOOR, slide, dim: () => dim, vw: () => vw, vh: () => vh, allLit: () => lit.every(v => v === 1), pics: () => room.pics, waiting: () => hw.part() < 3, shopReady: () => hw.part() >= 3 && shop.canBuy(), museumNew: () => !!(window.MuseumKids && MuseumKids.hasNew()), open: async () => { await enter(MINE); if (scene === 'room') hw.open(); }, fly: () => birds.forEach(b => { if (!b.away) b.away = .001; }) });
  function tap(sx, sy) {
    if (busy || mode() || performance.now() < held) return; const [x, y] = toPic(sx, sy);
    if (scene === 'room') { room.tap(x, y); return; } if (scene === 'shop') { shop.tap(x, y); return; } if (scene === 'museum') { museum.tap(x, y); return; } if (HALLS[scene]) { hall.tap(scene, x, y); return; }
    { const s = [[402, 449, 482, 484, 'shop'], [764, 445, 860, 484, 'games'], [890, 443, 1001, 484, 'museum']].find(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]); if (s) { if (s[4] === 'games') street.place(x, y); else enter(s[4]); return; } } // the bright signs come before the windows above them
    const pad = Math.max(6, 28 / (vw / span[0] * cam.z / W)); if (street.tap(x, y, pad, sx, sy)) return; let best = -1, bd = 1e9;
    WIN.forEach((w, i) => { if (x > w[0] - pad && x < w[2] + pad && y > w[1] - pad && y < w[3] + pad) { const d = Math.hypot(x - (w[0] + w[2]) / 2, y - (w[1] + w[3]) / 2); if (d < bd) { bd = d; best = i; } } });
    if (best >= 0) { if (lit[best] || best === MINE) enter(best); else { lit[best] = 1; twinkle(best); snd.play('note', .5, 1 + (best % 5) * .125); if (lit.every(v => v === 1)) street.morning(); } return; }
    const bird = birds.find(b => !b.away && Math.hypot(x - b.x, y - b.y + 10) < 26 + pad); if (bird) { bird.away = .001; snd.play('flutter', .6); return; }
    if (x > 550 && x < 730 && y > 50 && y < 175) { star = { p: 0 }; snd.play('note', .5, 2); snd.say('Look! A star!'); return; }
    if (x > 845 && x < 915 && y > 60 && y < 165) { puff = 1.6; snd.play('flutter', .4, .6); snd.say('It is warm inside.'); return; }
    if (x > 335 && x < 520 && y > 436 && y < 612) { enter('shop'); return; }
    if (x > 884 && x < 1006 && y > 434 && y < 628) { enter('museum'); return; }
    if (street.place(x, y)) return;
    if (x > 320 && x < 990 && y > 125 && y < 380) { slide(x, y); snd.play('flump', .7); }
  }

  addEventListener('pointerdown', e => { if (!e.target.closest('button,#puz')) { const O = over(); if (O) { down = { over: O }; O.down(e.clientX, e.clientY, e.pointerType === 'touch'); return; } down = { x: e.clientX, y: e.clientY, gx: goal.x, m: 0 }; ptr = toPic(e.clientX, e.clientY); if (!busy && scene === 'room' && !mode()) down.hand = room.down(ptr[0], ptr[1]); } });
  addEventListener('pointermove', e => { if (vw && vh) ptr = toPic(e.clientX, e.clientY);
    if (e.pointerType === 'mouse' || down) { lookGoal[0] = (e.clientX / vw - .5) * .042; lookGoal[1] = (e.clientY / vh - .5) * .02; }
    if (down && down.over) { if (down.over.move) down.over.move(e.clientX, e.clientY, e.pointerType === 'touch'); return; }
    if (down && down.hand) { room.move(ptr[0], ptr[1]); if (room.busyHand()) { if (e.clientX < 44) goal.x -= .012; else if (e.clientX > vw - 44) goal.x += .012; keep(goal); } return; }
    if (down && !busy) { const dx = e.clientX - down.x; down.m = Math.max(down.m, Math.hypot(dx, e.clientY - down.y)); if (down.m > 8 && !mode() && !(scene === 'museum' && museum.state().foc >= 0)) { goal.x = down.gx - dx / vw * span[0] / goal.z; keep(goal); } }
  });
  addEventListener('pointercancel', () => { if (down && down.hand) room.up(-999, -999); down = null; });
  addEventListener('pointerup', e => { if (down && down.over) { const O = down.over; down = null; if (O.on() && over() === O) O.up(e.clientX, e.clientY, e.pointerType === 'touch'); return; } if (down && down.hand) { const q = toPic(e.clientX, e.clientY); room.up(q[0], q[1]); } else if (down && down.m <= 8) tap(e.clientX, e.clientY); down = null; });

  const flakes = Array.from({ length: 110 }, (_, i) => { const d = .15 + Math.random() ** 2.2; return { x: Math.random(), y: Math.random(), d, s: Math.random() * 6, f: d > .92 ? 14 + i % 2 : [0, 6, 2, 7, 10, 8, 4, 11, 9, 5][i % 10] }; });
  const dust = Array.from({ length: 14 }, () => ({ x: rnd(480, 880), y: rnd(190, 480), s: Math.random() * 6, r: rnd(3, 8) }));
  let pane = { s: LivingThings.me().sky || 'snowy', was: '', k: 1 };
  const weather = () => LivingThings.me().sky || 'snowy';
  function sky(t, dt, x, y, w, h, z, k) { // the weather my magic window chose: here, and over the whole street
    const S = weather(), out = k === 1, n = out ? 1 : .45, F = flakes, fall = (f, v) => (f.y = (f.y + dt * v) % 1.1);
    if (S === 'rainy') { F.slice(0, 170 * n).forEach((f, i) => { const u = fall(f, .75 + f.d * .5); for (let m = 0; m < 2; m++) { const g = m ? 1 - f.d : f.d, U = (u + m * .47) % 1.1, q = (16 + g * 24) * z * (out ? 1.3 : .8); spr('rain', (i + m) % 4, [4, 1], x + ((f.x + m * .37 - U * .06 + 1) % 1) * w, y + (U - .05) * h, q * .35, q * 1.6, .3 + g * .5, 1, .1); } }); if (!out) spr('drops', 0, 1, x + w / 2, y + h / 2, w, h, .5, 1); }
    else if (S === 'windy') { F.slice(0, 46 * n).forEach((f, i) => { f.x = (f.x + dt * (.1 + f.d * .16)) % 1.1; const q = (13 + f.d * 17) * z; spr('leaves', i % 6, [6, 1], x + (f.x - .05) * w, y + ((f.y + Math.sin(t * 1.4 + f.s) * .06 + 1) % 1) * h, q, q, .95, 0, f.s + t * (1.2 + f.d * 2)); }); F.slice(60, 60 + 40 * n).forEach(f => { f.x = (f.x + dt * .34) % 1.1; const q = 7 * z; spr('snow', f.f, 4, x + (f.x - .05) * w, y + ((f.y + f.x * .12) % 1) * h, q, q, .6); }); }
    else if (S === 'foggy') { for (let i = 0; i < 7; i++) { const u = (t * .018 * (1 + i % 3 * .4) + i / 7) % 1.4 - .2; spr('mist', 0, 1, x + u * w, y + (.16 + i % 4 * .24) * h, w * 1.15, h * .62, .75 * Math.min(1, Math.sin((u + .2) / 1.4 * Math.PI) * 2)); } }
    else if (S === 'starry') F.slice(0, 60 * n).forEach((f, i) => { const q = (9 + f.d * 22) * z; spr('glow', 3, 2, x + f.x * w, y + ((f.s / 6 + f.d * .07) % 1) * h * (out ? .3 : .55), q, q, .45 + .5 * Math.sin(t * 1.6 + f.s * 3), 1); });
    else F.slice(0, 40).forEach(f => { f.y = (f.y + dt * .06 * (f.d + .4)) % 1.05; const q = (5 + f.d * 8) * z; spr('snow', f.f, 4, x + ((f.x + Math.sin(t * .6 + f.s) * .03 + 1) % 1) * w, y + f.y * h, q, q, .6, 0, f.s + t * .2); });
  }
  function waiting(O, t) { const s = LivingCraft.I['hw/star']; if (!s || O.state().ready !== false) return; const q = Math.min(vw, vh) * .11; for (let i = 0; i < 3; i++) { const u = Math.max(0, Math.sin(t * 3.4 - i * .7)); fx.globalAlpha = .55 + .45 * u; fx.drawImage(s, vw / 2 + (i - 1) * q * 1.25 - q / 2, vh * .5 - q / 2 - u * q * .3, q, q); } } // three stars hop while the pictures come
  function drawFx(t, dt) {
    const c = fx, z = vw / span[0] * cam.z / W; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, vw, vh); const O = over(); if (O) { ovk = Math.min(1, ovk + dt * 4.5); if (ovk >= 1) { c.globalAlpha = 1; O.draw(t, dt); waiting(O, t); c.globalAlpha = 1; return; } }
    if (scene === 'room') {
      const a = at(768, 168, .25), b = at(1031, 430, .25), w = b[0] - a[0], h = b[1] - a[1], r = w / 2;
      c.save(); c.beginPath(); c.moveTo(a[0], b[1]); c.lineTo(a[0], a[1] + r); c.arc(a[0] + r, a[1] + r, r, Math.PI, 0); c.lineTo(b[0], b[1]); c.closePath(); c.clip();
      { const S = weather(), p = at(750, 150, .25), q = at(1050, 450, .25); if (S !== pane.s) { pane = { s: S, was: pane.s, k: 0 }; } pane.k = Math.min(1, pane.k + dt * 1.6); for (const [n, k] of [[pane.was, pane.k < 1 ? 1 : 0], [S, pane.k]]) { const i = ART['n_' + n]; if (i && k) { c.globalAlpha = k * dim; c.drawImage(i, p[0], p[1], q[0] - p[0], q[1] - p[1]); } } c.globalAlpha = 1; }
      sky(t, dt, a[0], a[1], w, h, z, .5);
      if (/snowy|starry/.test(weather())) spr('frost', 0, 1, a[0] + w / 2, a[1] + h / 2, w * 1.02, h * 1.02, .45, 1); c.restore();
      room.draw(t, dt, z, lamp);
      dust.forEach(p => { const q = at(p.x + Math.sin(t * .22 + p.s) * 26, p.y + Math.cos(t * .17 + p.s * 2) * 20, .7); spr('glow', 2, 2, q[0], q[1], p.r * 2 * z, p.r * 2 * z, lamp * (.2 + .16 * Math.sin(t * .8 + p.s)), 1); });
    } else if (scene === 'shop') {
      const a = at(118, 172, .4), b = at(220, 512, .4); c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip(); flakes.slice(0, 22).forEach(f => { f.y = (f.y + dt * .06 * (f.d + .4)) % 1.05; const q = (4 + f.d * 7) * z; spr('snow', f.f, 4, a[0] + f.x * (b[0] - a[0]), a[1] + f.y * (b[1] - a[1]), q, q, .5, 0, f.s + t * .2); }); c.restore(); shop.draw(t, dt, z);
    } else if (scene === 'museum') { museum.draw(t, dt, z);
    } else if (HALLS[scene]) { hall.draw(scene, t, dt, z);
    } else {
      for (let i = 0; i < 5; i++) { const v = (t * .075 + i / 5) % 1, p = at(884 + v * 60 + Math.sin(v * 5 + i) * 5, 84 - v * 88, .5), q = (34 + v * 66) * z * (1 + .5 * Math.min(1, puff)); spr('smoke', Math.min(15, Math.floor(v * 15)), 4, p[0], p[1], q, q, Math.min(1, v * 8) * .75); }
      puff = Math.max(0, puff - dt);
      for (let i = 0; i < 3; i++) { const p = at(680 + ((t * 9 + i * 420) % 1260) - 260, 700 + i * 9, .86); spr('mist', 0, 1, p[0], p[1], 620 * z, 120 * z, .42 * Math.min(1, Math.sin(((t * 9 + i * 420) % 1260) / 1260 * Math.PI) * 2)); }
      LAMPS.forEach((p, i) => { const q = at(p[0], p[1], p[3]); spr('glow', 0, 2, q[0], q[1], p[2] * 2.3 * z, p[2] * 2.3 * z, .34 + .07 * Math.sin(t * 1.7 + i * 1.9), 1); });
      WIN.forEach((w, i) => { const q = at((w[0] + w[2]) / 2, (w[1] + w[3]) / 2, .5), h = (w[3] - w[1]) * 3.6 * z; spr('glow', 0, 2, q[0], q[1], h, h, glow[i] * (.2 + .03 * Math.sin(t * 1.9 + i * 2.1)) / Math.max(1, cam.z * .8), 1); });
      { const w = WIN[MINE], m = room.pics.me; if (m) { const p = at((w[0] + w[2]) / 2 - 9, w[3] - 3, .5), h = 31 * z; fx.globalAlpha = dim * .85; if (glow[MINE] < .99) fx.drawImage(room.night.me || m, p[0] - h * m.width / m.height / 2, p[1] - h, h * m.width / m.height, h); fx.globalAlpha = dim * glow[MINE]; fx.drawImage(m, p[0] - h * m.width / m.height / 2, p[1] - h, h * m.width / m.height, h); if (room.starOn()) { const s = room.pics.star, q = at((w[0] + w[2]) / 2 + 13, w[3] - 3, .5); fx.drawImage(s, q[0] - 10 * z, q[1] - 24 * z, 20 * z, 24 * z); spr('glow', 0, 2, q[0], q[1] - 14 * z, 110 * z, 110 * z, .7, 1); } } } // me on my windowsill
      SIGNS.forEach((g, k) => { if ((k === 4 || k === 2) && !open2('games') || k === 5 && !open2('home')) return; for (let i = 0; i < 6; i++) { const v = (t * .06 + i / 6) % 1 * 2 * (g[2] + g[3]), [x, y] = v < g[2] ? [g[0] + v, g[1]] : v < g[2] + g[3] ? [g[0] + g[2], g[1] + v - g[2]] : v < 2 * g[2] + g[3] ? [g[0] + 2 * g[2] + g[3] - v, g[1] + g[3]] : [g[0], g[1] + 2 * (g[2] + g[3]) - v]; const q = at(x, y, g[4] || .56); spr('glow', 0, 2, q[0], q[1], 30 * z, 30 * z, .55 + .2 * Math.sin(t * 2 + i + k), 1); } });
      street.back(t, dt, z);
      birds.forEach((b, i) => { const bi = ART.birds; if (!bi) return; b.t -= dt; if (b.t < 0 && !b.away) b.away = .001; let x = b.x, y = b.y, f = Math.sin(t * .9 + i * 2) > .55 ? 1 : 0; if (b.away) { b.away += dt; const v = b.away; if (v > 9) { b.away = 0; b.t = rnd(12, 26); } const k = v < 3.2 ? v : v > 6.2 ? Math.max(0, 9 - v) : 9; x += k * 150; y -= k * 95 + Math.sin(k * 3) * 12; if (v > .05 && k > .02) f = 2 + Math.floor(t * 9) % 2; if (k === 9) return; } const h = 34 * z, p = at(x, y, b.d); spr('birds', f, [4, 1], p[0], p[1] - h * .42, h * bi.width / 4 / bi.height, h, 1); });
      street.front(t, dt, z);
      if (weather() === 'snowy') flakes.forEach((f, i) => { f.y = (f.y + dt * .05 * (f.d + .3)) % 1.08; const k = Math.min(vw, vh * 1.4) / 900, q = (6 + f.d * 21) * k, x = ((f.x + Math.sin(t * .5 + f.s) * .016 - look[0] * f.d * 3 - cam.x * f.d * .5 + 3) % 1) * (vw + 40) - 20; spr(i % 5 < 2 ? 'snow2' : 'snow', i % 5 < 2 ? (i % 5 ? 4 + i % 4 : i % 4) : f.f, i % 5 < 2 ? [4, 2] : 4, x, (f.y - .04) * vh, q, q, f.d > .92 ? .38 : .55 + f.d * .35, 0, f.s + t * .25 * (f.s > 3 ? 1 : -1)); }); else sky(t, dt, 0, 0, vw, vh, Math.min(vw, vh * 1.4) / 900 * 1.6, 1);
    }
    for (let i = parts.length; i--;) { const p = parts[i]; p.l -= dt; p.vy += (p.grav ?? 120) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.l <= 0) { parts.splice(i, 1); continue; } const q = at(p.x, p.y, .5); spr(p.n, p.f, p.g, q[0], q[1], p.r * z, p.r * z, Math.min(1, p.l * 1.6) * (scene === 'room' && p.n === 'smoke' ? .3 + .6 * lamp : 1), p.add, p.a); }
    if (star && scene === 'street') { star.p += dt * .6; const q = star.p; if (q > 1) star = null; else { const p = at(1080 - q * 760, 20 + q * 130, .1); spr('star', 0, 1, p[0], p[1], 360 * z, 202 * z, Math.sin(q * Math.PI) * 1.2, 1, -.02); } }
    if (scene === 'street') street.letter(t, z); if (fly && scene === fly.from) drawFly(z);
    c.globalAlpha = 1; if (O) { c.globalCompositeOperation = 'source-over'; O.draw(t, dt); waiting(O, t); c.globalAlpha = 1; }
  }
  async function stroll() { // a phone shows only a part of the street: walk once to the shop, once to the museum, then come back
    if (span[0] >= .8) return; const from = goal.x; await wait(1400); for (let k = 0; k <= 90; k++) { if (touchedAt > 0 || down || busy || scene !== 'street' || over()) return; goal.x = from - Math.sin(k / 90 * Math.PI * 2) * (k < 45 ? .36 : .22); keep(goal); await wait(70); }
  }
  const KEEP = []; let last = 0;
  function frame(ms, still) {
    if (still !== true && !document.hidden) { const g = ms - slow.t; slow.t = ms; if (g < 250) { slow.n += g > 40 ? 1 : -1; slow.n = Math.max(0, slow.n); if (slow.n > 70 && slow.cap > .8) { slow.cap = Math.min(slow.cap, dpr) * .8; slow.n = 0; size(); } } }
    const t = ms / 1000, dt = Math.max(0, Math.min(.05, t - last)); last = t; const e = r => 1 - Math.exp(-dt * r);
    if (!busy) keep(goal); for (const k of ['x', 'y']) cam[k] += (goal[k] - cam[k]) * e(scene === 'shop' && !down ? 1.8 : 4.2); cam.z *= Math.pow(goal.z / cam.z, e(fly ? 2 : 2.6)); keep(cam);
    for (const i of [0, 1]) look[i] += (lookGoal[i] * (inn() ? .55 : 1) + [Math.sin(t * .35) * .005, Math.cos(t * .27) * .002][i] - look[i]) * e(3.5);
    const calm = Math.min(1, Math.pow(3 / cam.z, 2)); lk[0] = look[0] * calm; lk[1] = look[1] * calm;
    dim += (dimGoal - dim) * e(7); lamp += (lampGoal - lamp) * e(5); glow.forEach((g, i) => glow[i] += (lit[i] - g) * e(4));
    const R = inn(), X = scene === 'shop' ? [T.shop || T.room0, T.room0, T.shopMap || T.roomMap] : scene === 'museum' ? [T.museum || T.room0, T.museum || T.room0, T.museumMap || T.roomMap] : HALLS[scene] ? [T[scene] || T.room0, T[scene] || T.room0, T[scene + 'Map'] || T.roomMap] : R ? [T[room.wall()] || T.room0, T.room0, T.roomMap] : [T.sleep, T.lit, T.map];
    X.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.M, 2);
    gl.uniform2f(U.cam, cam.x, cam.y); gl.uniform2f(U.look, lk[0], lk[1]); gl.uniform1f(U.zoom, cam.z); gl.uniform1f(U.t, t); gl.uniform1f(U.room, R ? 1 : 0); gl.uniform1f(U.dim, dim); gl.uniform1f(U.lamp, lamp); gl.uniform2f(U.span, span[0], span[1]);
    gl.uniform4fv(U.win, WIN.flat()); gl.uniform1fv(U.g, glow); shut = hw.mode() === 'book' && $('hw').classList.contains('on') || puzzle.on() ? shut + dt : 0; if (!(over() && ovk >= 1) && shut < .7) gl.drawArrays(gl.TRIANGLES, 0, 3); drawFx(t, dt); if (still !== true) requestAnimationFrame(frame);
  }
  // the street first; the sharp street and the rooms come after it
  const swap = (k, u, first) => tex(u, first).then(x => { if (T[k]) gl.deleteTexture(T[k]); T[k] = x; }).catch(() => {});
  Promise.all(['../art/exterior_sleep.webp', '../art/exterior_all20.webp', 'street_map.webp', 'room/room_empty.webp', 'room_map.webp'].map(tex)).then(async a => {
    [T.sleep, T.lit, T.map, T.room0, T.roomMap] = a; try { sessionStorage.removeItem('mender_again'); } catch (e) {} requestAnimationFrame(frame); const wantBook = !LivingCloud.on && /[?&]book\b/.test(location.search); let home2 = false; try { home2 = sessionStorage.getItem('mender_go') === 'home'; } catch (e) {} if (home2) { sessionStorage.removeItem('mender_go'); const o = { x: (YARD[0] + YARD[2]) / 2 / W, y: (YARD[1] + YARD[3]) / 2 / H, z: 6 }; Object.assign(cam, o); if (span[0] < .8) goal.x = .2; } else if (!wantBook) stroll(); try { if (sessionStorage.getItem('mender_go') === 'games') { sessionStorage.removeItem('mender_go'); if (open2('games')) enter('games'); } } catch (e) {}
    await Promise.all(['snow', 'smoke', 'glow', 'mist', 'cat', 'birds', 'roofsnow', 'star', 'frost', 'snow2', 'snowman', 'postbox', 'letter', 'bell', 'bell_tower', 'cat_run', 'icicles', 'window_close', 'door_shut', 'door_open', 'rain', 'drops', 'leaves', 'sheet', 'magnet', 'n_rainy', 'n_windy', 'n_foggy', 'n_starry', 'frost_pane', open2('home') ? 'home_sign' : 'home_sign_off'].map(img)); room.load().then(async () => { await oldFigure(); if (wantBook && scene === 'street' && !busy) { await enter(MINE); if (scene === 'room') hw.open(); } }); room.loadMate(); room.setMade();
    await Promise.all([swap('shop', 'shop.webp'), swap('shopMap', 'shop_map.webp'), swap('museum', 'museum.webp'), swap('museumMap', 'museum_map.webp'), ...['hall', 'library', 'games'].flatMap(n => [swap(n, n + '.webp'), swap(n + 'Map', n + '_map.webp')]), hall.load(), LivingCraft.all(['s_mirror', 's_ticket', 'hw/gift']), shop.load(), mLoad(), tv.load(), ...['blue', 'green', 'coral', 'night'].map(n => swap(n, 'room/room_' + n + '.webp'))]); figure(); if (gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 && (navigator.deviceMemory || 8) >= 4) await Promise.all([swap('sleep', 'street_sleep.webp'), swap('lit', 'street_lit.webp')]); T.all = 1; ['mic', 'ear', 'camera', 'clap', 'next', 'prev', 'crayon', 'sheet', 'desk_top', 'page_wide', 'page_tall'].forEach(n => livingPic('hw/' + n + '.webp', i => { KEEP.push(i); })); // the homework book opens at once, also when the internet is weak
  }).catch(livingStop);
  if (LivingCloud.on) { LivingCloud.changed = () => ui(); LivingCloud.fresh = () => { ui(); figure(); }; }
  window.__living = { talk, hall, book, shelf, closet, prizes, champs, machine, fish, river, over: () => { const O = over(); return O ? O.state() : null; }, museum, tv, puzzle, hw, goal: () => goal, shop, enter, leave, buy, toPic, room, street, snd, art: () => ({ missing: ['snowman', 'postbox', 'letter', 'bell', 'bell_tower', 'cat_run', 'icicles', 'window_close', 'door_shut', 'door_open'].filter(n => !ART[n]), sharp: !!T.all }), step: s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) frame(last * 1000 + 33.3, true); gl.finish(); return last; }, look: (x, y) => { lookGoal[0] = x; lookGoal[1] = y; }, tap, toScr, state: () => ({ scene, busy, zoom: cam.z, lit: lit.reduce((a, b) => a + b, 0), cap: slow.cap }) };
})();
