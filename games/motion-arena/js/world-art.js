/* ==========================================================================
   LANTERN MOTION ARENA 2 — Pixar-3D Painted Worlds, Grumble Sprites,
   Cached Cloud Targets & Fast Smartboard Rendering (Zero Flat Vector Worlds)
   ========================================================================== */
(function (root) {
  'use strict';

  function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }

  const ART_BASE = './art/';
  const WORLD_ART = {
    beach:      ART_BASE + 'world_beach.webp',
    forest:     ART_BASE + 'world_forest.webp',
    mountain:   ART_BASE + 'world_mountain.webp',
    village:    ART_BASE + 'world_village.webp',
    lighthouse: ART_BASE + 'world_lighthouse.webp'
  };
  const SPRITE_ART = {
    grumbleGrumpy: ART_BASE + 'char_grumble_grumpy.webp',
    grumbleHappy:  ART_BASE + 'char_grumble_happy.webp',
    lanternLit:    ART_BASE + 'prop_lantern_lit.webp'
  };

  const imgCache = new Map();
  function getArt(url) {
    if (!url) return null;
    if (imgCache.has(url)) return imgCache.get(url);
    if (typeof Image === 'undefined') return null;
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
    imgCache.set(url, im);
    return im;
  }

  function preloadWorldArt() {
    Object.values(WORLD_ART).forEach(getArt);
    Object.values(SPRITE_ART).forEach(getArt);
  }
  preloadWorldArt();

  const PLACE_PALETTES = {
    beach:      { name: 'Lantern Beach',      img: WORLD_ART.beach,      skyTop: '#2f98c7', skyBot: '#ffcf6e' },
    forest:     { name: 'Whispering Forest',  img: WORLD_ART.forest,     skyTop: '#3fa9c4', skyBot: '#ffd670' },
    mountain:   { name: 'Sunrise Peaks',      img: WORLD_ART.mountain,   skyTop: '#4f9dff', skyBot: '#ffb960' },
    village:    { name: 'Harbour Village',    img: WORLD_ART.village,    skyTop: '#3ca9d4', skyBot: '#ffd478' },
    lighthouse: { name: 'Starlight Cape',     img: WORLD_ART.lighthouse, skyTop: '#2a7fb8', skyBot: '#ffbe55' }
  };

  /* ------------------------------------------------------------------
     1. PIXAR-3D WORLD BACKDROP (1 fast cover drawImage + warmth wash)
     Each lit lantern (0..5) lifts the cool twilight veil into golden sun!
     ------------------------------------------------------------------ */
  function drawWorldBackLayers(ctx, placeId, cw, ch, litCount, nowMs, camPanX, camZoom) {
    const pal = PLACE_PALETTES[placeId] || PLACE_PALETTES.beach;
    const w = Math.max(0, Math.min(1, (litCount || 0) / 5));
    const pan = (camPanX || 0) * 18;
    const im = getArt(pal.img);

    ctx.save();
    if (camZoom && Math.abs(camZoom - 1) > 0.001) {
      ctx.translate(cw * 0.5, ch * 0.5);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-cw * 0.5, -ch * 0.5);
    }

    if (im && im.complete && im.naturalWidth > 0) {
      // Slight 4% overscan so subtle parallax pan never exposes edges
      const scale = Math.max((cw * 1.05) / im.naturalWidth, (ch * 1.05) / im.naturalHeight);
      const dw = im.naturalWidth * scale;
      const dh = im.naturalHeight * scale;
      const dx = (cw - dw) * 0.5 + pan;
      const dy = (ch - dh) * 0.5;
      ctx.drawImage(im, dx, dy, dw, dh);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(1, pal.skyBot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Dynamic lantern mood lighting: cool twilight tint at 0 lanterns -> sunny golden glow at 5!
    const twilightAlpha = lerp(0.32, 0.0, w);
    if (twilightAlpha > 0.01) {
      ctx.fillStyle = `rgba(22, 34, 68, ${twilightAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, cw, ch);
    }
    const warmAlpha = lerp(0.0, 0.14, w);
    if (warmAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 214, 102, ${warmAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Draw the 5 Island Lanterns along the scenic horizon path
    const lSpacing = Math.min(96, cw * 0.078);
    const startX = cw * 0.5 - lSpacing * 2;
    const ly = ch * 0.77;
    for (let i = 0; i < 5; i++) {
      const lState = i < litCount ? 'bright' : (i === litCount ? 'glowing' : 'off');
      drawLantern(ctx, startX + i * lSpacing, ly, 28, lState, lState === 'bright' ? 1 : 0.4, nowMs + i * 240);
    }

    ctx.restore();
  }

  /* LAYER 5: FRONT — Lightweight floating firefly motes in front of the child's feet */
  function drawWorldFrontLayer(ctx, placeId, cw, ch, litCount, nowMs) {
    const t = nowMs * 0.0016;
    const w = Math.max(0, Math.min(1, (litCount || 0) / 5));
    const count = 6 + Math.round(w * 6);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 1.73;
      const fx = ((cw * (0.08 + ((i * 0.19) % 0.84)) + Math.sin(t + seed) * 26) + cw) % cw;
      const fy = ch * (0.76 + ((i * 0.07) % 0.18)) + Math.cos(t * 1.3 + seed) * 10;
      const alpha = (0.35 + 0.45 * Math.sin(t * 2.4 + seed)) * lerp(0.55, 1.0, w);
      const r = 3 + (i % 3) * 1.8;
      ctx.globalAlpha = Math.max(0.08, alpha);
      ctx.fillStyle = i % 2 === 0 ? '#ffe588' : '#fff8dc';
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     2. PIXAR-3D LANTERN PROP (Off / Glowing / Bright)
     ------------------------------------------------------------------ */
  function drawLantern(ctx, x, y, r, state, glowAmt, nowMs) {
    const pulse = 0.90 + 0.10 * Math.sin(nowMs * 0.005);
    const im = getArt(SPRITE_ART.lanternLit);
    ctx.save();
    ctx.translate(x, y);

    if (state === 'bright' || state === 'glowing') {
      const gr = r * (state === 'bright' ? 2.4 : 1.55) * pulse;
      ctx.fillStyle = state === 'bright' ? 'rgba(255, 224, 116, 0.34)' : 'rgba(255, 210, 96, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    if (im && im.complete && im.naturalWidth > 0) {
      const sz = r * 2.35;
      if (state === 'off') {
        ctx.globalAlpha = 0.42;
      } else if (state === 'glowing') {
        ctx.globalAlpha = 0.78;
      }
      ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
    } else {
      ctx.fillStyle = state === 'bright' ? '#ffc93c' : (state === 'glowing' ? '#d97706' : '#64748b');
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-r * 0.55, -r * 0.65, r * 1.1, r * 1.3, r * 0.35);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     3. GRUMBLE — REAL PIXAR-3D CLOUD CHARACTER WITH LIVING MOTION
     Moods: 'grumpy' | 'curious' | 'surprised' | 'giggling' | 'happy'
     ------------------------------------------------------------------ */
  function drawGrumble(ctx, x, y, scale, opts) {
    const o = opts || {};
    const now = o.nowMs || performance.now();
    const mood = o.mood || 'grumpy';
    const talking = !!o.talking;
    const isHappy = mood === 'happy' || mood === 'giggling' || mood === 'surprised' || (o.litCount || 0) >= 3;
    const im = getArt(isHappy ? SPRITE_ART.grumbleHappy : SPRITE_ART.grumbleGrumpy);

    const breath = Math.sin(now * 0.0034);
    const giggle = (mood === 'giggling' || mood === 'happy') ? Math.abs(Math.sin(now * 0.011)) * 9 : 0;
    const talkBounce = talking ? Math.sin(now * 0.022) * 0.04 : 0;
    const lookDx = Math.max(-1, Math.min(1, ((o.lookX !== undefined ? o.lookX : x) - x) / 360));

    const sc = (scale || 1);
    const sx = sc * (1 + breath * 0.028 + talkBounce);
    const sy = sc * (1 - breath * 0.028 - talkBounce * 0.5);

    ctx.save();
    ctx.translate(x, y + breath * 6 - giggle);
    ctx.rotate(lookDx * 0.08 + (talking ? Math.sin(now * 0.016) * 0.04 : 0));
    ctx.scale(sx, sy);

    // Warm golden aura behind Grumble when happy or speaking
    if (isHappy || talking) {
      ctx.fillStyle = isHappy ? 'rgba(255, 224, 116, 0.28)' : 'rgba(127, 216, 242, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 86 + breath * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (im && im.complete && im.naturalWidth > 0) {
      const sz = 168;
      ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
    } else {
      ctx.fillStyle = isHappy ? '#fff3c4' : '#64748b';
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     4. ACT IT OUT COMPANION CHARACTER (Mirrors child's verb!)
     ------------------------------------------------------------------ */
  function drawActorCharacter(ctx, x, y, scale, verb, progress, isMoving, nowMs) {
    const t = isMoving ? (nowMs * 0.009) : 0;
    ctx.save();
    ctx.translate(x, y + (verb === 'jump' && isMoving ? -Math.abs(Math.sin(t)) * 34 : 0));
    ctx.scale(scale || 1, scale || 1);

    ctx.fillStyle = 'rgba(43, 29, 64, 0.25)';
    ctx.beginPath(); ctx.ellipse(0, 74, 42, 11, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#4f9dff';
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-28, -4, 56, 56, 20); ctx.fill(); ctx.stroke();

    const legSwing = (verb === 'climb' && isMoving) ? Math.sin(t) * 14 : 0;
    ctx.fillStyle = '#2b1d40';
    ctx.beginPath(); ctx.roundRect(-20, 46, 15, 24 + legSwing * 0.3, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(5, 46, 15, 24 - legSwing * 0.3, 7); ctx.fill();

    let lAng = 0.5, rAng = -0.5;
    if (verb === 'climb') { lAng = -2.2 + Math.sin(t) * 0.7; rAng = -2.2 - Math.sin(t) * 0.7; }
    else if (verb === 'row') { lAng = -0.8 + Math.cos(t) * 0.8; rAng = 0.8 - Math.cos(t) * 0.8; }
    else if (verb === 'fly') { lAng = -1.5 + Math.sin(t) * 0.75; rAng = 1.5 - Math.sin(t) * 0.75; }
    else if (verb === 'knock') { lAng = 0.5; rAng = -2.1 + Math.sin(t * 1.6) * 0.35; }
    else if (verb === 'push') { lAng = -1.2 - Math.abs(Math.sin(t)) * 0.4; rAng = 1.2 + Math.abs(Math.sin(t)) * 0.4; }
    else if (verb === 'sleep') { lAng = -2.5; rAng = -2.2; }
    else if (verb === 'jump') { lAng = -2.6; rAng = 2.6; }
    else if (verb === 'freeze') { lAng = -1.4; rAng = 1.4; }

    [[-26, lAng], [26, rAng]].forEach(([ax, ang]) => {
      ctx.save();
      ctx.translate(ax, 8);
      ctx.rotate(ang);
      ctx.fillStyle = '#ffb320';
      ctx.strokeStyle = '#2b1d40';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-8, 0, 16, 40, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(0, -34);
    if (verb === 'sleep') ctx.rotate(0.32);
    ctx.fillStyle = '#ffe0bd';
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2fc58a';
    ctx.beginPath(); ctx.arc(0, -10, 31, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();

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
    ctx.strokeStyle = '#2b1d40';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 9, 9, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     5. CACHED 3D CLOUD TARGET & WORD STONE (Zero per-frame gradient churn!)
     ------------------------------------------------------------------ */
  const cloudSpriteCache = new Map();
  function getCloudSprite(r, rimColor) {
    if (!root.document) return null;
    const key = `${Math.round(r)}_${rimColor || '#bae6fd'}`;
    if (cloudSpriteCache.has(key)) return cloudSpriteCache.get(key);
    const pad = 16;
    const w = Math.ceil(r * 2.5 + pad * 2);
    const h = Math.ceil(r * 2.1 + pad * 2);
    const c = root.document.createElement('canvas');
    c.width = w;
    c.height = h;
    const gctx = c.getContext('2d');
    gctx.translate(w * 0.5, h * 0.5);

    // Soft drop shadow baked once!
    gctx.fillStyle = 'rgba(43, 29, 64, 0.18)';
    gctx.beginPath();
    gctx.ellipse(0, r * 0.62, r * 0.92, r * 0.24, 0, 0, Math.PI * 2);
    gctx.fill();

    const grad = gctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.25);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.72, '#fffaf0');
    grad.addColorStop(1, rimColor || '#bae6fd');
    gctx.fillStyle = grad;
    gctx.strokeStyle = '#2b1d40';
    gctx.lineWidth = 5;

    const puffs = [
      { cx: -r * 0.56, cy: r * 0.12, rr: r * 0.56 },
      { cx:  r * 0.56, cy: r * 0.12, rr: r * 0.56 },
      { cx: -r * 0.30, cy: -r * 0.30, rr: r * 0.56 },
      { cx:  r * 0.30, cy: -r * 0.28, rr: r * 0.54 },
      { cx:  0,        cy: r * 0.04, rr: r * 0.74 }
    ];
    gctx.beginPath();
    puffs.forEach((p) => { gctx.moveTo(p.cx + p.rr, p.cy); gctx.arc(p.cx, p.cy, p.rr, 0, Math.PI * 2); });
    gctx.stroke();
    puffs.forEach((p) => { gctx.beginPath(); gctx.arc(p.cx, p.cy, p.rr, 0, Math.PI * 2); gctx.fill(); });

    if (cloudSpriteCache.size > 24) cloudSpriteCache.clear();
    cloudSpriteCache.set(key, c);
    return c;
  }

  function drawPaintedFallbackIcon(ctx, label, r) {
    ctx.fillStyle = '#ffd670';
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

    const r = o.r;
    const sprite = getCloudSprite(r, o.color);
    if (sprite) {
      ctx.drawImage(sprite, -sprite.width * 0.5, -sprite.height * 0.5);
    }

    if (showPicture) {
      if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
        const sz = r * 1.24;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, -r * 0.06, sz * 0.52, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(imgEl, -sz * 0.52, -r * 0.06 - sz * 0.52, sz * 1.04, sz * 1.04);
        ctx.restore();
      } else {
        drawPaintedFallbackIcon(ctx, (o.word && o.word.label) || o.label, r);
      }
    }

    const lbl = (o.word && o.word.label) || o.label || '';
    if (showLabel && lbl) {
      ctx.font = `900 ${Math.max(19, Math.round(r * 0.30))}px "Baloo 2", "Nunito", sans-serif`;
      const tw = ctx.measureText(lbl).width;
      const pw = Math.max(r * 1.25, tw + 26);
      const ph = Math.max(32, Math.round(r * 0.45));
      const py = r * 0.58;
      ctx.fillStyle = '#2b1d40';
      ctx.beginPath(); ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 15); ctx.fill();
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

    ctx.fillStyle = '#9c8a72';
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -h * 0.5 + 7, w, h, 18); ctx.fill();

    ctx.fillStyle = st.held ? '#fffbeb' : '#faf3e4';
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
     6. FAST COMPOSITE OF SEGMENTED CHILD INTO WORLD (Zero shadowBlur lag!)
     ------------------------------------------------------------------ */
  let compCanvas = null;
  let compCtx = null;
  function drawChildInWorld(ctx, videoEl, maskCanvas, cw, ch, litCount) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !maskCanvas) return false;
    try {
      if (!compCanvas && root.document) {
        compCanvas = root.document.createElement('canvas');
        compCtx = compCanvas.getContext('2d');
      }
      if (!compCanvas || !compCtx) return false;
      const bw = Math.round(cw * 0.5);
      const bh = Math.round(ch * 0.5);
      if (compCanvas.width !== bw || compCanvas.height !== bh) {
        compCanvas.width = bw;
        compCanvas.height = bh;
      }
      compCtx.clearRect(0, 0, bw, bh);

      const m = root.MotionVisionCore.coverMetrics(videoEl.videoWidth, videoEl.videoHeight, bw, bh);
      compCtx.save();
      compCtx.translate(bw, 0);
      compCtx.scale(-1, 1);
      compCtx.drawImage(videoEl, m.dx, m.dy, m.dw, m.dh);
      compCtx.globalCompositeOperation = 'destination-in';
      compCtx.drawImage(maskCanvas, m.dx, m.dy, m.dw, m.dh);
      compCtx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(43, 29, 64, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cw * 0.5, ch * 0.90, cw * 0.16, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(compCanvas, 0, 0, cw, ch);
      ctx.restore();
      return true;
    } catch (e) {
      return false;
    }
  }

  root.MotionWorldArt = {
    PLACE_PALETTES,
    WORLD_ART,
    SPRITE_ART,
    preloadWorldArt,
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
