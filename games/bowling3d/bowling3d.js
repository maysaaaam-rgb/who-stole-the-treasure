/* Bowling 3D — English Adventure Academy (Strike Club Championship 3D Engine + Classroom Pro Edition)
   Plays at the Sunlit 3-Lane Championship Bowling Pavilion in Adventure Park (games/world, zone "bowl").
   Features:
     - Procedural 39-board honey-maple lane texture & oil-to-dry roughness map, foul line, approach dots,
       7 walnut targeting arrows (center crimson), pin-spot rings, crimson-banded maple lacquer pins,
       and swirled pearl ball textures for 4 selectable Ball Presets (12 / 13 / 15 / 16 lb).
     - Authentic Strike Club physics: 40ft oil-to-dry backend hook, 3-sphere pin collision bodies,
       self-righting vs gravity topple torque, pin-to-pin scatter, kickback bounces, gutter & pit drops,
       and mechanical pinsetter sweep bar.
     - Live curved 3D trajectory ribbon + 14 animated flowing chevrons + pulsing target pocket ring.
     - Real Web Audio alley soundscape: speed-reactive pink-noise rolling rumble, ball-drop thump,
       rate-limited multi-pin wooden scatter clatter, gutter drop, and golden sweet-spot chime.
     - Full EAA Classroom Core: 2–4 Teams, ESL Question Card with read-aloud & zero-shame mercy roll,
       Class Roster, Strike/Double/Turkey/Spare/Split/Golden Pin callouts, and 3-step Podium + XP award.
   Options: ?teams=2..4  ?rounds=1..5  ?set=<id>  ?noworld  ?demo=1  ?capture=1  ?howto=1 */
