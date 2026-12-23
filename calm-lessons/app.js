/* Calm lesson player. Teacher: one big button (or space / arrow / clicker). Children: paper and fingers. */
(function () {
  'use strict';
  var L = window.LESSON, BASE = L.id + '/', $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), next = $('next'), steps = null, no = 0, at = 0, tick = 0, clip = null, main = null, lastPress = 0, paused = false;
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
      (L.scenes[sc] ? '<video muted playsinline loop preload="auto" src="' + BASE + 'video/' + sc + '.mp4" style="object-position:' + s.pos + '"></video>' : '') + '</div>';
  }
  function play() {
    stage.querySelectorAll('video').forEach(function (v) {
      v.oncanplay = function () { v.classList.add('on'); if (!paused) v.play().catch(function () {}); };
      v.onerror = function () { v.remove(); };
    });
  }
  function show(html) { clearInterval(tick); hush(); stage.innerHTML = html; play(); }
  function button(text, fn, wait) { next.textContent = text; main = fn; next.classList.toggle('wait', !!wait); }

  function ring(sec, done) {
    var c = stage.querySelector('.go'), left = sec;
    tick = setInterval(function () {
      if (paused) return;
      left -= .25; if (c) c.style.strokeDashoffset = 151 * (1 - left / sec);
      if (left <= 0) { clearInterval(tick); if (done) done(); }
    }, 250);
  }
  var RING = '<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="24"/><circle class="go" cx="29" cy="29" r="24"/></svg>';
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
    function reveal() { clearInterval(tick); mark(); if (s.team) giveStars(); else todo('Tick it, or fix it.'); if (name) say(name); button('Next', go); }
    function fingers() { clearInterval(tick); todo('Show your fingers!'); say('show'); button('Answer', reveal); }
    todo(s.first ? 'We do this one together.' : 'Write ' + (s.four ? '1, 2, 3 or 4' : '1, 2 or 3') + '. No talking.', true);
    ring(s.team ? 15 : 12, fingers); button('Show me', fingers);
  }

  function spots(l) { return l.map(function (p) { return '<u class="' + (p[3] || (p[1] > 80 ? 'up' : '')) + '" style="left:' + p[0] + '%;top:' + p[1] + '%"><em>' + esc(p[2]) + '</em></u>'; }).join(''); }

  var K = {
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
        clearInterval(tick); todo('Check. Tick it, or fix it.');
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
      say('i-' + key(s.say)); todo('Silent work.', true); ring(s.sec, function () { todo('Pencils down.'); }); button('Next', go);
    },
    /* two pictures: write what changed, then the circles show */
    diff: function (s) {
      function p(n, l) { return '<div class="two"><b>' + l + '</b><img src="' + art(n) + '" alt="">' + spots(s.spots) + '</div>'; }
      show('<section class="scr grid diff"><h1>' + esc(s.say) + '</h1><div class="pair">' + p(s.a, 'A') + p(s.b, 'B') + '</div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); });
      button('Answer', function () { clearInterval(tick); stage.firstChild.classList.add('seen'); todo('Tick what you found.'); button('Next', go); });
    },
    /* look, the picture goes away, write, check */
    memory: function (s) {
      show('<section class="scr grid diff mem"><h1>' + esc(s.say) + '</h1><div class="pair"><div class="two"><img src="' + art(s.art) + '" alt="">' + spots(s.spots) + '</div></div><div class="do"></div></section>');
      var scr = stage.firstChild; say('i-' + key(s.say)); todo('Look. Hands down.', true);
      function hide() {
        clearInterval(tick); scr.classList.add('gone'); scr.querySelector('h1').textContent = s.then; say('i-' + key(s.then));
        todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); });
        button('Answer', function () { clearInterval(tick); scr.classList.remove('gone'); scr.classList.add('seen'); todo('Tick what you found.'); button('Next', go); });
      }
      ring(s.look, hide); button('Hide it', hide);
    },
    letters: function (s) {
      show('<section class="scr grid"><h1>' + esc(s.say) + '</h1><div class="abc">' + s.word.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</div><div class="words" id="found"></div><div class="do"></div></section>');
      say('i-' + key(s.say)); todo('Write on your paper. No talking.', true); ring(s.sec, function () { todo('Pencils down.'); });
      button('Answer', function () { clearInterval(tick); $('found').innerHTML = s.found.map(function (w) { return '<span>' + w + '</span>'; }).join(''); todo('Tick your words. Another word? Good!'); button('Next', go); });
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
    $('parts').innerHTML = L.parts.map(function (p, i) { return '<li class="' + (i < s.part ? 'done' : i === s.part ? 'now' : '') + '">' + p + '</li>'; }).join('');
    K[s.k](s); save();
    var n = steps[at + 1]; if (n) [n.card, n.art, n.scene && L.scenes[n.scene].art].forEach(function (a) { if (a) new Image().src = art(a); });
  }
  function go() { if (at < steps.length - 1) { at++; draw(); } else home(); }
  function open(n, from) { no = n; steps = L.lessons[n]; at = Math.min(from || 0, steps.length - 1); if (!from) stars = {}; draw(); }
  function home() {
    steps = null; $('top').hidden = $('bar').hidden = $('tip').hidden = true;
    var s = saved(), mid = s.no && s.at > 0 && L.lessons[s.no] && s.at < L.lessons[s.no].length;
    var names = L.names || { 1: 'Lesson 1', 2: 'Lesson 2' };
    show('<section class="scr">' + picture(L.cover || 's2') + '<div class="say home">' + esc(L.title) + '<div class="pick' + (Object.keys(names).length > 3 ? ' many' : '') + '">' +
      (mid && L.id !== 'extra' ? '<button type="button" class="go-on" data-n="0">Go on</button>' : '') +
      Object.keys(names).map(function (n) { return '<button type="button" data-n="' + n + '">' + esc(names[n]) + '</button>'; }).join('') +
      (L.game ? '<a href="' + L.game + '">3D game</a>' : '') + (L.id === 'extra' ? '' : '<a href="index.html?l=extra">Extra</a>') +
      '<a href="' + (L.paper || 'paper.html') + '" target="_blank">Print</a></div></div></section>');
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
