/* The museum, for the teacher (island/js/club-art.js): the drawings pupils sent. Nothing reaches the class until you press "Put it in the museum".
   On the teacher page it follows the class that is open and reads the teacher-only table club_art. On the test page it uses the demo drawings of this computer. */
(function (root) {
  'use strict';
  var ML = root.MuseumLines, DEMO = 'mender_art_demo', VOICE = root.CLUB_ART_VOICE || '../mender-clubhouse/living/voice/';
  var rows = null, err = '', seen = '', busy = false, pick = {}, playing = null, ticket = 0;
  var box = document.getElementById('club-art'), page = document.getElementById('tch-club-panel');
  if (!ML || (!box && !page)) return;
  if (!box) { var sec = document.createElement('section'); sec.className = 'tch-panel'; sec.innerHTML = '<div id="club-art"></div>'; page.after(sec); box = sec.firstChild; }
  var css = document.createElement('style'); css.textContent = '#club-art{font-size:1.05rem}#club-art h2{margin:0 0 10px;font-size:1.35rem}#club-art .ca{display:grid;grid-template-columns:minmax(220px,1fr) minmax(280px,1.3fr);gap:18px;background:#fff8ec;color:#3b2a1a;border-radius:20px;padding:16px;margin:0 0 14px}#club-art .ca img{width:100%;max-height:420px;object-fit:contain;background:#fff;border-radius:12px}#club-art .ca h3{margin:0;font-size:1.3rem}#club-art .ca p{margin:4px 0 10px;overflow-wrap:anywhere}#club-art button{min-height:46px;padding:8px 16px;border:0;border-bottom:4px solid #b9a57e;border-radius:14px;background:#e4d6ba;color:#3b2a1a;font:700 1rem inherit;font-family:inherit;cursor:pointer}#club-art button.on{background:#1f8a8a;border-color:#0f5257;color:#fff}#club-art button.go{background:#f4b860;border-color:#a9771f}#club-art button:disabled{opacity:.5}#club-art .r{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}#club-art select{display:block;width:100%;min-height:44px;margin:0 0 7px;padding:6px 10px;border:2px solid #c99a3b;border-radius:12px;background:#fff;color:#3b2a1a;font:600 1rem inherit;font-family:inherit}#club-art .up{display:flex;flex-wrap:wrap;gap:12px}#club-art .up figure{margin:0;width:170px;background:#fff8ec;color:#3b2a1a;border-radius:16px;padding:10px;text-align:center}#club-art .up img{width:100%;height:120px;object-fit:contain;background:#fff;border-radius:8px}#club-art .up figcaption{font-weight:800;margin:6px 0}@media(max-width:700px){#club-art .ca{grid-template-columns:1fr}}'; document.head.appendChild(css);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function st() { var T = root.IslandTeacher; return T && T.state ? T.state() : null; }
  function demo() { var s = st(); return !root.IslandTeacher || !!(s && s.isDemo); }
  function sb() { var A = root.AdventureSupabase; return A && (A.client || (A._ensureClient && A._ensureClient())); }
  function demoRows() { try { return JSON.parse(localStorage.getItem(DEMO)) || []; } catch (e) { return []; } }
  function who(r) { if (r.name) return r.name; var s = st(), l = (s && s.studentsByClass[s.activeClass]) || [], p = l.filter(function (x) { return x.id === r.student_id; })[0]; return p ? p.name : 'Pupil'; }
  function pic(u) { return /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+\/=]+$/.test(u || '') ? u : ''; }
  async function load() {
    err = ''; if (demo()) { rows = demoRows(); draw(); return; }
    var s = st(), c = sb(), cls = s && s.activeClass; if (!c || !cls) return; var id = 'class-' + String(cls).toLowerCase(), col = 'id,student_id,sentence,photo,lines,status,created_at';
    var a = await c.from('club_art').select(col).eq('class_id', id).eq('status', 'pending').order('created_at').limit(20), b = a.error ? a : await c.from('club_art').select(col).eq('class_id', id).eq('status', 'approved').order('reviewed_at', { ascending: false }).limit(30);
    if (st().activeClass !== cls) return; if (a.error || b.error) { err = /club_art/.test((a.error || b.error).message || '') ? 'The museum is not switched on in the cloud yet.' : 'The drawings did not load. Press "Look again".'; rows = []; } else rows = a.data.concat(b.data); draw();
  }
  function lines(id) { if (!pick[id]) { pick[id] = { topic: 'Any drawing' }; pick[id].lines = ML.suggest('Any drawing'); } return pick[id]; }
  function options(list, v) { return list.map(function (t) { return '<option' + (t === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); }
  function card(r) {
    var p = lines(r.id), T = ML.TOPICS[p.topic], more = T.concat(ML.TOPICS['Any drawing'].filter(function (t) { return T.indexOf(t) < 0; }));
    return '<article class="ca" data-id="' + esc(r.id) + '"><img src="' + pic(r.photo) + '" alt="Drawing by ' + esc(who(r)) + '"><div><h3>' + esc(who(r)) + '</h3><p>' + (r.sentence ? '“' + esc(r.sentence) + '”' : 'No sentence') + '</p><b>What is in the drawing?</b><div class="r" style="margin-top:6px">' +
      Object.keys(ML.TOPICS).map(function (t) { return '<button type="button" data-topic="' + esc(t) + '" class="' + (t === p.topic ? 'on' : '') + '" aria-pressed="' + (t === p.topic) + '">' + esc(t) + '</button>'; }).join('') + '</div><b>The guide says:</b><div style="margin-top:6px">' +
      p.lines.map(function (l, i) { return '<select data-line="' + i + '" aria-label="Line ' + (i + 1) + '">' + options(i === 0 ? ML.OPEN : i === p.lines.length - 1 ? ML.CLOSE : more, l) + '</select>'; }).join('') + '</div><div class="r"><button type="button" data-do="hear">Listen</button><button type="button" data-do="yes" class="go">Put it in the museum</button><button type="button" data-do="no">Not this time</button></div></div></article>';
  }
  function draw() {
    if (!rows) { box.textContent = 'Loading…'; return; } var wait = rows.filter(function (r) { return r.status === 'pending'; }), up = rows.filter(function (r) { return r.status === 'approved'; });
    box.innerHTML = '<h2>Museum drawings: ' + wait.length + ' waiting for you</h2>' + (err ? '<p>' + esc(err) + '</p>' : '') + '<div class="r"><button type="button" data-do="again">Look again</button></div>' + wait.map(card).join('') + (wait.length || err ? '' : '<p>Nothing is waiting.</p>') +
      (up.length ? '<h2 style="margin-top:16px">In the museum (' + up.length + ')</h2><div class="up">' + up.map(function (r) { return '<figure data-id="' + esc(r.id) + '"><img src="' + pic(r.photo) + '" alt=""><figcaption>' + esc(who(r)) + '</figcaption><button type="button" data-do="no">Take it down</button></figure>'; }).join('') + '</div>' : '');
  }
  async function set(id, status, l) {
    if (busy) return; busy = true; var bad = false;
    if (demo()) { var d = demoRows(), r = d.filter(function (x) { return x.id === id; })[0]; if (r) { r.status = status; r.lines = l || []; if (status === 'kept') r.photo = ''; try { localStorage.setItem(DEMO, JSON.stringify(d)); } catch (e) { bad = true; } } }
    else { var v = { status: status, reviewed_at: new Date().toISOString() }; if (status === 'kept') v.photo = null; else v.lines = l; var q = await sb().from('club_art').update(v).eq('id', id).select('id'); bad = !!q.error; } // no row = the child took it back
    busy = false; if (bad) { alert('That did not save. Please try again.'); return; } delete pick[id]; await load();
  }
  async function hear(l) { var me = ++ticket; if (playing) playing.pause(); for (var i = 0; i < l.length && me === ticket; i++) await new Promise(function (ok) { var a = playing = new Audio(VOICE + ML.key(l[i]) + '.mp3'); a.onended = a.onerror = a.onpause = ok; a.play().catch(ok); }); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var card = b.closest('[data-id]'), id = card && card.dataset.id, t = b.dataset.topic, d = b.dataset.do;
    if (t) { pick[id] = { topic: t, lines: ML.suggest(t) }; draw(); var n = box.querySelector('[data-id="' + id + '"] [data-topic="' + t + '"]'); if (n) n.focus(); return; }
    if (d === 'again') load(); else if (d === 'hear') hear(lines(id).lines); else if (d === 'yes') set(id, 'approved', lines(id).lines); else if (d === 'no') { if (!card.matches('figure') || confirm('Take this drawing out of the museum? Its photo is deleted.')) set(id, 'kept'); }
  });
  box.addEventListener('change', function (e) { var s = e.target.closest('select'); if (s) lines(s.closest('[data-id]').dataset.id).lines[+s.dataset.line] = s.value; });
  root.ClubArt = { again: load }; draw();
  if (!root.IslandTeacher) { load(); addEventListener('storage', function (e) { if (e.key === DEMO) load(); }); }
  else setInterval(function () { var s = st(); if (s && s.loaded && seen !== s.activeClass) { seen = s.activeClass; rows = null; draw(); load(); } }, 500);
})(window);
