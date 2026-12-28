/* Our own 3D monsters, alive: bones, springs for ears, leaves and tail, and faces painted by Gemini.
   LivingFriend.load(THREE, GLTFLoader, 'blocks/flora') gives { group, play(name), update(dt), goto(x, z), state } */
(() => {
  const FACE = { happy: 0, laugh: 1, scared: 2, blink: 3, ah: 4, oh: 5 };
  const lerp = (a, b, k) => a + (b - a) * k, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const { sin, cos, abs, PI, max, min, exp } = Math;
  const B = ['hips', 'chest', 'head', 'earL', 'earR', 'sprout', 'armL', 'armR', 'legL', 'legR', 'tail'];
  const LAST = { wave: 2.9, laugh: 3.3, scared: 3.6, talk: 3.2 }; // seconds; idle and walk go on

  /* Every action says where each bone wants to be: [x, y, z] turns, plus the body's height, size and lean */
  const POSE = {
    idle(p, t) {
      const br = sin(t * 2.2); p.sy = 1 + br * .012; p.sx = 1 - br * .009;
      p.hips[2] = sin(t * 1.1) * .025; p.chest[2] = sin(t * 1.1 - .4) * .02; p.head[2] = sin(t * .9) * .05; p.head[1] = sin(t * .53) * .28 * sm(sin(t * .37) * 2); p.head[0] = -br * .015;
        p.tail[1] = sin(t * 3) * .12;
      p.armR = [br * .03 + .06, 0, .16 + br * .03]; p.armL = [br * .03 + .06, 0, .16 + br * .03];
    },
    walk(p, t, s) {
      const a = s.step, w = sin(a), l = cos(a); // short legs: he waddles, rolls over the standing foot and bounces
      p.legL[0] = -w * .72; p.legR[0] = w * .72; p.liftL = max(0, l) * .05; p.liftR = max(0, -l) * .05;
      p.y = abs(l) * .032; p.sy = 1 + (abs(l) - .5) * .05; p.sx = 1 - (abs(l) - .5) * .035;
      p.hips[2] = l * .1; p.hips[1] = w * .16; p.hips[0] = .06; p.chest[2] = -l * .05; p.chest[1] = -w * .22; p.head[1] = w * .07; p.head[2] = -l * .075; p.head[0] = -.05 + abs(w) * .03;
          p.tail[1] = w * .35;
      p.armR = [w * .8, .1, .24 + abs(w) * .1]; p.armL = [-w * .8, .1, .24 + abs(w) * .1];
    },
    wave(p, t) {
      const up = sm(t / .28) * sm((2.9 - t) / .4), hop = max(0, sin(min(1, max(0, (t - .12) / .36)) * PI)), w = sin(t * 11.5);
      p.y = hop * .1; p.sy = 1 + hop * .07 - .09 * max(0, sin(min(1, t / .14) * PI)) - .08 * max(0, sin(min(1, max(0, (t - .48) / .18)) * PI)); p.sx = 2 - p.sy;
         
      p.hips[2] = up * (.07 + w * .012); p.chest[2] = up * .05; p.head[2] = up * (-.22 + sin(t * 5.7) * .05); p.head[0] = -.06 * up; p.tail[1] = sin(t * 14) * .3 * up; p.legL[0] = p.legR[0] = hop * .25;
      p.armR = [.25 * up, 0, .16 + up * (1.95 + w * .3)]; p.armL = [0, 0, .16 + hop * .8 + up * .12];
    },
    laugh(p, t) {
      const on = sm(t / .25) * sm((3.3 - t) / .5), big = .55 + .45 * abs(sin(t * 1.9)), h = sin(t * 23) * big, b = abs(sin(t * 11.5)) * big;
      p.y = b * .028 * on; p.sy = 1 + (h * .032 - .02) * on; p.sx = 2 - p.sy;
      p.hips[0] = -.1 * on + sin(t * 1.9) * .1 * on; p.chest[0] = (-.1 + h * .03) * on; p.head[0] = (-.2 + h * .055 + sin(t * 1.9) * .16) * on; p.head[2] = sin(t * 2.6) * .15 * on; p.hips[2] = sin(t * 2.6) * .05 * on;
           
      p.legL[0] = max(0, sin(t * 5.7)) * -.4 * on; p.liftL = max(0, sin(t * 5.7)) * .02 * on; p.tail[1] = sin(t * 23) * .2 * on;
      p.armR = [(1.05 + h * .06) * on, .75 * on, .16 + .12 * on]; p.armL = [(1.05 - h * .06) * on, .75 * on, .16 + .12 * on];
    },
    talk(p, t, s) { // small beats of the head and one hand, like a child who explains something
      const b = sin(t * 5.2), c = sin(t * 2.3); p.sy = 1 + sin(t * 10.4) * .008; p.sx = 2 - p.sy; p.hips[2] = c * .035; p.head[0] = -.04 + b * .055; p.head[2] = c * .1; p.head[1] = sin(t * 1.7) * .16; p.tail[1] = b * .15;
      p.armR = [.9 + b * .22, .25 + c * .12, .42 + abs(c) * .2]; p.armL = [.2, 0, .2 + max(0, -c) * .5];
    },
    scared(p, t) {
      const jump = max(0, sin(min(1, t / .42) * PI)), on = sm((t - .3) / .22) * sm((3.6 - t) / .55), sh = sin(t * 61) * .5 + sin(t * 47) * .5;
      p.y = jump * .2; p.sy = 1 + jump * .16 - on * .14; p.sx = 1 - jump * .1 + on * .08; p.x = sh * .0045 * on; p.back = sm((t - .05) / .4) * .22 * sm((3.6 - t) / .7);
      p.hips[0] = -.12 * jump - .06 * on; p.chest[0] = .12 * on; p.chest[2] = sh * .012 * on; p.head[0] = -.1 * jump + .1 * on; p.head[1] = (sm((t - 1.1) / .16) - 2 * sm((t - 1.8) / .16) + sm((t - 2.6) / .25)) * .42; p.head[2] = sh * .02 * on;
           
      p.earL[2] = .3 * jump - .36 * on; p.earR[2] = -.3 * jump + .36 * on; p.earL[0] = p.earR[0] = -.35 * on; p.legL[2] = .3 * jump - .08 * on; p.legR[2] = -.3 * jump + .08 * on; p.tail[2] = -.4 * on;
      p.armR = [1.62 * on, (.66 + sh * .03) * on, .16 + 1.5 * jump * (1 - on) + .1 * on]; p.armL = [1.62 * on, (.66 + sh * .03) * on, .16 + 1.5 * jump * (1 - on) + .1 * on];
    }
  };
  const DOWN = 1.02; // how far the arms hang from the model's own straight-out arms
  const blank = () => { const p = { y: 0, x: 0, back: 0, sx: 1, sy: 1, liftL: 0, liftR: 0 }; for (const n of B) p[n] = [0, 0, 0]; return p; };

  /* The face: four Gemini paintings laid straight on the front of the head */
  function face(V, mat, tex, U) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { tF: { value: tex } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rP,rN;varying float hW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nrP=position;rN=normal;hW=0.;for(int i=0;i<4;i++)if(abs(skinIndex[i]-3.)<.5)hW+=skinWeight[i];');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rP,rN;varying float hW;uniform sampler2D tF;uniform float fA,fB,fK;vec3 fc(float n,vec2 u){vec2 c=vec2(mod(n,3.),1.-floor(n/3.));return texture2D(tF,(c+clamp(u,.002,.998))/vec2(3.,2.)).rgb;}')
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec2 fu=vec2((rP.x+.32)/.64,(rP.y-.28)/.64);
          float fm=smoothstep(.12,.45,normalize(rN).z)*smoothstep(.02,.1,rP.z)*smoothstep(.6,.95,hW)*smoothstep(.395,.415,rP.y)*(1.-smoothstep(.72,.79,rP.y));
          fm*=1.-(1.-smoothstep(-.2,-.155,rP.x))*(1.-smoothstep(.445,.475,rP.y));
          vec3 fcol=mix(fc(fA,fu),fc(fB,fu),fK);
          diffuseColor.rgb=mix(diffuseColor.rgb,fcol,fm);`)
        
        // wet, shiny eyes and a soft light edge like felt
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          vec2 ey=(vec2(abs(rP.x),rP.y)-vec2(.138,.575))/vec2(.075,.075);float eye=(1.-smoothstep(.8,1.05,length(ey)))*fm*step(.18,distance(fcol,vec3(.55,.72,.2)));
          roughnessFactor=mix(roughnessFactor,.12,eye);`)
        .replace('#include <opaque_fragment>', `float fz=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.,1.02,.8)*fz*.2*(1.-eye);
          float lum=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=max(vec3(0.),mix(vec3(lum),outgoingLight,1.13)); // toy colours stay strong in the sun
          #include <opaque_fragment>`);
    };
  }

  /* [0] swings the arm forward, [1] brings the hand to the middle, [2] lifts it (0 = hanging down, 1 = straight out, 2 = up) */
  let qa, qb, X, Y, Z3; function arm(b, [swing, inn, lift], side) {
    if (!qa) { const V = THREE; qa = new V.Quaternion(); qb = new V.Quaternion(); X = new V.Vector3(1, 0, 0); Y = new V.Vector3(0, 1, 0); Z3 = new V.Vector3(0, 0, 1); }
    b.quaternion.setFromAxisAngle(Y, -side * inn).multiply(qa.setFromAxisAngle(X, -swing)).multiply(qb.setFromAxisAngle(Z3, side * (lift - 1) * DOWN));
  }

  // weak school Wi-Fi: a file that does not arrive is asked for again, a little later each time
  async function again(get) { for (let i = 0; ; i++) try { return await get(); } catch (e) { if (i > 2) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } }

  async function load(V, Loader, base) {
    const [g, tex] = await Promise.all([again(() => new Loader().loadAsync(base + '.glb?v=2')), again(() => new V.TextureLoader().loadAsync(base + '_faces.webp?v=2'))]);
    tex.colorSpace = V.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = false; tex.minFilter = V.LinearFilter;
    const U = { fA: { value: 0 }, fB: { value: 0 }, fK: { value: 1 } }, group = new V.Group(), body = g.scene, bone = {};
    body.traverse(o => { if (o.isBone) { bone[o.name] = o; o.userData.p = o.position.clone(); } if (o.isSkinnedMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material.roughness = .82; o.material.side = V.FrontSide; if (o.material.map) o.material.map.anisotropy = 8; face(V, o.material, tex, U); } });
    group.add(body);
    const F = { group, bone, state: 'idle', t: 0, clock: Math.random() * 9, step: 0, speed: 0, aim: null, turn: 0, faceNow: 0, cur: blank(), blinkAt: 2, say: null };
    const spr = {}; for (const n of ['earL', 'earR', 'sprout', 'tail']) spr[n] = { x: 0, z: 0, vx: 0, vz: 0 }; // loose parts come a little late
    let lastHead = null, lastV = [0, 0];
    F.face = n => { n = FACE[n]; if (U.fB.value === n) return; U.fA.value = U.fB.value; U.fB.value = n; U.fK.value = 0; };
    F.play = n => { F.state = n; F.t = 0; if (n !== 'walk') F.aim = null; };
    F.goto = (x, z) => { F.aim = [x, z]; if (F.state !== 'walk') { F.state = 'walk'; F.t = 0; } };
    const e = new V.Vector3();
    F.update = dt => {
      dt = min(dt, .05); F.t += dt; F.clock += dt;
      if (LAST[F.state] && F.t > LAST[F.state]) { const was = F.state; F.play('idle'); F.done && F.done(was); }
      const s = group.scale.x || 1; let want = 0;
      if (F.aim) {
        const dx = F.aim[0] - group.position.x, dz = F.aim[1] - group.position.z, d = Math.hypot(dx, dz);
        if (d < .12) { F.aim = null; F.play('idle'); F.done && F.done('walk'); }
        else { let a = Math.atan2(dx, dz) - group.rotation.y; a = Math.atan2(sin(a), cos(a)); F.turn = max(-3.2, min(3.2, a * 5)); group.rotation.y += F.turn * dt; want = max(0, cos(a)) * min(1, d * 2 + .25); }
      }
      if (F.state !== 'walk') F.turn = 0;
      F.speed = lerp(F.speed, want, 1 - exp(-dt * 9)); F.step += dt * (F.state === 'walk' ? 6.5 + 6.5 * F.speed : 0);
      const go = F.speed * 13 * .125 * .72 * .72 * s; // the ground speed fits the step, so the feet do not slide
      group.position.x += sin(group.rotation.y) * go * dt; group.position.z += cos(group.rotation.y) * go * dt;
      if (F.ground) group.position.y = F.ground(group.position.x, group.position.z);

      const p = blank(); POSE[F.state](p, F.state === 'idle' ? F.clock : F.t, F);
      const k = 1 - exp(-dt * (F.state === 'scared' && F.t < .5 ? 34 : F.t < .3 ? 14 : 30)), c = F.cur;
      for (const n in p) if (Array.isArray(p[n])) for (let i = 0; i < 3; i++) c[n][i] = lerp(c[n][i], p[n][i], k); else c[n] = lerp(c[n], p[n], k);
      for (const n of B) bone[n].rotation.set(...c[n]);
      bone.armL.rotation.set(0, 0, 0); bone.armR.rotation.set(0, 0, 0); arm(bone.armL, c.armL, 1); arm(bone.armR, c.armR, -1);
      bone.root.position.set(c.x, c.y, -c.back); bone.root.scale.set(c.sx, c.sy, c.sx);
      bone.legL.position.y = bone.legL.userData.p.y + c.liftL; bone.legR.position.y = bone.legR.userData.p.y + c.liftR;
      // ears, leaves and tail swing after the head
      body.updateMatrixWorld(true); e.setFromMatrixPosition(bone.sprout.matrixWorld); group.worldToLocal(e);
      if (lastHead && dt > 0) {
        const vx = (e.x - lastHead.x) / dt, vy = (e.y - lastHead.y) / dt, ax = max(-14, min(14, (vx - lastV[0]) / dt * .12)), ay = max(-14, min(14, (vy - lastV[1]) / dt * .12)); lastV = [vx, vy];
        for (const n in spr) {
          const q = spr[n], side = n === 'earL' ? 1 : n === 'earR' ? -1 : 0, st = n === 'sprout' ? 130 : 170, da = n === 'sprout' ? 7 : 10;
          q.vz += (-q.z * st - q.vz * da + ax * 3.2 - side * ay * 3.4) * dt; q.vx += (-q.x * st - q.vx * da + (n === 'tail' ? ay * 2 : ay * 1.4)) * dt; q.z += q.vz * dt; q.x += q.vx * dt;
          q.z = max(-.6, min(.6, q.z)); q.x = max(-.5, min(.5, q.x)); bone[n].rotation.z += q.z; bone[n].rotation.x += q.x;
        }
      }
      lastHead = e.clone();
      // the face follows the feeling, and he blinks
      let f = 'happy'; if (F.state === 'laugh' && F.t < 2.95 || F.state === 'wave' && F.t > .5 && F.t < 1.5) f = 'laugh'; if (F.state === 'scared' && F.t < 3.2) f = 'scared';
      if (f === 'happy') { F.blinkAt -= dt; if (F.blinkAt < 0) { f = 'blink'; if (F.blinkAt < -.13) F.blinkAt = 1.6 + Math.random() * 3.2; } }
      if (F.state === 'talk') { const m = sin(F.t * 9.7) + sin(F.t * 15.1 + 1) * .7; if (f === 'happy') f = m > .75 ? 'ah' : m < -.75 ? 'oh' : 'happy'; }
      if (F.mouth) { const m = F.mouth(); if (m >= 0 && (f === 'happy' || f === 'ah' || f === 'oh')) f = m > .42 ? 'ah' : m > .16 ? 'oh' : 'happy'; } // his mouth follows the real voice
      F.face(f); U.fK.value = min(1, U.fK.value + dt * 40);
    };
    return F;
  }
  window.LivingFriend = { again, load, FACE };
})();
