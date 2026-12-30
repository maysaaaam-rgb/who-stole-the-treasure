/* Class Board: a full-screen projector view. Every monster with its points and quick +1/+5/+10,
   a big timer, a class goal bar, a random picker and an absent toggle. Adds the view "board". */
(function (root) {
  'use strict';
  /* the drawn monsters can move: playOnImage swaps the picture for the live drawing for a moment (nothing happens for other kinds of pictures) */
  var TAP_MOVES = ['wave', 'hop', 'wiggle', 'nod', 'cheer'], tapCount = 0;
  function monMove(img, move) {
    try { var R = root.MonsterRenderer; return !!(img && R && R.playOnImage && R.playOnImage(img, move)); } catch (e) { return false; }
  }
  function S() { return root.schoolStore || root.store; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var timer = { total: 300, left: 300, running: false, h: null };
  var absent = {};            // studentId -> true (this session only, does not touch the attendance records)
  var pickedHat = {};         // classId -> { studentId: true } (this session only, fair-pick hat)
  var awardHist = [];         // { txIds, ids, label, n } stack for 1-tap Undo on Class Board
  var pickBusy = false;
  var QUICK_TEAM_COLS = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a'];

  function lastTxFor(studentId) {
    var list = (S() && S().state && S().state.xpTransactions) || [];
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i] && list[i].studentId === studentId && list[i].status !== 'voided') return list[i].id;
    }
    return null;
  }
  function paintUndoBtn() {
    var u = document.getElementById('cb-qundo');
    if (u) u.classList.toggle('has', awardHist.length > 0);
  }
  function showBoardToast(msg, undoLabel, onUndo) {
    var old = document.querySelector('.cb-toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'cb-toast cb-toast-ok';
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (onUndo ? '<button type="button">' + esc(undoLabel || '↶ Undo') + '</button>' : '');
    if (onUndo) t.querySelector('button').onclick = function () { t.remove(); onUndo(); };
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 5500);
  }
  function inlineConfirm(title, body, okLabel, onOk) {
    var old = document.querySelector('.cb-gm'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'cb-gm';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div style="max-width:460px">' +
      '<h2>' + esc(title) + '</h2>' +
      '<p style="margin:8px 0 14px;font-weight:600;line-height:1.45">' + esc(body) + '</p>' +
      '<div class="row"><button type="button" class="g2" id="cb-cf-no">Cancel</button><button type="button" id="cb-cf-yes">' + esc(okLabel || 'Confirm') + '</button></div>' +
    '</div>';
    document.body.appendChild(m);
    m.querySelector('#cb-cf-no').onclick = function () { m.remove(); };
    m.querySelector('#cb-cf-yes').onclick = function () { m.remove(); if (onOk) onOk(); };
    m.addEventListener('mousedown', function (e) { if (e.target === m) m.remove(); });
  }
  function inlineCustomAmt() {
    var old = document.querySelector('.cb-gm'); if (old) old.remove();
    var cur = amtNow();
    var initVal = AMTS.indexOf(cur) < 0 ? cur : 30;
    var m = document.createElement('div'); m.className = 'cb-gm';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div style="max-width:460px">' +
      '<h2>⭐ Custom XP Amount</h2>' +
      '<p style="margin:6px 0 10px">Reason: <b>' + esc(whyNow().t) + '</b> · Choose 1–' + AMT_MAX + ' XP</p>' +
      '<div class="opts" style="margin-bottom:10px">' + [15, 25, 30, 50, 100].map(function (v) {
        return '<button type="button" data-qamt="' + v + '"' + (v === initVal ? ' class="on"' : '') + '>+' + v + '</button>';
      }).join('') + '</div>' +
      '<input id="cb-camt-inp" type="number" min="1" max="' + AMT_MAX + '" value="' + initVal + '" aria-label="Custom XP amount">' +
      '<div id="cb-camt-err" style="color:#b91c1c;font-weight:800;font-size:.86rem;min-height:20px;margin-top:6px"></div>' +
      '<div class="row"><button type="button" class="g2" id="cb-camt-no">Cancel</button><button type="button" id="cb-camt-ok">Apply XP</button></div>' +
    '</div>';
    document.body.appendChild(m);
    var inp = m.querySelector('#cb-camt-inp'), err = m.querySelector('#cb-camt-err');
    [].forEach.call(m.querySelectorAll('[data-qamt]'), function (b) {
      b.onclick = function () { inp.value = b.getAttribute('data-qamt'); err.textContent = ''; };
    });
    m.querySelector('#cb-camt-no').onclick = function () { m.remove(); };
    function applyVal() {
      var n = parseInt(String(inp.value || '').trim(), 10);
      if (!(n >= 1 && n <= AMT_MAX)) {
        err.textContent = 'Please type a number from 1 to ' + AMT_MAX + '.';
        inp.focus();
        return;
      }
      m.remove();
      api.setAmt(n);
    }
    m.querySelector('#cb-camt-ok').onclick = applyVal;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyVal(); } });
    m.addEventListener('mousedown', function (e) { if (e.target === m) m.remove(); });
    setTimeout(function () { inp.focus(); inp.select(); }, 20);
  }

  function weekStartMs() {
    var d = new Date();
    var day = d.getDay();
    var diff = (day === 0 ? -6 : 1 - day);
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function goalKey(cls) { return 'eaa_board_goal_' + cls.id; }
  function loadGoal(cls) {
    // The cloud copy (shared with the Classroom Store save) is the truth; this browser only keeps a fallback.
    try { var cg = root.ClassroomStore && root.ClassroomStore.getBoardGoal(cls.id); if (cg && cg.target) return cg; } catch (e) { /* use fallback */ }
    try { var g = JSON.parse(localStorage.getItem(goalKey(cls))); if (g && g.target) return g; } catch (e) { /* none saved */ }
    return { label: 'Terrace Lesson!', icon: '☀️', target: 600, since: weekStartMs(), daily: false, bonus: 0 };
  }
  // daily = false (default): weekly big target; daily = true: resets every morning; bonus = optional coins (Season 2 default: 0, max 5)
  var GOAL_MAX_BONUS = 5;
  var lastGoalTriggerAt = 0;
  function isDaily(g) { return !!(g && g.daily === true); }
  function bonusOf(g) { return g.bonus == null ? 0 : Math.max(0, Math.min(GOAL_MAX_BONUS, Math.floor(Number(g.bonus) || 0))); }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function goalLockKey(cls, g) { return 'eaa_goal_paid_' + (cls ? cls.id : 'x') + '_' + (isDaily(g) ? todayKey() : String(g.since || 0)); }
  function isWon(g) { return isDaily(g) ? g.wonDay === todayKey() : !!g.reachedAt; }
  function isPaid(g) {
    if (isDaily(g) ? g.paidDay === todayKey() : !!g.bonusPaid) return true;
    if (g.paidAt && (Date.now() - Number(g.paidAt)) < 60000) return true;
    try { if (viewCls && localStorage.getItem(goalLockKey(viewCls, g)) === '1') return true; } catch (e) {}
    return false;
  }
  function saveGoal(cls, g) {
    try { localStorage.setItem(goalKey(cls), JSON.stringify(g)); } catch (e) { /* private mode */ }
    try { if (root.ClassroomStore) root.ClassroomStore.setBoardGoal(cls.id, g); } catch (e) { /* local copy still saved */ }
  }
  function loadAbsent(cls) {
    absent = {};
    try { var d = JSON.parse(sessionStorage.getItem('eaa_board_absent_' + cls.id) || '{}'); absent = d || {}; } catch (e) { absent = {}; }
  }
  function saveAbsent(cls) { try { sessionStorage.setItem('eaa_board_absent_' + cls.id, JSON.stringify(absent)); } catch (e) { /* ignore */ } }

  /* 23 Dec 2026: pets and auras are bought for the pupil's avatar, so the avatar look decides. The old monster clothes are only a fallback. */
  function wornOnAvatar(sRec) {
    try { return (sRec && root.PupilAvatars && root.PupilAvatars.wearingOf && root.PupilAvatars.wearingOf(sRec.id)) || {}; } catch (e) { return {}; }
  }
  function ownedPetFor(sRec, prof, x) {
    try {
      var wornPet = wornOnAvatar(sRec).pet;
      if (wornPet && wornPet !== 'none') {
        var inf = root.PupilAvatars.itemInfo ? root.PupilAvatars.itemInfo(wornPet) : null;
        var mp = (root.MonsterPets && root.MonsterPets.byId) ? root.MonsterPets.byId(wornPet) : null;
        var wSrc = (mp && ((mp.poses && mp.poses.idle) || mp.imageSrc)) || (inf && inf.pic) || (String(wornPet).indexOf('pet-') === 0 ? 'assets/monsters/pets/' + wornPet + '.png' : '');
        if (wSrc) return { id: wornPet, src: wSrc, name: (inf && inf.name) || (mp && mp.name) || 'Pet', own: true };
      }
      var mcEq = (sRec && sRec.monster_customization && sRec.monster_customization.equipped) || {};
      var pEq = (prof && prof.equipped) || {};
      var petId = (pEq.pet && pEq.pet !== 'none') ? pEq.pet : ((mcEq.pet && mcEq.pet !== 'none') ? mcEq.pet : '');
      if (petId) {
        var p = (root.MonsterPets && root.MonsterPets.byId) ? root.MonsterPets.byId(petId) : null;
        var src = (p && ((p.poses && p.poses.idle) || p.imageSrc)) || (String(petId).indexOf('pet-') === 0 ? 'assets/monsters/pets/' + petId + '.png' : '');
        if (src) return { id: petId, src: src, name: (p && p.name) || 'Pet Companion', own: true };
      }
      if (x && x.pack && x.pack.animal) {
        return { src: 'bamboozle/memes/' + x.pack.animal + '_celebrate.webp', name: x.pack.name || 'Animal Companion' };
      }
    } catch (e) {}
    return null;
  }
  var AURA_KIND_MAP = {
    'aura-sparkle': 'sparkle',
    'aura-star': 'star',
    'aura-blossom': 'blossom',
    'aura-flame': 'flame',
    'cs-aura-fire': 'blaze',
    'aura-ice': 'ice',
    'cs-snowflakes': 'snowflake',
    'cs-aura-hearts': 'hearts',
    'cs-bubbles': 'bubbles',
    'cs-pumpkin-aura': 'pumpkin',
    'cs-ghost-aura': 'ghost',
    'aura-rainbow': 'rainbow',
    'aura-lightning': 'lightning',
    'cs-lantern': 'lantern',
    'cs-my-lantern-aura': 'lantern',
    'aura-cosmic': 'cosmic',
    'aura-dragon': 'dragon',
    'aura-royal': 'royal',
    'cs-my-aurora': 'aurora'
  };
  function equippedAuraFor(sRec, prof, x) {
    try {
      var wornAura = wornOnAvatar(sRec).aura;
      if (wornAura && wornAura !== 'none') return String(wornAura);
      var mcEq = (sRec && sRec.monster_customization && sRec.monster_customization.equipped) || {};
      var pEq = (prof && prof.equipped) || {};
      var raw = (pEq.aura && pEq.aura !== 'none') ? pEq.aura
        : ((mcEq.aura && mcEq.aura !== 'none') ? mcEq.aura
          : ((x && x.aura && x.aura.id && x.aura.id !== 'none') ? x.aura.id : ''));
      return raw ? String(raw) : '';
    } catch (e) { return ''; }
  }
  function auraKindFor(auraId) {
    if (!auraId) return '';
    return AURA_KIND_MAP[auraId] || 'sparkle';
  }
  /* The pupil's own pet stands beside the pupil */
  /* 24 Dec 2026: with a Pixar portrait the pet cuddles in behind the pupil's shoulder. When petPainted is true, the pet is already painted in — never draw a second pet. */
  function duoHtml(s, monImgHtml) {
    if (s.petPainted) return monImgHtml;
    if (!s.isPixarPortrait || !s.pet || !s.pet.own || !s.pet.id) return monImgHtml + bigPetHtml(s);
    return '<span class="cb-np-duo">' +
      '<img class="cb-np-buddy" src="assets/monsters/pets/card/' + esc(s.pet.id) + '.webp" data-full="' + esc(s.pet.src) + '" alt="' + esc(s.pet.name) + '" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=this.dataset.full;}else{this.remove();}">' +
      monImgHtml + '</span>';
  }
  function bigPetHtml(s) {
    if (s.petPainted || !s.pet || !s.pet.own) return '';
    return '<img class="cb-np-pet" src="' + esc(s.pet.src) + '" alt="' + esc(s.pet.name) + '" onerror="this.remove()">';
  }
  function minusBtnHtml(s) {
    return '<button type="button" class="cb-minus" aria-label="Take 10 XP from ' + esc(s.name) + '" title="Take 10 XP (Undo brings it back)" onclick="event.stopPropagation();ClassBoard.minus(\'' + esc(s.id) + '\')">\u221210</button>';
  }
  function auraBackHtml(kind) {
    if (!kind) return '';
    return '<div class="cb-np-aura aura-k-' + esc(kind) + '" aria-hidden="true"><span class="cb-np-aura-core"></span><span class="cb-np-aura-rays"></span></div>';
  }
  function auraFrontHtml(kind) {
    if (!kind) return '';
    return '<div class="cb-np-aura-fg aura-k-' + esc(kind) + '" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
  }

  function students(cls) {
    var st = S();
    var teamByStudent = {};
    var teamMascotByStudent = {};
    try {
      var grps = (st && st.getGroups && cls) ? (st.getGroups(cls.id) || []) : [];
      grps.forEach(function (g) {
        var meta = getTeamThemeMeta(g && g.name, '');
        (g && g.studentIds || []).forEach(function (sid) {
          if (sid && g.name) {
            teamByStudent[sid] = g.name;
            if (meta && meta.mascot) teamMascotByStudent[sid] = { src: meta.mascot, name: g.name };
          }
        });
      });
    } catch (eG) {}
    var clsShort = shortClassLabel(cls);
    return st.getStudentsByClass(cls.id).map(function (s) {
      var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {};
      var prof = st.getMonsterProfile ? st.getMonsterProfile(s.id) : null, img = '', av = '';
      try { img = root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(s, prof, m) : ''; } catch (e) { img = ''; }
      try { av = (root.MilestoneCeremony && root.MilestoneCeremony.pictureOf) ? root.MilestoneCeremony.pictureOf(s) : (s.avatarUrl || s.av || s.avatar || ''); } catch (e) { av = s.avatarUrl || s.av || s.avatar || ''; }
      var x = {};
      try { x = (root.ClassroomStore && root.ClassroomStore.cosmetics) ? root.ClassroomStore.cosmetics.equipped(s.id) : {}; } catch (e) { x = {}; }
      var pa = '', monsterImg = img, portraitImg = '', isPixarPortrait = false, isPetPainted = false, hasStudioOrder = false;
      try {
        portraitImg = (root.PupilAvatars && root.PupilAvatars.pixarFor)
          ? root.PupilAvatars.pixarFor(s.id)
          : ((root.PupilAvatars && root.PupilAvatars.portraitFor) ? root.PupilAvatars.portraitFor(s.id) : '');
        isPixarPortrait = !!(portraitImg && root.PupilAvatars && root.PupilAvatars.isPixarPortraitUrl && root.PupilAvatars.isPixarPortraitUrl(portraitImg));
        isPetPainted = !!(root.PupilAvatars && root.PupilAvatars.petPainted && root.PupilAvatars.petPainted(s.id));
        hasStudioOrder = !!(root.PupilAvatars && root.PupilAvatars.hasPendingPixarOrder && root.PupilAvatars.hasPendingPixarOrder(s.id));
      } catch (eP) { portraitImg = ''; isPixarPortrait = false; isPetPainted = false; hasStudioOrder = false; }
      try { pa = portraitImg || (root.PupilAvatars ? root.PupilAvatars.imgFor(s.id) : ''); } catch (e) { pa = ''; }
      if (pa) img = pa;
      if (!img) img = 'assets/avatars/head_demo.webp';
      if (!portraitImg) portraitImg = img;
      var xpVal = (root.EAASeason ? root.EAASeason.boardXP(s, m) : (Number(m.totalXP != null ? m.totalXP : s.xp) || 0));
      var pr = null;
      try { pr = (root.PupilRanks && root.PupilRanks.rankOf) ? root.PupilRanks.rankOf(s.id) : null; } catch (e) { pr = null; }
      var lv = (pr && pr.level) ? pr.level : Math.max(1, Number(m && m.level) || 1);
      var rankName = (pr && pr.name) ? pr.name : '';
      var rankXp = (pr && typeof pr.xp === 'number') ? pr.xp : xpVal;
      var rankNextXp = (pr && pr.next && typeof pr.next.xp === 'number') ? pr.next.xp : 0;
      var lvPct = (pr && typeof pr.pct === 'number') ? Math.max(10, Math.min(100, pr.pct || (xpVal > 0 ? 18 : 10))) : Number(m && m.progressPercent);
      if (!(lvPct >= 0 && lvPct <= 100)) lvPct = xpVal > 0 ? Math.min(100, Math.max(16, (xpVal % 100) || 100)) : 10;
      var pet = ownedPetFor(s, prof, x) || teamMascotByStudent[s.id] || null;
      var auraId = equippedAuraFor(s, prof, x);
      return { id: s.id, name: (window.EAAPupilName ? window.EAAPupilName(s) : (s.firstName || s.name || 'Student')), xp: xpVal, level: lv, rankName: rankName, rankXp: rankXp, rankNextXp: rankNextXp, levelPct: lvPct, teamName: teamByStudent[s.id] || '', classShort: clsShort, img: img, portraitImg: portraitImg, isPixarPortrait: isPixarPortrait, petPainted: isPetPainted, hasStudioOrder: hasStudioOrder, monsterImg: monsterImg, av: av, x: x, pa: !!pa, pet: pet, auraId: auraId, auraKind: auraKindFor(auraId) };
    }).sort(function (a, b) { return b.xp - a.xp; });
  }
  function goalProgress(cls, g) {
    var ids = {}; S().getStudentsByClass(cls.id).forEach(function (s) { ids[s.id] = 1; });
    var sum = 0;
    var baseFrom = isDaily(g) ? new Date().setHours(0, 0, 0, 0) : (g.since || weekStartMs());
    var from = Math.max(baseFrom, Number(g.resetAt) || 0);
    (S().state.xpTransactions || []).forEach(function (t) {
      if (ids[t.studentId] && t.status !== 'voided' && t.status !== 'reverted') {
        var amt = Number(t.amount) || 0, ts = new Date(t.timestamp).getTime();
        if (amt > 0 && ts >= from) sum += amt;
      }
    });
    return sum;
  }

  var CSS = '' +
    '.cb{font-family:Fredoka,Nunito,system-ui,sans-serif;color:#fff;border-radius:26px;padding:20px 24px 110px;min-height:calc(100vh - 110px);position:relative;overflow:hidden;' +
      'background:radial-gradient(circle at 12% 8%,rgba(255,255,255,.16),transparent 38%),radial-gradient(circle at 92% 28%,rgba(255,200,80,.2),transparent 34%),linear-gradient(180deg,#2b1b6e 0%,#4a2bb0 48%,#6d3fd1 100%)}' +
    '.cb:fullscreen{border-radius:0;overflow:auto}.cb *{box-sizing:border-box}' +
    '.cb-hd{display:flex;align-items:center;gap:16px;flex-wrap:wrap;position:relative}.cb-hd h1{font-size:2rem;font-weight:600;margin:0;color:#fff}.cb-hd small{display:block;font-size:.95rem;opacity:.75;font-weight:500}' +
    '.cb-tm{margin-left:auto;display:flex;gap:10px;flex-wrap:wrap}.cb-tm div{background:rgba(255,255,255,.14);backdrop-filter:blur(8px);border-radius:18px;padding:8px 18px;text-align:center;border:1px solid rgba(255,255,255,.22);min-width:96px}' +
    '.cb-tm b{font-size:1.9rem;font-weight:600;display:block;line-height:1.1;font-variant-numeric:tabular-nums}.cb-tm small{font-size:.75rem;opacity:.8}' +
    '.cb-tm .cb-clock.run{background:rgba(34,197,94,.3);border-color:#4ade80}.cb-tm .cb-clock.low b{color:#fbbf24}.cb-tm .cb-clock.end{background:rgba(244,63,94,.4);border-color:#fb7185;animation:cbPulse .8s infinite}' +
    '@keyframes cbPulse{50%{transform:scale(1.05)}}' +
    '.cb-goal{width:100%;border:0;text-align:left;font:inherit;color:inherit;margin:16px 0 18px;background:rgba(0,0,0,.26);border-radius:20px;padding:12px 18px;display:flex;align-items:center;gap:16px;position:relative;cursor:pointer}' +
    '.cb-goal .bar{flex:1;height:22px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}.cb-goal .bar i{display:block;height:100%;background:linear-gradient(90deg,#fbbf24,#fb7185);border-radius:99px;box-shadow:0 0 18px #fbbf24;transition:width .5s}' +
    '.cb-goal b{font-size:1.1rem;font-weight:600;white-space:nowrap}' +
    
    '.cb-teams-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(450px,1fr));gap:22px;position:relative;margin-bottom:28px}' +'@media(max-width:960px){.cb-teams-grid{grid-template-columns:1fr}}' +'.cb-team-pod{background:var(--tp-card-bg,rgba(10,16,30,.92));border:2px solid var(--tp-border,rgba(255,255,255,.2));border-radius:28px;backdrop-filter:blur(16px);box-shadow:0 16px 40px -6px rgba(0,0,0,.65),0 0 24px -4px var(--tp-glow,rgba(0,0,0,.5));display:flex;flex-direction:column;position:relative;overflow:hidden;transition:transform .2s cubic-bezier(.175,.885,.32,1.275),box-shadow .2s ease}' +'.cb-team-pod:hover{transform:translateY(-4px);box-shadow:0 22px 50px -6px rgba(0,0,0,.75),0 0 32px -2px var(--tp-glow,rgba(0,0,0,.7))}' +'.cb-team-banner{height:120px;position:relative;overflow:hidden;background:#060911}' +'.cb-team-banner-img{width:100%;height:100%;object-fit:cover;object-position:center;filter:brightness(.65) saturate(1.25);transition:transform .4s ease}' +'.cb-team-pod:hover .cb-team-banner-img{transform:scale(1.05)}' +'.cb-team-banner-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,9,17,.15) 0%,rgba(10,16,30,.95) 100%)}' +'.cb-team-trophies{position:absolute;top:10px;right:14px;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;z-index:2}' +'.cb-team-month-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(6,78,59,.92);border:2px solid #34d399;padding:6px 14px;border-radius:99px;box-shadow:0 6px 16px rgba(0,0,0,.45),0 0 14px rgba(52,211,153,.35);font-variant-numeric:tabular-nums;backdrop-filter:blur(8px);cursor:pointer;transition:transform .15s ease}' +'.cb-team-month-pill:hover{transform:scale(1.04)}' +'.cb-team-month-val{font-size:1.35rem;font-weight:900;color:#6ee7b7;text-shadow:0 0 10px rgba(52,211,153,.6);line-height:1}' +'.cb-month-lbl{font-size:.72rem;font-weight:800;color:#d1fae5;letter-spacing:.06em}' +'.cb-team-trophy{display:inline-flex;align-items:center;gap:7px;background:rgba(15,23,42,.88);border:1.5px solid var(--tp-accent,#fbbf24);padding:6px 14px;border-radius:99px;box-shadow:0 6px 16px rgba(0,0,0,.45);font-variant-numeric:tabular-nums;backdrop-filter:blur(8px)}' +'.cb-trophy-icon{font-size:1.15rem}' +'.cb-team-xp-val{font-size:1.3rem;font-weight:900;color:#fbbf24;text-shadow:0 0 10px rgba(251,191,36,.6);line-height:1}' +'.cb-trophy-lbl{font-size:.74rem;font-weight:800;color:#fde68a;letter-spacing:.06em}' +'.cb-team-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;padding:0 18px 12px;margin-top:-38px;position:relative;z-index:2;flex-wrap:wrap}' +'.cb-team-identity{display:flex;align-items:center;gap:12px}' +'.cb-team-shield{width:74px;height:74px;border-radius:22px;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.22) 0%,rgba(15,23,42,.96) 100%);border:3px solid var(--tp-accent,#fbbf24);box-shadow:0 8px 24px -2px rgba(0,0,0,.6),0 0 18px var(--tp-glow);display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;overflow:hidden}' +'.cb-team-shield-img{width:60px;height:60px;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));animation:cbMascotBob 3s ease-in-out infinite}' +'@keyframes cbMascotBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +'.cb-team-meta h3{margin:0 0 3px;font-size:1.35rem;font-weight:900;color:#fff;letter-spacing:-.01em;text-shadow:0 2px 10px rgba(0,0,0,.7);line-height:1.1}' +'.cb-team-meta-sub{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +'.cb-team-motto{font-size:.8rem;font-weight:700;color:var(--tp-accent,#fbbf24);font-style:italic}' +'.cb-team-count-pill{font-size:.72rem;font-weight:800;background:rgba(255,255,255,.12);color:#e2e8f0;padding:2px 8px;border-radius:99px;border:1px solid rgba(255,255,255,.18)}' +'.cb-team-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +'.cb-team-award-btn{border:0;border-radius:14px;font:800 .9rem Fredoka,system-ui,sans-serif;padding:10px 16px;min-height:44px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 6px 16px rgba(0,0,0,.35);transition:transform .12s cubic-bezier(.175,.885,.32,1.275),border-bottom-width .12s;touch-action:manipulation}' +'.cb-team-award-btn:active{transform:translateY(4px);border-bottom-width:1px!important}' +'.cb-team-award-btn.btn-5{background:#10b981;color:#fff;border-bottom:5px solid #047857}' +'.cb-team-award-btn.btn-10{background:#f59e0b;color:#1e1b4b;border-bottom:5px solid #b45309}' +'.cb-team-award-btn:hover{filter:brightness(1.15)}' +'.cb-team-monsters-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;padding:6px 18px 18px}' +'.cb-st .cb-st-av-bubble{position:absolute;right:6px;top:36px;width:36px;height:36px;border-radius:50%;object-fit:contain;background:#fff7d6;border:2px solid #fbbf24;box-shadow:0 4px 10px rgba(0,0,0,.5);z-index:3;cursor:pointer;transition:transform .15s cubic-bezier(.175,.885,.32,1.275)}' +'.cb-st .cb-st-av-bubble:hover{transform:scale(1.15)}' +
    '.cb-mg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;position:relative}' +
    '.cb-st{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.24);backdrop-filter:blur(8px);border-radius:24px;padding:10px 8px 12px;text-align:center;position:relative;transition:transform .18s,background .18s}' +
    '.cb.cb-enter .cb-st{animation:cbCardIn .24s cubic-bezier(.175,.885,.32,1.275) backwards;animation-delay:calc(var(--i,0) * 16ms)}' +
    '@keyframes cbCardIn{from{opacity:0;transform:translateY(10px) scale(.96)}}' +
    '.cb-st:hover{transform:translateY(-5px);background:rgba(255,255,255,.2)}' +
    '.cb-st img.cb-mon{width:100%;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 10px 8px rgba(0,0,0,.35));cursor:pointer;transition:transform .18s cubic-bezier(.175,.885,.32,1.275)}' +
    '.cb-st img.cb-mon.cb-bounce{animation:cbMonBounce .45s cubic-bezier(.175,.885,.32,1.275)}' +
    '@keyframes cbMonBounce{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-12px) scale(1.08)}75%{transform:translateY(2px) scale(.97)}}' +
    '.cb-st img.cb-av{position:absolute;right:8px;top:38px;width:44px;height:44px;border-radius:50%;object-fit:contain;background:#fff7d6;border:2.5px solid #f59e0b;box-shadow:0 4px 10px rgba(0,0,0,.4);z-index:3;cursor:pointer;transition:transform .15s}' +
    '.cb-st img.cb-av:hover{transform:scale(1.12)}' +
    '.cb-st b.n{display:block;font-weight:600;font-size:1.1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-pt{position:absolute;top:8px;right:8px;background:#fbbf24;color:#4a2300;border-radius:99px;padding:2px 11px;font-weight:600;font-size:.95rem;font-variant-numeric:tabular-nums}' +
    '.cb-add{display:flex;gap:6px;justify-content:center;margin-top:8px}.cb-add button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:99px;padding:9px 14px;min-height:40px;font:600 .95rem Fredoka,sans-serif;cursor:pointer;border-bottom:3px solid rgba(0,0,0,.2)}' +
    '.cb-add button:hover{background:#22c55e}.cb-add button:active{transform:translateY(2px);border-bottom-width:1px}' +
    '.cb-ti{display:block;margin:3px auto 0;max-width:96%;font-size:.74rem;font-weight:600;background:rgba(251,191,36,.95);color:#4a2300;border-radius:99px;padding:1px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-an{position:absolute;left:6px;top:42px;width:38px;height:38px;border-radius:50%;background:#fff center/contain no-repeat;border:2px solid rgba(255,255,255,.9);box-shadow:0 3px 8px rgba(0,0,0,.35)}' +
    '.cb-st.plated .cb-pt{box-shadow:0 2px 6px rgba(0,0,0,.35)}' +
    '.cb-st.plated .cb-add button{background:rgba(38,33,92,.78);color:#fff}.cb-st.plated .cb-add button:hover{background:#16a34a}' +
    '.cb-st.off{opacity:.42;filter:grayscale(.7)}.cb-st.off .cb-add{visibility:hidden}.cb-st.pick{animation:cbPick .25s infinite alternate;background:rgba(251,191,36,.45);border-color:#fbbf24}' +
    '@keyframes cbPick{to{transform:scale(1.06)}}' +
    '.cb-burst{position:absolute;left:50%;top:34%;transform:translateX(-50%);z-index:30;font-weight:900;font-size:1.35rem;color:#FFF8DC;background:rgba(20,28,58,.86);border:2px solid #FDE68A;border-radius:999px;padding:4px 13px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.35);text-shadow:0 2px 6px rgba(0,0,0,.45);pointer-events:none;animation:cbUp 1.05s forwards}' +
    '@keyframes cbUp{to{transform:translate(-50%,-70px);opacity:0}}' +
    '.cb-dock{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:94vw;background:rgba(15,10,50,.82);backdrop-filter:blur(14px);padding:10px 12px;border-radius:24px;border:1px solid rgba(255,255,255,.22);box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:50}' +
    '.cb-dock button{border:0;border-radius:16px;background:rgba(255,255,255,.13);color:#fff;font:500 .95rem Fredoka,sans-serif;padding:10px 14px;cursor:pointer;display:flex;gap:6px;align-items:center;border-bottom:4px solid rgba(0,0,0,.25);white-space:nowrap}' +
    '.cb-dock button:hover{background:rgba(255,255,255,.22)}.cb-dock button:active{transform:translateY(3px);border-bottom-width:1px}.cb-dock button.p{background:#22c55e;border-bottom-color:#15803d}.cb-dock .sep{width:1px;background:rgba(255,255,255,.2);margin:4px 2px}' +
    '.cb-win{position:fixed;inset:0;z-index:99998;background:rgba(10,5,40,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;font-family:Fredoka,system-ui,sans-serif;color:#fff;animation:cbFade .2s}' +
    '@keyframes cbFade{from{opacity:0}}.cb-win>div{text-align:center;background:linear-gradient(180deg,#5b34c8,#3b2399);border:2px solid rgba(255,255,255,.3);border-radius:34px;padding:34px 42px;max-width:94vw;box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
    '.cb-win img{width:min(240px,42vw);filter:drop-shadow(0 16px 12px rgba(0,0,0,.4))}.cb-win img.cb-win-av{width:110px;height:110px;border-radius:50%;object-fit:contain;background:#fff7d6;border:4px solid #f59e0b;margin-right:12px}.cb-win h2{font-size:2.6rem;font-weight:600;margin:6px 0 14px}' +
    '.cb-win .cb-wbtns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:10px}' +
    '.cb-win button{border:0;border-radius:16px;background:#22c55e;color:#fff;font:700 1.15rem Fredoka,system-ui,sans-serif;min-height:56px;padding:12px 24px;cursor:pointer;border-bottom:5px solid #15803d;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),border-bottom-width .12s}' +
    '.cb-win button:active{transform:translateY(4px);border-bottom-width:1px}' +
    '.cb-win button.b10{background:#f59e0b;color:#2b1700;border-bottom-color:#b45309}' +
    '.cb-win button.bnext{background:#38bdf8;color:#06101f;border-bottom-color:#0369a1}' +
    '.cb-win .cb-vs{display:flex;align-items:center;justify-content:center;gap:24px;flex-wrap:wrap;margin-bottom:12px}' +
    '.cb-win .cb-fighter{display:flex;flex-direction:column;align-items:center;min-width:180px}' +
    '.cb-win .cb-fighter.f1 img.cb-fmon:not(.pa-av){transform:scaleX(-1)}' +
    '.cb-st img.cb-pet-badge{background:radial-gradient(circle at 35% 30%,rgba(56,189,248,.32),rgba(15,23,42,.9));border:2px solid #fbbf24;width:40px;height:40px;top:34px;right:6px;padding:2px}' +
    '.cb-win .cb-vs-tag{font-size:2.2rem;font-weight:800;color:#fbbf24;text-shadow:0 4px 12px rgba(0,0,0,.5)}' +
    '.cb-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0;position:relative}.cb-tabs button{border:0;border-bottom:4px solid rgba(0,0,0,.28);background:rgba(255,255,255,.14);color:#fff;font:500 1rem Fredoka,sans-serif;padding:8px 18px;border-radius:14px;cursor:pointer}.cb-tabs button.on{background:#fbbf24;color:#4a2300;border-bottom-color:#b45309}.cb-tabs button:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.cb-today{margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center;position:relative}.cb-today .lab{font-weight:600;opacity:.8;margin-right:4px}.cb-today a,.cb-today button{text-decoration:none;color:#fff;background:rgba(34,197,94,.3);border:1px solid #4ade80;border-bottom:4px solid #15803d;border-radius:14px;padding:7px 14px;font:500 .95rem Fredoka,sans-serif;cursor:pointer}.cb-today a em{font-style:normal;color:#fde68a;margin-right:4px}.cb-today button{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3);border-bottom-color:rgba(0,0,0,.28)}' +
    '.cb-st .cb-att{position:absolute;left:6px;top:6px;min-width:38px;min-height:38px;height:38px;padding:0 10px;border:0;border-bottom:3px solid rgba(0,0,0,.35);border-radius:99px;background:rgba(16,185,129,.88);color:#fff;font:700 .78rem/1 Fredoka,sans-serif;cursor:pointer;z-index:6;display:inline-flex;align-items:center;justify-content:center;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.cb-st .cb-att:active{transform:translateY(2px);border-bottom-width:1px}' +
    '.cb-st.off .cb-att{background:rgba(244,63,94,.9);color:#fff}' +
    '.cb-st .cb-mn{position:absolute;left:6px;top:48px;min-width:38px;min-height:38px;width:38px;height:38px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.42);color:#fff;font:700 .95rem/1 Fredoka,sans-serif;letter-spacing:1px;cursor:pointer;z-index:6;display:inline-flex;align-items:center;justify-content:center}.cb-st.off .cb-mn{left:6px}.cb-st .cb-mn:hover{background:rgba(0,0,0,.62)}' +
    '@media(max-width:760px){.cb-st .cb-att{min-width:44px;min-height:44px;height:44px}.cb-st .cb-mn{top:54px;min-width:44px;min-height:44px;width:44px;height:44px}}' +
    '#cb-pop{position:fixed;z-index:99990;background:#1e1b4b;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:6px;display:flex;flex-direction:column;gap:2px;min-width:200px;box-shadow:0 18px 50px rgba(0,0,0,.6);font-family:Fredoka,system-ui,sans-serif}#cb-pop b{color:#fde68a;font-weight:600;padding:6px 10px 4px;font-size:.95rem}#cb-pop button{border:0;background:none;color:#fff;font:500 .95rem Fredoka,sans-serif;text-align:left;padding:9px 10px;border-radius:9px;cursor:pointer}#cb-pop button:hover{background:rgba(255,255,255,.14)}' +
    '.cb-grp{position:fixed;inset:0;z-index:99997;background:rgba(10,5,40,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Fredoka,system-ui,sans-serif;color:#fff}.cb-grp>div{background:linear-gradient(180deg,#5b34c8,#3b2399);border:2px solid rgba(255,255,255,.3);border-radius:28px;padding:22px 26px;max-width:1100px;width:100%;max-height:90vh;overflow:auto;text-align:center}.cb-grp h2{margin:0 0 12px;font-weight:600}.cb-gg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;text-align:left}.cb-gg div.g{background:rgba(255,255,255,.14);border-radius:18px;padding:12px 16px;border-top:6px solid var(--c)}.cb-gg b{display:block;font-weight:600;margin-bottom:4px;color:#fde68a}.cb-grp .row{display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap}.cb-grp button{border:0;border-bottom:5px solid rgba(0,0,0,.35);border-radius:14px;background:#22c55e;color:#fff;font:600 1rem Fredoka,sans-serif;min-height:56px;padding:10px 20px;cursor:pointer;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),border-bottom-width .12s}.cb-grp button:active{transform:translateY(4px);border-bottom-width:1px}.cb-grp button.g2{background:rgba(255,255,255,.2)}' +
    '.cb-gnums{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:14px 0 18px}' +
    '.cb-gnums button.cb-gnum{min-width:78px;min-height:72px;font-size:1.85rem;font-weight:800;border-radius:20px;background:#38bdf8;color:#06101f;border-bottom:5px solid #0369a1}' +
    '.cb-gnums button.cb-gnum.on{background:#f59e0b;color:#2b1700;border-bottom-color:#b45309}' +
    '.cb-hat{font-size:.78rem;font-weight:700;color:#cbd5e1;padding:0 6px;white-space:nowrap;align-self:center}' +
    ':root{--cb-side-w:250px}html.class-mode{--cb-side-w:112px}body:has(.app-sidebar.is-collapsed){--cb-side-w:68px}@media(max-width:900px){:root,html.class-mode{--cb-side-w:0px}}' +
    '.cb-dock{gap:6px;padding:6px 10px;border-radius:20px;flex-wrap:wrap;left:calc(50% + (var(--cb-side-w, 250px) / 2));width:max-content;max-width:calc(100vw - var(--cb-side-w, 250px) - 24px);overflow:visible}.cb-dock button{padding:7px 12px;font-size:.86rem;border-radius:12px;border-bottom-width:3px;white-space:nowrap;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .14s}.cb-dock button.sm{padding:5px 8px}.cb-dock button.ic{padding:7px 9px;font-size:1rem}.cb-dock .sep{margin:2px 2px}' +
    '.cb-tm-pills{display:inline-flex;gap:3px;background:rgba(0,0,0,.18);padding:3px;border-radius:13px;align-items:center}' +
    '.cb-more-wrap{position:relative;display:inline-flex}' +
    '.cb-more-menu{position:absolute;right:0;bottom:calc(100% + 10px);background:#1e1b4b;border:1px solid rgba(255,255,255,.26);border-radius:18px;padding:8px;display:none;grid-template-columns:repeat(2,minmax(138px,1fr));gap:6px;box-shadow:0 20px 50px rgba(0,0,0,.6);z-index:80;transform-origin:bottom right;animation:cbPopUp .16s cubic-bezier(.16,1,.3,1)}' +
    '.cb-more-menu.open{display:grid}' +
    '@keyframes cbPopUp{from{opacity:0;transform:translateY(6px) scale(.95)}}' +
    '.cb-dock .cb-more-menu button{justify-content:flex-start;width:100%;background:rgba(255,255,255,.12)!important;color:#fff!important;border-bottom:3px solid rgba(0,0,0,.35)!important;font-size:.85rem!important;padding:8px 11px!important;border-radius:11px!important}' +
    '.cb-dock .cb-more-menu button:hover{background:rgba(255,255,255,.22)!important}' +
    '.cb-goal.won{background:linear-gradient(90deg,rgba(251,191,36,.45),rgba(244,63,94,.45));animation:cbPulse 1.6s infinite}' +
    '.cb-gm{position:fixed;inset:0;z-index:99996;background:rgba(10,5,40,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Fredoka,system-ui,sans-serif;color:#fff}' +
    '.cb-gm>div{background:linear-gradient(180deg,#5b34c8,#3b2399);border:2px solid rgba(255,255,255,.3);border-radius:28px;padding:22px 26px;width:min(720px,96vw);max-height:92vh;overflow:auto;box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
    '.cb-gm h2{margin:0 0 6px;font-weight:600;font-size:1.7rem}.cb-gm p{margin:4px 0 12px;opacity:.85}.cb-gm label{display:block;font-weight:600;margin:12px 0 6px}' +
    '.cb-gm .opts{display:flex;flex-wrap:wrap;gap:8px}.cb-gm .opts button{border:2px solid rgba(255,255,255,.25);border-bottom-width:4px;background:rgba(255,255,255,.1);color:#fff;border-radius:14px;padding:8px 13px;font:500 .95rem Fredoka,sans-serif;cursor:pointer}' +
    '.cb-gm .opts button.on{background:#fbbf24;color:#4a2300;border-color:#b45309}.cb-gm input{font:500 1rem Fredoka,sans-serif;padding:9px 12px;border-radius:12px;border:2px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;width:100%}' +
    '.cb-gm .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;justify-content:flex-end}.cb-gm .row button{border:0;border-bottom:5px solid rgba(0,0,0,.3);border-radius:14px;background:#22c55e;color:#fff;font:600 1.05rem Fredoka,sans-serif;padding:10px 20px;cursor:pointer}.cb-gm .row button.g2{background:rgba(255,255,255,.18)}' +
    '.cb-gm .row button:active,.cb-gm .opts button:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.cb-win2{text-align:center}.cb-win2 .big{font-size:5.5rem;line-height:1;animation:cbPulse 1.2s infinite}.cb-win2 h2{font-size:2.6rem!important;margin:10px 0}.cb-win2 .prize{display:inline-block;background:#fbbf24;color:#4a2300;font-weight:700;font-size:1.6rem;border-radius:18px;padding:10px 22px;margin:6px 0 10px}' +
    '.cb-win2 .todo{background:rgba(0,0,0,.25);border-radius:16px;padding:10px 14px;text-align:left;margin:10px 0;line-height:1.5}.cb-hist{font-size:.85rem;opacity:.8;margin-top:10px}' +
    '.cb-conf{position:fixed;inset:0;pointer-events:none;z-index:99997;overflow:hidden}.cb-conf i{position:absolute;top:-6vh;font-style:normal;animation:cbFall 2.6s linear forwards}@keyframes cbFall{to{transform:translateY(112vh) rotate(540deg)}}' +
    '@media(max-width:1100px){.cb-dock{gap:5px;padding:7px 8px;border-radius:18px}.cb-dock button{padding:7px 10px;font-size:.82rem;border-radius:12px}.cb-dock .sep{display:none}}' +
    '@media(max-width:640px){.cb{padding:14px 12px 120px}.cb-mg{grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}.cb-hd h1{font-size:1.5rem}.cb-tm div{min-width:76px;padding:6px 10px}.cb-tm b{font-size:1.4rem}}' +
    /* Short wide screens (laptops, most smartboards): pupils first. The title, the timer tiles, today's lessons
       and the goal bar each take one slim row, so two rows of pupils fit instead of one. */
    '@media(min-width:900px) and (max-height:900px){.cb{padding-top:12px}' +
    '.cb-hd{gap:8px 10px}.cb-hd h1{font-size:1.5rem;white-space:nowrap}.cb-hd small{font-size:.8rem;white-space:nowrap}.cb-hd .cb-sw{flex:0 1 auto}' +
    '.cb-tm{flex-wrap:nowrap;gap:6px}.cb-tm div{min-width:70px;padding:4px 10px;border-radius:14px}.cb-tm b{font-size:1.35rem}.cb-tm small{font-size:.68rem}' +
    '.cb-today{margin-top:8px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.cb-today::-webkit-scrollbar{display:none}' +
    '.cb-today .lab{flex:0 0 auto}.cb-today a{flex:1 1 0;min-width:230px;max-width:480px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px 12px}.cb-today button{flex:0 0 auto;white-space:nowrap;padding:6px 12px}' +
    '.cb-goal{margin:8px 0 10px;padding:6px 16px}.cb-goal .bar{height:16px}.cb-goal b{font-size:1rem}' +
    '.cb-mg{grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:10px}.cb-st{padding:8px 6px 8px;border-radius:20px}.cb-st b.n{font-size:1rem}.cb-add{margin-top:4px}.cb-add button{min-height:36px;padding:6px 12px}}' +
    '@media(min-width:1200px) and (max-height:900px){.cb-hd{flex-wrap:nowrap}}';
  /* Discipline tools (minus points and flags): OFF by default in every new session. When they are ON the flags are visible to everybody who sees the board (also in Class Mode), so switch them off before you project the board if you do not want that. */
  var disc = false; try { disc = sessionStorage.getItem('cb_disc') === '1'; } catch (e) { disc = false; }
  function discOn() { return disc; }
  /* today's stage for a pupil (0 = none, 1-6) and the stage list from the Command Center */
  function flagOf(id) { var t = 0; try { t = root.CommandCenter && root.CommandCenter.ladderTop ? root.CommandCenter.ladderTop(id) : 0; } catch (e) { t = 0; } return t || 0; }
  function stages() { return (root.CommandCenter && root.CommandCenter.stages) || []; }
  function stageBadge(id) { var n = flagOf(id), x = stages()[n - 1]; if (!x) return ''; return '<span class="cb-fl" style="background:' + x.c + ';color:' + x.ink + '" title="Stage ' + n + ' of 6 today">' + n + '<small>' + esc(x.short) + '</small></span>'; }
  function stageStrip() { var L = stages(); if (!L.length) return ''; return '<div class="cb-stages"><b>Our stages</b>' + L.map(function (x) { return '<span style="background:' + x.c + ';color:' + x.ink + '"><i>' + x.s + '</i>' + x.icon + ' ' + esc(x.short) + '</span>'; }).join('<em>➜</em>') + '</div>'; }
  var EXTRA_CSS = '.cb-look{font:inherit;font-weight:800;border:0;border-bottom:4px solid rgba(0,0,0,.3);border-radius:12px;padding:6px 12px;cursor:pointer;background:rgba(255,255,255,.85);color:#3b0764;margin-left:8px}.cb-look:active{transform:translateY(3px);border-bottom-width:1px}.cb-st img.cb-mon.pa-av{aspect-ratio:3/4;object-position:center bottom}' + '.cb-dsc{font:inherit;font-weight:800;border:0;border-bottom:4px solid rgba(0,0,0,.3);border-radius:12px;padding:6px 12px;cursor:pointer;background:rgba(255,255,255,.7);color:#334155;margin-left:8px}.cb-dsc.on{background:#fecaca;color:#7f1d1d}' +
    '.cb-dis{display:flex;gap:4px;margin-top:4px}.cb-dis button{flex:1;font:inherit;font-weight:800;font-size:.85rem;border:0;border-bottom:3px solid rgba(0,0,0,.3);border-radius:9px;padding:3px 0;cursor:pointer;background:#fecaca;color:#7f1d1d}.cb-dis button.fl{background:#e2e8f0;color:#0f172a}' +
    '.cb-fl{position:absolute;left:6px;top:6px;display:flex;align-items:center;gap:5px;font-weight:900;font-size:1.25rem;line-height:1;padding:4px 9px 4px 7px;border-radius:999px;box-shadow:0 0 0 3px #fff,0 3px 8px rgba(0,0,0,.35);pointer-events:none;z-index:3}.cb-fl small{font-size:.72rem;font-weight:800}' +
    '.cb-stages{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 14px;padding:8px 12px;border-radius:16px;background:rgba(15,23,42,.82);color:#fff;font-weight:800}.cb-stages b{margin-right:6px}.cb-stages span{display:inline-flex;align-items:center;gap:6px;padding:5px 11px 5px 5px;border-radius:999px;font-size:.9rem}.cb-stages span i{font-style:normal;background:rgba(255,255,255,.9);color:#0f172a;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center}.cb-stages em{font-style:normal;opacity:.6}' +
    '.cb-flagm{position:fixed;z-index:9600;background:#0f172a;color:#fff;border-radius:14px;padding:8px;display:grid;gap:5px;min-width:300px;max-width:360px;max-height:calc(100vh - 16px);overflow:auto;box-shadow:0 8px 28px rgba(0,0,0,.5);font-family:inherit}.cb-flagm b{font-size:.9rem;padding:2px 6px}' +
    '.cb-flagm button{font:inherit;font-weight:700;text-align:left;border:0;border-radius:9px;padding:7px 10px;cursor:pointer;background:#1e293b;color:#fff}.cb-flagm button:hover{background:#334155}' +
    '.cb-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#2f1519;color:#fecaca;border:1px solid #7f1d1d;border-radius:12px;padding:10px 16px;z-index:9700;display:flex;gap:12px;align-items:center;font-weight:700}.cb-toast button{background:#fecaca;color:#2f1519;border:0;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer}';
  
  var TEAM_THEMES = {
    'golden eagles': {
      mascot: 'assets/monsters/art/emberwing_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/fairytale_oak.jpg',
      motto: 'High Flyers & Bold Achievers',
      accent: '#fbbf24',
      border: 'rgba(251,191,36,0.6)',
      glow: 'rgba(251,191,36,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(35,26,10,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'emerald forest': {
      mascot: 'assets/monsters/art/florasprout_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/bg_forest_canopy.jpg',
      motto: 'Deep Roots, Growing Strong',
      accent: '#34d399',
      border: 'rgba(52,211,153,0.6)',
      glow: 'rgba(52,211,153,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,35,24,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'ocean explorers': {
      mascot: 'assets/monsters/art/aquafind_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/storybook_pond.jpg',
      motto: 'Navigating Wonder & Depths',
      accent: '#38bdf8',
      border: 'rgba(56,189,248,0.6)',
      glow: 'rgba(56,189,248,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,28,45,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'cosmic phoenix': {
      mascot: 'assets/monsters/art/astralight_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/sleepy-night-room.webp',
      motto: 'Rising Together into the Stars',
      accent: '#f472b6',
      border: 'rgba(244,114,182,0.6)',
      glow: 'rgba(244,114,182,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(38,12,28,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'star navigators': {
      mascot: 'assets/monsters/art/astralight_growing.webp',
      bgImg: 'assets/packs/backgrounds/sleepy-night-room.webp',
      motto: 'Guiding the Way Forward',
      accent: '#a78bfa',
      border: 'rgba(167,139,250,0.6)',
      glow: 'rgba(167,139,250,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(26,14,48,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'crystal panthers': {
      mascot: 'assets/monsters/art/frostfluff_ultimate.webp',
      bgImg: 'assets/unit3-arctic/bg_station.jpg',
      motto: 'Swift, Sharp & Fearless',
      accent: '#22d3ee',
      border: 'rgba(34,211,238,0.6)',
      glow: 'rgba(34,211,238,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,30,42,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'thunder wolves': {
      mascot: 'assets/monsters/art/sparktail_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/toadstools.jpg',
      motto: 'Loyal Pack, Unstoppable Energy',
      accent: '#fbbf24',
      border: 'rgba(251,191,36,0.6)',
      glow: 'rgba(251,191,36,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(38,24,8,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'solar phoenix': {
      mascot: 'assets/monsters/art/emberwing_growing.webp',
      bgImg: 'assets/packs/backgrounds/sleepy-awake-room.webp',
      motto: 'Blazing Bright with Courage',
      accent: '#f87171',
      border: 'rgba(248,113,113,0.6)',
      glow: 'rgba(248,113,113,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(42,12,12,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'mystic dragons': {
      mascot: 'assets/monsters/art/emberwing_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/rabbit_hole_oak.jpg',
      motto: 'Ancient Wisdom & Dragon Flame',
      accent: '#c084fc',
      border: 'rgba(192,132,252,0.6)',
      glow: 'rgba(192,132,252,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(28,14,48,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'solar voyagers': {
      mascot: 'assets/monsters/art/sparktail_growing.webp',
      bgImg: 'assets/unit3-arctic/bg_city.jpg',
      motto: 'Journeying into the Cosmos',
      accent: '#fde047',
      border: 'rgba(253,224,71,0.6)',
      glow: 'rgba(253,224,71,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(36,22,8,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'diamond titans': {
      mascot: 'assets/monsters/art/terrashell_ultimate.webp',
      bgImg: 'assets/unit3-arctic/bg_arctic.jpg',
      motto: 'Unbreakable Strength & Clarity',
      accent: '#67e8f9',
      border: 'rgba(103,232,249,0.6)',
      glow: 'rgba(103,232,249,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,30,42,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'cyber knights': {
      mascot: 'assets/monsters/art/breezefin_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/evidence_board_bg.jpg',
      motto: 'Honor, Code & Team Unity',
      accent: '#60a5fa',
      border: 'rgba(96,165,250,0.6)',
      glow: 'rgba(96,165,250,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(12,22,48,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'golden starlights': {
      mascot: 'assets/monsters/art/astralight_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/wooden_signpost.jpg',
      motto: 'Shining Together As One',
      accent: '#fef08a',
      border: 'rgba(254,240,138,0.6)',
      glow: 'rgba(254,240,138,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(35,26,10,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'book wizards': {
      mascot: 'assets/monsters/art/florasprout_growing.webp',
      bgImg: 'assets/packs/backgrounds/fairytale_oak.jpg',
      motto: 'Words, Wonder & Endless Magic',
      accent: '#6ee7b7',
      border: 'rgba(110,231,183,0.6)',
      glow: 'rgba(110,231,183,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,35,24,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'galactic navigators': {
      mascot: 'assets/monsters/art/astralight_growing.webp',
      bgImg: 'assets/packs/backgrounds/sleepy-night-room.webp',
      motto: 'Charting Uncharted Worlds',
      accent: '#38bdf8',
      border: 'rgba(56,189,248,0.6)',
      glow: 'rgba(56,189,248,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(8,26,45,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    },
    'apex guardians': {
      mascot: 'assets/monsters/art/terrashell_advanced.webp',
      bgImg: 'assets/packs/backgrounds/mossy_boulder.jpg',
      motto: 'Shields Up, Defending Excellence',
      accent: '#93c5fd',
      border: 'rgba(147,197,253,0.6)',
      glow: 'rgba(147,197,253,0.35)',
      cardBg: 'linear-gradient(180deg, rgba(12,22,48,0.88) 0%, rgba(10,16,30,0.96) 100%)'
    }
  };
  function getTeamThemeMeta(name, fallbackColor) {
    var key = (name || '').toLowerCase().trim();
    if (TEAM_THEMES[key]) return TEAM_THEMES[key];
    var col = fallbackColor || '#38bdf8';
    return {
      mascot: 'assets/monsters/art/sparktail_ultimate.webp',
      bgImg: 'assets/packs/backgrounds/bg_forest_canopy.jpg',
      motto: 'United Classroom Team',
      accent: col,
      border: col + '88',
      glow: col + '44',
      cardBg: 'linear-gradient(180deg, rgba(15,23,42,0.9) 0%, rgba(30,41,59,0.96) 100%)'
    };
  }
  /* ---------- Points with a reason (teacher request, 25 Nov 2026) ----------
     One tap picks WHY (sticky) and HOW MANY; every +XP on the board is saved with that reason. */
  var WHY = [
    { k: 'speaking', e: '🗣️', t: 'Speaking' }, { k: 'listening', e: '👂', t: 'Listening' },
    { k: 'reading', e: '📖', t: 'Reading' }, { k: 'writing', e: '✏️', t: 'Writing' },
    { k: 'words', e: '🔤', t: 'New words' }, { k: 'helping', e: '🤝', t: 'Helping' },
    { k: 'effort', e: '💪', t: 'Effort' }, { k: 'homework', e: '🏠', t: 'Homework' }
  ];
  var AMTS = [5, 10, 20];
  function whyNow() {
    var k = ''; try { k = localStorage.getItem('cb_why') || ''; } catch (e) { /* ignore */ }
    return WHY.filter(function (w) { return w.k === k; })[0] || WHY[0];
  }
  var AMT_MAX = 200;   /* "+?" lets the teacher pick any amount, e.g. many sentences written (27 Nov 2026) */
  function amtNow() {
    var n = 10; try { n = parseInt(localStorage.getItem('cb_amt') || '10', 10); } catch (e) { /* ignore */ }
    return (n >= 1 && n <= AMT_MAX) ? n : 10;
  }
  var LESSON_MODE_KEY = 'cb_lesson_mode';
  function lessonModeOn() {
    try { return sessionStorage.getItem(LESSON_MODE_KEY) !== '0'; } catch (e) { return true; }
  }
  function setLessonMode(on) {
    try { sessionStorage.setItem(LESSON_MODE_KEY, on ? '1' : '0'); } catch (e) {}
  }
  var TOP4_KEYS = ['speaking', 'listening', 'writing', 'helping'];
  function customLabel(a) { return AMTS.indexOf(a) >= 0 ? '+?' : '+' + a; }
  function whyBar() {
    var w = whyNow(), a = amtNow(), lm = lessonModeOn();
    var shownWhy = lm
      ? WHY.filter(function (x) { return TOP4_KEYS.indexOf(x.k) >= 0 || x.k === w.k; })
      : WHY;
    var shownAmts = lm ? [5, 10] : AMTS;
    return '<div class="cb-why' + (lm ? ' is-lesson' : '') + '" id="cb-why"><span class="lab">' + (lm ? 'Lesson:' : 'Points for:') + '</span>' +
      shownWhy.map(function (x) { return '<button type="button" class="' + (x.k === w.k ? 'on' : '') + '" data-why="' + x.k + '" onclick="ClassBoard.setWhy(\'' + x.k + '\')">' + x.e + ' ' + x.t + '</button>'; }).join('') +
      '<span class="sep"></span>' +
      shownAmts.map(function (n) { return '<button type="button" class="amt' + (n === a ? ' on' : '') + '" data-amt="' + n + '" onclick="ClassBoard.setAmt(' + n + ')">+' + n + '</button>'; }).join('') +
      (!lm ? '<button type="button" class="amt' + (AMTS.indexOf(a) < 0 ? ' on' : '') + '" data-amt="custom" title="Any amount" onclick="ClassBoard.customAmt()">' + customLabel(a) + '</button>' : '') +
      (lm
        ? '<button type="button" class="cb-lm-toggle" onclick="ClassBoard.toggleLessonMode()" title="Show all reasons, Today strip, class goal, and full classroom tools">🧰 All Tools</button>'
        : '<span class="sep"></span><button type="button" title="Season 2 routine: select Writing +10 XP and set 5-minute Exit Sentence timer" style="background:#FFF0D9;border-color:#C99A3B" onclick="ClassBoard.setWhy(\'writing\');ClassBoard.setAmt(10);ClassBoard.preset(300)">✏️ 5m Exit Sentence</button>' +
          '<button type="button" class="cb-lm-toggle on" onclick="ClassBoard.toggleLessonMode()" title="Switch back to calm Lesson Mode (top 4 reasons + more pupils on screen)">🎓 Lesson Mode</button>') +
      '</div>';
  }
  var CB_STAR_DARK_SVG = '<svg class="cb-ico-star" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>';
  var CB_STAR_BTN_SVG = '<svg class="cb-ico-star" width="16" height="16" viewBox="0 0 24 24" fill="#FFF7D6" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>';
  var CB_CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  var CB_DOTS_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg>';
  function addLabel() { return CB_STAR_BTN_SVG + '<span>+' + amtNow() + ' XP</span>'; }
  var WHY_CSS = '.cb-why{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 8px;padding:6px 10px;background:#fff8ec;border:3px solid #ffb320;border-radius:18px}' +
    '.cb-why .lab{font-weight:900;color:#2b1d40;margin-right:2px}' +
    '.cb-why button{font:inherit;font-weight:800;font-size:.95rem;min-height:40px;padding:0 12px;border-radius:999px;border:2px solid #f1dfb8;border-bottom:4px solid #e3c98f;background:#fff;color:#2b1d40;cursor:pointer;transition:transform .15s cubic-bezier(.175,.885,.32,1.275)}' +
    '.cb-why button:active{transform:translateY(3px)}' +
    '.cb-why button.on{background:#2fc58a;border-color:#1d8f62;color:#fff}' +
    '.cb-why button.amt.on{background:#4f9dff;border-color:#2f6fc2}' +
    '.cb-why .sep{width:2px;height:22px;background:#f1dfb8;margin:0 3px}' +
    '.cb-why .cb-lm-toggle{background:#FFFDF7;border-color:#C99A3B;border-bottom-color:#8A5A1E;color:#3B2A1A;margin-left:auto}' +
    '.cb-why .cb-lm-toggle.on{background:#1F8A8A;border-color:#46B5B5;border-bottom-color:#0F5257;color:#fff}' +
    '.cb-why .cb-lm-undo{background:#FFFDF7;border-color:#DCC596;color:#7A6248}.cb-why .cb-lm-undo.has{background:#FFF3CD;border-color:#C99A3B;color:#3B2A1A}' +
    '.cb-turn-dot{position:absolute;top:6px;left:34px;z-index:4;width:22px;height:22px;border-radius:50%;background:#FFF3CD;border:2px solid #C99A3B;color:#9A6700;display:grid;place-items:center;font-size:.72rem;box-shadow:0 2px 6px rgba(59,42,26,.18);pointer-events:none}' +
    '#cb-root:not(.cb-np).lesson-mode .cb-today,#cb-root:not(.cb-np).lesson-mode .cb-goal{display:none!important}' +
    '#cb-root:not(.cb-np).lesson-mode .cb-dock .cb-full-only{display:none!important}' +
    /* legacy compact top bars (scoped strictly away from .cb-np Neo-Pop board) */
    'html body #cb-root:not(.cb-np) .cb-why{gap:4px;margin:4px 0;padding:3px 8px;border-width:2px;border-radius:14px}' +
    'html body #cb-root:not(.cb-np) .cb-why .lab{font-size:.82rem}' +
    'html body #cb-root:not(.cb-np) .cb-why button{min-height:28px;padding:0 9px;font-size:.78rem;border-width:1.5px;border-bottom-width:3px}' +
    'html body #cb-root:not(.cb-np) .cb-hd{gap:10px}' +
    'html body #cb-root:not(.cb-np) .cb-hd h1{font-size:1.45rem}' +
    'html body #cb-root:not(.cb-np) .cb-hd small{font-size:.78rem}' +
    'html body #cb-root:not(.cb-np) .cb-hd button,html body #cb-root:not(.cb-np) .cb-hd select{padding:4px 10px !important;font-size:.8rem !important;min-height:0 !important}' +
    'html body #cb-root:not(.cb-np) .cb-tm div{min-width:60px !important;padding:2px 8px !important}' +
    'html body #cb-root:not(.cb-np) .cb-tm b{font-size:1.1rem !important}' +
    'html body #cb-root:not(.cb-np) .cb-tm small{font-size:.66rem !important}' +
    'html body #cb-root:not(.cb-np) .cb-tabs{margin:4px 0 0;gap:5px}' +
    'html body #cb-root:not(.cb-np) .cb-tabs button{padding:3px 12px;font-size:.82rem;border-bottom-width:3px}' +
    'html body #cb-root:not(.cb-np) .cb-today{margin:4px 0 0;padding:3px 8px !important;gap:5px;font-size:.82rem}' +
    'html body #cb-root:not(.cb-np) .cb-today a,html body #cb-root:not(.cb-np) .cb-today button{padding:3px 10px !important;font-size:.8rem !important;border-bottom-width:3px !important}' +
    'html body #cb-root:not(.cb-np) .cb-goal{margin:4px 0 6px;padding:4px 12px;gap:10px;border-radius:14px}' +
    'html body #cb-root:not(.cb-np) .cb-goal b{font-size:.85rem}' +
    'html body #cb-root:not(.cb-np) .cb-goal .bar{height:12px}' +
    'html body #cb-root:not(.cb-np) .cb-add button{min-height:28px;padding:3px 10px;font-size:.8rem}' +
    'html body #cb-root:not(.cb-np) .cb-dock{gap:4px !important;padding:5px 7px !important}' +
    'html body #cb-root:not(.cb-np) .cb-dock button{padding:5px 8px !important;font-size:.72rem !important;border-bottom-width:3px !important}' +
    'html body #cb-root:not(.cb-np) .cb-dock .cb-hat{font-size:.7rem}';

  var CAMPS_CSS = '' +
    /* ═══ Liquid-Glass 4-Camp Spatial Smartboard Mode (Season 2: Lantern Island) ═══ */
    '#cb-root.cb.is-camps{font-family:"Plus Jakarta Sans",Fredoka,Nunito,system-ui,sans-serif;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:9px 12px 10px!important;border-radius:21px!important;display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;overflow:hidden;background:#1a1c30;color:#fff}' +
    '#cb-root.cb.is-camps:fullscreen{height:100vh!important;border-radius:0;padding:12px 18px 16px!important}' +
    '#cb-root.is-camps .pr-cb,#cb-root.is-camps .s2-chip{display:none!important}' +
    '.cb-camps-courtyard{position:absolute;inset:-20px;z-index:0;pointer-events:none;background:url("season2/art/bg_walkout_tunnel.webp") center 44%/cover no-repeat;filter:blur(12px) saturate(1.3) brightness(.95);transform:scale(1.06)}' +
    '.cb-camps-courtyard::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 12% 14%,rgba(255,190,70,.38) 0%,transparent 38%),radial-gradient(circle at 88% 18%,rgba(56,189,248,.28) 0%,transparent 40%),radial-gradient(circle at 80% 84%,rgba(244,114,182,.26) 0%,transparent 42%),linear-gradient(180deg,rgba(18,24,46,.32) 0%,rgba(14,19,38,.48) 100%)}' +
    /* Top Crystal-Clear Liquid-Glass HUD Capsule */
    '.cb-camps-toprow{position:relative;z-index:20;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:nowrap}' +
    '.cb-hud-capsule{display:inline-flex;align-items:center;gap:12px;padding:6px 18px;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.32) 0%,rgba(24,36,64,.68) 100%);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:2px solid rgba(255,255,255,.68);box-shadow:0 10px 28px rgba(6,10,22,.46),inset 0 2px 2px rgba(255,255,255,.82),inset 0 -2px 6px rgba(15,23,42,.38);max-width:100%;position:relative}' +
    '.cb-cap-cls{appearance:none;-webkit-appearance:none;font:800 .98rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;color:#fff!important;background:rgba(15,23,42,.36) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath fill=\'%23ffffff\' d=\'M1.4 1.2 6 5.8l4.6-4.6 1.1 1.1L6 8 .3 2.3z\'/%3E%3C/svg%3E") right 10px center/10px no-repeat;border:1.5px solid rgba(255,255,255,.46);border-radius:999px;padding:6px 28px 6px 13px;cursor:pointer;text-shadow:0 1px 3px rgba(0,0,0,.5)}' +
    '.cb-cap-cls option{background:#1e293b;color:#fff}' +
    '.cb-cap-div{width:1.5px;height:22px;background:rgba(255,255,255,.34);flex:0 0 auto}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal{margin:0!important;padding:3px 8px!important;background:transparent!important;border:0!important;border-radius:999px;display:inline-flex!important;align-items:center;gap:9px;cursor:pointer;min-width:0;color:#fff!important}' +
    '.cb-cap-lantern{width:22px;height:22px;object-fit:contain;filter:drop-shadow(0 0 6px rgba(251,191,36,.9));flex:0 0 auto}' +
    '.cb-cap-gcol{display:flex;flex-direction:column;gap:3px;min-width:222px}' +
    '.cb-cap-grow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.83rem;font-weight:800;color:#fff!important;text-shadow:0 1px 4px rgba(0,0,0,.65);white-space:nowrap}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal .cb-cap-grow b.l{color:#ffffff!important;font-size:.83rem!important;font-weight:800!important;text-shadow:0 1px 4px rgba(0,0,0,.68)!important}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal .cb-cap-grow em.cb-cap-gscore{font-style:normal;color:#fde047!important;font-weight:900!important;font-variant-numeric:tabular-nums;text-shadow:0 1px 4px rgba(0,0,0,.68)!important}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal .bar{width:100%;height:11px!important;border-radius:999px;background:rgba(15,23,42,.62)!important;border:1px solid rgba(255,255,255,.4)!important;box-shadow:inset 0 2px 4px rgba(0,0,0,.5);overflow:hidden}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal .bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#fef08a 0%,#fbbf24 55%,#f59e0b 100%)!important;box-shadow:0 0 12px rgba(251,191,36,.95),inset 0 2px 1px rgba(255,255,255,.8);transition:width .45s ease}' +
    '.cb-cap-chest{width:32px;height:32px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45));flex:0 0 auto;transition:transform .16s ease}' +
    '#cb-root.is-camps #cb-goal.cb-cap-goal:hover .cb-cap-chest{transform:scale(1.1) rotate(-4deg)}' +
    '#cb-root.is-camps #cb-clock.cb-cap-clock{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:rgba(15,23,42,.44);border:1.5px solid rgba(255,255,255,.42);cursor:pointer;font-variant-numeric:tabular-nums;color:#fff!important;transition:transform .12s,background .15s}' +
    '#cb-root.is-camps #cb-clock.cb-cap-clock span{color:#fde047!important;font-size:.95rem}' +
    '#cb-root.is-camps #cb-clock.cb-cap-clock:hover{background:rgba(255,255,255,.22)}' +
    '#cb-root.is-camps #cb-clock.cb-cap-clock.run{background:rgba(16,185,129,.42);border-color:#6ee7b7;box-shadow:0 0 14px rgba(52,211,153,.45)}' +
    '#cb-root.is-camps #cb-clock.cb-cap-clock b{font-size:1.08rem!important;font-weight:900;color:#fff!important;line-height:1}' +
    '.cb-cap-views{display:inline-flex;align-items:center;gap:4px;background:rgba(15,23,42,.42);padding:3px;border-radius:999px;border:1px solid rgba(255,255,255,.28)}' +
    '.cb-cap-views button{border:0;background:transparent;color:rgba(255,255,255,.9);font:800 .78rem/1 "Plus Jakarta Sans",system-ui,sans-serif;padding:5px 10px;border-radius:999px;cursor:pointer;transition:background .15s,color .15s}' +
    '.cb-cap-views button:hover{color:#fff;background:rgba(255,255,255,.16)}' +
    '.cb-cap-views button.on{background:linear-gradient(180deg,#FFE49E 0%,#F59E0B 100%);color:#2B1700;box-shadow:0 2px 8px rgba(245,158,11,.45)}' +
    /* Main 2-Column Spatial Stage: 2x2 Bento Grid + Right Quick-Cast Palette (zero overlap!) */
    '.cb-camps-body{position:relative;z-index:10;display:grid;grid-template-columns:minmax(0,1fr) 124px;grid-template-rows:minmax(0,1fr)!important;gap:10px;min-height:0!important;max-height:100%!important;height:100%;overflow:hidden;align-items:stretch}' +
    '.cb-camps-bento-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))!important;gap:10px;min-height:0!important;max-height:100%!important;height:100%;overflow:hidden}' +
    /* Wet-Crystal Liquid-Glass Bento Window */
    '.cb-camp-bento{position:relative;border-radius:24px;display:flex;flex-direction:column;min-height:0;overflow:hidden;padding:8px 11px 9px;background:var(--camp-tint);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:2.5px solid rgba(var(--camp-rgb),.88);box-shadow:0 12px 28px -8px rgba(4,8,18,.62),0 0 22px -4px rgba(var(--camp-rgb),.48),inset 0 2px 3px rgba(255,255,255,.78),inset 0 -3px 8px rgba(0,0,0,.32)}' +
    '.cb-camp-bento.camp-0{--camp-rgb:251,191,36;--camp-accent:#fbbf24;--camp-pill:#d97706;--camp-lip:#92400e;--camp-tint:linear-gradient(155deg,rgba(217,138,24,.58) 0%,rgba(105,54,10,.78) 100%)}' +
    '.cb-camp-bento.camp-1{--camp-rgb:52,211,153;--camp-accent:#34d399;--camp-pill:#059669;--camp-lip:#065f46;--camp-tint:linear-gradient(155deg,rgba(16,148,106,.58) 0%,rgba(8,64,48,.80) 100%)}' +
    '.cb-camp-bento.camp-2{--camp-rgb:56,189,248;--camp-accent:#38bdf8;--camp-pill:#0284c7;--camp-lip:#075985;--camp-tint:linear-gradient(155deg,rgba(18,132,199,.60) 0%,rgba(10,54,90,.80) 100%)}' +
    '.cb-camp-bento.camp-3{--camp-rgb:244,114,182;--camp-accent:#f472b6;--camp-pill:#db2777;--camp-lip:#831843;--camp-tint:linear-gradient(155deg,rgba(214,62,138,.58) 0%,rgba(80,20,86,.80) 100%)}' +
    '.cb-camp-bg{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center 36%;opacity:.25;mix-blend-mode:screen;pointer-events:none}' +
    '.cb-camp-sheen{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.36) 0%,rgba(255,255,255,.12) 17%,transparent 35%,transparent 68%,rgba(255,255,255,.09) 84%,transparent 100%);border-radius:inherit}' +
    /* Camp Header */
    '.cb-camp-top{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:1px 4px 4px;flex:0 0 auto}' +
    '.cb-camp-title-wrap{display:flex;align-items:center;gap:8px;min-width:0}' +
    '.cb-camp-crest{width:28px;height:28px;border-radius:50%;object-fit:contain;background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.65);padding:2px;box-shadow:0 2px 8px rgba(0,0,0,.3);flex:0 0 auto}' +
    '.cb-camp-name{margin:0;font:900 clamp(.86rem,1.08vw,1.1rem)/1.05 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-camp-xppill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,.42);border:1px solid rgba(255,255,255,.3);font:800 .74rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;color:#fde68a;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.cb-camp-squad-btn{appearance:none;border:1.5px solid rgba(255,255,255,.68);border-bottom:4px solid var(--camp-lip);border-radius:999px;padding:4px 12px;min-height:30px;background:linear-gradient(180deg,rgba(255,255,255,.32) 0%,var(--camp-pill) 35%,var(--camp-lip) 100%);color:#fff;font:900 .78rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.35),inset 0 1px 1px rgba(255,255,255,.75);transition:transform .12s cubic-bezier(.175,.885,.32,1.275),filter .14s;white-space:nowrap;flex:0 0 auto}' +
    '.cb-camp-squad-btn:hover{filter:brightness(1.12);transform:translateY(-1px)}' +
    '.cb-camp-squad-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
    /* Hero Diorama Tiles Row (4 to 5 compact single-row heroes per camp, zero scrolling!) */
    '.cb-camp-heroes{position:relative;z-index:3;display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));grid-template-rows:minmax(0,1fr);gap:6px;flex:1 1 0!important;min-height:0!important;align-items:stretch;padding:2px 0 2px}' +
    '#cb-root.is-camps .cb-st.cb-hero-tile{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding:2px 2px 2px!important;border-radius:18px!important;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;min-height:0!important;min-width:0;position:relative;cursor:pointer;transition:transform .16s cubic-bezier(.175,.885,.32,1.275)}' +
    '#cb-root.is-camps .cb-st.cb-hero-tile:hover{transform:translateY(-3px)}' +
    '#cb-root.is-camps .cb-st.cb-hero-tile .cb-att,#cb-root.is-camps .cb-st.cb-hero-tile .cb-mn{opacity:0;pointer-events:none;transition:opacity .14s ease;z-index:9}' +
    '#cb-root.is-camps .cb-st.cb-hero-tile:hover .cb-att,#cb-root.is-camps .cb-st.cb-hero-tile:hover .cb-mn,#cb-root.is-camps .cb-st.cb-hero-tile.off .cb-att{opacity:.95;pointer-events:auto}' +
    /* Golden Glass Spotlight Ring (Active Award Highlight) */
    '#cb-root.is-camps .cb-st.cb-hero-tile.is-spotlight::before{content:"";position:absolute;inset:2px -1px 0;border-radius:20px;background:radial-gradient(circle at 50% 44%,rgba(255,234,138,.58) 0%,rgba(251,191,36,.22) 52%,transparent 76%);border:2px solid rgba(255,243,176,.92);box-shadow:0 0 24px rgba(251,191,36,.75),inset 0 0 18px rgba(255,238,150,.45);z-index:0;pointer-events:none;animation:cbSpotPulse 1.3s ease-in-out infinite alternate}' +
    '@keyframes cbSpotPulse{from{opacity:.88}to{opacity:1;transform:scale(1.015)}}' +
    '.cb-hero-burst{position:absolute;top:2px;right:2px;z-index:12;padding:4px 9px;border-radius:14px;background:linear-gradient(145deg,rgba(255,255,255,.96) 0%,rgba(232,240,255,.9) 100%);border:2px solid rgba(255,224,130,.95);box-shadow:0 6px 18px rgba(251,191,36,.65),inset 0 1px 0 #fff;color:#1e1630;text-align:center;pointer-events:none;line-height:1.08;animation:cbHeroBurst 1.6s ease-out forwards}' +
    '.cb-hero-burst.is-preview{animation:none}' +
    '.cb-hero-burst b{display:block;font-size:.82rem;font-weight:900;color:#b45309}' +
    '.cb-hero-burst span{display:block;font-size:.66rem;font-weight:800;color:#1e1630}' +
    '@keyframes cbHeroBurst{0%{opacity:0;transform:translateY(8px) scale(.85)}16%{opacity:1;transform:translateY(-2px) scale(1.04)}82%{opacity:1;transform:translateY(-6px) scale(1)}100%{opacity:0;transform:translateY(-18px) scale(.94)}}' +
    /* Hero 3D Stage + Glowing Glass Podium Disc */
    '.cb-hero-stage{position:relative;z-index:2;width:100%;flex:1 1 0!important;min-height:0!important;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}' +
    '.cb-hero-podium{position:absolute;left:6%;right:6%;bottom:0;height:24px;border-radius:50%;background:radial-gradient(ellipse at 50% 38%,rgba(255,255,255,.72) 0%,rgba(var(--camp-rgb),.58) 54%,rgba(10,18,34,.68) 100%);border:1.5px solid rgba(255,255,255,.78);box-shadow:0 5px 12px rgba(0,0,0,.45),0 0 12px rgba(var(--camp-rgb),.45),inset 0 2px 3px rgba(255,255,255,.85);z-index:1;pointer-events:none}' +
    '#cb-root.is-camps .cb-st.cb-hero-tile.is-spotlight .cb-hero-podium{background:radial-gradient(ellipse at 50% 38%,#fffbeb 0%,#fbbf24 56%,#b45309 100%);border-color:#fef08a;box-shadow:0 5px 16px rgba(251,191,36,.85),0 0 20px rgba(253,224,71,.75)}' +
    '#cb-root.is-camps .cb-hero-stage img.cb-mon{position:absolute!important;left:4%!important;right:4%!important;top:0!important;bottom:5px!important;margin:0 auto!important;z-index:2;width:92%!important;height:calc(100% - 5px)!important;max-height:none!important;max-width:none!important;aspect-ratio:auto!important;object-fit:contain!important;object-position:center bottom!important;filter:drop-shadow(0 8px 10px rgba(0,0,0,.48));transform-origin:50% 96%}' +
    '.cb-hero-pet{position:absolute;right:5%;bottom:5px;z-index:3;width:clamp(26px,2.5vw,38px);height:clamp(26px,2.5vw,38px);object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));transition:transform .15s ease}' +
    '.cb-hero-pet:hover{transform:scale(1.18)}' +
    /* Jewel-Like Lv.X Shield & Candy-Gloss +XP Pill */
    '.cb-hero-badges{position:relative;z-index:5;width:94%;display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:-11px;margin-bottom:2px;pointer-events:none}' +
    '.cb-hero-lv{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border-radius:8px;background:linear-gradient(180deg,rgba(255,255,255,.35) 0%,rgba(15,23,42,.78) 100%);border:1.5px solid rgba(255,255,255,.72);box-shadow:0 2px 6px rgba(0,0,0,.4);font:900 .68rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;color:#fef3c7;letter-spacing:.01em;white-space:nowrap}' +
    '#cb-root.is-camps .cb-pt.cb-hero-xp{position:static!important;pointer-events:auto;display:inline-flex;align-items:center;gap:2px;padding:2px 8px!important;border-radius:999px!important;background:linear-gradient(180deg,#ff7eb6 0%,#db2777 100%)!important;border:1.5px solid rgba(255,255,255,.85)!important;box-shadow:0 2px 7px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.65)!important;color:#fff!important;font:900 .7rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif!important;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    /* Frosted-Pearl Glass Nameplate + Liquid-Gold XP Progress Bar */
    '.cb-hero-plate{position:relative;z-index:4;width:96%;padding:4px 6px 3px;border-radius:11px;background:linear-gradient(180deg,rgba(255,255,255,.96) 0%,rgba(241,236,252,.91) 100%);border:1.5px solid rgba(255,255,255,.95);box-shadow:0 4px 10px rgba(0,0,0,.32),inset 0 1px 0 #fff;text-align:center;flex:0 0 auto}' +
    '#cb-root.is-camps .cb-hero-plate b.n{display:block;margin:0!important;width:100%!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;color:#1e1630!important;text-shadow:none!important;font:800 clamp(.72rem,.9vw,.92rem)/1.18 "Plus Jakarta Sans",system-ui,sans-serif!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-hero-bar{width:90%;height:6px;margin-top:3px;border-radius:999px;background:rgba(15,23,42,.48);border:1px solid rgba(255,255,255,.35);overflow:hidden;flex:0 0 auto;box-shadow:inset 0 1px 2px rgba(0,0,0,.5)}' +
    '.cb-hero-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#fde047 0%,#fbbf24 60%,#f59e0b 100%);box-shadow:0 0 8px rgba(251,191,36,.85)}' +
    /* Right-Side Smoked-Crystal Quick-Cast Palette */
    '.cb-quickcast{position:relative;z-index:25;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:10px 8px;border-radius:22px;background:linear-gradient(180deg,rgba(30,38,62,.78) 0%,rgba(14,19,34,.88) 100%);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:2px solid rgba(255,255,255,.36);box-shadow:0 14px 32px rgba(0,0,0,.55),inset 0 1.5px 1px rgba(255,255,255,.45);align-self:center;width:100%}' +
    '.cb-qc-title{font:900 .76rem/1 "Plus Jakarta Sans",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:rgba(255,255,255,.88);text-align:center;padding-bottom:3px;border-bottom:1px solid rgba(255,255,255,.16)}' +
    '.cb-qc-btn{appearance:none;width:100%;display:flex;align-items:center;gap:6px;padding:7px 9px;min-height:36px;border-radius:13px;border:1.5px solid rgba(255,255,255,.22);border-bottom:3px solid rgba(0,0,0,.42);background:rgba(255,255,255,.10);color:#f8fafc;font:800 .79rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;text-align:left;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background .14s,border-color .14s;white-space:nowrap}' +
    '.cb-qc-btn i{font-style:normal;font-size:.95rem;flex:0 0 auto}' +
    '.cb-qc-btn:hover{background:rgba(255,255,255,.20);border-color:rgba(255,255,255,.45)}' +
    '.cb-qc-btn:active{transform:translateY(2px);border-bottom-width:1px}' +
    '.cb-qc-btn.on{background:linear-gradient(180deg,#FFE49E 0%,#F59E0B 100%);color:#231200;border-color:#FEF08A;border-bottom-color:#B45309;box-shadow:0 0 16px rgba(251,191,36,.55),inset 0 1px 0 rgba(255,255,255,.8)}' +
    '.cb-qc-amts{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;background:rgba(0,0,0,.28);padding:3px;border-radius:11px;border:1px solid rgba(255,255,255,.16)}' +
    '.cb-qc-amts button{border:0;border-radius:8px;padding:5px 0;background:transparent;color:rgba(255,255,255,.82);font:900 .74rem/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer}' +
    '.cb-qc-amts button.on{background:#38bdf8;color:#061326;box-shadow:0 2px 6px rgba(56,189,248,.45)}' +
    '.cb-qc-div{height:1px;background:rgba(255,255,255,.16);margin:2px 0}' +
    '.cb-qc-btn.undo{opacity:.65}.cb-qc-btn.undo.has{opacity:1;border-color:rgba(253,224,71,.65);color:#fef08a}' +
    '#cb-root.is-camps .cb-more-wrap{width:100%}' +
    '#cb-root.is-camps .cb-more-menu{right:calc(100% + 10px)!important;bottom:0!important;top:auto!important;min-width:300px;background:rgba(18,25,46,.96);backdrop-filter:blur(16px);border:1.5px solid rgba(255,255,255,.32);border-radius:18px;padding:8px;box-shadow:0 20px 50px rgba(0,0,0,.65)}' +
    '#cb-root.is-camps .cb-more-menu button{justify-content:flex-start;width:100%;background:rgba(255,255,255,.1)!important;color:#fff!important;border:1px solid rgba(255,255,255,.16)!important;border-bottom:3px solid rgba(0,0,0,.4)!important;font:700 .8rem/1.15 "Plus Jakarta Sans",system-ui,sans-serif!important;padding:8px 10px!important;border-radius:11px!important;cursor:pointer}' +
    '#cb-root.is-camps .cb-more-menu button:hover{background:rgba(255,255,255,.22)!important}' +
    /* Laptop 1366x768 compact calibration so all 4 camps + 17-20 full-body heroes fit with ZERO vertical scroll */
    '@media(min-width:960px) and (max-height:820px){' +
      '#cb-root.cb.is-camps{padding:5px 10px 6px!important;gap:5px}' +
      '.cb-hud-capsule{padding:4px 12px;gap:9px}' +
      '.cb-cap-cls{font-size:.86rem;padding:4px 24px 4px 10px}' +
      '.cb-cap-gcol{min-width:180px;gap:2px}.cb-cap-grow{font-size:.75rem}' +
      '#cb-root.is-camps #cb-goal.cb-cap-goal .bar{height:9px!important}' +
      '.cb-cap-chest{width:26px;height:26px}' +
      '#cb-root.is-camps #cb-clock.cb-cap-clock{padding:4px 9px}#cb-root.is-camps #cb-clock.cb-cap-clock b{font-size:.94rem!important}' +
      '.cb-camps-body{grid-template-columns:minmax(0,1fr) 114px;gap:8px}' +
      '.cb-camps-bento-grid{gap:7px}' +
      '.cb-camp-bento{padding:5px 8px 6px;border-radius:18px}' +
      '.cb-camp-top{padding:0 2px 2px}.cb-camp-crest{width:22px;height:22px}.cb-camp-name{font-size:.82rem}' +
      '.cb-camp-squad-btn{min-height:24px;padding:3px 9px;font-size:.71rem;border-bottom-width:3px}' +
      '.cb-hero-podium{height:17px}.cb-hero-stage{padding-bottom:4px}' +
      '.cb-hero-pet{width:22px;height:22px;bottom:3px}' +
      '.cb-hero-badges{margin-top:-9px;margin-bottom:1px}.cb-hero-lv,#cb-root.is-camps .cb-pt.cb-hero-xp{font-size:.62rem!important;padding:1px 5px!important}' +
      '.cb-hero-plate{padding:2px 4px}#cb-root.is-camps .cb-hero-plate b.n{font-size:.69rem!important}' +
      '.cb-hero-bar{height:4.5px;margin-top:2px}' +
      '.cb-quickcast{padding:7px 6px;gap:3px;border-radius:18px}.cb-qc-btn{min-height:30px;padding:5px 7px;font-size:.72rem;border-radius:10px}.cb-qc-amts button{padding:4px 0;font-size:.69rem}' +
    '}' +
    /* Tablet & Phone <= 959px graceful scrollable layout */
    '@media(max-width:959px){' +
      '#cb-root.cb.is-camps{position:relative!important;inset:auto!important;height:auto!important;min-height:100%!important;overflow:visible!important;padding:8px 8px 24px!important;border-radius:16px!important}' +
      '.cb-hud-capsule{flex-wrap:wrap;justify-content:center;border-radius:20px;padding:8px 10px;gap:7px}' +
      '.cb-cap-div{display:none}.cb-cap-gcol{min-width:155px}' +
      '.cb-camps-body{grid-template-columns:1fr;grid-template-rows:auto!important;max-height:none!important;overflow:visible!important;height:auto}' +
      '.cb-camps-bento-grid{grid-template-columns:1fr;grid-template-rows:auto!important;max-height:none!important;overflow:visible!important;height:auto}' +
      '.cb-camp-heroes{grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:auto!important;flex:0 0 auto!important;min-height:0}' +
      '#cb-root.is-camps .cb-st.cb-hero-tile{height:190px}' +
      '.cb-camp-name{font-size:.82rem;white-space:normal;line-height:1.1}' +
      '.cb-hero-stage{min-height:108px}' +
      '.cb-quickcast{flex-direction:row;flex-wrap:wrap;justify-content:center;order:-1;padding:7px}' +
      '.cb-qc-title,.cb-qc-div{display:none}.cb-qc-btn{width:auto;flex:1 1 auto;justify-content:center}' +
      '#cb-root.is-camps .cb-more-menu{right:0!important;bottom:auto!important;top:calc(100% + 6px)!important}' +
    '}' +
    '@media(prefers-reduced-motion:reduce){#cb-root.is-camps *,#cb-root.is-camps *::before,#cb-root.is-camps *::after{animation:none!important;transition:none!important}}';

  /* ═══ Warm Storybook 2x2 Teams Smartboard UI (Full-Bleed 100vh Cream & Illustrated Banners + 1v1 Clash) ═══ */
  var CGP = 'html:not(#_g) body #cb-root.cb.is-camps ';
  var CAMPS_GLOSS_CSS = '' +
    'html:not(#_g) body #cb-root.cb.is-camps{background:linear-gradient(180deg,#FFFDF7 0%,#FBF4E4 100%)!important;color:#2B1D12!important;border:0!important;gap:9px!important}' +
    CGP + '.cb-camps-courtyard{inset:0;filter:none;transform:none;background:radial-gradient(circle at 12% 10%,rgba(213,237,226,.45) 0%,transparent 36%),radial-gradient(circle at 88% 88%,rgba(255,228,175,.38) 0%,transparent 38%)!important}' +
    CGP + '.cb-camps-courtyard::after{display:none!important}' +
    /* 1. Single Floating Warm-Cream Top Header Bar */
    CGP + '.cb-camps-toprow{min-height:52px;width:100%;align-items:center;justify-content:stretch}' +
    CGP + '.cb-hud-capsule{width:100%;max-width:none;height:52px;padding:0 16px;gap:10px;border-radius:18px;display:flex;align-items:center;justify-content:space-between;background:#FFFDF8;backdrop-filter:none;-webkit-backdrop-filter:none;border:1.5px solid #E5D4B3;box-shadow:0 6px 18px rgba(92,68,36,.08),inset 0 1px 0 #fff}' +
    CGP + '.cb-hud-left,' + CGP + '.cb-hud-right{display:flex;align-items:center;gap:8px;flex:0 0 auto}' +
    CGP + '.cb-cap-cls{font:900 1.2rem/1 "Plus Jakarta Sans",system-ui,sans-serif!important;color:#2B1D12!important;background:transparent url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath fill=\'%235A3E1B\' d=\'M1.4 1.2 6 5.8l4.6-4.6 1.1 1.1L6 8 .3 2.3z\'/%3E%3C/svg%3E") right 8px center/10px no-repeat!important;border:0!important;padding:6px 24px 6px 6px!important;text-shadow:none!important}' +
    CGP + '.cb-cap-cls option{background:#FFFDF8;color:#2B1D12}' +
    CGP + '.cb-cap-s2{display:inline-flex;align-items:center;gap:4px;padding:5px 12px;border-radius:999px;background:#D5EDE2;border:1.5px solid #88CEAF;color:#135A4A;font:900 .76rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;box-shadow:none;white-space:nowrap}' +
    CGP + '.cb-cap-views{background:#F6EDD9;padding:3px;border-radius:999px;border:1.5px solid #E5D4B3;gap:3px}' +
    CGP + '.cb-cap-views button{color:#5A4328;font:800 .88rem/1 "Plus Jakarta Sans",system-ui,sans-serif!important;padding:6px 14px!important;border-radius:999px}' +
    CGP + '.cb-cap-views button:hover{background:rgba(255,255,255,.7);color:#2B1D12}' +
    CGP + '.cb-cap-views button.on{background:linear-gradient(180deg,#FFD98E 0%,#F5A623 100%);color:#3B2300;box-shadow:0 2px 8px rgba(245,158,11,.35),inset 0 1px 0 rgba(255,255,255,.75)}' +
    CGP + '#cb-clock.cb-cap-clock{background:#FAF1DC!important;border:1.5px solid #E5D4B3!important;padding:5px 12px;border-radius:13px}' +
    CGP + '#cb-clock.cb-cap-clock span{color:#C87D16!important;font-size:.95rem}' +
    CGP + '#cb-clock.cb-cap-clock b{color:#2B1D12!important;font-size:1.06rem!important}' +
    CGP + '#cb-clock.cb-cap-clock.run{background:#D5EDE2!important;border-color:#34B399!important}' +
    CGP + '.cb-cap-stat{appearance:none;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px;border-radius:13px;background:#FAF1DC;border:1.5px solid #E5D4B3;color:#2B1D12;cursor:pointer;font-family:"Plus Jakarta Sans",system-ui,sans-serif;transition:background .15s,transform .12s}' +
    CGP + '.cb-cap-stat:hover{background:#FFF3D1}' +
    CGP + '.cb-cap-stat i{font-style:normal;font-size:1.05rem}' +
    CGP + '.cb-cap-stat > span{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05;text-align:left}' +
    CGP + '.cb-cap-stat b{font-size:.88rem;font-weight:900;color:#2B1D12;font-variant-numeric:tabular-nums}' +
    CGP + '.cb-cap-stat small{font-size:.63rem;font-weight:700;color:#7A6248}' +
    CGP + '.cb-cap-stat.cb-wk-pill{height:38px;padding:0 12px 0 10px;gap:8px;background:linear-gradient(180deg,#FFF8E3 0%,#FCEAC1 100%);border:1.5px solid #E2B659;border-bottom:3px solid #C6922E;min-width:235px;max-width:320px;flex:0 1 auto;overflow:hidden}' +
    CGP + '.cb-cap-stat.cb-wk-pill:hover{background:linear-gradient(180deg,#FFFBF0 0%,#FFE39F 100%)}' +
    CGP + '.cb-cap-stat.cb-wk-pill:active{transform:translateY(2px);border-bottom-width:1.5px}' +
    CGP + '.cb-cap-stat.cb-wk-pill.won{background:linear-gradient(180deg,#D5F5E3 0%,#A7EBC7 100%);border-color:#2EAD7B;border-bottom-color:#1B7A54;box-shadow:0 0 12px rgba(46,173,123,.35)}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-ic{font-style:normal;font-size:1.08rem;line-height:1;flex:0 0 auto}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-col{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:4px;min-width:0;flex:1 1 auto}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-row{display:flex;flex-direction:row;align-items:baseline;justify-content:space-between;gap:6px;white-space:nowrap;line-height:1;width:100%}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-lbl{font-size:.79rem;font-weight:900;color:#3B2300;overflow:hidden;text-overflow:ellipsis;max-width:155px}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-sep{display:inline;font-size:.72rem;font-weight:800;color:#A17430;flex:0 0 auto}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-xp{font-style:normal;font-size:.75rem;font-weight:900;color:#8C5205;font-variant-numeric:tabular-nums;flex:0 0 auto}' +
    CGP + '.cb-cap-stat.cb-wk-pill.won .cb-wk-xp{color:#126142}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-bar{display:block;width:100%;height:6px;border-radius:999px;background:rgba(138,90,30,.18);border:1px solid rgba(180,121,21,.28);overflow:hidden;box-shadow:inset 0 1px 2px rgba(92,68,36,.18)}' +
    CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#FBBF24 0%,#F59E0B 60%,#D97706 100%);box-shadow:0 0 8px rgba(245,158,11,.55);transition:width .45s cubic-bezier(.22,.9,.32,1)}' +
    CGP + '.cb-cap-stat.cb-wk-pill.won .cb-wk-bar i{background:linear-gradient(90deg,#34D399 0%,#10B981 100%)}' +
    CGP + '#cb-goal.cb-cap-goal{display:none!important}' +
    CGP + '.cb-cap-stat.pulse{animation:cbChestPulse .5s cubic-bezier(.175,.885,.32,1.275)}' +
    '@keyframes cbChestPulse{0%{transform:scale(1)}40%{transform:scale(1.12);background:#FFE59E}100%{transform:scale(1)}}' +
    CGP + '.cb-cap-util{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border-radius:12px;background:#FAF1DC;border:1.5px solid #E5D4B3;color:#5A3E1B;font-size:.95rem;cursor:pointer;transition:background .15s}' +
    CGP + '.cb-cap-util:hover{background:#FFE8B3}' +
    CGP + '.cb-cap-util.lock{background:#FFF0C8;border-color:#E5B85C}' +
    CGP + '.cb-cap-util.on{background:#D5EDE2;border-color:#34B399}' +
    CGP + '.cb-cap-filter{display:none;width:135px;height:34px;padding:0 11px;border-radius:12px;border:1.5px solid #C99A3B;background:#FFFFFF;color:#2B1D12;font:700 .82rem/1 "Plus Jakarta Sans",system-ui,sans-serif;outline:none}' +
    CGP + '.cb-cap-filter.open{display:inline-block}' +
    /* 2. Main 2x2 Storybook Team Grid + Right-Side Standalone Warm-Cream Quick-Cast */
    CGP + '.cb-camps-body{grid-template-columns:minmax(0,1fr) 128px;gap:12px}' +
    CGP + '.cb-camps-body.rail-left{grid-template-columns:128px minmax(0,1fr)}' +
    CGP + '.cb-camps-body.rail-left .cb-quickcast{order:-1}' +
    CGP + '.cb-camps-bento-grid{gap:12px}' +
    CGP + '.cb-camp-bento{border-radius:20px;padding:0;background:#FFFDF8!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:2.5px solid var(--sb-border)!important;box-shadow:0 8px 20px rgba(92,68,36,.09)!important;display:flex;flex-direction:column;overflow:hidden}' +
    CGP + '.cb-camp-bento.camp-0{--sb-border:#8F68C9;--sb-grad1:#5B3791;--sb-grad2:#7E57C2}' +
    CGP + '.cb-camp-bento.camp-1{--sb-border:#DDA236;--sb-grad1:#B47915;--sb-grad2:#DA9E2F}' +
    CGP + '.cb-camp-bento.camp-2{--sb-border:#3CA9BC;--sb-grad1:#1D8094;--sb-grad2:#3AA5B8}' +
    CGP + '.cb-camp-bento.camp-3{--sb-border:#3A75CE;--sb-grad1:#1F53A6;--sb-grad2:#3973CB}' +
    /* Illustrated Thematic Banner Header */
    CGP + '.cb-sb-banner{position:relative;height:64px;display:flex;align-items:center;padding:8px 14px;background:linear-gradient(90deg,var(--sb-grad1) 0%,var(--sb-grad2) 52%,var(--sb-grad1) 100%);overflow:hidden;flex:0 0 auto}' +
    CGP + '.cb-sb-art{position:absolute;top:0;right:0;bottom:0;width:54%;background-size:cover;background-position:center 38%;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.65) 28%,#000 58%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.65) 28%,#000 58%);pointer-events:none}' +
    CGP + '.cb-sb-id{position:relative;z-index:2;display:flex;align-items:center;gap:10px;min-width:0}' +
    CGP + '.cb-camp-crest{width:46px;height:46px;border-radius:13px;background:#FFF7E6;border:2px solid #F6D58E;padding:3px;object-fit:contain;box-shadow:0 3px 8px rgba(0,0,0,.22);flex:0 0 auto}' +
    CGP + '.cb-sb-titles{min-width:0}' +
    CGP + '.cb-camp-name{margin:0;font:900 clamp(.98rem,1.22vw,1.25rem)/1.12 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#FFFFFF;text-shadow:0 2px 6px rgba(0,0,0,.35);-webkit-text-stroke:0}' +
    CGP + '.cb-sb-motto{margin:2px 0 0;font:600 .74rem/1.15 "Plus Jakarta Sans",system-ui,sans-serif;color:rgba(255,255,255,.92);text-shadow:0 1px 4px rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    CGP + '.cb-sb-xptag{position:relative;z-index:2;margin-left:auto;padding:3px 10px;border-radius:999px;background:rgba(15,23,42,.42);border:1px solid rgba(255,255,255,.45);color:#FEF08A;font:800 .75rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;white-space:nowrap}' +
    /* Overlapping +5 Team & +10 Team Tactile Pills */
    CGP + '.cb-sb-actions{position:relative;z-index:5;display:flex;align-items:center;gap:7px;padding:0 12px;margin:-12px 0 4px;flex:0 0 auto}' +
    CGP + '.cb-sb-tbtn{appearance:none;border-radius:999px;padding:6px 14px;min-height:38px;font:800 .8rem/1 "Plus Jakarta Sans",system-ui,sans-serif;color:#fff;cursor:pointer;border:1.5px solid rgba(255,255,255,.85);box-shadow:0 3px 7px rgba(0,0,0,.16);transition:transform .12s,filter .14s}' +
    CGP + '.cb-sb-tbtn:hover{filter:brightness(1.08);transform:translateY(-1px)}' +
    CGP + '.cb-sb-tbtn:active{transform:translateY(2px)}' +
    CGP + '.cb-sb-tbtn.t5{background:linear-gradient(180deg,#249A6B 0%,#176E4B 100%);border-bottom:3px solid #0F4D34}' +
    CGP + '.cb-sb-tbtn.t10{background:linear-gradient(180deg,#FFE08C 0%,#F4B860 100%);color:#2B1D12;border-color:#C99A3B;border-bottom:3px solid #8A5A1E}' +
    /* 3. Clean Warm-Cream Student Cards Row (ALL 17-20 Students Visible, Zero Scroll!) */
    CGP + '.cb-camp-heroes{display:grid;grid-template-columns:repeat(var(--cols,5),minmax(0,1fr));grid-template-rows:minmax(0,1fr);gap:8px;padding:2px 10px 9px;flex:1 1 0!important;min-height:0!important}' +
    CGP + '.cb-st.cb-hero-tile{background:#FFFFFF!important;border:1.5px solid #EAE0C8!important;border-radius:15px!important;box-shadow:0 3px 8px rgba(92,68,36,.06)!important;padding:5px 4px 6px!important;display:flex;flex-direction:column;align-items:center;justify-content:space-between;position:relative}' +
    CGP + '.cb-card-hit{position:absolute;inset:0;z-index:1;border:0;background:transparent;padding:0;margin:0;border-radius:inherit;cursor:pointer}' +
    CGP + '.cb-hero-pet-btn{position:absolute;right:4%;bottom:3px;z-index:7;border:0;background:transparent;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
    CGP + '.cb-st.cb-hero-tile:hover{transform:translateY(-3px);border-color:#D8B46C!important;box-shadow:0 8px 16px rgba(92,68,36,.12)!important}' +
    CGP + '.cb-st.cb-hero-tile.is-dim-filter{opacity:.22;transform:scale(.95)}' +
    CGP + '.cb-st.cb-hero-tile.off{opacity:.44!important;filter:grayscale(.65)!important}' +
    /* Always-neat top-left ✓ & ⋯ round badges + top-right warm XP badge (accessible >=38px desktop / >=44px mobile) */
    CGP + '.cb-st.cb-hero-tile .cb-att{opacity:1!important;pointer-events:auto!important;position:absolute;left:4px;top:4px;min-width:38px!important;min-height:38px!important;width:38px!important;height:38px!important;padding:0!important;border-radius:50%!important;background:#1F8A5E!important;color:#fff!important;border:0!important;font:900 .78rem/1 system-ui,sans-serif!important;box-shadow:0 2px 4px rgba(46,173,123,.3);z-index:8}' +
    CGP + '.cb-st.cb-hero-tile.off .cb-att{width:auto!important;min-width:44px!important;padding:0 8px!important;border-radius:99px!important;background:#E11D48!important;font-size:.68rem!important}' +
    CGP + '.cb-st.cb-hero-tile .cb-mn{opacity:.92!important;pointer-events:auto!important;position:absolute;left:4px;top:44px;min-width:38px!important;min-height:38px!important;width:38px!important;height:38px!important;padding:0!important;border-radius:50%!important;background:#7A6248!important;color:#fff!important;border:0!important;font:900 .85rem/1 system-ui,sans-serif!important;z-index:8}' +
    CGP + '.cb-st.cb-hero-tile .cb-mn:hover{background:#3B2A1A!important;opacity:1!important}' +
    CGP + '.cb-pt.cb-sb-score{position:absolute!important;top:5px!important;right:5px!important;z-index:5;background:#FBF0D9!important;border:1px solid #E6CCA0!important;color:#4A3214!important;border-radius:999px!important;padding:2px 8px!important;font:800 .74rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif!important;box-shadow:none!important}' +
    /* Avatar + Sidekick Pet */
    CGP + '.cb-hero-stage{position:relative;z-index:2;width:100%;flex:1 1 0!important;min-height:0!important;margin-top:12px;padding:0;pointer-events:none}' +
    CGP + '.cb-hero-podium{left:14%;right:14%;bottom:1px;height:12px;border-radius:50%;border:0;background:radial-gradient(ellipse at 50% 50%,rgba(120,96,60,.22) 0%,rgba(120,96,60,.06) 62%,transparent 80%);box-shadow:none}' +
    CGP + '.cb-hero-podium::before{display:none}' +
    CGP + '.cb-hero-stage img.cb-mon{top:0!important;bottom:3px!important;height:calc(100% - 3px)!important;width:92%!important;left:4%!important;right:4%!important;filter:drop-shadow(0 5px 7px rgba(59,42,26,.22));transition:transform .2s cubic-bezier(.175,.885,.32,1.275)}' +
    CGP + '.cb-hero-pet{width:clamp(26px,2.5vw,38px);height:clamp(26px,2.5vw,38px);display:block;pointer-events:auto;filter:drop-shadow(0 4px 6px rgba(59,42,26,.28))}' +
    /* Crisp Dark-Ink Student Name + Golden +10 Pill Button */
    CGP + '.cb-st.cb-hero-tile b.n.cb-sb-name{position:relative;z-index:2;pointer-events:none;display:block;width:98%!important;margin:2px 0 3px!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;font:800 clamp(.76rem,.92vw,.98rem)/1.15 "Plus Jakarta Sans",system-ui,sans-serif!important;color:#2B1D12!important;text-align:center;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}' +
    CGP + '.cb-sb-add{position:relative;z-index:6;appearance:none;border-radius:999px;padding:6px 16px;min-height:38px;background:linear-gradient(180deg,#FFE08C 0%,#F5A623 100%);border:1.5px solid #D9870E;border-bottom:3px solid #B56B05;color:#2B1D12;font:900 .82rem/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 5px rgba(217,135,14,.25);flex:0 0 auto}' +
    CGP + '.cb-sb-add:active{transform:translateY(2px);border-bottom-width:1px}' +
    '.cb-today-pop{position:fixed;z-index:99991;background:#FFF8E8;border:3px solid #C99A3B;border-radius:18px;padding:12px 14px;min-width:280px;max-width:min(460px,92vw);box-shadow:0 18px 46px rgba(59,42,26,.32);color:#3B2A1A;font-family:"Plus Jakarta Sans",system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}' +
    '.cb-today-pop-hd{display:flex;align-items:center;justify-content:space-between;font-weight:900;font-size:1rem;border-bottom:1.5px solid #E4D6BA;padding-bottom:6px}' +
    '.cb-today-pop-hd button{background:#F3E2C0;border:1.5px solid #C99A3B;border-radius:9px;color:#3B2A1A;font-weight:800;min-width:34px;min-height:34px;cursor:pointer}' +
    '.cb-today-pop .cb-today{margin:0;padding:0;background:transparent!important;border:0!important;box-shadow:none!important;display:flex;flex-wrap:wrap;gap:7px}' +
    '.cb-today-pop .cb-today a,.cb-today-pop .cb-today button{background:#FFFFFF!important;color:#3B2A1A!important;border:2px solid #DCC596!important;border-bottom:4px solid #C99A3B!important;border-radius:12px!important;padding:7px 11px!important;font:800 .86rem/1.2 "Plus Jakarta Sans",system-ui,sans-serif!important;text-decoration:none}' +
    CGP + '.cb-st.cb-hero-tile.is-spotlight{border-color:#F59E0B!important;background:#FFFBEB!important;box-shadow:0 0 0 3px rgba(251,191,36,.45),0 10px 20px rgba(245,158,11,.25)!important}' +
    CGP + '.cb-st.cb-hero-tile.is-spotlight::before{display:none!important}' +
    /* 4. Right-Side Standalone Warm-Cream Quick-Cast Panel */
    CGP + '.cb-quickcast{padding:11px 9px;gap:6px;border-radius:20px;background:#FFFDF8;backdrop-filter:none;-webkit-backdrop-filter:none;border:1.5px solid #E5D4B3;box-shadow:0 8px 22px rgba(92,68,36,.09);color:#2B1D12;align-self:stretch;justify-content:flex-start}' +
    CGP + '.cb-qc-head{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 2px 5px;border-bottom:1px solid #EFE4CC}' +
    CGP + '.cb-qc-title{border:0;padding:0;font-size:.72rem;letter-spacing:.06em;color:#7A6248}' +
    CGP + '.cb-qc-flip{appearance:none;width:24px;height:22px;border-radius:8px;border:1px solid #E5D4B3;background:#FAF1DC;color:#5A3E1B;font-size:.76rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
    CGP + '.cb-qc-flip:hover{background:#FFE8B3}' +
    CGP + '.cb-qc-btn{background:#FFFFFF;color:#3B2A1A;border:1.5px solid #E5D4B3;border-bottom:3px solid #D4BE94;min-height:36px;padding:6px 9px;font-size:.81rem;border-radius:12px}' +
    CGP + '.cb-qc-btn:hover{background:#FFF7E2;border-color:#D8B46C}' +
    CGP + '.cb-qc-btn.on{background:#D5EDE2!important;color:#0F5245!important;border:2px solid #34B399!important;border-bottom:3px solid #1E8A73!important;box-shadow:0 3px 10px rgba(52,179,153,.22)!important}' +
    CGP + '.cb-qc-amts{grid-template-columns:repeat(2,1fr);background:#F3E8D0;border:1.5px solid #E5D4B3;padding:3px;border-radius:12px}' +
    CGP + '.cb-qc-amts button{color:#6E563A;font-size:.8rem;padding:6px 0;border-radius:9px}' +
    CGP + '.cb-qc-amts button.on{background:#FFFFFF;color:#2B1D12;box-shadow:0 2px 5px rgba(92,68,36,.14)}' +
    CGP + '.cb-qc-div{background:#EFE4CC}' +
    CGP + '.cb-qc-btn.vs-btn{background:linear-gradient(180deg,#FFF3D6 0%,#FFE09E 100%);border-color:#E5A93B;border-bottom-color:#C28114;color:#3B2300}' +
    CGP + '.cb-qc-btn.undo{opacity:.55}' + CGP + '.cb-qc-btn.undo.has{opacity:1;border-color:#D99B26;color:#7C4A03;background:#FFF9E6}' +
    CGP + '.cb-more-menu{background:#FFFDF8!important;border:2px solid #E5D4B3!important;box-shadow:0 18px 44px rgba(59,42,26,.22)!important}' +
    CGP + '.cb-more-menu button{background:#FAF1DC!important;color:#2B1D12!important;border:1px solid #E5D4B3!important;border-bottom:3px solid #D4BE94!important}' +
    CGP + '.cb-more-menu button:hover{background:#FFE8B3!important}' +
    /* Dimmed Spotlight Sweep + Flying XP Orb */
    'html:not(#_g) body #cb-root.cb.is-camps.is-picking .cb-st.cb-hero-tile:not(.pick){opacity:.32;filter:grayscale(.35);transition:opacity .12s}' +
    'html:not(#_g) body #cb-root.cb.is-camps.is-picking .cb-st.cb-hero-tile.pick{opacity:1!important;filter:none!important;transform:translateY(-6px) scale(1.07)!important;z-index:20!important;background:#FFFBEB!important;border:2.5px solid #F59E0B!important;box-shadow:0 0 26px rgba(245,158,11,.65)!important}' +
    '.cb-fly-star{position:fixed;z-index:9999;pointer-events:none;font-size:1.4rem;filter:drop-shadow(0 2px 8px rgba(245,158,11,.85));will-change:transform,opacity;transition:transform .68s cubic-bezier(.22,.9,.32,1),opacity .68s ease-in}' +
    /* Warm Storybook 2-Second Pick & 1 vs 1 Clash Modal */
    'html:not(#_b):not(#_c) body .cb-win.cb-clash-ov{background:rgba(43,29,18,.52)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important}' +
    'html:not(#_b):not(#_c) body .cb-win.cb-clash-ov > .cb-clash-card{position:relative;max-width:820px!important;width:min(92vw,820px)!important;padding:26px 28px 24px!important;border-radius:30px!important;background:linear-gradient(180deg,#FFFDF8 0%,#FBF2DE 100%)!important;border:3px solid #E5B85C!important;box-shadow:0 26px 65px rgba(43,29,18,.42),inset 0 2px 0 #FFFFFF!important;color:#2B1D12!important;text-align:center;animation:cbClashIn .44s cubic-bezier(.175,.885,.32,1.275) both}' +
    '@keyframes cbClashIn{0%{opacity:0;transform:scale(.78) translateY(22px)}100%{opacity:1;transform:scale(1) translateY(0)}}' +
    'html:not(#_b):not(#_c) body .cb-clash-kicker{display:inline-flex;align-items:center;gap:6px;padding:6px 18px;border-radius:999px;background:linear-gradient(180deg,#FFE08C,#F5A623)!important;border:1.5px solid #D9870E;color:#3B2300!important;font:900 .9rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 14px rgba(245,158,11,.35);margin-bottom:14px}' +
    'html:not(#_b):not(#_c) body .cb-clash-arena{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;margin:6px 0 18px}' +
    'html:not(#_b):not(#_c) body .cb-clash-fighter{display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 14px 14px;border-radius:22px;background:#FFFFFF!important;border:2.5px solid #E5D4B3!important;box-shadow:0 8px 20px rgba(92,68,36,.08)!important;animation:cbFighterPop .5s cubic-bezier(.175,.885,.32,1.275) both}' +
    'html:not(#_b):not(#_c) body .cb-clash-fighter.f1{border-color:#DDA236!important;background:linear-gradient(180deg,#FFFDF7 0%,#FFF4D9 100%)!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-fighter.f2{border-color:#3CA9BC!important;background:linear-gradient(180deg,#FFFDF7 0%,#E8F7FA 100%)!important}' +
    '@keyframes cbFighterPop{0%{opacity:0;transform:scale(.72)}100%{opacity:1;transform:scale(1)}}' +
    'html:not(#_b):not(#_c) body .cb-clash-fighter img{width:205px!important;height:205px!important;object-fit:contain!important;filter:drop-shadow(0 10px 16px rgba(59,42,26,.24))!important;margin:0!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-fighter h2{margin:0!important;padding:6px 18px!important;border-radius:12px!important;background:#FFFDF8!important;border:1.5px solid #E5D4B3!important;color:#2B1D12!important;font:900 1.28rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-vs{width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#FFE699 0%,#F59E0B 55%,#E11D48 100%)!important;border:3px solid #FFF!important;box-shadow:0 8px 24px rgba(245,158,11,.55)!important;font:900 1.95rem/1 "Plus Jakarta Sans",system-ui,sans-serif!important;color:#FFF!important;text-shadow:0 2px 0 rgba(0,0,0,.28)!important;animation:cbVsBolt .68s cubic-bezier(.175,.885,.32,1.275) both}' +
    '@keyframes cbVsBolt{0%{transform:scale(0) rotate(-32deg)}65%{transform:scale(1.16) rotate(6deg)}100%{transform:scale(1) rotate(0)}}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns button{appearance:none;font:900 .94rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif!important;padding:11px 16px!important;border-radius:15px!important;border:1.5px solid rgba(255,255,255,.8)!important;border-bottom:4px solid rgba(0,0,0,.28)!important;cursor:pointer;transition:transform .12s,filter .14s}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns button:active{transform:translateY(3px);border-bottom-width:1px!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns .btn-p1{background:linear-gradient(180deg,#FFE08C,#F5A623)!important;border-color:#D9870E!important;border-bottom-color:#A45B05!important;color:#3B2300!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns .btn-both{background:linear-gradient(180deg,#38C18B,#249A6B)!important;border-color:#1D7E57!important;border-bottom-color:#135A3D!important;color:#FFF!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns .btn-p2{background:linear-gradient(180deg,#56B8D3,#2989A6)!important;border-color:#1E6E87!important;border-bottom-color:#144E61!important;color:#FFF!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns .btn-re{background:linear-gradient(180deg,#B085E8,#7E57C2)!important;border-color:#643FA6!important;border-bottom-color:#492B80!important;color:#FFF!important}' +
    'html:not(#_b):not(#_c) body .cb-clash-btns .btn-close{background:#F3E8D0!important;border-color:#D4BE94!important;border-bottom-color:#B59D72!important;color:#4A3214!important}' +
    /* Laptop 1366x768 compact fit */
    '@media(min-width:960px) and (max-height:820px){' +
      CGP + '.cb-camps-toprow{min-height:44px}' + CGP + '.cb-hud-capsule{height:44px;padding:0 12px;border-radius:14px}' +
      CGP + '.cb-cap-cls{font-size:1.02rem!important}' + CGP + '.cb-cap-s2{padding:3px 9px;font-size:.68rem}' +
      CGP + '.cb-cap-views button{font-size:.78rem!important;padding:4px 10px!important}' +
      CGP + '.cb-cap-stat{height:30px;padding:0 9px}' + CGP + '.cb-cap-stat b{font-size:.78rem}' + CGP + '.cb-cap-stat small{font-size:.56rem}' +
      CGP + '.cb-cap-stat.cb-wk-pill{height:32px;min-width:205px;max-width:265px;padding:0 9px 0 8px;gap:6px;border-bottom-width:2.5px}' +
      CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-ic{font-size:.92rem}' + CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-col{gap:3px}' +
      CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-lbl{font-size:.71rem;max-width:116px}' + CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-xp{font-size:.68rem}' +
      CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-bar{height:4.5px}' +
      CGP + '.cb-cap-util{width:30px;height:30px;font-size:.82rem}' +
      CGP + '.cb-camps-body{grid-template-columns:minmax(0,1fr) 114px;gap:8px}' +
      CGP + '.cb-camps-body.rail-left{grid-template-columns:114px minmax(0,1fr)}' +
      CGP + '.cb-camps-bento-grid{gap:8px}' +
      CGP + '.cb-sb-banner{height:46px;padding:5px 10px}' + CGP + '.cb-camp-crest{width:34px;height:34px;border-radius:10px}' +
      CGP + '.cb-camp-name{font-size:.9rem}' + CGP + '.cb-sb-motto{font-size:.63rem}' +
      CGP + '.cb-sb-actions{margin:-9px 0 2px;padding:0 9px;gap:5px}' +
      CGP + '.cb-sb-tbtn{min-height:38px;padding:4px 11px;font-size:.74rem;border-bottom-width:2px}' +
      CGP + '.cb-camp-heroes{gap:5px;padding:1px 7px 6px}' +
      CGP + '.cb-st.cb-hero-tile{padding:3px 3px 4px!important;border-radius:12px!important}' +
      CGP + '.cb-st.cb-hero-tile .cb-att,' + CGP + '.cb-st.cb-hero-tile .cb-mn{min-width:38px!important;min-height:38px!important;width:38px!important;height:38px!important;font-size:.76rem!important}' +
      CGP + '.cb-st.cb-hero-tile .cb-mn{top:44px}' +
      CGP + '.cb-pt.cb-sb-score{font-size:.65rem!important;padding:1px 6px!important}' +
      CGP + '.cb-hero-stage{margin-top:8px}' +
      CGP + '.cb-hero-pet{width:22px;height:22px}' +
      CGP + '.cb-sb-name{font-size:.68rem!important;margin:1px 0 2px!important}' +
      CGP + '.cb-sb-add{min-height:38px;padding:4px 12px;font-size:.74rem;border-bottom-width:2px}' +
      CGP + '.cb-quickcast{padding:7px 6px;gap:4px;border-radius:16px}' +
      CGP + '.cb-qc-btn{min-height:28px;padding:4px 7px;font-size:.72rem;border-radius:10px}' +
      CGP + '.cb-qc-amts button{padding:4px 0;font-size:.72rem}' +
    '}' +
    '@media(max-width:959px){' + CGP + '.cb-hud-capsule{height:auto;padding:8px 10px;flex-wrap:wrap;justify-content:center}.cb-clash-arena{grid-template-columns:1fr;gap:10px}.cb-clash-vs{margin:0 auto;width:62px;height:62px;font-size:1.3rem}}' +
    '@media(max-width:640px){' +
      CGP + '.cb-hud-capsule{height:auto!important;padding:8px 10px!important;gap:8px!important;flex-wrap:wrap!important;justify-content:center!important}' +
      CGP + '.cb-hud-left,' + CGP + '.cb-hud-right{flex-wrap:wrap!important;justify-content:center!important;flex:1 1 100%!important;max-width:100%!important;gap:6px!important}' +
      CGP + '.cb-cap-stat.cb-wk-pill{min-width:0!important;max-width:100%!important;width:100%!important;flex:1 1 100%!important}' +
      CGP + '.cb-cap-stat.cb-wk-pill .cb-wk-lbl{max-width:none!important}' +
      CGP + '.cb-camps-body,' + CGP + '.cb-camps-body.rail-left{grid-template-columns:1fr!important;grid-template-rows:auto auto!important;gap:10px!important;height:auto!important;max-height:none!important;overflow:visible!important}' +
      CGP + '.cb-camps-bento-grid{grid-template-columns:1fr!important;grid-template-rows:auto!important;gap:10px!important;height:auto!important;max-height:none!important;overflow:visible!important}' +
      CGP + '.cb-camp-bento{height:auto!important;min-height:0!important;overflow:hidden!important}' +
      CGP + '.cb-camp-heroes{flex:0 0 auto!important;height:auto!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:auto!important;gap:8px!important;padding:4px 10px 10px!important}' +
      CGP + '.cb-st.cb-hero-tile{height:auto!important;min-height:168px!important}' +
      CGP + '.cb-hero-stage{flex:0 0 auto!important;height:96px!important;min-height:96px!important}' +
      CGP + '.cb-quickcast{order:2!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;padding:9px 8px!important;gap:6px!important}' +
      CGP + '.cb-qc-head{width:100%!important;justify-content:center!important;padding-bottom:4px!important}' +
      CGP + '.cb-qc-flip,' + CGP + '.cb-qc-div{display:none!important}' +
      CGP + '.cb-qc-btn{width:auto!important;flex:1 1 calc(50% - 6px)!important;min-width:118px!important;justify-content:center!important}' +
      CGP + '.cb-qc-amts{width:100%!important;flex:1 1 100%!important}' +
      CGP + '.cb-more-wrap{width:100%!important}' +
      CGP + '.cb-sb-tbtn,' + CGP + '.cb-sb-add{min-height:44px!important}' +
      CGP + '.cb-st.cb-hero-tile .cb-att,' + CGP + '.cb-st.cb-hero-tile .cb-mn{min-width:44px!important;min-height:44px!important;width:44px!important;height:44px!important}' +
      CGP + '.cb-st.cb-hero-tile .cb-mn{top:50px!important}' +
    '}';

  /* ═══ Neo-Pop Give XP Class Board Base Layout (low specificity — lantern-platform.css refines/themes) ═══ */
  var NEO_POP_CSS = '' +
    '.cb.cb-np:not(.scene-on):not(.is-camps){background:#FFF8EE;color:#141414;font-family:"Plus Jakarta Sans",Nunito,system-ui,sans-serif;padding:14px 18px 112px;border-radius:24px;min-height:calc(100vh - 96px);overflow:visible}' +
    '.cb-np-top{display:flex;align-items:center;justify-content:space-between;gap:10px 14px;flex-wrap:wrap;margin-bottom:12px}' +
    '.cb-np-top-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}' +
    '.cb-np-kicker{font:800 .78rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#6B655D;white-space:nowrap}' +
    '.cb-np-classes{display:inline-flex;align-items:center;gap:4px;background:#FFFFFF;padding:3px;border-radius:999px;border:1.5px solid rgba(20,20,20,.1)}' +
    '.cb-np-classes button{border:0;background:transparent;color:#141414;font:800 .8rem/1 "Plus Jakarta Sans",system-ui,sans-serif;padding:6px 12px;border-radius:999px;cursor:pointer;transition:background-color .15s,color .15s,transform .12s}' +
    '.cb-np-classes button:hover{background:#F5F2EB}' +
    '.cb-np-classes button.on{background:#141414;color:#FFFFFF}' +
    '.cb-np-views{display:inline-flex;align-items:center;gap:4px;background:#FFFFFF;padding:3px;border-radius:999px;border:1.5px solid rgba(20,20,20,.1)}' +
    '.cb-np-views button{border:0;background:transparent;color:#141414;font:800 .78rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:7px 14px;border-radius:999px;cursor:pointer;transition:background-color .15s,color .15s,transform .12s;white-space:nowrap}' +
    '.cb-np-views button:hover{background:#F5F2EB}' +
    '.cb-np-views button.on{background:#141414;color:#FFFFFF}' +
    '.cb-np-views select{border:0;background:#F5F2EB;color:#141414;font:800 .78rem/1 "Plus Jakarta Sans",system-ui,sans-serif;padding:6px 10px;border-radius:999px;cursor:pointer}' +
    '.cb-np-stats{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:0}' +
    '.cb-np-stat{appearance:none;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.1);color:#141414;font:800 .82rem/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;font-variant-numeric:tabular-nums;transition:transform .12s,background-color .15s}' +
    '.cb-np-stat:hover{background:#F5F2EB}' +
    '.cb-np-stat b{display:inline;font-size:.88rem;font-weight:900;line-height:1}' +
    '.cb-np-stat small{display:inline;font-size:.7rem;font-weight:700;color:#6B655D;opacity:1}' +
    '.cb-np-stat.cb-clock.run{background:#C8FF00;border-color:#98D600;color:#141414}' +
    '.cb-np-stat.cb-clock.low{background:#FFE8B3;border-color:#F59E0B}' +
    '.cb-np-stat.cb-clock.end{background:#FF5A1F;border-color:#CC3C08;color:#FFFFFF}' +
    '.cb-np-stat.cb-clock.end small{color:rgba(255,255,255,.9)}' +
    /* Dynamic Neo-Pop Hero Banner */
    '.cb-np-hero{position:relative;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 22px;margin:0 0 12px;border-radius:26px;background:#C8FF00;color:#141414;overflow:visible;box-shadow:0 10px 28px rgba(20,20,20,.08);transition:background-color .22s ease,color .22s ease}' +
    '.cb-np-hero.is-awarded{background:#FF5A1F;color:#FFFFFF}' +
    '.cb-np-hero-body{flex:1 1 auto;min-width:0;position:relative;z-index:2}' +
    '.cb-np-hero-title{margin:0;font:800 clamp(1.65rem,2.9vw,2.65rem)/.98 "Anton","Barlow Condensed",Impact,sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#141414}' +
    '.cb-np-hero-title .cb-np-hl{color:#FF5A1F}' +
    '.cb-np-hero.is-awarded .cb-np-hero-title{color:#FFFFFF}' +
    '.cb-np-hero.is-awarded .cb-np-hero-title .cb-np-hl{color:#C8FF00}' +
    '.cb-np-hero-sub{margin:5px 0 11px;font:700 .9rem/1.3 "Plus Jakarta Sans",system-ui,sans-serif;color:rgba(20,20,20,.82)}' +
    '.cb-np-hero.is-awarded .cb-np-hero-sub{color:rgba(255,255,255,.95)}' +
    '.cb-np-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.cb-np-skills,.cb-np-amts,.cb-np-actions{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}' +
    '.cb-np-pill,.cb-np-act{appearance:none;border:1.5px solid rgba(20,20,20,.14);border-bottom:3px solid rgba(20,20,20,.24);border-radius:999px;background:#FFFFFF;color:#141414;font:800 .8rem/1 "Plus Jakarta Sans",system-ui,sans-serif;padding:7px 12px;min-height:34px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .15s,color .15s}' +
    '.cb-np-pill:active,.cb-np-act:active{transform:translateY(2px);border-bottom-width:1.5px}' +
    '.cb-np-pill.on{background:#141414;color:#FFFFFF;border-color:#141414;border-bottom-color:#000000}' +
    '.cb-np-pill.amt.on{background:#FF5A1F;color:#FFFFFF;border-color:#CC3C08;border-bottom-color:#9A2B04}' +
    '.cb-np-hero.is-awarded .cb-np-pill.amt.on{background:#141414;color:#C8FF00;border-color:#141414}' +
    '.cb-np-act{background:rgba(20,20,20,.08);border-color:rgba(20,20,20,.16)}' +
    '.cb-np-hero.is-awarded .cb-np-act{background:rgba(255,255,255,.2);color:#FFFFFF;border-color:rgba(255,255,255,.35)}' +
    '.cb-np-act.cb-qundo{opacity:.58}.cb-np-act.cb-qundo.has{opacity:1;background:#FFFFFF;color:#141414}' +
    '.cb-np-hero-art{flex:0 0 auto;width:auto;height:clamp(104px,11.5vw,156px);max-width:190px;object-fit:contain;margin:-28px 0 -20px auto;filter:drop-shadow(0 10px 18px rgba(20,20,20,.22));pointer-events:none;transition:transform .24s cubic-bezier(.175,.885,.32,1.275)}' +
    '.cb-np-hero.is-awarded .cb-np-hero-art{transform:scale(1.06) translateY(-4px)}' +
    /* Hero Tools Dropdown (opens downward cleanly over grid) */
    '.cb-np-hero .cb-more-menu.cb-np-tools-menu{top:calc(100% + 8px);bottom:auto;right:0;left:auto;min-width:320px;max-width:92vw;background:#FFFFFF;color:#141414;border:1.5px solid rgba(20,20,20,.14);border-radius:18px;padding:10px;box-shadow:0 18px 46px rgba(20,20,20,.2);z-index:120;transform-origin:top right}' +
    '.cb-np-hero .cb-more-menu.cb-np-tools-menu button{justify-content:flex-start;width:100%;background:#FFF8EE;color:#141414;border:1.5px solid rgba(20,20,20,.1);border-bottom:3px solid rgba(20,20,20,.18);border-radius:11px;font:700 .8rem/1.15 "Plus Jakarta Sans",system-ui,sans-serif;padding:8px 10px;cursor:pointer}' +
    '.cb-np-hero .cb-more-menu.cb-np-tools-menu button:hover{background:#C8FF00}' +
    '.cb-np-tools-sep{grid-column:1/-1;font:800 .68rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#6B655D;padding:6px 4px 2px;display:flex;align-items:center;justify-content:space-between}' +
    '.cb-np-tools-row{grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap}' +
    '.cb-np-tools-row button{width:auto!important;flex:1 1 auto;justify-content:center!important;padding:6px 8px!important}' +
    /* Slim Weekly Goal Strip */
    '.cb-goal.cb-np-goal{margin:0 0 12px;padding:7px 14px;border-radius:14px;background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);color:#141414;gap:12px;box-shadow:0 4px 12px rgba(20,20,20,.04)}' +
    '.cb-goal.cb-np-goal .bar{height:10px;background:#F1EDE4}' +
    '.cb-goal.cb-np-goal .bar i{background:linear-gradient(90deg,#C8FF00,#FF5A1F);box-shadow:none}' +
    '.cb-goal.cb-np-goal b{font-size:.82rem;font-weight:800;color:#141414}' +
    '.cb-goal.cb-np-goal.won{background:#C8FF00;border-color:#98D600;animation:none}' +
    /* Ultra-Clean Image 2 Pupil Cards Grid */
    '.cb-mg.cb-np-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;position:relative}' +
    '@media(min-width:1700px){.cb-mg.cb-np-grid{grid-template-columns:repeat(7,minmax(0,1fr))}}' +
    '@media(max-width:1420px){.cb-mg.cb-np-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}}' +
    '@media(max-width:1100px){.cb-mg.cb-np-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}}' +
    '@media(max-width:720px){.cb-mg.cb-np-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}' +
    '.cb-st.cb-np-card{background:#FFFFFF;border:1.5px solid rgba(20,20,20,.08);border-radius:22px;padding:10px 10px 11px;color:#141414;box-shadow:0 8px 22px rgba(20,20,20,.06);backdrop-filter:none;display:flex;flex-direction:column;align-items:stretch;gap:6px;text-align:center;position:relative;transition:transform .16s cubic-bezier(.175,.885,.32,1.275),box-shadow .16s}' +
    '.cb-st.cb-np-card:hover{transform:translateY(-4px);background:#FFFFFF;box-shadow:0 14px 28px rgba(20,20,20,.1)}' +
    '.cb-st.cb-np-card .cb-pt.cb-np-pt{position:absolute;top:10px;left:10px;right:auto;z-index:6;background:#FFF8EE;color:#141414;border:1px solid rgba(20,20,20,.1);border-radius:999px;padding:3px 9px;font:800 .76rem/1.1 "Plus Jakarta Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;transition:background-color .18s,transform .18s}' +
    '.cb-st.cb-np-card .cb-pt.cb-np-pt.just-awarded,.cb-pt.just-awarded{background:#C8FF00!important;color:#141414!important;border-color:#98D600!important;transform:scale(1.12)}' +
    '.cb-st.cb-np-card .cb-att{position:absolute;top:9px;right:40px;left:auto;min-width:28px;min-height:28px;width:28px;height:28px;padding:0;border:1px solid rgba(20,20,20,.1);border-bottom-width:1px;border-radius:999px;background:rgba(255,255,255,.92);color:#141414;font:800 .72rem/1 "Plus Jakarta Sans",system-ui,sans-serif;opacity:.34;z-index:6;transition:opacity .15s,background-color .15s}' +
    '.cb-st.cb-np-card .cb-mn{position:absolute;top:9px;right:9px;left:auto;min-width:28px;min-height:28px;width:28px;height:28px;padding:0;border:1px solid rgba(20,20,20,.1);border-radius:999px;background:rgba(255,255,255,.92);color:#141414;font:800 .85rem/1 "Plus Jakarta Sans",system-ui,sans-serif;opacity:.34;z-index:6;transition:opacity .15s,background-color .15s}' +
    '.cb-st.cb-np-card:hover .cb-att,.cb-st.cb-np-card:hover .cb-mn,.cb-st.cb-np-card:focus-within .cb-att,.cb-st.cb-np-card:focus-within .cb-mn{opacity:1}' +
    '.cb-st.cb-np-card.off .cb-att{opacity:1;width:auto;padding:0 8px;background:#FF5A1F;color:#FFFFFF;border-color:#CC3C08}' +
    '@media(hover:none),(max-width:768px){.cb-st.cb-np-card .cb-att,.cb-st.cb-np-card .cb-mn{opacity:.88;min-width:34px;min-height:34px;width:34px;height:34px}.cb-st.cb-np-card .cb-att{right:46px}}' +
    '.cb-np-stage{position:relative;width:100%;aspect-ratio:1/1;border-radius:16px;background:#FFF8EE;overflow:hidden;display:flex;align-items:flex-end;justify-content:center}' +
    '.cb-np-stage img.cb-mon{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(20,20,20,.14));cursor:pointer}' +
    '.cb-np-stage img.cb-mon.pa-av{width:100%;height:100%;aspect-ratio:auto;object-fit:cover;object-position:50% 6%;transform:scale(1.16);transform-origin:50% 10%}' +
    '.cb-np-pet{position:absolute;right:6px;bottom:6px;width:34px;height:34px;border-radius:50%;object-fit:contain;background:#FFFFFF;border:2px solid #C8FF00;padding:2px;box-shadow:0 4px 10px rgba(20,20,20,.16);z-index:4;cursor:pointer;transition:transform .14s}' +
    '.cb-np-pet:hover{transform:scale(1.15)}' +
    '.cb-st.cb-np-card b.n{display:block;margin:2px 0 0;padding:0 2px;background:transparent;border:0;font:800 1.06rem/1.08 "Anton","Barlow Condensed",Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#141414;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-np-rank{display:inline-flex;align-items:center;justify-content:center;gap:4px;margin:0 auto;max-width:100%;padding:3px 9px;border-radius:999px;background:#F5F2EB;color:#5A534B;font:800 .68rem/1.15 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cb-st.cb-np-card .pr-cb,.cb-st.cb-np-card .s2-chip{display:none!important}' +
    '.cb-st.cb-np-card .cb-add{margin-top:auto;display:flex;width:100%}' +
    '.cb-st.cb-np-card .cb-add button.cb-addb{width:100%;min-height:40px;padding:8px 12px;border:0;border-bottom:4px solid #CC3C08;border-radius:999px;background:#FF5A1F;color:#FFFFFF;font:900 .9rem/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .14s}' +
    '.cb-st.cb-np-card .cb-add button.cb-addb:hover{background:#F04D12}' +
    '.cb-st.cb-np-card .cb-add button.cb-addb:active{transform:translateY(3px);border-bottom-width:1px}' +
    '@media(max-width:720px){.cb.cb-np:not(.scene-on):not(.is-camps){padding:10px 10px 116px}.cb-np-hero{padding:14px 14px;border-radius:20px}.cb-np-hero-art{display:none}.cb-np-kicker{font-size:.7rem}}';

function ensureCss() {
    if (document.getElementById('cb-css')) return;
    var el = document.createElement('style'); el.id = 'cb-css'; el.textContent = CSS + EXTRA_CSS + WHY_CSS + CAMPS_CSS + CAMPS_GLOSS_CSS + NEO_POP_CSS + (root.BoardScenes ? root.BoardScenes.css() : '') + GLASS_CSS; document.head.appendChild(el);
  }

  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function paintClock() {
    var el = document.getElementById('cb-clock'); if (!el) { stopTimer(); return; }
    el.querySelector('b').textContent = fmt(timer.left);
    el.classList.toggle('run', timer.running); el.classList.toggle('low', timer.left <= 30 && timer.left > 0); el.classList.toggle('end', timer.left === 0);
    var pb = document.getElementById('cb-play'); if (pb) pb.textContent = timer.running ? '⏸ Pause' : '▶ Start';
  }
  function stopTimer() { timer.running = false; if (timer.h) { clearInterval(timer.h); timer.h = null; } }
  function tick() {
    timer.left -= 1;
    if (timer.left <= 0) {
      timer.left = 0; stopTimer();
      try { root.classSoundboard && (root.classSoundboard.playAttentionBell ? root.classSoundboard.playAttentionBell() : root.classSoundboard.playFanfare && root.classSoundboard.playFanfare()); } catch (e) { /* sound optional */ }
    }
    paintClock();
  }

  var viewCls = null;
  var PRIZES = [
    ['☀️', 'Terrace Lesson!'],
    ['🎤', 'Speaking Room Lesson!'],
    ['🎬', 'Movie Day!'],
    ['🎮', '3D Game Day!'],
    ['⚽', 'Extra Play Time'],
    ['🍕', 'Pizza / Snack Party'],
    ['🎧', 'Class DJ for 5 minutes'],
    ['🎨', 'Drawing Time'],
    ['🎟️', 'No-Homework Day']
  ];
  function goalIcon(g) {
    if (g && g.icon) return g.icon;
    var lb = String((g && g.label) || '').toLowerCase();
    for (var i = 0; i < PRIZES.length; i++) {
      if (PRIZES[i][1].toLowerCase() === lb) return PRIZES[i][0];
    }
    if (/terrace|outside|garden|sun/.test(lb)) return '☀️';
    if (/speak|mic|karaoke/.test(lb)) return '🎤';
    if (/movie|film|cinema/.test(lb)) return '🎬';
    if (/game|3d|arcade/.test(lb)) return '🎮';
    if (/play|ball|sport/.test(lb)) return '⚽';
    if (/pizza|snack|party|cupcake|cake/.test(lb)) return '🍕';
    if (/dj|music/.test(lb)) return '🎧';
    if (/draw|art/.test(lb)) return '🎨';
    if (/homework|pass|ticket/.test(lb)) return '🎟️';
    return '🏆';
  }
  function paintGoal(visualOnly) {
    if (!viewCls) return;
    var g = loadGoal(viewCls), target = Math.max(1, Number(g.target) || 600), got = goalProgress(viewCls, g), pct = Math.min(100, Math.round(got / target * 100));
    var bn = bonusOf(g), what = g.label + (bn && g.label.indexOf('coins') < 0 ? ' + ' + bn + ' coins each' : '');
    var wkPill = document.getElementById('cb-cap-chest');
    if (wkPill && wkPill.classList.contains('cb-wk-pill')) {
      var wkIc = document.getElementById('cb-wk-ic');
      var wkLbl = document.getElementById('cb-wk-lbl');
      var wkXp = document.getElementById('cb-wk-xp');
      var wkFill = document.getElementById('cb-wk-fill');
      if (wkIc) wkIc.textContent = pct >= 100 ? '🎉' : goalIcon(g);
      if (wkLbl) wkLbl.textContent = g.label || 'Weekly Goal';
      if (wkXp) wkXp.textContent = pct >= 100 ? 'Ready!' : (got.toLocaleString('en-US') + ' / ' + target.toLocaleString('en-US') + ' XP');
      if (wkFill) wkFill.style.width = pct + '%';
      wkPill.classList.toggle('won', pct >= 100);
      wkPill.title = (isDaily(g) ? 'Daily Goal: ' : 'Weekly Target: ') + what + ' (' + got + ' / ' + target + ' XP · ' + pct + '%) — Click to edit or celebrate';
    }
    var el = document.getElementById('cb-goal');
    if (el) {
      var barI = el.querySelector('i'); if (barI) barI.style.width = pct + '%';
      if (el.classList.contains('cb-cap-goal')) {
        var capLbl = el.querySelector('.l');
        var capSc = el.querySelector('.cb-cap-gscore');
        if (capLbl) capLbl.textContent = pct >= 100 ? ('🎉 ' + what + ' Ready!') : (goalIcon(g) + ' ' + g.label);
        if (capSc) capSc.textContent = Math.min(got, target) + '/' + target + ' XP';
      } else {
        var rEl = el.querySelector('.r'), lEl = el.querySelector('.l');
        if (rEl) rEl.textContent = pct >= 100 ? '🎉 ' + what + ' unlocked! Tap to celebrate' : pct + '% · ' + what;
        if (lEl) lEl.textContent = goalIcon(g) + ' ' + (isDaily(g) ? 'Today\u2019s goal ' : 'This week\u2019s target ') + Math.min(got, target) + ' / ' + target + ' XP';
      }
      el.classList.toggle('won', pct >= 100);
    }
    if (!visualOnly && pct >= 100 && !isWon(g)) {
      var nowTs = Date.now();
      if ((g.reachedAt && (nowTs - Number(g.reachedAt)) < 60000) || (nowTs - lastGoalTriggerAt) < 60000) return;
      lastGoalTriggerAt = nowTs;
      g.reachedAt = nowTs; if (isDaily(g)) g.wonDay = todayKey();
      g.history = (g.history || []).concat([{ label: g.label, target: target, reachedAt: g.reachedAt }]).slice(-30);
      var n = bn && !isPaid(g) ? payBonus(g) : null;
      saveGoal(viewCls, g); celebrate(g, n);
    }
  }

  function confettiBurst() {
    var w = document.createElement('div'), em = ['🎉', '⭐', '🍕', '🌟', '✨', '🎊', '🏆']; w.className = 'cb-conf';
    for (var k = 0; k < 60; k++) { var i = document.createElement('i'); i.textContent = em[k % em.length]; i.style.left = (Math.random() * 98) + '%'; i.style.fontSize = (2 + Math.random() * 2.6) + 'rem'; i.style.animationDelay = (Math.random() * 1.2) + 's'; w.appendChild(i); }
    document.body.appendChild(w); setTimeout(function () { w.remove(); }, 4200);
  }
  /** Give the bonus coins to every pupil who is here (not marked away). Guarded against double-payment across cloud pulls/devices. */
  function payBonus(g) {
    var bonus = bonusOf(g), n = 0; if (!bonus || isPaid(g)) return 0;
    // Set synchronous local lock BEFORE issuing any grants so concurrent cloud.pull() or rapid taps can never double-pay.
    g.paidAt = Date.now();
    if (isDaily(g)) g.paidDay = todayKey(); else g.bonusPaid = true;
    try { if (viewCls) localStorage.setItem(goalLockKey(viewCls, g), '1'); } catch (e) {}
    var dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    var sinceTs = isDaily(g) ? dayStart.getTime() : (g.since || 0);
    S().getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; }).forEach(function (s) {
      try {
        if (root.ClassroomStore && root.ClassroomStore.hasGrant && root.ClassroomStore.hasGrant(s.id, 'Class goal reached:', sinceTs)) return;
        if (root.ClassroomStore && root.ClassroomStore.grant) {
          var r = root.ClassroomStore.grant(s.id, bonus, 'Class goal reached: ' + g.label);
          if (r && r.success) n++;
        }
      } catch (e) { /* skip */ }
    });
    g.lastPaid = n;
    try { root.classSoundboard && root.classSoundboard.playCoinReward && root.classSoundboard.playCoinReward(); } catch (e) { /* optional */ }
    return n;
  }
  /** The big moment: the class reached its goal. */
  function celebrate(g, justPaid) {
    var old = document.querySelector('.cb-gm'); if (old) old.remove();
    var kids = S().getStudentsByClass(viewCls.id), here = kids.filter(function (s) { return !absent[s.id]; });
    var bonus = bonusOf(g), paid = isPaid(g);
    var m = document.createElement('div'); m.className = 'cb-gm';
    m.innerHTML = '<div class="cb-win2"><div class="big">' + goalIcon(g) + '</div><h2>' + (isDaily(g) ? 'Daily goal reached!' : 'Weekly target reached!') + '</h2><div>' + esc(viewCls.name) + ' earned ' + g.target + ' XP together!</div>' +
      '<div class="prize">' + esc(g.label) + '</div>' +
      '<div class="todo"><b>What happens now:</b><br>' + esc(g.plan || (/coins/i.test(g.label) ? 'Everyone here gets the coins now. Spend them in the Classroom Store!' : 'Tell the class when the reward happens (for example: Terrace Lesson, Speaking Room, or Friday Movie Day!). Everyone who helped is invited!')) + '</div>' +
      (bonus ? '<div class="todo">🪙 <b>+' + bonus + ' coins</b> for every pupil here today' + (paid ? ': <b>given to ' + (justPaid != null ? justPaid : (g.lastPaid || here.length)) + ' pupils ✓</b>' : ' (' + here.length + ' pupils).') + '</div>' : '') +
      (isDaily(g) ? '<div class="todo">🌅 Tomorrow the bar starts again from 0. Can we do it again?</div>' : '') +
      '<div class="row" style="justify-content:center">' + (bonus && !paid ? '<button id="cb-g-pay">🪙 Give +' + bonus + ' coins to everyone here</button>' : '') +
      '<button class="g2" id="cb-g-new">🎯 Set the next goal</button><button class="g2" id="cb-g-rst">↺ Reset the bar to 0</button><button class="g2" id="cb-g-close">Close</button></div>' +
      ((g.history || []).length > 1 ? '<div class="cb-hist">Goals reached so far: ' + g.history.map(function (x) { return esc(x.label); }).join(' · ') + '</div>' : '') + '</div>';
    document.body.appendChild(m);
    confettiBurst();
    try { var sb = root.classSoundboard; if (sb) { (sb.playFanfare || sb.playTaDa || function () {}).call(sb); setTimeout(function () { try { (sb.playApplause || function () {}).call(sb); } catch (e) { /* optional */ } }, 1400); } } catch (e) { /* sound optional */ }
    var pay = m.querySelector('#cb-g-pay');
    if (pay) pay.onclick = function () { var n = payBonus(g); saveGoal(viewCls, g); pay.disabled = true; pay.textContent = '✓ Gave +' + bonus + ' coins to ' + n + ' pupils'; };
    m.querySelector('#cb-g-new').onclick = function () { m.remove(); goalEditor(); };
    m.querySelector('#cb-g-close').onclick = function () { m.remove(); };
    m.querySelector('#cb-g-rst').onclick = function () { resetBar(); m.remove(); };
  }
  /** Start the bar again from 0 now. Coins already paid today are not paid twice. */
  function resetBar() {
    var cur = loadGoal(viewCls); cur.resetAt = Date.now(); delete cur.wonDay; delete cur.reachedAt;
    saveGoal(viewCls, cur); paintGoal();
  }
  /** Choose the prize, how much XP the class needs, and an optional coin bonus. */
  function goalEditor() {
    var g = loadGoal(viewCls), label = g.label, target = Number(g.target) || 600, bonus = bonusOf(g), plan = g.plan || '', daily = isDaily(g), icon = goalIcon(g);
    var old = document.querySelector('.cb-gm'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'cb-gm';
    function opt(list, cur, attr) { return list.map(function (x) { var v = Array.isArray(x) ? x[1] : x, t = Array.isArray(x) ? x[0] + ' ' + x[1] : x; return '<button type="button" data-' + attr + '="' + esc(v) + '" class="' + (String(v) === String(cur) ? 'on' : '') + '">' + esc(t) + '</button>'; }).join(''); }
    m.innerHTML = '<div><h2>🎯 Weekly class target for ' + esc(viewCls.name) + '</h2><p>Every point you give on the Class Board fills this target bar. When the class hits the big XP goal, the board celebrates!</p>' +
      '<label>1. The reward</label><div class="opts" id="cb-g-p">' + opt(PRIZES, label, 'p') + '</div><input id="cb-g-label" value="' + esc(label) + '" maxlength="40" style="margin-top:8px">' +
      '<label>2. Target period</label><div class="opts" id="cb-g-d">' + opt([['📅', 'This Week (Big Target)'], ['🌅', 'Every day']], daily ? 'Every day' : 'This Week (Big Target)', 'd') + '</div><div style="opacity:.78;font-size:.85rem;margin-top:4px">This Week (Big Target): builds XP all week for a big reward like Terrace Lesson, Speaking Room, or Movie Day. Every day: resets to 0 each morning.</div>' +
      '<label>3. How much XP the class needs</label><div class="opts" id="cb-g-t">' + opt([400, 600, 800, 1000, 1500], target, 't') + '</div>' +
      '<label>4. Optional coins for every pupil here (default 0 · max 5)</label><div class="opts" id="cb-g-b">' + opt([0, 2, 5], bonus, 'b') + '</div>' +
      '<label>5. When and how (shown on the celebration screen)</label><input id="cb-g-plan" maxlength="120" placeholder="For example: Friday lesson on the terrace, or last 15 minutes Movie Day" value="' + esc(plan) + '">' +
      '<div class="row"><button class="g2" id="cb-g-reset" style="margin-right:auto">↺ Reset the bar to 0</button><button class="g2" id="cb-g-x">Cancel</button><button id="cb-g-save">Save Weekly Target</button></div></div>';
    document.body.appendChild(m);
    function pick(boxId, attr, fn) { m.querySelector(boxId).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(this.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); fn(b.getAttribute('data-' + attr)); }); }
    pick('#cb-g-p', 'p', function (v) {
      m.querySelector('#cb-g-label').value = v;
      icon = goalIcon({ label: v });
    });
    pick('#cb-g-t', 't', function (v) { target = parseInt(v, 10); });
    pick('#cb-g-b', 'b', function (v) { bonus = Math.max(0, Math.min(GOAL_MAX_BONUS, parseInt(v, 10) || 0)); });
    pick('#cb-g-d', 'd', function (v) { daily = v === 'Every day'; });
    m.querySelector('#cb-g-x').onclick = function () { m.remove(); };
    // Reset: the bar counts only XP given from now on. Coins already paid today are not paid twice.
    m.querySelector('#cb-g-reset').onclick = function () { resetBar(); m.remove(); };
    m.querySelector('#cb-g-save').onclick = function () {
      var lb = m.querySelector('#cb-g-label').value.trim() || 'Terrace Lesson!';
      var fresh = isWon(g);
      var sinceVal = daily ? new Date().setHours(0, 0, 0, 0) : (fresh ? Date.now() : (!isDaily(g) && g.since ? g.since : weekStartMs()));
      saveGoal(viewCls, {
        label: lb,
        icon: goalIcon({ label: lb, icon: lb === label ? icon : '' }),
        target: target || 600,
        since: sinceVal,
        bonus: Math.max(0, Math.min(GOAL_MAX_BONUS, bonus || 0)),
        daily: daily,
        plan: m.querySelector('#cb-g-plan').value.trim(),
        history: g.history || [],
        resetAt: fresh ? undefined : g.resetAt,
        wonDay: daily && isWon(g) ? g.wonDay : undefined,
        paidDay: daily ? g.paidDay : undefined,
        paidAt: g.paidAt
      });
      m.remove(); paintGoal();
    };
  }

  function todayChips(cls) {
    var T = root.Timetable; if (!T) return '';
    var t = T.today(cls.id);
    var gMatch = /([34])/.exec((cls && cls.name) || '');
    var g = gMatch ? Number(gMatch[1]) : 0;
    var u4 = (T.catalog || []).filter(function (c) {
      return c.route && (c.kind === 'lesson' || c.kind === 'review') && c.unit === 4 && (!c.g || !g || c.g === g);
    }).sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
    var quickLesson = u4.length ? '<a href="' + esc(u4[0].route) + '" style="background:rgba(110,86,207,.85);border-color:#c4b5fd;border-bottom-color:#37267A">📖 ' + esc(String(u4[0].title).replace(/\s*\(Grade[^)]*\)/i, '')) + ' ▶</a>' : '';
    var libBtn = '<button onclick="switchView(\'library\')" title="Open Lessons, Games &amp; Plans">📚 All Lessons &amp; Games</button>';
    if (!t.set) return quickLesson + libBtn + '<button onclick="Timetable.edit()">📅 Set weekly timetable</button>';
    if (!t.list.length) return '<span style="opacity:.85">no scheduled slot ' + (t.label === 'Today' ? 'today' : 'on Monday') + '</span>' + quickLesson + libBtn + '<button onclick="Timetable.edit()">📅 Edit</button>';
    var hasRoute = t.list.some(function (e) { return !!e.route; });
    return t.list.map(function (e) {
      var shortT = root.EAAShortTitle ? root.EAAShortTitle(e.title) : e.title;
      var inner = e.icon + ' ' + (e.time ? '<em>' + esc(e.time) + '</em> ' : '') + esc(shortT);
      return e.route ? '<a href="' + esc(e.route) + '" title="' + esc(e.title) + '">' + inner + ' ▶</a>' : (e.view ? '<a href="#" onclick="switchView(\'' + esc(e.view) + '\');return false;">' + inner + ' ▶</a>' : '<button style="cursor:default">' + inner + '</button>');
    }).join('') + (!hasRoute ? quickLesson : '') + libBtn + '<button onclick="Timetable.edit()" title="Edit Timetable">📅</button>';
  }
  function closeMenus() {
    var p = document.getElementById('cb-pop'); if (p) p.remove();
    var tp = document.getElementById('cb-today-pop'); if (tp) tp.remove();
    ['cb-dock-more', 'cb-skill-pop', 'cb-timer-pop', 'gb-amt-pop'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
  }
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) { if (!e.target.closest || (!e.target.closest('#cb-pop') && !e.target.closest('#cb-today-pop') && !e.target.closest('#cb-cap-today') && !e.target.closest('.cb-mn') && !e.target.closest('.cb-more-wrap'))) closeMenus(); });

  function hatFor(cls) {
    var id = (cls && cls.id) || 'default';
    if (!pickedHat[id]) pickedHat[id] = {};
    return pickedHat[id];
  }
  function paintHat() {
    var el = document.getElementById('cb-hat-info'); if (!el || !viewCls) return;
    var present = S().getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; });
    var hat = hatFor(viewCls);
    var pickedCount = present.filter(function (s) { return !!hat[s.id]; }).length;
    el.textContent = pickedCount + ' of ' + present.length + ' picked';
  }

  
  var CAMP_FALLBACK_NAMES = ['Golden Eagles', 'Emerald Forest', 'Ocean Explorers', 'Cosmic Phoenix'];
  var CAMP_BGS = [
    'assets/monsters/bg-art/bg_forest.webp',
    'assets/monsters/bg-art/bg_cosmos.webp',
    'assets/monsters/bg-art/bg_crystal.webp',
    'assets/monsters/bg-art/bg_castle.webp'
  ];
  var CAMP_CRESTS = [
    'assets/monsters/art/emberwing_ultimate.webp',
    'assets/monsters/art/florasprout_ultimate.webp',
    'assets/monsters/art/aquafind_ultimate.webp',
    'assets/monsters/art/astralight_ultimate.webp'
  ];
  var HERO_PET_FALLBACKS = [
    'season2/art/c_fen.webp',
    'season2/art/c_hoot.webp',
    'season2/art/c_frosty.webp',
    'season2/art/c_bell.webp',
    'season2/art/c_pip.webp',
    'assets/monsters/art/emberwing_growing_cheer.webp',
    'assets/monsters/art/florasprout_growing_cheer.webp',
    'assets/monsters/art/aquafind_growing_cheer.webp'
  ];
  function hashStr(str) {
    var h = 0, s = String(str || '');
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function petImgForHero(s) {
    if (s && s.pet && s.pet.own) return s.pet.src;
    if (s && s.pet && s.pet.src) return s.pet.src;   // the team mascot
    if (s && s.monsterImg && s.monsterImg !== s.img) return s.monsterImg;
    return HERO_PET_FALLBACKS[hashStr(s && s.id) % HERO_PET_FALLBACKS.length];
  }
  function resolvedSquads(cls, studentList) {
    var cid = (cls && cls.id) || 'class-3a';
    var rawGroups = (S().getGroups ? S().getGroups(cid) : []) || [];
    if (!rawGroups.length && root.ALL_ABOUT_ME_TEAMS) {
      rawGroups = root.ALL_ABOUT_ME_TEAMS.filter(function (g) { return g && g.classId === cid; });
    }
    var groups = rawGroups.slice(0, 4).map(function (g, idx) {
      return {
        id: g.id || ('auto-' + cid + '-' + (idx + 1)),
        name: g.name || CAMP_FALLBACK_NAMES[idx % 4],
        color: g.color || '',
        studentIds: (g.studentIds || []).slice()
      };
    });
    while (groups.length < 4) {
      var k = groups.length;
      groups.push({ id: 'auto-' + cid + '-' + (k + 1), name: CAMP_FALLBACK_NAMES[k], color: '', studentIds: [] });
    }
    var byId = {};
    studentList.forEach(function (s) { byId[s.id] = s; });
    var assigned = {};
    var camps = groups.map(function (grp, idx) {
      var members = [];
      grp.studentIds.forEach(function (sid) {
        if (byId[sid] && !assigned[sid]) {
          assigned[sid] = 1;
          members.push(byId[sid]);
        }
      });
      return { id: grp.id, name: grp.name, color: grp.color, idx: idx, members: members };
    });
    // Ensure 100% of students in the class appear on the single 2x2 screen (even newly added or ungrouped pupils)
    var sortedLeftovers = studentList.filter(function (s) { return !assigned[s.id]; }).slice().sort(function (a, b) {
      return String(a.name).localeCompare(String(b.name), 'tr');
    });
    sortedLeftovers.forEach(function (s) {
      var target = camps.slice().sort(function (a, b) { return a.members.length - b.members.length || a.idx - b.idx; })[0];
      target.members.push(s);
    });
    // Match camps to the 4 Storybook Banner Quadrants (0 Purple Dragon Forest, 1 Gold Solar Cosmos, 2 Cyan Crystal Mountains, 3 Blue Cyber Castle)
    var slots = [null, null, null, null], used = {};
    function quadWant(c) {
      var nm = String(c.name || '').toLowerCase(), col = String(c.color || '').toLowerCase();
      if (/mystic|dragon|phoenix|star navigator/.test(nm) || /8b5cf6|a855f7|ec4899/.test(col)) return 0;
      if (/solar|golden|thunder|starlight/.test(nm) || /eab308|f59e0b|fbbf24/.test(col)) return 1;
      if (/diamond|titan|emerald|ocean|crystal|forest|wizard/.test(nm) || /06b6d4|10b981|22c55e|34d399/.test(col)) return 2;
      if (/cyber|knight|galactic|apex/.test(nm) || /3b82f6|2563eb|60a5fa/.test(col)) return 3;
      return -1;
    }
    camps.forEach(function (c) {
      var q = quadWant(c);
      if (q >= 0 && !slots[q]) { slots[q] = c; used[c.id] = 1; }
    });
    camps.forEach(function (c) {
      if (used[c.id]) return;
      for (var q = 0; q < 4; q++) { if (!slots[q]) { slots[q] = c; used[c.id] = 1; break; } }
    });
    return slots.map(function (c, q) {
      var theme = getTeamThemeMeta(c.name, c.color);
      return {
        id: c.id,
        name: c.name,
        motto: theme.motto || 'United Explorers',
        quad: q,
        crest: theme.mascot || CAMP_CRESTS[q],
        bgImg: CAMP_BGS[q] || theme.bgImg,
        members: c.members
      };
    });
  }

  var VIEW_MODE_KEY = 'eaa_board_view_np';
  var heroAwardTimer = null;
  function currentViewMode() {
    try {
      var v = localStorage.getItem(VIEW_MODE_KEY);
      if (v === 'grid' || v === 'teams' || v === 'scene') return v;
    } catch (e) {}
    return 'grid';
  }
  function shortClassLabel(cls) {
    var nm = String((cls && cls.name) || '').trim();
    var m = nm.match(/([34]\s*[A-Z])/i);
    if (m) return m[1].replace(/\s+/g, '').toUpperCase();
    return nm.replace(/^Grade\s*/i, '').trim() || nm || 'Class';
  }
  function rankChipHtml(s) {
    var rName = s.rankName || 'Explorer';
    var pct = Math.max(8, Math.min(100, Number(s.levelPct) || 12));
    var xpLine = s.rankNextXp
      ? (Number(s.rankXp || 0).toLocaleString('en-US') + ' / ' + Number(s.rankNextXp).toLocaleString('en-US') + ' XP')
      : (Number(s.rankXp || 0).toLocaleString('en-US') + ' XP');
    return '<div class="cb-np-rank" data-k="' + s.level + ':' + pct + ':' + Number(s.rankXp || 0) + ':' + esc(rName) + '" title="Level ' + s.level + ' · ' + esc(rName) + ' (' + esc(xpLine) + ')">' +
      '<span class="cb-np-lv-ribbon" aria-label="Level ' + s.level + '"><i>' + s.level + '</i></span>' +
      '<div class="cb-np-rank-meta">' +
        '<div class="cb-np-rank-top">' +
          '<span class="cb-np-rname">' + esc(rName.toUpperCase()) + '</span>' +
          '<span class="cb-np-lvxp">' + esc(xpLine) + '</span>' +
        '</div>' +
        '<div class="cb-np-lvbar">' +
          '<b style="width:' + pct + '%"></b>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function seasonGemHtml(id) {
    var fr = null;
    try { fr = root.EAASeason && root.EAASeason.frameOf ? root.EAASeason.frameOf(id) : null; } catch (e) {}
    if (!fr || !fr.id) return { cls: '', html: '' };
    return {
      cls: ' rim-' + esc(fr.id),
      html: '<span class="cb-np-gem gem-' + esc(fr.id) + '" title="Season 1 ' + esc(fr.name) + '">' + esc(fr.icon) + '<i>S1</i></span>'
    };
  }
  function heroSelectSubText() {
    var w = whyNow(), a = amtNow();
    return 'Tap any explorer card · <b>+' + a + ' XP</b> · ' + w.e + ' <b>' + esc(w.t) + '</b>';
  }
  function updateHeroSelectCopy() {
    var hero = document.getElementById('cb-np-hero');
    if (!hero || hero.classList.contains('is-awarded')) return;
    var sub = document.getElementById('cb-np-hero-sub');
    if (sub) sub.innerHTML = heroSelectSubText();
  }
  function flashHeroAward(whoHtml, amount, reasonLabel) {
    var hero = document.getElementById('cb-np-hero');
    if (!hero) return;
    clearTimeout(heroAwardTimer);
    hero.classList.remove('is-select');
    hero.classList.add('is-awarded');
    var title = document.getElementById('cb-np-hero-title');
    var sub = document.getElementById('cb-np-hero-sub');
    var art = document.getElementById('cb-np-hero-art');
    if (title) title.innerHTML = 'XP AWARDED! <span class="cb-np-hl">LEVEL UP! ⭐</span>';
    if (sub) sub.innerHTML = '🎉 ' + whoHtml + ' earned <b>+' + Number(amount || amtNow()) + ' XP</b>' + (reasonLabel ? ' for <b>' + esc(reasonLabel) + '</b>' : '') + '!';
    if (art) {
      art.style.display = '';
      art.src = 'assets/ui/hero-explorer-levelup.webp';
    }
    heroAwardTimer = setTimeout(function () {
      heroAwardTimer = null;
      var h = document.getElementById('cb-np-hero');
      if (!h) return;
      h.classList.remove('is-awarded');
      h.classList.add('is-select');
      var t = document.getElementById('cb-np-hero-title');
      var s = document.getElementById('cb-np-hero-sub');
      var a = document.getElementById('cb-np-hero-art');
      if (t) t.innerHTML = 'SELECT STUDENTS TO <span class="cb-np-hl">GIVE XP! ⭐</span>';
      if (s) s.innerHTML = heroSelectSubText();
      if (a) {
        a.style.display = '';
        a.src = 'assets/ui/hero-teacher-star.webp?v=20261220np3';
      }
    }, 3200);
  }
  function updatePtBadge(id, xpVal, flash) {
    var ptEl = document.getElementById('cb-pt-' + id);
    if (ptEl) {
      var formatted = Number(xpVal || 0).toLocaleString('en-US');
      if (ptEl.classList.contains('cb-np-pt')) {
        ptEl.innerHTML = CB_STAR_DARK_SVG + '<span>' + formatted + ' XP</span>';
      } else {
        ptEl.textContent = formatted;
      }
      if (flash) {
        ptEl.classList.remove('just-awarded');
        void ptEl.offsetWidth;
        ptEl.classList.add('just-awarded');
        clearTimeout(ptEl._npFlashT);
        ptEl._npFlashT = setTimeout(function () { ptEl.classList.remove('just-awarded'); }, 2200);
      }
    }
    // Keep bottom Level · Rank · X / Y XP progress bar 100% synced in real time on every +XP and Undo!
    var card = document.getElementById('cb-' + id);
    var npRank = card && card.querySelector('.cb-np-rank');
    if (npRank && root.PupilRanks && root.PupilRanks.rankOf) {
      try {
        var r = root.PupilRanks.rankOf(id);
        var pctVal = Math.max(8, Math.min(100, Number(r.pct) || 12));
        var xpLine = (r.next && typeof r.next.xp === 'number')
          ? (Number(r.xp || 0).toLocaleString('en-US') + ' / ' + Number(r.next.xp).toLocaleString('en-US') + ' XP')
          : (Number(r.xp || 0).toLocaleString('en-US') + ' XP');
        var lvI = npRank.querySelector('.cb-np-lv-ribbon i');
        var rNm = npRank.querySelector('.cb-np-rname');
        var rXp = npRank.querySelector('.cb-np-lvxp');
        var rBar = npRank.querySelector('.cb-np-lvbar b');
        if (lvI) lvI.textContent = String(r.level);
        if (rNm) rNm.textContent = String(r.name || 'EXPLORER').toUpperCase();
        if (rXp) rXp.textContent = xpLine;
        if (rBar) rBar.style.width = pctVal + '%';
        npRank.setAttribute('data-k', r.level + ':' + pctVal + ':' + Number(r.xp || 0) + ':' + r.name);
        npRank.title = 'Level ' + r.level + ' · ' + r.name + ' (' + xpLine + ')';
      } catch (eR) {}
    }
  }

  function renderCampsBoard(cls, list, present, playEnter) {
    var camps = resolvedSquads(cls, list);
    var amt = amtNow(), curWhy = whyNow();
    var totalClassXP = list.reduce(function (sum, s) { return sum + (Number(s.xp) || 0); }, 0);
    var classesList = (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; });
    var quickWhy = WHY.filter(function (x) { return TOP4_KEYS.indexOf(x.k) >= 0; });
    var maxCols = camps.reduce(function (mx, c) { return Math.max(mx, c.members.length); }, 4);

    var railLeft = false;
    try { railLeft = localStorage.getItem('eaa_cb_rail') === 'left'; } catch (e) {}

    var capsuleHtml =
      '<div class="cb-camps-toprow cb-np-top">' +
        '<div class="cb-hud-capsule">' +
          '<div class="cb-hud-left">' +
            '<div class="cb-np-classes cb-cls-pills" role="group" aria-label="Select Class">' +
              classesList.map(function (c) {
                return '<button type="button" class="' + (c.id === cls.id ? 'on' : '') + '" title="' + esc(c.name) + '" onclick="ClassBoard.switchClass(\'' + esc(c.id) + '\')">' + esc(shortClassLabel(c)) + '</button>';
              }).join('') +
            '</div>' +
            '<button type="button" class="cb-cap-stat cb-cap-today" id="cb-cap-today" onclick="ClassBoard.openTodayMenu(event)" title="Open today\'s scheduled lessons"><i>📅</i><span><b>Today</b><small>Lessons</small></span></button>' +
          '</div>' +
          '<div class="cb-cap-views cb-np-views" role="group" aria-label="Board View Mode">' +
            '<button type="button" onclick="ClassBoard.setView(\'grid\')" title="All Students Give XP Board">ALL STUDENTS</button>' +
            '<button type="button" class="on" onclick="ClassBoard.setView(\'teams\')" title="4-Team Camps Board">TEAMS</button>' +
            '<button type="button" onclick="ClassBoard.setView(\'scene\')" title="Island Scene View">SCENE</button>' +
          '</div>' +
          '<div class="cb-hud-right">' +
            '<button type="button" class="cb-clock cb-cap-clock" id="cb-clock" onclick="ClassBoard.play()" title="Tap to start or pause timer"><span>⏱</span><b>' + fmt(timer.left) + '</b></button>' +
            '<button type="button" class="cb-cap-stat" onclick="openFastAttendanceModal && openFastAttendanceModal()" title="Roll Call / Attendance"><i>👥</i><span><b><em id="cb-here" style="font-style:normal">' + present + '</em> / ' + list.length + '</b><small>Here today</small></span></button>' +
            '<button type="button" class="cb-cap-stat cb-wk-pill" id="cb-cap-chest" onclick="ClassBoard.setGoal()" title="Weekly Class Target — click to edit or celebrate">' +
              '<i class="cb-wk-ic" id="cb-wk-ic">' + goalIcon(loadGoal(cls)) + '</i>' +
              '<span class="cb-wk-col">' +
                '<span class="cb-wk-row"><b class="cb-wk-lbl" id="cb-wk-lbl">' + esc(loadGoal(cls).label) + '</b><span class="cb-wk-sep">·</span><em class="cb-wk-xp" id="cb-wk-xp">0 / ' + (Number(loadGoal(cls).target) || 600) + ' XP</em></span>' +
                '<span class="cb-wk-bar"><i id="cb-wk-fill" style="width:0%"></i></span>' +
              '</span>' +
              '<span id="cb-total" style="display:none">' + totalClassXP.toLocaleString('en-US') + '</span>' +
            '</button>' +
            '<div id="cb-goal" class="cb-cap-goal" style="display:none"><b class="l"></b><em class="cb-cap-gscore"></em><div class="bar"><i></i></div></div>' +
            '<input type="search" id="cb-cap-filter" class="cb-cap-filter" placeholder="Find pupil…" oninput="ClassBoard.filterPupils(this.value)" aria-label="Filter pupils">' +
            '<button type="button" class="cb-cap-util" id="cb-cap-fbtn" onclick="ClassBoard.toggleFilter()" title="Quick filter pupils">🔍</button>' +
            '<button type="button" class="cb-cap-util lock" onclick="if(window.TeacherAuth&&TeacherAuth.lock)TeacherAuth.lock();" title="Teacher Lock">🔒</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var bentoHtml =
      '<div class="cb-camps-bento-grid">' +
        camps.map(function (camp) {
          var campXP = camp.members.reduce(function (sum, m) { return sum + (Number(m.xp) || 0); }, 0);
          return '<section class="cb-camp-bento camp-' + camp.quad + '" id="cb-team-' + esc(camp.id) + '" data-squad-id="' + esc(camp.id) + '" data-squad-name="' + esc(camp.name) + '">' +
            '<header class="cb-sb-banner" id="cb-team-header-' + esc(camp.id) + '">' +
              '<div class="cb-sb-art" style="background-image:url(\'' + esc(camp.bgImg) + '\')"></div>' +
              '<div class="cb-sb-id">' +
                '<img class="cb-camp-crest" src="' + esc(camp.crest) + '" alt="">' +
                '<div class="cb-sb-titles">' +
                  '<h3 class="cb-camp-name">' + esc(camp.name) + '</h3>' +
                  '<p class="cb-sb-motto">' + esc(camp.motto) + ' · ' + camp.members.length + ' Explorers</p>' +
                '</div>' +
              '</div>' +
              '<span class="cb-sb-xptag" title="Combined Team XP">⭐ <b id="cb-team-pt-' + esc(camp.id) + '">' + campXP.toLocaleString('en-US') + '</b> XP</span>' +
            '</header>' +
            '<div class="cb-sb-actions">' +
              '<button type="button" class="cb-sb-tbtn t5" onclick="ClassBoard.awardTeam(\'' + esc(camp.id) + '\',5)" title="Award +5 ' + esc(curWhy.t) + ' XP to all present explorers in ' + esc(camp.name) + '">★ +5 Team</button>' +
              '<button type="button" class="cb-sb-tbtn t10" onclick="ClassBoard.awardTeam(\'' + esc(camp.id) + '\',10)" title="Award +10 ' + esc(curWhy.t) + ' XP to all present explorers in ' + esc(camp.name) + '">★ +10 Team</button>' +
            '</div>' +
            '<div class="cb-camp-heroes" style="--cols:' + maxCols + '">' +
              camp.members.map(function (s, idx) {
                var petSrc = petImgForHero(s);
                var teamAuraCls = s.auraKind ? (' has-aura aura-k-' + esc(s.auraKind)) : '';
                var pendingTeamAv = (s.pa && /head_demo\.webp/i.test(s.img)) ? ' is-pending-av' : '';
                return '<div class="cb-st cb-hero-tile pa-shape-full ' + (absent[s.id] ? 'off ' : '') + teamAuraCls + (root.EAASeason ? (' ' + root.EAASeason.cardClass(s.id)) : '') + '" id="cb-' + esc(s.id) + '" data-id="' + esc(s.id) + '" style="--i:' + idx + '">' +
                  auraBackHtml(s.auraKind) +
                  '<button type="button" class="cb-card-hit" aria-label="Award XP to ' + esc(s.name) + '" onclick="ClassBoard.award(\'' + esc(s.id) + '\')"></button>' +
                  (discOn() ? stageBadge(s.id) : '') +
                  '<button type="button" class="cb-att" title="Tap to mark here or away" onclick="event.stopPropagation();ClassBoard.toggleAbsent(\'' + esc(s.id) + '\')">' + (absent[s.id] ? 'Away' : CB_CHECK_SVG) + '</button>' +
                  '<button type="button" class="cb-mn" title="More options for ' + esc(s.name) + '" onclick="ClassBoard.menu(\'' + esc(s.id) + '\', event)">' + CB_DOTS_SVG + '</button>' +
                  '<span class="cb-pt cb-sb-score" id="cb-pt-' + esc(s.id) + '">' + s.xp.toLocaleString('en-US') + '</span>' +
                  '<div class="cb-hero-stage">' +
                    '<i class="cb-hero-podium"></i>' +
                    '<img class="cb-mon pa-full-img' + (s.pa ? ' pa-av' : '') + (s.petPainted ? ' is-pet-painted' : '') + pendingTeamAv + '" src="' + esc(s.img) + '" alt="" onload="this.classList.toggle(\'is-pending-av\',/head_demo\\.webp/i.test(this.src))" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.classList.add(\'is-pending-av\');this.src=\'assets/avatars/head_demo.webp\';}">' +
                    (!s.petPainted && petSrc ? '<button type="button" class="cb-hero-pet-btn" title="Customize companion / avatar" onclick="event.stopPropagation();ClassBoard.act(\'avatar\',\'' + esc(s.id) + '\')"><img class="cb-hero-pet" src="' + esc(petSrc) + '" alt=""></button>' : '') +
                  '</div>' +
                  auraFrontHtml(s.auraKind) +
                  '<b class="n cb-sb-name">' + esc(s.name) + (absent[s.id] ? ' · away' : '') + '</b>' +
                  '<div class="cb-sb-xprow"><button type="button" class="cb-sb-add" onclick="event.stopPropagation();ClassBoard.award(\'' + esc(s.id) + '\')">+' + amt + ' XP</button>' + minusBtnHtml(s) + '</div>' +
                  (discOn() ? '<div class="cb-dis" style="width:94%;z-index:6"><button type="button" onclick="event.stopPropagation();ClassBoard.flag(\'' + esc(s.id) + '\', event)" title="Behavior stage (1 to 6)">🪜 Stage</button></div>' : '') +
                '</div>';
              }).join('') +
            '</div>' +
          '</section>';
        }).join('') +
      '</div>';

    var quickCastHtml =
      '<aside class="cb-quickcast" aria-label="Quick-Cast Skill &amp; Classroom Palette">' +
        '<div class="cb-qc-head">' +
          '<div class="cb-qc-title">QUICK-CAST</div>' +
          '<button type="button" class="cb-qc-flip" onclick="ClassBoard.flipRail()" title="Flip Quick-Cast to Left or Right edge">⇄</button>' +
        '</div>' +
        quickWhy.map(function (w) {
          return '<button type="button" class="cb-qc-btn' + (w.k === curWhy.k ? ' on' : '') + '" data-why="' + w.k + '" onclick="ClassBoard.setWhy(\'' + w.k + '\')"><i>' + w.e + '</i><span>' + esc(w.t) + '</span></button>';
        }).join('') +
        '<div class="cb-qc-amts" role="group" aria-label="XP Amount">' +
          [5, 10].map(function (n) {
            return '<button type="button" class="' + (n === amt ? 'on' : '') + '" data-amt="' + n + '" onclick="ClassBoard.setAmt(' + n + ')">+' + n + '</button>';
          }).join('') +
        '</div>' +
        '<div class="cb-qc-div"></div>' +
        '<button type="button" class="cb-qc-btn" onclick="ClassBoard.pick()" title="Lucky Pick (1 student spotlight)"><i style="font-style:normal">🎲</i><span>Pick</span></button>' +
        '<button type="button" class="cb-qc-btn vs-btn" onclick="ClassBoard.pick2()" title="1 vs 1 Animated Student Challenge"><i style="font-style:normal">⚔️</i><span>1 vs 1</span></button>' +
        '<button type="button" class="cb-qc-btn" onclick="openFastAttendanceModal && openFastAttendanceModal()" title="Roll Call"><i style="font-style:normal">✓</i><span>Roll call</span></button>' +
        '<button type="button" class="cb-qc-btn undo' + (awardHist.length ? ' has' : '') + '" id="cb-qundo" onclick="ClassBoard.undo()" title="Undo last XP award"><i style="font-style:normal">↶</i><span>Undo</span></button>' +
        '<div class="cb-more-wrap">' +
          '<button type="button" class="cb-qc-btn cb-more-btn" onclick="var m=document.getElementById(\'cb-dock-more\');if(m)m.classList.toggle(\'open\')" title="All classroom tools, timer presets, soundboard &amp; roll call"><i style="font-style:normal">🧰</i><span>Tools ▾</span></button>' +
          '<div class="cb-more-menu" id="cb-dock-more">' +
            '<button type="button" onclick="ClassBoard.openTodayMenu(event)">📅 Today\'s Lessons</button>' +
            '<button type="button" onclick="ClassBoard.customAmt()">⭐ Custom XP</button>' +
            '<button type="button" id="cb-play" onclick="ClassBoard.play()">▶ Start Timer</button>' +
            '<button type="button" onclick="ClassBoard.preset(60)">⏱ 1m Timer</button>' +
            '<button type="button" onclick="ClassBoard.preset(300)">⏱ 5m Timer</button>' +
            '<button type="button" onclick="ClassBoard.awardClass()">🌟 Whole class (<span id="cb-qall-n">' + present + '</span>)</button>' +
            '<button type="button" onclick="ClassBoard.groups()">👥 Shuffle groups</button>' +
            '<button type="button" onclick="try{classSoundboard.playAttentionBell()}catch(e){}">🔔 Attention Bell</button>' +
            '<button type="button" onclick="try{classSoundboard.playApplause()}catch(e){}">👏 Class Applause</button>' +
            '<button type="button" onclick="ClassBoard.karaoke()">🎤 Karaoke Stage</button>' +
            '<button type="button" onclick="if(window.SleepyMonster&&SleepyMonster.open)SleepyMonster.open();">😴 Sleepy Mio</button>' +
            '<button type="button" onclick="BathroomPass && BathroomPass.open()">🚻 Bathroom Pass</button>' +
            '<button type="button" onclick="window.WeeklyCheck && WeeklyCheck.open(\'' + esc(cls.id) + '\')">📝 Weekly Check</button>' +
            '<button type="button" onclick="ClassBoard.disc()">🚩 Discipline: ' + (discOn() ? 'On' : 'Off') + '</button>' +
            '<button type="button" onclick="ClassBoard.resetHat()">↺ Reset hat (<span id="cb-hat-info">0 of ' + present + ' picked</span>)</button>' +
            '<button type="button" onclick="ClassBoard.full()">⛶ Full screen</button>' +
          '</div>' +
        '</div>' +
      '</aside>';

    return '<div class="cb is-camps cb-np' + (playEnter ? ' cb-enter' : '') + '" id="cb-root">' +
      '<div class="cb-camps-courtyard" aria-hidden="true"></div>' +
      capsuleHtml +
      '<div class="cb-camps-body' + (railLeft ? ' rail-left' : '') + '" id="cb-camps-body">' + bentoHtml + quickCastHtml + '</div>' +
    '</div>';
  }
  var lastBoardAnimKey = '';
  var inPlaceUntil = 0;
  var boardTodoSynced = false;
  /* ═══════════ GLASS BOARD (31 Dec 2026, the teacher's design): every pupil in a glossy card, four team groups,
     one row of small buttons. It replaces only the "All students" look; Teams and Scene stay as they were. ═══════════ */
  var GLASS_CSS = '' +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass, html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass *{box-sizing:border-box!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass{position:relative!important;display:flex!important;flex-direction:column!important;gap:12px!important;min-height:100%!important;padding:14px 14px 20px!important;margin:0!important;border:0!important;border-radius:0!important;color:#3B2A1A!important;font-family:Nunito,system-ui,sans-serif!important;font-weight:800!important;background:#173b3c url(assets/scenes/bg_meadow_evening.webp) center/cover no-repeat!important;overflow:visible!important;max-width:none!important;width:100%!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass button{font:inherit!important;letter-spacing:0!important;text-transform:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-top{display:grid!important;grid-template-columns:1fr auto 1fr!important;align-items:center!important;justify-items:start!important;gap:12px!important;flex:none!important;position:relative!important;z-index:8!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-box{background:#FFFDF7!important;border:0!important;border-radius:19px!important;box-shadow:0 4px 0 #D9C7A2!important;min-height:54px!important;display:flex!important;align-items:center!important;color:#3B2A1A!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-cls{padding:5px!important;gap:4px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-cls button{border:0!important;background:transparent!important;color:#3B2A1A!important;border-radius:14px!important;padding:0 18px!important;height:44px!important;min-width:56px!important;font-size:22px!important;cursor:pointer!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-cls button.on{background:#0F5257!important;color:#FFF8E8!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal{padding:0 20px!important;gap:14px!important;font-size:19px!important;cursor:pointer!important;white-space:nowrap!important;min-width:0!important;flex:0 1 auto!important;margin:0!important;width:auto!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal .bar{flex:1 1 260px!important;width:260px!important;min-width:60px!important;height:14px!important;border-radius:9px!important;background:#EADFC8!important;overflow:hidden!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal .bar i{display:block!important;height:100%!important;border-radius:9px!important;background:#F4B860!important;box-shadow:none!important;transition:width .5s!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal b{font-size:19px!important;font-weight:800!important;color:#3B2A1A!important;overflow:hidden!important;text-overflow:ellipsis!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal .r{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal.won .r{display:block!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal.won .l,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal.won .bar{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time{justify-self:end!important;padding:0 20px!important;font-size:25px!important;font-variant-numeric:tabular-nums!important;cursor:pointer!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time b{font-size:25px!important;font-weight:800!important;color:inherit!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time.run{background:#DDF3E4!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time.low{background:#FFE7B8!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time.end{background:#FFD9C2!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-stages:empty{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-rows{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;justify-content:center!important;gap:30px!important;padding:10px 12px 0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-row{display:flex!important;justify-content:center!important;gap:12px!important;flex:1 1 0!important;min-height:0!important;max-height:376px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-gap{flex:0 0 44px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile{position:relative!important;flex:0 1 calc((100% - 44px - var(--n)*12px)/var(--n))!important;max-width:206px!important;min-width:0!important;height:100%!important;border-radius:28px!important;border:2px solid rgba(255,255,255,.55)!important;container-type:size!important; background:radial-gradient(circle at 50% 52%,rgba(255,250,225,.5),rgba(255,250,225,0) 58%),linear-gradient(165deg,rgba(255,255,255,.46),rgba(255,255,255,.16) 38%,rgba(255,255,255,.08) 60%,color-mix(in srgb,var(--t) 42%,transparent))!important; box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 0 -26px 40px -18px color-mix(in srgb,var(--t) 70%,transparent),0 12px 24px rgba(8,16,30,.34)!important;transition:transform .22s cubic-bezier(.175,.885,.32,1.275)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile::before{content:''!important;position:absolute!important;inset:0!important;border-radius:26px!important;background:linear-gradient(118deg,rgba(255,255,255,.34) 0,rgba(255,255,255,.1) 24%,transparent 24.5%)!important;pointer-events:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-hit{position:absolute!important;inset:0!important;z-index:4!important;border:0!important;padding:0!important;margin:0!important;background:transparent!important;border-radius:26px!important;cursor:pointer!important;touch-action:manipulation!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-hit:focus-visible{outline:4px solid #FFE08A!important;outline-offset:2px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile:active{transform:scale(.97)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-au{position:absolute!important;left:50%!important;bottom:calc(40px + .69*min(76cqh,160cqw) - 53cqw)!important;width:106cqw!important;height:106cqw!important;margin-left:-53cqw!important;background-position:center!important;background-size:contain!important;background-repeat:no-repeat!important;background-color:transparent!important;opacity:.72!important;pointer-events:none!important;will-change:transform!important;animation:gbTurn 26s linear infinite!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-au.sway{animation:gbSway 7s ease-in-out infinite!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic{position:absolute!important;left:0!important;right:0!important;top:0!important;bottom:0!important;pointer-events:none!important;transform-origin:50% 90%!important;will-change:transform!important;animation:gbBreath 4.2s ease-in-out infinite!important;animation-delay:calc(var(--i)*-.61s)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic img.cb-mon{position:absolute!important;left:50%!important;bottom:40px!important;width:114%!important;height:76%!important;max-width:none!important;max-height:none!important;min-width:0!important;aspect-ratio:auto!important;object-fit:contain!important;object-position:50% 100%!important;transform:translateX(-50%)!important;filter:drop-shadow(0 8px 10px rgba(20,20,30,.32))!important;background:none!important;border:0!important;border-radius:0!important;margin:0!important;opacity:1!important;animation:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic.full img.cb-mon{width:134%!important;object-fit:cover!important;object-position:50% 0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic.sq img.cb-mon{width:128%!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic img.cb-mon.is-pending-av{opacity:0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pet{position:absolute!important;z-index:2!important;right:3%!important;bottom:52px!important;height:20%!important;width:auto!important;max-width:46%!important;object-fit:contain!important;pointer-events:none!important;filter:drop-shadow(0 4px 5px rgba(20,20,30,.4))!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic.sq ~ .gb-pet{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl{position:absolute!important;z-index:3!important;left:8px!important;right:8px!important;bottom:8px!important;min-height:44px!important;border-radius:18px!important;background:#FFFDF7!important;color:#3B2A1A!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:4px 8px!important;padding:4px 11px!important;overflow:hidden!important;font-size:20px!important;line-height:1.1!important;pointer-events:none!important;border:0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl b.n{font-size:20px!important;font-weight:800!important;color:inherit!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;margin:0!important;padding:0!important;background:none!important;text-shadow:none!important;font-family:inherit!important;text-transform:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-xp{display:flex!important;align-items:center!important;gap:3px!important;flex:none!important;font-variant-numeric:tabular-nums!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-xp svg{width:17px!important;height:17px!important;color:#F0A52B!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.sh svg{color:inherit!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-xp .cb-pt{position:static!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;color:inherit!important;font-size:19px!important;font-weight:800!important;min-width:0!important;height:auto!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.sh::after{content:''!important;position:absolute!important;top:0!important;bottom:0!important;left:0!important;width:60%!important;background:linear-gradient(112deg,transparent 24%,rgba(255,255,255,.7) 50%,transparent 76%)!important;transform:translateX(-120%)!important;will-change:transform!important;animation:gbShine 7s ease-in-out infinite!important;animation-delay:calc(var(--i)*-.9s)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-mn{position:absolute!important;z-index:5!important;right:0!important;top:0!important;width:52px!important;height:52px!important;border:0!important;background:transparent!important;color:rgba(255,255,255,.92)!important;display:grid!important;place-items:center!important;cursor:pointer!important;padding:0!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-mn svg{width:30px!important;height:30px!important;padding:6px!important;border-radius:50%!important;background:rgba(20,30,50,.34)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-gem{position:absolute!important;z-index:3!important;left:8px!important;top:8px!important;pointer-events:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile .cb-fl{position:absolute!important;z-index:5!important;left:8px!important;top:44px!important;pointer-events:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.off{filter:saturate(.25)!important;opacity:.55!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.off::after{content:'Away'!important;position:absolute!important;z-index:4!important;left:50%!important;top:42%!important;transform:translate(-50%,-50%)!important;background:#3B2A1A!important;color:#FFF8E8!important;font-size:22px!important;padding:6px 18px!important;border-radius:16px!important;pointer-events:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.got{z-index:7!important;transform:translateY(-8px) scale(1.06)!important;border-color:#FFE7A0!important;background:linear-gradient(165deg,rgba(255,255,255,.8),rgba(255,236,170,.55) 45%,color-mix(in srgb,var(--t) 50%,#FFE08A))!important;box-shadow:inset 0 2px 0 #fff,0 0 36px rgba(255,222,130,.85),0 14px 26px rgba(8,16,30,.4)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.got .gb-au{opacity:1!important;width:128cqw!important;height:128cqw!important;margin-left:-64cqw!important;bottom:calc(40px + .69*min(76cqh,160cqw) - 64cqw)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.got .gb-pic{animation:gbHop .62s cubic-bezier(.175,.885,.32,1.275) 2!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile .cb-burst{position:absolute!important;z-index:9!important;top:-20px!important;right:-12px!important;left:auto!important;bottom:auto!important;margin:0!important;background:#F4B860!important;color:#3B2A1A!important;font-size:32px!important;font-weight:800!important;line-height:1!important;padding:9px 14px!important;border-radius:18px!important;box-shadow:0 5px 0 #C98B2B!important;text-shadow:none!important;transform:rotate(7deg)!important;animation:gbPop .4s cubic-bezier(.175,.885,.32,1.275) both!important;white-space:nowrap!important;pointer-events:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.is-picking .gb-tile{opacity:.5!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile.pick{opacity:1!important;transform:scale(1.06)!important;border-color:#FFE08A!important;box-shadow:0 0 34px rgba(255,222,130,.95)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray{display:flex!important;justify-content:center!important;gap:10px!important;flex:none!important;position:relative!important;z-index:9!important;padding-top:4px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b{height:56px!important;padding:0 22px!important;border:0!important;border-radius:19px!important;background:#FFFDF7!important;color:#3B2A1A!important;font-size:20px!important;box-shadow:0 4px 0 #D9C7A2!important;cursor:pointer!important;white-space:nowrap!important;transition:transform .12s!important;touch-action:manipulation!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b:active{transform:translateY(4px)!important;box-shadow:0 0 0 #D9C7A2!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b.on{background:#0F5257!important;color:#FFF8E8!important;box-shadow:0 4px 0 #08383b!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b.am{background:#F4B860!important;color:#3B2A1A!important;box-shadow:0 4px 0 #C98B2B!important;font-size:24px!important;min-width:86px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .cb-qundo:not(.has){color:#6F6350!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-wrap{position:relative!important;display:flex!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop{display:none!important;position:absolute!important;left:50%!important;right:auto!important;top:auto!important;bottom:calc(100% + 12px)!important;transform:translateX(-50%)!important;z-index:30!important;background:#FFFDF7!important;border:0!important;border-radius:24px!important;padding:12px!important;gap:8px!important;box-shadow:0 18px 50px rgba(8,16,30,.5)!important;min-width:0!important;width:max-content!important;max-width:94vw!important;backdrop-filter:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop.open{display:grid!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop button{height:52px!important;padding:0 18px!important;border:0!important;border-radius:16px!important;background:#F3EAD6!important;color:#3B2A1A!important;font-size:18px!important;text-align:left!important;cursor:pointer!important;white-space:nowrap!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop button.on{background:#0F5257!important;color:#FFF8E8!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop h4{grid-column:1/-1!important;margin:6px 4px 0!important;font-size:16px!important;color:#6B5537!important;font-weight:800!important;font-family:inherit!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop.row.open{display:flex!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop.row button{min-width:72px!important;text-align:center!important;font-size:22px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root #cb-dock-more.gb-pop{left:auto!important;right:0!important;transform:none!important;grid-template-columns:repeat(4,auto)!important;max-height:calc(100vh - 210px)!important;overflow:hidden auto!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.calm .gb-au,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.calm .gb-pic,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.calm .gb-pl.sh::after{animation:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.calm .gb-tile:not(.got) .gb-au{opacity:.2!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.lite .gb-au,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.lite .gb-tile:not(.got) .gb-pic,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.lite .gb-pl.sh::after{animation:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.two{flex-direction:column!important;justify-content:center!important;gap:1px!important;min-height:52px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.two b.n{max-width:100%!important;font-size:18.5px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.two .cb-pt{font-size:16px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.two svg{width:14px!important;height:14px!important}\n" +
    "@container (max-width:150px){html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl{flex-direction:column!important;justify-content:center!important;gap:1px!important;min-height:50px!important;left:6px!important;right:6px!important;bottom:6px!important;padding:4px 5px!important;border-radius:16px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl b.n{font-size:18px!important;max-width:100%!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.two b.n{font-size:15px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-xp .cb-pt{font-size:15px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-xp svg{width:13px!important;height:13px!important}}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) .cb-toast{top:14px!important;bottom:auto!important}\n" +
    "@media (min-width:960px){\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock{overflow:visible!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock #eaa-shop-dot{left:auto!important;right:-4px!important;top:-9px!important;bottom:auto!important;transform:none!important;margin:0!important;font-size:13px!important;line-height:1.3!important;padding:2px 7px!important;background:#FFF3D1!important;color:#3B2A1A!important;border:0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-top{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-sheet.eaa-sheet-full.eaa-v-board:has(#cb-root.cb-glass)::after{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-sheet.eaa-sheet-full.eaa-v-board:has(#cb-root.cb-glass) .app-layout{top:0!important;left:0!important;right:0!important;bottom:0!important;border-radius:0!important;border:0!important;overflow:hidden!important;padding:0!important;background:#173b3c!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-sheet.eaa-sheet-full.eaa-v-board:has(#cb-root.cb-glass) :is(.app-main,.main-content,.view-container,#app-view-container){position:static!important;height:100%!important;min-height:0!important;max-height:100%!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important;background:none!important;max-width:none!important;width:100%!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-sheet.eaa-sheet-full.eaa-v-board #cb-root.cb-glass{position:absolute!important;inset:0!important;width:100%!important;max-width:none!important;height:100%!important;min-height:0!important;padding:16px 28px 76px!important;overflow:hidden!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock{background:#0F4549!important;border:0!important;border-radius:21px!important;padding:5px!important;gap:4px!important;bottom:10px!important;height:auto!important;box-shadow:0 10px 26px rgba(8,20,24,.45)!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock .eaa-dk{height:46px!important;min-width:0!important;padding:0 20px!important;border-radius:16px!important;font:800 17px/1 Nunito,system-ui,sans-serif!important;color:#FFF8E8!important;background:transparent!important;border:0!important;box-shadow:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock .eaa-dk > i:first-child{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock .eaa-dk.on{background:#F4B860!important;color:#3B2A1A!important}\n" +
    "}\n" +
    "@media (min-width:960px) and (max-height:860px){\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-sheet.eaa-sheet-full.eaa-v-board #cb-root.cb-glass{padding:10px 16px 64px!important;gap:8px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-rows{gap:20px!important;padding-top:8px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-row{gap:9px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-gap{flex-basis:22px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile{flex-basis:calc((100% - 22px - var(--n)*9px)/var(--n))!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b{padding:0 17px!important;font-size:18px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock{bottom:6px!important;padding:4px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body.eaa-v-board:has(#cb-root.cb-glass) #eaa-dock .eaa-dk{height:42px!important;padding:0 16px!important;font-size:15.5px!important}\n" +
    "}\n" +
    "@media (max-width:959px){\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass{padding:10px 8px 190px!important;background-attachment:scroll!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-top{grid-template-columns:1fr auto!important;gap:8px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal{order:3!important;grid-column:1/-1!important;width:100%!important;font-size:16px!important;padding:0 14px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-goal b{font-size:16px!important;flex:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-cls button{padding:0 10px!important;min-width:48px!important;font-size:19px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-time{padding:0 14px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root.cb-glass{padding-bottom:214px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-rows{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(108px,1fr))!important;gap:12px 8px!important;padding:8px 0 0!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-row{display:contents!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-gap{display:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tile{height:206px!important;max-width:none!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray{position:fixed!important;left:8px!important;right:8px!important;bottom:86px!important;flex-wrap:wrap!important;gap:7px 6px!important;padding:8px 0!important;background:rgba(15,52,56,.88)!important;border-radius:20px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b{height:46px!important;padding:0 9px!important;font-size:14.5px!important;border-radius:15px!important}html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-tray .gb-b.am{font-size:18px!important;min-width:54px!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop{position:fixed!important;left:8px!important;right:8px!important;bottom:206px!important;transform:none!important;width:auto!important;max-height:56vh!important;overflow:auto!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root #cb-dock-more.gb-pop{left:8px!important;right:8px!important;grid-template-columns:repeat(2,1fr)!important;max-height:56vh!important}\n" +
    "html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pop button{white-space:normal!important;line-height:1.1!important;font-size:16px!important;padding:0 12px!important}\n" +
    "}\n" +
    "@media (prefers-reduced-motion:reduce){html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-au,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pic,html:not(#_b):not(#_c):not(#_d):not(#_e) body #cb-root .gb-pl.sh::after{animation:none!important}}\n" +
    "@keyframes gbTurn{to{transform:rotate(360deg)}}\n" +
    "@keyframes gbSway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}\n" +
    "@keyframes gbBreath{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}\n" +
    "@keyframes gbHop{0%,100%{transform:translateY(0)}45%{transform:translateY(-14px)}}\n" +
    "@keyframes gbPop{from{transform:scale(.2) rotate(-14deg);opacity:0}}\n" +
    "@keyframes gbShine{0%,70%{transform:translateX(-120%)}100%{transform:translateX(240%)}}\n";
  var AURA_PIC = { 'aura-blossom': 1, 'aura-cosmic': 1, 'aura-dragon': 1, 'aura-flame': 1, 'aura-ice': 1, 'aura-lightning': 1, 'aura-rainbow': 1, 'aura-royal': 1, 'aura-sparkle': 1, 'aura-star': 1, 'cs-aura-hearts': 1, 'cs-bubbles': 1, 'cs-my-lantern-aura': 1 };
  var AURA_NEAR = { 'cs-aura-fire': 'aura-flame', 'cs-snowflakes': 'aura-ice', 'cs-lantern': 'cs-my-lantern-aura', 'cs-my-aurora': 'aura-cosmic', 'cs-pumpkin-aura': 'aura-star', 'cs-ghost-aura': 'cs-bubbles' };
  var CALM_KEY = 'eaa_board_calm';
  function calmOn() { try { return localStorage.getItem(CALM_KEY) === '1'; } catch (e) { return false; } }
  function glassAura(id) {
    if (!id) return '';
    var f = AURA_PIC[id] ? id : (AURA_NEAR[id] || 'aura-sparkle');
    return '<div class="gb-au' + (/^cs-/.test(f) ? ' sway' : '') + '" style="background-image:url(assets/avatars/aura/' + f + '.webp)" aria-hidden="true"></div>';
  }
  function glassTeamColor(sq) {
    var n = String(sq.name || '').toLowerCase();
    if (/pink|phoenix|dragon|mystic|blossom/.test(n)) return '#ff5fa2';
    if (/ocean|blue|diamond|crystal|cyber|knight/.test(n)) return '#4f9dff';
    if (/gold|eagle|yellow|solar|thunder|star/.test(n)) return '#ffb320';
    if (/emerald|forest|green|titan/.test(n)) return '#2fc58a';
    return ['#ff5fa2', '#ffb320', '#2fc58a', '#4f9dff'][sq.quad % 4];
  }
  /* Two rows (three for a big class). Teams stay together; inside a team the places are A to Z, so nobody moves when points are given. */
  function glassRows(cls, list) {
    var taken = {}, all = [];
    resolvedSquads(cls, list).forEach(function (sq) {
      var col = glassTeamColor(sq);
      if (taken[col]) col = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a'].filter(function (c) { return !taken[c]; })[0] || col;
      taken[col] = 1;
      sq.members.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); }).forEach(function (s) { all.push({ s: s, t: sq.id, team: sq.name, c: col }); });
    });
    var n = all.length, rowsN = n > 22 ? 3 : n > 6 ? 2 : 1, rows = [], from = 0;
    for (var r = 0; r < rowsN; r++) {
      var end = (r === rowsN - 1) ? n : Math.min(n, from + Math.ceil((n - from) / (rowsN - r)));
      if (r < rowsN - 1) {   // move the cut a little when that keeps a team together
        for (var d = 0; d <= 1; d++) {
          if (all[end - d] && all[end - d - 1] && all[end - d].t !== all[end - d - 1].t) { end -= d; break; }
          if (all[end + d] && all[end + d - 1] && all[end + d].t !== all[end + d - 1].t) { end += d; break; }
        }
      }
      rows.push(all.slice(from, end)); from = end;
    }
    return rows;
  }
  function glassTile(o, i, two) {
    var s = o.s, id = esc(s.id), nm = esc(s.name), src = s.portraitImg || s.img;
    var pend = (s.pa && !s.isPixarPortrait && /head_demo\.webp/i.test(src)) ? ' is-pending-av' : '';
    var plate = (s.x && s.x.plate && s.x.plate.css) ? String(s.x.plate.css).replace(/(?:^|;)\s*border[^:]*:[^;]*/gi, '') : '';
    if (plate) plate = plate.split(';').filter(Boolean).map(function (d) { return /!important/.test(d) ? d : d + ' !important'; }).join(';');
    var pet = (s.pet && s.pet.own && !s.petPainted)
      ? '<img class="gb-pet" src="' + (s.pet.id ? 'assets/monsters/pets/card/' + esc(s.pet.id) + '.webp' : esc(s.pet.src)) + '" data-full="' + esc(s.pet.src) + '" alt="" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=this.dataset.full;}else{this.remove();}">' : '';
    return '<div class="gb-tile' + (absent[s.id] ? ' off' : '') + (s.isPixarPortrait ? ' is-px' : '') + '" id="cb-' + id + '" data-id="' + id + '" title="' + esc(o.team) + '" style="--t:' + o.c + ';--i:' + i + '">' +
      glassAura(s.auraId) +
      '<div class="gb-pic"><img class="cb-mon' + (s.pa ? ' pa-av' : '') + pend + '" src="' + esc(src) + '" alt="" onload="ClassBoard.fitPic(this)" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.classList.add(\'is-pending-av\');this.src=\'assets/avatars/head_demo.webp\';}"></div>' +
      pet +
      '<div class="gb-pl' + (plate ? ' sh' : '') + (two ? ' two' : '') + '"' + (plate ? ' style="' + esc(plate) + '"' : '') + '><b class="n">' + nm + '</b><span class="gb-xp">' + CB_STAR_DARK_SVG + '<span class="cb-pt" id="cb-pt-' + id + '">' + s.xp.toLocaleString('en-US') + '</span></span></div>' +
      '<span class="gb-gem">' + (seasonGemHtml(s.id).html || '') + '</span>' +
      (discOn() ? stageBadge(s.id) : '') +
      '<button type="button" class="gb-hit" aria-label="Give XP to ' + nm + '" onclick="ClassBoard.tap(\'' + id + '\')"></button>' +
      '<button type="button" class="gb-mn" aria-label="More for ' + nm + '" onclick="ClassBoard.menu(\'' + id + '\', event)">' + CB_DOTS_SVG + '</button>' +
    '</div>';
  }
  /* A slow computer keeps its auras, but they stand still: the frames are counted once, for two seconds.
     The first count can be low only because the page is still loading, so a low count is checked a second time. */
  var glassSlow = false, glassTimed = false, glassTries = 0;
  function glassSpeed() {
    if (glassTimed || calmOn() || document.hidden) return; glassTimed = true;
    setTimeout(function () {
      var n = 0, t0 = performance.now();
      (function f() {
        var el = document.getElementById('cb-root'), dt = performance.now() - t0; n++;
        if (!el || !el.classList.contains('cb-glass') || document.hidden || dt > 6000) { glassTimed = false; return; }
        if (dt < 2000) return requestAnimationFrame(f);
        if (n / dt * 1000 < 26) { if (!glassTries++) { glassTimed = false; glassSpeed(); return; } glassSlow = true; el.classList.add('lite'); }
      })();
    }, glassTries ? 8000 : 4000);
  }
  function renderGlass(cls, list, present, playEnter) {
    var classesList = (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; });
    var w = whyNow(), a = amtNow(), rows = glassRows(cls, list), idx = 0;
    var maxN = Math.max(8, rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0));
    // every plate in the class has the same shape: one line when all names fit, two lines when one does not
    var two = list.some(function (s) { return String(s.name).length * 11.5 + s.xp.toLocaleString('en-US').length * 10.5 + 28 > (maxN >= 10 ? 126 : 146); });
    var extra = WHY.filter(function (x) { return TOP4_KEYS.indexOf(x.k) < 0; }), extraOn = TOP4_KEYS.indexOf(w.k) < 0;
    var grps = (S().getGroups ? S().getGroups(cls.id) : []) || [];
    function b(click, label) { return '<button type="button" onclick="' + click + '">' + label + '</button>'; }
    var cp = ';ClassBoard.closePopups()';
    return '<div class="cb-glass' + (calmOn() ? ' calm' : '') + (glassSlow ? ' lite' : '') + '" id="cb-root">' +
      '<div class="gb-top">' +
        '<div class="gb-box gb-cls" role="group" aria-label="Choose a class">' + classesList.map(function (c) {
          return '<button type="button" class="' + (c.id === cls.id ? 'on' : '') + '" title="' + esc(c.name) + '" onclick="ClassBoard.switchClass(\'' + esc(c.id) + '\')">' + esc(shortClassLabel(c)) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="gb-box gb-goal" id="cb-goal" onclick="ClassBoard.setGoal()" title="Change the class goal"><b class="l"></b><div class="bar"><i style="width:0"></i></div><b class="r"></b></button>' +
        '<button type="button" class="gb-box gb-time" id="cb-clock" onclick="ClassBoard.play()" title="Start or pause the timer"><b>' + fmt(timer.left) + '</b></button>' +
      '</div>' +
      '<div class="gb-stages">' + (discOn() ? stageStrip() : '') + '</div>' +
      '<div class="gb-rows" style="--n:' + maxN + '">' + rows.map(function (row) {
        return '<div class="gb-row">' + row.map(function (o, i) { return (i && row[i - 1].t !== o.t ? '<span class="gb-gap"></span>' : '') + glassTile(o, idx++, two); }).join('') + '</div>'; }).join('') + '</div>' +
      '<div class="gb-tray" role="toolbar" aria-label="Give XP">' +
        TOP4_KEYS.map(function (k) { var x = WHY.filter(function (y) { return y.k === k; })[0]; return '<button type="button" class="gb-b' + (k === w.k ? ' on' : '') + '" data-why="' + k + '" onclick="ClassBoard.setWhy(\'' + k + '\')">' + esc(x.t) + '</button>'; }).join('') +
        '<div class="gb-wrap cb-more-wrap"><button type="button" class="gb-b' + (extraOn ? ' on' : '') + '" id="cb-np-skill-btn" onclick="ClassBoard.togglePop(\'cb-skill-pop\')">' + (extraOn ? esc(w.t) : 'Other') + '</button><div class="gb-pop row" id="cb-skill-pop">' +
          extra.map(function (x) { return '<button type="button" class="' + (x.k === w.k ? 'on' : '') + '" data-why="' + x.k + '" onclick="ClassBoard.setWhy(\'' + x.k + '\')' + cp + '">' + esc(x.t) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gb-wrap cb-more-wrap"><button type="button" class="gb-b am" id="gb-amt" onclick="ClassBoard.togglePop(\'gb-amt-pop\')" aria-label="How many XP">+' + a + '</button><div class="gb-pop row" id="gb-amt-pop">' +
          AMTS.map(function (n) { return '<button type="button" class="' + (n === a ? 'on' : '') + '" data-amt="' + n + '" onclick="ClassBoard.setAmt(' + n + ')' + cp + '">+' + n + '</button>'; }).join('') + b('ClassBoard.customAmt()' + cp, 'Other') + '</div></div>' +
        '<button type="button" class="gb-b" onclick="ClassBoard.pick()">Pick a pupil</button>' +
        '<button type="button" class="gb-b cb-qundo' + (awardHist.length ? ' has' : '') + '" id="cb-qundo" onclick="ClassBoard.undo()">Undo</button>' +
        '<div class="gb-wrap cb-more-wrap"><button type="button" class="gb-b" onclick="ClassBoard.togglePop(\'cb-dock-more\')">More</button><div class="gb-pop" id="cb-dock-more">' +
          '<h4>Give XP</h4>' + b('ClassBoard.awardClass()' + cp, 'Whole class (<span id="cb-qall-n">' + present + '</span>)') + b('ClassBoard.pick2()' + cp, '1 against 1') +
            grps.map(function (g, gi) { return b('ClassBoard.awardTeam(\'' + esc(g.id) + '\')' + cp, esc(g.name || ('Team ' + (gi + 1)))); }).join('') +
          '<h4>Timer</h4><button type="button" id="cb-play" onclick="ClassBoard.play()">▶ Start</button>' + b('ClassBoard.preset(60)' + cp, '1 minute') + b('ClassBoard.preset(180)' + cp, '3 minutes') + b('ClassBoard.preset(300)' + cp, '5 minutes') + b('ClassBoard.preset(600)' + cp, '10 minutes') + b('ClassBoard.reset()', 'Reset timer') + b('ClassBoard.setWhy(\'writing\');ClassBoard.setAmt(10);ClassBoard.preset(300)' + cp, 'Exit sentence, 5 min') +
          '<h4>Class</h4>' + b('openFastAttendanceModal && openFastAttendanceModal()' + cp, 'Roll call (<span id="cb-here">' + present + '</span> here)') + b('ClassBoard.openTodayMenu(event)', 'Today\'s lessons') + b('ClassBoard.groups()' + cp, 'Make groups') + b('ClassBoard.disc()', 'Stages: ' + (discOn() ? 'on' : 'off')) +
            b('try{classSoundboard.playAttentionBell()}catch(e){}', 'Bell') + b('try{classSoundboard.playApplause()}catch(e){}', 'Applause') + b('ClassBoard.resetHat()', 'Reset picks (<span id="cb-hat-info"></span>)') + b('BathroomPass && BathroomPass.open()' + cp, 'Bathroom pass') +
            b('window.WeeklyCheck && WeeklyCheck.open(\'' + esc(cls.id) + '\')' + cp, 'Weekly check') + b('ClassBoard.karaoke()', 'Karaoke stage') + b('if(window.SleepyMonster&&SleepyMonster.open)SleepyMonster.open();else if(window.openSleepyMonster)openSleepyMonster()' + cp, 'Sleepy Mio') + b('ClassBoard.wall()' + cp, 'Island Wall') +
            b('if(window.openGameMaker)openGameMaker();else location.href=\'game-maker/index.html\'', 'Game Maker') + b('window.VoiceFX && VoiceFX.toggle && VoiceFX.toggle()' + cp, 'Voice effects') + b('ClassBoard.addStudent()' + cp, 'Add a pupil') + b('switchView(\'store-teacher\')', 'Store settings') +
          '<h4>This page</h4>' + b('ClassBoard.calm()', '<span id="gb-calm">' + (calmOn() ? 'Lively cards' : 'Calm cards') + '</span>') + b('ClassBoard.setView(\'teams\')', 'Teams view') + b('ClassBoard.setView(\'scene\')', 'Scene view') + b('ClassBoard.full()' + cp, 'Full screen') +
            b('window.PlatformNav && PlatformNav.search && PlatformNav.search()' + cp, 'Search') + b('window.lockPlatformSession && lockPlatformSession()', 'Lock') + (root.PupilAvatars && root.PupilAvatars.toggle ? b('PupilAvatars.toggle()', 'Avatars on or off') : '') +
        '</div></div>' +
      '</div>' +
    '</div>';
  }

  function render(container) {
    ensureCss();
    if (!boardTodoSynced && root.PupilAvatars && root.PupilAvatars.syncPixarTodo) {
      boardTodoSynced = true;
      setTimeout(function () { try { root.PupilAvatars.syncPixarTodo(false).catch(function () {}); } catch (e) {} }, 1200);
    }
    var curCls = S().getActiveClass();
    if (Date.now() < inPlaceUntil && viewCls && curCls && viewCls.id === curCls.id && container && container.querySelector && container.querySelector('#cb-root')) {
      totals(); paintGoal(true); paintClock(); paintHat();
      return;
    }
    clearTimeout(heroAwardTimer); heroAwardTimer = null;
    var cls = S().getActiveClass(); viewCls = cls; loadAbsent(cls);
    var list = students(cls), present = list.filter(function (s) { return !absent[s.id]; }).length;
    var total = list.reduce(function (n, s) { return n + s.xp; }, 0);
    var BS = root.BoardScenes, viewMode = currentViewMode(), sceneOn = (viewMode === 'scene'), teamsOn = (viewMode === 'teams'), gridOn = (!sceneOn && !teamsOn), theme = BS ? BS.resolve(cls) : 'meadow';
    var animKey = (cls ? cls.id : '') + ':' + viewMode;
    var playEnter = (lastBoardAnimKey !== animKey);
    lastBoardAnimKey = animKey;
    // Scene view: no ranking. Every pupil keeps a fixed place (A to Z), so nobody moves up or down when points are given.
    if (sceneOn) list = list.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
    try { document.body.setAttribute('data-cb-scene', sceneOn ? theme : ''); } catch (e) { /* ignore */ }
    if (teamsOn) {
      container.innerHTML = renderCampsBoard(cls, list, present, playEnter);
      paintGoal(); paintClock(); paintHat();
      try { if (root.ClassroomStore && root.ClassroomStore.cloud) root.ClassroomStore.cloud.pull().then(function () { paintGoal(true); }); } catch (e) { /* offline */ }
      return;
    }

    if (gridOn) {
      container.innerHTML = renderGlass(cls, list, present, playEnter);
      paintGoal(); paintClock(); paintHat(); glassSpeed();
      try { if (root.ClassroomStore && root.ClassroomStore.cloud) root.ClassroomStore.cloud.pull().then(function () { paintGoal(true); }); } catch (e) { /* offline */ }
      return;
    }

    var classesList = (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; });
    var clsGroups = (S().getGroups && cls) ? (S().getGroups(cls.id) || []) : [];
    var curWhy = whyNow(), curAmt = amtNow();
    var coreWhy = WHY.filter(function (x) { return TOP4_KEYS.indexOf(x.k) >= 0 || x.k === curWhy.k; });
    var extraWhy = WHY.filter(function (x) { return TOP4_KEYS.indexOf(x.k) < 0; });

    var sceneSelectHtml = (BS && sceneOn)
      ? '<select title="Scene theme" onchange="ClassBoard.setScene(this.value)"><option value="auto"' + (BS.getPref() === 'auto' ? ' selected' : '') + '>🔄 Auto: ' + esc(BS.THEMES[BS.auto(cls)].name) + '</option>' + Object.keys(BS.THEMES).map(function (k) { return '<option value="' + k + '"' + (BS.getPref() === k ? ' selected' : '') + '>' + BS.THEMES[k].e + ' ' + esc(BS.THEMES[k].name) + '</option>'; }).join('') + '</select>'
      : '';

    var topBarHtml =
      '<header class="cb-np-top">' +
        '<div class="cb-np-top-left">' +
          '<span class="cb-np-brand cb-np-kicker">ENGLISH ADVENTURE ACADEMY · <span class="cb-np-badge">GIVE XP BOARD</span></span>' +
          (root.EAASeason ? root.EAASeason.badgeHtml() : '') +
          '<div class="cb-np-classes cb-cls-pills" role="group" aria-label="Select Class">' +
            classesList.map(function (c) {
              return '<button type="button" class="' + (c.id === cls.id ? 'on' : '') + '" title="' + esc(c.name) + '" onclick="ClassBoard.switchClass(\'' + esc(c.id) + '\')">' + esc(shortClassLabel(c)) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="cb-np-views" role="group" aria-label="Board View Mode">' +
          '<button type="button" class="' + (gridOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'grid\')">ALL STUDENTS</button>' +
          '<button type="button" class="' + (teamsOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'teams\')">TEAMS</button>' +
          '<button type="button" class="' + (sceneOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'scene\')">SCENE</button>' +
          sceneSelectHtml +
        '</div>' +
        '<div class="cb-np-stats cb-tm">' +
          '<div class="cb-more-wrap cb-timer-wrap">' +
            '<div class="cb-clock-group">' +
              '<button type="button" class="cb-np-stat cb-clock" id="cb-clock" onclick="ClassBoard.play()" title="Tap to start or pause timer">⏱ <b>' + fmt(timer.left) + '</b> <small>Timer</small></button>' +
              '<button type="button" class="cb-clock-caret" onclick="event.stopPropagation();ClassBoard.togglePop(\'cb-timer-pop\')" title="Quick timer presets" aria-label="Quick timer presets">▾</button>' +
            '</div>' +
            '<div class="cb-more-menu cb-np-timer-menu" id="cb-timer-pop">' +
              '<div class="cb-np-tools-sep"><span>⏱ Quick Timer</span></div>' +
              '<div class="cb-np-tools-row">' +
                '<button type="button" onclick="ClassBoard.preset(60);ClassBoard.closePopups()">1m</button>' +
                '<button type="button" onclick="ClassBoard.preset(180);ClassBoard.closePopups()">3m</button>' +
                '<button type="button" onclick="ClassBoard.preset(300);ClassBoard.closePopups()">5m</button>' +
                '<button type="button" onclick="ClassBoard.preset(600);ClassBoard.closePopups()">10m</button>' +
                '<button type="button" onclick="ClassBoard.reset();ClassBoard.closePopups()" title="Reset timer">↺</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="cb-np-stat" onclick="openFastAttendanceModal && openFastAttendanceModal()" title="Roll Call / Attendance">👥 <b id="cb-here">' + present + '</b><small>/' + list.length + ' Here</small></button>' +
          '<button type="button" class="cb-np-stat" onclick="ClassBoard.setGoal()" title="Class XP &amp; Weekly Goal">⭐ <b id="cb-total">' + total.toLocaleString('en-US') + '</b> <small>Class XP</small></button>' +
        '</div>' +
      '</header>';

    var teamToolsRow = clsGroups.length
      ? '<div class="cb-np-tools-sep"><span>🏆 Quick Team Awards</span></div><div class="cb-np-tools-row">' +
          clsGroups.map(function (g, gi) {
            return '<button type="button" onclick="ClassBoard.awardTeam(\'' + esc(g.id) + '\');ClassBoard.closePopups()">🏆 ' + esc(g.name || ('Team ' + (gi + 1))) + '</button>';
          }).join('') + '</div>'
      : '';

    var CORE_KEYS = ['speaking', 'listening', 'writing', 'helping'];
    var coreSkills = CORE_KEYS.map(function (k) { return WHY.filter(function (w) { return w.k === k; })[0]; }).filter(Boolean);
    var extraSkills = WHY.filter(function (w) { return CORE_KEYS.indexOf(w.k) < 0; });
    var isExtraActive = extraSkills.some(function (w) { return w.k === curWhy.k; });

    var heroHtml =
      '<section class="cb-np-hero is-select" id="cb-np-hero" aria-live="polite">' +
        '<div class="cb-np-hero-copy cb-np-hero-body">' +
          '<h2 class="cb-np-hero-title" id="cb-np-hero-title">SELECT STUDENTS TO <span class="cb-np-hl cb-np-accent">GIVE XP! ⭐</span></h2>' +
          '<div class="cb-np-hero-sub" id="cb-np-hero-sub">' + heroSelectSubText() + '</div>' +
        '</div>' +
        '<img class="cb-np-hero-art" id="cb-np-hero-art" src="assets/ui/hero-teacher-star.webp?v=20261220np3" onerror="this.style.display=\'none\'" alt="">' +
      '</section>' +
      '<div class="cb-np-toolbar" role="toolbar" aria-label="Classroom XP Controls">' +
        '<div class="cb-np-tb-left">' +
          '<div class="cb-np-skills" role="group" aria-label="Core XP Skills">' +
            coreSkills.map(function (x) {
              return '<button type="button" class="cb-np-tbtn cb-np-sk' + (x.k === curWhy.k ? ' on' : '') + '" data-why="' + x.k + '" onclick="ClassBoard.setWhy(\'' + x.k + '\')">' + esc(x.t) + '</button>';
            }).join('') +
            '<div class="cb-more-wrap cb-skill-wrap">' +
              '<button type="button" class="cb-np-tbtn cb-np-sk-more' + (isExtraActive ? ' on' : '') + '" id="cb-np-skill-btn" onclick="event.stopPropagation();ClassBoard.togglePop(\'cb-skill-pop\')" title="More XP skills">' + (isExtraActive ? (esc(curWhy.t) + ' ▾') : '+More ▾') + '</button>' +
              '<div class="cb-more-menu cb-np-skill-menu" id="cb-skill-pop">' +
                extraSkills.map(function (x) {
                  return '<button type="button" class="' + (x.k === curWhy.k ? 'on' : '') + '" data-why="' + x.k + '" onclick="ClassBoard.setWhy(\'' + x.k + '\');ClassBoard.closePopups()">' + x.e + ' ' + esc(x.t) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="cb-np-amts" role="group" aria-label="XP Amount">' +
            [5, 10].map(function (n) {
              return '<button type="button" class="cb-np-tbtn amt' + (n === curAmt ? ' on' : '') + '" data-amt="' + n + '" onclick="ClassBoard.setAmt(' + n + ')">+' + n + '</button>';
            }).join('') +
            '<button type="button" class="cb-np-tbtn amt' + (curAmt !== 5 && curAmt !== 10 ? ' on' : '') + '" data-amt="custom" title="Custom XP amount" onclick="ClassBoard.customAmt()">' + (curAmt !== 5 && curAmt !== 10 ? ('+' + curAmt) : '+?') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="cb-np-tb-mid" role="group" aria-label="Quick Classroom Tools">' +
          '<button type="button" class="cb-np-tbtn cb-np-qa" onclick="try{classSoundboard.playAttentionBell()}catch(e){}" title="Attention Bell">🔔 Bell</button>' +
          '<button type="button" class="cb-np-tbtn cb-np-qa" onclick="try{classSoundboard.playApplause()}catch(e){}" title="Class Applause">👏 Applause</button>' +
          '<button type="button" class="cb-np-tbtn cb-np-qa" onclick="ClassBoard.setWhy(\'writing\');ClassBoard.setAmt(10);ClassBoard.preset(300);" title="Set Writing +10 XP &amp; 5m Timer">✏️ 5m Exit</button>' +
          '<button type="button" class="cb-np-tbtn cb-np-qa" onclick="ClassBoard.openTodayMenu(event)" title="Today\'s Lessons">📅 Today</button>' +
          '<button type="button" class="cb-np-tbtn cb-np-qa' + (discOn() ? ' on' : '') + '" onclick="ClassBoard.disc()" title="Toggle Stage / Discipline">🚩 Stage</button>' +
          '<button type="button" class="cb-np-tbtn cb-np-qa" onclick="ClassBoard.full()" title="Toggle Full Screen">⛶ Full</button>' +
        '</div>' +
        '<div class="cb-np-tb-right">' +
          '<button type="button" class="cb-np-tbtn cb-qall" id="cb-qall" onclick="ClassBoard.awardClass()" title="Award XP to all present pupils">🌟 All (<span id="cb-qall-n">' + present + '</span>)</button>' +
          '<button type="button" class="cb-np-tbtn" onclick="ClassBoard.pick()" title="Lucky Pick (fair hat)">🎲 Pick</button>' +
          '<button type="button" class="cb-np-tbtn" onclick="ClassBoard.pick2()" title="1 vs 1 Student Challenge">⚔️ 1v1</button>' +
          '<button type="button" class="cb-np-tbtn cb-qundo' + (awardHist.length ? ' has' : '') + '" id="cb-qundo" onclick="ClassBoard.undo()" title="Undo last XP award">↶ Undo</button>' +
          '<div class="cb-more-wrap">' +
            '<button type="button" class="cb-np-tbtn cb-more-btn" onclick="event.stopPropagation();ClassBoard.togglePop(\'cb-dock-more\')" title="All classroom tools, timers, soundboard &amp; discipline">🧰 More ▾</button>' +
            '<div class="cb-more-menu cb-np-tools-menu" id="cb-dock-more">' +
              '<div class="cb-np-tools-sep"><span>⏱ Timer</span><span class="cb-hat" id="cb-hat-info">0 of ' + present + ' picked</span></div>' +
              '<div class="cb-np-tools-row">' +
                '<button type="button" id="cb-play" onclick="ClassBoard.play()">▶ Start</button>' +
                '<button type="button" onclick="ClassBoard.preset(60)">1m</button>' +
                '<button type="button" onclick="ClassBoard.preset(180)">3m</button>' +
                '<button type="button" onclick="ClassBoard.preset(300)">5m</button>' +
                '<button type="button" onclick="ClassBoard.preset(600)">10m</button>' +
                '<button type="button" onclick="ClassBoard.reset()">↺</button>' +
              '</div>' +
              teamToolsRow +
              '<div class="cb-np-tools-sep"><span>🏫 Classroom Tools</span></div>' +
              '<button type="button" onclick="ClassBoard.setWhy(\'writing\');ClassBoard.setAmt(10);ClassBoard.preset(300);var m=document.getElementById(\'cb-dock-more\');if(m)m.classList.remove(\'open\')">✏️ 5m Exit Sentence</button>' +
              '<button type="button" onclick="openFastAttendanceModal && openFastAttendanceModal()">✓ Roll Call</button>' +
              '<button type="button" onclick="ClassBoard.openTodayMenu(event)">📅 Today\'s Lessons</button>' +
              '<button type="button" onclick="ClassBoard.groups()">👥 Groups</button>' +
              '<button type="button" onclick="try{classSoundboard.playAttentionBell()}catch(e){}">🔔 Attention Bell</button>' +
              '<button type="button" onclick="try{classSoundboard.playApplause()}catch(e){}">👏 Class Applause</button>' +
              '<button type="button" onclick="ClassBoard.disc()">🚩 Discipline: ' + (discOn() ? 'On' : 'Off') + '</button>' +
              '<button type="button" onclick="ClassBoard.resetHat()">↺ Reset Pick Hat</button>' +
              '<button type="button" onclick="ClassBoard.karaoke()">🎤 Karaoke Stage</button>' +
              '<button type="button" onclick="if(window.SleepyMonster&&SleepyMonster.open)SleepyMonster.open();else if(window.openSleepyMonster)openSleepyMonster();">😴 Sleepy Mio</button>' +
              '<button type="button" onclick="BathroomPass && BathroomPass.open()">🚻 Bathroom Pass</button>' +
              '<button type="button" onclick="window.WeeklyCheck && WeeklyCheck.open(\'' + esc(cls.id) + '\')">📝 Weekly Check</button>' +
              '<button type="button" onclick="ClassBoard.wall()">🌟 Island Wall</button>' +
              '<button type="button" onclick="if(window.openGameMaker)openGameMaker();else location.href=\'game-maker/index.html\';">🎮 Game Maker</button>' +
              '<button type="button" onclick="switchView(\'store-pupil\')">🛍️ Adventure Shop</button>' +
              '<button type="button" onclick="VoiceFX && VoiceFX.toggle && VoiceFX.toggle()">🎙️ Voice FX</button>' +
              '<button type="button" onclick="ClassBoard.addStudent()">➕ Add Pupil</button>' +
              '<button type="button" onclick="switchView(\'store-teacher\')">🪙 Store Settings</button>' +
              (root.PupilAvatars && root.PupilAvatars.toggle ? '<button type="button" onclick="PupilAvatars.toggle()">👤 Toggle Avatars</button>' : '') +
              '<button type="button" onclick="ClassBoard.full()">⛶ Full Screen</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var cardsHtml = list.map(function (s, idx) {
      var stStyle = ' style="--i:' + Math.min(idx, 12) + '"';
      var seasonCardCls = root.EAASeason ? (' ' + root.EAASeason.cardClass(s.id)) : '';
      var gem = seasonGemHtml(s.id);
      var rawPlateCss = (s.x && s.x.plate && s.x.plate.css) ? String(s.x.plate.css) : '';
      // Keep only background declarations for full-bleed card backdrop so the gleaming gold outer frame stays pristine
      var bgOnlyCss = rawPlateCss.replace(/(?:^|;)\s*(?:border[^:]*|color)\s*:[^;]*/gi, '').trim();
      var cardBgStyle = ' style="--i:' + Math.min(idx, 12) + (bgOnlyCss ? ';' + esc(bgOnlyCss) : '') + '"';
      var emblemBadge = (s.pet && !s.pet.own)
        ? '<button type="button" class="cb-np-emblem" title="' + esc(s.pet.name) + ' · tap to customize" onclick="event.stopPropagation();ClassBoard.act(\'avatar\',\'' + esc(s.id) + '\')"><img src="' + esc(s.pet.src) + '" alt="" onerror="this.parentNode.style.display=\'none\'"></button>'
        : '';
      if (sceneOn) {
        var sceneImgSrc = s.portraitImg || s.img;
        return '<div class="cb-st cb-np-card cb-np-tc cb-scene-card ' + (absent[s.id] ? 'off' : '') + seasonCardCls + '" id="cb-' + esc(s.id) + '" data-id="' + esc(s.id) + '"' + stStyle + '>' +
          '<div class="cb-np-stage" aria-hidden="false" style="cursor:pointer" title="Tap to award +' + curAmt + ' XP to ' + esc(s.name) + '" onclick="ClassBoard.award(\'' + esc(s.id) + '\')">' +
            duoHtml(s, '<img class="cb-mon' + (s.pa ? ' pa-av' : '') + (s.isPixarPortrait ? ' is-pixar-portrait' : '') + (s.petPainted ? ' is-pet-painted' : '') + '" src="' + esc(sceneImgSrc) + '" alt="" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'assets/avatars/head_demo.webp\';}">') +
          '</div>' +
          '<div class="cb-np-fade" aria-hidden="true"></div>' +
          '<span class="cb-pt cb-np-pt" id="cb-pt-' + esc(s.id) + '">' + CB_STAR_DARK_SVG + '<span>' + s.xp.toLocaleString('en-US') + ' XP</span></span>' +
          '<button type="button" class="cb-att" title="Tap to mark here or away" onclick="event.stopPropagation();ClassBoard.toggleAbsent(\'' + esc(s.id) + '\')">' + (absent[s.id] ? 'Away' : CB_CHECK_SVG) + '</button>' +
          '<button type="button" class="cb-mn" title="More for this pupil" onclick="ClassBoard.menu(\'' + esc(s.id) + '\', event)">' + CB_DOTS_SVG + '</button>' +
          (discOn() ? stageBadge(s.id) : '') +
          '<div class="cb-np-footer">' +
            '<b class="n">' + esc(s.name) + (absent[s.id] ? ' · away' : '') + '</b>' +
            rankChipHtml(s) +
            '<div class="cb-add"><button type="button" onclick="ClassBoard.award(\'' + esc(s.id) + '\')" class="cb-addb">' + addLabel() + '</button>' + minusBtnHtml(s) + '</div>' +
            (discOn() ? '<div class="cb-dis"><button type="button" class="fl" onclick="ClassBoard.flag(\'' + esc(s.id) + '\', event)" title="Move this pupil up one stage (1 to 6)">🪜 Stage' + (flagOf(s.id) ? ' ' + flagOf(s.id) : '') + '</button></div>' : '') +
          '</div>' +
        '</div>';
      }
      var auraCls = s.auraKind ? (' has-aura aura-k-' + esc(s.auraKind)) : '';
      var cardImgSrc = s.portraitImg || s.img;
      var pendingGridAv = (s.pa && !s.isPixarPortrait && /head_demo\.webp/i.test(cardImgSrc)) ? ' is-pending-av' : '';
      var pixarCls = (s.isPixarPortrait ? ' is-pixar-portrait' : '') + (s.petPainted ? ' is-pet-painted' : '');
      return '<div class="cb-st cb-np-card cb-np-tc pa-shape-half' + (absent[s.id] ? ' off' : '') + (bgOnlyCss ? ' has-banner' : '') + auraCls + seasonCardCls + '" id="cb-' + esc(s.id) + '" data-id="' + esc(s.id) + '"' + cardBgStyle + '>' +
        auraBackHtml(s.auraKind) +
        '<div class="cb-np-stage" aria-hidden="false" style="cursor:pointer" title="Tap to award +' + curAmt + ' XP to ' + esc(s.name) + '" onclick="ClassBoard.award(\'' + esc(s.id) + '\')">' +
          duoHtml(s, '<img class="cb-mon' + (s.pa ? ' pa-av' : '') + pixarCls + pendingGridAv + '" src="' + esc(cardImgSrc) + '" alt="" onload="this.classList.toggle(\'is-pending-av\',/head_demo\\.webp/i.test(this.src))" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.classList.add(\'is-pending-av\');this.src=\'assets/avatars/head_demo.webp\';}">') +
        '</div>' +
        auraFrontHtml(s.auraKind) +
        '<div class="cb-np-fade" aria-hidden="true"></div>' +
        '<span class="cb-pt cb-np-pt" id="cb-pt-' + esc(s.id) + '">' + CB_STAR_DARK_SVG + '<span>' + s.xp.toLocaleString('en-US') + ' XP</span></span>' +
        '<button type="button" class="cb-att" title="Tap to mark here or away" onclick="event.stopPropagation();ClassBoard.toggleAbsent(\'' + esc(s.id) + '\')">' + (absent[s.id] ? 'Away' : CB_CHECK_SVG) + '</button>' +
        '<button type="button" class="cb-mn" title="More for this pupil" onclick="ClassBoard.menu(\'' + esc(s.id) + '\', event)">' + CB_DOTS_SVG + '</button>' +
        (discOn() ? stageBadge(s.id) : '') +
        '<div class="cb-np-badges">' +
          (gem.html || '<span></span>') +
          (s.hasStudioOrder ? '<span class="cb-studio-pill" title="Avatar Studio order in progress">Studio</span>' : '') +
          emblemBadge +
        '</div>' +
        '<div class="cb-np-footer">' +
          '<b class="n">' + esc(s.name) + (absent[s.id] ? ' · away' : '') + '</b>' +
          rankChipHtml(s) +
          '<div class="cb-add"><button type="button" onclick="ClassBoard.award(\'' + esc(s.id) + '\')" class="cb-addb">' + addLabel() + '</button>' + minusBtnHtml(s) + '</div>' +
          (discOn() ? '<div class="cb-dis"><button type="button" class="fl" onclick="ClassBoard.flag(\'' + esc(s.id) + '\', event)" title="Move this pupil up one stage (1 to 6)">🪜 Stage' + (flagOf(s.id) ? ' ' + flagOf(s.id) : '') + '</button></div>' : '') +
        '</div>' +
      '</div>';
    }).join('');

    container.innerHTML =
      '<div class="cb cb-np' + (playEnter ? ' cb-enter' : '') + (sceneOn ? ' scene-on scene-' + theme : ' is-grid') + '" id="cb-root">' +
        topBarHtml +
        heroHtml +
        '<button type="button" class="cb-goal cb-np-goal" id="cb-goal" onclick="ClassBoard.setGoal()" title="Click to change the class goal"><b class="l"></b><div class="bar"><i style="width:0"></i></div><b class="r"></b></button>' +
        (discOn() ? stageStrip() : '') +
        '<div class="cb-mg' + (sceneOn ? ' scene' : ' cb-np-grid') + '">' + cardsHtml + '</div>' +
      '</div>';

    paintGoal(); paintClock(); paintHat();
    // pull the newest goal from the cloud, then redraw the bar visually only (never re-trigger bonus payment on background pull)
    try { if (root.ClassroomStore && root.ClassroomStore.cloud) root.ClassroomStore.cloud.pull().then(function () { paintGoal(true); }); } catch (e) { /* offline */ }
  }

  function paintTeamScores(currentList) {
    var st = S();
    if (!st || !viewCls) return;
    var list = currentList || students(viewCls);
    var byId = {};
    list.forEach(function (s) { byId[s.id] = s; });
    var campEls = document.querySelectorAll('.cb-camp-bento[data-squad-id]');
    if (campEls && campEls.length) {
      [].forEach.call(campEls, function (sec) {
        var sid = sec.getAttribute('data-squad-id');
        var totEl = document.getElementById('cb-team-pt-' + sid);
        if (!totEl) return;
        var sum = 0;
        [].forEach.call(sec.querySelectorAll('.cb-st[data-id]'), function (c) {
          var p = byId[c.getAttribute('data-id')];
          if (p) sum += (Number(p.xp) || 0);
        });
        totEl.textContent = sum.toLocaleString('en-US');
      });
      return;
    }
    if (!st.getGroups) return;
    var groups = st.getGroups(viewCls.id) || [];
    groups.forEach(function (g) {
      var totEl = document.getElementById('cb-team-pt-' + g.id);
      if (totEl && st.getGroupTotalXP) {
        totEl.textContent = st.getGroupTotalXP(g.id).toLocaleString('en-US');
      }
      var monEl = document.getElementById('cb-team-month-pt-' + g.id);
      if (monEl && st.getGroupMonthlyXP) {
        monEl.textContent = st.getGroupMonthlyXP(g.id).toLocaleString('en-US');
      }
    });
  }

  function totals() {
    var list = students(viewCls), t = list.reduce(function (n, s) { return n + s.xp; }, 0);
    var el = document.getElementById('cb-total'); if (el) el.textContent = t.toLocaleString('en-US');
    paintTeamScores(list);
    if (root.PupilRanks && root.PupilRanks.refreshBoard) { try { root.PupilRanks.refreshBoard(); } catch (e) {} }
    return list;
  }
  /** Play the victory sound this pupil bought (if any). Returns true when one played. */
  function pupilSound(id) {
    try {
      var e = root.ClassroomStore && root.ClassroomStore.cosmetics ? root.ClassroomStore.cosmetics.equipped(id) : {};
      if (e.sound && root.ClassroomCosmetics) return !!root.ClassroomCosmetics.playSound(e.sound.id);
    } catch (x) { /* optional */ }
    return false;
  }
  var glassParty = {};
  var lastTap = { id: '', at: 0 };
  function glassCard(id) { var c = document.getElementById('cb-' + id); return c && c.classList.contains('gb-tile') ? c : null; }
  var api = {
    /** Glass board: one tap on a card gives the XP. A second touch of the same hand (palm brush) does not count twice. */
    tap: function (id) {
      if (absent[id]) { api.toggleAbsent(id); return; }
      var now = Date.now(); if (lastTap.id === id && now - lastTap.at < 280) return;
      lastTap = { id: id, at: now };
      if (root.Birthday && root.Birthday.isBirthday && root.Birthday.isBirthday(id) && root.Birthday.celebrate && !glassParty[id]) { glassParty[id] = 1; root.Birthday.celebrate(id); return; }
      api.award(id);
    },
    /** The pictures have three shapes (waist picture, square with a pet, whole body): each one sits differently on the card. */
    fitPic: function (im) {
      im.classList.toggle('is-pending-av', /head_demo\.webp/i.test(im.src));
      var box = im.closest('.gb-pic'); if (!box || !im.naturalWidth) return;
      var k = im.naturalWidth / im.naturalHeight;
      box.classList.toggle('sq', k > 0.9); box.classList.toggle('full', k < 0.6);
    },
    calm: function () {
      var on = !calmOn(), el = document.getElementById('cb-root'), t = document.getElementById('gb-calm');
      try { localStorage.setItem(CALM_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
      if (el) el.classList.toggle('calm', on); if (t) t.textContent = on ? 'Lively cards' : 'Calm cards';
    },
    /** The class goal exactly as this board shows it (the island home reads it from here, so both always match). */
    goalInfo: function (classId) {
      var st = S(), cls = null;
      try { cls = classId && st.getClass ? st.getClass(classId) : null; } catch (e) { cls = null; }
      cls = cls || viewCls || (st && st.getActiveClass && st.getActiveClass());
      if (!cls) return null;
      var g = loadGoal(cls);
      return { classId: cls.id, name: cls.name || cls.id, label: g.label || 'Class goal', icon: goalIcon(g), got: goalProgress(cls, g), target: Math.max(1, Number(g.target) || 600), daily: isDaily(g) };
    },
    /** Open the Karaoke Stage with this class: the same names and monsters as the board, away pupils already marked. */
    karaoke: function () {
      var cls = viewCls || S().getActiveClass(); if (!cls) return;
      var list = students(cls).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
      var data = { cls: cls.id, label: cls.name, grade: cls.grade || '', kids: list.map(function (s) { return { id: s.id, name: s.name, img: s.img }; }), away: absent, at: Date.now() };
      try { sessionStorage.setItem('eaa_karaoke_roster', JSON.stringify(data)); }
      catch (e) { data.kids.forEach(function (k) { k.img = ''; }); try { sessionStorage.setItem('eaa_karaoke_roster', JSON.stringify(data)); } catch (e2) { /* the page reads the class list itself */ } }
      location.href = 'karaoke-stage/index.html?cls=' + encodeURIComponent(cls.id);
    },
    setView: function (v) {
      inPlaceUntil = 0;
      try { localStorage.setItem(VIEW_MODE_KEY, v); } catch (e) {}
      if (root.BoardScenes) root.BoardScenes.setViewMode(v);
      if (root.renderCurrentView) root.renderCurrentView();
    },
    toggleLessonMode: function () { inPlaceUntil = 0; setLessonMode(!lessonModeOn()); closeMenus(); if (root.renderCurrentView) root.renderCurrentView(); },
    setScene: function (v) { inPlaceUntil = 0; if (root.BoardScenes) root.BoardScenes.setPref(v); if (root.renderCurrentView) root.renderCurrentView(); },
    switchClass: function (id) { inPlaceUntil = 0; S().setActiveClass(id); stopTimer(); timer.left = timer.total; if (root.renderCurrentView) root.renderCurrentView(); },
    menu: function (id, ev) {
      if (ev) ev.stopPropagation();
      var old = document.getElementById('cb-pop'), same = old && old.dataset.id === id; closeMenus(); if (same) return;
      var st = S().getStudent ? S().getStudent(id) : null, name = st ? (window.EAAPupilName ? window.EAAPupilName(st) : (st.firstName || st.name || '')) : '';
      var lookItems = (root.EAA_HIDE_MONSTERS !== false)
        ? [['avatar', '👕 Avatar & Shop']]
        : [['avatar', '👗 Dress avatar'], ['monster', '🐾 Customize monster']];
      var items = [['profile', '👤 Profile'], ['history', '📜 XP history'], ['fix', '✏️ Correct XP'], ['skills', '🎯 Give XP for a skill']].concat(lookItems, [['edit', '⚙️ Edit student'], ['birthday', '🎂 Birthday today']]);
      if (glassCard(id)) items = [['minus', '➖ Take 10 XP'], ['away', absent[id] ? '✓ Here today' : '🚪 Away today']].concat(discOn() ? [['stage', '🪜 Stage']] : [], items);
      var p = document.createElement('div'); p.id = 'cb-pop'; p.dataset.id = id;
      p.innerHTML = '<b>' + esc(name) + '</b>' + items.map(function (it) { return '<button data-a="' + it[0] + '">' + it[1] + '</button>'; }).join('');
      p.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) api.act(b.dataset.a, id); });
      document.body.appendChild(p);
      var r = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : { left: innerWidth / 2, bottom: innerHeight / 2, top: innerHeight / 2 };
      var w = p.offsetWidth, hgt = p.offsetHeight, x = Math.min(Math.max(8, r.left - w + 40), innerWidth - w - 8), y = r.bottom + 6;
      if (y + hgt > innerHeight - 8) y = Math.max(8, r.top - hgt - 6);
      p.style.left = x + 'px'; p.style.top = y + 'px';
    },
    act: function (what, id) {
      closeMenus();
      try {
        if (what === 'minus') { var mc = glassCard(id), mb = mc && mc.querySelector('.cb-burst'); if (mc) mc.classList.remove('got'); if (mb) mb.remove(); api.minus(id); }
        else if (what === 'away') api.toggleAbsent(id);
        else if (what === 'stage') api.flag(id, { target: document.getElementById('cb-' + id) });
        else if (what === 'profile' && root.openStudentDetail) root.openStudentDetail(id, 'overview');
        else if (what === 'history' && root.openStudentXPHistoryModal) root.openStudentXPHistoryModal(id);
        else if (what === 'fix' && root.openDirectXPEdit) root.openDirectXPEdit(id);
        else if (what === 'skills' && root.openGiveXPSkillsModal) root.openGiveXPSkillsModal('student', id);
        else if (what === 'avatar' && root.PupilAvatars) root.PupilAvatars.open({ tab: 'wardrobe', pick: id });
        else if (what === 'monster' && root.openMonsterCreator) root.openMonsterCreator(id);
        else if (what === 'edit' && root.openStudentModal) root.openStudentModal(id);
        else if (what === 'birthday' && root.Birthday) { root.Birthday.setToday(id); root.Birthday.celebrate(id); }
      } catch (e) { if (root.showNotification) root.showNotification('Could not open that. Try the Command Center.', 'error'); }
    },
    addStudent: function () { if (root.openStudentModal) root.openStudentModal(); },
    groups: function (chosenN) {
      var list = S().getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; });
      if (!list.length) return;
      var colors = ['#f97316', '#8b5cf6', '#06b6d4', '#22c55e', '#f43f5e', '#eab308', '#ec4899', '#14b8a6'], icons = ['🦊', '🦉', '🐻', '🐇', '🐸', '🐧', '🦁', '🐼'];
      var n = chosenN ? Math.min(Math.max(2, parseInt(chosenN, 10) || 2), Math.max(2, list.length)) : null;
      function make(cnt) {
        var a = list.slice(), g = [], i, j, t;
        for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
        for (i = 0; i < cnt; i++) g.push([]);
        a.forEach(function (s, k) { g[k % cnt].push((window.EAAPupilName ? window.EAAPupilName(s) : (s.firstName || s.name))); });
        return g;
      }
      function show(cnt) {
        n = cnt;
        var old = document.querySelector('.cb-grp'); if (old) old.remove();
        var w = document.createElement('div'); w.className = 'cb-grp';
        var numBtns = '<div class="cb-gnums">' + [2, 3, 4, 5, 6].map(function (num) {
          return '<button type="button" class="cb-gnum' + (n === num ? ' on' : '') + '" data-gn="' + num + '">' + num + '</button>';
        }).join('') + '</div>';
        if (!n) {
          w.innerHTML = '<div><h2>👥 How many groups?</h2><p style="margin:0 0 8px;opacity:.85">' + list.length + ' pupils here today — tap a number:</p>' + numBtns + '<div class="row"><button class="g2" id="cb-gc">Cancel</button></div></div>';
        } else {
          var g = make(Math.min(n, list.length));
          w.innerHTML = '<div><h2>👥 ' + n + ' groups · ' + list.length + ' pupils here</h2>' + numBtns + '<div class="cb-gg">' + g.map(function (m, k) { return '<div class="g" style="--c:' + colors[k % colors.length] + '"><b>' + icons[k % icons.length] + ' Group ' + (k + 1) + '</b>' + m.map(esc).join('<br>') + '</div>'; }).join('') + '</div><div class="row"><button class="g2" id="cb-gr">🔀 Shuffle again</button><button id="cb-gc">Done</button></div></div>';
        }
        document.body.appendChild(w);
        [].forEach.call(w.querySelectorAll('.cb-gnum'), function (b) {
          b.onclick = function () { show(parseInt(b.getAttribute('data-gn'), 10)); };
        });
        var gr = w.querySelector('#cb-gr'); if (gr) gr.onclick = function () { show(n); };
        w.querySelector('#cb-gc').onclick = function () { w.remove(); };
        w.addEventListener('mousedown', function (e) { if (e.target === w) w.remove(); });
        if (n) { try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ } }
      }
      show(n);
    },
    disc: function () { disc = !discOn(); try { sessionStorage.setItem('cb_disc', disc ? '1' : '0'); } catch (e) { /* ignore */ } if (root.renderCurrentView) root.renderCurrentView(); },
    /* 23 Dec 2026, teacher's request: take 10 XP from one pupil. Quiet (no sound, no red effect), never below 0, and Undo brings it back.
       Coins already earned are not touched (the shop keeps the highest XP). */
    minus: function (id) {
      var st = S(); if (!st || !st.giveXP || !id) return;
      var me = totals().filter(function (s) { return s.id === id; })[0]; if (!me) return;
      var have = Math.max(0, Number((st.getStudent && st.getStudent(id) || {}).xp) || 0), n = Math.min(10, have);
      if (!n) { showBoardToast(me.name + ' has 0 XP. Nothing was taken.'); return; }
      inPlaceUntil = Date.now() + 450;
      var res = st.giveXP(id, -n, 'Class rule reminder', 'Teacher', { category: 'needs_work', icon: '\ud83d\udcad' });
      var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(id);
      if (tx) { awardHist.push({ txIds: [tx], ids: [id], label: me.name, n: -n }); paintUndoBtn(); }
      var now = totals().filter(function (s) { return s.id === id; })[0];
      if (now) updatePtBadge(id, now.xp, false);
      paintGoal();
      showBoardToast('\u2212' + n + ' XP \u00b7 ' + me.name, '\u21b6 Undo', function () { api.undo(); });
    },
    openTodayMenu: function (ev) {
      if (ev) ev.stopPropagation();
      var old = document.getElementById('cb-today-pop');
      if (old) { old.remove(); return; }
      closeMenus();
      var cls = viewCls || (S().getActiveClass && S().getActiveClass());
      if (!cls) return;
      var p = document.createElement('div');
      p.id = 'cb-today-pop';
      p.className = 'cb-today-pop';
      p.innerHTML = '<div class="cb-today-pop-hd"><span>📅 Today · ' + esc(cls.name) + '</span><button type="button" aria-label="Close" onclick="var el=document.getElementById(\'cb-today-pop\');if(el)el.remove()">✕</button></div>' +
        '<div class="cb-today">' + todayChips(cls) + '</div>';
      document.body.appendChild(p);
      var btn = document.getElementById('cb-cap-today') || (ev && ev.currentTarget);
      var r = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : { left: 16, bottom: 64 };
      var x = Math.min(Math.max(8, r.left), Math.max(8, innerWidth - p.offsetWidth - 8));
      var y = Math.min(r.bottom + 8, Math.max(8, innerHeight - p.offsetHeight - 16));
      p.style.left = x + 'px';
      p.style.top = y + 'px';
    },
    flag: function (id, ev) {
      var CC = root.CommandCenter; if (!CC || !CC.ladderPut || !discOn()) return;
      var old = document.querySelector('.cb-flagm'); if (old) old.remove();
      var m = document.createElement('div'); m.className = 'cb-flagm';
      var pupil = S().getStudent && S().getStudent(id);
      var top = flagOf(id), L = stages(), nx = L[top];
      m.innerHTML = '<b>🪜 ' + esc(pupil && (window.EAAPupilName ? window.EAAPupilName(pupil) : (pupil.firstName || pupil.name)) || '') + ': ' + (top ? 'stage ' + top + ' of 6 today' : 'no stage today') + '</b>' +
        (nx ? '<button data-s="' + nx.s + '" style="background:' + nx.c + ';color:' + nx.ink + ';font-size:1rem">➜ Next: ' + nx.s + ' · ' + nx.icon + ' ' + esc(nx.short) + '</button>' : '') +
        L.map(function (x) { return '<button data-s="' + x.s + '"' + (top >= x.s ? ' style="opacity:.5"' : '') + '><span style="display:inline-block;width:20px;height:20px;border-radius:50%;background:' + x.c + ';color:' + x.ink + ';text-align:center;line-height:20px;margin-right:6px;font-size:.8rem">' + x.s + '</span>' + x.icon + ' ' + esc(x.t) + (top >= x.s ? ' ✓' : '') + '</button>'; }).join('') +
        '<button data-u="1">↩ Undo the last stage today</button><button data-x="1">Close</button>';
      var r = ev && ev.target && ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : { left: 200, top: 200 };
      m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 370)) + 'px'; m.style.top = Math.max(8, Math.min(r.top - 330, window.innerHeight - 500)) + 'px';
      m.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.s) CC.ladderPut(id, Number(b.dataset.s)); else if (b.dataset.u) CC.ladderUndo(id);
        m.remove(); if (!b.dataset.x && root.renderCurrentView) root.renderCurrentView();
      });
      document.body.appendChild(m);
      setTimeout(function () { document.addEventListener('mousedown', function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', h); } }); }, 50);
    },
    
    resetMonthRace: function () {
      var st = S();
      if (!st || !st.resetMonthlyTeamRace) return;
      inlineConfirm('Start New Monthly Team Race?', 'Every team\'s THIS MONTH counter will reset to 0 (Total XP stays safe).', 'Reset Month Race', function () {
        st.resetMonthlyTeamRace();
        paintTeamScores();
        if (root.renderCurrentView) root.renderCurrentView();
        try { if (root.classSoundboard && root.classSoundboard.playQuietChime) root.classSoundboard.playQuietChime(); } catch (e) {}
      });
    },
    awardTeam: function (groupId, n) {
      var st = S(); if (!st || !st.giveXP) return;
      var grp = st.getGroup ? st.getGroup(groupId) : null;
      var domCamp = document.querySelector('.cb-camp-bento[data-squad-id="' + groupId + '"]');
      var memberIds = [];
      if (domCamp) {
        [].forEach.call(domCamp.querySelectorAll('.cb-st[data-id]'), function (c) { memberIds.push(c.getAttribute('data-id')); });
      } else if (grp && grp.studentIds) {
        memberIds = grp.studentIds.slice();
      }
      if (!memberIds.length) return;
      var squadName = (domCamp && domCamp.getAttribute('data-squad-name')) || (grp && grp.name) || 'Squad';
      n = Number(n) || amtNow();
      var w = whyNow();
      var targets = memberIds.filter(function (id) { return !absent[id]; });
      if (!targets.length) targets = memberIds.slice();
      var txIds = [];
      inPlaceUntil = Date.now() + 450;
      targets.forEach(function (id) {
        var res = st.giveXP(id, n, 'Team ' + squadName + ': ' + w.t, 'Teacher', { category: 'team', icon: '🏆' });
        var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(id);
        if (tx) txIds.push(tx);
      });
      var list = totals(), byId = {};
      list.forEach(function (s) { byId[s.id] = s; });
      var isCamps = !!(document.getElementById('cb-root') && document.getElementById('cb-root').classList.contains('is-camps'));
      targets.forEach(function (id) {
        var me = byId[id];
        var card = document.getElementById('cb-' + id);
        if (card) {
          if (me) updatePtBadge(id, me.xp, true);
          var b = document.createElement('div');
          if (isCamps) {
            b.className = 'cb-hero-burst';
            b.innerHTML = '<b>+' + n + ' ⭐</b><span>' + esc(w.t) + '!</span>';
          } else {
            b.className = 'cb-burst';
            b.textContent = '+' + n + ' ⭐';
          }
          card.appendChild(b); setTimeout(function () { b.remove(); }, 1500);
          var img = card.querySelector('.cb-mon'); if (img) { img.classList.remove('cb-bounce'); void img.offsetWidth; img.classList.add('cb-bounce'); }
          if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on()) { try { root.PupilAvatars.triggerEmotion(id, 'laugh', 2400); } catch (e) {} }
        }
      });
      awardHist.push({ txIds: txIds, ids: targets.slice(), label: 'team ' + squadName, n: n });
      paintUndoBtn();
      flashHeroAward('<b>' + esc(squadName) + '</b>', n, w.t);
      try {
        if (root.classSoundboard && root.classSoundboard.playFanfare) root.classSoundboard.playFanfare();
        else if (root.classSoundboard && root.classSoundboard.playCoinReward) root.classSoundboard.playCoinReward();
      } catch (e) {}
      showBoardToast('🏆 +' + n + ' XP to ' + squadName + ' (' + w.t + ')', '↶ Undo', function () { api.undo(); });
      paintGoal();
      paintClock();
    },
    awardClass: function () {
      var st = S(); if (!st || !st.giveXP || !viewCls) return;
      var presentList = st.getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; });
      if (!presentList.length) return;
      var n = amtNow(), w = whyNow();
      inlineConfirm('Award Whole Class?', 'Give +' + n + ' XP (' + w.t + ') to all ' + presentList.length + ' pupils here today?', 'Give +' + n + ' XP', function () {
        var txIds = [], ids = [];
        inPlaceUntil = Date.now() + 450;
        presentList.forEach(function (p) {
          var res = st.giveXP(p.id, n, w.t + ' (whole class)', 'Teacher', { category: 'positive', icon: w.e });
          var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(p.id);
          if (tx) txIds.push(tx);
          ids.push(p.id);
          var card = document.getElementById('cb-' + p.id);
          if (card) {
            var b = document.createElement('div'); b.className = 'cb-burst'; b.textContent = '+' + n + ' ' + w.e; card.appendChild(b); setTimeout(function () { b.remove(); }, 1000);
            var img = card.querySelector('.cb-mon'); if (img) { img.classList.remove('cb-bounce'); void img.offsetWidth; img.classList.add('cb-bounce'); }
          }
        });
        awardHist.push({ txIds: txIds, ids: ids, label: 'whole class (' + ids.length + ')', n: n });
        paintUndoBtn();
        try {
          if (root.classSoundboard && root.classSoundboard.playFanfare) root.classSoundboard.playFanfare();
          else if (root.classSoundboard && root.classSoundboard.playCoinReward) root.classSoundboard.playCoinReward();
        } catch (e) {}
        var list = totals();
        list.forEach(function (s) {
          updatePtBadge(s.id, s.xp, !absent[s.id]);
        });
        flashHeroAward('<b>Whole Class (' + ids.length + ' explorers)</b>', n, w.t);
        paintGoal();
        showBoardToast('🌟 +' + n + ' XP to whole class · ' + w.t, '↶ Undo', function () { api.undo(); });
      });
    },
    undo: function () {
      var st = S();
      var last = awardHist.pop();
      paintUndoBtn();
      if (!st || !last || !last.txIds.length) {
        showBoardToast('Nothing to undo yet.');
        return;
      }
      inPlaceUntil = Date.now() + 450;
      last.txIds.forEach(function (txId) {
        try { if (st.voidXPTransaction) st.voidXPTransaction(txId, 'Undone on Class Board'); } catch (e) {}
      });
      var list = totals();
      list.forEach(function (s) {
        updatePtBadge(s.id, s.xp, false);
      });
      paintGoal();
      showBoardToast('↩️ Undone: ' + (last.n < 0 ? '\u2212' + (-last.n) : '+' + last.n) + ' XP (' + last.label + ')');
    },
    setWhy: function (k) {
      try { localStorage.setItem('cb_why', k); } catch (e) { /* ignore */ }
      [].forEach.call(document.querySelectorAll('[data-why]'), function (b) { b.classList.toggle('on', b.getAttribute('data-why') === k); });
      [].forEach.call(document.querySelectorAll('.cb-addb'), function (b) { b.innerHTML = addLabel(); });
      var skBtn = document.getElementById('cb-np-skill-btn');
      if (skBtn) {
        var nw = whyNow();
        var isCore = ['speaking', 'listening', 'writing', 'helping'].indexOf(nw.k) >= 0;
        skBtn.classList.toggle('on', !isCore);
        if (skBtn.classList.contains('gb-b')) skBtn.textContent = isCore ? 'Other' : nw.t;
        else skBtn.innerHTML = isCore ? '+More ▾' : (esc(nw.t) + ' ▾');
      }
      updateHeroSelectCopy();
    },
    setAmt: function (n) {
      try { localStorage.setItem('cb_amt', String(n)); } catch (e) { /* ignore */ }
      [].forEach.call(document.querySelectorAll('[data-amt]'), function (b) {
        var c = b.getAttribute('data-amt') === 'custom';
        var isCore = (n === 5 || n === 10);
        b.classList.toggle('on', c ? !isCore : Number(b.getAttribute('data-amt')) === n);
        if (c) b.textContent = isCore ? '+?' : ('+' + n);
      });
      [].forEach.call(document.querySelectorAll('.cb-addb'), function (b) { b.innerHTML = addLabel(); });
      var ga = document.getElementById('gb-amt'); if (ga) ga.textContent = '+' + n;
      [].forEach.call(document.querySelectorAll('.cb-sb-add'), function (b) { b.textContent = '+' + amtNow() + ' XP'; });
      [].forEach.call(document.querySelectorAll('.cb-camp-squad-amt'), function (b) { b.textContent = '+' + amtNow() + ' Squad'; });
      updateHeroSelectCopy();
    },
    customAmt: function () {
      inlineCustomAmt();
    },
    award: function (id, n) {
      var st = S(); if (!st.giveXP) return;
      var w = whyNow(); n = Number(n) || amtNow();
      inPlaceUntil = Date.now() + 450;
      var res = st.giveXP(id, n, w.t, 'Teacher', { category: 'positive', icon: w.e });
      var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(id);
      if (!pupilSound(id)) { try { root.classSoundboard && root.classSoundboard.playCoinReward && root.classSoundboard.playCoinReward(); } catch (e) { /* optional */ } }
      var list = totals(), me = list.filter(function (s) { return s.id === id; })[0];
      if (tx) { awardHist.push({ txIds: [tx], ids: [id], label: me ? me.name : 'pupil', n: n }); paintUndoBtn(); }
      var card = document.getElementById('cb-' + id);
      var isCamps = !!(document.getElementById('cb-root') && document.getElementById('cb-root').classList.contains('is-camps'));
      if (me && card) {
        updatePtBadge(id, me.xp, true);
        if (isCamps) {
          [].forEach.call(document.querySelectorAll('.cb-hero-tile.is-spotlight'), function (el) { el.classList.remove('is-spotlight'); });
          card.classList.add('is-spotlight');
          clearTimeout(card._spotT);
          card._spotT = setTimeout(function () { card.classList.remove('is-spotlight'); }, 2200);
          var hb = document.createElement('div');
          hb.className = 'cb-hero-burst';
          hb.innerHTML = '<b>+' + n + ' ⭐</b><span>' + esc(w.t) + '!</span>';
          card.appendChild(hb);
          setTimeout(function () { hb.remove(); }, 1650);
          var barFill = card.querySelector('.cb-hero-bar i');
          if (barFill) barFill.style.width = (me.levelPct || 24) + '%';
          var lvEl = card.querySelector('.cb-hero-lv');
          if (lvEl) lvEl.textContent = 'Lv.' + (me.level || 1);
          // Fly a glowing golden star orb toward the Top HUD Lantern Chest and pulse the chest
          var chestEl = document.getElementById('cb-cap-chest');
          if (chestEl) {
            try {
              var sr = card.getBoundingClientRect(), tr = chestEl.getBoundingClientRect();
              var orb = document.createElement('div');
              orb.className = 'cb-fly-star';
              orb.textContent = '⭐';
              orb.style.left = (sr.left + sr.width / 2 - 12) + 'px';
              orb.style.top = (sr.top + sr.height * 0.35) + 'px';
              document.body.appendChild(orb);
              requestAnimationFrame(function () {
                orb.style.transform = 'translate(' + Math.round(tr.left - sr.left - sr.width / 2 + 12) + 'px,' + Math.round(tr.top - sr.top - sr.height * 0.35) + 'px) scale(.55)';
                orb.style.opacity = '0.2';
              });
              setTimeout(function () {
                orb.remove();
                chestEl.classList.remove('pulse');
                void chestEl.offsetWidth;
                chestEl.classList.add('pulse');
              }, 680);
            } catch (eFly) {}
          }
        } else {
          var gc = glassCard(id), b = document.createElement('div'); b.className = 'cb-burst'; b.textContent = '+' + n + (gc ? '' : ' ' + w.e);
          if (gc) { var ob = gc.querySelector('.cb-burst'); if (ob) ob.remove(); gc.classList.add('got'); clearTimeout(gc._gotT); gc._gotT = setTimeout(function () { gc.classList.remove('got'); }, 1900); }
          card.appendChild(b); setTimeout(function () { b.remove(); }, gc ? 1900 : 1000);
        }
        var img = card.querySelector('img.cb-mon') || card.querySelector('img'); if (img && me.img && img.getAttribute('src') !== me.img) img.src = me.img;   // monster may have evolved
        if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on() && me.pa && !(glassCard(id) && me.isPixarPortrait)) {
          try { root.PupilAvatars.triggerEmotion(id, 'laugh', 2400); } catch (e) {}
        } else {
          if (!glassCard(id)) monMove(img, 'cheer');   // the drawn monster cheers for the award
        }
      }
      flashHeroAward('<b>' + esc(me ? me.name : 'Explorer') + '</b>', n, w.t);
      paintGoal();
    },
    /* The Island Wall on the big screen: only what the teacher approved, one post at a time, big */
    wall: async function () {
      var old = document.getElementById('cb-wall'); if (old) old.remove();
      var w = document.createElement('div'); w.id = 'cb-wall';
      w.style.cssText = 'position:fixed;inset:0;z-index:9000;background:radial-gradient(circle at 50% 30%,#12305a 0%,#060911 100%);color:#fff;font-family:Fredoka,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center';
      w.innerHTML = '<div style="font-size:2rem">🌴 Loading the Wall...</div>';
      document.body.appendChild(w);
      var client = root.AdventureSupabase && root.AdventureSupabase.client, posts = [];
      var clsId = viewCls && viewCls.id;
      if (client && clsId) {
        var r = await client.from('island_wall').select('first_name,body,photo,created_at').eq('class_id', clsId).eq('kind', 'post').eq('status', 'approved').order('created_at', { ascending: false }).limit(30);
        if (r && r.data) posts = r.data;
      }
      var i = 0;
      var btn = 'font:700 1.3rem Fredoka,sans-serif;color:#fff;background:#334155;border:0;border-bottom:5px solid #1e293b;border-radius:16px;padding:10px 22px;cursor:pointer;';
      function show() {
        if (!posts.length) {
          w.innerHTML = '<div style="font-size:4rem">🌴</div><div style="font-size:2.2rem;font-weight:800">Nothing on the Wall yet</div><p style="font-size:1.2rem;color:#bae6fd">Posts appear here after you approve them on the Island teacher page.</p><button id="cb-wall-x" style="' + btn + '">Close</button>';
        } else {
          var p = posts[i];
          w.innerHTML = '<div style="font-size:1.1rem;color:#7dd3fc;font-weight:700">🌟 Island Wall · ' + (i + 1) + ' / ' + posts.length + '</div>' +
            '<div style="font-size:clamp(2rem,5vw,4rem);font-weight:800;margin:6px 0">' + esc(p.first_name) + '</div>' +
            (p.photo ? '<img src="' + esc(p.photo) + '" alt="" style="max-width:90vw;max-height:58vh;object-fit:contain;border-radius:18px;background:#fff;box-shadow:0 14px 40px rgba(0,0,0,.5)">' : '') +
            (p.body ? '<div style="font-size:clamp(1.6rem,4vw,3.2rem);font-weight:700;margin:12px 0;max-width:90vw;overflow-wrap:anywhere">' + esc(p.body) + '</div>' : '') +
            '<div style="display:flex;gap:12px;margin-top:12px"><button id="cb-wall-p" style="' + btn + '">◀</button><button id="cb-wall-x" style="' + btn + '">Close</button><button id="cb-wall-n" style="' + btn + 'background:#10b981;border-bottom-color:#047857">Next ▶</button></div>';
          w.querySelector('#cb-wall-p').onclick = function () { i = (i - 1 + posts.length) % posts.length; show(); };
          w.querySelector('#cb-wall-n').onclick = function () { i = (i + 1) % posts.length; show(); };
        }
        w.querySelector('#cb-wall-x').onclick = function () { w.remove(); };
      }
      show();
    },
    tapMonster: function (id, imgEl) {
      if (imgEl) {
        if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on() && imgEl.classList.contains('pa-av')) {
          var kind = (tapCount++ % 2 === 0) ? 'wink' : 'laugh';
          try { root.PupilAvatars.triggerEmotion(id, kind, 2100); } catch (e) {}
        } else {
          // a drawn monster answers the tap with its own move (wave, hop, wiggle, nod); other pictures still bounce
          var moved = monMove(imgEl, TAP_MOVES[tapCount++ % TAP_MOVES.length]);
          if (!moved) {
            imgEl.classList.remove('cb-bounce');
            void imgEl.offsetWidth;
            imgEl.classList.add('cb-bounce');
          }
        }
      }
      if (!pupilSound(id)) {
        try {
          if (root.classSoundboard && root.classSoundboard.playQuietChime) root.classSoundboard.playQuietChime();
          else if (root.classSoundboard && root.classSoundboard.playCardFlip) root.classSoundboard.playCardFlip();
        } catch (e) { /* optional */ }
      }
    },
    toggleAbsent: function (id) {
      inPlaceUntil = 0;
      if (absent[id]) delete absent[id]; else absent[id] = true;
      saveAbsent(viewCls);
      var c = document.getElementById('cb-' + id); if (c) {
        c.classList.toggle('off', !!absent[id]);
        var attBtn = c.querySelector('.cb-att'); if (attBtn) attBtn.textContent = absent[id] ? 'Away' : '✓';
        var nm = c.querySelector('b.n'); if (nm && !glassCard(id)) nm.textContent = nm.textContent.replace(/\s*·\s*away$/i, '') + (absent[id] ? ' · away' : '');
      }
      var presentNow = S().getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; }).length;
      var here = document.getElementById('cb-here'); if (here) here.textContent = presentNow;
      var qallN = document.getElementById('cb-qall-n'); if (qallN) qallN.textContent = presentNow;
      paintHat();
    },
    resetHat: function () {
      if (viewCls) pickedHat[viewCls.id] = {};
      paintHat();
      try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ }
    },
    play: function () {
      if (timer.running) { stopTimer(); paintClock(); return; }
      if (timer.left <= 0) timer.left = timer.total;
      timer.running = true; timer.h = setInterval(tick, 1000); paintClock();
    },
    preset: function (sec) { stopTimer(); timer.total = timer.left = sec; paintClock(); api.play(); },
    reset: function () { stopTimer(); timer.left = timer.total; paintClock(); },
    setGoal: function () { var g = loadGoal(viewCls); if (isWon(g)) celebrate(g); else goalEditor(); },
    newGoal: function () { goalEditor(); },
    flipRail: function () {
      var body = document.getElementById('cb-camps-body');
      if (!body) return;
      var left = body.classList.toggle('rail-left');
      try { localStorage.setItem('eaa_cb_rail', left ? 'left' : 'right'); } catch (e) {}
    },
    toggleFilter: function () {
      var inp = document.getElementById('cb-cap-filter');
      var btn = document.getElementById('cb-cap-fbtn');
      if (!inp) return;
      var open = inp.classList.toggle('open');
      if (btn) btn.classList.toggle('on', open);
      if (open) { inp.focus(); } else { inp.value = ''; api.filterPupils(''); }
    },
    filterPupils: function (q) {
      q = String(q || '').trim().toLowerCase();
      [].forEach.call(document.querySelectorAll('#cb-root .cb-st.cb-hero-tile'), function (card) {
        var nm = (card.querySelector('b.n') && card.querySelector('b.n').textContent || '').toLowerCase();
        card.classList.toggle('is-dim-filter', !!q && nm.indexOf(q) < 0);
      });
    },
    pick: function () {
      if (pickBusy) return;
      var oldW = document.querySelector('.cb-win'); if (oldW) oldW.remove();
      var cards = [].slice.call(document.querySelectorAll('.cb-st:not(.off), .gb-tile:not(.off)'));
      if (!cards.length) return;
      var hat = hatFor(viewCls);
      var pool = cards.filter(function (c) { return !hat[c.dataset.id]; });
      if (!pool.length) {
        pickedHat[viewCls.id] = {};
        hat = hatFor(viewCls);
        pool = cards.slice();
      }
      var winner = pool[Math.floor(Math.random() * pool.length)];
      hat[winner.dataset.id] = true;
      paintHat();
      var cbRoot = document.getElementById('cb-root');
      if (cbRoot) cbRoot.classList.add('is-picking');
      pickBusy = true; var n = 0, steps = 13, prev = null;
      (function step() {
        if (prev) prev.classList.remove('pick');
        var c = (n + 1 >= steps) ? winner : cards[Math.floor(Math.random() * cards.length)];
        if (n + 1 < steps && cards.length > 1 && c === prev) c = cards[(cards.indexOf(c) + 1) % cards.length];
        c.classList.add('pick'); prev = c; n++;
        try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ }
        if (n < steps) return setTimeout(step, 55 + n * 7);
        setTimeout(function () {
          winner.classList.remove('pick');
          if (cbRoot) cbRoot.classList.remove('is-picking');
          pickBusy = false;
          var w = document.createElement('div'); w.className = 'cb-win cb-clash-ov';
          var monEl = winner.querySelector('img.cb-mon') || winner.querySelector('img');
          var winId = winner.dataset.id;
          var winName = winner.querySelector('b.n').textContent.replace(' · away', '');
          var curAmt = amtNow();
          w.innerHTML = '<div class="cb-clash-card" style="max-width:460px">' +
            '<div class="cb-clash-kicker">🎲 Lucky Spotlight</div>' +
            '<div class="cb-clash-fighter f1" style="margin:6px auto 16px;max-width:290px">' +
              '<img id="cb-win-main" src="' + esc(monEl.getAttribute('src')) + '" alt="">' +
              '<h2>' + esc(winName) + '</h2>' +
            '</div>' +
            '<div class="cb-clash-btns">' +
              '<button type="button" class="btn-p1" id="cb-w-5">⭐ +5</button>' +
              '<button type="button" class="btn-both" id="cb-w-10">🌟 +' + Math.max(10, curAmt) + '</button>' +
              '<button type="button" class="btn-re" id="cb-w-next">🎲 Pick Again</button>' +
              '<button type="button" class="btn-close" id="cb-w-x">✕</button>' +
            '</div></div>';
          document.body.appendChild(w);
          if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on()) {
            try {
              root.PupilAvatars.triggerEmotion(winId, 'laugh', 3200).then(function (u) {
                var wm = document.getElementById('cb-win-main');
                if (u && wm) wm.src = u;
              });
            } catch (e) {}
          }
          if (!pupilSound(winId)) { try { root.classSoundboard && root.classSoundboard.playFanfare && root.classSoundboard.playFanfare(); } catch (e) { /* optional */ } }
          w.querySelector('#cb-w-5').onclick = function () { api.award(winId, 5); w.remove(); };
          w.querySelector('#cb-w-10').onclick = function () { api.award(winId, Math.max(10, curAmt)); w.remove(); };
          w.querySelector('#cb-w-next').onclick = function () { w.remove(); api.pick(); };
          w.querySelector('#cb-w-x').onclick = function () { w.remove(); };
          w.addEventListener('mousedown', function (e) { if (e.target === w) w.remove(); });
        }, 260);
      })();
    },
    pick2: function () {
      if (pickBusy) return;
      var oldW = document.querySelector('.cb-win'); if (oldW) oldW.remove();
      var cards = [].slice.call(document.querySelectorAll('.cb-st:not(.off), .gb-tile:not(.off)'));
      if (cards.length < 2) { if (cards.length === 1) api.pick(); return; }
      var hat = hatFor(viewCls);
      var pool = cards.filter(function (c) { return !hat[c.dataset.id]; });
      if (!pool.length) {
        pickedHat[viewCls.id] = {};
        hat = hatFor(viewCls);
        pool = cards.slice();
      }
      var first = pool[Math.floor(Math.random() * pool.length)];
      hat[first.dataset.id] = true;
      var pool2 = cards.filter(function (c) { return c !== first && !hat[c.dataset.id]; });
      if (!pool2.length) {
        pickedHat[viewCls.id] = {};
        hat = hatFor(viewCls);
        hat[first.dataset.id] = true;
        pool2 = cards.filter(function (c) { return c !== first; });
      }
      var second = pool2[Math.floor(Math.random() * pool2.length)];
      hat[second.dataset.id] = true;
      paintHat();
      var cbRoot = document.getElementById('cb-root');
      if (cbRoot) cbRoot.classList.add('is-picking');
      pickBusy = true; var n = 0, steps = 13, prev1 = null, prev2 = null;
      (function step() {
        if (prev1) prev1.classList.remove('pick');
        if (prev2) prev2.classList.remove('pick');
        var c1 = (n + 1 >= steps) ? first : cards[Math.floor(Math.random() * cards.length)];
        var c2 = (n + 1 >= steps) ? second : cards[(cards.indexOf(c1) + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length];
        c1.classList.add('pick'); c2.classList.add('pick'); prev1 = c1; prev2 = c2; n++;
        try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ }
        if (n < steps) return setTimeout(step, 55 + n * 7);
        setTimeout(function () {
          first.classList.remove('pick'); second.classList.remove('pick');
          if (cbRoot) cbRoot.classList.remove('is-picking');
          pickBusy = false;
          var w = document.createElement('div'); w.className = 'cb-win cb-clash-ov';
          var m1El = first.querySelector('img.cb-mon') || first.querySelector('img');
          var m2El = second.querySelector('img.cb-mon') || second.querySelector('img');
          var m1 = m1El.getAttribute('src');
          var m2 = m2El.getAttribute('src');
          var p1Av = m1El.classList.contains('pa-av'), p2Av = m2El.classList.contains('pa-av');
          var n1 = first.querySelector('b.n').textContent.replace(' · away', '');
          var n2 = second.querySelector('b.n').textContent.replace(' · away', '');
          var id1 = first.dataset.id, id2 = second.dataset.id;
          var curAmt = Math.max(10, amtNow());
          w.innerHTML = '<div class="cb-clash-card">' +
            '<div class="cb-clash-kicker">⚔️ 1 vs 1 Challenge</div>' +
            '<div class="cb-clash-arena">' +
              '<div class="cb-clash-fighter f1"><img id="cb-fmon-1" class="cb-fmon' + (p1Av ? ' pa-av' : '') + '" src="' + esc(m1) + '" alt=""><h2>' + esc(n1) + '</h2></div>' +
              '<div class="cb-clash-vs">VS</div>' +
              '<div class="cb-clash-fighter f2"><img id="cb-fmon-2" class="cb-fmon' + (p2Av ? ' pa-av' : '') + '" src="' + esc(m2) + '" alt=""><h2>' + esc(n2) + '</h2></div>' +
            '</div>' +
            '<div class="cb-clash-btns">' +
              '<button type="button" class="btn-p1" id="cb-w2-p1">⭐ +' + curAmt + ' ' + esc(n1) + '</button>' +
              '<button type="button" class="btn-both" id="cb-w2-both">🌟 +' + curAmt + ' Both!</button>' +
              '<button type="button" class="btn-p2" id="cb-w2-p2">⭐ +' + curAmt + ' ' + esc(n2) + '</button>' +
              '<button type="button" class="btn-re" id="cb-w2-next">⚔️ New 1v1</button>' +
              '<button type="button" class="btn-close" id="cb-w2-x">✕</button>' +
            '</div></div>';
          document.body.appendChild(w);
          if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on()) {
            try {
              if (p1Av) root.PupilAvatars.triggerEmotion(id1, 'laugh', 3200).then(function (u) { var e1 = document.getElementById('cb-fmon-1'); if (u && e1) e1.src = u; });
              if (p2Av) root.PupilAvatars.triggerEmotion(id2, 'wink', 3200).then(function (u) { var e2 = document.getElementById('cb-fmon-2'); if (u && e2) e2.src = u; });
            } catch (e) {}
          }
          try { root.classSoundboard && root.classSoundboard.playFanfare && root.classSoundboard.playFanfare(); } catch (e) { /* optional */ }
          w.querySelector('#cb-w2-p1').onclick = function () { api.award(id1, curAmt); w.remove(); };
          w.querySelector('#cb-w2-p2').onclick = function () { api.award(id2, curAmt); w.remove(); };
          w.querySelector('#cb-w2-both').onclick = function () { api.award(id1, curAmt); api.award(id2, curAmt); w.remove(); };
          w.querySelector('#cb-w2-next').onclick = function () { w.remove(); api.pick2(); };
          w.querySelector('#cb-w2-x').onclick = function () { w.remove(); };
          w.addEventListener('mousedown', function (e) { if (e.target === w) w.remove(); });
        }, 260);
      })();
    },
    full: function () {
      var el = document.getElementById('cb-root'); if (!el) return;
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
    },
    togglePop: function (popId) {
      ['cb-dock-more', 'cb-skill-pop', 'cb-timer-pop', 'gb-amt-pop'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        if (id === popId) el.classList.toggle('open');
        else el.classList.remove('open');
      });
    },
    closePopups: function () {
      ['.cb-win', '.cb-grp', '.cb-gm', '#cb-pop', '#cb-today-pop', '.cb-flagm'].forEach(function (sel) {
        var el = document.querySelector(sel); if (el) el.remove();
      });
      ['cb-dock-more', 'cb-skill-pop', 'cb-timer-pop', 'gb-amt-pop'].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.classList.remove('open');
      });
    }
  };
  document.addEventListener('click', function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest('.cb-more-wrap')) return;
    ['cb-dock-more', 'cb-skill-pop', 'cb-timer-pop', 'gb-amt-pop'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.classList.contains('open')) el.classList.remove('open');
    });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var hit = document.querySelector('.cb-win, .cb-grp, .cb-gm, #cb-pop, #cb-today-pop, .cb-flagm');
    if (hit) { hit.remove(); return; }
    ['cb-dock-more', 'cb-skill-pop', 'cb-timer-pop', 'gb-amt-pop'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.classList.contains('open')) el.classList.remove('open');
    });
  });
  root.ClassBoard = api;
  root.renderClassBoardView = render;
})(typeof window !== 'undefined' ? window : this);

/* 24 Dec 2026: the 560 x 560 portraits already have the pet painted in, so the small pet picture beside the pupil is hidden (board and shop). */
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  document.addEventListener('load', function (e) {
    var im = e.target;
    if (!im || im.tagName !== 'IMG' || im.naturalWidth !== 560 || im.naturalHeight !== 560 || String(im.src).indexOf('data:image/webp') !== 0) return;
    var box = im.closest && im.closest('.cb-np-stage, .bz-mh-avwrap');
    var pet = box && box.querySelector('img.cb-np-pet, .bz-mh-spot-pet:not(.is-preview)');
    if (pet) pet.style.setProperty('display', 'none', 'important');
  }, true);
})();
