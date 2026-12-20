/**
 * ENGLISH ADVENTURE ACADEMY — UNITS 1–6 JOURNEY LIBRARY (js/journey-library.js)
 *
 * Clean, curated Semester-1 Review Library replacing the 145-item clutter shelf
 * (while keeping every legacy file intact on disk and accessible via the
 * optional "Archive (145)" toggle or "Lesson Plans" tab).
 *
 * Three crystal-clear lanes per unit (Grade 3 Global Readings 2 & Grade 4 Global Readings 3):
 *   1. Classroom Show  -> studio/index.html?unit=<id>
 *   2. Real Unit Game  -> games/gaudi-studio/ | games/little-chef/ | games/unit-lab/
 *   3. Home Mission    -> studio/home.html?unit=<id> (+ 1-tap Copy Home Link)
 *
 * Lantern Shell Palette (#FAF6EE, #FFFFFF, #E4D6BA, #C99A3B, #1F8A8A, #3B2A1A),
 * geometric stroke SVG chrome icons (zero raw emoji buttons), tactile 5px 3D buttons.
 */
(function (root) {
  'use strict';

  var GRADE_KEY = 'eaa_journey_grade_v1';
  var MODE_KEY = 'eaa_journey_mode_v1';
  var TRICKY_KEY = 'eaa_home_tricky_words_v1';

  var state = {
    grade: 3,
    mode: 'journey', // 'journey' | 'archive'
    archiveTab: 'plans',
    copiedId: ''
  };

  /* Crisp geometric 1.8px stroke SVG UI icons (zero emoji chrome) */
  var ICO = {
    show: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><polygon points="10 7.5 15 10 10 12.5" fill="currentColor" stroke="none"/></svg>',
    game: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    plans: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>',
    lantern: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v2h4V3"/><rect x="6" y="5" width="12" height="13" rx="5"/><path d="M12 8v7M9 21h6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function detectActiveGrade() {
    try {
      var st = root.schoolStore || root.store;
      var cls = st && st.getActiveClass && st.getActiveClass();
      if (cls) {
        var m = /([34])/.exec((cls.name || '') + ' ' + (cls.id || ''));
        if (m) return Number(m[1]);
      }
    } catch (e) {}
    try {
      var saved = Number(localStorage.getItem(GRADE_KEY));
      if (saved === 3 || saved === 4) return saved;
    } catch (e2) {}
    return 3;
  }

  function getTrickyWords() {
    try {
      var raw = localStorage.getItem(TRICKY_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function buildAbsoluteHomeUrl(unitId) {
    try {
      var base = String(root.location.href || '').split('#')[0].split('?')[0];
      if (!/\/$/.test(base)) base = base.replace(/[^/]*$/, '');
      return base + 'studio/home.html?unit=' + encodeURIComponent(unitId);
    } catch (e) {
      return 'studio/home.html?unit=' + encodeURIComponent(unitId);
    }
  }

  function copyHomeLink(unitId) {
    var url = buildAbsoluteHomeUrl(unitId);
    var done = function () {
      state.copiedId = unitId;
      var host = document.getElementById('app-view-container');
      if (host && state.mode === 'journey') renderJourneyLibrary(host);
      setTimeout(function () {
        if (state.copiedId === unitId) {
          state.copiedId = '';
          var h = document.getElementById('app-view-container');
          if (h && state.mode === 'journey') renderJourneyLibrary(h);
        }
      }, 2200);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url, done); });
        return;
      }
    } catch (e) {}
    fallbackCopy(url, done);
  }

  function fallbackCopy(text, cb) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      cb();
    } catch (e) {
      if (root.prompt) root.prompt('Copy this Home Mission link:', text);
    }
  }

  var CSS =
    '.jl{max-width:1280px;margin:0 auto;padding:6px 6px 36px;font-family:Nunito,"Segoe UI",system-ui,sans-serif;color:#3B2A1A}' +
    '.jl-hero{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:18px;align-items:center;background:#FFFFFF;border:2px solid #E4D6BA;border-bottom:5px solid #C99A3B;border-radius:24px;padding:18px 20px;box-shadow:0 10px 28px rgba(59,42,26,.08);overflow:hidden}' +
    '.jl-hero-copy{display:flex;flex-direction:column;gap:10px;z-index:1}' +
    '.jl-eyebrow{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;background:#FFF4D4;color:#8A5A1E;border:1.5px solid #E4D6BA;border-radius:999px;padding:4px 12px;font-size:.78rem;font-weight:900;letter-spacing:.03em;text-transform:uppercase}' +
    '.jl-hero h1{margin:0;font-size:clamp(1.38rem,2.3vw,1.92rem);line-height:1.18;font-weight:900;color:#2B1D12}' +
    '.jl-hero p{margin:0;font-size:.94rem;line-height:1.45;color:#5C4A38;max-width:58ch}' +
    '.jl-hero-art{position:relative;border-radius:18px;overflow:hidden;border:2px solid #E4D6BA;aspect-ratio:16/9;background:#E8F4FA;box-shadow:0 6px 18px rgba(59,42,26,.1)}' +
    '.jl-hero-art img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.jl-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:16px 0 14px}' +
    '.jl-grades{display:inline-flex;gap:8px;background:#F3EAD7;padding:5px;border-radius:16px;border:1.5px solid #E4D6BA}' +
    '.jl-gbtn{display:inline-flex;align-items:center;gap:8px;border:2px solid transparent;border-bottom:4px solid transparent;background:transparent;color:#5C4A38;border-radius:12px;padding:9px 18px;font:900 .94rem inherit;cursor:pointer;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),background-color .14s}' +
    '.jl-gbtn small{font-size:.74rem;font-weight:800;opacity:.82}' +
    '.jl-gbtn.on{background:#1F8A8A;color:#FFFFFF;border-color:#0F5257;border-bottom-color:#0B3D40;box-shadow:0 4px 12px rgba(15,82,87,.22)}' +
    '.jl-gbtn:active{transform:translateY(2px)}' +
    '.jl-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.jl-pill{display:inline-flex;align-items:center;gap:7px;background:#FFFFFF;color:#3B2A1A;border:1.5px solid #E4D6BA;border-bottom:4px solid #C99A3B;border-radius:13px;padding:8px 14px;font:800 .86rem inherit;cursor:pointer;text-decoration:none;transition:transform .14s cubic-bezier(.175,.885,.32,1.275)}' +
    '.jl-pill:hover{transform:translateY(-2px);background:#FFFBF2}' +
    '.jl-pill:active{transform:translateY(2px);border-bottom-width:2px}' +
    '.jl-pill.teal{background:#E3F1EE;color:#0F5257;border-color:#9AD0C8;border-bottom-color:#1F8A8A}' +
    '.jl-radar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#FFF9EA;border:1.5px solid #E4D6BA;border-radius:16px;padding:10px 14px;margin-bottom:14px;font-size:.86rem;color:#5C4A38}' +
    '.jl-radar b{color:#3B2A1A;display:inline-flex;align-items:center;gap:6px}' +
    '.jl-wchip{background:#FFFFFF;border:1.5px solid #F4B860;border-radius:999px;padding:3px 10px;font-weight:800;color:#8A5A1E;font-size:.8rem;font-variant-numeric:tabular-nums}' +
    '.jl-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}' +
    '.jl-card{display:flex;flex-direction:column;background:#FFFFFF;border:2px solid #E4D6BA;border-bottom:6px solid var(--u-dark,#C99A3B);border-radius:22px;overflow:hidden;box-shadow:0 8px 22px rgba(59,42,26,.07);transition:transform .16s cubic-bezier(.175,.885,.32,1.275)}' +
    '.jl-card:hover{transform:translateY(-3px)}' +
    '.jl-card.is-new{border-color:#C99A3B;box-shadow:0 12px 28px rgba(201,154,59,.2)}' +
    '.jl-pic{position:relative;aspect-ratio:16/9;background:#EEF6FA;overflow:hidden}' +
    '.jl-pic img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.jl-pic-grad{position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,18,12,.06) 35%,rgba(25,18,12,.72) 100%)}' +
    '.jl-badge-row{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;gap:6px}' +
    '.jl-ubadge{background:var(--u-accent,#1F8A8A);color:#FFFFFF;border-radius:999px;padding:4px 11px;font-size:.76rem;font-weight:900;letter-spacing:.02em;box-shadow:0 3px 8px rgba(0,0,0,.22);font-variant-numeric:tabular-nums}' +
    '.jl-newtag{background:#FFB320;color:#2B1D12;border-radius:999px;padding:4px 10px;font-size:.72rem;font-weight:900;letter-spacing:.03em;text-transform:uppercase;box-shadow:0 3px 8px rgba(0,0,0,.2)}' +
    '.jl-pic-title{position:absolute;left:12px;right:12px;bottom:10px;color:#FFFFFF !important}' +
    '.jl-card-title{margin:0;font-size:1.18rem;line-height:1.2;font-weight:900;color:#FFFFFF !important;text-shadow:0 2px 6px rgba(0,0,0,.65)}' +
    '.jl-pic-title span{display:block;font-size:.8rem;font-weight:700;opacity:.94;margin-top:2px;text-shadow:0 1px 4px rgba(0,0,0,.45)}' +
    '.jl-body{display:flex;flex-direction:column;gap:9px;padding:13px 14px 14px;flex:1}' +
    '.jl-bq{margin:0;font-size:.88rem;font-weight:800;color:#3B2A1A;line-height:1.35}' +
    '.jl-tags{display:flex;flex-wrap:wrap;gap:6px}' +
    '.jl-tag{background:#FAF6EE;border:1px solid #E4D6BA;border-radius:8px;padding:3px 8px;font-size:.74rem;font-weight:800;color:#5C4A38}' +
    '.jl-tag.ph{background:#E3F1EE;border-color:#9AD0C8;color:#0F5257}' +
    '.jl-lanes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto;padding-top:4px}' +
    '.jl-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:8px 10px;border-radius:14px;font:900 .84rem inherit;text-decoration:none;cursor:pointer;border:1.5px solid transparent;border-bottom:5px solid transparent;transition:transform .14s cubic-bezier(.175,.885,.32,1.275),opacity .14s}' +
    '.jl-btn:active{transform:translateY(3px);border-bottom-width:2px}' +
    '.jl-btn.show{grid-column:1/-1;background:#1F8A8A;color:#FFFFFF;border-color:#0F5257;border-bottom-color:#0B3D40}' +
    '.jl-btn.game{background:#FF5FA2;color:#FFFFFF;border-color:#D83B7E;border-bottom-color:#A8245E}' +
    '.jl-btn.home{background:#FFF4D4;color:#3B2A1A;border-color:#E4C068;border-bottom-color:#C99A3B}' +
    '.jl-home-row{display:flex;gap:6px}' +
    '.jl-home-row .jl-btn.home{flex:1}' +
    '.jl-copy{flex:none;width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:14px;background:#FAF6EE;color:#5C4A38;border:1.5px solid #E4D6BA;border-bottom:5px solid #C99A3B;cursor:pointer;transition:transform .14s cubic-bezier(.175,.885,.32,1.275)}' +
    '.jl-copy.ok{background:#2FC58A;color:#FFFFFF;border-color:#1A9464;border-bottom-color:#136E4A}' +
    '.jl-copy:active{transform:translateY(3px);border-bottom-width:2px}' +
    '.jl-arch-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#FFF9EA;border:1.5px solid #E4D6BA;border-radius:16px;padding:10px 14px;margin-bottom:14px}' +
    '@media(max-width:1080px){.jl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.jl-hero{grid-template-columns:1fr}}' +
    '@media(max-width:680px){.jl-grid{grid-template-columns:1fr}.jl-bar{flex-direction:column;align-items:stretch}.jl-grades{width:100%}.jl-gbtn{flex:1;justify-content:center}}';

  function ensureCss() {
    if (!document.getElementById('jl-css')) {
      var st = document.createElement('style');
      st.id = 'jl-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
  }

  function renderUnitCard(u) {
    var isNew = u.unit === 6;
    var copied = state.copiedId === u.id;
    var rNames = (u.readings || []).map(function (r) { return r.title; }).join(' + ');
    return '<article class="jl-card' + (isNew ? ' is-new' : '') + '" style="--u-accent:' + esc(u.accent) + ';--u-dark:' + esc(u.accentDark) + '">' +
      '<div class="jl-pic">' +
        '<img src="' + esc(u.cover) + '" alt="' + esc(u.title) + '" loading="lazy" decoding="async">' +
        '<div class="jl-pic-grad"></div>' +
        '<div class="jl-badge-row">' +
          '<span class="jl-ubadge">Unit ' + u.unit + ' · ' + esc(u.pages) + '</span>' +
          (isNew ? '<span class="jl-newtag">Unit 6 New</span>' : '') +
        '</div>' +
        '<div class="jl-pic-title"><div class="jl-card-title">' + esc(u.title) + '</div><span>' + esc(rNames) + '</span></div>' +
      '</div>' +
      '<div class="jl-body">' +
        '<p class="jl-bq">' + esc(u.bigQuestion) + '</p>' +
        '<div class="jl-tags">' +
          '<span class="jl-tag">' + esc(u.skill) + '</span>' +
          '<span class="jl-tag ph">Phonics: ' + esc(u.phonics && u.phonics.label || '') + '</span>' +
        '</div>' +
        '<div class="jl-lanes">' +
          '<a class="jl-btn show" href="studio/index.html?unit=' + encodeURIComponent(u.id) + '">' + ICO.show + '<span>Classroom Show</span></a>' +
          '<a class="jl-btn game" href="' + esc(u.realGame && u.realGame.route || 'games/unit-lab/index.html') + '" title="' + esc(u.realGame && u.realGame.title || 'Play Real Game') + '">' + ICO.game + '<span>Play Game</span></a>' +
          '<div class="jl-home-row">' +
            '<a class="jl-btn home" href="studio/home.html?unit=' + encodeURIComponent(u.id) + '">' + ICO.home + '<span>Home</span></a>' +
            '<button type="button" class="jl-copy' + (copied ? ' ok' : '') + '" data-copy-home="' + esc(u.id) + '" title="' + (copied ? 'Home link copied!' : 'Copy Home Mission link for parents') + '" aria-label="Copy Home Mission link">' + (copied ? ICO.check : ICO.copy) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderTrickyRadar(grade) {
    var words = getTrickyWords().filter(function (w) {
      return !w.grade || Number(w.grade) === Number(grade);
    });
    if (!words.length) return '';
    var top = words.slice().sort(function (a, b) { return (b.count || 1) - (a.count || 1); }).slice(0, 8);
    return '<div class="jl-radar">' +
      '<b>' + ICO.mic + ' Home Read-Along Tricky Words (Grade ' + grade + '):</b>' +
      top.map(function (w) {
        return '<span class="jl-wchip">' + esc(w.word) + ' &times;' + (w.count || 1) + '</span>';
      }).join('') +
    '</div>';
  }

  function renderArchive(container) {
    ensureCss();
    container.innerHTML = '<div class="jl">' +
      '<div class="jl-arch-top">' +
        '<button type="button" class="jl-pill teal" id="jl-back-journey">' + ICO.back + '<span>Back to Units 1–6 Journey Map</span></button>' +
        '<span style="font-weight:800;font-size:.88rem;color:#5C4A38">All 145 legacy files &amp; printable Word/PDF plans stay safely stored here.</span>' +
      '</div>' +
      '<div id="jl-archive-host"></div>' +
    '</div>';
    var backBtn = container.querySelector('#jl-back-journey');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        state.mode = 'journey';
        try { localStorage.setItem(MODE_KEY, 'journey'); } catch (e) {}
        renderJourneyLibrary(container);
      });
    }
    var host = container.querySelector('#jl-archive-host');
    if (host) {
      if (root.LibraryShelf && root.LibraryShelf.setTab && state.archiveTab) {
        root.LibraryShelf.setTab(state.archiveTab);
      }
      if (origShelfRender) {
        origShelfRender(host);
      } else if (root.LibraryController && typeof root.LibraryController.render === 'function' && root.LibraryController.render !== renderJourneyLibrary) {
        root.LibraryController.render(host);
      }
    }
  }

  function renderJourneyLibrary(container) {
    if (!container) return;
    ensureCss();
    if (state.mode === 'archive') {
      renderArchive(container);
      return;
    }

    var unitsApi = root.EAAStudioUnits;
    if (!unitsApi || typeof unitsApi.byGrade !== 'function') {
      renderArchive(container);
      return;
    }

    if (!state._gradeChosen) {
      state.grade = detectActiveGrade();
    }
    var units = unitsApi.byGrade(state.grade);
    var bookName = state.grade === 4 ? 'Global Readings 3 (Grade 4)' : 'Global Readings 2 (Grade 3)';

    container.innerHTML = '<div class="jl">' +
      '<section class="jl-hero">' +
        '<div class="jl-hero-copy">' +
          '<span class="jl-eyebrow">' + ICO.spark + ' Semester 1 Review · Units 1 to 6</span>' +
          '<h1>Living Literacy Studio &amp; Real Games</h1>' +
          '<p>Every unit in <b>' + esc(bookName) + '</b> has 3 clean lanes: an interactive <b>Classroom Show</b>, a real hands-on <b>Unit Game</b> (build, cook, sculpt, mix), and a phone-first <b>Home Read-Along Mission</b>.</p>' +
        '</div>' +
        '<div class="jl-hero-art">' +
          '<img src="studio/art/journey_banner.webp" alt="Units 1 to 6 Adventure Map" decoding="async">' +
        '</div>' +
      '</section>' +

      '<div class="jl-bar">' +
        '<div class="jl-grades" role="tablist" aria-label="Choose grade">' +
          '<button type="button" class="jl-gbtn' + (state.grade === 3 ? ' on' : '') + '" data-grade="3" role="tab" aria-selected="' + (state.grade === 3 ? 'true' : 'false') + '">Grade 3 <small>Global Readings 2</small></button>' +
          '<button type="button" class="jl-gbtn' + (state.grade === 4 ? ' on' : '') + '" data-grade="4" role="tab" aria-selected="' + (state.grade === 4 ? 'true' : 'false') + '">Grade 4 <small>Global Readings 3</small></button>' +
        '</div>' +
        '<div class="jl-tools">' +
          '<a class="jl-pill teal" href="season2/floor.html">' + ICO.lantern + '<span>Lantern Floor</span></a>' +
          '<button type="button" class="jl-pill" id="jl-open-plans">' + ICO.plans + '<span>Lesson Plans</span></button>' +
          '<button type="button" class="jl-pill" id="jl-open-archive">' + ICO.archive + '<span>Archive (145)</span></button>' +
        '</div>' +
      '</div>' +

      renderTrickyRadar(state.grade) +

      '<div class="jl-grid">' + units.map(renderUnitCard).join('') + '</div>' +
    '</div>';

    [].forEach.call(container.querySelectorAll('.jl-gbtn'), function (btn) {
      btn.addEventListener('click', function () {
        state.grade = Number(btn.getAttribute('data-grade')) === 4 ? 4 : 3;
        state._gradeChosen = true;
        try { localStorage.setItem(GRADE_KEY, String(state.grade)); } catch (e) {}
        renderJourneyLibrary(container);
      });
    });

    [].forEach.call(container.querySelectorAll('[data-copy-home]'), function (btn) {
      btn.addEventListener('click', function () {
        copyHomeLink(btn.getAttribute('data-copy-home'));
      });
    });

    var plansBtn = container.querySelector('#jl-open-plans');
    if (plansBtn) {
      plansBtn.addEventListener('click', function () {
        state.mode = 'archive';
        state.archiveTab = 'plans';
        renderArchive(container);
      });
    }

    var archBtn = container.querySelector('#jl-open-archive');
    if (archBtn) {
      archBtn.addEventListener('click', function () {
        state.mode = 'archive';
        state.archiveTab = 'week';
        renderArchive(container);
      });
    }
  }

  /* Register clean view override across both PlatformViews.library AND LibraryController.render */
  var origShelfRender = null;
  root.PlatformViews = root.PlatformViews || {};
  root.PlatformViews.library = renderJourneyLibrary;

  function installJourneyHook() {
    if (root.LibraryShelf && root.LibraryShelf.install) {
      try { root.LibraryShelf.install(); } catch (e) {}
    }
    var lc = root.LibraryController;
    if (lc && !lc.__journeyInstalled) {
      origShelfRender = lc.render.bind(lc);
      lc.render = renderJourneyLibrary;
      lc.__journeyInstalled = true;
    }
    if (root.LibraryShelf && !root.LibraryShelf.__journeyPatched) {
      var origOpen = root.LibraryShelf.openTab;
      root.LibraryShelf.openTab = function (t) {
        state.mode = 'archive';
        state.archiveTab = t || 'plans';
        if (origOpen) origOpen(t);
      };
      root.LibraryShelf.__journeyPatched = true;
    }
  }

  root.EAAJourneyLibrary = {
    render: renderJourneyLibrary,
    openJourney: function (grade) {
      if (grade === 3 || grade === 4) { state.grade = grade; state._gradeChosen = true; }
      state.mode = 'journey';
      if (root.switchView) root.switchView('library');
    },
    openArchive: function (tabName) {
      state.mode = 'archive';
      state.archiveTab = tabName || 'week';
      if (root.switchView) root.switchView('library');
    },
    buildAbsoluteHomeUrl: buildAbsoluteHomeUrl
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installJourneyHook, { once: true });
  } else {
    installJourneyHook();
  }
  root.addEventListener('load', installJourneyHook, { once: true });
  document.addEventListener('eaa:ready', installJourneyHook, { once: true });
})(typeof window !== 'undefined' ? window : globalThis);
