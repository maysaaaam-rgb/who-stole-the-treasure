/* Ship Week page logic. Prepared by Claude, 29 Nov 2026. Follows AGENTS.md:
   - pictures, characters, character voices, video and music come ONLY from Gemini's files in exam-week/media/
     (names in media/README.txt). A missing file shows nothing: no emoji, no SVG drawing, no placeholder.
   - sound effects come from the platform engine js/audio.js (window.soundEngine).
   - the computer voice is used only for narration and for reading words/sentences, at rate 0.88, pitch 1.05, en-US (§1.3). */
(function () {
  'use strict';
  var D = window.SHIP_WEEK;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ST_KEY = 'shipweek_state_v1', CL_KEY = 'shipweek_clues_v1', DONE_KEY = 'shipweek_done_v1';
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  /* ---------- state: class + lesson 1-7 (each class has its own 7 lessons this week, D.SCHEDULE) ---------- */
  function dateOf(dayId) { var d = D.DAYS.filter(function (x) { return x.id === dayId; })[0]; return d ? d.date : ''; }
  function slotMs(slot) { var p = dateOf(slot[0]).split('-'), t = slot[1].split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]).getTime(); }
  function slotOf(clsId, n) { var s = D.SCHEDULE[clsId]; return s ? s[n - 1] : null; }
  /* the lesson running now (from 10 min before to 40 min after the start), in any class */
  function lessonNow() {
    var now = Date.now(), hit = null;
    Object.keys(D.SCHEDULE).forEach(function (c) { D.SCHEDULE[c].forEach(function (sl, i) { var t = slotMs(sl); if (now >= t - 600000 && now <= t + 2400000) hit = { cls: c, lesson: i + 1 }; }); });
    return hit;
  }
  /* this class's next lesson (or the last one when the week is over) */
  function nextLesson(clsId) {
    var s = D.SCHEDULE[clsId] || [], now = Date.now();
    for (var i = 0; i < s.length; i++) if (slotMs(s[i]) + 2400000 >= now) return i + 1;
    return s.length || 1;
  }
  var qs = new URLSearchParams(location.search);
  var st = load(ST_KEY, {});
  var live = lessonNow();
  var startCls = qs.get('class') || (live && live.cls) || st.cls || 'class-3a';
  var state = {
    cls: startCls,
    lesson: +(qs.get('lesson') || (live && live.cls === startCls && live.lesson) || nextLesson(startCls) || 1),
    step: 0
  };
  if (!(state.lesson >= 1 && state.lesson <= 7)) state.lesson = 1;
  if (st.cls === state.cls && st.lesson === state.lesson) state.step = st.step || 0;
  function persist() { save(ST_KEY, { cls: state.cls, lesson: state.lesson, step: state.step }); }
  function storyDay() { return D.STORY_FOR[state.lesson - 1] || 'mon'; }
  function slotLabel(n) { var sl = slotOf(state.cls, n); if (!sl) return ''; var d = D.DAYS.filter(function (x) { return x.id === sl[0]; })[0]; return (d ? d.short : sl[0]) + ' ' + sl[1]; }
  function cls() { return D.CLASSES.filter(function (c) { return c.id === state.cls; })[0] || D.CLASSES[0]; }
  function grade() { return cls().grade; }
  function lessonObj() { return D.LESSONS[grade()][state.lesson - 1]; }
  function wordObj(w) { return D.WORDS[grade()].filter(function (x) { return x.w === w; })[0] || { w: w }; }

  /* ---------- media (Gemini files are optional) ---------- */
  var mediaCache = {};
  function hasMedia(path) {
    if (mediaCache[path] !== undefined) return Promise.resolve(mediaCache[path]);
    return fetch(path, { method: 'HEAD', cache: 'no-store' }).then(function (r) { mediaCache[path] = r.ok; return r.ok; }).catch(function () { mediaCache[path] = false; return false; });
  }

  /* ---------- voice ---------- */
  var voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice() {
    var pref = ['Microsoft Aria', 'Microsoft Jenny', 'Google US English', 'Samantha'];
    for (var i = 0; i < pref.length; i++) { var v = voices.filter(function (x) { return x.name.indexOf(pref[i]) >= 0; })[0]; if (v) return v; }
    return voices.filter(function (x) { return /^en(-|_)US/i.test(x.lang); })[0] || voices.filter(function (x) { return /^en(-|_)/i.test(x.lang); })[0] || null;
  }
  function speak(text, opts) {   // narration / word reading only (AGENTS.md §1.3 calibration)
    opts = opts || {};
    return new Promise(function (res) {
      if (!('speechSynthesis' in window)) { res(); return; }
      try {
        if (!opts.queue) speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        var v = pickVoice(); if (v) u.voice = v;
        u.lang = 'en-US';
        u.rate = 0.88; u.pitch = 1.05;
        u.onend = res; u.onerror = res;
        speechSynthesis.speak(u);
      } catch (e) { res(); }
    });
  }
  var curAudio = null;
  function stopVoice() { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } if (curAudio) { curAudio.pause(); curAudio = null; } }
  function playFileOrSpeak(path, text, opts) {
    stopVoice();
    return hasMedia(path).then(function (ok) {
      if (!ok) return speak(text, opts);
      return new Promise(function (res) { curAudio = new Audio(path); curAudio.onended = res; curAudio.onerror = function () { speak(text, opts).then(res); }; curAudio.play().catch(function () { speak(text, opts).then(res); }); });
    });
  }

  /* ---------- sound effects: the platform engine (js/audio.js) + Gemini files ---------- */
  function eng() { return window.soundEngine || null; }
  function playFile(path) { return hasMedia(path).then(function (ok) { if (ok) { var a = new Audio(path); a.volume = .85; a.play().catch(function () {}); } return ok; }); }
  var SFX = {
    ding: function () { var e = eng(); if (e) e.playCorrect(); },
    oops: function () { var e = eng(); if (e) e.playWrong(); },
    win: function () { playFile('media/music/win.mp3').then(function (ok) { var e = eng(); if (!ok && e) e.playFanfare(); }); },
    bell: function () { playFile('media/music/timer-end.mp3').then(function (ok) { var e = eng(); if (!ok && e) e.playClue(); }); }
  };
  /* music: only Gemini's sea-theme.mp3; the button stays hidden until that file exists */
  var music = { on: false, el: null };
  hasMedia('media/music/sea-theme.mp3').then(function (ok) { if (ok) $('#btnMusic').classList.remove('hidden'); });
  function toggleMusic() {
    music.on = !music.on;
    $('#btnMusic').classList.toggle('on', music.on);
    if (!music.el) { music.el = new Audio('media/music/sea-theme.mp3'); music.el.loop = true; music.el.volume = .3; }
    if (music.on) music.el.play().catch(function () {}); else music.el.pause();
  }
  function duck(on) { if (music.el) music.el.volume = on ? .08 : .3; }

  /* ---------- confetti ---------- */
  function confetti() {
    var cv = $('#confetti'), cx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    var cols = ['#F4B860', '#F08A5D', '#1F8A8A', '#C99A3B', '#FFF8E8', '#0F5257'], P = [];
    for (var i = 0; i < 180; i++) P.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5, vx: (Math.random() - .5) * 4, vy: 3 + Math.random() * 5, r: 5 + Math.random() * 7, c: cols[i % cols.length], a: Math.random() * 6 });
    var t0 = performance.now();
    (function fr(t) {
      cx.clearRect(0, 0, cv.width, cv.height);
      P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.a += .1; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); });
      if (t - t0 < 3800) requestAnimationFrame(fr); else cx.clearRect(0, 0, cv.width, cv.height);
    })(t0);
  }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }

  /* ---------- clues (H E R O per class) ---------- */
  var clues = load(CL_KEY, {});
  function hasClue(c, L) { return !!(clues[c] && clues[c][L]); }
  function setClue(c, L, on) { clues[c] = clues[c] || {}; clues[c][L] = on; save(CL_KEY, clues); }
  function winClue(L) {
    if (hasClue(state.cls, L)) { toast(cls().name + ' already has the letter ' + L + '!'); return; }
    setClue(state.cls, L, true); renderHero(L); SFX.win(); confetti();
    var lines = { H: 'You won the letter H!', E: 'You won the letter E!', R: 'You won the letter R!', O: 'You won the letter O! Do you know the secret word?' };
    speak((lines[L] || 'You won a letter!') + ' Great work, agents!');
  }

  /* ---------- rendering ---------- */
  /* Gemini picture or nothing (AGENTS.md §1.2: no drawn characters, no placeholder art) */
  function pic(path, alt, cls) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + path + '" alt="' + esc(alt || '') + '" onerror="var p=this.parentNode;this.remove();if(p&&p.classList.contains(\'pic\'))p.remove()">'; }
  function slug(w) { return String(w).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

  function renderStory() {
    var s = D.STORY[storyDay()];
    var el = $('#storyCard');
    el.innerHTML =
      '<div class="scene hidden" id="scene"></div>' +
      '<div class="who captain"><div class="face hidden" id="faceC"></div><div><div class="name">Captain Coral</div><div class="bubble">' + esc(s.captain) + '</div></div></div>' +
      '<div class="who inky"><div class="face hidden" id="faceI"></div><div><div class="name">Inky the Word Thief</div><div class="bubble">' + esc(s.inky) + '</div></div></div>' +
      '<div class="row"><button class="btn gold big" id="playMsg">▶ Play the message</button><button class="btn ghost" id="stopMsg">■ Stop</button></div>';
    hasMedia('media/ship-hero.webp').then(function (ok) { if (ok) { var sc = $('#scene'); sc.innerHTML = '<img src="media/ship-hero.webp" alt="Captain Coral\'s ship at the island">'; sc.classList.remove('hidden'); } });
    hasMedia('media/captain.webp').then(function (ok) { if (ok) { var f = $('#faceC'); f.innerHTML = '<img src="media/captain.webp" alt="Captain Coral">'; f.classList.remove('hidden'); } });
    hasMedia('media/inky.webp').then(function (ok) { if (ok) { var f = $('#faceI'); f.innerHTML = '<img src="media/inky.webp" alt="Inky">'; f.classList.remove('hidden'); } });
    $('#playMsg').onclick = playMessage;
    $('#stopMsg').onclick = function () { stopVoice(); var v = document.querySelector('#tool video'); if (v) v.pause(); duck(false); };
  }
  function playMessage() {
    var day = storyDay(), s = D.STORY[day];
    function voices() {
      duck(true);
      // Gemini voice files; until they exist, the narrator voice reads both lines (no fake character voices)
      return playFileOrSpeak('media/voice/' + day + '-captain.mp3', 'Captain Coral says: ' + s.captain)
        .then(function () { return playFileOrSpeak('media/voice/' + day + '-inky.mp3', 'Inky says: ' + s.inky); })
        .then(function () { duck(false); });
    }
    hasMedia('media/video/' + day + '-message.mp4').then(function (ok) {
      if (!ok) { voices(); return; }
      // the video is a short scene (about 8 s); the captain and Inky speak right after it
      openTool('Ship Message', '<div class="center"><video id="msgVid" src="media/video/' + day + '-message.mp4" autoplay playsinline style="max-width:92%;max-height:62vh;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.3)"></video>' +
        '<div class="say" style="max-width:1300px;font-size:1.6em">' + esc(s.captain) + '</div></div>');
      duck(true);
      var v = $('#msgVid'); v.onended = voices; v.onerror = voices;
    });
  }

  function renderHero(justWon) {
    var el = $('#heroCard');
    var letters = D.SECRET.split('');
    el.innerHTML = '<h3>🗝️ ' + esc(cls().name) + "'s clue letters</h3><div class=\"letters\">" +
      letters.map(function (L) { return '<div class="letter' + (hasClue(state.cls, L) ? ' won' : '') + '" data-l="' + L + '" title="Tap to win / undo">' + L + '</div>'; }).join('') +
      '</div><div class="note">Win a letter when 4 out of 5 Agent Reports are all correct. Tap a letter to give it (tap again to undo).</div>';
    el.querySelectorAll('.letter').forEach(function (b) {
      b.onclick = function () {
        var L = b.getAttribute('data-l');
        if (hasClue(state.cls, L)) { if (confirm('Take the letter ' + L + ' back from ' + cls().name + '?')) { setClue(state.cls, L, false); renderHero(); } }
        else winClue(L);
      };
    });
  }

  function renderLessonCard() {
    var l = lessonObj(), g = grade();
    var unitName = (l.unit && D.UNIT_NAMES[g][l.unit]) || (l.unit === 'all' ? 'Units 1–5 + MEB' : '');
    var night = D.NIGHTS[g][[1, 2, 3, 5].indexOf(state.lesson)];
    $('#lessonCard').innerHTML =
      '<div class="kase">' + esc(l.kase) + '</div>' +
      '<div class="meta">' + esc(unitName) + ' · ' + esc(l.pages) + '</div>' +
      '<div><span class="tag">Grade ' + g + '</span><span class="tag">' + esc(cls().name) + '</span><span class="tag">Lesson ' + state.lesson + ' of 7 · ' + esc(slotLabel(state.lesson)) + '</span></div>' +
      (night ? '<div class="meta" style="margin-top:10px">🌙 Night Mission tonight: <b>' + esc(night.words.join(', ')) + '</b> + “' + esc(night.frame) + '”</div>' : '') +
      '<div class="row" style="margin-top:10px"><button class="btn ghost" id="openBank">🔤 All 40 words</button><button class="btn ghost" id="openMap">🗺️ Exam map</button></div>';
    $('#openBank').onclick = function () { toolWords('Word Bank · all 40 words', D.WORDS[g].map(function (x) { return x.w; }), { mode: 'show', filters: true }); };
    $('#openMap').onclick = toolMap;
  }

  var doneMap = load(DONE_KEY, {});
  function doneKey(i) { return state.cls + '|L' + state.lesson + '|' + i; }

  function primaryBtn(s, i) {
    var b = [];
    switch (s.k) {
      case 'story': b.push('<button class="btn gold" data-act="msg">▶ Ship message</button>', '<button class="btn" data-act="map">🗺️ Exam map</button>'); break;
      case 'check': b.push('<button class="btn" data-act="check">📝 Open Word Check</button>'); break;
      case 'game': case 'speak': if (s.game) b.push('<button class="btn" data-act="game">🎮 ' + esc(s.game.label) + '</button>'); if (s.alt) b.push('<button class="btn ghost" data-act="alt">or ' + esc(s.alt.label) + '</button>'); break;
      case 'words': b.push('<button class="btn" data-act="words">🔐 Open word board</button>'); break;
      case 'listen': b.push('<button class="btn" data-act="listen">👂 Open listening</button>'); break;
      case 'sentences': b.push('<button class="btn" data-act="sent">🧩 Open sentences</button>'); if (s.report) b.push('<button class="btn ghost" data-act="report">📨 Agent Report</button>'); break;
      case 'scramble': b.push('<button class="btn" data-act="scramble">🧩 Open word order</button>'); break;
      case 'reading': b.push('<button class="btn" data-act="reading">📖 Open the text</button>'); break;
      case 'flags': b.push('<button class="btn" data-act="flags">🌍 Open flags</button>'); break;
      case 'numbers': b.push('<button class="btn" data-act="numbers">🔢 Open bingo caller</button>'); break;
      case 'report': b.push('<button class="btn" data-act="report">📨 Open Agent Report</button>'); break;
      case 'exam': b.push('<button class="btn" data-act="xlisten">🎧 Exam listening</button>', '<button class="btn coral" data-act="exam">⏱️ Big exam timer</button>', '<button class="btn ghost" data-act="xpaper">🖨️ Exam paper</button>', '<button class="btn ghost" data-act="xkey">🔑 Answer key</button>'); break;
      case 'fix': b.push('<button class="btn" data-act="bank">🔤 Word board (all words)</button>', '<button class="btn ghost" data-act="map">🗺️ Exam map</button>'); break;
      case 'tips': b.push('<button class="btn" data-act="tips">✅ Show exam tips</button>'); break;
      case 'chest': b.push('<button class="btn gold big" data-act="chest">💎 Open the treasure chest</button>'); break;
      case 'hands': {
        b.push('<button class="btn coral" data-act="rules">📋 Rules on the board</button>');
        var H = { mime: '🤫 Secret word', backwrite: '🤫 Secret word', tiles: '🔊 Say the word', lineup: '🧩 Check the sentences', runtouch: '🎯 Tap race on the board', hunt: '🔎 Hunt list on the board', potato: '🥔 Start Hot Potato', flags: '🌍 Flags on the board' };
        if (H[s.gid]) b.push('<button class="btn" data-act="helper">' + H[s.gid] + '</button>');
        if (s.game) b.push('<button class="btn ghost" data-act="game">🖨️ ' + esc(s.game.label) + '</button>');
        if (['mime', 'tiles', 'runtouch', 'potato', 'hunt', 'backwrite'].indexOf(s.gid) >= 0) b.push('<button class="btn ghost" data-act="scores">🏆 Team scores</button>');
        break;
      }
    }
    if (s.clue) b.push('<button class="btn gold" data-act="clue">🗝️ Win the letter ' + s.clue + '</button>');
    b.push('<button class="btn ghost" data-act="timer">⏱ ' + s.min + ' min</button>');
    return b.join('');
  }

  function renderSteps() {
    var l = lessonObj();
    var total = l.steps.reduce(function (a, s) { return a + s.min; }, 0);
    var h = '<div class="lesson-head"><h2>Lesson ' + state.lesson + ' · ' + esc(slotLabel(state.lesson)) + ': ' + esc(l.title) + '</h2><span class="sum">' + l.steps.length + ' steps · ' + total + ' min</span></div>';
    l.steps.forEach(function (s, i) {
      var cur = i === state.step, done = !!doneMap[doneKey(i)];
      h += '<article class="step' + (cur ? ' cur' : '') + (done ? ' done' : '') + '" data-i="' + i + '">' +
        '<div class="num" data-act="done" title="Mark done">' + (done ? '✓' : s.icon) + '</div>' +
        '<div><div class="t" data-act="select"><b>' + (i + 1) + '. ' + esc(s.name) + '</b><span class="min">' + s.min + ' min</span>' + modeBadge(s) + '</div>' +
        (s.need ? '<div class="tip">🧺 ' + esc(s.need) + '</div>' : '') +
        (s.k === 'hands' && s.words && s.words.length ? '<div class="out">Words: ' + esc(s.words.join(', ')) + '</div>' : '') +
        '<div class="do">' + esc(s.do) + '</div>' +
        (s.tip ? '<div class="tip">💡 ' + esc(s.tip) + '</div>' : '') +
        '<div class="out">🎯 ' + esc(s.out) + '</div>' +
        '<div class="row">' + primaryBtn(s, i) + '</div></div></article>';
    });
    h += '<div class="next-row">' + (state.lesson < 7 ? '<button class="btn gold big" id="toL2">Lesson ' + (state.lesson + 1) + ' ▶</button>' : '') + '</div>';
    var el = $('#steps'); el.innerHTML = h;
    el.querySelectorAll('.step').forEach(function (card) {
      var i = +card.getAttribute('data-i'), s = l.steps[i];
      card.querySelectorAll('[data-act]').forEach(function (b) {
        b.onclick = function (ev) { ev.stopPropagation(); act(b.getAttribute('data-act'), s, i); };
      });
    });
    var n = $('#toL2'); if (n) n.onclick = function () { state.lesson += 1; state.step = 0; persist(); renderAll(); scrollTo({ top: 0, behavior: 'smooth' }); };
  }
  function selectStep(i) { state.step = i; persist(); renderSteps(); }

  function act(a, s, i) {
    if (a !== 'done' && a !== 'select') selectStep(i);
    var g = grade();
    switch (a) {
      case 'select': selectStep(i); break;
      case 'done':
        doneMap[doneKey(i)] = !doneMap[doneKey(i)]; save(DONE_KEY, doneMap);
        if (doneMap[doneKey(i)]) { SFX.ding(); state.step = Math.min(i + 1, lessonObj().steps.length - 1); persist(); }
        renderSteps(); break;
      case 'msg': playMessage(); break;
      case 'map': toolMap(); break;
      case 'check': toolCheck(); break;
      case 'game': openGame(s.game); break;
      case 'alt': openGame(s.alt); break;
      case 'words': toolWords(s.name, s.words, { tip: s.tip }); break;
      case 'bank': toolWords('Word Bank · all 40 words', D.WORDS[g].map(function (x) { return x.w; }), { mode: 'missing', filters: true }); break;
      case 'listen': toolListen(s); break;
      case 'sent': toolSentences(s); break;
      case 'scramble': toolScramble(s); break;
      case 'reading': toolReading(s); break;
      case 'flags': toolFlags(); break;
      case 'numbers': toolNumbers(); break;
      case 'report': toolReport(s); break;
      case 'tips': toolTips(); break;
      case 'exam': startTimer(s.k === 'exam' && s.min >= 30 ? 30 : s.min, true); break;
      case 'xlisten': toolExamListen(g); break;
      case 'xpaper': window.open('exams/English-Exam-Grade' + g + '.pdf', '_blank'); break;
      case 'xkey': openAnswerKey(g); break;
      case 'chest': toolChest(); break;
      case 'clue': winClue(s.clue); break;
      case 'timer': startTimer(s.min, false); break;
      case 'rules': toolRules(s); break;
      case 'scores': toolScores(); break;
      case 'helper':
        if (s.gid === 'mime' || s.gid === 'backwrite') toolSecret(s, false);
        else if (s.gid === 'tiles') toolSecret(s, true);
        else if (s.gid === 'lineup') toolScramble({ name: 'Sentence Line-up', items: s.items });
        else if (s.gid === 'runtouch') toolTapRace(s);
        else if (s.gid === 'hunt') toolWords(s.name + ' · find it in the classroom', s.words || [], { mode: 'show', tip: 'Find it, then write the word and one full sentence in your notebook.' });
        else if (s.gid === 'potato') toolPotato(s);
        else if (s.gid === 'flags') toolFlags();
        break;
    }
  }

  function openAnswerKey(g) {
    var rel = 'exams/Teacher-Key-Grade' + g + '.pdf';
    var localPath = 'DV/exam-week/' + rel;
    var isLocal = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname || '');
    function showMissing() {
      openTool('🔑 Teacher Answer Key · Grade ' + g,
        '<div style="min-height:52vh;display:grid;place-items:center;padding:12px">' +
          '<div style="max-width:640px;width:100%;padding:26px 24px;background:#FFF8E8;border:4px solid #C99A3B;border-radius:24px;color:#3B2A1A;text-align:center;box-shadow:0 18px 40px rgba(59,42,26,.14)">' +
            '<div style="font-size:48px;margin-bottom:10px">🔑</div>' +
            '<p style="font-size:clamp(18px,2vw,22px);font-weight:800;margin:0 0 12px">The answer key is on your laptop:</p>' +
            '<div style="font-family:ui-monospace,Consolas,monospace;font-size:clamp(13.5px,1.5vw,18px);font-weight:800;background:#F3E2C0;border:2px solid #C99A3B;border-radius:14px;padding:12px 14px;overflow-wrap:anywhere;user-select:all">open ' + esc(localPath) + '</div>' +
            '<p style="font-size:15px;color:#634A31;margin:14px 0 0">Answer keys stay off the public site so pupils cannot open them.</p>' +
          '</div>' +
        '</div>');
    }
    if (!isLocal) { showMissing(); return; }
    if (location.protocol === 'file:') {
      if (confirm('Open the answer key? It has all the answers: open it on your laptop, not on the board.')) window.open(rel, '_blank');
      return;
    }
    fetch(rel, { method: 'HEAD' }).then(function (r) {
      if (!r.ok) { showMissing(); return; }
      if (confirm('Open the answer key? It has all the answers: open it on your laptop, not on the board.')) window.open(rel, '_blank');
    }).catch(function () { showMissing(); });
  }

  function renderChips() {
    $('#classChips').innerHTML = D.CLASSES.map(function (c) { return '<button class="chip' + (c.id === state.cls ? ' on' : '') + '" data-c="' + c.id + '">' + c.name + '</button>'; }).join('');
    var nowL = lessonNow();
    $('#dayChips').innerHTML = '';
    $('#lessonChips').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(function (n) {
      var lab = n <= 5 ? 'L' + n : n === 6 ? '📝 Exam' : '🎤 Speak';
      var isNow = nowL && nowL.cls === state.cls && nowL.lesson === n;
      return '<button class="chip' + (n === state.lesson ? ' on' : '') + (isNow ? ' today' : '') + '" data-l="' + n + '" title="' + esc(slotLabel(n)) + '">' + lab + '<small style="display:block;font-size:.7em;opacity:.8">' + esc(slotLabel(n)) + '</small></button>';
    }).join('');
    document.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { state.cls = b.getAttribute('data-c'); state.lesson = nextLesson(state.cls); state.step = 0; persist(); renderAll(); }; });
    document.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { state.lesson = +b.getAttribute('data-l'); state.step = 0; persist(); renderAll(); }; });
  }
  function renderAll() { renderChips(); renderStory(); renderHero(); renderLessonCard(); renderSteps(); }

  /* ---------- tool overlay ---------- */
  function openTool(title, html, headBtns) {
    $('#toolTitle').textContent = title;
    $('#toolHeadBtns').innerHTML = headBtns || '';
    $('#toolBody').innerHTML = html;
    $('#tool').classList.remove('hidden');
  }
  function closeTool() { $('#tool').classList.add('hidden'); $('#toolBody').innerHTML = ''; stopVoice(); duck(false); }
  $('#toolClose').onclick = closeTool;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#game').classList.contains('hidden')) closeGame(); else closeTool(); } });

  /* missing letters: hide ~40% (vowels first, never the first letter) */
  function gaps(word) {
    var chars = word.split(''), idx = [], n = Math.max(1, Math.round(word.replace(/\s/g, '').length * .4));
    for (var i = 1; i < chars.length; i++) if (/[aeiou]/i.test(chars[i])) idx.push(i);
    for (var j = chars.length - 1; j > 0 && idx.length < n; j--) if (/[a-z]/i.test(chars[j]) && idx.indexOf(j) < 0) idx.push(j);
    idx = idx.slice(0, n);
    return chars.map(function (c, k) { return c === ' ' ? '&nbsp;&nbsp;' : idx.indexOf(k) >= 0 ? '<span class="gap">' + esc(c) + '</span>' : esc(c); }).join('');
  }

  function toolWords(title, words, opt) {
    opt = opt || {};
    var g = grade(), mode = opt.mode || 'missing', unitFilter = 'all';
    var list = words.map(wordObj);
    function body() {
      var shown = list.filter(function (x) { return unitFilter === 'all' || String(x.u) === unitFilter; });
      return (opt.tip ? '<div class="rule" style="margin:0 auto 18px;font-size:1.4em">💡 ' + esc(opt.tip) + '</div>' : '') +
        '<div class="wgrid">' + shown.map(function (x, i) {
          var wd = mode === 'missing' ? gaps(x.w) : esc(x.w);
          return '<div class="wcard' + (mode === 'listen' ? ' hide' : '') + '" data-w="' + esc(x.w) + '"><div class="pic">' + pic('media/words/' + slug(x.w) + '.webp', x.w) + '</div><div class="tray"><div class="n">' + (i + 1) + (x.gold ? ' · Gold word' : '') + '</div><div class="wd">' + wd + '</div></div></div>';
        }).join('') + '</div>';
    }
    var filters = opt.filters ? '<button class="tbtn" data-u="all">All</button>' + [1, 2, 3, 4, 5, 'M'].map(function (u) { return '<button class="tbtn" data-u="' + u + '">' + (u === 'M' ? 'MEB' : 'U' + u) + '</button>'; }).join('') : '';
    var head = '<button class="tbtn" data-m="missing">🖋️ Inky\'s letters</button><button class="tbtn" data-m="listen">👂 Listen & write</button><button class="tbtn" data-m="show">👀 Show words</button><button class="tbtn" data-m="shuffle">🔀 Shuffle</button>' + filters;
    openTool(title, body(), head);
    function wire() {
      document.querySelectorAll('#toolHeadBtns [data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === mode); });
      document.querySelectorAll('#toolHeadBtns [data-u]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-u') === unitFilter); });
      document.querySelectorAll('#toolBody .wcard').forEach(function (c) {
        c.onclick = function () {
          var w = c.getAttribute('data-w');
          if (mode === 'listen' && c.classList.contains('hide') && c.dataset.heard) { c.classList.remove('hide'); c.classList.add('revealed'); SFX.ding(); return; }
          if (mode === 'missing' && c.dataset.heard && c.querySelector('.gap:not(.show)')) { c.querySelectorAll('.gap').forEach(function (gp) { gp.classList.add('show'); }); c.classList.add('revealed'); SFX.ding(); return; }
          c.dataset.heard = '1'; speak(w + '. ' + w + '.', { rate: .8 });
        };
      });
    }
    $('#toolHeadBtns').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m === 'shuffle') { list.sort(function () { return Math.random() - .5; }); }
      else if (b.dataset.m) mode = b.dataset.m;
      if (b.dataset.u) unitFilter = b.dataset.u;
      $('#toolBody').innerHTML = body(); wire();
    };
    wire();
  }

  function toolCheck() {
    var words = D.CHECK[grade()], i = 0;
    function body() {
      return '<div class="center"><div class="say">Write the word you hear.</div><div class="huge" id="ckNum">' + (i ? i : '1–10') + '</div>' +
        '<div class="row" style="justify-content:center"><button class="btn big" id="ckNext">' + (i ? '▶ Say next' : '▶ Start') + '</button><button class="btn ghost big" id="ckAgain">🔁 Say again</button><button class="btn gold big" id="ckShow">👀 Show answers</button></div>' +
        '<div class="hist" id="ckList"></div></div>';
    }
    openTool('Word Check · ' + cls().name, body());
    function say() { if (i) speak('Number ' + i + '. ' + words[i - 1] + '. ' + words[i - 1] + '.', { rate: .8 }); }
    $('#ckNext').onclick = function () { if (i >= words.length) { toast('All 10 words done!'); return; } i++; $('#ckNum').textContent = i; this.textContent = '▶ Say next'; say(); };
    $('#ckAgain').onclick = say;
    $('#ckShow').onclick = function () { $('#ckList').innerHTML = words.map(function (w, k) { return '<span>' + (k + 1) + '. ' + esc(w) + '</span>'; }).join(''); };
  }

  /* Tap Race (no printing): the pictures are on the board; the board says a sentence twice; one pupil per team taps the right picture. */
  function toolTapRace(s) {
    var items = (s.items || []).slice(), order = items.map(function (_, k) { return k; }).sort(function () { return Math.random() - .5; }), at = -1;
    var cards = items.map(function (it) { return wordObj(it.gap); }).sort(function () { return Math.random() - .5; });
    var html = '<div class="say" id="trSay" style="text-align:center;margin-bottom:14px">Listen and tap the picture!</div><div class="wgrid">' + cards.map(function (x) {
      return '<div class="wcard hide" data-w="' + esc(x.w) + '"><div class="pic">' + pic('media/words/' + slug(x.w) + '.webp', x.w) + '</div><div class="tray"><div class="wd">' + esc(x.w) + '</div></div></div>';
    }).join('') + '</div>';
    openTool('Tap Race · listen and tap the picture', html, '<button class="tbtn gold" id="trNext">▶ Next sentence</button><button class="tbtn" id="trAgain">🔁 Again</button><button class="tbtn" id="trAll">👀 Show words</button>');
    function cur() { return at >= 0 && at < order.length ? items[order[at]] : null; }
    function play() { var it = cur(); if (!it) return; speak(it.s, { rate: .85 }).then(function () { setTimeout(function () { speak(it.s, { rate: .85, queue: true }); }, 900); }); }
    $('#trNext').onclick = function () {
      if (at >= order.length - 1) { $('#trSay').textContent = 'All sentences done! Count the team points. 🏆'; SFX.win(); return; }
      at++; $('#trSay').textContent = 'Sentence ' + (at + 1) + ' of ' + order.length + ' · listen and tap!'; play();
    };
    $('#trAgain').onclick = play;
    $('#trAll').onclick = function () { document.querySelectorAll('#toolBody .wcard').forEach(function (c) { c.classList.remove('hide'); }); };
    document.querySelectorAll('#toolBody .wcard').forEach(function (c) {
      c.onclick = function () {
        var it = cur(); if (!it) { speak(c.getAttribute('data-w')); return; }
        if (c.getAttribute('data-w') === it.gap) { c.classList.remove('hide'); c.classList.add('revealed'); SFX.ding(); $('#trSay').textContent = '✅ ' + it.s; }
        else { SFX.oops(); try { c.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 360 }); } catch (e) { /* ignore */ } }
      };
    });
  }

  function toolListen(s) {
    var html = '<div class="list">' + s.items.map(function (it, k) {
      var masked = esc(it.s).replace(new RegExp('\\b' + it.gap + '\\b', 'i'), '<span class="blank" data-a="' + esc(it.gap) + '">?</span>');
      return '<div class="li"><div class="k">' + (k + 1) + '</div><div class="s">' + masked + '</div><button class="btn" data-p="' + k + '">🔊 Play ×2</button><button class="btn ghost" data-r="' + k + '">👀</button></div>';
    }).join('') + '</div>';
    openTool('Listening Post · write the missing word', html, '<button class="tbtn" id="lsAll">👀 Show all answers</button>');
    document.querySelectorAll('#toolBody [data-p]').forEach(function (b) { b.onclick = function () { var t = s.items[+b.dataset.p].s; speak(t, { rate: .85 }).then(function () { setTimeout(function () { speak(t, { rate: .85, queue: true }); }, 900); }); }; });
    function reveal(el) { el.textContent = el.getAttribute('data-a'); }
    document.querySelectorAll('#toolBody [data-r]').forEach(function (b) { b.onclick = function () { reveal(b.parentNode.querySelector('.blank')); SFX.ding(); }; });
    $('#lsAll').onclick = function () { document.querySelectorAll('#toolBody .blank').forEach(reveal); };
  }

  /* Exam listening (Part A): big numbered buttons, each sentence is read two times; the text is never shown, so the board gives nothing away */
  function toolExamListen(g) {
    var list = (D.EXAM_LISTEN && D.EXAM_LISTEN[g]) || [], at = -1;
    var html = '<div class="rule" style="margin:0 auto 18px">Part A · Listen carefully. You will hear each sentence two times.</div><div class="list">' + list.map(function (t, k) {
      return '<div class="li" id="xl' + k + '"><div class="k">' + (k + 1) + '</div><div class="s">' + (k < 5 ? 'Tick the picture' : 'Write the missing word') + '</div><button class="btn" data-x="' + k + '">🔊 Play ×2</button></div>';
    }).join('') + '</div>';
    openTool('Exam listening · Grade ' + g, html, '<button class="tbtn" id="xlNext">▶ Next sentence</button>');
    function play(k) {
      if (k < 0 || k >= list.length) return; at = k;
      document.querySelectorAll('#toolBody .li').forEach(function (r, j) { r.style.outline = j === k ? '4px solid #F4B860' : ''; });
      speak(list[k], { rate: .85 }).then(function () { setTimeout(function () { speak(list[k], { rate: .85, queue: true }).then(function () { var r = document.getElementById('xl' + k); if (r) r.style.opacity = '.55'; }); }, 1500); });
    }
    document.querySelectorAll('#toolBody [data-x]').forEach(function (b) { b.onclick = function () { play(+b.dataset.x); }; });
    $('#xlNext').onclick = function () { play(at + 1); };
  }

  function toolSentences(s) {
    var html = '<div class="rule" style="margin:0 auto 18px">Take the words from the question! One word = 1 coin · full sentence = 3 coins 🪙</div><div class="list">' + s.items.map(function (it, k) {
      return '<div class="li"><div class="k">' + (k + 1) + '</div><div class="q">' + esc(it.q) + '</div><button class="btn ghost" data-q="' + k + '">🔊</button><button class="btn" data-a="' + k + '">Show answer</button><div class="a hidden" id="ans' + k + '">' + esc(it.a) + '</div></div>';
    }).join('') + '</div>';
    openTool(s.name, html);
    document.querySelectorAll('#toolBody [data-q]').forEach(function (b) { b.onclick = function () { speak(s.items[+b.dataset.q].q); }; });
    document.querySelectorAll('#toolBody [data-a]').forEach(function (b) { b.onclick = function () { var k = +b.dataset.a; $('#ans' + k).classList.remove('hidden'); speak(s.items[k].a); }; });
  }

  function toolScramble(s) {
    function words(sent) { return sent.replace(/([.,?!])/g, ' $1').split(/\s+/).filter(Boolean); }
    var html = '<div class="list">' + s.items.map(function (sent, k) {
      var ws = words(sent).map(function (w, j) { return { w: w, j: j }; }).sort(function () { return Math.random() - .5; });
      return '<div class="li" data-k="' + k + '"><div class="k">' + (k + 1) + '</div><div class="answerline"></div><div class="chipbank">' +
        ws.map(function (o) { return '<button class="wchip" data-j="' + o.j + '">' + esc(o.w) + '</button>'; }).join('') +
        '</div><div class="row" style="padding-left:70px"><button class="btn ghost" data-show="' + k + '">👀 Show</button><button class="btn ghost" data-say="' + k + '">🔊</button></div></div>';
    }).join('') + '</div>';
    openTool(s.name + ' · tap the words in order', html);
    document.querySelectorAll('#toolBody .li').forEach(function (row) {
      var k = +row.dataset.k, target = words(s.items[k]).join(' ');
      var line = row.querySelector('.answerline'), bank = row.querySelector('.chipbank');
      row.addEventListener('click', function (e) {
        var c = e.target.closest('.wchip'); if (!c) return;
        (c.parentNode === bank ? line : bank).appendChild(c);
        row.classList.remove('ok', 'bad');
        if (!bank.children.length) {
          var got = Array.prototype.map.call(line.children, function (x) { return x.textContent; }).join(' ');
          if (got === target) { row.classList.add('ok'); SFX.win(); speak(s.items[k]); } else { row.classList.add('bad'); SFX.oops(); }
        }
      });
      row.querySelector('[data-show]').onclick = function () {
        var chips = Array.prototype.slice.call(row.querySelectorAll('.wchip')).sort(function (a, b) { return a.dataset.j - b.dataset.j; });
        chips.forEach(function (c) { line.appendChild(c); }); row.classList.add('ok');
      };
      row.querySelector('[data-say]').onclick = function () { speak(s.items[k]); };
    });
  }

  function toolReading(s) {
    var html = '<div class="readtext">' + esc(s.text) + '</div><div class="row" style="justify-content:center;margin-bottom:16px"><button class="btn gold" id="rdRead">🔊 Read the text</button></div><div class="list">' +
      s.items.map(function (it, k) { return '<div class="li"><div class="k">' + (k + 1) + '</div><div class="s">' + esc(it.s) + '</div><div class="tf"><button class="btn ghost" data-k="' + k + '" data-v="1">True</button><button class="btn ghost" data-k="' + k + '" data-v="0">False</button></div></div>'; }).join('') +
      (s.main ? '<div class="li"><div class="k">★</div><div class="s">Main idea?</div><button class="btn" id="rdMain">Show</button><div class="a hidden" id="rdMainA">' + esc(s.main) + '</div></div>' : '') + '</div>';
    openTool('Reading Room · True or False?', html);
    $('#rdRead').onclick = function () { speak(s.text, { rate: .85 }); };
    document.querySelectorAll('#toolBody [data-k]').forEach(function (b) {
      b.onclick = function () {
        var it = s.items[+b.dataset.k], right = (b.dataset.v === '1') === it.t;
        b.classList.add(right ? 'right' : 'wrong'); (right ? SFX.ding : SFX.oops)();
      };
    });
    var m = $('#rdMain'); if (m) m.onclick = function () { $('#rdMainA').classList.remove('hidden'); };
  }

  function toolFlags() {
    var order = D.FLAGS.slice().sort(function () { return Math.random() - .5; }), i = 0;
    function show() {
      var f = order[i];
      $('#toolBody').innerHTML = '<div class="center">' + pic('media/flags/' + f.code + '.webp', 'flag', 'flagimg') +
        '<div class="say">Where are you from?</div><div class="say answer hidden" id="fgA">I\'m from ' + esc(f.c) + '. I\'m ' + esc(f.n) + '.</div>' +
        '<div class="row" style="justify-content:center"><button class="btn gold big" id="fgShow">👀 Show</button><button class="btn big" id="fgNext">Next flag ▶</button></div></div>';
      $('#fgShow').onclick = function () { $('#fgA').classList.remove('hidden'); speak("I'm from " + f.c + ". I'm " + f.n + '.'); };
      $('#fgNext').onclick = function () { i = (i + 1) % order.length; show(); };
    }
    openTool('Flags Game · countries and nationalities', '');
    show();
  }

  function toolNumbers() {
    var pool = []; for (var n = 1; n <= 50; n++) pool.push(n);
    pool.sort(function () { return Math.random() - .5; });
    var called = [];
    openTool('Numbers 1–50 Bingo', '<div class="center"><div class="huge" id="nbBig">?</div><div class="row" style="justify-content:center"><button class="btn big" id="nbNext">▶ Next number</button><button class="btn ghost big" id="nbAgain">🔁 Again</button><button class="btn gold big" id="nbShow">👀 Show number</button></div><div class="hist" id="nbHist"></div></div>');
    var cur = null, shown = false;
    $('#nbNext').onclick = function () { if (!pool.length) { toast('All numbers called!'); return; } cur = pool.pop(); called.push(cur); shown = false; $('#nbBig').textContent = '?'; speak(String(cur) + '. ' + cur + '.', { rate: .8 }); };
    $('#nbAgain').onclick = function () { if (cur) speak(String(cur), { rate: .8 }); };
    $('#nbShow').onclick = function () { if (!cur) return; $('#nbBig').textContent = cur; $('#nbHist').innerHTML = called.map(function (x) { return '<span>' + x + '</span>'; }).join(''); };
  }

  function toolReport(s) {
    var words = s.report || [];
    var html = '<div class="slip">' + (s.tips ? '' :
      '📨 <b>Agent Report</b> · in your notebook<br>1. ______ &nbsp; 2. ______ &nbsp; 3. ______<br>✍️ ' + esc(s.frame || 'Write one full sentence.') + '<br>') +
      (s.tips ? '<b>Three checks for Friday</b><br>1. Read every question two times. 👀👀<br>2. Take the words from the question. 🧩<br>3. Capital letter at the start, full stop at the end. A … .' : '') + '</div>' +
      (words.length ? '<div class="row" style="justify-content:center;margin-top:18px">' + words.map(function (w, k) { return '<button class="btn big" data-w="' + esc(w) + '">🔊 Word ' + (k + 1) + '</button>'; }).join('') + '<button class="btn ghost big" id="rpShow">👀 Show words</button></div><div class="hist" id="rpList" style="margin:16px auto"></div>' : '') +
      (s.clue ? '<div class="center" style="min-height:auto;margin-top:20px"><div class="say">4 out of 5 notebooks all correct?</div><div class="row" style="justify-content:center"><button class="btn gold big" id="rpWin">🗝️ Yes! Win the letter ' + s.clue + '</button><button class="btn ghost big" id="rpNot">Not yet: win it back on Thursday</button></div></div>' : '');
    var nIdx = { 1: 0, 2: 1, 3: 2, 5: 3 }[state.lesson], night = nIdx != null && D.NIGHTS[grade()] ? D.NIGHTS[grade()][nIdx] : null;
    if (night) html += '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn big" id="rpNight">🌙 Night Mission ' + (nIdx + 1) + ' on the board</button></div>';
    openTool(s.tips ? 'Exam tips' : 'Agent Report', html);
    var nb = $('#rpNight'); if (nb) nb.onclick = function () { toolWords('Night Mission ' + (nIdx + 1) + ' · copy it into your notebook', night.words, { mode: 'show', tip: 'Copy the 5 words. Then finish the sentence: ' + night.frame }); };
    document.querySelectorAll('#toolBody [data-w]').forEach(function (b) { b.onclick = function () { var w = b.dataset.w; speak(w + '. ' + w + '.', { rate: .8 }); }; });
    var sh = $('#rpShow'); if (sh) sh.onclick = function () { $('#rpList').innerHTML = words.map(function (w, k) { return '<span>' + (k + 1) + '. ' + esc(w) + '</span>'; }).join(''); };
    var w = $('#rpWin'); if (w) w.onclick = function () { winClue(s.clue); };
    var nt = $('#rpNot'); if (nt) nt.onclick = function () { speak('Not yet, agents. Inky keeps this letter for now. You can win it back on Thursday!'); };
    if (s.tips) speak('Three checks for Friday. One: read every question two times. Two: take the words from the question. Three: capital letter at the start, and full stop at the end.');
  }
  function toolTips() { toolReport({ tips: true }); }

  /* ---------- hands-on games (the teacher asked for half the lesson off the screen) ---------- */
  function modeBadge(s) {
    var m = s.mode || (s.k === 'hands' || s.k === 'report' ? 'hands' : s.k === 'exam' ? 'paper' : 'board');
    var lab = { hands: '🙌 Hands-on', board: '🖥️ Smart Board', paper: '📄 Paper' }[m];
    return '<span class="mode-badge ' + m + '">' + lab + '</span>';
  }
  function toolRules(s) {
    openTool(s.icon + ' ' + s.name, '<div class="slip rules"><ol>' + s.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol>' +
      (s.need ? '<div class="need">🧺 ' + esc(s.need) + '</div>' : '') + '</div>' +
      '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn big" id="rlTimer">⏱ Start ' + s.min + ' min</button><button class="btn gold big" id="rlRead">🔊 Read the rules</button></div>');
    $('#rlTimer').onclick = function () { closeTool(); startTimer(s.min, false); };
    $('#rlRead').onclick = function () { speak(s.rules.join(' ')); };
  }
  /* one secret word at a time: it shows for 4 seconds so only the actor (or the teacher) sees it */
  function toolSecret(s, sayIt) {
    var list = (s.words || []).slice().sort(function () { return Math.random() - .5; }), i = -1;
    openTool(s.icon + ' ' + s.name, '<div class="center"><div class="say" id="scHint">' + (sayIt ? 'Listen! Build the word.' : 'Only the actor looks!') + '</div><div class="huge" id="scWord" style="font-size:clamp(70px,10vw,180px)">?</div>' +
      '<div class="row" style="justify-content:center"><button class="btn big" id="scNext">▶ Next word</button>' + (sayIt ? '<button class="btn ghost big" id="scSay">🔊 Again</button><button class="btn gold big" id="scShow">👀 Show</button>' : '<button class="btn gold big" id="scPeek">👁 Peek (4 s)</button>') + '</div>' +
      '<div class="hist" id="scDone"></div></div>');
    function cur() { return list[i] || ''; }
    $('#scNext').onclick = function () {
      if (i >= list.length - 1) { toast('All words done!'); return; }
      i++; $('#scWord').textContent = '?';
      $('#scDone').innerHTML = list.slice(0, i).map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('');
      if (sayIt) speak(cur() + '. ' + cur() + '.');
    };
    var sa = $('#scSay'); if (sa) sa.onclick = function () { if (cur()) speak(cur() + '. ' + cur() + '.'); };
    var sh = $('#scShow'); if (sh) sh.onclick = function () { if (cur()) { $('#scWord').textContent = cur(); SFX.ding(); } };
    var pk = $('#scPeek'); if (pk) pk.onclick = function () { if (!cur()) { toast('Tap "Next word" first'); return; } $('#scWord').textContent = cur(); setTimeout(function () { var w = $('#scWord'); if (w) w.textContent = '?'; }, 4000); };
  }
  /* team scores, kept for each class this week */
  var SC_KEY = 'shipweek_scores_v1';
  function toolScores() {
    var all = load(SC_KEY, {}), sc = all[state.cls] || [0, 0, 0, 0];
    var TEAMS = [['Pink', 'pink'], ['Blue', 'blue'], ['Yellow', 'yellow'], ['Green', 'green']];
    function body() {
      return '<div class="scores">' + TEAMS.map(function (t2, k) {
        return '<div class="team ' + t2[1] + '"><div class="tn">' + t2[0] + ' team</div><div class="tp">' + sc[k] + '</div><div class="row" style="justify-content:center"><button class="btn big" data-plus="' + k + '">+1</button><button class="btn ghost" data-minus="' + k + '">−1</button></div></div>';
      }).join('') + '</div><div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" id="scReset">Start again (0)</button></div>';
    }
    openTool('🏆 ' + cls().name + ' · Team scores', body());
    function wire() {
      document.querySelectorAll('#toolBody [data-plus]').forEach(function (b) { b.onclick = function () { sc[+b.dataset.plus]++; all[state.cls] = sc; save(SC_KEY, all); SFX.ding(); $('#toolBody').innerHTML = body(); wire(); }; });
      document.querySelectorAll('#toolBody [data-minus]').forEach(function (b) { b.onclick = function () { var k = +b.dataset.minus; sc[k] = Math.max(0, sc[k] - 1); all[state.cls] = sc; save(SC_KEY, all); $('#toolBody').innerHTML = body(); wire(); }; });
      $('#scReset').onclick = function () { if (!confirm('Set all teams to 0?')) return; sc = [0, 0, 0, 0]; all[state.cls] = sc; save(SC_KEY, all); $('#toolBody').innerHTML = body(); wire(); };
    }
    wire();
  }
  /* Hot Potato: PASS! for a random 6-14 seconds, then STOP! and a question */
  function toolPotato(s) {
    var qs2 = (s.questions || []).slice().sort(function () { return Math.random() - .5; }), qi = 0, tmr = null;
    openTool('🥔 Hot Potato Questions', '<div class="center"><div class="huge" id="hpBig">Ready?</div><div class="say" id="hpQ"></div>' +
      '<div class="row" style="justify-content:center"><button class="btn gold big" id="hpGo">▶ PASS the ball!</button><button class="btn ghost big" id="hpSay">🔊 Say the question</button></div>' +
      '<div class="rule" style="font-size:1.3em">One word = 1 coin · Full sentence = 3 coins 🪙</div></div>');
    function q() { return qs2[qi % qs2.length] || ''; }
    $('#hpGo').onclick = function () {
      clearTimeout(tmr); $('#hpQ').textContent = ''; var big = $('#hpBig'); big.textContent = 'PASS!'; big.classList.add('passing');
      tmr = setTimeout(function () {
        var b2 = $('#hpBig'); if (!b2) return;
        b2.textContent = 'STOP!'; b2.classList.remove('passing'); SFX.bell();
        qi++; $('#hpQ').textContent = q(); setTimeout(function () { speak(q()); }, 900);
      }, 6000 + Math.random() * 8000);
    };
    $('#hpSay').onclick = function () { if ($('#hpQ').textContent) speak($('#hpQ').textContent); };
  }

  function toolMap() {
    openTool("Friday's Exam Map", '<div class="examgrid">' + D.EXAM_MAP.map(function (p) {
      return '<div class="part"><div class="p">' + p.icon + ' ' + p.p + '</div><div class="nm">' + esc(p.name) + '</div><div class="tk">' + esc(p.task) + '</div><div class="pts">' + p.pts + ' points</div></div>';
    }).join('') + '</div><div class="rule">One word = 1 point · Full sentence = 3 points! 🪙🪙🪙</div>');
  }

  function toolChest() {
    var all = D.SECRET.split('').every(function (L) { return hasClue(state.cls, L); });
    openTool('The Treasure Chest', '<div class="center"><div class="letters" style="width:min(700px,90vw)">' + D.SECRET.split('').map(function (L) { return '<div class="letter' + (hasClue(state.cls, L) ? ' won' : '') + '">' + L + '</div>'; }).join('') + '</div>' +
      '<div class="say">' + (all ? 'Say the secret word!' : 'Some letters are missing. Win them first!') + '</div><button class="btn gold big" id="chestBtn">Open the chest</button>' + pic('media/chest.webp', 'treasure chest', 'chest') + '<div class="say hidden" id="chestMsg">You are real word HEROES!</div></div>');
    $('#chestBtn').onclick = function () {
      var c = $('#toolBody .chest'); if (c) { c.classList.add('open'); hasMedia('media/chest-open.webp').then(function (ok) { if (ok) setTimeout(function () { c.src = 'media/chest-open.webp'; }, 500); }); }
      SFX.win(); confetti(); setTimeout(confetti, 1200);
      $('#chestMsg').classList.remove('hidden');
      playFileOrSpeak('media/voice/fri-inky-goodbye.mp3', 'Inky says: ' + D.STORY.fri.goodbye);
    };
  }

  /* ---------- timer ---------- */
  var tm = { end: 0, left: 0, id: null, paused: false, total: 0 };
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function startTimer(min, big) {
    clearInterval(tm.id); tm.total = min * 60; tm.left = tm.total; tm.paused = false; tm.end = Date.now() + tm.left * 1000;
    var pill = $('#timerPill'); pill.classList.remove('hidden', 'low');
    tm.id = setInterval(tick, 250); tick();
    if (big) showBigTimer();
  }
  function tick() {
    if (!tm.paused) tm.left = (tm.end - Date.now()) / 1000;
    var pill = $('#timerPill'); pill.innerHTML = '⏱ ' + fmt(tm.left) + (tm.paused ? ' ⏸' : '');
    pill.classList.toggle('low', tm.left <= 60 && tm.left > 0);
    var big = $('#bigTime'); if (big) big.textContent = fmt(tm.left);
    if (tm.left <= 0) { clearInterval(tm.id); pill.innerHTML = '⏰ Time!'; SFX.bell(); setTimeout(function () { pill.classList.add('hidden'); }, 8000); }
  }
  function showBigTimer() {
    openTool('Timer', '<div class="center"><div class="huge" id="bigTime">' + fmt(tm.left) + '</div><div class="row" style="justify-content:center"><button class="btn big" id="tmPause">⏯ Pause / go</button><button class="btn ghost big" id="tmPlus">+1 min</button><button class="btn coral big" id="tmStop">■ Stop</button></div></div>');
    $('#tmPause').onclick = function () { if (tm.paused) { tm.end = Date.now() + tm.left * 1000; tm.paused = false; } else tm.paused = true; tick(); };
    $('#tmPlus').onclick = function () { tm.end += 60000; if (tm.paused) tm.left += 60; tick(); };
    $('#tmStop').onclick = function () { clearInterval(tm.id); $('#timerPill').classList.add('hidden'); closeTool(); };
  }
  $('#timerPill').onclick = showBigTimer;

  /* ---------- games ---------- */
  function openGame(gm) {
    if (!gm) return;
    var url = '../' + gm.url + (gm.url.indexOf('?') >= 0 ? '&' : '?') + 'class=' + encodeURIComponent(state.cls) + '&from=shipweek';
    $('#gameTitle').textContent = gm.label;
    $('#gameNewTab').href = url;
    $('#gameFrame').src = url;
    $('#game').classList.remove('hidden');
    duck(true);
  }
  function closeGame() { $('#game').classList.add('hidden'); $('#gameFrame').src = 'about:blank'; duck(false); }
  $('#gameBack').onclick = closeGame;

  /* ---------- top tools ---------- */
  $('#btnMusic').onclick = toggleMusic;
  $('#btnFull').onclick = function () { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); else document.exitFullscreen(); };
  $('#btnPrint').onclick = function () { window.open('print.html?grade=' + grade(), '_blank'); };
  $('#btnIsland').onclick = function () {
    try { if (window.parent && window.parent !== window) { window.parent.postMessage({ type: 'eaa:closeOverlay' }, '*'); return; } } catch (e) { /* ignore */ }
    location.href = '../index.html#home';
  };

  /* inside the island sheet the island's own "Back to Island" bar is enough */
  try { if (window.parent && window.parent !== window) $('#btnIsland').classList.add('hidden'); } catch (e) { /* ignore */ }

  renderAll();
})();
