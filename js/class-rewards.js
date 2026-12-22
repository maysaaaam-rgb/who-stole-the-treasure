/* Rewards Hall: the smartboard Podium & Badges view inside the unified Store & Podium Hub.
   Shows each pupil's monster, level badge (Star, Rocket, Crown), XP gem and coins, the top three on a podium, and the class party fund. */
(function (root) {
  'use strict';
  var ART = 'platform-art/';
  function S() { return root.schoolStore || root.store; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function avatarOf(p) {
    if (p && p.pa) return '';
    var M = root.MilestoneCeremony, u = (M && M.pictureOf ? M.pictureOf(p) : (M && (M.photos.get(p.id) || M.photos.get(p.name)))) || p.avatarUrl || '';
    return u ? '<img class="cr-av' + (M && M.isAvatar(u) ? ' is-cartoon' : '') + '" src="' + esc(u) + '" alt="" onerror="this.style.display=\'none\'">' : '';
  }
  function goldTitle(p) {
    var M = root.MilestoneCeremony, t = M && (M.titleFor(p.id) || M.titleFor(p.name));
    return t ? '<span class="cr-gold">🏅 ' + esc(t) + '</span>' : '';
  }
  function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }

  var TIERS = [
    { min: 5, pic: 'r_badge_crown', name: 'Crown', c: '#ef4444' },
    { min: 4, pic: 'r_badge_rocket', name: 'Rocket', c: '#8b5cf6' },
    { min: 1, pic: 'r_badge_star', name: 'Star', c: '#38bdf8' }
  ];
  function tierOf(level) { level = Number(level) || 1; for (var i = 0; i < TIERS.length; i++) if (level >= TIERS[i].min) return TIERS[i]; return TIERS[TIERS.length - 1]; }

  function pupils(cls) {
    var st = S(), CS = root.ClassroomStore, PA = root.PupilAvatars;
    return st.getStudentsByClass(cls.id).map(function (s) {
      var m = st.calculateMonsterState ? st.calculateMonsterState(s.id) : {}, prof = st.getMonsterProfile ? st.getMonsterProfile(s.id) : null, img = '';
      var hasPx = !!(PA && PA.pixarFor && PA.pixarFor(s.id));
      var hasPa = hasPx || !!(PA && PA.on && PA.on() && PA.has && PA.has(s.id));
      try {
        img = hasPx
          ? PA.pixarFor(s.id)
          : (hasPa && PA.portraitFor ? (PA.portraitFor(s.id) || '') : (hasPa && PA.imgFor ? (PA.imgFor(s.id) || '') : (root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(s, prof, m) : '')));
      } catch (e) { img = ''; }
      if (!img) { try { img = root.getStudentMonsterAvatarUrl ? root.getStudentMonsterAvatarUrl(s, prof, m) : ''; } catch (e0) { img = ''; } }
      var coins = 0; try { coins = CS && CS.balance ? CS.balance(s.id) : 0; } catch (e2) { coins = 0; }
      return { id: s.id, pa: hasPa, name: (window.EAAPupilName ? window.EAAPupilName(s) : (s.firstName || s.name || 'Student')), firstName: s.firstName, lastName: s.lastName, avatarUrl: s.avatarUrl, extraData: s.extraData, xp: Number(m.totalXP != null ? m.totalXP : s.xp) || 0, level: Number(m.currentLevel) || 1, img: img, coins: coins };
    }).sort(function (a, b) { return b.xp - a.xp; });
  }

  function css() {
    if (document.getElementById('cr-css')) return;
    var st = document.createElement('style'); st.id = 'cr-css';
    st.textContent = '' +
      '.cr{font-family:"Plus Jakarta Sans",Fredoka,Nunito,system-ui,sans-serif;color:#e5edff;max-width:1360px;margin:0 auto;padding:8px 14px 110px}' +
      '.cr-store-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:linear-gradient(135deg,#D9FF5B 0%,#86F79A 55%,#4EE5B2 100%);color:#141414;border:1.5px solid rgba(20,20,20,.12);border-radius:22px;padding:10px 16px;margin-bottom:14px;box-shadow:0 8px 24px rgba(15,23,42,.18)}' +
      '.cr-brand{display:flex;flex-direction:column;gap:1px;min-width:150px}.cr-eyebrow{font-size:.66rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#141414;opacity:.75}.cr-brand-row{display:flex;align-items:baseline;gap:8px}.cr-title{margin:0;font-size:1.32rem;font-weight:900;line-height:1.1;color:#141414}.cr-sub{font-size:.76rem;font-weight:800;color:#1F2937}' +
      '.cr-modes{display:flex;align-items:center;gap:5px;flex-wrap:wrap;background:rgba(255,255,255,.52);padding:4px;border-radius:999px;border:1px solid rgba(20,20,20,.1)}' +
      '.cr-mtab{display:inline-flex;align-items:center;gap:6px;font:inherit;font-weight:800;font-size:.82rem;min-height:36px;padding:0 13px;border-radius:999px;border:none;background:transparent;color:#141414;cursor:pointer;transition:transform .12s cubic-bezier(.175,.885,.32,1.275),background-color .12s ease;white-space:nowrap}' +
      '.cr-mtab:hover{background:rgba(255,255,255,.7)}.cr-mtab:active{transform:scale(.97)}.cr-mtab.on{background:#141414;color:#FFFFFF;box-shadow:0 3px 10px rgba(20,20,20,.22)}' +
      '.cr-top-r{display:flex;align-items:center;gap:7px;flex-wrap:wrap}' +
      '.cr-cgrp{display:flex;align-items:center;gap:3px;background:rgba(255,255,255,.55);padding:3px;border-radius:999px;border:1px solid rgba(20,20,20,.1)}' +
      '.cr-cbtn{font:inherit;font-weight:900;font-size:.76rem;min-height:32px;padding:0 10px;border-radius:999px;border:none;background:transparent;color:#141414;cursor:pointer;white-space:nowrap}' +
      '.cr-cbtn.on{background:#141414;color:#C8FF00}' +
      '.cr-xp-btn{display:inline-flex;align-items:center;gap:6px;font:inherit;font-weight:900;font-size:.82rem;min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid #141414;border-bottom:3px solid #000;background:#FFFFFF;color:#141414;cursor:pointer;white-space:nowrap;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}.cr-xp-btn:active{transform:translateY(2px);border-bottom-width:1px}' +
      '.cr-btn{font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;border:1.5px solid #26324a;border-bottom:4px solid #26324a;border-radius:13px;padding:9px 16px;background:rgba(15, 23, 42, 0.86);color:#e5edff;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}.cr-btn:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.cr-podium{display:flex;align-items:flex-end;justify-content:center;gap:2vw;margin:2vh 0 1.5vh;min-height:28vh}' +
      '.cr-pod{position:relative;display:flex;flex-direction:column;align-items:center;width:clamp(130px,19vw,210px);padding:1.2vh 1vw;border-radius:24px 24px 14px 14px;border:1.5px solid #26324a;border-bottom:6px solid #26324a;background:linear-gradient(180deg,rgba(15, 23, 42, 0.86),var(--c));box-shadow:0 8px 20px -8px rgba(37,36,43,.14)}' +
      '.cr-pod .mon{height:14.5vh;width:auto;object-fit:contain;filter:drop-shadow(0 .6vh .6vh rgba(0,0,0,.35));animation:crBob 3s ease-in-out infinite}.cr-pod .med{height:5.4vh;margin-top:-.8vh}.cr-pod .place{font-style:normal;font-weight:900;font-size:.82rem;letter-spacing:.04em;padding:3px 11px;border-radius:999px;background:rgba(15,23,42,.75);border:1px solid rgba(255,255,255,.2);color:#fde68a;margin-bottom:4px}.cr-pod .crown{height:4.4vh;margin-top:-2.8vh;margin-bottom:2px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4))}.cr-pod b{font-size:1.15rem;font-weight:800;color:#f8fafc;text-shadow:0 2px 6px rgba(0,0,0,.45)}.cr-pod .xp{display:flex;align-items:center;gap:6px;font-weight:800;font-size:1.05rem;color:#fde68a}.cr-pod .xp img{height:1.4em}' +
      '.cr-pod.p1{--c:rgba(120,53,15,.62);min-height:29vh;border-color:#F59E0B;border-bottom-color:#B45309;box-shadow:0 12px 28px -8px rgba(245,158,11,.28)}.cr-pod.p2{--c:rgba(76,29,149,.58);min-height:25vh;border-color:#8D75E6;border-bottom-color:#4C389E}.cr-pod.p3{--c:rgba(124,45,18,.58);min-height:22vh;border-color:#FB923C;border-bottom-color:#C2410C}' +
      '.cr-legend{display:flex;gap:2vw;justify-content:center;flex-wrap:wrap;margin:1vh 0 2vh;background:rgba(15, 23, 42, 0.86);border:1.5px solid #26324a;border-bottom:3px solid #26324a;border-radius:18px;padding:10px 18px}.cr-legend span{display:flex;align-items:center;gap:8px;font-weight:700;font-size:.95rem;color:#e5edff}.cr-legend img{height:4.2vh}' +
      '.cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:14px}' +
      '.cr-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 12px 16px;border:1.5px solid #26324a;border-bottom:5px solid #26324a;border-radius:20px;background:rgba(15, 23, 42, 0.86);cursor:pointer;font:inherit;color:#e5edff;box-shadow:0 4px 14px rgba(37,36,43,.06);transition:transform .12s cubic-bezier(.175,.885,.32,1.275),border-color .14s}' +
      '.cr-card:hover{transform:translateY(-3px);border-color:#6E56CF}.cr-card:active{transform:translateY(3px);border-bottom-width:1px}' +
      '.cr-card .mon{height:11.5vh;width:auto;max-width:90%;object-fit:contain;filter:drop-shadow(0 .6vh .6vh rgba(0,0,0,.2))}' +
      '.cr-card .bdg{position:absolute;left:8px;top:8px;height:8vh;width:auto;filter:drop-shadow(0 .3vh .3vh rgba(0,0,0,.22))}' +
      '.cr-card b.n{font-size:1.08rem;font-weight:800;color:#e5edff}.cr-card .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center}' +
      '.cr-pill{display:inline-flex;align-items:center;gap:5px;background:rgba(232, 153, 48, 0.18);border-radius:99px;padding:3px 10px 3px 6px;font-weight:800;font-size:.92rem;border:1.5px solid #26324a;color:#e5edff}.cr-pill img{height:1.35em}' +
      '.cr-fund{display:flex;align-items:center;gap:1.4vw;background:rgba(15, 23, 42, 0.86);border:1.5px solid #26324a;border-radius:20px;padding:14px 18px;margin-bottom:18px;border-bottom:5px solid #10b981;box-shadow:0 4px 14px rgba(37,36,43,.05)}.cr-fund img{height:9vh}.cr-fund .bar{flex:1;height:2.2vh;border-radius:99px;background:rgba(232, 166, 48, 0.18);overflow:hidden;margin-top:6px}.cr-fund .bar i{display:block;height:100%;background:linear-gradient(90deg,#6E56CF,#10b981);border-radius:99px}' +
      '.cr-av{position:absolute;right:8px;top:8px;width:7.5vh;height:7.5vh;min-width:48px;min-height:48px;border-radius:50%;object-fit:cover;border:2.5px solid #f59e0b;background:rgba(15, 23, 42, 0.86);box-shadow:0 3px 8px rgba(0,0,0,.2)}.cr-av.is-cartoon{object-fit:contain;background:rgba(232, 196, 48, 0.18)}.cr-big .cr-av-big{position:static;display:inline-block;width:16vh;height:16vh;margin:1vh 0 0}' +
      '.cr-gold{font-size:.74rem;font-weight:900;letter-spacing:.04em;padding:2px 10px;border-radius:99px;color:#f9ca94;background:linear-gradient(180deg,rgba(232, 210, 48, 0.18),#f59e0b);border-bottom:3px solid #b45309}' +
      '.cr-empty{text-align:center;font-size:1.1rem;padding:4vh;color:#94a3b8}' +
      '.cr-burst{position:fixed;inset:0;z-index:99999;background:rgba(37,36,43,.55);display:flex;align-items:center;justify-content:center;animation:crFade .25s}' +
      '.cr-big{background:rgba(15, 23, 42, 0.86);border-radius:30px;border:2px solid #26324a;border-bottom:7px solid #6E56CF;padding:3vh 4vw;text-align:center;font-family:"Plus Jakarta Sans",Fredoka,sans-serif;color:#e5edff;animation:crPop .45s cubic-bezier(.175,.885,.32,1.275)}.cr-big .mon{height:24vh;width:auto}.cr-big .bdg{height:12vh;width:auto}.cr-big h2{margin:.6vh 0;font-size:2.1rem;font-family:"Fraunces",Georgia,serif}.cr-big p{margin:0 0 1vh;font-size:1.2rem;font-weight:700;color:#cbd5e1}' +
      '@keyframes crBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-.8vh)}}@keyframes crFade{from{opacity:0}}@keyframes crPop{from{transform:scale(.4);opacity:0}}';
    document.head.appendChild(st);
  }
  function monsterImg(p, cls) { return p.img ? '<img class="' + cls + '" src="' + esc(p.img) + '" alt="" draggable="false">' : '<span class="' + cls + '" style="font-size:9vh">🐾</span>'; }

  function render(container) {
    css();
    var cls = S().getActiveClass(), list = pupils(cls), CS = root.ClassroomStore, fund = null;
    try { fund = CS && CS.fund ? CS.fund.get(cls.id) : null; } catch (e) { fund = null; }
    var totalXP = list.reduce(function (n, p) { return n + p.xp; }, 0), totalCoins = list.reduce(function (n, p) { return n + p.coins; }, 0);
    var top = list.slice(0, 3), order = top.length === 3 ? [top[1], top[0], top[2]] : top, cls3 = { 0: 'p1', 1: 'p2', 2: 'p3' };
    var rank = function (p) { return top.indexOf(p); };
    var pod = order.map(function (p) {
      var r = rank(p), medal = r === 0 ? 'r_trophy' : 'r_medal', place = ['1st', '2nd', '3rd'][r];
      return '<div class="cr-pod ' + cls3[r] + '">' + (r === 0 ? '<img class="crown" src="' + ART + 'r_badge_crown.webp" alt="">' : '') + avatarOf(p) + '<i class="place">' + place + '</i>' + monsterImg(p, 'mon') + '<img class="med" src="' + ART + medal + '.webp" alt=""><b>' + esc(p.name) + '</b><span class="xp"><img src="' + ART + 'r_xp_gem.webp" alt="">' + fmt(p.xp) + '</span></div>';
    }).join('');
    var fundHtml = fund && fund.goal ? '<div class="cr-fund"><img src="' + ART + 'r_chest.webp" alt=""><div style="flex:1"><b style="font-size:1.25rem;color:#e5edff">' + esc(fund.name || 'Class party') + '</b><div class="bar"><i style="width:' + Math.min(100, Math.round((fund.raised || 0) / fund.goal * 100)) + '%"></i></div></div><b style="font-size:1.4rem;color:#94f9da">' + fmt(fund.raised) + ' / ' + fmt(fund.goal) + ' 🪙</b></div>' : '';
    var ico = function (d) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var allClasses = (S().getClasses ? S().getClasses() : []) || [];
    var shortCls = function (c) { var m = String((c && c.name) || '').match(/\b([34][AB])\b/i); return m ? m[1].toUpperCase() : String((c && c.name) || '').replace(/^Grade\s*/i, '').slice(0, 6); };
    var clsSwitcher = allClasses.length > 1
      ? '<div class="cr-cgrp" role="group" aria-label="Switch Class">' +
          allClasses.map(function (c) {
            return '<button type="button" class="cr-cbtn' + (c.id === cls.id ? ' on' : '') + '" title="' + esc(c.name) + '" onclick="ClassRewards.switchClass(\'' + esc(c.id) + '\')">' + esc(shortCls(c)) + '</button>';
          }).join('') +
        '</div>'
      : '';
    var inClassMode = document.documentElement.classList.contains('class-mode');
    var storeTopBar = '<header class="cr-store-top">' +
      '<div class="cr-brand">' +
        '<span class="cr-eyebrow">ENGLISH ADVENTURE ACADEMY ★</span>' +
        '<div class="cr-brand-row"><h1 class="cr-title">Store</h1><span class="cr-sub">' + esc(cls.name) + ' · ' + fmt(totalXP) + ' XP · ' + fmt(totalCoins) + ' coins</span></div>' +
      '</div>' +
      '<nav class="cr-modes" role="tablist" aria-label="Shop Sections">' +
        '<button type="button" class="cr-mtab" onclick="if(window.ClassroomStore&&ClassroomStore.ui)ClassroomStore.ui.setMode(\'shop\');switchView(\'store-pupil\')">' + ico('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>') + '<span>Shop</span></button>' +
        '<button type="button" class="cr-mtab" onclick="if(window.ClassroomStore&&ClassroomStore.ui)ClassroomStore.ui.setMode(\'closet\');switchView(\'store-pupil\')">' + ico('<path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>') + '<span>My Closet</span></button>' +
        '<button type="button" class="cr-mtab" onclick="if(window.ClassroomStore&&ClassroomStore.ui)ClassroomStore.ui.setMode(\'prizes\');switchView(\'store-pupil\')">' + ico('<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/>') + '<span>Boxes</span></button>' +
        '<button type="button" class="cr-mtab" onclick="if(window.ClassroomStore&&ClassroomStore.ui)ClassroomStore.ui.setMode(\'passes\');switchView(\'store-pupil\')">' + ico('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>') + '<span>Class Passes</span></button>' +
        '<button type="button" class="cr-mtab on" aria-selected="true" onclick="switchView(\'rewards\')">' + ico('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/><path d="M4 22h16"/>') + '<span>Podium</span></button>' +
        (inClassMode ? '' : '<button type="button" class="cr-mtab" onclick="if(window.ClassroomStore&&ClassroomStore.ui)ClassroomStore.ui.setMode(\'teacher\');switchView(\'store-pupil\')">' + ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4"/>') + '<span>Teacher</span></button>') +
      '</nav>' +
      '<div class="cr-top-r">' +
        clsSwitcher +
        '<button type="button" class="cr-xp-btn" onclick="switchView(\'board\')">Give XP &rarr;</button>' +
      '</div>' +
    '</header>';
    container.innerHTML = '<div class="cr">' +
      storeTopBar +
      fundHtml +
      (list.length >= 1 ? '<div class="cr-podium">' + pod + '</div>' : '') +
      '<div class="cr-legend">' + TIERS.slice().reverse().map(function (t) { return '<span><img src="' + ART + t.pic + '.webp" alt="">' + t.name + (t.min > 1 ? ' · level ' + t.min + '+' : ' · levels 1-3') + '</span>'; }).join('') + '</div>' +
      '<div class="cr-grid">' + (list.length ? list.map(function (p) {
        var t = tierOf(p.level);
        return '<button type="button" class="cr-card" style="--c:' + t.c + '" onclick="ClassRewards.show(\'' + esc(p.id) + '\')"><img class="bdg" src="' + ART + t.pic + '.webp" alt="' + t.name + '">' + avatarOf(p) + monsterImg(p, 'mon') +
          '<b class="n">' + esc(p.name) + '</b>' + goldTitle(p) + '<div class="row"><span class="cr-pill"><img src="' + ART + 'r_xp_gem.webp" alt="">' + fmt(p.xp) + '</span><span class="cr-pill">🪙 ' + fmt(p.coins) + '</span></div></button>';
      }).join('') : '<p class="cr-empty">No pupils in this class yet.</p>') + '</div></div>';
  }

  var api = {
    switchClass: function (id) {
      if (!id || !S().setActiveClass) return;
      S().setActiveClass(id);
      if (root.renderCurrentView) root.renderCurrentView();
    },
    show: function (id) {
      var cls = S().getActiveClass(), p = pupils(cls).filter(function (x) { return x.id === id; })[0]; if (!p) return;
      var t = tierOf(p.level), w = document.createElement('div'); w.className = 'cr-burst';
      w.innerHTML = '<div class="cr-big">' + monsterImg(p, 'mon') + '<br><img class="bdg" src="' + ART + t.pic + '.webp" alt="">' + avatarOf(p).replace('class="cr-av', 'class="cr-av cr-av-big') + '<h2>' + esc(p.name) + '</h2><p>' + t.name + ' · level ' + p.level + '</p><p><img src="' + ART + 'r_xp_gem.webp" alt="" style="height:1.4em;vertical-align:middle"> ' + fmt(p.xp) + ' XP &nbsp; 🪙 ' + fmt(p.coins) + '</p>' + (root.EAA_ILLUSTRATED_MONSTERS === true ? '<button type="button" class="cr-btn" style="margin-top:6px" onclick="this.closest(\'.cr-burst\').remove();MonsterCloset.open(\'' + esc(p.id) + '\')">👗 Dress up</button>' : '') + '</div>';
      function closeBurst() { document.removeEventListener('keydown', onEsc); if (w.parentNode) w.remove(); }
      function onEsc(ev) { if (ev.key === 'Escape') closeBurst(); }
      document.addEventListener('keydown', onEsc);
      w.addEventListener('click', closeBurst); document.body.appendChild(w);
      try { root.classSoundboard && root.classSoundboard.playFanfare && root.classSoundboard.playFanfare(); } catch (e) { /* optional */ }
      try { if (root.speechSynthesis) { var u = new SpeechSynthesisUtterance('Well done, ' + p.name + '!'); u.rate = 0.88; u.pitch = 1.05; u.lang = 'en-US'; root.speechSynthesis.cancel(); root.speechSynthesis.speak(u); } } catch (e2) { /* optional */ }
      setTimeout(closeBurst, 6000);
    }
  };
  root.ClassRewards = api; root.renderRewardsHall = render;
})(typeof window !== 'undefined' ? window : this);
