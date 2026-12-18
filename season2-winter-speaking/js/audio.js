/* ============================================================================
   WINTER SPEAKING SHOW — AUDIO ENGINE
   Created Neural Voice MP3s + Lyria Music + Polyphonic Web Audio Chords
   (Zero single-oscillator beeps · TTS fallback only after user gesture)
   ============================================================================ */
(function (root) {
  'use strict';

  var ctx = null;
  var currentVoice = null;
  var bgm = null;
  var musicOn = false;
  var userInteracted = false;

  function ensureCtx() {
    userInteracted = true;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playPolyChord(freqs, dur, type, vol, stagger) {
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime;
    freqs.forEach(function (f, i) {
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(f, now + i * (stagger || 0.04));
      gain.gain.setValueAtTime(0.0001, now + i * (stagger || 0.04));
      gain.gain.exponentialRampToValueAtTime(vol || 0.09, now + i * (stagger || 0.04) + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * (stagger || 0.04) + (dur || 0.35));
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * (stagger || 0.04));
      osc.stop(now + i * (stagger || 0.04) + (dur || 0.35) + 0.05);
    });
  }

  function playWin() {
    // Ascending C-major pentatonic (C5 -> E5 -> G5 -> C6)
    playPolyChord([523.25, 659.25, 783.99, 1046.5], 0.42, 'triangle', 0.1, 0.065);
  }

  function playSoftWrong() {
    // Warm descending gentle chime (246.94 -> 220 Hz) — zero-shame soft-fail
    playPolyChord([246.94, 220.0], 0.34, 'sine', 0.08, 0.09);
  }

  function playTap() {
    playPolyChord([587.33, 880.0], 0.14, 'sine', 0.055, 0.02);
  }

  function playBell() {
    playPolyChord([880.0, 1318.5, 1760.0], 0.75, 'sine', 0.085, 0.015);
  }

  function playClap() {
    var c = ensureCtx();
    if (!c) return;
    for (var k = 0; k < 7; k++) {
      (function (idx) {
        var now = c.currentTime + idx * 0.085;
        var buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.07), c.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.28));
        }
        var src = c.createBufferSource();
        src.buffer = buf;
        var filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1100 + idx * 90;
        var gain = c.createGain();
        gain.gain.value = 0.16;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        src.start(now);
      })(k);
    }
    playPolyChord([523.25, 659.25, 783.99], 0.45, 'triangle', 0.06, 0.04);
  }

  function playFanfare() {
    try {
      var sting = new Audio('../season2/audio/music/lf_reveal_sting.mp3');
      sting.volume = 0.55;
      sting.play().catch(function () {
        playPolyChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.65, 'triangle', 0.1, 0.07);
      });
    } catch (e) {
      playPolyChord([523.25, 659.25, 783.99, 1046.5], 0.6, 'triangle', 0.1, 0.07);
    }
  }

  function speakFallback(text) {
    if (!userInteracted || !text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function playVoice(id, fallbackText) {
    userInteracted = true;
    if (currentVoice) {
      try { currentVoice.pause(); currentVoice.currentTime = 0; } catch (e) {}
      currentVoice = null;
    }
    if (!id) {
      speakFallback(fallbackText);
      return;
    }
    var a = new Audio('audio/' + id + '.mp3');
    a.volume = 0.95;
    currentVoice = a;
    a.play().catch(function () {
      speakFallback(fallbackText);
    });
  }

  function toggleMusic() {
    userInteracted = true;
    if (!bgm) {
      bgm = new Audio('../season2/audio/music/lf_theme_loop.mp3');
      bgm.loop = true;
      bgm.volume = 0.22;
    }
    if (musicOn) {
      bgm.pause();
      musicOn = false;
    } else {
      bgm.play().catch(function () {});
      musicOn = true;
    }
    return musicOn;
  }

  root.WinterAudio = {
    win: playWin,
    wrong: playSoftWrong,
    tap: playTap,
    bell: playBell,
    clap: playClap,
    fanfare: playFanfare,
    voice: playVoice,
    toggleMusic: toggleMusic
  };
})(window);
