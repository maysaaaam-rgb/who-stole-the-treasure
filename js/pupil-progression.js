/**
 * ENGLISH ADVENTURE ACADEMY — DEEP PUPIL PROGRESSION & OWNERSHIP MODULE (js/pupil-progression.js)
 *
 * Single source of truth for:
 *   1. 10-Rank progression table (`RANKS`) and 5-tier Boutique stalls (`SHOP_TIERS`)
 *   2. Canonical Rarity Gates (`ITEM_LEVEL_BY_RARITY`: 1 / 3 / 5 / 7 / 9) and `EFFECT_LEVEL` (3)
 *   3. Seasonal item rules (`isItemInSeason`: Halloween Oct 1 – Nov 7)
 *   4. Non-circular `resolveItemOwnership(sources, itemId, equivalents)`
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PupilProgression = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var RANKS = [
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

  var ITEM_LEVEL_BY_RARITY = {
    common: 1,
    rare: 3,
    epic: 5,
    legendary: 7,
    mythic: 9
  };

  var EFFECT_LEVEL = 3;

  var SHOP_TIERS = [
    { level: 1, key: 'common',    name: 'Starter',    rankName: 'Deckhand',    price: 15,  color: '#1F8A8A', ink: '#0F5257', tagline: 'Ready from Day 1' },
    { level: 3, key: 'rare',      name: 'Explorer',   rankName: 'Explorer',    price: 30,  color: '#1D6FD8', ink: '#144B96', tagline: 'Cool adventure gear' },
    { level: 5, key: 'epic',      name: 'Adventurer', rankName: 'Trailblazer', price: 55,  color: '#7C3AED', ink: '#5521B5', tagline: 'Bold hero outfits' },
    { level: 7, key: 'legendary', name: 'Legend',     rankName: 'Navigator',   price: 85,  color: '#B45309', ink: '#78350F', tagline: 'Rare royal treasures' },
    { level: 9, key: 'mythic',    name: 'Mythic',     rankName: 'Captain',     price: 120, color: '#BE185D', ink: '#831843', tagline: 'Grand Island dreams' }
  ];

  var SEASON_HALLOWEEN = /^(pet-hal-|cs-(witch|vamp|mummy|ghost-aura|pumpkin|skeleton|spider))/;

  function rankFor(xp) {
    var val = Math.max(0, Number(xp) || 0);
    var cur = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) {
      if (val >= RANKS[i].xp) cur = RANKS[i];
    }
    var next = RANKS[cur.level] || null;
    var span = next ? Math.max(1, next.xp - cur.xp) : 1;
    var pct = next ? Math.max(0, Math.min(100, Math.round(((val - cur.xp) / span) * 100))) : 100;
    return {
      level: cur.level,
      name: cur.name,
      xp: val,
      minXp: cur.xp,
      next: next,
      xpToNext: next ? Math.max(0, next.xp - val) : 0,
      pct: pct
    };
  }

  function nextShopTierFor(xp) {
    var cur = rankFor(xp);
    if (cur.level >= 9) return null;
    var nextTier = null;
    for (var i = 0; i < SHOP_TIERS.length; i++) {
      if (SHOP_TIERS[i].level > cur.level) { nextTier = SHOP_TIERS[i]; break; }
    }
    if (!nextTier) return null;
    var targetRank = RANKS.find(function (r) { return r.level === nextTier.level; });
    var prevTier = SHOP_TIERS[0];
    for (var j = 0; j < SHOP_TIERS.length; j++) {
      if (SHOP_TIERS[j].level <= cur.level) prevTier = SHOP_TIERS[j];
    }
    var prevRank = RANKS.find(function (r) { return r.level === prevTier.level; });
    var targetXp = targetRank ? targetRank.xp : 0;
    var baseXp = prevRank ? prevRank.xp : 0;
    return {
      tier: nextTier,
      xpNeeded: Math.max(0, targetXp - cur.xp),
      pct: Math.max(0, Math.min(100, Math.round(((cur.xp - baseXp) / Math.max(1, targetXp - baseXp)) * 100))),
      currentLevel: cur.level
    };
  }

  function requiredLevelForItem(item) {
    if (!item || item.free) return 1;
    if (item.shopLevel) return Number(item.shopLevel) || 1;
    var explicit = (item.unlockRequirement && item.unlockRequirement.level) || item.unlockLevel || 1;
    var byRarity = ITEM_LEVEL_BY_RARITY[item.rarity] || 1;
    var isLevelReward = !item.unlockType || item.unlockType === 'level';
    var req = isLevelReward ? explicit : Math.max(explicit, byRarity);
    if (item.slot === 'aura' || item.category === 'aura') {
      req = Math.max(req, EFFECT_LEVEL);
    }
    return req;
  }

  function isItemInSeason(item, nowDate) {
    if (!item || !SEASON_HALLOWEEN.test(String(item.id || ''))) return true;
    var d = nowDate instanceof Date ? nowDate : new Date();
    var m = d.getMonth(); // 9 = October, 10 = November
    return m === 9 || (m === 10 && d.getDate() <= 7);
  }

  function resolveItemOwnership(sources, itemId, equivalents) {
    if (!itemId || itemId === 'none' || !sources) return false;
    var checkIds = [String(itemId)];
    if (Array.isArray(equivalents)) {
      for (var e = 0; e < equivalents.length; e++) {
        if (equivalents[e]) checkIds.push(String(equivalents[e]));
      }
    }
    var hasAny = function (arr) {
      if (!Array.isArray(arr)) return false;
      for (var i = 0; i < arr.length; i++) {
        var val = arr[i];
        var id = typeof val === 'string' ? val : (val && (val.itemId || val.id || val.refId));
        if (id && checkIds.indexOf(String(id)) !== -1) return true;
      }
      return false;
    };

    if (hasAny(sources.avatarOwned)) return true;
    if (hasAny(sources.unlockedItems)) return true;
    if (hasAny(sources.inventory)) return true;
    if (hasAny(sources.cosmeticsOwned)) return true;

    if (sources.approvedWear && typeof sources.approvedWear === 'object') {
      var wearKeys = Object.keys(sources.approvedWear);
      for (var k = 0; k < wearKeys.length; k++) {
        if (checkIds.indexOf(String(sources.approvedWear[wearKeys[k]])) !== -1) return true;
      }
    }
    if (sources.monsterEquipped && typeof sources.monsterEquipped === 'object') {
      var eqKeys = Object.keys(sources.monsterEquipped);
      for (var m = 0; m < eqKeys.length; m++) {
        if (checkIds.indexOf(String(sources.monsterEquipped[eqKeys[m]])) !== -1) return true;
      }
    }
    return false;
  }

  return {
    RANKS: RANKS,
    ITEM_LEVEL_BY_RARITY: ITEM_LEVEL_BY_RARITY,
    EFFECT_LEVEL: EFFECT_LEVEL,
    SHOP_TIERS: SHOP_TIERS,
    SEASON_HALLOWEEN: SEASON_HALLOWEEN,
    rankFor: rankFor,
    nextShopTierFor: nextShopTierFor,
    requiredLevelForItem: requiredLevelForItem,
    isItemInSeason: isItemInSeason,
    resolveItemOwnership: resolveItemOwnership
  };
});
