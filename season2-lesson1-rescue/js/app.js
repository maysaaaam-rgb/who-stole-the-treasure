/* Season 2 Storybook + Real 3D Physics Games Controller
   - Grade 3 = Ancient Egypt Storybook World · Grade 4 = Wonderland Storybook World
   - Blocks 3, 4, and 6 embed our REAL commercial 3D physics games (Bowling3D, Cannon3D, Tug3D)
     pre-loaded with ?teams=4&rounds=2&board=1&set=s2-g3-rescue / s2-g4-rescue! */
(function () {
  'use strict';
  const D = window.LESSON1_DATA;
  const A = window.LessonAudio;

  const BLOCKS = [
    { id: 'qw',      title: 'Q-Words',     mins: 2, type: 'story' },
    { id: 'video',   title: 'Veo Story',   mins: 6, type: 'story' },
    { id: 'bowl3d',  title: 'Bowling 3D',  mins: 6, type: 'game3d', gamePath: '../games/bowling3d/index.html', label: 'Real 3D Physics Bowling' },
    { id: 'cannon3d',title: 'Cannon 3D',   mins: 7, type: 'game3d', gamePath: '../games/cannon3d/index.html',  label: 'Real 3D Physics Cannon' },
    { id: 'handson', title: 'Book & Tiles',mins: 5, type: 'story' },
    { id: 'tug3d',   title: 'Tug-of-War 3D',mins: 4, type: 'game3d', gamePath: '../games/tug3d/index.html',    label: 'Real 3D Mixamo Tug-of-War' },
    { id: 'exit',    title: 'Exit Sentence',mins: 5, type: 'story' }
  ];

  const state = {
    grade: 'g3',
    stepIdx: 0,
    completed: {},
    lanternPct: 14,
    scores: { pink: 0, blue: 0, yellow: 0, green: 0 },
    qwIdx: 0,
    videoMode: 'veo',
    storyBeat: 0,
    hoIdx: 0,
    hoSec: 60,
    hoTimer: null,
    hoRevealed: false,
    hoMode: 'scramble',
    spellIdx: 0,
    spellProg: [],
    spellTiles: [],
    wordBankOn: true,
    pulseSent: {}
  };

  const $ = (id) => document.getElementById(id);
  const g = () => D.grades[state.grade];
  const setId = () => (state.grade === 'g3' ? 's2-g3-rescue' : 's2-g4-rescue');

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
    t._tid = setTimeout(() => t.classList.remove('show'), 1200);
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
      const el = card.querySelector('.team-pts');
      if (el) el.textContent = state.scores[teamId];
      const pop = document.createElement('span');
      pop.className = 'pts-pop';
      pop.textContent = `+${pts}`;
      card.appendChild(pop);
      setTimeout(() => pop.remove(), 750);
    }
    A.playTap();
  }

  function updateBackdrop() {
    const bg = $('storybook-bg');
    if (!bg) return;
    const imgUrl = state.grade === 'g3' ? 'art/bg_egypt.jpg' : 'art/bg_wonderland.jpg';
    bg.style.backgroundImage = `url('${imgUrl}')`;
  }

  function renderHeader() {
    document.querySelectorAll('.grade-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.grade === state.grade);
    });
    $('lantern-fill').style.width = state.lanternPct + '%';
    $('lantern-pct').textContent = state.lanternPct + '%';
    updateBackdrop();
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
    rail.querySelectorAll('.step-pill').forEach((btn) => {
      btn.onclick = () => goStep(Number(btn.dataset.step));
    });
  }

  function renderTeams() {
    $('team-strip').innerHTML = D.teams.map((t) => `
      <div class="team-card" data-team="${t.id}">
        <span class="team-dot"></span>
        <span class="team-name">${t.name}</span>
        <span class="team-pts">${state.scores[t.id] || 0}</span>
        <button class="team-plus" data-add="${t.id}" title="Award +5 team points">+5</button>
      </div>
    `).join('');
    $('team-strip').querySelectorAll('[data-add]').forEach((b) => {
      b.onclick = () => addTeamPts(b.dataset.add, 5);
    });
  }

  function goStep(idx) {
    if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
    state.stepIdx = Math.max(0, Math.min(BLOCKS.length - 1, idx));
    const blk = BLOCKS[state.stepIdx];
    const isRealGame = blk.type === 'game3d';

    document.body.classList.toggle('real-game-mode', isRealGame);
    if ($('stop-caption')) {
      const worldTag = state.grade === 'g3' ? 'Ancient Egypt' : 'Wonderland';
      $('stop-caption').textContent = `Block ${state.stepIdx + 1} of 7 · ${worldTag} · ${blk.title}`;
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
    if (blk.type === 'game3d') {
      renderReal3DGame(host, blk);
      return;
    }
    if (blk.id === 'qw') renderQW(host);
    else if (blk.id === 'video') renderVideo(host);
    else if (blk.id === 'handson') renderHandsOn(host);
    else if (blk.id === 'exit') renderExit(host);
  }

  function completeBlock(blkId, lanternDelta) {
    if (!blkId) return false;
    if (state.completed[blkId]) return false;
    state.completed[blkId] = true;
    if (lanternDelta) addLantern(lanternDelta);
    renderStepRail();
    return true;
  }

  /* REAL COMMERCIAL 3D PHYSICS GAME EMBED (Bowling3D / Cannon3D / Tug3D) */
  function renderReal3DGame(host, blk) {
    const url = `${blk.gamePath}?teams=4&rounds=2&board=1&set=${encodeURIComponent(setId())}`;
    const isDone = !!state.completed[blk.id];
    host.innerHTML = `
      <div class="real-game-frame-wrap">
        <div style="position:absolute;top:12px;right:12px;z-index:12;display:flex;gap:8px;align-items:center;">
          <button type="button" class="ui-btn ui-btn-sm ${isDone ? 'ui-btn-teal' : 'ui-btn-gold'}" id="btn-mark-3d-done" ${isDone ? 'disabled' : ''}>
            ${isDone ? '✓ Round Done' : '✓ Mark Round Done'}
          </button>
        </div>
        <iframe class="real-game-iframe" src="${url}" title="${blk.label}" allow="autoplay; fullscreen"></iframe>
      </div>
    `;
    const markBtn = $('btn-mark-3d-done');
    if (markBtn) {
      markBtn.onclick = () => {
        if (completeBlock(blk.id, 14)) {
          A.playSuccess();
          showToast(`${blk.title} Marked Done!`);
          markBtn.textContent = '✓ Round Done';
          markBtn.classList.remove('ui-btn-gold');
          markBtn.classList.add('ui-btn-teal');
          markBtn.disabled = true;
        }
      };
    }
  }

  /* BLOCK 1: Question Words Sprint (2 min) */
  function renderQW(host) {
    const items = g().qwItems;
    const item = items[state.qwIdx] || items[0];
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Question Words Sprint</h2>
          <p class="stage-sub">${state.grade === 'g3' ? 'Ancient Egypt' : 'Wonderland'} Warm-Up · ${state.qwIdx + 1} of ${items.length}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="qw-hear">Listen</button>
          <span class="badge-pill">2 min · Warm-Up</span>
        </div>
      </div>
      <div class="qw-grid">
        <div class="qw-prompt-box">
          <span class="badge-pill">Question Word</span>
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
          A.playSuccess(); addLantern(4);
          setTimeout(() => {
            if (state.qwIdx < items.length - 1) { state.qwIdx++; renderQW(host); }
            else { state.completed.qw = true; state.qwIdx = 0; A.playFanfare(); goStep(1); }
          }, 650);
        } else {
          btn.classList.remove('wobble'); void btn.offsetWidth; btn.classList.add('wobble');
          A.playSoftFail(); A.speakClip('nice_try', 'Good try! Look closely and try again.');
        }
      };
    });
  }

  /* BLOCK 2: Veo Pixar Video & Storybook Hook (6 min) */
  function renderVideo(host) {
    const gr = g();
    let mediaHtml = '';
    if (state.videoMode === 'veo') {
      mediaHtml = `<video controls playsinline poster="${gr.videoPoster}"><source src="${gr.videoSrc}" type="video/mp4"></video>`;
    } else if (state.videoMode === 'youtube') {
      mediaHtml = `<iframe src="https://www.youtube-nocookie.com/embed/${gr.youtubeId}?rel=0" title="${gr.youtubeTitle}" allowfullscreen></iframe>`;
    } else {
      mediaHtml = `<img src="${state.grade === 'g3' ? 'art/bg_egypt.jpg' : 'art/bg_wonderland.jpg'}" alt="Storybook Scene">`;
    }
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">${state.grade === 'g3' ? 'Ancient Egypt' : 'Wonderland'} Story Hook</h2>
          <p class="stage-sub">${gr.storyIntro}</p>
        </div>
        <button class="ui-btn ui-btn-teal ui-btn-sm" id="story-voice">Play Story Voice</button>
      </div>
      <div class="video-tabs">
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'veo' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="veo">Veo Pixar Intro</button>
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'youtube' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="youtube">YouTube Warm-Up</button>
        <button class="ui-btn ui-btn-sm ${state.videoMode === 'offline' ? 'ui-btn-teal' : 'ui-btn-ghost'}" data-vmode="offline">Offline Storybook Poster</button>
      </div>
      <div class="video-layout">
        <div class="video-shell">${mediaHtml}</div>
        <div class="story-cards">
          ${gr.storyBeats.map((b, i) => `
            <div class="story-beat ${i === state.storyBeat ? 'active' : ''}" data-beat="${i}">
              <h4>${b.title}</h4>
              <p>${b.text}</p>
              <div style="margin-top:5px;font-size:13px;font-weight:800;color:#B64F28">${b.tpr}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    $('story-voice').onclick = () => A.speakClip(gr.storyClip, gr.storyIntro);
    host.querySelectorAll('[data-vmode]').forEach((b) => { b.onclick = () => { state.videoMode = b.dataset.vmode; renderVideo(host); }; });
    host.querySelectorAll('.story-beat').forEach((el) => {
      el.onclick = () => { state.storyBeat = Number(el.dataset.beat); state.completed.video = true; addLantern(5); A.playTap(); renderStepRail(); renderVideo(host); };
    });
  }

  function initSpellTiles() {
    const words = g().words || [];
    const item = words[state.spellIdx % words.length];
    if (!item) return;
    state.spellProg = [];
    state.spellTiles = item.word.split('').map((ch, idx) => ({ ch, idx, used: false }));
    for (let i = state.spellTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = state.spellTiles[i];
      state.spellTiles[i] = state.spellTiles[j];
      state.spellTiles[j] = tmp;
    }
    if (state.spellTiles.length > 1 && state.spellTiles.map((t) => t.ch).join('') === item.word) {
      state.spellTiles.reverse();
    }
  }

  /* BLOCK 5: Physical Book Check + Mini-Whiteboard Scramble + Word Spelling Tiles (5 min) */
  function renderHandsOn(host) {
    const list = g().handsOn;
    const item = list[state.hoIdx];
    const words = g().words || [];
    const bookRef = g().bookRef || 'Book pp. 72–75';
    const isSpell = state.hoMode === 'spell';

    if (isSpell) {
      const wItem = words[state.spellIdx % words.length] || words[0];
      if (!state.spellTiles.length) initSpellTiles();
      const slotsHtml = wItem.word.split('').map((_, idx) => {
        const ch = state.spellProg[idx] || '';
        return `<div class="letter-slot ${ch ? 'filled' : ''}">${ch}</div>`;
      }).join('');
      const tilesHtml = state.spellTiles.map((t, i) => `
        <button type="button" class="letter-tile ${t.used ? 'used' : ''}" data-tidx="${i}">${t.ch}</button>
      `).join('');

      host.innerHTML = `
        <div class="stage-head">
          <div>
            <h2 class="stage-title">Word Tiles &amp; Spelling Rescue</h2>
            <p class="stage-sub">Word ${(state.spellIdx % words.length) + 1} of ${words.length} · Listen, read the clue, and tap the golden letter tiles!</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="badge-pill">${bookRef}</span>
            <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-mode-scramble">Sentence Scramble</button>
            <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" id="sp-hear">Listen</button>
            <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="sp-next">Next Word →</button>
          </div>
        </div>
        <div class="spell-layout">
          <div class="art-frame">
            <img src="${wItem.img}" alt="${wItem.word}">
            <div class="art-caption">${wItem.hint}</div>
          </div>
          <div>
            <div class="slots-row">${slotsHtml}</div>
            <div class="tiles-row">${tilesHtml}</div>
            <div style="display:flex;justify-content:center;gap:8px;margin-top:16px">
              <button type="button" class="ui-btn ui-btn-ghost ui-btn-sm" id="sp-reset">Reset Letters</button>
            </div>
          </div>
        </div>
      `;

      $('ho-mode-scramble').onclick = () => { state.hoMode = 'scramble'; renderHandsOn(host); };
      $('sp-hear').onclick = () => A.speakClip(wItem.clip, wItem.word + '. ' + wItem.hint);
      $('sp-reset').onclick = () => { initSpellTiles(); renderHandsOn(host); };
      $('sp-next').onclick = () => {
        state.spellIdx = (state.spellIdx + 1) % words.length;
        initSpellTiles();
        renderHandsOn(host);
      };
      host.querySelectorAll('[data-tidx]').forEach((btn) => {
        btn.onclick = () => {
          const tidx = Number(btn.dataset.tidx);
          const tile = state.spellTiles[tidx];
          const targetChar = wItem.word[state.spellProg.length];
          if (tile && !tile.used && tile.ch === targetChar) {
            tile.used = true;
            state.spellProg.push(tile.ch);
            if (state.spellProg.length === wItem.word.length) {
              A.playFanfare();
              completeBlock('handson', 6);
              A.speakClip(wItem.clip, wItem.word);
              showToast(`${wItem.word}!`);
            } else {
              A.playTap();
            }
            renderHandsOn(host);
          } else {
            btn.classList.remove('wobble'); void btn.offsetWidth; btn.classList.add('wobble');
            A.playSoftFail();
          }
        };
      });
      return;
    }

    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">Book Check &amp; Mini-Whiteboard Scramble</h2>
          <p class="stage-sub">Round ${state.hoIdx + 1} of ${list.length} · Write in order with capital letter + full stop, then act it out!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="badge-pill">${bookRef}</span>
          <button type="button" class="ui-btn ui-btn-gold ui-btn-sm" id="ho-mode-spell">Word Tiles</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ho-timer">${state.hoSec}s Timer</button>
          <button class="ui-btn ui-btn-teal ui-btn-sm" id="ho-rev">Reveal</button>
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ho-next">${state.hoIdx < list.length - 1 ? 'Next' : 'Tug-of-War 3D →'}</button>
        </div>
      </div>
      <div class="scramble-bank">${item.scrambled.map((w) => `<div class="word-chip">${w}</div>`).join('')}</div>
      <div class="reveal-box ${state.hoRevealed ? 'show' : ''}" id="ho-answer">${item.answer}</div>
      <div class="tpr-banner"><b>TPR Move:</b> ${item.tpr}</div>
      <div class="mini-gallery">
        ${words.map((w, idx) => `
          <button class="mini-word-card" data-clip="${w.clip}" data-word="${w.word}" data-widx="${idx}" title="${w.hint}">
            <img src="${w.img}" alt="${w.word}">
            <span>${w.word}</span>
          </button>
        `).join('')}
      </div>
    `;
    $('ho-mode-spell').onclick = () => { state.hoMode = 'spell'; initSpellTiles(); renderHandsOn(host); };
    $('ho-timer').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; return; }
      state.hoSec = 60;
      state.hoTimer = setInterval(() => {
        state.hoSec--;
        if ($('ho-timer')) $('ho-timer').textContent = `${state.hoSec}s`;
        if (state.hoSec <= 0) { clearInterval(state.hoTimer); state.hoTimer = null; A.playBell(); }
      }, 1000);
    };
    $('ho-rev').onclick = () => { state.hoRevealed = true; completeBlock('handson', 6); A.playSuccess(); $('ho-answer').classList.add('show'); };
    $('ho-next').onclick = () => {
      if (state.hoTimer) { clearInterval(state.hoTimer); state.hoTimer = null; }
      if (state.hoIdx < list.length - 1) { state.hoIdx++; state.hoSec = 60; state.hoRevealed = false; renderHandsOn(host); }
      else { completeBlock('handson', 0); goStep(5); }
    };
    host.querySelectorAll('.mini-word-card').forEach((b) => {
      b.onclick = () => A.speakClip(b.dataset.clip, b.dataset.word);
    });
  }

  function sendExitRosterPulse(amount) {
    const gradeNum = state.grade === 'g4' ? 4 : 3;
    const pts = Number(amount) || 10;
    const reason = `Season 2 Lesson 1 Exit Roster Pulse (Grade ${gradeNum})`;
    let queuedCount = 0;

    try {
      const store = (window.parent && window.parent !== window && window.parent.schoolStore)
        || (window.opener && window.opener !== window && window.opener.schoolStore)
        || window.schoolStore
        || null;
      let classes = [];
      let studentsByClass = {};

      if (store && typeof store.getClasses === 'function' && typeof store.getStudentsByClass === 'function') {
        classes = (store.getClasses() || []).filter((c) => c && !c.archived);
        classes.forEach((c) => { studentsByClass[c.id] = store.getStudentsByClass(c.id) || []; });
      } else {
        const raw = JSON.parse(localStorage.getItem('eaa_master_school_v6') || '{}') || {};
        classes = (Array.isArray(raw.classes) ? raw.classes : []).filter((c) => c && !c.archived);
        const allSt = Array.isArray(raw.students) ? raw.students : [];
        classes.forEach((c) => {
          studentsByClass[c.id] = allSt.filter((s) => s && !s.archived && (s.classId === c.id || s.class_id === c.id));
        });
      }

      const targetClasses = classes.filter((c) => {
        const nm = String(c.name || c.id || '');
        return gradeNum === 4 ? /4/.test(nm) : /3/.test(nm);
      });

      const stamp = Date.now().toString(36);
      const inbox = JSON.parse(localStorage.getItem('eaa_games_points_inbox') || '[]') || [];
      const seen = {};
      inbox.forEach((e) => { if (e && e.id) seen[e.id] = 1; });

      targetClasses.forEach((c) => {
        (studentsByClass[c.id] || []).forEach((stu) => {
          if (!stu || !stu.id) return;
          const id = `s2l1_exit_${state.grade}_${stamp}_${stu.id}`;
          if (seen[id]) return;
          seen[id] = 1;
          inbox.push({
            id,
            studentId: stu.id,
            classId: c.id,
            amount: pts,
            reason,
            gameTitle: 'Lantern Rescue Lesson 1',
            icon: '✏️',
            ts: Date.now()
          });
          queuedCount++;
        });
      });

      if (queuedCount > 0) {
        localStorage.setItem('eaa_games_points_inbox', JSON.stringify(inbox));
        if (typeof BroadcastChannel !== 'undefined') {
          const bc = new BroadcastChannel('eaa_games_xp');
          bc.postMessage({ type: 'XP_QUEUED', count: queuedCount });
          bc.close();
        }
      }
    } catch (_) {}

    try {
      const detail = { grade: gradeNum, amount: pts, skill: 'writing', reason, queuedCount };
      window.dispatchEvent(new CustomEvent('eaa:award-xp', { detail }));
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'eaa:award-xp', ...detail }, '*');
      }
    } catch (_) {}

    return queuedCount;
  }

  /* BLOCK 7: 5-Minute Exit Sentence + Speaking Echo + Writing XP + Roster Pulse */
  function renderExit(host) {
    const ex = g().exit;
    const spk = g().speaking || [];
    const pulsed = !!state.pulseSent[state.grade];
    host.innerHTML = `
      <div class="stage-head">
        <div>
          <h2 class="stage-title">5-Minute Exit Sentence &amp; Speaking Check</h2>
          <p class="stage-sub">Echo the 3 sentences together, then write 1 complete sentence to earn Writing XP.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="ui-btn ui-btn-ghost ui-btn-sm" id="ex-wb">${state.wordBankOn ? 'Hide Word Bank' : 'Show Word Bank'}</button>
          <button class="ui-btn ui-btn-coral ui-btn-sm" id="ex-xp">Award Writing XP</button>
          <button class="ui-btn ${pulsed ? 'ui-btn-teal' : 'ui-btn-gold'} ui-btn-sm" id="ex-pulse" ${pulsed ? 'disabled' : ''}>${pulsed ? '✓ Roster Pulse Sent' : '📡 Exit Roster Pulse (+10 XP)'}</button>
          <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank">Printable Exit Slip</a>
        </div>
      </div>
      ${spk.length ? `
        <div class="karaoke-list" style="margin:0 0 12px">
          ${spk.map((s, idx) => `
            <div class="karaoke-line" style="padding:10px 14px;font-size:18px">
              <span>${idx + 1}. ${s.text}</span>
              <button type="button" class="ui-btn ui-btn-teal ui-btn-sm" data-spk-idx="${idx}">🔊 Echo</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="exit-board">
        <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;color:#6C5844;text-transform:uppercase">Starter on the Board</div>
        <div class="exit-starter">${ex.starter}</div>
        ${state.wordBankOn ? `
          <div class="word-bank-box">${ex.wordBank.map((w) => `<button class="wb-pill" data-wb="${w}">${w}</button>`).join('')}</div>
        ` : ''}
        <div class="checklist-row">
          <span class="check-pill">Capital letter</span>
          <span class="check-pill">Finger spaces</span>
          <span class="check-pill">Full stop ( . )</span>
        </div>
        <div class="bonus-card">${ex.bonus}</div>
        <div style="margin-top:10px;font-size:14px;font-weight:700;color:#0D5456"><b>Lantern Floor Homework:</b> ${ex.lanternFloorNote}</div>
      </div>
    `;
    $('ex-wb').onclick = () => { state.wordBankOn = !state.wordBankOn; renderExit(host); };
    $('ex-xp').onclick = () => {
      A.playFanfare(); addLantern(100);
      ['pink', 'blue', 'yellow', 'green'].forEach((t) => addTeamPts(t, 10));
      showToast('+10 Writing XP Awarded!');
    };
    $('ex-pulse').onclick = () => {
      if (state.pulseSent[state.grade]) return;
      state.pulseSent[state.grade] = true;
      const n = sendExitRosterPulse(10);
      A.playFanfare();
      addLantern(100);
      ['pink', 'blue', 'yellow', 'green'].forEach((t) => addTeamPts(t, 10));
      showToast(n ? `✓ Sent +10 XP Pulse to ${n} pupils!` : '✓ Exit Roster Pulse Sent!');
      renderExit(host);
    };
    host.querySelectorAll('[data-spk-idx]').forEach((b) => {
      b.onclick = () => {
        const line = spk[Number(b.dataset.spkIdx)];
        if (line) A.speakClip(line.clip, line.text);
      };
    });
    host.querySelectorAll('[data-wb]').forEach((b) => { b.onclick = () => A.speakClip(null, b.dataset.wb); });
    completeBlock('exit', 0);
  }

  function renderGuideDrawer(blk) {
    const tg = D.teacherGuide;
    const scriptMap = {
      qw: tg.scripts.qw,
      video: tg.scripts.video,
      bowl3d: 'Teacher Says: "Bowling 3D! Aim the lane, answer the missed exam word as a team, and knock down the pins!"',
      cannon3d: 'Teacher Says: "Cannon 3D! Load the pirate cannon by solving the past-tense sentence, then blast the fortress!"',
      handson: tg.scripts.handson,
      tug3d: 'Teacher Says: "Tug-of-War 3D! Shout the right answer together so your team pulls the rope across the line!"',
      exit: tg.scripts.exit
    };
    $('guide-body').innerHTML = `
      <div class="guide-box" style="background:#EDF9F9;border-color:rgba(23,126,126,0.3)">
        <h4>Current Block (${blk.title} · ${blk.mins} min)</h4>
        <p><b>${scriptMap[blk.id] || ''}</b></p>
      </div>
      <div class="guide-box">
        <h4>Prep &amp; Materials (2-Min Check)</h4>
        <ul>${tg.prep.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <div class="guide-box">
        <h4>3-Profile Support Tips</h4>
        <ul>${tg.profiles.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <div class="guide-box">
        <h4>Principal Word &amp; PDF Lesson Plan</h4>
        <p>Saved in <code>lesson-plans/Season2-Week1-Monday-Exam-Rescue-Guide.docx</code> &amp; <code>.pdf</code>.</p>
        <a class="ui-btn ui-btn-teal ui-btn-sm" href="printable-exit-slip.html?grade=${state.grade}" target="_blank" style="margin-top:6px">Open Printable Exit Slip</a>
      </div>
    `;
  }

  function init() {
    document.querySelectorAll('.grade-btn').forEach((btn) => {
      btn.onclick = () => {
        state.grade = btn.dataset.grade;
        state.qwIdx = 0; state.storyBeat = 0; state.hoIdx = 0;
        state.spellIdx = 0; state.spellProg = []; state.spellTiles = [];
        renderHeader();
        goStep(state.stepIdx);
      };
    });
    window.addEventListener('message', (ev) => {
      if (!ev || !ev.data || typeof ev.data !== 'object') return;
      if (ev.data.type === 'eaa:game-complete' || ev.data.type === 'eaa:round-complete' || ev.data.type === 'eaa:award-xp') {
        const blk = BLOCKS[state.stepIdx];
        if (blk && blk.type === 'game3d' && completeBlock(blk.id, 14)) {
          const markBtn = $('btn-mark-3d-done');
          if (markBtn) {
            markBtn.textContent = '✓ Round Done';
            markBtn.classList.remove('ui-btn-gold');
            markBtn.classList.add('ui-btn-teal');
            markBtn.disabled = true;
          }
          showToast(`${blk.title} Complete!`);
        }
      }
    });
    window.addEventListener('storage', (ev) => {
      if (!ev || ev.key !== 'eaa_games_points_inbox') return;
      const blk = BLOCKS[state.stepIdx];
      if (blk && blk.type === 'game3d' && completeBlock(blk.id, 14)) {
        const markBtn = $('btn-mark-3d-done');
        if (markBtn) {
          markBtn.textContent = '✓ Round Done';
          markBtn.classList.remove('ui-btn-gold');
          markBtn.classList.add('ui-btn-teal');
          markBtn.disabled = true;
        }
      }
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
      else { A.playFanfare(); addLantern(100); showToast('Lesson Complete!'); }
    };

    const qg = new URLSearchParams(location.search).get('grade');
    if (qg === 'g4' || qg === '4') state.grade = 'g4';
    else if (qg === 'g3' || qg === '3') state.grade = 'g3';

    renderHeader();
    renderTeams();
    goStep(0);
  }

  window.addEventListener('DOMContentLoaded', init);
})();
