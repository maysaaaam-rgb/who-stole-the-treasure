/* Monster Darts Club 3D · Studio Audio, Neural Voices & Music Ducking */
(function (root) {
  'use strict';

  var SFX_BASE = '../../game-maker/audio/';
  var VO_BASE = 'audio/';
  var BGM_URL = '../../season2/audio/music/lf_theme_loop.mp3';

  var muted = false;
  var bgmOn = true;
  var ctx = null;
  var bgmEl = null;
  var activeVo = null;
  var duckTimer = null;
  var sfxCache = {};

  function ensureCtx() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function unlock() {
    ensureCtx();
    if (!bgmEl) {
      bgmEl = new Audio(BGM_URL);
      bgmEl.loop = true;
      bgmEl.volume = 0.18;
    }
    if (!muted && bgmOn && bgmEl.paused) {
      bgmEl.play().catch(function () {});
    }
  }

  function setDuck(isDucked) {
    if (!bgmEl) return;
    bgmEl.volume = muted || !bgmOn ? 0 : (isDucked ? 0.05 : 0.18);
  }

  function playFile(url, vol) {
    if (muted) return;
    try {
      var a = sfxCache[url];
      if (!a) {
        a = new Audio(url);
        sfxCache[url] = a;
      }
      var clone = a.cloneNode();
      clone.volume = vol != null ? vol : 0.72;
      clone.play().catch(function () {});
    } catch (e) {}
  }

  /* Warm polyphonic Web Audio Foley & harmonic chords (zero harsh buzzers) */
  function playTone(freqs, dur, type, vol) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime;
    freqs.forEach(function (f, i) {
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime((vol || 0.12) / Math.max(1, freqs.length * 0.65), now + i * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + (dur || 0.24));
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + (dur || 0.24) + 0.02);
    });
  }

  function playThud(heavy) {
    if (muted) return;
    playFile(SFX_BASE + 'wood_knock.mp3', heavy ? 0.9 : 0.68);
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 150 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    g.gain.setValueAtTime(heavy ? 0.24 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function stopVoice() {
    if (activeVo) {
      try { activeVo.pause(); activeVo.currentTime = 0; } catch (e) {}
      activeVo = null;
    }
    if (root.speechSynthesis) {
      try { root.speechSynthesis.cancel(); } catch (e) {}
    }
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    setDuck(false);
  }

  function playVoice(clipName) {
    if (muted) return;
    stopVoice();
    setDuck(true);
    try {
      var a = new Audio(VO_BASE + clipName + '.mp3');
      a.volume = 0.94;
      activeVo = a;
      a.onended = function () { setDuck(false); if (activeVo === a) activeVo = null; };
      a.onerror = function () { setDuck(false); if (activeVo === a) activeVo = null; };
      a.play().catch(function () { setDuck(false); });
      duckTimer = setTimeout(function () { setDuck(false); }, 4200);
    } catch (e) {
      setDuck(false);
    }
  }

  /* a real recorded voice for every question and sentence; the computer voice only when there is no recording */
  function voiceKey(t) { return String(t).toLowerCase().replace(/___+/g, ' gap ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90); }
  function speakPrompt(text) {
    if (muted || !text) return;
    stopVoice();
    setDuck(true);
    var a = new Audio('voice/' + voiceKey(text) + '.mp3'), gone = false;
    var instead = function () { if (gone || activeVo !== a) return; gone = true; activeVo = null; robotVoice(text); };
    a.volume = 0.96; activeVo = a;
    a.onended = function () { setDuck(false); if (activeVo === a) activeVo = null; };
    a.onerror = instead;
    a.play().catch(function (e) { if (e && e.name === 'NotSupportedError') instead(); else setDuck(false); });
  }

  function robotVoice(text) {
    if (muted || !text) return;
    stopVoice();
    if (!root.speechSynthesis) return;
    var clean = String(text).replace(/___+/g, 'blank').replace(/[^\w\s.,?!'’-]/g, ' ').trim();
    if (!clean) return;
    setDuck(true);
    try {
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.04;
      u.onend = function () { setDuck(false); };
      u.onerror = function () { setDuck(false); };
      root.speechSynthesis.speak(u);
      duckTimer = setTimeout(function () { setDuck(false); }, 5500);
    } catch (e) {
      setDuck(false);
    }
  }

  root.DartsAudio = {
    unlock: unlock,
    stopVoice: stopVoice,
    playVoice: playVoice,
    speakPrompt: speakPrompt,
    voiceKey: voiceKey,
    tap: function () { playFile(SFX_BASE + 'ui_tap.mp3', 0.5); },
    start: function () { playFile(SFX_BASE + 'round_start.mp3', 0.72); },
    whoosh: function () { playFile(SFX_BASE + 'whoosh_soft.mp3', 0.65); },
    hitCork: function (ringType) {
      if (ringType === 'bullseye') {
        playThud(true);
        playFile(SFX_BASE + 'pu_gold.mp3', 0.85);
        playTone([523.25, 659.25, 783.99, 1046.5], 0.36, 'triangle', 0.16);
      } else if (ringType === 'triple' || ringType === 'outer_bull') {
        playThud(true);
        playFile(SFX_BASE + 'sparkle.mp3', 0.8);
        playTone([523.25, 659.25, 783.99], 0.28, 'triangle', 0.14);
      } else if (ringType === 'double') {
        playThud(false);
        playFile(SFX_BASE + 'pu_star.mp3', 0.75);
        playTone([440, 554.37, 659.25], 0.24, 'triangle', 0.12);
      } else if (ringType === 'rim') {
        playFile(SFX_BASE + 'wood_fence_knock.mp3', 0.72);
        playTone([246.94, 220], 0.22, 'sine', 0.11);
      } else {
        playThud(false);
      }
    },
    right: function () {
      playFile(SFX_BASE + 'answer_right.mp3', 0.78);
      playTone([523.25, 659.25, 783.99, 1046.5], 0.3, 'triangle', 0.14);
    },
    softWrong: function () {
      playFile(SFX_BASE + 'answer_soft.mp3', 0.6);
      playTone([246.94, 220], 0.26, 'sine', 0.11);
    },
    win: function () {
      playFile(SFX_BASE + 'win_fanfare.mp3', 0.85);
    },
    toggleMusic: function () {
      bgmOn = !bgmOn;
      if (bgmEl) {
        if (bgmOn && !muted) {
          bgmEl.volume = 0.18;
          bgmEl.play().catch(function () {});
        } else {
          bgmEl.pause();
        }
      }
      return bgmOn;
    },
    isMusicOn: function () { return bgmOn; }
  };
})(window);
