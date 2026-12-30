/* Home island: the Today board on the 3D island.
   1. The Today board and a picture of the island show at once. The 3D files load after that.
   2. When the 3D island runs smoothly it replaces the picture. On a slow computer the picture stays and everything still works.
   3. Chrome 157+: the board is part of the 3D scene (HTML-in-Canvas). Other browsers: the same board lies on top of the scene.
   Lessons are read from the platform's Week Plan and timetable, the same as Today. Nothing is saved here.
   Test switches: ?now=2026-12-24T10:20 clock, ?old=1 no HTML-in-Canvas, ?still=1 picture only, ?poster=1 no board (used to take the picture). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), $ = function (id) { return document.getElementById(id); };
  var canvas = $('scene'), layer = $('hi-layer'), board = $('hi-board'), HERE = '', LESSON = 40, W = 1000;
  var COLORS = { '4B': '#ff5fa2', '4A': '#4f9dff', '3A': '#ffb320', '3B': '#2fc58a' }, MON = { '4B': 'emberwing', '4A': 'aquafind', '3A': 'sparktail', '3B': 'florasprout' };
  var offset = q.get('now') ? new Date(q.get('now')) - Date.now() : 0, picked = null, last = '', shown = null, state3d = 'loading';

  function now() { return new Date(Date.now() + offset); }
  function mins(s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function two(n) { return ('0' + n).slice(-2); }
  function ymd(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }

  /* ---------------- lessons ---------------- */
  var src = null, from = '';
  function platform() { try { return window.parent !== window && window.parent.CalendarView && window.parent.ClassroomStore ? window.parent : null; } catch (e) { return null; } }
  function source() {
    var p = platform(); if (p) { from = 'platform'; return p; }
    if (!src) {
      src = document.createElement('iframe'); src.hidden = true; src.title = ''; src.src = HERE + 'plan-source.html';
      src.addEventListener('load', function () { render(); }); document.body.appendChild(src);
    }
    from = 'plan'; return src.contentWindow && src.contentWindow.lessonPlanReady ? src.contentWindow : null;
  }
  function shortTitle(t) {
    var a = String(t || '').replace(/^[^\p{L}\p{N}$"“]+/u, '').split(/\s[·|+–—]\s/);
    while (a.length > 1 && /^(L\s?\d|Lesson \d)(\s?(of|\/)\s?\d)?$/i.test(a[0].trim())) a.shift();   // "L1 of 2" is not a name
    var s = a[0].replace(/\s*\([^)]*\)?\s*$/, '').trim();
    return /^(English|Lesson)$/i.test(s) ? '' : s;
  }
  function lessonsOn(w, d) {
    var l = w.ClassJourney && w.ClassJourney.lessonsOn ? w.ClassJourney.lessonsOn(ymd(d)) : w.CalendarView.eventsFor(d);
    var full = w.CalendarView.eventsFor(d) || [];   // the calendar entry has the real title and the links; ClassJourney knows the holidays
    l = l.map(function (e) { return e.cancelled ? e : full.filter(function (x) { return x.classId === e.classId && x.time === e.time && x.type !== 'birthday'; })[0] || e; });
    return l.filter(function (e) { return e.classId && /^\d{1,2}:\d{2}/.test(e.time || '') && !e.cancelled && !/^(birthday|meeting|task)$/.test(e.type); })
      .sort(function (a, b) { return mins(a.time) - mins(b.time); })
      .map(function (e, i) { return { k: i + e.classId + e.time, e: e, id: e.classId, name: e.classId.replace('class-', '').toUpperCase().slice(0, 4), t: two(e.time.split(':')[0]) + ':' + e.time.split(':')[1].slice(0, 2), title: shortTitle(e.title) }; });
  }
  function plan() {   // today, or the next school day once today is finished
    var w = source(), d = now(), m = d.getHours() * 60 + d.getMinutes(), list; if (!w) return null;
    list = lessonsOn(w, d);
    var had = list.length, i = 0;
    if (had && mins(list[had - 1].t) + LESSON > m) return { w: w, day: d, today: true, list: list, m: m };
    do { d = new Date(d); d.setDate(d.getDate() + 1); list = lessonsOn(w, d); } while (!list.length && ++i < 21);
    return { w: w, day: d, today: false, list: list, finished: !!had, m: -1, tomorrow: i === 0 };
  }
  function wait(n) { return n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : ''); }

  /* ---------------- the board ---------------- */
  function html() {
    var p = plan(), clock = two(now().getHours()) + ':' + two(now().getMinutes()); shown = null;
    if (!p) return '<div class="hi-top"><h1>Today</h1><time>' + clock + '</time></div><div class="hi-hero"></div>';
    var day = p.day.toLocaleDateString('en-GB', { weekday: 'long' }), head = p.today ? 'Today · ' + day : p.list.length ? (p.tomorrow ? 'Tomorrow · ' : 'Next · ') + day : 'No lessons';
    var top = '<div class="hi-top"><h1>' + head + '</h1><time>' + clock + '</time></div>';
    if (!p.list.length) return top + '<div class="hi-hero"><p class="hi-free">No lessons in the next three weeks</p><div class="hi-acts"><button type="button" class="hi-start" data-go="calendar">Open Week Plan</button></div></div>';
    var cur = p.list.filter(function (l) { return mins(l.t) + LESSON > p.m; })[0] || p.list[0];
    var l = p.list.filter(function (x) { return x.k === picked; })[0] || cur, t = mins(l.t), live = p.today && t <= p.m && p.m < t + LESSON;
    shown = l;
    var when = !p.today ? 'Starts at ' + l.t : live ? 'Now · ' + wait(t + LESSON - p.m) + ' left' : t > p.m ? (l === cur ? 'Next' : 'Later') + ' · in ' + wait(t - p.m) : 'Finished · ' + l.t;
    return top + '<div class="hi-hero"><small>' + when + '</small><strong>' + esc(l.name) + '</strong>' + (l.title ? '<p>' + esc(l.title) + '</p>' : '') +
      '<img src="../assets/monsters/art/' + (MON[l.name] || 'aquafind') + '_growing' + (live ? '_cheer' : '') + '.webp" alt="">' +
      '<div class="hi-acts"><button type="button" class="hi-start" data-go="start">Start lesson</button><button type="button" class="hi-xp" data-go="xp">Give XP</button>' + (printUrl(l) ? '<button type="button" class="hi-print" data-go="print">Print</button>' : '') + '</div></div>' +
      '<div class="hi-list">' + p.list.slice(0, 8).map(function (x) {
        return '<button type="button" class="hi-row' + (x === l ? ' on' : '') + (p.today && mins(x.t) + LESSON <= p.m ? ' done' : '') + (p.list.length > 6 ? ' many' : '') + '" data-k="' + esc(x.k) + '" aria-pressed="' + (x === l) + '">' +
          '<i style="background:' + (COLORS[x.name] || '#C99A3B') + '"></i><b>' + esc(x.name) + '</b><em>' + esc(x.title) + '</em><span>' + x.t + '</span></button>';
      }).join('') + '</div>';
  }
  function render() {
    var h = html(); if (h === last) return; last = h;
    var a = document.activeElement, key = a && board.contains(a) && (a.dataset.go ? '[data-go="' + a.dataset.go + '"]' : '[data-k="' + CSS.escape(a.dataset.k) + '"]');
    var l = board.querySelector('.hi-list'), y = l ? l.scrollTop : 0; board.innerHTML = h; l = board.querySelector('.hi-list'); if (l) l.scrollTop = y;
    if (key && board.querySelector(key)) board.querySelector(key).focus({ preventScroll: true });
  }

  /* ---------------- buttons ---------------- */
  var note = document.createElement('div'), noteT = 0; note.className = 'hi-note'; note.setAttribute('role', 'status'); document.body.appendChild(note);
  function say(t) { note.textContent = t; note.classList.add('show'); clearTimeout(noteT); noteT = setTimeout(function () { note.classList.remove('show'); }, 3200); }
  function links(l) {
    var w = source(), C = w && w.CalendarView, a = C && C.linksOf ? C.linksOf(l.e) : w && w.CatalogIndex ? w.CatalogIndex.resolveEventLinks(l.e) : [];
    return a.map(function (x) { return String(x[1] || x.url || ''); }).filter(function (u) { return /^[a-z0-9][^\s:\\]*$/i.test(u) && u.indexOf('..') < 0 && u.indexOf('//') < 0; });   // only pages of this platform
  }
  function printUrl(l) { return links(l).filter(function (u) { return /\.pdf$/i.test(u); })[0] || ''; }
  function lessonUrl(l) {   // the first page of the lesson, the same one Today starts
    return links(l).filter(function (u) { return !/\.pdf$/i.test(u) && !/^lesson-plans\//.test(u); })[0] || 'smart-board/index.html';
  }
  function go(what) {
    var p = platform(), nav = p && p.PlatformNav;
    if (what === 'start' && shown) { var u = lessonUrl(shown); if (nav) nav.go('url', u, shown.id); else window.open('../' + u, '_blank'); }
    else if (what === 'print' && shown) window.open('../' + printUrl(shown), '_blank');
    else if (what === 'xp' && shown) { if (nav) nav.go('class', shown.id); else say('In the platform this opens Give XP for ' + shown.name); }
    else if (what === 'calendar') { if (nav) nav.go('calendar'); else say('In the platform this opens Week Plan'); }
  }
  var lastTap = -1e9;
  board.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || performance.now() - lastTap < 280) return;   // palm brush
    lastTap = performance.now(); if (window.__home3dQuietHost) window.__home3dQuietHost.K.sfx('tap');
    if (b.dataset.k) { picked = b.dataset.k; render(); } else go(b.dataset.go);
  });
  ['pointerdown', 'pointerup', 'pointermove', 'click', 'dblclick', 'wheel', 'touchstart'].forEach(function (n) { board.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });

  /* ---------------- where the board stands on the screen ---------------- */
  function tall() { return innerWidth <= innerHeight; }
  function place() {   // in CSS pixels, without the wooden frame
    var w = innerWidth, h = innerHeight;
    if (tall()) { var pw = Math.min(w - 36, 720), t = Math.round(h * .27); return { x: (w - pw) / 2, y: t, w: pw, h: h - t - 104 }; }
    var top = Math.max(76, h * .088), bh = h - top - Math.max(128, h * .118), bw = Math.min(w * .39, bh * (h < 900 ? 1.02 : .95));
    return { x: Math.max(38, w * .03), y: top, w: bw, h: bh };
  }
  function size() {
    var r = place(); W = tall() ? (innerWidth < 600 ? 640 : 820) : 1000; board.classList.toggle('tall', tall()); board.classList.toggle('short', !tall() && W * r.h / r.w < 1100); board.style.width = W + 'px'; board.style.height = Math.round(W * r.h / r.w) + 'px';
    if (board.parentNode === layer) board.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px) scale(' + r.w / W + ')';
    return r;
  }
  size(); render(); addEventListener('resize', size);
  setInterval(render, 5000);
  if (q.get('poster')) { board.style.visibility = 'hidden'; document.documentElement.classList.add('hi-shoot'); }

  /* ---------------- 3D files, after the board is on the screen ---------------- */
  var CSSF = ['../games/kit3d/kit3d.css?v=20261207b', 'home3d.css?v=20261222xp1', 'phase3-mechanics.css?v=20261129f', 'quiet.css?v=20261129qi', 'tools.css?v=20261129qi'];
  var JSF = ['../game-maker/js/vendor/three.min.js', '../game-maker/js/vendor/BufferGeometryUtils.js', '../game-maker/js/vendor/GLTFLoader.js', '../js/classroom-sounds.js?v=20261216audit1', '../js/timetable.js?v=20261216audit1',
    '../games/kit3d/kit3d.js?v=20261217m1', 'home3d.js?v=20261225a', 'quiet.js?v=20261129qi', 'tools.js?v=20261216audit1', 'tools/tools-pack.js?v=20261129qi', 'classroom-hub.js?v=20261205m3', 'phase3-mechanics.js?v=20261216audit1'];
  function load3d() {
    var first = document.head.querySelector('link[rel=stylesheet]');
    Promise.all(CSSF.map(function (u) { return new Promise(function (ok) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.onload = l.onerror = ok; document.head.insertBefore(l, first); }); })).then(function () {
      var at = 0;
      (function next() {
        if (at >= JSF.length) return;
        var s = document.createElement('script'); s.src = JSF[at++]; s.onload = s.onerror = next; document.body.appendChild(s);
      })();
      JSF.forEach(function (u) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = u; document.head.appendChild(l); });
    });
  }
  function still(why) { state3d = 'picture'; if (window.__home3dQuietHost) setTimeout(function () { var K = window.__home3dQuietHost.K; K.paused = true; K.renderer.render = function () {}; }, 0); document.body.classList.remove('hi-3d'); console.info('[home island] picture only:', why); }
  addEventListener('home3d:ready', function () { if (state3d === 'picture') { still('too late'); return; } try { start(); } catch (e) { console.error(e); still('error'); } }, { once: true });
  if (q.get('still')) still('asked'); else requestAnimationFrame(function () { setTimeout(load3d, 60); setTimeout(function () { if (state3d === 'loading') still('not ready in 20 seconds'); }, 20000); });

  function start() {
    var Q = window.__home3dQuietHost, K = Q.K, T = Q.T3, R = K.renderer, gl = R.getContext(), cam = K.camera;
    look(Q, K, T);

    /* ---- camera: lower, closer, the island on the free side of the screen ---- */
    var mix = 1, follow = K.cam.follow;
    function wrap(f) {
      return f && function (dt) {
        f(dt);
        var v = K.cam.tPos.clone().sub(K.cam.tLook), d = v.length(), yaw = Math.atan2(v.x, v.z), pit = Math.asin(v.y / d);
        var over = Q.zoomNow() > .8 && !Q.stageFrac() ? 1 : 0;   // the board leaves when a page shares the screen; 1: the whole island, 0: flying to a building
        mix += (over - mix) * Math.min(1, (dt || .016) * 5); if (Math.abs(over - mix) < .004) mix = over;
        var P = pit + (.31 - pit) * mix, D = d * (1 - (tall() ? .02 : -.24) * mix);
        K.cam.tPos.set(K.cam.tLook.x + Math.sin(yaw) * Math.cos(P) * D, K.cam.tLook.y + Math.sin(P) * D, K.cam.tLook.z + Math.cos(yaw) * Math.cos(P) * D);
      };
    }
    var cur = wrap(follow); Object.defineProperty(K.cam, 'follow', { configurable: true, get: function () { return cur; }, set: function (f) { cur = wrap(f); } });
    if (q.get('island') !== 'games') Q.switchIsland('home', true);

    /* ---- the wooden board in the scene ---- */
    var LIVE = q.get('old') !== '1' && canvas.content === 'drawable' && !!gl.texElementSubImage2D && !!canvas.updateElementGeometry;
    var D = 12, root = new T.Group(), face = null, wood = [], glTex = null, tex = null, mat = null, texW = 0, texH = 0, dirty = true, upAt = 0, fails = 0, uploads = 0, rect = null, inScene = false;
    function build() {   // sized in camera units so it always fills its place on the screen
      rect = place(); root.clear();
      var u = 2 * D * Math.tan(cam.fov * Math.PI / 360) / innerHeight, w = rect.w * u, h = rect.h * u, b = 24 * u * innerHeight / 1080, z = b * .9;
      if (!mat) mat = new T.MeshBasicMaterial({ toneMapped: false, fog: false });
      face = new T.Mesh(new T.PlaneGeometry(w, h), mat); face.userData = { w: w, h: h };
      var wm = [0xb4713f, 0x9a5c30].map(function (c) { return new T.MeshStandardMaterial({ color: c, roughness: .75 }); });
      function bar(x, y, bw, bh, m, dz) { var o = new T.Mesh(new T.BoxGeometry(bw, bh, z), wm[m]); o.position.set(x, y, (dz || 0) - z * .25); root.add(o); }
      bar(0, 0, w + b, h + b, 1, -z * .5);
      bar(0, h / 2 + b / 2, w + b * 2.6, b, 0); bar(0, -h / 2 - b / 2, w + b * 2.6, b, 0);
      bar(-w / 2 - b / 2, 0, b, h, 0, -.002); bar(w / 2 + b / 2, 0, b, h, 0, -.002);
      [-.34, .34].forEach(function (s) { bar(w * s, -h / 2 - b * 6, b * 1.5, b * 12, 1, -z * .8); });
      root.add(face); root.updateMatrixWorld(true);
    }
    function stand() {   // keep it at its place whatever the camera does
      var k = 1 - mix, u = 2 * D * Math.tan(cam.fov * Math.PI / 360) / innerHeight, e = cam.projectionMatrix.elements;
      var nx = (rect.x + rect.w / 2) / innerWidth * 2 - 1, ny = 1 - (rect.y + rect.h / 2) / innerHeight * 2;
      root.position.set((nx + e[8]) * D / e[0] - k * innerWidth * .7 * u, (ny + e[9]) * D / e[5], -D);
      root.rotation.set(0, .02, 0);
      root.visible = inScene && mix > .02;
    }
    function shift() {   // move the picture, not the camera, so the island stands beside the board
      var w = innerWidth, h = innerHeight, sf = Q.stageFrac();
      if (sf) { cam.setViewOffset(w, h, Math.round(w * sf), 0, w, h); return; }   // a page is open beside the island
      if (mix < .001) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); return; }
      var r = place(), sx = tall() ? 0 : (r.x + r.w + 30) / 2 / w + .018, sy = tall() ? .30 : -.13;
      cam.setViewOffset(w, h, -w * sx * mix, h * sy * mix, w, h);
    }
    scene().add(cam); cam.add(root); build();
    function scene() { return Q.scene; }

    /* ---- the live page as a texture ---- */
    function upload() {
      var w = board.offsetWidth, h = board.offsetHeight, s = Math.min(1.5, Math.max(.5, rect.w * R.getPixelRatio() / w)), pw = Math.round(w * s), ph = Math.round(h * s);
      if (!glTex || pw !== texW || ph !== texH) {
        if (glTex) gl.deleteTexture(glTex);
        glTex = gl.createTexture(); texW = pw; texH = ph; gl.bindTexture(gl.TEXTURE_2D, glTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, pw, ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
        if (tex) R.properties.get(tex).__webglTexture = glTex;
      }
      gl.bindTexture(gl.TEXTURE_2D, glTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, board, { width: pw, height: ph });
      var err = gl.getError(); R.resetState(); if (err) throw new Error('GL ' + err);
      if (!tex) {
        tex = new T.Texture(); var pr = R.properties.get(tex); pr.__webglTexture = glTex; pr.__webglInit = true;
        tex.repeat.y = -1; tex.offset.y = 1; mat.map = tex; mat.needsUpdate = true;
      }
      uploads++;
    }
    function flat(why) { if (why) console.warn('[home island] board on top:', why); LIVE = inScene = false; canvas.onpaint = null; board.inert = false; layer.appendChild(board); size(); }
    function onpaint(e) {
      if (e.changedElements && e.changedElements.length) dirty = true;
      if (!dirty || board.parentNode !== canvas) return;
      var t = performance.now(); if (t - upAt < 45) { canvas.requestPaint(); return; }
      try { upload(); dirty = false; upAt = t; fails = 0; if (!inScene) inScene = true; }
      catch (err) { R.resetState(); if (++fails > 20) flat(err.message); else canvas.requestPaint(); }
    }
    var m4 = new T.Matrix4(), t4 = new T.Matrix4(), lastM = '';
    function aim() {   // tell the browser where the board is, so taps land on the right button
      var pw = face.userData.w, ph = face.userData.h, bw = board.offsetWidth, bh = board.offsetHeight, w = canvas.clientWidth, h = canvas.clientHeight;
      m4.set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 0, 0, 0, 0, 0, 1);
      m4.multiply(cam.projectionMatrix).multiply(t4.copy(cam.matrixWorld).invert()).multiply(face.matrixWorld).multiply(t4.set(pw / bw, 0, 0, -pw / 2, 0, -ph / bh, 0, ph / 2, 0, 0, 0, 0, 0, 0, 0, 1));
      var a = Array.from(m4.elements), k = a[15]; a = a.map(function (v) { return +(v / k).toFixed(7); }); a[10] = 1;
      var key = a.join(); if (key === lastM) return; lastM = key; canvas.updateElementGeometry(board, { canvasTransform: new DOMMatrix(a) });
    }
    function enter() {   // hand the page to the scene (wide screens, new Chrome)
      if (!LIVE || tall() || q.get('poster')) return;
      board.style.transform = ''; canvas.appendChild(board); canvas.onpaint = onpaint; dirty = true; lastM = ''; canvas.requestPaint();
    }
    addEventListener('resize', function () {
      build(); lastM = '';
      if (tall() || !LIVE) { inScene = false; if (board.parentNode !== layer) layer.appendChild(board); size(); }
      else if (state3d === '3d') { if (board.parentNode !== canvas) enter(); else { board.style.transform = ''; dirty = true; canvas.requestPaint(); } }
    });

    /* ---- prepare materials and pictures in small steps, so the board never freezes ---- */
    var draw = R.render, ready = false; R.render = function () { if (ready) draw.apply(R, arguments); };
    function prepare() {
      var maps = [], seen = new Set();
      Q.scene.traverse(function (o) { [].concat(o.material || []).forEach(function (m) { for (var k in m) { var x = m[k]; if (x && x.isTexture && x.image && !x.isRenderTargetTexture && x !== tex && !seen.has(x)) { seen.add(x); maps.push(x); } } }); });
      try { R.compile(Q.scene, cam); } catch (e) { /* the first frame prepares the rest */ }
      var until = performance.now() + 4000;   // (three's own compileAsync can stop for ever when a material changes while it waits)
      (function step() {
        if (performance.now() < until && R.info.programs.some(function (p) { return p.isReady && !p.isReady(); })) { requestAnimationFrame(step); return; }
        var t = performance.now(); while (maps.length && performance.now() - t < 7) { try { R.initTexture(maps.pop()); } catch (e) { /* drawn later */ } }
        if (maps.length) requestAnimationFrame(step); else ready = true;
      })();
    }
    var warm = 0;   // two empty frames first: some lamps switch on there, and every lamp changes the materials

    /* ---- show the 3D island only when it runs smoothly ---- */
    var n = 0, t0 = 0, began = performance.now();
    K.onFrame(function () {
      shift(); stand(); cam.updateMatrixWorld();
      if (board.parentNode === canvas) aim();
      var t = performance.now(); if (state3d === 'picture') return; if (!ready) { if (++warm === 3) prepare(); return; }
      document.body.classList.toggle('hi-away', mix < .5 && board.parentNode === layer);
      board.inert = mix < .5;
      if (state3d === 'loading') {
        if (++n === 4) { t0 = t; }   // the first frames prepare the materials
        if (n >= 24 || (n > 6 && t - t0 > 2500)) {
          var ms = (t - t0) / (n - 4);
          if (ms < 70 || q.get('poster')) { state3d = '3d'; document.body.classList.add('hi-3d'); setTimeout(function () { if (state3d === '3d') enter(); $('hi-poster').style.display = 'none'; }, 760); }
          else if (t - began > 6000) { $('hi-poster').style.display = ''; still(Math.round(ms) + ' ms a frame'); }
          else { n = 3; }
        }
      }
    });
    Object.assign(window.__homeIsland, { fly: Q.flyToPreset, dbg: function () { return { live: LIVE, inScene: inScene, uploads: uploads, fails: fails, mix: mix, readyMs: Math.round(began), tex: [texW, texH] }; } });
  }

  /* ---------------- colours and light ---------------- */
  function look(Q, K, T) {
    var S = Q.scene, HOR = new T.Color(0xcdeefc);
    S.traverse(function (o) {
      if (!o.isMesh) return; var m = o.material, g = o.geometry, p = g && g.parameters || {};
      if (m && m.uniforms && m.uniforms.uTop) {   // sky: deep to pale, and exactly the colour of the far sea where they meet
        m.uniforms.uTop.value.set(0x4aa8ee); m.uniforms.uMid.value.set(0x92d6fa); m.uniforms.uBot.value.copy(HOR);
        m.fragmentShader = m.fragmentShader.replace(/vec3 c = h > 0\.08[^;]*;/, 'vec3 c = mix(uBot, uMid, smoothstep(0.0, 0.07, h)); c = mix(c, uTop, smoothstep(0.03, 0.26, h));').replace('pow(sd, 5.0) * 0.42', 'pow(sd, 5.0) * 0.30 * smoothstep(0.0, 0.08, h)');
        m.needsUpdate = true;
      }
      if (o.isInstancedMesh && g.type === 'DodecahedronGeometry' && Math.abs(p.radius - .42) < .01) o.visible = false;   // white pebbles that looked like litter on the grass
    });
    var fill = new T.DirectionalLight(0xfff0dc, .55); fill.position.set(-20, 40, 70); S.add(fill);   // the sides we look at were too dark
    var done = [];
    S.children.forEach(function (o) {   // grass: a softer meadow green
      if (!o.isMesh || !o.geometry || o.geometry.type !== 'ExtrudeGeometry') return;
      [].concat(o.material).forEach(function (m) { if (m && m.map && m.vertexColors && done.indexOf(m) < 0) { done.push(m); m.color.multiply(new T.Color().setRGB(1.0, .90, .92)); } });
    });
    var sea = Q.seaMesh.material, f = sea.fragmentShader, c = function (x) { return x.toFixed(4); };
    [ // calmer blues, sand under the shallow water, no white slab round the island, no dull band at the horizon
      ['lin(0.24, 0.88, 0.84), lin(0.46, 0.94, 0.84)', 'lin(0.36, 0.86, 0.82), lin(0.80, 0.93, 0.80)'],
      ['lin(0.11, 0.74, 0.86)', 'lin(0.20, 0.76, 0.84)'], ['lin(0.07, 0.56, 0.82)', 'lin(0.13, 0.62, 0.82)'], ['lin(0.05, 0.41, 0.72)', 'lin(0.12, 0.52, 0.78)'],
      ['float foam1 = (', 'float foam1 = smoothstep(-0.95, -0.05, dW) * ('],
      ['if (dist < 118.0 && st < 0.85)', 'if (dist < 60.0 && st < 0.85)'],
      ['gl_FragColor = vec4(c, 1.0);', 'float away = smoothstep(70.0, 520.0, distance(vW, cameraPosition.xz) - 60.0); c = mix(c, vec3(' + c(HOR.r) + ',' + c(HOR.g) + ',' + c(HOR.b) + '), pow(away, 0.7) * (1.0 - st * 0.6)); gl_FragColor = vec4(c, 1.0);'],
      ['clamp(max(radHaze * 0.78, northHaze * 0.85), 0.0, 1.0)', '0.0 * radHaze * northHaze']
    ].forEach(function (r) { if (f.indexOf(r[0]) < 0) console.warn('[home island] sea text not found:', r[0]); f = f.replace(r[0], r[1]); });
    sea.fragmentShader = f; sea.needsUpdate = true;
    // clouds: up in the sky, not in front of the sea
    S.children.forEach(function (o) {
      if (o.isGroup && o.children.length === 4 && o.children.every(function (x) { return x.isMesh && x.geometry.type === 'SphereGeometry'; })) o.children.forEach(function (x) { x.position.y += 15; x.material.emissiveIntensity = .6; });
    });
  }
  window.__homeIsland = { info: function () { return Object.assign({ state: state3d, from: from, shown: shown && [shown.name, shown.t, shown.title, lessonUrl(shown), printUrl(shown)], text: board.textContent }, window.__homeIsland.dbg ? window.__homeIsland.dbg() : {}); } };
})();
