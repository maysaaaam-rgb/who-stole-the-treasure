/* ==========================================================================
   Gemini Classroom Partner — Milestone 1 Client Engine
   Phone & Smartboard Companion · Gemini 4 / Helium + Private Class Memory
   ========================================================================== */
(function (root) {
  'use strict';

  var PIN_KEY = 'smartboard.pin';
  var NOTES_KEY = 'eaa_partner_notes_v1';
  var CLS_KEY = 'eaa_partner_cls_v1';
  var FOCUS_KEY = 'eaa_partner_focus_v1';
  var FAST_MODELS = ['gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'];
  var DEEP_MODELS = ['gemini-4-carbon', 'gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'];

  var UNIT_CONTEXT = {
    '3A': 'Grade 3A (age 8-9, CEFR A1, Ancient Egypt / Global Readings 2: harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule)',
    '3B': 'Grade 3B (age 8-9, CEFR A1, Ancient Egypt / Global Readings 2: harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule)',
    '4A': 'Grade 4A (age 9-10, CEFR A1+/A2, Wonderland / Global Readings 3: forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef)',
    '4B': 'Grade 4B (age 9-10, CEFR A1+/A2, Wonderland / Global Readings 3: forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef)'
  };

  var CLASSROOM_SYS = 'You are Gemini Classroom Partner for an English teacher in Bursa, Türkiye teaching Grades 3 and 4 (ages 8-10, CEFR A1). ' +
    'Use short, warm, encouraging A1 English. Zero scary/unsafe topics, zero surnames or personal data. Always return ONLY the JSON requested.';

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isGeminiKey(k) { return /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(String(k || '').trim()); }

  var state = {
    cls: '3A',
    brain: 'fast',
    lookMode: 'partner_notebook',
    pin: '',
    imgB64: '',
    imgMime: 'image/jpeg',
    stream: null,
    notes: {},
    dismissedMem: {},
    focusMode: false
  };

  try {
    state.pin = localStorage.getItem(PIN_KEY) || '';
    var savedCls = localStorage.getItem(CLS_KEY) || '';
    if (UNIT_CONTEXT[savedCls]) state.cls = savedCls;
    state.notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}') || {};
    state.focusMode = localStorage.getItem(FOCUS_KEY) === '1';
  } catch (e) {}

  function currentGrade() {
    return state.cls && state.cls.charAt(0) === '4' ? 4 : 3;
  }

  function saveNotesLocal() {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(state.notes)); } catch (e) {}
  }

  function endpoint() {
    var c = root.SUPABASE_CONFIG || {};
    return c.url ? c.url.replace(/\/$/, '') + '/functions/v1/smartboard-ai' : '';
  }

  function classContextLine() {
    var list = state.notes[state.cls] || [];
    var last = list[0];
    var mem = last ? (' Last lesson note: ' + last.summary + (last.reviewNext && last.reviewNext.length ? ' (Review: ' + last.reviewNext.join(', ') + ')' : '')) : '';
    return (UNIT_CONTEXT[state.cls] || state.cls) + mem;
  }

  /* ---- Warm Adult Speech Playback (Never squeaky kid voice) ---- */
  function speakWarm(text) {
    if (!text || !root.speechSynthesis) return;
    try {
      root.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = 0.90;
      u.pitch = 1.0;
      var vs = root.speechSynthesis.getVoices() || [];
      var pick = vs.find(function (v) { return /Ava|Samantha|Aria|Google US English/i.test(v.name) && /^en/i.test(v.lang); })
        || vs.find(function (v) { return /^en-US/i.test(v.lang); });
      if (pick) u.voice = pick;
      root.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---- Direct Device-Only Gemini Call (when user enters AIza.../AQ.... key) ---- */
  var restUntil = {};
  async function callDirectGemini(task, payload) {
    var models = state.brain === 'deep' ? DEEP_MODELS : FAST_MODELS;
    if (task === 'partner_notebook') models = ['gemini-helium', 'gemini-4-neon', 'gemini-3.5-flash-lite'];
    var promptText = buildDirectPrompt(task, payload);
    var parts = [{ text: promptText }];
    if (payload.image) {
      parts.push({ inlineData: { mimeType: payload.mime || 'image/jpeg', data: payload.image } });
    }
    var lastErr = 'Could not reach Gemini.';
    // A model that has used up its quota (or does not exist) is left out for an hour, so the next answer is quicker.
    var open = models.filter(function (x) { return !(restUntil[x] > Date.now()); });
    if (!open.length) open = models;
    for (var i = 0; i < open.length; i++) {
      var m = open[i];
      var ctl = root.AbortController ? new root.AbortController() : null;
      var tm = setTimeout((function (c) { return function () { if (c) c.abort(); }; })(ctl), 25000);
      try {
        var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
          method: 'POST',
          signal: ctl ? ctl.signal : undefined,
          headers: { 'x-goog-api-key': state.pin.trim(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: CLASSROOM_SYS }] },
            contents: [{ role: 'user', parts: parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: task === 'partner_drawing' ? 0.8 : 0.3, thinkingConfig: m === 'gemini-helium' && state.brain !== 'deep' ? { thinkingLevel: 'minimal' } : undefined }
          })
        });
        if (!r.ok) {
          if (r.status === 429 || r.status === 404) restUntil[m] = Date.now() + 3600000;
          lastErr = r.status === 429 ? 'Gemini has no free answers left right now. Try again later.' : 'Gemini ' + m + ' (' + r.status + ')';
          continue;
        }
        var j = await r.json();
        var raw = (((j.candidates || [])[0] || {}).content || {}).parts || [];
        var txt = raw.filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('').trim();
        var parsed = JSON.parse(txt.replace(/^```json\s*|\s*```$/g, ''));
        return { ok: true, data: parsed, model: m };
      } catch (e) {
        lastErr = ctl && ctl.signal.aborted ? 'Gemini was too slow. Try again.' : String(e && e.message || e);
      } finally {
        clearTimeout(tm);
      }
    }
    return { ok: false, message: lastErr };
  }

  function buildDirectPrompt(task, payload) {
    var ctx = payload.context || '';
    if (task === 'partner_notebook') {
      return 'Read this 8-10 year old A1 learner handwritten notebook/exit sentence. In "reading" copy the handwriting letter by letter WITH every spelling mistake; repair it only in "corrected". Context: ' + ctx +
        '. Return JSON: {"reading":"...","corrected":"...","praise":"...","fix":"...","capitals":true,"spaces":true,"fullStop":true,"stars":3,"speakLine":"..."}';
    }
    if (task === 'partner_page') {
      return 'Look at this primary ESL textbook/worksheet page. Context: ' + ctx +
        '. Return JSON: {"topic":"...","words":["..."],"questions":[{"q":"...","options":["a","b","c"],"answer":"a"}],"star1":"...","star2":"...","star3":"..."}';
    }
    if (task === 'partner_drawing') {
      return 'Look at this child paper drawing. Context: ' + ctx +
        '. Return JSON: {"title":"...","praise":"...","sentences":["...","...","...","..."],"keywords":["..."],"speakingPrompt":"..."}';
    }
    if (task === 'partner_note') {
      return 'Format this private teacher class note. Context: ' + ctx + '. Note: "' + (payload.text || '') +
        '". Return JSON: {"summary":"...","mastered":["..."],"reviewNext":["..."],"wins":["..."],"nextWarmup":"..."}';
    }
    return 'Context: ' + ctx + '. Teacher/pupil asks: "' + (payload.text || '') +
      '". Return JSON: {"reply":"...","speakLine":"...","boardCard":"...","star1":"...","star2":"...","star3":"..."}';
  }

  /* ---- Unified Partner API Caller (Supabase Edge Function -> Direct Key -> Offline Fallback) ---- */
  async function callPartner(task, payload) {
    payload = Object.assign({ brain: state.brain, context: classContextLine() }, payload || {});
    if (isGeminiKey(state.pin)) {
      return callDirectGemini(task, payload);
    }
    var url = endpoint();
    if (url && state.pin) {
      try {
        var c = root.SUPABASE_CONFIG || {};
        var hdr = { 'Content-Type': 'application/json', 'x-board-pin': state.pin.trim() };
        if (c.anonKey) hdr.apikey = c.anonKey;
        var r = await fetch(url, { method: 'POST', headers: hdr, body: JSON.stringify(Object.assign({ task: task }, payload)) });
        var j = await r.json().catch(function () { return {}; });
        if (r.ok && j && j.ok) return { ok: true, data: j.data, model: j.model || '' };
        return { ok: false, message: (j && j.message) || ('Server error ' + r.status) };
      } catch (e) {
        return { ok: false, message: 'Offline or network unreachable — using local helper.', offline: true };
      }
    }
    return offlineFallback(task, payload);
  }

  function offlineFallback(task, payload) {
    if (task === 'partner_note') {
      var raw = String(payload.text || '').trim();
      return {
        ok: true,
        offline: true,
        data: {
          summary: raw,
          mastered: [],
          reviewNext: [],
          wins: ['Saved locally on this device'],
          nextWarmup: '2-minute Question Words sprint before starting.'
        }
      };
    }
    if (task === 'partner_ask') {
      var q = String(payload.text || '').trim();
      return {
        ok: true,
        offline: true,
        data: {
          reply: 'Offline mode (add your Board PIN or Gemini key in Setup for live Gemini 4 replies). Here are ready 3-tier frames for ' + state.cls + ':',
          speakLine: 'Great try! Let us say the full 3-point sentence together!',
          boardCard: q.length <= 60 ? q : 'Steal from the question for a 3-point sentence!',
          star1: '★ Explorer: It is a ___. / I see ___.',
          star2: '★★ Detective: In the picture, I can see ___.',
          star3: '★★★ Star Author: I like ___ because ___.'
        }
      };
    }
    return { ok: false, message: 'Enter your Board PIN or Gemini key in the Setup tab to grade photos with Gemini.' };
  }

  /* ---- Connection Status Check ---- */
  async function checkConnection() {
    var dot = $('statusBtn'), txt = $('statusTxt');
    if (isGeminiKey(state.pin)) {
      dot.dataset.st = 'ready';
      txt.textContent = 'Gemini Ready';
      return;
    }
    var url = endpoint();
    if (!url || !state.pin) {
      dot.dataset.st = 'offline';
      txt.textContent = 'Add PIN';
      return;
    }
    try {
      var c = root.SUPABASE_CONFIG || {};
      var hdr = { 'x-board-pin': state.pin.trim() };
      if (c.anonKey) hdr.apikey = c.anonKey;
      var r = await fetch(url + '?action=status', { headers: hdr });
      var j = await r.json().catch(function () { return {}; });
      if (r.ok && j && j.ready) {
        dot.dataset.st = 'ready';
        txt.textContent = 'Connected';
      } else {
        dot.dataset.st = 'offline';
        txt.textContent = (j && j.error === 'bad_pin') ? 'Wrong PIN' : 'Setup';
      }
    } catch (e) {
      dot.dataset.st = 'offline';
      txt.textContent = 'Offline';
    }
  }

  /* ---- Client-Side Image Resize (<= 1024px JPEG, strips EXIF/GPS in RAM) ---- */
  function resizeToJpegBase64(source, maxDim) {
    return new Promise(function (resolve, reject) {
      var w = source.videoWidth || source.naturalWidth || source.width;
      var h = source.videoHeight || source.naturalHeight || source.height;
      if (!w || !h) return reject(new Error('Empty image'));
      var scale = Math.min(1, (maxDim || 1024) / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
      var cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(source, 0, 0, cw, ch);
      var dataUrl = cv.toDataURL('image/jpeg', 0.84);
      resolve({ dataUrl: dataUrl, b64: dataUrl.split(',')[1] || '', mime: 'image/jpeg' });
    });
  }

  function stopLiveCam() {
    if (state.stream) {
      try { state.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      state.stream = null;
    }
    $('camVideo').classList.remove('on');
    $('captureLiveBtn').classList.add('hidden');
  }

  function setSnappedImage(res) {
    state.imgB64 = res.b64;
    state.imgMime = res.mime;
    var pr = $('camPreview');
    pr.src = res.dataUrl;
    pr.classList.add('on');
    $('lookGoRow').classList.remove('hidden');
    $('lookResult').innerHTML = '';
  }

  /* ---- Render Look Results ---- */
  function renderLookResult(mode, d, model) {
    var box = $('lookResult');
    if (mode === 'partner_notebook') {
      var stars = '★'.repeat(Math.max(1, Math.min(3, Number(d.stars) || 2)));
      box.innerHTML =
        '<div class="res-box">' +
          '<div class="res-praise">' + stars + ' ' + esc(d.praise) + '</div>' +
          '<div class="chk-row">' +
            '<span class="chk-pill ' + (d.capitals ? 'ok' : 'no') + '">' + (d.capitals ? '✓' : '•') + ' Capitals</span>' +
            '<span class="chk-pill ' + (d.spaces ? 'ok' : 'no') + '">' + (d.spaces ? '✓' : '•') + ' Finger spaces</span>' +
            '<span class="chk-pill ' + (d.fullStop ? 'ok' : 'no') + '">' + (d.fullStop ? '✓' : '•') + ' Full stop</span>' +
          '</div>' +
          '<div class="res-text-box"><div><small style="color:var(--ink-soft)">Read:</small> ' + esc(d.reading) + '</div>' +
          '<div style="margin-top:4px"><small style="color:var(--teal-dark)">Model:</small> <b>' + esc(d.corrected) + '</b></div></div>' +
          '<div class="res-fix">Next tiny step: ' + esc(d.fix) + '</div>' +
          (/lite/.test(model || '') ? '<div style="margin-top:8px;font-weight:800;color:#8A4B08">Teacher: the quick model answered. It can miss spelling mistakes, so please check the words yourself.</div>' : '') +
          '<div class="act-row">' +
            '<button class="btn sm teal" id="lookSpeakBtn" type="button">Read Praise Aloud</button>' +
            '<button class="btn sm green" id="lookBeamBtn" type="button">Beam to Board</button>' +
            '<button class="btn sm gold" id="lookSaveWinBtn" type="button">Save to Notes</button>' +
          '</div>' +
        '</div>';
      $('lookSpeakBtn').onclick = function () { speakWarm(d.speakLine || d.praise); };
      $('lookBeamBtn').onclick = function () {
        beamToBoard({ type: 'beam_card', tag: 'Notebook Star · ' + state.cls, title: stars + ' ' + d.praise, body: d.corrected });
        this.textContent = '✓ Beamed!';
      };
      $('lookSaveWinBtn').onclick = function () {
        addNoteRecord({ summary: 'Exit Sentence check: ' + d.corrected, mastered: [d.praise], reviewNext: d.fix ? [d.fix] : [], wins: ['Notebook star ' + stars], nextWarmup: '' });
        this.textContent = '✓ Saved to ' + state.cls;
        this.disabled = true;
      };
      return;
    }
    if (mode === 'partner_page') {
      var qs = (d.questions || []).map(function (q, i) {
        return '<div class="tier-item"><b>Q' + (i + 1) + ':</b> ' + esc(q.q) + '<div style="margin-top:4px;color:var(--teal-dark)">' + (q.options || []).map(esc).join(' · ') + ' <b>(✓ ' + esc(q.answer) + ')</b></div></div>';
      }).join('');
      box.innerHTML =
        '<div class="res-box">' +
          '<div class="res-praise">' + esc(d.topic) + '</div>' +
          '<div class="note-tags">' + (d.words || []).map(function (w) { return '<span class="nt-ok">' + esc(w) + '</span>'; }).join('') + '</div>' +
          '<div class="tier-list">' + qs + '</div>' +
          '<div class="tier-list">' +
            '<div class="tier-item"><b>★</b>' + esc(d.star1) + '</div>' +
            '<div class="tier-item"><b>★★</b>' + esc(d.star2) + '</div>' +
            '<div class="tier-item"><b>★★★</b>' + esc(d.star3) + '</div>' +
          '</div>' +
        '</div>';
      return;
    }
    // partner_drawing
    var sents = (d.sentences || []).map(function (s) { return '<div>' + esc(s) + '</div>'; }).join('');
    box.innerHTML =
      '<div class="res-box">' +
        '<div class="res-praise">' + esc(d.title) + '</div>' +
        '<div class="res-fix">' + esc(d.praise) + '</div>' +
        '<div class="res-text-box">' + sents + '</div>' +
        '<div class="board-hero">' + esc(d.speakingPrompt) + '</div>' +
        '<div class="act-row"><button class="btn sm teal" id="drawSpeakBtn" type="button">Read Story Aloud</button></div>' +
      '</div>';
    $('drawSpeakBtn').onclick = function () { speakWarm((d.sentences || []).join(' ')); };
  }

  /* ---- Render Ask Result ---- */
  function renderAskResult(d, offline) {
    var tiers = [d.star1, d.star2, d.star3].filter(Boolean);
    $('askResult').innerHTML =
      '<div class="res-box">' +
        (offline ? '<div class="tag-pill">Offline Ready Helper</div>' : '') +
        (d.boardCard ? '<div class="board-hero">' + esc(d.boardCard) + '</div>' : '') +
        '<div class="res-text-box">' + esc(d.reply) + '</div>' +
        (tiers.length ? '<div class="tier-list">' + tiers.map(function (t) { return '<div class="tier-item">' + esc(t) + '</div>'; }).join('') + '</div>' : '') +
        '<div class="act-row">' +
          '<button class="btn sm teal" id="askSpeakOutBtn" type="button">Speak Aloud to Class</button>' +
          '<button class="btn sm green" id="askBeamBtn" type="button">Beam to Board</button>' +
        '</div>' +
      '</div>';
    $('askSpeakOutBtn').onclick = function () { speakWarm(d.speakLine || d.reply); };
    $('askBeamBtn').onclick = function () {
      beamToBoard({ type: 'beam_card', tag: 'Gemini Partner · ' + state.cls, title: d.boardCard || 'English Spotlight', body: d.reply });
      this.textContent = '✓ Beamed!';
    };
  }

  /* ---- Private Class Notes Storage + Last-Lesson Reminder ---- */
  function addNoteRecord(noteObj) {
    if (!state.notes[state.cls]) state.notes[state.cls] = [];
    state.notes[state.cls].unshift(Object.assign({
      id: 'n_' + Date.now(),
      at: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    }, noteObj));
    state.notes[state.cls] = state.notes[state.cls].slice(0, 30);
    saveNotesLocal();
    renderNotes();
    renderMemoryBanner();
  }

  function renderMemoryBanner() {
    var list = state.notes[state.cls] || [];
    var banner = $('memBanner');
    if (!list.length || state.dismissedMem[state.cls]) {
      banner.classList.add('hidden');
      return;
    }
    var last = list[0];
    $('memTitle').textContent = 'From Last Lesson · ' + state.cls + ' (' + last.at + ')';
    var rev = (last.reviewNext && last.reviewNext.length) ? (' — Review: ' + last.reviewNext.join(', ')) : '';
    $('memBody').textContent = (last.summary || '') + rev + (last.nextWarmup ? (' · Warm-up: ' + last.nextWarmup) : '');
    banner.classList.remove('hidden');
  }

  function renderNotes() {
    $('notesClassTag').textContent = 'Class ' + state.cls;
    var list = state.notes[state.cls] || [];
    if (!list.length) {
      $('notesList').innerHTML = '<div class="privacy-note">No saved notes for ' + esc(state.cls) + ' yet. Tap Dictate or type a quick observation above!</div>';
      return;
    }
    $('notesList').innerHTML = list.map(function (n) {
      var mTags = (n.mastered || []).map(function (x) { return '<span class="nt-ok">✓ ' + esc(x) + '</span>'; }).join('');
      var rTags = (n.reviewNext || []).map(function (x) { return '<span class="nt-rev">↻ ' + esc(x) + '</span>'; }).join('');
      return '<div class="note-card">' +
        '<div class="note-top"><span>' + esc(state.cls) + ' · ' + esc(n.at) + '</span><button class="btn sm" data-del="' + esc(n.id) + '" type="button" style="min-height:30px;padding:2px 9px;font-size:0.75rem">Delete</button></div>' +
        '<div style="font-size:0.94rem;font-weight:800">' + esc(n.summary) + '</div>' +
        ((mTags || rTags) ? '<div class="note-tags">' + mTags + rTags + '</div>' : '') +
        (n.nextWarmup ? '<div style="font-size:0.82rem;font-weight:700;color:var(--teal-dark)">Next 2-min warm-up: ' + esc(n.nextWarmup) + '</div>' : '') +
      '</div>';
    }).join('');
  }

  /* ---- Voice Dictation Helper (Chrome / Edge / Mobile Chrome) ---- */
  function wireDictation(btn, targetInput) {
    var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    var rec = null, listening = false;
    btn.onclick = function () {
      if (!SR) { alert('Voice dictation works best in Chrome or Edge.'); return; }
      if (listening && rec) { try { rec.stop(); } catch (e) {} return; }
      rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      var base = targetInput.value ? (targetInput.value.trim() + ' ') : '';
      rec.onstart = function () { listening = true; btn.classList.add('mic-live'); };
      rec.onresult = function (ev) {
        var t = '';
        for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
        targetInput.value = base + t.trim();
      };
      rec.onend = function () { listening = false; btn.classList.remove('mic-live'); };
      rec.onerror = function () { listening = false; btn.classList.remove('mic-live'); };
      try { rec.start(); } catch (e) {}
    };
  }

  /* ---- Wire UI Events ---- */
  function selectClass(c) {
    if (!UNIT_CONTEXT[c]) return;
    state.cls = c;
    try { localStorage.setItem(CLS_KEY, c); } catch (e) {}
    [].forEach.call($('clsPills').children, function (b) { b.classList.toggle('on', b.dataset.cls === c); });
    $('unitSub').textContent = (c.charAt(0) === '3' ? 'Grade 3 · Ancient Egypt' : 'Grade 4 · Wonderland') + ' Co-Teacher';
    renderNotes();
    renderMemoryBanner();
  }

  $('clsPills').onclick = function (e) {
    var b = e.target.closest('.cls-pill');
    if (b) selectClass(b.dataset.cls);
  };
  $('memClose').onclick = function () {
    state.dismissedMem[state.cls] = true;
    $('memBanner').classList.add('hidden');
  };
  $('statusBtn').onclick = function () { switchPane('paneSetup'); };

  function switchPane(id) {
    stopLiveCam();
    [].forEach.call(document.querySelectorAll('.pane'), function (p) { p.classList.toggle('on', p.id === id); });
    [].forEach.call($('pNav').querySelectorAll('.nav-btn'), function (b) { b.classList.toggle('on', b.dataset.pane === id); });
  }
  $('pNav').onclick = function (e) {
    var b = e.target.closest('.nav-btn');
    if (b) switchPane(b.dataset.pane);
  };

  $('lookModeRow').onclick = function (e) {
    var b = e.target.closest('.seg-btn');
    if (!b) return;
    state.lookMode = b.dataset.mode;
    [].forEach.call($('lookModeRow').children, function (x) { x.classList.toggle('on', x === b); });
  };

  $('snapPhoneBtn').onclick = function () {
    stopLiveCam();
    $('camFile').click();
  };
  $('camFile').onchange = function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var im = new Image();
    var u = URL.createObjectURL(f);
    im.onload = function () {
      URL.revokeObjectURL(u);
      resizeToJpegBase64(im, 1024).then(setSnappedImage).catch(function () {});
    };
    im.src = u;
    this.value = '';
  };

  $('liveCamBtn').onclick = function () {
    if (state.stream) { stopLiveCam(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Camera preview needs Chrome/Safari HTTPS. Use Snap Photo instead.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
      state.stream = s;
      var v = $('camVideo');
      v.srcObject = s;
      v.classList.add('on');
      $('camPreview').classList.remove('on');
      $('captureLiveBtn').classList.remove('hidden');
    }).catch(function () {
      alert('Could not open webcam — use Snap Photo instead.');
    });
  };
  $('captureLiveBtn').onclick = function () {
    var v = $('camVideo');
    resizeToJpegBase64(v, 1024).then(function (res) {
      stopLiveCam();
      setSnappedImage(res);
    }).catch(function () {});
  };

  $('analyzeImgBtn').onclick = async function () {
    if (!state.imgB64) return;
    var btn = this;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-inline"></span> Checking with Gemini…';
    var res = await callPartner(state.lookMode, { image: state.imgB64, mime: state.imgMime });
    btn.disabled = false;
    btn.textContent = 'Check With Gemini Partner';
    if (!res.ok) {
      $('lookResult').innerHTML = '<div class="res-box"><div class="res-fix">' + esc(res.message) + '</div></div>';
      return;
    }
    renderLookResult(state.lookMode, res.data, res.model);
  };

  $('brainToggle').onclick = function (e) {
    var b = e.target.closest('.brain-btn');
    if (!b) return;
    state.brain = b.dataset.brain;
    [].forEach.call($('brainToggle').children, function (x) { x.classList.toggle('on', x === b); });
    $('lookModelTag').textContent = state.brain === 'deep' ? 'Gemini 4 Carbon' : 'Gemini 4 / Helium';
  };

  $('askChips').onclick = function (e) {
    var b = e.target.closest('.q-chip');
    if (!b) return;
    $('askInput').value = b.dataset.q;
    $('askSendBtn').click();
  };
  if ($('askSitChips')) {
    $('askSitChips').onclick = function (e) {
      var b = e.target.closest('.q-chip');
      if (!b) return;
      $('askInput').value = b.dataset.q;
      $('askSendBtn').click();
    };
  }

  $('askSendBtn').onclick = async function () {
    var q = $('askInput').value.trim();
    if (!q) return;
    var btn = this;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-inline"></span> Thinking…';
    var res = await callPartner('partner_ask', { text: q });
    btn.disabled = false;
    btn.textContent = 'Ask Gemini Partner';
    if (!res.ok) {
      $('askResult').innerHTML = '<div class="res-box"><div class="res-fix">' + esc(res.message) + '</div></div>';
      return;
    }
    renderAskResult(res.data, res.offline);
  };

  $('noteSaveBtn').onclick = async function () {
    var raw = $('noteInput').value.trim();
    if (!raw) return;
    var btn = this;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-inline"></span> Saving…';
    var res = await callPartner('partner_note', { text: raw });
    btn.disabled = false;
    btn.textContent = 'Format & Save Note';
    if (res.ok && res.data) {
      addNoteRecord(res.data);
      $('noteInput').value = '';
    } else {
      addNoteRecord({ summary: raw, mastered: [], reviewNext: [], wins: [], nextWarmup: '' });
      $('noteInput').value = '';
    }
  };

  $('notesList').onclick = function (e) {
    var del = e.target.closest('[data-del]');
    if (!del) return;
    var id = del.dataset.del;
    state.notes[state.cls] = (state.notes[state.cls] || []).filter(function (n) { return n.id !== id; });
    saveNotesLocal();
    renderNotes();
    renderMemoryBanner();
  };

  /* ---- Milestone 2 & Luna 5.0: Phone -> Smartboard Bridge & Command Parser ---- */
  var liveStatusTimer = 0;
  function showLiveStatus(msg) {
    var el = $('lunaLiveStatus');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(liveStatusTimer);
    liveStatusTimer = setTimeout(function () {
      if (el) el.classList.remove('on');
    }, 2800);
  }

  function beamToBoard(cmd, statusLabel) {
    var sent = null;
    if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.send === 'function') {
      sent = root.EAAPartnerBridge.send(cmd);
    }
    var paired = !!(root.EAAPartnerBridge && root.EAAPartnerBridge.isPaired && root.EAAPartnerBridge.isPaired());
    if (!paired) { showRemote('Sign in on this phone first.', 'bad'); return; }
    pendingAck = { id: (sent && sent.msgId) || '', label: statusLabel || ({ timer: 'Timer started', sfx: 'Sound played', buddy: 'Luna is doing it' })[cmd && cmd.type] || 'Done' };
    showRemote('Sending…', 'wait');
    clearTimeout(ackTimer);
    ackTimer = setTimeout(function () {
      pendingAck = null;
      showRemote('The board did not answer. Refresh the platform on the board.', 'bad');
    }, cmd && cmd.type === 'luna_voice' ? 40000 : 6000);
  }

  /* One clear line that is always in view: sending, done, or why not. */
  var ackTimer = 0, remoteTimer = 0, pendingAck = null;
  function showRemote(txt, kind) {
    var rt = $('remoteToast');
    if (!rt) { showLiveStatus(txt); return; } // one line only, so the buttons never move under a finger
    rt.innerHTML = '<div class="toast-ok' + (kind === 'bad' ? ' is-bad' : kind === 'wait' ? ' is-wait' : '') + '">' + esc(txt) + '</div>';
    clearTimeout(remoteTimer);
    if (kind !== 'wait') remoteTimer = setTimeout(function () { rt.innerHTML = ''; }, 5000);
  }
  function onBoardAck(a) {
    if (onLinkAck(a)) return;
    if (!pendingAck || a.re !== pendingAck.id) return;
    clearTimeout(ackTimer);
    showRemote((a.ok ? '✓ ' : '') + (a.note || pendingAck.label), a.ok ? 'ok' : 'bad');
    if (a.ok) paintLink('ok', 'Board connected');
    pendingAck = null;
  }

  /* What the teacher said or typed: points and sounds have their own safe way, everything else goes to Luna. */
  function planPhoneCommand(raw) {
    var s = String(raw || '').trim().slice(0, 200);
    if (!s) return { cmds: [] };
    var nums = { five: 5, ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
    var lo = s.toLowerCase().replace(/\b(five|ten|fifteen|twenty|thirty|forty|fifty)(?=\s+(?:xp|points?|pts)\b)/g, function (w) { return nums[w]; });
    if (/^(?:write|type|draw|put)\b/.test(lo)) return { cmds: [{ type: 'luna_voice', text: s }] };
    if (/\b(xp|points?|pts)\b/.test(lo)) {
      if (/\b(take|remove|minus|lose|delete|undo)\b/.test(lo)) return { cmds: [], say: 'Voice cannot take points away.' };
      var xp = parseNaturalCommand(lo).filter(function (a) { return a.cmd.type === 'team_xp'; });
      if (xp.length) return { cmds: [Object.assign({}, xp[0].cmd, { reason: 'Asked from your phone' })] };
      if (/\b(give|award|add|plus)\b/.test(lo)) return { cmds: [], say: 'For one pupil, use Give XP on the board. For a team, say its colour.' };
    }
    var snd = lo.match(/^(?:please\s+)?(?:play|ring|do)?\s*(?:the\s+|a\s+|some\s+)?(bell|chime|applause|clapping|fanfare)(?:\s+(?:sound|please))*[.!]?$/);
    if (snd) return { cmds: [{ type: 'sfx', sound: snd[1] === 'chime' ? 'bell' : snd[1] === 'clapping' ? 'applause' : snd[1] }] };
    if (/^(?:please\s+)?(?:open|start|play)\b.*\b(bowling|darts)\b/.test(lo)) {
      var g = parseNaturalCommand(lo).filter(function (a) { return a.cmd.type === 'open_tool'; });
      if (g.length) return { cmds: [g[0].cmd] };
    }
    return { cmds: [{ type: 'luna_voice', text: s }] };
  }
  function runPhoneCommand(raw) {
    var plan = planPhoneCommand(raw);
    if (!plan.cmds.length) { if (plan.say) showRemote(plan.say, 'bad'); return; }
    plan.cmds.forEach(function (c) { beamToBoard(c); });
  }

  /* Press once, speak, done: the words go to Luna by themselves when you stop speaking. */
  function wireVoiceCommand(btn, input) {
    var rec = null, listening = false;
    var word = btn.querySelector ? btn.querySelector('span') : null;
    var paint = function (on) {
      listening = on;
      btn.classList.toggle('mic-live', on);
      if (word) word.textContent = on ? 'Listening… speak now' : 'Press and speak to Luna';
    };
    btn.onclick = function () {
      var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
      if (!SR) { showRemote('This browser has no voice. Open this page in Chrome, or type.', 'bad'); return; }
      if (listening && rec) { try { rec.stop(); } catch (e) {} return; }
      var heard = '', failed = '';
      rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.onstart = function () { paint(true); };
      rec.onresult = function (ev) {
        var t = '';
        for (var i = 0; i < ev.results.length; i++) {
          var part = String(ev.results[i][0].transcript || '').trim();
          // Some Android phones send the whole sentence again in each part
          if (!part) continue;
          t = t && part.toLowerCase().indexOf(t.toLowerCase()) === 0 ? part : (t ? t + ' ' + part : part);
        }
        heard = t;
        input.value = t;
      };
      rec.onerror = function (ev) {
        var c = ev && ev.error;
        failed = c === 'not-allowed' || c === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your phone browser settings.'
          : c === 'network' ? 'Voice needs internet. Check the connection.'
          : c === 'aborted' ? ' ' : 'I did not hear you. Press and try again.';
      };
      rec.onend = function () {
        paint(false);
        if (failed) { if (failed.trim()) showRemote(failed, 'bad'); return; }
        if (!heard) { showRemote('I did not hear you. Press and try again.', 'bad'); return; }
        runPhoneCommand(heard);
      };
      try { rec.start(); } catch (e) { paint(false); }
    };
  }

  function sendPartnerCmd(cmdOrType, payload, statusLabel) {
    var cmd = (cmdOrType && typeof cmdOrType === 'object')
      ? Object.assign({}, cmdOrType)
      : Object.assign({ type: String(cmdOrType || '') }, payload || {});
    beamToBoard(cmd, statusLabel);
    return cmd;
  }

  function setFocusModeUI(on) {
    state.focusMode = !!on;
    try { localStorage.setItem(FOCUS_KEY, state.focusMode ? '1' : '0'); } catch (e) {}
    var btn = $('lunaFocusBtn');
    if (btn) {
      btn.classList.toggle('is-on', state.focusMode);
      if (typeof btn.setAttribute === 'function') {
        btn.setAttribute('aria-pressed', state.focusMode ? 'true' : 'false');
      }
    }
    var badge = $('lunaFocusBadge');
    if (badge) badge.textContent = state.focusMode ? 'ON · Quiet' : 'OFF';
  }

  function parseNaturalCommand(raw) {
    var s = String(raw || '').trim();
    var lo = s.toLowerCase();
    var actions = [];
    // 1) Timer: e.g. "5 min timer", "set 5 minutes", "2 min timer", "90 seconds", "30 sec"
    var tm = lo.match(/(\d+)\s*(min|minute|minutes|sec|second|seconds|s|m)\b/);
    if (tm || /\btimer\b/.test(lo)) {
      var n = tm ? Number(tm[1]) : 2;
      var isSec = tm && /^s/.test(tm[2]);
      var secs = isSec ? n : n * 60;
      var timerLbl = isSec ? (n + 's Focus') : (n + '-Minute Focus');
      actions.push({
        label: 'Start ' + (isSec ? (n + 's') : (n + ' min')) + ' timer',
        cmd: { type: 'timer', seconds: secs, label: timerLbl }
      });
      if (secs >= 180 || /\b(luna|set|focus|check)\b/.test(lo)) {
        actions.push({
          label: 'Luna watches ' + (isSec ? (n + 's') : (n + ' min')) + ' timer',
          cmd: { type: 'luna_check_timer', seconds: secs, label: timerLbl }
        });
      }
    }
    // 2) Luna 5.0, 6.0 & 7.0 Physical Classroom Actions, Choreography & Live Voice
    if (/\b(happy\s+)?dance\b/.test(lo)) {
      actions.push({ label: 'Luna Dance Move', cmd: { type: 'luna_move', move: 'dance' } });
    } else if (/\b(victory\s+)?spin\b/.test(lo)) {
      actions.push({ label: 'Luna Victory Spin', cmd: { type: 'luna_move', move: 'spin' } });
    } else if (/\bbow\b/.test(lo)) {
      actions.push({ label: 'Luna Stage Bow', cmd: { type: 'luna_move', move: 'bow' } });
    } else if (/\b(march|tiptoe|stretch|party)\b/.test(lo)) {
      var mv = lo.match(/\b(march|tiptoe|stretch|party)\b/)[1];
      actions.push({ label: 'Luna Move: ' + mv, cmd: { type: 'luna_move', move: mv } });
    }
    if (/\blive\s+(?:ai\s+)?voice\b|\bgemini\s+live\b/.test(lo)) {
      var liveOff = /\b(off|stop|end|disable|mute)\b/.test(lo);
      actions.push({
        label: liveOff ? 'Stop Luna Live AI Voice' : 'Start Luna Live AI Voice',
        cmd: { type: 'luna_live_voice', on: !liveOff }
      });
    }
    if (/\bhigh[\s-]*(five|5)\b|\bgive\s+(a\s+)?high[\s-]*(five|5)\b/.test(lo)) {
      actions.push({ label: 'High-Five Luna Reward', cmd: { type: 'luna_high_five' } });
    }
    if (/\b(look\s+at|read|check)\s+(the\s+)?board\b/.test(lo)) {
      actions.push({ label: 'Luna Look at Board', cmd: { type: 'luna_look_board' } });
    }
    if (/\b(pick|choose|tap)\s+(a\s+)?(kid|student|pupil|child)\b|\bluna\s+pick\b|\bpick\s*(?:&|and)\s*tap\b/.test(lo)) {
      actions.push({ label: 'Luna Pick & Tap a Kid', cmd: { type: 'luna_pick_tap' } });
    }
    if (/\bfast\s+finisher|\bearly\s+finisher|\bstar\s+author|\bfinished\s+early/.test(lo)) {
      var g = currentGrade();
      actions.push({ label: 'Luna Fast Finisher (Grade ' + g + ')', cmd: { type: 'luna_fast_finisher', grade: g } });
    }
    if (/\bexit\s+(sentence|wrap|slip)\b|\bwrap[\s-]+up\b/.test(lo)) {
      actions.push({ label: 'Luna 5m Exit Sentence Wrap-Up', cmd: { type: 'luna_exit_wrap' } });
    }
    if (/\bfocus\s+mode\b|\bquiet\s+luna\b|\bluna\s+quiet\b|\bmute\s+luna\b|\bsilent\s+luna\b/.test(lo)) {
      var focusOff = /\b(off|stop|end|disable)\b/.test(lo);
      actions.push({
        label: focusOff ? 'Luna Focus Mode OFF' : 'Luna Focus Mode ON (Quiet)',
        cmd: { type: 'luna_focus_mode', on: !focusOff }
      });
    }
    if (/\brestless\b|\breset\s+class\b|\bclass\s+reset\b|\bbrain\s+break\b/.test(lo)) {
      actions.push({ label: 'Situation: Restless Reset (2m)', cmd: { type: 'luna_situation', id: 'restless_reset' } });
    }
    if (/\bstuck\s+on\s+sentence|\b(1|one)[\s-]+word\s+answer|\bkids?\s+(are\s+)?stuck\b/.test(lo)) {
      actions.push({ label: 'Situation: Stuck on Sentences', cmd: { type: 'luna_situation', id: 'stuck_sentence' } });
    }
    if (/\bcomeback\s+(boost|bonus|team)\b|\bteam\s+comeback\b/.test(lo)) {
      actions.push({ label: 'Situation: Team Comeback Boost', cmd: { type: 'luna_situation', id: 'comeback_boost' } });
    }
    if (/\bquiet\s+check\b|\bnoise\s+check\b/.test(lo)) {
      actions.push({ label: 'Situation: Quiet Check', cmd: { type: 'luna_situation', id: 'quiet_check' } });
    }
    // 3) Sounds
    if (/\bbell\b|\bchime\b/.test(lo)) actions.push({ label: 'Ring classroom bell', cmd: { type: 'sfx', sound: 'bell' } });
    if (/\bapplause\b|\bclap\b/.test(lo)) actions.push({ label: 'Play applause', cmd: { type: 'sfx', sound: 'applause' } });
    if (/\bfanfare\b|\bwin\b|\bcelebrate\b/.test(lo)) actions.push({ label: 'Play fanfare', cmd: { type: 'sfx', sound: 'fanfare' } });
    // 4) Team XP: e.g. "Blue +10 XP", "give pink team 5 xp"
    var teamHit = lo.match(/\b(pink|emberwing|blue|aquafind|yellow|sparktail|green|florasprout)\b/);
    var xpHit = lo.match(/\+?\s*(\d+)\s*(xp|points|pts)\b/);
    if (teamHit && (xpHit || /\bgive\b|\baward\b/.test(lo))) {
      var tk = teamHit[1];
      if (tk === 'emberwing') tk = 'pink';
      else if (tk === 'aquafind') tk = 'blue';
      else if (tk === 'sparktail') tk = 'yellow';
      else if (tk === 'florasprout') tk = 'green';
      var amt = xpHit ? Number(xpHit[1]) : 5;
      actions.push({ label: 'Give ' + tk.toUpperCase() + ' +' + amt + ' points (confirm on the board)', cmd: { type: 'team_xp', team: tk, amount: amt, reason: s } });
    }
    // 5) Avatar / Outfit request
    var itemHit = lo.match(/\b(pirate hat|golden crown|crown|wizard hat|hat|cape|glasses|sunglasses|scarf|wings|helmet|armor|outfit|clothes|pet)\b/);
    if (itemHit || /\bavatar\b|\bmonster\b/.test(lo)) {
      var who = teamHit ? teamHit[1].charAt(0).toUpperCase() + teamHit[1].slice(1) : 'Pupil Avatar';
      var itm = itemHit ? itemHit[1] : 'Custom Outfit';
      actions.push({ label: 'Avatar Studio: ' + who + ' → ' + itm, cmd: { type: 'avatar_preview', character: who, item: itm, note: s } });
    }
    // 6) Open game / page
    if (/\bfloor\b/.test(lo)) actions.push({ label: 'Open Lantern Floor', cmd: { type: 'open_tool', target: 'floor', label: 'Lantern Floor' } });
    else if (/\bbowling\b/.test(lo)) actions.push({ label: 'Open Bowling 3D', cmd: { type: 'open_tool', target: 'bowling3d', label: 'Bowling 3D' } });
    else if (/\bdarts\b/.test(lo)) actions.push({ label: 'Open Darts 3D', cmd: { type: 'open_tool', target: 'darts3d', label: 'Darts 3D' } });
    else if (/\bsmart\s*board\b/.test(lo)) actions.push({ label: 'Open Smart Board', cmd: { type: 'open_tool', target: 'smartboard', label: 'Smart Board' } });
    else if (/\bshop\b/.test(lo)) actions.push({ label: 'Open Shop & Avatars', cmd: { type: 'open_tool', target: 'shop', label: 'Shop & Avatars' } });

    // Fallback: Beam as a clean Smartboard Spotlight Card
    if (!actions.length && s) {
      actions.push({ label: 'Beam Spotlight Card to Smartboard', cmd: { type: 'beam_card', tag: 'Teacher Spotlight · ' + state.cls, title: s, body: '' } });
    }
    return actions;
  }

  /* Is the board there? Ask it, and say plainly what to do when it does not answer. */
  var linkTimer = 0, linkId = '', linkTries = 0;
  function paintLink(st, txt, help) {
    var box = $('linkBox');
    if (!box) return;
    box.dataset.st = st;
    $('linkTxt').textContent = txt;
    $('linkHelp').textContent = help || '';
    $('linkSignIn').hidden = st !== 'none';
    $('linkTryBtn').hidden = st === 'none';
    $('linkActs').hidden = st === 'ok' || st === 'wait';
  }
  function checkLink(fresh) {
    var B = root.EAAPartnerBridge;
    if (!B || !$('linkBox')) return;
    if (fresh) linkTries = 0;
    clearTimeout(linkTimer);
    if (!B.isPaired()) { paintLink('none', 'This phone is not signed in', 'Sign in once. Then the phone and the board find each other by themselves.'); return; }
    if (fresh) paintLink('wait', 'Looking for the board…');
    linkId = (B.send({ type: 'ping' }) || {}).msgId || '';
    linkTimer = setTimeout(function () {
      if (++linkTries < 5) { checkLink(false); return; }
      paintLink('bad', 'The board is not answering', 'On the board, open the platform, sign in and refresh the page.');
    }, 2200);
  }
  function onLinkAck(a) {
    if (!linkId || a.re !== linkId) return false;
    clearTimeout(linkTimer);
    linkId = '';
    if (a.ok) paintLink('ok', 'Board connected');
    else paintLink('bad', 'The board is locked', 'Unlock the board. The 6 numbers are in Setup.');
    return true;
  }

  function updateRoomBadge() {
    var rb = $('roomBadge');
    if (!rb || !root.EAAPartnerBridge) return;
    var rc = root.EAAPartnerBridge.getRoomCode();
    rb.textContent = rc ? 'Paired' : 'Not paired';
    if ($('pairCode')) $('pairCode').textContent = rc ? rc.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') : 'No code yet';
  }

  if ($('lunaLiveGrid')) {
    $('lunaLiveGrid').onclick = function (e) {
      var b = e.target.closest('button[data-live-cmd], button[data-luna-live]');
      if (!b) return;
      var k = b.dataset.liveCmd || b.dataset.lunaLive;
      if (k === 'luna_pick_tap') {
        sendPartnerCmd('luna_pick_tap', {}, 'Pick & Tap sent');
      } else if (k === 'timer_5m_luna') {
        sendPartnerCmd('timer', { seconds: 300, label: '5-Minute Focus' }, '5m Timer + Luna');
      } else if (k === 'luna_high_five' || k === 'high_five') {
        sendPartnerCmd('luna_high_five', {}, 'High-Five Luna');
      } else if (k === 'luna_look_board' || k === 'look_board') {
        sendPartnerCmd('luna_look_board', {}, 'Look at Board');
      } else if (k === 'luna_dance' || k === 'dance') {
        sendPartnerCmd('luna_move', { move: 'dance' }, 'Luna Dance');
      } else if (k === 'luna_live_voice' || k === 'live_voice') {
        sendPartnerCmd('luna_live_voice', { toggle: true }, 'Live AI Voice');
      } else if (k === 'luna_fast_finisher') {
        sendPartnerCmd('luna_fast_finisher', { grade: currentGrade() }, 'Fast Finisher G' + currentGrade());
      } else if (k === 'luna_exit_wrap') {
        sendPartnerCmd('luna_exit_wrap', {}, 'Exit Wrap-Up');
      } else if (k === 'luna_focus_mode') {
        setFocusModeUI(!state.focusMode);
        sendPartnerCmd('luna_focus_mode', { on: state.focusMode }, state.focusMode ? 'Focus ON' : 'Focus OFF');
      }
    };
  }
  if ($('lunaSitGrid')) {
    $('lunaSitGrid').onclick = function (e) {
      var b = e.target.closest('button[data-situation]');
      if (!b) return;
      var sid = b.dataset.situation;
      b.classList.add('fired');
      setTimeout(function () { b.classList.remove('fired'); }, 650);
      sendPartnerCmd('luna_situation', { id: sid }, b.textContent.trim());
    };
  }

  if ($('lunaRemoteGrid')) {
    $('lunaRemoteGrid').onclick = function (e) {
      var b = e.target.closest('button[data-luna]');
      if (!b) return;
      beamToBoard({ type: 'buddy', action: b.dataset.luna });
    };
  }
  if ($('lunaSayBtn')) {
    $('lunaSayBtn').onclick = function () {
      var txt = ($('lunaSayInput').value || '').trim();
      if (!txt) return;
      beamToBoard({ type: 'buddy', action: 'talk', text: txt });
      $('lunaSayInput').value = '';
    };
  }
  if ($('sfxTimerGrid')) {
    $('sfxTimerGrid').onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.sfx) beamToBoard({ type: 'sfx', sound: b.dataset.sfx });
      if (b.dataset.timer === 'stop') beamToBoard({ type: 'timer_stop' }, 'Timer stopped');
      else if (b.dataset.timer) beamToBoard({ type: 'timer', seconds: Number(b.dataset.timer) });
    };
  }
  if ($('teamXpGrid')) {
    $('teamXpGrid').onclick = function (e) {
      var b = e.target.closest('.team-btn');
      if (!b) return;
      beamToBoard({ type: 'team_xp', team: b.dataset.team, amount: 5, reason: state.cls + ' Teamwork' });
    };
  }
  if ($('launchGrid')) {
    $('launchGrid').onclick = function (e) {
      var b = e.target.closest('button[data-open]');
      if (!b) return;
      beamToBoard({ type: 'open_tool', target: b.dataset.open, label: b.dataset.lbl || b.dataset.open });
    };
  }
  if ($('cmdParseBtn')) {
    var sendTyped = function () {
      var raw = ($('cmdInput').value || '').trim();
      if (!raw) return;
      runPhoneCommand(raw);
      $('cmdInput').value = '';
    };
    $('cmdParseBtn').onclick = sendTyped;
    $('cmdInput').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); sendTyped(); } };
  }
  if ($('cmdMicBtn')) wireVoiceCommand($('cmdMicBtn'), $('cmdInput'));

  $('pinInput').value = state.pin;
  if ($('newCodeBtn') && root.EAAPartnerBridge) {
    $('newCodeBtn').onclick = function () { root.EAAPartnerBridge.newRoomCode(); try { localStorage.setItem('eaa.partner.room.new', '1'); } catch (e) {} updateRoomBadge(); checkLink(true); };
    $('forgetCodeBtn').onclick = function () { root.EAAPartnerBridge.setRoomCode(''); updateRoomBadge(); checkLink(true); };
  }
  $('savePinBtn').onclick = async function () {
    state.pin = $('pinInput').value.trim();
    try { localStorage.setItem(PIN_KEY, state.pin); } catch (e) {}
    $('setupMsg').textContent = 'Testing connection…';
    await checkConnection();
    var st = $('statusBtn').dataset.st;
    $('setupMsg').textContent = st === 'ready'
      ? '✓ Connected! Your Gemini Classroom Partner is ready on this device.'
      : 'That PIN did not work. Check it and try again.';
  };
  $('clearPinBtn').onclick = function () {
    state.pin = '';
    $('pinInput').value = '';
    try { localStorage.removeItem(PIN_KEY); } catch (e) {}
    checkConnection();
    $('setupMsg').textContent = 'Cleared from this device.';
  };

  wireDictation($('askMicBtn'), $('askInput'));
  wireDictation($('noteMicBtn'), $('noteInput'));
  setFocusModeUI(state.focusMode);
  selectClass(state.cls);
  checkConnection();
  if (root.EAAPartnerBridge) {
    if (typeof root.EAAPartnerBridge.onAck === 'function') root.EAAPartnerBridge.onAck(onBoardAck);
    root.EAAPartnerBridge.connect(false);
    updateRoomBadge();
    if ($('linkTryBtn')) $('linkTryBtn').onclick = function () { checkLink(true); };
    var filled = root.EAAAiPass && root.EAAAiPass.fromAccount ? root.EAAAiPass.fromAccount() : Promise.resolve(false);
    filled.then(function (ok) {
      if (ok && root.EAAAiPass.pin() && root.EAAAiPass.pin() !== state.pin) {
        state.pin = root.EAAAiPass.pin();
        $('pinInput').value = state.pin;
        checkConnection();
      }
      updateRoomBadge();
      checkLink(true);
    });
    // Phones close the line when the screen sleeps: look again when the teacher comes back
    if (document.addEventListener) document.addEventListener('visibilitychange', function () { if (!document.hidden) checkLink(true); });
  }

  root.GeminiPartner = {
    state: state,
    currentGrade: currentGrade,
    selectClass: selectClass,
    switchPane: switchPane,
    renderLookResult: renderLookResult,
    renderAskResult: renderAskResult,
    addNoteRecord: addNoteRecord,
    parseNaturalCommand: parseNaturalCommand,
    parsePartnerCommand: parseNaturalCommand,
    planPhoneCommand: planPhoneCommand,
    beamToBoard: beamToBoard,
    send: sendPartnerCmd
  };
  if (!root.EAAGeminiPartner) {
    root.EAAGeminiPartner = root.GeminiPartner;
  }
})(window);
