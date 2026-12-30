/* Calm lesson player. Teacher: one big button (or space / arrow / clicker). Children: paper and fingers. */
(function () {
  'use strict';
  var L = window.LESSON, BASE = L.id + '/', $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), next = $('next'), steps = null, no = 0, at = 0, tick = 0, left = 0, clip = null, main = null, lastPress = 0, paused = false;
  var KEY = 'calm_' + L.id, stars = {};
  var STAR = '<svg class="star" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function key(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
  function art(n) { return (L.src && L.src[n]) || BASE + 'art/' + n + '.webp'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ no: no, at: at, stars: stars })); } catch (e) {} }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }

  /* one voice at a time */
  function hush() { if (clip) { clip.onended = clip.onerror = null; clip.pause(); clip = null; } }
  function say(name, then) {
    hush();
    var a = clip = new Audio(BASE + 'audio/' + name + '.mp3'), done = false;
    function end() { if (done || clip !== a) return; done = true; if (then) then(); }
    a.onended = end; a.onerror = function () { setTimeout(end, 2500); };
    var p = a.play(); if (p && p.catch) p.catch(function () { setTimeout(end, 2500); });
  }

  /* a moving clip when we have one, else the picture */
  function picture(sc, card) {
    if (card) return '<div class="pic card"><img src="' + art(card) + '" alt=""></div>';
    var s = L.scenes[sc] || { art: sc, pos: '50% 40%' };
    return '<div class="pic"><img src="' + art(s.art) + '" alt="" style="object-position:' + s.pos + '">' +
      (L.scenes[sc] ? '<video muted playsinline loop preload="auto" src="' + BASE + 'video/' + (s.clip || sc) + '.mp4" style="object-position:' + s.pos + '"></video>' : '') + '</div>';
  }
  function play() {
    stage.querySelectorAll('video').forEach(function (v) {
      v.oncanplay = function () { v.classList.add('on'); if (!paused) v.play().catch(function () {}); };
      v.onerror = function () { v.remove(); };
    });
  }
  function show(html) { stopRing(); hush(); stage.innerHTML = html; play(); }
  function button(text, fn, wait) { next.textContent = text; main = fn; next.classList.toggle('wait', !!wait); }

  function stopRing() { clearInterval(tick); $('more').hidden = true; }
  function clock(n) { n = Math.max(0, Math.ceil(n)); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); }
  function ring(sec, done) {
    var c = stage.querySelector('.go'), t = stage.querySelector('.left'); clearInterval(tick); left = sec; $('more').hidden = sec < 45;
    if (t && sec >= 45) t.textContent = clock(left);
    tick = setInterval(function () {
      if (paused) return;
      left -= .25; if (left > sec) sec = left;
      if (c) c.style.strokeDashoffset = 151 * (1 - left / sec);
      if (t && t.textContent) t.textContent = clock(left);
      if (left <= 0) { stopRing(); if (done) done(); }
    }, 250);
  }
  var RING = '<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="24"/><circle class="go" cx="29" cy="29" r="24"/></svg><b class="left"></b>';
  function todo(t, withRing) { var d = stage.querySelector('.do'); if (d) d.innerHTML = (withRing ? RING : '') + '<span>' + t + '</span>'; }

  function teamRow() {
    return '<div class="teams">' + L.teams.map(function (t) {
      return '<button type="button" class="team" data-t="' + t.id + '" style="--c:' + t.c + '" aria-pressed="false"><img src="g4-bill/art/team_' + t.id + '.webp" alt="' + t.name + ' team">' + STAR + ' <span>' + (stars[t.id] || 0) + '</span></button>';
    }).join('') + '</div>';
  }
  function giveStars() {
    var d = stage.querySelector('.do'); d.outerHTML = '<div class="do"><span>Quiet and ready? Star!</span></div>' + teamRow();
    stage.querySelectorAll('.team').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.t, on = b.classList.toggle('on');
        b.setAttribute('aria-pressed', on); stars[id] = Math.max(0, (stars[id] || 0) + (on ? 1 : -1));
        b.querySelector('span').textContent = stars[id]; save();
      };
    });
  }

  /* write -> show fingers -> answer -> next */
  function answerFlow(s, mark, name) {
    function reveal() { stopRing(); mark(); if (s.team) giveStars(); else todo('Tick it, or fix it.'); if (name) say(name); button('Next', go); }
    function fingers() { stopRing(); todo('Show your fingers!'); say('show'); button('Answer', reveal); }
    todo(s.first ? 'We do this one together.' : 'Write ' + (s.four ? '1, 2, 3 or 4' : '1, 2 or 3') + '. No talking.', true);
    ring(s.team ? 15 : 12, fingers); button('Show me', fingers);
  }

  function spots(l) { return l.map(function (p) { return '<u class="' + (p[3] || (p[1] > 80 ? 'up' : '')) + '" style="left:' + p[0] + '%;top:' + p[1] + '%"><em>' + esc(p[2]) + '</em></u>'; }).join(''); }

  var K = {
    /* ---- every child works: write, draw, or whisper with one partner ---- */
    /* a very close picture: write the word, then it zooms out */
    zoom: function (s) {
      show('<section class="scr half zoomy"><div class="pic"><img src="' + art(s.art) + '" alt="" style="object-position:' + s.x + '% ' + s.y + '%;transform-origin:' + s.x + '% ' + s.y + '%;transform:scale(' + s.z + ')"></div><div class="side"><small class="count">' + s.n + '</small><h1>What is it?</h1><p class="frame"><i class="gap">' + (s.hint || '?') + '</i></p><div class="do"></div></div></section>');
      if (s.n === 1 || s.n === '1') say('v-what-is-it'); todo('Write the word. No talking.', true); ring(s.sec || 25);
      button('Answer', function () { stopRing(); stage.querySelector('.pic img').style.transform = 'scale(1)'; stage.querySelector('.gap').textContent = s.word; stage.querySelector('.gap').className = 'gap ok'; todo('Tick it, or fix it.'); say('v-' + key(s.word)); button('Next', go); });
    },
    /* partners read: A one line, B the next */
    duo: function (s) {
      var i = -1;
      show('<section class="scr half">' + picture(s.lines[0]) + '<div class="side"><h1>' + esc(s.say) + '</h1><ol class="lines duo' + (s.lines.reduce(function (n, p) { return n + L.scenes[p].text.length; }, 0) > 280 ? ' long' : '') + '">' + s.lines.map(function (p, n) {
        var w = (n + (s.swap ? 1 : 0)) % 2 ? 'B' : 'A'; return '<li class="w' + w + '"><b>' + w + '</b><span>' + esc(L.scenes[p].text) + '</span></li>'; }).join('') + '</ol><div class="do"></div></div></section>');
      say('i-' + key(s.say)); todo('Whisper. Your partner follows with a finger.');
      var li = stage.querySelectorAll('.lines li');
      function step() {
        if (i >= 0) li[i].className = li[i].className.replace(' now', '') + ' was';
        if (++i >= li.length) { stopRing(); todo('Good reading.'); button('Next', go); return; }
        li[i].className += ' now'; if (i) { stage.querySelector('.pic').outerHTML = picture(s.lines[i]); play(); }
        todo((li[i].className.indexOf('wA') >= 0 ? 'A' : 'B') + ' reads. Whisper.', true); ring(s.sec || 14, step); button('Next line', step);
      }
      button('Start', step);
    },
    /* listen: who is it? write the name */
    who: function (s) {
      var i = -1;
      show('<section class="scr grid six"><h1>' + esc(s.say) + '</h1><div class="cards">' + L.cast.map(function (c, n) { return '<div class="pcard face" data-p="' + c[0] + '"><b>' + (n + 1) + '</b><img src="' + art('c_' + c[0]) + '" alt=""><span></span></div>'; }).join('') + '</div><div class="bank">' + L.cast.map(function (c) { return c[1]; }).sort().map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Look at the friends. Pencils ready.');
      function ask() {
        if (++i >= s.items.length) { go(); return; }
        var it = s.items[i], n = 0, scr = stage.firstChild; todo('Listen. Write the name.', true); ring(s.sec || 28);
        (function twice() { if (stage.firstChild !== scr || n > 1 || !it) return; n++; say('v-' + key(it[1]), function () { setTimeout(twice, 1300); }); })();
        button('Answer', function () {
          stopRing(); n = 9; var c = stage.querySelector('[data-p="' + it[0] + '"]'), nm = L.cast.filter(function (x) { return x[0] === it[0]; })[0][1];
          c.classList.add('yes'); c.querySelector('span').textContent = nm; stage.querySelectorAll('.bank i').forEach(function (e) { if (e.textContent === nm) e.className = 'used'; });
          todo(esc(it[1])); say('v-' + key(nm)); button(i < s.items.length - 1 ? 'Next friend' : 'Next', ask);
        });
      }
      button('Start', ask);
    },
    /* partner mission: A and B have different papers. The board shows whose turn it is. */
    pair: function (s) {
      var i = -1;
      function badge(w) { return '<div class="bdg w' + w + '">' + w + '</div>'; }
      show('<section class="scr grid pairs"><h1>' + esc(s.say) + '</h1><div class="talk">' + s.model.map(function (m, n) { return '<div class="line w' + m[0] + ' l' + n + '">' + badge(m[0]) + '<p>' + esc(m[1]) + '</p></div>'; }).join('') + '</div><div class="need"></div><div class="do"></div></section>');
      var scr = stage.firstChild, ls = scr.querySelectorAll('.line');
      todo('Look and listen first.');
      say('i-' + key(s.say), function () { model(0); });
      function model(n) { if (stage.firstChild !== scr || i >= 0) return; if (n >= ls.length) { todo('Do not show your paper to your partner.'); return; } ls[n].classList.add('on'); say('v-' + key(s.model[n][1]), function () { setTimeout(function () { model(n + 1); }, 500); }); }
      function turn() {
        if (++i >= s.turns.length) { stopRing(); scr.className += ' over'; todo('Stop. Pencils down. Say thank you.'); say('v-stop-pencils-down-say-thank-you'); button('Next', go); return; }
        var t = s.turns[i]; hush();
        scr.setAttribute('data-w', t.w); scr.querySelector('h1').textContent = t.say; ls.forEach(function (e) { e.classList.add('on'); });
        if (t.model) { scr.querySelector('.talk').innerHTML = t.model.map(function (m) { return '<div class="line on w' + m[0] + '">' + badge(m[0]) + '<p>' + esc(m[1]) + '</p></div>'; }).join(''); }
        scr.querySelector('.need').innerHTML = (t.pics || []).map(function (p) { return '<div class="pcard face"><img src="' + art('c_' + p) + '" alt=""><span>' + L.cast.filter(function (x) { return x[0] === p; })[0][1] + '</span></div>'; }).join('') + (t.words || []).map(function (w) { return '<i>' + esc(w) + '</i>'; }).join('');
        todo('Whisper. ' + (t.todo || 'Write the answer.'), true); say('v-' + key(t.say)); ring(t.sec, turn); button(i < s.turns.length - 1 ? 'Change' : 'Stop', turn);
      }
      button('Start', turn);
    },
    /* check together, one picture at a time */
    reveal: function (s) {
      var i = 0;
      show('<section class="scr grid six"><h1>' + esc(s.say) + '</h1><div class="cards wide">' + s.items.map(function (t) { return '<div class="pcard hid"><img src="' + art(t[0]) + '" alt=""><span>' + esc(t[1]) + '</span></div>'; }).join('') + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Look at your paper. Which friend is first?');
      function one() { var c = stage.querySelectorAll('.pcard')[i], t = s.items[i++]; c.classList.remove('hid'); say('v-' + key(t[1])); todo('Tick it, or fix it.'); if (i < s.items.length) button('Next one', one); else button('Next', go); }
      button('Show', one);
    },
    /* cross out the friends who did not do it */
    cross: function (s) {
      var i = 0;
      show('<section class="scr grid six"><h1>' + esc(s.say) + '</h1><div class="cards">' + L.cast.map(function (c) { return '<div class="pcard face' + (s.was.indexOf(c[0]) >= 0 ? ' out' : '') + '" data-p="' + c[0] + '"><img src="' + art('c_' + c[0]) + '" alt=""><span>' + c[1] + '</span></div>'; }).join('') + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo(esc(s.think || 'Think first. Who can we cross out?'), true); ring(s.sec || 25);
      function one() { stopRing(); var o = s.out[i++]; stage.querySelector('[data-p="' + o[0] + '"]').classList.add('out'); todo(esc(o[1])); say('v-' + key(o[1])); if (i < s.out.length) button('Next', one); else button('Next', last); }
      function last() { if (!s.then) return go(); stage.querySelector('h1').textContent = s.then; stage.querySelectorAll('.pcard:not(.out)').forEach(function (e) { e.classList.add('yes'); }); todo(''); say('v-' + key(s.then)); button('Next', go); }
      button('Check', one);
    },
    /* listen and draw, then compare with the real picture */
    dictate: function (s) {
      var i = -1;
      show('<section class="scr half draw"><div class="pic"><div class="sheet"><b>?</b></div></div><div class="side"><h1>' + esc(s.say) + '</h1><ol class="steps">' + s.steps.map(function (t, n) { return '<li><b>' + (n + 1) + '</b><span>' + esc(t) + '</span></li>'; }).join('') + '</ol><div class="do"></div></div></section>');
      var scr = stage.firstChild, li = scr.querySelectorAll('li'); say('i-' + key(s.say)); todo('Listen. Then draw. No talking.');
      function step() {
        if (i >= 0) li[i].className = 'was';
        if (++i >= li.length) { stopRing(); todo('Show your partner. Is it the same?', true); ring(20); say('v-show-your-partner-is-it-the-same'); button('See the picture', open_); return; }
        li[i].className = 'now'; todo('Listen and draw.', true); ring(s.sec || 28); var n = 0, me = i;
        (function twice() { if (stage.firstChild !== scr || n > 1 || me !== i) return; n++; say('v-' + key(s.steps[me]), function () { setTimeout(twice, 1800); }); })();
        button(i < li.length - 1 ? 'Next line' : 'Finished', step);
      }
      function open_() { stopRing(); scr.classList.add('seen'); scr.querySelector('.pic').outerHTML = picture(s.art); if (s.then) { scr.querySelector('h1').textContent = s.then; say('v-' + key(s.then)); } todo(s.after || 'Look at your drawing.'); button('Next', go); }
      button('Start', step);
    },
    /* a mystery sound, two times: write a guess, then see what really made it */
    sound: function (s) {
      var i = -1;
      show('<section class="scr grid mystery"><h1>' + esc(s.say) + '</h1><div class="cards">' + s.items.map(function (t, n) { return '<div class="pcard face wait"><img src="' + art(t[1]) + '" alt=""><i>' + (n + 1) + '</i></div>'; }).join('') + '</div><div class="do"></div></section>');
      var scr = stage.firstChild, cs = scr.querySelectorAll('.pcard'); say('i-' + key(s.say)); todo('Pencils ready. No talking.');
      function ask() {
        if (++i >= s.items.length) { go(); return; }
        var it = s.items[i], n = 0, me = i; cs.forEach(function (c, k) { c.classList.toggle('now', k === i); }); todo(esc(s.q), true); ring(s.sec || 20);
        (function twice() { if (stage.firstChild !== scr || n > 1 || me !== i) return; n++; say('../../' + L.sounds + it[0], function () { setTimeout(twice, 1500); }); })();
        button('Answer', function () { stopRing(); n = 9; cs[i].classList.remove('wait'); todo(esc(it[2])); say('v-' + key(it[2])); button(i < s.items.length - 1 ? 'Next sound' : 'Next', ask); });
      }
      button('Start', ask);
    },
    /* one idea at a time: which box? every child writes the letter, then the box lights up */
    sort: function (s) {
      var i = -1;
      show('<section class="scr grid sorty"><h1>' + esc(s.say) + '</h1><div class="cards">' + s.boxes.map(function (b) { return '<div class="pcard face"><img src="' + art(b[0]) + '" alt=""><b>' + esc(b[1]) + '</b><span>' + esc(b[2]) + '</span></div>'; }).join('') + '</div><p class="idea"></p><div class="do"></div></section>');
      var scr = stage.firstChild, cs = scr.querySelectorAll('.pcard'), idea = scr.querySelector('.idea'); say('i-' + key(s.say)); todo('Pencils ready. No talking.');
      function ask() {
        cs.forEach(function (c) { c.classList.remove('yes', 'no'); });
        if (++i >= s.items.length) { stopRing(); idea.textContent = s.after || ''; if (s.team) giveStars(); else todo('Tick, or fix.'); button('Next', go); return; }
        var it = s.items[i], n = 0, me = i; idea.textContent = (i + 1) + '. ' + it[0]; todo('Write ' + s.boxes.map(function (b) { return b[1]; }).join(' or ') + '.', true); ring(s.sec || 15);
        if (it[2]) (function twice() { if (stage.firstChild !== scr || n > 1 || me !== i) return; n++; say('../../' + L.sounds + it[2], function () { setTimeout(twice, 1200); }); })(); else say('v-' + key(it[0]));
        button('Answer', function () { stopRing(); n = 9; cs.forEach(function (c, k) { c.classList.add(k === it[1] ? 'yes' : 'no'); }); todo('Tick it, or fix it.'); say('v-' + key(s.boxes[it[1]][2])); button(i < s.items.length - 1 ? 'Next one' : 'Next', ask); });
      }
      button('Start', ask);
    },
    /* one word is wrong: write the right word */
    fix: function (s) {
      var p = s.q.split('*');
      show('<section class="scr half fixy">' + picture(s.scene || s.art) + '<div class="side"><small class="count">' + s.n + '</small><h1>' + esc(p[0]) + '<u>' + esc(p[1]) + '</u>' + esc(p[2]) + '</h1><div class="do"></div></div></section>');
      say('v-' + key(s.q)); todo('One word is wrong. Write the right word.', true);
      function answer() { stopRing(); var u = stage.querySelector('u'); u.className = 'bad'; u.insertAdjacentHTML('afterend', ' <em>' + esc(s.right) + '</em>'); say('v-' + key(p[0] + s.right + p[2])); if (s.team) giveStars(); else todo('Tick it, or fix it.'); button('Next', go); }
      ring(s.sec || 25); button('Answer', answer);
    },
    job: function (s) {
      show('<section class="scr">' + picture(s.art) + '<h1 class="say">' + esc(s.say) + '</h1></section>');
      say('i-' + key(s.say)); button('Ready', go);
    },
    film: function (s) {
      var i = 0;
      function one() {
        var id = s.scenes[i];
        show('<section class="scr">' + picture(id) + '<p class="say cap">' + esc(L.scenes[id].text) + '</p></section>');
        var t0 = Date.now(), alive = stage.firstChild;
        say(id, function wait() {          // at least 8 seconds, so a clip can finish
          if (stage.firstChild !== alive) return;
          if (paused || Date.now() - t0 < 8000) return setTimeout(wait, 300);
          if (++i < s.scenes.length) one(); else button('Next', go);
        });
      }
      one(); button('Skip', go, true);
    },
    ask: function (s) {
      show('<section class="scr half' + (s.four ? ' four' : '') + '">' + picture(s.scene || s.art, s.card) + '<div class="side"><h1>' + esc(s.q) + '</h1>' +
        s.o.map(function (o, i) { return '<div class="opt"><b>' + (i + 1) + '</b><span>' + esc(o) + '</span></div>'; }).join('') + '<div class="do"></div></div></section>');
      say('q-' + key(s.q));
      answerFlow(s, function () { stage.querySelectorAll('.opt').forEach(function (e, i) { e.classList.add(i === s.a ? 'yes' : 'no'); }); }, 'a-' + key(s.q));
    },
    listen: function (s) {
      show('<section class="scr grid listen"><h1>Listen.</h1><div class="cards">' + s.pics.map(function (p, i) {
        return '<div class="pcard"><b>' + (i + 1) + '</b><img src="' + art(L.scenes[p].art) + '" alt=""></div>'; }).join('') + '</div><div class="do"></div></section>');
      todo('Listen two times.'); button('Skip', start, true);
      var alive = stage.firstChild, begun = false;
      function start() { if (begun) return; begun = true; hush(); answerFlow(s, function () { stage.querySelectorAll('.pcard').forEach(function (e, i) { e.classList.add(i === s.a ? 'yes' : 'no'); }); }, s.line); }
      setTimeout(function () {
        if (stage.firstChild !== alive || begun) return;
        say(s.line, function () { setTimeout(function () { if (stage.firstChild === alive && !begun) say(s.line, start); }, 1200); });
      }, 900);
    },
    order: function (s) {
      show('<section class="scr grid"><h1>' + esc(s.say) + '</h1><div class="cards">' + s.scenes.map(function (p, i) {
        return '<div class="pcard" data-p="' + p + '"><b>' + 'ABCDEF'[i] + '</b><img src="' + art(L.scenes[p].art) + '" alt=""></div>'; }).join('') + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Write on your paper. No talking.', true); ring(s.sec);
      var right = s.scenes.slice().sort(), i = 0;
      function reveal() {
        stopRing(); todo('Check. Tick it, or fix it.');
        var p = right[i++], c = stage.querySelector('[data-p="' + p + '"]');
        c.classList.add('yes'); c.insertAdjacentHTML('beforeend', '<em>' + i + '</em>'); say(p);
        if (i < right.length) button('Picture ' + (i + 1), reveal); else button('Next', go);
      }
      button('Answer', reveal);
    },
    read: function (s) {
      var i = 0, first = Object.keys(L.scenes).indexOf(s.lines[0]) + 1;
      show('<section class="scr half">' + picture(s.lines[0]) + '<div class="side"><ol class="lines">' + s.lines.map(function (p, n) {
        return '<li><b>' + (first + n) + '</b><span>' + esc(L.scenes[p].text) + '</span></li>'; }).join('') + '</ol></div></section>');
      var scr = stage.firstChild, li = scr.querySelectorAll('li');
      button('Skip', go, true);
      function line() {
        if (stage.firstChild !== scr) return;
        if (paused) return setTimeout(line, 300);
        if (i) li[i - 1].className = 'was';
        if (i >= li.length) { button('Next', go); return; }
        li[i].className = 'now';
        if (i) { scr.querySelector('.pic').outerHTML = picture(s.lines[i]); play(); }
        say(s.lines[i++], function () { setTimeout(line, 1500); });
      }
      setTimeout(line, 700);
    },
    write: function (s) {
      show('<section class="scr half">' + picture(s.art) + '<div class="side"><h1>' + esc(s.say) + '</h1>' + (s.frame ? '<p class="frame">' + esc(s.frame) + '</p>' : '') +
        '<div class="words">' + s.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><div class="do"></div></div></section>');
      say('i-' + key(s.say)); todo('Silent work.' + (s.star ? ' <em class="fast">Finished? Do the star box.</em>' : ''), true); ring(s.sec, function () { todo('Pencils down.'); }); button('Next', go);
    },
    /* two pictures: write what changed, then the circles show */
    diff: function (s) {
      function p(n, l, sp) { return '<div class="two"><b>' + l + '</b><img src="' + art(n) + '" alt="">' + spots(sp) + '</div>'; }
      show('<section class="scr grid diff"><h1>' + esc(s.say) + '</h1><div class="pair">' + p(s.a, 'A', s.spots) + p(s.b, 'B', s.spotsB || s.spots) + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); if (s.sec) { todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); }); } else todo('Papers together now. Look and check.');
      button('Answer', function () { stopRing(); stage.firstChild.classList.add('seen'); todo('Tick what you found.'); button('Next', go); });
    },
    /* look, the picture goes away, write, check */
    memory: function (s) {
      show('<section class="scr grid diff mem"><h1>' + esc(s.say) + '</h1><div class="pair"><div class="two"><img src="' + art(s.art) + '" alt="">' + spots(s.spots) + '</div></div><div class="do"></div></section>');
      var scr = stage.firstChild; say('i-' + key(s.say)); todo('Look. Hands down.', true);
      function hide() {
        stopRing(); scr.classList.add('gone'); scr.querySelector('h1').textContent = s.then; say('i-' + key(s.then));
        todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); });
        button('Answer', function () { stopRing(); scr.classList.remove('gone'); scr.classList.add('seen'); todo('Tick what you found.'); button('Next', go); });
      }
      ring(s.look, hide); button('Hide it', hide);
    },
    letters: function (s) {
      show('<section class="scr grid"><h1>' + esc(s.say) + '</h1><div class="abc">' + s.word.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</div><div class="words" id="found"></div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); });
      button('Answer', function () { stopRing(); $('found').innerHTML = s.found.map(function (w) { return '<span>' + w + '</span>'; }).join(''); todo('Tick your words. Another word? Good!'); button('Next', go); });
    },
    /* the 3D game opens; when the teacher comes back, Go on starts at the next screen */
    game: function (s) {
      show('<section class="scr">' + picture(s.art) + '<h1 class="say">' + esc(s.say) + '</h1></section>');
      say('i-' + key(s.say));
      button('Open the game', function () { at = Math.min(at + 1, steps.length - 1); save(); location.href = L.game; });
    },
    end: function (s) {
      show('<section class="scr">' + picture(s.art) + '<h1 class="say">' + esc(s.say) + '</h1></section>');
      say('i-' + key(s.say)); button('Finish', home);
    }
  };

  function draw() {
    var s = steps[at]; $('tip').hidden = true; $('tip').textContent = s.guide || '';
    $('top').hidden = $('bar').hidden = false;
    $('parts').innerHTML = ((L.partsOf || {})[no] || L.parts).map(function (p, i) { return '<li class="' + (i < s.part ? 'done' : i === s.part ? 'now' : '') + '">' + p + '</li>'; }).join('');
    K[s.k](s); save();
    var n = steps[at + 1]; if (n) [n.card, n.art, n.scene && L.scenes[n.scene].art].forEach(function (a) { if (a) new Image().src = art(a); });
  }
  function go() { if (at < steps.length - 1) { at++; draw(); } else home(); }
  function open(n, from) { no = n; steps = L.lessons[n]; at = Math.min(from || 0, steps.length - 1); if (!from) stars = {}; draw(); }
  function home() {
    steps = null; $('top').hidden = $('bar').hidden = $('tip').hidden = true;
    var s = saved(), mid = s.no && s.at > 0 && L.lessons[s.no] && s.at < L.lessons[s.no].length;
    var names = L.names || { 1: 'Lesson 1', 2: 'Lesson 2' };
    if (L.grades) { var g = L.grades[new URLSearchParams(location.search).get('g')]; if (g) { var all = names; names = {}; g.forEach(function (n) { names[n] = all[n].replace(/^.*· /, ''); }); if (mid && g.indexOf(s.no) < 0) mid = false; } }
    show('<section class="scr">' + picture(L.cover || 's2') + '<div class="say home">' + esc(L.title) + '<div class="pick' + (Object.keys(names).length > 3 ? ' many' : '') + '">' +
      (mid && L.id !== 'extra' ? '<button type="button" class="go-on" data-n="0">Go on</button>' : '') +
      Object.keys(names).map(function (n) { return '<button type="button" data-n="' + n + '">' + esc(names[n]) + '</button>'; }).join('') +
      (L.game ? '<a href="' + L.game + '">3D game</a>' : '') + (L.id === 'extra' ? '' : '<a href="index.html?l=extra">Extra</a>') +
      '<a href="' + (L.paper || 'paper.html') + (L.grades ? location.search.replace(/^\?/, (L.paper.indexOf('?') < 0 ? '?' : '&')) : '') + '" target="_blank">Print</a></div></div></section>');
    stage.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n; if (n) open(n); else { stars = s.stars || {}; open(s.no, s.at); } }; });
  }

  function press(fn) { var t = Date.now(); if (t - lastPress < 280) return; lastPress = t; fn(); }   // a palm on the board counts once
  function forward() { if (steps && !paused && main) main(); }
  function back() { if (steps && !paused && at > 0) { at--; draw(); } }
  function setQuiet(on) {
    if (!steps && on) return;
    paused = on; $('hush').hidden = !on;
    stage.querySelectorAll('video').forEach(function (v) { if (on) v.pause(); else v.play().catch(function () {}); });
    if (on) { if (clip) clip.pause(); }
    else if (clip && !clip.ended) clip.play().catch(function () {});
  }
  if (L.theme) document.body.classList.add(L.theme);
  $('more').onclick = function () { left += 60; $('more').blur(); };
  next.onclick = function () { press(forward); next.blur(); };
  $('back').onclick = function () { press(back); };
  $('help').onclick = function () { $('tip').hidden = !$('tip').hidden; };
  $('quiet').onclick = function () { setQuiet(true); };
  $('unhush').onclick = function () { setQuiet(false); };
  addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (e.key === 'q') return setQuiet(!paused);
    if (/^(ArrowRight|PageDown| |Enter)$/.test(e.key) && steps) { e.preventDefault(); press(paused ? function () { setQuiet(false); } : forward); }
    else if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); press(back); }
  });
  home();
})();
