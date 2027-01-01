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

  var FRAME_V = '20261231a';

  /* Map each platform sheet view to its live 3D island landmark & camera preset */
  var VIEW_STAGE = {
    today:           { preset: 'castle',       badge: '🏰 Castle Courtyard',      sub: 'Drag 3D to orbit · Today’s Schedule' },
    dashboard:       { preset: 'castle',       badge: '🏰 Castle Courtyard',      sub: 'Drag 3D to orbit · Today’s Schedule' },
    calendar:        { preset: 'castle',       badge: '🏰 Castle Courtyard',      sub: 'Drag 3D to orbit · Weekly Plan' },
    board:           { preset: 'amphitheater', badge: '🏛️ Class Amphitheater',    sub: 'Drag 3D to orbit · XP sparks live here!' },
    classview:       { preset: 'amphitheater', badge: '🏛️ Class Amphitheater',    sub: 'Drag 3D to orbit · XP sparks live here!' },
    'store-pupil':   { preset: 'shop',         badge: '🛍️ Market Stall',          sub: 'Drag 3D to orbit · Pupil Shop' },
    store:           { preset: 'shop',         badge: '🛍️ Market Stall',          sub: 'Drag 3D to orbit · Pupil Shop' },
    'store-teacher': { preset: 'shop',         badge: '🛍️ Market Stall',          sub: 'Drag 3D to orbit · Store Settings' },
    closet:          { preset: 'shop',         badge: '🛍️ Market Stall',          sub: 'Drag 3D to orbit · Avatar Closet' },
    rewards:         { preset: 'amphitheater', badge: '🏆 Class Podium',          sub: 'Drag 3D to orbit · Champions' },
    shelf:           { preset: 'racetrack',    badge: '🎮 Games Island',          sub: 'Drag 3D to orbit · 3D & Camera Arcade' },
    tools:           { preset: 'library',      badge: '📚 Library & Smart Board', sub: 'Drag 3D to orbit · Board & Books' },
    library:         { preset: 'library',      badge: '📚 Library Tower',         sub: 'Drag 3D to orbit · Library & Plans' },
    curriculum:      { preset: 'library',      badge: '📚 Library Tower',         sub: 'Drag 3D to orbit · Curriculum' }
  };
  var DEFAULT_STAGE = { preset: 'overview', badge: '🏝️ Class Island', sub: 'Drag 3D to orbit · Academy Overview' };

  /* The Dock: the only menu. `views` = which pages light the button up. */
  var DOCK = [
    { id: 'home', e: '🏝️', img: 'island', t: 'Island', views: ['home'] },
    { id: 'givexp', e: '⭐', img: 'givexp', t: 'Give XP', views: ['board', 'classview'] },
    { id: 'today', e: '🏰', img: 'today', t: 'Today', views: ['today', 'dashboard', 'calendar', 'buzz'] },
    { id: 'shelf', e: '🎮', img: 'games', t: 'Games', views: ['shelf'] },
    { id: 'tools', e: '🪄', img: 'board', t: 'Board & Book', short: 'Board', views: ['tools'] },
    { id: 'store-pupil', e: '🛍️', img: 'shop', t: 'Shop', views: ['store-pupil', 'store', 'closet', 'rewards'] },
    { id: 'more', e: '☰', img: 'more', t: 'More', views: ['more', 'command', 'library', 'curriculum', 'lesson-archive', 'settings', 'archived', 'students', 'attendance', 'classes', 'homework', 'reports', 'store-teacher'] }
  ];
  /* Page titles & painted Lantern icons for the top bar */
  var TITLES = {
    today: 'Today', buzz: 'Kids Daily Buzz', dashboard: 'Today', calendar: 'Week Plan', shelf: 'Games', tools: 'Board & Book',
    board: 'Give XP · Class Board', classview: 'Give XP · Class Board', 'store-pupil': 'Shop', closet: 'Shop', rewards: 'Class Podium',
    more: 'More', command: 'Teacher Hub', 'store-teacher': 'Store settings', library: 'Library & Plans',
    curriculum: 'Library & Plans', 'lesson-archive': 'Old lessons', settings: 'School settings', archived: 'Archived & restore',
    students: 'Pupils', attendance: 'Attendance', classes: 'Classes', homework: 'Homework', reports: 'Reports'
  };
  var TITLE_ICONS = {
    today: 'platform-art/dock/today.webp', buzz: 'platform-art/dock/today.webp', dashboard: 'platform-art/dock/today.webp',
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
  var sheetFull = (function () {
    try { return localStorage.getItem('eaa_sheet_full_v2') !== '0'; } catch (e) { return true; }
  })();                       // true = clean Full-Width page (old look); false = optional 3D Split window
  var layer = null, frame = null, topBar = null, dock = null, stageBadge = null;

  function S() { return root.schoolStore; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function teacherOn() {
    try { if (root.__eaa_auth_unlocked === true || sessionStorage.getItem('eaa_auth_unlocked') === 'true') return true; } catch (e) { /* ignore */ }
    return false;
  }
  function layout() { try { return localStorage.getItem('eaa_layout') === 'classic' ? 'classic' : 'island'; } catch (e) { return 'island'; } }

  /* ───────────────────────── styles (Neo-Pop Adventure Capsule Shell) ───────────────────────── */
  var F = '"Plus Jakarta Sans","Nunito",system-ui,-apple-system,"Segoe UI",sans-serif';
  var FD = '"Anton","Barlow Condensed",Impact,sans-serif';
  var FT = 'Fraunces,Georgia,serif';
  var CSS =
    ':root{--ln-ink:#141414;--ln-mute:#6B655D;--ln-paper:#FFF8EE;--ln-paper2:#FFF8EE;--ln-gold:#C99A3B;--ln-sun:#FF5A1F;--ln-teal:#1F8A8A;--ln-deep:#0F5257;--ln-coral:#FF5A1F;--np-lime:#C8FF00;--np-orange:#FF5A1F;--np-orange-deep:#CC3C08;--np-ink:#141414;--np-cream:#FFF8EE}' +
    '#eaa-island-layer{position:fixed;inset:0;width:100%;height:100%;height:100dvh;z-index:2000;background:linear-gradient(180deg,#BFE3DD 0%,#F7C59F 62%,#FCD6A8 100%)}' +
    '#eaa-island-layer iframe{width:100%;height:100%;border:0;display:block}' +
    '#eaa-island-layer.eaa-hidden{display:none!important;pointer-events:none}' +
    '#eaa-island-layer::after{content:"";position:absolute;inset:0;background:rgba(20,20,20,.28);opacity:0;transition:opacity .25s ease;pointer-events:none}' +
    'body.eaa-sheet #eaa-island-layer{z-index:1;pointer-events:auto}' +
    'body.eaa-sheet.eaa-sheet-full #eaa-island-layer{z-index:-1;pointer-events:none}' +
    'body.eaa-sheet.eaa-sheet-full #eaa-island-layer::after{opacity:1}' +
    'body.eaa-sheet,body.eaa-island,html.eaa-sheet-html,html.eaa-island-html{background:transparent!important;overflow:hidden!important;height:100dvh;margin:0!important}' +
    'body.eaa-island .app-layout{display:none!important}' +
    /* one menu: the old ones are hidden while the shell is on */
    'body.eaa-shell{--cb-side-w:0px!important}' +
    'body.eaa-shell .app-header,body.eaa-shell .app-sidebar,body.eaa-shell .mobile-tabbar,body.eaa-shell #eaa-mobile-tabbar,body.eaa-shell .eaa-mobile-tabbar,body.eaa-shell .cm-rail,body.eaa-shell #eaa-mobile-drawer-scrim,body.eaa-shell .classroom-unified-dock{display:none!important}' +
    'html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{position:fixed!important;top:66px!important;left:34vw!important;right:1.5vw!important;bottom:calc(92px + env(safe-area-inset-bottom,0px))!important;z-index:10;display:block!important;margin:0!important;min-height:0!important;height:auto!important;border-radius:26px;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:rgba(20,20,20,.24) transparent;background:rgba(255,248,238,.96)!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:2px solid rgba(20,20,20,.10);box-shadow:0 18px 46px -12px rgba(20,20,20,.24);transition:left .26s cubic-bezier(.22,1,.36,1),right .26s cubic-bezier(.22,1,.36,1)}' +
    '@media (min-width:1120px) and (max-width:1599px){html body.eaa-sheet:not(.eaa-sheet-full) .app-layout,html:not(#_b) body.eaa-sheet:not(.eaa-sheet-full) .app-layout{left:27.5vw!important;right:1.2vw!important}#eaa-3d-badge{max-width:calc(26.5vw - 20px)}}' +
    'html body.eaa-sheet.eaa-sheet-full .app-layout,html:not(#_b) body.eaa-sheet.eaa-sheet-full .app-layout{top:62px!important;left:0!important;right:0!important;bottom:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;background:#FFF8EE!important;backdrop-filter:none;-webkit-backdrop-filter:none}' +
    'html:not(#_b) body.eaa-sheet.eaa-sheet-full .app-main{padding:16px 26px 116px!important}' +
    '@media (max-width:1119px){body.eaa-sheet #eaa-island-layer{z-index:-1;pointer-events:none}body.eaa-sheet #eaa-island-layer::after{opacity:1}html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{left:2vw!important;right:2vw!important;background:#FFF8EE!important;backdrop-filter:none;-webkit-backdrop-filter:none}#eaa-3d-badge{display:none!important}[data-top="stage-toggle"]{display:none!important}}' +
    /* Class Board renders its own full-screen classroom canvas: hide floating 3D badge so zero pupil cards are covered */
    'body.eaa-v-board #eaa-3d-badge{display:none!important}' +
    /* floating 3D Landmark pill in the open left 3D stage window */
    '#eaa-3d-badge{position:fixed;left:18px;bottom:calc(98px + env(safe-area-inset-bottom,0px));z-index:12;display:none;align-items:center;gap:10px;padding:8px 12px 8px 14px;border-radius:999px;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1.5px solid rgba(20,20,20,.12);border-bottom:4px solid rgba(20,20,20,.18);box-shadow:0 10px 24px rgba(20,20,20,.16);font-family:' + F + ';color:#141414;max-width:calc(34vw - 24px)}' +
    'body.eaa-sheet:not(.eaa-sheet-full) #eaa-3d-badge{display:flex}' +
    'html.platform-locked #eaa-3d-badge{display:none!important}' +
    '#eaa-3d-badge .eaa-3d-txt{display:flex;flex-direction:column;min-width:0;line-height:1.15}' +
    '#eaa-3d-badge .eaa-3d-txt b{font:800 14px/1.15 ' + F + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#141414}' +
    '#eaa-3d-badge .eaa-3d-txt span{font:700 11.5px/1.15 ' + F + ';color:#6B655D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#eaa-3d-badge .eaa-3d-recenter{flex:0 0 auto;width:36px;height:36px;border-radius:999px;border:1.5px solid #141414;border-bottom:4px solid #141414;background:#C8FF00;color:#141414;font:900 16px/1 ' + F + ';cursor:pointer;display:grid;place-items:center;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '#eaa-3d-badge .eaa-3d-recenter:active{transform:translateY(3px)}' +
    'body.eaa-sheet .app-layout::-webkit-scrollbar{width:8px;height:8px}body.eaa-sheet .app-layout::-webkit-scrollbar-track{background:transparent;margin:14px 0}body.eaa-sheet .app-layout::-webkit-scrollbar-thumb{background:rgba(20,20,20,.22);border-radius:99px}body.eaa-sheet .app-layout::-webkit-scrollbar-thumb:hover{background:rgba(20,20,20,.42)}' +
    'html:not(#_b) body.eaa-sheet .app-main,html:not(#_b) body.eaa-sheet #app-view-container{background:transparent!important}' +
    'html:not(#_b) body.eaa-sheet .app-main{min-height:100%;margin:0!important;padding:16px 24px 36px!important;max-width:none!important}' +
    /* top bar: crisp Neo-Pop warm cream surface with clean white/black pill controls */
    '#eaa-top{position:fixed;top:0;left:0;right:0;height:62px;padding:8px 2vw;box-sizing:border-box;z-index:30;display:none;align-items:center;gap:10px;background:#FFF8EE;border-bottom:1.5px solid rgba(20,20,20,.08);font-family:' + F + '}' +
    'body.eaa-sheet #eaa-top{display:flex}' +
    '#eaa-top .eaa-ttl{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font:800 18px/1.1 ' + F + ';letter-spacing:-.01em;color:#141414;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.10);border-bottom:4px solid rgba(20,20,20,.14);border-radius:999px;padding:7px 16px;height:44px;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 16px rgba(20,20,20,.06)}' +
    '#eaa-top .eaa-ttl span{font-family:' + FD + ';font-weight:400;letter-spacing:.03em;text-transform:uppercase;font-size:20px;line-height:1}' +
    '#eaa-top .eaa-ttl img{width:26px;height:26px;object-fit:contain;flex:0 0 auto;filter:drop-shadow(0 2px 3px rgba(20,20,20,.18))}' +
    '#eaa-top select{font:800 14.5px/1 ' + F + ';color:#141414;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.12);border-bottom:4px solid rgba(20,20,20,.16);border-radius:999px;padding:8px 14px;height:44px;max-width:190px;cursor:pointer;box-shadow:0 6px 16px rgba(20,20,20,.06)}' +
    '.eaa-btn{font:800 16px/1 ' + F + ';border:1.5px solid rgba(20,20,20,.12);border-radius:999px;padding:12px 20px;cursor:pointer;background:#FFFFFF;color:#141414;border-bottom:4px solid rgba(20,20,20,.16);transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .15s,border-color .15s;white-space:nowrap}' +
    '.eaa-btn:hover{background:#F5F2EB}' +
    '.eaa-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.eaa-btn:focus-visible,.eaa-dk:focus-visible{outline:3px solid #FF5A1F;outline-offset:2px}' +
    '.eaa-btn.gold{background:#141414;color:#FFFFFF;border-color:#141414;border-bottom-color:#000000}' +
    '.eaa-btn.gold:hover{background:#292929}' +
    '.eaa-btn.icon{padding:9px 13px;font-size:18px;display:inline-flex;align-items:center;justify-content:center}' +
    '#eaa-top .eaa-btn{font-size:14.5px;padding:8px 16px;height:44px;box-sizing:border-box;border-radius:999px;border-bottom-width:4px;box-shadow:0 6px 16px rgba(20,20,20,.08)}#eaa-top .eaa-btn.icon{font-size:17px;padding:8px 12px;min-width:44px}' +
    /* Class Board already has its own class tabs inside: hide duplicate class select in top bar */
    'body.eaa-v-board #eaa-top select{display:none}' +
    'html:not(#_b) body.eaa-sheet.eaa-v-board .app-main{padding:0!important}' +
    '.eaa-btn.ghost{background:#FFFFFF;color:#141414;font-size:14px;padding:8px 14px;border-bottom-width:4px}' +
    /* the Dock: Sleek Floating Jet-Black Capsule with Vibrant Tangerine Active Pill */
    '#eaa-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));z-index:2500;display:none;align-items:center;gap:6px;padding:6px 10px;max-width:calc(100vw - 16px);overflow-x:auto;scrollbar-width:none;' +
      'background:#141414;border:1.5px solid rgba(255,255,255,.12);border-radius:999px;box-shadow:0 14px 34px rgba(20,20,20,.30),0 2px 8px rgba(0,0,0,.22);font-family:' + F + '}' +
    '#eaa-dock::-webkit-scrollbar{display:none}' +
    'body.eaa-shell #eaa-dock{display:flex}' +
    'body.eaa-island.eaa-island-ov #eaa-dock{display:none!important}' +
    'html.platform-locked #eaa-dock,html.platform-locked #eaa-top{display:none!important}' +
    '.eaa-dk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:86px;height:58px;padding:4px 14px;border-radius:999px;border:1.5px solid transparent;background:transparent;color:rgba(255,255,255,.88);cursor:pointer;font:800 12.5px/1.1 ' + F + ';letter-spacing:.01em;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .16s,border-color .16s,color .16s}' +
    '.eaa-dk .eaa-dk-sm{display:none}' +
    '.eaa-dk i{font-style:normal;font-size:24px;line-height:1;display:flex;align-items:center;justify-content:center;height:32px}' +
    '.eaa-dk i img{width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));transition:transform .16s cubic-bezier(.175,.885,.32,1.275)}' +
    '.eaa-dk-dot{position:absolute;top:4px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#F4B860;color:#2D2014;font:900 10px/18px inherit;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.35);border:1.5px solid #2D2014;display:none;pointer-events:none}' +
    '.eaa-dk.has-dot{position:relative}.eaa-dk.has-dot .eaa-dk-dot{display:inline-block}' +
    '.eaa-dk:hover i img,.eaa-dk.on i img{transform:translateY(-2px) scale(1.08)}' +
    '.eaa-dk:hover{background:rgba(255,255,255,.11);color:#FFFFFF}' +
    '.eaa-dk:active{transform:translateY(2px) scale(.97)}' +
    '.eaa-dk.xp{background:rgba(255,255,255,.07);border-color:rgba(200,255,0,.32);color:#FFFFFF}' +
    '.eaa-dk.xp:hover{background:rgba(200,255,0,.16);border-color:#C8FF00;color:#FFFFFF}' +
    '.eaa-dk.on,.eaa-dk.xp.on,#eaa-dock button.on{background:#FF5A1F;border-color:#FF7B47;box-shadow:inset 0 -3px 0 #CC3C08,0 6px 18px rgba(255,90,31,.42);color:#FFFFFF;font-weight:900}' +
    'body.eaa-island .eaa-dk[data-dk="home"]{display:none}' +
    /* page tool bars that sat at the bottom move up cleanly inside the sheet above the Dock */
    'html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}' +
    '@media (min-width:1600px){html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{bottom:calc(98px + env(safe-area-inset-bottom,0px))!important}html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(108px + env(safe-area-inset-bottom,0px))!important}}' +
    '@media (max-width:760px){html:not(.class-mode):not(#_b) body.eaa-shell .cb-dock,html.class-mode:not(#_b) body.eaa-shell .cb-dock{bottom:calc(90px + env(safe-area-inset-bottom,0px))!important}}' +
    '@media (min-width:1600px){.eaa-dk{min-width:104px;height:66px;padding:4px 18px;font-size:14px}.eaa-dk i{font-size:28px;height:38px}.eaa-dk i img{width:40px;height:40px}}' +
    '@media (max-width:760px){.eaa-dk{flex:1 1 0;min-width:0;height:54px;font-size:10px;padding:3px 4px;border-radius:999px}.eaa-dk span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eaa-dk .eaa-dk-full{display:none}.eaa-dk .eaa-dk-sm{display:inline}.eaa-dk i{font-size:22px;height:29px}.eaa-dk i img{width:30px;height:30px}#eaa-dock{left:8px;right:8px;transform:none;border-radius:999px;gap:3px;padding:5px 6px}' +
      'html body.eaa-sheet .app-layout,html:not(#_b) body.eaa-sheet .app-layout{top:58px!important;left:6px!important;right:6px!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;border-radius:18px}html:not(#_b) body.eaa-sheet .app-main{padding:12px 12px 120px!important}#eaa-top{left:0;right:0;top:0;height:56px;padding:6px 8px;gap:5px}#eaa-top .eaa-ttl{font-size:15px;padding:6px 12px;height:40px}#eaa-top .eaa-ttl span{font-size:16px}#eaa-top .eaa-ttl img{width:22px;height:22px}#eaa-top select{max-width:108px;padding:6px 10px;height:40px;font-size:13px;border-radius:999px}#eaa-top .eaa-hide-sm{display:none}#eaa-top .eaa-btn{padding:7px 11px;height:40px;font-size:13px}}' +
    '@media (max-width:480px){.eaa-dk .eaa-dk-full{display:none!important}.eaa-dk .eaa-dk-sm{display:inline!important}.eaa-dk{font-size:10px;padding:3px 2px}}';

  /* What the island page hides while the Dock is on (its own menus would duplicate the Dock),
     plus hide ALL floating island HUD pills whenever a sheet sits in front of the island. */
  var ISLAND_CSS =
    'html.eaa-docked .h3-quick,html.eaa-docked .h3-p3-award-fab,html.eaa-docked .h3-shape-bar,html.eaa-docked .h3-cam-dock,html.eaa-docked .k3-qbtn{display:none!important}' +
    'html.eaa-docked .h3-zoom-bar{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}' +
    'html.eaa-docked .h3-wb-dock{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}' +
    'html.eaa-under-sheet body > *:not(canvas),html.eaa-under-sheet #ui,html.eaa-under-sheet .topbtns,html.eaa-under-sheet .h3-goal,html.eaa-under-sheet .h3-teams,html.eaa-under-sheet .h3-landmarks,html.eaa-under-sheet [class*="h3-"],html.eaa-under-sheet [class*="k3-"]{opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:opacity .15s ease!important}';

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

  function isSplitStageActive() {
    var isBoard = curView === 'board' || curView === 'classview';
    return mode === 'sheet' && !sheetFull && !isBoard && (root.innerWidth || 1280) >= 1120;
  }

  function stageInfoFor(viewName) {
    if (root.platformRouter && typeof root.platformRouter.stageOf === 'function') {
      return root.platformRouter.stageOf(viewName);
    }
    return VIEW_STAGE[viewName] || DEFAULT_STAGE;
  }

  function sync3DStage(instant) {
    try {
      var cw = frameWin();
      var fd = frame && frame.contentDocument;
      var splitOn = isSplitStageActive();
      var live3d = (mode === 'island') || splitOn;
      if (fd && fd.documentElement) {
        fd.documentElement.classList.toggle('eaa-under-sheet', mode === 'sheet');
        fd.documentElement.classList.toggle('eaa-stage-live', splitOn);
      }
      if (!cw) return;
      if (mode === 'island') {
        cw.postMessage({ type: 'eaa:stage-frame', preset: 'overview', offsetFrac: 0, live: true, instant: !!instant }, '*');
      } else if (splitOn) {
        var stg = stageInfoFor(curView);
        var frac = (root.innerWidth || 1920) < 1600 ? 0.355 : 0.325;
        cw.postMessage({ type: 'eaa:stage-frame', preset: stg.preset, offsetFrac: frac, live: true, instant: !!instant }, '*');
      } else {
        cw.postMessage({ type: 'eaa:stage-frame', offsetFrac: 0, live: false, instant: true }, '*');
      }
      if (cw.__k3 && cw.__k3.K) cw.__k3.K.paused = !live3d;
    } catch (e) { /* island optional */ }
  }

  function syncIslandPause(isActive) {
    sync3DStage(false);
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
      '<button type="button" class="eaa-btn ghost" data-top="stage-toggle" title="Toggle Full Width / Live 3D Split-Stage">⤢ Full Width</button>' +
      '<button type="button" class="eaa-btn icon" data-top="search" title="Search everything (Ctrl+K)" aria-label="Search">🔍</button>' +
      '<button type="button" class="eaa-btn icon eaa-hide-sm" data-top="lock" title="Lock the platform" aria-label="Lock">🔒</button>';
    document.body.appendChild(topBar);
    topBar.querySelector('[data-top="island"]').onclick = goIsland;
    topBar.querySelector('[data-top="stage-toggle"]').onclick = function () { setSheetFull(!sheetFull); };
    topBar.querySelector('[data-top="search"]').onclick = function () { if (root.PlatformNav && root.PlatformNav.search) root.PlatformNav.search(); };
    topBar.querySelector('[data-top="lock"]').onclick = function () { if (typeof root.lockPlatformSession === 'function') root.lockPlatformSession(); };
    topBar.querySelector('#eaa-top-class').onchange = function () {
      var hs = document.getElementById('header-class-select');
      if (hs) { hs.value = this.value; hs.dispatchEvent(new Event('change', { bubbles: true })); }
      else { try { S().setActiveClass(this.value); } catch (e) { /* ignore */ } }
      refreshIsland();
    };

    stageBadge = document.createElement('div');
    stageBadge.id = 'eaa-3d-badge';
    stageBadge.innerHTML =
      '<div class="eaa-3d-txt"><b id="eaa-3d-badge-ttl">🏰 Castle Courtyard</b><span id="eaa-3d-badge-sub">Drag 3D to orbit · Scroll to zoom</span></div>' +
      '<button type="button" class="eaa-3d-recenter" id="eaa-3d-recenter" title="Re-center 3D landmark camera" aria-label="Re-center 3D camera">↺</button>';
    document.body.appendChild(stageBadge);
    stageBadge.querySelector('#eaa-3d-recenter').onclick = function () { sync3DStage(false); };

    dock = document.createElement('nav');
    dock.id = 'eaa-dock';
    dock.setAttribute('aria-label', 'Main menu');
    dock.innerHTML = DOCK.map(function (d) {
      var lbl = d.short ? '<span class="eaa-dk-full">' + esc(d.t) + '</span><span class="eaa-dk-sm">' + esc(d.short) + '</span>' : '<span>' + esc(d.t) + '</span>';
      return '<button type="button" class="eaa-dk' + (d.id === 'givexp' ? ' xp' : '') + '" data-dk="' + d.id + '" title="' + esc(d.t) + '"><i aria-hidden="true">' + (d.img ? '<img src="platform-art/dock/' + d.img + '.webp?v=1" alt="" decoding="async" draggable="false" onerror="this.parentNode.textContent=\'' + d.e + '\'">' : d.e) + '</i>' + lbl + (d.id === 'store-pupil' ? '<b class="eaa-dk-dot" id="eaa-shop-dot" aria-label="New looks ready"></b>' : '') + '</button>';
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
    var activeId = '';
    if (mode !== 'island') {
      if (root.platformRouter && typeof root.platformRouter.dockIdOf === 'function') {
        activeId = root.platformRouter.dockIdOf(curView);
      } else {
        for (var i = 0; i < DOCK.length; i++) {
          if (DOCK[i].views.indexOf(curView) >= 0) { activeId = DOCK[i].id; break; }
        }
      }
    }
    dock.querySelectorAll('[data-dk]').forEach(function (b) {
      var isOn = b.getAttribute('data-dk') === activeId;
      b.classList.toggle('on', isOn);
      b.setAttribute('aria-current', isOn ? 'page' : 'false');
    });
    try {
      var shopBtn = dock.querySelector('[data-dk="store-pupil"]');
      var shopDot = document.getElementById('eaa-shop-dot');
      if (shopBtn && shopDot) {
        var pa = root.PupilAvatars;
        var todoN = (pa && typeof pa.pictureTodo === 'function') ? pa.pictureTodo().length : 0;
        var cs = root.ClassroomStore;
        var rdyN = (cs && cs.readyReview && typeof cs.readyReview.getItems === 'function') ? cs.readyReview.getItems().length : 0;
        var badgeN = todoN + rdyN;
        shopBtn.classList.toggle('has-dot', badgeN > 0);
        shopDot.textContent = badgeN > 99 ? '99+' : (badgeN > 0 ? ('✨' + badgeN) : '');
        if (badgeN > 0) shopBtn.title = 'Shop · ' + badgeN + ' new look(s) ready or waiting';
      }
    } catch (e) { /* optional */ }
    document.body.classList.toggle('eaa-v-board', curView === 'board' || curView === 'classview');
    var t = document.getElementById('eaa-top-title');
    if (t) {
      var meta = (root.platformRouter && typeof root.platformRouter.metaOf === 'function') ? root.platformRouter.metaOf(curView) : null;
      var ttl = (meta && meta.title) || TITLES[curView] || (curView ? curView.charAt(0).toUpperCase() + curView.slice(1).replace(/-/g, ' ') : '');
      var ic = (meta && meta.icon) || TITLE_ICONS[curView];
      t.innerHTML = (ic ? '<img src="' + esc(ic) + '?v=1" alt="" draggable="false" onerror="this.remove()">' : '') + '<span>' + esc(ttl) + '</span>';
    }
    var stg = stageInfoFor(curView);
    var bTtl = document.getElementById('eaa-3d-badge-ttl');
    var bSub = document.getElementById('eaa-3d-badge-sub');
    if (bTtl) bTtl.textContent = stg.badge;
    if (bSub) bSub.textContent = stg.sub;
    var tog = topBar && topBar.querySelector('[data-top="stage-toggle"]');
    if (tog) tog.textContent = sheetFull ? '🏝️ 3D Split' : '⤢ Full Width';
    document.body.classList.toggle('eaa-sheet-full', !!sheetFull);
    var ALL_CLS_VIEWS = { today: 1, buzz: 1, dashboard: 1, calendar: 1, shelf: 1, tools: 1, more: 1, library: 1, curriculum: 1, 'lesson-archive': 1, settings: 1, archived: 1, classes: 1, board: 1, classview: 1 };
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
    sync3DStage(false);
    paintChrome();
  }

  function setSheetFull(full) {
    sheetFull = !!full;
    try { localStorage.setItem('eaa_sheet_full_v2', sheetFull ? '1' : '0'); } catch (e) {}
    if (document.body) document.body.classList.toggle('eaa-sheet-full', sheetFull);
    paintChrome();
    sync3DStage(false);
  }

  var _lastXpBurst = 0;
  function celebrateXP(amount) {
    var pts = Math.max(1, Number(amount) || 10);
    var now = Date.now();
    if (now - _lastXpBurst < 320) return;
    _lastXpBurst = now;
    try {
      var cw = frameWin();
      if (!cw) return;
      var stg = stageInfoFor(curView);
      cw.postMessage({ type: 'eaa:xp-celebrate', amount: pts, preset: mode === 'island' ? 'amphitheater' : stg.preset }, '*');
    } catch (e) { /* ignore */ }
  }

  function wrapStoreXP() {
    var st = S();
    if (!st || typeof st.giveXP !== 'function' || st.giveXP.__eaa3dWrapped) return;
    var origGive = st.giveXP;
    var wrappedGive = function (studentId, amount) {
      var res = origGive.apply(this, arguments);
      var n = parseInt(amount, 10) || 0;
      if (n > 0 && res && res.success && !res.duplicate) celebrateXP(n);
      return res;
    };
    wrappedGive.__eaa3dWrapped = true;
    st.giveXP = wrappedGive;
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

  var _routerHooked = false;
  function wrapSwitchView() {
    if (_routerHooked) return true;
    if (root.platformRouter && typeof root.platformRouter.onNavigate === 'function') {
      Object.keys(RETIRED).forEach(function (k) { root.platformRouter.registerAlias(k, RETIRED[k]); });
      root.platformRouter.onNavigate(function (v) {
        syncMode(v);
        if (v !== 'home') {
          try {
            window.scrollTo(0, 0);
            var al = document.querySelector('.app-layout');
            if (al) al.scrollTop = 0;
            optimizeViewMedia(document.getElementById('app-view-container'));
          } catch (e) { /* ignore */ }
        }
      });
      _routerHooked = true;
      return true;
    }
    return false;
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

  /* ───────────────────────── Give XP navigation ───────────────────────── */
  function openGiveXP(pupilId) {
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
    } else if (d.type === 'eaa:award-xp') {
      celebrateXP(d.xp || d.amount || 15);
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

  function wireReady() {
    if (root.PlatformViews) root.PlatformViews.home = renderHome;
    wrapSwitchView();
    watchView();
    wrapStoreXP();
  }
  root.addEventListener('resize', function () {
    if (mode === 'sheet') sync3DStage(true);
  });

  function boot() {
    addCss();
    wireReady();
    if (typeof root.switchView !== 'function' || !document.getElementById('app-view-container')) {
      root.addEventListener('load', wireReady, { once: true });
      document.addEventListener('eaa:ready', wireReady, { once: true });
      document.addEventListener('eaa:store-ready', wireReady, { once: true });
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
    setSheetFull: setSheetFull,
    celebrateXP: celebrateXP,
    layout: layout,
    mode: function () { return mode; },
    view: function () { return curView; }
  };

  // Take over PlatformViews.home right away: the platform may draw its first view before DOMContentLoaded.
  if (root.PlatformViews) root.PlatformViews.home = renderHome;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : this);
