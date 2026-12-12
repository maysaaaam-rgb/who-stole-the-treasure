/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Main Orchestrator, Messenger Camera, HUD & Audio
   island/lantern/js/main.js
   Exposes: window.__LANTERN
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var T3 = root.THREE;
  var BeachMath = root.BeachMath;
  var LanternWorld = root.LanternWorld;
  var LanternCharacters = root.LanternCharacters;
  var LanternWalk = root.LanternWalk;
  var LanternQuest = root.LanternQuest;

  var KEEPER_LINE = 'Hello, little explorer! Welcome to Lantern Island. Follow the glowing trail to the 10 beach lanterns and help me light them!';
  var VICTORY_LINE = 'Hooray! You lit all 10 lanterns! Look how bright and cosy Lantern Island glows tonight!';
  var VALID_TEAMS = { pink: true, blue: true, yellow: true, green: true };

  var Q = new URLSearchParams(root.location.search || '');
  var IS_GIRL = Q.get('girl') === '1';
  var rawTeam = String(Q.get('team') || 'yellow').toLowerCase();
  var TEAM = VALID_TEAMS[rawTeam] ? rawTeam : 'yellow';
  var WANT_KEEPER_GLB = Q.get('keeperGlb') === '1';
  var GRADE = Q.get('grade') === '3' ? 3 : 4;
  var CHAPTER_NUM = Q.get('ch') === '2' ? 2 : 1;
  var CH2_FORCE_UNLOCKED = Q.get('ch2') === 'unlocked' || Q.get('ch1done') === '1';
  var ACTIVE_CHAPTER = (root.LanternChapters && root.LanternChapters[CHAPTER_NUM]) || {
    num: 1, id: 'ch1', title: 'Lantern Island · Chapter 1', landmark: 'lantern-tree',
    pieceIcon: '🗺️', pieceName: 'Map Pieces',
    finaleTitle: 'Chapter 1 Complete!',
    finaleSub: 'All 5 Map Pieces assembled & the Lantern Tree shines bright! You earned the Lantern Island Explorer Badge!',
    badgeIcon: '🏅'
  };
  if (CHAPTER_NUM === 2) {
    document.title = 'Compass Cove · Chapter 2';
  }

  // ---------- DOM Elements ----------
  var canvas = document.getElementById('lantern-canvas');
  var loadEl = document.getElementById('ln-load');
  var loadFill = document.getElementById('ln-load-fill');
  var loadSub = document.getElementById('ln-load-sub');
  var setVolEl = document.getElementById('ln-set-vol');
  var setVolValEl = document.getElementById('ln-set-vol-val');
  var setMusicEl = document.getElementById('ln-set-music');
  var setMotionEl = document.getElementById('ln-set-motion');
  var setBigTextEl = document.getElementById('ln-set-bigtext');
  var comfortSettings = { volume: 0.85, musicOn: true, reduceMotion: false, bigText: false };

  function setLoadProgress(pct, msg) {
    if (loadFill) loadFill.style.width = Math.max(8, Math.min(100, pct)) + '%';
    if (loadSub && msg) loadSub.textContent = msg;
  }
  setLoadProgress(22, 'Preparing the dusk beach…');
  var slowLoadTimer = setTimeout(function () {
    if (loadEl && !loadEl.classList.contains('hidden') && loadSub) {
      loadSub.textContent = 'Still loading… getting the lanterns ready for you!';
    }
  }, 4000);
  var progressBtn = document.getElementById('ln-progress');
  var progressTextEl = document.getElementById('ln-progress-text');
  var mapsTextEl = document.getElementById('ln-maps-text');
  var ringsTextEl = document.getElementById('ln-rings-text');
  var gemsTextEl = document.getElementById('ln-gems-text');
  var joyEl = document.getElementById('ln-joy');
  var joyKnobEl = document.getElementById('ln-joy-knob');
  var minimapCanvas = document.getElementById('ln-minimap');
  var minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
  var contextBtn = document.getElementById('ln-context-btn');
  var popupsEl = document.getElementById('ln-popups');
  var missionBarEl = document.getElementById('ln-mission-bar');
  var missionTextEl = document.getElementById('ln-mission-text');
  var energyPillEl = document.getElementById('ln-energy-pill');
  var energyFillEl = document.getElementById('ln-energy-fill');
  var toastEl = document.getElementById('ln-toast');
  var flyBtn = document.getElementById('ln-fly-btn');
  var runBtn = document.getElementById('ln-run-btn');
  var jumpBtn = document.getElementById('ln-jump-btn');
  var crouchBtn = document.getElementById('ln-crouch-btn');
  var muteBtn = document.getElementById('ln-mute-btn');
  var fsBtn = document.getElementById('ln-fs-btn');
  var standInEl = document.getElementById('ln-standin');
  var dialogEl = document.getElementById('ln-dialog');
  var dialogSpeakerEl = document.getElementById('ln-dialog-speaker');
  var dialogUnitEl = document.getElementById('ln-dialog-unit');
  var mediaStageEl = document.getElementById('ln-media-stage');
  var mediaBgEl = document.getElementById('ln-media-bg');
  var mediaActorWrapEl = document.getElementById('ln-media-actor-wrap');
  var mediaActorEl = document.getElementById('ln-media-actor');
  var mediaBadgeEl = document.getElementById('ln-media-badge');
  var dialogTextEl = document.getElementById('ln-dialog-text');
  var choicesEl = document.getElementById('ln-choices');
  var feedbackEl = document.getElementById('ln-feedback');
  var speakPanelEl = document.getElementById('ln-speak-panel');
  var speakPromptEl = document.getElementById('ln-speak-prompt');
  var micBtn = document.getElementById('ln-mic-btn');
  var saidBtn = document.getElementById('ln-said-btn');
  var speakSkipBtn = document.getElementById('ln-speak-skip');
  var veilEl = document.getElementById('ln-veil');
  var cinematicSkipBtn = document.getElementById('ln-cinematic-skip');
  var listenBtn = document.getElementById('ln-listen-btn');
  var okBtn = document.getElementById('ln-ok-btn');
  var fallbackEl = document.getElementById('ln-fallback');
  var fallbackLink = document.getElementById('ln-fallback-link');

  // ---------- Visual Media & Motion Choreography for Unit 5 Clues ----------
  var CLUE_MEDIA = {
    'a knight': {
      bg: '../foley-studio/art/scene-castle.webp',
      actor: '../assets/store/items/cs-knight-armor.webp',
      motion: 'motion-fly',
      badge: '🛡️ Castle Action!'
    },
    'a studio': {
      bg: '../magic-book/art/bg_g4_studio.webp',
      actor: '../magic-book/art/o_g4_soundprops.webp',
      motion: 'motion-pulse',
      badge: '🎙️ Sound Studio!'
    },
    'a composer': {
      bg: '../magic-book/art/bg_g4_stage.webp',
      actor: '../courtside-to-curtain/assets/art/role_musician.webp',
      motion: 'motion-pulse',
      badge: '🎼 Music Stage!'
    },
    'BUZZ!': {
      bg: '../foley-studio/art/scene-forest.webp',
      actor: 'art/flat/g_beehive.webp',
      motion: 'motion-fly',
      badge: '🐝 Flying Sound!'
    },
    'deaf': {
      bg: '../magic-book/art/bg_g4_stage.webp',
      actor: '../magic-book/art/o_g4_bigdrum.webp',
      motion: 'motion-float',
      badge: '🥁 Feel the Beat!'
    },
    'a pharaoh': {
      bg: '../magic-book/art/bg_g3_egypt_street.webp',
      actor: '../assets/egypt-book/egypt_pyramid.webp',
      motion: 'motion-float',
      badge: '👑 Ancient Egypt!'
    },
    'a chariot': {
      bg: '../magic-book/art/bg_g3_egypt_street.webp',
      actor: '../magic-book/art/o_g3_chariot.webp',
      motion: 'motion-gallop',
      badge: '🐎 Royal Parade!'
    },
    'a spacecraft': {
      bg: 'art/z4/s_z4_rockets.webp',
      actor: 'art/clean/z4/o_rocket.webp',
      motion: 'motion-rocket',
      badge: '🚀 Space Flight!'
    },
    'newspapers': {
      bg: '../magic-book/art/bg_g3_bedroom.webp',
      actor: '../magic-book/art/o_g3_timebook.webp',
      motion: 'motion-float',
      badge: '📰 Time Stories!'
    },
    'ancient': {
      bg: '../assets/egypt-book/bg_egypt_board.webp',
      actor: '../assets/egypt-book/egypt_pyramid.webp',
      motion: 'motion-float',
      badge: '⏳ Long Ago!'
    },
    'an eagle': {
      bg: '../foley-studio/art/scene-forest.webp',
      actor: '../assets/store/items/cs-fairy-wings.webp',
      motion: 'motion-fly',
      badge: '🦅 Soaring High!'
    },
    'voices': {
      bg: '../magic-book/art/bg_g4_studio.webp',
      actor: '../magic-book/art/o_g4_soundprops.webp',
      motion: 'motion-pulse',
      badge: '🎤 Voices!'
    },
    'record': {
      bg: '../foley-studio/art/studio-backdrop.webp',
      actor: '../magic-book/art/o_g4_soundprops.webp',
      motion: 'motion-pulse',
      badge: '⏺️ Record Sound!'
    },
    'realistic': {
      bg: '../foley-studio/art/scene-castle.webp',
      actor: '../magic-book/art/o_g4_bigdrum.webp',
      motion: 'motion-float',
      badge: '🎬 Realistic!'
    },
    'an artist': {
      bg: '../magic-book/art/bg_g4_studio.webp',
      actor: '../foley-studio/art/studio-host.webp',
      motion: 'motion-float',
      badge: '🎨 Foley Artist!'
    },
    'the future': {
      bg: 'art/z4/s_z4_rockets.webp',
      actor: '../magic-book/art/o_g3_timecapsule.webp',
      motion: 'motion-float',
      badge: '🔮 The Future!'
    },
    'objects': {
      bg: '../magic-book/art/bg_g3_garden_dig.webp',
      actor: '../magic-book/art/o_g3_timecapsule.webp',
      motion: 'motion-float',
      badge: '📦 Time Capsule!'
    },
    'strange': {
      bg: '../magic-book/art/bg_g3_bedroom.webp',
      actor: '../magic-book/art/o_g3_timebook.webp',
      motion: 'motion-float',
      badge: '✨ How Strange!'
    },
    'Earth': {
      bg: 'art/z4/s_z4_rockets.webp',
      actor: 'art/clean/z4/o_rocket.webp',
      motion: 'motion-rocket',
      badge: '🌍 Planet Earth!'
    },
    'scared': {
      bg: '../magic-book/art/bg_g3_egypt_street.webp',
      actor: '../magic-book/art/c_g3_jannah.webp',
      motion: 'motion-gallop',
      badge: '🏃 Run Fast!'
    }
  };

  // Picture thumbnails for each answer choice card (real .webp art + clear visual icons)
  var OPTION_MEDIA = {
    'a knight':     { emoji: '🛡️' },
    'an eagle':     { emoji: '🦅' },
    'an artist':    { emoji: '🎨' },
    'a castle':     { img: '../foley-studio/art/scene-castle.webp' },
    'a kitchen':    { emoji: '🍳' },
    'a studio':     { img: '../magic-book/art/bg_g4_studio.webp' },
    'a composer':   { emoji: '🎼' },
    'a student':    { emoji: '🎒' },
    'CRUNCH!':      { emoji: '🥬' },
    'BUZZ!':        { img: 'art/flat/g_beehive.webp' },
    'SQUEAK!':      { emoji: '🐭' },
    'realistic':    { img: '../magic-book/art/o_g4_soundprops.webp' },
    'excited':      { emoji: '🤩' },
    'deaf':         { img: '../magic-book/art/o_g4_bigdrum.webp' },
    'a pharaoh':    { img: '../assets/egypt-book/egypt_pyramid.webp' },
    'a horse':      { emoji: '🐴' },
    'a chariot':    { img: '../magic-book/art/o_g3_chariot.webp' },
    'a spacecraft': { img: 'art/clean/z4/o_rocket.webp' },
    'a newspaper':  { img: '../magic-book/art/o_g3_timebook.webp' },
    'newspapers':   { img: '../magic-book/art/o_g3_timebook.webp' },
    'a disc':       { img: '../magic-book/art/o_g3_timecapsule.webp' },
    'glasses':      { emoji: '👓' },
    'horses':       { emoji: '🐎' },
    'scared':       { emoji: '😨' },
    'surprised':    { emoji: '😮' },
    'ancient':      { img: '../assets/egypt-book/bg_egypt_board.webp' },
    'a sword':      { emoji: '⚔️' },
    'an orchestra': { emoji: '🎻' },
    'voices':       { emoji: '🎤' },
    'swords':       { emoji: '⚔️' },
    'knees':        { emoji: '🦵' },
    'eat':          { emoji: '🍎' },
    'bend':         { emoji: '🤸' },
    'record':       { emoji: '⏺️' },
    'bored':        { emoji: '😐' },
    'plastic':      { emoji: '🧱' },
    'the past':     { emoji: '⏳' },
    'the future':   { emoji: '🔮' },
    'the night':    { emoji: '🌙' },
    'sounds':       { emoji: '🔊' },
    'dreams':       { emoji: '💭' },
    'objects':      { emoji: '📦' },
    'hot':          { emoji: '☀️' },
    'strange':      { emoji: '❓' },
    'tall':         { emoji: '🦒' },
    'Earth':        { emoji: '🌍' },
    'Egypt':        { emoji: '🏜️' },
    'happy':        { emoji: '😊' },
    'sleepy':       { emoji: '😴' }
  };

  if (fallbackLink) {
    fallbackLink.href = 'world.html' + (root.location.search || '');
  }

  function showWebGLFallback(reason) {
    if (loadEl) loadEl.classList.add('hidden');
    if (fallbackEl) fallbackEl.hidden = false;
    if (root.__LANTERN) {
      root.__LANTERN.ready = false;
      root.__LANTERN.fallbackReason = reason || 'webgl-unavailable';
    }
  }

  function hasWebGL() {
    try {
      var probe = document.createElement('canvas');
      return !!(
        root.WebGLRenderingContext &&
        (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  // ---------- Autoplay-Guarded Pre-Recorded Soundscape, Real SFX & Neural Voices ----------
  var audioState = {
    unlocked: false,
    muted: false,
    waves: null,
    correctSfx: null,
    tryAgainSfx: null,
    winSfx: null,
    cheerSfx: null,
    chestSfx: null,
    whooshSfx: null,
    hopSfx: null,
    stepPool: [],
    stepIdx: 0,
    tapPool: [],
    tapIdx: 0,
    stepCount: 0,
    tapCount: 0,
    voiceManifest: null,
    voiceManifestPromise: null,
    activeVoice: null,
    voicePlayCount: 0
  };

  function normVoiceKey(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function loadVoiceManifest() {
    if (audioState.voiceManifestPromise) return audioState.voiceManifestPromise;
    if (typeof fetch !== 'function') {
      audioState.voiceManifest = {};
      audioState.voiceManifestPromise = Promise.resolve({});
      return audioState.voiceManifestPromise;
    }
    audioState.voiceManifestPromise = fetch('lantern/audio/manifest.json?v=1')
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (data) {
        audioState.voiceManifest = (data && typeof data === 'object') ? data : {};
        return audioState.voiceManifest;
      })
      .catch(function () {
        audioState.voiceManifest = {};
        return audioState.voiceManifest;
      });
    return audioState.voiceManifestPromise;
  }
  loadVoiceManifest();

  function makeAudio(src, loop, vol) {
    var a = new Audio(src);
    a.loop = !!loop;
    a.volume = vol;
    a.preload = 'auto';
    return a;
  }

  function playSfxFile(a) {
    if (audioState.muted || !audioState.unlocked || !a) return;
    try {
      a.currentTime = 0;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function stopActiveVoice() {
    if (audioState.activeVoice) {
      try {
        audioState.activeVoice.pause();
        audioState.activeVoice.currentTime = 0;
      } catch (e) {}
      audioState.activeVoice = null;
    }
  }

  function softVeilFlash() {
    if (!veilEl) return;
    veilEl.classList.add('flash');
    setTimeout(function () {
      if (veilEl) veilEl.classList.remove('flash');
    }, 340);
  }

  // Rising C-major pentatonic rates so all 10 lanterns form a gentle ascending melody
  var RISING_RATES = [1.0, 1.06, 1.12, 1.19, 1.26, 1.33, 1.41, 1.50, 1.59, 1.68];
  var C_MAJOR_CHORD = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

  function playPolyphonicLanternChord(litIndex, streakMult) {
    if (audioState.muted || !audioState.unlocked) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!audioState.chimeCtx) audioState.chimeCtx = new AC();
      var ctx = audioState.chimeCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      var now = ctx.currentTime;
      var lift = 1 + Math.min(8, Math.max(0, (litIndex || 1) - 1)) * 0.025 + Math.min(3, Math.max(0, (streakMult || 1) - 1)) * 0.04;
      var vol = 0.085 * comfortSettings.volume;
      for (var i = 0; i < C_MAJOR_CHORD.length; i++) {
        var t0 = now + i * 0.055;
        var freq = C_MAJOR_CHORD[i] * lift;
        var osc1 = ctx.createOscillator();
        var osc2 = ctx.createOscillator();
        var gain = ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, t0);
        osc2.frequency.setValueAtTime(freq * 2.0, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.022);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.52);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(t0 + 0.55);
        osc2.stop(t0 + 0.55);
      }
    } catch (e) {}
  }

  function playLanternChime(litIndex, streakMult) {
    triggerFeedback('medium');
    if (skyFX && typeof skyFX.triggerSpeakingLightRing === 'function') {
      var burstSrc = activeLantern || (walker && walker.getState ? walker.getState() : null);
      if (burstSrc && typeof burstSrc.x === 'number') {
        skyFX.triggerSpeakingLightRing(burstSrc.x, burstSrc.y || BeachMath.heightAt(burstSrc.x, burstSrc.z), burstSrc.z);
      }
    }
    if (audioState.muted || !audioState.unlocked) return;
    playPolyphonicLanternChord(litIndex, streakMult);
    if (!audioState.correctSfx) return;
    try {
      var idx = typeof litIndex === 'number' ? Math.max(0, Math.min(RISING_RATES.length - 1, litIndex - 1)) : 0;
      audioState.correctSfx.playbackRate = RISING_RATES[idx];
      audioState.correctSfx.currentTime = 0;
      audioState.correctSfx.play().catch(function () {});
    } catch (e) {}
  }

  function playLetterTapSound(stepIdx) {
    if (audioState.muted || !audioState.unlocked || !audioState.tapPool.length) return;
    try {
      var a = audioState.tapPool[audioState.tapIdx % audioState.tapPool.length];
      audioState.tapIdx++;
      a.playbackRate = 0.96 + ((stepIdx || 0) % 6) * 0.08;
      a.currentTime = 0;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function playSoftFailChime() {
    playSfxFile(audioState.tryAgainSfx);
  }

  function playWinFanfare() {
    triggerFeedback('large');
    playSfxFile(audioState.winSfx);
    playSfxFile(audioState.cheerSfx);
  }

  function playTreasureSfx() {
    triggerFeedback('medium');
    if (skyFX && typeof skyFX.triggerSpeakingLightRing === 'function' && walker && walker.getState) {
      var ps = walker.getState();
      if (ps) skyFX.triggerSpeakingLightRing(ps.x, ps.y, ps.z);
    }
    playSfxFile(audioState.chestSfx);
  }

  function playWhooshSfx() {
    playSfxFile(audioState.whooshSfx);
  }

  function playHopSfx() {
    triggerFeedback('small');
    playSfxFile(audioState.hopSfx);
  }

  // Perceptual slider-to-gain curve (audio-design Pattern 1): square 0..1 slider so travel feels natural
  function busGain(slider01) {
    var g = Math.max(0, Math.min(1, Number(slider01) || 0));
    return g * g;
  }

  function setMusicWarmth(ratio) {
    var r = Math.max(0, Math.min(1, Number(ratio) || 0));
    // Adds one gentle warmth layer every 2 lanterns (5 distinct steps: 0, 2, 4, 6, 8, 10)
    var stepped = Math.floor(r * 5 + 0.001) / 5;
    audioState.musicWarmth = stepped;
    var volScale = busGain(comfortSettings.volume);
    if (audioState.musicFilter && audioState.musicCtx) {
      try {
        var now = audioState.musicCtx.currentTime;
        var freq = 580 + stepped * 3020; // 580 Hz soft dusk -> 3600 Hz warm golden glow
        audioState.musicFilter.frequency.setTargetAtTime(freq, now, 0.45);
      } catch (e) {}
    }
    if (audioState.musicGain && audioState.musicCtx) {
      try {
        var now2 = audioState.musicCtx.currentTime;
        var baseGain = comfortSettings.musicOn ? (0.065 + stepped * 0.105) * volScale : 0.0001;
        // Smooth -12 dB voice ducking (factor 0.25) so English clues stay crystal-clear
        var targetGain = audioState.voiceDucking ? Math.max(0.0001, baseGain * 0.25) : baseGain;
        audioState.musicGain.gain.setTargetAtTime(targetGain, now2, audioState.voiceDucking ? 0.08 : 0.35);
      } catch (e) {}
    } else if (audioState.music) {
      var v = comfortSettings.musicOn ? (0.065 + stepped * 0.105) * volScale : 0;
      audioState.music.volume = audioState.voiceDucking ? v * 0.25 : v;
    }
    // Also duck sea waves ambience under voice dialogue (audio-design Pattern 2)
    if (audioState.waves) {
      var seaBase = 0.055 * volScale;
      audioState.waves.volume = audioState.muted ? 0 : (audioState.voiceDucking ? seaBase * 0.30 : seaBase);
    }
  }

  function setVoiceDucking(ducking) {
    audioState.voiceDucking = !!ducking;
    setMusicWarmth(audioState.musicWarmth || 0);
  }

  function unlockAudio() {
    if (audioState.unlocked) {
      if (audioState.musicCtx && audioState.musicCtx.state === 'suspended') {
        try { audioState.musicCtx.resume(); } catch (e) {}
      }
      if (!audioState.muted) {
        if (audioState.waves && audioState.waves.paused) audioState.waves.play().catch(function () {});
        if (audioState.music && audioState.music.paused) audioState.music.play().catch(function () {});
      }
      return;
    }
    audioState.unlocked = true;
    loadVoiceManifest();
    try {
      // 100% pre-recorded real soundscape, calm dusk music & SFX (zero computer-synthesized oscillator beeps)
      audioState.waves = makeAudio('audio/sfx/sea_waves.mp3', true, 0.055);
      audioState.music = makeAudio('../game-maker/audio/music_garden.mp3', true, 1.0);
      audioState.musicWarmth = 0;
      audioState.voiceDucking = false;
      try {
        var AC = root.AudioContext || root.webkitAudioContext;
        if (AC) {
          audioState.musicCtx = new AC();
          var src = audioState.musicCtx.createMediaElementSource(audioState.music);
          audioState.musicFilter = audioState.musicCtx.createBiquadFilter();
          audioState.musicFilter.type = 'lowpass';
          audioState.musicFilter.frequency.value = 580;
          audioState.musicFilter.Q.value = 0.7;
          audioState.musicGain = audioState.musicCtx.createGain();
          audioState.musicGain.gain.value = 0.065;
          src.connect(audioState.musicFilter);
          audioState.musicFilter.connect(audioState.musicGain);
          audioState.musicGain.connect(audioState.musicCtx.destination);
        } else {
          audioState.music.volume = 0.065;
        }
      } catch (e) {
        audioState.music.volume = 0.065;
      }
      audioState.correctSfx = makeAudio('audio/sfx/correct.mp3', false, 0.42);
      audioState.tryAgainSfx = makeAudio('audio/sfx/try_again.mp3', false, 0.36);
      audioState.winSfx = makeAudio('audio/sfx/win.mp3', false, 0.40);
      audioState.cheerSfx = makeAudio('audio/sfx/cheer.mp3', false, 0.32);
      audioState.chestSfx = makeAudio('audio/sfx/chest.mp3', false, 0.42);
      audioState.whooshSfx = makeAudio('audio/sfx/whoosh.mp3', false, 0.32);
      audioState.hopSfx = makeAudio('audio/sfx/hop.wav', false, 0.30);
      for (var i = 0; i < 3; i++) {
        audioState.stepPool.push(makeAudio('audio/sfx/step.mp3', false, 0.18));
      }
      for (var j = 0; j < 2; j++) {
        audioState.tapPool.push(makeAudio('audio/sfx/tap.mp3', false, 0.30));
      }
      if (!audioState.muted) {
        audioState.waves.play().catch(function () {});
        audioState.music.play().catch(function () {});
      }
    } catch (e) {}
  }

  function playStepSound() {
    audioState.stepCount++;
    if (audioState.muted || !audioState.unlocked || !audioState.stepPool.length) return;
    try {
      var a = audioState.stepPool[audioState.stepIdx % audioState.stepPool.length];
      audioState.stepIdx++;
      // SFX variation (audio-design Pattern 3): +/- 7% pitch & +/- 18% volume kills machine-gun repeat
      a.playbackRate = 0.93 + Math.random() * 0.14;
      a.volume = Math.min(1, (0.15 + Math.random() * 0.05) * busGain(comfortSettings.volume));
      a.currentTime = 0;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function playTapSound() {
    audioState.tapCount++;
    if (audioState.muted || !audioState.unlocked || !audioState.tapPool.length) return;
    try {
      var a = audioState.tapPool[audioState.tapIdx % audioState.tapPool.length];
      audioState.tapIdx++;
      a.playbackRate = 0.96 + Math.random() * 0.08;
      a.volume = Math.min(1, 0.28 * busGain(comfortSettings.volume));
      a.currentTime = 0;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function speakLine(text, forceGesture) {
    if (audioState.muted || !text) return;
    if (forceGesture) unlockAudio();
    if (!audioState.unlocked) return;
    stopActiveVoice();

    var key = normVoiceKey(text);
    var playFromManifest = function (manifest) {
      if (audioState.muted) return;
      var entry = manifest && manifest[key];
      var url = entry && (typeof entry === 'string' ? entry : entry.file);
      if (url) {
        try {
          var vo = new Audio(url);
          vo.volume = 0.96;
          audioState.activeVoice = vo;
          audioState.voicePlayCount++;
          setVoiceDucking(true);
          vo.onended = function () { setVoiceDucking(false); };
          vo.onerror = function () { setVoiceDucking(false); };
          vo.play().catch(function () { setVoiceDucking(false); });
        } catch (e) {}
      }
    };

    if (audioState.voiceManifest) {
      playFromManifest(audioState.voiceManifest);
    } else {
      loadVoiceManifest().then(playFromManifest);
    }
  }

  function setMuted(muted) {
    audioState.muted = !!muted;
    if (muteBtn) {
      muteBtn.textContent = audioState.muted ? '🔇' : '🔊';
      muteBtn.classList.toggle('muted', audioState.muted);
      muteBtn.setAttribute('aria-pressed', audioState.muted ? 'true' : 'false');
    }
    if (audioState.waves) {
      try {
        if (audioState.muted) audioState.waves.pause();
        else if (audioState.unlocked) audioState.waves.play().catch(function () {});
      } catch (e) {}
    }
    if (audioState.music) {
      try {
        if (audioState.muted) audioState.music.pause();
        else if (audioState.unlocked) audioState.music.play().catch(function () {});
      } catch (e) {}
    }
    if (audioState.muted) {
      if (speakPanelEl) speakPanelEl.hidden = true;
    if (activeRecog) { try { activeRecog.stop(); } catch (e) {} activeRecog = null; }
    stopActiveVoice();
      setVoiceDucking(false);
    }
  }

  var audioApi = {
    unlock: unlockAudio,
    playStep: playStepSound,
    playTap: playTapSound,
    playHop: playHopSfx,
    playWhoosh: playWhooshSfx,
    playTreasure: playTreasureSfx,
    speak: speakLine,
    stopVoice: stopActiveVoice,
    isMuted: function () { return audioState.muted; }
  };

  // ---------- Early Guard for WebGL & Dependencies ----------
  if (!T3 || !BeachMath || !LanternWorld || !LanternCharacters || !LanternWalk || !canvas || !hasWebGL()) {
    showWebGLFallback('missing-webgl-or-modules');
    return;
  }

  var renderer = null;
  try {
    renderer = new T3.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    showWebGLFallback('renderer-init-failed');
    return;
  }

  if (!renderer.getContext()) {
    showWebGLFallback('webgl-context-null');
    return;
  }

  var maxDpr = root.innerWidth <= 640 ? 1.25 : 2;
  renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, maxDpr));
  renderer.setSize(root.innerWidth, root.innerHeight, false);
  if (T3.SRGBColorSpace) renderer.outputColorSpace = T3.SRGBColorSpace;
  renderer.toneMapping = T3.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T3.PCFSoftShadowMap;

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    showWebGLFallback('webgl-context-lost');
  });

  // ---------- Scene & Camera ----------
  var scene = new T3.Scene();
  var camera = new T3.PerspectiveCamera(
    52,
    Math.max(1, root.innerWidth) / Math.max(1, root.innerHeight),
    0.15,
    260
  );

  function onResize() {
    var w = Math.max(1, root.innerWidth);
    var h = Math.max(1, root.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  root.addEventListener('resize', onResize);

  // ---------- Build Golden-Hour Round Island, Hero Landmark (Tree / Compass Tower), 10 Lanterns & 5 Stops ----------
  var world = LanternWorld.createWorld(scene, renderer, BeachMath, { landmark: ACTIVE_CHAPTER.landmark });
  var baseQuest = LanternQuest ? LanternQuest.createQuest(scene, BeachMath, { grade: GRADE }) : null;
  var quest = (baseQuest && root.LanternExt && typeof root.LanternExt.wrapQuestWith10Lanterns === 'function')
    ? root.LanternExt.wrapQuestWith10Lanterns(baseQuest, scene, BeachMath, GRADE, world)
    : baseQuest;
  // Decluttered per IDENTITY.md §7: flying, sea rings, coin rush & treasure digs removed
  var gameplay = null;
  var expansion = null;
  var ch1Stops = root.LanternCh1Stops ? root.LanternCh1Stops.createCh1Stops(scene, BeachMath, { grade: GRADE }) : null;

  // ---------- Chapter 1 5/5 Map Finale Overlay ----------
  var finaleEl = document.getElementById('ln-finale');
  var finaleStayBtn = document.getElementById('ln-finale-stay');
  var finaleReplayBtn = document.getElementById('ln-finale-replay');
  var mapFinaleShown = false;

  var skyFX = (root.LanternSkyFX && typeof root.LanternSkyFX.createSkyFX === 'function')
    ? root.LanternSkyFX.createSkyFX(scene, BeachMath)
    : null;

  var storyFigure = (root.LanternStoryFigure && typeof root.LanternStoryFigure.createStoryFigure === 'function')
    ? root.LanternStoryFigure.createStoryFigure({
        grade: GRADE,
        onSpeak: function (txt) { speakLine(txt, true); }
      })
    : null;

  function syncSkyProgress() {
    if (!skyFX) return;
    var qs = quest ? quest.getState() : { litCount: 0, total: 10 };
    var mp = ch1Stops ? ch1Stops.getMapPieceCount() : 0;
    skyFX.setProgress(qs.litCount, qs.total, mp);
  }

  function triggerMapFinale() {
    if (!finaleEl) return;
    mapFinaleShown = true;
    softVeilFlash();
    if (dialogOpen) closeDialog();
    if (menu && menu.isOpen && menu.isOpen()) menu.close();
    if (world && typeof world.triggerCelebrationFlash === 'function') {
      world.triggerCelebrationFlash(4.5);
    }
    if (quest && typeof quest.triggerFireworks === 'function') {
      quest.triggerFireworks();
    }
    playWinFanfare();
    var fBadge = finaleEl.querySelector('.ln-badge-medal');
    var fTitle = finaleEl.querySelector('.ln-finale-title');
    var fSub = finaleEl.querySelector('.ln-finale-sub');
    if (fBadge) fBadge.textContent = ACTIVE_CHAPTER.badgeIcon || '🏅';
    if (fTitle) fTitle.textContent = ACTIVE_CHAPTER.finaleTitle || 'Chapter 1 Complete!';
    if (fSub) fSub.textContent = ACTIVE_CHAPTER.finaleSub || '';
    finaleEl.classList.remove('assembled');
    finaleEl.classList.add('open');
    finaleEl.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      finaleEl.classList.add('assembled');
    }, 220);
    speakLine('Hooray! All five map pieces flew together into the Treasure Island Map! Chapter one complete!', false);
  }

  if (finaleStayBtn) {
    finaleStayBtn.addEventListener('click', function () {
      playTapSound();
      if (finaleEl) {
        finaleEl.classList.remove('open', 'assembled');
        finaleEl.setAttribute('aria-hidden', 'true');
      }
    });
  }
  if (finaleReplayBtn) {
    finaleReplayBtn.addEventListener('click', function () {
      playTapSound();
      if (finaleEl) {
        finaleEl.classList.remove('open', 'assembled');
        finaleEl.setAttribute('aria-hidden', 'true');
      }
      mapFinaleShown = false;
      if (quest && typeof quest.reset === 'function') quest.reset();
      if (world && typeof world.setLanternGlow === 'function') world.setLanternGlow(0);
      if (root.Ch1Progress && typeof root.Ch1Progress.resetGrade === 'function') {
        try { root.Ch1Progress.resetGrade(GRADE); } catch (e) {}
      }
      updateProgressUI(false);
  updateMissionUI();
      updateMapsUI();
      syncFlyLockUI();
      updateMissionUI();
    });
  }

  function updateMapsUI() {
    if (!mapsTextEl || !ch1Stops) return;
    mapsTextEl.textContent = ch1Stops.getMapPieceCount() + ' / 5';
  }
  updateMapsUI();

  var activeStopNum = null;
  var pendingPostStopSpell = null;

  // Adapter so existing Chapter1.openClue / onClueFinished / closeClue update Lantern Island cleanly
  root.WORLD = {
    S: { zone: 1 },
    refresh: function () {
      updateMapsUI();
      updateMissionUI();
      syncSkyProgress();
      var modalStillOpen = !!document.getElementById('ch1-modal-backdrop');
      if (!modalStillOpen && pendingPostStopSpell && spelling && !spelling.isSolved(pendingPostStopSpell.stopNum)) {
        var spInfo = pendingPostStopSpell;
        pendingPostStopSpell = null;
        setTimeout(function () {
          softVeilFlash();
          spelling.openForStop(spInfo.stopNum, spInfo.name, function () {
            if (!mapFinaleShown && ch1Stops && ch1Stops.getMapPieceCount() >= 5) {
              setTimeout(triggerMapFinale, 350);
            } else {
              startCinematic('horizon');
            }
          });
        }, 240);
        return;
      }
      if (!modalStillOpen && !mapFinaleShown && ch1Stops && ch1Stops.getMapPieceCount() >= 5) {
        setTimeout(triggerMapFinale, 350);
      }
    },
    onMissionComplete: function () {
      playLanternChime(ch1Stops ? ch1Stops.getMapPieceCount() * 2 : 2);
      updateMapsUI();
      updateMissionUI();
      syncSkyProgress();
      var cnt = ch1Stops ? ch1Stops.getMapPieceCount() : 0;
      spawnCoinPopup('🗺️ Map Piece ' + cnt + '/5!');
      if (activeStopNum) {
        pendingPostStopSpell = { stopNum: activeStopNum.stopNum, name: activeStopNum.name };
      }
    },
    walkToActiveGoal: function () {
      updateMapsUI();
    }
  };

  function spawnCoinPopup(text) {
    if (!popupsEl || !text) return;
    var el = document.createElement('div');
    el.className = 'ln-coin-pop';
    el.textContent = text;
    popupsEl.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1550);
  }

  var plaza = (root.LanternPlaza && typeof root.LanternPlaza.createPlaza === 'function')
    ? root.LanternPlaza.createPlaza({
        grade: GRADE,
        team: TEAM,
        onTap: playTapSound,
        onCorrect: function () { playLanternChime(6, 2); },
        onUnlockCelebrate: function () {
          playWinFanfare();
          showToast('🎉 Chapter 1 Complete! Camp Plaza Shop & Sports Field are now OPEN!');
        },
        onGearChange: function (gear) {
          if (chars && typeof chars.setPlayerGear === 'function') chars.setPlayerGear(gear);
        }
      })
    : null;

  // ---------- Season 2 Competition HUD Pill + Streak Combo Badge ----------
  var lanternStreak = 0;
  var lanternHadMiss = false;
  var seasonPillBtn = null;
  var streakBadgeEl = null;

  function updateSeasonPill(pulse) {
    if (!seasonPillBtn) return;
    var s2 = (root.LanternData && typeof root.LanternData.getSeason2Status === 'function')
      ? root.LanternData.getSeason2Status(TEAM)
      : null;
    var rankTxt = s2 ? ('#' + s2.myRank) : '#1';
    var ptsTxt = s2 && s2.mySquad ? (s2.mySquad.points + 'p') : '';
    seasonPillBtn.innerHTML = '<span aria-hidden="true">🏆</span><span class="ln-s2-pill-lbl">S2 ' + rankTxt + '</span>' + (ptsTxt ? '<span class="ln-s2-pill-pts">' + ptsTxt + '</span>' : '');
    if (pulse) {
      seasonPillBtn.classList.remove('pop');
      void seasonPillBtn.offsetWidth;
      seasonPillBtn.classList.add('pop');
    }
  }

  function updateStreakUI(pulse) {
    if (!streakBadgeEl) return;
    if (lanternStreak >= 2) {
      var mult = Math.min(4, lanternStreak);
      streakBadgeEl.hidden = false;
      streakBadgeEl.textContent = '🔥 x' + mult + (mult >= 3 ? ' SUPER!' : ' COMBO!');
      if (pulse) {
        streakBadgeEl.classList.remove('pop');
        void streakBadgeEl.offsetWidth;
        streakBadgeEl.classList.add('pop');
      }
    } else {
      streakBadgeEl.hidden = true;
    }
  }

  (function mountSeason2HUD() {
    var hudEl = document.getElementById('ln-hud');
    if (hudEl && !document.getElementById('ln-season-pill')) {
      seasonPillBtn = document.createElement('button');
      seasonPillBtn.type = 'button';
      seasonPillBtn.id = 'ln-season-pill';
      seasonPillBtn.className = 'ln-pill-btn ln-season-pill team-' + TEAM;
      seasonPillBtn.setAttribute('aria-label', 'Open Season 2 Squad Competition Standings');
      seasonPillBtn.title = 'Season 2 Competition Standings';
      seasonPillBtn.addEventListener('click', function () {
        unlockAudio();
        playTapSound();
        if (plaza) plaza.open('scoreboard');
      });
      hudEl.insertBefore(seasonPillBtn, hudEl.firstChild);
      updateSeasonPill(false);
    }
    if (!document.getElementById('ln-streak-badge')) {
      streakBadgeEl = document.createElement('div');
      streakBadgeEl.id = 'ln-streak-badge';
      streakBadgeEl.className = 'ln-streak-badge';
      streakBadgeEl.setAttribute('role', 'status');
      streakBadgeEl.setAttribute('aria-live', 'polite');
      streakBadgeEl.hidden = true;
      document.body.appendChild(streakBadgeEl);
    }
  })();

  var menuCh2Btn = document.getElementById('ln-menu-ch2-btn');
  var crossingEl = document.getElementById('ln-crossing');
  if (menuCh2Btn) {
    var ch2Open = CH2_FORCE_UNLOCKED || (root.LanternData && root.LanternData.isChapterDone(1));
    if (CHAPTER_NUM === 2) {
      menuCh2Btn.textContent = '⛵ Back to Chapter 1';
    } else {
      menuCh2Btn.textContent = ch2Open ? '⛵ Sail to Chapter 2' : '🔒 Chapter 2';
    }
    menuCh2Btn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      if (CHAPTER_NUM === 2) {
        var p1 = new URLSearchParams(root.location.search || '');
        p1.set('ch', '1');
        root.location.search = '?' + p1.toString();
        return;
      }
      var unlockedNow = CH2_FORCE_UNLOCKED || (root.LanternData && root.LanternData.isChapterDone(1));
      if (!unlockedNow) {
        showToast('🔒 Finish Chapter 1 to sail to Compass Cove (Chapter 2)!');
        return;
      }
      if (menu && menu.close) menu.close();
      var goCh2 = function () {
        var p2 = new URLSearchParams(root.location.search || '');
        p2.set('ch', '2');
        p2.set('ch2', 'unlocked');
        root.location.search = '?' + p2.toString();
      };
      if (crossingEl) {
        crossingEl.hidden = false;
        var done = false;
        var finishCross = function () { if (done) return; done = true; goCh2(); };
        crossingEl.onclick = finishCross;
        setTimeout(finishCross, 4800);
      } else {
        goCh2();
      }
    });
  }

  var menuPlazaBtn = document.getElementById('ln-menu-plaza-btn');
  if (menuPlazaBtn && plaza) {
    menuPlazaBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      if (menu && menu.close) menu.close();
      softVeilFlash();
      plaza.open('homework');
    });
  }

  var spelling = (root.LanternSpelling && typeof root.LanternSpelling.createSpelling === 'function')
    ? root.LanternSpelling.createSpelling({
        grade: GRADE,
        onTap: playTapSound,
        onLetterTap: playLetterTapSound,
        onCorrect: function () { playLanternChime(8); },
        onSoftFail: playSoftFailChime,
        onSpeak: function (txt) { speakLine(txt, true); }
      })
    : null;

  var activeContextAction = null;
  if (contextBtn) {
    contextBtn.addEventListener('click', function () {
      unlockAudio();
      if (!activeContextAction) return;
      if (activeContextAction.kind === 'treasure' && expansion) {
        var res = expansion.digTreasure(activeContextAction.treasure.index);
        if (res) {
          playTreasureSfx();
          var reward = res.treasure.rewardCoins || 40;
          if (menu && typeof menu.addCoins === 'function') menu.addCoins(reward);
          if (gameplay && typeof gameplay.addFlyEnergy === 'function') gameplay.addFlyEnergy(40);
          if (gemsTextEl) gemsTextEl.textContent = res.dugCount + ' / ' + res.total;
          var word = GRADE === 3 ? res.treasure.word3 : res.treasure.word4;
          spawnCoinPopup('+' + reward + ' 🪙 Treasure!');
          showToast('💎 Dug up ' + res.treasure.name + '! Word: "' + word + '" (+' + reward + ' 🪙)');
          speakLine('Treasure found! ' + word, true);
          if (chars && typeof chars.triggerPlayerWave === 'function') chars.triggerPlayerWave();
        }
      } else if (activeContextAction.kind === 'ch1stop' && ch1Stops) {
        playTapSound();
        var stopObj = activeContextAction.stop;
        activeStopNum = stopObj;
        // Phase 7 #25: Play translucent Story Figure scene (~5s, tap to skip) before opening the stop's mini-game
        if (storyFigure) {
          softVeilFlash();
          storyFigure.playForStop(stopObj.stopNum, function () {
            softVeilFlash();
            ch1Stops.openStop(stopObj.stopNum);
          });
        } else {
          softVeilFlash();
          ch1Stops.openStop(stopObj.stopNum);
        }
      } else if (activeContextAction.kind === 'plaza' && plaza) {
        playTapSound();
        softVeilFlash();
        plaza.open('homework');
      } else if (activeContextAction.kind === 'camp' && menu) {
        playTapSound();
        softVeilFlash();
        menu.open('story');
      }
    });
  }

  function drawMinimap(pState) {
    if (!minimapCtx || !pState) return;
    var ctx = minimapCtx;
    var W = 112;
    var H = 112;
    var cx = W * 0.5;
    var cy = H * 0.5;
    var scale = 2.05; // pixels per meter
    ctx.clearRect(0, 0, W, H);

    // Warm sand upper half + dusk sea lower half
    ctx.fillStyle = '#f6dfba';
    ctx.fillRect(0, 0, W, H);
    var seaY = cy + (2.5 - pState.z) * scale;
    ctx.fillStyle = '#5da9d6';
    ctx.fillRect(0, Math.max(0, seaY), W, H);

    function toMap(wx, wz) {
      return {
        x: cx + (wx - pState.x) * scale,
        y: cy + (wz - pState.z) * scale
      };
    }

    // Sky Rings (cyan circles)
    if (root.LanternGameplay && root.LanternGameplay.SKY_RING_SPOTS) {
      var rings = root.LanternGameplay.SKY_RING_SPOTS;
      ctx.strokeStyle = '#1b8ce8';
      ctx.lineWidth = 2;
      for (var r = 0; r < rings.length; r++) {
        var rp = toMap(rings[r].x, rings[r].z);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Hidden Treasure Mounds (pink diamonds)
    if (expansion && expansion.treasures) {
      for (var t = 0; t < expansion.treasures.length; t++) {
        var tr = expansion.treasures[t];
        if (tr.dug) continue;
        var tp = toMap(tr.x, tr.z);
        ctx.fillStyle = '#ff5fa2';
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lanterns (amber unlit / green lit)
    if (quest && quest.lanterns) {
      for (var i = 0; i < quest.lanterns.length; i++) {
        var L = quest.lanterns[i];
        var lp = toMap(L.x, L.z);
        ctx.fillStyle = L.lit ? '#2fc58a' : '#ffb320';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b1d40';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // Chapter 1 NPC Stops (blue map-piece markers)
    if (ch1Stops && ch1Stops.stops) {
      for (var c = 0; c < ch1Stops.stops.length; c++) {
        var st = ch1Stops.stops[c];
        if (st.stopNum === 5) continue; // Keeper already shown as purple dot
        var sp = toMap(st.x, st.z);
        ctx.fillStyle = ch1Stops.isStopDone(st.stopNum) ? '#2fc58a' : '#4f9dff';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Keeper (purple star dot)
    if (BeachMath && BeachMath.KEEPER_POS) {
      var kp = toMap(BeachMath.KEEPER_POS.x, BeachMath.KEEPER_POS.z);
      ctx.fillStyle = '#7c4dff';
      ctx.beginPath();
      ctx.arc(kp.x, kp.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Explorer directional arrow at center
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(Math.sin(pState.yaw), -Math.cos(pState.yaw)));
    ctx.fillStyle = '#2b1d40';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3200);
  }

  // Story progression helper: Step 0 = Meet Keeper, Steps 1..5 = Lanterns 0..4 in order, Step 6 = Sea Rings!
  function getNextStoryLantern() {
    if (!quest || !quest.lanterns) return null;
    for (var i = 0; i < quest.lanterns.length; i++) {
      if (!quest.lanterns[i].lit) return quest.lanterns[i];
    }
    return null;
  }

  function getActiveStoryTarget() {
    var qs = quest ? quest.getState() : { litCount: 0, total: 10 };
    if (!keeperGreeted) {
      return {
        kind: 'keeper',
        x: BeachMath.KEEPER_POS.x,
        z: BeachMath.KEEPER_POS.z,
        label: 'Tap the Keeper on the hill to begin! (🏮 ' + qs.litCount + ' / ' + qs.total + ')'
      };
    }
    var nextL = getNextStoryLantern();
    if (nextL) {
      return {
        kind: 'lantern',
        lantern: nextL,
        x: nextL.x,
        z: nextL.z,
        label: 'Walk to ' + nextL.name + ' & tap it! (🏮 ' + qs.litCount + ' / ' + qs.total + ')'
      };
    }
    return {
      kind: 'done',
      x: BeachMath.KEEPER_POS.x,
      z: BeachMath.KEEPER_POS.z,
      label: '🏆 All ' + qs.total + ' Lit! Tap the Keeper for your Season 2 Trophy!'
    };
  }

  function updateMissionUI() {
    if (!missionTextEl) return;
    var tgt = getActiveStoryTarget();
    missionTextEl.textContent = tgt.label;
  }

  // ---------- Dialog, Keeper & Quest State ----------
  var dialogOpen = false;
  var dialogMode = 'keeper'; // 'keeper' | 'lantern' | 'victory'
  var activeLantern = null;
  var activeLanternSolved = false;
  var activeSpeechText = KEEPER_LINE;
  var dismissedLanternIdx = -1;
  var pendingLanternIdx = -1;
  var keeperWaved = false;
  var keeperGreeted = false;
  var chars = null;
  var walker = null;
  var menu = null;
  var lowQuality = false;
  var currentFps = 60;
  var lowFpsSeconds = 0;

  function updateProgressUI(pulse) {
    if (!quest || !progressBtn || !progressTextEl) return;
    var qs = quest.getState();
    progressTextEl.textContent = qs.litCount + ' / ' + qs.total;
    progressBtn.classList.toggle('all-lit', qs.allLit);
    progressBtn.setAttribute(
      'aria-label',
      qs.allLit
        ? 'All ' + qs.total + ' lanterns lit! Tap to celebrate with the Keeper.'
        : 'Lanterns lit: ' + qs.litCount + ' of ' + qs.total + '. Tap to walk to the next lantern.'
    );
    if (pulse) {
      progressBtn.classList.remove('pop');
      void progressBtn.offsetWidth;
      progressBtn.classList.add('pop');
    }
  }
  updateProgressUI(false);
  updateMissionUI();

  var lastFocusBeforeDialog = null;

  function showDialogFrame(speaker, unit, text, okLabel) {
    if (!dialogOpen) lastFocusBeforeDialog = document.activeElement;
    dialogOpen = true;
    activeSpeechText = text;
    document.body.classList.add('ln-dialog-open');
    if (dialogSpeakerEl) dialogSpeakerEl.textContent = speaker;
    if (dialogUnitEl) {
      if (unit) {
        dialogUnitEl.textContent = unit;
        dialogUnitEl.hidden = false;
      } else {
        dialogUnitEl.hidden = true;
      }
    }
    if (dialogTextEl) dialogTextEl.textContent = text;
    if (okBtn) okBtn.textContent = okLabel || 'OK!';
    if (dialogEl) {
      dialogEl.classList.add('open');
      dialogEl.setAttribute('aria-hidden', 'false');
      // Focus first interactive choice or OK button (game-ui-ux Pattern 4)
      setTimeout(function () {
        if (!dialogOpen) return;
        var firstChoice = choicesEl && !choicesEl.hidden ? choicesEl.querySelector('button') : null;
        var target = firstChoice || okBtn;
        if (target && typeof target.focus === 'function') {
          try { target.focus({ preventScroll: true }); } catch (e) {}
        }
      }, 40);
    }
  }

  function openDialog() {
    if (quest && quest.getState().allLit) {
      openVictoryDialog();
      return;
    }
    dialogMode = 'keeper';
    activeLantern = null;
    activeLanternSolved = false;
    keeperGreeted = true;
    updateMissionUI();
    if (choicesEl) {
      choicesEl.innerHTML = '';
      choicesEl.hidden = true;
    }
    if (mediaStageEl) {
      mediaStageEl.hidden = true;
      mediaStageEl.classList.remove('celebrate');
    }
    if (feedbackEl) {
      feedbackEl.hidden = true;
    }
    showDialogFrame('🏮 The Keeper', '', KEEPER_LINE, 'OK!');
    if (chars && chars.keeper && chars.keeper.setTalking) {
      chars.keeper.setTalking(true);
    }
    speakLine(KEEPER_LINE, false);
  }

  function openVictoryDialog() {
    dialogMode = 'victory';
    activeLantern = null;
    activeLanternSolved = true;
    if (choicesEl) {
      choicesEl.innerHTML = '';
      choicesEl.hidden = true;
    }
    if (mediaStageEl) {
      mediaStageEl.hidden = true;
      mediaStageEl.classList.remove('celebrate');
    }
    if (feedbackEl) {
      var vTot = (quest && quest.lanterns) ? quest.lanterns.length : 10;
      feedbackEl.className = 'ln-feedback';
      feedbackEl.textContent = '✨ ' + vTot + ' / ' + vTot + ' Lanterns Glowing — Great English work!';
      feedbackEl.hidden = false;
    }
    if (speakPanelEl) speakPanelEl.hidden = true;
    showDialogFrame('🏮 The Keeper', 'All Lit!', VICTORY_LINE, 'Play Again 🔁');
    if (chars && chars.keeper && chars.keeper.setTalking) {
      chars.keeper.setTalking(true);
    }
    playWinFanfare();
    speakLine(VICTORY_LINE, false);
  }

  // Phase 2 #5: Speaking Makes Light (mic check + fuzzy close try + skip after 2 tries + "I said it!")
  var activeSpeakTries = 0;
  var activeSpeakDone = false;
  var activeRecog = null;

  function completeSpeakingLight(lantern) {
    if (!lantern || activeSpeakDone) return;
    activeSpeakDone = true;
    if (activeRecog) { try { activeRecog.stop(); } catch (e) {} activeRecog = null; }
    if (micBtn) micBtn.classList.remove('listening');
    if (speakPanelEl) speakPanelEl.hidden = true;
    if (skyFX && typeof skyFX.triggerSpeakingLightRing === 'function') {
      skyFX.triggerSpeakingLightRing(lantern.x, lantern.y, lantern.z);
    }
    if (quest && typeof quest.boostLanternGlow === 'function') {
      quest.boostLanternGlow(lantern.index);
    }
    playLanternChime((quest ? quest.getState().litCount : 1) + 1);
    if (chars && typeof chars.triggerPlayerWave === 'function') chars.triggerPlayerWave();
    if (feedbackEl) {
      feedbackEl.className = 'ln-feedback';
      feedbackEl.textContent = '🌟 Your voice made the lantern burst with light! "' + lantern.clue.say + '"';
      feedbackEl.hidden = false;
    }
    spawnCoinPopup('✨ Voice Light Ring!');
  }

  function openSpeakingPrompt(lantern) {
    if (!speakPanelEl || !lantern) return;
    activeSpeakTries = 0;
    activeSpeakDone = false;
    var hasMic = !!(root.SpeechRecognition || root.webkitSpeechRecognition);
    if (speakPromptEl) {
      speakPromptEl.textContent = '🎤 Say "' + lantern.clue.answer + '" to send a Ring of Light!';
    }
    if (micBtn) {
      micBtn.hidden = !hasMic;
      micBtn.classList.remove('listening');
      micBtn.onclick = function () {
        if (activeSpeakDone) return;
        unlockAudio();
        var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
        if (!SR) { completeSpeakingLight(lantern); return; }
        try {
          if (activeRecog) activeRecog.stop();
          var rec = new SR();
          rec.lang = 'en-US';
          rec.interimResults = false;
          rec.maxAlternatives = 3;
          activeRecog = rec;
          micBtn.classList.add('listening');
          if (speakPromptEl) speakPromptEl.textContent = '👂 Listening... say "' + lantern.clue.answer + '"!';
          rec.onresult = function (ev) {
            micBtn.classList.remove('listening');
            var heard = '';
            try {
              for (var r = 0; r < ev.results[0].length; r++) {
                heard += ' ' + String(ev.results[0][r].transcript || '').toLowerCase();
              }
            } catch (e) {}
            var targetCore = String(lantern.clue.answer || '').toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/[^a-z]/g, '');
            var cleanHeard = heard.replace(/[^a-z ]/g, '');
            // Accept close tries (exact, substring, or matching first 3 letters)
            var matched = targetCore && (
              cleanHeard.indexOf(targetCore) >= 0 ||
              (targetCore.length >= 4 && cleanHeard.indexOf(targetCore.slice(0, 3)) >= 0)
            );
            if (matched) {
              completeSpeakingLight(lantern);
            } else {
              activeSpeakTries++;
              playSoftFailChime();
              if (speakPromptEl) speakPromptEl.textContent = '💡 Nice try! Say "' + lantern.clue.answer + '" clearly, or tap "I said it!"';
              if (speakSkipBtn && activeSpeakTries >= 2) speakSkipBtn.hidden = false;
            }
          };
          rec.onerror = function () {
            micBtn.classList.remove('listening');
            activeSpeakTries++;
            if (speakPromptEl) speakPromptEl.textContent = '🗣️ No mic? Tap "I said it!" after you say "' + lantern.clue.answer + '"!';
            if (speakSkipBtn && activeSpeakTries >= 2) speakSkipBtn.hidden = false;
          };
          rec.start();
        } catch (e) {
          micBtn.classList.remove('listening');
        }
      };
    }
    if (saidBtn) {
      saidBtn.onclick = function () {
        unlockAudio();
        completeSpeakingLight(lantern);
      };
    }
    if (speakSkipBtn) {
      speakSkipBtn.hidden = true;
      speakSkipBtn.onclick = function () {
        playTapSound();
        if (speakPanelEl) speakPanelEl.hidden = true;
      };
    }
    speakPanelEl.hidden = false;
  }

  function handleLanternChoice(lantern, chosenWord, btnEl) {
    if (!quest || !lantern || activeLanternSolved) return;
    unlockAudio();

    if (chosenWord === lantern.clue.answer) {
      activeLanternSolved = true;
      btnEl.classList.add('correct');
      var allBtns = choicesEl ? choicesEl.querySelectorAll('button') : [];
      for (var i = 0; i < allBtns.length; i++) {
        allBtns[i].disabled = true;
      }

      var res = quest.lightLantern(lantern.index);
      lanternStreak = lanternHadMiss ? 1 : (lanternStreak + 1);
      var streakMult = Math.min(4, Math.max(1, lanternStreak));
      var baseCoins = res.allLit ? 130 : 30;
      var lanternCoins = baseCoins + (streakMult > 1 ? (streakMult - 1) * 15 : 0);
      var squadPts = (res.allLit ? 25 : 10) * streakMult;
      if (root.LanternData && typeof root.LanternData.addSeasonPoints === 'function') {
        root.LanternData.addSeasonPoints(squadPts, TEAM, lanternStreak);
      }
      updateSeasonPill(true);
      updateStreakUI(true);
      if (menu && typeof menu.addCoins === 'function') {
        menu.addCoins(lanternCoins);
      }
      spawnCoinPopup((streakMult > 1 ? ('🔥 x' + streakMult + ' · ') : '') + '+' + lanternCoins + ' 🪙 · +' + squadPts + ' 🏆');
      if (gameplay && typeof gameplay.addFlyEnergy === 'function') {
        gameplay.addFlyEnergy(60);
      }
      if (res.litCount === 5) {
        syncFlyLockUI();
        showToast('🌸 5 Lanterns Lit! Island flowers bloom & Season 2 Squad Bonus!');
      } else if (res.allLit) {
        syncFlyLockUI();
        showToast('🦋 All 10 Lanterns Glowing! Moths circle the Lantern Tree!');
      }
      updateMissionUI();
      syncSkyProgress();
      if (world && typeof world.setLanternGlow === 'function') {
        world.setLanternGlow(res.ratio);
      }
      setMusicWarmth(res.ratio);
      if (res.allLit && world && typeof world.triggerCelebrationFlash === 'function') {
        world.triggerCelebrationFlash(3.4);
      }
      updateProgressUI(true);
      if (res.allLit) {
        playWinFanfare();
      } else {
        playLanternChime(res.litCount, streakMult);
      }
      if (chars && typeof chars.triggerPlayerFly === 'function') {
        chars.triggerPlayerFly(2.8);
      } else if (chars && typeof chars.triggerPlayerWave === 'function') {
        chars.triggerPlayerWave();
      }
      if (mediaStageEl) {
        mediaStageEl.classList.add('celebrate');
      }

      if (feedbackEl) {
        feedbackEl.className = 'ln-feedback';
        feedbackEl.textContent = '✨ Say it out loud: "' + lantern.clue.say + '"';
        feedbackEl.hidden = false;
      }
      openSpeakingPrompt(lantern);
      activeSpeechText = lantern.clue.say;
      speakLine(lantern.clue.say, true);
      if (okBtn) {
        okBtn.textContent = res.allLit ? 'Celebrate! ✨' : 'Keep Exploring →';
      }
    } else {
      // Zero-shame soft-fail wobble + warm two-tone chime + encouraging hint
      lanternHadMiss = true;
      lanternStreak = 0;
      updateStreakUI(false);
      btnEl.classList.remove('soft-fail');
      void btnEl.offsetWidth;
      btnEl.classList.add('soft-fail');
      playSoftFailChime();
      if (feedbackEl) {
        feedbackEl.className = 'ln-feedback hint';
        feedbackEl.textContent = '💡 Nice try! ' + lantern.clue.hint;
        feedbackEl.hidden = false;
      }
      speakLine(lantern.clue.hint, true);
    }
  }

  var lastBlockedToastMs = 0;
  function openLanternDialog(lantern, bypassStoryCheck) {
    if (!lantern || lantern.lit) return;
    if (menu && menu.isOpen && menu.isOpen()) return;
    // Story progression: Meet the Keeper first, then light Lanterns 1 -> 5 in order!
    if (!bypassStoryCheck) {
      var nowMs = performance.now();
      if (!keeperGreeted) {
        dismissedLanternIdx = lantern.index;
        if (nowMs - lastBlockedToastMs > 3200) {
          lastBlockedToastMs = nowMs;
          showToast('🏮 Meet the Keeper first — follow the glowing trail!');
        }
        return;
      }
      var expected = getNextStoryLantern();
      if (expected && lantern.index !== expected.index) {
        dismissedLanternIdx = lantern.index;
        if (nowMs - lastBlockedToastMs > 3200) {
          lastBlockedToastMs = nowMs;
          showToast('✨ Light ' + expected.name + ' (#' + (expected.index + 1) + ') first — follow the trail!');
        }
        return;
      }
    }
    dialogMode = 'lantern';
    activeLantern = lantern;
    activeLanternSolved = false;
    lanternHadMiss = false;
    pendingLanternIdx = -1;

    if (feedbackEl) {
      feedbackEl.hidden = true;
    }

    // Populate the animated visual clue stage (real 3D WebP scene + flying/animated sprite)
    var media = CLUE_MEDIA[lantern.clue.answer];
    if (mediaStageEl && media) {
      if (mediaBgEl) mediaBgEl.src = media.bg;
      if (mediaActorEl) {
        mediaActorEl.src = media.actor;
        mediaActorEl.alt = lantern.name;
      }
      if (mediaActorWrapEl) {
        mediaActorWrapEl.className = 'ln-media-actor-wrap ' + (media.motion || 'motion-fly');
      }
      if (mediaBadgeEl) {
        mediaBadgeEl.textContent = media.badge || '✨ Magic Clue';
      }
      mediaStageEl.classList.remove('celebrate');
      mediaStageEl.hidden = false;
    } else if (mediaStageEl) {
      mediaStageEl.hidden = true;
    }

    if (choicesEl) {
      choicesEl.innerHTML = '';
      // Fisher-Yates random shuffle every time a clue card opens
      var shuffled = (lantern.clue.options || []).slice();
      for (var s = shuffled.length - 1; s > 0; s--) {
        var rIdx = Math.floor(Math.random() * (s + 1));
        var swap = shuffled[s];
        shuffled[s] = shuffled[rIdx];
        shuffled[rIdx] = swap;
      }
      for (var k = 0; k < shuffled.length; k++) {
        var word = shuffled[k];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ln-choice-btn';

        var optMedia = OPTION_MEDIA[word];
        if (optMedia && optMedia.img) {
          var thumb = document.createElement('img');
          thumb.className = 'ln-choice-thumb';
          thumb.src = optMedia.img;
          thumb.alt = '';
          thumb.decoding = 'async';
          btn.appendChild(thumb);
        } else if (optMedia && optMedia.emoji) {
          var em = document.createElement('span');
          em.className = 'ln-choice-emoji';
          em.setAttribute('aria-hidden', 'true');
          em.textContent = optMedia.emoji;
          btn.appendChild(em);
        }
        var lbl = document.createElement('span');
        lbl.className = 'ln-choice-label';
        lbl.textContent = word;
        btn.appendChild(lbl);

        (function (w, b) {
          b.addEventListener('click', function () {
            handleLanternChoice(lantern, w, b);
          });
        })(word, btn);
        choicesEl.appendChild(btn);
      }
      choicesEl.hidden = false;
    }

    showDialogFrame('🏮 ' + lantern.name, lantern.clue.unit, lantern.clue.clue, 'Later');
    if (chars && chars.keeper && chars.keeper.setTalking) {
      chars.keeper.setTalking(false);
    }
    if (chars && typeof chars.clearPlayerFlyBoost === 'function') {
      chars.clearPlayerFlyBoost();
    }
    speakLine(lantern.clue.clue, false);
  }

  function closeDialog() {
    if (!dialogOpen) return;
    var wasLantern = dialogMode === 'lantern' ? activeLantern : null;
    var wasAllLit = !!(quest && quest.getState().allLit);
    var shouldCelebrate = (dialogMode === 'lantern' && activeLanternSolved && wasAllLit);
    var shouldReset = (dialogMode === 'victory');

    dialogOpen = false;
    document.body.classList.remove('ln-dialog-open');
    if (dialogEl) {
      dialogEl.classList.remove('open');
      dialogEl.setAttribute('aria-hidden', 'true');
    }
    if (lastFocusBeforeDialog && typeof lastFocusBeforeDialog.focus === 'function') {
      try { lastFocusBeforeDialog.focus({ preventScroll: true }); } catch (e) {}
      lastFocusBeforeDialog = null;
    }
    if (chars && chars.keeper && chars.keeper.setTalking) {
      chars.keeper.setTalking(false);
    }
    if (chars && typeof chars.clearPlayerFlyBoost === 'function') {
      chars.clearPlayerFlyBoost();
    }
    if (speakPanelEl) speakPanelEl.hidden = true;
    if (activeRecog) { try { activeRecog.stop(); } catch (e) {} activeRecog = null; }
    stopActiveVoice();

    if (wasLantern && !wasLantern.lit) {
      dismissedLanternIdx = wasLantern.index;
    }
    activeLantern = null;

    if (shouldReset && quest) {
      quest.reset();
      if (world && typeof world.setLanternGlow === 'function') {
        world.setLanternGlow(0);
      }
      setMusicWarmth(0);
      updateProgressUI(true);
      updateMissionUI();
      dismissedLanternIdx = -1;
      pendingLanternIdx = -1;
      return;
    }

    if (shouldCelebrate) {
      openVictoryDialog();
    }
  }

  function speakAgain() {
    playTapSound();
    speakLine(activeSpeechText || KEEPER_LINE, true);
  }

  function walkTowardLantern(lantern) {
    if (!lantern || !walker) return null;
    dismissedLanternIdx = -1;
    pendingLanternIdx = lantern.index;
    var p = walker.getState();
    var dx = p.x - lantern.x;
    var dz = p.z - lantern.z;
    var d = Math.hypot(dx, dz) || 1;
    // Stop 1.35m in front of the lantern post so child faces it naturally
    var stopX = lantern.x + (dx / d) * 1.35;
    var stopZ = lantern.z + (dz / d) * 1.35;
    return walker.walkTo(stopX, stopZ, { fromTap: true });
  }

  // ---------- HUD Button Wiring ----------
  function goToCurrentMission() {
    if (!walker) return;
    if (dialogOpen) closeDialog();
    var tgt = getActiveStoryTarget();
    if (tgt.kind === 'keeper') {
      var kx = BeachMath.KEEPER_POS.x;
      var kz = BeachMath.KEEPER_POS.z;
      walker.walkTo(kx - 1.5, kz + 1.5, { fromTap: true });
    } else if (tgt.kind === 'lantern' && tgt.lantern) {
      var p = walker.getState();
      if (Math.hypot(p.x - tgt.lantern.x, p.z - tgt.lantern.z) <= 2.45) {
        openLanternDialog(tgt.lantern);
      } else {
        walkTowardLantern(tgt.lantern);
      }
    } else if (tgt.kind === 'ring' && tgt.ring) {
      if (!isFlyMode) setFlyMode(true);
      walker.walkTo(tgt.ring.x, tgt.ring.z, { fromTap: true });
    } else {
      openVictoryDialog();
    }
  }

  if (missionBarEl) {
    missionBarEl.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      goToCurrentMission();
    });
  }

  if (progressBtn) {
    progressBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      goToCurrentMission();
    });
  }

  // ---------- Fly Mode Toggle (STRICTLY unlocked only after lighting 5 lanterns!) ----------
  var isFlyMode = false;
  function isFlyUnlocked() {
    return !!(quest && quest.getState().litCount >= 5);
  }

  function syncFlyLockUI() {
    if (!flyBtn) return;
    var unlocked = isFlyUnlocked();
    flyBtn.classList.toggle('locked', !unlocked);
    flyBtn.textContent = unlocked ? '🚀' : '🔒';
    flyBtn.title = unlocked ? 'Fly! (Space / F)' : 'Light all 5 lanterns to unlock Fly Mode!';
    if (!unlocked) {
      flyBtn.classList.remove('flying');
      flyBtn.setAttribute('aria-pressed', 'false');
    }
  }
  syncFlyLockUI();

  function setFlyMode(on) {
    var want = !!on;
    if (want && !isFlyUnlocked()) {
      var lit = quest ? quest.getState().litCount : 0;
      showToast('🔒 Light all 5 lanterns (' + lit + '/5) to unlock Fly Mode!');
      playSoftFailChime();
      return;
    }
    if (want && gameplay && gameplay.getFlyEnergy() < 12) {
      showToast('⚡ Low Fly Energy! Answer a lantern clue or walk on sand to recharge!');
      playSoftFailChime();
      return;
    }
    isFlyMode = want;
    if (walker && typeof walker.setFlying === 'function') {
      walker.setFlying(isFlyMode);
    }
    if (chars && typeof chars.setPlayerFlying === 'function') {
      chars.setPlayerFlying(isFlyMode);
    }
    if (flyBtn) {
      flyBtn.classList.toggle('flying', isFlyMode);
      flyBtn.setAttribute('aria-pressed', isFlyMode ? 'true' : 'false');
    }
    if (isFlyMode) {
      playWhooshSfx();
    } else {
      playTapSound();
    }
  }

  // ---------- Virtual Touch Joystick Wiring (#ln-joy) ----------
  if (joyEl && joyKnobEl) {
    var joyActiveId = null;
    var joyMaxR = 34;
    function updateJoyFromPoint(clientX, clientY) {
      var r = joyEl.getBoundingClientRect();
      var cx = r.left + r.width * 0.5;
      var cy = r.top + r.height * 0.5;
      var dx = clientX - cx;
      var dy = clientY - cy;
      var d = Math.hypot(dx, dy);
      if (d > joyMaxR) {
        dx = (dx / d) * joyMaxR;
        dy = (dy / d) * joyMaxR;
      }
      joyKnobEl.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
      if (walker && typeof walker.setJoystick === 'function') {
        walker.setJoystick(dx / joyMaxR, -dy / joyMaxR);
      }
    }
    function endJoy() {
      joyActiveId = null;
      joyEl.classList.remove('dragging');
      joyKnobEl.style.transform = 'translate(0, 0)';
      if (walker && typeof walker.setJoystick === 'function') {
        walker.setJoystick(0, 0);
      }
    }
    joyEl.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      unlockAudio();
      joyActiveId = e.pointerId;
      joyEl.classList.add('dragging');
      try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
      updateJoyFromPoint(e.clientX, e.clientY);
    });
    joyEl.addEventListener('pointermove', function (e) {
      if (joyActiveId === null || e.pointerId !== joyActiveId) return;
      e.stopPropagation();
      updateJoyFromPoint(e.clientX, e.clientY);
    });
    joyEl.addEventListener('pointerup', endJoy);
    joyEl.addEventListener('pointercancel', endJoy);
  }

  if (flyBtn) {
    flyBtn.addEventListener('click', function () {
      unlockAudio();
      setFlyMode(!isFlyMode);
    });
  }

  function syncActionPadUI() {
    if (runBtn && walker && typeof walker.isSprinting === 'function') {
      var sp = walker.isSprinting();
      runBtn.classList.toggle('active', sp);
      runBtn.setAttribute('aria-pressed', sp ? 'true' : 'false');
    }
    if (crouchBtn && walker && typeof walker.isCrouching === 'function') {
      var cr = walker.isCrouching();
      crouchBtn.classList.toggle('active', cr);
      crouchBtn.setAttribute('aria-pressed', cr ? 'true' : 'false');
    }
  }

  if (runBtn) {
    runBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      if (!walker || typeof walker.setSprinting !== 'function') return;
      if (isFlyMode) setFlyMode(false);
      walker.setSprinting(!walker.isSprinting());
      syncActionPadUI();
    });
  }

  if (jumpBtn) {
    jumpBtn.addEventListener('click', function () {
      unlockAudio();
      if (!walker || typeof walker.triggerJump !== 'function') return;
      if (isFlyMode) setFlyMode(false);
      if (walker.triggerJump()) {
        playTapSound();
      }
      syncActionPadUI();
    });
  }

  if (crouchBtn) {
    crouchBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      if (!walker || typeof walker.setCrouching !== 'function') return;
      if (isFlyMode) setFlyMode(false);
      walker.setCrouching(!walker.isCrouching());
      syncActionPadUI();
    });
  }

  root.addEventListener('keydown', function (e) {
    if (dialogOpen) return;
    if (e.code === 'Space' || e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      unlockAudio();
      setFlyMode(!isFlyMode);
    }
  });

  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      unlockAudio();
      setMuted(!audioState.muted);
      if (!audioState.muted) playTapSound();
    });
  }

  if (fsBtn) {
    fsBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(function () {});
        } else {
          document.exitFullscreen().catch(function () {});
        }
      } catch (e) {}
    });
    document.addEventListener('fullscreenchange', function () {
      var isFs = !!document.fullscreenElement;
      fsBtn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
      onResize();
      setTimeout(onResize, 120);
    });
    document.addEventListener('webkitfullscreenchange', function () {
      onResize();
      setTimeout(onResize, 120);
    });
  }
  root.addEventListener('orientationchange', function () {
    onResize();
    setTimeout(onResize, 160);
  });

  if (listenBtn) {
    listenBtn.addEventListener('click', function () {
      speakAgain();
    });
  }

  if (okBtn) {
    okBtn.addEventListener('click', function () {
      unlockAudio();
      playTapSound();
      closeDialog();
      if (chars && typeof chars.triggerPlayerWave === 'function') {
        chars.triggerPlayerWave();
      }
    });
  }

  // ---------- PUBG / Genshin-Style 360° Orbit Camera + Scroll Zoom + Strict Collision Guard ----------
  var camPos = new T3.Vector3();
  var camLook = new T3.Vector3();
  var desiredCamPos = new T3.Vector3();
  var desiredLook = new T3.Vector3();
  var camFollowYaw = Math.atan2(
    BeachMath.KEEPER_POS.x - BeachMath.START_POS.x,
    BeachMath.KEEPER_POS.z - BeachMath.START_POS.z
  );
  // Heroic adventure-camera framing (camera-systems): player grounded in lower third,
  // Giant Lantern Tree canopy, Keeper, golden sky & teal sea framed cleanly above!
  var camOrbitPitch = 0.20;
  var camOrbitDist = 7.2;
  var camUserOrbitTimer = 0;
  var camMode = 'follow';
  var camInitialized = false;
  var camLookAhead = new T3.Vector3();
  var camShakeOffset = new T3.Vector3();

  // Tiered Game-Feel Engine (game-feel skill): decaying trauma shake + overlapping-safe hit-stop
  var feelState = {
    trauma: 0,
    shakeTime: 0,
    decay: 1.5,
    timeScale: 1.0,
    hitStopId: 0
  };

  function addCameraTrauma(amount) {
    if (comfortSettings.reduceMotion) return;
    feelState.trauma = Math.min(1.0, feelState.trauma + (Number(amount) || 0));
  }

  function triggerHitStop(duration, slow) {
    if (comfortSettings.reduceMotion) return;
    feelState.hitStopId += 1;
    var myId = feelState.hitStopId;
    feelState.timeScale = slow !== undefined ? slow : 0.08;
    setTimeout(function () {
      if (myId === feelState.hitStopId) feelState.timeScale = 1.0;
    }, Math.round((duration || 0.045) * 1000));
  }

  function updateGameFeel(realDt) {
    if (feelState.trauma <= 0 || comfortSettings.reduceMotion) {
      feelState.trauma = 0;
      camShakeOffset.set(0, 0, 0);
      return;
    }
    feelState.trauma = Math.max(0, feelState.trauma - feelState.decay * realDt);
    var shake = feelState.trauma * feelState.trauma;
    feelState.shakeTime += realDt * 28.0;
    // Summed sines at unrelated rates: smooth tactile punch, never per-frame static buzz
    camShakeOffset.set(
      0.24 * shake * Math.sin(feelState.shakeTime * 1.7),
      0.16 * shake * Math.sin(feelState.shakeTime * 2.3),
      0.14 * shake * Math.sin(feelState.shakeTime * 1.1)
    );
  }

  function triggerFeedback(tier) {
    if (tier === 'large') {
      addCameraTrauma(0.55);
      triggerHitStop(0.065, 0.12);
    } else if (tier === 'medium') {
      addCameraTrauma(0.28);
      triggerHitStop(0.042, 0.18);
    } else {
      addCameraTrauma(0.11);
    }
  }

  // Drag-to-Orbit (mouse or touch drag > 10px) + Mouse Wheel Zoom
  var orbitDrag = null;
  if (canvas) {
    canvas.addEventListener('pointerdown', function (e) {
      if (dialogOpen || (menu && menu.isOpen && menu.isOpen())) return;
      if (e.button !== undefined && e.button !== 0 && e.button !== 2 && e.pointerType === 'mouse') return;
      orbitDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
    });
    root.addEventListener('pointermove', function (e) {
      if (!orbitDrag) return;
      if (orbitDrag.id !== undefined && e.pointerId !== undefined && orbitDrag.id !== e.pointerId) return;
      var dx = e.clientX - orbitDrag.x;
      var dy = e.clientY - orbitDrag.y;
      if (!orbitDrag.active && Math.hypot(dx, dy) > 10) {
        orbitDrag.active = true;
      }
      if (orbitDrag.active) {
        orbitDrag.x = e.clientX;
        orbitDrag.y = e.clientY;
        camFollowYaw -= dx * 0.0068;
        camOrbitPitch = Math.max(0.14, Math.min(0.82, camOrbitPitch + dy * 0.0052));
        camUserOrbitTimer = 3.2;
      }
    });
    root.addEventListener('pointerup', function (e) {
      if (!orbitDrag) return;
      if (orbitDrag.id !== undefined && e.pointerId !== undefined && orbitDrag.id !== e.pointerId) return;
      orbitDrag = null;
    });
    root.addEventListener('pointercancel', function () {
      orbitDrag = null;
    });
    canvas.addEventListener('wheel', function (e) {
      if (dialogOpen || (menu && menu.isOpen && menu.isOpen())) return;
      camOrbitDist = Math.max(3.0, Math.min(9.5, camOrbitDist + e.deltaY * 0.0032));
    }, { passive: true });
  }

  function shortestAngleDiff(from, to) {
    var d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function enforceCameraSafety(pos) {
    var obs = (BeachMath.OBSTACLES || []).concat(
      (root.LanternExpansion && root.LanternExpansion.LANDMARK_COLLIDERS) || []
    );
    // Two passes ensure camera stays outside rocks, lighthouse, Story Hut & Lookout Tower!
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i];
        var minDist = o.r + 1.35;
        var dx = pos.x - o.x;
        var dz = pos.z - o.z;
        var dist = Math.hypot(dx, dz);
        if (dist < minDist) {
          if (dist < 0.001) {
            dx = 0;
            dz = 1;
            dist = 1;
          }
          pos.x = o.x + (dx / dist) * minDist;
          pos.z = o.z + (dz / dist) * minDist;
        }
      }
    }
    var groundY = BeachMath.heightAt(pos.x, pos.z);
    var minY = Math.max(groundY, 0) + 1.45;
    if (pos.y < minY) pos.y = minY;
  }

  function getMinObstacleMargin(pos) {
    var obs = BeachMath.OBSTACLES || [];
    var minMargin = Infinity;
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i];
      var m = Math.hypot(pos.x - o.x, pos.z - o.z) - o.r;
      if (m < minMargin) minMargin = m;
    }
    return minMargin;
  }

  function computeDesiredCamera(pState, dt) {
    var px = pState.x;
    var py = pState.y;
    var pz = pState.z;
    var kx = BeachMath.KEEPER_POS.x;
    var kz = BeachMath.KEEPER_POS.z;
    var ky = BeachMath.heightAt(kx, kz);

    if (dialogOpen) {
      camMode = dialogMode === 'lantern' ? 'lantern' : 'dialog';
      var focusX = (dialogMode === 'lantern' && activeLantern) ? activeLantern.x : kx;
      var focusZ = (dialogMode === 'lantern' && activeLantern) ? activeLantern.z : kz;
      var focusY = (dialogMode === 'lantern' && activeLantern) ? activeLantern.y : ky;

      var mx = (px + focusX) * 0.5;
      var mz = (pz + focusZ) * 0.5;
      var my = (py + focusY) * 0.5;

      var vx = focusX - px;
      var vz = focusZ - pz;
      var vlen = Math.hypot(vx, vz) || 1;
      vx /= vlen;
      vz /= vlen;

      // Portrait viewports narrow horizontal FOV, so pull back gracefully to frame both subjects
      var aspectBoost = camera.aspect < 1.0
        ? Math.min(1.65, 1.0 / Math.max(camera.aspect, 0.52))
        : 1.0;
      var dialogDist = (dialogMode === 'lantern' ? 4.15 : 3.85) * aspectBoost;

      // Two perpendicular camera sides; choose the side with better clearance
      var candA = { x: mx - vz * dialogDist - vx * 0.55, z: mz + vx * dialogDist - vz * 0.55 };
      var candB = { x: mx + vz * dialogDist - vx * 0.55, z: mz - vx * dialogDist - vz * 0.55 };

      var scoreA = getMinObstacleMargin(candA) - (candA.z > BeachMath.shorelineZ(candA.x) + 1.0 ? 2.5 : 0);
      var scoreB = getMinObstacleMargin(candB) - (candB.z > BeachMath.shorelineZ(candB.x) + 1.0 ? 2.5 : 0);
      var pick = scoreB >= scoreA ? candB : candA;

      var pickGround = Math.max(BeachMath.heightAt(pick.x, pick.z), 0);
      desiredCamPos.set(pick.x, Math.max(my + 1.95, pickGround + 1.6), pick.z);
      // Slight downward look bias keeps child & lantern/Keeper clearly visible above bottom bubble
      desiredLook.set(mx, my + 0.96, mz);
    } else {
      camMode = (orbitDrag && orbitDrag.active) ? 'orbit' : 'follow';
      if (camUserOrbitTimer > 0) {
        camUserOrbitTimer = Math.max(0, camUserOrbitTimer - dt);
      }
      // Gently align behind heading ONLY when moving mostly forward (never whip 180° when pressing S or orbiting!)
      if ((pState.walking || pState.running || pState.flying) && camUserOrbitTimer <= 0) {
        var headingDiff = shortestAngleDiff(camFollowYaw, pState.yaw);
        if (Math.abs(headingDiff) < 1.85) {
          var yawLag = 1 - Math.exp(-1.15 * dt);
          camFollowYaw += headingDiff * yawLag;
        }
      }

      var fx = Math.sin(camFollowYaw);
      var fz = Math.cos(camFollowYaw);
      var rx = -fz;
      var rz = fx;

      var aspectDist = camera.aspect < 0.85 ? camOrbitDist * 1.18 : camOrbitDist;
      var horizDist = aspectDist * Math.cos(camOrbitPitch);
      var vertOff = Math.max(1.30, aspectDist * Math.sin(camOrbitPitch) + 0.82);
      var sideBias = -0.22;
      var cx = px - fx * horizDist + rx * sideBias;
      var cz = pz - fz * horizDist + rz * sideBias;
      var camGround = Math.max(BeachMath.heightAt(cx, cz), 0);
      var cy = Math.max(py + vertOff, camGround + 1.45);

      // Eased velocity look-ahead (camera-systems Pattern 3): leads travel without whipping
      var moveFactor = (pState.walking || pState.running || pState.flying) ? Math.min(1.0, (pState.speed || 0) / 5.5) : 0;
      var targetLeadX = Math.sin(pState.yaw || 0) * moveFactor * 1.35;
      var targetLeadZ = Math.cos(pState.yaw || 0) * moveFactor * 1.35;
      var leadAlpha = 1 - Math.exp(-3.4 * dt);
      camLookAhead.x += (targetLeadX - camLookAhead.x) * leadAlpha;
      camLookAhead.z += (targetLeadZ - camLookAhead.z) * leadAlpha;

      desiredCamPos.set(cx, cy, cz);
      // Look slightly higher ahead so the Giant Lantern Tree canopy & Keeper shine above the player
      desiredLook.set(px + fx * 3.8 + camLookAhead.x, py + 2.45, pz + fz * 3.8 + camLookAhead.z);
    }

    enforceCameraSafety(desiredCamPos);
  }

  // Phase 5 #18: 3-second Cinematic Reveals (start pull-back, horizon map reveal, finale) — tap to skip!
  var cinematic = { active: false, mode: '', age: 0, dur: 3.0 };

  function startCinematic(mode) {
    if (comfortSettings.reduceMotion) return;
    cinematic.active = true;
    cinematic.mode = mode || 'intro';
    cinematic.age = 0;
    cinematic.dur = 3.0;
    if (cinematicSkipBtn) cinematicSkipBtn.hidden = false;
  }

  function stopCinematic() {
    if (!cinematic.active) return;
    cinematic.active = false;
    if (cinematicSkipBtn) cinematicSkipBtn.hidden = true;
  }

  if (cinematicSkipBtn) {
    cinematicSkipBtn.addEventListener('click', function () {
      playTapSound();
      stopCinematic();
    });
  }
  canvas.addEventListener('pointerdown', function () {
    if (cinematic.active) stopCinematic();
  });

  function updateCamera(pState, dt, snap) {
    if (cinematic.active) {
      cinematic.age += dt;
      var u = Math.min(1, cinematic.age / cinematic.dur);
      var ease = u * u * (3 - 2 * u);
      var treeTopY = BeachMath.heightAt(0, 0) + 6.4;
      var hz = skyFX && skyFX.getHorizonFocusPos ? skyFX.getHorizonFocusPos() : { x: -88, y: 4.5, z: 0 };
      if (cinematic.mode === 'horizon') {
        desiredCamPos.set(pState.x - 2 + ease * 4, pState.y + 4.2 + ease * 2.5, pState.z - 5.5);
        desiredLook.set(hz.x, hz.y, hz.z);
      } else {
        // Heroic Beach -> Giant Lantern Tree sweep
        desiredCamPos.set(pState.x - 2.2 - ease * 3.5, pState.y + 2.6 + ease * 3.4, pState.z + 6.5 - ease * 2.0);
        desiredLook.set(0, treeTopY * (0.65 + ease * 0.35), 0);
      }
      camPos.lerp(desiredCamPos, 1 - Math.exp(-3.6 * dt));
      camLook.lerp(desiredLook, 1 - Math.exp(-3.8 * dt));
      camera.position.copy(camPos).add(camShakeOffset);
      camera.lookAt(camLook);
      if (u >= 1) stopCinematic();
      return;
    }
    computeDesiredCamera(pState, dt);
    if (snap || !camInitialized) {
      camPos.copy(desiredCamPos);
      camLook.copy(desiredLook);
      camInitialized = true;
    } else {
      var posAlpha = 1 - Math.exp(-(dialogOpen ? 3.8 : 4.6) * dt);
      var lookAlpha = 1 - Math.exp(-(dialogOpen ? 4.6 : 5.8) * dt);
      camPos.lerp(desiredCamPos, posAlpha);
      camLook.lerp(desiredLook, lookAlpha);
    }
    // Strict post-lerp collision guard EVERY frame, then apply visual-only shake offset
    enforceCameraSafety(camPos);
    camera.position.copy(camPos).add(camShakeOffset);
    camera.lookAt(camLook);
  }

  // ---------- Verification Hook (window.__LANTERN) ----------
  var lanternApi = {
    ready: false,
    renderer: renderer,
    scene: scene,
    camera: camera,
    BeachMath: BeachMath,
    walkTo: function (x, z) {
      if (!walker) return null;
      return walker.walkTo(x, z, { fromTap: false });
    },
    getState: function () {
      var pState = walker ? walker.getState() : {
        x: BeachMath.START_POS.x,
        y: BeachMath.heightAt(BeachMath.START_POS.x, BeachMath.START_POS.z),
        z: BeachMath.START_POS.z,
        yaw: 0,
        speed: 0,
        walking: false,
        pose: 'idle',
        target: null
      };
      var kx = BeachMath.KEEPER_POS.x;
      var kz = BeachMath.KEEPER_POS.z;
      var ky = BeachMath.heightAt(kx, kz);
      var distToKeeper = Math.hypot(pState.x - kx, pState.z - kz);
      var lanternVec = (chars && chars.keeper && chars.keeper.lanternPos)
        ? chars.keeper.lanternPos()
        : null;
      var camGroundY = BeachMath.heightAt(camera.position.x, camera.position.z);

      return {
        ready: lanternApi.ready,
        isGirl: IS_GIRL,
        team: TEAM,
        isKeeperStandIn: !!(chars && chars.isKeeperStandIn),
        player: pState,
        keeper: {
          x: kx,
          y: ky,
          z: kz,
          distToPlayer: distToKeeper,
          waved: keeperWaved,
          greeted: keeperGreeted,
          isTalking: !!(chars && chars.keeper && chars.keeper.isTalking),
          lanternPos: lanternVec ? { x: lanternVec.x, y: lanternVec.y, z: lanternVec.z } : null
        },
        camera: {
          x: camera.position.x,
          y: camera.position.y,
          z: camera.position.z,
          groundHeight: camGroundY,
          clearance: camera.position.y - camGroundY,
          minObstacleMargin: getMinObstacleMargin(camera.position),
          mode: camMode
        },
        dialogOpen: dialogOpen,
        dialogMode: dialogMode,
        dialogLine: activeSpeechText,
        quest: quest ? quest.getState() : null,
        muted: audioState.muted,
        audioUnlocked: audioState.unlocked,
        lowQuality: lowQuality,
        footprintsActive: walker ? walker.getFootprintCount() : 0,
        footprintsTotal: walker ? walker.getTotalFootprints() : 0,
        stepSoundCount: audioState.stepCount,
        tapSoundCount: audioState.tapCount
      };
    },
    getQuestState: function () {
      return quest ? quest.getState() : null;
    },
    walkToLantern: function (idx) {
      if (!quest || !quest.lanterns[idx]) return null;
      return walkTowardLantern(quest.lanterns[idx]);
    },
    openLanternForTest: function (idx) {
      if (!quest || !quest.lanterns[idx]) return false;
      openLanternDialog(quest.lanterns[idx], true);
      return true;
    },
    lightLanternForTest: function (idx) {
      if (!quest || !quest.lanterns[idx]) return null;
      var res = quest.lightLantern(idx);
      if (world && typeof world.setLanternGlow === 'function') {
        world.setLanternGlow(res.ratio);
      }
      setMusicWarmth(res.ratio);
      if (res.allLit && world && typeof world.triggerCelebrationFlash === 'function') {
        world.triggerCelebrationFlash(3.4);
      }
      syncFlyLockUI();
      updateProgressUI(false);
  updateMissionUI();
      return res;
    },
    triggerCelebrationForTest: function () {
      if (quest && typeof quest.triggerFireworks === 'function') {
        quest.triggerFireworks();
      }
      if (world && typeof world.triggerCelebrationFlash === 'function') {
        world.triggerCelebrationFlash(3.4);
      }
      return true;
    },
    triggerMapFinaleForTest: function () {
      triggerMapFinale();
      return true;
    },
    getStats: function () {
      var renderInfo = (renderer && renderer.info && renderer.info.render) || { calls: 0, triangles: 0 };
      var memInfo = (renderer && renderer.info && renderer.info.memory) || { geometries: 0, textures: 0 };
      return {
        drawCalls: renderInfo.calls,
        triangles: renderInfo.triangles,
        geometries: memInfo.geometries,
        textures: memInfo.textures,
        fps: Math.round(currentFps),
        pixelRatio: renderer.getPixelRatio(),
        lowQuality: lowQuality,
        footprintsActive: walker ? walker.getFootprintCount() : 0,
        footprintsTotal: walker ? walker.getTotalFootprints() : 0,
        stepSoundCount: audioState.stepCount,
        tapSoundCount: audioState.tapCount
      };
    },
    getFootprintCount: function () {
      return walker ? walker.getFootprintCount() : 0;
    },
    closeDialog: closeDialog,
    isDialogOpen: function () {
      return dialogOpen;
    },
    setFlying: setFlyMode,
    isFlying: function () {
      return isFlyMode;
    },
    speakAgain: speakAgain
  };
  root.__LANTERN = lanternApi;

  // ---------- Load Characters & Start Main Loop ----------
  var startClock = performance.now();
  var lastTime = startClock;
  var elapsed = 0;

  var charCallbacks = {
    onKeeperWave: function () {
      keeperWaved = true;
    },
    onKeeperGreet: function () {
      if (menu && menu.isOpen && menu.isOpen()) return;
      if (dialogOpen) return;
      // Only auto-open the Keeper greeting on Step 1 (first visit) or Victory (all 5 lit)!
      if (!keeperGreeted) {
        keeperGreeted = true;
        openDialog();
      } else if (quest && quest.getState().allLit) {
        openVictoryDialog();
      }
    }
  };

  function animate(now) {
    root.requestAnimationFrame(animate);
    var rawDt = (now - lastTime) * 0.001;
    lastTime = now;
    if (rawDt <= 0) rawDt = 1 / 60;

    // FPS tracking & 5-second low-FPS quality fallback (< 20 FPS)
    if (rawDt < 0.25) {
      var instFps = 1 / rawDt;
      currentFps = currentFps * 0.9 + instFps * 0.1;
      if (elapsed > 2.0) {
        if (currentFps < 26) {
          lowFpsSeconds += rawDt;
          if (lowFpsSeconds >= 2.5 && !lowQuality) {
            lowQuality = true;
            renderer.setPixelRatio(1);
            if (renderer.shadowMap) renderer.shadowMap.enabled = false;
            if (world && typeof world.setLowQuality === 'function') {
              world.setLowQuality(true);
            }
          }
        } else {
          lowFpsSeconds = 0;
        }
      }
    }

    var realDt = Math.min(rawDt, 0.05);
    updateGameFeel(realDt);
    var dt = realDt * feelState.timeScale;
    elapsed += dt;

    if (world && typeof world.update === 'function') {
      world.update(dt, elapsed);
    }

    if (quest && typeof quest.update === 'function') {
      quest.update(dt, elapsed);
    }

    if (expansion && typeof expansion.update === 'function') {
      expansion.update(dt, elapsed);
    }

    if (walker) {
      walker.update(dt, elapsed);
      var pState = walker.getState();
      var storyTarget = getActiveStoryTarget();

      if (skyFX && typeof skyFX.update === 'function') {
        var fxDt = comfortSettings.reduceMotion ? dt * 0.3 : dt;
        skyFX.update(fxDt, comfortSettings.reduceMotion ? elapsed * 0.3 : elapsed, quest ? quest.lanterns : null, pState, storyTarget);
      }

      if (ch1Stops && typeof ch1Stops.update === 'function') {
        ch1Stops.update(dt, elapsed, pState);
      }

      if (gameplay && typeof gameplay.update === 'function') {
        gameplay.update(dt, elapsed, pState, storyTarget, isFlyMode, {
          onEnergyEmpty: function () {
            if (isFlyMode) {
              setFlyMode(false);
              showToast('⚡ Out of Fly Energy! Walk on sand or answer a clue to recharge!');
            }
          },
          onRingCollected: function (info) {
            playLanternChime();
            var bonus = info.allRings ? 75 : 15;
            if (menu && typeof menu.addCoins === 'function') {
              menu.addCoins(bonus);
            }
            if (ringsTextEl) {
              ringsTextEl.textContent = info.collected + ' / ' + info.total;
            }
            showToast(info.allRings
              ? '🏆 All 6 Sky Rings! +75 🪙 Sky Ace Bonus!'
              : '💍 Sky Ring ' + info.collected + '/' + info.total + '! +15 🪙 & +25% ⚡');
            updateMissionUI();
          }
        });
        if (energyFillEl) {
          var pct = Math.round(gameplay.getFlyEnergy());
          energyFillEl.style.width = pct + '%';
          if (energyPillEl) energyPillEl.classList.toggle('low', pct < 22);
        }
      }

      if (chars && typeof chars.update === 'function') {
        chars.update(dt, elapsed, pState, charCallbacks);
      }

      // Live 2D Minimap + Contextual Prompt (Treasure Dig / Chapter 1 Map-Piece Stops / Story Campfire)
      drawMinimap(pState);
      var ch1OpenNow = !!document.getElementById('ch1-modal-backdrop');
      if (contextBtn && !dialogOpen && !ch1OpenNow && !(menu && menu.isOpen && menu.isOpen())) {
        var nearTreasure = expansion ? expansion.getNearestUndug(pState.x, pState.z, 1.9) : null;
        var nearStop = ch1Stops ? ch1Stops.getNearestStop(pState.x, pState.z, 2.55) : null;
        var campDist = expansion ? Math.hypot(pState.x - expansion.campPos.x, pState.z - expansion.campPos.z) : 99;
        if (nearTreasure) {
          activeContextAction = { kind: 'treasure', treasure: nearTreasure };
          contextBtn.textContent = '⛏️ Dig ' + nearTreasure.name + ' (+40 🪙)';
          contextBtn.hidden = false;
        } else if (nearStop && (nearStop.stopNum !== 5 || keeperGreeted)) {
          activeContextAction = { kind: 'ch1stop', stop: nearStop };
          var doneTag = ch1Stops.isStopDone(nearStop.stopNum) ? ' ✓' : '';
          contextBtn.textContent = '🗺️ Map Piece ' + nearStop.stopNum + ' · ' + nearStop.icon + ' ' + nearStop.name + doneTag;
          contextBtn.hidden = false;
        } else if (campDist < 2.3) {
          activeContextAction = { kind: 'camp' };
          contextBtn.textContent = '📖 Read Campfire Story Book';
          contextBtn.hidden = false;
        } else {
          activeContextAction = null;
          contextBtn.hidden = true;
        }
      } else if (contextBtn) {
        contextBtn.hidden = true;
      }

      // Check lantern proximity ONLY when Keeper has been met (prevents Step 1 Driftwood interruption!)
      var menuOpenNow = !!(menu && menu.isOpen && menu.isOpen());
      if (quest && keeperGreeted && !dialogOpen && !menuOpenNow) {
        if (dismissedLanternIdx >= 0) {
          var dimL = quest.lanterns[dismissedLanternIdx];
          if (!dimL || dimL.lit || Math.hypot(pState.x - dimL.x, pState.z - dimL.z) > 3.1) {
            dismissedLanternIdx = -1;
          }
        }
        var proxDist = pendingLanternIdx >= 0 ? 2.45 : 2.1;
        var nearL = quest.checkProximity(pState.x, pState.z, proxDist);
        if (nearL && nearL.index !== dismissedLanternIdx) {
          if (pendingLanternIdx < 0 || pendingLanternIdx === nearL.index || !pState.walking) {
            openLanternDialog(nearL);
          }
        }
      }

      updateCamera(pState, dt, false);
      if (quest && typeof quest.updateCameraOcclusion === 'function') {
        quest.updateCameraOcclusion(camera.position, pState, dt, ch1Stops ? ch1Stops.stops : null);
      }
    }

    renderer.render(scene, camera);
  }

  // Initial snap camera before characters resolve so first frame is never clipped
  updateCamera({
    x: BeachMath.START_POS.x,
    y: BeachMath.heightAt(BeachMath.START_POS.x, BeachMath.START_POS.z),
    z: BeachMath.START_POS.z,
    yaw: camFollowYaw,
    walking: false
  }, 0.016, true);

  LanternCharacters.createCharacters(scene, BeachMath, {
    isGirl: IS_GIRL,
    team: TEAM,
    keeperGlb: WANT_KEEPER_GLB
  }).then(function (loadedChars) {
    chars = loadedChars;
    if (standInEl) {
      standInEl.hidden = !chars.isKeeperStandIn;
    }

    walker = LanternWalk.createWalkController({
      scene: scene,
      camera: camera,
      domElement: canvas,
      BeachMath: BeachMath,
      world: world,
      player: chars.player,
      audio: audioApi,
      isInputBlocked: function () {
        return dialogOpen || !!document.getElementById('ch1-modal-backdrop') || !!(spelling && spelling.isOpen && spelling.isOpen()) || !!(plaza && plaza.isOpen && plaza.isOpen()) || !!(menu && menu.isOpen && menu.isOpen());
      },
      onTapRay: function (raycaster) {
        if (!quest || dialogOpen) return false;
        var hitL = quest.findLanternByRay(raycaster);
        if (!hitL) {
          pendingLanternIdx = -1;
          return false;
        }
        var p = walker ? walker.getState() : null;
        if (!hitL.lit && p && Math.hypot(p.x - hitL.x, p.z - hitL.z) <= 2.75) {
          playTapSound();
          openLanternDialog(hitL);
          return true;
        }
        if (!hitL.lit) {
          walkTowardLantern(hitL);
          return true;
        }
        // Tapping an already-lit lantern gives a cheerful chime & wave!
        playLanternChime();
        if (chars && typeof chars.triggerPlayerWave === 'function') {
          chars.triggerPlayerWave();
        }
        return true;
      }
    });

    updateCamera(walker.getState(), 0.016, true);

    // Initialize Main Menu, Avatars & Adventure Shop (live 3D sync!)
    if (root.LanternMenu && typeof root.LanternMenu.createMenu === 'function') {
      menu = root.LanternMenu.createMenu({
        isGirl: IS_GIRL,
        team: TEAM,
        grade: GRADE,
        onTapSound: function () { unlockAudio(); playTapSound(); },
        onBuySound: function () { unlockAudio(); playLanternChime(); },
        onSpeak: function (txt) { speakLine(txt, true); },
        onStoryComplete: function () {
          spawnCoinPopup('+20 🪙 Story Reader!');
          showToast('📖 Story Complete! +20 🪙 earned!');
        },
        onMenuOpen: function () { if (dialogOpen) closeDialog(); },
        getProgressText: function () {
          var qs = quest ? quest.getState() : { litCount: 0, total: 5 };
          return qs.litCount + ' / ' + qs.total + ' Lanterns Glowing';
        },
        onAppearanceChange: function (ap) {
          if (chars && typeof chars.setPlayerAppearance === 'function') {
            chars.setPlayerAppearance(ap);
          }
        },
        onGearChange: function (gear) {
          if (chars && typeof chars.setPlayerGear === 'function') {
            chars.setPlayerGear(gear);
          }
        }
      });
      // Apply saved avatar + gear to 3D explorer immediately
      menu.applyTo3D();
      // Show Main Menu on launch unless ?skipMenu=1 is passed
      if (Q.get('finale') === '1') {
        setTimeout(triggerMapFinale, 600);
      } else if (Q.get('story') && storyFigure) {
        var stNum = parseInt(Q.get('story'), 10) || 1;
        setTimeout(function () { storyFigure.playForStop(stNum); }, 450);
      } else if (Q.get('spell') && spelling) {
        var spNum = parseInt(Q.get('spell'), 10) || 1;
        setTimeout(function () {
          spelling.openForStop(spNum, 'Stop ' + spNum, function () {
            if (ch1Stops) ch1Stops.openStop(spNum);
          });
        }, 450);
      } else if (Q.get('plaza') && plaza) {
        var pzTab = Q.get('plaza');
        setTimeout(function () { plaza.open(pzTab); }, 350);
      } else if (Q.get('reveal') === '1') {
        setTimeout(function () { startCinematic('intro'); }, 350);
      } else if (Q.get('skipMenu') !== '1') {
        menu.open('play');
      }
      lanternApi.openMenu = function (tab) { if (menu) menu.open(tab); };
      lanternApi.closeMenu = function () { if (menu) menu.close(); };
      lanternApi.openSpelling = function (stopNum) {
        if (spelling) spelling.openForStop(stopNum || 1, 'Stop ' + (stopNum || 1));
      };
      lanternApi.openStoryFigure = function (stopNum) {
        if (storyFigure) storyFigure.playForStop(stopNum || 1);
      };
      lanternApi.openPlaza = function (tab) {
        if (plaza) plaza.open(tab || 'homework');
      };
      lanternApi.openDialog = openDialog;
      lanternApi.openLanternDialog = openLanternDialog;
      lanternApi.startCinematic = startCinematic;
      syncSkyProgress();
    }

    // Wire Comfort & Accessibility Settings (Volume, Music On/Off, Reduce Motion, Bigger Text)
    if (setVolEl) {
      setVolEl.addEventListener('input', function () {
        var v = Math.max(0, Math.min(100, parseInt(setVolEl.value, 10) || 0));
        comfortSettings.volume = v / 100;
        if (setVolValEl) setVolValEl.textContent = v + '%';
        if (audioState.waves) audioState.waves.volume = 0.055 * comfortSettings.volume;
        setMusicWarmth(audioState.musicWarmth || 0);
      });
    }
    if (setMusicEl) {
      setMusicEl.addEventListener('click', function () {
        playTapSound();
        comfortSettings.musicOn = !comfortSettings.musicOn;
        setMusicEl.classList.toggle('active', comfortSettings.musicOn);
        setMusicEl.setAttribute('aria-pressed', comfortSettings.musicOn ? 'true' : 'false');
        setMusicEl.textContent = comfortSettings.musicOn ? '🎵 Music: On' : '🎵 Music: Off';
        if (audioState.music) {
          try {
            if (!comfortSettings.musicOn) audioState.music.pause();
            else if (audioState.unlocked && !audioState.muted) audioState.music.play().catch(function () {});
          } catch (e) {}
        }
        setMusicWarmth(audioState.musicWarmth || 0);
      });
    }
    if (setMotionEl) {
      setMotionEl.addEventListener('click', function () {
        playTapSound();
        comfortSettings.reduceMotion = !comfortSettings.reduceMotion;
        document.body.classList.toggle('ln-reduce-motion', comfortSettings.reduceMotion);
        setMotionEl.classList.toggle('active', comfortSettings.reduceMotion);
        setMotionEl.setAttribute('aria-pressed', comfortSettings.reduceMotion ? 'true' : 'false');
        if (comfortSettings.reduceMotion) stopCinematic();
      });
    }
    if (setBigTextEl) {
      setBigTextEl.addEventListener('click', function () {
        playTapSound();
        comfortSettings.bigText = !comfortSettings.bigText;
        document.body.classList.toggle('ln-big-text', comfortSettings.bigText);
        setBigTextEl.classList.toggle('active', comfortSettings.bigText);
        setBigTextEl.setAttribute('aria-pressed', comfortSettings.bigText ? 'true' : 'false');
      });
    }

    lanternApi.ready = true;
    setLoadProgress(100, 'Ready!');
    clearTimeout(slowLoadTimer);

    if (loadEl) loadEl.classList.add('hidden');
    renderer.render(scene, camera);
    lastTime = performance.now();
    root.requestAnimationFrame(animate);
  }).catch(function () {
    if (loadSub) loadSub.textContent = 'Could not load characters.';
    showWebGLFallback('characters-load-failed');
  });
})(window);
