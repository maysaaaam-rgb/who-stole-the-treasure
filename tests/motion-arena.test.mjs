import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const readRel = (p) => fs.readFileSync(new URL(p, ROOT), 'utf8');

function loadCoreModules() {
  const sandbox = {
    console, Math, Date, Map, Set, Array, Object, Number, String, Boolean, Promise,
    performance: { now: () => 0 }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  for (const rel of ['games/motion-arena/js/vision-core.js', 'games/motion-arena/js/teaching-engine.js']) {
    const u = new URL(rel, ROOT);
    if (fs.existsSync(u)) {
      vm.runInContext(fs.readFileSync(u, 'utf8'), sandbox, { filename: rel });
    }
  }
  return sandbox;
}

function makePoseLandmarks({ cx = 0.5, shSpan = 0.24, shY = 0.42, hipOffset = 0, lWrX = null, lWrY = 0.65, rWrX = null, rWrY = 0.65, noseOffset = 0, earTilt = 0 } = {}) {
  // Raw camera normalized coords (unmirrored: person facing camera has their own left shoulder at higher x = cx + shSpan/2)
  const lm = Array.from({ length: 33 }, () => ({ x: cx, y: shY + 0.15, z: 0, visibility: 0.99 }));
  const shCx = cx + hipOffset;
  lm[0]  = { x: shCx + noseOffset, y: shY - 0.14, z: 0, visibility: 0.99 };           // nose
  lm[7]  = { x: shCx + 0.05, y: shY - 0.14 + earTilt, z: 0, visibility: 0.99 };      // left ear
  lm[8]  = { x: shCx - 0.05, y: shY - 0.14 - earTilt, z: 0, visibility: 0.99 };      // right ear
  lm[11] = { x: shCx + shSpan * 0.5, y: shY, z: 0, visibility: 0.99 };               // child's OWN left shoulder
  lm[12] = { x: shCx - shSpan * 0.5, y: shY, z: 0, visibility: 0.99 };               // child's OWN right shoulder
  lm[13] = { x: shCx + shSpan * 0.6, y: shY + 0.13, z: 0, visibility: 0.99 };        // left elbow
  lm[14] = { x: shCx - shSpan * 0.6, y: shY + 0.13, z: 0, visibility: 0.99 };        // right elbow
  lm[15] = { x: lWrX !== null ? lWrX : shCx + shSpan * 0.62, y: lWrY, z: 0, visibility: 0.99 }; // child's OWN left wrist
  lm[16] = { x: rWrX !== null ? rWrX : shCx - shSpan * 0.62, y: rWrY, z: 0, visibility: 0.99 }; // child's OWN right wrist
  lm[23] = { x: cx + shSpan * 0.35, y: shY + 0.30, z: 0, visibility: 0.99 };         // left hip
  lm[24] = { x: cx - shSpan * 0.35, y: shY + 0.30, z: 0, visibility: 0.99 };         // right hip
  return lm;
}

/* ==========================================================================
   STAGE 1 REGRESSION TESTS (ALL 15 REPORTED PROBLEMS)
   ========================================================================== */

test('Stage 1 #1: Child own LEFT hand (landmark 15) gives leftHandUp, own RIGHT hand (16) gives rightHandUp — 8/8 cases', () => {
  const sb = loadCoreModules();
  assert.ok(sb.MotionVisionCore, 'vision-core.js must exist and export MotionVisionCore');
  const VC = sb.MotionVisionCore;

  // Test 4 left-hand-up positions & 4 right-hand-up positions (even off-centre)
  for (const cx of [0.32, 0.45, 0.55, 0.68]) {
    const trackerL = VC.createPoseTracker();
    const lmLeftUp = makePoseLandmarks({ cx, lWrY: 0.18, rWrY: 0.68 });
    const pL = trackerL.update(lmLeftUp, 1000);
    assert.equal(pL.leftHandUp, true, `cx=${cx}: own left hand (lm 15) must set leftHandUp=true`);
    assert.equal(pL.rightHandUp, false, `cx=${cx}: own left hand must NOT set rightHandUp`);

    const trackerR = VC.createPoseTracker();
    const lmRightUp = makePoseLandmarks({ cx, lWrY: 0.68, rWrY: 0.18 });
    const pR = trackerR.update(lmRightUp, 1000);
    assert.equal(pR.rightHandUp, true, `cx=${cx}: own right hand (lm 16) must set rightHandUp=true`);
    assert.equal(pR.leftHandUp, false, `cx=${cx}: own right hand must NOT set leftHandUp`);
  }
});

test('Stage 1 #2, #8, #10, #11, #12, #13, #14, #15: Static code checks for local AI, GPU->CPU fallback, error messages, camera picker, top X, warm reuse', () => {
  const visionJs = readRel('games/motion-arena/js/vision.js');
  const arenaJs = readRel('games/motion-arena/js/arena.js');
  const arenaCss = readRel('games/motion-arena/css/arena.css');

  // #10: Zero external CDN / GCS URLs in vision.js and local files + license present
  assert.equal(/cdn\.jsdelivr\.net|storage\.googleapis\.com/i.test(visionJs), false, 'vision.js must not rely on external CDNs');
  assert.ok(fs.existsSync(new URL('games/motion-arena/vendor/mediapipe/vision_bundle.mjs', ROOT)), 'local vision_bundle.mjs must exist');
  assert.ok(fs.existsSync(new URL('games/motion-arena/vendor/mediapipe/LICENSE.txt', ROOT)), 'local MediaPipe LICENSE.txt must exist');
  assert.ok(fs.existsSync(new URL('games/motion-arena/vendor/mediapipe/models/hand_landmarker.task', ROOT)), 'local hand_landmarker.task must exist');
  assert.ok(fs.existsSync(new URL('games/motion-arena/vendor/mediapipe/models/pose_landmarker_lite.task', ROOT)), 'local pose_landmarker_lite.task must exist');

  // #11: Specific camera/AI error reasons + Try again
  assert.match(visionJs, /NotAllowedError/i, 'must classify permission refused');
  assert.match(visionJs, /NotFoundError/i, 'must classify no camera');
  assert.match(visionJs, /NotReadableError/i, 'must classify camera in use');
  assert.match(arenaJs, /Try again/i, 'must offer Try again button on failure');

  // #12: Camera selector with enumerateDevices & saved preference
  assert.match(visionJs, /enumerateDevices/, 'must enumerate cameras');
  assert.match(visionJs, /deviceId/, 'must support choosing camera deviceId');

  // #14: GPU -> CPU -> Touch delegate fallback
  assert.match(visionJs, /'CPU'|delegate:\s*['"]CPU['"]/, 'must fall back to CPU delegate if GPU fails');

  // #15: Keep camera warm between rounds (finishArena must NOT immediately stopCamera; visibilitychange + idle timeout stop it)
  assert.match(visionJs, /visibilitychange/, 'must stop camera when page is hidden');
  const finishMatch = arenaJs.match(/function finishArena\([\s\S]*?\n  \}/);
  assert.ok(finishMatch, 'finishArena must exist');
  assert.equal(/VI\.stopCamera\(\)/.test(finishMatch[0]), false, 'finishArena must keep camera warm between rounds');

  // #13: Exit button stays above countdown/get-ready overlay and aborts startup
  assert.match(arenaCss, /ma-btn-exit|maBtnBackLobby|z-index:\s*99/, 'exit button must stay on top of countdown');
  assert.match(visionJs, /abort|cancel|initSeq|token/i, 'must support cancelling camera startup cleanly');

  // #8: Magic Mirror / Act It Out instruction moved to side (not center circle covering child)
  assert.equal(/const cx = cw \* 0\.5;\s*const cy = ch \* 0\.50;\s*const rad = Math\.min\(cw, ch\) \* 0\.255/.test(arenaJs), false, 'must not draw giant white circle over center of child');

  // #2: Clock does not run while AI is still loading
  assert.match(arenaJs, /readyToPlay|getReady|trackingReady/i, 'must gate round clock behind tracking/touch readiness');
});

test('Stage 1 #3: Motionless hand for 30 seconds scores 0 points; real arm swing slices cleanly', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;
  const tracker = VC.createHandTracker();

  let hits = 0;
  // Simulate 30 seconds (600 frames at 20 Hz) of a motionless hand sitting right on an orb
  const staticLm = Array.from({ length: 21 }, (_, i) => ({ x: 0.5 + (i === 9 ? 0.01 : 0), y: 0.5 + (i === 0 ? 0.10 : 0), z: 0 }));
  for (let f = 0; f < 600; f++) {
    const t = f * 50;
    const hands = tracker.update([staticLm], t, { videoW: 1280, videoH: 720, canvasW: 1280, canvasH: 720 });
    for (const h of hands) {
      if (VC.isSliceMotion(h)) hits++;
    }
  }
  assert.equal(hits, 0, 'Motionless hand for 30 seconds must score 0 slice hits');

  // Now simulate a genuine arm swing across 25% of screen in 150ms
  let swingHits = 0;
  for (let s = 0; s < 5; s++) {
    const x = 0.35 + s * 0.06;
    const lm = Array.from({ length: 21 }, (_, i) => ({ x: x + (i === 9 ? 0.01 : 0), y: 0.5 + (i === 0 ? 0.10 : 0), z: 0 }));
    const hands = tracker.update([lm], 31000 + s * 35, { videoW: 1280, videoH: 720, canvasW: 1280, canvasH: 720 });
    if (hands[0] && VC.isSliceMotion(hands[0])) swingHits++;
  }
  assert.ok(swingHits >= 1, 'Genuine arm swing must register as a slice');
});

test('Stage 1 #4: Shared cameraToScreen matches cover-cropped video within 1 px at 1920x1080, 1920x940, 1366x768, 1024x768', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;
  const vw = 1280, vh = 720;
  const viewports = [[1920, 1080], [1920, 940], [1366, 768], [1024, 768]];

  for (const [cw, ch] of viewports) {
    const sc = Math.max(cw / vw, ch / vh);
    const dw = vw * sc, dh = vh * sc;
    const dx = (cw - dw) * 0.5, dy = (ch - dh) * 0.5;
    for (const [nx, ny] of [[0.2, 0.25], [0.5, 0.5], [0.8, 0.75]]) {
      const expectedX = cw - (dx + nx * dw);
      const expectedY = dy + ny * dh;
      const got = VC.cameraToScreen(nx, ny, vw, vh, cw, ch, true);
      const err = Math.hypot(got.x - expectedX, got.y - expectedY);
      assert.ok(err < 1.0, `${cw}x${ch} (${nx},${ny}): error ${err.toFixed(2)}px must be <= 15px (exact <1px)`);
    }
  }
});

test('Stage 1 #5: 1 of 6 missed frames keeps the same hand ID and never drops a carried orb', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;
  const tracker = VC.createHandTracker();

  const ids = new Set();
  let droppedFrames = 0;
  for (let f = 0; f < 60; f++) {
    const t = f * 50; // 20 Hz (3 seconds total)
    const missed = (f % 6 === 3);
    const x = 0.30 + (f / 60) * 0.40;
    const lm = Array.from({ length: 21 }, (_, i) => ({ x: x + (i === 9 ? 0.01 : 0), y: 0.48 + (i === 0 ? 0.10 : 0), z: 0 }));
    const hands = tracker.update(missed ? [] : [lm], t, { videoW: 1280, videoH: 720, canvasW: 1280, canvasH: 720 });
    if (!hands.length) {
      droppedFrames++;
    } else {
      ids.add(hands[0].id);
    }
  }
  assert.equal(droppedFrames, 0, 'Carried hand must persist across single missed frames (~250ms grace)');
  assert.equal(ids.size, 1, `Expected 1 stable hand ID across 3s with 1/6 misses, got ${ids.size}`);
});

