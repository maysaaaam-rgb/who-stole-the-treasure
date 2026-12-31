/**
 * LUNA'S MIND: what she remembers and what she knows, sent with every question so she answers like a real assistant.
 *  - memory: the last few minutes of talk in this tab. It goes with the teacher from page to page and then fades.
 *  - knowledge: the class, today's lessons, the lesson on the screen and its words.
 *  - privacy: a pupil's name is changed to "a pupil" before anything is sent to Google.
 */
(function (root) {
  'use strict';
  var KEY = 'luna.talk.v1', DAY = 'luna.day.v1', KEEP_MS = 20 * 60 * 1000, MAX_TURNS = 10;
  var UNITS = {
    3: 'Grade 3, level A1. Units so far: Ancient Egypt and long ago (harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule); It Keeps Changing (weather, climate, ice, enemy, gasoline, electric, solar, clean, noisy)',
    4: 'Grade 4, level A1+. Units so far: Wonderland, nature and music (forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef); sounds and noise; money (bill, coin, cost)'
  };
  var talk = [];

  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) : s; }

  /* ---- memory ---- */
  function load() {
    try { talk = JSON.parse(root.sessionStorage.getItem(KEY)) || talk; } catch (e) {}
    if (!Array.isArray(talk)) talk = [];
    var now = Date.now();
    talk = talk.filter(function (t) { return t && t.text && now - t.at < KEEP_MS; }).slice(-MAX_TURNS);
    return talk;
  }
  function remember(who, text) {
    text = clip(hideNames(text), 400);
    if (!text) return;
    load();
    talk.push({ who: who === 'luna' ? 'luna' : 'teacher', text: text, at: Date.now() });
    talk = talk.slice(-MAX_TURNS);
    try { root.sessionStorage.setItem(KEY, JSON.stringify(talk)); } catch (e) {}
  }
  function history() { return load().map(function (t) { return { who: t.who, text: t.text }; }); }
  function forget() { talk = []; try { root.sessionStorage.removeItem(KEY); } catch (e) {} }

  /* ---- names never leave the classroom ---- */
  var names = null, namesAt = 0;
  function pupilNames() {
    if (names && Date.now() - namesAt < 60000) return names;
    var list = [], out = {};
    try { list = ((root.schoolStore || root.SchoolStore).state.students) || []; } catch (e) {}
    if (!list.length) { try { list = JSON.parse(root.localStorage.getItem('adventure_students')) || []; } catch (e) {} }
    (Array.isArray(list) ? list : []).forEach(function (p) {
      [p.firstName, p.lastName, p.name].join(' ').split(/[^\p{L}]+/u).forEach(function (n) {
        if (n.length > 1 && !/^(?:pupil|student)$/i.test(n)) { out[n.toLocaleLowerCase('tr')] = 1; out[n.toLowerCase()] = 1; }
      });
    });
    names = out; namesAt = Date.now();
    return names;
  }
  function hideNames(text) {
    var all = pupilNames();
    return String(text == null ? '' : text).replace(/\p{L}+/gu, function (w) {
      return Object.prototype.hasOwnProperty.call(all, w.toLocaleLowerCase('tr')) || Object.prototype.hasOwnProperty.call(all, w.toLowerCase()) ? 'a pupil' : w;
    }).replace(/a pupil(?:\s+a pupil)+/g, 'a pupil');
  }

  /* ---- knowledge ---- */
  /** The platform tells her the day's lessons; every other page can read them. */
  function setDay(day, lines) {
    try { root.localStorage.setItem(DAY, JSON.stringify({ day: day, lines: (lines || []).slice(0, 10).map(function (l) { return clip(l, 80); }) })); } catch (e) {}
  }
  function localDay() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayText() {
    try { var d = JSON.parse(root.localStorage.getItem(DAY)); return d && d.day === localDay() ? d.lines.join('; ') : ''; } catch (e) { return ''; }
  }
  /** Only lesson pages: the words of the lesson itself. Pages with pupils on them are never read. */
  function lessonText() {
    var L = root.LESSON, out = [];
    if (L && L.title) {
      out.push('Lesson on the screen: ' + L.title + (L.names ? ' (' + Object.keys(L.names).map(function (k) { return L.names[k]; }).join(', ') + ')' : ''));
      if (L.scenes) out.push('Its story: ' + Object.keys(L.scenes).map(function (k) { return L.scenes[k].text || ''; }).filter(Boolean).join(' '));
      var now = root.document && root.document.querySelector('#stage h1, #stage .do');
      if (now) out.push('Children see now: ' + clip(now.textContent, 140));
    } else if (root.document && /-lessons\/|\/studio\/|\/season2\//.test((root.location && root.location.pathname) || '')) {
      out.push('Lesson page: ' + clip(root.document.title, 100));
    }
    return clip(out.join('. '), 900);
  }
  function knowledge(live) {
    var m = /([34])/.exec(String((live && live.activeClass) || '')) || /^g([34])/.exec((root.LESSON && root.LESSON.id) || ''), d = new Date();
    var parts = ['Now: ' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + d.toTimeString().slice(0, 5)];
    var day = dayText(), les = lessonText();
    if (day) parts.push('Lessons today: ' + day);
    if (m) parts.push(UNITS[m[1]]);
    if (les) parts.push(les);
    return hideNames(parts.join('\n'));
  }

  /* ---- is it a real question, or a quick order the board can do at once? ---- */
  function isTalk(text) {
    var s = String(text || '').trim().toLowerCase().replace(/^(?:hey |hi |ok |okay )?luna[,!. ]*/, '');
    if (!s) return false;
    if (/\b(turn|last (?:time|lesson|class))\b|\b(?:on|read|look at) the board\??$/.test(s) && !/^(?:put|write)/.test(s)) return false;                     // she keeps these on this computer
    if (/^(?:what|why|how|when|where|who|which|is|are|do|does|did|should|tell|explain|help|give me|i need|i want|i have|we (?:need|have)|think|plan|suggest|any |another|again|more|easier|harder|shorter|longer|and |but |no[, ]|yes[, ])/.test(s)) return true;
    if (/^(?:can|could|would) (?:you|we|i|a|the)\b/.test(s)) return !/^(?:can|could|would) you (?:please )?(?:write|draw|set|start|stop|open|pick|dance|spin|bow|clear|remove|switch)\b/.test(s);
    if (/^(?:make|change|write|say|do) (?:it|that|this|them|one|another)\b/.test(s)) return true; // "make it easier" needs her memory
    return /\?$/.test(s) || s.split(/\s+/).length > 14;
  }

  root.EAALunaMind = { remember: remember, history: history, forget: forget, hideNames: hideNames, setDay: setDay, knowledge: knowledge, isTalk: isTalk };
})(window);
