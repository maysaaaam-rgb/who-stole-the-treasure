/* ==========================================================================
   Luna 5.0 — Physical Interactive 2D Choreographer & Adaptive Classroom Guide
   - Full 2D viewport walk & run engine (walk 185 px/s @ 1.0x, run 340 px/s @
     1.55x with dynamic forward lean & footstep dust puffs, zero scaleX squish)
   - Physical DOM element interaction: runs beside/beneath any visible button,
     timer, team pill, or pupil card and plays a tactile golden press ring +
     spring depress pulse + soft studio tap pop directly on the target
   - Fair Pupil Picker 5.0: runs directly to visible pupil tiles on Give XP /
     Class Board, OR spawns a compact Pupil Stage Strip on blank Smart Board /
     Lesson screens, scans across cards, physically taps the chosen kid, jumps,
     and offers 1-tap +5 XP before stepping back cleanly to her grounded edge
   - Smart Timer Awareness, Team Score Celebrations, Focus Mode, Star Author
     Fast-Finisher Challenges, and live EAALunaBrain Gemini context injection
   - All 12 VP9-Alpha .webm poses (WebP fallback) with zero-blink cross-fade
   ========================================================================== */
(function (root) {
  'use strict';

  var SLEEP_KEY = 'eaa_luna_sleep_v1';
  var SIDE_KEY  = 'eaa_luna_side_v1';
  var FOCUS_KEY = 'eaa_luna_focus_v1';
  var PIN_KEY   = 'smartboard.pin';

  var TEAMS = [
    { key: 'pink',   idx: 0, name: 'Pink · Emberwing',    col: '#ff5fa2' },
    { key: 'blue',   idx: 1, name: 'Blue · Aquafind',     col: '#4f9dff' },
    { key: 'yellow', idx: 2, name: 'Yellow · Sparktail',  col: '#ffb320' },
    { key: 'green',  idx: 3, name: 'Green · Florasprout', col: '#2fc58a' }
  ];
  var TEAM_BY_KEY = {};
  TEAMS.forEach(function (t) { TEAM_BY_KEY[t.key] = t; TEAM_BY_KEY[String(t.idx)] = t; });

  var DEMO_KIDS = [
    { id: 'demo-1', name: 'Explorer 1' },
    { id: 'demo-2', name: 'Explorer 2' },
    { id: 'demo-3', name: 'Explorer 3' },
    { id: 'demo-4', name: 'Explorer 4' }
  ];

  var FALLBACK_FAST_CHALLENGES = [
    '★★★ Star Author: Add "because..." to your best sentence!',
    '★★★ Star Author: Add one speech bubble of dialogue ("...")!',
    '★★★ Star Author: Draw and label 3 tiny details in your picture!',
    '★★★ Star Author: Write 1 more question using What, Where, or Who!'
  ];

  function depthPrefix() {
    var p = (location.pathname || '').replace(/\\/g, '/');
    if (/\/(smart-board|partner|season2|studio|calm-lessons|wednesday-30dec-lessons|tuesday-29dec-lessons)\//i.test(p)) return '../';
    if (/\/games\/[^/]+\//i.test(p)) return '../../';
    return '';
  }

  var PREFIX = depthPrefix();
  var BASE = PREFIX + 'assets/buddy/luna/';
  var PATH = (location.pathname || '').replace(/\\/g, '/');
  var IS_SMARTBOARD = /\/smart-board(\/|$)/i.test(PATH);
  var IS_LESSON = /\/(studio|calm-lessons|wednesday-30dec-lessons|tuesday-29dec-lessons)(\/|$)/i.test(PATH);
  var BOTTOM_OFFSET = IS_SMARTBOARD ? 114 : (IS_LESSON ? 76 : 0);

  function isGiveXpPage() {
    try { return !!(document.body && document.body.classList && document.body.classList.contains('eaa-v-board')); } catch (e) { return false; }
  }

  function getBaselineBottom() {
    if (IS_SMARTBOARD) return 114;
    var vh = Math.max(360, root.innerHeight || 768);
    if (IS_LESSON) {
      var lessonBars = ['#bar', '.sh-dock', '.botbar'];
      for (var i = 0; i < lessonBars.length; i++) {
        var lb = resolveElement(lessonBars[i]);
        if (lb && isElementVisible(lb)) {
          var lr = lb.getBoundingClientRect();
          if (lr && lr.top > vh * 0.5) return Math.max(76, Math.min(148, Math.ceil(vh - lr.top) + 8));
        }
      }
      return 76;
    }
    // Main platform (Class Island, Give XP, Today, Games, Shop): always clear #eaa-dock cleanly
    var dock = resolveElement('#eaa-dock') || resolveElement('.eaa-dock');
    if (dock && isElementVisible(dock)) {
      var dr = dock.getBoundingClientRect();
      if (dr && dr.top > vh * 0.5) {
        return Math.max(84, Math.min(140, Math.ceil(vh - dr.top) + 10));
      }
    }
    try {
      if (document.body && document.body.classList && (document.body.classList.contains('eaa-shell') || document.body.classList.contains('eaa-v-board'))) {
        return 84;
      }
    } catch (e) {}
    return BOTTOM_OFFSET;
  }

  var USE_WEBM = (function () {
    try {
      var v = document.createElement('video');
      return !!(v && v.canPlayType && v.canPlayType('video/webm; codecs="vp9"'));
    } catch (e) { return false; }
  })();

  var wrap = null, stageEl = null, spriteWrap = null, tiltWrap = null;
  var slotA = null, slotB = null, activeSlot = 0;
  var bubble = null, bubbleBody = null, menuRow = null, noiseMeterEl = null, wakeBtn = null, sparkLayer = null, dustLayer = null;
  var pupilStripEl = null, pupilStripTimer = 0;

  var edgeSide = 'right';
  var posX = 0.95;      // normalized 0..1 viewport X
  var curPx = 0;        // live viewport X center (px)
  var curPy = 0;        // live height UPWARD from grounded baseline BOTTOM_OFFSET (px, >= 0)
  var moveRaf = 0;
  var facing = 1;       // 1 = right/front, -1 = flipped left
  var motionMode = 'idle'; // 'idle' | 'walk' | 'run'
  var sleeping = false;
  var expanded = false;
  var focusMode = false;
  var curPose = 'idle';
  var actionSeq = 0;    // monotonic interaction token to cancel stale returns
  var busyTimer = 0, shrinkTimer = 0, beatTimer = 0, patrolTimer = 0, homeTimer = 0;
  var teamBag = [], kidBag = [], lastKidCls = '', fastIdx = 0;
  var lastTapAt = 0, lastDustAt = 0, lastTimerStartAt = 0, lastTeamCelebAt = 0, lastTeamCelebKey = '';
  var voiceAudio = null, tapActx = null;
  var dragging = false, dragMoved = false, dragStartX = 0, dragStartY = 0, dragOrigPx = 0, dragOrigPy = 0;
  var brainWired = false;
  var bubbleSideForce = ''; // '' | 'side-left' | 'side-right' | 'below'

  // Noise Watchdog state (100% local RMS decibel check)
  var quietWatchOn = false;
  var noiseStream = null, noiseActx = null, noiseAnalyser = null, noiseBuf = null, noiseRaf = 0;
  var loudSince = 0, wasAngry = false, lastNoiseAlert = 0;

  try {
    sleeping = localStorage.getItem(SLEEP_KEY) === '1';
    focusMode = localStorage.getItem(FOCUS_KEY) === '1';
    var svSide = localStorage.getItem(SIDE_KEY);
    if (svSide === 'left' || svSide === 'right') edgeSide = svSide;
    posX = edgeSide === 'left' ? 0.055 : 0.95;
  } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function isBoardLocked() {
    if (IS_SMARTBOARD || IS_LESSON) return false;
    try {
      if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('platform-locked')) return true;
    } catch (e) {}
    return root.__eaa_auth_unlocked === false;
  }

  function isExternalMediaPlaying() {
    try {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.isMediaPlaying === 'function') {
        if (root.EAALunaBrain.isMediaPlaying()) return true;
      }
    } catch (e) {}
    try {
      if (typeof document !== 'undefined' && document.querySelectorAll) {
        var media = document.querySelectorAll('audio, video');
        for (var i = 0; i < media.length; i++) {
          var m = media[i];
          if (!m || m.paused || m.ended || m.muted || m.volume === 0) continue;
          if (wrap && wrap.contains && wrap.contains(m)) continue;
          if (m.closest && m.closest('#eaaLunaWrap')) continue;
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected || typeof el.getBoundingClientRect !== 'function') return false;
    var r = el.getBoundingClientRect();
    if (!r || r.width < 6 || r.height < 6) return false;
    var vw = root.innerWidth || 1366, vh = root.innerHeight || 768;
    if (r.right < 0 || r.left > vw || r.bottom < 0 || r.top > vh) return false;
    try {
      var cs = root.getComputedStyle ? root.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0)) return false;
    } catch (e) {}
    return true;
  }

  function resolveElement(elOrSelector) {
    if (!elOrSelector) return null;
    if (typeof elOrSelector === 'string') {
      try {
        var list = document.querySelectorAll(elOrSelector);
        for (var i = 0; i < list.length; i++) {
          if (isElementVisible(list[i])) return list[i];
        }
        return list[0] || null;
      } catch (e) { return null; }
    }
    return elOrSelector.nodeType === 1 ? elOrSelector : null;
  }

  function injectStyles() {
    if (document.getElementById('eaaLunaCss')) return;
    var st = document.createElement('style');
    st.id = 'eaaLunaCss';
    st.textContent = [
      '#eaaLunaWrap{position:fixed;bottom:' + BOTTOM_OFFSET + 'px;left:0;z-index:' + (IS_SMARTBOARD ? '38' : '2450') + ';pointer-events:none;will-change:transform}',
      '#eaaLunaWrap.grounding{transition:transform .26s cubic-bezier(.22,1,.36,1)}',
      '#eaaLunaWrap.interacting{z-index:99992}',
      'html.platform-locked #eaaLunaWrap,html.platform-locked #eaaLunaWake{display:none!important}',
      'body.eaa-v-board #eaaLunaStage:not(.expanded) #eaaLunaSprite{width:96px;height:96px}',
      '@media (min-width:960px){body.eaa-sheet-full:not(.eaa-v-board) #eaaLunaStage:not(.expanded) #eaaLunaSprite{width:84px;height:84px}}',
      '.eaa-luna-scan{outline:3px solid rgba(31,138,138,.72)!important;outline-offset:2px!important;transition:outline .16s ease}',
      '.eaa-luna-spotlight{position:relative!important;z-index:25!important;outline:4px solid #F4B860!important;outline-offset:2px!important;box-shadow:0 0 0 8px rgba(244,184,96,.44),0 14px 30px rgba(244,184,96,.52)!important;transform:translateY(-3px) scale(1.03)!important;transition:box-shadow .22s ease,transform .22s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaWrap.asleep{opacity:0;pointer-events:none;transform:translate3d(var(--lx,92vw),130%,0)!important;transition:transform .32s ease,opacity .22s ease}',
      '#eaaLunaStage{position:relative;display:flex;flex-direction:column;align-items:center;pointer-events:none;user-select:none;-webkit-user-select:none}',
      '#eaaLunaShadow{position:absolute;bottom:3px;left:50%;width:66px;height:13px;border-radius:50%;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(28,20,12,.30) 0%,rgba(28,20,12,.09) 60%,transparent 78%);pointer-events:none;transition:width .24s ease,transform .26s ease,opacity .26s ease}',
      '#eaaLunaStage.expanded #eaaLunaShadow{width:96px;height:16px}',
      '#eaaLunaStage.jumping #eaaLunaShadow{transform:translateX(-50%) scale(.56);opacity:.42}',
      '#eaaLunaStage.focus-mode #eaaLunaAura{opacity:.38}',
      '#eaaLunaAura{position:absolute;bottom:22%;left:50%;width:96px;height:96px;border-radius:50%;transform:translateX(-50%);background:radial-gradient(circle,rgba(255,212,110,.24) 0%,rgba(31,138,138,.08) 55%,transparent 76%);pointer-events:none;transition:width .24s ease,height .24s ease,opacity .24s ease}',
      '#eaaLunaStage.expanded #eaaLunaAura{width:142px;height:142px}',
      '#eaaLunaStage.angry-glow #eaaLunaAura{background:radial-gradient(circle,rgba(255,107,107,.38) 0%,rgba(245,158,11,.15) 55%,transparent 76%)}',
      '#eaaLunaSprite{position:relative;width:clamp(104px,14vh,124px);height:clamp(104px,14vh,124px);pointer-events:auto;cursor:pointer;touch-action:none;transform-origin:50% 100%;will-change:transform;transition:width .24s cubic-bezier(.175,.885,.32,1.275),height .24s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaStage.expanded #eaaLunaSprite{width:clamp(146px,20vh,184px);height:clamp(146px,20vh,184px)}',
      '#eaaLunaTilt{position:absolute;inset:0;transform-origin:50% 92%;transform:rotate(var(--lean,0deg));transition:transform .16s ease;pointer-events:none}',
      '.eaa-luna-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom center;display:block;filter:drop-shadow(0 7px 14px rgba(24,18,12,.22));pointer-events:none;opacity:0;transform:scaleX(var(--dir,1));transition:opacity .16s ease}',
      '.eaa-luna-layer.on{opacity:1}',
      '#eaaLunaSteam{position:absolute;top:4%;right:14%;font-size:20px;opacity:0;pointer-events:none;transform:scale(.4);transition:opacity .16s,transform .2s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaStage.angry-glow #eaaLunaSteam{opacity:1;transform:scale(1.1);animation:lunaSteam .45s ease-in-out infinite alternate}',
      '@keyframes lunaSteam{from{transform:scale(1) rotate(-8deg)}to{transform:scale(1.22) rotate(8deg)}}',
      '#eaaLunaNoise{display:none;width:74px;height:7px;border-radius:99px;background:rgba(59,42,26,.14);border:1px solid rgba(255,255,255,.8);overflow:hidden;margin-top:2px;pointer-events:none}',
      '#eaaLunaNoise.on{display:block}',
      '#eaaLunaNoise i{display:block;height:100%;width:12%;border-radius:99px;background:#2FC58A;transition:width .1s linear,background .15s ease}',
      '#eaaLunaSprite.anim-jump{animation:lunaJumpArc .92s cubic-bezier(.22,1,.36,1) 1}',
      '@keyframes lunaJumpArc{0%,18%{transform:translate3d(0,0,0)}48%{transform:translate3d(0,-30px,0)}76%{transform:translate3d(0,-24px,0)}100%{transform:translate3d(0,0,0)}}',
      /* Footstep Dust Puffs */
      '#eaaLunaDust{position:absolute;inset:0;pointer-events:none;overflow:visible}',
      '.luna-dust{position:absolute;bottom:6px;left:50%;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle,#FFF8E7 0%,#F4D599 65%,rgba(244,184,96,0) 100%);opacity:.85;pointer-events:none;animation:lunaDust .44s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaDust{0%{opacity:.85;transform:translate3d(0,0,0) scale(.55)}100%{opacity:0;transform:translate3d(var(--ddx,-24px),var(--ddy,-10px),0) scale(1.65)}}',
      /* Speech Bubble & Smart Directional Placement */
      '#eaaLunaBubble{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;z-index:14;min-width:224px;max-width:296px;background:#FAF6EE;color:#3B2A1A;border:2.5px solid #1F8A8A;border-bottom:5px solid #0F5257;border-radius:20px;padding:10px 13px;font:800 0.88rem/1.32 "Nunito","Segoe UI",system-ui,sans-serif;text-align:center;box-shadow:0 12px 28px rgba(20,14,8,.24);transition:transform .2s cubic-bezier(.175,.885,.32,1.275),opacity .18s ease}',
      '#eaaLunaBubble.angry-b{border-color:#E05252;border-bottom-color:#991B1B;background:#FFF5F5}',
      '#eaaLunaBubble.on{opacity:1;transform:translateX(-50%) scale(1);pointer-events:auto}',
      '#eaaLunaBubble.side-left{bottom:12px;left:auto;right:calc(100% + 12px);transform:scale(.92)}',
      '#eaaLunaBubble.side-left.on{transform:scale(1)}',
      '#eaaLunaBubble.side-right{bottom:12px;left:calc(100% + 12px);right:auto;transform:scale(.92)}',
      '#eaaLunaBubble.side-right.on{transform:scale(1)}',
      '#eaaLunaBubble.side-top{top:4px;bottom:auto}',
      '#eaaLunaBubble.below{bottom:auto;top:calc(100% + 6px);left:50%;right:auto;transform:translateX(-50%) scale(.92)}',
      '#eaaLunaBubble.below.on{transform:translateX(-50%) scale(1)}',
      '#eaaLunaStage.jumping #eaaLunaBubble:not(.side-left):not(.side-right):not(.below){bottom:calc(100% + 36px)}',
      '.luna-kid-card{display:flex;align-items:center;justify-content:center;gap:9px;margin:4px 0 6px;padding:6px 10px;background:#FFF;border:2px solid #F4B860;border-radius:14px}',
      '.luna-kid-card img{width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #1F8A8A;background:#F4ECDC}',
      '.luna-act-row{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:7px}',
      '.luna-xp-btn{border:1.5px solid #167272;border-bottom:4px solid #0F5257;background:#1F8A8A;color:#FFF;border-radius:999px;padding:5px 12px;font:900 0.78rem "Nunito",sans-serif;cursor:pointer;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}',
      '.luna-xp-btn:active{transform:translateY(2px)}',
      '.luna-xp-btn.gold{background:#F4B860;border-color:#C9862A;border-bottom-color:#965D10;color:#3B2400}',
      '.luna-xp-btn.ghost{background:#FFF;border-color:#D4BF96;border-bottom-color:#B89F72;color:#3B2A1A}',
      '#eaaLunaMenu{display:none;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:8px;padding-top:7px;border-top:1.5px solid #E4D6BA}',
      '#eaaLunaBubble.with-menu #eaaLunaMenu{display:flex}',
      '#eaaLunaMenu button{border:1.5px solid #D4BF96;border-bottom:3px solid #B89F72;background:#FFF;color:#3B2A1A;border-radius:999px;padding:4px 8px;font:800 0.72rem "Nunito",system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .1s ease,background .14s ease}',
      '#eaaLunaMenu button:active{transform:translateY(2px)}',
      '#eaaLunaMenu button:hover,#eaaLunaMenu button.on{background:#1F8A8A;border-color:#0F5257;color:#FFF}',
      '#eaaLunaMenu button.mic-main{background:#E5F5F5;border-color:#1F8A8A;color:#0F5257;font-weight:900}',
      '#eaaLunaMenu button.mic-main.live{background:#FFE4EC;border-color:#E11D48;color:#9F1239}',
      '#eaaLunaWake{position:fixed;right:10px;bottom:' + (BOTTOM_OFFSET + 12) + 'px;z-index:99960;display:none;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:#FAF6EE;border:2px solid #1F8A8A;border-bottom:4px solid #0F5257;color:#0F5257;font:900 0.78rem "Nunito",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(20,14,8,.18)}',
      '#eaaLunaWake.on{display:inline-flex}',
      '#eaaLunaSparks{position:absolute;inset:-36px -20px 0 -20px;pointer-events:none;overflow:visible}',
      '.luna-sp{position:absolute;left:50%;top:42%;width:11px;height:11px;border-radius:50%;pointer-events:none;animation:lunaSpark .75s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaSpark{0%{opacity:1;transform:translate3d(0,0,0) scale(.4)}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) scale(1.2)}}',
      /* Tactile Target Press Animation & Expanding Golden Ring */
      '.eaa-luna-pressed{animation:lunaTargetPress .38s cubic-bezier(.175,.885,.32,1.275) 1!important}',
      '@keyframes lunaTargetPress{0%{transform:scale(1)}30%{transform:scale(.95)}68%{transform:scale(1.04)}100%{transform:scale(1)}}',
      '.eaa-luna-tap-ring{position:fixed;z-index:99994;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:4px solid var(--rc,#F4B860);box-shadow:0 0 0 3px rgba(255,255,255,.75),0 0 18px var(--rc,#F4B860);pointer-events:none;animation:lunaTapRing .62s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaTapRing{0%{opacity:1;transform:scale(.45)}100%{opacity:0;transform:scale(3.6)}}',
      '.eaa-luna-tap-sp{position:fixed;z-index:99995;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;pointer-events:none;animation:lunaSpark .64s cubic-bezier(.16,1,.3,1) forwards}',
      /* Floating Pupil Stage Strip (Case B on Smart Board / Lesson Screens) */
      '#eaaLunaPupilStrip{position:fixed;left:50%;top:clamp(68px,14vh,126px);transform:translateX(-50%) scale(.94);opacity:0;z-index:99982;width:min(640px,calc(100vw - 24px));background:rgba(250,246,238,.97);border:3px solid #1F8A8A;border-bottom:7px solid #0F5257;border-radius:24px;padding:12px 14px 14px;box-shadow:0 18px 42px rgba(20,14,8,.24);font-family:"Nunito","Segoe UI",system-ui,sans-serif;color:#3B2A1A;transition:opacity .22s ease,transform .24s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaPupilStrip.on{opacity:1;transform:translateX(-50%) scale(1)}',
      '.lps-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}',
      '.lps-tag{display:inline-flex;align-items:center;gap:6px;padding:3px 11px;border-radius:999px;background:#E5F5F5;color:#0F5257;font-size:.78rem;font-weight:900;letter-spacing:.03em;text-transform:uppercase}',
      '.lps-close{border:2px solid #E4D6BA;background:#FFF;color:#3B2A1A;width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer;line-height:1}',
      '.lps-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}',
      '@media (max-width:560px){.lps-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '.lps-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:11px 8px;background:#FFF;border:2.5px solid #E4D6BA;border-bottom:5px solid #C9B182;border-radius:18px;text-align:center;cursor:pointer;transition:transform .2s cubic-bezier(.175,.885,.32,1.275),border-color .18s ease,opacity .2s ease,box-shadow .2s ease}',
      '.lps-card.is-scan{border-color:#1F8A8A;box-shadow:0 0 0 4px rgba(31,138,138,.18)}',
      '.lps-card.is-chosen{background:linear-gradient(180deg,#FFFDF5,#FFF4D6);border-color:#F4B860;border-bottom-color:#C9862A;box-shadow:0 10px 24px rgba(201,134,42,.28),0 0 0 5px rgba(244,184,96,.32);transform:translateY(-3px) scale(1.04)}',
      '.lps-card.is-dim{opacity:.52}',
      '.lps-av{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.05rem;color:#0F5257;background:#E5F5F5;border:2.5px solid #1F8A8A;overflow:hidden;flex:none}',
      '.lps-av img{width:100%;height:100%;object-fit:cover;display:block}',
      '.lps-name{font-size:1.02rem;font-weight:900;color:#3B2A1A;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lps-badge{position:absolute;top:-10px;right:-8px;padding:2px 8px;border-radius:999px;background:#F4B860;color:#3B2400;border:2px solid #FFF;font-size:.72rem;font-weight:900;box-shadow:0 4px 10px rgba(20,14,8,.18);display:none}',
      '.lps-card.is-chosen .lps-badge{display:inline-block}'
    ].join('');
    document.head.appendChild(st);
  }

  function createMediaLayer(id, initialOn) {
    if (USE_WEBM) {
      var v = document.createElement('video');
      v.id = id;
      v.className = 'eaa-luna-layer' + (initialOn ? ' on' : '');
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.autoplay = true;
      v.preload = 'auto';
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.src = BASE + 'idle.webm';
      v.onerror = function () { USE_WEBM = false; };
      return v;
    }
    var im = document.createElement('img');
    im.id = id;
    im.className = 'eaa-luna-layer' + (initialOn ? ' on' : '');
    im.alt = initialOn ? 'Luna anime classroom guide' : '';
    im.src = BASE + 'idle.webp';
    return im;
  }

  function getActiveMediaEl() {
    return activeSlot === 0 ? slotA : slotB;
  }

  function setVideoPlaybackRate(rate) {
    var r = Number(rate) || 1.0;
    [slotA, slotB].forEach(function (el) {
      if (el && el.tagName === 'VIDEO') {
        try { el.playbackRate = r; } catch (e) {}
      }
    });
  }

  function setLeanAngle(deg) {
    if (tiltWrap) tiltWrap.style.setProperty('--lean', (Number(deg) || 0) + 'deg');
  }

  function setExpanded(on, holdMs) {
    expanded = !!on;
    if (stageEl) stageEl.classList.toggle('expanded', expanded);
    clearTimeout(shrinkTimer);
    renderPx();
    if (expanded && holdMs !== 0) {
      shrinkTimer = setTimeout(function () {
        if (bubble && bubble.classList.contains('on')) return;
        expanded = false;
        if (stageEl) stageEl.classList.remove('expanded');
        renderPx();
      }, holdMs || 4800);
    }
  }

  function expandedSpriteSize() {
    var vh = root.innerHeight || 768;
    return Math.round(Math.max(146, Math.min(184, vh * 0.20)));
  }

  function currentSpriteSize() {
    var vh = root.innerHeight || 768;
    if (expanded) return expandedSpriteSize();
    if (isGiveXpPage()) return 96;
    if ((root.innerWidth || 1366) >= 960 && document.body && document.body.classList && document.body.classList.contains('eaa-sheet-full')) return 84;
    return Math.round(Math.max(104, Math.min(124, vh * 0.14)));
  }

  function getSafeMaxPy() {
    var vh = Math.max(360, root.innerHeight || 768);
    var expW = expandedSpriteSize();
    var baseB = getBaselineBottom();
    var topSafe = IS_SMARTBOARD ? 58 : (isGiveXpPage() ? 66 : 24);
    var jumpAllowance = 30;
    return Math.max(0, vh - baseB - expW - topSafe - jumpAllowance);
  }

  function renderPx(arcLiftY) {
    if (!wrap) return;
    var vw = Math.max(360, root.innerWidth || 1366);
    var vh = Math.max(360, root.innerHeight || 768);
    var baseB = getBaselineBottom();
    wrap.style.bottom = baseB + 'px';
    if (wakeBtn) wakeBtn.style.bottom = (baseB + 12) + 'px';
    var w = currentSpriteSize();
    var halfW = Math.round(w / 2);
    if (!curPx) curPx = posX * vw;
    var px = Math.round(Math.max(halfW + 4, Math.min(vw - halfW - 4, curPx)));
    var maxPy = getSafeMaxPy();
    var py = Math.round(Math.max(0, Math.min(maxPy, curPy)));
    var visualPy = Math.round(Math.max(0, Math.min(maxPy, py + (Number(arcLiftY) || 0))));
    curPx = px;
    curPy = py;
    wrap.style.setProperty('--lx', px + 'px');
    wrap.style.setProperty('--ly', (-visualPy) + 'px');
    wrap.style.transform = 'translate3d(' + (px - halfW) + 'px, ' + (-visualPy) + 'px, 0)';
    wrap.classList.toggle('interacting', py > 6 || !!pupilStripEl);

    if (bubble) {
      bubble.classList.remove('side-left', 'side-right', 'side-top', 'below');
      var baseLineY = vh - baseB;
      var headClientY = baseLineY - py - w;
      var useSide = bubbleSideForce === 'side-left' || bubbleSideForce === 'side-right'
        || (bubbleSideForce !== 'top' && (py > 36 || headClientY < 190 || !!pupilStripEl));

      if (useSide && vw >= 540) {
        var sideCls = (bubbleSideForce === 'side-left' || bubbleSideForce === 'side-right')
          ? bubbleSideForce
          : (px > vw * 0.52 ? 'side-left' : 'side-right');
        bubble.style.left = '';
        bubble.style.right = '';
        bubble.style.transform = '';
        bubble.classList.add(sideCls);
        // Anchor side bubble at top (growing downward) whenever there is room below Luna's shoulder,
        // so tall bubbles NEVER climb upward into the topbar or Pupil Stage Strip!
        if (headClientY < baseLineY - 220) {
          bubble.classList.add('side-top');
        }
      } else if (headClientY < 155) {
        bubble.style.left = '';
        bubble.style.right = '';
        bubble.style.transform = '';
        bubble.classList.add('below');
      } else {
        if (px > vw - 188) {
          bubble.style.left = 'auto';
          bubble.style.right = '6px';
          bubble.style.transform = bubble.classList.contains('on') ? 'scale(1)' : 'scale(.9)';
        } else if (px < 188) {
          bubble.style.left = '6px';
          bubble.style.right = 'auto';
          bubble.style.transform = bubble.classList.contains('on') ? 'scale(1)' : 'scale(.9)';
        } else {
          bubble.style.left = '50%';
          bubble.style.right = 'auto';
          bubble.style.transform = '';
        }
      }
    }
  }

  function syncPosFromNorm() {
    var vw = Math.max(360, root.innerWidth || 1366);
    curPx = posX * vw;
    renderPx();
  }

  /* Zero-blink dual-layer video/WebP cross-dissolve */
  function setPose(pose, animName, loopVideo) {
    if (!slotA || !slotB) return;
    var curEl = activeSlot === 0 ? slotA : slotB;
    var nxtEl = activeSlot === 0 ? slotB : slotA;

    if (curPose !== pose || !curEl.classList.contains('on')) {
      nxtEl.style.setProperty('--dir', String(facing));
      var ext = (USE_WEBM && nxtEl.tagName === 'VIDEO') ? '.webm' : '.webp';
      var nextUrl = BASE + pose + ext;
      if (nxtEl.tagName === 'VIDEO') {
        nxtEl.loop = loopVideo !== false;
        try { nxtEl.playbackRate = (pose === 'walk' && motionMode === 'run') ? 1.55 : 1.0; } catch (e) {}
        var swapNow = function () {
          nxtEl.onloadeddata = null;
          nxtEl.classList.add('on');
          curEl.classList.remove('on');
          setTimeout(function () { try { if (!curEl.classList.contains('on')) curEl.pause(); } catch (e) {} }, 200);
        };
        if (nxtEl.getAttribute('data-pose') === pose && nxtEl.readyState >= 2) {
          try { nxtEl.currentTime = 0; nxtEl.play().catch(function () {}); } catch (e) {}
          swapNow();
        } else {
          nxtEl.setAttribute('data-pose', pose);
          nxtEl.onloadeddata = swapNow;
          nxtEl.src = nextUrl;
          try { nxtEl.load(); nxtEl.play().catch(function () {}); } catch (e) {}
        }
      } else {
        nxtEl.src = nextUrl;
        nxtEl.classList.add('on');
        curEl.classList.remove('on');
      }
      activeSlot = 1 - activeSlot;
    } else {
      curEl.style.setProperty('--dir', String(facing));
      if (curEl.tagName === 'VIDEO') {
        try { curEl.playbackRate = (pose === 'walk' && motionMode === 'run') ? 1.55 : 1.0; } catch (e) {}
      }
    }
    curPose = pose;
    if (spriteWrap) spriteWrap.className = 'anim-' + (animName || pose);
    if (stageEl) {
      stageEl.classList.toggle('jumping', (animName || pose) === 'jump');
      stageEl.classList.toggle('angry-glow', pose === 'angry');
    }
    if (bubble) bubble.classList.toggle('angry-b', pose === 'angry');
  }

  /* ---- Footstep Dust Puffs (Run Mode) ---- */
  function spawnDustPuff() {
    if (!dustLayer) return;
    if (dustLayer.childElementCount >= 6) return;
    var p = document.createElement('span');
    p.className = 'luna-dust';
    var drift = (facing > 0 ? -1 : 1) * (18 + Math.round(Math.random() * 14));
    p.style.setProperty('--ddx', drift + 'px');
    p.style.setProperty('--ddy', (-6 - Math.round(Math.random() * 9)) + 'px');
    p.style.left = (facing > 0 ? '42%' : '58%');
    dustLayer.appendChild(p);
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 460);
  }

  /* ---- True 2D Walk & Run Physics Engine (moveToPoint) ---- */
  function stopWalking() {
    if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    motionMode = 'idle';
    setLeanAngle(0);
    setVideoPlaybackRate(1.0);
  }

  function moveToPoint(targetX, targetY, opts) {
    opts = opts || {};
    if (sleeping && !opts.allowAsleep) return;
    stopWalking();
    clearTimeout(busyTimer);
    clearTimeout(homeTimer);

    var vw = Math.max(360, root.innerWidth || 1366);
    var vh = Math.max(360, root.innerHeight || 768);
    var w = currentSpriteSize();
    var halfW = Math.round(w / 2);

    var rawX = (opts.normalized && targetX >= 0 && targetX <= 1) ? (targetX * vw) : Number(targetX);
    if (isNaN(rawX)) rawX = curPx || (posX * vw);
    var destX = Math.max(halfW + 6, Math.min(vw - halfW - 6, rawX));

    var baseB = getBaselineBottom();
    var rawY = typeof opts.viewportY === 'number'
      ? (vh - baseB - opts.viewportY)
      : Number(targetY);
    if (isNaN(rawY)) rawY = 0;
    var maxPy = getSafeMaxPy();
    var destY = Math.max(0, Math.min(maxPy, rawY));

    if (!curPx) curPx = posX * vw;
    var startX = curPx;
    var startY = curPy;
    var dx0 = destX - startX;
    var dy0 = destY - startY;
    var dist0 = Math.hypot(dx0, dy0);

    var onArrive = typeof opts === 'function' ? opts : opts.onArrive;
    if (dist0 < 8) {
      curPx = destX;
      curPy = destY;
      posX = curPx / vw;
      facing = typeof opts.endFacing === 'number' ? opts.endFacing : 1;
      setLeanAngle(0);
      setVideoPlaybackRate(1.0);
      renderPx(0);
      if (!opts.keepPose) setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      if (typeof onArrive === 'function') onArrive();
      return;
    }

    var isRun = opts.mode === 'run';
    motionMode = isRun ? 'run' : 'walk';
    // walk.webm faces RIGHT (+1); flip (-1) when moving LEFT
    if (Math.abs(dx0) > 6) facing = dx0 < 0 ? -1 : 1;
    setPose('walk', 'walk', true);
    setVideoPlaybackRate(isRun ? 1.55 : 1.0);
    setLeanAngle(isRun ? (facing * 5) : 0);

    var baseSpeed = isRun ? 340 : 185; // px/s
    var durationMs = Math.max(240, Math.min(1450, (dist0 / baseSpeed) * 1000));
    var arcAmp = (Math.abs(dy0) > 26 && dist0 > 70) ? Math.min(26, Math.round(dist0 * 0.06)) : 0;
    var startTs = performance.now();
    lastDustAt = 0;

    function step(now) {
      var elapsed = Math.max(0, now - startTs);
      var t = Math.min(1, elapsed / durationMs);
      // Smooth ease-in -> cruise -> ease-out curve (organic living motion)
      var ease = t < 0.5 ? (2 * t * t) : (1 - Math.pow(-2 * t + 2, 2) / 2);

      curPx = startX + dx0 * ease;
      curPy = startY + dy0 * ease;
      posX = curPx / vw;

      if (Math.abs(dx0) > 8) {
        var nextFace = dx0 < 0 ? -1 : 1;
        if (nextFace !== facing) {
          facing = nextFace;
          var actEl = getActiveMediaEl();
          if (actEl) actEl.style.setProperty('--dir', String(facing));
        }
      }
      if (isRun) {
        var leanFactor = t > 0.84 ? Math.max(0, (1 - t) / 0.16) : (t < 0.12 ? (t / 0.12) : 1);
        setLeanAngle(Math.round(facing * 5 * leanFactor * 10) / 10);
      }

      var arcLift = arcAmp ? Math.sin(Math.PI * t) * arcAmp : 0;
      if (isRun && now - lastDustAt > 105 && t > 0.06 && t < 0.88) {
        lastDustAt = now;
        spawnDustPuff();
      }

      if (t >= 1) {
        curPx = destX;
        curPy = destY;
        posX = curPx / vw;
        if (curPy <= 4 && !opts.preserveEdge) {
          edgeSide = posX < 0.5 ? 'left' : 'right';
          try { localStorage.setItem(SIDE_KEY, edgeSide); } catch (e) {}
        }
        renderPx(0);
        moveRaf = 0;
        motionMode = 'idle';
        setLeanAngle(0);
        setVideoPlaybackRate(1.0);
        facing = typeof opts.endFacing === 'number' ? opts.endFacing : 1;
        if (!opts.keepPose) setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
        if (typeof onArrive === 'function') onArrive();
        return;
      }

      renderPx(arcLift);
      moveRaf = requestAnimationFrame(step);
    }

    moveRaf = requestAnimationFrame(step);
  }

  function walkTo(targetNormX, onArrive) {
    var vw = Math.max(360, root.innerWidth || 1366);
    var destNorm = Math.max(0.055, Math.min(0.95, Number(targetNormX)));
    moveToPoint(destNorm * vw, 0, { mode: 'walk', onArrive: onArrive });
  }

  function returnHomeEdge(delayMs) {
    clearTimeout(homeTimer);
    var mySeq = actionSeq;
    var goHome = function () {
      if (mySeq !== actionSeq || sleeping || dragging) return;
      if (pupilStripEl) return;
      bubbleSideForce = '';
      var vw = Math.max(360, root.innerWidth || 1366);
      var homeNorm = edgeSide === 'left' ? 0.055 : 0.95;
      var homeX = homeNorm * vw;
      setExpanded(false, 0);
      if (Math.hypot(curPx - homeX, curPy) > 14) {
        moveToPoint(homeX, 0, {
          mode: curPy > 80 ? 'run' : 'walk',
          onArrive: function () {
            curPy = 0;
            posX = homeNorm;
            setExpanded(false, 0);
            renderPx();
          }
        });
      } else {
        curPy = 0;
        posX = homeNorm;
        renderPx();
      }
    };
    if (delayMs > 0) homeTimer = setTimeout(goHome, delayMs);
    else goHome();
  }

  /* ---- Tactile Press Effect on Any Target DOM Element ---- */
  function playTapPop() {
    if (isBoardLocked()) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!tapActx) tapActx = new AC();
      if (tapActx.state === 'suspended') tapActx.resume().catch(function () {});
      var now = tapActx.currentTime;
      var o = tapActx.createOscillator(), g = tapActx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(860, now + 0.065);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.12, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      o.connect(g);
      g.connect(tapActx.destination);
      o.start(now);
      o.stop(now + 0.12);
    } catch (e) {}
  }

  function spawnTapRingAt(cx, cy, color) {
    var col = color || '#F4B860';
    var ring = document.createElement('span');
    ring.className = 'eaa-luna-tap-ring';
    ring.style.left = Math.round(cx) + 'px';
    ring.style.top = Math.round(cy) + 'px';
    ring.style.setProperty('--rc', col);
    document.body.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 660);

    var cols = [col, '#FFD23E', '#FFFFFF'];
    for (var i = 0; i < 8; i++) {
      var sp = document.createElement('span');
      sp.className = 'eaa-luna-tap-sp';
      var ang = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
      var dist = 24 + Math.random() * 28;
      sp.style.left = Math.round(cx) + 'px';
      sp.style.top = Math.round(cy) + 'px';
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist) + 'px');
      sp.style.background = cols[i % cols.length];
      document.body.appendChild(sp);
      setTimeout((function (n) { return function () { if (n.parentNode) n.parentNode.removeChild(n); }; })(sp), 680);
    }
  }

  function tapEffectOnElement(elOrSel, opts) {
    var el = resolveElement(elOrSel);
    if (!el) return null;
    opts = opts || {};
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    el.setAttribute('data-luna-tapped', '1');
    el.dataset.lunaTapTs = String(Date.now());
    el.classList.remove('eaa-luna-pressed');
    void el.offsetWidth;
    el.classList.add('eaa-luna-pressed');
    setTimeout(function () { el.classList.remove('eaa-luna-pressed'); }, 420);
    spawnTapRingAt(cx, cy, opts.color || '#F4B860');
    if (!opts.silentTap) playTapPop();
    return el;
  }

  function groundIfFloating() {
    if (curPy <= 8 || pupilStripEl) return;
    stopWalking();
    clearTimeout(homeTimer);
    var vw = Math.max(360, root.innerWidth || 1366);
    var homeNorm = edgeSide === 'left' ? 0.055 : 0.95;
    curPy = 0;
    curPx = homeNorm * vw;
    posX = homeNorm;
    bubbleSideForce = '';
    if (wrap) {
      wrap.classList.add('grounding');
      renderPx();
      setTimeout(function () { if (wrap) wrap.classList.remove('grounding'); }, 290);
    } else {
      renderPx();
    }
  }

  /* ---- Physical Element Interaction (interactWithElement) ---- */
  function computeStandPointForElement(el, preferBelow, willJump) {
    var vw = Math.max(360, root.innerWidth || 1366);
    var vh = Math.max(360, root.innerHeight || 768);
    var expW = expandedSpriteSize();
    var halfW = Math.round(expW / 2);
    var r = el.getBoundingClientRect();
    var elCx = r.left + r.width / 2;
    var baseLineY = vh - getBaselineBottom();
    var targetX = elCx;
    var targetPy = 0;
    var placedBeside = false;

    // If targeting a card inside the Pupil Stage Strip, clear the full strip container bottom
    var anchorBottom = r.bottom;
    if (el.closest) {
      var stripContainer = el.closest('#eaaLunaPupilStrip');
      if (stripContainer) {
        var sr = stripContainer.getBoundingClientRect();
        if (sr && sr.bottom > anchorBottom) anchorBottom = sr.bottom;
      }
    }

    var clearance = willJump ? 34 : 16;
    var fitsBelow = (anchorBottom + expW + clearance) <= baseLineY;

    if (fitsBelow && (preferBelow || anchorBottom < baseLineY - expW * 0.72)) {
      // Stand directly beneath the element with full expanded + jump clearance
      var feetY = Math.min(baseLineY, anchorBottom + expW + clearance);
      targetPy = Math.max(0, baseLineY - feetY);
    } else {
      // Element sits in the lower region (e.g. lower row of Give XP): stand cleanly BESIDE it so
      // Luna's body/head NEVER covers the pupil name or avatar!
      placedBeside = true;
      var roomRight = vw - r.right;
      var roomLeft = r.left;
      targetX = roomRight >= roomLeft ? (r.right + halfW + 10) : (r.left - halfW - 10);
      var besideFeetY = Math.min(baseLineY, Math.max(r.bottom + 8, r.top + expW));
      targetPy = Math.max(0, baseLineY - besideFeetY);
    }

    targetX = Math.max(halfW + 8, Math.min(vw - halfW - 8, targetX));
    var maxPy = getSafeMaxPy();
    targetPy = Math.max(0, Math.min(maxPy, targetPy));
    return { x: targetX, y: targetPy, rect: r, placedBeside: placedBeside };
  }

  function interactWithElement(elOrSelector, opts) {
    opts = opts || {};
    if (isBoardLocked()) return false;
    if (sleeping) wake(true);
    actionSeq++;
    var mySeq = actionSeq;
    var el = resolveElement(elOrSelector);

    if (!el || !isElementVisible(el)) {
      if (opts.text || opts.html) {
        groundIfFloating();
        setPose(opts.pose || 'wave', opts.pose || 'wave', true);
        if (opts.html) showBubbleHtml(opts.html, opts.duration || 4500, !!opts.withMenu);
        else showBubble(opts.text, opts.duration || 4500, !!opts.withMenu);
        if (!opts.silent && opts.voiceKey) playVoice(opts.voiceKey, opts.text);
      }
      if (typeof opts.onTap === 'function') opts.onTap(null);
      return false;
    }

    var willJump = (opts.pose === 'jump' || opts.anim === 'jump');
    var spot = computeStandPointForElement(el, opts.preferBelow !== false, willJump);
    if (opts.bubbleSide) bubbleSideForce = opts.bubbleSide;
    else if (spot.placedBeside) {
      // Put bubble on the open side away from the card!
      bubbleSideForce = spot.x >= (spot.rect.left + spot.rect.width / 2) ? 'side-right' : 'side-left';
      if (bubbleSideForce === 'side-right' && spot.x > (root.innerWidth || 1366) - 310) bubbleSideForce = 'top';
      if (bubbleSideForce === 'side-left' && spot.x < 310) bubbleSideForce = 'top';
    } else {
      bubbleSideForce = spot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
    }

    moveToPoint(spot.x, spot.y, {
      mode: opts.mode || 'run',
      preserveEdge: true,
      keepPose: true,
      onArrive: function () {
        if (mySeq !== actionSeq) return;
        tapEffectOnElement(el, { color: opts.color || '#F4B860', silentTap: !!opts.silent });
        var pose = opts.pose || 'wave';
        var anim = opts.anim || pose;
        setPose(pose, anim, pose !== 'jump');
        if (opts.sparks) spawnSparkles(opts.color || '#FFD23E', opts.sparks);
        if (!opts.silent) {
          if (opts.voiceKey) playVoice(opts.voiceKey, opts.speakText || opts.text);
          else if (opts.chime) playChime(opts.chime);
        }
        if (opts.html) showBubbleHtml(opts.html, opts.duration || 4800, !!opts.withMenu);
        else if (opts.text) showBubble(opts.text, opts.duration || 4800, !!opts.withMenu);
        if (typeof opts.onTap === 'function') opts.onTap(el);
        if (!opts.stay) {
          returnHomeEdge(opts.returnDelay || Math.max(3000, (opts.duration || 4200) - 200));
        }
      }
    });
    return true;
  }

  function spawnSparkles(color, count) {
    if (!sparkLayer) return;
    var n = Math.min(18, count || 12);
    var cols = color ? [color, '#FFD23E', '#FFFFFF'] : ['#FFD23E', '#F4B860', '#2FC58A', '#4F9DFF'];
    for (var i = 0; i < n; i++) {
      var sp = document.createElement('span');
      sp.className = 'luna-sp';
      var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      var dist = 42 + Math.random() * 62;
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 24) + 'px');
      sp.style.background = cols[i % cols.length];
      sparkLayer.appendChild(sp);
      setTimeout((function (node) { return function () { if (node.parentNode) node.parentNode.removeChild(node); }; })(sp), 800);
    }
  }

  function showBubbleHtml(htmlStr, ms, withMenu) {
    if (!bubble || !bubbleBody) return;
    if (!htmlStr) {
      bubble.classList.remove('on', 'with-menu');
      bubbleSideForce = '';
      setExpanded(false);
      return;
    }
    setExpanded(true, (ms || 5500) + 700);
    bubbleBody.innerHTML = htmlStr;
    bubble.classList.toggle('with-menu', !!withMenu);
    bubble.classList.add('on');
    syncMenuActiveStates();
    renderPx();
    clearTimeout(bubble._t);
    bubble._t = setTimeout(function () {
      bubble.classList.remove('on', 'with-menu');
      bubbleSideForce = '';
      setExpanded(false);
      if (curPy > 6 && !pupilStripEl) returnHomeEdge(120);
    }, ms || (withMenu ? 8800 : 4500));
  }

  function showBubble(text, ms, withMenu) {
    showBubbleHtml(text ? esc(text) : '', ms, withMenu);
  }

  function playVoice(voiceKey, fallbackText) {
    if (isBoardLocked() || isExternalMediaPlaying()) return;
    if (voiceAudio) {
      try { voiceAudio.pause(); voiceAudio.currentTime = 0; } catch (e) {}
      voiceAudio = null;
    }
    if (root.speechSynthesis) { try { root.speechSynthesis.cancel(); } catch (e) {} }
    if (voiceKey) {
      try {
        var au = new Audio(BASE + 'voice/' + voiceKey + '.mp3');
        au.volume = 0.92;
        voiceAudio = au;
        var p = au.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () { if (fallbackText) speakDynamic(fallbackText); });
        }
        return;
      } catch (e) {}
    }
    if (fallbackText) speakDynamic(fallbackText);
  }

  function speakDynamic(text) {
    if (!text || !root.speechSynthesis || isBoardLocked() || isExternalMediaPlaying()) return;
    try {
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      var vs = root.speechSynthesis.getVoices() || [];
      var pick = vs.find(function (v) { return /Ava|Samantha|Aria|Google US English/i.test(v.name) && /^en/i.test(v.lang); })
        || vs.find(function (v) { return /^en-US/i.test(v.lang); });
      if (pick) u.voice = pick;
      root.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function playChime(kind) {
    if (isBoardLocked()) return;
    if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.playHarmonic === 'function') {
      root.EAAPartnerBridge.playHarmonic(kind || 'bell');
    }
  }

  function returnToIdle(delayMs) {
    clearTimeout(busyTimer);
    busyTimer = setTimeout(function () {
      facing = 1;
      setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
    }, delayMs || 2800);
  }

  /* ---- Expressive Poses & Multi-Beat Acting ---- */
  function wave(text, voiceKey, withMenu) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('wave', 'wave', true);
    if (voiceKey) playVoice(voiceKey, text);
    else playChime('bell');
    if (text) showBubble(text, withMenu ? 8800 : 4000, withMenu);
    returnToIdle(2800);
  }

  function think(text, withMenu) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('think', 'think', true);
    playVoice('think');
    showBubble(text || 'Hmm, let me think!', withMenu ? 8800 : 4000, withMenu);
    returnToIdle(3000);
  }

  function shh(text) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('shh', 'shh', true);
    playVoice('shh');
    showBubble(text || 'Shhh… soft voices please, explorers!', 4400, false);
    returnToIdle(3400);
  }

  function angry(text, opts) {
    opts = opts || {};
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    wasAngry = true;
    facing = 1;
    var msg = text || 'Whoa, way too noisy! Quiet in 3… 2… 1!';
    if (opts.multiBeat) {
      actionSeq++;
      var mySeq = actionSeq;
      setPose('listen', 'listen', true);
      showBubble('👂 Hmm… it\'s getting loud!', 1200, false);
      busyTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        setPose('shh', 'shh', true);
        playVoice('shh');
        showBubble('🤫 Shhh… soft voices, explorers!', 1400, false);
        busyTimer = setTimeout(function () {
          if (mySeq !== actionSeq) return;
          setPose('angry', 'angry', true);
          playVoice('angry');
          showBubble(msg, 5200, false);
          returnToIdle(4600);
        }, 720);
      }, 480);
      return;
    }
    setPose('angry', 'angry', true);
    playVoice('angry');
    showBubble(msg, 5200, false);
    returnToIdle(4600);
  }

  function laugh(text, withMenu) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('laugh', 'laugh', true);
    playVoice('laugh');
    spawnSparkles('#FFD23E', 10);
    showBubble(text || 'Haha! That was awesome!', withMenu ? 8800 : 4000, withMenu);
    returnToIdle(2600);
  }

  function cheer(text, color, voiceKey) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('cheer', 'cheer', true);
    if (voiceKey) playVoice(voiceKey);
    else playChime('applause');
    spawnSparkles(color || '#2FC58A', 12);
    if (text) showBubble(text, 4400);
    returnToIdle(2600);
  }

  function jump(text, color, voiceKey) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    setPose('jump', 'jump', false);
    if (voiceKey) playVoice(voiceKey);
    else playChime('fanfare');
    spawnSparkles(color || '#FFD23E', 16);
    if (text) showBubble(text, 4500);
    returnToIdle(2550);
  }

  function talk(text, voiceKey, withMenu) {
    if (sleeping) wake(true);
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    var msg = String(text || 'Great job, everyone!').trim();
    setPose('talk', 'talk', true);
    showBubble(msg, Math.max(4400, msg.length * 70), withMenu);
    playVoice(voiceKey || '', msg);
    returnToIdle(Math.max(3000, Math.min(6500, msg.length * 60)));
  }

  /* ---- Generic Nudge for EAALunaBrain ---- */
  function nudge(pose, text, opts) {
    opts = opts || {};
    if (sleeping && !opts.wake) return;
    if (sleeping) wake(true);
    if (focusMode && !opts.force && opts.silent !== true) return;
    groundIfFloating();
    stopWalking();
    clearTimeout(busyTimer);
    facing = 1;
    var p = pose || 'wave';
    setPose(p, p, p !== 'jump');
    if (opts.color && (p === 'jump' || p === 'cheer' || p === 'laugh')) {
      spawnSparkles(opts.color, 12);
    }
    if (!opts.silent) {
      if (opts.voiceKey) playVoice(opts.voiceKey, text);
      else if (opts.chime) playChime(opts.chime);
    }
    var html = esc(text || '');
    if (opts.actionLabel) {
      html += '<div class="luna-act-row"><button type="button" class="luna-xp-btn" id="lunaNudgeActBtn">' + esc(opts.actionLabel) + '</button></div>';
    }
    if (html) {
      showBubbleHtml(html, opts.duration || 5200, !!opts.withMenu);
      if (opts.actionLabel && typeof opts.onAction === 'function') {
        var ab = document.getElementById('lunaNudgeActBtn');
        if (ab) ab.onclick = function (ev) { ev.stopPropagation(); opts.onAction(); };
      }
    }
    returnToIdle(opts.poseDuration || 3000);
  }

  /* ---- Active Class & Roster Helpers ---- */
  function getActiveClass() {
    try {
      var st = root.schoolStore;
      if (st && typeof st.getActiveClass === 'function') {
        var ac = st.getActiveClass();
        if (ac) return ac.name || ac.id || '';
      }
    } catch (e) {}
    try {
      var saved = localStorage.getItem('adventure_active_class') || '';
      if (saved) return saved;
    } catch (e) {}
    var activeSw = document.querySelector('#class-sw button.on');
    if (activeSw && activeSw.dataset && activeSw.dataset.c) return activeSw.dataset.c.toUpperCase();
    return '';
  }

  function readActiveClassPupils() {
    var clsId = '', kids = [];
    try {
      var st = root.schoolStore;
      if (st && typeof st.getActiveClass === 'function') {
        var ac = st.getActiveClass();
        clsId = (ac && ac.id) || '';
        if (clsId && typeof st.getStudentsByClass === 'function') {
          kids = (st.getStudentsByClass(clsId) || []).filter(function (s) { return s && !s.archived; });
        }
      }
    } catch (e) {}
    if (!kids.length) {
      try {
        clsId = localStorage.getItem('adventure_active_class') || '';
        var raw = JSON.parse(localStorage.getItem('eaa_master_school_v6') || 'null');
        var all = (raw && Array.isArray(raw.students)) ? raw.students : [];
        if (!clsId && raw && Array.isArray(raw.classes) && raw.classes[0]) clsId = raw.classes[0].id;
        kids = all.filter(function (s) { return s && !s.archived && (!clsId || s.classId === clsId); });
      } catch (e) {}
    }
    if (kids.length && clsId) {
      try {
        var abs = JSON.parse(localStorage.getItem('eaa_board_absent_' + clsId) || '{}') || {};
        var present = kids.filter(function (s) { return !abs[s.id]; });
        if (present.length) kids = present;
      } catch (e) {}
    }
    if (!kids.length) return { clsId: 'demo', list: DEMO_KIDS.slice() };
    return {
      clsId: clsId,
      list: kids.map(function (s) {
        var nm = (root.EAAPupilName ? root.EAAPupilName(s) : (s.firstName || s.name || 'Explorer'));
        var first = String(nm || 'Explorer').trim().split(/\s+/)[0];
        var av = '';
        try { if (root.PupilAvatars && typeof root.PupilAvatars.pictureFor === 'function') av = root.PupilAvatars.pictureFor(s.id) || ''; } catch (e) {}
        return { id: s.id, name: first, avatar: av || s.avatar || '', classId: s.classId || clsId };
      })
    };
  }

  function findVisiblePupilTile(pupilId) {
    if (!pupilId) return null;
    var safe = String(pupilId).replace(/["\\]/g, '\\$&');
    var selectors = [
      '.cb-st[data-id="' + safe + '"]',
      '.gb-tile[data-id="' + safe + '"]',
      '.cb-kid[data-id="' + safe + '"]',
      '.cb-kid[data-student-id="' + safe + '"]',
      '.cb-student[data-id="' + safe + '"]',
      '.cb-student[data-student-id="' + safe + '"]',
      '.classroom-student-card[data-student-id="' + safe + '"]',
      '.student-card[data-student-id="' + safe + '"]',
      '[data-student-id="' + safe + '"]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var found = resolveElement(selectors[i]);
      if (found && isElementVisible(found)) return found;
    }
    var byId = document.getElementById('cb-' + pupilId);
    if (byId && isElementVisible(byId)) return byId;
    return null;
  }

  function findAllVisiblePupilTiles() {
    var out = [];
    var seen = [];
    try {
      var nodes = document.querySelectorAll('.cb-st[data-id]:not(.off), .gb-tile[data-id]:not(.off), .cb-kid[data-id], .cb-kid[data-student-id], .cb-student[data-id], .cb-student[data-student-id], .classroom-student-card[data-student-id], .student-card[data-student-id]');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!isElementVisible(el)) continue;
        if (seen.indexOf(el) >= 0) continue;
        seen.push(el);
        var pid = el.getAttribute('data-id') || el.getAttribute('data-student-id') || (el.id && el.id.indexOf('cb-') === 0 ? el.id.slice(3) : '');
        if (pid) out.push({ id: pid, el: el });
      }
    } catch (e) {}
    return out;
  }

  function clearTileHighlights() {
    try {
      document.querySelectorAll('.eaa-luna-scan, .eaa-luna-spotlight').forEach(function (n) {
        n.classList.remove('eaa-luna-scan', 'eaa-luna-spotlight');
      });
    } catch (e) {}
  }

  function closePupilStrip(andReturnHome) {
    clearTimeout(pupilStripTimer);
    clearTileHighlights();
    if (pupilStripEl) {
      var node = pupilStripEl;
      pupilStripEl = null;
      node.classList.remove('on');
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 240);
    }
    if (andReturnHome !== false) returnHomeEdge(120);
  }

  /* ---- Run to Kid & Physically Press on the Kid (Luna 5.1 — Give XP + Strip) ---- */
  function pickAndTapPupil(opts) {
    if (isBoardLocked()) return null;
    opts = opts || {};
    if (sleeping) wake(true);
    closePupilStrip(false);
    stopWalking();
    clearTimeout(busyTimer);
    clearTimeout(homeTimer);
    actionSeq++;
    var mySeq = actionSeq;

    var roster = readActiveClassPupils();
    var allVisibleTiles = findAllVisiblePupilTiles();
    var pickPool = roster.list;
    // On Give XP / Roster where real pupil cards are visible, prefer choosing fairly from visible cards
    if (allVisibleTiles.length > 0) {
      var byIdMap = {};
      roster.list.forEach(function (k) { byIdMap[k.id] = k; });
      var visKids = allVisibleTiles.map(function (t) {
        if (byIdMap[t.id]) return byIdMap[t.id];
        var nmEl = t.el.querySelector && t.el.querySelector('b.n, .cb-hero-name, .gb-name, .student-card-name, b, .name');
        var nm = (nmEl && nmEl.textContent ? nmEl.textContent.trim().split(/\s+/)[0] : 'Explorer');
        return { id: t.id, name: nm, avatar: '', classId: roster.clsId };
      });
      if (visKids.length) pickPool = visKids;
    }

    var chosen = null;
    if (root.EAALunaBrain && typeof root.EAALunaBrain.getNextFairPupil === 'function') {
      try { chosen = root.EAALunaBrain.getNextFairPupil(pickPool, roster.clsId); } catch (e) {}
    }
    if (!chosen) {
      if (roster.clsId !== lastKidCls || !kidBag.length) {
        lastKidCls = roster.clsId;
        kidBag = pickPool.slice().sort(function () { return Math.random() - 0.5; });
      }
      chosen = kidBag.pop() || pickPool[0] || DEMO_KIDS[0];
    }

    var notifyPicked = function () {
      try {
        if (root.EAALunaBrain && typeof root.EAALunaBrain.notifyEvent === 'function') {
          root.EAALunaBrain.notifyEvent('pupil_picked', { pupilId: chosen.id, name: chosen.name, classId: roster.clsId });
        }
      } catch (e) {}
    };

    var buildPickedBubbleHtml = function () {
      var avImg = chosen.avatar ? ('<img src="' + esc(chosen.avatar) + '" alt="" onerror="this.style.display=\'none\'">') : '';
      var isReal = chosen.id && String(chosen.id).indexOf('demo-') !== 0;
      return '<div style="font-size:.74rem;color:#0F5257;text-transform:uppercase;letter-spacing:.03em">Luna Tapped</div>' +
        '<div class="luna-kid-card">' + avImg + '<span style="font-size:1.12rem;font-weight:900">' + esc(chosen.name) + ', your turn!</span></div>' +
        '<div class="luna-act-row">' +
          '<button type="button" class="luna-xp-btn" id="lunaGiveKidXp">⭐ ' + (isReal ? ('Give ' + esc(chosen.name) + ' +5 XP') : 'Cheer') + '</button>' +
          '<button type="button" class="luna-xp-btn ghost" id="lunaPickAnotherBtn">🎯 Next</button>' +
        '</div>';
    };

    var wirePickedBubbleBtns = function () {
      var xb = document.getElementById('lunaGiveKidXp');
      if (xb) {
        xb.onclick = function (ev) {
          ev.stopPropagation();
          var how = awardKidXp(chosen);
          this.textContent = how === 'given' ? '✓ +5 XP given' : how === 'waiting' ? '✓ +5 XP saved for later' : how === 'cheer' ? '✓ Well done!' : 'No XP was given';
          this.disabled = !!how;
          if (!how) return;
          try { if (isGiveXpPage() && root.ClassBoard && typeof root.ClassBoard.render === 'function') root.ClassBoard.render(); } catch (e) {}
          clearTileHighlights();
          if (pupilStripEl) setTimeout(function () { closePupilStrip(true); }, 1800);
          else returnHomeEdge(1800);
        };
      }
      var nb = document.getElementById('lunaPickAnotherBtn');
      if (nb) {
        nb.onclick = function (ev) {
          ev.stopPropagation();
          pickAndTapPupil();
        };
      }
    };

    // CASE A: Chosen pupil tile is visibly rendered on the current page (Give XP / Roster)
    // Multi-beat acting: think -> sprint past 1 decoy tile (brief glance) -> sprint to chosen card -> press + spotlight -> jump!
    var visibleTile = findVisiblePupilTile(chosen.id);
    if (visibleTile) {
      playVoice('pick_kid');
      setExpanded(false, 0);
      setPose('think', 'think', true);

      var decoyEntry = allVisibleTiles.find(function (t) { return t.el !== visibleTile; });
      var runToChosenTile = function () {
        if (mySeq !== actionSeq) return;
        clearTileHighlights();
        var spot = computeStandPointForElement(visibleTile, true, true);
        if (spot.placedBeside) {
          bubbleSideForce = spot.x >= (spot.rect.left + spot.rect.width / 2) ? 'side-right' : 'side-left';
          if (bubbleSideForce === 'side-right' && spot.x > (root.innerWidth || 1366) - 310) bubbleSideForce = 'top';
          if (bubbleSideForce === 'side-left' && spot.x < 310) bubbleSideForce = 'top';
        } else {
          bubbleSideForce = spot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
        }
        visibleTile.classList.add('eaa-luna-scan');
        moveToPoint(spot.x, spot.y, {
          mode: 'run',
          preserveEdge: true,
          keepPose: true,
          onArrive: function () {
            if (mySeq !== actionSeq) return;
            visibleTile.classList.remove('eaa-luna-scan');
            visibleTile.classList.add('eaa-luna-spotlight');
            tapEffectOnElement(visibleTile, { color: '#F4B860' });
            setPose('jump', 'jump', false);
            playChime('fanfare');
            spawnSparkles('#FFD23E', 16);
            speakDynamic(chosen.name + ', your turn!');
            showBubbleHtml(buildPickedBubbleHtml(), 8200, false);
            wirePickedBubbleBtns();
            notifyPicked();
            returnToIdle(2500);
            setTimeout(function () { if (mySeq === actionSeq) clearTileHighlights(); }, 8200);
            returnHomeEdge(8400);
          }
        });
      };

      busyTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        if (decoyEntry && decoyEntry.el && isElementVisible(decoyEntry.el)) {
          var dSpot = computeStandPointForElement(decoyEntry.el, true, false);
          decoyEntry.el.classList.add('eaa-luna-scan');
          moveToPoint(dSpot.x, dSpot.y, {
            mode: 'run',
            preserveEdge: true,
            keepPose: true,
            onArrive: function () {
              if (mySeq !== actionSeq) return;
              setPose('think', 'think', true);
              busyTimer = setTimeout(function () {
                decoyEntry.el.classList.remove('eaa-luna-scan');
                runToChosenTile();
              }, 220);
            }
          });
        } else {
          runToChosenTile();
        }
      }, 220);
      return chosen;
    }

    // CASE B: No pupil tiles currently on screen (Smart Board canvas / Lesson view)
    // Spawn crisp floating Pupil Stage Strip with 4 shuffled pupils including `chosen`
    var pool = roster.list.filter(function (k) { return k && k.id !== chosen.id; });
    pool.sort(function () { return Math.random() - 0.5; });
    var stageKids = [chosen].concat(pool.slice(0, 3));
    stageKids.sort(function () { return Math.random() - 0.5; });
    var chosenIdx = stageKids.findIndex(function (k) { return k.id === chosen.id; });
    if (chosenIdx < 0) chosenIdx = 0;

    var strip = document.createElement('div');
    strip.id = 'eaaLunaPupilStrip';
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Luna Pupil Stage Picker');
    strip.innerHTML =
      '<div class="lps-head">' +
        '<span class="lps-tag">🎯 Luna Fair Pupil Picker</span>' +
        '<button type="button" class="lps-close" id="lpsCloseBtn" aria-label="Close">✕</button>' +
      '</div>' +
      '<div class="lps-grid">' +
        stageKids.map(function (k, idx) {
          var init = esc(String(k.name || 'E').slice(0, 2).toUpperCase());
          var av = k.avatar
            ? '<img src="' + esc(k.avatar) + '" alt="" onerror="this.remove()">'
            : init;
          return '<div class="lps-card" data-lps-idx="' + idx + '" data-pupil-id="' + esc(k.id) + '">' +
            '<span class="lps-badge">★ Picked!</span>' +
            '<div class="lps-av">' + av + '</div>' +
            '<div class="lps-name">' + esc(k.name) + '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    document.body.appendChild(strip);
    pupilStripEl = strip;
    requestAnimationFrame(function () { strip.classList.add('on'); });

    var closeBtn = strip.querySelector('#lpsCloseBtn');
    if (closeBtn) {
      closeBtn.onclick = function (ev) {
        ev.stopPropagation();
        showBubble('');
        closePupilStrip(true);
      };
    }

    var cards = strip.querySelectorAll('.lps-card');
    var finishTapOnCard = function (cardEl) {
      if (mySeq !== actionSeq || !pupilStripEl) return;
      cards.forEach(function (c) {
        c.classList.remove('is-scan');
        if (c === cardEl) c.classList.add('is-chosen');
        else c.classList.add('is-dim');
      });
      tapEffectOnElement(cardEl, { color: '#F4B860' });
      var spot = computeStandPointForElement(cardEl, true, true);
      curPx = spot.x;
      curPy = spot.y;
      bubbleSideForce = spot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
      setPose('jump', 'jump', false);
      playChime('fanfare');
      spawnSparkles('#FFD23E', 16);
      speakDynamic(chosen.name + ', your turn!');
      showBubbleHtml(buildPickedBubbleHtml(), 8200, false);
      wirePickedBubbleBtns();
      notifyPicked();
      returnToIdle(2500);
      clearTimeout(pupilStripTimer);
      pupilStripTimer = setTimeout(function () {
        if (mySeq === actionSeq) closePupilStrip(true);
      }, 8600);
    };

    // Allow teacher to tap any card directly if desired
    cards.forEach(function (c, i) {
      c.onclick = function () {
        if (c.classList.contains('is-chosen')) return;
        chosen = stageKids[i] || chosen;
        var sp = computeStandPointForElement(c, true, true);
        moveToPoint(sp.x, sp.y, { mode: 'run', preserveEdge: true, keepPose: true, onArrive: function () { finishTapOnCard(c); } });
      };
    });

    // Choreography: scan across strip (card 0 -> brief think -> zip in run mode to chosen card -> press!)
    playVoice('pick_kid');
    setExpanded(false, 0);
    var firstCard = cards[0];
    var scanCardIdx = chosenIdx === 0 ? Math.min(1, cards.length - 1) : 0;
    var scanCard = cards[scanCardIdx] || firstCard;
    var chosenCard = cards[chosenIdx] || firstCard;

    setTimeout(function () {
      if (mySeq !== actionSeq || !pupilStripEl) return;
      var scanSpot = computeStandPointForElement(scanCard, true, true);
      scanCard.classList.add('is-scan');
      moveToPoint(scanSpot.x, scanSpot.y, {
        mode: 'run',
        preserveEdge: true,
        keepPose: true,
        onArrive: function () {
          if (mySeq !== actionSeq || !pupilStripEl) return;
          setPose('think', 'think', true);
          busyTimer = setTimeout(function () {
            if (mySeq !== actionSeq || !pupilStripEl) return;
            scanCard.classList.remove('is-scan');
            chosenCard.classList.add('is-scan');
            var targetSpot = computeStandPointForElement(chosenCard, true, true);
            moveToPoint(targetSpot.x, targetSpot.y, {
              mode: 'run',
              preserveEdge: true,
              keepPose: true,
              onArrive: function () { finishTapOnCard(chosenCard); }
            });
          }, 360);
        }
      });
    }, 90);

    return chosen;
  }

  function pickRandomPupil() {
    return pickAndTapPupil();
  }

  /** Gives the XP. Returns 'given', 'waiting' (saved until the platform opens), 'cheer' (example pupils) or '' (nothing was given). */
  function awardKidXp(kid) {
    var how = '';
    var why = 'Picked by Luna · Great Speaking!';
    if (!kid || !kid.id || String(kid.id).indexOf('demo-') === 0) how = 'cheer';
    else {
      try {
        if (root.schoolStore && typeof root.schoolStore.giveXP === 'function') {
          var r = root.schoolStore.giveXP(kid.id, 5, why, 'Luna', { category: 'positive', icon: '✨', classId: kid.classId || '' });
          how = r && r.held ? 'waiting' : (r && r.success === false ? '' : 'given');
        } else if (root.EAAGameXpInbox && typeof root.EAAGameXpInbox.enqueueGameXp === 'function') {
          var q = root.EAAGameXpInbox.enqueueGameXp({ studentId: kid.id, amount: 5, reason: why, gameTitle: 'Luna', icon: '✨', classId: kid.classId || null });
          how = q && q.queued ? 'waiting' : '';
        }
      } catch (e) { how = ''; } // XP is closed: the XP window explains it
    }
    if (how === 'given' && root.EAALunaBrain && typeof root.EAALunaBrain.notifyEvent === 'function') {
      try { root.EAALunaBrain.notifyEvent('xp_awarded', { studentId: kid.id, amount: 5, reason: 'Picked by Luna' }); } catch (e) {}
    }
    if (how === 'given') jump('Woohoo! +5 XP for ' + kid.name + '!', '#2FC58A', 'xp');
    else if (how) jump('Great speaking' + (how === 'waiting' ? ', ' + kid.name : '') + '!', '#2FC58A', 'star');
    return how;
  }

  function pickRandomTeam() {
    if (sleeping) wake(true);
    stopWalking();
    clearTimeout(busyTimer);
    setPose('think', 'think', true);
    playVoice('think');
    showBubble('Hmm… which team goes next?', 1300);
    if (!teamBag.length) teamBag = TEAMS.slice().sort(function () { return Math.random() - 0.5; });
    var chosen = teamBag.pop();
    busyTimer = setTimeout(function () {
      celebrateTeam(chosen.key, 0, null, chosen.name + ' — your turn!');
      speakDynamic(chosen.name.split('·')[0].trim() + ' team, your turn!');
    }, 1080);
  }

  /* ---- Smart Timer Interaction (checkTimer) ---- */
  function findVisibleTimerElement(preferredEl) {
    if (preferredEl) {
      var resolved = resolveElement(preferredEl);
      if (resolved && isElementVisible(resolved)) return resolved;
    }
    var candidates = [
      '#eaaPartnerTimer.on',
      '#timerPill',
      '#btnTimer',
      '#tpClock',
      '#timerDisplay',
      '#timerBtn',
      '#btn-timer',
      '#timer-txt'
    ];
    for (var i = 0; i < candidates.length; i++) {
      var el = resolveElement(candidates[i]);
      if (el && isElementVisible(el)) return el;
    }
    return null;
  }

  function formatDurationLabel(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s >= 60 && s % 60 === 0) {
      var m = s / 60;
      return m === 1 ? '1 minute' : (m + ' minutes');
    }
    if (s >= 60) {
      var mm = Math.floor(s / 60), rr = s % 60;
      return mm + ':' + (rr < 10 ? '0' : '') + rr;
    }
    return s + ' seconds';
  }

  function checkTimer(remainingSec, phase, targetEl, opts) {
    opts = opts || {};
    var ph = String(phase || 'start').toLowerCase();
    if (sleeping) {
      if (ph === 'start' || ph === 'done' || opts.force) wake(true);
      else return;
    }
    // Suppress mid-timer chatter during Focus Mode
    if (focusMode && !opts.force && (ph === 'half' || ph === 'one_min' || ph === 'ten_sec')) return;

    var timerEl = findVisibleTimerElement(targetEl);

    if (ph === 'start') {
      var now = Date.now();
      if (now - lastTimerStartAt < 1200) return;
      lastTimerStartAt = now;
      closePupilStrip(false);
      var durTxt = opts.text || (remainingSec > 0 ? (formatDurationLabel(remainingSec) + ' on the clock! Let\'s focus!') : 'Timer started! Let\'s focus!');
      if (timerEl) {
        // Multi-beat: run to clock -> tap -> brief think glance (320ms) -> talk encouragement -> smooth walk home
        interactWithElement(timerEl, {
          mode: 'run',
          color: '#F4B860',
          pose: 'think',
          chime: 'bell',
          text: durTxt,
          duration: 3800,
          onTap: function () {
            var snapSeq = actionSeq;
            busyTimer = setTimeout(function () {
              if (snapSeq !== actionSeq) return;
              setPose(opts.pose || 'talk', opts.pose || 'talk', true);
            }, 320);
          },
          returnDelay: 3900
        });
      } else {
        talk(durTxt, '', false);
      }
      return;
    }

    if (ph === 'half') {
      nudge('think', opts.text || 'Halfway there! Check capitals & finger spaces!', { silent: true, duration: 3600 });
      return;
    }

    if (ph === 'one_min') {
      nudge('wave', opts.text || '1 minute left — finish your sentence!', { silent: false, chime: 'bell', duration: 3600 });
      return;
    }

    if (ph === 'ten_sec') {
      nudge('wave', opts.text || '10 seconds! Pencils ready!', { silent: true, duration: 2800 });
      return;
    }

    // Done (00:00)
    closePupilStrip(false);
    var doneHtml =
      '<div style="font-size:.96rem;font-weight:900;color:#0F5257">⏱ Time\'s up! Amazing focus!</div>' +
      '<div style="font-size:.82rem;margin:3px 0 6px">Ready to share a 3-point sentence?</div>' +
      '<div class="luna-act-row">' +
        '<button type="button" class="luna-xp-btn gold" id="lunaTimerWritingXp">✏️ Cheer the writers</button>' +
        '<button type="button" class="luna-xp-btn" id="lunaTimerPickKid">🎯 Pick a Kid to Share</button>' +
      '</div>';

    var wireDoneBtns = function () {
      var wb = document.getElementById('lunaTimerWritingXp');
      if (wb) {
        wb.onclick = function (ev) {
          ev.stopPropagation();
          jump('✏️ Awesome writing! Capitals, finger spaces, full stops!', '#2FC58A', 'writing');
        };
      }
      var pb = document.getElementById('lunaTimerPickKid');
      if (pb) {
        pb.onclick = function (ev) {
          ev.stopPropagation();
          pickAndTapPupil();
        };
      }
    };

    if (timerEl) {
      interactWithElement(timerEl, {
        mode: 'run',
        color: '#2FC58A',
        pose: 'jump',
        anim: 'jump',
        sparks: 16,
        voiceKey: 'timeup',
        html: doneHtml,
        duration: 8500,
        onTap: wireDoneBtns,
        returnDelay: 8700
      });
    } else {
      setPose('jump', 'jump', false);
      playVoice('timeup', 'Time is up! Eyes on the board!');
      spawnSparkles('#2FC58A', 16);
      showBubbleHtml(doneHtml, 8500, false);
      wireDoneBtns();
      returnToIdle(2600);
    }
  }

  /* ---- Team Score Celebration (celebrateTeam) ---- */
  function findTeamScoreElement(teamInfo, preferredEl) {
    if (preferredEl) {
      var res = resolveElement(preferredEl);
      if (res && isElementVisible(res)) return res;
    }
    var selectors = [
      '[data-sb-team="' + teamInfo.idx + '"]',
      '#teams .team-pill[data-ti="' + teamInfo.idx + '"]',
      '#sbTeams [data-team="' + teamInfo.key + '"]',
      '[data-team="' + teamInfo.key + '"]',
      '.team-score[data-team="' + teamInfo.key + '"]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = resolveElement(selectors[i]);
      if (el && isElementVisible(el)) return el;
    }
    return null;
  }

  function celebrateTeam(teamKey, delta, targetEl, optsOrMsg) {
    if (sleeping) wake(true);
    closePupilStrip(false);
    var k = String(teamKey || 'blue').toLowerCase();
    var info = TEAM_BY_KEY[k] || TEAM_BY_KEY.blue;
    var now = Date.now();
    if (info.key === lastTeamCelebKey && (now - lastTeamCelebAt) < 700) return;
    lastTeamCelebKey = info.key;
    lastTeamCelebAt = now;
    var pts = Number(delta);
    var customMsg = typeof optsOrMsg === 'string'
      ? optsOrMsg
      : (optsOrMsg && typeof optsOrMsg.text === 'string' ? optsOrMsg.text : '');
    var msg = customMsg || (info.name + (pts > 0 ? (' +' + pts + ' XP!') : ' rocks!'));
    var badgeEl = findTeamScoreElement(info, targetEl);

    if (badgeEl) {
      interactWithElement(badgeEl, {
        mode: 'run',
        color: info.col,
        pose: pts >= 10 ? 'jump' : 'cheer',
        anim: pts >= 10 ? 'jump' : 'cheer',
        sparks: 16,
        voiceKey: pts > 0 ? 'xp' : 'star',
        text: msg,
        duration: 4200,
        returnDelay: 4300
      });
    } else {
      if (pts >= 10) jump(msg, info.col, 'xp');
      else cheer(msg, info.col, pts > 0 ? 'xp' : 'star');
    }
  }

  /* ---- Focus Mode & Fast Finisher ---- */
  function setFocusMode(on, silent) {
    focusMode = typeof on === 'boolean' ? on : !focusMode;
    try { localStorage.setItem(FOCUS_KEY, focusMode ? '1' : '0'); } catch (e) {}
    if (stageEl) stageEl.classList.toggle('focus-mode', focusMode);
    if (root.EAALunaBrain && typeof root.EAALunaBrain.setFocusMode === 'function') {
      try { root.EAALunaBrain.setFocusMode(focusMode); } catch (e) {}
    }
    syncMenuActiveStates();
    if (!silent) {
      if (focusMode) {
        stopWalking();
        setPose('calm', 'idle', true);
        showBubble('🔕 Focus Mode ON — Luna will stay quiet on the edge.', 2800, false);
        returnHomeEdge(2900);
      } else {
        wave('✨ Focus Mode OFF — Luna is ready to help!', '', true);
      }
    }
    return focusMode;
  }

  function isFocusMode() {
    if (root.EAALunaBrain && typeof root.EAALunaBrain.isFocusMode === 'function') {
      try { return !!root.EAALunaBrain.isFocusMode(); } catch (e) {}
    }
    return focusMode;
  }

  function showFastFinisher(grade) {
    if (sleeping) wake(true);
    closePupilStrip(false);
    groundIfFloating();
    var g = grade || (/4/.test(getActiveClass()) ? '4' : '3');
    var promptText = '';
    if (root.EAALunaBrain && typeof root.EAALunaBrain.getFastFinisherChallenge === 'function') {
      try {
        var res = root.EAALunaBrain.getFastFinisherChallenge(g);
        promptText = typeof res === 'string' ? res : ((res && (res.prompt || res.text || res.title)) || '');
      } catch (e) {}
    }
    if (!promptText) {
      promptText = FALLBACK_FAST_CHALLENGES[fastIdx % FALLBACK_FAST_CHALLENGES.length];
      fastIdx++;
    }
    setPose('cheer', 'cheer', true);
    playChime('bell');
    spawnSparkles('#F4B860', 10);
    var html =
      '<div style="font-size:.74rem;color:#965D10;text-transform:uppercase;letter-spacing:.03em">★★★ Star Author Challenge</div>' +
      '<div style="margin:4px 0 6px;font-size:.92rem">' + esc(promptText) + '</div>' +
      '<div class="luna-act-row"><button type="button" class="luna-xp-btn gold" id="lunaNextFastBtn">↻ Another Idea</button></div>';
    showBubbleHtml(html, 9200, true);
    var nb = document.getElementById('lunaNextFastBtn');
    if (nb) nb.onclick = function (ev) { ev.stopPropagation(); showFastFinisher(g); };
    returnToIdle(2600);
  }

  function triggerSituation(id, opts) {
    var sid = String(id || '').trim();
    if (!sid) return;
    if (root.EAALunaBrain && typeof root.EAALunaBrain.triggerPlaybook === 'function') {
      try {
        var handled = root.EAALunaBrain.triggerPlaybook(sid, opts || {});
        if (handled !== false) return;
      } catch (e) {}
    }
    // Built-in fallback playbooks if EAALunaBrain is not loaded on a page
    if (sid === 'restless_reset') return startBeatClock(20);
    if (sid === 'stuck_sentence') return talk('Steal from the question! Start with a capital letter and finish with a full stop!', 'sentence', true);
    if (sid === 'comeback_boost') return cheer('Comeback time! Next 3-point sentence earns bonus Team XP!', '#FFB320', 'star');
    if (sid === 'quiet_check') return shh('Shhh… quiet voices and eyes on the board!');
    if (sid === 'exit_wrap') return talk('5-minute Exit Sentence! Check Capitals, Finger Spaces, and Full Stops!', 'writing', true);
    if (sid === 'fast_finisher') return showFastFinisher(opts && opts.grade);
    if (sid === 'timer_check') return checkTimer((opts && opts.seconds) || 0, (opts && opts.phase) || 'start');
    wave('Ready to help, explorers!', 'greet', true);
  }

  /* ---- Live Local Noise Watchdog ---- */
  function toggleQuietWatch(force) {
    var next = typeof force === 'boolean' ? force : !quietWatchOn;
    if (!next) {
      quietWatchOn = false;
      cancelAnimationFrame(noiseRaf);
      if (noiseStream) { try { noiseStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} noiseStream = null; }
      if (noiseMeterEl) noiseMeterEl.classList.remove('on');
      setPose('idle', 'idle', true);
      showBubble('Quiet Watch is off.', 2400, true);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      shh('Shhh… quiet voices please!');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false } }).then(function (stream) {
      quietWatchOn = true;
      noiseStream = stream;
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!noiseActx) noiseActx = new AC();
      if (noiseActx.state === 'suspended') noiseActx.resume().catch(function () {});
      var src = noiseActx.createMediaStreamSource(stream);
      noiseAnalyser = noiseActx.createAnalyser();
      noiseAnalyser.fftSize = 256;
      src.connect(noiseAnalyser);
      noiseBuf = new Uint8Array(noiseAnalyser.frequencyBinCount);
      if (noiseMeterEl) noiseMeterEl.classList.add('on');
      setPose('calm', 'idle', true);
      showBubble('👂 Quiet Watch ON — keep Luna calm & happy!', 4200, true);
      loudSince = 0;
      wasAngry = false;
      loopNoiseWatch();
    }).catch(function () {
      shh('Allow microphone once so Luna can watch noise levels!');
    });
  }

  function loopNoiseWatch() {
    if (!quietWatchOn || !noiseAnalyser) return;
    noiseAnalyser.getByteTimeDomainData(noiseBuf);
    var sumSq = 0;
    for (var i = 0; i < noiseBuf.length; i++) {
      var v = (noiseBuf[i] - 128) / 128;
      sumSq += v * v;
    }
    var rms = Math.sqrt(sumSq / noiseBuf.length);
    var pct = Math.min(100, Math.round(rms * 380));
    if (noiseMeterEl) {
      var bar = noiseMeterEl.firstChild;
      bar.style.width = Math.max(10, pct) + '%';
      bar.style.background = pct > 68 ? '#E05252' : (pct > 38 ? '#F59E0B' : '#2FC58A');
    }
    var now = Date.now();
    if (pct > 68) {
      if (!loudSince) loudSince = now;
      if (now - loudSince > 1900 && now - lastNoiseAlert > 7000) {
        lastNoiseAlert = now;
        try { if (root.EAALunaBrain && root.EAALunaBrain.notifyEvent) root.EAALunaBrain.notifyEvent('noise_level', { level: 'loud', pct: pct }); } catch (e) {}
        angry('Whoa, way too noisy! Quiet in 3… 2… 1!');
      }
    } else if (pct > 42) {
      loudSince = 0;
      if (now - lastNoiseAlert > 9000) {
        lastNoiseAlert = now;
        try { if (root.EAALunaBrain && root.EAALunaBrain.notifyEvent) root.EAALunaBrain.notifyEvent('noise_level', { level: 'rising', pct: pct }); } catch (e) {}
        // Multi-beat noise warning: brief listen ear-cup -> shh finger wink
        setPose('listen', 'listen', true);
        setTimeout(function () {
          if (quietWatchOn) shh('Shhh… soft voices please, explorers!');
        }, 360);
      }
    } else {
      loudSince = 0;
      if (wasAngry && now - lastNoiseAlert > 4500) {
        wasAngry = false;
        lastNoiseAlert = now;
        try { if (root.EAALunaBrain && root.EAALunaBrain.notifyEvent) root.EAALunaBrain.notifyEvent('noise_level', { level: 'calm', pct: pct }); } catch (e) {}
        cheer('Yay! Thank you, quiet stars!', '#2FC58A', 'quiet_win');
      }
    }
    noiseRaf = requestAnimationFrame(loopNoiseWatch);
  }

  function startBeatClock(secs) {
    if (sleeping) wake(true);
    clearInterval(beatTimer);
    var left = Number(secs) || 20;
    setPose('wave', 'wave', true);
    playVoice('beat_clock');
    var paint = function () {
      showBubbleHtml(
        '<div style="font-size:1.35rem;font-weight:900;color:#0F5257;font-variant-numeric:tabular-nums">⏱ 00:' + (left < 10 ? '0' : '') + left + '</div>' +
        '<div style="margin:3px 0 7px">Can you beat Luna\'s clock?</div>' +
        '<button type="button" class="luna-xp-btn" id="lunaBeatWinBtn">✓ We Are Ready!</button>',
        (left + 3) * 1000,
        false
      );
      var wb = document.getElementById('lunaBeatWinBtn');
      if (wb) {
        wb.onclick = function (ev) {
          ev.stopPropagation();
          clearInterval(beatTimer);
          jump('Woohoo! You beat my clock with ' + left + 's left!', '#2FC58A', 'star');
        };
      }
    };
    paint();
    beatTimer = setInterval(function () {
      left--;
      if (left <= 0) {
        clearInterval(beatTimer);
        wave('Time is up! Eyes on the board!', 'timeup');
        return;
      }
      paint();
    }, 1000);
  }

  /* ---- Tap-to-Talk Live Gemini Partner Q&A with Live Classroom Context ---- */
  function buildLiveContextSummary() {
    if (!root.EAALunaBrain || typeof root.EAALunaBrain.getClassroomContext !== 'function') {
      return document.title || 'English Adventure Academy';
    }
    try {
      var ctx = root.EAALunaBrain.getClassroomContext() || {};
      var parts = [];
      if (ctx.page) parts.push('Page: ' + ctx.page);
      if (ctx.activeClass) parts.push('Class: ' + ctx.activeClass);
      if (ctx.timerActive && typeof ctx.timerSec === 'number') parts.push('Timer left: ' + ctx.timerSec + 's');
      if (ctx.teamScores) {
        var sc = Object.keys(ctx.teamScores).map(function (k) { return k + '=' + ctx.teamScores[k]; }).join(', ');
        if (sc) parts.push('Teams: ' + sc);
      }
      if (ctx.trailingTeam) parts.push('Trailing team: ' + ctx.trailingTeam);
      if (ctx.focusMode) parts.push('Focus mode: ON');
      if (Array.isArray(ctx.recentEvents) && ctx.recentEvents.length) {
        parts.push('Recent: ' + ctx.recentEvents.slice(-3).map(function (e) { return typeof e === 'string' ? e : (e.type || ''); }).filter(Boolean).join(', '));
      }
      return parts.join(' | ') || (document.title || 'English Adventure Academy');
    } catch (e) {
      return document.title || 'English Adventure Academy';
    }
  }

  function askLunaByVoice() {
    var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) {
      var typed = root.prompt ? root.prompt('Ask Luna anything (A1 English helper):', '') : '';
      if (typed) answerWithGemini(typed);
      return;
    }
    stopWalking();
    clearTimeout(busyTimer);
    setPose('listen', 'listen', true);
    playVoice('listen');
    showBubble('👂 Listening… ask Luna a question or say your sentence!', 9000, true);
    var micBtn = menuRow && menuRow.querySelector('[data-lm="ask"]');
    if (micBtn) micBtn.classList.add('live');

    var rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = false;
    var heard = '';
    rec.onresult = function (ev) {
      if (ev.results && ev.results[0] && ev.results[0][0]) heard = ev.results[0][0].transcript.trim();
    };
    rec.onerror = function () {
      if (micBtn) micBtn.classList.remove('live');
      wave('Tap Talk again whenever you are ready!', '', true);
    };
    rec.onend = function () {
      if (micBtn) micBtn.classList.remove('live');
      if (heard) answerWithGemini(heard);
      else returnToIdle(800);
    };
    try { rec.start(); } catch (e) { if (micBtn) micBtn.classList.remove('live'); }
  }

  /* ---- Local Adaptive Intent Dispatch (thinkAndAct) + Gemini Q&A ---- */
  function thinkAndAct(utterance, opts) {
    var text = String(utterance || '').trim();
    if (!text) return { intent: 'empty', handled: false };
    if (root.EAALunaBrain && typeof root.EAALunaBrain.thinkAndAct === 'function') {
      try {
        var res = root.EAALunaBrain.thinkAndAct(text, opts || {});
        if (res && res.intent && res.intent !== 'gemini_ask') {
          return res;
        }
      } catch (e) {}
    }
    return { intent: 'gemini_ask', handled: false };
  }

  async function answerWithGemini(question) {
    if (isBoardLocked()) return;
    setPose('think', 'think', true);

    // 1) Try instant zero-latency local classroom intent first (EAALunaBrain.thinkAndAct)
    var localAct = thinkAndAct(question);
    if (localAct && localAct.intent && localAct.intent !== 'gemini_ask' && localAct.handled !== false) {
      return localAct;
    }

    showBubble('🤔 Thinking about “' + question.slice(0, 46) + '”…', 10000, false);

    var liveCtx = buildLiveContextSummary();
    var pin = '';
    try { pin = (localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) {}
    var isDirectKey = /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(pin);
    var cfg = root.SUPABASE_CONFIG || {};
    var replyText = '';

    if (isDirectKey) {
      var models = ['gemini-helium', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
      for (var mi = 0; mi < models.length && !replyText; mi++) {
        var ctl = root.AbortController ? new root.AbortController() : null;
        var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
        try {
          var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[mi] + ':generateContent', {
            method: 'POST',
            signal: ctl ? ctl.signal : undefined,
            headers: { 'x-goog-api-key': pin, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: 'You are Luna, a warm cheerful anime English co-teacher for 8-10 year old A1 learners. Live classroom context: [' + liveCtx + ']. Answer in max 2 short, simple, encouraging sentences: "' + question + '"' }] }]
            })
          });
          if (r.ok) {
            var j = await r.json();
            replyText = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('');
          }
        } catch (e) {}
        clearTimeout(tm);
      }
    }
    if (!replyText && cfg.url && pin) {
      try {
        var hdr = { 'Content-Type': 'application/json', 'x-board-pin': pin };
        if (cfg.anonKey) hdr.apikey = cfg.anonKey;
        var r2 = await fetch(cfg.url.replace(/\/$/, '') + '/functions/v1/smartboard-ai', {
          method: 'POST',
          headers: hdr,
          body: JSON.stringify({ task: 'partner_ask', text: question, context: liveCtx })
        });
        var j2 = await r2.json().catch(function () { return {}; });
        if (r2.ok && j2 && j2.data) replyText = j2.data.speakLine || j2.data.reply || '';
      } catch (e) {}
    }
    if (!replyText) {
      if (/what|where|who|when|why|how/i.test(question)) {
        replyText = 'Great question! Remember to steal words from the question to make a 3-point answer!';
      } else {
        replyText = 'Awesome English: “' + question.slice(0, 44) + '”! Can we say it together in a full sentence?';
      }
    }
    talk(replyText.trim(), '', true);
  }

  function syncMenuActiveStates() {
    if (!menuRow) return;
    var qb = menuRow.querySelector('[data-lm="quiet"]');
    if (qb) qb.classList.toggle('on', quietWatchOn);
    var fb = menuRow.querySelector('[data-lm="focus"]');
    if (fb) fb.classList.toggle('on', focusMode);
  }

  function sleep() {
    sleeping = true;
    actionSeq++;
    closePupilStrip(false);
    stopWalking();
    if (quietWatchOn) toggleQuietWatch(false);
    try { localStorage.setItem(SLEEP_KEY, '1'); } catch (e) {}
    clearTimeout(busyTimer);
    clearTimeout(homeTimer);
    clearInterval(beatTimer);
    if (voiceAudio) { try { voiceAudio.pause(); } catch (e) {} }
    if (wrap) wrap.classList.add('asleep');
    if (wakeBtn) wakeBtn.classList.add('on');
    showBubble('');
  }

  function wake(silent) {
    sleeping = false;
    try { localStorage.setItem(SLEEP_KEY, '0'); } catch (e) {}
    if (wrap) wrap.classList.remove('asleep');
    if (wakeBtn) wakeBtn.classList.remove('on');
    curPy = 0;
    syncPosFromNorm();
    if (!silent) wave('Hi! Tap me anytime to talk or pick a pupil!', 'greet', true);
  }

  /* Gentle occasional edge stroll (paused in Focus Mode or while interacting) */
  function schedulePatrol() {
    clearTimeout(patrolTimer);
    patrolTimer = setTimeout(function () {
      if (!sleeping && !focusMode && !dragging && !moveRaf && curPy <= 4 && !pupilStripEl && !document.hidden && !isBoardLocked() && curPose === 'idle' && (!bubble || !bubble.classList.contains('on'))) {
        var home = edgeSide === 'left' ? 0.055 : 0.95;
        var nudgeX = edgeSide === 'left' ? 0.13 : 0.87;
        var dest = Math.abs(posX - home) < 0.03 ? nudgeX : home;
        walkTo(dest);
      }
      schedulePatrol();
    }, 26000 + Math.random() * 14000);
  }

  /* ---- Adaptive Classroom Brain Wiring ---- */
  function wireClassroomBrain() {
    if (brainWired || !root.EAALunaBrain || typeof root.EAALunaBrain.init !== 'function') return false;
    brainWired = true;
    try {
      root.EAALunaBrain.init({
        interactWithElement: interactWithElement,
        checkTimer: checkTimer,
        celebrateTeam: celebrateTeam,
        nudge: nudge,
        getActiveClass: getActiveClass,
        pickAndTapPupil: pickAndTapPupil,
        showFastFinisher: showFastFinisher,
        setFocusMode: setFocusMode,
        shh: shh,
        angry: angry,
        laugh: laugh,
        cheer: cheer,
        jump: jump,
        talk: talk,
        wave: wave,
        think: think,
        isSleeping: function () { return sleeping; },
        isBusy: function () { return !!(moveRaf || dragging || pupilStripEl); }
      });
      if (focusMode && typeof root.EAALunaBrain.setFocusMode === 'function') {
        root.EAALunaBrain.setFocusMode(true);
      }
    } catch (e) {}
    return true;
  }

  function onBridgeEvent(msg) {
    if (!msg || !msg.type) return;
    var type = msg.type;

    if (type === 'luna_pick_tap') return pickAndTapPupil(msg);
    if (type === 'luna_check_timer') {
      if (msg.seconds && root.EAALunaBrain && typeof root.EAALunaBrain.onTimerSet === 'function') {
        try { root.EAALunaBrain.onTimerSet(msg.seconds, msg.label || 'Timer', findVisibleTimerElement()); } catch (e) {}
      }
      return checkTimer(msg.seconds || 0, msg.phase || 'start');
    }
    if (type === 'luna_fast_finisher') return showFastFinisher(msg.grade);
    if (type === 'luna_focus_mode') return setFocusMode(typeof msg.on === 'boolean' ? msg.on : !focusMode);
    if (type === 'luna_exit_wrap') return triggerSituation('exit_wrap', msg);
    if (type === 'luna_situation') return triggerSituation(msg.id || msg.situation, msg);

    if (type === 'buddy') {
      var act = msg.action || 'wave';
      if (act === 'sleep') return sleep();
      if (act === 'wake') return wake(false);
      if (act === 'think') return think(msg.text);
      if (act === 'shh') return shh(msg.text);
      if (act === 'angry') return angry(msg.text);
      if (act === 'quiet_watch') return toggleQuietWatch();
      if (act === 'beat_clock') return startBeatClock(20);
      if (act === 'pick_kid') return pickAndTapPupil();
      if (act === 'pick_team') return pickRandomTeam();
      if (act === 'laugh') return laugh(msg.text);
      if (act === 'jump') return jump(msg.text || 'Woohoo! Star Jump!', msg.color, 'star');
      if (act === 'cheer') return cheer(msg.text, msg.color, 'star');
      if (act === 'walk') return walkTo(posX > 0.5 ? 0.06 : 0.945, function () { wave(msg.text); });
      if (act === 'talk') return talk(msg.text || 'Awesome English!');
      if (act === 'focus') return setFocusMode(typeof msg.on === 'boolean' ? msg.on : !focusMode);
      if (act === 'fast_finisher') return showFastFinisher(msg.grade);
      return wave(msg.text || 'Hi explorers! Ready for English?', 'greet');
    }
    if (type === 'beam_card') return jump(msg.title || 'Great job!', '#FFD23E', 'star');
    if (type === 'sfx' && msg.sound === 'fanfare') jump('Way to go!', '#FFD23E', 'star');
    else if (type === 'sfx' && msg.sound === 'applause') cheer('Clap clap clap!', '#2FC58A');
  }

  function getState() {
    return {
      x: curPx,
      y: curPy,
      posX: posX,
      pose: curPose,
      motionMode: motionMode,
      facing: facing,
      expanded: expanded,
      sleeping: sleeping,
      focusMode: focusMode,
      hasPupilStrip: !!pupilStripEl
    };
  }

  function mount() {
    if (document.getElementById('eaaLunaWrap')) return;
    if (/\/(partner|season2\/floor)\b/i.test(PATH)) return;
    injectStyles();

    wrap = document.createElement('div');
    wrap.id = 'eaaLunaWrap';
    wrap.innerHTML =
      '<div id="eaaLunaStage">' +
        '<div id="eaaLunaBubble" aria-live="polite">' +
          '<div id="eaaLunaBubbleTxt"></div>' +
          '<div id="eaaLunaMenu">' +
            '<button type="button" class="mic-main" data-lm="ask">🎙️ Talk</button>' +
            '<button type="button" data-lm="kid">🎯 Pick Kid</button>' +
            '<button type="button" data-lm="team">🎲 Team</button>' +
            '<button type="button" data-lm="fast">⭐ Fast</button>' +
            '<button type="button" data-lm="quiet">👂 Quiet</button>' +
            '<button type="button" data-lm="focus">🔕 Focus</button>' +
            '<button type="button" data-lm="clock">⏱ 20s</button>' +
            '<button type="button" data-lm="shh">🤫 Shh</button>' +
            '<button type="button" data-lm="phone">📱 Phone</button>' +
            '<button type="button" data-lm="sleep">😴</button>' +
          '</div>' +
        '</div>' +
        '<div id="eaaLunaAura"></div>' +
        '<div id="eaaLunaShadow"></div>' +
        '<div id="eaaLunaDust"></div>' +
        '<div id="eaaLunaSparks"></div>' +
        '<div id="eaaLunaSprite" class="anim-idle" title="Tap Luna to talk or pick a pupil · Drag to move">' +
          '<div id="eaaLunaTilt"></div>' +
          '<span id="eaaLunaSteam" aria-hidden="true">💢</span>' +
        '</div>' +
        '<div id="eaaLunaNoise"><i></i></div>' +
      '</div>';
    document.body.appendChild(wrap);

    spriteWrap = document.getElementById('eaaLunaSprite');
    tiltWrap = document.getElementById('eaaLunaTilt');
    slotA = createMediaLayer('eaaLunaImgA', true);
    slotB = createMediaLayer('eaaLunaImgB', false);
    tiltWrap.appendChild(slotA);
    tiltWrap.appendChild(slotB);
    if (slotA.tagName === 'VIDEO') {
      slotA.setAttribute('data-pose', 'idle');
      try { slotA.play().catch(function () {}); } catch (e) {}
    }

    wakeBtn = document.createElement('button');
    wakeBtn.id = 'eaaLunaWake';
    wakeBtn.type = 'button';
    wakeBtn.textContent = '✨ Luna';
    wakeBtn.title = 'Wake Luna up';
    wakeBtn.onclick = function () { wake(false); };
    document.body.appendChild(wakeBtn);

    stageEl = document.getElementById('eaaLunaStage');
    bubble = document.getElementById('eaaLunaBubble');
    bubbleBody = document.getElementById('eaaLunaBubbleTxt');
    menuRow = document.getElementById('eaaLunaMenu');
    noiseMeterEl = document.getElementById('eaaLunaNoise');
    sparkLayer = document.getElementById('eaaLunaSparks');
    dustLayer = document.getElementById('eaaLunaDust');

    if (focusMode && stageEl) stageEl.classList.add('focus-mode');

    menuRow.onclick = function (e) {
      var b = e.target.closest('button[data-lm]');
      if (!b) return;
      e.stopPropagation();
      var m = b.dataset.lm;
      if (m === 'ask') askLunaByVoice();
      else if (m === 'kid') pickAndTapPupil();
      else if (m === 'team') pickRandomTeam();
      else if (m === 'fast') showFastFinisher();
      else if (m === 'quiet') toggleQuietWatch();
      else if (m === 'focus') setFocusMode();
      else if (m === 'clock') startBeatClock(20);
      else if (m === 'shh') shh();
      else if (m === 'phone') { showBubble(''); if (root.EAAPartnerBridge && root.EAAPartnerBridge.openPairing) root.EAAPartnerBridge.openPairing(); }
      else if (m === 'sleep') sleep();
    };

    spriteWrap.addEventListener('pointerdown', function (e) {
      stopWalking();
      clearTimeout(homeTimer);
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOrigPx = curPx || (posX * (root.innerWidth || 1366));
      dragOrigPy = curPy;
      try { spriteWrap.setPointerCapture(e.pointerId); } catch (err) {}
    });
    spriteWrap.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragStartX;
      var dy = dragStartY - e.clientY;
      if (Math.hypot(dx, dy) > 8) {
        dragMoved = true;
        if (Math.abs(dx) > 4) facing = dx < 0 ? -1 : 1;
        setPose('walk', 'walk', true);
        var vw = root.innerWidth || 1366;
        curPx = Math.max(48, Math.min(vw - 48, dragOrigPx + dx));
        curPy = Math.max(0, dragOrigPy + dy);
        posX = curPx / vw;
        renderPx();
      }
    });
    spriteWrap.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      if (dragMoved) {
        if (curPy > 24 || posX < 0.18 || posX > 0.82) {
          var destEdge = posX < 0.5 ? 0.055 : 0.95;
          edgeSide = destEdge < 0.5 ? 'left' : 'right';
          try { localStorage.setItem(SIDE_KEY, edgeSide); } catch (e) {}
          moveToPoint(destEdge * (root.innerWidth || 1366), 0, { mode: 'walk' });
        } else {
          curPy = 0;
          facing = 1;
          renderPx();
          setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
        }
        return;
      }
      var now = Date.now();
      if (now - lastTapAt < 340) {
        lastTapAt = 0;
        jump('Super Star Jump!', '#FFD23E', 'star');
      } else {
        lastTapAt = now;
        if (bubble.classList.contains('on') && bubble.classList.contains('with-menu')) {
          showBubble('');
        } else {
          wave('Hi! Need a pupil picker, fast finisher, or quiet watch?', '', true);
        }
      }
    });

    if (sleeping) {
      wrap.classList.add('asleep');
      wakeBtn.classList.add('on');
    } else {
      syncPosFromNorm();
    }
    root.addEventListener('resize', syncPosFromNorm);
    // Keep Dock baseline & Give XP compact edge sizing synced whenever platform switches views
    if (typeof MutationObserver === 'function' && document.body) {
      try {
        var bodyClassObs = new MutationObserver(function () { renderPx(); });
        bodyClassObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    schedulePatrol();
    if (!wireClassroomBrain()) {
      setTimeout(wireClassroomBrain, 400);
    }
  }

  root.EAAPartnerBuddy = {
    mount: mount,
    wave: wave,
    think: think,
    shh: shh,
    angry: angry,
    laugh: laugh,
    cheer: cheer,
    jump: jump,
    talk: talk,
    nudge: nudge,
    walkTo: walkTo,
    moveToPoint: moveToPoint,
    interactWithElement: interactWithElement,
    tapEffectOnElement: tapEffectOnElement,
    returnHomeEdge: returnHomeEdge,
    pickAndTapPupil: pickAndTapPupil,
    pickRandomPupil: pickRandomPupil,
    pickRandomTeam: pickRandomTeam,
    checkTimer: checkTimer,
    celebrateTeam: celebrateTeam,
    setFocusMode: setFocusMode,
    isFocusMode: isFocusMode,
    showFastFinisher: showFastFinisher,
    triggerSituation: triggerSituation,
    thinkAndAct: thinkAndAct,
    getBaselineBottom: getBaselineBottom,
    isExternalMediaPlaying: isExternalMediaPlaying,
    toggleQuietWatch: toggleQuietWatch,
    startBeatClock: startBeatClock,
    askLunaByVoice: askLunaByVoice,
    answerWithGemini: answerWithGemini,
    getActiveClass: getActiveClass,
    getState: getState,
    sleep: sleep,
    wake: wake,
    onBridgeEvent: onBridgeEvent
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);
