/* ============================================================================
   English Adventure Academy · Arcade 2D Shared Core Engine
   Polyphonic Web Audio · TTS (0.88x) · 2/4-Team HUD · 60fps Confetti FX
   Supports standalone AND iframe embed via ?grade=3|4&embed=1
   ============================================================================ */
(function (global) {
  'use strict';

  const TEAMS_ALL = [
    { id: 'pink',   name: 'Emberwing',   color: '#ff5fa2', dark: '#d43879', avatar: '../../assets/packs/characters/emberwing_stage_baby.png' },
    { id: 'blue',   name: 'Aquafind',    color: '#4f9dff', dark: '#2974d4', avatar: '../../assets/packs/characters/aquafind_stage_baby.png' },
    { id: 'yellow', name: 'Sparktail',   color: '#ffb320', dark: '#cf8805', avatar: '../../assets/packs/characters/sparktail_stage_baby.png' },
    { id: 'green',  name: 'Florasprout', color: '#2fc58a', dark: '#199665', avatar: '../../assets/packs/characters/florasprout_stage_baby.png' }
  ];

  // Query parameter parsing
  const params = new URLSearchParams(window.location.search);
  const initialGrade = params.get('grade') === '4' ? 4 : 3;
  const isEmbed = params.get('embed') === '1';
  if (isEmbed) {
    document.addEventListener('DOMContentLoaded', () => document.body.classList.add('is-embed'));
  }

  /* --------------------------------------------------------------------------
     1. Polyphonic Web Audio Engine (Zero raw beeps, autoplay-safe)
     -------------------------------------------------------------------------- */
  const ArcadeAudio = {
    ctx: null,
    master: null,
    comp: null,
    musicBus: null,
    musicElements: [],
    muted: false,
    _duckTimer: 0,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.9;
          this.comp = this.ctx.createDynamicsCompressor();
          this.comp.threshold.value = -14;
          this.comp.knee.value = 20;
          this.comp.ratio.value = 8;
          this.comp.attack.value = 0.003;
          this.comp.release.value = 0.2;
          this.master.connect(this.comp);
          this.comp.connect(this.ctx.destination);
          this.musicBus = this.ctx.createGain();
          this.musicBus.gain.value = 1;
          this.musicBus.connect(this.master);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    registerMusic(target) {
      if (!target) return;
      if (typeof HTMLMediaElement !== 'undefined' && target instanceof HTMLMediaElement) {
        this.musicElements.push({ el: target, baseVol: typeof target.volume === 'number' ? target.volume : 0.25 });
      } else if (target && typeof target.connect === 'function' && this.musicBus) {
        try { target.connect(this.musicBus); } catch (e) {}
      }
    },
    duckMusic(on, ms) {
      const ctx = this.ctx;
      if (this.musicBus && ctx) {
        try { this.musicBus.gain.setTargetAtTime(on ? 0.22 : 1, ctx.currentTime, 0.06); } catch (e) {}
      }
      this.musicElements.forEach(item => {
        if (!item || !item.el) return;
        try { item.el.volume = on ? Math.max(0.03, item.baseVol * 0.24) : item.baseVol; } catch (e) {}
      });
      if (on && window.EaaAudioBus && typeof window.EaaAudioBus.duckForSpeech === 'function') {
        try { window.EaaAudioBus.duckForSpeech(ms || 2400); } catch (e) {}
      } else if (!on && window.EaaAudioBus && typeof window.EaaAudioBus.unduck === 'function') {
        try { window.EaaAudioBus.unduck(); } catch (e) {}
      }
    },
    _tone(freq, startOffset, dur, gainPeak, type1, type2) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + startOffset;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      g.connect(this.master || ctx.destination);

      const o1 = ctx.createOscillator();
      o1.type = type1 || 'triangle';
      o1.frequency.setValueAtTime(freq, t0);
      o1.connect(g);
      o1.start(t0);
      o1.stop(t0 + dur + 0.02);

      if (type2) {
        const o2 = ctx.createOscillator();
        o2.type = type2;
        o2.frequency.setValueAtTime(freq * 1.003, t0);
        o2.connect(g);
        o2.start(t0);
        o2.stop(t0 + dur + 0.02);
      }
    },
    playCorrect(combo) {
      // Ascending C-major pentatonic chord: C5 -> E5 -> G5 -> C6
      const shift = Math.min(combo || 0, 4) * 0.03;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => this._tone(f * (1 + shift), i * 0.055, 0.34, 0.13, 'triangle', 'sine'));
    },
    playSoftFail() {
      // Warm descending two-tone sine chime (246.94 Hz -> 220 Hz) - zero buzzers!
      this._tone(246.94, 0, 0.22, 0.11, 'sine', 'triangle');
      this._tone(220.0, 0.14, 0.28, 0.10, 'sine');
    },
    playPop() {
      this._tone(587.33, 0, 0.11, 0.09, 'sine', 'triangle');
      this._tone(880.0, 0.03, 0.10, 0.07, 'sine');
    },
    playSpinTick() {
      this._tone(698.46, 0, 0.055, 0.07, 'triangle');
    },
    playFanfare() {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      chord.forEach((f, i) => this._tone(f, i * 0.075, 0.55, 0.14, 'triangle', 'sine'));
    },
    speak(text) {
      if (this.muted || !('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        if (this._duckTimer) { clearTimeout(this._duckTimer); this._duckTimer = 0; }
        const clean = String(text);
        const estMs = Math.max(1200, Math.min(8000, clean.length * 85));
        this.duckMusic(true, estMs);
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'en-US';
        u.rate = 0.88;
        u.pitch = 1.05;
        const done = () => {
          if (this._duckTimer) { clearTimeout(this._duckTimer); this._duckTimer = 0; }
          this.duckMusic(false);
        };
        u.onend = done;
        u.onerror = done;
        this._duckTimer = setTimeout(done, estMs + 800);
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  };

  /* --------------------------------------------------------------------------
     2. 60fps Particle & Confetti Canvas Engine
     -------------------------------------------------------------------------- */
  const ArcadeFX = {
    canvas: null,
    ctx: null,
    particles: [],
    raf: null,
    init() {
      let c = document.getElementById('a2d-fx-canvas');
      if (!c) {
        c = document.createElement('canvas');
        c.id = 'a2d-fx-canvas';
        document.body.appendChild(c);
      }
      this.canvas = c;
      this.ctx = c.getContext('2d');
      const resize = () => {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);
    },
    burst(x, y, count, colors) {
      if (!this.ctx) this.init();
      const palette = colors || ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#9b7bff'];
      const n = count || 26;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
        const spd = 3 + Math.random() * 7;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.5,
          size: 5 + Math.random() * 6,
          color: palette[i % palette.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.018 + Math.random() * 0.015,
          shape: i % 3 === 0 ? 'star' : (i % 3 === 1 ? 'circle' : 'rect')
        });
      }
      if (!this.raf) this._loop();
    },
    dustPuff(x, y) {
      this.burst(x, y, 14, ['#fff8ec', '#ffe8b6', '#ffffff', '#ffd166']);
    },
    _loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const a = (s * 4 * Math.PI) / 5 - Math.PI / 2;
            const r = p.size * 0.8;
            if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        }
        ctx.restore();
      }
      if (this.particles.length > 0) {
        this.raf = requestAnimationFrame(() => this._loop());
      } else {
        this.raf = null;
      }
    },
    floatXP(x, y, text) {
      const el = document.createElement('div');
      el.className = 'a2d-float-xp';
      el.textContent = text || '+10 XP';
      el.style.left = Math.max(70, Math.min(window.innerWidth - 70, x)) + 'px';
      el.style.top = Math.max(70, Math.min(window.innerHeight - 70, y)) + 'px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 820);
    }
  };

  /* --------------------------------------------------------------------------
     3. Team Manager (2-Team / 4-Team Toggle + Platform XP Bridge)
     -------------------------------------------------------------------------- */
  function createTeamManager(containerEl, gameId) {
    const state = {
      count: 2,
      activeIdx: 0,
      scores: [0, 0, 0, 0]
    };

    function render() {
      if (!containerEl) return;
      containerEl.innerHTML = '';
      for (let i = 0; i < state.count; i++) {
        const t = TEAMS_ALL[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'a2d-team-pill' + (i === state.activeIdx ? ' active' : '');
        btn.style.setProperty('--tc', t.color);
        btn.style.setProperty('--tcd', t.dark);
        btn.innerHTML =
          '<img class="a2d-team-avatar" src="' + t.avatar + '" alt="' + t.name + '">' +
          '<span class="a2d-team-name">' + t.name + '</span>' +
          '<span class="a2d-team-score">' + state.scores[i] + '</span>';
        btn.addEventListener('pointerdown', () => {
          state.activeIdx = i;
          ArcadeAudio.playPop();
          render();
        });
        containerEl.appendChild(btn);
      }
    }

    function award(points, x, y) {
      const pts = Number(points) || 10;
      state.scores[state.activeIdx] += pts;
      render();
      const t = TEAMS_ALL[state.activeIdx];
      if (x != null && y != null) {
        ArcadeFX.floatXP(x, y, '+' + pts + ' ' + t.name + '!');
      }
      // Route completions to eaa_games_points_inbox and unified bridge XP schema
      try {
        const prefs = JSON.parse(localStorage.getItem('eaa_games_prefs') || '{}') || {};
        const classId = params.get('classId') || params.get('class') || prefs.classId || null;
        const paramSid = params.get('studentId') || params.get('sid') || null;
        const store = window.schoolStore || (window.parent && window.parent !== window && window.parent.schoolStore) || null;
        const targetIds = [];
        if (paramSid) {
          targetIds.push(paramSid);
        } else if (store) {
          if (classId && typeof store.getGroups === 'function') {
            const groups = store.getGroups(classId) || [];
            const match = groups.find(g => g && (String(g.id).toLowerCase() === t.id || String(g.name || '').toLowerCase() === t.name.toLowerCase()));
            if (match && Array.isArray(match.studentIds)) {
              match.studentIds.forEach(id => { if (id) targetIds.push(id); });
            }
          }
          if (!targetIds.length && typeof store.getActiveStudent === 'function') {
            const active = store.getActiveStudent();
            if (active && active.id) targetIds.push(active.id);
          }
        }
        if (targetIds.length) {
          const inboxKey = 'eaa_games_points_inbox';
          let inbox = JSON.parse(localStorage.getItem(inboxKey) || '[]');
          if (!Array.isArray(inbox)) inbox = [];
          const now = Date.now();
          targetIds.forEach(sid => {
            inbox.push({
              id: 'a2d_' + now + '_' + sid + '_' + Math.random().toString(36).slice(2, 6),
              studentId: sid,
              amount: pts,
              reason: (gameId || 'Arcade 2D') + ' (' + t.name + ')',
              gameTitle: gameId || 'Arcade 2D',
              icon: '🎮',
              classId: classId,
              ts: now
            });
          });
          localStorage.setItem(inboxKey, JSON.stringify(inbox.slice(-200)));
          const bridge = window.EaaGamesPointsBridge || (window.parent && window.parent !== window && window.parent.EaaGamesPointsBridge);
          if (bridge && typeof bridge.drain === 'function') bridge.drain();
        }
        const bKey = 'eaa_home3d_bridge_xp_v1';
        const bObj = JSON.parse(localStorage.getItem(bKey) || '{}') || {};
        const td = new Date().toISOString().slice(0, 10);
        const prevBonus = (bObj.day === td) ? (Number(bObj.bonus) || 0) : 0;
        localStorage.setItem(bKey, JSON.stringify({ day: td, bonus: prevBonus + Math.min(20, Math.max(5, pts)) }));
        if (window.AdventureAcademy && typeof window.AdventureAcademy.awardXP === 'function') {
          window.AdventureAcademy.awardXP({ studentId: targetIds[0] || null, amount: pts, type: 'arcade2d', reason: (gameId || 'Arcade 2D') + ' (' + t.name + ')', team: t.id });
        }
      } catch (e) {}
    }

    function nextTurn() {
      state.activeIdx = (state.activeIdx + 1) % state.count;
      render();
    }

    function toggleCount() {
      state.count = state.count === 2 ? 4 : 2;
      if (state.activeIdx >= state.count) state.activeIdx = 0;
      ArcadeAudio.playPop();
      render();
      return state.count;
    }

    function reset() {
      state.scores = [0, 0, 0, 0];
      state.activeIdx = 0;
      render();
    }

    function getLeader() {
      let best = 0;
      for (let i = 1; i < state.count; i++) {
        if (state.scores[i] > state.scores[best]) best = i;
      }
      return { team: TEAMS_ALL[best], score: state.scores[best] };
    }

    render();
    return { state, render, award, nextTurn, toggleCount, reset, getLeader, teams: TEAMS_ALL };
  }

  /* --------------------------------------------------------------------------
     4. Choral Karaoke Sentence Highlighter
     -------------------------------------------------------------------------- */
  function renderChoral(containerEl, sentence) {
    if (!containerEl) return;
    const words = String(sentence || '').split(/\s+/).filter(Boolean);
    containerEl.innerHTML = words
      .map((w, i) => '<span class="a2d-choral-word" data-idx="' + i + '">' + w + '</span>')
      .join(' ');
    const spans = containerEl.querySelectorAll('.a2d-choral-word');
    spans.forEach((sp, i) => {
      setTimeout(() => {
        spans.forEach(s => s.classList.remove('lit'));
        sp.classList.add('lit');
      }, i * 260);
    });
    setTimeout(() => spans.forEach(s => s.classList.remove('lit')), words.length * 260 + 500);
  }

  global.Arcade2D = {
    grade: initialGrade,
    isEmbed,
    TEAMS: TEAMS_ALL,
    Audio: ArcadeAudio,
    FX: ArcadeFX,
    createTeamManager,
    renderChoral
  };
})(window);
