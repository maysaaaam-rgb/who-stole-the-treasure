/* Mender Clubhouse homework, for the teacher (island/js/club-view.js): who finished, what was hard, and what they wrote.
   It only reads the teacher-only tables club_rooms and club_lines. Nothing is written and nothing is kept on this computer. */
(function (root) {
  'use strict';
  var UNIT = { '3': ['g3u1', 'g3u2'], '4': ['g4u1', 'g4u2'] }, open = {}, PARTS = ['Words', 'Sentences', 'My idea'], SENT = { t_0: 'sentence 1', t_1: 'sentence 2', t_2: 'sentence 3', idea: 'my idea' };
  var rooms = null, paid = {}, busy = null, seen = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** One pupil: how many parts are finished, the hard words (most often first), the sentence, the last day. */
  function read(id, unit) {
    var r = rooms && rooms[id], now = r && r.doc && r.doc.hw, hw = now ? (now.unit || 'g3u1') === unit ? now : (now.past || {})[unit] : null, n = 0, k;
    for (k = 1; k <= 3; k++) if (paid[id + '|' + unit + ':' + k]) n = k;
    if (hw) { n = Math.max(n, Number(hw.got) || Number(hw.part) || 0); for (k = 0; k < 3; k++) if (hw.at && hw.at[k] >= 99) n = Math.max(n, k + 1); }
    var m = (hw && hw.miss) || {}, hard = Object.keys(m).filter(function (w) { return Number(m[w]) > 0; }).sort(function (a, b) { return m[b] - m[a] || a.localeCompare(b); });
    return { done: Math.min(3, n), hard: hard, miss: m, idea: (hw && hw.idea) || '', at: hw && hw !== now ? hw.done : r && r.at, started: !!(hw || n) };
  }
  function day(d) { return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''; }
  function draw() {
    var box = document.getElementById('tch-club'), T = root.IslandTeacher, s = T && T.state(); if (!box || !s) return; var cls = s.activeClass || '3A', U = UNIT[cls.charAt(0)] || UNIT['3'];
    document.getElementById('tch-club-heading').textContent = '🏮 Mender Clubhouse homework · Class ' + cls;
    if (!rooms) { box.textContent = 'Loading…'; return; } if (rooms.error) { box.textContent = 'The list did not load. Press "Read again".'; return; }
    var kids = s.studentsByClass[cls] || [], newest = U.filter(function (x) { return kids.some(function (p) { return read(p.id, x).started; }); }).pop() || U[0], u = open[cls] || newest; // it opens on the newest homework that somebody has started
    var list = kids.slice().sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || '')); }).map(function (p) { return { p: p, r: read(p.id, u) }; });
    var fin = list.filter(function (x) { return x.r.done === 3; }).length, begun = list.filter(function (x) { return x.r.done < 3 && x.r.started; }).length, all = {};
    list.forEach(function (x) { x.r.hard.forEach(function (w) { all[w] = (all[w] || 0) + 1; }); });
    var top = Object.keys(all).sort(function (a, b) { return all[b] - all[a] || a.localeCompare(b); }).slice(0, 5);
    box.innerHTML = '<div style="display:flex;gap:8px;margin:0 0 12px">' + U.map(function (x) { return '<button type="button" class="isl-btn" data-unit="' + x + '" aria-pressed="' + (x === u) + '" style="min-height:44px;' + (x === u ? 'background:#1F8A8A;color:#fff' : 'opacity:.75') + '">Unit ' + x.charAt(3) + '</button>'; }).join('') + '</div><p style="margin:0 0 10px;font-size:1.05rem"><b>' + fin + ' of ' + list.length + '</b> finished · <b>' + begun + '</b> started · <b>' + (list.length - fin - begun) + '</b> not yet' +
      (top.length ? '<br>Hard for the class: ' + top.map(function (w) { return '<b>' + esc(SENT[w] || w) + '</b> (' + all[w] + ')'; }).join(', ') : '') + '</p>' +
      '<div style="overflow-x:auto"><table class="tch-week-table"><thead><tr><th style="text-align:left">Pupil</th>' + PARTS.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '<th style="text-align:left">Hard words</th><th style="text-align:left">Their sentence</th><th>Last time</th></tr></thead><tbody>' +
      list.map(function (x) { var r = x.r; return '<tr><td style="text-align:left;font-weight:700">' + esc(x.p.name) + '</td>' + PARTS.map(function (n, i) { return '<td aria-label="' + n + (i < r.done ? ' finished' : ' not yet') + '">' + (i < r.done ? '⭐' : '·') + '</td>'; }).join('') +
        '<td style="text-align:left">' + r.hard.slice(0, 6).map(function (w) { return esc(SENT[w] || w); }).join(', ') + '</td><td style="text-align:left">' + esc(r.idea) + '</td><td>' + day(r.at) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    box.querySelectorAll('[data-unit]').forEach(function (b) { b.onclick = function () { open[cls] = b.getAttribute('data-unit'); draw(); }; });
  }
  async function all(sb, table, cols, more) { // the cloud gives 1000 lines at a time
    var out = [], i = 0; for (;;) { var q = sb.from(table).select(cols); if (more) q = more(q); var r = await q.range(i, i + 999); if (r.error) throw r.error; out = out.concat(r.data || []); if (!r.data || r.data.length < 1000) return out; i += 1000; }
  }
  function load() {
    var T = root.IslandTeacher, s = T && T.state(); if (!s || !s.loaded || busy) return busy; if (s.isDemo) { rooms = rooms || {}; draw(); return null; }
    var A = root.AdventureSupabase, sb = A && (A.client || (A._ensureClient && A._ensureClient())); if (!sb) return null;
    busy = Promise.all([all(sb, 'club_rooms', 'student_id,doc,updated_at', function (q) { return q.order('student_id'); }), all(sb, 'club_lines', 'student_id,ref,status', function (q) { return q.eq('kind', 'homework').order('id'); })]).then(function (r) {
      rooms = {}; paid = {}; r[0].forEach(function (x) { rooms[x.student_id] = { doc: x.doc, at: x.updated_at }; }); r[1].forEach(function (x) { if (x.status !== 'declined' && x.status !== 'refunded') paid[x.student_id + '|' + x.ref] = 1; });
    }).catch(function () { rooms = { error: 1 }; }).then(function () { busy = null; draw(); }); return busy;
  }
  setInterval(function () { // it follows the page: after the sign-in, and when another class is opened
    var T = root.IslandTeacher, s = T && T.state && T.state(); if (!s || !s.loaded) return; if (!rooms && !busy) load(); if (seen !== s.activeClass) { seen = s.activeClass; draw(); }
  }, 500);
  root.ClubView = { again: function () { rooms = null; draw(); load(); }, _set: function (r, p) { rooms = r; paid = p || {}; draw(); }, read: read };
})(window);
