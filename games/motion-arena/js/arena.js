/* ==========================================================================
   LANTERN MOTION ARENA — 60fps AR Physics, Hand-Slice Frenzy & Catch-Sort
   Milestone 1: Mode 1 (Hand-Slice Frenzy 1P/2P) + Mode 2 (Magic Catch & Sort)
   ========================================================================== */
(function (root) {
  'use strict';

  const AU = root.MotionAudio;
  const DK = root.MotionDecks;
  const VI = root.MotionVision;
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
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
  }

  /* ------------------------------------------------------------------
     1. GAME STATE
     ------------------------------------------------------------------ */
  const G = {
    screen: 'lobby',          // 'lobby' | 'stage' | 'podium'
    mode: 'slice',            // 'slice' | 'sort' | 'tilt' | 'pose'
    players: 1,               // 1 (Team Turns / Solo) | 2 (Split-Screen Battle)
    viewMode: 'mirror',       // 'mirror' | 'backdrop' | 'spotlight'
    sliceDeckId: 'egypt',
    sortPackId: 'animals_vs_things',
    tiltDeckId: 'tilt_mix',
    durationSec: 60,
    activeTeamIdx: 0,         // For 1P team turn (0..3)

    // Live Stage state
    running: false,
    countdown: 0,             // 3, 2, 1, 0
    remainingSec: 60,
    scores: [0, 0],           // [Team A / Left, Team B / Right]
    combo: [0, 0],
    bestCombo: 0,
    hits: 0,
    mastered: [],             // unique word objects sliced/sorted
    targetWord: null,
    lastSentence: 'Wave your hand (or drag) to slice glowing English orbs!',

    // Mode 3 (Body Tilt) & Mode 4 (Magic Mirror Pose) state
    tiltQ: null,
    tiltGateY: 0,
    tiltQueue: [],
    tiltPlayerX: 0.5,         // 0.15 .. 0.85
    tiltCool: 0,
    tiltWrongSide: '',
    poseAction: null,
    poseQueue: [],
    poseCharge: 0,            // 0 .. 1
    poseCool: 0,

    // Physics entities
    orbs: [],
    halves: [],
    particles: [],
    rings: [],
    popups: [],
    fireflies: [],
    grabbedByHand: new Map(), // handId -> orbId (for Mode 2)
    portalFlash: { left: 0, right: 0 },
    hitStopUntil: 0,
    shakeMag: 0,
    lastFramePerf: 0,
    spawnTimer: 0,
    rafId: 0,
    canvasW: 1280,
    canvasH: 720,
    nextOrbId: 1
  };

  function currentSliceDeck() {
    return DK.SLICE_DECKS.find((d) => d.id === G.sliceDeckId) || DK.SLICE_DECKS[0];
  }
  function currentSortPack() {
    return DK.SORT_PACKS.find((p) => p.id === G.sortPackId) || DK.SORT_PACKS[0];
  }
  function currentTiltDeck() {
    return DK.TILT_DECKS.find((d) => d.id === G.tiltDeckId) || DK.TILT_DECKS[0];
  }
  function currentBackdrop() {
    const key = G.mode === 'slice' ? currentSliceDeck().backdrop
      : (G.mode === 'sort' ? currentSortPack().backdrop
      : (G.mode === 'tilt' ? currentTiltDeck().backdrop : 'wonderland'));
    return DK.BACKDROPS[key] || DK.BACKDROPS.lantern;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function initFireflies() {
    G.fireflies = [];
    for (let i = 0; i < 24; i++) {
      G.fireflies.push({
        x: Math.random(), y: Math.random(),
        r: 2 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.025,
        vy: -0.01 - Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  /* ------------------------------------------------------------------
     2. LOBBY VIEW
     ------------------------------------------------------------------ */
  function renderLobby() {
    const bg = currentBackdrop();
    const isSlice = G.mode === 'slice';
    const isSort  = G.mode === 'sort';
    const isTilt  = G.mode === 'tilt';
    const isPose  = G.mode === 'pose';
    const deck = isSlice ? currentSliceDeck() : (isSort ? currentSortPack() : (isTilt ? currentTiltDeck() : { name: '8 Action Verb Poses', id: 'pose_all' }));

    let previewItems = [];
    if (isSlice) previewItems = deck.words.slice(0, 8);
    else if (isSort) previewItems = deck.items.slice(0, 8);
    else if (isTilt) previewItems = deck.questions.slice(0, 4).flatMap((q) => [q.left, q.right]);
    else previewItems = DK.POSE_ACTIONS.slice(0, 8).map((p) => ({ id: p.artId, label: p.label, emoji: p.icon }));

    const packList = isSlice ? DK.SLICE_DECKS : (isSort ? DK.SORT_PACKS : (isTilt ? DK.TILT_DECKS : [
      { id: 'pose_all', icon: '🪄', name: 'Action Verbs Simon Says', sub: '8 Full-Body Poses · A1 English' }
    ]));
    const activePackId = isSlice ? G.sliceDeckId : (isSort ? G.sortPackId : (isTilt ? G.tiltDeckId : 'pose_all'));
    const packHeading = isSlice ? 'Slice Words' : (isSort ? '2-Portal Sort' : (isTilt ? 'Left/Right Gates' : 'Action Poses'));
    const howTip = isSlice
      ? '⚔️ <b>How to Play:</b> Swing your hand through the air (or drag on the smartboard) to slice the called word — wrong orbs bounce gently with zero point loss!'
      : (isSort
        ? '✋ <b>How to Play:</b> Move your hand onto a floating treasure orb to grab it, then carry it into the matching Left or Right Magic Portal!'
        : (isTilt
          ? '🤸 <b>How to Play:</b> Lean your body Left or Right (or press ◀ ▶ / tap) to steer your Monster Mascot into the right gate — raise both hands to Boost-Lock!'
          : '🪄 <b>How to Play:</b> Copy the action verb pose in front of the camera until the glowing green Magic Ring fills to 100% — or tap "✓ Pose Held!" on the board!'));

    appEl.innerHTML = `
      <div class="ma-lobby" style="background-image:url('${esc(bg.img)}')">
        <header class="ma-topbar">
          <div class="ma-brand">
            <div class="ma-logo">🖐️</div>
            <div>
              <h1>Lantern Motion Arena</h1>
              <p>Live Webcam Hand-Tracking &amp; Body Pose Arcade (Grade 3 &amp; 4 English)</p>
            </div>
          </div>
          <div class="ma-top-right">
            <span class="ma-privacy-pill">🔒 100% Local Camera · Zero Video Saved</span>
            <button type="button" class="ma-btn" id="maBtnMute">${AU.isMuted() ? '🔕 Muted' : '🔊 Sound On'}</button>
            <a class="ma-btn" href="../../index.html">🏝️ Platform</a>
          </div>
        </header>

        <div class="ma-lobby-grid">
          <section class="ma-card">
            <h2>1. Choose Your Camera Arcade Mode (All 4 Live!)</h2>
            <div class="ma-modes-grid">
              <button type="button" class="ma-mode-card ${isSlice ? 'active' : ''}" data-mode="slice">
                <span class="ma-mode-ico">⚔️</span>
                <div>
                  <b>Hand-Slice Frenzy</b>
                  <p>Wave your real hand to slice flying 3D picture &amp; word orbs with a golden starlight blade!</p>
                </div>
              </button>
              <button type="button" class="ma-mode-card ${isSort ? 'active' : ''}" data-mode="sort">
                <span class="ma-mode-ico">✋</span>
                <div>
                  <b>Magic Catch &amp; Sort</b>
                  <p>Catch floating treasure orbs in mid-air and carry them into the Left or Right Magic Portal!</p>
                </div>
              </button>
              <button type="button" class="ma-mode-card ${isTilt ? 'active' : ''}" data-mode="tilt">
                <span class="ma-mode-ico">🤸</span>
                <div>
                  <b>Body Tilt &amp; Jump</b>
                  <p>Lean Left or Right to steer your Monster Mascot into the right gate &amp; raise hands to boost!</p>
                </div>
              </button>
              <button type="button" class="ma-mode-card ${isPose ? 'active' : ''}" data-mode="pose">
                <span class="ma-mode-ico">🪄</span>
                <div>
                  <b>Magic Mirror Pose</b>
                  <p>Full-body Simon Says action verb judge ("Hands UP!", "Airplane Arms!", "Star Pose!").</p>
                </div>
              </button>
            </div>

            <h2>2. Players &amp; Camera Privacy View</h2>
            <div class="ma-options-row cols-2">
              <button type="button" class="ma-pill ${G.players === 1 ? 'active' : ''}" data-players="1">
                <span>🌟 1 Player / Team Turn</span>
                <small>Whole screen · Big arcs</small>
              </button>
              <button type="button" class="ma-pill ${G.players === 2 ? 'active' : ''}" data-players="2" ${!isSlice ? 'disabled title="2P Split-Screen is available in Hand-Slice Frenzy"' : ''}>
                <span>⚡ 2-Team Split-Screen</span>
                <small>Left vs. Right live battle!</small>
              </button>
            </div>

            <div class="ma-options-row">
              <button type="button" class="ma-pill ${G.viewMode === 'mirror' ? 'active' : ''}" data-view="mirror">
                <span>🪞 Live AR Mirror</span>
                <small>Kids see themselves + trails</small>
              </button>
              <button type="button" class="ma-pill ${G.viewMode === 'spotlight' ? 'active' : ''}" data-view="spotlight">
                <span>✨ Spotlight AR</span>
                <small>Cinema contrast camera</small>
              </button>
              <button type="button" class="ma-pill ${G.viewMode === 'backdrop' ? 'active' : ''}" data-view="backdrop">
                <span>🌅 Magic Stage</span>
                <small>No faces · Scenic world</small>
              </button>
            </div>

            <div class="ma-options-row">
              <button type="button" class="ma-pill ${G.durationSec === 45 ? 'active' : ''}" data-dur="45"><span>⚡ 45s Sprint</span><small>Quick warm-up</small></button>
              <button type="button" class="ma-pill ${G.durationSec === 60 ? 'active' : ''}" data-dur="60"><span>🔥 60s Arcade</span><small>Best balance</small></button>
              <button type="button" class="ma-pill ${G.durationSec === 90 ? 'active' : ''}" data-dur="90"><span>🏆 90s Showdown</span><small>Full relay</small></button>
            </div>
          </section>

          <section class="ma-card">
            <h2>3. Choose Curriculum Pack (${packHeading})</h2>
            <div class="ma-decks-grid">
              ${packList.map((d) => `
                <button type="button" class="ma-deck-btn ${activePackId === d.id ? 'active' : ''}" data-deck="${esc(d.id)}">
                  <span class="ma-deck-ico">${d.icon}</span>
                  <span><b>${esc(d.name)}</b><small>${esc(d.sub)}</small></span>
                </button>
              `).join('')}
            </div>

            <div class="ma-preview-panel">
              <div class="ma-prev-title">
                <span>🎨 Real 3D Art Preview (${esc(deck.name)})</span>
                <span>👆 Works with Webcam OR Touch/Keys!</span>
              </div>
              <div class="ma-prev-art-row">
                ${previewItems.map((w) => {
                  const art = DK.resolveArt(w.id);
                  return `<div class="ma-prev-orb">
                    ${art ? `<img src="${esc(art)}" alt="${esc(w.label)}" loading="lazy" decoding="async">` : `<span style="font-size:2rem">${esc(w.emoji)}</span>`}
                    <span>${esc(w.label)}</span>
                  </div>`;
                }).join('')}
              </div>
              <div class="ma-prev-tip">${howTip}</div>
            </div>

            <div class="ma-teams-bar">
              <div class="ma-mon-row">
                ${DK.TEAMS.map((t, i) => `
                  <button type="button" class="ma-mon-chip" data-team="${i}" style="--tc:${t.color};--ts:${t.soft};opacity:${G.players === 1 && G.activeTeamIdx === i ? 1 : (G.players === 2 && i < 2 ? 1 : 0.65)}">
                    <img src="${esc(t.img)}" alt="${esc(t.name)}" loading="lazy" decoding="async">
                    <b>${esc(t.name)}</b>
                  </button>
                `).join('')}
              </div>
              <button type="button" class="ma-start-btn" id="maBtnStart">▶ Enter Motion Arena!</button>
            </div>
          </section>
        </div>
      </div>
    `;

    appEl.querySelector('#maBtnMute').addEventListener('click', () => {
      AU.setMuted(!AU.isMuted());
      renderLobby();
    });
    appEl.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      G.mode = b.dataset.mode;
      if (G.mode !== 'slice') G.players = 1;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelectorAll('[data-players]').forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      G.players = Number(b.dataset.players) || 1;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
      G.viewMode = b.dataset.view;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelectorAll('[data-dur]').forEach((b) => b.addEventListener('click', () => {
      G.durationSec = Number(b.dataset.dur) || 60;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelectorAll('[data-deck]').forEach((b) => b.addEventListener('click', () => {
      if (G.mode === 'slice') G.sliceDeckId = b.dataset.deck;
      else if (G.mode === 'sort') G.sortPackId = b.dataset.deck;
      else if (G.mode === 'tilt') G.tiltDeckId = b.dataset.deck;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelectorAll('[data-team]').forEach((b) => b.addEventListener('click', () => {
      G.activeTeamIdx = Number(b.dataset.team) || 0;
      AU.unlock(); AU.pop();
      renderLobby();
    }));
    appEl.querySelector('#maBtnStart').addEventListener('click', () => {
      AU.unlock();
      startArena();
    });
  }

  /* ------------------------------------------------------------------
     3. LIVE ARENA ENGINE (60fps Canvas + Physics + Hit-Stop + Particles)
     ------------------------------------------------------------------ */
  function pickNextSliceTarget() {
    const deck = currentSliceDeck();
    const list = deck.words;
    let candidate = list[Math.floor(Math.random() * list.length)];
    if (G.targetWord && list.length > 1 && candidate.id === G.targetWord.id) {
      candidate = list[(list.indexOf(candidate) + 1) % list.length];
    }
    G.targetWord = candidate;
    updateTargetHud();
    if (deck.isQuestionMode && candidate.prompt) {
      AU.speakWord(candidate.prompt, candidate.prompt);
    } else {
      AU.speakWord(candidate.id, null);
    }
  }

  function updateTargetHud() {
    const tagEl = appEl.querySelector('#maTargetTag');
    const wordEl = appEl.querySelector('#maTargetWord');
    if (!tagEl || !wordEl) return;
    if (G.mode === 'slice') {
      const deck = currentSliceDeck();
      if (deck.isQuestionMode && G.targetWord) {
        tagEl.textContent = 'SLICE ANSWER:';
        wordEl.textContent = G.targetWord.prompt;
      } else if (G.targetWord) {
        tagEl.textContent = 'SLICE THIS:';
        wordEl.textContent = `${G.targetWord.emoji} ${G.targetWord.label}`;
      }
    } else if (G.mode === 'sort') {
      const pack = currentSortPack();
      tagEl.textContent = 'CATCH & SORT:';
      wordEl.textContent = `${pack.left.emoji} ${pack.left.label}  ⇄  ${pack.right.emoji} ${pack.right.label}`;
    } else if (G.mode === 'tilt') {
      tagEl.textContent = 'LEAN LEFT OR RIGHT:';
      wordEl.textContent = G.tiltQ ? G.tiltQ.q : 'Get Ready!';
    } else {
      tagEl.textContent = 'STRIKE THE POSE:';
      wordEl.textContent = G.poseAction ? `${G.poseAction.icon} ${G.poseAction.label}` : 'Get Ready!';
    }
  }

  function updateScoreHud() {
    const s0 = appEl.querySelector('#maScore0');
    const s1 = appEl.querySelector('#maScore1');
    if (s0) s0.textContent = String(G.scores[0]);
    if (s1) s1.textContent = String(G.scores[1]);
    const sent = appEl.querySelector('#maSentencePill');
    if (sent) sent.textContent = '🗣️ ' + G.lastSentence;
  }

  function pickNextTiltQuestion() {
    if (!G.tiltQueue.length) {
      G.tiltQueue = shuffle(currentTiltDeck().questions);
    }
    G.tiltQ = G.tiltQueue.shift();
    G.tiltGateY = 128;
    G.tiltCool = 0.25;
    G.tiltWrongSide = '';
    updateTargetHud();
    if (G.tiltQ && G.tiltQ.q) {
      AU.speakWord(G.tiltQ.q, G.tiltQ.q);
    }
  }

  function pickNextPoseAction() {
    if (!G.poseQueue.length) {
      G.poseQueue = shuffle(DK.POSE_ACTIONS);
    }
    G.poseAction = G.poseQueue.shift();
    G.poseCharge = 0;
    G.poseCool = 0.25;
    updateTargetHud();
    if (G.poseAction) {
      AU.speakWord(G.poseAction.command, G.poseAction.command);
    }
  }

  let stageKeyHandler = null;
  let stageKeyUpHandler = null;

  function unbindStageKeys() {
    if (stageKeyHandler) {
      root.removeEventListener('keydown', stageKeyHandler);
      stageKeyHandler = null;
    }
    if (stageKeyUpHandler) {
      root.removeEventListener('keyup', stageKeyUpHandler);
      stageKeyUpHandler = null;
    }
  }

  function startArena() {
    stopArenaLoop();
    G.screen = 'stage';
    G.running = false;
    G.countdown = 3;
    G.remainingSec = G.durationSec;
    G.scores = [0, 0];
    G.combo = [0, 0];
    G.bestCombo = 0;
    G.hits = 0;
    G.mastered = [];
    G.orbs = [];
    G.halves = [];
    G.particles = [];
    G.rings = [];
    G.popups = [];
    G.grabbedByHand.clear();
    G.portalFlash = { left: 0, right: 0 };
    G.hitStopUntil = 0;
    G.shakeMag = 0;
    G.spawnTimer = 0.25;
    G.tiltQ = null;
    G.tiltQueue = [];
    G.tiltGateY = 128;
    G.tiltPlayerX = 0.5;
    G.tiltCool = 0;
    G.tiltWrongSide = '';
    G.poseAction = null;
    G.poseQueue = [];
    G.poseCharge = 0;
    G.poseCool = 0;
    VI.setManualControl(0, false);

    G.lastSentence = G.mode === 'slice'
      ? 'Swing your hand (or drag) across the glowing target word!'
      : (G.mode === 'sort'
        ? 'Catch a floating orb and steer it into the Left or Right Magic Portal!'
        : (G.mode === 'tilt'
          ? 'Lean Left or Right (or press ← / → / tap a gate) to steer your Monster!'
          : 'Match the glowing pose in the Magic Mirror — or tap Pose Held!'));
    G.roundSeq = (G.roundSeq || 0) + 1;
    initFireflies();

    // Preload backdrop, team mascots & deck images cleanly
    const bg = currentBackdrop();
    DK.getImage(bg.img);
    DK.TEAMS.forEach((tm) => DK.getImage(tm.img));
    if (G.mode === 'slice') {
      currentSliceDeck().words.forEach((w) => { const u = DK.resolveArt(w.id); if (u) DK.getImage(u); });
    } else if (G.mode === 'sort') {
      currentSortPack().items.forEach((w) => { const u = DK.resolveArt(w.id); if (u) DK.getImage(u); });
    } else if (G.mode === 'tilt') {
      currentTiltDeck().questions.forEach((q) => {
        const ul = DK.resolveArt(q.left.id); if (ul) DK.getImage(ul);
        const ur = DK.resolveArt(q.right.id); if (ur) DK.getImage(ur);
      });
    } else {
      DK.POSE_ACTIONS.forEach((p) => { const u = DK.resolveArt(p.artId); if (u) DK.getImage(u); });
    }

    const teamA = DK.TEAMS[G.players === 2 ? 0 : G.activeTeamIdx];
    const teamB = DK.TEAMS[1];
    const cdHeading = G.mode === 'slice' ? '⚔️ Raise Your Slicing Hand!'
      : (G.mode === 'sort' ? '✋ Hold Up Your Catching Hand!'
      : (G.mode === 'tilt' ? '🤸 Stand Ready to Lean Left or Right!'
      : '🪞 Stand Back & Get Ready to Pose!'));
    const cdSub = (G.mode === 'tilt' || G.mode === 'pose')
      ? 'Stand 1.5–2m back so the camera sees your shoulders — or use ←/→, Space, or tap!'
      : 'Stand 1.5m back from the camera — or slice right on the board with your finger!';

    appEl.innerHTML = `
      <div class="ma-stage">
        <canvas id="maCanvas" class="ma-canvas"></canvas>

        <header class="ma-stage-hud">
          <div class="ma-hud-group">
            <div class="ma-score-pill" style="--tc:${teamA.color}">
              <img src="${esc(teamA.img)}" alt="">
              <span>${esc(teamA.name)}</span>
              <b id="maScore0">0</b>
            </div>
            ${G.players === 2 ? `
              <div class="ma-score-pill" style="--tc:${teamB.color}">
                <img src="${esc(teamB.img)}" alt="">
                <span>${esc(teamB.name)}</span>
                <b id="maScore1">0</b>
              </div>
            ` : ''}
          </div>

          <div class="ma-target-pill">
            <span class="ma-target-tag" id="maTargetTag">READY:</span>
            <strong class="ma-target-word" id="maTargetWord">Get Ready!</strong>
            <button type="button" class="ma-say-btn" id="maBtnRepeat" title="Hear prompt again">🔊</button>
          </div>

          <div class="ma-hud-group">
            <div class="ma-clock-pill" id="maClockPill">
              <span>⏱️</span><b id="maClockVal">${G.durationSec}s</b>
            </div>
            <button type="button" class="ma-btn" id="maBtnCycleView" title="Switch Mirror / Privacy Backdrop">
              ${G.viewMode === 'mirror' ? '🪞 Mirror' : (G.viewMode === 'spotlight' ? '✨ Spot' : '🌅 Stage')}
            </button>
            <button type="button" class="ma-btn" id="maBtnEndNow" title="Finish & See Podium">🏆</button>
            <button type="button" class="ma-btn" id="maBtnBackLobby" title="Back to Lobby">✕</button>
          </div>
        </header>

        <div class="ma-stage-bottom">
          <span class="ma-cam-chip" id="maCamChip">📷 Starting Vision…</span>
          ${G.mode === 'pose' ? `<button type="button" class="ma-pose-done-btn" id="maBtnPoseDone">✓ Pose Held! (Space)</button>` : ''}
          ${G.mode === 'tilt' ? `<button type="button" class="ma-pose-done-btn" id="maBtnTiltLock">⚡ Lock Answer (Space)</button>` : ''}
          <div class="ma-sentence-pill" id="maSentencePill">🗣️ ${esc(G.lastSentence)}</div>
        </div>

        <div class="ma-countdown-overlay" id="maCountdown">
          <div class="ma-cd-card">
            <div class="ma-cd-num" id="maCdNum">3</div>
            <h3>${cdHeading}</h3>
            <p id="maCdSub">${cdSub}</p>
          </div>
        </div>
      </div>
    `;

    const canvas = appEl.querySelector('#maCanvas');
    bindStageInput(canvas);

    // Keyboard controls for Mode 3 (Left/Right/Up/Space) & Mode 4 (Space)
    stageKeyHandler = (e) => {
      if (G.screen !== 'stage' || !G.running) return;
      if (G.mode === 'tilt') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          VI.setManualControl(-0.85, false);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          VI.setManualControl(0.85, false);
        } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
          e.preventDefault();
          evaluateTiltChoice(G.tiltPlayerX < 0.5 ? 'left' : 'right');
        }
      } else if (G.mode === 'pose') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          completeCurrentPose();
        }
      }
    };
    stageKeyUpHandler = (e) => {
      if (G.mode === 'tilt' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'A' || e.key === 'd' || e.key === 'D')) {
        // Keep chosen lane smoothly so pupils don't snap back to center mid-decision
      }
    };
    root.addEventListener('keydown', stageKeyHandler);
    root.addEventListener('keyup', stageKeyUpHandler);

    const btnPoseDone = appEl.querySelector('#maBtnPoseDone');
    if (btnPoseDone) btnPoseDone.addEventListener('click', () => { AU.unlock(); completeCurrentPose(); });
    const btnTiltLock = appEl.querySelector('#maBtnTiltLock');
    if (btnTiltLock) btnTiltLock.addEventListener('click', () => { AU.unlock(); evaluateTiltChoice(G.tiltPlayerX < 0.5 ? 'left' : 'right'); });

    appEl.querySelector('#maBtnRepeat').addEventListener('click', () => {
      if (G.mode === 'slice' && G.targetWord) {
        const deck = currentSliceDeck();
        AU.speakWord(deck.isQuestionMode ? G.targetWord.prompt : G.targetWord.id, deck.isQuestionMode ? G.targetWord.prompt : null);
      } else if (G.mode === 'sort') {
        const pack = currentSortPack();
        AU.speakWord(`${pack.left.label} on the left. ${pack.right.label} on the right.`, `${pack.left.label} on the left. ${pack.right.label} on the right.`);
      } else if (G.mode === 'tilt' && G.tiltQ) {
        AU.speakWord(G.tiltQ.q, G.tiltQ.q);
      } else if (G.mode === 'pose' && G.poseAction) {
        AU.speakWord(G.poseAction.command, G.poseAction.command);
      }
    });

    appEl.querySelector('#maBtnCycleView').addEventListener('click', (e) => {
      const order = ['mirror', 'spotlight', 'backdrop'];
      G.viewMode = order[(order.indexOf(G.viewMode) + 1) % order.length];
      e.currentTarget.textContent = G.viewMode === 'mirror' ? '🪞 Mirror' : (G.viewMode === 'spotlight' ? '✨ Spot' : '🌅 Stage');
      AU.pop();
    });

    appEl.querySelector('#maBtnEndNow').addEventListener('click', () => finishArena());
    appEl.querySelector('#maBtnBackLobby').addEventListener('click', () => {
      stopArenaLoop();
      VI.stopCamera();
      G.screen = 'lobby';
      renderLobby();
    });

    // Boot Camera / MediaPipe Hand or Pose Tracker cleanly (never blocks game if no camera!)
    const setCamChip = (status, text) => {
      const el = appEl.querySelector('#maCamChip');
      if (!el) return;
      el.classList.toggle('is-cam', status === 'camera');
      el.textContent = (status === 'camera' ? '🟢 ' : '👆 ') + text;
    };
    const trackerKind = (G.mode === 'tilt' || G.mode === 'pose') ? 'pose' : 'hand';
    VI.initCamera(videoEl, trackerKind, setCamChip);

    // Start 60fps canvas loop immediately so camera/backdrop + hand trails appear during countdown!
    G.lastFramePerf = performance.now();
    G.rafId = requestAnimationFrame(loopFrame);

    // Run snappy 3-2-1-GO countdown
    let cd = 3;
    AU.countdown(false);
    const cdInterval = setInterval(() => {
      if (G.screen !== 'stage') { clearInterval(cdInterval); return; }
      cd -= 1;
      const numEl = appEl.querySelector('#maCdNum');
      if (cd > 0) {
        if (numEl) numEl.textContent = String(cd);
        AU.countdown(false);
      } else {
        clearInterval(cdInterval);
        const ov = appEl.querySelector('#maCountdown');
        if (ov) ov.classList.add('hidden');
        AU.countdown(true);
        G.running = true;
        if (G.mode === 'slice') {
          pickNextSliceTarget();
          spawnSliceWave();
          G.spawnTimer = G.players === 2 ? 3.0 : 2.7;
        } else if (G.mode === 'sort') {
          updateTargetHud();
          spawnSortOrb();
          spawnSortOrb();
          G.spawnTimer = 2.0;
        } else if (G.mode === 'tilt') {
          pickNextTiltQuestion();
        } else {
          pickNextPoseAction();
        }
      }
    }, 850);
  }

  function stopArenaLoop() {
    G.running = false;
    unbindStageKeys();
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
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
      VI.pointerDown(e.pointerId, p.x, p.y, performance.now());
      if (G.running && G.mode === 'tilt' && G.tiltQ) {
        // Steer immediately toward tapped side; if tapping directly on the gate band, lock answer!
        const side = p.x < 0.5 ? 'left' : 'right';
        VI.setManualControl(side === 'left' ? -0.82 : 0.82, false);
        if (p.y < 0.68) {
          evaluateTiltChoice(side);
        }
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!VI.state.touchPointers.has(e.pointerId)) return;
      const p = norm(e);
      VI.pointerMove(e.pointerId, p.x, p.y, performance.now());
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
     4. ORB SPAWNERS & GAMEPLAY MECHANICS
     ------------------------------------------------------------------ */
  function createOrb(wordObj, x, y, vx, vy, sideLock, sortSide) {
    const r = Math.max(58, Math.min(76, Math.round(G.canvasW * 0.044)));
    const palette = ['#4f9dff', '#ff5fa2', '#ffb320', '#2fc58a', '#9b7bff'];
    const col = palette[G.nextOrbId % palette.length];
    return {
      id: G.nextOrbId++,
      word: wordObj,
      artUrl: DK.resolveArt(wordObj.id),
      x, y, vx, vy, r,
      color: col,
      sideLock: sideLock || 'any', // 'left' | 'right' | 'any' (for 2P split)
      sortSide: sortSide || null,  // 'left' | 'right' (for Mode 2)
      rot: (Math.random() - 0.5) * 0.25,
      vrot: (Math.random() - 0.5) * 0.7,
      wobble: 0,
      wrongCool: 0,
      scale: 1
    };
  }

  function spawnSliceWave() {
    const deck = currentSliceDeck();
    if (!G.targetWord) pickNextSliceTarget();
    const maxOrbs = G.players === 2 ? 6 : 4;
    if (G.orbs.length >= maxOrbs) return;
    const others = shuffle(deck.words.filter((w) => w.id !== G.targetWord.id));

    if (G.players === 2) {
      // Spawn symmetric Left & Right waves (3 well-spaced orbs per side!)
      ['left', 'right'].forEach((half) => {
        const curSide = G.orbs.filter((o) => o.sideLock === half).length;
        if (curSide >= 3) return;
        const slots = half === 'left' ? [0.13, 0.27, 0.40] : [0.60, 0.73, 0.87];
        const picks = shuffle([G.targetWord, others[0], others[1]].filter(Boolean));
        picks.forEach((w, idx) => {
          const x = G.canvasW * slots[idx];
          const y = G.canvasH + 72 + idx * 72;
          const vy = -(G.canvasH * (1.02 + (idx % 2) * 0.08));
          const vx = (half === 'left' ? (G.canvasW * 0.26 - x) : (G.canvasW * 0.74 - x)) * 0.14;
          G.orbs.push(createOrb(w, x, y, vx, vy, half, null));
        });
      });
    } else {
      const slots = [0.18, 0.39, 0.61, 0.82];
      const picks = shuffle([G.targetWord, others[0], others[1], others[2]].filter(Boolean));
      picks.forEach((w, idx) => {
        const x = G.canvasW * slots[idx];
        const y = G.canvasH + 74 + idx * 64;
        const vy = -(G.canvasH * (1.03 + (idx % 2) * 0.09));
        const vx = ((G.canvasW * 0.5) - x) * 0.12;
        G.orbs.push(createOrb(w, x, y, vx, vy, 'any', null));
      });
    }
  }

  function spawnSortOrb() {
    if (G.orbs.length >= 4) return;
    const pack = currentSortPack();
    const item = pack.items[Math.floor(Math.random() * pack.items.length)];
    const x = G.canvasW * (0.34 + Math.random() * 0.32);
    const y = 92;
    const vx = (Math.random() - 0.5) * 36;
    const vy = 44 + Math.random() * 24;
    G.orbs.push(createOrb(item, x, y, vx, vy, 'any', item.side));
  }

  function burstParticles(x, y, color, count) {
    const colors = [color, '#ffe074', '#ffffff', '#2fc58a', '#ff5fa2'];
    for (let i = 0; i < (count || 24); i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 380;
      G.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        size: 5 + Math.random() * 8,
        color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        star: i % 2 === 0
      });
    }
    G.rings.push({ x, y, r: 22, maxR: 155, color, life: 0.38, maxLife: 0.38 });
  }

  function addPopup(x, y, text, color) {
    G.popups.push({ x, y, text, color: color || '#ffd166', life: 0.95, maxLife: 0.95 });
  }

  function recordMastered(wordObj, sentence) {
    if (!G.mastered.some((m) => m.id === wordObj.id)) {
      G.mastered.push({
        id: wordObj.id,
        label: wordObj.label,
        emoji: wordObj.emoji,
        artUrl: DK.resolveArt(wordObj.id),
        sentence: sentence || wordObj.sentence || `It is ${wordObj.label}!`
      });
    }
  }

  function segHitsCircle(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 < 1) return Math.hypot(cx - x1, cy - y1) <= r;
    let t = ((cx - x1) * dx + (cy - y1) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(cx - (x1 + t * dx), cy - (y1 + t * dy)) <= r;
  }

  function handleSliceHit(orb, hand, teamSlot) {
    const isTarget = G.targetWord && orb.word.id === G.targetWord.id;
    if (isTarget) {
      G.combo[teamSlot] += 1;
      G.bestCombo = Math.max(G.bestCombo, G.combo[teamSlot]);
      const pts = 10 + Math.min(10, (G.combo[teamSlot] - 1) * 2);
      G.scores[teamSlot] += pts;
      G.hits += 1;
      G.hitStopUntil = performance.now() + 42;
      G.shakeMag = 9;
      AU.sliceWin(G.combo[teamSlot]);

      const teamCol = DK.TEAMS[G.players === 2 ? teamSlot : G.activeTeamIdx].color;
      burstParticles(orb.x, orb.y, teamCol, 28);
      addPopup(orb.x, orb.y - 24, `+${pts}${G.combo[teamSlot] >= 2 ? ` · COMBO ×${G.combo[teamSlot]}!` : '!'}`, '#ffe074');

      // Spawn two spinning physics halves of the sliced crystal orb!
      [-1, 1].forEach((dir) => {
        G.halves.push({
          x: orb.x, y: orb.y,
          vx: orb.vx + dir * (160 + Math.random() * 90),
          vy: orb.vy - 120,
          r: orb.r,
          color: orb.color,
          artUrl: orb.artUrl,
          label: orb.word.label,
          dir,
          rot: orb.rot,
          vrot: dir * 5.2,
          life: 0.72, maxLife: 0.72
        });
      });

      G.lastSentence = orb.word.sentence || `Awesome! It is ${orb.word.label}!`;
      recordMastered(orb.word, G.lastSentence);
      updateScoreHud();

      // Remove this orb & pick fresh target word so pacing stays electric!
      G.orbs = G.orbs.filter((o) => o.id !== orb.id);
      setTimeout(() => {
        if (G.running && G.screen === 'stage' && G.mode === 'slice') {
          pickNextSliceTarget();
        }
      }, 320);
    } else if (orb.wrongCool <= 0) {
      // Zero-shame soft bounce (NEVER lose points or flash red!)
      orb.wrongCool = 0.7;
      orb.wobble = 0.36;
      orb.vx = (orb.x < hand.x * G.canvasW ? -1 : 1) * 180;
      orb.vy = Math.min(orb.vy, -220);
      G.combo[teamSlot] = 0;
      AU.softBounce();
      addPopup(orb.x, orb.y - 20, 'Try again!', '#bae6fd');
    }
  }

  function evaluateTiltChoice(side) {
    if (!G.running || G.mode !== 'tilt' || !G.tiltQ || G.tiltCool > 0) return false;
    const q = G.tiltQ;
    const gateX = side === 'left' ? G.canvasW * 0.27 : G.canvasW * 0.73;
    const gateY = Math.min(G.canvasH * 0.62, Math.max(210, G.tiltGateY));
    if (side === q.ans) {
      G.combo[0] += 1;
      G.bestCombo = Math.max(G.bestCombo, G.combo[0]);
      const pts = 15 + Math.min(10, (G.combo[0] - 1) * 2);
      G.scores[0] += pts;
      G.hits += 1;
      G.hitStopUntil = performance.now() + 42;
      G.shakeMag = 8;
      G.tiltCool = 0.55;
      G.tiltWrongSide = '';
      AU.sliceWin(G.combo[0]);
      const winCard = q[side];
      const teamCol = DK.TEAMS[G.activeTeamIdx].color;
      burstParticles(gateX, gateY, teamCol, 34);
      addPopup(gateX, gateY - 34, `+${pts}! ${winCard.emoji} YES!`, '#ffe074');
      G.lastSentence = q.sentence;
      recordMastered(winCard, q.sentence);
      AU.speakWord(winCard.id, q.sentence);
      updateScoreHud();
      setTimeout(() => {
        if (G.running && G.screen === 'stage' && G.mode === 'tilt') {
          pickNextTiltQuestion();
        }
      }, 420);
      return true;
    } else {
      // Zero-shame gentle bounce: lift gate slightly so pupil can lean to the right side!
      G.tiltCool = 0.65;
      G.tiltWrongSide = side;
      G.tiltGateY = Math.max(150, G.tiltGateY - 125);
      G.combo[0] = 0;
      AU.softBounce();
      addPopup(gateX, gateY - 26, 'Try the other gate!', '#bae6fd');
      return false;
    }
  }

  function completeCurrentPose() {
    if (!G.running || G.mode !== 'pose' || !G.poseAction || G.poseCool > 0) return false;
    const act = G.poseAction;
    G.combo[0] += 1;
    G.bestCombo = Math.max(G.bestCombo, G.combo[0]);
    const pts = 15 + Math.min(10, (G.combo[0] - 1) * 2);
    G.scores[0] += pts;
    G.hits += 1;
    G.poseCharge = 1;
    G.poseCool = 0.65;
    G.hitStopUntil = performance.now() + 44;
    G.shakeMag = 9;
    AU.sliceWin(G.combo[0]);
    const cx = G.canvasW * 0.5, cy = G.canvasH * 0.5;
    burstParticles(cx, cy, '#2fc58a', 38);
    addPopup(cx, cy - 64, `🌟 SUPER POSE! +${pts}`, '#ffe074');
    G.lastSentence = act.sentence;
    recordMastered({ id: act.artId, label: act.label, emoji: act.icon, sentence: act.sentence }, act.sentence);
    AU.speakWord(act.sentence, act.sentence);
    updateScoreHud();
    setTimeout(() => {
      if (G.running && G.screen === 'stage' && G.mode === 'pose') {
        pickNextPoseAction();
      }
    }, 520);
    return true;
  }

  /* ------------------------------------------------------------------
     5. MAIN 60fps LOOP & CANVAS RENDERER
     ------------------------------------------------------------------ */
  function loopFrame(nowMs) {
    if (G.screen !== 'stage') return;
    const canvas = appEl.querySelector('#maCanvas');
    if (!canvas) return;

    const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - G.lastFramePerf) / 1000));
    G.lastFramePerf = nowMs;

    // Resize canvas crisply to viewport DPR
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(320, Math.round(rect.width));
    const ch = Math.max(240, Math.round(rect.height));
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    if (G.canvasW !== cw || G.canvasH !== ch || canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      G.canvasW = cw;
      G.canvasH = ch;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }

    const hands = (G.mode === 'slice' || G.mode === 'sort') ? VI.getActiveHands(nowMs) : [];
    const pose = (G.mode === 'tilt' || G.mode === 'pose') ? VI.getActivePose(nowMs) : null;
    const inHitStop = nowMs < G.hitStopUntil;
    const dt = inHitStop ? rawDt * 0.08 : rawDt;

    if (G.running) {
      G.remainingSec = Math.max(0, G.remainingSec - rawDt);
      const cVal = appEl.querySelector('#maClockVal');
      const cPill = appEl.querySelector('#maClockPill');
      if (cVal) cVal.textContent = Math.ceil(G.remainingSec) + 's';
      if (cPill) cPill.classList.toggle('is-urgent', G.remainingSec <= 10);
      if (G.remainingSec <= 0) {
        finishArena();
        return;
      }

      if (G.mode === 'tilt') {
        G.tiltCool = Math.max(0, G.tiltCool - dt);
        const lean = pose ? pose.leanX : 0;
        const targetX = Math.max(0.16, Math.min(0.84, 0.5 + lean * 0.34));
        G.tiltPlayerX += (targetX - G.tiltPlayerX) * Math.min(1, dt * 9);
        if (G.tiltQ && G.tiltCool <= 0) {
          // Smoothly descend the two magic answer gates
          G.tiltGateY += Math.max(46, ch * 0.095) * dt;
          const hitY = ch * 0.69;
          const chosenSide = G.tiltPlayerX < 0.5 ? 'left' : 'right';
          if (pose && pose.detected && pose.bothHandsUp && G.tiltGateY > 195) {
            evaluateTiltChoice(chosenSide);
          } else if (G.tiltGateY >= hitY) {
            evaluateTiltChoice(chosenSide);
          }
        }
      } else if (G.mode === 'pose') {
        G.poseCool = Math.max(0, G.poseCool - dt);
        if (G.poseAction && G.poseCool <= 0 && pose) {
          const matched = Boolean(pose.detected && pose[G.poseAction.id]);
          if (matched) {
            G.poseCharge = Math.min(1, G.poseCharge + dt / 0.85);
            if (G.poseCharge >= 1) {
              completeCurrentPose();
            }
          } else {
            G.poseCharge = Math.max(0, G.poseCharge - dt * 0.45);
          }
        }
      } else {
        // Spawner (Modes 1 & 2)
        G.spawnTimer -= dt;
        if (G.mode === 'slice') {
          const hasTargetOnScreen = G.targetWord && G.orbs.some((o) => o.word.id === G.targetWord.id);
          if (G.spawnTimer <= 0 || (!hasTargetOnScreen && G.orbs.length < 2)) {
            spawnSliceWave();
            G.spawnTimer = G.players === 2 ? 2.8 : 2.55;
          }
        } else {
          if (G.spawnTimer <= 0 && G.orbs.length < 3) {
            spawnSortOrb();
            G.spawnTimer = 1.9;
          }
        }

        // Physics update (Modes 1 & 2)
        const gravity = G.mode === 'slice' ? (G.canvasH * 0.78) : 0;
        for (let i = G.orbs.length - 1; i >= 0; i--) {
          const o = G.orbs[i];
          o.wrongCool = Math.max(0, o.wrongCool - dt);
          o.wobble = Math.max(0, o.wobble - dt);

          if (G.mode === 'slice') {
            o.vy += gravity * dt;
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            o.rot += o.vrot * dt;
            if (o.sideLock === 'left') {
              if (o.x < o.r + 12) { o.x = o.r + 12; o.vx = Math.abs(o.vx); }
              if (o.x > cw * 0.5 - o.r - 14) { o.x = cw * 0.5 - o.r - 14; o.vx = -Math.abs(o.vx); }
            } else if (o.sideLock === 'right') {
              if (o.x < cw * 0.5 + o.r + 14) { o.x = cw * 0.5 + o.r + 14; o.vx = Math.abs(o.vx); }
              if (o.x > cw - o.r - 12) { o.x = cw - o.r - 12; o.vx = -Math.abs(o.vx); }
            }
            if (o.y > ch + 130 && o.vy > 0) {
              G.orbs.splice(i, 1);
            }
          } else {
            let heldBy = null;
            for (const h of hands) {
              if (G.grabbedByHand.get(h.id) === o.id) { heldBy = h; break; }
            }
            if (heldBy) {
              o.x += (heldBy.x * cw - o.x) * Math.min(1, dt * 18);
              o.y += (heldBy.y * ch - o.y) * Math.min(1, dt * 18);
              o.scale = 1.12;
            } else {
              o.scale += (1 - o.scale) * Math.min(1, dt * 10);
              o.x += o.vx * dt;
              o.y += o.vy * dt;
              if (o.x < cw * 0.24) { o.x = cw * 0.24; o.vx = Math.abs(o.vx); }
              if (o.x > cw * 0.76) { o.x = cw * 0.76; o.vx = -Math.abs(o.vx); }
              if (o.y > ch - 70) { o.y = 95; o.x = cw * (0.35 + Math.random() * 0.30); }
            }
          }
        }

        // Soft orb-to-orb repulsion so orbs stay separated and 100% readable from 4 meters!
        for (let i = 0; i < G.orbs.length; i++) {
          for (let j = i + 1; j < G.orbs.length; j++) {
            const a = G.orbs[i], b = G.orbs[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = (a.r + b.r) * 1.12;
            if (dist < minDist) {
              const push = (minDist - dist) * 0.45;
              const nx = dx / dist, ny = dy / dist;
              a.x -= nx * push; a.y -= ny * push * 0.3;
              b.x += nx * push; b.y += ny * push * 0.3;
            }
          }
        }

        // Hand interactions!
        const activeHandIds = new Set(hands.map((h) => h.id));
        for (const hid of Array.from(G.grabbedByHand.keys())) {
          if (!activeHandIds.has(hid)) G.grabbedByHand.delete(hid);
        }

        for (const h of hands) {
          const hx = h.x * cw, hy = h.y * ch;
          if (h.speed > 1.15 && G.mode === 'slice') AU.whoosh();

          if (G.mode === 'slice') {
            const tLen = h.trail.length;
            const prev = tLen >= 2 ? h.trail[tLen - 2] : { x: h.x, y: h.y };
            const px = prev.x * cw, py = prev.y * ch;
            const teamSlot = (G.players === 2 && h.x >= 0.5) ? 1 : 0;

            for (let i = G.orbs.length - 1; i >= 0; i--) {
              const o = G.orbs[i];
              if (G.players === 2 && o.sideLock === 'left' && teamSlot !== 0) continue;
              if (G.players === 2 && o.sideLock === 'right' && teamSlot !== 1) continue;
              if (segHitsCircle(px, py, hx, hy, o.x, o.y, o.r * 1.06)) {
                handleSliceHit(o, h, teamSlot);
                break;
              }
            }
          } else {
            let grabbedId = G.grabbedByHand.get(h.id);
            let orb = grabbedId ? G.orbs.find((o) => o.id === grabbedId) : null;
            if (!orb) {
              for (const o of G.orbs) {
                if (Math.hypot(o.x - hx, o.y - hy) <= o.r * 1.15) {
                  G.grabbedByHand.set(h.id, o.id);
                  orb = o;
                  AU.pop();
                  break;
                }
              }
            }
            if (orb) {
              const leftPortalX = cw * 0.125;
              const rightPortalX = cw * 0.875;
              const hitLeft = orb.x <= leftPortalX + 68;
              const hitRight = orb.x >= rightPortalX - 68;
              if (hitLeft || hitRight) {
                const chosenSide = hitLeft ? 'left' : 'right';
                const pack = currentSortPack();
                if (orb.sortSide === chosenSide) {
                  G.combo[0] += 1;
                  G.bestCombo = Math.max(G.bestCombo, G.combo[0]);
                  const pts = 10 + Math.min(10, (G.combo[0] - 1) * 2);
                  G.scores[0] += pts;
                  G.hits += 1;
                  G.portalFlash[chosenSide] = 0.45;
                  G.hitStopUntil = performance.now() + 36;
                  AU.portalCatch(G.combo[0]);
                  const pMeta = chosenSide === 'left' ? pack.left : pack.right;
                  burstParticles(chosenSide === 'left' ? leftPortalX : rightPortalX, orb.y, pMeta.color, 30);
                  addPopup(orb.x, orb.y - 26, `+${pts}!`, '#ffe074');
                  G.lastSentence = `${orb.word.label} ${pMeta.sentenceFrame}`;
                  AU.speakWord(orb.word.id, G.lastSentence);
                  recordMastered(orb.word, G.lastSentence);
                  updateScoreHud();
                  G.grabbedByHand.delete(h.id);
                  G.orbs = G.orbs.filter((o) => o.id !== orb.id);
                } else {
                  G.grabbedByHand.delete(h.id);
                  orb.x = cw * 0.5;
                  orb.vx = (chosenSide === 'left' ? 1 : -1) * 90;
                  orb.wobble = 0.4;
                  G.combo[0] = 0;
                  AU.softBounce();
                  addPopup(orb.x, orb.y - 24, 'Try the other portal!', '#bae6fd');
                }
              }
            }
          }
        }
      }
    }

    // Update FX entities
    G.portalFlash.left = Math.max(0, G.portalFlash.left - rawDt);
    G.portalFlash.right = Math.max(0, G.portalFlash.right - rawDt);
    G.shakeMag *= Math.pow(0.001, rawDt);

    for (let i = G.halves.length - 1; i >= 0; i--) {
      const h = G.halves[i];
      h.vy += ch * 0.9 * rawDt;
      h.x += h.vx * rawDt;
      h.y += h.vy * rawDt;
      h.rot += h.vrot * rawDt;
      h.life -= rawDt;
      if (h.life <= 0) G.halves.splice(i, 1);
    }
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i];
      p.vy += 420 * rawDt;
      p.x += p.vx * rawDt;
      p.y += p.vy * rawDt;
      p.life -= rawDt;
      if (p.life <= 0) G.particles.splice(i, 1);
    }
    for (let i = G.rings.length - 1; i >= 0; i--) {
      const rg = G.rings[i];
      rg.life -= rawDt;
      rg.r += (rg.maxR - rg.r) * Math.min(1, rawDt * 12);
      if (rg.life <= 0) G.rings.splice(i, 1);
    }
    for (let i = G.popups.length - 1; i >= 0; i--) {
      const pp = G.popups[i];
      pp.y -= 72 * rawDt;
      pp.life -= rawDt;
      if (pp.life <= 0) G.popups.splice(i, 1);
    }
    for (const f of G.fireflies) {
      f.x = (f.x + f.vx * rawDt + 1) % 1;
      f.y = (f.y + f.vy * rawDt + 1) % 1;
      f.phase += rawDt * 2.8;
    }

    // Draw frame
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (G.shakeMag > 0.4) {
        ctx.translate((Math.random() - 0.5) * G.shakeMag * 2, (Math.random() - 0.5) * G.shakeMag * 2);
      }
      drawStageFrame(ctx, cw, ch, hands, pose, nowMs);
      ctx.restore();
    }

    G.rafId = requestAnimationFrame(loopFrame);
  }

  function drawCoverImage(ctx, img, cw, ch, mirrorX) {
    const iw = img.videoWidth || img.naturalWidth || 1;
    const ih = img.videoHeight || img.naturalHeight || 1;
    const sc = Math.max(cw / iw, ch / ih);
    const dw = iw * sc, dh = ih * sc;
    const dx = (cw - dw) * 0.5, dy = (ch - dh) * 0.5;
    ctx.save();
    if (mirrorX) {
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawOrbBody(ctx, o, halfDir) {
    ctx.save();
    const wobX = o.wobble > 0 ? Math.sin(o.wobble * 48) * 7 : 0;
    ctx.translate(o.x + wobX, o.y);
    ctx.rotate(o.rot || 0);
    const sc = o.scale || 1;
    ctx.scale(sc, sc);

    if (halfDir) {
      ctx.beginPath();
      ctx.rect(halfDir < 0 ? -o.r - 8 : 0, -o.r - 8, o.r + 8, (o.r + 8) * 2);
      ctx.clip();
    }

    // Glowing luminous aura + glossy crystal orb
    const grad = ctx.createRadialGradient(-o.r * 0.25, -o.r * 0.28, o.r * 0.1, 0, 0, o.r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.72, '#fffaf0');
    grad.addColorStop(1, o.color);
    ctx.beginPath();
    ctx.arc(0, 0, o.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = o.color;
    ctx.stroke();

    // Real Pixar-3D .webp artwork (65% visual anchor!)
    const im = o.artUrl ? DK.getImage(o.artUrl) : null;
    if (im && im.complete && im.naturalWidth > 0) {
      const sz = o.r * 1.24;
      ctx.drawImage(im, -sz * 0.5, -sz * 0.58, sz, sz);
    } else {
      ctx.font = `${Math.round(o.r * 0.85)}px "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((o.word && o.word.emoji) || '⭐', 0, -o.r * 0.12);
    }

    // High-contrast 4-meter word pill at bottom of orb
    const lbl = (o.word && o.word.label) || o.label || '';
    if (lbl) {
      ctx.font = `900 ${Math.max(18, Math.round(o.r * 0.30))}px "Baloo 2", "Nunito", sans-serif`;
      const tw = ctx.measureText(lbl).width;
      const pw = Math.max(o.r * 1.25, tw + 22);
      const ph = Math.max(28, Math.round(o.r * 0.44));
      const py = o.r * 0.42;
      ctx.fillStyle = 'rgba(43, 29, 64, 0.92)';
      ctx.beginPath();
      ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffe074';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, 0, py + 1);
    }
    ctx.restore();
  }

  function drawPortals(ctx, cw, ch, nowMs) {
    const pack = currentSortPack();
    const t = nowMs * 0.0022;
    [
      { meta: pack.left,  cx: cw * 0.115, flash: G.portalFlash.left },
      { meta: pack.right, cx: cw * 0.885, flash: G.portalFlash.right }
    ].forEach(({ meta, cx, flash }) => {
      const cy = ch * 0.52;
      const rx = Math.min(130, cw * 0.105);
      const ry = Math.min(240, ch * 0.30);
      ctx.save();
      ctx.translate(cx, cy);

      // Pulsing outer vortex glow
      const glow = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, ry * 1.15);
      glow.addColorStop(0, flash > 0 ? 'rgba(255, 224, 116, 0.85)' : 'rgba(255, 255, 255, 0.42)');
      glow.addColorStop(0.55, meta.color + (flash > 0 ? 'cc' : '66'));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.22, ry * 1.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed magic ring
      ctx.strokeStyle = flash > 0 ? '#ffe074' : '#ffffff';
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.lineDashOffset = -t * 36;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.88, ry * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Big 4m readable portal label badge (razor-sharp even over live camera video!)
      ctx.font = '46px "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.emoji, 0, -28);

      ctx.font = '900 25px "Baloo 2", "Nunito", sans-serif';
      const lw = ctx.measureText(meta.label).width;
      const bw = Math.max(126, lw + 28);
      ctx.fillStyle = 'rgba(22, 16, 40, 0.84)';
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, 10, bw, 42, 16);
      ctx.fill();
      ctx.strokeStyle = flash > 0 ? '#ffe074' : meta.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(meta.label, 0, 32);
      ctx.restore();
    });
  }

  function drawTiltStage(ctx, cw, ch, pose, nowMs) {
    // Center dashed golden sky-lane divider
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 116, 0.72)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    ctx.moveTo(cw * 0.5, 92);
    ctx.lineTo(cw * 0.5, ch - 76);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const activeSide = G.tiltPlayerX < 0.5 ? 'left' : 'right';

    // Subtle highlighted lane glow under the selected half
    ctx.save();
    const laneGrad = ctx.createLinearGradient(0, 100, 0, ch - 70);
    laneGrad.addColorStop(0, 'rgba(255, 224, 116, 0.04)');
    laneGrad.addColorStop(1, 'rgba(255, 224, 116, 0.22)');
    ctx.fillStyle = laneGrad;
    ctx.fillRect(activeSide === 'left' ? 16 : cw * 0.5 + 4, 96, cw * 0.5 - 20, ch - 170);
    ctx.restore();

    // Two Descending Pixar-3D Magic Answer Gates
    if (G.tiltQ) {
      const cardW = Math.min(340, cw * 0.34);
      const cardH = Math.min(230, ch * 0.28);
      const gateY = Math.min(ch * 0.58, Math.max(122, G.tiltGateY));
      const gates = [
        { side: 'left',  item: G.tiltQ.left,  cx: cw * 0.27, accent: '#38bdf8', dark: '#0284c7', tag: '⬅ LEFT GATE' },
        { side: 'right', item: G.tiltQ.right, cx: cw * 0.73, accent: '#ff5fa2', dark: '#be185d', tag: 'RIGHT GATE ➡' }
      ];
      gates.forEach(({ side, item, cx, accent, dark, tag }) => {
        const isSel = activeSide === side;
        const wobbleX = (G.tiltWrongSide === side && G.tiltCool > 0) ? Math.sin(nowMs * 0.05) * 10 : 0;
        ctx.save();
        ctx.translate(cx + wobbleX, gateY);
        const sc = isSel ? 1.05 : 0.96;
        ctx.scale(sc, sc);

        // Soft glowing aura behind selected gate
        if (isSel) {
          ctx.shadowColor = '#ffe074';
          ctx.shadowBlur = 26;
        }
        // Glossy Adventure-Park Card (4-6px border + 6px 3D lip)
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.roundRect(-cardW * 0.5, -cardH * 0.5 + 7, cardW, cardH, 26);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = isSel ? '#fffdf5' : 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 26);
        ctx.fill();
        ctx.lineWidth = isSel ? 6 : 4;
        ctx.strokeStyle = isSel ? '#ffb320' : accent;
        ctx.stroke();

        // Top side tag badge
        ctx.fillStyle = isSel ? '#ffb320' : accent;
        ctx.beginPath();
        ctx.roundRect(-84, -cardH * 0.5 - 15, 168, 30, 15);
        ctx.fill();
        ctx.fillStyle = isSel ? '#2b1d40' : '#ffffff';
        ctx.font = '900 15px "Baloo 2", "Nunito", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, 0, -cardH * 0.5);

        // 65% Real Pixar-3D .webp Artwork
        const artUrl = DK.resolveArt(item.id);
        const im = artUrl ? DK.getImage(artUrl) : null;
        const imgSz = Math.min(cardW * 0.50, cardH * 0.62);
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.drawImage(im, -imgSz * 0.5, -cardH * 0.40, imgSz, imgSz);
        } else {
          ctx.font = `${Math.round(imgSz * 0.72)}px "Segoe UI Emoji", sans-serif`;
          ctx.fillText(item.emoji || '⭐', 0, -cardH * 0.08);
        }

        // 35% High-Contrast 4-Meter Label Pill
        ctx.font = `900 ${Math.max(22, Math.round(cardW * 0.085))}px "Baloo 2", "Nunito", sans-serif`;
        const pw = cardW - 28;
        const ph = 42;
        const py = cardH * 0.5 - ph * 0.5 - 12;
        ctx.fillStyle = '#2b1d40';
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 14);
        ctx.fill();
        ctx.strokeStyle = isSel ? '#ffe074' : accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(item.label, 0, py + 1);
        ctx.restore();
      });
    }

    // Cheering 3D Team Monster Mascot surfing along the bottom safe-zone track!
    const team = DK.TEAMS[G.activeTeamIdx];
    const px = G.tiltPlayerX * cw;
    const py = ch * 0.785;
    const monSz = Math.min(136, ch * 0.16);
    const bob = Math.sin(nowMs * 0.007) * 5;
    const tiltAngle = (G.tiltPlayerX - 0.5) * 0.22;

    ctx.save();
    ctx.translate(px, py + bob);
    // Glowing hover-board shadow & ring
    ctx.fillStyle = 'rgba(20, 30, 56, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, monSz * 0.42, monSz * 0.54, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffe074';
    ctx.lineWidth = 5;
    ctx.fillStyle = team.color + '44';
    ctx.beginPath();
    ctx.ellipse(0, monSz * 0.34, monSz * 0.52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(tiltAngle);
    const monIm = DK.getImage(team.img);
    if (monIm && monIm.complete && monIm.naturalWidth > 0) {
      ctx.drawImage(monIm, -monSz * 0.5, -monSz * 0.56, monSz, monSz);
    }
    ctx.restore();
  }

  function drawPoseStage(ctx, cw, ch, pose, nowMs) {
    // Subtle Golden Constellation Skeleton Overlay when live camera detects body pose!
    if (pose && pose.detected && pose.landmarks) {
      const lm = pose.landmarks;
      const pairs = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 116, 0.85)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      pairs.forEach(([a, b]) => {
        const pa = lm[a], pb = lm[b];
        if (!pa || !pb) return;
        ctx.beginPath();
        ctx.moveTo((1 - pa.x) * cw, pa.y * ch);
        ctx.lineTo((1 - pb.x) * cw, pb.y * ch);
        ctx.stroke();
      });
      [0, 11, 12, 13, 14, 15, 16].forEach((idx) => {
        const pt = lm[idx];
        if (!pt) return;
        ctx.fillStyle = '#2fc58a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc((1 - pt.x) * cw, pt.y * ch, idx === 0 ? 11 : 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    // Center Magic Mirror Pose Medallion + Circular Hold-Charge Ring
    if (!G.poseAction) return;
    const act = G.poseAction;
    const cx = cw * 0.5;
    const cy = ch * 0.50;
    const rad = Math.min(cw, ch) * 0.255;
    const matched = Boolean(pose && pose.detected && pose[act.id]);
    const pulse = 1 + Math.sin(nowMs * 0.006) * (matched ? 0.035 : 0.014);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Outer translucent frost medallion
    const halo = ctx.createRadialGradient(0, 0, rad * 0.3, 0, 0, rad * 1.24);
    halo.addColorStop(0, matched ? 'rgba(47, 197, 138, 0.35)' : 'rgba(255, 224, 116, 0.28)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 253, 246, 0.90)';
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();

    // Base ring track
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.9)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, rad + 8, 0, Math.PI * 2);
    ctx.stroke();

    // Active emerald-gold circular Charge Arc (0 -> 1)
    if (G.poseCharge > 0.01) {
      const startA = -Math.PI * 0.5;
      const endA = startA + Math.PI * 2 * Math.min(1, G.poseCharge);
      ctx.strokeStyle = G.poseCharge > 0.7 ? '#2fc58a' : '#ffb320';
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, rad + 8, startA, endA);
      ctx.stroke();
    }

    // Real Pixar-3D art emblem + neatly separated floating pose icon badge
    const artUrl = DK.resolveArt(act.artId);
    const artIm = artUrl ? DK.getImage(artUrl) : null;
    if (artIm && artIm.complete && artIm.naturalWidth > 0) {
      const sz = rad * 0.68;
      ctx.drawImage(artIm, -sz * 0.58, -rad * 0.72, sz, sz);
    }
    const bx = rad * 0.46, by = -rad * 0.44, br = Math.max(28, rad * 0.19);
    ctx.fillStyle = '#fff8e6';
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb320';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = `${Math.round(br * 1.15)}px "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(act.icon, bx, by + 2);

    // Big 4m readable Action Label & Command
    ctx.fillStyle = '#2b1d40';
    ctx.font = `900 ${Math.max(28, Math.round(rad * 0.20))}px "Baloo 2", "Nunito", sans-serif`;
    ctx.fillText(act.label, 0, rad * 0.14);

    ctx.fillStyle = '#5b4a75';
    ctx.font = `800 ${Math.max(17, Math.round(rad * 0.105))}px "Nunito", sans-serif`;
    ctx.fillText(act.command, 0, rad * 0.36);

    // Live Match Status Pill
    const pct = Math.round(G.poseCharge * 100);
    const pillTxt = matched ? `HOLD IT! ${pct}% ✨` : 'MAKE THE POSE!';
    const pw = rad * 1.15;
    ctx.fillStyle = matched ? '#15803d' : '#2b1d40';
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, rad * 0.52, pw, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#ffe074';
    ctx.font = '900 18px "Baloo 2", "Nunito", sans-serif';
    ctx.fillText(pillTxt, 0, rad * 0.52 + 19);
    ctx.restore();
  }

  function drawStageFrame(ctx, cw, ch, hands, pose, nowMs) {
    const bg = currentBackdrop();
    const bgImg = DK.getImage(bg.img);
    const camLive = VI.state.useCamera && videoEl && videoEl.readyState >= 2 && G.viewMode !== 'backdrop';

    if (camLive) {
      drawCoverImage(ctx, videoEl, cw, ch, true);
      if (G.viewMode === 'spotlight') {
        ctx.fillStyle = 'rgba(18, 28, 52, 0.46)';
        ctx.fillRect(0, 0, cw, ch);
      } else {
        ctx.fillStyle = 'rgba(255, 248, 232, 0.08)';
        ctx.fillRect(0, 0, cw, ch);
      }
    } else if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      drawCoverImage(ctx, bgImg, cw, ch, false);
      ctx.fillStyle = bg.tint;
      ctx.fillRect(0, 0, cw, ch);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#5bb5ff');
      sky.addColorStop(0.55, '#bae2ff');
      sky.addColorStop(1, '#fff3d6');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Floating golden lantern fireflies for Sky: Children of the Light warmth
    for (const f of G.fireflies) {
      const a = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(f.phase));
      ctx.fillStyle = `rgba(255, 234, 148, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(f.x * cw, f.y * ch, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2P Split-Screen Golden Energy Divider
    if (G.mode === 'slice' && G.players === 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 116, 0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(cw * 0.5, 76);
      ctx.lineTo(cw * 0.5, ch - 56);
      ctx.stroke();
      ctx.restore();
    }

    // Mode 2 Left & Right Magic Portals
    if (G.mode === 'sort') {
      drawPortals(ctx, cw, ch, nowMs);
    }
    // Mode 3 Body Tilt & Jump Gates
    if (G.mode === 'tilt') {
      drawTiltStage(ctx, cw, ch, pose, nowMs);
    }
    // Mode 4 Magic Mirror Action Pose
    if (G.mode === 'pose') {
      drawPoseStage(ctx, cw, ch, pose, nowMs);
    }

    // Shockwave rings
    for (const rg of G.rings) {
      const alpha = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 6 * alpha + 2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Sliced orb halves
    for (const hf of G.halves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, hf.life / hf.maxLife);
      drawOrbBody(ctx, hf, hf.dir);
      ctx.restore();
    }

    // Active floating orbs
    for (const o of G.orbs) {
      drawOrbBody(ctx, o, 0);
    }

    // Starlight particles
    for (const p of G.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.arc(0, 0, p.size * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing Hand Comet Trails & Palm Halos
    for (const h of hands) {
      const teamIdx = (G.players === 2 && h.x >= 0.5) ? 1 : (G.players === 2 ? 0 : G.activeTeamIdx);
      const bladeColor = DK.TEAMS[teamIdx].color;
      const tr = h.trail || [];
      if (tr.length >= 2) {
        for (let i = 1; i < tr.length; i++) {
          const frac = i / tr.length;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = bladeColor;
          ctx.globalAlpha = frac * 0.85;
          ctx.lineWidth = 6 + frac * 16;
          ctx.beginPath();
          ctx.moveTo(tr[i - 1].x * cw, tr[i - 1].y * ch);
          ctx.lineTo(tr[i].x * cw, tr[i].y * ch);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = frac * 0.95;
          ctx.lineWidth = 2 + frac * 6;
          ctx.beginPath();
          ctx.moveTo(tr[i - 1].x * cw, tr[i - 1].y * ch);
          ctx.lineTo(tr[i].x * cw, tr[i].y * ch);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Luminous Magic Palm Ring
      const hx = h.x * cw, hy = h.y * ch;
      ctx.save();
      ctx.strokeStyle = '#ffe074';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(hx, hy, G.mode === 'sort' ? 28 : 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bladeColor;
      ctx.beginPath();
      ctx.arc(hx, hy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score popups
    for (const pp of G.popups) {
      const a = Math.max(0, pp.life / pp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '900 32px "Baloo 2", "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#2b1d40';
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------
     6. CHAMPION PODIUM & CLASS BOARD XP SYNC
     ------------------------------------------------------------------ */
  function finishArena() {
    stopArenaLoop();
    VI.stopCamera();
    G.screen = 'podium';
    AU.fanfare();

    const teamA = DK.TEAMS[G.players === 2 ? 0 : G.activeTeamIdx];
    const teamB = DK.TEAMS[1];
    let winTeam = teamA;
    let headline = `${teamA.name} Shines in Motion Arena!`;
    if (G.players === 2) {
      if (G.scores[1] > G.scores[0]) { winTeam = teamB; headline = `👑 ${teamB.name} Wins the Split-Screen Battle!`; }
      else if (G.scores[0] > G.scores[1]) { winTeam = teamA; headline = `👑 ${teamA.name} Wins the Split-Screen Battle!`; }
      else { headline = `🤝 Incredible Draw! Both Teams Win!`; }
    }

    const totalPts = G.scores[0] + G.scores[1];
    const xpAward = Math.max(10, Math.min(50, Math.round(totalPts / 4) || 10));
    const reviewDeck = G.mode === 'slice' ? currentSliceDeck().words
      : (G.mode === 'sort' ? currentSortPack().items
      : (G.mode === 'tilt' ? currentTiltDeck().questions.map((q) => {
          const ansCard = q[q.ans];
          return { id: ansCard.id, label: ansCard.label, emoji: ansCard.emoji, sentence: q.sentence };
        })
      : DK.POSE_ACTIONS.map((p) => ({ id: p.artId, label: p.label, emoji: p.icon, sentence: p.sentence }))));
    const reviewList = G.mastered.slice();
    for (let i = 0; i < reviewDeck.length && reviewList.length < 6; i++) {
      const w = reviewDeck[i];
      if (!reviewList.some((x) => x.id === w.id)) {
        reviewList.push({
          id: w.id,
          label: w.label,
          emoji: w.emoji,
          artUrl: DK.resolveArt(w.id),
          sentence: w.sentence || `Look! It is ${w.label}!`,
          bonus: true
        });
      }
    }
    const masteredLabel = G.mastered.length === 1 ? '1 Word Mastered' : `${G.mastered.length} Words Mastered`;

    appEl.innerHTML = `
      <div class="ma-podium" style="background-image:url('../../season2/art/bg_studio_podium.webp')">
        <header class="ma-topbar">
          <div class="ma-brand">
            <div class="ma-logo">🏆</div>
            <div>
              <h1>Champion Podium — Lantern Motion Arena</h1>
              <p>Tap any word card below so the whole class shouts the 3-Point English Sentence together!</p>
            </div>
          </div>
          <div class="ma-top-right">
            <button type="button" class="ma-btn" id="maBtnPlayAgain">🔄 Play Again</button>
            <a class="ma-btn" href="../../index.html">🏝️ Platform</a>
          </div>
        </header>

        <div class="ma-pod-grid">
          <section class="ma-pod-hero">
            <img class="ma-pod-mascot" src="${esc(winTeam.img)}" alt="${esc(winTeam.name)}">
            <h2>${esc(headline)}</h2>
            <div class="ma-pod-stats">
              <div class="ma-stat-box"><b>${G.scores[0]}</b><small>${esc(teamA.name)} Score</small></div>
              ${G.players === 2 ? `<div class="ma-stat-box"><b>${G.scores[1]}</b><small>${esc(teamB.name)} Score</small></div>` : ''}
              <div class="ma-stat-box"><b>${G.hits}</b><small>Words Solved</small></div>
              <div class="ma-stat-box"><b>×${G.bestCombo}</b><small>Best Combo</small></div>
            </div>
            <div class="ma-pod-actions">
              <button type="button" class="ma-xp-btn" id="maBtnAwardXP">⭐ Celebrate &amp; Send +${xpAward} XP</button>
              <button type="button" class="ma-start-btn" id="maBtnNextRound">▶ New Round</button>
            </div>
          </section>

          <section class="ma-words-review">
            <h3>🗣️ Choral Speaking Review (${masteredLabel})</h3>
            <div class="ma-review-grid">
              ${reviewList.map((m) => `
                <button type="button" class="ma-word-chip ${m.bonus ? 'is-bonus' : ''}" data-say="${esc(m.label + '. ' + m.sentence)}">
                  ${m.artUrl ? `<img src="${esc(m.artUrl)}" alt="">` : `<span style="font-size:2rem">${esc(m.emoji)}</span>`}
                  <span><b>${esc(m.label)} 🔊</b><small>${esc(m.sentence)}</small></span>
                </button>
              `).join('')}
            </div>
            <div class="ma-review-tip">👏 Whole class: Tap 3 cards and shout each 3-Point English Sentence together for a Bonus Star!</div>
          </section>
        </div>
      </div>
    `;

    appEl.querySelector('#maBtnPlayAgain').addEventListener('click', () => { G.screen = 'lobby'; AU.pop(); renderLobby(); });
    appEl.querySelector('#maBtnNextRound').addEventListener('click', () => { AU.unlock(); startArena(); });
    appEl.querySelector('#maBtnAwardXP').addEventListener('click', (e) => {
      let awarded = { queued: 0, amount: xpAward, toastText: `⭐ Celebrated +${xpAward} XP for Lantern Motion Arena!` };
      try {
        const runId = root.EAAGameHost
          ? root.EAAGameHost.createRunId('motion-arena', G.mode || 'arena', G.roundSeq || 1)
          : (String(G.mode || 'arena') + '-r' + String(G.roundSeq || 1) + '-' + String(Date.now()));
        if (root.EAAGameHost && typeof root.EAAGameHost.awardClassXp === 'function') {
          awarded = root.EAAGameHost.awardClassXp({
            source: 'motion-arena',
            gameTitle: 'Lantern Motion Arena',
            reason: 'Lantern Motion Arena',
            amount: xpAward,
            icon: '🎥',
            runId: runId
          });
        } else if (root.EAAGameXpInbox && typeof root.EAAGameXpInbox.awardActiveClass === 'function') {
          awarded = root.EAAGameXpInbox.awardActiveClass({
            source: 'motion-arena',
            gameTitle: 'Lantern Motion Arena',
            reason: 'Lantern Motion Arena',
            amount: xpAward,
            icon: '🎥',
            runId: runId
          });
        }
      } catch (err) {}
      AU.fanfare();
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = awarded.queued > 0
        ? `✓ +${xpAward} XP Sent (${awarded.queued} pupils)!`
        : `✓ +${xpAward} XP Celebrated!`;
      showToast(awarded.toastText || `⭐ Celebrated +${xpAward} XP for Lantern Motion Arena!`);
    });
    appEl.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => {
      AU.speakWord(b.dataset.say, b.dataset.say);
    }));
  }

  /* Expose clean state for safe-cdp automated testing */
  root.MotionArena = {
    state: () => G,
    startArena,
    finishArena,
    sliceTargetNow() {
      if (!G.running || G.mode !== 'slice' || !G.targetWord) return false;
      const orb = G.orbs.find((o) => o.word.id === G.targetWord.id);
      if (!orb) return false;
      handleSliceHit(orb, { x: orb.x / Math.max(1, G.canvasW), y: orb.y / Math.max(1, G.canvasH) }, 0);
      return true;
    },
    triggerTiltAnswer() {
      if (!G.running || G.mode !== 'tilt' || !G.tiltQ) return false;
      const side = G.tiltQ.ans;
      VI.setManualControl(side === 'left' ? -0.82 : 0.82, false);
      G.tiltPlayerX = side === 'left' ? 0.25 : 0.75;
      G.tiltCool = 0;
      return evaluateTiltChoice(side);
    },
    triggerPoseWin() {
      if (!G.running || G.mode !== 'pose' || !G.poseAction) return false;
      G.poseCool = 0;
      return completeCurrentPose();
    }
  };

  /* Support direct launch from Today / Calendar: ?unit=g3-u1 or ?unit=g4-u1 (+ optional &mode=slice|sort|tilt|pose) */
  (function applyUrlParams() {
    try {
      const q = new URLSearchParams(root.location.search || '');
      const u = String(q.get('unit') || '').toLowerCase();
      const m = String(q.get('mode') || '').toLowerCase();
      if (u === 'g3-u1' || u === 'u1-g3' || u === '3') {
        G.sliceDeckId = 'u1_g3';
        G.sortPackId  = 'u1_g3_sort';
        G.tiltDeckId  = 'u1_g3_tilt';
      } else if (u === 'g4-u1' || u === 'u1-g4' || u === '4') {
        G.sliceDeckId = 'u1_g4';
        G.sortPackId  = 'u1_g4_sort';
        G.tiltDeckId  = 'u1_g4_tilt';
      }
      if (['slice', 'sort', 'tilt', 'pose'].includes(m)) G.mode = m;
    } catch (e) {}
  })();

  renderLobby();
})(window);
