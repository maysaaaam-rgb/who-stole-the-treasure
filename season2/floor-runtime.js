/**
 * ENGLISH ADVENTURE ACADEMY — SEASON 2 LANTERN FLOOR RUNTIME (season2/floor-runtime.js)
 *
 * Single deep module shared by `season2/floor.html` and `season2/floor-homework.html`:
 *   1. FloorScoring: `calcFairXp`, `deduplicateSubmissions`, `applyCoChampionLock`, `rankEntries`
 *   2. FloorAvatarCache: unified `normTr` keys (with legacy `normSlug` fallback) + 3/4 portrait cropper
 *   3. FloorHost: `isTeacherSession`, `readMasterSnapshot`, `createStandaloneHost`, script loader, GAS retry fetch
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.FloorRuntime = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var AV_CACHE_KEY = 'eaa_floor_av_cache_v3';
  var MASTER_STORE_KEY = 'eaa_master_school_v6';
  var INBOX_KEY = 'eaa_games_points_inbox';
  var DONE_KEY = 'eaa_games_points_done_v1';
  var CO_CHAMPION_IDS = { 'student-3a-206': true, 'student-3a-209': true };

  function defaultLocalStorage() {
    try { return (root && root.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null); } catch (e) { return null; }
  }
  function defaultSessionStorage() {
    try { return (root && root.sessionStorage) || (typeof sessionStorage !== 'undefined' ? sessionStorage : null); } catch (e) { return null; }
  }

  function normTr(s) {
    return String(s || '')
      .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
      .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ş/g, 's').replace(/ş/g, 's')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c')
      .replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u')
      .toLowerCase().trim();
  }

  function normSlug(s) {
    return normTr(s).replace(/[^a-z0-9]+/g, '');
  }

  function classCodeOf(c) {
    var m = /([34][ab])/i.exec(String((c && c.id) || '') + ' ' + String((c && c.name) || ''));
    return m ? m[1].toUpperCase() : normSlug((c && c.name) || 'demo').toUpperCase();
  }

  /* ───────────────────────── 1. FloorScoring ───────────────────────── */
  function calcFairXp(spoken, studied) {
    var sp = Math.max(0, Number(spoken) || 0);
    var wd = Math.max(0, Number(studied) || 0);
    return (sp * 2) + Math.max(0, wd - sp);
  }

  function createEmptyAvatarCache() {
    return { byId: {}, byExact: {}, byFirst: {} };
  }

  function loadAvatarCache(storage) {
    var st = storage || defaultLocalStorage();
    if (!st) return createEmptyAvatarCache();
    try {
      var raw = JSON.parse(st.getItem(AV_CACHE_KEY) || '{}') || {};
      return {
        byId: Object.assign({}, raw.byId || {}),
        byExact: Object.assign({}, raw.byExact || {}),
        byFirst: Object.assign({}, raw.byFirst || {})
      };
    } catch (e) {
      return createEmptyAvatarCache();
    }
  }

  function saveAvatarCache(cache, storage) {
    var st = storage || defaultLocalStorage();
    if (!st || !cache) return false;
    try {
      st.setItem(AV_CACHE_KEY, JSON.stringify({
        byId: cache.byId || {},
        byExact: cache.byExact || {},
        byFirst: cache.byFirst || {}
      }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function mergeAvatarCaches(base, extra) {
    var a = base || createEmptyAvatarCache();
    var b = extra || createEmptyAvatarCache();
    return {
      byId: Object.assign({}, a.byId || {}, b.byId || {}),
      byExact: Object.assign({}, a.byExact || {}, b.byExact || {}),
      byFirst: Object.assign({}, a.byFirst || {}, b.byFirst || {})
    };
  }

  function putAvatarCacheEntry(cache, item) {
    if (!cache || !item || !item.dataUrl) return;
    if (!cache.byId) cache.byId = {};
    if (!cache.byExact) cache.byExact = {};
    if (!cache.byFirst) cache.byFirst = {};
    var c = String(item.cls || '').toUpperCase();
    if (item.studentId) cache.byId[String(item.studentId)] = item.dataUrl;
    var fullN = normTr(item.fullName || item.firstName || '');
    var firstN = normTr(item.firstName || (fullN.split(/\s+/)[0] || ''));
    if (c && fullN) cache.byExact[c + '|' + fullN] = item.dataUrl;
    if (c && firstN) cache.byFirst[c + '|' + firstN] = item.dataUrl;
  }

  function lookupAvatar(cache, query) {
    if (!cache || !query) return '';
    var c = String(query.cls || '').toUpperCase();
    var sid = String(query.studentId || '').trim();
    if (sid && cache.byId && cache.byId[sid]) return cache.byId[sid];
    var fullN = normTr(query.fullName || query.firstName || '');
    var firstN = normTr(query.firstName || (fullN.split(/\s+/)[0] || ''));
    var fullSlug = normSlug(query.fullName || query.firstName || '');
    var firstSlug = normSlug(query.firstName || (fullN.split(/\s+/)[0] || ''));
    if (c && cache.byExact) {
      if (fullN && cache.byExact[c + '|' + fullN]) return cache.byExact[c + '|' + fullN];
      if (fullSlug && cache.byExact[c + '|' + fullSlug]) return cache.byExact[c + '|' + fullSlug];
    }
    if (c && cache.byFirst) {
      if (firstN && cache.byFirst[c + '|' + firstN]) return cache.byFirst[c + '|' + firstN];
      if (firstSlug && cache.byFirst[c + '|' + firstSlug]) return cache.byFirst[c + '|' + firstSlug];
    }
    return '';
  }

  function deduplicateSubmissions(rawRows, avatarMaps, liveAv) {
    var rows = Array.isArray(rawRows) ? rawRows : [];
    var primaryAv = liveAv || createEmptyAvatarCache();
    var fallbackAv = avatarMaps || createEmptyAvatarCache();
    var byPupil = {};
    var orderKeys = [];

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r) continue;
      var ts = String(r.ts || '');
      var cls = String(r.cls || '').toUpperCase();
      if (!/^[34][AB]$/.test(cls)) continue;
      var fn = String(r.firstName || '').trim();
      if (!fn) continue;
      var normFull = normTr(fn);
      var firstTok = normFull.split(/\s+/)[0] || normFull;
      var sid = String(r.studentId || '').trim();
      var sp = Math.max(0, Number(r.spokenCount) || 0);
      var wd = Math.max(0, Number(r.wordsStudied) || 0);
      var txp = Math.max(Number(r.trainingXp) || 0, calcFairXp(sp, wd));
      var query = { studentId: sid, cls: cls, fullName: fn, firstName: firstTok };
      var av = lookupAvatar(primaryAv, query) || lookupAvatar(fallbackAv, query) || r.avatarDataUrl || '';

      var key = sid ? (cls + '|id:' + sid) : (cls + '|nm:' + normFull);
      if (!byPupil[key]) {
        var parts = normFull.split(/\s+/);
        var lastInit = parts.length > 1 ? parts[parts.length - 1][0] : '';
        for (var k = 0; k < orderKeys.length; k++) {
          var ex = byPupil[orderKeys[k]];
          if (ex.cls !== cls) continue;
          if (sid && ex.studentId && sid === ex.studentId) { key = orderKeys[k]; break; }
          var exNorm = normTr(ex.firstName);
          var exParts = exNorm.split(/\s+/);
          var exInit = exParts.length > 1 ? exParts[exParts.length - 1][0] : '';
          var prefixMatch = firstTok.length >= 3 && exParts[0].length >= 3 && lastInit && lastInit === exInit &&
            (exParts[0].indexOf(firstTok) === 0 || firstTok.indexOf(exParts[0]) === 0);
          if (exNorm === normFull || prefixMatch) {
            key = orderKeys[k];
            break;
          }
        }
      }

      if (!byPupil[key]) {
        orderKeys.push(key);
        byPupil[key] = {
          ts: ts,
          cls: cls,
          firstName: fn,
          studentId: sid,
          c1Id: r.c1Id || '',
          c2Id: r.c2Id || '',
          c3Id: r.c3Id || '',
          bestDuelScore: Number(r.duelScore != null ? r.duelScore : r.bestDuelScore) || 0,
          bestStreak: Number(r.bestStreak) || 0,
          spokenCount: sp,
          wordsStudied: wd,
          trainingXp: txp,
          avatarDataUrl: av
        };
      } else {
        var cur = byPupil[key];
        if (sid && !cur.studentId) { cur.studentId = sid; cur.firstName = fn; }
        if (fn.length > cur.firstName.length && cur.studentId === sid) cur.firstName = fn;
        cur.spokenCount = Math.max(cur.spokenCount, sp);
        cur.wordsStudied = Math.max(cur.wordsStudied, wd);
        cur.trainingXp = Math.max(cur.trainingXp, txp);
        cur.bestDuelScore = Math.max(cur.bestDuelScore, Number(r.duelScore != null ? r.duelScore : r.bestDuelScore) || 0);
        cur.bestStreak = Math.max(cur.bestStreak, Number(r.bestStreak) || 0);
        if (r.c1Id) cur.c1Id = r.c1Id;
        if (r.c2Id) cur.c2Id = r.c2Id;
        if (r.c3Id) cur.c3Id = r.c3Id;
        var hasIdMatch = !!(sid && ((primaryAv.byId && primaryAv.byId[sid] === av) || (fallbackAv.byId && fallbackAv.byId[sid] === av)));
        if (av && (!cur.avatarDataUrl || hasIdMatch)) cur.avatarDataUrl = av;
        if (ts > cur.ts) cur.ts = ts;
      }
    }

    return orderKeys.map(function (k) { return byPupil[k]; });
  }

  function applyCoChampionLock(entries, coChampionIds) {
    var list = (Array.isArray(entries) ? entries : []).map(function (e) { return Object.assign({}, e); });
    var coMap = coChampionIds || CO_CHAMPION_IDS;
    var coPeakXp = 0;
    var coPeakSpoken = 0;
    for (var i = 0; i < list.length; i++) {
      var sid = list[i].studentId || (list[i].kid && list[i].kid.id);
      if (sid && coMap[sid]) {
        var xp = Number(list[i].trainingXp != null ? list[i].trainingXp : list[i].rawXp) || 0;
        var sp = Number(list[i].spokenCount != null ? list[i].spokenCount : list[i].spoken) || 0;
        if (xp > coPeakXp) coPeakXp = xp;
        if (sp > coPeakSpoken) coPeakSpoken = sp;
      }
    }
    if (coPeakXp > 0) {
      for (var j = 0; j < list.length; j++) {
        var sid2 = list[j].studentId || (list[j].kid && list[j].kid.id);
        if (sid2 && coMap[sid2]) {
          if (list[j].trainingXp != null) list[j].trainingXp = coPeakXp;
          if (list[j].rawXp != null) list[j].rawXp = coPeakXp;
          if (list[j].spokenCount != null) list[j].spokenCount = coPeakSpoken;
          if (list[j].spoken != null) list[j].spoken = coPeakSpoken;
        }
      }
    }
    return list;
  }

  function rankEntries(entries, coChampionIds) {
    var coMap = coChampionIds || CO_CHAMPION_IDS;
    var scoreOf = function (p) { return Number(p.trainingXp != null ? p.trainingXp : p.rawXp) || 0; };
    var spokenOf = function (p) { return Number(p.spokenCount != null ? p.spokenCount : p.spoken) || 0; };
    var idOf = function (p) { return p.studentId || (p.kid && p.kid.id) || ''; };

    var sorted = (Array.isArray(entries) ? entries : []).slice().sort(function (a, b) {
      var diff = scoreOf(b) - scoreOf(a);
      if (diff !== 0) return diff;
      var sDiff = spokenOf(b) - spokenOf(a);
      if (sDiff !== 0) return sDiff;
      if (coMap[idOf(a)] && coMap[idOf(b)]) {
        return String(a.firstName || a.displayName || '').localeCompare(String(b.firstName || b.displayName || ''));
      }
      return (Number(b.bestDuelScore) || 0) - (Number(a.bestDuelScore) || 0);
    });

    var lastRank = 0;
    return sorted.map(function (item, idx) {
      var r = (idx > 0 && scoreOf(item) === scoreOf(sorted[idx - 1]))
        ? lastRank
        : (idx === 0 ? 1 : lastRank + 1);
      lastRank = r;
      return Object.assign({}, item, { rank: r, schoolRank: r });
    });
  }

  /* ───────────────────────── 2. Portrait Cropper ───────────────────────── */
  function autoCropPortraitDataUrl(src) {
    return new Promise(function (resolve) {
      if (!src || typeof Image === 'undefined' || typeof document === 'undefined') return resolve('');
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () {
        try {
          var w = im.naturalWidth || 128;
          var h = im.naturalHeight || 128;
          var tmp = document.createElement('canvas');
          tmp.width = w; tmp.height = h;
          var tc = tmp.getContext('2d');
          tc.drawImage(im, 0, 0);
          var sx = 0, sy = 0, sw = w, sh = h;
          try {
            var px = tc.getImageData(0, 0, w, h).data;
            var minX = w, minY = h, maxX = 0, maxY = 0, hit = false;
            for (var y = 0; y < h; y += 2) {
              for (var x = 0; x < w; x += 2) {
                if (px[(y * w + x) * 4 + 3] > 24) {
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                  hit = true;
                }
              }
            }
            if (hit && maxX > minX && maxY > minY) {
              var pad = Math.round(Math.max(w, h) * 0.025);
              sx = Math.max(0, minX - pad);
              sy = Math.max(0, minY - pad);
              sw = Math.min(w - sx, (maxX - minX) + pad * 2);
              var fullSh = Math.min(h - sy, (maxY - minY) + pad * 2);
              sh = (fullSh > sw * 1.32) ? Math.round(fullSh * 0.74) : fullSh;
            }
          } catch (eCrop) {}
          var SZ = 160;
          var cv = document.createElement('canvas');
          cv.width = SZ; cv.height = SZ;
          var cx = cv.getContext('2d');
          var sc = Math.max(SZ / sw, SZ / sh);
          if (sw * sc > SZ * 1.18) sc = Math.min(SZ / sw, SZ / sh);
          var dw = sw * sc, dh = sh * sc;
          cx.drawImage(im, sx, sy, sw, sh, (SZ - dw) / 2, 0, dw, dh);
          var out = cv.toDataURL('image/webp', 0.78);
          if (out.length >= 44000) out = cv.toDataURL('image/webp', 0.64);
          resolve(out.length < 46000 ? out : '');
        } catch (e) { resolve(''); }
      };
      im.onerror = function () { resolve(''); };
      im.src = src;
    });
  }

  /* ───────────────────────── 3. FloorHost & Network Helpers ───────────────────────── */
  function isTeacherSession(opts) {
    var o = opts || {};
    var sStore = o.sessionStorage || defaultSessionStorage();
    var lStore = o.storage || defaultLocalStorage();
    try {
      if (sStore && sStore.getItem('eaa_auth_unlocked') === 'true') return true;
      if (lStore && lStore.getItem('eaa_device_trust_v2') === 'trusted' && lStore.getItem('eaa_explicit_locked_v2') !== '1') return true;
      if (lStore && typeof lStore.length === 'number') {
        for (var i = 0; i < lStore.length; i++) {
          var k = lStore.key(i) || '';
          if (/^sb-.*-auth-token$/i.test(k) && lStore.getItem(k)) return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function readMasterSnapshot(storage, cloudMirror) {
    var st = storage || defaultLocalStorage();
    var base = {};
    try {
      var raw = st ? st.getItem(MASTER_STORE_KEY) : null;
      base = raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) { base = {}; }
    var cm = cloudMirror || {};
    if (cm.classes && cm.classes.length) base.classes = cm.classes;
    if (cm.students && cm.students.length) base.students = cm.students;
    if (cm.xpTransactions && cm.xpTransactions.length) {
      var locTx = Array.isArray(base.xpTransactions) ? base.xpTransactions : [];
      var seenTx = {};
      var mergedTx = [];
      cm.xpTransactions.concat(locTx).forEach(function (t) {
        if (!t) return;
        var tid = String(t.id || '');
        if (tid && seenTx[tid]) return;
        if (tid) seenTx[tid] = 1;
        mergedTx.push(t);
      });
      base.xpTransactions = mergedTx;
    }
    return base;
  }

  function createStandaloneHost(opts) {
    var o = opts || {};
    var storage = o.storage || defaultLocalStorage();
    var cloudMirror = o.cloudMirror || {};
    var queueXp = typeof o.queueXp === 'function' ? o.queueXp : function () { return { success: false }; };

    return {
      get state() { return readMasterSnapshot(storage, cloudMirror); },
      getClasses: function () {
        var d = readMasterSnapshot(storage, cloudMirror);
        return Array.isArray(d.classes) ? d.classes : [];
      },
      getActiveClass: function () {
        var listNow = this.getClasses().filter(function (x) {
          return x && !x.archived && x.grade !== 'System' && x.grade !== 'Sync';
        });
        var actId = '';
        try { actId = (storage && storage.getItem('adventure_active_class')) || readMasterSnapshot(storage, cloudMirror).activeClassId || ''; } catch (e) {}
        return listNow.filter(function (x) { return x.id === actId; })[0] || listNow[0] || null;
      },
      getStudentsByClass: function (cid) {
        var d = readMasterSnapshot(storage, cloudMirror);
        var sArr = Array.isArray(d.students) ? d.students : [];
        return sArr.filter(function (s) { return s && (s.classId === cid || s.class_id === cid); });
      },
      getStudent: function (sid) {
        var d = readMasterSnapshot(storage, cloudMirror);
        var sArr = Array.isArray(d.students) ? d.students : [];
        for (var j = 0; j < sArr.length; j++) { if (sArr[j] && sArr[j].id === sid) return sArr[j]; }
        return null;
      },
      getMonsterProfile: function (sid) {
        var st = this.getStudent(sid);
        if (st && st.monsterProfile && typeof st.monsterProfile === 'object') return st.monsterProfile;
        var d = readMasterSnapshot(storage, cloudMirror);
        var mp = d.monsterProfiles;
        if (Array.isArray(mp)) {
          for (var j = 0; j < mp.length; j++) { if (mp[j] && (mp[j].studentId === sid || mp[j].id === sid)) return mp[j]; }
        } else if (mp && typeof mp === 'object' && mp[sid]) {
          return mp[sid];
        }
        return (st && st.monster_customization) || null;
      },
      getStudentInventory: function (sid) {
        var d = readMasterSnapshot(storage, cloudMirror);
        if (d.studentInventories && Array.isArray(d.studentInventories[sid])) return d.studentInventories[sid];
        if (Array.isArray(d.studentInventory)) return d.studentInventory.filter(function (x) { return x && x.studentId === sid; });
        return [];
      },
      calculateMonsterState: function (sid) {
        var st = this.getStudent(sid);
        var xp = Number((st && (st.totalXP || st.xp)) || 0) + Number((st && st.archivedXP) || 0);
        var lv = Math.max(7, Math.min(10, Math.floor(xp / 100) + 1));
        return { level: lv, currentLevel: lv, highestUnlockedLevel: lv };
      },
      getXPTransactions: function (sid, includeVoided) {
        var d = readMasterSnapshot(storage, cloudMirror);
        var txs = Array.isArray(d.xpTransactions) ? d.xpTransactions : [];
        var out = txs.filter(function (t) {
          var tSid = t && (t.studentId || t.student_id);
          if (!t || tSid !== sid) return false;
          if (!includeVoided && (t.voided || t.status === 'voided')) return false;
          return true;
        });
        try {
          var doneMap = {};
          var doneRaw = storage ? storage.getItem(DONE_KEY) : null;
          (doneRaw ? JSON.parse(doneRaw) : []).forEach(function (id) { doneMap[id] = 1; });
          var inboxRaw = storage ? storage.getItem(INBOX_KEY) : null;
          (inboxRaw ? JSON.parse(inboxRaw) : []).forEach(function (entry) {
            if (!entry || entry.studentId !== sid || entry.done || doneMap[entry.id]) return;
            var txId = 'tx_' + entry.id;
            if (out.some(function (t) { return t.id === txId || t.sourceId === entry.id || t.source_id === entry.id; })) return;
            var iso = new Date(entry.ts || Date.now()).toISOString();
            out.push({
              id: txId,
              sourceId: entry.id,
              studentId: sid,
              amount: Number(entry.amount) || 0,
              points: Number(entry.amount) || 0,
              reason: entry.reason || 'Lantern Floor',
              date: iso.slice(0, 10),
              timestamp: iso,
              status: 'active',
              pendingInbox: true
            });
          });
        } catch (eIn) {}
        return out;
      },
      giveXP: function (sid, amount, reason, source, optsIn) {
        return queueXp(sid, amount, reason, optsIn);
      }
    };
  }

  var _scriptPromises = Object.create(null);
  function loadScriptOnce(url) {
    if (typeof document === 'undefined') return Promise.resolve(false);
    if (_scriptPromises[url]) return _scriptPromises[url];
    var p = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.setAttribute('data-eaa-floor-src', url);
      s.onload = function () { resolve(true); };
      s.onerror = function () {
        if (s.parentNode) s.parentNode.removeChild(s);
        delete _scriptPromises[url];
        resolve(false);
      };
      document.head.appendChild(s);
    });
    _scriptPromises[url] = p;
    return p;
  }

  var _cloudStackPromise = null;
  var _avatarCorePromise = null;
  function loadTeacherAvatarStack(opts) {
    var o = opts || {};
    if (typeof window !== 'undefined') {
      window.EAA_AVATAR_BASE = o.avatarBase || '../assets/avatars/';
      window.EAA_HIDE_MONSTERS = true;
    }
    var wantCloud = o.includeCloud !== false && (typeof navigator === 'undefined' || navigator.onLine !== false);
    var cloudStep = Promise.resolve(true);
    if (wantCloud) {
      if (!_cloudStackPromise) {
        _cloudStackPromise = loadScriptOnce('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')
          .then(function (ok1) { return loadScriptOnce('../js/xp-ledger.js?v=20261220m1').then(function (ok2) { return ok1 && ok2; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/supabase-config.js?v=20261216audit1').then(function (ok) { return okPrev && ok; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/supabase-client.js?v=20261220m6').then(function (ok) { return okPrev && ok; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/cloud-document.js?v=20261220_1257').then(function (ok) { return okPrev && ok; }); })
          .then(function (allOk) {
            if (!allOk) _cloudStackPromise = null;
            return allOk;
          });
      }
      cloudStep = _cloudStackPromise;
    }
    return cloudStep.then(function () {
      if (!_avatarCorePromise) {
        _avatarCorePromise = loadScriptOnce('../js/pupil-progression.js?v=20261220_1257')
          .then(function (ok1) { return loadScriptOnce('../js/pupil-ranks.js?v=20261220m3').then(function (ok2) { return ok1 && ok2; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/monster-pets.js?v=20261216shop3').then(function (ok) { return okPrev && ok; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/monster-outfits.js?v=3').then(function (ok) { return okPrev && ok; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/pupil-avatars-catalog.js?v=20261220m7').then(function (ok) { return okPrev && ok; }); })
          .then(function (okPrev) { return loadScriptOnce('../js/pupil-avatars.js?v=20261220m7').then(function (ok) { return okPrev && ok; }); })
          .then(function (allOk) {
            if (!allOk) _avatarCorePromise = null;
            return allOk;
          });
      }
      return _avatarCorePromise;
    });
  }

  function fetchGasJson(url, retries, waitMs) {
    var left = retries == null ? 3 : retries;
    var delay = waitMs || 240;
    return new Promise(function (resolve) {
      function attempt(n) {
        fetch(url, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (txt) {
          try {
            resolve(JSON.parse(txt));
          } catch (err) {
            if (n > 0) setTimeout(function () { attempt(n - 1); }, delay * (left - n + 1));
            else resolve(null);
          }
        }).catch(function () {
          if (n > 0) setTimeout(function () { attempt(n - 1); }, delay * (left - n + 1));
          else resolve(null);
        });
      }
      attempt(left);
    });
  }

  /* ───────────────────────── 6. Unified Floor XP Handoff ───────────────────────── */
  function queueFloorXp(opts) {
    opts = opts || {};
    var amt = Math.round(Number(opts.amount) || 0);
    var studentId = String(opts.studentId || '').trim();
    if (!studentId || amt <= 0) return { success: false };
    var id = String(opts.id || ('gxp_floor_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) + '_' + studentId));
    var inbox = opts.inbox || (typeof window !== 'undefined' && window.EAAGameXpInbox);
    if (!inbox || typeof inbox.enqueueGameXp !== 'function') return { success: false };
    try {
      var res = inbox.enqueueGameXp({
        id: id,
        studentId: studentId,
        classId: opts.classId || '',
        amount: amt,
        reason: opts.reason || 'Lantern Floor',
        gameTitle: 'Lantern Floor',
        icon: opts.icon || '🏮'
      });
      if (!res || !res.queued) return { success: true, duplicate: true, id: id };
      var AS = opts.supabase || (typeof window !== 'undefined' && window.AdventureSupabase);
      if (AS && typeof AS.saveXPTransaction === 'function' && AS.client && AS.client.auth) {
        AS.client.auth.getSession().then(function (sr) {
          if (sr && sr.data && sr.data.session) {
            AS.saveXPTransaction({
              id: 'tx_' + id,
              studentId: studentId,
              amount: amt,
              reason: opts.reason || 'Lantern Floor',
              category: 'positive',
              icon: opts.icon || '🏮',
              date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              timestamp: new Date().toISOString(),
              source: 'Games Collection',
              sourceId: id,
              classId: opts.classId || null,
              status: 'active'
            }).catch(function () {});
          }
        }).catch(function () {});
      }
      return { success: true, queued: true, id: id };
    } catch (e) {
      return { success: false };
    }
  }

  return {
    AV_CACHE_KEY: AV_CACHE_KEY,
    MASTER_STORE_KEY: MASTER_STORE_KEY,
    CO_CHAMPION_IDS: CO_CHAMPION_IDS,
    normTr: normTr,
    normSlug: normSlug,
    classCodeOf: classCodeOf,
    calcFairXp: calcFairXp,
    createEmptyAvatarCache: createEmptyAvatarCache,
    loadAvatarCache: loadAvatarCache,
    saveAvatarCache: saveAvatarCache,
    mergeAvatarCaches: mergeAvatarCaches,
    putAvatarCacheEntry: putAvatarCacheEntry,
    lookupAvatar: lookupAvatar,
    deduplicateSubmissions: deduplicateSubmissions,
    applyCoChampionLock: applyCoChampionLock,
    rankEntries: rankEntries,
    autoCropPortraitDataUrl: autoCropPortraitDataUrl,
    isTeacherSession: isTeacherSession,
    readMasterSnapshot: readMasterSnapshot,
    createStandaloneHost: createStandaloneHost,
    loadScriptOnce: loadScriptOnce,
    loadTeacherAvatarStack: loadTeacherAvatarStack,
    fetchGasJson: fetchGasJson,
    queueFloorXp: queueFloorXp
  };
});
