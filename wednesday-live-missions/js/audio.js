/* Wednesday Live Missions Audio Engine
 * - Background music: ../season2/audio/music/lf_theme_loop.mp3
 *   (Starts muted until user gesture; ducks smoothly 0.28 -> 0.07 during voice!)
 * - Studio SFX: ../game-maker/audio/*.mp3 (+ polyphonic Web Audio fallback)
 * - Single-channel speech queue: audio/<id>.mp3 (+ speechSynthesis fallback)
 */

window.WED_AUDIO = (function () {
  const AUDIO_VER = '20261223fix1';
  const BGM_SRC = '../season2/audio/music/lf_theme_loop.mp3';
  const BGM_NORMAL = 0.28;
  const BGM_DUCKED = 0.07;

  const SFX_BASE = '../game-maker/audio/';
  const SFX_FILES = {
    tap:     'ui_tap.mp3',
    right:   'answer_right.mp3',
    soft:    'answer_soft.mp3',
    coin:    'coin_collect.mp3',
    cheer:   'cheer_kids.mp3',
    fanfare: 'win_fanfare.mp3',
    bell:    'time_up.mp3',
    sparkle: 'sparkle.mp3',
    flip:    'card_turn.mp3',
    drum:    'drum_roll_short.mp3'
  };

  let ctx = null;
  let bgm = null;
  let musicOn = false;
  let activeVoice = null;
  let speechToken = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { ctx = new AC(); } catch (_) { ctx = null; }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureBgm() {
    if (!bgm) {
      bgm = new Audio(BGM_SRC);
      bgm.loop = true;
      bgm.volume = BGM_NORMAL;
      bgm.preload = 'none';
    }
    return bgm;
  }

  function setDuck(isDucked) {
    if (!bgm || !musicOn) return;
    try {
      bgm.volume = isDucked ? BGM_DUCKED : BGM_NORMAL;
    } catch (_) {}
  }

  function toggleMusic() {
    ensureCtx();
    const el = ensureBgm();
    musicOn = !musicOn;
    if (musicOn) {
      el.volume = activeVoice ? BGM_DUCKED : BGM_NORMAL;
      el.play().catch(() => { musicOn = false; });
    } else {
      el.pause();
    }
    return musicOn;
  }

  function isMusicOn() {
    return musicOn;
  }

  /* Polyphonic Web Audio fallback chords (warm, zero harsh buzzers!) */
  function synthFallback(kind) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const playTone = (freq, start, dur, vol, type) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      o.connect(g).connect(c.destination);
      o.start(now + start);
      o.stop(now + start + dur + 0.03);
    };

    if (kind === 'right' || kind === 'fanfare') {
      // C5 -> E5 -> G5 -> C6 warm arpeggio
      playTone(523.25, 0.00, 0.25, 0.12, 'triangle');
      playTone(659.25, 0.07, 0.28, 0.12, 'triangle');
      playTone(783.99, 0.14, 0.30, 0.12, 'triangle');
      playTone(1046.5, 0.22, 0.48, 0.14, 'sine');
    } else if (kind === 'soft') {
      // Warm gentle descending interval 246.94 -> 220 Hz
      playTone(246.94, 0.00, 0.22, 0.10, 'sine');
      playTone(220.00, 0.12, 0.28, 0.09, 'sine');
    } else if (kind === 'bell') {
      playTone(880, 0.00, 0.55, 0.12, 'sine');
      playTone(1760, 0.00, 0.40, 0.06, 'sine');
    } else {
      playTone(587.33, 0.00, 0.11, 0.08, 'triangle');
    }
  }

  function playSfx(name) {
    ensureCtx();
    const file = SFX_FILES[name];
    if (!file) {
      synthFallback(name);
      return;
    }
    try {
      const a = new Audio(SFX_BASE + file);
      a.volume = name === 'tap' || name === 'flip' ? 0.55 : 0.78;
      a.play().catch(() => synthFallback(name));
    } catch (_) {
      synthFallback(name);
    }
  }

  function stopVoice() {
    speechToken++;
    if (activeVoice) {
      try {
        activeVoice.pause();
        activeVoice.currentTime = 0;
      } catch (_) {}
      activeVoice = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    setDuck(false);
  }

  function fallbackSpeak(text, token, onDone) {
    if (!window.speechSynthesis || !text || token !== speechToken) {
      setDuck(false);
      if (onDone) onDone();
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      u.onend = () => {
        if (token !== speechToken) return;
        setDuck(false);
        if (onDone) onDone();
      };
      u.onerror = () => {
        if (token !== speechToken) return;
        setDuck(false);
        if (onDone) onDone();
      };
      setDuck(true);
      window.speechSynthesis.speak(u);
    } catch (_) {
      setDuck(false);
      if (onDone) onDone();
    }
  }

  function playVoice(id, fallbackText, onDone) {
    ensureCtx();
    stopVoice();
    const token = speechToken;
    if (!id) {
      fallbackSpeak(fallbackText, token, onDone);
      return;
    }
    const a = new Audio('audio/' + id + '.mp3?v=' + AUDIO_VER);
    a.volume = 0.96;
    activeVoice = a;
    setDuck(true);

    let finished = false;
    const finish = (err) => {
      if (finished) return;
      finished = true;
      if (token !== speechToken) return;
      activeVoice = null;
      if (err) {
        fallbackSpeak(fallbackText, token, onDone);
      } else {
        setDuck(false);
        if (onDone) onDone();
      }
    };

    a.addEventListener('ended', () => finish(false), { once: true });
    a.addEventListener('error', () => finish(true), { once: true });
    a.play().catch(() => finish(true));
  }

  /* Play a sequential list of dialogue clips with speaker-index callback */
  function playSequence(items, onStep, onComplete) {
    ensureCtx();
    stopVoice();
    const runToken = speechToken;
    let idx = 0;

    function next() {
      if (runToken !== speechToken) return;
      if (idx >= items.length) {
        if (onStep) onStep(-1);
        setDuck(false);
        if (onComplete) onComplete();
        return;
      }
      const cur = items[idx];
      if (onStep) onStep(idx);
      if (!cur.audio) {
        if (cur.text && window.speechSynthesis) {
          setDuck(true);
          const u = new SpeechSynthesisUtterance(cur.text);
          u.lang = 'en-US';
          u.rate = 0.88;
          u.pitch = 1.05;
          u.onend = () => {
            if (runToken !== speechToken) return;
            idx++;
            setTimeout(next, 260);
          };
          u.onerror = () => {
            if (runToken !== speechToken) return;
            idx++;
            setTimeout(next, 260);
          };
          window.speechSynthesis.speak(u);
        } else {
          idx++;
          setTimeout(next, 450);
        }
        return;
      }
      const a = new Audio('audio/' + cur.audio + '.mp3?v=' + AUDIO_VER);
      a.volume = 0.96;
      activeVoice = a;
      setDuck(true);

      let stepDone = false;
      const done = (err) => {
        if (stepDone) return;
        stepDone = true;
        if (runToken !== speechToken) return;
        activeVoice = null;
        if (err && cur.text && window.speechSynthesis) {
          const u = new SpeechSynthesisUtterance(cur.text);
          u.lang = 'en-US';
          u.rate = 0.88;
          u.pitch = 1.05;
          u.onend = () => {
            if (runToken !== speechToken) return;
            idx++;
            setTimeout(next, 260);
          };
          u.onerror = () => {
            if (runToken !== speechToken) return;
            idx++;
            setTimeout(next, 260);
          };
          window.speechSynthesis.speak(u);
        } else {
          idx++;
          setTimeout(next, 320);
        }
      };

      a.addEventListener('ended', () => done(false), { once: true });
      a.addEventListener('error', () => done(true), { once: true });
      a.play().catch(() => done(true));
    }
    next();
  }

  return {
    toggleMusic,
    isMusicOn,
    playSfx,
    playVoice,
    playSequence,
    stopVoice
  };
})();
