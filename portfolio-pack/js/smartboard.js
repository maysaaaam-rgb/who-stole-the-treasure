/* ==========================================================================
   Season 2 Pro Smartboard Companion Lesson — A5 Anime Mystery Booklets
   Supports Classes 3A, 3B (Grade 3 Egypt) & 4A, 4B (Grade 4 Alice in 2027)
   ========================================================================== */

(function () {
  'use strict';

  const BOOKS = window.EAA_MYSTERY_BOOKS;
  if (!BOOKS) return;

  const ASSET_VER = '20261213anime3';
  function verUrl(u) {
    if (!u) return '';
    return u.indexOf('?') >= 0 ? u : `${u}?v=${ASSET_VER}`;
  }

  const BEATS = [
    { id: 'qw',      label: '1. Questions' },
    { id: 'comic',   label: '2. Story & Roles' },
    { id: 'spell',   label: '3. Spelling' },
    { id: 'game3d',  label: '4. 3D Game' },
    { id: 'suspect', label: '5. Suspects' },
    { id: 'exit',    label: '6. Writing' }
  ];

  const TEAMS = [
    { name: 'Emberwing',   img: '../assets/monsters/art/emberwing_growing_cheer.webp',   pts: 0 },
    { name: 'Aquafind',    img: '../assets/monsters/art/aquafind_growing_cheer.webp',    pts: 0 },
    { name: 'Sparktail',   img: '../assets/monsters/art/sparktail_growing_cheer.webp',   pts: 0 },
    { name: 'Florasprout', img: '../assets/monsters/art/florasprout_growing_cheer.webp', pts: 0 }
  ];

  let activeClass = '3A';
  let activeBookId = 'g3';
  let activeSide = 'A';
  let currentBeat = 0;
  const completedBeats = new Set();

  /* Sub-states */
  let qwIdx = 0;
  let qwAnswered = false;

  let comicChIdx = 0;     // 0..3 -> Ch. 1..4
  let comicPanelIdx = 0;  // 0..5 -> 6 panels in chapter

  let spellIdx = 0;
  let spellProgress = [];
  let spellTiles = [];

  let game3dMode = 'cannon3d'; // 'cannon3d' | 'bowling3d'

  let suspectState = {}; // key -> { checks: ['?','?','?'], status: 'open'|'cleared'|'prime' }
  let showWordBank = true;
  const writingAwardedByClass = {};

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  let lanternCharge = 15;
  let timerSec = 35 * 60;
  let timerRunning = true;

  /* ---------------- POLYPHONIC WEB AUDIO & LYRIA MUSIC ---------------- */
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playNote(freq, startOffset, dur, gainVal, type) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  /* Ascending C-major pentatonic win chord (C5 -> E5 -> G5 -> C6) */
  function playWinChord() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => playNote(f, i * 0.065, 0.34, 0.14, 'triangle'));
  }

  /* Warm descending soft-fail chime (246.94 -> 220 Hz) — zero harsh buzzer */
  function playSoftChime() {
    playNote(246.94, 0, 0.22, 0.11, 'sine');
    playNote(220.00, 0.11, 0.28, 0.10, 'sine');
  }

  function playBell() {
    playNote(880, 0, 0.55, 0.16, 'sine');
    playNote(1318.5, 0.03, 0.45, 0.09, 'triangle');
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => playNote(f, i * 0.08, 0.48, 0.16, 'triangle'));
  }

  const bgMusic = new Audio('../season2/audio/music/lf_theme_loop.mp3');
  bgMusic.loop = true;
  bgMusic.volume = 0.22;
  let musicOn = false;

  /* Speech Synthesis (rate 0.88, pitch 1.05, user gesture only) */
  function speakText(text, pitch, highlightEl) {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    document.querySelectorAll('.speaking-now').forEach(el => el.classList.remove('speaking-now'));
    if (highlightEl) highlightEl.classList.add('speaking-now');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.88;
    u.pitch = pitch || 1.05;
    u.onend = () => { if (highlightEl) highlightEl.classList.remove('speaking-now'); };
    u.onerror = u.onend;
    window.speechSynthesis.speak(u);
  }

  /* Confetti Burst */
  const confCanvas = document.getElementById('confettiCanvas');
  const confCtx = confCanvas.getContext('2d');
  let particles = [];
  function fireConfetti() {
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
    const cols = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#f4b860'];
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: confCanvas.width * (0.25 + Math.random() * 0.5),
        y: confCanvas.height * 0.38,
        vx: (Math.random() - 0.5) * 12,
        vy: -5 - Math.random() * 9,
        size: 6 + Math.random() * 6,
        col: cols[i % cols.length],
        life: 65 + Math.random() * 25
      });
    }
    if (particles.length <= 65) requestAnimationFrame(stepConfetti);
  }

  function stepConfetti() {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.life -= 1;
      confCtx.fillStyle = p.col;
      confCtx.fillRect(p.x, p.y, p.size, p.size * 0.65);
    });
    if (particles.length > 0) requestAnimationFrame(stepConfetti);
  }

  /* Shared Lantern & Platform XP Routing */
  function chargeLantern(delta) {
    lanternCharge = Math.min(100, lanternCharge + delta);
    document.getElementById('lanternFill').style.width = lanternCharge + '%';
    document.getElementById('lanternPct').textContent = lanternCharge + '%';
  }

  function awardTeamXp(teamIdx, amount, skill) {
    TEAMS[teamIdx].pts += amount;
    renderTeams();
    playWinChord();
    chargeLantern(4);
    try {
      window.dispatchEvent(new CustomEvent('eaa:award-xp', {
        detail: { className: activeClass, teamIndex: teamIdx, amount: amount, skill: skill || 'participation', reason: 'Anime Mystery Smartboard Lesson' }
      }));
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'eaa:award-xp', className: activeClass, teamIndex: teamIdx, amount: amount, skill: skill || 'participation' }, '*');
      }
    } catch (_) {}
  }

  /* ---------------- RENDER TOP RAIL & TEAM SCOREBOARD ---------------- */
  const beatRailEl = document.getElementById('beatRail');
  const stageEl = document.getElementById('sbStage');
  const teamStripEl = document.getElementById('teamStrip');

  function renderBeatRail() {
    beatRailEl.innerHTML = BEATS.map((b, i) => {
      const cls = [];
      if (i === currentBeat) cls.push('active');
      if (completedBeats.has(i)) cls.push('done');
      return `<button type="button" class="${cls.join(' ')}" data-beat="${i}">${b.label}</button>`;
    }).join('');
    beatRailEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => goToBeat(parseInt(btn.getAttribute('data-beat'), 10)));
    });
  }

  function renderTeams() {
    teamStripEl.innerHTML = TEAMS.map((t, idx) => `
      <div class="team-pill" data-t="${idx}">
        <div class="team-meta">
          <img src="${t.img}" alt="${t.name}" />
          <div>
            <div class="team-name">${t.name}</div>
            <div class="team-pts">${t.pts} XP</div>
          </div>
        </div>
        <button type="button" class="btn3d team-add-btn" data-award="${idx}">+10 XP</button>
      </div>`).join('');
    teamStripEl.querySelectorAll('[data-award]').forEach(btn => {
      btn.addEventListener('click', () => awardTeamXp(parseInt(btn.getAttribute('data-award'), 10), 10, 'speaking'));
    });
  }

  function queueClassWritingInbox(amount, reason) {
    let queuedCount = 0;
    try {
      const store = (window.parent && window.parent !== window && window.parent.schoolStore)
        || (window.opener && window.opener !== window && window.opener.schoolStore)
        || window.schoolStore
        || null;
      let classes = [];
      let studentsByClass = {};

      if (store && typeof store.getClasses === 'function' && typeof store.getStudentsByClass === 'function') {
        classes = (store.getClasses() || []).filter(c => c && !c.archived);
        classes.forEach(c => { studentsByClass[c.id] = store.getStudentsByClass(c.id) || []; });
      } else {
        const raw = JSON.parse(localStorage.getItem('eaa_master_school_v6') || '{}') || {};
        classes = (Array.isArray(raw.classes) ? raw.classes : []).filter(c => c && !c.archived);
        const allSt = Array.isArray(raw.students) ? raw.students : [];
        classes.forEach(c => {
          studentsByClass[c.id] = allSt.filter(s => s && !s.archived && (s.classId === c.id || s.class_id === c.id));
        });
      }

      const clsNeedle = String(activeClass || '').toUpperCase();
      const targetClasses = classes.filter(c => {
        const label = String(c.name || c.id || '').toUpperCase();
        return clsNeedle && label.indexOf(clsNeedle) >= 0;
      });

      const stamp = Date.now().toString(36);
      const inbox = JSON.parse(localStorage.getItem('eaa_games_points_inbox') || '[]') || [];
      const seen = {};
      inbox.forEach(e => { if (e && e.id) seen[e.id] = 1; });

      targetClasses.forEach(c => {
        (studentsByClass[c.id] || []).forEach(stu => {
          if (!stu || !stu.id) return;
          const id = `portfolio_writing_${activeClass}_${stamp}_${stu.id}`;
          if (seen[id]) return;
          seen[id] = 1;
          inbox.push({
            id,
            studentId: stu.id,
            classId: c.id,
            amount,
            reason,
            gameTitle: 'Anime Mystery Smartboard',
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
    return queuedCount;
  }

  /* ---------------- BEAT 1: QUESTION WORDS SPRINT (2 MIN) ---------------- */
  function renderQuestionBeat(book) {
    const list = book.questionSprint;
    const item = list[qwIdx % list.length];
    const opts = shuffleArray([item.ans].concat(item.wrong));

    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="beat-header">
          <div>
            <div class="beat-eyebrow">2-Minute Detective Warm-Up · Class ${activeClass}</div>
            <h1 class="beat-title">Match the Question Word &amp; Steal From the Question!</h1>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="book-badge">Question ${(qwIdx % list.length) + 1} / ${list.length}</span>
            <button type="button" class="btn3d" id="btnNextQw">Next Question →</button>
          </div>
        </div>

        <div class="qw-layout">
          <div class="qw-prompt-box">
            <div>
              <div class="beat-eyebrow" style="margin-bottom:8px;">Fill the Missing Question Word</div>
              <div class="big-prompt" id="qwPromptText">${item.q}</div>
            </div>
            <div class="qw-choices">
              ${opts.map(o => `<button type="button" class="btn3d choice-btn" data-qopt="${o}">${o}</button>`).join('')}
            </div>
          </div>

          <div class="steal-box">
            <div class="beat-eyebrow">“Steal From the Question!” 3-Point Habit</div>
            <div>
              <span class="trap-pill">1-Word Trap: “Pyramid.” (1 pt)</span>
            </div>
            <div class="full-sent-pill" id="qwFullModel">
              ${qwAnswered ? item.full : 'Tap the correct Question Word on the left to unlock the 3-point detective answer!'}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn3d teal" id="btnSpeakQw">
                <svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <span>Hear Full Sentence</span>
              </button>
            </div>
          </div>
        </div>
      </section>`;

    stageEl.querySelectorAll('[data-qopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pick = btn.getAttribute('data-qopt');
        if (pick === item.ans) {
          qwAnswered = true;
          btn.classList.add('correct');
          playWinChord();
          chargeLantern(5);
          document.getElementById('qwPromptText').textContent = item.q.replace('____', item.ans);
          document.getElementById('qwFullModel').textContent = item.full;
          speakText(item.full, 1.05);
        } else {
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble');
          playSoftChime();
        }
      });
    });

    document.getElementById('btnSpeakQw').addEventListener('click', () => speakText(item.full, 1.05));
    document.getElementById('btnNextQw').addEventListener('click', () => {
      qwIdx = (qwIdx + 1) % list.length;
      qwAnswered = false;
      renderQuestionBeat(book);
    });
  }

  /* ---------------- BEAT 2: BIG-BOARD COMIC & ROLE-PLAY (12 MIN) ---------------- */
  function renderComicBeat(book) {
    const ch = book.chapters[comicChIdx] || book.chapters[0];
    const allPanels = ch.leftPanels.concat(ch.rightPanels);
    const p = allPanels[comicPanelIdx] || allPanels[0];
    const clueObj = ch.finaleStrip ? ch.finaleStrip : (activeSide === 'B' ? ch.clueB : ch.clueA);

    let dialogueHtml = '';
    if (p.narrator) {
      dialogueHtml += `<div class="big-narrator" data-say="${p.narrator.text.replace(/"/g, '&quot;')}" data-pitch="${p.narrator.pitch || 0.96}"><strong>Narrator:</strong> ${p.narrator.text}</div>`;
    }
    (p.bubbles || []).forEach(b => {
      dialogueHtml += `
        <div class="big-bubble" data-say="${(b.say || b.text).replace(/"/g, '&quot;')}" data-pitch="${b.pitch || 1.06}">
          <span class="big-role-tag">${b.name}</span>
          <div class="big-line-txt">${b.text}</div>
        </div>`;
    });

    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="comic-board-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="ch-pills" role="group" aria-label="Chapters">
              ${book.chapters.map((c, idx) => `<button type="button" class="${idx === comicChIdx ? 'active' : ''}" data-ch="${idx}">Ch. ${c.num} (p.${c.pages[0]}–${c.pages[1]})</button>`).join('')}
            </div>
            <div class="panel-pills" role="group" aria-label="Panels">
              ${allPanels.map((pn, idx) => `<button type="button" class="${idx === comicPanelIdx ? 'active' : ''}" data-pn="${idx}">Panel ${pn.num}</button>`).join('')}
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:8px;">
            <span class="book-badge">A5 Booklet pp. ${ch.pages[0]}–${ch.pages[1]}</span>
            <button type="button" class="btn3d teal" id="btnPlayPanelVoices">
              <svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>Read Panel</span>
            </button>
          </div>
        </div>

        <div class="spotlight-grid">
          <div class="spotlight-art-frame">
            <img src="${verUrl(p.img)}" alt="Panel ${p.num}" />
            <div class="spotlight-pbadge">Ch. ${ch.num} · ${ch.title} — Panel ${p.num}</div>
            ${p.sfx ? `<div class="spotlight-sfx">${p.sfx.text}</div>` : ''}
          </div>

          <div class="dialogue-stack">
            <div class="dialogue-cards" id="dialogueCards">${dialogueHtml}</div>

            <div class="board-clue-banner" id="boardClueBanner" data-say="${(clueObj.say || '').replace(/"/g, '&quot;')}">
              <div>${clueObj.html}</div>
              <span style="white-space:nowrap;text-decoration:underline;">${clueObj.ask}</span>
            </div>

            <div style="display:flex;justify-content:space-between;gap:8px;">
              <button type="button" class="btn3d" id="btnPrevPanel">← Prev Panel</button>
              <button type="button" class="btn3d gold" id="btnNextPanel">Next Panel →</button>
            </div>
          </div>
        </div>
      </section>`;

    stageEl.querySelectorAll('[data-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        comicChIdx = parseInt(btn.getAttribute('data-ch'), 10);
        comicPanelIdx = 0;
        renderComicBeat(book);
      });
    });

    stageEl.querySelectorAll('[data-pn]').forEach(btn => {
      btn.addEventListener('click', () => {
        comicPanelIdx = parseInt(btn.getAttribute('data-pn'), 10);
        renderComicBeat(book);
      });
    });

    stageEl.querySelectorAll('#dialogueCards [data-say]').forEach(card => {
      card.addEventListener('click', () => {
        speakText(card.getAttribute('data-say'), parseFloat(card.getAttribute('data-pitch') || '1.05'), card);
      });
    });

    document.getElementById('boardClueBanner').addEventListener('click', function () {
      speakText(this.getAttribute('data-say'), 1.0, this);
    });

    document.getElementById('btnPlayPanelVoices').addEventListener('click', () => {
      const cards = Array.from(stageEl.querySelectorAll('#dialogueCards [data-say]'));
      let i = 0;
      function stepVoice() {
        if (i >= cards.length) return;
        const el = cards[i++];
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        document.querySelectorAll('.speaking-now').forEach(x => x.classList.remove('speaking-now'));
        el.classList.add('speaking-now');
        const u = new SpeechSynthesisUtterance(el.getAttribute('data-say'));
        u.lang = 'en-US';
        u.rate = 0.88;
        u.pitch = parseFloat(el.getAttribute('data-pitch') || '1.05');
        u.onend = () => { el.classList.remove('speaking-now'); setTimeout(stepVoice, 230); };
        u.onerror = u.onend;
        window.speechSynthesis.speak(u);
      }
      stepVoice();
    });

    document.getElementById('btnPrevPanel').addEventListener('click', () => {
      if (comicPanelIdx > 0) comicPanelIdx--;
      else if (comicChIdx > 0) { comicChIdx--; comicPanelIdx = 5; }
      renderComicBeat(book);
    });

    document.getElementById('btnNextPanel').addEventListener('click', () => {
      if (comicPanelIdx < allPanels.length - 1) comicPanelIdx++;
      else if (comicChIdx < book.chapters.length - 1) { comicChIdx++; comicPanelIdx = 0; }
      chargeLantern(2);
      renderComicBeat(book);
    });
  }

  /* ---------------- BEAT 3: CLUE SPELLING DUEL (6 MIN) ---------------- */
  function initSpellWord(book) {
    const list = book.vocabWords;
    const item = list[spellIdx % list.length];
    spellProgress = [];
    const chars = item.word.split('');
    spellTiles = chars.map((ch, idx) => ({ ch, idx, used: false }));
    for (let i = spellTiles.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      const tmp = spellTiles[i]; spellTiles[i] = spellTiles[j]; spellTiles[j] = tmp;
    }
    if (spellTiles.map(t => t.ch).join('') === item.word && spellTiles.length > 1) {
      spellTiles.reverse();
    }
  }

  function renderSpellBeat(book, keepTiles) {
    const list = book.vocabWords;
    const item = list[spellIdx % list.length];
    if (!keepTiles || !spellTiles.length) initSpellWord(book);

    const slotsHtml = item.word.split('').map((_, idx) => {
      const ch = spellProgress[idx] || '';
      return `<div class="letter-slot ${ch ? 'filled' : ''}">${ch}</div>`;
    }).join('');

    const tilesHtml = spellTiles.map((t, i) => `
      <button type="button" class="btn3d letter-tile ${t.used ? 'used' : ''}" data-tidx="${i}">${t.ch}</button>
    `).join('');

    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="beat-header">
          <div>
            <div class="beat-eyebrow">4-Team Evidence Spelling Duel · Word ${(spellIdx % list.length) + 1} / ${list.length}</div>
            <h1 class="beat-title">Tap the Letter Tiles to Unlock the Mystery Word!</h1>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn3d teal" id="btnHearWord">Hear Word</button>
            <button type="button" class="btn3d" id="btnNextWord">Next Clue Word →</button>
          </div>
        </div>

        <div class="spell-grid">
          <div class="vocab-art-card">
            <img src="${verUrl(item.img)}" alt="${item.hint}" />
            <div class="vocab-caption">
              <div class="beat-eyebrow">Detective Evidence #${(spellIdx % list.length) + 1}</div>
              <div class="vocab-hint">${item.hint}</div>
            </div>
          </div>

          <div class="spell-workbench">
            <div class="beat-eyebrow">Build the ${item.word.length}-Letter Evidence Word</div>
            <div class="slot-row">${slotsHtml}</div>
            <div class="tile-row">${tilesHtml}</div>
            <button type="button" class="btn3d" id="btnResetWord">Reset Letters</button>
          </div>
        </div>
      </section>`;

    document.getElementById('btnHearWord').addEventListener('click', () => {
      speakText(`${item.word}. ${item.hint}`, 1.05);
    });

    document.getElementById('btnResetWord').addEventListener('click', () => {
      initSpellWord(book);
      renderSpellBeat(book, true);
    });

    document.getElementById('btnNextWord').addEventListener('click', () => {
      spellIdx = (spellIdx + 1) % list.length;
      initSpellWord(book);
      renderSpellBeat(book, true);
    });

    stageEl.querySelectorAll('[data-tidx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tidx = parseInt(btn.getAttribute('data-tidx'), 10);
        const tile = spellTiles[tidx];
        const targetChar = item.word[spellProgress.length];
        if (tile && !tile.used && tile.ch === targetChar) {
          tile.used = true;
          spellProgress.push(tile.ch);
          if (spellProgress.length === item.word.length) {
            playFanfare();
            fireConfetti();
            chargeLantern(7);
            speakText(`${item.word}!`, 1.08);
          } else {
            playNote(523.25 + spellProgress.length * 55, 0, 0.16, 0.11, 'triangle');
          }
          renderSpellBeat(book, true);
        } else {
          btn.classList.remove('wobble');
          void btn.offsetWidth;
          btn.classList.add('wobble');
          playSoftChime();
        }
      });
    });
  }

  /* ---------------- BEAT 4: REAL PLAYABLE 3D MYSTERY GAME (6 MIN) ---------------- */
  function renderGame3dBeat(book) {
    const src = `../games/${game3dMode}/index.html?teams=4&rounds=2&board=1&set=${book.gameSetId}`;
    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="beat-header">
          <div>
            <div class="beat-eyebrow">Flagship 3D Classroom Showdown · Pre-Loaded With ${book.shortTitle}</div>
            <h1 class="beat-title">4-Team 3D Mystery Physics Arena</h1>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn3d ${game3dMode === 'cannon3d' ? 'active-toggle' : ''}" id="btnModeCannon">3D Monster Cannon</button>
            <button type="button" class="btn3d ${game3dMode === 'bowling3d' ? 'active-toggle' : ''}" id="btnModeBowling">3D Monster Bowling</button>
            <a class="btn3d gold" href="${src}" target="_blank" rel="noopener">Open Full Tab ↗</a>
          </div>
        </div>
        <div class="game3d-frame-wrap">
          <iframe src="${src}" title="3D Mystery Classroom Game" allow="autoplay; fullscreen"></iframe>
        </div>
      </section>`;

    document.getElementById('btnModeCannon').addEventListener('click', () => {
      game3dMode = 'cannon3d';
      renderGame3dBeat(book);
    });
    document.getElementById('btnModeBowling').addEventListener('click', () => {
      game3dMode = 'bowling3d';
      renderGame3dBeat(book);
    });
  }

  /* ---------------- BEAT 5: SUSPECT BOARD & HALLWAY PREP (4 MIN) ---------------- */
  function getSuspectRecord(key) {
    if (!suspectState[key]) {
      suspectState[key] = { checks: ['?', '?', '?'], status: 'open' };
    }
    return suspectState[key];
  }

  function renderSuspectBeat(book) {
    const cf = book.casefile;
    const twinClass = activeSide === 'B' ? book.edA : book.edB;

    const cardsHtml = cf.suspects.map((s, sIdx) => {
      const key = `${book.id}-${sIdx}`;
      const rec = getSuspectRecord(key);
      const cls = ['sb-suspect-card'];
      if (rec.status === 'cleared') cls.push('cleared');
      if (rec.status === 'prime') cls.push('prime');

      const checksHtml = cf.checkLabels.map((lbl, cIdx) => {
        const st = rec.checks[cIdx];
        const prefix = st === 'yes' ? '[YES] ' : (st === 'no' ? '[NO] ' : '[ ? ] ');
        return `<button type="button" class="clue-toggle-btn" data-skey="${key}" data-cidx="${cIdx}" data-state="${st}">${prefix}${lbl}</button>`;
      }).join('');

      const statusLabel = rec.status === 'cleared' ? 'Alibi Cleared' : (rec.status === 'prime' ? 'Prime Suspect!' : 'Mark Status');

      return `
        <div class="${cls.join(' ')}">
          <span class="beat-eyebrow">Suspect #${sIdx + 1}</span>
          <div class="sb-sus-avatar"><img src="${verUrl(s.img)}" alt="${s.name}" /></div>
          <div>
            <div class="sb-sus-name">${s.name}</div>
            <div class="sb-sus-role">${s.role}</div>
          </div>
          <div class="sb-check-pills">${checksHtml}</div>
          <button type="button" class="btn3d" style="width:100%;min-height:40px;font-size:0.82rem;" data-stamp="${key}">${statusLabel}</button>
        </div>`;
    }).join('');

    const hallwayLine = `Excuse me! I am from Class ${activeClass}. What is your mystery clue in Class ${twinClass}?`;

    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="beat-header">
          <div>
            <div class="beat-eyebrow">Interactive Detective Casefile (Booklet Pages 9–10)</div>
            <h1 class="beat-title">${cf.heading} — Tap Clues &amp; Prepare Hallway Interviews!</h1>
          </div>
          <span class="book-badge">Final 5-Glyph Cipher Stays Sealed Until Show Week!</span>
        </div>

        <div class="suspect-board-grid">${cardsHtml}</div>

        <div class="hallway-bar">
          <div>
            <div class="beat-eyebrow">Repeat Out Loud Before Breaktime (Ask ${twinClass} &amp; ${book.twinGradeLabel})</div>
            <div class="hallway-quote">“${hallwayLine}”</div>
          </div>
          <button type="button" class="btn3d teal" id="btnSpeakHallway">Hear &amp; Repeat</button>
        </div>
      </section>`;

    stageEl.querySelectorAll('[data-skey]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rec = getSuspectRecord(btn.getAttribute('data-skey'));
        const cIdx = parseInt(btn.getAttribute('data-cidx'), 10);
        const order = ['?', 'yes', 'no'];
        rec.checks[cIdx] = order[(order.indexOf(rec.checks[cIdx]) + 1) % order.length];
        playNote(587.33, 0, 0.14, 0.1, 'triangle');
        renderSuspectBeat(book);
      });
    });

    stageEl.querySelectorAll('[data-stamp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rec = getSuspectRecord(btn.getAttribute('data-stamp'));
        const order = ['open', 'prime', 'cleared'];
        rec.status = order[(order.indexOf(rec.status) + 1) % order.length];
        playNote(659.25, 0, 0.16, 0.11, 'triangle');
        renderSuspectBeat(book);
      });
    });

    document.getElementById('btnSpeakHallway').addEventListener('click', () => speakText(hallwayLine, 1.05));
  }

  /* ---------------- BEAT 6: 5-MIN EXIT SENTENCE & WRITING XP ---------------- */
  function renderExitBeat(book) {
    const ex = book.exitPrompts;
    stageEl.innerHTML = `
      <section class="stage-card">
        <div class="beat-header">
          <div>
            <div class="beat-eyebrow">5-Minute Calm Detective Notebook Closure · Class ${activeClass}</div>
            <h1 class="beat-title">Write Your 3-Point Detective Exit Sentence!</h1>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn3d" id="btnToggleWb">${showWordBank ? 'Hide Word Bank' : 'Show Word Bank'}</button>
            <a class="btn3d" href="../season2/floor-homework.html" target="_blank" rel="noopener">Lantern Floor Homework ↗</a>
          </div>
        </div>

        <div class="exit-grid">
          <div class="exit-card">
            <div>
              <div class="beat-eyebrow" style="margin-bottom:4px;">Today’s Mystery Question</div>
              <div class="big-prompt" style="font-size:clamp(1.2rem,1.8vw,1.55rem);">${ex.question}</div>
            </div>
            <div><span class="trap-pill">1-Word Trap: “${ex.badTrap}”</span></div>
            <div class="full-sent-pill">${ex.goodModel}</div>
            <div class="writing-rules">
              <span class="rule-pill">1. Capital Letter (A–Z)</span>
              <span class="rule-pill">2. Finger Spaces</span>
              <span class="rule-pill">3. Full Stop ( . )</span>
            </div>
          </div>

          <div class="exit-card">
            <div class="tier-frame">
              <span class="tier-tag">★ Explorers &amp; ★★ Detectives</span>
              <div>${ex.starterA}</div>
            </div>
            <div class="tier-frame">
              <span class="tier-tag">★★★ Star Author “Because” Theory</span>
              <div>${ex.starterB}</div>
            </div>

            ${showWordBank ? `
              <div>
                <div class="beat-eyebrow" style="margin-bottom:5px;">Tap Any Word to Hear It</div>
                <div class="word-bank-box">
                  ${ex.wordBank.map(w => `<span class="wb-chip" data-wb="${w}">${w}</span>`).join('')}
                </div>
              </div>` : ''}

            <button type="button" class="btn3d green" id="btnAwardWriting" style="width:100%;min-height:54px;font-size:1.05rem;" ${writingAwardedByClass[activeClass] ? 'disabled' : ''}>
              <svg class="ico" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              <span>${writingAwardedByClass[activeClass] ? `Writing XP Awarded (+15 XP · Class ${activeClass}!)` : 'Award Writing XP (+15 XP All 4 Teams & Full Lantern!)'}</span>
            </button>
          </div>
        </div>
      </section>`;

    document.getElementById('btnToggleWb').addEventListener('click', () => {
      showWordBank = !showWordBank;
      renderExitBeat(book);
    });

    stageEl.querySelectorAll('[data-wb]').forEach(chip => {
      chip.addEventListener('click', () => speakText(chip.getAttribute('data-wb'), 1.05));
    });

    document.getElementById('btnAwardWriting').addEventListener('click', () => {
      if (writingAwardedByClass[activeClass]) return;
      writingAwardedByClass[activeClass] = true;
      const reason = `Anime Mystery Exit Writing (${activeClass})`;
      TEAMS.forEach((_, idx) => { TEAMS[idx].pts += 15; });
      const queuedCount = queueClassWritingInbox(15, reason);
      try {
        const detail = { className: activeClass, allTeams: true, amount: 15, skill: 'writing', reason, queuedCount };
        window.dispatchEvent(new CustomEvent('eaa:award-xp', { detail }));
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'eaa:award-xp', ...detail }, '*');
        }
      } catch (_) {}
      renderTeams();
      chargeLantern(100);
      playFanfare();
      fireConfetti();
      renderExitBeat(book);
    });
  }

  /* ---------------- NAVIGATION & CLASS SWITCHING ---------------- */
  function renderCurrentBeat() {
    const book = BOOKS[activeBookId];
    document.body.setAttribute('data-book', activeBookId);
    document.body.setAttribute('data-side', activeSide);
    document.getElementById('btnOpenBooklet').href = `index.html?book=${activeBookId}&ed=${activeClass}`;
    renderBeatRail();

    if (currentBeat === 0) renderQuestionBeat(book);
    else if (currentBeat === 1) renderComicBeat(book);
    else if (currentBeat === 2) renderSpellBeat(book, false);
    else if (currentBeat === 3) renderGame3dBeat(book);
    else if (currentBeat === 4) renderSuspectBeat(book);
    else renderExitBeat(book);

    document.getElementById('btnPrevBeat').disabled = currentBeat === 0;
    document.getElementById('btnNextBeat').disabled = currentBeat === BEATS.length - 1;
  }

  function goToBeat(idx) {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    completedBeats.add(currentBeat);
    currentBeat = Math.max(0, Math.min(BEATS.length - 1, idx));
    chargeLantern(6);
    renderCurrentBeat();
  }

  function setClass(cls) {
    const up = String(cls || '3A').toUpperCase();
    if (up === '3B') { activeClass = '3B'; activeBookId = 'g3'; activeSide = 'B'; }
    else if (up === '4A') { activeClass = '4A'; activeBookId = 'g4'; activeSide = 'A'; }
    else if (up === '4B') { activeClass = '4B'; activeBookId = 'g4'; activeSide = 'B'; }
    else { activeClass = '3A'; activeBookId = 'g3'; activeSide = 'A'; }

    document.querySelectorAll('.class-pill-group button').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-cls') === activeClass);
    });
    qwIdx = 0; qwAnswered = false;
    comicChIdx = 0; comicPanelIdx = 0;
    spellIdx = 0; spellTiles = [];
    renderCurrentBeat();
  }

  document.querySelectorAll('.class-pill-group button').forEach(btn => {
    btn.addEventListener('click', () => setClass(btn.getAttribute('data-cls')));
  });

  document.getElementById('btnPrevBeat').addEventListener('click', () => goToBeat(currentBeat - 1));
  document.getElementById('btnNextBeat').addEventListener('click', () => goToBeat(currentBeat + 1));

  /* Classroom HUD Soundboard, Timer, Guide, Fullscreen */
  document.getElementById('btnBell').addEventListener('click', playBell);
  document.getElementById('btnClap').addEventListener('click', () => { playFanfare(); fireConfetti(); });
  document.getElementById('btnMusic').addEventListener('click', function () {
    musicOn = !musicOn;
    this.classList.toggle('active-toggle', musicOn);
    if (musicOn) bgMusic.play().catch(() => {});
    else bgMusic.pause();
  });

  document.getElementById('btnTimer').addEventListener('click', () => { timerRunning = !timerRunning; });
  setInterval(() => {
    if (!timerRunning || timerSec <= 0) return;
    timerSec--;
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    document.getElementById('timerText').textContent = `${m}:${s}`;
  }, 1000);

  const guideBackdrop = document.getElementById('guideBackdrop');
  document.getElementById('btnGuide').addEventListener('click', () => guideBackdrop.classList.add('open'));
  document.getElementById('btnCloseGuide').addEventListener('click', () => guideBackdrop.classList.remove('open'));
  guideBackdrop.addEventListener('click', e => { if (e.target === guideBackdrop) guideBackdrop.classList.remove('open'); });

  document.getElementById('btnFs').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  /* Wireless Clicker / Arrow Keys Support */
  document.addEventListener('keydown', e => {
    if (currentBeat === 1 && e.key === 'ArrowRight') {
      const btn = document.getElementById('btnNextPanel');
      if (btn) btn.click();
    } else if (currentBeat === 1 && e.key === 'ArrowLeft') {
      const btn = document.getElementById('btnPrevPanel');
      if (btn) btn.click();
    }
  });

  /* Deep-link params (?class=4A&beat=1) */
  const params = new URLSearchParams(window.location.search);
  renderTeams();
  if (params.has('beat')) currentBeat = Math.max(0, Math.min(BEATS.length - 1, parseInt(params.get('beat'), 10) || 0));
  setClass(params.get('class') || params.get('ed') || '3A');
})();
