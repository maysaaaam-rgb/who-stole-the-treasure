/* Season 2 Make-Up Mission 3 Controller — "Steal From the Question!" 3-Point Q&A & 3-Sentence Picture Story Finale
   7 Blocks = 35 Minutes Exact (2 + 6 + 6 + 7 + 5 + 4 + 5 = 35m).
   Zero raw emoji chrome icons; soft-fail wobble only; 4-Team Monster cheer & Shared Lantern auto-charge. */
(function () {
  'use strict';
  const D = window.MAKEUP3_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'qw',       title: 'Q-Words',        mins: 2, type: 'story' },
    { id: 'video',    title: 'Steal Trick',    mins: 6, type: 'story' },
    { id: 'storylab', title: '3-Pt & Story',   mins: 6, type: 'story' },
    { id: 'game3d',   title: '3D Race Arena',  mins: 7, type: 'game3d' },
    { id: 'handson',  title: '3-Finger Strip', mins: 5, type: 'story' },
    { id: 'speak',    title: 'Star Chair',     mins: 4, type: 'story' },
    { id: 'exit',     title: 'Exit Story',     mins: 5, type: 'story' }
  ];

  const GAMES_3D = [
    { id: 'race',    label: 'Sprint Race 3D', path: '../games/race3d/index.html' },
    { id: 'board',   label: 'Park Board 3D',  path: '../games/board3d/index.html' },
    { id: 'penalty', label: 'Penalty 3D',     path: '../games/penalty3d/index.html' }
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
    labMode: 'd2', // 'd2' (Exam D2 3-Point Answers) | 'partf' (Exam Part F 3-Finger Picture Story)
    d2Idx: 0,
    d2Solved: false,
    solvedD2: {},
    fingerIdx: 0,
    fingerDone: [false, false, false],
    game3dId: 'race',
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoShown: [true, false, false],
    litLine: 0,
    wordBankOn: true,
    exitSlot: 0,
    exitFilled: ['', '', ''],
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

  function goStep(idx) {
    if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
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
    if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'video') renderVideo(host);
    else if (blk.id === 'storylab') renderStoryLab(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'speak') renderSpeak(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  /* BLOCK 1: Question Words & 3-Point Rule Sprint (2 min) */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words &amp; 3-Point Rule Sprint</h2>
          <p class="stage-sub">${g().label} · ${curTeam().name}’s Turn · Question ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">
            <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Listen</span>
          </button>
          <span class="badge-pill">2 min · Fixes Exam D2 &amp; F</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Win All 3 Points!</span>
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
          A.speakClip('nice_try', 'Good try! Look for the full 3-point sentence.');
        }
      };
    });
  }

  /* BLOCK 2: Veo Video & "Steal From the Question!" Magic-Trick Hook (6 min) */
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
          <button class="ui-btn ui-btn-sm ${state.videoMode === 'youtube' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="youtube">YouTube Song</button>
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

  /* BLOCK 3: Dual-Mode "Steal From the Question!" 3-Point Answers (Exam D2) & "3-Finger Picture Story" (Exam Part F) (6 min) */
  function renderStoryLab(host) {
    const isD2 = state.labMode === 'd2';
    const keys = ['A', 'B', 'C'];

    if (isD2) {
      const list = g().d2Questions;
      const item = list[state.d2Idx] || list[0];
      host.innerHTML = `
        <div class="stage-head">
          <div>
            <h2 class="stage-title">3-Point Answer Lab &amp; 3-Finger Picture Story</h2>
            <p class="stage-sub">Question ${state.d2Idx + 1} of ${list.length} · ${curTeam().name}’s Turn · Steal the gold words to pick the 3-Point Full Sentence!</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="ui-btn ui-btn-sm ui-btn-teal" id="mode-d2">3-Point Q&amp;A (Exam D2)</button>
            <button class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-partf">3-Finger Story (Exam F)</button>
            <button class="ui-btn ui-btn-coral ui-btn-sm" id="lab-hear">
              <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>Hear 3-Pt Answer</span>
            </button>
          </div>
        </div>
        <div class="storylab-layout">
          <div class="art-frame">
            <div class="art-viewport">
              <div class="art-pedestal"></div>
              <img src="${item.img}" alt="${item.shortLabel}">
            </div>
            <div class="art-caption">${item.examTag}</div>
          </div>
          <div class="lab-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="word-dots">
                ${list.map((q, idx) => {
                  const sk = state.grade + ':' + idx;
                  return `<button class="word-dot ${idx === state.d2Idx ? 'active' : ''} ${state.solvedD2[sk] ? 'solved' : ''}" data-qidx="${idx}">Q${idx + 1}</button>`;
                }).join('')}
              </div>
              <span class="badge-pill">1 Word = 1 Pt · Full Sentence = 3 Pts!</span>
            </div>
            <div class="steal-question-box">
              <div class="steal-q-text">${item.qHtml}</div>
              <div class="steal-tip">${item.tip}</div>
            </div>
            <div class="d2-options-col">
              ${item.options.map((opt, idx) => `
                <button class="d2-opt-btn ${state.d2Solved && opt.text === item.answer ? 'correct' : ''}" data-dopt="${opt.text}">
                  <span style="display:inline-flex;align-items:center;gap:10px">
                    <span class="opt-key">${keys[idx]}</span>
                    <span>${opt.text}</span>
                  </span>
                  <span class="pts-tag">${state.d2Solved ? opt.tag : 'Tap to Choose'}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      $('mode-d2').onclick = () => { state.labMode = 'd2'; renderStoryLab(host); };
      $('mode-partf').onclick = () => { state.labMode = 'partf'; renderStoryLab(host); };
      $('lab-hear').onclick = () => A.speakClip(item.clip, item.answer);
      host.querySelectorAll('[data-qidx]').forEach((b) => {
        b.onclick = () => { state.d2Idx = Number(b.dataset.qidx); state.d2Solved = false; renderStoryLab(host); };
      });
      host.querySelectorAll('.d2-opt-btn').forEach((btn) => {
        btn.onclick = () => {
          if (state.d2Solved) return;
          if (btn.dataset.dopt === item.answer) {
            state.d2Solved = true;
            state.solvedD2[state.grade + ':' + state.d2Idx] = true;
            state.completed.storylab = true;
            renderStepRail();
            renderStoryLab(host);
            A.playSuccess();
            A.speakClip(item.clip, item.answer);
            addTeamPts(curTeam().id, 10);
            showToast(`3-Point Full Sentence! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(4);
            setTimeout(() => {
              if (state.d2Idx < list.length - 1) {
                state.d2Idx++;
                state.d2Solved = false;
                renderStoryLab(host);
              }
            }, 1300);
          } else {
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble');
            A.playSoftFail();
          }
        };
      });
    } else {
      const ps = g().pictureStory;
      const step = ps.steps[state.fingerIdx] || ps.steps[0];
      host.innerHTML = `
        <div class="stage-head">
          <div>
            <h2 class="stage-title">${ps.title}</h2>
            <p class="stage-sub">${step.finger} · ${curTeam().name}’s Turn · Build 1 calm sentence per finger!</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="ui-btn ui-btn-sm ui-btn-ghost" id="mode-d2">3-Point Q&amp;A (Exam D2)</button>
            <button class="ui-btn ui-btn-sm ui-btn-teal" id="mode-partf">3-Finger Story (Exam F)</button>
            <button class="ui-btn ui-btn-coral ui-btn-sm" id="lab-hear">
              <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>Hear Story Line</span>
            </button>
          </div>
        </div>
        <div class="storylab-layout">
          <div class="art-frame">
            <div class="art-viewport" style="padding:8px">
              <img class="${ps.isScenePhoto ? 'scene-photo' : ''}" src="${ps.img}" alt="${ps.title}">
            </div>
            <div class="art-caption">${ps.examTag}</div>
          </div>
          <div class="lab-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="word-dots">
                ${ps.steps.map((st, idx) => `
                  <button class="word-dot ${idx === state.fingerIdx ? 'active' : ''} ${state.fingerDone[idx] ? 'solved' : ''}" data-fidx="${idx}">Finger ${idx + 1}</button>
                `).join('')}
              </div>
              <button class="ui-btn ui-btn-ghost ui-btn-sm" id="reset-story">Reset 3 Fingers</button>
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
              ${step.options.map((opt, idx) => `
                <button class="d2-opt-btn ${state.fingerDone[state.fingerIdx] && opt === step.answer ? 'correct' : ''}" data-fopt="${opt}">
                  <span style="display:inline-flex;align-items:center;gap:10px">
                    <span class="opt-key">${keys[idx]}</span>
                    <span>${opt}</span>
                  </span>
                  <span class="pts-tag">${opt === step.answer && state.fingerDone[state.fingerIdx] ? '✓ Added to Story' : 'Tap Sentence'}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      $('mode-d2').onclick = () => { state.labMode = 'd2'; renderStoryLab(host); };
      $('mode-partf').onclick = () => { state.labMode = 'partf'; renderStoryLab(host); };
      $('lab-hear').onclick = () => A.speakClip(step.clip, step.answer);
      $('reset-story').onclick = () => { state.fingerIdx = 0; state.fingerDone = [false, false, false]; A.playTap(); renderStoryLab(host); };
      host.querySelectorAll('[data-fidx]').forEach((b) => {
        b.onclick = () => { state.fingerIdx = Number(b.dataset.fidx); renderStoryLab(host); };
      });
      host.querySelectorAll('[data-fopt]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.fopt === step.answer) {
            state.fingerDone[state.fingerIdx] = true;
            state.completed.storylab = true;
            renderStepRail();
            renderStoryLab(host);
            A.playSuccess();
            A.speakClip(step.clip, step.answer);
            addTeamPts(curTeam().id, 10);
            showToast(`Finger ${state.fingerIdx + 1} Complete! +10 ${curTeam().name}`);
            advanceTurn();
            addLantern(5);
            setTimeout(() => {
              if (state.fingerIdx < ps.steps.length - 1) {
                state.fingerIdx++;
                renderStoryLab(host);
              }
            }, 1250);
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

  /* BLOCK 4: Flagship Real 3D Physics Mini-Game (7 min — Sprint Race 3D / Park Board 3D / Penalty 3D) */
  function renderGame3D(host) {
    const curG = GAMES_3D.find((x) => x.id === state.game3dId) || GAMES_3D[0];
    const url = `${curG.path}?teams=4&rounds=2&board=1&set=${encodeURIComponent(g().setId)}`;
    state.completed.game3d = true;
    addLantern(16);
    renderStepRail();
    host.innerHTML = `
      <div class="game3d-bar">
        <div style="font-size:14px;font-weight:800;color:#2B1E12">Flagship 3D Make-Up Finale Arena · Question Set: <code>${g().setId}</code></div>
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

  /* BLOCK 5: Hands-On 3-Finger Story Strips & Pair Storytelling + Book Moment (5 min) */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx] || list[0];
    const d2List = g().d2Questions;
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">3-Finger Story Strips &amp; Pair Coach</h2>
          <p class="stage-sub">Story ${state.hoIdx + 1} of ${list.length} · ${item.modeLabel} · Tap each Finger Card to reveal &amp; hear!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="badge-pill">${g().bookBadge}</span>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ho-timer">${state.hoSec}s Timer</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">Show All 3 Lines</button>
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-next">${state.hoIdx < list.length - 1 ? 'Next Story' : 'Star Chair →'}</button>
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
      <div class="tpr-banner"><b>Pair Storytelling &amp; Whiteboards:</b> ${item.tpr}</div>
      <div class="mini-gallery">
        ${d2List.map((q) => `
          <button class="mini-word-card" data-clip="${q.clip}" data-ans="${q.answer}">
            <img src="${q.img}" alt="${q.shortLabel}">
            <span>${q.shortLabel}</span>
          </button>
        `).join('')}
      </div>
    `;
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
      state.hoShown = [true, true, true];
      state.completed.handson = true;
      A.playSuccess();
      A.speakClip(null, item.lines.map((x) => x[1]).join(' '));
      addLantern(10);
      renderStepRail();
      renderHandsOn(host);
    };
    $('ho-next').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
      if (state.hoIdx < list.length - 1) {
        state.hoIdx++; state.hoSec = 60; state.hoShown = [true, false, false]; renderHandsOn(host);
      } else {
        state.completed.handson = true; renderStepRail(); goStep(5);
      }
    };
    host.querySelectorAll('.mini-word-card').forEach((b) => {
      b.onclick = () => A.speakClip(b.dataset.clip, b.dataset.ans);
    });
  }

  /* BLOCK 6: Author's Star Chair 3-Sentence Showdown + 4-Team Monster Cheer Stage (4 min) */
  function renderSpeak(host) {
    const lines = g().speaking;
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Author’s Star Chair · 3-Sentence Story Showdown</h2>
          <p class="stage-sub">Tap a line to hear the model voice, then tap each Team Monster when their team performs!</p>
        </div>
        <span class="badge-pill">4 min · 3-Sentence Story</span>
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

  /* BLOCK 7: 5-Minute 3-Sentence Exit Story Strip + Quiet Word Bank + Writing XP + Exit Slip */
  function renderExit(host) {
    const ex = g().exit;
    const lines = ex.lines || [
      { tag: 'Finger 1', prefix: 'It is a ', suffix: '.' },
      { tag: 'Finger 2', prefix: 'It was in the ', suffix: '.' },
      { tag: 'Finger 3', prefix: 'Yesterday ', suffix: '!' }
    ];
    const hasFilled = state.exitFilled.some(Boolean);
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">5-Minute 3-Sentence Story Strip</h2>
          <p class="stage-sub">Write 1 calm sentence per finger in your notebook or Story Slip (tap a Word Bank chip to preview on the board!):</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${hasFilled ? `<button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-clr">Clear Blanks</button>` : ''}
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">Award Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" rel="noopener">Printable Story Slip</a>
        </div>
      </div>
      <div class="exit-board">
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
          <div class="word-bank-box">${ex.wordBank.map((w) => `<button type="button" class="wb-pill ${state.exitFilled.includes(w) ? 'used' : ''}" data-wb="${w}">${w}</button>`).join('')}</div>
        ` : ''}
        <div class="checklist-row">
          <button type="button" class="check-pill ${state.checks.cap ? 'checked' : ''}" data-chk="cap">${state.checks.cap ? '✓ ' : ''}3 Capital letters</button>
          <button type="button" class="check-pill ${state.checks.sp ? 'checked' : ''}" data-chk="sp">${state.checks.sp ? '✓ ' : ''}Finger spaces</button>
          <button type="button" class="check-pill ${state.checks.dot ? 'checked' : ''}" data-chk="dot">${state.checks.dot ? '✓ ' : ''}3 Full stops ( . ! )</button>
        </div>
        <div class="bonus-card">${ex.bonus}</div>
        <div style="margin-top:6px;font-size:13.5px;font-weight:700;color:#0D5456"><b>Lantern Floor Celebration:</b> ${ex.lanternFloorNote}</div>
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
      showToast('+10 Writing XP Story Finale!');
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
        <p>Saved in <code>lesson-plans/Season2-Week1-Makeup3-Full-Sentences-Story-Guide.docx</code> &amp; <code>.pdf</code>.</p>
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
        state.qwIdx = 0; state.storyBeat = 0; state.d2Idx = 0; state.d2Solved = false;
        state.fingerIdx = 0; state.fingerDone = [false, false, false];
        state.hoIdx = 0; state.hoShown = [true, false, false]; state.litLine = 0;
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
    $('btn-guide').onclick = () => $('drawer-backdrop').classList.add('open');
    $('close-guide').onclick = () => $('drawer-backdrop').classList.remove('open');
    $('drawer-backdrop').onclick = (e) => { if (e.target === $('drawer-backdrop')) $('drawer-backdrop').classList.remove('open'); };
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => {
      if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1);
      else { A.playFanfare(); addLantern(100); showToast('Make-Up Mission 3 Complete!'); }
    };

    const qg = new URLSearchParams(location.search).get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';

    renderHeader();
    renderTeams();
    goStep(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