test('Stage 1 #6: Asked word is never missing from active screen for more than 0.5 s', () => {
  const sb = loadCoreModules();
  const TE = sb.MotionTeachingEngine;
  assert.ok(TE, 'teaching-engine.js must export MotionTeachingEngine');

  const words = ['pharaoh', 'chariot', 'glasses', 'spacecraft', 'disc', 'earth', 'newspapers', 'objects'].map((id) => ({ id, label: id }));
  let activeOrbs = words.slice(0, 3).map((w, i) => ({ id: i + 1, word: w }));
  let target = words[0];

  // Simulate 50 rapid slices and verify target is ALWAYS among active orbs or queued immediately (<= 0.5s)
  for (let step = 0; step < 50; step++) {
    activeOrbs = activeOrbs.filter((o) => o.word.id !== target.id);
    const res = TE.ensureTargetAvailable(target, activeOrbs, words, { maxOrbs: 3 });
    target = res.target;
    activeOrbs = res.orbs;
    assert.ok(activeOrbs.some((o) => o.word.id === target.id), `Step ${step}: target ${target.id} must be present on screen immediately`);
  }
});

test('Stage 1 #7: Child standing off-centre is NOT counted as leaning; real left/right lean works 8/8', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;

  // Upright child standing far left (cx=0.28) or far right (cx=0.72)
  for (const cx of [0.28, 0.36, 0.64, 0.72]) {
    const tracker = VC.createPoseTracker();
    // 1 second of standing still calibration (20 frames)
    let p = null;
    for (let f = 0; f < 22; f++) {
      p = tracker.update(makePoseLandmarks({ cx, hipOffset: 0 }), f * 50);
    }
    assert.equal(p.leanLeft, false, `Off-centre upright cx=${cx} must NOT count as leanLeft`);
    assert.equal(p.leanRight, false, `Off-centre upright cx=${cx} must NOT count as leanRight`);

    // Now lean child's OWN left (in raw camera, child's left is +x -> hipOffset = +0.10)
    for (let f = 0; f < 8; f++) {
      p = tracker.update(makePoseLandmarks({ cx, hipOffset: 0.11 }), 1200 + f * 50);
    }
    assert.equal(p.leanLeft, true, `cx=${cx}: leaning own left must trigger leanLeft`);
    assert.equal(p.leanRight, false);

    // Now lean child's OWN right (in raw camera, child's right is -x -> hipOffset = -0.10)
    for (let f = 0; f < 10; f++) {
      p = tracker.update(makePoseLandmarks({ cx, hipOffset: -0.11 }), 1700 + f * 50);
    }
    assert.equal(p.leanRight, true, `cx=${cx}: leaning own right must trigger leanRight`);
    assert.equal(p.leanLeft, false);
  }
});

