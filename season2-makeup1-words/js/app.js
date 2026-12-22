/* Season 2 Make-Up Mission 1 Controller — Speaking-First 35-Minute Smartboard Lesson
   7 Blocks = 35 Minutes Exact (4 + 3 + 8 + 7 + 6 + 3 + 4 = 35m).
   Zero Veo video autoplay; ZERO premature auto-advance; 1-line "What To Do" bar on EVERY block;
   3-Stage Speaking Ladder on all 8 rescue words; dedicated 1v1 Live Mic Battle (9 prompts). */
(function () {
  'use strict';
  const D = window.MAKEUP1_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'hook',    title: 'Vault Hook',     mins: 5, type: 'story' },
    { id: 'qw',      title: 'Q-Words',        mins: 3, type: 'story' },
    { id: 'spell',   title: 'Spotlight Vault',mins: 8, type: 'story' },
    { id: 'battle',  title: '1v1 Mic Battle', mins: 5, type: 'story' },
    { id: 'game3d',  title: '2D & 3D Arena',  mins: 5, type: 'game3d' },
    { id: 'handson', title: 'Back-Write',     mins: 5, type: 'story' },
    { id: 'exit',    title: 'Exit Sentence',  mins: 4, type: 'story' }
  ];

  const GAMES_3D = [
    { id: 'cannon',  label: 'Cannon 3D',   path: '../games/cannon3d/index.html' },
    { id: 'bowling', label: 'Bowling 3D',  path: '../games/bowling3d/index.html' },
    { id: 'penalty', label: 'Penalty 3D',  path: '../games/penalty3d/index.html' },
    { id: 'tug',     label: 'Tug 3D',      path: '../games/tug3d/index.html' }
  ];

  const YT_SONGS = {
    g3: { id: 'I8V0Y5GAcY8', title: 'Grade 3 · Ancient Egypt Song Video' },
    g4: { id: 'mL4M87esfhk', title: 'Grade 4 · Wonderland Song Video' }
  };

  const state = {
    grade: 'g3',
    stepIdx: 0,
    completed: {},
    lanternPct: 14,
    turnIdx: 0,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },
    storyBeat: 0,
    chantLit: false,
    qwIdx: 0,
    qwSolved: false,
    wordIdx: 0,
    spellView: 'studio', // 'studio' (Lantern Catch 2D) | 'classic' (Spell Vault)
    spellMode: 'vowels',
    spotlightMode: true,
    spotlightPeek: false,
    chestOpen: {},
    ladderStage: 0, // 0: Whole Class | 1: Pair Speak | 2: Solo / 1v1
    filledSlots: [],
    tilePool: [],
    solvedWords: {},
    battleView: 'studio', // 'studio' (Speaking Battle 2D) | 'classic' (1v1 Prompts)
    battleIdx: 0,
    battleClueOn: false,
    battleDone: {},
    arenaMode: 'arcade2d', // 'arcade2d' | 'native2d' | 'game3d'
    nativeCatchIdx: 0,
    game3dId: 'cannon',
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoRevealed: false,
    wordBankOn: true,
    checks: { cap: false, sp: false, dot: false }
  };

  const $ = (id) => document.getElementById(id);
  const g = () => D.grades[state.grade];
  const curTeam = () => D.teams[state.turnIdx % D.teams.length];

  function actionBar(teacherCue, classCue) {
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

  function openYouTubeModal() {
    const song = YT_SONGS[state.grade] || YT_SONGS.g3;
    const backdrop = $('yt-modal-backdrop');
    const body = $('yt-modal-body');
    const title = $('yt-modal-title');
    const link = $('yt-direct-link');
    if (!backdrop || !body) return;
    if (title) title.textContent = song.title;
    if (link) link.href = `https://www.youtube.com/watch?v=${song.id}`;
    body.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${song.id}?rel=0&modestbranding=1" title="${song.title}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    A.playTap();
  }

  function closeYouTubeModal() {
    const backdrop = $('yt-modal-backdrop');
    const body = $('yt-modal-body');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (body) body.innerHTML = '';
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
    t._tid = setTimeout(() => t.classList.remove('show'), 1400);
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
        <img class="team-mascot" src="${t.mascot}" alt="${t.name}">
        <span class="team-name">${t.name}</span>
        <span class="team-pts">${state.scores[t.id] || 0}</span>
        <button class="team-plus" data-add="${t.id}" title="Award +5 team points">+5</button>
      </div>
    `).join('') + `<div class="reward-strip-pill" title="${D.rewardReminder}">${D.rewardShort}</div>`;
    $('team-strip').querySelectorAll('.team-card').forEach((card) => {
      card.onclick = (ev) => {
        if (ev.target && ev.target.dataset && ev.target.dataset.add) return;
        state.turnIdx = Number(card.dataset.tidx) || 0;
        A.playTap();
        renderTeams();
      };
    });
    $('team-strip').querySelectorAll('[data-add]').forEach((b) => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        addTeamPts(b.dataset.add, 5);
        A.playTap();
      };
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function prepareSpellWord() {
    const words = g().words;
    const item = words[state.wordIdx] || words[0];
    const chars = item.word.split('');
    const missingPositions = state.spellMode === 'full'
      ? chars.map((_, idx) => idx).filter((idx) => chars[idx] !== ' ')
      : item.missingIdx.slice();

    state.filledSlots = chars.map((ch, idx) => {
      if (ch === ' ') return { ch: ' ', kind: 'space', target: ' ' };
      if (missingPositions.indexOf(idx) >= 0) return { ch: '', kind: 'blank', target: ch };
      return { ch, kind: 'given', target: ch };
    });

    const needed = missingPositions.map((idx) => chars[idx]);
    const extra = state.spellMode === 'full' ? [] : (item.distractors || []).slice(0, 3);
    state.tilePool = shuffle(needed.concat(extra)).map((ch, idx) => ({ id: idx, ch, used: false }));
  }

  function goStep(idx) {
    if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
    state.stepIdx = Math.max(0, Math.min(BLOCKS.length - 1, idx));
    const blk = BLOCKS[state.stepIdx];
    if (blk.id === 'spell' && !state.tilePool.length) prepareSpellWord();

    const isFullStudio = blk.type === 'game3d'
      || (blk.id === 'spell' && state.spellView === 'studio')
      || (blk.id === 'battle' && state.battleView === 'studio');
    document.body.classList.toggle('real-game-mode', isFullStudio);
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
    else if (blk.id === 'spell') renderSpell(host);
    else if (blk.id === 'battle') renderBattle(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  /* BLOCK 1: Storybook Speaking Hook (5 min — Optional Clip Modal ONLY on click!) */
  function renderHook(host) {
    const gr = g();
    const beat = gr.storyBeats[state.storyBeat] || gr.storyBeats[0];
    host.innerHTML = `
      ${actionBar('Tap a Story Scene → read aloud &amp; tap “Say It Together!”', 'Act out the move &amp; shout the chant loud together!')}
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
          <h2 class="stage-title">${gr.worldName}</h2>
          <p class="stage-sub">${gr.storyIntro}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="hook-yt-song">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            <span>YouTube Song Video</span>
          </button>
          <button class="ui-btn ui-btn-blue ui-btn-sm" id="hook-watch-clip">
            <span>Watch Short Story Clip</span>
          </button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="hook-story-voice">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Hear Full Story</span>
          </button>
          <span class="badge-pill">5 min · Speaking Warm-Up</span>
        </div>
      </div>
      <div class="hook-layout">
        <div class="hook-hero card-pop-in">
          <div class="hook-art-stage">
            <div class="art-pedestal"></div>
            <img src="${beat.img}" alt="${beat.title}" loading="lazy" decoding="async">
          </div>
          <div class="hook-chant-box ${state.chantLit ? 'lit' : ''}" id="hook-chant-box">
            <div class="hook-chant-label">Say It Together! (Whole Class)</div>
            <div class="hook-chant-text">“${beat.chant}”</div>
            <div class="hook-btn-row">
              <button class="ui-btn ui-btn-pink ui-btn-sm" id="btn-say-together">
                <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <span>Say It Together! (+5 Lantern)</span>
              </button>
              <button class="ui-btn ui-btn-green ui-btn-sm" id="btn-warmup-chant">Class Warm-Up Chant</button>
            </div>
          </div>
        </div>
        <div class="story-cards">
          ${gr.storyBeats.map((b, i) => `
            <div class="story-beat card-pop-in ${i === state.storyBeat ? 'active' : ''}" data-beat="${i}" style="animation-delay:${i * 55}ms">
              <h4>${b.title}</h4>
              <p>${b.text}</p>
              <div class="story-tpr">${b.tpr}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    $('hook-yt-song').onclick = () => openYouTubeModal();
    $('hook-watch-clip').onclick = () => openVideoModal();
    $('hook-story-voice').onclick = () => A.speakClip(gr.storyClip, gr.storyIntro);
    $('btn-say-together').onclick = () => {
      state.chantLit = true;
      state.completed.hook = true;
      A.playSuccess();
      A.speakClip(null, beat.chant);
      addLantern(5);
      triggerSparkle($('hook-chant-box'));
      showToast('Great Whole-Class Speaking! +5 Lantern');
      renderStepRail();
      const box = $('hook-chant-box');
      if (box) box.classList.add('lit');
    };
    $('btn-warmup-chant').onclick = () => {
      A.playApplause();
      A.speakClip(null, gr.warmupChant);
      showToast(gr.warmupChant);
    };
    host.querySelectorAll('.story-beat').forEach((el) => {
      el.onclick = () => {
        state.storyBeat = Number(el.dataset.beat);
        state.chantLit = false;
        state.completed.hook = true;
        A.playTap();
        A.speakClip(null, gr.storyBeats[state.storyBeat].text);
        renderStepRail();
        renderHook(host);
      };
    });
  }

  /* BLOCK 2: Question Words Sprint (3 min — ZERO Auto-Advance!) */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    host.innerHTML = `
      ${actionBar('Tap Listen → call active team to tap the answer → tap Next', 'Point to the Question Word, answer, &amp; shout the full sentence!')}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words Sprint</h2>
          <p class="stage-sub">${g().label} · ${curTeam().name}’s Turn · Question ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Listen</span>
          </button>
          <span class="badge-pill">3 min · Exam D2</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Match the Question Word</span>
          <div class="qw-big">${item.q}</div>
          <div class="qw-clue">“${item.clue}”</div>
        </div>
        <div class="qw-choices">
          ${item.options.map((opt) => `
            <button class="choice-card ${state.qwSolved && opt === item.answer ? 'correct' : ''}" data-opt="${opt}">${opt}</button>
          `).join('')}
        </div>
      </div>
      ${state.qwSolved ? `
        <div class="qw-speak-banner">
          <div class="qw-speak-text">Say Together: “${item.speakModel}”</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-say-model">Hear Sentence</button>
            <button class="ui-btn ui-btn-green ui-btn-sm" id="qw-next-btn">${state.qwIdx < items.length - 1 ? 'Next Question →' : 'Go to Word & Speak Lab →'}</button>
          </div>
        </div>
      ` : ''}
    `;
    $('qw-hear').onclick = () => A.speakClip(item.clip, item.q + ' ' + item.clue);
    if ($('qw-say-model')) {
      $('qw-say-model').onclick = () => A.speakClip(null, item.speakModel);
    }
    if ($('qw-next-btn')) {
      $('qw-next-btn').onclick = () => {
        state.qwSolved = false;
        if (state.qwIdx < items.length - 1) {
          state.qwIdx++;
          renderQW(host);
        } else {
          state.completed.qw = true;
          state.qwIdx = 0;
          A.playFanfare();
          goStep(2);
        }
      };
    }
    host.querySelectorAll('.choice-card').forEach((btn) => {
      btn.onclick = () => {
        if (state.qwSolved) return;
        if (btn.dataset.opt === item.answer) {
          state.qwSolved = true;
          state.completed.qw = true;
          A.playSuccess();
          addTeamPts(curTeam().id, 10);
          triggerSparkle(btn);
          showToast(`+10 ${curTeam().name}! Now say it together!`);
          advanceTurn();
          addLantern(4);
          renderStepRail();
          renderQW(host);
        } else {
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble', 'dimmed');
          A.playSoftFail();
          A.speakClip('nice_try', 'Good try! Look at the question word again.');
        }
      };
    });
  }

  /* BLOCK 3: Word Vault Lab — Studio Lantern Catch 2D + Classic Spell Workbench (8 min) */
  function renderSpell(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const studioUrl = `../games/arcade2d/lantern-catch.html?grade=${gradeNum}&v=20261209studio1`;
    document.body.classList.toggle('real-game-mode', state.spellView === 'studio');

    if (state.spellView === 'studio') {
      host.innerHTML = `
        <div class="game3d-bar">
          <div class="game3d-cues">
            <span class="cue-pill cue-teacher"><span class="cue-tag">Word Vault Lab:</span><span>Catch the floating 3D lantern &amp; read the sentence aloud!</span></span>
          </div>
          <div class="game3d-tabs">
            <button class="ui-btn ui-btn-gold ui-btn-sm" id="spell-tab-studio">Lantern Catch Studio</button>
            <button class="ui-btn ui-btn-ghost ui-btn-sm" id="spell-tab-classic">Spell Vault Workbench</button>
            <a class="ui-btn ui-btn-green ui-btn-sm" href="${studioUrl}" target="_blank" rel="noopener">
              <svg class="ic" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>Open Full Screen</span>
            </a>
          </div>
        </div>
        <div class="real-game-frame-wrap">
          <iframe class="real-game-iframe" src="${studioUrl}" title="Lantern Treasure Vault 2D" allow="autoplay; fullscreen" allowfullscreen></iframe>
        </div>
      `;
      $('spell-tab-classic').onclick = () => {
        state.spellView = 'classic';
        A.playTap();
        renderSpell(host);
      };
      return;
    }

    const words = g().words;
    const item = words[state.wordIdx] || words[0];
    if (!state.filledSlots.length) prepareSpellWord();

    const wordKey = state.grade + ':' + state.wordIdx;
    const nextBlankIdx = state.filledSlots.findIndex((s) => s.kind === 'blank' && !s.ch);
    const isSolved = !state.filledSlots.some((s) => s.kind === 'blank' && !s.ch);
    const isChestOpen = !state.spotlightMode || isSolved || !!state.chestOpen[wordKey];

    const ladderText = state.ladderStage === 0
      ? item.sentenceFrame
      : state.ladderStage === 1
        ? item.pairPrompt
        : item.soloChallenge;

    host.innerHTML = `
      ${actionBar('Tap Shine Spotlight → let class guess → Open Chest → spell &amp; speak!', 'Guess the shadow, shout the word 2×, then climb the Speaking Ladder!')}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Mystery Silhouette Spotlight &amp; Treasure Vault</h2>
          <p class="stage-sub">Vault Chest ${state.wordIdx + 1} of ${words.length} · ${curTeam().name}’s Turn</p>
        </div>
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-gold ui-btn-sm" id="spell-tab-studio">Lantern Catch Studio</button>
          <button class="ui-btn ui-btn-sm ${state.spotlightMode ? 'ui-btn-gold' : 'ui-btn-ghost'}" id="toggle-spotlight">Spotlight ${state.spotlightMode ? 'ON' : 'OFF'}</button>
          <button class="ui-btn ui-btn-sm ${state.spellMode === 'vowels' ? 'ui-btn-blue' : 'ui-btn-ghost'}" id="mode-vowels">Missing Vowels</button>
          <button class="ui-btn ui-btn-sm ${state.spellMode === 'full' ? 'ui-btn-blue' : 'ui-btn-ghost'}" id="mode-full">Full Word Tiles</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="spell-hear">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Hear Word</span>
          </button>
        </div>
      </div>

      <div class="spell-layout">
        <div class="art-frame vault-art-frame card-pop-in">
          <div class="art-viewport vault-viewport ${isChestOpen ? 'chest-opened' : (state.spotlightPeek ? 'spotlight-dark spotlight-peek' : 'spotlight-dark')}" id="vault-viewport" title="Tap to shine spotlight or open chest">
            <div class="vault-chest-lid ${isChestOpen ? 'popped' : ''}">🔒 Mystery Vault #${state.wordIdx + 1}</div>
            ${!isChestOpen ? '<div class="vault-spotlight-beam"></div>' : ''}
            <div class="art-pedestal"></div>
            <img class="vault-img" src="${item.img}" alt="${item.word}" loading="lazy" decoding="async">
          </div>
          <div class="vault-controls-row">
            ${!isChestOpen ? `
              <button class="ui-btn ui-btn-blue ui-btn-sm" id="btn-shine-beam">🔦 Shine Beam</button>
              <button class="ui-btn ui-btn-gold ui-btn-sm" id="btn-open-chest">🗝️ Pop Chest Open!</button>
            ` : `
              <span class="badge-pill" style="background:#FFF3C4;color:#6B3A00;border-color:#E09A1F">✨ ${isSolved ? '✓ ' + item.word + ' Unlocked!' : 'Treasure Revealed! Now Spell It!'}</span>
            `}
          </div>
          <div class="art-caption">${isSolved ? '✓ ' + item.word + '!' : (isChestOpen ? 'Rescue Word ' + (state.wordIdx + 1) + ' of ' + words.length + ' · Say it aloud!' : 'Who can guess this shadow? Tap Shine Beam!')}</div>
        </div>

        <div class="spell-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="word-dots">
              ${words.map((w, idx) => {
                const key = state.grade + ':' + idx;
                return `<button class="word-dot ${idx === state.wordIdx ? 'active' : ''} ${state.solvedWords[key] ? 'solved' : ''}" data-widx="${idx}">#${idx + 1}</button>`;
              }).join('')}
            </div>
            <button class="ui-btn ui-btn-ghost ui-btn-sm" id="spell-reset">Reset Tiles</button>
          </div>

          <div class="spell-hint">${item.hint}</div>

          <div class="slots-row">
            ${state.filledSlots.map((s) => {
              if (s.kind === 'space') return `<div class="letter-slot space-slot"></div>`;
              if (s.kind === 'given') return `<div class="letter-slot given">${s.ch}</div>`;
              return `<div class="letter-slot ${s.ch ? 'filled' : ''}">${s.ch || '_'}</div>`;
            }).join('')}
          </div>

          <div class="tiles-row">
            ${state.tilePool.map((t) => `
              <button class="letter-tile ${t.used ? 'used' : ''}" data-tid="${t.id}">${t.ch}</button>
            `).join('')}
          </div>

          <!-- 3-Stage Speaking Ladder (Always Visible so teacher controls speaking pace!) -->
          <div class="speaking-ladder">
            <div class="ladder-tabs" role="tablist">
              <button class="ladder-tab ${state.ladderStage === 0 ? 'active' : ''}" data-stage="0">1. Whole Class</button>
              <button class="ladder-tab ${state.ladderStage === 1 ? 'active' : ''}" data-stage="1">2. Pair Speak</button>
              <button class="ladder-tab ${state.ladderStage === 2 ? 'active' : ''}" data-stage="2">3. Solo / 1v1</button>
            </div>
            <div class="ladder-frame">“${ladderText}”</div>
            <div class="ladder-actions">
              <button class="ui-btn ui-btn-teal ui-btn-sm" id="ladder-hear">Hear Sentence</button>
              <button class="ui-btn ui-btn-pink ui-btn-sm" id="ladder-award">+10 ${curTeam().name}</button>
              <button class="ui-btn ${isSolved ? 'ui-btn-green' : 'ui-btn-ghost'} ui-btn-sm" id="spell-next-word">
                ${state.wordIdx < words.length - 1 ? 'Next Chest →' : 'Go to 1v1 Mic Battle →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    if ($('spell-tab-studio')) {
      $('spell-tab-studio').onclick = () => {
        state.spellView = 'studio';
        A.playTap();
        renderSpell(host);
      };
    }
    $('toggle-spotlight').onclick = () => {
      state.spotlightMode = !state.spotlightMode;
      state.spotlightPeek = false;
      A.playTap();
      renderSpell(host);
    };
    const shineFn = () => {
      state.spotlightPeek = !state.spotlightPeek;
      A.playTilePop(2);
      renderSpell(host);
    };
    const openFn = () => {
      state.chestOpen[wordKey] = true;
      state.spotlightPeek = false;
      A.playSuccess();
      triggerSparkle($('vault-viewport'));
      showToast('🗝️ Treasure Chest Popped Open!');
      renderSpell(host);
    };
    if ($('btn-shine-beam')) $('btn-shine-beam').onclick = shineFn;
    if ($('btn-open-chest')) $('btn-open-chest').onclick = openFn;
    $('vault-viewport').onclick = () => {
      if (!isChestOpen) {
        if (!state.spotlightPeek) shineFn();
        else openFn();
      } else {
        A.speakClip(item.clip, item.word);
      }
    };
    $('mode-vowels').onclick = () => { state.spellMode = 'vowels'; prepareSpellWord(); renderSpell(host); };
    $('mode-full').onclick = () => { state.spellMode = 'full'; prepareSpellWord(); renderSpell(host); };
    $('spell-reset').onclick = () => { prepareSpellWord(); A.playTap(); renderSpell(host); };
    $('spell-hear').onclick = () => A.speakClip(item.clip, item.word + '. ' + item.sentenceFrame);
    $('ladder-hear').onclick = () => A.speakClip(null, item.sentenceFrame);
    $('ladder-award').onclick = () => {
      A.playSuccess();
      addTeamPts(curTeam().id, 10);
      addLantern(3);
      showToast(`Great Speaking! +10 ${curTeam().name}`);
      advanceTurn();
      renderSpell(host);
    };
    $('spell-next-word').onclick = () => {
      state.ladderStage = 0;
      state.spotlightPeek = false;
      if (state.wordIdx < words.length - 1) {
        state.wordIdx++;
        prepareSpellWord();
        renderSpell(host);
      } else {
        state.completed.spell = true;
        renderStepRail();
        goStep(3);
      }
    };
    host.querySelectorAll('.ladder-tab').forEach((tab) => {
      tab.onclick = () => {
        state.ladderStage = Number(tab.dataset.stage) || 0;
        A.playTap();
        renderSpell(host);
      };
    });
    host.querySelectorAll('[data-widx]').forEach((b) => {
      b.onclick = () => {
        state.wordIdx = Number(b.dataset.widx);
        state.ladderStage = 0;
        state.spotlightPeek = false;
        prepareSpellWord();
        renderSpell(host);
      };
    });

    host.querySelectorAll('.letter-tile').forEach((btn) => {
      btn.onclick = () => {
        if (nextBlankIdx < 0) return;
        const tile = state.tilePool.find((x) => x.id === Number(btn.dataset.tid));
        if (!tile || tile.used) return;
        const slot = state.filledSlots[nextBlankIdx];
        if (tile.ch.toUpperCase() === slot.target.toUpperCase()) {
          tile.used = true;
          slot.ch = slot.target;
          const filledCount = state.filledSlots.filter((s) => s.kind === 'blank' && s.ch).length;
          A.playTilePop(filledCount);
          const remaining = state.filledSlots.some((s) => s.kind === 'blank' && !s.ch);
          if (!remaining) {
            state.solvedWords[wordKey] = true;
            state.chestOpen[wordKey] = true;
            state.completed.spell = true;
            renderStepRail();
            A.playSuccess();
            A.speakClip(item.clip, item.word);
            addTeamPts(curTeam().id, 10);
            triggerSparkle($('stage-card'));
            showToast(`${item.word} Rescued! Now climb the Speaking Ladder!`);
            addLantern(4);
          }
          renderSpell(host);
        } else {
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble');
          A.playSoftFail();
        }
      };
    });
  }

  /* BLOCK 4: 1v1 Word Duel — Studio Speaking Battle 2D + Classic Prompts (5 min) */
  function renderBattle(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const studioUrl = `../games/arcade2d/speaking-battle.html?grade=${gradeNum}&v=20261209studio1`;
    document.body.classList.toggle('real-game-mode', state.battleView === 'studio');

    if (state.battleView === 'studio') {
      host.innerHTML = `
        <div class="game3d-bar">
          <div class="game3d-cues">
            <span class="cue-pill cue-teacher"><span class="cue-tag">1v1 Word Duel:</span><span>Speak the full sentence first, then reveal the gold tile!</span></span>
          </div>
          <div class="game3d-tabs">
            <button class="ui-btn ui-btn-gold ui-btn-sm" id="battle-tab-studio">Speaking Battle Studio</button>
            <button class="ui-btn ui-btn-ghost ui-btn-sm" id="battle-tab-classic">Classic 1v1 Prompts</button>
            <a class="ui-btn ui-btn-green ui-btn-sm" href="${studioUrl}" target="_blank" rel="noopener">
              <svg class="ic" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>Open Full Screen</span>
            </a>
          </div>
        </div>
        <div class="real-game-frame-wrap">
          <iframe class="real-game-iframe" src="${studioUrl}" title="Live Speaking Battle 2D" allow="autoplay; fullscreen" allowfullscreen></iframe>
        </div>
      `;
      $('battle-tab-classic').onclick = () => {
        state.battleView = 'classic';
        A.playTap();
        renderBattle(host);
      };
      return;
    }

    const prompts = g().micBattle;
    const item = prompts[state.battleIdx] || prompts[0];
    host.innerHTML = `
      ${actionBar('Pick 2 students (1 vs 1) → toggle Clue if needed → tap Team +10', 'Stand up, look at the 3D picture, &amp; say a FULL English sentence!')}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Live Speaking Showdown · 1 vs 1 Mic Battle</h2>
          <p class="stage-sub">${item.title} · Prompt ${state.battleIdx + 1} of ${prompts.length}</p>
        </div>
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-gold ui-btn-sm" id="battle-tab-studio">Speaking Battle Studio</button>
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="battle-prev" ${state.battleIdx === 0 ? 'disabled' : ''}>← Prev</button>
          <button class="ui-btn ui-btn-green ui-btn-sm" id="battle-next">${state.battleIdx < prompts.length - 1 ? 'Next Prompt →' : 'Go to 3D Arena →'}</button>
        </div>
      </div>

      <div class="battle-layout">
        <div class="art-frame card-pop-in">
          <div class="art-viewport">
            <div class="art-pedestal"></div>
            <img src="${item.img}" alt="${item.targetWord}" loading="lazy" decoding="async">
          </div>
          <div class="art-caption">Target Word: ${item.targetWord}</div>
        </div>

        <div class="battle-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="word-dots">
              ${prompts.map((p, idx) => {
                const key = state.grade + ':' + idx;
                return `<button class="word-dot ${idx === state.battleIdx ? 'active' : ''} ${state.battleDone[key] ? 'solved' : ''}" data-bidx="${idx}">#${idx + 1}</button>`;
              }).join('')}
            </div>
            <span class="badge-pill">5 min · Teacher Paced</span>
          </div>

          <p class="battle-prompt">${item.prompt}</p>

          <div class="battle-clue ${state.battleClueOn ? 'show' : ''}" id="battle-clue">
            Sentence Clue: “${item.clue}”
          </div>

          <div class="battle-controls">
            <button class="ui-btn ui-btn-teal ui-btn-sm" id="battle-hear">
              <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>Hear Model Voice</span>
            </button>
            <button class="ui-btn ui-btn-ghost ui-btn-sm" id="battle-toggle-clue">
              <span>${state.battleClueOn ? 'Hide Sentence Clue' : 'Show Sentence Clue'}</span>
            </button>
          </div>

          <div class="monster-cheer-row">
            ${D.teams.map((t) => `
              <button class="monster-cheer-btn team-${t.id}" data-cheer="${t.id}" data-tname="${t.name}">
                <span class="monster-cheer-stage">
                  <span class="monster-cheer-disc"></span>
                  <img src="${t.mascot}" alt="${t.name}">
                </span>
                <div>
                  <b>${t.name}</b>
                  <small>+10 Spoke!</small>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    if ($('battle-tab-studio')) {
      $('battle-tab-studio').onclick = () => {
        state.battleView = 'studio';
        A.playTap();
        renderBattle(host);
      };
    }
    $('battle-hear').onclick = () => A.speakClip(item.clip, item.model);
    $('battle-toggle-clue').onclick = () => {
      state.battleClueOn = !state.battleClueOn;
      A.playTap();
      renderBattle(host);
    };
    $('battle-prev').onclick = () => {
      if (state.battleIdx > 0) {
        state.battleIdx--;
        state.battleClueOn = false;
        renderBattle(host);
      }
    };
    $('battle-next').onclick = () => {
      state.battleClueOn = false;
      if (state.battleIdx < prompts.length - 1) {
        state.battleIdx++;
        renderBattle(host);
      } else {
        state.completed.battle = true;
        renderStepRail();
        goStep(4);
      }
    };
    host.querySelectorAll('[data-bidx]').forEach((b) => {
      b.onclick = () => {
        state.battleIdx = Number(b.dataset.bidx);
        state.battleClueOn = false;
        renderBattle(host);
      };
    });
    host.querySelectorAll('[data-cheer]').forEach((btn) => {
      btn.onclick = () => {
        state.battleDone[state.grade + ':' + state.battleIdx] = true;
        state.completed.battle = true;
        renderStepRail();
        addTeamPts(btn.dataset.cheer, 10);
        addLantern(4);
        A.playSuccess();
        triggerSparkle(btn);
        showToast(`${btn.dataset.tname} Spoke! +10`);
        renderBattle(host);
      };
    });
  }

  /* BLOCK 5: 2D Lantern Word Catcher Arcade + Flagship 3D Arena (5 min — Fullscreen-Ready) */
  function renderGame3D(host) {
    const gradeNum = state.grade === 'g4' ? '4' : '3';
    const arcadeUrl = `../games/arcade2d/lantern-catch.html?grade=${gradeNum}&v=20261209studio1`;
    const arcadeFullUrl = `../games/arcade2d/lantern-catch.html?grade=${gradeNum}&v=20261209studio1`;
    const curG = GAMES_3D.find((x) => x.id === state.game3dId) || GAMES_3D[0];
    const url3d = `${curG.path}?teams=4&rounds=2&board=1&set=${encodeURIComponent(g().setId)}`;
    const launchUrl = state.arenaMode === 'game3d' ? url3d : arcadeFullUrl;

    state.completed.game3d = true;
    addLantern(12);
    renderStepRail();

    const words = g().words;
    const targetWord = words[state.nativeCatchIdx % words.length];
    const decoys = words.filter((_, i) => i !== (state.nativeCatchIdx % words.length)).slice(0, 3);
    const choices = [targetWord, ...decoys].sort((a, b) => a.word.localeCompare(b.word));

    host.innerHTML = `
      <div class="game3d-bar">
        <div class="game3d-cues">
          <span class="cue-pill cue-teacher"><span class="cue-tag">👩‍🏫 Teacher:</span><span>Play 2D Lantern Catch or switch to 3D Arena</span></span>
          <span class="action-arrow">→</span>
          <span class="cue-pill cue-class"><span class="cue-tag">🧒 Class:</span><span>Shout the word aloud → catch the matching lantern!</span></span>
        </div>
        <div class="game3d-tabs">
          <button class="ui-btn ui-btn-sm ${state.arenaMode === 'arcade2d' ? 'ui-btn-gold' : 'ui-btn-ghost'}" id="tab-arcade2d">🕹️ 2D Lantern Catch</button>
          <button class="ui-btn ui-btn-sm ${state.arenaMode === 'native2d' ? 'ui-btn-teal' : 'ui-btn-ghost'}" id="tab-native2d">⚡ Quick Native Catch</button>
          ${GAMES_3D.map((gm) => `
            <button class="ui-btn ui-btn-sm ${state.arenaMode === 'game3d' && gm.id === curG.id ? 'ui-btn-blue' : 'ui-btn-ghost'}" data-g3d="${gm.id}">${gm.label}</button>
          `).join('')}
          <a class="ui-btn ui-btn-green ui-btn-sm" href="${launchUrl}" target="_blank" rel="noopener">
            <svg class="ic" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            <span>Open Full Screen</span>
          </a>
        </div>
      </div>
      <div class="real-game-frame-wrap" id="arena-host">
        ${state.arenaMode === 'game3d' ? `
          <iframe class="real-game-iframe" src="${url3d}" title="${curG.label}" allow="autoplay; fullscreen" allowfullscreen></iframe>
        ` : state.arenaMode === 'native2d' ? `
          <div class="native-catch-arena">
            <div class="native-catch-prompt">
              <span>🔦 Catch the Lantern for: “${targetWord.hint}” (${curTeam().name}’s Turn)</span>
              <button class="ui-btn ui-btn-coral ui-btn-sm" id="native-hear-btn">🔊 Hear Word</button>
            </div>
            <div class="native-lantern-grid">
              ${choices.map((c) => `
                <button class="native-lantern-card" data-catch-word="${c.word}">
                  <img src="${c.img}" alt="${c.word}" loading="lazy" decoding="async">
                  <span>${c.word}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : `
          <iframe class="real-game-iframe" id="arcade2d-iframe" title="2D Lantern Word Catcher" allow="autoplay; fullscreen" allowfullscreen></iframe>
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
      if ($('native-hear-btn')) $('native-hear-btn').onclick = () => A.speakClip(targetWord.clip, targetWord.word);
      host.querySelectorAll('[data-catch-word]').forEach((card) => {
        card.onclick = () => {
          if (card.dataset.catchWord === targetWord.word) {
            A.playSuccess();
            A.speakClip(targetWord.clip, targetWord.word);
            addTeamPts(curTeam().id, 10);
            addLantern(4);
            triggerSparkle(card);
            showToast(`🔦 Caught ${targetWord.word}! +10 ${curTeam().name}`);
            advanceTurn();
            state.nativeCatchIdx = (state.nativeCatchIdx + 1) % words.length;
            renderGame3D(host);
          } else {
            card.classList.remove('wobble');
            void card.offsetWidth;
            card.classList.add('wobble');
            A.playSoftFail();
          }
        };
      });
    }
  }

  /* BLOCK 6: Hands-On Back-Writing + Partner Speak & Write (5 min) */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx] || list[0];
    const words = g().words;
    host.innerHTML = `
      ${actionBar('Start 60s Timer → tap Reveal Answer → award +10 Team', 'Trace 1 word on partner’s back, say the sentence aloud, &amp; write!')}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Partner Speak, Back-Write &amp; Unscramble</h2>
          <p class="stage-sub">Round ${state.hoIdx + 1} of ${list.length} · ${item.modeLabel}</p>
        </div>
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ho-timer">${state.hoSec}s Timer</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">Reveal Answer</button>
          <button class="ui-btn ui-btn-pink ui-btn-sm" id="ho-award">+10 ${curTeam().name}</button>
          <button class="ui-btn ui-btn-green ui-btn-sm" id="ho-next">${state.hoIdx < list.length - 1 ? 'Next Round →' : 'Exit Sentence →'}</button>
        </div>
      </div>
      <div class="scramble-bank">${item.scrambled.map((w) => `<div class="word-chip">${w}</div>`).join('')}</div>
      <div class="reveal-box ${state.hoRevealed ? 'show' : ''}" id="ho-answer">${item.answer}</div>
      <div class="tpr-banner"><b>Partner Action:</b> ${item.tpr}</div>
      <div class="mini-gallery">
        ${words.map((w) => `
          <button class="mini-word-card" data-clip="${w.clip}" data-word="${w.word}">
            <img src="${w.img}" alt="${w.word}" loading="lazy" decoding="async">
            <span>${w.word}</span>
          </button>
        `).join('')}
      </div>
    `;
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
      state.completed.handson = true;
      A.playSuccess();
      A.speakClip(null, item.answer);
      addLantern(8);
      renderStepRail();
      $('ho-answer').classList.add('show');
    };
    $('ho-award').onclick = () => {
      A.playSuccess();
      addTeamPts(curTeam().id, 10);
      showToast(`+10 ${curTeam().name}!`);
      advanceTurn();
      renderHandsOn(host);
    };
    $('ho-next').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
      if (state.hoIdx < list.length - 1) {
        state.hoIdx++; state.hoSec = 60; state.hoRevealed = false; renderHandsOn(host);
      } else {
        state.completed.handson = true; renderStepRail(); goStep(6);
      }
    };
    host.querySelectorAll('.mini-word-card').forEach((b) => {
      b.onclick = () => A.speakClip(b.dataset.clip, b.dataset.word);
    });
  }

  /* BLOCK 7: 4-Minute Speak-Then-Write Exit Sentence */
  function renderExit(host) {
    const ex = g().exit;
    host.innerHTML = `
      ${actionBar('Read Starter aloud → check 3 boxes → tap Award Writing XP!', 'Say your sentence to a partner first, then write it cleanly!')}
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Speak-Then-Write Exit Sentence</h2>
          <p class="stage-sub">Say 1 full sentence aloud, then write it in your notebook or Printable Exit Slip.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">Award Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">Printable Exit Slip</a>
        </div>
      </div>
      <div class="exit-board card-pop-in">
        <div class="season-reward-banner">${D.rewardReminder}</div>
        <div style="font-size:12.5px;font-weight:900;letter-spacing:0.06em;color:var(--ink-muted);text-transform:uppercase">Starter on the Board</div>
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
      if (window.EAALessonXp) window.EAALessonXp.ask({ grade: state.grade, lesson: 's2-makeup1', title: 'Make-Up 1 Words' });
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
        <h4>Printables</h4>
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
        state.storyBeat = 0; state.chantLit = false;
        state.qwIdx = 0; state.qwSolved = false;
        state.wordIdx = 0; state.ladderStage = 0;
        state.battleIdx = 0; state.battleClueOn = false;
        state.hoIdx = 0; state.hoRevealed = false;
        prepareSpellWord();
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
      if (!ev || !ev.data || !ev.data.type) return;
      if (ev.data.type === 'eaa:arcade-xp') {
        const xp = Math.max(1, Number(ev.data.xp) || 10);
        const activeTeam = curTeam();
        addTeamPts(activeTeam.id, xp);
        addLantern(5);
        const curBlk = BLOCKS[state.stepIdx];
        if (curBlk) state.completed[curBlk.id] = true;
        renderStepRail();
        advanceTurn();
        showToast(`+${xp} XP · ${activeTeam.name}!`);
        return;
      }
      if (ev.data.type !== 'eaa:request-fullscreen') return;
      const frameWrap = document.querySelector('.real-game-frame-wrap') || document.documentElement;
      if (ev.data.action === 'exit' || document.fullscreenElement) {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } else if (frameWrap && frameWrap.requestFullscreen) {
        frameWrap.requestFullscreen().catch(() => {});
      }
    });
    $('btn-guide').onclick = () => $('drawer-backdrop').classList.add('open');
    $('close-guide').onclick = () => $('drawer-backdrop').classList.remove('open');
    $('drawer-backdrop').onclick = (e) => { if (e.target === $('drawer-backdrop')) $('drawer-backdrop').classList.remove('open'); };
    if ($('close-video-modal')) $('close-video-modal').onclick = closeVideoModal;
    if ($('video-modal-backdrop')) {
      $('video-modal-backdrop').onclick = (e) => { if (e.target === $('video-modal-backdrop')) closeVideoModal(); };
    }
    if ($('close-yt-modal')) $('close-yt-modal').onclick = closeYouTubeModal;
    if ($('yt-modal-backdrop')) {
      $('yt-modal-backdrop').onclick = (e) => { if (e.target === $('yt-modal-backdrop')) closeYouTubeModal(); };
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeVideoModal(); closeYouTubeModal(); }
    });
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => {
      if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1);
      else { A.playFanfare(); addLantern(100); showToast('Make-Up Mission 1 Complete!'); }
    };

    const qg = new URLSearchParams(location.search).get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';

    prepareSpellWord();
    renderHeader();
    renderTeams();
    goStep(0);
  }

  window.addEventListener('DOMContentLoaded', init);
})();
