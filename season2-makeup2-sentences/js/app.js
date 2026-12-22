/* Season 2 Make-Up Mission 2 Controller — Speaking-First 35-Min Smartboard Lesson
   7 Blocks = 35 Minutes Exact (5 + 3 + 8 + 5 + 5 + 5 + 4 = 35m).
   ZERO premature auto-advance (teacher controls every "Next ->");
   1-line numbered Action Bar on every block; soft-fail wobble only; 4-Team Monster scores. */
(function () {
  'use strict';
  const D = window.MAKEUP2_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'hook',    title: 'Station Hook',    mins: 5, type: 'story' },
    { id: 'qw',      title: 'Q-Words',         mins: 3, type: 'story' },
    { id: 'build',   title: 'Sentence Train',  mins: 8, type: 'story' },
    { id: 'battle',  title: 'Speaking Battle', mins: 5, type: 'story' },
    { id: 'game3d',  title: '2D & 3D Arena',   mins: 5, type: 'game3d' },
    { id: 'handson', title: 'Line-Up',         mins: 5, type: 'story' },
    { id: 'exit',    title: 'Exit Sentence',   mins: 4, type: 'story' }
  ];

  const GAMES_3D = [
    { id: 'tug',     label: 'Tug of War 3D',  path: '../games/tug3d/index.html' },
    { id: 'penalty', label: 'Penalty 3D',     path: '../games/penalty3d/index.html' },
    { id: 'cannon',  label: 'Cannon 3D',      path: '../games/cannon3d/index.html' },
    { id: 'race',    label: 'Sprint Race 3D', path: '../games/race3d/index.html' }
  ];

  const state = {
    grade: 'g3',
    stepIdx: 0,
    completed: {},
    lanternPct: 14,
    turnIdx: 0,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },

    /* Block 1: Storybook Time-Detective Speaking Hook */
    spokenContrasts: {},
    activeChant: 0,

    /* Block 2: Question Words Sprint (Teacher-Paced) */
    qwIdx: 0,
    qwSolved: false,
    qwWrong: {},

    /* Block 3: 8-Round 4-Chunk Sentence Train & SO/BUT Grammar Traps */
    pzIdx: 0,
    labMode: 'order', // 'order' (4-Chunk Train) | 'trap' (SO vs BUT / Past Traps)
    chunkSlots: [],
    chunkPool: [],
    orderSolved: false,
    trapSolved: false,
    trapWrong: {},
    solvedPuzzles: {},
    roundAwarded: false,

    /* Block 4: Live Speaking Battle */
    battleIdx: 0,
    battleRevealed: false,
    battleHintOn: false,
    battleAwarded: false,

    /* Block 5: 2D Sky Bridge + 3D Arena */
    arenaMode: 'arcade2d',
    nativeBridgeIdx: 0,
    game3dId: 'tug',

    /* Block 6: Off-Screen Physical Sentence Line-Up */
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoRevealed: false,
    hoCards: [],
    hoPick: -1,

    /* Block 7: Exit Sentence */
    wordBankOn: true,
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
    const isG4 = state.grade === 'g4';
    const ytId = isG4 ? 'mL4M87esfhk' : 'I8V0Y5GAcY8';
    const ytTitle = isG4
      ? '📺 Simple Past Tense Cartoon Lesson (Grade 4)'
      : '📺 What Did You Do? · Past Tense Song & Dialogue (Grade 3)';
    let modal = $('yt-modal-backdrop');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'yt-modal-backdrop';
      modal.className = 'video-modal-backdrop';
      modal.innerHTML = `
        <div class="video-modal-card" style="max-width:960px;width:92vw;">
          <div class="video-modal-head">
            <h3 id="yt-modal-title"></h3>
            <div style="display:flex;gap:8px;align-items:center;">
              <a id="yt-open-link" target="_blank" rel="noopener" class="ui-btn ui-btn-blue ui-btn-sm" style="text-decoration:none;">↗ Open on YouTube</a>
              <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="yt-modal-close">✕ Close</button>
            </div>
          </div>
          <div style="position:relative;width:100%;aspect-ratio:16/9;background:#0f172a;border-radius:16px;overflow:hidden;">
            <iframe id="yt-embed-frame" style="width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        </div>`;
      document.body.appendChild(modal);
      $('yt-modal-close').onclick = closeYouTubeModal;
      modal.onclick = (e) => { if (e.target === modal) closeYouTubeModal(); };
    }
    $('yt-modal-title').textContent = ytTitle;
    $('yt-open-link').href = 'https://www.youtube.com/watch?v=' + ytId;
    $('yt-embed-frame').src = 'https://www.youtube.com/embed/' + ytId + '?rel=0';
    modal.classList.add('open');
    A.playTap();
  }

  function closeYouTubeModal() {
    const modal = $('yt-modal-backdrop');
    if (!modal) return;
    modal.classList.remove('open');
    const fr = $('yt-embed-frame');
    if (fr) fr.src = 'about:blank';
  }

  window.addEventListener('message', (ev) => {
    if (ev && ev.data && ev.data.type === 'eaa:arcade-xp') {
      addTeamPts(curTeam().id, ev.data.xp || 10);
      addLantern(ev.data.xp || 10);
      triggerSparkle($('stage-card'));
      renderTeams();
    }
  });

  function openVideoModal() {
    const gr = g();
    const backdrop = $('video-modal-backdrop');
    const vid = $('story-clip-video');
    const title = $('video-modal-title');
    if (!backdrop || !vid || !gr.videoClip) return;
    if (title) title.textContent = `🎬 ${gr.videoTitle || 'Season 2 · Lantern Island Story Clip'}`;
    vid.src = gr.videoClip;
    vid.currentTime = 0;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    A.playTap();
    vid.play().catch(() => {});
  }

  function closeVideoModal() {
    const backdrop = $('video-modal-backdrop');
    const vid = $('story-clip-video');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (vid) {
      try { vid.pause(); } catch (_) {}
      vid.removeAttribute('src');
      vid.load();
    }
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

  function preparePuzzle() {
    const pz = g().puzzles[state.pzIdx] || g().puzzles[0];
    state.orderSolved = false;
    state.trapSolved = false;
    state.trapWrong = {};
    state.roundAwarded = false;
    state.chunkSlots = pz.chunks.map((c, idx) => ({
      role: pz.roles[idx] || `Chunk ${idx + 1}`,
      target: c,
      val: ''
    }));
    const order = [2, 0, 3, 1].filter((i) => i < pz.chunks.length);
    state.chunkPool = order.map((origIdx, k) => ({
      id: k,
      origIdx,
      text: pz.chunks[origIdx],
      used: false
    }));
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
    if (blk.id === 'hook') renderHook(host);
    else if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'build') renderBuild(host);
    else if (blk.id === 'battle') renderBattle(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  /* =========================================================
     BLOCK 1: STORYBOOK TIME-DETECTIVE SPEAKING HOOK (5 min)
     NO Veo video! Real 3D art + Grammar Contrast + TPR Chant!
     ========================================================= */
  function renderHook(host) {
    const gr = g();
    const hk = gr.hook;
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Contrast Cards &amp; TPR Chants → tap +10 Cheer!',
        'Stand up, act out the move, &amp; shout the lines loud!'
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
          <button class="ui-btn ui-btn-pink ui-btn-sm" id="hook-watch-yt">📺 YouTube Song Video</button>
          <button class="ui-btn ui-btn-blue ui-btn-sm" id="hook-watch-clip">🎬 Story Clip</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="hook-story-voice">🔊 Story Voice</button>
          <button class="ui-btn ui-btn-green ui-btn-sm" id="hook-class-cheer">🏆 +10 Whole Class Spoke!</button>
        </div>
      </div>
      <div class="hook-grid">
        <div class="hook-scene-card card-pop-in">
          <img class="hook-scene-bg" src="${hk.sceneImg}" alt="${gr.worldName}" loading="lazy" decoding="async">
          <div class="hook-scene-scrim"></div>
          <div class="hook-actors">
            <div class="hook-actor-wrap">
              <img class="hook-actor-img" src="${hk.charImg}" alt="Story Detective" loading="lazy" decoding="async">
            </div>
            <div class="hook-actor-wrap">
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
                    <span class="contrast-now">${c.now}</span>
                    <span class="contrast-arr">→</span>
                    <span class="contrast-past">${c.past}</span>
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

    $('hook-watch-yt').onclick = () => openYouTubeModal();
    $('hook-watch-clip').onclick = () => openVideoModal();
    $('hook-story-voice').onclick = () => A.speakClip(gr.storyClip, hk.storyPrompt);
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
     BLOCK 2: QUESTION WORDS & TIME-SIGNAL SPRINT (3 min)
     Teacher controls every Next -> tap (ZERO auto-advance!)
     ========================================================= */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    const isLast = state.qwIdx >= items.length - 1;
    host.innerHTML = `
      ${actionBarHtml(
        'Tap Listen → call active team to tap the answer → tap Next →',
        'Spot the Question Word, answer, &amp; repeat the full sentence together!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words &amp; Time-Signal Sprint</h2>
          <p class="stage-sub">${g().label} · <b>${curTeam().name}’s Turn</b> · Question ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">🔊 Listen</button>
          <span class="badge-pill">3 min · Teacher-Paced</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Spot the Signal</span>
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
            <span class="speak-mode-chip">📣 Whole Class Repeat!</span>
            <span class="speak-sentence-big" style="margin-left:10px">${item.q} → ${item.answer}</span>
          </div>
          <div class="speak-next-actions">
            <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-repeat-hear">🔊 Hear Again</button>
            <button class="ui-btn ui-btn-gold ui-btn-sm" id="qw-next-btn">${isLast ? 'Go to Sentence Lab →' : 'Next Question →'}</button>
          </div>
        </div>
      ` : ''}
    `;
    $('qw-hear').onclick = () => A.speakClip(item.clip, item.q + ' ' + item.clue);
    if ($('qw-repeat-hear')) {
      $('qw-repeat-hear').onclick = () => A.speakClip(item.clip, item.q + ' ' + item.answer);
    }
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
          state.qwIdx = 0;
          state.qwSolved = false;
          state.qwWrong = {};
          A.playFanfare();
          goStep(2);
        }
      };
    }
    host.querySelectorAll('.choice-card').forEach((btn) => {
      btn.onclick = () => {
        if (state.qwSolved) return;
        const opt = btn.dataset.opt;
        if (opt === item.answer) {
          state.qwSolved = true;
          A.playSuccess();
          addTeamPts(curTeam().id, 5);
          triggerSparkle(btn);
          showToast(`+5 ${curTeam().name}! Now shout it together!`);
          advanceTurn();
          addLantern(4);
          renderQW(host);
        } else {
          state.qwWrong[opt] = true;
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble', 'dimmed');
          A.playSoftFail();
          A.speakClip('nice_try', 'Good try! Check the question word and time signal.');
        }
      };
    });
  }

  function highlightSignals(txt) {
    return String(txt || '').replace(/\b(Yesterday|Last week|Last Saturday|Last summer|Thank you|very cold|very quiet|very tired|Look up!|than|from Germany|from Türkiye)\b/g, '<span class="signal-tag">$1</span>');
  }

  /* =========================================================
     BLOCK 3: 8-ROUND 4-CHUNK SENTENCE TRAIN & SO/BUT BRIDGE (8 min)
     ZERO auto-advance! Speaking Mode prompt + Hear Full Sentence + Next ->
     ========================================================= */
  function renderBuild(host) {
    if (state.labMode !== 'trap') {
      const gNum = state.grade === 'g4' ? '4' : '3';
      const src = `../games/arcade2d/bridge-builder.html?grade=${gNum}&v=20261209studio1`;
      host.innerHTML = `
        <div style="position:relative;width:100%;height:100%;min-height:540px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-weight:900;color:#1e3a8a;font-size:1rem;">🚂 Express Sentence Train · Canyon Sky Bridge</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="btn-switch-trap">⚡ Grammar Trap Drill</button>
              <a href="${src}" target="_blank" rel="noopener" class="ui-btn ui-btn-blue ui-btn-sm" style="text-decoration:none;">⛶ Open Full Screen</a>
            </div>
          </div>
          <iframe src="${src}" allow="fullscreen; autoplay" allowfullscreen style="flex:1;width:100%;border:0;border-radius:18px;box-shadow:0 10px 28px rgba(15,23,42,0.22);min-height:480px;"></iframe>
        </div>`;
      $('btn-switch-trap').onclick = () => { state.labMode = 'trap'; A.playTap(); renderBuild(host); };
      state.completed.build = true;
      renderStepRail();
      return;
    }
    const puzzles = g().puzzles;
    const item = puzzles[state.pzIdx] || puzzles[0];
    if (!state.chunkSlots.length) preparePuzzle();
    const nextIdx = state.chunkSlots.findIndex((s) => !s.val);
    const isOrder = state.labMode === 'order';
    const isSolved = isOrder ? state.orderSolved : state.trapSolved;
    const fullSpoken = isOrder ? item.sentence : `${item.trapBefore} ${item.trapAns} ${item.trapAfter}`;
    const spMode = speakingModeFor(state.pzIdx);
    const isLast = state.pzIdx >= puzzles.length - 1;

    const barHtml = isOrder
      ? actionBarHtml(
          'Read chunks aloud → let team tap Capital → Dot → tap +10 &amp; Next →',
          'Build the 4-chunk sentence in order &amp; shout it aloud together!'
        )
      : actionBarHtml(
          'Point to yellow Signal Word → let team tap A/B/C → tap +10 &amp; Next →',
          'Spot the signal, pick the grammar winner, &amp; say the full sentence!'
        );

    let bodyHtml = '';
    if (isOrder) {
      bodyHtml = `
        <div class="grammar-clue-pill">🚂 ${item.clue}</div>
        <div class="train-track-wrap ${state.orderSolved ? 'train-chug-go' : ''}">
          <div class="train-consist">
            <div class="train-engine" title="Express Sentence Engine">
              <span class="steam-puff"></span>
              <span class="steam-puff p2"></span>
              <span class="steam-puff p3"></span>
              <span>🚂</span>
            </div>
            <div class="train-wagons-grid">
              ${state.chunkSlots.map((s, idx) => `
                <div class="train-wagon ${s.val ? 'filled' : (idx === nextIdx ? 'active-next' : '')}">
                  <span class="slot-role">${s.role}</span>
                  <span class="slot-val">${s.val || '___'}</span>
                  <div class="wagon-wheels"><span></span><span></span></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="train-rails-bar"></div>
        </div>
        <div class="chunk-pool-row">
          ${state.chunkPool.map((c) => `
            <button type="button" class="chunk-tile ${c.used ? 'used' : ''}" data-cid="${c.id}">${c.text}</button>
          `).join('')}
        </div>
      `;
    } else {
      const keys = ['A', 'B', 'C'];
      bodyHtml = `
        <div class="grammar-clue-pill">🌉 ${item.trapClue}</div>
        <div class="trap-sentence-box">
          ${highlightSignals(item.trapBefore)}
          <span class="trap-blank ${state.trapSolved ? 'solved' : ''}">${state.trapSolved ? item.trapAns : '_____'}</span>
          ${highlightSignals(item.trapAfter)}
        </div>
        <div class="trap-choices-row">
          ${item.trapOpts.map((opt, idx) => {
            const isRight = state.trapSolved && opt === item.trapAns;
            const isWrong = !!state.trapWrong[opt];
            return `
              <button type="button" class="trap-choice-btn ${isRight ? 'correct' : ''} ${isWrong ? 'dimmed' : ''}" data-topt="${opt}">
                <span class="opt-key">${keys[idx] || (idx + 1)}</span>
                <span>${opt}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    host.innerHTML = `
      ${barHtml}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">${isOrder ? '🚂 4-Chunk Sentence Train' : '🌉 SO vs BUT &amp; Past-Tense Bridge'}</h2>
          <p class="stage-sub">Round ${state.pzIdx + 1} of ${puzzles.length} · <b>${curTeam().name}’s Turn</b> · ${spMode.icon} ${spMode.label}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-sm ${isOrder ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="mode-order">🚂 4-Chunk Train (8)</button>
          <button class="ui-btn ui-btn-sm ${!isOrder ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="mode-trap">🌉 ${state.grade === 'g4' ? 'SO vs BUT &amp; Past (8)' : 'Past &amp; Grammar Traps (8)'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="build-hear">🔊 Hear Full Sentence</button>
        </div>
      </div>

      <div class="builder-layout">
        <div class="art-frame card-pop-in">
          <div class="art-viewport">
            <div class="art-pedestal"></div>
            <img src="${item.img}" alt="${item.shortLabel}" loading="lazy" decoding="async">
          </div>
          <div class="art-caption">${item.examTag}</div>
        </div>

        <div class="builder-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="word-dots">
              ${puzzles.map((p, idx) => {
                const key = state.grade + ':' + state.labMode + ':' + idx;
                return `<button type="button" class="word-dot ${idx === state.pzIdx ? 'active' : ''} ${state.solvedPuzzles[key] ? 'solved' : ''}" data-pidx="${idx}">#${idx + 1}</button>`;
              }).join('')}
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="build-reset">↺ Reset</button>
              ${!isSolved ? `<button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="build-skip-next">${isLast ? 'Speaking Battle →' : 'Skip →'}</button>` : ''}
            </div>
          </div>
          ${bodyHtml}
          ${isSolved ? `
            <div class="speak-next-bar">
              <div>
                <span class="speak-mode-chip">${spMode.icon} ${spMode.label}</span>
                <div class="speak-sentence-big" style="margin-top:4px">“${fullSpoken}”</div>
              </div>
              <div class="speak-next-actions">
                <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="build-hear-done">🔊 Hear Full Sentence</button>
                <button type="button" class="ui-btn ui-btn-green ui-btn-sm" id="build-award-btn" ${state.roundAwarded ? 'disabled' : ''}>${state.roundAwarded ? '✓ +10 Awarded' : `🏆 +10 ${curTeam().name}`}</button>
                <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="build-next-btn">${isLast ? 'Speaking Battle →' : 'Next Round →'}</button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    $('mode-order').onclick = () => { state.labMode = 'order'; preparePuzzle(); renderBuild(host); };
    $('mode-trap').onclick = () => { state.labMode = 'trap'; preparePuzzle(); renderBuild(host); };
    $('build-reset').onclick = () => { preparePuzzle(); A.playTap(); renderBuild(host); };
    $('build-hear').onclick = () => A.speakClip(isOrder ? item.clip : null, fullSpoken);
    if ($('build-hear-done')) {
      $('build-hear-done').onclick = () => A.speakClip(isOrder ? item.clip : null, fullSpoken);
    }

    const goNextPuzzle = () => {
      A.playTap();
      if (!isLast) {
        state.pzIdx++;
        preparePuzzle();
        renderBuild(host);
      } else {
        state.completed.build = true;
        renderStepRail();
        goStep(3);
      }
    };
    if ($('build-skip-next')) $('build-skip-next').onclick = goNextPuzzle;
    if ($('build-next-btn')) $('build-next-btn').onclick = goNextPuzzle;
    if ($('build-award-btn')) {
      $('build-award-btn').onclick = () => {
        if (state.roundAwarded) return;
        state.roundAwarded = true;
        A.playSuccess();
        addTeamPts(curTeam().id, 10);
        showToast(`Speaking Bonus! +10 ${curTeam().name}`);
        advanceTurn();
        addLantern(4);
        renderBuild(host);
      };
    }

    host.querySelectorAll('[data-pidx]').forEach((b) => {
      b.onclick = () => { state.pzIdx = Number(b.dataset.pidx); preparePuzzle(); renderBuild(host); };
    });

    if (state.labMode === 'order') {
      host.querySelectorAll('.chunk-tile').forEach((btn) => {
        btn.onclick = () => {
          if (state.orderSolved || nextIdx < 0) return;
          const tile = state.chunkPool.find((c) => c.id === Number(btn.dataset.cid));
          if (!tile || tile.used) return;
          const slot = state.chunkSlots[nextIdx];
          if (tile.text === slot.target) {
            tile.used = true;
            slot.val = slot.target;
            const filledCount = state.chunkSlots.filter((s) => s.val).length;
            A.playTilePop(filledCount);
            const hasMore = state.chunkSlots.some((s) => !s.val);
            if (!hasMore) {
              state.orderSolved = true;
              state.solvedPuzzles[state.grade + ':order:' + state.pzIdx] = true;
              state.completed.build = true;
              renderStepRail();
              if (A.playTrainWhistle) A.playTrainWhistle();
              else A.playSuccess();
              A.speakClip(item.clip, item.sentence);
              triggerSparkle($('stage-card'));
              showToast('🚂 Choo-Choo! Express Train Coupled!');
              addLantern(4);
            }
            renderBuild(host);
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
          const opt = btn.dataset.topt;
          if (opt === item.trapAns) {
            state.trapSolved = true;
            state.solvedPuzzles[state.grade + ':trap:' + state.pzIdx] = true;
            state.completed.build = true;
            renderStepRail();
            A.playSuccess();
            A.speakClip(null, fullSpoken);
            triggerSparkle(btn);
            addLantern(4);
            renderBuild(host);
          } else {
            state.trapWrong[opt] = true;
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
     BLOCK 4: LIVE SPEAKING BATTLE (1 vs 1 / Team Showdown) (5 min)
     Teams see picture + clue words -> SPEAK BEFORE REVEAL -> Audio -> +10!
     ========================================================= */
  function renderBattle(host) {
    const gNum = state.grade === 'g4' ? '4' : '3';
    const src = `../games/arcade2d/speaking-battle.html?grade=${gNum}&v=20261209studio1`;
    host.innerHTML = `
      <div style="position:relative;width:100%;height:100%;min-height:540px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:900;color:#be185d;font-size:1rem;">⚔️ Live Speaking Battle · Sentence Showdown</span>
          <a href="${src}" target="_blank" rel="noopener" class="ui-btn ui-btn-pink ui-btn-sm" style="text-decoration:none;">⛶ Open Full Screen</a>
        </div>
        <iframe src="${src}" allow="fullscreen; autoplay" allowfullscreen style="flex:1;width:100%;border:0;border-radius:18px;box-shadow:0 10px 28px rgba(15,23,42,0.22);min-height:480px;"></iframe>
      </div>`;
    state.completed.battle = true;
    renderStepRail();
    return;
    const list = g().speakingBattles;
    const item = list[state.battleIdx] || list[0];
    const isLast = state.battleIdx >= list.length - 1;
    host.innerHTML = `
      ${actionBarHtml(
        'Show picture &amp; clues → wait for speaking → tap Reveal &amp; +10!',
        'Look at the 3D picture &amp; SPEAK the full sentence BEFORE revealing!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">⚔️ Live Speaking Battle · Sentence Showdown</h2>
          <p class="stage-sub">Battle ${state.battleIdx + 1} of ${list.length} · <b>${curTeam().name}’s Turn</b> · Speak first, reveal second!</p>
        </div>
        <div class="word-dots">
          ${list.map((_, idx) => `<button type="button" class="word-dot ${idx === state.battleIdx ? 'active' : ''}" data-bidx="${idx}">#${idx + 1}</button>`).join('')}
        </div>
      </div>

      <div class="battle-layout">
        <div class="art-frame card-pop-in">
          <div class="art-viewport">
            <div class="art-pedestal"></div>
            <img src="${item.img}" alt="Speaking clue" loading="lazy" decoding="async">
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
              const isKey = /→|\bSO\b|\bBUT\b|Yesterday|Last|than|for/i.test(c);
              return `<span class="clue-tile ${isKey ? 'highlight' : ''}">${c}</span>`;
            }).join('')}
          </div>

          ${state.battleHintOn ? `<div class="grammar-clue-pill">💡 ${item.hint}</div>` : ''}

          ${state.battleRevealed ? `
            <div class="battle-answer-box">✅ “${item.answer}”</div>
          ` : `
            <div class="battle-mystery-box">🎤 Speak the complete sentence aloud FIRST — then tap Reveal Answer!</div>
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
     BLOCK 5: 2D SKY BRIDGE BUILDER + 3D ARENA (5 min)
     ========================================================= */
  function renderGame3D(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const arcadeUrl = `../games/arcade2d/bridge-builder.html?grade=${gradeNum}&embed=1`;
    const arcadeFullUrl = `../games/arcade2d/bridge-builder.html?grade=${gradeNum}`;
    const curG = GAMES_3D.find((x) => x.id === state.game3dId) || GAMES_3D[0];
    const url3d = `${curG.path}?teams=4&rounds=2&board=1&set=${encodeURIComponent(g().setId)}`;
    const launchUrl = state.arenaMode === 'game3d' ? url3d : arcadeFullUrl;

    state.completed.game3d = true;
    addLantern(12);
    renderStepRail();

    const puzzles = g().puzzles;
    const pz = puzzles[state.nativeBridgeIdx % puzzles.length];

    host.innerHTML = `
      ${actionBarHtml(
        'Play 2D Sky Bridge Builder or switch to 3D Arena — tap Open Full Screen anytime',
        'Pick the grammar bridge plank aloud → send the Express Train across!'
      )}
      <div class="game3d-bar">
        <div class="game3d-tabs">
          <button type="button" class="ui-btn ui-btn-sm ${state.arenaMode === 'arcade2d' ? 'ui-btn-gold' : 'ui-btn-ghost'}" id="tab-arcade2d">🕹️ 2D Bridge Builder</button>
          <button type="button" class="ui-btn ui-btn-sm ${state.arenaMode === 'native2d' ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="tab-native2d">⚡ Quick Native Bridge</button>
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
          <div class="native-bridge-arena">
            <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;color:#064E3B;font-size:15px">
              <span>🚂 Sky Bridge Round ${(state.nativeBridgeIdx % puzzles.length) + 1} of ${puzzles.length} · ${curTeam().name}’s Turn</span>
              <span>🌉 ${pz.trapClue}</span>
            </div>
            <div class="native-bridge-sentence">
              ${pz.trapBefore} <span style="color:#0284C7;text-decoration:underline">_____</span> ${pz.trapAfter}
            </div>
            <div class="native-bridge-planks">
              ${pz.trapOpts.map((opt) => `
                <button type="button" class="native-plank-btn" data-bridge-opt="${opt}">🪵 ${opt}</button>
              `).join('')}
            </div>
          </div>
        ` : `
          <iframe class="real-game-iframe" id="arcade2d-iframe" title="2D Sky Bridge Builder" allow="autoplay; fullscreen" allowfullscreen></iframe>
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
      host.querySelectorAll('[data-bridge-opt]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.bridgeOpt === pz.trapAns) {
            if (A.playTrainWhistle) A.playTrainWhistle();
            else A.playSuccess();
            A.speakClip(null, `${pz.trapBefore} ${pz.trapAns} ${pz.trapAfter}`);
            addTeamPts(curTeam().id, 10);
            addLantern(4);
            triggerSparkle(btn);
            showToast(`🚂 Bridge Complete! +10 ${curTeam().name}`);
            advanceTurn();
            state.nativeBridgeIdx = (state.nativeBridgeIdx + 1) % puzzles.length;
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
     BLOCK 6: OFF-SCREEN PHYSICAL SENTENCE LINE-UP (5 min)
     Giant 4-meter jumbo cards + 3-step teacher script + 30s/60s timer!
     ========================================================= */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx] || list[0];
    if (!state.hoCards || state.hoCards.length !== item.mixedCards.length) {
      state.hoCards = item.mixedCards.slice();
      state.hoPick = -1;
    }
    const targetOrder = item.orderedCards || item.mixedCards;
    const allSolved = state.hoCards.every((w, i) => w === targetOrder[i]);
    const isLast = state.hoIdx >= list.length - 1;

    host.innerHTML = `
      ${actionBarHtml(
        'Call 4 volunteers → start 30s/60s timer → tap 2 cards to swap!',
        'Class shouts SWAP! → read the solved sentence aloud &amp; write!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">🏃 Physical Sentence Line-Up</h2>
          <p class="stage-sub">Round ${state.hoIdx + 1} of ${list.length} · ${item.modeLabel} · Tap 2 cards on screen to swap!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">👀 Reveal Order</button>
          <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="ho-next">${isLast ? 'Exit Sentence →' : 'Next Line-Up →'}</button>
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

      <div class="reveal-box ${state.hoRevealed || allSolved ? 'show' : ''}" id="ho-answer">
        <span>✅ “${item.answer}”</span>
        <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="ho-hear-btn">🔊 Hear Sentence</button>
      </div>

      <div class="lineup-bottom-grid">
        <div class="teacher-script-box">
          <h4>📋 3-Step Teacher Script (Off-Screen Movement)</h4>
          <ol class="script-steps">
            ${item.scriptSteps.map((st, i) => `<li><b>Step ${i + 1}:</b> ${st}</li>`).join('')}
          </ol>
        </div>
        <div class="lineup-timer-card">
          <div class="big-clock ${state.hoSec <= 5 ? 'urgent' : ''}" id="ho-clock">${state.hoSec}s</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
            <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="ho-t30">⏱ 30s</button>
            <button type="button" class="ui-btn ui-btn-blue ui-btn-sm" id="ho-t60">⏱ 60s</button>
            <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-tstop">${state.hoTimer ? '⏸ Pause' : '↺ Reset'}</button>
          </div>
        </div>
      </div>
    `;

    const startLineupTimer = (secs) => {
      stopHandsOnTimer();
      state.hoSec = secs;
      if ($('ho-clock')) {
        $('ho-clock').textContent = `${state.hoSec}s`;
        $('ho-clock').classList.remove('urgent');
      }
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
          showToast('Time’s Up! 3-2-1 Show Whiteboards!');
        }
      }, 1000);
      renderHandsOn(host);
    };

    $('ho-t30').onclick = () => startLineupTimer(30);
    $('ho-t60').onclick = () => startLineupTimer(60);
    $('ho-tstop').onclick = () => {
      if (state.hoTimer) { stopHandsOnTimer(); }
      else { state.hoSec = 60; }
      A.playTap();
      renderHandsOn(host);
    };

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
            stopHandsOnTimer();
            A.playSuccess();
            A.speakClip(null, item.answer);
            addTeamPts(curTeam().id, 10);
            showToast(`Line-Up Solved! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(8);
            renderStepRail();
          }
          renderHandsOn(host);
        }
      };
    });

    if ($('ho-hear-btn')) {
      $('ho-hear-btn').onclick = () => A.speakClip(null, item.answer);
    }
    $('ho-rev').onclick = () => {
      stopHandsOnTimer();
      state.hoRevealed = true;
      state.hoCards = targetOrder.slice();
      state.hoPick = -1;
      state.completed.handson = true;
      A.playSuccess();
      A.speakClip(null, item.answer);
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
        state.hoRevealed = false;
        state.hoCards = [];
        state.hoPick = -1;
        renderHandsOn(host);
      } else {
        state.completed.handson = true;
        renderStepRail();
        goStep(6);
      }
    };
  }

  /* =========================================================
     BLOCK 7: EXIT SENTENCE & WRITING XP CELEBRATION (4 min)
     ========================================================= */
  function renderExit(host) {
    const ex = g().exit;
    host.innerHTML = `
      ${actionBarHtml(
        'Read Starter aloud → check 3 boxes → tap Award +10 Writing XP!',
        'Say your sentence to a partner first, then write it cleanly!'
      )}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">✏️ 4-Minute Exit Sentence &amp; Celebration</h2>
          <p class="stage-sub">Speak it aloud first, then write 1 complete sentence in your notebook or Exit Slip!</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button type="button" class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">🏆 Award +10 Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">🖨 Printable Exit Slip</a>
        </div>
      </div>
      <div class="exit-board card-pop-in">
        <div class="season-reward-banner">${D.rewardReminder}</div>
        <div style="font-size:13px;font-weight:900;letter-spacing:0.06em;color:var(--ink-muted);text-transform:uppercase">Starter on the Board</div>
        <div class="exit-starter">${ex.starter}</div>
        ${state.wordBankOn ? `
          <div class="word-bank-box">${ex.wordBank.map((w) => `<button type="button" class="wb-pill" data-wb="${w}">🔊 ${w}</button>`).join('')}</div>
        ` : ''}
        <div class="checklist-row">
          <button type="button" class="check-pill ${state.checks.cap ? 'checked' : ''}" data-chk="cap">${state.checks.cap ? '✓ ' : ''}Capital letter</button>
          <button type="button" class="check-pill ${state.checks.sp ? 'checked' : ''}" data-chk="sp">${state.checks.sp ? '✓ ' : ''}Finger spaces</button>
          <button type="button" class="check-pill ${state.checks.dot ? 'checked' : ''}" data-chk="dot">${state.checks.dot ? '✓ ' : ''}Full stop ( . )</button>
        </div>
        <div class="bonus-card">⭐ ${ex.bonus}</div>
        <div style="margin-top:8px;font-size:14.5px;font-weight:800;color:var(--teal)"><b>Lantern Floor Homework:</b> ${ex.lanternFloorNote}</div>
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
      triggerSparkle($('stage-card'));
      if (window.EAALessonXp) window.EAALessonXp.ask({ grade: state.grade, lesson: 's2-makeup2', title: 'Make-Up 2 Sentences' });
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
        state.spokenContrasts = {};
        state.activeChant = 0;
        state.qwIdx = 0; state.qwSolved = false; state.qwWrong = {};
        state.pzIdx = 0;
        state.battleIdx = 0; state.battleRevealed = false; state.battleHintOn = false; state.battleAwarded = false;
        state.hoIdx = 0; state.hoCards = []; state.hoPick = -1; state.hoRevealed = false; state.hoSec = 60;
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
    window.addEventListener('message', (ev) => {
      if (!ev || !ev.data || ev.data.type !== 'eaa:request-fullscreen') return;
      const wrap = document.querySelector('.real-game-frame-wrap') || document.documentElement;
      if (ev.data.action === 'exit') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } else if (wrap && wrap.requestFullscreen) {
        wrap.requestFullscreen().catch(() => {});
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
      if (e.key === 'Escape') closeVideoModal();
    });
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => {
      if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1);
      else { A.playFanfare(); addLantern(100); showToast('Make-Up Mission 2 Complete!'); }
    };

    const params = new URLSearchParams(window.location.search);
    if (params.get('grade') === 'g4') state.grade = 'g4';

    preparePuzzle();
    renderHeader();
    renderTeams();
    goStep(0);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