test('Stage 1 #9 & Stage 2 #4: Player lock ignores a second person walking behind the player', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;
  const lock = VC.createPlayerLock();

  // Front player stands at cx=0.50 with shoulderSpan=0.28, raises hand to lock
  const frontLm = makePoseLandmarks({ cx: 0.50, shSpan: 0.28, lWrY: 0.15 });
  lock.lockFromPose(frontLm, 1000);
  assert.equal(lock.isLocked(), true);

  // Background classmate walks behind (smaller shSpan=0.12, cx=0.20) while front player stays at 0.50
  const bgLm = makePoseLandmarks({ cx: 0.20, shSpan: 0.12, lWrY: 0.10, rWrY: 0.10 });
  const chosen = lock.selectPose([bgLm, frontLm], 1100);
  assert.equal(chosen, frontLm, 'Must select the locked front player, not the background classmate');

  // If ONLY background classmate is present, lock must reject them (scores 0!)
  const onlyBg = lock.selectPose([bgLm], 1200);
  assert.equal(onlyBg, null, 'Second person behind player must be rejected when primary player is absent');

  // After > 2.0s absence, playerMissing becomes true ("Come back!")
  assert.equal(lock.isMissing(3500), true, 'Missing > 2s must trigger pause/Come back');
});

/* ==========================================================================
   STAGE 3 PASSING MARKS: ACT IT OUT VERBS (9/10) + NO-SOUND GUESSING (< 45%)
   ========================================================================== */

