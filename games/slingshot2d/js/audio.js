/* ============================================================================
   LANTERN SLINGSHOT PRO — V8 STUDIO POLYPHONIC FOLEY & LYRIA MUSIC ENGINE
   - Instant AudioContext unlock on first pointer/touch/key gesture
   - Master compressor + warm gain staging so every SFX pops clearly on laptops
     and smartboards (zero whisper-quiet sounds, zero clipping!)
   - Real platform MP3s (Lyria theme, coin pop, fanfare) + layered Web Audio
     rubber creak, elastic twang, hero battle-cry, wood crack, glass shatter,
     stone crumble, TNT explosion, cartoon boing, and Imp panic squeak!
   ============================================================================ */
(function (root) {
  'use strict';

  var ctx = null;
  var master = null;
  var bgm = null;
  var musicOn = false;
  var userMutedMusic = false;
  var unlocked = false;
  var lastStretchTime = 0;
  var lastHitTime = 0;
  var lastSqueakTime = 0;

  var mp3Pool = {
    coin: '../../assets/store/sounds/coin_give.mp3',
    tap:  '../../assets/store/sounds/box_tap.mp3',
    epic: '../../assets/store/sounds/box_open_epic.mp3',
    win:  '../../season2/audio/music/lf_reveal_sting.mp3',
    bgm:  '../../season2/audio/music/lf_theme_loop.mp3'
  };

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;
      master = ctx.createGain();
      master.gain.value = 0.92;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  var mp3Cache = {};
  function playMp3(key, vol, rate) {
    try {
      var src = mp3Pool[key];
      if (!src) return;
      if (!mp3Cache[key]) {
        var base = new Audio(src);
        base.preload = 'auto';
        mp3Cache[key] = base;
      }
      var a = mp3Cache[key].cloneNode();
      a.volume = Math.min(1, Math.max(0, vol || 0.55));
      if (rate && a.playbackRate !== undefined) a.playbackRate = rate;
      a.play().catch(function () {});
    } catch (e) {}
  }

  function unlockAudio() {
    var c = ensure();
    if (c) {
      try {
        // Silent 1-sample unlock burst for Chrome / Safari / WebView
        var buf = c.createBuffer(1, 1, c.sampleRate);
        var src = c.createBufferSource();
        src.buffer = buf;
        src.connect(c.destination);
        src.start(0);
      } catch (e) {}
    }
    if (!unlocked) {
      unlocked = true;
      if (!userMutedMusic && !musicOn) {
        startMusicSilentFail();
      }
    }
  }

  function startMusicSilentFail() {
    if (!bgm) {
      bgm = new Audio(mp3Pool.bgm);
      bgm.loop = true;
      bgm.volume = 0.22;
    }
    bgm.play().then(function () {
      musicOn = true;
      var btn = document.getElementById('btn-music');
      if (btn) btn.classList.add('on');
    }).catch(function () {});
  }

  // Unlock automatically on the VERY FIRST user gesture anywhere on the page!
  ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach(function (ev) {
    root.addEventListener(ev, unlockAudio, { capture: true, passive: true });
  });

  function chord(freqs, dur, type, vol, stagger) {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var st = stagger || 0.04;
    var d = dur || 0.32;
    freqs.forEach(function (f, i) {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(f, now + i * st);
      g.gain.setValueAtTime(0.0001, now + i * st);
      g.gain.linearRampToValueAtTime(vol || 0.22, now + i * st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * st + d);
      o.connect(g); g.connect(master);
      o.start(now + i * st);
      o.stop(now + i * st + d + 0.05);
    });
  }

  function noiseBurst(dur, filterFreq, filterType, vol, q, endFreq) {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.36));
    }
    var src = c.createBufferSource();
    src.buffer = buf;
    var flt = c.createBiquadFilter();
    flt.type = filterType || 'bandpass';
    flt.frequency.setValueAtTime(filterFreq || 900, now);
    if (endFreq) flt.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    if (q) flt.Q.value = q;
    var g = c.createGain();
    g.gain.setValueAtTime(vol || 0.34, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(now);
  }

  /* ---- Slingshot Rubber Band Creak & Stretch ---- */
  function stretch(ratio) {
    var nowMs = performance.now();
    if (nowMs - lastStretchTime < 85) return;
    lastStretchTime = nowMs;
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var base = 135 + ratio * 210;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(base, now);
    o.frequency.linearRampToValueAtTime(base * 1.18, now + 0.065);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.09);
  }

  /* ---- Elastic Slingshot TWANG + Whoosh + Cartoon Hero "WHEEE!" ---- */
  function launch() {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;

    // 1. Snappy rubber band TWANG
    var o1 = c.createOscillator();
    var g1 = c.createGain();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(125, now);
    o1.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    o1.frequency.exponentialRampToValueAtTime(190, now + 0.30);
    g1.gain.setValueAtTime(0.36, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    o1.connect(g1); g1.connect(master);
    o1.start(now); o1.stop(now + 0.34);

    // 2. Crisp air whoosh
    noiseBurst(0.24, 600, 'bandpass', 0.28, 1.2, 2400);

    // 3. Playful excited hero "WHEEE!" upward chirp
    var o2 = c.createOscillator();
    var g2 = c.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(420, now + 0.05);
    o2.frequency.exponentialRampToValueAtTime(860, now + 0.24);
    o2.frequency.exponentialRampToValueAtTime(680, now + 0.38);
    g2.gain.setValueAtTime(0.001, now + 0.05);
    g2.gain.linearRampToValueAtTime(0.22, now + 0.11);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
    o2.connect(g2); g2.connect(master);
    o2.start(now + 0.05); o2.stop(now + 0.42);
  }

  /* ---- Cute Hop Sound When Next Kid Leaps Into Slingshot ---- */
  function hop() {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(260, now);
    o.frequency.exponentialRampToValueAtTime(640, now + 0.15);
    g.gain.setValueAtTime(0.20, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.20);
  }

  /* ---- Signature Mid-Air Superpower Audio ---- */
  function power(heroId) {
    var c = ensure();
    if (!c || !master) return;
    if (heroId === 'pink') {
      noiseBurst(0.35, 900, 'bandpass', 0.42, 0.9, 2800);
      chord([440, 659.25, 880, 1174.66], 0.36, 'sawtooth', 0.16, 0.028);
    } else if (heroId === 'blue') {
      playMp3('tap', 0.65, 1.35);
      chord([587.33, 880, 1174.66, 1567.98], 0.34, 'triangle', 0.22, 0.032);
    } else if (heroId === 'yellow') {
      chord([783.99, 1046.5, 1318.5], 0.28, 'square', 0.14, 0.025);
      noiseBurst(0.18, 2200, 'highpass', 0.24);
    } else {
      // Green Meteor Slam dive
      var now = c.currentTime;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(95, now + 0.34);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      o.connect(g); g.connect(master);
      o.start(now); o.stop(now + 0.38);
      noiseBurst(0.26, 480, 'lowpass', 0.34);
    }
  }

  /* ---- Distinct Material Impact Foley (Wood / Glass / Stone) ---- */
  function hit(mat, heavy) {
    var nowMs = performance.now();
    if (nowMs - lastHitTime < 45) return;
    lastHitTime = nowMs;
    var sc = heavy ? 1.25 : 0.85;
    if (mat === 'glass') {
      noiseBurst(0.18, 3200, 'highpass', 0.34 * sc);
      chord([1760, 2349, 3136, 3951], 0.19, 'sine', 0.12 * sc, 0.014);
    } else if (mat === 'stone' || mat === 'boulder') {
      noiseBurst(0.24, 280, 'lowpass', 0.44 * sc);
      chord([92, 130.8], 0.22, 'triangle', 0.26 * sc, 0.012);
    } else {
      // Snappy hollow wood crack + splinter
      noiseBurst(0.16, 780, 'bandpass', 0.38 * sc, 1.4);
      chord([220, 311, 185], 0.14, 'triangle', 0.22 * sc, 0.012);
    }
  }

  /* ---- Massive TNT Barrel Explosion ---- */
  function boom() {
    var c = ensure();
    if (c && master) {
      var now = c.currentTime;
      var sub = c.createOscillator();
      var sg = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(115, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.52);
      sg.gain.setValueAtTime(0.55, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      sub.connect(sg); sg.connect(master);
      sub.start(now); sub.stop(now + 0.58);
    }
    noiseBurst(0.62, 240, 'lowpass', 0.55);
    noiseBurst(0.32, 1100, 'bandpass', 0.32, 0.8, 220);
    playMp3('epic', 0.45, 1.15);
  }

  /* ---- Imp Panic Squeak ("EEK!") ---- */
  function impSqueak() {
    var nowMs = performance.now();
    if (nowMs - lastSqueakTime < 650) return;
    lastSqueakTime = nowMs;
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, now);
    o.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    o.frequency.exponentialRampToValueAtTime(620, now + 0.16);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.19);
  }

  /* ---- Imp Defeated Pop + Sparkle Coin Reward ---- */
  function impPop() {
    playMp3('coin', 0.65, 1.05);
    chord([523.25, 659.25, 783.99, 1046.5], 0.36, 'triangle', 0.24, 0.04);
  }

  /* ---- Bouncy Mushroom Trampoline BOING! ---- */
  function boing() {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, now);
    o.frequency.exponentialRampToValueAtTime(640, now + 0.11);
    o.frequency.exponentialRampToValueAtTime(300, now + 0.22);
    o.frequency.exponentialRampToValueAtTime(560, now + 0.34);
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.44);
  }

  function win() {
    playMp3('tap', 0.45, 1.2);
    chord([523.25, 659.25, 783.99, 1046.5], 0.48, 'triangle', 0.24, 0.06);
  }

  function wrong() {
    chord([246.94, 220.0], 0.34, 'sine', 0.20, 0.09);
  }

  function fanfare() {
    playMp3('win', 0.72, 1.0);
    chord([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.55, 'triangle', 0.22, 0.065);
  }

  /* ---- Soft Grass Footstep Tap During Walk-Up ---- */
  var lastStepTime = 0;
  function step() {
    var nowMs = performance.now();
    if (nowMs - lastStepTime < 120) return;
    lastStepTime = nowMs;
    var jitter = 0.88 + Math.random() * 0.24;
    noiseBurst(0.055, 420 * jitter, 'bandpass', 0.14, 1.6);
  }

  /* ---- Escalating Pentatonic Destruction Combo Chime ---- */
  var COMBO_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
  function combo(count) {
    var idx = Math.min(COMBO_SCALE.length - 1, Math.max(0, (count || 1) - 1));
    var f = COMBO_SCALE[idx];
    chord([f, f * 1.25], 0.26, 'triangle', 0.18, 0.028);
  }

  /* ---- Cartoon Ragdoll Impact Bonk ---- */
  function bonk(heavy) {
    var c = ensure();
    if (!c || !master) return;
    var now = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(heavy ? 240 : 320, now);
    o.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    g.gain.setValueAtTime(heavy ? 0.30 : 0.20, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.17);
  }

  /* ---- Teammate Victory Cheer Sparkle ---- */
  function cheer() {
    chord([659.25, 783.99, 1046.5], 0.38, 'sine', 0.16, 0.055);
  }

  function toggleMusic() {
    unlockAudio();
    if (!bgm) {
      bgm = new Audio(mp3Pool.bgm);
      bgm.loop = true;
      bgm.volume = 0.22;
    }
    if (musicOn) {
      bgm.pause();
      musicOn = false;
      userMutedMusic = true;
    } else {
      userMutedMusic = false;
      bgm.play().catch(function () {});
      musicOn = true;
    }
    return musicOn;
  }

  /* ---- One voice at a time: recorded MP3 first, browser voice only if there is none ---- */
  var voice = null, voiceId = 0;
  function duck(on) { if (bgm) bgm.volume = on ? 0.06 : 0.22; }
  function hush() {
    voiceId++;
    if (voice) { voice.pause(); voice = null; }
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {}
    duck(false);
  }
  function say(text, after) {
    hush();
    if (!text || !unlocked) { if (after) setTimeout(after, 0); return; }
    var id = voiceId, told = false;
    function done() {
      if (id !== voiceId || told) return;
      told = true; voice = null; duck(false);
      if (after) after();
    }
    var file = root.SLING_VOICE && root.SLING_VOICE[text];
    duck(true);
    if (file) {
      voice = new Audio('voice/' + file + '.mp3');
      voice.onended = done;
      voice.onerror = function () { if (id === voiceId) { voice = null; browserSay(text, done); } };
      voice.play().catch(function () { done(); });
    } else browserSay(text, done);
    setTimeout(done, 2500 + text.length * 110); // some computers never report the end of a voice
  }
  function browserSay(text, done) {
    if (!root.speechSynthesis) { done(); return; }
    try {
      var u = new SpeechSynthesisUtterance(text.replace(/→/g, ',').replace(/·/g, '.'));
      u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1.05;
      u.onend = done; u.onerror = done;
      root.speechSynthesis.speak(u);
    } catch (e) { done(); }
  }
  function tap() { playMp3('tap', 0.4); }

  root.SlingAudio = {
    unlock: unlockAudio,
    stretch: stretch,
    launch: launch,
    hop: hop,
    step: step,
    combo: combo,
    bonk: bonk,
    cheer: cheer,
    power: power,
    hit: hit,
    boom: boom,
    impSqueak: impSqueak,
    impPop: impPop,
    boing: boing,
    win: win,
    wrong: wrong,
    fanfare: fanfare,
    toggleMusic: toggleMusic,
    say: say,
    hush: hush,
    tap: tap
  };
})(window);
