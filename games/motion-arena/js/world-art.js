/* ==========================================================================
   LANTERN MOTION ARENA 2 — 5-Layer Parallax Worlds, Articulated Grumble Rig,
   Act-It-Out Companion Character & Painted 3D Toy Props (ZERO Emoji Pictures)
   Follows docs/ART_STYLE.md: chunky, soft, bright, sunset gold & sea teal
   ========================================================================== */
(function (root) {
  'use strict';

  function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }
  function lerpHex(c1, c2, t) {
    const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const a = p(c1), b = p(c2);
    const r = Math.round(lerp(a[0], b[0], t));
    const g = Math.round(lerp(a[1], b[1], t));
    const bl = Math.round(lerp(a[2], b[2], t));
    return `rgb(${r},${g},${bl})`;
  }

  /* ------------------------------------------------------------------
     1. 5 PLACES IN 5 SEPARATE LAYERS (Sky, Far, Mid, Ground, Front)
     Each lit lantern (0..5) warms the whole island visibly!
     ------------------------------------------------------------------ */
  const PLACE_PALETTES = {
    beach:      { name: 'Lantern Beach',      skyTop0: '#31446b', skyTop1: '#2f98c7', skyBot0: '#7f728f', skyBot1: '#ffcf6e', sea0: '#1f6f8b', sea1: '#39b6e8', far0: '#4a5578', far1: '#4aa3a2', ground0: '#c7aa79', ground1: '#f3d38a' },
    forest:     { name: 'Whispering Forest',  skyTop0: '#273a59', skyTop1: '#3fa9c4', skyBot0: '#64768c', skyBot1: '#ffd670', sea0: '#2d6a4f', sea1: '#4fa83a', far0: '#305252', far1: '#3b8c66', ground0: '#4a7c45', ground1: '#6cc644' },
    mountain:   { name: 'Sunrise Peaks',      skyTop0: '#2d3561', skyTop1: '#4f9dff', skyBot0: '#826b8c', skyBot1: '#ffb960', sea0: '#4f5d75', sea1: '#7ec8e3', far0: '#495174', far1: '#6e7eb3', ground0: '#9e8f7b', ground1: '#e3d6c0' },
    village:    { name: 'Harbour Village',    skyTop0: '#353e66', skyTop1: '#3ca9d4', skyBot0: '#8a6f82', skyBot1: '#ffd478', sea0: '#27668a', sea1: '#39b6e8', far0: '#59587a', far1: '#7e84a8', ground0: '#b3956e', ground1: '#f0cc82' },
    lighthouse: { name: 'Starlight Cape',     skyTop0: '#222b52', skyTop1: '#2a7fb8', skyBot0: '#6b5b85', skyBot1: '#ffbe55', sea0: '#1d4d73', sea1: '#39b6e8', far0: '#3c4970', far1: '#4d82a8', ground0: '#96877a', ground1: '#e3d6c0' }
  };

  function drawWorldBackLayers(ctx, placeId, cw, ch, litCount, nowMs, camPanX, camZoom) {
    const pal = PLACE_PALETTES[placeId] || PLACE_PALETTES.beach;
    const w = Math.max(0, Math.min(1, (litCount || 0) / 5)); // warmth 0..1
    const pan = (camPanX || 0);
    const t = nowMs * 0.001;

    ctx.save();
    if (camZoom && Math.abs(camZoom - 1) > 0.001) {
      ctx.translate(cw * 0.5, ch * 0.5);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-cw * 0.5, -ch * 0.5);
    }

    // LAYER 1: SKY (Sunset gold + sea teal — dramatically warmer at 5 lanterns!)
    const sky = ctx.createLinearGradient(0, 0, 0, ch * 0.72);
    sky.addColorStop(0, lerpHex(pal.skyTop0, pal.skyTop1, w));
    sky.addColorStop(0.55, lerpHex('#4d5f86', '#7fd8f2', w));
    sky.addColorStop(1, lerpHex(pal.skyBot0, pal.skyBot1, w));
    ctx.fillStyle = sky;
    ctx.fillRect(-30, -30, cw + 60, ch + 60);

    // Warm golden sun disc rising higher as lanterns light!
    const sunX = cw * 0.22 + pan * 12;
    const sunY = ch * lerp(0.54, 0.24, w);
    const sunR = Math.min(cw, ch) * lerp(0.08, 0.125, w);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.1);
    sunGlow.addColorStop(0, `rgba(255, 244, 196, ${lerp(0.45, 0.95, w).toFixed(2)})`);
    sunGlow.addColorStop(0.4, `rgba(255, 204, 86, ${lerp(0.20, 0.55, w).toFixed(2)})`);
    sunGlow.addColorStop(1, 'rgba(255, 204, 86, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lerpHex('#ffe2a8', '#fff7d1', w);
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Soft background clouds drifting slowly
    ctx.fillStyle = `rgba(255, 248, 232, ${lerp(0.22, 0.52, w).toFixed(2)})`;
    for (let i = 0; i < 4; i++) {
      const cx = ((cw * (0.14 + i * 0.27) + t * (6 + i * 2) + pan * 18) % (cw + 260)) - 130;
      const cy = ch * (0.14 + (i % 2) * 0.08);
      drawPuffyCloudShape(ctx, cx, cy, 48 + (i % 2) * 14);
    }

    // LAYER 2: FAR (Distant islands / mountain ridges / headland)
    const farCol = lerpHex(pal.far0, pal.far1, w);
    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(-40, ch * 0.72);
    if (placeId === 'mountain') {
      ctx.lineTo(cw * 0.14 + pan * 20, ch * 0.34);
      ctx.lineTo(cw * 0.32 + pan * 20, ch * 0.52);
      ctx.lineTo(cw * 0.54 + pan * 20, ch * 0.28);
      ctx.lineTo(cw * 0.76 + pan * 20, ch * 0.50);
      ctx.lineTo(cw * 0.92 + pan * 20, ch * 0.36);
    } else {
      ctx.quadraticCurveTo(cw * 0.22 + pan * 22, ch * 0.44, cw * 0.45 + pan * 22, ch * 0.58);
      ctx.quadraticCurveTo(cw * 0.72 + pan * 22, ch * 0.40, cw + 40, ch * 0.62);
    }
    ctx.lineTo(cw + 40, ch * 0.80);
    ctx.lineTo(-40, ch * 0.80);
    ctx.closePath();
    ctx.fill();

    // LAYER 3: MID (Sea shimmer / forest pines / village cottages / lighthouse tower)
    if (placeId === 'beach' || placeId === 'lighthouse' || placeId === 'village') {
      const seaY = ch * 0.60;
      const seaGrad = ctx.createLinearGradient(0, seaY, 0, ch * 0.84);
      seaGrad.addColorStop(0, lerpHex(pal.sea0, pal.sea1, w));
      seaGrad.addColorStop(1, lerpHex('#2b7d9c', '#7fd8f2', w));
      ctx.fillStyle = seaGrad;
      ctx.fillRect(-30, seaY, cw + 60, ch * 0.28);

      // Golden sunset sparkles across sea teal water
      ctx.fillStyle = `rgba(255, 232, 150, ${lerp(0.25, 0.75, w).toFixed(2)})`;
      for (let i = 0; i < 9; i++) {
        const sx = sunX + Math.sin(t * 1.4 + i) * (28 + i * 9);
        const sy = seaY + 12 + i * (ch * 0.02);
        ctx.beginPath();
        ctx.roundRect(sx - 24 + i * 2, sy, Math.max(12, 54 - i * 4), 4, 2);
        ctx.fill();
      }
    }

    if (placeId === 'forest') {
      const pineCol = lerpHex('#244f3c', '#3c9150', w);
      for (let i = 0; i < 8; i++) {
        const tx = cw * (0.06 + i * 0.13) + pan * 36;
        const ty = ch * (0.58 + (i % 2) * 0.04);
        ctx.fillStyle = '#8f5a2e';
        ctx.fillRect(tx - 8, ty, 16, 70);
        ctx.fillStyle = pineCol;
        [[tx, ty - 16, 42], [tx - 24, ty + 4, 28], [tx + 24, ty + 4, 28]].forEach(([px, py, pr]) => {
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        });
      }
    } else if (placeId === 'village') {
      // Grassy coastal village meadow behind the cottages so houses sit on warm hills, not water
      ctx.fillStyle = lerpHex('#3d6e4c', '#69b84c', w);
      ctx.beginPath();
      ctx.moveTo(-40, ch * 0.64);
      ctx.quadraticCurveTo(cw * 0.28 + pan * 28, ch * 0.54, cw * 0.56 + pan * 28, ch * 0.61);
      ctx.quadraticCurveTo(cw * 0.80 + pan * 28, ch * 0.55, cw + 40, ch * 0.63);
      ctx.lineTo(cw + 40, ch * 0.78);
      ctx.lineTo(-40, ch * 0.78);
      ctx.closePath();
      ctx.fill();

      const roofs = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a'];
      for (let i = 0; i < 4; i++) {
        const hx = cw * (0.12 + i * 0.23) + pan * 34;
        const hy = ch * 0.56;
        ctx.fillStyle = '#fff5df';
        ctx.beginPath(); ctx.roundRect(hx - 36, hy, 72, 54, 10); ctx.fill();
        ctx.fillStyle = roofs[i % 4];
        ctx.beginPath(); ctx.moveTo(hx - 44, hy + 4); ctx.lineTo(hx, hy - 32); ctx.lineTo(hx + 44, hy + 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = w > 0.3 ? '#ffe074' : '#4a5568';
        ctx.beginPath(); ctx.roundRect(hx - 14, hy + 16, 28, 22, 6); ctx.fill();
      }
    } else if (placeId === 'lighthouse') {
      const lx = cw * 0.80 + pan * 34;
      const ly = ch * 0.62;
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath(); ctx.moveTo(lx - 26, ly); ctx.lineTo(lx - 18, ly - 150); ctx.lineTo(lx + 18, ly - 150); ctx.lineTo(lx + 26, ly); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff5fa2';
      ctx.fillRect(lx - 22, ly - 95, 44, 24);
      ctx.fillRect(lx - 20, ly - 138, 40, 20);
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath(); ctx.arc(lx, ly - 158, 16, 0, Math.PI * 2); ctx.fill();
      if (litCount >= 1) {
        const beam = ctx.createRadialGradient(lx, ly - 158, 8, lx, ly - 158, 210);
        beam.addColorStop(0, 'rgba(255, 224, 116, 0.72)');
        beam.addColorStop(1, 'rgba(255, 224, 116, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.arc(lx, ly - 158, 210, 0, Math.PI * 2); ctx.fill();
      }
    } else if (placeId === 'beach') {
      // Chunky sunny palm trees on left & right beach coves
      [cw * 0.08 + pan * 36, cw * 0.92 + pan * 36].forEach((px, idx) => {
        const py = ch * 0.74;
        const dir = idx === 0 ? 1 : -1;
        ctx.strokeStyle = '#8f5a2e';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + dir * 24, py - 90, px + dir * 48, py - 158);
        ctx.stroke();
        const fx = px + dir * 48, fy = py - 158;
        ctx.fillStyle = lerpHex('#3d7d3a', '#6cc644', w);
        for (let a = -2; a <= 2; a++) {
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(a * 0.55 + Math.sin(t * 1.6 + a) * 0.05);
          ctx.beginPath();
          ctx.ellipse(38, 0, 44, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
    }

    // LAYER 4: GROUND (Warm golden sand / lush grass / stone terrace)
    const grY = ch * 0.76;
    const grGrad = ctx.createLinearGradient(0, grY, 0, ch);
    grGrad.addColorStop(0, lerpHex(pal.ground0, pal.ground1, w));
    grGrad.addColorStop(1, lerpHex('#8f754d', '#e5b864', w));
    ctx.fillStyle = grGrad;
    ctx.beginPath();
    ctx.moveTo(-40, grY + 18);
    ctx.quadraticCurveTo(cw * 0.5, grY - 26, cw + 40, grY + 14);
    ctx.lineTo(cw + 40, ch + 40);
    ctx.lineTo(-40, ch + 40);
    ctx.closePath();
    ctx.fill();

    // Draw the 5 Island Lanterns along the scenic horizon path
    const lSpacing = Math.min(92, cw * 0.075);
    const startX = cw * 0.5 - lSpacing * 2;
    const ly = ch * 0.74;
    for (let i = 0; i < 5; i++) {
      const lState = i < litCount ? 'bright' : (i === litCount ? 'glowing' : 'off');
      drawLantern(ctx, startX + i * lSpacing, ly, 26, lState, lState === 'bright' ? 1 : 0.35, nowMs + i * 240);
    }

    ctx.restore();
  }

  /* LAYER 5: FRONT (Drawn IN FRONT OF the child's feet! Swaying grass / sea foam waves) */
  function drawWorldFrontLayer(ctx, placeId, cw, ch, litCount, nowMs) {
    const t = nowMs * 0.002;
    const w = Math.max(0, Math.min(1, (litCount || 0) / 5));
    ctx.save();
    if (placeId === 'beach' || placeId === 'lighthouse') {
      // Soft rolling sea-foam wave & golden beach grass tufts in front of feet
      ctx.fillStyle = `rgba(255, 252, 240, ${lerp(0.35, 0.78, w).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (let x = 0; x <= cw + 40; x += 48) {
        const y = ch - 26 + Math.sin(x * 0.015 + t * 2.1) * 9;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(cw, ch);
      ctx.closePath();
      ctx.fill();
    }

    // Swaying chunky grass blades & wildflowers along bottom corners (in front of feet!)
    const bladeCol = lerpHex('#3d7a3c', '#6cc644', w);
    ctx.fillStyle = bladeCol;
    for (let i = 0; i < 16; i++) {
      const side = i < 8 ? (i * 0.045) : (0.68 + (i - 8) * 0.045);
      const bx = cw * side;
      const bh = 34 + (i % 3) * 16;
      const sway = Math.sin(t * 2 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 9, ch + 4);
      ctx.quadraticCurveTo(bx + sway, ch - bh, bx + 2 + sway, ch - bh);
      ctx.quadraticCurveTo(bx + 11, ch - bh * 0.4, bx + 10, ch + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPuffyCloudShape(ctx, cx, cy, r) {
    const puffs = [
      [cx, cy, r * 0.72],
      [cx - r * 0.62, cy + r * 0.14, r * 0.54],
      [cx + r * 0.62, cy + r * 0.14, r * 0.54],
      [cx - r * 0.30, cy - r * 0.30, r * 0.48],
      [cx + r * 0.30, cy - r * 0.28, r * 0.46]
    ];
    ctx.beginPath();
    for (const [px, py, pr] of puffs) {
      ctx.moveTo(px + pr, py);
      ctx.arc(px, py, pr, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  /* ------------------------------------------------------------------
     2. LANTERN PROP (Off / Glowing / Bright)
     ------------------------------------------------------------------ */
  function drawLantern(ctx, x, y, r, state, glowAmt, nowMs) {
    const pulse = 0.88 + 0.12 * Math.sin(nowMs * 0.005);
    ctx.save();
    ctx.translate(x, y);

    if (state === 'bright' || state === 'glowing') {
      const gr = r * (state === 'bright' ? 2.6 : 1.7) * pulse;
      const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, gr);
      g.addColorStop(0, state === 'bright' ? 'rgba(255, 224, 116, 0.85)' : 'rgba(255, 210, 96, 0.42)');
      g.addColorStop(1, 'rgba(255, 200, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.fill();
    }

    // Wooden post underneath
    ctx.fillStyle = '#8f5a2e';
    ctx.fillRect(-4, r * 0.7, 8, r * 1.1);

    // Lantern glass chamber
    const bodyGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 2, 0, 0, r);
    if (state === 'bright') {
      bodyGrad.addColorStop(0, '#fffdf0');
      bodyGrad.addColorStop(0.6, '#ffc93c');
      bodyGrad.addColorStop(1, '#f59e0b');
    } else if (state === 'glowing') {
      bodyGrad.addColorStop(0, '#fff3c4');
      bodyGrad.addColorStop(0.7, '#d97706');
      bodyGrad.addColorStop(1, '#78350f');
    } else {
      bodyGrad.addColorStop(0, '#cbd5e1');
      bodyGrad.addColorStop(0.7, '#64748b');
      bodyGrad.addColorStop(1, '#334155');
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-r * 0.56, -r * 0.65, r * 1.12, r * 1.32, r * 0.42);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2b1d40';
    ctx.stroke();

    // Brass cap & base
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath(); ctx.roundRect(-r * 0.66, -r * 0.82, r * 1.32, r * 0.26, 6); ctx.fill();
    ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-r * 0.62, r * 0.56, r * 1.24, r * 0.24, 6); ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     3. GRUMBLE — ARTICULATED MULTI-PART PAINTED STORM CLOUD CHARACTER
     Separate parts: layered cloud body, left/right arms, eyes + tracking
     pupils, blinking eyelids, brows, and 5 animated mouth shapes!
     Moods: 'grumpy' | 'curious' | 'surprised' | 'giggling' | 'happy'
     ------------------------------------------------------------------ */
  function drawGrumble(ctx, x, y, scale, opts) {
    const o = opts || {};
    const now = o.nowMs || performance.now();
    const mood = o.mood || 'grumpy';
    const litFrac = Math.max(0, Math.min(1, (o.litCount || 0) / 5));
    const talking = !!o.talking;
    const lookDx = Math.max(-1, Math.min(1, ((o.lookX !== undefined ? o.lookX : x) - x) / 260));
    const lookDy = Math.max(-1, Math.min(1, ((o.lookY !== undefined ? o.lookY : y) - y) / 200));

    // Breathing squash-and-stretch + anticipation bounce (never a flat linear float!)
    const breath = Math.sin(now * 0.0032);
    const giggle = (mood === 'giggling' || mood === 'happy') ? Math.abs(Math.sin(now * 0.012)) * 7 : 0;
    const sx = (scale || 1) * (1 + breath * 0.025);
    const sy = (scale || 1) * (1 - breath * 0.025);
    const blinkCycle = (now % 3800);
    const lidClose = blinkCycle > 3660 ? Math.sin(((blinkCycle - 3660) / 140) * Math.PI) : 0;

    ctx.save();
    ctx.translate(x, y + breath * 5 - giggle);
    ctx.scale(sx, sy);

    // Body colour transitions smoothly from grumpy storm-indigo to sunny golden-cream!
    const bodyLight = lerpHex('#8f99bd', '#fff8e1', litFrac);
    const bodyMid   = lerpHex('#5d688f', '#ffe3a3', litFrac);
    const bodyDark  = lerpHex('#3d466b', '#f5b841', litFrac);

    // PART A: LEFT & RIGHT ARTICULATED PUFFY ARMS
    const armWave = (mood === 'happy' || mood === 'giggling')
      ? Math.sin(now * 0.014) * 0.45 - 0.55
      : (mood === 'surprised' ? -0.75 : (mood === 'curious' ? -0.2 : 0.25));
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * 68, 12);
      ctx.rotate(side * armWave);
      ctx.fillStyle = bodyMid;
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(side * 16, 4, 22, 14, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // PART B: LAYERED PUFFY CLOUD TORSO (with top-left golden-hour lighting!)
    const grad = ctx.createRadialGradient(-28, -32, 10, 0, 8, 95);
    grad.addColorStop(0, bodyLight);
    grad.addColorStop(0.62, bodyMid);
    grad.addColorStop(1, bodyDark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 5;

    const puffs = [
      { cx: -46, cy: 14, r: 34 },
      { cx:  46, cy: 14, r: 34 },
      { cx: -32, cy: -24, r: 36 },
      { cx:  32, cy: -22, r: 34 },
      { cx:   0, cy: -36, r: 38 },
      { cx:   0, cy: 18, r: 44 }
    ];
    // Outer ink outline pass
    ctx.beginPath();
    puffs.forEach((p) => { ctx.moveTo(p.cx + p.r, p.cy); ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2); });
    ctx.stroke();
    // Smooth glossy painted fill pass
    puffs.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute tiny golden lightning-curl / tuft on top of Grumble's head
    ctx.fillStyle = '#ffc93c';
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -70); ctx.lineTo(10, -86); ctx.lineTo(4, -72); ctx.lineTo(14, -74); ctx.lineTo(-2, -56);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Rosy cheeks (brighter as Grumble cheers up!)
    ctx.fillStyle = `rgba(255, 118, 168, ${lerp(0.22, 0.58, litFrac).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(-34, 14, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse( 34, 14, 12, 8, 0, 0, Math.PI * 2); ctx.fill();

    // PART C: EYES + PUPILS TRACKING CHILD'S HAND + BLINKING EYELIDS
    [-22, 22].forEach((ex, idx) => {
      const ey = -8;
      const er = mood === 'surprised' ? 15 : 13;
      // Sclera
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Glossy pupil looking at the child's hand!
      const px = ex + lookDx * 5;
      const py = ey + lookDy * 4;
      ctx.fillStyle = '#2b1d40';
      ctx.beginPath(); ctx.arc(px, py, er * 0.54, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px - 2.5, py - 2.5, 3, 0, Math.PI * 2); ctx.fill();

      // Blinking / moody eyelid
      const moodyLid = mood === 'grumpy' ? 0.22 : (mood === 'giggling' ? 0.15 : 0);
      const closeAmt = Math.max(lidClose, moodyLid);
      if (closeAmt > 0.02) {
        ctx.save();
        ctx.beginPath(); ctx.arc(ex, ey, er + 1, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = bodyMid;
        ctx.fillRect(ex - er - 2, ey - er - 2, (er + 2) * 2, (er * 2 + 4) * closeAmt);
        ctx.strokeStyle = '#2b1d40';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex - er, ey - er + (er * 2) * closeAmt);
        ctx.lineTo(ex + er, ey - er + (er * 2) * closeAmt);
        ctx.stroke();
        ctx.restore();
      }

      // PART D: ARTICULATED EYEBROWS
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const s = idx === 0 ? -1 : 1;
      if (mood === 'grumpy') {
        ctx.moveTo(ex - s * 11, ey - 16);
        ctx.lineTo(ex + s * 11, ey - 23);
      } else if (mood === 'curious') {
        ctx.moveTo(ex - 11, ey - (idx === 0 ? 18 : 24));
        ctx.lineTo(ex + 11, ey - (idx === 0 ? 22 : 21));
      } else if (mood === 'surprised') {
        ctx.arc(ex, ey - 14, 13, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        ctx.arc(ex, ey - 12, 12, Math.PI * 1.18, Math.PI * 1.82);
      }
      ctx.stroke();
    });

    // PART E: 5 ANIMATED MOUTH SHAPES (+ lip-sync open/close while speaking!)
    const talkOpen = talking ? (0.35 + 0.65 * Math.abs(Math.sin(now * 0.022))) : 0;
    ctx.strokeStyle = '#2b1d40';
    ctx.fillStyle = '#7c2d50';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    if (talking && talkOpen > 0.2) {
      // Live lip-sync rounded mouth
      ctx.beginPath();
      ctx.ellipse(0, 18, 12, 5 + talkOpen * 9, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.ellipse(0, 21 + talkOpen * 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (mood === 'grumpy') {
      // Shape 1: cute grumpy pout
      ctx.beginPath();
      ctx.arc(0, 29, 14, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    } else if (mood === 'curious') {
      // Shape 2: curious little 'o'
      ctx.beginPath();
      ctx.ellipse(0, 20, 8, 9, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (mood === 'surprised') {
      // Shape 3: surprised tall 'O'
      ctx.beginPath();
      ctx.ellipse(0, 20, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (mood === 'giggling') {
      // Shape 4: giggling wide D-smile
      ctx.beginPath();
      ctx.arc(0, 14, 17, 0.1, Math.PI - 0.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.ellipse(0, 24, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Shape 5: huge joyful laugh!
      ctx.beginPath();
      ctx.arc(0, 12, 21, 0.05, Math.PI - 0.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-14, 12, 28, 6);
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.ellipse(0, 26, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     4. ACT IT OUT ARTICULATED COMPANION CHARACTER (Mirrors child's verb!)
     Stops moving the instant the child stops!
     ------------------------------------------------------------------ */
  function drawActorCharacter(ctx, x, y, scale, verb, progress, isMoving, nowMs) {
    const t = isMoving ? (nowMs * 0.009) : 0;
    ctx.save();
    ctx.translate(x, y + (verb === 'jump' && isMoving ? -Math.abs(Math.sin(t)) * 34 : 0));
    ctx.scale(scale || 1, scale || 1);

    // Ground shadow
    ctx.fillStyle = 'rgba(43, 29, 64, 0.25)';
    ctx.beginPath(); ctx.ellipse(0, 74, 42, 11, 0, 0, Math.PI * 2); ctx.fill();

    // Torso (chunky toy explorer vest)
    ctx.fillStyle = '#4f9dff';
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-28, -4, 56, 56, 20); ctx.fill(); ctx.stroke();

    // Legs
    const legSwing = (verb === 'climb' && isMoving) ? Math.sin(t) * 14 : 0;
    ctx.fillStyle = '#2b1d40';
    ctx.beginPath(); ctx.roundRect(-20, 46, 15, 24 + legSwing * 0.3, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(5, 46, 15, 24 - legSwing * 0.3, 7); ctx.fill();

    // Articulated arms reacting directly to the active verb!
    let lAng = 0.5, rAng = -0.5;
    if (verb === 'climb') { lAng = -2.2 + Math.sin(t) * 0.7; rAng = -2.2 - Math.sin(t) * 0.7; }
    else if (verb === 'row') { lAng = -0.8 + Math.cos(t) * 0.8; rAng = 0.8 - Math.cos(t) * 0.8; }
    else if (verb === 'fly') { lAng = -1.5 + Math.sin(t) * 0.75; rAng = 1.5 - Math.sin(t) * 0.75; }
    else if (verb === 'knock') { lAng = 0.5; rAng = -2.1 + Math.sin(t * 1.6) * 0.35; }
    else if (verb === 'push') { lAng = -1.2 - Math.abs(Math.sin(t)) * 0.4; rAng = 1.2 + Math.abs(Math.sin(t)) * 0.4; }
    else if (verb === 'sleep') { lAng = -2.5; rAng = -2.2; }
    else if (verb === 'jump') { lAng = -2.6; rAng = 2.6; }
    else if (verb === 'freeze') { lAng = -1.4; rAng = 1.4; }

    [[-26, lAng, -1], [26, rAng, 1]].forEach(([ax, ang, dir]) => {
      ctx.save();
      ctx.translate(ax, 8);
      ctx.rotate(ang);
      ctx.fillStyle = '#ffb320';
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-8, 0, 16, 40, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Head (tilts for sleep!)
    ctx.save();
    ctx.translate(0, -34);
    if (verb === 'sleep') ctx.rotate(0.32);
    ctx.fillStyle = '#ffe0bd';
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Explorer cap
    ctx.fillStyle = '#2fc58a';
    ctx.beginPath(); ctx.arc(0, -10, 31, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eyes (closed for sleep!)
    ctx.fillStyle = '#2b1d40';
    if (verb === 'sleep') {
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(-11, 2, 6, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc( 11, 2, 6, 0.1, Math.PI - 0.1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(-11, 0, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc( 11, 0, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-12.5, -1.5, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(  9.5, -1.5, 2, 0, Math.PI * 2); ctx.fill();
    }

    // Happy smile
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 9, 9, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     5. PAINTED 3D CLOUD TARGET & WORD STONE (NO EMOJI PICTURES!)
     ------------------------------------------------------------------ */
  function drawPaintedFallbackIcon(ctx, label, r) {
    // Crisp 3D-shaded toy medallion with initials if an asset is still loading — NEVER emoji!
    const grad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 4, 0, 0, r * 0.55);
    grad.addColorStop(0, '#fff7d1');
    grad.addColorStop(1, '#ffb320');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, -r * 0.08, r * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#2b1d40';
    ctx.stroke();
    const txt = String(label || '?').slice(0, 2).toUpperCase();
    ctx.fillStyle = '#2b1d40';
    ctx.font = `900 ${Math.round(r * 0.42)}px "Baloo 2", "Nunito", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, -r * 0.06);
  }

  function drawCloudTarget(ctx, o, imgEl, opts) {
    const cfg = opts || {};
    const halfDir = cfg.halfDir || 0;
    const showLabel = cfg.showLabel !== false;
    const showPicture = cfg.showPicture !== false;

    ctx.save();
    const wobX = o.wobble > 0 ? Math.sin(o.wobble * 48) * 9 : 0;
    ctx.translate(o.x + wobX, o.y);
    ctx.rotate(o.rot || 0);
    const sc = o.scale || 1;
    ctx.scale(sc, sc);

    if (halfDir) {
      ctx.beginPath();
      ctx.rect(halfDir < 0 ? -o.r * 1.5 : 0, -o.r * 1.4, o.r * 1.5, o.r * 2.8);
      ctx.clip();
    }

    // Chunky 3D sunlit cloud body with warm sunset rim!
    const grad = ctx.createRadialGradient(-o.r * 0.25, -o.r * 0.3, o.r * 0.1, 0, 0, o.r * 1.25);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.70, '#fff8eb');
    grad.addColorStop(1, o.color || '#bae6fd');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 5;

    const r = o.r;
    const puffs = [
      { cx: -r * 0.56, cy: r * 0.12, rr: r * 0.56 },
      { cx:  r * 0.56, cy: r * 0.12, rr: r * 0.56 },
      { cx: -r * 0.30, cy: -r * 0.30, rr: r * 0.56 },
      { cx:  r * 0.30, cy: -r * 0.28, rr: r * 0.54 },
      { cx:  0,        cy: r * 0.04, rr: r * 0.74 }
    ];
    ctx.beginPath();
    puffs.forEach((p) => { ctx.moveTo(p.cx + p.rr, p.cy); ctx.arc(p.cx, p.cy, p.rr, 0, Math.PI * 2); });
    ctx.stroke();
    puffs.forEach((p) => { ctx.beginPath(); ctx.arc(p.cx, p.cy, p.rr, 0, Math.PI * 2); ctx.fill(); });

    // Real 3D picture anchored cleanly inside the cloud
    if (showPicture) {
      if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
        const sz = r * 1.18;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, -r * 0.06, sz * 0.52, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(imgEl, -sz * 0.52, -r * 0.06 - sz * 0.52, sz * 1.04, sz * 1.04);
        ctx.restore();
      } else {
        drawPaintedFallbackIcon(ctx, (o.word && o.word.label) || o.label, r);
      }
    }

    // Word pill (shown according to silent 3-tier scaffolding!)
    const lbl = (o.word && o.word.label) || o.label || '';
    if (showLabel && lbl) {
      ctx.font = `900 ${Math.max(19, Math.round(r * 0.30))}px "Baloo 2", "Nunito", sans-serif`;
      const tw = ctx.measureText(lbl).width;
      const pw = Math.max(r * 1.25, tw + 24);
      const ph = Math.max(30, Math.round(r * 0.44));
      const py = r * 0.56;
      ctx.fillStyle = '#2b1d40';
      ctx.beginPath(); ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 14); ctx.fill();
      ctx.strokeStyle = '#ffc93c';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, 0, py + 1);
    }

    ctx.restore();
  }

  function drawWordStone(ctx, st, nowMs) {
    ctx.save();
    const wob = st.wobble > 0 ? Math.sin(st.wobble * 42) * 8 : 0;
    ctx.translate(st.x + wob, st.y);
    ctx.rotate(st.swingAngle || 0);
    const w = st.w || 138;
    const h = st.h || 62;

    // 3D warm stone base lip
    ctx.fillStyle = '#a89a84';
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -h * 0.5 + 7, w, h, 18); ctx.fill();

    // Warm sunlit cream stone face
    const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    g.addColorStop(0, st.held ? '#fffbeb' : '#f7efe0');
    g.addColorStop(1, st.held ? '#fde68a' : '#e3d6c0');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 18); ctx.fill();
    ctx.lineWidth = st.held ? 5 : 4;
    ctx.strokeStyle = st.held ? '#ffb320' : '#2b1d40';
    ctx.stroke();

    ctx.fillStyle = '#2b1d40';
    ctx.font = '900 26px "Baloo 2", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.text || '', 0, 1);
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     6. COMPOSITE SEGMENTED CHILD INTO WORLD WITH SUNSET RIM & SHADOW
     ------------------------------------------------------------------ */
  let compCanvas = null;
  function drawChildInWorld(ctx, videoEl, maskCanvas, cw, ch, litCount) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !maskCanvas) return false;
    try {
      if (!compCanvas && root.document) compCanvas = root.document.createElement('canvas');
      if (!compCanvas) return false;
      const bw = Math.round(cw * 0.5);
      const bh = Math.round(ch * 0.5);
      if (compCanvas.width !== bw || compCanvas.height !== bh) {
        compCanvas.width = bw;
        compCanvas.height = bh;
      }
      const cctx = compCanvas.getContext('2d');
      cctx.clearRect(0, 0, bw, bh);

      // Draw mirrored cover video onto offscreen canvas
      const m = root.MotionVisionCore.coverMetrics(videoEl.videoWidth, videoEl.videoHeight, bw, bh);
      cctx.save();
      cctx.translate(bw, 0);
      cctx.scale(-1, 1);
      cctx.drawImage(videoEl, m.dx, m.dy, m.dw, m.dh);
      cctx.globalCompositeOperation = 'destination-in';
      cctx.drawImage(maskCanvas, m.dx, m.dy, m.dw, m.dh);
      cctx.restore();

      // Warm ground shadow under child's feet
      ctx.save();
      ctx.fillStyle = 'rgba(43, 29, 64, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cw * 0.5, ch * 0.90, cw * 0.16, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw segmented child standing in the world + warm golden rim highlight on sun side (upper-left)
      ctx.shadowColor = `rgba(255, 214, 110, ${(0.25 + (litCount || 0) * 0.10).toFixed(2)})`;
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = -6;
      ctx.shadowOffsetY = -4;
      ctx.drawImage(compCanvas, 0, 0, cw, ch);
      ctx.restore();
      return true;
    } catch (e) {
      return false;
    }
  }

  root.MotionWorldArt = {
    PLACE_PALETTES,
    drawWorldBackLayers,
    drawWorldFrontLayer,
    drawLantern,
    drawGrumble,
    drawActorCharacter,
    drawCloudTarget,
    drawWordStone,
    drawChildInWorld,
    drawPaintedFallbackIcon
  };
})(window);
