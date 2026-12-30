/* ONE SHELF — the Games & Library page. One page, one search, one place.
   Opens from the Dock (Games), More > Library & Lessons, More > Lesson Plans and every "All Games" button.
   What is on it is decided in js/shelf-catalog.js. Replaces the Game Shelf, library-shelf.js and journey-library.js screens.
   Speed rule: choose the unit once, then every game opens with that unit's questions. */
(function (root) {
  'use strict';
  var C = root.ShelfCatalog; if (!C) return;
  var KEY = 'eaa_one_shelf_v1', TRICKY = 'eaa_home_tricky_words_v1';
  var st = { tab: 'games', grade: 0, unit: 0, sec: 'all', q: '', stars: {}, recent: [], units: {} }, host = null, copied = '';
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.stars = sv.stars || {}; st.recent = sv.recent || []; st.units = sv.units || {}; } } catch (e) { /* storage may be blocked */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ stars: st.stars, recent: st.recent, units: st.units })); } catch (e) { /* storage may be blocked */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store() { return root.schoolStore || root.store; }
  function activeClass() { try { var s = store(); return (s && s.getActiveClass && s.getActiveClass()) || null; } catch (e) { return null; } }
  function classGrade() { var c = activeClass(), m = c && /([34])/.exec((c.name || '') + ' ' + (c.id || '')); return m ? +m[1] : 0; }
  function unitsOf(g) { var a = root.EAAStudioUnits; return a && a.byGrade ? a.byGrade(g) : []; }
  function unitInfo() { return unitsOf(st.grade).filter(function (u) { return u.unit === st.unit; })[0] || null; }

  /* ---------- items ---------- */
  function gameItem(g) { var o = g[5] || {}; return { kind: 'game', sec: g[0], title: g[1], mins: g[2], route: g[3], src: g[4], g: o.g || 0, u: o.u || 0, tag: o.tag || '', raw: g }; }
  function lessonItem(l) { return { kind: 'lesson', g: l[0], u: l[1], title: l[2], mins: l[3], route: l[4], group: l[5] }; }
  function printItem(p) { return { kind: 'print', g: p[0], u: p[1], title: p[2], route: p[3], group: p[4] }; }
  var GAMES = C.GAMES.map(gameItem), LESSONS = C.LESSONS.map(lessonItem), PRINT = C.PRINT.map(printItem);

  var regCache = null;
  function registered() {   // everything registered in the two older lists, once per address
    if (regCache) return regCache;
    var seen = {}, out = [];
    (root.GAMES_DATA || []).concat((root.Timetable && root.Timetable.catalog) || []).forEach(function (x) {
      if (!x || !x.route || /^javascript:/.test(x.route) || x.kind === 'nav') return;
      var r = C.norm(x.route); if (seen[r]) return; seen[r] = 1;
      var gs = String(x.g || '') + ' ' + String(x.grade || '') + ' ' + (Array.isArray(x.grades) ? x.grades.join(' ') : ''), h3 = /3/.test(gs), h4 = /4/.test(gs);
      out.push({ kind: x.type === 'game' || x.kind === 'game' ? 'game' : /quiz|worksheet|printable/.test((x.type || '') + (x.kind || '')) ? 'print' : 'lesson',
        title: String(x.title || x.id).replace(/^[^\w(“"]+/, '').replace(/\s*\((?:Grade|Unit|PPP|Outdoor|3[AB]|4[AB])[^()]*\)\s*$/i, '').replace(' · Pro Calm Lesson', ''), route: x.route, g: h3 && h4 ? 0 : h3 ? 3 : h4 ? 4 : 0, u: Number(x.unit) || 0, mins: '', group: 'New', state: C.status(x.route) });
    });
    if (out.length) regCache = out;
    return out;
  }
  function byState(s) { return registered().filter(function (x) { return x.state === s; }); }
  function fits(x) { return !x.g || x.g === st.grade; }

  function href(x) {
    var url = x.raw ? C.launch(x.raw, st.grade, st.unit) : x.route;
    if (x.kind !== 'game' || /^#/.test(url)) return url;
    var c = activeClass(), add = 'from=shelf' + (c && c.id && classGrade() === st.grade ? '&class=' + encodeURIComponent(c.id) : '');
    return url + (url.indexOf('?') < 0 ? '?' : '&') + add;
  }

  /* ---------- pieces ---------- */
  var STAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
  function usesUnit(x) { return x.raw && /^(kit|sling|gm|cam)$/.test(x.src); }
  /* a lesson without its own picture yet shows the picture of its unit, never an empty box */
  function unitPic(x) { var g = x.g || st.grade || 3, u = unitsOf(g).filter(function (y) { return y.unit === x.u; })[0]; return u && u.cover ? u.cover : 'season2/art/bg_great_lantern.webp'; }
  function card(x) {
    var on = !!st.stars[C.norm(x.route)], pic = C.cover(x.route), spare = unitPic(x);
    var line = [x.mins ? x.mins + ' min' : '', x.tag || '', usesUnit(x) ? (st.unit ? 'Unit ' + st.unit + ' questions' : 'Mixed questions') : ''].filter(Boolean).join(' · ');
    return '<div class="os-card"><a class="os-go" href="' + esc(href(x)) + '" data-r="' + esc(x.route) + '">' +
      '<span class="os-pic">' + (pic ? '<img src="' + esc(pic) + '" alt="" loading="lazy" decoding="async" width="480" height="270" data-spare="' + esc(spare) + '" onerror="var s=this.dataset.spare;this.dataset.spare=\'\';if(s)this.src=s;else this.remove()">' : '') + '</span>' +
      '<b>' + esc(x.title) + '</b><small>' + esc(line) + '</small></a>' +
      '<button type="button" class="os-star' + (on ? ' on' : '') + '" data-star="' + esc(x.route) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Add to') + ' favourites: ' + esc(x.title) + '">' + STAR + '</button></div>';
  }
  function grid(list) { return '<div class="os-grid">' + list.map(card).join('') + '</div>'; }
  function head(t, sub) { return '<h2 class="os-h">' + esc(t) + (sub ? ' <span>' + esc(sub) + '</span>' : '') + '</h2>'; }
  function row(x) {
    return '<a class="os-row" href="' + esc(href(x)) + '"' + (x.kind === 'print' ? ' target="_blank" rel="noopener"' : '') + ' data-r="' + esc(x.route) + '"><b>' + esc(x.title) + '</b><small>' +
      esc([x.g ? 'Grade ' + x.g : 'Both grades', x.u ? 'Unit ' + x.u : '', x.why || ''].filter(Boolean).join(' · ')) + '</small></a>';
  }
  function rows(list) { return '<div class="os-rows">' + list.map(row).join('') + '</div>'; }
  function every() { return GAMES.concat(LESSONS, PRINT, byState('new'), byState('older')); }

  function favs() {
    var all = every().filter(fits), out = '', mine = all.filter(function (x) { return st.stars[C.norm(x.route)]; });
    var rec = st.recent.map(function (r) { return all.filter(function (x) { return C.norm(x.route) === r; })[0]; }).filter(function (x) { return x && x.kind !== 'print' && mine.indexOf(x) < 0; }).slice(0, 5);
    if (mine.length) out += head('My favourites') + grid(mine);
    if (rec.length) out += head('Used last') + grid(rec);
    return out;
  }

  function gamesBody() {
    var out = st.sec === 'all' ? favs() : '', fresh = byState('new').filter(function (x) { return x.kind === 'game' && fits(x); });
    if (fresh.length && st.sec === 'all') out += head('New', 'Added since the last clean-up') + grid(fresh);
    C.SECTIONS.forEach(function (s) {
      if (st.sec !== 'all' && st.sec !== s[0]) return;
      var l = GAMES.filter(function (x) { return x.sec === s[0] && fits(x) && (!x.u || !st.unit || x.u === st.unit); });
      if (l.length) out += head(s[1], s[2]) + grid(l);
    });
    return out;
  }

  function unitCard(u, big) {
    var g = u.realGame || {}, more = LESSONS.concat(PRINT).filter(function (x) { return x.g === u.grade && x.u === u.unit; }).length;
    return '<article class="os-unit' + (big ? ' big' : '') + '"><span class="os-pic"><img src="' + esc(u.cover) + '" alt="" loading="lazy" decoding="async"></span><div class="os-ub">' +
      '<h3>Unit ' + u.unit + ': ' + esc(u.title) + '</h3><p>' + esc((u.readings || []).map(function (r) { return r.title; }).join(' and ')) + ', ' + esc(u.pages) + '</p>' +
      '<div class="os-acts"><a class="os-btn main" href="studio/index.html?unit=' + esc(u.id) + '">Classroom show</a><a class="os-btn" href="' + esc(g.route || 'games/unit-lab/index.html?unit=' + u.id) + '">Unit game</a>' +
      '<a class="os-btn" href="studio/home.html?unit=' + esc(u.id) + '">Home mission</a><button type="button" class="os-btn" data-copy="' + esc(u.id) + '">' + (copied === u.id ? 'Link copied' : 'Copy home link') + '</button>' +
      (big ? '' : '<button type="button" class="os-btn" data-unit="' + u.unit + '">' + (more ? 'Everything in Unit ' + u.unit + ' (' + (more + 3) + ')' : 'Open Unit ' + u.unit) + '</button>') + '</div></div></article>';
  }
  function tricky() {
    var w = []; try { w = JSON.parse(localStorage.getItem(TRICKY) || '[]'); } catch (e) { /* none */ }
    w = (Array.isArray(w) ? w : []).filter(function (x) { return !x.grade || +x.grade === st.grade; }).sort(function (a, b) { return (b.count || 1) - (a.count || 1); }).slice(0, 8);
    return w.length ? '<p class="os-note"><b>Hard words from home reading:</b> ' + w.map(function (x) { return esc(x.word) + ' (' + (x.count || 1) + ')'; }).join(', ') + '</p>' : '';
  }
  function lessonsBody() {
    var ls = LESSONS.filter(fits), fresh = byState('new').filter(function (x) { return x.kind === 'lesson' && fits(x); }), out = '';
    if (st.unit) {
      var u = unitInfo(), inU = function (x) { return x.u === st.unit; };
      if (u) out += unitCard(u, true);
      var a = ls.filter(inU), p = PRINT.filter(fits).filter(inU), o = byState('older').filter(fits).filter(inU), f = fresh.filter(inU);
      if (f.length) out += head('New') + grid(f);
      if (a.length) out += head('Lessons') + grid(a);
      if (p.length) out += head('Print') + rows(p);
      if (o.length) out += head('Older lessons', 'From October and November') + rows(o);
      return out + '<p class="os-note"><button type="button" class="os-btn" data-tab="games">Games with Unit ' + st.unit + ' questions</button></p>';
    }
    out += tricky();
    if (fresh.length) out += head('New', 'Added since the last clean-up') + grid(fresh);
    var sat = ls.filter(function (x) { return x.group === 'Saturday speaking'; }); if (sat.length) out += head('Saturday speaking', '30 minutes each') + grid(sat);
    out += head('Units 1 to 6', 'Grade ' + st.grade) + '<div class="os-units">' + unitsOf(st.grade).map(function (x) { return unitCard(x); }).join('') + '</div>';
    ['Any week', 'Season 2', 'Review and checks'].forEach(function (g) { var l = ls.filter(function (x) { return x.group === g; }); if (l.length) out += head(g) + grid(l); });
    return out + '<p class="os-note"><button type="button" class="os-btn" data-tab="older">Older lessons (' + byState('older').length + ')</button></p>';
  }

  function plans() {
    return (root.LESSON_PLANS || []).filter(function (p) { var d = String(p.grade || '').match(/[34]/g); return !d || d.indexOf(String(st.grade)) >= 0; })
      .filter(function (p) { if (!st.unit) return true; var m = /unit\s*(\d)/i.exec(p.title + ' ' + p.file.replace(/Unit(\d)/, 'Unit $1')); return m && +m[1] === st.unit; });
  }
  function planRow(p) {
    var f = 'lesson-plans/' + esc(p.file);
    return '<div class="os-row"><b>' + esc(p.title) + '</b><small>' + esc(p.grade) + '</small><span class="os-acts"><a class="os-btn" href="' + f + '.pdf" target="_blank" rel="noopener">PDF</a>' + (p.word ? '<a class="os-btn" href="' + f + '.docx" download>Word</a>' : '') + '</span></div>';
  }
  function printBody() {
    var l = PRINT.concat(byState('new').filter(function (x) { return x.kind === 'print'; })).filter(fits).filter(function (x) { return !st.unit || x.u === st.unit; }), out = '';
    ['New', 'Saturday speaking', 'Homework', 'Worksheets', 'Quizzes', 'Booklets', 'Class papers'].forEach(function (g) { var m = l.filter(function (x) { return x.group === g; }); if (m.length) out += head(g) + rows(m); });
    var pl = plans(); if (pl.length) out += '<div id="os-plans"></div>' + head('Lesson plans', 'PDF and Word') + '<div class="os-rows">' + pl.map(planRow).join('') + '</div>';
    if (!st.unit && root.openTextbookViewer) out += head('Textbook') + '<p class="os-note"><button type="button" class="os-btn" data-book="' + st.grade + '">Open Global Readings ' + (st.grade === 4 ? 3 : 2) + '</button></p>';
    return out || '<p class="os-empty">Nothing to print for Unit ' + st.unit + ' yet. Choose All units to see every paper.</p>';
  }

  function olderBody() {
    var l = byState('older').filter(fits), rem = registered().filter(function (x) { return x.state === 'removed'; }), out = '<p class="os-note"><button type="button" class="os-btn" data-tab="lessons">Back to Lessons</button> Lessons from October and November. They follow the book and still work.</p>';
    [1, 2, 3, 4, 5, 0].forEach(function (u) { if (st.unit && u !== st.unit) return; var m = l.filter(function (x) { return x.u === u; }); if (m.length) out += head(u ? 'Unit ' + u : 'Any unit') + rows(m); });
    if (!st.unit && rem.length) {
      rem.forEach(function (x) { x.why = C.REMOVED[C.norm(x.route)] || ''; });
      out += '<details class="os-rem"><summary>Taken off the platform (' + rem.length + ')</summary><p class="os-note">These are no longer in any menu or in Search. Look at one last time before you delete them.</p>' + rows(rem) + '</details>';
    }
    return out;
  }
  function searchBody() {
    var w = st.q.toLowerCase().split(/\s+/).filter(Boolean), names = {}; C.SECTIONS.forEach(function (s) { names[s[0]] = s[1]; });
    var hit = every().filter(function (x) {
      var h = (x.title + ' ' + (names[x.sec] || '') + ' ' + (x.group || '') + ' ' + x.kind + (x.u ? ' unit ' + x.u : '') + (x.g ? ' grade ' + x.g : '') + ' ' + x.route).toLowerCase();
      return w.every(function (k) { return h.indexOf(k) >= 0; });
    });
    var pl = (root.LESSON_PLANS || []).filter(function (p) { var h = (p.title + ' ' + p.grade + ' lesson plan').toLowerCase(); return w.every(function (k) { return h.indexOf(k) >= 0; }); });
    var pic = hit.filter(function (x) { return x.kind !== 'print' && x.state !== 'older'; }), list = hit.filter(function (x) { return pic.indexOf(x) < 0; });
    if (!hit.length && !pl.length) return '<p class="os-empty">Nothing found for “' + esc(st.q) + '”. Try one word, such as bowling, forest or quiz.</p>';
    return (pic.length ? head('Games and lessons', pic.length + ' found') + grid(pic) : '') + (list.length ? head('Print and older lessons') + rows(list) : '') + (pl.length ? head('Lesson plans') + '<div class="os-rows">' + pl.map(planRow).join('') + '</div>' : '');
  }
  function body() { return st.q.trim() ? searchBody() : st.tab === 'lessons' ? lessonsBody() : st.tab === 'print' ? printBody() : st.tab === 'older' ? olderBody() : gamesBody(); }

  /* ---------- page ---------- */
  function seg(attr, v, label, on) { return '<button type="button" data-' + attr + '="' + v + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
  function html() {
    var u = unitInfo(), tab = st.tab === 'older' ? 'lessons' : st.tab;
    return '<div class="os"><div class="os-top"><div class="os-seg tabs">' + seg('tab', 'games', 'Games', tab === 'games') + seg('tab', 'lessons', 'Lessons', tab === 'lessons') + seg('tab', 'print', 'Print', tab === 'print') + '</div>' +
      '<div class="os-seg">' + seg('grade', 3, 'Grade 3', st.grade === 3) + seg('grade', 4, 'Grade 4', st.grade === 4) + '</div>' +
      '<input type="search" class="os-q" placeholder="Search games, lessons, worksheets" aria-label="Search games, lessons and worksheets" value="' + esc(st.q) + '"></div>' +
      '<div class="os-top"><div class="os-seg units">' + seg('unit', 0, 'All<span class="os-w"> units</span>', !st.unit) + [1, 2, 3, 4, 5, 6].map(function (n) { return seg('unit', n, '<span class="os-w">Unit </span>' + n, st.unit === n); }).join('') + '</div>' +
      '<span class="os-now">' + esc(u ? 'Unit ' + u.unit + ': ' + u.title : st.tab === 'games' ? 'Questions from every unit' : '') + '</span></div>' +
      (st.tab === 'games' ? '<div class="os-chips">' + seg('sec', 'all', 'All games', st.sec === 'all') + C.SECTIONS.map(function (s) { return seg('sec', s[0], s[1], st.sec === s[0]); }).join('') + '</div>' : '') +
      '<div class="os-body">' + body() + '</div></div>';
  }
  function css() {
    if (document.getElementById('os-css')) return;
    var e = document.createElement('style'); e.id = 'os-css';
    e.textContent = '.os{max-width:1640px;margin:0 auto;color:#3B2A1A;font-family:Nunito,"Segoe UI",system-ui,sans-serif;font-size:17px}.os *{box-sizing:border-box}.os button,.os input,html body .os h2,html body .os h3{font-family:inherit!important;letter-spacing:0}' +
      '.os-top{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-bottom:12px}' +
      '.os-seg{display:flex;flex-wrap:wrap;gap:4px;background:#F3EAD7;padding:4px;border-radius:16px}.os-seg button{min-height:48px;padding:0 18px;border:0;border-radius:12px;background:transparent;color:#3B2A1A;font-weight:800;font-size:17px;cursor:pointer}.os-seg button.on{background:#1C7A7A;color:#fff}.os-seg.tabs button{font-size:19px;padding:0 24px}.os-seg.units button{padding:0 15px}' +
      '.os-q{flex:1 1 260px;min-height:56px;padding:0 18px;border:2px solid #E4D6BA;border-radius:16px;background:#fff;color:#3B2A1A;font-size:17px;font-weight:700}.os-q::placeholder{color:#6B5844;opacity:1}' +
      '.os-w{white-space:pre}.os-now{font-weight:800;color:#5C4A38}.os-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}.os-chips button{min-height:44px;padding:0 16px;border:2px solid #E4D6BA;border-radius:999px;background:#fff;color:#3B2A1A;font-weight:800;font-size:16px;cursor:pointer}.os-chips button.on{background:#3B2A1A;border-color:#3B2A1A;color:#fff}' +
      '.os-h{margin:24px 0 10px;font-size:23px;font-weight:900;line-height:1.2;color:#3B2A1A}.os-h span{font-size:16px;font-weight:700;color:#6B5844;margin-left:8px}' +
      '.os-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}.os-card{position:relative;background:#fff;border-radius:18px;box-shadow:0 2px 10px rgba(59,42,26,.1);overflow:hidden;transition:transform .16s ease}.os-card:hover{transform:translateY(-3px)}.os-card:active{transform:scale(.98)}' +
      '.os-go{display:block;height:100%;color:inherit;text-decoration:none;padding-bottom:12px}.os-pic{display:block;aspect-ratio:16/9;background:#CFE6E2;overflow:hidden}.os-pic img{display:block;width:100%;height:100%;object-fit:cover}.os-go b{display:block;margin:10px 14px 2px;font-size:18px;line-height:1.22;font-weight:900}.os-go small{display:block;margin:0 14px;font-size:14.5px;font-weight:700;color:#6B5844}' +
      '.os-star{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;cursor:pointer;display:grid;place-items:center;color:#3B2A1A}.os-star svg{box-sizing:content-box;padding:7px;border-radius:50%;background:rgba(255,255,255,.9);fill:none}.os-star.on svg{fill:#F4B860;color:#8A5A1E}' +
      '.os-units{display:grid;grid-template-columns:repeat(auto-fill,minmax(430px,1fr));gap:18px}.os-unit{display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 2px 10px rgba(59,42,26,.1)}.os-unit>.os-pic{aspect-ratio:21/9}.os-ub{padding:14px 16px 16px;display:flex;flex-direction:column;flex:1}.os-unit h3{margin:0;font-size:21px;font-weight:900;color:#3B2A1A}.os-unit p{margin:4px 0 12px;font-size:16px;color:#5C4A38}.os-unit .os-acts{margin-top:auto}' +
      '.os-unit.big{flex-direction:row}.os-unit.big>.os-pic{flex:0 0 34%;aspect-ratio:auto;position:relative;min-height:210px}.os-unit.big>.os-pic img{position:absolute;inset:0}.os-unit.big h3{font-size:27px}.os-unit.big .os-ub{padding:22px}' +
      '.os-acts{display:flex;flex-wrap:wrap;gap:8px}.os-btn{display:inline-flex;align-items:center;min-height:46px;padding:0 16px;border:2px solid #E4D6BA;border-radius:13px;background:#FFFBF2;color:#3B2A1A;font-weight:800;font-size:16px;text-decoration:none;cursor:pointer}.os-btn.main{background:#1C7A7A;border-color:#1C7A7A;color:#fff}.os-btn:hover{border-color:#C99A3B}' +
      '.os-rows{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px}.os-row{display:flex;flex-direction:column;justify-content:center;gap:2px;min-height:64px;padding:10px 16px;background:#fff;border-radius:14px;color:#3B2A1A;text-decoration:none;box-shadow:0 1px 5px rgba(59,42,26,.1)}.os-row b{font-size:17px;line-height:1.25}.os-row small{font-size:14.5px;font-weight:700;color:#6B5844}.os-row .os-acts{margin-top:6px}' +
      '.os-note{margin:18px 0 0;font-size:16px;color:#5C4A38}.os-empty{padding:40px 20px;text-align:center;font-size:18px;color:#5C4A38}.os-rem{margin-top:28px}.os-rem summary{min-height:44px;font-weight:800;cursor:pointer}.os-rem .os-note{margin:4px 0 12px}' +
      '.os button:focus-visible,.os a:focus-visible,.os input:focus-visible,.os summary:focus-visible{outline:3px solid #FF5A1F;outline-offset:2px}@media(prefers-reduced-motion:reduce){.os-card{transition:none}}' +
      '@media(max-width:760px){.os{font-size:16px}.os-seg{width:100%}.os-seg button{flex:1;padding:0 8px!important;font-size:16px!important}.os-seg.units button{flex:1 0 22%}.os-chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.os-chips button{flex:none}.os-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.os-go b{font-size:16px;margin:8px 10px 2px}.os-go small{margin:0 10px}.os-units,.os-rows{grid-template-columns:minmax(0,1fr)}.os-unit.big{flex-direction:column}.os-unit.big>.os-pic{flex:none;min-height:0;aspect-ratio:16/9}.os-w{display:none}.os-seg.units{flex-wrap:nowrap}.os-seg.units button{flex:1 1 0;padding:0!important}}';
    document.head.appendChild(e);
  }
  function fresh() { if (host) { var y = host.querySelector('.os-body'); if (y) y.innerHTML = body(); } }
  function paint() { if (host) host.innerHTML = html(); }
  function onClick(ev) {
    var t = ev.target.closest('[data-tab],[data-grade],[data-unit],[data-sec],[data-star],[data-copy],[data-book],a[data-r]'); if (!t || !host || !host.contains(t) || !t.closest('.os')) return;   /* the same box shows other pages too */
    var d = t.dataset;
    if (d.r != null) { var r = C.norm(d.r); st.recent = [r].concat(st.recent.filter(function (x) { return x !== r; })).slice(0, 8); save(); return; }
    if (d.star != null) { var s = C.norm(d.star); if (st.stars[s]) delete st.stars[s]; else st.stars[s] = 1; save(); fresh(); return; }
    if (d.copy) { copyLink(d.copy); return; }
    if (d.book) { root.openTextbookViewer(1, d.book === '4' ? 'book-global-readings-3' : 'book-global-readings-2'); return; }
    if (d.tab) { st.tab = d.tab; st.q = ''; } else if (d.grade) { st.grade = +d.grade; st.unit = st.units[st.grade] || 0; } else if (d.sec) st.sec = d.sec;
    else if (d.unit != null) { st.unit = +d.unit; st.units[st.grade] = st.unit; save(); }
    paint();
  }
  function copyLink(id) {
    var url = new URL('studio/home.html?unit=' + encodeURIComponent(id), String(location.href).split('#')[0]).href;
    function ok() { copied = id; fresh(); setTimeout(function () { if (copied === id) { copied = ''; if (!st.q) fresh(); } }, 2200); }
    function ask() { if (root.prompt) root.prompt('Copy this home link:', url); }
    try { navigator.clipboard.writeText(url).then(ok, ask); } catch (e) { ask(); }
  }
  function render(container, tab) {
    if (!container) return;
    css(); host = container; if (tab) st.tab = tab;
    var g = classGrade(); if (g && g !== st.cls) { st.cls = g; st.grade = g; st.unit = st.units[g] || 0; }
    if (!st.grade) { st.grade = 3; st.unit = st.units[3] || 0; }
    paint();
    if (!container.__os) {
      container.__os = 1;
      container.addEventListener('click', onClick);
      container.addEventListener('input', function (ev) { if (ev.target.classList && ev.target.closest('.os') && ev.target.classList.contains('os-q')) { st.q = ev.target.value; fresh(); } });
    }
  }
  function open(tab) { var v = tab === 'games' ? 'shelf' : 'library'; st.q = ''; pending = tab; if (root.switchView) root.switchView(v); }
  var pending = '';
  function shelfView(c) { render(c, 'games'); }
  function libraryView(c) { render(c, pending && pending !== 'games' ? pending : (st.tab === 'games' ? 'lessons' : st.tab)); pending = ''; }

  /* every old door leads here */
  function install() {
    root.PlatformViews = root.PlatformViews || {};
    root.PlatformViews.shelf = shelfView; root.PlatformViews.library = libraryView; root.PlatformViews['lesson-archive'] = function (c) { render(c, 'older'); };
    root.renderGameShelf = shelfView;
    if (root.LibraryController) { root.LibraryController.render = libraryView; root.LibraryController.updateView = function () { if (host && document.contains(host) && host.querySelector('.os')) paint(); }; }
    var map = { plans: 'print', games: 'games' };
    root.LibraryShelf = { openTab: function (t) { open(map[t] || 'lessons'); }, setTab: function () {}, install: function () {} };
    root.EAAJourneyLibrary = { render: libraryView, openJourney: function (g) { if (g === 3 || g === 4) st.grade = g; open('lessons'); }, openArchive: function (t) { open(t === 'plans' ? 'print' : 'older'); } };
  }
  root.OneShelf = { render: render, open: open, state: st };
  install();
  document.addEventListener('DOMContentLoaded', install); root.addEventListener('load', install); document.addEventListener('eaa:ready', install);
})(typeof window !== 'undefined' ? window : globalThis);
