/* ═══════════════════════════════════════════════════════════════
   Season 1 end report (Claude, 6 Dec 2026) — teacher only, printable.
   Opens from More → Reports. Reads only: pupils, the XP ledger, ranks, the Season 1
   start line (js/season.js) and paper-quiz marks. Writes nothing.
   Season 1 = everything before Season 2 started (or everything up to now, before launch).
   Exports window.Season1Report.open(classId?).
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var SK = [
    { k: 'speaking', t: 'Speaking', e: '🗣️', c: '#F08A5D', re: /speak|talk|say|present|sing|role.?play|dialog|interview|show|answer/ },
    { k: 'listening', t: 'Listening', e: '👂', c: '#1F8A8A', re: /listen|hear|simon/ },
    { k: 'reading', t: 'Reading', e: '📖', c: '#4f9dff', re: /read|book|story|phonic/ },
    { k: 'writing', t: 'Writing', e: '✏️', c: '#C99A3B', re: /writ|sentence|spell|exit/ },
    { k: 'helping', t: 'Helping & behaviour', e: '🤝', c: '#2fc58a', re: /help|kind|team|share|tidy|polite|behav|calm|ready|focus|effort|clean/ },
    { k: 'games', t: 'Games, quizzes & homework', e: '🎮', c: '#9b7bff', re: /game|quiz|island|homework|hw-|lantern|floor|race|duel|challenge|k12|worksheet|mission|assess|test|exam|project|lab/ },
    { k: 'other', t: 'Other', e: '✨', c: '#C9BBA3', re: /$^/ }
  ];
  var ORDER = ['writing', 'reading', 'listening', 'speaking', 'helping', 'games'];   /* test order: the most specific words first */
  var GENERIC = /^(great effort|positive classroom contribution|classroom award|demo|manual|xp|bonus|teacher award|well done|good job|good work)/i;
  var RECENT_DAYS = 28;

  function S() { return root.schoolStore; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { n = Number(n); return isFinite(n) ? Math.round(n).toLocaleString('en-GB') : '0'; }
  function sum(a) { return a.reduce(function (x, y) { return x + (Number(y) || 0); }, 0); }
  function nameOf(s) { try { return root.EAAPupilName ? root.EAAPupilName(s) : (s.firstName || s.name || 'Pupil'); } catch (e) { return 'Pupil'; } }
  function classes() { try { return (S().getClasses() || []).filter(function (c) { return c && !c.archived && c.grade !== 'System' && c.grade !== 'Sync'; }); } catch (e) { return []; } }
  function pupilsOf(c) { try { return (S().getStudentsByClass(c.id) || []).filter(function (s) { return s && s.id && !s.archived; }); } catch (e) { return []; } }
  function season() { return root.EAASeason || null; }
  function endTime() { var Z = season(); try { if (Z && Z.startedAt && Z.startedAt()) return new Date(Z.startedAt()).getTime(); } catch (e) { /* before launch */ } return Date.now(); }
  function lifeXP(id) {
    try { if (root.PupilRanks && root.PupilRanks.xpOf) return Number(root.PupilRanks.xpOf(id)) || 0; } catch (e) { /* fall back */ }
    try { var m = S().calculateMonsterState(id); return Number(m && m.totalXP) || 0; } catch (e2) { return 0; }
  }
  function s1XP(id) { var Z = season(); try { var v = Z && Z.season1XP ? Z.season1XP(id) : null; if (v != null) return Number(v) || 0; } catch (e) { /* before launch */ } return lifeXP(id); }
  function rankFor(xp) {
    try { if (root.PupilRanks && root.PupilRanks.rankFor) return root.PupilRanks.rankFor(xp); } catch (e) { /* fall back */ }
    return { level: 1, name: 'Deckhand' };
  }
  function tierOf(id, level) {
    var Z = season();
    try { var f = Z && Z.frameOf ? Z.frameOf(id) : null; if (f) return f; } catch (e) { /* fall back */ }
    try { if (Z && Z.tierFor) return Z.tierFor(level); } catch (e2) { /* fall back */ }
    return { id: 'bronze', name: 'Bronze', icon: '🥉' };
  }
  function bucket(reason) {
    var r = String(reason || '').toLowerCase();
    for (var i = 0; i < ORDER.length; i++) { var s = SK.filter(function (x) { return x.k === ORDER[i]; })[0]; if (s.re.test(r)) return s.k; }
    return 'other';
  }
  function txs() { try { return (S().state && S().state.xpTransactions) || []; } catch (e) { return []; } }
  function quizOf(id) { try { return root.QuizResults && root.QuizResults.scoreOf ? root.QuizResults.scoreOf(id) : null; } catch (e) { return null; } }

  /* one pupil's Season 1 picture */
  function pupilRow(s, byPupil, end) {
    var list = byPupil[s.id] || [], by = { other: 0 }, reasons = {}, days = {}, recent = 0, cut = end - RECENT_DAYS * 864e5;
    SK.forEach(function (x) { by[x.k] = 0; });
    list.forEach(function (t) {
      var a = Number(t.amount != null ? t.amount : t.xp) || 0, ts = new Date(t.timestamp || t.date || 0).getTime();
      by[bucket(t.reason)] += a;
      var r = String(t.reason || '').trim(); if (r && !GENERIC.test(r)) reasons[r] = (reasons[r] || 0) + 1;
      var d = String(t.timestamp || t.date || '').slice(0, 10); if (d) days[d] = (days[d] || 0) + a;
      if (ts >= cut) recent += a;
    });
    var xp = s1XP(s.id), rk = rankFor(xp), tier = tierOf(s.id, rk.level);
    var top = Object.keys(reasons).sort(function (a, b) { return reasons[b] - reasons[a]; })[0] || '';
    var best = Object.keys(days).sort(function (a, b) { return days[b] - days[a]; })[0] || '';
    var bestTxt = ''; try { if (best) bestTxt = new Date(best + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); } catch (e) { bestTxt = ''; }
    var q = quizOf(s.id);
    return { id: s.id, name: nameOf(s), xp: xp, rank: rk, tier: tier, by: by, moments: list.length, recent: recent, top: top, best: bestTxt, quiz: q && q.pct != null ? Number(q.pct) : null };
  }
  function classData(c) {
    var end = endTime(), byPupil = {};
    txs().forEach(function (t) {
      if (!t || !t.studentId || t.status === 'voided' || t.status === 'reverted') return;
      var a = Number(t.amount != null ? t.amount : t.xp) || 0; if (a <= 0) return;
      var ts = new Date(t.timestamp || t.date || 0).getTime(); if (ts && ts >= end) return;
      (byPupil[t.studentId] = byPupil[t.studentId] || []).push(t);
    });
    var rows = pupilsOf(c).map(function (s) { return pupilRow(s, byPupil, end); });
    rows.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
    return { c: c, rows: rows };
  }

  /* ------------------------------------------------------------ look (Lantern identity, prints on A4 landscape) */
  function css() {
    if (document.getElementById('s1r-css')) return;
    var st = document.createElement('style'); st.id = 's1r-css';
    st.textContent =
      '#s1r{position:fixed;inset:0;z-index:100070;background:rgba(59,42,26,.45);overflow:auto;padding:18px 14px 40px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#3B2A1A}' +
      '#s1r .pg{max-width:1240px;margin:0 auto;background:#FFF8E8;border:4px solid #C99A3B;border-radius:28px;box-shadow:0 26px 60px -18px rgba(59,42,26,.6);padding:22px 26px 26px}' +
      '#s1r .bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}' +
      '#s1r h1{font:800 clamp(24px,2.2vw,34px)/1.15 Fraunces,Georgia,serif;margin:0}' +
      '#s1r .sub{font-size:17px;color:#6A5240;font-weight:600;margin-top:4px}' +
      '#s1r button{font:inherit;font-weight:800;font-size:18px;min-height:56px;padding:6px 18px;border-radius:18px;cursor:pointer;color:#3B2A1A;background:#FFF8E8;border:3px solid #C99A3B;border-bottom:6px solid #8A5A1E;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
      '#s1r button:active{transform:translateY(4px);border-bottom-width:2px}' +
      '#s1r button.on{background:#1F8A8A;color:#fff;border-color:#0F5257}#s1r button.main{background:#F4B860;border-color:#8A5A1E}' +
      '#s1r .sp{flex:1}' +
      '#s1r .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0 6px}' +
      '#s1r .card{background:#fff;border:2px solid #E4D5B8;border-radius:18px;padding:10px 14px}' +
      '#s1r .card small{display:block;font-size:14px;font-weight:700;color:#7A6248;text-transform:uppercase;letter-spacing:.04em}' +
      '#s1r .card b{display:block;font-size:26px;font-weight:800;margin-top:2px}' +
      '#s1r .card .tiers{font-size:20px;font-weight:800;margin-top:4px}' +
      '#s1r .two{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:10px 0}' +
      '#s1r .box{background:#FBEFD6;border:2px solid #E4D5B8;border-radius:18px;padding:12px 16px;font-size:17px;line-height:1.45}' +
      '#s1r .box h3{margin:0 0 6px;font-size:18px}' +
      '#s1r .mix{display:flex;height:22px;border-radius:99px;overflow:hidden;border:2px solid #E4D5B8;margin:6px 0 8px;background:#fff}' +
      '#s1r .mix i{display:block;height:100%}' +
      '#s1r .key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;font-weight:700}' +
      '#s1r .key span:before{content:"";display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-1px;background:var(--c)}' +
      '#s1r table{width:100%;border-collapse:separate;border-spacing:0 5px;font-size:16px;margin-top:8px}' +
      '#s1r th{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#7A6248;text-align:center;padding:4px 6px;font-weight:800}' +
      '#s1r td{background:#fff;padding:7px 8px;text-align:center;border-top:2px solid #F0E4CC;border-bottom:2px solid #F0E4CC}' +
      '#s1r td:first-child{border-left:2px solid #F0E4CC;border-radius:12px 0 0 12px;text-align:left;font-weight:800}' +
      '#s1r td:last-child{border-right:2px solid #F0E4CC;border-radius:0 12px 12px 0}' +
      '#s1r td.l,#s1r th.l{text-align:left}' +
      '#s1r .mini{display:flex;height:12px;width:150px;border-radius:99px;overflow:hidden;background:#F6EEDC;margin:0 auto}' +
      '#s1r .mini i{display:block;height:100%}' +
      '#s1r .muted{color:#9A8468}' +
      '#s1r .foot{font-size:14px;color:#7A6248;margin-top:12px}' +
      '#s1r .ov td{font-size:18px}' +
      '@media(max-width:700px){#s1r{padding:8px}#s1r .pg{padding:14px;border-radius:20px}#s1r .tw{overflow-x:auto}#s1r table{min-width:760px}}' +
      '@media print{@page{size:A4 landscape;margin:8mm}body>*:not(#s1r){display:none!important}#s1r{position:static;background:none;padding:0;overflow:visible}#s1r .pg{border:0;box-shadow:none;padding:0;max-width:none}#s1r .np{display:none!important}#s1r table{font-size:10pt}#s1r td{padding:3px 5px}#s1r .card b{font-size:16pt}#s1r .box{font-size:10.5pt}#s1r tr{break-inside:avoid}}';
    document.head.appendChild(st);
  }

  /* ------------------------------------------------------------ drawing */
  var box = null, cur = 'all';
  function mixBar(by, cls) {
    var tot = sum(SK.map(function (x) { return by[x.k]; })) || 1;
    return '<div class="' + cls + '">' + SK.map(function (x) { var p = by[x.k] / tot * 100; return p > 0 ? '<i style="width:' + p.toFixed(1) + '%;background:' + x.c + '" title="' + esc(x.t) + ': ' + num(by[x.k]) + ' XP"></i>' : ''; }).join('') + '</div>';
  }
  function tierCount(rows) {
    var n = {}; rows.forEach(function (r) { n[r.tier.id] = (n[r.tier.id] || 0) + 1; });
    var T = (season() && season().TIERS) || [{ id: 'bronze', icon: '🥉' }, { id: 'silver', icon: '🥈' }, { id: 'gold', icon: '🥇' }, { id: 'diamond', icon: '💎' }];
    return T.map(function (t) { return t.icon + ' ' + (n[t.id] || 0); }).join('&nbsp;&nbsp;');
  }
  function names(list) { return list.length ? list.map(function (r) { return esc(r.name); }).join(', ') : '<span class="muted">–</span>'; }
  function classHtml(d) {
    var rows = d.rows, n = rows.length;
    if (!n) return '<div class="box">No pupils in this class on this device. Sign in with 🔒 so the class list loads from the cloud.</div>';
    var tot = sum(rows.map(function (r) { return r.xp; })), moments = sum(rows.map(function (r) { return r.moments; }));
    var by = {}; SK.forEach(function (x) { by[x.k] = sum(rows.map(function (r) { return r.by[x.k]; })); });
    var skTot = sum(SK.map(function (x) { return by[x.k]; })) || 1;
    var lang = SK.filter(function (x) { return /speaking|listening|reading|writing/.test(x.k); });
    var langTot = sum(lang.map(function (x) { return by[x.k]; }));
    var strong = lang.slice().sort(function (a, b) { return by[b.k] - by[a.k]; })[0], weak = lang.slice().sort(function (a, b) { return by[a.k] - by[b.k]; })[0];
    var champs = rows.slice().sort(function (a, b) { return b.xp - a.xp; }).slice(0, 3);
    var rising = rows.filter(function (r) { return r.recent > 0; }).sort(function (a, b) { return b.recent - a.recent; }).slice(0, 3);
    var quiet = rows.slice().sort(function (a, b) { return (a.moments - b.moments) || (a.xp - b.xp); }).slice(0, 3);
    var steps = [];
    if (langTot > 0 && weak && by[weak.k] / skTot < .12) steps.push(weak.e + ' <b>' + esc(weak.t) + '</b> earned only ' + Math.round(by[weak.k] / skTot * 100) + '% of the class XP. Give it a small daily slot' + (weak.k === 'writing' ? ' (the 5-minute Exit Sentence).' : '.'));
    if (quiet.length) steps.push('Give a chance to shine early in Season 2 to: ' + names(quiet) + '.');
    if (rising.length) steps.push('Praise the rising stars of the last 4 weeks: ' + names(rising) + '.');
    if (!steps.length) steps.push('The class is balanced. Keep the routines going.');
    var withQ = rows.filter(function (r) { return r.quiz != null; });
    var body = rows.map(function (r) {
      return '<tr><td>' + esc(r.name) + '</td><td><b>' + num(r.xp) + '</b></td><td class="l">' + esc(r.rank.name || '') + ' <span class="muted">(' + (r.rank.level || 1) + ')</span></td><td>' + esc(r.tier.icon || '') + ' ' + esc(r.tier.name || '') + '</td>' +
        '<td>' + mixBar(r.by, 'mini') + '</td><td>' + num(r.moments) + '</td><td>' + (r.recent ? '+' + num(r.recent) : '<span class="muted">–</span>') + '</td>' +
        '<td>' + (r.quiz != null ? num(r.quiz) + '%' : '<span class="muted">–</span>') + '</td><td>' + (r.best ? esc(r.best) : '<span class="muted">–</span>') + '</td>' +
        '<td class="l">' + (r.top ? esc(r.top.length > 34 ? r.top.slice(0, 33) + '…' : r.top) : '<span class="muted">–</span>') + '</td></tr>';
    }).join('');
    return '<div class="cards">' +
        '<div class="card"><small>Pupils</small><b>' + n + '</b></div>' +
        '<div class="card"><small>Season 1 XP</small><b>' + num(tot) + '</b></div>' +
        '<div class="card"><small>Average XP</small><b>' + num(tot / n) + '</b></div>' +
        '<div class="card"><small>Golden moments</small><b>' + num(moments) + '</b></div>' +
        '<div class="card" style="grid-column:span 2"><small>Season 1 frames</small><div class="tiers">' + tierCount(rows) + '</div></div>' +
        (withQ.length ? '<div class="card"><small>Quiz average</small><b>' + num(sum(withQ.map(function (r) { return r.quiz; })) / withQ.length) + '%</b></div>' : '') +
      '</div>' +
      '<div class="box"><h3>Where the class earned its XP</h3>' + mixBar(by, 'mix') +
        '<div class="key">' + SK.map(function (x) { return '<span style="--c:' + x.c + '">' + x.e + ' ' + esc(x.t) + ' ' + Math.round(by[x.k] / skTot * 100) + '%</span>'; }).join('') + '</div>' +
        (langTot > 0 ? '<div style="margin-top:6px">Strongest skill: <b>' + esc(strong.t) + '</b> · Needs more: <b>' + esc(weak.t) + '</b></div>' : '<div class="muted" style="margin-top:6px">No XP was given for speaking, listening, reading or writing by name yet.</div>') + '</div>' +
      '<div class="two">' +
        '<div class="box"><h3>🏆 Season 1 champions</h3>' + names(champs) + '</div>' +
        '<div class="box"><h3>🚀 Rising stars (last 4 weeks)</h3>' + names(rising) + '</div>' +
        '<div class="box"><h3>💡 For Season 2</h3>' + steps.map(function (x) { return '<div>• ' + x + '</div>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="tw"><table><tr><th class="l">Pupil</th><th>S1 XP</th><th class="l">Rank</th><th>Frame</th><th>Where the XP came from</th><th>Moments</th><th>Last 4 weeks</th><th>Quiz</th><th>Best day</th><th class="l">Most often praised for</th></tr>' + body + '</table></div>';
  }
  function allHtml(list) {
    var rows = list.map(function (d) {
      var r = d.rows, n = r.length, tot = sum(r.map(function (x) { return x.xp; }));
      return '<tr><td>' + esc(d.c.name || d.c.id) + '</td><td>' + n + '</td><td><b>' + num(tot) + '</b></td><td>' + (n ? num(tot / n) : '0') + '</td><td>' + num(sum(r.map(function (x) { return x.moments; }))) + '</td><td>' + tierCount(r) + '</td></tr>';
    }).join('');
    var allRows = [].concat.apply([], list.map(function (d) { return d.rows; }));
    var by = {}; SK.forEach(function (x) { by[x.k] = sum(allRows.map(function (r) { return r.by[x.k]; })); });
    var skTot = sum(SK.map(function (x) { return by[x.k]; })) || 1;
    return '<div class="tw ov"><table><tr><th class="l">Class</th><th>Pupils</th><th>Season 1 XP</th><th>Average</th><th>Golden moments</th><th>Frames</th></tr>' + (rows || '<tr><td colspan="6">No classes on this device.</td></tr>') + '</table></div>' +
      '<div class="box" style="margin-top:10px"><h3>Where all 4 classes earned their XP</h3>' + mixBar(by, 'mix') +
      '<div class="key">' + SK.map(function (x) { return '<span style="--c:' + x.c + '">' + x.e + ' ' + esc(x.t) + ' ' + Math.round(by[x.k] / skTot * 100) + '%</span>'; }).join('') + '</div></div>' +
      '<div class="sub" style="margin-top:10px">Pick a class above to see every pupil.</div>';
  }
  function draw() {
    if (!box) return;
    var cl = classes(), data = cl.map(classData);
    var Z = season(), started = null; try { started = Z && Z.active && Z.active() && Z.startedAt ? Z.startedAt() : null; } catch (e) { started = null; }
    var when = started ? 'Season 1 ended ' + new Date(started).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Season 1 so far (Season 2 has not started yet)';
    var sel = cur === 'all' ? null : data.filter(function (d) { return d.c.id === cur; })[0];
    if (cur !== 'all' && !sel) { cur = 'all'; sel = null; }
    box.querySelector('.pg').innerHTML =
      '<div class="bar np"><button type="button" class="' + (cur === 'all' ? 'on' : '') + '" onclick="Season1Report.pick(\'all\')">All classes</button>' +
        cl.map(function (c) { return '<button type="button" class="' + (cur === c.id ? 'on' : '') + '" onclick="Season1Report.pick(\'' + esc(c.id) + '\')">' + esc(c.name || c.id) + '</button>'; }).join('') +
        '<span class="sp"></span><button type="button" class="main" onclick="window.print()">🖨️ Print</button><button type="button" onclick="Season1Report.close()">Close ✕</button></div>' +
      '<h1>🏮 Season 1 report' + (sel ? ' · ' + esc(sel.c.name || sel.c.id) : ' · all classes') + '</h1>' +
      '<div class="sub">' + esc(when) + ' · English · for the teacher only</div>' +
      (sel ? classHtml(sel) : allHtml(data)) +
      '<div class="foot">XP areas are sorted from the reason given with each point (for example "Writing" or "Team Blue: Speaking"). "Moments" = how many times the pupil got XP. Private: do not print for the class.</div>';
  }
  function open(classId) {
    css(); close();
    cur = classId || 'all';
    box = document.createElement('div'); box.id = 's1r';
    box.innerHTML = '<div class="pg" role="dialog" aria-label="Season 1 report"></div>';
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.body.appendChild(box);
    draw();
  }
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }
  function pick(id) { cur = id; draw(); if (box) box.scrollTop = 0; }
  if (root.addEventListener) root.addEventListener('keydown', function (e) { if (box && e.key === 'Escape') close(); });

  root.Season1Report = { open: open, close: close, pick: pick };
})(window);
