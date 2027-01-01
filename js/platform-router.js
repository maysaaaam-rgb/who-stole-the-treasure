/**
 * ENGLISH ADVENTURE ACADEMY — DEEP PLATFORM ROUTER (js/platform-router.js)
 *
 * Single source of truth for view route aliases, canonical Dock/place metadata,
 * page titles, icons, Class Island 3D stage presets, and ordered navigation hooks.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PlatformRouter = api;
    root.platformRouter = api.createRouter();
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var DEFAULT_ALIASES = {
    classview: 'board',
    shop: 'store-pupil',
    monster: 'store-pupil',
    closet: 'store-pupil',
    island: 'home',
    practice: 'home',
    treasure: 'home',
    quest: 'home'
  };

  var DEFAULT_STAGE = { preset: 'overview', badge: '🏝️ Class Island', sub: 'Drag 3D to orbit · Academy Overview' };

  var DOCK_ITEMS = Object.freeze([
    { id: 'home',        place: 'home',   views: ['home'] },
    { id: 'givexp',      place: 'givexp', views: ['board', 'classview'] },
    { id: 'today',       place: 'today',  views: ['today', 'dashboard', 'calendar', 'buzz'] },
    { id: 'shelf',       place: 'games',  views: ['shelf'] },
    { id: 'tools',       place: 'tools',  views: ['tools'] },
    { id: 'store-pupil', place: 'shop',   views: ['store-pupil', 'store', 'closet', 'rewards'] },
    { id: 'more',        place: 'more',   views: ['more', 'command', 'library', 'curriculum', 'lesson-archive', 'settings', 'archived', 'students', 'attendance', 'classes', 'homework', 'reports', 'store-teacher'] }
  ]);

  var STAGES = {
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

  var TITLES = {
    today: 'Today', buzz: 'Kids Daily Buzz', dashboard: 'Today', calendar: 'Week Plan', shelf: 'Games', tools: 'Board & Book',
    board: 'Give XP · Class Board', classview: 'Give XP · Class Board', 'store-pupil': 'Shop', closet: 'Shop', rewards: 'Class Podium',
    more: 'More', command: 'Teacher Hub', 'store-teacher': 'Store settings', library: 'Library & Plans',
    curriculum: 'Library & Plans', 'lesson-archive': 'Old lessons', settings: 'School settings', archived: 'Archived & restore',
    students: 'Pupils', attendance: 'Attendance', classes: 'Classes', homework: 'Homework', reports: 'Reports'
  };

  var ICONS = {
    today: 'platform-art/dock/today.webp', buzz: 'platform-art/dock/today.webp', dashboard: 'platform-art/dock/today.webp',
    calendar: 'platform-art/dock/more/week-plan.webp', shelf: 'platform-art/dock/games.webp',
    tools: 'platform-art/dock/board.webp', board: 'platform-art/dock/givexp.webp', classview: 'platform-art/dock/givexp.webp',
    'store-pupil': 'platform-art/dock/shop.webp', closet: 'platform-art/dock/shop.webp', rewards: 'platform-art/dock/shop.webp',
    more: 'platform-art/dock/more.webp', command: 'platform-art/dock/more/teacher-hub.webp',
    'store-teacher': 'platform-art/dock/more/store-settings.webp', library: 'platform-art/dock/more/library.webp',
    curriculum: 'platform-art/dock/more/library.webp', 'lesson-archive': 'platform-art/dock/more/old-lessons.webp',
    settings: 'platform-art/dock/more/school-settings.webp', archived: 'platform-art/dock/more/archived.webp'
  };

  function buildViewMeta() {
    var out = {};
    for (var i = 0; i < DOCK_ITEMS.length; i++) {
      var d = DOCK_ITEMS[i];
      for (var j = 0; j < d.views.length; j++) {
        var v = d.views[j];
        out[v] = {
          view: v,
          place: d.place,
          dockId: d.id,
          title: TITLES[v] || '',
          icon: ICONS[v] || '',
          stage: STAGES[v] || DEFAULT_STAGE
        };
      }
    }
    return out;
  }

  var VIEW_META = buildViewMeta();

  function createRouter(initialAliases) {
    var aliases = Object.assign({}, DEFAULT_ALIASES, initialAliases || {});
    var beforeHooks = [];
    var afterHooks = [];
    var currentView = '';

    function registerAlias(from, to) {
      if (!from || !to) return;
      aliases[String(from)] = String(to);
    }

    function resolveView(viewName) {
      var v = String(viewName || '');
      var hops = 0;
      while (aliases[v] && hops < 5) {
        v = aliases[v];
        hops++;
      }
      return v;
    }

    function metaOf(viewName) {
      var raw = String(viewName || '');
      var resolved = resolveView(raw);
      var hit = VIEW_META[resolved] || VIEW_META[raw];
      if (hit) return hit;
      var pretty = resolved ? resolved.charAt(0).toUpperCase() + resolved.slice(1).replace(/-/g, ' ') : '';
      return {
        view: resolved,
        place: 'more',
        dockId: 'more',
        title: TITLES[resolved] || pretty,
        icon: ICONS[resolved] || '',
        stage: STAGES[resolved] || DEFAULT_STAGE
      };
    }

    function placeOf(viewName) { return metaOf(viewName).place; }
    function dockIdOf(viewName) { return metaOf(viewName).dockId; }
    function stageOf(viewName) { return metaOf(viewName).stage; }

    function onBeforeNavigate(fn) {
      if (typeof fn !== 'function') return function () {};
      if (beforeHooks.indexOf(fn) === -1) beforeHooks.push(fn);
      return function () {
        beforeHooks = beforeHooks.filter(function (h) { return h !== fn; });
      };
    }

    function onNavigate(fn) {
      if (typeof fn !== 'function') return function () {};
      if (afterHooks.indexOf(fn) === -1) afterHooks.push(fn);
      return function () {
        afterHooks = afterHooks.filter(function (h) { return h !== fn; });
      };
    }

    function dispatch(viewName, updateHash, renderFn) {
      var resolved = resolveView(viewName);
      for (var i = 0; i < beforeHooks.length; i++) {
        try {
          var next = beforeHooks[i](resolved, { raw: viewName, updateHash: updateHash });
          if (typeof next === 'string' && next) resolved = resolveView(next);
        } catch (e) {}
      }
      currentView = resolved;
      var out;
      if (typeof renderFn === 'function') {
        out = renderFn(resolved, updateHash);
      }
      for (var j = 0; j < afterHooks.length; j++) {
        try { afterHooks[j](resolved, { raw: viewName, updateHash: updateHash }); } catch (e2) {}
      }
      return out !== undefined ? out : resolved;
    }

    return {
      DEFAULT_ALIASES: DEFAULT_ALIASES,
      DOCK_ITEMS: DOCK_ITEMS,
      VIEW_META: VIEW_META,
      registerAlias: registerAlias,
      resolveView: resolveView,
      metaOf: metaOf,
      placeOf: placeOf,
      dockIdOf: dockIdOf,
      stageOf: stageOf,
      onBeforeNavigate: onBeforeNavigate,
      onNavigate: onNavigate,
      dispatch: dispatch,
      getCurrentView: function () { return currentView; }
    };
  }

  return {
    DEFAULT_ALIASES: DEFAULT_ALIASES,
    DEFAULT_STAGE: DEFAULT_STAGE,
    DOCK_ITEMS: DOCK_ITEMS,
    VIEW_META: VIEW_META,
    createRouter: createRouter
  };
});
