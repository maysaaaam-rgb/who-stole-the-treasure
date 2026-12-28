/* Monster Darts Club 3D · Classroom Game Loop, Question Engine, Target-Wedge Mode & XP Integration */
(function (root) {
  'use strict';

  var Q = new URLSearchParams(location.search);
  var $ = function (id) { return document.getElementById(id); };

  var TEAM_PRESETS = [
    { idx: 0, name: 'Pink',   monster: 'Emberwing',   color: '#FF5FA2', img: '../slingshot2d/art/team_pink.webp' },
    { idx: 1, name: 'Blue',   monster: 'Aquafind',    color: '#4F9DFF', img: '../slingshot2d/art/team_blue.webp' },
    { idx: 2, name: 'Yellow', monster: 'Sparktail',   color: '#FFB320', img: '../slingshot2d/art/team_yellow.webp' },
    { idx: 3, name: 'Green',  monster: 'Florasprout', color: '#2FC58A', img: '../slingshot2d/art/team_green.webp' }
  ];

  var TIER_NAMES = ['Classic Dart', 'Chrome Pro ★', '24K Gold Legend ★★'];

  var cfg = {
    arena: Q.get('arena') || 'clubhouse',
    mode: Q.get('mode') || 'targets', // 'english' | 'targets' | 'free'
    teams: Number(Q.get('teams')) === 2 ? 2 : 4,
    rounds: Number(Q.get('rounds')) || 3,
    level: Q.get('level') === 'easy' ? 'easy' : 'hard',
    ctrl: Q.get('ctrl') === 'tap' ? 'tap' : 'swipe',
    setId: Q.get('set') || 'u2-g3-pro'
  };

  var st = {
    phase: 'lobby', // 'lobby' | 'question' | 'say' | 'throw' | 'podium'
    round: 1,
    activeTeam: 0,
    teams: [],
    dartsLeft: 3,
    turnShots: [],
    turnPts: 0,
    bestShot: { pts: 0, label: 'Nice Throw!', team: '' },
    deck: [],
    deckPos: 0,
    curQ: null,
    targetChoices: [], // [{ text, correct, wedgeIdx }]
    firstThrowDone: false,
    xpAwarded: false
  };

  var scene3d = null;
  var calloutTimer = null;
  var turnNextTimer = null;
  var toastTimer = null;

  /* ---------- Utilities ---------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function showCallout(big, sub, kind) {
    var el = $('callout');
    $('callout-big').textContent = big;
    $('callout-sub').textContent = sub || '';
    el.className = 'callout show' + (kind ? ' ' + kind : '');
    clearTimeout(calloutTimer);
    calloutTimer = setTimeout(function () { el.classList.remove('show'); }, 1350);
  }

  /* ---------- Question Sets Loader ---------- */
  function getAllSets() {
    var list = (root.GM && Array.isArray(root.GM.sets)) ? root.GM.sets : [];
    return list.filter(function (s) { return s && Array.isArray(s.items) && s.items.length >= 3; });
  }

  function populateSetSelect() {
    var sel = $('set-select');
    var sets = getAllSets();
    sel.innerHTML = '';
    var preferredOrder = ['u2-g3-pro', 'calm-g3-mars', 'u4-g4', 'calm-g4-show', 'u1-g3-pro', 'u1-g4-pro', 'u2-g4-pro', 'u3-g4-pro', 'u14-g3', 'u14-g4'];
    sets.sort(function (a, b) {
      var ia = preferredOrder.indexOf(a.id);
      var ib = preferredOrder.indexOf(b.id);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return String(a.title || '').localeCompare(String(b.title || ''));
    });

    sets.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = (s.e ? s.e + ' ' : '') + (s.title || s.id);
      sel.appendChild(opt);
    });

    if (sets.some(function (s) { return s.id === cfg.setId; })) {
      sel.value = cfg.setId;
    } else if (sets.length) {
      cfg.setId = sets[0].id;
      sel.value = cfg.setId;
    }
  }

  function loadDeck() {
    var sets = getAllSets();
    var chosen = sets.find(function (s) { return s.id === cfg.setId; }) || sets[0];
    var raw = chosen ? chosen.items : [];
    st.deck = shuffle(raw.filter(function (it) { return it && it.q && it.a && !/^Listen\b/.test(it.q); /* picture-listening cards need a picture board */ }));
    st.deckPos = 0;
  }

  function nextQuestion() {
    if (!st.deck.length) loadDeck();
    if (st.deckPos >= st.deck.length) {
      st.deck = shuffle(st.deck);
      st.deckPos = 0;
    }
    return st.deck[st.deckPos++];
  }

  function buildFullSentence(item) {
    if (item.sent) return item.sent;
    if (/___/.test(item.q)) return item.q.replace(/^(Choose|Complete)[^:]*:\s*/, '').replace(/["“”]/g, '').replace(/___+/, item.a);
    return item.q + ' ' + String(item.a).charAt(0).toUpperCase() + String(item.a).slice(1) + (/[.!?]$/.test(item.a) ? '' : '.');
  }

  /* ---------- HUD & Chalkboard Sync ---------- */
  function renderTeamsBar() {
    var bar = $('teams-bar');
    bar.innerHTML = '';
    st.teams.forEach(function (t, i) {
      var div = document.createElement('div');
      div.className = 'team-pill' + (i === st.activeTeam ? ' active' : '');
      div.style.setProperty('--tc', t.color);
      div.innerHTML =
        '<img src="' + t.img + '" alt="' + t.name + '">' +
        '<div class="team-pill-info">' +
          '<span class="team-pill-name">' + t.name + '</span>' +
          '<span class="team-pill-score">' + t.score + '</span>' +
        '</div>' +
        (t.tier > 0 ? '<span class="team-pill-tier">' + (t.tier >= 2 ? '★★' : '★') + '</span>' : '');
      bar.appendChild(div);
    });
    $('round-pill').textContent = 'Round ' + st.round + ' / ' + cfg.rounds;
    if (scene3d) scene3d.updateChalkboard(st.teams, st.activeTeam, st.turnShots, st.round, cfg.rounds);
  }

  function renderThrowDock() {
    var t = st.teams[st.activeTeam];
    if (!t) return;
    $('turn-img').src = t.img;
    $('turn-img').style.setProperty('--tc', t.color);
    $('turn-name').textContent = t.name + ' · ' + t.monster;
    $('turn-tier').textContent = TIER_NAMES[t.tier] || TIER_NAMES[0];
    $('turn-pts').textContent = String(st.turnPts);
    $('hint-main').textContent = restHint();

    var slots = $('dart-slots');
    slots.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var pip = document.createElement('div');
      var shot = st.turnShots[i];
      if (shot) {
        pip.className = 'dart-pip used';
        pip.textContent = shot.short;
      } else if (i < st.turnShots.length + st.dartsLeft) {
        pip.className = 'dart-pip ready';
        pip.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v18M8 15l4 6 4-6M9 7l3-4 3 4"/></svg>';
      } else {
        pip.className = 'dart-pip';
        pip.textContent = '·';
      }
      slots.appendChild(pip);
    }
  }

  function syncCtrlButton() {
    renderThrowDock();
  }

  /* ---------- Target-Wedge Overlay Sync ---------- */
  function clearTargetsUI() {
    $('target-prompt').classList.remove('show');
    $('target-layer').innerHTML = '';
    if (scene3d) scene3d.setTargetWedgesVisible(false);
  }

  function renderTargetsUI() {
    if (cfg.mode !== 'targets' || st.phase !== 'throw' || !st.curQ) {
      clearTargetsUI();
      return;
    }
    $('tp-tag').textContent = st.teams[st.activeTeam].name.toUpperCase() + ' TEAM · HIT THE RIGHT TARGET!';
    $('tp-question').textContent = st.curQ.q;
    $('target-prompt').classList.remove('yes');
    $('target-prompt').classList.add('show');
    if (scene3d) scene3d.setTargetWedgesVisible(true);

    var layer = $('target-layer');
    layer.innerHTML = '';
    var pos = scene3d.getTargetScreenPositions();
    var colors = ['#FF5FA2', '#4F9DFF', '#2FC58A'];
    st.targetChoices.forEach(function (ch, idx) {
      var badge = document.createElement('div');
      badge.className = 'target-badge';
      badge.dataset.wedge = String(idx);
      badge.style.left = pos[idx].x + 'px';
      badge.style.top = pos[idx].y + 'px';
      badge.style.setProperty('--tb', colors[idx]);
      badge.textContent = ch.text;
      layer.appendChild(badge);
    });
  }

  function restHint() { return cfg.mode === 'targets' ? 'Slide to the word!' : 'Slide up & let go!'; }

  function repositionTargetBadges() {
    if (cfg.mode !== 'targets' || !scene3d) return;
    var pos = scene3d.getTargetScreenPositions();
    var badges = $('target-layer').querySelectorAll('.target-badge');
    badges.forEach(function (b, idx) {
      if (pos[idx]) {
        var half = b.offsetWidth / 2 + 4; // a moving word never leaves the screen
        b.style.left = Math.max(half, Math.min(window.innerWidth - half, pos[idx].x)) + 'px';
        b.style.top = pos[idx].y + 'px';
      }
    });
  }

  /* ---------- Match Lifecycle ---------- */
  function startMatch() {
    DartsAudio.unlock();
    DartsAudio.start();
    clearTimeout(turnNextTimer);

    st.teams = TEAM_PRESETS.slice(0, cfg.teams).map(function (p) {
      return { idx: p.idx, name: p.name, monster: p.monster, color: p.color, img: p.img, score: 0, tier: 0, streak: 0 };
    });
    st.round = 1;
    st.activeTeam = 0;
    st.bestShot = { pts: 0, label: 'First Match!', team: st.teams[0].name };
    st.xpAwarded = false;
    st.runId = 'match' + Date.now();
    loadDeck();

    document.body.classList.remove('phase-lobby');
    $('sheet-podium').classList.remove('open');
    $('sheet-pause').classList.remove('open');
    $('btn-award-xp').disabled = false;
    $('btn-award-xp').textContent = 'Give Class +15 XP';

    scene3d.setArena(cfg.arena);
    syncCtrlButton();
    beginTurn();
  }

  /* Hard: round 1 small targets, round 2 the words move, round 3 smaller and faster (each team the other way round) */
  function setChallenge() {
    var r = Math.min(3, st.round), way = st.activeTeam % 2 ? -1 : 1;
    scene3d.setChallenge({ on: cfg.mode === 'targets' && cfg.level === 'hard', r: [0, 0.62, 0.58, 0.52][r], speed: [0, 0, 0.32, 0.55][r] * way });
  }

  function beginTurn() {
    setChallenge();
    clearTimeout(turnNextTimer);
    document.body.classList.toggle('mode-targets', cfg.mode === 'targets');
    st.turnShots = [];
    st.turnPts = 0;
    st.dartsLeft = 3;
    scene3d.clearTurnDarts();
    renderTeamsBar();
    renderThrowDock();

    if (cfg.mode === 'english') {
      openQuestionCard();
    } else if (cfg.mode === 'targets') {
      setupTargetTurn();
    } else {
      startThrowingPhase(3);
    }
  }

  function openQuestionCard() {
    st.phase = 'question';
    clearTargetsUI();
    scene3d.setReadyToThrow(false, st.activeTeam, st.teams[st.activeTeam].tier, nextTeamIdx(), st.teams[nextTeamIdx()].tier, 3);
    $('gesture-guide').classList.remove('show');

    var q = nextQuestion();
    st.curQ = q;
    var t = st.teams[st.activeTeam];
    $('q-team-badge').style.setProperty('--tc', t.color);
    $('q-team-img').src = t.img;
    $('q-team-name').textContent = t.name + ' Team · Answer for 3 Darts!';
    $('q-prompt').textContent = q.q;
    $('q-feedback').textContent = '';

    var vis = $('q-visual');
    vis.innerHTML = '';
    if (q.img) {
      var im = document.createElement('img');
      im.src = '../../' + q.img.replace(/^\/+/, '');
      im.alt = '';
      im.onerror = function () { vis.textContent = q.pic || '🎯'; };
      vis.appendChild(im);
    } else {
      vis.textContent = q.pic || '🎯';
    }

    var opts = shuffle([q.a].concat((q.w || []).slice(0, 2)));
    var box = $('q-choices');
    box.innerHTML = '';
    var wrongs = 0;
    var letters = ['A', 'B', 'C'];

    opts.forEach(function (txt, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = '<span class="choice-let">' + letters[idx] + '</span><span></span>';
      btn.lastChild.textContent = txt;
      btn.onclick = function () {
        DartsAudio.unlock();
        if (txt === q.a) {
          btn.classList.add('right');
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; });
          DartsAudio.right();
          var dartsEarned = wrongs === 0 ? 3 : 2;
          setTimeout(function () { openSayCard(q, dartsEarned); }, 420);
        } else {
          wrongs++;
          btn.classList.add('soft-wrong');
          btn.disabled = true;
          DartsAudio.softWrong();
          $('q-feedback').textContent = 'Good try! Look closely and pick another answer!';
        }
      };
      box.appendChild(btn);
    });

    var sheet = $('sheet-question');
    sheet.className = 'sheet open mode-q';
    sheet.setAttribute('aria-hidden', 'false');
  }

  function openSayCard(q, dartsEarned) {
    st.phase = 'say';
    st.dartsLeft = dartsEarned;
    var t = st.teams[st.activeTeam];
    $('say-team-img').src = t.img;
    $('say-badge-text').textContent = dartsEarned === 3 ? '3 PRO DARTS EARNED!' : '2 PRACTICE DARTS EARNED!';
    $('say-sentence').textContent = buildFullSentence(q);
    $('btn-take-darts').textContent = 'Take ' + dartsEarned + ' Darts!';

    var sheet = $('sheet-question');
    sheet.className = 'sheet open mode-say';
    DartsAudio.playVoice('say_it');
  }

  function setupTargetTurn() {
    var q = nextQuestion();
    st.curQ = q;
    var opts = shuffle([q.a].concat((q.w || []).slice(0, 2)));
    st.targetChoices = opts.map(function (txt, i) {
      return { text: txt, correct: txt === q.a, wedgeIdx: i };
    });
    startThrowingPhase(3);
    renderTargetsUI();
  }

  function nextTeamIdx() {
    return (st.activeTeam + 1) % st.teams.length;
  }

  function startThrowingPhase(dartsCount) {
    st.phase = 'throw';
    st.dartsLeft = dartsCount;
    $('sheet-question').classList.remove('open');
    $('sheet-question').setAttribute('aria-hidden', 'true');

    var t = st.teams[st.activeTeam];
    var nxt = st.teams[nextTeamIdx()];
    renderTeamsBar();
    renderThrowDock();
    scene3d.setReadyToThrow(true, t.idx, t.tier, nxt.idx, nxt.tier, st.dartsLeft);

    if (!st.firstThrowDone) {
      $('gesture-guide').classList.add('show');
    }
  }

  function handleDartLanded(res) {
    $('release-badge').classList.remove('show');
    var t = st.teams[st.activeTeam];
    var earned = res.pts;
    var callBig = res.label;
    var callSub = res.sub;
    var callKind = '';

    if (cfg.mode === 'targets' && st.curQ) {
      var hitChoice = st.targetChoices[res.wedgeIdx];
      if (hitChoice && hitChoice.correct) {
        var multBonus = res.ring === 'bullseye' ? 60 : (res.ring === 'triple' ? 50 : (res.ring === 'double' ? 40 : 30));
        earned = multBonus;
        callBig = 'TARGET HIT!';
        callSub = '+' + earned;
        // the English pay-off: the whole sentence stays on the board for a moment
        $('tp-tag').textContent = 'YES!';
        $('tp-question').textContent = buildFullSentence(st.curQ);
        $('target-prompt').classList.add('yes');
        callKind = 'is-bull';
        DartsAudio.hitCork('bullseye');
        var said = buildFullSentence(st.curQ);
        setTimeout(function () { DartsAudio.speakPrompt(said); }, 450);
        var bEl = $('target-layer').querySelector('[data-wedge="' + res.wedgeIdx + '"]');
        if (bEl) bEl.classList.add('hit');
        // Load fresh question for the next dart so all 3 darts feel dynamic!
        setTimeout(function () {
          if (st.phase === 'throw' && st.dartsLeft > 0) {
            var q2 = nextQuestion();
            st.curQ = q2;
            var opts2 = shuffle([q2.a].concat((q2.w || []).slice(0, 2)));
            st.targetChoices = opts2.map(function (txt, i) { return { text: txt, correct: txt === q2.a, wedgeIdx: i }; });
            renderTargetsUI();
          }
        }, 3000);
      } else {
        earned = 5;
        callBig = 'CLOSE THROW!';
        callSub = res.wedgeIdx < 0 ? '+5 · Aim inside the circle!' : '+5 · Read it again!';
        callKind = 'is-soft';
        DartsAudio.hitCork('rim');
        DartsAudio.playVoice('target_try');
        var wEl = $('target-layer').querySelector('[data-wedge="' + res.wedgeIdx + '"]');
        if (wEl) wEl.classList.add('dim');
      }
    } else {
      DartsAudio.hitCork(res.ring);
      if (res.ring === 'bullseye') {
        callKind = 'is-bull';
        DartsAudio.playVoice('bullseye');
      } else if (res.ring === 'triple') {
        callKind = 'is-bull';
        DartsAudio.playVoice('triple');
      } else if (res.ring === 'outer_bull') {
        callKind = 'is-bull';
        DartsAudio.playVoice('outer_bull');
      } else if (res.ring === 'double') {
        DartsAudio.playVoice('double');
      } else if (res.ring === 'rim') {
        callKind = 'is-soft';
        DartsAudio.playVoice('rim');
      } else if (earned >= 15) {
        DartsAudio.playVoice('nice');
      }
    }

    // Check Dart Upgrade Streak! (Hit >= 25 or Double/Triple unlocks Chrome -> 24K Gold Dart!)
    if (earned >= 25 || res.ring === 'triple' || res.ring === 'double' || res.ring === 'bullseye') {
      t.streak++;
      var prevTier = t.tier;
      if (t.streak >= 2 && t.tier < 2) t.tier = 2;
      else if (t.streak >= 1 && t.tier < 1) t.tier = 1;
      if (t.tier > prevTier) {
        toast(t.name + ' unlocked ' + TIER_NAMES[t.tier] + '!');
        setTimeout(function () { DartsAudio.playVoice('upgrade'); }, 1100);
      }
    }

    t.score += earned;
    st.turnPts += earned;
    st.dartsLeft = Math.max(0, st.dartsLeft - 1);
    st.turnShots.push({ short: res.short, pts: earned });

    if (earned > st.bestShot.pts) {
      st.bestShot = { pts: earned, label: callBig + ' (+' + earned + ')', team: t.name };
    }

    showCallout(callBig, callSub, callKind);
    renderTeamsBar();
    renderThrowDock();

    if (st.dartsLeft > 0) {
      var nxt = st.teams[nextTeamIdx()];
      setTimeout(function () {
        if (st.phase !== 'throw') return;
        scene3d.setReadyToThrow(true, t.idx, t.tier, nxt.idx, nxt.tier, st.dartsLeft);
      }, cfg.mode === 'targets' && callBig === 'TARGET HIT!' ? 3050 : 820);
    } else {
      if (st.turnPts >= 100) {
        setTimeout(function () {
          showCallout('HUGE TURN!', st.turnPts + ' POINTS!', 'is-bull');
          DartsAudio.playVoice('legend180');
        }, 700);
      }
      turnNextTimer = setTimeout(advanceTurn, cfg.mode === 'targets' ? 3100 : st.turnPts >= 100 ? 1950 : 1250);
    }
  }

  function advanceTurn() {
    clearTargetsUI();
    st.activeTeam++;
    if (st.activeTeam >= st.teams.length) {
      st.activeTeam = 0;
      st.round++;
    }
    if (st.round > cfg.rounds) {
      openPodium();
    } else {
      beginTurn();
    }
  }

  function openPodium() {
    st.phase = 'podium';
    clearTargetsUI();
    scene3d.setReadyToThrow(false, 0, 0, 1, 0, 0);
    DartsAudio.win();
    setTimeout(function () { DartsAudio.playVoice('winner'); }, 650);

    var ranked = st.teams.slice().sort(function (a, b) { return b.score - a.score; });
    var top = ranked[0];
    $('podium-title').textContent = top.name + ' Team (' + top.monster + ') Wins!';
    $('podium-highlight').textContent = 'Best Shot: ' + st.bestShot.label + ' by ' + st.bestShot.team;

    var box = $('standings');
    box.innerHTML = '';
    ranked.forEach(function (t, i) {
      var row = document.createElement('div');
      row.className = 'stand-row' + (i === 0 ? ' first' : '');
      row.style.setProperty('--tc', t.color);
      row.innerHTML =
        '<span class="stand-rank">#' + (i + 1) + '</span>' +
        '<img src="' + t.img + '" alt="">' +
        '<span class="stand-name">' + t.name + ' · ' + t.monster + '</span>' +
        '<span class="stand-pts">' + t.score + ' pts</span>';
      box.appendChild(row);
    });

    $('sheet-podium').classList.add('open');
    $('sheet-podium').setAttribute('aria-hidden', 'false');
  }

  function awardClassXp() {
    if (st.xpAwarded) return;
    var btn = $('btn-award-xp'), r = null;
    try { r = root.EAAGameHost.awardClassXp({ source: 'darts3d', gameTitle: 'Monster Darts Club 3D', reason: 'Monster Darts Club 3D', amount: 15, icon: '🎯', runId: st.runId }); } catch (e) {}
    var ok = !!(r && r.queued > 0); // say "given" only when it is true
    st.xpAwarded = ok;
    btn.disabled = true;
    btn.textContent = ok ? 'XP given' : 'No class open';
    toast(ok ? '+15 XP for ' + r.queued + ' pupils' : 'Open a class on the Class Board first.');
    if (!ok) setTimeout(function () { btn.disabled = false; btn.textContent = 'Give Class +15 XP'; }, 3000);
  }

  /* ---------- UI Wiring ---------- */
  function wireLobby() {
    populateSetSelect();
    $('set-select').addEventListener('change', function () { cfg.setId = this.value; });

    // Arena cards
    document.querySelectorAll('.arena-card').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.arena === cfg.arena);
      btn.addEventListener('click', function () {
        DartsAudio.unlock(); DartsAudio.tap();
        cfg.arena = btn.dataset.arena;
        document.querySelectorAll('.arena-card').forEach(function (b) { b.classList.toggle('active', b === btn); });
        scene3d.setArena(cfg.arena);
      });
    });

    // Segmented options
    document.querySelectorAll('.seg').forEach(function (seg) {
      var key = seg.dataset.key;
      seg.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('on', String(cfg[key]) === String(b.dataset.v));
        b.addEventListener('click', function () {
          DartsAudio.unlock(); DartsAudio.tap();
          var v = b.dataset.v;
          cfg[key] = (key === 'teams' || key === 'rounds') ? Number(v) : v;
          seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
    });

    $('btn-play').addEventListener('click', startMatch);
  }

  /* the words stay on their places on the board, also while the camera moves */
  (function follow() { requestAnimationFrame(follow); if ($('target-layer').firstChild) repositionTargetBadges(); })();

  var relTimer = null;
  function showReleaseBadge(txt, kind) {
    var el = $('release-badge');
    if (!el) return;
    el.textContent = txt;
    el.className = 'release-badge show' + (kind ? ' ' + kind : '');
    clearTimeout(relTimer);
    relTimer = setTimeout(function () { el.classList.remove('show'); }, 880);
  }

  function wireHudAndSheets() {
    $('btn-music').addEventListener('click', function () {
      DartsAudio.unlock();
      var on = DartsAudio.toggleMusic();
      this.classList.toggle('muted', !on);
    });

    $('btn-full').addEventListener('click', function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen && document.exitFullscreen().catch(function () {});
      }
    });

    $('btn-pause').addEventListener('click', function () {
      DartsAudio.tap();
      $('sheet-pause').classList.add('open');
      $('sheet-pause').setAttribute('aria-hidden', 'false');
    });

    $('btn-continue').addEventListener('click', function () {
      DartsAudio.tap();
      $('sheet-pause').classList.remove('open');
      $('sheet-pause').setAttribute('aria-hidden', 'true');
    });

    $('btn-skip-turn').addEventListener('click', function () {
      DartsAudio.tap();
      $('sheet-pause').classList.remove('open');
      advanceTurn();
    });

    $('btn-restart').addEventListener('click', function () {
      DartsAudio.tap();
      startMatch();
    });

    $('btn-to-lobby').addEventListener('click', function () {
      DartsAudio.tap();
      $('sheet-pause').classList.remove('open');
      $('sheet-question').classList.remove('open');
      $('sheet-podium').classList.remove('open');
      clearTargetsUI();
      st.phase = 'lobby';
      document.body.classList.add('phase-lobby');
    });

    $('btn-q-swap').addEventListener('click', function () { DartsAudio.tap(); openQuestionCard(); });
    $('btn-q-listen').addEventListener('click', function () { DartsAudio.unlock(); if (st.curQ) DartsAudio.speakPrompt(st.curQ.q); });
    $('btn-say-listen').addEventListener('click', function () { DartsAudio.unlock(); if (st.curQ) DartsAudio.speakPrompt(buildFullSentence(st.curQ)); });
    $('btn-take-darts').addEventListener('click', function () {
      DartsAudio.unlock();
      DartsAudio.playVoice('earn_darts');
      startThrowingPhase(st.dartsLeft);
    });

    $('btn-target-listen').addEventListener('click', function () { DartsAudio.unlock(); if (st.curQ) DartsAudio.speakPrompt(st.curQ.q); });
    $('btn-target-swap').addEventListener('click', function () { DartsAudio.tap(); setupTargetTurn(); });

    $('btn-again').addEventListener('click', startMatch);
    $('btn-podium-lobby').addEventListener('click', function () {
      DartsAudio.tap();
      $('sheet-podium').classList.remove('open');
      st.phase = 'lobby';
      document.body.classList.add('phase-lobby');
    });
    $('btn-award-xp').addEventListener('click', awardClassXp);

    root.addEventListener('resize', repositionTargetBadges);
  }

  function boot() {
    scene3d = DartsScene3D.create($('scene-3d'), {
      onFirstTouch: function () {
        DartsAudio.unlock();
        if (!st.firstThrowDone) {
          st.firstThrowDone = true;
          $('gesture-guide').classList.remove('show');
        }
      },
      onAimUpdate: function (info) {
        var fill = $('pm-fill');
        if (fill) fill.style.width = Math.round((info.power || 0) * 100) + '%';
        var hint = $('hint-main');
        if (hint) {
          if (!info.dragging) hint.textContent = restHint();
          else if (info.sweet) hint.textContent = 'SWEET SPOT! Let go!';
          else hint.textContent = 'Aim & release!';
        }
      },
      onNeedAim: function () { toast('Hold the dart, slide, let go!'); },
      onSlowMo: function (on) {
        var fx = $('slowmo-fx');
        if (fx) fx.classList.toggle('on', !!on);
      },
      onReleaseFeedback: showReleaseBadge,
      onDartLaunched: function () {
        DartsAudio.whoosh();
      },
      onDartLanded: handleDartLanded
    });

    scene3d.setArena(cfg.arena);
    scene3d.updateChalkboard(
      TEAM_PRESETS.map(function (p) { return { idx: p.idx, name: p.name, score: 0 }; }),
      0, [], 1, cfg.rounds
    );

    wireLobby();
    wireHudAndSheets();

    if (Q.get('autostart') === '1' || Q.get('demo') === '1') {
      startMatch();
    }

    // Expose clean test hooks for headless verification & teacher inspection
    root.DartsGame = {
      startMatch: startMatch,
      demoAim: function (x, y, power, curve, holdSec) { scene3d.demoAim(x, y, power, curve, holdSec); },
      throwAt: function (x, y, opts) { scene3d.throwAt(x, y, opts); },
      getState: function () { return { phase: st.phase, round: st.round, activeTeam: st.activeTeam, dartsLeft: st.dartsLeft, teams: st.teams, mode: cfg.mode, level: cfg.level, arena: cfg.arena }; },
      setRound: function (n) { st.round = n; setChallenge(); },
      setMode: function (m) { cfg.mode = m; },
      setArena: function (a) { cfg.arena = a; scene3d.setArena(a); },
      openPodium: openPodium
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
