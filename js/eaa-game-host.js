/**
 * ENGLISH ADVENTURE ACADEMY — UNIVERSAL THREE.JS-FREE GAME HOST (js/eaa-game-host.js)
 *
 * Lightweight classroom host seam usable by every 2D, 3D, camera-AR, and Season 2 game:
 *   1. `createAudioPool`: reusable HTML5 MP3 channel pool (zero oscillators, mute-safe)
 *   2. `bindFullscreenButton`: iframe-safe + webkit fullscreen toggle with `eaa:request-fullscreen` sync
 *   3. `createRunId`, `awardClassXp`, `resolvePupils`: clean delegation over `EAAGameXpInbox`
 *   4. `shuffleQuestions`: pure non-mutating Fisher-Yates shuffler
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAAGameHost = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  function createRunId(source, tag, seq, nowMs) {
    var t = String(tag || 'round');
    var n = Number(seq) || 1;
    var ts = nowMs != null ? Number(nowMs) : Date.now();
    return t + '-r' + n + '-' + ts;
  }

  function shuffleQuestions(list, rngFn) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var rand = typeof rngFn === 'function' ? rngFn : Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function createAudioPool(opts) {
    var o = opts || {};
    var maxChannels = Math.max(1, Number(o.maxChannels) || 6);
    var createFn = typeof o.createAudio === 'function'
      ? o.createAudio
      : function () { return typeof Audio !== 'undefined' ? new Audio() : null; };
    var pool = [];
    var muted = Boolean(o.muted);

    function play(src, vol) {
      if (muted || !src) return false;
      try {
        var ch = null;
        for (var i = 0; i < pool.length; i++) {
          if (pool[i] && (pool[i].paused || pool[i].ended)) { ch = pool[i]; break; }
        }
        if (!ch && pool.length < maxChannels) {
          ch = createFn();
          if (ch) pool.push(ch);
        }
        if (!ch) ch = pool[0];
        if (!ch) return false;
        ch.src = src;
        ch.volume = Math.max(0, Math.min(1, vol != null ? Number(vol) : 0.6));
        try { ch.currentTime = 0; } catch (e0) {}
        var p = ch.play && ch.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
        return true;
      } catch (e) {
        return false;
      }
    }

    return {
      play: play,
      setMuted: function (v) { muted = !!v; },
      isMuted: function () { return muted; }
    };
  }

  function bindFullscreenButton(btn, opts) {
    if (!btn) return function () {};
    var o = opts || {};
    var doc = o.doc || (typeof document !== 'undefined' ? document : null);
    var win = o.win || (typeof window !== 'undefined' ? window : null);
    if (!doc || !win) return function () {};

    var de = o.target || doc.documentElement;
    var inIframe = false;
    try { inIframe = !!(win.parent && win.parent !== win); } catch (e) {}
    var parentFs = false;

    function isNativeFs() {
      return !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.msFullscreenElement);
    }

    function syncBtn() {
      var active = isNativeFs() || parentFs;
      if (o.syncLabel !== false) {
        btn.textContent = active ? (o.exitLabel || '✕') : (o.enterLabel || '⛶');
      }
      btn.title = active ? 'Exit full screen' : 'Full screen';
      if (typeof btn.setAttribute === 'function') {
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      if (typeof o.onChange === 'function') {
        try { o.onChange(active); } catch (e) {}
      }
    }

    function askParent(wantExit) {
      try {
        if (inIframe && win.parent && typeof win.parent.postMessage === 'function') {
          win.parent.postMessage({ type: 'eaa:request-fullscreen', action: wantExit ? 'exit' : 'toggle' }, '*');
        }
      } catch (e) {}
    }

    function onClick() {
      try {
        if (isNativeFs()) {
          var ex = doc.exitFullscreen || doc.webkitExitFullscreen || doc.msExitFullscreen;
          if (ex) {
            var p2 = ex.call(doc);
            if (p2 && typeof p2.catch === 'function') p2.catch(function () { askParent(true); });
          }
          return;
        }
        if (parentFs && inIframe) {
          askParent(true);
          return;
        }
        var req = de && (de.requestFullscreen || de.webkitRequestFullscreen || de.msRequestFullscreen);
        var allowed = (doc.fullscreenEnabled !== undefined)
          ? !!doc.fullscreenEnabled
          : (doc.webkitFullscreenEnabled !== undefined ? !!doc.webkitFullscreenEnabled : true);
        if (req && allowed) {
          var p = req.call(de);
          if (p && typeof p.catch === 'function') p.catch(function () { askParent(false); });
        } else if (inIframe) {
          askParent(false);
        }
      } catch (e) {
        if (inIframe) askParent(false);
      }
    }

    function onMsg(ev) {
      var d = ev && ev.data;
      if (d && d.type === 'eaa:fullscreen-state') {
        parentFs = !!d.active;
        syncBtn();
      }
    }

    btn.addEventListener('click', onClick);
    doc.addEventListener('fullscreenchange', syncBtn);
    doc.addEventListener('webkitfullscreenchange', syncBtn);
    win.addEventListener('message', onMsg);
    syncBtn();

    return function unbind() {
      btn.removeEventListener('click', onClick);
      doc.removeEventListener('fullscreenchange', syncBtn);
      doc.removeEventListener('webkitfullscreenchange', syncBtn);
      win.removeEventListener('message', onMsg);
    };
  }

  function resolvePupils(opts) {
    var inbox = root && root.EAAGameXpInbox;
    if (inbox && typeof inbox.resolveClassPupils === 'function') {
      return inbox.resolveClassPupils(opts);
    }
    return { classId: null, className: '', pupils: [], hostWindow: null, source: 'none' };
  }

  function awardClassXp(opts) {
    var o = opts || {};
    var inbox = root && root.EAAGameXpInbox;
    var res = (inbox && typeof inbox.awardActiveClass === 'function')
      ? inbox.awardActiveClass(o)
      : { queued: 0, amount: Number(o.amount) || 15, classId: null, className: '' };
    var toastText = res.queued > 0
      ? ('+' + res.amount + ' XP sent to Class Board (' + res.queued + ' pupils)!')
      : ('Celebrated +' + res.amount + ' XP! Open Class Board to sync cohort XP.');
    return Object.assign({}, res, { toastText: toastText });
  }

  return {
    createRunId: createRunId,
    shuffleQuestions: shuffleQuestions,
    createAudioPool: createAudioPool,
    bindFullscreenButton: bindFullscreenButton,
    resolvePupils: resolvePupils,
    awardClassXp: awardClassXp
  };
});
