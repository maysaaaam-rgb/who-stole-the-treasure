/**
 * ENGLISH ADVENTURE ACADEMY — DEEP PLATFORM ROUTER (js/platform-router.js)
 *
 * Single source of truth for view route aliases, canonical Dock metadata, and ordered
 * navigation hooks. Replaces the 4-file `window.switchView` monkey-patch & polling chain
 * across `no-monsters.js`, `class-mode.js`, `island-shell.js`, and `school-app.js`.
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
      registerAlias: registerAlias,
      resolveView: resolveView,
      onBeforeNavigate: onBeforeNavigate,
      onNavigate: onNavigate,
      dispatch: dispatch,
      getCurrentView: function () { return currentView; }
    };
  }

  return {
    DEFAULT_ALIASES: DEFAULT_ALIASES,
    createRouter: createRouter
  };
});
