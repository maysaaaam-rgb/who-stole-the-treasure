/* ==========================================================================
   LANTERN MOTION ARENA — MediaPipe Hand + Pose Landmarker & Touch Engine
   100% Local WebGL Vision (Zero video uploaded) · 4 Hands (2P) + Full Body Pose
   ========================================================================== */
(function (root) {
  'use strict';

  const MP_BUNDLE  = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs';
  const MP_WASM    = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
  const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const POSE_MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  const state = {
    status: 'idle',          // 'idle' | 'loading' | 'camera' | 'touch'
    statusText: 'Ready',
    trackerKind: 'hand',     // 'hand' | 'pose'
    videoEl: null,
    stream: null,
    fileset: null,
    visionMod: null,
    handLandmarker: null,
    poseLandmarker: null,
    lastVideoTime: -1,
    smoothedHands: [],
    touchPointers: new Map(),
    pose: {
      detected: false,
      leanX: 0,              // -1 (left) .. +1 (right)
      noseX: 0.5,
      noseY: 0.4,
      leftHandUp: false,
      rightHandUp: false,
      bothHandsUp: false,
      tPose: false,
      handsOnHead: false,
      leanLeft: false,
      leanRight: false,
      starPose: false,
      landmarks: null
    },
    manualLeanX: 0,          // Keyboard/touch fallback for Mode 3
    manualBoost: false,
    useCamera: false
  };

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return clamp(v, 0, 1); }

  async function ensureFileset() {
    if (!state.visionMod) state.visionMod = await import(MP_BUNDLE);
    if (!state.fileset) state.fileset = await state.visionMod.FilesetResolver.forVisionTasks(MP_WASM);
  }

  async function initCamera(videoEl, trackerKind, onStatus) {
    state.videoEl = videoEl;
    state.trackerKind = trackerKind === 'pose' ? 'pose' : 'hand';
    state.status = 'loading';
    state.statusText = 'Opening camera…';
    if (onStatus) onStatus(state.status, state.statusText);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return fallbackToTouch('No camera detected — Touch / Keyboard Mode active!', onStatus);
    }

    try {
      if (!state.stream) {
        state.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      }
      videoEl.srcObject = state.stream;
      videoEl.playsInline = true;
      videoEl.muted = true;
      await videoEl.play();
    } catch (err) {
      return fallbackToTouch('Camera unavailable — Touch / Keyboard Mode ready!', onStatus);
    }

    state.statusText = state.trackerKind === 'pose' ? 'Loading AI Body Pose Tracker…' : 'Loading AI Hand Tracker…';
    if (onStatus) onStatus(state.status, state.statusText);

    try {
      await ensureFileset();
      if (state.trackerKind === 'pose') {
        if (!state.poseLandmarker) {
          state.poseLandmarker = await state.visionMod.PoseLandmarker.createFromOptions(state.fileset, {
            baseOptions: { modelAssetPath: POSE_MODEL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.45,
            minPosePresenceConfidence: 0.45,
            minTrackingConfidence: 0.45
          });
        }
      } else {
        if (!state.handLandmarker) {
          state.handLandmarker = await state.visionMod.HandLandmarker.createFromOptions(state.fileset, {
            baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 4,
            minHandDetectionConfidence: 0.45,
            minHandPresenceConfidence: 0.45,
            minTrackingConfidence: 0.45
          });
        }
      }
      state.useCamera = true;
      state.status = 'camera';
      state.statusText = state.trackerKind === 'pose' ? 'Live Camera Body Pose ON' : 'Live Camera Hand Tracking ON';
      if (onStatus) onStatus(state.status, state.statusText);
      return true;
    } catch (err) {
      return fallbackToTouch('Offline mode — Touch / Keyboard Controls active!', onStatus);
    }
  }

  function fallbackToTouch(msg, onStatus) {
    state.useCamera = false;
    state.status = 'touch';
    state.statusText = msg || 'Touch / Keyboard Mode active';
    if (onStatus) onStatus(state.status, state.statusText);
    return false;
  }

  function stopCamera() {
    state.useCamera = false;
    if (state.stream) {
      state.stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
      state.stream = null;
    }
    if (state.videoEl) {
      try { state.videoEl.srcObject = null; } catch (e) {}
    }
    state.smoothedHands = [];
    state.touchPointers.clear();
    state.pose.detected = false;
    state.pose.landmarks = null;
  }

  function updateHandsFromCamera(nowMs) {
    if (!state.useCamera || state.trackerKind !== 'hand' || !state.handLandmarker || !state.videoEl) return [];
    const v = state.videoEl;
    if (v.readyState < 2 || v.videoWidth === 0) return state.smoothedHands;
    if (v.currentTime === state.lastVideoTime) return state.smoothedHands;
    state.lastVideoTime = v.currentTime;

    let res = null;
    try { res = state.handLandmarker.detectForVideo(v, nowMs); } catch (e) { return state.smoothedHands; }
    const rawList = (res && res.landmarks) || [];
    const detected = rawList.map((lm) => {
      const tip = lm[8] || lm[9];
      const palm = lm[9] || tip;
      const thumb = lm[4] || tip;
      const x = clamp01(1 - (tip.x * 0.65 + palm.x * 0.35));
      const y = clamp01(tip.y * 0.65 + palm.y * 0.35);
      const pinchDist = Math.hypot((tip.x - thumb.x), (tip.y - thumb.y));
      return { x, y, pinching: pinchDist < 0.065 };
    });

    const nextSlots = [];
    const usedPrev = new Set();
    detected.forEach((d, idx) => {
      let bestPrev = null;
      let bestDist = 0.28;
      state.smoothedHands.forEach((prev, pi) => {
        if (usedPrev.has(pi)) return;
        const dist = Math.hypot(d.x - prev.x, d.y - prev.y);
        if (dist < bestDist) { bestDist = dist; bestPrev = { prev, pi }; }
      });

      if (bestPrev) {
        usedPrev.add(bestPrev.pi);
        const p = bestPrev.prev;
        const alpha = 0.56;
        const nx = p.x + (d.x - p.x) * alpha;
        const ny = p.y + (d.y - p.y) * alpha;
        const dt = Math.max(8, nowMs - (p.lastT || nowMs - 16));
        const vx = (nx - p.x) / (dt / 1000);
        const vy = (ny - p.y) / (dt / 1000);
        const speed = Math.hypot(vx, vy);
        const trail = p.trail.concat([{ x: nx, y: ny, t: nowMs }]).filter((pt) => nowMs - pt.t <= 220);
        nextSlots.push({
          id: p.id, x: nx, y: ny, vx, vy, speed,
          pinching: d.pinching, side: nx < 0.5 ? 'left' : 'right',
          lastT: nowMs, trail
        });
      } else {
        nextSlots.push({
          id: 'h-' + Math.round(nowMs) + '-' + idx,
          x: d.x, y: d.y, vx: 0, vy: 0, speed: 0,
          pinching: d.pinching, side: d.x < 0.5 ? 'left' : 'right',
          lastT: nowMs, trail: [{ x: d.x, y: d.y, t: nowMs }]
        });
      }
    });

    state.smoothedHands = nextSlots;
    return state.smoothedHands;
  }

  function updatePoseFromCamera(nowMs) {
    if (!state.useCamera || state.trackerKind !== 'pose' || !state.poseLandmarker || !state.videoEl) {
      state.pose.detected = false;
      state.pose.leanX += (state.manualLeanX - state.pose.leanX) * 0.22;
      state.pose.bothHandsUp = state.manualBoost;
      return state.pose;
    }
    const v = state.videoEl;
    if (v.readyState < 2 || v.videoWidth === 0) return state.pose;
    if (v.currentTime === state.lastVideoTime) return state.pose;
    state.lastVideoTime = v.currentTime;

    let res = null;
    try { res = state.poseLandmarker.detectForVideo(v, nowMs); } catch (e) { return state.pose; }
    const lm = res && res.landmarks && res.landmarks[0];
    if (!lm || lm.length < 25) {
      state.pose.detected = false;
      return state.pose;
    }

    // Mirror X so pupil's screen-left matches their physical move left
    const mx = (pt) => 1 - pt.x;
    const nose = lm[0], lSh = lm[11], rSh = lm[12], lWr = lm[15], rWr = lm[16], lHip = lm[23], rHip = lm[24];
    const shMidX = (mx(lSh) + mx(rSh)) * 0.5;
    const shMidY = (lSh.y + rSh.y) * 0.5;
    const shSpan = Math.max(0.12, Math.abs(mx(lSh) - mx(rSh)));

    // Combined screen position + upper-body tilt makes steering effortless even when standing still!
    const rawLean = clamp((shMidX - 0.5) * 3.1 + ((mx(nose) - shMidX) / shSpan) * 1.1, -1, 1);
    state.pose.detected = true;
    state.pose.landmarks = lm;
    state.pose.leanX = state.pose.leanX * 0.58 + rawLean * 0.42;
    state.pose.noseX = mx(nose);
    state.pose.noseY = nose.y;

    // Screen-left hand is anatomical right wrist (rWr) when mirrored, and screen-right is lWr
    const leftScreenUp  = rWr.y < rSh.y - 0.08;
    const rightScreenUp = lWr.y < lSh.y - 0.08;
    const bothUp = leftScreenUp && rightScreenUp;
    const wristsWide = Math.abs(mx(lWr) - mx(rWr)) > shSpan * 2.15;
    const wristsLevel = Math.abs(lWr.y - shMidY) < 0.16 && Math.abs(rWr.y - shMidY) < 0.16;
    const nearHead = (Math.hypot(mx(lWr) - mx(nose), lWr.y - nose.y) < shSpan * 1.05) &&
                     (Math.hypot(mx(rWr) - mx(nose), rWr.y - nose.y) < shSpan * 1.05);

    state.pose.leftHandUp = leftScreenUp && !rightScreenUp;
    state.pose.rightHandUp = rightScreenUp && !leftScreenUp;
    state.pose.bothHandsUp = bothUp;
    state.pose.tPose = wristsWide && wristsLevel;
    state.pose.handsOnHead = nearHead;
    state.pose.leanLeft = state.pose.leanX < -0.32;
    state.pose.leanRight = state.pose.leanX > 0.32;
    state.pose.starPose = bothUp && wristsWide;
    return state.pose;
  }

  function pointerDown(pointerId, nx, ny, nowMs) {
    state.touchPointers.set(pointerId, {
      id: 'p-' + pointerId,
      x: clamp01(nx), y: clamp01(ny),
      vx: 0, vy: 0, speed: 0.45,
      pinching: true, side: nx < 0.5 ? 'left' : 'right',
      lastT: nowMs,
      trail: [{ x: clamp01(nx), y: clamp01(ny), t: nowMs }]
    });
    state.manualLeanX = clamp((nx - 0.5) * 2.2, -1, 1);
  }

  function pointerMove(pointerId, nx, ny, nowMs) {
    const p = state.touchPointers.get(pointerId);
    if (!p) return;
    const cx = clamp01(nx), cy = clamp01(ny);
    const dt = Math.max(8, nowMs - p.lastT);
    p.vx = (cx - p.x) / (dt / 1000);
    p.vy = (cy - p.y) / (dt / 1000);
    p.speed = Math.hypot(p.vx, p.vy);
    p.x = cx;
    p.y = cy;
    p.side = cx < 0.5 ? 'left' : 'right';
    p.lastT = nowMs;
    p.trail.push({ x: cx, y: cy, t: nowMs });
    if (p.trail.length > 26) p.trail.shift();
    state.manualLeanX = clamp((cx - 0.5) * 2.2, -1, 1);
  }

  function pointerUp(pointerId) {
    state.touchPointers.delete(pointerId);
  }

  function setManualControl(leanX, boost) {
    if (typeof leanX === 'number') state.manualLeanX = clamp(leanX, -1, 1);
    if (typeof boost === 'boolean') state.manualBoost = boost;
  }

  function getActiveHands(nowMs) {
    const camHands = updateHandsFromCamera(nowMs);
    const touchHands = [];
    state.touchPointers.forEach((p) => {
      p.trail = p.trail.filter((pt) => nowMs - pt.t <= 240);
      touchHands.push(p);
    });
    return camHands.concat(touchHands);
  }

  function getActivePose(nowMs) {
    return updatePoseFromCamera(nowMs);
  }

  root.MotionVision = {
    state,
    initCamera,
    fallbackToTouch,
    stopCamera,
    pointerDown,
    pointerMove,
    pointerUp,
    setManualControl,
    getActiveHands,
    getActivePose
  };
})(window);
