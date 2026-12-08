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
    homework: [
      { id: 'hw-1', title: 'Light 5 Lanterns on Lantern Island', due: 'This Week', done: false },
      { id: 'hw-2', title: 'Meet Captain Billy & Silver on the Loop', due: 'This Week', done: false },
      { id: 'hw-3', title: 'Spell 3 Unit 5 Words with Letter Tiles', due: 'Friday', done: false }
    ],
    wallPosts: [
      { id: 'wp-1', author: 'Pupil 104', team: 'pink',   text: 'Today I lit a knight lantern!',  reactions: { star: 4, clap: 3, heart: 5 } },
      { id: 'wp-2', author: 'Pupil 218', team: 'blue',   text: 'I like the studio sound words!', reactions: { star: 3, clap: 2, heart: 4 } },
      { id: 'wp-3', author: 'Pupil 305', team: 'yellow', text: 'I can spell pharaoh and earth!', reactions: { star: 5, clap: 4, heart: 3 } },
      { id: 'wp-4', author: 'Pupil 412', team: 'green',  text: 'My favourite word is eagle!',    reactions: { star: 2, clap: 5, heart: 4 } }
    ]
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

  var SCOREBOARD_DATA = {
    season: {
      name: 'Season 2 · Lantern Cup',
      weekNum: 4,
      totalWeeks: 8,
      weeklyGoal: 120,
      weeklyEarned: 86,
      sessionPoints: 0,
      bestStreak: 0
    },
    teams: [
      { name: 'Pink Squad · Emberwing',    shortName: 'Pink',   team: 'pink',   icon: '🔥', points: 86 },
      { name: 'Yellow Squad · Sparktail',  shortName: 'Yellow', team: 'yellow', icon: '⚡', points: 82 },
      { name: 'Blue Squad · Aquafind',     shortName: 'Blue',   team: 'blue',   icon: '💧', points: 78 },
      { name: 'Green Squad · Florasprout', shortName: 'Green',  team: 'green',  icon: '🌿', points: 75 }
    ],
    classes: GRADE === 3
      ? [{ name: 'Class 3A', points: 168 }, { name: 'Class 3B', points: 162 }]
      : [{ name: 'Class 4A', points: 174 }, { name: 'Class 4B', points: 169 }],
    topPupils: [
      { name: 'Pupil 104', team: 'pink',   avatar: '🧑‍🚀', points: 15 },
      { name: 'Pupil 218', team: 'blue',   avatar: '🧭',   points: 14 },
      { name: 'Pupil 305', team: 'yellow', avatar: '🏮',   points: 13 },
      { name: 'Pupil 412', team: 'green',  avatar: '🌟',   points: 12 },
      { name: 'Pupil 127', team: 'pink',   avatar: '🗺️',   points: 11 }
    ],
    mostImproved: [
      { name: 'Pupil 305', team: 'yellow', gain: '+9 this week' },
      { name: 'Pupil 412', team: 'green',  gain: '+8 this week' },
      { name: 'Pupil 104', team: 'pink',   gain: '+7 this week' }
    ],
    myPlace: { name: 'You', place: 3, points: 13 }
  };

  function getSeason2Status(myTeam) {
    var teamKey = String(myTeam || Q.get('team') || 'yellow').toLowerCase();
    var sorted = SCOREBOARD_DATA.teams.slice().sort(function (a, b) { return b.points - a.points; });
    var myRank = 1;
    var mySquad = sorted[0];
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i].team === teamKey) {
        myRank = i + 1;
        mySquad = sorted[i];
        break;
      }
    }
    var s = SCOREBOARD_DATA.season;
    return {
      name: s.name,
      weekNum: s.weekNum,
      totalWeeks: s.totalWeeks,
      weeklyGoal: s.weeklyGoal,
      weeklyEarned: s.weeklyEarned,
      weeklyPct: Math.min(100, Math.round((s.weeklyEarned / Math.max(1, s.weeklyGoal)) * 100)),
      sessionPoints: s.sessionPoints,
      bestStreak: s.bestStreak,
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
    var teamKey = String(myTeam || Q.get('team') || 'yellow').toLowerCase();
    for (var i = 0; i < SCOREBOARD_DATA.teams.length; i++) {
      if (SCOREBOARD_DATA.teams[i].team === teamKey) {
        SCOREBOARD_DATA.teams[i].points += add;
        break;
      }
    }
    if (SCOREBOARD_DATA.classes.length) {
      SCOREBOARD_DATA.classes[0].points += add;
    }
    SCOREBOARD_DATA.myPlace.points += add;
    SCOREBOARD_DATA.season.weeklyEarned += add;
    SCOREBOARD_DATA.season.sessionPoints += add;
    if (streak && streak > SCOREBOARD_DATA.season.bestStreak) {
      SCOREBOARD_DATA.season.bestStreak = streak;
    }
    return getSeason2Status(teamKey);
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

  function getShop() {
    return SHOP_CATALOG.map(function (it) {
      return Object.assign({}, it, {
        owned: state.owned.indexOf(it.id) >= 0,
        disabled: !!(it.weeklyLimit && state.mysteryOpenedThisWeek)
      });
    });
  }

  function buyItem(id) {
    var item = SHOP_CATALOG.find(function (x) { return x.id === id; });
    if (!item) return { ok: false, reason: 'not-found' };
    if (item.weeklyLimit && state.mysteryOpenedThisWeek) return { ok: false, reason: 'weekly-limit' };
    if (state.owned.indexOf(id) >= 0 && !item.realPrize && !item.weeklyLimit) return { ok: true, alreadyOwned: true, coins: getCoins() };
    var curCoins = getCoins();
    if (curCoins < item.price) return { ok: false, reason: 'not-enough-coins', coins: curCoins };
    state.coins = Math.max(0, curCoins - item.price);
    if (item.weeklyLimit) state.mysteryOpenedThisWeek = true;
    if (state.owned.indexOf(id) < 0) state.owned.push(id);
    persist();
    return { ok: true, item: item, coins: state.coins };
  }

  function getOwnedItems() {
    return state.owned.slice();
  }

  function equipItem(id) {
    var item = SHOP_CATALOG.find(function (x) { return x.id === id; });
    if (!item || state.owned.indexOf(id) < 0) return { ok: false };
    if (item.slot && item.slot !== 'prize' && item.slot !== 'mystery') {
      state.equipped[item.slot] = id;
      persist();
    }
    return { ok: true, equipped: Object.assign({}, state.equipped) };
  }

  function firstNameOnly(s, w) {
    var full = (w && w.EAAPupilName) ? w.EAAPupilName(s) : (s.firstName || s.name || 'Explorer');
    return String(full).trim().split(/\s+/)[0] || 'Explorer';
  }

  function getScoreboard(classId) {
    var st = hostStore(), w = hostWin();
    if (st && typeof st.getActiveClass === 'function') {
      try {
        var cls = st.getActiveClass();
        if (cls) {
          var kids = (st.getStudentsByClass(cls.id) || []).filter(function (s) { return s && !s.archived; });
          if (kids.length) {
            var scored = kids.map(function (s, idx) {
              var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {};
              var pts = (w.EAASeason && w.EAASeason.boardXP) ? w.EAASeason.boardXP(s, m) : (Number(m.totalXP != null ? m.totalXP : s.xp) || 0);
              return { name: firstNameOnly(s, w), team: ['pink', 'blue', 'yellow', 'green'][idx % 4], avatar: '🏮', points: pts };
            }).sort(function (a, b) { return b.points - a.points; });
            return Object.assign({}, SCOREBOARD_DATA, {
              classId: cls.id,
              topPupils: scored.slice(0, 5)
            });
          }
        }
      } catch (e) {}
    }
    return Object.assign({ classId: classId || ('grade-' + GRADE) }, SCOREBOARD_DATA);
  }

  function getHomework() {
    return state.homework.map(function (h) { return Object.assign({}, h); });
  }

  function markHomeworkDone(id) {
    for (var i = 0; i < state.homework.length; i++) {
      if (state.homework[i].id === id) {
        state.homework[i].done = !state.homework[i].done;
        var st = hostStore();
        if (state.homework[i].done && !state.hwAwarded[id] && st && STUDENT_ID && typeof st.giveXP === 'function') {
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
    getShop: getShop,
    buyItem: buyItem,
    getOwnedItems: getOwnedItems,
    equipItem: equipItem,
    getScoreboard: getScoreboard,
    getHomework: getHomework,
    markHomeworkDone: markHomeworkDone,
    getWallPosts: getWallPosts,
    postSentence: postSentence,
    isChapterDone: isChapterDone,
    getSeason2Status: getSeason2Status,
    addSeasonPoints: addSeasonPoints,
    getEquipped: function () { return Object.assign({}, state.equipped); },
    setChapterDoneForDemo: function (n, v) { state.chDone[n] = !!v; persist(); }
  };
})(window);
