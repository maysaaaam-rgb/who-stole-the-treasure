/**
 * Classroom Store: coins, buying monster items and mystery boxes, and classroom privileges.
 *
 * Rules (so XP and monster levels are never touched):
 *  - Coins are separate from XP. A student's coins = the most XP/10 they ever reached + coins the teacher gave - coins spent.
 *    (If a teacher later lowers someone's XP, coins already earned are NOT taken back.)
 *  - Buying never changes XP. Privilege requests hold the coins until the teacher approves (kept) or declines (refunded).
 *  - Everything is saved in the same local state as the existing mystery boxes and inventory (store.state.classroomStore).
 */
(function (root) {
  'use strict';
  var store = root.schoolStore || root.store;
  if (!store) return;
  try { if (root.MonsterCostumes) root.MonsterCostumes.install(store); } catch (e) { /* costumes are optional */ }
  try { if (root.MonsterPets) root.MonsterPets.install(store); } catch (e) { /* pets are optional */ }

  var SW = root.StoreWallet;
  var DEFAULTS = SW.DEFAULTS;
  var SELL_CATEGORIES = SW.SELL_CATEGORIES;
  var TIERS = SW.TIERS;
  var BOX_INFO = SW.BOX_INFO;
  var BOX_INK = SW.BOX_INK;
  var RARITY_COLOR = SW.RARITY_COLOR;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid(p) { return p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function notify(msg, type) { if (root.showNotification) root.showNotification(msg, type || 'success'); }
  function rerender() { if (root.renderCurrentView) root.renderCurrentView(); }

  // ---------------------------------------------------------------- data & wallet (delegated to js/store-wallet.js)
  var saveTimer = 0;
  function flushSave() { saveTimer = 0; store.saveState(); store.notify(); schedulePush(); }
  function save() { if (!saveTimer) saveTimer = setTimeout(flushSave, 40); }
  if (typeof window !== 'undefined') window.addEventListener('pagehide', function () { if (saveTimer) { clearTimeout(saveTimer); flushSave(); } });

  var walletSvc = SW.createWalletService({
    getState: function () { return store.state; },
    getStudentTotalXP: function (sid) { return (store.getStudentTotalXP ? store.getStudentTotalXP(sid) : 0) || 0; },
    getExtraCoins: function (sid) { return root.ClubLines ? root.ClubLines.sum(sid) : 0; },
    onSave: save
  });
  var data = walletSvc.data;
  var wallet = walletSvc.wallet;
  var balance = walletSvc.balance;
  var log = walletSvc.log;
  var hasGrant = walletSvc.hasGrant;
  var grant = walletSvc.grant;
  var spend = walletSvc.spend;
  var refund = walletSvc.refund;
  var itemPrice = walletSvc.itemPrice;

  // ---------------------------------------------------------------- items
  function allItems() { var a = store.getMonsterItems ? store.getMonsterItems(null, false) : []; return Array.isArray(a) ? a : []; }
  function findItem(id) { return allItems().filter(function (i) { return i.id === id; })[0] || null; }
  function levelOf(studentId) { var m = store.calculateMonsterState ? store.calculateMonsterState(studentId) : null; return (m && m.currentLevel) || 1; }
  function reqLevel(item) { return (item.unlockRequirement && item.unlockRequirement.level) || item.unlockLevel || 1; }
  var RARITY_LEVEL = (root.PupilProgression && root.PupilProgression.ITEM_LEVEL_BY_RARITY)
    || (root.PupilRanks && root.PupilRanks.ITEM_LEVEL_BY_RARITY)
    || { common: 1, rare: 3, epic: 5, legendary: 7, mythic: 9 };
  function isLevelReward(item) { return !item.unlockType || item.unlockType === 'level'; }   // free when the pupil reaches the level
  function shopLevel(item) {
    if (root.PupilProgression && typeof root.PupilProgression.requiredLevelForItem === 'function') {
      return root.PupilProgression.requiredLevelForItem(item);
    }
    if (item && item.shopLevel) return item.shopLevel;
    return isLevelReward(item) ? reqLevel(item) : Math.max(reqLevel(item), RARITY_LEVEL[item.rarity] || 1);
  }
  function isOwned(studentId, item) {
    var inv = store.getStudentInventory ? store.getStudentInventory(studentId) : [];
    if (inv.some(function (e) { return e.itemId === item.id; })) return true;
    var p = store.getMonsterProfile ? store.getMonsterProfile(studentId) : null;
    return !!(p && p.unlockedItems && p.unlockedItems.indexOf(item.id) !== -1);
  }
  function isAvailable(studentId, item) {
    if (isOwned(studentId, item)) return true;
    if (item.unlockType === 'default') return true;
    if (!item.unlockType || item.unlockType === 'level') return levelOf(studentId) >= reqLevel(item);
    return false;
  }
  /* Halloween things are sold (and found in boxes) only from 1 October to 7 November; single rule in js/pupil-progression.js */
  function inSeason(item) {
    if (root.PupilProgression && typeof root.PupilProgression.isItemInSeason === 'function') {
      return root.PupilProgression.isItemInSeason(item);
    }
    return true;
  }
  var RETIRED_ITEMS = ['cs-gat', 'cs-hanbok', 'cs-lantern'];   // the Chuseok set: no longer sold, pupils who own them keep them
  function canSell(item) {
    if (RETIRED_ITEMS.indexOf(item && item.id) !== -1 || (item && item.notForSale)) return false;
    if (!inSeason(item)) return false;
    if (SELL_CATEGORIES.indexOf(item.category) === -1) return false;
    var D = root.MonsterDressUp;
    if (['hat', 'glasses', 'accessory', 'backpack', 'clothing'].indexOf(item.category) !== -1) return root.EAA_ILLUSTRATED_MONSTERS === true ? !!(D && D.supportedItem(item.id)) : true;
    return true;
  }
  /** Items the student cannot use yet, which they can buy now. */
  function isOff(kind, key) { var o = data().config.off; return !!(o && o[kind] && o[kind][key]); }
  function shopItems(studentId) {
    return allItems().filter(function (i) { return canSell(i) && !isOff('cats', i.category) && !isAvailable(studentId, i); })
      .map(function (i) { return { item: i, price: itemPrice(i), level: shopLevel(i) }; })
      .sort(function (a, b) { return a.price - b.price || a.item.name.localeCompare(b.item.name); });
  }

  function buyItem(studentId, itemId) {
    var item = findItem(itemId);
    if (!item) return { success: false, error: 'Item not found' };
    if (isAvailable(studentId, item)) return { success: false, error: 'You already have this item' };
    if (isOff('tabs', 'items') || isOff('cats', item.category)) return { success: false, error: 'Your teacher has closed this part of the shop for now' };
    if (levelOf(studentId) < shopLevel(item)) return { success: false, error: (isLevelReward(item) ? 'This is free at level ' : 'This opens at level ') + shopLevel(item) + '. Keep earning XP!' };
    var price = itemPrice(item);
    if (balance(studentId) < price) return { success: false, error: 'Not enough coins (need ' + price + ')' };
    var inv = store.getStudentInventory(studentId);
    var pid = uid('buy');
    inv.push({
      id: uid('inv'), studentId: studentId, itemId: item.id, name: item.name, category: item.category, rarity: item.rarity,
      icon: item.icon, isEquipped: false, quantity: 1, acquiredAt: new Date().toISOString(), source: 'store', purchaseId: pid
    });
    var prof = store.getMonsterProfile(studentId);
    if (prof) {
      if (!prof.unlockedItems) prof.unlockedItems = [];
      if (prof.unlockedItems.indexOf(item.id) === -1) prof.unlockedItems.push(item.id);
      store.updateMonsterProfile(studentId, { unlockedItems: prof.unlockedItems });
    }
    spend(studentId, price, 'buy-item', 'Bought ' + item.name, pid);
    data().purchases.unshift({ id: pid, studentId: studentId, kind: 'item', refId: item.id, name: item.name, icon: item.icon, price: price, ts: new Date().toISOString(), status: 'done' });
    save();
    return { success: true, item: item, price: price, balance: balance(studentId) };
  }

  // 24 Nov 2026: a pupil can buy one mystery box a week (boxes the teacher gifts do not count). The week starts on Monday.
  var BOXES_PER_WEEK = 1;
  function boxesBoughtThisWeek(studentId) {
    var ws = weekStart(new Date());
    return data().purchases.filter(function (p) { return p.studentId === studentId && p.kind === 'box' && p.status === 'done' && new Date(p.ts).getTime() >= ws; }).length;
  }
  function boxesLeftThisWeek(studentId) { return Math.max(0, BOXES_PER_WEEK - boxesBoughtThisWeek(studentId)); }
  function buyBox(studentId, tier) {
    tier = String(tier).toUpperCase();
    var price = data().config.boxPrices[tier];
    if (!price || !BOX_INFO[tier]) return { success: false, error: 'Unknown box' };
    if (isOff('tabs', 'boxes') || isOff('boxes', tier)) return { success: false, error: 'Your teacher has closed this box for now' };
    if (!boxesLeftThisWeek(studentId)) return { success: false, error: 'One mystery box a week. You can buy the next one on Monday!' };
    if (balance(studentId) < price) return { success: false, error: 'Not enough coins (need ' + price + ')' };
    var box = store.grantMysteryBox(studentId, tier);
    var pid = uid('buy');
    spend(studentId, price, 'buy-box', 'Bought a ' + BOX_INFO[tier].name, pid);
    data().purchases.unshift({ id: pid, studentId: studentId, kind: 'box', refId: box.id, name: BOX_INFO[tier].name, icon: BOX_INFO[tier].icon, price: price, ts: new Date().toISOString(), status: 'done' });
    save();
    return { success: true, box: box, price: price, balance: balance(studentId) };
  }

  // ---------------------------------------------------------------- privileges
  function weekStart(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); var day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x.getTime(); }
  var REAL_PRIZES_PER_WEEK = 1;
  function isRealPrizePriv(p) {
    if (!p || p.boxOnly) return false;
    return !!(p.coinsOnly || /REAL PRIZE|REAL 3D|GRAND PRIZE|KEEP IT/i.test(String(p.badge || '')) || /sticker|topper|eraser|pouch|phone|shaker|pen\b|highlighter|toy/i.test(String(p.name || '')));
  }
  /** The class shop's requests and purchases, together with the ones from the clubhouse at home. */
  function allRequests() { return data().requests.concat(root.ClubLines ? root.ClubLines.requests() : []); }
  function allPurchases() { return data().purchases.concat(root.ClubLines ? root.ClubLines.purchases() : []).sort(function (a, b) { return String(b.ts).localeCompare(String(a.ts)); }); }
  function isClub(id) { return /^club:/.test(String(id)); }
  function realPrizesUsedThisWeek(studentId) {
    var ws = weekStart(new Date());
    return allRequests().filter(function (r) {
      if (r.studentId !== studentId || r.status === 'declined' || new Date(r.createdAt).getTime() < ws) return false;
      if ((Number(r.price) || 0) <= 0) return false;   // box-won prizes don't consume the weekly shop purchase slot
      var pv = privilege(r.privilegeId);
      return pv ? isRealPrizePriv(pv) : /sticker|topper|eraser|pouch|phone|shaker|pen\b|highlighter|toy/i.test(String(r.name || ''));
    }).length;
  }
  function usedThisWeek(studentId, privId) {
    var ws = weekStart(new Date());
    return allRequests().filter(function (r) { return r.studentId === studentId && r.privilegeId === privId && r.status !== 'declined' && new Date(r.createdAt).getTime() >= ws; }).length;
  }
  function privilege(id) { return data().config.privileges.filter(function (p) { return p.id === id; })[0] || null; }
  function requestPrivilege(studentId, privId) {
    var p = privilege(privId);
    if (!p || !p.active || p.boxOnly) return { success: false, error: 'This special prize can only be won inside a Diamond (Legendary) Box!' };
    if (isOff('tabs', 'rewards')) return { success: false, error: 'Class rewards are closed for now' };
    if (isRealPrizePriv(p) && realPrizesUsedThisWeek(studentId) >= REAL_PRIZES_PER_WEEK) return { success: false, error: 'One real prize per week (any type). Try a class pass or avatar item, or pick another real prize on Monday!' };
    if (p.weeklyLimit && usedThisWeek(studentId, privId) >= p.weeklyLimit) return { success: false, error: 'You already used this reward ' + p.weeklyLimit + ' time(s) this week' };
    if (balance(studentId) < p.price) return { success: false, error: 'Not enough coins (need ' + p.price + ')' };
    var rid = uid('req');
    data().requests.unshift({ id: rid, studentId: studentId, privilegeId: p.id, name: p.name, icon: p.icon, price: p.price, status: 'pending', createdAt: new Date().toISOString(), decidedAt: null, note: '' });
    spend(studentId, p.price, 'reward', 'Requested: ' + p.name, rid);
    save();
    return { success: true, request: data().requests[0], balance: balance(studentId) };
  }
  function decide(requestId, status, note) {
    if (isClub(requestId)) return root.ClubLines ? root.ClubLines.decide(requestId, status, note) : { success: false, error: 'Request not found' };
    var r = data().requests.filter(function (x) { return x.id === requestId; })[0];
    if (!r) return { success: false, error: 'Request not found' };
    if (r.status !== 'pending' && !(status === 'used' && r.status === 'approved')) return { success: false, error: 'Already decided' };
    if (status === 'declined') refund(r.studentId, r.price, 'Declined: ' + r.name + (note ? ' (' + note + ')' : ''), r.id);
    r.status = status; r.decidedAt = new Date().toISOString(); if (note) r.note = note;
    save();
    return { success: true, request: r };
  }

  /** Money back for a thing bought in the clubhouse. If the pupil wears it, it comes off. */
  function undoClub(id) {
    var C = root.ClubLines, r = C ? C.undo(id) : { success: false, error: 'Purchase not found' };
    if (r.success && r.line.kind === 'wear') {
      try {
        var P = PA(), inf = P && P.itemInfo ? P.itemInfo(r.line.ref) : null;
        if (inf && (P.wearingOf(r.line.student_id) || {})[inf.slot] === r.line.ref) P.wearItem(r.line.student_id, null, inf.slot);
      } catch (e) { /* the avatar can be changed by hand */ }
    }
    return r;
  }
  /** A real thing to give by hand (sticker, toy, pen): from a privilege with a picture, or a prize won in a box. */
  function isRealPrizeReq(r) {
    var p = privilege(r.privilegeId);
    return !!((p && (p.coinsOnly || p.image || p.boxOnly)) || /sticker|topper|pen\b|highlighter|toy/i.test(String(r.name || '')));
  }
  function handOutCount() { return allRequests().filter(function (r) { return r.status === 'approved' && isRealPrizeReq(r); }).length; }
  function undoPurchase(purchaseId) {
    if (isClub(purchaseId)) return undoClub(purchaseId);
    var p = data().purchases.filter(function (x) { return x.id === purchaseId; })[0];
    if (!p || p.status !== 'done') return { success: false, error: 'Purchase not found' };
    if (p.kind === 'box') {
      var boxes = store.state.mysteryBoxes || [];
      var bi = boxes.findIndex ? boxes.findIndex(function (b) { return b.id === p.refId; }) : -1;
      if (bi === -1 || boxes[bi].isOpened) return { success: false, error: 'This box was already opened, so it cannot be refunded' };
      boxes.splice(bi, 1);
    } else if (p.kind === 'avatar') {
      var al = avOwnedList(p.studentId), ai = al.indexOf(p.refId);
      if (ai !== -1) al.splice(ai, 1);
      touchCos(p.studentId);
      try {
        var PAu = PA(), wearing = PAu && PAu.wearingOf ? PAu.wearingOf(p.studentId) : {}, inf = PAu && PAu.itemInfo ? PAu.itemInfo(p.refId) : null;
        if (inf && wearing[inf.slot] === p.refId) PAu.wearItem(p.studentId, null, inf.slot);
      } catch (eU) { /* the avatar can be changed by hand */ }
    } else if (p.kind === 'extra') {
      var ce = cosEntry(p.studentId), xi = ce.owned.indexOf(p.refId);
      if (xi !== -1) ce.owned.splice(xi, 1);
      Object.keys(ce.equipped).forEach(function (k) { if (ce.equipped[k] === p.refId) delete ce.equipped[k]; });
      touchCos(p.studentId);
    } else {
      var inv = store.getStudentInventory(p.studentId);
      var ii = inv.findIndex(function (e) { return e.purchaseId === p.id; });
      if (ii !== -1) inv.splice(ii, 1);
      var prof = store.getMonsterProfile(p.studentId);
      if (prof) {
        var eq = {};
        if (prof.equipped) Object.keys(prof.equipped).forEach(function (k) { if (prof.equipped[k] === p.refId) eq[k] = 'none'; });
        store.updateMonsterProfile(p.studentId, { unlockedItems: (prof.unlockedItems || []).filter(function (id) { return id !== p.refId; }), equipped: eq });
      }
    }
    refund(p.studentId, p.price, 'Refund: ' + p.name, p.id);
    p.status = 'refunded';
    save();
    return { success: true };
  }


  // ---------------------------------------------------------------- extras: sounds, titles, animals, name plates
  function CCo() { return root.ClassroomCosmetics || null; }
  function cosEntry(studentId) {
    var d = data(), e = d.cosmetics[studentId];
    if (!e) e = d.cosmetics[studentId] = { owned: [], equipped: {}, updatedAt: 0 };
    if (!Array.isArray(e.owned)) e.owned = [];
    if (!e.equipped || typeof e.equipped !== 'object') e.equipped = {};
    return e;
  }
  function ownedMonsterIds(studentId) {
    var inv = store.getStudentInventory ? store.getStudentInventory(studentId) : [];
    var ids = inv.map(function (e) { return e.itemId; });
    var p = store.getMonsterProfile ? store.getMonsterProfile(studentId) : null;
    if (p && p.unlockedItems) ids = ids.concat(p.unlockedItems);
    return ids;
  }
  function setTitleFor(k) {
    var M = root.MonsterCostumes;
    if (M && M.sets[k]) {
      var st = M.sets[k];
      return { kind: 'title', id: 'set-' + k, name: st.title, icon: st.icon, rarity: 'epic', desc: 'You finished the ' + st.name + ' costume set!', fromSet: k };
    }
    var avS = getSetById(k);
    if (avS) {
      return { kind: 'title', id: 'set-' + k, name: avS.title || avS.name, icon: '✨', rarity: avS.tier || 'mythic', desc: 'You collected the full ' + avS.name + ' set!', fromSet: k };
    }
    return null;
  }
  function setTitleItems(studentId) {
    var out = [];
    var seen = {};
    var M = root.MonsterCostumes;
    if (M) {
      M.completedSets(ownedMonsterIds(studentId)).map(setTitleFor).filter(Boolean).forEach(function (t) {
        if (!seen[t.id]) { seen[t.id] = 1; out.push(t); }
      });
    }
    avatarSets().forEach(function (stObj) {
      var prog = setProgressFor(studentId, stObj);
      if (prog.complete) {
        var tt = setTitleFor(stObj.id);
        if (tt && !seen[tt.id]) { seen[tt.id] = 1; out.push(tt); }
      }
    });
    return out;
  }
  function findExtra(id) {
    id = String(id);
    if (id.indexOf('set-') === 0) return setTitleFor(id.slice(4));
    var C = CCo(); return C ? C.byId(id) : null;
  }
  function extraOwned(studentId, id) {
    if (String(id).indexOf('set-') === 0) return setTitleItems(studentId).some(function (t) { return t.id === id; });
    return cosEntry(studentId).owned.indexOf(id) !== -1;
  }
  function extraPrice(x) { return data().config.itemPrices[x.rarity] || data().config.itemPrices.common; }
  function touchCos(studentId) { cosEntry(studentId).updatedAt = Date.now(); }
  function buyExtra(studentId, id) {
    var x = findExtra(id);
    if (!x || String(id).indexOf('set-') === 0) return { success: false, error: 'This is not for sale' };
    if (extraOwned(studentId, id)) return { success: false, error: 'You already have this' };
    if (isOff('tabs', 'extras')) return { success: false, error: 'Your teacher has closed this part of the shop for now' };
    var price = extraPrice(x);
    if (balance(studentId) < price) return { success: false, error: 'Not enough coins (need ' + price + ')' };
    var e = cosEntry(studentId), pid = uid('buy');
    e.owned.push(id);
    if (!e.equipped[x.kind]) e.equipped[x.kind] = id;               // wear the first one right away
    touchCos(studentId);
    spend(studentId, price, 'buy-extra', 'Bought ' + x.name, pid);
    data().purchases.unshift({ id: pid, studentId: studentId, kind: 'extra', refId: id, name: x.name, icon: x.icon, price: price, ts: new Date().toISOString(), status: 'done' });
    save();
    return { success: true, item: x, price: price, balance: balance(studentId) };
  }
  function giveExtra(studentId, id) {                              // prizes: no price
    var x = findExtra(id); if (!x) return false;
    var e = cosEntry(studentId);
    if (e.owned.indexOf(id) === -1) e.owned.push(id);
    if (!e.equipped[x.kind]) e.equipped[x.kind] = id;
    touchCos(studentId);
    return true;
  }
  function equipExtra(studentId, kind, id) {
    var e = cosEntry(studentId);
    if (!id) { delete e.equipped[kind]; touchCos(studentId); save(); return { success: true }; }
    var x = findExtra(id);
    if (!x || x.kind !== kind) return { success: false, error: 'Not found' };
    if (!extraOwned(studentId, id)) return { success: false, error: 'You do not own this yet' };
    e.equipped[kind] = id; touchCos(studentId); save();
    return { success: true, item: x };
  }
  /** What the student is wearing: { sound, title, pack, plate } (missing ones are left out). */
  function equippedExtras(studentId) {
    var e = cosEntry(studentId), out = {};
    ['sound', 'title', 'pack', 'plate'].forEach(function (k) {
      var id = e.equipped[k], x = id ? findExtra(id) : null;
      if (x && extraOwned(studentId, id)) out[k] = x;
    });
    return out;
  }

  // ---------------------------------------------------------------- Season 2 Challenges (Work-to-Unlock Vault)
  var CHALLENGES = [
    { id: 'ch-first-buy',   icon: '🛍️', name: 'First Shopper',          goal: 2,   unit: 'buys',    color: '#ffb320', desc: 'Buy 2 items from the Adventure Shop.',                 unlockItems: ['av-shoes-gold', 'neck-star'],                                         trophyExtra: null },
    { id: 'ch-speak-150',   icon: '🎤', name: 'Speaking Spark',         goal: 150, unit: 'XP',      color: '#ff5fa2', desc: 'Earn 150 XP in class speaking & games.',               unlockItems: ['cs-hero-suit', 'cs-hero-cape'],                                       trophyExtra: null },
    { id: 'ch-team-helper', icon: '🤝', name: 'Super Team Helper',      goal: 10,  unit: 'moments', color: '#2fc58a', desc: 'Earn 10 positive XP moments with your class.',         unlockItems: ['acc-floating-stars'],                                                 trophyExtra: 'snd-lantern' },
    { id: 'ch-detective',   icon: '🔦', name: 'Mystery Detective',      goal: 1,   unit: 'clue',    color: '#4f9dff', desc: 'Help solve a Missing Light clue (or teacher award).',  unlockItems: ['cs-ninja-gi', 'cs-ninja-band'],                                       trophyExtra: 'ttl-detective', trophyExtra2: 'plt-detective' },
    { id: 'ch-duel-champ',  icon: '⚔️', name: 'Lantern Floor Champion', goal: 1,   unit: 'win',     color: '#f59e0b', desc: 'Win a Lantern Floor duel (or teacher award).',         unlockItems: ['clothing-dragon-armor', 'cs-knight-shield'],                          trophyExtra: 'ttl-floor-duelist' },
    { id: 'ch-hw-hero',     icon: '📚', name: 'Homework Hero',          goal: 3,   unit: 'tasks',   color: '#9b7bff', desc: 'Complete 3 worksheets or quests (or teacher award).',  unlockItems: ['hat-wizard', 'clothing-magic-robe'],                                  trophyExtra: 'plt-spotlight' },
    { id: 'ch-lantern-300', icon: '🏮', name: 'Lantern Keeper',         goal: 300, unit: 'XP',      color: '#0d7c7a', desc: 'Reach 300 XP to light the Great Lantern!',             unlockItems: ['hat-crown', 'cs-big-crown'],                                          trophyExtra: 'ttl-lantern-keeper', trophyExtra2: 'plt-northern' },
    { id: 'ch-s2-legend',   icon: '👑', name: 'Season 2 Legend',        goal: 600, unit: 'XP',      color: '#e11d48', desc: 'Reach 600 XP to open the Mythic Vault!',               unlockItems: ['cs-my-phoenix-wings', 'cs-my-galaxy-cape', 'cs-my-rainbow-crown', 'cs-my-comet'], trophyExtra: 'snd-aurora' }
  ];
  var CHALLENGE_BY_ID = {};
  var CHALLENGE_ITEM_MAP = {};
  CHALLENGES.forEach(function (ch) {
    CHALLENGE_BY_ID[ch.id] = ch;
    (ch.unlockItems || []).forEach(function (iid) { CHALLENGE_ITEM_MAP[iid] = ch.id; });
  });
  function challengeEntry(studentId) {
    var d = data();
    if (!d.challenges[studentId] || typeof d.challenges[studentId] !== 'object') d.challenges[studentId] = { awarded: {}, claimed: {} };
    if (!d.challenges[studentId].awarded) d.challenges[studentId].awarded = {};
    if (!d.challenges[studentId].claimed) d.challenges[studentId].claimed = {};
    return d.challenges[studentId];
  }
  function xpLogFor(studentId) {
    var out = [];
    try {
      var st = store.getStudent ? store.getStudent(studentId) : null;
      if (st && Array.isArray(st.xpHistory)) out = out.concat(st.xpHistory);
    } catch (e) {}
    try {
      (store.state.xpTransactions || []).forEach(function (x) { if (x && x.studentId === studentId) out.push(x); });
    } catch (e2) {}
    return out.filter(function (x) { return x && x.status !== 'voided' && (Number(x.amount) || 0) > 0; });
  }
  function challengeProgress(studentId, chId) {
    var ch = typeof chId === 'string' ? CHALLENGE_BY_ID[chId] : chId;
    if (!ch) return { cur: 0, goal: 1, done: false, claimed: false, awarded: false };
    var ce = challengeEntry(studentId), awarded = !!ce.awarded[ch.id], claimed = !!ce.claimed[ch.id];
    var cur = 0, xp = (store.getStudentTotalXP ? store.getStudentTotalXP(studentId) : 0) || 0;
    if (awarded) { cur = ch.goal; }
    else if (ch.id === 'ch-first-buy') {
      cur = data().purchases.filter(function (p) { return p.studentId === studentId && p.status === 'done'; }).length;
    } else if (ch.id === 'ch-speak-150' || ch.id === 'ch-lantern-300' || ch.id === 'ch-s2-legend') {
      cur = xp;
    } else if (ch.id === 'ch-team-helper') {
      cur = xpLogFor(studentId).length;
    } else if (ch.id === 'ch-duel-champ') {
      cur = xpLogFor(studentId).filter(function (x) { return /floor|duel|champion|winner|bamboozle|game/i.test(String(x.reason || '')); }).length;
    } else if (ch.id === 'ch-detective') {
      cur = xpLogFor(studentId).filter(function (x) { return /mystery|clue|detective|missing\s*light/i.test(String(x.reason || '')); }).length;
    } else if (ch.id === 'ch-hw-hero') {
      var ws = data().worksheets || {}, wsDone = 0;
      Object.keys(ws).forEach(function (k) { if (ws[k] && ws[k].scores && ws[k].scores[studentId] > 0) wsDone++; });
      var qDone = xpLogFor(studentId).filter(function (x) { return /homework|quest|worksheet/i.test(String(x.reason || '')); }).length;
      cur = Math.max(wsDone, qDone);
    }
    var done = awarded || cur >= ch.goal;
    return { cur: Math.min(cur, ch.goal), goal: ch.goal, done: done, claimed: claimed, awarded: awarded };
  }
  function challengeForItem(id) {
    var cid = CHALLENGE_ITEM_MAP[id];
    return cid ? CHALLENGE_BY_ID[cid] : null;
  }
  function challengeForExtra(x) {
    return (x && x.challenge && CHALLENGE_BY_ID[x.challenge]) ? CHALLENGE_BY_ID[x.challenge] : null;
  }
  function toggleChallengeAward(studentId, chId) {
    var ch = CHALLENGE_BY_ID[chId]; if (!ch || !studentId) return false;
    var ce = challengeEntry(studentId);
    if (ce.awarded[chId]) delete ce.awarded[chId];
    else ce.awarded[chId] = Date.now();
    save();
    return !!ce.awarded[chId];
  }
  function claimChallengeTrophy(studentId, chId) {
    var ch = CHALLENGE_BY_ID[chId]; if (!ch || !studentId) return { success: false, error: 'Challenge not found' };
    var pr = challengeProgress(studentId, ch);
    if (!pr.done) return { success: false, error: 'Complete "' + ch.name + '" first!' };
    var ce = challengeEntry(studentId);
    if (ce.claimed[chId]) return { success: false, error: 'Already claimed!' };
    ce.claimed[chId] = Date.now();
    var won = [];
    [ch.trophyExtra, ch.trophyExtra2].forEach(function (eid) {
      if (!eid) return;
      var ex = findExtra(eid);
      if (ex) { giveExtra(studentId, eid); won.push(ex.icon + ' ' + ex.name); }
    });
    if (!won.length) { grant(studentId, 10, 'Challenge Trophy: ' + ch.name); won.push('🪙 +10 Bonus Coins'); }
    save();
    return { success: true, won: won };
  }

  // ---------------------------------------------------------------- avatar items (11 Nov 2026: the shop sells avatar clothes, not monster items)
  // Bought and won avatar items are kept in the pupil's cosmetics entry (cosmetics[id].avatar), which the cloud bundle already saves.
  var FALLBACK_AVATAR_SETS = [
    { id: 'lantern-guardian', name: 'Lantern Guardian', theme: 'Lantern Island', tier: 'mythic', reqLevel: 9, title: 'Lantern Guardian', badge: 'Lv 9 Mythic', accent: '#1F8A8A', items: ['cs-my-lantern-robe', 'cs-my-lantern-crown', 'cs-my-firefly-wings', 'cs-my-lantern-staff', 'cs-my-lantern-aura', 'pet-lantern-fox'] },
    { id: 'sun-pharaoh', name: 'Sun Pharaoh', theme: 'Grade 3 Ancient Egypt', tier: 'mythic', reqLevel: 9, title: 'Sun Pharaoh', badge: 'Lv 9 Mythic', accent: '#D97706', items: ['cs-my-pharaoh-robe', 'cs-my-pharaoh-crown', 'cs-my-scarab-wings', 'cs-my-scarab-staff'] },
    { id: 'wonderland-royal', name: 'Wonderland Royal', theme: 'Grade 4 Wonderland', tier: 'legendary', reqLevel: 7, title: 'Wonderland Champion', badge: 'Lv 7 Legend', accent: '#E11D48', items: ['cs-leg-wonder-tunic', 'cs-leg-heart-crown', 'cs-leg-pocket-watch', 'av-shoes-royal'] },
    { id: 'sky-explorer', name: 'Sky Explorer', theme: 'High-Tier Gear', tier: 'rare', reqLevel: 3, title: 'Sky Explorer', badge: 'Lv 3–5', accent: '#0F766E', items: ['av-legs-explorer', 'av-shoes-explorer', 'neck-explorer', 'av-legs-starlight', 'av-shoes-starlight', 'neck-pharaoh-collar'] }
  ];
  var FALLBACK_NEW_ITEM_IDS = {
    'cs-my-lantern-robe': 1, 'cs-my-lantern-crown': 1, 'cs-my-firefly-wings': 1, 'cs-my-lantern-staff': 1, 'cs-my-lantern-aura': 1, 'pet-lantern-fox': 1,
    'cs-my-pharaoh-robe': 1, 'cs-my-pharaoh-crown': 1, 'cs-my-scarab-wings': 1, 'cs-my-scarab-staff': 1,
    'cs-leg-wonder-tunic': 1, 'cs-leg-heart-crown': 1, 'cs-leg-pocket-watch': 1, 'av-shoes-royal': 1,
    'av-legs-explorer': 1, 'av-shoes-explorer': 1, 'neck-explorer': 1, 'av-legs-starlight': 1, 'av-shoes-starlight': 1, 'neck-pharaoh-collar': 1
  };
  function PA() { return root.PupilAvatars || null; }
  function avatarSets() {
    var P = PA();
    return (P && Array.isArray(P.SETS) && P.SETS.length) ? P.SETS : FALLBACK_AVATAR_SETS;
  }
  function getSetById(setId) {
    var sets = avatarSets();
    for (var i = 0; i < sets.length; i++) if (sets[i].id === setId) return sets[i];
    return null;
  }
  function setOfItem(itemId) {
    var sets = avatarSets();
    for (var i = 0; i < sets.length; i++) {
      if (Array.isArray(sets[i].items) && sets[i].items.indexOf(itemId) !== -1) return sets[i];
    }
    return null;
  }
  function isNewAvItem(itemId) {
    var P = PA();
    if (P && P.NEW_ITEM_IDS) {
      if (Array.isArray(P.NEW_ITEM_IDS)) return P.NEW_ITEM_IDS.indexOf(itemId) !== -1;
      if (typeof P.NEW_ITEM_IDS.has === 'function') return P.NEW_ITEM_IDS.has(itemId);
      if (typeof P.NEW_ITEM_IDS === 'object') return !!P.NEW_ITEM_IDS[itemId];
    }
    return !!FALLBACK_NEW_ITEM_IDS[itemId];
  }
  function isNotForSaleItem(x) {
    if (!x || !x.id) return true;
    if (x.notForSale) return true;
    if (/^pet-hero-/i.test(String(x.id))) return true;
    if (RETIRED_ITEMS.indexOf(x.id) !== -1) return true;
    try {
      if (root.MonsterPets && root.MonsterPets.byId) {
        var mp = root.MonsterPets.byId(x.id);
        if (mp && mp.notForSale) return true;
      }
    } catch (e) { /* ignore */ }
    var mi = findItem(x.id);
    if (mi && mi.notForSale) return true;
    return false;
  }
  function studentOwnsAvItem(studentId, id) {
    if (!studentId || !id) return false;
    if (avOwns(studentId, id)) return true;
    var P = PA();
    try { if (P && P.owns && P.owns(studentId, id)) return true; } catch (e) { /* ignore */ }
    var mi = findItem(id);
    if (mi && isOwned(studentId, mi)) return true;
    return false;
  }
  function setProgressFor(studentId, setObj, wearing) {
    var ids = (setObj && Array.isArray(setObj.items)) ? setObj.items : [];
    var owned = 0, worn = 0;
    var P = PA();
    var wMap = wearing || (P && P.wearingOf && studentId ? P.wearingOf(studentId) : {});
    ids.forEach(function (iid) {
      if (studentId && avState(studentId, iid) === 'have') owned++;
      var inf = P && P.itemInfo ? P.itemInfo(iid) : null;
      if (inf && wMap && wMap[inf.slot] === iid) worn++;
    });
    var total = ids.length;
    return {
      owned: owned,
      worn: worn,
      total: total,
      complete: total > 0 && owned >= total,
      wearingAll: total > 0 && worn >= total,
      pct: total > 0 ? Math.round((owned / total) * 100) : 0
    };
  }
  function monstersHidden() { return root.EAA_HIDE_MONSTERS !== false; }
  function avOwnedList(studentId) { var e = cosEntry(studentId); if (!Array.isArray(e.avatar)) e.avatar = []; return e.avatar; }
  function avOwns(studentId, id) { var e = data().cosmetics[studentId]; return !!(e && Array.isArray(e.avatar) && e.avatar.indexOf(id) !== -1); }
  function avItems(studentId) {
    var P = PA(); if (!P || !P.storeItemIds) return [];
    return P.storeItemIds(studentId).map(function (id) { return P.itemInfo(id); }).filter(function (x) {
      if (!x || isOff('cats', 'av-' + x.slot)) return false;
      if (isNotForSaleItem(x)) return !!(studentId && studentOwnsAvItem(studentId, x.id));
      return true;
    });
  }
  var BAZAAR_TIERS = [
    { level: 1, key: 'common',    name: 'Starter',    rankName: 'Deckhand',    price: 15, color: '#1F8A8A', ink: '#0F5257', tagline: 'Ready from Day 1' },
    { level: 3, key: 'rare',      name: 'Explorer',   rankName: 'Explorer',    price: 30, color: '#1D6FD8', ink: '#144B96', tagline: 'Cool adventure gear' },
    { level: 5, key: 'epic',      name: 'Adventurer', rankName: 'Trailblazer', price: 55, color: '#7C3AED', ink: '#5521B5', tagline: 'Bold hero outfits' },
    { level: 7, key: 'legendary', name: 'Legend',     rankName: 'Navigator',   price: 85, color: '#B45309', ink: '#78350F', tagline: 'Rare royal treasures' },
    { level: 9, key: 'mythic',    name: 'Mythic',     rankName: 'Captain',     price: 120, color: '#BE185D', ink: '#831843', tagline: 'Grand Island dreams' }
  ];
  function bazaarTiers() {
    var PR = root.PupilRanks;
    return (PR && Array.isArray(PR.SHOP_TIERS) && PR.SHOP_TIERS.length) ? PR.SHOP_TIERS : BAZAAR_TIERS;
  }
  function avReqLevel(x) {
    if (!x || x.free) return 1;
    if (typeof x.reqLevel === 'number' && x.reqLevel > 0) return x.reqLevel;
    var PR = root.PupilRanks;
    var byRar = (PR && PR.ITEM_LEVEL_BY_RARITY) || { common: 1, rare: 3, epic: 5, legendary: 7, mythic: 9 };
    var req = byRar[x.rarity] || 1;
    if (x.slot === 'aura') req = Math.max(req, (PR && PR.EFFECT_LEVEL) || 3);
    return req;
  }
  function tierOfItem(x) {
    var tiers = bazaarTiers(), req = avReqLevel(x);
    for (var i = 0; i < tiers.length; i++) {
      if (tiers[i].level === req) return tiers[i];
    }
    var PR = root.PupilRanks;
    if (PR && typeof PR.tierForRarity === 'function' && x && x.rarity) return PR.tierForRarity(x.rarity);
    var rar = (x && x.rarity) || 'common';
    for (var j = 0; j < tiers.length; j++) {
      if (tiers[j].key === rar) return tiers[j];
    }
    return tiers[0];
  }
  function xpOfStudent(sid) {
    var PR = root.PupilRanks;
    if (PR && typeof PR.xpOf === 'function') return PR.xpOf(sid);
    if (PR && typeof PR.rankOf === 'function') return PR.rankOf(sid).xp || 0;
    return (store.getStudentTotalXP ? store.getStudentTotalXP(sid) : 0) || 0;
  }
  function xpNeededForLevel(sid, targetLvl) {
    var PR = root.PupilRanks;
    var xp = xpOfStudent(sid);
    var ranks = (PR && PR.RANKS) || [
      { level: 1, xp: 0 }, { level: 2, xp: 100 }, { level: 3, xp: 250 }, { level: 4, xp: 450 },
      { level: 5, xp: 700 }, { level: 6, xp: 1000 }, { level: 7, xp: 1500 }, { level: 8, xp: 2200 },
      { level: 9, xp: 3200 }, { level: 10, xp: 5000 }
    ];
    var rk = ranks.filter(function (r) { return r.level === targetLvl; })[0];
    return rk ? Math.max(0, rk.xp - xp) : 0;
  }
  function rankNameForLevel(targetLvl) {
    var PR = root.PupilRanks;
    var ranks = (PR && PR.RANKS) || [];
    var rk = ranks.filter(function (r) { return r.level === targetLvl; })[0];
    if (rk && rk.name) return rk.name;
    var tiers = bazaarTiers();
    var tr = tiers.filter(function (t) { return t.level === targetLvl; })[0];
    return (tr && (tr.rankName || tr.name)) || ('Level ' + targetLvl);
  }
  function nextTierInfoFor(xp) {
    if (root.PupilProgression && typeof root.PupilProgression.nextShopTierFor === 'function') {
      return root.PupilProgression.nextShopTierFor(xp);
    }
    var PR = root.PupilRanks;
    if (PR && typeof PR.nextShopTierFor === 'function') return PR.nextShopTierFor(xp);
    return null;
  }
  function avLockMode() {
    var P = PA();
    if (P && P.lockMode) return P.lockMode();
    var c = data().config;
    return (c && c.lockMode === 'free') ? 'free' : 'earned';
  }
  /* 'have' = owned/starter/already worn; 'challenge' = locked behind an uncompleted challenge; 'level' = locked by PupilRanks level; 'shop' = locked behind coins */
  function avState(studentId, id) {
    var P = PA(), x = P && P.itemInfo ? P.itemInfo(id) : null;
    if (!x) return 'none';
    if (x.free || avOwns(studentId, id)) return 'have';
    try { if (P.owns && P.owns(studentId, id)) return 'have'; } catch (e) { /* ignore */ }
    var ch = challengeForItem(id);
    if (ch && !challengeProgress(studentId, ch).done) return 'challenge';
    if (avLockMode() !== 'free' && root.PupilRanks && root.PupilRanks.levelOf) {
      var req = avReqLevel(x);
      if (root.PupilRanks.levelOf(studentId) < req) return 'level';
    }
    return 'shop';
  }
  function avPrice(x) {
    if (x && typeof x.price === 'number' && x.price > 0) return x.price;
    return data().config.itemPrices[x.rarity] || data().config.itemPrices.common;
  }
  /** Honest words for the pupil: is the item on the picture already? */
  var petFreeAsked = {};
  function wearNote(P, sid, x) {
    if (x.slot === 'shoes' || x.slot === 'legs') return 'It is in your closet.';
    var wait = P.notPaintedYet ? P.notPaintedYet(sid) : [];
    return wait.indexOf(x.id) >= 0 ? 'It is in your closet. Your new picture is coming.' : 'Wearing it now.';
  }
  function buyAvatar(studentId, id) {
    var P = PA(), x = P && P.itemInfo ? P.itemInfo(id) : null;
    if (!x) return { success: false, error: 'Item not found' };
    if (isNotForSaleItem(x)) return { success: false, error: 'This item is no longer for sale in the shop' };
    var st = avState(studentId, id);
    if (st === 'challenge') {
      var ch = challengeForItem(id);
      return { success: false, error: 'Complete challenge "' + (ch ? ch.name : 'Challenge') + '" first!' };
    }
    if (st === 'level') {
      return { success: false, error: 'Reach Avatar Level ' + avReqLevel(x) + ' first!' };
    }
    if (avLockMode() !== 'free' && root.PupilRanks && root.PupilRanks.levelOf && !x.free) {
      var reqLvl = avReqLevel(x);
      if (root.PupilRanks.levelOf(studentId) < reqLvl) {
        return { success: false, error: 'Reach Avatar Level ' + reqLvl + ' first!' };
      }
    }
    if (st !== 'shop') return { success: false, error: 'You can already wear this' };
    if (isOff('tabs', 'avatar') || isOff('cats', 'av-' + x.slot)) return { success: false, error: 'Your teacher has closed this part of the shop for now' };
    var price = avPrice(x);
    if (balance(studentId) < price) return { success: false, error: 'Not enough coins (need ' + price + ')' };
    var pid = uid('buy');
    avOwnedList(studentId).push(id); touchCos(studentId);
    spend(studentId, price, 'buy-avatar', 'Bought ' + x.name, pid);
    data().purchases.unshift({ id: pid, studentId: studentId, kind: 'avatar', refId: id, name: x.name, icon: '👕', price: price, ts: new Date().toISOString(), status: 'done' });
    save();
    return { success: true, item: x, price: price, balance: balance(studentId) };
  }
  var RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];
  function rarityRank(r) { var i = RARITY_ORDER.indexOf(String(r || 'common')); return i < 0 ? 0 : i; }
  function rewardAvatar(studentId, rarity) {
    var all = avItems().filter(function (x) { return x.slot !== 'skin' && !x.free && !isNotForSaleItem(x) && inSeason(x) && avState(studentId, x.id) === 'shop' && x.rarity !== 'mythic'; });
    var pool = all.filter(function (x) { return x.rarity === rarity; });
    if (!pool.length) pool = all.filter(function (x) { return rarityRank(x.rarity) <= rarityRank(rarity); });   // never better than the box promised
    if (!pool.length) return null;
    var x = pickOne(pool);
    avOwnedList(studentId).push(x.id); touchCos(studentId);
    return { type: 'item', item: { id: x.id, name: x.name, category: 'avatar ' + x.slot, rarity: x.rarity, icon: '👕', image: x.pic, avatar: true, description: 'A new avatar item! It is yours to wear.' } };
  }

  // ---------------------------------------------------------------- class party fund
  function classOfStudent(studentId) { var st = store.getStudent ? store.getStudent(studentId) : null; return st ? (st.classId || null) : null; }
  function fundFor(classId) { return classId ? (data().config.partyFunds[classId] || null) : null; }
  function setFund(classId, name, goal) {
    goal = Math.max(1, Math.round(Number(goal) || 0));
    if (!classId) return { success: false, error: 'Choose a class first' };
    var f = data().config.partyFunds[classId];
    if (!f) f = data().config.partyFunds[classId] = { name: '', goal: 0, raised: 0, donors: {} };
    f.name = String(name || 'Class party').slice(0, 40); f.goal = goal;
    data().config.updatedAt = Date.now(); save();
    return { success: true, fund: f };
  }
  function triggerPartyBonus(classId, f) {
    if (!classId || !f || f.celebrated) return false;
    f.celebrated = true;
    f.celebratedAt = new Date().toISOString();
    var roster = (store.getStudentsByClass ? store.getStudentsByClass(classId) : []) || [];
    var xpBonus = 25;
    roster.forEach(function (stu) {
      if (!stu || !stu.id) return;
      try {
        if (typeof store.awardXP === 'function') {
          var bonus = function () { store.awardXP(stu.id, xpBonus, 'party_bonus', 'Class Party Goal: ' + (f.name || 'Celebration')); };
          if (root.EAAXpGuard) root.EAAXpGuard.system(bonus); else bonus();   // the class paid for it with coins: never stopped
        }
      } catch (e) { /* ignore */ }
    });
    try {
      if (root.dispatchEvent && typeof CustomEvent === 'function') {
        root.dispatchEvent(new CustomEvent('eaa:party-bonus', { detail: { classId: classId, fundName: f.name, xpBonus: xpBonus, count: roster.length } }));
      }
    } catch (e2) { /* ignore */ }
    try {
      if (root.classSoundboard && typeof root.classSoundboard.playFanfare === 'function') root.classSoundboard.playFanfare();
    } catch (e3) { /* ignore */ }
    return true;
  }
  function donate(studentId, amount) {
    var cid = classOfStudent(studentId), f = fundFor(cid);
    amount = Math.round(Number(amount) || 0);
    if (!f || !f.goal) return { success: false, error: 'There is no party fund yet' };
    if (isOff('tabs', 'party')) return { success: false, error: 'The party fund is closed for now' };
    if (f.raised >= f.goal) return { success: false, error: 'The fund is already full!' };
    amount = Math.min(amount, f.goal - f.raised);
    if (amount < 1) return { success: false, error: 'Choose how many coins' };
    if (balance(studentId) < amount) return { success: false, error: 'Not enough coins' };
    spend(studentId, amount, 'donate', 'Gave to the ' + f.name);
    f.raised += amount; f.donors[studentId] = (f.donors[studentId] || 0) + amount;
    var bonusTriggered = false;
    if (f.raised >= f.goal && !f.celebrated) {
      bonusTriggered = triggerPartyBonus(cid, f);
    }
    data().config.updatedAt = Date.now(); save();
    return { success: true, fund: f, full: f.raised >= f.goal, partyBonusAwarded: bonusTriggered, amount: amount, balance: balance(studentId) };
  }
  function resetFund(classId) {
    var f = fundFor(classId); if (!f) return;
    f.raised = 0; f.donors = {}; f.celebrated = false; delete f.celebratedAt; data().config.updatedAt = Date.now(); save();
  }

  // ---------------------------------------------------------------- mystery boxes 2.0
  // Each box can hold a monster item, a sound / title / animal / name plate, a free class reward, coins, or a rare jackpot.
  // It never gives something the student already has (that would be a wasted box).
  // 24 Nov 2026: a box is a fun surprise, not a bargain. On average a box gives back about 75-80% of its price
  // (Bronze 14 → ~11, Silver 25 → ~20, Gold 50 → ~38, Diamond 85 → ~64, valued at the shop prices). Buying in the shop is the better deal.
  // Real prizes (stickers, toys, pens) never come out of a bought box; free class passes do, up to the cap below.
  var BOX_ODDS = {
    BRONZE:    [['item', 35], ['extra', 10], ['voucher', 5],  ['coins', 45], ['jackpot', 5]],
    WOODEN:    [['item', 45], ['extra', 15], ['voucher', 10], ['coins', 25], ['jackpot', 5]],
    GILDED:    [['item', 50], ['extra', 15], ['voucher', 10], ['coins', 20], ['jackpot', 5]],
    CELESTIAL: [['item', 50], ['extra', 15], ['voucher', 10], ['coins', 20], ['jackpot', 5]]
  };
  var BOX_RARITY = { BRONZE: [['common', 100]], WOODEN: [['common', 60], ['rare', 40]], GILDED: [['rare', 60], ['epic', 40]], CELESTIAL: [['epic', 65], ['legendary', 35]] };
  var BOX_JACKPOT = { BRONZE: 'rare', WOODEN: 'epic', GILDED: 'legendary', CELESTIAL: 'legendary' };
  var BOX_VOUCHER_CAP = { BRONZE: 15, WOODEN: 20, GILDED: 30, CELESTIAL: 40 };
  function rollTable(t) { var r = Math.random() * 100, a = 0; for (var i = 0; i < t.length; i++) { a += t[i][1]; if (r < a) return t[i][0]; } return t[t.length - 1][0]; }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function grantMonsterItem(studentId, item) {
    var inv = store.getStudentInventory(studentId);
    inv.push({ id: uid('inv'), studentId: studentId, itemId: item.id, name: item.name, category: item.category, rarity: item.rarity, icon: item.icon, isEquipped: false, quantity: 1, acquiredAt: new Date().toISOString(), source: 'mystery-box' });
    var prof = store.getMonsterProfile(studentId);
    if (prof) {
      if (!prof.unlockedItems) prof.unlockedItems = [];
      if (prof.unlockedItems.indexOf(item.id) === -1) prof.unlockedItems.push(item.id);
      store.updateMonsterProfile(studentId, { unlockedItems: prof.unlockedItems });
    }
  }
  function rewardItem(studentId, rarity) {
    if (monstersHidden() && PA()) return rewardAvatar(studentId, rarity);
    var all = allItems().filter(function (i) { return canSell(i) && !isAvailable(studentId, i) && i.category !== 'creature' && i.rarity !== 'mythic'; });   // creatures and Mythic items are bought with coins, never found in a box
    var pool = all.filter(function (i) { return i.rarity === rarity; });
    if (!pool.length) pool = all.filter(function (x) { return rarityRank(x.rarity) <= rarityRank(rarity); });   // never better than the box promised
    if (!pool.length) return null;
    var it = pickOne(pool);
    grantMonsterItem(studentId, it);
    return { type: 'item', item: { id: it.id, name: it.name, category: it.category, rarity: it.rarity, icon: it.icon || '✨', description: it.description || '' } };
  }
  function rewardExtra(studentId, rarity) {
    var C = CCo(); if (!C) return null;
    var all = C.CATALOG.filter(function (x) { return !extraOwned(studentId, x.id); });
    var pool = all.filter(function (x) { return x.rarity === rarity; });
    if (!pool.length) pool = all.filter(function (x) { return rarityRank(x.rarity) <= rarityRank(rarity); });   // never better than the box promised
    if (!pool.length) return null;
    var x = pickOne(pool);
    giveExtra(studentId, x.id);
    return { type: 'extra', kind: x.kind, item: { id: x.id, name: x.name, category: C.KINDS[x.kind].one, rarity: x.rarity, icon: x.icon, description: x.desc } };
  }
  function rewardLegendaryBoxPrize(studentId) {
    var pool = data().config.privileges.filter(function (p) {
      if (!p.active || !p.boxOnly || p.boxTier !== 'CELESTIAL') return false;
      return !data().requests.some(function (r) { return r.studentId === studentId && r.privilegeId === p.id && r.status !== 'declined'; });
    });
    if (!pool.length) return null;
    var p = pickOne(pool), rid = uid('req'), now = new Date().toISOString();
    data().requests.unshift({ id: rid, studentId: studentId, privilegeId: p.id, name: '💎 LEGENDARY BOX WIN: ' + p.name, icon: p.icon, price: 0, status: 'pending', createdAt: now, decidedAt: null, note: 'Won inside a Diamond (Legendary) Box', voucher: true, boxPrize: true });
    return { type: 'voucher', boxPrize: true, item: { id: p.id, name: p.name, category: 'legendary real prize', rarity: 'legendary', icon: p.icon, image: p.image, description: '🎉 LEGENDARY REAL PRIZE! Show your teacher to receive it!' } };
  }
  function rewardVoucher(studentId, tier) {
    if (tier === 'CELESTIAL' && Math.random() < 0.40) {
      var legPrize = rewardLegendaryBoxPrize(studentId);
      if (legPrize) return legPrize;
    }
    var cap = BOX_VOUCHER_CAP[tier] || 20;   // free class passes; real prizes only via the Diamond-box prize above
    var pool = data().config.privileges.filter(function (p) { return p.active && !p.coinsOnly && !p.boxOnly && !p.image && p.price <= cap; });
    if (!pool.length) return null;
    var p = pickOne(pool), rid = uid('req'), now = new Date().toISOString();
    data().requests.unshift({ id: rid, studentId: studentId, privilegeId: p.id, name: 'FREE: ' + p.name, icon: p.icon, price: 0, status: 'approved', createdAt: now, decidedAt: now, note: 'Won in a Mystery Box', voucher: true });
    return { type: 'voucher', item: { id: 'voucher', name: 'Free: ' + p.name, category: 'free reward', rarity: tier === 'WOODEN' ? 'rare' : 'epic', icon: p.icon, description: 'Show your teacher. This one is free!' } };
  }
  function boxCoins(tier) {
    var pr = Number(data().config.boxPrices[tier]) || 10;
    var minC = Math.max(2, Math.ceil(pr * 0.75));
    var maxC = Math.max(minC + 2, Math.round(pr * 0.95));
    return [minC, maxC];
  }
  function jackpotCoins(tier) { return Math.max(10, Math.round((Number(data().config.boxPrices[tier]) || 10) * 1.5)); }
  function rewardCoins(studentId, tier, fixed) {
    var r = boxCoins(tier);
    var rolled = r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
    var n = (typeof fixed === 'number' && fixed > 0) ? Math.max(r[0], Math.round(fixed)) : rolled;
    var w = wallet(studentId);
    w.grants += n; log(w, n, 'box', 'Mystery box coins');
    return { type: 'coins', amount: n, item: { id: 'coins', name: '+' + n + ' coins!', category: 'coins', rarity: 'rare', icon: '🪙', description: 'The box was full of coins!' } };
  }
  function openBox2(boxId, studentId) {
    if (store._ensureMysteryBoxState) store._ensureMysteryBoxState();
    var box = (store.state.mysteryBoxes || []).filter(function (b) { return b.id === boxId; })[0];
    if (!box) return { success: false, error: 'Mystery box not found' };
    if (box.studentId !== studentId) return { success: false, error: 'This box belongs to another student' };
    if (box.isOpened) return { success: false, error: 'This mystery box is already opened' };
    var d = data();
    if (!d.boxPity || typeof d.boxPity !== 'object') d.boxPity = {};
    var pity = Number(d.boxPity[studentId]) || 0;
    var tier = BOX_ODDS[box.boxTier] ? box.boxTier : 'WOODEN';
    var kind = rollTable(BOX_ODDS[tier]), rarity = rollTable(BOX_RARITY[tier]), res = null;
    // 3-box pity counter: after 2 consecutive coin-only boxes, guarantee an item/extra/voucher on the 3rd box
    if (pity >= 2) {
      kind = 'pity-gear';
      var pityRarity = BOX_JACKPOT[tier] || rarity;
      res = rewardItem(studentId, pityRarity) || rewardItem(studentId, rarity) || rewardExtra(studentId, rarity) || rewardVoucher(studentId, tier);
    } else if (kind === 'item') res = rewardItem(studentId, rarity) || rewardExtra(studentId, rarity);
    else if (kind === 'extra') res = rewardExtra(studentId, rarity) || rewardItem(studentId, rarity);
    else if (kind === 'voucher') res = rewardVoucher(studentId, tier);
    else if (kind === 'coins') res = rewardCoins(studentId, tier);
    else { var jr = BOX_JACKPOT[tier] || 'rare'; res = rewardItem(studentId, jr) || rewardExtra(studentId, jr) || rewardCoins(studentId, tier, jackpotCoins(tier)); }
    if (!res) res = rewardCoins(studentId, tier);
    if (res.type === 'coins' && kind !== 'jackpot') {
      d.boxPity[studentId] = pity + 1;
    } else {
      d.boxPity[studentId] = 0;
    }
    box.isOpened = true; box.openedAt = new Date().toISOString();
    // 23 Dec 2026: keep what was inside, so the teacher and the pupil can look it up later
    box.prize = String((res.item && res.item.name) || '').slice(0, 60);
    var boughtRow = d.purchases.filter(function (p) { return p.refId === box.id; })[0];
    if (boughtRow) boughtRow.prize = box.prize;
    save();
    return { success: true, boxId: box.id, boxTier: box.boxTier, item: res.item, isDuplicate: false, bonusXp: 0, bonusCoins: res.type === 'coins' ? res.amount : 0,
      pityCount: d.boxPity[studentId], pityTriggered: pity >= 2 && res.type !== 'coins',
      reward: { type: res.type, kind: res.kind || null, amount: res.amount || 0, rolled: kind }, openedAt: box.openedAt };
  }


  // ---------------------------------------------------------------- cloud save
  // One hidden row in the classes table (grade "System", archived), same pattern the cloud library already uses.
  // It holds a small bundle per student: coins, purchases, requests, boxes and items. Newest copy of each student wins.
  var CLOUD_ID = 'class-classroom-store-sync';
  var cloudState = 'local';            // local | saving | saved | error
  var cloudAt = 0, pushTimer = null, pulling = false, lastPull = 0;

  function cloudClient() {
    var A = root.AdventureSupabase;
    if (!A || !A.isConfigured) return null;
    try { return A.client || (A._ensureClient && A._ensureClient()) || null; } catch (e) { return null; }
  }
  function stampOf(id) {
    var d = data(), t = 0;
    function up(x) { var v = x ? new Date(x).getTime() : 0; if (v > t) t = v; }
    var w = d.wallets[id];
    if (w) (w.ledger || []).forEach(function (l) { up(l.ts); });
    d.requests.forEach(function (r) { if (r.studentId === id) { up(r.createdAt); up(r.decidedAt); } });
    d.purchases.forEach(function (p) { if (p.studentId === id) up(p.ts); });
    // the platform re-creates 3 starter boxes (ids ending -wood-1, -gilded-1, -celestial-1) on every fresh device: they say nothing about what the student did
    (store.state.mysteryBoxes || []).forEach(function (b) { if (b.studentId === id) { if (!/-(wood|gilded|celestial)-1$/.test(String(b.id))) up(b.createdAt); up(b.openedAt); } });
    ((store.state.studentInventories || {})[id] || []).forEach(function (e) { up(e.acquiredAt); });
    if (d.cosmetics && d.cosmetics[id] && d.cosmetics[id].updatedAt) up(d.cosmetics[id].updatedAt);
    return t;
  }
  function bundleFor(id) {
    var d = data(), w = d.wallets[id];
    if (!w) return null;
    var boxes = (store.state.mysteryBoxes || []).filter(function (b) { return b.studentId === id; });
    return {
      v: 1, updatedAt: stampOf(id),
      wallet: { earnedHigh: w.earnedHigh, grants: w.grants, spent: w.spent, ledger: (w.ledger || []).slice(0, 20) },
      requests: d.requests.filter(function (r) { return r.studentId === id; }).slice(0, 40),
      purchases: d.purchases.filter(function (p) { return p.studentId === id; }).slice(0, 40),
      boxes: boxes.filter(function (b) { return !b.isOpened; }).concat(boxes.filter(function (b) { return b.isOpened; }).slice(-10)),
      inventory: ((store.state.studentInventories || {})[id] || []).slice(0, 150),
      cosmetics: (d.cosmetics && d.cosmetics[id]) ? JSON.parse(JSON.stringify(d.cosmetics[id])) : null,
      challenges: (d.challenges && d.challenges[id]) ? JSON.parse(JSON.stringify(d.challenges[id])) : null
    };
  }
  function adoptBundle(id, b) {
    var d = data();
    if (store._ensureMysteryBoxState) store._ensureMysteryBoxState();
    d.wallets[id] = { earnedHigh: b.wallet.earnedHigh || 0, grants: b.wallet.grants || 0, spent: b.wallet.spent || 0, ledger: (b.wallet.ledger || []).slice() };
    d.requests = d.requests.filter(function (r) { return r.studentId !== id; }).concat(b.requests || []).sort(function (a, c) { return String(c.createdAt).localeCompare(String(a.createdAt)); });
    d.purchases = d.purchases.filter(function (p) { return p.studentId !== id; }).concat(b.purchases || []).sort(function (a, c) { return String(c.ts).localeCompare(String(a.ts)); });
    store.state.mysteryBoxes = (store.state.mysteryBoxes || []).filter(function (x) { return x.studentId !== id; }).concat(b.boxes || []);
    if (!store.state.studentInventories) store.state.studentInventories = {};
    store.state.studentInventories[id] = (b.inventory || []).slice();
    if (b.cosmetics) d.cosmetics[id] = b.cosmetics;
    if (b.challenges) d.challenges[id] = b.challenges;
  }
  /** Take the cloud copy of any student that is newer than ours. Returns true when something changed. */
  function adoptDoc(doc) {
    if (!doc || typeof doc !== 'object') return false;
    var changed = false, d = data();
    Object.keys(doc.students || {}).forEach(function (id) {
      var b = doc.students[id];
      if (!b || !b.wallet) return;
      if ((b.updatedAt || 0) > stampOf(id) || !d.wallets[id]) { adoptBundle(id, b); changed = true; }
    });
    if (doc.cfg) { if ((doc.cfgAt || 0) > (d.config.updatedAt || 0)) { d.config = doc.cfg; d.config.updatedAt = doc.cfgAt; data(); changed = true; } else if (Array.isArray(doc.cfg.calendar)) { d.config.calendar = d.config.calendar || []; var have = {}; d.config.calendar.forEach(function (ev) { if (ev && ev.id) have[ev.id] = 1; }); doc.cfg.calendar.forEach(function (ev) { if (ev && ev.id && /^ev-/.test(ev.id) && !have[ev.id]) { d.config.calendar.push(ev); changed = true; } }); } } try { if (root.CalendarView && root.CalendarView.ensureSeeded) root.CalendarView.ensureSeeded(); } catch (e) { /* ignore */ }
    return changed;
  }
  /* 30 Dec 2026: 4B was saved with wrong times (Mon 09:45, Tue 09:00 + 09:45, no Thursday). The teacher's real timetable is
     Tue 16:05 + 16:55 and Thu 09:00. Only that exact old pattern is changed, when it is read, so no newer edit is touched
     and an old copy on another device can never bring the wrong times back. */
  function fix4bTimes(tt) {
    var b = tt && tt['class-4b']; if (!b) return tt;
    var at = function (d) { return (b[d] || []).map(function (e) { return e && e.t; }).sort().join(); };
    if (at(1) !== '09:45' || at(2) !== '09:00,09:45' || at(4) !== '') return tt;
    b[4] = [Object.assign({}, b[1][0], { t: '09:00' })];
    b[2] = b[2].map(function (e) { return Object.assign({}, e, { t: e.t === '09:00' ? '16:05' : '16:55' }); });
    delete b[1];
    return tt;
  }
  function parseRow(row) { try { return row && row.description ? JSON.parse(row.description) : null; } catch (e) { return null; } }

  // 12 Nov 2026: monsters are hidden. Shop items that have no avatar version (the Sky Dragon creature) are refunded once.
  // Runs on the teacher's signed-in device right after the cloud copy is read, so it works on the newest data;
  // the flag in the shared settings stops it from running twice. Coins go back with "Refund: <item>" in the pupil's history.
  function retiredItem(refId) {
    var P = PA();
    if (!P || !P.itemInfo) return false;
    if (String(refId).indexOf('set-') === 0) return false;
    return !P.itemInfo(refId);
  }
  function refundRetired() {
    var d = data();
    if (d.config.refundRetiredV1 || !monstersHidden() || !PA() || !PA().itemInfo) return 0;
    var n = 0;
    d.purchases.slice().forEach(function (p) {
      if (p.kind !== 'item' || p.status !== 'done' || !retiredItem(p.refId)) return;
      var r = undoPurchase(p.id); if (r && r.success) n++;
    });
    d.config.refundRetiredV1 = 1; d.config.refundRetiredCount = n; d.config.updatedAt = Date.now();
    save();
    return n;
  }
  async function cloudPull() {
    var docs = (root.cloudDocuments && typeof root.cloudDocuments.load === 'function' && (!root.cloudDocuments.isAvailable || root.cloudDocuments.isAvailable())) ? root.cloudDocuments : null;
    var client = cloudClient();
    if ((!docs && !client) || pulling) return false;
    pulling = true;
    try {
      var parsed = null;
      if (docs && typeof docs.load === 'function') {
        var loaded = await docs.load(CLOUD_ID);
        lastPull = Date.now();
        if (loaded && loaded.v === 1 && loaded.students) {
          parsed = loaded;
        }
      } else {
        var res = await client.from('classes').select('description').eq('id', CLOUD_ID).maybeSingle();
        lastPull = Date.now();
        if (res && res.error) throw res.error;
        parsed = parseRow(res && res.data);
      }
      var changed = adoptDoc(parsed);
      if (changed) { store.saveState(); store.notify(); }
      try { if (refundRetired()) changed = true; } catch (eR) { /* try again next time */ }
      return changed;
    } catch (e) { cloudState = 'error'; return false; }
    finally { pulling = false; }
  }
  async function cloudPush() {
    var docs = (root.cloudDocuments && typeof root.cloudDocuments.mergeAndSave === 'function' && (!root.cloudDocuments.isAvailable || root.cloudDocuments.isAvailable())) ? root.cloudDocuments : null;
    var client = cloudClient();
    if (!docs && !client) { cloudState = 'local'; return false; }
    cloudState = 'saving';
    try {
      var d = data();
      var mergeRemote = function (existing) {
        var remote = (existing && existing.v === 1 && existing.students) ? existing : { v: 1, students: {}, cfg: null, cfgAt: 0 };
        if (!remote.students) remote.students = {};
        Object.keys(d.wallets).forEach(function (id) {
          var lb = bundleFor(id), rb = remote.students[id];
          if (lb && (!rb || (lb.updatedAt || 0) >= (rb.updatedAt || 0))) remote.students[id] = lb;
        });
        if ((d.config.updatedAt || 0) >= (remote.cfgAt || 0)) { remote.cfg = d.config; remote.cfgAt = d.config.updatedAt || 0; }
        return remote;
      };
      if (docs && typeof docs.mergeAndSave === 'function') {
        var saved = await docs.mergeAndSave(CLOUD_ID, mergeRemote, { name: 'Classroom Store Sync' });
        if (!saved || !saved.saved) {
          cloudState = (saved && saved.paused) ? 'local' : 'error';
          return false;
        }
      } else {
        var res = await client.from('classes').select('description').eq('id', CLOUD_ID).maybeSingle();
        if (res && res.error) throw res.error;
        var remote = mergeRemote(parseRow(res && res.data));
        var up = await client.from('classes').upsert({ id: CLOUD_ID, name: 'Classroom Store Sync', grade: 'System', teacher: 'System', description: JSON.stringify(remote), archived: true, updated_at: new Date().toISOString() }, { onConflict: 'id' });
        if (up && up.error) throw up.error;
      }
      cloudState = 'saved'; cloudAt = Date.now();
      return true;
    } catch (e) { cloudState = 'error'; return false; }
  }
  function schedulePush() {
    if (!cloudClient()) { cloudState = 'local'; return; }
    cloudState = 'saving';
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { pushTimer = null; cloudPush().then(function () { if (root.__csRefreshStatus) root.__csRefreshStatus(); }); }, 1500);
  }
  function cloudLabel() {
    var map = { local: '💾 Saved on this device only', saving: '☁️ Saving to the cloud…', saved: '☁️ Saved to the cloud', error: '⚠️ Cloud save failed, kept on this device' };
    var k = cloudClient() ? cloudState : 'local';
    return k === 'local' ? '' : (map[k] || '');
  }
  // pull once the cloud connection is ready, and again whenever the window gets focus (at most once a minute)
  (function startCloud() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (cloudClient()) { clearInterval(t); cloudPull().then(function (c) { if (c && root.renderCurrentView) root.renderCurrentView(); }); }
      else if (tries > 40) clearInterval(t);
    }, 1500);
    if (root.addEventListener) root.addEventListener('focus', function () {
      if (cloudClient() && Date.now() - lastPull > 60000) cloudPull().then(function (c) { if (c && root.renderCurrentView) root.renderCurrentView(); });
    });
  })();
  // Mystery boxes 2.0: the platform's box opening now goes through openBox2 (see above); it saves and syncs by itself
  if (store.openMysteryBox && !store.openMysteryBox.__cs) {
    store.openMysteryBox = function (boxId, studentId) { return openBox2(boxId, studentId); };
    store.openMysteryBox.__cs = true;
  }

  // ---------------------------------------------------------------- UI (shared)
  var studentTab = (root.EAA_HIDE_MONSTERS !== false) ? 'avatar' : 'items', itemFilter = 'all';
  var studioMode = 'shop'; // 'shop' | 'closet' | 'prizes' | 'teacher'
  var shopTier = 'all'; // legacy alias
  var shopAisle = 'all'; // 'all' | 'sets' | 'outfits' | 'hats' | 'gear' | 'magic' | 'flair'
  var shopOutfitsSub = 'all'; // 'all' | 'clothing' | 'legs' | 'shoes'
  var shopLevelFilter = 0; // 0 (All) | 1 | 3 | 5 | 7 | 9
  var shopFlairSub = 'extras'; // 'extras' | 'challenges'
  var shopSection = 'featured'; // legacy alias
  var shopSearchQ = '';
  var shopSearchOpen = false;
  var shopSort = 'low'; // 'low' | 'high'
  var AV_PAGE = 15, avLimit = AV_PAGE;
  var avSlot = 'all', avOwnFilter = 'all', avEmotion = 'smile', avTryId = '', avTrySetId = '', avTrySurprise = null, avPrevSid = '', avPrevTimer = 0;
  var arrivalSetId = 'lantern-guardian', shopSetFilter = '', shelfExpanded = {};
  var arrivalPrevCache = {}, arrivalPrevKey = '', arrivalPrevTimer = 0;
  var avColorsOpen = false;
  var avTrimmed = {};   // wear pictures sit on a full body-sized canvas: crop them to the item for the shop cards
  var bzBurstActive = false, bzBurstTimer = 0;
  var bzPopActive = false, bzPopTimer = 0;
  var bzAudioCtx = null;

  var KID_AISLES = [
    { id: 'all',    label: 'All',                ico: 'all',     ac: '#141414' },
    { id: 'custom', label: 'Avatar Studio',      ico: 'palette', ac: '#141414' },
    { id: 'pets',   label: 'Pets & Companions',  ico: 'pet',     ac: '#141414' },
    { id: 'auras',  label: 'Auras',              ico: 'aura',    ac: '#141414' },
    { id: 'flair',  label: 'Board Flair',        ico: 'sound',   ac: '#141414' }
  ];
  var AISLE_SLOTS = {
    pets:  ['pet'],
    auras: ['aura']
  };
  var CUSTOM_MIX_SLOTS = [
    { key: 'hat', label: 'Hats', ico: 'hat', items: [
      { id: 'hat-crown', name: 'Royal Crown', pic: 'assets/avatars/wear/hat-crown.webp' },
      { id: 'hat-explorer', name: 'Explorer Hat', pic: 'assets/avatars/wear/hat-explorer.webp' },
      { id: 'hat-wizard', name: 'Star Wizard Hat', pic: 'assets/avatars/wear/hat-wizard.webp' },
      { id: 'cs-pirate-hat', name: 'Pirate Captain Hat', pic: 'assets/avatars/wear/cs-pirate-hat.webp' },
      { id: 'cs-beanie', name: 'Cozy Red Beanie', pic: 'assets/avatars/wear/cs-beanie.webp' },
      { id: 'hat-flower', name: 'Flower Crown', pic: 'assets/avatars/wear/hat-flower.webp' },
      { id: 'cs-space-helmet', name: 'Space Helmet', pic: 'assets/avatars/wear/cs-space-helmet.webp' },
      { id: 'cs-detective-cap', name: 'Detective Cap', pic: 'assets/avatars/wear/cs-detective-cap.webp' },
      { id: 'cs-knight-helm', name: 'Knight Helmet', pic: 'assets/avatars/wear/cs-knight-helm.webp' },
      { id: 'cs-wiz-hat', name: 'Purple Mage Hat', pic: 'assets/avatars/wear/cs-wiz-hat.webp' },
      { id: 'cs-ranger-hat', name: 'Forest Ranger Hat', pic: 'assets/avatars/wear/cs-ranger-hat.webp' },
      { id: 'cs-night-cap', name: 'Starry Night Cap', pic: 'assets/avatars/wear/cs-night-cap.webp' }
    ]},
    { key: 'glasses', label: 'Glasses', ico: 'glasses', items: [
      { id: 'glasses-round', name: 'Round Glasses', pic: 'assets/avatars/wear/glasses-round.webp' },
      { id: 'glasses-goggles', name: 'Pilot Goggles', pic: 'assets/avatars/wear/glasses-goggles.webp' },
      { id: 'cs-rock-shades', name: 'Pink Star Shades', pic: 'assets/avatars/wear/cs-rock-shades.webp' },
      { id: 'cs-robot-visor', name: 'Cyber Visor', pic: 'assets/avatars/wear/cs-robot-visor.webp' },
      { id: 'cs-hero-mask', name: 'Hero Mask', pic: 'assets/avatars/wear/cs-hero-mask.webp' },
      { id: 'cs-diver-mask', name: 'Diver Snorkel Mask', pic: 'assets/avatars/wear/cs-diver-mask.webp' },
      { id: 'cs-pirate-patch', name: 'Pirate Eyepatch', pic: 'assets/avatars/wear/cs-pirate-patch.webp' }
    ]},
    { key: 'top', label: 'Outfits', ico: 'clothing', items: [
      { id: 'clothing-school-jacket', name: 'Varsity Blazer', pic: 'assets/avatars/wear/clothing-school-jacket__wave.webp' },
      { id: 'clothing-hoodie', name: 'Cozy Blue Hoodie', pic: 'assets/avatars/wear/clothing-hoodie__wave.webp' },
      { id: 'clothing-winter', name: 'Red Puffer Jacket', pic: 'assets/avatars/wear/clothing-winter__wave.webp' },
      { id: 'clothing-space', name: 'Astronaut Suit', pic: 'assets/avatars/wear/clothing-space__wave.webp' },
      { id: 'clothing-hero', name: 'Superhero Suit', pic: 'assets/avatars/wear/clothing-hero__wave.webp' },
      { id: 'clothing-royal-robe', name: 'Royal Velvet Robe', pic: 'assets/avatars/wear/clothing-royal-robe__wave.webp' },
      { id: 'clothing-knight-armor', name: 'Silver Knight Armor', pic: 'assets/avatars/wear/clothing-knight-armor__wave.webp' },
      { id: 'clothing-dragon-armor', name: 'Dragon Scale Armor', pic: 'assets/avatars/wear/clothing-dragon-armor__wave.webp' },
      { id: 'clothing-magic-robe', name: 'Star Magic Robe', pic: 'assets/avatars/wear/clothing-magic-robe__wave.webp' },
      { id: 'cs-my-pharaoh-robe', name: 'Pharaoh Robe', pic: 'assets/avatars/wear/cs-my-pharaoh-robe__wave.webp' },
      { id: 'cs-leg-wonder-tunic', name: 'Wonderland Tunic', pic: 'assets/avatars/wear/cs-leg-wonder-tunic__wave.webp' },
      { id: 'cs-ninja-gi', name: 'Shadow Ninja Gi', pic: 'assets/avatars/wear/cs-ninja-gi__wave.webp' }
    ]},
    { key: 'back', label: 'Wings & Bags', ico: 'backpack', items: [
      { id: 'bp-adv-bag', name: 'Adventure Backpack', pic: 'assets/avatars/wear/bp-adv-bag.webp' },
      { id: 'bp-explorer', name: 'Explorer Pack', pic: 'assets/avatars/wear/bp-explorer.webp' },
      { id: 'bp-book', name: 'Star Bookbag', pic: 'assets/avatars/wear/bp-book.webp' },
      { id: 'cs-jetpack', name: 'Rocket Jetpack', pic: 'assets/avatars/wear/cs-jetpack.webp' },
      { id: 'cs-my-firefly-wings', name: 'Firefly Wings', pic: 'assets/avatars/wear/cs-my-firefly-wings.webp' },
      { id: 'cs-my-phoenix-wings', name: 'Phoenix Wings', pic: 'assets/avatars/wear/cs-my-phoenix-wings.webp' },
      { id: 'cs-fairy-wings', name: 'Crystal Fairy Wings', pic: 'assets/avatars/wear/cs-fairy-wings.webp' },
      { id: 'bp-mini-wings', name: 'Cloud Angel Wings', pic: 'assets/avatars/wear/bp-mini-wings.webp' }
    ]},
    { key: 'neck', label: 'Neck', ico: 'neck', items: [
      { id: 'neck-pharaoh-collar', name: 'Pharaoh Collar', pic: 'assets/avatars/wear/neck-pharaoh-collar.webp' },
      { id: 'neck-medal', name: 'Gold Medal', pic: 'assets/avatars/wear/neck-medal.webp' },
      { id: 'neck-pendant', name: 'Star Pendant', pic: 'assets/avatars/wear/neck-pendant.webp' },
      { id: 'neck-star', name: 'Shooting Star Tie', pic: 'assets/avatars/wear/neck-star.webp' },
      { id: 'neck-badge', name: 'Explorer Badge', pic: 'assets/avatars/wear/neck-badge.webp' },
      { id: 'neck-explorer', name: 'Adventure Scarf', pic: 'assets/avatars/wear/neck-explorer.webp' }
    ]},
    { key: 'prop', label: 'Props', ico: 'accessory', items: [
      { id: 'cs-teddy', name: 'Cuddly Teddy', pic: 'assets/avatars/wear/cs-teddy.webp' },
      { id: 'acc-trophy', name: 'Champion Trophy', pic: 'assets/avatars/wear/acc-trophy.webp' },
      { id: 'cs-guitar', name: 'Rock Guitar', pic: 'assets/avatars/wear/cs-guitar.webp' },
      { id: 'acc-book', name: 'Magic Storybook', pic: 'assets/avatars/wear/acc-book.webp' },
      { id: 'acc-microphone', name: 'Star Microphone', pic: 'assets/avatars/wear/acc-microphone.webp' },
      { id: 'cs-wiz-staff', name: 'Wizard Staff', pic: 'assets/avatars/wear/cs-wiz-staff.webp' },
      { id: 'cs-knight-shield', name: 'Knight Shield', pic: 'assets/avatars/wear/cs-knight-shield.webp' },
      { id: 'cs-parrot', name: 'Pirate Parrot', pic: 'assets/avatars/wear/cs-parrot.webp' }
    ]}
  ];
  var customMixSlot = 'hat';
  var customMixDraft = {}; // studentId -> { hat, glasses, top, back, neck, prop, note }
  var skinThumbCache = {}; // studentId|skinId -> dataURL
  function getCustomDraft(sid) {
    if (!customMixDraft[sid]) customMixDraft[sid] = { note: '' };
    return customMixDraft[sid];
  }
  /** Avatar Studio price: free when the pupil already owns every piece picked, so a new picture of bought clothes costs nothing. */
  function studioOrderPrice(sid, items) {
    var c = data().config;
    var full = (c && typeof c.pixarOrderPrice === 'number') ? Math.max(0, Math.round(c.pixarOrderPrice)) : 150;
    var ids = Object.keys(items || {}).map(function (k) { return items[k]; }).filter(Boolean);
    if (!ids.length) return full;
    return ids.every(function (id) { return avState(sid, id) === 'have'; }) ? 0 : full;
  }
  function hydrateSkinThumbs(sid, skinIds) {
    var P = PA();
    if (!P || !P.previewLook || !sid || !skinIds || !skinIds.length) return;
    skinIds.forEach(function (skId) {
      var key = sid + '|' + skId;
      if (skinThumbCache[key]) return;
      skinThumbCache[key] = 'pending';
      P.previewLook(sid, { itemId: skId, emotion: 'smile' }).then(function (u) {
        if (!u) return;
        skinThumbCache[key] = u;
        var imgs = root.document && root.document.querySelectorAll('img[data-skin-thumb="' + key + '"]');
        if (imgs) Array.prototype.forEach.call(imgs, function (im) { im.src = u; });
      }).catch(function () { delete skinThumbCache[key]; });
    });
  }
  var SURPRISE_CHEERS = [
    'Ta-da! Looking super cool!',
    'Whoa! What an awesome combo!',
    'Hoo-ray! Ready for adventure!',
    'Ta-da! You shine like a star!'
  ];
  function playBoutiqueChime(kind) {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!bzAudioCtx) bzAudioCtx = new AC();
      if (bzAudioCtx.state === 'suspended' && bzAudioCtx.resume) bzAudioCtx.resume().catch(function () {});
      var now = bzAudioCtx.currentTime;
      var notes = kind === 'surprise'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'set'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [523.25, 783.99];
      var step = kind === 'try' ? 0.045 : 0.055;
      var dur = kind === 'try' ? 0.24 : 0.36;
      var peak = kind === 'try' ? 0.045 : 0.065;
      notes.forEach(function (freq, idx) {
        var t0 = now + idx * step;
        var osc1 = bzAudioCtx.createOscillator();
        var osc2 = bzAudioCtx.createOscillator();
        var gain = bzAudioCtx.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, t0);
        osc2.frequency.setValueAtTime(freq * 2, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(peak, t0 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        var g2 = bzAudioCtx.createGain();
        g2.gain.setValueAtTime(0.22, t0);
        osc1.connect(gain);
        osc2.connect(g2);
        g2.connect(gain);
        gain.connect(bzAudioCtx.destination);
        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(t0 + dur + 0.02);
        osc2.stop(t0 + dur + 0.02);
      });
    } catch (e) { /* audio optional */ }
  }

  var BZ_ICO_PATHS = {
    shop: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/>',
    closet: '<path d="M12 6a2 2 0 1 0-2-2"/><path d="M12 6v2l8 5H4l8-5"/><path d="M6 13v6h12v-6"/>',
    box: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 8c-2.5 0-4.5-1.2-4.5-3S9.5 2.5 12 6c2.5-3.5 4.5-2.8 4.5-1s-2 3-4.5 3z"/>',
    teacher: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
    podium: '<path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v4"/><path d="M8 20h8"/>',
    back: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
    arrowRight: '<path d="M5 12h14"/><path d="M13 5l7 7-7 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
    sortLow: '<path d="M4 18h5"/><path d="M4 12h9"/><path d="M4 6h14"/><path d="M18 9v10"/><path d="M15 16l3 3 3-3"/>',
    sortHigh: '<path d="M4 16l3-9 5 4 5-4 3 9z"/><path d="M4 19h16"/>',
    sparkle: '<path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/>',
    trophy: '<path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v4"/><path d="M8 20h8"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18"/><path d="M6 6l12 12"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12h11l2-8H6.2"/>',
    cube3d: '<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><path d="M12 22V12"/><path d="M20.5 7L12 12 3.5 7"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
    laugh: '<circle cx="12" cy="12" r="9"/><path d="M8 14h8a4 4 0 0 1-8 0z"/><path d="M8 9.5l2-1"/><path d="M16 9.5l-2-1"/>',
    wink: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><path d="M13.5 10h3"/>',
    stand: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7"/><path d="M8 11h8"/><path d="M9.5 21l2.5-6 2.5 6"/>',
    wave: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7"/><path d="M6 7l6 4 5-2"/><path d="M9.5 21l2.5-6 2.5 6"/>',
    cheer: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7"/><path d="M6 6l6 4 6-4"/><path d="M9.5 21l2.5-6 2.5 6"/>',
    girl: '<circle cx="12" cy="6" r="3"/><path d="M7 20l2.5-8h5L17 20z"/>',
    boy: '<circle cx="12" cy="6" r="3"/><path d="M8 20v-7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v7"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.5-1 2.5-2.2 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5 0-1.2 1-2.2 2.2-2.2H18a3 3 0 0 0 3-3A8.5 8.5 0 0 0 12 3z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1" fill="currentColor"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="9" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="9" cy="15" r="1.1" fill="currentColor"/><circle cx="15" cy="15" r="1.1" fill="currentColor"/>',
    broom: '<path d="M19 3l-7 7"/><path d="M5 19l5-9 4 4-9 5z"/><path d="M3 21l3-3"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    all: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    clothing: '<path d="M8 4l4 2 4-2 4 3-2 4-2-1v10H8V10l-2 1-2-4z"/>',
    legs: '<path d="M7 4h10l1 16h-4l-2-9-2 9H6z"/>',
    shoes: '<path d="M3 16l4-5 4 2 4-2 6 3v3H3z"/>',
    hat: '<path d="M3 17h18"/><path d="M6 17l2-9h8l2 9"/>',
    wig: '<path d="M6 15a6 6 0 1 1 12 0c0 2-1.5 3.5-2.5 4H8.5C7.5 18.5 6 17 6 15z"/>',
    glasses: '<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3"/>',
    backpack: '<rect x="6" y="7" width="12" height="13" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/>',
    neck: '<circle cx="12" cy="16" r="3"/><path d="M7 5a7 7 0 0 0 10 0"/>',
    accessory: '<path d="M5 19L19 5"/><path d="M15 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
    aura: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M5 5l2 2"/><path d="M17 17l2 2"/><path d="M17 7l2-2"/><path d="M5 19l2-2"/>',
    pet: '<circle cx="7" cy="9" r="1.6" fill="currentColor"/><circle cx="12" cy="7" r="1.6" fill="currentColor"/><circle cx="17" cy="9" r="1.6" fill="currentColor"/><path d="M7 17c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>',
    extras: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    sound: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
    title: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>',
    pack: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
    plate: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 12h10"/>',
    party: '<path d="M4 20l5-13 8 8z"/><path d="M14 5l2-2"/><path d="M18 9l3-1"/><path d="M15 11l2 2"/>',
    star: '<path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    hand: '<path d="M18 11V6a1.5 1.5 0 0 0-3 0v4"/><path d="M15 10V4.5a1.5 1.5 0 0 0-3 0V10"/><path d="M12 10V5.5a1.5 1.5 0 0 0-3 0V12"/><path d="M9 12V8.5a1.5 1.5 0 0 0-3 0V14a6 6 0 0 0 12 0v-3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  var BZ_ICO = {
    svg: function (name, size) {
      var sz = size || 16;
      var p = BZ_ICO_PATHS[name] || BZ_ICO_PATHS.star;
      return '<svg class="bz-ico" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    },
    lantern: function (idx) {
      var gid = 'bzLanGlow' + (idx || 0);
      return '<svg class="bz-lantern-svg" width="32" height="44" viewBox="0 0 32 44" fill="none" aria-hidden="true">' +
        '<line x1="16" y1="0" x2="16" y2="7" stroke="#A87A22" stroke-width="2"/>' +
        '<rect x="11" y="7" width="10" height="4" rx="1.5" fill="#8B5A2B" stroke="#C99A3B" stroke-width="1.2"/>' +
        '<ellipse cx="16" cy="22" rx="11" ry="12" fill="url(#' + gid + ')" stroke="#C99A3B" stroke-width="1.6"/>' +
        '<path d="M16 10c-4 3-4 21 0 24M16 10c4 3 4 21 0 24" stroke="#C99A3B" stroke-width="1.1" opacity="0.65"/>' +
        '<rect x="12" y="33" width="8" height="3.5" rx="1.2" fill="#8B5A2B" stroke="#C99A3B" stroke-width="1.2"/>' +
        '<line x1="16" y1="36.5" x2="16" y2="43" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>' +
        '<defs><radialGradient id="' + gid + '" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="55%" stop-color="#FCD34D"/><stop offset="100%" stop-color="#D97706"/></radialGradient></defs>' +
      '</svg>';
    }
  };
  var BOX_WEBP = { BRONZE: 'box_bronze', WOODEN: 'box_silver', GILDED: 'box_gold', CELESTIAL: 'box_diamond' };
  function coinImg(sz) {
    var s = sz || 16;
    return '<img class="bz-coin-img" src="assets/store/coin_one.webp" alt="" style="width:' + s + 'px;height:' + s + 'px;object-fit:contain;vertical-align:-3px;flex-shrink:0;">';
  }
  function boxImg(tier, open, sz) {
    var k = BOX_WEBP[String(tier || '').toUpperCase()] || 'box_silver';
    var s = sz || 104;
    return '<img class="bz-box-img" src="assets/store/' + k + (open ? '_open' : '') + '.webp" alt="" draggable="false" style="width:' + s + 'px;height:' + s + 'px;object-fit:contain;">';
  }
  function burstSparksHtml() {
    var cols = ['#F4B860', '#FF5FA2', '#2FC58A', '#4F9DFF', '#FCD34D', '#FFF8E8'];
    var html = '';
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2;
      var dist = 74 + (i % 3) * 34;
      var bx = Math.round(Math.cos(ang) * dist);
      var by = Math.round(Math.sin(ang) * dist - 16);
      html += '<i class="bz-spark" style="--bx:' + bx + 'px;--by:' + by + 'px;--sc:' + cols[i % cols.length] + ';animation-delay:' + ((i % 4) * 0.05) + 's;"></i>';
    }
    return html;
  }
  function triggerBurst() {
    bzBurstActive = true;
    clearTimeout(bzBurstTimer);
    bzBurstTimer = setTimeout(function () {
      bzBurstActive = false;
      try {
        var el = root.document && root.document.getElementById('bz-burst');
        if (el) el.classList.remove('is-active');
      } catch (e) {}
    }, 1150);
  }
  function triggerPop(withBurst) {
    bzPopActive = true;
    clearTimeout(bzPopTimer);
    bzPopTimer = setTimeout(function () {
      bzPopActive = false;
      try {
        var frame = root.document && root.document.querySelector('.bz-np-stage, .bz-mirror-frame');
        if (frame) frame.classList.remove('is-popping');
      } catch (e) {}
    }, 560);
    if (withBurst) triggerBurst();
  }
  function inClassMode() {
    try { return !!(root.ClassMode && root.ClassMode.on && root.ClassMode.on()); } catch (e) { return false; }
  }
  // ---- worksheet coins: one score (0 to 10) per pupil, given as coins once; pressing again only fixes the difference
  var wsDraft = {}, wsName = 'Revision worksheet';
  function wsId() { return String(wsName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'worksheet'; }
  function wsGiven(sid) { var w = data().worksheets[wsId()]; return w && w.scores && w.scores[sid] != null ? w.scores[sid] : null; }
  function wsRowHtml(sid) {
    var cur = wsDraft[sid] != null ? wsDraft[sid] : null, given = wsGiven(sid), out = '', n;
    for (n = 0; n <= 10; n++) {
      var on = cur === n;
      out += '<button type="button" class="cs-3d-mini' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.wsPick(\'' + sid + '\',' + n + ')">' + n + '</button>';
    }
    return out + (given != null ? ' <span style="font-size:.76rem;font-weight:800;color:#fde047;white-space:nowrap;">✓ ' + given + ' given</span>' : '');
  }
  // ---- clean-up of items nobody earned: the old automatic starter boxes, what came out of test openings, and test titles
  var TEST_TITLES = { 'student-3a-224': ['ttl-legend'] };     // added by a platform test on 5 Oct 2026
  var CLEAN_KEY = 'eaa_unearned_backup_v1';
  function isSeedBox(b) { return /^box-.+-(wood|gilded|celestial)-1$/.test(String(b.id)); }
  function findUnearned() {
    var d = data(), boxes = (store.state.mysteryBoxes || []), inv = store.state.studentInventories || {}, out = { boxes: [], items: [], titles: [], requests: [] };
    boxes.forEach(function (b) { if (isSeedBox(b) || TEST_TITLES[b.studentId]) out.boxes.push(b); });
    Object.keys(inv).forEach(function (id) { (inv[id] || []).forEach(function (e) { if (e.source === 'mystery-box' || (TEST_TITLES[id] && (e.source === 'mystery-box' || !e.source))) out.items.push({ studentId: id, entry: e }); }); });
    Object.keys(TEST_TITLES).forEach(function (id) { var ce = d.cosmetics && d.cosmetics[id]; if (ce) TEST_TITLES[id].forEach(function (t) { if ((ce.owned || []).indexOf(t) >= 0 || (ce.equipped && ce.equipped.title === t)) out.titles.push({ studentId: id, id: t }); }); });
    d.requests.forEach(function (r) { if (/^FREE:/.test(String(r.name || '')) && !Number(r.price)) out.requests.push(r); });
    // test openings: a box nobody bought, created and opened within a minute (the old "test unboxing" buttons did this)
    var bought = {}; d.purchases.forEach(function (pp) { if (pp.kind === 'box') bought[pp.refId] = 1; });
    out.coins = []; out.extras = [];
    boxes.forEach(function (b) {
      if (!b.isOpened || bought[b.id] || isSeedBox(b) || TEST_TITLES[b.studentId]) return;
      var made = new Date(b.createdAt || 0).getTime(), opened = new Date(b.openedAt || 0).getTime();
      if (!made || !opened || opened - made > 60000) return;
      out.boxes.push(b);
      var w = d.wallets[b.studentId];
      ((w && w.ledger) || []).forEach(function (l) { if (l.type === 'box' && Math.abs(new Date(l.ts).getTime() - opened) < 5000 && out.coins.indexOf(l) < 0) out.coins.push({ studentId: b.studentId, entry: l }); });
    });
    // titles, plates, sounds and animal packs a pupil owns without a purchase came out of a box: list them for pupils with test openings
    var testPupils = {}; out.boxes.forEach(function (b) { if (!isSeedBox(b) && !TEST_TITLES[b.studentId]) testPupils[b.studentId] = 1; });
    Object.keys(testPupils).forEach(function (id) {
      var ce = d.cosmetics && d.cosmetics[id]; if (!ce) return;
      var paid = {}; d.purchases.forEach(function (pp) { if (pp.studentId === id && pp.status !== 'refunded') paid[pp.refId] = 1; });
      (ce.owned || []).forEach(function (x) { if (!paid[x]) out.extras.push({ studentId: id, id: x }); });
    });
    out.orphans = [];
    (store.getStudents ? store.getStudents() : []).forEach(function (stu) {
      var prof = store.getMonsterProfile ? store.getMonsterProfile(stu.id) : null; if (!prof || !prof.unlockedItems) return;
      var have = {}; (inv[stu.id] || []).forEach(function (e) { have[e.itemId] = 1; });
      var removing = {}; out.items.forEach(function (x) { if (x.studentId === stu.id) removing[x.entry.itemId] = 1; });
      prof.unlockedItems.forEach(function (iid) { var it = findItem(iid); if (it && it.unlockType === 'store' && !have[iid] && !removing[iid]) out.orphans.push({ studentId: stu.id, id: iid, name: it.name }); });
    });
    out.total = out.boxes.length + out.items.length + out.titles.length + out.requests.length + out.coins.length + out.extras.length + out.orphans.length;
    out.pupils = {}; out.boxes.concat(out.requests).forEach(function (x) { out.pupils[x.studentId] = 1; }); out.items.concat(out.titles, out.coins, out.extras, out.orphans).forEach(function (x) { out.pupils[x.studentId] = 1; });
    return out;
  }
  function touchStudent(id) { var d = data(); if (!d.cosmetics[id]) d.cosmetics[id] = { owned: [], equipped: {}, updatedAt: 0 }; d.cosmetics[id].updatedAt = Date.now(); wallet(id); }
  function cleanUnearned() {
    var f = findUnearned(), d = data(); if (!f.total) return 0;
    var backup = { at: new Date().toISOString(), boxes: f.boxes, items: f.items, titles: f.titles, requests: f.requests, extras: f.extras || [], coins: f.coins || [], profiles: {} };
    var boxIds = {}; f.boxes.forEach(function (b) { boxIds[b.id] = 1; });
    store.state.mysteryBoxes = (store.state.mysteryBoxes || []).filter(function (b) { return !boxIds[b.id]; });
    f.items.forEach(function (x) {
      var list = store.state.studentInventories[x.studentId] || [];
      store.state.studentInventories[x.studentId] = list.filter(function (e) { return e !== x.entry && e.id !== x.entry.id; });
      var prof = store.getMonsterProfile ? store.getMonsterProfile(x.studentId) : null;
      if (prof && prof.unlockedItems && prof.unlockedItems.indexOf(x.entry.itemId) >= 0) {
        if (!backup.profiles[x.studentId]) backup.profiles[x.studentId] = { unlockedItems: prof.unlockedItems.slice(), equipped: JSON.parse(JSON.stringify(prof.equipped || {})) };
        var eq = JSON.parse(JSON.stringify(prof.equipped || {})); Object.keys(eq).forEach(function (k) { if (eq[k] === x.entry.itemId) eq[k] = 'none'; });
        store.updateMonsterProfile(x.studentId, { unlockedItems: prof.unlockedItems.filter(function (i) { return i !== x.entry.itemId; }), equipped: eq });
      }
    });
    (f.orphans || []).forEach(function (x) {
      var prof = store.getMonsterProfile ? store.getMonsterProfile(x.studentId) : null; if (!prof || !prof.unlockedItems) return;
      if (!backup.profiles[x.studentId]) backup.profiles[x.studentId] = { unlockedItems: prof.unlockedItems.slice(), equipped: JSON.parse(JSON.stringify(prof.equipped || {})) };
      var eq = JSON.parse(JSON.stringify(prof.equipped || {})); Object.keys(eq).forEach(function (k) { if (eq[k] === x.id) eq[k] = 'none'; });
      store.updateMonsterProfile(x.studentId, { unlockedItems: prof.unlockedItems.filter(function (i) { return i !== x.id; }), equipped: eq });
    });
    f.titles.concat(f.extras || []).forEach(function (x) { var ce = d.cosmetics[x.studentId]; if (!ce) return; ce.owned = (ce.owned || []).filter(function (t) { return t !== x.id; }); Object.keys(ce.equipped || {}).forEach(function (k) { if (ce.equipped[k] === x.id) delete ce.equipped[k]; }); });
    (f.coins || []).forEach(function (x) { var amt = Number(x.entry.delta) || 0; if (amt > 0) grant(x.studentId, -amt, 'Removed coins from a test mystery box'); });
    var reqIds = {}; f.requests.forEach(function (r) { reqIds[r.id] = 1; });
    d.requests = d.requests.filter(function (r) { return !reqIds[r.id]; });
    try { localStorage.setItem(CLEAN_KEY, JSON.stringify(backup)); } catch (e) { /* backup is best effort */ }
    Object.keys(f.pupils).forEach(touchStudent);
    save();
    return f.total;
  }
  function undoClean() {
    var b = null; try { b = JSON.parse(localStorage.getItem(CLEAN_KEY) || 'null'); } catch (e) { b = null; }
    if (!b) return false;
    var d = data(), pupils = {};
    store.state.mysteryBoxes = (store.state.mysteryBoxes || []).concat(b.boxes || []);
    (b.items || []).forEach(function (x) { (store.state.studentInventories[x.studentId] = store.state.studentInventories[x.studentId] || []).push(x.entry); pupils[x.studentId] = 1; });
    Object.keys(b.profiles || {}).forEach(function (id) { store.updateMonsterProfile(id, b.profiles[id]); });
    (b.titles || []).forEach(function (x) { var ce = d.cosmetics[x.studentId] || (d.cosmetics[x.studentId] = { owned: [], equipped: {} }); if ((ce.owned || []).indexOf(x.id) < 0) (ce.owned = ce.owned || []).push(x.id); ce.equipped = ce.equipped || {}; ce.equipped.title = x.id; pupils[x.studentId] = 1; });
    d.requests = d.requests.concat(b.requests || []);
    (b.extras || []).forEach(function (x) { var ce = d.cosmetics[x.studentId] || (d.cosmetics[x.studentId] = { owned: [], equipped: {} }); if ((ce.owned || []).indexOf(x.id) < 0) (ce.owned = ce.owned || []).push(x.id); pupils[x.studentId] = 1; });
    (b.coins || []).forEach(function (x) { var amt = Number(x.entry.delta) || 0; if (amt > 0) grant(x.studentId, amt, 'Undo: coins from a test mystery box'); pupils[x.studentId] = 1; });
    (b.boxes || []).concat(b.requests || []).forEach(function (x) { pupils[x.studentId] = 1; });
    Object.keys(pupils).forEach(touchStudent);
    try { localStorage.removeItem(CLEAN_KEY); } catch (e) { /* ignore */ }
    save(); return true;
  }

  function card(inner, extra) { return '<div class="cs-glass-card" style="' + (extra || '') + '">' + inner + '</div>'; }
  function h2(t, sub) { return '<div style="margin-bottom:12px;"><div style="font-size:1.05rem;font-weight:900;color:#3B2A1A;font-family:\'Fraunces\',Georgia,serif;">' + t + '</div>' + (sub ? '<div style="font-size:.82rem;color:#7A6248;margin-top:3px;">' + sub + '</div>' : '') + '</div>'; }
  function btn(label, onclick, kind, disabled) {
    var cls = 'cs-3d-btn' + (kind === 'danger' ? ' danger' : kind === 'ghost' ? ' ghost' : kind === 'ok' ? ' ok' : kind === 'gold' ? ' gold' : '');
    return '<button type="button" class="' + cls + '" ' + (disabled ? 'disabled ' : 'onclick="' + onclick + '"') + '>' + label + '</button>';
  }
  function coinPill(n) { return '<span class="cs-coin-pill">' + coinImg(15) + ' <span>' + n + '</span></span>'; }
  function when(ts) { try { return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function studentName(id) { var s = store.getStudent ? store.getStudent(id) : null; return s ? ((s.firstName || '') + ' ' + (s.lastName || '')).trim() : 'Student'; }

  var teacherDrawerOpen = false;
  var shopStudentId = null;

  // ---------------------------------------------------------------- Teacher data & sections (Lantern Parchment)
  function renderTeacher(container, mode) {
    var d = data(), cfg = d.config;
    var cls = store.getActiveClass ? store.getActiveClass() : null;
    var students = (cls && store.getStudentsByClass ? store.getStudentsByClass(cls.id) : (store.getStudents ? store.getStudents() : [])) || [];
    if (root.ClubLines) root.ClubLines.soon();
    var pending = allRequests().filter(function (r) { return r.status === 'pending'; });
    var approved = allRequests().filter(function (r) { return r.status === 'approved'; });

    var activeStu = store.getActiveStudent ? store.getActiveStudent() : null;
    var curStu = (shopStudentId && students.filter(function (x) { return x.id === shopStudentId; })[0]) ||
      (activeStu && students.filter(function (x) { return x.id === activeStu.id; })[0]) ||
      null;
    if (curStu) shopStudentId = curStu.id;
    else if (shopStudentId && !students.some(function (x) { return x.id === shopStudentId; })) shopStudentId = null;

    var drawerHtml = '<div>';
    var marks = []; function mark(n) { marks.push([n, drawerHtml.length]); }

    mark('requests');
    drawerHtml += card(h2('📬 Reward requests waiting for you (' + pending.length + ')', 'Approve to keep the coins, decline to refund them immediately.') +
      (pending.length ? pending.map(function (r) {
        return '<div class="cs-row-line">' +
          '<span style="font-size:1.5rem;">' + esc(r.icon) + '</span><div style="flex:1;min-width:200px;"><div style="font-weight:800;color:#3B2A1A;">' + esc(r.name) + '</div>' +
          '<div style="font-size:.78rem;color:#7A6248;">' + esc(studentName(r.studentId)) + ' · ' + when(r.createdAt) + ' · ' + coinPill(r.price) + '</div></div>' +
          btn('✓ Approve', "ClassroomStore.ui.decide('" + r.id + "','approved')", 'ok') + ' ' + btn('✕ Decline', "ClassroomStore.ui.decline('" + r.id + "')", 'danger') + '</div>';
      }).join('') : '<div style="font-size:.85rem;color:#7A6248;">No reward requests waiting right now.</div>') +
      '');
    // 24 Nov 2026: real prizes the teacher has said yes to, still to be given by hand (own card, oldest first), then class passes still to use
    var handOut = approved.filter(isRealPrizeReq).sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
    var passes = approved.filter(function (r) { return !isRealPrizeReq(r); });
    function apRow(r, label) {
      return '<div class="cs-row-line"><span style="font-size:1.4rem;">' + esc(r.icon) + '</span><div style="flex:1;min-width:200px;"><div style="font-weight:800;color:#3B2A1A;">' + esc(studentName(r.studentId)) + '</div>' +
        '<div style="font-size:.8rem;color:#7A6248;">' + esc(r.name) + ' · ' + when(r.decidedAt || r.createdAt) + '</div></div>' + btn(label, "ClassroomStore.ui.decide('" + r.id + "','used')", 'ok') + '</div>';
    }
    drawerHtml += card(h2('🎁 To hand out (' + handOut.length + ')', 'Real prizes you said yes to. Give them, then tap “Given” so the list stays short.') +
      (handOut.length ? handOut.map(function (r) { return apRow(r, '✓ Given'); }).join('') : '<div style="font-size:.85rem;color:#7A6248;">Nothing to hand out. 🎉</div>') +
      (passes.length ? '<div style="margin-top:14px;font-weight:900;font-size:.9rem;color:#3B2A1A;">🎟️ Class passes to use (' + passes.length + ')</div>' + passes.map(function (r) { return apRow(r, '✓ Used'); }).join('') : ''),
      handOut.length ? 'border-color:#F4B860;' : '');

    mark('clean');
    var unearned = findUnearned(), hasBackup = false; try { hasBackup = !!localStorage.getItem(CLEAN_KEY); } catch (e) { hasBackup = false; }
    if (unearned.total) drawerHtml += card(h2('🧹 Items nobody earned (' + unearned.total + ')', 'Leftover automatic starter boxes or old test openings.') +
      '<div style="font-size:.86rem;color:#5A4330;margin-bottom:10px;">' + unearned.boxes.length + ' mystery boxes · ' + (unearned.items.length + unearned.extras.length + unearned.titles.length) + ' prizes · ' + unearned.orphans.length + ' orphan items · ' + unearned.coins.length + ' coin prizes · ' + unearned.requests.length + ' free rewards · for: ' + esc(Object.keys(unearned.pupils).map(studentName).join(', ')) + '. XP is untouched.</div>' +
      btn('🧹 Remove them', 'ClassroomStore.ui.cleanUnearned()', 'danger'), 'border-color:#F4B860;');
    else if (hasBackup) drawerHtml += card(h2('🧹 Clean-up done', 'A backup copy is stored on this device.') + btn('Undo clean-up', 'ClassroomStore.ui.undoClean()', 'ghost'));

    mark('worksheet');
    drawerHtml += card(h2('📝 Worksheet coins' + (cls ? ' · ' + esc(cls.name || cls.id) : ''), '1 coin per correct answer (0–10). Tap a score for each pupil who completed the sheet, then press Give coins.') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px;"><label class="cs-field-lbl">Worksheet name<input id="cs-ws-name" class="cs-dark-inp" type="text" maxlength="40" value="' + esc(wsName) + '" onchange="ClassroomStore.ui.wsName(this.value)" style="width:240px;"></label>' +
      '<span id="cs-ws-count" style="font-size:.85rem;font-weight:800;color:#0F5257;">0 scores picked</span>' + btn('🪙 Give coins', 'ClassroomStore.ui.wsGive()', 'ok') + btn('Clear', 'ClassroomStore.ui.wsClear()', 'ghost') + '</div>' +
      '<div style="overflow-x:auto;">' + students.map(function (s) {
        return '<div class="cs-row-line"><div style="width:140px;font-weight:800;font-size:.86rem;color:#3B2A1A;">' + esc(studentName(s.id)) + '</div><div id="cs-ws-' + esc(s.id) + '" style="flex:1;min-width:340px;">' + wsRowHtml(s.id) + '</div></div>';
      }).join('') + '</div>');

    mark('coins');
    drawerHtml += card(h2('🪙 Students & coin balances' + (cls ? ' · ' + esc(cls.name || cls.id) : ''), 'Quick +5 / +10 / −5 adjustments per student.') +
      '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;color:#3B2A1A;">' +
      '<thead><tr style="text-align:left;color:#7A6248;"><th style="padding:6px 8px;">Student</th><th style="padding:6px 8px;">XP</th><th style="padding:6px 8px;">Coins</th><th style="padding:6px 8px;">Titles &amp; Sound</th><th style="padding:6px 8px;">Quick adjust</th></tr></thead><tbody>' +
      students.map(function (s) {
        var xp = store.getStudentTotalXP ? store.getStudentTotalXP(s.id) : 0;
        return '<tr style="border-top:1px solid #E4D6BA;"><td style="padding:8px;font-weight:800;color:#3B2A1A;">' + esc(studentName(s.id)) + '</td><td style="padding:8px;color:#5A4330;">' + xp + '</td><td style="padding:8px;">' + coinPill(balance(s.id)) + '</td><td style="padding:8px;font-size:.76rem;color:#7A6248;">' + (function () {
            var e = equippedExtras(s.id), bits = [];
            if (e.title) bits.push('🏷️ ' + esc(e.title.name)); if (e.pack) bits.push(esc(e.pack.icon) + ' ' + esc(e.pack.name)); if (e.plate) bits.push('🖼️ ' + esc(e.plate.name)); if (e.sound) bits.push('🔊 ' + esc(e.sound.name));
            return bits.length ? bits.join(' · ') : '—';
          })() + '</td><td style="padding:8px;white-space:nowrap;">' +
          btn('+5', "ClassroomStore.ui.give('" + s.id + "',5)", 'ghost') + ' ' + btn('+10', "ClassroomStore.ui.give('" + s.id + "',10)", 'ghost') + ' ' + btn('−5', "ClassroomStore.ui.give('" + s.id + "',-5)", 'ghost') + ' ' + btn('Custom…', "ClassroomStore.ui.giveCustom('" + s.id + "')", 'ghost') + '</td></tr>';
      }).join('') + '</tbody></table></div>');

    mark('prices');
    drawerHtml += card(h2('⚙️ Prices & classroom rewards', 'Any price edit takes effect immediately.') +
      '<div style="margin:0 0 12px;padding:9px 14px;border-radius:12px;background:#FFF8E8;border:2px solid #C99A3B;color:#3B2A1A;font-size:.86rem;font-weight:800;">🪙 Coins slowed down for Season 2 (5 Dec) — goals default to 0 coins (max 5), level-ups pay 10 coins, max 1 real prize/week. Existing balances untouched.</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px;">' +
      ['common', 'rare', 'epic', 'legendary', 'mythic'].map(function (k) { return '<label class="cs-field-lbl">' + RARITY_NAME[k] + ' item<input class="cs-dark-inp" type="number" min="1" value="' + cfg.itemPrices[k] + '" onchange="ClassroomStore.ui.setPrice(\'item\',\'' + k + '\',this.value)"></label>'; }).join('') +
      TIERS.map(function (k) { return '<label class="cs-field-lbl">' + BOX_INFO[k].name + '<input class="cs-dark-inp" type="number" min="1" value="' + cfg.boxPrices[k] + '" onchange="ClassroomStore.ui.setPrice(\'box\',\'' + k + '\',this.value)"></label>'; }).join('') + '</div>' +
      cfg.privileges.map(function (p) {
        return '<div class="cs-row-line">' +
          '<span style="font-size:1.3rem;">' + esc(p.icon) + '</span><div style="flex:1;min-width:180px;font-weight:800;color:#3B2A1A;">' + esc(p.name) + (p.boxOnly ? ' <span style="font-size:.7rem;color:#0F5257;font-weight:900;">[💎 Diamond/Legendary Box Only]</span>' : '') + '</div>' +
          (p.boxOnly ? '' : '<label style="font-size:.74rem;color:#7A6248;">coins <input class="cs-dark-inp" type="number" min="1" value="' + p.price + '" onchange="ClassroomStore.ui.setPriv(\'' + p.id + '\',\'price\',this.value)" style="width:74px;display:inline-block;margin-left:4px;"></label>' +
          '<label style="font-size:.74rem;color:#7A6248;">/week <input class="cs-dark-inp" type="number" min="0" value="' + (p.weeklyLimit || 0) + '" onchange="ClassroomStore.ui.setPriv(\'' + p.id + '\',\'weeklyLimit\',this.value)" style="width:62px;display:inline-block;margin-left:4px;"></label>') +
          '<label style="font-size:.78rem;font-weight:700;color:#3B2A1A;cursor:pointer;"><input type="checkbox" ' + (p.active ? 'checked' : '') + ' onchange="ClassroomStore.ui.setPriv(\'' + p.id + '\',\'active\',this.checked)"> active</label>' +
          btn('Remove', "ClassroomStore.ui.removePriv('" + p.id + "')", 'ghost') + '</div>';
      }).join('') + '<div style="margin-top:12px;">' + btn('+ Add classroom reward', 'ClassroomStore.ui.addPriv()', 'ghost') + '</div>');

    mark('party');
    if (cls) {
      var fund = fundFor(cls.id);
      drawerHtml += card(h2('🎉 Class party fund · ' + esc(cls.name || cls.id), 'Pupils pool coins together toward a shared class celebration.') +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;"><label class="cs-field-lbl">Goal title<input id="cs-fund-name" class="cs-dark-inp" type="text" maxlength="40" value="' + esc(fund ? fund.name : 'Class game day') + '" style="width:220px;"></label>' +
        '<label class="cs-field-lbl">Goal (coins)<input id="cs-fund-goal" class="cs-dark-inp" type="number" min="1" value="' + (fund && fund.goal ? fund.goal : 200) + '" style="width:110px;"></label>' +
        btn(fund && fund.goal ? 'Save goal' : 'Start fund', "ClassroomStore.ui.setFund('" + cls.id + "')", 'ok') + (fund && fund.goal ? ' ' + btn('Reset bar', "ClassroomStore.ui.resetFund('" + cls.id + "')", 'ghost') : '') + '</div>' +
        (fund && fund.goal ? '<div style="margin-top:12px;font-weight:800;color:#8A5A1E;">' + fund.raised + ' / ' + fund.goal + ' coins' + (fund.raised >= fund.goal ? ' · 🎊 GOAL REACHED!' : '') + '</div><div style="margin-top:6px;background:#F3E2C0;border:1.5px solid #C99A3B;border-radius:999px;height:16px;overflow:hidden;"><div style="width:' + Math.min(100, Math.round(fund.raised / fund.goal * 100)) + '%;height:100%;background:linear-gradient(90deg,#10b981,#f59e0b,#f43f5e);"></div></div>' : ''));
    }

    mark('odds');
    drawerHtml += card(h2('🎁 Mystery box prize odds', 'Boxes never duplicate an item the pupil already owns.') +
      '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;color:#3B2A1A;"><thead><tr style="text-align:left;color:#7A6248;"><th style="padding:5px 8px;">Box</th><th style="padding:5px 8px;">Avatar item</th><th style="padding:5px 8px;">Sound / Title / Plate</th><th style="padding:5px 8px;">Free reward</th><th style="padding:5px 8px;">Coins</th><th style="padding:5px 8px;">Jackpot</th></tr></thead><tbody>' +
      TIERS.map(function (t) {
        var o = {}; BOX_ODDS[t].forEach(function (r) { o[r[0]] = r[1]; });
        return '<tr style="border-top:1px solid #E4D6BA;"><td style="padding:6px 8px;font-weight:800;color:#3B2A1A;">' + BOX_INFO[t].icon + ' ' + BOX_INFO[t].name + '</td><td style="padding:6px 8px;">' + o.item + '%</td><td style="padding:6px 8px;">' + o.extra + '%</td><td style="padding:6px 8px;">' + o.voucher + '% (up to ' + Math.min(BOX_VOUCHER_CAP[t], (Number(data().config.boxPrices[t]) || 10) * 3) + ' coins)</td><td style="padding:6px 8px;">' + o.coins + '% (' + boxCoins(t)[0] + '–' + boxCoins(t)[1] + ')</td><td style="padding:6px 8px;">' + o.jackpot + '% (' + jackpotCoins(t) + ' 🪙)</td></tr>';
      }).join('') + '</tbody></table></div>');

    mark('history');
    var recent = allPurchases().slice(0, 15);
    drawerHtml += card(h2('🧾 Recent purchases', 'Undo refunds the coins and removes the item or unopened box.') +
      (recent.length ? recent.map(function (p) {
        return '<div class="cs-row-line"><span style="font-size:1.2rem;">' + esc(p.icon) + '</span><div style="flex:1;min-width:180px;"><b>' + esc(p.name) + (p.prize ? ' → ' + esc(p.prize) : '') + '</b> <span style="color:#7A6248;">· ' + esc(studentName(p.studentId)) + ' · ' + when(p.ts) + '</span></div>' + coinPill(p.price) +
          (p.status === 'done' ? btn('Undo', "ClassroomStore.ui.undo('" + p.id + "')", 'ghost') : '<span style="font-size:.75rem;color:#7A6248;">refunded</span>') + '</div>';
      }).join('') : '<div style="font-size:.85rem;color:#7A6248;">Nothing bought yet.</div>'));

    mark('end');
    drawerHtml += '</div>';

    var sections = {}; marks.forEach(function (m, k) { if (k < marks.length - 1) sections[m[0]] = drawerHtml.slice(m[1], marks[k + 1][1]); });
    if (mode === 'parts') return { sections: sections, students: students, cls: cls, curStu: curStu, pending: pending, approved: approved };
    if (container) renderUnifiedStudio(container, 'teacher');
    return null;
  }

  // ---------------------------------------------------------------- UI: Unified 60-30-10 Cyber-Glass Avatar Studio & Shop
  var SHOP_ART = {};
  try { fetch('assets/store/items/manifest.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { (Array.isArray(l) ? l : []).forEach(function (id) { SHOP_ART[id] = 'assets/store/items/' + id + '.webp'; }); }).catch(function () {}); } catch (e) { /* offline */ }
  function itemPicHtml(item) {
    if (item && item.category === 'pet' && root.MonsterPets && root.MonsterPets.thumbnailHtml) {
      var petTh = root.MonsterPets.thumbnailHtml(item, 72);
      if (petTh) return petTh;
    }
    var name = String(item.id).replace(/^(bg|aura)-/, ''), artOn = root.EAA_ILLUSTRATED_MONSTERS === true, D0 = root.MonsterDressUp;
    if (item.category === 'background' && (!D0 || !D0.lists || D0.lists.backgrounds.indexOf(name) !== -1)) return '<img src="assets/monsters/bg-art/bg_' + name + '.webp" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:12px;">';
    if (item.category === 'aura' && (!D0 || !D0.lists || D0.lists.auras.indexOf(name) !== -1)) return '<div style="width:72px;height:72px;margin:0 auto;background:#FFF8E8;border:1.5px solid #E4D6BA;border-radius:12px;display:flex;align-items:center;justify-content:center;"><img src="assets/monsters/aura-art/aura_' + name + '.webp" alt="" style="width:68px;height:68px;object-fit:contain;"></div>';
    var D = root.MonsterDressUp, pic = D && D.itemPicture ? D.itemPicture(item.id) : '';
    if (!pic && D && D.itemArt) pic = D.itemArt(item.id);
    if (!pic && SHOP_ART[item.id]) pic = SHOP_ART[item.id];
    if (pic) return '<img src="' + pic + '" alt="" style="width:72px;height:72px;object-fit:contain;">';
    if (!artOn && root.MonsterRenderer && root.MonsterRenderer.renderMonsterItemThumbnail) {
      try { var th = root.MonsterRenderer.renderMonsterItemThumbnail(item, { size: 72, colorKey: 'blue' }); if (th) return '<div style="width:72px;height:72px;margin:0 auto;display:flex;align-items:center;justify-content:center;">' + th + '</div>'; } catch (e) { /* use the emoji */ }
    }
    return '<div style="font-size:2.4rem;line-height:72px;height:72px;">' + esc(item.icon || '🎁') + '</div>';
  }
  var RARITY_NAME = { common: 'Everyday', rare: 'Cool', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
  var SHELVES = [['mythic', '🔴', 'The far dreams. Only the greatest explorers get here.'], ['legendary', '🟡', 'Very few explorers have these.'], ['epic', '🟣', 'Worth saving for.'], ['rare', '🟢', 'Cool things, not far away.'], ['common', '⚪', 'Small wins, soon.']];
  function shelvesHtml(shown, bal, lvl) {
    return SHELVES.map(function (sh) {
      var row = shown.filter(function (x) { return (x.item.rarity || 'common') === sh[0]; });
      if (!row.length) return '';
      return '<div class="cs-shelf" style="--rc:' + RARITY_COLOR[sh[0]] + ';"><div class="cs-shelf-top"><b>' + sh[1] + ' ' + RARITY_NAME[sh[0]] + '</b><span>' + sh[2] + '</span></div><div class="cs-grid">' +
        row.map(function (x) { return itemCardHtml(x, bal, lvl); }).join('') + '</div></div>';
    }).join('');
  }
  function itemCardHtml(x, bal, lvl) {
    var it = x.item, locked = lvl < x.level, can = !locked && bal >= x.price;
    return '<div class="cs-item' + (locked ? ' is-locked' : '') + '" style="--rc:' + (RARITY_COLOR[it.rarity] || '#64748b') + ';">' +
      '<button type="button" class="cs-art"' + (locked ? ' tabindex="-1"' : ' title="Try it on" onclick="ClassroomStore.ui.tryOn(\'' + esc(it.id) + '\')"') + '>' +
        '<span class="cs-rar">' + esc(RARITY_NAME[it.rarity] || 'Common') + '</span><span class="cs-pic">' + itemPicHtml(it) + '</span><i class="cs-ped"></i>' +
        (locked ? '' : '<span class="cs-try">👀 Try on</span>') + '</button>' +
      '<div class="cs-info"><div class="cs-nm">' + esc(it.name) + '</div>' +
        (locked ? '<span class="monster-item-lock-pill">' + (isLevelReward(it) ? '🎁 Free at level ' : '🔒 Level ') + x.level + '</span>'
          : coinPill(x.price) + '<div style="margin-top:8px;">' + btn(can ? 'Buy' : 'Need ' + (x.price - bal) + ' more', "ClassroomStore.ui.buyItem('" + it.id + "')", 'ok', !can) + '</div>') +
      '</div></div>';
  }
  function tryOnHtml(sid, item) {
    var R = root.MonsterRenderer, prof = store.getMonsterProfile ? store.getMonsterProfile(sid) : null, m = store.calculateMonsterState ? store.calculateMonsterState(sid) : null;
    if (!R || !R.renderMonsterSVG || !prof) return '';
    var stage = m && m.stageKey && m.stageKey !== 'egg' && m.stageKey !== 'cracking_egg' ? m.stageKey : 'baby';
    var eq = JSON.parse(JSON.stringify(prof.equipped || {})), color = prof.baseColor || 'blue';
    if (item.category === 'body') color = String(item.id).replace(/^body-/, '') || color; else eq[item.category] = item.id;
    try { return R.renderMonsterSVG({ stage: stage, color: color, equipped: eq, size: 260, animated: true, isAvatar: true }); } catch (e) { return ''; }
  }

  function ensureStudioStyle() {
    if (!root.document || document.getElementById('cs-studio-style')) return;
    var st = document.createElement('style'); st.id = 'cs-studio-style';
    // Structural Neo-Pop defaults & teacher-form utilities; css/lantern-platform.css holds authoritative theme tokens.
    st.textContent =
      '.cs-studio{--spring:cubic-bezier(.175,.885,.32,1.275);max-width:1360px;margin:0 auto;padding:8px 14px 136px;color:var(--np-ink,#141414);font-family:var(--np-font-ui,"Plus Jakarta Sans","Nunito",system-ui,sans-serif)}' +
      '.cs-studio.cs-np-shop{background:var(--np-cream,#FFF8EE)}' +
      '.cs-glass-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:16px 18px;margin-bottom:14px;box-shadow:0 8px 22px rgba(20,20,20,.06);color:#141414}' +
      '.cs-row-line{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(20,20,20,.08);flex-wrap:wrap}' +
      '.cs-field-lbl{display:flex;flex-direction:column;gap:4px;font-size:.76rem;font-weight:800;color:#6B655D}' +
      '.cs-dark-inp{padding:8px 10px;border-radius:11px;border:1.5px solid rgba(20,20,20,.14);background:#FFF8EE;color:#141414;font-weight:800;font-family:inherit;font-size:.86rem}' +
      '.cs-dark-inp:focus{outline:2px solid #141414;border-color:#141414}' +
      '.cs-coin-pill{display:inline-flex;align-items:center;gap:5px;background:#FFF8EE;border:1.5px solid rgba(20,20,20,.1);color:#141414;border-radius:999px;padding:4px 11px;font-weight:900;font-size:.82rem;white-space:nowrap;font-variant-numeric:tabular-nums}' +
      '.cs-lvl-pill{display:inline-flex;align-items:center;gap:5px;background:#F1EFEA;border:1.5px solid rgba(20,20,20,.08);color:#141414;border-radius:999px;padding:4px 11px;font-weight:900;font-size:.8rem;white-space:nowrap}' +
      '.cs-3d-btn{border:1.5px solid #FF5A1F;border-bottom:4px solid #CC3C08;background:#FF5A1F;color:#fff;font-weight:800;font-size:.84rem;border-radius:999px;padding:8px 16px;min-height:42px;cursor:pointer;font-family:inherit;transition:transform .14s var(--spring),background-color .14s ease,opacity .14s ease;display:inline-flex;align-items:center;justify-content:center;gap:6px;line-height:1.15}' +
      '.cs-3d-btn:hover:not([disabled]){transform:translateY(-1px)}' +
      '.cs-3d-btn:active:not([disabled]){transform:translateY(3px);border-bottom-width:1px}' +
      '.cs-3d-btn.ok{background:#C8FF00;border-color:#98D600;border-bottom-color:#74A800;color:#141414}' +
      '.cs-3d-btn.gold{background:#FF5A1F;border-color:#E0440C;border-bottom-color:#B83506;color:#fff}' +
      '.cs-3d-btn.danger{background:#E11D48;border-color:#BE123C;border-bottom-color:#881337;color:#fff}' +
      '.cs-3d-btn.ghost{background:#FFFFFF;border-color:rgba(20,20,20,.14);border-bottom-color:rgba(20,20,20,.26);color:#141414}' +
      '.cs-3d-btn[disabled]{opacity:.52;cursor:not-allowed}' +
      '.cs-3d-mini{min-width:40px;height:40px;margin:2px;border-radius:10px;border:1.5px solid rgba(20,20,20,.14);border-bottom:4px solid rgba(20,20,20,.24);background:#FFFFFF;color:#141414;font-weight:900;font-size:.84rem;cursor:pointer;transition:transform .14s var(--spring);display:inline-flex;align-items:center;justify-content:center}' +
      '.cs-3d-mini.on{background:#C8FF00;border-color:#98D600;border-bottom-color:#74A800;color:#141414}' +
      '.cs-3d-mini:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.cs-avchip{padding:7px 14px;min-height:38px;border-radius:999px;font-size:.8rem;font-weight:800;cursor:pointer;background:#FFFFFF;color:#141414;border:1.5px solid rgba(20,20,20,.12);border-bottom:3px solid rgba(20,20,20,.2);display:inline-flex;align-items:center;gap:5px;transition:transform .14s var(--spring),background-color .14s ease}' +
      '.cs-avchip.on{background:#141414;border-color:#141414;border-bottom-color:#000000;color:#FFFFFF}' +
      '.cs-ctrl-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px}' +
      '.cs-pose-btn{padding:6px 11px;min-height:36px;border-radius:999px;font-size:.76rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;background:#FFFFFF;color:#141414;border:1.5px solid rgba(20,20,20,.12);transition:transform .14s var(--spring),background-color .14s ease}' +
      '.cs-pose-btn.on{background:#141414;color:#FFFFFF;border-color:#141414}' +
      '.cs-swtray{margin-top:10px;padding:10px;border-radius:16px;background:#FAF6EE;border:1.5px solid rgba(20,20,20,.08);text-align:left}' +
      '.cs-swtray-lbl{font-size:.72rem;font-weight:800;color:#6B655D;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}' +
      '.cs-swrow{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:8px}' +
      '.cs-swatch{width:36px;height:36px;border-radius:10px;border:2px solid rgba(20,20,20,.14);border-bottom:4px solid rgba(20,20,20,.28);cursor:pointer}' +
      '.bz-mh-pstrip{display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1.5px solid #E4D6BA;border-radius:18px;padding:6px 10px;margin:0 0 10px;box-shadow:0 4px 12px rgba(20,20,20,.05)}' +
      '.bz-mh-cgrp{display:flex;align-items:center;gap:4px;flex:0 0 auto;padding-right:8px;border-right:1.5px solid #ECE3D0}' +
      '.bz-mh-cbtn{font:inherit;font-weight:900;font-size:.78rem;min-height:36px;padding:0 11px;border-radius:11px;border:1.5px solid #E4D6BA;border-bottom:3px solid #D4C3A3;background:#FAF6EE;color:#3B2A1A;cursor:pointer;transition:transform .12s var(--spring),background-color .12s ease;white-space:nowrap}' +
      '.bz-mh-cbtn:active{transform:translateY(2px);border-bottom-width:1px}' +
      '.bz-mh-cbtn.on{background:#141414;border-color:#141414;border-bottom-color:#000000;color:#C8FF00}' +
      '.bz-mh-plist{display:flex;align-items:center;gap:6px;flex:1 1 auto;min-width:0;overflow-x:auto;padding:2px 2px 3px;scrollbar-width:thin}' +
      '.bz-mh-pchip{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;min-height:38px;padding:3px 10px 3px 4px;border-radius:999px;border:1.5px solid #E4D6BA;border-bottom:3px solid #D6C6A8;background:#FAF6EE;color:#2B1D14;font:inherit;font-weight:800;font-size:.78rem;cursor:pointer;transition:transform .12s var(--spring),border-color .12s ease;white-space:nowrap}' +
      '.bz-mh-pchip:hover{border-color:#C99A3B;background:#FFFDF8}' +
      '.bz-mh-pchip:active{transform:translateY(2px);border-bottom-width:1px}' +
      '.bz-mh-pchip.is-on{background:linear-gradient(180deg,#FEFCE8,#FEF08A);border-color:#C99A3B;border-bottom-color:#A16207;box-shadow:0 0 0 2px #B9F227;color:#172038}' +
      '.bz-mh-pav{width:28px;height:28px;border-radius:50%;object-fit:cover;object-position:center 14%;background:linear-gradient(180deg,#1E54DA,#0B1438);border:1.5px solid #E8C167;flex:0 0 auto}' +
      '.bz-mh-pname{max-width:86px;overflow:hidden;text-overflow:ellipsis}' +
      '.bz-mh-pcoin{display:inline-flex;align-items:center;gap:2px;font-size:.73rem;font-weight:900;color:#854D0E;font-variant-numeric:tabular-nums}' +
      '@media(max-height:820px){.bz-mh-pstrip{padding:4px 8px;margin-bottom:7px}.bz-mh-cbtn,.bz-mh-pchip{min-height:34px}}',
      '.cs-swatch.round{border-radius:50%}' +
      '.cs-wearing-box{margin-top:10px;padding-top:9px;border-top:1px solid rgba(20,20,20,.08);text-align:left}' +
      '.cs-wchips{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px}' +
      '.cs-wchip{display:inline-flex;align-items:center;gap:4px;background:#F8F7F4;border:1.5px solid rgba(20,20,20,.1);border-radius:999px;padding:2px 3px 2px 10px;font-size:.75rem;font-weight:800;color:#141414}' +
      '.cs-wchip-x{border:0;background:#141414;color:#fff;border-radius:999px;min-width:28px;min-height:28px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}' +
      '.cs-fold{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:20px;margin-top:16px;overflow:hidden;color:#141414}' +
      '.cs-fold summary{cursor:pointer;padding:13px 18px;font-weight:900;font-size:.92rem;list-style:none;display:flex;justify-content:space-between;align-items:center;color:#141414}' +
      '.cs-fold summary::-webkit-details-marker{display:none}' +
      '.cs-sw{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;min-height:40px;border-radius:12px;border:1.5px solid rgba(20,20,20,.12);border-bottom:4px solid rgba(20,20,20,.2);background:#FFFFFF;color:#141414;font-weight:800;font-size:.83rem;cursor:pointer;margin:0 8px 8px 0}' +
      '.cs-sw input{width:17px;height:17px}.cs-sw.off{opacity:.5;text-decoration:line-through}' +
      '.cs-try-ovl{position:fixed;inset:0;z-index:9999;background:rgba(20,20,20,.52);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.cs-try-card{width:min(380px,100%);background:#FFFFFF;border:2px solid #141414;border-radius:24px;padding:18px;text-align:center;color:#141414;box-shadow:0 20px 60px rgba(20,20,20,.32)}' +
      '.cs-try-mon{height:260px;display:flex;align-items:center;justify-content:center;border-radius:16px}.cs-try-mon svg{width:240px;height:240px}' +
      '.cs-ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:12px;margin-bottom:16px}' +
      '.cs-ch-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:16px;color:#141414;display:flex;flex-direction:column;justify-content:space-between;gap:10px;box-shadow:0 8px 22px rgba(20,20,20,.06)}' +
      '.cs-ch-card.done{border-color:#98D600;background:#FAFFF0}' +
      '.cs-ch-top{display:flex;align-items:center;gap:10px}' +
      '.cs-ch-ico{width:44px;height:44px;border-radius:14px;background:#F8F7F4;border:1.5px solid rgba(20,20,20,.08);display:grid;place-items:center;flex-shrink:0;color:#141414}' +
      '.cs-ch-bar{height:10px;border-radius:999px;background:#F1EFEA;overflow:hidden}' +
      '.cs-ch-bar i{display:block;height:100%;border-radius:999px;background:#FF5A1F;transition:width .35s ease}' +
      '.cs-ch-unlocks{font-size:.75rem;font-weight:700;color:#5A554E;background:#F8F7F4;border-radius:12px;padding:8px 10px}' +
      /* Neo-Pop Shop Header & Pupil Switcher */
      '.bz-np-topbar{background:var(--np-cream,#FFF8EE);padding:4px 0 10px;margin-bottom:8px;border-bottom:1.5px solid rgba(20,20,20,.08)}' +
      '.bz-np-topbar-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
      '.bz-np-brand{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
      '.bz-np-title{margin:0;font-family:var(--np-font-display,"Anton","Barlow Condensed",Impact,sans-serif);font-size:clamp(1.45rem,2.3vw,2rem);font-weight:800;letter-spacing:.03em;line-height:1;color:var(--np-ink,#141414);text-transform:uppercase}' +
      '.bz-np-class-pill{display:inline-flex;align-items:center;padding:4px 11px;border-radius:999px;background:#141414;color:#C8FF00;font-size:.74rem;font-weight:900;letter-spacing:.03em;text-transform:uppercase}' +
      '.bz-np-mode-tabs{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
      '.bz-np-mode-tab{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:6px 14px;border-radius:999px;border:1.5px solid rgba(20,20,20,.1);background:#FFFFFF;color:#141414;font-size:.82rem;font-weight:800;cursor:pointer;transition:transform .14s var(--spring),background-color .14s ease,color .14s ease}' +
      '.bz-np-mode-tab:hover{transform:translateY(-1px);border-color:rgba(20,20,20,.25)}' +
      '.bz-np-mode-tab.on{background:#141414;border-color:#141414;color:#FFFFFF;box-shadow:0 6px 14px rgba(20,20,20,.18)}' +
      '.bz-np-mode-tab:active{transform:translateY(2px)}' +
      '.bz-np-pstrip-wrap{display:flex;align-items:center;gap:8px;margin-bottom:14px;flex-wrap:wrap}' +
      '.bz-np-pstrip{display:flex;align-items:center;gap:7px;flex:1 1 260px;min-width:0;overflow-x:auto;padding:2px 2px 5px;scrollbar-width:none;-webkit-overflow-scrolling:touch}' +
      '.bz-np-pstrip::-webkit-scrollbar{display:none}' +
      '.bz-np-pchip{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:5px 12px 5px 6px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.1);color:#141414;font-size:.82rem;font-weight:800;cursor:pointer;white-space:nowrap;box-shadow:0 3px 10px rgba(20,20,20,.04);transition:transform .14s var(--spring),background-color .14s ease,border-color .14s ease}' +
      '.bz-np-pchip:hover{transform:translateY(-1px);border-color:#141414}' +
      '.bz-np-pchip.on{background:#141414;border-color:#141414;color:#FFFFFF;box-shadow:0 8px 18px rgba(20,20,20,.2)}' +
      '.bz-np-pchip-lvl{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:28px;padding:0 7px;border-radius:999px;background:#F1EFEA;color:#141414;font-size:.7rem;font-weight:900;font-variant-numeric:tabular-nums}' +
      '.bz-np-pchip.on .bz-np-pchip-lvl{background:#C8FF00;color:#141414}' +
      '.bz-np-pchip-meta{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15}' +
      '.bz-np-pchip-meta b{font-size:.82rem;font-weight:900}' +
      '.bz-np-pchip-gold{display:inline-flex;align-items:center;gap:3px;font-size:.72rem;font-weight:800;color:#6B655D;font-variant-numeric:tabular-nums}' +
      '.bz-np-pchip.on .bz-np-pchip-gold{color:#C8FF00}' +
      '.bz-np-pchip-dot{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#FFF0E8;color:#FF5A1F}' +
      '.bz-np-pfilter{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:5px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.12);color:#141414;font-size:.76rem;font-weight:800;cursor:pointer}' +
      '.bz-np-pfilter.on{background:#FFF0E8;border-color:#FF5A1F;color:#CC3C08}' +
      /* Two-Column Neo-Pop Shop Layout */
      '.bz-np-layout{display:grid;grid-template-columns:1fr;gap:18px;align-items:start}' +
      '@media(min-width:960px){.bz-np-layout{grid-template-columns:338px minmax(0,1fr);gap:22px}.bz-np-left{position:sticky;top:12px}}' +
      '@media(min-width:1440px){.bz-np-layout{grid-template-columns:364px minmax(0,1fr);gap:24px}}' +
      '.bz-np-left{display:flex;flex-direction:column;gap:12px;min-width:0}' +
      '.bz-np-right{min-width:0;display:flex;flex-direction:column;gap:14px}' +
      /* Electric Lime Hero Stage (.bz-np-hero) */
      '.bz-np-hero{position:relative;border-radius:26px;background:var(--np-lime,#C8FF00);padding:16px 16px 14px;color:#141414;box-shadow:0 14px 32px rgba(20,20,20,.1);overflow:visible}' +
      '.bz-np-hero-top{display:flex;align-items:center;justify-content:center;text-align:center;gap:8px;margin-bottom:8px}' +
      '.bz-np-hero-name{font-family:var(--np-font-display,"Anton","Barlow Condensed",Impact,sans-serif);font-size:clamp(1.65rem,2.4vw,2.15rem);font-weight:800;line-height:.98;letter-spacing:.02em;text-transform:uppercase;color:#141414}' +
      '.bz-np-hero-sub{font-size:.82rem;font-weight:800;color:rgba(20,20,20,.74);margin-top:3px}' +
      '.bz-np-stats{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px}' +
      '.bz-np-stat{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:#FFFFFF;color:#141414;font-size:.78rem;font-weight:900;box-shadow:0 4px 10px rgba(20,20,20,.08);font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '.bz-np-stat svg{flex-shrink:0}' +
      '.bz-np-stat.is-xp svg{color:#FF5A1F}' +
      '.bz-np-stat.is-owned svg{color:#141414}' +
      '.bz-np-stage{position:relative;height:232px;border-radius:20px;background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.94) 0%,rgba(255,255,255,.52) 56%,rgba(255,255,255,.16) 100%);display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;overflow:hidden}' +
      '@media(min-width:1440px){.bz-np-stage{height:262px}}' +
      '.bz-np-stage img{position:relative;z-index:2;max-height:218px;max-width:94%;width:auto;object-fit:contain;filter:drop-shadow(0 12px 18px rgba(20,20,20,.2));transition:opacity .18s ease,transform .2s var(--spring)}' +
      '@media(min-width:1440px){.bz-np-stage img{max-height:246px}}' +
      '.bz-np-stage.is-popping img{transform:scale(1.06) translateY(-4px)}' +
      '.bz-np-sparkle-acc{position:absolute;inset:0;pointer-events:none;z-index:1}' +
      '.bz-np-sparkle-acc svg{position:absolute;color:#141414;opacity:.22}' +
      '.bz-np-set-ribbon{position:absolute;top:9px;left:50%;transform:translateX(-50%);z-index:4;display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;background:#141414;color:#C8FF00;font-size:.72rem;font-weight:900;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}' +
      '.bz-np-poses{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}' +
      '.bz-np-pose-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:36px;padding:5px 6px;border-radius:999px;border:0;background:rgba(255,255,255,.88);color:#141414;font-size:.75rem;font-weight:800;cursor:pointer;transition:transform .14s var(--spring),background-color .14s ease,color .14s ease}' +
      '.bz-np-pose-btn:hover{background:#FFFFFF;transform:translateY(-1px)}' +
      '.bz-np-pose-btn.on{background:#141414;color:#FFFFFF}' +
      '.bz-np-hero-btns{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:8px}' +
      '.bz-np-btn-surprise{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:8px 14px;border-radius:999px;border:0;border-bottom:4px solid #CC3C08;background:#FF5A1F;color:#FFFFFF;font-size:.84rem;font-weight:900;cursor:pointer;transition:transform .14s var(--spring)}' +
      '.bz-np-btn-surprise:hover{transform:translateY(-1px)}' +
      '.bz-np-btn-surprise:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.bz-np-btn-reset{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:42px;padding:8px 14px;border-radius:999px;border:0;border-bottom:4px solid rgba(20,20,20,.18);background:#FFFFFF;color:#141414;font-size:.82rem;font-weight:800;cursor:pointer;transition:transform .14s var(--spring)}' +
      '.bz-np-btn-reset:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.bz-np-trybar{margin-top:10px;padding:8px 11px;border-radius:16px;background:#141414;color:#FFFFFF;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
      '.bz-np-trybar-name{font-size:.8rem;font-weight:900;color:#C8FF00;display:inline-flex;align-items:center;gap:5px}' +
      '.bz-np-trybar-note{width:100%;font-size:.73rem;font-weight:700;color:rgba(255,255,255,.78)}' +
      '.bz-np-rank-bar{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:18px;padding:11px 14px;box-shadow:0 6px 18px rgba(20,20,20,.05);font-variant-numeric:tabular-nums}' +
      '.bz-np-rank-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.78rem;font-weight:800;color:#141414}' +
      '.bz-np-rank-top span:last-child{color:#6B655D}' +
      '.bz-np-rank-track{height:8px;margin-top:7px;border-radius:999px;background:#F1EFEA;overflow:hidden}' +
      '.bz-np-rank-track>i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#141414 0%,#FF5A1F 100%);transition:width .35s ease}' +
      '.bz-np-closet-tools{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:20px;padding:12px 14px;box-shadow:0 6px 18px rgba(20,20,20,.05)}' +
      /* Category Tabs & Level Filter Pills */
      '.bz-np-tabs{display:flex;align-items:center;gap:7px;flex-wrap:wrap}' +
      '.bz-cat-btn{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:8px 15px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.1);color:#141414;font-size:.84rem;font-weight:800;white-space:nowrap;cursor:pointer;box-shadow:0 3px 10px rgba(20,20,20,.04);transition:transform .14s var(--spring),background-color .14s ease,color .14s ease}' +
      '.bz-cat-btn:hover{transform:translateY(-1px);border-color:#141414}' +
      '.bz-cat-btn.on{background:#141414;border-color:#141414;color:#FFFFFF;box-shadow:0 8px 18px rgba(20,20,20,.2)}' +
      '.bz-cat-btn:active{transform:translateY(2px)}' +
      '.bz-np-filter-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
      '.bz-np-tiers{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
      '.bz-tier-pill{display:inline-flex;align-items:center;gap:4px;min-height:34px;padding:5px 13px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.1);color:#141414;font-size:.78rem;font-weight:800;white-space:nowrap;cursor:pointer;transition:transform .14s var(--spring),background-color .14s ease,color .14s ease}' +
      '.bz-tier-pill:hover{border-color:#141414}' +
      '.bz-tier-pill.on{background:#141414;border-color:#141414;color:#FFFFFF}' +
      '.bz-tier-pill.is-locked:not(.on){background:#F5F2EB;color:#6B655D}' +
      '.bz-np-subpills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
      '.bz-np-subpill{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:5px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.1);color:#141414;font-size:.77rem;font-weight:800;cursor:pointer}' +
      '.bz-np-subpill.on{background:#FF5A1F;border-color:#FF5A1F;color:#FFFFFF}' +
      /* Dream Sets Row & Showcase */
      '.bz-np-sets-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
      '@media(min-width:1260px){.bz-np-sets-row{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}' +
      '.bz-np-set-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:10px;display:flex;flex-direction:column;justify-content:space-between;gap:9px;box-shadow:0 8px 20px rgba(20,20,20,.05);transition:transform .16s var(--spring),border-color .16s ease}' +
      '.bz-np-set-card:hover{transform:translateY(-2px);border-color:rgba(20,20,20,.2)}' +
      '.bz-np-set-card.is-trying{border-color:#141414;box-shadow:0 0 0 3px #C8FF00,0 10px 24px rgba(20,20,20,.12)}' +
      '.bz-np-set-top{display:flex;align-items:center;gap:9px;min-width:0}' +
      '.bz-np-set-thumb{flex:0 0 56px;width:56px;height:66px;border-radius:14px;background:#F8F7F4;display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px;overflow:hidden;cursor:pointer}' +
      '.bz-np-set-thumb img{max-height:60px;max-width:94%;object-fit:contain}' +
      '.bz-np-set-info{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}' +
      '.bz-np-set-name{font-size:.86rem;font-weight:900;color:#141414;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.bz-np-set-meta{font-size:.71rem;font-weight:800;color:#6B655D;font-variant-numeric:tabular-nums}' +
      '.bz-np-set-bar{height:5px;border-radius:999px;background:#F1EFEA;overflow:hidden;margin-top:2px}' +
      '.bz-np-set-bar>i{display:block;height:100%;border-radius:999px;background:#141414}' +
      '.bz-np-set-btn{width:100%;min-height:36px;padding:6px 10px;border-radius:999px;border:0;border-bottom:3px solid #CC3C08;background:#FF5A1F;color:#FFFFFF;font-size:.78rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:transform .14s var(--spring)}' +
      '.bz-np-set-btn.is-trying{background:#C8FF00;border-bottom-color:#98D600;color:#141414}' +
      '.bz-np-set-btn:active{transform:translateY(2px);border-bottom-width:1px}' +
      '.bz-np-set-showcase{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:24px;padding:16px;margin-bottom:14px;box-shadow:0 8px 22px rgba(20,20,20,.05)}' +
      '.bz-np-set-showcase-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:12px;margin-bottom:14px;border-bottom:1.5px solid rgba(20,20,20,.07)}' +
      '.bz-np-set-showcase-hd .bz-np-set-btn{width:auto;padding:7px 16px}' +
      /* Clean Section Headers & Ultra-Clean White Product Cards (.bz-item-card) */
      '.bz-np-sections{display:flex;flex-direction:column;gap:22px}' +
      '.bz-np-section{display:flex;flex-direction:column;gap:10px;scroll-margin-top:14px}' +
      '.bz-np-section-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:0 2px}' +
      '.bz-np-section-title{margin:0;font-family:var(--np-font-display,"Anton","Barlow Condensed",Impact,sans-serif);font-size:1.18rem;font-weight:800;letter-spacing:.02em;text-transform:uppercase;color:#141414;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '.bz-np-status{font-family:var(--np-font-ui,"Plus Jakarta Sans",sans-serif);font-size:.72rem;font-weight:900;letter-spacing:0;text-transform:none;padding:3px 10px;border-radius:999px;display:inline-flex;align-items:center;gap:4px}' +
      '.bz-np-status.is-open{background:#C8FF00;color:#141414}' +
      '.bz-np-status.is-locked{background:#F1EFEA;color:#5A554E}' +
      '.bz-np-section-meta{display:inline-flex;align-items:center;gap:8px;font-size:.76rem;font-weight:800;color:#6B655D}' +
      '.bz-np-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
      '@media(min-width:1120px){.bz-np-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}' +
      '@media(min-width:1520px){.bz-np-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}' +
      '.bz-item-card{position:relative;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:11px;display:flex;flex-direction:column;justify-content:space-between;gap:9px;box-shadow:0 8px 22px rgba(20,20,20,.06);transition:transform .16s var(--spring),border-color .16s ease,box-shadow .16s ease}' +
      '.bz-item-card:hover{transform:translateY(-3px);border-color:rgba(20,20,20,.18);box-shadow:0 14px 28px rgba(20,20,20,.1)}' +
      '.bz-item-card.is-trying,.bz-item-card.sel{border-color:#141414;box-shadow:0 0 0 3px #C8FF00,0 12px 24px rgba(20,20,20,.12)}' +
      '.bz-item-card.is-wearing{border-color:#98D600}' +
      '.bz-np-new-tag{position:absolute;top:16px;left:16px;z-index:3;padding:2px 8px;border-radius:999px;background:#C8FF00;color:#141414;font-size:.64rem;font-weight:900;letter-spacing:.04em;text-transform:uppercase}' +
      '.bz-item-art{border:0;background:transparent;padding:0;width:100%;display:flex;flex-direction:column;align-items:stretch;gap:8px;cursor:pointer;text-align:center;color:inherit;font:inherit}' +
      '.bz-item-stage{width:100%;height:128px;border-radius:16px;background:#F8F7F4;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden}' +
      '.bz-item-stage img{width:106px;height:106px;object-fit:contain;filter:drop-shadow(0 8px 12px rgba(20,20,20,.14));transition:transform .18s var(--spring)}' +
      '.bz-item-card:hover .bz-item-stage img{transform:translateY(-3px) scale(1.06)}' +
      '.bz-item-name{font-size:.9rem;font-weight:900;line-height:1.2;color:#141414;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}' +
      '.bz-item-sub{font-size:.73rem;font-weight:700;color:#6B655D;line-height:1.25;min-height:1.25em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.bz-item-cta-row{display:flex;gap:6px;align-items:center;width:100%}' +
      '.bz-item-cta{position:relative;overflow:hidden;flex:1 1 auto;width:100%;min-height:42px;padding:7px 12px;border-radius:999px;border:0;font-size:.84rem;font-weight:900;line-height:1.1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-variant-numeric:tabular-nums;white-space:nowrap;transition:transform .14s var(--spring),background-color .14s ease}' +
      '.bz-item-cta:active{transform:translateY(3px)}' +
      '.bz-item-cta.is-buy{background:#FF5A1F;color:#FFFFFF;border-bottom:4px solid #CC3C08}' +
      '.bz-item-cta.is-buy.is-short{opacity:.86}' +
      '.bz-item-cta.is-buy:active{border-bottom-width:1px}' +
      '.bz-item-cta.is-saving{background:#FFF0E8;color:#CC3C08;border:1.5px solid rgba(255,90,31,.35);border-bottom:4px solid rgba(255,90,31,.45)}' +
      '.bz-item-cta.is-wearing{background:#C8FF00;color:#141414;border-bottom:4px solid #98D600}' +
      '.bz-item-cta.is-wearing:active{border-bottom-width:1px}' +
      '.bz-item-cta.is-owned{background:#141414;color:#FFFFFF;border-bottom:4px solid #000000}' +
      '.bz-item-cta.is-owned:active{border-bottom-width:1px}' +
      '.bz-item-cta.is-locked{background:#F1EFEA;color:#5A554E;border-bottom:3px solid rgba(20,20,20,.12)}' +
      '.bz-item-play{flex:0 0 auto;min-width:40px;min-height:42px;padding:0 10px;border-radius:999px;border:1.5px solid rgba(20,20,20,.12);background:#F8F7F4;color:#141414;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
      /* Closet Banner & Boxes Neo-Pop Cards */
      '.bz-np-closet-banner{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;box-shadow:0 6px 18px rgba(20,20,20,.05)}' +
      '.bz-np-pity-card{background:#C8FF00;border-radius:22px;padding:14px 18px;margin-bottom:16px;color:#141414;box-shadow:0 8px 20px rgba(20,20,20,.08)}' +
      '.bz-np-pity-track{height:10px;margin-top:8px;border-radius:999px;background:rgba(255,255,255,.72);overflow:hidden}' +
      '.bz-np-pity-fill{height:100%;border-radius:999px;background:#141414;transition:width .35s ease}' +
      '.bz-np-prize-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin-bottom:18px}' +
      '.bz-np-prize-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-align:center;box-shadow:0 8px 22px rgba(20,20,20,.06)}' +
      '@media(max-width:680px){.bz-np-sets-row{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.bz-np-sets-row .bz-np-set-card{flex:0 0 218px;scroll-snap-align:start}.bz-np-item-stage,.bz-item-stage{height:112px}.bz-item-stage img{width:92px;height:92px}}';
    document.head.appendChild(st);
  }

  var SHOP_TABS = (root.EAA_HIDE_MONSTERS !== false ? [['avatar', 'Avatar & Wardrobe']] : [['items', 'Items']]).concat([['extras', 'Titles & Sounds'], ['boxes', 'Mystery Boxes'], ['party', 'Party Fund'], ['rewards', 'Real Prizes']]);
  var AV_SLOTS = [
    ['all', 'All', 'all'],
    ['pet', 'Pets', 'pet'],
    ['aura', 'Auras', 'aura'],
    ['extras', 'Board Flair', 'sound']
  ];
  var AV_STATE_ORDER = { have: 0, level: 1, shop: 2 };
  var av3DMode = false;
  var avShapeMode = 'full';   // 'full' (Full-Body Pedestal Hero on Left!) or 'half' (Portrait)
  var av3DCrownDemo = false;

  /* ---- PIXAR STORE REFERENCE VECTOR ARTIFACTS (3D Gold Ribbon Star Medal, Frosted Capsule Icons, 4-Point Sunlit Sparkles) ---- */
  function shopGoldMedalSvg(sz) {
    var w = sz || 42;
    return '<svg class="bz-mh-medal-svg" width="' + w + '" height="' + Math.round(w * 1.18) + '" viewBox="0 0 44 52" fill="none" aria-hidden="true">' +
      '<path d="M13 33l-4.5 14.5 7.8-4.2 4.2 6.2 4.5-15" fill="url(#bzMedRibL)"/>' +
      '<path d="M31 33l4.5 14.5-7.8-4.2-4.2 6.2-4.5-15" fill="url(#bzMedRibR)"/>' +
      '<path d="M22 2.2l3.8 1.9 4.2-.3 2.5 3.4 4 1.3 1 4.1 3.1 2.9-.8 4.1 1.7 3.9-2.4 3.5.1 4.2-3.6 2.2-1.6 3.9-4.2.6-3.1 2.9-3.9-1.5-3.9 1.5-3.1-2.9-4.2-.6-1.6-3.9-3.6-2.2.1-4.2-2.4-3.5 1.7-3.9-.8-4.1 3.1-2.9 1-4.1 4-1.3 2.5-3.4 4.2.3L22 2.2z" fill="url(#bzMedOuter)" stroke="#FFF5C0" stroke-width="1.2"/>' +
      '<circle cx="22" cy="21" r="13.2" fill="url(#bzMedInner)" stroke="#FFF3B8" stroke-width="1.4"/>' +
      '<circle cx="22" cy="21" r="10.8" fill="none" stroke="#C9780B" stroke-width="0.9" stroke-opacity="0.45"/>' +
      '<path d="M22 12.6l2.6 5.1 5.6.8-4 4 .9 5.6-5.1-2.6-5.1 2.6.9-5.6-4-4 5.6-.8 2.6-5.1z" fill="url(#bzMedStar)" stroke="#B86200" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<defs>' +
        '<linearGradient id="bzMedRibL" x1="10" y1="33" x2="18" y2="49" gradientUnits="userSpaceOnUse"><stop stop-color="#FF6B3D"/><stop offset="1" stop-color="#C82814"/></linearGradient>' +
        '<linearGradient id="bzMedRibR" x1="34" y1="33" x2="25" y2="49" gradientUnits="userSpaceOnUse"><stop stop-color="#FF5526"/><stop offset="1" stop-color="#A81D0C"/></linearGradient>' +
        '<linearGradient id="bzMedOuter" x1="8" y1="4" x2="36" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#FFF29C"/><stop offset="0.48" stop-color="#FFC229"/><stop offset="1" stop-color="#D97B06"/></linearGradient>' +
        '<radialGradient id="bzMedInner" cx="38%" cy="30%" r="70%"><stop stop-color="#FFF6B8"/><stop offset="0.55" stop-color="#FFBE24"/><stop offset="1" stop-color="#DF8208"/></radialGradient>' +
        '<linearGradient id="bzMedStar" x1="16" y1="13" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFBE0"/><stop offset="0.5" stop-color="#FFD447"/><stop offset="1" stop-color="#E0870B"/></linearGradient>' +
      '</defs>' +
    '</svg>';
  }
  function shopTrophy3dSvg(sz) {
    var w = sz || 22;
    return '<svg class="bz-mh-cap-ico" width="' + w + '" height="' + w + '" viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
      '<path d="M7.2 4.5h11.6v5.8c0 3.3-2.6 5.9-5.8 5.9s-5.8-2.6-5.8-5.9V4.5z" fill="url(#bzTrCup)" stroke="#C97A0A" stroke-width="0.9"/>' +
      '<path d="M7.2 6.8H4.7c-1 0-1.7.8-1.7 1.8 0 2.1 1.7 3.8 3.8 3.8h.4V6.8zm11.6 0h2.5c1 0 1.7.8 1.7 1.8 0 2.1-1.7 3.8-3.8 3.8h-.4V6.8z" stroke="#E08E12" stroke-width="1.7" fill="none"/>' +
      '<rect x="11.1" y="16" width="3.8" height="3.8" rx="1" fill="#D4830D"/>' +
      '<rect x="7.8" y="19.5" width="10.4" height="2.8" rx="1.4" fill="url(#bzTrBase)" stroke="#B86B06" stroke-width="0.7"/>' +
      '<path d="M13 6.8l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3 1-2.1z" fill="#FFF8D4"/>' +
      '<defs>' +
        '<linearGradient id="bzTrCup" x1="7" y1="4" x2="19" y2="16" gradientUnits="userSpaceOnUse"><stop stop-color="#FFF088"/><stop offset="0.52" stop-color="#FFB921"/><stop offset="1" stop-color="#D97E08"/></linearGradient>' +
        '<linearGradient id="bzTrBase" x1="8" y1="19" x2="18" y2="23" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE47A"/><stop offset="1" stop-color="#D17A08"/></linearGradient>' +
      '</defs>' +
    '</svg>';
  }
  function shopCoin3dSvg(sz) {
    var w = sz || 21;
    return '<svg class="bz-mh-cap-ico bz-coin3d-svg" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12.6" r="9.6" fill="#C46D05"/>' +
      '<circle cx="12" cy="11.6" r="9.6" fill="url(#bzCnG)" stroke="#FFF2AD" stroke-width="1.2"/>' +
      '<circle cx="12" cy="11.6" r="7.1" fill="none" stroke="#CC7406" stroke-width="0.9" stroke-opacity="0.5"/>' +
      '<path d="M12 6.8l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5L12 6.8z" fill="#FFF5C0" stroke="#C87104" stroke-width="0.6" stroke-linejoin="round"/>' +
      '<defs><radialGradient id="bzCnG" cx="35%" cy="28%" r="72%"><stop stop-color="#FFF49C"/><stop offset="0.52" stop-color="#FFB81C"/><stop offset="1" stop-color="#E08107"/></radialGradient></defs>' +
    '</svg>';
  }
  function shopGem3dSvg(sz) {
    var w = sz || 21;
    return '<svg class="bz-mh-cap-ico" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<polygon points="6.5,4.2 17.5,4.2 22,9.6 12,21.2 2,9.6" fill="url(#bzGmBody)" stroke="#1789C9" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<polygon points="6.5,4.2 17.5,4.2 22,9.6 2,9.6" fill="url(#bzGmTop)"/>' +
      '<polygon points="8.6,9.6 15.4,9.6 12,21.2" fill="#59D8FF" fill-opacity="0.65"/>' +
      '<polygon points="6.5,4.2 12,4.2 8.6,9.6 2,9.6" fill="#C7F5FF" fill-opacity="0.72"/>' +
      '<polyline points="2.4,9.6 21.6,9.6" stroke="#E0FAFF" stroke-width="0.9"/>' +
      '<defs>' +
        '<linearGradient id="bzGmBody" x1="4" y1="5" x2="19" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#7CE5FF"/><stop offset="0.52" stop-color="#28B5F4"/><stop offset="1" stop-color="#0D74B8"/></linearGradient>' +
        '<linearGradient id="bzGmTop" x1="6" y1="4" x2="18" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#E3FBFF"/><stop offset="1" stop-color="#6ADAFF"/></linearGradient>' +
      '</defs>' +
    '</svg>';
  }
  function shopStar3dSvg(sz) {
    var w = sz || 21;
    return '<svg class="bz-mh-cap-ico" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2.4l2.9 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9L12 2.4z" fill="url(#bzStG)" stroke="#D47B06" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M12 4.2l2.1 4.3 4.7.7-3.4 3.3" stroke="#FFF9D2" stroke-width="1" stroke-linecap="round" opacity="0.8"/>' +
      '<defs><radialGradient id="bzStG" cx="38%" cy="30%" r="70%"><stop stop-color="#FFF6A8"/><stop offset="0.52" stop-color="#FFC226"/><stop offset="1" stop-color="#E08308"/></radialGradient></defs>' +
    '</svg>';
  }
  function shopSparklesBackdropSvg() {
    return '<svg class="bz-mh-sparkles-svg" viewBox="0 0 360 320" fill="none" aria-hidden="true">' +
      '<g fill="#FFF9D2">' +
        '<path opacity="0.92" d="M286 38l4.2 12.8L303 55l-12.8 4.2L286 72l-4.2-12.8L269 55l12.8-4.2z"/>' +
        '<path opacity="0.84" d="M158 52l3 9.2 9.2 3-9.2 3-3 9.2-3-9.2-9.2-3 9.2-3z"/>' +
        '<path opacity="0.78" d="M142 128l2.8 8.4 8.4 2.8-8.4 2.8-2.8 8.4-2.8-8.4-8.4-2.8 8.4-2.8z"/>' +
        '<path opacity="0.86" d="M322 114l3.2 9.6 9.6 3.2-9.6 3.2-3.2 9.6-3.2-9.6-9.6-3.2 9.6-3.2z"/>' +
        '<path opacity="0.72" d="M56 178l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z"/>' +
        '<path opacity="0.76" d="M306 196l2.6 8 8 2.6-8 2.6-2.6 8-2.6-8-8-2.6 8-2.6z"/>' +
        '<circle cx="182" cy="30" r="2.6" opacity="0.75"/>' +
        '<circle cx="318" cy="76" r="2.4" opacity="0.7"/>' +
        '<circle cx="132" cy="96" r="2.2" opacity="0.65"/>' +
        '<circle cx="268" cy="148" r="2.2" opacity="0.65"/>' +
        '<circle cx="84" cy="144" r="2.0" opacity="0.55"/>' +
      '</g>' +
    '</svg>';
  }
  function gemsOfStudent(sid, pXp, pLvl) {
    var doneCh = 0;
    try {
      CHALLENGES.forEach(function (ch) { if (challengeProgress(sid, ch).done) doneCh++; });
    } catch (e) {}
    return Math.max(0, Math.floor((Number(pXp) || 0) / 8) + (Math.max(1, Number(pLvl) || 1) - 1) * 4 + doneCh * 5);
  }
  /* ---- NIXTIO SHOT 27184516 VECTOR ARTIFACTS (Starburst, Hand-Drawn Doodles, Thin Crosshair + Currency) ---- */
  function nxPlusSvg() {
    return '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><line x1="9" y1="3.2" x2="9" y2="14.8"/><line x1="3.2" y1="9" x2="14.8" y2="9"/></svg>';
  }
  function nxCheckSvg() {
    return '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.8 9.4 7.4 13 14.4 5.2"/></svg>';
  }
  function nxOrangeCoinSvg(sz) {
    var w = sz || 26;
    return '<svg class="bz-nx-cur-svg" width="' + w + '" height="' + w + '" viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
      '<circle cx="13" cy="13" r="13" fill="#FF5B00"/>' +
      '<rect x="5.5" y="8.5" width="15" height="9" rx="4.5" stroke="#FFFFFF" stroke-width="1.6"/>' +
      '<path d="M9.6 11.3v3.4M7.9 13h3.4" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="15.6" cy="12" r="1" fill="#FFFFFF"/><circle cx="17.5" cy="14" r="1" fill="#FFFFFF"/>' +
    '</svg>';
  }
  function nxEmeraldGemSvg(sz) {
    var w = sz || 24;
    return '<svg class="bz-nx-cur-gem" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<polygon points="12,2 20,7.5 18,19 12,22 6,19 4,7.5" fill="#3CD052"/>' +
      '<polygon points="12,2 20,7.5 12,10 4,7.5" fill="#7BF28B"/>' +
      '<polygon points="12,10 20,7.5 18,19 12,22" fill="#25A83B"/>' +
      '<polygon points="12,5.5 16.2,8.3 14.9,16.5 12,18.4 9.1,16.5 7.8,8.3" fill="#53E068"/>' +
    '</svg>';
  }
  function nxTrophySvg(sz) {
    var w = sz || 26;
    return '<svg width="' + w + '" height="' + w + '" viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
      '<path d="M7 5h12v5.5c0 3.3-2.7 6-6 6s-6-2.7-6-6V5z" fill="url(#nxTrG)"/>' +
      '<path d="M7 7H4.6C3.7 7 3 7.7 3 8.6c0 2 1.6 3.6 3.6 3.6H7V7zm12 0h2.4c.9 0 1.6.7 1.6 1.6 0 2-1.6 3.6-3.6 3.6H19V7z" stroke="#E09F1F" stroke-width="1.8"/>' +
      '<rect x="11.2" y="16.2" width="3.6" height="3.8" rx="1" fill="#D99216"/>' +
      '<rect x="8.2" y="19.6" width="9.6" height="2.6" rx="1.3" fill="#F5B82E"/>' +
      '<defs><linearGradient id="nxTrG" x1="7" y1="4" x2="19" y2="17" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE066"/><stop offset="1" stop-color="#E59819"/></linearGradient></defs>' +
    '</svg>';
  }
  function nxStarburstSvg() {
    var pts = [], n = 24, cx = 100, cy = 100, rOut = 97, rIn = 87;
    for (var i = 0; i < n * 2; i++) {
      var a = (i * Math.PI) / n - Math.PI / 2;
      var r = (i % 2 === 0) ? rOut : rIn;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return '<svg class="bz-nx-starburst-svg" viewBox="0 0 200 200" aria-hidden="true"><polygon points="' + pts.join(' ') + '" fill="#AAEE00" stroke="#AAEE00" stroke-width="4" stroke-linejoin="round"/></svg>';
  }
  function nxDoodleExclSvg() {
    return '<svg class="bz-nx-doodle-excl" width="24" height="36" viewBox="0 0 24 36" fill="none" aria-hidden="true">' +
      '<path d="M9 4.5C12.5 3.5 17.5 3.8 19.2 4.4C17.2 10.6 13.8 18.2 10.8 23.8C9.8 17.4 9.2 10.5 9 4.5Z" stroke="#FF5B00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M10.5 7.5L15.8 6.2M10.3 12.2L15.2 10.8M10.5 16.8L13.6 15.8" stroke="#FF5B00" stroke-width="1.3" stroke-linecap="round"/>' +
      '<circle cx="9.6" cy="30.2" r="2.3" fill="#FF5B00"/>' +
    '</svg>';
  }
  function nxDoodleBraceSvg() {
    return '<svg class="bz-nx-doodle-brace" width="24" height="122" viewBox="0 0 24 122" fill="none" aria-hidden="true">' +
      '<path d="M4 4C12 5 16.5 12 14.5 26C12.8 38 11.2 49 18.8 57C11.5 64 13.2 78 15.4 93C17.4 106 11.8 116 3.5 118" stroke="#FF5B00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  }
  var av3DStageInst = null;
  var av3DStageKey = '';
  var av3DScriptsPromise = null;

  function loadScriptSeq(urls) {
    return urls.reduce(function (p, u) {
      return p.then(function () {
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = u;
          s.onload = resolve;
          s.onerror = function () { reject(new Error('Failed ' + u)); };
          document.head.appendChild(s);
        });
      });
    }, Promise.resolve());
  }

  function ensureShop3DEngine() {
    if (root.Avatar3DEngine && root.THREE && root.THREE.GLTFLoader) return Promise.resolve(root.Avatar3DEngine);
    if (av3DScriptsPromise) return av3DScriptsPromise;
    var chain = [];
    if (!root.THREE) chain.push('game-maker/js/vendor/three.min.js?v=160');
    chain.push(
      'game-maker/js/vendor/BufferGeometryUtils.js?v=160',
      'game-maker/js/vendor/GLTFLoader.js?v=160',
      'game-maker/js/vendor/OrbitControls.js?v=160',
      'js/avatar-3d-engine.js?v=20'
    );
    av3DScriptsPromise = loadScriptSeq(chain).then(function () { return root.Avatar3DEngine; });
    av3DScriptsPromise.catch(function () { av3DScriptsPromise = null; });
    return av3DScriptsPromise;
  }

  function skinHexOf(toneId) {
    var m = { light: '#fbd3b6', medium: '#f4c29f', tan: '#d08e66', dark: '#8d5524' };
    return m[toneId] || '#f4c29f';
  }

  function teeHexToTeamTex(teeHex) {
    var h = String(teeHex || '').toLowerCase();
    if (h === '#ffffff' || h === '#fff' || h === '#f8fafc') return 'white';
    if (h === '#ec4899' || h === '#ef4444' || h === '#ff5fa2' || h === '#f472b6') return 'pink';
    if (h === '#f59e0b' || h === '#facc15' || h === '#ffb320') return 'yellow';
    if (h === '#22c55e' || h === '#14b8a6' || h === '#2fc58a') return 'green';
    return 'blue';
  }

  var wear3dPromise = null;
  function loadWear3d() {
    if (!wear3dPromise) {
      wear3dPromise = fetch('assets/3d/items/wear3d.json?v=19').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    }
    return wear3dPromise;
  }

  function avSync3DItemsAndPose(stg, st, wearing) {
    var stc = String((st && st.stance) || 'stand');
    if (stc === 'wave') stg.playAnimation('Wave');
    else if (stc === 'cheer' || stc === 'jump') stg.playAnimation('Cheer');
    else stg.playAnimation('Idle');

    return loadWear3d().then(function (W3) {
      if (av3DStageInst !== stg) return;
      var bySlot = {};
      var slotOrder = ['clothing', 'legs', 'shoes', 'backpack', 'neck', 'glasses', 'accessory', 'pet', 'hat', 'wig'];
      slotOrder.forEach(function (k) {
        var id = wearing && wearing[k];
        if (id && id !== 'none' && W3[id]) bySlot[W3[id].slot] = id;
      });
      Object.keys(wearing || {}).forEach(function (k) {
        var id = wearing[k];
        if (id && id !== 'none' && W3[id] && !bySlot[W3[id].slot]) bySlot[W3[id].slot] = id;
      });
      if (avTryId && W3[avTryId]) bySlot[W3[avTryId].slot] = avTryId;
      if (av3DCrownDemo && !bySlot.headwear && !avTryId && W3['hat-crown']) bySlot.headwear = 'hat-crown';

      var wantIds = {};
      Object.keys(bySlot).forEach(function (sl) { wantIds[bySlot[sl]] = sl; });

      Array.from(stg.equippedItems.keys()).forEach(function (existingId) {
        if (!wantIds[existingId]) stg.unequipItem(existingId);
      });
      Object.keys(bySlot).forEach(function (slot) {
        var id = bySlot[slot];
        if (stg.equippedItems.has(id)) return;
        var c = Object.assign({ id: id, name: id }, W3[id]);
        stg.equipItemFromSource(c, 'assets/3d/items/' + id + '.glb').catch(function () {});
      });
    });
  }

  function avMount3DStage(sid) {
    var host = root.document && document.getElementById('cs-av-3d-host');
    if (!host) {
      if (av3DStageInst) { try { av3DStageInst.dispose(); } catch (e) {} av3DStageInst = null; av3DStageKey = ''; }
      return;
    }
    var P = PA();
    var st = (P && P.styleOf) ? P.styleOf(sid) : { skin: 'auto', tee: '#22c55e', stance: 'stand' };
    var wearing = (P && P.wearingOf) ? P.wearingOf(sid) : {};
    var isGirl = (P && P.genderOf) ? (P.genderOf(sid) === 'girl') : false;
    var kind = isGirl ? 'girl' : 'boy';
    var teamTex = teeHexToTeamTex(st.tee);
    var wantKey = sid + '|' + kind + '|' + teamTex;

    // Zero-flicker fast path: keep WebGL canvas & camera angle alive when trying on items or changing stance!
    if (av3DStageInst && av3DStageKey === wantKey && av3DStageInst._readyBody && av3DStageInst.renderer) {
      av3DStageInst.container = host;
      host.innerHTML = '';
      host.appendChild(av3DStageInst.renderer.domElement);
      av3DStageInst.resize();
      avSync3DItemsAndPose(av3DStageInst, st, wearing);
      return;
    }

    ensureShop3DEngine().then(function (Eng) {
      var curHost = document.getElementById('cs-av-3d-host');
      if (!curHost || !Eng) return;
      if (av3DStageInst) { try { av3DStageInst.dispose(); } catch (e) {} av3DStageInst = null; av3DStageKey = ''; }
      var pal = {
        teeHex: st.tee || '#22c55e',
        skinHex: skinHexOf(st.skin),
        shortsHex: '#1e3a8a',
        soleHex: st.tee || '#38bdf8'
      };
      var stg = new Eng.Stage(curHost, { autoRotate: true, targetHeight: 1.65, palette: pal });
      av3DStageInst = stg;
      av3DStageKey = wantKey;
      stg.setCharacterFromSource('assets/3d/characters/kid-' + kind + '.glb?v=2', pal).then(function () {
        if (av3DStageInst !== stg) return;
        var texP = stg.setTeamTexture ? stg.setTeamTexture('assets/3d/characters/tex/kid-' + kind + '-' + teamTex + '.jpg?v=2') : Promise.resolve();
        texP.then(function () {
          if (av3DStageInst !== stg) return;
          // Mount private 3D pupil head if teacher is signed in and head is in private Supabase
          var headP = (P && typeof P.getHead3d === 'function' && stg.mountHeadFromSource)
            ? P.getHead3d(sid).then(function (buf) {
                if (av3DStageInst !== stg || !buf) return;
                return stg.mountHeadFromSource(buf).catch(function () {});
              }).catch(function () {})
            : Promise.resolve();

          return headP.then(function () {
            if (av3DStageInst !== stg) return;
            stg._readyBody = true;
            return avSync3DItemsAndPose(stg, st, wearing);
          });
        });
      }).catch(function () {});
    }).catch(function () {});
  }

  function renderSetPreviewUrl(sid, setId, opts) {
    var P = PA();
    if (!P || !sid || !setId) return Promise.resolve('');
    if (typeof P.previewSet === 'function') {
      try {
        return Promise.resolve(P.previewSet(sid, setId, opts || {})).catch(function () { return ''; });
      } catch (e) { /* fall through */ }
    }
    var stObj = getSetById(setId);
    if (!stObj || !P.previewLook) return Promise.resolve(P.pictureFor ? P.pictureFor(sid) : '');
    var curWear = Object.assign({}, (P.wearingOf ? P.wearingOf(sid) : {}) || {});
    (stObj.items || []).forEach(function (iid) {
      var inf = P.itemInfo ? P.itemInfo(iid) : null;
      if (inf && inf.slot) curWear[inf.slot] = iid;
    });
    return P.previewLook(sid, Object.assign({ wear: curWear, emotion: 'smile' }, opts || {})).catch(function () { return ''; });
  }

  function avRefreshSetThumbs(sid) {
    var P = PA();
    if (!P || !sid || !root.document) return;
    var imgs = root.document.querySelectorAll('img[data-bz-set-thumb]');
    if (!imgs || !imgs.length) return;
    var seen = {};
    Array.prototype.forEach.call(imgs, function (im) {
      var setId = im.getAttribute('data-bz-set-thumb');
      if (!setId) return;
      var key = sid + '|' + setId + '|stand';
      if (arrivalPrevCache[key]) {
        im.src = arrivalPrevCache[key];
        return;
      }
      if (seen[key]) return;
      seen[key] = 1;
      renderSetPreviewUrl(sid, setId, { emotion: 'smile', stance: 'stand' }).then(function (u) {
        if (!u) return;
        arrivalPrevCache[key] = u;
        var targets = root.document && root.document.querySelectorAll('img[data-bz-set-thumb="' + setId + '"]');
        if (targets) Array.prototype.forEach.call(targets, function (t) { t.src = u; });
      }).catch(function () {});
    });
  }

  function avRefreshPreview(sid) {
    if (av3DMode) {
      avMount3DStage(sid);
      return;
    }
    if (av3DStageInst) { try { av3DStageInst.dispose(); } catch (e) {} av3DStageInst = null; av3DStageKey = ''; }
    var P = PA(), el = root.document && document.getElementById('cs-av-preview');
    if (!P || !el || !sid) return;
    if (P.pixarFor && P.pixarFor(sid)) {
      // trying on another pet: the picture without the painted pet, so there is never a second one
      var tryPet = avTryId && String(avTryId).indexOf('pet-') === 0 && P.wornPetOf && P.wornPetOf(sid) !== avTryId;
      var pxNow = (tryPet && P.pixarFor(sid, { skipPetPainted: true })) || P.pixarFor(sid);
      if (el.getAttribute('src') !== pxNow) el.src = pxNow;
      el.style.opacity = '1';
      return;
    }
    var curSt = (P.styleOf && P.styleOf(sid) && P.styleOf(sid).stance) || 'stand';
    var surpKey = avTrySurprise ? JSON.stringify(avTrySurprise.items || []) : '';
    var want = sid + '|' + avTryId + '|' + avTrySetId + '|' + surpKey + '|' + avEmotion + '|' + curSt;
    avPrevSid = want;
    if (avTrySurprise && avTrySurprise.wear && P.previewLook) {
      el.style.opacity = '.76';
      P.previewLook(sid, { wear: avTrySurprise.wear, emotion: avEmotion || 'smile', stance: curSt }).then(function (u) {
        var el2 = document.getElementById('cs-av-preview');
        if (el2 && avPrevSid === want && u) { el2.src = u; el2.style.opacity = '1'; }
      }).catch(function () {
        var el3 = document.getElementById('cs-av-preview');
        if (el3) el3.style.opacity = '1';
      });
      return;
    }
    if (avTrySetId) {
      var cKey = sid + '|' + avTrySetId + '|' + curSt;
      if (avEmotion === 'smile' && arrivalPrevCache[cKey]) {
        el.src = arrivalPrevCache[cKey];
        el.style.opacity = '1';
        return;
      }
      el.style.opacity = '.76';
      renderSetPreviewUrl(sid, avTrySetId, { emotion: avEmotion || 'smile', stance: curSt }).then(function (u) {
        if (u && avEmotion === 'smile') arrivalPrevCache[cKey] = u;
        var el2 = document.getElementById('cs-av-preview');
        if (el2 && avPrevSid === want && u) { el2.src = u; el2.style.opacity = '1'; }
      }).catch(function () {
        var el3 = document.getElementById('cs-av-preview');
        if (el3) el3.style.opacity = '1';
      });
      return;
    }
    if (!avTryId && avEmotion === 'smile' && P.has && P.has(sid)) {
      el.src = P.pictureFor(sid);
      el.style.opacity = '1';
      return;
    }
    if (!P.previewLook) {
      if (!avTryId) { el.src = P.pictureFor(sid); return; }
      P.previewWith(sid, avTryId).then(function (u) {
        var el2 = document.getElementById('cs-av-preview');
        if (el2 && avPrevSid === want && u) { el2.src = u; el2.style.opacity = '1'; }
      });
      return;
    }
    el.style.opacity = '.76';
    P.previewLook(sid, { itemId: avTryId || '', emotion: avEmotion || 'smile' }).then(function (u) {
      var el2 = document.getElementById('cs-av-preview');
      if (el2 && avPrevSid === want && u) { el2.src = u; el2.style.opacity = '1'; }
    }).catch(function () {
      var el3 = document.getElementById('cs-av-preview');
      if (el3) el3.style.opacity = '1';
    });
  }

  var AURA_SHOP_KIND = {
    'aura-sparkle': 'sparkle', 'aura-star': 'star', 'aura-blossom': 'blossom', 'aura-flame': 'flame',
    'cs-aura-fire': 'blaze', 'aura-ice': 'ice', 'cs-snowflakes': 'snowflake', 'cs-aura-hearts': 'hearts',
    'cs-bubbles': 'bubbles', 'cs-pumpkin-aura': 'pumpkin', 'cs-ghost-aura': 'ghost', 'aura-rainbow': 'rainbow',
    'aura-lightning': 'lightning', 'cs-lantern': 'lantern', 'cs-my-lantern-aura': 'lantern',
    'aura-cosmic': 'cosmic', 'aura-dragon': 'dragon', 'aura-royal': 'royal', 'cs-my-aurora': 'aurora'
  };
  function buildAuraStage(activeAuraId) {
    var kind = activeAuraId ? (AURA_SHOP_KIND[activeAuraId] || 'sparkle') : '';
    return {
      kind: kind,
      back: kind ? '<div class="cb-np-aura aura-k-' + esc(kind) + '" aria-hidden="true"><span class="cb-np-aura-core"></span><span class="cb-np-aura-rays"></span></div>' : '',
      fg: kind ? '<div class="cb-np-aura-fg aura-k-' + esc(kind) + '" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' : ''
    };
  }
  function readLocalPixarThumb(key, sid) {
    try {
      var raw = root.localStorage && root.localStorage.getItem(key);
      if (!raw) return '';
      var obj = JSON.parse(raw);
      return (obj && obj[sid]) ? String(obj[sid]) : '';
    } catch (e) { return ''; }
  }

  var extraKind = 'sound';
  function plateStyle(x) { return (x && x.css) || ''; }
  function extraCard(s, x, bal) {
    var owned = extraOwned(s.id, x.id), eq = equippedExtras(s.id)[x.kind], wearing = eq && eq.id === x.id, price = extraPrice(x), can = bal >= price;
    var ch = challengeForExtra(x), chProg = ch ? challengeProgress(s.id, ch) : null;
    var chLocked = !!(ch && !owned && !chProg.done);
    var kindIco = x.kind === 'sound' ? 'sound' : x.kind === 'title' ? 'title' : x.kind === 'pack' ? 'pack' : 'plate';
    var pic = x.kind === 'plate'
      ? '<div style="width:92%;height:56px;border-radius:14px;margin:0 auto;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.9rem;' + plateStyle(x) + '">' + firstName(s) + '</div>'
      : x.kind === 'title'
      ? '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;"><div style="color:#172038;">' + BZ_ICO.svg('title', 28) + '</div><div style="display:inline-block;background:linear-gradient(180deg,#D5FC3E,#9EDB14);color:#172038;border-radius:999px;padding:4px 12px;font-weight:900;font-size:.76rem;">' + esc(x.name) + '</div></div>'
      : x.kind === 'pack'
      ? '<img src="bamboozle/memes/' + x.animal + '_celebrate.webp" alt="' + esc(x.name) + '" style="width:92px;height:92px;object-fit:contain;" onerror="this.style.display=\'none\'">'
      : '<div style="width:68px;height:68px;border-radius:20px;background:#172038;color:#FFE47A;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 16px rgba(23,32,56,.18);">' + BZ_ICO.svg(kindIco, 30) + '</div>';
    var playBtn = x.kind === 'sound'
      ? '<button type="button" class="bz-mh-cta is-try" title="Preview sound" aria-label="Play ' + esc(x.name) + '" onclick="ClassroomStore.ui.previewSound(\'' + esc(x.id) + '\')">' + BZ_ICO.svg('sound', 13) + '<span>Play</span></button>'
      : '';
    var pillCls = (price <= 30 || can) ? 'is-lime' : 'is-orange';
    var pricePill = '';
    var actBtn = playBtn;
    if (owned) {
      pricePill = '<span class="bz-mh-pchip is-owned">' + BZ_ICO.svg(wearing ? 'check' : 'star', 13) + '<span>' + (wearing ? 'Active' : 'Owned') + '</span></span>';
      actBtn = (playBtn ? playBtn + ' ' : '') + (wearing
        ? '<button type="button" class="bz-mh-cta is-wearing" onclick="ClassroomStore.ui.equip(\'' + esc(x.kind) + '\',\'\')">Remove</button>'
        : '<button type="button" class="bz-mh-cta is-wear" onclick="ClassroomStore.ui.equip(\'' + esc(x.kind) + '\',\'' + esc(x.id) + '\')">Equip</button>');
    } else if (chLocked) {
      pricePill = '<span class="bz-mh-pchip is-locked">' + BZ_ICO.svg('trophy', 13) + '<span>' + chProg.cur + '/' + chProg.goal + '</span></span>';
    } else if (ch && chProg.done && !chProg.claimed) {
      pricePill = '<button type="button" class="bz-mh-pchip is-price is-lime" onclick="ClassroomStore.ui.claimChallenge(\'' + esc(ch.id) + '\')">' + BZ_ICO.svg('box', 13) + '<span>Claim Free</span></button>';
    } else if (String(x.id).indexOf('set-') === 0) {
      pricePill = '<span class="bz-mh-pchip is-locked">Complete Set</span>';
    } else {
      pricePill = '<button type="button" class="bz-mh-pchip is-price ' + pillCls + '" onclick="ClassroomStore.ui.buyExtra(\'' + esc(x.id) + '\')" title="' + (can ? 'Buy now' : 'Need ' + (price - bal) + ' more coins') + '">' + shopCoin3dSvg(17) + '<b>' + price + '</b></button>';
      if (!actBtn) actBtn = '<button type="button" class="bz-mh-cta ' + (can ? 'is-buy' : 'is-try') + '" onclick="ClassroomStore.ui.buyExtra(\'' + esc(x.id) + '\')">Buy</button>';
    }
    var newTag = x.season2 ? '<span class="bz-np-new-tag">NEW</span>' : '';
    return '<div class="bz-mh-item' + (wearing ? ' is-wearing' : '') + '">' +
      newTag +
      '<div class="bz-item-art" style="cursor:default;">' +
        '<span class="bz-item-stage">' + pic + '</span>' +
      '</div>' +
      '<div class="bz-mh-item-name" title="' + esc(x.name) + '">' + esc(x.name) + '</div>' +
      '<div class="bz-mh-item-foot">' + pricePill + actBtn + '</div></div>';
  }

  function renderExtrasPane(s, bal) {
    var C = CCo();
    if (!C) return '<div class="cs-glass-card" style="text-align:center;">Titles &amp; Sounds are loading…</div>';
    var eq = equippedExtras(s.id), K = C.KINDS;
    var chips = Object.keys(K).map(function (k) {
      var on = extraKind === k;
      return '<button type="button" class="bz-mh-cat' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.extraKind(\'' + k + '\')">' + BZ_ICO.svg(k, 14) + '<span>' + esc(K[k].label) + '</span></button>';
    }).join('');
    var list = C.ofKind(extraKind).slice();
    if (extraKind === 'title') list = setTitleItems(s.id).concat(list);
    list.sort(function (a, b) {
      var sa = a.season2 ? 0 : 1, sb = b.season2 ? 0 : 1;
      if (sa !== sb) return sa - sb;
      var o = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 4 };
      return (o[a.rarity] - o[b.rarity]) || a.name.localeCompare(b.name);
    });
    var note = extraKind === 'sound' ? 'Victory sounds play on the Class Board when your name is picked or awarded XP.'
      : extraKind === 'title' ? 'Titles appear under your name on the Class Board.'
      : extraKind === 'pack' ? 'Animal stickers react on your Class Board card.'
      : 'Name plates style your Class Board card.';
    var summary = '<div class="cs-glass-card" style="padding:11px 16px;margin-bottom:0;display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:.82rem;background:#FFFFFF;border-radius:20px;">' +
      '<b style="color:#172038;">Active Board Flair:</b>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('title', 14) + ' ' + (eq.title ? '<b>' + esc(eq.title.name) + '</b>' : '<i style="color:#6B655D;">None</i>') + '</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('sound', 14) + ' ' + (eq.sound ? '<b>' + esc(eq.sound.name) + '</b>' : '<i style="color:#6B655D;">None</i>') + '</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('pack', 14) + ' ' + (eq.pack ? '<b>' + esc(eq.pack.name) + '</b>' : '<i style="color:#6B655D;">None</i>') + '</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('plate', 14) + ' ' + (eq.plate ? '<b>' + esc(eq.plate.name) + '</b>' : '<i style="color:#6B655D;">Plain</i>') + '</span></div>';
    return summary + '<div class="bz-mh-cats" style="margin-top:2px;">' + chips + '</div><div style="font-size:.82rem;font-weight:700;color:#5A6478;">' + note + '</div>' +
      '<div class="bz-mh-grid">' + list.map(function (x) { return extraCard(s, x, bal); }).join('') + '</div>';
  }

  function fallbackRankCardHtml(sid) {
    var PR = root.PupilRanks;
    var r = (PR && PR.rankOf) ? PR.rankOf(sid) : { level: levelOf(sid), name: 'Deckhand', xp: 0, pct: 0, toNext: 100, next: { name: 'Beachcomber' } };
    return '<div class="bz-rank-card">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<span class="bz-lvl-crest">' + r.level + '</span>' +
        '<div style="flex:1;min-width:0;text-align:left;">' +
          '<div style="font:800 15px/1.15 Fraunces,Georgia,serif;color:#3B2A1A;">' + esc(r.name) + '</div>' +
          '<div style="font:700 12px/1.25 \'Plus Jakarta Sans\',system-ui,sans-serif;color:#5C4A38;">Level ' + r.level + ' · ' + (r.xp || 0).toLocaleString('en-US') + ' XP</div>' +
        '</div>' +
      '</div>' +
      '<div class="bz-rank-bar"><i style="width:' + (r.pct || 0) + '%;"></i></div>' +
      '<div style="font:700 12px/1.3 \'Plus Jakarta Sans\',system-ui,sans-serif;color:#5C4A38;">' +
        (r.next ? ('<b>' + (r.toNext || 0).toLocaleString('en-US') + ' XP</b> to ' + esc(r.next.name) + ' (+10 coins)') : 'Island Legend · All Stalls Open!') +
      '</div>' +
    '</div>';
  }

  function avatarStudioHtml(s, bal) {
    if (!monstersHidden()) {
      var listM = shopItems(s.id), lvlM = levelOf(s.id);
      return shelvesHtml(listM, bal, lvlM);
    }
    var P = PA();
    if (!P || !P.storeItemIds) return '<div class="cs-glass-card" style="text-align:center;padding:30px;">Loading Avatar Studio…</div>';
    if (P.on && !P.on() && P.load) P.load();
    var PR = root.PupilRanks;
    var items = avItems(s.id);
    var shopPool = items.filter(function (x) { return !x.free && !isNotForSaleItem(x); });
    var wearing = P.wearingOf ? P.wearingOf(s.id) : {};
    var st = P.styleOf ? P.styleOf(s.id) : { skin: 'auto', tee: '#22c55e', stance: 'stand', gender: 'boy' };
    var pLvl = (PR && PR.levelOf) ? PR.levelOf(s.id) : (P.pupilLevel ? P.pupilLevel(s.id) : levelOf(s.id));
    var pXp = xpOfStudent(s.id);
    var sets = avatarSets();
    var activeSet = getSetById(arrivalSetId) || sets[0] || null;
    if (activeSet) arrivalSetId = activeSet.id;
    if (avTrySetId && !getSetById(avTrySetId)) avTrySetId = '';
    if (avTryId && !items.some(function (x) { return x.id === avTryId; })) avTryId = '';
    var tryX = avTryId ? P.itemInfo(avTryId) : null;
    var tryState = tryX ? avState(s.id, tryX.id) : '';
    var trySet = avTrySetId ? getSetById(avTrySetId) : null;
    var isCloset = (studioMode === 'closet');
    var goToShopBtn = '<div class="px-empty-shop-act"><button type="button" class="bz-mh-cta is-buy px-empty-shop-btn" onclick="ClassroomStore.ui.mode(\'shop\')">' + BZ_ICO.svg('shop', 18) + '<span>Go to Shop</span></button></div>';

    var ownedItems = items.filter(function (x) { return avState(s.id, x.id) === 'have'; });
    var unownedShopItems = shopPool.filter(function (x) { return avState(s.id, x.id) !== 'have'; });
    var readyClaimCount = CHALLENGES.filter(function (ch) { var p = challengeProgress(s.id, ch); return p.done && !p.claimed; }).length;

    var rInfo = (PR && typeof PR.rankOf === 'function')
      ? PR.rankOf(s.id)
      : { level: pLvl, name: rankNameForLevel(pLvl), xp: pXp, pct: 0, toNext: 100, next: { level: pLvl + 1, name: rankNameForLevel(pLvl + 1) } };

    // Left Hero Controls: Compact Stand · Wave · Cheer · 3D + Full/Half Shape Switcher
    var stanceDefs = [{ id: 'stand', label: 'Stand', ico: 'stand' }, { id: 'wave', label: 'Wave', ico: 'wave' }, { id: 'cheer', label: 'Cheer', ico: 'cheer' }];
    var hasActiveTry = !!(avTryId || avTrySetId || avTrySurprise);
    var heroShapeRow = '<div class="bz-np-shapes" role="group" aria-label="Avatar Shape">' +
      '<button type="button" class="bz-np-shape-btn' + (avShapeMode !== 'half' ? ' on' : '') + '" onclick="ClassroomStore.ui.avSetShape(\'full\')" title="Full Body (Teams &amp; Podium)">Full Body</button>' +
      '<button type="button" class="bz-np-shape-btn' + (avShapeMode === 'half' ? ' on' : '') + '" onclick="ClassroomStore.ui.avSetShape(\'half\')" title="Half Body (Class Grid)">Half Body</button>' +
    '</div>';
    var heroPosesRow = '<div class="bz-np-poses">' +
      stanceDefs.map(function (sp) {
        return '<button type="button" class="bz-np-pose-btn' + (st.stance === sp.id ? ' on' : '') + '" onclick="ClassroomStore.ui.avSetStyle(\'stance\',\'' + sp.id + '\')">' + BZ_ICO.svg(sp.ico, 13) + '<span>' + sp.label + '</span></button>';
      }).join('') +
      '<button type="button" class="bz-np-pose-btn' + (av3DMode ? ' on' : '') + '" onclick="ClassroomStore.ui.avToggle3D()" title="Switch 2D / 360° 3D">' + BZ_ICO.svg('cube3d', 13) + '<span>3D</span></button>' +
    '</div>';

    var heroActionBtns = '<div class="bz-np-hero-btns">' +
      '<button type="button" class="bz-np-btn-surprise" onclick="ClassroomStore.ui.' + (isCloset ? 'avSurprise' : 'surpriseTry') + '()" title="' + (isCloset ? 'Random outfit from your closet' : 'Try a fun random outfit!') + '">' + BZ_ICO.svg('sparkle', 15) + '<span>Surprise Me!</span></button>' +
      '<button type="button" class="bz-np-btn-reset" onclick="ClassroomStore.ui.' + (hasActiveTry ? 'avResetTry' : 'avReset') + '()" title="' + (hasActiveTry ? 'Clear try-on preview' : 'Reset to starter outfit') + '">' + BZ_ICO.svg('reset', 14) + '<span>Reset</span></button>' +
    '</div>';

    // Closet-only look customization controls (preserved 100%)
    var emoRow = '<div class="cs-ctrl-row">' +
      [['smile', 'Smile'], ['laugh', 'Laugh'], ['wink', 'Wink']].map(function (e) {
        return '<button type="button" class="cs-pose-btn' + (avEmotion === e[0] ? ' on' : '') + '" onclick="ClassroomStore.ui.avEmotion(\'' + e[0] + '\')">' + BZ_ICO.svg(e[0], 14) + '<span>' + e[1] + '</span></button>';
      }).join('') + '</div>';

    var idRow = '<div class="cs-ctrl-row">' +
      '<button type="button" class="cs-pose-btn id-girl' + (st.gender === 'girl' ? ' on' : '') + '" onclick="ClassroomStore.ui.avSetStyle(\'gender\',\'girl\')" title="Girl body shape &amp; fit">' + BZ_ICO.svg('girl', 14) + '<span>Girl</span></button>' +
      '<button type="button" class="cs-pose-btn id-boy' + (st.gender === 'boy' ? ' on' : '') + '" onclick="ClassroomStore.ui.avSetStyle(\'gender\',\'boy\')" title="Boy body shape &amp; fit">' + BZ_ICO.svg('boy', 14) + '<span>Boy</span></button>' +
      '<button type="button" class="cs-pose-btn' + (avColorsOpen ? ' on' : '') + '" onclick="ClassroomStore.ui.avToggleColors()">' + BZ_ICO.svg('palette', 14) + '<span>Skin &amp; Tee</span></button>' +
      '<button type="button" class="cs-pose-btn" onclick="ClassroomStore.ui.avReset()" title="Plain tee &amp; starter bottoms">' + BZ_ICO.svg('broom', 14) + '<span>Plain</span></button>' +
      '</div>';

    var colorTray = '';
    if (avColorsOpen) {
      var tones = P.tones || [{ id: 'auto', label: 'Match Face' }, { id: 'light', label: 'Light' }, { id: 'medium', label: 'Medium' }, { id: 'tan', label: 'Tan' }, { id: 'dark', label: 'Deep' }];
      var tees = P.tees || ['#ef4444', '#f97316', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899'];
      colorTray = '<div class="cs-swtray">' +
        '<div class="cs-swtray-lbl">Skin Tone</div><div class="cs-swrow">' +
        tones.map(function (t) {
          var bg = P.toneBg ? P.toneBg(t.id) : '#d08e66';
          var on = (st.skin || 'auto') === t.id;
          return '<button type="button" class="cs-swatch round' + (on ? ' on' : '') + '" style="background:' + bg + ';" title="' + esc(t.label) + '" onclick="ClassroomStore.ui.avSetStyle(\'skin\',\'' + t.id + '\')"></button>';
        }).join('') + '</div>' +
        '<div class="cs-swtray-lbl">Shirt Colour (shown when no jacket/costume is worn)</div><div class="cs-swrow" style="margin-bottom:0;">' +
        tees.map(function (hex) {
          var on = String(st.tee || '').toLowerCase() === String(hex).toLowerCase();
          return '<button type="button" class="cs-swatch' + (on ? ' on' : '') + '" style="background:' + hex + ';" title="' + esc(hex) + '" onclick="ClassroomStore.ui.avSetStyle(\'tee\',\'' + hex + '\')"></button>';
        }).join('') + '</div></div>';
    }

    var wearSlots = ['skin', 'aura', 'pet'];
    var wearChips = [];
    wearSlots.forEach(function (sl) {
      var iid = wearing[sl];
      if (!iid || iid === 'none') return;
      var inf = P.itemInfo(iid);
      wearChips.push('<span class="cs-wchip">' + esc(inf ? inf.name : iid) + '<button type="button" class="cs-wchip-x" title="Take off" aria-label="Take off ' + esc(inf ? inf.name : iid) + '" onclick="ClassroomStore.ui.avWear(\'' + esc(iid) + '\',false,\'' + sl + '\')">' + BZ_ICO.svg('x', 12) + '</button></span>');
    });
    var wearingHtml = '<div class="cs-wearing-box"><div class="cs-swtray-lbl" style="margin-bottom:2px;">Wearing Now (' + wearChips.length + ')</div>' +
      (wearChips.length ? '<div class="cs-wchips">' + wearChips.join('') + '</div>' : '<div style="font-size:.76rem;color:#6B655D;">Plain shirt &amp; jeans — tap any item to wear!</div>') + '</div>';

    // Set progress map + active set ribbon on the Hero Stage
    var setProgMap = {};
    var activeSetRibbon = '';
    sets.forEach(function (stObj) {
      setProgMap[stObj.id] = setProgressFor(s.id, stObj, wearing);
    });
    if (avTrySurprise) {
      activeSetRibbon = '<div class="bz-np-set-ribbon">' + BZ_ICO.svg('sparkle', 12) + '<span>Surprise Combo!</span></div>';
    } else if (trySet) {
      activeSetRibbon = '<div class="bz-np-set-ribbon">' + BZ_ICO.svg('sparkle', 12) + '<span>' + esc(trySet.name) + ' Set</span></div>';
    } else {
      var wornComplete = sets.filter(function (stObj) { return setProgMap[stObj.id] && setProgMap[stObj.id].wearingAll; })[0];
      var ownedComplete = wornComplete || sets.filter(function (stObj) { return setProgMap[stObj.id] && setProgMap[stObj.id].complete; })[0];
      if (ownedComplete) {
        activeSetRibbon = '<div class="bz-np-set-ribbon">' + BZ_ICO.svg('star', 12) + '<span>' + esc(ownedComplete.title || ownedComplete.name) + (wornComplete ? '' : ' Unlocked') + '</span></div>';
      }
    }

    // Compact Try-On Action Bar (single item, full set, or Surprise Me!) — zero bulky Barnaby clutter!
    var tryBar = '';
    if (avTrySurprise) {
      tryBar = '<div class="bz-np-trybar">' +
        '<span class="bz-np-trybar-name">' + BZ_ICO.svg('sparkle', 13) + '<span>' + esc(avTrySurprise.cheer || 'Surprise Combo!') + '</span></span>' +
        '<div style="display:flex;gap:5px;align-items:center;">' +
          '<button type="button" class="cs-3d-btn gold" style="min-height:32px;padding:4px 11px;font-size:.74rem;" onclick="ClassroomStore.ui.surpriseTry()">' + BZ_ICO.svg('dice', 13) + '<span>Again!</span></button>' +
          '<button type="button" class="cs-3d-btn ghost" style="min-height:32px;padding:4px 9px;font-size:.74rem;" onclick="ClassroomStore.ui.avResetTry()" aria-label="Clear preview">' + BZ_ICO.svg('x', 13) + '</button>' +
        '</div>' +
      '</div>';
    } else if (trySet) {
      var tsProg = setProgMap[trySet.id] || { owned: 0, total: (trySet.items || []).length, complete: false };
      tryBar = '<div class="bz-np-trybar">' +
        '<span class="bz-np-trybar-name">' + esc(trySet.name) + ' · ' + tsProg.owned + '/' + tsProg.total + '</span>' +
        '<div style="display:flex;gap:5px;align-items:center;">' +
          '<button type="button" class="cs-3d-btn gold" style="min-height:32px;padding:4px 11px;font-size:.74rem;" onclick="ClassroomStore.ui.jumpToSetShelf(\'' + esc(trySet.id) + '\')"><span>Pieces</span>' + BZ_ICO.svg('arrowRight', 13) + '</button>' +
          '<button type="button" class="cs-3d-btn ghost" style="min-height:32px;padding:4px 9px;font-size:.74rem;" onclick="ClassroomStore.ui.avResetTry()" aria-label="Clear preview">' + BZ_ICO.svg('x', 13) + '</button>' +
        '</div>' +
      '</div>';
    } else if (tryX) {
      var p2 = avPrice(tryX), isWorn = wearing[tryX.slot] === tryX.id, actBtn = '', noteLine = '', chT = challengeForItem(tryX.id), chP = chT ? challengeProgress(s.id, chT) : null;
      var tryReq = avReqLevel(tryX);
      if (tryState === 'challenge' && chT) {
        actBtn = '<button type="button" class="cs-3d-btn ok" style="min-height:32px;padding:4px 10px;font-size:.74rem;" onclick="ClassroomStore.ui.shopTier(\'challenges\')">' + BZ_ICO.svg('trophy', 13) + '<span>' + chP.cur + '/' + chP.goal + '</span></button>';
        noteLine = 'Finish "' + chT.name + '" to unlock!';
      } else if (tryState === 'level') {
        actBtn = '<span class="cs-lvl-pill" style="font-size:.72rem;background:rgba(255,255,255,.15);color:#fff;border-color:transparent;">' + BZ_ICO.svg('lock', 12) + '<span>Lv ' + tryReq + '</span></span>';
        noteLine = 'Dream preview · Opens at Level ' + tryReq + '!';
      } else if (tryState === 'shop') {
        if (bal >= p2) {
          actBtn = '<button type="button" class="cs-3d-btn gold" style="min-height:32px;padding:4px 11px;font-size:.74rem;" onclick="ClassroomStore.ui.avBuy(\'' + esc(tryX.id) + '\')">' + coinImg(13) + '<span>Buy · ' + p2 + '</span></button>';
        } else {
          actBtn = '<span class="cs-coin-pill" style="font-size:.74rem;background:rgba(255,255,255,.15);color:#C8FF00;border-color:transparent;">' + coinImg(13) + '<span>' + bal + ' / ' + p2 + '</span></span>';
          noteLine = 'Need ' + (p2 - bal) + ' more Gold!';
        }
      } else {
        actBtn = isWorn
          ? '<button type="button" class="cs-3d-btn ghost" style="min-height:32px;padding:4px 10px;font-size:.74rem;" onclick="ClassroomStore.ui.avWear(\'' + esc(tryX.id) + '\',false,\'' + tryX.slot + '\')"><span>Take Off</span></button>'
          : '<button type="button" class="cs-3d-btn ok" style="min-height:32px;padding:4px 10px;font-size:.74rem;" onclick="ClassroomStore.ui.avWear(\'' + esc(tryX.id) + '\',true,\'' + tryX.slot + '\')"><span>Wear Now</span></button>';
      }
      tryBar = '<div class="bz-np-trybar">' +
        '<span class="bz-np-trybar-name">' + esc(tryX.name) + '</span>' +
        '<div style="display:flex;gap:5px;align-items:center;">' + actBtn +
          '<button type="button" class="cs-3d-btn ghost" style="min-height:32px;padding:4px 9px;font-size:.74rem;" onclick="ClassroomStore.ui.avResetTry()" aria-label="Clear preview">' + BZ_ICO.svg('x', 13) + '</button>' +
        '</div>' +
        (noteLine ? '<div class="bz-np-trybar-note">' + esc(noteLine) + '</div>' : '') +
      '</div>';
    }

    // Sleek Compact Rank Progress Bar right below the Lime Hero
    var rankBarHtml = '<div class="bz-np-rank-bar">' +
      '<div class="bz-np-rank-top">' +
        '<span><b>Lv ' + rInfo.level + '</b> · ' + esc(rInfo.name) + '</span>' +
        '<span>' + (rInfo.next ? ((rInfo.toNext || 0).toLocaleString('en-US') + ' XP to Lv ' + (rInfo.next.level || (rInfo.level + 1))) : 'All Gear Unlocked!') + '</span>' +
      '</div>' +
      '<div class="bz-np-rank-track"><i style="width:' + Math.max(4, Math.min(100, rInfo.pct || 0)) + '%;"></i></div>' +
    '</div>';

    // Nixtio Shot 27184516 Studio-Gray (#EAEAEA) Borderless 3D Product Tile (.bz-item-card.bz-nix-tile)
    function renderItemCard(x, tierObj) {
      var stX = avState(s.id, x.id), price = avPrice(x), isOn = wearing[x.slot] === x.id;
      var reqLvl = avReqLevel(x);
      var chX = challengeForItem(x.id), chPX = chX ? challengeProgress(s.id, chX) : null;
      var isNew = isNewAvItem(x.id) && stX !== 'have';
      var isLockedCard = (stX === 'level' || stX === 'challenge');
      var cardCls = 'bz-item-card' +
        (avTryId === x.id ? ' is-trying sel' : '') +
        (isOn ? ' is-wearing' : '') +
        (isLockedCard ? ' is-locked' : '');

      var newTag = isNew ? '<span class="bz-np-new-tag">NEW</span>' : '';
      var priceBadge = '';
      var actionBtn = '';
      var isLimePill = (price <= 30 || bal >= price);
      var pillToneCls = isLimePill ? ' is-lime' : ' is-orange';
      if (stX === 'have') {
        priceBadge = '<span class="bz-mh-pchip is-owned">' + BZ_ICO.svg(isOn ? 'check' : 'star', 13) + '<span>' + (isOn ? 'Wearing' : 'Owned') + '</span></span>';
        actionBtn = isOn
          ? '<button type="button" class="bz-mh-cta is-wearing" onclick="ClassroomStore.ui.avWear(\'' + esc(x.id) + '\',false,\'' + x.slot + '\')">Take Off</button>'
          : '<button type="button" class="bz-mh-cta is-wear" onclick="ClassroomStore.ui.avWear(\'' + esc(x.id) + '\',true,\'' + x.slot + '\')">Wear</button>';
      } else if (stX === 'challenge' && chX) {
        priceBadge = '<span class="bz-mh-pchip is-locked">' + BZ_ICO.svg('trophy', 13) + '<span>' + chPX.cur + '/' + chPX.goal + '</span></span>';
        actionBtn = '<button type="button" class="bz-mh-cta is-try" onclick="ClassroomStore.ui.previewChallenge(\'' + esc(x.id) + '\')">Try On</button>';
      } else if (stX === 'level') {
        priceBadge = '<button type="button" class="bz-mh-pchip is-price' + pillToneCls + '" onclick="ClassroomStore.ui.previewLocked(\'' + esc(x.id) + '\')" title="Opens at Level ' + reqLvl + ' · Tap to Try On">' + shopCoin3dSvg(17) + '<b>' + price + '</b><em class="bz-mh-lvmini">Lv' + reqLvl + '</em></button>';
        actionBtn = '<button type="button" class="bz-mh-cta is-try" onclick="ClassroomStore.ui.previewLocked(\'' + esc(x.id) + '\')">Try On</button>';
      } else if (bal >= price) {
        priceBadge = '<button type="button" class="bz-mh-pchip is-price is-lime" onclick="ClassroomStore.ui.avBuy(\'' + esc(x.id) + '\')" title="Buy ' + esc(x.name) + ' for ' + price + ' coins">' + shopCoin3dSvg(17) + '<b>' + price + '</b></button>';
        actionBtn = '<button type="button" class="bz-mh-cta is-try" onclick="ClassroomStore.ui.avTry(\'' + esc(x.id) + '\')">Try On</button>';
      } else {
        priceBadge = '<button type="button" class="bz-mh-pchip is-price' + pillToneCls + '" onclick="ClassroomStore.ui.avBuy(\'' + esc(x.id) + '\')" title="' + price + ' coins · Tap to preview">' + shopCoin3dSvg(17) + '<b>' + price + '</b></button>';
        actionBtn = '<button type="button" class="bz-mh-cta is-try" onclick="ClassroomStore.ui.avTry(\'' + esc(x.id) + '\')">Try On</button>';
      }

      var skinRarCls = x.slot === 'skin' ? (' is-skin-card rarity-' + esc(x.rarity || 'rare')) : '';
      var skinRarPill = '';
      var skThumbKey = x.slot === 'skin' ? (s.id + '|' + x.id) : '';
      var skThumbSrc = (skThumbKey && skinThumbCache[skThumbKey] && skinThumbCache[skThumbKey] !== 'pending') ? skinThumbCache[skThumbKey] : x.pic;
      var stageKindCls = x.slot === 'skin' ? ' is-skin-stage' : (x.slot === 'aura' ? ' is-aura-stage' : '');
      var kindTag = (!isCloset && shopAisle === 'all' && (x.slot === 'pet' || x.slot === 'aura'))
        ? '<span class="bz-mh-kind-tag is-' + esc(x.slot) + '">' + (x.slot === 'pet' ? 'PET' : 'AURA') + '</span>'
        : '';
      return '<div class="' + cardCls + ' bz-mh-item' + skinRarCls + '" data-item-id="' + esc(x.id) + '">' +
        newTag + kindTag +
        '<button type="button" class="bz-item-art" onclick="ClassroomStore.ui.' + (stX === 'level' ? 'previewLocked' : (stX === 'challenge' ? 'previewChallenge' : 'avTry')) + '(\'' + esc(x.id) + '\')" title="Try on ' + firstName(s) + '">' +
          '<span class="bz-item-stage' + stageKindCls + '">' + skinRarPill + '<img src="' + esc(x.slot === 'skin' ? skThumbSrc : (avTrimmed[x.pic] || x.pic)) + '"' + (skThumbKey ? ' data-skin-thumb="' + esc(skThumbKey) + '"' : '') + ' alt="' + esc(x.name) + '" loading="lazy"' + (x.slot === 'skin' ? '' : ' onload="ClassroomStore.ui.avTrim(this)"') + ' onerror="this.style.visibility=\'hidden\'"></span>' +
        '</button>' +
        '<div class="bz-mh-item-name" title="' + esc(x.name) + '">' + esc(x.name) + '</div>' +
        '<div class="bz-mh-item-foot">' + priceBadge + actionBtn + '</div>' +
      '</div>';
    }

    var stageInner = av3DMode
      ? '<div id="cs-av-3d-host" style="position:absolute;inset:0;z-index:2;cursor:grab;"></div>' +
        '<div style="position:absolute;top:8px;left:8px;right:8px;z-index:3;display:flex;justify-content:space-between;pointer-events:none;">' +
          '<span style="background:rgba(20,20,20,.88);color:#C8FF00;border-radius:999px;padding:3px 10px;font-size:.68rem;font-weight:900;display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('cube3d', 12) + ' Drag 360°</span>' +
          '<button type="button" onclick="ClassroomStore.ui.avToggle3DCrown()" style="pointer-events:auto;cursor:pointer;background:' + (av3DCrownDemo ? '#FF5A1F' : '#FFFFFF') + ';color:' + (av3DCrownDemo ? '#FFFFFF' : '#141414') + ';border:1.5px solid rgba(20,20,20,.14);border-radius:999px;padding:3px 10px;font-size:.68rem;font-weight:900;display:inline-flex;align-items:center;gap:4px;">' + BZ_ICO.svg('sortHigh', 12) + ' 3D Crown ' + (av3DCrownDemo ? 'ON' : 'OFF') + '</button>' +
        '</div>'
      : '<img id="cs-av-preview" src="' + esc((P.pixarFor && P.pixarFor(s.id)) || P.pictureFor(s.id)) + '" alt="' + firstName(s) + '"><i></i>';

    // Active or previewed Aura & Pet for dramatic full-stage Shop preview
    var activeAuraId = (tryX && tryX.slot === 'aura') ? tryX.id : ((wearing && wearing.aura && wearing.aura !== 'none') ? wearing.aura : '');
    var auraObj = buildAuraStage(activeAuraId);
    var previewPetId = (tryX && tryX.slot === 'pet') ? tryX.id : '';

    // ---- LEFT STICKY FULL-BODY ROYAL PEDESTAL CARD + RIGHT SHOP CATALOG ----
    var effectiveShape = (avShapeMode === 'half') ? 'half' : 'full';
    var leftPedestalHtml = buildLeftPedestalHtml(s, bal, rInfo, ownedItems.length, {
      isCloset: isCloset,
      hasActiveTry: hasActiveTry,
      effectiveShape: effectiveShape,
      shopAuraKind: auraObj.kind,
      shopAuraBack: auraObj.back,
      shopAuraFg: auraObj.fg,
      previewPetId: previewPetId,
      stageInner: stageInner,
      activeSetRibbon: activeSetRibbon,
      tryBar: tryBar,
      stance: st.stance
    });

    clearTimeout(avPrevTimer);
    avPrevTimer = setTimeout(function () { avRefreshPreview(s.id); }, 0);

    // ---- MY CLOSET VIEW ----
    var qNorm = String(shopSearchQ || '').trim().toLowerCase();
    var isPixarCloset = !!(P && P.pixarFor && P.pixarFor(s.id) && !av3DMode);
    if (isCloset) {
      // My clothes: everything this pupil owns, with a free Wear / Take Off button. Clothes being worn come first.
      var wardMap = {}, wardList = [];
      (P.wearableIds ? P.wearableIds(s.id) : []).concat(avOwnedList(s.id) || []).forEach(function (oid) {
        if (!oid || oid === 'none' || wardMap[oid]) return;
        wardMap[oid] = 1;
        var it = P.itemInfo ? P.itemInfo(oid) : null;
        if (!it || it.slot === 'pet' || it.slot === 'aura' || it.slot === 'skin' || avState(s.id, oid) !== 'have') return;
        if (qNorm && String(it.name || '').toLowerCase().indexOf(qNorm) === -1) return;
        wardList.push(it);
      });
      var wardRank = function (it) { return wearing[it.slot] === it.id ? 0 : (it.free ? 2 : 1); };
      wardList.sort(function (x, y) { return wardRank(x) - wardRank(y) || (rarityRank(y.rarity) - rarityRank(x.rarity)) || x.name.localeCompare(y.name); });
      var archiveHtml = ((avSlot || 'all') === 'all' && wardList.length)
        ? '<div class="bz-mh-sec-hd"><span>MY CLOTHES</span><span class="bz-mh-sec-pill">' + wardList.length + ' to wear</span></div>' +
          '<div class="bz-mh-grid">' + wardList.slice(0, avLimit).map(function (gx) { return renderItemCard(gx); }).join('') + '</div>' +
          (wardList.length > avLimit ? '<div style="text-align:center;margin:14px 0 4px;"><button type="button" class="bz-mh-cat on" onclick="ClassroomStore.ui.avMore()">Show ' + Math.min(AV_PAGE, wardList.length - avLimit) + ' more</button></div>' : '')
        : '';
      if (isPixarCloset) {
        var hasCustomCl = !!(P.hasCustomPortrait && P.hasCustomPortrait(s.id));
        var hasBaseCl = !!(P.hasBasePixar && P.hasBasePixar(s.id));
        var usingBaseCl = !!(P.isUsingBasePixar && P.isUsingBasePixar(s.id));
        var hasPendCl = !!(P.hasPendingPixarOrder && P.hasPendingPixarOrder(s.id));
        var activePicCl = P.pixarFor(s.id);
        var baseThumbCl = readLocalPixarThumb('eaa_pixar_base_v1', s.id) || (usingBaseCl ? activePicCl : '');
        var customThumbCl = readLocalPixarThumb('eaa_pixar_custom_v1', s.id) || (!usingBaseCl && hasCustomCl ? activePicCl : '');

        var makeLookTile = function (label, imgSrc, isActive, canClick, clickJs) {
          return '<button type="button" class="px-look-tile' + (isActive ? ' is-active' : '') + '"' + (canClick ? ' onclick="' + clickJs + '"' : ' disabled') + '>' +
            '<span class="px-look-thumb">' + (imgSrc ? '<img src="' + esc(imgSrc) + '" alt="' + esc(label) + '">' : BZ_ICO.svg('sparkle', 22)) + '</span>' +
            '<span class="px-look-meta"><b>' + esc(label) + '</b><em class="' + (isActive ? 'is-on' : '') + '">' + (isActive ? 'Active' : (canClick ? 'Switch' : 'Ready')) + '</em></span>' +
          '</button>';
        };
        var looksTilesHtml = '';
        if (hasCustomCl) {
          looksTilesHtml += makeLookTile('Dressed Look', customThumbCl, !usingBaseCl, usingBaseCl, 'ClassroomStore.ui.togglePixarBase()');
        }
        if (hasBaseCl || !hasCustomCl) {
          looksTilesHtml += makeLookTile('Original Explorer', baseThumbCl || (!hasCustomCl ? activePicCl : ''), hasCustomCl ? usingBaseCl : true, hasCustomCl && !usingBaseCl, 'ClassroomStore.ui.togglePixarBase()');
        }
        var myLooksCard = '<div class="px-closet-looks">' +
          '<div class="px-closet-looks-l">' +
            '<div class="px-closet-looks-hd"><b>My 3D Portraits</b><span>' + (hasCustomCl ? 'Tap a portrait to switch anytime on the Class Board.' : 'Your waving 3D explorer look is live on the Class Board!') + '</span></div>' +
            '<div class="px-look-row">' + looksTilesHtml + '</div>' +
          '</div>' +
          '<div class="px-closet-looks-r">' +
            (hasPendCl ? '<span class="px-look-pend">' + BZ_ICO.svg('clock', 13) + '<span>Order Crafting…</span></span>' : '') +
            '<button type="button" class="bz-mh-cta is-buy px-look-cta" onclick="ClassroomStore.ui.shopAisle(\'custom\')">' + BZ_ICO.svg('palette', 14) + '<span>Order New Look</span></button>' +
          '</div>' +
        '</div>';

        var closetSlotRowPx = '<div class="bz-mh-cats" role="tablist" aria-label="Closet Instant Gear">' +
          AV_SLOTS.map(function (sl) {
            var on = (avSlot || 'all') === sl[0];
            return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="bz-mh-cat' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.avSlot(\'' + sl[0] + '\')">' +
              BZ_ICO.svg(sl[2], 14) + '<span>' + esc(sl[1]) + '</span></button>';
          }).join('') + '</div>';

        var gearSectionHtml = '';
        if (avSlot === 'extras') {
          var CCl = CCo();
          var ownedExtras = [];
          if (CCl && CCl.ofKind) {
            Object.keys(CCl.KINDS || {}).forEach(function (k) {
              var listK = CCl.ofKind(k) || [];
              if (k === 'title') listK = setTitleItems(s.id).concat(listK);
              listK.forEach(function (ex) {
                if (extraOwned(s.id, ex.id) && (!qNorm || String(ex.name || '').toLowerCase().indexOf(qNorm) !== -1)) {
                  ownedExtras.push(ex);
                }
              });
            });
          }
          gearSectionHtml = ownedExtras.length
            ? '<div class="bz-mh-grid">' + ownedExtras.map(function (ex) { return extraCard(s, ex, bal); }).join('') + '</div>'
            : '<div class="bz-mh-empty">No Board Flair owned yet — open <b>Shop → Board Flair</b> to unlock sounds, titles &amp; plates!' + goToShopBtn + '</div>';
        } else {
          var instantOwned = ownedItems.filter(function (x) {
            if (x.slot !== 'pet' && x.slot !== 'aura') return false;
            if (avSlot && avSlot !== 'all' && x.slot !== avSlot) return false;
            if (qNorm && String(x.name || '').toLowerCase().indexOf(qNorm) === -1) return false;
            return true;
          });
          instantOwned.sort(function (a, b) {
            var wa = wearing[a.slot] === a.id ? -1 : 0, wb = wearing[b.slot] === b.id ? -1 : 0;
            if (wa !== wb) return wa - wb;
            return (rarityRank(b.rarity) - rarityRank(a.rarity)) || a.name.localeCompare(b.name);
          });
          gearSectionHtml = instantOwned.length
            ? '<div class="bz-mh-grid">' + instantOwned.slice(0, avLimit).map(function (gx) { return renderItemCard(gx); }).join('') + '</div>' +
              (instantOwned.length > avLimit ? '<div style="text-align:center;margin:14px 0 4px;"><button type="button" class="bz-mh-cat on" onclick="ClassroomStore.ui.avMore()">Show ' + Math.min(AV_PAGE, instantOwned.length - avLimit) + ' more</button></div>' : '')
            : '<div class="bz-mh-empty">No owned ' + (avSlot === 'pet' ? 'pets' : avSlot === 'aura' ? 'auras' : 'pets or auras') + ' yet — visit the Shop to pick your first instant companion!' + goToShopBtn + '</div>';
        }

        return '<div class="bz-mh-split">' + leftPedestalHtml + '<div class="bz-mh-right">' +
          myLooksCard +
          '<div class="bz-mh-sec-hd"><span>ACTIVE INSTANT GEAR</span><span class="bz-mh-sec-pill">Pets · Auras · Flair</span></div>' +
          archiveHtml + closetSlotRowPx + gearSectionHtml +
        '</div></div>';
      }

      // Non-Pixar fallback closet (keeps legacy face/pose/color drawer intact)
      var cShown = ownedItems.filter(function (x) {
        if (avSlot && avSlot !== 'all' && x.slot !== avSlot) return false;
        if (qNorm && String(x.name || '').toLowerCase().indexOf(qNorm) === -1) return false;
        return true;
      });
      cShown.sort(function (a, b) {
        var wa = wearing[a.slot] === a.id ? -1 : 0, wb = wearing[b.slot] === b.id ? -1 : 0;
        if (wa !== wb) return wa - wb;
        return (rarityRank(b.rarity) - rarityRank(a.rarity)) || a.name.localeCompare(b.name);
      });
      var closetSlotRow = '<div class="bz-mh-cats" role="tablist" aria-label="Closet Slots">' +
        AV_SLOTS.filter(function (sl) { return sl[0] !== 'extras'; }).map(function (sl) {
          var on = (avSlot || 'all') === sl[0];
          return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="bz-mh-cat' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.avSlot(\'' + sl[0] + '\')">' +
            BZ_ICO.svg(sl[2], 14) + '<span>' + esc(sl[1]) + '</span></button>';
        }).join('') + '</div>';
      var customizeDrawer = '<details class="bz-mh-look-fold"><summary>Customize Face, Pose, Boy/Girl &amp; Shirt Colour · Wearing (' + wearChips.length + ')</summary>' +
        '<div class="bz-mh-look-body">' + emoRow + idRow + colorTray + wearingHtml + '</div></details>';
      var closetGrid = cShown.length
        ? '<div class="bz-mh-grid">' + cShown.slice(0, avLimit).map(function (gx) { return renderItemCard(gx); }).join('') + '</div>' +
          (cShown.length > avLimit ? '<div style="text-align:center;margin:14px 0 4px;"><button type="button" class="bz-mh-cat on" onclick="ClassroomStore.ui.avMore()">Show ' + Math.min(AV_PAGE, cShown.length - avLimit) + ' more</button></div>' : '')
        : '<div class="bz-mh-empty">No matching gear in your closet yet — try another filter or open Shop!' + goToShopBtn + '</div>';

      return '<div class="bz-mh-split">' + leftPedestalHtml + '<div class="bz-mh-right">' + closetSlotRow + customizeDrawer + archiveHtml + (cShown.length || !archiveHtml ? closetGrid : '') + '</div></div>';
    }

    // ---- SHOP RIGHT CATALOG: Complete Pixar Skins + Pets & Companions + Auras + Board Flair ----
    var catRowHtml = '<div class="bz-mh-cats" role="tablist" aria-label="Shop Categories">' + KID_AISLES.map(function (a) {
      var on = shopAisle === a.id;
      return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="bz-mh-cat' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.shopAisle(\'' + a.id + '\')">' +
        BZ_ICO.svg(a.ico, 14) + '<span>' + esc(a.label) + '</span>' +
      '</button>';
    }).join('') + '</div>';

    // Option D skins shelf removed cleanly — Shop is now B (Instant Pets/Auras/Flair) + C (Pixar Studio Orders)
    var skinsShowcaseHtml = '';

    function renderCustomMixPane() {
      var draft = getCustomDraft(s.id);
      var slotObj = CUSTOM_MIX_SLOTS.filter(function (sl) { return sl.key === customMixSlot; })[0] || CUSTOM_MIX_SLOTS[0];
      var picked = [];
      CUSTOM_MIX_SLOTS.forEach(function (sl) {
        var pid = draft[sl.key];
        if (!pid) return;
        var it = sl.items.filter(function (x) { return x.id === pid; })[0];
        if (it) picked.push({ slot: sl.key, item: it });
      });
      var pickedIds = {};
      picked.forEach(function (p) { pickedIds[p.slot] = p.item.id; });
      var orderPrice = studioOrderPrice(s.id, pickedIds);
      var myOrders = (P && P.getPixarOrders) ? P.getPixarOrders().filter(function (o) { return o && o.studentId === s.id; }) : [];
      var myPending = myOrders.filter(function (o) { return o.status === 'pending'; })[0] || null;

      var pendPill = myPending
        ? '<div class="px-ord-pill-line">' + BZ_ICO.svg('clock', 13) + '<span>Studio crafting your look (' + Object.keys(myPending.items || {}).length + ' pieces) — ready for class reveal!</span></div>'
        : '';

      var trayChips = picked.length
        ? picked.map(function (p) {
            return '<span class="px-mix-chip">' +
              '<img src="' + esc(avTrimmed[p.item.pic] || p.item.pic) + '" alt="" onload="ClassroomStore.ui.avTrim(this)">' +
              '<span>' + esc(p.item.name) + '</span>' +
              '<button type="button" onclick="ClassroomStore.ui.mixPick(\'' + p.slot + '\',\'\')" aria-label="Remove">×</button>' +
            '</span>';
          }).join('')
        : '<span class="px-mix-empty-hint">Pick any half-body items below to build your look.</span>';

      var subTabs = '<div class="bz-mh-cats px-mix-tabs">' + CUSTOM_MIX_SLOTS.map(function (sl) {
        var on = sl.key === slotObj.key;
        var hasPick = !!draft[sl.key];
        return '<button type="button" class="bz-mh-cat' + (on ? ' on' : '') + '" onclick="ClassroomStore.ui.mixSlot(\'' + sl.key + '\')">' +
          BZ_ICO.svg(sl.ico || 'star', 13) + '<span>' + esc(sl.label) + (hasPick ? ' ✓' : '') + '</span></button>';
      }).join('') + '</div>';

      var gridHtml = '<div class="bz-mh-grid">' + slotObj.items.map(function (it) {
        var isSel = draft[slotObj.key] === it.id;
        var isOwnedPx = (avState(s.id, it.id) === 'have') || (wearing && wearing[slotObj.key] === it.id);
        var badgeHtml = isSel
          ? '<span class="bz-mh-pchip is-owned">' + BZ_ICO.svg('check', 12) + '<span>Picked</span></span>'
          : (isOwnedPx ? '<span class="bz-mh-pchip is-owned">' + BZ_ICO.svg('star', 12) + '<span>Owned</span></span>' : '<span class="bz-mh-pchip is-lime">3D Look</span>');
        return '<div class="bz-item-card bz-mh-item' + (isSel ? ' is-wearing sel' : '') + '">' +
          '<button type="button" class="bz-item-art" onclick="ClassroomStore.ui.mixPick(\'' + slotObj.key + '\',\'' + esc(isSel ? '' : it.id) + '\')">' +
            '<span class="bz-item-stage"><img src="' + esc(avTrimmed[it.pic] || it.pic) + '" alt="' + esc(it.name) + '" loading="lazy" onload="ClassroomStore.ui.avTrim(this)"></span>' +
          '</button>' +
          '<div class="bz-mh-item-name">' + esc(it.name) + '</div>' +
          '<div class="bz-mh-item-foot">' +
            badgeHtml +
            '<button type="button" class="bz-mh-cta ' + (isSel ? 'is-wearing' : 'is-wear') + '" onclick="ClassroomStore.ui.mixPick(\'' + slotObj.key + '\',\'' + esc(isSel ? '' : it.id) + '\')">' + (isSel ? 'Remove' : 'Pick') + '</button>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';

      return '<div class="px-mix-wrap">' +
        '<div class="px-mix-tray">' +
          '<div class="px-mix-tray-hd">' +
            '<div><h3>Avatar Studio</h3><p>Mix hats, outfits, wings &amp; props — we craft 1 seamless portrait! Free when you own every piece.</p></div>' +
            '<button type="button" class="px-mix-submit" ' + (picked.length ? '' : 'disabled') + ' onclick="ClassroomStore.ui.mixSubmit()">' +
              'Order Look (' + picked.length + ')' + (orderPrice > 0 ? (' · ' + orderPrice + ' Coins') : ' · Free') +
            '</button>' +
          '</div>' +
          pendPill +
          '<div class="px-mix-row2">' +
            '<div class="px-mix-chips">' + trayChips + '</div>' +
            '<div class="px-mix-note-row">' +
              '<input type="text" id="px-mix-note" value="' + esc(draft.note || '') + '" placeholder="Wish note (e.g. blue cape, big smile…)" oninput="ClassroomStore.ui.mixNote(this.value)">' +
              (picked.length ? '<button type="button" class="bz-mh-cta is-try" onclick="ClassroomStore.ui.mixClear()">Clear</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        subTabs + gridHtml +
      '</div>';
    }

    var rightBody = '';
    if (shopAisle === 'custom' || shopAisle === 'skins') {
      rightBody = catRowHtml + renderCustomMixPane();
    } else if (shopAisle === 'flair') {
      rightBody = catRowHtml + renderExtrasPane(s, bal);
    } else {
      var allowedSlots = AISLE_SLOTS[shopAisle] || null;
      var filteredPool = shopPool.filter(function (x) {
        if (x.slot === 'skin') return false;
        if (allowedSlots && allowedSlots.indexOf(x.slot) === -1) return false;
        if (qNorm && String(x.name || '').toLowerCase().indexOf(qNorm) === -1 && String(x.slot || '').toLowerCase().indexOf(qNorm) === -1) return false;
        return true;
      });
      filteredPool.sort(function (a, b) {
        var la = tierOfItem(a).level, lb = tierOfItem(b).level;
        if (la !== lb) return la - lb;
        var sta = avState(s.id, a.id), stb = avState(s.id, b.id);
        var oa = sta === 'have' ? 2 : (sta === 'challenge' ? 1 : 0);
        var ob = stb === 'have' ? 2 : (stb === 'challenge' ? 1 : 0);
        if (oa !== ob) return oa - ob;
        return a.name.localeCompare(b.name);
      });
      var capFlat = (shelfExpanded[0] || qNorm) ? filteredPool.length : 12;
      var shownFlat = filteredPool.slice(0, capFlat);
      var remFlat = Math.max(0, filteredPool.length - shownFlat.length);
      var secLabel = qNorm ? ('SEARCH · "' + shopSearchQ.trim().toUpperCase() + '"') : (shopAisle === 'all' ? 'PETS & MAGICAL AURAS' : (KID_AISLES.filter(function (k) { return k.id === shopAisle; })[0] || { label: 'GEAR' }).label.toUpperCase());
      var studioQuickBanner = (shopAisle === 'all' && !qNorm)
        ? '<div class="px-shop-banner">' +
            '<div class="px-shop-banner-l"><span class="px-shop-banner-ic">' + BZ_ICO.svg('palette', 18) + '</span><span>Want a new hat, outfit, wings or prop? Order a seamless custom look in Avatar Studio!</span></div>' +
            '<button type="button" class="px-shop-banner-btn" onclick="ClassroomStore.ui.shopAisle(\'custom\')"><span>Open Avatar Studio</span>' + BZ_ICO.svg('arrowRight', 14) + '</button>' +
          '</div>'
        : '';
      rightBody = catRowHtml + studioQuickBanner + skinsShowcaseHtml +
        '<div class="bz-mh-sec-hd"><span>' + esc(secLabel) + '</span><span class="bz-mh-sec-pill">Open! · ' + filteredPool.length + ' items</span></div>' +
        (shownFlat.length
          ? '<div class="bz-mh-grid">' + shownFlat.map(function (gx) { return renderItemCard(gx); }).join('') + '</div>' +
            (remFlat ? '<div style="text-align:center;margin-top:16px;"><button type="button" class="bz-mh-cat" onclick="ClassroomStore.ui.expandShelf(0)">Show ' + remFlat + ' more items</button></div>' : '')
          : '<div class="bz-mh-empty">No items match "' + esc(shopSearchQ) + '" yet.</div>');
    }

    return '<div class="bz-mh-split">' +
      leftPedestalHtml +
      '<div class="bz-mh-right">' + rightBody + '</div>' +
    '</div>';
  }

  var latestRosterStudents = [];
  var latestIsStudentRole = false;
  var latestTeacherBadgeN = 0;

  function buildLeftPedestalHtml(s, bal, rInfo, ownedCount, opts) {
    opts = opts || {};
    var P = PA(), PR = root.PupilRanks;
    var pLvl = rInfo ? rInfo.level : ((PR && PR.levelOf) ? PR.levelOf(s.id) : levelOf(s.id));
    var rName = (rInfo && rInfo.name) ? rInfo.name : rankNameForLevel(pLvl);
    var pXp = (rInfo && typeof rInfo.xp === 'number') ? rInfo.xp : xpOfStudent(s.id);
    var pGems = gemsOfStudent(s.id, pXp, pLvl);
    var stCur = (P && P.styleOf) ? P.styleOf(s.id) : { stance: 'stand' };
    var poseName = String(opts.stance || (stCur && stCur.stance) || 'stand');
    var poseLabel = poseName.charAt(0).toUpperCase() + poseName.slice(1);
    var effShape = opts.effectiveShape || ((avShapeMode === 'half') ? 'half' : 'full');
    var wCur = {};
    try { wCur = (P && P.wearingOf) ? P.wearingOf(s.id) : {}; } catch (eW0) {}
    var wornPetId = (wCur && wCur.pet && wCur.pet !== 'none') ? String(wCur.pet) : '';
    var isPetPreview = !!(opts.previewPetId && String(opts.previewPetId) !== wornPetId);
    var isPaintedPet = !!(P && P.petPainted && P.petPainted(s.id));
    var showPaintedPet = isPaintedPet && !isPetPreview;
    var pxPic = (P && P.pixarFor) ? P.pixarFor(s.id, isPetPreview ? { skipPetPainted: true } : null) : '';
    if (isPetPreview && !pxPic && isPaintedPet) {   // the picture without the old pet is still on its way: keep this one, no second pet
      pxPic = P.pixarFor(s.id); showPaintedPet = true;
      if (P.ensurePetFree && !petFreeAsked[s.id]) { petFreeAsked[s.id] = 1; P.ensurePetFree(s.id).then(function (ok) { if (ok) { studioModeHold = true; rerender(); } }); }
    }
    var isPixarSpot = !!pxPic && !av3DMode;
    var hasCustomPx = !!(P && P.hasCustomPortrait && P.hasCustomPortrait(s.id));
    var usingBasePx = !!(P && P.isUsingBasePixar && P.isUsingBasePixar(s.id));
    var hasPendingPx = !!(P && P.hasPendingPixarOrder && P.hasPendingPixarOrder(s.id));
    var avPic = pxPic || ((P && P.pictureFor) ? P.pictureFor(s.id) : 'assets/avatars/head_demo.webp');
    var spotPetSrc = '';
    try {
      var petIdSpot = opts.previewPetId || wornPetId;
      if (petIdSpot && !showPaintedPet) {
        var petInfoSpot = (P && P.itemInfo) ? P.itemInfo(petIdSpot) : null;
        if (petInfoSpot && petInfoSpot.pic) {
          spotPetSrc = petInfoSpot.pic;
        } else {
          var mpObj = (root.MonsterPets && root.MonsterPets.byId) ? root.MonsterPets.byId(petIdSpot) : null;
          spotPetSrc = (mpObj && ((mpObj.poses && mpObj.poses.idle) || mpObj.imageSrc)) || (String(petIdSpot).indexOf('pet-') === 0 ? 'assets/monsters/pets/' + petIdSpot + '.png' : '');
        }
      }
    } catch (ePetS) {}
    var petOverlayHtml = (spotPetSrc && isPixarSpot && !showPaintedPet)
      ? '<span class="bz-mh-spot-pet' + (isPetPreview ? ' is-preview' : '') + '"><img src="' + esc(spotPetSrc) + '" alt="" onerror="this.parentNode.style.display=\'none\'">' + (isPetPreview ? '<em>PREVIEW</em>' : '') + '</span>'
      : '';
    var waitPx = !!((root.innerWidth || 1000) >= 600 && isPixarSpot && !usingBasePx && P && P.notPaintedYet && P.notPaintedYet(s.id).length);
    var pendingRibbonHtml = (isPixarSpot && !hasPendingPx && waitPx)
      ? '<div class="bz-mh-spot-pending">' + BZ_ICO.svg('clock', 12) + '<span>New picture soon</span></div>'
      : (isPixarSpot && hasPendingPx)
      ? '<div class="bz-mh-spot-pending">' + BZ_ICO.svg('clock', 12) + '<span>Studio Ordered</span></div>'
      : '';
    var stageHtml = opts.stageInner
      ? ('<div class="bz-mh-avwrap is-shape-' + (isPixarSpot ? 'half is-pixar-spot' : effShape) + (showPaintedPet ? ' is-pet-painted' : '') + (opts.shopAuraKind ? (' has-aura aura-k-' + esc(opts.shopAuraKind)) : '') + (bzPopActive ? ' is-popping' : '') + '">' +
          (opts.shopAuraBack || '') + opts.stageInner +
          petOverlayHtml +
          (opts.shopAuraFg || '') +
          '<div id="bz-burst" class="bz-burst' + (bzBurstActive ? ' is-active' : '') + '" aria-hidden="true">' + burstSparksHtml() + '</div>' +
        '</div>')
      : ('<div class="bz-mh-avwrap is-shape-' + (isPixarSpot ? 'half is-pixar-spot' : effShape) + (showPaintedPet ? ' is-pet-painted' : '') + (opts.shopAuraKind ? (' has-aura aura-k-' + esc(opts.shopAuraKind)) : '') + '">' +
          (opts.shopAuraBack || '') +
          '<img id="cs-av-preview"' + (showPaintedPet ? ' class="is-pet-painted"' : '') + ' src="' + esc(avPic) + '" alt="' + esc(firstName(s)) + '">' +
          petOverlayHtml +
          (opts.shopAuraFg || '') +
        '</div>');

    var rawUpper = String(firstName(s) || 'Explorer').trim().toUpperCase();
    var parts = rawUpper.split(/\s+/);
    var nameHtml = parts.length >= 2
      ? '<span class="bz-mh-name-l1">' + esc(parts[0]) + '</span>' +
        '<span class="bz-mh-name-l2"><span class="bz-mh-name-num">' + esc(parts.slice(1).join(' ')) + '</span>' + shopGoldMedalSvg(38) + '</span>'
      : '<span class="bz-mh-name-l2"><span class="bz-mh-name-num">' + esc(rawUpper) + '</span>' + shopGoldMedalSvg(38) + '</span>';

    var capsuleHtml = '<div class="bz-mh-stat-capsule" role="group" aria-label="Hero Stats">' +
      '<div class="bz-mh-cap-cell" title="Total Experience">' + shopTrophy3dSvg(21) + '<b>' + pXp.toLocaleString('en-US') + ' XP</b></div>' +
      '<span class="bz-mh-cap-div" aria-hidden="true"></span>' +
      '<div class="bz-mh-cap-cell" title="Shop Coins">' + shopCoin3dSvg(20) + '<b>' + bal.toLocaleString('en-US') + '</b></div>' +
      '<span class="bz-mh-cap-div" aria-hidden="true"></span>' +
      '<div class="bz-mh-cap-cell" title="Adventure Gems">' + shopGem3dSvg(20) + '<b>' + pGems.toLocaleString('en-US') + '</b></div>' +
      '<span class="bz-mh-cap-div" aria-hidden="true"></span>' +
      '<div class="bz-mh-cap-cell" title="Owned Gear">' + shopStar3dSvg(20) + '<b>' + ownedCount + '</b></div>' +
    '</div>';

    var controlsHtml = isPixarSpot
      ? '<div class="bz-mh-ped-actions">' +
          '<div class="bz-mh-ped-mini">' +
            (hasCustomPx
              ? '<button type="button" class="bz-mh-ctrl-pill is-accent" onclick="ClassroomStore.ui.togglePixarBase()" title="Switch between Dressed and Original 3D Portrait">' + BZ_ICO.svg('sparkle', 13) + '<span>' + (usingBasePx ? 'Dressed' : 'Original') + '</span></button>'
              : '') +
            '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.shopAisle(\'custom\')" title="Order a custom 3D outfit">' + BZ_ICO.svg('palette', 13) + '<span>Avatar Studio</span></button>' +
          '</div>' +
        '</div>'
      : '<div class="bz-mh-ped-actions">' +
          '<div class="bz-mh-ped-mini">' +
            '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.avCyclePose()" title="Cycle Poses (Stand, Wave, Cheer)">' + BZ_ICO.svg('wave', 14) + '<span>' + esc(poseLabel) + '</span></button>' +
            '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.avSetShape(\'' + (effShape === 'half' ? 'full' : 'half') + '\')" title="Switch Half Body / Full Body">' + BZ_ICO.svg('stand', 14) + '<span>' + (effShape === 'half' ? 'Full Body' : 'Half Body') + '</span></button>' +
            '<button type="button" class="bz-mh-ctrl-pill is-accent" onclick="ClassroomStore.ui.' + (opts.isCloset ? 'avSurprise' : 'surpriseTry') + '()" title="Try a Random Outfit Combo">' + BZ_ICO.svg('dice', 14) + '<span>Surprise</span></button>' +
          '</div>' +
          (opts.stageInner
            ? '<button type="button" class="bz-mh-360btn' + (av3DMode ? ' on' : '') + '" onclick="ClassroomStore.ui.avToggle3D()">' + BZ_ICO.svg('cube3d', 15) + '<span>' + (av3DMode ? 'Back to 2D Avatar Studio' : '360° 3D View · Spin Hero') + '</span></button>'
            : '') +
        '</div>';

    return '<aside class="bz-mh-left">' +
      '<div class="bz-mh-pedcard' + (isPixarSpot ? ' is-pixar-spotlight' : '') + (opts.shopAuraKind ? (' has-aura aura-k-' + esc(opts.shopAuraKind)) : '') + '">' +
        shopSparklesBackdropSvg() +
        '<div class="bz-mh-ped-beam" aria-hidden="true"></div>' +
        '<div class="bz-mh-hero-grid">' +
          '<div class="bz-mh-ped-head">' +
            '<div class="bz-mh-ped-name">' + nameHtml + '</div>' +
            '<div class="bz-mh-ped-rank">Level ' + pLvl + ' &bull; ' + esc(rName) + '</div>' +
            (isPixarSpot
              ? '<div class="bz-mh-mob-quick">' +
                  (hasCustomPx ? '<button type="button" class="bz-mh-ctrl-pill is-accent" onclick="ClassroomStore.ui.togglePixarBase()">' + (usingBasePx ? 'Dressed' : 'Original') + '</button>' : '') +
                  '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.shopAisle(\'custom\')">Studio</button>' +
                '</div>'
              : '<div class="bz-mh-mob-quick">' +
                  '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.avCyclePose()" title="Cycle Poses (Stand, Wave, Cheer)">' + BZ_ICO.svg('wave', 13) + '<span>' + esc(poseLabel) + '</span></button>' +
                  '<button type="button" class="bz-mh-ctrl-pill" onclick="ClassroomStore.ui.avSetShape(\'' + (effShape === 'half' ? 'full' : 'half') + '\')" title="Switch Full / Half Body">' + (effShape === 'half' ? 'Full' : 'Half') + '</button>' +
                  '<button type="button" class="bz-mh-ctrl-pill is-accent" onclick="ClassroomStore.ui.' + (opts.isCloset ? 'avSurprise' : 'surpriseTry') + '()" title="Surprise Outfit">' + BZ_ICO.svg('dice', 13) + '</button>' +
                '</div>') +
          '</div>' +
          '<div class="bz-mh-ped-stage">' +
            pendingRibbonHtml +
            (opts.activeSetRibbon || '') +
            stageHtml +
            (isPixarSpot
              ? '<div class="bz-mh-spot-rim" aria-hidden="true"></div>'
              : '<div class="bz-mh-pedestal" aria-hidden="true"><span class="bz-mh-ped-rim"></span><span class="bz-mh-ped-top"><span class="bz-mh-ped-shadow"></span></span></div>') +
          '</div>' +
        '</div>' +
        capsuleHtml +
        (opts.tryBar || '') +
        controlsHtml +
      '</div>' +
    '</aside>';
  }

  function prizesModeHtml(s, bal) {
    var d = data(), cfg = d.config, PR = root.PupilRanks, P = PA();
    var mine = store.getMysteryBoxes ? store.getMysteryBoxes(s.id, false) : [];
    var curPity = Math.min(2, Math.max(0, Number((d.boxPity && d.boxPity[s.id]) || 0)));
    var pityPct = curPity >= 2 ? 100 : Math.round((curPity / 2) * 68) + 8;
    var rInfo = (PR && PR.rankOf) ? PR.rankOf(s.id) : null;
    var ownedN = (P && P.storeItemIds) ? avItems(s.id).filter(function (x) { return avState(s.id, x.id) === 'have'; }).length : 0;
    var wPr = (P && P.wearingOf) ? P.wearingOf(s.id) : {};
    var auraPr = buildAuraStage((wPr && wPr.aura && wPr.aura !== 'none') ? wPr.aura : '');
    var leftCard = buildLeftPedestalHtml(s, bal, rInfo, ownedN, { shopAuraKind: auraPr.kind, shopAuraBack: auraPr.back, shopAuraFg: auraPr.fg });
    var out = '<div class="bz-mh-pity-banner">' +
      '<div class="bz-mh-pity-top">' +
        '<div><b>' + BZ_ICO.svg('star', 15) + ' 3-Box Rare Gear Guarantee</b><span>' + (curPity >= 2 ? 'Next chest is 100% GUARANTEED to drop rare 3D gear!' : ('Lucky meter: ' + curPity + '/2 chests · ' + boxesLeftThisWeek(s.id) + ' weekly shop chest left')) + '</span></div>' +
        '<span class="bz-mh-sec-pill">' + (curPity >= 2 ? 'READY!' : ('Lucky meter ' + curPity + ' / 2')) + '</span>' +
      '</div>' +
      '<div class="bz-mh-pity-track"><i style="width:' + pityPct + '%;"></i></div>' +
    '</div>';

    if (mine.length) {
      out += '<div class="bz-mb-unopened">' +
        '<div><b>' + BZ_ICO.svg('box', 15) + ' Unopened Mystery Boxes (' + mine.length + ')</b><span>Tap a chest to open your surprise right now!</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + mine.map(function (b) {
          var bi = BOX_INFO[b.boxTier] || BOX_INFO.WOODEN;
          return '<button type="button" class="bz-mh-pchip is-price is-orange" onclick="ClassroomStore.ui.openBox(\'' + esc(b.id) + '\')">' + BZ_ICO.svg('sparkle', 13) + '<span>Open ' + esc(bi.name) + '</span></button>';
        }).join('') + '</div></div>';
    }

    if (!isOff('tabs', 'boxes')) {
      var visibleTiers = TIERS.filter(function (t) { return !isOff('boxes', t); }), boxLeft = boxesLeftThisWeek(s.id);
      var TIER_CLS = { BRONZE: 'tier-bronze', WOODEN: 'tier-silver', GILDED: 'tier-gold', CELESTIAL: 'tier-diamond' };
      var TIER_TITLE = { BRONZE: 'Bronze Box', WOODEN: 'Silver Box', GILDED: 'Gold Box', CELESTIAL: 'Diamond Box' };
      if (visibleTiers.length) {
        out += '<div class="bz-mh-boxes-grid">' + visibleTiers.map(function (t) {
          var price = cfg.boxPrices[t], can = bal >= price && boxLeft > 0, bi = BOX_INFO[t];
          var tName = TIER_TITLE[t] || bi.name;
          var pillCls = (price <= 25 || can) ? 'is-lime' : 'is-orange';
          return '<div class="bz-mh-box ' + (TIER_CLS[t] || 'tier-bronze') + '">' +
            '<div class="bz-mh-box-art">' + boxImg(t, false, 146) + '</div>' +
            '<div class="bz-mh-box-name">' + esc(tName) + '</div>' +
            '<div class="bz-mh-box-blurb">' + esc(bi.blurb) + '</div>' +
            '<div class="bz-mh-box-foot">' +
              '<button type="button" class="bz-mh-pchip is-price ' + pillCls + '" onclick="ClassroomStore.ui.buyBox(\'' + t + '\')">' + shopCoin3dSvg(17) + '<b>' + price + '</b></button>' +
              '<button type="button" class="bz-mh-cta ' + (can ? 'is-buy' : 'is-try') + '" onclick="ClassroomStore.ui.buyBox(\'' + t + '\')">' + (!boxLeft ? 'Monday' : ('Buy Chest')) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
      }
    }

    return '<div class="bz-mh-split">' + leftCard + '<div class="bz-mh-right">' + out + '</div></div>';
  }

  function passesModeHtml(s, bal, cls) {
    var d = data(), cfg = d.config, PR = root.PupilRanks, P = PA();
    var activePrivs = (cfg.privileges || []).filter(function (p) { return p.active && !p.boxOnly; });
    var rInfo = (PR && PR.rankOf) ? PR.rankOf(s.id) : null;
    var ownedN = (P && P.storeItemIds) ? avItems(s.id).filter(function (x) { return avState(s.id, x.id) === 'have'; }).length : 0;
    var wPa = (P && P.wearingOf) ? P.wearingOf(s.id) : {};
    var auraPa = buildAuraStage((wPa && wPa.aura && wPa.aura !== 'none') ? wPa.aura : '');
    var leftCard = buildLeftPedestalHtml(s, bal, rInfo, ownedN, { shopAuraKind: auraPa.kind, shopAuraBack: auraPa.back, shopAuraFg: auraPa.fg });

    var cardsHtml = activePrivs.map(function (p) {
      var used = usedThisWeek(s.id, p.id), realCapHit = isRealPrizePriv(p) && realPrizesUsedThisWeek(s.id) >= REAL_PRIZES_PER_WEEK;
      var left = realCapHit ? 0 : (p.weeklyLimit ? Math.max(0, p.weeklyLimit - used) : 99), can = bal >= p.price && left > 0;
      var visual = p.image
        ? '<span class="bz-item-stage"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" style="border-radius:16px;"></span>'
        : '<span class="bz-item-stage"><span style="font-size:3.5rem;">' + esc(p.icon || '🎟️') + '</span></span>';
      var leftTxt = realCapHit ? 'Limit reached' : (p.weeklyLimit ? (left + ' left') : 'Open');
      var pillCls = (p.price <= 30 || can) ? 'is-lime' : 'is-orange';
      return '<div class="bz-mh-item">' +
        '<div class="bz-nx-pass-chip">' + esc(leftTxt) + '</div>' +
        '<div class="bz-item-art" style="cursor:default;">' + visual + '</div>' +
        '<div class="bz-mh-item-name" title="' + esc(p.name) + '">' + esc(p.name) + '</div>' +
        '<div class="bz-mh-item-foot">' +
          '<button type="button" class="bz-mh-pchip is-price ' + pillCls + '" onclick="ClassroomStore.ui.request(\'' + esc(p.id) + '\')">' + shopCoin3dSvg(17) + '<b>' + p.price + '</b></button>' +
          '<button type="button" class="bz-mh-cta ' + (can ? 'is-buy' : 'is-try') + '" onclick="ClassroomStore.ui.request(\'' + esc(p.id) + '\')">' + BZ_ICO.svg('check', 13) + '<span>Ask</span></button>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="bz-mh-split">' + leftCard + '<div class="bz-mh-right">' +
      '<div class="bz-mh-sec-hd"><span>CLASS PASSES &amp; REAL PRIZES</span><span class="bz-mh-sec-pill">' + esc((cls && cls.name) || 'Class') + '</span></div>' +
      '<div class="bz-mh-grid">' + cardsHtml + '</div>' +
    '</div></div>';
  }

  root.renderBoxTierCardsHtml = function () {
    var cfg = data().config;
    function pct(t, k) { var f = BOX_ODDS[t].filter(function (r) { return r[0] === k; })[0]; return f ? f[1] : 0; }
    return '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:14px; margin-bottom:24px;">' + TIERS.map(function (t) {
      var i = BOX_INFO[t], rar = BOX_RARITY[t].map(function (r) { return r[1] + '% ' + r[0]; }).join(' / ');
      return '<div style="background:#FFFFFF; border:2px solid ' + i.color + '; border-bottom:5px solid ' + i.color + '; border-radius:16px; padding:16px; display:flex; flex-direction:column; justify-content:space-between; color:#3B2A1A;">' +
        '<div><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2.2rem;">' + i.icon + '</span><span class="box-tier-pill ' + i.pill + '">' + i.name.toUpperCase() + '</span></div>' +
        '<div style="font-weight:900; font-size:1rem; color:' + (BOX_INK[t] || '#3B2A1A') + '; margin-bottom:4px;">' + i.title + '</div>' +
        '<p style="font-size:0.78rem; color:#7A6248; margin:0 0 10px 0; line-height:1.35;">' + i.blurb + '</p>' +
        '<div style="background:#FAF6EE; border:1px solid #E4D6BA; border-radius:10px; padding:8px; font-size:0.74rem; margin-bottom:10px; color:#3B2A1A; line-height:1.55;">' +
        '👕 Avatar item <b>' + pct(t, 'item') + '%</b> (' + rar + ')<br>✨ Sound / title / animal / plate <b>' + pct(t, 'extra') + '%</b><br>🎟️ Free class reward <b>' + pct(t, 'voucher') + '%</b><br>🪙 Coins <b>' + pct(t, 'coins') + '%</b> (' + boxCoins(t)[0] + ' to ' + boxCoins(t)[1] + ')<br>💎 Jackpot <b>' + pct(t, 'jackpot') + '%</b><br>Price in the shop: <b>' + cfg.boxPrices[t] + ' coins</b></div></div>' +
        '<div style="display:flex; gap:6px;"><button type="button" class="btn-3d btn-3d-secondary" onclick="window.handleGrantClassMysteryBox(\'' + t + '\')" style="flex:1; font-size:0.74rem; padding:6px 8px;">+ Class Grant</button>' +
        '<button type="button" class="btn-3d btn-3d-primary" onclick="window.handleTestTierUnboxing(\'' + t + '\')" style="font-size:0.74rem; padding:6px 10px;">🎁 Demo Open</button></div></div>';
    }).join('') + '</div>';
  };

  // ---------------------------------------------------------------- UI actions
  var studioModeHold = false;
  var teacherGroup = 'approvals', teacherTab = 'prices', histPupil = 'all', histKind = 'buys';

  function activeStudentId() {
    var role = store.getRole ? store.getRole() : 'teacher';
    if (role !== 'student') return shopStudentId || null;
    var s = store.getActiveStudent ? store.getActiveStudent() : null;
    return s ? s.id : null;
  }
  function showInlineDialog(opts) {
    var doc = root.document;
    if (!doc || !doc.body) { if (opts.onConfirm && !opts.fields) opts.onConfirm(); return; }
    var old = doc.querySelector('.cs-inline-ovl'); if (old) old.remove();
    var o = doc.createElement('div');
    o.className = 'cs-who-ovl cs-inline-ovl';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    if (opts.title) o.setAttribute('aria-label', String(opts.title));
    var fields = Array.isArray(opts.fields) ? opts.fields : [];
    var fieldsHtml = fields.map(function (f, idx) {
      return '<label style="display:block;text-align:left;margin-top:10px;font-size:.8rem;font-weight:800;color:#7A6248;">' + esc(f.label || '') +
        '<input type="' + esc(f.type || 'text') + '" class="cs-dark-inp cs-dlg-inp" data-idx="' + idx + '" value="' + esc(f.value == null ? '' : f.value) + '" placeholder="' + esc(f.placeholder || '') + '" style="width:100%;margin-top:4px;box-sizing:border-box;">' +
      '</label>';
    }).join('');
    o.innerHTML = '<div class="cs-who-card" style="border-color:#C99A3B;background:#FAF6EE;padding:20px 22px;">' +
      '<div class="cs-who-name" style="font-size:1.3rem;">' + esc(opts.title || 'Confirm') + '</div>' +
      (opts.message ? '<div class="cs-who-note" style="font-size:.9rem;margin-top:6px;">' + esc(opts.message) + '</div>' : '') +
      fieldsHtml +
      '<div class="cs-who-btns">' +
        '<button type="button" class="cs-who-no">Cancel</button>' +
        '<button type="button" class="cs-who-yes" style="' + (opts.isDanger ? 'background:#ff5fa2;' : 'background:#1F8A8A;') + '">' + esc(opts.confirmText || 'OK') + '</button>' +
      '</div></div>';
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() { doc.removeEventListener('keydown', onKey); o.remove(); }
    doc.addEventListener('keydown', onKey);
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    o.querySelector('.cs-who-no').onclick = close;
    o.querySelector('.cs-who-yes').onclick = function () {
      var vals = Array.prototype.slice.call(o.querySelectorAll('.cs-dlg-inp')).map(function (inp) { return inp.value; });
      close();
      if (opts.onConfirm) opts.onConfirm(vals);
    };
    doc.body.appendChild(o);
    var firstInp = o.querySelector('.cs-dlg-inp') || o.querySelector('.cs-who-yes');
    if (firstInp && firstInp.focus) setTimeout(function () { firstInp.focus(); }, 10);
  }
  function confirm(title, message, confirmText, fn) {
    if (root.confirmAction) root.confirmAction({ title: title, message: message, confirmText: confirmText, isDanger: false, onConfirm: fn });
    else showInlineDialog({ title: title, message: message, confirmText: confirmText || 'Confirm', onConfirm: fn });
  }
  /* 24 Nov 2026: before coins are spent, show WHO is buying (picture + name) so nobody spends a classmate's coins by mistake. */
  /* 24 Nov 2026: marks on the pupil strip. 🛒 = never bought or asked for anything. 💛 = no XP in the last 7 days.
     The 💛 mark starts hidden while Class Mode is on (the class can see the board); the teacher shows it with one tap. */
  var markNew = true, markHelp = null;
  function markHelpOn() { return markHelp === null ? !inClassMode() : markHelp; }
  function neverShopped(sid) {
    var d = data();
    return !d.purchases.some(function (p) { return p.studentId === sid && p.status === 'done'; }) && !d.requests.some(function (r) { return r.studentId === sid && !/^FREE:/.test(String(r.name || '')); });
  }
  function lastXpAt(sid) {
    var t = 0;
    function look(x) { if (!x || x.status === 'voided' || !(Number(x.amount) > 0)) return; var v = new Date(x.timestamp || x.date || 0).getTime(); if (v > t) t = v; }
    try { var st = store.getStudent ? store.getStudent(sid) : null; if (st && Array.isArray(st.xpHistory)) st.xpHistory.forEach(look); } catch (e) { /* ignore */ }
    try { (store.state.xpTransactions || []).forEach(function (x) { if (x.studentId === sid) look(x); }); } catch (e) { /* ignore */ }
    return t;
  }
  function quietThisWeek(sid) { return Date.now() - lastXpAt(sid) > 7 * 86400000; }
  function shopConfirm(sid, title, price, confirmText, fn, note) {
    var doc = root.document; if (!doc || !doc.body) { confirm(title, 'It costs ' + price + ' coins.', confirmText, fn); return; }
    var P = PA(), pic = '';
    try { pic = P && P.pictureFor ? P.pictureFor(sid) : ''; } catch (e) { pic = ''; }
    var name = studentName(sid), first = esc(/^Pupil \d+$/.test(name) ? name : (String(name).split(' ')[0] || 'Pupil')), bal = balance(sid), after = bal - (Number(price) || 0);
    var old = doc.querySelector('.cs-who-ovl'); if (old) old.remove();
    var o = doc.createElement('div'); o.className = 'cs-who-ovl';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.setAttribute('aria-label', 'Confirm purchase for ' + first);
    o.innerHTML = '<div class="cs-who-card">' +
      '<div class="cs-who-pic">' + (pic ? '<img src="' + esc(pic) + '" alt="">' : '<span style="color:#3B2A1A;">' + BZ_ICO.svg('boy', 54) + '</span>') + '</div>' +
      '<div class="cs-who-name">Is this you, ' + first + '?</div>' +
      '<div class="cs-who-what">' + esc(title) + '</div>' +
      '<div class="cs-who-coins" style="display:inline-flex;align-items:center;gap:5px;justify-content:center;">' + coinImg(16) + '<span>' + price + ' coins · you have ' + bal + ' → <b>' + Math.max(0, after) + ' left</b></span></div>' +
      (note ? '<div class="cs-who-note">' + esc(note) + '</div>' : '') +
      '<div class="cs-who-btns"><button type="button" class="cs-who-no" style="display:inline-flex;align-items:center;gap:6px;">' + BZ_ICO.svg('x', 15) + '<span>No, not me</span></button><button type="button" class="cs-who-yes" style="display:inline-flex;align-items:center;gap:6px;">' + BZ_ICO.svg('check', 15) + '<span>Yes, it\'s me · ' + esc(confirmText) + '</span></button></div></div>';
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() { doc.removeEventListener('keydown', onKey); o.remove(); }
    doc.addEventListener('keydown', onKey);
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    o.querySelector('.cs-who-no').onclick = close;
    o.querySelector('.cs-who-yes').onclick = function () { close(); fn(); };
    doc.body.appendChild(o);
  }
  var ui = {
    openStudio: function (opts) {
      opts = opts || {};
      try {
        var doc = root.document;
        if (doc) {
          ['pa-ov', 'cb-pop'].forEach(function (id) { var el = doc.getElementById(id); if (el) el.remove(); });
          doc.querySelectorAll('.cb-flagm,.cb-grp').forEach(function (el) { el.remove(); });
        }
      } catch (e) {}
      try { if (root.closeModal) root.closeModal('modal-student-detail'); } catch (e2) {}
      if (opts.cls && opts.cls.id && store.setActiveClass) store.setActiveClass(opts.cls.id);
      if (opts.pick) {
        var pStu = store.getStudent ? store.getStudent(opts.pick) : null;
        if (pStu && pStu.classId && store.setActiveClass) {
          var curC = store.getActiveClass ? store.getActiveClass() : null;
          if (!curC || curC.id !== pStu.classId) store.setActiveClass(pStu.classId);
        }
        shopStudentId = opts.pick;
        if (store.setActiveStudent) store.setActiveStudent(opts.pick);
      }
      avTryId = '';
      avTrySetId = '';
      avTrySurprise = null;
      shopSetFilter = '';
      avEmotion = 'smile';
      shopOutfitsSub = 'all';
      shopLevelFilter = 0;
      shopFlairSub = 'extras';
      if (opts.slot) avSlot = opts.slot;
      if (opts.aisle) shopAisle = opts.aisle;
      else if (opts.tab === 'extras') { shopAisle = 'flair'; shopFlairSub = 'extras'; }
      else if (opts.tab === 'challenges') { shopAisle = 'flair'; shopFlairSub = 'challenges'; }
      else shopAisle = 'all';
      if (opts.level) shopLevelFilter = Number(opts.level) || 0;
      else if (opts.tier) {
        shopTier = opts.tier;
        var tm = /^lvl-(\d+)$/.exec(String(opts.tier));
        if (tm) shopLevelFilter = Number(tm[1]);
        else if (opts.tier === 'flair') { shopAisle = 'flair'; shopFlairSub = 'extras'; }
        else if (opts.tier === 'challenges') { shopAisle = 'flair'; shopFlairSub = 'challenges'; }
      }
      var m = opts.mode || (opts.tab === 'review' ? 'teacher' : 'shop');
      if (m === 'avatar') m = 'shop';
      if (m === 'wardrobe') m = 'closet';
      if (m === 'boxes') m = 'prizes';
      if (m === 'teacher' && inClassMode()) m = 'shop';
      studioMode = m;
      if (m === 'teacher' && opts.tab === 'review') teacherGroup = 'approvals';
      studioModeHold = true;
      var targetView = (m === 'teacher') ? 'store-teacher' : 'store-pupil';
      if (root.switchView) root.switchView(targetView);
      else rerender();
    },
    mode: function (m) {
      if (m === 'avatar') m = 'shop';
      if (m === 'wardrobe') m = 'closet';
      if (m === 'boxes') m = 'prizes';
      if (m === 'teacher' && inClassMode()) m = 'shop';
      studioMode = m || 'shop';
      avSlot = 'all'; avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
    },
    setMode: function (m) { return ui.mode(m); },
    toggleSearch: function () {
      shopSearchOpen = !shopSearchOpen;
      if (!shopSearchOpen) shopSearchQ = '';
      studioModeHold = true;
      rerender();
      if (shopSearchOpen) {
        setTimeout(function () {
          try {
            var inp = root.document && root.document.getElementById('bz-search-inp');
            if (inp) inp.focus();
          } catch (e) {}
        }, 30);
      }
    },
    shopAisle: function (a) {
      shopAisle = a || 'all';
      if (shopAisle !== 'outfits') shopOutfitsSub = 'all';
      if (shopAisle === 'sets' || shopAisle === 'flair') shopLevelFilter = 0;
      studioMode = 'shop';
      avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
    },
    shopOutfitsSub: function (sub) {
      shopOutfitsSub = sub || 'all';
      shopAisle = 'outfits';
      studioMode = 'shop';
      studioModeHold = true;
      rerender();
    },
    shopLevel: function (lvl) {
      shopLevelFilter = Number(lvl) || 0;
      if (shopAisle === 'sets' || shopAisle === 'flair') shopAisle = 'all';
      studioMode = 'shop';
      studioModeHold = true;
      rerender();
    },
    flairSub: function (sub) {
      shopFlairSub = (sub === 'challenges') ? 'challenges' : 'extras';
      shopAisle = 'flair';
      studioMode = 'shop';
      studioModeHold = true;
      rerender();
    },
    shopTier: function (t) {
      shopTier = t || 'all';
      studioMode = 'shop';
      var tm = /^lvl-(\d+)$/.exec(String(shopTier));
      if (tm) {
        shopLevelFilter = Number(tm[1]);
        if (shopAisle === 'sets' || shopAisle === 'flair') shopAisle = 'all';
      } else if (shopTier === 'flair') {
        shopAisle = 'flair';
        shopFlairSub = 'extras';
        shopLevelFilter = 0;
      } else if (shopTier === 'challenges') {
        shopAisle = 'flair';
        shopFlairSub = 'challenges';
        shopLevelFilter = 0;
      } else {
        shopAisle = 'all';
        shopLevelFilter = 0;
        shopSetFilter = '';
      }
      avSlot = 'all';
      avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
    },
    pickArrivalSet: function (setId) {
      if (!setId) return;
      arrivalSetId = setId;
      studioModeHold = true;
      rerender();
    },
    avTrySet: function (setId) {
      if (!setId) { avTrySetId = ''; studioModeHold = true; rerender(); return; }
      arrivalSetId = setId;
      avTrySetId = setId;
      avTryId = '';
      avTrySurprise = null;
      av3DMode = false;
      triggerPop(true);
      playBoutiqueChime('set');
      studioModeHold = true;
      rerender();
    },
    surpriseTry: function () {
      var sid = activeStudentId(), P = PA();
      if (!sid || !P) return;
      var safePool = avItems(sid).filter(function (x) {
        return x && !x.free && !isNotForSaleItem(x) && inSeason(x);
      });
      var prevSkin = (avTrySurprise && avTrySurprise.wear && avTrySurprise.wear.skin) || '';
      function pickFromSlot(slotName, avoidId) {
        var list = safePool.filter(function (x) { return x.slot === slotName; });
        if (!list.length) return null;
        if (avoidId && list.length > 1) {
          var alt = list.filter(function (x) { return x.id !== avoidId; });
          if (alt.length) list = alt;
        }
        return pickOne(list);
      }
      var skin = pickFromSlot('skin', prevSkin);
      var pets = safePool.filter(function (x) { return x.slot === 'pet'; });
      var auras = safePool.filter(function (x) { return x.slot === 'aura'; });
      var magic = (pets.length && (!auras.length || Math.random() < 0.5)) ? pickOne(pets) : (auras.length ? pickOne(auras) : null);
      var wearMap = { skin: 'none', aura: 'none', pet: 'none' };
      var pickedIds = [];
      [skin, magic].forEach(function (it) {
        if (it && it.slot && !isNotForSaleItem(it)) {
          wearMap[it.slot] = it.id;
          pickedIds.push(it.id);
        }
      });
      avTrySurprise = {
        wear: wearMap,
        items: pickedIds,
        cheer: pickOne(SURPRISE_CHEERS)
      };
      avTryId = '';
      avTrySetId = '';
      av3DMode = false;
      triggerPop(true);
      playBoutiqueChime('surprise');
      studioModeHold = true;
      rerender();
    },
    avResetTry: function () {
      avTryId = '';
      avTrySetId = '';
      avTrySurprise = null;
      studioModeHold = true;
      rerender();
    },
    jumpToSetShelf: function (setId) {
      studioMode = 'shop';
      shopAisle = 'sets';
      shopLevelFilter = 0;
      studioModeHold = true;
      rerender();
      setTimeout(function () {
        try {
          var el = root.document && root.document.getElementById('bz-set-' + setId);
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {}
      }, 40);
    },
    toggleSetFilter: function (setId) {
      if (!setId) {
        shopSetFilter = '';
        shopAisle = 'all';
      } else {
        shopSetFilter = setId;
        arrivalSetId = setId;
        avTrySetId = setId;
        avTryId = '';
        avTrySurprise = null;
        av3DMode = false;
        studioMode = 'shop';
        shopAisle = 'sets';
        triggerPop(true);
        playBoutiqueChime('set');
      }
      studioModeHold = true;
      rerender();
    },
    expandShelf: function (lvl) {
      shelfExpanded[lvl] = true;
      studioModeHold = true;
      rerender();
    },
    shopSearch: function (q) {
      shopSearchQ = String(q == null ? '' : q);
      avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
      try {
        var inp = root.document && root.document.getElementById('bz-search-inp');
        if (inp) {
          inp.focus();
          var len = inp.value.length;
          if (inp.setSelectionRange) inp.setSelectionRange(len, len);
        }
      } catch (e) {}
    },
    shopSection: function (sec) {
      shopSection = sec || 'featured';
      return ui.shopTier(sec === 'challenges' || sec === 'flair' || /^lvl-\d+$/.test(String(sec || '')) ? sec : 'all');
    },
    shopSort: function (dir) { shopSort = dir === 'high' ? 'high' : 'low'; avLimit = AV_PAGE; studioModeHold = true; rerender(); },
    claimChallenge: function (chId) {
      var sid = activeStudentId(); if (!sid) return;
      var r = claimChallengeTrophy(sid, chId);
      notify(r.success ? '🏆 Challenge Trophy Claimed: ' + r.won.join(', ') + '!' : r.error, r.success ? 'success' : 'error');
      if (r.success) try { if (root.classSoundboard && root.classSoundboard.playFanfare) root.classSoundboard.playFanfare(); } catch (e) {}
      studioModeHold = true; rerender();
    },
    toggleChallenge: function (sid, chId) {
      var on = toggleChallengeAward(sid, chId);
      notify(on ? '🏆 Challenge awarded to ' + studentName(sid) + '!' : 'Challenge award removed.', on ? 'success' : 'info');
      studioModeHold = true; rerender();
    },
    tGroup: function (g) { teacherGroup = g || 'approvals'; studioMode = 'teacher'; studioModeHold = true; rerender(); },
    toggleDrawer: function () { studioMode = (studioMode === 'teacher') ? 'shop' : 'teacher'; studioModeHold = true; rerender(); },
    openDrawer: function () { if (!inClassMode()) { studioMode = 'teacher'; studioModeHold = true; } rerender(); },
    pickStudent: function (sid) { avLimit = AV_PAGE;
      var pStu = sid && store.getStudent ? store.getStudent(sid) : null;
      if (pStu && pStu.classId && store.setActiveClass) {
        var curC = store.getActiveClass ? store.getActiveClass() : null;
        if (!curC || curC.id !== pStu.classId) store.setActiveClass(pStu.classId);
      }
      shopStudentId = sid; avTryId = ''; avTrySetId = ''; avTrySurprise = null; shopSetFilter = ''; avEmotion = 'smile';
      if (store.setActiveStudent) store.setActiveStudent(sid);
      studioModeHold = true;
      rerender();
    },
    switchClass: function (cid) {
      if (!cid || !store.setActiveClass) return;
      store.setActiveClass(cid);
      shopStudentId = null; avTryId = ''; avTrySetId = ''; avTrySurprise = null; shopSetFilter = ''; avEmotion = 'smile'; avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
    },
    pick: function (sid) { return ui.pickStudent(sid); },
    toggleMark: function (k) { if (k === 'new') markNew = !markNew; else markHelp = !markHelpOn(); studioModeHold = true; rerender(); },
    tab: function (t) {
      studentTab = t;
      if (t === 'boxes' || t === 'party' || t === 'rewards' || t === 'orders') studioMode = 'prizes';
      else if (t === 'extras') { studioMode = 'shop'; shopAisle = 'flair'; shopFlairSub = 'extras'; avSlot = 'all'; }
      else { studioMode = 'shop'; }
      studioModeHold = true;
      rerender();
    },
    avSlot: function (k) {
      if (k === 'extras') {
        shopAisle = 'flair';
        shopFlairSub = 'extras';
        studioMode = 'shop';
        avSlot = 'all';
      } else {
        avSlot = k || 'all';
        if (studioMode === 'shop' && shopAisle === 'flair') shopAisle = 'all';
      }
      avLimit = AV_PAGE;
      studioModeHold = true;
      rerender();
    },
    avMore: function () { avLimit += AV_PAGE; studioModeHold = true; rerender(); },
    avOwnFilter: function (f) { avOwnFilter = f || 'all'; avLimit = AV_PAGE; studioModeHold = true; rerender(); },
    avEmotion: function (e) {
      avEmotion = e || 'smile';
      studioModeHold = true;
      rerender();
    },
    avToggleColors: function () { avColorsOpen = !avColorsOpen; studioModeHold = true; rerender(); },
    avSetStyle: function (k, v) {
      var sid = activeStudentId(), P = PA();
      if (!sid || !P || !P.setStyle) return;
      var patch = {}; patch[k] = v;
      if (k === 'stance') avEmotion = 'smile';
      studioModeHold = true;
      P.setStyle(sid, patch).then(function () { studioModeHold = true; rerender(); });
    },
    avSurprise: function () {
      var sid = activeStudentId(), P = PA();
      if (!sid || !P || !P.surpriseMe) return;
      avTryId = ''; avTrySetId = ''; avTrySurprise = null; avEmotion = 'smile'; studioModeHold = true;
      P.surpriseMe(sid).then(function () { notify('New outfit on!'); studioModeHold = true; rerender(); });
    },
    avReset: function () {
      var sid = activeStudentId(), P = PA();
      if (!sid || !P || !P.resetLook) return;
      avTryId = ''; avTrySetId = ''; avTrySurprise = null; avEmotion = 'smile'; studioModeHold = true;
      P.resetLook(sid).then(function () { notify('Back to starter outfit.'); studioModeHold = true; rerender(); });
    },
    avTrim: function (im) {
      try {
        if (!im || im.__trim || /^data:/.test(im.src)) return;
        im.__trim = 1;
        var key = im.getAttribute('src'), W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) return;
        if (avTrimmed[key]) { im.src = avTrimmed[key]; return; }
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0);
        var d = g.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (var y = 0; y < H; y += 2) for (var x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return;
        var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        if (bw * bh > W * H * 0.45) { avTrimmed[key] = key; return; }
        var pad = Math.round(Math.max(bw, bh) * 0.08), side = Math.max(bw, bh) + pad * 2;
        var o = document.createElement('canvas'); o.width = side; o.height = side;
        o.getContext('2d').drawImage(c, x0, y0, bw, bh, Math.round((side - bw) / 2), Math.round((side - bh) / 2), bw, bh);
        avTrimmed[key] = o.toDataURL('image/png'); im.src = avTrimmed[key];
      } catch (e) { /* keep the full picture */ }
    },
    giftBox: function (tier) {
      var P = renderTeacher(null, 'parts'), sel = root.document && document.getElementById('cs-gift-target');
      var ids = giveTargets(sel ? sel.value : 'class', P.cls, P.students);
      if (!ids.length) { notify('Pick who gets the box', 'error'); return; }
      confirm('Gift a ' + BOX_INFO[tier].name + '?', ids.length + (ids.length === 1 ? ' pupil gets' : ' pupils get') + ' a free box to open in the shop.', 'Gift it', function () {
        var n = giftBoxes(ids, tier); notify('🎁 Gifted ' + n + ' ' + BOX_INFO[tier].name + (n === 1 ? '' : 'es') + '!'); studioModeHold = true; rerender();
      });
    },
    goTab: function (tab) {
      if (tab === 'prizes' || tab === 'passes' || tab === 'closet' || tab === 'teacher') {
        studioMode = tab;
      } else {
        studioMode = 'shop';
        shopAisle = tab || 'all';
        shopLevelFilter = 0;
        shelfExpanded = {};
      }
      studioModeHold = true;
      rerender();
    },
    addToPixarStudio: function (slotKey, itemId) {
      var sid = activeStudentId(); if (!sid) return;
      var d = getCustomDraft(sid);
      var matchedSlot = '';
      var matchedItem = null;
      CUSTOM_MIX_SLOTS.forEach(function (sl) {
        var hit = sl.items.filter(function (x) { return x.id === itemId; })[0];
        if (hit && !matchedSlot) { matchedSlot = sl.key; matchedItem = hit; }
      });
      if (matchedSlot && matchedItem) {
        d[matchedSlot] = matchedItem.id;
        customMixSlot = matchedSlot;
      } else {
        var P = PA();
        var inf = (P && P.itemInfo) ? P.itemInfo(itemId) : null;
        var label = (inf && inf.name) ? inf.name : String(itemId || '').replace(/^(cs-|av-|hat-|glasses-|clothing-|bp-|neck-|acc-)/, '').replace(/-/g, ' ');
        var curNote = String(d.note || '').trim();
        if (label && curNote.toLowerCase().indexOf(label.toLowerCase()) === -1) {
          d.note = (curNote ? curNote + ', ' : '') + label;
          d.note = d.note.slice(0, 180);
        }
        customMixSlot = CUSTOM_MIX_SLOTS.some(function (sl) { return sl.key === slotKey; }) ? slotKey : 'hat';
      }
      studioMode = 'shop';
      shopAisle = 'custom';
      studioModeHold = true;
      rerender();
    },
    mixSlot: function (k) { customMixSlot = k || 'hat'; studioModeHold = true; rerender(); },
    mixPick: function (slot, itemId) {
      var sid = activeStudentId(); if (!sid) return;
      var d = getCustomDraft(sid);
      if (!itemId) delete d[slot]; else d[slot] = itemId;
      studioModeHold = true; rerender();
    },
    mixNote: function (val) {
      var sid = activeStudentId(); if (!sid) return;
      getCustomDraft(sid).note = String(val || '').slice(0, 180);
    },
    mixClear: function () {
      var sid = activeStudentId(); if (!sid) return;
      var d = getCustomDraft(sid);
      CUSTOM_MIX_SLOTS.forEach(function (sl) { if (d[sl.key]) recordShopWish(sid, d[sl.key], 'did_not_press_order'); });
      customMixDraft[sid] = { note: '' };
      studioModeHold = true; rerender();
    },
    mixSubmit: function () {
      var sid = activeStudentId(), P = PA(); if (!sid || !P || !P.submitPixarOrder) return;
      var d = getCustomDraft(sid);
      var items = {};
      CUSTOM_MIX_SLOTS.forEach(function (sl) { if (d[sl.key]) items[sl.key] = d[sl.key]; });
      if (!Object.keys(items).length) { notify('Pick at least one item first!', 'error'); return; }
      var price = studioOrderPrice(sid, items);
      if (price > 0 && balance(sid) < price) {
        Object.keys(items).forEach(function (k) { recordShopWish(sid, items[k], 'not_enough_coins'); });
        notify('Need ' + price + ' coins to order a Custom 3D Look (have ' + balance(sid) + ').', 'error');
        return;
      }
      if (price > 0) {
        var w = wallet(sid);
        w.spent = (Number(w.spent) || 0) + price;
        w.ledger = w.ledger || [];
        w.ledger.unshift({ id: uid('l'), type: 'pixar_order', amount: -price, note: 'Avatar Studio Custom Look', ts: new Date().toISOString() });
        save();
      }
      var sName = studentName(sid) || sid;
      P.submitPixarOrder(sid, sName, items, d.note || '', price).then(function () {
        customMixDraft[sid] = { note: '' };
        notify('Avatar Studio order saved for ' + sName + '!');
        try { if (root.classSoundboard && root.classSoundboard.playTaDa) root.classSoundboard.playTaDa(); } catch (e) {}
        studioModeHold = true; rerender();
      }).catch(function (err) {
        notify('Order kept on this device, but cloud save failed: ' + String(err && err.message || err) + '. Tap Try again in Teacher Mode.', 'error');
        studioModeHold = true; rerender();
      });
    },
    retryOrderSave: function () {
      var P = PA(); if (!P || !P.retryPersistPixarOrders) return;
      P.retryPersistPixarOrders().then(function () {
        notify('Avatar Studio orders saved to cloud!');
        studioModeHold = true; rerender();
      }).catch(function (err) {
        notify('Still could not save orders: ' + String(err && err.message || err), 'error');
        studioModeHold = true; rerender();
      });
    },
    loadReadyBundle: function (input) {
      var f = input && input.files && input.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var obj = JSON.parse(String(fr.result || '{}'));
          var arr = Array.isArray(obj) ? obj : (Array.isArray(obj.items) ? obj.items : (Array.isArray(obj.pictures) ? obj.pictures : []));
          readyBundleItems = arr.filter(function (x) { return x && x.studentId && x.dataUrl; });
          readyBundleName = f.name || 'ready-bundle.json';
          readySeenIds = {};
          readyStatuses = {};
          if (readyBundleItems.length <= 1) {
            readyBundleItems.forEach(function (x) { readySeenIds[readyItemKey(x)] = true; });
          }
          notify(readyBundleItems.length ? ('Loaded ' + readyBundleItems.length + ' new pictures for review.') : 'No valid pictures found in that bundle.', readyBundleItems.length ? 'success' : 'error');
          studioModeHold = true; rerender();
          setTimeout(wireReadyScrollCheck, 80);
        } catch (e) {
          notify('Could not read bundle JSON: ' + e.message, 'error');
        }
      };
      fr.readAsText(f);
    },
    readyMarkSeen: function (key) {
      if (!key || readySeenIds[key]) return;
      readySeenIds[key] = true;
      updateApproveAllButton();
    },
    approveReadyOne: function (key) {
      var P = PA(); if (!P || !P.approveReadyPicture) return;
      var entry = readyBundleItems.filter(function (x) { return x && (readyItemKey(x) === key || x.studentId === key); })[0];
      if (!entry || readyBusyId) return;
      var k = readyItemKey(entry);
      var sid = entry.studentId;
      readyBusyId = k;
      studioModeHold = true; rerender();
      P.approveReadyPicture(entry).then(function (res) {
        readyBusyId = '';
        if (res && res.ok) {
          readyStatuses[k] = { kind: 'approved', msg: 'Approved & live!' };
          notify('Approved picture for ' + (studentName(sid) || sid) + '!');
        } else if (res && res.mismatch) {
          readyStatuses[k] = { kind: 'mismatch', msg: 'Look changed since this picture was made — kept on the automatic list.' };
          notify('Look changed for ' + (studentName(sid) || sid) + ' — kept on the list.', 'error');
        } else {
          readyStatuses[k] = { kind: 'error', msg: (res && res.error) || 'Could not save picture.' };
          notify('Could not approve: ' + ((res && res.error) || 'save failed'), 'error');
        }
        studioModeHold = true; rerender();
        setTimeout(wireReadyScrollCheck, 80);
      });
    },
    makeAgainReadyOne: function (key) {
      var P = PA(); if (!P || !P.markTodoAgain) return;
      if (readyBusyId) return;
      var entry = readyBundleItems.filter(function (x) { return x && (readyItemKey(x) === key || x.studentId === key); })[0];
      var k = entry ? readyItemKey(entry) : key;
      var sid = entry ? entry.studentId : key;
      readyBusyId = k;
      studioModeHold = true; rerender();
      P.markTodoAgain(sid).then(function (res) {
        readyBusyId = '';
        readyStatuses[k] = { kind: 'again', msg: 'Marked Make again — nothing saved.' };
        notify('Marked Make again for ' + (studentName(sid) || sid) + (res && res.saved === false ? ' (cloud offline)' : '.'));
        studioModeHold = true; rerender();
        setTimeout(wireReadyScrollCheck, 80);
      });
    },
    approveAllReady: function () {
      var P = PA(); if (!P || !P.approveReadyPicture || !allReadyPairsSeen()) return;
      var pending = readyBundleItems.filter(function (x) { return x && !readyStatuses[readyItemKey(x)]; });
      if (!pending.length || readyBusyId) return;
      var okN = 0, misN = 0, errN = 0;
      var chain = Promise.resolve();
      pending.forEach(function (entry) {
        chain = chain.then(function () {
          var k = readyItemKey(entry);
          readyBusyId = k;
          return P.approveReadyPicture(entry).then(function (res) {
            if (res && res.ok) { okN++; readyStatuses[k] = { kind: 'approved', msg: 'Approved & live!' }; }
            else if (res && res.mismatch) { misN++; readyStatuses[k] = { kind: 'mismatch', msg: 'Look changed since this picture was made — kept on list.' }; }
            else { errN++; readyStatuses[k] = { kind: 'error', msg: (res && res.error) || 'Save failed.' }; }
          });
        });
      });
      chain.then(function () {
        readyBusyId = '';
        notify('Approved ' + okN + ' picture(s)' + (misN ? (' · ' + misN + ' changed look') : '') + (errN ? (' · ' + errN + ' failed') : '') + '.', errN ? 'error' : 'success');
        studioModeHold = true; rerender();
      });
    },
    togglePixarBase: function () {
      var sid = activeStudentId(), P = PA(); if (!sid || !P || !P.toggleBasePixar) return;
      P.toggleBasePixar(sid).then(function (isBase) {
        notify(isBase ? 'Showing original explorer portrait.' : 'Showing dressed 3D portrait!');
        studioModeHold = true; rerender();
      });
    },
    setPixarOrderPrice: function (val) {
      var n = Math.max(0, Math.round(Number(val) || 0));
      data().config.pixarOrderPrice = n;
      data().config.updatedAt = Date.now();
      save();
      notify('Avatar Studio order price set to ' + (n === 0 ? 'Free' : (n + ' coins')) + '.');
      studioModeHold = true; rerender();
    },
    importPixarBundle: function (input) {
      var f = input && input.files && input.files[0], P = PA();
      if (!f || !P || !P.batchUploadPixarPortraits) return;
      var stEl = document.getElementById('px-bundle-status');
      if (stEl) stEl.textContent = 'Reading bundle…';
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var obj = JSON.parse(String(fr.result || '{}'));
          P.batchUploadPixarPortraits(obj, function (done, total, msg) {
            var el = document.getElementById('px-bundle-status');
            if (el) el.textContent = msg + ' (' + Math.round((done / Math.max(1, total)) * 100) + '%)';
          }).then(function (res) {
            var summary = 'Uploaded ' + res.baseOk + ' base + ' + res.customOk + ' dressed portraits' + (res.errors && res.errors.length ? (' · ' + res.errors.length + ' error(s)') : '!');
            var el = document.getElementById('px-bundle-status');
            if (el) el.textContent = summary;
            notify(summary, res.errors && res.errors.length ? 'error' : 'success');
            studioModeHold = true; rerender();
          });
        } catch (e) {
          if (stEl) stEl.textContent = 'Invalid JSON bundle: ' + e.message;
          notify('Invalid JSON bundle: ' + e.message, 'error');
        }
      };
      fr.readAsText(f);
    },
    wearCustomLook: function () {
      var sid = activeStudentId(), P = PA(); if (!sid || !P) return;
      avTryId = ''; avTrySetId = ''; avTrySurprise = null;
      if (P.wearItem) {
        P.wearItem(sid, 'none', 'skin').then(function () {
          notify('✨ Wearing your Custom Avatar Studio Look!');
          studioModeHold = true; rerender();
        });
      }
    },
    copyOrderPrompt: function (orderId) {
      var P = PA(); if (!P || !P.getPixarOrders || !P.buildPixarStudioPrompt) return;
      var ord = P.getPixarOrders().filter(function (o) { return o && o.id === orderId; })[0];
      if (!ord) return;
      var prompt = P.buildPixarStudioPrompt(ord);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(prompt).then(function () { notify('📋 Avatar Studio Prompt copied!'); }).catch(function () { window.prompt('Copy Avatar Studio Prompt:', prompt); });
      } else {
        window.prompt('Copy Avatar Studio Prompt:', prompt);
      }
    },
    uploadOrderPortrait: function (studentId, orderId, input) {
      var f = input && input.files && input.files[0], P = PA();
      if (!f || !P || !P.uploadCustomPortrait) return;
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          try {
            var maxH = 768, sc = Math.min(1, maxH / (im.height || 768));
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(im.width * sc));
            c.height = Math.max(1, Math.round(im.height * sc));
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var webpUrl = c.toDataURL('image/webp', 0.90);
            P.uploadCustomPortrait(studentId, webpUrl, orderId).then(function () {
              notify('🎉 Custom 3D Look delivered & live on the Class Board!');
              studioModeHold = true; rerender();
            }).catch(function (err) {
              notify('Portrait uploaded or order save failed: ' + String(err && err.message || err) + '. Tap Try again.', 'error');
              studioModeHold = true; rerender();
            });
          } catch (e) { notify('Upload failed: ' + e.message, 'error'); }
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(f);
    },
    deletePixarOrder: function (orderId) {
      var P = PA(); if (!P || !P.deletePixarOrder) return;
      P.deletePixarOrder(orderId).then(function () { notify('Order removed.'); studioModeHold = true; rerender(); }).catch(function (err) {
        notify('Could not sync deleted order: ' + String(err && err.message || err) + '. Tap Try again.', 'error');
        studioModeHold = true; rerender();
      });
    },
    avToggle3D: function () { av3DMode = !av3DMode; studioModeHold = true; rerender(); },
    avSetShape: function (sh) { avShapeMode = (sh === 'half') ? 'half' : 'full'; av3DMode = false; studioModeHold = true; rerender(); },
    avCyclePose: function () {
      var sid = activeStudentId(), P = PA();
      var getSt = P && (P.styleOf || P.getStyle);
      if (!sid || !P || !getSt || !P.setStyle) return;
      var curSt = (getSt.call(P, sid) || {}).stance || 'wave';
      var order = ['stand', 'wave', 'cheer'];
      var curIdx = order.indexOf(curSt);
      var nxt = order[(curIdx >= 0 ? curIdx + 1 : 0) % order.length];
      av3DMode = false;
      studioModeHold = true;
      P.setStyle(sid, { stance: nxt }).then(function () { studioModeHold = true; rerender(); });
    },
    avToggle3DCrown: function () { av3DCrownDemo = !av3DCrownDemo; studioModeHold = true; rerender(); },
    avTry: function (id) {
      var sid = activeStudentId();
      if (sid && avTryId && avTryId !== id && avState(sid, avTryId) !== 'have') {
        recordShopWish(sid, avTryId, 'did_not_press_order');
      }
      avTrySetId = '';
      avTrySurprise = null;
      avTryId = id || '';
      av3DMode = false;
      if (id) {
        triggerPop(true);
        playBoutiqueChime('try');
      }
      studioModeHold = true;
      rerender();
    },
    previewLocked: function (id) {
      var sid = activeStudentId(), P = PA(), x = P && P.itemInfo ? P.itemInfo(id) : null;
      if (!sid || !x) return;
      recordShopWish(sid, id, 'locked_level');
      avTrySetId = '';
      avTrySurprise = null;
      avTryId = id;
      av3DMode = false;
      triggerPop(true);
      playBoutiqueChime('try');
      studioModeHold = true; rerender();
    },
    previewChallenge: function (id) {
      var sid = activeStudentId(), P = PA(), x = P && P.itemInfo ? P.itemInfo(id) : null;
      if (!sid || !x) return;
      recordShopWish(sid, id, 'locked_level');
      avTrySetId = '';
      avTrySurprise = null;
      avTryId = id;
      av3DMode = false;
      triggerPop(true);
      playBoutiqueChime('try');
      studioModeHold = true; rerender();
    },
    avBuy: function (id) {
      var sid = activeStudentId(), P = PA(), x = P && P.itemInfo ? P.itemInfo(id) : null; if (!sid || !x) return;
      var stX = avState(sid, id);
      if (stX === 'level') { ui.previewLocked(id); return; }
      if (stX === 'challenge') { ui.previewChallenge(id); return; }
      var pr = avPrice(x), bal = balance(sid);
      if (bal < pr) {
        recordShopWish(sid, id, 'not_enough_coins');
        avTrySetId = '';
        avTrySurprise = null;
        avTryId = id;
        av3DMode = false;
        triggerPop(true);
        playBoutiqueChime('try');
        studioModeHold = true;
        rerender();
        return;
      }
      shopConfirm(sid, 'Buy ' + x.name, pr, 'Buy & Wear', function () {
        var r = buyAvatar(sid, id);
        if (!r.success) notify(r.error, 'error');
        studioModeHold = true;
        if (r.success) {
          avTryId = '';
          avTrySetId = '';
          avTrySurprise = null;
          triggerPop(true);
          try { if (root.classSoundboard && root.classSoundboard.playCoinReward) root.classSoundboard.playCoinReward(); } catch (e) { /* optional */ }
          P.wearItem(sid, id, x.slot).then(function () { notify('You bought ' + r.item.name + '! ' + wearNote(P, sid, x)); studioModeHold = true; rerender(); });
        } else rerender();
      });
    },
    avWear: function (id, on, slot) {
      var sid = activeStudentId(), P = PA(), x = (id && P && P.itemInfo) ? P.itemInfo(id) : null;
      var sl = slot || (x && x.slot) || '';
      if (!sid || !P || !sl) return;
      if (on && id && avState(sid, id) === 'shop') { notify('Buy it first!', 'error'); return; }
      studioModeHold = true;
      P.wearItem(sid, on ? id : null, sl).then(function () {
        notify(on && x ? x.name + ': ' + wearNote(P, sid, x) : 'Taken off.');
        avTrySetId = '';
        avTrySurprise = null;
        if (on) { triggerPop(false); playBoutiqueChime('try'); }
        if (!on && avTryId === id) avTryId = '';
        studioModeHold = true;
        rerender();
      });
    },
    avApprove: function (sid) { var P = PA(); if (P && P._approve) { studioModeHold = true; P._approve(sid); setTimeout(function () { studioModeHold = true; rerender(); }, 180); } },
    avReject: function (sid) { var P = PA(); if (P && P._reject) { studioModeHold = true; P._reject(sid); setTimeout(function () { studioModeHold = true; rerender(); }, 180); } },
    avLockToggle: function () { var P = PA(); if (P && P._toggleLockMode) { studioModeHold = true; P._toggleLockMode(); setTimeout(function () { studioModeHold = true; rerender(); }, 80); } },
    extraKind: function (k) { extraKind = k; studioModeHold = true; rerender(); },
    previewSound: function (id) { if (root.ClassroomCosmetics) root.ClassroomCosmetics.playSound(id); },
    buyExtra: function (id) {
      var sid = activeStudentId(), x = findExtra(id); if (!sid || !x) return;
      shopConfirm(sid, 'Buy ' + x.name, extraPrice(x), 'Buy', function () {
        var r = buyExtra(sid, id); notify(r.success ? 'You bought ' + r.item.name + '! Equipped right away.' : r.error, r.success ? 'success' : 'error');
        if (r.success) {
          triggerBurst();
          if (x.kind === 'sound' && root.ClassroomCosmetics) root.ClassroomCosmetics.playSound(id);
        }
        studioModeHold = true; rerender();
      });
    },
    equip: function (kind, id) {
      var sid = activeStudentId(); if (!sid) return;
      var r = equipExtra(sid, kind, id); notify(r.success ? (id ? 'Equipped!' : 'Removed.') : r.error, r.success ? 'success' : 'error');
      if (r.success && id && kind === 'sound' && root.ClassroomCosmetics) root.ClassroomCosmetics.playSound(id);
      studioModeHold = true; rerender();
    },
    donate: function (n) {
      var sid = activeStudentId(); if (!sid) { notify('Tap your name above first!', 'info'); return; }
      var f = fundFor(classOfStudent(sid));
      var amt = Math.min(Math.round(Number(n) || 0), f ? Math.max(0, f.goal - f.raised) : n);
      shopConfirm(sid, 'Donate to ' + (f ? f.name : 'Class Party'), amt, 'Donate', function () {
        var r = donate(sid, n);
        notify(r.success ? (r.partyBonusAwarded ? '🎊 The Class Party Goal is FULL! +25 Party XP for everyone!' : (r.full ? 'The fund is FULL! Thank you! 🎉' : 'Thank you! You gave ' + r.amount + ' coins.')) : r.error, r.success ? 'success' : 'error');
        studioModeHold = true; rerender();
      });
    },
    setFund: function (classId) {
      var nm = document.getElementById('cs-fund-name'), gl = document.getElementById('cs-fund-goal');
      var r = setFund(classId, nm ? nm.value : '', gl ? gl.value : 0); notify(r.success ? 'Party fund saved' : r.error, r.success ? 'success' : 'error');
      studioModeHold = true; rerender();
    },
    resetFund: function (classId) { confirm('Start the fund again?', 'The coins already given stay spent. The bar goes back to zero.', 'Reset', function () { resetFund(classId); studioModeHold = true; rerender(); }); },
    filter: function (c) { itemFilter = c; studioModeHold = true; rerender(); },
    tryOn: function (itemId) {
      var id = activeStudentId(), item = findItem(itemId); if (!id || !item) return;
      var price = itemPrice(item), bal = balance(id), lvl = levelOf(id), locked = lvl < shopLevel(item), mon = tryOnHtml(id, item);
      var oldTry = document.querySelector('.cs-try-ovl'); if (oldTry) oldTry.remove();
      var o = document.createElement('div'); o.className = 'cs-try-ovl';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-modal', 'true');
      o.setAttribute('aria-label', 'Try on ' + item.name);
      o.innerHTML = '<div class="cs-try-card" style="--rc:' + (RARITY_COLOR[item.rarity] || '#C99A3B') + ';"><div style="font-weight:900;font-size:1.15rem;margin-bottom:6px;">' + esc(item.name) + '</div>' +
        '<div class="cs-try-mon" style="background:radial-gradient(circle at 50% 55%,color-mix(in srgb,var(--rc) 30%,transparent) 0%,transparent 65%),url(assets/store/shop_stage.webp) center/cover no-repeat;">' + (mon || itemPicHtml(item)) + '</div>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' + (locked ? '<span class="monster-item-lock-pill">' + (isLevelReward(item) ? '🎁 Free at level ' : '🔒 Level ') + shopLevel(item) + '</span>' : btn(bal >= price ? 'Buy for 🪙 ' + price : 'Need ' + (price - bal) + ' more', "ClassroomStore.ui.buyItem('" + item.id + "')", 'ok', bal < price)) +
        '<button type="button" class="cs-3d-btn ghost cs-try-close">Close</button></div></div>';
      function onKey(e) { if (e.key === 'Escape') closeTry(); }
      function closeTry() { document.removeEventListener('keydown', onKey); o.remove(); }
      document.addEventListener('keydown', onKey);
      o.addEventListener('click', function (e) { if (e.target === o) closeTry(); });
      o.querySelector('.cs-try-close').onclick = closeTry;
      var buyBtn = o.querySelector('.cs-3d-btn.ok');
      if (buyBtn) buyBtn.addEventListener('click', closeTry);
      document.body.appendChild(o);
    },
    buyItem: function (itemId) {
      var id = activeStudentId(), item = findItem(itemId); if (!id || !item) return;
      shopConfirm(id, 'Buy ' + item.name, itemPrice(item), 'Buy', function () {
        var r = buyItem(id, itemId); notify(r.success ? 'You bought ' + r.item.name + '!' : r.error, r.success ? 'success' : 'error'); studioModeHold = true; rerender();
      });
    },
    buyBox: function (tier) {
      var id = activeStudentId(); if (!id) return;
      if (!boxesLeftThisWeek(id)) { notify('One mystery box a week. The next one opens on Monday!', 'info'); return; }
      shopConfirm(id, 'Buy a ' + BOX_INFO[tier].name, data().config.boxPrices[tier], 'Buy', function () {
        var r = buyBox(id, tier); notify(r.success ? 'Box bought! Open it right at the top.' : r.error, r.success ? 'success' : 'error'); studioMode = 'prizes'; studioModeHold = true; rerender();
      });
    },
    openBox: function (boxId) { var id = activeStudentId(); if (root.openMysteryBoxModal) root.openMysteryBoxModal(boxId, id, { onClose: function () { studioModeHold = true; rerender(); } }); else notify('Mystery box viewer is not loaded', 'error'); },
    request: function (privId) {
      var id = activeStudentId(), p = privilege(privId); if (!id || !p) return;
      shopConfirm(id, 'Ask for: ' + p.name, p.price, 'Ask', function () {
        var r = requestPrivilege(id, privId); notify(r.success ? 'Request sent to your teacher!' : r.error, r.success ? 'success' : 'error'); studioModeHold = true; rerender();
      });
    },
    decide: function (rid, status) { var r = decide(rid, status); notify(r.success ? (status === 'approved' ? 'Approved' : 'Marked as used') : r.error, r.success ? 'success' : 'error'); studioModeHold = true; rerender(); },
    decline: function (rid) {
      showInlineDialog({
        title: 'Decline reward request?',
        message: 'Coins will be refunded to the pupil right away.',
        confirmText: 'Decline & Refund',
        isDanger: true,
        fields: [{ label: 'Reason for the pupil (optional)', type: 'text', value: '', placeholder: 'e.g. Save for next week' }],
        onConfirm: function (vals) {
          var note = (vals && vals[0]) ? String(vals[0]).trim() : '';
          var r = decide(rid, 'declined', note);
          notify(r.success ? 'Declined. Coins given back.' : r.error, r.success ? 'success' : 'error');
          studioModeHold = true; rerender();
        }
      });
    },
    give: function (sid, n) { var r = grant(sid, n); notify(r.success ? (r.amount > 0 ? 'Gave ' + r.amount + ' coins' : 'Took ' + (-r.amount) + ' coins') : r.error, r.success ? 'success' : 'error'); studioModeHold = true; rerender(); },
    cleanUnearned: function () {
      confirm('Remove items nobody earned?', 'Automatic and test mystery boxes, the prizes that came out of them (items, titles, name plates, coins) and the free test reward will be removed. XP stays the same. A copy is kept on this device so you can undo.', 'Remove them', function () {
        var n = cleanUnearned(); notify(n ? 'Removed ' + n + ' unearned items.' : 'Nothing to remove.'); studioModeHold = true; rerender();
      });
    },
    undoClean: function () { var ok = undoClean(); notify(ok ? 'Clean-up undone.' : 'No copy found on this device.', ok ? 'success' : 'error'); studioModeHold = true; rerender(); },
    wsName: function (v) { wsName = String(v || '').trim() || 'Revision worksheet'; wsDraft = {}; studioModeHold = true; rerender(); },
    wsPick: function (sid, n) {
      wsDraft[sid] = Math.max(0, Math.min(10, Math.round(Number(n) || 0)));
      var el = root.document && root.document.getElementById('cs-ws-' + sid); if (el) el.innerHTML = wsRowHtml(sid);
      var c = root.document && root.document.getElementById('cs-ws-count'); if (c) { var k = Object.keys(wsDraft).length; c.textContent = k + (k === 1 ? ' score picked' : ' scores picked'); }
    },
    wsClear: function () { wsDraft = {}; studioModeHold = true; rerender(); },
    wsGive: function () {
      var ids = Object.keys(wsDraft); if (!ids.length) { notify('Pick a score for at least one pupil first.', 'error'); return; }
      var w = data().worksheets, id = wsId();
      if (!w[id]) w[id] = { name: wsName, scores: {}, created: new Date().toISOString() };
      var given = 0, coins = 0;
      ids.forEach(function (sid) {
        var n = wsDraft[sid], prev = w[id].scores[sid] || 0, diff = n - prev;
        if (diff !== 0) { var r = grant(sid, diff, 'Worksheet: ' + wsName + ' (' + n + '/10)'); if (!r.success) return; coins += r.amount; given++; }
        w[id].scores[sid] = n;
      });
      w[id].updatedAt = new Date().toISOString(); save();
      wsDraft = {}; notify('Worksheet coins saved: ' + given + ' pupils changed, ' + coins + ' coins in total.'); studioModeHold = true; rerender();
    },
    giveCustom: function (sid) {
      showInlineDialog({
        title: 'Adjust coins for ' + studentName(sid),
        message: 'Use a minus sign to take coins away (for example -10).',
        confirmText: 'Apply',
        fields: [{ label: 'Coins', type: 'number', value: '10', placeholder: '10' }],
        onConfirm: function (vals) {
          var n = Math.round(Number(vals && vals[0]) || 0);
          if (!n) { notify('Enter a non-zero coin amount.', 'info'); return; }
          ui.give(sid, n);
        }
      });
    },
    getTimetable: function () { return fix4bTimes(data().config.timetable || {}); },
    setTimetable: function (tt) { data().config.timetable = tt || {}; data().config.updatedAt = Date.now(); save(); },
    getCalendar: function () { return data().config.calendar || []; },
    setCalendar: function (list) { data().config.calendar = Array.isArray(list) ? list : []; data().config.updatedAt = Date.now(); save(); },
    getCalendarFlag: function (k) { return !!(data().config.calendarFlags && data().config.calendarFlags[k]); },
    setCalendarFlag: function (k) { var c = data().config; c.calendarFlags = c.calendarFlags || {}; c.calendarFlags[k] = 1; c.updatedAt = Date.now(); save(); },
    getBoardGoal: function (classId) { return data().config.boardGoals[classId] || null; },
    setBoardGoal: function (classId, g) { data().config.boardGoals[classId] = g; data().config.updatedAt = Date.now(); save(); },
    setPrice: function (kind, key, v) { v = Math.max(1, Math.round(Number(v) || 1)); (kind === 'item' ? data().config.itemPrices : data().config.boxPrices)[key] = v; data().config.updatedAt = Date.now(); save(); },
    setPriv: function (id, field, v) {
      var p = privilege(id); if (!p) return;
      p[field] = field === 'active' ? !!v : Math.max(field === 'price' ? 1 : 0, Math.round(Number(v) || 0)); data().config.updatedAt = Date.now(); save();
    },
    removePriv: function (id) {
      confirm('Remove this reward?', 'Students will no longer see it. Past requests are kept.', 'Remove', function () { data().config.privileges = data().config.privileges.filter(function (p) { return p.id !== id; }); data().config.updatedAt = Date.now(); save(); studioModeHold = true; rerender(); });
    },
    addPriv: function () {
      showInlineDialog({
        title: 'Add classroom reward',
        message: 'Create a new coin reward for your class.',
        confirmText: 'Add Reward',
        fields: [
          { label: 'Reward name', type: 'text', value: '', placeholder: 'Choose the story' },
          { label: 'Price (coins)', type: 'number', value: '50', placeholder: '50' }
        ],
        onConfirm: function (vals) {
          var name = (vals && vals[0]) ? String(vals[0]).trim() : '';
          if (!name) { notify('Enter a reward name.', 'info'); return; }
          var price = Math.max(1, Math.round(Number(vals && vals[1]) || 50));
          data().config.privileges.push({ id: uid('p'), icon: '🎁', name: name, price: price, weeklyLimit: 1, active: true });
          data().config.updatedAt = Date.now(); save(); studioModeHold = true; rerender();
        }
      });
    },
    setOff: function (kind, key, v) { var o = data().config.off; if (!o[kind]) o[kind] = {}; if (v) o[kind][key] = 1; else delete o[kind][key]; data().config.updatedAt = Date.now(); save(); notify(v ? 'Closed in the shop' : 'Open in the shop again'); studioModeHold = true; rerender(); },
    tTab: function (t) {
      teacherTab = t;
      studioMode = 'teacher';
      if (t === 'requests') teacherGroup = 'approvals';
      else if (t === 'coins' || t === 'gift' || t === 'worksheet' || t === 'party') teacherGroup = 'coins';
      else teacherGroup = 'prices';
      studioModeHold = true;
      rerender();
    },
    hist: function (k, v) { if (k === 'pupil') histPupil = v; else histKind = v; studioModeHold = true; rerender(); },
    giveTo: function (n) {
      var P = renderTeacher(null, 'parts'), tEl = document.getElementById('cs-give-target'), rEl = document.getElementById('cs-give-reason');
      var ids = giveTargets(tEl ? tEl.value : 'class', P.cls, P.students), why = rEl && rEl.value.trim() ? rEl.value.trim() : '';
      if (!ids.length) { notify('Nobody to give coins to', 'error'); return; }
      function go(amt) {
        if (!amt) return;
        function run() { var c = 0; ids.forEach(function (sid) { var r = grant(sid, amt, why || null); if (r.success) c++; }); notify((amt > 0 ? 'Gave ' + amt : 'Took ' + (-amt)) + ' coins · ' + c + (c === 1 ? ' pupil' : ' pupils')); studioModeHold = true; rerender(); }
        if (ids.length > 1 || amt < 0) confirm((amt > 0 ? 'Give ' + amt : 'Take ' + (-amt)) + ' coins?', ids.length + (ids.length === 1 ? ' pupil' : ' pupils') + (why ? ' · ' + why : ''), amt > 0 ? 'Give' : 'Take', run); else run();
      }
      if (n === undefined) {
        showInlineDialog({
          title: 'Custom coin adjustment',
          message: 'Enter coins per pupil (use a minus sign like -10 to take coins).',
          confirmText: 'Continue',
          fields: [{ label: 'Coins', type: 'number', value: '10', placeholder: '10' }],
          onConfirm: function (vals) { go(Math.round(Number(vals && vals[0]) || 0)); }
        });
        return;
      }
      go(n);
    },
    undo: function (pid) {
      confirm('Undo this purchase?', 'The coins go back to the student and the item or unopened box is removed.', 'Undo purchase', function () { var r = undoPurchase(pid); notify(r.success ? 'Purchase undone, coins refunded' : r.error, r.success ? 'success' : 'error'); studioModeHold = true; rerender(); });
    }
  };

  // ---------------------------------------------------------------- Dark Cyber-Glass Teacher Cards & Unified Studio
  function firstName(s) { if (window.EAAPupilName) return esc(window.EAAPupilName(s, { firstWord: true })); var n = String(s.firstName || s.name || 'Pupil'); return esc(/^Pupil \d+$/.test(n) ? n : n.split(' ')[0]); }

  function onOffCard() {
    var cats = [['pet', '🐾 Pets'], ['creature', '🐉 Creatures'], ['hat', '🎩 Hats'], ['glasses', '👓 Glasses'], ['accessory', '💍 Accessories'], ['backpack', '🎒 Backpacks'], ['clothing', '👕 Outfits'], ['background', '🌄 Worlds'], ['aura', '✨ Auras'], ['trail', '💫 Trails'], ['body', '🎨 Colours']];
    function sw(kind, key, label) {
      var off = isOff(kind, key);
      return '<label class="cs-sw' + (off ? ' off' : '') + '"><input type="checkbox" ' + (off ? '' : 'checked') + ' onchange="ClassroomStore.ui.setOff(\'' + kind + '\',\'' + key + '\',!this.checked)"> ' + label + '</label>';
    }
    return card(h2('🔛 What is on sale', 'Untick to hide a section in the pupil shop. Pupils keep everything they already own.') +
      '<div style="font-weight:800;font-size:.78rem;color:#7A6248;margin:4px 0 6px;">Shop sections</div>' +
      SHOP_TABS.map(function (t) { return sw('tabs', t[0], t[1]); }).join('') +
      (monstersHidden() ? '<div style="font-weight:800;font-size:.78rem;color:#7A6248;margin:10px 0 6px;">Avatar closet categories</div>' +
        AV_SLOTS.filter(function (c) { return c[0] !== 'all' && c[0] !== 'extras'; }).map(function (c) { return sw('cats', 'av-' + c[0], c[1]); }).join('')
      : '<div style="font-weight:800;font-size:.78rem;color:#7A6248;margin:10px 0 6px;">Monster item groups</div>' +
        cats.map(function (c) { return sw('cats', c[0], c[1]); }).join('')) +
      '<div style="font-weight:800;font-size:.78rem;color:#7A6248;margin:10px 0 6px;">Mystery boxes</div>' +
      TIERS.map(function (t) { return sw('boxes', t, BOX_INFO[t].icon + ' ' + BOX_INFO[t].name); }).join(''));
  }

  function giveCard(cls, students) {
    var groups = (cls && store.getGroups) ? (store.getGroups(cls.id) || []) : [];
    var opts = '<option value="class">👥 Whole class (' + students.length + ')</option>' +
      groups.map(function (g) { return '<option value="group:' + esc(g.id) + '">🏳️ Team ' + esc(g.name) + ' (' + (g.studentIds || []).length + ')</option>'; }).join('') +
      students.map(function (s) { return '<option value="pupil:' + esc(s.id) + '">🧑‍🎓 ' + esc(studentName(s.id)) + ' (🪙 ' + balance(s.id) + ')</option>'; }).join('');
    return card(h2('🪙 Give or take coins', 'Pick who, add an optional note, then tap a coin button. Balances never go below zero.') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">' +
        '<label class="cs-field-lbl">Who<select id="cs-give-target" class="cs-dark-inp" style="min-width:240px;">' + opts + '</select></label>' +
        '<label class="cs-field-lbl">Reason (pupils see it)<input id="cs-give-reason" class="cs-dark-inp" type="text" maxlength="50" placeholder="Great speaking teamwork" style="width:230px;"></label>' +
      '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
        [1, 5, 10, 20].map(function (n) { return btn('+' + n + ' 🪙', 'ClassroomStore.ui.giveTo(' + n + ')', 'ok'); }).join('') +
        [-5, -10].map(function (n) { return btn('−' + (-n), 'ClassroomStore.ui.giveTo(' + n + ')', 'danger'); }).join('') +
        btn('Custom…', 'ClassroomStore.ui.giveTo()', 'ghost') +
      '</div>');
  }

  function giftCard(cls, students) {
    var groups = (cls && store.getGroups) ? (store.getGroups(cls.id) || []) : [];
    var opts = '<option value="class">👥 Whole class (' + students.length + ')</option>' +
      groups.map(function (g) { return '<option value="group:' + esc(g.id) + '">🏳️ Team ' + esc(g.name) + ' (' + (g.studentIds || []).length + ')</option>'; }).join('') +
      students.map(function (s) { return '<option value="pupil:' + esc(s.id) + '">🧑‍🎓 ' + esc(studentName(s.id)) + '</option>'; }).join('');
    var waiting = {};
    (store.state.mysteryBoxes || []).forEach(function (b) { if (!b.isOpened) waiting[b.studentId] = (waiting[b.studentId] || 0) + 1; });
    var list = students.filter(function (s) { return waiting[s.id]; }).map(function (s) { return esc(studentName(s.id)) + ' (' + waiting[s.id] + ')'; });
    return card(h2('🎁 Gift a free Mystery Box', 'Pupils open gifted boxes inside Boxes &amp; Prizes.') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">' +
        '<label class="cs-field-lbl">Who<select id="cs-gift-target" class="cs-dark-inp" style="min-width:240px;">' + opts + '</select></label>' +
      '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
        TIERS.map(function (t) { return btn(BOX_INFO[t].icon + ' Gift ' + BOX_INFO[t].name, "ClassroomStore.ui.giftBox('" + t + "')", 'gold'); }).join('') +
      '</div>' +
      '<div style="margin-top:10px;font-size:.8rem;color:#7A6248;">' + (list.length ? '📦 Waiting to be opened: ' + list.join(', ') : 'No unopened boxes in this class right now.') + '</div>');
  }

  function giftBoxes(ids, tier) {
    var n = 0;
    ids.forEach(function (id) {
      var b = store.grantMysteryBox ? store.grantMysteryBox(id, tier) : null;
      if (b) { b.gift = true; n++; var w = wallet(id); log(w, 0, 'gift', 'Gift from your teacher: ' + BOX_INFO[tier].name); }
    });
    save();
    return n;
  }

  function historyCard(students) {
    var d = data(), ids = {}; students.forEach(function (s) { ids[s.id] = 1; });
    var sel = '<select class="cs-dark-inp" onchange="ClassroomStore.ui.hist(\'pupil\',this.value)"><option value="all">Everyone in class</option>' +
      students.map(function (s) { return '<option value="' + esc(s.id) + '"' + (histPupil === s.id ? ' selected' : '') + '>' + esc(studentName(s.id)) + '</option>'; }).join('') + '</select>';
    var kinds = [['buys', '🛍️ Bought'], ['coins', '🪙 Coins given / taken'], ['all', '📜 Everything']];
    var kb = kinds.map(function (k) { return btn(k[1], "ClassroomStore.ui.hist('kind','" + k[0] + "')", histKind === k[0] ? '' : 'ghost'); }).join(' ');
    function who(id) { return histPupil !== 'all' ? (histPupil === id) : !!ids[id]; }
    var rows = [];
    if (histKind === 'buys') {
      allPurchases().filter(function (p) { return who(p.studentId); }).forEach(function (p) { rows.push({ ts: new Date(p.ts).getTime(), sid: p.studentId, icon: p.icon, text: p.name, n: -p.price, undo: p.status === 'done' ? p.id : null, refunded: p.status !== 'done' }); });
      allRequests().filter(function (r) { return who(r.studentId); }).forEach(function (r) { rows.push({ ts: new Date(r.createdAt).getTime(), sid: r.studentId, icon: r.icon, text: r.name + ' (reward · ' + r.status + ')', n: r.status === 'declined' ? 0 : -r.price }); });
    } else {
      students.forEach(function (s) {
        if (!who(s.id)) return;
        (wallet(s.id).ledger || []).forEach(function (l) {
          if (histKind === 'coins' && ['grant', 'take'].indexOf(l.type) === -1 && !/^Worksheet/.test(l.reason || '')) return;
          rows.push({ ts: l.ts, sid: s.id, icon: l.delta > 0 ? '➕' : '➖', text: l.reason || l.type, n: l.delta });
        });
      });
      if (root.ClubLines) {
        root.ClubLines.pay().filter(function (l) { return who(l.studentId); }).forEach(function (l) { rows.push({ ts: new Date(l.ts).getTime(), sid: l.studentId, icon: '🏠', text: l.reason, n: l.delta }); });
        if (histKind === 'all') root.ClubLines.purchases().concat(root.ClubLines.requests()).filter(function (p) { return who(p.studentId); }).forEach(function (p) { var back = p.status === 'declined' || p.status === 'refunded'; rows.push({ ts: new Date(p.ts || p.createdAt).getTime(), sid: p.studentId, icon: '🏠', text: p.name + (back ? ' (coins given back)' : ''), n: back ? 0 : -p.price }); });
      }
    }
    rows.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    var total = rows.length; rows = rows.slice(0, 80);
    return card(h2('🧾 Full Class Ledger', 'Newest first. Undo refunds coins and removes the item or unopened box.') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">' + sel + ' ' + kb + '</div>' +
      (rows.length ? rows.map(function (r) {
        return '<div class="cs-row-line" style="font-size:.85rem;">' +
          '<span style="font-size:1.15rem;width:24px;text-align:center;">' + esc(r.icon || '•') + '</span>' +
          '<b style="min-width:120px;color:#3B2A1A;">' + esc(studentName(r.sid)) + '</b><span style="flex:1;color:#5A4330;">' + esc(r.text) + '</span>' +
          '<span style="font-weight:900;color:' + (r.n > 0 ? '#1b9466' : r.n < 0 ? '#c93d7d' : '#7A6248') + ';">' + (r.n > 0 ? '+' : '') + r.n + '</span>' +
          '<span style="font-size:.74rem;color:#7A6248;width:105px;text-align:right;">' + when(r.ts) + '</span>' +
          (r.undo ? btn('Undo', "ClassroomStore.ui.undo('" + r.undo + "')", 'ghost') : (r.refunded ? '<span style="font-size:.72rem;color:#7A6248;">refunded</span>' : '')) + '</div>';
      }).join('') + (total > rows.length ? '<div style="font-size:.78rem;color:#7A6248;padding-top:6px;">Showing newest 80 of ' + total + '. Pick one pupil to filter.</div>' : '')
        : '<div style="font-size:.85rem;color:#7A6248;">Nothing logged yet.</div>'));
  }

  function avatarTeacherCard(students) {
    var P = PA();
    if (!P) return '';
    var pendIds = P.pendingIds ? P.pendingIds() : [];
    var lockM = P.lockMode ? P.lockMode() : 'earned';
    var pendHtml = pendIds.length ? '<div style="margin-bottom:14px;"><div style="font-weight:900;color:#8A5A1E;margin-bottom:6px;">⏳ Pupil Avatars Waiting for Approval (' + pendIds.length + ')</div>' +
      pendIds.map(function (pid) {
        return '<div class="cs-row-line"><img src="' + esc(P.pictureFor(pid)) + '" alt="" style="width:46px;height:60px;object-fit:contain;border-radius:8px;background:#FAF6EE;border:1px solid #E4D6BA;">' +
          '<div style="flex:1;font-weight:800;color:#3B2A1A;">' + esc(studentName(pid)) + '</div>' +
          btn('✓ Approve', "ClassroomStore.ui.avApprove('" + esc(pid) + "')", 'ok') + ' ' +
          btn('✕ Reject', "ClassroomStore.ui.avReject('" + esc(pid) + "')", 'danger') + '</div>';
      }).join('') + '</div>' : '';

    var controls = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">' +
      btn(lockM === 'earned' ? '🪙 Earned Mode ON (Switch to Free Dress-Up)' : '🔓 Free Dress-Up ON (Switch to Earned Mode)', 'ClassroomStore.ui.avLockToggle()', lockM === 'earned' ? '' : 'gold') +
      '<label class="cs-3d-btn ghost" style="cursor:pointer;">📁 Bulk Upload Head Photos<input type="file" accept="image/*" multiple style="display:none;" onchange="if(window.PupilAvatars&&PupilAvatars._bulkHeads)PupilAvatars._bulkHeads(this)"></label>' +
      '<label class="cs-3d-btn" style="cursor:pointer;" title="Upload all 70 private student-*.glb 3D heads to teacher-only Supabase">🧊 Upload 3D Heads (.glb)<input type="file" accept=".glb,model/gltf-binary" multiple style="display:none;" onchange="if(window.PupilAvatars&&PupilAvatars._bulkHeads3d)PupilAvatars._bulkHeads3d(this)"></label>' +
      '</div>';

    var rosterFaces = '<details class="cs-fold" style="margin-top:6px;"><summary><span>🙂 Pupil 3D Face Photos (' + students.filter(function (s) { return P.hasHead && P.hasHead(s.id); }).length + ' / ' + students.length + ' ready in this class)</span></summary>' +
      '<div style="padding:0 16px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;">' +
      students.map(function (s) {
        var ok = P.hasHead ? P.hasHead(s.id) : true;
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:12px;background:#fffdf6;border:2px solid ' + (ok ? '#dcc596' : '#f59e0b') + ';">' +
          '<div style="min-width:0;"><div style="font-weight:800;font-size:.82rem;color:#3b2a1a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + firstName(s) + '</div>' +
          '<div style="font-size:.7rem;font-weight:700;color:' + (ok ? '#15803d' : '#b45309') + ';">' + (ok ? '✓ Custom face' : '⚠ Demo face') + '</div></div>' +
          '<label class="cs-3d-btn ghost" style="padding:5px 9px;font-size:.72rem;cursor:pointer;">📷<input type="file" accept="image/*" style="display:none;" onchange="if(window.PupilAvatars&&PupilAvatars._head)PupilAvatars._head(\'' + esc(s.id) + '\',this)"></label></div>';
      }).join('') + '</div></details>';

    return card(h2('🧒 Avatar Closet Mode, Approvals &amp; Face Photos', 'Manage Earned vs Free Dress-Up mode, approve pupil-submitted looks, or update 3D head portraits.') + pendHtml + controls + rosterFaces);
  }

  // ---- 2E New Pictures Approve Screen + Pupil Wish List (class-shop-wishes, 14-day retention) ----
  var WISHES_ROW_ID = 'class-shop-wishes';
  var WISHES_LOCAL_KEY = 'eaa_shop_wishes_v1';
  var shopWishes = [];
  var shopWishesLoaded = false;
  var shopWishesSaveTimer = null;
  var readyBundleItems = [];
  var readyBundleName = '';
  var readySeenIds = {};
  var readyStatuses = {};
  var readyBusyId = '';

  try {
    var _wSaved = root.localStorage && root.localStorage.getItem(WISHES_LOCAL_KEY);
    if (_wSaved) { var _wArr = JSON.parse(_wSaved); if (Array.isArray(_wArr)) shopWishes = _wArr; }
  } catch (eWS) {}

  function pruneWishes(list, nowMs) {
    var cutoff = (nowMs || Date.now()) - 14 * 86400000;
    return (Array.isArray(list) ? list : []).filter(function (w) {
      if (!w || !w.studentId || !w.itemId || !w.date || !w.reason) return false;
      var t = Date.parse(w.date);
      return !isNaN(t) && t >= cutoff;
    });
  }
  function saveWishesLocal() {
    try { if (root.localStorage) root.localStorage.setItem(WISHES_LOCAL_KEY, JSON.stringify(shopWishes)); } catch (e) {}
  }
  function loadShopWishes() {
    if (shopWishesLoaded) return Promise.resolve(shopWishes);
    shopWishesLoaded = true;
    var docs = (root.cloudDocuments && typeof root.cloudDocuments.load === 'function' && (!root.cloudDocuments.isAvailable || root.cloudDocuments.isAvailable())) ? root.cloudDocuments : null;
    if (!docs) { shopWishes = pruneWishes(shopWishes); return Promise.resolve(shopWishes); }
    return docs.load(WISHES_ROW_ID).then(function (obj) {
      if (obj && Array.isArray(obj.wishes)) {
        var seen = {};
        var merged = [];
        obj.wishes.concat(shopWishes).forEach(function (w) {
          if (!w || !w.studentId || !w.itemId) return;
          var k = w.studentId + '|' + w.itemId + '|' + w.date + '|' + w.reason;
          if (!seen[k]) { seen[k] = 1; merged.push({ studentId: String(w.studentId), itemId: String(w.itemId), date: String(w.date), reason: String(w.reason) }); }
        });
        shopWishes = pruneWishes(merged);
        saveWishesLocal();
      }
      return shopWishes;
    }).catch(function () { return shopWishes; });
  }
  function flushShopWishes() {
    shopWishesSaveTimer = null;
    shopWishes = pruneWishes(shopWishes);
    saveWishesLocal();
    var docs = (root.cloudDocuments && typeof root.cloudDocuments.save === 'function' && (!root.cloudDocuments.isAvailable || root.cloudDocuments.isAvailable())) ? root.cloudDocuments : null;
    if (!docs) return;
    docs.save(WISHES_ROW_ID, { wishes: shopWishes, updatedAt: new Date().toISOString() }, { name: 'Shop Wish List (14 days)' }).catch(function () {});
  }
  function recordShopWish(studentId, itemId, reason) {
    if (!studentId || !itemId || !reason) return;
    var dateStr = new Date().toISOString().slice(0, 10);
    var entry = { studentId: String(studentId), itemId: String(itemId), date: dateStr, reason: String(reason) };
    shopWishes = pruneWishes(shopWishes);
    var exists = shopWishes.some(function (w) {
      return w.studentId === entry.studentId && w.itemId === entry.itemId && w.date === entry.date && w.reason === entry.reason;
    });
    if (exists) return;
    shopWishes.unshift(entry);
    if (shopWishes.length > 400) shopWishes = shopWishes.slice(0, 400);
    saveWishesLocal();
    if (shopWishesSaveTimer) clearTimeout(shopWishesSaveTimer);
    shopWishesSaveTimer = setTimeout(flushShopWishes, 1500);
  }
  function readyItemKey(entry) {
    if (!entry) return '';
    return String(entry.studentId || '') + '::' + String(entry.kind || (entry.petId ? 'pet' : 'custom'));
  }
  function allReadyPairsSeen() {
    var pending = readyBundleItems.filter(function (x) { return x && !readyStatuses[readyItemKey(x)]; });
    if (!pending.length) return false;
    return pending.every(function (x) { return !!readySeenIds[readyItemKey(x)]; });
  }
  function updateApproveAllButton() {
    var btn = document.getElementById('px-ready-approve-all');
    if (!btn) return;
    var show = allReadyPairsSeen();
    btn.style.display = show ? 'inline-flex' : 'none';
    var hint = document.getElementById('px-ready-scroll-hint');
    if (hint) hint.style.display = show ? 'none' : 'inline';
  }
  function wireReadyScrollCheck() {
    var listEl = document.getElementById('px-ready-list');
    if (!listEl) return;
    function scan() {
      var box = listEl.getBoundingClientRect();
      var cards = listEl.querySelectorAll('.px-ready-pair[data-rkey]');
      for (var i = 0; i < cards.length; i++) {
        var r = cards[i].getBoundingClientRect();
        if (r.top < box.bottom - 20 && r.bottom > box.top + 20) {
          readySeenIds[cards[i].getAttribute('data-rkey')] = true;
        }
      }
      if (listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 16) {
        readyBundleItems.forEach(function (x) { if (x && x.studentId) readySeenIds[readyItemKey(x)] = true; });
      }
      updateApproveAllButton();
    }
    listEl.onscroll = scan;
    scan();
  }

  function newPicturesApproveCard() {
    var P = PA();
    var todoCount = (P && P.pictureTodo) ? P.pictureTodo().length : 0;
    var pendingCount = readyBundleItems.filter(function (x) { return x && !readyStatuses[readyItemKey(x)]; }).length;
    var header = '<div class="px-ready-bar">' +
      '<div><b>New pictures</b><span>Load <code>ready-bundle.json</code> (with pets) or <code>ready-bundle-shirts.json</code> (T-shirt colours) to review and approve before they go live.' +
        (todoCount ? (' · <b>' + todoCount + '</b> pupil(s) on automatic todo list.') : '') +
      '</span></div>' +
      '<div class="px-ready-acts">' +
        '<label class="cs-3d-btn ok" style="padding:7px 14px;font-size:.8rem;cursor:pointer;">Load new pictures<input type="file" accept="application/json,.json" style="display:none;" onchange="ClassroomStore.ui.loadReadyBundle(this)"></label>' +
        '<button type="button" id="px-ready-approve-all" class="cs-3d-btn ok" style="padding:7px 14px;font-size:.8rem;display:' + (allReadyPairsSeen() ? 'inline-flex' : 'none') + ';" onclick="ClassroomStore.ui.approveAllReady()">Approve all (' + pendingCount + ')</button>' +
      '</div>' +
    '</div>';

    if (!readyBundleItems.length) {
      return card(h2('New pictures', 'Nothing goes live without your tap. Load ready-bundle.json or ready-bundle-shirts.json to compare each pupil side-by-side.') + header);
    }

    var hintHtml = pendingCount
      ? '<div style="font-size:.78rem;color:#64748b;margin:8px 0 6px;">Loaded <b>' + esc(readyBundleName) + '</b> (' + readyBundleItems.length + ' pictures). <span id="px-ready-scroll-hint" style="display:' + (allReadyPairsSeen() ? 'none' : 'inline') + ';">Scroll through every pair to unlock <b>Approve all</b>.</span></div>'
      : '<div style="font-size:.8rem;color:#047857;font-weight:800;margin:8px 0;">All loaded pictures reviewed!</div>';

    var pairsHtml = '<div id="px-ready-list" class="px-ready-list">' +
      readyBundleItems.map(function (entry) {
        var sid = entry.studentId;
        var k = readyItemKey(entry);
        var kind = String(entry.kind || (entry.petId ? 'pet' : 'custom'));
        var curPic = (P && P.pictureNowFor)
          ? P.pictureNowFor(sid, kind)
          : ((P && P.pixarFor) ? (P.pixarFor(sid) || (P.portraitFor ? P.portraitFor(sid) : '')) : '');
        var curLk = (P && P.currentLookKey) ? P.currentLookKey(sid) : '';
        var changed = !entry.shirtRecolor && kind !== 'base' && !!(entry.lookKey && curLk && entry.lookKey !== curLk);
        var st = readyStatuses[k] || null;
        var busy = (readyBusyId === k);
        var kindLbl = kind === 'base' ? 'Plain T-shirt' : (kind === 'pet' ? ('With pet: ' + String(entry.petId || '')) : 'Dressed look');
        var extraTxt = entry.shirtColour ? ('Shirt: ' + entry.shirtColour) : ((entry.clothesIds && entry.clothesIds.length) ? entry.clothesIds.join(', ') : 'Plain T-shirt');
        return '<div class="px-ready-pair' + (st ? (' is-' + st.kind) : '') + '" data-sid="' + esc(sid) + '" data-rkey="' + esc(k) + '">' +
          '<div class="px-ready-pair-hd"><b>' + esc(studentName(sid) || sid) + '</b><span class="px-ready-meta">' + esc(sid) + ' · ' + esc(kindLbl) + ' · ' + esc(extraTxt) + '</span></div>' +
          '<div class="px-ready-imgs">' +
            '<div class="px-ready-col"><span class="px-ready-tag old">Picture now</span><div class="px-ready-stage">' + (curPic ? '<img src="' + esc(curPic) + '" alt="Current">' : '<span>No picture</span>') + '</div></div>' +
            '<div class="px-ready-col"><span class="px-ready-tag new">New picture</span><div class="px-ready-stage"><img src="' + esc(entry.dataUrl) + '" alt="New"></div></div>' +
          '</div>' +
          (changed ? '<div class="px-ready-warn">Look changed since this picture was made — tapping Approve will keep this pupil on the list.</div>' : '') +
          (st ? '<div class="px-ready-st is-' + esc(st.kind) + '">' + esc(st.msg) + '</div>' : (
            '<div class="px-ready-btns">' +
              '<button type="button" class="cs-3d-btn ok" ' + (busy ? 'disabled' : '') + ' onclick="ClassroomStore.ui.approveReadyOne(\'' + esc(k) + '\')">' + (busy ? 'Saving…' : 'Approve') + '</button>' +
              '<button type="button" class="cs-3d-btn ghost" ' + (busy ? 'disabled' : '') + ' onclick="ClassroomStore.ui.makeAgainReadyOne(\'' + esc(k) + '\')">Make again</button>' +
            '</div>'
          )) +
        '</div>';
      }).join('') +
    '</div>';

    setTimeout(wireReadyScrollCheck, 60);
    return card(h2('New pictures (' + readyBundleItems.length + ')', 'Compare every pupil side-by-side before approving.') + header + hintHtml + pairsHtml);
  }

  function wishListTeacherCard() {
    loadShopWishes();
    var recent = pruneWishes(shopWishes);
    var reasonLbl = { not_enough_coins: 'Not enough coins', locked_level: 'Locked level', did_not_press_order: 'Did not press Order' };
    var P = PA();
    var body = recent.length
      ? '<div class="px-wish-list">' + recent.slice(0, 30).map(function (w) {
          var info = (P && P.itemInfo) ? P.itemInfo(w.itemId) : null;
          var itemName = (info && info.name) || w.itemId;
          return '<div class="px-wish-row"><b>' + esc(studentName(w.studentId) || w.studentId) + '</b><span>' + esc(itemName) + '</span><em class="px-wish-reason">' + esc(reasonLbl[w.reason] || w.reason) + '</em><small>' + esc(w.date) + '</small></div>';
        }).join('') + '</div>'
      : '<div style="font-size:.82rem;color:#6B655D;padding:4px 0;">No wish-list items recorded in the last 14 days yet.</div>';
    return card(h2('Pupil Wish List (last 14 days)' + (recent.length ? ' · ' + recent.length : ''), 'Items pupils tried on or picked in Avatar Studio but did not get yet. Saved privately in class-shop-wishes.') + body);
  }

  function pixarOrdersTeacherCard() {
    var P = PA();
    var orders = (P && P.getPixarOrders) ? P.getPixarOrders() : [];
    var pendN = orders.filter(function (o) { return o && o.status === 'pending'; }).length;
    var saveErr = (P && P.lastPixarOrdersSaveError) ? P.lastPixarOrdersSaveError() : '';
    var ordPrice = (data().config && typeof data().config.pixarOrderPrice === 'number') ? Math.max(0, Math.round(data().config.pixarOrderPrice)) : 150;
    var errBanner = saveErr
      ? '<div class="px-order-err" role="alert"><span>Could not save Avatar Studio orders to cloud: ' + esc(saveErr) + '</span><button type="button" class="cs-3d-btn ok" style="padding:5px 11px;font-size:.76rem;" onclick="ClassroomStore.ui.retryOrderSave()">Try again</button></div>'
      : '';
    var importerBar = '<div class="px-importer-bar">' +
      '<div><b>1-Click 3D Portrait Bundle Uploader</b><span>Import <code>upload-bundle-all71.json</code> to push all 71 base + 60 dressed portraits to their separate Supabase slots.</span></div>' +
      '<div class="px-importer-acts">' +
        '<label class="cs-3d-btn ok" style="padding:7px 13px;font-size:.78rem;cursor:pointer;">Import Bundle (.json)<input type="file" accept="application/json,.json" style="display:none;" onchange="ClassroomStore.ui.importPixarBundle(this)"></label>' +
        '<label style="display:inline-flex;align-items:center;gap:5px;font-size:.76rem;font-weight:800;color:#334155;">Order Price <input class="cs-dark-inp" type="number" min="0" max="500" style="width:68px;padding:4px 7px;" value="' + ordPrice + '" onchange="ClassroomStore.ui.setPixarOrderPrice(this.value)"> coins</label>' +
      '</div>' +
      '<div id="px-bundle-status" class="px-bundle-status"></div>' +
    '</div>';
    var rows = orders.length
      ? orders.slice(0, 24).map(function (o) {
          var isDone = o.status === 'delivered';
          var pieces = Object.keys(o.items || {}).map(function (k) {
            return '<span class="px-ord-pill">' + esc(k) + ': ' + esc(String(o.items[k]).replace(/^(cs-|av-|hat-|glasses-|clothing-|bp-|neck-|acc-)/, '').replace(/-/g, ' ')) + '</span>';
          }).join('');
          return '<div class="px-tord-row' + (isDone ? ' is-done' : '') + '">' +
            '<div class="px-tord-info">' +
              '<div class="px-tord-top"><b>' + esc(o.studentName || o.studentId) + '</b><span class="px-tord-st ' + (isDone ? 'ok' : 'pend') + '">' + (isDone ? '✓ Delivered' : 'Pending') + '</span></div>' +
              '<div class="px-tord-pieces">' + pieces + '</div>' +
              (o.note ? '<div class="px-tord-note">“' + esc(o.note) + '”</div>' : '') +
            '</div>' +
            '<div class="px-tord-acts">' +
              '<button type="button" class="cs-3d-btn ghost" style="padding:5px 10px;font-size:.74rem;" onclick="ClassroomStore.ui.copyOrderPrompt(\'' + esc(o.id) + '\')">Copy Prompt</button>' +
              '<label class="cs-3d-btn ok" style="padding:5px 10px;font-size:.74rem;cursor:pointer;">Upload Look<input type="file" accept="image/png,image/webp,image/jpeg" style="display:none;" onchange="ClassroomStore.ui.uploadOrderPortrait(\'' + esc(o.studentId) + '\',\'' + esc(o.id) + '\',this)"></label>' +
              '<button type="button" class="cs-3d-btn ghost" style="padding:5px 9px;font-size:.74rem;" onclick="ClassroomStore.ui.deletePixarOrder(\'' + esc(o.id) + '\')" title="Remove order">✕</button>' +
            '</div>' +
          '</div>';
        }).join('')
      : '<div style="font-size:.84rem;color:#6B655D;padding:6px 0;">No Avatar Studio orders yet. When a pupil submits a custom look in <b>Avatar Studio</b>, it appears right here.</div>';
    return card(h2('Avatar Studio Orders' + (pendN ? ' (' + pendN + ' pending)' : ''), 'Separate cloud slots keep every child\'s base and dressed 3D portraits safe and private. Copy prompts for batch creation and upload the finished whole portraits here.') + errBanner + importerBar + rows) + newPicturesApproveCard() + wishListTeacherCard();
  }

  function teacherModeHtml(P) {
    var S = P.sections, cls = P.cls, students = P.students;
    var avPend = (PA() && PA().pendingIds) ? PA().pendingIds().length : 0;
    var pxOrdPend = (PA() && PA().pendingPixarOrdersCount) ? PA().pendingPixarOrdersCount() : 0;
    var todoPend = (PA() && PA().pictureTodo) ? PA().pictureTodo().length : 0;
    var readyPend = readyBundleItems.filter(function (x) { return x && !readyStatuses[readyItemKey(x)]; }).length;
    var reqCount = P.pending.length + avPend + pxOrdPend + todoPend + readyPend + handOutCount();
    var groups = [
      ['approvals', '📬 Approvals & Avatar Studio' + (reqCount ? ' (' + reqCount + ')' : '')],
      ['coins', '🪙 Coins, Boxes & Worksheets'],
      ['challenges', '🏆 Challenge Awards'],
      ['prices', '🏷️ Prices, Sale Rules & Ledger']
    ];
    var nav = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + groups.map(function (g) {
        return '<button type="button" class="cs-avchip' + (teacherGroup === g[0] ? ' on' : '') + '" onclick="ClassroomStore.ui.tGroup(\'' + g[0] + '\')">' + g[1] + '</button>';
      }).join('') + '</div>' +
      '<div id="cs-cloud-status" style="font-size:.78rem;font-weight:800;color:#7A6248;">' + cloudLabel() + '</div></div>';

    var body = '';
    if (teacherGroup === 'approvals') {
      body = pixarOrdersTeacherCard() + (S.requests || '') + avatarTeacherCard(students) + (S.clean || '');
    } else if (teacherGroup === 'coins') {
      var quietStudents = students.filter(function (stu) { return quietThisWeek(stu.id); });
      var quietCard = quietStudents.length
        ? card(h2('💛 Quiet this week (' + quietStudents.length + ')', 'Teacher-only insight: pupils with no positive XP in the last 7 days.') +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + quietStudents.map(function (stu) {
              return '<span style="background:#FFF8E8;border:1.5px solid #ff5fa2;border-radius:999px;padding:4px 10px;font-size:.8rem;font-weight:800;color:#3B2A1A;">' + esc(studentName(stu.id)) + '</span>';
            }).join('') + '</div>')
        : '';
      body = quietCard + giveCard(cls, students) + giftCard(cls, students) + (S.party || '') + (S.worksheet || '') + (S.coins || '');
    } else if (teacherGroup === 'challenges') {
      body = card(h2('🏆 Award Challenges Live' + (cls ? ' · ' + esc(cls.name || cls.id) : ''), 'Tap any challenge badge to unlock it for a pupil right away (for example, after a Lantern Floor win, Mystery clue, or TV Show turn).') +
        '<div style="overflow-x:auto;">' + students.map(function (stu) {
          return '<div class="cs-row-line"><div style="width:130px;font-weight:900;font-size:.86rem;">' + firstName(stu) + '</div><div style="display:flex;gap:6px;flex-wrap:wrap;flex:1;">' +
            CHALLENGES.map(function (ch) {
              var pr = challengeProgress(stu.id, ch);
              return '<button type="button" class="cs-3d-btn ' + (pr.done ? 'ok' : 'ghost') + '" style="padding:5px 10px;font-size:.74rem;" title="' + esc(ch.desc) + '" onclick="ClassroomStore.ui.toggleChallenge(\'' + esc(stu.id) + '\',\'' + ch.id + '\')">' +
                ch.icon + ' ' + esc(ch.name) + (pr.done ? ' ✓' : '') + '</button>';
            }).join('') + '</div></div>';
        }).join('') + '</div>');
    } else {
      body = onOffCard() + (S.prices || '') + (S.odds || '') + historyCard(students);
    }
    return nav + body;
  }

  /* 25 Dec 2026: the shop page is no longer thrown away and built again after every tap (that was the screen jump).
     The new page is compared with the last one, and only the parts that are different are changed. Everything else
     on the screen (pictures, scroll position, the 3D stage) is left alone. */
  function patchNode(live, was, now) {
    if (was.isEqualNode(now)) return;
    if (live.nodeType !== now.nodeType || was.nodeName !== now.nodeName || live.nodeName !== now.nodeName || live.id !== (now.id || '')) { live.parentNode.replaceChild(now.cloneNode(true), live); return; }
    if (now.nodeType !== 1) { if (live.nodeValue !== now.nodeValue) live.nodeValue = now.nodeValue; return; }
    Array.prototype.slice.call(was.attributes).forEach(function (a) { if (!now.hasAttribute(a.name)) live.removeAttribute(a.name); });
    Array.prototype.slice.call(now.attributes).forEach(function (a) {
      if (was.getAttribute(a.name) === a.value) return;
      if (live.getAttribute(a.name) !== a.value) live.setAttribute(a.name, a.value);
      if (a.name === 'value' && 'value' in live) live.value = a.value;
    });
    var L = Array.prototype.slice.call(live.childNodes), W = Array.prototype.slice.call(was.childNodes), N = Array.prototype.slice.call(now.childNodes), i;
    if (L.length !== W.length) { if (was.innerHTML !== now.innerHTML) { live.innerHTML = now.innerHTML; } return; }   // a script changed this part: start it fresh
    for (i = 0; i < Math.min(W.length, N.length); i++) patchNode(L[i], W[i], N[i]);
    for (i = N.length; i < L.length; i++) live.removeChild(L[i]);
    for (i = W.length; i < N.length; i++) live.appendChild(N[i].cloneNode(true));
  }
  function paintStudio(container, html) {
    var live = container.firstElementChild, last = container._csLast;
    var tpl = root.document.createElement('template'); tpl.innerHTML = html;
    var now = tpl.content.firstElementChild;
    if (live && last && now && container._csLive === live && container.children.length === 1 && last.className === now.className) {
      try { patchNode(live, last, now); container._csLast = now; return; } catch (e) { /* draw the whole page instead */ }
    }
    container.innerHTML = html;
    container._csLive = container.firstElementChild; container._csLast = now;
  }

  function renderUnifiedStudio(container, defaultMode) {
    ensureStudioStyle();
    try { var cp = root.document && document.getElementById('cb-pop'); if (cp) cp.remove(); } catch (e) {}
    var role = store.getRole ? store.getRole() : 'teacher';
    var isStudentRole = (role === 'student');
    if (studioMode === 'avatar') studioMode = 'shop';
    if (!studioModeHold && defaultMode) {
      if (defaultMode === 'teacher' && !inClassMode() && !isStudentRole) studioMode = 'teacher';
      else if (defaultMode === 'pupil' && studioMode === 'teacher') studioMode = 'shop';
    }
    studioModeHold = false;
    if (studioMode === 'teacher' && (inClassMode() || isStudentRole)) studioMode = 'shop';

    var P = renderTeacher(null, 'parts');
    var cls = P.cls, students = P.students, cur = P.curStu;
    if (isStudentRole) {
      cur = (store.getActiveStudent ? store.getActiveStudent() : null) || students[0] || null;
    } else if ((!cur || !students.some(function (stu) { return stu && cur && stu.id === cur.id; })) && students.length) {
      cur = students[0];
      shopStudentId = cur.id;
    }
    var avPend = (PA() && PA().pendingIds) ? PA().pendingIds().length : 0;
    var pxOrdPend = (PA() && PA().pendingPixarOrdersCount) ? PA().pendingPixarOrdersCount() : 0;
    var badgeN = P.pending.length + avPend + pxOrdPend;
    var unopenedN = cur && store.getMysteryBoxes ? (store.getMysteryBoxes(cur.id, false) || []).length : 0;

    var kidModes = [
      ['shop', 'Shop', 'shop'],
      ['closet', 'My Closet', 'closet'],
      ['prizes', 'Boxes' + (unopenedN ? ' (' + unopenedN + ')' : ''), 'box'],
      ['passes', 'Class Passes', 'star']
    ];

    var curBal = cur ? balance(cur.id) : 0;
    var curXp = cur ? xpOfStudent(cur.id) : 0;
    var curOwned = (cur && PA() && PA().storeItemIds) ? avItems(cur.id).filter(function (x) { return avState(cur.id, x.id) === 'have'; }).length : 0;
    var dStore = data();
    var curPity = cur ? Math.min(2, Math.max(0, Number((dStore.boxPity && dStore.boxPity[cur.id]) || 0))) : 0;

    var modeSub = studioMode === 'teacher' ? 'TEACHER DESK'
      : studioMode === 'closet' ? 'MY CLOSET'
      : studioMode === 'prizes' ? 'MYSTERY BOXES'
      : studioMode === 'passes' ? 'CLASS PASSES'
      : '3D GEAR & OUTFITS';
    var headerSub = studioMode === 'teacher' ? 'Manage gold rewards, shop shelves & pupil requests'
      : studioMode === 'closet' ? 'Switch 3D portraits, equip pets & auras, and browse your wardrobe'
      : studioMode === 'prizes' ? 'Unlock rare 3D gear, badges & class privileges!'
      : studioMode === 'passes' ? 'Trade earned coins for teacher helper passes & classroom perks!'
      : 'Unlock instant pets, living auras & custom Avatar Studio portraits!';

    var pitySticker = (studioMode === 'prizes' && cur)
      ? '<div class="bz-ls-pity-wrap" title="Every 3rd box is guaranteed to contain rare 3D gear!">' +
          '<div class="bz-ls-pity-sticker"><span>LUCKY METER</span><b>' + curPity + '/2! 🎯</b></div>' +
          '<div class="bz-ls-pity-note">' + (curPity >= 2 ? 'Next box guarantees gear!' : '3rd box guarantees gear!') + '</div>' +
        '</div>'
      : '';

    var statsStack = cur
      ? '<div class="bz-ls-stats">' +
          '<div class="bz-ls-stat">' + coinImg(18) + '<div><b>' + curBal + '</b><span>Coins</span></div></div>' +
          '<div class="bz-ls-stat"><span class="bz-ls-stat-ic">⚡</span><div><b>' + curXp.toLocaleString('en-US') + '</b><span>XP</span></div></div>' +
          '<div class="bz-ls-stat"><span class="bz-ls-stat-ic">⭐</span><div><b>' + curOwned + '</b><span>Owned</span></div></div>' +
        '</div>'
      : '';

    latestRosterStudents = students || [];
    latestIsStudentRole = isStudentRole;
    latestTeacherBadgeN = badgeN;

    var searchOpen = !!(shopSearchOpen || shopSearchQ);
    var searchCtlHtml = (studioMode === 'shop' || studioMode === 'closet')
      ? (searchOpen
          ? '<div class="bz-mh-search-box">' +
              BZ_ICO.svg('search', 15) +
              '<input id="bz-search-inp" type="search" value="' + esc(shopSearchQ) + '" placeholder="Search pets, auras, gear…" oninput="ClassroomStore.ui.shopSearch(this.value)" aria-label="Search store items">' +
              '<button type="button" class="bz-mh-search-x" onclick="ClassroomStore.ui.toggleSearch()" aria-label="Close search">' + BZ_ICO.svg('x', 14) + '</button>' +
            '</div>'
          : '<button type="button" class="bz-mh-icon-btn" onclick="ClassroomStore.ui.toggleSearch()" title="Search Store" aria-label="Search Store">' + BZ_ICO.svg('search', 17) + '</button>')
      : '';

    var topLimeBar = '<header class="bz-mh-topbar">' +
      '<div class="bz-mh-brand">' +
        '<span class="bz-mh-eyebrow">ENGLISH ADVENTURE ACADEMY ★</span>' +
        '<h1 class="bz-mh-title">Store</h1>' +
      '</div>' +
      '<nav class="bz-mh-modes" role="tablist" aria-label="Shop Sections">' +
        kidModes.map(function (m) {
          return '<button type="button" role="tab" aria-selected="' + (studioMode === m[0] ? 'true' : 'false') + '" class="bz-mh-mtab' + (studioMode === m[0] ? ' on' : '') + '" onclick="ClassroomStore.ui.mode(\'' + m[0] + '\')">' + BZ_ICO.svg(m[2], 14) + '<span>' + esc(m[1]) + '</span></button>';
        }).join('') +
        (!isStudentRole
          ? '<button type="button" class="bz-mh-mtab" onclick="switchView(\'rewards\')">' + BZ_ICO.svg('podium', 14) + '<span>Podium</span></button>' +
            (!inClassMode()
              ? '<button type="button" class="bz-mh-mtab' + (studioMode === 'teacher' ? ' on' : '') + '" onclick="ClassroomStore.ui.mode(\'teacher\')">' + BZ_ICO.svg('teacher', 14) + '<span>Teacher' + (badgeN ? ' (' + badgeN + ')' : '') + '</span></button>'
              : '')
          : '') +
      '</nav>' +
      '<div class="bz-mh-top-r">' +
        searchCtlHtml +
        (cur ? '<div class="bz-mh-top-bal">' + shopCoin3dSvg(18) + '<b>' + curBal.toLocaleString('en-US') + '</b></div>' : '') +
      '</div>' +
    '</header>';

    var mainBody = '';
    if (studioMode === 'teacher') {
      mainBody = teacherModeHtml(P);
    } else if (!cur) {
      mainBody = students.length
        ? '<div class="bz-mh-empty">Select a student above to open My Hero &amp; Shop.</div>'
        : '<div class="bz-mh-empty">Select a class with pupils to open My Hero &amp; Shop.</div>';
    } else if (studioMode === 'prizes') {
      mainBody = prizesModeHtml(cur, balance(cur.id));
    } else if (studioMode === 'passes') {
      mainBody = passesModeHtml(cur, balance(cur.id), cls);
    } else {
      mainBody = avatarStudioHtml(cur, balance(cur.id));
    }

    var pupilStripHtml = '';
    if (!isStudentRole && studioMode !== 'teacher') {
      var allClasses = (store.getClasses ? store.getClasses() : []) || [];
      var shortClsLbl = function (c) {
        var n = String((c && c.name) || '');
        var m = n.match(/\b([34][AB])\b/i);
        return m ? m[1].toUpperCase() : n.replace(/^Grade\s*/i, '').slice(0, 6);
      };
      var clsPills = allClasses.length > 1
        ? '<div class="bz-mh-cgrp" role="group" aria-label="Switch Class">' +
            allClasses.map(function (c) {
              var on = cls && c.id === cls.id;
              return '<button type="button" class="bz-mh-cbtn' + (on ? ' on' : '') + '" title="' + esc(c.name) + '" onclick="ClassroomStore.ui.switchClass(\'' + esc(c.id) + '\')">' + esc(shortClsLbl(c)) + '</button>';
            }).join('') +
          '</div>'
        : '';
      var paApi = PA();
      var stuChips = '<div class="bz-mh-plist" role="listbox" aria-label="Switch Pupil">' +
        students.map(function (stu) {
          var isOn = !!(cur && stu.id === cur.id);
          var pic = '';
          try {
            if (paApi && paApi.portraitFor) pic = paApi.portraitFor(stu.id) || '';
            if (!pic && paApi && paApi.headFor) pic = paApi.headFor(stu.id) || '';
            if (!pic && paApi && paApi.imgFor) pic = paApi.imgFor(stu.id) || '';
          } catch (ePic) {}
          if (!pic) pic = stu.avatarUrl || '';
          var avHtml = pic
            ? '<img class="bz-mh-pav" src="' + esc(pic) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
            : '<span class="bz-mh-pav" aria-hidden="true"></span>';
          return '<button type="button" role="option" aria-selected="' + (isOn ? 'true' : 'false') + '" class="bz-mh-pchip' + (isOn ? ' is-on' : '') + '" onclick="ClassroomStore.ui.pickStudent(\'' + esc(stu.id) + '\')">' +
            avHtml +
            '<span class="bz-mh-pname">' + esc(firstName(stu)) + '</span>' +
            '<span class="bz-mh-pcoin">' + shopCoin3dSvg(13) + balance(stu.id) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';
      pupilStripHtml = '<div class="bz-mh-pstrip">' + clsPills + stuChips + '</div>';
    }

    paintStudio(container, '<div class="cs-studio cs-bazaar cs-np-shop cs-mh-v3 mode-' + esc(studioMode) + '"><div class="bz-mh-wrap">' + topLimeBar + pupilStripHtml + mainBody + '</div></div>');
  }

  function renderStudent(container) {
    renderUnifiedStudio(container, 'pupil');
  }

  function giveTargets(v, cls, students) {
    if (v === 'class') return students.map(function (s) { return s.id; });
    if (v.indexOf('group:') === 0) { var g = store.getGroup ? store.getGroup(v.slice(6)) : null; return g ? (g.studentIds || []) : []; }
    if (v.indexOf('pupil:') === 0) return [v.slice(6)];
    return [];
  }

  root.ClassroomStore = {
    cosmetics: { equipped: equippedExtras, equip: equipExtra, buy: buyExtra, give: giveExtra, owned: extraOwned, entry: cosEntry, find: findExtra, setTitles: setTitleItems },
    fund: { get: fundFor, set: setFund, donate: donate, reset: resetFund },
    itemPic: itemPicHtml, refundRetired: refundRetired,
    avatar: { keep: function (sid, id) { var l = avOwnedList(sid); if (l.indexOf(id) < 0) { l.push(id); touchCos(sid); save(); } }, owns: avOwns, state: avState, buy: buyAvatar, items: avItems, price: avPrice, gift: giftBoxes,
      tierOf: tierOfItem, reqLevel: avReqLevel, sets: avatarSets, isNotForSale: isNotForSaleItem,
      wear: function (sid, id, slot) { var P = PA(); return P ? P.wearItem(sid, id, slot) : Promise.resolve(false); } },
    openBox: openBox2, BOX_ODDS: BOX_ODDS, TIERS: TIERS, BOX_INFO: BOX_INFO,
    wishes: { list: function () { return pruneWishes(shopWishes); }, record: recordShopWish, load: loadShopWishes, prune: pruneWishes },
    readyReview: { setItems: function (arr, name) { readyBundleItems = Array.isArray(arr) ? arr : []; readyBundleName = name || 'ready-bundle.json'; readySeenIds = {}; readyStatuses = {}; }, items: function () { return readyBundleItems.slice(); } },
    ui: ui, findUnearned: findUnearned, getTimetable: ui.getTimetable, setTimetable: ui.setTimetable, getCalendar: ui.getCalendar, setCalendar: ui.setCalendar, getCalendarFlag: ui.getCalendarFlag, setCalendarFlag: ui.setCalendarFlag, getBoardGoal: ui.getBoardGoal, setBoardGoal: ui.setBoardGoal, data: data, wallet: wallet, balance: balance, grant: grant, hasGrant: hasGrant, buyItem: buyItem, buyBox: buyBox,
    requestPrivilege: requestPrivilege, decide: decide, cloud: { pull: cloudPull, push: cloudPush, bundleFor: bundleFor, adoptDoc: adoptDoc, stampOf: stampOf, id: CLOUD_ID, state: function () { return cloudState; } }, undoPurchase: undoPurchase, shopItems: shopItems, usedThisWeek: usedThisWeek, realPrizesUsedThisWeek: realPrizesUsedThisWeek, DEFAULTS: DEFAULTS
  };
  root.__csRefreshStatus = function () { var el = document.getElementById('cs-cloud-status'); if (el) el.textContent = cloudLabel(); };
  root.renderClassroomStoreView = function (container) {
    var role = store.getRole ? store.getRole() : 'teacher';
    if (cloudClient() && Date.now() - lastPull > 30000) cloudPull().then(function (c) { if (c && root.renderCurrentView) root.renderCurrentView(); });
    if (role === 'student') renderStudent(container); else renderUnifiedStudio(container, 'teacher');
  };
  root.renderPupilShopView = function (container) {
    if (cloudClient() && Date.now() - lastPull > 30000) cloudPull().then(function (c) { if (c && root.renderCurrentView) root.renderCurrentView(); });
    renderUnifiedStudio(container, 'pupil');
  };
})(typeof window !== 'undefined' ? window : this);
