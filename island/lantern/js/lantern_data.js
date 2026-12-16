/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Production Data Adapter (schoolStore + Supabase + localStorage)
   island/lantern/js/lantern_data.js
   Exports: window.LanternData
   Every Camp Plaza screen reads & writes ONLY through these 11 functions.
   Demo fallback uses safe placeholders (zero real pupil names per AGENTS.md §8).
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var Q = new URLSearchParams(root.location ? (root.location.search || '') : '');
  var GRADE = Q.get('grade') === '3' ? 3 : 4;
  var CH1_FORCE_DONE = Q.get('ch1done') === '1';
  var STUDENT_ID = Q.get('student') || '';
  var LS_KEY = 'eaa_lantern_island_v2';
  var WALL_QUEUE_KEY = 'eaa_lantern_wall_queue_v1';

  /* Connect to host platform schoolStore if opened from the platform */
  function hostWin() {
    var c = [];
    try { c.push(root.parent); } catch (e) {}
    try { c.push(root.opener); } catch (e) {}
    try { c.push(root.top); } catch (e) {}
    for (var i = 0; i < c.length; i++) {
      try { if (c[i] && c[i] !== root && c[i].schoolStore && typeof c[i].schoolStore.getClasses === 'function') return c[i]; } catch (e) {}
    }
    return root.schoolStore ? root : null;
  }
  function hostStore() { var w = hostWin(); return w ? w.schoolStore : null; }

  var state = {
    coins: 240,
    owned: ['team-scarf'],
    equipped: { scarf: 'team-scarf', hat: '', bag: '', accessory: '' },
    mysteryOpenedThisWeek: false,
    chDone: { 1: CH1_FORCE_DONE, 2: false },
    hwAwarded: {},
    hwCompleted: {},
    spellingSolved: 0,
    sessionPoints: 0,
    bestStreak: 0,
    homework: [
      { id: 'hw-1', title: 'Light 5 Lanterns on Lantern Island', due: 'This Week', done: false },
      { id: 'hw-2', title: 'Meet Captain Billy & Silver on the Loop', due: 'This Week', done: false },
      { id: 'hw-3', title: 'Spell 3 Unit 5 Words with Letter Tiles', due: 'Friday', done: false }
    ],
    wallPosts: []
  };

  /* Hydrate persisted state from localStorage */
  (function loadPersisted() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (typeof raw.coins === 'number') state.coins = raw.coins;
        if (Array.isArray(raw.owned)) state.owned = raw.owned;
        if (raw.equipped && typeof raw.equipped === 'object') Object.assign(state.equipped, raw.equipped);
        if (typeof raw.mysteryOpenedThisWeek === 'boolean') state.mysteryOpenedThisWeek = raw.mysteryOpenedThisWeek;
        if (raw.chDone && typeof raw.chDone === 'object') Object.assign(state.chDone, raw.chDone);
        if (raw.hwAwarded && typeof raw.hwAwarded === 'object') state.hwAwarded = raw.hwAwarded;
        if (raw.hwCompleted && typeof raw.hwCompleted === 'object') state.hwCompleted = raw.hwCompleted;
        if (typeof raw.spellingSolved === 'number') state.spellingSolved = raw.spellingSolved;
        if (Array.isArray(raw.doneHw)) {
          state.homework.forEach(function (h) { if (raw.doneHw.indexOf(h.id) >= 0) h.done = true; });
        }
      }
      if (CH1_FORCE_DONE) state.chDone[1] = true;
    } catch (e) {}
  })();

  function persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        coins: state.coins,
        owned: state.owned,
        equipped: state.equipped,
        mysteryOpenedThisWeek: state.mysteryOpenedThisWeek,
        chDone: state.chDone,
        hwAwarded: state.hwAwarded,
        hwCompleted: state.hwCompleted,
        spellingSolved: state.spellingSolved,
        doneHw: state.homework.filter(function (h) { return h.done; }).map(function (h) { return h.id; })
      }));
    } catch (e) {}
  }

  var SHOP_CATALOG = [
    { id: 'team-scarf',    name: 'Team Scarf',          cat: 'clothes',   price: 0,   icon: '🧣', img: '../assets/store/items/cs-star-badge.webp',     slot: 'scarf' },
    { id: 'team-cape',     name: 'Team Adventure Cape', cat: 'clothes',   price: 60,  icon: '🦸', img: '../assets/store/items/cs-fairy-wings.webp',    slot: 'cape' },
    { id: 'hat-explorer',  name: 'Explorer Hat',        cat: 'hats',      price: 50,  icon: '👒', img: '../assets/store/items/cs-knight-armor.webp',   slot: 'hat' },
    { id: 'hat-crown',     name: 'Champion Crown',      cat: 'hats',      price: 90,  icon: '👑', img: '../../season2/art/r_class_champion.webp',      slot: 'hat' },
    { id: 'bag-adventure', name: 'Explorer Pack',       cat: 'bags',      price: 70,  icon: '🎒', img: '../../season2/art/r_season2_emblem.webp',      slot: 'bag' },
    { id: 'mystery-box',   name: 'Weekly Mystery Box',  cat: 'mystery',   price: 45,  icon: '🎁', img: '../../season2/art/o_mystery_box.webp',         slot: 'mystery', weeklyLimit: 1 },
    { id: 'prize-sticker', name: 'Gold Star Sticker',   cat: 'realprize', price: 80,  icon: '🌟', img: '../../season2/art/r_s1_gold.webp',             slot: 'prize', realPrize: true, note: 'Your teacher will give this!' },
    { id: 'prize-pencil',  name: 'Adventure Pencil',    cat: 'realprize', price: 110, icon: '✏️', img: '../assets/store/items/cs-star-badge.webp',     slot: 'prize', realPrize: true, note: 'Your teacher will give this!' }
  ];

  var SQUAD_META = [
    { name: 'Pink Squad · Emberwing',    shortName: 'Pink',   team: 'pink',   icon: '🔥' },
    { name: 'Blue Squad · Aquafind',     shortName: 'Blue',   team: 'blue',   icon: '💧' },
    { name: 'Yellow Squad · Sparktail',  shortName: 'Yellow', team: 'yellow', icon: '⚡' },
    { name: 'Green Squad · Florasprout', shortName: 'Green',  team: 'green',  icon: '🌿' }
  ];

  function buildLiveScoreboard() {
    var st = hostStore(), w = hostWin();
    if (!st || typeof st.getActiveClass !== 'function') return null;
    try {
      var cls = st.getActiveClass();
      if (!cls) return null;
      var kids = (st.getStudentsByClass ? st.getStudentsByClass(cls.id) : []).filter(function (s) { return s && !s.archived; });
      var groups = (st.getGroups ? st.getGroups(cls.id) : []) || [];
      var teamKeyMap = { pink: 0, blue: 1, yellow: 2, green: 3 };
      var teamTotals = [0, 0, 0, 0];
      var studentTeam = {};
      groups.forEach(function (grp, gi) {
        var tk = String(grp && (grp.color || grp.id || grp.name || '')).toLowerCase();
        var tIdx = teamKeyMap[tk] != null ? teamKeyMap[tk] : (gi % 4);
        if (st.getGroupTotalXP) {
          teamTotals[tIdx] += Number(st.getGroupTotalXP(grp.id)) || 0;
        }
        (grp.studentIds || []).forEach(function (sid) { studentTeam[sid] = ['pink', 'blue', 'yellow', 'green'][tIdx]; });
      });
      var scored = kids.map(function (s, idx) {
        var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {};
        var pts = (w.EAASeason && w.EAASeason.boardXP) ? w.EAASeason.boardXP(s, m) : (Number(m.totalXP != null ? m.totalXP : s.xp) || 0);
        var tm = studentTeam[s.id] || ['pink', 'blue', 'yellow', 'green'][idx % 4];
        if (!groups.length && teamKeyMap[tm] != null) teamTotals[teamKeyMap[tm]] += pts;
        return { id: s.id, name: firstNameOnly(s, w), team: tm, avatar: '🏮', points: pts };
      }).sort(function (a, b) { return b.points - a.points; });

      var teams = SQUAD_META.map(function (meta, idx) {
        return Object.assign({}, meta, { points: teamTotals[idx] || 0 });
      });
      var allClasses = (st.getClasses ? st.getClasses() : []).filter(function (c) { return c && !c.archived; });
      var classes = allClasses.map(function (c) {
        var cKids = (st.getStudentsByClass ? st.getStudentsByClass(c.id) : []).filter(function (s) { return s && !s.archived; });
        var cSum = cKids.reduce(function (acc, s) {
          var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {};
          return acc + ((w.EAASeason && w.EAASeason.boardXP) ? w.EAASeason.boardXP(s, m) : (Number(m.totalXP != null ? m.totalXP : s.xp) || 0));
        }, 0);
        return { name: c.name || c.id, points: cSum };
      });
      var meIdx = STUDENT_ID ? scored.findIndex(function (x) { return x.id === STUDENT_ID; }) : -1;
      var myEntry = meIdx >= 0 ? scored[meIdx] : null;
      var weeklyTotal = teamTotals.reduce(function (a, b) { return a + b; }, 0);
      return {
        practiceMode: false,
        classId: cls.id,
        season: {
          name: 'Season 2 · Lantern Cup',
          weekNum: 4,
          totalWeeks: 8,
          weeklyGoal: Math.max(120, weeklyTotal + 40),
          weeklyEarned: weeklyTotal,
          sessionPoints: state.sessionPoints,
          bestStreak: state.bestStreak
        },
        teams: teams,
        classes: classes,
        topPupils: scored.slice(0, 5),
        mostImproved: [],
        myPlace: { name: 'You', place: meIdx >= 0 ? (meIdx + 1) : 1, points: myEntry ? myEntry.points : state.sessionPoints }
      };
    } catch (e) { return null; }
  }

  function getScoreboard(classId) {
    var live = buildLiveScoreboard();
    if (live) return live;
    var emptyTeams = SQUAD_META.map(function (meta) {
      return Object.assign({}, meta, { points: meta.team === String(Q.get('team') || 'yellow').toLowerCase() ? state.sessionPoints : 0 });
    });
    return {
      practiceMode: true,
      classId: classId || ('grade-' + GRADE),
      season: {
        name: 'Practice Mode',
        weekNum: 1,
        totalWeeks: 1,
        weeklyGoal: 120,
        weeklyEarned: state.sessionPoints,
        sessionPoints: state.sessionPoints,
        bestStreak: state.bestStreak
      },
      teams: emptyTeams,
      classes: [],
      topPupils: [],
      mostImproved: [],
      myPlace: { name: 'You', place: 1, points: state.sessionPoints }
    };
  }

  function getSeason2Status(myTeam) {
    var teamKey = String(myTeam || Q.get('team') || 'yellow').toLowerCase();
    var sb = getScoreboard();
    var sorted = sb.teams.slice().sort(function (a, b) { return b.points - a.points; });
    var myRank = 1;
    var mySquad = sorted[0];
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i].team === teamKey) {
        myRank = i + 1;
        mySquad = sorted[i];
        break;
      }
    }
    var s = sb.season;
    return {
      practiceMode: !!sb.practiceMode,
      name: s.name,
      weekNum: s.weekNum,
      totalWeeks: s.totalWeeks,
      weeklyGoal: s.weeklyGoal,
      weeklyEarned: s.weeklyEarned,
      weeklyPct: Math.min(100, Math.round((s.weeklyEarned / Math.max(1, s.weeklyGoal)) * 100)),
      sessionPoints: state.sessionPoints,
      bestStreak: state.bestStreak,
      myTeam: teamKey,
      myRank: myRank,
      mySquad: mySquad,
      leader: sorted[0],
      teams: sorted
    };
  }

  function addSeasonPoints(pts, myTeam, streak) {
    var add = Math.max(0, Number(pts) || 0);
    if (!add) return getSeason2Status(myTeam);
    state.sessionPoints += add;
    if (streak && streak > state.bestStreak) {
      state.bestStreak = streak;
    }
    return getSeason2Status(myTeam);
  }

  function getCoins() {
    var st = hostStore(), w = hostWin();
    if (st && STUDENT_ID) {
      try {
        if (w.ClassroomStore && typeof w.ClassroomStore.balance === 'function') return Number(w.ClassroomStore.balance(STUDENT_ID)) || 0;
        var s = st.getStudent && st.getStudent(STUDENT_ID);
        if (s && s.coins != null) return Number(s.coins) || 0;
      } catch (e) {}
    }
    return state.coins;
  }

  function addCoins(amount, reason) {
    var add = Math.round(Number(amount) || 0);
    if (!add) return getCoins();
    var st = hostStore(), w = hostWin();
    if (st && STUDENT_ID && w && w.ClassroomStore && typeof w.ClassroomStore.grant === 'function') {
      try {
        w.ClassroomStore.grant(STUDENT_ID, add, reason || 'Lantern Island Adventure');
        return getCoins();
      } catch (e) {}
    }
    state.coins = Math.max(0, state.coins + add);
    persist();
    return state.coins;
  }

  function getShop() {
    return SHOP_CATALOG.map(function (it) {
      return Object.assign({}, it, {
        owned: state.owned.indexOf(it.id) >= 0,
        disabled: !!(it.weeklyLimit && state.mysteryOpenedThisWeek)
      });
    });
  }

  function buyItem(id, customItem) {
    var item = SHOP_CATALOG.find(function (x) { return x.id === id; }) || (customItem && customItem.id === id ? customItem : null);
    if (!item) return { ok: false, reason: 'not-found' };
    if (item.weeklyLimit && state.mysteryOpenedThisWeek) return { ok: false, reason: 'weekly-limit' };
    if (state.owned.indexOf(id) >= 0 && !item.realPrize && !item.weeklyLimit) return { ok: true, alreadyOwned: true, coins: getCoins() };
    var price = Math.max(0, Number(item.price) || 0);
    var curCoins = getCoins();
    if (curCoins < price) return { ok: false, reason: 'not-enough-coins', coins: curCoins };
    var st = hostStore(), w = hostWin();
    if (price > 0 && st && STUDENT_ID && w && w.ClassroomStore && typeof w.ClassroomStore.grant === 'function') {
      var res = w.ClassroomStore.grant(STUDENT_ID, -price, 'Lantern Island Shop: ' + item.name);
      if (!res || !res.success) return { ok: false, reason: 'not-enough-coins', coins: getCoins() };
    } else {
      state.coins = Math.max(0, curCoins - price);
    }
    if (item.weeklyLimit) state.mysteryOpenedThisWeek = true;
    if (state.owned.indexOf(id) < 0) state.owned.push(id);
    if (item.slot && item.slot !== 'prize' && item.slot !== 'mystery') {
      state.equipped[item.slot] = id;
    }
    persist();
    return { ok: true, item: item, coins: getCoins() };
  }

  function getOwnedItems() {
    return state.owned.slice();
  }

  function equipItem(id, slotOverride) {
    var item = SHOP_CATALOG.find(function (x) { return x.id === id; });
    var slot = slotOverride || (item && item.slot);
    if (!slot || state.owned.indexOf(id) < 0) return { ok: false };
    if (slot !== 'prize' && slot !== 'mystery') {
      state.equipped[slot] = state.equipped[slot] === id ? '' : id;
      persist();
    }
    return { ok: true, equipped: Object.assign({}, state.equipped) };
  }

  function firstNameOnly(s, w) {
    var full = (w && w.EAAPupilName) ? w.EAAPupilName(s) : (s.firstName || s.name || 'Explorer');
    return String(full).trim().split(/\s+/)[0] || 'Explorer';
  }

  function isHomeworkCompleted(id) {
    if (state.hwCompleted[id]) return true;
    if (id === 'hw-1') {
      var qs = (root.__LANTERN && typeof root.__LANTERN.getQuestState === 'function') ? root.__LANTERN.getQuestState() : null;
      return !!(qs && qs.litCount >= 5);
    }
    if (id === 'hw-2') {
      var cnt = (root.Ch1Progress && typeof root.Ch1Progress.getStampCount === 'function') ? root.Ch1Progress.getStampCount(GRADE) : 0;
      return cnt >= 2;
    }
    if (id === 'hw-3') {
      var cnt3 = (root.Ch1Progress && typeof root.Ch1Progress.getStampCount === 'function') ? root.Ch1Progress.getStampCount(GRADE) : 0;
      return state.spellingSolved >= 3 || cnt3 >= 3;
    }
    return false;
  }

  function recordActivity(kind) {
    if (kind === 'spell') state.spellingSolved = (state.spellingSolved || 0) + 1;
    if (kind === 'hw-1' || kind === 'hw-2' || kind === 'hw-3') state.hwCompleted[kind] = 1;
    state.homework.forEach(function (h) {
      if (isHomeworkCompleted(h.id)) h.done = true;
    });
    persist();
  }

  function getHomework() {
    return state.homework.map(function (h) {
      var completed = h.done || isHomeworkCompleted(h.id);
      return Object.assign({}, h, { done: completed, ready: completed });
    });
  }

  function markHomeworkDone(id) {
    for (var i = 0; i < state.homework.length; i++) {
      if (state.homework[i].id === id) {
        if (!isHomeworkCompleted(id)) {
          return { ok: false, incomplete: true, message: 'Complete this adventure on Lantern Island first!' };
        }
        state.homework[i].done = true;
        var st = hostStore();
        if (!state.hwAwarded[id] && st && STUDENT_ID && typeof st.giveXP === 'function') {
          try {
            st.giveXP(STUDENT_ID, 10, 'homework', 'Lantern Island', { category: 'positive', icon: '🏮' });
            state.hwAwarded[id] = 1;
          } catch (e) {}
        }
        persist();
        return { ok: true, item: Object.assign({}, state.homework[i]) };
      }
    }
    return { ok: false };
  }

  function getWallPosts() {
    var approved = [];
    try { approved = JSON.parse(localStorage.getItem('eaa_lantern_wall_approved_v1') || '[]'); } catch (e) {}
    return approved.concat(state.wallPosts).map(function (p) {
      return Object.assign({}, p, { reactions: Object.assign({}, p.reactions || { star: 1, clap: 1, heart: 1 }) });
    });
  }

  function postSentence(text) {
    var clean = String(text || '').replace(/[0-9]|https?:\/\/\S+/gi, '').trim();
    var words = clean.split(/\s+/).filter(Boolean).slice(0, 6);
    if (!words.length) return { ok: false, message: 'Pick a starter and words first!' };
    var joined = words.join(' ');
    try {
      var q = JSON.parse(localStorage.getItem(WALL_QUEUE_KEY) || '[]');
      q.push({ id: 'wq-' + Date.now(), studentId: STUDENT_ID || 'demo', grade: GRADE, text: joined, createdAt: new Date().toISOString(), status: 'pending' });
      localStorage.setItem(WALL_QUEUE_KEY, JSON.stringify(q));
    } catch (e) {}
    return { ok: true, pendingApproval: true, text: joined, message: 'Sent to your teacher! ✉️' };
  }

  function isChapterDone(n) {
    if (n === 1) {
      if (state.chDone[1]) return true;
      if (root.Ch1Progress && typeof root.Ch1Progress.getStampCount === 'function') {
        try { if (root.Ch1Progress.getStampCount(GRADE) >= 5) return true; } catch (e) {}
      }
    }
    return !!state.chDone[n];
  }

  root.LanternData = {
    getCoins: getCoins,
    addCoins: addCoins,
    getShop: getShop,
    buyItem: buyItem,
    getOwnedItems: getOwnedItems,
    equipItem: equipItem,
    getScoreboard: getScoreboard,
    getHomework: getHomework,
    markHomeworkDone: markHomeworkDone,
    recordActivity: recordActivity,
    getWallPosts: getWallPosts,
    postSentence: postSentence,
    isChapterDone: isChapterDone,
    getSeason2Status: getSeason2Status,
    addSeasonPoints: addSeasonPoints,
    getEquipped: function () { return Object.assign({}, state.equipped); },
    setChapterDoneForDemo: function (n, v) { state.chDone[n] = !!v; persist(); }
  };
})(window);
