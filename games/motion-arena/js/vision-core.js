/* ==========================================================================
   LANTERN MOTION ARENA 2 — Core Tracking, Coordinate Mapping & Verb Engine
   Pure deterministic math (shared by browser runtime & Node automated tests)
   ========================================================================== */
(function (root) {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return clamp(v, 0, 1); }

  /* ------------------------------------------------------------------
     1. SHARED CAMERA-TO-SCREEN TRANSFORM (Fix #4)
     Matches object-fit: cover drawing EXACTLY (0.0 px error at any aspect!)
     ------------------------------------------------------------------ */
  function coverMetrics(videoW, videoH, canvasW, canvasH) {
    const vw = Math.max(1, Number(videoW) || 1280);
    const vh = Math.max(1, Number(videoH) || 720);
    const cw = Math.max(1, Number(canvasW) || 1280);
    const ch = Math.max(1, Number(canvasH) || 720);
    const sc = Math.max(cw / vw, ch / vh);
    const dw = vw * sc;
    const dh = vh * sc;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    return { vw, vh, cw, ch, sc, dw, dh, dx, dy };
  }

  function cameraToScreen(nx, ny, videoW, videoH, canvasW, canvasH, mirrorX) {
    const m = coverMetrics(videoW, videoH, canvasW, canvasH);
    const rawX = m.dx + nx * m.dw;
    const sx = mirrorX !== false ? (m.cw - rawX) : rawX;
    const sy = m.dy + ny * m.dh;
    return {
      x: sx,
      y: sy,
      nx: sx / m.cw,
      ny: sy / m.ch
    };
  }

  /* ------------------------------------------------------------------
     2. ONE EURO FILTER (Casiez et al., Fix #5)
     Low jitter when still, zero lag during fast arm swings
     ------------------------------------------------------------------ */
  function alphaForCutoff(cutoff, dt) {
    const tau = 1.0 / (2 * Math.PI * Math.max(0.01, cutoff));
    return 1.0 / (1.0 + tau / Math.max(0.001, dt));
  }

  function createOneEuro1D(minCutoff, beta, dCutoff) {
    let xPrev = null;
    let dxPrev = 0;
    let tPrev = null;
    const mc = minCutoff || 1.6;
    const bt = beta !== undefined ? beta : 0.045;
    const dc = dCutoff || 1.0;

    return {
      filter(x, tMs) {
        if (xPrev === null || tPrev === null) {
          xPrev = x;
          dxPrev = 0;
          tPrev = tMs;
          return x;
        }
        const dt = Math.max(0.004, Math.min(0.25, (tMs - tPrev) / 1000));
        const dx = (x - xPrev) / dt;
        const ad = alphaForCutoff(dc, dt);
        const dxHat = dxPrev + ad * (dx - dxPrev);
        const cutoff = mc + bt * Math.abs(dxHat);
        const a = alphaForCutoff(cutoff, dt);
        const xHat = xPrev + a * (x - xPrev);
        xPrev = xHat;
        dxPrev = dxHat;
        tPrev = tMs;
        return xHat;
      },
      reset() { xPrev = null; dxPrev = 0; tPrev = null; }
    };
  }

  /* ------------------------------------------------------------------
     3. HAND TRACKER WITH 260ms PERSISTENCE + NORMALIZED SLICE SPEED
     Fixes #3 (motionless hand = 0 pts), #4 (cover transform), #5 (no drops)
     ------------------------------------------------------------------ */
  function isSliceMotion(hand) {
    if (!hand) return false;
    // Touch/mouse drags explicitly set isTouch=true and use screen-normalized velocity
    const minNormSpeed = hand.isTouch ? 0.55 : 1.75; // hand-spans per second
    const minScreenSpeed = hand.isTouch ? 0.35 : 0.42; // screen-widths per second
    const minDisp = hand.isTouch ? 0.012 : 0.018;
    const disp = hand.stepDisp || 0;
    return (hand.normSpeed >= minNormSpeed || hand.speed >= minScreenSpeed) && disp >= minDisp;
  }

  function createHandTracker(opts) {
    const cfg = Object.assign({
      graceMs: 260,
      matchDist: 0.28,
      trailMs: 240,
      maxHands: 4
    }, opts || {});

    let nextId = 1;
    let slots = [];

    function extractHand(lm, dims) {
      const tip = lm[8] || lm[9] || lm[0];
      const palm = lm[9] || tip;
      const wrist = lm[0] || palm;
      const thumb = lm[4] || tip;
      const rawX = tip.x * 0.62 + palm.x * 0.38;
      const rawY = tip.y * 0.62 + palm.y * 0.38;
      const sc = cameraToScreen(rawX, rawY, dims.videoW, dims.videoH, dims.canvasW, dims.canvasH, true);
      const wristSc = cameraToScreen(wrist.x, wrist.y, dims.videoW, dims.videoH, dims.canvasW, dims.canvasH, true);
      const palmSc = cameraToScreen(palm.x, palm.y, dims.videoW, dims.videoH, dims.canvasW, dims.canvasH, true);
      const handSpan = Math.max(0.055, Math.min(0.32, Math.hypot(palmSc.nx - wristSc.nx, palmSc.ny - wristSc.ny) * 1.9));
      const pinchDist = Math.hypot(tip.x - thumb.x, tip.y - thumb.y);
      return {
        nx: clamp01(sc.nx),
        ny: clamp01(sc.ny),
        sx: sc.x,
        sy: sc.y,
        handSpan,
        pinching: pinchDist < 0.068
      };
    }

    function update(rawLandmarksList, nowMs, dims, playerLock) {
      const d = dims || { videoW: 1280, videoH: 720, canvasW: 1280, canvasH: 720 };
      const list = Array.isArray(rawLandmarksList) ? rawLandmarksList : [];
      let detected = list.map((lm) => extractHand(lm, d));

      if (playerLock && typeof playerLock.filterHands === 'function') {
        detected = playerLock.filterHands(detected, nowMs);
      }

      const usedSlotIdx = new Set();
      const matchedDetIdx = new Set();
      const nextSlots = [];

      // Greedy nearest-neighbor matching to preserve stable IDs
      detected.forEach((det, di) => {
        let bestIdx = -1;
        let bestDist = cfg.matchDist;
        slots.forEach((sl, si) => {
          if (usedSlotIdx.has(si)) return;
          const dist = Math.hypot(det.nx - sl.x, det.ny - sl.y);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = si;
          }
        });

        if (bestIdx >= 0) {
          usedSlotIdx.add(bestIdx);
          matchedDetIdx.add(di);
          const sl = slots[bestIdx];
          const prevX = sl.x, prevY = sl.y;
          const fx = sl.fx.filter(det.nx, nowMs);
          const fy = sl.fy.filter(det.ny, nowMs);
          const dtSec = Math.max(0.008, (nowMs - sl.lastSeenMs) / 1000);
          const vx = (fx - prevX) / dtSec;
          const vy = (fy - prevY) / dtSec;
          const speed = Math.hypot(vx, vy);
          const span = sl.handSpan * 0.7 + det.handSpan * 0.3;
          const stepDisp = Math.hypot(fx - prevX, fy - prevY);
          const trail = sl.trail.concat([{ x: fx, y: fy, sx: fx * d.canvasW, sy: fy * d.canvasH, t: nowMs }])
            .filter((pt) => nowMs - pt.t <= cfg.trailMs);

          nextSlots.push({
            id: sl.id,
            x: fx, y: fy,
            sx: fx * d.canvasW, sy: fy * d.canvasH,
            vx, vy, speed,
            normSpeed: speed / Math.max(0.055, span),
            stepDisp,
            handSpan: span,
            pinching: det.pinching,
            side: fx < 0.5 ? 'left' : 'right',
            lastSeenMs: nowMs,
            lastT: nowMs,
            predicted: false,
            fx: sl.fx, fy: sl.fy,
            trail
          });
        }
      });

      // Spawn new hand slots for unmatched detections
      detected.forEach((det, di) => {
        if (matchedDetIdx.has(di)) return;
        const fx = createOneEuro1D(1.6, 0.045, 1.0);
        const fy = createOneEuro1D(1.6, 0.045, 1.0);
        fx.filter(det.nx, nowMs);
        fy.filter(det.ny, nowMs);
        nextSlots.push({
          id: 'h-' + (nextId++),
          x: det.nx, y: det.ny,
          sx: det.sx, sy: det.sy,
          vx: 0, vy: 0, speed: 0, normSpeed: 0, stepDisp: 0,
          handSpan: det.handSpan,
          pinching: det.pinching,
          side: det.nx < 0.5 ? 'left' : 'right',
          lastSeenMs: nowMs,
          lastT: nowMs,
          predicted: false,
          fx, fy,
          trail: [{ x: det.nx, y: det.ny, sx: det.sx, sy: det.sy, t: nowMs }]
        });
      });

      // Persist missed hands up to graceMs (~260ms) with damped velocity prediction!
      slots.forEach((sl, si) => {
        if (usedSlotIdx.has(si)) return;
        const ageMs = nowMs - sl.lastSeenMs;
        if (ageMs <= cfg.graceMs) {
          const dtSec = Math.max(0.001, (nowMs - sl.lastT) / 1000);
          const damp = Math.pow(0.25, dtSec);
          const pvx = sl.vx * damp;
          const pvy = sl.vy * damp;
          const px = clamp01(sl.x + pvx * dtSec * 0.65);
          const py = clamp01(sl.y + pvy * dtSec * 0.65);
          const trail = sl.trail.concat([{ x: px, y: py, sx: px * d.canvasW, sy: py * d.canvasH, t: nowMs }])
            .filter((pt) => nowMs - pt.t <= cfg.trailMs);
          nextSlots.push({
            id: sl.id,
            x: px, y: py,
            sx: px * d.canvasW, sy: py * d.canvasH,
            vx: pvx, vy: pvy,
            speed: Math.hypot(pvx, pvy),
            normSpeed: Math.hypot(pvx, pvy) / Math.max(0.055, sl.handSpan),
            stepDisp: Math.hypot(px - sl.x, py - sl.y),
            handSpan: sl.handSpan,
            pinching: sl.pinching,
            side: px < 0.5 ? 'left' : 'right',
            lastSeenMs: sl.lastSeenMs,
            lastT: nowMs,
            predicted: true,
            fx: sl.fx, fy: sl.fy,
            trail
          });
        }
      });

      slots = nextSlots.slice(0, cfg.maxHands);
      return slots;
    }

    function predictTo(nowMs, dims) {
      const d = dims || { canvasW: 1280, canvasH: 720 };
      return slots
        .filter((sl) => nowMs - sl.lastSeenMs <= cfg.graceMs)
        .map((sl) => {
          const dtSec = clamp((nowMs - sl.lastT) / 1000, 0, 0.08);
          const px = clamp01(sl.x + sl.vx * dtSec * 0.55);
          const py = clamp01(sl.y + sl.vy * dtSec * 0.55);
          return Object.assign({}, sl, {
            x: px, y: py, sx: px * d.canvasW, sy: py * d.canvasH
          });
        });
    }

    function reset() { slots = []; }

    return { update, predictTo, reset, getSlots: () => slots };
  }

  /* ------------------------------------------------------------------
     4. POSE TRACKER (Fixes #1 Left/Right Hands + #7 Off-Centre Lean Calibration)
     ------------------------------------------------------------------ */
  function createPoseTracker() {
    let calibStartMs = null;
    let calibSamples = [];
    let baselineOffset = 0; // neutral (shMidX - hipMidX) / shSpan
    let calibrated = false;
    let smoothLean = 0;
    const fxLean = createOneEuro1D(1.8, 0.05, 1.0);

    function reset() {
      calibStartMs = null;
      calibSamples = [];
      baselineOffset = 0;
      calibrated = false;
      smoothLean = 0;
      fxLean.reset();
    }

    function update(lm, nowMs) {
      if (!lm || lm.length < 25) {
        return {
          detected: false, calibrated, leanX: 0,
          leftHandUp: false, rightHandUp: false, bothHandsUp: false,
          tPose: false, handsOnHead: false, leanLeft: false, leanRight: false, starPose: false,
          landmarks: null
        };
      }

      const nose = lm[0], lSh = lm[11], rSh = lm[12], lWr = lm[15], rWr = lm[16], lHip = lm[23], rHip = lm[24];
      const shMidX = (lSh.x + rSh.x) * 0.5;
      const shMidY = (lSh.y + rSh.y) * 0.5;
      const hipMidX = (lHip.x + rHip.x) * 0.5;
      const shSpan = Math.max(0.08, Math.abs(lSh.x - rSh.x));

      // Fix #7: Compare shoulders to hips relative to child's neutral 1-second standing baseline.
      // Position in the room (shMidX) NEVER counts as leaning!
      // Sign convention: In raw unmirrored camera, child's OWN left is +x (lSh.x > rSh.x).
      // So leaning child's own LEFT moves shoulders toward +x -> (shMidX - hipMidX) > 0 -> leanX < 0 (left).
      // Leaning child's own RIGHT moves shoulders toward -x -> (shMidX - hipMidX) < 0 -> leanX > 0 (right).
      const relOffset = -(shMidX - hipMidX) / shSpan;

      if (calibStartMs === null) calibStartMs = nowMs;
      if (!calibrated) {
        calibSamples.push(relOffset);
        if (nowMs - calibStartMs >= 900 || calibSamples.length >= 18) {
          const sorted = calibSamples.slice().sort((a, b) => a - b);
          baselineOffset = sorted[Math.floor(sorted.length / 2)] || 0;
          calibrated = true;
        }
      }

      const rawLean = clamp((relOffset - (calibrated ? baselineOffset : 0)) * 2.4, -1, 1);
      smoothLean = clamp(fxLean.filter(rawLean, nowMs), -1, 1);

      // Fix #1: Landmark 15 is ALWAYS the child's OWN left wrist; landmark 16 is ALWAYS their OWN right wrist.
      // Mirroring the video does NOT swap whose hand it is!
      const ownLeftUp  = lWr.y < lSh.y - 0.08;
      const ownRightUp = rWr.y < rSh.y - 0.08;
      const bothUp = ownLeftUp && ownRightUp;
      const wristsWide = Math.abs(lWr.x - rWr.x) > shSpan * 2.05;
      const wristsLevel = Math.abs(lWr.y - shMidY) < 0.16 && Math.abs(rWr.y - shMidY) < 0.16;
      const nearHead = (Math.hypot(lWr.x - nose.x, lWr.y - nose.y) < shSpan * 1.15) &&
                       (Math.hypot(rWr.x - nose.x, rWr.y - nose.y) < shSpan * 1.15);

      return {
        detected: true,
        calibrated,
        landmarks: lm,
        shMidX: 1 - shMidX, // mirrored screen X for display
        shMidY,
        shSpan,
        noseX: 1 - nose.x,
        noseY: nose.y,
        leanX: smoothLean,
        leftHandUp: ownLeftUp && !ownRightUp,
        rightHandUp: ownRightUp && !ownLeftUp,
        bothHandsUp: bothUp,
        tPose: wristsWide && wristsLevel,
        handsOnHead: nearHead,
        leanLeft: smoothLean < -0.26,
        leanRight: smoothLean > 0.26,
        starPose: bothUp && wristsWide
      };
    }

    return { update, reset, isCalibrated: () => calibrated };
  }

  /* ------------------------------------------------------------------
     5. PLAYER LOCK (Stage 1 #9 + Stage 2 #4)
     Follows locked player by position, size & body shape; ignores passers-by
     ------------------------------------------------------------------ */
  function createPlayerLock(opts) {
    const cfg = Object.assign({ missingMs: 2000, players: 1 }, opts || {});
    let locked = null; // { cx, cy, shSpan, lastSeenMs }
    let lockedSplit = { left: null, right: null };

    function poseSig(lm) {
      if (!lm || lm.length < 25) return null;
      const lSh = lm[11], rSh = lm[12], lHip = lm[23], rHip = lm[24];
      const cx = (lSh.x + rSh.x) * 0.5;
      const cy = (lSh.y + rSh.y + lHip.y + rHip.y) * 0.25;
      const shSpan = Math.max(0.05, Math.abs(lSh.x - rSh.x));
      return { cx, cy, shSpan };
    }

    function lockFromPose(lm, nowMs, half) {
      const s = poseSig(lm);
      if (!s) return false;
      const entry = { cx: s.cx, cy: s.cy, shSpan: s.shSpan, lastSeenMs: nowMs };
      if (half === 'left' || half === 'right') {
        lockedSplit[half] = entry;
      } else {
        locked = entry;
      }
      return true;
    }

    function lockFromHand(hand, nowMs, half) {
      if (!hand) return false;
      const entry = { cx: 1 - hand.nx, cy: hand.ny, shSpan: Math.max(0.18, hand.handSpan * 1.4), lastSeenMs: nowMs, handOnly: true };
      if (half === 'left' || half === 'right') lockedSplit[half] = entry;
      else locked = entry;
      return true;
    }

    function scoreMatch(sig, target) {
      if (!sig || !target) return Infinity;
      const dx = Math.abs(sig.cx - target.cx);
      const dy = Math.abs(sig.cy - target.cy);
      const sizeRatio = sig.shSpan / Math.max(0.05, target.shSpan);
      // Reject anyone significantly smaller (walking behind in classroom!) or too far away
      if (sizeRatio < 0.62 || sizeRatio > 1.65) return Infinity;
      if (dx > 0.26 || dy > 0.24) return Infinity;
      return dx * 1.6 + dy + Math.abs(1 - sizeRatio) * 0.6;
    }

    function selectPose(poseList, nowMs) {
      const list = Array.isArray(poseList) ? poseList : [];
      if (!locked) {
        if (!list.length) return null;
        // Pick largest/closest person in foreground
        let best = list[0], bestSpan = -1;
        for (const lm of list) {
          const s = poseSig(lm);
          if (s && s.shSpan > bestSpan) { bestSpan = s.shSpan; best = lm; }
        }
        return best;
      }
      let bestLm = null, bestScore = Infinity, bestSig = null;
      for (const lm of list) {
        const s = poseSig(lm);
        const sc = scoreMatch(s, locked);
        if (sc < bestScore) { bestScore = sc; bestLm = lm; bestSig = s; }
      }
      if (bestLm && bestSig) {
        // Gently adapt lock to natural swaying without jumping to passers-by
        locked.cx = locked.cx * 0.85 + bestSig.cx * 0.15;
        locked.cy = locked.cy * 0.85 + bestSig.cy * 0.15;
        locked.shSpan = locked.shSpan * 0.90 + bestSig.shSpan * 0.10;
        locked.lastSeenMs = nowMs;
      }
      return bestLm;
    }

    function filterHands(hands, nowMs) {
      if (!locked && !lockedSplit.left && !lockedSplit.right) return hands;
      if (cfg.players === 2) {
        return hands.filter((h) => {
          const half = h.nx < 0.5 ? 'left' : 'right';
          const lk = lockedSplit[half];
          if (!lk) return true;
          const ok = Math.abs((1 - h.nx) - lk.cx) < 0.36;
          if (ok) lk.lastSeenMs = nowMs;
          return ok;
        });
      }
      if (!locked) return hands;
      const kept = hands.filter((h) => {
        const rawX = 1 - h.nx;
        const dx = Math.abs(rawX - locked.cx);
        const minSpan = locked.handOnly ? 0.04 : locked.shSpan * 0.24;
        return dx <= Math.max(0.32, locked.shSpan * 1.9) && h.handSpan >= minSpan;
      });
      if (kept.length) locked.lastSeenMs = nowMs;
      return kept;
    }

    function isMissing(nowMs) {
      if (!locked) return false;
      return (nowMs - locked.lastSeenMs) >= cfg.missingMs;
    }

    function placementHint(lm) {
      const s = poseSig(lm);
      if (!s) return 'Stand in the glowing outline and raise one hand!';
      if (s.shSpan > 0.42) return 'Step back a little!';
      if (s.shSpan < 0.12) return 'Step closer!';
      const screenX = 1 - s.cx;
      if (screenX < 0.34) return 'Step right!';
      if (screenX > 0.66) return 'Step left!';
      return 'Great spot! Raise one hand to start!';
    }

    function reset() { locked = null; lockedSplit = { left: null, right: null }; }

    return {
      lockFromPose, lockFromHand, selectPose, filterHands,
      isLocked: () => !!locked,
      isMissing, placementHint, reset,
      getLock: () => locked
    };
  }

  /* ------------------------------------------------------------------
     6. STAGE 3 LANTERN 4: ACT IT OUT — 8 ACTION VERB RECOGNIZER
     climb, row, fly, knock, push, sleep, jump, freeze
     ------------------------------------------------------------------ */
  function createVerbRecognizer() {
    const history = [];
    let currentVerb = '';
    let freezeStartMs = null;
    let sleepHoldMs = 0;

    function clear() {
      history.length = 0;
      freezeStartMs = null;
      sleepHoldMs = 0;
    }

    function rangeOf(vals) {
      let lo = Infinity, hi = -Infinity;
      for (const v of vals) { if (v < lo) lo = v; if (v > hi) hi = v; }
      return hi - lo;
    }

    function evaluate(verb, lm, nowMs) {
      if (verb !== currentVerb) {
        currentVerb = verb;
        clear();
      }
      if (!lm || lm.length < 25) return { matched: false, progress: 0 };

      const nose = lm[0], lEar = lm[7], rEar = lm[8];
      const lSh = lm[11], rSh = lm[12], lWr = lm[15], rWr = lm[16];
      const shSpan = Math.max(0.10, Math.abs(lSh.x - rSh.x));
      const shMidY = (lSh.y + rSh.y) * 0.5;
      const shMidX = (lSh.x + rSh.x) * 0.5;

      history.push({
        t: nowMs,
        shSpan, shMidX, shMidY,
        noseX: nose.x, noseY: nose.y,
        earTilt: (lEar && rEar) ? Math.abs(lEar.y - rEar.y) : 0,
        lX: lWr.x, lY: lWr.y,
        rX: rWr.x, rY: rWr.y
      });
      while (history.length > 0 && nowMs - history[0].t > 2400) history.shift();
      const recent = history.filter((h) => nowMs - h.t <= 1400);

      let progress = 0;
      let matched = false;

      if (verb === 'climb') {
        if (recent.length >= 6) {
          const lRange = rangeOf(recent.map((h) => h.lY));
          const rRange = rangeOf(recent.map((h) => h.rY));
          let antiPhase = 0;
          for (let i = 1; i < recent.length; i++) {
            const dl = recent[i].lY - recent[i - 1].lY;
            const dr = recent[i].rY - recent[i - 1].rY;
            if (dl * dr < -0.0001) antiPhase++;
          }
          const handsHigh = recent.some((h) => h.lY < h.shMidY || h.rY < h.shMidY);
          progress = clamp01(Math.min(lRange, rRange) / (shSpan * 0.75) * (antiPhase >= 3 ? 1 : 0.4));
          matched = handsHigh && lRange > shSpan * 0.48 && rRange > shSpan * 0.48 && antiPhase >= 3;
        }
      } else if (verb === 'row' || verb === 'swim') {
        if (recent.length >= 8) {
          const lxR = rangeOf(recent.map((h) => h.lX));
          const lyR = rangeOf(recent.map((h) => h.lY));
          const rxR = rangeOf(recent.map((h) => h.rX));
          const ryR = rangeOf(recent.map((h) => h.rY));
          const minLoop = Math.min(lxR, lyR, rxR, ryR);
          progress = clamp01(minLoop / (shSpan * 0.42));
          matched = minLoop > shSpan * 0.34;
        }
      } else if (verb === 'fly') {
        if (recent.length >= 6) {
          const lyR = rangeOf(recent.map((h) => h.lY));
          const ryR = rangeOf(recent.map((h) => h.rY));
          let inPhase = 0, wideFrames = 0;
          for (let i = 1; i < recent.length; i++) {
            const dl = recent[i].lY - recent[i - 1].lY;
            const dr = recent[i].rY - recent[i - 1].rY;
            if (dl * dr > 0.00005 && Math.abs(recent[i].lY - recent[i].rY) < 0.16) inPhase++;
            if (Math.abs(recent[i].lX - recent[i].rX) > recent[i].shSpan * 1.75) wideFrames++;
          }
          progress = clamp01(Math.min(lyR, ryR) / (shSpan * 0.65));
          matched = lyR > shSpan * 0.45 && ryR > shSpan * 0.45 && inPhase >= 3 && wideFrames >= 4;
        }
      } else if (verb === 'knock') {
        if (recent.length >= 6) {
          let nearL = 0, nearR = 0;
          const lYs = [], rYs = [];
          for (const h of recent) {
            if (Math.hypot(h.lX - h.noseX, h.lY - h.noseY) < h.shSpan * 1.45) { nearL++; lYs.push(h.lY); }
            if (Math.hypot(h.rX - h.noseX, h.rY - h.noseY) < h.shSpan * 1.45) { nearR++; rYs.push(h.rY); }
          }
          const activeYs = nearR >= nearL ? rYs : lYs;
          const activeNear = Math.max(nearL, nearR);
          const osc = activeYs.length >= 4 ? rangeOf(activeYs) : 0;
          let reversals = 0, lastDir = 0;
          for (let i = 1; i < activeYs.length; i++) {
            const d = activeYs[i] - activeYs[i - 1];
            if (Math.abs(d) > 0.006) {
              const dir = d > 0 ? 1 : -1;
              if (lastDir && dir !== lastDir) reversals++;
              lastDir = dir;
            }
          }
          progress = clamp01((osc / (shSpan * 0.30)) * (reversals >= 1 ? 1 : 0.4));
          matched = activeNear >= 5 && osc > shSpan * 0.24 && reversals >= 2;
        }
      } else if (verb === 'push') {
        if (recent.length >= 6) {
          const spreads = recent.map((h) => Math.abs(h.lX - h.rX));
          const spreadGain = Math.max(...spreads) - Math.min(...spreads);
          const chestFrames = recent.filter((h) => Math.abs(h.lY - h.shMidY) < 0.18 && Math.abs(h.rY - h.shMidY) < 0.18).length;
          progress = clamp01(spreadGain / (shSpan * 0.72));
          matched = chestFrames >= 5 && spreadGain > shSpan * 0.58;
        }
      } else if (verb === 'sleep') {
        const handsTogether = Math.hypot(lWr.x - rWr.x, lWr.y - rWr.y) < shSpan * 0.55;
        const nearFace = Math.hypot((lWr.x + rWr.x) * 0.5 - nose.x, (lWr.y + rWr.y) * 0.5 - nose.y) < shSpan * 0.85;
        const headTilted = (lEar && rEar && Math.abs(lEar.y - rEar.y) > 0.018) || Math.abs(nose.x - shMidX) > 0.02;
        if (handsTogether && nearFace && headTilted) {
          const dt = history.length >= 2 ? Math.min(120, nowMs - history[history.length - 2].t) : 50;
          sleepHoldMs += dt;
        } else {
          sleepHoldMs = Math.max(0, sleepHoldMs - 40);
        }
        progress = clamp01(sleepHoldMs / 600);
        matched = sleepHoldMs >= 550;
      } else if (verb === 'jump') {
        if (recent.length >= 6) {
          const baseShY = recent[0].shMidY;
          let minShY = baseShY, roseIdx = -1;
          recent.forEach((h, idx) => {
            if (h.shMidY < minShY) { minShY = h.shMidY; roseIdx = idx; }
          });
          const lift = baseShY - minShY;
          const cameDown = roseIdx >= 0 && roseIdx < recent.length - 1 && (recent[recent.length - 1].shMidY - minShY) > shSpan * 0.18;
          progress = clamp01(lift / (shSpan * 0.36));
          matched = lift > shSpan * 0.32 && cameDown;
        }
      } else if (verb === 'freeze') {
        if (history.length >= 2) {
          const prev = history[history.length - 2];
          const cur = history[history.length - 1];
          const dtSec = Math.max(0.01, (cur.t - prev.t) / 1000);
          const motion = (
            Math.hypot(cur.lX - prev.lX, cur.lY - prev.lY) +
            Math.hypot(cur.rX - prev.rX, cur.rY - prev.rY) +
            Math.hypot(cur.shMidX - prev.shMidX, cur.shMidY - prev.shMidY)
          ) / (dtSec * Math.max(0.10, cur.shSpan));
          if (motion < 0.25) {
            if (freezeStartMs === null) freezeStartMs = nowMs;
          } else {
            freezeStartMs = null;
          }
          const held = freezeStartMs === null ? 0 : (nowMs - freezeStartMs);
          progress = clamp01(held / 2000);
          matched = held >= 1950;
        }
      }

      return { matched, progress };
    }

    return { evaluate, clear };
  }

  root.MotionVisionCore = {
    coverMetrics,
    cameraToScreen,
    createOneEuro1D,
    createHandTracker,
    isSliceMotion,
    createPoseTracker,
    createPlayerLock,
    createVerbRecognizer
  };
})(typeof window !== 'undefined' ? window : globalThis);
