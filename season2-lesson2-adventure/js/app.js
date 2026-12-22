/* Season 2 Lesson 2 Controller — Unit 5 Adventure with Penalty3D, Race3D, and Board3D */
(function () {
  'use strict';
  const D = window.LESSON2_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'qw',      title: 'Q-Words',       mins: 2, type: 'story' },
    { id: 'video',   title: 'Veo Story',     mins: 6, type: 'story' },
    { id: 'pen3d',   title: 'Penalty 3D',    mins: 6, type: 'game3d', gamePath: '../games/penalty3d/index.html', setKey: 'setVocab', label: 'Real 3D Penalty Shootout' },
    { id: 'race3d',  title: 'Race 3D',       mins: 7, type: 'game3d', gamePath: '../games/race3d/index.html',    setKey: 'setStory', label: 'Real 3D Team Race' },
    { id: 'handson', title: 'Book & Strip',  mins: 5, type: 'story' },
    { id: 'board3d', title: 'Board 3D',      mins: 4, type: 'game3d', gamePath: '../games/board3d/index.html',   setKey: 'setMega',  label: 'Real 3D Adventure Board' },
    { id: 'exit',    title: 'Exit Sentence', mins: 5, type: 'story' }
  ];

  const state = {
    grade: 'g3', stepIdx: 0, completed: {}, lanternPct: 14,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },
    qwIdx: 0, videoMode: 'veo', storyBeat: 0, hoIdx: 0, hoSec: 60, hoTimer: null, hoRevealed: false, wordBankOn: true
  };

  const $ = (id) => document.getElementById(id);
  const g = () => D.grades[state.grade];

  function showToast(msg) {
    let t = $('world-toast');
    if (!t) { t = document.createElement('div'); t.id = 'world-toast'; t.className = 'hud3d-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._tid); t._tid = setTimeout(() => t.classList.remove('show'), 1200);
  }
  function addLantern(delta) {
    state.lanternPct = Math.min(100, state.lanternPct + delta);
    $('lantern-fill').style.width = state.lanternPct + '%';
    $('lantern-pct').textContent = state.lanternPct + '%';
  }
  function addTeamPts(teamId, pts) {
    state.scores[teamId] = (state.scores[teamId] || 0) + pts;
    const card = document.querySelector(`.team-card[data-team="${teamId}"]`);
    if (card) {
      const el = card.querySelector('.team-pts'); if (el) el.textContent = state.scores[teamId];
      const pop = document.createElement('span'); pop.className = 'pts-pop'; pop.textContent = `+${pts}`;
      card.appendChild(pop); setTimeout(() => pop.remove(), 750);
    }
    A.playTap();
  }
  function renderHeader() {
    document.querySelectorAll('.grade-btn').forEach((b) => b.classList.toggle('active', b.dataset.grade === state.grade));
    $('lantern-fill').style.width = state.lanternPct + '%';
    $('lantern-pct').textContent = state.lanternPct + '%';
    if ($('storybook-bg')) $('storybook-bg').style.backgroundImage = `url('${g().bgImg}')`;
  }
  function renderStepRail() {
    const rail = $('step-rail');
    rail.innerHTML = BLOCKS.map((s, i) => `
      <button class="step-pill ${i === state.stepIdx ? 'active' : ''} ${state.completed[s.id] ? 'done' : ''}" data-step="${i}" title="${s.title} (${s.mins}m)">
        <span class="step-num">${i + 1}</span>
        <span class="step-lbl">${s.title}</span>
        <span class="step-min">${s.mins}m</span>
      </button>
    `).join('');
    rail.querySelectorAll('.step-pill').forEach((btn) => { btn.onclick = () => goStep(Number(btn.dataset.step)); });
  }
  function renderTeams() {
    $('team-strip').innerHTML = D.teams.map((t) => `
      <div class="team-card" data-team="${t.id}">
        <span class="team-dot"></span><span class="team-name">${t.name}</span>
        <span class="team-pts">${state.scores[t.id] || 0}</span>
        <button class="team-plus" data-add="${t.id}" title="Award +5 team points">+5</button>
      </div>
    `).join('');
    $('team-strip').querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => addTeamPts(b.dataset.add, 5); });
  }
  function goStep(idx) {
    if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
    state.stepIdx = Math.max(0, Math.min(BLOCKS.length - 1, idx));
    const blk = BLOCKS[state.stepIdx];
    document.body.classList.toggle('real-game-mode', blk.type === 'game3d');
    if ($('stop-caption')) $('stop-caption').textContent = `Block ${state.stepIdx + 1} of 7 · ${g().worldName} · ${blk.title}`;
    renderStepRail(); renderStage(blk); renderGuideDrawer(blk);
    $('btn-prev').disabled = state.stepIdx === 0;
    const nextLbl = $('btn-next').querySelector('span');
    if (nextLbl) nextLbl.textContent = state.stepIdx === BLOCKS.length - 1 ? 'Finish Lesson' : 'Next Block';
  }
  function renderStage(blk) {
    const host = $('stage-card');
    if (blk.type === 'game3d') {
      const sid = g()[blk.setKey];
      const url = `${blk.gamePath}?teams=4&rounds=2&board=1&set=${encodeURIComponent(sid)}`;
      state.completed[blk.id] = true; addLantern(14); renderStepRail();
      host.innerHTML = `<div class="real-game-frame-wrap"><iframe class="real-game-iframe" src="${url}" title="${blk.label}" allow="autoplay; fullscreen"></iframe></div>`;
      return;
    }
    if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'video') renderVideo(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'exit') renderExit(host);
  }
  function renderQW(host) {
    const items = g().qwItems, item = items[state.qwIdx] || items[0];
    host.innerHTML = `
      <div class="stage-head">
        <div><h2 class="stage-title">Question Words Sprint</h2><p class="stage-sub">${g().worldName} · ${state.qwIdx + 1} of ${items.length}</p></div>
        <div style="display:flex;gap:8px;align-items:center"><button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">Listen</button><span class="badge-pill">2 min · Unit 5</span></div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box"><span class="badge-pill">Question Word</span><div class="qw-big">${item.q}</div><div class="qw-clue">“${item.clue}”</div></div>
        <div class="qw-choices">${item.options.map((opt) => `<button class="choice-card" data-opt="${opt}">${opt}</button>`).join('')}</div>
      </div>
    `;
    $('qw-hear').onclick = () => A.speakClip(null, item.q + '. ' + item.clue);
    host.querySelectorAll('.choice-card').forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.opt === item.answer) {
          btn.classList.add('correct'); A.playSuccess(); addLantern(5);
          setTimeout(() => { if (state.qwIdx < items.length - 1) { state.qwIdx++; renderQW(host); } else { state.completed.qw = true; state.qwIdx = 0; A.playFanfare(); goStep(1); } }, 650);
        } else { btn.classList.remove('wobble'); void btn.offsetWidth; btn.classList.add('wobble'); A.playSoftFail(); }
      };
    });
  }
  function renderVideo(host) {
    const gr = g();
    let mediaHtml = state.videoMode === 'veo'
      ? `<video controls playsinline poster="${gr.videoPoster}"><source src="${gr.videoSrc}" type="video/mp4"></video>`
      : (state.videoMode === 'youtube' ? `<iframe src="https://www.youtube-nocookie.com/embed/${gr.youtubeId}?rel=0" allowfullscreen></iframe>` : `<img src="${gr.bgImg}" alt="Storybook Scene">`);
    host.innerHTML = `
      <div class="stage-head">
        <div><h2 class="stage-title">${gr.worldName}</h2><p class="stage-sub">${gr.storyIntro}</p></div>
        <button class="ui-btn ui-btn-teal ui-btn-sm" id="story-voice">Listen Story</button>
      </div>
      <div class="video-tabs">
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'veo' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="veo">Veo Pixar Intro</button>
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'youtube' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="youtube">YouTube Warm-Up</button>
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'offline' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="offline">Offline Poster</button>
      </div>
      <div class="video-layout">
        <div class="video-shell">${mediaHtml}</div>
        <div class="story-cards">${gr.storyBeats.map((b, i) => `
          <div class="story-beat ${i === state.storyBeat ? 'active' : ''}" data-beat="${i}">
            <h4>${b.title}</h4><p>${b.text}</p>
            <div style="margin-top:5px;font-size:13px;font-weight:800;color:#B64F28">${b.tpr}</div>
          </div>`).join('')}</div>
      </div>
    `;
    $('story-voice').onclick = () => A.speakClip(null, gr.storyIntro);
    host.querySelectorAll('[data-vmode]').forEach((b) => { b.onclick = () => { state.videoMode = b.dataset.vmode; renderVideo(host); }; });
    host.querySelectorAll('.story-beat').forEach((el) => { el.onclick = () => { state.storyBeat = Number(el.dataset.beat); state.completed.video = true; addLantern(5); A.playTap(); renderStepRail(); renderVideo(host); }; });
  }
  function renderHandsOn(host) {
    const list = g().handsOn, item = list[state.hoIdx];
    host.innerHTML = `
      <div class="stage-head">
        <div><h2 class="stage-title">Book Check &amp; Mini-Whiteboard Scramble</h2><p class="stage-sub">Round ${state.hoIdx + 1} of ${list.length} · Check book pages 72–75, unscramble, and act it out!</p></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="badge-pill">Book pp. 72–75</span>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ho-timer">${state.hoSec}s Timer</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">Reveal</button>
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-next">${state.hoIdx < list.length - 1 ? 'Next' : 'Board 3D →'}</button>
        </div>
      </div>
      <div class="scramble-bank">${item.scrambled.map((w) => `<div class="word-chip">${w}</div>`).join('')}</div>
      <div class="reveal-box ${state.hoRevealed ? 'show' : ''}" id="ho-answer">${item.answer}</div>
      <div class="tpr-banner"><b>TPR Move:</b> ${item.tpr}</div>
      <div class="word-bank-box" style="margin-top:14px">${g().words.map((w) => `<button class="wb-pill" data-wb="${w}">${w}</button>`).join('')}</div>
    `;
    $('ho-timer').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; return; }
      state.hoSec = 60;
      state.hoTimer = setInterval(() => { state.hoSec--; if ($('ho-timer')) $('ho-timer').textContent = `${state.hoSec}s`; if (state.hoSec <= 0) { clearInterval(state.hoTimer); state.hoTimer = null; A.playBell(); } }, 1000);
    };
    $('ho-rev').onclick = () => { state.hoRevealed = true; state.completed.handson = true; A.playSuccess(); addLantern(6); renderStepRail(); $('ho-answer').classList.add('show'); };
    $('ho-next').onclick = () => { if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; } if (state.hoIdx < list.length - 1) { state.hoIdx++; state.hoSec = 60; state.hoRevealed = false; renderHandsOn(host); } else { state.completed.handson = true; renderStepRail(); goStep(5); } };
    host.querySelectorAll('[data-wb]').forEach((b) => { b.onclick = () => A.speakClip(null, b.dataset.wb); });
  }
  function renderExit(host) {
    const ex = g().exit;
    host.innerHTML = `
      <div class="stage-head">
        <div><h2 class="stage-title">5-Minute Exit Sentence</h2><p class="stage-sub">Write 1 complete Unit 5 sentence to earn Writing XP.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">Award Writing XP</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank">Printable Exit Slip</a>
        </div>
      </div>
      <div class="exit-board">
        <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;color:#6C5844;text-transform:uppercase">Starter on the Board</div>
        <div class="exit-starter">${ex.starter}</div>
        ${state.wordBankOn ? `<div class="word-bank-box">${ex.wordBank.map((w) => `<button class="wb-pill" data-wb="${w}">${w}</button>`).join('')}</div>` : ''}
        <div class="checklist-row"><span class="check-pill">Capital letter</span><span class="check-pill">Finger spaces</span><span class="check-pill">Full stop ( . )</span></div>
        <div class="bonus-card">${ex.bonus}</div>
        <div style="margin-top:10px;font-size:14px;font-weight:700;color:#0D5456"><b>Lantern Floor Homework:</b> ${ex.lanternFloorNote}</div>
      </div>
    `;
    $('ex-wb').onclick = () => { state.wordBankOn = !state.wordBankOn; renderExit(host); };
    $('ex-xp').onclick = () => { A.playFanfare(); addLantern(100); ['pink','blue','yellow','green'].forEach((t) => addTeamPts(t, 10)); if (window.EAALessonXp) window.EAALessonXp.ask({ grade: state.grade, lesson: 's2-lesson2', title: 'Lantern Lesson 2' }); };
    host.querySelectorAll('[data-wb]').forEach((b) => { b.onclick = () => A.speakClip(null, b.dataset.wb); });
    state.completed.exit = true; renderStepRail();
  }
  function renderGuideDrawer(blk) {
    const tg = D.teacherGuide;
    $('guide-body').innerHTML = `
      <div class="guide-box" style="background:#EDF9F9;border-color:rgba(23,126,126,0.3)"><h4>Current Block (${blk.title} · ${blk.mins} min)</h4><p><b>${tg.scripts[blk.id] || ''}</b></p></div>
      <div class="guide-box"><h4>Prep &amp; Materials</h4><ul>${tg.prep.map((p) => `<li>${p}</li>`).join('')}</ul></div>
      <div class="guide-box"><h4>3-Profile Support Tips</h4><ul>${tg.profiles.map((p) => `<li>${p}</li>`).join('')}</ul></div>
      <div class="guide-box"><h4>Principal Word &amp; PDF Lesson Plan</h4><p>Saved in <code>lesson-plans/Season2-Week1-Lesson2-Unit5-Adventure-Guide.docx</code> &amp; <code>.pdf</code>.</p>
        <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" style="margin-top:6px">Open Printable Exit Slip</a></div>
    `;
  }
  function init() {
    document.querySelectorAll('.grade-btn').forEach((btn) => { btn.onclick = () => { state.grade = btn.dataset.grade; state.qwIdx = 0; state.storyBeat = 0; state.hoIdx = 0; renderHeader(); goStep(state.stepIdx); }; });
    $('btn-music').onclick = () => { const on = A.toggleMusic(); $('btn-music').classList.toggle('is-on', on); };
    let lessonSecs = 35 * 60, lessonInt = null;
    $('btn-timer').onclick = () => {
      const lbl = $('timer-label');
      if (lessonInt) { clearInterval(lessonInt); lessonInt = null; $('btn-timer').classList.remove('is-on'); return; }
      $('btn-timer').classList.add('is-on');
      lessonInt = setInterval(() => { lessonSecs = Math.max(0, lessonSecs - 1); if (lbl) lbl.textContent = String(Math.floor(lessonSecs/60)).padStart(2,'0')+':'+String(lessonSecs%60).padStart(2,'0'); if (lessonSecs === 0) { clearInterval(lessonInt); lessonInt = null; $('btn-timer').classList.remove('is-on'); A.playBell(); } }, 1000);
    };
    $('sfx-bell').onclick = () => A.playBell();
    $('sfx-clap').onclick = () => A.playApplause();
    $('sfx-fanfare').onclick = () => A.playFanfare();
    $('btn-full').onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); };
    $('btn-guide').onclick = () => $('drawer-backdrop').classList.add('open');
    $('close-guide').onclick = () => $('drawer-backdrop').classList.remove('open');
    $('drawer-backdrop').onclick = (e) => { if (e.target === $('drawer-backdrop')) $('drawer-backdrop').classList.remove('open'); };
    $('btn-prev').onclick = () => goStep(state.stepIdx - 1);
    $('btn-next').onclick = () => { if (state.stepIdx < BLOCKS.length - 1) goStep(state.stepIdx + 1); else { A.playFanfare(); addLantern(100); showToast('Lesson 2 Complete!'); } };
    const qg = new URLSearchParams(location.search).get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';
    renderHeader(); renderTeams(); goStep(0);
  }
  window.addEventListener('DOMContentLoaded', init);
})();
