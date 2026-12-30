/* Platform layout (29 Nov 2026, docs/PLATFORM_REPLAN.md): ONE menu = the Dock (js/island-shell.js).
   PLACES below mirror the Dock so the old sidebar ("Old layout") and the Class Mode rail say the same thing.
   Retired from every menu: Harbour Story Quest / Practice Island, Treasure Planet 3D (files kept).
   (Earlier: 9 Nov 2026 six places instead of a long menu.)
   ▶️ Today · 📺 Class Board (the pupil shop is inside) · 📖 Library · 🪄 Board & Book · 📅 Plan · ⚙️ More
   Also: Search everywhere (🔍 button, Ctrl+K), the Today page, the Board & Book toolbox, the More page and Old lessons.
   Rules for future work are in .claude/skills/platform-structure/SKILL.md. */
(function (root) {
  'use strict';
  function S() { return root.schoolStore || root.store; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jsq(s) { return esc(String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")); }

  /* Crisp 1.8px stroke geometric inline SVGs matching the warm Lantern palette */
  function svgIcon(name, sz) {
    var s = sz || 42;
    var base = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#0F5257" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var paths = {
      boardcode: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/><path d="M10 8h.01M12 8h.01M14 8h.01M10 11.5h.01M12 11.5h.01M14 11.5h.01" stroke="#C99A3B" stroke-width="2.4"/>',
      xpcheck: '<circle cx="11" cy="12" r="8"/><path d="M11 7.5V12l3 2" stroke="#C99A3B"/><path d="m16.5 19 1.8 1.8L22 17"/>',
      doccam: '<path d="M4 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><path d="m17 10 5-3v10l-5-3"/><circle cx="9.5" cy="12" r="2.5" stroke="#C99A3B"/>',
      hwmod: '<path d="M4 19h16"/><rect x="6" y="11" width="3" height="5" rx="1"/><rect x="10.5" y="7" width="3" height="9" rx="1" stroke="#C99A3B"/><rect x="15" y="4" width="3" height="12" rx="1"/>',
      online: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="#1F8A8A" stroke="none"/>',
      mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3m-4 0h8" stroke="#C99A3B"/>',
      bathroom: '<circle cx="9" cy="6" r="2"/><path d="M7 10h4l1 5h-2v5H8v-5H6l1-5Z"/><circle cx="16.5" cy="6" r="2" stroke="#C99A3B"/><path d="M14.5 10h4l1 5h-2v5h-2v-5h-2l1-5Z" stroke="#C99A3B"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4" stroke="#C99A3B"/><circle cx="8.5" cy="14.5" r="1"/><circle cx="12" cy="14.5" r="1"/><circle cx="15.5" cy="14.5" r="1"/>',
      plans: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2" stroke="#C99A3B"/><path d="M9 10h6M9 14h6M9 18h4"/>',
      lantern: '<path d="M9 4h6l1 3H8l1-3Z" stroke="#C99A3B"/><rect x="7" y="7" width="10" height="11" rx="2"/><path d="M12 10v5M9 18l-1 3h8l-1-3"/>',
      settings: '<circle cx="12" cy="12" r="3" stroke="#C99A3B"/><path d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/>',
      archived: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 13h4" stroke="#C99A3B"/>',
      backups: '<path d="M5 4h11l3 3v13H5V4Z"/><rect x="8" y="4" width="7" height="5" stroke="#C99A3B"/><rect x="8" y="13" width="8" height="7"/>',
      layout: '<circle cx="12" cy="12" r="9"/><polygon points="15,9 13,13 9,15 11,11" stroke="#C99A3B"/>',
      library: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" stroke="#C99A3B"/>',
      teacher: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/><path d="M16 4h4v4" stroke="#C99A3B"/>',
      coin: '<circle cx="12" cy="12" r="8" stroke="#C99A3B"/><path d="M12 8v8M9.5 10.5C9.5 9.4 10.6 8.5 12 8.5s2.5.9 2.5 2-.8 1.5-2.5 1.8-2.5.9-2.5 2.2 1.1 2 2.5 2 2.5-.9 2.5-2"/>',
      trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8 20h8" stroke="#C99A3B"/>',
      mystery: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.3-4.3" stroke="#C99A3B"/><path d="M11 8v3"/>',
      box: '<path d="M4 8l8-4 8 4-8 4-8-4Z"/><path d="M4 8v8l8 4 8-4V8M12 12v8" stroke="#C99A3B"/>',
      star: '<polygon points="12,3 14.8,8.7 21,9.6 16.5,14 17.6,20.2 12,17.3 6.4,20.2 7.5,14 3,9.6 9.2,8.7" stroke="#C99A3B"/>',
      planning: '<path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m12.5 7.5 4 4" stroke="#C99A3B"/>'
    };
    return base + (paths[name] || paths.planning) + '</svg>';
  }

  /* Unified Adventure Park Map (7 clean places matching the Dock in js/island-shell.js) */
  var PLACES = [
    { id: 'home', icon: '🏝️', label: 'Island', tip: 'The Class Island: your classroom home', views: ['home'] },
    { id: 'givexp', icon: '⭐', label: 'Give XP', tip: 'Award XP, attendance, timer and fair picker on Class Board', views: ['board', 'classview'] },
    { id: 'today', icon: '🏰', label: 'Today', tip: "Today's lessons and the Week Plan", views: ['today', 'dashboard', 'calendar', 'buzz'] },
    { id: 'games', icon: '🎮', label: 'Games', tip: 'Games, lessons and worksheets in one place', views: ['shelf'] },
    { id: 'tools', icon: '🪄', label: 'Board & Book', tip: 'Smart Board, Magic Book, timer, picker, groups', views: ['tools'] },
    { id: 'shop', icon: '🛍️', label: 'Shop', tip: 'Pupil avatars, outfits, mystery boxes and prizes', views: ['store-pupil', 'store', 'closet', 'rewards', 'monster'] },
    { id: 'more', icon: '☰', label: 'More', tip: 'Planning, Teacher Hub, Library, settings and backups', views: ['more', 'command', 'library', 'curriculum', 'lesson-archive', 'settings', 'archived', 'students', 'attendance', 'classes', 'homework', 'reports', 'store-teacher'] }
  ];
  /* More, in two groups: planning (laptop at home) and settings */
  var MORE = [
    { g: 'plan', v: 'boardcode', icon: svgIcon('boardcode', 22), label: 'Board code', tip: 'On your phone: the 6 numbers for the classroom board' },
    { g: 'plan', v: 'calendar', icon: svgIcon('calendar', 22), label: 'Week Plan', tip: 'Timetable and school calendar' },
    { g: 'plan', v: 'library', icon: svgIcon('library', 22), label: 'Library & Lessons', tip: 'Lessons, games and worksheets by unit' },
    { g: 'plan', v: 'plans', icon: svgIcon('plans', 22), label: 'Lesson Plans', tip: 'Word and PDF lesson plans' },
    { g: 'plan', v: 'command', icon: svgIcon('teacher', 22), label: 'Teacher Hub', tip: 'Pupils, XP history, homework, logs' },
    { g: 'plan', v: 'store-teacher', icon: svgIcon('coin', 22), label: 'Store settings', tip: 'Prices, sales, coins, who bought what' },
    { g: 'plan', v: 'floor', icon: svgIcon('trophy', 22), label: 'Lantern Floor', tip: 'Season 2 picture-word duels: find the Class Champion' },
    { g: 'plan', v: 'hwmod', icon: svgIcon('hwmod', 22), label: 'Homework Monitor', tip: 'Live read-only 4-class Lantern Floor Homework leaderboard' },
    { g: 'plan', v: 'mystery', icon: svgIcon('mystery', 22), label: 'The Missing Light', tip: 'Season 2 4-class weekly mystery board & clues' },
    { g: 'plan', v: 'show', icon: svgIcon('mic', 22), label: 'The Lantern Show', tip: 'Weekly TV show: weather, jokes & Star Chair' },
        { g: 'set', v: 'settings', icon: svgIcon('settings', 22), label: 'School settings', tip: 'Classes, school, devices' },
    { g: 'set', v: 'xpcheck', icon: svgIcon('xpcheck', 22), label: 'XP outside lessons', tip: 'See it, keep it or cancel it' },
    { g: 'set', v: 'archived', icon: svgIcon('archived', 22), label: 'Archived & restore', tip: 'Restore classes, pupils and files' },
    { g: 'set', v: 'season', icon: svgIcon('star', 22), label: 'Seasons', tip: 'Start Season 2, Launch Show & Season 1 Certificates' },
    { g: 'set', v: 'backups', icon: svgIcon('backups', 22), label: 'Backups', tip: 'Daily XP and coins backup' },
    { g: 'set', v: 'layout', icon: svgIcon('layout', 22), label: 'Old layout', tip: 'Switch this device between the island layout and the old sidebar' }
  ];
  function placeOf(view) {
    for (var i = 0; i < PLACES.length; i++) if (PLACES[i].views.indexOf(view) >= 0) return PLACES[i].id;
    return 'more';
  }

  /* ---------------------------------------------------------------- actions */
  var _loadedScripts = {};
  function loadScriptOnce(src, cb) {
    if (_loadedScripts[src] === true) { if (cb) cb(); return; }
    if (Array.isArray(_loadedScripts[src])) { if (cb) _loadedScripts[src].push(cb); return; }
    _loadedScripts[src] = cb ? [cb] : [];
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () {
      var q = _loadedScripts[src];
      _loadedScripts[src] = true;
      if (Array.isArray(q)) q.forEach(function (fn) { try { fn(); } catch (e) {} });
    };
    s.onerror = function () { delete _loadedScripts[src]; };
    document.head.appendChild(s);
  }
  root.loadScriptOnce = loadScriptOnce;

  /* Lazy-load stubs for heavy on-demand tools (saves ~140 KB on cold start) */
  if (!root.VoiceFX) {
    root.VoiceFX = {
      open: function () {
        var args = arguments;
        loadScriptOnce('js/voice-fx.js?v=5', function () { if (root.VoiceFX && root.VoiceFX.open) root.VoiceFX.open.apply(root.VoiceFX, args); });
      },
      toggle: function () {
        var args = arguments;
        loadScriptOnce('js/voice-fx.js?v=5', function () { if (root.VoiceFX && root.VoiceFX.toggle) root.VoiceFX.toggle.apply(root.VoiceFX, args); });
      }
    };
  }
  if (!root.openProgressCheckForClass) {
    root.openProgressCheckForClass = function () {
      var args = arguments;
      loadScriptOnce('js/progress-check.js?v=3.0', function () {
        if (root.openProgressCheckForClass) root.openProgressCheckForClass.apply(root, args);
      });
    };
  }
  if (!root.renderProgressCheckView) {
    root.renderProgressCheckView = function (container) {
      var args = arguments;
      if (container) container.innerHTML = '<div style="padding:32px;text-align:center;font-weight:700;opacity:.75;">Loading Progress Check…</div>';
      loadScriptOnce('js/progress-check.js?v=3.0', function () {
        if (root.renderProgressCheckView) root.renderProgressCheckView.apply(root, args);
      });
    };
  }

  function sw(v) { if (root.switchView) root.switchView(v); }
  function openSeasonUrl(u, clsId) {
    if (!root.EAASeason) return false;
    if (clsId) { try { S().setActiveClass(clsId); } catch (e) { /* optional */ } }
    if (/^season2\/launch\.html/i.test(u) && root.EAASeason.openCeremony) { root.EAASeason.openCeremony(); return true; }
    if (/^season2\/floor\.html/i.test(u) && root.EAASeason.openFloor) { root.EAASeason.openFloor(); return true; }
    if (/^season2\/certificates\.html/i.test(u) && root.EAASeason.openCertificates) { root.EAASeason.openCertificates(); return true; }
    if (/^season2\/mystery\.html/i.test(u) && root.EAASeason.openMystery) { root.EAASeason.openMystery(); return true; }
    if (/^season2\/show\.html/i.test(u) && root.EAASeason.openShow) { root.EAASeason.openShow(); return true; }
    return false;
  }
  function openUrl(u, tab, clsId) {
    if (!tab && openSeasonUrl(u, clsId)) return;
    if (tab) root.open(u, tab); else location.href = u;
  }
  function activeGrade() {
    try { var c = S().getActiveClass && S().getActiveClass(); var m = c && /([34])/.exec((c.name || '') + ' ' + c.id); return m ? Number(m[1]) : 3; } catch (e) { return 3; }
  }
  function go(act, arg, clsId) {
    if (root.closeMobileSidebar) root.closeMobileSidebar();
    switch (act) {
      case 'home': sw('home'); return;
      case 'shop': sw('store-pupil'); return;
      case 'givexp': if (root.IslandShell && root.IslandShell.openGiveXP) root.IslandShell.openGiveXP(); else sw('board'); return;
      case 'games': sw('shelf'); return;
      case 'tools': sw('tools'); return;
      case 'more': sw('more'); return;
      case 'boardcode': if (root.openSmartboardCodeModal) root.openSmartboardCodeModal(); return;
      case 'xpcheck': if (root.EAAXpGuard) root.EAAXpGuard.openReview(); return;
      case 'buzz': sw('buzz'); return;
      case 'season': if (root.EAASeason) root.EAASeason.openSheet(); return;
      case 'ceremony': if (arg) { try { S().setActiveClass(arg); } catch (e) {} } if (root.EAASeason) root.EAASeason.openCeremony(); else openUrl('season2/launch.html'); return;
      case 'certificates': if (arg) { try { S().setActiveClass(arg); } catch (e) {} } if (root.EAASeason) root.EAASeason.openCertificates(); else openUrl('season2/certificates.html'); return;
      case 'floor': if (arg) { try { S().setActiveClass(arg); } catch (e) {} } if (root.EAASeason) root.EAASeason.openFloor(); else openUrl('season2/floor.html'); return;
      case 'hwmod': openUrl('season2/floor-homework.html?mod=1', 'hwmod'); return;
      case 'mystery': if (arg) { try { S().setActiveClass(arg); } catch (e) {} } if (root.EAASeason) root.EAASeason.openMystery(); else openUrl('season2/mystery.html'); return;
      case 'show': if (arg) { try { S().setActiveClass(arg); } catch (e) {} } if (root.EAASeason) root.EAASeason.openShow(); else openUrl('season2/show.html'); return;
      case 'gm':
        if (root.openGameMaker) root.openGameMaker(arg ? { setId: arg } : {});
        else openUrl('game-maker/index.html');
        return;
      case 'island':      /* retired worlds (Harbour Story Quest, Treasure Planet 3D) now open Lantern Island */
      case 'planet3d':
      case 'lantern': openUrl('island/lantern.html?grade=' + activeGrade(), 'lantern'); return;
      case 'layout':
        if (root.IslandShell && root.IslandShell.setLayout) {
          var oldL = root.IslandShell.layout() === 'classic';
          if (root.confirm(oldL ? 'Go back to the island layout (Dock at the bottom) on this device?' : 'Use the old layout (left sidebar, no Dock) on this device?\nYou can switch back from More any time.')) root.IslandShell.setLayout(oldL ? 'island' : 'classic');
        }
        return;
      case 'pairpicker': openUrl('games/pickers/index.html?game=slime'); return;
      case 'plans': sw('library'); setTimeout(function () { if (root.LibraryShelf && root.LibraryShelf.openTab) root.LibraryShelf.openTab('plans'); }, 60); return;
      case 'smartboard': openUrl('smart-board/index.html'); return;
      case 'doccam':
        if (root.DocCamera && root.DocCamera.open) root.DocCamera.open();
        else loadScriptOnce('js/doc-camera.js?v=20261213a', function () {
          if (root.DocCamera && root.DocCamera.open) root.DocCamera.open();
          else openUrl('doc-camera/index.html', 'doccam');
        });
        return;
      case 'book': openUrl('magic-book/index.html?grade=' + (arg || activeGrade())); return;
      case 'timer': if (root.openClassroomToolkitModal) root.openClassroomToolkitModal('timer'); return;
      case 'pick': if (root.ClassMode) root.ClassMode.go('pick'); else sw('board'); return;
      case 'groups': sw('board'); setTimeout(function () { try { root.ClassBoard.groups(); } catch (e) { /* optional */ } }, 400); return;
      case 'sleepy':
        if (root.SleepyMonster && root.SleepyMonster.open) root.SleepyMonster.open();
        else if (root.openSleepyMonster) root.openSleepyMonster();
        else loadScriptOnce('js/sleepy-monster.js?v=20261230xp', function () {
          if (root.SleepyMonster && root.SleepyMonster.open) root.SleepyMonster.open();
          else if (root.openSleepyMonster) root.openSleepyMonster();
        });
        return;
      case 'bathroom':
        if (root.BathroomPass && root.BathroomPass.open) root.BathroomPass.open();
        else loadScriptOnce('js/bathroom-pass.js?v=20261205m1', function () {
          if (root.BathroomPass && root.BathroomPass.open) root.BathroomPass.open();
        });
        return;
      case 'karaoke': if (root.ClassBoard && root.ClassBoard.karaoke) root.ClassBoard.karaoke(); else openUrl('karaoke-stage/index.html', 'karaoke'); return;
      case 'game': if (root.launchGame) root.launchGame(arg); return;
      case 'class': try { S().setActiveClass(arg); } catch (e) { /* optional */ } sw('board'); return;
      case 'url': openUrl(arg, null, clsId); return;
      case 'backups': if (root.DailyBackup) root.DailyBackup.open(); return;
      default: sw(act);
    }
  }

  /* ---------------------------------------------------------------- sidebar */
  function sidebarHtml(view) {
    var cur = placeOf(view);
    var b = function (on, onclick, icon, label, tip, small) {
      return '<li><button class="nav-link-btn' + (on ? ' is-active' : '') + (small ? ' pn-sub' : '') + '" onclick="' + onclick + '" title="' + esc(tip) + '"><span class="nav-item-left"><span class="nav-icon">' + icon + '</span> <span class="nav-label">' + esc(label) + '</span></span></button></li>';
    };
    var html = '<button type="button" class="pn-search-btn" onclick="PlatformNav.search()" title="Find any lesson, game, plan, page, pupil or tool (Ctrl+K)"><span>🔍</span><span class="nav-label">Search</span><kbd>Ctrl K</kbd></button>' +
      '<ul class="sidebar-nav-list pn-places">';
    PLACES.forEach(function (p) {
      html += b(cur === p.id && view !== 'more' && view !== 'calendar' && view !== 'tools', "PlatformNav.go('" + p.id + "')", p.icon, p.label, p.tip);
      if (p.id === 'today') html += b(view === 'calendar', "PlatformNav.go('calendar')", '📅', 'Week Plan', 'Timetable and weekly schedule', true);
      if (p.id === 'more') {
        html += b(view === 'library', "PlatformNav.go('library')", '📖', 'Library & Lessons', 'All lessons, worksheets and games by unit', true);
        html += b(false, "PlatformNav.go('plans')", '📋', 'Lesson Plans', 'Word and PDF lesson plans', true);
        html += b(view === 'tools', "PlatformNav.go('tools')", '🪄', 'Board & Book', 'Smart Board, Magic Book & Pair Picker', true);
      }
    });
    html += '</ul>' +
      '<div class="sidebar-collapse-wrap" style="padding:14px 4px 6px;margin-top:10px;border-top:1px solid var(--border-light);">' +
        '<button type="button" class="btn-sidebar-collapse" onclick="toggleSidebarCollapse()" title="Toggle Sidebar Width" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--bg-muted);border:1px solid var(--border-light);border-radius:10px;padding:8px;cursor:pointer;font-weight:700;font-size:.8rem;color:var(--text-muted);">' +
          '<span class="collapse-icon">⇤</span> <span class="collapse-text">Collapse Sidebar</span></button></div>';
    return html;
  }
  /* the picture rail used in Class Mode */
  var RAIL_ART = { home: 'm_home', givexp: 'm_scoreboard', today: 'h_calendar', games: 'm_games', board: 'm_scoreboard', shop: 'r_chest', library: 'm_lesson', tools: 'm_pick', calendar: 'h_week_path', more: 'm_teacher_key' };
  var RAIL_C = { home: '#2fc58a', givexp: '#ffb320', today: '#9b7bff', games: '#ff5fa2', board: '#ff5fa2', shop: '#ffb320', library: '#4f9dff', tools: '#ec4899', calendar: '#f59e0b', more: '#64748b' };
  function railHtml(view) {
    var cur = placeOf(view);
    return '<nav class="cm-rail" aria-label="Class menu">' + PLACES.map(function (p) {
      return '<button type="button" class="cm-b' + (cur === p.id ? ' is-on' : '') + '" data-rail="' + p.id + '" style="--c:' + RAIL_C[p.id] + '" onclick="PlatformNav.go(\'' + p.id + '\')" title="' + esc(p.tip) + '">' +
        '<img src="platform-art/' + RAIL_ART[p.id] + '.webp" alt="" decoding="async" draggable="false"><span>' + esc(p.label) + '</span></button>';
    }).join('') + '<button type="button" class="cm-b" style="--c:#0f766e" onclick="PlatformNav.search()" title="Search (Ctrl+K)"><span style="font-size:1.9rem;line-height:1.2">🔍</span><span>Search</span></button></nav>';
  }

  /* ---------------------------------------------------------------- shared bits */
  /* Design: Bright Adventure Park look (docs/STYLE_GUIDE.md) — deep ink on crisp white/cream cards,
     team-colour accents, chunky 5px push-button lips, and clear readability on phones, tablets & smartboards. */
  var CSS = '<style>' +
    '.pn{--void:#F3E2C0;--glass:#FFF8E8;--line:#DCC596;--ink:#3B2A1A;--mute:#7A6248;--now:#F4B860;--go:#1F8A8A;--brand:#1F8A8A;--link:#1F8A8A;--spring:cubic-bezier(.175,.885,.32,1.275);' +
      'max-width:1360px;margin:0 auto;padding:4px 6px 24px;color:var(--ink);font-size:18px;font-family:"Plus Jakarta Sans",system-ui,sans-serif}' +
    '.pn h1{margin:0;font:800 clamp(1.75rem,2.5vw,2.2rem)/1.12 Fraunces,Georgia,serif;letter-spacing:-.01em;color:var(--ink)}.pn .sub{color:var(--mute);font-size:1.02rem;font-weight:700;margin-top:4px;max-width:70ch}' +
    '.pn-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.pn-top>div{flex:1;min-width:220px}' +
    '.pn-wkbtn{display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:10px 20px;border-radius:18px;font:800 1.02rem "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;color:var(--ink);background:#F3E2C0;border:2.5px solid #C99A3B;border-bottom:5px solid #9E6B18;box-shadow:0 8px 18px -10px rgba(59,42,26,.25);transition:transform .16s var(--spring),background-color .15s}' +
    '.pn-wkbtn img{width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(59,42,26,.22))}' +
    '.pn-wkbtn:hover{background:#FBE5B6}.pn-wkbtn:active{transform:translateY(4px);border-bottom-width:1px}' +
    '.pn-card{background:#FFF8E8;border:3px solid #DCC596;border-bottom:6px solid #C99A3B;border-radius:24px;padding:18px 22px;margin-top:14px;box-shadow:0 10px 24px -12px rgba(59,42,26,.25);color:var(--ink)}' +
    /* day ribbon */
    '.pn-rib{display:flex;align-items:flex-start;margin:14px 0 0;padding:12px 10px 10px;overflow-x:auto;background:#FBEFD6;border:2.5px solid #DCC596;border-bottom:4px solid #C99A3B;border-radius:20px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.pn-rib::-webkit-scrollbar{display:none}' +
    '.pn-st{flex:1;min-width:78px;position:relative;text-align:center;background:none;border:0;color:var(--mute);cursor:pointer;padding:0 2px;font:inherit}' +
    '.pn-st:before{content:"";position:absolute;top:10px;left:0;right:0;height:4px;background:#DCC596}.pn-st:first-child:before{left:50%}.pn-st:last-child:before{right:50%}' +
    '.pn-st i{position:relative;display:block;width:24px;height:24px;margin:0 auto 6px;border-radius:50%;background:#FFF8E8;border:3px solid #1F8A8A}' +
    '.pn-st b{display:block;font-size:.94rem;font-weight:900;color:var(--ink)}.pn-st small{display:block;font-size:.8rem;font-weight:800;color:var(--mute)}' +
    '.pn-st.done{opacity:.58}.pn-st.done i{background:#E3EFEA;border-color:#7EA8A6}.pn-st.on i{background:var(--now);border-color:#9E6B18;box-shadow:0 0 0 5px rgba(244,184,96,.34)}.pn-st.on b,.pn-st.on small{color:#8A5A1E}' +
    '.pn-st:focus-visible{outline:3px solid var(--link);outline-offset:3px;border-radius:10px}' +
    /* the lesson card */
    '.pn-now{display:grid;grid-template-columns:auto 1fr auto;gap:10px 24px;align-items:center;padding:20px 24px;border:3.5px solid #C99A3B;border-bottom:7px solid #9E6B18;background:linear-gradient(155deg,#FFFDF7 0%,#FBEBCE 100%)}' +
    '.pn-cls{font:800 clamp(3.4rem,8.5vw,6.2rem)/.9 Fraunces,Georgia,serif;letter-spacing:-.03em;color:#0F5257;text-shadow:0 4px 0 rgba(31,138,138,.18)}' +
    '.pn-when{color:#8A5A1E;font-weight:900;font-size:1.02rem;letter-spacing:.01em}.pn-title{font:800 clamp(1.28rem,2vw,1.65rem)/1.22 Fraunces,Georgia,serif;margin:4px 0 0;max-width:38ch;color:var(--ink)}' +
    '.pn-art{width:142px;height:142px;position:relative;display:flex;align-items:center;justify-content:center;border-radius:24px;border:3px solid #C99A3B;border-bottom:5px solid #9E6B18;background:linear-gradient(180deg,#FBEFD6 0%,#F3E2C0 100%);overflow:hidden;box-shadow:0 10px 22px rgba(59,42,26,.22)}.pn-art img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.pn-now .pn-acts{grid-column:1/-1}' +
    '@media(max-width:760px){.pn{font-size:16px;padding:2px 2px 18px}.pn-now{grid-template-columns:auto 1fr;padding:16px}.pn-art{display:none}.pn-cls{font-size:3rem}.pn-wkbtn{min-height:48px;padding:8px 14px;font-size:.92rem}}' +
    /* buttons: >=56px on smartboard hero, 5px lip, 4px travel */
    '.pn-acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}' +
    '.pn-a{display:inline-flex;align-items:center;gap:8px;min-height:56px;padding:12px 20px;border-radius:16px;font:800 1.04rem "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;color:var(--ink);background:#FFF8E8;border:2.5px solid #DCC596;border-bottom:5px solid #C99A3B;transition:transform .18s var(--spring),background-color .15s}' +
    '.pn-a:hover{background:#FBEFD6}.pn-a:active{transform:translateY(4px);border-bottom-width:1px}.pn-a:focus-visible{outline:3px solid var(--link);outline-offset:2px}' +
    '.pn-a.p{background:linear-gradient(180deg,#FFD980 0%,#F4B860 100%);color:#2B1D12;border-color:#C99A3B;border-bottom-color:#8A5A1E}.pn-a.p:hover{background:linear-gradient(180deg,#FFE299 0%,#F6C26E 100%)}' +
    '.pn-a.v{background:#1F8A8A;color:#fff;border-color:#17706F;border-bottom-color:#0B3D41}' +
    '.pn-a.s{min-height:40px;padding:7px 14px;font-size:.9rem;border-radius:13px;border-bottom-width:4px}.pn-a.s.p{background:#F3E2C0;color:#3B2A1A;border-color:#C99A3B;border-bottom-color:#9E6B18}.pn-a.s.p:hover{background:#FBE5B6}.pn-a.s:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.pn-pill{display:inline-block;border-radius:10px;padding:4px 11px;font-weight:800;font-size:.9rem;background:#E3F1EE;border:2px solid #9AD0C8;color:#0F5257;text-align:center}' +
    /* the list */
    '.pn-h{font:800 1.2rem Fraunces,Georgia,serif;margin:0 0 6px;color:var(--ink)}' +
    '.pn-row{display:grid;grid-template-columns:64px 58px 1fr auto;gap:8px 14px;align-items:center;padding:12px 10px;border-top:2px solid #F1DFBE;border-radius:14px}.pn-h+.pn-row{border-top:0}' +
    '.pn-row .tx{font-weight:800;font-size:1.05rem;color:var(--ink)}.pn-row .bt{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.pn-row.done{opacity:.62}.pn-row.on{background:linear-gradient(90deg,rgba(244,184,96,.28),rgba(255,248,232,.4));border-left:5px solid #C99A3B;padding-left:12px}.pn-row.on .pn-t{color:#8A5A1E}' +
    '.pn-now-tag{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:999px;background:#F4B860;border:2px solid #C99A3B;color:#2B1D12;font-weight:900;font-size:.86rem}' +
    '.pn-t{font-weight:900;font-size:1.04rem;color:#0F5257;font-variant-numeric:tabular-nums}.pn-note{padding:8px 0;font-weight:800;color:var(--ink)}' +
    '@media(max-width:760px){.pn-row{grid-template-columns:54px 1fr}.pn-row .pn-pill{grid-column:2;justify-self:start}.pn-row .tx,.pn-row .bt{grid-column:1/-1}.pn-row .bt{justify-content:flex-start}}' +
    /* tiles: warm sunlit parchment stage on top, cream caption tray below */
    '.pn-sec{font:800 1.2rem Fraunces,Georgia,serif;margin:22px 0 0;color:var(--ink)}' +
    '.pn-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(174px,1fr));gap:14px;margin-top:12px}' +
    '.pn-tile{display:grid;grid-template-rows:auto 1fr;padding:0;overflow:hidden;text-align:left;border-radius:22px;cursor:pointer;color:var(--ink);font:inherit;background:linear-gradient(180deg,#FBEBCE 0%,#FFF8E8 100%);border:3px solid #DCC596;border-bottom:6px solid #C99A3B;box-shadow:0 8px 18px -10px rgba(59,42,26,.25);transition:transform .18s var(--spring),border-color .15s}' +
    '.pn-tile:active{transform:translateY(4px);border-bottom-width:2px}.pn-tile:hover{border-color:#9E6B18;transform:translateY(-2px)}.pn-tile:focus-visible{outline:3px solid var(--link);outline-offset:3px}' +
    '.pn-tile .art{position:relative;display:flex;align-items:center;justify-content:center;padding:14px 12px 8px}.pn-tiles.sm .pn-tile .art img{height:84px}.pn-tile .art img{height:110px;width:auto;max-width:82%;object-fit:contain;filter:drop-shadow(0 8px 10px rgba(59,42,26,.22))}' +
    '.pn-tile .art .e{font-size:3rem}.pn-tile .cap{background:#FFFDF7;padding:10px 13px 13px;display:flex;flex-direction:column;justify-content:flex-start;gap:2px;border-top:2px solid #EAD8B3}' +
    '.pn-tile b{font-size:1rem;line-height:1.2;color:var(--ink)}.pn-tile small{color:var(--mute);font-size:.82rem;line-height:1.3;font-weight:600}' +
    '.pn-tiles.sm{grid-template-columns:repeat(auto-fill,minmax(156px,1fr))}' +
    '@media(prefers-reduced-motion:reduce){.pn-a,.pn-tile{transition:none}}' +
    /* Today Neo-Pop Adventure layout (scoped to .pn-today only) */
    'html:not(#_t) body .app-layout:has(.pn-today){background-color:#FFF8EE!important;background-image:none!important}' +
    '.pn-today{--ink:#141414;--mute:#6B655D;--paper:#FFFFFF;--cream:#FFF8EE;--lime:#C8FF00;--lime-d:#98D600;--orange:#FF5A1F;--orange-d:#CC3C08;--pink:#ff5fa2;--pink-d:#c93272;--blue:#4f9dff;--blue-d:#256bd1;--gold:#ffb320;--gold-d:#cc8000;--green:#2fc58a;--green-d:#198d60;--teal:#147a7f;--line:rgba(20,20,20,.10);--lip:rgba(20,20,20,.16);--sans:"Plus Jakarta Sans","Nunito",system-ui,sans-serif;--disp:"Anton","Barlow Condensed",Impact,sans-serif;--spring:cubic-bezier(.175,.885,.32,1.275);font-family:var(--sans);color:var(--ink);font-size:17px;max-width:1380px;margin:0 auto;padding:4px 10px 36px;box-sizing:border-box}' +
    '.pn-today *,.pn-today *:before,.pn-today *:after{box-sizing:border-box}' +
    'html:not(#_t) body .app-main .pn-today :is(h1,h2,.td-h2,.td-list-title,.pn-sec){font-family:var(--disp)!important;font-weight:400!important;letter-spacing:.02em!important;text-transform:uppercase;color:var(--ink)!important}' +
    '.np-today-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-radius:26px;box-shadow:0 10px 26px rgba(20,20,20,.06)}' +
    /* top header bar: crisp greeting chip + Neo-Pop pills */
    '.td-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:2px 0 14px}' +
    '.td-brand-chip{display:inline-flex;align-items:center;gap:11px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:4px solid rgba(20,20,20,.14);border-radius:999px;padding:7px 18px 7px 9px;box-shadow:0 8px 20px rgba(20,20,20,.06);transition:transform .2s var(--spring);max-width:100%}' +
    '.td-brand-chip:hover{transform:translateY(-1px)}' +
    '.td-brand-chip img{width:36px;height:36px;object-fit:contain;border-radius:50%;background:#C8FF00;padding:3px;border:1.5px solid #141414;flex-shrink:0}' +
    '.td-brand-copy{display:flex;align-items:baseline;gap:6px 12px;flex-wrap:wrap;min-width:0}' +
    'html:not(#_t) body .app-main .pn-today h1.td-greet{margin:0;font:400 clamp(1.3rem,1.9vw,1.65rem)/1.06 var(--disp)!important;letter-spacing:.025em!important}' +
    '.td-date-txt{font:800 .92rem/1.2 var(--sans);color:var(--mute)}' +
    '.td-date-txt b{color:var(--ink);font-weight:900}' +
    '.td-date-txt.away{color:#CC3C08}' +
    '.pn-today .pn-wkbtn{min-height:48px;padding:8px 18px;border-radius:999px;font:800 .92rem var(--sans);background:#FFFFFF;color:#141414;border:1.5px solid rgba(20,20,20,.12);border-bottom:4px solid rgba(20,20,20,.16);box-shadow:0 6px 16px rgba(20,20,20,.06);transition:transform .16s var(--spring),background-color .15s}' +
    '.pn-today .pn-wkbtn:hover{background:#C8FF00;border-color:#141414;transform:translateY(-1px)}.pn-today .pn-wkbtn:active{transform:translateY(3px);border-bottom-width:1px}' +
    /* Gatefold Schedule Card (Neo-Pop White Card) */
    '.td-gatefold{width:100%;max-width:100%;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-radius:26px;box-shadow:0 10px 26px rgba(20,20,20,.06);overflow:hidden;margin-bottom:4px}' +
    '.td-np{background:#141414;color:#FFFFFF;border-bottom:0;padding:13px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}' +
    '.td-np-l{display:flex;align-items:center;gap:13px;min-width:0;flex:1}' +
    '.td-disc{width:42px;height:42px;border-radius:50%;border:2px solid #C8FF00;background:#C8FF00;display:grid;place-items:center;animation:tdSpin 12s linear infinite;flex-shrink:0}' +
    '.td-disc img{width:26px;height:26px;object-fit:contain}' +
    '@keyframes tdSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
    '.td-np-eye{font:900 .84rem var(--sans);letter-spacing:.1em;text-transform:uppercase;color:#C8FF00}' +
    '.td-np-title{font:400 1.32rem/1.1 var(--disp);letter-spacing:.025em;text-transform:uppercase;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-np-r{display:flex;align-items:center;gap:10px;flex-shrink:0}' +
    '.td-count{font:900 .86rem var(--sans);padding:6px 14px;border-radius:999px;background:#C8FF00;color:#141414;border:1.5px solid #141414;white-space:nowrap;font-variant-numeric:tabular-nums}' +
    '.td-sheet{display:grid;grid-template-columns:minmax(310px,0.9fr) minmax(0,1.35fr);width:100%;max-width:100%}' +
    /* Left Tracklist Column */
    '.td-left{min-width:0;background:#FAF7F0;border-right:1.5px solid rgba(20,20,20,.08);padding:16px 18px 18px;display:flex;flex-direction:column;gap:12px}' +
    '.td-sleeve{position:relative;border-radius:18px;border:1.5px solid rgba(20,20,20,.10);overflow:hidden;height:106px;background:#8fd2ff;flex-shrink:0}' +
    '.td-sleeve img{width:100%;height:100%;object-fit:cover;object-position:center 42%;display:block}' +
    '.td-sleeve-tag{position:absolute;bottom:8px;left:10px;background:#FFFFFF;border:1.5px solid #141414;border-radius:999px;padding:3px 12px;font:900 .76rem var(--sans);letter-spacing:.04em;text-transform:uppercase;color:#141414}' +
    '.td-grp-lbl{font:900 .82rem var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin:2px 0 -6px 4px}' +
    '.td-tracks{display:flex;flex-direction:column;gap:8px;min-width:0}' +
    '.td-track{appearance:none;width:100%;min-width:0;text-align:left;font-family:inherit;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:4px solid rgba(20,20,20,.14);border-radius:18px;padding:10px 13px;min-height:58px;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px 10px;color:var(--ink);transition:transform .16s var(--spring),background-color .16s,border-color .16s}' +
    '.td-track:hover{background:#FFF8EE;border-color:rgba(20,20,20,.24);transform:translateX(3px)}' +
    '.td-track:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.td-track:focus-visible{outline:3px solid var(--orange);outline-offset:2px}' +
    '.td-track.done{opacity:.58}' +
    '.td-track.sel{background:#C8FF00;border-color:#141414;border-bottom-color:#141414;box-shadow:0 8px 18px rgba(20,20,20,.10);transform:translateX(3px)}' +
    '.td-cls-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.14);font:900 .86rem var(--sans);color:#141414;white-space:nowrap}' +
    '.td-dot{width:11px;height:11px;border-radius:50%;border:1.5px solid rgba(20,20,20,.25);flex-shrink:0}' +
    '.td-track.sel .td-dot{animation:tdPulse 1.4s ease-in-out infinite}' +
    '@keyframes tdPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.22)}}' +
    '.td-tr-mid{min-width:0;display:flex;flex-direction:column;gap:2px}' +
    '.td-tr-name{font:800 .95rem/1.2 var(--sans);color:#141414;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.td-tr-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
    '.td-live-tag{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:#FF5A1F;color:#FFFFFF;font:900 .8rem var(--sans);letter-spacing:.05em;text-transform:uppercase}' +
    '.td-live-tag.next{background:#141414;color:#C8FF00}' +
    '.td-tr-right{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0}' +
    '.td-time-pill{font:900 .86rem var(--sans);font-variant-numeric:tabular-nums;color:#141414;background:#F5F2EB;border:1.5px solid rgba(20,20,20,.10);border-radius:999px;padding:3px 10px;white-space:nowrap}' +
    '.td-track.sel .td-time-pill{background:#141414;color:#FFFFFF;border-color:#141414}' +
    '.td-mins{font:800 .82rem var(--sans);color:var(--mute)}' +
    '.td-track.sel .td-mins{color:#141414}' +
    '.td-notes{display:flex;flex-direction:column;gap:6px}' +
    '.td-note-row{font:800 .92rem/1.35 var(--sans);color:#141414;background:#FFF4D6;border:1.5px solid rgba(20,20,20,.12);border-radius:16px;padding:10px 14px}' +
    /* Right Spotlight Column */
    '.td-right{min-width:0;padding:18px 20px 20px;display:flex;flex-direction:column;gap:14px;background:#FFFFFF}' +
    '.td-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:stretch}' +
    '.td-stat{background:#FAF7F0;border:1.5px solid rgba(20,20,20,.08);border-radius:16px;padding:10px 14px;display:flex;flex-direction:column;justify-content:center;min-width:0}' +
    '.td-stat-v{font:900 clamp(1.02rem,1.4vw,1.24rem)/1.12 var(--sans);color:#141414;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}' +
    '.td-stat-v.teal{color:#FF5A1F}' +
    '.td-stat-l{font:800 .82rem var(--sans);color:var(--mute);text-transform:uppercase;letter-spacing:.06em;margin-top:2px}' +
    '.td-hero{border:1.5px solid rgba(20,20,20,.10);border-radius:22px;overflow:hidden;background:#FFFFFF;box-shadow:0 8px 20px rgba(20,20,20,.05);display:flex;flex-direction:column}' +
    '.td-media{position:relative;width:100%;height:clamp(185px,26vh,265px);overflow:hidden;border-bottom:0;background:linear-gradient(155deg,#CBEBFF 0%,#FFF8EE 55%,#F3FFD1 100%);display:flex;align-items:center;justify-content:center}' +
    '.td-media img.cover{width:100%;height:100%;object-fit:cover;object-position:center 34%;display:block;filter:brightness(1.06) saturate(1.06)}' +
    '.td-media img.icon{max-height:78%;max-width:70%;object-fit:contain;filter:drop-shadow(0 12px 18px rgba(20,20,20,.18))}' +
    '.td-badge{position:absolute;top:12px;left:12px;background:#C8FF00;border:1.5px solid #141414;border-radius:999px;padding:5px 14px;font:900 .84rem var(--sans);color:#141414;box-shadow:0 4px 12px rgba(20,20,20,.14)}' +
    '.td-badge.now{background:#FF5A1F;color:#FFFFFF;border-color:#141414}' +
    '.td-tray{padding:16px 20px 18px;background:#FAF7F0;display:flex;flex-direction:column;gap:12px}' +
    '.td-tray-top{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}' +
    '.td-tray-copy{flex:1 1 250px;min-width:0}' +
    '.td-h2{margin:0 0 4px;font:400 clamp(1.38rem,2vw,1.72rem)/1.12 var(--disp);letter-spacing:.02em}' +
    '.td-desc{margin:0;font:700 .94rem/1.38 var(--sans);color:var(--mute)}' +
    /* tactile 3D push-buttons: vibrant tangerine CTA + crisp white secondary */
    '.td-start{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:56px;padding:12px 24px;border-radius:999px;font:900 1.04rem var(--sans);white-space:nowrap;flex-shrink:0;cursor:pointer;background:#FF5A1F;color:#FFFFFF;border:2px solid #CC3C08;border-bottom:5px solid #CC3C08;box-shadow:0 8px 18px rgba(255,90,31,.28);transition:transform .16s var(--spring),background-color .15s}' +
    '.td-start:hover{background:#FF6B35;transform:translateY(-2px)}.td-start:active{transform:translateY(4px);border-bottom-width:1px}.td-start:focus-visible{outline:3px solid #141414;outline-offset:3px}' +
    '.td-sub-acts{display:flex;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1.5px dashed rgba(20,20,20,.14)}' +
    '.td-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:9px 16px;border-radius:999px;font:800 .92rem var(--sans);white-space:nowrap;cursor:pointer;background:#FFFFFF;color:#141414;border:1.5px solid rgba(20,20,20,.14);border-bottom:4px solid rgba(20,20,20,.18);transition:transform .16s var(--spring),background-color .15s}' +
    '.td-btn:hover{background:#C8FF00;border-color:#141414;transform:translateY(-1px)}.td-btn:active{transform:translateY(3px);border-bottom-width:1px}.td-btn:focus-visible{outline:3px solid #FF5A1F;outline-offset:2px}' +
    /* Interactive 4 Cheering Team Monsters bar (1-tap Class Boards) */
    '.td-monsters{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#FAF7F0;border:1.5px solid rgba(20,20,20,.08);border-radius:20px;padding:10px 16px;flex-wrap:wrap}' +
    '.td-m-lbl{font:400 1.05rem var(--disp);letter-spacing:.03em;text-transform:uppercase;color:#141414}' +
    '.td-m-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.td-m-btn{appearance:none;display:inline-flex;align-items:center;gap:8px;padding:4px 12px 4px 5px;min-height:50px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.12);border-bottom:4px solid rgba(20,20,20,.16);cursor:pointer;font:900 .92rem var(--sans);color:#141414;transition:transform .16s var(--spring),background-color .15s}' +
    '.td-m-btn:hover{background:#C8FF00;border-color:#141414;transform:translateY(-2px)}.td-m-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.td-m-btn img{width:38px;height:38px;border-radius:50%;border:2px solid rgba(20,20,20,.14);background:#FFF8EE;padding:2px;object-fit:contain;animation:tdBob 3s ease-in-out infinite}' +
    '.td-m-btn:nth-child(2) img{animation-delay:.35s}.td-m-btn:nth-child(3) img{animation-delay:.7s}.td-m-btn:nth-child(4) img{animation-delay:1.05s}' +
    '@keyframes tdBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
    '.td-empty{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-radius:26px;padding:28px 26px;box-shadow:0 10px 26px rgba(20,20,20,.06);display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}' +
    /* Quick Open in crisp Neo-Pop white cards */
    'html:not(#_t) body .app-main .pn-today h2.pn-sec{font:400 1.48rem var(--disp)!important;letter-spacing:.03em!important;margin:22px 0 0!important}' +
    '.pn-today .pn-tiles.sm{grid-template-columns:repeat(auto-fill,minmax(166px,1fr));gap:14px;margin-top:10px}' +
    '.pn-today .pn-tile{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.16);border-radius:22px;box-shadow:0 8px 20px rgba(20,20,20,.05);transition:transform .18s var(--spring),border-color .16s}' +
    '.pn-today .pn-tile:hover{transform:translateY(-3px);border-color:#141414}.pn-today .pn-tile:active{transform:translateY(3px);border-bottom-width:2px}' +
    '.pn-today .pn-tile .art{background:#FAF7F0;padding:12px 10px 8px}' +
    '.pn-today .pn-tile:nth-child(4n+1) .art{background:linear-gradient(180deg,#F5FFD1 0%,#FAF7F0 100%)}' +
    '.pn-today .pn-tile:nth-child(4n+2) .art{background:linear-gradient(180deg,#FFE9DF 0%,#FAF7F0 100%)}' +
    '.pn-today .pn-tile:nth-child(4n+3) .art{background:linear-gradient(180deg,#E8F4FF 0%,#FAF7F0 100%)}' +
    '.pn-today .pn-tile:nth-child(4n+4) .art{background:linear-gradient(180deg,#FFF3D6 0%,#FAF7F0 100%)}' +
    '.pn-today .pn-tile .cap{background:#FFFFFF;border-top:1.5px solid rgba(20,20,20,.07)}' +
    '.pn-today .pn-tile b{font:900 .98rem var(--sans);color:#141414}' +
    '.pn-today .pn-tile small{font-size:.8rem;color:var(--mute);font-weight:700}' +
    /* Unit 1 Pixar Studio Spotlight (Neo-Pop White Cards) */
    '.td-u1-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:10px 0 18px}' +
    '.td-u1-card{display:grid;grid-template-columns:minmax(150px,34%) minmax(0,1fr);gap:16px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:5px solid rgba(20,20,20,.14);border-radius:26px;padding:14px;box-shadow:0 10px 26px rgba(20,20,20,.06)}' +
    'html:not(#_b):not(#_c):not(#_d) body .pn-today .np-today-card.td-u1-card{display:grid;padding:14px}' +
    '.td-u1-pic{position:relative;border-radius:18px;overflow:hidden;min-height:150px;border:1.5px solid rgba(20,20,20,.08);background:#FAF7F0}' +
    '.td-u1-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}' +
    '.td-u1-tag{position:absolute;top:10px;left:10px;background:#C8FF00;color:#141414;border:1.5px solid #141414;font-size:.72rem;font-weight:900;padding:4px 12px;border-radius:999px;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 4px 10px rgba(20,20,20,.18)}' +
    '.td-u1-body{display:flex;flex-direction:column;gap:6px;min-width:0}' +
    '.td-u1-body h3{margin:0;font:400 1.28rem/1.12 var(--disp);letter-spacing:.02em;text-transform:uppercase;color:#141414}' +
    '.td-u1-body p{margin:0;font-size:.86rem;font-weight:700;color:var(--mute);line-height:1.35}' +
    '.td-u1-acts{display:flex;gap:7px;flex-wrap:wrap;margin-top:4px}' +
    '.td-u1-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:7px 14px;border-radius:999px;font:800 .88rem var(--sans);text-decoration:none;cursor:pointer;border:1.5px solid rgba(20,20,20,.14);border-bottom:4px solid rgba(20,20,20,.18);background:#FFFFFF;color:#141414;transition:transform .14s var(--spring),background-color .15s}' +
    '.td-u1-btn:hover{background:#C8FF00;border-color:#141414}' +
    '.td-u1-btn:active{transform:translateY(2px);border-bottom-width:2px}' +
    '.td-u1-btn.main{background:#FF5A1F;color:#FFFFFF;border-color:#CC3C08;border-bottom-color:#CC3C08;font-weight:900;box-shadow:0 5px 14px rgba(255,90,31,.26)}' +
    '.td-u1-btn.main:hover{background:#FF6B35;color:#FFFFFF;border-color:#CC3C08}' +
    /* Neo-Pop Classroom Engagement Hub: supplemental polish matching lantern-platform.css M3/M4 classes */
    '.np-head-copy{display:flex;flex-direction:column;gap:2px;min-width:0}' +
    '.np-head-badges{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.np-doodle-arrow{width:34px;height:28px;color:#141414;flex:0 0 auto;display:block}' +
    '.np-quest-ico svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.np-q-cta{display:inline-flex;align-items:center;justify-content:center;min-width:68px;min-height:36px;padding:6px 12px;border-radius:999px;background:#FF5A1F;color:#FFFFFF;border:1.5px solid #CC3C08;border-bottom:3px solid #CC3C08;font:900 .78rem/1 var(--sans);white-space:nowrap;flex-shrink:0}' +
    '.np-quest-foot{margin-top:auto;padding:12px 18px 16px;border-top:1.5px dashed rgba(20,20,20,.12);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
    '.np-q-sum{display:inline-flex;align-items:center;gap:8px;font:800 .86rem var(--sans);color:#141414;font-variant-numeric:tabular-nums}' +
    '.np-q-sum b{display:inline-flex;padding:4px 10px;border-radius:999px;background:#C8FF00;border:1.5px solid #141414;font-weight:900}' +
    '.np-mini-reset{appearance:none;padding:6px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.14);color:#6B655D;font:800 .78rem var(--sans);cursor:pointer;transition:background-color .15s,color .15s}' +
    '.np-mini-reset:hover{background:#141414;color:#FFFFFF}' +
    '.np-cls-mini{display:flex;align-items:center;gap:5px;flex-wrap:wrap}' +
    '.np-cls-pill{appearance:none;padding:5px 11px;min-height:34px;border-radius:999px;background:#FFFFFF;border:1.5px solid #141414;color:#141414;font:900 .78rem/1 var(--sans);cursor:pointer;transition:transform .14s var(--spring),background-color .14s,color .14s}' +
    '.np-cls-pill.on{background:#141414;color:#FFFFFF}' +
    '.np-cls-pill:active{transform:translateY(2px)}' +
    '.np-team-box{appearance:none;width:100%;text-align:left;font-family:inherit;cursor:pointer;color:#141414}' +
    '.np-team-box.is-lead{background:#FFFDF5;box-shadow:0 8px 18px rgba(255,90,31,.12)}' +
    '.np-team-lead{position:absolute;top:-9px;right:10px;padding:2px 8px;border-radius:999px;background:#FF5A1F;color:#FFFFFF;border:1.5px solid #141414;font:900 .64rem/1.1 var(--sans);letter-spacing:.05em;text-transform:uppercase}' +
    '.np-team-prog{width:100%;height:7px;border-radius:999px;background:rgba(20,20,20,.10);overflow:hidden;margin-top:4px;display:block}' +
    '.np-team-bar{display:block;height:100%;border-radius:999px;background:var(--tc,#FF5A1F);transition:width .35s ease}' +
    '.np-podium-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}' +
    '.np-podium-head .np-podium-title{margin:0}' +
    '.np-podium-tag{padding:3px 10px;border-radius:999px;background:#141414;color:#C8FF00;font:900 .68rem/1 var(--sans);letter-spacing:.06em;text-transform:uppercase}' +
    '.np-podium-slot{appearance:none;width:100%;font-family:inherit;cursor:pointer;transition:transform .16s var(--spring)}' +
    '.np-podium-slot:hover{transform:translateY(-3px)}' +
    '.np-pod-crown{width:22px;height:18px;color:#FFB800;margin-bottom:-4px;display:inline-flex;align-items:center;justify-content:center}' +
    '@media(max-width:980px){.td-u1-strip{grid-template-columns:1fr}}@media(max-width:600px){.td-u1-card{grid-template-columns:1fr}}' +
    '@media(max-width:940px){.td-sheet{grid-template-columns:minmax(0,1fr)}.td-left{border-right:0;border-bottom:1.5px solid rgba(20,20,20,.08)}}' +
    '@media(max-width:600px){.pn-today{padding:4px 2px 24px;font-size:15.5px}.td-head{margin-bottom:10px;gap:8px}.td-brand-chip{border-radius:20px;padding:7px 12px;width:100%}.pn-today .pn-wkbtn{min-height:44px;padding:7px 14px;font-size:.86rem}.td-gatefold{border-radius:22px}.td-np{padding:10px 14px;gap:8px}.td-disc{width:34px;height:34px}.td-disc img{width:20px;height:20px}.td-np-eye{font-size:.68rem}.td-np-title{font-size:1.05rem;white-space:normal}.td-count{padding:4px 10px;font-size:.78rem}.td-left,.td-right{padding:12px}.td-track{padding:9px 10px;gap:6px 8px;border-radius:15px}.td-track.sel,.td-track:hover{transform:none}.td-cls-chip{padding:3px 7px;font-size:.8rem;gap:4px}.td-dot{width:9px;height:9px}.td-tr-name{font-size:.9rem}.td-time-pill{padding:3px 8px;font-size:.8rem}.td-mins{font-size:.7rem}.td-stats{gap:6px}.td-stat{padding:8px 9px;border-radius:14px}.td-stat-v{font-size:.86rem;white-space:normal;line-height:1.15}.td-stat-l{font-size:.64rem}.td-media{height:175px}.td-tray{padding:13px}.td-start{width:100%;min-height:54px;font-size:.98rem}.td-btn{flex:1 1 auto;min-height:46px;padding:8px 12px;font-size:.86rem}.td-monsters{padding:10px 12px}.td-m-btn{min-height:46px;padding:3px 10px 3px 4px;font-size:.86rem}.td-m-btn img{width:32px;height:32px}.pn-today .pn-tiles.sm{grid-template-columns:1fr 1fr;gap:10px}.pn-today .pn-tile .art img{height:68px}.np-quest-item{flex-wrap:wrap}.np-q-cta,.np-sticker.is-done{margin-left:auto}}' +
    '@media(prefers-reduced-motion:reduce){.pn-today .td-disc,.pn-today .td-m-btn img,.pn-today .td-track.sel .td-dot{animation:none}.pn-today .td-track,.pn-today .td-start,.pn-today .td-btn,.pn-today .pn-wkbtn,.pn-today .pn-tile,.pn-today .td-brand-chip,.np-quest-item,.np-team-box,.np-podium-slot{transition:none}}' +
    '</style>';
  var SIDE_CSS = '' +
    '.pn-search-btn{display:flex;align-items:center;gap:8px;width:100%;margin:2px 0 10px;padding:9px 12px;border-radius:12px;cursor:pointer;background:var(--bg-muted,#fff8ec);border:2px solid var(--border-light,#ead9bf);border-bottom:4px solid #d1b68e;color:var(--text-main,#2b1d40);font-weight:800;font-size:.9rem;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),border-color .14s}' +
    '.pn-search-btn:hover{border-color:#6E56CF}.pn-search-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.pn-search-btn kbd{margin-left:auto;font:700 .7rem system-ui;opacity:.7;border:1px solid currentColor;border-radius:6px;padding:1px 5px}.nav-link-btn.pn-sub{padding-left:30px!important;font-size:.86em;opacity:.92}' +
    '.app-sidebar.is-collapsed .pn-search-btn kbd,.app-sidebar.is-collapsed .pn-search-btn .nav-label{display:none}' +
    'body:has(#app-view-container[data-view="home"]){overflow:hidden!important}' +
    'body:has(#app-view-container[data-view="home"]) .app-header,body:has(#app-view-container[data-view="home"]) .app-sidebar,body:has(#app-view-container[data-view="home"]) .eaa-mobile-tabbar,body:has(#app-view-container[data-view="home"]) .classroom-unified-dock{display:none!important}' +
    '#app-view-container[data-view="today"] .eaa-quickstart-strip{display:none!important}' +
    '';
  (function () { try { var st = document.createElement('style'); st.id = 'pn-side-css'; st.textContent = SIDE_CSS; document.head.appendChild(st); } catch (e) { /* optional */ } })();
  function card(inner, cls) { return '<div class="pn-card' + (cls ? ' ' + cls : '') + '">' + inner + '</div>'; }
  var ART = 'platform-art/';
  /* "Unit 5 Magic Book · Make Some Noise (pp. 72–87): 3D Pop-Out Scenes, Words…" is too long for a
     board. Show the name; the list after the colon becomes a small second line (or the tooltip). */
  function splitTitle(t) {
    t = String(t || 'English').replace(/^[^A-Za-z0-9]+/, '').trim() || 'English';
    var depth = 0, colonAt = -1, parenAt = -1;
    for (var k = 0; k < t.length; k++) {
      var ch = t.charAt(k);
      if (ch === '(') {
        if (depth === 0 && k >= 12 && parenAt < 0 && t.charAt(k - 1) === ' ') parenAt = k - 1;
        depth++;
      } else if (ch === ')') {
        if (depth > 0) depth--;
      } else if (depth === 0 && k >= 12 && ch === ':' && t.charAt(k + 1) === ' ') {
        colonAt = k;
        break;
      }
    }
    if (colonAt > 0) return { main: t.slice(0, colonAt), rest: t.slice(colonAt + 2) };
    if (parenAt > 0 && t.charAt(t.length - 1) === ')') {
      return { main: t.slice(0, parenAt), rest: t.slice(parenAt + 2, -1) };
    }
    return { main: t, rest: '' };
  }
  root.EAAShortTitle = function (t) { return splitTitle(t).main; };
  function tile(art, label, small, onclick) {
    var pic = /\.webp$/.test(art)
      ? '<img src="' + (art.indexOf('/') >= 0 ? art : ART + art) + '" alt="" loading="lazy" decoding="async" draggable="false">'
      : (/^<svg/i.test(String(art || '').trim()) ? '<span class="e pn-svg-ic" style="display:inline-flex;align-items:center;justify-content:center">' + art + '</span>' : '<span class="e">' + art + '</span>');
    return '<button type="button" class="pn-tile" onclick="' + onclick + '"><span class="art">' + pic + '</span><span class="cap"><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></button>';
  }

  /* ---------------------------------------------------------------- Today */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : -1; }
  function classes() { try { return S().getClasses() || []; } catch (e) { return []; } }
  function className(id) { var c = classes().filter(function (x) { return x.id === id; })[0]; return c ? (c.name || id) : (id ? id.replace('class-', '').toUpperCase() : ''); }
  function eventsOn(d) {
    var C = root.CalendarView;
    if (!C || !C.eventsFor) return [];
    return shipWeekify(C.eventsFor(d).filter(function (e) { return e.type !== 'birthday'; }), d);
  }
  function birthdaysOn(d) { var C = root.CalendarView; return C && C.eventsFor ? C.eventsFor(d).filter(function (e) { return e.type === 'birthday'; }) : []; }
  function gradeOf(e) {
    var m = /grade=g?([34])/i.exec(e.note || '') || /class-([34])/.exec(e.classId || '') || /Grade ?([34])|\bG([34])\b/i.exec((e.title || '') + ' ' + (e.note || ''));
    return m ? Number(m[1] || m[2]) : 0;
  }
  function firstPage(e) { var m = /pp?\.\s*(\d{1,3})/.exec((e.title || '') + ' ' + (e.note || '')); return m ? Number(m[1]) : 0; }

  /* ---------------------------------------------------------------- Ship Week (exam revision week, 30 Nov - 4 Dec 2026)
     During that week every class lesson in Today becomes the Ship Week lesson and opens exam-week/ from the ship on the island. */
  var SHIP_DAYS = { '2026-11-30': 'mon', '2026-12-01': 'tue', '2026-12-02': 'wed', '2026-12-03': 'thu', '2026-12-04': 'fri' };
  /* each class's 7 lessons this week (same as exam-week/data.js SCHEDULE): 5 revision lessons, the written exam, the speaking test */
  var SHIP_SLOTS = {
    'class-4b': ['mon 09:45', 'tue 09:00', 'tue 09:45', 'wed 12:45', 'wed 13:30', 'fri 14:15', 'fri 15:20'],
    'class-4a': ['mon 10:30', 'mon 11:15', 'tue 15:20', 'wed 14:15', 'wed 15:20', 'thu 16:05', 'thu 16:55'],
    'class-3a': ['mon 13:30', 'mon 14:15', 'tue 10:30', 'tue 11:15', 'thu 09:45', 'fri 10:30', 'fri 11:15'],
    'class-3b': ['mon 16:05', 'wed 10:30', 'wed 11:15', 'thu 10:30', 'thu 11:15', 'fri 09:00', 'fri 09:45']
  };
  var SHIP_T = {
    3: ['Exam Map + Units 1 and 2', 'Units 3 and 4', 'Unit 5 + MEB book', 'The Vault Test (practice exam)', 'Fix it + full sentences + speaking', 'EXAM · written + listening', 'Speaking test + treasure chest'],
    4: ['Exam Map + Units 1 and 2', 'Units 3 and 4', 'Unit 5 + MEB book', 'The Vault Test (practice exam)', 'Fix it + full sentences + speaking', 'EXAM · written + listening', 'Speaking test + treasure chest']
  };
  function shipWeekify(list, d) {
    var day = SHIP_DAYS[ymd(d)];
    if (!day) return list;
    return list.map(function (e) {
      var g = /class-([34])/.exec(e.classId || ''), slots = SHIP_SLOTS[e.classId];
      if (!g || !slots || !e.time) return e;
      var n = slots.indexOf(day + ' ' + String(e.time).slice(0, 5)) + 1;
      if (!n) return e;
      var copy = {};
      for (var key in e) if (Object.prototype.hasOwnProperty.call(e, key)) copy[key] = e[key];
      copy.title = '⚓ Ship Week · Lesson ' + n + ' of 7: ' + SHIP_T[g[1]][n - 1];
      copy.type = 'ship'; copy.note = ''; copy._ship = { cls: e.classId, day: day, lesson: n };
      return copy;
    });
  }
  /* open the lesson as a sheet in front of the island, from the ship (layout rule 3) */
  function openShipWeek(cls, day, lesson) {
    var link = '../exam-week/index.html?from=island&class=' + encodeURIComponent(cls || '') + '&lesson=' + (lesson || 1);
    sw('home');
    var tries = 0;
    (function attempt() {
      var f = document.getElementById('pn-home3d-frame'), w = f && f.contentWindow;
      if (w && w.ClassroomHub && w.ClassroomHub.openPlace) { w.ClassroomHub.openPlace({ id: 'shipweek', title: "⚓ Captain Coral's Ship · Word Agents Week", link: link }); return; }
      if (++tries < 40) setTimeout(attempt, 250); else openUrl('exam-week/index.html?class=' + encodeURIComponent(cls || '') + '&day=' + (day || '') + '&lesson=' + (lesson || 1));
    })();
  }
  /* the one-tap buttons for one lesson (ordered by priority) */
  function actionItems(e, includeClassBoard) {
    var C = root.CalendarView, L = C && C.linksOf ? C.linksOf(e) : [], out = [], seen = {}, g = gradeOf(e), pg = firstPage(e);
    var RANK = { p: 0, v: 1, s2: 1.5 };
    function add(cls, label, onclick) {
      var seenKey = String(label || '').replace(/^[^\w]+/u, '').trim().toLowerCase();
      if (seen[label] || (seenKey && seen['k:' + seenKey])) return;
      seen[label] = 1;
      if (seenKey) seen['k:' + seenKey] = 1;
      out.push({
        cls: cls,
        label: label,
        onclick: onclick,
        r: (RANK[cls] != null ? RANK[cls] : /Game/.test(label) ? 2 : /Smart/.test(label) ? 3 : /Plan/.test(label) ? 4 : 5) + out.length / 100
      });
    }
    if (e._ship) {
      add('p', '⚓ Open Ship Week lesson', "PlatformNav.shipWeek('" + jsq(e._ship.cls) + "','" + e._ship.day + "'," + e._ship.lesson + ')');
      add('', '🪄 Smart Board', "PlatformNav.go('smartboard')");
      if (e.classId && includeClassBoard) add('', '📺 Class Board ' + esc(shortCls(e.classId)), "PlatformNav.go('class','" + jsq(e.classId) + "')");
      return out.sort(function (x, y) { return x.r - y.r; });
    }
    var txtAll = (e.title || '') + ' ' + (e.note || '') + ' ' + L.map(function (l) { return l[1]; }).join(' ');
    var hasBook = /magic[- ]book/i.test(txtAll) || (e.type === 'unit5' && pg > 0);
    L.forEach(function (l, idx) {
      var u = l[1];
      if (/^magic-book\//.test(u)) return;            /* the Magic Book button below opens the right page */
      if (/^lesson-plans\//.test(u)) { add('', '📋 Plan', "PlatformNav.go('url','" + jsq(u) + "')"); return; }
      var clsArg = e.classId ? ",'" + jsq(e.classId) + "'" : '';
      var info = (root.CatalogIndex && root.CatalogIndex.describeRoute) ? root.CatalogIndex.describeRoute(u) : null;
      if (info && info.isSeason2) { add(idx === 0 ? 'p' : 's2', info.label, "PlatformNav.go('url','" + jsq(u) + "'" + clsArg + ')'); return; }
      add((idx === 0 || l[0] === '▶ Open lesson') ? 'p' : '', esc(l[0]), "PlatformNav.go('url','" + jsq(u) + "'" + clsArg + ')');
    });
    if (hasBook && g) add('v', '📖 Magic Book' + (pg ? ' p. ' + pg : ''), "PlatformNav.openBook(" + g + ',' + (pg || 0) + ')');
    add('', '🪄 Smart Board', "PlatformNav.go('smartboard')");
    if ((e.type === 'unit5' || /Unit 5/i.test(e.title || '')) && g && !seen['🎮 Game']) {
      add('', '🎮 Game', "PlatformNav.go('gm','g" + g + "-u5-" + (/Lesson 5|Revision|Mega/i.test(e.title || '') ? 'mega' : 'vocab') + "')");
    }
    if (e.classId && includeClassBoard) add('', '📺 Class Board ' + esc(shortCls(e.classId)), "PlatformNav.go('class','" + jsq(e.classId) + "')");
    return out.sort(function (x, y) { return x.r - y.r; });
  }
  function actions(e, big) {
    return actionItems(e, big).map(function (x) {
      return '<button type="button" class="pn-a ' + x.cls + (big ? '' : ' s') + '" onclick="' + x.onclick + '">' + x.label + '</button>';
    }).join('');
  }
  var TYPE_ICON = { ship: '⚓', speaking: '🎤', unit5: '📙', book: '📗', lesson: '📖', quiz: '📝', meeting: '👥', task: '✅', other: '📌', unit4: '📘' };
  function shortCls(id) { var n = className(id); var m = /([34]\s*[AB])\s*$/i.exec(n) || /class-(\w+)/.exec(id || ''); return m ? m[1].replace(/\s/g, '').toUpperCase() : n; }
  function classColor(id) {
    var sc = shortCls(id);
    if (sc === '4B') return '#ff5fa2';
    if (sc === '4A') return '#4f9dff';
    if (sc === '3A') return '#ffb320';
    if (sc === '3B') return '#2fc58a';
    return '#147a7f';
  }
  function artFor(e) {
    var g = gradeOf(e);
    if (e.type === 'ship') return 'exam-week/media/captain.webp';
    if (e.type === 'unit5') return g === 4 ? 'magic-book/art/o_g4_bigdrum.webp' : 'magic-book/art/o_g3_timebook.webp';
    if (e.type === 'book') return ART + 'h_homework_book.webp';
    if (e.type === 'speaking') return ART + 'h_mic.webp';
    if (e.type === 'quiz') return ART + 'h_tick_stamp.webp';
    return ART + 'm_lesson.webp';
  }
  function sceneFor(e) {
    if (root.CatalogIndex && typeof root.CatalogIndex.sceneForEvent === 'function') {
      return root.CatalogIndex.sceneForEvent(e, gradeOf(e), artFor(e));
    }
    return { src: artFor(e), cover: false };
  }
  function unitPagesOf(e, idx, total) {
    if (root.CatalogIndex && typeof root.CatalogIndex.badgeForEvent === 'function') {
      return root.CatalogIndex.badgeForEvent(e, idx, total);
    }
    return { val: 'Lesson ' + (idx + 1) + ' of ' + total, lbl: 'Schedule' };
  }
  function summaryFor(e) {
    var st = splitTitle(e.title);
    var rest = String(st.rest || '').replace(/\s*\(?\b[34][AB]\)?\s*$/i, '').trim();   /* "3B" alone tells the teacher nothing */
    if (rest.indexOf('(') < 0) rest = rest.replace(/\)/g, '');
    if (rest) return rest;
    var note = String(e.note || '')
      .replace(/\([^)]*\.(?:html|pdf)[^)]*\)/gi, '')
      .replace(/Plan:\s*[^\s.]+\.?/gi, '')
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/(?:\s+(?:in|at|from|via))?\s*[\w.\/-]+\.(?:html|pdf)(?:[?#][\w=&%-]*)?/gi, '')   /* file paths are for the computer, not the teacher */
      .replace(/[^·.!?]*:\s*(?=&|·|$)/g, ' ').replace(/\s+([.,!?])/g, '$1').replace(/^[\s·&]+|[\s·&]+$/g, '').replace(/(?:\s*·\s*){2,}/g, ' · ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (note) return note.length > 125 ? note.slice(0, 122).trim() + '…' : note;
    return 'Open the lesson and work through today’s activities with ' + (e.classId ? 'Class ' + shortCls(e.classId) : 'the class') + '.';
  }
  function dayName(d) { return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }

  var tdState = null;
  var TD_MONSTERS = [
    { cls: 'class-4b', tag: '4B', img: 'assets/monsters/art/emberwing_growing_cheer.webp', col: '#ff5fa2', name: 'Emberwing' },
    { cls: 'class-4a', tag: '4A', img: 'assets/monsters/art/aquafind_growing_cheer.webp', col: '#4f9dff', name: 'Aquafind' },
    { cls: 'class-3a', tag: '3A', img: 'assets/monsters/art/sparktail_growing_cheer.webp', col: '#ffb320', name: 'Sparktail' },
    { cls: 'class-3b', tag: '3B', img: 'assets/monsters/art/florasprout_growing_cheer.webp', col: '#2fc58a', name: 'Florasprout' }
  ];
  function todayNowPlayingTitle(st) {
    var e = st.timed[st.selIdx];
    if (!e) return '';
    return pad(st.selIdx + 1) + ' · ' + splitTitle(e.title).main;
  }
  function todayStageHtml(st) {
    var e = st.timed[st.selIdx];
    if (!e) return '';
    var isCur = st.selIdx === st.curIdx;
    var whenTag = st.tries
      ? 'First on ' + st.day.toLocaleDateString('en-GB', { weekday: 'long' }) + ' · ' + esc(e.time)
      : (isCur ? (st.curIsNow ? '● Live now · ' + esc(e.time) : '▶ Up next · ' + esc(e.time)) : 'Lesson ' + (st.selIdx + 1) + ' of ' + st.timed.length + ' · ' + esc(e.time));
    if (st.tries && st.selIdx > 0) whenTag = st.day.toLocaleDateString('en-GB', { weekday: 'long' }) + ' · ' + esc(e.time);
    var sc = sceneFor(e);
    var up = unitPagesOf(e, st.selIdx, st.timed.length);
    var clsTxt = e.classId ? 'Class ' + shortCls(e.classId) : 'All Classes';
    var clsCol = classColor(e.classId);
    var items = actionItems(e, true);
    var mainAct = items[0] || { label: '🪄 Smart Board', onclick: "PlatformNav.go('smartboard')" };
    var mainLabel = /^▶|^⚓/.test(mainAct.label) ? mainAct.label : '▶ Start · ' + mainAct.label;
    var restActs = items.slice(1);
    var monsterBar = '<div class="td-monsters">' +
      '<span class="td-m-lbl">Class Boards</span>' +
      '<div class="td-m-row">' + TD_MONSTERS.map(function (m) {
        return '<button type="button" class="td-m-btn" onclick="PlatformNav.go(\'class\',\'' + m.cls + '\')" title="Open Class Board ' + m.tag + '">' +
          '<img src="' + m.img + '" alt="' + m.name + '" style="border-color:' + m.col + '" decoding="async" draggable="false">' +
          '<span>' + m.tag + '</span></button>';
      }).join('') + '</div></div>';
    return '<div class="td-stats">' +
        '<div class="td-stat"><div class="td-stat-v teal">' + esc(e.time || '—') + ' · 40 min</div><div class="td-stat-l">Lesson Time</div></div>' +
        '<div class="td-stat"><div class="td-stat-v"><span class="td-dot" style="display:inline-block;vertical-align:middle;margin-right:7px;background:' + clsCol + '"></span>' + esc(clsTxt) + '</div><div class="td-stat-l">Class</div></div>' +
        '<div class="td-stat"><div class="td-stat-v">' + esc(up.val) + '</div><div class="td-stat-l">' + esc(up.lbl) + '</div></div>' +
      '</div>' +
      '<div class="td-hero">' +
        '<div class="td-media">' +
          '<img class="' + (sc.cover ? 'cover' : 'icon') + '" src="' + sc.src + '" alt="" decoding="async" draggable="false">' +
          '<span class="td-badge' + (isCur && st.curIsNow ? ' now' : '') + '">' + whenTag + '</span>' +
        '</div>' +
        '<div class="td-tray">' +
          '<div class="td-tray-top">' +
            '<div class="td-tray-copy">' +
              '<h2 class="td-h2">' + esc(splitTitle(e.title).main) + '</h2>' +
              '<p class="td-desc">' + esc(summaryFor(e)) + '</p>' +
            '</div>' +
            '<button type="button" class="td-start" onclick="' + mainAct.onclick + '">' + mainLabel + '</button>' +
          '</div>' +
          (restActs.length ? '<div class="td-sub-acts">' + restActs.map(function (a) {
            return '<button type="button" class="td-btn" onclick="' + a.onclick + '">' + a.label + '</button>';
          }).join('') + '</div>' : '') +
        '</div>' +
      '</div>' +
      monsterBar;
  }
  function pickToday(k) {
    if (!tdState || !tdState.timed || !tdState.timed[k]) return;
    tdState.selIdx = k;
    var box = tdState.container;
    if (!box) return;
    [].forEach.call(box.querySelectorAll('.td-track'), function (b, i) {
      var on = i === k;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var stage = box.querySelector('#td-stage');
    if (stage) {
      stage.innerHTML = todayStageHtml(tdState);
      if (root.innerWidth <= 940 && stage.scrollIntoView) {
        stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  /* ---------------------------------------------------------------- Neo-Pop Classroom Engagement Hub (Milestones 3 & 4) */
  var DAILY_QUESTS = [
    { id: 'speak5', title: 'Speak 5 English Phrases', target: 5, icon: 'mic' },
    { id: 'pixar1', title: 'Watch Unit 1 Pixar Story', target: 1, icon: 'cinema' },
    { id: 'vocab1', title: 'Play Vocabulary Studio Game', target: 1, icon: 'gamepad' },
    { id: 'exit1',  title: 'Write Exit Sentence', target: 1, icon: 'pencil' }
  ];
  var HUB_TEAM_MASCOTS = {
    'golden eagles': 'assets/monsters/art/emberwing_ultimate.webp',
    'emerald forest': 'assets/monsters/art/florasprout_ultimate.webp',
    'ocean explorers': 'assets/monsters/art/aquafind_ultimate.webp',
    'cosmic phoenix': 'assets/monsters/art/astralight_ultimate.webp',
    'star navigators': 'assets/monsters/art/astralight_growing.webp',
    'crystal panthers': 'assets/monsters/art/frostfluff_ultimate.webp',
    'thunder wolves': 'assets/monsters/art/sparktail_ultimate.webp',
    'solar phoenix': 'assets/monsters/art/emberwing_growing.webp',
    'mystic dragons': 'assets/monsters/art/emberwing_ultimate.webp',
    'solar voyagers': 'assets/monsters/art/sparktail_growing.webp',
    'diamond titans': 'assets/monsters/art/terrashell_ultimate.webp',
    'cyber knights': 'assets/monsters/art/breezefin_ultimate.webp',
    'golden starlights': 'assets/monsters/art/astralight_ultimate.webp',
    'book wizards': 'assets/monsters/art/florasprout_growing.webp',
    'galactic navigators': 'assets/monsters/art/astralight_growing.webp',
    'apex guardians': 'assets/monsters/art/terrashell_advanced.webp'
  };
  var HUB_FALLBACK_MASCOTS = [
    'assets/monsters/art/emberwing_ultimate.webp',
    'assets/monsters/art/florasprout_ultimate.webp',
    'assets/monsters/art/aquafind_ultimate.webp',
    'assets/monsters/art/astralight_ultimate.webp'
  ];
  var HUB_FALLBACK_TEAMS = [
    { id: 't-eagles', name: 'Golden Eagles', color: '#eab308', xp: 0 },
    { id: 't-forest', name: 'Emerald Forest', color: '#10b981', xp: 0 },
    { id: 't-ocean',  name: 'Ocean Explorers', color: '#38bdf8', xp: 0 },
    { id: 't-phoenix', name: 'Cosmic Phoenix', color: '#ec4899', xp: 0 }
  ];
  var hubSelectedClassId = '';
  var hubAudioCtx = null;

  function playQuestSfx(isComplete) {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!hubAudioCtx) hubAudioCtx = new AC();
      if (hubAudioCtx.state === 'suspended') hubAudioCtx.resume().catch(function () {});
      var now = hubAudioCtx.currentTime;
      var notes = isComplete ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880.0];
      var stag = isComplete ? 0.055 : 0.03;
      var dur = isComplete ? 0.34 : 0.16;
      notes.forEach(function (freq, i) {
        var o = hubAudioCtx.createOscillator(), g = hubAudioCtx.createGain();
        o.type = isComplete ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(freq, now + i * stag);
        g.gain.setValueAtTime(0.001, now + i * stag);
        g.gain.linearRampToValueAtTime(isComplete ? 0.13 : 0.09, now + i * stag + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * stag + dur);
        o.connect(g); g.connect(hubAudioCtx.destination);
        o.start(now + i * stag);
        o.stop(now + i * stag + dur + 0.04);
      });
    } catch (e) { /* audio optional */ }
  }

  function questSvg(kind) {
    var d = {
      mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 10.5a7 7 0 0 0 14 0"/><path d="M12 17.5v3.5m-4 0h8"/>',
      cinema: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18"/><path d="m7.5 5 2 5M14.5 5l2 5"/><polygon points="10 13 15 15.5 10 18 10 13" fill="currentColor" stroke="none"/>',
      gamepad: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13" r="1" fill="currentColor" stroke="none"/>',
      pencil: '<path d="M4 20h4l10.5-10.5a2.4 2.4 0 0 0-3.4-3.4L4.6 16.6 4 20Z"/><path d="m13.5 6.5 4 4"/>',
      check: '<polyline points="4 12.5 9.5 18 20 6.5"/>',
      crown: '<path d="M3 17h18l-1.5-9-4.5 4-3-6-3 6-4.5-4L3 17Z" fill="currentColor" stroke="#141414" stroke-width="1.6" stroke-linejoin="round"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (d[kind] || d.check) + '</svg>';
  }

  function doodleArrowSvg() {
    return '<svg class="np-doodle-arrow" viewBox="0 0 42 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 7c12-3 24 3 27 18"/><path d="M23 21l8 5 4-9"/></svg>';
  }

  function dailyQuestKey() {
    return 'eaa_daily_quests_' + ymd(new Date());
  }
  function readDailyQuests() {
    var out = {};
    DAILY_QUESTS.forEach(function (q) { out[q.id] = 0; });
    try {
      var raw = localStorage.getItem(dailyQuestKey());
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          DAILY_QUESTS.forEach(function (q) {
            var n = parseInt(parsed[q.id], 10);
            if (!isNaN(n)) out[q.id] = Math.max(0, Math.min(q.target, n));
          });
        }
      }
    } catch (e) { /* ignore storage errors */ }
    return out;
  }
  function writeDailyQuests(map) {
    try { localStorage.setItem(dailyQuestKey(), JSON.stringify(map)); } catch (e) { /* ignore */ }
  }
  function advanceQuest(id) {
    var q = DAILY_QUESTS.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    var map = readDailyQuests();
    var cur = map[id] || 0;
    var next = cur < q.target ? cur + 1 : 0;
    map[id] = next;
    writeDailyQuests(map);
    playQuestSfx(next === q.target);
    refreshHub();
  }
  function resetQuests() {
    var map = {};
    DAILY_QUESTS.forEach(function (q) { map[q.id] = 0; });
    writeDailyQuests(map);
    playQuestSfx(false);
    refreshHub();
  }

  function activeHubClassId() {
    var list = classes();
    if (hubSelectedClassId && list.some(function (c) { return c.id === hubSelectedClassId; })) {
      return hubSelectedClassId;
    }
    try {
      var act = S() && S().getActiveClass && S().getActiveClass();
      if (act && act.id) return act.id;
    } catch (e) { /* ignore */ }
    return (list[0] && list[0].id) || 'class-3a';
  }
  function switchHubClass(clsId) {
    if (!clsId) return;
    hubSelectedClassId = clsId;
    refreshHub();
  }

  function hubMascotFor(name, idx) {
    var key = String(name || '').toLowerCase().trim();
    return HUB_TEAM_MASCOTS[key] || HUB_FALLBACK_MASCOTS[idx % HUB_FALLBACK_MASCOTS.length];
  }

  function renderEngagementHubHtml() {
    var qMap = readDailyQuests();
    var doneCount = 0;   /* a checklist only: it never gives XP (the teacher does that on Give XP, with a reason) */
    var questRowsHtml = DAILY_QUESTS.map(function (q) {
      var val = qMap[q.id] || 0;
      var done = val >= q.target;
      if (done) doneCount++;
      var pct = Math.round((val / q.target) * 100);
      var cta = done
        ? '<span class="np-sticker is-done">DONE!</span>'
        : '<span class="np-q-cta">' + (q.target > 1 ? '+1 (' + val + '/' + q.target + ')' : 'Complete') + '</span>';
      return '<button type="button" class="np-quest-item' + (done ? ' is-done' : '') + '" aria-pressed="' + (done ? 'true' : 'false') + '" onclick="PlatformNav.advanceQuest(\'' + q.id + '\')">' +
        '<span class="np-quest-ico">' + questSvg(done ? 'check' : q.icon) + '</span>' +
        '<span class="np-quest-main">' +
          '<span class="np-quest-row-top"><span class="np-quest-name">' + esc(q.title) + '</span><span class="np-quest-count">' + val + '/' + q.target + '</span></span>' +
          '<span class="np-prog-track"><span class="np-prog-bar" style="width:' + pct + '%"></span></span>' +
        '</span>' +
        cta +
      '</button>';
    }).join('');

    var questCardHtml = '<article class="np-quest-card" aria-label="Class checklist">' +
      '<header class="np-card-hd np-quest-hd">' +
        '<div class="np-head-copy">' +
          '<span class="np-kicker">TODAY IN CLASS</span>' +
          '<h2 class="np-hd-title">CLASS CHECKLIST</h2>' +
        '</div>' +
      '</header>' +
      '<div class="np-quest-list">' + questRowsHtml + '</div>' +
      '<div class="np-quest-foot">' +
        '<span class="np-q-sum"><span>' + doneCount + ' / ' + DAILY_QUESTS.length + ' Done</span></span>' +
        '<button type="button" class="np-mini-reset" onclick="PlatformNav.resetQuests()">Reset Today</button>' +
      '</div>' +
    '</article>';

    /* Card B — Team Battle + Top 3 Weekly Champions */
    var st = S();
    var clsList = classes();
    var clsId = activeHubClassId();
    var clsPillsHtml = clsList.slice(0, 6).map(function (c) {
      var tag = shortCls(c.id) || c.name || c.id;
      return '<button type="button" class="np-cls-pill' + (c.id === clsId ? ' on' : '') + '" onclick="PlatformNav.switchHubClass(\'' + jsq(c.id) + '\')">' + esc(tag) + '</button>';
    }).join('');

    var rawGroups = [];
    try { if (st && st.getGroups) rawGroups = st.getGroups(clsId) || []; } catch (e) { rawGroups = []; }
    var teams = (rawGroups.length ? rawGroups.slice(0, 4) : HUB_FALLBACK_TEAMS).map(function (g, idx) {
      var txp = 0;
      if (st && rawGroups.length) {
        try {
          /* Season 2 points, the same as the Give XP board and the island (lifetime XP while the season is off) */
          if (root.EAASeason && root.EAASeason.boardXP && Array.isArray(g.studentIds) && st.getStudent) {
            txp = g.studentIds.reduce(function (acc, sid) {
              var p = st.getStudent(sid);
              return p ? acc + (Number(root.EAASeason.boardXP(p, st.calculateMonsterState ? st.calculateMonsterState(p.id) : null)) || 0) : acc;
            }, 0);
          } else if (typeof st.getGroupTotalXP === 'function') txp = Number(st.getGroupTotalXP(g.id)) || 0;
          else if (Array.isArray(g.studentIds) && typeof st.getStudentTotalXP === 'function') {
            txp = g.studentIds.reduce(function (acc, sid) { return acc + (Number(st.getStudentTotalXP(sid)) || 0); }, 0);
          }
        } catch (e) { txp = 0; }
      }
      return {
        id: g.id,
        name: g.name || ('Team ' + (idx + 1)),
        color: g.color || ['#eab308', '#10b981', '#38bdf8', '#ec4899'][idx % 4],
        mascot: hubMascotFor(g.name, idx),
        xp: txp
      };
    });
    var maxTeamXp = teams.reduce(function (m, t) { return Math.max(m, t.xp); }, 0);
    var teamsHtml = teams.map(function (t) {
      var isLead = maxTeamXp > 0 && t.xp === maxTeamXp;
      var pct = t.xp > 0 ? Math.max(12, Math.round((t.xp / maxTeamXp) * 100)) : 0;   /* an empty bar really means 0 XP */
      return '<button type="button" class="np-team-box' + (isLead ? ' is-lead' : '') + '" style="--tc:' + esc(t.color) + '" onclick="PlatformNav.go(\'class\',\'' + jsq(clsId) + '\')" title="Open Class Board">' +
        (isLead ? '<span class="np-team-lead">#1 LEAD</span>' : '') +
        '<span class="np-team-crest"><img src="' + esc(t.mascot) + '" alt="' + esc(t.name) + '" decoding="async" draggable="false"></span>' +
        '<span class="np-team-info">' +
          '<span class="np-team-name">' + esc(t.name) + '</span>' +
          '<span class="np-team-score">' + t.xp.toLocaleString() + ' XP</span>' +
          '<span class="np-team-prog"><span class="np-team-bar" style="width:' + pct + '%"></span></span>' +
        '</span>' +
      '</button>';
    }).join('');

    /* Strictly Top 3 Weekly Champions celebration (zero public bottom ranking) */
    var rawPupils = [];
    try { if (st && st.getStudents) rawPupils = st.getStudents(clsId) || []; } catch (e) { rawPupils = []; }
    var ranked = rawPupils.map(function (p) {
      var pxp = 0;
      try {
        pxp = (st && typeof st.getStudentWeeklyXP === 'function') ? (Number(st.getStudentWeeklyXP(p.id)) || 0) : 0;   /* since Monday */
      } catch (e) { pxp = 0; }
      var first = String(p.firstName || '').trim() || String(p.name || '').trim().split(/\s+/)[0] || 'Champion';
      return { id: p.id, name: first, xp: pxp };
    }).filter(function (p) { return p.xp > 0; }).sort(function (a, b) { return b.xp - a.xp; }).slice(0, 3);

    var podiumOrder = ranked.length >= 3 ? [1, 0, 2] : ranked.map(function (_, i) { return i; });
    var podiumHtml = ranked.length
      ? '<div class="np-podium">' + podiumOrder.map(function (rankIdx) {
          var p = ranked[rankIdx];
          var place = rankIdx + 1;
          var pic = 'assets/monsters/art/sparktail_growing_cheer.webp';
          try {
            if (root.PupilAvatars && typeof root.PupilAvatars.pictureFor === 'function') {
              pic = root.PupilAvatars.pictureFor(p.id) || pic;
            }
          } catch (e) { /* fallback */ }
          return '<button type="button" class="np-podium-slot rank-' + place + '" onclick="PlatformNav.go(\'class\',\'' + jsq(clsId) + '\')" title="Celebrate on Class Board">' +
            (place === 1 ? '<span class="np-pod-crown">' + questSvg('crown') + '</span>' : '') +
            '<span class="np-podium-av">' +
              '<img src="' + esc(pic) + '" alt="' + esc(p.name) + '" decoding="async" draggable="false" onerror="this.src=\'assets/monsters/art/sparktail_growing_cheer.webp\'">' +
            '</span>' +
            '<span class="np-podium-medal">#' + place + '</span>' +
            '<span class="np-podium-name">' + esc(p.name) + '</span>' +
            '<span class="np-podium-xp">' + p.xp.toLocaleString() + ' XP</span>' +
          '</button>';
        }).join('') + '</div>'
      : '<div style="font-weight:800;font-size:.86rem;color:#6B655D;text-align:center;padding:12px 6px">Open Class Board to award XP and crown this week\'s Top 3 Champions!</div>';

    var battleCardHtml = '<article class="np-battle-card" aria-label="Team Battle and Weekly Champions">' +
      '<header class="np-card-hd np-battle-hd">' +
        '<div class="np-head-copy">' +
          '<span class="np-kicker">4-TEAM SHOWDOWN</span>' +
          '<h2 class="np-hd-title">TEAM BATTLE</h2>' +
        '</div>' +
        (clsPillsHtml ? '<div class="np-cls-mini" role="group" aria-label="Choose class">' + clsPillsHtml + '</div>' : '') +
      '</header>' +
      '<div class="np-battle-grid">' + teamsHtml + '</div>' +
      '<div class="np-podium-wrap">' +
        '<div class="np-podium-head">' +
          '<h3 class="np-podium-title">TOP 3 WEEKLY CHAMPIONS</h3>' +
          '<span class="np-podium-tag">' + esc(shortCls(clsId) || 'CLASS') + ' STARS</span>' +
        '</div>' +
        podiumHtml +
      '</div>' +
    '</article>';

    return '<section class="np-hub-grid" aria-label="Class checklist and Team Battle">' + questCardHtml + battleCardHtml + '</section>';
  }

  function refreshHub() {
    var slot = document.getElementById('np-hub-slot');
    if (slot) slot.innerHTML = renderEngagementHubHtml();
  }
  try {
    root.addEventListener('eaa:avatars-ready', refreshHub);
    document.addEventListener('eaa:avatars-ready', refreshHub);
    root.addEventListener('eaa:season', refreshHub);
  } catch (e) { /* optional */ }

  function renderToday(c) {
    var now = new Date(), day = new Date(now), list = eventsOn(day), tries = 0, finished = false;
    while (!list.some(function (e) { return e.time; }) && tries < 21) { day.setDate(day.getDate() + 1); list = eventsOn(day); tries++; }
    var timed = list.filter(function (e) { return e.time; }), notes = list.filter(function (e) { return !e.time; });
    var nowM = tries ? -1 : now.getHours() * 60 + now.getMinutes(), cur = null, curIdx = 0, curIsNow = false;
    for (var i = 0; i < timed.length; i++) { var t = mins(timed[i].time); if (t + 40 > nowM) { cur = timed[i]; curIdx = i; curIsNow = t <= nowM; break; } }
    if (!cur && timed.length && !tries) {   /* today is finished: get ready for the next school day */
      do { day.setDate(day.getDate() + 1); list = eventsOn(day); tries++; } while (!list.some(function (e) { return e.time; }) && tries < 21);
      timed = list.filter(function (e) { return e.time; }); notes = list.filter(function (e) { return !e.time; }); cur = timed[0] || null; curIdx = 0; nowM = -1; finished = true;
    }
    var label = tries ? dayName(day) : 'Today';
    var hello = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
    /* the gatefold header below names the day, so this line does not repeat it */
    var dateLine = finished
      ? 'Today’s lessons are done'
      : tries
        ? 'No lessons today'
        : 'Have a lovely teaching day';
    tdState = { container: c, timed: timed, day: day, tries: tries, finished: finished, nowM: nowM, curIdx: curIdx, curIsNow: curIsNow, selIdx: curIdx };

    var html = CSS + '<div class="pn pn-today">' +
      '<div class="td-head">' +
        '<div class="td-brand-chip">' +
          '<img src="season2/art/o_great_lantern.webp" alt="" decoding="async" draggable="false">' +
          '<div class="td-brand-copy">' +
            '<h1 class="td-greet">' + esc(hello) + '</h1>' +
            '<span class="td-date-txt' + (tries || finished ? ' away' : '') + '">' + dateLine + '</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          '<button type="button" class="pn-wkbtn" onclick="PlatformNav.go(\'library\')"><span>Units 1–6 Map</span></button>' +
          '<button type="button" class="pn-wkbtn" onclick="PlatformNav.go(\'buzz\')"><span>Kids Daily Buzz</span></button>' +
          '<button type="button" class="pn-wkbtn" onclick="PlatformNav.go(\'calendar\')"><img src="platform-art/dock/more/week-plan.webp" alt="" decoding="async" draggable="false"><span>Week Plan</span></button>' +
        '</div>' +
      '</div>' +
      '';

    if (timed.length) {
      var bdays = birthdaysOn(day);
      var makeRow = function (e, k) {
        var done = !tries && mins(e.time) + 40 <= nowM;
        var isCur = k === curIdx;
        var cls = e.classId ? shortCls(e.classId) : '—';
        var col = classColor(e.classId);
        var tag = isCur ? '<span class="td-live-tag' + (curIsNow ? '' : ' next') + '">' + (curIsNow ? '● Now' : '▶ Up next') + '</span>' : '';
        return '<button type="button" class="td-track' + (done ? ' done' : '') + (isCur ? ' sel' : '') + '" id="pn-l' + k + '" aria-pressed="' + (isCur ? 'true' : 'false') + '" onclick="PlatformNav.pickToday(' + k + ')">' +
          '<span class="td-cls-chip"><span class="td-dot" style="background:' + col + '"></span>' + esc(cls) + '</span>' +
          '<span class="td-tr-mid">' +
            '<span class="td-tr-name">' + esc(splitTitle(e.title).main) + '</span>' +
            (tag ? '<span class="td-tr-meta">' + tag + '</span>' : '') +
          '</span>' +
          '<span class="td-tr-right"><span class="td-time-pill">' + esc(e.time) + '</span><span class="td-mins">40 min</span></span>' +
        '</button>';
      };
      var amIdx = [], pmIdx = [];
      timed.forEach(function (e, k) { if (mins(e.time) < 12 * 60 + 30) amIdx.push(k); else pmIdx.push(k); });
      var trackHtml = (amIdx.length && pmIdx.length)
        ? '<div class="td-grp-lbl">Morning · Part 1</div><div class="td-tracks" role="list">' + amIdx.map(function (k) { return makeRow(timed[k], k); }).join('') + '</div>' +
          '<div class="td-grp-lbl">Afternoon · Part 2</div><div class="td-tracks" role="list">' + pmIdx.map(function (k) { return makeRow(timed[k], k); }).join('') + '</div>'
        : '<div class="td-tracks" role="list">' + timed.map(makeRow).join('') + '</div>';

      var extraNotes = (notes.length || bdays.length) ? '<div class="td-notes">' +
        notes.map(function (e) { return '<div class="td-note-row">' + (TYPE_ICON[e.type] || '📌') + ' ' + esc(e.title) + '</div>'; }).join('') +
        bdays.map(function (e) { return '<div class="td-note-row">🎂 ' + esc(e.title) + '</div>'; }).join('') +
      '</div>' : '';

      var npEye = tries ? 'Next school day' : (curIsNow ? '● Live now' : 'Today');
      html += '<div class="td-gatefold">' +
        '<div class="td-np">' +
          '<div class="td-np-l">' +
            '<div class="td-disc"><img src="season2/art/o_great_lantern.webp" alt="" decoding="async" draggable="false"></div>' +
            '<div style="min-width:0">' +
              '<div class="td-np-eye">' + esc(npEye) + '</div>' +
              '<div class="td-np-title">' + esc(dayName(day)) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="td-np-r">' +
            '<span class="td-count">' + timed.length + (timed.length === 1 ? ' lesson' : ' lessons') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="td-sheet">' +
          '<div class="td-left" id="pn-list">' +
            extraNotes +
            trackHtml +
          '</div>' +
          '<div class="td-right" id="td-stage" aria-live="polite">' + todayStageHtml(tdState) + '</div>' +
        '</div>' +
      '</div>';
    } else {
      html += '<div class="td-empty">' +
        '<div><h2 class="td-h2">No lessons on the calendar yet</h2><p class="td-desc">The timetable has no lessons for the next three weeks. Open Week Plan to add classes.</p></div>' +
        '<button type="button" class="td-start" onclick="PlatformNav.go(\'calendar\')">📅 Open Week Plan</button>' +
      '</div>';
    }

    /* the day comes first; unit packs, class progress and shortcuts follow. The magazine has its own page (renderBuzz). */
    html += '<h2 class="pn-sec">Unit packs</h2>' +
      '<section class="td-u1-strip" aria-label="Unit packs">' +
        '<article class="td-u1-card np-today-card" style="--uc:#1F8A8A;--ucd:#0F5257">' +
          '<div class="td-u1-pic"><img src="games/unit1-studio/art/u1_g3_messy.webp" alt="Grade 3 Unit 1 Clara Invention Workshop" decoding="async"><span class="td-u1-tag">Grade 3 · Unit 1</span></div>' +
          '<div class="td-u1-body">' +
            '<h3>What Does It Do? · Clara\'s Pixar Workshop</h3>' +
            '<p>Sequence &amp; cl- blend · Fix the messy room glitches, test Clara\'s robot &amp; invent!</p>' +
            '<div class="td-u1-acts">' +
              '<a class="td-u1-btn main" href="games/unit1-studio/index.html?grade=3">Video, Song &amp; 3 Games</a>' +
              '<a class="td-u1-btn" href="studio/index.html?unit=g3-u1">35-Min Show</a>' +
              '<a class="td-u1-btn" href="games/motion-arena/index.html?unit=g3-u1">Camera AR</a>' +
              '<a class="td-u1-btn" href="games/cannon3d/index.html?set=u1-g3-pro">Cannon 3D</a>' +
              '<a class="td-u1-btn" href="games/bowling3d/index.html?set=u1-g3-pro">Bowling 3D</a>' +
              '<a class="td-u1-btn" href="lesson-plans/Unit1-Grade3-Kids-Newspaper.html" target="_blank" rel="noopener">Newspaper HW</a>' +
              '<a class="td-u1-btn" href="studio/home.html?unit=g3-u1">Home Link</a>' +
            '</div>' +
          '</div>' +
        '</article>' +
        '<article class="td-u1-card np-today-card" style="--uc:#0F766E;--ucd:#115E59">' +
          '<div class="td-u1-pic"><img src="unit2-forest-lessons/art/bg_village_day.webp" alt="Grade 4 Unit 2 What Lives Here — Forests and The Swallow\'s Gift" decoding="async"><span class="td-u1-tag">Grade 4 · Unit 2</span></div>' +
          '<div class="td-u1-body">' +
            '<h3>What Lives Here? · Forests &amp; Swallow\'s Gift</h3>' +
            '<p>2 × 40-Min Pro Smartboard Pack · Spotlight Reveal, 30s Pixar Trailer, 3-Tier Build &amp; Camera Dubbing!</p>' +
            '<div class="td-u1-acts">' +
              '<a class="td-u1-btn main" href="unit2-g4-tomorrow/index.html?lesson=1">L1 · Forests (40m)</a>' +
              '<a class="td-u1-btn main" href="unit2-g4-tomorrow/index.html?lesson=2">L2 · Swallow\'s Gift (40m)</a>' +
              '<a class="td-u1-btn" href="lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html" target="_blank" rel="noopener">Print Desk Cards</a>' +
              '<a class="td-u1-btn" href="games/cannon3d/index.html?set=u2-g4-pro">Cannon 3D</a>' +
              '<a class="td-u1-btn" href="games/bowling3d/index.html?set=u2-g4-pro">Bowling 3D</a>' +
              '<a class="td-u1-btn" href="games/bomb3d/index.html?set=u2-g4-pro">Bomb 3D</a>' +
              '<a class="td-u1-btn" href="games/unit1-studio/index.html?grade=4">Unit 1 Archive</a>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</section>';
    html += '<div id="np-hub-slot">' + renderEngagementHubHtml() + '</div>';

    var gNow = activeGrade();
    html += '<h2 class="pn-sec">Quick Open</h2><div class="pn-tiles sm">' +
      tile('games/slingshot2d/art/prop_slingshot.webp', 'Lantern Slingshot Pro', '4-Fortress Race & Pupil Avatars', "PlatformNav.go('url','games/slingshot2d/index.html')") +
      tile(gNow === 4 ? 'games/unit1-studio/art/u1_g4_wonderland_door.webp' : 'games/unit1-studio/art/u1_g3_story_plan.webp', 'Unit 1 Pixar Studio', 'Grade ' + gNow + ' · Story + 3 Interactive Games', "PlatformNav.go('url','games/unit1-studio/index.html?grade=" + gNow + "')") +
      tile('season2/art/o_great_lantern.webp', 'Kids Daily Buzz', 'Videos, songs and votes', "PlatformNav.go('buzz')") +
      tile('platform-art/dock/more/library.webp', 'Library', 'Lessons and games', "PlatformNav.go('library')") +
      tile('platform-art/dock/tools/smart-board.webp', 'Smart Board', 'Write, cards, pictures', "PlatformNav.go('smartboard')") +
      tile('platform-art/dock/tools/magic-book.webp', 'Magic Book', 'Grade ' + gNow + ', Unit 5', "PlatformNav.go('book')") +
      tile('platform-art/dock/tools/game-maker.webp', 'Game Maker', 'A game from any words', "PlatformNav.go('gm')") +
      '</div></div>';
    c.innerHTML = html;
  }

  /* ---------------------------------------------------------------- Kids Daily Buzz (the break-time magazine, js/today-trends.js) */
  function renderBuzz(c) {
    if (c.querySelector('#td-buzz-section')) return;   /* cloud updates redraw pages: never restart a video or song that is playing */
    var has = root.TodayTrends && typeof root.TodayTrends.renderHtml === 'function';
    c.innerHTML = CSS + '<div class="pn pn-today">' +
      '<div class="td-head"><button type="button" class="pn-wkbtn" onclick="PlatformNav.go(\'today\')"><span>← Today</span></button></div>' +
      (has ? root.TodayTrends.renderHtml() : '<div class="td-empty"><p class="td-desc">The magazine did not load. Refresh the page and try again.</p></div>') +
      '</div>';
  }

  /* ---------------------------------------------------------------- 3D Island Home (owned by js/island-shell.js) */
  function renderHome(c) {
    if (c) c.innerHTML = '';
    if (root.IslandShell && typeof root.IslandShell.goIsland === 'function') {
      root.IslandShell.goIsland();
    }
  }

  /* ---------------------------------------------------------------- Board & Book */
  function renderTools(c) {
    c.innerHTML = CSS + '<div class="pn"><div class="pn-np-hero"><div class="pn-np-eyebrow">ENGLISH ADVENTURE ACADEMY ★</div><h1>Board &amp; Book</h1><div class="sub">The Class Board, the Smart Board, the Magic Book and every classroom tool.</div></div>' +
      '<div class="pn-tiles">' +
        tile('platform-art/dock/tools/class-board.webp', 'Class Board', 'Teams, points, timer and picker', "switchView('board')") +
        tile('platform-art/dock/tools/smart-board.webp', 'Smart Board', 'Neat writing, word cards, pictures', "PlatformNav.go('smartboard')") +
        tile(svgIcon('doccam', 52), 'Document Camera', 'Live desk visualizer: freeze, zoom & draw', "PlatformNav.go('doccam')") +
        tile('platform-art/dock/tools/magic-book.webp', 'Magic Book, Grade 3', "Unit 5: Let's Go Back", "PlatformNav.go('book',3)") +
        tile('platform-art/dock/tools/magic-book.webp', 'Magic Book, Grade 4', 'Unit 5: Make Some Noise', "PlatformNav.go('book',4)") +
        tile('platform-art/dock/tools/game-maker.webp', 'Game Maker', 'Turn any unit into a team game', "PlatformNav.go('gm')") +
      '</div><h2 class="pn-sec">Classroom tools</h2><div class="pn-tiles sm">' +
        tile('platform-art/dock/tools/timer.webp', 'Timer', 'Count down a task', "PlatformNav.go('timer')") +
        tile('platform-art/dock/tools/picker.webp', 'Pick a pupil', 'Everyone once before repeats', "PlatformNav.go('pick')") +
        tile('platform-art/dock/more/pair-picker.webp', 'Slime Pair Picker', 'Pick 2 speakers for dialogues', "PlatformNav.go('pairpicker')") +
        tile('platform-art/dock/tools/groups.webp', 'Groups', 'Make teams on the board', "PlatformNav.go('groups')") +
        tile('platform-art/dock/tools/sleepy.webp', 'Sleepy Mio', 'The quiet game', "PlatformNav.go('sleepy')") +
        tile('platform-art/dock/more/karaoke.webp', 'Karaoke', 'Pupils read one by one', "PlatformNav.go('karaoke')") +
        tile('platform-art/dock/more/bathroom.webp', 'Bathroom pass', 'Sign out and back in', "PlatformNav.go('bathroom')") +
      '</div></div>';
  }

  /* ---------------------------------------------------------------- More */
  var MORE_ART = { calendar: 'week-plan', library: 'library', plans: 'lesson-plans', command: 'teacher-hub', 'store-teacher': 'store-settings', floor: 'season2/art/r_floor_trophy.webp', mystery: 'season2/art/o_great_lantern.webp', show: 'season2/art/o_star_chair.webp', season: 'season2/art/r_season2_emblem.webp', lantern: 'lantern-island', 'lesson-archive': 'old-lessons', settings: 'school-settings', archived: 'archived', backups: 'backups', layout: 'old-layout' };
  var MORE_SVG = { boardcode: 'boardcode', xpcheck: 'xpcheck', calendar: 'calendar', library: 'library', plans: 'plans', command: 'teacher', 'store-teacher': 'coin', floor: 'trophy', hwmod: 'hwmod', mystery: 'mystery', show: 'mic', 'lesson-archive': 'box', settings: 'settings', archived: 'archived', season: 'star', backups: 'backups', layout: 'layout', lantern: 'lantern' };
  function renderMore(c) {
    var showLegacy = /(?:^|[?&])legacy=1(?:&|$)/.test(location.search || '');
    var grp = function (g) {
      return MORE.filter(function (m) {
        if (m.g !== g) return false;
        if (m.v === 'layout' && !showLegacy) return false;
        return true;
      }).map(function (m) {
        var a = MORE_ART[m.v];
        var pic = a
          ? (a.indexOf('/') >= 0 ? a : 'platform-art/dock/more/' + a + '.webp')
          : svgIcon(MORE_SVG[m.v] || 'planning', 48);
        return tile(pic, m.label, m.tip, "PlatformNav.go('" + m.v + "')");
      }).join('');
    };
    var lay = (root.IslandShell && root.IslandShell.layout) ? root.IslandShell.layout() : 'island';
    c.innerHTML = CSS + '<div class="pn"><div class="pn-np-hero"><div class="pn-np-eyebrow">ENGLISH ADVENTURE ACADEMY ★</div><h1>More &amp; Teacher Hub</h1><div class="sub">Planning at home, curriculum library, and settings. Everything for the lesson is in the Dock at the bottom.</div></div>' +
      '<h2 class="pn-sec" style="display:flex;align-items:center;gap:8px">' + svgIcon('planning', 22) + '<span>Planning</span></h2><div class="pn-tiles sm">' + grp('plan') + '</div>' +
      '<h2 class="pn-sec" style="display:flex;align-items:center;gap:8px">' + svgIcon('settings', 22) + '<span>Settings</span></h2><div class="pn-tiles sm">' + grp('set') + '</div>' +
      (showLegacy || lay === 'classic' ? '<div class="sub" style="margin-top:10px">This device uses the ' + (lay === 'classic' ? '<b>old layout</b> (sidebar).' : '<b>island layout</b> (Dock at the bottom).') + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------------- Old lessons */
  var arQ = '';
  function renderLessonArchive(c) {
    var LC = root.LibraryCurate, list = LC && LC.archivedList ? LC.archivedList() : [];
    var q = arQ.toLowerCase(), shown = list.filter(function (g) { return !q || (g.title + ' ' + g.id).toLowerCase().indexOf(q) >= 0; });
    c.innerHTML = CSS + '<div class="pn"><h1>Old lessons</h1><div class="sub">Units 1–4, Halloween, Alice and Wonderland. They are kept out of the Library so it stays short. Nothing is deleted, and Search still finds them.</div>' +
      '<input type="search" placeholder="Find an old lesson" value="' + esc(arQ) + '" oninput="PlatformNav.arFilter(this.value)" style="margin-top:12px;width:min(420px,100%);padding:10px 14px;border-radius:14px;border:2.5px solid #C99A3B;background:#FFF8E8;color:#3B2A1A;font-weight:700">' +
      card(shown.map(function (g) {
        var back = LC.isArchived && !LC.isArchived(g.id);
        return '<div class="pn-row" style="grid-template-columns:1fr auto"><span class="tx">' + esc(g.title) + '</span><span style="display:flex;gap:6px;flex-wrap:wrap">' +
          (g.url ? '<button type="button" class="pn-a s p" onclick="PlatformNav.go(\'url\',\'' + jsq(g.url) + '\')">▶ Open</button>' : '<button type="button" class="pn-a s p" onclick="PlatformNav.go(\'game\',\'' + jsq(g.id) + '\')">▶ Open</button>') +
          (back ? '<button type="button" class="pn-a s" onclick="PlatformNav.arMove(\'' + jsq(g.id) + '\',0)">📦 Archive again</button>' : '<button type="button" class="pn-a s" onclick="PlatformNav.arMove(\'' + jsq(g.id) + '\',1)" title="Show it in the Library again">↩ Back to Library</button>') +
          '</span></div>';
      }).join('') || '<div class="sub">Nothing found.</div>') + '</div>';
  }

  /* ---------------------------------------------------------------- Search everywhere */
  var SETS = [['g3-u5-vocab', "Unit 5 words · Let's Go Back (Grade 3)"], ['g3-u5-timebook', 'The Time Book (Grade 3)'], ['g3-u5-capsules', 'Time capsules (Grade 3)'], ['g3-u5-mega', 'Unit 5 mega mix (Grade 3)'],
    ['g4-u5-vocab', 'Unit 5 words · Make Some Noise (Grade 4)'], ['g4-u5-foley', 'Foley sound studio (Grade 4)'], ['g4-u5-beethoven', 'Beethoven & the concert hall (Grade 4)'], ['g4-u5-mega', 'Unit 5 mega mix (Grade 4)'],
    ['smart-g3', 'Smart mix (Grade 3)'], ['smart-g4', 'Smart mix (Grade 4)'], ['u14-g3', 'Units 1–4 (Grade 3)'], ['u14-g4', 'Units 1–4 (Grade 4)']];
  var TOOLS = [['🪄', 'Smart Board', 'smartboard'], [svgIcon('doccam', 22), 'Document Camera (Visualizer)', 'doccam'], ['📙', 'Magic Book Grade 3', 'book', 3], ['📘', 'Magic Book Grade 4', 'book', 4], ['🎮', 'Game Maker', 'gm'], ['⏱️', 'Timer', 'timer'], ['🎲', 'Pick a pupil', 'pick'], ['👥', 'Groups', 'groups'],
    ['😴', 'Sleepy Mio', 'sleepy'], [svgIcon('mic', 22), 'Karaoke', 'karaoke'], [svgIcon('bathroom', 22), 'Bathroom pass', 'bathroom'], ['🛍️', 'Pupil shop', 'store-pupil'], ['🏆', 'Class Podium', 'rewards'], ['📺', 'Class Board', 'board'], ['⭐', 'Give XP', 'givexp'], [svgIcon('lantern', 22), 'Lantern Island (teacher preview)', 'lantern']];
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i'); }
  function index() {
    var out = [];
    PLACES.forEach(function (p) { out.push({ k: 'Places', icon: p.icon, t: p.label, s: p.tip, a: ['go', p.id] }); });
    MORE.forEach(function (m) { out.push({ k: 'Places', icon: m.icon, t: m.label, s: m.tip, a: ['go', m.v] }); });
    TOOLS.forEach(function (t) { out.push({ k: 'Tools', icon: t[0], t: t[1], a: ['go', t[2], t[3]] }); });
    var LC = root.LibraryCurate;
    (root.GAMES_DATA || []).forEach(function (g) {
      if (!g || !g.id) return;
      var sc = root.ShelfCatalog && g.route ? root.ShelfCatalog.status(g.route) : '';
      if (sc === 'removed' || sc === 'same') return;   // off the platform, or a second link to the same page
      var old = LC && LC.isArchived && LC.isArchived(g.id);
      out.push({ k: old ? 'Old lessons' : 'Lessons & games', icon: old ? '📦' : '🎲', t: g.title, s: [g.grade, g.category].filter(Boolean).join(' · '), extra: (g.tags || []).join(' ') + ' ' + g.id + ' ' + (g.description || ''), a: ['game', g.id] });
    });
    if (LC && LC.archivedList) LC.archivedList().forEach(function (g) { if (g.url) out.push({ k: 'Old lessons', icon: '📦', t: g.title, a: ['url', g.url] }); });
    SETS.forEach(function (s) { out.push({ k: 'Game Maker', icon: '🎮', t: s[1], extra: s[0], a: ['gm', s[0]] }); });
    if (root.ShelfCatalog) {
      root.ShelfCatalog.GAMES.forEach(function (x) { var o = x[5] || {}; out.push({ k: 'Lessons & games', icon: '🎮', t: x[1] + (o.g ? ' (Grade ' + o.g + ')' : ''), s: 'Game · ' + x[2] + ' min', extra: x[3], a: ['url', root.ShelfCatalog.launch(x, activeGrade() === 4 ? 4 : 3, 0)] }); });
    }
    (root.LESSON_PLANS || []).forEach(function (p) {
      out.push({ k: 'Lesson plans', icon: '📋', t: p.title, s: p.grade + (p.date ? ' · ' + p.date : ''), extra: p.file, a: ['url', 'lesson-plans/' + p.file + '.pdf'] });
    });
    [3, 4].forEach(function (g) {
      for (var pg = 72; pg <= 87; pg += 2) out.push({ k: 'Magic Book', icon: g === 3 ? '📙' : '📘', t: 'Magic Book Grade ' + g + ' · pages ' + pg + '–' + (pg + 1), s: 'Unit 5', extra: 'page p ' + pg + ' ' + (pg + 1) + ' book textbook unit 5', a: ['page', g, pg] });
    });
    classes().forEach(function (c) { out.push({ k: 'Classes', icon: '🏫', t: c.name || c.id, s: 'Open the Class Board', a: ['go', 'class', c.id] }); });
    try {
      (S().getStudents() || []).forEach(function (s) {
        var n = ((s.firstName || '') + ' ' + (s.lastName || '')).trim() || s.name; if (!n) return;
        out.push({ k: 'Pupils', icon: '🧑‍🎓', t: n, s: className(s.classId), a: ['pupil', s.id] });
      });
    } catch (e) { /* no pupils */ }
    return out;
  }
  function score(r, words) {
    var t = norm(r.t), all = t + ' ' + norm(r.s) + ' ' + norm(r.extra), sc = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i]; if (!new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(all)) return 0;
      sc += t.indexOf(w) === 0 ? 6 : (' ' + t).indexOf(' ' + w) >= 0 ? 4 : t.indexOf(w) >= 0 ? 2 : 1;
    }
    if (r.k === 'Places' || r.k === 'Tools') sc += 2;
    if (r.k === 'Old lessons') sc -= 1.5;
    return sc;
  }
  var srch = { el: null, res: [], sel: 0, idx: null };
  function openSearch(q) {
    closeSearch(); srch.idx = index();
    var o = document.createElement('div'); o.id = 'pn-search';
    o.style.cssText = 'position:fixed;inset:0;z-index:100050;background:rgba(15,82,87,.44);backdrop-filter:blur(5px);display:flex;justify-content:center;align-items:flex-start;padding:8vh 12px 12px';
    o.innerHTML = '<div style="width:min(720px,100%);background:#FFF8E8;border:4px solid #C99A3B;border-radius:24px;box-shadow:0 28px 70px rgba(59,42,26,.42);overflow:hidden;color:#3B2A1A;font-family:inherit">' +
      '<div style="display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:2px solid #DCC596;background:#F3E2C0"><span style="font-size:1.4rem">🔍</span>' +
      '<input id="pn-q" type="search" autocomplete="off" placeholder="Find a lesson, game, plan, book page, pupil or tool…" style="flex:1;background:transparent;border:0;outline:0;color:#3B2A1A;font:800 1.08rem inherit">' +
      '<button type="button" data-x style="background:#FFF8E8;border:2px solid #C99A3B;border-bottom:4px solid #9E6B18;color:#3B2A1A;border-radius:10px;padding:5px 11px;cursor:pointer;font-weight:800">✕</button></div>' +
      '<div id="pn-res" style="max-height:62vh;overflow:auto;padding:6px 8px 10px"></div></div>';
    document.body.appendChild(o); srch.el = o;
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) closeSearch(); });
    var inp = o.querySelector('#pn-q');
    inp.value = q || ''; inp.addEventListener('input', function () { srch.sel = 0; paint(inp.value); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { srch.sel = Math.min(srch.res.length - 1, srch.sel + 1); paintSel(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { srch.sel = Math.max(0, srch.sel - 1); paintSel(); e.preventDefault(); }
      else if (e.key === 'Enter') { pickResult(srch.sel); e.preventDefault(); }
      else if (e.key === 'Escape') closeSearch();
    });
    paint(inp.value); setTimeout(function () { inp.focus(); }, 30);
  }
  var EMPTY = ['Places', 'Tools'];
  function paint(q) {
    var box = srch.el && srch.el.querySelector('#pn-res'); if (!box) return;
    var words = norm(q).split(/\s+/).filter(Boolean), res;
    if (!words.length) res = srch.idx.filter(function (r) { return EMPTY.indexOf(r.k) >= 0; });
    else res = srch.idx.map(function (r) { return { r: r, s: score(r, words) }; }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 40).map(function (x) { return x.r; });
    srch.res = res;
    var groups = {}, order = [];
    res.forEach(function (r, i) { r._i = i; if (!groups[r.k]) { groups[r.k] = []; order.push(r.k); } groups[r.k].push(r); });
    box.innerHTML = res.length ? order.map(function (k) {
      return '<div style="font-size:.82rem;font-weight:800;color:#7A6248;text-transform:uppercase;letter-spacing:.04em;padding:12px 10px 4px">' + esc(k) + '</div>' + groups[k].map(function (r) {
        return '<button type="button" class="pn-r" data-i="' + r._i + '" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;border-radius:12px;border:0;background:transparent;color:#3B2A1A;cursor:pointer;font:inherit">' +
          '<span style="font-size:1.25rem;width:28px;text-align:center">' + r.icon + '</span><span style="flex:1;min-width:0"><b style="display:block;font-size:.96rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.t) + '</b>' +
          (r.s ? '<small style="color:#7A6248">' + esc(r.s) + '</small>' : '') + '</span></button>';
      }).join('');
    }).join('') : '<div style="padding:24px;text-align:center;color:#7A6248">Nothing found. Try one word, for example <b>time</b>, <b>noise</b> or a pupil’s name.</div>';
    [].forEach.call(box.querySelectorAll('.pn-r'), function (b) {
      b.addEventListener('click', function () { pickResult(+b.getAttribute('data-i')); });
      b.addEventListener('mousemove', function () { if (srch.sel !== +b.getAttribute('data-i')) { srch.sel = +b.getAttribute('data-i'); paintSel(); } });
    });
    paintSel();
  }
  function paintSel() {
    if (!srch.el) return;
    [].forEach.call(srch.el.querySelectorAll('.pn-r'), function (b) {
      var on = +b.getAttribute('data-i') === srch.sel; b.style.background = on ? '#FBEBCE' : 'transparent';
      if (on && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
    });
  }
  function closeSearch() { if (srch.el) { srch.el.remove(); srch.el = null; } }
  function pickResult(i) {
    var r = srch.res[i]; if (!r) return; closeSearch(); var a = r.a;
    if (a[0] === 'go') go(a[1], a[2]);
    else if (a[0] === 'game') go('game', a[1]);
    else if (a[0] === 'gm') go('gm', a[1]);
    else if (a[0] === 'url') go('url', a[1]);
    else if (a[0] === 'page') api.openBook(a[1], a[2]);
    else if (a[0] === 'pupil') {
      if (root.PupilProfile && root.PupilProfile.open) { try { root.PupilProfile.open(a[1]); return; } catch (e) { /* fall through */ } }
      try { var s = S().getStudent(a[1]); if (s && s.classId) S().setActiveClass(s.classId); } catch (e) { /* optional */ }
      sw('board');
    }
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      var role = S() && S().getRole ? S().getRole() : 'teacher'; if (role !== 'teacher') return;
      e.preventDefault(); if (srch.el) closeSearch(); else openSearch();
    }
  });

  var api = {
    PLACES: PLACES, MORE: MORE, placeOf: placeOf, go: go, sidebarHtml: sidebarHtml, railHtml: railHtml, search: openSearch, closeSearch: closeSearch, index: index,
    shipWeek: openShipWeek,
    openBook: function (g, page) { openUrl('magic-book/index.html?grade=' + g + (page ? '&page=' + page : ''), 'magicbook'); },
    pickToday: pickToday,
    advanceQuest: advanceQuest,
    resetQuests: resetQuests,
    switchHubClass: switchHubClass,
    refreshHub: refreshHub,
    jump: function (k) { pickToday(k); var el = document.getElementById('pn-l' + k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
    arFilter: function (v) { arQ = String(v || ''); var c = document.getElementById('app-view-container'); if (c) { renderLessonArchive(c); var i = c.querySelector('input[type=search]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } },
    arMove: function (id, back) { var LC = root.LibraryCurate; if (!LC) return; if (back) LC.bringBack(id); else LC.sendToArchive(id); if (root.showNotification) root.showNotification(back ? 'It is back in the Library.' : 'Moved to Old lessons.'); var c = document.getElementById('app-view-container'); if (c) renderLessonArchive(c); }
  };
  root.PlatformNav = api;
  root.PlatformViews = { home: renderHome, today: renderToday, buzz: renderBuzz, tools: renderTools, more: renderMore, 'lesson-archive': renderLessonArchive,
    'store-pupil': function (c) { if (root.renderPupilShopView) root.renderPupilShopView(c); else c.innerHTML = '<div style="padding:40px;text-align:center">The shop is not loaded.</div>'; },
    'store-teacher': function (c) { if (root.renderClassroomStoreView) root.renderClassroomStoreView(c); else c.innerHTML = '<div style="padding:40px;text-align:center">The store is not loaded.</div>'; } };
})(typeof window !== 'undefined' ? window : this);
