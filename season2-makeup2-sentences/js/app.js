/* Season 2 Make-Up Mission 2 Controller — Sentence Builders & Past-Tense / "so" Grammar Rescue
   7 Blocks = 35 Minutes Exact (2 + 6 + 6 + 7 + 5 + 4 + 5 = 35m).
   Zero raw emoji chrome icons; soft-fail wobble only; 4-Team Monster cheer & Shared Lantern auto-charge. */
(function () {
  'use strict';
  const D = window.MAKEUP2_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'qw',      title: 'Q-Words',       mins: 2, type: 'story' },
    { id: 'video',   title: 'Veo Story',     mins: 6, type: 'story' },
    { id: 'build',   title: 'Sentence Lab',  mins: 6, type: 'story' },
    { id: 'game3d',  title: '3D Tug Arena',  mins: 7, type: 'game3d' },
    { id: 'handson', title: 'Line-Up & Flags', mins: 5, type: 'story' },
    { id: 'speak',   title: 'Speaking',      mins: 4, type: 'story' },
    { id: 'exit',    title: 'Exit Sentence', mins: 5, type: 'story' }
  ];

  const GAMES_3D = [
    { id: 'tug',    label: 'Tug of War 3D', path: '../games/tug3d/index.html' },
    { id: 'cannon', label: 'Cannon 3D',     path: '../games/cannon3d/index.html' },
    { id: 'race',   label: 'Sprint Race 3D', path: '../games/race3d/index.html' }
  ];

  const state = {
    grade: 'g3',
    stepIdx: 0,
    completed: {},
    lanternPct: 14,
    turnIdx: 0,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },
    qwIdx: 0,
    videoMode: 'veo',
    storyBeat: 0,
    pzIdx: 0,
    labMode: 'order', // 'order' (Exam D1 4-Chunk Order) | 'trap' (Exam C Grammar Choice)
    chunkSlots: [],
    chunkPool: [],
    trapSolved: false,
    solvedPuzzles: {},
    game3dId: 'tug',
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoRevealed: false,
    hoCards: [],
    hoPick: -1,
    litLine: 0,
    wordBankOn: true,
    checks: { cap: false, sp: false, dot: false }
  };

  const $ = (id) => document.getElementById(id);
  const g = () => D.grades[state.grade];
  const curTeam = () => D.teams[state.turnIdx % D.teams.length];

  function advanceTurn() {
    state.turnIdx = (state.turnIdx + 1) % D.teams.length;
    renderTeams();
  }

  function showToast(msg) {
    let t = $('world-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'world-toast';
      t.className = 'hud3d-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(() => t.classList.remove('show'), 1350);
  }

  function addLantern(delta) {
    state.lanternPct = Math.min(100, state.lanternPct + delta);
    if ($('lantern-fill')) $('lantern-fill').style.width = state.lanternPct + '%';
    if ($('lantern-pct')) $('lantern-pct').textContent = state.lanternPct + '%';
  }

  function addTeamPts(teamId, pts) {
    state.scores[teamId] = (state.scores[teamId] || 0) + pts;
    const card = document.querySelector(`.team-card[data-team="${teamId}"]`);
    if (card) {
      const el = card.querySelector('.team-pts');
      if (el) el.textContent = state.scores[teamId];
      const pop = document.createElement('span');
      pop.className = 'pts-pop';
      pop.textContent = `+${pts}`;
      card.appendChild(pop);
      setTimeout(() => pop.remove(), 750);
    }
  }

  function renderHeader() {
    document.querySelectorAll('.grade-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.grade === state.grade);
    });
    if ($('lantern-fill')) $('lantern-fill').style.width = state.lanternPct + '%';
    if ($('lantern-pct')) $('lantern-pct').textContent = state.lanternPct + '%';
    if ($('storybook-bg')) $('storybook-bg').style.backgroundImage = `url('${g().bgImg}')`;
  }

  function renderStepRail() {
    const rail = $('step-rail');
    if (!rail) return;
    rail.innerHTML = BLOCKS.map((s, i) => `
      <button class="step-pill ${i === state.stepIdx ? 'active' : ''} ${state.completed[s.id] ? 'done' : ''}" data-step="${i}" title="${s.title} (${s.mins}m)">
        <span class="step-num">${i + 1}</span>
        <span class="step-lbl">${s.title}</span>
        <span class="step-min">${s.mins}m</span>
      </button>
    `).join('');
    rail.querySelectorAll('.step-pill').forEach((btn) => {
      btn.onclick = () => goStep(Number(btn.dataset.step));
    });
  }

  function renderTeams() {
    const activeId = curTeam().id;
    $('team-strip').innerHTML = D.teams.map((t, idx) => `
      <div class="team-card ${t.id === activeId ? 'is-turn' : ''}" data-team="${t.id}" data-tidx="${idx}" title="Tap to set active team turn">
        <img class="team-mascot" src="${t.mascot}" alt="${t.name}">
        <span class="team-name">${t.name}</span>
        <span class="team-pts">${state.scores[t.id] || 0}</span>
        <button class="team-plus" data-plus="${t.id}" title="Award +5 team points">+5</button>
      </div>
    `).join('');
    $('team-strip').querySelectorAll('.team-plus').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        A.playTap();
        addTeamPts(btn.dataset.plus, 5);
        addLantern(2);
      };
    });
    $('team-strip').querySelectorAll('.team-card').forEach((card) => {
      card.onclick = () => {
        state.turnIdx = Number(card.dataset.tidx);
        A.playTap();
        renderTeams();
      };
    });
  }

  function preparePuzzle() {
    const pz = g().puzzles[state.pzIdx] || g().puzzles[0];
    state.trapSolved = false;
    state.chunkSlots = pz.chunks.map((c, idx) => ({
      role: pz.roles[idx] || `Chunk ${idx + 1}`,
      target: c,
      val: ''
    }));
    // Deterministic clear scramble (never identical to solved order)
    const order = [2, 0, 3, 1].filter((i) => i < pz.chunks.length);
    state.chunkPool = order.map((origIdx, k) => ({
      id: k,
      origIdx,
      text: pz.chunks[origIdx],
      used: false
    }));
  }

  function goStep(idx) {
    if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
    state.stepIdx = Math.max(0, Math.min(BLOCKS.length - 1, idx));
    const blk = BLOCKS[state.stepIdx];
    if (blk.id === 'build' && !state.chunkPool.length) preparePuzzle();

    document.body.classList.toggle('real-game-mode', blk.type === 'game3d');
    if ($('stop-caption')) {
      $('stop-caption').textContent = `Block ${state.stepIdx + 1} of 7 · ${g().worldName} · ${blk.title} (${blk.mins} min)`;
    }

    renderStepRail();
    renderStage(blk);
    renderGuideDrawer(blk);
    $('btn-prev').disabled = state.stepIdx === 0;
    const nextLbl = $('btn-next').querySelector('span');
    if (nextLbl) nextLbl.textContent = state.stepIdx === BLOCKS.length - 1 ? 'Finish Lesson' : 'Next Block';
  }

  function renderStage(blk) {
    const host = $('stage-card');
    if (blk.type === 'game3d') { renderGame3D(host); return; }
    if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'video') renderVideo(host);
    else if (blk.id === 'build') renderBuild(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'speak') renderSpeak(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  /* BLOCK 1: Question Words Sprint (2 min) */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words &amp; Time-Signal Sprint</h2>
          <p class="stage-sub">${g().label} · ${curTeam().name}’s Turn · Question ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Listen</span>
          </button>
          <span class="badge-pill">2 min · Fixes Exam C &amp; D2</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Spot the Signal</span>
          <div class="qw-big">${item.q}</div>
          <div class="qw-clue">“${item.clue}”</div>
        </div>
        <div class="qw-choices">
          ${item.options.map((opt) => `<button class="choice-card" data-opt="${opt}">${opt}</button>`).join('')}
        </div>
      </div>
    `;
    $('qw-hear').onclick = () => A.speakClip(item.clip, item.q + ' ' + item.clue);
    host.querySelectorAll('.choice-card').forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.opt === item.answer) {
          btn.classList.add('correct');
          A.playSuccess();
          addTeamPts(curTeam().id, 5);
          advanceTurn();
          addLantern(4);
          setTimeout(() => {
            if (state.qwIdx < items.length - 1) {
              state.qwIdx++;
              renderQW(host);
            } else {
              state.completed.qw = true;
              state.qwIdx = 0;
              A.playFanfare();
              goStep(1);
            }
          }, 620);
        } else {
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble');
          A.playSoftFail();
          A.speakClip('nice_try', 'Good try! Check the question word and time signal.');
        }
      };
    });
  }

  /* BLOCK 2: Veo Video & Grammar-Clue TPR Story Hook (6 min) */
  function renderVideo(host) {
    const gr = g();
    let mediaHtml = '';
    if (state.videoMode === 'veo') {
      mediaHtml = `<video controls playsinline poster="${gr.videoPoster}"><source src="${gr.videoSrc}" type="video/mp4"></video>`;
    } else if (state.videoMode === 'youtube') {
      mediaHtml = `<iframe src="https://www.youtube-nocookie.com/embed/${gr.youtubeId}?rel=0" title="${gr.youtubeTitle}" allowfullscreen></iframe>`;
    } else {
      mediaHtml = `<img src="${gr.bgImg}" alt="${gr.worldName}">`;
    }
    host.innerHTML = `
      <div class="stage-head" style="margin-bottom:10px">
        <div>
          <h2 class="stage-title">${gr.worldName}</h2>
          <p class="stage-sub">${gr.storyIntro}</p>
        </div>
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-sm ${state.videoMode === 'veo' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="veo">Veo Pixar Intro</button>
          <button class="ui-btn ui-btn-sm ${state.videoMode === 'youtube' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="youtube">YouTube Chant</button>
          <button class="ui-btn ui-btn-sm ${state.videoMode === 'offline' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="offline">Offline Poster</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="story-voice">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Story Voice</span>
          </button>
        </div>
      </div>
      <div class="video-layout">
        <div class="video-shell">${mediaHtml}</div>
        <div class="story-cards">
          ${gr.storyBeats.map((b, i) => `
            <div class="story-beat ${i === state.storyBeat ? 'active' : ''}" data-beat="${i}">
              <h4>${b.title}</h4>
              <p>${b.text}</p>
              <div style="margin-top:4px;font-size:13px;font-weight:800;color:#B64F28">${b.tpr}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    $('story-voice').onclick = () => A.speakClip(gr.storyClip, gr.storyIntro);
    host.querySelectorAll('[data-vmode]').forEach((b) => {
      b.onclick = () => { state.videoMode = b.dataset.vmode; renderVideo(host); };
    });
    host.querySelectorAll('.story-beat').forEach((el) => {
      el.onclick = () => {
        state.storyBeat = Number(el.dataset.beat);
        state.completed.video = true;
        addLantern(5);
        A.speakClip(null, gr.storyBeats[state.storyBeat].text);
        renderStepRail();
        renderVideo(host);
      };
    });
  }

  function highlightSignals(txt) {
    return String(txt || '').replace(/\b(Yesterday|Last week|Last Saturday|Last summer|Thank you|very cold|Look up!|is|than|from Germany)\b/g, '<span class="signal-tag">$1</span>');
  }

  /* BLOCK 3: Dual-Mode 4-Chunk Sentence Builder (Exam D1) & Grammar-Trap Detective (Exam C) (6 min) */
  function renderBuild(host) {
    const puzzles = g().puzzles;
    const item = puzzles[state.pzIdx] || puzzles[0];
    if (!state.chunkSlots.length) preparePuzzle();
    const nextIdx = state.chunkSlots.findIndex((s) => !s.val);
    const isOrder = state.labMode === 'order';
    const subTxt = isOrder
      ? `Sentence ${state.pzIdx + 1} of ${puzzles.length} · ${curTeam().name}’s Turn · Tap 4 Chunks: Capital First, Full Stop Last!`
      : `Trap ${state.pzIdx + 1} of ${puzzles.length} · ${curTeam().name}’s Turn · Spot the highlighted signal, then tap A, B, or C!`;

    let bodyHtml = '';
    if (isOrder) {
      bodyHtml = `
        <div class="grammar-clue-pill">${item.clue}</div>
        <div class="chunk-slots-row">
          ${state.chunkSlots.map((s, idx) => `
            <div class="chunk-slot ${s.val ? 'filled' : (idx === nextIdx ? 'active-next' : '')}">
              <span class="slot-role">${s.role}</span>
              <span class="slot-val">${s.val || '___'}</span>
            </div>
          `).join('')}
        </div>
        <div class="chunk-pool-row">
          ${state.chunkPool.map((c) => `
            <button class="chunk-tile ${c.used ? 'used' : ''}" data-cid="${c.id}">${c.text}</button>
          `).join('')}
        </div>
      `;
    } else {
      const keys = ['A', 'B', 'C'];
      bodyHtml = `
        <div class="grammar-clue-pill">${item.trapClue}</div>
        <div class="trap-sentence-box">
          ${highlightSignals(item.trapBefore)}
          <span class="trap-blank ${state.trapSolved ? 'solved' : ''}">${state.trapSolved ? item.trapAns : '_____'}</span>
          ${highlightSignals(item.trapAfter)}
        </div>
        <div class="trap-choices-row">
          ${item.trapOpts.map((opt, idx) => `
            <button class="trap-choice-btn ${state.trapSolved && opt === item.trapAns ? 'correct' : ''}" data-topt="${opt}">
              <span class="opt-key">${keys[idx] || (idx + 1)}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">4-Chunk Sentence Builder &amp; Grammar Traps</h2>
          <p class="stage-sub">${subTxt}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-sm ${isOrder ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="mode-order">Sentence Order (Exam D1)</button>
          <button class="ui-btn ui-btn-sm ${!isOrder ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="mode-trap">Grammar Traps (Exam C)</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="build-hear">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Hear Sentence</span>
          </button>
        </div>
      </div>

      <div class="builder-layout">
        <div class="art-frame">
          <div class="art-viewport">
            <div class="art-pedestal"></div>
            <img src="${item.img}" alt="${item.shortLabel}">
          </div>
          <div class="art-caption">${item.examTag}</div>
        </div>

        <div class="builder-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="word-dots">
              ${puzzles.map((p, idx) => {
                const key = state.grade + ':' + state.labMode + ':' + idx;
                return `<button class="word-dot ${idx === state.pzIdx ? 'active' : ''} ${state.solvedPuzzles[key] ? 'solved' : ''}" data-pidx="${idx}">#${idx + 1}</button>`;
              }).join('')}
            </div>
            <button class="ui-btn ui-btn-ghost ui-btn-sm" id="build-reset">${isOrder ? 'Reset Chunks' : 'Try Again'}</button>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `;

    $('mode-order').onclick = () => { state.labMode = 'order'; preparePuzzle(); renderBuild(host); };
    $('mode-trap').onclick = () => { state.labMode = 'trap'; preparePuzzle(); renderBuild(host); };
    $('build-reset').onclick = () => { preparePuzzle(); A.playTap(); renderBuild(host); };
    $('build-hear').onclick = () => A.speakClip(item.clip, item.sentence);
    host.querySelectorAll('[data-pidx]').forEach((b) => {
      b.onclick = () => { state.pzIdx = Number(b.dataset.pidx); preparePuzzle(); renderBuild(host); };
    });

    if (state.labMode === 'order') {
      host.querySelectorAll('.chunk-tile').forEach((btn) => {
        btn.onclick = () => {
          if (nextIdx < 0) return;
          const tile = state.chunkPool.find((c) => c.id === Number(btn.dataset.cid));
          if (!tile || tile.used) return;
          const slot = state.chunkSlots[nextIdx];
          if (tile.text === slot.target) {
            tile.used = true;
            slot.val = slot.target;
            const filledCount = state.chunkSlots.filter((s) => s.val).length;
            A.playTilePop(filledCount);
            const hasMore = state.chunkSlots.some((s) => !s.val);
            renderBuild(host);
            if (!hasMore) {
              state.solvedPuzzles[state.grade + ':order:' + state.pzIdx] = true;
              state.completed.build = true;
              renderStepRail();
              A.playSuccess();
              A.speakClip(item.clip, item.sentence);
              addTeamPts(curTeam().id, 10);
              showToast(`4-Chunk Sentence! +10 ${curTeam().name}`);
              advanceTurn();
              addLantern(4);
              setTimeout(() => {
                if (state.pzIdx < puzzles.length - 1) {
                  state.pzIdx++;
                  preparePuzzle();
                  renderBuild(host);
                }
              }, 1150);
            }
          } else {
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble');
            A.playSoftFail();
          }
        };
      });
    } else {
      host.querySelectorAll('.trap-choice-btn').forEach((btn) => {
        btn.onclick = () => {
          if (state.trapSolved) return;
          if (btn.dataset.topt === item.trapAns) {
            state.trapSolved = true;
            state.solvedPuzzles[state.grade + ':trap:' + state.pzIdx] = true;
            state.completed.build = true;
            renderStepRail();
            renderBuild(host);
            A.playSuccess();
            const spoken = `${item.trapBefore} ${item.trapAns} ${item.trapAfter}`;
            A.speakClip(null, spoken);
            addTeamPts(curTeam().id, 10);
            showToast(`${item.trapAns.toUpperCase()}! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(4);
            setTimeout(() => {
              if (state.pzIdx < puzzles.length - 1) {
                state.pzIdx++;
                preparePuzzle();
                renderBuild(host);
              }
            }, 1150);
          } else {
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble');
            A.playSoftFail();
          }
        };
      });
    }
  }

  /* BLOCK 4: Flagship Real 3D Physics Mini-Game (7 min — Tug of War 3D / Cannon 3D / Sprint Race 3D) */
  function renderGame3D(host) {
    const curG = GAMES_3D.find((x) => x.id === state.game3dId) || GAMES_3D[0];
    const url = `${curG.path}?teams=4&rounds=2&board=1&set=${encodeURIComponent(g().setId)}`;
    state.completed.game3d = true;
    addLantern(16);
    renderStepRail();
    host.innerHTML = `
      <div class="game3d-bar">
        <div style="font-size:14px;font-weight:800;color:#2B1E12">Flagship 3D Make-Up Arena · Question Set: <code>${g().setId}</code></div>
        <div class="game3d-tabs">
          ${GAMES_3D.map((gm) => `
            <button class="ui-btn ui-btn-sm ${gm.id === curG.id ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-g3d="${gm.id}">${gm.label}</button>
          `).join('')}
        </div>
      </div>
      <div class="real-game-frame-wrap">
        <iframe class="real-game-iframe" src="${url}" title="${curG.label}" allow="autoplay; fullscreen"></iframe>
      </div>
    `;
    host.querySelectorAll('[data-g3d]').forEach((b) => {
      b.onclick = () => { state.game3dId = b.dataset.g3d; renderGame3D(host); };
    });
  }

  /* BLOCK 5: Physical 4-Child Jumbo Card Line-Up + Flags Walk + Mini-Whiteboard Race (5 min) */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx] || list[0];
    const puzzles = g().puzzles;
    if (!state.hoCards || state.hoCards.length !== item.mixedCards.length) {
      state.hoCards = item.mixedCards.slice();
      state.hoPick = -1;
    }
    const targetOrder = item.orderedCards || item.mixedCards;
    const allSolved = state.hoCards.every((w, i) => w === targetOrder[i]);

    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Living Sentence Line-Up &amp; Flags Walk</h2>
          <p class="stage-sub">Round ${state.hoIdx + 1} of ${list.length} · ${item.modeLabel} · Tap 2 cards to swap!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="badge-pill">${g().bookBadge}</span>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ho-timer">${state.hoSec}s Timer</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">Reveal Order</button>
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-next">${state.hoIdx < list.length - 1 ? 'Next Round' : 'Speaking →'}</button>
        </div>
      </div>
      <div class="lineup-stage">
        ${state.hoCards.map((w, idx) => {
          const ok = allSolved || state.hoRevealed;
          return `
            <button type="button" class="jumbo-person-card ${state.hoPick === idx ? 'picked' : ''} ${ok ? 'in-order' : ''}" data-jidx="${idx}">
              <span class="jumbo-badge">${ok ? `Position ${idx + 1} ✓` : `Volunteer ${idx + 1}`}</span>
              <div class="jumbo-word">${w}</div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="reveal-box ${state.hoRevealed || allSolved ? 'show' : ''}" id="ho-answer">${item.answer}</div>
      <div class="tpr-banner"><b>Off-Screen Movement &amp; Whiteboards:</b> ${item.tpr}</div>
      <div class="mini-gallery">
        ${puzzles.map((p) => `
          <button class="mini-word-card" data-clip="${p.clip}" data-sent="${p.sentence}">
            <img src="${p.img}" alt="${p.shortLabel}">
            <span>${p.shortLabel}</span>
          </button>
        `).join('')}
      </div>
    `;
    host.querySelectorAll('[data-jidx]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.jidx);
        if (state.hoPick < 0) {
          state.hoPick = idx;
          A.playTap();
          renderHandsOn(host);
        } else if (state.hoPick === idx) {
          state.hoPick = -1;
          A.playTap();
          renderHandsOn(host);
        } else {
          const tmp = state.hoCards[state.hoPick];
          state.hoCards[state.hoPick] = state.hoCards[idx];
          state.hoCards[idx] = tmp;
          state.hoPick = -1;
          A.playTilePop(2);
          if (state.hoCards.every((w, i) => w === targetOrder[i])) {
            state.hoRevealed = true;
            state.completed.handson = true;
            A.playSuccess();
            A.speakClip(null, item.answer);
            addTeamPts(curTeam().id, 10);
            showToast(`Line-Up Solved! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(10);
            renderStepRail();
          }
          renderHandsOn(host);
        }
      };
    });
    $('ho-timer').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; return; }
      state.hoSec = 60;
      state.hoTimer = setInterval(() => {
        state.hoSec--;
        if ($('ho-timer')) $('ho-timer').textContent = `${state.hoSec}s`;
        if (state.hoSec <= 0) { clearInterval(state.hoTimer); state.hoTimer = null; A.playBell(); }
      }, 1000);
    };
    $('ho-rev').onclick = () => {
      state.hoRevealed = true;
      state.hoCards = targetOrder.slice();
      state.hoPick = -1;
      state.completed.handson = true;
      A.playSuccess();
      A.speakClip(null, item.answer);
      addLantern(10);
      renderStepRail();
      renderHandsOn(host);
    };
    $('ho-next').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
      if (state.hoIdx < list.length - 1) {
        state.hoIdx++; state.hoSec = 60; state.hoRevealed = false; state.hoCards = []; state.hoPick = -1; renderHandsOn(host);
      } else {
        state.completed.handson = true; renderStepRail(); goStep(5);
      }
    };
    host.querySelectorAll('.mini-word-card').forEach((b) => {
      b.onclick = () => A.speakClip(b.dataset.clip, b.dataset.sent);
    });
  }

  /* BLOCK 6: Speaking Showdown + 4-Team Monster Cheer Stage (4 min) */
  function renderSpeak(host) {
    const lines = g().speaking;
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">3-Sentence Past-Tense Speaking Showdown</h2>
          <p class="stage-sub">Tap a line to hear the model voice, then tap each Team Monster when their team reads aloud!</p>
        </div>
        <span class="badge-pill">4 min · 3-Sentence Ceiling</span>
      </div>
      <div class="karaoke-list">
        ${lines.map((ln, idx) => `
          <div class="karaoke-line ${idx === state.litLine ? 'lit' : ''}" data-lidx="${idx}">
            <span>${idx + 1}. ${ln.text}</span>
            <button class="ui-btn ui-btn-teal ui-btn-sm" data-hear="${idx}">
              <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>Model Voice</span>
            </button>
          </div>
        `).join('')}
      </div>
      <div class="monster-cheer-row">
        ${D.teams.map((t) => `
          <button class="monster-cheer-btn team-${t.id}" data-cheer="${t.id}" data-tname="${t.name}">
            <span class="monster-cheer-stage">
              <span class="monster-cheer-disc"></span>
              <img src="${t.mascot}" alt="${t.name}">
            </span>
            <div>
              <b>${t.name} Spoke!</b>
              <small>+15 Pts &amp; Charge Lantern</small>
            </div>
          </button>
        `).join('')}
      </div>
    `;
    host.querySelectorAll('.karaoke-line').forEach((row) => {
      row.onclick = () => {
        const idx = Number(row.dataset.lidx);
        state.litLine = idx;
        A.speakClip(lines[idx].clip, lines[idx].text);
        renderSpeak(host);
      };
    });
    host.querySelectorAll('[data-cheer]').forEach((btn) => {
      btn.onclick = () => {
        state.completed.speak = true;
        renderStepRail();
        addTeamPts(btn.dataset.cheer, 15);
        addLantern(8);
        A.playSuccess();
        showToast(`${btn.dataset.tname} Cheered! +15`);
      };
    });
  }

  /* BLOCK 7: 5-Minute Exit Sentence + Quiet Word Bank + Writing XP + Exit Slip */
  function renderExit(host) {
    const ex = g().exit;
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">5-Minute Exit Sentence</h2>
          <p class="stage-sub">Write 1 complete past-tense or "so" sentence in your notebook or Exit Slip to earn Writing XP.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">Award Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">Printable Exit Slip</a>
        </div>
      </div>
      <div class="exit-board">
        <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;color:#6C5844;text-transform:uppercase">Starter on the Board</div>
        <div class="exit-starter">${ex.starter}</div>
        ${state.wordBankOn ? `
          <div class="word-bank-box">${ex.wordBank.map((w) => `<button class="wb-pill" data-wb="${w}">${w}</button>`).join('')}</div>
        ` : ''}
        <div class="checklist-row">
          <button type="button" class="check-pill ${state.checks.cap ? 'checked' : ''}" data-chk="cap">${state.checks.cap ? '✓ ' : ''}Capital letter</button>
          <button type="button" class="check-pill ${state.checks.sp ? 'checked' : ''}" data-chk="sp">${state.checks.sp ? '✓ ' : ''}Finger spaces</button>
          <button type="button" class="check-pill ${state.checks.dot ? 'checked' : ''}" data-chk="dot">${state.checks.dot ? '✓ ' : ''}Full stop ( . )</button>
        </div>
        <div class="bonus-card">${ex.bonus}</div>
        <div style="margin-top:10px;font-size:14.5px;font-weight:700;color:#0D5456"><b>Lantern Floor Homework:</b> ${ex.lanternFloorNote}</div>
      </div>
    `;
    $('ex-wb').onclick = () => { state.wordBankOn = !state.wordBankOn; renderExit(host); };
    host.querySelectorAll('[data-chk]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.chk;
        state.checks[k] = !state.checks[k];
        A.playTap();
        renderExit(host);
      };
    });
    $('ex-xp').onclick = () => {
      A.playFanfare();
      addLantern(100);
      D.teams.forEach((t) => addTeamPts(t.id, 10));
      showToast('+10 Writing XP Celebration!');
      try {
        const hostWin = (window.opener && !window.opener.closed) ? window.opener : (window.parent !== window ? window.parent : null);
        if (hostWin && hostWin.ClassBoard && typeof hostWin.ClassBoard.setWhy === 'function') {
          hostWin.ClassBoard.setWhy('writing');
        }
      } catch (_) {}
    };
    host.querySelectorAll('[data-wb]').forEach((b) => {
      b.onclick = () => A.speakClip(null, b.dataset.wb);
    });
    state.completed.exit = true;
    renderStepRail();
  }

  function renderGuideDrawer(blk) {
    const tg = D.teacherGuide;
    $('guide-body').innerHTML = `
      <div class="guide-box" style="background:#EDF9F9;border-color:rgba(23,126,126,0.3)">
        <h4>Current Block (${blk.title} · ${blk.mins} min)</h4>
        <p><b>${tg.scripts[blk.id] || ''}</b></p>
      </div>
      <div class="guide-box">
        <h4>Prep &amp; Materials (2-Min Check)</h4>
        <ul>${tg.prep.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <div class="guide-box">
        <h4>3-Profile Support Tips (Zero Public Blame)</h4>
        <ul>${tg.profiles.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <div class="guide-box">
        <h4>Principal Word &amp; PDF Lesson Plan</h4>
        <p>Saved in <code>lesson-plans/Season2-Week1-Makeup2-Sentence-Grammar-Rescue-Guide.docx</code> &amp; <code>.pdf</code>.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">Exit Slips (4/A4)</a>
          <a class="ui-btn ui-btn-ghost ui-btn-sm" href="worksheet.html?grade=${state.grade}" target="_blank" rel="noopener">Make-Up Worksheet</a>
        </div>
      </div>
    `;
  }

  function init() {
    document.querySelectorAll('.grade-btn').forEach((btn) => {
      btn.onclick = () => {
        state.grade = btn.dataset.grade;
        state.qwIdx = 0; state.storyBeat = 0; state.pzIdx = 0; state.hoIdx = 0; state.hoCards = []; state.hoPick = -1; state.hoRevealed = false; state.litLine = 0;
        preparePuzzle();
        renderHeader();
        goStep(state.stepIdx);
      };
    });
    $('btn-music').onclick = () => { const on = A.toggleMusic(); $('btn-music').classList.toggle('is-on', on); };
    let lessonSecs = 35 * 60, lessonInt = null;
    $('btn-timer').onclick = () => {
      const lbl = $('timer-label');
      if (lessonInt) { clearInterval(lessonInt); lessonInt = null; $('btn-timer').classList.remove('is-on'); return; }
      $('btn-timer').classList.add('is-on');
      lessonInt = setInterval(() => {
        lessonSecs = Math.max(0, lessonSecs - 1);
        if (lbl) lbl.textContent = String(Math.floor(lessonSecs / 60)).padStart(2, '0') + ':' + String(lessonSecs % 60).padStart(2, '0');
        if (lessonSecs === 0) { clearInterval(lessonInt); lessonInt = null; $('btn-timer').classList.remove('is-on'); A.playBell(); }
      }, 1000);
    };
    $('sfx-bell').onclick = () => A.playBell();
    $('sfx-clap').onclick = () => A.playApplause();
    $('sfx-fanfare').onclick = () => A.playFanfare();
    $('btn-full').onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    };
    $('btn-guide').onclick = () => $('drawer-backdrop').classList.add('open');
    $('close-guide').onclick = () => $('drawer-backdrop').classList.remove('open');
    $('drawer-backdrop').onclick = (e) => { if (e.target === $('drawer-backdrop')) $('drawer-backdrop').classList.remove('open'); };
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => {
      if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1);
      else { A.playFanfare(); addLantern(100); showToast('Make-Up Mission 2 Complete!'); }
    };

    const qg = new URLSearchParams(location.search).get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';

    preparePuzzle();
    renderHeader();
    renderTeams();
    goStep(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
