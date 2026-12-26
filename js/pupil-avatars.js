/* Pupil avatars (v2)
 * A cartoon kid made of layers: body by skin tone (public, generic) + T-shirt colour
 * + the pupil's own cartoon head (PRIVATE: Supabase bucket "pupil-avatars", teacher only)
 * + 124 shop clothes, trousers, shoes, wigs, hats, glasses, backpacks, and held items
 *   drawn on the same frame (assets/avatars/wear/).
 *
 * Nothing about a real pupil is ever stored in the public site: heads and choices live only in
 * the private bucket (heads/<studentId>.webp and avatars.json). Pictures are composed in memory.
 *
 * Teacher switch: Monsters / Avatars on the Class Board. A pupil without an approved avatar
 * keeps their monster.
 */
(function (root) {
  'use strict';

  var BUCKET = 'pupil-avatars';
  var LOOK_KEY = 'eaa_board_look';
  var BASE = (root.EAA_AVATAR_BASE || 'assets/avatars/');   // Practice Island loads this file from island/ and sets '../assets/avatars/'
  var ASSET_V = '?v=52';
  function withVer(u) { return !u ? '' : (u.indexOf('?') >= 0 || /^data:/i.test(u) ? u : (u + ASSET_V)); }
  var IS_LOCAL_DEV = (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(location.hostname || ''));
  var FALLBACK_TONES = [{ id: 'auto', name: 'Match face', bg: '#f4c7a6' }, { id: 'light', name: 'Light', bg: '#f6d2b8' }, { id: 'medium', name: 'Medium', bg: '#e3b289' }, { id: 'tan', name: 'Tan', bg: '#c6895a' }, { id: 'dark', name: 'Dark', bg: '#8a5534' }];
  var FALLBACK_STANCES = [{ id: 'stand', name: 'Stand', icon: '🧍' }, { id: 'wave', name: 'Wave', icon: '👋' }, { id: 'cheer', name: 'Cheer', icon: '🙌' }];
  var FALLBACK_TEES = ['#38bdf8', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
  var CAT, TONES, TONE_PRESET_RGB, STANCES, TEES, HEAD_SIZE_FIX, CATALOG, AVATAR_SETS, NEW_ITEM_IDS, SET_BY_ITEM, EXPLICIT_RARITY,
      WIG_LIKE, FITTED_HATS, EYE_ALIGNED_WEAR, CROWN_PERCHED_HATS, FOREHEAD_BANDS, VNECK_TOPS, CHEST_SHADOW_ITEMS, FULL_BODY_SUITS,
      DRAPED_ROBES, TORSO_ONLY_TOPS, OPEN_FRONT_TOPS, GLOVED_SUITS, SHORT_SLEEVES, THREE_QUARTER_SLEEVES, POSED_FULL_HANDS,
      WAVE_LEFT_BAKED_HAND, WAVE_LEFT_STAND_BARE, NO_ARM_SKIN_GRADE, RIGHT_HAND_PROPS, STAFF_PROPS, ARM_CUTOUT_ARMORS, UPRIGHT_PROPS,
      FREE_STARTER_ITEMS, SLOT_BY_ITEM, POSED_TOPS, HAND_HELD_PROPS, SHOULDER_COMPANIONS, CAPE_CLASP_ITEMS, STAND_CUTOUT_BACK_ITEMS,
      MONSTER_TO_AVATAR_EQUIV, AVATAR_TO_MONSTER_EQUIV, AURA_ART, ITEM_NAMES, BUILTIN_HEADS, BUILTIN_EMOTIONS,
      PIXAR_SKINS, PIXAR_SKIN_BY_ID, ACTIVE_SHOP_SLOTS;

  function applyCatalog(cat) {
    CAT = cat || root.PupilAvatarsCatalog || {};
    TONES = (Array.isArray(CAT.TONES) && CAT.TONES.length) ? CAT.TONES : FALLBACK_TONES;
    TONE_PRESET_RGB = CAT.TONE_PRESET_RGB || {};
    STANCES = (Array.isArray(CAT.STANCES) && CAT.STANCES.length) ? CAT.STANCES : FALLBACK_STANCES;
    TEES = (Array.isArray(CAT.TEES) && CAT.TEES.length) ? CAT.TEES : FALLBACK_TEES;
    HEAD_SIZE_FIX = CAT.HEAD_SIZE_FIX || {};
    CATALOG = Array.isArray(CAT.CATALOG) ? CAT.CATALOG : [];
    AVATAR_SETS = Array.isArray(CAT.AVATAR_SETS) ? CAT.AVATAR_SETS : [];
    NEW_ITEM_IDS = CAT.NEW_ITEM_IDS || {};
    SET_BY_ITEM = CAT.SET_BY_ITEM || {};
    EXPLICIT_RARITY = CAT.EXPLICIT_RARITY || {};
    WIG_LIKE = CAT.WIG_LIKE || {};
    FITTED_HATS = CAT.FITTED_HATS || {};
    EYE_ALIGNED_WEAR = CAT.EYE_ALIGNED_WEAR || {};
    CROWN_PERCHED_HATS = CAT.CROWN_PERCHED_HATS || {};
    FOREHEAD_BANDS = CAT.FOREHEAD_BANDS || {};
    VNECK_TOPS = CAT.VNECK_TOPS || {};
    CHEST_SHADOW_ITEMS = CAT.CHEST_SHADOW_ITEMS || {};
    FULL_BODY_SUITS = CAT.FULL_BODY_SUITS || {};
    DRAPED_ROBES = CAT.DRAPED_ROBES || {};
    TORSO_ONLY_TOPS = CAT.TORSO_ONLY_TOPS || {};
    OPEN_FRONT_TOPS = CAT.OPEN_FRONT_TOPS || {};
    GLOVED_SUITS = CAT.GLOVED_SUITS || {};
    SHORT_SLEEVES = CAT.SHORT_SLEEVES || {};
    THREE_QUARTER_SLEEVES = CAT.THREE_QUARTER_SLEEVES || {};
    POSED_FULL_HANDS = CAT.POSED_FULL_HANDS || {};
    WAVE_LEFT_BAKED_HAND = CAT.WAVE_LEFT_BAKED_HAND || {};
    WAVE_LEFT_STAND_BARE = CAT.WAVE_LEFT_STAND_BARE || {};
    NO_ARM_SKIN_GRADE = CAT.NO_ARM_SKIN_GRADE || {};
    RIGHT_HAND_PROPS = CAT.RIGHT_HAND_PROPS || {};
    STAFF_PROPS = CAT.STAFF_PROPS || {};
    ARM_CUTOUT_ARMORS = CAT.ARM_CUTOUT_ARMORS || {};
    UPRIGHT_PROPS = CAT.UPRIGHT_PROPS || {};
    FREE_STARTER_ITEMS = CAT.FREE_STARTER_ITEMS || {};
    SLOT_BY_ITEM = CAT.SLOT_BY_ITEM || {};
    POSED_TOPS = CAT.POSED_TOPS || {};
    HAND_HELD_PROPS = CAT.HAND_HELD_PROPS || {};
    SHOULDER_COMPANIONS = CAT.SHOULDER_COMPANIONS || {};
    CAPE_CLASP_ITEMS = CAT.CAPE_CLASP_ITEMS || {};
    STAND_CUTOUT_BACK_ITEMS = CAT.STAND_CUTOUT_BACK_ITEMS || {};
    MONSTER_TO_AVATAR_EQUIV = CAT.MONSTER_TO_AVATAR_EQUIV || {};
    AVATAR_TO_MONSTER_EQUIV = CAT.AVATAR_TO_MONSTER_EQUIV || {};
    AURA_ART = CAT.AURA_ART || {};
    ITEM_NAMES = CAT.ITEM_NAMES || {};
    BUILTIN_HEADS = Array.isArray(CAT.BUILTIN_HEADS) ? CAT.BUILTIN_HEADS : [];
    BUILTIN_EMOTIONS = CAT.BUILTIN_EMOTIONS || {};
    PIXAR_SKINS = Array.isArray(CAT.PIXAR_SKINS) ? CAT.PIXAR_SKINS : [];
    PIXAR_SKIN_BY_ID = CAT.PIXAR_SKIN_BY_ID || {};
    ACTIVE_SHOP_SLOTS = { aura: 1, pet: 1 };
    if (typeof api !== 'undefined' && api) {
      api.tones = TONES; api.tees = TEES; api.stances = STANCES;
      api.SETS = AVATAR_SETS; api.SKINS = PIXAR_SKINS; api.NEW_ITEM_IDS = NEW_ITEM_IDS; api.catalog = CATALOG;
    }
  }
  applyCatalog(root.PupilAvatarsCatalog);

  var catalogLoadPromise = null;
  function ensureCatalog() {
    if (root.PupilAvatarsCatalog && Array.isArray(root.PupilAvatarsCatalog.CATALOG) && root.PupilAvatarsCatalog.CATALOG.length) {
      applyCatalog(root.PupilAvatarsCatalog);
      return Promise.resolve(root.PupilAvatarsCatalog);
    }
    if (catalogLoadPromise) return catalogLoadPromise;
    if (typeof document === 'undefined' || !document.createElement) return Promise.resolve(CAT);
    catalogLoadPromise = new Promise(function (resolve) {
      var mPre = BASE.match(/^(\.\.\/)+/);
      var prefix = mPre ? mPre[0] : '';
      var s = document.createElement('script');
      s.src = prefix + 'js/pupil-avatars-catalog.js?v=20261220u10';
      s.async = false;
      var done = function () {
        if (root.PupilAvatarsCatalog) applyCatalog(root.PupilAvatarsCatalog);
        resolve(CAT);
      };
      s.onload = done;
      s.onerror = done;
      (document.head || document.documentElement).appendChild(s);
    });
    return catalogLoadPromise;
  }

  // Frame: body art is 512x768, rendered at 8–10yo kid proportions (compact vertical stature + balanced head-to-body ratio).
  var BODY_W = 512, BODY_H = 768, BODY_DRAW_H = 716;
  var BODY_VSCALE = BODY_DRAW_H / BODY_H;
  var HEAD = 332;          // balanced Pixar kid head size with gentle normalization
  function headFix(id) { return HEAD_SIZE_FIX[String(id || '')] || 1; }
  var CHIN = 0.78;         // nominal chin anchor (refined per head in analyzeHead)
  var NECK_Y = 93;         // chin landing point in 512x768 body space (short, natural kid neck)
  var NECK_DRAW_Y = Math.round(NECK_Y * BODY_VSCALE);
  var PAD = Math.ceil(HEAD * 1.12 * 0.83 - NECK_DRAW_Y) + 20; // headroom for normalized heads + tall hats + outline
  var PAD_BOTTOM = 34;     // room below sneakers for the Sunny Adventure-Park 3D toy pedestal disc
  var OUT_SCALE = 0.75;    // final picture is 384 wide

  function auraUrl(id) { return id ? (BASE + 'aura/' + (AURA_ART[id] || id) + '.webp' + ASSET_V) : ''; }
  var CUSTOM_PIXAR_SKINS = {}; // Future per-student unlocked skin overrides: '<studentId>__<skinId>': true
  function skinUrl(skinId, studentId) {
    if (!skinId) return '';
    if (studentId && CUSTOM_PIXAR_SKINS[studentId + '__' + skinId]) {
      return BASE + 'skins/custom/' + studentId + '__' + skinId + '.webp' + ASSET_V;
    }
    return BASE + 'skins/' + skinId + '.webp' + ASSET_V;
  }
  var EXTRA_PETS = {};
  function petById(id) {
    if (!id || id === 'none') return null;
    if (EXTRA_PETS[id]) return EXTRA_PETS[id];
    try { return (root.MonsterPets && root.MonsterPets.byId) ? root.MonsterPets.byId(id) : null; } catch (e) { return null; }
  }
  function petImageUrl(id, pose) {
    var mPet = BASE.match(/^(\.\.\/)+/);
    var pfx = mPet ? mPet[0] : '';
    var p = petById(id);
    var rel = '';
    if (p) {
      if (p.poses) {
        if (pose === 'wave' && p.poses.wave) rel = p.poses.wave;
        else if (pose === 'cheer' && (p.poses.cheer || p.poses.jump)) rel = p.poses.cheer || p.poses.jump;
        else if (p.poses.idle) rel = p.poses.idle;
      }
      if (!rel && p.imageSrc) rel = p.imageSrc;
    }
    if (!rel && String(id || '').indexOf('pet-') === 0) {
      rel = 'assets/monsters/pets/' + id + '.png';
    }
    if (!rel) return '';
    if (/^(data:|https?:|\/|\.\.\/)/i.test(rel)) return rel;
    return pfx + rel;
  }
  function pickerCategories(studentId) {
    var pets = (root.MonsterPets && Array.isArray(root.MonsterPets.items)) ? root.MonsterPets.items : [];
    var visiblePets = pets.concat(Object.keys(EXTRA_PETS).map(function (k) { return EXTRA_PETS[k]; })).filter(function (p) {
      if (!p || !p.id) return false;
      return !p.notForSale || (studentId && studentOwnsItem(studentId, p.id));
    });
    if (!visiblePets.length) return CATALOG;
    return CATALOG.concat([{
      key: 'pet',
      label: '🐾 Pet Buddies',
      isPet: true,
      items: visiblePets.map(function (p) { return p.id; })
    }]);
  }
  function allItemCount() {
    return pickerCategories(null).reduce(function (n, c) { return n + (c.items ? c.items.length : 0); }, 0);
  }
  function inClassMode() {
    try { return !!(root.ClassMode && root.ClassMode.on && root.ClassMode.on()); } catch (e) { return false; }
  }
  function prettyName(id) { return CAT.prettyName ? CAT.prettyName(id, petById) : String(id || ''); }

  var data = { approved: {}, pending: {}, removed: {}, settings: { lockMode: 'earned' } };
  var headB64 = {};        // stem -> data:image/webp;base64,... (teacher-locked cloud sync)
  var heads = {};          // studentId -> HTMLImageElement (memory only)
  var emotionHeads = {};   // stem (studentId-laugh / -wink) -> HTMLImageElement
  var composed = {};       // studentId -> data URL
  var composedEmotion = {};// studentId:kind -> data URL
  var emotionTimers = {};  // studentId -> timeout handle
  var imgCache = {};       // url -> Promise<Image>
  var wear = null;         // manifest of shop clothes made for avatars
  var state = 'idle';      // idle | loading | ready | nostore | error
  var lastError = '';
  var SYNC_ROW_ID = 'class-pupil-avatars';
  var LOCAL_KEY = 'eaa_pupil_avatars_v2';
  var headInfoCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var gradedBodyCache = {};
  var gradedLegCache = {};
  var gradedTopCache = {};
  var bodyRefRgb = null;

  function client() { return root.AdventureSupabase && root.AdventureSupabase.client ? root.AdventureSupabase.client : null; }
  function store() { return root.schoolStore || root.SchoolStore || null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function firstName(st) { if (st && window.EAAPupilName) return window.EAAPupilName(st); return st ? (st.firstName || String(st.name || '').split(' ')[0] || 'Pupil') : 'Pupil'; }

  // Monsters are hidden on the platform (11 Nov 2026). Monster levels still run quietly for unlocks.
  function monstersHidden() { return root.EAA_HIDE_MONSTERS !== false; }
  function mode() { if (monstersHidden()) return 'avatars'; try { return localStorage.getItem(LOOK_KEY) === 'avatars' ? 'avatars' : 'monsters'; } catch (e) { return 'monsters'; } }
  function on() { return mode() === 'avatars'; }
  function setMode(m) {
    try { localStorage.setItem(LOOK_KEY, m === 'avatars' ? 'avatars' : 'monsters'); } catch (e) { /* private mode */ }
    if (m === 'avatars' && state === 'idle') load();
    rerender();
  }
  function lockMode() {
    var st = store();
    var csLock = st && st.state && st.state.classroomStore && st.state.classroomStore.config && st.state.classroomStore.config.lockMode;
    if (csLock === 'free' || csLock === 'earned') return csLock;
    return (data.settings && data.settings.lockMode === 'free') ? 'free' : 'earned';
  }
  function rerender() {
    try { if (root.renderCurrentView) root.renderCurrentView(); } catch (e) { /* ignore */ }
    try { if (root.dispatchEvent && typeof CustomEvent === 'function') root.dispatchEvent(new CustomEvent('eaa:avatars-ready')); } catch (e2) { /* ignore */ }
  }

  function loadImg(url) {
    if (imgCache[url]) return imgCache[url];
    imgCache[url] = new Promise(function (res, rej) {
      var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { delete imgCache[url]; rej(new Error('picture ' + url)); }; im.src = url;
    });
    return imgCache[url];
  }

  // ---------- built-in heads + localStorage + teacher-locked cloud sync ----------
  function seedBuiltinDefaults() {
    var localDoc = null;
    try { localDoc = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); } catch (e) {}
    // the newest change for each pupil wins (cloud or this device), so an old tablet cannot undo newer work
    if (localDoc) data = mergeDocs(data, localDoc);
    if (!data.settings) data.settings = { lockMode: 'earned' };
    BUILTIN_HEADS.forEach(function (sid, i) {
      if (!data.approved[sid]) {
        data.approved[sid] = {
          skin: 'auto',
          tee: TEES[i % TEES.length],
          wear: {},
          head: true,
          at: '2026-11-10T22:50:00.000Z'
        };
      } else if (!data.approved[sid].manualSkin) {
        data.approved[sid].skin = 'auto';
      }
    });
    if (IS_LOCAL_DEV) {
      try {
        var stList = (store() && store().state && store().state.students) || [];
        stList.forEach(function (st, idx) {
          var sid = st && st.id;
          if (!sid || !/^student-[a-z0-9-]+$/.test(sid)) return;
          if (data.approved[sid] || (data.removed && data.removed['a:' + sid])) return;
          var g = (st.avatar && (st.avatar.hair === 'girl' || st.avatar.hair === 'boy')) ? st.avatar.hair : '';
          data.approved[sid] = {
            skin: 'auto',
            tee: TEES[idx % TEES.length],
            gender: g,
            wear: {},
            head: true,
            localDevDefault: true,
            at: '2026-11-01T00:00:00.000Z'
          };
        });
      } catch (eDev) {}
    }
    Object.keys(data.approved).forEach(function (sid) {
      if (data.approved[sid] && !data.approved[sid].manualSkin) {
        data.approved[sid].skin = 'auto';
      }
    });
  }
  function cleanApprovedForSave(map) {
    var out = {};
    Object.keys(map || {}).forEach(function (k) {
      if (map[k] && !map[k].localDevDefault) out[k] = map[k];
    });
    return out;
  }
  function saveLocal() {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({
        approved: cleanApprovedForSave(data.approved),
        pending: data.pending,
        removed: data.removed || {},
        settings: data.settings || { lockMode: 'earned' },
        at: new Date().toISOString()
      }));
    } catch (e) {}
  }
  function nowIso() { return new Date().toISOString(); }
  // Merge two avatar documents pupil by pupil: the newer entry wins; a newer "removed" mark deletes.
  function mergeDocs(a, b) {
    a = a || {}; b = b || {};
    var out = { approved: {}, pending: {}, removed: {}, settings: null };
    [a.removed || {}, b.removed || {}].forEach(function (r) {
      Object.keys(r).forEach(function (k) { if (!out.removed[k] || r[k] > out.removed[k]) out.removed[k] = r[k]; });
    });
    ['approved', 'pending'].forEach(function (kind) {
      var A = a[kind] || {}, B = b[kind] || {}, pre = kind === 'approved' ? 'a:' : 'p:';
      Object.keys(A).concat(Object.keys(B)).forEach(function (id) {
        if (out[kind][id]) return;
        var x = A[id], y = B[id];
        var win = !x ? y : (!y ? x : (String(y.at || '') > String(x.at || '') ? y : x));
        if (!win) return;
        var rm = out.removed[pre + id];
        if (rm && rm >= String(win.at || '')) return;
        out[kind][id] = win;
      });
    });
    var sa = a.settings, sb = b.settings;
    out.settings = !sa ? sb : (!sb ? sa : (String(sb.at || '') > String(sa.at || '') ? sb : sa));
    if (!out.settings) out.settings = { lockMode: 'earned' };
    return out;
  }
  function markRemoved(kind, id) {
    if (!data.removed) data.removed = {};
    data.removed[(kind === 'approved' ? 'a:' : 'p:') + id] = nowIso();
  }
  // Cloud layout (teacher-only table "classes", hidden rows with grade 'System'):
  //   class-pupil-avatars             -> small document: choices, pending, settings, removed marks (no pictures)
  //   class-pupil-avatar-head-<stem>  -> one face picture each (data URL)
  // Older versions kept every face inside the first row (1.4 MB rewritten on every save); that row is
  // split the first time the teacher saves.
  var HEAD_ROW_PREFIX = 'class-pupil-avatar-head-';
  var legacyHeadsInRow = false;
  function docs() {
    var d = root.cloudDocuments;
    if (!d || typeof d.load !== 'function') return null;
    if (typeof d.isAvailable === 'function' && !d.isAvailable()) return null;
    return d;
  }
  function readSyncRow() {
    var d = docs();
    if (d) {
      return d.load(SYNC_ROW_ID).catch(function () { return null; });
    }
    var sb = client(); if (!sb) return Promise.resolve(null);
    return sb.from('classes').select('description').eq('id', SYNC_ROW_ID).maybeSingle().then(function (r) {
      if (r.error || !r.data || !r.data.description) return null;
      try { return JSON.parse(r.data.description) || null; } catch (e) { return null; }
    }).catch(function () { return null; });
  }
  function hiddenRow(id, name, description) {
    return { id: id, name: name, grade: 'System', teacher: 'System', archived: true, description: description };
  }
  function writeHeadRows(stems) {
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.resolve();
    var entries = stems.filter(function (st) { return headB64[st]; }).map(function (st) {
      return { id: HEAD_ROW_PREFIX + st, name: 'Pupil Avatar Face', raw: headB64[st] };
    });
    var chain = Promise.resolve();
    for (var i = 0; i < entries.length; i += 8) {
      (function (part) {
        chain = chain.then(function () {
          if (d && typeof d.saveRawBatch === 'function') {
            return d.saveRawBatch(part).then(function (r) {
              if (!r || !r.saved) throw new Error((r && r.error) || 'face save failed');
            });
          }
          var rows = part.map(function (e) { return hiddenRow(e.id, e.name, e.raw); });
          return sb.from('classes').upsert(rows, { onConflict: 'id' }).then(function (r) {
            if (r.error) throw new Error(r.error.message || 'face save failed');
          });
        });
      })(entries.slice(i, i + 8));
    }
    return chain;
  }
  function readHeadRows(stems) {
    var d = docs();
    var sb = client();
    if ((!d && !sb) || !stems.length) return Promise.resolve();
    var parts = [];
    for (var i = 0; i < stems.length; i += 30) parts.push(stems.slice(i, i + 30));
    return Promise.all(parts.map(function (part) {
      var ids = part.map(function (st) { return HEAD_ROW_PREFIX + st; });
      if (d && typeof d.loadRawBatch === 'function') {
        return d.loadRawBatch(ids).then(function (map) {
          Object.keys(map || {}).forEach(function (rowId) {
            var val = map[rowId];
            if (val && String(val).indexOf('data:image') === 0) headB64[rowId.slice(HEAD_ROW_PREFIX.length)] = val;
          });
        }).catch(function () { /* faces fall back to the built-in pictures */ });
      }
      return sb.from('classes').select('id,description').in('id', ids).then(function (r) {
        (r.data || []).forEach(function (row) {
          if (row && row.description && String(row.description).indexOf('data:image') === 0) headB64[row.id.slice(HEAD_ROW_PREFIX.length)] = row.description;
        });
      }).catch(function () { /* faces fall back to the built-in pictures */ });
    }));
  }
  // Private Pixar Base Portraits (all 71 children, cloud-only — NEVER committed to public git):
  var PIXAR_BASE_PREFIX = 'class-pupil-pixar-';
  var PIXAR_BASE_LOCAL_KEY = 'eaa_pixar_base_v1';
  var PIXAR_BASE_VER_KEY = 'eaa_pixar_base_ver_v1';
  var pixarBasePortraits = {}; // studentId -> data:image/webp;base64,...
  var pixarBaseVer = {};       // studentId -> baseAt string currently held in memory
  var pixarFetchTried = {};    // studentId -> true once cloud lookup attempted in this session
  try {
    var _pbSaved = root.localStorage && root.localStorage.getItem(PIXAR_BASE_LOCAL_KEY);
    if (_pbSaved) { var _pbObj = JSON.parse(_pbSaved); if (_pbObj && typeof _pbObj === 'object') pixarBasePortraits = _pbObj; }
    var _pbvSaved = root.localStorage && root.localStorage.getItem(PIXAR_BASE_VER_KEY);
    if (_pbvSaved) { var _pbvObj = JSON.parse(_pbvSaved); if (_pbvObj && typeof _pbvObj === 'object') pixarBaseVer = _pbvObj; }
  } catch (ePB) {}
  function savePixarBaseLocal() {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(PIXAR_BASE_LOCAL_KEY, JSON.stringify(pixarBasePortraits));
        root.localStorage.setItem(PIXAR_BASE_VER_KEY, JSON.stringify(pixarBaseVer));
      }
    } catch (e) {}
  }
  function baseVerOf(sid) {
    var ch = sid && data.approved[sid];
    return String((ch && ch.baseAt) || '');
  }
  function readPixarBasePortraits(stems) {
    var d = docs();
    var sb = client();
    var list = (stems || []).filter(Boolean);
    if (!list.length) return Promise.resolve();
    var toFetch = [];
    return Promise.all(list.map(function (st) {
      var want = baseVerOf(st);
      if (pixarBasePortraits[st] && (!want || pixarBaseVer[st] === want)) return null;
      return picAssetGet('base:' + st, want || 'v1').then(function (hit) {
        if (hit) {
          pixarBasePortraits[st] = hit;
          if (want) pixarBaseVer[st] = want;
        } else {
          toFetch.push(st);
        }
      });
    })).then(function () {
      if ((!d && !sb) || !toFetch.length) return;
      var chunks = [];
      for (var i = 0; i < toFetch.length; i += 16) chunks.push(toFetch.slice(i, i + 16));
      return chunks.reduce(function (pr, part) {
        return pr.then(function () {
          var rowIds = part.map(function (st) { return PIXAR_BASE_PREFIX + st; });
          part.forEach(function (st) { pixarFetchTried[st] = 1; });
          if (d && typeof d.loadRawBatch === 'function') {
            return d.loadRawBatch(rowIds).then(function (map) {
              Object.keys(map || {}).forEach(function (rid) {
                var val = map[rid];
                var sid = rid.slice(PIXAR_BASE_PREFIX.length);
                if (val && String(val).indexOf('data:image') === 0) {
                  var wv = baseVerOf(sid);
                  pixarBasePortraits[sid] = val;
                  pixarBaseVer[sid] = wv || 'v1';
                  picAssetPut('base:' + sid, pixarBaseVer[sid], val);
                }
              });
            }).catch(function () {});
          }
          return sb.from('classes').select('id,description').in('id', rowIds).then(function (r) {
            (r.data || []).forEach(function (row) {
              if (row && row.description && String(row.description).indexOf('data:image') === 0) {
                var sid = row.id.slice(PIXAR_BASE_PREFIX.length);
                var wv = baseVerOf(sid);
                pixarBasePortraits[sid] = row.description;
                pixarBaseVer[sid] = wv || 'v1';
                picAssetPut('base:' + sid, pixarBaseVer[sid], row.description);
              }
            });
          }).catch(function () {});
        });
      }, Promise.resolve()).then(savePixarBaseLocal);
    });
  }
  function writePixarBaseRow(studentId, dataUrl) {
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.resolve();
    var rid = PIXAR_BASE_PREFIX + studentId;
    if (d && typeof d.saveRawBatch === 'function') {
      return d.saveRawBatch([{ id: rid, name: 'Pupil Pixar Base Portrait', raw: dataUrl }]).then(function (r) {
        if (r && r.saved === false) throw new Error(r.error || 'base portrait save failed');
      });
    }
    return Promise.resolve(sb.from('classes').upsert([hiddenRow(rid, 'Pupil Pixar Base Portrait', dataUrl)], { onConflict: 'id' })).then(function (r) {
      if (r && r.error) throw new Error(r.error.message || 'base portrait save failed');
    });
  }
  function batchUploadPixarPortraits(bundleObj, onProgress) {
    var d = docs();
    var sb = client();
    var baseMap = (bundleObj && bundleObj.base && typeof bundleObj.base === 'object') ? bundleObj.base : {};
    var customMap = (bundleObj && bundleObj.custom && typeof bundleObj.custom === 'object') ? bundleObj.custom : {};
    var tasks = [];
    Object.keys(baseMap).forEach(function (sid) {
      var u = baseMap[sid];
      if (sid && u && String(u).indexOf('data:image') === 0) tasks.push({ kind: 'base', sid: sid, id: PIXAR_BASE_PREFIX + sid, name: 'Pupil Pixar Base Portrait', raw: u });
    });
    Object.keys(customMap).forEach(function (sid) {
      var u = customMap[sid];
      if (sid && u && String(u).indexOf('data:image') === 0) tasks.push({ kind: 'custom', sid: sid, id: CUSTOM_PORTRAIT_PREFIX + sid, name: 'Pupil Custom Pixar Look', raw: u });
    });
    if (!tasks.length) return Promise.resolve({ baseOk: 0, customOk: 0, total: 0, errors: ['Bundle contains no valid data:image portraits.'] });
    var baseOk = 0, customOk = 0, errors = [];
    var total = tasks.length;
    var chunks = [];
    for (var i = 0; i < tasks.length; i += 5) chunks.push(tasks.slice(i, i + 5));
    if (onProgress) { try { onProgress(0, total, 'Starting upload…'); } catch (e) {} }
    return chunks.reduce(function (pr, part, idx) {
      return pr.then(function () {
        var upP;
        if (d && typeof d.saveRawBatch === 'function') {
          upP = d.saveRawBatch(part.map(function (e) { return { id: e.id, name: e.name, raw: e.raw }; }));
        } else if (sb) {
          upP = Promise.resolve(sb.from('classes').upsert(part.map(function (e) { return hiddenRow(e.id, e.name, e.raw); }), { onConflict: 'id' })).then(function (r) {
            if (r && r.error) throw r.error;
          });
        } else {
          upP = Promise.reject(new Error('Cloud connection is locked — sign in as teacher first.'));
        }
        return upP.then(function () {
          part.forEach(function (e) {
            if (e.kind === 'base') {
              var bat = nowIso();
              pixarBasePortraits[e.sid] = e.raw;
              pixarBaseVer[e.sid] = bat;
              if (!data.approved[e.sid]) data.approved[e.sid] = { skin: 'auto', tee: TEES[0], wear: {}, head: true, at: bat };
              data.approved[e.sid].baseAt = bat;
              picAssetPut('base:' + e.sid, bat, e.raw);
              baseOk++;
            } else {
              var cat = nowIso();
              customPortraits[e.sid] = e.raw;
              customPortraitsVer[e.sid] = cat;
              if (!data.approved[e.sid]) data.approved[e.sid] = { skin: 'auto', tee: TEES[0], wear: {}, head: true, at: cat };
              data.approved[e.sid].customPortrait = true;
              data.approved[e.sid].useCustomPortrait = true;
              delete data.approved[e.sid].useBasePixar;
              data.approved[e.sid].customWear = wearSig(e.sid);
              data.approved[e.sid].customAt = cat;
              if (data.approved[e.sid].wear) delete data.approved[e.sid].wear.skin;
              data.approved[e.sid].at = cat;
              picAssetPut('custom:' + e.sid, cat, e.raw);
              customOk++;
            }
          });
          if (onProgress) { try { onProgress(baseOk + customOk, total, 'Uploaded ' + (baseOk + customOk) + ' / ' + total + ' portraits…'); } catch (e2) {} }
        }).catch(function (err) {
          errors.push('Batch ' + (idx + 1) + ': ' + String(err && err.message || err));
        });
      });
    }, Promise.resolve()).then(function () {
      savePixarBaseLocal();
      saveCustomLocal();
      saveLocal();
      return (sb || d) ? writeSyncRow().catch(function () {}) : Promise.resolve();
    }).then(function () {
      if (on()) rerender();
      return { baseOk: baseOk, customOk: customOk, total: total, errors: errors };
    });
  }

  // Private Custom Crafted Pixar Studio Portraits (single-image 10/10 AI renders delivered from Mix & Match Orders):
  var CUSTOM_PORTRAIT_PREFIX = 'class-pupil-avatar-custom-';
  var CUSTOM_LOCAL_KEY = 'eaa_pixar_custom_v1';
  var CUSTOM_VER_KEY = 'eaa_pixar_custom_ver_v1';
  var customPortraits = {};    // studentId -> data:image/webp;base64,...
  var customPortraitsVer = {}; // studentId -> customAt version string currently cached
  var customImgCache = {};     // studentId -> HTMLImageElement
  try {
    var _cSaved = root.localStorage && root.localStorage.getItem(CUSTOM_LOCAL_KEY);
    if (_cSaved) { var _cObj = JSON.parse(_cSaved); if (_cObj && typeof _cObj === 'object') customPortraits = _cObj; }
    var _cvSaved = root.localStorage && root.localStorage.getItem(CUSTOM_VER_KEY);
    if (_cvSaved) { var _cvObj = JSON.parse(_cvSaved); if (_cvObj && typeof _cvObj === 'object') customPortraitsVer = _cvObj; }
  } catch (eCP) {}
  function saveCustomLocal() {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(CUSTOM_LOCAL_KEY, JSON.stringify(customPortraits));
        root.localStorage.setItem(CUSTOM_VER_KEY, JSON.stringify(customPortraitsVer));
      }
    } catch (e) {}
  }
  function customVerOf(sid) {
    var ch = sid && data.approved[sid];
    if (!ch) return '';
    return String(ch.customAt || (ch.customPortrait ? (ch.at || '') : '') || '');
  }
  function readCustomPortraits(stems) {
    var d = docs();
    var sb = client();
    var list = (stems || []).filter(Boolean);
    if (!list.length) return Promise.resolve();
    var toFetch = [];
    return Promise.all(list.map(function (st) {
      var want = customVerOf(st);
      if (customPortraits[st] && (!want || customPortraitsVer[st] === want)) return null;
      return picAssetGet('custom:' + st, want || 'v1').then(function (hit) {
        if (hit) {
          customPortraits[st] = hit;
          if (want) customPortraitsVer[st] = want;
        } else {
          toFetch.push(st);
        }
      });
    })).then(function () {
      if ((!d && !sb) || !toFetch.length) return;
      var chunks = [];
      for (var i = 0; i < toFetch.length; i += 16) chunks.push(toFetch.slice(i, i + 16));
      return chunks.reduce(function (pr, part) {
        return pr.then(function () {
          var rowIds = part.map(function (st) { return CUSTOM_PORTRAIT_PREFIX + st; });
          if (d && typeof d.loadRawBatch === 'function') {
            return d.loadRawBatch(rowIds).then(function (map) {
              Object.keys(map || {}).forEach(function (rid) {
                var val = map[rid];
                var sid = rid.slice(CUSTOM_PORTRAIT_PREFIX.length);
                if (val && String(val).indexOf('data:image') === 0) {
                  var wv = customVerOf(sid) || 'v1';
                  customPortraits[sid] = val;
                  customPortraitsVer[sid] = wv;
                  picAssetPut('custom:' + sid, wv, val);
                }
              });
            }).catch(function () {});
          }
          return sb.from('classes').select('id,description').in('id', rowIds).then(function (r) {
            (r.data || []).forEach(function (row) {
              if (row && row.description && String(row.description).indexOf('data:image') === 0) {
                var sid = row.id.slice(CUSTOM_PORTRAIT_PREFIX.length);
                var wv = customVerOf(sid) || 'v1';
                customPortraits[sid] = row.description;
                customPortraitsVer[sid] = wv;
                picAssetPut('custom:' + sid, wv, row.description);
              }
            });
          }).catch(function () {});
        });
      }, Promise.resolve()).then(saveCustomLocal);
    });
  }
  function writeCustomPortraitRow(studentId, dataUrl) {
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.resolve();
    var rid = CUSTOM_PORTRAIT_PREFIX + studentId;
    if (d && typeof d.saveRawBatch === 'function') {
      return d.saveRawBatch([{ id: rid, name: 'Pupil Custom Pixar Look', raw: dataUrl }]).then(function (r) {
        if (r && r.saved === false) throw new Error(r.error || 'custom portrait save failed');
      });
    }
    return Promise.resolve(sb.from('classes').upsert([hiddenRow(rid, 'Pupil Custom Pixar Look', dataUrl)], { onConflict: 'id' })).then(function (r) {
      if (r && r.error) throw new Error(r.error.message || 'custom portrait save failed');
    });
  }

  // Private Pixar Pet Portraits (child + pet painted as one scene — NEVER overwrites custom/base rows,
  // cached strictly in IndexedDB keyed by petPic.at, NEVER stored in localStorage):
  var PET_PORTRAIT_PREFIX = 'class-pupil-pixar-pet-';
  var petPortraits = {};  // studentId -> data:image/webp;base64,...
  var petLoadedAt = {};   // studentId -> petPic.at currently held in memory
  function petAtOf(sid) {
    var ch = sid && data.approved[sid];
    return String((ch && ch.petPic && ch.petPic.at) || '');
  }
  function readPetPortraits(stems) {
    var d = docs();
    var sb = client();
    var list = (stems || []).filter(function (st) { return !!(st && petAtOf(st)); });
    if (!list.length) return Promise.resolve();
    var toFetch = [];
    return Promise.all(list.map(function (st) {
      var wantAt = petAtOf(st);
      if (petPortraits[st] && petLoadedAt[st] === wantAt) return null;
      return picAssetGet('pet:' + st, wantAt).then(function (hit) {
        if (hit) {
          petPortraits[st] = hit;
          petLoadedAt[st] = wantAt;
        } else {
          toFetch.push(st);
        }
      });
    })).then(function () {
      if ((!d && !sb) || !toFetch.length) return;
      var chunks = [];
      for (var i = 0; i < toFetch.length; i += 16) chunks.push(toFetch.slice(i, i + 16));
      return chunks.reduce(function (pr, part) {
        return pr.then(function () {
          var rowIds = part.map(function (st) { return PET_PORTRAIT_PREFIX + st; });
          if (d && typeof d.loadRawBatch === 'function') {
            return d.loadRawBatch(rowIds).then(function (map) {
              Object.keys(map || {}).forEach(function (rid) {
                var val = map[rid];
                var sid = rid.slice(PET_PORTRAIT_PREFIX.length);
                if (val && String(val).indexOf('data:image') === 0) {
                  var at = petAtOf(sid);
                  petPortraits[sid] = val;
                  petLoadedAt[sid] = at;
                  if (at) picAssetPut('pet:' + sid, at, val);
                }
              });
            }).catch(function () {});
          }
          return sb.from('classes').select('id,description').in('id', rowIds).then(function (r) {
            (r.data || []).forEach(function (row) {
              if (row && row.description && String(row.description).indexOf('data:image') === 0) {
                var sid = row.id.slice(PET_PORTRAIT_PREFIX.length);
                var at = petAtOf(sid);
                petPortraits[sid] = row.description;
                petLoadedAt[sid] = at;
                if (at) picAssetPut('pet:' + sid, at, row.description);
              }
            });
          }).catch(function () {});
        });
      }, Promise.resolve());
    });
  }
  function writePetPortraitRow(studentId, dataUrl) {
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.reject(new Error('Cloud connection is locked — sign in as teacher first.'));
    var rid = PET_PORTRAIT_PREFIX + studentId;
    if (d && typeof d.saveRawBatch === 'function') {
      return d.saveRawBatch([{ id: rid, name: 'Pupil Pixar Pet Portrait', raw: dataUrl }]).then(function (r) {
        if (r && r.saved === false) throw new Error(r.error || 'pet portrait save failed');
      });
    }
    return Promise.resolve(sb.from('classes').upsert([hiddenRow(rid, 'Pupil Pixar Pet Portrait', dataUrl)], { onConflict: 'id' })).then(function (r) {
      if (r && r.error) throw new Error(r.error.message || 'pet portrait save failed');
    });
  }

  // Automatic Portrait Todo List (IDs only — ZERO pupil names, faces, or personal notes):
  var PIXAR_TODO_ROW_ID = 'class-pixar-todo';
  var pixarTodoState = { v: 1, seededAll: false, updatedAt: '', items: [] };
  var pixarTodoLoaded = false;
  var pixarTodoTimer = null;
  function loadPixarTodo() {
    var d = docs();
    var sb = client();
    if (!d && !sb) { pixarTodoLoaded = true; return Promise.resolve(pixarTodoState); }
    var p = d
      ? d.load(PIXAR_TODO_ROW_ID).catch(function () { return null; })
      : sb.from('classes').select('description').eq('id', PIXAR_TODO_ROW_ID).maybeSingle().then(function (r) {
          if (r.error || !r.data || !r.data.description) return null;
          try { return JSON.parse(r.data.description); } catch (e) { return null; }
        }).catch(function () { return null; });
    return p.then(function (obj) {
      if (obj && Array.isArray(obj.items)) {
        pixarTodoState = {
          v: 1,
          seededAll: !!obj.seededAll,
          updatedAt: String(obj.updatedAt || ''),
          items: obj.items.filter(function (x) { return x && x.studentId; })
        };
      }
      pixarTodoLoaded = true;
      return pixarTodoState;
    });
  }
  function persistPixarTodo(items, seededAll) {
    var payload = {
      v: 1,
      seededAll: !!(seededAll || pixarTodoState.seededAll),
      updatedAt: nowIso(),
      items: Array.isArray(items) ? items : []
    };
    pixarTodoState = payload;
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.resolve({ saved: false, localOnly: true, items: payload.items });
    if (d && typeof d.save === 'function') {
      return d.save(PIXAR_TODO_ROW_ID, payload, { name: 'Automatic Avatar Todo' }).then(function (r) {
        return { saved: !!(r && r.saved), error: (r && r.error) || '', items: payload.items };
      }).catch(function (e) { return { saved: false, error: String(e && e.message || e), items: payload.items }; });
    }
    return Promise.resolve(sb.from('classes').upsert([hiddenRow(PIXAR_TODO_ROW_ID, 'Automatic Avatar Todo', JSON.stringify(payload))], { onConflict: 'id' })).then(function (r) {
      return { saved: !(r && r.error), error: (r && r.error && r.error.message) || '', items: payload.items };
    }).catch(function (e) { return { saved: false, error: String(e && e.message || e), items: payload.items }; });
  }

  // Pixar Studio Custom Mix & Match Order Queue (free $0 workflow — saved to Supabase classes table + localStorage)
  var PIXAR_ORDERS_ROW_ID = 'class-pixar-orders';
  var PIXAR_ORDERS_LOCAL_KEY = 'eaa_pixar_orders_v1';
  var pixarOrders = [];
  var pixarOrdersLoaded = false;
  try {
    var _oSaved = root.localStorage && root.localStorage.getItem(PIXAR_ORDERS_LOCAL_KEY);
    if (_oSaved) { var _oArr = JSON.parse(_oSaved); if (Array.isArray(_oArr)) pixarOrders = _oArr; }
  } catch (ePO) {}
  function savePixarOrdersLocal() {
    try { if (root.localStorage) root.localStorage.setItem(PIXAR_ORDERS_LOCAL_KEY, JSON.stringify(pixarOrders)); } catch (e) {}
  }
  function loadPixarOrders() {
    var d = docs();
    var sb = client();
    if (!d && !sb) { pixarOrdersLoaded = true; return Promise.resolve(pixarOrders); }
    var p = d
      ? d.load(PIXAR_ORDERS_ROW_ID).catch(function () { return null; })
      : sb.from('classes').select('description').eq('id', PIXAR_ORDERS_ROW_ID).maybeSingle().then(function (r) {
          if (r.error || !r.data || !r.data.description) return null;
          try { return JSON.parse(r.data.description); } catch (e) { return null; }
        }).catch(function () { return null; });
    return p.then(function (obj) {
      if (obj && Array.isArray(obj.orders)) {
        // Merge cloud + any unsynced local orders by id
        var byId = {};
        obj.orders.forEach(function (o) { if (o && o.id) byId[o.id] = o; });
        pixarOrders.forEach(function (o) { if (o && o.id && !byId[o.id]) byId[o.id] = o; });
        pixarOrders = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
        savePixarOrdersLocal();
      }
      pixarOrdersLoaded = true;
      return pixarOrders;
    });
  }
  var lastPixarOrdersSaveError = '';
  function persistPixarOrders() {
    savePixarOrdersLocal();
    lastPixarOrdersSaveError = '';
    var payload = { orders: pixarOrders, updatedAt: Date.now() };
    var d = docs();
    var sb = client();
    if (!d && !sb) {
      lastPixarOrdersSaveError = 'Cloud sync is locked or offline — saved on this device only. Sign in as teacher and press Try again.';
      return Promise.reject(new Error(lastPixarOrdersSaveError));
    }
    var p = (d && typeof d.save === 'function')
      ? d.save(PIXAR_ORDERS_ROW_ID, payload, { name: 'Pixar Studio Orders' }).then(function (r) {
          if (!r || !r.saved) throw new Error((r && r.error) || 'Could not save Avatar Studio orders to cloud.');
          return r;
        })
      : Promise.resolve(sb.from('classes').upsert([hiddenRow(PIXAR_ORDERS_ROW_ID, 'Pixar Studio Orders', JSON.stringify(payload))], { onConflict: 'id' })).then(function (r) {
          if (r && r.error) throw new Error(r.error.message || 'Could not save Avatar Studio orders to cloud.');
          return r;
        });
    return p.catch(function (err) {
      lastPixarOrdersSaveError = String(err && err.message || err || 'Could not save Avatar Studio orders.');
      throw err;
    });
  }
  function buildPixarStudioPrompt(order) {
    if (!order) return '';
    var pieces = [];
    var slots = order.items || {};
    Object.keys(slots).forEach(function (k) {
      var id = slots[k];
      if (!id || id === 'none') return;
      var nm = (ITEM_NAMES && ITEM_NAMES[id]) || id.replace(/^(cs-|av-|hat-|glasses-|clothing-|bp-)/, '').replace(/-/g, ' ');
      pieces.push(k.toUpperCase() + ': ' + nm);
    });
    return 'Create ONE seamless Disney/Pixar 3D animated movie half-body portrait of pupil ' + (order.studentId || order.studentName) +
      ' (use their base Pixar portrait as Reference Image 1), keeping their exact face, eyes, hair, smile, and skin tone 100% identical. ' +
      'Pose: half-body facing forward, waving friendly with one hand, warm Pixar studio lighting, plain solid light background, NO text, NO sticker outline. ' +
      'Wearing: ' + (pieces.length ? pieces.join(', ') : 'Explorer outfit') +
      (order.note ? '. Extra note: ' + order.note : '') +
      '. Seamless natural fabric folds and soft contact shadows.';
  }

  // Private 3D Pupil Heads (.glb): stored ONLY in teacher-only table "classes" (hidden System rows),
  // cached strictly in memory (never written to localStorage/IndexedDB or public git).
  var HEAD3D_ROW_PREFIX = 'class-pupil-avatar-head3d-';
  var head3dMem = {}; // studentId -> Promise<ArrayBuffer|null>
  function decodeDataUrlToArrayBuffer(dataUrl) {
    try {
      var s = String(dataUrl || '');
      var idx = s.indexOf('base64,');
      if (idx < 0) return null;
      var bin = root.atob(s.slice(idx + 7));
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    } catch (e) { return null; }
  }
  function fetchLocal3dHead(id) {
    if (!IS_LOCAL_DEV || !/^student-[a-z0-9-]+$/.test(id)) return Promise.resolve(null);
    var mPre = BASE.match(/^(\.\.\/)+/);
    var prefix = mPre ? mPre[0] : '';
    return fetch(prefix + '_tmp/pupil-heads-3d/glb/' + id + '.glb' + ASSET_V).then(function (r) {
      return r.ok ? r.arrayBuffer() : null;
    }).catch(function () { return null; });
  }
  function getHead3d(studentId) {
    if (!studentId) return Promise.resolve(null);
    var id = String(studentId).toLowerCase();
    if (head3dMem[id]) return head3dMem[id];
    var d = docs();
    var sb = client();
    if (!d && !sb) {
      head3dMem[id] = fetchLocal3dHead(id);
      return head3dMem[id];
    }
    var readPromise = (d && typeof d.loadRaw === 'function')
      ? d.loadRaw(HEAD3D_ROW_PREFIX + id)
      : sb.from('classes').select('description').eq('id', HEAD3D_ROW_PREFIX + id).maybeSingle().then(function (r) {
          return (!r.error && r.data && r.data.description) ? r.data.description : null;
        });
    head3dMem[id] = readPromise.then(function (raw) {
      if (raw) {
        var buf = decodeDataUrlToArrayBuffer(raw);
        if (buf) return buf;
      }
      return fetchLocal3dHead(id);
    }).catch(function () { return fetchLocal3dHead(id); });
    return head3dMem[id];
  }
  function preloadHeads3d(ids) {
    var d = docs();
    var sb = client();
    if (!Array.isArray(ids) || !ids.length) return Promise.resolve({});
    if (!d && !sb) {
      if (!IS_LOCAL_DEV) return Promise.resolve({});
      return Promise.all(ids.map(function (x) { return getHead3d(x); }));
    }
    var want = [];
    ids.forEach(function (x) {
      var id = String(x || '').toLowerCase();
      if (id && !head3dMem[id]) want.push(id);
    });
    if (!want.length) return Promise.resolve({});
    var parts = [];
    for (var i = 0; i < want.length; i += 10) parts.push(want.slice(i, i + 10));
    var resolvers = {};
    want.forEach(function (id) {
      head3dMem[id] = new Promise(function (res) { resolvers[id] = res; });
    });
    return Promise.all(parts.map(function (part) {
      var rowIds = part.map(function (id) { return HEAD3D_ROW_PREFIX + id; });
      var fetchMap = (d && typeof d.loadRawBatch === 'function')
        ? d.loadRawBatch(rowIds)
        : sb.from('classes').select('id,description').in('id', rowIds).then(function (r) {
            var m = {};
            (r.data || []).forEach(function (row) { if (row && row.id && row.description) m[row.id] = row.description; });
            return m;
          });
      return fetchMap.then(function (map) {
        var found = {};
        Object.keys(map || {}).forEach(function (rowId) {
          var sid = rowId.slice(HEAD3D_ROW_PREFIX.length);
          var buf = decodeDataUrlToArrayBuffer(map[rowId]);
          if (buf) {
            found[sid] = buf;
            if (resolvers[sid]) resolvers[sid](buf);
          }
        });
        return Promise.all(part.map(function (sid) {
          if (found[sid]) return null;
          return fetchLocal3dHead(sid).then(function (buf) {
            if (resolvers[sid]) resolvers[sid](buf);
          });
        }));
      }).catch(function () {
        return Promise.all(part.map(function (sid) {
          return fetchLocal3dHead(sid).then(function (buf) {
            if (resolvers[sid]) resolvers[sid](buf);
          });
        }));
      });
    }));
  }
  function writeSyncRow() {
    saveLocal();
    var d = docs();
    var sb = client();
    if (!d && !sb) return Promise.resolve();
    // 1. a one-time move of the faces out of the old big row (only after this succeeds is the big row shrunk)
    var move = legacyHeadsInRow ? writeHeadRows(Object.keys(headB64)).then(function () { legacyHeadsInRow = false; }) : Promise.resolve();
    return move.then(function () {
      // 2. read the newest cloud copy and merge, so two devices saving at the same time keep both changes
      return readSyncRow();
    }).then(function (remote) {
      if (remote && remote.heads && legacyHeadsInRow) throw new Error('faces not moved yet');
      var localClean = { approved: cleanApprovedForSave(data.approved), pending: data.pending, removed: data.removed, settings: data.settings };
      var merged = mergeDocs(remote || {}, localClean);
      data.approved = merged.approved; data.pending = merged.pending; data.removed = merged.removed; data.settings = merged.settings;
      if (IS_LOCAL_DEV) seedBuiltinDefaults();
      saveLocal();
      var payload = { v: 3, at: nowIso(), approved: cleanApprovedForSave(data.approved), pending: data.pending, removed: data.removed, settings: data.settings };
      if (d && typeof d.save === 'function') {
        return d.save(SYNC_ROW_ID, payload, { name: 'Pupil Avatars (Teacher Private Sync)' }).then(function (r) {
          if (!r || !r.saved) throw new Error((r && r.error) || 'sync save failed');
        });
      }
      return sb.from('classes').upsert(hiddenRow(SYNC_ROW_ID, 'Pupil Avatars (Teacher Private Sync)', JSON.stringify(payload)), { onConflict: 'id' }).then(function (r) {
        if (r.error) throw new Error(r.error.message || 'sync save failed');
      });
    });
  }
  function readJson() {
    var sb = client(); if (!sb) return Promise.resolve({});
    return readSyncRow().then(function (doc) {
      doc = doc || {};
      if (doc.heads) {                         // old layout: faces inside the row
        headB64 = Object.assign({}, doc.heads, headB64);
        legacyHeadsInRow = Object.keys(doc.heads).length > 0;
      }
      return doc;
    });
  }
  function writeJson() {
    return writeSyncRow().catch(function (e) { saveLocal(); throw e; });
  }
  var LOCAL_DEV_NO_TMP_HEAD = { 'student-3b-212': 1 };
  var LOCAL_DEV_NO_PIXAR_PORTRAIT = {};
  function basePrefix() {
    var mPre = BASE.match(/^(\.\.\/)+/);
    return mPre ? mPre[0] : '';
  }
  function fetchHead(id) {
    var sid = String(id || '');
    function fromCloud() {
      if (headB64[sid]) return loadImg(headB64[sid]).catch(function () { return null; });
      return readHeadRows([sid]).then(function () {
        var src = headB64[sid] || pixarBasePortraits[sid];   // no face picture: take the face from the portrait
        return src ? loadImg(src).catch(function () { return null; }) : null;
      });
    }
    if (BUILTIN_HEADS.indexOf(sid) >= 0 || BUILTIN_EMOTIONS[sid + '-laugh']) {
      return loadImg(BASE + 'heads/' + sid + '.webp' + ASSET_V).catch(fromCloud);
    }
    return fromCloud();
  }
  function fetchEmotionHead(id, kind) {
    if (!id || (kind !== 'laugh' && kind !== 'wink')) return Promise.resolve(null);
    var stem = id + '-' + kind;
    if (emotionHeads[stem]) return Promise.resolve(emotionHeads[stem]);
    if (headB64[stem]) {
      return loadImg(headB64[stem]).then(function (im) { emotionHeads[stem] = im; return im; }).catch(function () { return null; });
    }
    return readHeadRows([stem]).then(function () {
      if (headB64[stem]) {
        return loadImg(headB64[stem]).then(function (im) { emotionHeads[stem] = im; return im; }).catch(function () { return null; });
      }
      if (!BUILTIN_EMOTIONS[stem]) return null;
      return loadImg(BASE + 'heads/' + stem + '.webp' + ASSET_V).then(function (im) {
        emotionHeads[stem] = im;
        return im;
      }).catch(function () { return null; });
    });
  }
  function fetchWear() {
    if (wear) return Promise.resolve(wear);
    return fetch(BASE + 'wear/manifest.json' + ASSET_V, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (m) { wear = m || {}; return wear; });
  }

  /* ---------- Pixar 1:1 Waving Rig & 71-Pupil Auto-Fit Anchors ---------- */
  var PIXAR_BUILTIN_ANCHORS = {
    '3a-206': { w: 748, h: 1052, crownTop: 0.0228, headCx: 0.4111, headW: 0.5577, faceW: 0.4505, eyeY: 0.2985, chinY: 0.4753, neckY: 0.5314, neckCx: 0.393, skinRgb: [227, 178, 149] },
    '3a-209': { w: 749, h: 1069, crownTop: 0.0281, headCx: 0.4252, headW: 0.5231, faceW: 0.4339, eyeY: 0.3106, chinY: 0.4883, neckY: 0.5379, neckCx: 0.3952, skinRgb: [230, 176, 139] },
    '3a-211': { w: 756, h: 1050, crownTop: 0.0257, headCx: 0.4153, headW: 0.6535, faceW: 0.5847, eyeY: 0.3038, chinY: 0.4667, neckY: 0.541, neckCx: 0.3686, skinRgb: [231, 184, 153] },
    '3a-219': { w: 749, h: 1046, crownTop: 0.0258, headCx: 0.4232, headW: 0.5529, faceW: 0.4566, eyeY: 0.2983, chinY: 0.4656, neckY: 0.5411, neckCx: 0.4239, skinRgb: [237, 178, 146] },
    '3a-224': { w: 708, h: 1032, crownTop: 0.0058, headCx: 0.4414, headW: 0.5041, faceW: 0.3969, eyeY: 0.2849, chinY: 0.4719, neckY: 0.5203, neckCx: 0.4096, skinRgb: [230, 178, 145] },
    '3a-229': { w: 748, h: 1079, crownTop: 0.0389, headCx: 0.4746, headW: 0.5862, faceW: 0.5, eyeY: 0.316, chinY: 0.494, neckY: 0.5422, neckCx: 0.4346, skinRgb: [230, 168, 124] },
    '3a-354': { w: 749, h: 1050, crownTop: 0.0219, headCx: 0.4139, headW: 0.5561, faceW: 0.4486, eyeY: 0.3, chinY: 0.4695, neckY: 0.5352, neckCx: 0.4032, skinRgb: [221, 162, 122] },
    '3b-220': { w: 748, h: 1054, crownTop: 0.0228, headCx: 0.4271, headW: 0.5211, faceW: 0.4238, eyeY: 0.3008, chinY: 0.481, neckY: 0.5313, neckCx: 0.3932, skinRgb: [232, 178, 145] },
    '3b-352': { w: 748, h: 1052, crownTop: 0.0257, headCx: 0.3917, headW: 0.6188, faceW: 0.5401, eyeY: 0.3051, chinY: 0.4791, neckY: 0.5333, neckCx: 0.3763, skinRgb: [234, 178, 144] },
    '3b-353': { w: 749, h: 1058, crownTop: 0.0293, headCx: 0.4172, headW: 0.5304, faceW: 0.4419, eyeY: 0.2996, chinY: 0.4839, neckY: 0.5331, neckCx: 0.4146, skinRgb: [220, 163, 121] },
    '4b-208': { w: 748, h: 1072, crownTop: 0.0299, headCx: 0.4258, headW: 0.5219, faceW: 0.4158, eyeY: 0.3116, chinY: 0.4879, neckY: 0.5392, neckCx: 0.3944, skinRgb: [227, 169, 132] },
    '4b-306': { w: 748, h: 1045, crownTop: 0.0297, headCx: 0.4024, headW: 0.6082, faceW: 0.5321, eyeY: 0.2957, chinY: 0.4766, neckY: 0.5311, neckCx: 0.3797, skinRgb: [232, 177, 143] },
    '4b-322': { w: 748, h: 1043, crownTop: 0.024, headCx: 0.4087, headW: 0.5552, faceW: 0.4372, eyeY: 0.2886, chinY: 0.4669, neckY: 0.5465, neckCx: 0.4251, skinRgb: [231, 178, 145] },
    '4b-338': { w: 769, h: 1052, crownTop: 0.0323, headCx: 0.3979, headW: 0.6471, faceW: 0.5878, eyeY: 0.3004, chinY: 0.4734, neckY: 0.5314, neckCx: 0.3509, skinRgb: [231, 177, 142] }
  };
  var pixarAnchors = Object.assign({}, PIXAR_BUILTIN_ANCHORS);
  var pixarAnchorsPromise = null;
  var pixarHeadCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var pixarBodyCache = {};
  var PIXAR_BASE_SKIN = [228, 167, 132];
  var PIXAR_DEFAULT_TEE_RGB = [44, 146, 98]; // Emerald explorer uniform matching Class Board portraits

  function fetchPixarAnchors() {
    if (!pixarAnchorsPromise) pixarAnchorsPromise = Promise.resolve(pixarAnchors);
    return pixarAnchorsPromise;
  }
  function pixarAnchorKey(studentId) {
    var s = String(studentId || '').toLowerCase();
    return s.indexOf('student-') === 0 ? s.slice(8) : s;
  }
  function pixarAnchorFor(studentId) {
    if (!studentId) return null;
    return pixarAnchors[pixarAnchorKey(studentId)] || null;
  }
  function pixarPortraitUrl(studentId) {
    return pixarFor(studentId);
  }
  function hasCustomWearables(studentId) {
    try {
      var ch = data.approved[studentId] || null;
      var eq = equippedOf(studentId);
      var merged = avatarEquipFromMonster(eq);
      var cw = (ch && ch.wear) || {};
      Object.keys(cw).forEach(function (slot) {
        var v = cw[slot];
        if (v === 'none') delete merged[slot];
        else if (v) merged[slot] = MONSTER_TO_AVATAR_EQUIV[v] || v;
      });
      var check = ['clothing', 'hat', 'wig', 'glasses', 'backpack', 'neck', 'accessory', 'shoes', 'legs'];
      for (var i = 0; i < check.length; i++) {
        var val = merged[check[i]];
        if (val && val !== 'none') return true;
      }
      if (ch && ch.manualTee) return true;
    } catch (e) {}
    return false;
  }
  function inferPixarAnchor(im) {
    var w = (im && (im.naturalWidth || im.width)) || 748;
    var h = (im && (im.naturalHeight || im.height)) || 1052;
    return { w: w, h: h, crownTop: 0.026, headCx: 0.422, headW: 0.55, faceW: 0.45, eyeY: 0.30, chinY: 0.48, neckY: 0.535, neckCx: 0.40, skinRgb: [228, 174, 140] };
  }
  function activeSkinOf(studentId) {
    try {
      var ch = data.approved[studentId] || null;
      var sk = ch && ch.wear && ch.wear.skin;
      if (sk && PIXAR_SKIN_BY_ID[sk]) return sk;
    } catch (e) {}
    return '';
  }
  function hasCustomPortrait(studentId) {
    return !!(studentId && customPortraits[studentId]);
  }
  function hasBasePixar(studentId) {
    return !!(studentId && (pixarBasePortraits[studentId] || (headB64[studentId] && isTallImg(heads[studentId]))));
  }
  function isTallImg(im) {
    return !!(im && (im.naturalHeight || im.height) > (im.naturalWidth || im.width) * 1.12);
  }
  /** Cut the head out of a half-body portrait, so clothes and hats can go on the normal body. */
  function headFromPortrait(im, a) {
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var top = Math.max(0, (a.crownTop - 0.02) * h), side = (a.chinY + 0.035) * h - top;
    var c = document.createElement('canvas'); c.width = c.height = 512;
    c.getContext('2d').drawImage(im, a.headCx * w - side / 2, top, side, side, 0, 0, 512, 512);
    return c;
  }

  /* ---------- what the pupil bought and wears must always show ----------
     A finished portrait is one fixed picture. It is used only when it hides nothing the pupil wears. */
  var dressedReady = {};   // studentId -> 1 when composed[id] shows the items
  function boughtWear(w) {
    return ['clothing', 'legs', 'shoes', 'hat', 'wig', 'glasses', 'backpack', 'neck', 'accessory'].map(function (sl) {
      return w && w[sl];
    }).filter(function (v) { return v && v !== 'none' && v !== 'av-legs-skirt'; });
  }
  function wearSig(studentId) {
    try { return boughtWear(wearingOf(studentId)).sort().join(','); } catch (e) { return ''; }
  }
  /** Portraits stop at the waist and auras render live, so shoes, trousers, skirts and auras never make a portrait out of date. */
  function aboveWaist(sig) {
    return String(sig || '').split(',').filter(function (id) {
      if (!id) return false;
      var sl = slotOf(id);
      if (sl === 'shoes' || sl === 'legs' || sl === 'aura') return false;
      if (/^(?:av-)?(?:shoes|legs|aura)-/i.test(id)) return false;
      return true;
    }).sort().join(',');
  }
  function wornPetOf(studentId) {
    if (!studentId) return '';
    try {
      var w = wearingOf(studentId) || {};
      var p = (w.pet && w.pet !== 'none') ? String(w.pet) : '';
      if (p) return p;
      var ch = data.approved[studentId];
      if (ch && ch.wear && ch.wear.pet === 'none') return '';
      var eq = equippedOf(studentId) || {};
      return (eq.pet && eq.pet !== 'none') ? String(eq.pet) : '';
    } catch (e) { return ''; }
  }
  function lookKeyFor(petId, wearAbove) {
    return String(petId || '') + '|' + aboveWaist(wearAbove || '');
  }
  function currentLookKey(studentId) {
    if (!studentId) return '|';
    return lookKeyFor(wornPetOf(studentId), aboveWaist(wearSig(studentId)));
  }
  /* ---------- 25 Dec 2026: a pupil never loses a finished Pixar picture ----------
     Buying or changing something used to make the picture "out of date", and the old avatar came back until a
     new picture was approved. Now the best finished picture always stays; js/pupil-avatars.js only builds the
     old avatar for a pupil who has no finished picture at all. pictureTodo() still lists what needs painting. */
  function goodPic(u) { return !!u && String(u).indexOf('data:image') === 0; }
  /** 'pet' | 'custom' | 'base' | 'head' | '' : the finished picture to show now. */
  function shownKind(studentId, skipPet) {
    if (!studentId) return '';
    var ch = data.approved[studentId] || null, preferBase = !!(ch && ch.useBasePixar);
    var petPic = !preferBase && ch && ch.petPic && ch.petPic.pet && goodPic(petPortraits[studentId]) ? ch.petPic : null;
    if (petPic && !skipPet && wornPetOf(studentId) === petPic.pet) return 'pet';   // same pet: the picture stays, also with new clothes
    if (!preferBase && customPortraits[studentId]) return 'custom';
    if (pixarBasePortraits[studentId]) return 'base';
    if (headB64[studentId] && isTallImg(heads[studentId])) return 'head';          // a face alone is not a portrait
    if (customPortraits[studentId]) return 'custom';
    return petPic && !skipPet ? 'pet' : '';                                               // better than the old avatar
  }
  /** True when the picture on the screen already has a pet painted in, so a second pet is never drawn. */
  function petPainted(studentId) { return shownKind(studentId) === 'pet'; }
  /** The old layered avatar is only for a pupil without any finished picture. */
  function needsDressing(studentId) {
    var ch = studentId && data.approved[studentId];
    if (!studentId || (ch && ch.useBasePixar)) return false;
    if (shownKind(studentId)) return false;
    return !!aboveWaist(wearSig(studentId));
  }
  /** Things the pupil wears that the finished picture does not show yet (IDs). */
  function notPaintedYet(studentId) {
    var k = shownKind(studentId), ch = data.approved[studentId] || null;
    if (!k || !ch || ch.useBasePixar) return [];
    var has = aboveWaist(k === 'pet' ? (ch.petPic.wear || '') : k === 'custom' ? (ch.customWear === undefined ? wearSig(studentId) : ch.customWear) : '').split(',');
    return aboveWaist(wearSig(studentId)).split(',').filter(function (id) { return id && has.indexOf(id) < 0; });
  }
  /** Only one picture per pupil is downloaded at the start. When the look changes, get the right other one first. */
  var ensuring = {};
  function ensurePicture(studentId) {
    if (!studentId) return Promise.resolve();
    if (ensuring[studentId]) return ensuring[studentId];
    var ch = data.approved[studentId] || null, preferBase = !!(ch && ch.useBasePixar), one = [studentId];
    var wantPet = !preferBase && ch && ch.petPic && ch.petPic.pet && wornPetOf(studentId) === ch.petPic.pet;
    var pr = Promise.resolve();
    if (wantPet && !goodPic(petPortraits[studentId])) pr = readPetPortraits(one);
    ensuring[studentId] = pr.then(function () {
      if (shownKind(studentId) === 'pet' && wantPet) return;
      if (!preferBase && ch && ch.customPortrait && !customPortraits[studentId]) return readCustomPortraits(one);
    }).then(function () {
      var k = shownKind(studentId);
      if ((k === 'pet' && wantPet) || k === 'base' || (k === 'custom' && !preferBase)) return;
      return readPixarBasePortraits(one);
    }).then(function () {
      if (!shownKind(studentId) && petAtOf(studentId)) return readPetPortraits(one);
    }).catch(function () { /* the picture already on the screen stays */ }).then(function () { delete ensuring[studentId]; });
    return ensuring[studentId];
  }
  function isUsingBasePixar(studentId) {
    return !!(studentId && data.approved[studentId] && data.approved[studentId].useBasePixar);
  }
  function hasPendingPixarOrder(studentId) {
    if (!studentId || !Array.isArray(pixarOrders)) return false;
    return pixarOrders.some(function (o) { return o && o.studentId === studentId && o.status === 'pending'; });
  }
  /** SINGLE canonical Pixar getter — returns finished portrait as-is, never composited onto a body. */
  function pixarFor(studentId, opts) {
    if (!studentId) return '';
    var k = shownKind(studentId, !!(opts && opts.skipPetPainted));
    if (!opts && k && k !== 'head' && k !== wantedKind(studentId)) healLater(studentId);
    return k === 'pet' ? petPortraits[studentId] : k === 'custom' ? customPortraits[studentId]
      : k === 'base' ? pixarBasePortraits[studentId] : k === 'head' ? headB64[studentId] : '';
  }
  /** Which picture should be shown, whatever is downloaded so far. */
  function wantedKind(studentId) {
    var ch = data.approved[studentId]; if (!ch) return '';
    if (ch.useBasePixar) return 'base';
    if (ch.petPic && ch.petPic.pet && wornPetOf(studentId) === ch.petPic.pet) return 'pet';
    return ch.customPortrait ? 'custom' : 'base';
  }
  /** The look (or what the pupil owns) can arrive after the pictures. When a better picture is known, fetch it once and show it. */
  var healTimer = 0, healIds = {}, healTried = {};
  function healLater(studentId) {
    if (healIds[studentId] || state !== 'ready') return;
    healIds[studentId] = 1;
    if (healTimer) return;
    healTimer = setTimeout(function () {
      healTimer = 0; var ids = Object.keys(healIds); healIds = {};
      var todo = ids.filter(function (id) {
        var w = wantedKind(id), key = id + '|' + w + '|' + petAtOf(id);
        if (!w || shownKind(id) === w || healTried[key]) return false;
        healTried[key] = 1; return true;
      });
      if (!todo.length) return;
      Promise.all(todo.map(function (id) {
        var before = pixarFor(id);
        return ensurePicture(id).then(function () { var px = pixarFor(id); if (!px || px === before) return false; composed[id] = px; delete dressedReady[id]; return true; });
      })).then(function (r) { if (r.some(Boolean) && on()) rerender(); }).catch(function () {});
    }, 1200);
  }
  /** For trying on another pet: the finished picture without a painted pet. Resolves true when it is ready. */
  function ensurePetFree(studentId) {
    if (!studentId || shownKind(studentId, true)) return Promise.resolve(!!studentId);
    var ch = data.approved[studentId], one = [studentId];
    return (ch && ch.customPortrait && !ch.useBasePixar ? readCustomPortraits(one) : Promise.resolve()).then(function () {
      return shownKind(studentId, true) ? null : readPixarBasePortraits(one);
    }).catch(function () {}).then(function () { return !!shownKind(studentId, true); });
  }
  function isPixarPortraitUrl(u) {
    var s = String(u || '');
    if (/^data:image\//i.test(s)) return true;
    if (/assets\/avatars\/heads\/student-[^/]+\.webp/i.test(s)) return true;
    return false;
  }
  function portraitFor(studentId) {
    if (!studentId) return DEFAULT_PIC;
    var px = pixarFor(studentId);
    if (px) return px;
    return imgFor(studentId) || pictureFor(studentId);
  }

  /* ---------- picture cache (IndexedDB): finished avatar pictures survive a page reload ---------- */
  var PIC_CACHE_VER = 'p42';
  var picDb = null, picDbTried = false;
  function picCacheOpen() {
    if (picDbTried) return Promise.resolve(picDb);
    picDbTried = true;
    return new Promise(function (res) {
      try {
        var rq = root.indexedDB.open('eaa-avatar-pics', 1);
        rq.onupgradeneeded = function () { try { rq.result.createObjectStore('pics'); } catch (e) {} };
        rq.onsuccess = function () { picDb = rq.result; res(picDb); };
        rq.onerror = function () { res(null); };
        setTimeout(function () { res(picDb); }, 1500);
      } catch (e) { res(null); }
    });
  }
  function headKey(id) {
    var c = customPortraits[id];
    var cp = c ? ('|cp' + c.length + ':' + c.slice(-16)) : '';
    var h = headB64[id];
    if (h) return 'b' + h.length + ':' + h.slice(-24) + cp;
    var im = heads[id];
    return 'u' + (im && (im.currentSrc || im.src || '') || '').slice(-60) + cp;
  }
  function picSig(id, look, eq) {
    try { return PIC_CACHE_VER + ASSET_V + '|' + JSON.stringify(look || {}) + '|' + JSON.stringify(avatarEquipFromMonster(eq)) + '|' + headKey(id) + '|' + lockMode(); } catch (e) { return ''; }
  }
  function picCacheGet(id, sig) {
    if (!picDb || !sig) return Promise.resolve(null);
    return new Promise(function (res) {
      try {
        var rq = picDb.transaction('pics', 'readonly').objectStore('pics').get(id);
        rq.onsuccess = function () { var v = rq.result; res(v && v.sig === sig ? v.url : null); };
        rq.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function picCachePut(id, sig, url) {
    if (!picDb || !sig || !url) return;
    try { picDb.transaction('pics', 'readwrite').objectStore('pics').put({ sig: sig, url: url }, id); } catch (e) {}
  }
  function picAssetGet(key, ver) {
    if (!picDb || !key || !ver) return Promise.resolve(null);
    return new Promise(function (res) {
      try {
        var rq = picDb.transaction('pics', 'readonly').objectStore('pics').get(key);
        rq.onsuccess = function () { var v = rq.result; res(v && v.ver === ver && v.url ? v.url : null); };
        rq.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function picAssetPut(key, ver, url) {
    if (!picDb || !key || !ver || !url) return;
    try { picDb.transaction('pics', 'readwrite').objectStore('pics').put({ ver: ver, url: url }, key); } catch (e) {}
  }

  /** Build the deterministic automatic portrait todo list across every pupil (no AI, no pupil names/faces/notes). */
  function computePictureTodoFromSnapshot(snap) {
    snap = snap || {};
    var studentIds = snap.studentIds || [];
    var approved = snap.approved || {};
    var orders = snap.orders || [];
    var prevItems = snap.prevItems || [];
    var getPet = snap.getPet || function () { return ''; };
    var getWear = snap.getWear || function () { return ''; };
    var hasCustom = snap.hasCustom || function () { return false; };
    var nowStr = snap.nowIso || nowIso();

    var prevById = {};
    prevItems.forEach(function (it) { if (it && it.studentId) prevById[it.studentId] = it; });

    var pendOrderById = {};
    orders.forEach(function (o) {
      if (o && o.status === 'pending' && o.studentId && !pendOrderById[o.studentId]) pendOrderById[o.studentId] = o;
    });

    var seen = {};
    var allIds = [];
    studentIds.forEach(function (id) { if (id && !seen[id]) { seen[id] = 1; allIds.push(id); } });
    Object.keys(approved).forEach(function (id) { if (id && !seen[id]) { seen[id] = 1; allIds.push(id); } });
    Object.keys(pendOrderById).forEach(function (id) { if (id && !seen[id]) { seen[id] = 1; allIds.push(id); } });

    var list = [];
    allIds.forEach(function (id) {
      var ch = approved[id] || null;
      var ord = pendOrderById[id] || null;
      if (ch && ch.useBasePixar && !ord) return;

      var pet = String(getPet(id) || '');
      var wear = aboveWaist(getWear(id) || '');
      var clothesIds = wear ? wear.split(',').filter(Boolean) : [];
      var lk = lookKeyFor(pet, wear);
      var prev = prevById[id] || null;
      var samePrev = !!(prev && prev.lookKey === lk);

      if (ord) {
        var oItems = {};
        Object.keys(ord.items || {}).forEach(function (k) {
          if (ord.items[k] && ord.items[k] !== 'none') oItems[k] = String(ord.items[k]);
        });
        var ordKey = lk + '|ord:' + String(ord.id || '');
        var sameOrd = !!(prev && prev.lookKey === ordKey);
        var oEntry = {
          studentId: id,
          petId: pet,
          clothesIds: clothesIds,
          reason: 'studio-order',
          since: (sameOrd && prev.since) ? prev.since : (ord.at ? new Date(ord.at).toISOString() : nowStr),
          lookKey: ordKey,
          orderId: String(ord.id || ''),
          orderItems: oItems
        };
        if (ord.note) oEntry.orderNote = String(ord.note).slice(0, 180);
        if (sameOrd && prev.again) oEntry.again = true;
        list.push(oEntry);
        return;
      }

      if (pet) {
        var pic = ch && ch.petPic;
        var matchesPetPic = !!(pic && pic.pet === pet && aboveWaist(pic.wear || '') === wear);
        if (matchesPetPic && !(samePrev && prev.again)) return;
        var reason = (samePrev && prev.again)
          ? 'make-again'
          : (!pic ? 'new-pet' : (pic.pet !== pet ? 'pet-changed' : 'clothes-changed'));
        var pEntry = {
          studentId: id,
          petId: pet,
          clothesIds: clothesIds,
          reason: reason,
          since: (samePrev && prev.since) ? prev.since : nowStr,
          lookKey: lk
        };
        if (samePrev && prev.again) pEntry.again = true;
        list.push(pEntry);
        return;
      }

      // No pet worn: only add if pupil wears above-waist clothes that do not match customWear
      if (!wear) return;
      var matchesCustom = !!(hasCustom(id) && ch && ch.customWear !== undefined && aboveWaist(ch.customWear) === wear);
      if (matchesCustom && !(samePrev && prev.again)) return;
      var cEntry = {
        studentId: id,
        petId: '',
        clothesIds: clothesIds,
        reason: (samePrev && prev.again) ? 'make-again' : 'clothes-changed',
        since: (samePrev && prev.since) ? prev.since : nowStr,
        lookKey: lk
      };
      if (samePrev && prev.again) cEntry.again = true;
      list.push(cEntry);
    });

    list.sort(function (a, b) {
      return String(a.since || '').localeCompare(String(b.since || '')) || String(a.studentId).localeCompare(String(b.studentId));
    });
    return list;
  }

  function pictureTodo() {
    var st = store();
    var rosterIds = [];
    try {
      var arr = (st && st.getStudents && st.getStudents()) || (st && st.state && st.state.students) || [];
      arr.forEach(function (s) { if (s && s.id && !s.archived) rosterIds.push(s.id); });
    } catch (e) {}
    return computePictureTodoFromSnapshot({
      studentIds: rosterIds,
      approved: data.approved || {},
      orders: pixarOrders || [],
      prevItems: pixarTodoState.items || [],
      getPet: wornPetOf,
      getWear: wearSig,
      hasCustom: function (sid) { return !!(customPortraits[sid] || (data.approved[sid] && data.approved[sid].customPortrait)); },
      nowIso: nowIso()
    });
  }

  function syncPixarTodo(forceFull) {
    var loadP = pixarTodoLoaded ? Promise.resolve() : loadPixarTodo();
    return loadP.then(function () {
      var list = pictureTodo();
      var prevJson = JSON.stringify(pixarTodoState.items || []);
      var nextJson = JSON.stringify(list);
      if (!forceFull && pixarTodoState.seededAll && prevJson === nextJson) {
        return { saved: true, unchanged: true, items: list };
      }
      return persistPixarTodo(list, true);
    });
  }

  function scheduleTodoSync(delayMs) {
    if (pixarTodoTimer) clearTimeout(pixarTodoTimer);
    var ms = (typeof delayMs === 'number' && delayMs >= 0) ? delayMs : 5000;
    pixarTodoTimer = setTimeout(function () {
      pixarTodoTimer = null;
      syncPixarTodo(false).catch(function () {});
    }, ms);
  }

  function approveReadyPicture(entry) {
    if (!entry || !entry.studentId || !entry.dataUrl) {
      return Promise.resolve({ ok: false, error: 'Missing studentId or picture data.' });
    }
    var sid = String(entry.studentId);
    var kind = String(entry.kind || '');
    var isBasePic = (kind === 'base');
    var isShirtRecolor = !!(entry.shirtRecolor || isBasePic);
    var curPet = wornPetOf(sid);
    var curWear = aboveWaist(wearSig(sid));
    var curLk = lookKeyFor(curPet, curWear);
    if (!isShirtRecolor && entry.lookKey && entry.lookKey !== curLk) {
      return Promise.resolve({
        ok: false,
        mismatch: true,
        expectedLookKey: entry.lookKey,
        currentLookKey: curLk,
        error: 'Look changed since this picture was made — kept on the automatic list.'
      });
    }
    var at = nowIso();
    var isPetPic = !isBasePic && !!(entry.petId || (curPet && kind !== 'custom'));
    var petId = String(entry.petId || curPet || '');
    var wearStr = aboveWaist(Array.isArray(entry.clothesIds) ? entry.clothesIds.join(',') : (entry.wear !== undefined ? entry.wear : curWear));
    var writeP = isBasePic
      ? writePixarBaseRow(sid, entry.dataUrl)
      : (isPetPic ? writePetPortraitRow(sid, entry.dataUrl) : writeCustomPortraitRow(sid, entry.dataUrl));
    return writeP.then(function () {
      if (!data.approved[sid]) data.approved[sid] = { skin: 'auto', tee: TEES[6], wear: {}, head: true, at: at };
      data.approved[sid].at = at;
      if (isBasePic) {
        pixarBasePortraits[sid] = entry.dataUrl;
        pixarBaseVer[sid] = at;
        data.approved[sid].baseAt = at;
        picAssetPut('base:' + sid, at, entry.dataUrl);
        savePixarBaseLocal();
        if (!petPainted(sid) && !customPortraits[sid]) composed[sid] = entry.dataUrl;
      } else if (isPetPic) {
        delete data.approved[sid].useBasePixar;
        petPortraits[sid] = entry.dataUrl;
        petLoadedAt[sid] = at;
        data.approved[sid].petPic = { pet: petId, wear: wearStr, at: at };
        picAssetPut('pet:' + sid, at, entry.dataUrl);
        composed[sid] = entry.dataUrl;
      } else {
        if (!entry.shirtRecolor) delete data.approved[sid].useBasePixar;
        customPortraits[sid] = entry.dataUrl;
        customPortraitsVer[sid] = at;
        data.approved[sid].customPortrait = true;
        data.approved[sid].useCustomPortrait = true;
        if (!entry.shirtRecolor || wearStr) data.approved[sid].customWear = wearStr;
        data.approved[sid].customAt = at;
        picAssetPut('custom:' + sid, at, entry.dataUrl);
        saveCustomLocal();
        if (!petPainted(sid)) composed[sid] = entry.dataUrl;
      }
      delete dressedReady[sid];
      // Clear any again flag for this pupil when approving their current look (not plain shirt recolor)
      if (!isShirtRecolor) {
        pixarTodoState.items = (pixarTodoState.items || []).filter(function (x) { return !x || x.studentId !== sid; });
      }
      if (entry.orderId) {
        pixarOrders.forEach(function (o) { if (o && o.id === entry.orderId) { o.status = 'delivered'; o.deliveredAt = Date.now(); } });
      }
      return save().then(function () {
        if (entry.orderId) return persistPixarOrders().catch(function () {});
      }).then(function () {
        return isShirtRecolor ? Promise.resolve() : syncPixarTodo(true);
      }).then(function () {
        updateBoardAvatarDom(sid);
        if (on()) rerender();
        return { ok: true, studentId: sid, at: at, kind: isBasePic ? 'base' : (isPetPic ? 'pet' : 'custom'), isPetPic: isPetPic };
      });
    }).catch(function (err) {
      return { ok: false, error: String(err && err.message || err || 'Could not save approved picture.') };
    });
  }

  function markTodoAgain(studentId) {
    if (!studentId) return Promise.resolve({ saved: false, error: 'Missing studentId' });
    var sid = String(studentId);
    var pet = wornPetOf(sid);
    var wear = aboveWaist(wearSig(sid));
    var lk = lookKeyFor(pet, wear);
    var found = false;
    var items = (pixarTodoState.items || []).map(function (it) {
      if (it && it.studentId === sid) {
        found = true;
        return Object.assign({}, it, { petId: pet, clothesIds: wear ? wear.split(',').filter(Boolean) : [], lookKey: lk, reason: 'make-again', again: true });
      }
      return it;
    });
    if (!found) {
      items.push({
        studentId: sid,
        petId: pet,
        clothesIds: wear ? wear.split(',').filter(Boolean) : [],
        reason: 'make-again',
        since: nowIso(),
        lookKey: lk,
        again: true
      });
    }
    pixarTodoState.items = items;
    return syncPixarTodo(true);
  }

  var loadPromise = null;
  var activeClassReady = false;
  var lastEquipSig = {};
  function equipSignature(id) {
    try { return JSON.stringify(avatarEquipFromMonster(equippedOf(id))); } catch (e) { return ''; }
  }
  function load() {
    ensureCss();
    installStoreSyncHook();
    if (state === 'loading' && loadPromise) return loadPromise;
    state = 'loading';
    activeClassReady = false;
    loadPromise = ensureCatalog().then(function () {
      return Promise.all([readJson().catch(function () { return {}; }), fetchWear(), fetchPixarAnchors()]);
    }).then(function (res) {
      var d = res[0] || {};
      // Earned Mode is the default when nothing was chosen; a saved choice (Free or Earned) is respected.
      data = { approved: d.approved || {}, pending: d.pending || {}, removed: d.removed || {}, settings: Object.assign({ lockMode: 'earned' }, d.settings || {}) };
      seedBuiltinDefaults();
      var ids = Object.keys(data.approved).concat(Object.keys(data.pending));
      BUILTIN_HEADS.forEach(function (sid) { if (ids.indexOf(sid) < 0) ids.push(sid); });
      var activeId = '';
      try { var stA0 = store(); var ac0 = stA0 && stA0.getActiveClass && stA0.getActiveClass(); activeId = ac0 && ac0.id || ''; } catch (eA0) {}
      var classOf = {};
      try {
        ((store() && store().state && store().state.students) || []).forEach(function (st) {
          if (!st || !st.id) return;
          classOf[st.id] = st.classId;
          if (activeId && st.classId === activeId && ids.indexOf(st.id) < 0) ids.push(st.id);
        });
      } catch (eC0) {}
      var firstHeadIds = [], restHeadIds = [];
      ids.forEach(function (id) { (activeId && classOf[id] === activeId ? firstHeadIds : restHeadIds).push(id); });

      function loadHeadGroup(groupIds) {
        // Egress optimization: fetch ONLY the single active portrait each pupil actually displays
        // (pet -> custom -> base -> legacy head), instead of downloading all 4 sets per pupil!
        var needPet = [], needCustom = [], needBase = [], missHead = [];
        groupIds.forEach(function (id) {
          var ch = data.approved[id];
          var wantBase = !!(ch && ch.useBasePixar);
          var wornNow = wornPetOf(id);   // '' can also mean: what the pupil owns has not arrived yet
          var hasPet = !!(!wantBase && petAtOf(id) && (!wornNow || wornNow === ch.petPic.pet));
          var hasCustom = !!(!wantBase && !hasPet && ch && ch.customPortrait);
          if (hasPet) {
            needPet.push(id);
          } else if (hasCustom) {
            needCustom.push(id);
          } else {
            needBase.push(id);
          }
          if (!headB64[id] && !hasPet && !hasCustom && !(ch && ch.baseAt) && (!pixarBasePortraits[id] || needsDressing(id))) {
            missHead.push(id);
          }
        });
        return Promise.all([
          needPet.length ? readPetPortraits(needPet) : Promise.resolve(),
          needBase.length ? readPixarBasePortraits(needBase) : Promise.resolve(),
          needCustom.length ? readCustomPortraits(needCustom) : Promise.resolve(),
          missHead.length ? readHeadRows(missHead) : Promise.resolve(),
          pixarOrdersLoaded ? Promise.resolve() : loadPixarOrders(),
          pixarTodoLoaded ? Promise.resolve() : loadPixarTodo()
        ]).then(function () {
          // a picture that did not arrive must not bring the old avatar back
          var left = groupIds.filter(function (id) { return !pixarFor(id) && needBase.indexOf(id) < 0; });
          return left.length ? readPixarBasePortraits(left) : null;
        }).then(function () {
          return readPetPortraits(groupIds.filter(function (id) { return !pixarFor(id) && petAtOf(id); }));
        }).then(function () {
          return Promise.all(groupIds.map(function (id) {
            if (pixarFor(id) && !needsDressing(id)) return null;
            return heads[id] ? null : fetchHead(id).then(function (im) { if (im) heads[id] = im; });
          }));
        }).then(function () {
          if (IS_LOCAL_DEV) {
            groupIds.forEach(function (sid) {
              if (data.approved[sid] && data.approved[sid].localDevDefault && !heads[sid] && !pixarFor(sid)) {
                delete data.approved[sid];
              }
            });
          }
        });
      }

      function composeGroup(groupIds, includeDefaults) {
        var valid = includeDefaults ? groupIds.slice() : groupIds.filter(function (id) { return !!data.approved[id]; });
        return valid.reduce(function (pr, id) {
          return pr.then(function () {
            // Single clean Pixar pipeline: never composite a body over a finished Pixar portrait!
            var dress = needsDressing(id), px = pixarFor(id);
            if (px && !dress) {
              composed[id] = px;
              return;
            }
            if (data.approved[id]) {
              var eq = equippedOf(id), look = ownedLook(id, data.approved[id]);
              lastEquipSig[id] = JSON.stringify(avatarEquipFromMonster(eq));
              var sig = picSig(id, look, eq);
              return picCacheGet(id, sig).then(function (hit) {
                if (hit) { composed[id] = hit; dressedReady[id] = 1; return; }
                return compose(look, heads[id], eq, 'smile', id).then(function (u) { composed[id] = u; dressedReady[id] = 1; picCachePut(id, sig, u); }).catch(function () { /* keep monster */ });
              });
            }
            if (includeDefaults && !composedDefault[id]) {
              var dEq = equippedOf(id), dLook = defaultChoice(id), dKey = 'def:' + id;
              var dSig = picSig(dKey, dLook, dEq);
              return picCacheGet(dKey, dSig).then(function (hit) {
                if (hit) { composedDefault[id] = hit; return; }
                return Promise.resolve(heads[id] || defaultHeadFor(id)).then(function (h) {
                  return compose(dLook, h, dEq, 'smile', id).then(function (u) {
                    composedDefault[id] = u;
                    picCachePut(dKey, dSig, u);
                  });
                }).catch(function () { /* keep placeholder */ });
              });
            }
          }).then(function () { return new Promise(function (r) { setTimeout(r, 0); }); });
        }, Promise.resolve());
      }

      return picCacheOpen().then(function () {
        // 1. Fetch & compose the active class FIRST (both custom & default full-body avatars) so Class Board / Shop render immediately (<1s)
        return loadHeadGroup(firstHeadIds).then(function () {
          return composeGroup(firstHeadIds, true);
        });
      }).then(function () {
        activeClassReady = true;
        if (firstHeadIds.length && on()) { try { rerender(); } catch (eR) {} }
        // 2. Fetch & compose remaining classes quietly in the background
        return loadHeadGroup(restHeadIds).then(function () {
          return composeGroup(restHeadIds, false);
        });
      }).then(function () {
        var curActiveId = '';
        try { var stA1 = store(); var ac1 = stA1 && stA1.getActiveClass && stA1.getActiveClass(); curActiveId = ac1 && ac1.id || ''; } catch (eA1) {}
        state = 'ready';
        loadPromise = null;
        if (on()) {
          if (curActiveId !== activeId || !firstHeadIds.length) {
            rerender();
          } else {
            try { if (root.dispatchEvent && typeof CustomEvent === 'function') root.dispatchEvent(new CustomEvent('eaa:avatars-ready')); } catch (eEv) {}
          }
        }
        setTimeout(syncAllChanged, 2500);
        setTimeout(syncAllChanged, 6500);
        if (!pixarTodoState.seededAll) {
          setTimeout(function () { syncPixarTodo(true).catch(function () {}); }, 1500);
        }
      });
    }).catch(function (e) {
      lastError = String(e && e.message || e);
      state = 'ready';
      loadPromise = null;
      if (on()) rerender();
    });
    return loadPromise;
  }

  function studentRecord(id) {
    var st = store();
    if (!st || !id) return null;
    try {
      if (st.getStudentById) return st.getStudentById(id);
      if (st.getStudents) {
        var all = st.getStudents() || [];
        for (var i = 0; i < all.length; i++) { if (all[i] && all[i].id === id) return all[i]; }
      }
    } catch (e) {}
    return null;
  }

  function equippedOf(id) {
    try {
      var st = store();
      var sRec = studentRecord(id);
      var mcEq = (sRec && sRec.monster_customization && sRec.monster_customization.equipped) || {};
      var p = st && st.getMonsterProfile ? st.getMonsterProfile(id) : null;
      var pEq = (p && p.equipped) || {};
      return Object.assign({}, mcEq, pEq);
    } catch (e) { return {}; }
  }

  // Normalize Monster Studio / Closet equipped slots into Avatar slots so hats, wings, medals, held props & pets all sync cleanly
  function avatarEquipFromMonster(rawEq) {
    var out = {};
    if (!rawEq || typeof rawEq !== 'object') return out;
    var checkSlots = ['backpack', 'cape', 'legs', 'shoes', 'clothing', 'outfit', 'neck', 'accessory', 'wig', 'glasses', 'headwear', 'hats', 'hat'];
    for (var i = 0; i < checkSlots.length; i++) {
      var slot = checkSlots[i];
      var val = rawEq[slot];
      if (!val || val === 'none') continue;
      var mapped = MONSTER_TO_AVATAR_EQUIV[val] || val;
      var targetSlot = SLOT_BY_ITEM[mapped];
      if (targetSlot) out[targetSlot] = mapped;
    }
    if (rawEq.wings && rawEq.wings !== 'none' && !out.backpack) {
      var wId = MONSTER_TO_AVATAR_EQUIV[rawEq.wings] || rawEq.wings;
      if (SLOT_BY_ITEM[wId] === 'backpack') out.backpack = wId;
    }
    if (rawEq.pet && rawEq.pet !== 'none') out.pet = rawEq.pet;
    if (!out.pet && rawEq.creature && EXTRA_PETS[rawEq.creature]) out.pet = rawEq.creature;
    if (rawEq.aura && rawEq.aura !== 'none') out.aura = rawEq.aura;
    return out;
  }

  function effectiveWear(choice, eq, studentId, headImg) {
    var merged = avatarEquipFromMonster(eq);
    var cw = (choice && choice.wear) || {};
    Object.keys(cw).forEach(function (slot) {
      var v = cw[slot];
      if (v === 'none') {
        delete merged[slot];
      } else if (v) {
        merged[slot] = MONSTER_TO_AVATAR_EQUIV[v] || v;
      }
    });
    if (!cw.legs && !merged.legs && (studentId || (choice && choice.gender))) {
      var isGirl = genderOf(studentId, choice, headImg) === 'girl';
      var hasSuit = !!(merged.clothing && FULL_BODY_SUITS[merged.clothing]);
      if (isGirl && !hasSuit) merged.legs = 'av-legs-skirt';
    }
    return merged;
  }

  function studentOwnsItem(studentId, itemId) {
    if (!studentId || !itemId || itemId === 'none') return false;
    if (root.ClubLines && root.ClubLines.owns(studentId, itemId)) return true;   // bought at home in the clubhouse
    var st = store();
    var equiv = AVATAR_TO_MONSTER_EQUIV[itemId] || [];
    var apw = data.approved && data.approved[studentId] && data.approved[studentId].wear;
    var prof = null, sRec = null, inv = [], monEq = null;
    try { monEq = avatarEquipFromMonster(equippedOf(studentId)); } catch (e0) {}
    try {
      if (st) {
        prof = st.getMonsterProfile ? st.getMonsterProfile(studentId) : null;
        sRec = studentRecord(studentId);
        inv = st.getStudentInventory ? (st.getStudentInventory(studentId) || []) : [];
      }
    } catch (e1) {}
    var csCos = null, csAv = null;
    try {
      if (st && st.state && st.state.classroomStore && st.state.classroomStore.cosmetics) {
        var cEntry = st.state.classroomStore.cosmetics[studentId];
        if (cEntry) {
          csAv = Array.isArray(cEntry.avatar) ? cEntry.avatar : (Array.isArray(cEntry.avatarOwned) ? cEntry.avatarOwned : []);
          csCos = Array.isArray(cEntry.owned) ? cEntry.owned : [];
        }
      }
    } catch (e2) {}
    var unlocked = []
      .concat(prof && Array.isArray(prof.unlockedItems) ? prof.unlockedItems : [])
      .concat(sRec && sRec.monster_customization && Array.isArray(sRec.monster_customization.unlockedItems) ? sRec.monster_customization.unlockedItems : []);
    if (root.PupilProgression && typeof root.PupilProgression.resolveItemOwnership === 'function') {
      return root.PupilProgression.resolveItemOwnership({
        avatarOwned: csAv,
        approvedWear: apw,
        monsterEquipped: monEq,
        unlockedItems: unlocked,
        inventory: inv,
        cosmeticsOwned: csCos
      }, itemId, equiv);
    }
    var checkIds = [itemId].concat(equiv);
    var inMap = function (obj, id) {
      if (!obj || typeof obj !== 'object') return false;
      return Object.keys(obj).some(function (k) { return obj[k] === id; });
    };
    return checkIds.some(function (cid) {
      if ((csAv && csAv.indexOf(cid) >= 0) || unlocked.indexOf(cid) >= 0 || (csCos && csCos.indexOf(cid) >= 0)) return true;
      if (inMap(apw, cid) || inMap(monEq, cid)) return true;
      return inv.some(function (entry) { return (typeof entry === 'string' ? entry : (entry && (entry.itemId || entry.id))) === cid; });
    });
  }

  // ---------- Teacher Earned-Mode vs Free Dress-Up lock helper ----------
  // Canonical 5-tier Rarity Gates (js/pupil-progression.js): 1 / 3 / 5 / 7 / 9 (+ auras Lv 3).
  function levelMap() {
    return (root.PupilProgression && root.PupilProgression.ITEM_LEVEL_BY_RARITY)
      || (root.PupilRanks && root.PupilRanks.ITEM_LEVEL_BY_RARITY)
      || { common: 1, rare: 3, epic: 5, legendary: 7, mythic: 9 };
  }
  function effectMinLevel() {
    return (root.PupilProgression && root.PupilProgression.EFFECT_LEVEL)
      || (root.PupilRanks && root.PupilRanks.EFFECT_LEVEL)
      || 3;
  }
  function reqLevelForItem(itemId) {
    if (!itemId || itemId === 'none' || FREE_STARTER_ITEMS[itemId]) return 1;
    var map = levelMap();
    var rar = rarityOf(itemId);
    var req = map[rar] || (rar === 'mythic' ? 9 : 1);
    if (slotOf(itemId) === 'aura') req = Math.max(req, effectMinLevel());
    return req;
  }
  function pupilLevel(studentId) {
    if (root.PupilRanks && studentId) { try { return root.PupilRanks.levelOf(studentId); } catch (eR) { /* old rule below */ } }
    var st = store(), lvl = 1;
    if (st && studentId && st.calculateMonsterState) {
      try {
        var ms = st.calculateMonsterState(studentId), sRec = studentRecord(studentId);
        lvl = Number((ms && (ms.currentLevel || ms.level || ms.highestUnlockedLevel)) || (sRec && sRec.level)) || 1;
      } catch (e) { lvl = 1; }
    }
    return lvl;
  }
  function itemLockInfo(studentId, itemId) {
    if ((ui.tab === 'wardrobe' && !studentId && !inClassMode()) || lockMode() !== 'earned') return { locked: false, label: '' };
    if (!itemId || itemId === 'none' || FREE_STARTER_ITEMS[itemId]) return { locked: false, label: '' };
    if (studentId && studentOwnsItem(studentId, itemId)) return { locked: false, label: '' };
    var pObj = petById(itemId);
    var req = reqLevelForItem(itemId);
    var lvl = pupilLevel(studentId);
    if (lvl < req) return { locked: true, label: '🔒 Lv ' + req };
    if (pObj) {
      return { locked: true, label: '🪙 Shop' };
    }
    // When ClassroomStore is active in earned mode, reaching the rank unlocks items to buy in the Shop rather than granting free wear.
    if (root.ClassroomStore && root.ClassroomStore.avatar) return { locked: true, label: '🪙 Shop' };
    return { locked: false, label: '' };
  }

  // ---------- seamless skin-tone matching & 3D neck integration ----------
  function medianOf(arr) {
    if (!arr.length) return 0;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    return s[s.length >> 1];
  }

  function analyzeHead(headImg) {
    if (!headImg) return { skinRgb: TONE_PRESET_RGB.light, backHair: null, chinNorm: CHIN, headScale: 1, eyeNorm: 0.530, topNorm: 0.202 };
    if (headInfoCache && headInfoCache.has(headImg)) return headInfoCache.get(headImg);
    var S = 128, c = document.createElement('canvas'); c.width = S; c.height = S;
    var g = c.getContext('2d');
    g.drawImage(headImg, 0, 0, S, S);
    var px = g.getImageData(0, 0, S, S).data;

    function samplePatch(x0, y0, x1, y1) {
      var rs = [], gs = [], bs = [];
      for (var y = y0; y < y1; y++) {
        for (var x = x0; x < x1; x++) {
          var o = (y * S + x) * 4;
          var r = px[o], gr = px[o + 1], b = px[o + 2], a = px[o + 3];
          if (a > 220 && r > gr && (r - b) > 18 && r < 248) {
            rs.push(r); gs.push(gr); bs.push(b);
          }
        }
      }
      return rs.length > 4 ? [medianOf(rs), medianOf(gs), medianOf(bs)] : null;
    }

    var cL = samplePatch(44, 72, 53, 83);
    var cR = samplePatch(75, 72, 84, 83);
    var ch = samplePatch(57, 88, 71, 97);
    var pts = [];
    if (cL) pts.push(cL);
    if (cR) pts.push(cR);
    if (ch) { pts.push(ch); pts.push(ch); }
    var skinRgb = TONE_PRESET_RGB.light.slice();
    if (pts.length) {
      var sr = 0, sg = 0, sb = 0;
      pts.forEach(function (p) { sr += p[0]; sg += p[1]; sb += p[2]; });
      skinRgb = [
        Math.max(60, Math.min(245, Math.round((sr / pts.length) * 1.05))),
        Math.max(45, Math.min(220, Math.round((sg / pts.length) * 1.05))),
        Math.max(35, Math.min(205, Math.round((sb / pts.length) * 1.05)))
      ];
    }

    var lCount = 0, rCount = 0, hPts = [];
    for (var hy = 93; hy < 114; hy++) {
      for (var lx = 28; lx < 46; lx++) {
        var lo = (hy * S + lx) * 4;
        if (px[lo + 3] > 180) { lCount++; hPts.push([px[lo], px[lo + 1], px[lo + 2]]); }
      }
      for (var rx = 82; rx < 100; rx++) {
        var ro = (hy * S + rx) * 4;
        if (px[ro + 3] > 180) { rCount++; hPts.push([px[ro], px[ro + 1], px[ro + 2]]); }
      }
    }
    var backHair = null;
    if (lCount > 60 && rCount > 60 && hPts.length > 120) {
      var lums = hPts.map(function (p) { return (p[0] + p[1] + p[2]) / 3; }).sort(function (a, b) { return a - b; });
      var q25 = lums[Math.floor(lums.length * 0.25)] + 12;
      var dr = [], dg = [], db = [];
      hPts.forEach(function (p) {
        if ((p[0] + p[1] + p[2]) / 3 <= q25) { dr.push(p[0]); dg.push(p[1]); db.push(p[2]); }
      });
      var hr = Math.max(12, Math.min(200, Math.round(medianOf(dr) * 0.78)));
      var hg = Math.max(10, Math.min(190, Math.round(medianOf(dg) * 0.78)));
      var hb = Math.max(10, Math.min(185, Math.round(medianOf(db) * 0.78)));
      var minX = S, maxX = 0, maxY = 96;
      for (var sx = 0; sx < S; sx++) {
        if (px[(98 * S + sx) * 4 + 3] > 160) {
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
        }
      }
      for (var sy = 90; sy < S; sy++) {
        var rowHit = false;
        for (var cx = 26; cx < 48; cx++) { if (px[(sy * S + cx) * 4 + 3] > 160) rowHit = true; }
        for (var cx2 = 80; cx2 < 102; cx2++) { if (px[(sy * S + cx2) * 4 + 3] > 160) rowHit = true; }
        if (rowHit && sy > maxY) maxY = sy;
      }
      if (maxX > minX + 16) {
        backHair = {
          color: 'rgb(' + hr + ',' + hg + ',' + hb + ')',
          x1Norm: (minX + 3.5) / S,
          x2Norm: (maxX - 3.5) / S,
          y1Norm: 89 / S,
          y2Norm: (maxY - 1.5) / S
        };
      }
    }

    var chinYAlpha = Math.round(CHIN * S);
    for (var cy2 = 116; cy2 >= 80; cy2--) {
      var cHits = 0;
      for (var cx3 = 56; cx3 <= 72; cx3++) {
        if (px[(cy2 * S + cx3) * 4 + 3] > 180) cHits++;
      }
      if (cHits >= 4) { chinYAlpha = cy2; break; }
    }
    var chinYSkin = -1;
    for (var cy3 = 116; cy3 >= 80; cy3--) {
      var sHits = 0;
      for (var cx4 = 54; cx4 <= 74; cx4++) {
        var co = (cy3 * S + cx4) * 4;
        if (px[co + 3] > 180 &&
            Math.abs(px[co] - skinRgb[0]) < 75 &&
            Math.abs(px[co + 1] - skinRgb[1]) < 70 &&
            px[co] >= px[co + 1] - 6) {
          sHits++;
        }
      }
      if (sHits >= 4) { chinYSkin = cy3; break; }
    }
    var chinY = (chinYSkin >= 82 && (chinYAlpha - chinYSkin) >= 4) ? chinYSkin : chinYAlpha;
    var chinNorm = Math.max(0.72, Math.min(0.84, (chinY + 0.5) / S));

    // Detect central hair crown top (x = 46..82 in 128px) so crowns/bows rest snugly on hair without floating
    var topY = Math.round(0.202 * S);
    for (var ty = 3; ty < 60; ty++) {
      var tHits = 0;
      for (var tx = 46; tx <= 82; tx++) {
        if (px[(ty * S + tx) * 4 + 3] > 160) tHits++;
      }
      if (tHits >= 6) { topY = ty; break; }
    }
    var topNorm = Math.max(0.05, Math.min(0.32, topY / S));

    // Detect actual eye pupil center line strictly inside the inner face oval (x = 42..86, y = 54..78)
    var eyeYs = [];
    for (var ey = 54; ey <= 78; ey++) {
      for (var ex = 42; ex <= 86; ex++) {
        var eo = (ey * S + ex) * 4;
        if (px[eo + 3] > 210) {
          var elum = (px[eo] + px[eo + 1] + px[eo + 2]) / 3;
          if (elum < 62) eyeYs.push(ey);
        }
      }
    }
    var eyeNorm = eyeYs.length >= 10 ? Math.max(0.475, Math.min(0.575, (medianOf(eyeYs) + 0.5) / S)) : 0.530;

    // Perceptual Head Mass Normalization (solves close-cropped / oversized portraits like 3a-207, 4a-314, 3a-351):
    // Combine upper-head silhouette area above chin (y <= chinY, unaffected by long shoulder hair),
    // temple/cheek silhouette width around eye level, and cranium height (chinNorm - topNorm).
    var upperHits = 0;
    for (var uy = 0; uy <= chinY && uy < S; uy++) {
      for (var ux = 0; ux < S; ux++) {
        if (px[(uy * S + ux) * 4 + 3] > 140) upperHits++;
      }
    }
    var upperArea = upperHits / (S * S);
    var eyeRow = Math.round(eyeNorm * S);
    var silSpans = [];
    for (var sy2 = Math.max(10, eyeRow - 10); sy2 <= Math.min(chinY - 4, eyeRow + 10); sy2++) {
      var slx = -1, srx = -1;
      for (var sx2 = 0; sx2 < S; sx2++) {
        if (px[(sy2 * S + sx2) * 4 + 3] > 140) {
          if (slx < 0) slx = sx2;
          srx = sx2;
        }
      }
      if (slx >= 0 && (srx - slx) >= 20) silSpans.push((srx - slx + 1) / S);
    }
    var silW = silSpans.length >= 3 ? medianOf(silSpans) : 0.475;
    var cranH = Math.max(0.40, (chinY - topY) / S);
    var sArea = 0.468 / Math.sqrt(Math.max(0.16, upperArea));
    var sWidth = 0.468 / Math.max(0.36, silW);
    var sHeight = 0.538 / Math.max(0.42, cranH);
    var rawScale = sArea * 0.55 + sWidth * 0.25 + sHeight * 0.20;
    var headScale = rawScale > 1.0
      ? Math.min(1.03, 1.0 + (rawScale - 1.0) * 0.45)
      : Math.max(0.74, rawScale);

    var out = { skinRgb: skinRgb, backHair: backHair, chinNorm: chinNorm, headScale: headScale, eyeNorm: eyeNorm, topNorm: topNorm };
    if (headInfoCache) headInfoCache.set(headImg, out);
    return out;
  }

  function getGradedBody(bodyLightImg, skinMaskImg, targetRgb, pose) {
    if (!skinMaskImg) return bodyLightImg;
    var key = (pose || 'stand') + ':' + targetRgb.join(',');
    if (gradedBodyCache[key]) return gradedBodyCache[key];

    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    g.drawImage(bodyLightImg, 0, 0, BODY_W, BODY_H);
    var bd = g.getImageData(0, 0, BODY_W, BODY_H), bp = bd.data;

    var mc = document.createElement('canvas'); mc.width = BODY_W; mc.height = BODY_H;
    var mg = mc.getContext('2d');
    mg.drawImage(skinMaskImg, 0, 0, BODY_W, BODY_H);
    var mp = mg.getImageData(0, 0, BODY_W, BODY_H).data;

    if (!bodyRefRgb) {
      var rrs = [], rgs = [], rbs = [];
      for (var ry = 54; ry < 80; ry++) {
        for (var rx = 236; rx < 276; rx++) {
          var ro = (ry * BODY_W + rx) * 4;
          if (bp[ro + 3] > 200) { rrs.push(bp[ro]); rgs.push(bp[ro + 1]); rbs.push(bp[ro + 2]); }
        }
      }
      bodyRefRgb = rrs.length ? [medianOf(rrs), medianOf(rgs), medianOf(rbs)] : [232, 173, 146];
    }

    var kR = targetRgb[0] / Math.max(1, bodyRefRgb[0]);
    var kG = targetRgb[1] / Math.max(1, bodyRefRgb[1]);
    var kB = targetRgb[2] / Math.max(1, bodyRefRgb[2]);
    var cyChin = NECK_Y - 2;

    for (var y = 0; y < BODY_H; y++) {
      var dyNorm = (y - cyChin) / 16.0;
      var dy2 = dyNorm * dyNorm;
      for (var x = 0; x < BODY_W; x++) {
        var i = (y * BODY_W + x) * 4;
        var sa = mp[i + 3] / 255.0;
        if (sa <= 0.004) continue;
        var nr = Math.min(255, bp[i] * kR);
        var ng = Math.min(255, bp[i + 1] * kG);
        var nb = Math.min(255, bp[i + 2] * kB);
        var rMix = bp[i] * (1 - sa) + nr * sa;
        var gMix = bp[i + 1] * (1 - sa) + ng * sa;
        var bMix = bp[i + 2] * (1 - sa) + nb * sa;

        if (dy2 < 1.0 && x > 220 && x < 292) {
          var dxNorm = (x - 256.0) / 34.0;
          var ell = dxNorm * dxNorm + dy2;
          if (ell < 1.0) {
            var sh = (1.0 - ell) * 0.22 * sa;
            rMix *= (1.0 - sh * 0.75);
            gMix *= (1.0 - sh * 0.92);
            bMix *= (1.0 - sh * 1.05);
          }
        }
        bp[i] = rMix; bp[i + 1] = gMix; bp[i + 2] = bMix;
      }
    }
    g.putImageData(bd, 0, 0);
    gradedBodyCache[key] = c;
    return c;
  }

  function getGradedLeg(legImg, legId, targetRgb) {
    if (!legImg || (legId !== 'av-legs-shorts' && legId !== 'av-legs-denim-shorts' && legId !== 'av-legs-skirt')) {
      return legImg;
    }
    var key = legId + ':' + targetRgb.join(',');
    if (gradedLegCache[key]) return gradedLegCache[key];

    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    g.drawImage(legImg, 0, 0, BODY_W, BODY_H);
    var idat = g.getImageData(0, 495, BODY_W, 175), p = idat.data;
    var kR = targetRgb[0] / 165.0, kG = targetRgb[1] / 121.0, kB = targetRgb[2] / 90.0;
    for (var i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 80) continue;
      var r = p[i], gr = p[i + 1], b = p[i + 2];
      if (Math.abs(r - 165) < 46 && Math.abs(gr - 121) < 40 && Math.abs(b - 90) < 38 && (r - gr) > 20 && (gr - b) > 12) {
        p[i] = Math.min(255, Math.round(r * kR));
        p[i + 1] = Math.min(255, Math.round(gr * kG));
        p[i + 2] = Math.min(255, Math.round(b * kB));
      }
    }
    g.putImageData(idat, 0, 495);
    gradedLegCache[key] = c;
    return c;
  }

  // Full anatomical bare-forearm + 5-finger hand layer for Wave / Cheer (drawn underneath posed sleeves so cuffs overlap wrists naturally with zero gaps)
  var posedArmCache = {};
  function buildBareArmLayer(gradedBody, skinMask, keyPrefix, keepLeft, keepRight, minY) {
    if (!gradedBody || (!keepLeft && !keepRight)) return null;
    var key = keyPrefix + ':' + (keepLeft ? 'L' : '-') + (keepRight ? 'R' : '-') + ':' + (minY || 0);
    if (posedArmCache[key]) return posedArmCache[key];
    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    g.drawImage(gradedBody, 0, 0, BODY_W, BODY_H);
    var out = g.getImageData(0, 0, BODY_W, BODY_H), od = out.data;
    var md = null;
    if (skinMask) {
      var m = document.createElement('canvas'); m.width = BODY_W; m.height = BODY_H;
      var mg = m.getContext('2d');
      mg.drawImage(skinMask, 0, 0, BODY_W, BODY_H);
      md = mg.getImageData(0, 0, BODY_W, BODY_H).data;
    }
    var yStart = minY || 32;
    for (var y = 0; y < BODY_H; y++) {
      for (var x = 0; x < BODY_W; x++) {
        var o = (y * BODY_W + x) * 4;
        var inArm = (y >= yStart && y < 468) && ((keepLeft && x < 175) || (keepRight && x > 337));
        if (!inArm) {
          od[o + 3] = 0;
        } else if (md) {
          od[o + 3] = Math.round(od[o + 3] * (md[o + 3] / 255));
        }
      }
    }
    g.putImageData(out, 0, 0);
    posedArmCache[key] = c;
    return c;
  }

  // Match any exposed V-neck collar, forearm, or hand skin on outfits to the pupil's exact skin tone
  function getGradedTop(topImg, topId, targetRgb, pose) {
    if (!topImg) return topImg;
    var pName = pose || 'stand';
    var isPosedOutfit = (pName === 'wave' || pName === 'cheer') && !!POSED_TOPS[topId] && !TORSO_ONLY_TOPS[topId];
    var isStandArmor = (pName === 'stand') && (topId === 'clothing-dragon-armor' || topId === 'cs-hero-suit');
    if (!VNECK_TOPS[topId] && !isPosedOutfit && !isStandArmor) return topImg;

    var key = topId + ':' + pName + ':' + targetRgb.join(',');
    if (gradedTopCache[key]) return gradedTopCache[key];

    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    g.drawImage(topImg, 0, 0, BODY_W, BODY_H);

    if (!isPosedOutfit && !isStandArmor) {
      var idat = g.getImageData(180, 0, 152, 240), p = idat.data;
      var kR = targetRgb[0] / 166.0, kG = targetRgb[1] / 122.0, kB = targetRgb[2] / 91.0;
      var changed = false;
      for (var i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 80) continue;
        var r = p[i], gr = p[i + 1], b = p[i + 2];
        if (Math.abs(r - 166) < 42 && Math.abs(gr - 122) < 38 && Math.abs(b - 91) < 36 && (r - gr) > 20 && (gr - b) > 12) {
          p[i] = Math.min(255, Math.round(r * kR));
          p[i + 1] = Math.min(255, Math.round(gr * kG));
          p[i + 2] = Math.min(255, Math.round(b * kB));
          changed = true;
        }
      }
      if (changed) g.putImageData(idat, 180, 0);
      gradedTopCache[key] = c;
      return c;
    }

    // Posed Wave / Cheer outfit (or exposed-skin stand suit): grade exposed 5-finger hands, forearms, and V-neck collars
    var full = g.getImageData(0, 36, BODY_W, 450), fp = full.data;
    var pkR = targetRgb[0] / 200.0, pkG = targetRgb[1] / 160.0, pkB = targetRgb[2] / 133.0;
    var hasVneck = !!VNECK_TOPS[topId];
    var hasBareHands = !NO_ARM_SKIN_GRADE[topId] && (topId !== 'cs-mummy-wrap' && topId !== 'cs-knight-armor');
    var anyChanged = false;

    for (var py = 0; py < 450; py++) {
      var absY = py + 36;
      var rowOff = py * BODY_W;
      for (var px = 0; px < BODY_W; px++) {
        var inVneck = hasVneck && px >= 184 && px <= 328 && absY >= 45 && absY <= 205;
        var inArmZone = hasBareHands && (px < 172 || px > 340);
        if (!inVneck && !inArmZone) continue;

        var idx = (rowOff + px) * 4;
        if (fp[idx + 3] < 75) continue;
        var pr = fp[idx], pgr = fp[idx + 1], pb = fp[idx + 2];
        var rgDiff = pr - pgr, gbDiff = pgr - pb;
        if (pr >= 130 && pr <= 242 && pb >= 80 && rgDiff >= 21 && rgDiff <= 58 && gbDiff >= 13 && gbDiff <= 42 && rgDiff >= gbDiff - 1) {
          fp[idx] = Math.min(255, Math.round(pr * pkR));
          fp[idx + 1] = Math.min(255, Math.round(pgr * pkG));
          fp[idx + 2] = Math.min(255, Math.round(pb * pkB));
          anyChanged = true;
        }
      }
    }
    if (anyChanged) g.putImageData(full, 0, 36);
    gradedTopCache[key] = c;
    return c;
  }

  // Smart hair-tucking so wigs, knight helmets, space helmets, and fitted hats fit every hairstyle cleanly
  function prepareHead(headImg, headIds) {
    if (!headImg || !headIds || !headIds.length) return { img: headImg, suppressBackHair: false };
    var hasWig = headIds.some(function (id) { return !!WIG_LIKE[id]; });
    var hasKnight = headIds.indexOf('cs-knight-helm') >= 0;
    var hasSpace = headIds.indexOf('cs-space-helmet') >= 0;
    var hasFitted = headIds.some(function (id) { return !!FITTED_HATS[id]; });
    if (!hasWig && !hasKnight && !hasSpace && !hasFitted) return { img: headImg, suppressBackHair: false };

    var c = document.createElement('canvas'); c.width = HEAD; c.height = HEAD;
    var g = c.getContext('2d');
    g.drawImage(headImg, 0, 0, HEAD, HEAD);

    if (hasWig || hasKnight || hasSpace) {
      var m = document.createElement('canvas'); m.width = HEAD; m.height = HEAD;
      var mg = m.getContext('2d');
      try { mg.filter = 'blur(2.5px)'; } catch (e) {}
      mg.fillStyle = '#ffffff';
      mg.beginPath();
      if (hasKnight) {
        mg.ellipse(HEAD * 0.50, HEAD * 0.60, HEAD * 0.205, HEAD * 0.175, 0, 0, Math.PI * 2);
      } else if (hasSpace) {
        mg.ellipse(HEAD * 0.50, HEAD * 0.485, HEAD * 0.29, HEAD * 0.295, 0, 0, Math.PI * 2);
      } else {
        mg.ellipse(HEAD * 0.50, HEAD * 0.565, HEAD * 0.185, HEAD * 0.225, 0, 0, Math.PI * 2);
        mg.fill();
        mg.beginPath();
        mg.ellipse(HEAD * 0.50, HEAD * 0.575, HEAD * 0.23, HEAD * 0.085, 0, 0, Math.PI * 2);
      }
      mg.fill();
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(m, 0, 0);
      return { img: c, suppressBackHair: true };
    }

    // Fitted hat: gently tuck ONLY the upper-center hair dome hidden beneath the hat crown (never guillotine side hair!)
    g.save();
    g.globalCompositeOperation = 'destination-out';
    try { g.filter = 'blur(3.5px)'; } catch (e2) {}
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(HEAD * 0.50, HEAD * 0.21, HEAD * 0.235, HEAD * 0.145, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return { img: c, suppressBackHair: false };
  }

  // ---------- drawing ----------
  function tint(ctx, maskImg, color, x, y, w, h) {
    if (!color || /^#?f{3,6}$/i.test(color)) return;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.drawImage(maskImg, 0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(c, x, y); ctx.restore();
  }

  function wearLayers(eq) {
    var w = wear || {}, bSet = w.body || [], hSet = w.head || [];
    var back = [], legs = [], shoes = [], tops = [], head = [];
    ['backpack', 'cape'].forEach(function (slot) {
      var id = eq[slot];
      if (id && id !== 'none' && bSet.indexOf(id) >= 0 && back.indexOf(id) < 0) back.push(id);
    });
    ['legs'].forEach(function (slot) {
      var id = eq[slot];
      if (id && id !== 'none' && id !== 'av-legs-jeans' && bSet.indexOf(id) >= 0 && legs.indexOf(id) < 0) legs.push(id);
    });
    ['shoes'].forEach(function (slot) {
      var id = eq[slot];
      if (id && id !== 'none' && bSet.indexOf(id) >= 0 && shoes.indexOf(id) < 0) shoes.push(id);
    });
    ['clothing', 'outfit', 'neck', 'accessory'].forEach(function (slot) {
      var id = eq[slot];
      if (!id || id === 'none') return;
      if (SLOT_BY_ITEM[id] === 'legs' && bSet.indexOf(id) >= 0) { if (id !== 'av-legs-jeans' && legs.indexOf(id) < 0) legs.push(id); }
      else if (SLOT_BY_ITEM[id] === 'shoes' && bSet.indexOf(id) >= 0) { if (shoes.indexOf(id) < 0) shoes.push(id); }
      else if (SLOT_BY_ITEM[id] === 'backpack' && bSet.indexOf(id) >= 0) { if (back.indexOf(id) < 0) back.push(id); }
      else if (bSet.indexOf(id) >= 0 && tops.indexOf(id) < 0) tops.push(id);
    });
    ['wig', 'glasses', 'hat', 'hats', 'headwear'].forEach(function (slot) {
      var id = eq[slot];
      if (id && id !== 'none' && hSet.indexOf(id) >= 0 && head.indexOf(id) < 0) head.push(id);
    });
    return {
      back: back,
      legs: legs,
      shoes: shoes,
      tops: tops,
      body: back.concat(legs).concat(shoes).concat(tops),
      head: head
    };
  }

  // ---------- Option A: Drawn Pose Layering (Stand / Wave / Cheer) + 3D Arcade Pedestal ----------
  function hashId(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) | 0);
    }
    return Math.abs(h | 0);
  }

  function resolveDrawnPose(choice, studentId, poseKind, L) {
    var raw = (choice && choice.stance) || '';
    var pose = 'stand';
    if (raw === 'wave' || raw === 'cheer') {
      pose = raw;
    } else if (raw === 'stand' || raw === 'natural' || raw === 'hip') {
      pose = 'stand';
    } else if (studentId) {
      var tops = (L && L.tops) || [];
      var back = (L && L.back) || [];
      var hasHeld = tops.some(function (id) { return !!HAND_HELD_PROPS[id]; });
      var hasStandBack = back.some(function (id) { return !!STAND_CUTOUT_BACK_ITEMS[id]; });
      if (!hasHeld && !hasStandBack) {
        var bucket = hashId(studentId) % 20;
        pose = bucket < 9 ? 'stand' : (bucket < 15 ? 'wave' : 'cheer');
      }
    }
    if (poseKind === 'laugh' || poseKind === 'dedicated-laugh') {
      pose = 'cheer';
    } else if (poseKind === 'wink' || poseKind === 'dedicated-wink') {
      pose = 'wave';
    }
    return pose;
  }

  var PEDESTAL_ACCENTS = [
    { hex: '#4f9dff', rim: '#2573d9', glow: 'rgba(79, 157, 255, 0.30)', soft: 'rgba(79, 157, 255, 0.14)' },
    { hex: '#9b7bff', rim: '#6c49d8', glow: 'rgba(155, 123, 255, 0.30)', soft: 'rgba(155, 123, 255, 0.14)' },
    { hex: '#ffb320', rim: '#cc8200', glow: 'rgba(255, 179, 32, 0.32)',  soft: 'rgba(255, 179, 32, 0.14)' },
    { hex: '#2fc58a', rim: '#1a9465', glow: 'rgba(47, 197, 138, 0.30)', soft: 'rgba(47, 197, 138, 0.14)' },
    { hex: '#ff5fa2', rim: '#cf3478', glow: 'rgba(255, 95, 162, 0.30)', soft: 'rgba(255, 95, 162, 0.14)' }
  ];

  function pedestalAccent(choice, studentId, eff) {
    var aura = String((eff && eff.aura) || '').toLowerCase();
    if (aura === 'cs-my-lantern-aura') return { hex: '#1F8A8A', rim: '#0F5257', glow: 'rgba(244, 184, 96, 0.42)', soft: 'rgba(31, 138, 138, 0.22)' };
    if (aura === 'aura-ice' || aura === 'cs-bubbles' || aura === 'cs-snowflakes') return PEDESTAL_ACCENTS[0];
    if (aura === 'aura-sparkle' || aura === 'aura-rainbow') return PEDESTAL_ACCENTS[1];
    if (aura === 'aura-lightning' || aura === 'aura-star' || aura === 'aura-flame' || aura === 'cs-pumpkin-aura') return PEDESTAL_ACCENTS[2];
    if (aura === 'aura-blossom' || aura === 'cs-aura-hearts') return PEDESTAL_ACCENTS[4];
    var tee = String((choice && choice.tee) || '').toLowerCase();
    if (tee === '#3b82f6' || tee === '#14b8a6') return PEDESTAL_ACCENTS[0];
    if (tee === '#8b5cf6') return PEDESTAL_ACCENTS[1];
    if (tee === '#f59e0b' || tee === '#facc15') return PEDESTAL_ACCENTS[2];
    if (tee === '#22c55e') return PEDESTAL_ACCENTS[3];
    if (tee === '#ef4444' || tee === '#ec4899') return PEDESTAL_ACCENTS[4];
    var idx = studentId ? (hashId(studentId) % PEDESTAL_ACCENTS.length) : 0;
    return PEDESTAL_ACCENTS[idx];
  }

  // Bright Sunny Adventure-Park 3D Toy Pedestal (docs/STYLE_GUIDE.md — replaces old dark obsidian disc)
  function drawArcadePedestal(ctx, cx, cy, acc) {
    acc = acc || PEDESTAL_ACCENTS[0];
    var rim = acc.rim || acc.hex || '#2573d9';
    ctx.save();
    // 1. Soft sunlit pastel floor halo
    ctx.save();
    ctx.translate(cx, cy + 9);
    ctx.scale(1, 0.19);
    var bloom = ctx.createRadialGradient(0, 0, 26, 0, 0, 152);
    bloom.addColorStop(0, acc.glow);
    bloom.addColorStop(0.58, acc.soft);
    bloom.addColorStop(1, 'rgba(255, 248, 236, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Chunky tactile 3D toy pedestal lip in team colour
    var rx = 144, ry = 24, lipH = 14;
    var sideGrad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy + lipH);
    sideGrad.addColorStop(0, rim);
    sideGrad.addColorStop(0.5, acc.hex);
    sideGrad.addColorStop(1, rim);
    ctx.fillStyle = sideGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + lipH, rx, ry, 0, 0, Math.PI, false);
    ctx.lineTo(cx - rx, cy);
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(43, 29, 64, 0.24)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(cx, cy + lipH, rx, ry, 0, 0, Math.PI, false);
    ctx.stroke();

    // 3. Sunny cream-white glossy top surface
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    var topGrad = ctx.createRadialGradient(0, -22, 10, 0, 0, rx);
    topGrad.addColorStop(0, '#ffffff');
    topGrad.addColorStop(0.68, '#fff8ec');
    topGrad.addColorStop(1, '#f7ead2');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Crisp team-colour outer bezel & soft inner ring
    ctx.strokeStyle = acc.soft;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.74, ry * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = acc.hex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 1.5, ry - 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 5. Specular toy highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 5, ry - 2.2, 0, Math.PI * 1.15, Math.PI * 1.85, false);
    ctx.stroke();

    // 6. Soft warm contact shadow under sneakers (deep ink #2b1d40, never pure black)
    ctx.save();
    ctx.translate(cx, cy - 1);
    ctx.scale(1, 0.14);
    var shGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 102);
    shGrad.addColorStop(0, 'rgba(43, 29, 64, 0.28)');
    shGrad.addColorStop(0.65, 'rgba(43, 29, 64, 0.11)');
    shGrad.addColorStop(1, 'rgba(43, 29, 64, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function loadWithFallback(primaryUrl, fallbackUrl) {
    return loadImg(primaryUrl).catch(function () {
      return fallbackUrl ? loadImg(fallbackUrl) : null;
    });
  }

  // lowest row where an outfit still covers both legs (in body-frame pixels), cached per item
  var LEG_COVER = {};
  function legCover(id, im) {
    if (LEG_COVER[id]) return LEG_COVER[id];
    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d'); g.drawImage(im, 0, 0, BODY_W, BODY_H);
    var d = g.getImageData(0, 0, BODY_W, BODY_H).data, y = 700;
    function row(yy) { var n = 0; for (var x = 180; x < 332; x += 2) if (d[(yy * BODY_W + x) * 4 + 3] > 128) n++; return n; }
    while (y > 380 && row(y) < 40) y -= 2;
    LEG_COVER[id] = y; return y;
  }

  // Tight opaque bounding box of each Pet Buddy image so square padding never shrinks the buddy
  var PET_BBOX = {};
  function getPetTightBox(petIm, key) {
    if (!petIm || !petIm.width || !petIm.height) return null;
    if (key && PET_BBOX[key]) return PET_BBOX[key];
    var w = petIm.width, h = petIm.height;
    try {
      var tc = document.createElement('canvas'); tc.width = w; tc.height = h;
      var tg = tc.getContext('2d');
      tg.drawImage(petIm, 0, 0);
      var d = tg.getImageData(0, 0, w, h).data;
      var x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          if (d[(y * w + x) * 4 + 3] > 24) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      }
      if (x1 >= x0 && y1 >= y0) {
        var box = { sx: x0, sy: y0, sw: x1 - x0 + 1, sh: y1 - y0 + 1 };
        if (key) PET_BBOX[key] = box;
        return box;
      }
    } catch (e) {}
    return { sx: 0, sy: 0, sw: w, sh: h };
  }

  function profileScaleX(sy, isGirl, pose) {
    var knots = isGirl
      ? [
          [0, pose === 'stand' ? 0.89 : 0.93],
          [95, pose === 'stand' ? 0.875 : 0.91],
          [165, 0.895],
          [285, 0.865],
          [378, 0.95],
          [515, 0.945],
          [650, 0.91],
          [768, 0.92]
        ]
      : [
          [0, 0.95],
          [95, 0.92],
          [168, 0.97],
          [300, 0.935],
          [410, 0.935],
          [650, 0.94],
          [768, 0.95]
        ];
    if (sy <= knots[0][0]) return knots[0][1];
    for (var i = 0; i < knots.length - 1; i++) {
      var y0 = knots[i][0], y1 = knots[i + 1][0];
      if (sy <= y1) {
        var t = (sy - y0) / Math.max(1, y1 - y0);
        var mu = (1 - Math.cos(t * Math.PI)) * 0.5;
        return knots[i][1] * (1 - mu) + knots[i + 1][1] * mu;
      }
    }
    return knots[knots.length - 1][1];
  }

  function drawShapedBody(cc, bodyComp, padTop, isGirl, pose) {
    var step = 2;
    for (var sy = 0; sy < BODY_H; sy += step) {
      var sh = Math.min(step, BODY_H - sy);
      var dy0 = Math.round(padTop + sy * BODY_VSCALE);
      var dy1 = Math.round(padTop + (sy + sh) * BODY_VSCALE);
      var dh = dy1 - dy0;
      if (dh <= 0) continue;
      var sx = profileScaleX(sy + sh * 0.5, isGirl, pose);
      var dw = BODY_W * sx;
      var dx = (BODY_W - dw) * 0.5;
      cc.drawImage(bodyComp, 0, sy, BODY_W, sh, dx, dy0, dw, dh);
    }
  }

  // Per-item fit overrides so crowns, clips, visors, backpacks, and held props sit naturally on every avatar
  var HEAD_WEAR_FIT = {
    'hat-crown':           { scale: 1.32, dx: -0.112, dy: 0.066, pivotY: 0.28 },
    'cs-big-crown':        { scale: 1.16, dx: 0.000,  dy: 0.024, pivotY: 0.32 },
    'cs-my-rainbow-crown': { scale: 1.24, dx: 0.000,  dy: 0.028, pivotY: 0.32 },
    'cs-my-lantern-crown': { scale: 1.16, dx: 0.000,  dy: 0.052, pivotY: 0.32 },
    'cs-my-pharaoh-crown': { scale: 1.08, dx: 0.000,  dy: 0.068, pivotY: 0.44 },
    'cs-leg-heart-crown':  { scale: 1.14, dx: 0.000,  dy: 0.056, pivotY: 0.32 },
    'hat-flower':          { scale: 1.48, dx: -0.055, dy: 0.008, pivotY: 0.36 },
    'hat-star-clip':       { scale: 1.54, dx: -0.055, dy: 0.005, pivotY: 0.38 },
    'hat-bow':             { scale: 1.24, dx: 0.000,  dy: 0.036, pivotY: 0.30 },
    'hat-wizard':          { scale: 1.14, dx: 0.000,  dy: 0.016, pivotY: 0.32 },
    'cs-robot-antenna':    { scale: 1.15, dx: 0.000,  dy: 0.032, pivotY: 0.36 }
  };
  var EYE_LINE_TARGET = {
    'cs-robot-visor':  0.468,
    'glasses-goggles': 0.506,
    'cs-rock-shades':  0.518,
    'cs-hero-mask':    0.538,
    'cs-binoculars':   0.546,
    'glasses-round':   0.550
  };
  var BACKPACK_FIT = {
    'bp-mini-wings':       { sx: 1.38, sy: 1.36, dy: -116 },
    'cs-my-firefly-wings': { sx: 1.08, sy: 1.08, dy: -16 },
    'cs-my-scarab-wings':  { sx: 1.12, sy: 1.12, dy: -18 },
    'bp-adv-bag':    { sx: 1.26, sy: 1.14, dy: -10, strap: { main: '#8a562a', hi: '#b47842', edge: '#563315', buckle: '#f5c542', chest: false } },
    'bp-explorer':   { sx: 1.30, sy: 1.15, dy: -12, strap: { main: '#8f7b53', hi: '#b6a174', edge: '#5a4b2e', buckle: '#d9b56a', chest: true } },
    'bp-book':       { sx: 1.24, sy: 1.14, dy: -14, strap: { main: '#3d4588', hi: '#616bc0', edge: '#232856', buckle: '#facc15', chest: false } },
    'cs-jetpack':    { sx: 1.20, sy: 1.12, dy: -16, strap: { main: '#c83434', hi: '#ee5c5c', edge: '#7a1919', buckle: '#cbd5e1', chest: true } },
    'cs-robot-pack': { sx: 1.22, sy: 1.12, dy: -12, strap: { main: '#4f5d73', hi: '#7d8fa8', edge: '#2a3342', buckle: '#38bdf8', chest: true } },
    'cs-scuba-tank': { sx: 1.24, sy: 1.12, dy: -12, strap: { main: '#2a3140', hi: '#4d576d', edge: '#151922', buckle: '#facc15', chest: true } }
  };

  function drawBackpackStraps(bc, bid, bodyRefCanvas) {
    var cfg = BACKPACK_FIT[bid];
    if (!cfg || !cfg.strap) return;
    var st = cfg.strap;
    var sc = document.createElement('canvas'); sc.width = BODY_W; sc.height = BODY_H;
    var sg = sc.getContext('2d');

    function strokeStrap(side) {
      var xTop = side < 0 ? 196 : 316;
      var xMid = side < 0 ? 186 : 326;
      var xBot = side < 0 ? 176 : 336;
      sg.save();
      sg.lineCap = 'round';
      // Soft contact shadow onto shirt
      sg.strokeStyle = 'rgba(43, 29, 64, 0.24)';
      sg.lineWidth = 22;
      sg.beginPath();
      sg.moveTo(xTop + side * 2, 114);
      sg.quadraticCurveTo(xMid + side * 2, 206, xBot + side * 2, 298);
      sg.stroke();
      // Outer dark rim
      sg.strokeStyle = st.edge;
      sg.lineWidth = 19;
      sg.beginPath();
      sg.moveTo(xTop, 112);
      sg.quadraticCurveTo(xMid, 204, xBot, 294);
      sg.stroke();
      // Main strap colour
      sg.strokeStyle = st.main;
      sg.lineWidth = 14;
      sg.beginPath();
      sg.moveTo(xTop, 112);
      sg.quadraticCurveTo(xMid, 204, xBot, 294);
      sg.stroke();
      // 3D top specular highlight
      sg.strokeStyle = st.hi;
      sg.lineWidth = 4;
      sg.beginPath();
      sg.moveTo(xTop - side * 2, 114);
      sg.quadraticCurveTo(xMid - side * 2, 204, xBot - side * 2, 288);
      sg.stroke();
      // Buckle hardware
      var bx = side < 0 ? 185 : 327, by = 220;
      sg.fillStyle = st.edge;
      sg.fillRect(bx - 10, by - 7, 20, 15);
      sg.fillStyle = st.buckle;
      sg.fillRect(bx - 8, by - 5, 16, 11);
      sg.fillStyle = st.main;
      sg.fillRect(bx - 4, by - 2, 8, 5);
      sg.restore();
    }

    strokeStrap(-1);
    strokeStrap(1);

    if (st.chest) {
      sg.save();
      sg.strokeStyle = 'rgba(43, 29, 64, 0.22)';
      sg.lineWidth = 13;
      sg.beginPath(); sg.moveTo(188, 222); sg.quadraticCurveTo(256, 232, 324, 222); sg.stroke();
      sg.strokeStyle = st.edge;
      sg.lineWidth = 10;
      sg.beginPath(); sg.moveTo(188, 220); sg.quadraticCurveTo(256, 229, 324, 220); sg.stroke();
      sg.strokeStyle = st.main;
      sg.lineWidth = 7;
      sg.beginPath(); sg.moveTo(188, 220); sg.quadraticCurveTo(256, 229, 324, 220); sg.stroke();
      // Center chest clip
      sg.fillStyle = st.edge; sg.beginPath(); sg.roundRect ? sg.roundRect(243, 213, 26, 20, 5) : sg.rect(243, 213, 26, 20); sg.fill();
      sg.fillStyle = st.buckle; sg.beginPath(); sg.roundRect ? sg.roundRect(246, 216, 20, 14, 4) : sg.rect(246, 216, 20, 14); sg.fill();
      sg.restore();
    }

    // Clip straps strictly inside the torso silhouette so nothing overhangs off narrow shoulders
    sg.save();
    sg.globalCompositeOperation = 'destination-in';
    sg.beginPath();
    sg.rect(162, 102, 188, 212);
    sg.clip();
    sg.drawImage(bodyRefCanvas, 0, 0, BODY_W, BODY_H);
    sg.restore();

    bc.drawImage(sc, 0, 0);
  }

  // Per-item fine grip shifts (in 512x768 space) so every held prop sits firmly in the pupil's hand in stand, wave, and cheer
  var HELD_PROP_FIT = {
    'cs-teddy':         { stand: [-12, -32], wave: [38, -48],  cheer: [20, -338] },
    'acc-compass':      { stand: [4, -40],   wave: [34, -30],  cheer: [14, -304] },
    'acc-wand':         { stand: [24, 26],   wave: [10, 32],   cheer: [40, -252] },
    'acc-book':         { stand: [8, 4],     wave: [26, 8],    cheer: [20, -278] },
    'cs-magnifier':     { stand: [22, 22],   wave: [14, 28],   cheer: [36, -262] },
    'acc-trophy':       { stand: [6, 12],    wave: [26, 18],   cheer: [16, -270] },
    'acc-microphone':   { stand: [14, 14],   wave: [22, 20],   cheer: [26, -280] },
    'cs-ladle':         { stand: [-10, 4],   wave: [38, 12],   cheer: [8, -262]  },
    'cs-wiz-staff':        { stand: [-6, 0],    wave: [34, 6],    cheer: [16, -185] },
    'cs-knight-shield':    { stand: [-4, 10],   wave: [34, 16],   cheer: [12, -252] },
    'cs-witch-broom':      { stand: [-6, 0],    wave: [34, 6],    cheer: [14, -185] },
    'cs-my-lantern-staff': { stand: [-14, -4],  wave: [42, 8],    cheer: [8, -225]  },
    'cs-my-scarab-staff':  { stand: [-12, 0],   wave: [44, 8],    cheer: [6, -238]  },
    'cs-leg-pocket-watch': { stand: [4, -10],   wave: [30, -6],   cheer: [16, -238] }
  };

  function drawHeldProp(cc, graded, tid, pose, padTop, isGirl) {
    var pTop = 260;
    var pCan = document.createElement('canvas'); pCan.width = BODY_W; pCan.height = BODY_H + pTop;
    var pg = pCan.getContext('2d');
    var gripX = 256, gripY = 260;
    var fit = HELD_PROP_FIT[tid];
    pg.save();
    pg.translate(0, pTop);
    if (RIGHT_HAND_PROPS[tid]) {
      if (pose === 'wave') {
        var wOff = (fit && fit.wave) || [26, 4];
        pg.save();
        pg.translate(wOff[0], wOff[1]);
        pg.translate(BODY_W, 0);
        pg.scale(-1, 1);
        pg.drawImage(graded, 0, 0, BODY_W, BODY_H);
        pg.restore();
        gripX = 118; gripY = 420;
      } else if (pose === 'cheer') {
        var cOff = (fit && fit.cheer) || (STAFF_PROPS[tid] ? [16, -185] : [14, -268]);
        pg.save();
        pg.translate(cOff[0], cOff[1]);
        pg.drawImage(graded, 0, 0, BODY_W, BODY_H);
        pg.restore();
        gripX = 446; gripY = 94;
      } else {
        var sOff = (fit && fit.stand) || [0, 0];
        pg.save();
        pg.translate(sOff[0], sOff[1]);
        pg.drawImage(graded, 0, 0, BODY_W, BODY_H);
        pg.restore();
        gripX = 430; gripY = 414;
      }
    } else {
      pg.drawImage(graded, 0, 0, BODY_W, BODY_H);
    }
    pg.restore();
    var sxAtGrip = profileScaleX(gripY, isGirl, pose);
    var dstGripX = BODY_W * 0.5 + (gripX - BODY_W * 0.5) * sxAtGrip;
    var dstGripY = padTop + gripY * BODY_VSCALE;
    cc.drawImage(
      pCan,
      Math.round(dstGripX - gripX * BODY_VSCALE),
      Math.round(dstGripY - (gripY + pTop) * BODY_VSCALE),
      Math.round(BODY_W * BODY_VSCALE),
      Math.round((BODY_H + pTop) * BODY_VSCALE)
    );
  }

  // Rarity-scaled bespoke auras: Common = soft halo, Rare = themed halo + signature particles,
  // Epic = full-body radiant aura, Legendary = full-body + pedestal energy ring, Mythic = Aurora Borealis spectacle!
  var AURA_THEME = {
    'aura-sparkle':    { c1: '#ffe680', c2: '#ffd166', c3: '#fff6cc', kind: 'sparkle' },
    'aura-star':       { c1: '#ffd24c', c2: '#ff9f1c', c3: '#fff3b0', kind: 'star' },
    'aura-blossom':    { c1: '#ff9ec7', c2: '#ff5fa2', c3: '#ffe0ee', kind: 'petal' },
    'aura-flame':      { c1: '#ff922b', c2: '#ff4d24', c3: '#ffe066', kind: 'ember' },
    'aura-ice':        { c1: '#74d7ff', c2: '#38bdf8', c3: '#e0f7ff', kind: 'shard' },
    'cs-aura-hearts':  { c1: '#ff7eb6', c2: '#f43f5e', c3: '#ffd6e8', kind: 'heart' },
    'cs-bubbles':      { c1: '#7dd3fc', c2: '#38bdf8', c3: '#e0f2fe', kind: 'bubble' },
    'cs-snowflakes':   { c1: '#93e5ff', c2: '#38bdf8', c3: '#ffffff', kind: 'snowflake' },
    'cs-pumpkin-aura': { c1: '#ff8a1e', c2: '#d9480f', c3: '#ffd43b', kind: 'pumpkin' },
    'cs-ghost-aura':   { c1: '#7ef3d4', c2: '#6366f1', c3: '#d8fff4', kind: 'ghost' },
    'aura-rainbow':    { c1: '#ff6b9d', c2: '#4f9dff', c3: '#ffe066', kind: 'rainbow' },
    'aura-lightning':  { c1: '#60efff', c2: '#2563eb', c3: '#fef08a', kind: 'lightning' },
    'cs-aura-fire':    { c1: '#ff7b00', c2: '#e11d48', c3: '#fef08a', kind: 'blaze' },
    'cs-lantern':      { c1: '#ffb703', c2: '#fb8500', c3: '#fff3b0', kind: 'lantern' },
    'aura-cosmic':        { c1: '#a855f7', c2: '#3b82f6', c3: '#f0abfc', kind: 'cosmic' },
    'aura-dragon':        { c1: '#10b981', c2: '#f59e0b', c3: '#a7f3d0', kind: 'dragon' },
    'aura-royal':         { c1: '#9333ea', c2: '#f59e0b', c3: '#fde68a', kind: 'royal' },
    'cs-my-aurora':       { c1: '#2ef2c4', c2: '#7c3aed', c3: '#f472b6', kind: 'aurora' },
    'cs-my-lantern-aura': { c1: '#f4b860', c2: '#1f8a8a', c3: '#fff5d6', kind: 'lantern-sanctuary' }
  };

  function drawFourPointStar(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.92 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSnowflakeMotif(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.8, r * 0.18);
    ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.55, -r * 0.25); ctx.lineTo(r * 0.8, 0); ctx.lineTo(r * 0.55, r * 0.25);
      ctx.moveTo(-r * 0.55, -r * 0.25); ctx.lineTo(-r * 0.8, 0); ctx.lineTo(-r * 0.55, r * 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAvatarAuraBack(ctx, auraId, auraIm, cx, padTop, rarity) {
    if (!auraId) return;
    var th = AURA_THEME[auraId] || { c1: '#ffd24c', c2: '#ff9f1c', c3: '#fff3b0', kind: 'sparkle' };
    var headCy = padTop + Math.round(62 * BODY_VSCALE);
    var bodyCy = padTop + Math.round(355 * BODY_VSCALE);
    var pedCy  = padTop + Math.round(738 * BODY_VSCALE);
    var tier = rarity === 'mythic' ? 5 : (rarity === 'legendary' ? 4 : (rarity === 'epic' ? 3 : (rarity === 'rare' ? 2 : 1)));

    ctx.save();

    // 1. Base aura artwork (scaled modestly for common/rare, larger for epic+; replaced by custom ribbons for Aurora Borealis & distinct overrides)
    if (auraIm && auraIm.width && th.kind !== 'aurora' && th.kind !== 'lantern-sanctuary' && th.kind !== 'ghost' && th.kind !== 'lantern' && th.kind !== 'pumpkin') {
      var aS = tier >= 4 ? 520 : (tier === 3 ? 495 : (tier === 2 ? 450 : 390));
      ctx.save();
      ctx.globalAlpha = tier === 1 ? 0.62 : (tier === 2 ? 0.82 : 0.90);
      ctx.drawImage(auraIm, Math.round(cx - aS / 2), Math.round(padTop + 115 * BODY_VSCALE - aS / 2), aS, aS);
      ctx.restore();
    }

    // 2. Full-body luminous energy envelope for Epic / Legendary / Mythic (and distinct tinted halo for Rare)
    if (tier >= 3) {
      ctx.save();
      ctx.translate(cx, bodyCy - 20);
      ctx.scale(0.68, 1.32);
      var envR = tier === 5 ? 360 : (tier === 4 ? 335 : 300);
      var envG = ctx.createRadialGradient(0, 0, 48, 0, 0, envR);
      envG.addColorStop(0, th.c1 + (tier === 5 ? '99' : (tier === 4 ? '7a' : '5c')));
      envG.addColorStop(0.52, th.c2 + (tier === 5 ? '58' : (tier === 4 ? '44' : '30')));
      envG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = envG;
      ctx.beginPath(); ctx.arc(0, 0, envR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (tier === 2 && (th.kind === 'ghost' || th.kind === 'pumpkin' || th.kind === 'snowflake')) {
      ctx.save();
      var rG = ctx.createRadialGradient(cx, headCy + 45, 36, cx, headCy + 45, 225);
      rG.addColorStop(0, th.c1 + '99');
      rG.addColorStop(0.58, th.c2 + '4c');
      rG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rG;
      ctx.beginPath(); ctx.arc(cx, headCy + 45, 225, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 3. Bespoke thematic visuals so EVERY aura has unmistakable identity & rarity progression!
    if (th.kind === 'aurora') {
      // MYTHIC: Sweeping multi-ribbon Northern Lights curtains from pedestal to above crown!
      var ribbons = [
        { x0: -210, x1: 210, yOff: -120, amp: 52, colA: 'rgba(46, 242, 196, 0.78)', colB: 'rgba(56, 189, 248, 0.56)', w: 72 },
        { x0: -195, x1: 205, yOff: 40,   amp: -48, colA: 'rgba(139, 92, 246, 0.72)', colB: 'rgba(244, 114, 182, 0.56)', w: 66 },
        { x0: -220, x1: 190, yOff: 210,  amp: 44, colA: 'rgba(52, 211, 153, 0.68)', colB: 'rgba(96, 165, 250, 0.50)', w: 60 }
      ];
      ribbons.forEach(function (rb) {
        ctx.save();
        var gr = ctx.createLinearGradient(cx + rb.x0, bodyCy + rb.yOff - 80, cx + rb.x1, bodyCy + rb.yOff + 80);
        gr.addColorStop(0, 'rgba(46, 242, 196, 0)');
        gr.addColorStop(0.22, rb.colA);
        gr.addColorStop(0.65, rb.colB);
        gr.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.strokeStyle = gr;
        ctx.lineWidth = rb.w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + rb.x0, bodyCy + rb.yOff + rb.amp);
        ctx.bezierCurveTo(cx - 75, bodyCy + rb.yOff - rb.amp * 1.4, cx + 75, bodyCy + rb.yOff + rb.amp * 1.3, cx + rb.x1, bodyCy + rb.yOff - rb.amp * 0.6);
        ctx.stroke();
        ctx.restore();
      });
      // Vertical aurora light-curtain pillars
      for (var ap = -3; ap <= 3; ap++) {
        var px = cx + ap * 54;
        var pg = ctx.createLinearGradient(px, padTop - 120, px, pedCy - 10);
        pg.addColorStop(0, 'rgba(46, 242, 196, 0)');
        pg.addColorStop(0.28, ap % 2 === 0 ? 'rgba(46, 242, 196, 0.34)' : 'rgba(168, 85, 247, 0.30)');
        pg.addColorStop(0.68, ap % 2 === 0 ? 'rgba(96, 165, 250, 0.24)' : 'rgba(244, 114, 182, 0.22)');
        pg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = pg;
        ctx.fillRect(px - 18, padTop - 120, 36, pedCy - padTop + 110);
      }
      // Radiant prismatic crown halo behind head
      var crG = ctx.createRadialGradient(cx, headCy, 18, cx, headCy, 190);
      crG.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      crG.addColorStop(0.35, 'rgba(46, 242, 196, 0.52)');
      crG.addColorStop(0.7, 'rgba(168, 85, 247, 0.30)');
      crG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = crG;
      ctx.beginPath(); ctx.arc(cx, headCy, 190, 0, Math.PI * 2); ctx.fill();
    } else if (th.kind === 'lantern-sanctuary') {
      // MYTHIC: Lantern Sanctuary Aura — warm golden-teal sanctuary halo, sweeping light ribbons, floating storybook lanterns & fireflies!
      var lsRibbons = [
        { x0: -215, x1: 215, yOff: -135, amp: 46, colA: 'rgba(244, 184, 96, 0.74)', colB: 'rgba(31, 138, 138, 0.58)', w: 68 },
        { x0: -195, x1: 210, yOff: 55,   amp: -42, colA: 'rgba(31, 138, 138, 0.66)', colB: 'rgba(255, 224, 130, 0.56)', w: 62 },
        { x0: -210, x1: 195, yOff: 220,  amp: 36, colA: 'rgba(244, 184, 96, 0.62)', colB: 'rgba(45, 212, 191, 0.46)', w: 54 }
      ];
      lsRibbons.forEach(function (rb) {
        ctx.save();
        var gr = ctx.createLinearGradient(cx + rb.x0, bodyCy + rb.yOff - 70, cx + rb.x1, bodyCy + rb.yOff + 70);
        gr.addColorStop(0, 'rgba(31, 138, 138, 0)');
        gr.addColorStop(0.24, rb.colA);
        gr.addColorStop(0.66, rb.colB);
        gr.addColorStop(1, 'rgba(244, 184, 96, 0)');
        ctx.strokeStyle = gr;
        ctx.lineWidth = rb.w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + rb.x0, bodyCy + rb.yOff + rb.amp);
        ctx.bezierCurveTo(cx - 72, bodyCy + rb.yOff - rb.amp * 1.35, cx + 72, bodyCy + rb.yOff + rb.amp * 1.25, cx + rb.x1, bodyCy + rb.yOff - rb.amp * 0.55);
        ctx.stroke();
        ctx.restore();
      });
      // Warm golden-teal sanctuary halo behind head & shoulders
      var shG = ctx.createRadialGradient(cx, headCy + 20, 22, cx, headCy + 20, 215);
      shG.addColorStop(0, 'rgba(255, 248, 220, 0.84)');
      shG.addColorStop(0.36, 'rgba(244, 184, 96, 0.56)');
      shG.addColorStop(0.70, 'rgba(31, 138, 138, 0.34)');
      shG.addColorStop(1, 'rgba(31, 138, 138, 0)');
      ctx.fillStyle = shG;
      ctx.beginPath(); ctx.arc(cx, headCy + 20, 215, 0, Math.PI * 2); ctx.fill();
      // Orbiting storybook brass lanterns framing the avatar
      var orbLanterns = [
        [-186, -215, 1.05], [186, -195, 0.96], [-206, 15, 0.92], [202, 52, 1.02], [-172, 225, 0.88], [178, 240, 0.90]
      ];
      orbLanterns.forEach(function (ol) {
        var lx = cx + ol[0], ly = bodyCy + ol[1], sc = ol[2];
        var halo = ctx.createRadialGradient(lx, ly, 3, lx, ly, 42 * sc);
        halo.addColorStop(0, 'rgba(255, 250, 220, 0.96)');
        halo.addColorStop(0.38, 'rgba(244, 184, 96, 0.70)');
        halo.addColorStop(0.72, 'rgba(31, 138, 138, 0.28)');
        halo.addColorStop(1, 'rgba(31, 138, 138, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(lx, ly, 42 * sc, 0, Math.PI * 2); ctx.fill();
        // Storybook mini lantern silhouette (brass cap + warm glass body + teal base)
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#0F5257';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-9, -12, 18, 22, 6) : ctx.rect(-9, -12, 18, 22); ctx.fill();
        var glassG = ctx.createRadialGradient(0, -1, 1, 0, 0, 10);
        glassG.addColorStop(0, '#FFFDF2');
        glassG.addColorStop(0.55, '#FFD166');
        glassG.addColorStop(1, '#E8963B');
        ctx.fillStyle = glassG;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-7, -9, 14, 16, 4) : ctx.rect(-7, -9, 14, 16); ctx.fill();
        ctx.fillStyle = '#C99A3B';
        ctx.fillRect(-11, -13, 22, 4);
        ctx.fillRect(-9, 8, 18, 3.5);
        ctx.strokeStyle = '#F4B860';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -14, 4.5, Math.PI, 0); ctx.stroke();
        ctx.restore();
      });
      // Soft firefly sparks drifting around the sanctuary
      var fireflies = [[-132, -295, 7], [136, -310, 6], [-212, -110, 6], [216, -86, 7], [-192, 135, 5], [198, 152, 6], [0, -345, 7]];
      fireflies.forEach(function (ff) {
        var fx = cx + ff[0], fy = bodyCy + ff[1], fr = ff[2];
        var fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr * 2.8);
        fg.addColorStop(0, 'rgba(255, 252, 230, 0.98)');
        fg.addColorStop(0.45, 'rgba(244, 184, 96, 0.72)');
        fg.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, fr * 2.8, 0, Math.PI * 2); ctx.fill();
      });
    } else if (th.kind === 'royal') {
      // LEGENDARY: Cathedral golden sunrays radiating behind whole figure
      ctx.save();
      ctx.translate(cx, headCy + 70);
      for (var ri = 0; ri < 12; ri++) {
        ctx.rotate((Math.PI * 2) / 12);
        var rayG = ctx.createLinearGradient(0, 0, 0, -290);
        rayG.addColorStop(0, 'rgba(253, 224, 71, 0.56)');
        rayG.addColorStop(0.55, 'rgba(168, 85, 247, 0.26)');
        rayG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rayG;
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-26, -290); ctx.lineTo(26, -290); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    } else if (th.kind === 'dragon') {
      // LEGENDARY: Twin emerald & molten gold swirling dragon-energy wisps rising from feet to shoulders
      [-1, 1].forEach(function (side) {
        ctx.save();
        var dg = ctx.createLinearGradient(cx, pedCy, cx + side * 190, headCy);
        dg.addColorStop(0, 'rgba(245, 158, 11, 0.72)');
        dg.addColorStop(0.5, 'rgba(16, 185, 129, 0.76)');
        dg.addColorStop(1, 'rgba(167, 243, 208, 0)');
        ctx.strokeStyle = dg;
        ctx.lineWidth = 28;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + side * 90, pedCy - 18);
        ctx.bezierCurveTo(cx + side * 230, pedCy - 190, cx + side * 125, bodyCy - 90, cx + side * 195, headCy - 35);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.restore();
      });
    } else if (th.kind === 'cosmic') {
      // LEGENDARY: Tilted glowing galaxy orbit rings + starfield
      ctx.save();
      ctx.translate(cx, bodyCy - 35);
      [-0.28, 0.24].forEach(function (ang, idx) {
        ctx.save();
        ctx.rotate(ang);
        ctx.strokeStyle = idx === 0 ? 'rgba(240, 171, 252, 0.72)' : 'rgba(96, 165, 250, 0.64)';
        ctx.lineWidth = idx === 0 ? 7 : 5;
        ctx.beginPath(); ctx.ellipse(0, 0, 215, 72, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    } else if (th.kind === 'lantern') {
      // EPIC: Warm storybook golden lantern glow + floating glowing lantern fireflies!
      var lPts = [[-170, -140, 13], [176, -110, 11], [-192, 40, 10], [186, 85, 14], [-155, 210, 11], [164, 235, 10], [0, -210, 12]];
      lPts.forEach(function (pt) {
        var lx = cx + pt[0], ly = bodyCy + pt[1], lr = pt[2];
        var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr * 2.6);
        lg.addColorStop(0, 'rgba(255, 251, 210, 0.96)');
        lg.addColorStop(0.45, 'rgba(255, 183, 3, 0.72)');
        lg.addColorStop(1, 'rgba(251, 133, 0, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, ly, lr * 2.6, 0, Math.PI * 2); ctx.fill();
      });
    } else if (th.kind === 'rainbow') {
      // EPIC: Full-body sweeping rainbow double arch behind the whole character!
      var rCols = ['#ff5fa2', '#ff922b', '#ffd43b', '#2fc58a', '#4f9dff', '#9b7bff'];
      rCols.forEach(function (col, ci) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.62;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(cx, bodyCy + 115, 224 - ci * 12, Math.PI * 1.04, Math.PI * 1.96);
        ctx.stroke();
        ctx.restore();
      });
    } else if (th.kind === 'lightning') {
      // EPIC: Organic glowing electric energy arcs + bright plasma spark nodes
      var bolts = [
        [[-158, 250], [-182, 165], [-152, 112], [-194, 18], [-164, -55], [-186, -138]],
        [[154, 240],  [186, 152],  [158, 86],   [198, -12], [168, -78],  [184, -150]]
      ];
      bolts.forEach(function (pts) {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(cx + p[0], bodyCy + p[1]); else ctx.lineTo(cx + p[0], bodyCy + p[1]); });
        ctx.stroke();
        ctx.shadowBlur = 8;
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fefce8';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      });
      [[-194, 18, 12], [198, -12, 13], [-182, 165, 10], [186, 152, 10]].forEach(function (sp) {
        drawFourPointStar(ctx, cx + sp[0], bodyCy + sp[1], sp[2], '#fef9c3', 0.94);
      });
    } else if (th.kind === 'blaze') {
      // EPIC: Soft painterly rising flame plumes & glowing hot embers (zero hard vector wedges!)
      var plumes = [
        [-145, 225, 76, 125], [148, 220, 76, 125],
        [-168, 95,  64, 115], [166, 85,  64, 115],
        [-154, -40, 56, 95],  [158, -50, 56, 95]
      ];
      plumes.forEach(function (pl) {
        ctx.save();
        ctx.translate(cx + pl[0], bodyCy + pl[1]);
        ctx.scale(1, pl[3] / pl[2]);
        var fg = ctx.createRadialGradient(0, 12, 6, 0, 0, pl[2]);
        fg.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
        fg.addColorStop(0.38, 'rgba(255, 123, 0, 0.58)');
        fg.addColorStop(0.74, 'rgba(225, 29, 72, 0.28)');
        fg.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(0, 0, pl[2], 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      var embers = [[-178, 145, 9], [184, 130, 8], [-192, -15, 7], [188, -28, 9], [-148, -155, 8], [156, -142, 7], [-132, 265, 8], [138, 255, 8]];
      embers.forEach(function (em) {
        var ex = cx + em[0], ey = bodyCy + em[1], er = em[2];
        var eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, er * 2.2);
        eg.addColorStop(0, 'rgba(255, 251, 210, 0.98)');
        eg.addColorStop(0.5, 'rgba(255, 140, 0, 0.72)');
        eg.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(ex, ey, er * 2.2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (th.kind === 'snowflake') {
      // RARE: Crisp geometric snowflakes framing head & shoulders (distinct from Frost Aura!)
      var sfPts = [[-160, -22, 16], [164, -36, 18], [-182, 92, 13], [178, 86, 14], [-115, -130, 12], [118, -125, 13]];
      sfPts.forEach(function (p) { drawSnowflakeMotif(ctx, cx + p[0], headCy + 40 + p[1], p[2], '#ffffff'); });
    } else if (th.kind === 'ghost') {
      // RARE: Friendly spectral mint-violet glowing wisps (distinct from Sparkle!)
      var gPts = [[-158, -18, 26], [164, -42, 24], [-178, 108, 20], [172, 95, 22], [0, -148, 22]];
      gPts.forEach(function (p) {
        var gx = cx + p[0], gy = headCy + 45 + p[1], gr = p[2];
        var gg = ctx.createRadialGradient(gx, gy, 3, gx, gy, gr);
        gg.addColorStop(0, 'rgba(232, 255, 248, 0.92)');
        gg.addColorStop(0.55, 'rgba(126, 243, 212, 0.55)');
        gg.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      });
    } else if (th.kind === 'pumpkin') {
      // RARE: Autumn jack-o-lantern embers & golden sparks (distinct from Flame!)
      var pPts = [[-155, -24, 15], [162, -16, 14], [-178, 90, 12], [176, 82, 13], [-125, -122, 11], [128, -118, 12]];
      pPts.forEach(function (p) {
        var px = cx + p[0], py = headCy + 45 + p[1];
        drawFourPointStar(ctx, px, py, p[2], '#ffd43b', 0.94);
        drawFourPointStar(ctx, px, py, p[2] * 0.55, '#fff9db', 0.98);
      });
    }

    // 4. Legendary & Mythic glowing pedestal energy ring on the floor!
    if (tier >= 4) {
      ctx.save();
      var innerRingColor = th.kind === 'lantern-sanctuary' ? '#1F8A8A' : (tier === 5 ? '#2ef2c4' : th.c1);
      var outerRingColor = th.kind === 'lantern-sanctuary' ? '#F4B860' : '#c084fc';
      ctx.strokeStyle = innerRingColor;
      ctx.globalAlpha = tier === 5 ? 0.86 : 0.65;
      ctx.lineWidth = tier === 5 ? 7 : 5;
      ctx.beginPath();
      ctx.ellipse(cx, pedCy + 6, 178, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (tier === 5) {
        ctx.strokeStyle = outerRingColor;
        ctx.globalAlpha = th.kind === 'lantern-sanctuary' ? 0.80 : 0.60;
        ctx.lineWidth = th.kind === 'lantern-sanctuary' ? 5 : 4;
        ctx.beginPath();
        ctx.ellipse(cx, pedCy + 8, 200, 41, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Foreground sparkle motes for Legendary & Mythic auras so high-tier auras visibly wrap around the avatar
  function drawAvatarAuraFront(ctx, auraId, cx, padTop, rarity) {
    if (!auraId) return;
    var tier = rarity === 'mythic' ? 5 : (rarity === 'legendary' ? 4 : 0);
    if (tier < 4) return;
    var th = AURA_THEME[auraId] || { c1: '#ffd24c', c3: '#ffffff' };
    var bodyCy = padTop + Math.round(355 * BODY_VSCALE);
    var stars;
    if (th.kind === 'lantern-sanctuary') {
      stars = [
        [-190, -270, 18, '#fff8dc'], [158, -320, 17, '#f4b860'], [-204, -30, 16, '#2dd4bf'], [204, 18, 18, '#ffd166'],
        [-174, 168, 16, '#f4b860'], [196, 86, 16, '#2dd4bf'], [-118, -342, 14, '#ffd166'], [102, -356, 14, '#fff8dc'],
        [-152, 286, 15, '#2dd4bf'], [128, 308, 15, '#f4b860']
      ];
      // Warm firefly glow halos in the foreground (kept clear of Pet Buddy face on lower-right)
      [[-198, -120, 10], [194, -102, 11], [-164, 245, 9], [192, 128, 10]].forEach(function (ff) {
        var fx = cx + ff[0], fy = bodyCy + ff[1], fr = ff[2];
        var fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr * 2.4);
        fg.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
        fg.addColorStop(0.5, 'rgba(244, 184, 96, 0.62)');
        fg.addColorStop(1, 'rgba(31, 138, 138, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, fr * 2.4, 0, Math.PI * 2); ctx.fill();
      });
    } else if (tier === 5) {
      stars = [[-188, -280, 19, '#ffffff'], [152, -328, 17, '#2ef2c4'], [-204, -35, 16, '#f472b6'], [205, 22, 18, '#fde68a'],
         [-176, 165, 17, '#38bdf8'], [178, 185, 16, '#c084fc'], [-124, -342, 14, '#fde68a'], [96, -358, 14, '#ffffff'],
         [-152, 290, 15, '#2ef2c4'], [156, 282, 16, '#f472b6']];
    } else {
      stars = [[-174, -278, 15, th.c3], [148, -322, 14, th.c1], [-188, 35, 13, th.c3], [186, 65, 14, th.c1], [-152, 225, 13, th.c3], [156, 215, 14, th.c1]];
    }
    stars.forEach(function (st) {
      drawFourPointStar(ctx, cx + st[0], bodyCy + st[1], st[2], st[3], 0.95);
    });
  }

  var PIXAR_HEAD_META = {
    // Wide-brim hats: ~1.18x wider and ~3% lower so the brim hugs the upper brow naturally
    'hat-explorer':        { cx: 256, seatY: 228, widthFactor: 1.82, tuckPx: 44 },
    'hat-wizard':          { cx: 256, seatY: 224, widthFactor: 1.82, tuckPx: 42 },
    'hat-witch':           { cx: 256, seatY: 224, widthFactor: 1.82, tuckPx: 42 },
    'hat-pirate':          { cx: 256, seatY: 220, widthFactor: 1.78, tuckPx: 38 },
    'hat-safari':          { cx: 256, seatY: 228, widthFactor: 1.82, tuckPx: 44 },
    'hat-cowboy':          { cx: 256, seatY: 226, widthFactor: 1.82, tuckPx: 42 },
    'hat-sun':             { cx: 256, seatY: 226, widthFactor: 1.82, tuckPx: 42 },
    'cs-bucket-hat':       { cx: 256, seatY: 224, widthFactor: 1.76, tuckPx: 38 },
    'cs-gat':              { cx: 256, seatY: 226, widthFactor: 1.84, tuckPx: 40 },
    // Crowns & tiaras: crisp flush crown seat across bobs, spiky curls & curly ringlets
    'hat-crown':           { cx: 312, seatY: 162, widthFactor: 1.42, tuckPx: 18 },
    'cs-my-lantern-crown': { cx: 255, seatY: 186, widthFactor: 1.42, tuckPx: 18 },
    'cs-leg-heart-crown':  { cx: 255, seatY: 186, widthFactor: 1.40, tuckPx: 18 },
    // Sun Pharaoh open Nemes headdress: seated cleanly on upper forehead above eyes (0% eye/cheek occlusion)
    'cs-my-pharaoh-crown': { cx: 255, browY: 140, widthFactor: 1.72, isPharaoh: true },
    'cs-beanie':           { cx: 256, seatY: 224, widthFactor: 1.56, tuckPx: 38 },
    'cs-chef-hat':         { cx: 256, seatY: 222, widthFactor: 1.58, tuckPx: 30 },
    'hat-chef':            { cx: 256, seatY: 222, widthFactor: 1.58, tuckPx: 30 },
    'cs-knight-helm':      { cx: 256, browY: 168, widthFactor: 1.68, isPharaoh: true }
  };

  function buildPixarBodyCanvas(bodyImg, targetRgb, opts) {
    opts = opts || {};
    var teeRgb = opts.teeRgb || PIXAR_DEFAULT_TEE_RGB;
    var key = [
      targetRgb.join(','),
      opts.hasTop ? 1 : 0,
      opts.hideLower ? 1 : 0,
      opts.hideShoes ? 1 : 0,
      opts.hasTop ? '' : teeRgb.join(',')
    ].join('|');
    if (pixarBodyCache[key]) return pixarBodyCache[key];

    var c = document.createElement('canvas');
    c.width = BODY_W;
    c.height = BODY_H;
    var ctx = c.getContext('2d');
    ctx.drawImage(bodyImg, 0, 0, BODY_W, BODY_H);
    var id = ctx.getImageData(0, 0, BODY_W, BODY_H);
    var d = id.data;

    var br = PIXAR_BASE_SKIN[0], bg = PIXAR_BASE_SKIN[1], bb = PIXAR_BASE_SKIN[2];
    var rr = Math.max(0.76, Math.min(1.18, targetRgb[0] / br));
    var rg = Math.max(0.72, Math.min(1.18, targetRgb[1] / bg));
    var rb = Math.max(0.66, Math.min(1.22, targetRgb[2] / bb));
    var tr = teeRgb[0], tg = teeRgb[1], tb = teeRgb[2];

    for (var y = 0; y < BODY_H; y++) {
      for (var x = 0; x < BODY_W; x++) {
        var i = (y * BODY_W + x) * 4;
        var a = d[i + 3];
        if (a === 0) continue;
        var r = d[i], g = d[i + 1], b = d[i + 2];
        var maxc = Math.max(r, g, b), minc = Math.min(r, g, b);
        var sat = maxc - minc;
        var lum = (r + g + b) / 3;

        // 1. Base white tee region (y 88..412, low-sat, bright) — wider mask prevents collar/armpit/waist bleed
        if (y >= 88 && y <= 412 && sat < 34 && lum > 105) {
          if (opts.hasTop) {
            d[i + 3] = 0;
            continue;
          }
          if (y >= 92 && y <= 405 && sat < 28 && lum > 118) {
            // Tint base white tee cleanly to emerald explorer green (or student's custom tee colour) preserving Pixar folds
            var shade = Math.min(1.18, Math.max(0.45, lum / 215));
            d[i]     = Math.min(255, Math.round(tr * shade));
            d[i + 1] = Math.min(255, Math.round(tg * shade));
            d[i + 2] = Math.min(255, Math.round(tb * shade));
            continue;
          }
        }
        // 2. Auto-mask jeans under full-length robes/suits/custom legs
        if (opts.hideLower && y >= 384 && y < 672) {
          d[i + 3] = 0;
          continue;
        }
        // 3. Auto-mask sneakers under equipped boots/shoes
        if (opts.hideShoes && y >= 668) {
          d[i + 3] = 0;
          continue;
        }
        // 4. Tint neck, arms & both 5-finger hands to student's exact skinRgb
        if (y < 480 && r > b + 14 && r >= g - 2 && r > 95 && sat > 18) {
          d[i]     = Math.min(255, Math.round(r * rr));
          d[i + 1] = Math.min(255, Math.round(g * rg));
          d[i + 2] = Math.min(255, Math.round(b * rb));
        }
      }
    }
    ctx.putImageData(id, 0, 0);
    if (Object.keys(pixarBodyCache).length > 36) pixarBodyCache = {};
    pixarBodyCache[key] = c;
    return c;
  }

  var headlessSkinCache = {};
  function tintHeadlessSkinCanvas(skinImg, skinId, targetRgb) {
    var rgb = targetRgb || PIXAR_BASE_SKIN;
    var key = skinId + '|' + Math.round(rgb[0]) + ',' + Math.round(rgb[1]) + ',' + Math.round(rgb[2]);
    if (headlessSkinCache[key]) return headlessSkinCache[key];
    var w = skinImg.naturalWidth || skinImg.width || BODY_W;
    var h = skinImg.naturalHeight || skinImg.height || BODY_H;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.drawImage(skinImg, 0, 0, w, h);
    var id = ctx.getImageData(0, 0, w, h);
    var d = id.data;
    var dr = (rgb[0] - PIXAR_BASE_SKIN[0]) * 0.70;
    var dg = (rgb[1] - PIXAR_BASE_SKIN[1]) * 0.70;
    var db = (rgb[2] - PIXAR_BASE_SKIN[2]) * 0.70;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2];
      if (r > b + 18 && r > g + 8 && r > 115 && (g - b) < (r - g) + 30) {
        d[i]     = Math.max(0, Math.min(255, Math.round(r + dr)));
        d[i + 1] = Math.max(0, Math.min(255, Math.round(g + dg)));
        d[i + 2] = Math.max(0, Math.min(255, Math.round(b + db)));
      }
    }
    ctx.putImageData(id, 0, 0);
    if (Object.keys(headlessSkinCache).length > 48) headlessSkinCache = {};
    headlessSkinCache[key] = c;
    return c;
  }

  function extractPixarHeadCanvas(portraitImg, anchor) {
    if (pixarHeadCache && pixarHeadCache.has(portraitImg)) return pixarHeadCache.get(portraitImg);
    var w = portraitImg.naturalWidth || portraitImg.width;
    var h = portraitImg.naturalHeight || portraitImg.height;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.drawImage(portraitImg, 0, 0, w, h);
    var id = ctx.getImageData(0, 0, w, h);
    var d = id.data;

    var headCx = anchor.headCx * w;
    var neckCx = (anchor.neckCx || anchor.headCx) * w;
    var headW = anchor.headW * w;
    var faceW = (anchor.faceW || anchor.headW * 0.82) * w;
    var eyeY = anchor.eyeY * h;
    var chinY = anchor.chinY * h;
    var neckY = anchor.neckY * h;
    var sr = (anchor.skinRgb && anchor.skinRgb[0]) || 228;
    var sg = (anchor.skinRgb && anchor.skinRgb[1]) || 178;
    var sb = (anchor.skinRgb && anchor.skinRgb[2]) || 145;

    var jawRx = Math.max(1, faceW * 0.51);
    var jawCy = eyeY + (chinY - eyeY) * 0.28;
    var jawRy = Math.max(1, (chinY - jawCy) + 0.008 * h);
    var invRx2 = 1 / (jawRx * jawRx);
    var invRy2 = 1 / (jawRy * jawRy);

    var handCutX = Math.max(headCx + headW * 0.55, w * 0.715);
    var handSoftX = Math.max(headCx + headW * 0.49, w * 0.68);
    var handCutY = chinY - 0.06 * h;
    var featherStart = neckY - h * 0.040;
    var featherEnd   = neckY + h * 0.008;

    for (var y = 0; y < h; y++) {
      var dy = y - jawCy;
      var dy2 = dy * dy * invRy2;
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        var a = d[i + 3];
        if (a === 0) continue;
        var r = d[i], g = d[i + 1], b = d[i + 2];

        // Exact skin check that does NOT clip warm golden-blonde hair
        var dr = r - sr, dg = g - sg, db = b - sb;
        var isSkinExact = (dr * dr + dg * dg + db * db < 2800) && ((g - b) < (r - g) + 28);

        // Cut waving hand on viewer-right side (keeping wide wavy hair intact)
        if (y > handCutY && (x > handCutX || (x > handSoftX && isSkinExact))) {
          d[i + 3] = 0;
          continue;
        }
        // Cut emerald green explorer tee below chin
        if (y > chinY - h * 0.025 && ((g > r + 8 && g > b + 5 && g > 35) || (y > chinY && g > r + 4 && g > b + 2 && g > 25))) {
          d[i + 3] = 0;
          continue;
        }
        // Cut everything below collar/shoulders
        if (y > neckY + h * 0.055) {
          d[i + 3] = 0;
          continue;
        }
        // Feather narrow central neck cleanly below jawline while preserving full side hair
        var dx = x - headCx;
        var inJaw = (dx * dx * invRx2 + dy2) <= 1.0;
        var absNx = Math.abs(x - neckCx);
        if (!inJaw && y >= featherStart) {
          if (absNx < faceW * 0.28 && isSkinExact) {
            var t = Math.max(0, Math.min(1, (featherEnd - y) / Math.max(1, featherEnd - featherStart)));
            d[i + 3] = Math.round(a * t);
          } else if (y > neckY + h * 0.018 && absNx < faceW * 0.42) {
            var t2 = Math.max(0, Math.min(1, (neckY + h * 0.052 - y) / (h * 0.034)));
            d[i + 3] = Math.round(a * t2);
          }
        }
        // Despill subtle green tee reflection on bottom hair tips
        if (y > chinY - h * 0.02 && d[i + 3] > 0) {
          var mx = r > b ? r : b;
          if (g > mx + 5) d[i + 1] = Math.round(g - (g - mx) * 0.8);
        }
      }
    }
    ctx.putImageData(id, 0, 0);
    if (pixarHeadCache) pixarHeadCache.set(portraitImg, c);
    return c;
  }

  function computePixarRigLayout(anchor) {
    var pw = anchor.w, ph = anchor.h;
    var S = 104 / Math.max(60, (anchor.neckY - anchor.eyeY) * ph);
    var dispW = pw * S;
    var dispH = ph * S;
    var anchorCx = anchor.headCx * 0.65 + (anchor.neckCx || anchor.headCx) * 0.35;
    var headLeft = 256 - (anchorCx * pw * S);
    var headTop  = 106 - (anchor.neckY * ph * S);
    return {
      headLeft: headLeft,
      headTop: headTop,
      dispW: dispW,
      dispH: dispH,
      rigHeadCx:   headLeft + anchor.headCx * pw * S,
      rigHeadW:    anchor.headW * pw * S,
      rigFaceW:    (anchor.faceW || anchor.headW * 0.82) * pw * S,
      rigCrownTop: headTop + anchor.crownTop * ph * S,
      rigEyeY:     headTop + anchor.eyeY * ph * S,
      rigChinY:    headTop + anchor.chinY * ph * S
    };
  }

  function composePixarFullBody(choice, headImg, anchor, eq, poseKind, studentId) {
    choice = choice || {};
    var mergedEq = effectiveWear(choice, eq || {}, studentId, headImg);
    var tone = TONES.some(function (t) { return t.id === choice.skin; }) ? choice.skin : 'auto';
    var activeSkinId = (mergedEq.skin && PIXAR_SKIN_BY_ID[mergedEq.skin]) ? mergedEq.skin : '';
    var useCustom = !!(studentId && customPortraits[studentId] && !activeSkinId && choice.useCustomPortrait !== false);
    var petUrl = mergedEq.pet ? petImageUrl(mergedEq.pet, 'wave') : '';

    var primaryP = useCustom
      ? loadImg(customPortraits[studentId])
      : (activeSkinId ? loadImg(skinUrl(activeSkinId, studentId)) : loadImg(BASE + 'pixar_body_wave.webp' + ASSET_V));

    var need = [
      primaryP,
      petUrl ? loadImg(withVer(petUrl)) : Promise.resolve(null),
      mergedEq.aura ? loadImg(auraUrl(mergedEq.aura)) : Promise.resolve(null)
    ];

    return Promise.all(need.map(function (p) { return p.catch(function () { return null; }); })).then(function (ims) {
      var primaryImg = ims[0];
      var petIm = ims[1];
      var auraIm = ims[2];
      if (!primaryImg) throw new Error(activeSkinId || 'pixar_body_wave');
      var hasPet = !!(petIm && petIm.width > 0 && petIm.height > 0);

      var P_TOP = 160;
      var P_BOT = 12;
      var W = hasPet ? 690 : BODY_W;
      var H = BODY_H + P_TOP + P_BOT;
      var scaleOut = 0.80;
      var c = document.createElement('canvas');
      c.width = Math.round(W * scaleOut);
      c.height = Math.round(H * scaleOut);
      var ctx = c.getContext('2d');
      ctx.scale(scaleOut, scaleOut);

      // 1. Aura behind avatar (strictly scoped to equipped aura items only)
      if (mergedEq.aura) {
        if (auraIm) {
          ctx.save();
          ctx.globalAlpha = 0.88;
          ctx.drawImage(auraIm, -128, P_TOP - 88, 768, 768);
          ctx.restore();
        } else {
          drawAvatarAuraBack(ctx, mergedEq.aura, null, BODY_W / 2, P_TOP, rarityOf(mergedEq.aura));
        }
      }

      // 2. Grounded radial contact shadow directly beneath the shoes on the locked floor baseline
      ctx.save();
      var gGrad = ctx.createRadialGradient(256, P_TOP + 748, 10, 256, P_TOP + 748, 122);
      gGrad.addColorStop(0, 'rgba(18, 12, 4, 0.44)');
      gGrad.addColorStop(0.6, 'rgba(18, 12, 4, 0.16)');
      gGrad.addColorStop(1, 'rgba(18, 12, 4, 0)');
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.ellipse(256, P_TOP + 748, 122, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      var targetRgb = TONE_PRESET_RGB[tone] || anchor.skinRgb || PIXAR_BASE_SKIN;
      var headTiltRad = 0;
      if (poseKind === 'laugh' || poseKind === 'dedicated-laugh') headTiltRad = -0.045;
      else if (poseKind === 'wink' || poseKind === 'dedicated-wink') headTiltRad = 0.052;
      else if (choice.stance === 'cheer') headTiltRad = -0.025;

      // 3. Priority 0: Single-Image 10/10 Custom Crafted Pixar Studio Portrait
      if (useCustom) {
        var cw0 = primaryImg.naturalWidth || primaryImg.width || BODY_W;
        var ch0 = primaryImg.naturalHeight || primaryImg.height || BODY_H;
        var maxH0 = BODY_H + P_TOP - 28;
        var maxW0 = BODY_W - 8;
        var sc0 = Math.min(maxW0 / cw0, maxH0 / ch0);
        var dw0 = Math.round(cw0 * sc0), dh0 = Math.round(ch0 * sc0);
        var dx0 = Math.round(256 - dw0 / 2);
        var dy0 = Math.round(P_TOP + 744 - dh0);
        ctx.drawImage(primaryImg, dx0, dy0, dw0, dh0);
      } else if (activeSkinId) {
        // Priority 1: Headless Pixar Whole-Body Skin (tinted to student's exact skinRgb) + Student's OWN Real Pixar 3D Head!
        var skinCanvas = tintHeadlessSkinCanvas(primaryImg, activeSkinId, targetRgb);
        var headCanvas1 = extractPixarHeadCanvas(headImg, anchor);
        // Composite onto a clean 512x768 skin-space buffer, then draw scaled to exact pedestal floor baseline (y = P_TOP + 744)
        var sb = document.createElement('canvas');
        sb.width = BODY_W;
        sb.height = BODY_H;
        var sctx = sb.getContext('2d');
        sctx.drawImage(skinCanvas, 0, 0, BODY_W, BODY_H);

        var pw1 = anchor.w, ph1 = anchor.h;
        var eyeToChin1 = Math.max(60, (anchor.chinY - anchor.eyeY) * ph1);
        var hSc1 = 88 / eyeToChin1;
        var hDw1 = pw1 * hSc1, hDh1 = ph1 * hSc1;
        var acx1 = anchor.headCx * 0.72 + (anchor.neckCx || anchor.headCx) * 0.28;
        var hx1 = 256 - acx1 * pw1 * hSc1;
        var hy1 = 290 - anchor.chinY * ph1 * hSc1;

        sctx.save();
        if (Math.abs(headTiltRad) > 0.001) {
          sctx.translate(256, 290);
          sctx.rotate(headTiltRad);
          sctx.translate(-256, -290);
        }
        sctx.drawImage(headCanvas1, hx1, hy1, hDw1, hDh1);
        sctx.restore();

        // Scale whole dressed Pixar figure cleanly so feet land on exact pedestal floor (P_TOP + 742)
        var skinScale = (activeSkinId === 'skin-lantern' || activeSkinId === 'skin-pharaoh') ? 1.06 : 1.14;
        var outW1 = BODY_W * skinScale;
        var outH1 = BODY_H * skinScale;
        var outX1 = 256 - outW1 / 2;
        var outY1 = (P_TOP + 742) - (737 * skinScale);
        ctx.drawImage(sb, outX1, outY1, outW1, outH1);
      } else {
        // Priority 2: Clean Pixar Explorer Waving Base + T-Shirt Color + Student's OWN Real Pixar 3D Head
        var teeRgb = (choice.manualTee && choice.tee) ? parseHexRgbArr(choice.tee, PIXAR_DEFAULT_TEE_RGB) : PIXAR_DEFAULT_TEE_RGB;
        var bodyCanvas = buildPixarBodyCanvas(primaryImg, targetRgb, {
          hasTop: false,
          hideLower: false,
          hideShoes: false,
          teeRgb: teeRgb
        });
        var headCanvas = extractPixarHeadCanvas(headImg, anchor);
        var rig = computePixarRigLayout(anchor);
        ctx.drawImage(bodyCanvas, 0, P_TOP, BODY_W, BODY_H);

        ctx.save();
        if (Math.abs(headTiltRad) > 0.001) {
          var pivX = 256, pivY = P_TOP + 106;
          ctx.translate(pivX, pivY);
          ctx.rotate(headTiltRad);
          ctx.translate(-pivX, -pivY);
        }
        ctx.drawImage(headCanvas, rig.headLeft, P_TOP + rig.headTop, rig.dispW, rig.dispH);
        ctx.restore();
      }

      // 4. Companion Pet beside the shoes on the right (if equipped)
      if (hasPet) {
        var pBox = getPetTightBox(petIm, petUrl) || { sx: 0, sy: 0, sw: petIm.width, sh: petIm.height };
        var aspect = pBox.sw / Math.max(1, pBox.sh);
        var maxPW = aspect > 1.15 ? 310 : 280;
        var maxPH = aspect < 0.62 ? 400 : 330;
        var pSc = Math.min(maxPW / pBox.sw, maxPH / pBox.sh);
        var pW = Math.round(pBox.sw * pSc), pH = Math.round(pBox.sh * pSc);
        var pBottom = P_TOP + BODY_H - 18;
        var pX = Math.max(320, Math.min(W - pW - 10, Math.round(525 - pW / 2)));
        var pY = Math.round(pBottom - pH);
        ctx.save();
        ctx.shadowColor = 'rgba(6, 9, 17, 0.42)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(petIm, pBox.sx, pBox.sy, pBox.sw, pBox.sh, pX, pY, pW, pH);
        ctx.restore();
      }

      return c.toDataURL('image/webp', 0.9);
    });
  }

  function compose(choice, headImg, eq, poseKind, studentId) {
    return Promise.all([fetchWear(), fetchPixarAnchors()]).then(function () {
      choice = choice || {};
      var mergedCheck = effectiveWear(choice, eq || {}, studentId, headImg);
      var hasSkin = !!(mergedCheck.skin && PIXAR_SKIN_BY_ID[mergedCheck.skin]);
      var isTallPixarHead = isTallImg(headImg);
      if (boughtWear(mergedCheck).length) {
        if (isTallPixarHead) headImg = headFromPortrait(headImg, pixarAnchorFor(studentId) || inferPixarAnchor(headImg));
        return composeLegacy();
      }
      if (hasSkin || isTallPixarHead) {
        var pAnchor = pixarAnchorFor(studentId) || inferPixarAnchor(headImg);
        return composePixarFullBody(choice, headImg, pAnchor, eq, poseKind, studentId).catch(function () {
          return composeLegacy();
        });
      }
      return composeLegacy();
    });
    function composeLegacy() {
    return fetchWear().then(function () {
      choice = choice || {};
      var rawMerged = effectiveWear(choice, eq || {}, studentId, headImg);
      // Everything the pupil wears is drawn: hats, tops, wings, glasses, shoes and more.
      var mergedEq = Object.assign({}, rawMerged);
      delete mergedEq.skin;
      var tone = TONES.some(function (t) { return t.id === choice.skin; }) ? choice.skin : 'auto';
      var L = wearLayers(mergedEq);
      var pose = resolveDrawnPose(choice, studentId, poseKind, L);
      var poseSuf = (pose === 'wave' || pose === 'cheer') ? ('__' + pose) : '';
      var petUrl = mergedEq.pet ? petImageUrl(mergedEq.pet, pose) : '';
      var needStandLeftArm = (pose === 'wave') && L.tops.some(function (tid) { return !!WAVE_LEFT_STAND_BARE[tid]; });

      var need = [
        poseSuf
          ? loadWithFallback(BASE + 'body_' + pose + '.webp' + ASSET_V, BASE + 'body_light.webp' + ASSET_V)
          : loadImg(BASE + 'body_light.webp' + ASSET_V),
        poseSuf
          ? loadWithFallback(BASE + 'skin_' + pose + '.webp' + ASSET_V, BASE + 'skin_mask.webp' + ASSET_V)
          : loadImg(BASE + 'skin_mask.webp' + ASSET_V),
        poseSuf
          ? loadWithFallback(BASE + 'tee_' + pose + '.webp' + ASSET_V, BASE + 'tee_light.webp' + ASSET_V)
          : loadImg(BASE + 'tee_light.webp' + ASSET_V)
      ]
        .concat(needStandLeftArm ? [loadImg(BASE + 'body_light.webp' + ASSET_V), loadImg(BASE + 'skin_mask.webp' + ASSET_V)] : [])
        .concat(L.body.map(function (id) {
          if (poseSuf && POSED_TOPS[id]) {
            return loadWithFallback(BASE + 'wear/' + id + poseSuf + '.webp' + ASSET_V, BASE + 'wear/' + id + '.webp' + ASSET_V);
          }
          return loadImg(BASE + 'wear/' + id + '.webp' + ASSET_V);
        }))
        .concat(L.head.map(function (id) { return loadImg(BASE + 'wear/' + id + '.webp' + ASSET_V); }))
        .concat(petUrl ? [loadImg(withVer(petUrl))] : [])
        .concat(mergedEq.aura ? [loadImg(auraUrl(mergedEq.aura))] : []);

      return Promise.all(need.map(function (p) { return p.catch(function () { return null; }); })).then(function (ims) {
        var bodyLight = ims[0], skinMask = ims[1], teeMask = ims[2];
        if (!bodyLight) throw new Error('body');

        var info = analyzeHead(headImg);
        var baseHeadInfo = (studentId && heads[studentId] && heads[studentId] !== headImg) ? analyzeHead(heads[studentId]) : info;
        var targetRgb = TONE_PRESET_RGB[tone] || baseHeadInfo.skinRgb || info.skinRgb;
        var gradedBody = getGradedBody(bodyLight, skinMask, targetRgb, pose);
        var isGirl = (genderOf(studentId, choice, headImg) === 'girl');

        var k = 3;
        var standBodyLight = needStandLeftArm ? ims[k++] : null;
        var standSkinMask = needStandLeftArm ? ims[k++] : null;
        var backIms = L.back.map(function () { return ims[k++]; });
        var legsIms = L.legs.map(function () { return ims[k++]; });
        var shoesIms = L.shoes.map(function () { return ims[k++]; });
        var topsIms = L.tops.map(function () { return ims[k++]; });
        var headIms = L.head.map(function () { return ims[k++]; });
        var petIm = petUrl ? ims[k++] : null;
        var auraIm = mergedEq.aura ? ims[k++] : null;
        var hasPet = !!(petIm && petIm.width > 0 && petIm.height > 0);

        var W = hasPet ? 690 : BODY_W, H = BODY_DRAW_H + PAD + PAD_BOTTOM;
        var c = document.createElement('canvas'); c.width = Math.round(W * OUT_SCALE); c.height = Math.round(H * OUT_SCALE);
        var ctx = c.getContext('2d'); ctx.scale(OUT_SCALE, OUT_SCALE);

        var hScale = (info.headScale || baseHeadInfo.headScale || 1) * headFix(studentId);
        var chinNorm = info.chinNorm || CHIN;
        var hSize = Math.round(HEAD * hScale);
        var hx = Math.round((BODY_W - hSize) / 2);
        var hy = Math.round(PAD + NECK_DRAW_Y - hSize * chinNorm);
        var prep = prepareHead(headImg, L.head);
        var bh = (!prep.suppressBackHair) ? info.backHair : null;
        var bx1 = 0, bx2 = 0, by1 = 0, by2 = 0;
        if (bh && headImg) {
          bx1 = Math.round(hx + bh.x1Norm * hSize);
          bx2 = Math.round(hx + bh.x2Norm * hSize);
          by1 = Math.round(hy + bh.y1Norm * hSize);
          by2 = Math.min(Math.round(hy + bh.y2Norm * hSize), PAD + Math.round(108 * BODY_VSCALE));
        }

        // Compose character onto offscreen charCanvas so one unified outer sticker border wraps everything seamlessly
        var charCanvas = document.createElement('canvas'); charCanvas.width = W; charCanvas.height = H;
        var cc = charCanvas.getContext('2d');

        // 1. Back-hair curtain fill behind neck & collar for bob/long-haired pupils
        if (bh && headImg && bx2 > bx1 && by2 > by1) {
          cc.fillStyle = bh.color;
          cc.fillRect(bx1, by1, bx2 - bx1, by2 - by1);
        }

        // 2. Prepare skin-matched base body + T-shirt tint (punching out jeans along the T-shirt's natural curved hem)
        var hasFullSuit = L.tops.some(function (tid) { return !!FULL_BODY_SUITS[tid]; });
        var bodyLayer = document.createElement('canvas'); bodyLayer.width = BODY_W; bodyLayer.height = BODY_H;
        var bg = bodyLayer.getContext('2d');
        bg.drawImage(gradedBody, 0, 0, BODY_W, BODY_H);
        if (teeMask) {
          tint(bg, teeMask, choice.tee, 0, 0, BODY_W, BODY_H);
          bg.save();
          bg.globalCompositeOperation = 'destination-in';
          bg.drawImage(gradedBody, 0, 0, BODY_W, BODY_H);
          bg.restore();
        }
        // Erase base T-shirt pixels (dilated 2px below neck collar) whenever wearing a closed top or full suit
        // so the pupil's coloured base T-shirt never peeks out behind shoulders, armpits, or waist.
        var hasClosedTop = L.tops.some(function (tid, idx) {
          return topsIms[idx] && SLOT_BY_ITEM[tid] === 'clothing' && !OPEN_FRONT_TOPS[tid];
        });
        if (hasClosedTop && teeMask) {
          bg.save();
          bg.globalCompositeOperation = 'destination-out';
          var teeOffs = [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]];
          for (var toi = 0; toi < teeOffs.length; toi++) {
            bg.drawImage(teeMask, teeOffs[toi][0], teeOffs[toi][1], BODY_W, BODY_H);
          }
          bg.restore();
        }
        if (hasFullSuit || legsIms.some(Boolean)) {
          bg.save();
          bg.globalCompositeOperation = 'destination-out';
          bg.beginPath();
          var cutTo = 670;
          if (hasFullSuit && !legsIms.some(Boolean)) {
            cutTo = 378;
            L.tops.forEach(function (tid, ix) { if (FULL_BODY_SUITS[tid] && topsIms[ix]) cutTo = Math.max(cutTo, Math.min(670, legCover(tid, topsIms[ix]) - 10)); });
          }
          bg.moveTo(136, 378);
          bg.quadraticCurveTo(256, 391, 376, 378);
          bg.lineTo(376, cutTo);
          bg.lineTo(136, cutTo);
          bg.closePath();
          bg.fill();
          bg.restore();
        }
        if (shoesIms.some(Boolean)) {
          bg.clearRect(115, 672, 282, 96);
        }

        // Punch out hidden base T-shirt sleeves beneath outfits while keeping natural bare forearms & 5-finger hands connected
        var posedSleeveTopId = '';
        if (pose === 'stand') {
          var armEraseMaxY = 0;
          L.tops.forEach(function (tid, idx) {
            if (!topsIms[idx]) return;
            if (SLOT_BY_ITEM[tid] === 'accessory' || CHEST_SHADOW_ITEMS[tid] || TORSO_ONLY_TOPS[tid] || tid === 'cs-sport-shirt') return;
            if (GLOVED_SUITS[tid]) armEraseMaxY = Math.max(armEraseMaxY, 470);
            else if (SHORT_SLEEVES[tid]) armEraseMaxY = Math.max(armEraseMaxY, 268);
            else if (THREE_QUARTER_SLEEVES[tid]) armEraseMaxY = Math.max(armEraseMaxY, 298);
            else armEraseMaxY = Math.max(armEraseMaxY, 346);
          });
          if (armEraseMaxY > 0) {
            bg.clearRect(0, 148, 171, armEraseMaxY - 148);
            bg.clearRect(BODY_W - 171, 148, 171, armEraseMaxY - 148);
          }
        } else {
          L.tops.forEach(function (tid, idx) {
            if (topsIms[idx] && POSED_TOPS[tid] && !TORSO_ONLY_TOPS[tid] && tid !== 'cs-sport-shirt') {
              posedSleeveTopId = tid;
            }
          });
          var erasePosedBaseArms = posedSleeveTopId && !ARM_CUTOUT_ARMORS[posedSleeveTopId];
          if (erasePosedBaseArms) {
            bg.clearRect(0, 0, 172, 392);
            bg.clearRect(BODY_W - 172, 0, 172, 392);
            bg.clearRect(0, 392, 158, 98);
            bg.clearRect(BODY_W - 158, 392, 158, 98);
          } else if (posedSleeveTopId && ARM_CUTOUT_ARMORS[posedSleeveTopId]) {
            // Erase only the inner T-shirt sleeve near the shoulder so armor elbow cutouts show pure bare skin
            var bareForArmor = buildBareArmLayer(gradedBody, skinMask, pose + ':' + targetRgb.join(','), pose !== 'wave' || !WAVE_LEFT_BAKED_HAND[posedSleeveTopId], true, 32);
            bg.clearRect(0, 0, 172, 392);
            bg.clearRect(BODY_W - 172, 0, 172, 392);
            bg.clearRect(0, 392, 158, 98);
            bg.clearRect(BODY_W - 158, 392, 158, 98);
            if (bareForArmor) bg.drawImage(bareForArmor, 0, 0);
          }
        }

        // 3. Layer drawn body + wearables cleanly in anatomical z-order
        var bodyComp = document.createElement('canvas'); bodyComp.width = BODY_W; bodyComp.height = BODY_H;
        var bc = bodyComp.getContext('2d');

        backIms.forEach(function (im, idx) {
          if (!im) return;
          var bid = L.back[idx];
          if (bid === 'cs-fairy-wings') {
            bc.save();
            bc.beginPath();
            bc.rect(0, 0, BODY_W, 395);
            bc.clip();
            bc.drawImage(im, 0, 0, BODY_W, BODY_H);
            bc.restore();
          } else if (BACKPACK_FIT[bid]) {
            var bf = BACKPACK_FIT[bid];
            var bw = Math.round(BODY_W * (bf.sx || 1));
            var bh2 = Math.round(BODY_H * (bf.sy || 1));
            var bx = Math.round((BODY_W - bw) / 2);
            var by = Math.round((BODY_H - bh2) * 0.28 + (bf.dy || 0));
            bc.drawImage(im, bx, by, bw, bh2);
          } else {
            bc.drawImage(im, 0, 0, BODY_W, BODY_H);
          }
        });

        if (!hasFullSuit) {
          legsIms.forEach(function (im, idx) {
            if (im && L.legs[idx] !== 'av-legs-tutu') {
              bc.drawImage(getGradedLeg(im, L.legs[idx], targetRgb), 0, 0, BODY_W, BODY_H);
            }
          });
        }

        bc.drawImage(bodyLayer, 0, 0);

        if (!hasFullSuit) {
          legsIms.forEach(function (im, idx) {
            if (im && L.legs[idx] === 'av-legs-tutu') {
              bc.drawImage(im, 0, 0, BODY_W, BODY_H);
            }
          });
        }

        shoesIms.forEach(function (im) { if (im) bc.drawImage(im, 0, 0, BODY_W, BODY_H); });

        // Draw skin-matched bare forearm + 5-finger hand UNDERNEATH posed sleeves so short/3-quarter/bell/full cuffs overlap wrists with zero gap!
        if ((pose === 'wave' || pose === 'cheer') && posedSleeveTopId && !ARM_CUTOUT_ARMORS[posedSleeveTopId] && !POSED_FULL_HANDS[posedSleeveTopId]) {
          var toneKeyStr = targetRgb.join(',');
          if (pose === 'cheer') {
            var cheerArms = buildBareArmLayer(gradedBody, skinMask, 'cheer:' + toneKeyStr, true, true, 32);
            if (cheerArms) bc.drawImage(cheerArms, 0, 0);
          } else {
            var useStandLeft = !!WAVE_LEFT_STAND_BARE[posedSleeveTopId];
            var hasBakedLeft = !!WAVE_LEFT_BAKED_HAND[posedSleeveTopId];
            var waveArms = buildBareArmLayer(gradedBody, skinMask, 'wave:' + toneKeyStr, !useStandLeft && !hasBakedLeft, true, 32);
            if (waveArms) bc.drawImage(waveArms, 0, 0);
            if (useStandLeft && standBodyLight) {
              var standGraded = getGradedBody(standBodyLight, standSkinMask, targetRgb, 'stand');
              var standLeft = buildBareArmLayer(standGraded, standSkinMask, 'standL:' + toneKeyStr, true, false, 296);
              if (standLeft) bc.drawImage(standLeft, 0, 0);
            }
          }
        }

        var confettiIm = null;
        var heldProps = [];
        var shoulderComps = [];
        topsIms.forEach(function (im, idx) {
          if (!im) return;
          var tid = L.tops[idx];
          if (tid === 'acc-confetti') { confettiIm = im; return; }
          var graded = getGradedTop(im, tid, targetRgb, pose);
          if (SHOULDER_COMPANIONS[tid]) {
            shoulderComps.push({ im: graded, tid: tid });
            return;
          }
          if (HAND_HELD_PROPS[tid]) {
            heldProps.push({ im: graded, tid: tid });
            return;
          }
          if (CHEST_SHADOW_ITEMS[tid]) {
            bc.save();
            bc.shadowColor = 'rgba(43, 29, 64, 0.20)';
            bc.shadowBlur = 4;
            bc.shadowOffsetY = 2;
            bc.drawImage(graded, 0, 0, BODY_W, BODY_H);
            bc.restore();
            return;
          }
          bc.drawImage(graded, 0, 0, BODY_W, BODY_H);
        });

        // Stamp cape front collar clasps AND wearable backpack shoulder straps over the shirt neckline/shoulders
        backIms.forEach(function (im, idx) {
          var bid = L.back[idx];
          if (!im) return;
          if (CAPE_CLASP_ITEMS[bid]) {
            bc.save();
            bc.beginPath();
            bc.rect(152, 0, 208, 168);
            bc.clip();
            bc.drawImage(im, 0, 0, BODY_W, BODY_H);
            bc.restore();
          } else if (BACKPACK_FIT[bid] && BACKPACK_FIT[bid].strap) {
            drawBackpackStraps(bc, bid, bodyLayer);
          }
        });

        drawShapedBody(cc, bodyComp, PAD, isGirl, pose);
        heldProps.forEach(function (hp) {
          drawHeldProp(cc, hp.im, hp.tid, pose, PAD, isGirl);
        });

        // 4. Draw prepared expressive head + head wearables (with subtle lively tilt anchored at the neck)
        var headTiltRad = 0;
        if (pose === 'wave') headTiltRad = 0.032;
        else if (pose === 'cheer') headTiltRad = -0.022;
        if (poseKind === 'laugh' || poseKind === 'dedicated-laugh') headTiltRad = -0.052;
        else if (poseKind === 'wink' || poseKind === 'dedicated-wink') headTiltRad = 0.062;

        cc.save();
        if (Math.abs(headTiltRad) > 0.001) {
          var pivX = BODY_W / 2, pivY = PAD + NECK_DRAW_Y;
          cc.translate(pivX, pivY);
          cc.rotate(headTiltRad);
          cc.translate(-pivX, -pivY);
        }
        if (prep.img) cc.drawImage(prep.img, hx, hy, hSize, hSize);
        else drawBlankHead(cc, hx, hy, hSize);
        var eyeNorm = info.eyeNorm || 0.530;
        var topNorm = info.topNorm || 0.202;
        headIms.forEach(function (im, idx) {
          if (!im) return;
          var hid = L.head[idx];
          var dy = 0;
          if (hid === 'cs-diver-mask') {
            dy = Math.round(Math.max(-36, Math.min(10, (eyeNorm - 0.590) * hSize)));
          } else if (hid === 'cs-pirate-patch') {
            dy = Math.round(Math.max(-14, Math.min(18, (eyeNorm - 0.505) * hSize)));
          } else if (EYE_ALIGNED_WEAR[hid]) {
            var eyeTarget = EYE_LINE_TARGET[hid] || 0.550;
            dy = Math.round(Math.max(-18, Math.min(34, (eyeNorm - eyeTarget) * hSize)));
          } else if (hid === 'cs-knight-helm') {
            dy = Math.round(Math.max(-14, Math.min(12, (eyeNorm - 0.548) * hSize)));
          } else if (hid === 'cs-ninja-mask') {
            dy = Math.round(Math.max(-10, Math.min(10, (chinNorm - 0.778) * hSize)));
          } else if (CROWN_PERCHED_HATS[hid]) {
            dy = Math.round(Math.max(-14, Math.min(26, (topNorm - 0.205) * hSize * 0.85)));
          } else if (FOREHEAD_BANDS[hid]) {
            dy = Math.round(Math.max(-12, Math.min(12, (eyeNorm - 0.532) * hSize * 0.8)));
            if (hid === 'hat-headband') dy += Math.round(0.044 * hSize);
            else if (hid === 'cs-headband') dy += Math.round(0.036 * hSize);
          }
          var hFit = HEAD_WEAR_FIT[hid];
          cc.save();
          cc.shadowColor = 'rgba(43, 29, 64, 0.18)';
          cc.shadowBlur = 4;
          cc.shadowOffsetY = 2;
          if (hFit) {
            var scH = hFit.scale || 1;
            var pivX2 = hx + hSize * 0.5;
            var pivY2 = hy + dy + hSize * (hFit.pivotY || 0.30);
            var drawW = hSize * scH;
            var drawX = pivX2 - drawW * 0.5 + Math.round((hFit.dx || 0) * hSize);
            var drawY = pivY2 - drawW * (hFit.pivotY || 0.30) + Math.round((hFit.dy || 0) * hSize);
            cc.drawImage(im, Math.round(drawX), Math.round(drawY), Math.round(drawW), Math.round(drawW));
          } else {
            cc.drawImage(im, hx, hy + dy, hSize, hSize);
          }
          cc.restore();
        });
        cc.restore();

        // 4a. Draw shoulder & floating companions over the shoulder/head perimeter so hair & waving hand never collide
        shoulderComps.forEach(function (sc) {
          cc.save();
          cc.shadowColor = 'rgba(43, 29, 64, 0.20)';
          cc.shadowBlur = 5;
          cc.shadowOffsetY = 2;
          var xShift = (sc.tid === 'cs-parrot' || sc.tid === 'acc-companion') ? 26 : (sc.tid === 'cs-spider-friend' ? -26 : 0);
          var yShift = (sc.tid === 'cs-parrot' || sc.tid === 'acc-companion') ? 10 : 0;
          if (pose === 'wave') {
            if (sc.tid === 'cs-parrot' || sc.tid === 'acc-companion') {
              // Mirror shoulder buddy to viewer-left shoulder when waving so fingers never cover it!
              cc.translate(BODY_W, 0);
              cc.scale(-1, 1);
              xShift = 28;
              yShift = 10;
            } else if (sc.tid === 'cs-vamp-bat' || sc.tid === 'cs-my-comet') {
              xShift -= 26;
              yShift -= 38;
            }
          } else if (pose === 'cheer' && (sc.tid === 'cs-vamp-bat' || sc.tid === 'cs-spider-friend' || sc.tid === 'cs-my-comet')) {
            xShift += 16;
            yShift -= 28;
          }
          cc.drawImage(sc.im, xShift, PAD + yShift, BODY_W, BODY_DRAW_H);
          cc.restore();
        });

        // 4b. Rarity-scaled bespoke Aura behind the avatar
        var auraRarity = mergedEq.aura ? rarityOf(mergedEq.aura) : '';
        if (mergedEq.aura) {
          drawAvatarAuraBack(ctx, mergedEq.aura, auraIm, BODY_W / 2, PAD, auraRarity);
        }
        // 5-7. Stamp composed character directly (ZERO white sticker outline & ZERO cyber-glass ring) + Pet Buddy + Aura
        ctx.drawImage(charCanvas, 0, 0);
        if (hasPet) {
          var pBox = getPetTightBox(petIm, petUrl) || { sx: 0, sy: 0, sw: petIm.width, sh: petIm.height };
          var aspect = pBox.sw / Math.max(1, pBox.sh);
          var maxPW = aspect > 1.15 ? 323 : (aspect >= 0.75 ? 297 : 285); // 25% smaller (teacher asked)
          var maxPH = aspect < 0.62 ? 432 : (aspect < 0.82 ? 368 : 334);
          var pSc = Math.min(maxPW / pBox.sw, maxPH / pBox.sh);
          var pW = Math.round(pBox.sw * pSc), pH = Math.round(pBox.sh * pSc);
          var pCx = aspect < 0.62 ? 530 : 516, pBottom = PAD + Math.round(756 * BODY_VSCALE);
          var pX = Math.max(304, Math.min(W - pW - 10, Math.round(pCx - pW / 2)));
          var pY = Math.round(pBottom - pH);

          var pPad = 8;
          var pSil = document.createElement('canvas'); pSil.width = pW + pPad * 2; pSil.height = pH + pPad * 2;
          var psg = pSil.getContext('2d');
          psg.drawImage(petIm, pBox.sx, pBox.sy, pBox.sw, pBox.sh, pPad, pPad, pW, pH);
          var pSilData = psg.getImageData(0, 0, pSil.width, pSil.height), ppx = pSilData.data;
          for (var pi = 0, pn = pSil.width * pSil.height; pi < pn; pi++) {
            var pa = ppx[pi * 4 + 3];
            ppx[pi * 4] = 255; ppx[pi * 4 + 1] = 255; ppx[pi * 4 + 2] = 255;
            ppx[pi * 4 + 3] = pa > 42 ? 255 : 0;
          }
          psg.putImageData(pSilData, 0, 0);

          ctx.save();
          ctx.fillStyle = 'rgba(3, 6, 15, 0.48)';
          ctx.beginPath();
          ctx.ellipse(pX + pW / 2, pBottom - 4, Math.round(pW * 0.40), 10, 0, 0, Math.PI * 2);
          ctx.fill();
          for (var paIdx = 0; paIdx < 16; paIdx++) {
            var pang = (paIdx / 16) * Math.PI * 2;
            ctx.drawImage(pSil, pX - pPad + Math.cos(pang) * 4.4, pY - pPad + Math.sin(pang) * 4.4);
          }
          ctx.shadowColor = 'rgba(6, 9, 17, 0.48)';
          ctx.shadowBlur = 11;
          ctx.shadowOffsetY = 4;
          ctx.drawImage(petIm, pBox.sx, pBox.sy, pBox.sw, pBox.sh, pX, pY, pW, pH);
          ctx.restore();
        }
        if (confettiIm) ctx.drawImage(confettiIm, 0, PAD, BODY_W, BODY_DRAW_H);
        if (mergedEq.aura) drawAvatarAuraFront(ctx, mergedEq.aura, BODY_W / 2, PAD, auraRarity);

        return c.toDataURL('image/webp', 0.9);
      });
    });
    }
  }

  function composeForPose(id, choice, baseHeadImg, eq, pose) {
    if (!pose || pose === 'smile') return compose(choice, baseHeadImg, eq, 'smile', id);
    if (!id) return compose(choice, baseHeadImg, eq, pose, null);
    return fetchEmotionHead(id, pose).then(function (emHead) {
      if (emHead) return compose(choice, emHead, eq, 'dedicated-' + pose, id);
      return compose(choice, baseHeadImg, eq, pose, id);
    });
  }

  function triggerEmotion(id, kind, ms) {
    if (!on() || !id || !data.approved[id]) return Promise.resolve('');
    var dur = ms || 2300;
    var key = id + ':' + kind;
    var p = composedEmotion[key]
      ? Promise.resolve(composedEmotion[key])
      : composeForPose(id, ownedLook(id, data.approved[id]), heads[id], equippedOf(id), kind).then(function (u) {
          if (u) composedEmotion[key] = u;
          return u;
        }).catch(function () { return ''; });

    return p.then(function (u) {
      if (!u) return '';
      var pre = new Image();
      pre.src = u;
      var dec = (typeof pre.decode === 'function') ? pre.decode().catch(function () {}) : Promise.resolve();
      return dec.then(function () {
        var card = document.getElementById('cb-' + id);
        var img = card ? card.querySelector('img.cb-mon') : null;
        if (img) {
          img.src = u;
          img.classList.remove('cb-bounce');
          void img.offsetWidth;
          img.classList.add('cb-bounce');
        }
        if (emotionTimers[id]) clearTimeout(emotionTimers[id]);
        emotionTimers[id] = setTimeout(function () {
          delete emotionTimers[id];
          var backUrl = composed[id];
          if (!backUrl) return;
          var preBack = new Image();
          preBack.src = backUrl;
          var decBack = (typeof preBack.decode === 'function') ? preBack.decode().catch(function () {}) : Promise.resolve();
          decBack.then(function () {
            var cNow = document.getElementById('cb-' + id);
            var iNow = cNow ? cNow.querySelector('img.cb-mon') : null;
            if (iNow && composed[id]) iNow.src = composed[id];
          });
        }, dur);
        return u;
      });
    });
  }

  function drawBlankHead(ctx, hx, hy, sz) {
    var S = sz || HEAD;
    var cx = hx + S / 2, cy = hy + S * 0.5;
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx, cy, S * 0.34, S * 0.31, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(cx, cy, S * 0.31, S * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b'; ctx.font = '700 ' + Math.round(S * 0.28) + 'px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', cx, cy + 4);
    ctx.restore();
  }

  function imgFor(id) {
    if (!on()) return '';
    var px = pixarFor(id);
    if (px) return px;
    return composed[id] || (monstersHidden() ? pictureFor(id) : '');
  }
  var DEFAULT_PIC = BASE + 'head_demo.webp' + ASSET_V;
  var composedDefault = {}, pendingDefault = {}, defaultTimer = 0;
  function defaultChoice(id) { return { skin: 'auto', tee: TEES[hashId(String(id || '')) % TEES.length], stance: 'stand', wear: {} }; }
  function scheduleRerender() {
    if (defaultTimer) clearTimeout(defaultTimer);
    defaultTimer = setTimeout(function () { defaultTimer = 0; rerender(); }, 160);
  }
  /** The picture to show for a pupil anywhere on the platform (never a monster). */
  function pictureFor(id) {
    if (!id) return DEFAULT_PIC;
    try {
      var px = pixarFor(id);
      if (px) return px;
      if (composed[id]) return composed[id];
      if (composedDefault[id]) return composedDefault[id];
      if (state === 'idle') load();
      var hasRealApproved = !!(data.approved[id] && !(IS_LOCAL_DEV && data.approved[id].localDevDefault && !heads[id]));
      if ((state === 'ready' || activeClassReady) && !hasRealApproved && !pendingDefault[id]) {
        pendingDefault[id] = 1;
        var dEq = equippedOf(id), dLook = defaultChoice(id), dKey = 'def:' + id;
        var dSig = picSig(dKey, dLook, dEq);
        picCacheGet(dKey, dSig).then(function (hit) {
          if (pixarFor(id)) return;
          if (hit) { composedDefault[id] = hit; scheduleRerender(); return; }
          var headP = heads[id] ? Promise.resolve(heads[id]) : fetchHead(id).then(function (im) { if (im) heads[id] = im; return im || defaultHeadFor(id); });
          return headP.then(function (h) { return compose(dLook, h, dEq, 'smile', id); })
            .then(function (u) { composedDefault[id] = u; picCachePut(dKey, dSig, u); scheduleRerender(); });
        }).catch(function () { /* keep the placeholder */ });
      }
    } catch (e) { /* safe fallback */ }
    return DEFAULT_PIC;
  }

  /* ---------- Game Maker & 3D Stadium Avatar Bridge ---------- */
  var DEMO_HEAD_ROSTER = [
    'student-3a-209', 'student-3a-206',
    'student-3a-224', 'student-3a-211',
    'demo-boy', 'demo-girl',
    'student-4b-208', 'student-4b-306'
  ];
  var composedDemo = {}, pendingDemo = {};

  function parseHexRgbArr(hex, fb) {
    var s = String(hex || '').trim().replace(/^#/, '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return fb || [56, 189, 248];
    var n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* Color-grade cs-sport-shirt green stripes to any Team Kit color while keeping 100% of Pixar 3D cloth folds & highlights! */
  function gradeProSportJersey(shirtIm, kitRgb, opts) {
    opts = opts || {};
    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    if (!shirtIm) return c;
    g.drawImage(shirtIm, 0, 0, BODY_W, BODY_H);
    var idat = g.getImageData(0, 0, BODY_W, BODY_H), d = idat.data;
    var kr = kitRgb[0], kg = kitRgb[1], kb = kitRgb[2];
    var addSides = opts.sidePanels !== false;
    var tintCrest = opts.goldCrest !== false;

    /* Measure opaque torso bounds per row (y = 210..500) so 3D dark-navy + gold side panels hug the exact Pixar ribcage! */
    var rowMinX = new Int16Array(BODY_H), rowMaxX = new Int16Array(BODY_H);
    for (var ry = 205; ry < 505; ry++) {
      var mn = 512, mx = -1;
      for (var rx = 158; rx <= 354; rx++) {
        if (d[(ry * BODY_W + rx) * 4 + 3] > 80) {
          if (rx < mn) mn = rx;
          if (rx > mx) mx = rx;
        }
      }
      rowMinX[ry] = mn; rowMaxX[ry] = mx;
    }

    for (var y = 0; y < BODY_H; y++) {
      var mnX = rowMinX[y], mxX = rowMaxX[y];
      var hasTorsoSpan = (y >= 212 && y <= 496 && mxX - mnX > 110);
      for (var x = 0; x < BODY_W; x++) {
        var o = (y * BODY_W + x) * 4;
        var a = d[o + 3];
        if (a < 16) continue;
        var r = d[o], gr = d[o + 1], b = d[o + 2];
        var lum = (0.22 * r + 0.66 * gr + 0.12 * b) / 118.0;

        /* 1. Recolor green jersey stripes, collar & cuffs smoothly to Team Color */
        var greenness = Math.max(0, Math.min(1, (gr - Math.max(r, b)) / 40.0));
        if (greenness > 0.01) {
          var nr, ng, nb;
          if (lum <= 1.0) {
            nr = kr * lum; ng = kg * lum; nb = kb * lum;
          } else {
            var hi = Math.min(0.48, (lum - 1.0) * 0.56);
            nr = kr + (255 - kr) * hi; ng = kg + (255 - kg) * hi; nb = kb + (255 - kb) * hi;
          }
          r = r + (nr - r) * greenness;
          gr = gr + (ng - gr) * greenness;
          b = b + (nb - b) * greenness;
        }

        /* 2. Embroidered Gold Club Shield Crest on left chest */
        if (tintCrest && x >= 274 && x <= 325 && y >= 164 && y <= 230) {
          var cxDist = Math.abs(x - 299.5) / 25.0, cyDist = Math.abs(y - 196.0) / 33.0;
          if (cxDist * cxDist + cyDist * cyDist < 1.05) {
            var shieldShade = Math.min(1.18, Math.max(0.45, (0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2]) / 215.0));
            r = Math.min(255, 250 * shieldShade);
            gr = Math.min(255, 204 * shieldShade);
            b = Math.min(255, 42 * shieldShade);
          }
        }

        /* 3. Contrasting 3D Dark-Navy Breathable Side Panels + Twin Gold/White Piping along outer ribcage */
        if (addSides && hasTorsoSpan && x >= mnX && x <= mxX) {
          var dSide = Math.min(x - mnX, mxX - x);
          var clothShade = Math.min(1.15, Math.max(0.38, (0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2]) / 165.0));
          if (dSide < 11) {
            r = 15 * clothShade; gr = 24 * clothShade; b = 44 * clothShade;
          } else if (dSide < 14) {
            r = Math.min(255, 250 * clothShade); gr = Math.min(255, 204 * clothShade); b = Math.min(255, 21 * clothShade);
          } else if (dSide < 16) {
            r = Math.min(255, 246 * clothShade); gr = Math.min(255, 248 * clothShade); b = Math.min(255, 252 * clothShade);
          }
        }

        d[o] = Math.round(r); d[o + 1] = Math.round(gr); d[o + 2] = Math.round(b);
      }
    }
    g.putImageData(idat, 0, 0);
    /* Clear any stray background dust below the jersey hem (y >= 402) in cs-sport-shirt */
    g.clearRect(0, 402, BODY_W, BODY_H - 402);
    return c;
  }

  /* Color-grade av-legs-shorts + av-shoes-football into Dark-Navy Pro Shorts (with 3D side stripes), Skin-Matched Knees, Hooped Socks & Cleats! */
  function gradeProShortsSocksCleats(shortsIm, shoesIm, skinRgb, kitRgb) {
    var c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H;
    var g = c.getContext('2d');
    if (shortsIm) {
      var skinGraded = getGradedLeg(shortsIm, 'av-legs-shorts', skinRgb);
      g.drawImage(skinGraded, 0, 0, BODY_W, BODY_H);
      var idat = g.getImageData(0, 365, BODY_W, 320), d = idat.data;
      var kr = kitRgb[0], kg = kitRgb[1], kb = kitRgb[2];

      for (var py = 0; py < 320; py++) {
        var y = py + 365;
        /* Find outer shorts edge per row for 3D side stripes */
        var mnL = 512, mxR = -1;
        if (y < 516) {
          for (var sx = 140; sx <= 372; sx++) {
            var so = (py * BODY_W + sx) * 4;
            if (d[so + 3] > 60 && !(sx > 236 && sx < 276 && y > 442 && d[so] > 235 && d[so + 1] > 235 && d[so + 2] > 230)) {
              if (sx < mnL) mnL = sx;
              if (sx > mxR) mxR = sx;
            }
          }
        }
        for (var x = 0; x < BODY_W; x++) {
          var o = (py * BODY_W + x) * 4;
          var a = d[o + 3];
          /* Trim studio white cutout AA halo (<78 alpha) so shorts, knees & socks have razor-sharp contours against dark green turf! */
          if (a < 78) { d[o + 3] = 0; continue; }
          var r = d[o], gr = d[o + 1], b = d[o + 2];

          /* Strip any trapped neutral white/grey inner-thigh background pixels in av-legs-shorts */
          if (x > 232 && x < 280 && y > 432 && y < 580 && r > 198 && gr > 198 && b > 192 && (Math.max(r, gr, b) - Math.min(r, gr, b)) < 24) {
            d[o + 3] = 0;
            continue;
          }

          /* Recolor red shorts fabric cleanly all the way to the outer edge (y < 512 is 100% shorts; y = 512..524 blends cuff above knees!) */
          if (y < 524) {
            var redness = (y < 511) ? 1.0 : Math.max(0, Math.min(1, ((r - gr) - (gr - b) * 1.42 - 18.0) / 36.0));
            if (redness > 0.02) {
              var sShade = Math.min(1.20, Math.max(0.32, r / 176.0));
              var nr = 20 * sShade, ng = 31 * sShade, nb = 56 * sShade;
              var dOut = Math.min(Math.abs(x - mnL), Math.abs(mxR - x));
              if (mxR > mnL && dOut < 8) {
                nr = Math.min(255, kr * sShade * 1.05);
                ng = Math.min(255, kg * sShade * 1.05);
                nb = Math.min(255, kb * sShade * 1.05);
              } else if (mxR > mnL && dOut < 11) {
                nr = Math.min(255, 250 * sShade);
                ng = Math.min(255, 204 * sShade);
                nb = Math.min(255, 21 * sShade);
              }
              d[o]     = Math.round(r + (nr - r) * redness);
              d[o + 1] = Math.round(gr + (ng - gr) * redness);
              d[o + 2] = Math.round(b + (nb - b) * redness);
            }
          }

          /* Cylindrical Pixar Hooped Team Football Socks on lower shins (y = 586..675) */
          if (y >= 586) {
            var legCyl = Math.min(1.18, Math.max(0.38, (0.299 * r + 0.587 * gr + 0.114 * b) / 136.0));
            var sockBlend = Math.min(1, (y - 586) / 4.0);
            var sr, sg2, sb2;
            if (y < 596) {
              sr = 246 * legCyl; sg2 = 248 * legCyl; sb2 = 252 * legCyl;
            } else if (y < 604) {
              sr = 250 * legCyl; sg2 = 204 * legCyl; sb2 = 21 * legCyl;
            } else {
              sr = kr * legCyl; sg2 = kg * legCyl; sb2 = kb * legCyl;
            }
            d[o]     = Math.min(255, Math.round(r + (sr - r) * sockBlend));
            d[o + 1] = Math.min(255, Math.round(gr + (sg2 - gr) * sockBlend));
            d[o + 2] = Math.min(255, Math.round(b + (sb2 - b) * sockBlend));
          }
        }
      }
      g.putImageData(idat, 0, 365);
    }

    if (shoesIm) {
      var sc = document.createElement('canvas'); sc.width = BODY_W; sc.height = BODY_H;
      var sg = sc.getContext('2d');
      sg.drawImage(shoesIm, 0, 0, BODY_W, BODY_H);
      var sdat = sg.getImageData(130, 645, 252, 95), sd = sdat.data;
      for (var si = 0; si < sd.length; si += 4) {
        if (sd[si + 3] < 20) continue;
        var r2 = sd[si], g2 = sd[si + 1], b2 = sd[si + 2];
        var grn = Math.max(0, Math.min(1, (g2 - Math.max(r2, b2)) / 36.0));
        if (grn > 0.05) {
          var blum = (0.25 * r2 + 0.65 * g2 + 0.10 * b2) / 165.0;
          sd[si]     = Math.min(255, Math.round(r2 + (kitRgb[0] * blum * 1.15 - r2) * grn));
          sd[si + 1] = Math.min(255, Math.round(g2 + (kitRgb[1] * blum * 1.15 - g2) * grn));
          sd[si + 2] = Math.min(255, Math.round(b2 + (kitRgb[2] * blum * 1.15 - b2) * grn));
        }
      }
      sg.putImageData(sdat, 130, 645);
      g.drawImage(sc, 0, 0);
    }
    return c;
  }

  /* Tint sculpted 5-finger Pixar hands into Pro Neon Goalkeeper Gloves while keeping every finger shadow! */
  function applyPixarKeeperGloves(canvas, skinMask, pose) {
    if (!canvas) return canvas;
    var g = canvas.getContext('2d');
    var idat = g.getImageData(0, 0, BODY_W, BODY_H), d = idat.data;
    var boxes = pose === 'cheer'
      ? [{ x0: 6, x1: 162, y0: 32, y1: 156 }, { x0: 350, x1: 506, y0: 32, y1: 156 }]
      : pose === 'wave'
        ? [{ x0: 352, x1: 506, y0: 32, y1: 156 }, { x0: 50, x1: 170, y0: 355, y1: 485 }]
        : [{ x0: 48, x1: 156, y0: 368, y1: 488 }, { x0: 356, x1: 464, y0: 368, y1: 488 }];

    for (var bi = 0; bi < boxes.length; bi++) {
      var bx = boxes[bi];
      for (var y = bx.y0; y < bx.y1; y++) {
        var strap = (pose === 'stand') ? (y < bx.y0 + 16) : (y > bx.y1 - 16);
        for (var x = bx.x0; x < bx.x1; x++) {
          var o = (y * BODY_W + x) * 4;
          if (d[o + 3] < 40) continue;
          var lum = Math.min(1.20, Math.max(0.42, (0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2]) / 172.0));
          if (strap) {
            d[o] = Math.min(255, Math.round(248 * lum));
            d[o + 1] = Math.min(255, Math.round(250 * lum));
            d[o + 2] = Math.min(255, Math.round(252 * lum));
          } else {
            d[o] = Math.min(255, Math.round(163 * lum));
            d[o + 1] = Math.min(255, Math.round(230 * lum));
            d[o + 2] = Math.min(255, Math.round(53 * lum));
          }
        }
      }
    }
    g.putImageData(idat, 0, 0);
    return canvas;
  }

  /* Build Rear-View Pixar Head Canvas preserving 100% of the pupil's exact ears, curls, spikes & hair palette! */
  function buildPixarHeadBackCanvas(frontHeadCanvas, info) {
    var S = frontHeadCanvas.width;
    var c = document.createElement('canvas'); c.width = S; c.height = S;
    var g = c.getContext('2d');

    /* 1. Mirror front Pixar head so outer hair silhouette, curls, spikes & ears align 100% in 3D space! */
    g.save();
    g.translate(S, 0);
    g.scale(-1, 1);
    g.drawImage(frontHeadCanvas, 0, 0, S, S);
    g.restore();

    /* Sample rich hair tones from upper hair crown of frontHeadCanvas */
    var idat = g.getImageData(0, 0, S, S), d = idat.data;
    var hrSum = 0, hgSum = 0, hbSum = 0, hCnt = 0;
    for (var sy = Math.round(S * 0.16); sy < Math.round(S * 0.36); sy += 2) {
      for (var sx = Math.round(S * 0.30); sx < Math.round(S * 0.70); sx += 2) {
        var so = (sy * S + sx) * 4;
        if (d[so + 3] > 200) {
          hrSum += d[so]; hgSum += d[so + 1]; hbSum += d[so + 2]; hCnt++;
        }
      }
    }
    var hBase = hCnt > 20 ? [hrSum / hCnt, hgSum / hCnt, hbSum / hCnt] : [68, 44, 30];

    /* 2. Soft Pixar-lit 3D Rear Hair Dome covering only the central face oval while keeping real Pixar ears & side curls! */
    var dome = document.createElement('canvas'); dome.width = S; dome.height = S;
    var dg = dome.getContext('2d');
    var cx = S * 0.50, cy = S * 0.55, rx = S * 0.275, ry = S * 0.305;

    var baseGrd = dg.createRadialGradient(cx - S * 0.06, cy - S * 0.16, S * 0.02, cx, cy + S * 0.05, S * 0.34);
    baseGrd.addColorStop(0.00, 'rgb(' + Math.min(255, Math.round(hBase[0] * 1.28 + 14)) + ',' + Math.min(255, Math.round(hBase[1] * 1.26 + 10)) + ',' + Math.min(255, Math.round(hBase[2] * 1.22 + 8)) + ')');
    baseGrd.addColorStop(0.48, 'rgb(' + Math.round(hBase[0]) + ',' + Math.round(hBase[1]) + ',' + Math.round(hBase[2]) + ')');
    baseGrd.addColorStop(1.00, 'rgb(' + Math.round(hBase[0] * 0.56) + ',' + Math.round(hBase[1] * 0.54) + ',' + Math.round(hBase[2] * 0.54) + ')');
    dg.fillStyle = baseGrd;
    dg.fillRect(0, 0, S, S);

    /* Subtle organic Pixar crown sheen & soft curved hair flow (no harsh stripes!) */
    var sheen = dg.createRadialGradient(cx - S * 0.04, cy - S * 0.15, S * 0.01, cx - S * 0.02, cy - S * 0.12, S * 0.16);
    sheen.addColorStop(0.0, 'rgba(255,248,235,0.16)');
    sheen.addColorStop(1.0, 'rgba(255,248,235,0.0)');
    dg.fillStyle = sheen;
    dg.fillRect(0, 0, S, S);

    /* Feather dome strictly to the inner face region AND clip to head silhouette alpha */
    dg.globalCompositeOperation = 'destination-in';
    dg.save();
    dg.translate(cx, cy);
    dg.scale(1.0, ry / rx);
    var fMask = dg.createRadialGradient(0, 0, rx * 0.62, 0, 0, rx * 1.04);
    fMask.addColorStop(0.0, 'rgba(0,0,0,1)');
    fMask.addColorStop(0.76, 'rgba(0,0,0,0.96)');
    fMask.addColorStop(1.0, 'rgba(0,0,0,0)');
    dg.fillStyle = fMask;
    dg.beginPath();
    dg.arc(0, 0, rx * 1.05, 0, Math.PI * 2);
    dg.fill();
    dg.restore();

    /* Clip dome to existing opaque head pixels so zero hair spills outside the chin! */
    var silMask = document.createElement('canvas'); silMask.width = S; silMask.height = S;
    silMask.getContext('2d').drawImage(c, 0, 0);
    dg.globalCompositeOperation = 'destination-in';
    dg.drawImage(silMask, 0, 0);

    g.drawImage(dome, 0, 0);
    return c;
  }

  /* Build Rear-View Pixar Jersey Torso with Seamless Striped Back, Crew Collar & Cloth-Shaded Squad Number! */
  function buildPixarTorsoBackCanvas(frontTorsoCanvas, kitRgb, squadNumber) {
    var W = frontTorsoCanvas.width, H = frontTorsoCanvas.height;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');

    /* 1. Mirror front Pixar torso so left/right arms & side panels match 3D front silhouette 100%! */
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    g.drawImage(frontTorsoCanvas, 0, 0);
    g.restore();

    /* 2. Clone clean vertical jersey stripes from lower back (y=235..305) over the mirrored chest crest (x=184..240, y=148..218) */
    g.save();
    g.beginPath();
    g.rect(182, 145, 62, 76);
    g.clip();
    g.drawImage(c, 182, 232, 62, 76, 182, 145, 62, 76);
    g.restore();

    /* 3. High Crew-Neck Back Collar covering front V-neck skin triangle */
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgb(' + kitRgb[0] + ',' + kitRgb[1] + ',' + kitRgb[2] + ')';
    g.beginPath();
    g.ellipse(W * 0.5, 86, 56, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#f8fafc';
    g.lineWidth = 4;
    g.stroke();

    /* 4. Crisp Dark-Navy Back Number Plate Glow + "ACADEMY" + Outlined Pro Squad Number */
    var numStr = String(squadNumber || '10');
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    g.font = '900 20px Fredoka, Nunito, system-ui, sans-serif';
    g.lineWidth = 5;
    g.strokeStyle = '#0f172a';
    g.strokeText('ACADEMY', W * 0.5, 146);
    g.fillStyle = '#ffffff';
    g.fillText('ACADEMY', W * 0.5, 146);

    g.font = '900 94px Fredoka, Nunito, system-ui, sans-serif';
    g.lineWidth = 11;
    g.lineJoin = 'round';
    g.strokeStyle = '#0f172a';
    g.strokeText(numStr, W * 0.5, 224);
    g.lineWidth = 4;
    g.strokeStyle = '#facc15';
    g.strokeText(numStr, W * 0.5, 224);
    g.fillStyle = '#ffffff';
    g.fillText(numStr, W * 0.5, 224);
    g.restore();

    return c;
  }

  /**
   * Compose genuine Pixar 3D Avatar Rig parts (Head Smile/Laugh/Wink/Back, Torso Stand/Wave/Cheer/Back, Left/Right Articulated Legs)
   * directly from the pupil's real PupilAvatars head + Pixar body & pro team football kit assets!
   */
  function composePitchRigParts(idOrKey, opts) {
    opts = opts || {};
    var key = String(idOrKey || 'student-3a-209');
    var isDemo = (key === 'demo-boy' || key === 'demo-girl');
    var kitRgb = parseHexRgbArr(opts.kitColor || '#f97316', [249, 115, 22]);
    var squadNum = String(opts.number || '10');
    var isKeeper = !!opts.isKeeper;

    return Promise.all([
      fetchWear(),
      resolveHeadImage(key, 'smile'),
      resolveHeadImage(key, 'laugh'),
      resolveHeadImage(key, 'wink'),
      loadImg(BASE + 'body_light.webp' + ASSET_V),
      loadImg(BASE + 'skin_mask.webp' + ASSET_V),
      loadWithFallback(BASE + 'body_wave.webp' + ASSET_V, BASE + 'body_light.webp' + ASSET_V),
      loadWithFallback(BASE + 'skin_wave.webp' + ASSET_V, BASE + 'skin_mask.webp' + ASSET_V),
      loadWithFallback(BASE + 'body_cheer.webp' + ASSET_V, BASE + 'body_light.webp' + ASSET_V),
      loadWithFallback(BASE + 'skin_cheer.webp' + ASSET_V, BASE + 'skin_mask.webp' + ASSET_V),
      loadImg(BASE + 'wear/cs-sport-shirt.webp' + ASSET_V),
      loadWithFallback(BASE + 'wear/cs-sport-shirt__wave.webp' + ASSET_V, BASE + 'wear/cs-sport-shirt.webp' + ASSET_V),
      loadWithFallback(BASE + 'wear/cs-sport-shirt__cheer.webp' + ASSET_V, BASE + 'wear/cs-sport-shirt.webp' + ASSET_V),
      loadImg(BASE + 'wear/av-legs-shorts.webp' + ASSET_V),
      loadImg(BASE + 'wear/av-shoes-football.webp' + ASSET_V)
    ]).then(function (res) {
      var smileIm = res[1], laughIm = res[2] || smileIm, winkIm = res[3] || smileIm;
      var bodyStand = res[4], maskStand = res[5];
      var bodyWave = res[6], maskWave = res[7];
      var bodyCheer = res[8], maskCheer = res[9];
      var shirtStand = res[10], shirtWave = res[11], shirtCheer = res[12];
      var shortsIm = res[13], shoesIm = res[14];

      var ch = isDemo
        ? { skin: 'auto', gender: key === 'demo-girl' ? 'girl' : 'boy', wear: {} }
        : lookOf(key);
      var eff = isDemo ? {} : effectiveWear(ch, equippedOf(key), key, smileIm);
      var L = wearLayers(eff);
      /* Keep pupil's real glasses/hats on the pitch while outfitting body in matching Pro Team Kit! */
      var headWearIds = L.head || [];

      return Promise.all(headWearIds.map(function (hid) {
        return loadImg(BASE + 'wear/' + hid + '.webp' + ASSET_V).catch(function () { return null; });
      })).then(function (headWearIms) {
        var info = analyzeHead(smileIm);
        var tone = TONES.some(function (t) { return t.id === ch.skin; }) ? ch.skin : 'auto';
        var targetRgb = TONE_PRESET_RGB[tone] || info.skinRgb || [215, 152, 114];
        var isGirl = (isDemo ? (key === 'demo-girl') : (genderOf(key, ch, smileIm) === 'girl'));

        var hScale = (info.headScale || 1) * headFix(key);
        var chinNorm = info.chinNorm || CHIN;
        var hSize = Math.round(HEAD * hScale);

        function renderHeadFrame(hImg) {
          var S = 400;
          var hc = document.createElement('canvas'); hc.width = S; hc.height = S;
          var hg = hc.getContext('2d');
          var prep = prepareHead(hImg, headWearIds);
          var drawX = Math.round((S - hSize) * 0.5);
          var drawY = Math.round((S - hSize) * 0.5);
          if (prep.img) hg.drawImage(prep.img, drawX, drawY, hSize, hSize);
          headWearIms.forEach(function (wim) {
            if (wim) hg.drawImage(wim, drawX, drawY, hSize, hSize);
          });
          return hc;
        }

        var headSmileCv = renderHeadFrame(smileIm);
        var headLaughCv = renderHeadFrame(laughIm);
        var headWinkCv  = renderHeadFrame(winkIm);
        var headBackCv  = buildPixarHeadBackCanvas(headSmileCv, info);

        /* Pre-grade Pro Shorts + Skin Knees + Hooped Socks + Studded Cleats in 512x768 body frame */
        var fullLower512 = gradeProShortsSocksCleats(shortsIm, shoesIm, targetRgb, kitRgb);

        /* Shape fullLower512 through drawShapedBody so boy/girl proportions match PupilAvatars 100%! */
        var shapedLower = document.createElement('canvas'); shapedLower.width = BODY_W; shapedLower.height = BODY_DRAW_H;
        drawShapedBody(shapedLower.getContext('2d'), fullLower512, 0, isGirl, 'stand');

        /* Helper: Compose Upper Body + Pixar 5-Finger Arms + Shorts Waistband Pelvis (yd = 0..468 in 512x716 draw space) */
        var TORSO_H = 468; /* Covers raised cheer hands (yd=28), neck (yd=87), shorts waistband (yd=410) & hanging stand hands (yd=448)! */
        var HIP_YD = 400;  /* True anatomical hip socket right at pelvis waistband so entire shorts thigh swings with each leg! */
        function buildTorsoPose(poseName, bLight, sMask, sShirt) {
          var gBody = getGradedBody(bLight, sMask, targetRgb, poseName);
          var bodyOnly = document.createElement('canvas'); bodyOnly.width = BODY_W; bodyOnly.height = BODY_H;
          var bog = bodyOnly.getContext('2d');
          bog.drawImage(gBody, 0, 0, BODY_W, BODY_H);
          /* Keep ONLY pure bare Pixar skin (neck, elbows, forearms & 5-finger hands) from gBody — zero grey T-shirt or blue jeans! */
          if (sMask) {
            var mc = document.createElement('canvas'); mc.width = BODY_W; mc.height = BODY_H;
            var mg = mc.getContext('2d');
            mg.drawImage(sMask, 0, 0, BODY_W, BODY_H);
            var bDat = bog.getImageData(0, 0, BODY_W, BODY_H), bp = bDat.data;
            var mDat = mg.getImageData(0, 0, BODY_W, BODY_H).data;
            for (var mi = 0, mn = BODY_W * BODY_H * 4; mi < mn; mi += 4) {
              var mVal = mDat[mi]; /* white = bare skin, black = shirt/jeans; trim outer 1.5px white AA rim */
              if (mVal < 72) {
                bp[mi + 3] = 0;
              } else if (mVal < 190) {
                bp[mi + 3] = Math.round(bp[mi + 3] * ((mVal - 72) / 118.0));
              }
            }
            bog.putImageData(bDat, 0, 0);
          } else {
            bog.clearRect(138, 380, 236, 388);
          }

          var rawComp = document.createElement('canvas'); rawComp.width = BODY_W; rawComp.height = BODY_H;
          var rcg = rawComp.getContext('2d');
          /* Draw crisp opaque shorts pelvis waistband (y = 366..430 -> yd = 341..401) so zero semi-transparent depth seam occurs in WebGL! */
          rcg.drawImage(fullLower512, 0, 366, BODY_W, 64, 0, 366, BODY_W, 64);

          rcg.drawImage(bodyOnly, 0, 0);
          var gradedJersey = gradeProSportJersey(getGradedTop(sShirt, 'cs-sport-shirt', targetRgb, poseName), kitRgb, { sidePanels: true, goldCrest: false });
          rcg.drawImage(gradedJersey, 0, 0, BODY_W, BODY_H);
          if (isKeeper) applyPixarKeeperGloves(rawComp, sMask, poseName);

          var out = document.createElement('canvas'); out.width = BODY_W; out.height = TORSO_H;
          var og = out.getContext('2d');
          var shapedTmp = document.createElement('canvas'); shapedTmp.width = BODY_W; shapedTmp.height = BODY_DRAW_H;
          drawShapedBody(shapedTmp.getContext('2d'), rawComp, 0, isGirl, poseName);
          og.drawImage(shapedTmp, 0, 0, BODY_W, TORSO_H, 0, 0, BODY_W, TORSO_H);
          return out;
        }

        var torsoStandCv = buildTorsoPose('stand', bodyStand, maskStand, shirtStand);
        var torsoWaveCv  = buildTorsoPose('wave',  bodyWave,  maskWave,  shirtWave);
        var torsoCheerCv = buildTorsoPose('cheer', bodyCheer, maskCheer, shirtCheer);
        var torsoBackStandCv = buildPixarTorsoBackCanvas(torsoStandCv, kitRgb, squadNum);
        var torsoBackWaveCv  = buildPixarTorsoBackCanvas(torsoWaveCv,  kitRgb, squadNum);
        var torsoBackCheerCv = buildPixarTorsoBackCanvas(torsoCheerCv, kitRgb, squadNum);

        /* Extract Left & Right Full Articulated Pixar Legs (Shorts Thigh + Knee + Hooped Sock + Cleat: yd = 384..692 -> 176 x 308) */
        var LEG_W = 176, LEG_H = 308, LEG_TOP_YD = 384;
        function extractLeg(isLeft) {
          var lc = document.createElement('canvas'); lc.width = LEG_W; lc.height = LEG_H;
          var lg = lc.getContext('2d');
          var srcX = isLeft ? 116 : 220; /* Left center ~204 -> x=88 in 176; Right center ~308 -> x=88 in 176! */
          lg.save();
          lg.beginPath();
          if (isLeft) lg.rect(0, 0, 256 - srcX, LEG_H);
          else lg.rect(256 - srcX, 0, LEG_W - (256 - srcX), LEG_H);
          lg.clip();
          lg.drawImage(shapedLower, srcX, LEG_TOP_YD, LEG_W, LEG_H, 0, 0, LEG_W, LEG_H);
          lg.restore();

          /* Crisp opaque rounded hip-ball dome at top of leg so ±55° 3D rotation has zero WebGL depth-buffer seam! */
          lg.globalCompositeOperation = 'destination-in';
          lg.fillStyle = '#000000';
          lg.beginPath();
          lg.arc(88, 38, 52, Math.PI, 0, false);
          lg.lineTo(LEG_W, 38);
          lg.lineTo(LEG_W, LEG_H);
          lg.lineTo(0, LEG_H);
          lg.lineTo(0, 38);
          lg.closePath();
          lg.fill();
          return lc;
        }

        function buildLegBack(frontLegCv) {
          var bc2 = document.createElement('canvas'); bc2.width = LEG_W; bc2.height = LEG_H;
          var bg2 = bc2.getContext('2d');
          bg2.translate(LEG_W, 0);
          bg2.scale(-1, 1);
          bg2.drawImage(frontLegCv, 0, 0);
          return bc2;
        }

        var legLeftCv  = extractLeg(true);
        var legRightCv = extractLeg(false);
        var legLeftBackCv  = buildLegBack(legLeftCv);
        var legRightBackCv = buildLegBack(legRightCv);

        /* Chin landing in 400x400 head canvas is at y = (400 - hSize)/2 + chinNorm * hSize */
        var chinYInHead = (400 - hSize) * 0.5 + chinNorm * hSize;

        return {
          id: key,
          skinRgb: targetRgb,
          kitRgb: kitRgb,
          isGirl: isGirl,
          headSmile: headSmileCv,
          headLaugh: headLaughCv,
          headWink: headWinkCv,
          headBack: headBackCv,
          headCanvasSize: 400,
          chinYInHead: chinYInHead,
          torsoStand: torsoStandCv,
          torsoWave: torsoWaveCv,
          torsoCheer: torsoCheerCv,
          torsoBack: torsoBackStandCv,
          torsoBackStand: torsoBackStandCv,
          torsoBackWave: torsoBackWaveCv,
          torsoBackCheer: torsoBackCheerCv,
          torsoW: BODY_W,
          torsoH: TORSO_H,
          neckYd: NECK_DRAW_Y,
          hipYd: HIP_YD,
          legLeft: legLeftCv,
          legRight: legRightCv,
          legLeftBack: legLeftBackCv,
          legRightBack: legRightBackCv,
          legW: LEG_W,
          legH: LEG_H,
          legHipOffsetY: HIP_YD - LEG_TOP_YD, /* 16px down from top of 176x308 leg canvas */
          soleYd: Math.round(730 * BODY_VSCALE)
        };
      });
    });
  }

  function resolveHeadImage(idOrKey, emotionKind) {
    if (state === 'idle') load();
    var key = String(idOrKey || 'demo-boy');
    if (key === 'demo-boy') {
      return loadImg(BASE + 'head_demo.webp' + ASSET_V).catch(function () { return null; });
    }
    if (key === 'demo-girl') {
      return loadImg(BASE + 'head_demo_girl.webp' + ASSET_V).catch(function () {
        return loadImg(BASE + 'head_demo.webp' + ASSET_V).catch(function () { return null; });
      });
    }
    var baseP = heads[key]
      ? Promise.resolve(heads[key])
      : fetchHead(key).then(function (im) {
          if (im) { heads[key] = im; return im; }
          return defaultHeadFor(key);
        });
    if (emotionKind === 'laugh' || emotionKind === 'wink') {
      return fetchEmotionHead(key, emotionKind).then(function (emIm) {
        return emIm || baseP;
      }).catch(function () { return baseP; });
    }
    return baseP;
  }

  function headAssetFor(idOrKey, emotionKind) {
    var key = String(idOrKey || 'demo-boy');
    var isDemo = (key === 'demo-boy' || key === 'demo-girl');
    return resolveHeadImage(key, emotionKind).then(function (im) {
      var info = analyzeHead(im);
      var ch = isDemo
        ? { skin: 'auto', gender: key === 'demo-girl' ? 'girl' : 'boy', wear: {} }
        : lookOf(key);
      var eff = isDemo ? {} : effectiveWear(ch, equippedOf(key), key, im);
      var gen = isDemo ? (key === 'demo-girl' ? 'girl' : 'boy') : genderOf(key, ch, im);
      return { id: key, img: im, info: info, wear: eff, gender: gen, tee: ch.tee || '' };
    });
  }

  function demoPictureFor(index, teamHex, theme) {
    var idx = Math.abs(Number(index) || 0) % DEMO_HEAD_ROSTER.length;
    var hKey = DEMO_HEAD_ROSTER[idx];
    var th = theme === 'halloween' ? 'hal' : 'cls';
    var cKey = hKey + ':' + String(teamHex || '') + ':' + th;
    if (composedDemo[cKey]) return composedDemo[cKey];
    if (state === 'idle') load();
    if (!pendingDemo[cKey]) {
      pendingDemo[cKey] = 1;
      var kitHex = teamHex || TEES[idx % TEES.length];
      composePitchRigParts(hKey, { kitColor: kitHex, number: String(10 + (idx % 4)), isKeeper: false }).then(function (rig) {
        var W = BODY_W, H = BODY_DRAW_H + PAD + PAD_BOTTOM;
        var outC = document.createElement('canvas'); outC.width = Math.round(W * OUT_SCALE); outC.height = Math.round(H * OUT_SCALE);
        var ctx = outC.getContext('2d'); ctx.scale(OUT_SCALE, OUT_SCALE);

        var charC = document.createElement('canvas'); charC.width = W; charC.height = H;
        var cc = charC.getContext('2d');
        var legTopY = PAD + (rig.hipYd - rig.legHipOffsetY);
        cc.drawImage(rig.legLeft, 116, legTopY);
        cc.drawImage(rig.legRight, 220, legTopY);
        cc.drawImage(idx % 2 === 1 ? rig.torsoWave : rig.torsoStand, 0, PAD);
        var hx = Math.round(W * 0.5 - rig.headCanvasSize * 0.5);
        var hy = Math.round(PAD + rig.neckYd - rig.chinYInHead);
        cc.drawImage(rig.headSmile, hx, hy);

        drawArcadePedestal(ctx, W * 0.5, PAD + Math.round(744 * BODY_VSCALE), {
          hex: kitHex,
          glow: 'rgba(' + rig.kitRgb[0] + ',' + rig.kitRgb[1] + ',' + rig.kitRgb[2] + ',0.42)',
          soft: 'rgba(' + rig.kitRgb[0] + ',' + rig.kitRgb[1] + ',' + rig.kitRgb[2] + ',0.15)'
        });

        var sil = document.createElement('canvas'); sil.width = W; sil.height = H;
        var sg = sil.getContext('2d'); sg.drawImage(charC, 0, 0);
        var silData = sg.getImageData(0, 0, W, H), spx = silData.data;
        for (var si2 = 0, sn2 = W * H; si2 < sn2; si2++) {
          var sa2 = spx[si2 * 4 + 3];
          spx[si2 * 4] = 255; spx[si2 * 4 + 1] = 255; spx[si2 * 4 + 2] = 255;
          spx[si2 * 4 + 3] = sa2 > 48 ? 255 : 0;
        }
        sg.putImageData(silData, 0, 0);
        for (var aIdx = 0; aIdx < 16; aIdx++) {
          var ang = (aIdx / 16) * Math.PI * 2;
          ctx.drawImage(sil, Math.cos(ang) * 5.0, Math.sin(ang) * 5.0);
        }
        ctx.drawImage(charC, 0, 0);
        var dataUrl = outC.toDataURL('image/png');
        if (dataUrl) { composedDemo[cKey] = dataUrl; scheduleRerender(); }
      }).catch(function () { /* keep fallback */ });
    }
    return hKey === 'demo-girl' ? (BASE + 'head_demo_girl.webp' + ASSET_V) : DEFAULT_PIC;
  }
  /* ---------- for the shop & unified studio: item facts, try-on, style and wearing ---------- */
  function allStoreItemIds(studentId) {
    var ids = [];
    pickerCategories(studentId || null).forEach(function (c) {
      if (!ACTIVE_SHOP_SLOTS[c.key]) return; // Retire legacy 2D paper-doll categories from Shop & Closet
      (c.items || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    });
    return ids;
  }
  /** Hats, clothes, glasses and wings: not sold one by one now, but pupils who own them can always wear them. */
  function wearableIds(studentId) {
    var ids = [];
    pickerCategories(studentId || null).forEach(function (c) {
      if (ACTIVE_SHOP_SLOTS[c.key] || c.key === 'skin') return;
      (c.items || []).forEach(function (id) { if (id && id !== 'none' && ids.indexOf(id) < 0) ids.push(id); });
    });
    return ids;
  }
  function slotOf(id) {
    if (PIXAR_SKIN_BY_ID[id]) return 'skin';
    return petById(id) ? 'pet' : (SLOT_BY_ITEM[id] || '');
  }
  function rarityOf(id) {
    if (PIXAR_SKIN_BY_ID[id]) return PIXAR_SKIN_BY_ID[id].rarity || 'rare';
    if (EXPLICIT_RARITY[id]) return EXPLICIT_RARITY[id];
    if (String(id).indexOf('cs-my-') === 0) return 'mythic';
    var st = store(), ids = [id].concat(AVATAR_TO_MONSTER_EQUIV[id] || []);
    var p = petById(id); if (p && p.rarity) return p.rarity;
    try {
      var items = st && st.getMonsterItems ? (st.getMonsterItems() || []) : [];
      for (var i = 0; i < items.length; i++) if (ids.indexOf(items[i].id) >= 0 && items[i].rarity) return items[i].rarity;
    } catch (e) { /* use the rule below */ }
    if (String(id).indexOf('cs-') === 0) return 'epic';
    var sl = slotOf(id);
    if (sl === 'legs' || sl === 'shoes' || sl === 'glasses' || sl === 'wig') return 'common';
    return 'rare';
  }
  function setForItem(id) { return SET_BY_ITEM[id] || null; }
  function itemInfo(id) {
    var sl = slotOf(id); if (!sl) return null;
    if (sl === 'skin') {
      var sk = PIXAR_SKIN_BY_ID[id];
      return {
        id: id,
        name: sk.name,
        slot: 'skin',
        rarity: sk.rarity || 'rare',
        price: sk.price,
        reqLevel: sk.reqLevel || 1,
        theme: sk.theme || '',
        badge: sk.badge || 'Pixar Skin',
        bg: sk.bg || '',
        pic: skinUrl(id),
        free: false,
        isNew: true,
        setId: ''
      };
    }
    var pic = sl === 'pet' ? withVer(petImageUrl(id, 'stand')) : sl === 'aura' ? auraUrl(id) : (BASE + 'wear/' + id + '.webp' + ASSET_V);
    var nm = '';
    if (sl === 'aura' && !ITEM_NAMES[id]) { try { var mi = (store() && store().getMonsterItems ? store().getMonsterItems() : []).filter(function (x) { return x.id === id; })[0]; nm = mi && mi.name; } catch (e) { nm = ''; } }
    var set = SET_BY_ITEM[id] || null;
    return { id: id, name: nm || prettyName(id), slot: sl, rarity: rarityOf(id), pic: pic, free: !!FREE_STARTER_ITEMS[id], isNew: !!NEW_ITEM_IDS[id], setId: set ? set.id : '' };
  }
  function lookOf(id) {
    var base = data.approved[id] || data.pending[id] || defaultChoice(id);
    var c = JSON.parse(JSON.stringify(base)); if (!c.wear) c.wear = {};
    return c;
  }
  function styleOf(id) {
    var c = lookOf(id);
    var eff = effectiveWear(c, id ? equippedOf(id) : {}, id, heads[id]);
    var rawSt = c.stance || '';
    var curSt = (rawSt === 'wave' || rawSt === 'cheer') ? rawSt : ((rawSt === 'stand' || rawSt === 'natural' || rawSt === 'hip') ? 'stand' : (id ? resolveDrawnPose(c, id, 'smile', wearLayers(eff)) : 'stand'));
    return {
      skin: c.manualSkin ? (c.skin || 'auto') : 'auto',
      manualSkin: !!c.manualSkin,
      tee: c.tee || TEES[6],
      stance: curSt,
      rawStance: rawSt,
      gender: genderOf(id, c, heads[id]),
      rawGender: c.gender || ''
    };
  }
  function commitLook(id, c, at) {
    if (!id) return Promise.resolve(false);
    c.at = at || nowIso();
    delete c.localDevDefault;
    data.approved[id] = c;
    if (data.pending[id]) { delete data.pending[id]; markRemoved('pending', id); }
    delete composedDefault[id];
    // the old face is only needed when there is no finished picture
    var headP = ensurePicture(id).then(function () {
      return (heads[id] || pixarFor(id)) ? heads[id] : fetchHead(id).then(function (im) { if (im) heads[id] = im; return im; });
    });
    return headP.then(function () { return recompose(id); }).then(function () {
      updateBoardAvatarDom(id);
      rerender();
      return save().catch(function () { return null; });
    }).then(function () { scheduleTodoSync(5000); return true; });
  }
  function setStyle(id, patch) {
    if (!id || !patch) return Promise.resolve(false);
    var c = lookOf(id);
    if (patch.skin !== undefined) {
      c.skin = patch.skin || 'auto';
      c.manualSkin = (c.skin !== 'auto');
    }
    if (patch.tee !== undefined) {
      c.tee = patch.tee;
      c.manualTee = true;
    }
    if (patch.stance !== undefined) c.stance = patch.stance || 'stand';
    if (patch.gender !== undefined) c.gender = (patch.gender === 'girl' || patch.gender === 'boy') ? patch.gender : '';
    return commitLook(id, c);
  }
  function previewLook(id, opts) {
    opts = opts || {};
    var isDemoId = (id === 'demo-boy' || id === 'demo-girl');
    var demoHead = opts.demoHead || (isDemoId ? (id === 'demo-girl' ? 'girl' : 'boy') : '');
    var c = isDemoId ? { skin: 'auto', tee: demoHead === 'girl' ? '#ec4899' : '#14b8a6', stance: 'stand', gender: demoHead, wear: {} } : lookOf(id);
    if (opts.stance) c.stance = opts.stance;
    if (opts.gender) c.gender = opts.gender;
    if (opts.tee) c.tee = opts.tee;
    if (opts.wear) c.wear = Object.assign({}, opts.wear);
    if (opts.itemId) {
      var sl = slotOf(opts.itemId);
      if (sl) c.wear[sl] = opts.itemId;
    }
    if (opts.clearSlot) {
      c.wear[opts.clearSlot] = 'none';
    }
    var headP = demoHead
      ? loadImg(BASE + (demoHead === 'girl' ? 'head_demo_girl.webp' : 'head_demo.webp') + ASSET_V)
      : (heads[id] ? Promise.resolve(heads[id]) : fetchHead(id).then(function (im) { if (im) heads[id] = im; return im || defaultHeadFor(id); }));
    return fetchWear().then(function () { return headP; }).then(function (h) {
      return composeForPose(demoHead ? null : id, c, h, demoHead ? {} : equippedOf(id), opts.emotion || 'smile');
    });
  }
  /** Render the pupil wearing ALL pieces of one of the AVATAR_SETS (nothing saved). Resolves to a data URL. */
  function previewSet(studentId, setId, opts) {
    opts = opts || {};
    var set = null;
    for (var i = 0; i < AVATAR_SETS.length; i++) {
      if (AVATAR_SETS[i].id === setId) { set = AVATAR_SETS[i]; break; }
    }
    if (!set) return previewLook(studentId, opts);
    var wear = {
      clothing: 'none', legs: 'none', shoes: 'none', hat: 'none', wig: 'none',
      glasses: 'none', backpack: 'none', neck: 'none', aura: 'none', accessory: 'none', pet: 'none'
    };
    var items = (set.items || []).slice();
    if (opts.variant === 'starlight') items.reverse();
    for (var j = 0; j < items.length; j++) {
      var itId = items[j];
      var sl = slotOf(itId);
      if (sl && wear[sl] === 'none') wear[sl] = itId;
    }
    var mergedOpts = Object.assign({ stance: 'stand' }, opts, { wear: wear });
    return previewLook(studentId, mergedOpts);
  }
  /** The pupil wearing one more item (nothing saved). Resolves to a picture address. */
  function previewWith(id, itemId) {
    return previewLook(id, { itemId: itemId, emotion: 'smile' });
  }
  /** Put an owned item on (or take a slot off) and save it to the board. */
  function wearItem(id, itemId, slot) {
    var c = lookOf(id), sl = slot || slotOf(itemId); if (!sl) return Promise.resolve(false);
    if (customPortraits[id] && c.customWear === undefined) c.customWear = wearSig(id);   // what the dressed portrait shows
    delete c.useBasePixar;
    var prevId = c.wear && c.wear[sl];
    if (prevId && prevId !== 'none' && !FREE_STARTER_ITEMS[prevId] && !(root.ClubLines && root.ClubLines.had(id, prevId))) {
      try {
        var csE = root.ClassroomStore && root.ClassroomStore.cosmetics && root.ClassroomStore.cosmetics.entry ? root.ClassroomStore.cosmetics.entry(id) : null;
        if (csE) { if (!Array.isArray(csE.avatar)) csE.avatar = []; if (csE.avatar.indexOf(prevId) < 0) csE.avatar.push(prevId); }
      } catch (ePrev) {}
    }
    var monEq = avatarEquipFromMonster(equippedOf(id));
    var isGirl = genderOf(id, c, heads[id]) === 'girl';
    if (itemId && itemId !== 'none') {
      c.wear[sl] = itemId;
    } else {
      if (monEq[sl] || (sl === 'legs' && isGirl)) c.wear[sl] = 'none';
      else delete c.wear[sl];
    }
    return commitLook(id, c);
  }
  /** Clothes chosen at home in the clubhouse. Used only when they are newer than the look here; keeps the child's own time. */
  function isNewer(id, at) { var t = new Date(at), old = data.approved[id]; return !!id && !isNaN(t) && !(old && old.at && new Date(old.at) >= t); }
  function adoptLook(id, look, at) {
    var t = new Date(at);
    if (!look || !isNewer(id, at)) return Promise.resolve(false);
    var c = lookOf(id), monEq = avatarEquipFromMonster(equippedOf(id)), w = look.wear || {};
    if (customPortraits[id] && c.customWear === undefined) c.customWear = wearSig(id);
    delete c.useBasePixar;
    CATALOG.forEach(function (cat) {
      var k = cat.key, v = w[k], was = c.wear[k];
      // a thing the pupil only had because it was on: keep it in the closet before it comes off
      if (was && was !== 'none' && was !== v && !FREE_STARTER_ITEMS[was] && !root.ClubLines.had(id, was) && studentOwnsItem(id, was) && root.ClassroomStore && root.ClassroomStore.avatar.keep) root.ClassroomStore.avatar.keep(id, was);
      if (v && studentOwnsItem(id, v)) c.wear[k] = v;
      else if (monEq[k]) c.wear[k] = 'none';
      else delete c.wear[k];
    });
    if (look.tee) { c.tee = look.tee; c.manualTee = true; }
    if (look.stance) c.stance = look.stance;
    return commitLook(id, c, t.toISOString());
  }
  function surpriseMe(id) {
    if (!id) return Promise.resolve(false);
    var c = lookOf(id);
    var monEq = avatarEquipFromMonster(equippedOf(id));
    var w = {};
    Object.keys(monEq).forEach(function (k) { if (k !== 'pet') w[k] = 'none'; });
    var savedTab = ui.tab; ui.tab = 'make';
    try {
      ['skin', 'aura', 'pet'].forEach(function (k) {
        var cat = pickerCategories(id).filter(function (x) { return x.key === k; })[0];
        if (!cat || !cat.items.length) return;
        var allowed = cat.items.filter(function (itId) { return !itemLockInfo(id, itId).locked; });
        if (allowed.length && (k === 'skin' || Math.random() < 0.65)) {
          w[k] = allowed[Math.floor(Math.random() * allowed.length)];
        }
      });
    } finally { ui.tab = savedTab; }
    c.wear = w;
    c.tee = TEES[Math.floor(Math.random() * TEES.length)];
    return commitLook(id, c);
  }
  function resetLook(id) {
    if (!id) return Promise.resolve(false);
    var c = lookOf(id);
    var monEq = avatarEquipFromMonster(equippedOf(id));
    var noneMap = {};
    Object.keys(monEq).forEach(function (k) { noneMap[k] = 'none'; });
    c.wear = noneMap;
    c.stance = 'stand';
    return commitLook(id, c);
  }
  function wearingOf(id) {
    if (!id) return {};
    var c = ownedLook(id, lookOf(id));
    return effectiveWear(c, equippedOf(id), id, heads[id]);
  }
  function has(id) { return !!composed[id]; }

  // ---------- builder (pupils in class) + wardrobe (all 124 items) + teacher review ----------
  var CSS = '.pa-ov{position:fixed;inset:0;z-index:10050;background:rgba(43,29,64,.52);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;font-family:Nunito,Fredoka,system-ui,sans-serif;color:#2b1d40}' +
    '.pa-box{width:min(1180px,96vw);max-height:94vh;overflow:auto;background:linear-gradient(180deg,#fffdf8,#fff6e5);border:5px solid #4f9dff;border-radius:30px;padding:22px 26px;box-shadow:0 24px 60px rgba(43,29,64,.35);position:relative;color:#2b1d40}' +
    '.pa-box h2{margin:0 0 4px;font-size:1.8rem;font-weight:900;color:#2b1d40}.pa-box p.s{margin:0 0 16px;color:#5a4a73;font-weight:700}' +
    '.pa-x{position:absolute;right:16px;top:14px;border:2px solid #f7c5d8;border-bottom:5px solid #c93d7d;background:#ff5fa2;color:#fff;font-size:1.3rem;font-weight:900;width:46px;height:46px;border-radius:50%;cursor:pointer}' +
    '.pa-names{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
    '.pa-names button{min-height:64px;border:3px solid #cfe6ff;border-radius:18px;background:#ffffff;color:#2b1d40;font:800 1.2rem Nunito,Fredoka,system-ui,sans-serif;cursor:pointer;position:relative;border-bottom:5px solid #96c8ff;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.pa-names button:active{transform:translateY(4px);border-bottom-width:1px}' +
    '.pa-names button.done{background:#e7fbf2;border-color:#8ee4c2;border-bottom-color:#2fc58a}.pa-names button.wait{background:#fff4d4;border-color:#ffd77a;border-bottom-color:#ffb320}' +
    '.pa-names button small{display:block;font-size:.75rem;color:#5a4a73;font-weight:700}' +
    '.pa-make{display:grid;grid-template-columns:minmax(240px,340px) 1fr;gap:24px;align-items:start}@media(max-width:760px){.pa-make{grid-template-columns:1fr}}' +
    '.pa-prev{background:radial-gradient(circle at 50% 35%,#ffffff 0%,#d7f0ff 70%,#bfe3ff 100%);border:4px solid #78c4ff;border-radius:26px;padding:12px;text-align:center;position:sticky;top:8px}.pa-prev img{width:100%;max-height:52vh;object-fit:contain}' +
    '.pa-poses{display:flex;gap:6px;justify-content:center;margin-top:8px;flex-wrap:wrap}.pa-poses button{border:2px solid #ead9bf;border-bottom:4px solid #d5bc96;border-radius:99px;padding:6px 12px;font:800 .88rem Nunito,Fredoka,system-ui,sans-serif;background:#ffffff;color:#2b1d40;cursor:pointer;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.pa-poses button.on{background:#ffb320;color:#2b1d40;border-color:#ffe09c;border-bottom-color:#c98200}.pa-poses button:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.pa-step{margin-bottom:16px}.pa-step b{display:block;font-size:1.1rem;font-weight:900;margin-bottom:8px;color:#2b1d40}' +
    '.pa-tones{display:flex;gap:12px;flex-wrap:wrap}.pa-tones button{width:64px;height:64px;border-radius:50%;border:4px solid #ffffff;cursor:pointer;box-shadow:0 4px 12px rgba(43,29,64,.22)}' +
    '.pa-tones button.on,.pa-tees button.on{border-color:#ffb320;box-shadow:0 0 0 3px #ffb320;transform:scale(1.08)}' +
    '.pa-tees{display:flex;gap:10px;flex-wrap:wrap}.pa-tees button{width:50px;height:50px;border-radius:14px;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(43,29,64,.18);cursor:pointer}' +
    '.pa-go{border:0;border-radius:18px;padding:13px 22px;font:900 1.1rem Nunito,Fredoka,system-ui,sans-serif;cursor:pointer;background:#2fc58a;color:#fff;border-bottom:5px solid #1b9466;margin-right:8px;margin-top:6px;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.pa-go:active{transform:translateY(4px);border-bottom-width:1px}' +
    '.pa-go.b{background:#ffffff;color:#2b1d40;border:2px solid #ead9bf;border-bottom:5px solid #d5bc96}.pa-go.r{background:#ff5fa2;border-bottom-color:#c93d7d}.pa-go.gold{background:#ffb320;color:#2b1d40;border-bottom-color:#c98200}' +
    '.pa-cats{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.pa-cats button{border:2px solid #ead9bf;border-radius:14px;padding:8px 13px;font:800 .9rem Nunito,Fredoka,system-ui,sans-serif;background:#ffffff;color:#2b1d40;cursor:pointer;border-bottom:5px solid #d5bc96;transition:transform .12s}' +
    '.pa-cats button:active{transform:translateY(4px);border-bottom-width:1px}.pa-cats button.on{background:#4f9dff;color:#ffffff;border-color:#96c8ff;border-bottom-color:#2573d9}' +
    '.pa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px;max-height:46vh;overflow-y:auto;padding:4px}' +
    '.pa-item{position:relative;border:3px solid #dbeeff;border-bottom:5px solid #b5d8fb;border-radius:18px;background:#ffffff;color:#2b1d40;padding:8px 6px;cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.pa-item:hover{transform:translateY(-2px)}.pa-item:active{transform:translateY(4px);border-bottom-width:2px}.pa-item.on{border-color:#ffb320;border-bottom-color:#cc8200;background:#fff8de}' +
    '.pa-item.locked{pointer-events:none!important;opacity:.45!important;filter:grayscale(.7)!important;cursor:not-allowed!important}' +
    '.pa-lock{position:absolute;top:5px;right:5px;background:#fff4d4;border:1.5px solid #ffb320;color:#7a4e00;border-radius:99px;padding:1px 6px;font-size:.66rem;font-weight:800}' +
    '.pa-own{position:absolute;top:5px;right:5px;background:#dcfce7;border:1.5px solid #2fc58a;color:#0f6b4a;border-radius:99px;padding:1px 6px;font-size:.64rem;font-weight:800}' +
    '.pa-mon-tag{position:absolute;top:5px;left:5px;background:#e6f2ff;border:1.5px solid #4f9dff;color:#1d5fb0;border-radius:99px;padding:1px 5px;font-size:.62rem;font-weight:800}' +
    '.pa-item img{width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(43,29,64,.18))}' +
    '.pa-item span{font-size:.78rem;line-height:1.15;font-weight:800;color:#2b1d40}' +
    '.pa-rev{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}.pa-card{background:#ffffff;border:3px solid #cfe6ff;border-radius:20px;padding:10px;text-align:center;color:#2b1d40}.pa-card img{width:100%;height:220px;object-fit:contain}' +
    '.pa-card .row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px}.pa-card .row button,.pa-card label{border:2px solid #ead9bf;border-bottom:4px solid #d5bc96;border-radius:12px;padding:8px 12px;font:800 .92rem Nunito,Fredoka,system-ui,sans-serif;cursor:pointer;background:#fff8ec;color:#2b1d40}' +
    '.pa-card .row .ok{background:#2fc58a;border-color:#2fc58a;border-bottom-color:#1b9466;color:#fff}.pa-card .row .no{background:#ff5fa2;border-color:#ff5fa2;border-bottom-color:#c93d7d;color:#fff}.pa-card input{display:none}' +
    '.pa-note{background:#fff4d4;border:2px solid #ffb320;color:#6e4600;border-radius:16px;padding:10px 14px;margin:0 0 14px;font-weight:700}' +
    '.pa-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.pa-tabs button{border:2px solid #ead9bf;border-bottom:5px solid #d5bc96;border-radius:99px;padding:10px 18px;font:800 1rem Nunito,Fredoka,system-ui,sans-serif;background:#ffffff;color:#2b1d40;cursor:pointer}.pa-tabs button.on{background:#ffb320;color:#2b1d40;border-color:#ffe09c;border-bottom-color:#c98200}' +
    '@keyframes paIdleBreath{0%,100%{transform:translateY(0) scale(1.12)}50%{transform:translateY(-4px) scale(1.135)}}' +
    '.cb-st img.cb-mon.pa-av{aspect-ratio:3/4;object-position:center bottom}' +
    '.cb-pw:has(img.pa-av)>i.cb-ped{display:none}' +
    '.cb-mg.scene .cb-pw img.cb-mon.pa-av{transform:scale(1.12);transform-origin:50% 94%;animation:paIdleBreath 3.6s ease-in-out infinite;animation-delay:calc(var(--i,0) * -0.37s)}' +
    '.cb-mg.scene .cb-pw img.cb-mon.pa-av.cb-bounce{animation:cbMonBounce .45s cubic-bezier(.175,.885,.32,1.275)!important}';
  function ensureCss() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('pa-css')) return;
    var s = document.createElement('style'); s.id = 'pa-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  var ui = { isOpen: false, tab: 'make', pick: null, choice: null, cls: null, cat: 'clothing', pose: 'smile' };
  function close() { ui.isOpen = false; var o = document.getElementById('pa-ov'); if (o) o.remove(); }
  function pupils() {
    var st = store(); if (!st) return [];
    var cls = ui.cls || (st.getActiveClass ? st.getActiveClass() : null);
    return cls && st.getStudentsByClass ? st.getStudentsByClass(cls.id) : [];
  }
  function statusOf(id) { return data.approved[id] ? 'done' : (data.pending[id] ? 'wait' : ''); }

  function toneBg(id) {
    return {
      auto: 'linear-gradient(135deg,#f8c6ad 0%,#e59c72 50%,#9b5c38 100%)',
      light: '#e8ad92',
      medium: '#d08e66',
      tan: '#b6764c',
      dark: '#845036'
    }[id] || '#d08e66';
  }

  // Girl or boy look: 1) the teacher's choice in Dress up, 2) the first name, 3) for names used by both, long hair
  // in the pupil's face picture. Common Turkish first names only; real pupil names are never stored in this file.
  var GIRL_NAMES = ('ada alya aslihan ayca ayse ayla aylin azra bahar bahriye begum belis beren beste betul bugce buglem buse cansu ceren cemre damla defne derya dilara dila duru ebru ece ecem eda ela elif elisa ella elvan esila esma esra eylul feyza gizem gokce gulce gulsen gunes hande hazal hira ilay iclal ilayda ilgin ipek irem irmak kumsal lal lara lina masal melda melek melis melisa melodi meryem mila mina mira miray nehir nil nilda nilsu nisa naz ozge oyku pelin pinar rabia rana sare seda selin sena serra sila simal sude suhan su tuana tugce ulku yagmur yaren yasemin zehra zeynep zumra')
    .split(' ').reduce(function (o, n) { o[n] = 1; return o; }, {});
  var BOY_NAMES = ('ahmet ali alp alparslan aras arda ates ayaz baran baris bati berat berk burak can cinar demir doruk efe ege egehan emir emre enes eren ertugrul eymen fatih furkan goktug gurur hasan huseyin ibrahim ilker kaan kemal kerem kuzey mehmet melik mert metehan miran mustafa omer onur ozan poyraz ruzgar salih selim taha tuna ugur umut uras utku yigit yunus yusuf')
    .split(' ').reduce(function (o, n) { o[n] = 1; return o; }, {});
  function foldToken(s) {
    return String(s || '').trim().toLocaleLowerCase('tr')
      .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/i̇/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z]/g, '');
  }
  function foldName(s) {
    return foldToken(String(s || '').trim().split(/\s+/)[0]);
  }
  function longHair(headImg) {
    if (!headImg) return false;
    try { var bh = analyzeHead(headImg).backHair; return !!(bh && (bh.y2Norm - bh.y1Norm) > 0.12); } catch (e) { return false; }
  }
  function genderOf(id, choice, headImg) {
    var c = choice || (id ? (data.approved[id] || data.pending[id]) : null);
    if (c && (c.gender === 'girl' || c.gender === 'boy')) return c.gender;
    var st = id ? studentRecord(id) : null;
    var rawGiven = st ? String(st.firstName || String(st.name || '').split(/\s+/)[0] || '').trim() : '';
    var parts = rawGiven ? rawGiven.split(/\s+/) : [];
    for (var i = 0; i < parts.length; i++) {
      var fn = foldToken(parts[i]);
      if (GIRL_NAMES[fn]) return 'girl';
      if (BOY_NAMES[fn]) return 'boy';
    }
    if (st && st.avatar && (st.avatar.hair === 'girl' || st.avatar.hair === 'boy')) return st.avatar.hair;
    return longHair(headImg || (id && heads[id])) ? 'girl' : 'boy';
  }
  var DEFAULT_GIRL_PIC = BASE + 'head_demo_girl.webp' + ASSET_V;
  function defaultHeadFor(id) {
    var url = genderOf(id) === 'girl' ? DEFAULT_GIRL_PIC : (BASE + 'head_demo.webp' + ASSET_V);
    return loadImg(url).catch(function () { return loadImg(BASE + 'head_demo.webp' + ASSET_V).catch(function () { return null; }); });
  }

  function ownedWear(id, wear) {
    var out = {}, t = ui.tab; ui.tab = 'make';
    try {
      Object.keys(wear || {}).forEach(function (sl) {
        var it = wear[sl];
        if (!it || it === 'none' || !itemLockInfo(id, it).locked) out[sl] = it;
      });
    } finally { ui.tab = t; }
    return out;
  }
  /** the saved look with only the items the pupil really has (used when the board draws the avatar) */
  function ownedLook(id, choice) {
    if (!choice || lockMode() !== 'earned') return choice;
    var c = Object.assign({}, choice); c.wear = ownedWear(id, choice.wear);
    return c;
  }
  function choiceForStudent(id) {
    var base = data.pending[id] || data.approved[id] || {};
    return {
      skin: base.manualSkin ? base.skin : 'auto',
      manualSkin: !!base.manualSkin,
      tee: base.tee || TEES[6],
      stance: base.stance || '',
      gender: (base.gender === 'girl' || base.gender === 'boy') ? base.gender : '',
      wear: Object.assign({}, base.wear || {})
    };
  }

  function open(opts) {
    if (!(opts && opts.legacyModal) && root.ClassroomStore && root.ClassroomStore.ui && typeof root.ClassroomStore.ui.openStudio === 'function') {
      close();
      var wantTeacher = (opts && opts.tab === 'review' && !inClassMode());
      root.ClassroomStore.ui.openStudio({
        pick: (opts && opts.pick) || null,
        mode: wantTeacher ? 'teacher' : 'avatar',
        teacherTab: wantTeacher ? 'approvals' : undefined,
        slot: (opts && opts.slot) || undefined
      });
      return;
    }
    ensureCss();
    ui.isOpen = true;
    ui.tab = (opts && opts.tab) || 'make';
    if ((ui.tab === 'review' || ui.tab === 'wardrobe') && inClassMode()) ui.tab = 'make';
    ui.pose = 'smile';
    ui.pick = (opts && opts.pick) || null;
    ui.choice = ui.pick ? choiceForStudent(ui.pick) : { skin: 'auto', tee: TEES[6], stance: '', wear: {} };
    var hadLoaded = (state === 'ready');
    var st = store(); ui.cls = st && st.getActiveClass ? st.getActiveClass() : null;
    var p = state === 'idle' || state === 'error' ? load() : fetchWear();
    draw();
    p.then(function () {
      if (!hadLoaded && ui.pick) ui.choice = choiceForStudent(ui.pick);
      draw();
    });
  }
  function poseBarHtml() {
    var poses = [
      { id: 'smile', label: '🙂 Smile' },
      { id: 'laugh', label: '😄 Laugh' },
      { id: 'wink', label: '😉 Wink' }
    ];
    return '<div class="pa-poses">' + poses.map(function (p) {
      return '<button type="button" class="' + (ui.pose === p.id ? 'on' : '') + '" onclick="PupilAvatars._pose(\'' + p.id + '\')">' + p.label + '</button>';
    }).join('') + '</div>';
  }
  function stanceBarHtml(c) {
    var raw = (c && c.stance) || '';
    var eff = effectiveWear(c, ui.pick ? equippedOf(ui.pick) : {}, ui.pick, ui.pick ? heads[ui.pick] : null);
    var cur = (raw === 'wave' || raw === 'cheer') ? raw : ((raw === 'stand' || raw === 'natural' || raw === 'hip') ? 'stand' : (ui.pick ? resolveDrawnPose(c, ui.pick, 'smile', wearLayers(eff)) : 'stand'));
    var g = ui.pick ? genderOf(ui.pick, c, heads[ui.pick]) : ((c && c.gender) || 'boy');
    return '<div class="pa-poses" style="margin-top:6px">' + STANCES.map(function (st) {
      return '<button type="button" class="' + (cur === st.id ? 'on' : '') + '" onclick="PupilAvatars._stance(\'' + st.id + '\')">' + st.label + '</button>';
    }).join('') + '</div>' +
      '<div class="pa-poses" style="margin-top:6px">' + [['girl', '👧 Girl'], ['boy', '👦 Boy']].map(function (x) {
        return '<button type="button" class="' + (g === x[0] ? 'on' : '') + '" onclick="PupilAvatars._gender(\'' + x[0] + '\')">' + x[1] + '</button>';
      }).join('') + '</div>';
  }
  function draw() {
    ensureCss();
    if (!ui.isOpen) return;
    var o = document.getElementById('pa-ov');
    if (!o) { o = document.createElement('div'); o.id = 'pa-ov'; o.className = 'pa-ov'; document.body.appendChild(o); }
    var waiting = Object.keys(data.pending).filter(function (id) { return pupils().some(function (s) { return s.id === id; }); }).length;
    var html = '<div class="pa-box" role="dialog" aria-label="Avatars"><button class="pa-x" onclick="PupilAvatars.close()" aria-label="Close">✕</button>' +
      '<div class="pa-tabs">' +
      '<button class="' + (ui.tab === 'make' ? 'on' : '') + '" onclick="PupilAvatars._tab(\'make\')">🎨 Make my avatar</button>' +
      '<button class="' + (ui.tab === 'wardrobe' ? 'on' : '') + '" onclick="PupilAvatars._tab(\'wardrobe\')">👗 Wardrobe (' + allItemCount() + ' items)</button>' +
      (inClassMode() ? '' : '<button class="' + (ui.tab === 'review' ? 'on' : '') + '" onclick="PupilAvatars._tab(\'review\')">✅ Teacher check' + (waiting ? ' (' + waiting + ')' : '') + '</button>') +
      '</div>';
    if (state === 'loading') html += '<p class="s">Loading avatars…</p>';
    if (state === 'nostore' && ui.tab !== 'wardrobe') html += '<div class="pa-note">Avatars are saved in a private cloud folder that is not ready yet. Ask your teacher to run <b>pupil_avatars_storage.sql</b> in Supabase, then sign in again.' + (lastError ? '<br><small>' + esc(lastError) + '</small>' : '') + '</div>';
    if (state === 'error') html += '<div class="pa-note">Could not reach the avatar folder. Check the internet and try again.<br><small>' + esc(lastError) + '</small></div>';
    html += ui.tab === 'review' ? reviewHtml() : (ui.tab === 'wardrobe' ? wardrobeHtml() : (ui.pick ? makeHtml() : namesHtml()));
    o.innerHTML = html + '</div>';
    if ((ui.tab === 'make' && ui.pick) || ui.tab === 'wardrobe') refreshPreview();
  }
  function namesHtml() {
    return '<h2>Who are you?</h2><p class="s">Tap your name, or open <b>👗 Wardrobe</b> above to try on every outfit, hat, wig, pet buddy, and pair of shoes!</p><div class="pa-names">' +
      pupils().map(function (s) {
        var stt = statusOf(s.id);
        return '<button class="' + stt + '" onclick="PupilAvatars._pick(\'' + esc(s.id) + '\')">' + esc(firstName(s)) + (stt === 'done' ? '<small>✓ ready</small>' : stt === 'wait' ? '<small>waiting for teacher</small>' : '') + '</button>';
      }).join('') + '</div>';
  }
  function wardrobePickerHtml(c) {
    var cats = pickerCategories(ui.pick);
    var activeCat = cats.filter(function (x) { return x.key === ui.cat; })[0] || cats[0];
    var monEq = ui.pick ? avatarEquipFromMonster(equippedOf(ui.pick)) : {};
    var effWear = effectiveWear(c, ui.pick ? equippedOf(ui.pick) : {}, ui.pick, ui.pick ? heads[ui.pick] : null);
    var curVal = effWear[activeCat.key] || '';
    var earnedNote = (ui.tab === 'make' && lockMode() === 'earned') ? ' · <small style="color:#fde047">🪙 Earned Mode: earn XP or buy items in the Shop to unlock more!</small>' : '';
    var syncNote = ui.pick ? (monstersHidden() ? '' : ' · <small style="color:#7dd3fc">👾 Synced with Monster belongings</small>') : '';
    return '<div class="pa-step"><b>3. Dress Up (' + cats.reduce(function (n, x) { return n + x.items.length; }, 0) + ' items)' + syncNote + earnedNote + '</b>' +
      '<div class="pa-cats">' + cats.map(function (cat) {
        var hasEq = effWear[cat.key] && effWear[cat.key] !== 'none';
        return '<button class="' + (activeCat.key === cat.key ? 'on' : '') + '" onclick="PupilAvatars._cat(\'' + cat.key + '\')">' +
          esc(cat.label) + ' (' + cat.items.length + ')' + (hasEq ? ' ✓' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="pa-grid">' +
      '<button class="pa-item ' + (!curVal || curVal === 'none' ? 'on' : '') + '" onclick="PupilAvatars._wear(\'' + activeCat.key + '\',\'none\')">' +
      '<div style="height:76px;display:flex;align-items:center;justify-content:center;font-size:2rem">🚫</div><span>None</span></button>' +
      activeCat.items.map(function (itemId) {
        var isOn = curVal === itemId;
        var lk = itemLockInfo(ui.pick, itemId);
        var isOwned = !lk.locked && ui.pick && studentOwnsItem(ui.pick, itemId);
        var isOnMonster = ui.pick && monEq[activeCat.key] === itemId;
        var thumbSrc = activeCat.isPet ? (petImageUrl(itemId, 'stand') + ASSET_V) : activeCat.key === 'aura' ? auraUrl(itemId) : (BASE + 'wear/' + itemId + '.webp' + ASSET_V);
        return '<button class="pa-item ' + (isOn ? 'on ' : '') + (lk.locked ? 'locked' : '') + '" ' +
          (lk.locked ? 'disabled aria-disabled="true"' : 'onclick="PupilAvatars._wear(\'' + activeCat.key + '\',\'' + itemId + '\')"') + '>' +
          (lk.locked ? '<small class="pa-lock">' + esc(lk.label) + '</small>' : (isOwned ? '<small class="pa-own">🎒 Owned</small>' : '')) +
          (isOnMonster && !monstersHidden() ? '<small class="pa-mon-tag" title="Equipped on Monster">👾</small>' : '') +
          '<img src="' + thumbSrc + '" loading="lazy" alt="' + esc(prettyName(itemId)) + '">' +
          '<span>' + esc(prettyName(itemId)) + '</span></button>';
      }).join('') +
      '</div></div>';
  }
  function makeHtml() {
    var s = pupils().filter(function (x) { return x.id === ui.pick; })[0] || studentRecord(ui.pick);
    var c = ui.choice || { skin: 'auto', tee: TEES[6], stance: '', wear: {} };
    return '<h2>Hello, ' + esc(firstName(s)) + '!</h2><p class="s">Your items from the Shop and boxes are ready. Change anything you like, then tap “Send to my teacher”.</p>' +
      '<div class="pa-make"><div class="pa-prev"><img id="pa-prev" alt="Your avatar">' + poseBarHtml() + stanceBarHtml(c) + '</div><div>' +
      '<div class="pa-step"><b>1. Skin</b><div class="pa-tones">' + TONES.map(function (t) {
        return '<button class="' + ((c.skin || 'auto') === t.id ? 'on' : '') + '" style="background:' + toneBg(t.id) + ';color:#fff;font:700 1.25rem Fredoka,sans-serif" title="' + t.label + '" aria-label="' + t.label + '" onclick="PupilAvatars._set(\'skin\',\'' + t.id + '\')">' + (t.id === 'auto' ? '✨' : '') + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pa-step"><b>2. T-shirt</b><div class="pa-tees">' + TEES.map(function (col) {
        return '<button class="' + (c.tee === col ? 'on' : '') + '" style="background:' + col + '" aria-label="T-shirt colour" onclick="PupilAvatars._set(\'tee\',\'' + col + '\')"></button>';
      }).join('') + '</div></div>' +
      wardrobePickerHtml(c) +
      (heads[ui.pick] ? '' : '<p class="s">Your face picture is coming soon. Your teacher adds it.</p>') +
      '<div><button class="pa-go" onclick="PupilAvatars._send()">✓ Send to my teacher</button>' +
      '<button class="pa-go b" onclick="PupilAvatars._syncMonster()" title="Wear everything your Monster wears">👾 Match Monster</button>' +
      '<button class="pa-go b" onclick="PupilAvatars._random()">🎲 Surprise me</button>' +
      '<button class="pa-go b" onclick="PupilAvatars._clearWear()">🧹 Plain outfit</button>' +
      '<button class="pa-go b" onclick="PupilAvatars._pick(null)">← Back</button></div>' +
      '</div></div>';
  }
  function wardrobeHtml() {
    var c = ui.choice || (ui.choice = { skin: 'auto', tee: TEES[6], stance: '', wear: {} });
    var list = pupils();
    return '<h2>👗 Avatar Wardrobe — Belongings &amp; Full Dress-Up</h2>' +
      '<p class="s">Select a pupil to see their synced Monster gear &amp; 🎒 Owned belongings, or try on any outfit, pet buddy, hat, and pose!</p>' +
      '<div class="pa-make"><div class="pa-prev"><img id="pa-prev" alt="Wardrobe preview">' + poseBarHtml() + stanceBarHtml(c) +
      '<div style="margin-top:8px">' +
      (ui.pick ? '<button class="pa-go b" style="padding:8px 12px;font-size:.9rem" onclick="PupilAvatars._syncMonster()">👾 Match Monster</button>' : '') +
      '<button class="pa-go b" style="padding:8px 12px;font-size:.9rem" onclick="PupilAvatars._random()">🎲 Random</button>' +
      '<button class="pa-go b" style="padding:8px 12px;font-size:.9rem" onclick="PupilAvatars._clearWear()">🧹 Plain</button></div></div><div>' +
      (list.length ? '<div class="pa-step"><b>Pupil model (optional)</b><div style="display:flex;gap:6px;flex-wrap:wrap">' +
        '<button class="pa-go b" style="padding:6px 12px;font-size:.9rem;' + (!ui.pick ? 'outline:3px solid #fde047' : '') + '" onclick="PupilAvatars._wardrobePick(null)">🙂 Demo Head</button>' +
        list.map(function (s) {
          return '<button class="pa-go b" style="padding:6px 12px;font-size:.9rem;' + (ui.pick === s.id ? 'outline:3px solid #fde047' : '') + '" onclick="PupilAvatars._wardrobePick(\'' + esc(s.id) + '\')">' + esc(firstName(s)) + (heads[s.id] ? ' 🙂' : '') + '</button>';
        }).join('') + '</div></div>' : '') +
      '<div class="pa-step"><b>1. Skin &amp; T-shirt</b><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><div class="pa-tones">' + TONES.map(function (t) {
        return '<button class="' + ((c.skin || 'auto') === t.id ? 'on' : '') + '" style="width:46px;height:46px;background:' + toneBg(t.id) + ';color:#fff;font:700 1.05rem Fredoka,sans-serif" title="' + t.label + '" onclick="PupilAvatars._set(\'skin\',\'' + t.id + '\')">' + (t.id === 'auto' ? '✨' : '') + '</button>';
      }).join('') + '</div><div class="pa-tees">' + TEES.map(function (col) {
        return '<button class="' + (c.tee === col ? 'on' : '') + '" style="width:38px;height:38px;background:' + col + '" onclick="PupilAvatars._set(\'tee\',\'' + col + '\')"></button>';
      }).join('') + '</div></div></div>' +
      wardrobePickerHtml(c) +
      (ui.pick ? '<div><button class="pa-go" onclick="PupilAvatars._saveDirect()">✓ Save &amp; Approve on Class Board</button></div>' : '') +
      '</div></div>';
  }
  function refreshPreview() {
    var el = document.getElementById('pa-prev'); if (!el) return;
    var id = ui.pick;
    var c = ui.choice || { skin: 'auto', tee: TEES[6], wear: {} };
    var headP = id ? (heads[id] ? Promise.resolve(heads[id]) : fetchHead(id).then(function (im) { if (im) heads[id] = im; return im || defaultHeadFor(id); })) : (ui.tab === 'wardrobe' ? loadImg(BASE + 'head_demo.webp' + ASSET_V).catch(function () { return null; }) : Promise.resolve(null));
    headP.then(function (hIm) {
      return composeForPose(id, c, hIm, id ? equippedOf(id) : {}, ui.pose || 'smile');
    }).then(function (u) {
      var curEl = document.getElementById('pa-prev');
      if (curEl) curEl.src = u;
    }).catch(function () { /* ignore */ });
  }
  function reviewHtml() {
    var list = pupils();
    var wait = list.filter(function (s) { return data.pending[s.id]; });
    var rest = list.filter(function (s) { return !data.pending[s.id]; });
    var isEarned = lockMode() === 'earned';
    function card(s, pending) {
      var id = s.id, ch = pending ? data.pending[id] : data.approved[id];
      var hasPreview = !!(ch || heads[id]);
      var monFallback = '';
      if (!hasPreview && store()) {
        try {
          var ms = store().calculateMonsterState ? store().calculateMonsterState(id) : {};
          var mp = store().getMonsterProfile ? store().getMonsterProfile(id) : null;
          monFallback = root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(s, mp, ms) : '';
        } catch (e) { monFallback = ''; }
      }
      var mediaHtml = hasPreview
        ? '<img id="pa-r-' + esc(id) + '" alt="' + esc(firstName(s)) + '">'
        : (monFallback
            ? '<img src="' + esc(monFallback) + '" alt="' + esc(firstName(s)) + '" style="opacity:.72;padding:24px">'
            : '<div style="height:220px;display:grid;place-items:center;font-size:4rem;opacity:.45">🙂</div>');
      return '<div class="pa-card">' + mediaHtml +
        '<b>' + esc(firstName(s)) + '</b><br><small style="opacity:.75">' + esc(id) + '</small><br><small>' + (pending ? 'Waiting' : ch ? 'On the board' : 'Using monster') + (heads[id] ? ' · 🙂 face ready' : ' · no face yet') + '</small>' +
        '<div class="row">' + (pending ? '<button class="ok" onclick="PupilAvatars._approve(\'' + esc(id) + '\')">Approve</button><button class="no" onclick="PupilAvatars._reject(\'' + esc(id) + '\')">No</button>' : '') +
        '<label title="Add the cartoon head from Gemini (a PNG on the plain grey background)">🙂 Face<input type="file" accept="image/png,image/webp,image/jpeg" onchange="PupilAvatars._head(\'' + esc(id) + '\', this)"></label>' +
        '<button onclick="PupilAvatars._wardrobePick(\'' + esc(id) + '\');PupilAvatars._tab(\'wardrobe\')" title="Dress up this pupil">👗 Dress</button>' +
        (!pending && ch ? '<button onclick="PupilAvatars._remove(\'' + esc(id) + '\')" title="Back to the monster">Remove</button>' : '') +
        '</div></div>';
    }
    setTimeout(function () {
      list.forEach(function (s) {
        var ch = data.pending[s.id] || data.approved[s.id]; if (!ch && !heads[s.id]) return;
        compose(ch || {}, heads[s.id], equippedOf(s.id), 'smile', s.id).then(function (u) { var el = document.getElementById('pa-r-' + s.id); if (el) el.src = u; }).catch(function () { /* ignore */ });
      });
    }, 0);
    return '<h2>Teacher check</h2><p class="s">Approve an avatar to put it on the Class Board. Add each pupil\'s cartoon face from Gemini with “Face”, or switch between Free Dress-Up and Earned Mode below.</p>' +
      '<div style="margin:0 0 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
      '<label class="pa-go" style="display:inline-block;margin:0;cursor:pointer">📁 Upload 2D + 3D heads (.webp / .png / .glb)<input type="file" multiple accept="image/png,image/webp,image/jpeg,.glb,model/gltf-binary" style="display:none" onchange="PupilAvatars._bulkHeads(this)"></label>' +
      '<label class="pa-go" style="display:inline-block;margin:0;cursor:pointer;background:linear-gradient(135deg,#4f9dff,#2563eb);color:#fff" title="Upload private 3D .glb pupil heads (named student-*.glb) directly to teacher-only Supabase">🧊 Upload 3D Heads (.glb)<input type="file" multiple accept=".glb,model/gltf-binary" style="display:none" onchange="PupilAvatars._bulkHeads3d(this)"></label>' +
      '<button type="button" class="pa-go ' + (isEarned ? 'gold' : 'b') + '" style="margin:0" onclick="PupilAvatars._toggleLockMode()" title="Choose whether pupils can wear all 124 items freely or unlock special items by Monster Level &amp; Shop">' +
        (isEarned ? '🪙 Earned Mode (Level &amp; Shop Unlocks)' : '🔓 Free Dress-Up (All 124 Open)') +
      '</button>' +
      '</div>' +
      (wait.length ? '<b>Waiting (' + wait.length + ')</b><div class="pa-rev" style="margin:8px 0 18px">' + wait.map(function (s) { return card(s, true); }).join('') + '</div>' : '<p>No avatars are waiting.</p>') +
      '<b>Everyone</b><div class="pa-rev" style="margin-top:8px">' + rest.map(function (s) { return card(s, false); }).join('') + '</div>';
  }

  function cleanHead(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var S = 512, c = document.createElement('canvas'); c.width = S; c.height = S;
        var g = c.getContext('2d'), side = Math.min(im.width, im.height);
        g.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, S, S);
        var d = g.getImageData(0, 0, S, S), p = d.data;
        if (p[3] < 8 && p[(S - 1) * 4 + 3] < 8 && p[((S - 1) * S) * 4 + 3] < 8) {
          URL.revokeObjectURL(url);
          if (im.width === S && im.height === S && /webp/i.test(String(file.type || file.name || ''))) { res(file); return; }
          c.toBlob(function (b) { b ? res(b) : rej(new Error('picture')); }, 'image/webp', 0.92);
          return;
        }
        var bg = [p[0], p[1], p[2]];
        var bgGrey = new Uint8Array(S * S), q = [];
        for (var i = 0; i < S; i++) { q.push(i, i + (S - 1) * S, i * S, i * S + S - 1); }
        function isGrey(k) {
          var o = k * 4, r = p[o], gr = p[o + 1], b = p[o + 2];
          var mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), lum = (r + gr + b) / 3;
          return (Math.abs(r - bg[0]) < 22 && Math.abs(gr - bg[1]) < 22 && Math.abs(b - bg[2]) < 22) || ((mx - mn) <= 16 && lum >= 182 && lum <= 246);
        }
        while (q.length) {
          var k = q.pop(); if (bgGrey[k]) continue;
          if (!isGrey(k)) continue;
          bgGrey[k] = 1;
          var x = k % S, y = (k / S) | 0;
          if (x > 0) q.push(k - 1); if (x < S - 1) q.push(k + 1); if (y > 0) q.push(k - S); if (y < S - 1) q.push(k + S);
        }
        var dist = new Uint8Array(S * S); dist.fill(255);
        var bfs = [], headIdx = 0;
        for (var j = 0; j < S * S; j++) { if (bgGrey[j]) { dist[j] = 0; bfs.push(j); } }
        while (headIdx < bfs.length) {
          var cur = bfs[headIdx++], cd = dist[cur];
          if (cd >= 17) continue;
          var cx = cur % S, cy = (cur / S) | 0;
          var nb = [cx > 0 ? cur - 1 : -1, cx < S - 1 ? cur + 1 : -1, cy > 0 ? cur - S : -1, cy < S - 1 ? cur + S : -1];
          for (var ni = 0; ni < 4; ni++) {
            var nk = nb[ni];
            if (nk >= 0 && dist[nk] === 255) { dist[nk] = cd + 1; bfs.push(nk); }
          }
        }
        var bgAll = new Uint8Array(bgGrey), q2 = [];
        for (var m = 0; m < S * S; m++) { if (bgGrey[m]) q2.push(m); }
        while (q2.length) {
          var k2 = q2.pop();
          var x2 = k2 % S, y2 = (k2 / S) | 0;
          var nb2 = [x2 > 0 ? k2 - 1 : -1, x2 < S - 1 ? k2 + 1 : -1, y2 > 0 ? k2 - S : -1, y2 < S - 1 ? k2 - S : -1];
          nb2[3] = y2 < S - 1 ? k2 + S : -1;
          for (var n2 = 0; n2 < 4; n2++) {
            var t = nb2[n2];
            if (t < 0 || bgAll[t] || dist[t] > 17) continue;
            var o2 = t * 4, r2 = p[o2], g2 = p[o2 + 1], b2 = p[o2 + 2];
            var sat2 = Math.max(r2, g2, b2) - Math.min(r2, g2, b2), lum2 = (r2 + g2 + b2) / 3;
            if ((sat2 <= 24 && lum2 >= 175) || (lum2 >= 230 && sat2 <= 38)) {
              bgAll[t] = 1; q2.push(t);
            }
          }
        }
        for (var idx = 0; idx < S * S; idx++) {
          if (bgAll[idx]) { p[idx * 4 + 3] = 0; continue; }
          var ex = idx % S, ey = (idx / S) | 0;
          var nearBg = (ex > 0 && bgAll[idx - 1]) || (ex < S - 1 && bgAll[idx + 1]) || (ey > 0 && bgAll[idx - S]) || (ey < S - 1 && bgAll[idx + S]);
          if (nearBg) p[idx * 4 + 3] = 0;
        }
        g.putImageData(d, 0, 0);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('picture')); }, 'image/webp', 0.92);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Could not open that picture.')); };
      im.src = url;
    });
  }

  function toast(msg) { try { if (root.showToast) return root.showToast(msg); } catch (e) { /* ignore */ } try { console.info(msg); } catch (e2) { /* ignore */ } }
  function save() { return writeJson().catch(function (e) { toast('Could not save: ' + (e && e.message || e)); throw e; }); }
  function clearEmotionCache(id) {
    delete composedEmotion[id + ':laugh'];
    delete composedEmotion[id + ':wink'];
  }
  function recompose(id) {
    clearEmotionCache(id);
    if (!data.approved[id]) { delete composed[id]; return Promise.resolve(); }
    var eq = equippedOf(id);
    lastEquipSig[id] = JSON.stringify(avatarEquipFromMonster(eq));
    return ensurePicture(id).then(function () {
      var px = pixarFor(id);
      if (px) { delete dressedReady[id]; composed[id] = px; return px; }   // a finished portrait is never redrawn
      return composeOld(id, eq);
    });
  }
  function composeOld(id, eq) {
    return compose(ownedLook(id, data.approved[id]), heads[id], eq, 'smile', id).then(function (u) { if (u) { composed[id] = u; dressedReady[id] = 1; } return u; });
  }
  function updateBoardAvatarDom(id) {
    if (!on() || !id || !composed[id] || typeof document === 'undefined') return;
    var card = document.getElementById('cb-' + id);
    var img = card ? card.querySelector('img.cb-mon.pa-av') : null;
    if (img) {
      img.classList.remove('is-pending-av');
      img.src = composed[id];
    }
  }
  function syncStudent(id) {
    if (!id || state !== 'ready' || !data.approved[id]) return Promise.resolve();
    return recompose(id).then(function () {
      updateBoardAvatarDom(id);
      if (ui.isOpen && ui.pick === id) draw();
    }).catch(function () {});
  }
  function syncAllChanged() {
    installStoreSyncHook();
    if (state !== 'ready') return Promise.resolve(0);
    var changed = Object.keys(data.approved).filter(function (id) {
      return equipSignature(id) !== (lastEquipSig[id] || '');
    });
    if (!changed.length) return Promise.resolve(0);
    return Promise.all(changed.map(function (id) {
      return recompose(id).then(function () { updateBoardAvatarDom(id); }).catch(function () {});
    })).then(function () {
      if (ui.isOpen && ui.pick && changed.indexOf(ui.pick) >= 0) draw();
      return changed.length;
    });
  }
  function installStoreSyncHook() {
    var st = store();
    if (!st || st._paProfileHooked) return;
    st._paProfileHooked = true;
    if (typeof st.updateMonsterProfile === 'function') {
      var origUpdate = st.updateMonsterProfile;
      st.updateMonsterProfile = function (studentId) {
        var res = origUpdate.apply(this, arguments);
        if (studentId) {
          setTimeout(function () { syncStudent(studentId); }, 40);
          scheduleTodoSync(5000);
        }
        return res;
      };
    }
    if (typeof st.subscribe === 'function') {
      var syncTimer = null;
      try {
        st.subscribe(function () {
          if (state !== 'ready') return;
          if (syncTimer) clearTimeout(syncTimer);
          syncTimer = setTimeout(syncAllChanged, 350);
        });
      } catch (e) {}
    }
  }

  var api = {
    mode: mode, on: on, setMode: setMode, load: load, imgFor: imgFor, has: has, open: open, close: close,
    lockMode: lockMode,
    genderOf: function (id) { return genderOf(id); },
    /** 'girl' | 'boy' | '' from a first name alone (Practice Island knows only the first name). */
    genderForName: function (name) { var parts = String(name || '').trim().split(/\s+/); for (var i = 0; i < parts.length; i++) { var fn = foldToken(parts[i]); if (GIRL_NAMES[fn]) return 'girl'; if (BOY_NAMES[fn]) return 'boy'; } return ''; },
    pupilLevel: pupilLevel,
    tones: TONES, tees: TEES, stances: STANCES, toneBg: toneBg,
    lookOf: lookOf, styleOf: styleOf, getStyle: styleOf, setStyle: setStyle, previewLook: previewLook, previewSet: previewSet,
    SETS: AVATAR_SETS, NEW_ITEM_IDS: NEW_ITEM_IDS, setForItem: setForItem,
    isNewItem: function (id) { return !!NEW_ITEM_IDS[id]; },
    surpriseMe: surpriseMe, resetLook: resetLook,
    hasHead: function (id) { return !!(id && (heads[id] || headB64[id] || BUILTIN_HEADS.indexOf(id) >= 0)); },
    pendingIds: function () { return Object.keys(data.pending || {}); },
    pendingChoice: function (id) { return id && data.pending[id] ? JSON.parse(JSON.stringify(data.pending[id])) : null; },
    pictureFor: pictureFor, portraitFor: portraitFor, pixarFor: pixarFor, hasBasePixar: hasBasePixar,
    petPainted: petPainted, notPaintedYet: notPaintedYet, ensurePicture: ensurePicture, ensurePetFree: ensurePetFree, wornPetOf: wornPetOf, wearSig: wearSig, aboveWaist: aboveWaist,
    lookKeyFor: lookKeyFor, currentLookKey: currentLookKey,
    pictureTodo: pictureTodo, syncPixarTodo: syncPixarTodo, scheduleTodoSync: scheduleTodoSync,
    approveReadyPicture: approveReadyPicture, markTodoAgain: markTodoAgain,
    pictureNowFor: function (sid, kind) {
      if (!sid) return '';
      if (kind === 'base') return pixarBasePortraits[sid] || portraitFor(sid) || '';
      if (kind === 'custom') return customPortraits[sid] || pixarBasePortraits[sid] || portraitFor(sid) || '';
      return pixarFor(sid) || portraitFor(sid) || '';
    },
    getPixarTodoCached: function () { return (pixarTodoState.items || []).slice(); },
    lastPixarOrdersSaveError: function () { return lastPixarOrdersSaveError; },
    retryPersistPixarOrders: persistPixarOrders,
    _computePictureTodoFromSnapshot: computePictureTodoFromSnapshot,
    isUsingBasePixar: isUsingBasePixar, hasPendingPixarOrder: hasPendingPixarOrder,
    toggleBasePixar: function (studentId) {
      if (!studentId) return Promise.resolve(false);
      if (!data.approved[studentId]) data.approved[studentId] = { skin: 'auto', tee: TEES[0], wear: {}, head: true, at: nowIso() };
      var nextBase = !data.approved[studentId].useBasePixar;
      data.approved[studentId].useBasePixar = nextBase;
      data.approved[studentId].at = nowIso();
      var ensureP = nextBase
        ? (pixarBasePortraits[studentId] ? Promise.resolve() : readPixarBasePortraits([studentId]))
        : Promise.all([
            petAtOf(studentId) && !petPortraits[studentId] ? readPetPortraits([studentId]) : Promise.resolve(),
            data.approved[studentId].customPortrait && !customPortraits[studentId] ? readCustomPortraits([studentId]) : Promise.resolve()
          ]);
      return ensureP.then(function () {
        var px = pixarFor(studentId);
        if (px) { composed[studentId] = px; delete dressedReady[studentId]; }
        if (needsDressing(studentId)) recompose(studentId).then(rerender).catch(function () {});
        saveLocal();
        scheduleTodoSync(5000);
        if (on()) rerender();
        return save().catch(function () {}).then(function () { return nextBase; });
      });
    },
    batchUploadPixarPortraits: batchUploadPixarPortraits,
    isPixarPortraitUrl: isPixarPortraitUrl, hasPixarAnchor: function (id) { return !!pixarAnchorFor(id); }, demoPictureFor: demoPictureFor, headAssetFor: headAssetFor, composePitchRigParts: composePitchRigParts,
    hasCustomPortrait: hasCustomPortrait,
    uploadCustomPortrait: function (studentId, dataUrl, orderId) {
      if (!studentId || !dataUrl) return Promise.resolve(false);
      var cat = nowIso();
      customPortraits[studentId] = dataUrl;
      customPortraitsVer[studentId] = cat;
      picAssetPut('custom:' + studentId, cat, dataUrl);
      saveCustomLocal();
      if (!data.approved[studentId]) data.approved[studentId] = { skin: 'auto', tee: TEES[6], wear: {}, head: true, at: cat };
      data.approved[studentId].customPortrait = true;
      data.approved[studentId].useCustomPortrait = true;
      delete data.approved[studentId].useBasePixar;
      if (data.approved[studentId].wear) delete data.approved[studentId].wear.skin;
      data.approved[studentId].at = cat;
      data.approved[studentId].customAt = cat;
      data.approved[studentId].customWear = wearSig(studentId);
      composed[studentId] = dataUrl;
      delete dressedReady[studentId];
      if (orderId) {
        pixarOrders.forEach(function (o) { if (o && o.id === orderId) { o.status = 'delivered'; o.deliveredAt = Date.now(); } });
      } else {
        pixarOrders.forEach(function (o) { if (o && o.studentId === studentId && o.status === 'pending') { o.status = 'delivered'; o.deliveredAt = Date.now(); } });
      }
      return Promise.all([
        writeCustomPortraitRow(studentId, dataUrl),
        persistPixarOrders()
      ]).then(function () {
        return save().catch(function () {});
      }).then(function () {
        scheduleTodoSync(200);
        if (on()) rerender();
        return true;
      });
    },
    clearCustomPortrait: function (studentId) {
      if (!studentId) return Promise.resolve(false);
      delete customPortraits[studentId];
      saveCustomLocal();
      if (data.approved[studentId]) {
        delete data.approved[studentId].customPortrait;
        delete data.approved[studentId].useCustomPortrait;
        data.approved[studentId].at = nowIso();
      }
      return recompose(studentId).then(function () { return save().catch(function () {}); }).then(function () { if (on()) rerender(); return true; });
    },
    loadPixarOrders: loadPixarOrders,
    getPixarOrders: function () { return pixarOrders.slice(); },
    pendingPixarOrdersCount: function () { return pixarOrders.filter(function (o) { return o && o.status === 'pending'; }).length; },
    submitPixarOrder: function (studentId, studentName, items, note, cost) {
      if (!studentId) return Promise.resolve(null);
      var order = {
        id: 'pxo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        studentId: studentId,
        studentName: studentName || studentId,
        items: Object.assign({}, items || {}),
        note: String(note || '').trim().slice(0, 180),
        cost: Number(cost || 0),
        status: 'pending',
        at: Date.now()
      };
      pixarOrders.unshift(order);
      return persistPixarOrders().then(function () { scheduleTodoSync(5000); return order; });
    },
    deletePixarOrder: function (orderId) {
      pixarOrders = pixarOrders.filter(function (o) { return !o || o.id !== orderId; });
      return persistPixarOrders();
    },
    buildPixarStudioPrompt: buildPixarStudioPrompt,
    itemInfo: itemInfo, storeItemIds: allStoreItemIds, wearableIds: wearableIds, previewWith: previewWith,
    wearItem: wearItem, adoptLook: adoptLook, isNewer: isNewer, wearingOf: wearingOf, monstersHidden: monstersHidden,
    // lock check for the shop (ignores which tab the dress-up window was last on)
    levelFor: function (id) { return reqLevelForItem(id); },
    lockFor: function (sid, id) { var t = ui.tab; ui.tab = 'make'; try { return itemLockInfo(sid, id); } finally { ui.tab = t; } },
    // test helper: draw one pupil in a chosen stance without saving anything
    _debugCompose: function (id, stance, itemId) {
      var ch = Object.assign({}, data.approved[id] || {}, { stance: stance || '' });
      if (itemId) { ch.wear = Object.assign({}, ch.wear || {}); ch.wear[slotOf(itemId)] = itemId; }
      return (heads[id] ? Promise.resolve(heads[id]) : fetchHead(id).then(function (im) { return im || defaultHeadFor(id); })).then(function (h) { return compose(ch, h, equippedOf(id), 'smile', id); });
    },
    triggerEmotion: triggerEmotion,
    syncStudent: syncStudent,
    syncAll: syncAllChanged,
    owns: studentOwnsItem,
    catalog: CATALOG,
    status: function () { return { state: state, error: lastError, approved: Object.keys(data.approved).length, pending: Object.keys(data.pending).length, lockMode: lockMode() }; },
    toggleButton: function () {
      if (monstersHidden() && root.ClassroomStore) return '';
      return (monstersHidden() ? '' : '<button class="cb-look" onclick="PupilAvatars.setMode(PupilAvatars.on()?\'monsters\':\'avatars\')" title="Show monsters or the pupils\' avatars">' + (on() ? '🧒 Avatars' : '👾 Monsters') + '</button>') +
        (on() ? '<button class="cb-look" onclick="PupilAvatars.open()" title="Make an avatar, try on the wardrobe' + (inClassMode() ? '' : ', check pupils\' avatars') + '">🎨 Dress up</button>' : '');
    },
    _tab: function (t) {
      if (t === 'review' && inClassMode()) t = 'make';   // pupils at the board cannot approve avatars
      ui.tab = t;
      ui.pose = 'smile';
      if (t === 'wardrobe' && !ui.choice) ui.choice = { skin: 'auto', tee: TEES[6], wear: {} };
      draw();
    },
    _pose: function (p) {
      ui.pose = p || 'smile';
      draw();
    },
    _gender: function (g) {
      if (!ui.choice) ui.choice = { skin: 'auto', tee: TEES[6], stance: '', wear: {} };
      ui.choice.gender = (g === 'girl') ? 'girl' : 'boy';
      draw();
    },
    _stance: function (st) {
      if (!ui.choice) ui.choice = { skin: 'auto', tee: TEES[6], stance: '', wear: {} };
      ui.choice.stance = st || 'stand';
      ui.pose = 'smile';
      draw();
    },
    _toggleLockMode: function () {
      if (!data.settings) data.settings = { lockMode: 'earned' };
      var nextMode = (lockMode() === 'earned') ? 'free' : 'earned';
      data.settings.lockMode = nextMode;
      data.settings.at = nowIso();
      var st = store();
      if (st && st.state && st.state.classroomStore && st.state.classroomStore.config) {
        st.state.classroomStore.config.lockMode = nextMode;
        st.state.classroomStore.config.updatedAt = Date.now();
        try { if (st.saveState) st.saveState(); } catch (e) {}
      }
      save().catch(function () {});
      toast(nextMode === 'earned' ? '🪙 Earned Mode ON: items require Avatar Level & Shop purchase.' : '🔓 Free Dress-Up ON: all items are open to everyone.');
      draw();
      if (on()) rerender();
    },
    _cat: function (c) { ui.cat = c; draw(); },
    _wear: function (slot, itemId) {
      if (itemId && itemId !== 'none' && itemLockInfo(ui.pick, itemId).locked) return;
      if (!ui.choice) ui.choice = { skin: 'auto', tee: TEES[6], wear: {} };
      if (!ui.choice.wear) ui.choice.wear = {};
      var monEq = ui.pick ? avatarEquipFromMonster(equippedOf(ui.pick)) : {};
      var eff = effectiveWear(ui.choice, ui.pick ? equippedOf(ui.pick) : {}, ui.pick, ui.pick ? heads[ui.pick] : null);
      var isGirl = genderOf(ui.pick, ui.choice, ui.pick ? heads[ui.pick] : null) === 'girl';
      if (!itemId || itemId === 'none' || eff[slot] === itemId) {
        if (monEq[slot] || (slot === 'legs' && isGirl)) ui.choice.wear[slot] = 'none';
        else delete ui.choice.wear[slot];
      } else if (monEq[slot] === itemId) {
        delete ui.choice.wear[slot];
      } else {
        ui.choice.wear[slot] = itemId;
      }
      draw();
    },
    _syncMonster: function () {
      if (ui.choice) { ui.choice.wear = {}; }
      toast('👾 Synced with Monster outfit & Pet Buddy!');
      draw();
    },
    _random: function () {
      if (!ui.choice) ui.choice = { skin: 'auto', tee: TEES[6], wear: {} };
      var w = {};
      ['clothing', 'legs', 'shoes', 'hat', 'glasses', 'backpack', 'accessory'].forEach(function (k) {
        var cat = CATALOG.filter(function (x) { return x.key === k; })[0];
        if (!cat || !cat.items.length) return;
        var allowed = cat.items.filter(function (id) { return !itemLockInfo(ui.pick, id).locked; });
        if (allowed.length && (k === 'clothing' || k === 'legs' || k === 'shoes' || Math.random() < 0.65)) {
          w[k] = allowed[Math.floor(Math.random() * allowed.length)];
        }
      });
      ui.choice.wear = w;
      draw();
    },
    _clearWear: function () {
      if (ui.choice) {
        var monEq = ui.pick ? avatarEquipFromMonster(equippedOf(ui.pick)) : {};
        var noneMap = {};
        Object.keys(monEq).forEach(function (k) { if (k !== 'aura') noneMap[k] = 'none'; });
        ui.choice.wear = noneMap;
        ui.choice.stance = '';
      }
      draw();
    },
    _wardrobePick: function (id) {
      ui.pick = id || null;
      ui.pose = 'smile';
      if (id) ui.choice = choiceForStudent(id);
      draw();
    },
    _pick: function (id) {
      ui.pick = id || null;
      ui.pose = 'smile';
      if (id) ui.choice = choiceForStudent(id);
      draw();
    },
    _set: function (k, v) {
      if (!ui.choice) return;
      ui.choice[k] = v;
      if (k === 'skin') ui.choice.manualSkin = (v !== 'auto');
      draw();
    },
    _send: function () {
      var id = ui.pick; if (!id) return;
      data.pending[id] = { skin: ui.choice.skin || 'auto', manualSkin: !!ui.choice.manualSkin, tee: ui.choice.tee, stance: ui.choice.stance || '', gender: ui.choice.gender || '', wear: ownedWear(id, ui.choice.wear), at: new Date().toISOString() };
      save().then(function () { try { root.classSoundboard && root.classSoundboard.playTaDa && root.classSoundboard.playTaDa(); } catch (e) { /* ignore */ } toast('Sent! Your teacher will check it.'); }).catch(function () { /* toast shown */ });
      ui.pick = null; draw();
    },
    _saveDirect: function () {
      var id = ui.pick; if (!id || !ui.choice) return;
      data.approved[id] = { skin: ui.choice.skin || 'auto', manualSkin: !!ui.choice.manualSkin, tee: ui.choice.tee, stance: ui.choice.stance || '', gender: ui.choice.gender || '', wear: ownedWear(id, ui.choice.wear), at: new Date().toISOString() };
      if (data.pending[id]) { delete data.pending[id]; markRemoved('pending', id); }
      recompose(id).then(function () {
        if (client()) return save();
      }).then(function () { toast('Saved onto the Class Board!'); draw(); if (on()) rerender(); }).catch(function () { draw(); if (on()) rerender(); });
    },
    _approve: function (id) {
      data.approved[id] = Object.assign({}, data.pending[id], { at: nowIso() }); delete data.pending[id]; markRemoved('pending', id);
      save().then(function () { return recompose(id); }).then(function () { draw(); if (on()) rerender(); }).catch(function () { draw(); });
    },
    _reject: function (id) { delete data.pending[id]; markRemoved('pending', id); save().then(draw).catch(draw); },
    _remove: function (id) { delete data.approved[id]; markRemoved('approved', id); delete composed[id]; clearEmotionCache(id); save().then(function () { draw(); rerender(); }).catch(draw); },
    _head: function (id, input) {
      var f = input && input.files && input.files[0]; if (!f) return;
      var sb = client();
      cleanHead(f).then(function (blob) {
        return new Promise(function (res) {
          var fr = new FileReader();
          fr.onload = function () { headB64[id] = fr.result; res(blob); };
          fr.onerror = function () { res(blob); };
          fr.readAsDataURL(blob);
        });
      }).then(function (blob) {
        if (sb) writeHeadRows([id]).catch(function () { toast('The face is on this device only: sign in and try again.'); });
        return loadImg(headB64[id] || URL.createObjectURL(blob));
      }).then(function (im) {
        heads[id] = im;
        if (!data.approved[id] && !data.pending[id]) {
          data.approved[id] = { skin: 'auto', tee: TEES[6], at: new Date().toISOString() };
        }
        return recompose(id);
      }).then(function () { if (sb) return save().catch(function () {}); })
        .then(function () { toast('Face saved.'); draw(); if (on()) rerender(); })
        .catch(function (e) { toast('Could not save the face: ' + (e && e.message || e)); });
    },
    _bulkHeads: function (input) {
      var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
      if (!files.length) return;
      var glbFiles = files.filter(function (f) { return /\.glb$/i.test(String(f.name || '')); });
      if (glbFiles.length) {
        api._bulkHeads3d({ files: glbFiles });
      }
      files = files.filter(function (f) { return !/\.glb$/i.test(String(f.name || '')); });
      if (!files.length) return;
      var sb = client();
      var count = 0;
      toast('Processing ' + files.length + ' head pictures…');
      var chain = Promise.resolve();
      files.forEach(function (f) {
        var m = String(f.name || '').match(/^(student-[a-z0-9-]+?)(-(?:laugh|wink))?\.(?:png|webp|jpe?g)$/i);
        if (!m) return;
        var studentId = m[1].toLowerCase();
        var suffix = (m[2] || '').toLowerCase();
        var stem = studentId + suffix;
        chain = chain.then(function () {
          return cleanHead(f).then(function (blob) {
            return new Promise(function (res) {
              var fr = new FileReader();
              fr.onload = function () { headB64[stem] = fr.result; res(blob); };
              fr.onerror = function () { res(blob); };
              fr.readAsDataURL(blob);
            });
          }).then(function () {
            if (sb) return writeHeadRows([stem]).catch(function () {});
          }).then(function () {
            return loadImg(headB64[stem]);
          }).then(function (im) {
            if (!suffix) {
              heads[studentId] = im;
              var gen = genderOf(studentId, null, im);
              if (!data.approved[studentId] || data.approved[studentId].localDevDefault) {
                data.approved[studentId] = { skin: 'auto', tee: gen === 'girl' ? '#ec4899' : '#3b82f6', gender: gen, wear: {}, head: true, at: new Date().toISOString() };
              } else {
                data.approved[studentId].head = true;
                if (!data.approved[studentId].gender) data.approved[studentId].gender = gen;
                data.approved[studentId].at = new Date().toISOString();
              }
              count++;
              return recompose(studentId);
            } else {
              emotionHeads[stem] = im;
              BUILTIN_EMOTIONS[stem] = 1;
              clearEmotionCache(studentId);
            }
          });
        }).catch(function (err) { console.warn('Skipped head', f.name, err); });
      });
      chain.then(function () {
        if (sb && count > 0) return save().catch(function () {});
      }).then(function () {
        toast('Uploaded and activated ' + count + ' pupil heads!');
        draw();
        if (on()) rerender();
      });
    },
    getHead3d: getHead3d,
    preloadHeads3d: preloadHeads3d,
    _bulkHeads3d: function (input) {
      var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
      if (!files.length) return;
      var sb = client();
      if (!sb) { toast('Sign in as teacher first so 3D heads save privately to Supabase.'); return; }
      var valid = files.filter(function (f) { return /^(student-[a-z0-9-]+)\.glb$/i.test(String(f.name || '')); });
      if (!valid.length) { toast('Select student-*.glb files (from _tmp/pupil-heads-3d/glb/).'); return; }
      toast('Uploading ' + valid.length + ' private 3D heads…');
      var done = 0, failed = 0;
      function fileToDataUrl(f) {
        return new Promise(function (res, rej) {
          var fr = new FileReader();
          fr.onload = function () {
            var r = String(fr.result || '');
            var idx = r.indexOf('base64,');
            res(idx >= 0 ? ('data:model/gltf-binary;base64,' + r.slice(idx + 7)) : r);
          };
          fr.onerror = rej;
          fr.readAsDataURL(f);
        });
      }
      var chain = Promise.resolve();
      for (var i = 0; i < valid.length; i += 4) {
        (function (batch) {
          chain = chain.then(function () {
            return Promise.all(batch.map(function (f) {
              var m = String(f.name).match(/^(student-[a-z0-9-]+)\.glb$/i);
              var sid = m[1].toLowerCase();
              return Promise.all([fileToDataUrl(f), f.arrayBuffer()]).then(function (pair) {
                head3dMem[sid] = Promise.resolve(pair[1]);
                return { id: HEAD3D_ROW_PREFIX + sid, name: 'Pupil 3D Head', raw: pair[0] };
              });
            })).then(function (entries) {
              var d = docs();
              var p = (d && typeof d.saveRawBatch === 'function')
                ? d.saveRawBatch(entries).then(function (r) { if (!r || !r.saved) throw new Error((r && r.error) || '3D head save failed'); })
                : sb.from('classes').upsert(entries.map(function (e) { return hiddenRow(e.id, e.name, e.raw); }), { onConflict: 'id' }).then(function (r) {
                    if (r.error) throw new Error(r.error.message || '3D head save failed');
                  });
              return p.then(function () {
                done += entries.length;
                toast('Uploaded ' + done + ' / ' + valid.length + ' private 3D heads…');
              });
            }).catch(function (err) {
              failed += batch.length;
              console.warn('3D head batch failed', err);
            });
          });
        })(valid.slice(i, i + 4));
      }
      chain.then(function () {
        if (failed > 0) toast('Uploaded ' + done + ' 3D heads (' + failed + ' failed — check teacher sign-in).');
        else toast('✅ All ' + done + ' private 3D pupil heads uploaded to Supabase!');
      });
    },
    _compose: compose
  };
  root.PupilAvatars = api;

  /* Faces live only in the teacher-locked cloud rows. If the board loaded them while it was still locked
     (or after its sign-in ran out) the cloud returned nothing and every pupil showed a "?" head.
     When the teacher unlocks, load the faces and looks again and redraw. Nothing is kept in browser storage. */
  function refreshAfterUnlock(tries) {
    if (state === 'idle') return;                       // never loaded yet: the normal first load will read them
    if (state === 'loading') {                          // a load is running: look again when it is done
      if ((tries || 0) < 8) setTimeout(function () { refreshAfterUnlock((tries || 0) + 1); }, 1500);
      return;
    }
    var ids = Object.keys(data.approved || {});
    var missing = ids.filter(function (id) { return !heads[id]; });
    if (!missing.length && !Object.keys(composedDefault).length) return;
    composedDefault = {}; pendingDefault = {};
    Object.keys(composedEmotion).forEach(function (k) { delete composedEmotion[k]; });
    state = 'idle';
    load();
  }
  // Disabled: production never fetches local _tmp/ paths. Teacher uses 1-click Import Pixar Portrait Bundle instead.
  function autoSyncLocalDevNewHeads() { return Promise.resolve(); }
  api.refreshFaces = function () { refreshAfterUnlock(0); };
  try {
    root.addEventListener('eaa:teacher-unlocked', function (e) {
      if (e && e.detail && e.detail.offline) return;   // offline unlock: the cloud is paused, nothing new to read
      setTimeout(function () { refreshAfterUnlock(0); }, 700);
    });
  } catch (e) { /* no window events (tests) */ }

  if (on()) { setTimeout(function () { if (state === 'idle') load(); }, 1500); }
})(typeof window !== 'undefined' ? window : this);
