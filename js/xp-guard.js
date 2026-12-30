/* ═══════════════════════════════════════════════════════════════
   XP Guard: XP on the classroom board is only open in lesson time.  (30 Dec 2026)

   Why: XP must only change when the teacher is there.
   Rules (only on the classroom board; the teacher's own laptop and phone are never stopped):
     1. XP opens 5 minutes before a lesson and closes 5 minutes after it. Lessons and games stay open.
     2. "Extra lesson" (clubs, Saturdays) opens XP for 45 or 90 minutes with the phone code.
     3. 50 XP or more in one go, and typing a new XP total, need the phone code.
     4. Homework XP that arrives by itself is never stopped (EAAXpGuard.system).
     5. XP from a game played while XP is closed waits for the teacher.
     6. Every XP change says where it was made: "Teacher · board", "· laptop", "· phone".
     7. On the teacher's own device: a list of XP changes made outside lessons, with Cancel and Put back.
   How it stops an award: the store method throws an XpLocked error BEFORE anything changes, so no
   button can show "+100" for XP that was not given.
   It is a guard against children at the board, not against an expert with developer tools.
   ═══════════════════════════════════════════════════════════════ */
(function (root, factory) {
  'use strict';
  var rules = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = rules;
  if (root && root.document) install(root, rules);

  /* ───────────────────────── browser part ───────────────────────── */
  function install(root, R) {
    var PASS_KEY = 'eaa_xp_pass_v1', BIG_KEY = 'eaa_xp_big_v1', OK_KEY = 'eaa_xp_review_ok_v1', TRUST_KEY = 'eaa_device_trust_v2';
    var INBOX_KEY = 'eaa_games_points_inbox';
    var systemDepth = 0, dlg = null, after = null, digits = '', busy = false, noticeShown = false;

    function store() { return root.schoolStore; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function isBoard() { try { return root.localStorage.getItem(TRUST_KEY) !== 'trusted'; } catch (e) { return true; } }
    function readS(k) { try { return JSON.parse(root.sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    function writeS(k, v) { try { if (v == null) root.sessionStorage.removeItem(k); else root.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
    function timetable() {
      var saved = {}, base = (root.CalendarView && root.CalendarView.WEEK_TT) || {};
      try { saved = (root.ClassroomStore && root.ClassroomStore.getTimetable && root.ClassroomStore.getTimetable()) || {}; } catch (e) { saved = {}; }
      return R.pickTimetable(saved, base);
    }
    function pass() { return readS(PASS_KEY); }
    function isOpen(ts) { return R.isOpen(ts == null ? Date.now() : ts, timetable(), pass()); }
    function bigOk() { var b = readS(BIG_KEY); return !!(b && b.until > Date.now()); }
    function locked(why, amount) {
      var e = new Error(why === 'closed' ? 'XP is closed now. It opens with the next lesson.' : 'This needs the phone code.');
      e.name = 'XpLocked'; e.xpLocked = why; e.amount = amount; return e;
    }
    /** '' when the change may happen now, else 'closed' or 'code'. */
    function reason(amount, sizeFree) {
      if (systemDepth > 0 || !isBoard()) return '';
      return R.verdict({ now: Date.now(), timetable: timetable(), pass: pass(), amount: amount, sizeFree: sizeFree, bigOk: bigOk() });
    }
    function must(amount, sizeFree) {
      var why = reason(amount, sizeFree);
      if (!why) return;
      open(why, amount);
      throw locked(why, amount);
    }
    /** For buttons that change the screen before giving XP: false = the lock window is now open, stop. */
    function ok(amount) { var why = reason(amount); if (why) open(why, amount); return !why; }
    function system(fn) { systemDepth++; try { return fn(); } finally { systemDepth--; } }
    function where() {
      if (!isBoard()) return Math.min(root.screen.width, root.screen.height) < 600 ? ' · phone' : ' · laptop';
      var p = pass(); return p && p.until > Date.now() && !R.isOpen(Date.now(), timetable(), null) ? ' · board, extra lesson' : ' · board';
    }
    function stamp(src) {
      src = String(src || 'Teacher');
      return /^(Activity|Game|Games Collection)$/.test(src) || src.indexOf(' · ') >= 0 ? src : src + where();
    }

    /* ── the store: every way to give, take, change or undo XP ── */
    function guardStore(s) {
      if (!s || s.__xpGuard) return; s.__xpGuard = true;
      var give = s.giveXP;
      s.giveXP = function (id, amount, why, source, options) {
        var o = (options && typeof options === 'object') ? Object.assign({}, options) : {};
        // The games inbox asks allowGame() for each prize, by the time it was won.
        // The Lantern Floor gives its prizes itself: after the lesson they wait like any other game prize.
        if (R.isFloorPrize(why) && reason(0)) { holdPrize(id, amount, why, o.icon); return { success: false, held: true }; }
        if (source !== 'Games Collection') must(parseInt(amount, 10) || 0, R.isFloorPrize(why));
        if (systemDepth === 0) o.source = stamp(o.source || source);
        return give.call(s, id, amount, why, source, o);
      };
      var setTotal = s.setStudentXP;
      s.setStudentXP = function (id, xp, why, opts) { must(R.BIG); return setTotal.call(s, id, xp, why, opts); };
      var manual = s.recordManualXPEdit;
      s.recordManualXPEdit = function (id, a, b, why) { must(R.BIG); return manual.call(s, id, a, b, why); };
      ['voidXPTransaction', 'restoreXPTransaction', 'deleteXPTransaction'].forEach(function (k) {
        var f = s[k]; if (typeof f === 'function') s[k] = function () { must(0); return f.apply(s, arguments); };
      });
      var upd = s.updateXPTransaction;
      if (upd) s.updateXPTransaction = function (id, u) {
        var tx = ((s.state && s.state.xpTransactions) || []).filter(function (t) { return t.id === id; })[0];
        must(u && u.amount !== undefined && tx ? (parseInt(u.amount, 10) || 0) - (Number(tx.amount) || 0) : 0);
        return upd.call(s, id, u);
      };
      // These save something else before the XP, so they are asked first and then run in one piece.
      function first(name, amountOf) {
        var f = s[name]; if (typeof f !== 'function') return;
        s[name] = function () {
          var a = arguments, n = amountOf.apply(s, a);
          if (n === null) return f.apply(s, a);
          must(n);
          return system(function () { return f.apply(s, a); });
        };
      }
      first('recordHomeworkSubmission', function (hwId, id, d) {
        d = d || {};
        if (!(/^complete/i.test(d.status || '') || d.completed === true)) return null;
        var hw = s.getHomeworkItem && s.getHomeworkItem(hwId); return (hw && parseInt(hw.xpReward, 10)) || 20;
      });
      first('awardBadgeToStudent', function (id, badge) { var b = s.getBadge && s.getBadge(badge); return (b && Number(b.xpReward)) || null; });
      first('recordQuickEvidence', function () { return 10; });
      first('completeActivity', function () { return 0; });
    }

    /* ── games ── */
    function allowGame(entry) { return !isBoard() || (entry && entry.ok === 1) || isOpen(entry && entry.ts); }
    function inbox() { try { var l = JSON.parse(root.localStorage.getItem(INBOX_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
    function heldGames() { return isBoard() ? inbox().filter(function (e) { return e && !e.done && !allowGame(e); }) : []; }
    function holdPrize(id, amount, why, icon) {
      if (root.EAAGameXpInbox) root.EAAGameXpInbox.enqueueGameXp({ id: 'floor:' + Date.now() + ':' + id + ':' + (amount || 0), studentId: id, amount: amount, reason: why, gameTitle: 'Lantern Floor', icon: icon });
      open('closed');
    }
    function settleGames(giveThem) {
      var held = {}; heldGames().forEach(function (e) { held[e.id] = 1; });
      var list = inbox().filter(function (e) { return giveThem || !held[e.id]; });
      if (giveThem) list.forEach(function (e) { if (held[e.id]) e.ok = 1; });
      try { root.localStorage.setItem(INBOX_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
      if (giveThem && root.GamesPointsBridge) root.GamesPointsBridge.drain();
    }

    /* ───────────────────────── the window ───────────────────────── */
    var CSS = '#xpg{border:0;padding:0;background:transparent;max-width:none;max-height:none;margin:auto;color:#3B2A1A;font-family:Nunito,"Plus Jakarta Sans",system-ui,sans-serif}' +
      '#xpg::backdrop{background:rgba(59,42,26,.55)}' +
      '#xpg .xg{box-sizing:border-box;width:min(560px,94vw);max-height:94dvh;overflow:auto;background:#FAF6EE;border:2px solid #E4D6BA;border-bottom:6px solid #C99A3B;border-radius:26px;padding:26px 28px;text-align:center}' +
      '#xpg .xg.wide{width:min(820px,94vw);text-align:left}' +
      '#xpg h2{margin:0 0 8px;font-size:clamp(1.5rem,2.4vw,2.1rem);font-weight:900;line-height:1.15;color:#3B2A1A}#xpg p{margin:0 0 16px;font-size:1.12rem;line-height:1.45;font-weight:700;color:#5A4330}' +
      '#xpg button{font-family:inherit;font-weight:800;font-size:1.25rem;line-height:1.1;min-height:58px;padding:10px 22px;border-radius:18px;cursor:pointer;color:#3B2A1A;background:#fff;border:2px solid #E4D6BA;border-bottom:5px solid #C9B78F;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
      '#xpg button:active{transform:translateY(4px)}#xpg button:disabled{opacity:.5}#xpg button:focus-visible{outline:3px solid #1F8A8A;outline-offset:2px}' +
      '#xpg button.go{background:#1F8A8A;border-color:#1F8A8A;border-bottom-color:#0F5257;color:#fff}#xpg .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
      '#xpg .dg{display:flex;gap:8px;justify-content:center;margin:2px 0 12px}#xpg .dg i{width:52px;height:62px;border-radius:14px;border:2px solid #C99A3B;background:#fff;font-style:normal;font-weight:900;font-size:2.1rem;line-height:58px;color:#3B2A1A;font-variant-numeric:tabular-nums;text-align:center}' +
      '#xpg .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:340px;margin:0 auto 14px}#xpg .kp button{font-size:1.7rem;padding:6px}' +
      '#xpg .msg{min-height:1.5em;margin:0 0 10px;font-size:1.05rem;color:#5A4330}#xpg .msg.bad{color:#9A4A12}' +
      '#xpg .grp{background:#fff;border:2px solid #E4D6BA;border-radius:18px;padding:14px 16px;margin:0 0 12px}#xpg .grp b{font-size:1.12rem}#xpg .grp ul{margin:8px 0 12px;padding:0;list-style:none;font-weight:700;color:#5A4330}' +
      '#xpg .grp li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:1px solid #EFE6D5}#xpg .grp li span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}#xpg .grp .row{justify-content:flex-start}' +
      '#xpg .grp button,#xpg-note button{min-height:56px;font-size:1.08rem}' +
      '#xpg-note{position:fixed;left:50%;bottom:calc(112px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9000;box-sizing:border-box;width:min(620px,94vw);display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#FAF6EE;border:2px solid #E4D6BA;border-bottom:5px solid #C99A3B;border-radius:20px;padding:12px 16px;color:#3B2A1A;font:800 1.05rem/1.35 Nunito,system-ui,sans-serif;box-shadow:0 14px 34px -14px rgba(59,42,26,.5)}' +
      '#xpg-note span{flex:1;min-width:210px}#xpg-note button{padding:8px 18px;border-radius:16px;border:2px solid #E4D6BA;border-bottom:5px solid #C9B78F;background:#fff;color:#3B2A1A;font-weight:800;font-family:inherit;cursor:pointer}#xpg-note button.go{background:#1F8A8A;border-color:#1F8A8A;border-bottom-color:#0F5257;color:#fff}' +
      '@media (max-width:480px){#xpg-note span{flex-basis:100%}#xpg button{font-size:1.1rem;padding:10px 14px}#xpg .xg{padding:18px 14px}#xpg .dg i{width:42px;height:54px;line-height:52px}#xpg .grp li{flex-wrap:wrap}}' +
      '@media (max-height:700px){#xpg .xg{padding:14px 22px}#xpg .kp{gap:6px;margin-bottom:8px}#xpg .dg i{height:52px;line-height:50px}#xpg p{margin-bottom:10px}}';
    function box() {
      if (!document.getElementById('xpg-css')) { var st = document.createElement('style'); st.id = 'xpg-css'; st.textContent = CSS; document.head.appendChild(st); }
      if (!dlg) {
        dlg = document.createElement('dialog'); dlg.id = 'xpg'; document.body.appendChild(dlg);
        dlg.addEventListener('keydown', key);
        dlg.addEventListener('close', function () { digits = ''; after = null; });
      }
      return dlg;
    }
    function draw(html, wide) {
      box().innerHTML = '<div class="xg' + (wide ? ' wide' : '') + '">' + html + '</div>';
      if (!dlg.open) dlg.showModal();   // the browser's top layer: also above a full-screen game
    }
    function close() { if (dlg && dlg.open) dlg.close(); }
    function on(sel, fn) { [].forEach.call(dlg.querySelectorAll(sel), function (b) { b.onclick = function () { fn(b); }; }); }
    function open(why, amount) {
      if (dlg && dlg.open) return;     // a whole-class award asks once, not 20 times
      if (why === 'code') return askCode(amount && Math.abs(amount) > R.BIG ? 'This is ' + Math.abs(amount) + ' XP. ' + R.BIG + ' XP or more needs your phone code.' : R.BIG + ' XP or more, or a new XP total, needs your phone code.', function () { writeS(BIG_KEY, { until: Date.now() + R.BIG_MIN * 60000 }); done('Big XP is open for ' + R.BIG_MIN + ' minutes. Give it again now.'); });
      var n = R.nextOpening(Date.now(), timetable()), waiting = heldGames().length;
      draw('<h2>XP is sleeping</h2><p>It wakes up with the next lesson' + (n ? ':<br>' + esc(n.day + ' at ' + n.time) : '') + '.<br>Games and lessons are still open.' + (waiting ? '<br>Game prizes are saved and wait for your teacher.' : '') + '</p>' +
        '<div class="row"><button class="ex">Extra lesson</button><button class="go ok">OK</button></div>');
      on('.ok', close); on('.ex', function () {
        draw('<h2>Extra lesson</h2><p>How long should XP stay open?</p><div class="row"><button class="go" data-m="45">45 minutes</button><button class="go" data-m="90">90 minutes</button><button class="no">Back</button></div>');
        on('.no', close);
        on('[data-m]', function (b) {
          var m = Number(b.dataset.m);
          askCode('Type the code from your phone to open XP for ' + m + ' minutes.', function () {
            writeS(PASS_KEY, { from: Date.now(), until: Date.now() + m * 60000 });
            writeS(BIG_KEY, { until: Date.now() + R.BIG_MIN * 60000 });
            done('XP is open for ' + m + ' minutes.');
          });
        });
      });
    }
    function done(text) {
      var held = heldGames();
      if (!held.length) {
        draw('<h2>XP is awake</h2><p>' + esc(text) + '</p><div class="row"><button class="go ok">OK</button></div>'); on('.ok', close); return;
      }
      var sum = held.reduce(function (a, e) { return a + (Number(e.amount) || 0); }, 0);
      draw('<h2>XP is awake</h2><p>' + esc(text) + '</p><p>Games were played while XP was closed: ' + held.length + (held.length === 1 ? ' prize, ' : ' prizes, ') + sum + ' XP in all.</p>' +
        '<div class="row"><button class="go y">Give them</button><button class="n">Throw away</button><button class="l">Later</button></div>');
      on('.y', function () { settleGames(true); close(); }); on('.n', function () { settleGames(false); close(); }); on('.l', close);
    }
    function askCode(text, fn) {
      after = fn; digits = ''; busy = false;
      var offline = root.navigator.onLine === false;
      draw('<h2>Phone code</h2><p>' + esc(text) + '</p>' + (offline
        ? '<p>There is no internet, so use your offline emergency words.</p><p><input id="xpg-w" type="password" autocomplete="off" aria-label="Offline emergency words" style="box-sizing:border-box;width:100%;min-height:58px;border-radius:14px;border:2px solid #C99A3B;padding:8px 14px;font-size:1.2rem"></p><p class="msg" role="status"></p><div class="row"><button class="no">Cancel</button><button class="go w">Open</button></div>'
        : '<div class="dg" aria-hidden="true">' + '<i></i><i></i><i></i><i></i><i></i><i></i>' + '</div><p class="msg" role="status">On your phone: open the platform, tap More, then Board code.</p><div class="kp">' +
          [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-d="' + n + '">' + n + '</button>'; }).join('') + '<button class="no" style="font-size:1rem">Cancel</button><button data-d="0">0</button><button class="bk" aria-label="Delete the last number">←</button></div>'));
      on('.no', close); on('[data-d]', function (b) { type(b.dataset.d); }); on('.bk', function () { digits = digits.slice(0, -1); paint(); });
      on('.w', function () { submit(document.getElementById('xpg-w').value, true); });
    }
    function paint() { [].forEach.call(dlg.querySelectorAll('.dg i'), function (i, n) { i.textContent = digits.charAt(n); }); }
    function say(t) { var m = dlg && dlg.querySelector('.msg'); if (m) { m.textContent = t; m.classList.toggle('bad', t !== 'Checking…'); } }
    function type(d) { if (busy || digits.length >= 6) return; digits += d; paint(); if (digits.length === 6) submit(digits, false); }
    function key(e) {
      if (e.target && e.target.id === 'xpg-w') { if (e.key === 'Enter') submit(e.target.value, true); return; }
      if (!dlg.querySelector('.dg')) return;
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); type(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); digits = digits.slice(0, -1); paint(); }
    }
    function submit(value, isWords) {
      if (busy || !after) return; busy = true; say('Checking…');
      var A = root.TeacherAuth, fn = after;
      Promise.resolve(A && A.confirmTeacher ? A.confirmTeacher(value, isWords) : { ok: false, message: 'The phone code is not ready. Refresh the page.' }).then(function (r) {
        busy = false;
        if (!dlg.open || after !== fn) return;   // cancelled while it was checking
        if (r && r.ok) { after = null; fn(); return; }
        digits = ''; paint(); say((r && r.message) || 'That code did not work. Make a new one on your phone.');
      }, function () { busy = false; digits = ''; paint(); say('Could not check the code. Try again.'); });
    }
    /** Anything else a child should not change on the board (the timetable, device settings). */
    function withCode(text, fn) { if (!isBoard()) { fn(); return; } askCode(text, function () { close(); fn(); }); }

    /* ───────────────────────── XP given outside lessons (teacher's own device) ───────────────────────── */
    function okIds() { try { return JSON.parse(root.localStorage.getItem(OK_KEY) || '[]') || []; } catch (e) { return []; } }
    function review() {
      var s = store(); if (!s || !s.state) return [];
      return R.outside(s.state.xpTransactions || [], timetable(), { now: Date.now(), days: 14, okIds: okIds(), real: function (id) { var p = s.getStudent && s.getStudent(id); return !!(p && !p.archived); } });
    }
    function nameOf(id) { var p = store().getStudent(id); if (!p) return 'Pupil'; return root.EAAPupilName ? root.EAAPupilName(p) : (p.firstName || p.name || 'Pupil'); }
    function clsOf(id) { var p = store().getStudent(id) || {}; return String(p.classId || '').replace(/^class-/, '').toUpperCase(); }
    function sign(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + ' XP'; }
    function openReview() {
      if (isBoard()) { draw('<h2>XP outside lessons</h2><p>Open this on your own phone or laptop. It shows pupils’ names, so it stays off the classroom board.</p><div class="row"><button class="go ok">OK</button></div>'); on('.ok', close); return; }
      note(false);
      var groups = review();
      if (!groups.length) { draw('<h2>XP outside lessons</h2><p>Nothing to check. In the last 14 days there is no XP change outside your lessons that you have not looked at.</p><div class="row"><button class="go ok">OK</button></div>'); on('.ok', close); return; }
      draw('<h2>XP outside lessons</h2><p>These changes were not made in one of your lessons. Look at each group and choose.</p>' + groups.map(function (g, i) {
        return '<div class="grp" data-g="' + i + '"><b>' + esc(g.label) + ' · ' + g.list.length + (g.list.length === 1 ? ' change' : ' changes') + ' · ' + esc(sign(g.sum)) + '</b><ul>' + g.list.map(function (t) {
          return '<li><span>' + esc(nameOf(t.studentId)) + ' (' + esc(clsOf(t.studentId)) + ') · ' + esc(t.reason) + '</span><span>' + esc(sign(Number(t.amount) || 0)) + '</span></li>';
        }).join('') + '</ul><div class="row"><button class="go mine">It was me, keep</button><button class="undo">Cancel this XP</button></div></div>';
      }).join('') + '<div class="row"><button class="ok">Close</button></div>', true);
      on('.ok', close);
      on('.mine', function (b) { var c = b.closest('.grp'), g = groups[+c.dataset.g]; keep(g); c.remove(); if (!dlg.querySelector('.grp')) openReview(); });
      on('.undo', function (b) {
        var c = b.closest('.grp'), g = groups[+c.dataset.g], row = c.querySelector('.row');
        row.innerHTML = '<button class="go y">Yes, cancel ' + g.list.length + '</button><button class="n">No</button>';
        row.querySelector('.n').onclick = openReview;
        row.querySelector('.y').onclick = function () {
          g.list.forEach(function (t) { store().voidXPTransaction(t.id, 'Given outside lesson time'); });
          row.innerHTML = '<span style="align-self:center;font-weight:800">Cancelled.</span><button class="back">Put it back</button>';
          row.querySelector('.back').onclick = function () { g.list.forEach(function (t) { store().restoreXPTransaction(t.id); }); openReview(); rerender(); };
          rerender();
        };
      });
    }
    function keep(g) { var l = okIds().concat(g.list.map(function (t) { return t.id; })).slice(-1500); try { root.localStorage.setItem(OK_KEY, JSON.stringify(l)); } catch (e) { /* ignore */ } }
    function rerender() { try { if (root.renderCurrentView) root.renderCurrentView(); } catch (e) { /* the list is still right */ } }
    function note(show) {
      var n = document.getElementById('xpg-note'); if (n) n.remove(); if (!show) return;
      var g = review(), c = g.reduce(function (a, x) { return a + x.list.length; }, 0); if (!c) return;
      noticeShown = true; box();
      n = document.createElement('div'); n.id = 'xpg-note'; n.setAttribute('role', 'status');
      n.innerHTML = '<span>' + c + (c === 1 ? ' XP change' : ' XP changes') + ' outside your lessons.</span><button class="go">Look</button><button class="l">Later</button>';
      document.body.appendChild(n); n.querySelector('.go').onclick = openReview; n.querySelector('.l').onclick = function () { n.remove(); };
    }
    function maybeNote() {
      if (noticeShown || isBoard() || document.documentElement.classList.contains('platform-locked')) return;
      note(true);
    }

    /* ───────────────────────── start ───────────────────────── */
    function start() {
      guardStore(store());
      // The "Edit XP" window changes the pupil before it reaches the store, so it is asked first.
      ['openDirectXPEdit', 'commitStudentXPEdit'].forEach(function (k) {
        var f = root[k]; if (typeof f !== 'function' || f.__xpg) return;
        root[k] = function () { if (!ok(R.BIG)) return; return f.apply(this, arguments); }; root[k].__xpg = true;
      });
    }
    guardStore(store());
    if (document.readyState === 'complete') start(); else root.addEventListener('load', start);
    root.addEventListener('eaa:teacher-unlocked', function () { setTimeout(maybeNote, 9000); });   // after the cloud copy has arrived
    root.addEventListener('unhandledrejection', function (e) { if (e.reason && e.reason.xpLocked) e.preventDefault(); });
    root.addEventListener('error', function (e) { if (e.error && e.error.xpLocked) e.preventDefault(); });   // the window already explains it

    root.EAAXpGuard = {
      ok: ok, stamp: stamp, system: system, isBoard: isBoard, isOpen: isOpen, allowGame: allowGame, heldGames: heldGames, withCode: withCode,
      openReview: openReview, reviewCount: function () { return review().reduce(function (a, g) { return a + g.list.length; }, 0); },
      clear: function () { writeS(PASS_KEY, null); writeS(BIG_KEY, null); close(); }, rules: R
    };
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  /* ───────────────────────── the rules (no screen, tested in tests/xp-guard.test.mjs) ───────────────────────── */
  var LESSON = 40, GRACE = 5, BIG = 50, BIG_MIN = 10;
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /** The saved timetable; a class or day that is empty there uses the built-in one (the same rule as the Today page). */
  function pickTimetable(saved, base) {
    var out = {}, ids = {};
    Object.keys(base || {}).concat(Object.keys(saved || {})).forEach(function (c) { ids[c] = 1; });
    Object.keys(ids).forEach(function (c) {
      out[c] = {};
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
        var a = saved && saved[c] && saved[c][d], b = base && base[c] && base[c][d];
        out[c][d] = (a && a.length) ? a : (b || []);
      });
    });
    return out;
  }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim()); return m ? m[1] * 60 + +m[2] : null; }
  /** [from, to] in minutes of the day, for every lesson on this weekday. */
  function windows(tt, day) {
    var out = [];
    Object.keys(tt || {}).forEach(function (c) { (tt[c][day] || []).forEach(function (e) { var m = mins(e && e.t); if (m !== null) out.push([m - GRACE, m + LESSON + GRACE]); }); });
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }
  function inLesson(ts, tt) {
    var d = new Date(ts), m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    return windows(tt, d.getDay()).some(function (w) { return m >= w[0] && m <= w[1]; });
  }
  function isOpen(ts, tt, pass) { return !!(pass && ts >= pass.from && ts <= pass.until) || inLesson(ts, tt); }
  function verdict(o) {
    if (!isOpen(o.now, o.timetable, o.pass)) return 'closed';
    if (!o.sizeFree && Math.abs(o.amount || 0) >= BIG && !o.bigOk) return 'code';
    return '';
  }
  /** The Lantern Floor's own prizes (30, 20, 10 and star bonus) are won in the game, so their size is free. */
  function isFloorPrize(reason) { return /^Lantern Floor (?!Phone)/.test(String(reason || '')); }
  function clock(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function nextOpening(ts, tt) {
    var d = new Date(ts), now = d.getHours() * 60 + d.getMinutes();
    for (var i = 0; i < 8; i++) {
      var day = (d.getDay() + i) % 7, w = windows(tt, day).filter(function (x) { return i > 0 || x[0] > now; })[0];
      if (w) return { day: i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[day], time: clock(w[0]) };
    }
    return null;
  }
  /** XP changed by hand outside lessons, in groups (a new group after a 20-minute gap), newest first. */
  function outside(txs, tt, o) {
    var from = o.now - o.days * 86400000, okd = {};
    (o.okIds || []).forEach(function (id) { okd[id] = 1; });
    var list = (txs || []).filter(function (t) {
      if (!t || !t.id || okd[t.id] || t.isVoided || t.status === 'voided' || t.status === 'reverted' || !(Number(t.amount) || 0)) return false;
      var ts = Date.parse(t.timestamp), src = String(t.source || ''), why = String(t.reason || '');
      if (!(ts >= from && ts <= o.now)) return false;
      if (/ · (laptop|phone)$| · board, extra lesson$|^Games Collection$|^Activity$|^Game$|^HealthEngine/.test(src)) return false;
      if (/^(Practice Island|Clubhouse homework)$/.test(why)) return false;
      if (o.real && !o.real(t.studentId)) return false;
      return !inLesson(ts, tt);
    }).sort(function (a, b) { return Date.parse(a.timestamp) - Date.parse(b.timestamp); });
    var groups = [], g = null;
    list.forEach(function (t) {
      var ts = Date.parse(t.timestamp);
      if (!g || ts - g.to > 20 * 60000) { g = { from: ts, to: ts, list: [], sum: 0 }; groups.push(g); }
      g.to = ts; g.list.push(t); g.sum += Number(t.amount) || 0;
    });
    function hm(ts) { var d = new Date(ts); return clock(d.getHours() * 60 + d.getMinutes()); }
    groups.forEach(function (x) {
      var d = new Date(x.from), a = hm(x.from), b = hm(x.to);
      x.label = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ', ' + a + (a === b ? '' : ' to ' + b);
    });
    return groups.reverse();
  }
  return { BIG: BIG, BIG_MIN: BIG_MIN, pickTimetable: pickTimetable, windows: windows, inLesson: inLesson, isOpen: isOpen, verdict: verdict, isFloorPrize: isFloorPrize, nextOpening: nextOpening, outside: outside };
});
