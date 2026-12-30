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

  function isGeminiKey(k) { return /^(AIza|AQ\.)/.test(String(k || '').trim()); }
  function localPin() { try { return (root.localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) { return ''; } }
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
    var mine = localPin();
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
    try { root.localStorage.setItem(PIN_KEY, cloud); } catch (e) { return 'kept'; }
    return 'filled';
  }

  function sync() {
    if (!running) running = run().catch(function () { return 'failed'; }).then(function (r) { running = null; return r; });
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

  root.EAAAiPass = { sync: sync };
})(window);
