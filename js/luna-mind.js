/**
 * LUNA'S MIND & CANONICAL TOOL CONTRACT:
 *  - tool contract: single source of truth for all 21 safe classroom tools, 12 live voice tools,
 *    argument normalization (`tool` -> `tool_name` for `open_tool`), and `clear_board` confirmation safety.
 *  - memory: the last few minutes of talk in this tab. It goes with the teacher from page to page and then fades.
 *  - knowledge: the class, today's lessons, the lesson on the screen, and redacted class notes whisper.
 *  - privacy: a pupil's name is changed to "a pupil" before anything is sent to Google.
 */
(function (root) {
  'use strict';
  var KEY = 'luna.talk.v1', DAY = 'luna.day.v1', NOTES_KEY = 'eaa_partner_notes_v1';
  var KEEP_MS = 20 * 60 * 1000, MAX_TURNS = 10;

  var SAFE_TOOLS = Object.freeze([
    'open_view',
    'switch_class',
    'write_board',
    'draw_board',
    'open_tool',
    'remove_item',
    'perform_move',
    'toggle_live_voice',
    'set_timer',
    'pick_pupil',
    'high_five',
    'look_board',
    'celebrate_team',
    'quiet_check',
    'fast_finisher',
    'exit_wrap',
    'focus_mode',
    'restless_reset',
    'stuck_sentence',
    'comeback_boost',
    'class_memory'
  ]);

  var LIVE_TOOL_NAMES = Object.freeze([
    'perform_move', 'write_board', 'draw_board', 'remove_item', 'open_tool',
    'open_view', 'switch_class', 'set_timer', 'pick_pupil', 'high_five',
    'celebrate_team', 'quiet_check'
  ]);

  var UNITS = {
    3: 'Grade 3, level A1. Units so far: Ancient Egypt and long ago (harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule); It Keeps Changing (weather, climate, ice, enemy, gasoline, electric, solar, clean, noisy)',
    4: 'Grade 4, level A1+. Units so far: Wonderland, nature and music (forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef); sounds and noise; money (bill, coin, cost)'
  };
  var UNIT_CONTEXT = {
    '3A': 'Grade 3A (age 8-9, CEFR A1, Ancient Egypt / Global Readings 2: harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule)',
    '3B': 'Grade 3B (age 8-9, CEFR A1, Ancient Egypt / Global Readings 2: harvest, feast, barter, trade, market, coins, museum, pyramid, time capsule)',
    '4A': 'Grade 4A (age 9-10, CEFR A1+/A2, Wonderland / Global Readings 3: forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef)',
    '4B': 'Grade 4B (age 9-10, CEFR A1+/A2, Wonderland / Global Readings 3: forest, hibernate, survive, protect, arctic, melody, rhythm, orchestra, chef)'
  };
  var talk = [];

  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) : s; }

  /* ---- canonical tool contract ---- */
  function isSafeTool(tool) {
    var t = String(tool || '').trim().toLowerCase();
    return !!t && SAFE_TOOLS.indexOf(t) >= 0;
  }

  function normalizeAction(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var tool = String(raw.tool || '').trim().toLowerCase();
    if (!isSafeTool(tool)) return null;
    var base = Object.assign({}, raw);
    delete base.tool;
    delete base.args;
    var args = (raw.args && typeof raw.args === 'object') ? Object.assign({}, base, raw.args) : base;
    if (tool === 'open_tool') {
      var tk = args.tool_name || args.target || args.subtool || (typeof args.tool === 'string' && args.tool !== 'open_tool' ? args.tool : '');
      if (tk) args.tool_name = String(tk).trim().toLowerCase();
      delete args.tool;
      delete args.target;
      delete args.subtool;
    } else if (tool === 'remove_item' && String(args.target || '').toLowerCase() === 'clear_board') {
      args.target = 'clear_board';
      args.needsConfirm = true;
    }
    return { tool: tool, args: args };
  }

  function normalizeActions(list) {
    if (!Array.isArray(list) || !list.length) return [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var n = normalizeAction(list[i]);
      if (n) out.push(n);
    }
    return out;
  }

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

  /* ---- shared redacted class notes whisper ---- */
  function readNotesWhisper(classId) {
    try {
      var raw = JSON.parse((root.localStorage && root.localStorage.getItem(NOTES_KEY)) || 'null');
      if (!raw || typeof raw !== 'object') return null;
      var cid = String(classId || '').trim().toUpperCase();
      var keys = Object.keys(raw);
      var key = cid && raw[cid] ? cid : keys.find(function (k) { return k.toUpperCase() === cid; });
      if (!key && !cid && keys.length) key = keys[0];
      var list = key && Array.isArray(raw[key]) ? raw[key] : [];
      if (!list.length) return null;
      var note = list[0] || {};
      var words = Array.isArray(note.reviewNext) ? note.reviewNext.slice(0, 2) : [];
      var snippet = words.length ? ("'" + words.join("' & '") + "'") : '';
      return {
        classId: key,
        summary: note.summary ? hideNames(String(note.summary)) : '',
        text: snippet ? ('Last lesson ' + key + ' practiced ' + snippet + ' — quick 1-min warm-up?') : '',
        warmupPrompt: note.nextWarmup ? hideNames(String(note.nextWarmup)) : (snippet ? ('Quick 1-minute warm-up with ' + snippet + '!') : ''),
        reviewNext: words,
        reviewWords: words
      };
    } catch (e) { return null; }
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

  /* ---- turn routing: real question goes to AI, quick order stays instant ---- */
  function isTalk(text) {
    var s = String(text || '').trim().toLowerCase().replace(/^(?:hey |hi |ok |okay )?luna[,!. ]*/, '');
    if (!s) return false;
    if (/\b(turn|last (?:time|lesson|class))\b|\b(?:on|read|look at) the board\??$/.test(s) && !/^(?:put|write)/.test(s)) return false;                     // she keeps these on this computer
    if (/^(?:what|why|how|when|where|who|which|is|are|do|does|did|should|tell|explain|help|give me|i need|i want|i have|we (?:need|have)|think|plan|suggest|any |another|again|more|easier|harder|shorter|longer|and |but |no[, ]|yes[, ])/.test(s)) return true;
    if (/^(?:can|could|would) (?:you|we|i|a|the)\b/.test(s)) return !/^(?:can|could|would) you (?:please )?(?:write|draw|set|start|stop|open|pick|dance|spin|bow|clear|remove|switch)\b/.test(s);
    if (/^(?:make|change|write|say|do) (?:it|that|this|them|one|another)\b/.test(s)) return true; // "make it easier" needs her memory
    return /\?$/.test(s) || s.split(/\s+/).length > 14;
  }

  function routeTurn(text) {
    var clean = String(text || '').trim();
    if (!clean) return { kind: 'empty', text: '' };
    return { kind: isTalk(clean) ? 'talk' : 'local', text: clean };
  }

  root.EAALunaMind = {
    SAFE_TOOLS: SAFE_TOOLS,
    LIVE_TOOL_NAMES: LIVE_TOOL_NAMES,
    UNIT_CONTEXT: UNIT_CONTEXT,
    isSafeTool: isSafeTool,
    normalizeAction: normalizeAction,
    normalizeActions: normalizeActions,
    readNotesWhisper: readNotesWhisper,
    routeTurn: routeTurn,
    remember: remember,
    history: history,
    forget: forget,
    hideNames: hideNames,
    setDay: setDay,
    knowledge: knowledge,
    isTalk: isTalk
  };
})(window);
