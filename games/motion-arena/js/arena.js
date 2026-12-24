/* ==========================================================================
   LANTERN MOTION ARENA 2 — "Lantern Keepers" + 4 Free-Play Motion Modes
   Stages 1 (15 fixes), 2 (Pro Engine), & 3 (5 Lanterns, Grumble, Teaching)
   ========================================================================== */
(function (root) {
  'use strict';

  const AU = root.MotionAudio;
  const DK = root.MotionDecks;
  const VI = root.MotionVision;
  const VC = root.MotionVisionCore;
  const TE = root.MotionTeachingEngine;
  const WA = root.MotionWorldArt;

  const appEl = document.getElementById('maApp');
  const videoEl = document.getElementById('maVideo');
  const toastEl = document.getElementById('maToast');

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
  }

  /* ------------------------------------------------------------------
     1. GAME STATE
     ------------------------------------------------------------------ */
  const LANTERNS = [
    { id: 'cloud_cutter', num: 1, name: 'Cloud Cutter',    place: 'beach',      img: './art/world_beach.webp',      sub: 'Cut the cloud that matches the clue!',    tracker: 'hand' },
    { id: 'word_bridge',  num: 2, name: 'Word Bridge',     place: 'forest',     img: './art/world_forest.webp',     sub: 'Catch word stones in order to build a bridge!', tracker: 'hand' },
    { id: 'two_paths',    num: 3, name: 'Two Paths',       place: 'mountain',   img: './art/world_mountain.webp',   sub: 'Listen and lean toward the right path!',  tracker: 'pose' },
    { id: 'act_it_out',   num: 4, name: 'Act It Out',      place: 'village',    img: './art/world_village.webp',    sub: 'Move your body to act out real verbs!',   tracker: 'pose' },
    { id: 'talk_grumble', num: 5, name: 'Talk to Grumble', place: 'lighthouse', img: './art/world_lighthouse.webp', sub: 'Answer Grumble together and rain stars!', tracker: 'hand' }
  ];

  const G = {
    screen: 'lobby',            // 'lobby' | 'stage' | 'podium'
    tab: 'adventure',           // 'adventure' (Lantern Keepers) | 'freeplay' (4 legacy modes)
    gradeFilter: 'all',         // 'all' | 'G3' | 'G4' | 'story'
    lanternIdx: 0,              // 0..4 in Lantern Keepers
    litLanterns: 0,             // 0..5 across the adventure (warms the island!)
    unitId: 'g3_u6',            // Default: Latest Grade 3 Unit 6 (Units 1-6 + Blue Cup)
    difficulty: 'middle',       // 'easy' | 'middle' | 'hard'
    practiseSubset: null,       // Optional 3-word replay subset from teacher summary

    // Free Play settings (all 4 legacy modes preserved)
    mode: 'slice',              // 'slice' | 'sort' | 'tilt' | 'pose'
    players: 1,
    viewMode: 'world',          // 'world' (body cutout) | 'mirror' | 'backdrop'
    sliceDeckId: 'g3_u6',
    sortPackId: 'u6_art_food_sort',
    tiltDeckId: 'g3_u6_tilt',
    durationSec: 60,
    activeTeamIdx: 0,
    calmMode: false,
    micGlow: false,
    showDiag: false,
    showSkeleton: false,

    // Stage lifecycle (Fix #2: clock NEVER starts until readyToPlay is true!)
    readyToPlay: false,         // false during AI loading & Get Ready
    trackingReady: false,
    getReadyStartMs: 0,
    running: false,
    pausedMissing: false,
    remainingSec: 60,
    turnSec: 20,
    beat: 'hear',               // 'hear' | 'move' | 'see' | 'say' | 'swap'
    beatTimer: 0,
    swapSec: 5,
    pupilIdx: 0,
    pupils: Array.from({ length: 16 }, (_, i) => 'P' + (i + 1)),
    playedPupils: [],

    // Teaching & scoring
    session: null,
    curQ: null,
    scores: [0, 0],
    combo: [0, 0],
    bestCombo: 0,
    hits: 0,
    answersInLantern: 0,
    targetAnswersPerLantern: 3,
    mastered: [],
    lastSentence: 'Listen to the clue and move to light the lantern!',
    grumbleMood: 'grumpy',      // 'grumpy' | 'curious' | 'surprised' | 'giggling' | 'happy'
    camZoom: 1.0,
    camPanX: 0,

    // Lantern-specific entities
    orbs: [],
    halves: [],
    particles: [],
    rings: [],
    popups: [],
    skyLanterns: [],
    grabbedByHand: new Map(),

    // Word Bridge (Lantern 2)
    bridgeQ: null,
    bridgePlaced: [],
    bridgeStones: [],
    bridgeWalkT: -1,

    // Two Paths (Lantern 3) & Free Play Tilt
    tiltQ: null,
    tiltGateY: 130,
    tiltQueue: [],
    tiltPlayerX: 0.5,
    tiltCool: 0,
    tiltWrongSide: '',

    // Act It Out (Lantern 4) & Free Play Pose
    verbIdx: 0,
    verbProgress: 0,
    verbMoving: false,
    poseAction: null,
    poseQueue: [],
    poseCharge: 0,
    poseCool: 0,

    // FX & timing
    portalFlash: { left: 0, right: 0 },
    hitStopUntil: 0,
    shakeMag: 0,
    lastFramePerf: 0,
    spawnTimer: 0,
    rafId: 0,
    canvasW: 1280,
    canvasH: 720,
    nextOrbId: 1,
    roundSeq: 0
  };

  function currentUnit() {
    return DK.LANTERN_UNITS.find((u) => u.id === G.unitId) || DK.LANTERN_UNITS[0];
  }
  function currentLantern() {
    return LANTERNS[G.lanternIdx] || LANTERNS[0];
  }
  function currentSliceDeck() {
    return DK.SLICE_DECKS.find((d) => d.id === G.sliceDeckId) || DK.SLICE_DECKS[0];
  }
  function currentSortPack() {
    return DK.SORT_PACKS.find((p) => p.id === G.sortPackId) || DK.SORT_PACKS[0];
  }
  function currentTiltDeck() {
    return DK.TILT_DECKS.find((d) => d.id === G.tiltDeckId) || DK.TILT_DECKS[0];
  }
  function activePlaceId() {
    if (G.tab === 'adventure') {
      if (G.lanternIdx === 0) return currentUnit().defaultPlace || 'beach';
      return currentLantern().place;
    }
    return 'beach';
  }
  function activeTrackerKind() {
    if (G.tab === 'adventure') return currentLantern().tracker;
    return (G.mode === 'tilt' || G.mode === 'pose') ? 'pose' : 'hand';
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ------------------------------------------------------------------
     2. TEACHER DIAGNOSTIC TEST PANEL (Hold Logo for 2s — Stage 2 #5)
     ------------------------------------------------------------------ */
  let logoHoldTimer = 0;
  function bindLogoHold(el) {
    if (!el) return;
    const startHold = () => {
      clearTimeout(logoHoldTimer);
      logoHoldTimer = setTimeout(() => {
        G.showDiag = !G.showDiag;
        showToast(G.showDiag ? 'Teacher Test Panel ON (nothing is recorded)' : 'Teacher Test Panel OFF');
        renderDiagPanel();
      }, 2000);
    };
    const endHold = () => clearTimeout(logoHoldTimer);
    el.addEventListener('pointerdown', startHold);
    el.addEventListener('pointerup', endHold);
    el.addEventListener('pointerleave', endHold);
    el.addEventListener('pointercancel', endHold);
  }

  function renderDiagPanel() {
    let el = document.getElementById('maDiagPanel');
    if (!G.showDiag) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'maDiagPanel';
      el.className = 'ma-diag-panel';
      document.body.appendChild(el);
    }
    const st = VI.state;
    el.innerHTML = `
      <h4>Teacher Test Panel (No Recording)</h4>
      <div class="ma-diag-row"><span>Camera</span><b>${esc(st.cameraName || (st.useCamera ? 'Active' : 'Off'))}</b></div>
      <div class="ma-diag-row"><span>Drawing FPS</span><b>${Math.round(st.renderFps)} fps (Tier ${st.qualityTier})</b></div>
      <div class="ma-diag-row"><span>Tracking Speed</span><b>${st.lastTrackCostMs} ms (${esc(st.delegate || 'OFF')})</b></div>
      <div class="ma-diag-row"><span>Light Level</span><b>${st.lightLevel} / 255 ${st.lightLevel < 55 ? '(Low!)' : '(OK)'}</b></div>
      <div class="ma-diag-row"><span>Player Lock</span><b>${VI.playerLock.isLocked() ? 'Locked' : 'Waiting'}</b></div>
      <div style="display:flex;gap:6px;margin-top:10px;">
        <button type="button" class="ma-btn" id="maDiagSkel" style="padding:4px 10px;font-size:.8rem;">${G.showSkeleton ? 'Skeleton ON' : 'Skeleton OFF'}</button>
        <button type="button" class="ma-btn" id="maDiagClose" style="padding:4px 10px;font-size:.8rem;">Close</button>
      </div>
    `;
    el.querySelector('#maDiagSkel').addEventListener('click', () => { G.showSkeleton = !G.showSkeleton; renderDiagPanel(); });
    el.querySelector('#maDiagClose').addEventListener('click', () => { G.showDiag = false; renderDiagPanel(); });
  }

  /* ------------------------------------------------------------------
     3. LOBBY VIEW (Lantern Keepers Adventure + Free Play 4 Modes)
     ------------------------------------------------------------------ */
  function renderLobby() {
    // Fix #15: Camera turns OFF in the lobby!
    VI.stopCamera();
    AU.stopMicMeter();
    VI.listCameras().then(() => {
      const sel = appEl.querySelector('#maCamSelect');
      if (sel && VI.state.cameras.length) {
        sel.innerHTML = `<option value="">Default Camera</option>` + VI.state.cameras.map((c) =>
          `<option value="${esc(c.deviceId)}" ${VI.state.selectedDeviceId === c.deviceId ? 'selected' : ''}>${esc(c.label)}</option>`
        ).join('');
      }
    });

    const isAdv = G.tab === 'adventure';
    const isSortFree = !isAdv && G.mode === 'sort';
    const unit = currentUnit();
    const filteredUnits = DK.LANTERN_UNITS.filter((u) => {
      if (G.gradeFilter === 'all') return true;
      if (G.gradeFilter === 'story') return u.id.startsWith('story_');
      return u.grade === G.gradeFilter;
    });
    const previewWords = isAdv
      ? unit.words.slice(0, 7)
      : (G.mode === 'slice' ? currentSliceDeck().words.slice(0, 7) : (G.mode === 'sort' ? currentSortPack().items.slice(0, 7) : []));
    const grumbleArt = G.litLanterns >= 3 ? './art/char_grumble_happy.webp' : './art/char_grumble_grumpy.webp';

    appEl.innerHTML = `
      <div class="ma-lobby">
        <header class="ma-topbar">
          <div class="ma-brand" id="maLogoHold" title="Hold 2 seconds for Teacher Test Panel">
            <div class="ma-logo-badge"><img src="./art/prop_lantern_lit.webp" alt="Lantern"></div>
            <div>
              <h1>Lantern Motion Arena 2</h1>
              <p>Lantern Keepers Adventure &amp; Local Camera Arcade · Grades 3 &amp; 4 (Units 1–6)</p>
            </div>
          </div>
          <div class="ma-top-right">
            <span class="ma-privacy-pill">100% Local AI · Zero Video Saved</span>
            <button type="button" class="ma-btn ${AU.isMusicOn() ? 'is-on' : ''}" id="maBtnMusic">${AU.isMusicOn() ? 'Music ON' : 'Music OFF'}</button>
            <button type="button" class="ma-btn ${G.calmMode ? 'is-on' : ''}" id="maBtnCalm">${G.calmMode ? 'Calm ON' : 'Calm Mode'}</button>
            <button type="button" class="ma-btn" id="maBtnMute">${AU.isMuted() ? 'Sound OFF' : 'Sound ON'}</button>
            <a class="ma-btn" href="../../index.html">Platform</a>
          </div>
        </header>

        <div class="ma-tabs-row">
          <div class="ma-tab-group">
            <button type="button" class="ma-tab ${isAdv ? 'active' : ''}" data-tab="adventure">Lantern Keepers (5 Lanterns)</button>
            <button type="button" class="ma-tab ${!isAdv ? 'active' : ''}" data-tab="freeplay">Free Play (4 Modes)</button>
          </div>
          <div class="ma-cam-row">
            <label for="maCamSelect">Camera:</label>
            <select id="maCamSelect" class="ma-select">
              <option value="">Default Camera</option>
              ${VI.state.cameras.map((c) => `<option value="${esc(c.deviceId)}" ${VI.state.selectedDeviceId === c.deviceId ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="ma-lobby-grid">
          <section class="ma-card">
            ${isAdv ? `
              <div class="ma-story-banner">
                <img src="${grumbleArt}" alt="Grumble">
                <div>
                  <b>Lantern Keepers Story:</b> Grumble blew out all 5 island lanterns because nobody talked to him. Light every lantern together — at the end, make Grumble giggle and rain stars!
                </div>
              </div>
              <h2>
                <span>1. Choose Your Lantern</span>
                <span class="ma-lantern-pips" title="${G.litLanterns}/5 Lanterns Lit">
                  ${[0,1,2,3,4].map((i) => `<span class="ma-pip ${i < G.litLanterns ? 'lit' : ''}"></span>`).join('')}
                </span>
              </h2>
              <div class="ma-lantern-list">
                ${LANTERNS.map((lt, idx) => `
                  <button type="button" class="ma-lantern-card ${G.lanternIdx === idx ? 'active' : ''}" data-lantern="${idx}">
                    <div class="ma-lantern-thumb">
                      <img src="${lt.img}" alt="${esc(lt.name)}" loading="eager">
                      <span class="ma-lantern-num">Lantern ${lt.num}</span>
                    </div>
                    <div class="ma-lantern-body">
                      <b>${esc(lt.name)}</b>
                      <small>${esc(lt.sub)}</small>
                    </div>
                  </button>
                `).join('')}
              </div>

              <h2>2. Clue Level &amp; Camera View</h2>
              <div class="ma-options-row">
                <button type="button" class="ma-pill ${G.difficulty === 'easy' ? 'active' : ''}" data-diff="easy">
                  <span>Easy · Word</span><small>Hear word + see label</small>
                </button>
                <button type="button" class="ma-pill ${G.difficulty === 'middle' ? 'active' : ''}" data-diff="middle">
                  <span>Middle · Clue</span><small>Hear clue first, then move</small>
                </button>
                <button type="button" class="ma-pill ${G.difficulty === 'hard' ? 'active' : ''}" data-diff="hard">
                  <span>Hard · NOT Clue</span><small>Meaning &amp; NOT challenges</small>
                </button>
              </div>
            ` : `
              <h2>1. Choose Free Play Mode</h2>
              <div class="ma-lantern-list cols-2">
                <button type="button" class="ma-lantern-card ${G.mode === 'slice' ? 'active' : ''}" data-mode="slice">
                  <div class="ma-lantern-thumb"><img src="./art/world_beach.webp" alt="Hand-Slice"><span class="ma-lantern-num">Mode 1</span></div>
                  <div class="ma-lantern-body"><b>Hand-Slice Frenzy</b><small>Swing your arm to slice flying word clouds (1P / 2P)</small></div>
                </button>
                <button type="button" class="ma-lantern-card ${G.mode === 'sort' ? 'active' : ''}" data-mode="sort">
                  <div class="ma-lantern-thumb"><img src="./art/world_forest.webp" alt="Catch & Sort"><span class="ma-lantern-num">Mode 2</span></div>
                  <div class="ma-lantern-body"><b>Magic Catch &amp; Sort</b><small>Carry floating orbs into Left or Right portals</small></div>
                </button>
                <button type="button" class="ma-lantern-card ${G.mode === 'tilt' ? 'active' : ''}" data-mode="tilt">
                  <div class="ma-lantern-thumb"><img src="./art/world_mountain.webp" alt="Body Tilt"><span class="ma-lantern-num">Mode 3</span></div>
                  <div class="ma-lantern-body"><b>Body Tilt &amp; Jump</b><small>Lean left or right through glowing answer gates</small></div>
                </button>
                <button type="button" class="ma-lantern-card ${G.mode === 'pose' ? 'active' : ''}" data-mode="pose">
                  <div class="ma-lantern-thumb"><img src="./art/world_village.webp" alt="Magic Mirror"><span class="ma-lantern-num">Mode 4</span></div>
                  <div class="ma-lantern-body"><b>Magic Mirror Pose</b><small>Strike action poses with side-card prompts</small></div>
                </button>
              </div>
              <div class="ma-options-row cols-2">
                <button type="button" class="ma-pill ${G.players === 1 ? 'active' : ''}" data-players="1"><span>1 Player / Class Turn</span><small>Locked single player</small></button>
                <button type="button" class="ma-pill ${G.players === 2 ? 'active' : ''}" data-players="2" ${G.mode !== 'slice' ? 'disabled' : ''}><span>2-Team Split-Screen</span><small>Left vs Right lock</small></button>
              </div>
            `}

            <div class="ma-options-row">
              <button type="button" class="ma-pill ${G.viewMode === 'world' ? 'active' : ''}" data-view="world">
                <span>Child in World</span><small>Local cutout + Pixar island</small>
              </button>
              <button type="button" class="ma-pill ${G.viewMode === 'mirror' ? 'active' : ''}" data-view="mirror">
                <span>Live AR Mirror</span><small>Full classroom mirror</small>
              </button>
              <button type="button" class="ma-pill ${G.viewMode === 'backdrop' ? 'active' : ''}" data-view="backdrop">
                <span>Magic Stage</span><small>No camera video shown</small>
              </button>
            </div>
          </section>

          <section class="ma-card">
            <h2>
              <span>${isSortFree ? '3. Choose Sort Pack' : '3. Curriculum Unit'}</span>
              ${!isSortFree ? `
                <div class="ma-filter-row">
                  <button type="button" class="ma-filter-chip ${G.gradeFilter === 'all' ? 'active' : ''}" data-gfilter="all">All</button>
                  <button type="button" class="ma-filter-chip ${G.gradeFilter === 'G3' ? 'active' : ''}" data-gfilter="G3">G3</button>
                  <button type="button" class="ma-filter-chip ${G.gradeFilter === 'G4' ? 'active' : ''}" data-gfilter="G4">G4</button>
                  <button type="button" class="ma-filter-chip ${G.gradeFilter === 'story' ? 'active' : ''}" data-gfilter="story">Stories</button>
                </div>
              ` : ''}
            </h2>

            ${isSortFree ? `
              <div class="ma-decks-grid">
                ${DK.SORT_PACKS.map((p) => `
                  <button type="button" class="ma-deck-btn ${G.sortPackId === p.id ? 'active' : ''}" data-sortpack="${esc(p.id)}">
                    <span class="ma-deck-badge">${esc(p.icon)}</span>
                    <span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span>
                  </button>
                `).join('')}
              </div>
            ` : `
              <div class="ma-decks-grid">
                ${filteredUnits.map((u) => `
                  <button type="button" class="ma-deck-btn ${G.unitId === u.id ? 'active' : ''}" data-unit="${esc(u.id)}">
                    <span class="ma-deck-badge ${u.id.startsWith('story_') ? 'is-story' : ''}">${u.id.startsWith('story_') ? 'STORY' : `${esc(u.grade)} U${u.unit}`}</span>
                    <span><b>${esc(u.name.replace(/^(G[34] Unit \d|Story) · /, ''))}</b><small>${esc(u.sub)}</small></span>
                  </button>
                `).join('')}
              </div>
            `}

            <div class="ma-team-row">
              ${DK.TEAMS.map((tm, idx) => `
                <button type="button" class="ma-team-chip ${G.activeTeamIdx === idx ? 'active' : ''}" data-team="${idx}" style="${G.activeTeamIdx === idx ? `border-color:${tm.color};box-shadow:0 3px 0 ${tm.dark};` : ''}">
                  <img src="${esc(tm.img)}" alt="${esc(tm.name)}">
                  <span>${esc(tm.name)}</span>
                </button>
              `).join('')}
            </div>

            ${previewWords.length ? `
              <div>
                <div style="font-size:.78rem;font-weight:800;color:var(--ink-soft);margin-bottom:3px;">3D Picture Preview (${esc(isSortFree ? currentSortPack().name : unit.name)}):</div>
                <div class="ma-prev-art-row">
                  ${previewWords.map((w) => {
                    const art = DK.resolveArt(w.id);
                    return `<div class="ma-prev-orb">
                      ${art ? `<img src="${esc(art)}" alt="${esc(w.label)}" loading="lazy">` : `<div style="height:48px;line-height:48px;font-weight:900;">${esc(w.label.slice(0,2))}</div>`}
                      <span>${esc(w.label)}</span>
                    </div>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:auto;padding-top:4px;">
              <label style="font-size:.8rem;font-weight:800;display:flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" id="maChkMic" ${G.micGlow ? 'checked' : ''}>
                Mic Lantern Glow (loudness only)
              </label>
              <button type="button" class="ma-start-btn" id="maBtnStart">
                ${isAdv ? `Start Lantern ${currentLantern().num}: ${esc(currentLantern().name)}` : 'Enter Motion Arena'}
              </button>
            </div>
          </section>
        </div>
      </div>
    `;

    bindLogoHold(appEl.querySelector('#maLogoHold'));
    appEl.querySelector('#maBtnMusic').addEventListener('click', () => { AU.unlock(); AU.setMusic(!AU.isMusicOn()); renderLobby(); });
    appEl.querySelector('#maBtnMute').addEventListener('click', () => { AU.setMuted(!AU.isMuted()); renderLobby(); });
    appEl.querySelector('#maBtnCalm').addEventListener('click', () => { G.calmMode = !G.calmMode; AU.setCalmMode(G.calmMode); renderLobby(); });
    appEl.querySelector('#maCamSelect').addEventListener('change', (e) => { VI.setCameraDevice(e.target.value); });
    appEl.querySelector('#maChkMic').addEventListener('change', (e) => { G.micGlow = !!e.target.checked; });
    appEl.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { G.tab = b.dataset.tab; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-gfilter]').forEach((b) => b.addEventListener('click', () => { G.gradeFilter = b.dataset.gfilter; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-team]').forEach((b) => b.addEventListener('click', () => { G.activeTeamIdx = Number(b.dataset.team) || 0; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-sortpack]').forEach((b) => b.addEventListener('click', () => { G.sortPackId = b.dataset.sortpack; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-lantern]').forEach((b) => b.addEventListener('click', () => { G.lanternIdx = Number(b.dataset.lantern) || 0; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-diff]').forEach((b) => b.addEventListener('click', () => { G.difficulty = b.dataset.diff; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { G.mode = b.dataset.mode; if (G.mode !== 'slice') G.players = 1; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-players]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) { G.players = Number(b.dataset.players) || 1; renderLobby(); } }));
    appEl.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { G.viewMode = b.dataset.view; AU.unlock(); AU.pop(); renderLobby(); }));
    appEl.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => {
      G.unitId = b.dataset.unit;
      G.sliceDeckId = b.dataset.unit;
      G.tiltDeckId = b.dataset.unit + '_tilt';
      G.practiseSubset = null;
      AU.unlock(); AU.pop(); renderLobby();
    }));
    appEl.querySelector('#maBtnStart').addEventListener('click', () => { AU.unlock(); startArena(); });
    renderDiagPanel();
  }

  /* ------------------------------------------------------------------
     4. STAGE STARTUP, GET READY SCREEN (STAGE 2 #3) & 5-BEAT TURN ENGINE
     ------------------------------------------------------------------ */
  let stageKeyHandler = null;
  function unbindStageKeys() {
    if (stageKeyHandler) { root.removeEventListener('keydown', stageKeyHandler); stageKeyHandler = null; }
  }
  function stopArenaLoop() {
    G.running = false;
    G.readyToPlay = false;
    unbindStageKeys();
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
  }

  function startArena() {
    stopArenaLoop();
    G.screen = 'stage';
    G.readyToPlay = false;
    G.trackingReady = false;
    G.running = false;
    G.pausedMissing = false;
    G.getReadyStartMs = performance.now();
    G.remainingSec = G.durationSec;
    G.scores = [0, 0];
    G.combo = [0, 0];
    G.bestCombo = 0;
    G.hits = 0;
    G.answersInLantern = 0;
    G.mastered = [];
    G.orbs = [];
    G.halves = [];
    G.particles = [];
    G.rings = [];
    G.popups = [];
    G.skyLanterns = [];
    G.grabbedByHand.clear();
    G.portalFlash = { left: 0, right: 0 };
    G.hitStopUntil = 0;
    G.shakeMag = 0;
    G.camZoom = 1.0;
    G.bridgePlaced = [];
    G.bridgeStones = [];
    G.bridgeWalkT = -1;
    G.verbIdx = 0;
    G.verbProgress = 0;
    G.verbMoving = false;
    G.poseCharge = 0;
    G.poseCool = 0;
    G.tiltCool = 0;
    G.tiltPlayerX = 0.5;
    G.tiltWrongSide = '';
    G.roundSeq += 1;
    G.grumbleMood = G.litLanterns >= 4 ? 'giggling' : (G.litLanterns >= 2 ? 'curious' : 'grumpy');
    VI.setManualControl(0, false);
    VI.playerLock.reset();
    VI.poseTracker.reset();
    VI.verbRec.clear();

    const unit = currentUnit();
    const deckWords = (G.practiseSubset && G.practiseSubset.length) ? G.practiseSubset : unit.words;
    G.session = TE.createSession(deckWords, { choicesCount: 3, difficulty: G.difficulty });
    deckWords.forEach((w) => { const u = DK.resolveArt(w.id); if (u) DK.getImage(u); });
    DK.TEAMS.forEach((t) => DK.getImage(t.img));

    const teamA = DK.TEAMS[G.players === 2 ? 0 : G.activeTeamIdx];
    const teamB = DK.TEAMS[1];
    const isMirrorSide = (G.tab === 'adventure' && currentLantern().id === 'act_it_out') || (G.tab === 'freeplay' && G.mode === 'pose');

    appEl.innerHTML = `
      <div class="ma-stage">
        <canvas id="maCanvas" class="ma-canvas"></canvas>

        <header class="ma-stage-hud">
          <div class="ma-hud-group">
            <div class="ma-score-pill" id="maLogoStageHold" title="Hold 2s for Teacher Test Panel">
              <img src="${esc(teamA.img)}" alt="">
              <span>${G.tab === 'adventure' ? esc(G.pupils[G.pupilIdx] || 'P1') : esc(teamA.name)}</span>
              <b id="maScore0">0</b>
            </div>
            ${G.tab === 'freeplay' && G.players === 2 ? `
              <div class="ma-score-pill"><img src="${esc(teamB.img)}" alt=""><span>${esc(teamB.name)}</span><b id="maScore1">0</b></div>
            ` : ''}
          </div>

          <div class="ma-target-pill">
            <span class="ma-target-tag" id="maTargetTag">READY</span>
            <strong class="ma-target-word" id="maTargetWord">Get Ready!</strong>
            <button type="button" class="ma-say-btn" id="maBtnRepeat" title="Hear clue again">Hear</button>
          </div>

          <div class="ma-hud-group">
            <div class="ma-clock-pill" id="maClockPill"><b id="maClockVal">${G.tab === 'adventure' ? '20s' : (G.durationSec + 's')}</b></div>
            <button type="button" class="ma-btn" id="maBtnCycleView">${G.viewMode === 'world' ? 'World' : (G.viewMode === 'mirror' ? 'Mirror' : 'Stage')}</button>
            <button type="button" class="ma-btn" id="maBtnEndNow" title="Finish & Summary">Finish</button>
            <button type="button" class="ma-btn ma-btn-exit" id="maBtnBackLobby" title="Leave at any moment (turns camera off)">✕</button>
          </div>
        </header>

        ${isMirrorSide ? `
          <aside class="ma-side-card" id="maSideCard">
            <span class="ma-lantern-num" id="maSideBadge">ACT IT OUT</span>
            <h3 id="maSideTitle">Get Ready!</h3>
            <p id="maSideCue">Stand in view so we can see your whole body.</p>
            <div class="ma-charge-bar"><div class="ma-charge-fill" id="maSideFill"></div></div>
            <button type="button" class="ma-action-btn" id="maBtnTeacherYes">Teacher: Yes! (Space)</button>
          </aside>
        ` : ''}

        <div class="ma-say-banner hidden" id="maSayBanner">
          <div style="font-size:.82rem;font-weight:900;color:var(--teal-deep);letter-spacing:.04em;">WHOLE CLASS — SAY IT TOGETHER!</div>
          <div class="ma-say-sent" id="maSayText"></div>
          <div class="ma-say-row">
            <button type="button" class="ma-start-btn" id="maBtnClassSaid" style="padding:10px 22px;font-size:1.05rem;">Light the Lantern! (Class Said It)</button>
            <div id="maMicWrap" class="${G.micGlow ? '' : 'hidden'}">
              <div class="ma-mic-bar"><div class="ma-mic-fill" id="maMicFill"></div></div>
            </div>
          </div>
          ${G.micGlow ? `<div class="ma-mic-note">Mic measures loudness only, not correct English · No sound is recorded.</div>` : ''}
        </div>

        <div class="ma-comeback hidden" id="maComeBack">Come back! Step into view to keep playing!</div>

        <div class="ma-stage-bottom">
          <span class="ma-cam-chip" id="maCamChip">Loading local AI…</span>
          <div class="ma-sentence-pill" id="maSentencePill">${esc(G.lastSentence)}</div>
          ${(G.tab === 'adventure' && currentLantern().id === 'two_paths') || (G.tab === 'freeplay' && G.mode === 'tilt')
            ? `<button type="button" class="ma-action-btn" id="maBtnTiltLock">Lock Path (Space)</button>` : ''}
        </div>

        <div class="ma-getready-overlay" id="maGetReady">
          <div class="ma-getready-card">
            <h3 id="maGrTitle">Loading Local Camera AI…</h3>
            <p id="maGrHint">Clock waits until tracking is ready and the player raises one hand, or tap Play by touch.</p>
            <div class="ma-error-box hidden" id="maGrErr"></div>
            <div class="ma-getready-actions">
              <button type="button" class="ma-btn hidden" id="maBtnRetryCam">Try again</button>
              <button type="button" class="ma-start-btn" id="maBtnPlayTouch" style="padding:10px 20px;font-size:1.02rem;">Play by touch</button>
            </div>
          </div>
        </div>
      </div>
    `;

    bindLogoHold(appEl.querySelector('#maLogoStageHold'));
    const canvas = appEl.querySelector('#maCanvas');
    bindStageInput(canvas);

    // Fix #13: Exit button works at ANY moment (even mid-camera-init) and stops camera immediately!
    appEl.querySelector('#maBtnBackLobby').addEventListener('click', () => {
      stopArenaLoop();
      VI.stopCamera();
      AU.stopMicMeter();
      G.screen = 'lobby';
      renderLobby();
    });
    appEl.querySelector('#maBtnEndNow').addEventListener('click', () => finishArena());
    appEl.querySelector('#maBtnCycleView').addEventListener('click', (e) => {
      const order = ['world', 'mirror', 'backdrop'];
      G.viewMode = order[(order.indexOf(G.viewMode) + 1) % order.length];
      e.currentTarget.textContent = G.viewMode === 'world' ? 'World' : (G.viewMode === 'mirror' ? 'Mirror' : 'Stage');
      AU.pop();
    });
    appEl.querySelector('#maBtnRepeat').addEventListener('click', () => speakCurrentPrompt());
    appEl.querySelector('#maBtnPlayTouch').addEventListener('click', () => {
      AU.unlock();
      VI.fallbackToTouch('Touch / Smartboard Mode');
      const chip = appEl.querySelector('#maCamChip');
      if (chip) { chip.classList.remove('is-cam'); chip.textContent = 'Touch / Smartboard Mode'; }
      beginLiveGameplay();
    });
    appEl.querySelector('#maBtnRetryCam').addEventListener('click', () => {
      AU.unlock();
      bootVisionForStage();
    });
    const btnYes = appEl.querySelector('#maBtnTeacherYes');
    if (btnYes) btnYes.addEventListener('click', () => { AU.unlock(); completeCurrentActOrPose(); });
    const btnTilt = appEl.querySelector('#maBtnTiltLock');
    if (btnTilt) btnTilt.addEventListener('click', () => { AU.unlock(); evaluateTiltChoice(G.tiltPlayerX < 0.5 ? 'left' : 'right'); });
    appEl.querySelector('#maBtnClassSaid').addEventListener('click', () => { AU.unlock(); completeSayBeat(); });

    stageKeyHandler = (e) => {
      if (G.screen !== 'stage' || !G.running) return;
      if (G.beat === 'say' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault(); completeSayBeat(); return;
      }
      const isTiltNow = (G.tab === 'adventure' && currentLantern().id === 'two_paths') || (G.tab === 'freeplay' && G.mode === 'tilt');
      const isActNow  = (G.tab === 'adventure' && currentLantern().id === 'act_it_out') || (G.tab === 'freeplay' && G.mode === 'pose');
      if (isTiltNow) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); VI.setManualControl(-0.85, false); }
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); VI.setManualControl(0.85, false); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); evaluateTiltChoice(G.tiltPlayerX < 0.5 ? 'left' : 'right'); }
      } else if (isActNow && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault(); completeCurrentActOrPose();
      }
    };
    root.addEventListener('keydown', stageKeyHandler);

    if (G.micGlow) AU.startMicMeter();
    bootVisionForStage();

    G.lastFramePerf = performance.now();
    G.rafId = requestAnimationFrame(loopFrame);
  }

  function bootVisionForStage() {
    const trackerKind = activeTrackerKind();
    const errEl = appEl.querySelector('#maGrErr');
    const retryBtn = appEl.querySelector('#maBtnRetryCam');
    const titleEl = appEl.querySelector('#maGrTitle');
    const hintEl = appEl.querySelector('#maGrHint');
    if (errEl) errEl.classList.add('hidden');
    if (retryBtn) retryBtn.classList.add('hidden');

    VI.initCamera(videoEl, trackerKind, (status, text, st) => {
      const chip = appEl.querySelector('#maCamChip');
      if (chip) {
        chip.classList.toggle('is-cam', status === 'camera');
        chip.textContent = text;
      }
      if (status === 'camera') {
        G.trackingReady = true;
        if (titleEl) titleEl.textContent = 'Get Ready! Raise One Hand to Start!';
        if (hintEl) hintEl.textContent = 'Stand inside the glowing outline. Raising one hand locks onto YOU and ignores classmates behind.';
      } else if (status === 'touch' && st && st.errorKind) {
        if (titleEl) titleEl.textContent = 'Camera Could Not Start';
        if (errEl) { errEl.textContent = st.errorDetail || text; errEl.classList.remove('hidden'); }
        if (retryBtn) retryBtn.classList.remove('hidden');
      }
    }, { wantCutout: G.viewMode === 'world' });
  }

  function beginLiveGameplay() {
    if (G.readyToPlay) return;
    G.readyToPlay = true;
    G.running = true;
    const ov = appEl.querySelector('#maGetReady');
    if (ov) ov.classList.add('hidden');
    AU.countdown(true);

    if (G.tab === 'adventure') {
      startNextAdventureTurn();
    } else {
      if (G.mode === 'slice') { pickFreeSliceTarget(); spawnFreeSliceWave(); G.spawnTimer = 2.4; }
      else if (G.mode === 'sort') { updateTargetHud(); spawnFreeSortOrb(); spawnFreeSortOrb(); G.spawnTimer = 2.0; }
      else if (G.mode === 'tilt') { pickNextTiltQuestion(); }
      else { pickNextFreePose(); }
    }
  }

  /* ------------------------------------------------------------------
     5. STAGE 3: 5-BEAT TURN ENGINE (HEAR -> MOVE -> SEE -> SAY -> SWAP)
     ------------------------------------------------------------------ */
  function startNextAdventureTurn() {
    const lt = currentLantern();
    const pupilId = G.pupils[G.pupilIdx % G.pupils.length];
    if (!G.playedPupils.includes(pupilId)) G.playedPupils.push(pupilId);

    const sayEl = appEl.querySelector('#maSayBanner');
    if (sayEl) sayEl.classList.add('hidden');
    G.turnSec = 20;
    G.beat = 'hear';
    G.beatTimer = 1.6; // Beat 1: Hear clue FIRST (no text yet!)
    G.orbs = [];
    G.bridgeStones = [];
    G.bridgePlaced = [];
    G.bridgeWalkT = -1;
    G.grabbedByHand.clear();

    const pillScore = appEl.querySelector('#maLogoStageHold span');
    if (pillScore) pillScore.textContent = pupilId;

    if (lt.id === 'cloud_cutter' || lt.id === 'talk_grumble') {
      G.curQ = G.session.nextQuestion({ pupilId });
      // Spawn the 3 clouds immediately so target is NEVER absent (>0.5s check!)
      const slots = [0.22, 0.50, 0.78];
      const cols = ['#7fd8f2', '#ffe074', '#fbcfe8'];
      G.curQ.choices.forEach((w, idx) => {
        const r = Math.max(66, Math.min(84, Math.round(G.canvasW * 0.056)));
        G.orbs.push({
          id: G.nextOrbId++,
          word: w,
          artUrl: DK.resolveArt(w.id),
          x: G.canvasW * slots[idx],
          y: G.canvasH * 0.44 + (idx === 1 ? -32 : 16),
          baseY: G.canvasH * 0.44 + (idx === 1 ? -32 : 16),
          vx: (idx - 1) * 14,
          vy: 0,
          r,
          color: cols[idx % cols.length],
          rot: 0, vrot: 0, wobble: 0, wrongCool: 0, scale: 0.1, targetScale: 1,
          phase: idx * 2.1
        });
      });
      G.lastSentence = `Listen! Desk job: point to the right cloud! (Next up: ${G.pupils[(G.pupilIdx + 1) % G.pupils.length]})`;
      speakCurrentPrompt();
    } else if (lt.id === 'word_bridge') {
      const sents = currentUnit().bridgeSentences || [];
      G.bridgeQ = sents[G.answersInLantern % Math.max(1, sents.length)] || { words: ['The', 'cat', 'sleeps'], full: 'The cat sleeps.', action: 'sparkle' };
      const shuffled = shuffle(G.bridgeQ.words.map((txt, idx) => ({ idx, text: txt })));
      shuffled.forEach((item, i) => {
        const frac = (i + 1) / (shuffled.length + 1);
        G.bridgeStones.push({
          id: G.nextOrbId++,
          text: item.text,
          orderIdx: item.idx,
          x: G.canvasW * (0.14 + frac * 0.72),
          y: G.canvasH * (0.28 + (i % 2) * 0.14),
          homeX: G.canvasW * (0.14 + frac * 0.72),
          homeY: G.canvasH * (0.28 + (i % 2) * 0.14),
          w: Math.max(115, item.text.length * 16 + 34),
          h: 58,
          held: false, wobble: 0, swingAngle: 0, placed: false
        });
      });
      G.lastSentence = 'Build the bridge in order! Listen first!';
      speakCurrentPrompt();
    } else if (lt.id === 'two_paths') {
      const qs = currentUnit().twoPaths || [];
      G.tiltQ = qs[G.answersInLantern % Math.max(1, qs.length)];
      G.tiltGateY = 140;
      G.tiltCool = 0.25;
      G.tiltWrongSide = '';
      G.lastSentence = 'Listen to the question and lean Left or Right!';
      speakCurrentPrompt();
    } else if (lt.id === 'act_it_out') {
      const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
      G.verbProgress = 0;
      G.verbMoving = false;
      VI.verbRec.clear();
      G.lastSentence = `Desk job: do a mini "${v.label}" at your desk!`;
      updateSideCard(v.label, v.story + ' (' + v.cue + ')', 0);
      AU.speakWord(v.story, v.story);
    }

    updateTargetHud();
    updateScoreHud();
  }

  function speakCurrentPrompt() {
    if (G.tab === 'adventure') {
      const lt = currentLantern();
      if ((lt.id === 'cloud_cutter' || lt.id === 'talk_grumble') && G.curQ) {
        AU.speakWord(G.curQ.spokenPrompt, G.curQ.spokenPrompt);
      } else if (lt.id === 'word_bridge' && G.bridgeQ) {
        AU.speakWord(G.bridgeQ.full, G.bridgeQ.full);
      } else if (lt.id === 'two_paths' && G.tiltQ) {
        AU.speakWord(G.tiltQ.q, G.tiltQ.q);
      } else if (lt.id === 'act_it_out') {
        const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
        if (v) AU.speakWord(v.story, v.story);
      }
    } else if (G.mode === 'slice' && G.targetWord) {
      AU.speakWord(G.targetWord.label, G.targetWord.label);
    } else if (G.mode === 'tilt' && G.tiltQ) {
      AU.speakWord(G.tiltQ.q, G.tiltQ.q);
    } else if (G.mode === 'pose' && G.poseAction) {
      AU.speakWord(G.poseAction.command, G.poseAction.command);
    }
  }

  function enterSayBeat(sentence) {
    G.beat = 'say';
    G.lastSentence = sentence;
    G.camZoom = G.calmMode ? 1.0 : 1.045; // Subtle camera push forward on success!
    const sayEl = appEl.querySelector('#maSayBanner');
    const txtEl = appEl.querySelector('#maSayText');
    if (txtEl) txtEl.textContent = sentence;
    if (sayEl) sayEl.classList.remove('hidden');
    AU.speakWord(sentence, sentence);
    updateScoreHud();
  }

  function completeSayBeat() {
    if (G.beat !== 'say') return;
    const sayEl = appEl.querySelector('#maSayBanner');
    if (sayEl) sayEl.classList.add('hidden');
    G.answersInLantern += 1;
    G.pupilIdx += 1;

    // Check if this lantern is now LIT!
    if (G.answersInLantern >= G.targetAnswersPerLantern) {
      G.litLanterns = Math.min(5, Math.max(G.litLanterns, G.lanternIdx + 1));
      if (G.lanternIdx === 4) {
        // Grand Finale: Grumble laughs & rains stars + pupil ID lanterns float up!
        G.grumbleMood = 'happy';
        if (!G.calmMode) G.shakeMag = 11;
        AU.celebrateGrand();
        spawnStarRain();
        G.playedPupils.forEach((pid, i) => {
          G.skyLanterns.push({
            label: pid,
            x: G.canvasW * (0.12 + ((i + 0.5) / Math.max(1, G.playedPupils.length)) * 0.76),
            y: G.canvasH + 40 + (i % 3) * 48,
            vy: -48 - (i % 3) * 14
          });
        });
        setTimeout(() => { if (G.screen === 'stage') finishArena(); }, 3400);
      } else {
        G.grumbleMood = G.litLanterns >= 3 ? 'giggling' : 'curious';
        AU.celebrateMedium();
        burstParticles(G.canvasW * 0.5, G.canvasH * 0.65, '#ffc93c', G.calmMode ? 14 : 36);
        showToast(`Lantern ${G.lanternIdx + 1} LIT! Island grows warmer!`);
        setTimeout(() => { if (G.screen === 'stage') finishArena(); }, 1800);
      }
      return;
    }

    // Beat 5: Quick Swap (4.5s — total turn + swap <= 26s!)
    G.beat = 'swap';
    G.swapSec = 4.5;
    G.grumbleMood = G.litLanterns >= 3 ? 'giggling' : 'curious';
    const nextP = G.pupils[G.pupilIdx % G.pupils.length];
    G.lastSentence = `Next up: ${nextP}! Step into the spot — get ready!`;
    updateTargetHud();
    updateScoreHud();
  }

  function spawnStarRain() {
    const count = G.calmMode ? 24 : 70;
    for (let i = 0; i < count; i++) {
      G.particles.push({
        x: Math.random() * G.canvasW,
        y: -20 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 40,
        vy: 120 + Math.random() * 140,
        size: 7 + Math.random() * 8,
        color: ['#ffc93c', '#fff7d1', '#39b6e8', '#ff5fa2', '#2fc58a'][i % 5],
        life: 3.0, maxLife: 3.0
      });
    }
  }

  function updateTargetHud() {
    const tagEl = appEl.querySelector('#maTargetTag');
    const wordEl = appEl.querySelector('#maTargetWord');
    if (!tagEl || !wordEl) return;

    if (G.tab === 'adventure') {
      const lt = currentLantern();
      if (G.beat === 'hear') {
        tagEl.textContent = 'LISTEN FIRST';
        wordEl.textContent = 'Listen carefully to the clue…';
      } else if (G.beat === 'swap') {
        tagEl.textContent = 'SWAP PLAYER';
        wordEl.textContent = `Next up: ${G.pupils[G.pupilIdx % G.pupils.length]} (${Math.ceil(G.swapSec)}s)`;
      } else if ((lt.id === 'cloud_cutter' || lt.id === 'talk_grumble') && G.curQ) {
        tagEl.textContent = lt.id === 'talk_grumble' ? 'GRUMBLE ASKS' : (G.curQ.isHardNot ? 'CUT NOT:' : 'CLUE');
        wordEl.textContent = G.curQ.spokenPrompt;
      } else if (lt.id === 'word_bridge' && G.bridgeQ) {
        tagEl.textContent = 'WORD BRIDGE';
        wordEl.textContent = G.bridgePlaced.length ? G.bridgePlaced.join(' ') + ' …' : 'Catch the first word stone!';
      } else if (lt.id === 'two_paths' && G.tiltQ) {
        tagEl.textContent = 'TWO PATHS';
        wordEl.textContent = G.tiltQ.q;
      } else if (lt.id === 'act_it_out') {
        const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
        tagEl.textContent = 'ACT IT OUT';
        wordEl.textContent = v ? v.story : 'Act it out!';
      }
      return;
    }

    if (G.mode === 'slice' && G.targetWord) {
      tagEl.textContent = 'SLICE';
      wordEl.textContent = G.targetWord.label;
    } else if (G.mode === 'sort') {
      const pack = currentSortPack();
      tagEl.textContent = 'SORT';
      wordEl.textContent = `${pack.left.label}  |  ${pack.right.label}`;
    } else if (G.mode === 'tilt' && G.tiltQ) {
      tagEl.textContent = 'LEAN';
      wordEl.textContent = G.tiltQ.q;
    } else if (G.mode === 'pose' && G.poseAction) {
      tagEl.textContent = 'POSE';
      wordEl.textContent = G.poseAction.label;
    }
  }

  function updateSideCard(title, cue, progress01) {
    const tEl = appEl.querySelector('#maSideTitle');
    const cEl = appEl.querySelector('#maSideCue');
    const fEl = appEl.querySelector('#maSideFill');
    if (tEl) tEl.textContent = title;
    if (cEl) cEl.textContent = cue;
    if (fEl) fEl.style.width = Math.round(Math.max(0, Math.min(1, progress01)) * 100) + '%';
  }

  function updateScoreHud() {
    const s0 = appEl.querySelector('#maScore0');
    const s1 = appEl.querySelector('#maScore1');
    if (s0) s0.textContent = String(G.scores[0]);
    if (s1) s1.textContent = String(G.scores[1]);
    const sent = appEl.querySelector('#maSentencePill');
    if (sent) sent.textContent = G.lastSentence;
  }

  /* ------------------------------------------------------------------
     6. FREE PLAY HELPERS (Fixes #6 target <= 0.5s, #1, #3, #5, #7)
     ------------------------------------------------------------------ */
  function pickFreeSliceTarget() {
    const deck = currentSliceDeck();
    const res = TE.ensureTargetAvailable(G.targetWord, G.orbs, deck.words, { maxOrbs: G.players === 2 ? 6 : 4 });
    G.targetWord = res.target;
    if (G.targetWord && !G.orbs.some((o) => o.word.id === G.targetWord.id)) {
      const x = G.canvasW * (0.28 + Math.random() * 0.44);
      G.orbs.push(makeFreeOrb(G.targetWord, x, G.canvasH + 64, 0, -G.canvasH * 1.05, 'any', null));
    }
    updateTargetHud();
    if (G.targetWord) AU.speakWord(G.targetWord.label, G.targetWord.label);
  }

  function makeFreeOrb(wordObj, x, y, vx, vy, sideLock, sortSide) {
    const r = Math.max(58, Math.min(76, Math.round(G.canvasW * 0.046)));
    const palette = ['#4f9dff', '#ff5fa2', '#ffb320', '#2fc58a', '#9b7bff'];
    return {
      id: G.nextOrbId++,
      word: wordObj, artUrl: DK.resolveArt(wordObj.id),
      x, y, vx, vy, r, color: palette[G.nextOrbId % palette.length],
      sideLock: sideLock || 'any', sortSide: sortSide || null,
      rot: 0, vrot: (Math.random() - 0.5) * 0.5, wobble: 0, wrongCool: 0, scale: 1, targetScale: 1
    };
  }

  function spawnFreeSliceWave() {
    const deck = currentSliceDeck();
    if (!G.targetWord) pickFreeSliceTarget();
    const maxOrbs = G.players === 2 ? 6 : 4;
    if (G.orbs.length >= maxOrbs) return;
    const others = shuffle(deck.words.filter((w) => w.id !== G.targetWord.id));
    const slots = [0.18, 0.39, 0.61, 0.82];
    const picks = shuffle([G.targetWord, others[0], others[1], others[2]].filter(Boolean));
    picks.forEach((w, idx) => {
      const x = G.canvasW * slots[idx];
      G.orbs.push(makeFreeOrb(w, x, G.canvasH + 64 + idx * 54, (G.canvasW * 0.5 - x) * 0.1, -(G.canvasH * (1.02 + (idx % 2) * 0.08)), G.players === 2 ? (idx < 2 ? 'left' : 'right') : 'any', null));
    });
  }

  function spawnFreeSortOrb() {
    if (G.orbs.length >= 4) return;
    const pack = currentSortPack();
    const item = pack.items[Math.floor(Math.random() * pack.items.length)];
    G.orbs.push(makeFreeOrb(item, G.canvasW * (0.34 + Math.random() * 0.32), 96, (Math.random() - 0.5) * 32, 42, 'any', item.side));
  }

  function pickNextTiltQuestion() {
    if (!G.tiltQueue.length) G.tiltQueue = shuffle(currentTiltDeck().questions);
    G.tiltQ = G.tiltQueue.shift();
    G.tiltGateY = 132;
    G.tiltCool = 0.25;
    G.tiltWrongSide = '';
    updateTargetHud();
    if (G.tiltQ) AU.speakWord(G.tiltQ.q, G.tiltQ.q);
  }

  function pickNextFreePose() {
    if (!G.poseQueue.length) G.poseQueue = shuffle(DK.POSE_ACTIONS);
    G.poseAction = G.poseQueue.shift();
    G.poseCharge = 0;
    G.poseCool = 0.25;
    updateTargetHud();
    if (G.poseAction) {
      updateSideCard(G.poseAction.label, G.poseAction.command, 0);
      AU.speakWord(G.poseAction.command, G.poseAction.command);
    }
  }

  /* ------------------------------------------------------------------
     7. INTERACTIONS & HIT RESPONSE (4 ANSWERS IN THE SAME INSTANT!)
     Picture + Movement + Sound + Light + 60ms Hit-Stop
     ------------------------------------------------------------------ */
  function burstParticles(x, y, color, count) {
    const maxP = 45;
    const avail = Math.max(0, maxP - G.particles.length);
    const n = Math.min(avail, G.calmMode ? Math.min(10, count || 12) : (count || 24));
    const colors = [color, '#ffc93c', '#ffffff', '#2fc58a', '#39b6e8'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 110 + Math.random() * 340;
      G.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 80,
        size: 5 + Math.random() * 7, color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.3, maxLife: 0.85
      });
    }
    G.rings.push({ x, y, r: 24, maxR: 165, color: color || '#ffc93c', life: 0.36, maxLife: 0.36 });
  }

  function addPopup(x, y, text, color) {
    G.popups.push({ x, y, text, color: color || '#ffe074', life: 0.95, maxLife: 0.95 });
  }

  function segHitsCircle(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 < 1) return Math.hypot(cx - x1, cy - y1) <= r;
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / l2));
    return Math.hypot(cx - (x1 + t * dx), cy - (y1 + t * dy)) <= r;
  }

  function handleCloudOrOrbCut(orb, hand, teamSlot) {
    const targetObj = G.tab === 'adventure' ? (G.curQ && G.curQ.target) : G.targetWord;
    const isTarget = targetObj && orb.word.id === targetObj.id;

    if (isTarget) {
      G.combo[teamSlot] += 1;
      G.bestCombo = Math.max(G.bestCombo, G.combo[teamSlot]);
      const pts = 10 + Math.min(10, (G.combo[teamSlot] - 1) * 2);
      G.scores[teamSlot] += pts;
      G.hits += 1;
      G.hitStopUntil = performance.now() + 60; // Stage 3: crisp 60ms hit-stop on cut!
      if (!G.calmMode) G.shakeMag = 6;
      AU.celebrateSmall(G.combo[teamSlot]);
      burstParticles(orb.x, orb.y, '#ffc93c', 28);
      addPopup(orb.x, orb.y - 26, `+${pts}!`, '#ffe074');

      // Two weighted spinning cloud halves + small cloud droplets!
      [-1, 1].forEach((dir) => {
        G.halves.push({
          x: orb.x, y: orb.y, vx: dir * (160 + Math.random() * 80), vy: -130,
          r: orb.r, color: orb.color, artUrl: orb.artUrl, word: orb.word, label: orb.word.label,
          dir, rot: 0, vrot: dir * 4.6, life: 0.78, maxLife: 0.78
        });
      });

      if (G.tab === 'adventure') {
        G.session.recordAnswer(targetObj.id, true, { pupilId: G.pupils[G.pupilIdx % G.pupils.length] });
        G.grumbleMood = G.litLanterns >= 3 ? 'giggling' : 'surprised';
        G.orbs = [];
        enterSayBeat(G.curQ.saySentence);
      } else {
        G.lastSentence = orb.word.sentence || `Great! It is ${orb.word.label}!`;
        if (!G.mastered.some((m) => m.id === orb.word.id)) G.mastered.push(orb.word);
        G.orbs = G.orbs.filter((o) => o.id !== orb.id);
        updateScoreHud();
        setTimeout(() => { if (G.running && G.screen === 'stage' && G.mode === 'slice') pickFreeSliceTarget(); }, 180);
      }
    } else if (orb.wrongCool <= 0) {
      // Informative mistake feedback (Stage 3 #4): wrong cloud speaks its own name!
      orb.wrongCool = 1.1;
      orb.wobble = 0.42;
      G.combo[teamSlot] = 0;
      AU.softBounce();
      if (G.tab === 'adventure' && targetObj) {
        const res = G.session.recordAnswer(targetObj.id, false, { wrongId: orb.word.id, pupilId: G.pupils[G.pupilIdx % G.pupils.length] });
        G.lastSentence = res.feedback;
        addPopup(orb.x, orb.y - 22, `That is ${orb.word.label}!`, '#bae6fd');
        AU.speakWord(res.feedback, res.feedback);
        updateScoreHud();
      } else {
        addPopup(orb.x, orb.y - 22, `That is ${orb.word.label}!`, '#bae6fd');
      }
    }
  }

  function evaluateTiltChoice(side) {
    if (!G.running || !G.tiltQ || G.tiltCool > 0) return false;
    const q = G.tiltQ;
    const gx = side === 'left' ? G.canvasW * 0.27 : G.canvasW * 0.73;
    const gy = G.canvasH * 0.50;
    if (side === q.ans) {
      G.combo[0] += 1;
      G.bestCombo = Math.max(G.bestCombo, G.combo[0]);
      G.scores[0] += 15;
      G.hits += 1;
      G.tiltCool = 0.7;
      G.hitStopUntil = performance.now() + 50;
      AU.celebrateSmall(G.combo[0]);
      burstParticles(gx, gy, '#ffc93c', 30);
      addPopup(gx, gy - 30, 'YES! +15', '#ffe074');
      if (G.tab === 'adventure') {
        enterSayBeat(q.sentence);
      } else {
        G.lastSentence = q.sentence;
        updateScoreHud();
        setTimeout(() => { if (G.running && G.screen === 'stage') pickNextTiltQuestion(); }, 420);
      }
      return true;
    } else {
      G.tiltCool = 0.75;
      G.tiltWrongSide = side;
      G.tiltGateY = Math.max(150, G.tiltGateY - 120);
      G.combo[0] = 0;
      AU.softBounce();
      const wrongLbl = q[side] ? q[side].label : 'that path';
      G.lastSentence = `That path goes to ${wrongLbl}! Try the other path!`;
      addPopup(gx, gy - 26, `Not ${wrongLbl}!`, '#bae6fd');
      updateScoreHud();
      return false;
    }
  }

  function completeCurrentActOrPose() {
    if (!G.running) return false;
    G.combo[0] += 1;
    G.bestCombo = Math.max(G.bestCombo, G.combo[0]);
    G.scores[0] += 15;
    G.hits += 1;
    G.hitStopUntil = performance.now() + 50;
    AU.celebrateSmall(G.combo[0]);
    burstParticles(G.canvasW * 0.42, G.canvasH * 0.5, '#2fc58a', 32);
    if (G.tab === 'adventure') {
      const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
      G.verbIdx += 1;
      enterSayBeat(v ? v.sentence : 'Great acting!');
    } else if (G.poseAction) {
      G.poseCool = 0.7;
      G.lastSentence = G.poseAction.sentence;
      updateScoreHud();
      setTimeout(() => { if (G.running && G.screen === 'stage') pickNextFreePose(); }, 480);
    }
    return true;
  }

  function bindStageInput(canvas) {
    const norm = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / Math.max(1, r.width), y: (e.clientY - r.top) / Math.max(1, r.height) };
    };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      AU.unlock();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      const p = norm(e);
      VI.pointerDown(e.pointerId, p.x, p.y, performance.now(), G.canvasW, G.canvasH);
      if (G.running && ((G.tab === 'adventure' && currentLantern().id === 'two_paths') || (G.tab === 'freeplay' && G.mode === 'tilt'))) {
        const side = p.x < 0.5 ? 'left' : 'right';
        VI.setManualControl(side === 'left' ? -0.82 : 0.82, false);
        if (p.y < 0.72) evaluateTiltChoice(side);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!VI.state.touchPointers.has(e.pointerId)) return;
      const p = norm(e);
      VI.pointerMove(e.pointerId, p.x, p.y, performance.now(), G.canvasW, G.canvasH);
    });
    const end = (e) => {
      if (!VI.state.touchPointers.has(e.pointerId)) return;
      try { if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      VI.pointerUp(e.pointerId);
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  /* ------------------------------------------------------------------
     8. MAIN 60fps LOOP & CANVAS RENDERER
     ------------------------------------------------------------------ */
  function loopFrame(nowMs) {
    if (G.screen !== 'stage') return;
    const canvas = appEl.querySelector('#maCanvas');
    if (!canvas) return;

    const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - G.lastFramePerf) / 1000));
    G.lastFramePerf = nowMs;
    VI.reportFrameTiming(nowMs, rawDt);

    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(320, Math.round(rect.width));
    const ch = Math.max(240, Math.round(rect.height));
    const dpr = VI.state.qualityTier >= 1 ? 1 : Math.min(root.devicePixelRatio || 1, 1.5);
    if (G.canvasW !== cw || G.canvasH !== ch || canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      G.canvasW = cw; G.canvasH = ch;
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }

    const trackerKind = activeTrackerKind();
    const hands = trackerKind === 'hand' ? VI.getActiveHands(nowMs, cw, ch) : [];
    const pose  = trackerKind === 'pose' ? VI.getActivePose(nowMs, cw, ch) : null;

    // Stage 2 #3: Get Ready screen check (raise one hand to lock & start!)
    if (!G.readyToPlay && G.trackingReady && VI.state.useCamera) {
      VI.sampleLightLevel(videoEl, nowMs);
      const hintEl = appEl.querySelector('#maGrHint');
      if (VI.state.lightLevel < 48 && hintEl) {
        hintEl.textContent = 'More light needed! Open blinds or turn on a classroom light.';
      } else if (pose && pose.detected) {
        if (hintEl) hintEl.textContent = VI.playerLock.placementHint(pose.landmarks);
        if (pose.leftHandUp || pose.rightHandUp || pose.bothHandsUp) {
          VI.playerLock.lockFromPose(pose.landmarks, nowMs);
          beginLiveGameplay();
        }
      } else if (hands.length > 0 && hands[0].y < 0.45) {
        VI.playerLock.lockFromHand(hands[0], nowMs);
        beginLiveGameplay();
      }
    }

    // Stage 2 #4: Player missing > 2s -> pause clock & show "Come back!"
    const isMissing = G.running && VI.state.useCamera && VI.playerLock.isLocked() && VI.playerLock.isMissing(nowMs);
    if (isMissing !== G.pausedMissing) {
      G.pausedMissing = isMissing;
      const cb = appEl.querySelector('#maComeBack');
      if (cb) cb.classList.toggle('hidden', !isMissing);
    }

    const inHitStop = nowMs < G.hitStopUntil;
    const dt = (inHitStop || G.pausedMissing) ? rawDt * 0.05 : rawDt;

    if (G.running && !G.pausedMissing) {
      G.camZoom += (1.0 - G.camZoom) * Math.min(1, rawDt * 2.5);
      G.camPanX = Math.sin(nowMs * 0.0005) * 0.6;

      if (G.tab === 'adventure') {
        updateAdventureFrame(dt, rawDt, cw, ch, hands, pose, nowMs);
      } else {
        updateFreePlayFrame(dt, rawDt, cw, ch, hands, pose, nowMs);
      }
    }

    // Update FX entities
    G.portalFlash.left = Math.max(0, G.portalFlash.left - rawDt);
    G.portalFlash.right = Math.max(0, G.portalFlash.right - rawDt);
    G.shakeMag *= Math.pow(0.001, rawDt);
    for (let i = G.halves.length - 1; i >= 0; i--) {
      const h = G.halves[i]; h.vy += ch * 0.85 * rawDt; h.x += h.vx * rawDt; h.y += h.vy * rawDt; h.rot += h.vrot * rawDt; h.life -= rawDt;
      if (h.life <= 0) G.halves.splice(i, 1);
    }
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i]; p.vy += 320 * rawDt; p.x += p.vx * rawDt; p.y += p.vy * rawDt; p.life -= rawDt;
      if (p.life <= 0) G.particles.splice(i, 1);
    }
    for (let i = G.rings.length - 1; i >= 0; i--) {
      const rg = G.rings[i]; rg.life -= rawDt; rg.r += (rg.maxR - rg.r) * Math.min(1, rawDt * 11);
      if (rg.life <= 0) G.rings.splice(i, 1);
    }
    for (let i = G.popups.length - 1; i >= 0; i--) {
      const pp = G.popups[i]; pp.y -= 64 * rawDt; pp.life -= rawDt;
      if (pp.life <= 0) G.popups.splice(i, 1);
    }
    for (const sl of G.skyLanterns) sl.y += sl.vy * rawDt;

    // Draw 60fps canvas frame
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (G.shakeMag > 0.4 && !G.calmMode) {
        ctx.translate((Math.random() - 0.5) * G.shakeMag * 2, (Math.random() - 0.5) * G.shakeMag * 2);
      }
      drawStageFrame(ctx, cw, ch, hands, pose, nowMs);
      ctx.restore();
    }

    if (G.showDiag && Math.floor(nowMs / 400) !== Math.floor((nowMs - rawDt * 1000) / 400)) renderDiagPanel();
    G.rafId = requestAnimationFrame(loopFrame);
  }

  function updateAdventureFrame(dt, rawDt, cw, ch, hands, pose, nowMs) {
    const lt = currentLantern();
    const cVal = appEl.querySelector('#maClockVal');

    if (G.beat === 'hear') {
      G.beatTimer -= rawDt;
      if (G.beatTimer <= 0) {
        G.beat = 'move';
        updateTargetHud();
      }
    } else if (G.beat === 'swap') {
      G.swapSec = Math.max(0, G.swapSec - rawDt);
      if (cVal) cVal.textContent = Math.ceil(G.swapSec) + 's';
      updateTargetHud();
      if (G.swapSec <= 0) startNextAdventureTurn();
      return;
    } else if (G.beat === 'say') {
      if (G.micGlow) {
        const lvl = AU.getMicLevel();
        const mf = appEl.querySelector('#maMicFill');
        if (mf) mf.style.width = Math.round(lvl * 100) + '%';
        if (lvl > 0.48) completeSayBeat();
      }
      return;
    }

    // 20-second turn timer during Move beat
    G.turnSec = Math.max(0, G.turnSec - rawDt);
    if (cVal) cVal.textContent = Math.ceil(G.turnSec) + 's';

    // Cloud Cutter & Talk to Grumble
    if (lt.id === 'cloud_cutter' || lt.id === 'talk_grumble') {
      for (const o of G.orbs) {
        o.wrongCool = Math.max(0, o.wrongCool - dt);
        o.wobble = Math.max(0, o.wobble - dt);
        o.scale += (o.targetScale - o.scale) * Math.min(1, dt * 8);
        o.y = o.baseY + Math.sin(nowMs * 0.0024 + o.phase) * 14;
      }
      if (G.beat === 'move') {
        for (const h of hands) {
          // Fix #3: Motionless hand NEVER cuts a cloud!
          if (!VC.isSliceMotion(h)) continue;
          AU.whoosh();
          const tr = h.trail || [];
          const prev = tr.length >= 2 ? tr[tr.length - 2] : h;
          for (let i = G.orbs.length - 1; i >= 0; i--) {
            const o = G.orbs[i];
            if (segHitsCircle(prev.sx || prev.x * cw, prev.sy || prev.y * ch, h.sx || h.x * cw, h.sy || h.y * ch, o.x, o.y, o.r * 1.04)) {
              handleCloudOrOrbCut(o, h, 0);
              break;
            }
          }
        }
      }
    } else if (lt.id === 'word_bridge' && G.bridgeQ) {
      const nextSlotIdx = G.bridgePlaced.length;
      const bridgeY = ch * 0.58;
      const slotW = Math.min(148, (cw * 0.72) / Math.max(1, G.bridgeQ.words.length));
      const startX = cw * 0.5 - (slotW * G.bridgeQ.words.length) * 0.5 + slotW * 0.5;
      const targetSlotX = startX + nextSlotIdx * slotW;

      for (const st of G.bridgeStones) {
        st.wobble = Math.max(0, st.wobble - dt);
        if (st.placed) continue;
        let holder = null;
        for (const h of hands) { if (G.grabbedByHand.get(h.id) === st.id) { holder = h; break; } }
        if (holder) {
          st.held = true;
          const hx = holder.sx || holder.x * cw;
          const hy = holder.sy || holder.y * ch;
          const dx = hx - st.x;
          st.x += dx * Math.min(1, dt * 15);
          st.y += (hy - st.y) * Math.min(1, dt * 15);
          st.swingAngle = Math.max(-0.26, Math.min(0.26, -dx * 0.004)); // Pendulum swing behind hand!
          if (Math.hypot(st.x - targetSlotX, st.y - bridgeY) < 92) {
            if (st.orderIdx === nextSlotIdx) {
              st.placed = true; st.held = false; st.x = targetSlotX; st.y = bridgeY; st.swingAngle = 0;
              G.grabbedByHand.delete(holder.id);
              G.bridgePlaced.push(st.text);
              G.scores[0] += 5;
              AU.pop();
              burstParticles(targetSlotX, bridgeY, '#ffc93c', 16);
              updateTargetHud();
              if (G.bridgePlaced.length >= G.bridgeQ.words.length) {
                G.hits += 1;
                G.bridgeWalkT = 0;
                AU.celebrateSmall(G.combo[0] + 1);
                enterSayBeat(G.bridgeQ.full);
              }
            } else {
              st.wobble = 0.45; st.held = false;
              st.x = st.homeX; st.y = st.homeY; st.swingAngle = 0;
              G.grabbedByHand.delete(holder.id);
              AU.softBounce();
              addPopup(targetSlotX, bridgeY - 36, 'Try the next word in order!', '#bae6fd');
            }
          }
        } else {
          st.held = false;
          st.swingAngle *= Math.pow(0.05, dt);
          for (const h of hands) {
            if (G.grabbedByHand.has(h.id)) continue;
            const hx = h.sx || h.x * cw, hy = h.sy || h.y * ch;
            if (Math.hypot(st.x - hx, st.y - hy) < 76) {
              G.grabbedByHand.set(h.id, st.id);
              AU.pop();
              break;
            }
          }
        }
      }
      if (G.bridgeWalkT >= 0 && G.bridgeWalkT < 1) G.bridgeWalkT = Math.min(1, G.bridgeWalkT + rawDt * 0.6);
    } else if (lt.id === 'two_paths') {
      G.tiltCool = Math.max(0, G.tiltCool - dt);
      const lean = pose ? pose.leanX : 0;
      G.tiltPlayerX += (Math.max(0.18, Math.min(0.82, 0.5 + lean * 0.34)) - G.tiltPlayerX) * Math.min(1, dt * 8);
      if (G.tiltQ && G.tiltCool <= 0 && G.beat === 'move') {
        G.tiltGateY += Math.max(40, ch * 0.085) * dt;
        const side = G.tiltPlayerX < 0.5 ? 'left' : 'right';
        if ((pose && pose.detected && pose.bothHandsUp && G.tiltGateY > 190) || G.tiltGateY >= ch * 0.65) {
          evaluateTiltChoice(side);
        }
      }
    } else if (lt.id === 'act_it_out') {
      const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
      if (v && pose && pose.detected && pose.landmarks) {
        const res = VI.verbRec.evaluate(v.id, pose.landmarks, nowMs);
        G.verbMoving = res.progress > 0.06;
        G.verbProgress = res.progress;
        updateSideCard(v.label, v.story + ' — ' + v.cue, res.progress);
        if (res.matched) completeCurrentActOrPose();
      } else {
        G.verbMoving = false;
      }
    }
  }

  function updateFreePlayFrame(dt, rawDt, cw, ch, hands, pose, nowMs) {
    G.remainingSec = Math.max(0, G.remainingSec - rawDt);
    const cVal = appEl.querySelector('#maClockVal');
    const cPill = appEl.querySelector('#maClockPill');
    if (cVal) cVal.textContent = Math.ceil(G.remainingSec) + 's';
    if (cPill) cPill.classList.toggle('is-urgent', G.remainingSec <= 10);
    if (G.remainingSec <= 0) { finishArena(); return; }

    if (G.mode === 'tilt') {
      G.tiltCool = Math.max(0, G.tiltCool - dt);
      const lean = pose ? pose.leanX : 0;
      G.tiltPlayerX += (Math.max(0.16, Math.min(0.84, 0.5 + lean * 0.34)) - G.tiltPlayerX) * Math.min(1, dt * 9);
      if (G.tiltQ && G.tiltCool <= 0) {
        G.tiltGateY += Math.max(46, ch * 0.095) * dt;
        const side = G.tiltPlayerX < 0.5 ? 'left' : 'right';
        if ((pose && pose.detected && pose.bothHandsUp && G.tiltGateY > 195) || G.tiltGateY >= ch * 0.68) {
          evaluateTiltChoice(side);
        }
      }
    } else if (G.mode === 'pose') {
      G.poseCool = Math.max(0, G.poseCool - dt);
      if (G.poseAction && G.poseCool <= 0 && pose) {
        const matched = Boolean(pose.detected && pose[G.poseAction.id]);
        G.poseCharge = matched ? Math.min(1, G.poseCharge + dt / 0.85) : Math.max(0, G.poseCharge - dt * 0.45);
        updateSideCard(G.poseAction.label, G.poseAction.command, G.poseCharge);
        if (G.poseCharge >= 1) completeCurrentActOrPose();
      }
    } else {
      G.spawnTimer -= dt;
      if (G.mode === 'slice') {
        const hasT = G.targetWord && G.orbs.some((o) => o.word.id === G.targetWord.id);
        if (G.spawnTimer <= 0 || !hasT) { spawnFreeSliceWave(); G.spawnTimer = 2.4; }
      } else if (G.spawnTimer <= 0 && G.orbs.length < 3) {
        spawnFreeSortOrb(); G.spawnTimer = 1.9;
      }

      const gravity = G.mode === 'slice' ? ch * 0.78 : 0;
      for (let i = G.orbs.length - 1; i >= 0; i--) {
        const o = G.orbs[i];
        o.wrongCool = Math.max(0, o.wrongCool - dt);
        o.wobble = Math.max(0, o.wobble - dt);
        if (G.mode === 'slice') {
          o.vy += gravity * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vrot * dt;
          if (o.y > ch + 130 && o.vy > 0) G.orbs.splice(i, 1);
        } else {
          let heldBy = null;
          for (const h of hands) { if (G.grabbedByHand.get(h.id) === o.id) { heldBy = h; break; } }
          if (heldBy) {
            o.x += ((heldBy.sx || heldBy.x * cw) - o.x) * Math.min(1, dt * 18);
            o.y += ((heldBy.sy || heldBy.y * ch) - o.y) * Math.min(1, dt * 18);
            o.scale = 1.1;
          } else {
            o.x += o.vx * dt; o.y += o.vy * dt;
            if (o.x < cw * 0.24) { o.x = cw * 0.24; o.vx = Math.abs(o.vx); }
            if (o.x > cw * 0.76) { o.x = cw * 0.76; o.vx = -Math.abs(o.vx); }
            if (o.y > ch - 70) { o.y = 95; o.x = cw * (0.35 + Math.random() * 0.30); }
          }
        }
      }

      const activeHandIds = new Set(hands.map((h) => h.id));
      for (const hid of Array.from(G.grabbedByHand.keys())) {
        if (!activeHandIds.has(hid)) G.grabbedByHand.delete(hid);
      }

      for (const h of hands) {
        const hx = h.sx || h.x * cw, hy = h.sy || h.y * ch;
        if (G.mode === 'slice') {
          if (!VC.isSliceMotion(h)) continue; // Fix #3
          AU.whoosh();
          const tr = h.trail || [];
          const prev = tr.length >= 2 ? tr[tr.length - 2] : h;
          const teamSlot = (G.players === 2 && h.x >= 0.5) ? 1 : 0;
          for (let i = G.orbs.length - 1; i >= 0; i--) {
            const o = G.orbs[i];
            if (segHitsCircle(prev.sx || prev.x * cw, prev.sy || prev.y * ch, hx, hy, o.x, o.y, o.r * 1.05)) {
              handleCloudOrOrbCut(o, h, teamSlot);
              break;
            }
          }
        } else {
          let gid = G.grabbedByHand.get(h.id);
          let orb = gid ? G.orbs.find((o) => o.id === gid) : null;
          if (!orb) {
            for (const o of G.orbs) {
              if (Math.hypot(o.x - hx, o.y - hy) <= o.r * 1.15) { G.grabbedByHand.set(h.id, o.id); orb = o; AU.pop(); break; }
            }
          }
          if (orb && (orb.x <= cw * 0.17 || orb.x >= cw * 0.83)) {
            const side = orb.x <= cw * 0.17 ? 'left' : 'right';
            const pack = currentSortPack();
            if (orb.sortSide === side) {
              G.scores[0] += 10; G.hits += 1; G.portalFlash[side] = 0.45;
              AU.celebrateSmall(1); burstParticles(orb.x, orb.y, '#ffc93c', 24);
              G.lastSentence = `${orb.word.label} ${pack[side].sentenceFrame}`;
              G.grabbedByHand.delete(h.id); G.orbs = G.orbs.filter((o) => o.id !== orb.id);
              updateScoreHud();
            } else {
              G.grabbedByHand.delete(h.id); orb.x = cw * 0.5; orb.wobble = 0.4; AU.softBounce();
              addPopup(orb.x, orb.y - 24, 'Try the other portal!', '#bae6fd');
            }
          }
        }
      }
    }
  }

  function drawCoverVideo(ctx, v, cw, ch) {
    const m = VC.coverMetrics(v.videoWidth, v.videoHeight, cw, ch);
    ctx.save();
    ctx.translate(cw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, m.dx, m.dy, m.dw, m.dh);
    ctx.restore();
  }

  function drawStageFrame(ctx, cw, ch, hands, pose, nowMs) {
    const placeId = activePlaceId();
    const camLive = VI.state.useCamera && videoEl && videoEl.readyState >= 2 && G.viewMode !== 'backdrop';

    // 1. Background layers (5-layer parallax world OR live mirror)
    if (camLive && G.viewMode === 'mirror') {
      drawCoverVideo(ctx, videoEl, cw, ch);
      ctx.fillStyle = 'rgba(255, 248, 232, 0.08)';
      ctx.fillRect(0, 0, cw, ch);
    } else {
      WA.drawWorldBackLayers(ctx, placeId, cw, ch, G.litLanterns, nowMs, G.camPanX, G.camZoom);
      // "The child in the world": local body cutout composited smoothly BEFORE front grass/waves!
      if (camLive && G.viewMode === 'world') {
        const mask = VI.getBodyCutoutCanvas(nowMs);
        if (mask) {
          WA.drawChildInWorld(ctx, videoEl, mask, cw, ch, G.litLanterns);
        }
      }
      // Layer 5 FRONT (waves & grass IN FRONT OF child's feet!)
      WA.drawWorldFrontLayer(ctx, placeId, cw, ch, G.litLanterns, nowMs);
    }

    // 2. Articulated Grumble character watching the child's active hand!
    if (G.tab === 'adventure') {
      const lookH = hands[0];
      const gx = currentLantern().id === 'talk_grumble' ? cw * 0.50 : cw * 0.13;
      const gy = currentLantern().id === 'talk_grumble' ? ch * 0.27 : ch * 0.23;
      WA.drawGrumble(ctx, gx, gy, currentLantern().id === 'talk_grumble' ? 1.15 : 0.78, {
        nowMs,
        mood: G.grumbleMood,
        litCount: G.litLanterns,
        talking: AU.isSpeaking(),
        lookX: lookH ? (lookH.sx || lookH.x * cw) : cw * 0.5,
        lookY: lookH ? (lookH.sy || lookH.y * ch) : ch * 0.5
      });
    }

    // 3. Mode-specific painted props
    const isBridge = G.tab === 'adventure' && currentLantern().id === 'word_bridge';
    const isTilt   = (G.tab === 'adventure' && currentLantern().id === 'two_paths') || (G.tab === 'freeplay' && G.mode === 'tilt');
    const isAct    = G.tab === 'adventure' && currentLantern().id === 'act_it_out';

    if (isBridge && G.bridgeQ) {
      // Draw wooden/stone bridge slots cleanly above the 5 island lanterns
      const bridgeY = ch * 0.58;
      const n = G.bridgeQ.words.length;
      const slotW = Math.min(148, (cw * 0.72) / Math.max(1, n));
      const startX = cw * 0.5 - (slotW * n) * 0.5 + slotW * 0.5;
      for (let i = 0; i < n; i++) {
        const sx = startX + i * slotW;
        ctx.save();
        ctx.strokeStyle = i === G.bridgePlaced.length ? '#ffc93c' : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.roundRect(sx - slotW * 0.45, bridgeY - 30, slotW * 0.9, 60, 14); ctx.stroke();
        ctx.restore();
      }
      for (const st of G.bridgeStones) WA.drawWordStone(ctx, st, nowMs);
      if (G.bridgeWalkT >= 0) {
        const wx = startX + G.bridgeWalkT * (slotW * Math.max(1, n - 1));
        WA.drawActorCharacter(ctx, wx, bridgeY - 70, 0.75, 'jump', 1, G.bridgeWalkT < 1, nowMs);
      }
    }

    if (isTilt && G.tiltQ) {
      const cardW = Math.min(320, cw * 0.34);
      const cardH = Math.min(210, ch * 0.28);
      const gy = Math.min(ch * 0.56, Math.max(130, G.tiltGateY));
      const activeSide = G.tiltPlayerX < 0.5 ? 'left' : 'right';
      [['left', G.tiltQ.left, cw * 0.27, '#39b6e8'], ['right', G.tiltQ.right, cw * 0.73, '#ff5fa2']].forEach(([side, item, cx, col]) => {
        const sel = activeSide === side;
        ctx.save();
        ctx.translate(cx, gy);
        ctx.scale(sel ? 1.05 : 0.96, sel ? 1.05 : 0.96);
        ctx.fillStyle = '#fffaf0';
        ctx.strokeStyle = sel ? '#ffc93c' : col;
        ctx.lineWidth = sel ? 6 : 4;
        ctx.beginPath(); ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 24); ctx.fill(); ctx.stroke();
        const u = DK.resolveArt(item.id);
        const im = u ? DK.getImage(u) : null;
        if (im && im.complete && im.naturalWidth > 0) {
          const sz = Math.min(cardW * 0.48, cardH * 0.56);
          ctx.drawImage(im, -sz * 0.5, -cardH * 0.42, sz, sz);
        } else {
          WA.drawPaintedFallbackIcon(ctx, item.label, 52);
        }
        ctx.fillStyle = '#2b1d40';
        ctx.font = '900 24px "Baloo 2", "Nunito", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, 0, cardH * 0.36);
        ctx.restore();
      });
      // Team mascot surfer at bottom
      const team = DK.TEAMS[G.activeTeamIdx];
      const monIm = DK.getImage(team.img);
      const px = G.tiltPlayerX * cw, py = ch * 0.78;
      if (monIm && monIm.complete && monIm.naturalWidth > 0) ctx.drawImage(monIm, px - 58, py - 58, 116, 116);
    }

    if (isAct) {
      const v = DK.ACT_IT_OUT_VERBS[G.verbIdx % DK.ACT_IT_OUT_VERBS.length];
      WA.drawActorCharacter(ctx, cw * 0.24, ch * 0.62, 1.15, v ? v.id : 'climb', G.verbProgress, G.verbMoving, nowMs);
    }

    // Free Play Sort portals
    if (G.tab === 'freeplay' && G.mode === 'sort') {
      const pack = currentSortPack();
      [[pack.left, cw * 0.11], [pack.right, cw * 0.89]].forEach(([meta, px]) => {
        ctx.save();
        ctx.translate(px, ch * 0.52);
        ctx.fillStyle = meta.color + '44';
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, 96, 170, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2b1d40';
        ctx.beginPath(); ctx.roundRect(-84, -22, 168, 44, 14); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 20px "Baloo 2", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(meta.label, 0, 1);
        ctx.restore();
      });
    }

    // 4. Clouds / Word Orbs & Split Halves
    const showLbl = G.tab === 'adventure' ? (G.curQ ? G.curQ.showWordLabels : true) : true;
    const showPic = G.tab === 'adventure' ? (G.curQ ? G.curQ.showPictures : true) : true;
    for (const hf of G.halves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, hf.life / hf.maxLife);
      WA.drawCloudTarget(ctx, hf, hf.artUrl ? DK.getImage(hf.artUrl) : null, { halfDir: hf.dir, showLabel: showLbl, showPicture: showPic });
      ctx.restore();
    }
    for (const o of G.orbs) {
      WA.drawCloudTarget(ctx, o, o.artUrl ? DK.getImage(o.artUrl) : null, { showLabel: showLbl, showPicture: showPic });
    }

    // 5. Sky Lanterns (Finale) & Particles & Rings
    for (const sl of G.skyLanterns) {
      WA.drawLantern(ctx, sl.x, sl.y, 24, 'bright', 1, nowMs);
      ctx.fillStyle = '#2b1d40';
      ctx.font = '900 16px "Baloo 2", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sl.label, sl.x, sl.y + 42);
    }
    for (const rg of G.rings) {
      const a = Math.max(0, rg.life / rg.maxLife);
      ctx.save(); ctx.strokeStyle = rg.color; ctx.globalAlpha = a * 0.85; ctx.lineWidth = 5 * a + 2;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const p of G.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // 6. Optional Skeleton Debug Overlay (uses exact shared cameraToScreen — Fix #4!)
    if ((G.showSkeleton || (G.tab === 'freeplay' && G.mode === 'pose')) && pose && pose.detected && pose.landmarks) {
      const dims = VI.currentDims(cw, ch);
      const lm = pose.landmarks;
      const pairs = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 116, 0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      pairs.forEach(([a, b]) => {
        const pa = VC.cameraToScreen(lm[a].x, lm[a].y, dims.videoW, dims.videoH, cw, ch, true);
        const pb = VC.cameraToScreen(lm[b].x, lm[b].y, dims.videoW, dims.videoH, cw, ch, true);
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      });
      ctx.restore();
    }

    // 7. Hand Trails & Exact Palm Ring (Fix #4 exact cover coords!)
    for (const h of hands) {
      const tr = h.trail || [];
      const speedGlow = Math.min(1, (h.normSpeed || 0) / 3.0);
      if (tr.length >= 2) {
        for (let i = 1; i < tr.length; i++) {
          const frac = i / tr.length;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = speedGlow > 0.55 ? '#ffc93c' : '#39b6e8';
          ctx.globalAlpha = frac * (0.45 + speedGlow * 0.45);
          ctx.lineWidth = 5 + frac * (10 + speedGlow * 10);
          ctx.beginPath();
          ctx.moveTo(tr[i - 1].sx || tr[i - 1].x * cw, tr[i - 1].sy || tr[i - 1].y * ch);
          ctx.lineTo(tr[i].sx || tr[i].x * cw, tr[i].sy || tr[i].y * ch);
          ctx.stroke();
          ctx.restore();
        }
      }
      const hx = h.sx || h.x * cw, hy = h.sy || h.y * ch;
      ctx.save();
      ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hx, hy, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 8. Popups
    for (const pp of G.popups) {
      const a = Math.max(0, pp.life / pp.maxLife);
      ctx.save(); ctx.globalAlpha = a;
      ctx.font = '900 30px "Baloo 2", "Nunito", sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d40'; ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------
     9. TEACHER END SCREEN & PODIUM (Fix #15: Camera stays WARM here!)
     ------------------------------------------------------------------ */
  function finishArena() {
    stopArenaLoop();
    // Fix #15: Keep camera & AI warm here for instant Next Round / Next Lantern (only lobby/exit turns camera off).
    G.screen = 'podium';
    AU.celebrateMedium();

    const totalPts = G.scores[0] + G.scores[1];
    // XP formula unchanged per rules!
    const xpAward = Math.max(10, Math.min(50, Math.round(totalPts / 4) || 10));
    const sum = G.session ? G.session.getTeacherSummary() : { mastered: G.mastered.slice(0, 3), toPractise: [] };
    const masteredList = (sum.mastered && sum.mastered.length) ? sum.mastered.slice(0, 3) : currentUnit().words.slice(0, 3);
    const masteredIds = new Set(masteredList.map((w) => w.id));
    const practiseList = (sum.toPractise || []).filter((w) => !masteredIds.has(w.id)).slice(0, 3);
    if (practiseList.length < 3) {
      for (const w of currentUnit().words) {
        if (practiseList.length >= 3) break;
        if (!masteredIds.has(w.id) && !practiseList.some((x) => x.id === w.id)) practiseList.push(w);
      }
    }
    const nextLanternIdx = (G.lanternIdx + 1) % LANTERNS.length;

    appEl.innerHTML = `
      <div class="ma-podium">
        <header class="ma-topbar">
          <div class="ma-brand">
            <div class="ma-logo-badge"><img src="./art/prop_lantern_lit.webp" alt="Lantern"></div>
            <div>
              <h1>Lantern Keepers · Class Summary</h1>
              <p>${esc(currentUnit().name)} · ${G.litLanterns}/5 Island Lanterns Lit</p>
            </div>
          </div>
          <div class="ma-top-right">
            <button type="button" class="ma-btn" id="maBtnLobby">Back to Lobby (Camera Off)</button>
            <a class="ma-btn" href="../../index.html">Platform</a>
          </div>
        </header>

        <div class="ma-pod-grid">
          <section class="ma-pod-card">
            <h2>Class Celebration</h2>
            <div class="ma-pod-stats">
              <div class="ma-stat-box"><b>${G.scores[0]}</b><small>Class Score</small></div>
              <div class="ma-stat-box"><b>${G.hits}</b><small>Solved</small></div>
              <div class="ma-stat-box"><b>${G.litLanterns}/5</b><small>Lanterns Lit</small></div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
              <button type="button" class="ma-action-btn" id="maBtnAwardXP">Celebrate &amp; Send +${xpAward} XP</button>
              <button type="button" class="ma-start-btn" id="maBtnNextLantern" style="padding:10px 20px;font-size:1.05rem;">
                ${G.tab === 'adventure' ? `Next: Lantern ${LANTERNS[nextLanternIdx].num} (${esc(LANTERNS[nextLanternIdx].name)})` : 'Play Again'}
              </button>
            </div>
          </section>

          <section class="ma-pod-card">
            <h2>3 Words the Class Knows Well</h2>
            <div class="ma-summary-list">
              ${masteredList.map((w) => {
                const u = DK.resolveArt(w.id);
                return `<button type="button" class="ma-word-chip" data-say="${esc(w.label + '. ' + (w.sentence || ''))}">
                  ${u ? `<img src="${esc(u)}" alt="">` : ''}
                  <span><b>${esc(w.label)}</b><small>${esc(w.sentence || '')}</small></span>
                </button>`;
              }).join('')}
            </div>

            <h2>3 Words to Practise Tomorrow</h2>
            <div class="ma-summary-list">
              ${practiseList.map((w) => {
                const u = DK.resolveArt(w.id);
                return `<button type="button" class="ma-word-chip" data-say="${esc(w.label + '. ' + (w.sentence || ''))}">
                  ${u ? `<img src="${esc(u)}" alt="">` : ''}
                  <span><b>${esc(w.label)}</b><small>${esc(w.clue || '')}</small></span>
                </button>`;
              }).join('')}
            </div>
            <div>
              <button type="button" class="ma-btn" id="maBtnPractise3">Play Only Those 3 Words Again</button>
            </div>
          </section>
        </div>
      </div>
    `;

    appEl.querySelector('#maBtnLobby').addEventListener('click', () => { G.screen = 'lobby'; renderLobby(); });
    appEl.querySelector('#maBtnNextLantern').addEventListener('click', () => {
      if (G.tab === 'adventure') G.lanternIdx = nextLanternIdx;
      G.practiseSubset = null;
      AU.unlock(); startArena();
    });
    appEl.querySelector('#maBtnPractise3').addEventListener('click', () => {
      G.practiseSubset = (sum.toPractise.length ? sum.toPractise : currentUnit().words.slice(3, 6)).slice(0, 3);
      G.tab = 'adventure'; G.lanternIdx = 0;
      AU.unlock(); startArena();
    });
    appEl.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => AU.speakWord(b.dataset.say, b.dataset.say)));
    appEl.querySelector('#maBtnAwardXP').addEventListener('click', (e) => {
      let awarded = { queued: 0, amount: xpAward, toastText: `Celebrated +${xpAward} XP for Lantern Motion Arena!` };
      try {
        const runId = root.EAAGameHost ? root.EAAGameHost.createRunId('motion-arena', G.tab, G.roundSeq) : ('ma-' + Date.now());
        if (root.EAAGameHost && typeof root.EAAGameHost.awardClassXp === 'function') {
          awarded = root.EAAGameHost.awardClassXp({ source: 'motion-arena', gameTitle: 'Lantern Motion Arena', reason: 'Lantern Motion Arena', amount: xpAward, icon: '🎥', runId });
        } else if (root.EAAGameXpInbox && typeof root.EAAGameXpInbox.awardActiveClass === 'function') {
          awarded = root.EAAGameXpInbox.awardActiveClass({ source: 'motion-arena', gameTitle: 'Lantern Motion Arena', reason: 'Lantern Motion Arena', amount: xpAward, icon: '🎥', runId });
        }
      } catch (err) {}
      AU.celebrateMedium();
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = awarded.queued > 0 ? `+${xpAward} XP Sent (${awarded.queued} pupils)` : `+${xpAward} XP Celebrated`;
      showToast(awarded.toastText || `Celebrated +${xpAward} XP!`);
    });
  }

  /* Test & QA API */
  root.MotionArena = {
    state: () => G,
    startArena,
    beginLiveGameplay,
    finishArena,
    completeSayBeat,
    completeCurrentActOrPose,
    setLantern: (idx) => { G.tab = 'adventure'; G.lanternIdx = idx; },
    setFreeMode: (m) => { G.tab = 'freeplay'; G.mode = m; },
    sliceTargetNow() {
      if (!G.running) return false;
      const target = G.tab === 'adventure' ? (G.curQ && G.curQ.target) : G.targetWord;
      const orb = target && G.orbs.find((o) => o.word.id === target.id);
      if (!orb) return false;
      G.beat = 'move';
      handleCloudOrOrbCut(orb, { x: orb.x / G.canvasW, y: orb.y / G.canvasH, sx: orb.x, sy: orb.y, normSpeed: 4, speed: 1.5, stepDisp: 0.08 }, 0);
      return true;
    },
    triggerTiltAnswer() {
      if (!G.running || !G.tiltQ) return false;
      G.beat = 'move';
      const side = G.tiltQ.ans;
      G.tiltPlayerX = side === 'left' ? 0.25 : 0.75;
      G.tiltCool = 0;
      return evaluateTiltChoice(side);
    }
  };

  (function applyUrlParams() {
    try {
      const q = new URLSearchParams(root.location.search || '');
      const u = String(q.get('unit') || '').toLowerCase().replace(/-/g, '_');
      const m = String(q.get('mode') || '').toLowerCase();
      const map = {
        g3_u1: 'g3_u1', u1_g3: 'g3_u1', g4_u1: 'g4_u1', u1_g4: 'g4_u1',
        g3_u2: 'g3_u2', u2_g3: 'g3_u2', g4_u2: 'g4_u2', u2_g4: 'g4_u2',
        g3_u3: 'g3_u3', u3_g3: 'g3_u3', g4_u3: 'g4_u3', u3_g4: 'g4_u3',
        g3_u4: 'g3_u4', u4_g3: 'g3_u4', g4_u4: 'g4_u4', u4_g4: 'g4_u4',
        g3_u5: 'g3_u5', u5_g3: 'g3_u5', g4_u5: 'g4_u5', u5_g4: 'g4_u5',
        g3_u6: 'g3_u6', u6_g3: 'g3_u6', g4_u6: 'g4_u6', u6_g4: 'g4_u6',
        blue_cup: 'story_blue_cup', story_blue_cup: 'story_blue_cup', clay_cup: 'story_blue_cup'
      };
      if (map[u]) {
        G.unitId = map[u];
        G.sliceDeckId = map[u];
        G.tiltDeckId = map[u] + '_tilt';
      }
      if (['slice', 'sort', 'tilt', 'pose'].includes(m)) { G.tab = 'freeplay'; G.mode = m; }
    } catch (e) {}
  })();

  renderLobby();
})(window);
