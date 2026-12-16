/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Camp Plaza (Milestones 9–13)
   island/lantern/js/plaza.js
   Exports: window.LanternPlaza = { createPlaza }
   5 interactive Camp Plaza stations (all data via window.LanternData ONLY):
     1. Homework Board (open in Ch1)
     2. Class Wall (starters + Unit 5 book word chips, max 6 words, teacher approval)
     3. Scoreboard (Teams, Classes, Top 5 Pupils, Most Improved — never shows "last")
     4. Shop & Changing Booth (locked until Ch1 done, live 3D gear sync)
     5. Sports Field Gate (locked until Ch1 done, lazy-loads lantern/sports.html)
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var WALL_STARTERS = ['Today I', 'I like', 'I can', 'My favourite is'];
  var WALL_WORDS = {
    4: ['knight', 'studio', 'composer', 'buzz', 'eagle', 'voices', 'record', 'artist', 'deaf', 'music'],
    3: ['pharaoh', 'chariot', 'spacecraft', 'ancient', 'future', 'objects', 'strange', 'Earth', 'scared', 'story']
  };

  function createPlaza(opts) {
    opts = opts || {};
    var grade = opts.grade === 3 ? 3 : 4;
    var data = root.LanternData;
    var overlay = null;
    var isOpenFlag = false;
    var activeTab = 'homework';
    var unlockCelebrated = false;

    function ensureOverlay() {
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'ln-plaza-modal';
      overlay.className = 'ln-plaza-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Camp Plaza');
      overlay.hidden = true;
      overlay.innerHTML = [
        '<div class="ln-plaza-card">',
        '  <div class="ln-plaza-head">',
        '    <h2 class="ln-plaza-title">🏕️ Camp Plaza</h2>',
        '    <div class="ln-plaza-head-r">',
        '      <span class="ln-menu-stat-chip">🪙 <strong id="ln-plaza-coins">240</strong></span>',
        '      <button type="button" class="ln-spell-close" id="ln-plaza-close" aria-label="Close Camp Plaza">✕</button>',
        '    </div>',
        '  </div>',
        '  <div class="ln-plaza-tabs" role="tablist">',
        '    <button type="button" class="ln-tab-btn" data-pz="homework">📋 Homework</button>',
        '    <button type="button" class="ln-tab-btn" data-pz="wall">🧱 Class Wall</button>',
        '    <button type="button" class="ln-tab-btn" data-pz="scoreboard">🏆 Season 2 Cup</button>',
        '    <button type="button" class="ln-tab-btn" data-pz="shop">🛍️ Shop &amp; Booth</button>',
        '    <button type="button" class="ln-tab-btn" data-pz="sports">⚽ Sports Gate</button>',
        '  </div>',
        '  <div class="ln-plaza-body" id="ln-plaza-body"></div>',
        '</div>'
      ].join('\n');
      document.body.appendChild(overlay);

      overlay.querySelector('#ln-plaza-close').addEventListener('click', function () {
        if (opts.onTap) opts.onTap();
        close();
      });
      var btns = overlay.querySelectorAll('[data-pz]');
      for (var i = 0; i < btns.length; i++) {
        (function (b) {
          b.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            renderTab(b.getAttribute('data-pz'));
          });
        })(btns[i]);
      }
      return overlay;
    }

    function updateCoinsBadge() {
      if (!overlay || !data) return;
      var el = overlay.querySelector('#ln-plaza-coins');
      if (el) el.textContent = String(data.getCoins());
    }

    function renderLockCard(body, title, icon) {
      body.innerHTML = [
        '<div class="ln-lock-box">',
        '  <div class="ln-lock-ico" aria-hidden="true">🔒 ' + icon + '</div>',
        '  <h3>' + title + '</h3>',
        '  <p class="ln-lock-note">Finish Chapter 1 to open!</p>',
        '  <p class="ln-lock-sub">Collect all 5 Map Pieces on the loop path to unlock this Camp Plaza gate.</p>',
        '</div>'
      ].join('');
    }

    function renderHomework(body) {
      var list = data ? data.getHomework() : [];
      var html = '<div class="ln-hw-list">';
      for (var i = 0; i < list.length; i++) {
        var h = list[i];
        html += '<button type="button" class="ln-hw-note' + (h.done ? ' done' : '') + '" data-hw="' + h.id + '">' +
          '<span class="ln-hw-tick">' + (h.done ? '✅' : '⬜') + '</span>' +
          '<span class="ln-hw-copy"><strong>' + h.title + '</strong><small>' + h.due + (h.done ? ' · Ready to claim!' : ' · Complete on island') + '</small></span>' +
          '</button>';
      }
      html += '</div><p class="ln-wall-msg" id="ln-hw-msg" hidden></p>';
      body.innerHTML = html;
      var notes = body.querySelectorAll('[data-hw]');
      for (var j = 0; j < notes.length; j++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            var res = data.markHomeworkDone(btn.getAttribute('data-hw'));
            renderHomework(body);
            var msg = body.querySelector('#ln-hw-msg');
            if (msg && res && !res.ok && res.message) {
              msg.textContent = '💡 ' + res.message;
              msg.hidden = false;
            }
          });
        })(notes[j]);
      }
    }

    function renderWall(body) {
      var posts = data ? data.getWallPosts() : [];
      var words = WALL_WORDS[grade] || WALL_WORDS[4];
      var chosenStarter = WALL_STARTERS[0];
      var chosenWords = [];

      function paint() {
        var sentence = (chosenStarter + (chosenWords.length ? ' ' + chosenWords.join(' ') : '')).trim();
        var wordCount = sentence.split(/\s+/).filter(Boolean).length;
        var html = [
          '<div class="ln-wall-builder">',
          '  <div class="ln-wall-preview" id="ln-wall-preview">' + sentence + ' <small>(' + wordCount + '/6 words)</small></div>',
          '  <div class="ln-wall-row">',
          WALL_STARTERS.map(function (st) {
            return '<button type="button" class="ln-chip-btn' + (st === chosenStarter ? ' active' : '') + '" data-st="' + st + '">' + st + '…</button>';
          }).join(''),
          '  </div>',
          '  <div class="ln-wall-row">',
          words.map(function (w) {
            return '<button type="button" class="ln-chip-btn word" data-wd="' + w + '">' + w + '</button>';
          }).join(''),
          '  </div>',
          '  <div class="ln-wall-actions">',
          '    <button type="button" class="ln-btn ln-btn-blue" id="ln-wall-clear">↺ Clear</button>',
          '    <button type="button" class="ln-btn ln-btn-green" id="ln-wall-send">✉️ Post to Teacher</button>',
          '  </div>',
          '  <p class="ln-wall-msg" id="ln-wall-msg" hidden></p>',
          '</div>',
          '<div class="ln-wall-notes">',
          (posts.length ? posts.map(function (p, idx) {
            return '<div class="ln-wall-card team-' + p.team + '">' +
              '<p class="ln-wall-text">"' + p.text + '"</p>' +
              '<div class="ln-wall-foot"><span>' + p.author + '</span>' +
              '<div class="ln-wall-reacts">' +
              '<button type="button" class="ln-react-btn" data-ri="' + idx + '" data-rk="star">⭐ ' + p.reactions.star + '</button>' +
              '<button type="button" class="ln-react-btn" data-ri="' + idx + '" data-rk="clap">👏 ' + p.reactions.clap + '</button>' +
              '<button type="button" class="ln-react-btn" data-ri="' + idx + '" data-rk="heart">❤️ ' + p.reactions.heart + '</button>' +
              '</div></div></div>';
          }).join('') : '<div class="ln-wall-card"><p class="ln-wall-text">No class wall sentences approved yet — build and post yours above!</p></div>'),
          '</div>'
        ].join('');
        body.innerHTML = html;

        body.querySelectorAll('[data-st]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            chosenStarter = b.getAttribute('data-st');
            chosenWords = [];
            paint();
          });
        });
        body.querySelectorAll('[data-wd]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            var cur = (chosenStarter + ' ' + chosenWords.join(' ')).trim().split(/\s+/).filter(Boolean).length;
            if (cur < 6) {
              chosenWords.push(b.getAttribute('data-wd'));
              paint();
            }
          });
        });
        body.querySelector('#ln-wall-clear').addEventListener('click', function () {
          if (opts.onTap) opts.onTap();
          chosenWords = [];
          paint();
        });
        body.querySelector('#ln-wall-send').addEventListener('click', function () {
          if (opts.onTap) opts.onTap();
          var res = data.postSentence(chosenStarter + ' ' + chosenWords.join(' '));
          var msg = body.querySelector('#ln-wall-msg');
          if (msg) {
            msg.textContent = res.message || 'Sent to your teacher! ✉️';
            msg.hidden = false;
          }
          if (opts.onCorrect) opts.onCorrect();
        });
        body.querySelectorAll('.ln-react-btn').forEach(function (b) {
          b.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            var idx = parseInt(b.getAttribute('data-ri'), 10);
            var rk = b.getAttribute('data-rk');
            if (posts[idx] && posts[idx].reactions) {
              posts[idx].reactions[rk]++;
              paint();
            }
          });
        });
      }
      paint();
    }

    function renderScoreboard(body) {
      var sb = data ? data.getScoreboard() : null;
      if (!sb) return;
      var s2 = (data && typeof data.getSeason2Status === 'function') ? data.getSeason2Status(opts.team) : null;
      var subTab = 'teams';
      function paint() {
        var medals = ['🥇', '🥈', '🥉', '⭐'];
        var rowsHtml = '';
        if (subTab === 'teams') {
          var sortedTeams = sb.teams.slice().sort(function (a, b) { return b.points - a.points; });
          var maxT = Math.max.apply(null, sortedTeams.map(function (t) { return t.points; })) || 100;
          rowsHtml = sortedTeams.map(function (t, i) {
            var pct = Math.round((t.points / maxT) * 100);
            var isMine = s2 && t.team === s2.myTeam;
            return '<div class="ln-sb-row' + (isMine ? ' my-squad' : '') + '"><span class="ln-sb-rank">' + (medals[i] || '⭐') + '</span>' +
              '<div class="ln-sb-bar-wrap"><div class="ln-sb-label"><strong>' + (t.icon ? (t.icon + ' ') : '') + t.name + (isMine ? ' <span class="ln-sb-you-tag">YOU</span>' : '') + '</strong><span>' + t.points + ' pts</span></div>' +
              '<div class="ln-sb-track"><div class="ln-sb-fill team-' + t.team + '" style="width:' + pct + '%"></div></div></div></div>';
          }).join('');
        } else if (subTab === 'classes') {
          if (!sb.classes || !sb.classes.length) {
            rowsHtml = '<div class="ln-wall-card"><p class="ln-wall-text">🏕️ Practice Mode — open Lantern Island from the Class Board to view live class standings.</p></div>';
          } else {
            var sortedClasses = sb.classes.slice().sort(function (a, b) { return b.points - a.points; });
            var maxC = Math.max.apply(null, sortedClasses.map(function (c) { return c.points; })) || 200;
            rowsHtml = sortedClasses.map(function (c, i) {
              var pct = Math.round((c.points / maxC) * 100);
              return '<div class="ln-sb-row"><span class="ln-sb-rank">' + (medals[i] || '⭐') + '</span>' +
                '<div class="ln-sb-bar-wrap"><div class="ln-sb-label"><strong>' + c.name + '</strong><span>' + c.points + ' pts</span></div>' +
                '<div class="ln-sb-track"><div class="ln-sb-fill" style="width:' + pct + '%"></div></div></div></div>';
            }).join('');
          }
        } else if (subTab === 'pupils') {
          if (!sb.topPupils || !sb.topPupils.length) {
            rowsHtml = '<div class="ln-wall-card"><p class="ln-wall-text">🏕️ Practice Mode — session points earned today: <strong>' + (sb.myPlace ? sb.myPlace.points : 0) + ' pts</strong>.</p></div>';
          } else {
            rowsHtml = sb.topPupils.map(function (p, i) {
              return '<div class="ln-sb-row"><span class="ln-sb-rank">' + (medals[i] || '⭐') + '</span>' +
                '<span class="ln-sb-ava">' + p.avatar + '</span>' +
                '<strong>' + p.name + '</strong><span class="ln-sb-pts">' + p.points + ' pts</span></div>';
            }).join('') + '<div class="ln-sb-me">✨ Your place: <strong>#' + sb.myPlace.place + '</strong> (' + sb.myPlace.points + ' pts)</div>';
          }
        } else {
          rowsHtml = (sb.mostImproved && sb.mostImproved.length) ? sb.mostImproved.map(function (m, i) {
            return '<div class="ln-sb-row"><span class="ln-sb-rank">' + (medals[i] || '🌟') + '</span>' +
              '<strong>' + m.name + '</strong><span class="ln-sb-pts">' + m.gain + '</span></div>';
          }).join('') : '<div class="ln-wall-card"><p class="ln-wall-text">Keep lighting lanterns and practicing spelling to climb the board!</p></div>';
        }

        var bannerHtml = s2 ? [
          '<div class="ln-s2-banner">',
          '  <div class="ln-s2-banner-top">',
          '    <span class="ln-s2-title">' + (s2.practiceMode ? '🏕️ Practice Mode' : ('🏆 ' + s2.name)) + '</span>',
          '    <span class="ln-s2-week">' + (s2.practiceMode ? 'Solo Session' : ('Week ' + s2.weekNum + ' / ' + s2.totalWeeks)) + '</span>',
          '  </div>',
          '  <div class="ln-s2-goal-row">',
          '    <span>Weekly Lantern Goal: <strong>' + s2.weeklyEarned + ' / ' + s2.weeklyGoal + ' pts</strong></span>',
          '    <span>' + s2.weeklyPct + '%</span>',
          '  </div>',
          '  <div class="ln-s2-track"><div class="ln-s2-fill" style="width:' + s2.weeklyPct + '%"></div></div>',
          '  <div class="ln-s2-meta">',
          '    <span>🔥 Light lanterns in a row for <strong>x2 / x3</strong> Squad Bonus!</span>',
          (s2.sessionPoints > 0 ? '    <span class="ln-s2-session">+' + s2.sessionPoints + ' pts today!</span>' : ''),
          '  </div>',
          '</div>'
        ].join('') : '';

        body.innerHTML = [
          bannerHtml,
          '<div class="ln-sb-subtabs">',
          '  <button type="button" class="ln-chip-btn' + (subTab === 'teams' ? ' active' : '') + '" data-sb="teams">4 Squads</button>',
          '  <button type="button" class="ln-chip-btn' + (subTab === 'classes' ? ' active' : '') + '" data-sb="classes">Classes</button>',
          '  <button type="button" class="ln-chip-btn' + (subTab === 'pupils' ? ' active' : '') + '" data-sb="pupils">Top 5</button>',
          '  <button type="button" class="ln-chip-btn' + (subTab === 'improved' ? ' active' : '') + '" data-sb="improved">Most Improved</button>',
          '</div>',
          '<div class="ln-sb-list">' + rowsHtml + '</div>'
        ].join('');

        body.querySelectorAll('[data-sb]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (opts.onTap) opts.onTap();
            subTab = b.getAttribute('data-sb');
            paint();
          });
        });
      }
      paint();
    }

    function renderShop(body) {
      if (!data.isChapterDone(1)) {
        renderLockCard(body, 'Shop & Changing Booth', '🛍️');
        return;
      }
      var items = data.getShop();
      var eq = data.getEquipped();
      var html = '<div class="ln-pz-shop-grid">';
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var worn = it.slot && eq[it.slot] === it.id;
        var label = worn ? '✓ Wearing' : (it.owned ? 'Wear' : (it.disabled ? 'Opened!' : ('🪙 ' + it.price)));
        html += '<div class="ln-pz-item">' +
          '<div class="ln-pz-item-ico">' + it.icon + '</div>' +
          '<strong>' + it.name + '</strong>' +
          (it.note ? '<small class="ln-pz-note">' + it.note + '</small>' : '') +
          '<button type="button" class="ln-btn ' + (worn ? 'ln-btn-blue' : 'ln-btn-green') + ' ln-pz-buy" data-buy="' + it.id + '"' + (it.disabled ? ' disabled' : '') + '>' + label + '</button>' +
          '</div>';
      }
      html += '</div><p class="ln-wall-msg" id="ln-shop-msg" hidden></p>';
      body.innerHTML = html;

      body.querySelectorAll('[data-buy]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (opts.onTap) opts.onTap();
          var id = b.getAttribute('data-buy');
          var item = items.find(function (x) { return x.id === id; });
          var msg = body.querySelector('#ln-shop-msg');
          if (item && item.owned && !item.realPrize && !item.weeklyLimit) {
            data.equipItem(id);
            if (opts.onGearChange) opts.onGearChange(data.getEquipped());
            renderShop(body);
            return;
          }
          var res = data.buyItem(id);
          updateCoinsBadge();
          if (res.ok) {
            if (opts.onCorrect) opts.onCorrect();
            if (item && !item.realPrize && !item.weeklyLimit) {
              data.equipItem(id);
              if (opts.onGearChange) opts.onGearChange(data.getEquipped());
            }
            renderShop(body);
            var m2 = body.querySelector('#ln-shop-msg');
            if (m2) {
              m2.textContent = item.realPrize ? ('🎉 ' + item.note) : (item.weeklyLimit ? '🎁 Weekly Mystery Box opened! +25 bonus stars!' : ('✨ Equipped ' + item.name + '!'));
              m2.hidden = false;
            }
          } else if (msg) {
            msg.textContent = '💡 Keep lighting lanterns to earn more coins!';
            msg.hidden = false;
          }
        });
      });
    }

    function renderSports(body) {
      if (!data.isChapterDone(1)) {
        renderLockCard(body, 'Sports Field Gate', '⚽');
        return;
      }
      var qs = root.location ? (root.location.search || '') : '';
      var base = 'lantern/sports.html' + (qs ? (qs + '&') : '?');
      body.innerHTML = [
        '<div class="ln-sports-gate">',
        '  <h3>⚽ Welcome to the Sports Field!</h3>',
        '  <p>Answer a Unit 5 question right to earn your kick, serve, or cannon shot! Solo practice — no pressure, no timers.</p>',
        '  <div class="ln-sports-cards">',
        '    <a class="ln-btn ln-btn-green" href="' + base + 'sport=football">⚽ Penalty Football</a>',
        '    <a class="ln-btn ln-btn-green" href="' + base + 'sport=volleyball">🏐 Beach Volleyball</a>',
        '    <a class="ln-btn ln-btn-green" href="' + base + 'sport=cannon">🎯 Monster Cannon</a>',
        '  </div>',
        '</div>'
      ].join('');
    }

    function renderTab(tab) {
      activeTab = tab || 'homework';
      var el = ensureOverlay();
      updateCoinsBadge();
      var btns = el.querySelectorAll('[data-pz]');
      for (var i = 0; i < btns.length; i++) {
        var k = btns[i].getAttribute('data-pz');
        var locked = (k === 'shop' || k === 'sports') && data && !data.isChapterDone(1);
        btns[i].classList.toggle('active', k === activeTab);
        btns[i].classList.toggle('locked', locked);
      }
      var body = el.querySelector('#ln-plaza-body');
      if (activeTab === 'homework') renderHomework(body);
      else if (activeTab === 'wall') renderWall(body);
      else if (activeTab === 'scoreboard') renderScoreboard(body);
      else if (activeTab === 'shop') renderShop(body);
      else if (activeTab === 'sports') renderSports(body);
    }

    function open(tab) {
      var el = ensureOverlay();
      isOpenFlag = true;
      document.body.classList.add('ln-dialog-open');
      el.hidden = false;
      el.classList.add('open');
      renderTab(tab || 'homework');
      if (data && data.isChapterDone(1) && !unlockCelebrated) {
        unlockCelebrated = true;
        if (opts.onUnlockCelebrate) opts.onUnlockCelebrate();
      }
    }

    function close() {
      isOpenFlag = false;
      if (overlay) {
        overlay.classList.remove('open');
        overlay.hidden = true;
      }
      document.body.classList.remove('ln-dialog-open');
    }

    return {
      open: open,
      close: close,
      isOpen: function () { return isOpenFlag; }
    };
  }

  root.LanternPlaza = { createPlaza: createPlaza };
})(window);
