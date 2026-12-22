/* Wednesday Live Missions Studio — App Controller
 * 100dvh Smartboard Show for 3B, 4B, 4A (Wed 23 Dec 2026)
 * Zero raw OS emoji chrome — crisp 1.8px-2px inline SVG icons only.
 * Palm-brush debounce (~280ms) on buttons for classroom smartboards.
 */

(function () {
  const DATA = window.WED_DATA;
  const AUDIO = window.WED_AUDIO;

  /* Crisp geometric inline SVG icons (zero emoji chrome, zero character blobs) */
  const IC = {
    play:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    reset:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    speaker:  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    spark:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/></svg>',
    check:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    swap:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
    print:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    door:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg>',
    eye:      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    shuffle:  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/></svg>',
    rocket:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/></svg>',
    compass:  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    freeze:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4m12-12-4 4-4-4m0 16 4-4 4 4"/></svg>',
    up:       '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    down:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    star:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    flame:    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/></svg>',
    drop:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>',
    bolt:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    leaf:     '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    ext:      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    pen:      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    cloudRain:'<svg class="ic" style="width:76px;height:76px;stroke-width:1.8" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v2M12 17v4M16 19v2"/></svg>',
    linkChain:'<svg class="ic" style="width:76px;height:76px;stroke-width:1.8" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
  };

  /* App State */
  const MISSION_ROUND_SECS = 300; // 5:00 per round (B1)
  const EXIT_TIMER_SECS = 240;    // 4:00 calm writing timer (B1)
  const STORE_KEY = 'eaa_wed_live_v2';
  const params = new URLSearchParams(window.location.search);
  const rawCls = (params.get('class') || '3b').toUpperCase();
  const initialClass = DATA.classes[rawCls] ? rawCls : '3B';

  const state = {
    cls: initialClass,
    stage: 1,
    visited: { 1: true },
    qwFlipped: {},
    poll: [0, 0, 0],
    videoFrozen: false,
    heroSpotlight: false,
    // Stage 2
    cafeTab: 'menu',
    cafeActive: 'cocoa',
    spotMode: 'easy',
    spotOpen: {},
    tradeIdx: 0,
    tradeRevealed: false,
    tradePicked: null,
    aiIdx: 0,
    aiSeen: {},
    aiRevealed: false,
    aiRevealedMap: {},
    // Stage 3
    missionChoice: 'A',
    demoActiveIdx: -1,
    missionRound: 1,
    missionSecs: MISSION_ROUND_SECS,
    missionRunning: false,
    // Stage 4
    spotTeamIdx: 0,
    spotTeamsDone: [],
    stageSecs: 45,
    stagePreset: 45,
    stageRunning: false,
    judgeChecks: { loud: false, full: false, kind: false },
    coachAwarded: false,
    // Stage 5
    exitTab: 'door',
    lieRevealed: false,
    showWordBank: true,
    exitSecs: EXIT_TIMER_SECS,
    exitRunning: false,
    writingXpGiven: false,
    // Stage 6 Corners
    cornerIdx: 0,
    cornerRevealed: false,
    // Persistent scores per class
    scores: {
      '3B': { pink: 0, blue: 0, yellow: 0, green: 0, lantern: 10 },
      '4B': { pink: 0, blue: 0, yellow: 0, green: 0, lantern: 10 },
      '4A': { pink: 0, blue: 0, yellow: 0, green: 0, lantern: 10 }
    }
  };

  function loadScores() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && saved['3B'] && saved['4B'] && saved['4A']) {
        state.scores = saved;
      }
    } catch (_) {}
  }
  function saveScores() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.scores)); } catch (_) {}
  }
  loadScores();

  /* Palm-brush debounce (~280ms) */
  let lastTapAt = 0;
  function guardTap() {
    const now = Date.now();
    if (now - lastTapAt < 220) return false;
    lastTapAt = now;
    return true;
  }

  /* Helpers */
  const el = (id) => document.getElementById(id);
  const clsData = () => DATA.classes[state.cls];
  const scoreObj = () => state.scores[state.cls];

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  let toastTimer = null;
  function showToast(msg, ms) {
    const t = el('xp-toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-show'), ms || 1800);
  }

  function awardTeam(teamId, pts, bumpLantern = 0, label = '') {
    const s = scoreObj();
    s[teamId] = (s[teamId] || 0) + pts;
    if (bumpLantern) s.lantern = Math.min(100, (s.lantern || 0) + bumpLantern);
    saveScores();
    renderTeams();
    const card = document.querySelector(`.team-card[data-team="${teamId}"]`);
    if (card) {
      card.classList.remove('is-bump');
      void card.offsetWidth;
      card.classList.add('is-bump');
      setTimeout(() => card.classList.remove('is-bump'), 240);
    }
    const team = DATA.teams.find((t) => t.id === teamId);
    showToast(`${team ? team.name : 'Team'} +${pts} points${label ? ' · ' + label : ''}`);
  }

  function chargeLantern(amount, msg) {
    const s = scoreObj();
    s.lantern = Math.min(100, (s.lantern || 0) + amount);
    saveScores();
    renderTeams();
    if (msg) showToast(msg);
  }

  /* Single ticking interval for all timers */
  setInterval(() => {
    let changed = false;
    if (state.missionRunning) {
      state.missionSecs = Math.max(0, state.missionSecs - 1);
      const clock = el('mission-clock');
      if (clock) {
        clock.textContent = fmtTime(state.missionSecs);
        clock.classList.toggle('is-low', state.missionSecs <= 20);
      }
      if (state.missionSecs === 0) {
        state.missionRunning = false;
        AUDIO.playSfx('bell');
        if (state.missionRound === 1) {
          openSwitchOverlay();
        } else {
          chargeLantern(10, 'Round 2 complete! Freeze and sit down! Lantern +10%');
          AUDIO.playSfx('cheer');
        }
        changed = true;
      }
    }
    if (state.stageRunning) {
      state.stageSecs = Math.max(0, state.stageSecs - 1);
      const sClock = el('stage-clock');
      if (sClock) {
        sClock.textContent = fmtTime(state.stageSecs);
        sClock.classList.toggle('is-low', state.stageSecs <= 10);
      }
      if (state.stageSecs === 0) {
        state.stageRunning = false;
        AUDIO.playSfx('bell');
        changed = true;
      }
    }
    if (state.exitRunning) {
      state.exitSecs = Math.max(0, state.exitSecs - 1);
      const eClock = el('exit-clock');
      if (eClock) {
        eClock.textContent = fmtTime(state.exitSecs);
        eClock.classList.toggle('is-low', state.exitSecs <= 30);
      }
      if (state.exitSecs === 0) {
        state.exitRunning = false;
        AUDIO.playSfx('bell');
        showToast('Exit Time! Read your sentence at the door!');
        changed = true;
      }
    }
    if (changed) renderStage();
  }, 1000);

  /* Switch Roles Celebration Overlay */
  function openSwitchOverlay() {
    AUDIO.playVoice('cue_switch', 'Ding ding! Freeze! Now switch roles! Shopkeepers become customers, vets become rescuers, and let us go again!');
    el('celeb-badge').textContent = 'ROUND 1 COMPLETE';
    el('celeb-title').textContent = 'SWITCH ROLES!';
    el('celeb-sub').textContent = 'Freeze, swap props & cards with your partner, and get ready for Round 2!';
    el('btn-celeb-go').hidden = false;
    el('celebration-overlay').hidden = false;
  }

  /* Render Persistent Chrome */
  function renderStepRail() {
    const rail = el('step-rail');
    rail.innerHTML = DATA.stages.map((st) => {
      const active = st.id === state.stage ? ' is-active' : '';
      const done = st.id !== state.stage && state.visited[st.id] ? ' is-done' : '';
      return `<button type="button" class="step-pill${active}${done}" data-stage="${st.id}" title="${esc(st.title)} (${st.mins})">
        <span class="s-num">${st.id}</span>
        <span class="s-lbl">${esc(st.short)}</span>
      </button>`;
    }).join('');
    rail.querySelectorAll('.step-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!guardTap()) return;
        AUDIO.playSfx('tap');
        goStage(Number(btn.dataset.stage));
      });
    });
  }

  function renderTeams() {
    const s = scoreObj();
    el('teams-strip').innerHTML = DATA.teams.map((t) => {
      return `<div class="team-card" data-team="${t.id}" style="--tc:${t.color};--tc-dk:${t.dark}">
        <div class="team-meta">
          <span class="team-crest">${IC[t.crest]}</span>
          <div class="team-names">
            <b>${t.name}</b>
            <strong class="tnum">${s[t.id] || 0}</strong>
          </div>
        </div>
        <div class="team-btns">
          <button type="button" class="xp-mini-btn" data-add-team="${t.id}" data-pts="5">+5</button>
          <button type="button" class="xp-mini-btn plus10" data-add-team="${t.id}" data-pts="10">+10</button>
        </div>
      </div>`;
    }).join('');
    el('teams-strip').querySelectorAll('[data-add-team]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!guardTap()) return;
        AUDIO.playSfx('coin');
        awardTeam(btn.dataset.addTeam, Number(btn.dataset.pts), 2);
      });
    });
    const pct = Math.min(100, Math.round(s.lantern || 0));
    el('lantern-pct').textContent = pct + '%';
    el('lantern-fill').style.width = pct + '%';
  }

  function renderClassSwitcher() {
    el('studio-shell').dataset.class = state.cls;
    document.querySelectorAll('.cls-btn').forEach((b) => {
      const on = b.dataset.cls === state.cls;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    el('btn-prev').disabled = state.stage <= 1;
    el('btn-next').disabled = state.stage >= 6;
  }

  function renderGuide() {
    const d = clsData();
    el('guide-title').textContent = `${d.label} · ${d.schedule}`;
    el('guide-body').innerHTML = `
      <div class="guide-block">
        <h3>${esc(d.themeTitle)}</h3>
        <p>Keep all speaking whole-class first, then pair/table missions with 2-round role switching. Never leave one pupil standing while 25 watch passively.</p>
      </div>
      <div class="guide-block is-xp-note">
        <h3>Points &amp; XP</h3>
        <p>Lesson points stay here. Give real XP on the Give XP page.</p>
      </div>
      ${d.guide.map((g) => `<div class="guide-block"><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p></div>`).join('')}
    `;
  }

  /* ============================================================
     STAGE RENDERERS
     ============================================================ */
  function stageHeadHtml(d, st, extraHtml = '') {
    return `<div class="stage-head">
      <div class="stage-head-left">
        <span class="stage-badge">${d.code} · Stage ${st.id}</span>
        <h1 class="stage-title">${esc(st.title)} — ${esc(d.themeTitle)}</h1>
        <span class="stage-meta-pill">${st.mins}</span>
      </div>
      <div class="stage-head-actions">${extraHtml}</div>
    </div>`;
  }

  function renderStage1(d, st) {
    const qwHtml = DATA.questionWords.map((q, idx) => {
      const fl = state.qwFlipped[idx] ? ' is-flipped' : '';
      return `<button type="button" class="qw-card${fl}" data-qw="${idx}">
        <span class="qw-word">${q.word}</span>
        <span class="qw-gesture">${esc(q.gesture)}</span>
        <span class="qw-answer">${esc(q.answer)}</span>
        <span class="qw-ex">${esc(q.example)}</span>
      </button>`;
    }).join('');

    let heroHtml = '';
    let hookBtns = '';

    if (d.code === '4A' && d.heroVideo) {
      heroHtml = `<div class="hero-media-box${state.videoFrozen ? ' is-frozen' : ''}" id="hero-box">
        <video id="hook-video" src="${d.heroVideo}" poster="${d.heroArt}" playsinline preload="metadata"></video>
        <div class="freeze-banner" id="freeze-banner"${state.videoFrozen ? '' : ' hidden'}>${IC.freeze} FREEZE! What happens next? Hold up 1, 2, or 3 fingers!</div>
        <div class="hero-caption-bar">
          <span>${esc(d.heroCaption)}</span>
        </div>
      </div>`;
      hookBtns = `
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn-3d btn-teal btn-sm" id="btn-vid-play">${IC.play}<span>Play Trailer</span></button>
          <button type="button" class="btn-3d btn-gold btn-sm" id="btn-vid-freeze">${IC.freeze}<span>${state.videoFrozen ? 'Resume' : 'FREEZE AT CLIMAX'}</span></button>
        </div>
        <div class="poll-pills" aria-label="1-2-3 Finger Prediction Poll">
          <button type="button" class="poll-btn" data-poll="0">1 · Fly home <span class="poll-count">${state.poll[0]}</span></button>
          <button type="button" class="poll-btn" data-poll="1">2 · See vet <span class="poll-count">${state.poll[1]}</span></button>
          <button type="button" class="poll-btn" data-poll="2">3 · Bring gift <span class="poll-count">${state.poll[2]}</span></button>
        </div>`;
    } else if (d.code === '4B') {
      heroHtml = `<div class="hero-media-box">
        <div class="hero-split-reveal">
          <div class="split-pane">
            <img src="${d.heroArt}" alt="Barter market with farmers">
            <span class="split-tag">BEFORE: Barter Trade</span>
          </div>
          <div class="split-pane">
            <img src="${d.heroAltArt}" alt="Shell market trading">
            <span class="split-tag">THEN: First Money</span>
          </div>
        </div>
      </div>`;
      hookBtns = `<span class="stage-meta-pill">${esc(d.heroCaption)}</span>
        <button type="button" class="btn-3d btn-gold btn-sm" id="btn-hook-voice">${IC.speaker}<span>Play Hook Story</span></button>`;
    } else {
      heroHtml = `<div class="hero-media-box${state.heroSpotlight ? ' is-spotlight' : ''}" id="hero-box">
        <img src="${d.heroArt}" alt="Winter Street Café market">
        <div class="hero-caption-bar">
          <span>${esc(d.heroCaption)}</span>
          <span class="stage-meta-pill">Tap to zoom</span>
        </div>
      </div>`;
      hookBtns = `<button type="button" class="btn-3d btn-cream btn-sm" id="btn-hero-zoom">${IC.eye}<span>${state.heroSpotlight ? 'Reset View' : 'Spotlight Zoom'}</span></button>
        <button type="button" class="btn-3d btn-gold btn-sm" id="btn-hook-voice">${IC.speaker}<span>Play Hook Story</span></button>`;
    }

    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, `<button type="button" class="btn-3d btn-teal btn-sm" id="btn-hook-vo-top">${IC.speaker}<span>Host Voice</span></button>`)}
      <div class="stage-body s1-grid">
        <section class="panel-card">
          <div class="panel-kicker">${IC.spark} 2-Minute Gesture Warm-Up</div>
          <h2 class="panel-title">Question Words Sprint</h2>
          <div class="qw-grid">${qwHtml}</div>
        </section>
        <section class="panel-card">
          <div class="panel-kicker">${IC.eye} Real-World Scene Reveal</div>
          <h2 class="panel-title">${d.code === '4A' ? 'Pixar Story Trailer' : d.code === '4B' ? 'Barter vs. Money Mystery' : 'Winter Street Café Spotlight'}</h2>
          ${heroHtml}
          <div class="hook-controls">${hookBtns}</div>
        </section>
      </div>
    </div>`;
  }

  function renderStage2(d, st) {
    if (d.drillMode === 'cafe') {
      const subBar = `<div class="subtab-bar">
        <button type="button" class="subtab-btn${state.cafeTab === 'menu' ? ' is-active' : ''}" data-cafetab="menu">Café Hotspots</button>
        <button type="button" class="subtab-btn${state.cafeTab === 'spot' ? ' is-active' : ''}" data-cafetab="spot">Spot-6 Reveal</button>
      </div>`;

      if (state.cafeTab === 'spot') {
        const set = d.spotSets[state.spotMode];
        return `<div class="stage-wrap">
          ${stageHeadHtml(d, st, subBar)}
          <section class="panel-card" style="flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap">
              <div class="panel-kicker" style="margin:0">${IC.eye} Whole-Class Spot-6 Race · ${esc(set.title)}</div>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn-3d btn-sm${state.spotMode === 'easy' ? ' btn-gold' : ' btn-cream'}" data-spotmode="easy">Easy</button>
                <button type="button" class="btn-3d btn-sm${state.spotMode === 'hard' ? ' btn-gold' : ' btn-cream'}" data-spotmode="hard">Hard</button>
                <button type="button" class="btn-3d btn-sm btn-teal" id="btn-spot-all">Reveal All</button>
              </div>
            </div>
            <div class="spot-wrap">
              <div class="spot-imgs">
                <div class="spot-frame"><img src="${set.imgA}" alt="Scene A"><span class="spot-label">Picture A</span></div>
                <div class="spot-frame"><img src="${set.imgB}" alt="Scene B"><span class="spot-label">Picture B</span></div>
              </div>
              <div class="spot-clues">
                ${set.clues.map((c, i) => {
                  const key = state.spotMode + '_' + i;
                  const open = !!state.spotOpen[key];
                  return `<button type="button" class="clue-chip${open ? ' is-open' : ''}" data-clue="${key}">${open ? esc(c) : 'Clue ' + (i + 1) + ' · Tap'}</button>`;
                }).join('')}
              </div>
            </div>
          </section>
        </div>`;
      }

      const activeItem = d.cafeHotspots.find((h) => h.id === state.cafeActive) || d.cafeHotspots[0];
      return `<div class="stage-wrap">
        ${stageHeadHtml(d, st, subBar)}
        <div class="stage-body cafe-drill-grid">
          <section class="panel-card">
            <div class="panel-kicker">${IC.spark} Tap Any Counter Item · Whole Class Echo!</div>
            <div class="hotspot-stage">
              <img src="../season2-winter-speaking/art/g3_cafe_menu.webp" alt="Winter Street Café Menu Counter">
              ${d.cafeHotspots.filter((h) => h.x !== null && h.y !== null).map((h) => `<button type="button" class="hotspot-pin${h.id === activeItem.id ? ' is-active' : ''}" style="left:${h.x}%;top:${h.y}%" data-hotspot="${h.id}">${h.label}</button>`).join('')}
            </div>
          </section>
          <section class="panel-card">
            <div class="panel-kicker">${IC.speaker} Polite Ordering Menu</div>
            <h2 class="panel-title">Say It Together Loudly!</h2>
            <div class="cafe-menu-list">
              ${d.cafeHotspots.map((h) => `<button type="button" class="cafe-item-btn${h.id === activeItem.id ? ' is-active' : ''}${h.img ? '' : ' no-pic'}${h.isLookSay ? ' is-looksay' : ''}" data-hotspot="${h.id}">
                ${h.img ? `<img class="cafe-item-pic" src="${h.img}" alt="">` : ''}
                <span class="cafe-item-name">${h.label ? h.label + '. ' : ''}${esc(h.name)}</span>
                <span class="cafe-item-price">${h.price ? esc(h.price) : 'Look and say'}</span>
              </button>`).join('')}
            </div>
            <div class="cafe-echo-box" id="cafe-echo-box">"${esc(activeItem.phrase)}"</div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button type="button" class="btn-3d btn-gold btn-sm" style="flex:1" id="btn-cafe-speak">${IC.speaker}<span>Say Phrase</span></button>
              <button type="button" class="btn-3d btn-green btn-sm" id="btn-cafe-cheer">${IC.check}<span>Great Echo!</span></button>
            </div>
          </section>
        </div>
      </div>`;
    }

    if (d.drillMode === 'trade') {
      const r = d.tradeRounds[state.tradeIdx];
      return `<div class="stage-wrap">
        ${stageHeadHtml(d, st, `<span class="stage-meta-pill">Round ${state.tradeIdx + 1} / ${d.tradeRounds.length}</span>`)}
        <div class="stage-body trade-grid">
          <section class="panel-card">
            <div class="panel-kicker">${IC.compass} Problem → Solution Trade Flipper</div>
            <div class="trade-scene">
              <img src="${r.scene}" alt="Trade problem scene">
              <div class="trade-q-overlay">${esc(r.prompt)}</div>
            </div>
          </section>
          <section class="panel-card">
            <div class="panel-kicker">${IC.spark} Whole-Class Stand / Point Vote!</div>
            <h2 class="panel-title">Which Solves the Problem?</h2>
            <div class="trade-options">
              ${r.options.map((opt, i) => {
                let cls = '';
                if (state.tradeRevealed) {
                  cls = i === r.answer ? ' is-right' : (state.tradePicked === i ? ' is-soft' : '');
                } else if (state.tradePicked === i) {
                  cls = ' is-soft';
                }
                return `<button type="button" class="trade-opt-card${cls}" data-tradeopt="${i}">
                  <img src="${opt.img}" alt="${esc(opt.label)}">
                  <span>${esc(opt.label)}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="cafe-echo-box">${state.tradeRevealed ? esc(r.note) : (state.tradePicked === null ? 'Count 3-2-1 and point together!' : 'Good try! Think again and point!')}</div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button type="button" class="btn-3d btn-cream btn-sm" id="btn-trade-prev">Prev</button>
              <button type="button" class="btn-3d btn-teal btn-sm" style="flex:1" id="btn-trade-rev">${IC.eye}<span>Reveal Answer</span></button>
              <button type="button" class="btn-3d btn-gold btn-sm" id="btn-trade-next">Next</button>
            </div>
          </section>
        </div>
      </div>`;
    }

    // 4A ai Stand / Sit Phonics Arena
    const card = d.aiDeck[state.aiIdx];
    const wordHtml = card.parts.map((p) => p === 'ai' ? `<span class="ai-hl">ai</span>` : esc(p)).join('');
    const bannerCls = state.aiRevealed ? (card.isAi ? ' is-stand' : ' is-sit') : '';
    const bannerTxt = state.aiRevealed
      ? (card.isAi ? `${IC.up} STAND UP! Long /ai/ sound!` : `${IC.down} SIT DOWN! Trick word — no /ai/!`)
      : 'Listen! Stand or sit?';
    const visualHtml = state.aiRevealed
      ? (card.img
          ? `<img src="${card.img}" alt="${esc(card.word)}">`
          : (card.icon === 'rain'
            ? `<div class="ai-symbol-badge is-rain">${IC.cloudRain}<span>${esc(card.word)}</span></div>`
            : (card.icon === 'chain'
              ? `<div class="ai-symbol-badge is-chain">${IC.linkChain}<span>${esc(card.word)}</span></div>`
              : `<div class="ai-symbol-badge is-colour" style="background:#e5383b;color:#fff"><span>${esc(card.word)}</span></div>`)))
      : `<div class="ai-mystery-q" aria-label="Hidden word">?</div>`;

    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, `<span class="stage-meta-pill">Word ${state.aiIdx + 1} / ${d.aiDeck.length}</span>`)}
      <div class="stage-body ai-grid">
        <section class="panel-card ai-stage-card">
          <div class="panel-kicker">${IC.spark} Whole-Class Stand / Sit Phonics Arena</div>
          <div class="ai-visual-wrap${state.aiRevealed && card.img ? ' has-cutout' : ''}">
            ${visualHtml}
          </div>
          ${state.aiRevealed ? `<div class="ai-big-word">${wordHtml}</div>` : ''}
          <div class="ai-reveal-banner${bannerCls}">${bannerTxt}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
            <button type="button" class="btn-3d btn-teal" id="btn-ai-play">${IC.speaker}<span>Play Word Audio</span></button>
            <button type="button" class="btn-3d btn-gold" id="btn-ai-reveal">${IC.eye}<span>${state.aiRevealed ? 'Hide Answer' : 'Reveal STAND / SIT'}</span></button>
          </div>
        </section>
        <section class="panel-card">
          <div class="panel-kicker">${IC.shuffle} Quick Card Deck (6 ai + 3 Trick)</div>
          <h2 class="panel-title">Jump or Shuffle Any Word</h2>
          <div class="ai-deck-pills">
            ${d.aiDeck.map((w, i) => `<button type="button" class="ai-deck-chip${i === state.aiIdx ? ' is-active' : (state.aiRevealedMap[i] ? ' is-seen' : '')}" data-aiidx="${i}">${state.aiRevealedMap[i] ? `${i + 1}. ${esc(w.word)}` : String(i + 1)}</button>`).join('')}
          </div>
          <div class="ai-legend-grid">
            <div class="ai-legend-card is-stand">${IC.up}<div><strong>STAND UP!</strong><span>You can hear the long /ai/ sound.</span></div></div>
            <div class="ai-legend-card is-sit">${IC.down}<div><strong>SIT DOWN!</strong><span>No long /ai/ sound. It is a trick!</span></div></div>
          </div>
          <div class="cafe-echo-box">${state.aiRevealed ? esc(card.clue) : `Words practiced: ${Object.keys(state.aiSeen).length} / ${d.aiDeck.length}`}</div>
          <div style="display:flex;gap:8px;margin-top:auto;padding-top:10px">
            <button type="button" class="btn-3d btn-cream" style="flex:1" id="btn-ai-shuffle">${IC.shuffle}<span>Shuffle</span></button>
            <button type="button" class="btn-3d btn-green" style="flex:1" id="btn-ai-next">Next Word</button>
          </div>
        </section>
      </div>
    </div>`;
  }

  function renderStage3(d, st) {
    const m = d.missions[state.missionChoice];
    const choiceBar = `<div class="choice-bar" role="tablist" aria-label="Mission choices">
      ${['A', 'B', 'C'].map((k) => {
        const cm = d.missions[k];
        return `<button type="button" class="choice-tab${state.missionChoice === k ? ' is-active' : ''}" data-choice="${k}" role="tab" aria-selected="${state.missionChoice === k}">
          <span class="ct-letter">${k}</span>
          <span class="ct-label">${esc(cm.title)}</span>
        </button>`;
      }).join('')}
    </div>`;

    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, `<a href="../lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html" target="_blank" rel="noopener" class="btn-3d btn-cream btn-sm">${IC.print}<span>Open Print Kit</span></a>`)}
      ${choiceBar}
      <div class="stage-body s3-grid">
        <section class="panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
            <div class="panel-kicker" style="margin:0">${IC.check} 3-Step Kid Instruction Board</div>
            <button type="button" class="btn-3d btn-cream btn-sm" id="btn-play-rules">${IC.speaker}<span>Play Rules</span></button>
          </div>
          <div class="steps-3-row">
            ${m.steps.map((txt, i) => `<div class="kid-step-box"><div class="kid-step-num">${i + 1}</div><div class="kid-step-txt">${esc(txt)}</div></div>`).join('')}
          </div>
          <div class="demo-box">
            <div class="demo-head">
              <div class="panel-kicker" style="margin:0">${IC.speaker} Live Animated Dialogue Demo</div>
              <button type="button" class="btn-3d btn-teal btn-sm" id="btn-play-demo">${IC.play}<span>Play Demo</span></button>
            </div>
            <div class="demo-lines">
              ${m.demo.map((ln, idx) => {
                const isB = ln.speaker === 'B';
                const sp = state.demoActiveIdx === idx ? ' is-speaking' : '';
                return `<div class="dlg-row${isB ? ' is-b' : ''}${sp}" data-dlg="${idx}">
                  <img class="dlg-avatar" src="${isB ? m.artB : m.artA}" alt="${esc(ln.role)}">
                  <div class="dlg-bubble"><span class="dlg-role">${esc(ln.role)}</span>${esc(ln.text)}</div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </section>

        <section class="panel-card mission-right-panel">
          <div class="mission-timer-top">
            <div class="round-badge${state.missionRound === 2 ? ' is-r2' : ''}">${IC.swap} Round ${state.missionRound} of 2 · ${state.missionRound === 1 ? esc(m.roleA) + ' / ' + esc(m.roleB) : 'ROLES SWITCHED!'}</div>
            <div class="mission-sub-note">${esc(m.sub)}</div>
            <div class="big-clock mission-big-clock${state.missionSecs <= 20 ? ' is-low' : ''}" id="mission-clock">${fmtTime(state.missionSecs)}</div>
            <div class="timer-btn-row">
              <button type="button" class="btn-3d btn-gold" id="btn-m-toggle">${state.missionRunning ? IC.pause : IC.play}<span>${state.missionRunning ? 'Pause' : 'Start Round'}</span></button>
              <button type="button" class="btn-3d btn-cream btn-sm" id="btn-m-minus">-1m</button>
              <button type="button" class="btn-3d btn-cream btn-sm" id="btn-m-plus">+1m</button>
              <button type="button" class="btn-3d btn-teal btn-sm" id="btn-m-switch">${IC.swap}<span>Switch Now</span></button>
              <button type="button" class="btn-3d btn-cream btn-sm" id="btn-m-reset" aria-label="Reset Timer">${IC.reset}</button>
            </div>
          </div>
          ${m.showMenuRef ? `<div class="mission-menu-strip" aria-label="Café Menu Reference">
            ${d.cafeHotspots.filter((h) => h.isMenu).map((h) => `<div class="mission-menu-item${h.img ? '' : ' is-text-only'}">
              ${h.img ? `<img src="${h.img}" alt="">` : ''}
              <span class="mm-name">${esc(h.name)}</span>
              <strong class="mm-price">${esc(h.price.replace(' coins', '').replace(' coin', ''))}</strong>
            </div>`).join('')}
          </div>` : ''}
          <div class="phrase-bank">
            <div class="panel-kicker">${IC.spark} Role Helper Sentences</div>
            ${(m.roleHelps || []).map((rh) => `<div class="phrase-pill role-help-line"><strong>${esc(rh.role)}:</strong> ${esc(rh.line)}</div>`).join('')}
          </div>
        </section>
      </div>
    </div>`;
  }

  function renderStage4(d, st) {
    const team = DATA.teams[state.spotTeamIdx];
    const crit = [
      { key: 'loud', label: 'Loud & Clear Voice',     pts: '+5' },
      { key: 'full', label: 'Full 3-Point Sentence',  pts: '+10' },
      { key: 'kind', label: 'Kind, Polite & Acting',  pts: '+5' }
    ];

    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, `<span class="stage-meta-pill">Zero Bystanders!</span>`)}
      <div class="stage-body s4-grid">
        <section class="panel-card">
          <div class="panel-kicker">${IC.shuffle} Random Team Spotlight & Stage Timer</div>
          <div class="spotlight-box">
            <span class="eyebrow">NOW ON STAGE</span>
            <div class="spot-team-pill" style="background:${team.color}">${team.name} Team</div>
            <div class="big-clock${state.stageSecs <= 10 ? ' is-low' : ''}" id="stage-clock" style="margin:4px 0">${fmtTime(state.stageSecs)}</div>
            <div class="timer-btn-row">
              <button type="button" class="btn-3d btn-gold btn-sm" id="btn-pick-team">${IC.shuffle}<span>Pick Random Team</span></button>
              <button type="button" class="btn-3d btn-teal btn-sm" id="btn-s-toggle">${state.stageRunning ? IC.pause : IC.play}<span>${state.stageRunning ? 'Pause' : 'Go'}</span></button>
              <button type="button" class="btn-3d btn-cream btn-sm" data-spreset="30">30s</button>
              <button type="button" class="btn-3d btn-cream btn-sm" data-spreset="45">45s</button>
            </div>
          </div>
          <div class="game-launch-row">
            ${d.stage4Games.map((g) => `<a href="${g.url}" class="btn-3d btn-cream btn-sm" style="flex:1">${IC.ext}<span>${esc(g.label)}</span></a>`).join('')}
          </div>
        </section>

        <section class="panel-card">
          <div class="panel-kicker">${IC.star} Active Audience Judge Board</div>
          <h2 class="panel-title">Seated Teams Vote With Fingers!</h2>
          <div class="audience-strip">1 finger = quiet · 2 fingers = good · 3 fingers = awesome!</div>
          <div class="judge-criteria">
            ${crit.map((c) => {
              const on = !!state.judgeChecks[c.key];
              return `<button type="button" class="judge-btn${on ? ' is-checked' : ''}" data-judge="${c.key}" data-jpts="${c.key === 'full' ? 10 : 5}">
                <span>${on ? IC.check : IC.star} ${esc(c.label)}</span>
                <span class="judge-pts">${on ? 'Awarded' : c.pts}</span>
              </button>`;
            }).join('')}
          </div>
          <button type="button" class="btn-3d btn-pink btn-lg" id="btn-coach-bonus" style="margin-top:10px">
            ${IC.spark}<span>${state.coachAwarded ? 'Coach Bonus Awarded!' : 'Audience Coach Bonus (+5 All Teams)'}</span>
          </button>
        </section>
      </div>
    </div>`;
  }

  function renderStage5(d, st) {
    const tabs = `<div class="subtab-bar">
      <button type="button" class="subtab-btn${state.exitTab === 'door' ? ' is-active' : ''}" data-exittab="door">1. Secret Door</button>
      <button type="button" class="subtab-btn${state.exitTab === 'lie' ? ' is-active' : ''}" data-exittab="lie">2. 2 Truths & 1 Lie</button>
      <button type="button" class="subtab-btn${state.exitTab === 'comic' ? ' is-active' : ''}" data-exittab="comic">3. 3-Box Comic</button>
    </div>`;

    let leftInner = '';
    if (state.exitTab === 'door') {
      leftInner = `<div class="exit-door-stage">
        <div class="glow-door">
          ${IC.door}
          <strong>SECRET DOOR<br>PASSWORD</strong>
          <span style="font-weight:800;font-size:14px;color:#FFF9EE">Read your sentence to unlock!</span>
        </div>
        <div>
          <div class="panel-kicker">${IC.pen} 3-Point Password Model</div>
          <div class="model-sentence">${esc(d.exit.doorModel)}</div>
          <div class="door-checks">
            <span class="check-badge">${IC.check} Capital Letter</span>
            <span class="check-badge">${IC.check} Finger Spaces</span>
            <span class="check-badge">${IC.check} Full Stop</span>
          </div>
          <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-3d btn-teal btn-sm" id="btn-exit-cue">${IC.speaker}<span>Play Door Cue</span></button>
            <button type="button" class="btn-3d btn-cream btn-sm" id="btn-wb-toggle">${state.showWordBank ? 'Hide' : 'Show'} Word Bank</button>
          </div>
        </div>
      </div>`;
    } else if (state.exitTab === 'lie') {
      leftInner = `<div style="display:flex;flex-direction:column;gap:8px;flex:1;min-height:0">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="panel-kicker" style="margin:0">${IC.eye} Tap Any Card to Catch the Silly Lie!</div>
          <button type="button" class="btn-3d btn-teal btn-sm" id="btn-exit-cue">${IC.speaker}<span>Play Lie Cue</span></button>
        </div>
        <div class="lie-cards">
          ${d.exit.lieItems.map((it, i) => {
            const cls = state.lieRevealed ? (it.isLie ? ' is-lie-rev' : ' is-true-rev') : '';
            const tag = state.lieRevealed ? (it.isLie ? ' — SILLY LIE!' : ' — TRUE!') : '';
            return `<button type="button" class="lie-btn${cls}" data-lie="${i}">
              <span class="lie-num">${i + 1}</span>
              <span>${esc(it.text)}${tag}</span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    } else {
      leftInner = `<div style="display:flex;flex-direction:column;gap:10px;flex:1;min-height:0">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="panel-kicker" style="margin:0">${IC.spark} Draw 3 Fast Boxes + 1 Speech Bubble!</div>
          <button type="button" class="btn-3d btn-teal btn-sm" id="btn-exit-cue">${IC.speaker}<span>Play Comic Cue</span></button>
        </div>
        <div class="comic-strip-3">
          ${d.exit.comic.map((c) => `<div class="comic-panel">
            <img src="${c.img}" alt="${esc(c.label)}">
            <div class="comic-cap">${esc(c.label)}: ${esc(c.cap)}</div>
          </div>`).join('')}
        </div>
      </div>`;
    }

    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, tabs)}
      <div class="stage-body s5-grid">
        <section class="panel-card">
          ${leftInner}
          ${state.showWordBank ? `<div class="wordbank-wrap">${d.exit.wordBank.map((w) => `<span class="wb-chip">${esc(w)}</span>`).join('')}</div>` : ''}
        </section>
        <section class="panel-card exit-right-panel">
          <div class="exit-timer-block">
            <div class="panel-kicker" style="justify-content:center">${IC.check} Calm Writing Timer</div>
            <div class="big-clock exit-big-clock${state.exitSecs <= 30 ? ' is-low' : ''}" id="exit-clock">${fmtTime(state.exitSecs)}</div>
            <div class="timer-btn-row">
              <button type="button" class="btn-3d btn-gold" id="btn-e-toggle">${state.exitRunning ? IC.pause : IC.play}<span>${state.exitRunning ? 'Pause' : 'Start 4:00'}</span></button>
              <button type="button" class="btn-3d btn-cream btn-sm" id="btn-e-reset" aria-label="Reset Exit Timer">${IC.reset}</button>
            </div>
          </div>
          <div class="exit-rules-card">
            <div class="exit-rule-row"><span>1</span><strong>Big Capital Letter</strong></div>
            <div class="exit-rule-row"><span>2</span><strong>Finger Spaces</strong></div>
            <div class="exit-rule-row"><span>3</span><strong>Full Stop ( . )</strong></div>
            <div class="exit-rule-row is-bonus"><span>+</span><strong>Bonus: add "because"</strong></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button type="button" class="btn-3d btn-green btn-lg" id="btn-award-writing">
              ${IC.pen}<span>${state.writingXpGiven ? 'Writing XP saved!' : 'Give +10 Writing XP to all of ' + d.code}</span>
            </button>
            <a href="../lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html" target="_blank" rel="noopener" class="btn-3d btn-cream btn-sm">
              ${IC.print}<span>Open Exit Slips (Print Kit p.4)</span>
            </a>
          </div>
        </section>
      </div>
    </div>`;
  }

  function renderStage6(d, st) {
    return `<div class="stage-wrap">
      ${stageHeadHtml(d, st, `<span class="stage-meta-pill">Block 2 · 35 min</span>`)}
      <div class="stage-body s6-grid">
        <article class="launch-card is-hero">
          <div class="launch-art"><img src="${d.slingshotArt}" alt="${esc(d.slingshotLabel)}"></div>
          <div class="launch-info">
            <div>
              <span class="eyebrow">FLAGSHIP LIVE GAME · EASY SET</span>
              <h3>${esc(d.slingshotLabel)}</h3>
              <p>${esc(d.slingshotSub)}</p>
            </div>
            <a href="${d.slingshotUrl}" class="btn-3d btn-gold btn-sm">${IC.rocket}<span>Launch Slingshot 2D</span>${IC.ext}</a>
          </div>
        </article>

        <article class="launch-card">
          <div class="launch-art"><img src="${d.floorArt}" alt="Lantern Floor"></div>
          <div class="launch-info">
            <div>
              <span class="eyebrow">CLASS WORLD & HOMEWORK</span>
              <h3>Lantern Floor (${d.code})</h3>
              <p>Review today's vocabulary, celebrate the Shared Lantern glow, and send kids home ready to practice.</p>
            </div>
            <a href="${d.floorUrl}" class="btn-3d btn-teal btn-sm">${IC.spark}<span>Open Lantern Floor</span>${IC.ext}</a>
          </div>
        </article>

        <article class="launch-card">
          <div class="launch-art"><img src="${d.cornerArt || d.heroArt}" alt="4-Corner Body Vote"></div>
          <div class="launch-info">
            <div>
              <span class="eyebrow">ZERO-CAMERA MOVEMENT GAME</span>
              <h3>4-Corner Body Vote</h3>
              <p>Built right inside this screen! Point & walk to Corner A, B, C, or D — zero camera bottleneck!</p>
            </div>
            <button type="button" class="btn-3d btn-pink btn-sm" id="btn-open-corners">${IC.compass}<span>Play 4-Corner Vote</span></button>
          </div>
        </article>

        <article class="launch-card">
          <div class="launch-art"><img src="../season2-winter-speaking/art/g4_victory_globe.webp" alt="Motion Arena"></div>
          <div class="launch-info">
            <div>
              <span class="eyebrow">OPTIONAL 20-SEC RELAY</span>
              <h3>Motion Arena Relay</h3>
              <p>Fast standing relay with hand-slice and tilt gates when your class wants extra energy at the end!</p>
            </div>
            <a href="../games/motion-arena/index.html" class="btn-3d btn-cream btn-sm">${IC.play}<span>Open Motion Arena</span>${IC.ext}</a>
          </div>
        </article>
      </div>
    </div>`;
  }

  function renderStage() {
    const d = clsData();
    const st = DATA.stages.find((s) => s.id === state.stage);
    const vp = el('stage-viewport');
    let html = '';
    if (state.stage === 1) html = renderStage1(d, st);
    else if (state.stage === 2) html = renderStage2(d, st);
    else if (state.stage === 3) html = renderStage3(d, st);
    else if (state.stage === 4) html = renderStage4(d, st);
    else if (state.stage === 5) html = renderStage5(d, st);
    else html = renderStage6(d, st);
    vp.innerHTML = html;
    bindStageEvents(d);
    renderStepRail();
    renderClassSwitcher();
  }

  /* Trailer buttons and freeze banner follow the video. The video itself is never rebuilt. */
  function syncTrailer() {
    const v = el('hook-video');
    if (!v || !el('btn-vid-play')) return;
    el('hero-box').classList.toggle('is-frozen', state.videoFrozen);
    el('freeze-banner').hidden = !state.videoFrozen;
    el('btn-vid-play').innerHTML = v.paused ? `${IC.play}<span>Play Trailer</span>` : `${IC.pause}<span>Pause Trailer</span>`;
    el('btn-vid-freeze').innerHTML = `${IC.freeze}<span>${state.videoFrozen ? 'Resume' : 'FREEZE AT CLIMAX'}</span>`;
  }

  function bindStageEvents(d) {
    // Stage 1
    document.querySelectorAll('[data-qw]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        const i = Number(b.dataset.qw);
        state.qwFlipped[i] = !state.qwFlipped[i];
        AUDIO.playSfx(state.qwFlipped[i] ? 'flip' : 'tap');
        b.classList.toggle('is-flipped', !!state.qwFlipped[i]);
      });
    });
    const vidPlay = el('btn-vid-play');
    if (vidPlay) {
      vidPlay.addEventListener('click', () => {
        const v = el('hook-video');
        if (!v) return;
        state.videoFrozen = false;
        if (v.paused) { AUDIO.stopVoice(); v.play().catch(() => {}); } else v.pause();
        syncTrailer();
      });
      const vid = el('hook-video');
      if (vid) ['play', 'pause', 'ended'].forEach((n) => vid.addEventListener(n, syncTrailer));
    }
    const vidFreeze = el('btn-vid-freeze');
    if (vidFreeze) {
      vidFreeze.addEventListener('click', () => {
        const v = el('hook-video');
        state.videoFrozen = !state.videoFrozen;
        if (v) {
          if (state.videoFrozen) v.pause();
          else v.play().catch(() => {});
        }
        AUDIO.playSfx(state.videoFrozen ? 'bell' : 'tap');
        syncTrailer();
      });
    }
    document.querySelectorAll('[data-poll]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        const idx = Number(b.dataset.poll);
        state.poll[idx]++;
        AUDIO.playSfx('coin');
        b.querySelector('.poll-count').textContent = state.poll[idx];
      });
    });
    const zoomBtn = el('btn-hero-zoom');
    if (zoomBtn) {
      el('hero-box').addEventListener('click', () => zoomBtn.click());
      zoomBtn.addEventListener('click', () => {
        state.heroSpotlight = !state.heroSpotlight;
        AUDIO.playSfx('sparkle');
        renderStage();
      });
    }
    const hookVo = el('btn-hook-voice');
    if (hookVo) hookVo.addEventListener('click', () => AUDIO.playVoice(d.hookAudio, d.heroCaption));
    const hookVoTop = el('btn-hook-vo-top');
    if (hookVoTop) hookVoTop.addEventListener('click', () => AUDIO.playVoice(d.hookAudio, d.heroCaption));

    // Stage 2 — 3B Café
    document.querySelectorAll('[data-cafetab]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        state.cafeTab = b.dataset.cafetab;
        AUDIO.playSfx('tap');
        renderStage();
      });
    });
    document.querySelectorAll('[data-hotspot]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        state.cafeActive = b.dataset.hotspot;
        const item = d.cafeHotspots.find((h) => h.id === state.cafeActive);
        AUDIO.playSfx('sparkle');
        AUDIO.playVoice(item ? item.audio : '', item ? item.phrase : '');
        renderStage();
      });
    });
    const cafeSp = el('btn-cafe-speak');
    if (cafeSp) {
      cafeSp.addEventListener('click', () => {
        const item = d.cafeHotspots.find((h) => h.id === state.cafeActive);
        AUDIO.playVoice(item ? item.audio : '', item ? item.phrase : '');
      });
    }
    const cafeCheer = el('btn-cafe-cheer');
    if (cafeCheer) {
      cafeCheer.addEventListener('click', () => {
        AUDIO.playSfx('cheer');
        chargeLantern(5, 'Awesome Whole-Class Echo! Lantern +5%');
      });
    }
    document.querySelectorAll('[data-spotmode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.spotMode = b.dataset.spotmode;
        AUDIO.playSfx('flip');
        renderStage();
      });
    });
    document.querySelectorAll('[data-clue]').forEach((b) => {
      b.addEventListener('click', () => {
        state.spotOpen[b.dataset.clue] = true;
        AUDIO.playSfx('right');
        renderStage();
      });
    });
    const spotAll = el('btn-spot-all');
    if (spotAll) {
      spotAll.addEventListener('click', () => {
        d.spotSets[state.spotMode].clues.forEach((_, i) => { state.spotOpen[state.spotMode + '_' + i] = true; });
        AUDIO.playSfx('fanfare');
        renderStage();
      });
    }

    // Stage 2 — 4B Trade Flipper
    document.querySelectorAll('[data-tradeopt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        const idx = Number(b.dataset.tradeopt);
        const r = d.tradeRounds[state.tradeIdx];
        if (state.tradeRevealed) return;
        state.tradePicked = idx;
        if (idx === r.answer) {
          state.tradeRevealed = true;
          AUDIO.playSfx('coin');
          chargeLantern(5, 'Smart trade! Lantern +5%');
        } else {
          AUDIO.playSfx('soft');
        }
        renderStage();
      });
    });
    const tPrev = el('btn-trade-prev');
    if (tPrev) tPrev.addEventListener('click', () => {
      state.tradeIdx = (state.tradeIdx - 1 + d.tradeRounds.length) % d.tradeRounds.length;
      state.tradeRevealed = false; state.tradePicked = null;
      AUDIO.playSfx('tap'); renderStage();
    });
    const tNext = el('btn-trade-next');
    if (tNext) tNext.addEventListener('click', () => {
      state.tradeIdx = (state.tradeIdx + 1) % d.tradeRounds.length;
      state.tradeRevealed = false; state.tradePicked = null;
      AUDIO.playSfx('flip'); renderStage();
    });
    const tRev = el('btn-trade-rev');
    if (tRev) tRev.addEventListener('click', () => {
      state.tradeRevealed = true;
      AUDIO.playSfx('right');
      renderStage();
    });

    // Stage 2 — 4A ai Phonics Arena
    const aiPlay = el('btn-ai-play');
    if (aiPlay) aiPlay.addEventListener('click', () => {
      const c = d.aiDeck[state.aiIdx];
      state.aiSeen[state.aiIdx] = true;
      AUDIO.playVoice(c.audio, `${c.word}. ${c.word}.`);
    });
    const aiRev = el('btn-ai-reveal');
    if (aiRev) aiRev.addEventListener('click', () => {
      const c = d.aiDeck[state.aiIdx];
      state.aiRevealed = !state.aiRevealed;
      state.aiSeen[state.aiIdx] = true;
      if (state.aiRevealed) state.aiRevealedMap[state.aiIdx] = true;
      AUDIO.playSfx(state.aiRevealed ? (c.isAi ? 'right' : 'soft') : 'tap');
      renderStage();
    });
    document.querySelectorAll('[data-aiidx]').forEach((b) => {
      b.addEventListener('click', () => {
        state.aiIdx = Number(b.dataset.aiidx);
        state.aiRevealed = false;
        AUDIO.playSfx('flip');
        renderStage();
      });
    });
    const aiShuf = el('btn-ai-shuffle');
    if (aiShuf) aiShuf.addEventListener('click', () => {
      let next = Math.floor(Math.random() * d.aiDeck.length);
      if (next === state.aiIdx) next = (next + 1) % d.aiDeck.length;
      state.aiIdx = next; state.aiRevealed = false;
      AUDIO.playSfx('drum');
      renderStage();
    });
    const aiNext = el('btn-ai-next');
    if (aiNext) aiNext.addEventListener('click', () => {
      state.aiIdx = (state.aiIdx + 1) % d.aiDeck.length;
      state.aiRevealed = false;
      AUDIO.playSfx('tap');
      renderStage();
    });

    // Stage 3 — Mission Choices + Demo + 2-Round Timer
    document.querySelectorAll('[data-choice]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        AUDIO.stopVoice();
        state.missionChoice = b.dataset.choice;
        state.demoActiveIdx = -1;
        AUDIO.playSfx('flip');
        renderStage();
      });
    });
    const playRules = el('btn-play-rules');
    if (playRules) playRules.addEventListener('click', () => {
      const m = d.missions[state.missionChoice];
      const fallback = m.ruleText || `${m.title}. Step one: ${m.steps[0]}. Step two: ${m.steps[1]}. Step three: ${m.steps[2]}.`;
      AUDIO.playVoice(m.ruleAudio || d.ruleAudio, fallback);
    });
    const playDemo = el('btn-play-demo');
    if (playDemo) {
      playDemo.addEventListener('click', () => {
        const m = d.missions[state.missionChoice];
        AUDIO.playSequence(
          m.demo,
          (idx) => {
            state.demoActiveIdx = idx;
            document.querySelectorAll('[data-dlg]').forEach((row) => {
              row.classList.toggle('is-speaking', Number(row.dataset.dlg) === idx);
            });
          },
          () => { state.demoActiveIdx = -1; }
        );
      });
    }
    const mTog = el('btn-m-toggle');
    if (mTog) mTog.addEventListener('click', () => {
      state.missionRunning = !state.missionRunning;
      AUDIO.playSfx('tap');
      renderStage();
    });
    const mMin = el('btn-m-minus');
    if (mMin) mMin.addEventListener('click', () => { state.missionSecs = Math.max(30, state.missionSecs - 60); renderStage(); });
    const mPls = el('btn-m-plus');
    if (mPls) mPls.addEventListener('click', () => { state.missionSecs = Math.min(900, state.missionSecs + 60); renderStage(); });
    const mSw = el('btn-m-switch');
    if (mSw) mSw.addEventListener('click', () => {
      state.missionRunning = false;
      AUDIO.playSfx('bell');
      if (state.missionRound === 1) {
        openSwitchOverlay();
      } else {
        state.missionRound = 1;
        state.missionSecs = MISSION_ROUND_SECS;
        showToast('Back to Round 1 (5:00)');
        renderStage();
      }
    });
    const mRes = el('btn-m-reset');
    if (mRes) mRes.addEventListener('click', () => {
      state.missionRunning = false; state.missionRound = 1; state.missionSecs = MISSION_ROUND_SECS;
      AUDIO.playSfx('tap'); renderStage();
    });

    // Stage 4 — Spotlight & Judge Board
    const pickTeam = el('btn-pick-team');
    if (pickTeam) {
      pickTeam.addEventListener('click', () => {
        if (!guardTap()) return;
        AUDIO.playSfx('drum');
        let ticks = 0;
        // every team gets a turn before any team goes twice
        let left = DATA.teams.map((_, i) => i).filter((i) => !state.spotTeamsDone.includes(i));
        if (!left.length) { state.spotTeamsDone = []; left = DATA.teams.map((_, i) => i).filter((i) => i !== state.spotTeamIdx); }
        const target = left[Math.floor(Math.random() * left.length)];
        pickTeam.disabled = true;
        const spin = setInterval(() => {
          state.spotTeamIdx = (state.spotTeamIdx + 1) % DATA.teams.length;
          ticks++;
          const pill = document.querySelector('.spot-team-pill');
          if (pill) {
            const tm = DATA.teams[state.spotTeamIdx];
            pill.style.background = tm.color;
            pill.textContent = tm.name + ' Team';
          }
          if (ticks >= 7) {
            clearInterval(spin);
            state.spotTeamIdx = target;
            state.spotTeamsDone.push(target);
            state.stageRunning = false;
            state.stageSecs = state.stagePreset;
            state.judgeChecks = { loud: false, full: false, kind: false };
            renderStage();
          }
        }, 90);
      });
    }
    const sTog = el('btn-s-toggle');
    if (sTog) sTog.addEventListener('click', () => { state.stageRunning = !state.stageRunning; AUDIO.playSfx('tap'); renderStage(); });
    document.querySelectorAll('[data-spreset]').forEach((b) => {
      b.addEventListener('click', () => {
        state.stageRunning = false;
        state.stagePreset = Number(b.dataset.spreset);
        state.stageSecs = state.stagePreset;
        renderStage();
      });
    });
    document.querySelectorAll('[data-judge]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!guardTap()) return;
        const k = b.dataset.judge;
        if (!state.judgeChecks[k]) {
          state.judgeChecks[k] = true;
          const pts = Number(b.dataset.jpts);
          AUDIO.playSfx('right');
          awardTeam(DATA.teams[state.spotTeamIdx].id, pts, 3, 'Judge Vote');
          renderStage();
        }
      });
    });
    const coachBtn = el('btn-coach-bonus');
    if (coachBtn) {
      coachBtn.addEventListener('click', () => {
        if (state.coachAwarded) return;
        state.coachAwarded = true;
        DATA.teams.forEach((t) => { scoreObj()[t.id] = (scoreObj()[t.id] || 0) + 5; });
        chargeLantern(8, 'Audience Coach Bonus! All teams +5 points');
        AUDIO.playSfx('cheer');
        renderStage();
      });
    }

    // Stage 5 — Exit Studio
    document.querySelectorAll('[data-exittab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.exitTab = b.dataset.exittab;
        state.lieRevealed = false;
        AUDIO.playSfx('flip');
        renderStage();
      });
    });
    const exitCue = el('btn-exit-cue');
    if (exitCue) {
      exitCue.addEventListener('click', () => {
        const id = state.exitTab === 'door' ? 'cue_exit_door' : (state.exitTab === 'lie' ? 'cue_exit_lie' : 'cue_exit_comic');
        AUDIO.playVoice(id, 'Time for your exit challenge! Write clearly with capitals, finger spaces, and full stops!');
      });
    }
    const wbTog = el('btn-wb-toggle');
    if (wbTog) wbTog.addEventListener('click', () => { state.showWordBank = !state.showWordBank; renderStage(); });
    document.querySelectorAll('[data-lie]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.lie);
        state.lieRevealed = true;
        AUDIO.playSfx(d.exit.lieItems[i].isLie ? 'fanfare' : 'soft');
        if (d.exit.lieItems[i].isLie) showToast('Caught the Silly Lie!');
        renderStage();
      });
    });
    const eTog = el('btn-e-toggle');
    if (eTog) eTog.addEventListener('click', () => { state.exitRunning = !state.exitRunning; AUDIO.playSfx('tap'); renderStage(); });
    const eRes = el('btn-e-reset');
    if (eRes) eRes.addEventListener('click', () => { state.exitRunning = false; state.exitSecs = EXIT_TIMER_SECS; renderStage(); });
    const wrXp = el('btn-award-writing');
    if (wrXp) {
      wrXp.addEventListener('click', () => {
        if (state.writingXpGiven) return;
        const saved = window.EAALessonXp ? window.EAALessonXp.save(state.cls, 'wed-live', 'Live Missions Writing') : { ok: false };
        if (!saved.ok) {
          AUDIO.playSfx('soft');
          showToast('XP not saved. Open the platform, sign in, then tap again.', 5200);
          return;
        }
        state.writingXpGiven = true;
        if (saved.already) {
          showToast('Class ' + state.cls + ' already has this Writing XP today.', 4200);
          renderStage();
          return;
        }
        DATA.teams.forEach((t) => { scoreObj()[t.id] = (scoreObj()[t.id] || 0) + 10; });
        chargeLantern(20);
        showToast('+10 Writing XP for ' + saved.n + ' pupils in ' + state.cls + '!', 4200);
        AUDIO.playSfx('fanfare');
        renderStage();
      });
    }

    // Stage 6 — 4-Corner Body Vote
    const openCorners = el('btn-open-corners');
    if (openCorners) {
      openCorners.addEventListener('click', () => {
        state.cornerIdx = 0;
        state.cornerRevealed = false;
        renderCorners();
        el('corners-overlay').hidden = false;
        AUDIO.playSfx('sparkle');
      });
    }
  }

  function renderCorners() {
    const d = clsData();
    const list = d.corners;
    const cur = list[state.cornerIdx % list.length];
    const colors = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a'];
    const letters = ['A', 'B', 'C', 'D'];
    el('corners-meta').textContent = `QUESTION ${(state.cornerIdx % list.length) + 1} OF ${list.length} · 4-CORNER BODY VOTE`;
    el('corners-q').textContent = cur.q;
    el('corners-grid').innerHTML = cur.opts.map((o, i) => {
      const win = state.cornerRevealed && i === cur.ans ? ' is-winner' : '';
      return `<div class="corner-tile${win}">
        <span class="c-badge" style="background:${colors[i]}">${letters[i]}</span>
        ${o.img ? `<img src="${o.img}" alt="">` : (o.color ? `<span class="corner-colour" style="background:${o.color}"></span>` : '')}
        <strong class="${o.img || o.color ? '' : 'is-big'}">${esc(o.label)}</strong>
      </div>`;
    }).join('');
  }

  /* Coming back from a game opens the same step again */
  function rememberPlace() {
    try { sessionStorage.setItem('eaa_wed_place', JSON.stringify({ cls: state.cls, stage: state.stage, visited: state.visited })); } catch (_) {}
  }
  function restorePlace() {
    try {
      const p = JSON.parse(sessionStorage.getItem('eaa_wed_place') || 'null');
      if (p && p.cls === state.cls && p.stage >= 1 && p.stage <= 6) { state.stage = p.stage; state.visited = p.visited || { [p.stage]: true }; }
    } catch (_) {}
  }

  function goStage(n) {
    AUDIO.stopVoice();
    state.stage = Math.max(1, Math.min(6, n));
    state.visited[state.stage] = true;
    state.demoActiveIdx = -1;
    rememberPlace();
    renderStage();
  }

  function switchClass(code) {
    if (!DATA.classes[code] || state.cls === code) return;
    AUDIO.stopVoice();
    state.cls = code;
    state.stage = 1;
    state.visited = { 1: true };
    state.qwFlipped = {};
    state.poll = [0, 0, 0];
    state.videoFrozen = false;
    state.heroSpotlight = false;
    state.cafeTab = 'menu';
    state.spotOpen = {};
    state.tradeIdx = 0; state.tradeRevealed = false; state.tradePicked = null;
    state.aiIdx = 0; state.aiRevealed = false; state.aiSeen = {}; state.aiRevealedMap = {};
    state.missionChoice = 'A'; state.missionRound = 1; state.missionSecs = MISSION_ROUND_SECS; state.missionRunning = false;
    state.coachAwarded = false; state.writingXpGiven = false; state.lieRevealed = false;
    state.spotTeamsDone = []; state.judgeChecks = { loud: false, full: false, kind: false };
    state.stageRunning = false; state.stageSecs = state.stagePreset;
    state.exitRunning = false; state.exitSecs = EXIT_TIMER_SECS; state.exitTab = 'door';
    state.cafeActive = 'cocoa';
    rememberPlace();
    const url = new URL(window.location.href);
    url.searchParams.set('class', code.toLowerCase());
    window.history.replaceState({}, '', url.toString());
    AUDIO.playSfx('flip');
    renderTeams();
    renderGuide();
    renderStage();
  }

  /* Bind Persistent Global Chrome */
  document.querySelectorAll('.cls-btn').forEach((b) => {
    b.addEventListener('click', () => {
      if (!guardTap()) return;
      switchClass(b.dataset.cls);
    });
  });

  el('btn-prev').addEventListener('click', () => { if (guardTap()) { AUDIO.playSfx('tap'); goStage(state.stage - 1); } });
  el('btn-next').addEventListener('click', () => { if (guardTap()) { AUDIO.playSfx('tap'); goStage(state.stage + 1); } });

  // Soundboard
  el('btn-sfx-bell').addEventListener('click', () => AUDIO.playSfx('bell'));
  el('btn-sfx-cheer').addEventListener('click', () => AUDIO.playSfx('cheer'));
  el('btn-sfx-fanfare').addEventListener('click', () => AUDIO.playSfx('fanfare'));
  el('btn-music').addEventListener('click', () => {
    const on = AUDIO.toggleMusic();
    el('btn-music').classList.toggle('is-on', on);
    el('btn-music').setAttribute('aria-pressed', on ? 'true' : 'false');
    showToast(on ? 'Music On (auto-ducks under voice)' : 'Music Muted');
  });

  // Fullscreen
  el('btn-fs').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Guide Drawer
  function toggleGuide(open) {
    el('guide-drawer').classList.toggle('is-open', open);
    el('guide-drawer').setAttribute('aria-hidden', open ? 'false' : 'true');
    el('guide-backdrop').hidden = !open;
    el('btn-guide').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  el('btn-guide').addEventListener('click', () => toggleGuide(true));
  el('btn-guide-close').addEventListener('click', () => toggleGuide(false));
  el('guide-backdrop').addEventListener('click', () => toggleGuide(false));
  el('btn-reset-scores').addEventListener('click', () => {
    state.scores[state.cls] = { pink: 0, blue: 0, yellow: 0, green: 0, lantern: 0 };
    saveScores();
    renderTeams();
    showToast(state.cls + ' Scores Reset');
  });

  // Celebration Overlay
  el('btn-celeb-close').addEventListener('click', () => { el('celebration-overlay').hidden = true; });
  el('btn-celeb-go').addEventListener('click', () => {
    el('celebration-overlay').hidden = true;
    state.missionRound = 2;
    state.missionSecs = MISSION_ROUND_SECS;
    state.missionRunning = true;
    AUDIO.playSfx('bell');
    renderStage();
  });

  // 4-Corner Modal
  el('btn-corners-close').addEventListener('click', () => { el('corners-overlay').hidden = true; });
  el('btn-corners-reveal').addEventListener('click', () => {
    state.cornerRevealed = true;
    AUDIO.playSfx('cheer');
    renderCorners();
  });
  el('btn-corners-next').addEventListener('click', () => {
    state.cornerIdx++;
    state.cornerRevealed = false;
    AUDIO.playSfx('flip');
    renderCorners();
  });

  // Keyboard / Wireless Clicker Pacing (1-6, ArrowLeft/Right, G, M)
  document.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    // the clicker moves the 4-Corner questions while that game is open
    if (!el('corners-overlay').hidden && ['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowRight' || e.key === 'PageDown') el(state.cornerRevealed ? 'btn-corners-next' : 'btn-corners-reveal').click();
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') goStage(state.stage + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') goStage(state.stage - 1);
    else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) goStage(Number(e.key));
    else if (e.key.toLowerCase() === 'g') toggleGuide(!el('guide-drawer').classList.contains('is-open'));
    else if (e.key.toLowerCase() === 'm') el('btn-music').click();
    else if (e.key === 'Escape') {
      toggleGuide(false);
      el('celebration-overlay').hidden = true;
      el('corners-overlay').hidden = true;
    }
  });

  // Initial Boot
  restorePlace();
  renderTeams();
  renderGuide();
  renderStage();
})();
