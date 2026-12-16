/* Library shelf: Unified Hub 2 ("Lessons & Games").
   Connects interactive lessons, unit reviews, quizzes, printables, Smartboard Games & Game Maker,
   and downloadable Word/PDF Lesson Plans in one clean Tines Bento hub. */
(function (root) {
  'use strict';
  var KEY = 'eaa_lib_shelf';
  var TABS = [
    ['week', '📌 Current Unit (Unit 5)'],
    ['games', '🎮 Smartboard Games'],
    ['plans', '📋 Lesson Plans (Word & PDF)'],
    ['g3', '🎒 Grade 3 Lessons'],
    ['g4', '🎓 Grade 4 Lessons'],
    ['else', '📚 Textbook Anthology']
  ];
  var KINDS = [
    ['all', 'All Items'],
    ['lessons', '📖 Lessons & Reviews'],
    ['quizzes', '📝 Quizzes & Printables'],
    ['homework', '🏠 Homework & Songs']
  ];
  var tab = 'week', kindFilter = 'all', q = '';
  try {
    var s = localStorage.getItem(KEY);
    if (s && TABS.some(function (t) { return t[0] === s; })) tab = s;
  } catch (e) { /* storage may be blocked */ }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function catalog() { return (root.Timetable && root.Timetable.catalog) || []; }
  function plansList() { return root.LESSON_PLANS || []; }
  function isAlice(c) { return /alice|tea party/i.test(c.id + ' ' + c.title); }
  function unitOf(c) {
    if (c && c.unit != null) return Number(c.unit);
    var m = /Unit\s*(\d)/i.exec((c && c.title) || '');
    return m ? +m[1] : 0;
  }
  function addedOf(c) { return c.added || '2000-01-01'; }

  function matchKind(c, kf) {
    if (!kf || kf === 'all') return true;
    var k = c.kind || 'lesson';
    if (kf === 'lessons') return k === 'lesson' || k === 'review';
    if (kf === 'quizzes') return k === 'quiz' || k === 'printable';
    if (kf === 'homework') return k === 'homework' || k === 'song';
    return true;
  }

  function items(ignoreKind) {
    var LC = root.LibraryCurate;
    var list = catalog().filter(function (c) {
      if (!c || !c.route || c.kind === 'game' || c.kind === 'nav') return false;
      if (c.id === 'treasure-planet-3d' || /^practice-island/i.test(String(c.id || '')) || /(?:treasure-planet|practice-island)/i.test(String(c.route || ''))) return false;
      if (LC && LC.isOld && LC.isOld(c) && !(LC.isBack && LC.isBack(c.id))) return false;
      return true;
    });
    if (!ignoreKind && kindFilter !== 'all') {
      list = list.filter(function (c) { return matchKind(c, kindFilter); });
    }
    var needle = q.trim().toLowerCase();
    if (needle) {
      list = list.filter(function (c) {
        return (c.title + ' ' + c.id + ' ' + (c.kind || '')).toLowerCase().indexOf(needle) >= 0;
      });
    }
    return list;
  }

  function forTab(t, ignoreKind) {
    if (t === 'games') {
      return root.ClassMode && root.ClassMode.shelfCount ? { length: root.ClassMode.shelfCount() } : [];
    }
    if (t === 'plans') {
      return plansList();
    }
    var list = items(ignoreKind);
    if (t === 'week') {
      var weekAgo = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
      return list.filter(function (c) { return unitOf(c) === 5 || addedOf(c) >= weekAgo; });
    }
    if (t === 'alice') return list.filter(isAlice);
    var g = t === 'g3' ? 3 : 4;
    return list.filter(function (c) { return !isAlice(c) && (!c.g || c.g === g); });
  }

  function teachingSequence(a, b) {
    var uA = unitOf(a), uB = unitOf(b);
    if (uA !== uB) return uB - uA;
    var gA = a.g || 9, gB = b.g || 9;
    if (gA !== gB) return gA - gB;
    return (a.order || 99) - (b.order || 99);
  }

  var KIND_BADGE = {
    lesson:    { label: 'LESSON',    bg: '#E3F1EE', fg: '#0F5257' },
    review:    { label: 'REVIEW',    bg: '#FFF1C9', fg: '#8A5A1E' },
    quiz:      { label: 'QUIZ',      bg: '#FFE4EC', fg: '#9F1239' },
    printable: { label: 'PRINTABLE', bg: '#D9F7EA', fg: '#065F46' },
    homework:  { label: 'HOMEWORK',  bg: '#E3F1EE', fg: '#0F5257' },
    song:      { label: 'SONG',      bg: '#FFF1C9', fg: '#8A5A1E' }
  };

  function matchingPlan(route) {
    if (!route) return null;
    var clean = String(route).split('?')[0];
    var list = plansList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].launch && (list[i].launch === route || String(list[i].launch).split('?')[0] === clean)) {
        return list[i];
      }
    }
    return null;
  }

  function card(c) {
    var fresh = Date.now() - new Date(addedOf(c)).getTime() < 8 * 86400000;
    var g = c.g ? '<span class="ls-g">Grade ' + c.g + '</span>' : '<span class="ls-g">All Grades</span>';
    var u = unitOf(c);
    var uPill = u ? '<span class="ls-u">Unit ' + u + '</span>' : '';
    var kb = KIND_BADGE[c.kind || 'lesson'] || KIND_BADGE.lesson;
    var kindPill = '<span class="ls-k" style="background:' + kb.bg + ';color:' + kb.fg + '">' + kb.label + '</span>';
    var plan = matchingPlan(c.route);
    var planPill = plan ? '<span class="ls-k" style="background:#fff3d6;color:#7a4500;border:1.5px solid #f0c975" onclick="event.preventDefault();event.stopPropagation();window.open(\'lesson-plans/' + esc(plan.file) + '.pdf\',\'_blank\')" title="Open PDF Lesson Plan">📄 Plan PDF</span>' : '';
    return '<a class="ls-card" href="' + esc(c.route) + '">' +
      '<span class="ls-ic">' + esc(c.icon || '📖') + '</span>' +
      '<span class="ls-tx"><b>' + esc(c.title) + '</b>' +
      '<small class="ls-meta">' + g + uPill + kindPill + planPill + '</small></span>' +
      (fresh ? '<em>NEW</em>' : '') +
      '<i>▶</i></a>';
  }

  function renderPlansBody() {
    var list = plansList();
    var needle = q.trim().toLowerCase();
    if (needle) {
      list = list.filter(function (p) {
        return (p.title + ' ' + p.grade + ' ' + p.file).toLowerCase().indexOf(needle) >= 0;
      });
    }
    var now = Date.now();
    if (!list.length) return '<div class="ls-empty">No lesson plans match your search.</div>';
    return '<div class="lp-section">' +
      '<div class="lp-head" style="margin-bottom:14px"><h2 style="margin:0 0 4px;font-size:1.25rem">📋 Official Lesson Plans (PDF &amp; Word)</h2><span style="font-size:.88rem">Ready to print or send to the headteacher, linked directly to each interactive smartboard lesson.</span></div>' +
      '<div class="lp-grid">' + list.map(function (p) {
        var isNew = now - new Date(p.date).getTime() < 7 * 86400000;
        return '<div class="lp-card"><div class="lp-top" style="display:flex;gap:6px;align-items:center"><span class="ls-g">' + esc(p.grade) + '</span>' + (p.kind ? '<span class="ls-u">' + esc(p.kind) + '</span>' : '') + (isNew ? '<span class="ls-k" style="background:#d9f7ea;color:#065f46;border:1.5px solid #8ee4c2;margin-left:auto">NEW</span>' : '') + '</div>' +
          '<b>' + esc(p.title) + '</b><small>' + new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</small>' +
          '<div class="lp-btns" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px"><a class="tines-tab-btn" style="text-decoration:none;padding:6px 12px;font-size:.8rem" href="lesson-plans/' + esc(p.file) + '.pdf" target="_blank" rel="noopener">📄 PDF</a>' +
          (p.word ? '<a class="tines-tab-btn" style="text-decoration:none;padding:6px 12px;font-size:.8rem" href="lesson-plans/' + esc(p.file) + '.docx" download>📝 Word</a>' : '') +
          (p.launch ? '<a class="tines-tab-btn is-active" style="text-decoration:none;padding:6px 12px;font-size:.8rem" href="' + esc(p.launch) + '">▶ Open Lesson</a>' : '') + '</div></div>';
      }).join('') + '</div></div>';
  }

  function body() {
    if (tab === 'games') {
      return '<div id="ls-games-host">' + (root.ClassMode && root.ClassMode.shelfHtml ? root.ClassMode.shelfHtml(true) : '<div class="ls-empty">Games Shelf is loading…</div>') + '</div>';
    }
    if (tab === 'plans') {
      return renderPlansBody();
    }
    var list = forTab(tab, false);
    if (!list.length) return '<div class="ls-empty">No lessons or resources match' + (q ? ' “' + esc(q) + '”' : ' this filter') + '.</div>';
    if (tab === 'alice') {
      return '<div class="ls-grid">' + list.slice().sort(teachingSequence).map(card).join('') + '</div>';
    }
    if (tab === 'week') {
      var g3List = list.filter(function (c) { return c.g === 3; }).sort(teachingSequence);
      var g4List = list.filter(function (c) { return c.g === 4; }).sort(teachingSequence);
      var allList = list.filter(function (c) { return !c.g; }).sort(teachingSequence);
      var out = '';
      if (g3List.length) out += '<h3 class="ls-h">🎒 Grade 3 — Unit 5: Let’s Go Back <span>' + g3List.length + '</span></h3><div class="ls-grid">' + g3List.map(card).join('') + '</div>';
      if (g4List.length) out += '<h3 class="ls-h">🎓 Grade 4 — Unit 5: Make Some Noise <span>' + g4List.length + '</span></h3><div class="ls-grid">' + g4List.map(card).join('') + '</div>';
      if (allList.length) out += '<h3 class="ls-h">🌟 All Grades — Classroom Reset & Promises <span>' + allList.length + '</span></h3><div class="ls-grid">' + allList.map(card).join('') + '</div>';
      return out + '<div style="margin-top:18px"><button type="button" class="tines-tab-btn" onclick="switchView(\'lesson-archive\')">📦 Old lessons: Units 1–4, Halloween, Alice</button></div>';
    }
    var groups = {};
    list.forEach(function (c) {
      var u = unitOf(c);
      (groups[u] = groups[u] || []).push(c);
    });
    var unitTitles = {
      5: '📙 Unit 5 — Current Unit',
      4: '📘 Unit 4',
      3: '📘 Unit 3 — Complete Unit (Lessons 1 → 5 → Review → Quiz)',
      2: '📘 Unit 2 — Complete Unit (Lessons 1 → 3 → Review & Song)',
      1: '📘 Unit 1 — Complete Unit (Lessons 1 → 4)',
      0: '🌟 Classroom Reset, Karaoke & Extras'
    };
    return Object.keys(groups).map(Number).sort(function (a, b) {
      return (b || -1) - (a || -1);
    }).map(function (u) {
      var sorted = groups[u].slice().sort(teachingSequence);
      return '<h3 class="ls-h">' + (unitTitles[u] || ('📘 Unit ' + u)) + ' <span>' + sorted.length + '</span></h3>' +
        '<div class="ls-grid">' + sorted.map(card).join('') + '</div>';
    }).join('');
  }

  var CSS = '.ls{max-width:1240px;margin:0 auto;padding:6px 8px 120px;color:#3B2A1A}' +
    '.ls-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}' +
    '.ls h1{margin:0 0 2px;font-size:1.65rem;color:#3B2A1A}.ls .ls-sub{color:#5C4A38;margin:0;font-size:.92rem}' +
    '.ls-goto-games{border:2px solid #094545;border-bottom:4px solid #073636;background:#0F6E6E;color:#fff;font:800 .9rem inherit;border-radius:13px;padding:10px 18px;cursor:pointer;transition:transform .15s cubic-bezier(.175,.885,.32,1.275)}' +
    '.ls-goto-games:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.ls-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px}' +
    '.ls-tab{border:1.5px solid #E4D6BA;border-bottom:4px solid #C99A3B;background:#FFF8E8;color:#3B2A1A;font:800 .9rem inherit;border-radius:13px;padding:9px 15px;cursor:pointer;transition:transform .15s cubic-bezier(.175,.885,.32,1.275)}' +
    '.ls-tab:active{transform:translateY(3px);border-bottom-width:1px}.ls-tab.on{background:#0F6E6E;border-color:#094545;border-bottom-color:#073636;color:#FFFFFF}.ls-tab span{opacity:.88;font-weight:700;margin-left:4px}' +
    '.ls-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 14px}' +
    '.ls-kinds{display:flex;gap:6px;flex-wrap:wrap}' +
    '.ls-kbtn{border:1.5px solid #E4D6BA;border-bottom:3px solid #C99A3B;background:#FFF8E8;color:#3B2A1A;font:700 .84rem inherit;border-radius:11px;padding:7px 13px;cursor:pointer;transition:transform .12s}' +
    '.ls-kbtn:active{transform:translateY(2px);border-bottom-width:1px}.ls-kbtn.on{background:#0F6E6E;border-color:#094545;border-bottom-color:#073636;color:#FFFFFF;font-weight:800}' +
    '.ls-q{width:min(400px,100%);min-width:min(280px,100%);background:#FFFFFF;border:2px solid #E4D6BA;border-bottom:4px solid #C99A3B;border-radius:12px;color:#3B2A1A;padding:8px 12px;font:inherit;margin-left:auto}' +
    '.ls-q::placeholder{color:#5C4A38;opacity:.85}' +
    '.ls-h{margin:22px 0 10px;font-size:1.15rem;color:#3B2A1A;display:flex;align-items:center;gap:8px}.ls-h span{background:#E3F1EE;color:#0F5257;border:1px solid #9AD0C8;border-radius:99px;padding:2px 10px;font-weight:800;font-size:.78rem}' +
    '.ls-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}' +
    '.ls-card{position:relative;display:flex;align-items:center;gap:12px;background:#FFFFFF;border:1.5px solid #E4D6BA;border-bottom:4px solid #C99A3B;border-radius:16px;padding:14px;text-decoration:none;color:#3B2A1A;box-shadow:0 3px 12px rgba(59,42,26,.06);transition:transform .14s cubic-bezier(.175,.885,.32,1.275),border-color .14s}' +
    '.ls-card:hover{border-color:#C99A3B;transform:translateY(-2px)}.ls-card:active{transform:translateY(3px);border-bottom-width:2px}' +
    '.ls-ic{font-size:2.1rem;flex:none;width:48px;height:48px;border-radius:12px;background:#FFF1C9;border:1px solid #E4D6BA;display:flex;align-items:center;justify-content:center}.ls-tx{flex:1;min-width:0}.ls-tx b{display:block;font-size:.96rem;line-height:1.3;margin-bottom:5px;color:#3B2A1A}' +
    '.ls-meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.ls-g{background:#E3F1EE;color:#0F5257;border-radius:6px;padding:2px 7px;font-weight:800;font-size:.68rem}' +
    '.ls-u{background:#FAF6EE;color:#5C4A38;border:1px solid #E4D6BA;border-radius:6px;padding:2px 7px;font-weight:800;font-size:.68rem}' +
    '.ls-k{border-radius:6px;padding:2px 7px;font-weight:800;font-size:.66rem;letter-spacing:.02em}' +
    '.ls-card em{position:absolute;top:8px;right:10px;background:#2fc58a;color:#2B1D12;border-radius:8px;font-style:normal;font-weight:800;font-size:.66rem;padding:1px 7px}.ls-card i{font-style:normal;color:#0F6E6E;font-size:1.15rem;font-weight:800}' +
    '.ls-empty{padding:40px;text-align:center;color:#5C4A38;background:#FFF8E8;border:1.5px solid #E4D6BA;border-radius:16px}' +
    '@media(max-width:768px){.ls-top{gap:8px}.ls h1{font-size:1.22rem}.ls .ls-sub{font-size:.8rem}.ls-goto-games{width:100%;text-align:center;padding:8px 14px;font-size:.84rem}.ls-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:6px;margin:6px 0;padding-bottom:3px}.ls-tabs::-webkit-scrollbar{display:none}.ls-tab{flex:0 0 auto;white-space:nowrap;padding:8px 12px;font-size:.82rem}.ls-bar{gap:6px;margin:4px 0 10px}.ls-kinds{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;width:100%;padding-bottom:2px}.ls-kinds::-webkit-scrollbar{display:none}.ls-kbtn{flex:0 0 auto;white-space:nowrap;padding:6px 10px;font-size:.78rem}.ls-q{width:100%;margin-left:0;padding:7px 10px;font-size:.86rem}.ls-grid{grid-template-columns:1fr;gap:9px}.ls-card{padding:11px 12px}.ls-ic{font-size:1.65rem;width:42px;height:42px}}';

  function ensureCss() {
    if (!document.getElementById('ls-css')) {
      var st = document.createElement('style');
      st.id = 'ls-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
  }

  function paint(container) {
    ensureCss();
    var tabs = TABS.map(function (t) {
      var n = t[0] === 'else' ? '' : ' <span>' + forTab(t[0], true).length + '</span>';
      return '<button type="button" class="ls-tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + n + '</button>';
    }).join('');
    var kinds = KINDS.map(function (k) {
      return '<button type="button" class="ls-kbtn' + (k[0] === kindFilter ? ' on' : '') + '" data-k="' + k[0] + '">' + k[1] + '</button>';
    }).join('');
    var showLessonBar = tab !== 'else' && tab !== 'games' && tab !== 'plans';
    var showPlansSearch = tab === 'plans';
    container.innerHTML = '<div class="ls">' +
      '<div class="ls-top"><div><h1>📖 Lessons, Games &amp; Curriculum Plans</h1><p class="ls-sub">Interactive smartboard lessons, unit reviews, all the games, and printable Word/PDF lesson plans — connected in one place.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="ls-goto-games" onclick="if(window.openGameMaker)openGameMaker();else location.href=\'game-maker/index.html\'">🎮 Open All Games →</button>' +
      '</div></div>' +
      '<div class="ls-tabs">' + tabs + '</div>' +
      (showLessonBar ? '<div class="ls-bar"><div class="ls-kinds">' + kinds + '</div><input class="ls-q" id="ls-q" type="search" placeholder="Search lessons or quizzes…" value="' + esc(q) + '"></div>' : '') +
      (showPlansSearch ? '<div class="ls-bar"><input class="ls-q" id="ls-q" type="search" style="margin-left:0" placeholder="Search lesson plans by unit or grade…" value="' + esc(q) + '"></div>' : '') +
      '<div id="ls-body">' + (tab === 'else' ? '' : body()) + '</div></div>';
    [].forEach.call(container.querySelectorAll('.ls-tab'), function (b) {
      b.addEventListener('click', function () {
        var nextTab = b.getAttribute('data-t');
        if (nextTab === 'games') {
          if (root.openGameMaker) root.openGameMaker();
          else location.href = 'game-maker/index.html';
          return;
        }
        tab = nextTab;
        try { localStorage.setItem(KEY, tab); } catch (e) { /* ignore */ }
        render(container);
      });
    });
    [].forEach.call(container.querySelectorAll('.ls-kbtn'), function (b) {
      b.addEventListener('click', function () {
        kindFilter = b.getAttribute('data-k') || 'all';
        render(container);
      });
    });
    var qi = container.querySelector('#ls-q');
    if (qi) {
      qi.addEventListener('input', function () {
        q = qi.value;
        var bd = container.querySelector('#ls-body');
        if (bd) bd.innerHTML = body();
      });
    }
  }

  function dedupeGamesHost(rootEl) {
    var host = rootEl && rootEl.querySelector ? (rootEl.querySelector('#ls-games-host') || rootEl) : null;
    if (!host) return;
    var spot = host.querySelector('.cm-spotlight');
    var grid = host.querySelector('.cm-cards');
    if (!spot || !grid) return;
    var seen = {};
    [].forEach.call(spot.querySelectorAll('a[href]'), function (a) { seen[a.getAttribute('href')] = 1; });
    [].forEach.call(grid.querySelectorAll('a.cm-card[href]'), function (c) {
      if (seen[c.getAttribute('href')]) c.remove();
    });
  }
  var orig = null;
  function render(container) {
    if (tab !== 'else') {
      paint(container);
      if (tab === 'games') dedupeGamesHost(container);
      return;
    }
    paint(container);
    var host = document.createElement('div');
    container.querySelector('#ls-body').appendChild(host);
    if (orig) orig(host);
  }
  function install() {
    var lc = root.LibraryController;
    if (!lc) return false;
    if (lc.__shelf) return true;
    orig = lc.render.bind(lc);
    lc.render = render;
    lc.__shelf = true;
    return true;
  }
  if (!install()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
    root.addEventListener('load', install, { once: true });
    document.addEventListener('eaa:ready', install, { once: true });
  }
  root.LibraryShelf = {
    setTab: function (t) { tab = t; try { localStorage.setItem(KEY, tab); } catch (e) { /* ignore */ } },
    openTab: function (t) {
      tab = t;
      try { localStorage.setItem(KEY, tab); } catch (e) { /* ignore */ }
      if (root.switchView) root.switchView('library');
    },
    install: install
  };
})(window);