(function () {
  'use strict';
  var K = window.K3, T3 = window.THREE;
  var rnd = K.rnd, clamp = K.clamp, lerp = K.lerp;
  var V = function (x, y, z) { return new T3.Vector3(x, y, z); };
  var IN_WORLD = !!K.World && !K.Q.has('noworld');

  function smoothstep(x, min, max) {
    if (x <= min) return 0;
    if (x >= max) return 1;
    var t = (x - min) / (max - min);
    return t * t * (3 - 2 * t);
  }
  function damp(a, b, lambda, dt) {
    return lerp(a, b, 1 - Math.exp(-lambda * dt));
  }
  function setTexSRGB(tex) {
    if (T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    else if (T3.sRGBEncoding) tex.encoding = T3.sRGBEncoding;
  }
  function makePhysicalMat(opts) {
    if (T3.MeshPhysicalMaterial) return new T3.MeshPhysicalMaterial(opts);
    var copy = Object.assign({}, opts);
    delete copy.clearcoat;
    delete copy.clearcoatRoughness;
    return new T3.MeshStandardMaterial(copy);
  }

  K.init({ fov: 40, fogNear: 80, fogFar: 240 });
  var scene = K.scene;
  var MAX_ANISO = (K.renderer && K.renderer.capabilities && K.renderer.capabilities.getMaxAnisotropy)
    ? Math.min(8, K.renderer.capabilities.getMaxAnisotropy() || 1)
    : 1;

  function syncBowlingViewport() {
    var cv = K.renderer && K.renderer.domElement;
    if (!cv || !K.camera) return;
    var r = cv.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      K.camera.aspect = r.width / r.height;
      K.camera.updateProjectionMatrix();
    }
  }
  function onBowlingFsChange() {
    syncBowlingViewport();
    setTimeout(syncBowlingViewport, 120);
    setTimeout(syncBowlingViewport, 350);
  }
  document.addEventListener('fullscreenchange', onBowlingFsChange);
  document.addEventListener('webkitfullscreenchange', onBowlingFsChange);

  /* ============================================================================
     1. Ball Presets & Regulation Lane Constants (Strike Club 3D Engine)
     ============================================================================ */
  var SWEET_SPOT_MIN = 0.82;
  var SWEET_SPOT_MAX = 0.94;

  var BALL_PRESETS = [
    {
      id: 'cobalt',
      short: 'Cobalt 12',
      name: 'Classic Cobalt',
      weightLbs: 12,
      massKg: 5.44,
      hookFactor: 1.0,
      colorHex: '#0066E8',
      swirlHex: '#38BDF8',
      accentHex: '#E0F2FE',
      tagline: 'Balanced speed & smooth arc'
    },
    {
      id: 'crimson',
      short: 'Crimson 15',
      name: 'Crimson Power',
      weightLbs: 15,
      massKg: 6.8,
      hookFactor: 0.92,
      colorHex: '#DC2626',
      swirlHex: '#FB7185',
      accentHex: '#FFE4E6',
      tagline: 'Heavy pin-crushing drive'
    },
    {
      id: 'emerald',
      short: 'Emerald 13',
      name: 'Emerald Hook',
      weightLbs: 13,
      massKg: 5.9,
      hookFactor: 1.32,
      colorHex: '#059669',
      swirlHex: '#34D399',
      accentHex: '#D1FAE5',
      tagline: 'Sharp backend pocket snap'
    },
    {
      id: 'gold',
      short: 'Gold 16',
      name: 'Gold Pro Tour',
      weightLbs: 16,
      massKg: 7.26,
      hookFactor: 1.15,
      colorHex: '#D97706',
      swirlHex: '#FCD34D',
      accentHex: '#FEF3C7',
      tagline: 'Maximum weight & pro hook'
    }
  ];

  // Pavilion vertical offset so recessed pin pit (-0.34m) sits cleanly above park grass (y = 0)
  var DECK_Y = 0.42;

  // Regulation lane geometry in meters (foul line at z = 0, headpin at z = -18.288)
  var LANE_WIDTH = 1.06;
  var LANE_HALF_WIDTH = LANE_WIDTH * 0.5; // 0.53 m
  var GUTTER_CENTER_X = 0.655;
  var GUTTER_BOTTOM_Y = -0.055;
  var KICKBACK_X = 0.78;
  var HEADPIN_Z = -18.288;
  var PIN_DECK_END_Z = -19.55;
  var BACK_CURTAIN_Z = -20.55;
  var PIT_FLOOR_Y = -0.34;
  var BALL_START_Z = 0.35;

  var BALL_RADIUS = 0.109;
  var PIN_HEIGHT = 0.381;
  var PIN_BELLY_RADIUS = 0.0605;
  var PIN_MASS = 1.55;
  var OIL_END_Z = -12.2; // 40ft oil pattern — dry backend triggers crisp hook!

  var PIN_ROW_DX = 0.1524;
  var PIN_ROW_DZ = 0.264;
  var PIN_LAYOUT = [
    { id: 1, x: 0, z: HEADPIN_Z },
    { id: 2, x: -PIN_ROW_DX, z: HEADPIN_Z - PIN_ROW_DZ },
    { id: 3, x: PIN_ROW_DX, z: HEADPIN_Z - PIN_ROW_DZ },
    { id: 4, x: -2 * PIN_ROW_DX, z: HEADPIN_Z - 2 * PIN_ROW_DZ },
    { id: 5, x: 0, z: HEADPIN_Z - 2 * PIN_ROW_DZ },
    { id: 6, x: 2 * PIN_ROW_DX, z: HEADPIN_Z - 2 * PIN_ROW_DZ },
    { id: 7, x: -3 * PIN_ROW_DX, z: HEADPIN_Z - 3 * PIN_ROW_DZ },
    { id: 8, x: -PIN_ROW_DX, z: HEADPIN_Z - 3 * PIN_ROW_DZ },
    { id: 9, x: PIN_ROW_DX, z: HEADPIN_Z - 3 * PIN_ROW_DZ },
    { id: 10, x: 3 * PIN_ROW_DX, z: HEADPIN_Z - 3 * PIN_ROW_DZ }
  ];

  // Adjacency map for authentic USBC split detection (no headpin + disconnected standing pins)
  var PIN_ADJ = {
    1: [2, 3],
    2: [1, 3, 4, 5],
    3: [1, 2, 5, 6],
    4: [2, 5, 7, 8],
    5: [2, 3, 4, 6, 8, 9],
    6: [3, 5, 9, 10],
    7: [4, 8],
    8: [4, 5, 7, 9],
    9: [5, 6, 8, 10],
    10: [6, 9]
  };
  function isSplitLeave(standingIds) {
    if (!standingIds || standingIds.length < 2) return false;
    if (standingIds.indexOf(1) >= 0) return false; // Headpin standing is never a split
    var set = {};
    standingIds.forEach(function (id) { set[id] = true; });
    var visited = {}, queue = [standingIds[0]];
    visited[standingIds[0]] = true;
    var count = 0;
    while (queue.length) {
      var cur = queue.shift();
      count++;
      var nbrs = PIN_ADJ[cur] || [];
      for (var i = 0; i < nbrs.length; i++) {
        var nb = nbrs[i];
        if (set[nb] && !visited[nb]) {
          visited[nb] = true;
          queue.push(nb);
        }
      }
    }
    return count < standingIds.length;
  }

  /* ============================================================================
     2. Real Alley Web Audio Engine (Ported from Strike Club audio.ts)
     ============================================================================ */
  var alleyAudio = (function () {
    var ctx = null, masterGain = null, noiseBuffer = null;
    var rollSource = null, rollFilter = null, rollGain = null;
    var lastImpactTime = 0;

    function isSilent() { return !!(K.muted || K.CAPTURE); }

    function createPinkNoiseBuffer(audioCtx, durationSec) {
      var length = Math.floor(audioCtx.sampleRate * durationSec);
      var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      var out = buffer.getChannelData(0);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var i = 0; i < length; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
      return buffer;
    }

    function unlock() {
      if (K.CAPTURE) return null;
      if (!ctx) {
        var existing = K.audio ? K.audio() : null;
        if (existing) {
          ctx = existing;
        } else {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
        }
        masterGain = ctx.createGain();
        masterGain.gain.value = isSilent() ? 0 : 0.72;
        masterGain.connect(ctx.destination);
        noiseBuffer = createPinkNoiseBuffer(ctx, 2.5);
      }
      if (masterGain) {
        masterGain.gain.setTargetAtTime(isSilent() ? 0 : 0.72, ctx.currentTime, 0.025);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function playUiTick(pitch) {
      var c = unlock();
      if (!c || !masterGain || isSilent()) return;
      var p = pitch || 640, now = c.currentTime;
      try {
        var osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(p, now);
        osc.frequency.exponentialRampToValueAtTime(p * 1.25, now + 0.045);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(g); g.connect(masterGain);
        osc.start(now); osc.stop(now + 0.06);
      } catch (e) {}
    }

    function playPowerLock(inSweetSpot) {
      var c = unlock();
      if (!c || !masterGain || isSilent()) return;
      var now = c.currentTime;
      var notes = inSweetSpot ? [587.33, 880, 1174.66] : [440, 554.37];
      notes.forEach(function (freq, idx) {
        try {
          var osc = c.createOscillator(), g = c.createGain();
          osc.type = inSweetSpot ? 'sine' : 'triangle';
          var t = now + idx * 0.035;
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(inSweetSpot ? 0.14 : 0.09, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(g); g.connect(masterGain);
          osc.start(t); osc.stop(t + 0.24);
        } catch (e) {}
      });
    }

    function playBallDrop() {
      var c = unlock();
      if (!c || !masterGain || isSilent()) return;
      var now = c.currentTime;
      try {
        var osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g); g.connect(masterGain);
        osc.start(now); osc.stop(now + 0.18);
      } catch (e) {}
    }

    function stopRollingSound() {
      if (rollSource) {
        try { rollSource.stop(); rollSource.disconnect(); } catch (e) {}
        rollSource = null; rollFilter = null; rollGain = null;
      }
    }

    function startRollingSound() {
      var c = unlock();
      if (!c || !masterGain || !noiseBuffer) return;
      stopRollingSound();
      try {
        var src = c.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        var filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 180;
        filter.Q.value = 1.1;

        var g = c.createGain();
        g.gain.value = 0.001;

        src.connect(filter); filter.connect(g); g.connect(masterGain);
        src.start();
        rollSource = src; rollFilter = filter; rollGain = g;
      } catch (e) {}
    }

    function updateRollingSound(speed, inGutter, active) {
      if (!ctx || !rollFilter || !rollGain) return;
      var now = ctx.currentTime;
      if (masterGain) masterGain.gain.setTargetAtTime(isSilent() ? 0 : 0.72, now, 0.03);
      if (!active || speed < 0.2 || isSilent()) {
        rollGain.gain.setTargetAtTime(0.0001, now, 0.06);
        return;
      }
      var norm = Math.min(1, speed / 11);
      var freq = inGutter ? 320 + norm * 160 : 120 + norm * 150;
      var vol = (inGutter ? 0.24 : 0.34) * norm;
      rollFilter.frequency.setTargetAtTime(freq, now, 0.04);
      rollGain.gain.setTargetAtTime(vol, now, 0.04);
    }

    function playPinImpact(intensity, isBallHit) {
      var c = unlock();
      if (!c || !masterGain || !noiseBuffer || isSilent()) return;
      var now = c.currentTime;
      if (!isBallHit && now - lastImpactTime < 0.022) return;
      lastImpactTime = now;
      var power = Math.max(0.12, Math.min(1, intensity));
      try {
        // 1. Crisp maple wood crack (bandpass pink noise burst)
        var noise = c.createBufferSource();
        noise.buffer = noiseBuffer;
        var bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = isBallHit ? 920 + Math.random() * 450 : 1350 + Math.random() * 650;
        bp.Q.value = 2.4;
        var nGain = c.createGain();
        nGain.gain.setValueAtTime((isBallHit ? 0.55 : 0.32) * power, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + (isBallHit ? 0.14 : 0.09));
        noise.connect(bp); bp.connect(nGain); nGain.connect(masterGain);
        noise.start(now, Math.random() * 1.2, 0.16);

        // 2. Resonant hard maple pin clack (dual woody partials)
        var freqs = isBallHit
          ? [340 + Math.random() * 60, 790 + Math.random() * 120]
          : [620 + Math.random() * 180, 1180 + Math.random() * 240];
        freqs.forEach(function (f, idx) {
          var osc = c.createOscillator(), g = c.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(f, now);
          osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.075);
          g.gain.setValueAtTime((isBallHit ? 0.24 : 0.14) * power, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          osc.connect(g); g.connect(masterGain);
          osc.start(now); osc.stop(now + 0.095);
        });
      } catch (e) {}
    }

    function playGutterDrop() {
      var c = unlock();
      if (!c || !masterGain || isSilent()) return;
      var now = c.currentTime;
      try {
        var osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.18);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g); g.connect(masterGain);
        osc.start(now); osc.stop(now + 0.22);
      } catch (e) {}
    }

    function playFanfare(kind) {
      var c = unlock();
      if (!c || !masterGain || isSilent()) return;
      var now = c.currentTime;
      var seqs = {
        strike: [
          { f: 523.25, t: 0, d: 0.14 },
          { f: 659.25, t: 0.08, d: 0.14 },
          { f: 783.99, t: 0.16, d: 0.16 },
          { f: 1046.5, t: 0.24, d: 0.42 }
        ],
        spare: [
          { f: 440, t: 0, d: 0.14 },
          { f: 554.37, t: 0.09, d: 0.15 },
          { f: 659.25, t: 0.18, d: 0.34 }
        ],
        gutter: [
          { f: 246.94, t: 0, d: 0.16 },
          { f: 220.0, t: 0.15, d: 0.28 }
        ],
        podium: [
          { f: 523.25, t: 0, d: 0.15 },
          { f: 659.25, t: 0.1, d: 0.15 },
          { f: 783.99, t: 0.2, d: 0.15 },
          { f: 987.77, t: 0.3, d: 0.16 },
          { f: 1046.5, t: 0.42, d: 0.55 }
        ]
      };
      var notes = seqs[kind] || seqs.spare;
      notes.forEach(function (note) {
        try {
          var osc = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
          osc.type = kind === 'gutter' ? 'sine' : 'triangle';
          lp.type = 'lowpass';
          lp.frequency.value = kind === 'gutter' ? 680 : 2800;
          var start = now + note.t;
          osc.frequency.setValueAtTime(note.f, start);
          g.gain.setValueAtTime(0.14, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + note.d);
          osc.connect(lp); lp.connect(g); g.connect(masterGain);
          osc.start(start); osc.stop(start + note.d + 0.02);
        } catch (e) {}
      });
    }

    return {
      unlock: unlock,
      playUiTick: playUiTick,
      playPowerLock: playPowerLock,
      playBallDrop: playBallDrop,
      startRollingSound: startRollingSound,
      updateRollingSound: updateRollingSound,
      stopRollingSound: stopRollingSound,
      playPinImpact: playPinImpact,
      playGutterDrop: playGutterDrop,
      playFanfare: playFanfare
    };
  })();

  /* ============================================================================
     3. Procedural Championship Textures (Ported from Strike Club textures.ts)
     ============================================================================ */
  function createLaneTextures(maxAniso) {
    var width = 512, height = 2048;
    var canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    var ctx = canvas.getContext('2d');

    var roughCanvas = document.createElement('canvas');
    roughCanvas.width = 256; roughCanvas.height = 1024;
    var rCtx = roughCanvas.getContext('2d');

    var boards = 39;
    var boardW = width / boards;
    var seed = 4219;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    for (var b = 0; b < boards; b++) {
      var x = b * boardW;
      var toneShift = (rand() - 0.5) * 18;
      var r = Math.round(232 + toneShift);
      var g = Math.round(190 + toneShift * 0.92);
      var bl = Math.round(126 + toneShift * 0.72);
      ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + bl + ')';
      ctx.fillRect(x, 0, boardW + 0.5, height);

      ctx.fillStyle = 'rgba(148,96,44,' + (0.06 + rand() * 0.06).toFixed(3) + ')';
      for (var s = 0; s < 5; s++) {
        ctx.fillRect(x + rand() * boardW, 0, 1.1, height);
      }

      ctx.fillStyle = 'rgba(115,72,32,0.24)';
      ctx.fillRect(x, 0, 1, height);

      for (var j = 0; j < 4; j++) {
        ctx.fillStyle = 'rgba(128,82,36,0.28)';
        ctx.fillRect(x, rand() * height, boardW, 1.5);
      }
    }

    // Warm amber pin-deck tone at top of texture (UV y=0 -> pin deck end)
    var deckGrad = ctx.createLinearGradient(0, 0, 0, height * 0.16);
    deckGrad.addColorStop(0, 'rgba(255,240,210,0.28)');
    deckGrad.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, 0, width, height * 0.16);

    // Foul line (~z = 0 maps to y = 0.85 * height)
    var foulY = height * 0.85;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, foulY - 5, width, 10);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(0, foulY - 2, width, 4);

    // Approach guide dots behind foul line
    ctx.fillStyle = '#292524';
    var dotBoards = [5, 10, 15, 20, 25, 30, 35];
    dotBoards.forEach(function (db) {
      var cx = (db - 0.5) * boardW;
      ctx.beginPath();
      ctx.arc(cx, foulY + 42, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 7 iconic dark-walnut inlaid targeting arrows (center crimson)
    var arrowBaseY = height * 0.655;
    var arrowOffsets = [
      { board: 5, dy: 44 }, { board: 10, dy: 28 }, { board: 15, dy: 14 },
      { board: 20, dy: 0 },
      { board: 25, dy: 14 }, { board: 30, dy: 28 }, { board: 35, dy: 44 }
    ];
    arrowOffsets.forEach(function (a) {
      var cx = (a.board - 0.5) * boardW;
      var cy = arrowBaseY + a.dy;
      ctx.fillStyle = a.board === 20 ? '#B91C1C' : '#292524';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx + 8.5, cy + 12);
      ctx.lineTo(cx, cy + 4);
      ctx.lineTo(cx - 8.5, cy + 12);
      ctx.closePath();
      ctx.fill();
    });

    // Rangefinder inlaid dots at ~7ft past foul line
    ctx.fillStyle = 'rgba(41,37,36,0.72)';
    dotBoards.forEach(function (db) {
      var cx = (db - 0.5) * boardW;
      ctx.beginPath();
      ctx.arc(cx, height * 0.76, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pin spot locator rings on pin deck
    ctx.strokeStyle = 'rgba(120,74,34,0.28)';
    ctx.lineWidth = 2;
    var pinYTop = height * 0.06;
    var pinRowStep = height * 0.0115;
    var pinSpots = [
      [0, 3], [-1, 2], [1, 2], [-2, 1], [0, 1], [2, 1],
      [-3, 0], [-1, 0], [1, 0], [3, 0]
    ];
    pinSpots.forEach(function (sp) {
      var px = width * 0.5 + sp[0] * (width * 0.143);
      var py = pinYTop + sp[1] * pinRowStep;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Roughness map: ultra-slick oiled front vs satin dry backend
    var rGrad = rCtx.createLinearGradient(0, 0, 0, 1024);
    rGrad.addColorStop(0.0, '#4a4a4a');
    rGrad.addColorStop(0.28, '#3d3d3d');
    rGrad.addColorStop(0.45, '#1b1b1b');
    rGrad.addColorStop(0.84, '#222222');
    rGrad.addColorStop(0.87, '#585858');
    rGrad.addColorStop(1.0, '#5c5c5c');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 256, 1024);

    var map = new T3.CanvasTexture(canvas);
    setTexSRGB(map);
    map.anisotropy = maxAniso;
    map.needsUpdate = true;

    var roughnessMap = new T3.CanvasTexture(roughCanvas);
    roughnessMap.anisotropy = maxAniso;
    roughnessMap.needsUpdate = true;

    return { map: map, roughnessMap: roughnessMap };
  }

  function createPinTexture(maxAniso, isGold) {
    var canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 512;
    var ctx = canvas.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, 0, 512);
    if (isGold) {
      grad.addColorStop(0, '#FFFBEB');
      grad.addColorStop(0.45, '#FCD34D');
      grad.addColorStop(1, '#D97706');
    } else {
      grad.addColorStop(0, '#FFFDF9');
      grad.addColorStop(0.55, '#FDF8F0');
      grad.addColorStop(1, '#F3E9D8');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Twin crimson (or royal ruby on gold pin) neck bands + crisp gold pinstripe
    ctx.fillStyle = isGold ? '#FFFFFF' : '#DC2626';
    ctx.fillRect(0, 118, 256, 20);
    ctx.fillRect(0, 152, 256, 20);
    ctx.fillStyle = isGold ? '#B45309' : '#D97706';
    ctx.fillRect(0, 143, 256, 4);

    ctx.fillStyle = 'rgba(168,146,118,0.22)';
    ctx.fillRect(0, 488, 256, 24);

    var tex = new T3.CanvasTexture(canvas);
    setTexSRGB(tex);
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    return tex;
  }

  var ballTexCache = {};
  function getBallTexture(preset) {
    if (ballTexCache[preset.id]) return ballTexCache[preset.id];
    var canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = preset.colorHex;
    ctx.fillRect(0, 0, 512, 256);

    for (var i = 0; i < 16; i++) {
      ctx.save();
      ctx.strokeStyle = i % 3 === 0 ? preset.accentHex : preset.swirlHex;
      ctx.globalAlpha = i % 3 === 0 ? 0.28 : 0.45;
      ctx.lineWidth = 10 + (i % 5) * 6;
      ctx.beginPath();
      var y0 = (i / 16) * 256;
      ctx.moveTo(0, y0);
      for (var x = 0; x <= 512; x += 32) {
        var wave = Math.sin((x / 512) * Math.PI * 4 + i * 0.9) * 28 + Math.cos((x / 512) * Math.PI * 2 - i) * 14;
        ctx.lineTo(x, (y0 + wave + 256) % 256);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = preset.accentHex;
    for (var j = 0; j < 180; j++) {
      ctx.globalAlpha = 0.08 + (j % 4) * 0.04;
      ctx.beginPath();
      ctx.arc((j * 73) % 512, (j * 41) % 256, 1.2 + (j % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var tex = new T3.CanvasTexture(canvas);
    setTexSRGB(tex);
    tex.wrapS = T3.RepeatWrapping;
    tex.wrapT = T3.RepeatWrapping;
    tex.anisotropy = MAX_ANISO;
    tex.needsUpdate = true;
    ballTexCache[preset.id] = tex;
    return tex;
  }

  function createContactShadowTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    var grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(30,22,42,0.56)');
    grad.addColorStop(0.55, 'rgba(30,22,42,0.22)');
    grad.addColorStop(1, 'rgba(30,22,42,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new T3.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createFasciaSignTexture(laneNum, accentHex, titleStr, subStr, maxAniso) {
    var canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 160;
    var ctx = canvas.getContext('2d');

    // Warm sunlit ivory-cream championship fascia panel (EAA daylight style!)
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = '#FFF6E5';
    ctx.fillRect(0, 14, 512, 130);

    // Team/Lane accent bar along bottom & top hairline
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillRect(0, 144, 512, 16);

    // Bold lane number badge
    ctx.fillStyle = accentHex;
    ctx.fillRect(24, 28, 114, 98);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 58px Nunito, Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(laneNum, 81, 80);

    // Title & subtitle
    ctx.fillStyle = '#2B1D40';
    ctx.font = '900 38px Nunito, Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(titleStr || 'STRIKE CLUB', 160, 66);

    ctx.fillStyle = '#6E5590';
    ctx.font = '800 20px Nunito, Trebuchet MS, sans-serif';
    ctx.fillText(subStr || 'CHAMPIONSHIP MAPLE LANES', 162, 106);

    var tex = new T3.CanvasTexture(canvas);
    setTexSRGB(tex);
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    return tex;
  }

  /* ============================================================================
     4. Authentic Strike Club Physics Engine (Ported from physics.ts)
     ============================================================================ */
  var _up = new T3.Vector3(0, 1, 0);
  var _pinUp = new T3.Vector3();
  var _pinUp2 = new T3.Vector3();
  var _pA = new T3.Vector3();
  var _pB = new T3.Vector3();
  var _diff = new T3.Vector3();
  var _normal = new T3.Vector3();
  var _relVel = new T3.Vector3();
  var _rVec = new T3.Vector3();
  var _torque = new T3.Vector3();
  var _dq = new T3.Quaternion();
  var _axis = new T3.Vector3();
  var _hitPoint = new T3.Vector3();
  var _comPos = new T3.Vector3();
  var _idQuat = new T3.Quaternion();

  var PIN_SPHERE_H = [0.055, 0.138, 0.275];
  var PIN_SPHERE_R = [0.044, 0.0605, 0.036];

  function computeLaunchParams(power, spin, ball, isPro) {
    var clampedP = clamp(power, 0.25, 1.0);
    var inSweetSpot = clampedP >= SWEET_SPOT_MIN && clampedP <= SWEET_SPOT_MAX;
    var proBoost = isPro ? 0.35 : -0.45;
    var baseSpeed = 5.4 + clampedP * 5.2 + (inSweetSpot ? 0.35 : 0) + proBoost;
    var spinStrength = spin * ball.hookFactor * (inSweetSpot ? 1.08 : 1.0);
    return { speed: baseSpeed, spinStrength: spinStrength, inSweetSpot: inSweetSpot };
  }

  function sampleTrajectoryPoints(laneX, aimAngle, spin, ball, previewPower, isPro, outPoints) {
    var params = computeLaunchParams(previewPower || 0.88, spin, ball, isPro);
    var speed = params.speed;
    var remSpin = params.spinStrength;
    var x = laneX, z = BALL_START_Z;
    var vx = Math.sin(aimAngle) * speed;
    var vz = -Math.cos(aimAngle) * speed;
    var dt = 0.025;
    outPoints.length = 0;
    var entersGutter = false;

    for (var i = 0; i < 160; i++) {
      outPoints.push(new T3.Vector3(x, 0.026, z));
      if (z <= HEADPIN_Z - 0.15) break;
      if (Math.abs(x) > LANE_HALF_WIDTH - 0.015) {
        entersGutter = true;
        break;
      }
      var dryFactor = z > OIL_END_Z ? 0.26 : smoothstep(-z, -OIL_END_Z, -HEADPIN_Z + 1.4) * 1.45 + 0.38;
      var hookAccel = remSpin * 2.55 * dryFactor;
      vx += hookAccel * dt;
      remSpin *= 1 - 0.12 * dryFactor * dt;
      vz *= 1 - 0.032 * dryFactor * dt;
      x += vx * dt;
      z += vz * dt;
    }
    return { points: outPoints, entersGutter: entersGutter };
  }

  function BowlingPhysicsWorld(initialBall, callbacks) {
    this.callbacks = callbacks || {};
    this.settleTimer = 0;
    this.rollElapsed = 0;
    this.ball = {
      pos: new T3.Vector3(0, BALL_RADIUS, BALL_START_Z),
      vel: new T3.Vector3(),
      quat: new T3.Quaternion(),
      angVel: new T3.Vector3(),
      spinRate: 0,
      mass: initialBall.massKg,
      hookFactor: initialBall.hookFactor,
      inGutter: false,
      gutterSide: 0,
      inPit: false,
      active: false,
      hasCrossedPinDeck: false,
      isPro: true,
      inSweetSpot: false
    };
    this.pins = PIN_LAYOUT.map(function (p) {
      return {
        id: p.id,
        homeX: p.x,
        homeZ: p.z,
        pos: new T3.Vector3(p.x, 0, p.z),
        vel: new T3.Vector3(),
        quat: new T3.Quaternion(),
        angVel: new T3.Vector3(),
        active: true,
        knocked: false,
        wasHit: false,
        tiltAngle: 0,
        isGold: false
      };
    });
  }

  BowlingPhysicsWorld.prototype.setBallPreset = function (preset) {
    this.ball.mass = preset.massKg;
    this.ball.hookFactor = preset.hookFactor;
  };

  BowlingPhysicsWorld.prototype.resetAllPins = function (goldPinIdx) {
    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      p.pos.set(p.homeX, 0, p.homeZ);
      p.vel.set(0, 0, 0);
      p.quat.identity();
      p.angVel.set(0, 0, 0);
      p.active = true;
      p.knocked = false;
      p.wasHit = false;
      p.tiltAngle = 0;
      p.isGold = (i === goldPinIdx);
    }
  };

  BowlingPhysicsWorld.prototype.clearKnockedPinsAndResetStanding = function () {
    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      if (p.knocked || !p.active) {
        p.active = false;
        p.knocked = true;
      } else {
        p.pos.set(p.homeX, 0, p.homeZ);
        p.vel.set(0, 0, 0);
        p.quat.identity();
        p.angVel.set(0, 0, 0);
        p.wasHit = false;
        p.tiltAngle = 0;
      }
    }
  };

  BowlingPhysicsWorld.prototype.placeBallAtApproach = function (laneX, aimAngle) {
    var b = this.ball;
    b.pos.set(laneX, BALL_RADIUS, BALL_START_Z);
    b.vel.set(0, 0, 0);
    b.angVel.set(0, 0, 0);
    b.quat.setFromEuler(new T3.Euler(0.35, -aimAngle, 0));
    b.inGutter = false;
    b.gutterSide = 0;
    b.inPit = false;
    b.active = false;
    b.hasCrossedPinDeck = false;
    this.settleTimer = 0;
    this.rollElapsed = 0;
  };

  BowlingPhysicsWorld.prototype.launchBall = function (laneX, aimAngle, spin, power, preset, isPro) {
    this.setBallPreset(preset);
    var params = computeLaunchParams(power, spin, preset, isPro);
    var b = this.ball;
    b.pos.set(laneX, BALL_RADIUS + 0.03, BALL_START_Z);
    b.vel.set(Math.sin(aimAngle) * params.speed, -0.35, -Math.cos(aimAngle) * params.speed);
    b.spinRate = params.spinStrength;
    b.angVel.set(-params.speed / BALL_RADIUS, -params.spinStrength * 5.0, -params.spinStrength * 14.0);
    b.inGutter = false;
    b.gutterSide = 0;
    b.inPit = false;
    b.active = true;
    b.hasCrossedPinDeck = false;
    b.isPro = !!isPro;
    b.inSweetSpot = params.inSweetSpot;
    this.settleTimer = 0;
    this.rollElapsed = 0;
    return params;
  };

  BowlingPhysicsWorld.prototype.getStandingPinIds = function () {
    var ids = [];
    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      if (p.active && !p.knocked) ids.push(p.id);
    }
    return ids;
  };

  BowlingPhysicsWorld.prototype.step = function (frameDt) {
    var dtClamped = Math.min(frameDt, 0.05);
    var substeps = 4;
    var dt = dtClamped / substeps;
    this.rollElapsed += dtClamped;

    for (var s = 0; s < substeps; s++) {
      this._stepBall(dt);
      this._stepPins(dt);
      this._resolveBallPinCollisions();
      this._resolvePinPinCollisions();
    }

    var b = this.ball;
    var ballDone = b.inPit || b.pos.z < PIN_DECK_END_Z - 0.1 || b.vel.lengthSq() < 0.03;
    var maxPinEnergy = 0, anyPinWobbling = false;
    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      if (!p.active) continue;
      if (!p.knocked && p.tiltAngle > 0.16 && p.tiltAngle < 0.72) anyPinWobbling = true;
      if (p.pos.y < PIT_FLOOR_Y + 0.08 && p.pos.z < PIN_DECK_END_Z) continue;
      var e = p.vel.lengthSq() + p.angVel.lengthSq() * 0.035;
      if (e > maxPinEnergy) maxPinEnergy = e;
    }

    if (ballDone && maxPinEnergy < 0.065 && !anyPinWobbling) {
      this.settleTimer += dtClamped;
    } else if (ballDone && this.rollElapsed > 5.4) {
      this.settleTimer += dtClamped;
    } else {
      this.settleTimer = 0;
    }

    return { settled: this.settleTimer > 0.58 || this.rollElapsed > 7.0 };
  };

  BowlingPhysicsWorld.prototype._stepBall = function (dt) {
    var b = this.ball;
    if (!b.active) return;
    if (b.pos.z < HEADPIN_Z + 0.5) b.hasCrossedPinDeck = true;

    b.vel.y -= 9.81 * dt;
    b.pos.addScaledVector(b.vel, dt);

    if (b.pos.z < PIN_DECK_END_Z) {
      b.inPit = true;
      if (b.pos.y < PIT_FLOOR_Y + BALL_RADIUS) {
        b.pos.y = PIT_FLOOR_Y + BALL_RADIUS;
        b.vel.y = Math.max(0, -b.vel.y * 0.18);
        b.vel.x *= 1 - 3.5 * dt;
        b.vel.z *= 1 - 3.5 * dt;
      }
      if (b.pos.z < BACK_CURTAIN_Z + BALL_RADIUS) {
        b.pos.z = BACK_CURTAIN_Z + BALL_RADIUS;
        b.vel.z = Math.abs(b.vel.z) * 0.15;
        b.vel.x *= 0.5;
      }
    } else if (!b.inGutter && Math.abs(b.pos.x) > LANE_HALF_WIDTH - 0.015) {
      b.inGutter = true;
      b.gutterSide = b.pos.x >= 0 ? 1 : -1;
      b.spinRate = 0;
      b.vel.x *= 0.25;
      if (this.callbacks.onGutterDrop) this.callbacks.onGutterDrop();
    }

    if (b.inGutter && !b.inPit) {
      var targetX = b.gutterSide * GUTTER_CENTER_X;
      b.vel.x += (targetX - b.pos.x) * 42 * dt;
      b.vel.x *= 1 - 7.0 * dt;
      var gutterY = GUTTER_BOTTOM_Y + BALL_RADIUS;
      if (b.pos.y <= gutterY) {
        b.pos.y = gutterY;
        b.vel.y = Math.max(0, -b.vel.y * 0.15);
      }
      b.vel.z *= 1 - 0.16 * dt;
    } else if (!b.inPit) {
      if (b.pos.y <= BALL_RADIUS) {
        b.pos.y = BALL_RADIUS;
        if (b.vel.y < -0.25) b.vel.y = -b.vel.y * 0.15;
        else b.vel.y = 0;

        var dryFactor = b.pos.z > OIL_END_Z
          ? 0.26
          : smoothstep(-b.pos.z, -OIL_END_Z, -HEADPIN_Z + 1.4) * 1.45 + 0.38;
        var hookAccel = b.spinRate * 2.55 * dryFactor;
        b.vel.x += hookAccel * dt;
        b.spinRate *= 1 - 0.12 * dryFactor * dt;
        b.vel.z *= 1 - 0.032 * dryFactor * dt;
      }
    }

    var rollSpeedX = b.vel.z / BALL_RADIUS;
    var rollSpeedZ = -b.vel.x / BALL_RADIUS - b.spinRate * 11.0;
    b.angVel.set(rollSpeedX, -b.spinRate * 3.5, rollSpeedZ);
    var omegaLen = b.angVel.length();
    if (omegaLen > 0.001) {
      _axis.copy(b.angVel).divideScalar(omegaLen);
      _dq.setFromAxisAngle(_axis, omegaLen * dt);
      b.quat.premultiply(_dq).normalize();
    }
  };

  BowlingPhysicsWorld.prototype._stepPins = function (dt) {
    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      if (!p.active) continue;

      _pinUp.copy(_up).applyQuaternion(p.quat).normalize();
      p.tiltAngle = Math.acos(clamp(_pinUp.y, -1, 1));

      if (!p.knocked) {
        if (
          p.tiltAngle > 0.78 ||
          p.pos.y < -0.1 ||
          p.pos.z < PIN_DECK_END_Z - 0.08 ||
          Math.abs(p.pos.x) > LANE_HALF_WIDTH + 0.1
        ) {
          p.knocked = true;
        }
      }

      if (!p.wasHit && p.vel.lengthSq() === 0 && p.angVel.lengthSq() === 0) continue;

      p.vel.y -= 9.81 * dt;
      p.pos.addScaledVector(p.vel, dt);

      var wLen = p.angVel.length();
      if (wLen > 0.0001) {
        _axis.copy(p.angVel).divideScalar(wLen);
        _dq.setFromAxisAngle(_axis, wLen * dt);
        p.quat.premultiply(_dq).normalize();
      }

      _pinUp.copy(_up).applyQuaternion(p.quat).normalize();
      var inPit = p.pos.z < PIN_DECK_END_Z;
      var inGutter = !inPit && Math.abs(p.pos.x) > LANE_HALF_WIDTH;
      var floorY = inPit ? PIT_FLOOR_Y : (inGutter ? GUTTER_BOTTOM_Y : 0);

      if (p.pos.y < floorY) {
        p.pos.y = floorY;
        if (p.vel.y < 0) p.vel.y = -p.vel.y * 0.22;
        p.vel.x *= 1 - 5.2 * dt;
        p.vel.z *= 1 - 5.2 * dt;
      }

      var bellyY = p.pos.y + _pinUp.y * 0.138 - PIN_BELLY_RADIUS;
      if (bellyY < floorY) {
        p.pos.y += (floorY - bellyY);
        if (p.vel.y < 0) p.vel.y = -p.vel.y * 0.24;
        p.vel.x *= 1 - 3.6 * dt;
        p.vel.z *= 1 - 3.6 * dt;
        p.angVel.multiplyScalar(1 - 3.2 * dt);
      }

      var headY = p.pos.y + _pinUp.y * 0.345 - 0.032;
      if (headY < floorY) {
        var penH = floorY - headY;
        p.pos.y += penH;
        if (p.vel.y < 0) p.vel.y = -p.vel.y * 0.2;
        _torque.crossVectors(_pinUp, _up).multiplyScalar(-penH * 34);
        p.angVel.add(_torque);
        p.angVel.multiplyScalar(1 - 4.0 * dt);
      }

      if (!inPit && p.pos.y <= floorY + 0.02 && p.tiltAngle > 0.005) {
        _axis.crossVectors(_up, _pinUp);
        var sinTilt = _axis.length();
        if (sinTilt > 0.001) {
          _axis.divideScalar(sinTilt);
          if (p.tiltAngle < 0.32 && !p.knocked) {
            var restore = (0.32 - p.tiltAngle) * 32.0;
            p.angVel.addScaledVector(_axis, -restore * dt);
            p.angVel.multiplyScalar(1 - 2.6 * dt);
          } else if (p.tiltAngle < Math.PI * 0.5) {
            var tipTorque = Math.sin(p.tiltAngle) * 26.0;
            p.angVel.addScaledVector(_axis, tipTorque * dt);
          }
        }
      }

      var wallLimit = KICKBACK_X - PIN_BELLY_RADIUS;
      if (Math.abs(p.pos.x) > wallLimit) {
        var sign = Math.sign(p.pos.x);
        p.pos.x = sign * wallLimit;
        if (p.vel.x * sign > 0) {
          var impact = Math.abs(p.vel.x);
          p.vel.x = -p.vel.x * 0.62;
          p.angVel.z += sign * impact * 4.5;
          if (impact > 1.2 && this.callbacks.onWallBounce) {
            this.callbacks.onWallBounce(Math.min(1, impact / 6));
          }
        }
      }

      if (p.pos.z < BACK_CURTAIN_Z + 0.08) {
        p.pos.z = BACK_CURTAIN_Z + 0.08;
        if (p.vel.z < 0) {
          p.vel.z = -p.vel.z * 0.25;
          p.vel.x *= 0.65;
        }
      }

      p.vel.multiplyScalar(1 - 0.32 * dt);
      p.angVel.multiplyScalar(1 - 0.85 * dt);

      if (!p.knocked && p.tiltAngle < 0.025 && p.vel.lengthSq() < 0.005 && p.angVel.lengthSq() < 0.04) {
        p.vel.set(0, 0, 0);
        p.angVel.set(0, 0, 0);
        p.quat.slerp(_idQuat, 0.25);
      }
    }
  };

  BowlingPhysicsWorld.prototype._resolveBallPinCollisions = function () {
    var b = this.ball;
    if (!b.active || b.inGutter) return;
    var carryBoost = b.isPro ? (b.inSweetSpot ? 1.16 : 1.08) : 0.94;

    for (var i = 0; i < this.pins.length; i++) {
      var p = this.pins[i];
      if (!p.active) continue;

      _pinUp.copy(_up).applyQuaternion(p.quat).normalize();
      var bestPen = 0;
      for (var k = 0; k < 2; k++) {
        var h = PIN_SPHERE_H[k], r = PIN_SPHERE_R[k];
        _pA.copy(p.pos).addScaledVector(_pinUp, h);
        _diff.subVectors(_pA, b.pos);
        var dist = _diff.length();
        var minDist = BALL_RADIUS + r;
        if (dist < minDist && dist > 0.0001) {
          var pen = minDist - dist;
          if (pen > bestPen) {
            bestPen = pen;
            _normal.copy(_diff).divideScalar(dist);
            _hitPoint.copy(_pA);
          }
        }
      }

      if (bestPen <= 0) continue;
      p.wasHit = true;

      p.pos.addScaledVector(_normal, bestPen * 0.92);
      b.pos.addScaledVector(_normal, -bestPen * 0.08);

      _relVel.subVectors(p.vel, b.vel);
      var vn = _relVel.dot(_normal);
      if (vn >= 0) continue;

      var restitution = 0.68;
      var invBallM = 1 / b.mass;
      var invPinM = 1 / PIN_MASS;
      var j = (-(1 + restitution) * vn) / (invBallM + invPinM);

      p.vel.addScaledVector(_normal, j * invPinM * 1.12 * carryBoost);
      p.vel.y += Math.min(2.6, Math.abs(vn) * 0.18 + 0.35);

      b.vel.addScaledVector(_normal, -j * invBallM * 0.85);
      b.vel.y = Math.min(b.vel.y, 0);

      _comPos.copy(p.pos).addScaledVector(_pinUp, 0.145);
      _rVec.subVectors(_hitPoint, _comPos);
      _rVec.y -= 0.045;
      _torque.crossVectors(_rVec, _normal).multiplyScalar(j * 2.15);
      p.angVel.add(_torque);
      p.angVel.y += b.spinRate * 5.0;

      var intensity = clamp(Math.abs(vn) / 9.5, 0.15, 1.0);
      if (this.callbacks.onPinImpact) this.callbacks.onPinImpact(intensity, _hitPoint.clone(), true);
    }
  };

  BowlingPhysicsWorld.prototype._resolvePinPinCollisions = function () {
    var pins = this.pins, n = pins.length;
    for (var i = 0; i < n; i++) {
      var a = pins[i];
      if (!a.active) continue;
      for (var j = i + 1; j < n; j++) {
        var b = pins[j];
        if (!b.active) continue;
        if (!a.wasHit && !b.wasHit) continue;

        var dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y, dz = b.pos.z - a.pos.z;
        if (dx * dx + dy * dy + dz * dz > 0.32) continue;

        _pinUp.copy(_up).applyQuaternion(a.quat).normalize();
        _pinUp2.copy(_up).applyQuaternion(b.quat).normalize();

        var bestPen = 0, hitHA = 0.138, hitHB = 0.138;
        for (var ka = 0; ka < 3; ka++) {
          _pA.copy(a.pos).addScaledVector(_pinUp, PIN_SPHERE_H[ka]);
          for (var kb = 0; kb < 3; kb++) {
            _pB.copy(b.pos).addScaledVector(_pinUp2, PIN_SPHERE_H[kb]);
            _diff.subVectors(_pB, _pA);
            var dist = _diff.length();
            var minDist = PIN_SPHERE_R[ka] + PIN_SPHERE_R[kb];
            if (dist < minDist && dist > 0.0001) {
              var pen = minDist - dist;
              if (pen > bestPen) {
                bestPen = pen;
                hitHA = PIN_SPHERE_H[ka];
                hitHB = PIN_SPHERE_H[kb];
                _normal.copy(_diff).divideScalar(dist);
                _hitPoint.copy(_pA).addScaledVector(_normal, PIN_SPHERE_R[ka]);
              }
            }
          }
        }

        if (bestPen <= 0) continue;
        a.wasHit = true; b.wasHit = true;

        a.pos.addScaledVector(_normal, -bestPen * 0.5);
        b.pos.addScaledVector(_normal, bestPen * 0.5);

        _relVel.subVectors(b.vel, a.vel);
        var vn = _relVel.dot(_normal);
        if (vn >= 0) continue;

        var restitution = 0.64;
        var impulse = (-(1 + restitution) * vn) / (2 / PIN_MASS);
        var dv = (impulse / PIN_MASS) * 1.06;
        a.vel.addScaledVector(_normal, -dv);
        b.vel.addScaledVector(_normal, dv);

        if (Math.abs(vn) > 1.8) {
          var hop = Math.min(1.1, Math.abs(vn) * 0.09);
          a.vel.y += hop * 0.4;
          b.vel.y += hop;
        }

        _rVec.copy(_pinUp).multiplyScalar(hitHA - 0.145);
        _torque.crossVectors(_rVec, _normal).multiplyScalar(-impulse * 2.5);
        a.angVel.add(_torque);
        _torque.crossVectors(_up, _normal).multiplyScalar(-impulse * 0.65);
        a.angVel.add(_torque);

        _rVec.copy(_pinUp2).multiplyScalar(hitHB - 0.145);
        _torque.crossVectors(_rVec, _normal).multiplyScalar(impulse * 2.5);
        b.angVel.add(_torque);
        _torque.crossVectors(_up, _normal).multiplyScalar(impulse * 0.65);
        b.angVel.add(_torque);

        var impactStrength = clamp(Math.abs(vn) / 6.5, 0.08, 1.0);
        if (impactStrength > 0.14 && this.callbacks.onPinImpact) {
          this.callbacks.onPinImpact(impactStrength, _hitPoint.clone(), false);
        }
      }
    }
  };

  /* ============================================================================
     5. Classroom Teams & Frame Scoreboard State
     ============================================================================ */
  var nTeams = clamp(+K.Q.get('teams') || 4, 2, 4);
  var ROUNDS = clamp(+K.Q.get('rounds') || 3, 1, 5);
  var TEAMS = [];

  function makeEmptyFrames(count) {
    var arr = [];
    for (var i = 0; i < count; i++) {
      arr.push({ r1: null, r2: null, isStrike: false, isSpare: false, isSplit: false, done: false, bonus: 0, cum: null });
    }
    return arr;
  }

  function initTeams() {
    TEAMS = K.TEAMS.slice(0, nTeams).map(function (t) {
      return Object.assign({
        score: 0,
        strikes: 0,
        spares: 0,
        strikeStreak: 0,
        rolls: [],
        frames: makeEmptyFrames(ROUNDS)
      }, t);
    });
  }
  initTeams();
  var QS = K.questions('g3-u5-vocab');

  function formatFrameSymbols(fr) {
    if (!fr || fr.r1 === null) return ['', ''];
    if (fr.isStrike) return ['', 'X'];
    var s1 = fr.r1 === 0 ? '-' : String(fr.r1);
    if (fr.r2 === null) return [s1, ''];
    var s2 = fr.isSpare ? '/' : (fr.r2 === 0 ? '-' : String(fr.r2));
    return [s1, s2];
  }

  /* ============================================================================
     6. Sunlit 3-Lane Championship Bowling Pavilion (Bright EAA Daylight Atmosphere)
     ============================================================================ */
  var GQC = window.GameQualityCore || null;
  K._gqcTheme = 'alley';
  K.world.sky(0x78c4ff, 0xc8eaff, 0xfff0e0, 'alley');
  K.world.lights();
  if (!GQC) K.world.clouds(14, -80, 80);
  if (!IN_WORLD) K.world.ground(0x6eb84c);

  var pavilionGroup = new T3.Group();
  pavilionGroup.position.set(0, DECK_Y, 0);
  scene.add(pavilionGroup);

  var podiumGroup = new T3.Group();
  podiumGroup.position.set(0, DECK_Y, 0);
  scene.add(podiumGroup);

  // Dedicated warm championship pin-deck spotlight + approach rim fill
  var pinSpot = new T3.SpotLight(0xfff8eb, 14, 14, Math.PI / 4, 0.55, 1.3);
  pinSpot.position.set(0, 3.8, HEADPIN_Z + 1.5);
  pinSpot.target.position.set(0, 0.15, HEADPIN_Z - 0.45);
  pavilionGroup.add(pinSpot);
  pavilionGroup.add(pinSpot.target);

  var approachRim = new T3.PointLight(0xfff3d6, 2.2, 10, 1.4);
  approachRim.position.set(-1.3, 2.2, 2.0);
  pavilionGroup.add(approachRim);

  // Shared pin lathe geometry & lacquer materials
  function createPinLatheGeometry() {
    var pts = [
      [0.0, 0.0], [0.029, 0.0], [0.034, 0.02], [0.049, 0.068],
      [0.0605, 0.128], [0.0565, 0.175], [0.038, 0.232], [0.0235, 0.278],
      [0.0255, 0.312], [0.0325, 0.346], [0.025, 0.37], [0.012, 0.379], [0.0, 0.381]
    ].map(function (p) { return new T3.Vector2(p[0], p[1]); });
    var geo = new T3.LatheGeometry(pts, 24);
    geo.computeVertexNormals();
    return geo;
  }

  var pinGeo = createPinLatheGeometry();
  var pinTexWhite = createPinTexture(MAX_ANISO, false);
  var pinTexGold = createPinTexture(MAX_ANISO, true);
  var pinMatWhite = makePhysicalMat({
    map: pinTexWhite, roughness: 0.2, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.1
  });
  var pinMatGold = makePhysicalMat({
    map: pinTexGold, emissive: 0xffb320, emissiveIntensity: 0.22, roughness: 0.18, metalness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.08
  });

  var heroFasciaFace = null;
  var heroLedStrips = [];
  var sweepBarGroup = null;
  var trophyModel = null;
  var trophyAnchors = [];
  var charHolders = [], mons = [];

  function buildPavilion() {
    var laneTex = createLaneTextures(MAX_ANISO);
    var laneMat = makePhysicalMat({
      map: laneTex.map,
      roughnessMap: laneTex.roughnessMap,
      roughness: 0.40,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12
    });

    var gutterMat = new T3.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.42 });
    var railChromeMat = new T3.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.18, metalness: 0.86 });
    var dividerMat = new T3.MeshStandardMaterial({ color: 0xf5ead6, roughness: 0.42, metalness: 0.05 });
    var kickbackMat = new T3.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.05 });
    var hoodShellMat = new T3.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.32, metalness: 0.08 });
    var pitFloorMat = new T3.MeshStandardMaterial({ color: 0x263246, roughness: 0.78 });
    var backCurtainMat = new T3.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86 });

    // Raised warm foundation plinth under the entire 3-lane pavilion (hides grass cleanly)
    var plinth = new T3.Mesh(
      new T3.BoxGeometry(8.6, DECK_Y + 0.06, 26.8),
      new T3.MeshStandardMaterial({ color: 0xe6d2b2, roughness: 0.65 })
    );
    plinth.position.set(0, -(DECK_Y * 0.5) - 0.07, -7.8);
    plinth.receiveShadow = true;
    pavilionGroup.add(plinth);

    var laneTotalLen = 23.0; // z from +3.45 down to -19.55
    var laneCenterZ = PIN_DECK_END_Z + laneTotalLen * 0.5;
    var laneGeo = new T3.BoxGeometry(LANE_WIDTH, 0.08, laneTotalLen);
    var gutterLen = Math.abs(PIN_DECK_END_Z);
    var gutterCenterZ = PIN_DECK_END_Z * 0.5;
    var gutterGeo = new T3.CylinderGeometry(0.125, 0.125, gutterLen, 16, 1, true, Math.PI, Math.PI);
    var railGeo = new T3.BoxGeometry(0.036, 0.04, gutterLen);

    // Hero Center Lane (02) + 2 Flanking Decorative Club Lanes (01 & 03)
    var laneSpecs = [
      { x: -2.18, num: '01', accent: '#2FC58A', title: 'ADVENTURE', sub: 'SUNLIT MAPLE LANE', isHero: false },
      { x: 0.0,   num: '02', accent: '#4F9DFF', title: 'STRIKE CLUB', sub: 'CHAMPIONSHIP HERO LANE', isHero: true },
      { x: 2.18,  num: '03', accent: '#FFB320', title: 'ADVENTURE', sub: 'SUNLIT MAPLE LANE', isHero: false }
    ];

    laneSpecs.forEach(function (spec) {
      var g = new T3.Group();
      g.position.x = spec.x;

      // Main 39-board honey-maple lane surface (flush at y = 0)
      var laneMesh = new T3.Mesh(laneGeo, laneMat);
      laneMesh.position.set(0, -0.04, laneCenterZ);
      laneMesh.receiveShadow = true;
      g.add(laneMesh);

      // Left & right gutters + chrome rails
      [-1, 1].forEach(function (side) {
        var gutter = new T3.Mesh(gutterGeo, gutterMat);
        gutter.rotation.x = Math.PI / 2;
        gutter.position.set(side * GUTTER_CENTER_X, GUTTER_BOTTOM_Y + 0.12, gutterCenterZ);
        gutter.receiveShadow = true;
        g.add(gutter);

        var rail = new T3.Mesh(railGeo, railChromeMat);
        rail.position.set(side * (GUTTER_CENTER_X + 0.135), 0.02, gutterCenterZ);
        g.add(rail);
      });

      // Recessed pin pit floor + cushioned back curtain
      var pitFloor = new T3.Mesh(new T3.BoxGeometry(LANE_WIDTH + 0.52, 0.08, 1.35), pitFloorMat);
      pitFloor.position.set(0, PIT_FLOOR_Y - 0.04, PIN_DECK_END_Z - 0.65);
      g.add(pitFloor);

      var backCurtain = new T3.Mesh(new T3.BoxGeometry(LANE_WIDTH + 0.54, 1.35, 0.14), backCurtainMat);
      backCurtain.position.set(0, 0.34, BACK_CURTAIN_Z - 0.07);
      g.add(backCurtain);

      // White maple kickback side panels
      [-1, 1].forEach(function (side) {
        var kb = new T3.Mesh(new T3.BoxGeometry(0.06, 0.72, 2.6), kickbackMat);
        kb.position.set(side * (KICKBACK_X + 0.03), 0.32, HEADPIN_Z - 0.85);
        kb.receiveShadow = true;
        g.add(kb);
      });

      // Overhead Pinsetter Masking Hood + illuminated lane fascia + under-hood pin light strip
      var hoodGroup = new T3.Group();
      var hoodBody = new T3.Mesh(new T3.BoxGeometry(LANE_WIDTH + 0.64, 0.78, 0.56), hoodShellMat);
      hoodBody.position.set(0, 1.24, HEADPIN_Z + 0.45);
      hoodBody.castShadow = true;
      hoodGroup.add(hoodBody);

      var fasciaTex = createFasciaSignTexture(spec.num, spec.accent, spec.title, spec.sub, MAX_ANISO);
      var fasciaFace = new T3.Mesh(
        new T3.PlaneGeometry(LANE_WIDTH + 0.52, 0.52),
        new T3.MeshStandardMaterial({
          map: fasciaTex,
          emissiveMap: fasciaTex,
          emissive: new T3.Color(0xffffff),
          emissiveIntensity: 0.35,
          roughness: 0.22
        })
      );
      fasciaFace.position.set(0, 1.24, HEADPIN_Z + 0.74);
      hoodGroup.add(fasciaFace);
      if (spec.isHero) heroFasciaFace = fasciaFace;

      var lightStrip = new T3.Mesh(
        new T3.BoxGeometry(LANE_WIDTH + 0.25, 0.035, 0.09),
        new T3.MeshBasicMaterial({ color: 0xfff8e6 })
      );
      lightStrip.position.set(0, 0.84, HEADPIN_Z + 0.56);
      hoodGroup.add(lightStrip);

      // Flanking decorative lanes get standing 10-pin racks
      if (!spec.isHero) {
        PIN_LAYOUT.forEach(function (p) {
          var np = new T3.Mesh(pinGeo, pinMatWhite);
          np.position.set(p.x, 0, p.z);
          g.add(np);
        });
      }

      g.add(hoodGroup);
      pavilionGroup.add(g);
    });

    // Spacious sunlit hardwood approach apron behind the foul line
    var approachApron = new T3.Mesh(
      new T3.BoxGeometry(8.5, 0.08, 6.2),
      new T3.MeshStandardMaterial({ color: 0xd9ad73, roughness: 0.46, metalness: 0.04 })
    );
    approachApron.position.set(0, -0.045, 3.15);
    approachApron.receiveShadow = true;
    pavilionGroup.add(approachApron);

    // Warm cream lane dividers + glowing LED floor guide strips
    [-1.09, 1.09, -3.27, 3.27].forEach(function (divX) {
      var divider = new T3.Mesh(new T3.BoxGeometry(0.42, 0.11, 20.5), dividerMat);
      divider.position.set(divX, -0.01, -9.8);
      divider.receiveShadow = true;
      pavilionGroup.add(divider);

      var ledMat = new T3.MeshBasicMaterial({ color: Math.abs(divX) < 1.5 ? 0x4f9dff : 0xffb320 });
      var ledStrip = new T3.Mesh(new T3.BoxGeometry(0.028, 0.012, 18.8), ledMat);
      ledStrip.position.set(divX, 0.052, -9.4);
      pavilionGroup.add(ledStrip);
      if (Math.abs(divX) < 1.5) heroLedStrips.push(ledMat);
    });

    // 5-Part Composite Ball Return Unit on the left hero divider
    buildBallReturnUnit(-1.09, 1.55);

    // Bright Sunlit Open-Air Pavilion Architecture (cream columns, warm cedar slats, sunlit timber trusses)
    buildSunlitPavilionArchitecture();

    // Mechanical Pinsetter Sweep Bar on Hero Center Lane
    buildSweepBar();
  }

  function buildBallReturnUnit(x, z) {
    var unit = new T3.Group();
    unit.position.set(x, 0, z);

    var bodyMat = new T3.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.34, metalness: 0.12 });
    var chromeMat = new T3.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.16, metalness: 0.88 });
    var accentMat = new T3.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.2 });

    // 1. Base housing
    var base = new T3.Mesh(new T3.BoxGeometry(0.38, 0.34, 1.35), bodyMat);
    base.position.set(0, 0.17, 0);
    base.castShadow = true;
    unit.add(base);

    // 2. Rounded return hood front
    var hood = new T3.Mesh(new T3.CylinderGeometry(0.19, 0.21, 0.38, 20, 1, false, 0, Math.PI), accentMat);
    hood.rotation.z = Math.PI / 2;
    hood.position.set(0, 0.35, -0.52);
    unit.add(hood);

    // 3. Twin chrome ball rails
    [-0.09, 0.09].forEach(function (rx) {
      var rail = new T3.Mesh(new T3.CylinderGeometry(0.016, 0.016, 1.15, 10), chromeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(rx, 0.38, 0.08);
      unit.add(rail);
    });

    // 4 & 5. Two resting glossy house balls on the rack
    [0xe11d48, 0x059669].forEach(function (col, i) {
      var hb = new T3.Mesh(
        new T3.SphereGeometry(BALL_RADIUS * 0.96, 20, 16),
        makePhysicalMat({ color: col, roughness: 0.16, clearcoat: 0.9 })
      );
      hb.position.set(0, 0.47, 0.12 + i * 0.25);
      unit.add(hb);
    });

    pavilionGroup.add(unit);
  }

  function buildSunlitPavilionArchitecture() {
    var colMat = new T3.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.45 });
    var slatMat = new T3.MeshStandardMaterial({ color: 0xc48a54, roughness: 0.55 });
    var beamMat = new T3.MeshStandardMaterial({ color: 0xf4e3c8, roughness: 0.48 });
    var trimGoldMat = new T3.MeshStandardMaterial({ color: 0xffb320, roughness: 0.32, metalness: 0.18 });
    var lampGlowMat = new T3.MeshBasicMaterial({ color: 0xfff9e6 });
    var lowWallMat = new T3.MeshStandardMaterial({ color: 0xfdf4e3, roughness: 0.58 });

    // Low sunlit balustrade walls on left & right (keeping open sky & park views above!)
    [-1, 1].forEach(function (side) {
      var lowWall = new T3.Mesh(new T3.BoxGeometry(0.24, 1.05, 25.5), lowWallMat);
      lowWall.position.set(side * 4.25, 0.52, -7.8);
      lowWall.receiveShadow = true;
      pavilionGroup.add(lowWall);

      var railCap = new T3.Mesh(new T3.BoxGeometry(0.32, 0.09, 25.6), slatMat);
      railCap.position.set(side * 4.25, 1.08, -7.8);
      pavilionGroup.add(railCap);

      // Sunlit pavilion pillars + warm cedar decorative slats between pillars
      for (var z = 2.0; z >= -20.0; z -= 4.4) {
        var pillar = new T3.Mesh(new T3.BoxGeometry(0.32, 4.45, 0.32), colMat);
        pillar.position.set(side * 4.25, 2.22, z);
        pillar.castShadow = true;
        pavilionGroup.add(pillar);

        var cap = new T3.Mesh(new T3.BoxGeometry(0.40, 0.12, 0.40), trimGoldMat);
        cap.position.set(side * 4.25, 4.38, z);
        pavilionGroup.add(cap);
      }

      // Warm cedar accent slats along the lower-mid bay
      for (var sz = 1.2; sz >= -19.2; sz -= 1.1) {
        var slat = new T3.Mesh(new T3.BoxGeometry(0.06, 1.15, 0.10), slatMat);
        slat.position.set(side * 4.12, 1.65, sz);
        pavilionGroup.add(slat);
      }
    });

    // Bright sunlit back fascia wall behind pinsetters (warm cream + golden crest trim)
    var backWall = new T3.Mesh(new T3.BoxGeometry(8.8, 3.8, 0.28), lowWallMat);
    backWall.position.set(0, 1.9, -21.1);
    pavilionGroup.add(backWall);

    var backTrim = new T3.Mesh(new T3.BoxGeometry(8.9, 0.22, 0.34), trimGoldMat);
    backTrim.position.set(0, 3.75, -21.05);
    pavilionGroup.add(backTrim);

    // Overhead sunlit timber trusses & warm pendant light bars
    for (var bz = 2.0; bz >= -20.0; bz -= 4.4) {
      var beam = new T3.Mesh(new T3.BoxGeometry(8.9, 0.24, 0.26), beamMat);
      beam.position.set(0, 4.42, bz);
      pavilionGroup.add(beam);

      [-2.18, 0, 2.18].forEach(function (lx) {
        var fixture = new T3.Mesh(new T3.BoxGeometry(0.92, 0.08, 0.16), slatMat);
        fixture.position.set(lx, 3.92, bz);
        pavilionGroup.add(fixture);

        var glow = new T3.Mesh(new T3.BoxGeometry(0.84, 0.03, 0.11), lampGlowMat);
        glow.position.set(lx, 3.87, bz);
        pavilionGroup.add(glow);
      });
    }

    // Flanking sunny trophy pedestals at the pin-deck corners
    trophyAnchors = [];
    [-1, 1].forEach(function (s) {
      var ped = new T3.Mesh(new T3.CylinderGeometry(0.36, 0.44, 0.72, 18), colMat);
      ped.position.set(s * 3.65, 0.36, HEADPIN_Z + 0.65);
      ped.castShadow = true;
      pavilionGroup.add(ped);
      trophyAnchors.push({ x: s * 3.65, y: 0.74, z: HEADPIN_Z + 0.65, rotY: -s * 0.35 });
    });
  }

  function buildSweepBar() {
    sweepBarGroup = new T3.Group();
    var barMat = new T3.MeshStandardMaterial({ color: 0x2b1d40, roughness: 0.35, metalness: 0.35 });
    var stripeMat = new T3.MeshStandardMaterial({ color: 0xffb320, roughness: 0.28, metalness: 0.15 });
    var armMat = new T3.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.82 });

    var blade = new T3.Mesh(new T3.BoxGeometry(LANE_WIDTH + 0.08, 0.14, 0.08), barMat);
    sweepBarGroup.add(blade);

    var stripe = new T3.Mesh(new T3.BoxGeometry(LANE_WIDTH + 0.085, 0.028, 0.084), stripeMat);
    stripe.position.y = 0.02;
    sweepBarGroup.add(stripe);

    [-LANE_HALF_WIDTH - 0.03, LANE_HALF_WIDTH + 0.03].forEach(function (sx) {
      var arm = new T3.Mesh(new T3.CylinderGeometry(0.018, 0.018, 0.65, 8), armMat);
      arm.position.set(sx, 0.34, 0);
      sweepBarGroup.add(arm);
    });

    sweepBarGroup.position.set(0, 0.88, HEADPIN_Z + 0.55);
    pavilionGroup.add(sweepBarGroup);
  }

  function setActiveTeamLaneAccent(team) {
    if (!team) return;
    heroLedStrips.forEach(function (mat) { mat.color.setHex(team.hex); });
    if (heroFasciaFace) {
      var oldMap = heroFasciaFace.material.map;
      var newTex = createFasciaSignTexture('02', team.c, 'TEAM ' + team.name.toUpperCase(), 'CHAMPIONSHIP HERO LANE', MAX_ANISO);
      heroFasciaFace.material.map = newTex;
      heroFasciaFace.material.emissiveMap = newTex;
      heroFasciaFace.material.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    }
  }

  /* ============================================================================
     7. Hero Bowling Ball, 10 Glossy Pins, Trajectory Guide & Impact Particles
     ============================================================================ */
  var currentBallPreset = BALL_PRESETS[0];
  var ballGroup = null, ballSphereMesh = null, ballShadowMesh = null, ballProHalo = null;
  var pinGroups = [], pinBodyMeshes = [], pinShadows = [];

  function buildHeroBallAndPins() {
    var shadowTex = createContactShadowTexture();

    // Hero Bowling Ball with 3 recessed finger holes + chrome rims
    ballGroup = new T3.Group();
    var ballMat = makePhysicalMat({
      map: getBallTexture(currentBallPreset),
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });
    ballSphereMesh = new T3.Mesh(new T3.SphereGeometry(BALL_RADIUS, 36, 28), ballMat);
    ballSphereMesh.castShadow = true;
    ballSphereMesh.receiveShadow = true;
    ballGroup.add(ballSphereMesh);

    var holeMat = new T3.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    var rimMat = new T3.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
    var holes = [
      { dir: V(-0.18, 0.94, 0.28).normalize(), r: 0.0115 },
      { dir: V(0.18, 0.94, 0.28).normalize(), r: 0.0115 },
      { dir: V(0.0, 0.72, 0.69).normalize(), r: 0.0145 }
    ];
    holes.forEach(function (h) {
      var hole = new T3.Mesh(new T3.CylinderGeometry(h.r, h.r * 0.85, 0.014, 14), holeMat);
      hole.position.copy(h.dir).multiplyScalar(BALL_RADIUS - 0.004);
      hole.quaternion.setFromUnitVectors(_up, h.dir);
      ballGroup.add(hole);

      var rim = new T3.Mesh(new T3.TorusGeometry(h.r + 0.001, 0.0022, 8, 16), rimMat);
      rim.position.copy(h.dir).multiplyScalar(BALL_RADIUS + 0.001);
      rim.quaternion.setFromUnitVectors(V(0, 0, 1), h.dir);
      ballGroup.add(rim);
    });

    // Subtle golden equatorial ring shown when Pro Golden Strike Ball is active
    ballProHalo = new T3.Mesh(
      new T3.TorusGeometry(BALL_RADIUS * 1.008, 0.0055, 8, 32),
      new T3.MeshBasicMaterial({ color: 0xffd84a })
    );
    ballProHalo.rotation.y = Math.PI / 2;
    ballGroup.add(ballProHalo);

    pavilionGroup.add(ballGroup);

    ballShadowMesh = new T3.Mesh(
      new T3.PlaneGeometry(BALL_RADIUS * 2.5, BALL_RADIUS * 2.5),
      new T3.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.56 })
    );
    ballShadowMesh.rotation.x = -Math.PI / 2;
    ballShadowMesh.position.y = 0.004;
    pavilionGroup.add(ballShadowMesh);

    // 10 Hero Pins + base rings + contact shadows
    var baseRingGeo = new T3.CylinderGeometry(0.0295, 0.0295, 0.008, 18);
    var baseRingMat = new T3.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
    var pinShadowGeo = new T3.PlaneGeometry(0.145, 0.145);
    var pinShadowMat = new T3.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.46 });

    for (var i = 0; i < 10; i++) {
      var pg = new T3.Group();
      var body = new T3.Mesh(pinGeo, pinMatWhite);
      body.castShadow = true;
      body.receiveShadow = true;
      pg.add(body);

      var baseRing = new T3.Mesh(baseRingGeo, baseRingMat);
      baseRing.position.y = 0.004;
      pg.add(baseRing);

      pavilionGroup.add(pg);
      pinGroups.push(pg);
      pinBodyMeshes.push(body);

      var sh = new T3.Mesh(pinShadowGeo, pinShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.003;
      pavilionGroup.add(sh);
      pinShadows.push(sh);
    }
  }

  function applyBallPresetVisuals(preset, isPro) {
    currentBallPreset = preset;
    if (ballSphereMesh) {
      ballSphereMesh.material.map = getBallTexture(preset);
      ballSphereMesh.material.emissive = new T3.Color(isPro ? 0xffb320 : 0x000000);
      ballSphereMesh.material.emissiveIntensity = isPro ? 0.12 : 0.0;
      ballSphereMesh.material.needsUpdate = true;
    }
    if (ballProHalo) ballProHalo.visible = !!isPro;
  }

  // Live Curved 3D Trajectory Ribbon + 14 Animated Chevrons + Target Pocket Ring
  var trajectoryGroup = new T3.Group();
  var trajectoryRibbonMesh = null, trajectoryRibbonMat = null;
  var trajectoryChevronMeshes = [], trajectoryTargetRing = null;
  var _trajPts = [], _tangent = new T3.Vector3(), _side = new T3.Vector3();

  function buildTrajectoryGuide() {
    var maxSegments = 120;
    var positions = new Float32Array((maxSegments + 1) * 2 * 3);
    var indices = [];
    for (var i = 0; i < maxSegments; i++) {
      var a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    var ribbonGeo = new T3.BufferGeometry();
    ribbonGeo.setAttribute('position', new T3.BufferAttribute(positions, 3));
    ribbonGeo.setIndex(indices);
    ribbonGeo.setDrawRange(0, 0);

    trajectoryRibbonMat = new T3.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.48,
      side: T3.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    trajectoryRibbonMesh = new T3.Mesh(ribbonGeo, trajectoryRibbonMat);
    trajectoryRibbonMesh.frustumCulled = false;
    trajectoryGroup.add(trajectoryRibbonMesh);

    var chevronShape = new T3.Shape();
    chevronShape.moveTo(0, 0.095);
    chevronShape.lineTo(0.085, -0.045);
    chevronShape.lineTo(0.042, -0.045);
    chevronShape.lineTo(0, 0.025);
    chevronShape.lineTo(-0.042, -0.045);
    chevronShape.lineTo(-0.085, -0.045);
    chevronShape.closePath();

    var chevGeo = new T3.ShapeGeometry(chevronShape);
    chevGeo.rotateX(-Math.PI / 2);
    var chevMat = new T3.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.94, side: T3.DoubleSide, depthWrite: false
    });
    for (var ci = 0; ci < 14; ci++) {
      var cm = new T3.Mesh(chevGeo, chevMat);
      cm.visible = false;
      trajectoryGroup.add(cm);
      trajectoryChevronMeshes.push(cm);
    }

    var ringGeo = new T3.RingGeometry(0.055, 0.095, 28);
    ringGeo.rotateX(-Math.PI / 2);
    trajectoryTargetRing = new T3.Mesh(
      ringGeo,
      new T3.MeshBasicMaterial({
        color: 0xf59e0b, transparent: true, opacity: 0.92, side: T3.DoubleSide, depthWrite: false
      })
    );
    trajectoryGroup.add(trajectoryTargetRing);
    trajectoryGroup.visible = false;
    pavilionGroup.add(trajectoryGroup);
  }

  function updateTrajectoryGeometry(aimState, previewPower, isPro, elapsed) {
    if (!trajectoryGroup.visible) return;
    var res = sampleTrajectoryPoints(
      aimState.laneX, aimState.aimAngle, aimState.spin,
      currentBallPreset, previewPower, isPro, _trajPts
    );
    var points = res.points, entersGutter = res.entersGutter;
    var count = Math.min(points.length, 121);
    var posAttr = trajectoryRibbonMesh.geometry.getAttribute('position');

    for (var i = 0; i < count; i++) {
      var p = points[i];
      var next = points[Math.min(i + 1, count - 1)];
      var prev = points[Math.max(i - 1, 0)];
      _tangent.subVectors(next, prev);
      if (_tangent.lengthSq() < 1e-6) _tangent.set(0, 0, -1);
      else _tangent.normalize();
      _side.crossVectors(_tangent, _up).normalize();

      var t = i / Math.max(1, count - 1);
      var halfW = lerp(0.068, 0.032, t);
      var vIdx = i * 2;
      posAttr.setXYZ(vIdx, p.x - _side.x * halfW, 0.018, p.z - _side.z * halfW);
      posAttr.setXYZ(vIdx + 1, p.x + _side.x * halfW, 0.018, p.z + _side.z * halfW);
    }
    posAttr.needsUpdate = true;
    trajectoryRibbonMesh.geometry.setDrawRange(0, Math.max(0, (count - 1) * 6));

    var lastPt = points[count - 1];
    var isPocketAim = !entersGutter && lastPt && Math.abs(lastPt.x) < 0.16 && lastPt.z < HEADPIN_Z + 0.5;
    var ribbonColor = entersGutter ? 0xef4444 : (isPocketAim ? 0xf59e0b : 0x0ea5e9);
    trajectoryRibbonMat.color.setHex(ribbonColor);
    trajectoryTargetRing.material.color.setHex(ribbonColor);

    if (lastPt) {
      trajectoryTargetRing.position.set(lastPt.x, 0.024, lastPt.z);
      var rp = 1 + Math.sin(elapsed * 5.0) * 0.1;
      trajectoryTargetRing.scale.set(rp, rp, rp);
      trajectoryTargetRing.visible = true;
    } else {
      trajectoryTargetRing.visible = false;
    }

    var chevCount = trajectoryChevronMeshes.length;
    var flowPhase = (elapsed * 0.42) % 1;
    for (var ci = 0; ci < chevCount; ci++) {
      var m = trajectoryChevronMeshes[ci];
      if (count < 4) { m.visible = false; continue; }
      var u = (ci / chevCount + flowPhase) % 1;
      var idxF = u * (count - 2);
      var idx = Math.floor(idxF);
      var frac = idxF - idx;
      var pa = points[idx], pb = points[idx + 1];
      m.position.set(lerp(pa.x, pb.x, frac), 0.025, lerp(pa.z, pb.z, frac));
      var yaw = Math.atan2(pb.x - pa.x, pb.z - pa.z);
      m.rotation.set(0, yaw + Math.PI, 0);
      var sc = lerp(0.95, 0.55, u);
      m.scale.set(sc, sc, sc);
      m.visible = true;
    }
  }

  // Shockwave rings & instanced impact particles
  var shockwaves = [];
  var shockGeo = new T3.RingGeometry(0.10, 0.20, 32);
  shockGeo.rotateX(-Math.PI / 2);
  function spawnShockwave(lx, ly, lz, hex, maxScale) {
    var mat = new T3.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9, side: T3.DoubleSide, depthWrite: false });
    var m = new T3.Mesh(shockGeo, mat);
    m.position.set(lx, ly, lz);
    pavilionGroup.add(m);
    shockwaves.push({ mesh: m, mat: mat, age: 0, life: 0.58, maxScale: maxScale || 4.8 });
  }

  /* ============================================================================
     8. Physics World Instance, Sweep Bar Animation & Render Loop
     ============================================================================ */
  var impactShake = 0;
  var wentGutterThisRoll = false;
  var hitFirstPinThisRoll = false;
  var rollSettledDispatched = false;
  var sweepState = { active: false, timer: 0, didClear: false, onClear: null, onDone: null };

  var physics = new BowlingPhysicsWorld(currentBallPreset, {
    onPinImpact: function (intensity, localPos, isBallHit) {
      alleyAudio.playPinImpact(intensity, isBallHit);
      if (isBallHit && intensity > 0.28) {
        impactShake = Math.max(impactShake, intensity * 0.038);
        var worldPos = V(localPos.x, DECK_Y + localPos.y, localPos.z);
        if (!hitFirstPinThisRoll) {
          hitFirstPinThisRoll = true;
          var t = TEAMS[turnI];
          spawnShockwave(localPos.x, 0.03, localPos.z, (activeIsPro || physics.ball.inSweetSpot) ? 0xffd84a : (t ? t.hex : 0x4f9dff), 4.8);
          if (GQC && GQC.Juice) {
            GQC.Juice.hitstop(activeIsPro ? 42 : 30);
            GQC.Juice.spawnBurst(scene, worldPos, 'stars', activeIsPro ? 22 : 12);
          }
        }
        K.fx.burst(worldPos, Math.round(8 + intensity * 14), { color: [0xffd84a, 0xffffff, 0x4f9dff], speed: 3.4, size: 0.09, life: 0.55 });
      }
    },
    onGutterDrop: function () {
      wentGutterThisRoll = true;
      alleyAudio.playGutterDrop();
      K.fx.text('Gutter!', V(physics.ball.pos.x, DECK_Y + 0.65, physics.ball.pos.z), '#8a9099', 0.85);
    },
    onWallBounce: function (intensity) {
      alleyAudio.playPinImpact(intensity * 0.55, false);
    }
  });

  function syncMeshesToPhysics() {
    var b = physics.ball;
    if (ballGroup) {
      ballGroup.position.copy(b.pos);
      ballGroup.quaternion.copy(b.quat);
      ballGroup.visible = (phase !== 'title' && phase !== 'end') || true;
    }
    if (ballShadowMesh) {
      ballShadowMesh.visible = !b.inPit && ballGroup.visible;
      ballShadowMesh.position.set(b.pos.x, b.inGutter ? GUTTER_BOTTOM_Y + 0.004 : 0.004, b.pos.z);
    }
    for (var i = 0; i < physics.pins.length; i++) {
      var p = physics.pins[i];
      var g = pinGroups[i];
      var sh = pinShadows[i];
      if (!g) continue;
      g.visible = p.active;
      if (p.active) {
        g.position.copy(p.pos);
        g.quaternion.copy(p.quat);
        sh.visible = p.pos.z > PIN_DECK_END_Z && p.pos.y < 0.25 && Math.abs(p.pos.x) < LANE_HALF_WIDTH + 0.06;
        sh.position.set(p.pos.x, 0.003, p.pos.z);
      } else {
        sh.visible = false;
      }
    }
  }

  function rackFreshPins() {
    var goldIdx = 1 + Math.floor(Math.random() * 9); // 1 gleaming Golden Bonus Pin (+3!) per rack
    physics.resetAllPins(goldIdx);
    for (var i = 0; i < pinBodyMeshes.length; i++) {
      pinBodyMeshes[i].material = (i === goldIdx) ? pinMatGold : pinMatWhite;
    }
    syncMeshesToPhysics();
  }

  function startMechanicalSweep(resetFull, onDone) {
    phase = 'sweep';
    window.__k3phase = 'sweep';
    sweepState.active = true;
    sweepState.timer = 0;
    sweepState.didClear = false;
    sweepState.onClear = function () {
      if (resetFull) {
        rackFreshPins();
      } else {
        physics.clearKnockedPinsAndResetStanding();
        syncMeshesToPhysics();
      }
    };
    sweepState.onDone = onDone;
  }

  /* ============================================================================
     9. Characters & Live Hand-Held Bowling Ball on the Sunlit Approach Apron
     ============================================================================ */
  var heldBall = null, heldBallOwner = -1, _handPos = new T3.Vector3();
  function showHeldBall(ti, isPro) {
    hideHeldBall();
    if (ti < 0 || ti >= nTeams || !TEAMS[ti]) return;
    heldBall = new T3.Mesh(
      new T3.SphereGeometry(BALL_RADIUS * 1.05, 20, 16),
      makePhysicalMat({ map: getBallTexture(currentBallPreset), roughness: 0.16, clearcoat: 0.9 })
    );
    scene.add(heldBall);
    heldBallOwner = ti;
  }
  function hideHeldBall() {
    if (heldBall) { scene.remove(heldBall); heldBall = null; }
    heldBallOwner = -1;
  }

  function monSpot(i) {
    // Spread 2..4 team avatars neatly across the spacious approach apron
    var spread = nTeams >= 4 ? 1.55 : (nTeams === 3 ? 1.9 : 2.2);
    var x = (i - (nTeams - 1) / 2) * spread;
    return V(x, DECK_Y + 0.01, 3.65);
  }
  function placeCharacters() {
    charHolders.forEach(function (h, i) {
      if (!h) return;
      h.visible = i < nTeams;
      if (i < nTeams) {
        h.position.copy(monSpot(i));
        h.rotation.y = Math.PI;
      }
    });
  }

  // Active turn 3D marker on the approach apron
  var turnMarker = (function () {
    var g = new T3.Group();
    var ring = new T3.Mesh(
      new T3.RingGeometry(0.28, 0.38, 24),
      new T3.MeshBasicMaterial({ color: 0xff5fa2, side: T3.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    g.add(ring);
    g.userData.ring = ring;
    g.visible = false;
    scene.add(g);
    K.onFrame(function (dt, t) {
      if (!g.visible) return;
      var s = 1 + Math.sin(t * 4) * 0.06;
      ring.scale.set(s, s, 1);
    });
    return g;
  })();

  function setTurnMarker(i) {
    if (i < 0 || i >= TEAMS.length) { turnMarker.visible = false; return; }
    var t = TEAMS[i];
    turnMarker.visible = true;
    turnMarker.position.copy(monSpot(i));
    turnMarker.userData.ring.material.color.setHex(t.hex);
  }

  /* ============================================================================
     10. Camera Choreography (Title, Ask, Approach Aim, Pin Deck, Ball Chase, Podium)
     ============================================================================ */
  var cameraMode = 'auto'; // 'auto' | 'pindeck'
  var aimState = { laneX: 0, aimAngle: 0, spin: 0, spinDir: 'straight', spinStrength: 0.55 };
  var previewPower = 0.88;
  var _camTargetPos = new T3.Vector3(0, DECK_Y + 2.2, 5.4);
  var _camTargetLook = new T3.Vector3(0, DECK_Y + 0.35, -14.5);
  var _camCurrentLook = new T3.Vector3(0, DECK_Y + 0.35, -14.5);
  var snapCameraNext = true;

  function setFov(f) {
    if (K.camera.fov !== f) { K.camera.fov = f; K.camera.updateProjectionMatrix(); }
  }

  function updateCamera(dt, elapsed) {
    if (!K.camera) return;
    var isPortrait = (K.camera.aspect || 1.5) < 0.9;
    setFov(phase === 'title' ? (isPortrait ? 52 : 42) : (isPortrait ? 50 : 40));

    var dampLambda = 5.5;
    if (phase === 'title' || phase === 'loading') {
      var sway = Math.sin(elapsed * 0.34) * 0.85;
      _camTargetPos.set(sway, DECK_Y + 2.45 + Math.sin(elapsed * 0.25) * 0.1, isPortrait ? 8.2 : 6.4);
      _camTargetLook.set(0, DECK_Y + 0.38, -12.5);
      dampLambda = 2.4;
    } else if (phase === 'ask') {
      var focusX = (turnI >= 0 && turnI < nTeams) ? monSpot(turnI).x * 0.35 : 0;
      _camTargetPos.set(focusX, DECK_Y + (isPortrait ? 2.85 : 2.35), isPortrait ? 7.6 : 6.2);
      _camTargetLook.set(focusX * 0.4, DECK_Y + 0.35, -10.0);
      dampLambda = 3.2;
    } else if (phase === 'aim') {
      if (cameraMode === 'pindeck') {
        _camTargetPos.set(aimState.laneX * 0.35, DECK_Y + 1.05, HEADPIN_Z + 2.95);
        _camTargetLook.set(0, DECK_Y + 0.2, HEADPIN_Z - 0.45);
        dampLambda = 6.5;
      } else {
        _camTargetPos.set(aimState.laneX * 0.72, DECK_Y + 1.38, 3.05);
        _camTargetLook.set(aimState.laneX * 0.28 + Math.sin(aimState.aimAngle) * 3.5, DECK_Y + 0.22, -13.5);
        dampLambda = 7.5;
      }
    } else if (phase === 'roll') {
      var b = physics.ball;
      if (b.pos.z < -12.0 || b.hasCrossedPinDeck) {
        var sideBias = b.pos.x >= 0 ? 0.58 : -0.58;
        _camTargetPos.set(sideBias, DECK_Y + 1.02, HEADPIN_Z + 2.85);
        _camTargetLook.set(0, DECK_Y + 0.22, HEADPIN_Z - 0.48);
        dampLambda = 5.2;
      } else {
        _camTargetPos.set(b.pos.x * 0.65, DECK_Y + 1.24, Math.max(HEADPIN_Z + 4.2, b.pos.z + 3.2));
        _camTargetLook.set(b.pos.x * 0.35, DECK_Y + 0.18, b.pos.z - 5.5);
        dampLambda = 6.2;
      }
    } else if (phase === 'sweep') {
      _camTargetPos.set(0.35, DECK_Y + 1.12, HEADPIN_Z + 3.3);
      _camTargetLook.set(0, DECK_Y + 0.22, HEADPIN_Z - 0.35);
      dampLambda = 4.5;
    } else if (phase === 'end') {
      var a = Math.sin(elapsed * 0.3) * 1.4;
      _camTargetPos.set(a, DECK_Y + 2.45, 7.6);
      _camTargetLook.set(0, DECK_Y + 1.15, 2.2);
      dampLambda = 2.4;
    }

    var sx = 0, sy = 0;
    if (impactShake > 0.001) {
      sx = (Math.random() - 0.5) * impactShake;
      sy = (Math.random() - 0.5) * impactShake;
      impactShake = damp(impactShake, 0, 12, dt);
    }

    if (snapCameraNext) {
      snapCameraNext = false;
      K.camera.position.copy(_camTargetPos);
      _camCurrentLook.copy(_camTargetLook);
    } else {
      K.camera.position.x = damp(K.camera.position.x, _camTargetPos.x, dampLambda, dt) + sx;
      K.camera.position.y = damp(K.camera.position.y, _camTargetPos.y, dampLambda, dt) + sy;
      K.camera.position.z = damp(K.camera.position.z, _camTargetPos.z, dampLambda, dt);
      _camCurrentLook.x = damp(_camCurrentLook.x, _camTargetLook.x, dampLambda + 1.5, dt);
      _camCurrentLook.y = damp(_camCurrentLook.y, _camTargetLook.y, dampLambda + 1.5, dt);
      _camCurrentLook.z = damp(_camCurrentLook.z, _camTargetLook.z, dampLambda + 1.5, dt);
    }
    K.camera.lookAt(_camCurrentLook);
  }

  /* ============================================================================
     11. Main Frame Update Loop (Physics, Sweep, Trajectory, Characters, Shockwaves)
     ============================================================================ */
  var fpsSamples = [], lastFpsT = performance.now();
  var rollSpeedPill = null;

  K.onFrame(function (dt, elapsed) {
    var nowMs = performance.now(), realDt = (nowMs - lastFpsT) / 1000;
    lastFpsT = nowMs;
    if (realDt > 0.001 && realDt < 0.25) {
      fpsSamples.push(1 / realDt);
      if (fpsSamples.length > 90) fpsSamples.shift();
    }

    // Update trajectory ribbon & chevrons during aim
    if (phase === 'aim') {
      trajectoryGroup.visible = true;
      updateTrajectoryGeometry(aimState, previewPower, activeIsPro, elapsed);
    } else {
      trajectoryGroup.visible = false;
    }

    // Step Strike Club physics during roll
    if (phase === 'roll') {
      var stepRes = physics.step(dt);
      syncMeshesToPhysics();
      var b = physics.ball;
      var spd = Math.hypot(b.vel.x, b.vel.z);
      alleyAudio.updateRollingSound(spd, b.inGutter, b.active && !b.inPit);

      if (stepRes.settled && !rollSettledDispatched) {
        rollSettledDispatched = true;
        alleyAudio.stopRollingSound();
        if (rollSpeedPill) { rollSpeedPill.remove(); rollSpeedPill = null; }
        handleRollSettled();
      }
    }

    // Step mechanical pinsetter sweep bar
    if (sweepState.active && sweepBarGroup) {
      sweepState.timer += dt;
      var total = 1.18;
      var t = Math.min(1, sweepState.timer / total);
      if (t < 0.28) {
        var u1 = t / 0.28;
        sweepBarGroup.position.set(0, lerp(0.88, 0.1, u1), HEADPIN_Z + 0.55);
      } else if (t < 0.68) {
        var u2 = (t - 0.28) / 0.4;
        sweepBarGroup.position.set(0, 0.1, lerp(HEADPIN_Z + 0.55, PIN_DECK_END_Z - 0.1, u2));
        if (u2 > 0.52 && !sweepState.didClear) {
          sweepState.didClear = true;
          if (sweepState.onClear) sweepState.onClear();
        }
      } else {
        var u3 = (t - 0.68) / 0.32;
        sweepBarGroup.position.set(
          0,
          lerp(0.1, 0.88, u3),
          lerp(PIN_DECK_END_Z - 0.1, HEADPIN_Z + 0.55, u3)
        );
      }
      if (t >= 1) {
        sweepBarGroup.position.set(0, 0.88, HEADPIN_Z + 0.55);
        sweepState.active = false;
        var cb = sweepState.onDone;
        sweepState.onDone = null;
        if (cb) cb();
      }
    }

    // Update shockwave rings
    for (var si = shockwaves.length - 1; si >= 0; si--) {
      var sw = shockwaves[si];
      sw.age += dt;
      var sk = sw.age / sw.life;
      if (sk >= 1) {
        pavilionGroup.remove(sw.mesh);
        sw.mat.dispose();
        shockwaves.splice(si, 1);
      } else {
        var sc = 1 + (1 - Math.pow(1 - sk, 3)) * sw.maxScale;
        sw.mesh.scale.set(sc, sc, 1);
        sw.mat.opacity = (1 - sk) * 0.88;
      }
    }

    // Update kid characters & held ball visibility
    mons.forEach(function (m) { if (m) m.update(dt * (m._pace || 1)); });
    if (heldBall && heldBallOwner >= 0 && mons[heldBallOwner]) {
      var m0 = mons[heldBallOwner];
      var rb = m0.bones && m0.bones.RightHand;
      if (rb && charHolders[heldBallOwner] && charHolders[heldBallOwner].visible) {
        m0.root.updateMatrixWorld(true);
        rb.getWorldPosition(_handPos);
        heldBall.position.copy(_handPos).add(V(0, -0.05, -0.08));
        heldBall.visible = true;
      } else {
        heldBall.visible = false;
      }
    }
    var camPos = K.camera ? K.camera.position : null;
    charHolders.forEach(function (h, i) {
      if (!h) return;
      if (i >= nTeams) { h.visible = false; return; }
      if (phase === 'end' || phase === 'title') { h.visible = true; return; }
      if (phase === 'aim' || phase === 'roll' || phase === 'sweep') {
        h.visible = false; // keep camera sightline down the center lane 100% clear
        return;
      }
      var tooClose = camPos ? (camPos.distanceTo(h.position) < 2.2) : false;
      h.visible = !tooClose;
    });
    turnMarker.visible = (phase === 'ask' && turnI >= 0 && turnI < nTeams);

    // Override K3 default camera lerp with our Strike Club camera choreographer
    updateCamera(dt, elapsed);
  });

  /* ============================================================================
     12. Pro Controls Dock (.bw-bowl-dock) — Position, Aim, Spin, Ball Preset, Camera, Power
     ============================================================================ */
  var activeAimCleanup = null;

  function openAimDock(team, isPro, ballNum, onLaunch) {
    if (activeAimCleanup) { activeAimCleanup(); activeAimCleanup = null; }

    var posLimit = 0.44;
    var angleLimit = 0.09; // radians (~5.15 deg)
    aimState.laneX = 0;
    aimState.aimAngle = 0;
    aimState.spinDir = 'straight';
    aimState.spin = 0;

    applyBallPresetVisuals(currentBallPreset, isPro);
    physics.setBallPreset(currentBallPreset);
    physics.placeBallAtApproach(aimState.laneX, aimState.aimAngle);
    syncMeshesToPhysics();

    var meterPos = 0.28, meterDir = 1;
    var meterSpeed = isPro ? 1.05 : 1.24;

    var dock = K.ui.add(K.el('div', 'bw-bowl-dock' + (isPro ? ' is-golden' : '')));
    dock.style.setProperty('--c', team.c);

    // Row 1: Position | Fine Aim | Spin + Strength | Ball Presets | Camera Toggle
    var topRow = K.el('div', 'bw-dock-row');

    // 1. Lane Position
    var posPad = K.el('div', 'bw-pos-pad');
    var posL = K.el('button', 'bw-pos-btn', '◀'); posL.type = 'button'; posL.title = 'Move Left (←/A)';
    var posReadout = K.el('span', 'bw-pos-readout', 'Center');
    var posR = K.el('button', 'bw-pos-btn', '▶'); posR.type = 'button'; posR.title = 'Move Right (→/D)';
    posPad.appendChild(posL); posPad.appendChild(posReadout); posPad.appendChild(posR);

    // 2. Fine Aim
    var angPad = K.el('div', 'bw-angle-pad');
    var angL = K.el('button', 'bw-pos-btn', '↖'); angL.type = 'button'; angL.title = 'Aim Left (Q)';
    var angReadout = K.el('span', 'bw-pos-readout', '0°');
    var angR = K.el('button', 'bw-pos-btn', '↗'); angR.type = 'button'; angR.title = 'Aim Right (E)';
    angPad.appendChild(angL); angPad.appendChild(angReadout); angPad.appendChild(angR);

    // 3. Spin Direction + Strength
    var spinGrp = K.el('div', 'bw-spin-group');
    var spinSpecs = [
      { dir: 'left', lbl: '↶' },
      { dir: 'straight', lbl: '⬆' },
      { dir: 'right', lbl: '↷' }
    ];
    var spinBtns = spinSpecs.map(function (sp) {
      var b = K.el('button', 'bw-spin-pill' + (sp.dir === aimState.spinDir ? ' on' : ''), sp.lbl);
      b.type = 'button';
      b.dataset.dir = sp.dir;
      b.title = sp.dir === 'left' ? 'Left Hook (1)' : (sp.dir === 'straight' ? 'Straight (2)' : 'Right Hook (3)');
      b.onclick = function (e) {
        e.stopPropagation();
        aimState.spinDir = sp.dir;
        alleyAudio.playUiTick(680);
        syncAimUI();
      };
      spinGrp.appendChild(b);
      return b;
    });
    var spinStrBtn = K.el('button', 'bw-spin-str' + (aimState.spinStrength > 0.7 ? ' is-max' : ''), aimState.spinStrength > 0.7 ? 'Max' : 'Med');
    spinStrBtn.type = 'button';
    spinStrBtn.title = 'Hook Strength (Med / Max)';
    spinStrBtn.onclick = function (e) {
      e.stopPropagation();
      aimState.spinStrength = aimState.spinStrength > 0.7 ? 0.45 : 0.92;
      if (aimState.spinDir === 'straight') aimState.spinDir = 'left';
      alleyAudio.playUiTick(740);
      syncAimUI();
    };
    spinGrp.appendChild(spinStrBtn);

    // 4. Ball Preset Switcher (4 Swirled Pearl Balls)
    var ballGrp = K.el('div', 'bw-ball-group');
    var ballBtns = BALL_PRESETS.map(function (bp) {
      var b = K.el('button', 'bw-ball-pill' + (bp.id === currentBallPreset.id ? ' on' : ''));
      b.type = 'button';
      b.dataset.id = bp.id;
      b.title = bp.name + ' (' + bp.weightLbs + ' lb) — ' + bp.tagline;
      b.style.setProperty('--bc', bp.colorHex);
      b.style.setProperty('--ba', bp.accentHex);
      b.innerHTML = '<span class="bw-ball-dot"></span><span>' + bp.short + '</span>';
      b.onclick = function (e) {
        e.stopPropagation();
        applyBallPresetVisuals(bp, isPro);
        physics.setBallPreset(bp);
        alleyAudio.playUiTick(720);
        syncAimUI();
      };
      ballGrp.appendChild(b);
      return b;
    });

    // 5. Camera Mode Toggle (Auto / Pin Deck)
    var camBtn = K.el('button', 'bw-cam-btn' + (cameraMode === 'pindeck' ? ' on' : ''), cameraMode === 'pindeck' ? '🎯 Pin Deck' : '🎥 Auto');
    camBtn.type = 'button';
    camBtn.title = 'Toggle Camera View (C)';
    camBtn.onclick = function (e) {
      e.stopPropagation();
      cameraMode = (cameraMode === 'pindeck') ? 'auto' : 'pindeck';
      camBtn.classList.toggle('on', cameraMode === 'pindeck');
      camBtn.textContent = cameraMode === 'pindeck' ? '🎯 Pin Deck' : '🎥 Auto';
      alleyAudio.playUiTick(600);
    };

    topRow.appendChild(posPad);
    topRow.appendChild(angPad);
    topRow.appendChild(spinGrp);
    topRow.appendChild(ballGrp);
    topRow.appendChild(camBtn);
    dock.appendChild(topRow);

    // Row 2: Oscillating Power Meter with Golden Sweet-Spot (82–94%) + Giant BOWL! CTA
    var botRow = K.el('div', 'bw-dock-row');
    var pwrWrap = K.el('div', 'bw-power-wrap');
    var pwrHead = K.el('div', 'bw-power-head');
    var ballTag = (isPro ? '✨ Pro ' : '🎳 Mercy ') + currentBallPreset.name + ' (' + currentBallPreset.weightLbs + ' lb) · Ball ' + ballNum;
    var pwrLbl = K.el('span', '', ballTag);
    var pwrPct = K.el('span', '', 'Power 28%');
    pwrHead.appendChild(pwrLbl);
    pwrHead.appendChild(pwrPct);

    var pwrTrack = K.el('div', 'bw-power-track');
    var pwrFill = K.el('div', 'bw-power-fill');
    var pwrSweet = K.el('div', 'bw-power-sweet', 'SWEET');
    pwrSweet.style.left = Math.round(SWEET_SPOT_MIN * 100) + '%';
    pwrSweet.style.width = Math.round((SWEET_SPOT_MAX - SWEET_SPOT_MIN) * 100) + '%';
    var pwrNeedle = K.el('div', 'bw-power-needle');
    pwrTrack.appendChild(pwrFill);
    pwrTrack.appendChild(pwrSweet);
    pwrTrack.appendChild(pwrNeedle);
    pwrWrap.appendChild(pwrHead);
    pwrWrap.appendChild(pwrTrack);

    var bowlBtn = K.el('button', 'bw-bowl-btn' + (isPro ? ' is-golden' : ''), '🎳 BOWL!');
    bowlBtn.type = 'button';

    botRow.appendChild(pwrWrap);
    botRow.appendChild(bowlBtn);
    dock.appendChild(botRow);

    function syncAimUI() {
      aimState.laneX = clamp(aimState.laneX, -posLimit, posLimit);
      aimState.aimAngle = clamp(aimState.aimAngle, -angleLimit, angleLimit);
      aimState.spin = aimState.spinDir === 'left'
        ? -aimState.spinStrength
        : (aimState.spinDir === 'right' ? aimState.spinStrength : 0);

      var pct = Math.round((aimState.laneX / posLimit) * 100);
      posReadout.textContent = Math.abs(pct) < 8 ? 'Center' : (pct < 0 ? 'L ' + Math.abs(pct) + '%' : 'R ' + pct + '%');
      var deg = Math.round((aimState.aimAngle * 180) / Math.PI * 10) / 10;
      angReadout.textContent = (deg > 0 ? '+' : '') + deg.toFixed(0) + '°';

      spinBtns.forEach(function (b) { b.classList.toggle('on', b.dataset.dir === aimState.spinDir); });
      spinStrBtn.classList.toggle('is-max', aimState.spinStrength > 0.7);
      spinStrBtn.textContent = aimState.spinStrength > 0.7 ? 'Max' : 'Med';
      ballBtns.forEach(function (b) { b.classList.toggle('on', b.dataset.id === currentBallPreset.id); });
      pwrLbl.textContent = (isPro ? '✨ Pro ' : '🎳 Mercy ') + currentBallPreset.name + ' (' + currentBallPreset.weightLbs + ' lb) · Ball ' + ballNum;

      physics.placeBallAtApproach(aimState.laneX, aimState.aimAngle);
      syncMeshesToPhysics();
    }
    syncAimUI();

    posL.onclick = function (e) { e.stopPropagation(); aimState.laneX -= 0.06; alleyAudio.playUiTick(580); syncAimUI(); };
    posR.onclick = function (e) { e.stopPropagation(); aimState.laneX += 0.06; alleyAudio.playUiTick(580); syncAimUI(); };
    angL.onclick = function (e) { e.stopPropagation(); aimState.aimAngle -= 0.016; alleyAudio.playUiTick(620); syncAimUI(); };
    angR.onclick = function (e) { e.stopPropagation(); aimState.aimAngle += 0.016; alleyAudio.playUiTick(620); syncAimUI(); };

    var fn = K.onFrame(function (dt) {
      meterPos += meterDir * meterSpeed * dt;
      if (meterPos >= 1) { meterPos = 1; meterDir = -1; }
      else if (meterPos <= 0.25) { meterPos = 0.25; meterDir = 1; }
      previewPower = meterPos;
      var p = Math.round(meterPos * 100);
      var inSweet = meterPos >= SWEET_SPOT_MIN && meterPos <= SWEET_SPOT_MAX;
      pwrFill.style.width = p + '%';
      pwrNeedle.style.left = p + '%';
      pwrPct.textContent = inSweet ? ('⚡ SWEET ' + p + '%') : ('Power ' + p + '%');
      pwrWrap.classList.toggle('in-sweet', inSweet);
    });

    // Direct 3D canvas drag to slide position & flick up to bowl
    var dragging = false, dragStartX = 0, dragStartY = 0, dragOrigPos = 0;
    var cv = K.renderer.domElement;
    function onPtrDown(ev) {
      if (ev.target !== cv) return;
      dragging = true;
      dragStartX = ev.clientX; dragStartY = ev.clientY; dragOrigPos = aimState.laneX;
    }
    function onPtrMove(ev) {
      if (!dragging) return;
      var dx = ev.clientX - dragStartX;
      aimState.laneX = dragOrigPos + (dx / Math.max(window.innerWidth * 0.26, 170)) * posLimit;
      syncAimUI();
    }
    function onPtrUp(ev) {
      if (!dragging) return;
      dragging = false;
      if (dragStartY - ev.clientY > 55) releaseBall(false);
    }

    var mountedAt = performance.now(), released = false;
    var autoTimers = [];

    function cleanupAim() {
      autoTimers.forEach(clearTimeout);
      autoTimers = [];
      K.offFrame(fn);
      dock.remove();
      removeEventListener('keydown', onKey);
      cv.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerup', onPtrUp);
      activeAimCleanup = null;
    }
    activeAimCleanup = cleanupAim;

    function releaseBall(fromAuto) {
      if (released) return;
      if (!fromAuto && performance.now() - mountedAt < 200) return;
      released = true;
      var lockedPower = meterPos;
      var inSweet = lockedPower >= SWEET_SPOT_MIN && lockedPower <= SWEET_SPOT_MAX;
      cleanupAim();
      alleyAudio.playPowerLock(inSweet);
      onLaunch(aimState, lockedPower, currentBallPreset, inSweet);
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault(); aimState.laneX -= 0.05; syncAimUI();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault(); aimState.laneX += 0.05; syncAimUI();
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault(); aimState.aimAngle -= 0.015; syncAimUI();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault(); aimState.aimAngle += 0.015; syncAimUI();
      } else if (e.key === '1') {
        aimState.spinDir = 'left'; syncAimUI();
      } else if (e.key === '2') {
        aimState.spinDir = 'straight'; syncAimUI();
      } else if (e.key === '3') {
        aimState.spinDir = 'right'; syncAimUI();
      } else if (e.key === 'c' || e.key === 'C') {
        camBtn.onclick(e);
      } else if (e.key === 'b' || e.key === 'B') {
        var idx = (BALL_PRESETS.indexOf(currentBallPreset) + 1) % BALL_PRESETS.length;
        applyBallPresetVisuals(BALL_PRESETS[idx], isPro);
        physics.setBallPreset(BALL_PRESETS[idx]);
        syncAimUI();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        releaseBall(false);
      }
    }

    bowlBtn.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      releaseBall(false);
    });
    addEventListener('keydown', onKey);
    cv.addEventListener('pointerdown', onPtrDown);
    window.addEventListener('pointermove', onPtrMove);
    window.addEventListener('pointerup', onPtrUp);

    var autoRoll = K.DEMO || (K.isAI && K.isAI(team));
    if (autoRoll) {
      autoTimers.push(setTimeout(function () {
        if (released) return;
        aimState.spinDir = Math.random() < 0.5 ? 'left' : 'right';
        aimState.spinStrength = 0.55;
        aimState.laneX = (aimState.spinDir === 'left' ? 0.16 : -0.16) + rnd(-0.06, 0.06);
        aimState.aimAngle = aimState.spinDir === 'left' ? 0.015 : -0.015;
        syncAimUI();
      }, 360));
      autoTimers.push(setTimeout(function () {
        if (!released) {
          meterPos = 0.88; // clean pocket power for AI/demo
          releaseBall(true);
        }
      }, 920 + Math.random() * 320));
    }
  }

  /* ============================================================================
     13. 3-Step How to Play Modal & Live HUD / Frame Strip / Callouts
     ============================================================================ */
  var HOWTO_STEPS = [
    { ico: '🎤', c: '#ff5fa2', t: '1. Answer to Power Up', s: 'Answer right for the Pro Strike Ball! Wrong answer? You still roll a Mercy Ball!' },
    { ico: '🎯', c: '#4f9dff', t: '2. Position, Spin & Ball', s: 'Slide left or right, choose your hook curve & pearl ball, and watch the live 3D path!' },
    { ico: '🎳', c: '#2fc58a', t: '3. Hit the Sweet-Spot!', s: 'Tap BOWL in the 82–94% Sweet-Spot! Knock all 10 for a STRIKE (X) or finish them for a SPARE (/)!' }
  ];

  function openHowTo(onClose) {
    var existing = document.querySelector('.bw-howto-modal');
    if (existing) existing.remove();
    var modal = K.ui.add(K.el('div', 'bw-howto-modal'));
    var card = K.el('div', 'bw-howto-card');
    card.innerHTML = '<h2 class="bw-howto-title">🎳 How to Play Bowling 3D</h2>';
    var grid = K.el('div', 'bw-steps');
    HOWTO_STEPS.forEach(function (st, idx) {
      var box = K.el('div', 'bw-step');
      box.style.setProperty('--sc', st.c);
      box.innerHTML =
        '<span class="bw-step-num">' + (idx + 1) + '</span>' +
        '<div class="bw-step-ico">' + st.ico + '</div>' +
        '<b>' + st.t + '</b>' +
        '<p>' + st.s + '</p>';
      var sayBtn = K.el('button', 'bw-step-say', '🔊 Listen');
      sayBtn.type = 'button';
      sayBtn.onclick = function () { K.sfx('hello'); K.say(st.s); };
      box.appendChild(sayBtn);
      grid.appendChild(box);
    });
    card.appendChild(grid);
    var closeBtn = K.el('button', 'btn green', '👍 Got It! Let’s Bowl!');
    closeBtn.type = 'button';
    closeBtn.onclick = function () {
      try { localStorage.setItem('eaa_howto_bowling3d_v1', '1'); } catch (e) {}
      modal.remove();
      if (typeof onClose === 'function') onClose();
    };
    card.appendChild(closeBtn);
    modal.appendChild(card);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeBtn.onclick(); });
    K.say('How to play Bowling! Step 1: Answer right for the Pro Strike Ball. Step 2: Aim, pick your curve spin and pearl ball. Step 3: Tap Bowl in the golden sweet-spot for a strike or spare!');
  }

  function addHelpTopButton() {
    var tb = document.querySelector('.topbtns');
    if (!tb || tb.querySelector('.bw-help-ibtn')) return;
    var hb = K.el('button', 'ibtn bw-help-ibtn', '❓');
    hb.type = 'button';
    hb.title = 'How to Play';
    hb.onclick = function () { openHowTo(); };
    tb.insertBefore(hb, tb.firstChild);
  }

  var hud = null, turnBannerEl = null, liveBoardEl = null, frameStripEl = null, calloutEl = null, calloutTimer = null;

  function showCallout(titleText, kind, durationMs, subText) {
    if (calloutEl) { calloutEl.remove(); calloutEl = null; }
    if (calloutTimer) { clearTimeout(calloutTimer); calloutTimer = null; }
    var html = '<span class="bw-callout-title">' + titleText + '</span>' +
      (subText ? '<span class="bw-callout-sub">' + subText + '</span>' : '');
    calloutEl = K.ui.add(K.el('div', 'bw-callout' + (kind ? (' is-' + kind) : ''), html));
    calloutTimer = setTimeout(function () {
      if (calloutEl) { calloutEl.remove(); calloutEl = null; }
      calloutTimer = null;
    }, durationMs || 1800);
  }

  function updateLiveScoreUI(activeI, actionHint) {
    if (turnBannerEl && activeI >= 0 && TEAMS[activeI]) {
      var t = TEAMS[activeI];
      turnBannerEl.style.setProperty('--c', t.c);
      var suffix = actionHint || ('<b>Team ' + t.name + '’s Turn!</b> (Ball ' + ballInFrame + ')');
      turnBannerEl.innerHTML = '<span class="bw-turn-dot"></span><span>Frame ' + (round + 1) + ' of ' + ROUNDS + ' · ' + suffix + '</span>';
    }

    if (frameStripEl && activeI >= 0 && TEAMS[activeI]) {
      var at = TEAMS[activeI];
      frameStripEl.style.setProperty('--c', at.c);
      var fHtml = at.frames.map(function (fr, fi) {
        var syms = formatFrameSymbols(fr);
        var c1 = syms[0], c2 = syms[1];
        var cls1 = c1 === '-' ? ' is-gutter' : '';
        var cls2 = c2 === 'X' ? ' is-strike' : (c2 === '/' ? ' is-spare' : (c2 === '-' ? ' is-gutter' : ''));
        return '<div class="bw-frame-box' + (fi === round ? ' is-current' : '') + (fi === ROUNDS - 1 ? ' is-final' : '') + '">' +
          '<div class="bw-frame-num"><span>F' + (fi + 1) + '</span></div>' +
          '<div class="bw-frame-rolls">' +
            '<span class="bw-roll-chip' + cls1 + '">' + c1 + '</span>' +
            '<span class="bw-roll-chip' + cls2 + '">' + c2 + '</span>' +
          '</div>' +
          '<div class="bw-frame-sum">' + (fr.cum !== null ? fr.cum : '') + '</div>' +
        '</div>';
      }).join('');
      frameStripEl.innerHTML = fHtml +
        '<div class="bw-frame-total"><small>' + at.name + '</small><b>' + at.score + '</b></div>';
    }

    if (liveBoardEl) {
      var rowsHtml = TEAMS.map(function (t, ti) {
        var cells = [];
        for (var r = 0; r < ROUNDS; r++) {
          var fr = t.frames[r];
          var cls = '', txt = '·';
          if (fr && fr.r1 !== null) {
            if (fr.isStrike) { cls = ' strike'; txt = 'X'; }
            else if (fr.isSpare) { cls = ' spare'; txt = '/'; }
            else if (fr.r2 !== null) { txt = String(fr.r1 + fr.r2); }
            else { txt = String(fr.r1); }
          }
          cells.push('<span class="bw-fcell' + cls + '">' + txt + '</span>');
        }
        return '<div class="bw-live-row' + (ti === activeI ? ' on' : '') + '" style="--c:' + t.c + '">' +
          '<b>' + t.name + '</b>' +
          '<div class="bw-live-frames">' + cells.join('') + '</div>' +
          '<span class="bw-live-tot">' + t.score + '</span>' +
        '</div>';
      }).join('');
      liveBoardEl.innerHTML = '<div class="bw-live-head">🎳 Scorecard · ' + ROUNDS + ' Frames</div>' + rowsHtml;
    }
  }

  /* ============================================================================
     14. Classroom Game Flow (Title -> ESL Question -> Aim -> Roll -> Sweep -> Podium)
     ============================================================================ */
  var phase = 'loading', round = 0, turnI = 0, ballInFrame = 1, activeIsPro = true;
  var standingBeforeRoll = [];
  var wasSplitLeave = false;
  var demoN = 0, DEMO_WRONG = [3, 7], uiRunId = 0;

  function afterWall(ms, fn) {
    var tok = uiRunId;
    return setTimeout(function () { if (tok === uiRunId) fn(); }, ms);
  }

  function rebuildSetup(newTeams, newRounds) {
    nTeams = clamp(newTeams || nTeams, 2, 4);
    ROUNDS = clamp(newRounds || ROUNDS, 1, 5);
    initTeams();
    placeCharacters();
  }

  function title() {
    uiRunId++;
    if (activeAimCleanup) activeAimCleanup();
    alleyAudio.stopRollingSound();
    sweepState.active = false;
    phase = 'title';
    window.__k3phase = 'title';
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    setTurnMarker(-1);
    rackFreshPins();
    physics.placeBallAtApproach(0, 0);
    syncMeshesToPhysics();
    placeCharacters();
    K.ui.clear();
    snapCameraNext = true;

    var shell = K.ui.add(K.el('div', 'bw-title-shell'));

    var topZone = K.el('div', 'bw-title-top');
    topZone.innerHTML =
      '<img class="logo" src="art/logo.png" alt="Bowling 3D" onerror="this.remove()">' +
      '<div class="say" id="bw-sub-rules" style="--c:#ff5fa2">🎳 Real 40ft Hook Physics · 4 Pearl Balls · STRIKES (X) &amp; SPARES (/) · ' + ROUNDS + ' frames!</div>';
    shell.appendChild(topZone);

    var dock = K.el('div', 'bw-title-dock');
    var controls = K.el('div', 'bw-title-controls');

    var setup = K.el('div', 'bw-setup');
    var tGrp = K.el('div', 'bw-setup-grp', '<span>👥 Teams:</span>');
    var teamBtns = [];
    [2, 3, 4].forEach(function (nt) {
      var b = K.el('button', 'bw-pill' + (nt === nTeams ? ' on' : ''), String(nt));
      b.type = 'button'; b.dataset.val = String(nt);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nt, ROUNDS);
        teamBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === nTeams); });
        renderClsSlot();
      };
      teamBtns.push(b); tGrp.appendChild(b);
    });

    var rGrp = K.el('div', 'bw-setup-grp', '<span>🎳 Frames:</span>');
    var roundBtns = [];
    [2, 3, 4, 5].forEach(function (nr) {
      var b = K.el('button', 'bw-pill' + (nr === ROUNDS ? ' on' : ''), String(nr));
      b.type = 'button'; b.dataset.val = String(nr);
      b.onclick = function () {
        K.sfx('hello');
        rebuildSetup(nTeams, nr);
        roundBtns.forEach(function (btn) { btn.classList.toggle('on', +btn.dataset.val === ROUNDS); });
        var sub = document.getElementById('bw-sub-rules');
        if (sub) sub.innerHTML = '🎳 Real 40ft Hook Physics · 4 Pearl Balls · STRIKES (X) &amp; SPARES (/) · ' + ROUNDS + ' frames!';
      };
      roundBtns.push(b); rGrp.appendChild(b);
    });
    setup.appendChild(tGrp);
    setup.appendChild(rGrp);
    controls.appendChild(setup);

    var clsSlot = K.el('div', 'bw-title-cls');
    function renderClsSlot() {
      clsSlot.innerHTML = '';
      K.cls.setupRow(clsSlot, nTeams);
    }
    renderClsSlot();
    controls.appendChild(clsSlot);
    dock.appendChild(controls);

    var cta = K.el('div', 'bw-title-cta');
    var rows = K.el('div', 'rows');
    var howBtn = K.el('button', 'btn soft', '❓ How to Play');
    howBtn.type = 'button';
    howBtn.onclick = function () { K.audio(); alleyAudio.unlock(); K.loadSounds(['hello']); openHowTo(); };
    var go = K.el('button', 'btn green', '▶ Play Bowling!');
    go.type = 'button';
    go.onclick = function () {
      K.audio();
      alleyAudio.unlock();
      K.loadSounds(['hello', 'correct', 'wrong', 'strike', 'pins', 'win', 'music', 'crowd']);
      K.loop('music', 0.18);
      K.loop('crowd', 0.12);
      K.cls.assign(TEAMS);
      start();
    };
    rows.appendChild(howBtn);
    rows.appendChild(go);
    cta.appendChild(rows);
    dock.appendChild(cta);

    shell.appendChild(dock);
    K.ui.topButtons();
    addHelpTopButton();

    mons.slice(0, nTeams).forEach(function (m, i) {
      K.after(0.35 + i * 0.4, function () {
        if (phase === 'title' && m) {
          m.setState('hello');
          K.after(1.3, function () { if (phase === 'title') m.setState('idle'); });
        }
      });
    });

    var seenHowTo = false;
    try { seenHowTo = localStorage.getItem('eaa_howto_bowling3d_v1') === '1'; } catch (e) {}
    if (K.Q.has('howto') || (!seenHowTo && !K.DEMO && !K.CAPTURE)) {
      afterWall(350, function () { if (phase === 'title') openHowTo(); });
    }
    if (K.DEMO) afterWall(1600, function () { if (phase === 'title') go.onclick(); });
  }

  function start() {
    uiRunId++;
    initTeams();
    rackFreshPins();
    K.ui.clear();
    K.ui.topButtons();
    addHelpTopButton();
    hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' 🎳'; });
    turnBannerEl = K.ui.add(K.el('div', 'bw-turn-banner'));
    frameStripEl = K.ui.add(K.el('div', 'bw-frame-strip'));
    liveBoardEl = K.ui.add(K.el('div', 'bw-live-board'));
    hud.refresh(-1);
    round = 0;
    turnI = 0;
    ballInFrame = 1;
    nextTurn();
  }

  function beginAimPhase(isPro, ballNum) {
    var t = TEAMS[turnI];
    var m = mons[turnI];
    cameraMode = 'auto';
    phase = 'aim';
    window.__k3phase = 'aim';
    var hint = ballNum === 2
      ? (wasSplitLeave ? '🔥 <b>Team ' + t.name + '</b>: Ball 2 — SPLIT PICKUP!' : '✨ <b>Team ' + t.name + '</b>: Ball 2 — Go for the SPARE!')
      : (isPro ? '🌟 <b>Team ' + t.name + '</b>: Pro Strike Ball! Aim, Spin &amp; Bowl!' : '🎳 <b>Team ' + t.name + '</b>: Mercy Ball! Aim &amp; Bowl!');
    updateLiveScoreUI(turnI, hint);
    if (m) m.setState('ready');

    openAimDock(t, isPro, ballNum, function (aimCfg, lockedPower, preset, inSweet) {
      hideHeldBall();
      launchHeroThrow(aimCfg, lockedPower, preset, isPro, inSweet);
    });
  }

  function nextTurn() {
    if (turnI >= nTeams) { turnI = 0; round++; }
    if (round >= ROUNDS) return finish();
    var t = TEAMS[turnI], m = mons[turnI];
    ballInFrame = 1;
    wasSplitLeave = false;
    activeIsPro = true;
    phase = 'ask';
    window.__k3phase = 'ask';

    setActiveTeamLaneAccent(t);
    hud.refresh(turnI);
    setTurnMarker(turnI);
    updateLiveScoreUI(turnI, '🎤 <b>Team ' + t.name + '</b>: Answer for the Pro Strike Ball!');
    demoN++;
    rackFreshPins();
    physics.placeBallAtApproach(0, 0);
    syncMeshesToPhysics();

    if (turnI === 0) K.ui.big('Frame ' + (round + 1) + ' of ' + ROUNDS, 1.2, true);
    if (m) {
      m.setState('hello');
      afterWall(650, function () { if (phase === 'ask') m.setState('ready'); });
    }
    K.sfx('hello');

    afterWall(450, function () {
      if (phase !== 'ask') return;
      var qObj = QS.next();
      K.ui.ask(qObj, t, {
        prompt: 'answer right for the Pro Strike Ball!',
        demoRight: DEMO_WRONG.indexOf(demoN) < 0,
        onAnswer: function (ok) {
          activeIsPro = !!ok;
          if (ok) {
            K.sfx('correct');
            if (m) m.setState('cheer');
            K.fx.burst(monSpot(turnI).add(V(0, 1.2, 0)), 22, { color: [t.hex, 0xffd84a], speed: 4.2, size: 0.14, life: 0.55 });
            K.ui.toast('✨ PRO STRIKE BALL UNLOCKED!', 1.3, '#ffb320');
            showHeldBall(turnI, true);
            afterWall(240, function () { beginAimPhase(true, 1); });
          } else {
            // Zero-shame ESL: read right answer aloud & still grant Mercy Practice Ball!
            K.sfx('wrong');
            if (m) m.setState('sad');
            var rightAns = qObj && (qObj.a || qObj.ans || (qObj.opts && qObj.opts[qObj.ok]));
            if (rightAns && typeof rightAns === 'string') {
              K.say('Good try! The answer is: ' + rightAns + '. Now roll your practice ball!');
            } else {
              K.say('Good try! Roll your practice ball!');
            }
            K.ui.toast('🎳 Mercy Ball! Aim &amp; bowl your best!', 1.5, t.c);
            afterWall(650, function () {
              showHeldBall(turnI, false);
              beginAimPhase(false, 1);
            });
          }
        }
      });
    });
  }

  function launchHeroThrow(aimCfg, lockedPower, preset, isPro, inSweet) {
    phase = 'roll';
    window.__k3phase = 'roll';
    wentGutterThisRoll = false;
    hitFirstPinThisRoll = false;
    rollSettledDispatched = false;
    standingBeforeRoll = physics.getStandingPinIds();

    var t = TEAMS[turnI], m = mons[turnI];
    var params = physics.launchBall(aimCfg.laneX, aimCfg.aimAngle, aimCfg.spin, lockedPower, preset, isPro);

    alleyAudio.playBallDrop();
    alleyAudio.startRollingSound();

    if (inSweet) {
      K.ui.toast('⚡ GOLDEN SWEET-SPOT POWER!', 1.25, '#2fc58a');
      K.fx.burst(V(aimCfg.laneX, DECK_Y + 0.35, 0.2), 18, { color: [0xffd84a, t.hex], speed: 3.4, size: 0.11, life: 0.5 });
    }
    if (m) {
      m.setState('bowl');
      K.after(0.95, function () { m.setState('idle'); });
    }

    if (rollSpeedPill) rollSpeedPill.remove();
    rollSpeedPill = K.ui.add(K.el('div', 'bw-speed-pill', '<small>SPEED</small><b>' + Math.round(params.speed * 3.1) + ' km/h</b>'));
  }

  function handleRollSettled() {
    var t = TEAMS[turnI]; // Always reference live TEAMS[turnI] — never a stale copy!
    var m = mons[turnI];
    var fr = t.frames[round];

    var stillStanding = physics.getStandingPinIds();
    var knockedNow = Math.max(0, standingBeforeRoll.length - stillStanding.length);
    var goldDownNow = physics.pins.some(function (p) {
      return p.isGold && p.knocked && standingBeforeRoll.indexOf(p.id) >= 0;
    });
    var goldBonus = goldDownNow ? 3 : 0;
    var headWorld = V(0, DECK_Y + 1.1, HEADPIN_Z);

    if (ballInFrame === 1) {
      fr.r1 = knockedNow;
      var isStrike = (knockedNow === 10 || stillStanding.length === 0);
      if (isStrike) {
        fr.isStrike = true;
        fr.done = true;
        t.strikeStreak = (t.strikeStreak || 0) + 1;
        var streakBonus = t.strikeStreak >= 3 ? 8 : (t.strikeStreak === 2 ? 6 : 5);
        fr.bonus = streakBonus + goldBonus;
        var strikePts = 10 + fr.bonus;
        t.score += strikePts;
        fr.cum = t.score;
        t.strikes++;
        t.rolls.push(10);

        hud.refresh(turnI); hud.bump(turnI); updateLiveScoreUI(turnI);

        var titleTxt = t.strikeStreak >= 4 ? ('👑 ' + t.strikeStreak + '-BAGGER!')
          : (t.strikeStreak === 3 ? '🦃 TURKEY! 🎳'
          : (t.strikeStreak === 2 ? '🔥🔥 DOUBLE! 🎳' : '⚡ STRIKE! 🎳'));
        var subTxt = '+' + strikePts + ' pts' + (goldDownNow ? ' (includes 🌟 +3 Golden Pin!)' : ' (+' + streakBonus + ' Strike Bonus!)');

        K.sfx('strike');
        alleyAudio.playFanfare('strike');
        showCallout(titleTxt, 'strike', 2100, subTxt);
        spawnShockwave(0, 0.04, HEADPIN_Z, 0xffd84a, 6.4);
        spawnShockwave(0, 0.06, HEADPIN_Z, t.hex, 5.0);
        K.fx.confetti(headWorld.clone().add(V(0, 0.7, 0)), 180);
        if (GQC && GQC.Juice) GQC.Juice.popupScore(titleTxt + ' +' + strikePts, headWorld, K.camera, '#ffb320');
        K.say(t.strikeStreak >= 3 ? 'Turkey! Three strikes in a row!' : (t.strikeStreak === 2 ? 'Double strike! Unstoppable!' : 'Strike! Amazing roll!'));
        if (m) m.setState('cheer');

        afterWall(1900, function () {
          startMechanicalSweep(true, function () {
            if (m) m.setState('idle');
            turnI++;
            nextTurn();
          });
        });
      } else {
        t.strikeStreak = 0;
        var ball1Pts = knockedNow + goldBonus;
        t.score += ball1Pts;
        fr.bonus += goldBonus;
        wasSplitLeave = isSplitLeave(stillStanding);
        fr.isSplit = wasSplitLeave;
        hud.refresh(turnI); hud.bump(turnI); updateLiveScoreUI(turnI);

        if (wasSplitLeave) {
          showCallout('⚡ SPLIT!', 'split', 1600, stillStanding.join('–') + ' split! Roll Ball 2 to pick it up!');
          K.say('Whoa! A split! Roll Ball 2!');
        } else if (goldDownNow) {
          showCallout('🌟 GOLDEN PIN! +3 Bonus!', 'golden', 1400);
        }

        if (knockedNow > 0) {
          K.sfx('pins');
          K.fx.text('+' + ball1Pts + ' pins! (' + stillStanding.length + ' left)', headWorld, t.c, 1.15);
          if (GQC && GQC.Juice) GQC.Juice.popupScore('+' + ball1Pts + ' PINS!', headWorld, K.camera, t.c);
          if (!wasSplitLeave) K.say(knockedNow + (knockedNow === 1 ? ' pin! ' : ' pins! ') + 'Roll Ball 2 for a spare!');
          if (m) m.setState(knockedNow >= 6 ? 'cheer' : 'clap');
        } else {
          alleyAudio.playFanfare('gutter');
          K.fx.text('Gutter · Ball 2!', headWorld, '#8a9099', 1.05);
          K.say('Good try! Roll Ball 2!');
          if (m) m.setState('shrug');
        }

        ballInFrame = 2;
        afterWall(1250, function () {
          startMechanicalSweep(false, function () {
            beginAimPhase(activeIsPro, 2);
          });
        });
      }
    } else {
      // Ball 2 (Spare / Split Pickup Attempt!)
      fr.r2 = knockedNow;
      fr.done = true;
      var isSpare = (stillStanding.length === 0);
      var spareBonus = isSpare ? (wasSplitLeave ? 5 : 3) : 0;
      var ball2Pts = knockedNow + spareBonus + goldBonus;
      t.score += ball2Pts;
      fr.bonus += spareBonus + goldBonus;
      fr.cum = t.score;
      t.rolls.push(fr.r1 + fr.r2);

      if (isSpare) {
        fr.isSpare = true;
        t.spares++;
      }
      hud.refresh(turnI); hud.bump(turnI); updateLiveScoreUI(turnI);

      if (isSpare) {
        K.sfx('strike');
        alleyAudio.playFanfare('spare');
        var spTitle = wasSplitLeave ? '🔥 SPLIT PICKUP! /' : '✨ SPARE! /';
        showCallout(spTitle, 'spare', 2000, '+' + ball2Pts + ' pts (+' + spareBonus + ' Bonus!)');
        spawnShockwave(0, 0.04, HEADPIN_Z, 0x4f9dff, 5.6);
        K.fx.confetti(headWorld.clone().add(V(0, 0.6, 0)), 130);
        if (GQC && GQC.Juice) GQC.Juice.popupScore(spTitle + ' +' + ball2Pts, headWorld, K.camera, '#4f9dff');
        K.say(wasSplitLeave ? 'Incredible split pickup!' : 'Spare! Great finish!');
        if (m) m.setState('cheer');
      } else if (knockedNow > 0) {
        K.sfx('pins');
        if (goldDownNow) showCallout('🌟 GOLDEN PIN! +3', 'golden', 1400);
        K.fx.text('+' + ball2Pts + (ball2Pts === 1 ? ' pin!' : ' pins!'), headWorld, t.c, 1.15);
        if (GQC && GQC.Juice) GQC.Juice.popupScore('+' + ball2Pts, headWorld, K.camera, t.c);
        K.say((fr.r1 + fr.r2) + ' pins total!');
        if (m) m.setState('clap');
      } else {
        K.fx.text((fr.r1 + fr.r2) + ' pins total', headWorld, '#8a9099', 1.05);
        K.say('Good frame!');
        if (m) m.setState('idle');
      }

      afterWall(1650, function () {
        startMechanicalSweep(true, function () {
          if (m) m.setState('idle');
          turnI++;
          nextTurn();
        });
      });
    }
  }

  /* ============================================================================
     15. 3-Step 3D Victory Podium & Classroom XP Award Panel
     ============================================================================ */
  function buildPodium3D(order) {
    while (podiumGroup.children.length) podiumGroup.remove(podiumGroup.children[0]);
    var stepSpecs = [
      { rank: 1, x: 0,     h: 0.90, w: 1.45, col: 0xffd84a },
      { rank: 2, x: -1.65, h: 0.64, w: 1.32, col: 0xdce4f2 },
      { rank: 3, x: 1.65,  h: 0.45, w: 1.32, col: 0xf0a868 },
      { rank: 4, x: 3.2,   h: 0.30, w: 1.18, col: 0xe9e2f5 }
    ];
    var pz = 2.4;
    order.forEach(function (ti, rk) {
      var sp = stepSpecs[rk] || stepSpecs[3], t = TEAMS[ti];
      var g = new T3.Group();
      g.position.set(sp.x, 0, pz);
      podiumGroup.add(g);

      var base = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * 0.52, sp.w * 0.58, sp.h, 28),
        new T3.MeshStandardMaterial({ color: sp.col, roughness: 0.32, metalness: 0.08 })
      );
      base.position.y = sp.h / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      var cap = new T3.Mesh(
        new T3.CylinderGeometry(sp.w * 0.55, sp.w * 0.55, 0.08, 28),
        new T3.MeshStandardMaterial({ color: t.hex, roughness: 0.3 })
      );
      cap.position.y = sp.h + 0.04;
      g.add(cap);

      var numLab = K.label('#' + sp.rank + ' ' + t.name, t.c);
      numLab.scale.multiplyScalar(0.62);
      numLab.position.set(0, sp.h + 1.78, 0);
      g.add(numLab);

      if (rk === 0 && trophyModel) {
        var tr = trophyModel.clone(true);
        tr.scale.multiplyScalar(0.42);
        tr.position.set(0.45, sp.h + 0.06, sp.w * 0.32);
        g.add(tr);
      }

      var m = mons[ti];
      if (m && m.root.parent) {
        m.root.parent.visible = true;
        m.root.parent.children.forEach(function (c) { if (c.isSprite) c.visible = false; });
        m.root.parent.position.set(sp.x - (rk === 0 ? 0.10 : 0), DECK_Y + sp.h + 0.06, pz - 0.05);
        m.root.parent.rotation.set(0, 0, 0);
        m.setState(rk === 0 ? 'cheer' : 'clap');
      }
    });
  }

  function finish() {
    phase = 'end';
    window.__k3phase = 'end';
    if (activeAimCleanup) activeAimCleanup();
    alleyAudio.stopRollingSound();
    setTurnMarker(-1);

    var hudNode = document.querySelector('.hud');
    if (hudNode) hudNode.remove();
    if (turnBannerEl) { turnBannerEl.remove(); turnBannerEl = null; }
    if (frameStripEl) { frameStripEl.remove(); frameStripEl = null; }
    if (liveBoardEl) { liveBoardEl.remove(); liveBoardEl = null; }
    if (calloutEl) { calloutEl.remove(); calloutEl = null; }
    if (rollSpeedPill) { rollSpeedPill.remove(); rollSpeedPill = null; }

    var order = TEAMS.map(function (t, i) { return i; }).sort(function (a, b) {
      return TEAMS[b].score - TEAMS[a].score;
    });
    var best = TEAMS[order[0]];
    buildPodium3D(order);

    K.sfx('win');
    alleyAudio.playFanfare('podium');
    K.fx.confetti(V(0, DECK_Y + 3.4, 2.4), 240);
    K.after(0.8, function () {
      K.fx.confetti(V(-2.0, DECK_Y + 3.0, 2.4), 120);
      K.fx.confetti(V(2.0, DECK_Y + 3.0, 2.4), 120);
    });
    K.ui.big('🏆 Team ' + best.name + ' Wins!', 2.3, true);
    K.say('Team ' + best.name + ' wins the bowling trophy!');

    afterWall(1900, function () {
      var box = K.ui.add(K.el('div', 'endbox'));
      var tableRows = order.map(function (ti, rk) {
        var t = TEAMS[ti];
        var cells = t.frames.map(function (fr) {
          var cls = fr.isStrike ? ' strike' : (fr.isSpare ? ' spare' : '');
          var txt = fr.isStrike ? 'X' : (fr.isSpare ? '/' : (fr.r1 === null ? '·' : String((fr.r1 || 0) + (fr.r2 || 0))));
          return '<span class="bw-fcell' + cls + '">' + txt + '</span>';
        }).join('');
        var badges = (t.strikes ? '⚡×' + t.strikes + ' ' : '') + (t.spares ? '✨×' + t.spares + ' ' : '');
        return '<div class="bw-table-row" style="--c:' + t.c + '">' +
          '<span class="bw-rank">' + (rk + 1) + '</span>' +
          '<b>' + t.name + '</b>' +
          '<div class="bw-live-frames">' + cells + '</div>' +
          '<i>' + (badges ? badges + '· ' : '') + t.score + ' pts</i>' +
        '</div>';
      }).join('');

      box.innerHTML =
        '<div class="say" style="--c:' + best.c + ';font-size:1.5rem">🏆 Team ' + best.name + ' · ' + best.score + ' points!</div>' +
        '<div class="bw-table">' + tableRows + '</div>';

      var rows = K.el('div', 'rows');
      var again = K.el('button', 'btn green', '↻ Play again');
      again.type = 'button';
      again.onclick = function () { location.href = location.pathname + location.search; };
      var back = K.el('button', 'btn soft', '🏠 Back to games');
      back.type = 'button';
      back.onclick = function () {
        try {
          if (window.parent && window.parent !== window && window.parent.ClassroomHub && typeof window.parent.ClassroomHub.closeOverlay === 'function') {
            window.parent.ClassroomHub.closeOverlay();
            return;
          }
        } catch (e) {}
        location.href = K.island ? K.island.backHref() : '../index.html';
      };
      rows.appendChild(again);
      rows.appendChild(back);
      box.appendChild(rows);
      K.cls.pointsPanel(box, TEAMS, { game: 'bowling3d', title: 'Bowling 3D', scoreOf: function (t) { return t.score; } });
    });
  }

  /* ============================================================================
     16. Boot & Debug / Capture Hooks
     ============================================================================ */
  buildPavilion();
  buildHeroBallAndPins();
  buildTrajectoryGuide();
  rackFreshPins();
  physics.placeBallAtApproach(0, 0);
  syncMeshesToPhysics();

  var loading = K.ui.add(K.el('div', 'loading', '<span>Polishing the championship lanes…</span>'));
  var worldP = IN_WORLD
    ? K.World.load({ zone: 'bowl', clear: true, clearPad: 12.0, skip: ['goal', 'bleachers', 'scoreboard', 'school', 'cottage', 'castle'] })
      .catch(function (e) { console.warn('world', e); K.world.ground(0x8fdc7a); return null; })
    : Promise.resolve(null);
  var trophyP = K.tryGLB('models/trophy.glb').then(function (g) { return g ? K.fitModel(g.scene, 1.15) : null; });

  Promise.all([worldP, trophyP].concat(K.TEAMS.map(function (t, i) {
    return K.makeCharacter(t, { kidsOnly: true, kid: i % 2 === 0 ? 'boy' : 'girl', kidHeight: 1.38 });
  }))).then(function (res) {
    trophyModel = res[1];
    if (trophyModel) {
      trophyAnchors.forEach(function (a) {
        var tr = trophyModel.clone(true);
        tr.position.set(a.x, a.y, a.z);
        tr.rotation.y = a.rotY;
        pavilionGroup.add(tr);
      });
    }
    res.slice(2).forEach(function (ch, i) {
      ch._pace = 0.91 + (i % 4) * 0.055;
      var h = new T3.Group();
      h.add(ch.root);
      scene.add(h);
      if (GQC && GQC.Atmosphere) GQC.Atmosphere.addBlobShadow(h, 0.65, { y: 0.015, opacity: 0.26 });
      charHolders[i] = h;
      mons[i] = ch;
    });
    placeCharacters();
    loading.remove();
    title();

    window.__bowling3d = {
      getPhase: function () { return phase; },
      getFps: function () {
        if (!fpsSamples.length) return 60;
        var sum = fpsSamples.reduce(function (a, b) { return a + b; }, 0);
        return Math.round(sum / fpsSamples.length);
      },
      getTeams: function () { return TEAMS; },
      getBallPresets: function () { return BALL_PRESETS; },
      openHowTo: openHowTo,
      captureShot: function (mode) {
        if (activeAimCleanup) activeAimCleanup();
        alleyAudio.stopRollingSound();
        K.ui.clear(); K.ui.topButtons(); addHelpTopButton();
        hud = K.ui.teamBar(TEAMS, function (t) { return t.score + ' 🎳'; });
        turnBannerEl = K.ui.add(K.el('div', 'bw-turn-banner'));
        frameStripEl = K.ui.add(K.el('div', 'bw-frame-strip'));
        liveBoardEl = K.ui.add(K.el('div', 'bw-live-board'));
        hideHeldBall();
        turnI = 0; round = 0; ballInFrame = 1;
        rackFreshPins();
        setActiveTeamLaneAccent(TEAMS[0]);
        hud.refresh(0); setTurnMarker(0); updateLiveScoreUI(0);
        if (mode === 'question') {
          phase = 'ask'; window.__k3phase = 'ask';
          snapCameraNext = true;
          K.ui.ask(QS.next(), TEAMS[0], { prompt: 'answer right for the Pro Strike Ball!', onAnswer: function () {} });
        } else if (mode === 'aim') {
          phase = 'aim'; window.__k3phase = 'aim';
          snapCameraNext = true;
          openAimDock(TEAMS[0], true, 1, function () {});
        } else if (mode === 'pins') {
          phase = 'roll'; window.__k3phase = 'roll';
          physics.ball.pos.set(0.05, BALL_RADIUS, HEADPIN_Z - 0.1);
          physics.ball.hasCrossedPinDeck = true;
          physics.pins.forEach(function (p, pi) {
            if (pi < 9) {
              p.knocked = true;
              p.pos.x += (pi % 2 ? 0.14 : -0.14);
              p.pos.z -= 0.18;
              p.quat.setFromEuler(new T3.Euler(1.2, pi * 0.4, 0.5));
            }
          });
          syncMeshesToPhysics();
          spawnShockwave(0, 0.04, HEADPIN_Z, 0xffd84a, 4.4);
          snapCameraNext = true;
          showCallout('⚡ STRIKE! 🎳', 'strike', 5000, '+15 pts (+5 Strike Bonus!)');
        } else if (mode === 'end') {
          TEAMS.forEach(function (t, i) { t.score = 38 - i * 6; t.strikes = i === 0 ? 2 : 1; });
          finish();
          snapCameraNext = true;
        }
      }
    };
    K.start();
  }).catch(function (e) {
    loading.innerHTML = '<span>Could not load 😢<br><small>' + e.message + '</small></span>';
    console.error(e);
  });
})();
