/* ============================================================================
   MONSTER SLINGSHOT 2D — LOBBY, 99-SET SPEAKING GATE & PODIUM CONTROLLER
   ============================================================================ */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var state = {
    squad: 'kids', // 'kids' (Real Pixar Class Student Avatars!) | 'monsters' | 'animals'
    mode: 'classroom', // 'classroom' | 'arcade'
    raceMode: true, // true = 4 Independent Team Fortresses (First to clear wins!) | false = 1 Shared Fortress
    teamCount: 4,
    levelIdx: 0,
    setId: '',
    turnIdx: 0,
    scores: [0, 0, 0, 0],
    raceStats: null,
    qCursor: 0,
    qList: [],
    currentQ: null,
    waitingForQuestion: false
  };

  var engine = window.createSlingshotEngine($('game-canvas'), {
    onScore: function (pts) {
      state.scores[state.turnIdx] += pts;
      renderTeamHud();
    },
    onTargetsChange: function (alive, total) {
      $('hud-targets-label').textContent = 'Targets: ' + alive + ' / ' + total;
    },
    onRaceUpdate: function (summary) {
      state.raceStats = summary;
      renderTeamHud();
    },
    onRealmChange: function (title) {
      if (state.raceMode && title) $('hud-stage-label').textContent = title;
    },
    onWindChange: function (w) {
      var lbl = $('hud-wind-label');
      if (!lbl) return;
      if (!w) lbl.textContent = 'Calm';
      else lbl.textContent = 'Wind ' + (w > 0 ? '→ ' : '← ') + Math.abs(w).toFixed(1);
    },
    onLaunch: function () {
      var role = engine.getRoles ? engine.getRoles()[engine.getActiveRoleIdx()] : engine.getHeroes()[state.turnIdx];
      $('power-desc').textContent = 'TAP ANYWHERE MID-AIR FOR ' + role.powerName + '!';
    },
    onTurnEnd: function () {
      state.turnIdx = (state.turnIdx + 1) % state.teamCount;
      prepareTurn();
    },
    onLevelClear: function (shotsUsed, winnerTeamIdx) {
      showPodium(shotsUsed, winnerTeamIdx);
    }
  });

  function showToast(msg) {
    var t = $('toast-banner');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function populateSets() {
    var sel = $('set-select');
    var sets = (window.GM && Array.isArray(window.GM.sets)) ? window.GM.sets : [];
    var preferred = ['s2-g3-winter-market', 's2-g4-winter-mystery', 's2-g3-mystery', 's2-g4-mystery'];
    var sorted = sets.slice().sort(function (a, b) {
      var ia = preferred.indexOf(a.id), ib = preferred.indexOf(b.id);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return 0;
    });
    sel.innerHTML = sorted.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.title || s.id) + ' (' + ((s.items || s.questions || []).length) + ' Qs)</option>';
    }).join('');
    var urlSet = new URLSearchParams(window.location.search).get('set');
    if (urlSet && sorted.some(function (x) { return x.id === urlSet; })) {
      sel.value = urlSet;
    }
    state.setId = sel.value || (sorted[0] ? sorted[0].id : '');
  }

  function loadQuestions() {
    var sets = (window.GM && Array.isArray(window.GM.sets)) ? window.GM.sets : [];
    var found = sets.find(function (x) { return x.id === state.setId; }) || sets[0];
    var raw = found ? (found.items || found.questions || []) : [];
    state.qList = raw.slice();
    for (var i = state.qList.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = state.qList[i]; state.qList[i] = state.qList[j]; state.qList[j] = tmp;
    }
    state.qCursor = 0;
  }

  function renderStageGrid() {
    var grid = $('stage-grid');
    grid.innerHTML = window.SLING_LEVELS.map(function (lv, i) {
      return (
        '<button class="stage-card-btn' + (i === state.levelIdx ? ' active' : '') + '" data-lv="' + i + '">' +
          '<div class="stage-card-name">' + esc(lv.name) + '</div>' +
          '<div class="stage-card-meta">' + esc(lv.meta) + '</div>' +
        '</button>'
      );
    }).join('');
    grid.querySelectorAll('.stage-card-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.levelIdx = parseInt(b.getAttribute('data-lv'), 10);
        renderStageGrid();
        engine.loadLevel(state.levelIdx, 0);
      });
    });
  }

  function renderLobbyRoster() {
    var box = $('lobby-roster');
    if (!box) return;
    box.innerHTML = engine.getHeroes().map(function (h) {
      return '<div class="mini-hero" style="--c:' + h.color + '"><img src="' + h.img + '" alt="' + esc(h.name) + '"><span>' + esc(h.name) + '</span></div>';
    }).join('');
  }

  function renderTeamHud() {
    var hud = $('team-hud');
    var list = engine.getHeroes().slice(0, state.teamCount);
    var stats = state.raceStats || (engine.getRaceSummary ? engine.getRaceSummary() : null);
    hud.innerHTML = list.map(function (h, i) {
      var rs = stats && stats[i];
      var impBadge = (state.raceMode && rs)
        ? ('<span class="team-pill-imps" title="Remaining Imps in this team’s fortress">' + rs.alive + '/' + rs.total + '</span>')
        : '';
      return (
        '<button type="button" class="team-pill' + (i === state.turnIdx ? ' active' : '') + '" data-team-idx="' + i + '" style="--tc:' + h.color + '" title="Switch to ' + esc(h.name) + '’s Fortress">' +
          '<img src="' + h.img + '" alt="' + esc(h.name) + '">' +
          '<span class="team-pill-name">' + esc(h.name) + '</span>' +
          impBadge +
          '<span class="team-pill-score">' + state.scores[i] + '</span>' +
        '</button>'
      );
    }).join('');
    // Allow teacher to tap any team chip to jump straight to that team's fortress!
    hud.querySelectorAll('.team-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ti = parseInt(btn.getAttribute('data-team-idx'), 10);
        if (ti === state.turnIdx) return;
        state.turnIdx = ti;
        prepareTurn();
      });
    });
  }

  function updatePowerBar() {
    var h = engine.getHeroes()[state.turnIdx];
    var roles = engine.getRoles ? engine.getRoles() : [];
    var rIdx = engine.getActiveRoleIdx ? engine.getActiveRoleIdx() : 0;
    var role = roles[rIdx] || h;
    $('power-avatar').src = h.img;
    $('power-team').textContent = h.name + ' · ' + role.powerName;
    if (state.waitingForQuestion) {
      $('power-desc').textContent = 'Speak & answer the English challenge to unlock the Slingshot!';
      $('btn-ask-now').style.display = 'inline-flex';
    } else {
      $('power-desc').textContent = role.desc;
      $('btn-ask-now').style.display = 'none';
    }
    var roleBox = $('role-chips');
    if (roleBox && roles.length) {
      roleBox.innerHTML = roles.map(function (r, idx) {
        return '<button type="button" class="role-chip' + (idx === rIdx ? ' active' : '') + '" data-role="' + idx + '">' + esc(r.label) + '</button>';
      }).join('');
      roleBox.querySelectorAll('.role-chip').forEach(function (b) {
        b.addEventListener('click', function () {
          engine.setActiveRoleIdx(parseInt(b.getAttribute('data-role'), 10));
          SlingAudio.win();
          updatePowerBar();
        });
      });
    }
    var gearBtn = $('btn-shop-gear');
    if (gearBtn && engine.getGears) {
      var curId = engine.getActiveGear();
      var gObj = engine.getGears().find(function (x) { return x.id === curId; }) || engine.getGears()[0];
      gearBtn.textContent = 'Shop: ' + gObj.label;
      gearBtn.title = gObj.label + ' (' + gObj.perk + ') — Tap to switch Shop Gear!';
    }
  }

  function prepareTurn() {
    if (engine.switchTeamWorld) engine.switchTeamWorld(state.turnIdx);
    else engine.setActiveHero(state.turnIdx);
    renderTeamHud();
    if (state.mode === 'classroom' && state.qList.length > 0) {
      state.waitingForQuestion = true;
      engine.setCanAim(false);
      updatePowerBar();
      setTimeout(openQuestionGate, 350);
    } else {
      state.waitingForQuestion = false;
      engine.setCanAim(true);
      updatePowerBar();
    }
  }

  function openQuestionGate() {
    if (!state.qList.length) {
      state.waitingForQuestion = false;
      engine.setCanAim(true);
      updatePowerBar();
      return;
    }
    var q = state.qList[state.qCursor % state.qList.length];
    state.qCursor++;
    state.currentQ = q;
    var h = engine.getHeroes()[state.turnIdx];
    var promptText = q.q || q.prompt || q.question || 'Speak a full English sentence!';
    var correct = q.a || q.ans || (q.choices ? q.choices[0] : 'Yes!');
    var opts = [];
    if (Array.isArray(q.choices) && q.choices.length) {
      opts = q.choices.slice();
    } else if (Array.isArray(q.w)) {
      opts = [correct].concat(q.w);
    } else {
      opts = [correct, q.b || q.w1 || 'No.', q.c || q.w2 || 'Maybe.'].filter(Boolean);
    }
    // Shuffle options
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
    }

    $('q-team-pill').textContent = h.name + '’s Turn · Speak & Tap to Unlock Slingshot!';
    $('q-team-pill').style.background = h.color;
    $('q-prompt').textContent = promptText;
    var box = $('q-choices');
    box.innerHTML = opts.map(function (o) {
      return '<button class="q-choice-btn" data-ans="' + esc(o) + '">' + esc(o) + '</button>';
    }).join('');
    box.querySelectorAll('.q-choice-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var picked = btn.getAttribute('data-ans');
        if (picked === correct) {
          btn.classList.add('correct');
          SlingAudio.win();
          setTimeout(function () {
            $('screen-question').classList.remove('open');
            $('screen-question').setAttribute('aria-hidden', 'true');
            state.waitingForQuestion = false;
            engine.setCanAim(true);
            updatePowerBar();
            showToast('SLINGSHOT UNLOCKED! Drag back & fire!');
          }, 520);
        } else {
          SlingAudio.wrong();
          btn.classList.add('soft-wrong', 'wobble');
          setTimeout(function () { btn.classList.remove('wobble'); }, 380);
        }
      });
    });

    $('screen-question').classList.add('open');
    $('screen-question').setAttribute('aria-hidden', 'false');
  }

  var podiumAwardRunId = 0;

  function startStage(lvIdx) {
    podiumAwardRunId++;
    var xpBtn = $('btn-podium-xp');
    if (xpBtn) xpBtn.disabled = false;
    state.levelIdx = lvIdx % window.SLING_LEVELS.length;
    var lv = window.SLING_LEVELS[state.levelIdx];
    $('hud-stage-label').textContent = lv.name;
    document.body.classList.remove('phase-lobby');
    document.body.classList.remove('phase-podium');
    if (engine.setPodiumMode) engine.setPodiumMode(false);
    $('screen-lobby').classList.add('hidden');
    $('screen-podium').classList.add('hidden');
    engine.loadLevel(state.levelIdx, state.turnIdx);
    renderTeamHud();
    if (state.mode === 'classroom') {
      state.waitingForQuestion = true;
      engine.setCanAim(false);
      updatePowerBar();
      setTimeout(openQuestionGate, 1300);
    } else {
      state.waitingForQuestion = false;
      engine.setCanAim(true);
      updatePowerBar();
    }
  }

  function showPodium(shotsUsed, winnerTeamIdx) {
    SlingAudio.fanfare();
    var lv = window.SLING_LEVELS[state.levelIdx];
    var stars = shotsUsed <= lv.parShots ? 3 : (shotsUsed <= lv.parShots + 2 ? 2 : 1);
    var heroes = engine.getHeroes();
    var winHero = (winnerTeamIdx != null && heroes[winnerTeamIdx]) ? heroes[winnerTeamIdx] : heroes[state.turnIdx];
    $('podium-kicker').textContent = state.raceMode
      ? (winHero.name + ' Cleared Their Own Fortress First in ' + shotsUsed + ' Shots!')
      : ('Fortress Conquered in ' + shotsUsed + ' Shots!');
    $('podium-title').textContent = state.raceMode
      ? (winHero.name + ' Wins the 4-Fortress Race!')
      : (lv.name + ' Cleared!');
    var starSvg = '<svg class="star-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    var dimSvg = '<svg class="star-svg dim" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    $('podium-stars').innerHTML = (stars >= 1 ? starSvg : dimSvg) + (stars >= 2 ? starSvg : dimSvg) + (stars >= 3 ? starSvg : dimSvg);

    var stats = engine.getRaceSummary ? engine.getRaceSummary() : [];
    var ranked = heroes.slice(0, state.teamCount).map(function (h, i) {
      var rs = stats[i] || { alive: 0, total: 5 };
      return { teamIdx: i, hero: h, score: state.scores[i], cleared: rs.total - rs.alive, total: rs.total, won: (state.raceMode && i === winnerTeamIdx) };
    }).sort(function (a, b) {
      if (a.won !== b.won) return a.won ? -1 : 1;
      if (b.cleared !== a.cleared) return b.cleared - a.cleared;
      return b.score - a.score;
    });

    document.body.classList.add('phase-podium');
    if (engine.setPodiumMode) {
      engine.setPodiumMode(true, ranked.map(function (r) { return r.teamIdx; }));
    }

    $('podium-standings').innerHTML = ranked.map(function (r, idx) {
      return (
        '<div class="stand-card' + (idx === 0 ? ' first' : '') + '" style="--tc:' + r.hero.color + '">' +
          '<span class="stand-rank">#' + (idx + 1) + (idx === 0 ? ' CHAMPION' : '') + '</span>' +
          '<img src="' + r.hero.img + '" alt="' + esc(r.hero.name) + '">' +
          '<strong>' + esc(r.hero.name) + '</strong>' +
          (state.raceMode ? '<span class="stand-imps">' + r.cleared + '/' + r.total + ' Imps</span>' : '') +
          '<span class="stand-score">' + r.score + '</span>' +
        '</div>'
      );
    }).join('');

    $('btn-podium-next').textContent = state.levelIdx < window.SLING_LEVELS.length - 1 ? 'Next Fortress' : 'Play From Stage 1';
    $('screen-podium').classList.remove('hidden');
  }

  /* ---- Wire Controls ---- */
  $('squad-select').querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.squad = b.getAttribute('data-squad');
      engine.setSquad(state.squad);
      $('squad-select').querySelectorAll('.seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderLobbyRoster();
      renderTeamHud();
      updatePowerBar();
    });
  });

  var shuffleBtn = $('btn-shuffle-kids');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', function () {
      if (state.squad !== 'kids') {
        state.squad = 'kids';
        engine.setSquad('kids');
        $('squad-select').querySelectorAll('.seg-btn').forEach(function (x) {
          x.classList.toggle('active', x.getAttribute('data-squad') === 'kids');
        });
      }
      engine.shuffleKids();
      SlingAudio.win();
      renderLobbyRoster();
      renderTeamHud();
      updatePowerBar();
      showToast('Switched to 4 new Class Heroes!');
    });
  }

  $('mode-select').querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.mode = b.getAttribute('data-mode');
      $('mode-select').querySelectorAll('.seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });

  $('teams-select').querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.teamCount = parseInt(b.getAttribute('data-teams'), 10);
      $('teams-select').querySelectorAll('.seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });

  var raceRow = $('race-select');
  if (raceRow) {
    raceRow.querySelectorAll('.seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.raceMode = b.getAttribute('data-race') === '1';
        engine.setRaceMode(state.raceMode);
        raceRow.querySelectorAll('.seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
  }

  $('set-select').addEventListener('change', function () {
    state.setId = $('set-select').value;
  });

  $('btn-start-game').addEventListener('click', function () {
    state.scores = [0, 0, 0, 0];
    state.turnIdx = 0;
    loadQuestions();
    SlingAudio.win();
    startStage(state.levelIdx);
  });

  $('btn-ask-now').addEventListener('click', openQuestionGate);
  var gearBtn = $('btn-shop-gear');
  if (gearBtn) {
    gearBtn.addEventListener('click', function () {
      var next = engine.cycleActiveGear();
      SlingAudio.win();
      updatePowerBar();
      showToast('Shop Gear Equipped: ' + next.label + ' (' + next.perk + ')');
    });
  }
  $('btn-q-speak').addEventListener('click', function () {
    if (state.currentQ) SlingAudio.speak(state.currentQ.q || state.currentQ.prompt || '');
  });
  $('btn-lobby').addEventListener('click', function () {
    $('screen-question').classList.remove('open');
    $('screen-podium').classList.add('hidden');
    $('screen-lobby').classList.remove('hidden');
    document.body.classList.remove('phase-podium');
    document.body.classList.add('phase-lobby');
    if (engine.setPodiumMode) engine.setPodiumMode(false);
    engine.setCanAim(false);
  });
  $('btn-pan-fort').addEventListener('click', function () { engine.peekFortress(); });
  $('btn-restart').addEventListener('click', function () { startStage(state.levelIdx); });
  $('btn-music').addEventListener('click', function () {
    var on = SlingAudio.toggleMusic();
    $('btn-music').classList.toggle('active', on);
  });
  if (window.EAAGameHost && typeof window.EAAGameHost.bindFullscreenButton === 'function') {
    window.EAAGameHost.bindFullscreenButton($('btn-full'), { syncLabel: false });
  } else {
    $('btn-full').addEventListener('click', function () {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      else document.exitFullscreen().catch(function () {});
    });
  }
  $('btn-podium-replay').addEventListener('click', function () {
    startStage(state.levelIdx);
  });
  $('btn-podium-next').addEventListener('click', function () {
    startStage((state.levelIdx + 1) % window.SLING_LEVELS.length);
  });
  $('btn-podium-xp').addEventListener('click', function () {
    SlingAudio.fanfare();
    var btn = $('btn-podium-xp');
    var runId = window.EAAGameHost
      ? window.EAAGameHost.createRunId('slingshot2d', 's' + state.levelIdx, podiumAwardRunId)
      : ('s' + state.levelIdx + '-r' + podiumAwardRunId);
    var awarded = { queued: 0, amount: 15, toastText: 'Celebrated! Open Class Board to sync cohort XP.' };
    try {
      if (window.EAAGameHost && typeof window.EAAGameHost.awardClassXp === 'function') {
        awarded = window.EAAGameHost.awardClassXp({
          source: 'slingshot2d',
          gameTitle: 'Lantern Slingshot Pro',
          reason: 'Lantern Slingshot Pro — Stage ' + (state.levelIdx + 1),
          amount: 15,
          icon: '🏹',
          runId: runId
        });
      }
    } catch (e) {}
    if (btn) btn.disabled = true;
    showToast(awarded.toastText);
  });

  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space') {
      e.preventDefault();
      engine.triggerPower();
    }
  });

  // Boot
  populateSets();
  renderLobbyRoster();
  renderStageGrid();
  engine.loadLevel(0, 0);
  var urlParams = new URLSearchParams(window.location.search);
  var reqSquad = urlParams.get('squad');
  if (reqSquad === 'monsters' || reqSquad === 'animals' || reqSquad === 'kids') {
    state.squad = reqSquad;
    engine.setSquad(reqSquad);
    $('squad-select').querySelectorAll('.seg-btn').forEach(function (x) {
      x.classList.toggle('active', x.getAttribute('data-squad') === reqSquad);
    });
    renderLobbyRoster();
  }
  if (urlParams.get('autostart') === '1') {
    if (urlParams.get('mode') === 'arcade') state.mode = 'arcade';
    loadQuestions();
    startStage(parseInt(urlParams.get('stage') || '0', 10) || 0);
  }
  if (urlParams.get('podium') === '1') {
    state.scores = [4850, 3600, 2900, 2150];
    document.body.classList.remove('phase-lobby');
    $('screen-lobby').classList.add('hidden');
    setTimeout(function () { showPodium(2, 0); }, 900);
  }
})();
