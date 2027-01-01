/* ==========================================================================
   Luna 7.0 — Real Gemini Live Voice (gemini-live-1 WebRTC) + Expressive TTS
   (gemini-3.8-flash-lite-tts / gemini-3.8-flash-tts via v1beta/interactions)
   - Pure vanilla JS (UMD/IIFE: works in browser window.EAALunaLiveVoice & Node)
   - Zero npm deps, zero raw API keys stored in repo (reads device PIN/key)
   - Strict allowlist on Gemini Live function_call tool execution
   ========================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAALunaLiveVoice = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var PIN_KEY = 'smartboard.pin';
  var VOICE_KEY = 'eaa_luna_voice_v1';
  var INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  var ANIME_VOICES = ['Leda', 'Zephyr', 'Laomedeia', 'Aoede', 'Sadachbia'];
  var DEFAULT_VOICE = 'Leda';
  var MAX_CACHE = 24;

  var STYLE_PRESETS = {
    cheerful: 'bright, lively, youthful English anime classroom guide voice with sparkling energy, warm friendly tone, and clear natural phrasing',
    excited:  'joyful, upbeat, youthful anime heroine voice cheering happily with bright celebratory energy',
    gentle:   'soft, sweet, gentle youthful anime mentor whisper calming young children kindly',
    angry:    'playfully exasperated, cute energetic anime character voice with bouncy emphasis, never harsh or scary',
    slow:     'clear, warm, youthful anime English teacher speaking slowly and expressively for 8-year-old learners'
  };

  var LIVE_ALLOWED_TOOLS = [
    'perform_move', 'write_board', 'draw_board', 'remove_item', 'open_tool',
    'open_view', 'switch_class', 'set_timer', 'pick_pupil', 'high_five',
    'celebrate_team', 'quiet_check'
  ];

  var LIVE_TOOL_DECLARATIONS = [
    {
      type: 'function',
      name: 'perform_move',
      description: 'Make Luna perform a fun physical classroom move or dance.',
      parameters: {
        type: 'object',
        properties: { move: { type: 'string', enum: ['dance', 'spin', 'bow', 'march', 'tiptoe', 'stretch', 'party', 'victory'] } },
        required: ['move']
      }
    },
    {
      type: 'function',
      name: 'write_board',
      description: 'Write a big, clear English word or sentence card onto the classroom smartboard.',
      parameters: {
        type: 'object',
        properties: { text: { type: 'string' }, style: { type: 'string', enum: ['sentence', 'word', 'big'] } },
        required: ['text']
      }
    },
    {
      type: 'function',
      name: 'draw_board',
      description: 'Draw a friendly classroom picture on the smartboard.',
      parameters: { type: 'object', properties: { subject: { type: 'string' } }, required: ['subject'] }
    },
    {
      type: 'function',
      name: 'remove_item',
      description: 'Remove a card, stop timer, undo last ink stroke, or ask to clear the board.',
      parameters: {
        type: 'object',
        properties: { target: { type: 'string', enum: ['card', 'last_card', 'timer', 'overlay', 'undo', 'clear_board'] } },
        required: ['target']
      }
    },
    {
      type: 'function',
      name: 'open_tool',
      description: 'Open a Smart Board teaching tool (Question Words, 3-Point Sentence, Exit Sentence, Word Card, Quiz, Board Race).',
      parameters: {
        type: 'object',
        properties: { tool: { type: 'string' }, topic: { type: 'string' } },
        required: ['tool']
      }
    },
    {
      type: 'function',
      name: 'open_view',
      description: 'Open a safe platform screen (give_xp, island, today, games, shop, smart_board, studio, calm_lessons, lantern_floor).',
      parameters: { type: 'object', properties: { target: { type: 'string' } }, required: ['target'] }
    },
    {
      type: 'function',
      name: 'switch_class',
      description: 'Switch the active class (3A, 3B, 4A, 4B).',
      parameters: { type: 'object', properties: { classId: { type: 'string', enum: ['3A', '3B', '4A', '4B'] } }, required: ['classId'] }
    },
    {
      type: 'function',
      name: 'set_timer',
      description: 'Start a classroom countdown timer in seconds.',
      parameters: { type: 'object', properties: { seconds: { type: 'integer' }, label: { type: 'string' } }, required: ['seconds'] }
    },
    {
      type: 'function',
      name: 'pick_pupil',
      description: 'Fairly pick a student and run to tap their card.',
      parameters: { type: 'object', properties: {} }
    },
    {
      type: 'function',
      name: 'high_five',
      description: 'Start a celebratory High-Five with a student.',
      parameters: { type: 'object', properties: { pupilName: { type: 'string' } } }
    },
    {
      type: 'function',
      name: 'celebrate_team',
      description: 'Run beneath a team score badge and celebrate.',
      parameters: {
        type: 'object',
        properties: { team: { type: 'string', enum: ['pink', 'blue', 'yellow', 'green'] }, delta: { type: 'integer' } },
        required: ['team']
      }
    },
    {
      type: 'function',
      name: 'quiet_check',
      description: 'Calm a noisy classroom gently with shh and hush ripples.',
      parameters: { type: 'object', properties: { text: { type: 'string' } } }
    }
  ];

  // LRU memory cache for TTS Blob URLs (up to 24 entries)
  var ttsCache = []; // [{ key, url }]
  var activeTtsAudio = null;

  // Classroom safety: the microphone never stays on by itself.
  var LIVE_MAX_MS = 5 * 60 * 1000;   // one talk lasts 5 minutes at most
  var LIVE_IDLE_MS = 60 * 1000;      // nobody has spoken to Luna for a minute
  var TTS_WAIT_MS = 6000;            // a slow voice must not keep the class waiting

  // Live WebRTC Session State
  var liveState = {
    active: false,
    connecting: false,
    attempt: 0,
    maxTimer: 0,
    idleTimer: 0,
    muted: false,
    interactionId: '',
    pc: null,
    dc: null,
    micStream: null,
    remoteAudio: null,
    actx: null,
    analyser: null,
    levelRaf: 0,
    callbacks: null
  };

  function getPinAndMode() {
    var pass = root && root.EAAAiPass;
    if (pass && typeof pass.pin === 'function' && typeof pass.isGeminiKey === 'function') {
      var p = pass.pin();
      var cfg0 = (root && root.SUPABASE_CONFIG) || {};
      return {
        pin: p,
        isDirectKey: pass.isGeminiKey(p),
        edgeUrl: typeof pass.endpoint === 'function' ? pass.endpoint() : '',
        anonKey: cfg0.anonKey || ''
      };
    }
    var pin = '';
    try { pin = String((root && root.localStorage && root.localStorage.getItem(PIN_KEY)) || '').trim(); } catch (e) {}
    var isDirectKey = /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(pin);
    var cfg = (root && root.SUPABASE_CONFIG) || {};
    var edgeUrl = cfg.url ? (String(cfg.url).replace(/\/$/, '') + '/functions/v1/smartboard-ai') : '';
    return { pin: pin, isDirectKey: isDirectKey, edgeUrl: edgeUrl, anonKey: cfg.anonKey || '' };
  }

  function hasVoiceCredentials() {
    var m = getPinAndMode();
    return !!(m.isDirectKey || (m.edgeUrl && m.pin));
  }

  function canUseCloudVoice() {
    return hasVoiceCredentials();
  }

  function getVoice() {
    try {
      var saved = String((root && root.localStorage && root.localStorage.getItem(VOICE_KEY)) || '').trim();
      if (saved && ANIME_VOICES.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    return DEFAULT_VOICE;
  }

  function setVoice(name) {
    var v = String(name || '').trim();
    if (ANIME_VOICES.indexOf(v) < 0) return getVoice();
    try { if (root && root.localStorage) root.localStorage.setItem(VOICE_KEY, v); } catch (e) {}
    return v;
  }

  function resolveStyle(opts) {
    opts = opts || {};
    if (opts.slow) return STYLE_PRESETS.slow;
    var mood = String(opts.mood || 'cheerful').toLowerCase();
    return opts.style || STYLE_PRESETS[mood] || STYLE_PRESETS.cheerful;
  }

  function buildTtsRequestBody(text, opts) {
    opts = opts || {};
    var cleanText = String(text || '').trim().slice(0, 420);
    var styleStr = resolveStyle(opts);
    var voiceName = String(opts.voice || getVoice());
    var modelName = String(opts.model || 'gemini-3.8-flash-lite-tts');
    return {
      model: modelName,
      store: false,
      input: [{
        type: 'user_input',
        content: [{
          type: 'text',
          text: cleanText,
          annotations: [{ type: 'speech_metadata', style: styleStr }]
        }]
      }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: voiceName }] }
    };
  }

  function extractAudioFromInteraction(json) {
    if (!json || typeof json !== 'object') return null;
    // Check steps[].content[] first (official v1beta/interactions shape)
    var steps = Array.isArray(json.steps) ? json.steps : [];
    for (var i = 0; i < steps.length; i++) {
      var content = steps[i] && Array.isArray(steps[i].content) ? steps[i].content : [];
      for (var j = 0; j < content.length; j++) {
        var part = content[j];
        if (part && part.type === 'audio' && part.data) {
          return { data: part.data, mime: part.mime_type || part.mimeType || 'audio/wav' };
        }
      }
    }
    // Check outputs[] fallback shape
    var outputs = Array.isArray(json.outputs) ? json.outputs : [];
    for (var k = 0; k < outputs.length; k++) {
      var o = outputs[k];
      if (o && o.type === 'audio' && o.data) {
        return { data: o.data, mime: o.mime_type || o.mimeType || 'audio/wav' };
      }
    }
    return null;
  }

  function b64ToBlobUrl(b64, mime) {
    try {
      var bin = root.atob ? root.atob(b64) : Buffer.from(b64, 'base64').toString('binary');
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      var blob = new Blob([bytes], { type: mime || 'audio/wav' });
      return URL.createObjectURL(blob);
    } catch (e) {
      return '';
    }
  }

  function lruGet(key) {
    for (var i = 0; i < ttsCache.length; i++) {
      if (ttsCache[i].key === key) {
        var item = ttsCache.splice(i, 1)[0];
        ttsCache.push(item);
        return item.url;
      }
    }
    return '';
  }

  function lruPut(key, url) {
    if (!url) return;
    lruGet(key);
    ttsCache.push({ key: key, url: url });
    while (ttsCache.length > MAX_CACHE) {
      var old = ttsCache.shift();
      try { if (old && old.url && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(old.url); } catch (e) {}
    }
  }

  function playAudioUrl(url, onEnd) {
    if (!url || typeof Audio !== 'function') return Promise.resolve(false);
    if (activeTtsAudio) {
      try { activeTtsAudio.pause(); activeTtsAudio.currentTime = 0; } catch (e) {}
      activeTtsAudio = null;
    }
    return new Promise(function (resolve) {
      try {
        var au = new Audio(url);
        au.volume = 0.94;
        activeTtsAudio = au;
        au.onended = function () {
          if (activeTtsAudio === au) activeTtsAudio = null;
          if (typeof onEnd === 'function') onEnd();
        };
        var p = au.play();
        if (p && typeof p.then === 'function') {
          p.then(function () { resolve(true); }).catch(function () { resolve(false); });
        } else {
          resolve(true);
        }
      } catch (e) {
        resolve(false);
      }
    });
  }

  function stopTts() {
    if (activeTtsAudio) {
      try { activeTtsAudio.pause(); activeTtsAudio.currentTime = 0; } catch (e) {}
      activeTtsAudio = null;
    }
  }

  /* ---- A. Expressive AI TTS (gemini-3.8-flash-lite-tts + flash-tts fallback) ---- */
  function wanted(opts) {
    try { return typeof opts.stillWanted !== 'function' || !!opts.stillWanted(); } catch (e) { return true; }
  }
  /** fetch that gives up after TTS_WAIT_MS */
  function fetchSoon(doFetch, url, init) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    if (ctrl) init.signal = ctrl.signal;
    var timer = 0;
    var late = new Promise(function (_, no) {
      timer = setTimeout(function () { no(new Error('slow')); if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, TTS_WAIT_MS);
    });
    return Promise.race([
      Promise.resolve(doFetch(url, init)).then(function (r) { return r.ok ? r.json().then(function (j) { return { ok: true, status: r.status, json: j }; }) : { ok: false, status: r.status }; }),
      late
    ]).finally(function () { clearTimeout(timer); });
  }
  /** Resolves true when Luna's natural voice plays (or is no longer wanted), false when the browser voice should speak. */
  async function speakExpressive(text, opts) {
    opts = opts || {};
    var cleanText = String(text || '').trim().slice(0, 420);
    if (!cleanText) return false;
    var cred = getPinAndMode();
    if (!cred.isDirectKey && !(cred.edgeUrl && cred.pin)) return false;

    var styleStr = resolveStyle(opts);
    var voiceName = String(opts.voice || getVoice());
    var cacheKey = voiceName + '|' + styleStr + '|' + cleanText;
    var cachedUrl = lruGet(cacheKey);
    if (cachedUrl) {
      return playAudioUrl(cachedUrl, opts.onEnd);
    }

    var doFetch = opts.fetchFn || (root && root.fetch);
    if (typeof doFetch !== 'function') return false;

    var audioInfo = null;
    var pass = root && root.EAAAiPass;
    if (cred.isDirectKey) {
      var models = (pass && pass.MODELS && pass.MODELS.tts) ? pass.MODELS.tts : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
      for (var i = 0; i < models.length && !audioInfo; i++) {
        try {
          var bodyObj = buildTtsRequestBody(cleanText, { style: styleStr, voice: voiceName, model: models[i] });
          var r = (pass && typeof pass.callInteractions === 'function')
            ? await pass.callInteractions('', bodyObj, { key: cred.pin, fetchFn: doFetch, timeoutMs: TTS_WAIT_MS })
            : await fetchSoon(doFetch, INTERACTIONS_URL, {
                method: 'POST',
                headers: { 'x-goog-api-key': cred.pin, 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyObj)
              });
          if (!r.ok) {
            if (r.status === 404 || r.status >= 500) continue;
            break;
          }
          audioInfo = extractAudioFromInteraction(r.json);
        } catch (e) { break; }
      }
    } else if (cred.edgeUrl && cred.pin) {
      try {
        var r2 = (pass && typeof pass.callEdge === 'function')
          ? await pass.callEdge('partner_tts', { text: cleanText, style: styleStr, voice: voiceName }, { pin: cred.pin, fetchFn: doFetch, timeoutMs: TTS_WAIT_MS })
          : null;
        if (r2) {
          if (r2.ok && r2.data && r2.data.audio) {
            audioInfo = { data: r2.data.audio, mime: r2.data.mime || 'audio/wav' };
          }
        } else {
          var hdr = { 'Content-Type': 'application/json', 'x-board-pin': cred.pin };
          if (cred.anonKey) hdr.apikey = cred.anonKey;
          var rRaw = await fetchSoon(doFetch, cred.edgeUrl, {
            method: 'POST',
            headers: hdr,
            body: JSON.stringify({ task: 'partner_tts', text: cleanText, style: styleStr, voice: voiceName })
          });
          if (rRaw.ok && rRaw.json && rRaw.json.data && rRaw.json.data.audio) {
            audioInfo = { data: rRaw.json.data.audio, mime: rRaw.json.data.mime || 'audio/wav' };
          }
        }
      } catch (e) {}
    }

    if (!wanted(opts)) return true; // something else is speaking now, or the teacher pressed stop
    if (!audioInfo || !audioInfo.data) return false;
    var url = b64ToBlobUrl(audioInfo.data, audioInfo.mime);
    if (!url) return false;
    lruPut(cacheKey, url);
    return playAudioUrl(url, opts.onEnd);
  }

  /* ---- B. Real-Time Bidirectional Gemini Live (gemini-live-1 WebRTC) ---- */
  function buildLiveSystemInstruction(contextStr) {
    return 'You are Luna, a bright, cheerful, expressive young anime English classroom guide for 8-10 year old A1 students (Grade 3 Ancient Egypt & Grade 4 Wonderland) in Bursa, Türkiye. ' +
      'Speak with warm, lively, sparkling energy in short, encouraging, easy A1 English (1-2 sentences). Never mention personal pupil data. ' +
      'When the teacher asks you to dance, spin, bow, write on the board, draw, remove a card, set a timer, pick a pupil, give a high-five, or open a tool, call the matching classroom function tool immediately!' +
      (contextStr ? (' Live classroom context: ' + contextStr) : '');
  }

  function buildLiveSessionRequest(contextStr) {
    return {
      model: 'gemini-live-1',
      store: false,
      system_instruction: buildLiveSystemInstruction(contextStr),
      generation_config: {
        thinking_level: 'minimal',
        speech_config: [{ voice: getVoice(), language: 'en-US' }]
      },
      tools: LIVE_TOOL_DECLARATIONS
    };
  }

  var transcripts = {}; // transcript_id -> { src, text } while a sentence is being spoken

  function handleLiveEvent(evt, callbacks, sendEventFn) {
    if (!evt || typeof evt !== 'object') return null;
    callbacks = callbacks || {};
    var type = String(evt.event_type || evt.type || '');

    if (type === 'output.audio.start') {
      if (typeof callbacks.onSpeaking === 'function') callbacks.onSpeaking(true);
      return { handled: true, type: type };
    }
    if (type === 'output.audio.stop' || type === 'output.interrupted') {
      if (typeof callbacks.onSpeaking === 'function') callbacks.onSpeaking(false);
      return { handled: true, type: type };
    }
    // Real order: start { transcript_id, source: 'user' | 'model' }, delta { text } ..., stop { transcript_id } (no text).
    if (/^(?:in|out)put\.transcript\.(?:start|delta|stop)$/.test(type)) {
      var tid = String(evt.transcript_id || type.split('.')[0]);
      var rec = transcripts[tid] || (transcripts[tid] = { src: type.indexOf('input.') === 0 ? 'user' : 'luna', text: '' });
      if (evt.source) rec.src = evt.source === 'user' ? 'user' : 'luna';
      var piece = String(evt.delta || evt.text || evt.transcript || '');
      var isFinal = /\.stop$/.test(type);
      if (isFinal) { if (!rec.text) rec.text = piece; delete transcripts[tid]; } else rec.text += piece;
      var shown = isFinal ? rec.text : piece;
      if (shown && typeof callbacks.onTranscript === 'function') callbacks.onTranscript(rec.src, shown, isFinal);
      return { handled: true, type: type, text: shown, isFinal: isFinal, source: rec.src };
    }
    if (type === 'interaction.requires_reconnection') {
      if (typeof callbacks.onReconnect === 'function') callbacks.onReconnect(evt);
      return { handled: true, type: type };
    }
    if (type === 'function_call') {
      var callId = String(evt.call_id || evt.id || 'call_' + Date.now());
      var fnName = String(evt.name || '').trim();
      var fnArgs = evt.arguments;
      if (typeof fnArgs === 'string') {
        try { fnArgs = JSON.parse(fnArgs); } catch (e) { fnArgs = {}; }
      }
      if (!fnArgs || typeof fnArgs !== 'object') fnArgs = {};

      var allowed = LIVE_ALLOWED_TOOLS.indexOf(fnName) >= 0;
      var resultPayload;
      var isError = false;
      if (!allowed) {
        isError = true;
        resultPayload = { ok: false, error: 'tool_not_allowed', name: fnName };
      } else {
        try {
          var toolOut = typeof callbacks.onToolCall === 'function' ? callbacks.onToolCall(fnName, fnArgs) : { ok: true };
          resultPayload = toolOut != null ? toolOut : { ok: true };
        } catch (err) {
          isError = true;
          resultPayload = { ok: false, error: String(err && err.message || err) };
        }
      }
      var replyEvent = {
        event_type: 'function_result',
        call_id: callId,
        name: fnName,
        is_error: isError,
        result: resultPayload
      };
      if (typeof sendEventFn === 'function') {
        try { sendEventFn(replyEvent); } catch (e) {}
      }
      return { handled: true, type: type, replyEvent: replyEvent };
    }
    return { handled: false, type: type };
  }

  /** A channel message is text or packed UTF-8 bytes; returns the event object or null. */
  function readChannelMessage(raw) {
    try {
      if (raw == null) return null;
      if (typeof raw !== 'string') raw = new TextDecoder('utf-8').decode(raw);
      var o = JSON.parse(raw);
      return o && typeof o === 'object' ? o : null;
    } catch (e) { return null; }
  }

  function sendDcEvent(obj) {
    if (liveState.dc && liveState.dc.readyState === 'open') {
      try {
        liveState.dc.send(JSON.stringify(obj));
        return true;
      } catch (e) {}
    }
    return false;
  }

  function attachAudioLevelMonitor(stream, callbacks) {
    try {
      var AC = root && (root.AudioContext || root.webkitAudioContext);
      if (!AC || !stream) return;
      var actx = new AC();
      if (actx.state === 'suspended') actx.resume().catch(function () {});
      var src = actx.createMediaStreamSource(stream);
      var analyser = actx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      liveState.actx = actx;
      liveState.analyser = analyser;
      var buf = new Uint8Array(analyser.frequencyBinCount);
      var pump = function () {
        if (!liveState.active || !liveState.analyser) return;
        liveState.analyser.getByteTimeDomainData(buf);
        var sumSq = 0;
        for (var i = 0; i < buf.length; i++) {
          var v = (buf[i] - 128) / 128;
          sumSq += v * v;
        }
        var level = Math.min(1, Math.sqrt(sumSq / buf.length) * 3.5);
        if (callbacks && typeof callbacks.onAudioLevel === 'function') callbacks.onAudioLevel(level);
        liveState.levelRaf = requestAnimationFrame(pump);
      };
      liveState.levelRaf = requestAnimationFrame(pump);
    } catch (e) {}
  }

  async function mintLiveToken(contextStr, doFetch) {
    var cred = getPinAndMode();
    var pass = root && root.EAAAiPass;
    if (cred.isDirectKey) {
      var r1 = (pass && typeof pass.callInteractions === 'function')
        ? await pass.callInteractions('', buildLiveSessionRequest(contextStr), { key: cred.pin, fetchFn: doFetch })
        : await doFetch(INTERACTIONS_URL, {
            method: 'POST',
            headers: { 'x-goog-api-key': cred.pin, 'Content-Type': 'application/json' },
            body: JSON.stringify(buildLiveSessionRequest(contextStr))
          }).then(async function (r) { return { ok: r.ok, status: r.status, json: r.ok ? await r.json() : null }; });
      if (!r1.ok) throw new Error('Gemini Live session error (' + r1.status + ')');
      var j1 = r1.json;
      var iid = j1 && (j1.id || j1.name);
      if (!iid) throw new Error('Missing Gemini Live interaction ID');
      var r2 = (pass && typeof pass.callInteractions === 'function')
        ? await pass.callInteractions('/' + encodeURIComponent(iid) + '/auth_tokens', {}, { key: cred.pin, fetchFn: doFetch })
        : await doFetch(INTERACTIONS_URL + '/' + encodeURIComponent(iid) + '/auth_tokens', {
            method: 'POST',
            headers: { 'x-goog-api-key': cred.pin, 'Content-Type': 'application/json' },
            body: JSON.stringify({})
          }).then(async function (r) { return { ok: r.ok, status: r.status, json: r.ok ? await r.json() : null }; });
      if (!r2.ok) throw new Error('Gemini Live auth token error (' + r2.status + ')');
      var j2 = r2.json;
      var tok = j2 && (j2.auth_token || j2.token || j2.authToken);
      if (!tok) throw new Error('Missing Gemini Live ephemeral token');
      return { interactionId: iid, authToken: tok };
    }
    if (cred.edgeUrl && cred.pin) {
      var r3 = (pass && typeof pass.callEdge === 'function')
        ? await pass.callEdge('partner_live_token', { context: contextStr || '', voice: getVoice() }, { pin: cred.pin, fetchFn: doFetch })
        : null;
      if (r3) {
        if (!r3.ok || !r3.data || !r3.data.interactionId || !r3.data.authToken) {
          throw new Error(r3.message || 'Could not start Gemini Live token');
        }
        return { interactionId: r3.data.interactionId, authToken: r3.data.authToken };
      }
      var hdr = { 'Content-Type': 'application/json', 'x-board-pin': cred.pin };
      if (cred.anonKey) hdr.apikey = cred.anonKey;
      var rRaw = await doFetch(cred.edgeUrl, {
        method: 'POST',
        headers: hdr,
        body: JSON.stringify({ task: 'partner_live_token', context: contextStr || '', voice: getVoice() })
      });
      var j3 = await rRaw.json().catch(function () { return {}; });
      if (!rRaw.ok || !j3 || !j3.data || !j3.data.interactionId || !j3.data.authToken) {
        throw new Error((j3 && j3.message) || 'Could not start Gemini Live token');
      }
      return { interactionId: j3.data.interactionId, authToken: j3.data.authToken };
    }
    throw new Error('Luna needs your Board PIN. Tap Live AI and type it.');
  }

  function touchLive() {
    clearTimeout(liveState.idleTimer);
    if (!liveState.active) return;
    liveState.idleTimer = setTimeout(function () { endLiveBecause('Luna stopped listening: nobody spoke for a minute.'); }, LIVE_IDLE_MS);
  }
  function endLiveBecause(msg) {
    var cbs = liveState.callbacks;
    if (!liveState.active) return;
    stopLiveSession();
    if (cbs && typeof cbs.onEnded === 'function') { try { cbs.onEnded(msg); } catch (e) {} }
  }

  async function startLiveSession(callbacks) {
    callbacks = callbacks || {};
    if (liveState.active || liveState.connecting) return { ok: true, alreadyActive: true };
    var doFetch = callbacks.fetchFn || (root && root.fetch);
    if (typeof doFetch !== 'function' || typeof RTCPeerConnection !== 'function') {
      var msg = 'WebRTC live voice is not available in this browser.';
      if (typeof callbacks.onError === 'function') callbacks.onError(msg);
      return { ok: false, message: msg };
    }
    if (!navigator || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      var m2 = 'Microphone permission is needed for Gemini Live voice.';
      if (typeof callbacks.onError === 'function') callbacks.onError(m2);
      return { ok: false, message: m2 };
    }

    stopTts();
    liveState.callbacks = callbacks;
    liveState.connecting = true;
    var attempt = ++liveState.attempt;
    var micStream = null;
    var cancelled = function () { return attempt !== liveState.attempt; };
    var giveUp = function () {
      if (micStream) { try { micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
      return { ok: false, cancelled: true };
    };

    try {
      var tokenInfo = await mintLiveToken(callbacks.context || '', doFetch);
      if (cancelled()) return giveUp();
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (cancelled()) return giveUp();

      var pc = new RTCPeerConnection();
      liveState.pc = pc;
      liveState.micStream = micStream;
      liveState.interactionId = tokenInfo.interactionId;
      liveState.active = true;
      liveState.connecting = false;
      liveState.muted = false;
      liveState.maxTimer = setTimeout(function () { endLiveBecause('Live talk ends after 5 minutes. Tap Live AI to talk again.'); }, LIVE_MAX_MS);
      touchLive();

      micStream.getAudioTracks().forEach(function (track) { pc.addTrack(track, micStream); });

      // Google answers on its OWN data channel, and the messages arrive as packed bytes (measured 31 Dec 2026).
      // Listen on both channels, unpack, and answer on the channel that spoke last.
      var useChannel = function (ch) {
        try { ch.binaryType = 'arraybuffer'; } catch (e) {}
        ch.onmessage = function (ev) {
          var data = readChannelMessage(ev.data);
          if (!data || cancelled()) return;
          liveState.dc = ch;
          touchLive();
          handleLiveEvent(data, callbacks, sendDcEvent);
        };
        ch.onclose = function () { if (!cancelled() && liveState.active && liveState.dc === ch) stopLiveSession(); };
      };
      var dc = pc.createDataChannel('events');
      liveState.dc = dc;
      useChannel(dc);
      dc.onopen = function () {
        if (typeof callbacks.onStatus === 'function') callbacks.onStatus('connected');
      };
      pc.ondatachannel = function (ev) { if (ev && ev.channel) useChannel(ev.channel); };

      pc.ontrack = function (ev) {
        var stream = (ev.streams && ev.streams[0]) || null;
        if (!stream) return;
        var au = document.createElement('audio');
        au.autoplay = true;
        au.playsInline = true;
        au.srcObject = stream;
        au.style.display = 'none';
        document.body.appendChild(au);
        liveState.remoteAudio = au;
        try { au.play().catch(function () {}); } catch (e) {}
        attachAudioLevelMonitor(stream, callbacks);
      };

      var offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (cancelled()) return giveUp();

      var sdpRes = await doFetch(INTERACTIONS_URL + '/' + encodeURIComponent(tokenInfo.interactionId) + ':webrtc', {
        method: 'POST',
        headers: { 'x-goog-api-key': tokenInfo.authToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ offer_sdp: offer.sdp })
      });
      if (!sdpRes.ok) throw new Error('Gemini Live WebRTC handshake failed (' + sdpRes.status + ')');
      var sdpJson = await sdpRes.json();
      if (cancelled()) return giveUp();
      var answerSdp = sdpJson && (sdpJson.answer_sdp || sdpJson.sdp);
      if (!answerSdp) throw new Error('Missing WebRTC answer SDP');
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

      if (typeof callbacks.onStatus === 'function') callbacks.onStatus('live');
      return { ok: true, interactionId: tokenInfo.interactionId };
    } catch (err) {
      if (cancelled()) return giveUp();
      giveUp();
      var errMsg = String(err && err.message || err || 'Live voice connection failed');
      stopLiveSession();
      if (typeof callbacks.onError === 'function') callbacks.onError(errMsg);
      return { ok: false, message: errMsg };
    }
  }

  function stopLiveSession() {
    var wasActive = liveState.active;
    var cbs = liveState.callbacks;
    liveState.attempt++;           // a connection that is still opening is cancelled too
    liveState.connecting = false;
    clearTimeout(liveState.maxTimer);
    clearTimeout(liveState.idleTimer);
    if (liveState.levelRaf) {
      try { cancelAnimationFrame(liveState.levelRaf); } catch (e) {}
      liveState.levelRaf = 0;
    }
    sendDcEvent({ event_type: 'interaction.complete' });
    if (liveState.dc) {
      try { liveState.dc.close(); } catch (e) {}
      liveState.dc = null;
    }
    if (liveState.micStream) {
      try { liveState.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      liveState.micStream = null;
    }
    if (liveState.pc) {
      try { liveState.pc.close(); } catch (e) {}
      liveState.pc = null;
    }
    if (liveState.remoteAudio) {
      try {
        liveState.remoteAudio.pause();
        liveState.remoteAudio.srcObject = null;
        if (liveState.remoteAudio.parentNode) liveState.remoteAudio.parentNode.removeChild(liveState.remoteAudio);
      } catch (e) {}
      liveState.remoteAudio = null;
    }
    if (liveState.actx) {
      try { liveState.actx.close(); } catch (e) {}
      liveState.actx = null;
      liveState.analyser = null;
    }
    liveState.active = false;
    liveState.muted = false;
    liveState.interactionId = '';
    transcripts = {};
    liveState.callbacks = null;
    if (wasActive && cbs && typeof cbs.onStatus === 'function') {
      try { cbs.onStatus('stopped'); } catch (e) {}
    }
    return true;
  }

  function sendLiveText(text) {
    var clean = String(text || '').trim();
    if (!clean || !liveState.active) return false;
    return sendDcEvent({
      event_type: 'input.text',
      text: clean
    });
  }

  function setMuted(on) {
    liveState.muted = !!on;
    if (liveState.micStream) {
      liveState.micStream.getAudioTracks().forEach(function (t) { t.enabled = !liveState.muted; });
    }
    return liveState.muted;
  }

  function isLiveActive() {
    return !!(liveState.active || liveState.connecting);
  }

  // Leaving or hiding the page always switches the microphone off.
  try {
    if (root && root.addEventListener) root.addEventListener('pagehide', function () { if (isLiveActive()) stopLiveSession(); });
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', function () { if (document.hidden && isLiveActive()) stopLiveSession(); });
    }
  } catch (e) {}

  function handleLiveEventForTest(evt, callbacks, sendFn) {
    var sent = [];
    var capture = function (payload) {
      sent.push(payload);
      if (typeof sendFn === 'function') sendFn(payload);
    };
    var out = handleLiveEvent(evt, callbacks || {}, capture);
    return { outcome: out, sent: sent };
  }

  return {
    speakExpressive: speakExpressive,
    stopTts: stopTts,
    hasVoiceCredentials: hasVoiceCredentials,
    canUseCloudVoice: canUseCloudVoice,
    getVoice: getVoice,
    setVoice: setVoice,
    buildTtsRequestBody: buildTtsRequestBody,
    buildLiveSessionRequest: buildLiveSessionRequest,
    startLiveSession: startLiveSession,
    stopLiveSession: stopLiveSession,
    sendLiveText: sendLiveText,
    setMuted: setMuted,
    isLiveActive: isLiveActive,
    handleLiveEventForTest: handleLiveEventForTest,
    readChannelMessage: readChannelMessage,
    DEFAULT_VOICE: DEFAULT_VOICE,
    ANIME_VOICES: ANIME_VOICES.slice(),
    STYLE_PRESETS: STYLE_PRESETS,
    LIVE_ALLOWED_TOOLS: LIVE_ALLOWED_TOOLS.slice(),
    LIVE_MAX_MS: LIVE_MAX_MS,
    LIVE_IDLE_MS: LIVE_IDLE_MS
  };
});
