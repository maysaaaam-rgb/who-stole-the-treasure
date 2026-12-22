/* Season 2 Make-Up Mission 3 Controller — Speaking-First 35-Min Smartboard Lesson
   7 Blocks = 35 Minutes Exact (5 + 3 + 8 + 5 + 5 + 5 + 4 = 35m).
   ZERO premature auto-advance (teacher controls every "Next →");
   1-line Teacher/Class Action Bar on every block; 3-Stage Speaking Ladder;
   Live 1 vs 1 Speaking Battle; Fullscreen-Ready 3D Arena; 4-Team Monster scores. */
(function () {
  'use strict';
  const D = window.MAKEUP3_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'hook',     title: 'Theatre Hook',    mins: 5, type: 'story' },
    { id: 'qw',       title: 'Q-Words',         mins: 3, type: 'story' },
    { id: 'storylab', title: 'Detective Board', mins: 8, type: 'story' },
    { id: 'battle',   title: 'Speaking Battle', mins: 5, type: 'story' },
    { id: 'game3d',   title: '2D & 3D Arena',   mins: 5, type: 'game3d' },
    { id: 'handson',  title: '3-Finger Strip',  mins: 5, type: 'story' },
    { id: 'exit',     title: 'Exit Story',      mins: 4, type: 'story' }
  ];

  const GAMES_3D = [
    { id: 'race',    label: 'Sprint Race 3D', path: '../games/race3d/index.html' },
    { id: 'board',   label: 'Park Board 3D',  path: '../games/board3d/index.html' },
    { id: 'penalty', label: 'Penalty 3D',     path: '../games/penalty3d/index.html' }
  ];

  const YOUTUBE_STORIES = {
    g3: { id: 'I8V0Y5GAcY8', title: 'Grade 3 · Ancient Egypt Mystery Story Video' },
    g4: { id: 'mL4M87esfhk', title: 'Grade 4 · Wonderland Mystery Story Video' }
  };

  const state = {
    grade: 'g3',
    stepIdx: 0,
    completed: {},
    lanternPct: 14,
    turnIdx: 0,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },

    /* Block 1: Story Hook (Zero Autoplay) */
    spokenContrasts: {},
    activeChant: 0,

    /* Block 2: Question Words Sprint (Teacher-Paced) */
    qwIdx: 0,
    qwSolved: false,
    qwWrong: {},

    /* Block 3: 3-Point Q&A, Detective Wheel & 3-Finger Picture Story + 3-Stage Speaking Ladder */
    labMode: 'wheel', // 'wheel' | 'd2' | 'partf'
    wheelDeg: 0,
    wheelIdx: [0, 1, 2],
    d2Idx: 0,
    d2Solved: false,
    d2Wrong: {},
    solvedD2: {},
    fingerIdx: 0,
    fingerDone: [false, false, false],
    fingerWrong: {},
    ladderStage: 0, // 0 Whole Class | 1 Pair Speak | 2 Solo / 1v1

    /* Block 4: Live 1 vs 1 Speaking Battle */
    battleView: 'studio', // 'studio' | 'classic'
    battleIdx: 0,
    battleRevealed: false,
    battleHintOn: false,
    battleAwarded: false,

    /* Block 5: 2D Clue Spinner + 3D Arena */
    arenaMode: 'arcade2d',
    nativeSpinIdx: 0,
    game3dId: 'race',

    /* Block 6: 3-Finger Story Strips & Author's Star Chair */
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoShown: [true, false, false],

    /* Block 7: 3-Sentence Exit Story Strip */
    wordBankOn: true,
    exitSlot: 0,
    exitFilled: ['', '', ''],
    checks: { cap: false, sp: false, dot: false }
  };

  const $ = (id) => document.getElementById(id);
  const g = () => D.grades[state.grade] || D.grades.g3;
  const curTeam = () => D.teams[state.turnIdx % D.teams.length];
  const speakingModeFor = (idx) => D.speakingModes[idx % D.speakingModes.length];

  function actionBarHtml(teacherCue, classCue) {
    return `
      <div class="action-bar" role="note" aria-label="Teacher and Class Micro-Cue">
        <span class="cue-pill cue-teacher"><span class="cue-tag">👩‍🏫 Teacher:</span><span>${teacherCue}</span></span>
        <span class="action-arrow">→</span>
        <span class="cue-pill cue-class"><span class="cue-tag">🧒 Class:</span><span>${classCue}</span></span>
      </div>
    `;
  }

  function triggerSparkle(el) {
    const host = el || $('stage-card');
    if (!host) return;
    host.classList.remove('celebrate-bounce');
    void host.offsetWidth;
    host.classList.add('celebrate-bounce');
    const rect = host.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + Math.min(rect.height * 0.35, 160);
    const stars = ['✨', '⭐', '🌟', '🎉', '✨', '⭐'];
    stars.forEach((sym, i) => {
      const sp = document.createElement('span');
      sp.className = 'sparkle-burst';
      sp.textContent = sym;
      const angle = (Math.PI * 2 * i) / stars.length + (Math.random() * 0.35);
      const dist = 48 + Math.random() * 44;
      sp.style.left = `${cx}px`;
      sp.style.top = `${cy}px`;
      sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 18)}px`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 820);
    });
  }

  function openYouTubeModal() {
    const yt = YOUTUBE_STORIES[state.grade] || YOUTUBE_STORIES.g3;
    const backdrop = $('video-modal-backdrop');
    const stage = $('video-modal-stage');
    const title = $('video-modal-title');
    const ytLink = $('video-modal-yt-link');
    if (!backdrop || !stage) return;
    if (title) title.textContent = yt.title;
    if (ytLink) {
      ytLink.href = `https://www.youtube.com/watch?v=${yt.id}`;
      ytLink.style.display = 'inline-flex';
    }
    stage.innerHTML = `<iframe src="https://www.youtube.com/embed/${yt.id}?rel=0&modestbranding=1" title="${yt.title}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    A.playTap();
  }

  function openVideoModal() {
    const gr = g();
    const backdrop = $('video-modal-backdrop');
    const stage = $('video-modal-stage');
    const title = $('video-modal-title');
    const ytLink = $('video-modal-yt-link');
    if (!backdrop || !stage || !gr.videoClip) return;
    if (title) title.textContent = gr.videoTitle || 'Season 2 · Lantern Island Story Clip';
    if (ytLink) ytLink.style.display = 'none';
    stage.innerHTML = `<video id="story-clip-video" controls playsinline preload="none" src="${gr.videoClip}"></video>`;
    const vid = $('story-clip-video');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    A.playTap();
    if (vid) vid.play().catch(() => {});
  }

  function closeVideoModal() {
    const backdrop = $('video-modal-backdrop');
    const stage = $('video-modal-stage');
    const vid = $('story-clip-video');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (vid) {
      try { vid.pause(); } catch (_) {}
      vid.removeAttribute('src');
      vid.load();
    }
    if (stage) stage.innerHTML = '';
  }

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
    t._tid = setTimeout(() => t.classList.remove('show'), 1450);
  }

  function addLantern(delta) {
    state.lanternPct = Math.min(100, (state.lanternPct || 0) + (delta || 0));
    if ($('lantern-fill')) $('lantern-fill').style.width = state.lanternPct + '%';
    if ($('lantern-pct')) $('lantern-pct').textContent = state.lanternPct + '%';
  }

  function addTeamPts(teamId, pts) {
    state.scores[teamId] = (state.scores[teamId] || 0) + (pts || 0);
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
      <button class="step-pill ${i === state.stepIdx ? 'active' : ''} ${state.completed[s.id] ? 'done' : ''}" data-step="${i}" title="Block ${i + 1}: ${s.title} (${s.mins}m)">
        <span class="step-num">${i + 1}</span>
        <span class="step-lbl">${s.title}</span>
        <span class="step-min">${s.mins}m</span>
      </button>
    `).join('') + `<span class="step-total-pill" title="35-Min Flow: 5m · 3m · 8m · 5m · 5m · 5m · 4m = 35m">=35m</span>`;
    rail.querySelectorAll('.step-pill').forEach((btn) => {
      btn.onclick = () => goStep(Number(btn.dataset.step));
    });
  }

  function renderTeams() {
    const activeId = curTeam().id;
    $('team-strip').innerHTML = D.teams.map((t, idx) => `
      <div class="team-card ${t.id === activeId ? 'is-turn' : ''}" data-team="${t.id}" data-tidx="${idx}" title="Tap to set active team turn">
        <img class="team-mascot" src="${t.mascot}" alt="${t.name}" loading="lazy" decoding="async">
        <span class="team-name">${t.name}</span>
        <span class="team-pts">${state.scores[t.id] || 0}</span>
        <button class="team-plus" data-plus="${t.id}" title="Award +5 team points">+5</button>
      </div>
    `).join('') + `<div class="reward-strip-pill" title="${D.rewardReminder}">${D.rewardShort}</div>`;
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

  function stopHandsOnTimer() {
    if (state.hoTimer) {
      clearInterval(state.hoTimer);
      state.hoTimer = null;
    }
  }

  function goStep(idx) {
    stopHandsOnTimer();
    state.stepIdx = Math.max(0, Math.min(BLOCKS.length - 1, idx));
    const blk = BLOCKS[state.stepIdx];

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
    if (blk.id === 'hook') renderHook(host);
    else if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'storylab') renderStoryLab(host);
    else if (blk.id === 'battle') renderBattle(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  /* =========================================================
     BLOCK 1: STORYBOOK "STEAL FROM THE QUESTION!" SPEAKING HOOK (5 min)
     Zero Veo autoplay! Optional Story Clip modal on click only.
     ========================================================= */
  function renderHook(host) {
    const gr = g();
    const hk = gr.hook;
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Contrast Cards &amp; TPR Chants → tap +10 Cheer!',
        'Stand up, act out the trick, &amp; shout the 3-point sentences loud!'
      )}
      <div class="objectives-strip" role="region" aria-label="Today's Objectives and Season 2 Context">
        <div class="obj-left">
          <span class="obj-season-pill">🏝️ ${gr.seasonContext}</span>
          <span class="obj-flow-pill">⏱ 35-Min Flow: 5m · 3m · 8m · 5m · 5m · 5m · 4m</span>
        </div>
        <div class="obj-goals">
          <span class="obj-tag">🎯 Today's Objectives:</span>
          ${(gr.objectives || []).map((o) => `<span class="obj-goal-chip">✓ ${o}</span>`).join('')}
        </div>
      </div>
      <div class="stage-head">
        <div>
          <h2 class="stage-title">${hk.headline}</h2>
          <p class="stage-sub">${gr.label} · Tap &amp; Shout Together! · 5-Min Speaking Warm-Up</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="hook-yt-video">▶ YouTube Story Video</button>
          <button type="button" class="ui-btn ui-btn-blue ui-btn-sm" id="hook-watch-clip">Story Clip</button>
          <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="hook-story-voice">Story Voice</button>
          <button type="button" class="ui-btn ui-btn-green ui-btn-sm" id="hook-class-cheer">+10 Whole Class Spoke!</button>
        </div>
      </div>
      <div class="hook-grid">
        <div class="hook-scene-card card-pop-in">
          <img class="hook-scene-bg" src="${hk.sceneImg}" alt="${gr.worldName}" loading="lazy" decoding="async">
          <div class="hook-scene-scrim"></div>
          <div class="hook-actors">
            <div class="hook-actor-wrap" data-actor="hero" title="Tap to cheer!">
              <img class="hook-actor-img" src="${hk.charImg}" alt="Story Hero" loading="lazy" decoding="async">
            </div>
            <div class="hook-actor-wrap" data-actor="prop" title="Tap to inspect clue!">
              <img class="hook-actor-img prop" src="${hk.propImg}" alt="Story Prop" loading="lazy" decoding="async">
            </div>
          </div>
          <div class="hook-scene-footer">
            <p>${hk.storyPrompt}</p>
          </div>
        </div>
        <div class="hook-right">
          <div class="contrast-board">
            <div class="contrast-head">
              <span>${hk.leftColTitle}</span>
              <span>${hk.rightColTitle}</span>
            </div>
            <div class="contrast-list">
              ${hk.contrasts.map((c, idx) => {
                const key = state.grade + ':' + idx;
                return `
                  <button type="button" class="contrast-row ${state.spokenContrasts[key] ? 'spoken' : ''}" data-cidx="${idx}">
                    <span class="contrast-now">${c.trap}</span>
                    <span class="contrast-arr">→</span>
                    <span class="contrast-past">${c.full}</span>
                    <span class="contrast-spk" aria-hidden="true">🔊</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="chant-strip">
            ${hk.chants.map((ch, idx) => `
              <button type="button" class="chant-card ${idx === state.activeChant ? 'active' : ''}" data-chidx="${idx}">
                <span class="chant-badge">${ch.badge}</span>
                <div class="chant-line">“${ch.line}”</div>
                <div class="chant-tpr">🕺 ${ch.tpr}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    $('hook-yt-video').onclick = () => openYouTubeModal();
    $('hook-watch-clip').onclick = () => openVideoModal();
    $('hook-story-voice').onclick = () => A.speakClip(gr.storyClip, hk.storyPrompt);
    host.querySelectorAll('.hook-actor-wrap').forEach((wrap) => {
      wrap.onclick = () => {
        wrap.classList.remove('actor-hop');
        void wrap.offsetWidth;
        wrap.classList.add('actor-hop');
        A.playTilePop(wrap.dataset.actor === 'hero' ? 2 : 4);
        triggerSparkle(wrap);
        A.speakClip(null, hk.storyPrompt);
      };
    });
    $('hook-class-cheer').onclick = () => {
      state.completed.hook = true;
      A.playSuccess();
      A.playApplause();
      D.teams.forEach((t) => addTeamPts(t.id, 10));
      addLantern(10);
      triggerSparkle($('stage-card'));
      renderStepRail();
      showToast('Whole Class Spoke! +10 All Teams!');
    };
    host.querySelectorAll('[data-cidx]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.cidx);
        const item = hk.contrasts[idx];
        state.spokenContrasts[state.grade + ':' + idx] = true;
        state.completed.hook = true;
        A.playTilePop(idx);
        A.speakClip(null, item.speak);
        addLantern(2);
        renderStepRail();
        renderHook(host);
      };
    });
    host.querySelectorAll('[data-chidx]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.chidx);
        state.activeChant = idx;
        state.completed.hook = true;
        A.playTap();
        A.speakClip(null, hk.chants[idx].line);
        renderStepRail();
        renderHook(host);
      };
    });
  }

  /* =========================================================
     BLOCK 2: QUESTION WORDS & 3-POINT RULE SPRINT (3 min)
     Teacher controls every Next → tap (ZERO auto-advance!)
     ========================================================= */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    const isLast = state.qwIdx >= items.length - 1;
    const mode = speakingModeFor(state.qwIdx);
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Listen → call active team to tap the answer → tap Next →',
        'Spot the 3-point rule, tap, &amp; repeat the full sentence together!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words &amp; 3-Point Rule Sprint</h2>
          <p class="stage-sub">${g().label} · <b>${curTeam().name}’s Turn</b> · Question ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">🔊 Listen</button>
          <span class="badge-pill">3 min · Teacher-Paced</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Win All 3 Points!</span>
          <div class="qw-big">${item.q}</div>
          <div class="qw-clue">“${item.clue}”</div>
        </div>
        <div class="qw-choices">
          ${item.options.map((opt) => {
            const isRight = state.qwSolved && opt === item.answer;
            const isWrong = !!state.qwWrong[opt];
            return `<button type="button" class="choice-card ${isRight ? 'correct' : ''} ${isWrong ? 'dimmed' : ''}" data-opt="${opt}">${opt}</button>`;
          }).join('')}
        </div>
      </div>
      ${state.qwSolved ? `
        <div class="speak-next-bar">
          <div>
            <span class="speaking-mode-chip">${mode.icon} ${mode.label}</span>
            <span style="margin-left:8px;font-weight:900;color:#126946">✓ ${item.answer}</span>
          </div>
          <button type="button" class="ui-btn ui-btn-green ui-btn-sm" id="qw-next-btn">${isLast ? 'Go to 3-Pt & Story Lab →' : 'Next Question →'}</button>
        </div>
      ` : ''}
    `;

    $('qw-hear').onclick = () => A.speakClip(item.clip, item.q + ' ' + item.clue);
    host.querySelectorAll('.choice-card').forEach((btn) => {
      btn.onclick = () => {
        if (state.qwSolved) return;
        const opt = btn.dataset.opt;
        if (opt === item.answer) {
          state.qwSolved = true;
          state.completed.qw = true;
          A.playSuccess();
          A.speakClip(null, item.answer);
          addTeamPts(curTeam().id, 5);
          triggerSparkle(btn);
          advanceTurn();
          addLantern(4);
          renderStepRail();
          renderQW(host);
        } else {
          state.qwWrong[opt] = true;
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble', 'dimmed');
          A.playSoftFail();
          A.speakClip('nice_try', 'Good try! Look for the full 3-point sentence.');
        }
      };
    });
    if ($('qw-next-btn')) {
      $('qw-next-btn').onclick = () => {
        A.playTap();
        if (!isLast) {
          state.qwIdx++;
          state.qwSolved = false;
          state.qwWrong = {};
          renderQW(host);
        } else {
          state.completed.qw = true;
          renderStepRail();
          goStep(2);
        }
      };
    }
  }

  /* =========================================================
     BLOCK 3: 3-POINT Q&A & 3-FINGER PICTURE STORY LAB (8 min)
     Includes 3-Stage Speaking Ladder & ZERO premature auto-advance!
     ========================================================= */
  function renderStoryLab(host) {
    const isWheel = state.labMode === 'wheel';
    const isD2 = state.labMode === 'd2';
    const keys = ['A', 'B', 'C'];

    if (isWheel) {
      const gradeNum = state.grade === 'g4' ? '4' : '3';
      const wheelUrl = `../games/arcade2d/clue-spinner.html?grade=${gradeNum}&v=20261209studio1`;

      host.innerHTML = `
        <div class="stage-head">
          <div>
            <h2 class="stage-title">Detective Story Wheel · Living Lantern Theatre</h2>
            <p class="stage-sub"><b>${curTeam().name}’s Turn</b> · Spin for 3 Living Story Pedestals → Speak your 3-Finger Story!</p>
          </div>
          <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
            <button type="button" class="ui-btn ui-btn-sm ui-btn-pink" id="mode-wheel">Detective Wheel</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-d2">3-Point Q&amp;A</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-partf">3-Finger Story</button>
            <a class="ui-btn ui-btn-coral ui-btn-sm" href="${wheelUrl}" target="_blank" rel="noopener">⛶ Open Full Screen</a>
          </div>
        </div>
        <div class="studio-embed-wrap">
          <iframe class="studio-embed-iframe" src="${wheelUrl}" title="Detective Story Wheel · Lantern Theatre" allow="autoplay; fullscreen" allowfullscreen></iframe>
        </div>
      `;

      state.completed.storylab = true;
      renderStepRail();
      $('mode-wheel').onclick = () => { state.labMode = 'wheel'; renderStoryLab(host); };
      $('mode-d2').onclick = () => { state.labMode = 'd2'; A.playTap(); renderStoryLab(host); };
      $('mode-partf').onclick = () => { state.labMode = 'partf'; state.ladderStage = 0; A.playTap(); renderStoryLab(host); };
      return;
    }

    if (isD2) {
      const list = g().d2Questions;
      const item = list[state.d2Idx] || list[0];
      const isLast = state.d2Idx >= list.length - 1;
      const ladderText = state.ladderStage === 0
        ? (state.d2Solved ? `“${item.answer}”` : 'Tap the 3-Point Full Sentence above first, then shout it together!')
        : state.ladderStage === 1
          ? item.pairPrompt
          : item.soloChallenge;

      host.innerHTML = `
        ${actionBarHtml(
          'Let team pick 3-Pt Answer → climb Speaking Ladder (1→2→3) → tap Next →',
          'Steal the gold words, pick the full sentence, &amp; speak at every stage!'
        )}
        <div class="stage-head">
          <div>
            <h2 class="stage-title">3-Point Answer Lab &amp; 3-Finger Picture Story</h2>
            <p class="stage-sub">Question ${state.d2Idx + 1} of ${list.length} · <b>${curTeam().name}’s Turn</b> · 1 Word = 1 Pt · Full Sentence = 3 Pts!</p>
          </div>
          <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-wheel">🎡 Detective Wheel</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-teal" id="mode-d2">3-Point Q&amp;A</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-partf">3-Finger Story</button>
            <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="lab-hear">🔊 Hear 3-Pt Answer</button>
          </div>
        </div>
        <div class="storylab-layout">
          <div class="art-frame card-pop-in">
            <div class="art-viewport">
              <div class="art-pedestal"></div>
              <img src="${item.img}" alt="${item.shortLabel}" loading="lazy" decoding="async">
            </div>
            <div class="art-caption">${item.examTag}</div>
          </div>
          <div class="lab-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="word-dots">
                ${list.map((_, idx) => {
                  const sk = state.grade + ':' + idx;
                  return `<button type="button" class="word-dot ${idx === state.d2Idx ? 'active' : ''} ${state.solvedD2[sk] ? 'solved' : ''}" data-qidx="${idx}">Q${idx + 1}</button>`;
                }).join('')}
              </div>
              <span class="badge-pill">Teacher-Paced · Zero Auto-Skip</span>
            </div>
            <div class="steal-question-box">
              <div class="steal-q-text">${item.qHtml}</div>
              <div class="steal-tip">${item.tip}</div>
            </div>
            <div class="d2-options-col">
              ${item.options.map((opt, idx) => {
                const isRight = state.d2Solved && opt.text === item.answer;
                const isWrong = !!state.d2Wrong[opt.text];
                return `
                  <button type="button" class="d2-opt-btn ${isRight ? 'correct' : ''} ${isWrong ? 'dimmed' : ''}" data-dopt="${opt.text}">
                    <span style="display:inline-flex;align-items:center;gap:10px">
                      <span class="opt-key">${keys[idx]}</span>
                      <span>${opt.text}</span>
                    </span>
                    <span class="pts-tag">${state.d2Solved || isWrong ? opt.tag : 'Tap to Choose'}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- 3-Stage Speaking Ladder (Teacher controls pace!) -->
            <div class="speaking-ladder">
              <div class="ladder-tabs" role="tablist">
                <button type="button" class="ladder-tab ${state.ladderStage === 0 ? 'active' : ''}" data-stage="0">1. Whole Class</button>
                <button type="button" class="ladder-tab ${state.ladderStage === 1 ? 'active' : ''}" data-stage="1">2. Pair Speak</button>
                <button type="button" class="ladder-tab ${state.ladderStage === 2 ? 'active' : ''}" data-stage="2">3. Solo / 1v1</button>
              </div>
              <div class="ladder-frame">${ladderText}</div>
              <div class="ladder-actions">
                <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="ladder-hear">🔊 Hear Model</button>
                <button type="button" class="ui-btn ui-btn-pink ui-btn-sm" id="ladder-award">🏆 +10 ${curTeam().name}</button>
                <button type="button" class="ui-btn ${state.d2Solved ? 'ui-btn-green' : 'ui-btn-gold'} ui-btn-sm" id="lab-next-btn">
                  ${!isLast ? 'Next Question →' : 'Switch to 3-Finger Story →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      if ($('mode-wheel')) $('mode-wheel').onclick = () => { state.labMode = 'wheel'; renderStoryLab(host); };
      $('mode-d2').onclick = () => { state.labMode = 'd2'; renderStoryLab(host); };
      $('mode-partf').onclick = () => { state.labMode = 'partf'; state.ladderStage = 0; renderStoryLab(host); };
      $('lab-hear').onclick = () => A.speakClip(item.clip, item.answer);
      $('ladder-hear').onclick = () => A.speakClip(item.clip, item.answer);
      $('ladder-award').onclick = () => {
        A.playSuccess();
        addTeamPts(curTeam().id, 10);
        addLantern(4);
        triggerSparkle($('stage-card'));
        showToast(`3-Stage Speaking Bonus! +10 ${curTeam().name}`);
        advanceTurn();
        renderStoryLab(host);
      };
      host.querySelectorAll('[data-stage]').forEach((b) => {
        b.onclick = () => {
          state.ladderStage = Number(b.dataset.stage);
          A.playTap();
          renderStoryLab(host);
        };
      });
      $('lab-next-btn').onclick = () => {
        A.playTap();
        state.ladderStage = 0;
        if (!isLast) {
          state.d2Idx++;
          state.d2Solved = false;
          state.d2Wrong = {};
          renderStoryLab(host);
        } else {
          state.labMode = 'partf';
          renderStoryLab(host);
        }
      };
      host.querySelectorAll('[data-qidx]').forEach((b) => {
        b.onclick = () => {
          state.d2Idx = Number(b.dataset.qidx);
          state.d2Solved = false;
          state.d2Wrong = {};
          state.ladderStage = 0;
          renderStoryLab(host);
        };
      });
      host.querySelectorAll('.d2-opt-btn').forEach((btn) => {
        btn.onclick = () => {
          if (state.d2Solved) return;
          const opt = btn.dataset.dopt;
          if (opt === item.answer) {
            state.d2Solved = true;
            state.solvedD2[state.grade + ':' + state.d2Idx] = true;
            state.completed.storylab = true;
            renderStepRail();
            A.playSuccess();
            A.speakClip(item.clip, item.answer);
            triggerSparkle(btn);
            addTeamPts(curTeam().id, 10);
            showToast(`3-Point Full Sentence! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(4);
            renderStoryLab(host);
          } else {
            state.d2Wrong[opt] = true;
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble', 'dimmed');
            A.playSoftFail();
          }
        };
      });
    } else {
      const ps = g().pictureStory;
      const step = ps.steps[state.fingerIdx] || ps.steps[0];
      const isLast = state.fingerIdx >= ps.steps.length - 1;
      const isFingerSolved = !!state.fingerDone[state.fingerIdx];
      const ladderText = state.ladderStage === 0
        ? (isFingerSolved ? `“${step.answer}”` : 'Tap the calm Finger sentence above first, then read it together!')
        : state.ladderStage === 1
          ? step.pairPrompt
          : step.soloChallenge;

      host.innerHTML = `
        ${actionBarHtml(
          'Pick the sentence for each Finger → climb Speaking Ladder → tap Next →',
          'Hold up 1, 2, 3 fingers &amp; speak 1 calm sentence per finger!'
        )}
        <div class="stage-head">
          <div>
            <h2 class="stage-title">${ps.title}</h2>
            <p class="stage-sub">${step.finger} · <b>${curTeam().name}’s Turn</b> · Build 1 calm sentence per finger!</p>
          </div>
          <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-wheel">🎡 Detective Wheel</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-d2">3-Point Q&amp;A</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-teal" id="mode-partf">3-Finger Story</button>
            <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="lab-hear">🔊 Hear Story Line</button>
          </div>
        </div>
        <div class="storylab-layout">
          <div class="art-frame card-pop-in">
            <div class="art-viewport" style="padding:8px">
              <img class="${ps.isScenePhoto ? 'scene-photo' : ''}" src="${ps.img}" alt="${ps.title}" loading="lazy" decoding="async">
            </div>
            <div class="art-caption">${ps.examTag}</div>
          </div>
          <div class="lab-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="word-dots">
                ${ps.steps.map((_, idx) => `
                  <button type="button" class="word-dot ${idx === state.fingerIdx ? 'active' : ''} ${state.fingerDone[idx] ? 'solved' : ''}" data-fidx="${idx}">Finger ${idx + 1}</button>
                `).join('')}
              </div>
              <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="reset-story">↺ Reset 3 Fingers</button>
            </div>
            <div class="finger-progress">
              ${ps.steps.map((st, idx) => `
                <div class="finger-slot ${state.fingerDone[idx] ? 'done-f' : (idx === state.fingerIdx ? 'active-f' : '')}">
                  <b>${st.finger}</b>
                  <span>${state.fingerDone[idx] ? st.answer : 'Tap the sentence below...'}</span>
                </div>
              `).join('')}
            </div>
            <div class="d2-options-col">
              ${step.options.map((opt, idx) => {
                const isRight = isFingerSolved && opt === step.answer;
                const isWrong = !!state.fingerWrong[state.fingerIdx + ':' + opt];
                return `
                  <button type="button" class="d2-opt-btn ${isRight ? 'correct' : ''} ${isWrong ? 'dimmed' : ''}" data-fopt="${opt}">
                    <span style="display:inline-flex;align-items:center;gap:10px">
                      <span class="opt-key">${keys[idx]}</span>
                      <span>${opt}</span>
                    </span>
                    <span class="pts-tag">${isRight ? '✓ Added to Story' : 'Tap Sentence'}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- 3-Stage Speaking Ladder -->
            <div class="speaking-ladder">
              <div class="ladder-tabs" role="tablist">
                <button type="button" class="ladder-tab ${state.ladderStage === 0 ? 'active' : ''}" data-stage="0">1. Whole Class</button>
                <button type="button" class="ladder-tab ${state.ladderStage === 1 ? 'active' : ''}" data-stage="1">2. Pair Speak</button>
                <button type="button" class="ladder-tab ${state.ladderStage === 2 ? 'active' : ''}" data-stage="2">3. Solo / 1v1</button>
              </div>
              <div class="ladder-frame">${ladderText}</div>
              <div class="ladder-actions">
                <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="ladder-hear">🔊 Hear Model</button>
                <button type="button" class="ui-btn ui-btn-pink ui-btn-sm" id="ladder-award">🏆 +10 ${curTeam().name}</button>
                <button type="button" class="ui-btn ${isFingerSolved ? 'ui-btn-green' : 'ui-btn-gold'} ui-btn-sm" id="lab-next-finger">
                  ${!isLast ? 'Next Finger →' : 'Go to 1v1 Battle →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      if ($('mode-wheel')) $('mode-wheel').onclick = () => { state.labMode = 'wheel'; renderStoryLab(host); };
      $('mode-d2').onclick = () => { state.labMode = 'd2'; state.ladderStage = 0; renderStoryLab(host); };
      $('mode-partf').onclick = () => { state.labMode = 'partf'; renderStoryLab(host); };
      $('lab-hear').onclick = () => A.speakClip(step.clip, step.answer);
      $('ladder-hear').onclick = () => A.speakClip(step.clip, step.answer);
      $('ladder-award').onclick = () => {
        A.playSuccess();
        addTeamPts(curTeam().id, 10);
        addLantern(4);
        triggerSparkle($('stage-card'));
        showToast(`Story Speaking Bonus! +10 ${curTeam().name}`);
        advanceTurn();
        renderStoryLab(host);
      };
      host.querySelectorAll('[data-stage]').forEach((b) => {
        b.onclick = () => {
          state.ladderStage = Number(b.dataset.stage);
          A.playTap();
          renderStoryLab(host);
        };
      });
      $('reset-story').onclick = () => {
        state.fingerIdx = 0;
        state.fingerDone = [false, false, false];
        state.fingerWrong = {};
        state.ladderStage = 0;
        A.playTap();
        renderStoryLab(host);
      };
      $('lab-next-finger').onclick = () => {
        A.playTap();
        state.ladderStage = 0;
        if (!isLast) {
          state.fingerIdx++;
          renderStoryLab(host);
        } else {
          state.completed.storylab = true;
          renderStepRail();
          goStep(3);
        }
      };
      host.querySelectorAll('[data-fidx]').forEach((b) => {
        b.onclick = () => { state.fingerIdx = Number(b.dataset.fidx); state.ladderStage = 0; renderStoryLab(host); };
      });
      host.querySelectorAll('[data-fopt]').forEach((btn) => {
        btn.onclick = () => {
          if (isFingerSolved) return;
          const opt = btn.dataset.fopt;
          if (opt === step.answer) {
            state.fingerDone[state.fingerIdx] = true;
            state.completed.storylab = true;
            renderStepRail();
            A.playSuccess();
            A.speakClip(step.clip, step.answer);
            triggerSparkle(btn);
            addTeamPts(curTeam().id, 10);
            showToast(`Finger ${state.fingerIdx + 1} Complete! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(5);
            renderStoryLab(host);
          } else {
            state.fingerWrong[state.fingerIdx + ':' + opt] = true;
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble', 'dimmed');
            A.playSoftFail();
          }
        };
      });
    }
  }

  /* =========================================================
     BLOCK 4: LIVE 1 VS 1 SPEAKING BATTLE (5 min)
     Embeds Studio Speaking Battle Arena + 1-Click Full Screen + Classic View toggle!
     ========================================================= */
  function renderBattle(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const battleUrl = `../games/arcade2d/speaking-battle.html?grade=${gradeNum}&v=20261209studio1`;

    if (state.battleView !== 'classic') {
      state.completed.battle = true;
      renderStepRail();
      host.innerHTML = `
        <div class="stage-head">
          <div>
            <h2 class="stage-title">Live Speaking Battle · 1 vs 1 Story Showdown</h2>
            <p class="stage-sub"><b>${curTeam().name}’s Turn</b> · Speak the complete sentence FIRST, then reveal the golden crystal!</p>
          </div>
          <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
            <button type="button" class="ui-btn ui-btn-sm ui-btn-pink" id="battle-view-studio">Studio Arena</button>
            <button type="button" class="ui-btn ui-btn-sm ui-btn-ghost" id="battle-view-classic">Classic Cards</button>
            <a class="ui-btn ui-btn-coral ui-btn-sm" href="${battleUrl}" target="_blank" rel="noopener">⛶ Open Full Screen</a>
          </div>
        </div>
        <div class="studio-embed-wrap">
          <iframe class="studio-embed-iframe" src="${battleUrl}" title="Live Speaking Battle · 1 vs 1 Story Showdown" allow="autoplay; fullscreen" allowfullscreen></iframe>
        </div>
      `;
      $('battle-view-studio').onclick = () => { state.battleView = 'studio'; renderBattle(host); };
      $('battle-view-classic').onclick = () => { state.battleView = 'classic'; A.playTap(); renderBattle(host); };
      return;
    }

    const list = g().speakingBattles;
    const item = list[state.battleIdx] || list[0];
    const isLast = state.battleIdx >= list.length - 1;
    const isPhoto = /\.jpg$/i.test(item.img);
    host.innerHTML = `
      ${actionBarHtml(
        'Pick 2 students (1 vs 1) → wait for speaking → tap Reveal &amp; +10!',
        'Look at the 3D picture &amp; SPEAK the 3-point sentence BEFORE revealing!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Live Speaking Battle · 1 vs 1 Story Showdown</h2>
          <p class="stage-sub">Battle ${state.battleIdx + 1} of ${list.length} · <b>${curTeam().name}’s Turn</b> · Speak first, reveal second!</p>
        </div>
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <button type="button" class="ui-btn ui-btn-sm ui-btn-pink" id="battle-view-studio">Studio Arena</button>
          <a class="ui-btn ui-btn-coral ui-btn-sm" href="${battleUrl}" target="_blank" rel="noopener">⛶ Open Full Screen</a>
          <div class="word-dots">
            ${list.map((_, idx) => `<button type="button" class="word-dot ${idx === state.battleIdx ? 'active' : ''}" data-bidx="${idx}">#${idx + 1}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="battle-layout">
        <div class="art-frame card-pop-in">
          <div class="art-viewport" style="${isPhoto ? 'padding:8px' : ''}">
            ${isPhoto ? '' : '<div class="art-pedestal"></div>'}
            <img class="${isPhoto ? 'scene-photo' : ''}" src="${item.img}" alt="Speaking clue" loading="lazy" decoding="async">
          </div>
          <div class="art-caption">${item.mode}</div>
        </div>

        <div class="battle-panel">
          <div class="battle-top-row">
            <span class="battle-mode-pill">${item.mode}</span>
            <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="battle-hint-btn">${state.battleHintOn ? 'Hide Hint' : '💡 Show Hint'}</button>
          </div>

          <div class="battle-clues-row">
            ${item.clues.map((c) => {
              const isKey = /→|\bSO\b|SAW|WENT|MELTED|PLAYS|HOOP|Finger/i.test(c);
              return `<span class="clue-tile ${isKey ? 'highlight' : ''}">${c}</span>`;
            }).join('')}
          </div>

          ${state.battleHintOn ? `<div class="grammar-clue-pill">💡 ${item.hint}</div>` : ''}

          ${state.battleRevealed ? `
            <div class="battle-answer-box">✅ “${item.answer}”</div>
          ` : `
            <div class="battle-mystery-box">🎤 Speak the 3-point sentence aloud FIRST — then tap Reveal Answer!</div>
          `}

          <div class="battle-controls">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${!state.battleRevealed ? `
                <button type="button" class="ui-btn ui-btn-coral ui-btn-lg" id="battle-reveal-btn">👀 Reveal Answer</button>
              ` : `
                <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="battle-hear-btn">🔊 Hear Model Sentence</button>
                <button type="button" class="ui-btn ui-btn-green ui-btn-sm" id="battle-award-btn" ${state.battleAwarded ? 'disabled' : ''}>${state.battleAwarded ? '✓ +10 Awarded' : `🏆 +10 ${curTeam().name}`}</button>
              `}
            </div>
            <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="battle-next-btn">${isLast ? 'Go to 3D Arena →' : 'Next Battle →'}</button>
          </div>
        </div>
      </div>
    `;

    if ($('battle-view-studio')) {
      $('battle-view-studio').onclick = () => { state.battleView = 'studio'; A.playTap(); renderBattle(host); };
    }
    host.querySelectorAll('[data-bidx]').forEach((b) => {
      b.onclick = () => {
        state.battleIdx = Number(b.dataset.bidx);
        state.battleRevealed = false;
        state.battleHintOn = false;
        state.battleAwarded = false;
        A.playTap();
        renderBattle(host);
      };
    });
    $('battle-hint-btn').onclick = () => {
      state.battleHintOn = !state.battleHintOn;
      A.playTap();
      renderBattle(host);
    };
    if ($('battle-reveal-btn')) {
      $('battle-reveal-btn').onclick = () => {
        state.battleRevealed = true;
        state.completed.battle = true;
        A.playReveal();
        A.speakClip(item.clip, item.answer);
        renderStepRail();
        renderBattle(host);
      };
    }
    if ($('battle-hear-btn')) {
      $('battle-hear-btn').onclick = () => A.speakClip(item.clip, item.answer);
    }
    if ($('battle-award-btn')) {
      $('battle-award-btn').onclick = () => {
        if (state.battleAwarded) return;
        state.battleAwarded = true;
        A.playSuccess();
        addTeamPts(curTeam().id, 10);
        triggerSparkle($('stage-card'));
        showToast(`Speaking Battle Win! +10 ${curTeam().name}`);
        advanceTurn();
        addLantern(6);
        renderBattle(host);
      };
    }
    $('battle-next-btn').onclick = () => {
      A.playTap();
      if (!isLast) {
        state.battleIdx++;
        state.battleRevealed = false;
        state.battleHintOn = false;
        state.battleAwarded = false;
        renderBattle(host);
      } else {
        state.completed.battle = true;
        renderStepRail();
        goStep(4);
      }
    };
  }

  /* =========================================================
     BLOCK 5: 2D DETECTIVE CLUE SPINNER + 3D RACE ARENA (5 min)
     ========================================================= */
  function renderGame3D(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const arcadeUrl = `../games/arcade2d/clue-spinner.html?grade=${gradeNum}&v=20261209studio1`;
    const arcadeFullUrl = `../games/arcade2d/clue-spinner.html?grade=${gradeNum}&v=20261209studio1`;
    const curG = GAMES_3D.find((x) => x.id === state.game3dId) || GAMES_3D[0];
    const url3d = `${curG.path}?teams=4&rounds=2&board=1&set=${encodeURIComponent(g().setId)}`;
    const launchUrl = state.arenaMode === 'game3d' ? url3d : arcadeFullUrl;

    state.completed.game3d = true;
    addLantern(12);
    renderStepRail();

    const qList = g().d2Questions;
    const q = qList[state.nativeSpinIdx % qList.length];

    host.innerHTML = `
      ${actionBarHtml(
        'Play 2D Detective Clue Spinner or switch to 3D Race Arena — Open Full Screen anytime',
        'Spin the clue, shout the 3-point full sentence, &amp; sprint to victory!'
      )}
      <div class="game3d-bar">
        <div class="game3d-tabs">
          <button type="button" class="ui-btn ui-btn-sm ${state.arenaMode === 'arcade2d' ? 'ui-btn-pink' : 'ui-btn-ghost'}" id="tab-arcade2d">🕹️ 2D Clue Spinner</button>
          <button type="button" class="ui-btn ui-btn-sm ${state.arenaMode === 'native2d' ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="tab-native2d">⚡ Quick Native Spinner</button>
          ${GAMES_3D.map((gm) => `
            <button type="button" class="ui-btn ui-btn-sm ${state.arenaMode === 'game3d' && gm.id === curG.id ? 'ui-btn-blue' : 'ui-btn-ghost'}" data-g3d="${gm.id}">${gm.label}</button>
          `).join('')}
          <a class="ui-btn ui-btn-coral ui-btn-sm" href="${launchUrl}" target="_blank" rel="noopener">⛶ Open Full Screen</a>
        </div>
      </div>
      <div class="real-game-frame-wrap" id="arena-host">
        ${state.arenaMode === 'game3d' ? `
          <iframe class="real-game-iframe" src="${url3d}" title="${curG.label}" allow="autoplay; fullscreen" allowfullscreen></iframe>
        ` : state.arenaMode === 'native2d' ? `
          <div class="native-spinner-arena">
            <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:15px">
              <span>🎭 Detective Clue Round ${(state.nativeSpinIdx % qList.length) + 1} of ${qList.length} · ${curTeam().name}’s Turn</span>
              <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="native-spin-next">🎡 Spin Next Clue</button>
            </div>
            <div style="background:rgba(255,253,249,0.96);color:#2B1D40;padding:12px 16px;border-radius:16px;font-size:19px;font-weight:900;text-align:center">
              ${q.qHtml}
            </div>
            <div class="native-clue-grid">
              ${q.options.map((opt) => `
                <button type="button" class="native-clue-btn" data-clue-opt="${opt.text}">${opt.text}</button>
              `).join('')}
            </div>
          </div>
        ` : `
          <iframe class="real-game-iframe" id="arcade2d-iframe" title="2D Detective Clue Spinner" allow="autoplay; fullscreen" allowfullscreen></iframe>
        `}
      </div>
    `;

    $('tab-arcade2d').onclick = () => { state.arenaMode = 'arcade2d'; renderGame3D(host); };
    $('tab-native2d').onclick = () => { state.arenaMode = 'native2d'; A.playTap(); renderGame3D(host); };
    host.querySelectorAll('[data-g3d]').forEach((b) => {
      b.onclick = () => { state.arenaMode = 'game3d'; state.game3dId = b.dataset.g3d; renderGame3D(host); };
    });

    if (state.arenaMode === 'arcade2d') {
      const iframe = $('arcade2d-iframe');
      fetch(arcadeUrl, { method: 'HEAD' }).then((res) => {
        if (res.ok && iframe && document.body.contains(iframe)) {
          iframe.src = arcadeUrl;
        } else if (state.arenaMode === 'arcade2d') {
          state.arenaMode = 'native2d';
          renderGame3D(host);
        }
      }).catch(() => {
        if (state.arenaMode === 'arcade2d') {
          state.arenaMode = 'native2d';
          renderGame3D(host);
        }
      });
    } else if (state.arenaMode === 'native2d') {
      if ($('native-spin-next')) {
        $('native-spin-next').onclick = () => {
          state.nativeSpinIdx = (state.nativeSpinIdx + 1) % qList.length;
          A.playTilePop(2);
          renderGame3D(host);
        };
      }
      host.querySelectorAll('[data-clue-opt]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.clueOpt === q.answer) {
            A.playSuccess();
            A.speakClip(q.clip, q.answer);
            addTeamPts(curTeam().id, 10);
            addLantern(4);
            triggerSparkle(btn);
            showToast(`🎭 3-Point Clue Solved! +10 ${curTeam().name}`);
            advanceTurn();
            state.nativeSpinIdx = (state.nativeSpinIdx + 1) % qList.length;
            renderGame3D(host);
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

  /* =========================================================
     BLOCK 6: 3-FINGER STORY STRIPS & AUTHOR'S STAR CHAIR (5 min)
     Off-screen pair storytelling + 30s/60s timer + 4-Team Monster Cheer!
     ========================================================= */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx] || list[0];
    const isLast = state.hoIdx >= list.length - 1;
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Finger 1-2-3 → start 30s/60s timer → tap each Team Monster to cheer!',
        'Tell the 3-Finger Story in pairs, then perform on the Author’s Star Chair!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">🎤 3-Finger Story Strips &amp; Author’s Star Chair</h2>
          <p class="stage-sub">Story ${state.hoIdx + 1} of ${list.length} · ${item.modeLabel} · Tap each Finger Card to reveal &amp; hear!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">👀 Show All 3 Lines</button>
          <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="ho-next">${isLast ? 'Exit Story →' : 'Next Story →'}</button>
        </div>
      </div>
      <div class="story-strip-grid">
        ${item.lines.map((ln, idx) => {
          const shown = state.hoShown[idx];
          return `
            <button type="button" class="strip-step-card ${shown ? 'shown' : ''}" data-sidx="${idx}">
              <div class="strip-step-q">${ln[0]} ${shown ? '✓' : '· Tap'}</div>
              <div class="strip-step-a">${shown ? ln[1] : 'Say your sentence aloud first, then tap to check!'}</div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="tpr-banner">
        <span><b>🤝 Pair Storytelling &amp; Star Chair:</b> ${item.tpr}</span>
        <div class="strip-timer-inline">
          <span class="strip-clock ${state.hoSec <= 5 ? 'urgent' : ''}" id="ho-clock">${state.hoSec}s</span>
          <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="ho-t30">⏱ 30s</button>
          <button type="button" class="ui-btn ui-btn-blue ui-btn-sm" id="ho-t60">⏱ 60s</button>
          <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-tstop">${state.hoTimer ? '⏸ Pause' : '↺ Reset'}</button>
        </div>
      </div>
      <div class="monster-cheer-row">
        ${D.teams.map((t) => `
          <button type="button" class="monster-cheer-btn team-${t.id}" data-cheer="${t.id}" data-tname="${t.name}">
            <span class="monster-cheer-stage">
              <span class="monster-cheer-disc"></span>
              <img src="${t.mascot}" alt="${t.name}" loading="lazy" decoding="async">
            </span>
            <div>
              <b>${t.name} Spoke!</b>
              <small>+10 Star Chair</small>
            </div>
          </button>
        `).join('')}
      </div>
    `;

    const startStripTimer = (secs) => {
      stopHandsOnTimer();
      state.hoSec = secs;
      A.playTap();
      state.hoTimer = setInterval(() => {
        state.hoSec = Math.max(0, state.hoSec - 1);
        const clk = $('ho-clock');
        if (clk) {
          clk.textContent = `${state.hoSec}s`;
          clk.classList.toggle('urgent', state.hoSec <= 5);
        }
        if (state.hoSec > 0 && state.hoSec <= 5) A.playTick();
        if (state.hoSec <= 0) {
          stopHandsOnTimer();
          A.playBell();
          showToast('Time’s Up! Star Chair Volunteer, Stand Up!');
        }
      }, 1000);
      renderHandsOn(host);
    };

    $('ho-t30').onclick = () => startStripTimer(30);
    $('ho-t60').onclick = () => startStripTimer(60);
    $('ho-tstop').onclick = () => {
      if (state.hoTimer) stopHandsOnTimer();
      else state.hoSec = 60;
      A.playTap();
      renderHandsOn(host);
    };

    host.querySelectorAll('[data-sidx]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.sidx);
        state.hoShown[idx] = true;
        state.completed.handson = true;
        A.playTilePop(idx + 1);
        A.speakClip(null, item.lines[idx][1]);
        addLantern(4);
        renderStepRail();
        renderHandsOn(host);
      };
    });
    $('ho-rev').onclick = () => {
      state.hoShown = [true, true, true];
      state.completed.handson = true;
      A.playSuccess();
      A.speakClip(null, item.lines.map((x) => x[1]).join(' '));
      addLantern(8);
      renderStepRail();
      renderHandsOn(host);
    };
    $('ho-next').onclick = () => {
      stopHandsOnTimer();
      A.playTap();
      if (!isLast) {
        state.hoIdx++;
        state.hoSec = 60;
        state.hoShown = [true, false, false];
        renderHandsOn(host);
      } else {
        state.completed.handson = true;
        renderStepRail();
        goStep(6);
      }
    };
    host.querySelectorAll('[data-cheer]').forEach((btn) => {
      btn.onclick = () => {
        state.completed.handson = true;
        renderStepRail();
        addTeamPts(btn.dataset.cheer, 10);
        addLantern(6);
        A.playSuccess();
        triggerSparkle(btn);
        showToast(`${btn.dataset.tname} Star Chair! +10`);
      };
    });
  }

  /* =========================================================
     BLOCK 7: 4-MINUTE 3-SENTENCE EXIT STORY STRIP & CELEBRATION (4 min)
     ========================================================= */
  function renderExit(host) {
    const ex = g().exit;
    const lines = ex.lines || [
      { tag: 'Finger 1', prefix: 'It is a ', suffix: '.' },
      { tag: 'Finger 2', prefix: 'It was in the ', suffix: '.' },
      { tag: 'Finger 3', prefix: 'Yesterday ', suffix: '!' }
    ];
    const hasFilled = state.exitFilled.some(Boolean);
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Word Bank to preview → check 3 boxes → tap Award +10 Writing XP!',
        'Say your 3-Finger Story to a partner first, then write all 3 lines cleanly!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">✏️ 4-Minute 3-Sentence Exit Story &amp; Celebration</h2>
          <p class="stage-sub">Write 1 calm sentence per finger in your notebook or Story Slip (tap a Word Bank chip to preview &amp; hear!)</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${hasFilled ? `<button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-clr">↺ Clear</button>` : ''}
          <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">🏆 Award +10 Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">🖨 Printable Story Slip</a>
        </div>
      </div>
      <div class="exit-board card-pop-in">
        <div class="season-reward-banner">${D.rewardReminder}</div>
        <div class="exit-fingers-grid">
          ${lines.map((ln, idx) => {
            const val = state.exitFilled[idx];
            return `
              <button type="button" class="exit-finger-row f-${idx + 1} ${state.exitSlot === idx ? 'is-target' : ''} ${val ? 'is-filled' : ''}" data-eslot="${idx}">
                <span class="ef-badge">${ln.tag}</span>
                <span class="ef-line">${ln.prefix}<b class="ef-blank">${val || '_______'}</b>${ln.suffix}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${state.wordBankOn ? `
          <div class="word-bank-box">${ex.wordBank.map((w) => `<button type="button" class="wb-pill ${state.exitFilled.includes(w) ? 'used' : ''}" data-wb="${w}">🔊 ${w}</button>`).join('')}</div>
        ` : ''}
        <div class="checklist-row">
          <button type="button" class="check-pill ${state.checks.cap ? 'checked' : ''}" data-chk="cap">${state.checks.cap ? '✓ ' : ''}3 Capital letters</button>
          <button type="button" class="check-pill ${state.checks.sp ? 'checked' : ''}" data-chk="sp">${state.checks.sp ? '✓ ' : ''}Finger spaces</button>
          <button type="button" class="check-pill ${state.checks.dot ? 'checked' : ''}" data-chk="dot">${state.checks.dot ? '✓ ' : ''}3 Full stops ( . ! )</button>
        </div>
        <div class="bonus-card">⭐ ${ex.bonus}</div>
        <div style="margin-top:6px;font-size:14px;font-weight:800;color:var(--teal)"><b>Lantern Floor Celebration:</b> ${ex.lanternFloorNote}</div>
      </div>
    `;

    $('ex-wb').onclick = () => { state.wordBankOn = !state.wordBankOn; renderExit(host); };
    if ($('ex-clr')) $('ex-clr').onclick = () => { state.exitFilled = ['', '', '']; state.exitSlot = 0; A.playTap(); renderExit(host); };
    host.querySelectorAll('[data-eslot]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.eslot);
        state.exitSlot = idx;
        const ln = lines[idx];
        if (state.exitFilled[idx]) A.speakClip(null, `${ln.prefix}${state.exitFilled[idx]}${ln.suffix}`);
        else A.playTap();
        renderExit(host);
      };
    });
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
      triggerSparkle($('stage-card'));
      if (window.EAALessonXp) window.EAALessonXp.ask({ grade: state.grade, lesson: 's2-makeup3', title: 'Make-Up 3 Stories' });
      try {
        const hostWin = (window.opener && !window.opener.closed) ? window.opener : (window.parent !== window ? window.parent : null);
        if (hostWin && hostWin.ClassBoard && typeof hostWin.ClassBoard.setWhy === 'function') {
          hostWin.ClassBoard.setWhy('writing');
        }
      } catch (_) {}
    };
    host.querySelectorAll('[data-wb]').forEach((b) => {
      b.onclick = () => {
        const w = b.dataset.wb;
        const slot = state.exitSlot;
        state.exitFilled[slot] = w;
        const ln = lines[slot];
        A.playTilePop(slot + 1);
        A.speakClip(null, `${ln.prefix}${w}${ln.suffix}`);
        state.exitSlot = (slot + 1) % lines.length;
        renderExit(host);
      };
    });
    state.completed.exit = true;
    renderStepRail();
  }

  function renderGuideDrawer(blk) {
    const tg = D.teacherGuide;
    $('guide-body').innerHTML = `
      <div class="guide-box" style="background:#EDF9F9;border-color:rgba(23,126,126,0.35)">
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
        <h4>Printable Companions</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">Story Slips (4/A4)</a>
          <a class="ui-btn ui-btn-ghost ui-btn-sm" href="worksheet.html?grade=${state.grade}" target="_blank" rel="noopener">Make-Up Worksheet</a>
        </div>
      </div>
    `;
  }

  function init() {
    document.querySelectorAll('.grade-btn').forEach((btn) => {
      btn.onclick = () => {
        state.grade = btn.dataset.grade;
        state.spokenContrasts = {};
        state.activeChant = 0;
        state.qwIdx = 0; state.qwSolved = false; state.qwWrong = {};
        state.d2Idx = 0; state.d2Solved = false; state.d2Wrong = {};
        state.fingerIdx = 0; state.fingerDone = [false, false, false]; state.fingerWrong = {};
        state.ladderStage = 0;
        state.battleIdx = 0; state.battleRevealed = false; state.battleHintOn = false; state.battleAwarded = false;
        state.hoIdx = 0; state.hoSec = 60; state.hoShown = [true, false, false];
        state.exitSlot = 0; state.exitFilled = ['', '', ''];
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
    window.addEventListener('message', (ev) => {
      if (!ev || !ev.data || typeof ev.data !== 'object') return;
      if (ev.data.type === 'eaa:request-fullscreen') {
        const wrap = document.querySelector('.studio-embed-wrap, .real-game-frame-wrap') || document.documentElement;
        if (ev.data.action === 'exit') {
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        } else if (wrap && wrap.requestFullscreen) {
          wrap.requestFullscreen().catch(() => {});
        }
        return;
      }
      if (ev.data.type === 'eaa:award-xp' || ev.data.type === 'eaa:xp' || ev.data.type === 'arcade2d:xp') {
        const pts = Number(ev.data.xp || ev.data.amount || 10) || 10;
        const team = curTeam();
        A.playSuccess();
        addTeamPts(team.id, pts);
        addLantern(Math.min(12, Math.max(4, Math.round(pts * 0.6))));
        triggerSparkle($('stage-card'));
        showToast(`+${pts} XP · ${team.name}!`);
        advanceTurn();
      }
    });
    $('btn-guide').onclick = () => $('drawer-backdrop').classList.add('open');
    $('close-guide').onclick = () => $('drawer-backdrop').classList.remove('open');
    $('drawer-backdrop').onclick = (e) => { if (e.target === $('drawer-backdrop')) $('drawer-backdrop').classList.remove('open'); };
    if ($('close-video-modal')) $('close-video-modal').onclick = closeVideoModal;
    if ($('video-modal-backdrop')) {
      $('video-modal-backdrop').onclick = (e) => { if (e.target === $('video-modal-backdrop')) closeVideoModal(); };
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeVideoModal(); $('drawer-backdrop').classList.remove('open'); return; }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (state.stepIdx > 0) goStep(state.stepIdx - 1); }
      else if (e.key === 'b' || e.key === 'B') { A.playBell(); }
    });
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => {
      if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1);
      else { A.playFanfare(); addLantern(100); showToast('Make-Up Mission 3 Complete!'); }
    };

    const qs = new URLSearchParams(location.search);
    const qg = qs.get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';
    const qb = parseInt(qs.get('block') || '1', 10);
    const startIdx = (qb >= 1 && qb <= BLOCKS.length) ? (qb - 1) : 0;

    renderHeader();
    renderTeams();
    goStep(startIdx);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
