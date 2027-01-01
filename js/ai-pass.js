/**
 * AI PASS & GEMINI GATEWAY.
 * Single module owning Board PIN / Gemini key storage, teacher cloud sync,
 * change notifications, status checks, Edge Function calls, and direct-device
 * Gemini calls (model fallback, cooldowns, thinkingConfig retry, thought-part
 * stripping, JSON fence stripping, and v1beta/interactions transport).
 *
 * The PIN is kept in the Supabase table teacher_ai_pass, which only the signed-in
 * teacher can read (is_teacher()). A Gemini key is never copied to the cloud
 * from here: the key belongs in the server secret GEMINI_API_KEY.
 */
(function (root) {
  'use strict';
  var PIN_KEY = 'smartboard.pin';
  var INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  var MODELS = {
    fast: ['gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'],
    deep: ['gemini-4-carbon', 'gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'],
    notebook: ['gemini-helium', 'gemini-4-neon', 'gemini-3.5-flash-lite'],
    vision: ['gemini-4-neon', 'gemini-helium', 'gemini-3.6-flash'],
    flash: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-3.5-flash'],
    tts: ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']
  };
  var running = null, doneOnce = false;
  var memory = ''; // still works when this browser cannot save (storage full or blocked)
  var listeners = [];
  var restUntil = {};
  var noThinkingModels = {};

  function looksLikeGeminiKey(k) { return /^(AIza|AQ\.)/.test(String(k || '').trim()); }
  function isGeminiKey(k) { return /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(String(k || '').trim()); }
  function localPin() {
    try { return String((root.localStorage && root.localStorage.getItem(PIN_KEY)) || '').trim(); } catch (e) { return ''; }
  }
  function pin() { return localPin() || memory; }
  function endpoint() {
    var c = root.SUPABASE_CONFIG || {};
    return c.url ? String(c.url).replace(/\/$/, '') + '/functions/v1/smartboard-ai' : '';
  }
  function mode() {
    var p = pin();
    if (isGeminiKey(p)) return 'direct';
    if (p && endpoint()) return 'edge';
    return 'none';
  }
  function clearModelCache() {
    restUntil = {};
    noThinkingModels = {};
  }
  function notify() {
    var snapshot = { pin: pin(), mode: mode() };
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snapshot); } catch (e) {}
    }
    try {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('eaa:ai-pass-changed', { detail: snapshot }));
      }
    } catch (e) {}
  }
  function keep(p) {
    var next = String(p || '').trim();
    var changed = next !== pin();
    memory = next;
    try {
      if (root.localStorage) {
        if (next) root.localStorage.setItem(PIN_KEY, next);
        else if (typeof root.localStorage.removeItem === 'function') root.localStorage.removeItem(PIN_KEY);
      }
    } catch (e) { /* the copy in memory is enough for this page */ }
    if (changed) {
      clearModelCache();
      notify();
    }
  }
  function setLocal(val) { keep(val); }
  function clear() { keep(''); }
  function onChange(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      var idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }
  function getFetch(opts) {
    if (opts && typeof opts.fetchFn === 'function') return opts.fetchFn;
    if (typeof root.fetch === 'function') return root.fetch.bind(root);
    return null;
  }
  function makeAbort(ms) {
    var AC = root.AbortController || (typeof AbortController === 'function' ? AbortController : null);
    if (!AC || !ms) return { signal: undefined, cancel: function () {}, aborted: function () { return false; } };
    var ctl = new AC();
    var tm = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms);
    return {
      signal: ctl.signal,
      cancel: function () { clearTimeout(tm); },
      aborted: function () { return !!ctl.signal.aborted; }
    };
  }
  function parseJsonResponse(r) {
    if (!r || typeof r.json !== 'function') return Promise.resolve({});
    return Promise.resolve(r.json()).catch(function () { return {}; });
  }
  function stripJsonFences(text) {
    return String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  function parseGeminiJson(text) {
    var clean = stripJsonFences(text);
    try { return JSON.parse(clean); } catch (e) {}
    var start = clean.indexOf('{');
    var end = clean.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(clean.slice(start, end + 1));
    }
    throw new Error('Invalid JSON from Gemini');
  }
  function edgeHeaders(p, extra) {
    var c = root.SUPABASE_CONFIG || {};
    var h = {};
    if (c.anonKey) h.apikey = c.anonKey;
    if (p) h['x-board-pin'] = p;
    return Object.assign(h, extra || {});
  }
  function client() {
    var A = root.AdventureSupabase;
    try { return (A && A.isConfigured && A.client) || root.supabaseClient || null; } catch (e) { return null; }
  }

  /**
   * Unified status check:
   * - direct key -> { ok: true, ready: true, mode: 'direct', error: '', left: null }
   * - empty/no URL -> { ok: false, ready: false, mode: 'none', error: 'no_pin', left: null }
   * - edge 200 -> { ok: true, ready: j.ready !== false, mode: 'edge', error: '', left: j.left || null }
   * - edge 401 -> { ok: false, ready: false, mode: 'edge', error: 'bad_pin', left: null }
   * - error/offline -> { ok: false, ready: false, mode: 'edge', error: 'offline', left: null }
   */
  async function status(opts) {
    opts = opts || {};
    var p = opts.pin != null ? String(opts.pin).trim() : pin();
    if (isGeminiKey(p)) return { ok: true, ready: true, mode: 'direct', error: '', left: null };
    var url = endpoint();
    if (!p || !url) return { ok: false, ready: false, mode: 'none', error: 'no_pin', left: null };
    var doFetch = getFetch(opts);
    if (!doFetch) return { ok: false, ready: false, mode: 'edge', error: 'offline', left: null };
    var ab = makeAbort(opts.timeoutMs || 10000);
    try {
      var r = await doFetch(url + '?action=status', { headers: edgeHeaders(p), signal: ab.signal });
      if (r.ok) {
        var j = await parseJsonResponse(r);
        var ready = j && typeof j.ready === 'boolean' ? j.ready : true;
        return {
          ok: ready,
          ready: ready,
          mode: 'edge',
          error: ready ? '' : ((j && j.error) || 'not_ready'),
          left: (j && j.left) || null
        };
      }
      if (r.status === 401) return { ok: false, ready: false, mode: 'edge', error: 'bad_pin', left: null };
      return { ok: false, ready: false, mode: 'edge', error: 'offline', left: null };
    } catch (e) {
      return { ok: false, ready: false, mode: 'edge', error: 'offline', left: null };
    } finally {
      ab.cancel();
    }
  }

  // true = the server accepts it, false = wrong PIN, null = could not ask
  async function works(p) {
    var s = await status({ pin: p });
    if (s.mode === 'none') return null;
    if (s.ready) return true;
    if (s.error === 'bad_pin') return false;
    return null;
  }

  /**
   * Call the smartboard-ai Supabase Edge Function with shared auth headers & timeout.
   */
  async function callEdge(task, payload, opts) {
    opts = opts || {};
    var p = opts.pin != null ? String(opts.pin).trim() : pin();
    var url = endpoint();
    if (!url || !p) return { ok: false, status: 0, error: 'no_pin', message: 'No Board PIN configured.', left: null };
    var doFetch = getFetch(opts);
    if (!doFetch) return { ok: false, status: 0, offline: true, message: 'Offline or network unreachable.', left: null };
    var ab = makeAbort(opts.timeoutMs || 25000);
    try {
      var body = Object.assign({ task: task }, payload || {});
      var r = await doFetch(url, {
        method: 'POST',
        signal: ab.signal,
        headers: edgeHeaders(p, { 'Content-Type': 'application/json' }),
        body: JSON.stringify(body)
      });
      var j = await parseJsonResponse(r);
      var left = (j && j.left) || null;
      if (r.ok && j && j.ok !== false && j.data !== undefined) {
        return { ok: true, status: r.status, data: j.data, model: j.model || '', left: left };
      }
      return {
        ok: false,
        status: r.status,
        error: (j && j.error) || '',
        message: (j && j.message) || ('Server error ' + r.status),
        left: left
      };
    } catch (e) {
      var timedOut = ab.aborted();
      return {
        ok: false,
        status: 0,
        offline: true,
        timedOut: timedOut,
        message: timedOut ? 'Server was too slow. Try again.' : 'Offline or network unreachable.',
        left: null
      };
    } finally {
      ab.cancel();
    }
  }

  /**
   * Direct-device Gemini generateContent call with model fallback, 429/404 cooldown,
   * automatic retry without thinkingConfig on HTTP 400, thought-part stripping,
   * and JSON fence stripping.
   */
  async function callGemini(req, opts) {
    req = req || {};
    opts = opts || {};
    var key = String(opts.key != null ? opts.key : pin()).trim();
    if (!isGeminiKey(key)) return { ok: false, status: 0, code: 'NO_KEY', message: 'No Gemini key' };
    var doFetch = getFetch(opts);
    if (!doFetch) return { ok: false, status: 0, code: 'OFFLINE', message: 'No fetch available' };

    var models = Array.isArray(req.models) && req.models.length ? req.models.slice() : MODELS.fast.slice();
    var now = Date.now();
    var open = opts.skipCooldown ? models : models.filter(function (m) { return !(restUntil[m] > now); });
    if (!open.length) open = models;

    var wantJson = req.json !== false;
    var baseGen = Object.assign({}, req.generationConfig || {});
    if (wantJson && !baseGen.responseMimeType) baseGen.responseMimeType = 'application/json';
    if (req.temperature != null && baseGen.temperature == null) baseGen.temperature = req.temperature;

    var started = Date.now();
    var budgetMs = opts.budgetMs || 0;
    var defaultTimeout = opts.timeoutMs || 25000;
    var lastErr = 'Could not reach Gemini.';
    var lastCode = '';
    var lastStatus = 0;

    for (var i = 0; i < open.length; i++) {
      var model = open[i];
      var waitMs = defaultTimeout;
      if (budgetMs) {
        var left = budgetMs - (Date.now() - started);
        if (left < 1500) break;
        waitMs = opts.perModelTimeoutMs ? Math.min(left, opts.perModelTimeoutMs) : left;
      }

      var baseThinking = req.thinkingConfig !== undefined ? req.thinkingConfig : baseGen.thinkingConfig;
      var sendOnce = async function (useThinking) {
        var genCfg = Object.assign({}, baseGen);
        if (useThinking && baseThinking && !noThinkingModels[model]) {
          genCfg.thinkingConfig = baseThinking;
        } else {
          delete genCfg.thinkingConfig;
        }
        var bodyObj = { contents: [{ role: 'user', parts: req.parts || [] }] };
        if (req.systemInstruction) {
          bodyObj.systemInstruction = typeof req.systemInstruction === 'string'
            ? { parts: [{ text: req.systemInstruction }] }
            : req.systemInstruction;
        }
        if (Object.keys(genCfg).length) bodyObj.generationConfig = genCfg;
        var ab = makeAbort(waitMs);
        try {
          var r = await doFetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
            method: 'POST',
            signal: ab.signal,
            headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyObj)
          });
          return { r: r, aborted: false, sentThinking: !!genCfg.thinkingConfig };
        } catch (e) {
          return { err: e, aborted: ab.aborted(), sentThinking: !!genCfg.thinkingConfig };
        } finally {
          ab.cancel();
        }
      };

      var attempt = await sendOnce(true);
      if (attempt.r && attempt.r.status === 400 && attempt.sentThinking && !noThinkingModels[model]) {
        noThinkingModels[model] = true;
        attempt = await sendOnce(false);
      }

      if (attempt.err) {
        lastErr = attempt.aborted ? 'Gemini was too slow. Try again.' : String((attempt.err && attempt.err.message) || attempt.err);
        lastCode = attempt.aborted ? 'TIMEOUT' : 'NETWORK';
        continue;
      }

      var r = attempt.r;
      lastStatus = r.status;
      if (!r.ok) {
        if (r.status === 401 || r.status === 403) {
          return { ok: false, status: r.status, code: 'BAD_KEY', message: 'Gemini status ' + r.status };
        }
        if (r.status === 404) {
          restUntil[model] = Date.now() + 3600000;
          lastErr = 'Gemini ' + model + ' (404)';
          continue;
        }
        if (r.status === 429) {
          restUntil[model] = Date.now() + 3600000;
          lastCode = 'RATE_LIMIT';
          lastErr = 'Gemini has no free answers left right now. Try again later.';
          continue;
        }
        if (r.status === 400 || r.status === 500 || r.status === 503) {
          lastErr = 'Gemini ' + model + ' (' + r.status + ')';
          continue;
        }
        return { ok: false, status: r.status, code: 'HTTP_ERROR', message: 'Gemini status ' + r.status };
      }

      var j = await parseJsonResponse(r);
      var parts = (((j && j.candidates && j.candidates[0] && j.candidates[0].content) || {}).parts) || [];
      var text = parts.filter(function (p) { return p && typeof p.text === 'string' && !p.thought; })
        .map(function (p) { return p.text; }).join('').trim();

      if (!wantJson) {
        return { ok: true, status: r.status, text: text, data: text, model: model };
      }
      try {
        var parsed = parseGeminiJson(text);
        return { ok: true, status: r.status, text: text, data: parsed, model: model };
      } catch (pe) {
        if (req.rawFallback) {
          return { ok: true, status: r.status, text: text, data: null, model: model };
        }
        lastErr = String((pe && pe.message) || pe);
        lastCode = 'BAD_JSON';
      }
    }

    return { ok: false, status: lastStatus, code: lastCode || 'UNAVAILABLE', message: lastErr };
  }

  /**
   * Direct-device Gemini v1beta/interactions POST call (for TTS & Live Voice tokens).
   */
  async function callInteractions(pathSuffix, body, opts) {
    opts = opts || {};
    var key = String(opts.key != null ? opts.key : pin()).trim();
    var doFetch = getFetch(opts);
    if (!doFetch || !isGeminiKey(key)) return { ok: false, status: 0, json: null, timedOut: false };
    var ab = makeAbort(opts.timeoutMs || 15000);
    try {
      var r = await doFetch(INTERACTIONS_URL + (pathSuffix || ''), {
        method: 'POST',
        signal: ab.signal,
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
      });
      var j = r.ok ? await parseJsonResponse(r) : null;
      return { ok: !!r.ok, status: r.status, json: j, timedOut: false };
    } catch (e) {
      return { ok: false, status: 0, json: null, timedOut: ab.aborted() };
    } finally {
      ab.cancel();
    }
  }

  async function run() {
    var db = client();
    if (!db) return 'no-client';
    var mine = pin();
    if (looksLikeGeminiKey(mine)) return 'own-key'; // this device uses its own key: leave it alone
    var res = await db.from('teacher_ai_pass').select('pin').eq('id', 1).maybeSingle();
    if (!res || res.error) return 'not-ready';
    var cloud = String((res.data && res.data.pin) || '').trim();
    if (cloud && cloud === mine) return 'same';
    if (mine) {
      var ok = await works(mine);
      if (ok === true) {
        var up = await db.from('teacher_ai_pass').upsert({ id: 1, pin: mine }, { onConflict: 'id' });
        return up && up.error ? 'not-saved' : 'saved';
      }
      if (ok === null || !cloud) return 'kept';
    }
    if (!cloud) return 'none';
    keep(cloud);
    return 'filled';
  }

  /** For the phone page, which has no sign-in of its own: read the PIN and ask Phone-Board Link to sync the pair number. */
  async function fromAccount() {
    var c = root.SUPABASE_CONFIG || {}, token = '';
    [root.localStorage, root.sessionStorage].forEach(function (s) {
      try {
        for (var i = 0; i < s.length; i++) {
          if (!/^sb-.*-auth-token$/.test(s.key(i) || '')) continue;
          var j = JSON.parse(s.getItem(s.key(i)));
          if (j && j.access_token && j.expires_at * 1000 > Date.now() + 20000) token = j.access_token;
        }
      } catch (e) {}
    });
    if (!token || !c.url) return false;
    try {
      var url = c.url.replace(/\/$/, '') + '/rest/v1/teacher_ai_pass?id=eq.1&select=pin';
      var head = { apikey: c.anonKey || '', Authorization: 'Bearer ' + token };
      var r = await root.fetch(url, { headers: head });
      var row = r.ok ? (await r.json())[0] : null;
      if (!row) return false;
      if (row.pin && !looksLikeGeminiKey(pin())) keep(row.pin);
      if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.syncRoomFromAccount === 'function') {
        await root.EAAPartnerBridge.syncRoomFromAccount();
      }
      return true;
    } catch (e) { return false; }
  }

  function sync() {
    if (!running) running = run().catch(function () { return 'failed'; }).then(async function (r) {
      try {
        if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.syncRoom === 'function') {
          await root.EAAPartnerBridge.syncRoom();
        }
      } catch (e) { /* pairing by number still works */ }
      running = null;
      // The phone page sends the teacher here only to sign in, so go back to it
      if (root.location && root.location.hash === '#remote') root.location.replace('partner/index.html');
      return r;
    });
    return running;
  }

  root.addEventListener('eaa:teacher-unlocked', function (ev) {
    if (ev && ev.detail && ev.detail.offline) return;
    if (doneOnce) return;
    doneOnce = true;
    sync();
  });

  // The platform may already be open before this file has loaded
  if (root.__eaa_auth_unlocked === true && root.__eaa_offline_emergency !== true) { doneOnce = true; sync(); }

  /** Check a typed PIN with the server, keep it here, and save it for the other devices when the teacher is signed in. */
  async function use(typed) {
    var p = String(typed || '').trim();
    if (!p) return { ok: false, message: 'Type your Board PIN first.' };
    if (looksLikeGeminiKey(p)) return { ok: false, message: 'That is the long Google key. Type your short Board PIN.' };
    var ok = await works(p);
    if (ok === false) return { ok: false, message: 'That is not the right PIN. Try again.' };
    if (ok === null) return { ok: false, message: 'No answer from the server. Wait a minute and try again.' };
    keep(p);
    return { ok: true, saving: sync() }; // saving for the other devices goes on in the background
  }

  /** A small box for the PIN, so the teacher never has to leave the page. Gives true when the PIN works. */
  function ask() {
    var doc = root.document;
    return new Promise(function (resolve) {
      var old = doc.getElementById('eaaPinBox');
      if (old) { old.remove(); }
      var d = doc.createElement('div'), busy = false;
      d.id = 'eaaPinBox';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-label', 'Type your Board PIN');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(20,30,34,.6);font-family:Nunito,system-ui,sans-serif;color:#3B2A1A';
      var bs = 'min-height:58px;border-radius:18px;border:0;background:#FFFDF7;box-shadow:0 4px 0 #D9C7A2;color:#3B2A1A;font:800 22px Nunito,system-ui,sans-serif;cursor:pointer';
      d.innerHTML = '<form style="width:min(420px,94vw);max-height:96vh;overflow:auto;box-sizing:border-box;background:#FAF6EE;border-radius:28px;padding:22px;text-align:center">' +
        '<div style="font-size:26px;font-weight:800">Type your Board PIN</div>' +
        '<div style="font-size:17px;font-weight:700;margin:4px 0 12px">Not the long Google key. You do this once.</div>' +
        '<input type="password" autocomplete="off" aria-label="Board PIN" style="width:100%;box-sizing:border-box;height:58px;border-radius:16px;border:2px solid #C99A3B;background:#fff;color:#3B2A1A;text-align:center;font:800 26px Nunito,system-ui,sans-serif">' +
        '<div data-msg role="status" style="min-height:26px;margin:8px 0;font-size:17px;font-weight:800;color:#A63C24"></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Delete', '0', 'Close'].map(function (k) {
          return '<button type="button" data-k="' + k + '" style="' + bs + (k.length > 1 ? ';font-size:18px' : '') + '">' + k + '</button>';
        }).join('') + '</div>' +
        '<button type="submit" style="' + bs + ';width:100%;margin-top:14px;background:#1F8A8A;color:#fff;box-shadow:0 4px 0 #0F5257">Connect</button></form>';
      var input = d.querySelector('input'), msg = d.querySelector('[data-msg]');
      var done = function (v) { d.remove(); resolve(v); };
      d.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-k]');
        if (!b) return;
        var k = b.getAttribute('data-k');
        if (k === 'Close') return done(false);
        if (busy) return;
        input.value = k === 'Delete' ? input.value.slice(0, -1) : input.value + k;
      });
      // Typing here must not move slides or wake Luna's shortcuts
      d.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') done(false); });
      d.querySelector('form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (busy) return;
        busy = true;
        msg.style.color = '#0F5257';
        msg.textContent = 'Checking\u2026';
        var r = await use(input.value);
        busy = false;
        if (r.ok) return done(true);
        msg.style.color = '#A63C24';
        msg.textContent = r.message;
        input.value = '';
        input.focus();
      });
      doc.body.appendChild(d);
      input.focus();
    });
  }

  root.EAAAiPass = {
    sync: sync,
    pin: pin,
    isGeminiKey: isGeminiKey,
    mode: mode,
    endpoint: endpoint,
    setLocal: setLocal,
    clear: clear,
    onChange: onChange,
    status: status,
    callEdge: callEdge,
    callGemini: callGemini,
    callInteractions: callInteractions,
    clearModelCache: clearModelCache,
    MODELS: MODELS,
    use: use,
    ask: ask,
    fromAccount: fromAccount
  };
})(window);
