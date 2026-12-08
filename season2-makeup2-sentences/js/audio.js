/* Polyphonic Web Audio + Created Neural Voice MP3 + Lyria Music Engine (AGENTS.md §1.3) */
(function () {
  'use strict';
  let ctx = null;
  let currentVoice = null;
  let bgMusic = null;
  let musicOn = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playChord(freqs, dur, type) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    freqs.forEach((f, idx) => {
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const g = c.createGain();
      o1.type = type || 'triangle';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(f, now + idx * 0.055);
      o2.frequency.setValueAtTime(f * 2, now + idx * 0.055);
      g.gain.setValueAtTime(0.0001, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + (dur || 0.35));
      o1.connect(g); o2.connect(g); g.connect(c.destination);
      o1.start(now + idx * 0.055);
      o2.start(now + idx * 0.055);
      o1.stop(now + idx * 0.055 + (dur || 0.35) + 0.02);
      o2.stop(now + idx * 0.055 + (dur || 0.35) + 0.02);
    });
  }

  function playSuccess() { playChord([523.25, 659.25, 783.99, 1046.5], 0.38, 'triangle'); }
  function playSoftFail() { playChord([246.94, 220.0], 0.32, 'sine'); }
  function playTap() { playChord([440, 554.37], 0.14, 'triangle'); }
  function playTilePop(step) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const f = scale[(step || 0) % scale.length];
    playChord([f, f * 1.25], 0.18, 'triangle');
  }
  function playBell() { playChord([1200, 1850, 2400], 0.9, 'sine'); }
  function playReveal() { playChord([587.33, 739.99, 880.0, 1174.66], 0.42, 'triangle'); }
  function playTick() { playChord([660, 880], 0.09, 'sine'); }
  function playTrainWhistle() {
    playChord([587.33, 739.99, 880.0], 0.34, 'triangle');
    setTimeout(() => playChord([659.25, 830.61, 987.77], 0.48, 'triangle'), 240);
  }
  function playApplause() {
    const c = ensureCtx();
    if (!c) return;
    for (let i = 0; i < 6; i++) {
      const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.exp(-j / (d.length * 0.4));
      const src = c.createBufferSource();
      src.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = 'bandpass'; filt.frequency.value = 1100 + i * 120;
      const g = c.createGain(); g.gain.value = 0.22;
      src.connect(filt); filt.connect(g); g.connect(c.destination);
      src.start(c.currentTime + i * 0.07);
    }
  }
  function playFanfare() {
    try {
      const a = new Audio('../season2/audio/music/lf_reveal_sting.mp3');
      a.volume = 0.7;
      a.play().catch(() => playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.55, 'triangle'));
    } catch (_) {
      playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.55, 'triangle');
    }
  }

  function speakClip(clipKey, fallbackText) {
    ensureCtx();
    if (currentVoice) {
      try { currentVoice.pause(); currentVoice.currentTime = 0; } catch (_) {}
      currentVoice = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();

    const playFallback = () => {
      if (!fallbackText || !window.speechSynthesis) return;
      const u = new SpeechSynthesisUtterance(fallbackText);
      u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    };

    if (!clipKey) { playFallback(); return; }
    const audio = new Audio('audio/' + clipKey + '.mp3');
    currentVoice = audio;
    audio.volume = 0.95;
    audio.onerror = playFallback;
    audio.play().catch(playFallback);
  }

  function toggleMusic() {
    ensureCtx();
    if (!bgMusic) {
      bgMusic = new Audio('../season2/audio/music/lf_theme_loop.mp3');
      bgMusic.loop = true;
      bgMusic.volume = 0.18;
    }
    if (musicOn) {
      bgMusic.pause();
      musicOn = false;
    } else {
      bgMusic.play().catch(() => {});
      musicOn = true;
    }
    return musicOn;
  }

  window.LessonAudio = { playSuccess, playSoftFail, playTap, playTilePop, playBell, playReveal, playTick, playTrainWhistle, playApplause, playFanfare, speakClip, toggleMusic };
})();
