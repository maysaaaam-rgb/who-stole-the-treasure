/**
 * ENGLISH ADVENTURE ACADEMY — GAMES COLLECTION XP BRIDGE (js/games-points-bridge.js)
 *
 * Thin browser shell over `window.EAAGameXpInbox` (`js/game-xp-inbox.js`).
 * Drains `localStorage['eaa_games_points_inbox']` into `window.schoolStore.giveXP(...)`
 * (which already handles single-write cloud persistence via the XP Ledger) and shows a toast.
 */
(function (root) {
  'use strict';

  var INBOX_KEY = (root.EAAGameXpInbox && root.EAAGameXpInbox.INBOX_KEY) || 'eaa_games_points_inbox';
  var CHANNEL_NAME = (root.EAAGameXpInbox && root.EAAGameXpInbox.CHANNEL_NAME) || 'eaa_games_xp';
  var draining = false;

  function getStore() {
    return root.schoolStore || root.store || null;
  }

  function showAwardToast(totalXp, pupilCount, gameTitle) {
    if (typeof document === 'undefined' || !document.body) return;
    var existing = document.getElementById('eaa-games-xp-bridge-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.id = 'eaa-games-xp-bridge-toast';
    toast.setAttribute('role', 'status');
    toast.style.cssText =
      'position:fixed;bottom:24px;right:24px;z-index:999999;display:flex;align-items:center;gap:12px;' +
      'padding:14px 20px;border-radius:18px;background:rgba(15,23,42,0.94);border:2px solid #10b981;' +
      'border-bottom:5px solid #047857;color:#f8fafc;font-family:"Plus Jakarta Sans",system-ui,sans-serif;' +
      'font-weight:800;font-size:0.95rem;box-shadow:0 18px 40px rgba(0,0,0,0.55);backdrop-filter:blur(14px);' +
      'transform:translateY(16px);opacity:0;transition:transform 0.25s cubic-bezier(0.175,0.885,0.32,1.275),opacity 0.2s ease;';

    var badge = document.createElement('span');
    badge.textContent = '🎮';
    badge.style.cssText = 'font-size:1.5rem;line-height:1;';

    var txt = document.createElement('div');
    var titleSpan = document.createElement('div');
    titleSpan.style.cssText = 'color:#34d399;font-size:1rem;font-weight:900;';
    titleSpan.textContent = '+' + totalXp + ' XP added to Class Board!';
    var subSpan = document.createElement('div');
    subSpan.style.cssText = 'color:#cbd5e1;font-size:0.8rem;font-weight:700;margin-top:2px;';
    subSpan.textContent = pupilCount + (pupilCount === 1 ? ' pupil' : ' pupils') + (gameTitle ? ' · ' + gameTitle : '');

    txt.appendChild(titleSpan);
    txt.appendChild(subSpan);
    toast.appendChild(badge);
    toast.appendChild(txt);
    document.body.appendChild(toast);

    requestAnimationFrame(function () {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    try {
      if (root.classSoundboard && typeof root.classSoundboard.playCoinReward === 'function') {
        root.classSoundboard.playCoinReward();
      }
    } catch (e) {}

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(function () { if (toast.parentNode) toast.remove(); }, 280);
    }, 4500);
  }

  var heldShown = 0;
  async function drainInbox() {
    if (draining) return { processed: 0, totalXp: 0 };
    var store = getStore();
    var inboxMod = root.EAAGameXpInbox;
    if (!store || typeof store.giveXP !== 'function' || !inboxMod) {
      return { processed: 0, totalXp: 0 };
    }

    draining = true;
    var held = 0;
    try {
      // Single-write path: store.giveXP already persists student + transaction once via XP Ledger.
      var result = inboxMod.drainGameInbox({
        getStudent: function (id) { return store.getStudent ? store.getStudent(id) : null; },
        award: function (entry, student) {
          // Won on the board outside lesson time: it stays in the inbox until the teacher decides (js/xp-guard.js).
          if (root.EAAXpGuard && !root.EAAXpGuard.allowGame(entry)) { held++; return { success: false, held: true }; }
          return store.giveXP(
            student.id,
            entry.amount,
            entry.reason || 'Classroom Game Reward',
            'Games Collection',
            {
              id: 'tx_' + entry.id,
              sourceId: entry.id,
              type: 'game',
              category: 'positive',
              icon: entry.icon || '🎮',
              classId: entry.classId || student.classId || null
            }
          );
        }
      });

      if (result.processed > 0) {
        showAwardToast(result.totalXp, result.processed, result.lastGameTitle);
      }

      if (held > heldShown && root.showNotification) root.showNotification('XP is closed now. This game XP waits for your teacher.', 'info');
      heldShown = held;

      return { processed: result.processed, totalXp: result.totalXp };
    } finally {
      draining = false;
    }
  }

  function scheduleDrain(delayMs) {
    setTimeout(function () { drainInbox().catch(function () {}); }, delayMs || 120);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', function () { scheduleDrain(80); });
    window.addEventListener('storage', function (ev) {
      if (!ev || ev.key === INBOX_KEY) scheduleDrain(60);
    });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') scheduleDrain(80);
      });
    }
    window.addEventListener('eaa:teacher-unlocked', function () { scheduleDrain(400); });
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        var bc = new BroadcastChannel(CHANNEL_NAME);
        bc.onmessage = function () { scheduleDrain(50); };
      } catch (e) {}
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { scheduleDrain(900); });
    } else {
      scheduleDrain(900);
    }
  }

  root.GamesPointsBridge = {
    drain: drainInbox,
    INBOX_KEY: INBOX_KEY
  };
})(typeof window !== 'undefined' ? window : this);
