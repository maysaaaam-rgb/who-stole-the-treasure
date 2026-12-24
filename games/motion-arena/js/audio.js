/* ==========================================================================
   LANTERN MOTION ARENA 2 — Polyphonic Web Audio, 3-Tier Fanfare & Mic Loudness
   Zero audio recorded or uploaded. Optional mic measures loudness ONLY.
   ========================================================================== */
(function (root) {
  'use strict';

  let ctx = null;
  let muted = false;
  let calmMode = false;
  let lastWhoosh = 0;
  let speakingUntil = 0;
  let musicOn = false;
  let bgmEl = null;
  const BGM_VOL_NORMAL = 0.22;
  const BGM_VOL_DUCKED = 0.05;

  function ensureBgm() {
    if (bgmEl || typeof Audio === 'undefined') return bgmEl;
    try {
      bgmEl = new Audio('../../season2/audio/music/lf_theme_loop.mp3');
      bgmEl.loop = true;
      bgmEl.volume = BGM_VOL_NORMAL;
    } catch (e) { bgmEl = null; }
    return bgmEl;
  }

  function syncBgmVolume() {
    if (!bgmEl) return;
    if (muted || !musicOn) {
      try { bgmEl.pause(); } catch (e) {}
      return;
    }
    const isDuck = performance.now() < speakingUntil;
    const target = (isDuck ? BGM_VOL_DUCKED : BGM_VOL_NORMAL) * (calmMode ? 0.6 : 1);
    bgmEl.volume = Math.max(0.01, Math.min(0.4, target));
    if (bgmEl.paused) bgmEl.play().catch(() => {});
  }

  function setMusic(on) {
    musicOn = !!on;
    if (musicOn) ensureBgm();
    syncBgmVolume();
  }

  // Optional classroom mic loudness meter (RMS loudness only — NEVER records audio!)
  let micStream = null;
  let micAnalyser = null;
  let micData = null;
  let micEnabled = false;
  let micError = '';

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function volScale() { return calmMode ? 0.55 : 1.0; }

  function tone(freq, dur, type, vol, delay, slideTo) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    const peak = Math.max(0.001, (vol || 0.14) * volScale());
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function whoosh() {
    const now = performance.now();
    if (now - lastWhoosh < 220) return;
    lastWhoosh = now;
    tone(calmMode ? 240 : 320, 0.14, 'sine', 0.075, 0, calmMode ? 480 : 720);
  }

  function pop() {
    tone(480, 0.08, 'sine', 0.12, 0, 740);
  }

  /* Tier 1 Celebration (Small): one right answer */
  function celebrateSmall(combo) {
    const c = Math.min(8, Math.max(0, (combo || 1) - 1));
    const semi = Math.pow(2, c / 12);
    tone(523.25 * semi, 0.14, 'triangle', 0.16, 0.00);
    tone(659.25 * semi, 0.16, 'triangle', 0.14, 0.05);
    tone(783.99 * semi, 0.22, 'sine',     0.15, 0.10);
  }

  /* Tier 2 Celebration (Medium): lighting one island lantern */
  function celebrateMedium() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      tone(f, 0.28, i % 2 ? 'sine' : 'triangle', 0.15, i * 0.07);
    });
  }

  /* Tier 3 Celebration (Grand): final star rain when Grumble laughs */
  function celebrateGrand() {
    [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98].forEach((f, i) => {
      tone(f, 0.38, 'triangle', 0.16, i * 0.075);
      tone(f * 0.5, 0.36, 'sine', 0.09, i * 0.075);
    });
  }

  function sliceWin(combo) { celebrateSmall(combo); }
  function portalCatch(combo) { celebrateSmall(combo); }
  function fanfare() { celebrateMedium(); }

  /* Friendly gentle falling two-tone chime (NEVER harsh buzzer!) */
  function softBounce() {
    tone(360, 0.14, 'sine', 0.10, 0.00, 270);
    tone(270, 0.16, 'sine', 0.08, 0.09, 230);
  }

  function countdown(isGo) {
    if (isGo) {
      tone(587.33, 0.14, 'triangle', 0.16, 0.00);
      tone(880.00, 0.28, 'triangle', 0.18, 0.08);
    } else {
      tone(440.00, 0.12, 'sine', 0.13, 0.00);
    }
  }

  function speakWord(wordId, fallbackText) {
    if (muted) return;
    const text = String(fallbackText || wordId || '').replace(/_/g, ' ').trim();
    if (!text) return;
    speakingUntil = performance.now() + Math.max(900, Math.min(4200, text.length * 68));
    syncBgmVolume();
    try {
      if (root.speechSynthesis) {
        root.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 0.88;
        u.pitch = 1.05;
        u.onend = () => { speakingUntil = 0; syncBgmVolume(); };
        u.onerror = () => { speakingUntil = 0; syncBgmVolume(); };
        root.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  async function startMicMeter() {
    micError = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micError = 'No microphone available on this device.';
      return false;
    }
    try {
      const c = ensure();
      if (!c) return false;
      if (!micStream) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      }
      const src = c.createMediaStreamSource(micStream);
      micAnalyser = c.createAnalyser();
      micAnalyser.fftSize = 256;
      micData = new Uint8Array(micAnalyser.fftSize);
      src.connect(micAnalyser);
      micEnabled = true;
      return true;
    } catch (e) {
      micError = 'Microphone permission was refused or unavailable.';
      micEnabled = false;
      return false;
    }
  }

  function stopMicMeter() {
    micEnabled = false;
    if (micStream) {
      micStream.getTracks().forEach((tr) => { try { tr.stop(); } catch (e) {} });
      micStream = null;
    }
    micAnalyser = null;
    micData = null;
  }

  function getMicLevel() {
    if (!micEnabled || !micAnalyser || !micData) return 0;
    try {
      micAnalyser.getByteTimeDomainData(micData);
      let sum = 0;
      for (let i = 0; i < micData.length; i++) {
        const v = (micData[i] - 128) / 128;
        sum += v * v;
      }
      return Math.min(1, Math.sqrt(sum / micData.length) * 4.2);
    } catch (e) {
      return 0;
    }
  }

  root.MotionAudio = {
    unlock: ensure,
    setMuted: (m) => { muted = !!m; if (muted && root.speechSynthesis) try { root.speechSynthesis.cancel(); } catch (e) {} syncBgmVolume(); },
    isMuted: () => muted,
    setMusic,
    isMusicOn: () => musicOn,
    setCalmMode: (c) => { calmMode = !!c; syncBgmVolume(); },
    isCalmMode: () => calmMode,
    isSpeaking: () => performance.now() < speakingUntil,
    whoosh,
    pop,
    sliceWin,
    portalCatch,
    celebrateSmall,
    celebrateMedium,
    celebrateGrand,
    softBounce,
    countdown,
    fanfare,
    speakWord,
    startMicMeter,
    stopMicMeter,
    getMicLevel,
    isMicOn: () => micEnabled,
    micError: () => micError
  };
})(window);
