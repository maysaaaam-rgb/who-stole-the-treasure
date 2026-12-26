/**
 * ENGLISH ADVENTURE ACADEMY — DEEP STORE WALLET & ECONOMY ENGINE (js/store-wallet.js)
 *
 * Pure, testable coin economy & configuration ledger extracted from js/classroom-store.js:
 *  - Coins are separate from XP: balance = max(0, earnedHigh + grants - spent).
 *  - `earnedHigh` is a high-water mark (lowering XP later never takes back coins already earned).
 *  - `grant` clamps negative adjustments at 0 (balances never go negative).
 *  - `ensureStoreData` keeps canonical item prices (15/30/55/85/120), box prices (14/25/50/85),
 *    and Season 2 privileges migrated consistently across devices.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.StoreWallet = api;
    root.boxTierInfo = api.boxTierInfo;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var DEFAULTS = {
    coinsPerXp: 10,
    itemPrices: { common: 15, rare: 30, epic: 55, legendary: 85, mythic: 120 },
    boxPrices: { BRONZE: 14, WOODEN: 25, GILDED: 50, CELESTIAL: 85 },
    privileges: [
      { id: 'p-s2-tv-host',        icon: '🎤', image: 'season2/art/o_star_chair.webp',            badge: 'SEASON 2 · TV SHOW!',     name: 'VIP Host or Star Chair Guest on The Lantern Show!', price: 45,  weeklyLimit: 2, active: true },
      { id: 'p-s2-detective',      icon: '🔦', image: 'season2/art/c_fen.webp',                   badge: 'SEASON 2 · MYSTERY!',     name: 'Lead Detective: Open Today\'s Mystery Clue!',       price: 40,  weeklyLimit: 2, active: true },
      { id: 'p-s2-floor-pick',     icon: '🏆', image: 'season2/art/r_floor_trophy.webp',          badge: 'SEASON 2 · DUEL PASS!',   name: 'First Challenger Pass on Lantern Floor!',           price: 35,  weeklyLimit: 2, active: true },
      { id: 'p-s2-lantern-badge',  icon: '🏮', image: 'season2/art/r_season2_emblem.webp',        badge: 'SEASON 2 · KEEP IT!',     name: 'Season 2 Northern Lights Sticker / Badge',          price: 50,  weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-cat-sticker',       icon: '🐱', image: 'assets/store/prize_cat_stickers.webp',      badge: 'REAL PRIZE · KEEP IT!',   name: '1× Funny Cat Meme Sticker (Pick Your Favourite!)', price: 40,  weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-cat-pack',          icon: '😻', image: 'assets/store/prize_cat_stickers.webp',      badge: 'REAL PRIZE · 3 PACK!',    name: '3× Funny Cat Meme Sticker Pack',                   price: 100, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-topper-mystery',    icon: '🎁', image: 'assets/store/prize_pencil_topper.webp?v=20261221p5',     badge: 'REAL 3D TOY PRIZE!',      name: 'Mystery 3D Cute Pencil Topper (Blind Draw)',       price: 120, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-topper-vip',        icon: '👑', image: 'assets/store/prize_pencil_topper.webp?v=20261221p5',     badge: 'VIP REAL 3D PRIZE!',      name: 'VIP Choice 3D Cute Pencil Topper (Pick Any One!)', price: 160, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-shaker-sticker',    icon: '🚚', image: 'assets/store/prize_shaker_stickers.webp?v=20261221p5',   badge: 'REAL 3D SHAKER · 5 LEFT!', name: '1× 3D Confetti Shaker Vehicle Sticker (Bus, Van or Car)', price: 105, weeklyLimit: 1, coinsOnly: true, boxOnly: false, boxTier: 'CELESTIAL', rarity: 'legendary', active: true },
      { id: 'p-phone-eraser',      icon: '📱', image: 'assets/store/prize_phone_eraser.webp?v=20261221p5',      badge: 'REAL PRIZE · 6 LEFT!',     name: '1× Smartphone Eraser (Pick: Black, Red, Blue or White!)', price: 135, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-sculpted-eraser',   icon: '🦩', image: 'assets/store/prize_flamingo_unicorn.webp?v=20261221p5',  badge: 'REAL 3D PRIZE · 2 LEFT!',  name: '1× 3D Flamingo or Moon-Unicorn Eraser',                  price: 165, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-pastel-pouch',      icon: '🎀', image: 'assets/store/prize_pastel_pouch.webp?v=20261221p5',      badge: 'GRAND PRIZE · ONLY 1!',    name: 'Pastel Pink Mini Pouch / Card Holder (Limited Edition)', price: 195, weeklyLimit: 1, coinsOnly: true, active: true },
      { id: 'p-astro-highlighter', icon: '🚀', image: 'assets/store/prize_astro_highlighter.webp', badge: 'LEGENDARY BOX ONLY!',     name: '1× 3D Astronaut Pastel Highlighter Pen',           price: 0,   weeklyLimit: 1, coinsOnly: true, boxOnly: true, boxTier: 'CELESTIAL', rarity: 'legendary', active: true },
      { id: 'p-song', icon: '🎵', name: 'Choose the warm-up song', price: 40, weeklyLimit: 2, active: true },
      { id: 'p-seat', icon: '🪑', name: 'Sit anywhere for one lesson', price: 30, weeklyLimit: 2, active: true },
      { id: 'p-helper', icon: '🧑‍🏫', name: "Be the teacher's helper", price: 50, weeklyLimit: 1, active: true },
      { id: 'p-game', icon: '🎲', name: 'Pick the next game', price: 60, weeklyLimit: 1, active: true },
      { id: 'p-dj', icon: '🎧', name: 'Class DJ for 5 minutes', price: 70, weeklyLimit: 1, active: true },
      { id: 'p-sticker', icon: '🌟', name: 'Special sticker', price: 35, weeklyLimit: 2, active: true },
      { id: 'p-hwpass', icon: '🎟️', name: 'Homework pass (one small task)', price: 150, weeklyLimit: 1, active: true }
    ]
  };

  var SELL_CATEGORIES = ['hat', 'glasses', 'accessory', 'backpack', 'clothing', 'background', 'aura', 'body', 'creature', 'pet', 'trail'];
  var TIERS = ['BRONZE', 'WOODEN', 'GILDED', 'CELESTIAL'];
  var BOX_INFO = {
    BRONZE:    { name: 'Bronze Box',  icon: '🥉', pill: 'tier-bronze',    color: '#c2783e', text: '#fdba74', title: 'Little Treasure',   blurb: 'A small surprise for a few coins.',                  odds: 'Common items, small prizes, a few coins' },
    WOODEN:    { name: 'Silver Box',  icon: '🥈', pill: 'tier-wooden',    color: '#cbd5e1', text: '#e2e8f0', title: 'Silver Strongbox',  blurb: 'Good prizes: items, sounds, titles, free rewards.',  odds: 'Items, sounds, titles, free rewards or coins' },
    GILDED:    { name: 'Gold Box',    icon: '🥇', pill: 'tier-gilded',    color: '#eab308', text: '#fef08a', title: 'Golden Reliquary',  blurb: 'Rare and epic items, sometimes a legendary.',                    odds: 'Rare and epic prizes, free rewards, big coins' },
    CELESTIAL: { name: 'Diamond Box', icon: '💎', pill: 'tier-celestial', color: '#22d3ee', text: '#cffafe', title: 'Legendary Vault',     blurb: 'Epic & Legendary items + exclusive 3D Astronaut Pen & 3D Truck/Bus Shaker!', odds: 'Epic & Legendary items, exclusive 3D Astronaut Pen & 3D Shaker Stickers, jackpots' }
  };
  var BOX_INK = { BRONZE: '#9a4f1c', WOODEN: '#475569', GILDED: '#a16207', CELESTIAL: '#0e7490' };
  var RARITY_COLOR = { common: '#64748b', rare: '#16a34a', epic: '#7c3aed', legendary: '#d97706', mythic: '#e11d48' };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid(p) { return p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }

  function boxTierInfo(tier) {
    var t = String(tier || '').toUpperCase();
    var alias = { SILVER: 'WOODEN', GOLD: 'GILDED', DIAMOND: 'CELESTIAL' };
    return BOX_INFO[alias[t] || t] || BOX_INFO.WOODEN;
  }

  function ensureStoreData(state) {
    if (!state.classroomStore || typeof state.classroomStore !== 'object') state.classroomStore = {};
    var d = state.classroomStore;
    if (!d.wallets) d.wallets = {};
    if (!Array.isArray(d.requests)) d.requests = [];
    if (!Array.isArray(d.purchases)) d.purchases = [];
    var freshCfg = !d.config;
    if (!d.config) d.config = clone(DEFAULTS);
    var c = d.config;
    c.itemPrices = Object.assign({}, DEFAULTS.itemPrices, c.itemPrices || {});
    var hadBronze = !!(c.boxPrices && c.boxPrices.BRONZE);
    c.boxPrices = Object.assign({}, DEFAULTS.boxPrices, c.boxPrices || {});
    if (!hadBronze) c.boxPrices.BRONZE = Math.max(1, Math.round(c.boxPrices.WOODEN / 2));
    if (!Array.isArray(c.privileges)) c.privileges = clone(DEFAULTS.privileges);
    if (!c.physicalPrizesV1) {
      var existingIds = c.privileges.map(function (p) { return p.id; });
      DEFAULTS.privileges.filter(function (p) { return p.coinsOnly && !p.boxOnly && existingIds.indexOf(p.id) === -1; }).reverse().forEach(function (p) {
        c.privileges.unshift(clone(p));
      });
      c.privileges.forEach(function (p) {
        var def = DEFAULTS.privileges.filter(function (dp) { return dp.id === p.id; })[0];
        if (def && def.coinsOnly) { p.image = def.image; p.badge = def.badge; p.coinsOnly = true; }
      });
      c.physicalPrizesV1 = 1;
    }
    if (!c.physicalPrizesV2) {
      var P2 = { 'p-cat-sticker': [120, 40], 'p-cat-pack': [280, 100], 'p-topper-mystery': [300, 120], 'p-topper-vip': [400, 160] };
      c.privileges.forEach(function (p) { var x = P2[p.id]; if (x && Number(p.price) === x[0]) p.price = x[1]; });
      c.physicalPrizesV2 = 1;
    }
    if (!c.physicalPrizesV4) {
      ['p-shaker-sticker', 'p-astro-highlighter'].forEach(function (nid) {
        var nd = DEFAULTS.privileges.filter(function (dp) { return dp.id === nid; })[0];
        var ex = c.privileges.filter(function (p) { return p.id === nid; })[0];
        if (ex && nd) { Object.assign(ex, clone(nd)); }
        else if (nd) { c.privileges.push(clone(nd)); }
      });
      c.physicalPrizesV3 = 1; c.physicalPrizesV4 = 1;
      if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.physicalPrizesV5) {
      ['p-pastel-pouch', 'p-sculpted-eraser', 'p-phone-eraser', 'p-shaker-sticker', 'p-topper-mystery', 'p-topper-vip'].forEach(function (nid) {
        var nd = DEFAULTS.privileges.filter(function (dp) { return dp.id === nid; })[0];
        if (!nd) return;
        var ex = c.privileges.filter(function (p) { return p.id === nid; })[0];
        if (ex) {
          if (nid === 'p-topper-mystery' || nid === 'p-topper-vip') {
            ex.image = nd.image;
          } else {
            Object.assign(ex, clone(nd));
          }
        } else {
          c.privileges.unshift(clone(nd));
        }
      });
      c.physicalPrizesV5 = 1;
      if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.season2PrizesV1) {
      ['p-s2-lantern-badge', 'p-s2-floor-pick', 'p-s2-detective', 'p-s2-tv-host'].forEach(function (nid) {
        var nd = DEFAULTS.privileges.filter(function (dp) { return dp.id === nid; })[0];
        if (nd && !c.privileges.some(function (p) { return p.id === nid; })) c.privileges.unshift(clone(nd));
      });
      c.season2PrizesV1 = 1;
      if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.coinsPerXp) c.coinsPerXp = DEFAULTS.coinsPerXp;
    if (!c.balanceV1) {
      var BOX = { BRONZE: 8, WOODEN: 15, GILDED: 30, CELESTIAL: 60 }, PRIV = { 'p-song': 15, 'p-seat': 15, 'p-sticker': 15, 'p-helper': 20, 'p-game': 20, 'p-dj': 30, 'p-hwpass': 40 };
      Object.keys(BOX).forEach(function (k) { c.boxPrices[k] = Math.max(Number(c.boxPrices[k]) || 0, BOX[k]); });
      c.privileges.forEach(function (pv) { if (PRIV[pv.id]) pv.price = Math.max(Number(pv.price) || 0, PRIV[pv.id]); });
      c.balanceV1 = 1; if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.balanceV2) {
      c.itemPrices = Object.assign({}, DEFAULTS.itemPrices); c.balanceV2 = 1; if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.itemPrices.mythic) c.itemPrices.mythic = DEFAULTS.itemPrices.mythic;
    if (!c.priceV3) {
      c.itemPrices = { common: 20, rare: 40, epic: 80, legendary: 150, mythic: 250 };
      c.priceV3 = 1; if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.priceV5) {
      c.itemPrices = { common: 15, rare: 30, epic: 55, legendary: 85, mythic: 120 };
      c.boxPrices = { BRONZE: 14, WOODEN: 25, GILDED: 50, CELESTIAL: 85 };
      c.priceV4 = 1; c.priceV5 = 1; c.priceV6 = 1; c.updatedAt = Date.now();
    }
    if (!c.priceV6) {
      c.itemPrices = { common: 15, rare: 30, epic: 55, legendary: 85, mythic: 120 };
      c.priceV6 = 1;
      if (!freshCfg) c.updatedAt = Date.now();
    }
    if (freshCfg) c.updatedAt = 0;
    if (!c.boardGoals || typeof c.boardGoals !== 'object') c.boardGoals = {};
    if (!c.goalEconomyV1) {
      Object.keys(c.boardGoals).forEach(function (cid) {
        var g = c.boardGoals[cid];
        if (!g || typeof g !== 'object') return;
        g.bonus = 0;
        if (/10 coins for everyone/i.test(String(g.label || ''))) g.label = 'Extra play time';
      });
      (c.privileges || []).forEach(function (pv) {
        if (pv && (pv.id === 'p-s2-lantern-badge' || pv.id === 'p-cat-sticker')) pv.weeklyLimit = 1;
      });
      c.goalEconomyV1 = 1;
      if (!freshCfg) c.updatedAt = Date.now();
    }
    if (!c.partyFunds || typeof c.partyFunds !== 'object') c.partyFunds = {};
    if (!c.off || typeof c.off !== 'object') c.off = {};
    ['tabs', 'cats', 'boxes'].forEach(function (k) { if (!c.off[k] || typeof c.off[k] !== 'object') c.off[k] = {}; });
    if (!d.cosmetics || typeof d.cosmetics !== 'object') d.cosmetics = {};
    if (!d.worksheets || typeof d.worksheets !== 'object') d.worksheets = {};
    if (!d.challenges || typeof d.challenges !== 'object') d.challenges = {};
    if (!d.boxPity || typeof d.boxPity !== 'object') d.boxPity = {};
    return d;
  }

  function createWalletService(deps) {
    var getState = deps.getState;
    var getStudentTotalXP = deps.getStudentTotalXP || function () { return 0; };
    var getExtraCoins = deps.getExtraCoins || function () { return 0; };
    var onSave = deps.onSave || function () {};

    function data() {
      return ensureStoreData(getState());
    }

    function wallet(studentId) {
      var d = data();
      var w = d.wallets[studentId];
      if (!w) { w = d.wallets[studentId] = { earnedHigh: 0, grants: 0, spent: 0, ledger: [] }; }
      var xp = Number(getStudentTotalXP(studentId)) || 0;
      var earned = Math.floor(xp / d.config.coinsPerXp);
      if (earned > w.earnedHigh) w.earnedHigh = earned;
      return w;
    }

    function balance(studentId) {
      var w = wallet(studentId);
      return Math.max(0, w.earnedHigh + w.grants - w.spent + (Number(getExtraCoins(studentId)) || 0));   // extra = clubhouse lines (js/club-lines.js)
    }

    function log(w, delta, type, reason, ref) {
      w.ledger.unshift({ id: uid('l'), ts: new Date().toISOString(), delta: delta, type: type, reason: reason, ref: ref || null });
      if (w.ledger.length > 200) w.ledger.length = 200;
    }

    function hasGrant(studentId, needle, sinceTs) {
      var w = data().wallets[studentId];
      if (!w || !Array.isArray(w.ledger)) return false;
      var n = String(needle || ''), minTs = Number(sinceTs) || 0;
      return w.ledger.some(function (l) {
        if (!l || l.type !== 'grant' || (Number(l.delta) || 0) <= 0) return false;
        if (minTs && new Date(l.ts).getTime() < minTs) return false;
        return String(l.reason || '').indexOf(n) !== -1;
      });
    }

    function grant(studentId, amount, reason) {
      amount = Math.round(Number(amount) || 0);
      if (!amount) return { success: false, error: 'Enter a number of coins' };
      var w = wallet(studentId), bal = balance(studentId);
      if (amount < 0 && -amount > bal) amount = -bal;
      if (!amount) return { success: false, error: 'This student has no coins to take' };
      w.grants += amount;
      log(w, amount, amount > 0 ? 'grant' : 'take', reason || (amount > 0 ? 'Teacher gave coins' : 'Teacher took coins'));
      onSave();
      return { success: true, amount: amount, balance: balance(studentId) };
    }

    function spend(studentId, amount, type, reason, ref) {
      var w = wallet(studentId);
      w.spent += amount;
      log(w, -amount, type, reason, ref);
    }

    function refund(studentId, amount, reason, ref) {
      var w = wallet(studentId);
      w.spent = Math.max(0, w.spent - amount);
      log(w, amount, 'refund', reason, ref);
    }

    function itemPrice(item) {
      var cfg = data().config;
      return (item && cfg.itemPrices[item.rarity]) || cfg.itemPrices.common;
    }

    return {
      data: data,
      wallet: wallet,
      balance: balance,
      log: log,
      hasGrant: hasGrant,
      grant: grant,
      spend: spend,
      refund: refund,
      itemPrice: itemPrice
    };
  }

  return {
    DEFAULTS: DEFAULTS,
    SELL_CATEGORIES: SELL_CATEGORIES,
    TIERS: TIERS,
    BOX_INFO: BOX_INFO,
    BOX_INK: BOX_INK,
    RARITY_COLOR: RARITY_COLOR,
    boxTierInfo: boxTierInfo,
    ensureStoreData: ensureStoreData,
    createWalletService: createWalletService
  };
});
