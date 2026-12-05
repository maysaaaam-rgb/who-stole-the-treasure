/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Sky-Style Translucent Story Figure Interlude
   island/lantern/js/story_figure.js
   Exports: window.LanternStoryFigure = { createStoryFigure, SCENES }
   Plays a ~5-second glowing translucent silhouette scene from the real book
   before each Chapter 1 stop's mini-game. Tap anywhere to skip.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var SCENES = {
    4: {
      1: { speaker: '🐆 Benbow',          img: '../assets/store/items/cs-knight-armor.webp', anim: 'stride', line: 'A knight runs through a castle and pulls out his sword!' },
      2: { speaker: '🍳 Silver the Cook', img: '../magic-book/art/o_g4_soundprops.webp',     anim: 'pulse',  line: 'In the studio, a Foley artist makes realistic movie sounds!' },
      3: { speaker: '⚓ Captain Billy',    img: 'art/flat/g_beehive.webp',                    anim: 'buzz',   line: 'Listen! A busy bee flies past and goes BUZZ!' },
      4: { speaker: '🦜 Flint',            img: '../assets/store/items/cs-fairy-wings.webp',  anim: 'soar',   line: 'Beethoven lifts his arms high like an eagle!' },
      5: { speaker: '🏮 The Keeper',       img: '../magic-book/art/o_g4_bigdrum.webp',        anim: 'pulse',  line: 'Even when deaf, Beethoven felt the music in his heart!' }
    },
    3: {
      1: { speaker: '🐆 Benbow',          img: '../magic-book/art/o_g3_timebook.webp',       anim: 'float',  line: 'Jannah opens the strange book and steps into ancient Egypt!' },
      2: { speaker: '🍳 Silver the Cook', img: '../assets/egypt-book/egypt_pyramid.webp',    anim: 'float',  line: 'Look! The pharaoh rides in a golden chariot!' },
      3: { speaker: '⚓ Captain Billy',    img: '../magic-book/art/c_g3_jannah.webp',         anim: 'stride', line: 'The guards are coming! Jannah feels scared and runs!' },
      4: { speaker: '🦜 Flint',            img: '../magic-book/art/o_g3_timecapsule.webp',    anim: 'pulse',  line: 'People put newspapers and objects in a time capsule for the future!' },
      5: { speaker: '🏮 The Keeper',       img: 'art/clean/z4/o_rocket.webp',                 anim: 'soar',   line: 'Voyager is a spacecraft carrying a golden disc from Earth!' }
    }
  };

  function createStoryFigure(opts) {
    opts = opts || {};
    var grade = opts.grade === 3 ? 3 : 4;
    var el = null;
    var timer = null;
    var activeCb = null;
    var isOpenFlag = false;

    function ensureEl() {
      if (el) return el;
      el = document.createElement('div');
      el.id = 'ln-story-fig';
      el.className = 'ln-story-fig';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.hidden = true;
      el.innerHTML = [
        '<div class="ln-sf-stage">',
        '  <div class="ln-sf-aura" aria-hidden="true"></div>',
        '  <img class="ln-sf-silhouette" id="ln-sf-img" src="" alt="" decoding="async">',
        '  <div class="ln-sf-speaker" id="ln-sf-speaker"></div>',
        '  <p class="ln-sf-line" id="ln-sf-line"></p>',
        '  <span class="ln-sf-skip">✨ Tap anywhere to continue →</span>',
        '</div>'
      ].join('\n');
      el.addEventListener('click', function () {
        finish();
      });
      document.body.appendChild(el);
      return el;
    }

    function finish() {
      if (!isOpenFlag) return;
      isOpenFlag = false;
      if (timer) { clearTimeout(timer); timer = null; }
      if (el) {
        el.classList.remove('open');
        el.hidden = true;
      }
      var cb = activeCb;
      activeCb = null;
      if (typeof cb === 'function') cb();
    }

    function playForStop(stopNum, onDone) {
      var bank = SCENES[grade] || SCENES[4];
      var sc = bank[stopNum] || bank[1];
      if (!sc) {
        if (typeof onDone === 'function') onDone();
        return;
      }
      var node = ensureEl();
      var imgEl = node.querySelector('#ln-sf-img');
      var spEl = node.querySelector('#ln-sf-speaker');
      var lnEl = node.querySelector('#ln-sf-line');
      imgEl.src = sc.img || '';
      imgEl.className = 'ln-sf-silhouette anim-' + (sc.anim || 'float');
      spEl.textContent = sc.speaker;
      lnEl.textContent = sc.line;
      activeCb = onDone;
      isOpenFlag = true;
      node.hidden = false;
      requestAnimationFrame(function () {
        node.classList.add('open');
      });
      if (opts.onSpeak) opts.onSpeak(sc.line);
      if (timer) clearTimeout(timer);
      timer = setTimeout(finish, 4800);
    }

    return {
      playForStop: playForStop,
      skip: finish,
      isOpen: function () { return isOpenFlag; }
    };
  }

  root.LanternStoryFigure = {
    createStoryFigure: createStoryFigure,
    SCENES: SCENES
  };
})(window);
