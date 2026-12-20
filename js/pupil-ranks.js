/* ═══════════════════════════════════════════════════════════════
   Pupil Ranks — island adventure levels for every pupil (Claude, 29 Nov 2026)
   Chosen by the teacher: 10 ranks up to 5,000 XP, island names, shown on the
   Class Board cards, the Give XP page and the Shop / Studio.
   A level-up shows a celebration and gives a coin bonus (once per rank).
   5-tier Shop stall ladder: Starter (1), Explorer (3, +auras),
   Adventurer (5), Legend (7), Mythic (9).
   XP used: the pupil's lifetime XP (active + archived), like the old monster levels.
   Exports window.PupilRanks.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  /* Pupil display name on screen: given name + first letter of the surname, e.g. "Deniz K." (teacher request, 29 Nov 2026).
     Display only: firstName / lastName in the data are never changed. opt.firstWord: only the first word of the given name. */
  root.EAAPupilName = function (s, opt) {
    if (!s) return 'Pupil';
    var given = String(s.firstName || String(s.name || '').trim().split(/\s+/)[0] || '').trim();
    if (!given) return 'Pupil';
    if (/^Pupil \d+$/.test(given) || /^Pupil \d+$/.test(String(s.name || ''))) return given;
    if (opt && opt.firstWord) given = given.split(/\s+/)[0];
    var last = String(s.lastName || '').trim();
    if (!last && s.name) { var parts = String(s.name).trim().split(/\s+/); if (parts.length > 1) last = parts[parts.length - 1]; }
    if (!last) return given;
    return given + ' ' + last.charAt(0).toLocaleUpperCase('tr-TR') + '.';
  };

  var PP = root.PupilProgression || null;
  var RANKS = (PP && PP.RANKS) || [
    { level: 1, name: 'Deckhand', xp: 0 },
    { level: 2, name: 'Beachcomber', xp: 100 },
    { level: 3, name: 'Explorer', xp: 250 },
    { level: 4, name: 'Map Reader', xp: 450 },
    { level: 5, name: 'Trailblazer', xp: 700 },
    { level: 6, name: 'Lantern Keeper', xp: 1000 },
    { level: 7, name: 'Navigator', xp: 1500 },
    { level: 8, name: 'First Mate', xp: 2200 },
    { level: 9, name: 'Captain', xp: 3200 },
    { level: 10, name: 'Island Legend', xp: 5000 }
  ];
  /* What a rank opens in the Shop (single source of truth in js/pupil-progression.js) */
  var UNLOCKS = {
    1: 'Lv 1 Starter Stall',
    3: 'Lv 3 Explorer Stall',
    5: 'Lv 5 Adventurer Stall',
    7: 'Lv 7 Legend Stall',
    9: 'Lv 9 Mythic Stall'
  };
  var ITEM_LEVEL_BY_RARITY = (PP && PP.ITEM_LEVEL_BY_RARITY) || { common: 1, rare: 3, epic: 5, legendary: 7, mythic: 9 };
  var EFFECT_LEVEL = (PP && PP.EFFECT_LEVEL) || 3;
  var SHOP_TIERS = (PP && PP.SHOP_TIERS) || [
    { level: 1, key: 'common',    name: 'Starter',    rankName: 'Deckhand',      price: 15, color: '#1F8A8A', ink: '#0F5257', tagline: 'Ready from Day 1' },
    { level: 3, key: 'rare',      name: 'Explorer',   rankName: 'Explorer',      price: 30, color: '#1D6FD8', ink: '#144B96', tagline: 'Cool adventure gear' },
    { level: 5, key: 'epic',      name: 'Adventurer', rankName: 'Trailblazer',   price: 55, color: '#7C3AED', ink: '#5521B5', tagline: 'Bold hero outfits' },
    { level: 7, key: 'legendary', name: 'Legend',     rankName: 'Navigator',     price: 85, color: '#B45309', ink: '#78350F', tagline: 'Rare royal treasures' },
    { level: 9, key: 'mythic',    name: 'Mythic',     rankName: 'Captain',       price: 120, color: '#BE185D', ink: '#831843', tagline: 'Grand Island dreams' }
  ];
  var COINS_PER_LEVEL = 10;   // Season 2 balance (5 Dec 2026): 10 coins per new level, no back-pay
  var SEEN_KEY = 'eaa_rank_seen_v1';

  function S() { return root.schoolStore; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function xpOf(studentId) {
    var st = S();
    try {
      var m = st && st.calculateMonsterState ? st.calculateMonsterState(studentId) : null;
      if (m && typeof m.lifetimeXP === 'number') return m.lifetimeXP;
    } catch (e) { /* fall back */ }
    try { var s = st && st.getStudent ? st.getStudent(studentId) : null; return Number(s && (s.xp != null ? s.xp : s.totalXP)) || 0; } catch (e2) { return 0; }
  }

  function rankFor(xp) {
    xp = Math.max(0, Number(xp) || 0);
    var r = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].xp) r = RANKS[i];
    var next = RANKS[r.level] || null;   // RANKS is 0-based, level is 1-based
    var pct = next ? Math.max(0, Math.min(100, Math.round((xp - r.xp) / (next.xp - r.xp) * 100))) : 100;
    var nextUnlock = null;
    for (var l = r.level + 1; l <= 10; l++) { if (UNLOCKS[l]) { nextUnlock = { level: l, what: UNLOCKS[l], name: RANKS[l - 1].name }; break; } }
    return { level: r.level, name: r.name, xp: xp, min: r.xp, next: next, toNext: next ? next.xp - xp : 0, pct: pct, nextUnlock: nextUnlock };
  }
  function rankOf(studentId) { return rankFor(xpOf(studentId)); }
  function levelOf(studentId) { return rankOf(studentId).level; }

  function tierForRarity(r) {
    var k = String(r || 'common').toLowerCase();
    for (var i = 0; i < SHOP_TIERS.length; i++) {
      if (SHOP_TIERS[i].key === k) return SHOP_TIERS[i];
    }
    return SHOP_TIERS[0];
  }

  function tierForLevel(lvl) {
    var n = Number(lvl) || 1;
    var best = SHOP_TIERS[0];
    for (var i = 0; i < SHOP_TIERS.length; i++) {
      if (SHOP_TIERS[i].level <= n) best = SHOP_TIERS[i];
    }
    return best;
  }

  function nextShopTierFor(xp) {
    xp = Math.max(0, Number(xp) || 0);
    var r = rankFor(xp);
    var currentLevel = r.level;
    if (currentLevel >= 9) return null;
    var nextTier = null;
    for (var i = 0; i < SHOP_TIERS.length; i++) {
      if (SHOP_TIERS[i].level > currentLevel) { nextTier = SHOP_TIERS[i]; break; }
    }
    if (!nextTier) return null;
    var prevTier = tierForLevel(currentLevel);
    var startXp = (RANKS[prevTier.level - 1] && RANKS[prevTier.level - 1].xp) || 0;
    var targetXp = (RANKS[nextTier.level - 1] && RANKS[nextTier.level - 1].xp) || 0;
    var xpNeeded = Math.max(0, targetXp - xp);
    var span = Math.max(1, targetXp - startXp);
    var pct = Math.max(0, Math.min(100, Math.round(((xp - startXp) / span) * 100)));
    return { tier: nextTier, xpNeeded: xpNeeded, pct: pct, currentLevel: currentLevel };
  }

  /* ───────── look ───────── */
  var CSS =
    '.pr-seal{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE7A8,#F4B860 55%,#C99A3B);color:#3B2A1A;font:900 13px/1 "Plus Jakarta Sans",system-ui,sans-serif;border:2px solid #A87A22;box-shadow:0 2px 0 rgba(59,42,26,.25)}' +
    '.pr-row{display:flex;align-items:center;justify-content:center;gap:6px;margin:4px auto 0;max-width:100%}' +
    '.pr-nm{font:800 13px/1.1 "Plus Jakarta Sans",system-ui,sans-serif;color:#3B2A1A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pr-bar{position:relative;height:8px;border-radius:99px;background:rgba(59,42,26,.14);overflow:hidden;margin:4px 8px 0;min-width:60px}' +
    '.pr-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#F4B860,#E8963B)}' +
    '.pr-to{font:700 11px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;color:#7A6248;text-align:center;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    /* Class Board cards */
    '.cb-st .pr-cb{position:relative;z-index:2;background:rgba(255,248,232,.92);border:1.5px solid #DCC596;border-radius:12px;padding:3px 6px 5px;margin:4px 6px 2px}' +
    '.cb-st.off .pr-cb{opacity:.55}' +
    '@media (min-width:1600px){.cb-st .pr-nm{font-size:14px}.cb-st .pr-seal{width:26px;height:26px;font-size:14px}}' +
    /* Shop / Studio header */
    '.pr-shop{display:inline-flex;align-items:center;gap:8px;background:#FFF8E8;border:2px solid #C99A3B;border-radius:14px;padding:4px 10px 4px 5px;color:#3B2A1A}' +
    '.pr-shop .pr-bar{width:110px;margin:3px 0 0}' +
    '.pr-shop small{display:block;font:700 11px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;color:#7A6248}' +
    /* Bazaar Rank Banner */
    '.bz-rank-card{background:linear-gradient(180deg,#FFFBF2,#FFF3DA);border:2px solid #C99A3B;border-bottom:4px solid #A87A22;border-radius:16px;padding:10px 12px;color:#3B2A1A;text-align:left;font-variant-numeric:tabular-nums}' +
    '.bz-rank-head{display:flex;align-items:center;gap:10px}' +
    '.bz-rank-seal{width:34px;height:34px;font-size:16px}' +
    '.bz-rank-meta{flex:1;min-width:0}' +
    '.bz-rank-title{font:800 15px/1.15 Fraunces,Georgia,serif;color:#3B2A1A}' +
    '.bz-rank-sub{font:700 12px/1.25 "Plus Jakarta Sans",system-ui,sans-serif;color:#5C4A38;font-variant-numeric:tabular-nums}' +
    '.bz-rank-bar{height:10px;margin:8px 0 6px;background:rgba(59,42,26,.14)}' +
    '.bz-rank-foot{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;font:700 12px/1.3 "Plus Jakarta Sans",system-ui,sans-serif;color:#5C4A38;font-variant-numeric:tabular-nums}' +
    '.bz-rank-xp-num{font-weight:900;color:#2B1D12;font-variant-numeric:tabular-nums}' +
    '.bz-rank-bonus{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;background:#F4B860;border:1.5px solid #A87A22;color:#2B1D12;font:800 11px/1.1 "Plus Jakarta Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums}' +
    /* level-up celebration */
    '#pr-up{position:fixed;inset:0;z-index:2700;display:flex;align-items:center;justify-content:center;background:rgba(15,82,87,.45);animation:prFade .25s ease-out}' +
    '@keyframes prFade{from{opacity:0}to{opacity:1}}' +
    '#pr-up .pr-card{position:relative;width:min(520px,92vw);background:#FFF8E8;border:4px solid #C99A3B;border-radius:28px;padding:26px 26px 22px;text-align:center;box-shadow:0 24px 60px rgba(59,42,26,.45);animation:prPop .5s cubic-bezier(.175,.885,.32,1.275)}' +
    '@keyframes prPop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}' +
    '#pr-up .pr-face{width:150px;height:150px;margin:-90px auto 6px;border-radius:50%;background:radial-gradient(circle,#FFF3D1,#F7C59F);border:4px solid #F4B860;overflow:hidden;box-shadow:0 0 0 10px rgba(244,184,96,.25),0 0 50px rgba(244,184,96,.8)}' +
    '#pr-up .pr-face img{width:100%;height:100%;object-fit:cover}' +
    '#pr-up h2{margin:6px 0 2px;font:800 30px/1.15 Fraunces,Georgia,serif;color:#3B2A1A}' +
    '#pr-up .pr-big{display:inline-flex;align-items:center;gap:10px;margin:8px 0;font:800 22px/1 "Plus Jakarta Sans",system-ui,sans-serif;color:#0F5257}' +
    '#pr-up .pr-big .pr-seal{width:44px;height:44px;font-size:22px}' +
    '#pr-up p{margin:6px 0;font:700 17px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;color:#5A4330}' +
    '#pr-up .pr-coins{display:inline-block;margin-top:6px;background:#F4B860;border:2px solid #A87A22;border-radius:999px;padding:8px 16px;font:900 18px/1 "Plus Jakarta Sans",system-ui,sans-serif;color:#3B2A1A}' +
    '#pr-up .pr-ok{margin-top:14px;font:800 18px/1 "Plus Jakarta Sans",system-ui,sans-serif;background:#1F8A8A;color:#fff;border:0;border-bottom:5px solid #0F5257;border-radius:16px;padding:14px 28px;cursor:pointer}' +
    '#pr-up .pr-spark{position:absolute;width:10px;height:10px;border-radius:2px;top:40%;left:50%;animation:prSpark 1.4s ease-out forwards}' +
    '@keyframes prSpark{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}';

  function addCss() {
    if (document.getElementById('pupil-ranks-css')) return;
    var st = document.createElement('style'); st.id = 'pupil-ranks-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* Small block for a card: seal + name, bar, "120 XP to Explorer" */
  function cardHtml(studentId, opts) {
    var r = rankOf(studentId);
    opts = opts || {};
    return '<div class="pr-row" title="Level ' + r.level + ' · ' + esc(r.name) + '"><span class="pr-seal">' + r.level + '</span><span class="pr-nm">' + esc(r.name) + '</span></div>' +
      '<div class="pr-bar" aria-label="' + r.pct + '% to the next level"><i style="width:' + r.pct + '%"></i></div>' +
      (opts.noTo ? '' : '<div class="pr-to">' + (r.next ? r.toNext.toLocaleString('en-US') + ' XP to ' + esc(r.next.name) : 'Top rank!') + '</div>');
  }
  /* Pill for the Shop / Studio header */
  function shopHtml(studentId) {
    var r = rankOf(studentId);
    return '<span class="pr-shop" title="' + (r.next ? r.toNext + ' XP to ' + esc(r.next.name) : 'Top rank') + '"><span class="pr-seal">' + r.level + '</span><span><b>' + esc(r.name) + '</b>' +
      '<span class="pr-bar"><i style="width:' + r.pct + '%"></i></span>' +
      '<small>' + (r.next ? r.toNext.toLocaleString('en-US') + ' XP to ' + esc(r.next.name) + ' (+10 🪙)' : 'Top Rank · Island Legend!') + '</small></span></span>';
  }
  /* Warm-parchment & gold Level & XP Banner for the Lantern Bazaar left stage */
  function bazaarRankCardHtml(studentId) {
    var r = rankOf(studentId);
    var tier = tierForLevel(r.level);
    var xpText = r.next
      ? '<span class="bz-rank-xp-num">' + r.toNext.toLocaleString('en-US') + ' XP</span> to <b>' + esc(r.next.name) + '</b> <span class="bz-rank-bonus">+' + COINS_PER_LEVEL + ' coins</span>'
      : '<b>Island Legend · All Stalls Open!</b>';
    return '<div class="bz-rank-card" style="--tc:' + esc(tier.color) + ';--ti:' + esc(tier.ink) + '">' +
      '<div class="bz-rank-head">' +
        '<span class="pr-seal bz-rank-seal" aria-label="Level ' + r.level + '">' + r.level + '</span>' +
        '<div class="bz-rank-meta">' +
          '<div class="bz-rank-title">' + esc(r.name) + '</div>' +
          '<div class="bz-rank-sub">Lv ' + r.level + ' · ' + esc(tier.name) + ' Stall · <span class="bz-rank-tot">' + r.xp.toLocaleString('en-US') + ' XP</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="bz-rank-bar pr-bar" role="progressbar" aria-valuenow="' + r.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + r.pct + '% to next level"><i style="width:' + r.pct + '%"></i></div>' +
      '<div class="bz-rank-foot">' + xpText + '</div>' +
    '</div>';
  }

  /* ───────── Class Board cards ───────── */
  var cbTimer = 0;
  function decorateBoard() {
    cbTimer = 0;
    var cards = document.querySelectorAll('.cb-st[data-id]');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], id = c.getAttribute('data-id');
      if (!id) continue;
      var r = rankOf(id), key = r.level + ':' + r.pct;
      var npRank = c.querySelector('.cb-np-rank');
      if (npRank) {
        var stray = c.querySelector(':scope > .pr-cb');
        if (stray) stray.remove();
        var pctVal = Math.max(8, Math.min(100, Number(r.pct) || 12));
        var xpLine = (r.next && typeof r.next.xp === 'number')
          ? (Number(r.xp || 0).toLocaleString('en-US') + ' / ' + Number(r.next.xp).toLocaleString('en-US') + ' XP')
          : (Number(r.xp || 0).toLocaleString('en-US') + ' XP');
        var npKey = r.level + ':' + pctVal + ':' + Number(r.xp || 0) + ':' + r.name;
        if (npRank.getAttribute('data-k') !== npKey) {
          npRank.setAttribute('data-k', npKey);
          npRank.innerHTML =
            '<span class="cb-np-lv-ribbon" aria-label="Level ' + r.level + '"><i>' + r.level + '</i></span>' +
            '<div class="cb-np-rank-meta">' +
              '<div class="cb-np-rank-top">' +
                '<span class="cb-np-rname">' + esc(String(r.name || 'EXPLORER').toUpperCase()) + '</span>' +
                '<span class="cb-np-lvxp">' + esc(xpLine) + '</span>' +
              '</div>' +
              '<div class="cb-np-lvbar">' +
                '<b style="width:' + pctVal + '%"></b>' +
                '<span class="cb-np-star m1' + (pctVal >= 34 ? ' lit' : '') + '" aria-hidden="true">★</span>' +
                '<span class="cb-np-star m2' + (pctVal >= 68 ? ' lit' : '') + '" aria-hidden="true">★</span>' +
              '</div>' +
            '</div>';
          npRank.title = 'Level ' + r.level + ' · ' + r.name + ' (' + xpLine + ')';
        }
        continue;
      }
      var box = c.querySelector(':scope > .pr-cb');
      if (box && box.getAttribute('data-k') === key) continue;
      if (!box) {
        box = document.createElement('div'); box.className = 'pr-cb';
        var nm = c.querySelector('b.n');
        var anchor = nm && nm.parentElement === c ? nm : null;
        if (anchor && anchor.nextSibling) c.insertBefore(box, anchor.nextSibling); else if (anchor) c.appendChild(box);
        else { var btn = c.querySelector(':scope > button:last-of-type'); if (btn) c.insertBefore(box, btn); else c.appendChild(box); }
      }
      box.setAttribute('data-k', key);
      box.innerHTML = cardHtml(id, { noTo: true });
    }
  }
  function scheduleBoard() { if (!cbTimer) cbTimer = setTimeout(decorateBoard, 400); }

  /* ───────── level-up ───────── */
  function seen() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setSeen(map) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(map)); } catch (e) { /* ignore */ } }

  function nameOf(id) {
    try { var s = S().getStudent(id); return (s && (s.nickname || root.EAAPupilName(s))) || 'Pupil'; } catch (e) { return 'Pupil'; }
  }
  function faceOf(id) {
    try { if (root.PupilAvatars && root.PupilAvatars.pictureFor) return root.PupilAvatars.pictureFor(id) || ''; } catch (e) { /* none */ }
    return '';
  }

  var queue = [], showing = false, batch = [], batchTimer = 0;
  /* Level-ups that happen together (a team or the whole class) become ONE celebration card. */
  function celebrate(id, rank, coins) {
    batch.push({ id: id, rank: rank, coins: coins });
    if (!batchTimer) batchTimer = setTimeout(function () {
      batchTimer = 0;
      var b = batch; batch = [];
      queue.push(b.length === 1 ? b[0] : { group: b });
      if (!showing) nextCelebration();
    }, 350);
  }
  function groupHtml(list) {
    return '<h2>' + list.length + ' pupils levelled up!</h2>' +
      '<div style="display:flex;flex-direction:column;gap:6px;margin:10px 0;max-height:46vh;overflow:auto">' +
      list.map(function (x) {
        var f = faceOf(x.id);
        return '<div style="display:flex;align-items:center;gap:10px;background:#FBEFD6;border:2px solid #DCC596;border-radius:14px;padding:6px 10px;text-align:left">' +
          (f ? '<img src="' + esc(f) + '" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;background:#F7C59F">' : '') +
          '<b style="flex:1;font:800 17px/1.2 \'Plus Jakarta Sans\',system-ui,sans-serif;color:#3B2A1A">' + esc(nameOf(x.id)) + '</b>' +
          '<span class="pr-seal">' + x.rank.level + '</span><span style="font:800 15px/1 \'Plus Jakarta Sans\',system-ui,sans-serif;color:#0F5257">' + esc(x.rank.name) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="pr-coins">+' + COINS_PER_LEVEL + ' coins each</div>';
  }
  function nextCelebration() {
    if (queue.length && document.querySelector('.cb-gm')) { showing = true; setTimeout(nextCelebration, 800); return; }   // wait for the class-goal window
    var it = queue.shift();
    if (!it) { showing = false; return; }
    showing = true;
    addCss();
    if (it.group) {
      var g = document.createElement('div');
      g.id = 'pr-up'; g.setAttribute('role', 'dialog');
      g.innerHTML = '<div class="pr-card" style="padding-top:22px">' + groupHtml(it.group) + '<div><button type="button" class="pr-ok">Hooray!</button></div></div>';
      document.body.appendChild(g);
      try { if (root.classSoundboard && root.classSoundboard.playApplause) root.classSoundboard.playApplause(); } catch (e0) { /* quiet */ }
      var doneG = function () { if (!g.parentNode) return; g.remove(); setTimeout(nextCelebration, 150); };
      g.querySelector('.pr-ok').onclick = doneG;
      g.addEventListener('click', function (ev) { if (ev.target === g) doneG(); });
      setTimeout(doneG, 9000);
      return;
    }
    var face = faceOf(it.id), u = UNLOCKS[it.rank.level];
    var colors = ['#F4B860', '#F08A5D', '#1F8A8A', '#BFE3DD', '#FFF8E8', '#C99A3B'];
    var sparks = '';
    for (var k = 0; k < 26; k++) {
      var a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 200;
      sparks += '<i class="pr-spark" style="background:' + colors[k % colors.length] + ';--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d - 60) + 'px;animation-delay:' + (Math.random() * 0.2).toFixed(2) + 's"></i>';
    }
    var el = document.createElement('div');
    el.id = 'pr-up';
    el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="pr-card">' + sparks +
      '<div class="pr-face">' + (face ? '<img src="' + esc(face) + '" alt="">' : '') + '</div>' +
      '<h2>' + esc(nameOf(it.id)) + ' levelled up!</h2>' +
      '<div class="pr-big"><span class="pr-seal">' + it.rank.level + '</span>' + esc(it.rank.name) + '</div>' +
      (u ? '<p>New in the Shop: <b>' + esc(u) + '</b></p>' : '') +
      (it.coins ? '<div class="pr-coins">+' + it.coins + ' coins</div>' : '') +
      '<div><button type="button" class="pr-ok">Hooray!</button></div></div>';
    document.body.appendChild(el);
    try { if (root.classSoundboard && root.classSoundboard.playApplause) root.classSoundboard.playApplause(); } catch (e) { /* quiet */ }
    var done = function () { if (!el.parentNode) return; el.remove(); setTimeout(nextCelebration, 150); };
    el.querySelector('.pr-ok').onclick = done;
    el.addEventListener('click', function (ev) { if (ev.target === el) done(); });
    setTimeout(done, 6500);
  }

  /* Compare rank strictly before vs after a single giveXP() call. Never back-pays old levels loaded from cloud sync,
     caps any single award to 1 level (10 coins), and checks the cloud-synced wallet ledger so a level can never pay twice across devices. */
  function checkLevelUp(id, prevLevel) {
    if (!id) return;
    var map = seen(), r = rankOf(id);
    var baseline = (typeof prevLevel === 'number' && prevLevel >= 1) ? prevLevel : map[id];
    if (baseline == null) { map[id] = r.level; setSeen(map); return; }
    if (r.level <= baseline) {
      if (map[id] !== r.level) { map[id] = r.level; setSeen(map); }
      return;
    }
    map[id] = r.level; setSeen(map);
    // Cross-device ledger guard: if this exact level was already granted to this pupil, skip payment.
    var alreadyPaid = false;
    try {
      if (root.ClassroomStore && root.ClassroomStore.hasGrant) {
        alreadyPaid = root.ClassroomStore.hasGrant(id, '(Level ' + r.level + ')');
      }
    } catch (e) {}
    var coins = alreadyPaid ? 0 : COINS_PER_LEVEL;
    if (coins > 0) {
      try {
        if (root.ClassroomStore && root.ClassroomStore.grant) {
          root.ClassroomStore.grant(id, coins, 'Level up: ' + r.name + ' (Level ' + r.level + ')');
        } else {
          coins = 0;
        }
      } catch (e) { coins = 0; }
    }
    celebrate(id, r, coins);
  }
  function rememberAll() {
    try {
      var st = S(); if (!st || !st.getStudents) return;
      var map = seen(), list = st.getStudents() || [], changed = false;
      list.forEach(function (s) {
        if (s && s.id) {
          var lvl = rankOf(s.id).level;
          if (map[s.id] == null || lvl > map[s.id]) { map[s.id] = lvl; changed = true; }
        }
      });
      if (changed) setSeen(map);
    } catch (e) { /* later */ }
  }

  function wrapGiveXP() {
    var st = S();
    if (!st || typeof st.giveXP !== 'function' || st.giveXP.__prWrapped) return !!(st && st.giveXP && st.giveXP.__prWrapped);
    var orig = st.giveXP;
    var wrapped = function (studentId) {
      var prevLvl = studentId ? rankOf(studentId).level : null;
      var out = orig.apply(this, arguments);
      try { setTimeout(function () { checkLevelUp(studentId, prevLvl); scheduleBoard(); }, 0); } catch (e) { /* ignore */ }
      return out;
    };
    wrapped.__prWrapped = true;
    st.giveXP = wrapped;
    return true;
  }

  function boot() {
    addCss();
    if (!wrapGiveXP()) {
      var n = 0, t = setInterval(function () { if (wrapGiveXP() || ++n > 60) clearInterval(t); }, 250);
    }
    setTimeout(rememberAll, 2500);
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.closest && (t.closest('.pr-cb') || t.closest('.cb-np-rank'))) continue;   // our own changes
        if (document.querySelector('.cb-st[data-id]')) { scheduleBoard(); return; }
      }
    });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); scheduleBoard(); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  }

  root.PupilRanks = {
    RANKS: RANKS, UNLOCKS: UNLOCKS, SHOP_TIERS: SHOP_TIERS,
    ITEM_LEVEL_BY_RARITY: ITEM_LEVEL_BY_RARITY, EFFECT_LEVEL: EFFECT_LEVEL, COINS_PER_LEVEL: COINS_PER_LEVEL,
    rankFor: rankFor, rankOf: rankOf, levelOf: levelOf, xpOf: xpOf,
    tierForRarity: tierForRarity, tierForLevel: tierForLevel, nextShopTierFor: nextShopTierFor,
    cardHtml: cardHtml, shopHtml: shopHtml, bazaarRankCardHtml: bazaarRankCardHtml,
    refreshBoard: decorateBoard, checkLevelUp: checkLevelUp, celebrate: celebrate
  };
  boot();
})(window);
