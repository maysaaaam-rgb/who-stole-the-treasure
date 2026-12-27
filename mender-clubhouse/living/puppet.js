/* A painted character with a real moving body. The pictures are Gemini's; this file only bends them:
   depth in the head and belly (so it turns), eyelids, pupils, jaw, ears, hands and tail on springs, and feelings that melt into each other. */
window.Puppet = (() => {
  const N = 14, H = 640; // where things are in each picture (measured): eyes, mouth, hands, ears, tail tip and root, knot, feet, top of the head, belly
  const [EL, ER, MO, HL, HR, AL, AR, TT, TB, KN, FL, FR, HD, BE] = [...Array(N).keys()];
  const vs = `precision highp float;attribute vec2 a;uniform vec2 sz,cam,S[${N}],C[${N}],A[${N}],head,hoff;uniform float R[${N}],sq,lean,anchor,roll;uniform vec4 W[6];uniform vec3 turn;varying vec2 q;varying vec3 nn;
  float prof(vec2 d){float r=clamp(1.-dot(d,d),0.,1.);return r*r;}
  void main(){vec2 p=a*sz;q=p;vec2 m=vec2(0.);float ws=0.;for(int i=0;i<${N};i++){vec2 d=p-S[i];float w=1./pow(dot(d,d)+500.,1.7);m+=(C[i]-S[i])*w;ws+=w;}p+=m/ws;vec2 o=p;
  for(int i=0;i<6;i++){vec2 d=p-W[i].xy;p+=d*W[i].w*exp(-dot(d,d)/(W[i].z*W[i].z));}
  for(int i=0;i<${N};i++){vec2 d=o-C[i];p+=A[i]*exp(-dot(d,d)/(R[i]*R[i]));}
  float ny=C[${KN}].y-22.,k=1.-smoothstep(ny-8.,ny+50.,o.y);vec2 h1=o-C[${HL}],h2=o-C[${HR}];k*=1.-.85*exp(-dot(h1,h1)/3000.);k*=1.-.85*exp(-dot(h2,h2)/3000.);
  vec2 r=p-head;float z=prof(r/vec2(205.,190.))*122.+prof((o-C[${MO}])/vec2(90.,70.))*24.;vec2 t=vec2(r.x*cos(turn.x)+z*sin(turn.x),r.y*cos(turn.y)+z*sin(turn.y))+head;
  vec2 nk=vec2(C[${KN}].x+35.,ny+5.),u=t-nk;t=nk+vec2(u.x*cos(roll)-u.y*sin(roll),u.x*sin(roll)+u.y*cos(roll))+hoff;p=mix(p,t,k);
  vec2 b=(o-C[${BE}])/vec2(215.,190.);float zb=prof(b);p.x+=zb*70.*sin(turn.z)*(1.-k);
  vec2 g=mix(b,r/vec2(205.,190.),k);nn=vec3(g+vec2(sin(k>.5?turn.x:turn.z),0.),k);
  float y=640.-p.y;p.x=anchor+(p.x-anchor)*(1.-sq*.75)+lean*y;y*=1.+sq;gl_Position=vec4((p.x-anchor)/cam.x,(y+30.)/cam.y*2.-1.,0.,1.);}`;
  const fs = `precision highp float;varying vec2 q;varying vec3 nn;uniform sampler2D T;uniform vec2 sz,gaze,lid;uniform vec4 E[2],M;uniform float al,jaw,fire,blueK;
  void main(){vec2 p=q;float lash=0.;for(int i=0;i<2;i++){vec4 e=E[i];if(e.w<1.)continue;vec2 d=(p-e.xy)/e.zw;float f=1.-smoothstep(.45,1.12,length(d));p-=gaze*f;float s=i==0?lid.x:lid.y;
   float kx=1.-smoothstep(1.12,1.6,abs(d.x)),c=s*kx,line=e.y+e.w*.3*s-4.*s*(1.-d.x*d.x)*kx,h=e.w*(1.-c)+.5*c,H=e.w*1.36,dy=q.y-line;if(c>.01){float ad=abs(dy);float t=ad<h?ad/h*e.w:ad<H?e.w+(ad-h)/(H-h)*(H-e.w):ad;if(ad<H)p.y=mix(e.y,line,smoothstep(e.w,H,t))+sign(dy)*t;lash=max(lash,smoothstep(.55,.95,s)*(1.-smoothstep(.9,1.08,abs(d.x)))*(1.-smoothstep(1.2,2.6,ad-1.6*(1.-d.x*d.x))));}}
   if(M.z>1.){vec2 d=(q-M.xy)/(M.zw*vec2(1.9,2.4));float f=1.-smoothstep(.35,1.,length(d));float k=1.+jaw*f;p.y=mix(p.y,M.y-M.w*.7+(p.y-M.y+M.w*.7)/k,f);p.x=mix(p.x,M.x+(p.x-M.x)*(1.+jaw*.12*f),f);}
   if(p.x<0.||p.y<0.||p.x>sz.x||p.y>sz.y)discard;vec4 t=texture2D(T,p/sz);
   float l=1.-.13*nn.x*0.-.1*max(nn.y,0.)+.05*max(-nn.y,0.);vec3 w=vec3(1.02,.975,.905)*l;w+=vec3(.2,.07,-.05)*fire*smoothstep(-.3,1.,nn.x);w*=mix(vec3(1.),vec3(.8,.93,1.1),blueK);w*=1.-.16*smoothstep(430.,640.,q.y);
   gl_FragColor=vec4(mix(t.rgb,vec3(.09,.15,.32),lash*.92)*w,t.a)*al;}`;
  class Spring { constructor(k, d, x = 0) { this.k = k; this.d = d; this.x = x; this.v = 0; this.to = x; } step(dt) { const n = Math.ceil(dt / .008); for (let i = 0, h = dt / n; i < n; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; } }
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  return function (LAND, first) {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    let P, U, count, tex; const pics = {};
    function setup() {
      P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(P); gl.useProgram(P); U = new Proxy({}, { get: (o, n) => o[n] = n in o ? o[n] : gl.getUniformLocation(P, n) });
      const X = 72, Y = 90, v = [], ix = []; for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) v.push(x / X, y / Y); for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const i = y * (X + 1) + x; ix.push(i, i + 1, i + X + 1, i + 1, i + X + 2, i + X + 1); } count = ix.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); tex = {}; Object.entries(pics).forEach(([n, i]) => upload(n, i));
    }
    function upload(n, im) { const t = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    setup(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); tex = null; }); cv.addEventListener('webglcontextrestored', setup);
    let from = first, to = first, mt = 1, t = 0, blink = 0, nextBlink = 1.5, sig = '', cur = LAND[first].p.map(p => [...p]), start = cur;
    const s = { yaw: new Spring(70, 11), pitch: new Spring(80, 11), roll: new Spring(60, 9), by: new Spring(26, 7), gx: new Spring(420, 34), gy: new Spring(420, 34), sq: new Spring(320, 15), hx: new Spring(140, 14), hy: new Spring(140, 14), lean: new Spring(50, 9), lid: new Spring(900, 55), jaw: new Spring(900, 48), eax: new Spring(110, 7), eay: new Spring(130, 7), tail: new Spring(70, 5), kn: new Spring(90, 6), hlx: new Spring(80, 11), hly: new Spring(80, 11), hrx: new Spring(80, 11), hry: new Spring(80, 11), fire: new Spring(60, 14), blue: new Spring(14, 7), fat: new Spring(60, 8) };
    let gulp = -1, ear = 0, look = [0, 0], idle = [0, 0], nextIdle = 1;
    return { cv, s, spring: s, ready: n => !!(tex && tex[n]),
      add(n, im) { if (!LAND[n]) return; pics[n] = im; if (tex) upload(n, im); },
      kick(v) { s.sq.v += v; }, swallow() { gulp = 0; }, twitch() { ear = 1; }, blinkNow() { blink = .16; },
      mouth: () => [cur[MO][0] - mix(LAND[from].mid, LAND[to].mid, mt) + s.hx.x + Math.sin(s.yaw.x) * 122, H - cur[MO][1] - s.hy.x - Math.sin(s.pitch.x) * 80],
      headAt: () => [s.hx.x + Math.sin(s.yaw.x) * 118, s.hy.x + Math.sin(s.pitch.x) * 118], morph: () => mt,
      /* o: pose, look [x,y] in -1..1 or null (then it looks around), reach [x,y] or null, talk 0..1, chew, asleep, away (turns from something), cold, fire, fat, vx, vy */
      step(dt, o) {
        t += dt; if (o.pose !== to && tex && tex[o.pose]) { start = cur.map(p => [...p]); from = to; to = o.pose; mt = 0; s.sq.v -= 1.5; s.hy.v += 60; if (LAND[to].shut !== LAND[from].shut) blink = Math.max(blink, .12); }
        mt = Math.min(1, mt + dt / .24); const e = mt * mt * (3 - 2 * mt), over = e + Math.sin(mt * Math.PI) * .12; cur = start.map((p, i) => [mix(p[0], LAND[to].p[i][0], mt < 1 ? over : 1), mix(p[1], LAND[to].p[i][1], mt < 1 ? over : 1)]);
        if (t > nextIdle) { nextIdle = t + 1.1 + Math.random() * 2.4; idle = Math.random() < .5 ? [0, 0] : [Math.random() * 1.4 - .7, Math.random() * .7 - .25]; if (Math.random() < .35) ear = 1; }
        const L = o.look || idle, z = o.asleep; look = [cl(L[0], -1, 1), cl(L[1], -1, 1)]; if (o.away) { look = [-look[0], -.3]; }
        s.gx.to = z ? 0 : (o.away ? L[0] : look[0]) * 6; s.gy.to = z ? 0 : (o.away ? .3 : look[1]) * 6; s.yaw.to = z ? .1 : look[0] * (o.away ? .5 : .36); s.pitch.to = z ? .24 + Math.sin(t * 1.5) * .05 : look[1] * .27 + (o.talk || 0) * -.07; s.roll.to = (o.tilt || 0) + look[0] * .05 + (z ? .07 : Math.sin(t * .8) * .018); s.by.to = look[0] * .3; s.lean.to = (o.lean || 0) + (o.away ? -Math.sign(L[0] || 1) * .13 : 0);
        s.hx.to = o.reach ? o.reach[0] * 26 : 0; s.hy.to = (o.reach ? o.reach[1] * 14 : 0) + (z ? 7 + Math.sin(t * 1.5) * 4 : Math.sin(t * 2.1) * 2.2); s.sq.to = o.crouch ? -.17 : cl((o.vy || 0) * .017, -.05, .11);
        nextBlink -= dt; if (nextBlink < 0) { blink = .14; nextBlink = Math.random() < .18 ? .22 : 1.8 + Math.random() * 3.2; } blink -= dt; s.lid.to = z || blink > 0 ? 1 : o.squint || 0; s.jaw.to = o.talk || 0;
        for (const n of ['yaw', 'pitch', 'roll', 'by', 'gx', 'gy', 'sq', 'hx', 'hy', 'lean', 'lid', 'jaw']) s[n].step(dt);
        ear = Math.max(0, ear - dt * 2.6); s.eax.to = -s.yaw.v * 7 - (o.vx || 0) * 5; s.eay.to = cl(s.hy.v * -.06 + (o.vy || 0) * 5 - s.pitch.v * 7, -34, 34) + (o.sad ? 16 : o.perk ? -20 : 0) + (z ? 12 : 0); s.tail.to = Math.sin(t * (o.happy ? 13 : 2.2)) * (o.happy ? 20 : 6) - (o.vx || 0) * 8; s.kn.to = -s.yaw.v * 5 - (o.vx || 0) * 6;
        const A = LAND[to].hands ? 1 : .4, r = o.hands; for (const [a, b, i] of [['hlx', 'hly', HL], ['hrx', 'hry', HR]]) { const dx = r ? r[0] - cur[i][0] : 0, dy = r ? r[1] - cur[i][1] : 0, d = Math.hypot(dx, dy) || 1, m = r ? Math.min(46, d * .4) * A : 0; s[a].to = dx / d * m + Math.sin(t * 2.1 + i) * 2; s[b].to = dy / d * m + Math.cos(t * 2.1 + i) * 3 + cl((o.vy || 0) * -5, -20, 24) + (o.happy ? Math.sin(t * 13 + i) * 9 : 0); }
        s.fire.to = o.fire ? .75 + Math.random() * .5 : 0; s.blue.to = o.cold ? .75 : 0; s.fat.to = o.fat || 0; for (const n of ['eax', 'eay', 'tail', 'kn', 'hlx', 'hly', 'hrx', 'hry', 'fire', 'blue', 'fat']) s[n].step(dt); if (gulp >= 0) { gulp += dt * 1.9; if (gulp > 1) gulp = -1; } this.o = o;
      },
      render(px) { // px = how many screen dots 640 picture dots become
        if (!tex || gl.isContextLost()) return null; const o = this.o || {}, cw = 420, ch = 860, w = Math.round(cl(cw * 2 * px, 64, 1500)), h = Math.round(w * ch / (cw * 2)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        const f = a => new Float32Array(a.flat()), C = cur, A = C.map(() => [0, 0]), R = C.map(() => 50), z = o.asleep, br = Math.sin(t * (z ? 1.5 : 2.4)), ch1 = o.chew ? Math.sin(t * 15) : 0, eA = Math.sin(ear * 26) * ear * 13;
        A[AL] = [s.eax.x, s.eay.x + eA]; A[AR] = [s.eax.x, s.eay.x - eA * .3]; R[AL] = R[AR] = 62; A[TT] = [s.tail.x, s.tail.x * -.4]; R[TT] = 70; A[KN] = [s.kn.x, Math.abs(s.kn.x) * -.2]; R[KN] = 40; A[HL] = [s.hlx.x, s.hly.x]; A[HR] = [s.hrx.x, s.hry.x]; R[HL] = R[HR] = 58; if (o.chew) { A[MO] = [ch1 * 5, Math.abs(ch1) * 7]; R[MO] = 46; }
        const B = C[BE], K = C[KN], M = C[MO], gy = gulp < 0 ? 0 : mix(M[1] + 30, B[1] - 20, gulp), W = [[B[0], B[1], 190, .028 * br + s.fat.x * .2], [K[0] + 20, K[1] + 30, 110, .02 * br], [M[0] - 78, M[1] - 8, 52, ch1 * .16], [M[0] + 78, M[1] - 8, 56, -ch1 * .16], [K[0] + 25, gy, 62, gulp < 0 ? 0 : Math.sin(gulp * Math.PI) * .3], [0, 0, 1, 0]];
        const e = mt; for (const [n, al] of from === to || mt >= 1 ? [[to, 1]] : [[from, 1 - cl((e - .52) / .14, 0, 1)], [to, cl((e - .34) / .2, 0, 1)]]) {
          const D = LAND[n], im = pics[n]; gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform2f(U.sz, im.width * H / im.height, H); gl.uniform2f(U.cam, cw, ch); gl.uniform2fv(U.S, f(D.p)); gl.uniform2fv(U.C, f(C)); gl.uniform2fv(U.A, f(A)); gl.uniform1fv(U.R, f(R)); gl.uniform4fv(U.W, f(W)); gl.uniform2f(U.head, mix(C[EL][0], C[ER][0], .5) + 18, mix(C[HD][1], C[MO][1], .62)); gl.uniform2f(U.hoff, s.hx.x, s.hy.x); gl.uniform3f(U.turn, s.yaw.x, s.pitch.x, s.by.x); gl.uniform1f(U.roll, s.roll.x); gl.uniform1f(U.sq, s.sq.x); gl.uniform1f(U.lean, s.lean.x); gl.uniform1f(U.anchor, mix(LAND[from].mid, LAND[to].mid, mt));
          gl.uniform2f(U.gaze, s.gx.x, s.gy.x); const lid = cl(s.lid.x, 0, 1); gl.uniform2f(U.lid, lid, D.wink ? 0 : lid); gl.uniform4fv(U.E, f(D.shut ? [[0, 0, 0, 0], [0, 0, 0, 0]] : [[...D.p[EL], ...D.eye[0]], D.wink ? [0, 0, 0, 0] : [...D.p[ER], ...D.eye[1]]])); gl.uniform4f(U.M, ...D.p[MO], ...(D.mouth || [0, 0])); gl.uniform1f(U.jaw, cl(s.jaw.x, -.4, 1.2) * (D.jaw ?? 1)); gl.uniform1f(U.fire, Math.max(0, s.fire.x)); gl.uniform1f(U.blueK, s.blue.x); gl.uniform1f(U.al, al); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        }
        return cv;
      }, size: [840, 860, 30] };
  };
})();
/* Sparktail's pictures */
window.SPARKTAIL = {
  hungry: { mid: 225, hands: 1, eye: [[19, 31], [29, 33]], mouth: [15, 13], jaw: 1.5, p: [[121, 211], [260, 214], [174, 291], [117, 455], [252, 460], [14, 205], [448, 214], [466, 345], [408, 410], [182, 365], [175, 620], [277, 625], [225, 6], [225, 480]] },
  chew: { mid: 217, hands: 1, eye: [[18, 29], [29, 29]], p: [[113, 206], [253, 206], [163, 280], [40, 450], [372, 468], [12, 192], [450, 211], [484, 318], [428, 378], [170, 363], [170, 620], [275, 625], [232, 6], [220, 475]] },
  open: { mid: 247, shut: 1, mouth: [67, 43], jaw: .25, p: [[143, 193], [285, 200], [208, 270], [22, 310], [463, 322], [36, 190], [478, 216], [515, 345], [462, 390], [200, 360], [200, 620], [305, 625], [262, 6], [250, 475]] },
  love: { mid: 226, shut: 1, mouth: [36, 25], jaw: .55, p: [[124, 200], [265, 212], [187, 279], [22, 273], [427, 292], [18, 186], [460, 212], [492, 374], [418, 428], [180, 355], [75, 577], [282, 620], [240, 6], [225, 475]] },
  hot: { mid: 222, eye: [[23, 35], [34, 36]], mouth: [40, 28], jaw: .3, p: [[117, 207], [262, 213], [178, 293], [52, 282], [330, 288], [12, 186], [456, 207], [490, 318], [436, 380], [175, 362], [130, 618], [352, 625], [232, 6], [222, 475]] },
  cold: { mid: 225, eye: [[23, 28], [33, 28]], p: [[123, 213], [252, 218], [183, 290], [160, 430], [190, 440], [12, 201], [450, 216], [476, 368], [410, 422], [180, 358], [178, 620], [272, 625], [232, 6], [222, 490]] },
  sour: { mid: 218, wink: 1, eye: [[22, 19], [33, 8]], p: [[123, 222], [245, 232], [166, 290], [92, 387], [262, 398], [10, 191], [448, 213], [472, 366], [410, 418], [170, 362], [162, 620], [285, 625], [222, 6], [218, 490]] },
  full: { mid: 212, shut: 1, p: [[190, 134], [302, 157], [225, 183], [82, 293], [277, 330], [102, 126], [470, 200], [482, 388], [420, 440], [200, 255], [30, 600], [345, 615], [310, 6], [200, 440]] }
};
