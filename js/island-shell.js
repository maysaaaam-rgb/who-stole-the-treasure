/* ═══════════════════════════════════════════════════════════════
   Island Shell — the 3D island is the teacher's home and never closes.
   (Claude, 29 Nov 2026 · docs/PLATFORM_REPLAN.md + docs/ISLAND_HOME_FIX_PLAN.md)

   • The island iframe lives in ONE persistent layer on <body>, created once.
   • Every page opens as a SHEET in front of the island (the island stops drawing behind it).
   • ONE menu everywhere: the Dock at the bottom
       🏝️ Island · ⭐ Give XP · 🏰 Today · 🎮 Games · 🪄 Board & Book · 🛍️ Shop · ☰ More
     It replaces the sidebar, the Class Mode rail, the phone tab bar and the "+ Create" menu.
   • ONE thin top bar on pages: ← Island · page title · class · 🔍 Search · 🔒 Lock.
   • "Old layout" (More → Settings) brings back the old sidebar on this device only.
   • Give XP: a 2D page in front of the island (reason → amount → pupils / team / class),
     saved through schoolStore.giveXP like the Class Board, with undo.
   • Look: Lantern Island identity (parchment, gold, teal) — island/lantern/IDENTITY.md.
   Exports: window.IslandShell = { openGiveXP, closeGiveXP, goIsland, classic, setLayout, layout, mode, view }
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var FRAME_V = '20261210hd3';
  var WHY = [
    { k: 'speaking', e: '🗣️', t: 'Speaking' }, { k: 'listening', e: '👂', t: 'Listening' },
    { k: 'reading', e: '📖', t: 'Reading' }, { k: 'writing', e: '✏️', t: 'Writing' },
    { k: 'words', e: '🔤', t: 'New words' }, { k: 'helping', e: '🤝', t: 'Helping' },
    { k: 'effort', e: '💪', t: 'Effort' }, { k: 'homework', e: '🏠', t: 'Homework' }
  ];
  var AMTS = [5, 10, 20];
  var AMT_MAX = 200;
  var TEAM_COLORS = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a'];

  /* The Dock: the only menu. `views` = which pages light the button up. */
  var DOCK = [
    { id: 'home', e: '🏝️', img: 'island', t: 'Island', views: ['home'] },
    { id: 'givexp', e: '⭐', img: 'givexp', t: 'Give XP', views: ['board', 'classview'] },
    { id: 'today', e: '🏰', img: 'today', t: 'Today', views: ['today', 'dashboard', 'calendar'] },
    { id: 'shelf', e: '🎮', img: 'games', t: 'Games', views: ['shelf'] },
    { id: 'tools', e: '🪄', img: 'board', t: 'Board & Book', short: 'Board', views: ['tools'] },
    { id: 'store-pupil', e: '🛍️', img: 'shop', t: 'Shop', views: ['store-pupil', 'store', 'store-teacher', 'closet', 'rewards'] },
    { id: 'more', e: '☰', img: 'more', t: 'More', views: ['more', 'command', 'library', 'curriculum', 'lesson-archive', 'settings', 'archived', 'students', 'attendance', 'classes', 'homework', 'reports'] }
  ];
  /* Page titles & painted Lantern icons for the top bar */
  var TITLES = {
    today: 'Today', dashboard: 'Today', calendar: 'Week Plan', shelf: 'Games', tools: 'Board & Book',
    board: 'Give XP · Class Board', classview: 'Give XP · Class Board', 'store-pupil': 'Shop', closet: 'Shop', rewards: 'Class Podium',
    more: 'More', command: 'Teacher Hub', 'store-teacher': 'Store settings', library: 'Library & Plans',
    curriculum: 'Library & Plans', 'lesson-archive': 'Old lessons', settings: 'School settings', archived: 'Archived & restore',
    students: 'Pupils', attendance: 'Attendance', classes: 'Classes', homework: 'Homework', reports: 'Reports'
  };
  var TITLE_ICONS = {
    today: 'platform-art/dock/today.webp', dashboard: 'platform-art/dock/today.webp',
    calendar: 'platform-art/dock/more/week-plan.webp', shelf: 'platform-art/dock/games.webp',
    tools: 'platform-art/dock/board.webp', board: 'platform-art/dock/givexp.webp', classview: 'platform-art/dock/givexp.webp',
    'store-pupil': 'platform-art/dock/shop.webp', closet: 'platform-art/dock/shop.webp', rewards: 'platform-art/dock/shop.webp',
    more: 'platform-art/dock/more.webp', command: 'platform-art/dock/more/teacher-hub.webp',
    'store-teacher': 'platform-art/dock/more/store-settings.webp', library: 'platform-art/dock/more/library.webp',
    curriculum: 'platform-art/dock/more/library.webp', 'lesson-archive': 'platform-art/dock/more/old-lessons.webp',
    settings: 'platform-art/dock/more/school-settings.webp', archived: 'platform-art/dock/more/archived.webp'
  };
  /* Retired pages → where they live now (docs/PLATFORM_REPLAN.md §3) */
  var RETIRED = { monster: 'store-pupil' };

  var mode = 'classic';       // 'island' | 'sheet' | 'classic'
  var curView = '';
  var layer = null, frame = null, topBar = null, dock = null;

  function S() { return root.schoolStore; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function teacherOn() {
    try { if (root.__eaa_auth_unlocked === true || sessionStorage.getItem('eaa_auth_unlocked') === 'true') return true; } catch (e) { /* ignore */ }
    return false;
  }
  function layout() { try { return localStorage.getItem('eaa_layout') === 'classic' ? 'classic' : 'island'; } catch (e) { return 'island'; } }

  /* ───────────────────────── styles (Lantern identity) ───────────────────────── */
  var F = '"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif';
  var FT = 'Fraunces,Georgia,serif';
  var CSS =
    ':root{--ln-ink:#3B2A1A;--ln-mute:#7A6248;--ln-paper:#F3E2C0;--ln-paper2:#FFF8E8;--ln-gold:#C99A3B;--ln-sun:#F4B860;--ln-teal:#1F8A8A;--ln-deep:#0F5257;--ln-coral:#F08A5D}' +
    '#eaa-island-layer{position:fixed;inset:0;width:100%;height:100%;height:100dvh;z-index:2000;background:linear-gradient(180deg,#BFE3DD 0%,#F7C59F 62%,#FCD6A8 100%)}' +
    '#eaa-island-layer iframe{width:100%;height:100%;border:0;display:block}' +
    '#eaa-island-layer.eaa-hidden{display:none!important;pointer-events:none}' +
    '#eaa-island-layer::after{content:"";position:absolute;inset:0;background:rgba(15,82,87,.34);opacity:0;transition:opacity .2s;pointer-events:none}' +
    'body.eaa-sheet #eaa-island-layer{z-index:-1;pointer-events:none}' +
    'body.eaa-sheet #eaa-island-layer::after{opacity:1}' +
    'body.eaa-sheet,body.eaa-island,html.eaa-sheet-html,html.eaa-island-html{background:transparent!important;overflow:hidden!important;height:100dvh;margin:0!important}' +
    'body.eaa-island .app-layout{display:none!important}' +
    /* one menu: the old ones are hidden while the shell is on */
    'body.eaa-shell{--cb-side-w:0px!important}' +
    'body.eaa-shell .app-header,body.eaa-shell .app-sidebar,body.eaa-shell .mobile-tabbar,body.eaa-shell #eaa-mobile-tabbar,body.eaa-shell .eaa-mobile-tabbar,body.eaa-shell .cm-rail,body.eaa-shell #eaa-mobile-drawer-scrim,body.eaa-shell .classroom-unified-dock{display:none!important}' +
    'html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{position:fixed!important;top:62px!important;left:2vw!important;right:2vw!important;bottom:calc(88px + env(safe-area-inset-bottom,0px))!important;z-index:10;display:block!important;margin:0!important;min-height:0!important;height:auto!important;border-radius:24px;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:#C99A3B transparent;background:var(--ln-paper2)!important;border:3px solid var(--ln-gold);box-shadow:0 10px 26px -12px rgba(15,82,87,.34)}' +
    'body.eaa-sheet .app-layout::-webkit-scrollbar{width:8px;height:8px}body.eaa-sheet .app-layout::-webkit-scrollbar-track{background:transparent;margin:14px 0}body.eaa-sheet .app-layout::-webkit-scrollbar-thumb{background:rgba(201,154,59,.55);border-radius:99px}body.eaa-sheet .app-layout::-webkit-scrollbar-thumb:hover{background:#C99A3B}' +
    'html:not(#_b) body.eaa-sheet .app-main,html:not(#_b) body.eaa-sheet #app-view-container{background:transparent!important}'+
    'html:not(#_b) body.eaa-sheet .app-main{min-height:100%;margin:0!important;padding:18px 24px 32px!important;max-width:none!important}' +
    /* top bar */
    '#eaa-top{position:fixed;top:8px;left:2vw;right:2vw;height:46px;z-index:30;display:none;align-items:center;gap:10px;font-family:' + F + '}' +
    'body.eaa-sheet #eaa-top{display:flex}' +
    '#eaa-top .eaa-ttl{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font:800 19px/1.1 ' + FT + ';color:var(--ln-ink);background:#FFF8E8;border:2px solid var(--ln-gold);border-bottom:4px solid var(--ln-gold);border-radius:14px;padding:7px 14px;height:44px;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 14px rgba(59,42,26,.16)}' +
    '#eaa-top .eaa-ttl img{width:28px;height:28px;object-fit:contain;flex:0 0 auto;filter:drop-shadow(0 2px 3px rgba(59,42,26,.22))}' +
    '#eaa-top select{font:800 15px/1 ' + F + ';color:var(--ln-ink);background:var(--ln-paper2);border:2px solid var(--ln-gold);border-bottom:4px solid var(--ln-gold);border-radius:14px;padding:9px 12px;height:44px;max-width:190px;cursor:pointer;box-shadow:0 6px 14px rgba(59,42,26,.14)}' +
    '.eaa-btn{font:800 18px/1 ' + F + ';border:2px solid var(--ln-gold);border-radius:16px;padding:14px 20px;cursor:pointer;background:var(--ln-paper2);color:var(--ln-ink);border-bottom:5px solid var(--ln-gold);transition:transform .12s cubic-bezier(.175,.885,.32,1.275);white-space:nowrap}' +
    '.eaa-btn:active{transform:translateY(4px);border-bottom-width:1px}' +
    '.eaa-btn:focus-visible,.eaa-dk:focus-visible{outline:3px solid var(--ln-teal);outline-offset:2px}' +
    '.eaa-btn.gold{background:var(--ln-sun);color:var(--ln-ink);border-color:#a87a22;border-bottom-color:#8A5A1E}' +
    '.eaa-btn.icon{padding:10px 13px;font-size:19px;display:inline-flex;align-items:center;justify-content:center}' +
    '#eaa-top .eaa-btn{font-size:15px;padding:9px 15px;height:44px;box-sizing:border-box;border-radius:14px;border-bottom-width:4px;box-shadow:0 6px 14px rgba(59,42,26,.16)}#eaa-top .eaa-btn.icon{font-size:17px;padding:8px 12px;min-width:44px}' +
    /* Class Board already has its own class tabs inside: hide duplicate class select in top bar, keep unified parchment bar */
    'body.eaa-v-board #eaa-top select{display:none}' +
    'html:not(#_b) body.eaa-sheet.eaa-v-board .app-main{padding:0!important}' +
    '.eaa-btn.ghost{background:rgba(255,248,232,.85);font-size:15px;padding:10px 14px;border-bottom-width:3px}' +
    /* the Dock */
    '#eaa-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:max(8px,env(safe-area-inset-bottom));z-index:2500;display:none;gap:5px;padding:6px 10px;max-width:calc(100vw - 16px);overflow-x:auto;scrollbar-width:none;' +
      'background:var(--ln-paper);border:3px solid var(--ln-gold);border-radius:26px;box-shadow:0 12px 30px rgba(59,42,26,.35),inset 0 2px 0 rgba(255,255,255,.65);font-family:' + F + '}' +
    '#eaa-dock::-webkit-scrollbar{display:none}' +
    'body.eaa-shell #eaa-dock{display:flex}' +
    'body.eaa-island.eaa-island-ov #eaa-dock{display:none!important}' +
    'html.platform-locked #eaa-dock,html.platform-locked #eaa-top{display:none!important}' +
    '.eaa-dk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:82px;height:60px;padding:3px 9px;border-radius:16px;border:2px solid transparent;background:transparent;color:var(--ln-ink);cursor:pointer;font:800 13px/1.1 ' + F + ';transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .15s,border-color .15s}' +
    '.eaa-dk .eaa-dk-sm{display:none}' +
    '.eaa-dk i{font-style:normal;font-size:26px;line-height:1;display:flex;align-items:center;justify-content:center;height:36px}' +
    '.eaa-dk i img{width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(59,42,26,.28));transition:transform .15s}' +
    '.eaa-dk:hover i img,.eaa-dk.on i img{transform:translateY(-3px) scale(1.06)}' +
    '.eaa-dk:hover{background:rgba(255,248,232,.82)}' +
    '.eaa-dk:active{transform:translateY(3px)}' +
    '.eaa-dk.xp{background:transparent;border-color:transparent}' +
    '.eaa-dk.xp:hover{background:rgba(255,248,232,.82)}' +
    '.eaa-dk.on,.eaa-dk.xp.on{background:linear-gradient(180deg,#FFE49E 0%,#F4B860 100%);border-color:#9E6B18;box-shadow:inset 0 -4px 0 #8A5A1E,0 4px 12px rgba(59,42,26,.2);color:#2B1D12}' +
    'body.eaa-island .eaa-dk[data-dk="home"]{display:none}' +
    /* page tool bars that sat at the bottom move up cleanly inside the sheet above the Dock */
    'html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}' +
    '@media (min-width:1600px){html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{bottom:calc(98px + env(safe-area-inset-bottom,0px))!important}html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(108px + env(safe-area-inset-bottom,0px))!important}}' +
    '@media (max-width:760px){html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(90px + env(safe-area-inset-bottom,0px))!important}}' +
    '@media (min-width:1600px){.eaa-dk{min-width:98px;height:70px;font-size:15px}.eaa-dk i{font-size:30px;height:44px}.eaa-dk i img{width:46px;height:46px}}' +
    '@media (max-width:760px){.eaa-dk{flex:1 1 0;min-width:0;height:58px;font-size:10.5px;padding:3px 2px;border-radius:14px}.eaa-dk span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eaa-dk .eaa-dk-full{display:none}.eaa-dk .eaa-dk-sm{display:inline}.eaa-dk i{font-size:24px;height:33px}.eaa-dk i img{width:34px;height:34px}#eaa-dock{left:6px;right:6px;transform:none;border-radius:20px;gap:2px;padding:5px}' +
      'html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{top:60px!important;left:6px!important;right:6px!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;border-radius:18px}html:not(#_b) body.eaa-sheet .app-main{padding:12px 12px 24px!important}#eaa-top{left:6px;right:6px;top:6px;height:46px;gap:6px}#eaa-top .eaa-ttl{font-size:17px;padding:7px 11px;height:42px}#eaa-top .eaa-ttl img{width:24px;height:24px}#eaa-top select,#eaa-top .eaa-hide-sm{display:none}#eaa-top .eaa-btn{padding:8px 12px;height:42px;font-size:14px}}' +
    /* Give XP page */
    '#eaa-gx{position:fixed;inset:0;z-index:2600;display:none;align-items:stretch;justify-content:center;padding:2.2vh 2.2vw;background:rgba(15,82,87,.38);font-family:' + F + '}' +
    '#eaa-gx.on{display:flex}' +
    '#eaa-gx .gx-card{background:var(--ln-paper2);border:3px solid var(--ln-gold);border-radius:26px;box-shadow:0 18px 50px rgba(59,42,26,.4);width:100%;max-width:1500px;display:flex;flex-direction:column;overflow:hidden;animation:gxIn .18s ease-out}' +
    '@keyframes gxIn{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}' +
    '#eaa-gx .gx-top{display:flex;align-items:center;gap:12px;padding:14px 18px;background:var(--ln-paper);border-bottom:2px solid var(--ln-gold)}' +
    '#eaa-gx .gx-title{flex:1;text-align:center;font:800 26px/1.1 ' + FT + ';color:var(--ln-ink)}' +
    '#eaa-gx .gx-title small{display:block;font:600 15px/1.4 ' + F + ';color:var(--ln-mute)}' +
    '#eaa-gx .gx-body{flex:1;overflow:auto;padding:14px 18px 18px}' +
    '#eaa-gx .gx-lab{font:800 15px/1 ' + F + ';color:var(--ln-mute);margin:6px 0 8px;text-transform:uppercase;letter-spacing:.04em}' +
    '#eaa-gx .gx-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}' +
    '#eaa-gx .gx-chip{font:800 17px/1 ' + F + ';border:2px solid #dcc596;background:#fff;color:var(--ln-ink);border-radius:999px;padding:12px 16px;cursor:pointer}' +
    '#eaa-gx .gx-chip.on{background:var(--ln-teal);color:#fff;border-color:var(--ln-deep)}' +
    '#eaa-gx .gx-amt{min-width:84px;font-size:22px;padding:12px 18px;border-radius:16px}' +
    '#eaa-gx .gx-team{border-radius:16px;font-size:17px;color:#fff;border:0;border-bottom:5px solid rgba(0,0,0,.25)}' +
    '#eaa-gx .gx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}' +
    '#eaa-gx .gx-p{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px 10px;background:#FFFDF6;border-radius:20px;border:3px solid #F3E2C0;box-shadow:0 3px 0 #e2cfa6;cursor:pointer;transition:transform .12s}' +
    '#eaa-gx .gx-p:active{transform:scale(.96)}' +
    '#eaa-gx .gx-p.pre{border-color:var(--ln-sun)}' +
    '#eaa-gx .gx-face{width:96px;height:96px;border-radius:50%;object-fit:cover;background:#f6ecd6}' +
    '#eaa-gx .gx-ini{width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 40px/1 ' + F + ';color:#fff}' +
    '#eaa-gx .gx-name{font:800 19px/1.15 ' + F + ';color:var(--ln-ink);text-align:center;word-break:break-word}' +
    '#eaa-gx .gx-xp{font:700 15px/1 ' + F + ';color:var(--ln-mute)}' +
    '#eaa-gx .gx-dot{position:absolute;top:10px;left:10px;width:16px;height:16px;border-radius:50%}' +
    '#eaa-gx .gx-burst{position:absolute;top:-6px;right:-4px;background:var(--ln-teal);color:#fff;font:800 18px/1 ' + F + ';padding:8px 10px;border-radius:999px;animation:gxPop .9s ease-out forwards}' +
    '@keyframes gxPop{0%{transform:scale(.4);opacity:0}25%{transform:scale(1.15);opacity:1}100%{transform:translateY(-26px);opacity:0}}' +
    '#eaa-gx .gx-foot{display:flex;gap:10px;align-items:center;padding:12px 18px;background:var(--ln-paper);border-top:2px solid var(--ln-gold)}' +
    '#eaa-gx .gx-msg{flex:1;font:800 16px/1.3 ' + F + ';color:var(--ln-deep);min-height:22px}' +
    '#eaa-gx .gx-lock{padding:40px;text-align:center;font:800 20px/1.4 ' + F + ';color:var(--ln-ink)}' +
    '@media (max-width:700px){#eaa-gx{padding:0}#eaa-gx .gx-card{border-radius:0}#eaa-gx .gx-grid{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}#eaa-gx .gx-face,#eaa-gx .gx-ini{width:72px;height:72px}#eaa-gx .gx-title{font-size:19px}#eaa-gx .gx-title small{display:none}#eaa-gx .gx-top .eaa-btn{font-size:15px;padding:12px 14px}}';

  /* What the island page hides while the Dock is on (its own menus would duplicate the Dock),
     plus hide ALL floating island HUD pills whenever a sheet sits in front of the island. */
  var ISLAND_CSS =
    'html.eaa-docked .h3-quick,html.eaa-docked .h3-p3-award-fab,html.eaa-docked .h3-shape-bar,html.eaa-docked .h3-cam-dock,html.eaa-docked .k3-qbtn{display:none!important}' +
    'html.eaa-docked .h3-zoom-bar{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}' +
    'html.eaa-docked .h3-wb-dock{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}' +
    'html.eaa-under-sheet body > *:not(canvas),html.eaa-under-sheet #ui,html.eaa-under-sheet .topbtns,html.eaa-under-sheet .h3-goal,html.eaa-under-sheet .h3-teams,html.eaa-under-sheet [class*="h3-"]{visibility:hidden!important;pointer-events:none!important}';

  function addCss() {
    if (document.getElementById('eaa-island-shell-css')) return;
    var st = document.createElement('style');
    st.id = 'eaa-island-shell-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ───────────────────────── persistent island layer ───────────────────────── */
  function frameSrc() {
    var q = '';
    try {
      var u = new URL(location.href);
      ['island', 'returned'].forEach(function (k) {
        var v = u.searchParams.get(k);
        if (v) q += '&' + k + '=' + encodeURIComponent(v);
      });
      if (q) {   // one use only: clean the platform URL so a refresh doesn't replay it
        u.searchParams.delete('island'); u.searchParams.delete('returned');
        history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
      }
    } catch (e) { /* ignore */ }
    return 'home3d/index.html?v=' + FRAME_V + q;
  }

  function syncIslandOverlayAttr() {
    try {
      var d = frame && frame.contentDocument;
      var ov = d && d.getElementById && d.getElementById('h3-live-overlay');
      var isOpen = !!(ov && !ov.classList.contains('hidden'));
      if (document.body) document.body.classList.toggle('eaa-island-ov', isOpen && mode === 'island');
    } catch (e) { /* ignore */ }
  }

  function syncIslandPause(isActive) {
    try {
      var cw = frameWin();
      if (!cw) return;
      if (cw.__k3 && cw.__k3.K) cw.__k3.K.paused = !isActive;
      cw.postMessage({ type: 'eaa:island-visibility', active: !!isActive }, '*');
    } catch (e) { /* island optional */ }
  }

  function optimizeViewMedia(container) {
    if (!container || !container.querySelectorAll) return;
    try {
      var imgs = container.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i];
        if (!im.getAttribute('decoding')) im.setAttribute('decoding', 'async');
        if (!im.getAttribute('loading')) im.setAttribute('loading', 'lazy');
      }
    } catch (e) { /* ignore */ }
  }

  function dockIsland() {
    try {
      var d = frame && frame.contentDocument;
      if (!d || !d.documentElement) return;
      d.documentElement.classList.toggle('eaa-docked', layout() !== 'classic');
      d.documentElement.classList.toggle('eaa-under-sheet', mode === 'sheet');
      if (!d.getElementById('eaa-docked-css')) {
        var st = d.createElement('style'); st.id = 'eaa-docked-css'; st.textContent = ISLAND_CSS;
        (d.head || d.documentElement).appendChild(st);
      }
      syncIslandPause(mode === 'island');
      syncIslandOverlayAttr();
    } catch (e) { /* island optional */ }
  }

  function ensureLayer() {
    if (layer) return layer;
    if (!document.body) return null;
    layer = document.createElement('div');
    layer.id = 'eaa-island-layer';
    frame = document.createElement('iframe');
    frame.id = 'pn-home3d-frame';
    frame.className = 'pn-home3d-frame';
    frame.title = 'Class Island · English Adventure Academy';
    frame.setAttribute('allow', 'fullscreen; autoplay; microphone');
    frame.setAttribute('allowfullscreen', '');
    frame.allowFullscreen = true;
    frame.addEventListener('load', dockIsland);
    frame.src = frameSrc();
    layer.appendChild(frame);
    document.body.appendChild(layer);

    topBar = document.createElement('div');
    topBar.id = 'eaa-top';
    topBar.innerHTML =
      '<button type="button" class="eaa-btn gold" data-top="island">← Island</button>' +
      '<div class="eaa-ttl" id="eaa-top-title"></div>' +
      '<select id="eaa-top-class" title="Class" aria-label="Class"></select>' +
      '<button type="button" class="eaa-btn icon" data-top="search" title="Search everything (Ctrl+K)" aria-label="Search">🔍</button>' +
      '<button type="button" class="eaa-btn icon eaa-hide-sm" data-top="lock" title="Lock the platform" aria-label="Lock">🔒</button>';
    document.body.appendChild(topBar);
    topBar.querySelector('[data-top="island"]').onclick = goIsland;
    topBar.querySelector('[data-top="search"]').onclick = function () { if (root.PlatformNav && root.PlatformNav.search) root.PlatformNav.search(); };
    topBar.querySelector('[data-top="lock"]').onclick = function () { if (typeof root.lockPlatformSession === 'function') root.lockPlatformSession(); };
    topBar.querySelector('#eaa-top-class').onchange = function () {
      var hs = document.getElementById('header-class-select');
      if (hs) { hs.value = this.value; hs.dispatchEvent(new Event('change', { bubbles: true })); }
      else { try { S().setActiveClass(this.value); } catch (e) { /* ignore */ } }
      refreshIsland();
      if (gx && gx.classList.contains('on')) renderGx(false);
    };

    dock = document.createElement('nav');
    dock.id = 'eaa-dock';
    dock.setAttribute('aria-label', 'Main menu');
    dock.innerHTML = DOCK.map(function (d) {
      var lbl = d.short ? '<span class="eaa-dk-full">' + esc(d.t) + '</span><span class="eaa-dk-sm">' + esc(d.short) + '</span>' : '<span>' + esc(d.t) + '</span>';
      return '<button type="button" class="eaa-dk' + (d.id === 'givexp' ? ' xp' : '') + '" data-dk="' + d.id + '" title="' + esc(d.t) + '"><i aria-hidden="true">' + (d.img ? '<img src="platform-art/dock/' + d.img + '.webp?v=1" alt="" decoding="async" draggable="false" onerror="this.parentNode.textContent=\'' + d.e + '\'">' : d.e) + '</i>' + lbl + '</button>';
    }).join('');
    document.body.appendChild(dock);
    dock.querySelectorAll('[data-dk]').forEach(function (b) {
      b.onclick = function () { dockGo(b.getAttribute('data-dk')); };
    });
    return layer;
  }

  function dockGo(id) {
    if (id === 'givexp') { openGiveXP(); return; }
    closeGiveXP();
    if (id === 'home' && mode === 'island') {   // already home: fly back to the overview
      try { var cw = frameWin(); if (cw && cw.__home3d && cw.__home3d.setPreset) cw.__home3d.setPreset('overview'); } catch (e) { /* ignore */ }
      return;
    }
    if (typeof root.switchView === 'function') root.switchView(id);
  }

  function paintChrome() {
    if (!dock) return;
    dock.querySelectorAll('[data-dk]').forEach(function (b) {
      var d = DOCK.filter(function (x) { return x.id === b.getAttribute('data-dk'); })[0];
      b.classList.toggle('on', !!d && d.views.indexOf(curView) >= 0 && mode !== 'island');
    });
    document.body.classList.toggle('eaa-v-board', curView === 'board' || curView === 'classview');
    var t = document.getElementById('eaa-top-title');
    if (t) {
      var ttl = TITLES[curView] || (curView ? curView.charAt(0).toUpperCase() + curView.slice(1).replace(/-/g, ' ') : '');
      var ic = TITLE_ICONS[curView];
      t.innerHTML = (ic ? '<img src="' + esc(ic) + '?v=1" alt="" draggable="false" onerror="this.remove()">' : '') + '<span>' + esc(ttl) + '</span>';
    }
    var ALL_CLS_VIEWS = { today: 1, dashboard: 1, calendar: 1, shelf: 1, tools: 1, more: 1, library: 1, curriculum: 1, 'lesson-archive': 1, settings: 1, archived: 1, classes: 1, board: 1, classview: 1 };
    var sel = document.getElementById('eaa-top-class');
    if (sel) {
      try {
        var st = S(), list = (st && st.getClasses) ? st.getClasses() : [], act = st && st.getActiveClass && st.getActiveClass();
        sel.innerHTML = list.map(function (c) { return '<option value="' + esc(c.id) + '"' + (act && c.id === act.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
        sel.style.display = (list.length > 1 && !ALL_CLS_VIEWS[curView]) ? '' : 'none';
      } catch (e) { sel.style.display = 'none'; }
    }
  }

  function frameWin() { try { return frame && frame.contentWindow; } catch (e) { return null; } }

  function setMode(m) {
    mode = m;
    addCss();
    if (!ensureLayer()) { document.addEventListener('DOMContentLoaded', function () { setMode(mode); }, { once: true }); return; }
    var b = document.body;
    b.classList.toggle('eaa-shell', m !== 'classic');
    b.classList.toggle('eaa-sheet', m === 'sheet');
    b.classList.toggle('eaa-island', m === 'island');
    if (m !== 'island') b.classList.remove('eaa-island-ov');
    else syncIslandOverlayAttr();
    document.documentElement.classList.toggle('eaa-sheet-html', m === 'sheet');
    document.documentElement.classList.toggle('eaa-island-html', m === 'island');
    if (m === 'island') { try { root.scrollTo(0, 0); } catch (eS) {} }
    layer.classList.toggle('eaa-hidden', m === 'classic');
    try { var fd = frame && frame.contentDocument; if (fd && fd.documentElement) fd.documentElement.classList.toggle('eaa-under-sheet', m === 'sheet'); } catch (e) { /* island optional */ }
    syncIslandPause(m === 'island');
    paintChrome();
  }

  /* Decide the mode from the page being shown. */
  function syncMode(view) {
    if (view) curView = String(view);
    if (curView === 'home') setMode('island');
    else if (layout() === 'classic') setMode('classic');
    else setMode('sheet');
  }

  function refreshIsland() {
    var cw = frameWin();
    try {
      if (cw && cw.__home3d && cw.__home3d.refreshGoal) cw.__home3d.refreshGoal();
      var actCls = S() && S().getActiveClass && S().getActiveClass();
      if (actCls && actCls.id && cw && cw.HomeClassroomHub && cw.HomeClassroomHub.setClass) cw.HomeClassroomHub.setClass(actCls.id);
    } catch (e) { /* ignore */ }
  }

  /* Replaces PlatformViews.home: show the living island instead of rebuilding it. */
  function renderHome(c) {
    if (c) {
      var old = c.querySelector && c.querySelector('.pn-home3d-wrap');
      if (old) old.remove();
      c.innerHTML = '';
    }
    syncMode('home');
    refreshIsland();
  }

  function goIsland() {
    closeGiveXP();
    if (typeof root.switchView === 'function') root.switchView('home');
    else syncMode('home');
  }
  /* Old layout on this device (sidebar, no Dock) — or back to the island layout. */
  function setLayout(which) {
    try { localStorage.setItem('eaa_layout', which === 'classic' ? 'classic' : 'island'); } catch (e) { /* ignore */ }
    dockIsland();
    syncMode(curView);
  }
  function classic() { setLayout('classic'); }

  function wrapSwitchView() {
    var orig = root.switchView;
    if (typeof orig !== 'function' || orig.__eaaShell) return false;
    var wrapped = function (viewName) {
      var v = String(viewName || '');
      if (RETIRED[v]) { v = RETIRED[v]; arguments[0] = v; }
      var out = orig.apply(this, arguments);
      syncMode(v);
      if (v !== 'home') {
        try {
          window.scrollTo(0, 0);
          var al = document.querySelector('.app-layout');
          if (al) al.scrollTop = 0;
          optimizeViewMedia(document.getElementById('app-view-container'));
        } catch (e) { /* ignore */ }
      }
      return out;
    };
    wrapped.__eaaShell = true;
    root.switchView = wrapped;
    return true;
  }

  /* Views drawn without switchView (first load, class change, refresh) still set data-view. */
  function watchView() {
    var c = document.getElementById('app-view-container');
    if (!c || c.__eaaWatch) return !!c;
    c.__eaaWatch = true;
    var v0 = c.getAttribute('data-view');
    if (v0) syncMode(v0);
    optimizeViewMedia(c);
    new MutationObserver(function () {
      var v = c.getAttribute('data-view');
      if (v && v !== curView) syncMode(v); else paintChrome();
      optimizeViewMedia(c);
    }).observe(c, { attributes: true, attributeFilter: ['data-view'], childList: true });
    return true;
  }

  /* ───────────────────────── Give XP page ───────────────────────── */
  var gx = null, gxState = { pre: null, history: [] };

  function whyNow() {
    var k = ''; try { k = localStorage.getItem('cb_why') || ''; } catch (e) { /* ignore */ }
    return WHY.filter(function (w) { return w.k === k; })[0] || WHY[0];
  }
  function amtNow() {
    var n = 10; try { n = parseInt(localStorage.getItem('cb_amt') || '10', 10); } catch (e) { /* ignore */ }
    return (n >= 1 && n <= AMT_MAX) ? n : 10;
  }
  function setWhy(k) { try { localStorage.setItem('cb_why', k); } catch (e) { /* ignore */ } }
  function setAmt(n) { try { localStorage.setItem('cb_amt', String(n)); } catch (e) { /* ignore */ } }

  function pupilsOfClass() {
    var st = S(); if (!st) return { cls: null, pupils: [], groups: [] };
    var cls = st.getActiveClass && st.getActiveClass();
    var pupils = (cls && st.getStudents) ? st.getStudents(cls.id) : [];
    pupils = pupils.slice().sort(function (a, b) { return String(a.firstName || a.name || '').localeCompare(String(b.firstName || b.name || ''), 'tr'); });
    var groups = (cls && st.getGroups) ? st.getGroups(cls.id) : [];
    return { cls: cls, pupils: pupils, groups: groups };
  }
  function nameOf(p) { if (window.EAAPupilName) return window.EAAPupilName(p, { firstWord: true }); return String(p.firstName || p.name || 'Pupil').split(/\s+/)[0]; }
  function teamIndexOf(p, groups) {
    for (var i = 0; i < groups.length; i++) { if ((groups[i].studentIds || []).indexOf(p.id) >= 0) return i; }
    return -1;
  }
  function faceFor(p) {
    try { if (root.PupilAvatars && root.PupilAvatars.pictureFor) return root.PupilAvatars.pictureFor(p.id) || ''; } catch (e) { /* ignore */ }
    return '';
  }

  function ensureGx() {
    if (gx) return gx;
    gx = document.createElement('div');
    gx.id = 'eaa-gx';
    gx.setAttribute('role', 'dialog');
    gx.setAttribute('aria-modal', 'true');
    gx.setAttribute('aria-label', 'Give XP');
    gx.addEventListener('click', function (e) { if (e.target === gx) closeGiveXP(); });
    document.body.appendChild(gx);
    return gx;
  }

  function lastTxFor(studentId) {
    var st = S(); var list = (st && st.state && st.state.xpTransactions) || [];
    for (var i = list.length - 1; i >= 0; i--) { if (list[i] && list[i].studentId === studentId) return list[i].id; }
    return null;
  }

  function giveTo(ids, reason, n, opts, label) {
    var st = S(); if (!st || !st.giveXP) return;
    var txIds = [];
    ids.forEach(function (id) {
      st.giveXP(id, n, reason, 'Teacher', opts);
      var tx = lastTxFor(id); if (tx) txIds.push(tx);
    });
    gxState.history.push({ txIds: txIds, label: label, n: n });
    try { root.classSoundboard && root.classSoundboard.playCoinReward && root.classSoundboard.playCoinReward(); } catch (e) { /* optional */ }
    var cw = frameWin();
    ids.forEach(function (id) {
      try { if (cw && cw.ClassroomHub && cw.ClassroomHub.celebratePupil) cw.ClassroomHub.celebratePupil(id, n); } catch (e) { /* island optional */ }
    });
    renderGx(false);
    msg('+' + n + ' ' + label + ' · ' + reason + ' · saved in history');
    ids.forEach(function (id) { burst(id, n); });
  }

  function burst(id, n) {
    var card = gx && gx.querySelector('[data-pid="' + id + '"]');
    if (!card) return;
    var b = document.createElement('div'); b.className = 'gx-burst'; b.textContent = '+' + n;
    card.appendChild(b); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 950);
  }

  function msg(t) { var m = gx && gx.querySelector('.gx-msg'); if (m) m.textContent = t; }

  function undo() {
    var st = S(); var last = gxState.history.pop();
    if (!st || !last) { msg('Nothing to undo.'); return; }
    last.txIds.forEach(function (tx) { try { st.voidXPTransaction(tx, 'Undone on the island'); } catch (e) { /* ignore */ } });
    renderGx(false);
    msg('Undone: +' + last.n + ' ' + last.label);
  }

  function customAmount() {
    var cur = amtNow();
    var v = root.prompt('How many points? (1–' + AMT_MAX + ')', AMTS.indexOf(cur) < 0 ? cur : 30);
    if (v === null) return;
    var n = parseInt(String(v).trim(), 10);
    if (!(n >= 1 && n <= AMT_MAX)) { root.alert('Please type a number from 1 to ' + AMT_MAX + '.'); return; }
    setAmt(n); renderGx(false);
  }

  function renderGx(keepScroll) {
    var body = gx.querySelector('.gx-body');
    var scroll = body ? body.scrollTop : 0;
    var d = pupilsOfClass(), w = whyNow(), a = amtNow();
    var clsName = (d.cls && d.cls.name) || 'Class';
    var html =
      '<div class="gx-card">' +
        '<div class="gx-top">' +
          '<button type="button" class="eaa-btn gold" data-act="close">✕ Close</button>' +
          '<div class="gx-title">⭐ Give XP · ' + esc(clsName) + '<small>Reason → amount → tap pupils, a team or the whole class</small></div>' +
          '<button type="button" class="eaa-btn" data-act="undo" title="Undo the last award">↶ Undo</button>' +
        '</div>';
    if (!teacherOn()) {
      html += '<div class="gx-lock">🔒 Sign in as the teacher first, then XP can be saved.</div></div>';
      gx.innerHTML = html; return;
    }
    html += '<div class="gx-body">' +
      '<div class="gx-lab">1 · Reason</div><div class="gx-row">' +
        WHY.map(function (x) { return '<button type="button" class="gx-chip' + (x.k === w.k ? ' on' : '') + '" data-why="' + x.k + '">' + x.e + ' ' + esc(x.t) + '</button>'; }).join('') +
      '</div>' +
      '<div class="gx-lab">2 · Amount</div><div class="gx-row">' +
        AMTS.map(function (n) { return '<button type="button" class="gx-chip gx-amt' + (n === a ? ' on' : '') + '" data-amt="' + n + '">+' + n + '</button>'; }).join('') +
        '<button type="button" class="gx-chip gx-amt' + (AMTS.indexOf(a) < 0 ? ' on' : '') + '" data-act="custom">' + (AMTS.indexOf(a) < 0 ? '+' + a : '+?') + '</button>' +
      '</div>' +
      '<div class="gx-lab">3 · Tap pupils, a team, or the class</div><div class="gx-row">' +
        d.groups.map(function (g, i) {
          var col = g.color || TEAM_COLORS[i % 4];
          return '<button type="button" class="gx-chip gx-team" style="background:' + esc(col) + '" data-team="' + esc(g.id) + '">🏆 ' + esc(g.name || ('Team ' + (i + 1))) + '</button>';
        }).join('') +
        '<button type="button" class="gx-chip" data-act="class">👥 Whole class (' + d.pupils.length + ')</button>' +
      '</div>' +
      '<div class="gx-grid">' +
        d.pupils.map(function (p) {
          var ti = teamIndexOf(p, d.groups);
          var col = ti >= 0 ? (d.groups[ti].color || TEAM_COLORS[ti % 4]) : '#9fb3c8';
          var face = faceFor(p);
          var pic = face
            ? '<img class="gx-face" src="' + esc(face) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
            : '<div class="gx-ini" style="background:' + esc(col) + '">' + esc(nameOf(p).charAt(0)) + '</div>';
          return '<button type="button" class="gx-p' + (gxState.pre === p.id ? ' pre' : '') + '" data-pid="' + esc(p.id) + '">' +
            '<span class="gx-dot" style="background:' + esc(col) + '"></span>' + pic +
            '<span class="gx-name">' + esc(nameOf(p)) + '</span>' +
            '<span class="gx-xp">⭐ ' + (Number(p.xp) || 0).toLocaleString('en-US') + ' XP</span>' +
            (root.PupilRanks ? '<span class="gx-rank" style="display:block;width:100%">' + root.PupilRanks.cardHtml(p.id) + '</span>' : '') +
          '</button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="gx-foot"><span class="gx-msg"></span><button type="button" class="eaa-btn ghost" data-act="board">Open Class Board</button></div>' +
    '</div>';
    gx.innerHTML = html;
    if (keepScroll !== true) { var nb = gx.querySelector('.gx-body'); if (nb) nb.scrollTop = scroll; }
    bindGx(d);
  }

  function bindGx(d) {
    gx.querySelectorAll('[data-why]').forEach(function (b) { b.onclick = function () { setWhy(b.getAttribute('data-why')); renderGx(false); }; });
    gx.querySelectorAll('[data-amt]').forEach(function (b) { b.onclick = function () { setAmt(Number(b.getAttribute('data-amt'))); renderGx(false); }; });
    gx.querySelectorAll('[data-pid]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-pid');
        var p = d.pupils.filter(function (x) { return x.id === id; })[0];
        var w = whyNow();
        giveTo([id], w.t, amtNow(), { category: 'positive', icon: w.e }, p ? nameOf(p) : 'pupil');
      };
    });
    gx.querySelectorAll('[data-team]').forEach(function (b) {
      b.onclick = function () {
        var g = d.groups.filter(function (x) { return x.id === b.getAttribute('data-team'); })[0];
        if (!g || !(g.studentIds || []).length) { msg('This team has no pupils yet.'); return; }
        var w = whyNow();
        giveTo(g.studentIds.slice(), 'Team ' + g.name + ': ' + w.t, amtNow(), { category: 'team', icon: '🏆' }, 'team ' + g.name);
      };
    });
    var act = function (name, fn) { gx.querySelectorAll('[data-act="' + name + '"]').forEach(function (b) { b.onclick = fn; }); };
    act('close', closeGiveXP);
    act('undo', undo);
    act('custom', customAmount);
    act('class', function () {
      if (!d.pupils.length) return;
      if (!root.confirm('Give +' + amtNow() + ' XP to all ' + d.pupils.length + ' pupils?')) return;
      var w = whyNow();
      giveTo(d.pupils.map(function (p) { return p.id; }), w.t + ' (whole class)', amtNow(), { category: 'positive', icon: w.e }, 'whole class');
    });
    act('board', function () { closeGiveXP(); if (typeof root.switchView === 'function') root.switchView('board'); });
  }

  function onKey(e) { if (e.key === 'Escape' && gx && gx.classList.contains('on')) closeGiveXP(); }

  function openGiveXP(pupilId) {
    closeGiveXP();
    if (typeof root.switchView === 'function') root.switchView('board');
    if (pupilId) {
      setTimeout(function () {
        var card = document.getElementById('cb-' + pupilId);
        if (card) {
          if (card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('pick');
          setTimeout(function () { card.classList.remove('pick'); }, 1800);
        }
      }, 80);
    }
  }
  function closeGiveXP() {
    if (!gx) return;
    gx.classList.remove('on');
    document.removeEventListener('keydown', onKey);
    var cw = frameWin();
    try { if (cw && cw.__home3d && cw.__home3d.refreshGoal) cw.__home3d.refreshGoal(); } catch (e) { /* ignore */ }
  }

  /* ───────────────────────── boot ───────────────────────── */
  function notifyIslandFsState() {
    try {
      var cw = frameWin();
      if (cw) cw.postMessage({ type: 'eaa:fullscreen-state', active: !!(document.fullscreenElement || document.webkitFullscreenElement) }, '*');
    } catch (e) { /* ignore */ }
  }
  document.addEventListener('fullscreenchange', notifyIslandFsState);
  document.addEventListener('webkitfullscreenchange', notifyIslandFsState);

  root.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'eaa:islandOverlay' && document.body) {
      document.body.classList.toggle('eaa-island-ov', !!d.open && mode === 'island');
    } else if (d.type === 'eaa:request-fullscreen') {
      try {
        var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        var wantExit = d.action === 'exit';
        if (isFs || wantExit) {
          var ex = document.exitFullscreen || document.webkitExitFullscreen;
          if (isFs && ex) { var p2 = ex.call(document); if (p2 && p2.catch) p2.catch(function () {}); }
        } else {
          var target = layer || document.documentElement;
          var req = target && (target.requestFullscreen || target.webkitRequestFullscreen);
          if (req) { var p = req.call(target); if (p && p.catch) p.catch(function () {}); }
        }
      } catch (e) { /* ignore */ }
    }
  });

  function boot() {
    addCss();
    if (root.PlatformViews) root.PlatformViews.home = renderHome;
    if (!wrapSwitchView()) {
      var tries = 0, t = setInterval(function () { if (wrapSwitchView() || ++tries > 40) clearInterval(t); }, 250);
    }
    if (!watchView()) {
      var tries2 = 0, t2 = setInterval(function () { if (watchView() || ++tries2 > 40) clearInterval(t2); }, 250);
    }
    // The first view may already have been drawn with the old island: adopt it.
    var oldWrap = document.querySelector('.pn-home3d-wrap');
    if (oldWrap) { oldWrap.remove(); syncMode('home'); }
  }

  root.IslandShell = {
    openGiveXP: openGiveXP,
    closeGiveXP: closeGiveXP,
    goIsland: goIsland,
    classic: classic,
    setLayout: setLayout,
    layout: layout,
    mode: function () { return mode; },
    view: function () { return curView; }
  };

  // Take over PlatformViews.home right away: the platform may draw its first view before DOMContentLoaded.
  if (root.PlatformViews) root.PlatformViews.home = renderHome;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : this);
