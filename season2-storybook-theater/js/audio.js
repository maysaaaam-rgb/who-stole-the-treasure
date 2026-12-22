/* ==========================================================================
   STORYBOOK THEATER AUDIO ENGINE
   1. Polyphonic Web Audio Musical Synthesis (Zero raw oscillator beeps!)
   2. Neural Character Voice MP3 Player (edge-tts) + Word-by-Word Read-Along
   3. Lyria Background Music Loop + Emergency Browser TTS Fallback (0.88/1.05)
   ========================================================================== */
(function (root) {
  'use strict';

  var ctx = null;
  var currentVoiceAudio = null;
  var bgMusic = null;
  var musicEnabled = false;
  var soundEnabled = true;
  var karaokeTimer = null;

  function ensureContext() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  /* Dual-oscillator warm ADSR musical note helper */
  function playTone(freq, startOffset, duration, gainPeak, typeA, typeB) {
    if (!soundEnabled) return;
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (startOffset || 0);
    var osc1 = ac.createOscillator();
    var osc2 = ac.createOscillator();
    var gain = ac.createGain();
    var filter = ac.createBiquadFilter();

    osc1.type = typeA || 'triangle';
    osc2.type = typeB || 'sine';
    osc1.frequency.setValueAtTime(freq, t0);
    osc2.frequency.setValueAtTime(freq * 2, t0); // soft harmonic octave shimmer

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.14, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);

    var g2 = ac.createGain();
    g2.gain.setValueAtTime(0.28, t0);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + duration + 0.03);
    osc2.stop(t0 + duration + 0.03);
  }

  /* Rising C-Major Pentatonic Chord: C5 -> E5 -> G5 -> C6 */
  function playCorrect() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], i * 0.065, 0.36, 0.13, 'triangle', 'sine');
    }
  }

  /* Warm Descending Two-Tone Soft-Fail Chime: B3 (246.94 Hz) -> A3 (220 Hz) */
  function playSoftFail() {
    playTone(246.94, 0, 0.24, 0.12, 'sine', 'triangle');
    playTone(220.0, 0.14, 0.34, 0.11, 'sine', 'triangle');
  }

  /* Physical Storybook Page-Turn Filtered Noise Whoosh + Soft Bell */
  function playPageTurn() {
    if (!soundEnabled) return;
    var ac = ensureContext();
    if (!ac) return;
    var dur = 0.24;
    var bufSize = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, bufSize, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    var src = ac.createBufferSource();
    src.buffer = buf;
    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1400, ac.currentTime + dur);
    filter.Q.value = 1.4;

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();

    playTone(587.33, 0.04, 0.18, 0.06, 'sine', 'sine');
  }

  function playTap() {
    playTone(659.25, 0, 0.09, 0.07, 'sine', 'triangle');
  }

  function playBell() {
    playTone(1174.66, 0, 1.1, 0.13, 'sine', 'sine');
    playTone(1760.0, 0.02, 0.9, 0.08, 'sine', 'sine');
  }

  function playFanfare() {
    var fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < fanfare.length; i++) {
      playTone(fanfare[i], i * 0.09, 0.55, 0.15, 'triangle', 'sine');
    }
  }

  function stopVoice() {
    if (karaokeTimer) {
      clearInterval(karaokeTimer);
      karaokeTimer = null;
    }
    if (currentVoiceAudio) {
      try {
        currentVoiceAudio.pause();
        currentVoiceAudio.currentTime = 0;
      } catch (e) {}
      currentVoiceAudio = null;
    }
    if (root.speechSynthesis) {
      try { root.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  /* Play pre-generated edge-tts MP3 with optional word-by-word read-along callback */
  function speakClip(clipId, fallbackText, onWordIndex, onDone) {
    stopVoice();
    if (!soundEnabled) {
      if (onDone) onDone();
      return;
    }
    ensureContext();
    var words = String(fallbackText || '').trim().split(/\s+/).filter(Boolean);
    var src = 'audio/' + clipId + '.mp3';
    var audio = new Audio(src);
    currentVoiceAudio = audio;

    function startWordSync(durationSec) {
      if (!onWordIndex || !words.length) return;
      var totalMs = Math.max(1200, (durationSec || words.length * 0.42) * 1000 * 0.92);
      var startTs = Date.now();
      onWordIndex(0);
      karaokeTimer = setInterval(function () {
        var elapsed = Date.now() - startTs;
        var idx = Math.min(words.length - 1, Math.floor((elapsed / totalMs) * words.length));
        onWordIndex(idx);
        if (elapsed >= totalMs) {
          clearInterval(karaokeTimer);
          karaokeTimer = null;
        }
      }, 75);
    }

    audio.addEventListener('loadedmetadata', function () {
      startWordSync(audio.duration);
    });

    audio.addEventListener('ended', function () {
      if (karaokeTimer) { clearInterval(karaokeTimer); karaokeTimer = null; }
      if (onWordIndex) onWordIndex(-1);
      if (onDone) onDone();
    });

    audio.addEventListener('error', function () {
      speakFallbackTTS(fallbackText, onWordIndex, onDone);
    });

    audio.play().catch(function () {
      speakFallbackTTS(fallbackText, onWordIndex, onDone);
    });
  }

  /* Emergency Browser TTS Fallback (strictly rate: 0.88, pitch: 1.05, en-US) */
  function speakFallbackTTS(text, onWordIndex, onDone) {
    if (!text || !root.speechSynthesis) {
      if (onDone) onDone();
      return;
    }
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      var words = String(text).trim().split(/\s+/).filter(Boolean);
      if (onWordIndex && words.length) {
        var estMs = words.length * 430;
        var t0 = Date.now();
        onWordIndex(0);
        karaokeTimer = setInterval(function () {
          var idx = Math.min(words.length - 1, Math.floor(((Date.now() - t0) / estMs) * words.length));
          onWordIndex(idx);
        }, 80);
      }
      u.onend = function () {
        if (karaokeTimer) { clearInterval(karaokeTimer); karaokeTimer = null; }
        if (onWordIndex) onWordIndex(-1);
        if (onDone) onDone();
      };
      root.speechSynthesis.speak(u);
    } catch (e) {
      if (onDone) onDone();
    }
  }

  function toggleMusic() {
    ensureContext();
    if (!bgMusic) {
      bgMusic = new Audio('../season2/audio/music/lf_theme_loop.mp3');
      bgMusic.loop = true;
      bgMusic.volume = 0.16;
    }
    musicEnabled = !musicEnabled;
    if (musicEnabled && soundEnabled) {
      bgMusic.play().catch(function () { musicEnabled = false; });
    } else {
      bgMusic.pause();
    }
    return musicEnabled;
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    if (!soundEnabled) {
      stopVoice();
      if (bgMusic) bgMusic.pause();
    } else if (musicEnabled && bgMusic) {
      bgMusic.play().catch(function () {});
    }
    return soundEnabled;
  }

  root.StoryAudio = {
    ensure: ensureContext,
    correct: playCorrect,
    softFail: playSoftFail,
    pageTurn: playPageTurn,
    tap: playTap,
    bell: playBell,
    fanfare: playFanfare,
    speakClip: speakClip,
    stopVoice: stopVoice,
    toggleMusic: toggleMusic,
    toggleSound: toggleSound,
    isMusicOn: function () { return musicEnabled; },
    isSoundOn: function () { return soundEnabled; }
  };
})(window);
