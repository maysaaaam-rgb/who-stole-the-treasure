/**
 * AI PIN AFTER SIGN-IN.
 * The teacher types the Board PIN once, on one device. After that, every device that signs in to the platform
 * gets it by itself, so the Smart Board AI, Luna and the phone helper are ready without typing.
 * The PIN is kept in the Supabase table teacher_ai_pass, which only the signed-in teacher can read (is_teacher()).
 * A Gemini key is never copied to the cloud from here: the key belongs in the server secret GEMINI_API_KEY.
 */
(function (root) {
  'use strict';
  var PIN_KEY = 'smartboard.pin';
  var running = null, doneOnce = false;
  var memory = ''; // still works when this browser cannot save (storage full or blocked)

  function isGeminiKey(k) { return /^(AIza|AQ\.)/.test(String(k || '').trim()); }
  function localPin() { try { return (root.localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) { return ''; } }
  function pin() { return localPin() || memory; }
  function keep(p) {
    memory = p;
    try { root.localStorage.setItem(PIN_KEY, p); } catch (e) { /* the copy in memory is enough for this page */ }
  }
  function client() {
    var A = root.AdventureSupabase;
    try { return (A && A.isConfigured && A.client) || root.supabaseClient || null; } catch (e) { return null; }
  }

  // true = the server accepts it, false = wrong PIN, null = could not ask
  async function works(pin) {
    var c = root.SUPABASE_CONFIG || {};
    if (!c.url || !pin) return null;
    try {
      var h = { 'x-board-pin': pin };
      if (c.anonKey) h.apikey = c.anonKey;
      var r = await root.fetch(c.url.replace(/\/$/, '') + '/functions/v1/smartboard-ai?action=status', { headers: h });
      return r.ok ? true : r.status === 401 ? false : null;
    } catch (e) { return null; }
  }

  async function run() {
    var db = client();
    if (!db) return 'no-client';
    var mine = pin();
    if (isGeminiKey(mine)) return 'own-key'; // this device uses its own key: leave it alone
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

  /* The phone and the board pair by themselves: the pair number lives in the same teacher-only row.
     The first device that signs in makes the number, every other device copies it. */
  var NEW_ROOM = 'eaa.partner.room.new';
  async function syncRoom() {
    var db = client(), B = root.EAAPartnerBridge;
    if (!db || !B || !B.setRoomCode) return;
    var read = async function () {
      var r = await db.from('teacher_ai_pass').select('room').eq('id', 1).maybeSingle();
      return r && !r.error ? r.data : null;
    };
    var row = await read();
    if (!row) return;
    var cloud = String(row.room || ''), mine = B.getRoomCode(), fresh = false;
    try { fresh = root.localStorage.getItem(NEW_ROOM) === '1'; } catch (e) {}
    if (cloud && !(fresh && mine)) { if (cloud !== mine) B.setRoomCode(cloud); return; }
    if (!mine) mine = B.newRoomCode();
    var q = db.from('teacher_ai_pass').update({ room: mine }).eq('id', 1);
    var up = await (cloud ? q : q.is('room', null));
    if (up && up.error) return;
    try { root.localStorage.removeItem(NEW_ROOM); } catch (e) {}
    row = await read();
    if (row && row.room && row.room !== mine) B.setRoomCode(row.room);
  }

  /** For the phone page, which has no sign-in of its own: read the PIN and the pair number with the sign-in this phone already has. */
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
      var url = c.url.replace(/\/$/, '') + '/rest/v1/teacher_ai_pass?id=eq.1', head = { apikey: c.anonKey || '', Authorization: 'Bearer ' + token };
      var read = async function () { var r = await root.fetch(url + '&select=pin,room', { headers: head }); return r.ok ? (await r.json())[0] : null; };
      var row = await read(), P = root.EAAPartnerBridge;
      if (row && !row.room && P) { // the first device makes the number, only while there is none
        await root.fetch(url + '&room=is.null', { method: 'PATCH', headers: Object.assign({ 'Content-Type': 'application/json' }, head), body: JSON.stringify({ room: P.getRoomCode() || P.newRoomCode() }) });
        row = await read();
      }
      if (!row) return false;
      if (row.pin && !isGeminiKey(pin())) keep(row.pin);
      var B = root.EAAPartnerBridge, fresh = false;
      try { fresh = root.localStorage.getItem(NEW_ROOM) === '1'; } catch (e) {}
      if (row.room && B && !fresh && B.getRoomCode() !== row.room) B.setRoomCode(row.room);
      return true;
    } catch (e) { return false; }
  }

  function sync() {
    if (!running) running = run().catch(function () { return 'failed'; }).then(async function (r) {
      try { await syncRoom(); } catch (e) { /* pairing by number still works */ }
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
    if (isGeminiKey(p)) return { ok: false, message: 'That is the long Google key. Type your short Board PIN.' };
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

  root.EAAAiPass = { sync: sync, pin: pin, use: use, ask: ask, fromAccount: fromAccount };
})(window);
