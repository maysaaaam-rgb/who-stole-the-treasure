/* ==========================================================================
   Mender Clubhouse Ears — Unified Speech Recognition & Phonetic Matcher
   Single owner of:
     1) A1 phonetic normalization, shared alias/block dictionaries, Levenshtein
     2) Stateful SpeechRecognition lifecycle: hush-before-listen, mic privacy
        notice flag, 2-miss word-card fallback, interim "stop" preemption,
        error fallback, and optional timeout watchdog
     3) Shared Talk dock UI (`createTalkDock`) so dry toys no longer depend
        on water physics (`toywater.js`).
   Zero voice recordings saved or sent by this app.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ClubhouseEars = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var plain = function (s) { return String(s || '').toLowerCase().replace(/[^a-z ]/g, '').trim(); };

  function levenshtein(a, b) {
    a = String(a || '');
    b = String(b || '');
    var p = [];
    for (var k = 0; k <= b.length; k++) p.push(k);
    for (var i = 1; i <= a.length; i++) {
      var q = [i];
      for (var j = 1; j <= b.length; j++) {
        q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      p = q;
    }
    return p[b.length];
  }

  var L2_ALIASES = {
    ball: ['balls', 'bowl', 'boll', 'bald', 'bold'],
    eye: ['aye', 'eyes'],
    brain: ['brane', 'brains'],
    muscle: ['mussel', 'mussle', 'masel', 'muscles'],
    library: ['lieberry', 'liberry', 'liberary'],
    notebook: ['notbook', 'notebuk', 'notebooks'],
    key: ['ki', 'kee', 'keys'],
    machine: ['masheen', 'macheen', 'mashin', 'machines'],
    mirror: ['miror', 'mirrer', 'mirrors'],
    broom: ['brum', 'brooms'],
    wheels: ['wheel', 'weels', 'veels'],
    plan: ['plen', 'plans', 'blan'],
    toolbox: ['tulbox', 'toolboks'],
    farmer: ['farma', 'farmers'],
    harvest: ['harvist', 'harbest', 'harves'],
    moon: ['mun', 'moons'],
    basket: ['baskit', 'bascet', 'baskets'],
    feast: ['feasts'],
    card: ['cards'],
    swallow: ['sallow', 'swallows'],
    forest: ['forrest', 'forests'],
    nest: ['nests'],
    bear: ['bears'],
    leaves: ['leaf', 'leves', 'leave'],
    cave: ['caves'],
    cleans: ['clean', 'clins'],
    messy: ['massy'],
    robot: ['robet', 'robott', 'robots']
  };

  var L2_BLOCK = {
    broom: ['bloom'],
    feast: ['fast'],
    bear: ['beer']
  };

  function normL2(s) {
    return String(s || '')
      .replace(/ph/g, 'f')
      .replace(/ck/g, 'k')
      .replace(/ee|ea/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/sh/g, 's')
      .replace(/th/g, 't')
      .replace(/(.)\1+/g, '$1');
  }

  function near(a, b) {
    a = plain(a);
    b = plain(b);
    if (!a || !b) return false;
    if (a === b) return true;
    var bl = L2_BLOCK[b];
    if (bl && bl.indexOf(a) >= 0) return false;
    var al = L2_ALIASES[b];
    if (al && al.indexOf(a) >= 0) return true;
    if (b.length >= 4 && normL2(a) === normL2(b)) return true;
    var maxD = b.length > 8 ? 2 : b.length > 4 ? 1 : 0;
    if (!maxD) return false;
    if (b.length <= 6 && a[0] !== b[0]) return false;
    return levenshtein(a, b) <= maxD;
  }

  var SMALL = { i: 1, it: 1, is: 1, a: 1, an: 1, the: 1, my: 1, me: 1, your: 1, in: 1, on: 1, to: 1, of: 1, and: 1, they: 1, are: 1, for: 1, with: 1, can: 1, all: 1 };

  function heard(text, want, focusWord) {
    var h = plain(text).split(/\s+/).filter(Boolean);
    var w = plain(want).split(/\s+/).filter(Boolean);
    if (!h.length || !w.length) return false;
    var joined = h.join('');
    var fw = focusWord ? plain(focusWord) : '';
    var hasFocus = !fw || h.some(function (x) { return near(x, fw); }) || near(joined, fw);
    if (w.length === 1) return h.some(function (x) { return near(x, w[0]); }) || near(joined, w[0]);
    if (w.length === 2 && fw) return hasFocus && h.some(function (x) { return near(x, w[0]) || near(x, w[1]); });
    var left = h.slice();
    var hit = w.filter(function (x) {
      var idx = left.findIndex(function (y) { return near(y, x); });
      if (idx < 0) return false;
      left.splice(idx, 1);
      return true;
    });
    var big = w.filter(function (x) { return !SMALL[x]; });
    var hitBig = hit.filter(function (x) { return !SMALL[x]; });
    var needBig = Math.max(Math.min(2, big.length), Math.ceil(big.length * 0.5));
    return hasFocus && ((big.length && hitBig.length >= needBig) || hit.length >= Math.ceil(w.length * 0.55));
  }

  function defaultRecognizer() {
    return (root && (root.SpeechRecognition || root.webkitSpeechRecognition)) || null;
  }

  /**
   * Stateful SpeechRecognition controller:
   * - Calls onHush() before starting the mic (self-hearing guard)
   * - Calls onMicUsed() once so the privacy notice flag is persisted
   * - Reveals cards automatically after 2 consecutive misses (or on mic error)
   * - Preempts immediately on interim "stop" when isMoving() is true
   * - Supports optional timeoutMs watchdog
   */
  function createListener(opts) {
    opts = opts || {};
    var SR = opts.Recognizer !== undefined ? opts.Recognizer : defaultRecognizer();
    var rec = null;
    var miss = 0;
    var cards = !SR;
    var micMarked = false;
    var timer = 0;
    var missLimit = opts.missLimit || 2;

    function clearWatchdog() {
      if (timer) { clearTimeout(timer); timer = 0; }
    }

    function notifyCards() {
      if (typeof opts.onCards === 'function') opts.onCards(cards);
    }

    function notifyState() {
      if (typeof opts.onState === 'function') opts.onState(state());
    }

    function missed() {
      if (++miss >= missLimit && !cards) {
        cards = true;
        notifyCards();
      }
      if (typeof opts.onMiss === 'function') opts.onMiss(miss, cards);
      notifyState();
    }

    function stop() {
      clearWatchdog();
      if (!rec) return;
      var r = rec;
      rec = null;
      r.onend = r.onresult = r.onerror = null;
      try { r.abort(); } catch (e) {}
      notifyState();
    }

    function start(again) {
      if (!SR) {
        if (!cards) { cards = true; notifyCards(); }
        return false;
      }
      if (rec) { stop(); return false; }
      if (typeof opts.onHush === 'function') { try { opts.onHush(); } catch (e) {} }
      if (again !== 1 && !micMarked) {
        micMarked = true;
        if (typeof opts.onMicUsed === 'function') { try { opts.onMicUsed(); } catch (e) {} }
      }
      var r = new SR();
      rec = r;
      r.lang = opts.lang || 'en-US';
      r.interimResults = opts.interimResults !== false;
      r.maxAlternatives = opts.maxAlternatives || 5;
      var errored = false;

      function take(list) {
        stop();
        var ok = false;
        if (typeof opts.onHeard === 'function') {
          try { ok = !!opts.onHeard(list, false); } catch (e) { ok = false; }
        }
        if (ok) miss = 0;
        else missed();
        notifyState();
        if (opts.onAfterResult) opts.onAfterResult(ok);
      }

      r.onresult = function (e) {
        if (rec !== r) return;
        var list = [];
        var fin = false;
        for (var i = 0; i < e.results.length; i++) {
          var g = e.results[i];
          if (g.isFinal) fin = true;
          for (var j = 0; j < g.length; j++) {
            var t = String(g[j].transcript || '').trim();
            if (t) list.push(t);
          }
        }
        if (typeof opts.isMoving === 'function' && opts.isMoving() && list.some(function (t) { return /\bstop\b/i.test(t); })) {
          take(['stop']);
          return;
        }
        if (again === 1 && typeof opts.knows === 'function' && !list.some(function (t) { return opts.knows(t); })) return;
        if (fin) take(list);
      };

      r.onerror = function (e) {
        var code = String((e && e.error) || '');
        if (/not-allowed|service|audio-capture|network/.test(code)) {
          errored = true;
          cards = true;
          notifyCards();
        }
        if (typeof opts.onError === 'function') opts.onError(code, cards);
      };

      r.onend = function () {
        if (rec !== r) return;
        clearWatchdog();
        rec = null;
        if (again === 1) {
          notifyState();
          if (opts.onAfterResult) opts.onAfterResult(false);
          return;
        }
        if (!errored) missed();
        else notifyState();
      };

      if (opts.timeoutMs) {
        clearWatchdog();
        timer = setTimeout(function () {
          if (rec !== r) return;
          stop();
          if (typeof opts.onTimeout === 'function') opts.onTimeout();
        }, opts.timeoutMs);
      }

      try {
        r.start();
        notifyState();
        return true;
      } catch (e) {
        stop();
        return false;
      }
    }

    function state() {
      return { listening: !!rec, cards: cards, miss: miss, supported: !!SR };
    }

    return {
      start: start,
      stop: stop,
      recordResult: function (ok) { if (ok) miss = 0; else missed(); notifyState(); },
      reset: function () { miss = 0; cards = !SR; notifyState(); },
      showCards: function () { cards = true; notifyCards(); notifyState(); },
      state: state
    };
  }

  /**
   * Shared Clubhouse Talk Dock UI (`#orders`), decoupled from `toywater.js`.
   */
  function createTalkDock(X, c) {
    var doc = root && root.document;
    var dock = doc && doc.getElementById('orders');
    var on = false;
    var listener = createListener({
      onHush: function () { X.awake(); if (X.snd && X.snd.hush) X.snd.hush(); },
      onMicUsed: function () {
        var me = root.LivingThings && root.LivingThings.me();
        if (me && !me.mic) { me.mic = 1; root.LivingThings.save(); }
      },
      isMoving: c.moving,
      knows: c.knows,
      onHeard: function (L) {
        X.awake();
        if (c.hear(L, false)) return true;
        X.tell('I do not hear you well. Say it again, please.');
        return false;
      },
      onAfterResult: function () {
        show();
        if (c.moving && c.moving()) {
          setTimeout(function () {
            if (!listener.state().listening && on && c.moving()) listener.start(1);
          }, 250);
        }
      },
      onState: function () { show(); }
    });

    function btn(t, cls, fn) {
      var b = doc.createElement('button');
      b.className = 'blk ' + (cls || '');
      b.textContent = t;
      b.onclick = function (e) { e.stopPropagation(); fn(); };
      dock.append(b);
      return b;
    }

    function show() {
      if (!dock) return;
      var st = listener.state();
      dock.hidden = !on;
      dock.replaceChildren();
      if (!on) return;
      if (st.cards) {
        c.cards().forEach(function (t) {
          btn(t, '', function () {
            if (X.snd && X.snd.play) X.snd.play('click', 0.4, 1.2);
            X.awake();
            X.read(t);
            listener.recordResult(!!c.hear([t], true));
          });
        });
      }
      if (st.supported) {
        var b = btn(st.listening ? 'Listening' : 'Talk', 'gold', function () {
          if (listener.state().listening) listener.stop();
          else listener.start();
        });
        b.id = 'talk';
        b.classList.toggle('hear', st.listening);
        var me = root.LivingThings && root.LivingThings.me();
        if (!st.cards && me && !me.mic) {
          var n = doc.createElement('div');
          n.id = 'note';
          n.textContent = "The phone's own speech service hears the words. We save no voice.";
          dock.append(n);
        }
      }
    }

    return {
      show: show,
      stop: listener.stop,
      set: function (v) { if (on !== v) { on = v; if (!v) listener.stop(); } show(); },
      reset: function () { listener.reset(); show(); },
      help: function () { listener.showCards(); show(); },
      state: function () {
        var st = listener.state();
        return { on: on, cards: st.cards, rec: st.listening, miss: st.miss };
      }
    };
  }

  return {
    plain: plain,
    normL2: normL2,
    levenshtein: levenshtein,
    L2_ALIASES: L2_ALIASES,
    L2_BLOCK: L2_BLOCK,
    near: near,
    heard: heard,
    createListener: createListener,
    createTalkDock: createTalkDock
  };
});
