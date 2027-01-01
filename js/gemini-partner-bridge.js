/* ==========================================================================
   Gemini Partner Bridge — Phone <-> Smartboard Link Module
   Single owner of:
     1) 10-digit room pairing, rotation & cloud sync (teacher_ai_pass.room)
     2) Transport (Supabase Realtime Broadcast + same-device BroadcastChannel,
        or an injected transport adapter for tests)
     3) Settled request-ack correlation (`request`, `ping`) with lock,
        unpaired, deduplication, and timeout outcomes
     4) Board command handler seam + Luna dispatch table & overlays
   ========================================================================== */
(function (root) {
  'use strict';

  var ROOM_KEY_LS = 'eaa_partner_room_v1';
  var PENDING_ROTATE_LS = 'eaa_partner_room_pending_v1';
  var TEAM_META = {
    pink:   { name: 'Pink · Emberwing',    col: '#ff5fa2', ink: '#ffffff', idx: 0 },
    blue:   { name: 'Blue · Aquafind',     col: '#4f9dff', ink: '#ffffff', idx: 1 },
    yellow: { name: 'Yellow · Sparktail',  col: '#ffb320', ink: '#3b2400', idx: 2 },
    green:  { name: 'Green · Florasprout', col: '#2fc58a', ink: '#ffffff', idx: 3 }
  };

  var sbClient = null;
  var sbChannel = null;
  var bc = null;
  var customTransport = null;
  var currentRoom = '';
  var receiverMode = false;
  var seenIds = {};
  var pendingRequests = {};
  var pingSeq = 0;
  var timerInt = 0;
  var timerLeft = 0;
  var beamHideTimer = 0;
  var actx = null;
  var roomListeners = [];
  var ackHandler = null;
  var commandHandler = null;
  var memoryRoom = ''; // when the browser cannot save
  var pendingRotate = false;
  var syncedOnce = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* The pair code is the only key to the board. The channel is public, so there is NO shared default room:
     without a 10-digit code nothing goes over the internet, only between tabs of the same computer. (31 Dec 2026) */
  function cleanCode(code) {
    var c = String(code || '').replace(/\D/g, '');
    return c.length === 10 ? c : '';
  }

  function getRoomCode() {
    try { return cleanCode(root.localStorage.getItem(ROOM_KEY_LS)) || memoryRoom; } catch (e) { return memoryRoom; }
  }

  function isPaired() { return !!getRoomCode(); }

  function getRoomId() {
    var code = getRoomCode();
    return code ? 'p' + code : 'local';
  }

  function notifyRoomChange(code) {
    for (var i = 0; i < roomListeners.length; i++) {
      try { roomListeners[i](code); } catch (e) {}
    }
  }

  function onRoomChange(fn) {
    if (typeof fn !== 'function') return function () {};
    roomListeners.push(fn);
    return function () {
      var idx = roomListeners.indexOf(fn);
      if (idx !== -1) roomListeners.splice(idx, 1);
    };
  }

  function hasPendingRotate() {
    if (pendingRotate) return true;
    try { return root.localStorage.getItem(PENDING_ROTATE_LS) === '1'; } catch (e) { return false; }
  }

  function setPendingRotate(on) {
    pendingRotate = !!on;
    try {
      if (on) root.localStorage.setItem(PENDING_ROTATE_LS, '1');
      else root.localStorage.removeItem(PENDING_ROTATE_LS);
    } catch (e) {}
  }

  function setRoomCode(code) {
    var prev = getRoomCode();
    var clean = cleanCode(code);
    memoryRoom = clean;
    try {
      if (clean) root.localStorage.setItem(ROOM_KEY_LS, clean);
      else root.localStorage.removeItem(ROOM_KEY_LS);
    } catch (e) {}
    connect(receiverMode);
    if (clean !== prev) notifyRoomChange(clean);
    return clean;
  }

  function newRoomCode() {
    var out = '', buf = new Uint8Array(1);
    while (out.length < 10) {
      root.crypto.getRandomValues(buf);
      if (buf[0] < 250) out += buf[0] % 10;
    }
    return setRoomCode(out);
  }

  function rotateRoomCode() {
    setPendingRotate(true);
    return newRoomCode();
  }

  function getAuthClient() {
    var A = root.AdventureSupabase;
    try { return (A && A.isConfigured && A.client) || root.supabaseClient || null; } catch (e) { return null; }
  }

  function defaultRoomStore() {
    var db = getAuthClient();
    if (!db || typeof db.from !== 'function') return null;
    return {
      read: async function () {
        var r = await db.from('teacher_ai_pass').select('room').eq('id', 1).maybeSingle();
        return r && !r.error && r.data ? String(r.data.room || '') : null;
      },
      write: async function (code, onlyIfNull) {
        var q = db.from('teacher_ai_pass').update({ room: code }).eq('id', 1);
        var up = await (onlyIfNull && typeof q.is === 'function' ? q.is('room', null) : q);
        return !(up && up.error);
      }
    };
  }

  async function syncRoom(opts) {
    var store = (opts && opts.roomStore) || defaultRoomStore();
    if (!store) return getRoomCode();
    var cloud = await store.read();
    if (cloud === null || cloud === undefined) return getRoomCode();
    cloud = cleanCode(cloud);
    var mine = getRoomCode();
    var fresh = hasPendingRotate();
    if (cloud && !(fresh && mine)) {
      if (cloud !== mine) setRoomCode(cloud);
      return getRoomCode();
    }
    if (!mine) mine = newRoomCode();
    var wrote = await store.write(mine, !cloud);
    if (!wrote) return getRoomCode();
    setPendingRotate(false);
    var after = cleanCode(await store.read());
    if (after && after !== mine) setRoomCode(after);
    return getRoomCode();
  }

  function findAccountToken() {
    var token = '';
    var storages = [root.localStorage, root.sessionStorage];
    for (var si = 0; si < storages.length; si++) {
      var s = storages[si];
      if (!s) continue;
      try {
        for (var i = 0; i < s.length; i++) {
          var k = s.key(i) || '';
          if (!/^sb-.*-auth-token$/.test(k)) continue;
          var j = JSON.parse(s.getItem(k));
          if (j && j.access_token && j.expires_at * 1000 > Date.now() + 20000) token = j.access_token;
        }
      } catch (e) {}
    }
    return token;
  }

  async function syncRoomFromAccount(opts) {
    var c = root.SUPABASE_CONFIG || {};
    var token = findAccountToken();
    var doFetch = (opts && typeof opts.fetchFn === 'function') ? opts.fetchFn : root.fetch;
    if (!token || !c.url || typeof doFetch !== 'function') return false;
    try {
      var url = String(c.url).replace(/\/$/, '') + '/rest/v1/teacher_ai_pass?id=eq.1';
      var head = { apikey: c.anonKey || '', Authorization: 'Bearer ' + token };
      var readRow = async function () {
        var r = await doFetch(url + '&select=room', { headers: head });
        if (!r.ok) return null;
        var arr = await r.json();
        return Array.isArray(arr) ? arr[0] : null;
      };
      var row = await readRow();
      if (!row) return false;
      var cloud = cleanCode(row.room);
      var mine = getRoomCode();
      var fresh = hasPendingRotate();
      if (!cloud) {
        var initial = mine || newRoomCode();
        await doFetch(url + '&room=is.null', {
          method: 'PATCH',
          headers: Object.assign({ 'Content-Type': 'application/json' }, head),
          body: JSON.stringify({ room: initial })
        });
        setPendingRotate(false);
        row = await readRow();
        cloud = row ? cleanCode(row.room) : '';
      } else if (fresh && mine && mine !== cloud) {
        await doFetch(url, {
          method: 'PATCH',
          headers: Object.assign({ 'Content-Type': 'application/json' }, head),
          body: JSON.stringify({ room: mine })
        });
        setPendingRotate(false);
        row = await readRow();
        cloud = row ? cleanCode(row.room) : mine;
      }
      if (cloud && cloud !== getRoomCode()) setRoomCode(cloud);
      return true;
    } catch (e) {
      return false;
    }
  }

  function isLocked() {
    try {
      return root.__eaa_auth_unlocked === false || document.documentElement.classList.contains('platform-locked');
    } catch (e) { return false; }
  }

  /* Lesson pages do not carry the Supabase library: fetch it only when this board is paired with a phone. */
  var libAsked = false;
  function loadLibThenConnect() {
    if (libAsked || (root.supabase && root.supabase.createClient) || !root.SUPABASE_CONFIG || !document.createElement) return;
    libAsked = true;
    var sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    sc.onload = function () { currentRoom = ''; connect(receiverMode); };
    sc.onerror = function () { libAsked = false; };
    document.head.appendChild(sc);
  }

  function getSupabaseClient() {
    if (sbClient) return sbClient;
    if (root.supabaseClient) { sbClient = root.supabaseClient; return sbClient; }
    if (root.eaaSupabase) { sbClient = root.eaaSupabase; return sbClient; }
    var cfg = root.SUPABASE_CONFIG;
    if (cfg && cfg.url && cfg.anonKey && root.supabase && typeof root.supabase.createClient === 'function') {
      try {
        sbClient = root.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: false } });
        return sbClient;
      } catch (e) {}
    }
    return null;
  }

  /* ---- Polyphonic Harmonic Classroom Audio Fallback (Zero Harsh Buzzers) ---- */
  function playHarmonic(kind) {
    try {
      if (root.ClassroomSounds && typeof root.ClassroomSounds.play === 'function') {
        root.ClassroomSounds.play(kind);
        return;
      }
    } catch (e) {}
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume().catch(function () {});
      var now = actx.currentTime;
      var notes = kind === 'fanfare'
        ? [[523.25, 0, .14], [659.25, .11, .14], [783.99, .22, .16], [1046.5, .34, .42]]
        : kind === 'applause'
          ? [[587.33, 0, .12], [739.99, .08, .12], [880.0, .16, .28]]
          : [[880.0, 0, .18], [1318.5, .04, .34]]; // warm classroom bell
      notes.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bell' ? 'sine' : 'triangle';
        o.frequency.setValueAtTime(n[0], now + n[1]);
        g.gain.setValueAtTime(0.001, now + n[1]);
        g.gain.exponentialRampToValueAtTime(0.14, now + n[1] + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, now + n[1] + n[2]);
        o.connect(g); g.connect(actx.destination);
        o.start(now + n[1]); o.stop(now + n[1] + n[2] + 0.03);
      });
    } catch (e) {}
  }

  /* ---- Smartboard Receiver Styles (Injected Lazily Once) ---- */
  function ensureReceiverStyles() {
    if (document.getElementById('eaaPartnerBridgeCss')) return;
    var st = document.createElement('style');
    st.id = 'eaaPartnerBridgeCss';
    st.textContent = [
      '#eaaPartnerBeam{position:fixed;left:50%;top:74px;transform:translateX(-50%) translateY(-16px);z-index:99990;width:min(680px,calc(100vw - 28px));background:#FAF6EE;border:3px solid #1F8A8A;border-bottom:8px solid #0F5257;border-radius:24px;padding:16px 20px;box-shadow:0 18px 42px rgba(20,14,8,.28);font-family:"Nunito","Segoe UI",system-ui,sans-serif;color:#3B2A1A;opacity:0;pointer-events:none;transition:transform .24s cubic-bezier(.175,.885,.32,1.275),opacity .2s ease}',
      '#eaaPartnerBeam.on{opacity:1;transform:translateX(-50%) translateY(0);pointer-events:auto}',
      '#eaaPartnerBeam .epb-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}',
      '#eaaPartnerBeam .epb-tag{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;background:#E5F5F5;color:#0F5257;font-size:.82rem;font-weight:900;text-transform:uppercase;letter-spacing:.04em}',
      '#eaaPartnerBeam .epb-x{border:2px solid #E4D6BA;background:#FFF;color:#3B2A1A;width:34px;height:34px;border-radius:50%;font-weight:900;cursor:pointer}',
      '#eaaPartnerBeam .epb-title{font-size:clamp(1.25rem,2vw,1.7rem);font-weight:900;line-height:1.2;margin:0 0 6px}',
      '#eaaPartnerBeam .epb-body{font-size:clamp(1rem,1.35vw,1.22rem);font-weight:700;line-height:1.4;color:#5B432C}',
      '#eaaPartnerBeam .epb-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
      '#eaaPartnerBeam .epb-btn{min-height:44px;padding:8px 16px;border-radius:14px;border:2px solid #167272;border-bottom:5px solid #0F5257;background:#1F8A8A;color:#fff;font-weight:900;font-size:.95rem;cursor:pointer}',
      '#eaaPartnerBeam .epb-btn.ghost{background:#F4ECDC;border-color:#D4BF96;border-bottom-color:#B89F72;color:#3B2A1A}',
      '#eaaPartnerTimer{position:fixed;right:18px;top:74px;z-index:99985;display:none;align-items:center;gap:10px;background:#FAF6EE;border:3px solid #F4B860;border-bottom:7px solid #B87B1E;border-radius:999px;padding:8px 16px;box-shadow:0 12px 28px rgba(20,14,8,.22);font-family:"Nunito","Segoe UI",system-ui,sans-serif;color:#3B2A1A}',
      '#eaaPartnerTimer.on{display:inline-flex}',
      '#eaaPartnerTimer .ept-num{font-size:1.5rem;font-weight:900;font-variant-numeric:tabular-nums;min-width:4.5ch;text-align:center}',
      '#eaaPartnerTimer button{border:1.5px solid #D4BF96;background:#fff;border-radius:999px;padding:4px 10px;font-weight:800;cursor:pointer;color:#3B2A1A}'
    ].join('');
    document.head.appendChild(st);
  }

  function showBeamOverlay(opts) {
    ensureReceiverStyles();
    var el = document.getElementById('eaaPartnerBeam');
    if (!el) {
      el = document.createElement('div');
      el.id = 'eaaPartnerBeam';
      document.body.appendChild(el);
    }
    var actsHtml = '';
    if (opts.confirmLabel) {
      actsHtml = '<div class="epb-acts"><button type="button" class="epb-btn" id="epbConfirmBtn">' + esc(opts.confirmLabel) + '</button><button type="button" class="epb-btn ghost" id="epbCancelBtn">Dismiss</button></div>';
    }
    el.innerHTML =
      '<div class="epb-top"><span class="epb-tag">' + esc(opts.tag || 'Gemini Partner') + '</span><button type="button" class="epb-x" id="epbCloseBtn" aria-label="Close">✕</button></div>' +
      '<div class="epb-title">' + esc(opts.title || '') + '</div>' +
      (opts.body ? '<div class="epb-body">' + esc(opts.body) + '</div>' : '') +
      actsHtml;
    el.classList.add('on');
    clearTimeout(beamHideTimer);
    var closeFn = function () { el.classList.remove('on'); };
    var xb = document.getElementById('epbCloseBtn');
    if (xb) xb.onclick = closeFn;
    var cb = document.getElementById('epbCancelBtn');
    if (cb) cb.onclick = closeFn;
    var okb = document.getElementById('epbConfirmBtn');
    if (okb && opts.onConfirm) {
      okb.onclick = function () {
        opts.onConfirm();
        closeFn();
      };
    }
    if (!opts.sticky) {
      beamHideTimer = setTimeout(closeFn, opts.duration || 12000);
    }
  }

  function isLunaAwake() {
    try {
      return !!(root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.getState === 'function'
        && !root.EAAPartnerBuddy.getState().sleeping
        && document.getElementById('eaaLunaWrap'));
    } catch (e) { return false; }
  }

  function startBoardTimer(seconds, label) {
    ensureReceiverStyles();
    var sec = Math.max(5, Math.min(1800, Number(seconds) || 60));
    timerLeft = sec;
    var el = document.getElementById('eaaPartnerTimer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'eaaPartnerTimer';
      el.innerHTML = '<span style="font-weight:900;color:#0F5257">⏱</span><span class="ept-num" id="eptNum">01:00</span><button type="button" id="eptStop">Stop</button>';
      document.body.appendChild(el);
      document.getElementById('eptStop').onclick = function () {
        clearInterval(timerInt);
        el.classList.remove('on');
      };
    }
    var fmt = function (s) {
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    };
    document.getElementById('eptNum').textContent = fmt(timerLeft);
    el.classList.add('on');
    try {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.onTimerSet === 'function') {
        root.EAALunaBrain.onTimerSet(sec, label || 'Timer', el);
      } else if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.checkTimer === 'function') {
        root.EAAPartnerBuddy.checkTimer(sec, 'start', el);
      }
    } catch (e) {}
    clearInterval(timerInt);
    timerInt = setInterval(function () {
      timerLeft = Math.max(0, timerLeft - 1);
      document.getElementById('eptNum').textContent = fmt(timerLeft);
      if (timerLeft <= 0) {
        clearInterval(timerInt);
        playHarmonic('bell');
        if (!isLunaAwake()) {
          showBeamOverlay({ tag: 'Timer Done', title: 'Time is up!', body: 'Hands up and eyes on the board!', duration: 5000 });
        }
        try {
          if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.checkTimer === 'function') {
            root.EAAPartnerBuddy.checkTimer(0, 'done', el);
          }
        } catch (e) {}
        setTimeout(function () { el.classList.remove('on'); }, 3500);
      }
    }, 1000);
  }

  function hasScoreboard(tm) { return !!document.querySelector('[data-sb-team="' + tm.idx + '"]'); }

  /* Team points on the Smart Board strip. These are board points, not the pupils' saved XP. */
  function applyTeamPoints(teamKey, pts, reason) {
    var key = TEAM_META[String(teamKey || '').toLowerCase()] ? String(teamKey).toLowerCase() : 'blue';
    var tm = TEAM_META[key];
    var pill = document.querySelector('[data-sb-team="' + tm.idx + '"]');
    if (!pill) return false;
    for (var i = 0; i < Math.round(pts / 5); i++) pill.click();
    playHarmonic('fanfare');
    try {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.notifyEvent === 'function') {
        root.EAALunaBrain.notifyEvent('xp_awarded', { team: key, amount: pts, reason: reason || 'Gemini Partner Remote' });
      }
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.celebrateTeam === 'function') {
        root.EAAPartnerBuddy.celebrateTeam(key, pts, pill);
      }
    } catch (e) {}
    if (!isLunaAwake()) {
      showBeamOverlay({ tag: 'Team points', title: tm.name + '  +' + pts, body: reason || 'Great English teamwork!', duration: 6000 });
    }
    return true;
  }

  /* ---- Settled Request-Ack Protocol ---- */
  function sendAck(msg, ok, note, extra) {
    var a = {
      type: 'ack',
      re: msg.msgId || msg.id,
      ok: !!ok,
      note: String(note || '').slice(0, 140),
      locked: !!(extra && extra.locked)
    };
    if (customTransport && typeof customTransport.send === 'function') {
      try { customTransport.send('ack', a); } catch (e) {}
      return;
    }
    if (bc) { try { bc.postMessage(a); } catch (e) {} }
    if (sbChannel) { try { sbChannel.send({ type: 'broadcast', event: 'ack', payload: a }); } catch (e) {} }
  }

  function handleAck(a) {
    if (receiverMode || !a || a.type !== 'ack' || !a.re) return;
    var pending = pendingRequests[a.re];
    if (pending) {
      clearTimeout(pending.timer);
      delete pendingRequests[a.re];
      pending.resolve({
        ok: !!a.ok,
        note: String(a.note || ''),
        locked: !!(a.locked || /locked/i.test(String(a.note || ''))),
        timedOut: false,
        unpaired: false,
        msgId: a.re
      });
    }
    if (typeof ackHandler === 'function') { try { ackHandler(a); } catch (e) {} }
  }

  function onAck(fn) { ackHandler = fn; }

  function setCommandHandler(fn) {
    commandHandler = typeof fn === 'function' ? fn : null;
  }

  var VOICE_LABELS = {
    write_board: 'Written on the board', draw_board: 'Drawing sent to the board', open_tool: 'Tool opened',
    open_view: 'Page opened', switch_class: 'Class changed', set_timer: 'Timer started', pick_pupil: 'Luna is picking',
    high_five: 'High-Five ready', look_board: 'Luna is looking at the board', celebrate_team: 'Luna cheered. No points were given',
    fast_finisher: 'Fast finisher is on the board', exit_wrap: 'Exit sentence is on the board', quiet_check: 'Quiet check started',
    focus_mode: 'Focus mode changed', restless_reset: 'Class reset started', stuck_sentence: 'Sentence help is on the board',
    class_memory: 'Last lesson words are on the board'
  };

  function voiceNote(res) {
    var done = (res && Array.isArray(res.executed)) ? res.executed : [];
    var acts = (res && Array.isArray(res.actions)) ? res.actions : [];
    var names = done.map(function (d, i) {
      var tool = d && d.tool, tgt = ((acts[i] || {}).args || {}).target;
      if (tool === 'remove_item') {
        if (tgt === 'clear_board') return 'Tap Confirm on the board to clear it';
        if (tgt === 'timer') return 'Timer stopped';
        if (tgt === 'undo') return 'Undo';
        return 'Card removed';
      }
      return VOICE_LABELS[tool] || 'Done';
    });
    return names.join(' · ');
  }

  function runVoice(msg) {
    var B = root.EAAPartnerBuddy;
    var text = String(msg.text || '').trim().slice(0, 200);
    if (!text || !B || typeof B.hearAndAct !== 'function') { sendAck(msg, false, 'Luna is not on this page'); return; }
    var p;
    try { p = B.hearAndAct(text, { fromPhone: true }); } catch (e) { p = null; }
    Promise.resolve(p).then(function (res) {
      if (!res || res.ok === false) { sendAck(msg, false, 'Luna did not understand. Try other words'); return; }
      sendAck(msg, true, voiceNote(res) || (res.source === 'gemini' ? 'Luna answered on the board' : 'Luna did it'));
    }, function () { sendAck(msg, false, 'Something went wrong on the board'); });
  }

  var LUNA_DISPATCH = {
    luna_pick_tap: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.pickAndTapPupil === 'function') root.EAAPartnerBuddy.pickAndTapPupil(msg);
    },
    luna_high_five: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.startHighFive === 'function') root.EAAPartnerBuddy.startHighFive(msg.pupilName || msg.name || '');
    },
    luna_look_board: function () {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.lookAtBoard === 'function') root.EAAPartnerBuddy.lookAtBoard();
    },
    luna_move: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.performMove === 'function') root.EAAPartnerBuddy.performMove(msg.move || 'dance', msg);
    },
    luna_live_voice: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.toggleLiveVoice === 'function') {
        root.EAAPartnerBuddy.toggleLiveVoice(typeof msg.on === 'boolean' ? msg.on : undefined);
      }
    },
    luna_check_timer: function (msg) {
      if (msg.seconds && root.EAALunaBrain && typeof root.EAALunaBrain.onTimerSet === 'function') {
        root.EAALunaBrain.onTimerSet(msg.seconds, msg.label || 'Timer');
      }
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.checkTimer === 'function') {
        root.EAAPartnerBuddy.checkTimer(msg.seconds || 0, msg.phase || 'start');
      }
    },
    luna_fast_finisher: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.showFastFinisher === 'function') root.EAAPartnerBuddy.showFastFinisher(msg.grade);
    },
    luna_focus_mode: function (msg) {
      if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.setFocusMode === 'function') root.EAAPartnerBuddy.setFocusMode(msg.on);
      else if (root.EAALunaBrain && typeof root.EAALunaBrain.setFocusMode === 'function') root.EAALunaBrain.setFocusMode(msg.on);
    },
    luna_exit_wrap: function (msg) {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.triggerPlaybook === 'function') root.EAALunaBrain.triggerPlaybook('exit_wrap', msg);
      else if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.triggerSituation === 'function') root.EAAPartnerBuddy.triggerSituation('exit_wrap', msg);
    },
    luna_situation: function (msg) {
      var sid = msg.situation || msg.playbook || msg.kind || (typeof msg.id === 'string' && msg.id.indexOf('m_') !== 0 ? msg.id : '');
      if (root.EAALunaBrain && typeof root.EAALunaBrain.triggerPlaybook === 'function') root.EAALunaBrain.triggerPlaybook(sid, msg);
      else if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.triggerSituation === 'function') root.EAAPartnerBuddy.triggerSituation(sid, msg);
    }
  };

  function handleIncoming(msg) {
    if (msg && msg.type === 'ack') return;
    var dedupeKey = msg && (msg.msgId || msg.id);
    if (!msg || !dedupeKey || seenIds[dedupeKey]) return;
    if (isLocked()) { sendAck(msg, false, 'The board is locked. Unlock it first', { locked: true }); return; }
    seenIds[dedupeKey] = 1;
    var type = msg.type;
    if (type === 'ping') { sendAck(msg, true, 'Board connected'); return; }
    if (commandHandler) {
      Promise.resolve().then(function () { return commandHandler(msg); }).then(
        function (res) { sendAck(msg, !(res && res.ok === false), (res && res.note) || 'Done'); },
        function () { sendAck(msg, false, 'Something went wrong on the board'); }
      );
      return;
    }
    if (type === 'luna_voice') { runVoice(msg); return; }
    if (type === 'timer_stop') {
      var stopB = document.getElementById('eptStop');
      if (stopB && typeof stopB.click === 'function') stopB.click();
      sendAck(msg, true, 'Timer stopped');
      return;
    }
    sendAck(msg, true, type === 'team_xp' ? (document.querySelector('[data-sb-team]') ? 'Now tap Give on the board' : 'No points given. Open the Smart Board for team points')
      : (type === 'open_tool' || type === 'avatar_preview') ? 'Now tap Open on the board' : '');
    if (LUNA_DISPATCH[type]) {
      try { LUNA_DISPATCH[type](msg); } catch (e) {}
      return;
    }
    // Points are never celebrated before the teacher has said yes on the board.
    if (type !== 'team_xp') { try { if (root.EAAPartnerBuddy && typeof root.EAAPartnerBuddy.onBridgeEvent === 'function') root.EAAPartnerBuddy.onBridgeEvent(msg); } catch (e) {} }
    if (type === 'buddy') return;
    if (type === 'beam_card') {
      playHarmonic('bell');
      showBeamOverlay({ tag: msg.tag || 'Gemini Partner', title: msg.title || '', body: msg.body || '', duration: 14000 });
      return;
    }
    if (type === 'sfx') {
      playHarmonic(msg.sound || 'bell');
      return;
    }
    if (type === 'timer') {
      startBoardTimer(msg.seconds || 60, msg.label || 'Timer');
      playHarmonic('bell');
      return;
    }
    if (type === 'team_xp') {
      var tm = TEAM_META[String(msg.team || '').toLowerCase()] || TEAM_META.blue;
      var pts = Math.max(5, Math.min(50, Math.round((Number(msg.amount) || 5) / 5) * 5));
      playHarmonic('bell');
      if (!hasScoreboard(tm)) {
        showBeamOverlay({ tag: 'Team points', title: 'No points were given', body: 'Open the Smart Board to give team points. For pupils, use Give XP.', duration: 7000 });
        return;
      }
      showBeamOverlay({
        tag: 'Teacher, please confirm',
        title: 'Give ' + tm.name + ' +' + pts + ' points?',
        body: msg.reason || 'Asked from your phone',
        confirmLabel: '✓ Give +' + pts + ' points',
        sticky: true,
        onConfirm: function () { applyTeamPoints(msg.team, pts, msg.reason); }
      });
      return;
    }
    if (type === 'open_tool') {
      var target = String(msg.target || '');
      var routes = {
        floor: 'season2/floor.html',
        smartboard: 'smart-board/index.html',
        bowling3d: 'games/bowling3d/index.html',
        darts3d: 'games/darts3d/index.html',
        shop: '#store-pupil',
        board: '#board'
      };
      if (target === 'shop' && typeof root.switchView === 'function') {
        root.switchView('store-pupil');
        return;
      }
      if (target === 'board' && typeof root.switchView === 'function') {
        root.switchView('board');
        return;
      }
      if (routes[target]) {
        showBeamOverlay({
          tag: 'Open From Phone',
          title: 'Open ' + (msg.label || target) + '?',
          body: 'Tap below to launch on the smartboard.',
          confirmLabel: '▶ Open Now',
          sticky: true,
          onConfirm: function () {
            if (root.PlatformNav && typeof root.PlatformNav.openUrl === 'function') root.PlatformNav.openUrl(routes[target]);
            else root.location.href = routes[target];
          }
        });
      }
      return;
    }
    if (type === 'avatar_preview') {
      playHarmonic('bell');
      showBeamOverlay({
        tag: 'Avatar Studio Request',
        title: (msg.character || 'Pupil Avatar') + ' → ' + (msg.item || 'New Outfit'),
        body: msg.note || 'Open the Shop & Avatar Studio to preview or equip this look.',
        confirmLabel: '✓ Open Avatar Studio',
        sticky: true,
        onConfirm: function () {
          if (typeof root.switchView === 'function') root.switchView('store-pupil');
        }
      });
    }
  }

  function disconnect() {
    if (bc) { try { bc.close(); } catch (e) {} bc = null; }
    if (sbChannel && sbClient) { try { sbClient.removeChannel(sbChannel); } catch (e) {} sbChannel = null; }
    if (customTransport && typeof customTransport.close === 'function') { try { customTransport.close(); } catch (e) {} }
  }

  function setTransport(adapter) {
    disconnect();
    customTransport = adapter || null;
    currentRoom = '';
    connect(receiverMode);
  }

  function connect(asReceiver) {
    receiverMode = !!asReceiver;
    var room = getRoomId();
    if (customTransport) {
      currentRoom = room;
      if (typeof customTransport.on === 'function') {
        customTransport.on(receiverMode ? 'cmd' : 'ack', receiverMode ? handleIncoming : handleAck);
      }
      return room;
    }
    if (room === currentRoom && (bc || sbChannel)) return room;
    disconnect();
    currentRoom = room;

    // 1) Instant same-device BroadcastChannel
    if (typeof root.BroadcastChannel === 'function') {
      try {
        bc = new BroadcastChannel('eaa_partner_' + room);
        if (receiverMode) {
          bc.onmessage = function (ev) { handleIncoming(ev.data); };
        } else {
          bc.onmessage = function (ev) { handleAck(ev.data); };
        }
      } catch (e) {}
    }

    // 2) Cross-device Supabase Realtime Broadcast (Phone 5G <-> Smartboard Wi-Fi), only with a pair code
    if (!isPaired()) return room;
    var sb = getSupabaseClient();
    if (!sb) loadLibThenConnect();
    if (sb && typeof sb.channel === 'function') {
      try {
        sbChannel = sb.channel('eaa_partner_' + room, { config: { broadcast: { self: false } } });
        if (receiverMode) {
          sbChannel.on('broadcast', { event: 'cmd' }, function (payload) {
            handleIncoming(payload && payload.payload ? payload.payload : payload);
          });
        } else {
          sbChannel.on('broadcast', { event: 'ack' }, function (payload) {
            handleAck(payload && payload.payload ? payload.payload : payload);
          });
        }
        sbChannel.subscribe();
      } catch (e) {}
    }
    return room;
  }

  function send(cmd) {
    if (!currentRoom) connect(receiverMode);
    var payload = Object.assign({}, cmd || {});
    if (payload.type === 'luna_situation' && payload.id && !payload.situation) {
      payload.situation = payload.id;
    }
    var uid = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    var msg = Object.assign({}, payload, {
      msgId: payload.msgId || uid,
      id: (payload.type === 'luna_situation' || !payload.id) ? uid : payload.id,
      ts: payload.ts || Date.now()
    });
    if (customTransport && typeof customTransport.send === 'function') {
      try { customTransport.send('cmd', msg); } catch (e) {}
      return msg;
    }
    if (bc) { try { bc.postMessage(msg); } catch (e) {} }
    if (sbChannel) {
      try { sbChannel.send({ type: 'broadcast', event: 'cmd', payload: msg }); } catch (e) {}
    }
    return msg;
  }

  function request(cmd, opts) {
    opts = opts || {};
    if (!isPaired() && !opts.allowLocal) {
      return Promise.resolve({
        ok: false,
        note: 'This phone is not signed in',
        locked: false,
        timedOut: false,
        unpaired: true,
        msgId: ''
      });
    }
    var msg = send(cmd);
    var waitMs = opts.timeoutMs || (cmd && cmd.type === 'luna_voice' ? 40000 : 6000);
    return new Promise(function (resolve) {
      var timer = setTimeout(function () {
        if (!pendingRequests[msg.msgId]) return;
        delete pendingRequests[msg.msgId];
        resolve({
          ok: false,
          note: 'The board did not answer. Refresh the platform on the board.',
          locked: false,
          timedOut: true,
          unpaired: false,
          msgId: msg.msgId
        });
      }, waitMs);
      pendingRequests[msg.msgId] = { resolve: resolve, timer: timer };
    });
  }

  async function ping(opts) {
    opts = opts || {};
    var seq = ++pingSeq;
    if (!isPaired() && !opts.allowLocal) {
      return { ok: false, status: 'unpaired', note: 'This phone is not signed in' };
    }
    var attempts = Math.max(1, opts.attempts || 5);
    var intervalMs = Math.max(5, opts.intervalMs || 2200);
    for (var i = 0; i < attempts; i++) {
      var res = await request({ type: 'ping' }, { timeoutMs: intervalMs, allowLocal: !!opts.allowLocal });
      if (seq !== pingSeq) return { ok: false, status: 'cancelled', note: '' };
      if (res.ok) return { ok: true, status: 'ok', note: res.note || 'Board connected' };
      if (res.locked) return { ok: false, status: 'locked', note: 'The board is locked' };
    }
    return { ok: false, status: 'timeout', note: 'The board is not answering' };
  }

  /* ---- Pair this board: type the 10 digits from the phone. The digits stay hidden. ---- */
  function openPairing() {
    // On the phone itself there is nothing to type: open the remote
    if (Math.min(root.innerWidth || 9999, (root.screen && root.screen.width) || 9999) <= 600) {
      root.location.href = (/\/(smart-board|studio|calm-lessons|wednesday-30dec-lessons)\//.test(location.pathname) ? '../' : '') + 'partner/index.html';
      return;
    }
    var old = document.getElementById('eaaPartnerPair');
    if (old) old.remove();
    var typed = '';
    var d = document.createElement('div');
    d.id = 'eaaPartnerPair';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Pair with my phone');
    d.style.cssText = 'position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;background:rgba(20,30,34,.6);font-family:Nunito,system-ui,sans-serif;color:#3B2A1A';
    var bs = 'min-height:60px;border-radius:18px;border:0;background:#FFFDF7;box-shadow:0 4px 0 #D9C7A2;color:#3B2A1A;font:800 24px Nunito,system-ui,sans-serif;cursor:pointer';
    d.innerHTML = '<div style="width:min(440px,94vw);background:#FAF6EE;border-radius:28px;padding:24px;text-align:center">' +
      '<div style="font-size:28px;font-weight:800">' + (isPaired() ? 'Your phone is paired' : 'Pair with my phone') + '</div>' +
      '<div style="font-size:18px;font-weight:700;margin:6px 0 14px">' + (isPaired()
        ? 'On your phone open the platform, then More, then Phone remote. You do not need to type anything here.'
        : 'Refresh the platform on the board and on your phone, and they pair by themselves. Or type the 10 numbers from Phone remote, Setup.') + '</div>' +
      '<div data-dots style="font-size:34px;letter-spacing:6px;height:44px" aria-live="polite"></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'close'].map(function (k) {
        return '<button type="button" data-k="' + k + '" style="' + bs + (k.length > 1 ? ';font-size:18px' : '') + '">' + (k === 'back' ? 'Delete' : k === 'close' ? 'Close' : k) + '</button>';
      }).join('') + '</div>' +
      (isPaired() ? '<button type="button" data-k="forget" style="' + bs + ';font-size:18px;width:100%;margin-top:12px">Stop this pairing</button>' : '') + '</div>';
    var paint = function () { d.querySelector('[data-dots]').textContent = new Array(typed.length + 1).join('•'); };
    var done = function () { document.removeEventListener('keydown', onKey, true); d.remove(); };
    var press = function (k) {
      if (k === 'close') return done();
      if (k === 'forget') { setRoomCode(''); done(); showBeamOverlay({ tag: 'Phone', title: 'This board is no longer paired.', duration: 5000 }); return; }
      if (k === 'back') typed = typed.slice(0, -1);
      else if (typed.length < 10) typed += k;
      paint();
      if (typed.length === 10) { setRoomCode(typed); done(); showBeamOverlay({ tag: 'Phone', title: 'Number saved', body: 'Press Bell on your phone to test it.', duration: 7000 }); }
    };
    function onKey(e) {
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('back'); else if (e.key === 'Escape') press('close'); else return;
      e.preventDefault(); e.stopPropagation();
    }
    d.onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(d);
  }

  root.EAAPartnerBridge = {
    isPaired: isPaired,
    newRoomCode: newRoomCode,
    rotateRoomCode: rotateRoomCode,
    syncRoom: syncRoom,
    syncRoomFromAccount: syncRoomFromAccount,
    onRoomChange: onRoomChange,
    openPairing: openPairing,
    connect: connect,
    setTransport: setTransport,
    setCommandHandler: setCommandHandler,
    send: send,
    request: request,
    ping: ping,
    getRoomId: getRoomId,
    getRoomCode: getRoomCode,
    setRoomCode: setRoomCode,
    handleIncoming: handleIncoming,
    onAck: onAck,
    playHarmonic: playHarmonic
  };

  // Auto-start silent Smartboard receiver on main platform & Smart Board pages
  var isPartnerPage = /\/partner(\/|$)/i.test(location.pathname || '');
  if (!isPartnerPage) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { connect(true); });
    } else {
      connect(true);
    }
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('eaa:teacher-unlocked', function (ev) {
        if (ev && ev.detail && ev.detail.offline) return;
        if (syncedOnce) return;
        syncedOnce = true;
        syncRoom().catch(function () {});
      });
    }
    if (root.__eaa_auth_unlocked === true && root.__eaa_offline_emergency !== true) {
      syncedOnce = true;
      syncRoom().catch(function () {});
    }
  }
})(window);
