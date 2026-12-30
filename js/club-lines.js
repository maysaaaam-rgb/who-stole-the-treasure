/* Mender Clubhouse lines (js/club-lines.js)
   What a pupil buys, asks for and earns at home in the clubhouse is its own line in the cloud table `club_lines`.
   This file reads those lines for the platform: they count in the same purse, in the reward requests, in the history and in the closet.
   It never writes them into the platform's own purse, so an old board can never wipe them.
   Switched off (and silent) until SUPABASE_CONFIG.clubhouse is true. */
(function (root) {
  'use strict';
  var lines = [], byPupil = {}, timer = 0, busy = null, lastAt = 0, dead = false, listeners = [];
  var COLS = 'id,student_id,kind,ref,name,coins,xp,xp_taken,real_prize,status,at,decided_at,note';

  function enabled() { return !dead && !!(root.SUPABASE_CONFIG && root.SUPABASE_CONFIG.clubhouse === true); }
  function client() {
    if (!enabled()) return null;
    if (root.TeacherAuth && root.TeacherAuth.canSyncCloud && !root.TeacherAuth.canSyncCloud()) return null;
    var A = root.AdventureSupabase; if (!A || !A.isConfigured) return null;
    try { return A.client || (A._ensureClient && A._ensureClient()) || null; } catch (e) { return null; }
  }
  function store() { return root.schoolStore || root.store || null; }
  function index() { byPupil = {}; lines.forEach(function (l) { (byPupil[l.student_id] = byPupil[l.student_id] || []).push(l); }); }
  function of(sid) { return byPupil[sid] || []; }
  function counts(l) { return l.status !== 'declined' && l.status !== 'refunded'; }
  /** Coins from the clubhouse for one pupil: homework plus, things and prizes minus. */
  function sum(sid) { return of(sid).reduce(function (n, l) { return n + (counts(l) ? Number(l.coins) || 0 : 0); }, 0); }
  function owns(sid, itemId) { return of(sid).some(function (l) { return l.kind === 'wear' && l.ref === itemId && l.status === 'done'; }); }
  /** Was it ever bought in the clubhouse (also when the coins were given back)? Then it is not the class shop's thing. */
  function had(sid, itemId) { return of(sid).some(function (l) { return l.kind === 'wear' && l.ref === itemId; }); }
  function owned(sid) { return of(sid).filter(function (l) { return l.kind === 'wear' && l.status === 'done'; }).map(function (l) { return l.ref; }); }
  /** The same shapes that the class shop uses. The id starts with "club:". */
  function requests() {
    return lines.filter(function (l) { return l.kind === 'prize'; }).map(function (l) {
      return { id: 'club:' + l.id, studentId: l.student_id, privilegeId: l.ref, name: l.name + ' · from home', icon: '🏠', price: -l.coins, status: l.status, createdAt: l.at, decidedAt: l.decided_at, note: l.note || '', club: true };
    });
  }
  function purchases() {
    return lines.filter(function (l) { return l.kind === 'wear' || l.kind === 'toy'; }).map(function (l) {
      return { id: 'club:' + l.id, studentId: l.student_id, kind: 'club-' + l.kind, refId: l.ref, name: l.name + ' · from home', icon: '🏠', price: -l.coins, ts: l.at, status: l.status, club: true };
    });
  }
  function pay() { return lines.filter(function (l) { return l.kind === 'homework' && counts(l); }).map(function (l) { return { studentId: l.student_id, ts: l.at, delta: l.coins, reason: 'Clubhouse homework · ' + l.name, type: 'homework' }; }); }
  function tell() { listeners.forEach(function (f) { try { f(); } catch (e) { /* one listener must not stop another */ } }); }
  function warn(msg) { if (root.showNotification) root.showNotification(msg, 'error'); }

  function refresh() {
    if (busy) return busy;
    var c = client(); if (!c) return Promise.resolve(false);
    busy = Promise.all([c.from('club_lines').select(COLS).order('at', { ascending: false }).limit(5000), c.from('club_rooms').select('student_id,look,look_at')]).then(function (r) {
      var e = r[0].error || r[1].error;
      if (e) { if (/PGRST205|42P01/.test(String(e.code))) dead = true; return false; }
      lastAt = Date.now(); var was = JSON.stringify(lines); lines = r[0].data || []; index();
      if (was !== JSON.stringify(lines)) { tell(); if (root.renderCurrentView) root.renderCurrentView(); }
      looks(r[1].data || []);
      return takeXp(c).then(function () { return true; });
    }).catch(function () { return false; }).then(function (v) { busy = null; return v; });
    return busy;
  }
  function known(sid) { var s = store(), p = s && s.getStudent ? s.getStudent(sid) : null; return !!(p && !p.archived); }
  /** Clothes chosen at home: the newest look wins. */
  function looks(rows) {
    var P = root.PupilAvatars; if (!P || !P.adoptLook) return;
    rows = rows.filter(function (r) { return r.look && r.look_at && known(r.student_id) && P.isNewer(r.student_id, r.look_at); }); if (!rows.length) return;
    var CS = root.ClassroomStore, first = CS && CS.cloud ? CS.cloud.pull() : Promise.resolve();   // the newest closet first
    rows.reduce(function (p, r) { return p.then(function () { return P.adoptLook(r.student_id, r.look, r.look_at); }).catch(function () { return null; }); }, Promise.resolve(first).catch(function () { return null; }));
  }
  /** Homework XP: mark it as taken first, and give only what this board marked. Two boards can never give it twice. */
  function takeXp(c) {
    var s = store(); if (!s || typeof s.awardXP !== 'function') return Promise.resolve();
    var ids = lines.filter(function (l) { return l.kind === 'homework' && l.status === 'done' && l.xp > 0 && !l.xp_taken && known(l.student_id); }).map(function (l) { return l.id; });
    if (!ids.length) return Promise.resolve();
    return c.from('club_lines').update({ xp_taken: new Date().toISOString() }).in('id', ids).is('xp_taken', null).select('id,student_id,xp,xp_taken').then(function (r) {
      if (r.error || !r.data) return; var by = {};
      r.data.forEach(function (x) { by[x.student_id] = (by[x.student_id] || 0) + (Number(x.xp) || 0); lines.forEach(function (l) { if (l.id === x.id) l.xp_taken = x.xp_taken; }); });
      var give = function () { Object.keys(by).forEach(function (sid) { s.awardXP({ studentId: sid, amount: by[sid], type: 'homework', reason: 'Clubhouse homework' }); }); };
      if (root.EAAXpGuard) root.EAAXpGuard.system(give); else give();   // already marked as taken: the board lock must not stop it
    });
  }
  function change(id, from, patch, bad) { // shown at once; put back if the cloud says no
    var key = String(id).replace(/^club:/, ''), l = lines.filter(function (x) { return x.id === key; })[0], c = client();
    if (!l || from.indexOf(l.status) === -1) return { success: false, error: 'Already decided' };
    if (!c) return { success: false, error: 'Sign in and go online first' };
    var old = { status: l.status, decided_at: l.decided_at, note: l.note }; Object.assign(l, patch); tell();
    c.from('club_lines').update(patch).eq('id', key).in('status', from).select('id').then(function (r) {
      if (!r.error && r.data && r.data.length) return;
      Object.assign(l, old); tell(); warn(bad); if (root.renderCurrentView) root.renderCurrentView(); return refresh();
    }, function () { Object.assign(l, old); tell(); warn(bad); if (root.renderCurrentView) root.renderCurrentView(); });
    return { success: true, line: l };
  }
  function decide(id, status, note) {
    var patch = { status: status, decided_at: new Date().toISOString() }; if (note) patch.note = String(note).slice(0, 200);
    return change(id, status === 'used' ? ['pending', 'approved'] : ['pending'], patch, 'Not saved. Please try again.');
  }
  function undo(id) { return change(id, ['done'], { status: 'refunded', decided_at: new Date().toISOString() }, 'The refund was not saved. Please try again.'); }
  function soon() { if (enabled() && Date.now() - lastAt > 30000) refresh(); }

  root.ClubLines = { enabled: enabled, refresh: refresh, soon: soon, sum: sum, owns: owns, had: had, owned: owned, requests: requests, purchases: purchases, pay: pay, decide: decide, undo: undo,
    pending: function () { return lines.filter(function (l) { return l.kind === 'prize' && l.status === 'pending'; }).length; }, onChange: function (f) { listeners.push(f); }, _set: function (l) { lines = l || []; index(); } };

  if (typeof document !== 'undefined' && root.addEventListener) {
    root.addEventListener('load', function () { setTimeout(function first() { if (dead) return; if (!client() || !store()) { timer = setTimeout(first, 5000); return; } refresh(); setInterval(function () { if (!document.hidden) refresh(); }, 180000); }, 6000); });
    root.addEventListener('focus', soon);
  }
})(typeof window !== 'undefined' ? window : globalThis);
