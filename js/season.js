/* ═══════════════════════════════════════════════════════════════
   Seasons — the Season 2 score switch (Claude, 1 Dec 2026)
   Set by the teacher (Season 2 Master Plan): a new race from 0 for everyone,
   and NOTHING is deleted.

   How it works
   - "Start Season 2" saves each pupil's XP and rank at that moment (the "start line").
   - The Class Board and the island amphitheater then show XP earned since the start line.
   - Real XP, the XP ledger, ranks, shop unlocks, level coins and coins are never touched:
     ranks keep using lifetime XP, so nobody drops a rank and no shop item is locked again.
   - Each pupil keeps a Season 1 frame from their rank on launch day:
     bronze ranks 1-2, silver 3-4, gold 5-6, diamond 7 and up.
   - Undo turns the Season view off. "Turn back on" re-uses the same start line.
   - One hidden row in the classes table (grade "System", archived) shares the switch
     between the teacher's devices; newest change wins (same pattern as js/classroom-store.js).
     It holds pupil ids and numbers only, never names.
   Exports window.EAASeason.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var KEY = 'eaa_season_v1';
  var CLOUD_ID = 'class-season-sync';
  var TIERS = [
    { id: 'bronze', name: 'Bronze', icon: '🥉', min: 1, ring: '#C98A4B', glow: 'rgba(201,138,75,.75)' },
    { id: 'silver', name: 'Silver', icon: '🥈', min: 3, ring: '#B9C2CC', glow: 'rgba(214,224,235,.95)' },
    { id: 'gold', name: 'Gold', icon: '🥇', min: 5, ring: '#E8B64A', glow: 'rgba(255,205,90,.95)' },
    { id: 'diamond', name: 'Diamond', icon: '💎', min: 7, ring: '#7FD6EC', glow: 'rgba(140,230,255,.95)' }
  ];

  function S() { return root.schoolStore; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function blank() { return { v: 1, season: 1, active: false, startedAt: null, updatedAt: 0, base: {}, log: [] }; }

  /* ------------------------------------------------------------ local copy */
  var doc = blank();
  (function load() {
    try { var raw = root.localStorage && root.localStorage.getItem(KEY); if (raw) { var d = JSON.parse(raw); if (d && d.v === 1) doc = d; } } catch (e) { doc = blank(); }
    if (!doc.base) doc.base = {};
    if (!Array.isArray(doc.log)) doc.log = [];
  })();
  function saveLocal() { try { root.localStorage.setItem(KEY, JSON.stringify(doc)); } catch (e) { /* storage full or blocked: the cloud copy still works */ } }

  /* ------------------------------------------------------------ numbers */
  /* The same XP the Class Board shows (calculateMonsterState().totalXP, else student.xp). */
  function totalOf(s, m) {
    if (m && m.totalXP != null) return Number(m.totalXP) || 0;
    if (!s) return 0;
    return Number(s.totalXP != null ? s.totalXP : s.xp) || 0;
  }
  function rankLevel(id) {
    try { if (root.PupilRanks && root.PupilRanks.levelOf) return Number(root.PupilRanks.levelOf(id)) || 1; } catch (e) { /* fall back */ }
    try { var m = S().calculateMonsterState(id); return (m && m.currentLevel) || 1; } catch (e2) { return 1; }
  }
  function tierFor(level) {
    var t = null;
    for (var i = 0; i < TIERS.length; i++) if (level >= TIERS[i].min) t = TIERS[i];
    return t || TIERS[0];
  }
  function active() { return !!(doc.active && doc.startedAt); }

  /** XP to show on the boards: since the start line while Season 2 is on, lifetime XP otherwise. */
  function boardXP(s, m) {
    var total = totalOf(s, m);
    if (!active() || !s) return total;
    var b = doc.base[s.id];
    return Math.max(0, total - (b ? (Number(b.xp) || 0) : 0));   /* a pupil who joined after the start line had 0 in Season 1 */
  }
  /** Season 1 frame of a pupil, or null while Season 2 is off or the pupil joined later. */
  function frameOf(id) {
    if (!active()) return null;
    var b = doc.base[id];
    return b ? tierFor(Number(b.lvl) || 1) : null;
  }

  /* ------------------------------------------------------------ switch */
  function pupils() {
    try { return (S().getStudents() || []).filter(function (s) { return s && s.id && !s.archived; }); } catch (e) { return []; }
  }
  function snapshot() {
    var base = {}, st = S();
    pupils().forEach(function (s) {
      var m = null;
      try { m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : null; } catch (e) { m = null; }
      base[s.id] = { xp: totalOf(s, m), lvl: rankLevel(s.id) };
    });
    return base;
  }
  function changed(what) {
    doc.updatedAt = Date.now();
    doc.log.unshift({ at: new Date().toISOString(), what: what });
    doc.log = doc.log.slice(0, 20);
    saveLocal();
    schedulePush();
    repaint();
  }
  /** Start Season 2 with a new start line (now). */
  function start() {
    doc.base = snapshot();
    doc.season = 2;
    doc.startedAt = new Date().toISOString();
    doc.active = true;
    changed('Season 2 started (' + Object.keys(doc.base).length + ' pupils)');
    return { success: true, pupils: Object.keys(doc.base).length };
  }
  /** Turn Season 2 back on with the start line it already had. */
  function resume() {
    if (!doc.startedAt || !Object.keys(doc.base).length) return start();
    doc.active = true;
    changed('Season 2 turned back on');
    return { success: true };
  }
  /** Undo: the boards show lifetime XP again. Nothing else changes. */
  function undo() {
    doc.active = false;
    changed('Season 2 turned off (undo)');
    return { success: true };
  }
  function repaint() {
    try { if (root.renderCurrentView) root.renderCurrentView(); } catch (e) { /* ignore */ }
    try { if (root.PupilRanks && root.PupilRanks.refreshBoard) root.PupilRanks.refreshBoard(); } catch (e2) { /* ignore */ }
    try { root.dispatchEvent(new CustomEvent('eaa:season', { detail: { active: active() } })); } catch (e3) { /* ignore */ }
    if (sheet) drawSheet();
  }

  /* ------------------------------------------------------------ cloud (teacher devices) */
  var pushTimer = null, lastPull = 0, pulling = false;
  function client() {
    var A = root.AdventureSupabase;
    if (!A || !A.isConfigured) return null;
    try { return A.client || (A._ensureClient && A._ensureClient()) || null; } catch (e) { return null; }
  }
  function parse(row) { try { return row && row.description ? JSON.parse(row.description) : null; } catch (e) { return null; } }
  async function pull() {
    var c = client();
    if (!c || pulling) return false;
    pulling = true;
    try {
      var res = await c.from('classes').select('description').eq('id', CLOUD_ID).maybeSingle();
      lastPull = Date.now();
      if (res && res.error) throw res.error;
      var r = parse(res && res.data);
      if (r && r.v === 1 && (r.updatedAt || 0) > (doc.updatedAt || 0)) {
        doc = r; if (!doc.base) doc.base = {}; if (!Array.isArray(doc.log)) doc.log = [];
        saveLocal(); repaint(); return true;
      }
      return false;
    } catch (e) { return false; }
    finally { pulling = false; }
  }
  async function push() {
    var c = client();
    if (!c) return false;
    try {
      var res = await c.from('classes').select('description').eq('id', CLOUD_ID).maybeSingle();
      var r = parse(res && res.data);
      if (r && (r.updatedAt || 0) > (doc.updatedAt || 0)) { doc = r; saveLocal(); repaint(); return false; }   /* another device changed it later: theirs wins */
      var up = await c.from('classes').upsert({ id: CLOUD_ID, name: 'Season Sync', grade: 'System', teacher: 'System', description: JSON.stringify(doc), archived: true, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      return !(up && up.error);
    } catch (e) { return false; }
  }
  function schedulePush() {
    if (!client()) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { pushTimer = null; push(); }, 1200);
  }
  (function startCloud() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (client()) { clearInterval(t); pull(); }
      else if (tries > 40) clearInterval(t);
    }, 1500);
    if (root.addEventListener) root.addEventListener('focus', function () { if (client() && Date.now() - lastPull > 60000) pull(); });
  })();

  /* ------------------------------------------------------------ board look (Season 1 frames) */
  (function css() {
    if (!root.document || document.getElementById('eaa-season-css')) return;
    var st = document.createElement('style'); st.id = 'eaa-season-css';
    st.textContent = TIERS.map(function (t) {
      return '.cb-st.s1-' + t.id + ' .cb-mon{filter:drop-shadow(0 0 0 ' + t.ring + ') drop-shadow(2px 0 0 ' + t.ring + ') drop-shadow(-2px 0 0 ' + t.ring + ') drop-shadow(0 2px 0 ' + t.ring + ') drop-shadow(0 -2px 0 ' + t.ring + ') drop-shadow(0 0 10px ' + t.glow + ')}' +
        '.cb-s1.' + t.id + '{border-color:' + t.ring + '}';
    }).join('') +
      '.cb-s1{display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:800;color:#3B2A1A;background:#FFF8E8;border:2px solid #C99A3B;border-radius:99px;padding:1px 7px;margin:2px auto 0;white-space:nowrap;line-height:1.3}' +
      '.cb-season{display:inline-flex;align-items:center;gap:6px;margin-left:12px;font-size:clamp(15px,1.15vw,22px);font-weight:800;vertical-align:middle;color:#fff;background:#1F8A8A;border:2px solid #0F5257;border-bottom-width:4px;border-radius:99px;padding:3px 14px;line-height:1.2}' +
      '#eaa-season-sheet{position:fixed;inset:0;z-index:100060;background:rgba(59,42,26,.45);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}' +
      '#eaa-season-sheet .box{width:min(900px,100%);max-height:94vh;overflow:auto;background:#FFF8E8;border:4px solid #C99A3B;border-radius:28px;box-shadow:0 26px 60px -18px rgba(59,42,26,.6);padding:22px 26px;color:#3B2A1A}' +
      '#eaa-season-sheet h2{font-size:30px;margin:0 0 4px}#eaa-season-sheet .sub{font-size:18px;color:#5A4330;font-weight:600;line-height:1.45}' +
      '#eaa-season-sheet .state{margin:14px 0;font-size:20px;font-weight:800;border-radius:18px;padding:12px 16px;border:3px solid #DCC596;background:#FBEFD6}' +
      '#eaa-season-sheet .state.on{background:#E3F1EE;border-color:#1F8A8A}' +
      '#eaa-season-sheet table{width:100%;border-collapse:separate;border-spacing:0 6px;font-size:18px;margin:6px 0 10px}' +
      '#eaa-season-sheet td,#eaa-season-sheet th{padding:6px 10px;text-align:center}#eaa-season-sheet td:first-child,#eaa-season-sheet th:first-child{text-align:left;font-weight:800}' +
      '#eaa-season-sheet tr.row td{background:#FBEFD6}#eaa-season-sheet tr.row td:first-child{border-radius:12px 0 0 12px}#eaa-season-sheet tr.row td:last-child{border-radius:0 12px 12px 0}' +
      '#eaa-season-sheet .acts{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px}' +
      '#eaa-season-sheet button{font:inherit;font-weight:800;font-size:19px;min-height:56px;padding:6px 18px;border-radius:18px;cursor:pointer;color:#3B2A1A;background:#FFF8E8;border:3px solid #C99A3B;border-bottom:7px solid #8A5A1E;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
      '#eaa-season-sheet button:active{transform:translateY(4px);border-bottom-width:3px}' +
      '#eaa-season-sheet button.main{background:#F4B860;border-color:#8A5A1E}#eaa-season-sheet button.teal{background:#1F8A8A;color:#fff;border-color:#0F5257}' +
      '#eaa-season-sheet .note{font-size:16px;color:#7A6248;font-weight:600;margin-top:10px}' +
      '@media (max-width:600px){#eaa-season-sheet .box{padding:16px}#eaa-season-sheet h2{font-size:24px}#eaa-season-sheet table{font-size:16px}#eaa-season-sheet .tn{display:none}#eaa-season-sheet td,#eaa-season-sheet th{padding:6px 4px}#eaa-season-sheet button{flex:1 1 100%}}';
    document.head.appendChild(st);
  })();
  /** Extra class names for a Class Board card. */
  function cardClass(id) { var t = frameOf(id); return t ? ' s1-' + t.id : ''; }
  /** Small "🥇 Gold S1" chip under a pupil's name. */
  function chipHtml(id) { var t = frameOf(id); return t ? '<span class="cb-s1 ' + t.id + '" title="Season 1 frame">' + t.icon + ' ' + t.name + ' S1</span>' : ''; }
  /** "🌟 Season 2" pill for board headers. */
  function badgeHtml() { return active() ? '<span class="cb-season" title="Points since Season 2 started. Real XP and ranks are unchanged.">🌟 Season 2</span>' : ''; }

  /* ------------------------------------------------------------ teacher sheet (More → Seasons) */
  var sheet = null;
  function classes() { try { return (S().getClasses() || []).filter(function (c) { return c && !c.archived && c.grade !== 'System' && c.grade !== 'Sync'; }); } catch (e) { return []; } }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } }
  function tierTable() {
    var on = active();
    var rows = classes().map(function (c) {
      var n = { bronze: 0, silver: 0, gold: 0, diamond: 0 }, kids = 0;
      try {
        S().getStudentsByClass(c.id).forEach(function (s) {
          if (!s || s.archived) return; kids++;
          var t = on && doc.base[s.id] ? tierFor(Number(doc.base[s.id].lvl) || 1) : tierFor(rankLevel(s.id));
          n[t.id]++;
        });
      } catch (e) { /* no pupils */ }
      return '<tr class="row"><td>' + esc(c.name || c.id) + '</td><td>' + kids + '</td>' + TIERS.map(function (t) { return '<td>' + n[t.id] + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<table><thead><tr><th>Class</th><th>Pupils</th>' + TIERS.map(function (t) { return '<th title="' + t.name + '">' + t.icon + '<span class="tn"> ' + t.name + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      (rows || '<tr class="row"><td colspan="6">No classes found on this device.</td></tr>') + '</tbody></table>';
  }
  function drawSheet() {
    if (!sheet) return;
    var on = active(), had = !!(doc.startedAt && Object.keys(doc.base).length);
    var state = on
      ? '<div class="state on">🌟 Season 2 is ON since ' + esc(fmtDate(doc.startedAt)) + '. The boards show points since then.</div>'
      : (had ? '<div class="state">Season 2 is OFF (undone). The boards show lifetime XP. The start line from ' + esc(fmtDate(doc.startedAt)) + ' is kept.</div>'
        : '<div class="state">Season 1 is running. The boards show lifetime XP.</div>');
    var fest = '<button type="button" class="teal" onclick="EAASeason.openCeremony()">🏮 Lantern Festival (launch show)</button>'
      + '<button type="button" onclick="EAASeason.openCertificates()">🏅 Season 1 certificates</button>'
      + '<button type="button" onclick="EAASeason.openFloor()">🏆 Lantern Floor</button>'
      + '<button type="button" onclick="EAASeason.openMystery()">🔦 The Missing Light</button>'
      + '<button type="button" onclick="EAASeason.openShow()">🎤 The Lantern Show</button>';
    var acts = on
      ? '<button type="button" onclick="EAASeason.closeSheet()">Close</button><button type="button" onclick="EAASeason.ask(\'undo\')">↶ Undo Season 2</button>' + fest
      : '<button type="button" onclick="EAASeason.closeSheet()">Close</button>' +
        (had ? '<button type="button" class="teal" onclick="EAASeason.ask(\'resume\')">↺ Turn back on (same start line)</button>' : '') +
        fest + '<button type="button" class="main" onclick="EAASeason.ask(\'start\')">🌟 Start Season 2 now</button>';
    sheet.querySelector('.box').innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><h2>🌟 Seasons</h2><button type="button" aria-label="Close Seasons" title="Close (Esc)" onclick="EAASeason.closeSheet()" style="min-height:44px;min-width:44px;padding:4px 12px;font-size:18px;border-bottom-width:4px;flex:0 0 auto">✕</button></div>' +
      '<div class="sub">Start Season 2 on launch day, together with the class. Every pupil starts the new race at 0. <b>Nothing is deleted:</b> XP, ranks, shop items and coins stay exactly the same.</div>' +
      state +
      '<div class="sub"><b>Season 1 frames</b> (from each pupil\'s rank' + (on ? ' on launch day' : ' today') + '): bronze ranks 1–2, silver 3–4, gold 5–6, diamond 7 and up.</div>' +
      tierTable() + '<div class="acts">' + acts + '</div>' +
      '<div class="note">Shared with your other devices through the cloud when you are signed in. Undo only turns the Season view off.</div>';
  }
  function onSeasonEsc(e) {
    if (e && e.key === 'Escape' && sheet) { e.stopPropagation(); closeSheet(); }
  }
  function openSheet() {
    closeSheet();
    sheet = document.createElement('div'); sheet.id = 'eaa-season-sheet';
    sheet.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-label="Seasons"></div>';
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
    document.addEventListener('keydown', onSeasonEsc);
    document.body.appendChild(sheet);
    drawSheet();
    pull();
  }
  function closeSheet() {
    document.removeEventListener('keydown', onSeasonEsc);
    if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
    sheet = null;
  }
  function ask(what) {
    var msg = {
      start: 'Start Season 2 now?\n\nEvery pupil\'s board points start again from 0.\nXP, ranks, shop items and coins do NOT change.\nYou can undo this.',
      resume: 'Turn Season 2 back on with the same start line (' + fmtDate(doc.startedAt) + ')?',
      undo: 'Undo Season 2?\n\nThe boards will show lifetime XP again. The start line is kept, so you can turn it back on.'
    }[what];
    if (!msg || (root.confirm && !root.confirm(msg))) return;
    if (what === 'start') start(); else if (what === 'resume') resume(); else if (what === 'undo') undo();
  }

  /* ------------------------------------------------------------ launch ceremony (season2/launch.html, full screen in front of everything) */
  /** A pupil's Season 1 result: the XP saved on launch day, or null before Season 2. */
  function season1XP(id) { var b = doc.base && doc.base[id]; return (doc.startedAt && b) ? (Number(b.xp) || 0) : null; }
  var cer = null;
  function openCeremony() { openPage('season2/launch.html?v=20261206trname', 'Lantern Festival'); }
  function openFloor() { openPage('season2/floor.html?v=20261211colosseum2', 'Lantern Floor'); }
  function openCertificates() { openPage('season2/certificates.html?v=20261205a4', 'Season 1 Certificates'); }
  function openMystery() { openPage('season2/mystery.html?v=20261205v2', 'The Missing Light'); }
  function openShow() { openPage('season2/show.html?v=20261205v2', 'The Lantern Show'); }
  function openPage(src, title) {
    closeSheet(); closeCeremony();
    cer = document.createElement('div'); cer.id = 'eaa-ceremony';
    cer.style.cssText = 'position:fixed;inset:0;z-index:100080;background:#081B29';
    cer.innerHTML = '<iframe src="' + src + '" title="' + title + '" allowfullscreen allow="fullscreen; autoplay" style="width:100%;height:100%;border:0;display:block"></iframe>';
    document.body.appendChild(cer);
    var fr = cer.querySelector('iframe'); fr.addEventListener('load', function () { try { fr.focus(); fr.contentWindow.focus(); } catch (e) { /* ignore */ } });
  }
  function closeCeremony() {
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
    if (cer && cer.parentNode) cer.parentNode.removeChild(cer); cer = null; repaint();
  }
  if (root.addEventListener) root.addEventListener('message', function (e) { if (e && e.data && e.data.type === 'eaa:closeCeremony' && cer) closeCeremony(); });

  root.EAASeason = {
    TIERS: TIERS,
    active: active, number: function () { return active() ? (doc.season || 2) : 1; }, startedAt: function () { return doc.startedAt; },
    boardXP: boardXP, frameOf: frameOf, tierFor: tierFor, cardClass: cardClass, chipHtml: chipHtml, badgeHtml: badgeHtml,
    start: start, resume: resume, undo: undo,
    openSheet: openSheet, closeSheet: closeSheet, close: closeSheet, ask: ask, pull: pull,
    season1XP: season1XP, openCeremony: openCeremony, openFloor: openFloor, openCertificates: openCertificates, openMystery: openMystery, openShow: openShow, closeCeremony: closeCeremony
  };
})(window);
