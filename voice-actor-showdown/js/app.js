/* ==========================================================================
   Voice Actor Showdown — Warm-Theater Dubbing Studio Engine
   Vanilla ES6+ · Zero Dependencies · 60fps Confetti · Polyphonic Web Audio
   ========================================================================== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const AVATARS = window.VAS_AVATARS || [];
  const clips = (window.VAS_CLIPS || []).map((c) => Object.assign({}, c));
  let cast = (window.VAS_DEFAULT_CAST || []).map((c) => Object.assign({}, c));

  // Optional link to Teacher Platform schoolStore (live parent/opener OR standalone localStorage + XP Inbox Bridge!)
  let hostStore = null;
  function isVasTeacherSession() {
    try {
      if (sessionStorage.getItem('eaa_auth_unlocked') === 'true') return true;
      if (localStorage.getItem('eaa_device_trust_v2') === 'trusted' && localStorage.getItem('eaa_explicit_locked_v2') !== '1') return true;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (/^sb-.*-auth-token$/i.test(k) && localStorage.getItem(k)) return true;
      }
    } catch (e) {}
    return false;
  }
  try {
    const wins = [window.parent, window.opener, window.top];
    for (const w of wins) {
      if (w && w !== window && w.schoolStore && typeof w.schoolStore.getClasses === 'function') {
        hostStore = w.schoolStore;
        break;
      }
    }
  } catch (e) {}
  if (!hostStore) {
    try {
      const raw = localStorage.getItem('eaa_master_school_v6');
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && Array.isArray(parsed.classes) && Array.isArray(parsed.students) && parsed.students.length) {
        hostStore = {
          getClasses() {
            const d = JSON.parse(localStorage.getItem('eaa_master_school_v6') || '{}');
            return Array.isArray(d.classes) ? d.classes : parsed.classes;
          },
          getActiveClass() {
            const clsList = this.getClasses().filter((c) => c && !c.archived && c.grade !== 'System' && c.grade !== 'Sync');
            const actId = localStorage.getItem('adventure_active_class') || parsed.activeClassId || '';
            return clsList.find((c) => c.id === actId) || clsList[0] || null;
          },
          getStudentsByClass(cid) {
            const d = JSON.parse(localStorage.getItem('eaa_master_school_v6') || '{}');
            const sArr = Array.isArray(d.students) ? d.students : parsed.students;
            return sArr.filter((s) => s && !s.archived && (s.classId === cid || s.class_id === cid));
          },
          giveXP(studentId, amount, reason, source, opts) {
            const amt = Math.round(Number(amount) || 0);
            if (!studentId || amt <= 0) return { success: false };
            const id = (opts && opts.id) || ('gxp_vas_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) + '_' + studentId);
            const inbox = JSON.parse(localStorage.getItem('eaa_games_points_inbox') || '[]') || [];
            inbox.push({
              id,
              studentId,
              classId: (opts && opts.classId) || '',
              amount: amt,
              reason: reason || 'Voice Actor Showdown',
              gameTitle: 'Voice Actor Showdown',
              gameId: 'voice-actor-showdown',
              icon: (opts && opts.icon) || '🎬',
              ts: Date.now()
            });
            localStorage.setItem('eaa_games_points_inbox', JSON.stringify(inbox));
            if (typeof BroadcastChannel === 'function') {
              try {
                const bc = new BroadcastChannel('eaa_games_xp');
                bc.postMessage({ type: 'drain' });
                bc.close();
              } catch (eBc) {}
            }
            return { success: true, queued: true };
          }
        };
      }
    } catch (e) {}
  }

  // =========================================================================
  // STATE
  // =========================================================================
  const state = {
    view: 'lobby',
    fxOn: true,
    roundIdx: 0,
    sceneIdx: 0,
    actorIdx: 0,
    partnerIdx: 1,
    duetMode: false,
    slowMode: false,
    trHintOn: false,
    syncVideoOn: true,
    stagePhase: 'ready', // 'ready' | 'countdown' | 'recording' | 'scoring'
    // Recording & scoring
    baseScore: 40,
    wordPct: 0,
    energyPct: 0,
    matchedCount: 0,
    totalWords: 0,
    bonuses: { funniest: false, expression: false, crowd: false },
    recBlobUrl: null,
    recAudioEl: null,
    localVideos: {}, // clipId -> blobUrl
    // Timers & media
    cdTimer: null,
    recStartMs: 0,
    recElapsedTimer: null,
    cueTimer: null,
    ytCheckTimer: null,
    micStream: null,
    micAnalyser: null,
    micRaf: null,
    lobbyMicActive: false,
    mediaRecorder: null,
    recChunks: [],
    speechRec: null,
    matchedWordSet: new Set()
  };

  // =========================================================================
  // STUDIO MP3 SOUND ENGINE (Zero Oscillators / Zero Computer Beeps!)
  // =========================================================================
  let micAudioCtx = null;
  function getMicAudioCtx() {
    if (!micAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) micAudioCtx = new AC();
    }
    if (micAudioCtx && micAudioCtx.state === 'suspended') micAudioCtx.resume().catch(() => {});
    return micAudioCtx;
  }

  const sfxPool = {};
  const STUDIO_SFX_URLS = [
    '../assets/store/sounds/box_tap.mp3',
    '../assets/store/sounds/coin_give.mp3',
    '../assets/store/sounds/box_open_epic.mp3',
    '../games/race3d/sfx/countdown.mp3',
    '../games/race3d/sfx/go.mp3',
    '../games/board3d/sfx/crowd.mp3',
    '../games/board3d/sfx/win.mp3'
  ];

  function getSfxAudio(url) {
    let list = sfxPool[url];
    if (!list) {
      list = [];
      for (let i = 0; i < 4; i++) {
        try {
          const a = new Audio(url);
          a.preload = 'auto';
          list.push(a);
        } catch (e) {}
      }
      sfxPool[url] = list;
    }
    for (const a of list) {
      if (a.paused || a.ended) return a;
    }
    return list[0] || null;
  }

  function playStudioSfx(url, vol = 0.8) {
    if (!state.fxOn || !url) return;
    const a = getSfxAudio(url);
    if (!a) return;
    try {
      a.currentTime = 0;
      a.volume = Math.max(0, Math.min(1, vol));
      a.play().catch(() => {});
    } catch (e) {}
  }

  STUDIO_SFX_URLS.forEach((u) => getSfxAudio(u));

  const SFX = {
    click: () => playStudioSfx('../assets/store/sounds/box_tap.mp3', 0.65),
    tick: () => playStudioSfx('../games/race3d/sfx/countdown.mp3', 0.82),
    go: () => playStudioSfx('../games/race3d/sfx/go.mp3', 0.88),
    bonus: () => {
      playStudioSfx('../assets/store/sounds/box_tap.mp3', 0.52);
      playStudioSfx('../assets/store/sounds/coin_give.mp3', 0.74);
    },
    award: () => {
      playStudioSfx('../assets/store/sounds/coin_give.mp3', 0.84);
      playStudioSfx('../games/board3d/sfx/crowd.mp3', 0.65);
    },
    win: () => {
      playStudioSfx('../assets/store/sounds/box_open_epic.mp3', 0.86);
      playStudioSfx('../games/board3d/sfx/win.mp3', 0.78);
      playStudioSfx('../games/board3d/sfx/crowd.mp3', 0.55);
    }
  };

  // =========================================================================
  // 60FPS CANVAS CONFETTI
  // =========================================================================
  const confCanvas = $('confettiCanvas');
  const confCtx = confCanvas ? confCanvas.getContext('2d') : null;
  let confParts = [];
  let confRaf = null;
  const CONF_COLORS = ['#fbbf24', '#f43f5e', '#10b981', '#38bdf8', '#fde68a', '#a78bfa'];

  function resizeConfetti() {
    if (!confCanvas) return;
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function burstConfetti(count = 75) {
    if (!confCtx) return;
    for (let i = 0; i < count; i++) {
      confParts.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.22,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        color: CONF_COLORS[i % CONF_COLORS.length],
        life: 1
      });
    }
    if (!confRaf) tickConfetti();
  }

  function tickConfetti() {
    if (!confCtx) return;
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    confParts = confParts.filter((p) => p.life > 0.02 && p.y < confCanvas.height + 30);
    for (const p of confParts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.rot += p.vr;
      p.life -= 0.008;
      confCtx.save();
      confCtx.translate(p.x, p.y);
      confCtx.rotate(p.rot);
      confCtx.globalAlpha = Math.max(0, p.life);
      confCtx.fillStyle = p.color;
      confCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confCtx.restore();
    }
    if (confParts.length) {
      confRaf = requestAnimationFrame(tickConfetti);
    } else {
      confRaf = null;
      confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    }
  }

  // =========================================================================
  // HELPERS
  // =========================================================================
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }
  function avatarOf(actor, cheering) {
    if (actor && actor.studentId && !actor.manualAvatar) {
      try {
        const wins = [window, window.parent, window.opener, window.top];
        for (const w of wins) {
          if (w && w.PupilAvatars && typeof w.PupilAvatars.pictureFor === 'function') {
            const pic = w.PupilAvatars.pictureFor(actor.studentId);
            if (pic && !/head_demo\.webp/i.test(pic)) return pic;
          }
        }
        const cached = JSON.parse(localStorage.getItem('eaa_floor_av_cache_v3') || '{}');
        if (cached && cached.byId && cached.byId[actor.studentId]) return cached.byId[actor.studentId];
      } catch (e) {}
    }
    const av = AVATARS[(actor.avatarIdx || 0) % AVATARS.length] || AVATARS[0];
    return cheering ? av.cheerImg : av.readyImg;
  }
  function currentClip() {
    return clips[state.roundIdx] || clips[0];
  }
  function currentScene() {
    const c = currentClip();
    if (c.scenes && c.scenes.length) {
      return c.scenes[state.sceneIdx] || c.scenes[0];
    }
    return {
      code: '',
      mode: c.mode || 'solo',
      start: c.start || 0,
      end: c.end || 10,
      en: c.en || '',
      tr: c.tr || ''
    };
  }
  function tokenize(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean);
  }
  function cleanWord(w) {
    return String(w || '').toLowerCase().replace(/[^a-z0-9']/g, '');
  }
  function extractYtId(input) {
    const s = String(input || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : s;
  }

  // =========================================================================
  // NAVIGATION & VIEWS
  // =========================================================================
  function showView(viewName) {
    stopAllRecordingAndTimers();
    state.view = viewName;
    ['lobby', 'stage', 'podium'].forEach((v) => {
      const el = $('view' + v.charAt(0).toUpperCase() + v.slice(1));
      if (el) el.classList.toggle('active', v === viewName);
    });
    document.querySelectorAll('.nav-tab[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'lobby') {
      renderLobby();
    } else if (viewName === 'stage') {
      stopLobbyMic();
      renderStage();
      loadCurrentVideo(false);
    } else if (viewName === 'podium') {
      stopLobbyMic();
      renderPodium();
      SFX.win();
      burstConfetti(110);
    }
  }

  // =========================================================================
  // LOBBY RENDER & 24-LED MIC METER
  // =========================================================================
  function initLedMeter() {
    const meter = $('lobbyLedMeter');
    if (!meter || meter.children.length) return;
    for (let i = 0; i < 24; i++) {
      const seg = document.createElement('div');
      seg.className = 'led-seg';
      meter.appendChild(seg);
    }
  }

  function updateLedMeter(level01) {
    const meter = $('lobbyLedMeter');
    if (!meter) return;
    const lit = Math.round(Math.max(0, Math.min(1, level01)) * 24);
    for (let i = 0; i < meter.children.length; i++) {
      const seg = meter.children[i];
      seg.className = 'led-seg';
      if (i < lit) {
        seg.classList.add(i < 14 ? 'lit-g' : i < 20 ? 'lit-y' : 'lit-r');
      }
    }
  }

  async function toggleLobbyMic() {
    if (state.lobbyMicActive) {
      stopLobbyMic();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.micStream = stream;
      state.lobbyMicActive = true;
      const ctx = getMicAudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      state.micAnalyser = analyser;
      $('lobbyMicBtnLbl').textContent = 'Stop Test';
      $('lobbyMicHint').textContent = 'Mic is LIVE! Speak loudly to watch the 24-LED studio meter jump!';
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!state.lobbyMicActive) return;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        updateLedMeter(Math.min(1, rms * 4.2));
        state.micRaf = requestAnimationFrame(loop);
      };
      loop();
    } catch (err) {
      $('lobbyMicHint').textContent = 'Mic blocked or unavailable — you can still play with Teacher Scoring!';
    }
  }

  function stopLobbyMic() {
    state.lobbyMicActive = false;
    if (state.micRaf) { cancelAnimationFrame(state.micRaf); state.micRaf = null; }
    if (state.micStream && state.stagePhase !== 'recording') {
      state.micStream.getTracks().forEach((t) => t.stop());
      state.micStream = null;
    }
    updateLedMeter(0);
    if ($('lobbyMicBtnLbl')) $('lobbyMicBtnLbl').textContent = 'Test Mic';
  }

  function renderLobby() {
    initLedMeter();
    if (hostStore && $('syncRosterBtn')) $('syncRosterBtn').style.display = 'inline-block';

    // Cast Grid
    const grid = $('lobbyCastGrid');
    grid.innerHTML = cast.map((actor, idx) => `
      <div class="cast-card">
        ${cast.length > 2 ? `<button type="button" class="cast-del" data-del="${idx}" title="Remove actor">✕</button>` : ''}
        <button type="button" class="cast-av-btn" data-cycle="${idx}" title="Tap to change 3D avatar">
          <img src="${esc(avatarOf(actor, false))}" alt="${esc(actor.name)}">
        </button>
        <div class="cast-name">${esc(actor.name)}</div>
        <div class="cast-pts">${actor.score} pts</div>
      </div>
    `).join('');

    // Lesson Lineup
    const list = $('lobbyLineupList');
    list.innerHTML = clips.map((c, idx) => {
      const range = c.scenes ? `4 Scenes (6A–6D)` : `${fmtSec(c.start)}–${fmtSec(c.end)}`;
      const modeLbl = c.mode === 'duet' ? 'Duet / Multi-Clip' : 'Solo Spotlight';
      return `
        <button type="button" class="lineup-item ${idx === state.roundIdx ? 'selected' : ''}" data-pick-round="${idx}">
          <div class="lineup-left">
            <span class="lineup-num">${idx + 1}</span>
            <div>
              <div class="lineup-title">${esc(c.title)}</div>
              <div class="lineup-meta">${esc(c.difficulty || 'Round')} · ${modeLbl} · ${range}</div>
            </div>
          </div>
          <span class="lineup-pts">Up to ${c.maxPts || 100} pts</span>
        </button>
      `;
    }).join('');

    const cur = currentClip();
    $('lobbyStartSummary').textContent = `Starting with Round ${state.roundIdx + 1}: ${cur.title}`;
  }

  // =========================================================================
  // YOUTUBE IFRAME API + LOCAL MP4 FALLBACK
  // =========================================================================
  let ytApiReady = false;
  let ytPlayer = null;
  let pendingAutoPlay = false;

  window.onYouTubeIframeAPIReady = function () {
    ytApiReady = true;
    if (state.view === 'stage') loadCurrentVideo(pendingAutoPlay);
  };
  (function injectYT() {
    if (window.YT && window.YT.Player) { ytApiReady = true; return; }
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  })();

  function clearYtWatcher() {
    if (state.ytCheckTimer) { clearInterval(state.ytCheckTimer); state.ytCheckTimer = null; }
  }

  function loadCurrentVideo(autoPlay, muted = false) {
    clearYtWatcher();
    const clip = currentClip();
    const sc = currentScene();
    const localUrl = state.localVideos[clip.id];
    const vidEl = $('localVideoEl');
    const ytMount = $('ytPlayerMount');

    $('timeReadout').textContent = `${fmtSec(sc.start)} / ${fmtSec(sc.start)}–${fmtSec(sc.end)}`;
    $('videoSlowBadge').hidden = !state.slowMode;

    if (localUrl) {
      ytMount.style.display = 'none';
      if (ytPlayer && ytPlayer.pauseVideo) try { ytPlayer.pauseVideo(); } catch (e) {}
      vidEl.hidden = false;
      if (vidEl.src !== localUrl) vidEl.src = localUrl;
      vidEl.currentTime = sc.start || 0;
      vidEl.playbackRate = state.slowMode ? 0.8 : 1;
      vidEl.muted = muted;
      if (autoPlay) vidEl.play().catch(() => {});
      state.ytCheckTimer = setInterval(() => {
        if (!vidEl.paused) {
          $('timeReadout').textContent = `${fmtSec(vidEl.currentTime)} / ${fmtSec(sc.start)}–${fmtSec(sc.end)}`;
          if (sc.end && vidEl.currentTime >= sc.end) {
            vidEl.pause();
            vidEl.currentTime = sc.start || 0;
          }
        }
      }, 200);
      return;
    }

    vidEl.hidden = true;
    vidEl.pause();
    ytMount.style.display = 'block';

    if (!ytApiReady || !window.YT || !window.YT.Player) {
      pendingAutoPlay = autoPlay;
      return;
    }

    const opts = {
      videoId: clip.ytId,
      startSeconds: sc.start || 0,
      endSeconds: sc.end || undefined
    };

    if (!ytPlayer) {
      ytPlayer = new window.YT.Player('ytPlayerMount', {
        videoId: clip.ytId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          start: sc.start || 0,
          end: sc.end || undefined
        },
        events: {
          onReady: (ev) => {
            try {
              ev.target.setPlaybackRate(state.slowMode ? 0.8 : 1);
              if (muted) ev.target.mute(); else ev.target.unMute();
              if (autoPlay) ev.target.playVideo();
            } catch (e) {}
          }
        }
      });
    } else {
      try {
        if (muted) ytPlayer.mute(); else ytPlayer.unMute();
        if (autoPlay) ytPlayer.loadVideoById(opts);
        else ytPlayer.cueVideoById(opts);
        ytPlayer.setPlaybackRate(state.slowMode ? 0.8 : 1);
      } catch (e) {}
    }

    state.ytCheckTimer = setInterval(() => {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      try {
        const cur = ytPlayer.getCurrentTime();
        const st = ytPlayer.getPlayerState();
        if (st === 1) {
          $('timeReadout').textContent = `${fmtSec(cur)} / ${fmtSec(sc.start)}–${fmtSec(sc.end)}`;
          if (sc.end && cur >= sc.end) {
            ytPlayer.pauseVideo();
          }
        }
      } catch (e) {}
    }, 250);
  }

  function pauseVideo() {
    try { if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo(); } catch (e) {}
    const vidEl = $('localVideoEl');
    if (vidEl) vidEl.pause();
  }

  // =========================================================================
  // STAGE RENDERING (Zero Dead Space · Spotlight + Live Standings + Smart Dock)
  // =========================================================================
  function renderStage() {
    const clip = currentClip();
    const sc = currentScene();
    const isDuet = state.duetMode;

    // Header
    const modeLabel = isDuet ? 'Duet Spotlight' : 'Solo Spotlight';
    $('stageCrumb').textContent = `Round ${state.roundIdx + 1} of ${clips.length} · ${clip.difficulty || 'Special'} · ${modeLabel} · Up to ${clip.maxPts || 100} pts`;
    $('stageTitle').textContent = clip.title;

    // Scene Bar (Round 6)
    const sceneBar = $('sceneBar');
    if (clip.scenes && clip.scenes.length) {
      sceneBar.hidden = false;
      sceneBar.innerHTML = clip.scenes.map((s, idx) => `
        <button type="button" class="scene-pill ${idx === state.sceneIdx ? 'active' : ''}" data-scene="${idx}">
          ${esc(s.code)} · ${fmtSec(s.start)}–${fmtSec(s.end)} · ${esc(s.shortLabel || '')}
        </button>
      `).join('');
    } else {
      sceneBar.hidden = true;
      sceneBar.innerHTML = '';
    }

    // Teleprompter
    $('actingTipText').textContent = clip.tip || 'Speak loud, clear, and with big character expression!';
    const words = tokenize(sc.en);
    state.totalWords = words.length;
    $('teleWords').innerHTML = words.map((w, i) => `<span class="tele-word" data-widx="${i}">${esc(w)}</span>`).join(' ');
    $('trHintText').textContent = sc.tr || '';
    $('trHintBox').hidden = !state.trHintOn || !sc.tr;
    $('slowToggleBtn').classList.toggle('amber-on', state.slowMode);
    $('slowToggleBtn').setAttribute('aria-pressed', String(state.slowMode));
    $('slowToggleLbl').textContent = state.slowMode ? 'Slow 0.8× ON' : 'Slow 0.8×';
    $('trHintToggleBtn').classList.toggle('emerald-on', state.trHintOn);
    $('trHintToggleBtn').setAttribute('aria-pressed', String(state.trHintOn));
    $('trHintToggleLbl').textContent = state.trHintOn ? 'TR Hint ON' : 'TR Hint';

    renderSpotlight();
    renderStandings();
    renderDockPhase();
  }

  function renderSpotlight() {
    const card = $('spotlightCard');
    const stage = $('spotlightStage');
    const clip = currentClip();
    const roles = clip.roles || ['Voice 1', 'Voice 2'];
    const cheering = state.stagePhase === 'scoring';
    const rec = state.stagePhase === 'recording';

    card.dataset.state = rec ? 'recording' : cheering ? 'cheering' : 'ready';
    $('spotEyebrow').textContent = state.duetMode ? 'Duet Stage Spotlight' : 'Center Stage Spotlight';
    $('toggleDuetBtn').textContent = state.duetMode ? 'Switch to Solo' : 'Switch to Duet';
    $('swapRolesBtn').hidden = !state.duetMode;
    $('liveMicBar').hidden = !rec;

    const statusTxt = rec ? 'Speaking On Air' : cheering ? '✦ Cheering!' : 'Ready on Stage';
    const a1 = cast[state.actorIdx % cast.length];
    const a2 = cast[state.partnerIdx % cast.length];

    stage.classList.toggle('duet', state.duetMode);
    if (state.duetMode && a2) {
      stage.innerHTML = [
        { actor: a1, role: roles[0] },
        { actor: a2, role: roles[1] }
      ].map(({ actor, role }) => `
        <div class="spot-actor">
          <span class="role-chip">${esc(role)}</span>
          <div class="spot-ring"><img src="${esc(avatarOf(actor, cheering))}" alt="${esc(actor.name)}"></div>
          <div class="spot-name">${esc(actor.name)}</div>
          <div class="spot-status">${actor.score} pts · ${statusTxt}</div>
        </div>
      `).join('');
    } else if (a1) {
      stage.innerHTML = `
        <div class="spot-actor">
          <div class="spot-ring"><img src="${esc(avatarOf(a1, cheering))}" alt="${esc(a1.name)}"></div>
          <div class="spot-name">${esc(a1.name)}</div>
          <div class="spot-status">${a1.score} pts · ${statusTxt}</div>
        </div>
      `;
    }
  }

  function renderStandings() {
    const grid = $('standingsGrid');
    const sorted = cast.map((a, origIdx) => ({ a, origIdx })).sort((x, y) => y.a.score - x.a.score);
    grid.innerHTML = sorted.map(({ a, origIdx }, rank) => {
      const isAct = origIdx === state.actorIdx || (state.duetMode && origIdx === state.partnerIdx);
      return `
        <div class="st-row ${isAct ? 'active-turn' : ''}" data-pick-actor="${origIdx}" title="Tap to put on Center Stage">
          <span class="st-rank">${rank + 1}</span>
          <img class="st-av" src="${esc(avatarOf(a, false))}" alt="">
          <span class="st-name">${esc(a.name)}</span>
          <span class="st-pts">${a.score}</span>
        </div>
      `;
    }).join('');
  }

  function renderDockPhase() {
    $('dockReady').classList.toggle('active', state.stagePhase === 'ready' || state.stagePhase === 'countdown');
    $('dockRecording').classList.toggle('active', state.stagePhase === 'recording');
    $('dockScoring').classList.toggle('active', state.stagePhase === 'scoring');
    $('wordMatchPill').hidden = !(state.stagePhase === 'recording' || state.stagePhase === 'scoring');
    if (state.stagePhase === 'scoring') updateScoringReadout();
  }

  // =========================================================================
  // COUNTDOWN -> RECORDING ON AIR -> PLAYBACK & SCORING
  // =========================================================================
  function startCountdown() {
    pauseVideo();
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
    state.stagePhase = 'countdown';
    const sc = currentScene();
    const a1 = cast[state.actorIdx % cast.length];
    const a2 = cast[state.partnerIdx % cast.length];
    $('cdWho').textContent = state.duetMode && a2 ? `${a1.name} & ${a2.name} — Get Ready!` : `${a1.name} — Get Ready!`;
    $('cdQuote').textContent = `"${sc.en}"`;
    $('countdownOverlay').hidden = false;

    let n = 3;
    const showNum = (val) => {
      const el = $('cdNum');
      el.textContent = val;
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    };
    showNum(3);
    SFX.tick();

    state.cdTimer = setInterval(() => {
      n -= 1;
      if (n > 0) {
        showNum(n);
        SFX.tick();
      } else {
        clearInterval(state.cdTimer);
        state.cdTimer = null;
        $('countdownOverlay').hidden = true;
        SFX.go();
        beginRecording();
      }
    }, 850);
  }

  function cancelCountdown() {
    if (state.cdTimer) { clearInterval(state.cdTimer); state.cdTimer = null; }
    $('countdownOverlay').hidden = true;
    state.stagePhase = 'ready';
    renderDockPhase();
  }

  async function beginRecording() {
    state.stagePhase = 'recording';
    state.energyPct = 0;
    state.matchedWordSet = new Set();
    state.bonuses = { funniest: false, expression: false, crowd: false };
    state.recChunks = [];
    if (state.recBlobUrl) { URL.revokeObjectURL(state.recBlobUrl); state.recBlobUrl = null; }

    document.querySelectorAll('.tele-word').forEach((w) => w.classList.remove('active-cue', 'matched'));
    $('wordMatchPill').textContent = `0/${state.totalWords} words matched`;
    renderSpotlight();
    renderDockPhase();

    // Elapsed clock + gentle karaoke word cue progression
    state.recStartMs = performance.now();
    state.recElapsedTimer = setInterval(() => {
      const sec = ((performance.now() - state.recStartMs) / 1000).toFixed(1);
      $('recElapsedSub').textContent = `${sec}s elapsed · Tap Stop when finished`;
    }, 100);

    const words = document.querySelectorAll('.tele-word');
    let cueIdx = 0;
    if (words.length) words[0].classList.add('active-cue');
    state.cueTimer = setInterval(() => {
      if (!words.length) return;
      words.forEach((w) => w.classList.remove('active-cue'));
      cueIdx = Math.min(words.length - 1, cueIdx + 1);
      words[cueIdx].classList.add('active-cue');
    }, 620);

    // Microphone Recording + Live Energy Bar
    let peakEnergy = 0;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.micStream = stream;
      const ctx = getMicAudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const mr = new MediaRecorder(stream);
      state.mediaRecorder = mr;
      mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) state.recChunks.push(ev.data); };
      mr.onstop = () => {
        if (state.recChunks.length) {
          const blob = new Blob(state.recChunks, { type: mr.mimeType || 'audio/webm' });
          state.recBlobUrl = URL.createObjectURL(blob);
        }
      };
      mr.start();

      const meterLoop = () => {
        if (state.stagePhase !== 'recording') return;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const pct = Math.min(100, Math.round(Math.sqrt(sum / buf.length) * 420));
        if (pct > peakEnergy) peakEnergy = pct;
        state.energyPct = peakEnergy;
        $('liveEnergyPct').textContent = `${pct}% energy`;
        $('liveEnergyFill').style.transform = `scaleX(${Math.max(0.04, pct / 100).toFixed(3)})`;
        state.micRaf = requestAnimationFrame(meterLoop);
      };
      meterLoop();
    } catch (e) {
      $('liveEnergyPct').textContent = 'Teacher Judge Mode';
      $('liveEnergyFill').style.transform = 'scaleX(0.45)';
    }

    // Live Web Speech API word matching
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = true;
        rec.continuous = true;
        const targetTokens = tokenize(currentScene().en).map(cleanWord);
        rec.onresult = (ev) => {
          let spoken = '';
          for (let i = 0; i < ev.results.length; i++) {
            spoken += ' ' + ev.results[i][0].transcript;
          }
          const spokenSet = new Set(tokenize(spoken).map(cleanWord));
          const spans = document.querySelectorAll('.tele-word');
          targetTokens.forEach((tw, idx) => {
            if (tw && spokenSet.has(tw)) {
              state.matchedWordSet.add(idx);
              if (spans[idx]) spans[idx].classList.add('matched');
            }
          });
          $('wordMatchPill').textContent = `${state.matchedWordSet.size}/${targetTokens.length} words matched`;
        };
        rec.start();
        state.speechRec = rec;
      } catch (e) {}
    }
  }

  function stopRecordingAndScore() {
    stopAllRecordingAndTimers();
    const clip = currentClip();
    const maxPts = clip.maxPts || 100;
    const total = Math.max(1, state.totalWords);
    state.matchedCount = state.matchedWordSet.size;
    state.wordPct = Math.round((state.matchedCount / total) * 100);

    // Friendly non-punitive minimum floor (40% of maxPts, min 40 pts for trying!)
    const rawPct = Math.round(state.wordPct * 0.72 + Math.min(100, state.energyPct * 1.1) * 0.28);
    const floorPts = Math.max(40, Math.round(maxPts * 0.4));
    const computed = Math.round(floorPts + ((maxPts - floorPts) * Math.min(100, rawPct)) / 100);
    state.baseScore = Math.max(floorPts, Math.min(maxPts, Math.round(computed / 5) * 5));

    const slider = $('teacherScoreSlider');
    slider.min = floorPts;
    slider.max = maxPts;
    slider.value = state.baseScore;

    state.stagePhase = 'scoring';
    document.querySelectorAll('.bonus-pill').forEach((b) => {
      b.classList.remove('on');
      b.querySelector('.b-icon').textContent = '✦';
    });
    renderSpotlight();
    renderDockPhase();
    SFX.award();
    burstConfetti(45);
  }

  function stopAllRecordingAndTimers() {
    if (state.cdTimer) { clearInterval(state.cdTimer); state.cdTimer = null; }
    if (state.recElapsedTimer) { clearInterval(state.recElapsedTimer); state.recElapsedTimer = null; }
    if (state.cueTimer) { clearInterval(state.cueTimer); state.cueTimer = null; }
    if (state.micRaf) { cancelAnimationFrame(state.micRaf); state.micRaf = null; }
    if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
      try { state.mediaRecorder.stop(); } catch (e) {}
    }
    state.mediaRecorder = null;
    if (state.speechRec) { try { state.speechRec.stop(); } catch (e) {} state.speechRec = null; }
    if (state.micStream && !state.lobbyMicActive) {
      state.micStream.getTracks().forEach((t) => t.stop());
      state.micStream = null;
    }
    if (state.recAudioEl) { try { state.recAudioEl.pause(); } catch (e) {} }
    $('countdownOverlay').hidden = true;
  }

  function bonusTotal() {
    return Object.values(state.bonuses).filter(Boolean).length * 10;
  }

  function updateScoringReadout() {
    const clip = currentClip();
    const maxPts = clip.maxPts || 100;
    const bPts = bonusTotal();
    const total = state.baseScore + bPts;
    const ratio = state.baseScore / Math.max(1, maxPts);
    const headline = ratio >= 0.85 ? 'Standing Ovation Performance!' : ratio >= 0.65 ? 'Star Voice Actor!' : 'Brave Stage Debut!';

    $('scoreHeadline').textContent = headline;
    $('scoreMeta').textContent = `Performance: ${state.baseScore}/${maxPts} · Words ${state.wordPct}% · Energy ${state.energyPct}%`;
    $('roundPtsVal').textContent = `+${total}`;
    $('roundPtsBonus').textContent = bPts > 0 ? `Includes +${bPts} bonus` : 'Base score';
    $('awardNextActorBtn').textContent = `Award +${total} & Next Actor →`;
  }

  function playBackRecording() {
    if (!state.recBlobUrl) {
      // Fallback: play clear English model if no mic recording existed
      speakEnglishLine();
      return;
    }
    if (state.recAudioEl) { try { state.recAudioEl.pause(); } catch (e) {} }
    const audio = new Audio(state.recBlobUrl);
    state.recAudioEl = audio;
    if (state.syncVideoOn) {
      loadCurrentVideo(true, true); // Play muted clip synced with child's dubbed voice!
    }
    $('playBackLbl').textContent = 'Playing…';
    audio.onended = () => {
      $('playBackLbl').textContent = 'Play Back!';
      if (state.syncVideoOn) pauseVideo();
    };
    audio.play().catch(() => { $('playBackLbl').textContent = 'Play Back!'; });
  }

  function pickNaturalEnVoice() {
    if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') return null;
    const vs = window.speechSynthesis.getVoices() || [];
    if (!vs.length) return null;
    const prefs = ['Google US English', 'Natural', 'Aria', 'Jenny', 'Samantha'];
    for (const p of prefs) {
      const hit = vs.find((v) => v && /en[-_]?US/i.test(v.lang || '') && String(v.name || '').includes(p));
      if (hit) return hit;
    }
    return vs.find((v) => v && /en[-_]?US/i.test(v.lang || ''))
      || vs.find((v) => v && /^en/i.test(v.lang || ''))
      || null;
  }

  function speakEnglishLine() {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(currentScene().en);
      u.lang = 'en-US';
      u.rate = state.slowMode ? 0.78 : 0.88;
      u.pitch = 1.05;
      const v = pickNaturalEnVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function awardCurrentTurn(advanceRound) {
    const bCount = Object.values(state.bonuses).filter(Boolean).length;
    const pts = state.baseScore + bCount * 10;
    const a1 = cast[state.actorIdx % cast.length];
    if (a1) {
      a1.score += pts;
      a1.turns = (a1.turns || 0) + 1;
      a1.bonuses = (a1.bonuses || 0) + bCount;
      awardPlatformXp(a1, Math.max(5, Math.round(pts / 10)));
    }
    if (state.duetMode) {
      const a2 = cast[state.partnerIdx % cast.length];
      if (a2 && a2 !== a1) {
        a2.score += pts;
        a2.turns = (a2.turns || 0) + 1;
        a2.bonuses = (a2.bonuses || 0) + bCount;
        awardPlatformXp(a2, Math.max(5, Math.round(pts / 10)));
      }
    }

    SFX.award();
    burstConfetti(35);

    // Advance turn or round
    state.stagePhase = 'ready';
    if (advanceRound) {
      state.roundIdx = (state.roundIdx + 1) % clips.length;
      state.sceneIdx = 0;
      state.duetMode = currentClip().mode === 'duet';
      loadCurrentVideo(false);
    } else {
      state.actorIdx = (state.actorIdx + (state.duetMode ? 2 : 1)) % cast.length;
      state.partnerIdx = (state.actorIdx + 1) % cast.length;
    }
    renderStage();
  }

  function awardPlatformXp(actor, xpAmt) {
    try {
      if (hostStore && typeof hostStore.giveXP === 'function' && actor.studentId) {
        hostStore.giveXP(actor.studentId, xpAmt, 'Voice Actor Showdown', 'Teacher', { category: 'positive', icon: '🎬' });
      }
      window.dispatchEvent(new CustomEvent('eaa:award-xp', { detail: { name: actor.name, xp: xpAmt, source: 'voice-actor-showdown' } }));
    } catch (e) {}
  }

  // =========================================================================
  // SLIDE-OVER DRAWER: LESSON CLIPS & MP4 BACKUPS
  // =========================================================================
  function openClipsDrawer() {
    renderClipsDrawer();
    $('clipsDrawerBackdrop').hidden = false;
  }
  function closeClipsDrawer() {
    $('clipsDrawerBackdrop').hidden = true;
  }
  function renderClipsDrawer() {
    $('drawerClipsList').innerHTML = clips.map((c, idx) => {
      const hasMp4 = !!state.localVideos[c.id];
      const quote = c.scenes ? `4 Scenes: "${c.scenes[0].en}" …` : `"${c.en}"`;
      return `
        <div class="drawer-clip ${idx === state.roundIdx ? 'current' : ''}">
          <div class="dc-top">
            <div class="dc-title">${idx + 1}. ${esc(c.title)}</div>
            <button type="button" class="btn-gold sm" data-load-round="${idx}">Load Round</button>
          </div>
          <div class="dc-quote">${esc(quote)}</div>
          <div class="dc-acts">
            <span class="dc-src">${hasMp4 ? '✅ Local MP4 attached' : `YouTube ID: ${esc(c.ytId)}`}</span>
            <label class="ctrl-btn subtle">
              <span>Attach MP4</span>
              <input type="file" accept="video/mp4,video/webm" data-attach-mp4="${esc(c.id)}" hidden>
            </label>
          </div>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // GRAND FINALE PODIUM
  // =========================================================================
  function renderPodium() {
    const sorted = cast.slice().sort((a, b) => b.score - a.score);
    const order = [
      { idx: 1, rank: 2, badge: '2nd Place' },
      { idx: 0, rank: 1, badge: '👑 Grand Champion' },
      { idx: 2, rank: 3, badge: '3rd Place' }
    ];
    $('podiumStage').innerHTML = order.map(({ idx, rank, badge }) => {
      const a = sorted[idx];
      if (!a) return '';
      return `
        <div class="pod-col rank-${rank}">
          <div class="pod-av"><img src="${esc(avatarOf(a, true))}" alt="${esc(a.name)}"></div>
          <div class="pod-badge">${badge}</div>
          <div class="pod-name">${esc(a.name)}</div>
          <div class="pod-pts">${a.score} pts</div>
          <div class="pod-pedestal">
            <div class="pod-rank-num">#${rank}</div>
            <div class="pod-stats">${a.turns || 0} ${(a.turns || 0) === 1 ? 'turn' : 'turns'} · ${a.bonuses || 0} ${(a.bonuses || 0) === 1 ? 'bonus' : 'bonuses'}</div>
          </div>
        </div>
      `;
    }).join('');

    const rest = sorted.slice(3);
    $('castHonors').hidden = rest.length === 0;
    $('honorsGrid').innerHTML = rest.map((a, i) => `
      <div class="honor-chip">
        <span>#${i + 4}</span>
        <img src="${esc(avatarOf(a, true))}" alt="">
        <span>${esc(a.name)}</span>
        <span style="color:var(--gold)">${a.score} pts</span>
      </div>
    `).join('');
  }

  // =========================================================================
  // EVENT WIRING
  // =========================================================================
  $('brandBtn').onclick = () => showView('lobby');
  document.querySelectorAll('.nav-tab[data-view]').forEach((btn) => {
    btn.onclick = () => showView(btn.dataset.view);
  });
  $('navClipsBtn').onclick = openClipsDrawer;
  $('lobbyManageClipsBtn').onclick = openClipsDrawer;
  $('closeDrawerBtn').onclick = closeClipsDrawer;
  $('clipsDrawerBackdrop').onclick = (e) => { if (e.target === $('clipsDrawerBackdrop')) closeClipsDrawer(); };

  $('stageFxBtn').onclick = () => {
    state.fxOn = !state.fxOn;
    $('stageFxBtn').classList.toggle('on', state.fxOn);
    $('stageFxLbl').textContent = state.fxOn ? 'Stage FX On' : 'Stage FX Off';
    if (state.fxOn) SFX.click();
  };
  function toggleFullscreen() {
    let inIframe = false;
    try { inIframe = window.parent && window.parent !== window; } catch (e) { inIframe = true; }
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      try {
        const pr = req.call(el);
        if (pr && typeof pr.catch === 'function') {
          pr.catch(() => {
            if (inIframe) try { window.parent.postMessage({ type: 'eaa:request-fullscreen', action: 'toggle' }, '*'); } catch (e) {}
          });
        }
        return;
      } catch (e) {}
    }
    if (inIframe) {
      try { window.parent.postMessage({ type: 'eaa:request-fullscreen', action: 'toggle' }, '*'); } catch (e) {}
    }
  }

  function syncFullscreenUi() {
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const btn = $('fsBtn');
    if (btn) {
      btn.classList.toggle('on', isFs);
      btn.setAttribute('aria-pressed', String(isFs));
      btn.title = isFs ? 'Exit Fullscreen Smartboard (F)' : 'Fullscreen Smartboard (F)';
      const lbl = $('fsBtnLbl');
      if (lbl) lbl.textContent = isFs ? 'Exit Full' : 'Fullscreen';
    }
    resizeConfetti();
    setTimeout(resizeConfetti, 120);
  }

  $('fsBtn').onclick = () => {
    SFX.click();
    toggleFullscreen();
  };
  document.addEventListener('fullscreenchange', syncFullscreenUi);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUi);
  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if (!isTyping && (e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  // Lobby events
  $('lobbyMicBtn').onclick = toggleLobbyMic;
  $('lobbyCastGrid').onclick = (e) => {
    const delBtn = e.target.closest('[data-del]');
    if (delBtn) {
      const i = +delBtn.dataset.del;
      if (cast.length > 2) { cast.splice(i, 1); state.actorIdx = 0; state.partnerIdx = 1; renderLobby(); }
      return;
    }
    const cycBtn = e.target.closest('[data-cycle]');
    if (cycBtn) {
      const i = +cycBtn.dataset.cycle;
      cast[i].avatarIdx = ((cast[i].avatarIdx || 0) + 1) % AVATARS.length;
      cast[i].manualAvatar = true;
      SFX.click();
      renderLobby();
    }
  };
  $('addActorForm').onsubmit = (e) => {
    e.preventDefault();
    const nm = $('newActorInput').value.trim();
    if (!nm) return;
    cast.push({ id: 'cast-' + Date.now(), name: nm, avatarIdx: cast.length % AVATARS.length, score: 0, turns: 0, bonuses: 0 });
    $('newActorInput').value = '';
    SFX.click();
    renderLobby();
  };
  $('syncRosterBtn').onclick = () => {
    if (!hostStore) return;
    try {
      const cls = hostStore.getActiveClass && hostStore.getActiveClass();
      const pupils = cls && hostStore.getStudentsByClass ? hostStore.getStudentsByClass(cls.id) : [];
      if (pupils && pupils.length) {
        cast = pupils.slice(0, 12).map((p, idx) => ({
          id: p.id,
          studentId: p.id,
          name: (p.firstName || p.name || `Actor ${idx + 1}`).split(' ')[0],
          avatarIdx: idx % AVATARS.length,
          score: 0,
          turns: 0,
          bonuses: 0
        }));
        state.actorIdx = 0;
        state.partnerIdx = Math.min(1, cast.length - 1);
        SFX.go();
        renderLobby();
      }
    } catch (e) {}
  };
  $('lobbyLineupList').onclick = (e) => {
    const btn = e.target.closest('[data-pick-round]');
    if (!btn) return;
    state.roundIdx = +btn.dataset.pickRound;
    state.sceneIdx = 0;
    state.duetMode = currentClip().mode === 'duet';
    SFX.click();
    renderLobby();
  };
  $('startShowdownBtn').onclick = () => {
    state.duetMode = currentClip().mode === 'duet';
    state.stagePhase = 'ready';
    SFX.go();
    showView('stage');
  };

  // Stage navigation & controls
  $('prevRoundBtn').onclick = () => {
    stopAllRecordingAndTimers();
    state.roundIdx = (state.roundIdx - 1 + clips.length) % clips.length;
    state.sceneIdx = 0;
    state.duetMode = currentClip().mode === 'duet';
    state.stagePhase = 'ready';
    SFX.click();
    renderStage();
    loadCurrentVideo(false);
  };
  $('nextRoundBtn').onclick = () => {
    stopAllRecordingAndTimers();
    state.roundIdx = (state.roundIdx + 1) % clips.length;
    state.sceneIdx = 0;
    state.duetMode = currentClip().mode === 'duet';
    state.stagePhase = 'ready';
    SFX.click();
    renderStage();
    loadCurrentVideo(false);
  };
  $('sceneBar').onclick = (e) => {
    const btn = e.target.closest('[data-scene]');
    if (!btn) return;
    stopAllRecordingAndTimers();
    state.sceneIdx = +btn.dataset.scene;
    state.duetMode = currentScene().mode === 'duet';
    state.stagePhase = 'ready';
    SFX.click();
    renderStage();
    loadCurrentVideo(false);
  };
  $('playClipBarBtn').onclick = () => loadCurrentVideo(true, false);
  $('replayClipBtn').onclick = () => loadCurrentVideo(true, false);
  $('hearLineBtn').onclick = speakEnglishLine;
  $('slowToggleBtn').onclick = () => {
    state.slowMode = !state.slowMode;
    $('videoSlowBadge').hidden = !state.slowMode;
    try { if (ytPlayer && ytPlayer.setPlaybackRate) ytPlayer.setPlaybackRate(state.slowMode ? 0.8 : 1); } catch (e) {}
    const v = $('localVideoEl'); if (v) v.playbackRate = state.slowMode ? 0.8 : 1;
    SFX.click();
    renderStage();
  };
  $('trHintToggleBtn').onclick = () => {
    state.trHintOn = !state.trHintOn;
    SFX.click();
    renderStage();
  };
  $('stageMp4Input').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    state.localVideos[currentClip().id] = URL.createObjectURL(f);
    loadCurrentVideo(true, false);
  };

  // Spotlight & Standings controls
  $('toggleDuetBtn').onclick = () => {
    state.duetMode = !state.duetMode;
    if (state.partnerIdx === state.actorIdx) state.partnerIdx = (state.actorIdx + 1) % cast.length;
    SFX.click();
    renderStage();
  };
  $('swapRolesBtn').onclick = () => {
    const tmp = state.actorIdx;
    state.actorIdx = state.partnerIdx;
    state.partnerIdx = tmp;
    SFX.click();
    renderStage();
  };
  $('changeActorBtn').onclick = () => {
    state.actorIdx = (state.actorIdx + 1) % cast.length;
    if (state.partnerIdx === state.actorIdx) state.partnerIdx = (state.actorIdx + 1) % cast.length;
    SFX.click();
    renderStage();
  };
  $('standingsGrid').onclick = (e) => {
    const row = e.target.closest('[data-pick-actor]');
    if (!row) return;
    state.actorIdx = +row.dataset.pickActor;
    if (state.partnerIdx === state.actorIdx) state.partnerIdx = (state.actorIdx + 1) % cast.length;
    SFX.click();
    renderStage();
  };
  $('finishPodiumBtn').onclick = () => showView('podium');

  // Dock Phase Actions
  $('goRecordBtn').onclick = startCountdown;
  $('cdCancelBtn').onclick = cancelCountdown;
  $('stopRecordBtn').onclick = stopRecordingAndScore;
  $('playBackBtn').onclick = playBackRecording;
  $('syncVideoToggleBtn').onclick = () => {
    state.syncVideoOn = !state.syncVideoOn;
    $('syncVideoToggleBtn').classList.toggle('on', state.syncVideoOn);
    $('syncVideoLbl').textContent = state.syncVideoOn ? 'Sync Video: ON' : 'Sync Video: OFF';
  };
  $('teacherScoreSlider').oninput = (e) => {
    state.baseScore = +e.target.value;
    updateScoringReadout();
  };
  $('adjMinusBtn').onclick = () => {
    const s = $('teacherScoreSlider');
    state.baseScore = Math.max(+s.min, state.baseScore - 5);
    s.value = state.baseScore;
    updateScoringReadout();
  };
  $('adjPlusBtn').onclick = () => {
    const s = $('teacherScoreSlider');
    state.baseScore = Math.min(+s.max, state.baseScore + 5);
    s.value = state.baseScore;
    updateScoringReadout();
  };
  document.querySelectorAll('.bonus-pill').forEach((btn) => {
    btn.onclick = () => {
      const k = btn.dataset.bonus;
      state.bonuses[k] = !state.bonuses[k];
      btn.classList.toggle('on', state.bonuses[k]);
      btn.querySelector('.b-icon').textContent = state.bonuses[k] ? '✓' : '✦';
      if (state.bonuses[k]) { SFX.bonus(); burstConfetti(28); }
      updateScoringReadout();
    };
  });
  $('retryTurnBtn').onclick = () => {
    state.stagePhase = 'ready';
    renderStage();
  };
  $('awardNextActorBtn').onclick = () => awardCurrentTurn(false);
  $('awardNextRoundBtn').onclick = () => awardCurrentTurn(true);

  // Drawer Actions
  $('drawerClipsList').onclick = (e) => {
    const btn = e.target.closest('[data-load-round]');
    if (!btn) return;
    state.roundIdx = +btn.dataset.loadRound;
    state.sceneIdx = 0;
    state.duetMode = currentClip().mode === 'duet';
    state.stagePhase = 'ready';
    closeClipsDrawer();
    showView('stage');
  };
  $('drawerClipsList').onchange = (e) => {
    const inp = e.target.closest('[data-attach-mp4]');
    if (!inp || !inp.files || !inp.files[0]) return;
    state.localVideos[inp.dataset.attachMp4] = URL.createObjectURL(inp.files[0]);
    renderClipsDrawer();
    if (state.view === 'stage') loadCurrentVideo(false);
  };
  $('customClipForm').onsubmit = (e) => {
    e.preventDefault();
    const title = $('ccTitle').value.trim();
    const ytId = extractYtId($('ccYtUrl').value);
    const en = $('ccEn').value.trim();
    const tr = $('ccTr').value.trim();
    const start = Math.max(0, parseInt($('ccStart').value, 10) || 0);
    const end = Math.max(start + 2, parseInt($('ccEnd').value, 10) || start + 10);
    if (!title || !en) return;
    clips.push({
      id: 'custom-' + Date.now(),
      round: clips.length + 1,
      short: title.slice(0, 8),
      difficulty: 'Custom',
      mode: 'solo',
      maxPts: 150,
      title,
      ytId,
      start,
      end,
      en,
      tr,
      tip: 'Bring big voice-actor energy to this custom clip!'
    });
    $('customClipForm').reset();
    SFX.go();
    renderClipsDrawer();
    if (state.view === 'lobby') renderLobby();
  };

  // Podium Actions
  $('encoreBtn').onclick = () => { SFX.win(); burstConfetti(100); };
  $('keepPlayingBtn').onclick = () => showView('stage');
  $('playAgainBtn').onclick = () => {
    cast.forEach((a) => { a.score = 0; a.turns = 0; a.bonuses = 0; });
    state.roundIdx = 0;
    state.sceneIdx = 0;
    state.actorIdx = 0;
    state.partnerIdx = 1;
    state.stagePhase = 'ready';
    showView('lobby');
  };

  // Init
  renderLobby();
})();