test('Stage 3 Act It Out: all 8 action verbs pass >= 9/10 simulated trials and reject random waving', () => {
  const sb = loadCoreModules();
  const VC = sb.MotionVisionCore;
  const verbs = ['climb', 'row', 'fly', 'knock', 'push', 'sleep', 'jump', 'freeze'];

  function simVerb(verb, seed) {
    const rec = VC.createVerbRecognizer();
    const jitter = (seed - 5) * 0.004;
    let matched = false;
    for (let f = 0; f < 55; f++) {
      const t = f * 50; // 2.75s
      const ph = f * 0.45;
      let opts = { cx: 0.5 + jitter, shSpan: 0.24, shY: 0.44 };
      if (verb === 'climb') {
        opts.lWrY = 0.28 + Math.sin(ph) * 0.16;
        opts.rWrY = 0.28 - Math.sin(ph) * 0.16;
      } else if (verb === 'row') {
        opts.lWrX = 0.62 + Math.cos(ph) * 0.09; opts.lWrY = 0.48 + Math.sin(ph) * 0.09;
        opts.rWrX = 0.38 - Math.cos(ph) * 0.09; opts.rWrY = 0.48 + Math.sin(ph) * 0.09;
      } else if (verb === 'fly') {
        const wy = 0.38 + Math.sin(ph) * 0.16;
        opts.lWrX = 0.80; opts.rWrX = 0.20; opts.lWrY = wy; opts.rWrY = wy;
      } else if (verb === 'knock') {
        opts.rWrX = 0.47; opts.rWrY = 0.30 + Math.sin(ph * 1.4) * 0.07; opts.lWrY = 0.68;
      } else if (verb === 'push') {
        const ext = (f % 20) / 20;
        opts.lWrX = 0.56 + ext * 0.16; opts.rWrX = 0.44 - ext * 0.16;
        opts.lWrY = 0.44; opts.rWrY = 0.44;
      } else if (verb === 'sleep') {
        opts.lWrX = 0.56; opts.rWrX = 0.54; opts.lWrY = 0.31; opts.rWrY = 0.32; opts.earTilt = 0.04; opts.noseOffset = 0.04;
      } else if (verb === 'jump') {
        const j = (f >= 14 && f <= 20) ? -0.14 * Math.sin(((f - 14) / 6) * Math.PI) : 0;
        opts.shY = 0.44 + j;
      } else if (verb === 'freeze') {
        opts.lWrY = 0.64; opts.rWrY = 0.64;
      }
      const lm = makePoseLandmarks(opts);
      const res = rec.evaluate(verb, lm, t);
      if (res.matched) { matched = true; break; }
    }
    return matched;
  }

  for (const v of verbs) {
    let passCount = 0;
    for (let trial = 0; trial < 10; trial++) {
      if (simVerb(v, trial)) passCount++;
    }
    assert.ok(passCount >= 9, `Verb "${v}" must pass >= 9/10 trials (got ${passCount}/10)`);
  }

  // Random erratic moving must NOT trigger freeze or sleep
  const recRand = VC.createVerbRecognizer();
  let falseFreeze = false, falseSleep = false;
  for (let f = 0; f < 55; f++) {
    const t = f * 50;
    const lm = makePoseLandmarks({
      cx: 0.5 + Math.sin(f * 1.7) * 0.12,
      lWrX: 0.72 + Math.cos(f * 2.1) * 0.10,
      rWrX: 0.28 + Math.sin(f * 1.9) * 0.10,
      lWrY: 0.58 + Math.sin(f * 2.3) * 0.14,
      rWrY: 0.58 + Math.cos(f * 1.3) * 0.14
    });
    if (recRand.evaluate('freeze', lm, t).matched) falseFreeze = true;
    if (recRand.evaluate('sleep', lm, t).matched) falseSleep = true;
  }
  assert.equal(falseFreeze, false, 'Random moving must not trigger freeze');
  assert.equal(falseSleep, false, 'Random moving must not trigger sleep');
});

