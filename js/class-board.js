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

  function goalKey(cls) { return 'eaa_board_goal_' + cls.id; }
  function loadGoal(cls) {
    // The cloud copy (shared with the Classroom Store save) is the truth; this browser only keeps a fallback.
    try { var cg = root.ClassroomStore && root.ClassroomStore.getBoardGoal(cls.id); if (cg && cg.target) return cg; } catch (e) { /* use fallback */ }
    try { var g = JSON.parse(localStorage.getItem(goalKey(cls))); if (g && g.target) return g; } catch (e) { /* none saved */ }
    return { label: 'Extra play time', target: 500, since: new Date().setHours(0, 0, 0, 0), daily: true, bonus: 0 };
  }
  // daily = the bar starts again every morning; bonus = optional coins (Season 2 default: 0, max 5)
  var GOAL_MAX_BONUS = 5;
  var lastGoalTriggerAt = 0;
  function isDaily(g) { return g.daily !== false; }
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

  function students(cls) {
    var st = S();
    return st.getStudentsByClass(cls.id).map(function (s) {
      var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {};
      var prof = st.getMonsterProfile ? st.getMonsterProfile(s.id) : null, img = '', av = '';
      try { img = root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(s, prof, m) : ''; } catch (e) { img = ''; }
      try { av = (root.MilestoneCeremony && root.MilestoneCeremony.pictureOf) ? root.MilestoneCeremony.pictureOf(s) : (s.avatarUrl || s.av || s.avatar || ''); } catch (e) { av = s.avatarUrl || s.av || s.avatar || ''; }
      var x = {};
      try { x = (root.ClassroomStore && root.ClassroomStore.cosmetics) ? root.ClassroomStore.cosmetics.equipped(s.id) : {}; } catch (e) { x = {}; }
      var pa = '', monsterImg = img;
      try { pa = root.PupilAvatars ? root.PupilAvatars.imgFor(s.id) : ''; } catch (e) { pa = ''; }
      if (pa) img = pa;
      return { id: s.id, name: (window.EAAPupilName ? window.EAAPupilName(s) : (s.firstName || s.name || 'Student')), xp: (root.EAASeason ? root.EAASeason.boardXP(s, m) : (Number(m.totalXP != null ? m.totalXP : s.xp) || 0)), img: img, monsterImg: monsterImg, av: av, x: x, pa: !!pa };
    }).sort(function (a, b) { return b.xp - a.xp; });
  }
  function goalProgress(cls, g) {
    var ids = {}; S().getStudentsByClass(cls.id).forEach(function (s) { ids[s.id] = 1; });
    var sum = 0;
    (S().state.xpTransactions || []).forEach(function (t) {
      if (ids[t.studentId] && t.status !== 'voided' && t.status !== 'reverted') {
        var amt = Number(t.amount) || 0, ts = new Date(t.timestamp).getTime();
        var from = Math.max(isDaily(g) ? new Date().setHours(0, 0, 0, 0) : (g.since || 0), Number(g.resetAt) || 0);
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
    '.cb-goal{margin:16px 0 18px;background:rgba(0,0,0,.26);border-radius:20px;padding:12px 18px;display:flex;align-items:center;gap:16px;position:relative;cursor:pointer}' +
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
    '.cb-burst{position:absolute;left:50%;top:30%;transform:translateX(-50%);font-weight:600;font-size:1.5rem;color:#fde68a;text-shadow:0 2px 8px rgba(0,0,0,.5);pointer-events:none;animation:cbUp 1s forwards}' +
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
    '.cb-st .cb-att{position:absolute;left:8px;top:8px;height:28px;padding:0 9px;border:0;border-bottom:3px solid rgba(0,0,0,.35);border-radius:99px;background:rgba(16,185,129,.88);color:#fff;font:700 .78rem/1 Fredoka,sans-serif;cursor:pointer;z-index:2;display:inline-flex;align-items:center;justify-content:center;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}' +
    '.cb-st .cb-att:active{transform:translateY(2px);border-bottom-width:1px}' +
    '.cb-st.off .cb-att{background:rgba(244,63,94,.9);color:#fff}' +
    '.cb-st .cb-mn{position:absolute;left:44px;top:8px;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.32);color:#fff;font:700 .95rem/1 Fredoka,sans-serif;letter-spacing:1px;cursor:pointer;z-index:2}.cb-st.off .cb-mn{left:64px}.cb-st .cb-mn:hover{background:rgba(0,0,0,.55)}' +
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
  function addLabel() { return '⭐ +' + amtNow(); }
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
    '#cb-root.lesson-mode .cb-today,#cb-root.lesson-mode .cb-goal{display:none!important}' +
    '#cb-root.lesson-mode .cb-dock .cb-full-only{display:none!important}' +
    /* compact top bars so the pupils get more room (25 Nov 2026) */
    'html body #cb-root .cb-why{gap:4px;margin:4px 0;padding:3px 8px;border-width:2px;border-radius:14px}' +
    'html body #cb-root .cb-why .lab{font-size:.82rem}' +
    'html body #cb-root .cb-why button{min-height:28px;padding:0 9px;font-size:.78rem;border-width:1.5px;border-bottom-width:3px}' +
    'html body #cb-root .cb-hd{gap:10px}' +
    'html body #cb-root .cb-hd h1{font-size:1.45rem}' +
    'html body #cb-root .cb-hd small{font-size:.78rem}' +
    'html body #cb-root .cb-hd button,html body #cb-root .cb-hd select{padding:4px 10px !important;font-size:.8rem !important;min-height:0 !important}' +
    'html body #cb-root .cb-tm div{min-width:60px !important;padding:2px 8px !important}' +
    'html body #cb-root .cb-tm b{font-size:1.1rem !important}' +
    'html body #cb-root .cb-tm small{font-size:.66rem !important}' +
    'html body #cb-root .cb-tabs{margin:4px 0 0;gap:5px}' +
    'html body #cb-root .cb-tabs button{padding:3px 12px;font-size:.82rem;border-bottom-width:3px}' +
    'html body #cb-root .cb-today{margin:4px 0 0;padding:3px 8px !important;gap:5px;font-size:.82rem}' +
    'html body #cb-root .cb-today a,html body #cb-root .cb-today button{padding:3px 10px !important;font-size:.8rem !important;border-bottom-width:3px !important}' +
    'html body #cb-root .cb-goal{margin:4px 0 6px;padding:4px 12px;gap:10px;border-radius:14px}' +
    'html body #cb-root .cb-goal b{font-size:.85rem}' +
    'html body #cb-root .cb-goal .bar{height:12px}' +
    'html body #cb-root .cb-add button{min-height:28px;padding:3px 10px;font-size:.8rem}' +
    'html body #cb-root .cb-dock{gap:4px !important;padding:5px 7px !important}' +
    'html body #cb-root .cb-dock button{padding:5px 8px !important;font-size:.72rem !important;border-bottom-width:3px !important}' +
    'html body #cb-root .cb-dock .cb-hat{font-size:.7rem}';

function ensureCss() {
    if (document.getElementById('cb-css')) return;
    var el = document.createElement('style'); el.id = 'cb-css'; el.textContent = CSS + EXTRA_CSS + WHY_CSS + (root.BoardScenes ? root.BoardScenes.css() : ''); document.head.appendChild(el);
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
  function paintGoal(visualOnly) {
    var g = loadGoal(viewCls), got = goalProgress(viewCls, g), pct = Math.min(100, Math.round(got / g.target * 100));
    var el = document.getElementById('cb-goal'); if (!el) return;
    el.querySelector('i').style.width = pct + '%';
    var bn = bonusOf(g), what = g.label + (bn && g.label.indexOf('coins') < 0 ? ' + ' + bn + ' coins each' : '');
    el.querySelector('.r').textContent = pct >= 100 ? '🎉 ' + what + ' unlocked! Tap to celebrate' : pct + '% · ' + what;
    el.querySelector('.l').textContent = '🎯 ' + (isDaily(g) ? 'Today\u2019s goal ' : 'Class goal ') + Math.min(got, g.target) + ' / ' + g.target + ' XP';
    el.classList.toggle('won', pct >= 100);
    if (!visualOnly && pct >= 100 && !isWon(g)) {
      var nowTs = Date.now();
      if ((g.reachedAt && (nowTs - Number(g.reachedAt)) < 60000) || (nowTs - lastGoalTriggerAt) < 60000) return;
      lastGoalTriggerAt = nowTs;
      g.reachedAt = nowTs; if (isDaily(g)) g.wonDay = todayKey();
      g.history = (g.history || []).concat([{ label: g.label, target: g.target, reachedAt: g.reachedAt }]).slice(-30);
      var n = bn && !isPaid(g) ? payBonus(g) : null;
      saveGoal(viewCls, g); celebrate(g, n);
    }
  }

  var PRIZES = [['⚽', 'Extra play time'], ['🍕', 'Pizza party!'], ['🎬', '10-minute movie'], ['🎮', 'Game day'], ['🎧', 'Class DJ for 5 minutes'], ['🎨', 'Drawing time'], ['🧁', 'Snack party'], ['🎟️', 'No-homework day']];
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
    m.innerHTML = '<div class="cb-win2"><div class="big">🏆</div><h2>Class goal reached!</h2><div>' + esc(viewCls.name) + ' earned ' + g.target + ' XP together.</div>' +
      '<div class="prize">' + esc(g.label) + '</div>' +
      '<div class="todo"><b>What happens now:</b><br>' + esc(g.plan || (/coins/i.test(g.label) ? 'Everyone here gets the coins now. Spend them in the Classroom Store!' : 'Tell the class when the prize happens (for example: Friday, last 10 minutes). Everyone who helped is invited!')) + '</div>' +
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
    var g = loadGoal(viewCls), label = g.label, target = g.target, bonus = bonusOf(g), plan = g.plan || '', daily = isDaily(g);
    var old = document.querySelector('.cb-gm'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'cb-gm';
    function opt(list, cur, attr) { return list.map(function (x) { var v = Array.isArray(x) ? x[1] : x, t = Array.isArray(x) ? x[0] + ' ' + x[1] : x; return '<button type="button" data-' + attr + '="' + esc(v) + '" class="' + (String(v) === String(cur) ? 'on' : '') + '">' + esc(t) + '</button>'; }).join(''); }
    m.innerHTML = '<div><h2>🎯 Class goal for ' + esc(viewCls.name) + '</h2><p>Every point you give on the Class Board fills the bar. When it is full, the board celebrates and shows the prize.</p>' +
      '<label>1. The prize</label><div class="opts" id="cb-g-p">' + opt(PRIZES, label, 'p') + '</div><input id="cb-g-label" value="' + esc(label) + '" maxlength="40" style="margin-top:8px">' +
      '<label>2. Repeat</label><div class="opts" id="cb-g-d">' + opt([['🌅', 'Every day'], ['1️⃣', 'Only once']], daily ? 'Every day' : 'Only once', 'd') + '</div><div style="opacity:.75;font-size:.85rem;margin-top:4px">Every day: the bar starts again from 0 each morning.</div>' +
      '<label>3. How much XP the class needs</label><div class="opts" id="cb-g-t">' + opt([200, 300, 500, 800, 1000], target, 't') + '</div>' +
      '<label>4. Optional coins for every pupil here (default 0 · max 5)</label><div class="opts" id="cb-g-b">' + opt([0, 2, 5], bonus, 'b') + '</div>' +
      '<label>5. When and how (shown on the celebration screen)</label><input id="cb-g-plan" maxlength="120" placeholder="For example: Friday, the last 10 minutes of the lesson" value="' + esc(plan) + '">' +
      '<div class="row"><button class="g2" id="cb-g-reset" style="margin-right:auto">↺ Reset the bar to 0</button><button class="g2" id="cb-g-x">Cancel</button><button id="cb-g-save">Start this goal</button></div></div>';
    document.body.appendChild(m);
    function pick(boxId, attr, fn) { m.querySelector(boxId).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(this.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); fn(b.getAttribute('data-' + attr)); }); }
    pick('#cb-g-p', 'p', function (v) { m.querySelector('#cb-g-label').value = v; });
    pick('#cb-g-t', 't', function (v) { target = parseInt(v, 10); });
    pick('#cb-g-b', 'b', function (v) { bonus = Math.max(0, Math.min(GOAL_MAX_BONUS, parseInt(v, 10) || 0)); });
    pick('#cb-g-d', 'd', function (v) { daily = v === 'Every day'; });
    m.querySelector('#cb-g-x').onclick = function () { m.remove(); };
    // Reset: the bar counts only XP given from now on. Coins already paid today are not paid twice.
    m.querySelector('#cb-g-reset').onclick = function () { resetBar(); m.remove(); };
    m.querySelector('#cb-g-save').onclick = function () {
      var lb = m.querySelector('#cb-g-label').value.trim() || 'Class reward';
      saveGoal(viewCls, { label: lb, target: target || 300, since: Date.now(), bonus: Math.max(0, Math.min(GOAL_MAX_BONUS, bonus || 0)), daily: daily, plan: m.querySelector('#cb-g-plan').value.trim(), history: g.history || [], resetAt: g.resetAt, wonDay: daily && isWon(g) ? g.wonDay : undefined, paidDay: daily ? g.paidDay : undefined, paidAt: g.paidAt });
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
  function closeMenus() { var p = document.getElementById('cb-pop'); if (p) p.remove(); var m = document.getElementById('cb-dock-more'); if (m) m.classList.remove('open'); }
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) { if (!e.target.closest || (!e.target.closest('#cb-pop') && !e.target.closest('.cb-mn') && !e.target.closest('.cb-more-wrap'))) closeMenus(); });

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

  
  function renderTeamsView(cls, studentList) {
    var groups = S().getGroups ? S().getGroups(cls.id) : [];
    if (!groups || groups.length === 0) {
      return '<div style="text-align:center; padding:50px 20px; color:#fff; font-size:1.2rem;">No teams configured for this class. <button class="cb-team-award-btn btn-5" onclick="ClassBoard.groups()" style="margin-left:14px">Create Teams</button></div>';
    }
    return '<div class="cb-teams-grid">' + groups.map(function (grp) {
      var theme = getTeamThemeMeta(grp.name, grp.color);
      var memberIds = grp.studentIds || [];
      var members = memberIds.map(function (id) {
        var found = studentList.find(function (s) { return s.id === id; });
        if (found) return found;
        var st = S();
        var raw = st && st.getStudent ? st.getStudent(id) : null;
        if (!raw || (cls && cls.id && raw.classId && raw.classId !== cls.id)) return null;
        var m = st.calculateMonsterState ? st.calculateMonsterState(raw.id) : {};
        var prof = st.getMonsterProfile ? st.getMonsterProfile(raw.id) : null, img = '', av = '';
        try { img = root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(raw, prof, m) : ''; } catch (e) { img = ''; }
        try { av = (root.MilestoneCeremony && root.MilestoneCeremony.pictureOf) ? root.MilestoneCeremony.pictureOf(raw) : (raw.avatarUrl || raw.av || raw.avatar || ''); } catch (e) { av = raw.avatarUrl || raw.av || raw.avatar || ''; }
        var x = {};
        try { x = (root.ClassroomStore && root.ClassroomStore.cosmetics) ? root.ClassroomStore.cosmetics.equipped(raw.id) : {}; } catch (e) { x = {}; }
        var pa = '', monsterImg = img;
        try { pa = root.PupilAvatars ? root.PupilAvatars.imgFor(raw.id) : ''; } catch (e) { pa = ''; }
        if (pa) img = pa;
        return { id: raw.id, name: (window.EAAPupilName ? window.EAAPupilName(raw) : (raw.firstName || raw.name || 'Student')), xp: (root.EAASeason ? root.EAASeason.boardXP(raw, m) : (Number(m.totalXP != null ? m.totalXP : raw.xp) || 0)), img: img, monsterImg: monsterImg, av: av, x: x, pa: !!pa };
      }).filter(Boolean);
      var groupTotalXP = members.reduce(function (acc, m) { return acc + (m.xp || 0); }, 0);
      var groupMonthlyXP = S().getGroupMonthlyXP ? S().getGroupMonthlyXP(grp.id) : 0;

      return '<div class="cb-team-pod" id="cb-team-' + esc(grp.id) + '" style="--tp-accent:' + theme.accent + '; --tp-card-bg:' + theme.cardBg + '; --tp-border:' + theme.border + '; --tp-glow:' + theme.glow + ';">' +
        '<div class="cb-team-banner">' +
          '<img class="cb-team-banner-img" src="' + esc(theme.bgImg) + '" alt="" loading="lazy">' +
          '<div class="cb-team-banner-overlay"></div>' +
          '<div class="cb-team-trophies">' +
            '<div class="cb-team-month-pill" onclick="ClassBoard.resetMonthRace()" title="Monthly team race points (starts at 0). Click to reset all teams to 0 for a new month.">' +
              '<span class="cb-trophy-icon">🔥</span>' +
              '<b class="cb-team-month-val" id="cb-team-month-pt-' + esc(grp.id) + '">' + groupMonthlyXP.toLocaleString('en-US') + '</b>' +
              '<span class="cb-month-lbl">THIS MONTH</span>' +
            '</div>' +
            '<div class="cb-team-trophy" title="All-time combined Team XP">' +
              '<span class="cb-trophy-icon">🏆</span>' +
              '<b class="cb-team-xp-val" id="cb-team-pt-' + esc(grp.id) + '">' + groupTotalXP.toLocaleString('en-US') + '</b>' +
              '<span class="cb-trophy-lbl">TOTAL XP</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="cb-team-hd" id="cb-team-header-' + esc(grp.id) + '">' +
          '<div class="cb-team-identity">' +
            '<div class="cb-team-shield" title="' + esc(grp.name) + ' Mascot">' +
              '<img class="cb-team-shield-img" src="' + esc(theme.mascot) + '" alt="' + esc(grp.name) + '">' +
            '</div>' +
            '<div class="cb-team-meta">' +
              '<h3>' + esc(grp.name) + '</h3>' +
              '<div class="cb-team-meta-sub">' +
                '<span class="cb-team-motto">' + esc(theme.motto) + '</span>' +
                '<span class="cb-team-count-pill">👥 ' + members.length + ' Explorers</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="cb-team-actions">' +
            '<button type="button" class="cb-team-award-btn btn-5" onclick="ClassBoard.awardTeam(\'' + esc(grp.id) + '\', 5)" title="Award +5 XP to all team members">⭐ +5 Team</button>' +
            '<button type="button" class="cb-team-award-btn btn-10" onclick="ClassBoard.awardTeam(\'' + esc(grp.id) + '\', 10)" title="Award +10 XP to all team members">🔥 +10 Team</button>' +
          '</div>' +
        '</div>' +
        '<div class="cb-team-monsters-row">' +
          members.map(function (s, idx) {
            var avBubble = (s.pa && s.monsterImg) ? '<img class="cb-st-av-bubble cb-pet-badge" src="' + esc(s.monsterImg) + '" alt="" title="Pet monster · tap to customize" onclick="event.stopPropagation();ClassBoard.act(\'monster\',\'' + esc(s.id) + '\')">' : (s.av ? '<img class="cb-st-av-bubble" src="' + esc(s.av) + '" alt="" title="' + esc(s.name) + '">' : '');
            return '<div class="cb-st cb-team-st ' + (absent[s.id] ? 'off' : '') + (root.EAASeason ? root.EAASeason.cardClass(s.id) : '') + '" id="cb-' + esc(s.id) + '" data-id="' + esc(s.id) + '" style="--i:' + idx + '">' +
              '<button type="button" class="cb-att" title="Tap to mark here or away" onclick="ClassBoard.toggleAbsent(\'' + esc(s.id) + '\')">' + (absent[s.id] ? 'Away' : '✓') + '</button>' +
              '<button class="cb-mn" title="More for this pupil" onclick="ClassBoard.menu(\'' + esc(s.id) + '\', event)">⋯</button>' +
              avBubble +
              '<span class="cb-pt" id="cb-pt-' + esc(s.id) + '">' + s.xp.toLocaleString('en-US') + '</span>' +
              '<div class="cb-pw"><i class="cb-ped"></i>' +
                '<img class="cb-mon' + (s.pa ? ' pa-av' : '') + '" src="' + esc(s.img) + '" alt="' + esc(s.name) + '" title="Tap monster" onclick="ClassBoard.tapMonster(\'' + esc(s.id) + '\', this)">' +
              '</div>' +
              '<b class="n">' + esc(s.name) + (absent[s.id] ? ' · away' : '') + '</b>' + (root.EAASeason ? root.EAASeason.chipHtml(s.id) : '') +
              (s.x && s.x.title ? '<span class="cb-ti">' + esc(s.x.title.icon + ' ' + s.x.title.name) + '</span>' : '') +
              '<div class="cb-add"><button type="button" onclick="ClassBoard.award(\'' + esc(s.id) + '\')" class="cb-addb">' + addLabel() + '</button></div>' +
              (discOn() ? '<div class="cb-dis"><button type="button" onclick="ClassBoard.minus(\'' + esc(s.id) + '\',10)" title="Take 10 XP away">−10</button></div>' : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }
  var lastBoardAnimKey = '';
function render(container) {
    ensureCss();
    var cls = S().getActiveClass(); viewCls = cls; loadAbsent(cls);
    var list = students(cls), present = list.filter(function (s) { return !absent[s.id]; }).length;
    var total = list.reduce(function (n, s) { return n + s.xp; }, 0);
    var BS = root.BoardScenes, viewMode = BS ? BS.viewMode() : 'scene', sceneOn = (viewMode === 'scene'), teamsOn = (viewMode === 'teams'), gridOn = (!sceneOn && !teamsOn), theme = BS ? BS.resolve(cls) : 'meadow';
    var animKey = (cls ? cls.id : '') + ':' + viewMode;
    var playEnter = (lastBoardAnimKey !== animKey);
    lastBoardAnimKey = animKey;
    // Scene view: no ranking. Every pupil keeps a fixed place (A to Z), so nobody moves up or down when points are given.
    if (sceneOn) list = list.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
    try { document.body.setAttribute('data-cb-scene', sceneOn ? theme : ''); } catch (e) { /* ignore */ }
    var switcher = BS ? '<span class="cb-sw"><button class="' + (sceneOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'scene\')">🏝️ Scene</button><button class="' + (teamsOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'teams\')">👥 Teams</button><button class="' + (gridOn ? 'on' : '') + '" onclick="ClassBoard.setView(\'grid\')">📋 Grid</button>' + (sceneOn ? '<select title="Scene" onchange="ClassBoard.setScene(this.value)"><option value="auto"' + (BS.getPref() === 'auto' ? ' selected' : '') + '>🔄 Auto: ' + esc(BS.THEMES[BS.auto(cls)].name) + '</option>' + Object.keys(BS.THEMES).map(function (k) { return '<option value="' + k + '"' + (BS.getPref() === k ? ' selected' : '') + '>' + BS.THEMES[k].e + ' ' + esc(BS.THEMES[k].name) + '</option>'; }).join('') + '</select>' : '') + '</span>' : '';
    var clsGroups = (S().getGroups && cls) ? (S().getGroups(cls.id) || []) : [];
    var quickXp = '<span class="cb-quick-xp">' +
      clsGroups.map(function (g, gi) {
        var col = g.color || getTeamThemeMeta(g.name, QUICK_TEAM_COLS[gi % 4]).accent || QUICK_TEAM_COLS[gi % 4];
        return '<button type="button" class="cb-qteam" style="--tc:' + esc(col) + '" onclick="ClassBoard.awardTeam(\'' + esc(g.id) + '\')" title="Give selected points to ' + esc(g.name || ('Team ' + (gi + 1))) + '">🏆 ' + esc(g.name || ('Team ' + (gi + 1))) + '</button>';
      }).join('') +
      '<button type="button" class="cb-qall" id="cb-qall" onclick="ClassBoard.awardClass()" title="Give selected points to every pupil here today">👥 Whole class (<span id="cb-qall-n">' + present + '</span>)</button>' +
      '<button type="button" class="cb-qundo' + (awardHist.length ? ' has' : '') + '" id="cb-qundo" onclick="ClassBoard.undo()" title="Undo the last +XP award">↶ Undo</button>' +
      '</span>';
    container.innerHTML = '<div class="cb' + (playEnter ? ' cb-enter' : '') + (sceneOn ? ' scene-on scene-' + theme : '') + (lessonModeOn() ? ' lesson-mode' : '') + '" id="cb-root">' +
      '<div class="cb-hd"><div><h1>🌟 ' + esc(cls.name) + (root.EAASeason ? root.EAASeason.badgeHtml() : '') + '</h1><small>' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</small></div>' +
        '' + switcher + (root.PupilAvatars ? root.PupilAvatars.toggleButton() : '') + '<button class="cb-dsc' + (discOn() ? ' on' : '') + '" onclick="ClassBoard.disc()" title="Minus points and flags. Flags are visible on the board while this is ON. Off at the start of every session.">🚩 Discipline: ' + (discOn() ? 'On' : 'Off') + '</button><div class="cb-tm"><div class="cb-clock" id="cb-clock"><b>' + fmt(timer.left) + '</b><small>Timer</small></div><div><b id="cb-here">' + present + '</b><small>Here today</small></div><div><b id="cb-total">' + total.toLocaleString('en-US') + '</b><small>Class XP</small></div></div></div>' +
      '<div class="cb-tabs"><span class="cb-cls-pills">' + (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; }).map(function (c) { return '<button class="' + (c.id === cls.id ? 'on' : '') + '" onclick="ClassBoard.switchClass(\'' + esc(c.id) + '\')">' + esc(c.name) + '</button>'; }).join('') + '</span>' + quickXp + '</div>' +
      '<div class="cb-today"><span class="lab">📅 Today:</span>' + todayChips(cls) + '</div>' +
      whyBar() +
      '<div class="cb-goal" id="cb-goal" onclick="ClassBoard.setGoal()" title="Click to change the class goal"><b class="l"></b><div class="bar"><i style="width:0"></i></div><b class="r"></b></div>' +
      (discOn() ? stageStrip() : '') + (teamsOn ? renderTeamsView(cls, list) : ('<div class="cb-mg' + (sceneOn ? ' scene' : '') + '">' + list.map(function (s, idx) {
        var plateCss = !sceneOn && s.x && s.x.plate && s.x.plate.css ? s.x.plate.css : '';
        var stStyle = ' style="--i:' + Math.min(idx, 12) + (plateCss ? ';' + esc(plateCss) : '') + '"';
        var animal = !sceneOn && s.x && s.x.pack && s.x.pack.animal ? '<i class="cb-an" title="' + esc(s.x.pack.name) + '" style="background-image:url(bamboozle/memes/' + esc(s.x.pack.animal) + '_celebrate.webp)"></i>' : '';
        var avBadge = (s.pa && s.monsterImg) ? '<img class="cb-av cb-pet-badge" src="' + esc(s.monsterImg) + '" alt="" title="Pet monster · tap to customize" onclick="event.stopPropagation();ClassBoard.act(\'monster\',\'' + esc(s.id) + '\')">' : '';
        var turnDot = (total > 0 && !absent[s.id] && s.xp === 0) ? '<span class="cb-turn-dot" title="0 XP so far — give them a turn!">✨</span>' : '';
        return '<div class="cb-st ' + (absent[s.id] ? 'off' : '') + (plateCss ? ' plated' : '') + (root.EAASeason ? root.EAASeason.cardClass(s.id) : '') + '" id="cb-' + esc(s.id) + '" data-id="' + esc(s.id) + '"' + stStyle + '>' + animal + avBadge + turnDot + (discOn() ? stageBadge(s.id) : '') +
          '<button type="button" class="cb-att" title="Tap to mark here or away" onclick="ClassBoard.toggleAbsent(\'' + esc(s.id) + '\')">' + (absent[s.id] ? 'Away' : '✓') + '</button>' +
          '<button class="cb-mn" title="More for this pupil" onclick="ClassBoard.menu(\'' + esc(s.id) + '\', event)">⋯</button>' +
          '<span class="cb-pt" id="cb-pt-' + esc(s.id) + '">' + s.xp.toLocaleString('en-US') + '</span>' +
          (sceneOn ? '<div class="cb-pw"><i class="cb-ped"></i>' : '') + '<img class="cb-mon' + (s.pa ? ' pa-av' : '') + '" src="' + esc(s.img) + '" alt="' + esc(s.name) + '" title="Tap monster" onclick="ClassBoard.tapMonster(\'' + esc(s.id) + '\', this)">' + (sceneOn ? '</div>' : '') +
          '<b class="n">' + esc(s.name) + (absent[s.id] ? ' · away' : '') + '</b>' + (root.EAASeason ? root.EAASeason.chipHtml(s.id) : '') +
          (s.x && s.x.title ? '<span class="cb-ti">' + esc(s.x.title.icon + ' ' + s.x.title.name) + '</span>' : '') +
          '<div class="cb-add"><button onclick="ClassBoard.award(\'' + esc(s.id) + '\')" class="cb-addb">' + addLabel() + '</button></div>' +
          (discOn() ? '<div class="cb-dis"><button onclick="ClassBoard.minus(\'' + esc(s.id) + '\',10)" title="Take 10 XP away (Undo is offered)">−10</button><button class="fl" onclick="ClassBoard.flag(\'' + esc(s.id) + '\', event)" title="Move this pupil up one stage (1 to 6)">🪜 Stage' + (flagOf(s.id) ? ' ' + flagOf(s.id) : '') + '</button></div>' : '') + '</div>';
      }).join('') + '</div>')) +
      '<div class="cb-dock"><button class="p" id="cb-play" onclick="ClassBoard.play()" title="Start or pause the timer">▶ Start</button>' +
        '<span class="cb-tm-pills cb-full-only"><button class="sm" onclick="ClassBoard.preset(60)" title="1 minute">1m</button><button class="sm" onclick="ClassBoard.preset(180)" title="3 minutes">3m</button><button class="sm" onclick="ClassBoard.preset(300)" title="5 minutes">5m</button><button class="sm" onclick="ClassBoard.preset(600)" title="10 minutes">10m</button><button class="sm" onclick="ClassBoard.reset()" title="Reset the timer">↺</button></span><span class="sep cb-full-only"></span>' +
        '<button onclick="ClassBoard.pick()" title="Pick a student (no repeats until everyone is picked)">🎲 Pick</button>' +
        '<button class="cb-full-only" onclick="ClassBoard.pick2()" title="Pick 2 students head-to-head">⚔️ Pick 2</button>' +
        '<span class="cb-hat" id="cb-hat-info">0 of ' + present + ' picked</span><span class="sep"></span>' +
        '<button class="cb-full-only" onclick="if(window.openGameMaker)openGameMaker();else location.href=\'game-maker/index.html\';" title="Open Game Maker with this class" style="background:linear-gradient(180deg,#ec4899,#db2777);border-bottom-color:#9d174d;font-weight:700">🎮 Game Maker</button>' +
        '<button class="cb-full-only" onclick="switchView(\'store-pupil\')" title="The pupil shop: pupils spend their coins" style="background:linear-gradient(180deg,#22c55e,#16a34a);border-bottom-color:#15803d;font-weight:700">🛍️ Shop</button>' +
        '<button class="cb-full-only" onclick="ClassBoard.wall()" title="Show what pupils shared on the Island Wall (only posts you approved)" style="background:linear-gradient(180deg,#f59e0b,#d97706);border-bottom-color:#92400e;font-weight:700">🌟 Wall</button>' +
        '<button class="cb-full-only" onclick="if(window.SleepyMonster&&SleepyMonster.open)SleepyMonster.open();else if(window.openSleepyMonster)openSleepyMonster();" title="Sleepy Mio classroom quiet game">😴 Sleepy Mio</button>' +
        '<button class="cb-full-only" onclick="BathroomPass && BathroomPass.open()" title="Bathroom: sign out and back in">🚻 Bathroom</button>' +
        '<button class="cb-full-only" onclick="ClassBoard.karaoke()" title="Karaoke Stage: pupils read one by one">🎤 Karaoke</button>' +
        '<button class="cb-full-only" onclick="window.WeeklyCheck && WeeklyCheck.open(\'' + esc(cls.id) + '\')" title="5-minute Weekly Check: tap each pupil\'s score out of 5" style="background:linear-gradient(180deg,#4f9dff,#2f6fc2);border-bottom-color:#1d4f9a;font-weight:700">📝 Weekly check</button>' +
        '<button onclick="openFastAttendanceModal && openFastAttendanceModal()" title="Roll call">✓ Roll call</button>' +
        '<button class="ic" onclick="try{classSoundboard.playAttentionBell()}catch(e){}" title="Bell">🔔</button><button class="ic" onclick="try{classSoundboard.playApplause()}catch(e){}" title="Applause">👏</button><span class="sep"></span>' +
        '<div class="cb-more-wrap"><button type="button" class="cb-more-btn" onclick="var m=document.getElementById(\'cb-dock-more\');if(m)m.classList.toggle(\'open\')" title="More classroom tools">🧰 Tools ▾</button>' +
        '<div class="cb-more-menu" id="cb-dock-more">' +
          '<button onclick="ClassBoard.toggleLessonMode()" title="Switch between calm Lesson Mode and Full Board">' + (lessonModeOn() ? '🔓 Show Full Board' : '🎓 Calm Lesson Mode') + '</button>' +
          '<button onclick="ClassBoard.groups()" title="Make groups">👥 Groups</button>' +
          '<button onclick="VoiceFX.toggle()" title="Voice Changer">🎙️ Voice FX</button>' +
          '<button onclick="ClassBoard.resetHat()" title="Reset the fair-pick hat">↺ Reset hat</button>' +
          '<button onclick="ClassBoard.addStudent()" title="Add a student">➕ Add pupil</button>' +
          '<button onclick="switchView(\'store-teacher\')" title="Prices, what is on sale, coins, who bought what">🪙 Store settings</button>' +
          '<button onclick="ClassBoard.full()" title="Full screen">⛶ Full screen</button>' +
          '<button onclick="switchView(\'today\')" title="Exit the board" style="grid-column:1/-1">✕ Exit Class Board</button>' +
        '</div></div></div></div>';
    paintGoal(); paintClock(); paintHat();
    // pull the newest goal from the cloud, then redraw the bar visually only (never re-trigger bonus payment on background pull)
    try { if (root.ClassroomStore && root.ClassroomStore.cloud) root.ClassroomStore.cloud.pull().then(function () { paintGoal(true); }); } catch (e) { /* offline */ }
  }

  function paintTeamScores() {
    var st = S();
    if (!st || !viewCls || !st.getGroups) return;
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
    paintTeamScores();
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
  var api = {
    /** Open the Karaoke Stage with this class: the same names and monsters as the board, away pupils already marked. */
    karaoke: function () {
      var cls = viewCls || S().getActiveClass(); if (!cls) return;
      var list = students(cls).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'tr'); });
      var data = { cls: cls.id, label: cls.name, grade: cls.grade || '', kids: list.map(function (s) { return { id: s.id, name: s.name, img: s.img }; }), away: absent, at: Date.now() };
      try { sessionStorage.setItem('eaa_karaoke_roster', JSON.stringify(data)); }
      catch (e) { data.kids.forEach(function (k) { k.img = ''; }); try { sessionStorage.setItem('eaa_karaoke_roster', JSON.stringify(data)); } catch (e2) { /* the page reads the class list itself */ } }
      location.href = 'karaoke-stage/index.html?cls=' + encodeURIComponent(cls.id);
    },
    setView: function (v) { if (root.BoardScenes) root.BoardScenes.setViewMode(v); if (root.renderCurrentView) root.renderCurrentView(); },
    toggleLessonMode: function () { setLessonMode(!lessonModeOn()); closeMenus(); if (root.renderCurrentView) root.renderCurrentView(); },
    setScene: function (v) { if (root.BoardScenes) root.BoardScenes.setPref(v); if (root.renderCurrentView) root.renderCurrentView(); },
    switchClass: function (id) { S().setActiveClass(id); stopTimer(); timer.left = timer.total; if (root.renderCurrentView) root.renderCurrentView(); },
    menu: function (id, ev) {
      if (ev) ev.stopPropagation();
      var old = document.getElementById('cb-pop'), same = old && old.dataset.id === id; closeMenus(); if (same) return;
      var st = S().getStudent ? S().getStudent(id) : null, name = st ? (window.EAAPupilName ? window.EAAPupilName(st) : (st.firstName || st.name || '')) : '';
      var lookItems = (root.EAA_HIDE_MONSTERS !== false)
        ? [['avatar', '👕 Avatar & Shop']]
        : [['avatar', '👗 Dress avatar'], ['monster', '🐾 Customize monster']];
      var items = [['profile', '👤 Profile'], ['history', '📜 XP history'], ['fix', '✏️ Correct XP'], ['skills', '🎯 Give XP for a skill']].concat(lookItems, [['edit', '⚙️ Edit student'], ['birthday', '🎂 Birthday today']]);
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
        if (what === 'profile' && root.openStudentDetail) root.openStudentDetail(id, 'overview');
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
    minus: function (id, n) {
      var st = S(); if (!st.giveXP || !discOn()) return;
      var pupil = st.getStudent && st.getStudent(id), res = st.giveXP(id, -n, 'Needs work (class board)', 'Teacher', { category: 'needs_work', icon: '⚠️' });
      var txId = res && (res.transaction && res.transaction.id || res.id);
      function paint() { var me = totals().filter(function (x) { return x.id === id; })[0], el = document.getElementById('cb-pt-' + id); if (me && el) el.textContent = me.xp.toLocaleString('en-US'); paintGoal(); }
      paint();
      var old = document.querySelector('.cb-toast'); if (old) old.remove();
      var t = document.createElement('div'); t.className = 'cb-toast'; t.innerHTML = '<span>⚠️ ' + esc(pupil && (window.EAAPupilName ? window.EAAPupilName(pupil) : (pupil.firstName || pupil.name)) || '') + ': −' + n + ' XP</span><button>Undo</button>';
      t.querySelector('button').onclick = function () { if (txId && st.voidXPTransaction) st.voidXPTransaction(txId, 'Undone right away'); t.remove(); paint(); };
      document.body.appendChild(t); setTimeout(function () { t.remove(); }, 7000);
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
      if (root.confirm && !root.confirm('Start a new monthly team race? Every team\'s THIS MONTH counter will reset to 0 (Total XP stays safe).')) return;
      st.resetMonthlyTeamRace();
      paintTeamScores();
      if (root.renderCurrentView) root.renderCurrentView();
      try { if (root.classSoundboard && root.classSoundboard.playQuietChime) root.classSoundboard.playQuietChime(); } catch (e) {}
    },
    awardTeam: function (groupId, n) {
      var st = S(); if (!st || !st.giveXP) return;
      var grp = st.getGroup ? st.getGroup(groupId) : null;
      if (!grp || !grp.studentIds || !grp.studentIds.length) return;
      n = Number(n) || amtNow();
      var w = whyNow();
      var targets = grp.studentIds.filter(function (id) { return !absent[id]; });
      if (!targets.length) targets = grp.studentIds.slice();
      var txIds = [];
      targets.forEach(function (id) {
        var res = st.giveXP(id, n, 'Team ' + grp.name + ': ' + w.t, 'Teacher', { category: 'team', icon: '🏆' });
        var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(id);
        if (tx) txIds.push(tx);
        var me = st.getStudent(id);
        var card = document.getElementById('cb-' + id);
        if (card) {
          var ptEl = document.getElementById('cb-pt-' + id);
          if (ptEl && me) ptEl.textContent = (Number(me.xp) || 0).toLocaleString('en-US');
          var b = document.createElement('div'); b.className = 'cb-burst'; b.textContent = '+' + n + ' ⭐'; card.appendChild(b); setTimeout(function () { b.remove(); }, 1000);
          var img = card.querySelector('.cb-mon'); if (img) { img.classList.remove('cb-bounce'); void img.offsetWidth; img.classList.add('cb-bounce'); }
          if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on()) { try { root.PupilAvatars.triggerEmotion(id, 'laugh', 2400); } catch (e) {} }
        }
      });
      awardHist.push({ txIds: txIds, ids: targets.slice(), label: 'team ' + grp.name, n: n });
      paintUndoBtn();
      try {
        if (root.classSoundboard && root.classSoundboard.playFanfare) root.classSoundboard.playFanfare();
        else if (root.classSoundboard && root.classSoundboard.playCoinReward) root.classSoundboard.playCoinReward();
      } catch (e) {}
      totals();
      var teamHd = document.getElementById('cb-team-header-' + groupId);
      if (teamHd) {
        var tb = document.createElement('div'); tb.className = 'cb-burst'; tb.style.fontSize = '1.8rem'; tb.textContent = '+' + (n * targets.length) + ' TEAM ⭐';
        teamHd.appendChild(tb); setTimeout(function () { tb.remove(); }, 1200);
      } else {
        showBoardToast('🏆 +' + n + ' XP to ' + grp.name + ' (' + w.t + ')', '↶ Undo', function () { api.undo(); });
      }
      paintGoal();
      paintClock();
    },
    awardClass: function () {
      var st = S(); if (!st || !st.giveXP || !viewCls) return;
      var presentList = st.getStudentsByClass(viewCls.id).filter(function (s) { return !absent[s.id]; });
      if (!presentList.length) return;
      var n = amtNow(), w = whyNow();
      if (root.confirm && !root.confirm('Give +' + n + ' XP (' + w.t + ') to all ' + presentList.length + ' pupils here today?')) return;
      var txIds = [], ids = [];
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
        var el = document.getElementById('cb-pt-' + s.id);
        if (el) el.textContent = s.xp.toLocaleString('en-US');
      });
      paintGoal();
      showBoardToast('🌟 +' + n + ' XP to whole class · ' + w.t, '↶ Undo', function () { api.undo(); });
    },
    undo: function () {
      var st = S();
      var last = awardHist.pop();
      paintUndoBtn();
      if (!st || !last || !last.txIds.length) {
        showBoardToast('Nothing to undo yet.');
        return;
      }
      last.txIds.forEach(function (txId) {
        try { if (st.voidXPTransaction) st.voidXPTransaction(txId, 'Undone on Class Board'); } catch (e) {}
      });
      var list = totals();
      list.forEach(function (s) {
        var el = document.getElementById('cb-pt-' + s.id);
        if (el) el.textContent = s.xp.toLocaleString('en-US');
      });
      paintGoal();
      showBoardToast('↩️ Undone: +' + last.n + ' XP (' + last.label + ')');
    },
    setWhy: function (k) {
      try { localStorage.setItem('cb_why', k); } catch (e) { /* ignore */ }
      [].forEach.call(document.querySelectorAll('.cb-why [data-why]'), function (b) { b.classList.toggle('on', b.getAttribute('data-why') === k); });
      [].forEach.call(document.querySelectorAll('.cb-addb'), function (b) { b.textContent = addLabel(); });
    },
    setAmt: function (n) {
      try { localStorage.setItem('cb_amt', String(n)); } catch (e) { /* ignore */ }
      [].forEach.call(document.querySelectorAll('.cb-why [data-amt]'), function (b) {
        var c = b.getAttribute('data-amt') === 'custom';
        b.classList.toggle('on', c ? AMTS.indexOf(n) < 0 : Number(b.getAttribute('data-amt')) === n);
        if (c) b.textContent = customLabel(n);
      });
      [].forEach.call(document.querySelectorAll('.cb-addb'), function (b) { b.textContent = addLabel(); });
    },
    customAmt: function () {
      var cur = amtNow();
      var v = prompt('How many points? (1–' + AMT_MAX + ')\nReason: ' + whyNow().t, AMTS.indexOf(cur) < 0 ? cur : 30);
      if (v === null) return;
      var n = parseInt(String(v).trim(), 10);
      if (!(n >= 1 && n <= AMT_MAX)) { alert('Please type a number from 1 to ' + AMT_MAX + '.'); return; }
      this.setAmt(n);
    },
    award: function (id, n) {
      var st = S(); if (!st.giveXP) return;
      var w = whyNow(); n = Number(n) || amtNow();
      var res = st.giveXP(id, n, w.t, 'Teacher', { category: 'positive', icon: w.e });
      var tx = (res && (res.transaction && res.transaction.id || res.id)) || lastTxFor(id);
      if (!pupilSound(id)) { try { root.classSoundboard && root.classSoundboard.playCoinReward && root.classSoundboard.playCoinReward(); } catch (e) { /* optional */ } }
      var list = totals(), me = list.filter(function (s) { return s.id === id; })[0];
      if (tx) { awardHist.push({ txIds: [tx], ids: [id], label: me ? me.name : 'pupil', n: n }); paintUndoBtn(); }
      var card = document.getElementById('cb-' + id);
      if (me && card) {
        document.getElementById('cb-pt-' + id).textContent = me.xp.toLocaleString('en-US');
        var b = document.createElement('div'); b.className = 'cb-burst'; b.textContent = '+' + n + ' ' + w.e; card.appendChild(b); setTimeout(function () { b.remove(); }, 1000);
        var img = card.querySelector('img.cb-mon') || card.querySelector('img'); if (img && me.img && img.getAttribute('src') !== me.img) img.src = me.img;   // monster may have evolved
        if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on() && me.pa) {
          try { root.PupilAvatars.triggerEmotion(id, 'laugh', 2400); } catch (e) {}
        } else {
          monMove(img, 'cheer');   // the drawn monster cheers for the award
        }
      }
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
      if (absent[id]) delete absent[id]; else absent[id] = true;
      saveAbsent(viewCls);
      var c = document.getElementById('cb-' + id); if (c) {
        c.classList.toggle('off', !!absent[id]);
        var attBtn = c.querySelector('.cb-att'); if (attBtn) attBtn.textContent = absent[id] ? 'Away' : '✓';
        var nm = c.querySelector('b.n'); nm.textContent = nm.textContent.replace(' · away', '') + (absent[id] ? ' · away' : '');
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
    pick: function () {
      if (pickBusy) return;
      var oldW = document.querySelector('.cb-win'); if (oldW) oldW.remove();
      var cards = [].slice.call(document.querySelectorAll('.cb-st:not(.off)'));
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
      pickBusy = true; var n = 0, steps = 14 + Math.floor(Math.random() * 6), prev = null;
      (function step() {
        if (prev) prev.classList.remove('pick');
        var c = (n + 1 >= steps) ? winner : cards[Math.floor(Math.random() * cards.length)];
        if (n + 1 < steps && cards.length > 1 && c === prev) c = cards[(cards.indexOf(c) + 1) % cards.length];
        c.classList.add('pick'); prev = c; n++;
        try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ }
        if (n < steps) return setTimeout(step, 55 + n * 8);
        setTimeout(function () {
          winner.classList.remove('pick'); pickBusy = false;
          var w = document.createElement('div'); w.className = 'cb-win';
          var ti = winner.querySelector('.cb-ti'), pl = winner.getAttribute('style') || '', avEl = winner.querySelector('img.cb-av'), monEl = winner.querySelector('img.cb-mon') || winner.querySelector('img');
          var winId = winner.dataset.id;
          w.innerHTML = '<div' + (pl ? ' style="' + esc(pl) + '"' : '') + '>' +
            (avEl ? '<img class="cb-win-av" src="' + esc(avEl.getAttribute('src')) + '" alt="">' : '') +
            '<img id="cb-win-main" src="' + esc(monEl.getAttribute('src')) + '" alt="">' +
            '<h2>' + esc(winner.querySelector('b.n').textContent.replace(' · away', '')) + '!</h2>' +
            (ti ? '<div class="cb-ti" style="font-size:1.2rem;margin:-4px auto 14px;display:inline-block;padding:3px 16px">' + esc(ti.textContent) + '</div><br>' : '') +
            '<div class="cb-wbtns">' +
              '<button type="button" id="cb-w-5">⭐ +5</button>' +
              '<button type="button" class="b10" id="cb-w-10">🌟 +10</button>' +
              '<button type="button" class="bnext" id="cb-w-next">🔄 Pick another</button>' +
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
          w.querySelector('#cb-w-10').onclick = function () { api.award(winId, 10); w.remove(); };
          w.querySelector('#cb-w-next').onclick = function () { w.remove(); api.pick(); };
          w.addEventListener('mousedown', function (e) { if (e.target === w) w.remove(); });
        }, 220);
      })();
    },
    pick2: function () {
      if (pickBusy) return;
      var oldW = document.querySelector('.cb-win'); if (oldW) oldW.remove();
      var cards = [].slice.call(document.querySelectorAll('.cb-st:not(.off)'));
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
      pickBusy = true; var n = 0, steps = 12, prev1 = null, prev2 = null;
      (function step() {
        if (prev1) prev1.classList.remove('pick');
        if (prev2) prev2.classList.remove('pick');
        var c1 = (n + 1 >= steps) ? first : cards[Math.floor(Math.random() * cards.length)];
        var c2 = (n + 1 >= steps) ? second : cards[(cards.indexOf(c1) + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length];
        c1.classList.add('pick'); c2.classList.add('pick'); prev1 = c1; prev2 = c2; n++;
        try { root.classSoundboard && root.classSoundboard.playCardFlip && root.classSoundboard.playCardFlip(); } catch (e) { /* optional */ }
        if (n < steps) return setTimeout(step, 60 + n * 8);
        setTimeout(function () {
          first.classList.remove('pick'); second.classList.remove('pick'); pickBusy = false;
          var w = document.createElement('div'); w.className = 'cb-win';
          var m1El = first.querySelector('img.cb-mon') || first.querySelector('img');
          var m2El = second.querySelector('img.cb-mon') || second.querySelector('img');
          var m1 = m1El.getAttribute('src');
          var m2 = m2El.getAttribute('src');
          var p1Av = m1El.classList.contains('pa-av'), p2Av = m2El.classList.contains('pa-av');
          var n1 = first.querySelector('b.n').textContent.replace(' · away', '');
          var n2 = second.querySelector('b.n').textContent.replace(' · away', '');
          var id1 = first.dataset.id, id2 = second.dataset.id;
          w.innerHTML = '<div>' +
            '<div class="cb-vs">' +
              '<div class="cb-fighter f1"><img id="cb-fmon-1" class="cb-fmon' + (p1Av ? ' pa-av' : '') + '" src="' + esc(m1) + '" alt=""><h2>' + esc(n1) + '</h2></div>' +
              '<div class="cb-vs-tag">⚔️ VS ⚔️</div>' +
              '<div class="cb-fighter f2"><img id="cb-fmon-2" class="cb-fmon' + (p2Av ? ' pa-av' : '') + '" src="' + esc(m2) + '" alt=""><h2>' + esc(n2) + '</h2></div>' +
            '</div>' +
            '<div class="cb-wbtns">' +
              '<button type="button" id="cb-w2-5">⭐ Award both +5</button>' +
              '<button type="button" class="b10" id="cb-w2-10">🌟 Award both +10</button>' +
              '<button type="button" class="bnext" id="cb-w2-next">🔄 Pick 2 more</button>' +
            '</div></div>';
          document.body.appendChild(w);
          if (root.PupilAvatars && root.PupilAvatars.on && root.PupilAvatars.on()) {
            try {
              if (p1Av) root.PupilAvatars.triggerEmotion(id1, 'laugh', 3200).then(function (u) { var e1 = document.getElementById('cb-fmon-1'); if (u && e1) e1.src = u; });
              if (p2Av) root.PupilAvatars.triggerEmotion(id2, 'wink', 3200).then(function (u) { var e2 = document.getElementById('cb-fmon-2'); if (u && e2) e2.src = u; });
            } catch (e) {}
          }
          try { root.classSoundboard && root.classSoundboard.playFanfare && root.classSoundboard.playFanfare(); } catch (e) { /* optional */ }
          w.querySelector('#cb-w2-5').onclick = function () { api.award(id1, 5); api.award(id2, 5); w.remove(); };
          w.querySelector('#cb-w2-10').onclick = function () { api.award(id1, 10); api.award(id2, 10); w.remove(); };
          w.querySelector('#cb-w2-next').onclick = function () { w.remove(); api.pick2(); };
          w.addEventListener('mousedown', function (e) { if (e.target === w) w.remove(); });
        }, 220);
      })();
    },
    full: function () {
      var el = document.getElementById('cb-root'); if (!el) return;
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
    },
    closePopups: function () {
      ['.cb-win', '.cb-grp', '.cb-gm', '#cb-pop', '.cb-flagm'].forEach(function (sel) {
        var el = document.querySelector(sel); if (el) el.remove();
      });
      var more = document.getElementById('cb-dock-more'); if (more) more.classList.remove('open');
    }
  };
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var hit = document.querySelector('.cb-win, .cb-grp, .cb-gm, #cb-pop, .cb-flagm');
    if (hit) { hit.remove(); return; }
    var more = document.getElementById('cb-dock-more');
    if (more && more.classList.contains('open')) more.classList.remove('open');
  });
  root.ClassBoard = api;
  root.renderClassBoardView = render;
})(typeof window !== 'undefined' ? window : this);
