/* ==========================================================================
   LANTERN MOTION ARENA 2 — Local MediaPipe Vision, Player Lock & Auto Quality
   100% Local AI (zero external CDNs, zero video uploaded/saved)
   Fixes #1, #3, #4, #5, #7, #9, #10, #11, #12, #13, #14, #15 + Stage 2 Engine
   ========================================================================== */
(function (root) {
  'use strict';

  const VC = root.MotionVisionCore;

  // Fix #10: 100% local vendored MediaPipe files & models (zero external internet needed!)
  // Resolve relative to index.html (not js/) so dynamic import() never looks inside js/vendor/
  const PAGE_BASE  = (root.location && root.location.href) ? root.location.href : 'http://localhost/games/motion-arena/index.html';
  const MP_BUNDLE  = new URL('./vendor/mediapipe/vision_bundle.mjs', PAGE_BASE).href;
  const MP_WASM    = new URL('./vendor/mediapipe/wasm', PAGE_BASE).href;
  const HAND_MODEL = new URL('./vendor/mediapipe/models/hand_landmarker.task', PAGE_BASE).href;
  const POSE_MODEL = new URL('./vendor/mediapipe/models/pose_landmarker_lite.task', PAGE_BASE).href;
  const SEG_MODEL  = new URL('./vendor/mediapipe/models/selfie_segmenter_landscape.tflite', PAGE_BASE).href;

  const CAM_STORE_KEY = 'ma_camera_device_id_v1';
  const IDLE_OFF_MS = 60000;
  const TRACK_INTERVAL_MS = 52; // ~19 Hz tracking; game renders at 60 fps with velocity prediction!

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return clamp(v, 0, 1); }

  const handTracker = VC.createHandTracker();
  const poseTracker = VC.createPoseTracker();
  const playerLock  = VC.createPlayerLock();
  const verbRec     = VC.createVerbRecognizer();

  const state = {
    status: 'idle',            // 'idle' | 'loading' | 'camera' | 'touch' | 'error'
    statusText: 'Ready',
    errorKind: '',             // '' | 'no_camera' | 'permission' | 'in_use' | 'ai_missing' | 'unknown'
    errorDetail: '',
    trackerKind: 'hand',       // 'hand' | 'pose'
    delegate: '',              // 'GPU' | 'CPU' | 'SIM' | ''
    cameraName: '',
    selectedDeviceId: '',
    cameras: [],
    videoEl: null,
    stream: null,
    fileset: null,
    visionMod: null,
    handLandmarker: null,
    poseLandmarker: null,
    segmenter: null,
    segEnabled: true,
    segMaskCanvas: null,
    segMaskCtx: null,
    segImgData: null,
    lastSegMs: 0,
    lastLightMs: 0,
    lastTrackMs: 0,
    lastTrackCostMs: 0,
    lastVideoTime: -1,
    lastActivityMs: Date.now(),
    lightLevel: 128,
    qualityTier: 0,            // 0=full (1280x720 + seg + fx), 1=medium (640x360), 2=low (no seg, light fx)
    lowFpsSince: 0,
    renderFps: 60,
    useCamera: false,
    simMode: false,
    simFrame: null,
    touchPointers: new Map(),
    pose: {
      detected: false, calibrated: false, leanX: 0, noseX: 0.5, noseY: 0.4,
      leftHandUp: false, rightHandUp: false, bothHandsUp: false,
      tPose: false, handsOnHead: false, leanLeft: false, leanRight: false, starPose: false,
      landmarks: null
    },
    manualLeanX: 0,
    manualBoost: false,
    initSeq: 0
  };

  try {
    state.selectedDeviceId = (root.localStorage && root.localStorage.getItem(CAM_STORE_KEY)) || '';
  } catch (e) {}

  let idleTimer = 0;

  function touchActivity() {
    state.lastActivityMs = Date.now();
  }

  function startIdleWatch() {
    clearInterval(idleTimer);
    idleTimer = setInterval(() => {
      if (state.stream && Date.now() - state.lastActivityMs > IDLE_OFF_MS) {
        stopCamera('Camera paused after 60s without play.');
      }
    }, 5000);
  }

  // Fix #15: Turn camera off immediately whenever the tab/page is hidden
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('visibilitychange', () => {
      if (root.document.hidden && state.stream) {
        stopCamera('Camera turned off while page is hidden.');
      }
    });
  }

  /* Fix #12: Camera selector list + remember choice on this device */
  async function listCameras() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      state.cameras = [];
      return [];
    }
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      state.cameras = devs.filter((d) => d.kind === 'videoinput').map((d, i) => ({
        deviceId: d.deviceId,
        label: d.label || ('Camera ' + (i + 1))
      }));
      return state.cameras;
    } catch (e) {
      return state.cameras;
    }
  }

  function setCameraDevice(deviceId) {
    state.selectedDeviceId = String(deviceId || '');
    try { if (root.localStorage) root.localStorage.setItem(CAM_STORE_KEY, state.selectedDeviceId); } catch (e) {}
    if (state.stream) {
      // Restart with new camera on next frame/round
      stopCamera();
    }
  }

  /* Fix #11: Specific honest error diagnosis (NO swallowed catch blocks!) */
  function classifyCameraError(err) {
    const name = String((err && err.name) || '');
    const msg = String((err && err.message) || err || '');
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || /no camera|not found/i.test(msg)) {
      return { kind: 'no_camera', text: 'No camera found on this computer.' };
    }
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || /permission|denied/i.test(msg)) {
      return { kind: 'permission', text: 'Camera permission was refused. Allow camera access in the browser bar.' };
    }
    if (name === 'NotReadableError' || name === 'TrackStartError' || /in use|readable|busy/i.test(msg)) {
      return { kind: 'in_use', text: 'Camera is being used by another program. Close Zoom/Camera app and tap Try again.' };
    }
    return { kind: 'unknown', text: 'Camera error: ' + (msg || name || 'could not open camera') };
  }

  async function ensureFileset() {
    if (!state.visionMod) state.visionMod = await import(MP_BUNDLE);
    if (!state.fileset) state.fileset = await state.visionMod.FilesetResolver.forVisionTasks(MP_WASM);
  }

  /* Fix #14: GPU -> CPU -> Touch fallback */
  async function createTaskWithFallback(createFn, modelPath, extraOpts) {
    const delegates = ['GPU', 'CPU'];
    let lastErr = null;
    for (const del of delegates) {
      try {
        const inst = await createFn(state.fileset, Object.assign({
          baseOptions: { modelAssetPath: modelPath, delegate: del },
          runningMode: 'VIDEO'
        }, extraOpts));
        state.delegate = del;
        return inst;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('AI model failed on both GPU and CPU');
  }

  async function initCamera(videoEl, trackerKind, onStatus, opts) {
    const token = ++state.initSeq;
    const isAborted = () => token !== state.initSeq;
    state.videoEl = videoEl;
    state.trackerKind = trackerKind === 'pose' ? 'pose' : 'hand';
    state.errorKind = '';
    state.errorDetail = '';
    touchActivity();

    if (state.simMode) {
      state.useCamera = true;
      state.delegate = 'SIM';
      state.status = 'camera';
      state.statusText = 'Simulated Camera Ready';
      if (onStatus) onStatus(state.status, state.statusText, state);
      return true;
    }

    state.status = 'loading';
    state.statusText = 'Opening camera…';
    if (onStatus) onStatus(state.status, state.statusText, state);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      state.errorKind = 'no_camera';
      state.errorDetail = 'Browser has no camera support on this device.';
      return fallbackToTouch(state.errorDetail, onStatus, 'no_camera');
    }

    const wantW = state.qualityTier >= 1 ? 640 : 1280;
    const wantH = state.qualityTier >= 1 ? 360 : 720;

    // Fix #15: Reuse warm camera stream if still live!
    const streamAlive = state.stream && state.stream.getVideoTracks().some((t) => t.readyState === 'live');
    if (!streamAlive) {
      try {
        const videoConstraints = state.selectedDeviceId
          ? { deviceId: { exact: state.selectedDeviceId }, width: { ideal: wantW }, height: { ideal: wantH } }
          : { facingMode: 'user', width: { ideal: wantW }, height: { ideal: wantH } };
        let stream = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
        } catch (exactErr) {
          if (state.selectedDeviceId && (exactErr.name === 'OverconstrainedError' || exactErr.name === 'NotFoundError')) {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: wantW }, height: { ideal: wantH } }, audio: false });
          } else {
            throw exactErr;
          }
        }
        // Fix #13: If user pressed X while getUserMedia was pending, turn camera off immediately!
        if (isAborted()) {
          stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
          return false;
        }
        state.stream = stream;
        const tr = stream.getVideoTracks()[0];
        state.cameraName = (tr && tr.label) || 'Webcam';
        listCameras();
      } catch (err) {
        if (isAborted()) return false;
        const diag = classifyCameraError(err);
        state.errorKind = diag.kind;
        state.errorDetail = diag.text;
        return fallbackToTouch(diag.text, onStatus, diag.kind);
      }
    }

    try {
      if (videoEl.srcObject !== state.stream) videoEl.srcObject = state.stream;
      videoEl.playsInline = true;
      videoEl.muted = true;
      await videoEl.play();
    } catch (err) {
      if (isAborted()) return false;
      state.errorKind = 'unknown';
      state.errorDetail = 'Could not start camera preview: ' + (err.message || err);
      return fallbackToTouch(state.errorDetail, onStatus, 'unknown');
    }

    if (isAborted()) { stopCamera(); return false; }

    state.statusText = state.trackerKind === 'pose' ? 'Loading local AI Body Tracker…' : 'Loading local AI Hand Tracker…';
    if (onStatus) onStatus(state.status, state.statusText, state);

    try {
      await ensureFileset();
      if (isAborted()) { stopCamera(); return false; }

      if (state.trackerKind === 'pose') {
        if (!state.poseLandmarker) {
          state.poseLandmarker = await createTaskWithFallback(
            (fs, o) => state.visionMod.PoseLandmarker.createFromOptions(fs, o),
            POSE_MODEL,
            { numPoses: 2, minPoseDetectionConfidence: 0.45, minPosePresenceConfidence: 0.45, minTrackingConfidence: 0.45 }
          );
        }
      } else {
        if (!state.handLandmarker) {
          state.handLandmarker = await createTaskWithFallback(
            (fs, o) => state.visionMod.HandLandmarker.createFromOptions(fs, o),
            HAND_MODEL,
            { numHands: 4, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.45 }
          );
        }
      }

      // Optional local body cutout AI for "The child in the world" (never blocks startup if unavailable)
      if (opts && opts.wantCutout && state.qualityTier < 2 && !state.segmenter && state.visionMod.ImageSegmenter) {
        try {
          state.segmenter = await createTaskWithFallback(
            (fs, o) => state.visionMod.ImageSegmenter.createFromOptions(fs, o),
            SEG_MODEL,
            { outputCategoryMask: false, outputConfidenceMasks: true }
          );
        } catch (segErr) {
          state.segEnabled = false;
        }
      }

      if (isAborted()) { stopCamera(); return false; }

      state.useCamera = true;
      state.status = 'camera';
      state.statusText = (state.trackerKind === 'pose' ? 'Body Pose ON' : 'Hand Tracking ON') + (state.delegate ? ` (${state.delegate})` : '');
      startIdleWatch();
      if (onStatus) onStatus(state.status, state.statusText, state);
      return true;
    } catch (err) {
      if (isAborted()) return false;
      state.errorKind = 'ai_missing';
      state.errorDetail = 'Local AI model could not load: ' + String((err && err.message) || err);
      return fallbackToTouch(state.errorDetail, onStatus, 'ai_missing');
    }
  }

  function fallbackToTouch(msg, onStatus, errKind) {
    state.useCamera = false;
    state.status = 'touch';
    state.statusText = msg || 'Touch / Keyboard Mode active';
    if (errKind) state.errorKind = errKind;
    if (onStatus) onStatus(state.status, state.statusText, state);
    return false;
  }

  function stopCamera(reason) {
    state.initSeq += 1; // Cancels any in-flight getUserMedia or model load!
    state.useCamera = false;
    state.status = 'idle';
    clearInterval(idleTimer);
    if (state.stream) {
      state.stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
      state.stream = null;
    }
    if (state.videoEl) {
      try { state.videoEl.srcObject = null; } catch (e) {}
    }
    handTracker.reset();
    poseTracker.reset();
    playerLock.reset();
    verbRec.clear();
    state.touchPointers.clear();
    state.pose.detected = false;
    state.pose.landmarks = null;
    if (reason) state.statusText = reason;
  }

  /* Automatic quality scaling (Stage 2 #2): < 45 fps for 3s drops camera res first, then effects */
  function reportFrameTiming(nowMs, dtSec) {
    const instFps = 1 / Math.max(0.004, dtSec);
    state.renderFps = state.renderFps * 0.9 + instFps * 0.1;
    if (state.renderFps < 45) {
      if (!state.lowFpsSince) state.lowFpsSince = nowMs;
      else if (nowMs - state.lowFpsSince >= 3000 && state.qualityTier < 2) {
        state.qualityTier += 1;
        state.lowFpsSince = nowMs;
        if (state.qualityTier === 1 && state.stream) {
          const tr = state.stream.getVideoTracks()[0];
          if (tr && tr.applyConstraints) {
            tr.applyConstraints({ width: { ideal: 640 }, height: { ideal: 360 } }).catch(() => {});
          }
        } else if (state.qualityTier >= 2) {
          state.segEnabled = false;
        }
      }
    } else {
      state.lowFpsSince = 0;
    }
  }

  /* Light level estimator for Get Ready screen & teacher test panel (nothing saved) */
  let lightCanvas = null;
  function sampleLightLevel(v, nowMs) {
    if (!v || v.readyState < 2 || !v.videoWidth) return state.lightLevel;
    const t = nowMs || performance.now();
    if (t - state.lastLightMs < 420) return state.lightLevel;
    state.lastLightMs = t;
    try {
      if (!lightCanvas && root.document) {
        lightCanvas = root.document.createElement('canvas');
        lightCanvas.width = 32;
        lightCanvas.height = 18;
      }
      if (!lightCanvas) return state.lightLevel;
      const lctx = lightCanvas.getContext('2d', { willReadFrequently: true });
      lctx.drawImage(v, 0, 0, 32, 18);
      const data = lctx.getImageData(0, 0, 32, 18).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      state.lightLevel = Math.round(sum / (32 * 18));
    } catch (e) {}
    return state.lightLevel;
  }

  /* Local body cutout mask for "The child in the world" */
  function getBodyCutoutCanvas(nowMs) {
    if (!state.useCamera || !state.segEnabled || !state.segmenter || !state.videoEl) return null;
    const v = state.videoEl;
    if (v.readyState < 2 || !v.videoWidth) return state.segMaskCanvas;
    if (nowMs - state.lastSegMs < 75 && state.segMaskCanvas) return state.segMaskCanvas;
    state.lastSegMs = nowMs;
    try {
      const res = state.segmenter.segmentForVideo(v, nowMs);
      const mask = res && res.confidenceMasks && res.confidenceMasks[0];
      if (!mask) return state.segMaskCanvas;
      const mw = mask.width, mh = mask.height;
      const floats = mask.getAsFloat32Array();
      if (!state.segMaskCanvas && root.document) {
        state.segMaskCanvas = root.document.createElement('canvas');
        state.segMaskCtx = state.segMaskCanvas.getContext('2d');
      }
      if (state.segMaskCanvas.width !== mw || state.segMaskCanvas.height !== mh) {
        state.segMaskCanvas.width = mw;
        state.segMaskCanvas.height = mh;
        state.segImgData = state.segMaskCtx.createImageData(mw, mh);
      }
      if (!state.segImgData) state.segImgData = state.segMaskCtx.createImageData(mw, mh);
      const imgData = state.segImgData;
      const d = imgData.data;
      for (let i = 0; i < floats.length; i++) {
        const conf = floats[i];
        const a = clamp((conf - 0.35) / 0.45, 0, 1);
        const p = i * 4;
        d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = Math.round(a * 255);
      }
      state.segMaskCtx.putImageData(imgData, 0, 0);
      if (typeof mask.close === 'function') mask.close();
      return state.segMaskCanvas;
    } catch (e) {
      state.segEnabled = false;
      return null;
    }
  }

  function currentDims(canvasW, canvasH) {
    const v = state.videoEl;
    const vw = (state.simMode && state.simFrame && state.simFrame.videoW) || (v && v.videoWidth) || 1280;
    const vh = (state.simMode && state.simFrame && state.simFrame.videoH) || (v && v.videoHeight) || 720;
    return { videoW: vw, videoH: vh, canvasW: canvasW || 1280, canvasH: canvasH || 720 };
  }

  function updateHandsFromCamera(nowMs, canvasW, canvasH) {
    const dims = currentDims(canvasW, canvasH);
    if (state.simMode && state.simFrame) {
      if (nowMs - state.lastTrackMs >= 16) {
        state.lastTrackMs = nowMs;
        handTracker.update(state.simFrame.hands || [], nowMs, dims, playerLock);
      }
      return handTracker.predictTo(nowMs, dims);
    }
    if (!state.useCamera || state.trackerKind !== 'hand' || !state.handLandmarker || !state.videoEl) return [];
    const v = state.videoEl;
    if (v.readyState < 2 || v.videoWidth === 0) return handTracker.predictTo(nowMs, dims);

    // Stage 2 #1: Track at ~19 Hz, render at 60 fps with predicted positions between readings
    if (nowMs - state.lastTrackMs >= TRACK_INTERVAL_MS && v.currentTime !== state.lastVideoTime) {
      state.lastVideoTime = v.currentTime;
      state.lastTrackMs = nowMs;
      const t0 = performance.now();
      try {
        const res = state.handLandmarker.detectForVideo(v, nowMs);
        state.lastTrackCostMs = Math.round((performance.now() - t0) * 10) / 10;
        handTracker.update((res && res.landmarks) || [], nowMs, dims, playerLock);
      } catch (e) {
        state.errorDetail = 'Hand detection hiccup: ' + String(e && e.message || e);
      }
    }
    return handTracker.predictTo(nowMs, dims);
  }

  function updatePoseFromCamera(nowMs, canvasW, canvasH) {
    if (state.simMode && state.simFrame) {
      const poses = state.simFrame.poses || [];
      const chosen = playerLock.selectPose(poses, nowMs);
      state.pose = poseTracker.update(chosen, nowMs);
      return state.pose;
    }
    if (!state.useCamera || state.trackerKind !== 'pose' || !state.poseLandmarker || !state.videoEl) {
      state.pose.detected = false;
      state.pose.leanX += (state.manualLeanX - state.pose.leanX) * 0.22;
      state.pose.leanLeft = state.pose.leanX < -0.26;
      state.pose.leanRight = state.pose.leanX > 0.26;
      state.pose.bothHandsUp = state.manualBoost;
      return state.pose;
    }
    const v = state.videoEl;
    if (v.readyState < 2 || v.videoWidth === 0) return state.pose;
    if (nowMs - state.lastTrackMs < TRACK_INTERVAL_MS || v.currentTime === state.lastVideoTime) return state.pose;

    state.lastVideoTime = v.currentTime;
    state.lastTrackMs = nowMs;
    const t0 = performance.now();
    try {
      const res = state.poseLandmarker.detectForVideo(v, nowMs);
      state.lastTrackCostMs = Math.round((performance.now() - t0) * 10) / 10;
      const poses = (res && res.landmarks) || [];
      const chosen = playerLock.selectPose(poses, nowMs);
      state.pose = poseTracker.update(chosen, nowMs);
    } catch (e) {
      state.errorDetail = 'Pose detection hiccup: ' + String(e && e.message || e);
    }
    return state.pose;
  }

  function pointerDown(pointerId, nx, ny, nowMs, canvasW, canvasH) {
    touchActivity();
    const cx = clamp01(nx), cy = clamp01(ny);
    const cw = canvasW || 1280, ch = canvasH || 720;
    state.touchPointers.set(pointerId, {
      id: 'p-' + pointerId,
      isTouch: true,
      x: cx, y: cy, sx: cx * cw, sy: cy * ch,
      vx: 0, vy: 0, speed: 0, normSpeed: 0, stepDisp: 0,
      handSpan: 0.14,
      pinching: true, side: cx < 0.5 ? 'left' : 'right',
      lastT: nowMs,
      trail: [{ x: cx, y: cy, sx: cx * cw, sy: cy * ch, t: nowMs }]
    });
    state.manualLeanX = clamp((cx - 0.5) * 2.2, -1, 1);
  }

  function pointerMove(pointerId, nx, ny, nowMs, canvasW, canvasH) {
    touchActivity();
    const p = state.touchPointers.get(pointerId);
    if (!p) return;
    const cx = clamp01(nx), cy = clamp01(ny);
    const cw = canvasW || 1280, ch = canvasH || 720;
    const dt = Math.max(8, nowMs - p.lastT) / 1000;
    const dx = cx - p.x, dy = cy - p.y;
    p.vx = dx / dt;
    p.vy = dy / dt;
    p.stepDisp = Math.hypot(dx, dy);
    p.speed = Math.hypot(p.vx, p.vy);
    p.normSpeed = p.speed / 0.14;
    p.x = cx; p.y = cy;
    p.sx = cx * cw; p.sy = cy * ch;
    p.side = cx < 0.5 ? 'left' : 'right';
    p.lastT = nowMs;
    p.trail.push({ x: cx, y: cy, sx: p.sx, sy: p.sy, t: nowMs });
    if (p.trail.length > 26) p.trail.shift();
    state.manualLeanX = clamp((cx - 0.5) * 2.2, -1, 1);
  }

  function pointerUp(pointerId) {
    state.touchPointers.delete(pointerId);
  }

  function setManualControl(leanX, boost) {
    touchActivity();
    if (typeof leanX === 'number') state.manualLeanX = clamp(leanX, -1, 1);
    if (typeof boost === 'boolean') state.manualBoost = boost;
  }

  function getActiveHands(nowMs, canvasW, canvasH) {
    const camHands = updateHandsFromCamera(nowMs, canvasW, canvasH);
    const touchHands = [];
    state.touchPointers.forEach((p) => {
      p.trail = p.trail.filter((pt) => nowMs - pt.t <= 240);
      touchHands.push(p);
    });
    return camHands.concat(touchHands);
  }

  function getActivePose(nowMs, canvasW, canvasH) {
    return updatePoseFromCamera(nowMs, canvasW, canvasH);
  }

  function injectSimFrame(frame) {
    state.simMode = !!frame;
    state.simFrame = frame || null;
    if (frame) {
      state.useCamera = true;
      state.status = 'camera';
      state.delegate = 'SIM';
    }
  }

  root.MotionVision = {
    state,
    core: VC,
    playerLock,
    verbRec,
    poseTracker,
    handTracker,
    initCamera,
    fallbackToTouch,
    stopCamera,
    listCameras,
    setCameraDevice,
    touchActivity,
    reportFrameTiming,
    sampleLightLevel,
    getBodyCutoutCanvas,
    currentDims,
    pointerDown,
    pointerMove,
    pointerUp,
    setManualControl,
    getActiveHands,
    getActivePose,
    injectSimFrame
  };
})(window);
