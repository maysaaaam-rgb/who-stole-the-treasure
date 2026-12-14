/* Smart Board sounds and voice.
   Zero computer oscillators: uses a 4-slot Real Studio .mp3 Audio Pool for all UI & game SFX,
   filtered noise loops for classic chalk/duster friction, and neural word .mp3s + natural en-US speech.
   Audio and speech start only after the first tap or key press. */
(function (root) {
  'use strict';

  const SFX_MAP = {
    pop:      { src: '../assets/store/sounds/box_tap.mp3',       vol: 0.55, rate: 1.05 },
    clack:    { src: '../assets/store/sounds/box_tap.mp3',       vol: 0.48, rate: 0.86 },
    tick:     { src: '../assets/store/sounds/box_tap.mp3',       vol: 0.28, rate: 1.35 },
    correct:  { src: '../games/board3d/sfx/correct.mp3',         vol: 0.72, rate: 1.0  },
    softFail: { src: '../assets/store/sounds/not_enough.mp3',    vol: 0.52, rate: 1.0  },
    sparkle:  { src: '../assets/store/sounds/coin_give.mp3',     vol: 0.54, rate: 1.12 },
    chime:    { src: '../assets/store/sounds/coin_give.mp3',     vol: 0.68, rate: 1.0  },
    fanfare:  { src: '../assets/store/sounds/box_open_epic.mp3', vol: 0.75, rate: 1.0  }
  };

  const POOL_SIZE = 4;
  const pools = {};
  const poolIdx = {};
  const wordAudioCache = new Map(); // slug -> 'ok' | 'miss' | Promise<'ok'|'miss'>

  function ensurePool(key) {
    if (pools[key]) return pools[key];
    const spec = SFX_MAP[key];
    if (!spec) return null;
    const arr = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const a = new Audio(spec.src);
      a.preload = 'auto';
      a.volume = spec.vol;
      arr.push(a);
    }
    pools[key] = arr;
    poolIdx[key] = 0;
    return arr;
  }

  function playSfx(key) {
    if (SBAudio.muted) return;
    const spec = SFX_MAP[key];
    const arr = ensurePool(key);
    if (!spec || !arr) return;
    const idx = poolIdx[key] % POOL_SIZE;
    poolIdx[key] = idx + 1;
    const a = arr[idx];
    try {
      a.pause();
      a.currentTime = 0;
      a.volume = spec.vol;
      a.playbackRate = spec.rate || 1.0;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* audio playback is never a blocker */ }
  }

  function cleanSpeechText(text) {
    return String(text || '').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/\s+/g, ' ').trim();
  }

  function wordSlug(clean) {
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 3) return '';
    return clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function checkWordAudio(slug) {
    const cached = wordAudioCache.get(slug);
    if (cached === 'ok' || cached === 'miss') return Promise.resolve(cached);
    if (cached) return cached;
    const url = '../season2/audio/words/' + slug + '.mp3';
    const prom = (typeof fetch === 'function'
      ? fetch(url, { method: 'HEAD' }).then((r) => (r.ok ? 'ok' : 'miss')).catch(() => 'miss')
      : Promise.resolve('miss')
    ).then((res) => {
      wordAudioCache.set(slug, res);
      return res;
    });
    wordAudioCache.set(slug, prom);
    return prom;
  }

  const SBAudio = {
    ctx: null,
    muted: false,
    voice: null,
    speakOn: true,
    _wordAudio: null,
    _speakSeq: 0,

    init() {
      if (!this._poolsWarmed) {
        this._poolsWarmed = true;
        Object.keys(SFX_MAP).forEach(ensurePool);
      }
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) {
        try { this.ctx = new AC(); } catch (e) { this.ctx = null; }
      }
      this.pickVoice();
      if (root.speechSynthesis && 'onvoiceschanged' in root.speechSynthesis) {
        root.speechSynthesis.onvoiceschanged = () => this.pickVoice();
      }
    },

    /* Compatibility no-ops: zero oscillator synthesis */
    note() {},
    chord() {},

    correct()  { this.init(); playSfx('correct'); },
    softFail() { this.init(); playSfx('softFail'); },
    sparkle()  { this.init(); playSfx('sparkle'); },
    pop()      { this.init(); playSfx('pop'); },
    tick()     { this.init(); playSfx('tick'); },
    chime()    { this.init(); playSfx('chime'); },
    fanfare()  { this.init(); playSfx('fanfare'); },
    clack()    { this.init(); playSfx('clack'); },

    /* Board friction sounds made from filtered noise (strictly non-oscillator):
       the felt duster's soft swish and the light scratch of chalk. */
    loops: {},
    noise() {
      if (this._noise) return this._noise;
      const c = this.ctx, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        brown = (brown + 0.02 * w) / 1.02;
        d[i] = w * 0.55 + brown * 2.6;
      }
      this._noise = b;
      return b;
    },
    loop(name) {
      if (this.loops[name]) return this.loops[name];
      const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
      src.buffer = this.noise(); src.loop = true;
      src.playbackRate.value = name === 'chalk' ? 1.6 : 0.9;
      let node = src;
      const filters = name === 'chalk'
        ? [['highpass', 2200, 0.7], ['bandpass', 3600, 2.2]]
        : [['lowpass', 2600, 0.6], ['bandpass', 950, 0.6]];
      filters.forEach(([type, f, q]) => {
        const bq = c.createBiquadFilter();
        bq.type = type; bq.frequency.value = f; bq.Q.value = q;
        node.connect(bq); node = bq;
      });
      g.gain.value = 0.0001;
      node.connect(g); g.connect(c.destination);
      src.start();
      const L = { src, g, stop: null };
      this.loops[name] = L;
      return L;
    },
    level(name, v) {
      this.init();
      const c = this.ctx;
      if (!c || this.muted) return;
      const L = this.loop(name);
      clearTimeout(L.stop);
      L.g.gain.setTargetAtTime(Math.max(0.0001, v), c.currentTime, 0.03);
      L.stop = setTimeout(() => this.quiet(name), 160);
    },
    quiet(name) {
      const L = this.loops[name], c = this.ctx;
      if (!L || !c) return;
      clearTimeout(L.stop);
      L.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.05);
      L.stop = setTimeout(() => {
        try { L.src.stop(); } catch (e) { /* already stopped */ }
        delete this.loops[name];
      }, 600);
    },
    wipe(v) { this.level('wipe', 0.05 + v * 0.2); },
    chalk(v) { if (v > 0.05) this.level('chalk', v * 0.045 * (0.7 + Math.random() * 0.6)); },

    pickVoice() {
      const s = root.speechSynthesis; if (!s) return;
      const vs = s.getVoices().filter((v) => /^en[-_]US/i.test(v.lang));
      const pref = [
        (v) => /Google US English/i.test(v.name),
        (v) => /Natural/i.test(v.name) && /(Aria|Jenny|Ava|Guy|Andrew|Emma)/i.test(v.name),
        (v) => /Natural/i.test(v.name),
        (v) => /Aria/i.test(v.name),
        (v) => /Jenny/i.test(v.name),
        (v) => /Samantha/i.test(v.name),
        (v) => /Ava/i.test(v.name),
        (v) => /Zira/i.test(v.name)
      ];
      this.voice = pref.map((fn) => vs.find(fn)).find(Boolean) || vs[0] || null;
    },

    _speakTTS(clean, opts) {
      const s = root.speechSynthesis;
      if (!s || !clean || this.muted) return;
      try {
        s.cancel();
        if (!this.voice) this.pickVoice();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'en-US';
        u.rate = (opts && opts.rate) || 0.88;
        u.pitch = 1.05;
        if (this.voice) u.voice = this.voice;
        if (opts && opts.onend) u.onend = opts.onend;
        s.speak(u);
      } catch (e) { /* speech is a bonus, never a blocker */ }
    },

    speak(text, opts) {
      if (!text || this.muted) return;
      const clean = cleanSpeechText(text);
      if (!clean) return;
      this.init();
      this.stopSpeaking();
      const seq = ++this._speakSeq;
      const slug = wordSlug(clean);

      if (slug) {
        const playNeural = () => {
          if (this.muted || this._speakSeq !== seq) return;
          const a = new Audio('../season2/audio/words/' + slug + '.mp3');
          a.volume = 0.92;
          if (opts && opts.rate && opts.rate >= 0.5 && opts.rate <= 1.25) a.playbackRate = opts.rate;
          this._wordAudio = a;
          if (opts && opts.onend) a.onended = opts.onend;
          a.onerror = () => {
            wordAudioCache.set(slug, 'miss');
            if (this._speakSeq === seq) this._speakTTS(clean, opts);
          };
          const p = a.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (this._speakSeq === seq) this._speakTTS(clean, opts);
            });
          }
        };

        const cached = wordAudioCache.get(slug);
        if (cached === 'ok') { playNeural(); return; }
        if (cached !== 'miss') {
          checkWordAudio(slug).then((status) => {
            if (this.muted || this._speakSeq !== seq) return;
            if (status === 'ok') playNeural();
            else this._speakTTS(clean, opts);
          });
          return;
        }
      }

      this._speakTTS(clean, opts);
    },

    stopSpeaking() {
      this._speakSeq += 1;
      if (this._wordAudio) {
        try { this._wordAudio.pause(); this._wordAudio.currentTime = 0; } catch (e) { /* ignore */ }
        this._wordAudio = null;
      }
      try { root.speechSynthesis && root.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
  };

  ['pointerdown', 'keydown'].forEach((ev) => root.addEventListener(ev, function once() {
    SBAudio.init();
    root.removeEventListener(ev, once, true);
  }, true));

  root.SBAudio = SBAudio;
})(window);
