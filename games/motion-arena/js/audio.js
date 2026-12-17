/* ==========================================================================
   LANTERN MOTION ARENA — Polyphonic Web Audio & Neural Word Voice Engine
   Zero single-oscillator buzzers · Warm chords · 231 Neural Word MP3 support
   ========================================================================== */
(function (root) {
  'use strict';

  let ctx = null;
  let muted = false;
  let lastWhooshPerf = 0;
  let currentAudioEl = null;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, startOffset, dur, gainPeak, type) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (startOffset || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak || 0.14), t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /* Polyphonic ascending C-major pentatonic chime that climbs with combo streak! */
  function playSliceWin(combo) {
    const scale = [523.25, 659.25, 783.99, 880.0, 1046.5]; // C5 E5 G5 A5 C6
    const shift = Math.pow(1.06, Math.min(6, Math.max(0, (combo || 1) - 1)));
    playTone(scale[0] * shift, 0.00, 0.22, 0.14, 'triangle');
    playTone(scale[1] * shift, 0.045, 0.24, 0.13, 'triangle');
    playTone(scale[2] * shift, 0.09, 0.28, 0.14, 'sine');
    playTone(scale[4] * shift, 0.13, 0.36, 0.12, 'sine');
  }

  /* Warm harp shimmer for portal catches */
  function playPortalCatch(combo) {
    const notes = [587.33, 739.99, 880.0, 1174.66]; // D5 F#5 A5 D6
    const mult = Math.pow(1.05, Math.min(5, Math.max(0, (combo || 1) - 1)));
    notes.forEach((n, i) => playTone(n * mult, i * 0.055, 0.30, 0.11, 'sine'));
  }

  /* Zero-shame soft rubber bounce (warm 246.94 -> 220 Hz, NEVER harsh buzzers!) */
  function playSoftBounce() {
    playTone(246.94, 0.00, 0.16, 0.11, 'sine');
    playTone(220.00, 0.09, 0.20, 0.10, 'sine');
  }

  /* Filtered-noise air-slash whoosh when a pupil swings fast */
  function playWhoosh() {
    const now = performance.now();
    if (now - lastWhooshPerf < 210) return;
    lastWhooshPerf = now;
    const c = ensureCtx();
    if (!c) return;
    const dur = 0.16;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(620, c.currentTime);
    flt.frequency.exponentialRampToValueAtTime(1900, c.currentTime + dur);
    flt.Q.value = 1.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start();
  }

  function playPop() {
    playTone(520, 0.00, 0.09, 0.09, 'sine');
    playTone(680, 0.03, 0.09, 0.07, 'triangle');
  }

  function playCountdown(go) {
    if (go) {
      playTone(523.25, 0.00, 0.18, 0.14, 'triangle');
      playTone(659.25, 0.06, 0.20, 0.14, 'triangle');
      playTone(1046.5, 0.12, 0.36, 0.16, 'sine');
    } else {
      playTone(440, 0.00, 0.12, 0.11, 'triangle');
      playTone(554.37, 0.02, 0.12, 0.07, 'sine');
    }
  }

  function playFanfare() {
    const chord = [
      [523.25, 0.00, 0.24], [659.25, 0.10, 0.24], [783.99, 0.20, 0.28],
      [1046.5, 0.32, 0.55], [783.99, 0.32, 0.55], [659.25, 0.32, 0.55]
    ];
    chord.forEach(([f, o, d]) => playTone(f, o, d, 0.12, 'triangle'));
  }

  function stopVoice() {
    if (currentAudioEl) {
      try { currentAudioEl.pause(); } catch (e) {}
      currentAudioEl = null;
    }
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {}
  }

  /* Plays real neural MP3 from season2/audio/words/<slug>.mp3 if single word exists, else warm US English TTS */
  function speakWord(wordText, fallbackSentence) {
    if (muted) return;
    stopVoice();
    const raw = String(wordText || '').trim();
    const slug = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const speakTts = (txt) => {
      try {
        if (!root.speechSynthesis || !txt) return;
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'en-US';
        u.rate = 0.88;
        u.pitch = 1.05;
        root.speechSynthesis.speak(u);
      } catch (e) {}
    };

    if (slug && !fallbackSentence) {
      const a = new Audio(`../../season2/audio/words/${slug}.mp3`);
      currentAudioEl = a;
      a.volume = 0.95;
      a.play().catch(() => {
        if (currentAudioEl === a) currentAudioEl = null;
        speakTts(raw);
      });
      return;
    }
    speakTts(fallbackSentence || raw);
  }

  root.MotionAudio = {
    unlock: ensureCtx,
    setMuted(v) { muted = !!v; if (muted) stopVoice(); },
    isMuted() { return muted; },
    sliceWin: playSliceWin,
    portalCatch: playPortalCatch,
    softBounce: playSoftBounce,
    whoosh: playWhoosh,
    pop: playPop,
    countdown: playCountdown,
    fanfare: playFanfare,
    speakWord,
    stopVoice
  };
})(window);
