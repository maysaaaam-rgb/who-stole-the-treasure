/* ============================================================================
   LANTERN SLINGSHOT — THE MATCH
   Every turn:  banner -> question -> say it together -> shoot -> result
   Every team gets the same number of turns. The match ends after the last
   round, or at the end of the round in which a team clears its tower.
   ============================================================================ */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var Say = window.SlingSay, Audio2 = window.SlingAudio;
  var STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.8 1.2 6.9L12 17.8 5.8 21 7 14.1 2 9.3l6.9-1z"/></svg>';
  var IMP = '<img class="imp" src="art/imp_idle.webp" alt="">';
  var TEAMS = [
    { name: 'Pink',   color: '#FF5FA2', ink: '#A3195A', img: 'art/team_pink.webp' },
    { name: 'Blue',   color: '#4F9DFF', ink: '#1B57A8', img: 'art/team_blue.webp' },
    { name: 'Yellow', color: '#FFB320', ink: '#7E5200', img: 'art/team_yellow.webp' },
    { name: 'Green',  color: '#2FC58A', ink: '#0F6B47', img: 'art/team_green.webp' }
  ];
  var POWERS = [
    { name: 'Fire Dash', icon: '<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4 .3 1.500 1 2.200 1.700 2.500C10.500 8.500 10.500 5.500 12 3z"/>' },
    { name: 'Three Shots', icon: '<circle cx="6" cy="12" r="3"/><circle cx="16" cy="5.500" r="3"/><circle cx="16" cy="18.500" r="3"/>' },
    { name: 'Bomb', icon: '<circle cx="10.500" cy="14" r="6.500"/><path d="M15 9l2.500-2.500M17.500 6.500c1-2 3-1 3-3"/>' },
    { name: 'Big Slam', icon: '<path d="M12 3v11M6.500 9.500 12 15l5.500-5.500M4 20.500h16"/>' }
  ];
  // Every tower has its own small extra goal.
  var GOALS = [
    { text: 'Open the treasure!', star: '+1' },
    { text: 'Break 3 glass blocks!', star: '+1' },
    { text: 'Get the big king!', star: '+3' },
    { text: 'Hit a red barrel!', star: '+1' },
    { text: 'Get the big king!', star: '+3' }
  ];
  var ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16M3 16h9a3 3 0 1 1-3 3M16 9l3 3-3 3"/></svg>';
  var EASY = { 's2-g3-winter-market': 's2-g3-winter-easy', 's2-g4-winter-mystery': 's2-g4-winter-easy' };
  var TOWERS = ['Wood Fort', 'Glass House', 'Windy Towers', 'Bomb Fort', 'King’s Castle'];

  var opt = { teams: 4, rounds: 4, squad: 'monsters', mode: 'english', tower: 0, set: '' };
  var m = null;          // the match being played
  var phase = 'lobby';   // lobby | banner | question | say | aim | fly | result | podium
  var paused = false;

  /* ---- One clock for all waiting. It stops on pause and is wiped when a match ends. ---- */
  var waits = [];
  var lastTick = performance.now();
  setInterval(function () {
    var now = performance.now(), gone = Math.min(400, now - lastTick);   // real time, so a slow computer does not wait longer
    lastTick = now;
    if (paused) return;
    waits.slice().forEach(function (w) {
      w.t -= gone;
      if (w.t <= 0 && waits.indexOf(w) >= 0) { waits.splice(waits.indexOf(w), 1); w.fn(); }
    });
  }, 50);
  function later(ms, fn) { waits.push({ t: ms, fn: fn }); }
  function clearWaits() { waits = []; }

  // A resting palm or a double tap must not press two things in a row.
  var lastPress = 0;
  function pressOk(gap) {
    var now = performance.now();
    if (now - lastPress < (gap || 280)) return false;
    lastPress = now;
    return true;
  }
  function onPress(id, fn) {
    $(id).addEventListener('click', function () { if (pressOk()) { this.blur(); fn(); } });
  }

  var engine = window.createSlingshotEngine($('game-canvas'), {
    onStar: function (kind) {
      if (!m || phase === 'podium') return;
      m.stars[m.turn] += kind === 'king' ? 3 : 1;
      if (kind === 'chest') m.extra = 'Treasure!';
      if (kind === 'king') m.extra = 'You got the king!';
      drawTeams();
    },
    onBreak: function (mat) {
      if (!m || phase !== 'fly' || m.goalDone) return;
      var lv = engine.getLevel();
      if (mat === 'glass') m.glass++;
      if ((lv === 1 && m.glass >= 3) || (lv === 3 && mat === 'tnt')) {
        m.goalDone = true; m.stars[m.turn]++; m.extra = lv === 1 ? 'Glass smash!' : 'Boom!'; drawTeams();
      }
    },
    onRaceUpdate: function () { if (m) drawTeams(); },
    onLaunch: function () {
      if (phase !== 'aim') return;
      phase = 'fly';
      $('powers').innerHTML = '';
      if (m.power) { hint('Tap for ' + POWERS[engine.getActiveRoleIdx()].name + '!'); $('shoot-bar').classList.add('tap'); }
      else $('shoot-bar').classList.remove('open');
    },
    onPower: function () { $('shoot-bar').classList.remove('open', 'tap'); },
    onTurnEnd: function (r) { if (phase === 'fly') showResult(r); }
  });

  function hint(t) { $('shoot-hint').textContent = t; $('shoot-hint').hidden = !t; }
  function open(id, on) {
    $(id).classList.toggle('open', on);
    $(id).setAttribute('aria-hidden', on ? 'false' : 'true');
  }
  function toast(t) {
    var e = $('toast'); e.textContent = t; e.classList.add('open');
    clearTimeout(e.tid); e.tid = setTimeout(function () { e.classList.remove('open'); }, 3200);
  }
  function impsWord(n) { return n + (n === 1 ? ' imp' : ' imps'); }

  // The picture always shows the player that is really in the slingshot.
  function face(i) { return 'art/' + (opt.squad === 'monsters' ? 'team' : opt.squad) + '_' + ['pink', 'blue', 'yellow', 'green'][i] + '.webp'; }

  /* ---- START SCREEN ---- */
  function allSets() { return (window.GM && Array.isArray(window.GM.sets)) ? window.GM.sets : []; }
  function gradeOf(id) { var s = allSets().find(function (x) { return x.id === id; }); return s && Number(s.grade) === 4 ? 4 : 3; }
  function fillSets() {
    var sets = allSets().filter(function (s) { return (s.items || s.questions || []).length; });
    var want = new URLSearchParams(location.search).get('set');
    $('set-select').innerHTML = [3, 4].map(function (g) {
      var list = sets.filter(function (s) { return Number(s.grade) === g; });
      list.sort(function (a, b) { return (/^s2-/.test(b.id) ? 1 : 0) - (/^s2-/.test(a.id) ? 1 : 0); });
      return '<optgroup label="Grade ' + g + '">' + list.map(function (s) {
        return '<option value="' + esc(s.id) + '">' + esc(s.title || s.id) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    var first = sets.some(function (s) { return s.id === want; }) ? want : 's2-g3-winter-market';
    first = EASY[first] || first;   // the HARD winter lists stay in the menu, the easy ones come first
    $('set-select').value = first;
    opt.set = $('set-select').value;
  }
  function drawLobby() {
    $('towers').innerHTML = window.SLING_LEVELS.map(function (lv, i) {
      return '<button class="tower' + (i === opt.tower ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === opt.tower) + '">' +
        '<img class="view" src="art/tower' + (i + 1) + '.webp" alt=""><span><b>' + TOWERS[i] + '</b><i>' + IMP + lv.imps.length + '</i></span></button>';
    }).join('');
    document.querySelectorAll('.seg').forEach(function (s) {
      var k = s.getAttribute('data-key');
      s.querySelectorAll('button').forEach(function (b) {
        var on = b.getAttribute('data-v') === String(opt[k]);
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      });
    });
    $('set-select').disabled = opt.mode === 'free';
    $('crew').innerHTML = TEAMS.slice(0, opt.teams).map(function (t, i) { return '<img src="' + face(i) + '" alt="' + t.name + ' team" style="--c:' + t.color + '">'; }).join('');
  }
  $('towers').addEventListener('click', function (e) {
    var b = e.target.closest('.tower'); if (!b) return;
    opt.tower = Number(b.getAttribute('data-i')); drawLobby(); Audio2.tap(); engine.loadLevel(opt.tower, 0);
  });
  document.querySelectorAll('.seg').forEach(function (s) {
    s.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = s.getAttribute('data-key'), v = b.getAttribute('data-v');
      opt[k] = (k === 'teams' || k === 'rounds') ? Number(v) : v;
      if (k === 'squad') engine.setSquad(v);
      drawLobby(); Audio2.tap();
    });
  });
  $('set-select').addEventListener('change', function () { opt.set = this.value; });

  /* ---- MATCH ---- */
  function setPhaseClass(p) { document.body.className = 'phase-' + p; }
  function hideAll() {
    ['sheet-question', 'sheet-pause', 'podium', 'banner'].forEach(function (id) { open(id, false); });
    $('shoot-bar').classList.remove('open', 'tap');
  }
  function startMatch() {
    clearWaits(); hideAll(); setPause(false); Audio2.hush();
    var set = allSets().find(function (s) { return s.id === opt.set; }) || allSets()[0] || {};
    m = {
      teams: opt.teams, rounds: opt.rounds, round: 1, turn: 0, stars: [0, 0, 0, 0], towers: [0, 0, 0, 0], miss: [false, false, false, false], back: [],
      english: opt.mode === 'english', deck: [], source: (set.items || set.questions || []).slice(),
      missed: [], power: false, id: window.EAAGameHost ? EAAGameHost.createRunId('slingshot2d', 'tower' + (opt.tower + 1), 1) : String(Date.now())
    };
    if (!m.source.length) m.english = false;
    m.talk = shuffle(Say.TALK[gradeOf(opt.set)]);
    engine.setPodiumMode(false);
    engine.setSquad(opt.squad);
    engine.setCanAim(false);
    engine.loadLevel(opt.tower, 0);
    $('btn-xp').disabled = false; $('btn-xp').textContent = 'Give class 15 XP';
    setPhaseClass('play');
    startTurn();
  }

  function drawTeams() {
    if (!m) return;
    var race = engine.getRaceSummary();
    $('teams').innerHTML = TEAMS.slice(0, m.teams).map(function (t, i) {
      var left = race[i] ? race[i].alive : 0;
      return '<div class="team' + (i === m.turn ? ' on' : '') + '" style="--c:' + t.color + ';--ink:' + t.ink + '">' +
        '<img src="' + face(i) + '" alt=""><b>' + t.name + '</b>' +
        '<span class="n" aria-label="' + m.stars[i] + ' stars">' + STAR + m.stars[i] + '</span>' +
        '<span class="n left" aria-label="' + impsWord(left) + ' left">' + IMP + left + '</span></div>';
    }).join('');
    $('round-pill').textContent = m.round === m.rounds ? (m.english ? 'Talk round' : 'Last round') : 'Round ' + m.round + ' of ' + m.rounds;
  }

  function banner(big, small, ms, then) {
    var t = TEAMS[m.turn];
    $('banner').style.setProperty('--c', t.color); $('banner').style.setProperty('--ink', t.ink);
    $('banner-img').src = face(m.turn);
    $('banner-big').textContent = big; $('banner-small').textContent = small || '';
    open('banner', true);
    later(ms, function () { open('banner', false); then(); });
  }

  function startTurn() {
    phase = 'banner';
    var t = TEAMS[m.turn];
    engine.switchTeamWorld(m.turn);
    engine.setCanAim(false); engine.setPowerReady(false);
    engine.setWaiting([1, 2, 3].map(function (k) { return (m.turn + k) % 4; }).filter(function (i) { return i < m.teams; }));
    document.body.style.setProperty('--team', t.color); document.body.style.setProperty('--team-ink', t.ink);
    drawTeams();
    m.power = false; m.extra = ''; m.glass = 0; m.goalDone = false; m.cheer = [];
    var goal = GOALS[engine.getLevel()];
    var left = engine.getAliveImps();
    Audio2.say(t.name + ' team! Your turn.');
    banner(t.name + ' team!', impsWord(left) + ' left. ' + goal.text + ' ' + goal.star + ' ★', 2300, !m.english ? function () { aim(true); } : m.round === m.rounds ? talkCard : askQuestion);
  }

  /* ---- QUESTION ---- */
  function nextQuestion() {
    // A missed question comes back after two other turns, for a second chance.
    m.back.forEach(function (b) { b.wait--; });
    if (m.back.length && m.back[0].wait <= 0) return m.back.shift().q;
    if (!m.deck.length) {
      m.deck = shuffle(m.source);
      if (m.q && m.deck[m.deck.length - 1] === m.q && m.deck.length > 1) m.deck.unshift(m.deck.pop());
    }
    return m.deck.pop();
  }
  function askQuestion() {
    phase = 'question';
    var t = TEAMS[m.turn], q = m.q = nextQuestion();
    m.firstTry = true; m.locked = false; m.own = false;
    m.line = Say.sayLine(q);
    var right = String(q.a != null ? q.a : q.ans);
    var opts = [right].concat(Array.isArray(q.w) ? q.w : []).map(String).filter(function (o, i, a) { return o && a.indexOf(o) === i; });
    if (opts.length < 2) { sayIt(q.act); return; }   // "point and say" cards have no choices
    opts = shuffle(opts);
    $('q-team').textContent = t.name + ' team';
    var listening = typeof q.speak === 'string';
    $('q-pic').textContent = listening ? '' : (q.pic || ''); $('q-pic').hidden = listening || !q.pic;
    if (q.img && !listening) { $('q-pic').innerHTML = '<img src="../../' + esc(q.img) + '" alt="">'; $('q-pic').hidden = false; }
    $('q-card').classList.toggle('photo', !!q.img && !listening);
    $('q-prompt').textContent = listening ? 'Listen. Tap the right picture.' : Say.clean(q.q || q.prompt || q.question);
    $('q-prompt').classList.toggle('long', $('q-prompt').textContent.length > 70);
    var nums = opts.length > 3 ? '1, 2, 3 or 4' : opts.length === 3 ? '1, 2 or 3' : '1 or 2';
    // Calm class: everyone writes first. The answers open after 10 seconds, or when the teacher taps the line.
    var asked = q; m.writing = true;
    $('q-help').innerHTML = '<button type="button" class="q-ready">Everyone: write ' + nums + '. No talking. <u>Ready</u></button>';
    function fingers() {
      if (!m || m.q !== asked || !m.writing || phase !== 'question') return;
      if (paused) { later(1000, fingers); return; }
      m.writing = false; $('q-choices').classList.remove('locked');
      $('q-help').textContent = 'All teams: show ' + nums + ' fingers!';
    }
    $('q-help').firstChild.addEventListener('click', fingers); later(10000, fingers);
    var pics = opts.every(function (o) { return !Say.hasWords(o) && o.length < 9 && !/\d/.test(o); });
    var box = $('q-choices');
    box.className = 'q-choices locked n' + opts.length + (pics ? ' pics' : '');
    box.innerHTML = opts.map(function (o, i) {
      return '<button class="choice" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(pics ? o : (Say.clean(o) || o)) + '</span></button>';
    }).join('');
    box.querySelectorAll('.choice').forEach(function (b, i) {
      b.addEventListener('click', function () { if (pressOk()) { b.blur(); answer(b, opts[i] === right); } });
    });
    $('q-card').hidden = false; $('say-card').hidden = true;
    open('sheet-question', true);
    Audio2.say(Say.hearLine(q));
  }
  function answer(btn, good) {
    if (phase !== 'question' || m.locked || m.writing || paused || btn.disabled) return;
    if (!good) {
      if (m.firstTry) {
        m.firstTry = false;
        if (m.missed.indexOf(m.line) < 0) m.missed.push(m.line);
        m.back.push({ q: m.q, wait: 3 });
      }
      btn.disabled = true; btn.classList.add('no');
      Audio2.wrong();
      $('q-help').textContent = 'Good try! Look again.';
      return;
    }
    m.locked = true;
    if (m.firstTry && m.missed.indexOf(m.line) >= 0) m.missed.splice(m.missed.indexOf(m.line), 1);   // learned it
    btn.classList.add('yes');
    Audio2.hush(); Audio2.win();
    later(750, function () { sayIt('', true); });
  }

  /* ---- SAY IT TOGETHER ---- */
  function openSay(title, act) {
    phase = 'say';
    $('say-team').textContent = TEAMS[m.turn].name + ' team';
    $('say-title').textContent = title;
    $('say-act').textContent = act ? Say.clean(act) : ''; $('say-act').hidden = !act;
    $('q-card').hidden = true; $('say-card').hidden = false;
    $('say-ideas').hidden = !m.own; $('btn-because').hidden = !m.own; $('btn-say-listen').hidden = m.own;
    open('sheet-question', true);
  }
  function sayIt(act, others) {
    openSay(TEAMS[m.turn].name + ' team says it!', act);
    $('say-line').innerHTML = m.line.split(' ').map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' ');
    $('say-line').classList.toggle('long', m.line.length > 60);
    // The waiting teams answered with their fingers: the teacher taps the teams that were right.
    $('cheer').hidden = !others;
    $('cheer-teams').innerHTML = !others ? '' : TEAMS.slice(0, m.teams).map(function (t, i) {
      return i === m.turn ? '' : '<button class="cheer" data-i="' + i + '" aria-pressed="false" style="--c:' + t.color + '"><img src="' + face(i) + '" alt="">' + t.name + '<b>' + STAR + '+1</b></button>';
    }).join('');
    readAlong();
  }
  $('cheer-teams').addEventListener('click', function (e) {
    var b = e.target.closest('.cheer'); if (!b || phase !== 'say') return;
    var i = Number(b.getAttribute('data-i')); m.cheer[i] = !m.cheer[i];
    b.classList.toggle('on', m.cheer[i]); b.setAttribute('aria-pressed', m.cheer[i]); b.blur(); Audio2.tap();
  });

  // The voice reads the sentence. Then the words light up one by one, and the class says them.
  function readAlong() {
    var read = m.read = {}, words = $('say-line').children, i = 0;
    ready(false); $('say-title').textContent = 'Listen...';
    Array.prototype.forEach.call(words, function (w) { w.className = ''; });
    function live() { return m && m.read === read && phase === 'say'; }
    Audio2.say(m.line, function () {
      if (!live()) return;
      $('say-title').textContent = 'Only ' + TEAMS[m.turn].name + ' team: say it!';
      later(350, step);
    });
    function step() {
      if (!live()) return;
      if (i > 0) words[i - 1].className = 'said';
      if (i >= words.length) { ready(true); return; }
      words[i].className = 'now';
      later(230 + Math.min(12, words[i].textContent.length) * 42, step);
      i++;
    }
  }
  function ready(on) { m.ready = on; $('btn-said').disabled = !on; }

  /* ---- TALK ROUND: the team makes its own sentence ---- */
  function talkCard() {
    var c = m.talk.pop() || Say.TALK[3][0];
    m.own = true; m.firstTry = true; m.line = '';
    openSay('Make your own sentence!', '');
    m.read = {};
    $('cheer').hidden = true;
    $('say-act').hidden = false; $('say-act').textContent = c[0];
    $('say-line').textContent = c[1]; $('say-line').classList.toggle('long', c[1].length > 40);
    $('say-ideas').innerHTML = c[2].map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('');
    ready(true);
    Audio2.say(c[0]);
  }

  function said(stars) {
    if (phase !== 'say' || paused || !m.ready) return;
    Audio2.hush(); Audio2.cheer();
    open('sheet-question', false);
    if (m.firstTry) m.stars[m.turn] += stars || 1;
    m.cheer.forEach(function (on, i) { if (on) m.stars[i]++; });
    m.cheer = [];
    drawTeams();
    aim(m.firstTry);
  }

  /* ---- SHOOT ---- */
  function aim(withPower) {
    phase = 'aim'; m.power = withPower;
    engine.setAimHelp(m.miss[m.turn]);   // after a miss, the dots show the whole path
    engine.setPowerReady(withPower); engine.setCanAim(true);
    var wind = engine.getWind();
    $('wind').hidden = !wind; $('wind').innerHTML = wind ? ARROW + 'Wind' : ''; $('wind').classList.toggle('left', wind < 0);
    drawPowers();
    hint(withPower ? 'Power Shot! Pull back. Let go!' : 'Pull back. Let go!');
    $('shoot-bar').classList.remove('tap'); $('shoot-bar').classList.add('open');
    if (withPower && m.english) Audio2.say('Power shot!');
  }
  function drawPowers() {
    var on = engine.getActiveRoleIdx();
    $('powers').innerHTML = !m.power ? '' : POWERS.map(function (p, i) {
      return '<button class="power' + (i === on ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === on) + '"><svg class="ic" viewBox="0 0 24 24">' + p.icon + '</svg>' + p.name + '</button>';
    }).join('');
  }
  $('powers').addEventListener('click', function (e) {
    var b = e.target.closest('.power'); if (!b || phase !== 'aim') return;
    engine.setActiveRoleIdx(Number(b.getAttribute('data-i'))); drawPowers(); Audio2.tap();
  });

  function showResult(r) {
    phase = 'result';
    engine.setCanAim(false);
    $('shoot-bar').classList.remove('open', 'tap');
    var big, small = '';
    m.miss[m.turn] = r.hit === 0;
    if (r.left === 0) {
      m.stars[m.turn] += 2; m.towers[m.turn]++;
      big = 'Tower clear!'; small = '+2 stars. Next: ' + TOWERS[engine.nextTower()] + '!';
      Audio2.fanfare(); engine.cheer();
    }
    else if (r.hit > 0) { big = impsWord(r.hit) + (r.hit > 1 ? '! Wow!' : '!'); small = m.extra || r.left + ' to go'; Audio2.cheer(); engine.cheer(); }
    else if (m.extra) { big = m.extra; small = '+1 star'; Audio2.cheer(); }
    else { big = 'So close!'; small = m.round < m.rounds ? 'Next time you get more aim dots!' : 'Good try!'; }
    drawTeams();
    Audio2.say(big.replace(/^\d+ imps?.*/, 'Great shot!'));
    banner(big, small, 1900, nextTurn);
  }
  function nextTurn() {
    if (m.turn + 1 < m.teams) { m.turn++; startTurn(); return; }
    if (m.round >= m.rounds) { showPodium(); return; }
    m.round++; m.turn = 0; startTurn();
  }

  /* ---- WINNERS ---- */
  function showPodium() {
    clearWaits(); hideAll();
    phase = 'podium'; setPhaseClass('podium');
    engine.setCanAim(false);
    var list = TEAMS.slice(0, m.teams).map(function (t, i) { return { i: i, t: t, s: m.stars[i] }; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    list.forEach(function (x) { x.place = 1 + list.filter(function (y) { return y.s > x.s; }).length; });
    var top = list.filter(function (x) { return x.s === list[0].s; }).map(function (x) { return x.t.name; });
    var title = top.length === m.teams ? 'Everybody wins!' : top.length === 1 ? top[0] + ' team wins!'
      : top.slice(0, -1).join(', ') + ' and ' + top[top.length - 1] + ' win!';
    $('podium-title').textContent = title;
    $('standings').innerHTML = list.map(function (x) {
      return '<div class="stand' + (x.place === 1 ? ' first' : '') + '" style="--c:' + x.t.color + ';--ink:' + x.t.ink + '"><em>' + x.place + '</em>' +
        '<img src="' + face(x.i) + '" alt=""><b>' + x.t.name + '</b><span class="n">' + STAR + x.s + '</span></div>';
    }).join('');
    var miss = m.missed.slice(0, 3);
    $('practise').hidden = !miss.length;
    $('practise').innerHTML = miss.length ? '<h3>Say these again</h3>' + miss.map(function (s, i) {
      return '<button class="line" data-i="' + i + '"><svg class="ic" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM15.500 8.500a5 5 0 0 1 0 7"/></svg><span>' + esc(s) + '</span></button>';
    }).join('') : '';
    engine.setPodiumMode(true, list.map(function (x) { return x.i; }), list.map(function (x) { return x.place; }));
    open('podium', true);
    Audio2.fanfare();
    later(900, function () { Audio2.say(title); });
  }
  $('practise').addEventListener('click', function (e) {
    var b = e.target.closest('.line'); if (b && m) Audio2.say(m.missed[Number(b.getAttribute('data-i'))]);
  });

  /* ---- PAUSE, MENU ---- */
  function setPause(on) {
    paused = on; engine.setPaused(on); open('sheet-pause', on);
    if (on) Audio2.hush();
  }
  function resume() { if (m && phase === 'say' && !m.own && !m.ready) readAlong(); }   // the voice was cut by the pause
  function toMenu() {
    clearWaits(); hideAll(); setPause(false); Audio2.hush();
    phase = 'lobby'; m = null; setPhaseClass('lobby');
    engine.setPodiumMode(false); engine.setCanAim(false); engine.setWaiting([]); engine.loadLevel(opt.tower, 0);
    drawLobby();
  }

  onPress('btn-play', function () { Audio2.tap(); startMatch(); });
  onPress('btn-pause', function () { if (m && phase !== 'podium') setPause(true); else toMenu(); });
  onPress('btn-continue', function () { setPause(false); resume(); });
  onPress('btn-skip', function () { clearWaits(); hideAll(); setPause(false); engine.setCanAim(false); phase = 'result'; nextTurn(); });
  onPress('btn-restart', startMatch);
  onPress('btn-menu', toMenu);
  onPress('btn-listen', function () { if (m && m.q) Audio2.say(Say.hearLine(m.q)); });
  onPress('btn-say-listen', function () { if (m && phase === 'say') readAlong(); });
  onPress('btn-said', function () { said(1); });
  onPress('btn-because', function () { said(2); });
  onPress('btn-swap', function () { if (phase === 'question' && !m.locked) { Audio2.tap(); askQuestion(); } });
  onPress('btn-again', startMatch);
  onPress('btn-next-tower', function () { opt.tower = (opt.tower + 1) % window.SLING_LEVELS.length; startMatch(); });
  onPress('btn-xp', function () {
    if (!m || !window.EAAGameHost) return;
    $('btn-xp').disabled = true;
    var r = EAAGameHost.awardClassXp({ source: 'slingshot2d', gameTitle: 'Lantern Slingshot', reason: 'Lantern Slingshot', amount: 15, icon: '🏰', runId: m.id });
    var ok = r && r.queued > 0;
    $('btn-xp').textContent = ok ? 'XP given' : 'No class open';
    toast(ok ? '+15 XP for ' + r.queued + ' pupils' : 'Open a class on the Class Board first.');
    if (ok) Audio2.win(); else setTimeout(function () { if (m) { $('btn-xp').disabled = false; $('btn-xp').textContent = 'Give class 15 XP'; } }, 3000);
  });
  onPress('btn-music', function () { $('btn-music').classList.toggle('on', Audio2.toggleMusic()); });
  if (window.EAAGameHost) EAAGameHost.bindFullscreenButton($('btn-full'), { syncLabel: false });

  /* ---- KEYBOARD AND CLICKER ---- */
  document.addEventListener('keydown', function (e) {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    var go = e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown' || e.key === 'ArrowRight';
    var tag = e.target && e.target.tagName;
    if (tag === 'SELECT' || (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
    if (e.key === 'Escape' && m && phase !== 'podium' && !document.fullscreenElement) { setPause(!paused); if (!paused) resume(); return; }
    if (paused || !m) return;
    if (phase === 'question' && /^[1-4]$/.test(e.key)) {
      var b = $('q-choices').children[Number(e.key) - 1]; if (b && !b.disabled) b.click();
    } else if (go && phase === 'say') { e.preventDefault(); if (pressOk()) said(1); }
    else if (go && phase === 'fly') { e.preventDefault(); engine.triggerPower(); }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { Audio2.hush(); if (m && phase !== 'podium' && !paused) setPause(true); }
  });

  /* ---- BOOT ---- */
  var url = new URLSearchParams(location.search);
  if (['monsters', 'kids', 'animals'].indexOf(url.get('squad')) >= 0) opt.squad = url.get('squad');
  if (url.get('teams') === '2') opt.teams = 2;
  if (url.get('mode') === 'arcade') opt.mode = 'free';
  opt.tower = Math.min(4, Math.max(0, parseInt(url.get('stage') || '0', 10) || 0));
  fillSets(); drawLobby();
  engine.setSquad(opt.squad); engine.setCanAim(false); engine.loadLevel(opt.tower, 0);
  if (url.get('autostart') === '1') startMatch();
})();
