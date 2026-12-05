/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Drag-Letter-Tiles Spelling Mini-Task (Per Stop)
   island/lantern/js/spelling.js
   Exports: window.LanternSpelling = { createSpelling, STOP_WORDS }
   Book-unit words ONLY (Global Readings 2 & 3, Unit 5).
   Big >= 52px tactile tiles, drag-and-drop + 1-tap support, zero keyboard, zero timer.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  // Verified Unit 5 book words for each of the 5 Chapter 1 stops
  var STOP_WORDS = {
    4: {
      1: { word: 'knight',  icon: '🛡️', img: '../assets/store/items/cs-knight-armor.webp', hint: 'He wears metal armour and fights with a sword!', say: 'A knight fights with a sword!' },
      2: { word: 'studio',  icon: '🎙️', img: '../magic-book/art/bg_g4_studio.webp',         hint: 'A Foley artist works here with microphones!',   say: 'The Foley artist works in a studio!' },
      3: { word: 'buzz',    icon: '🐝', img: 'art/flat/g_beehive.webp',                     hint: 'A bee makes this sound when it flies!',          say: 'A bee goes BUZZ!' },
      4: { word: 'eagle',   icon: '🦅', img: '../assets/store/items/cs-fairy-wings.webp',   hint: 'This large, strong bird flies very high!',       say: 'An eagle flies high!' },
      5: { word: 'deaf',    icon: '🥁', img: '../magic-book/art/o_g4_bigdrum.webp',         hint: 'Beethoven could not hear any sounds.',           say: 'Beethoven was deaf.' }
    },
    3: {
      1: { word: 'strange', icon: '😮', img: '../magic-book/art/o_g3_timebook.webp',        hint: 'Unusual, not normal — "How ___!"',               say: 'How strange!' },
      2: { word: 'pharaoh', icon: '👑', img: '../assets/egypt-book/egypt_pyramid.webp',     hint: 'He was a king of ancient Egypt!',                say: 'The pharaoh was a king of Egypt!' },
      3: { word: 'scared',  icon: '😨', img: '../magic-book/art/c_g3_jannah.webp',          hint: 'The guards are coming! Jannah feels...',         say: 'Jannah was scared!' },
      4: { word: 'future',  icon: '🔮', img: '../magic-book/art/o_g3_timecapsule.webp',     hint: 'Time capsules are for people in the ___.',       say: 'The time capsule is for the future!' },
      5: { word: 'earth',   icon: '🌍', img: 'art/clean/z4/o_rocket.webp',                  hint: 'The planet where we live!',                      say: 'We live on Earth!' }
    }
  };

  var DISTRACTOR_POOL = ['m', 'p', 'l', 'c', 'b', 'v', 'w', 'y', 'x', 'j', 'q', 'z'];

  function buildTileLetters(wordLetters) {
    var set = {};
    for (var i = 0; i < wordLetters.length; i++) set[wordLetters[i]] = true;
    var extras = [];
    for (var j = 0; j < DISTRACTOR_POOL.length && extras.length < 2; j++) {
      var ch = DISTRACTOR_POOL[j];
      if (!set[ch]) extras.push(ch);
    }
    var arr = wordLetters.concat(extras);
    for (var k = arr.length - 1; k > 0; k--) {
      var r = Math.floor(Math.random() * (k + 1));
      var tmp = arr[k];
      arr[k] = arr[r];
      arr[r] = tmp;
    }
    return arr;
  }

  function createSpelling(opts) {
    opts = opts || {};
    var grade = opts.grade === 3 ? 3 : 4;
    var solvedStops = {};
    var overlay = null;
    var isOpenFlag = false;
    var activeOnDone = null;

    function ensureOverlay() {
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'ln-spell-modal';
      overlay.className = 'ln-spell-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Spell the Word');
      overlay.hidden = true;
      overlay.innerHTML = [
        '<div class="ln-spell-card">',
        '  <div class="ln-spell-head">',
        '    <span class="ln-spell-badge" id="ln-spell-badge">🔤 Spell the Word</span>',
        '    <button type="button" class="ln-spell-close" id="ln-spell-close" aria-label="Close">✕</button>',
        '  </div>',
        '  <div class="ln-spell-clue">',
        '    <img class="ln-spell-img" id="ln-spell-img" src="" alt="" decoding="async">',
        '    <div class="ln-spell-clue-copy">',
        '      <div class="ln-spell-hint" id="ln-spell-hint"></div>',
        '      <button type="button" class="ln-btn ln-btn-blue ln-spell-listen" id="ln-spell-listen">🔊 Listen</button>',
        '    </div>',
        '  </div>',
        '  <p class="ln-spell-sub">Drag or tap the letter tiles in order!</p>',
        '  <div class="ln-spell-slots" id="ln-spell-slots" aria-label="Word slots"></div>',
        '  <div class="ln-spell-bank" id="ln-spell-bank" aria-label="Letter tiles"></div>',
        '  <p class="ln-spell-fb" id="ln-spell-fb" hidden></p>',
        '  <div class="ln-spell-actions">',
        '    <button type="button" class="ln-btn ln-btn-yellow" id="ln-spell-clear">↺ Clear</button>',
        '    <button type="button" class="ln-btn ln-btn-green" id="ln-spell-next" hidden>Continue →</button>',
        '  </div>',
        '</div>'
      ].join('\n');
      document.body.appendChild(overlay);
      return overlay;
    }

    function close() {
      isOpenFlag = false;
      if (overlay) {
        overlay.classList.remove('open');
        overlay.hidden = true;
      }
      document.body.classList.remove('ln-dialog-open');
    }

    function openForStop(stopNum, stopName, onDone) {
      var bank = STOP_WORDS[grade] || STOP_WORDS[4];
      var item = bank[stopNum] || bank[1];
      if (!item) {
        if (typeof onDone === 'function') onDone();
        return;
      }

      var el = ensureOverlay();
      var badgeEl = el.querySelector('#ln-spell-badge');
      var closeBtn = el.querySelector('#ln-spell-close');
      var imgEl = el.querySelector('#ln-spell-img');
      var hintEl = el.querySelector('#ln-spell-hint');
      var listenBtn = el.querySelector('#ln-spell-listen');
      var slotsEl = el.querySelector('#ln-spell-slots');
      var bankEl = el.querySelector('#ln-spell-bank');
      var fbEl = el.querySelector('#ln-spell-fb');
      var clearBtn = el.querySelector('#ln-spell-clear');
      var nextBtn = el.querySelector('#ln-spell-next');

      activeOnDone = typeof onDone === 'function' ? onDone : null;
      var targetWord = item.word.toLowerCase();
      var letters = targetWord.split('');
      var placed = new Array(letters.length); // stores { ch, tileBtn }
      var solved = false;
      var wrongTries = 0;

      badgeEl.textContent = '🔤 ' + (stopName || ('Stop ' + stopNum)) + ' · Spell It!';
      imgEl.src = item.img || '';
      imgEl.alt = item.word;
      hintEl.textContent = item.icon + ' ' + item.hint;
      fbEl.hidden = true;
      fbEl.textContent = '';
      nextBtn.hidden = true;
      clearBtn.hidden = false;

      slotsEl.innerHTML = '';
      bankEl.innerHTML = '';

      var slotEls = [];
      for (var i = 0; i < letters.length; i++) {
        (function (slotIdx) {
          var s = document.createElement('button');
          s.type = 'button';
          s.className = 'ln-spell-slot';
          s.setAttribute('data-slot', String(slotIdx));
          s.setAttribute('aria-label', 'Letter ' + (slotIdx + 1));
          s.textContent = '';

          // Drag-over & drop support
          s.addEventListener('dragover', function (ev) {
            ev.preventDefault();
            s.classList.add('drag-over');
          });
          s.addEventListener('dragleave', function () {
            s.classList.remove('drag-over');
          });
          s.addEventListener('drop', function (ev) {
            ev.preventDefault();
            s.classList.remove('drag-over');
            var tileId = ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : '';
            var tileBtn = tileId ? bankEl.querySelector('[data-tile-id="' + tileId + '"]') : null;
            if (tileBtn && !tileBtn.disabled) {
              placeTileInSlot(tileBtn, slotIdx);
            }
          });

          // Tap filled slot to return letter back to bank
          s.addEventListener('click', function () {
            if (solved || !placed[slotIdx]) return;
            if (opts.onTap) opts.onTap();
            placed[slotIdx].tileBtn.disabled = false;
            placed[slotIdx].tileBtn.classList.remove('used');
            placed[slotIdx] = null;
            s.textContent = '';
            s.classList.remove('filled', 'wrong');
          });

          slotsEl.appendChild(s);
          slotEls.push(s);
        })(i);
      }

      var shuffled = buildTileLetters(letters);
      var tileBtns = [];
      for (var t = 0; t < shuffled.length; t++) {
        (function (tileIdx, ch) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'ln-spell-tile';
          b.draggable = true;
          b.setAttribute('data-tile-id', 'tile-' + tileIdx);
          b.setAttribute('data-letter', ch);
          b.textContent = ch.toUpperCase();

          b.addEventListener('dragstart', function (ev) {
            if (b.disabled) { ev.preventDefault(); return; }
            if (ev.dataTransfer) {
              ev.dataTransfer.setData('text/plain', 'tile-' + tileIdx);
              ev.dataTransfer.effectAllowed = 'move';
            }
            b.classList.add('dragging');
          });
          b.addEventListener('dragend', function () {
            b.classList.remove('dragging');
          });

          // Pointer drag for touch screens + simple 1-tap placement!
          var ptrStart = null;
          b.addEventListener('pointerdown', function (ev) {
            if (b.disabled || solved) return;
            ptrStart = { x: ev.clientX, y: ev.clientY, moved: false };
          });
          b.addEventListener('pointermove', function (ev) {
            if (!ptrStart) return;
            if (Math.hypot(ev.clientX - ptrStart.x, ev.clientY - ptrStart.y) > 10) {
              ptrStart.moved = true;
            }
          });
          b.addEventListener('pointerup', function (ev) {
            if (!ptrStart || b.disabled || solved) { ptrStart = null; return; }
            var wasMoved = ptrStart.moved;
            ptrStart = null;
            if (wasMoved) {
              var dropEl = document.elementFromPoint(ev.clientX, ev.clientY);
              var targetSlot = dropEl && dropEl.closest ? dropEl.closest('.ln-spell-slot') : null;
              if (targetSlot) {
                var idx = parseInt(targetSlot.getAttribute('data-slot'), 10);
                if (!isNaN(idx)) {
                  placeTileInSlot(b, idx);
                  return;
                }
              }
            }
          });

          b.addEventListener('click', function () {
            if (b.disabled || solved) return;
            var firstEmpty = -1;
            for (var k = 0; k < placed.length; k++) {
              if (!placed[k]) { firstEmpty = k; break; }
            }
            if (firstEmpty >= 0) placeTileInSlot(b, firstEmpty);
          });

          bankEl.appendChild(b);
          tileBtns.push(b);
        })(t, shuffled[t]);
      }

      function clearAll() {
        if (solved) return;
        for (var i = 0; i < placed.length; i++) {
          if (placed[i]) {
            placed[i].tileBtn.disabled = false;
            placed[i].tileBtn.classList.remove('used');
            placed[i] = null;
          }
          slotEls[i].textContent = '';
          slotEls[i].classList.remove('filled', 'wrong', 'correct');
        }
        fbEl.hidden = true;
      }

      function checkWord() {
        for (var i = 0; i < placed.length; i++) {
          if (!placed[i]) return;
        }
        var guess = placed.map(function (p) { return p.ch; }).join('');
        if (guess === targetWord) {
          solved = true;
          solvedStops[stopNum] = true;
          for (var j = 0; j < slotEls.length; j++) {
            slotEls[j].classList.remove('wrong');
            slotEls[j].classList.add('correct');
          }
          fbEl.className = 'ln-spell-fb ok';
          fbEl.textContent = '✨ Great spelling! "' + item.word + '" — ' + item.say;
          fbEl.hidden = false;
          clearBtn.hidden = true;
          nextBtn.hidden = false;
          if (opts.onCorrect) opts.onCorrect();
          if (opts.onSpeak) opts.onSpeak(item.say);
        } else {
          wrongTries++;
          // Gentle wobble soft-fail — highlight mismatched slots and show hint after 2 wrong tries
          var firstWrongIdx = -1;
          for (var m = 0; m < slotEls.length; m++) {
            var isRight = placed[m] && placed[m].ch === letters[m];
            slotEls[m].classList.toggle('wrong', !isRight);
            if (!isRight && firstWrongIdx < 0) firstWrongIdx = m;
          }
          fbEl.className = 'ln-spell-fb hint';
          if (wrongTries >= 2 && firstWrongIdx >= 0) {
            var needed = letters[firstWrongIdx].toUpperCase();
            fbEl.textContent = '💡 Hint: Letter #' + (firstWrongIdx + 1) + ' is "' + needed + '"! (Watch out for 2 extra trick letters!)';
            for (var tb = 0; tb < tileBtns.length; tb++) {
              tileBtns[tb].classList.toggle('hint-glow', !tileBtns[tb].disabled && tileBtns[tb].getAttribute('data-letter') === letters[firstWrongIdx]);
            }
          } else {
            fbEl.textContent = '💡 Almost! Tap a pink box or Clear to try again!';
          }
          fbEl.hidden = false;
          if (opts.onSoftFail) opts.onSoftFail();
        }
      }

      function placeTileInSlot(tileBtn, slotIdx) {
        if (solved || slotIdx < 0 || slotIdx >= slotEls.length) return;
        if (opts.onLetterTap) opts.onLetterTap(slotIdx);
        else if (opts.onTap) opts.onTap();
        tileBtn.classList.remove('hint-glow');
        // If slot already occupied, free previous tile
        if (placed[slotIdx]) {
          placed[slotIdx].tileBtn.disabled = false;
          placed[slotIdx].tileBtn.classList.remove('used');
        }
        var ch = tileBtn.getAttribute('data-letter') || '';
        placed[slotIdx] = { ch: ch, tileBtn: tileBtn };
        tileBtn.disabled = true;
        tileBtn.classList.add('used');
        slotEls[slotIdx].textContent = ch.toUpperCase();
        slotEls[slotIdx].classList.add('filled');
        slotEls[slotIdx].classList.remove('wrong');
        checkWord();
      }

      clearBtn.onclick = function () {
        if (opts.onTap) opts.onTap();
        clearAll();
      };
      listenBtn.onclick = function () {
        if (opts.onTap) opts.onTap();
        if (opts.onSpeak) opts.onSpeak(item.say);
      };
      closeBtn.onclick = function () {
        if (opts.onTap) opts.onTap();
        close();
      };
      nextBtn.onclick = function () {
        if (opts.onTap) opts.onTap();
        var cb = activeOnDone;
        close();
        if (typeof cb === 'function') cb();
      };

      isOpenFlag = true;
      document.body.classList.add('ln-dialog-open');
      el.hidden = false;
      el.classList.add('open');
      if (opts.onSpeak) opts.onSpeak(item.hint);
    }

    return {
      openForStop: openForStop,
      close: close,
      isOpen: function () { return isOpenFlag; },
      isSolved: function (stopNum) { return !!solvedStops[stopNum]; },
      getWord: function (stopNum) {
        var bank = STOP_WORDS[grade] || STOP_WORDS[4];
        return bank[stopNum] || null;
      }
    };
  }

  root.LanternSpelling = {
    createSpelling: createSpelling,
    STOP_WORDS: STOP_WORDS
  };
})(window);