test('Stage 3 Teaching Engine: mistakes return in 2-3 turns with more help, and blind guessing on 3 choices stays < 45%', () => {
  const sb = loadCoreModules();
  const TE = sb.MotionTeachingEngine;

  const deck = [
    { id: 'pharaoh', label: 'Pharaoh', clue: 'A king of ancient Egypt.' },
    { id: 'chariot', label: 'Chariot', clue: 'A huge wheeled cart in a parade.' },
    { id: 'glasses', label: 'Glasses', clue: 'They sit on your face to help you see.' },
    { id: 'spacecraft', label: 'Spacecraft', clue: 'A vehicle that travels in space.' },
    { id: 'disc', label: 'Gold Disc', clue: 'A flat round record that holds songs.' },
    { id: 'earth', label: 'Earth', clue: 'The planet where we live.' }
  ];
  const eng = TE.createSession(deck, { choicesCount: 3 });

  // Turn 1: pupil misses word 0 -> must NOT repeat immediately on Turn 2, MUST return within Turn 3-4 with higher help
  const q1 = eng.nextQuestion({ pupilId: 'P1' });
  eng.recordAnswer(q1.target.id, false, { wrongId: q1.choices.find((c) => c.id !== q1.target.id).id });
  const q2 = eng.nextQuestion({ pupilId: 'P2' });
  assert.notEqual(q2.target.id, q1.target.id, 'Missed word must not repeat immediately');
  eng.recordAnswer(q2.target.id, true);
  const q3 = eng.nextQuestion({ pupilId: 'P3' });
  const q4 = eng.nextQuestion({ pupilId: 'P4' });
  assert.ok(q3.target.id === q1.target.id || q4.target.id === q1.target.id, 'Missed word must return after 2-3 turns');

  // Blind guessing (always pick choice index 0) across 120 questions must be < 45% accuracy (true ~33%)
  const blindEng = TE.createSession(deck, { choicesCount: 3, seed: 42 });
  let blindRight = 0;
  for (let i = 0; i < 120; i++) {
    const q = blindEng.nextQuestion({ pupilId: 'P' + (i % 16) });
    assert.equal(q.choices.length, 3);
    const ok = (q.choices[0].id === q.target.id);
    if (ok) blindRight++;
    blindEng.recordAnswer(q.target.id, ok);
  }
  const rate = blindRight / 120;
  assert.ok(rate < 0.45, `Blind guessing rate ${(rate * 100).toFixed(1)}% must stay under 45%`);
});
