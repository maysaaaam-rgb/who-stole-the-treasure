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
        // Wide screen: Luna stands on the floor in the free corner beside the Dock, not on the lesson cards or pupils.
        var vwB = root.innerWidth || 1366;
        if (vwB >= 960 && dr.right > 0 && dr.right < vwB * 0.84 && dr.left > vwB * 0.16) return 4;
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

  var wrap = null, stageEl = null, spriteWrap = null, juiceWrap = null, tiltWrap = null, shadowEl = null, fxLayer = null, embersLayer = null, haloEl = null, carryEl = null, highFiveEl = null;
  var slotA = null, slotB = null, activeSlot = 0;
  var bubble = null, bubbleBody = null, menuRow = null, noiseMeterEl = null, wakeBtn = null, sparkLayer = null, dustLayer = null;
  var pupilStripEl = null, pupilStripTimer = 0;

  var edgeSide = 'right';
  var posX = 0.95;      // normalized 0..1 viewport X
  var curPx = 0;        // live viewport X center (px)
  var curPy = 0;        // live height UPWARD from grounded baseline BOTTOM_OFFSET (px, >= 0)
  var moveRaf = 0;
  var moveToken = 0;
  var crouchTimer = 0, squashTimer = 0, jumpLandTimer = 0, fxClearTimer = 0, longPressTimer = 0, memoryTimer = 0;
  var facing = 1;       // 1 = right/front, -1 = flipped left
  var motionMode = 'idle'; // 'idle' | 'walk' | 'run'
  var visualState = 'idle'; // 'idle' | 'listening' | 'thinking' | 'speaking'
  var sleeping = false;
  var expanded = false;
  var focusMode = false;
  var curPose = 'idle';
  var actionSeq = 0;    // monotonic interaction token to cancel stale returns
  var busyTimer = 0, shrinkTimer = 0, beatTimer = 0, patrolTimer = 0, homeTimer = 0;
  var teamBag = [], kidBag = [], lastKidCls = '', fastIdx = 0;
  var lastTapAt = 0, lastDustAt = 0, lastTimerStartAt = 0, lastTeamCelebAt = 0, lastTeamCelebKey = '', lastGlanceAt = 0;
  var lastSpokenText = '';
  var voiceAudio = null, tapActx = null;
  var dragging = false, dragMoved = false, dragStartX = 0, dragStartY = 0, dragOrigPx = 0, dragOrigPy = 0, lastDragX = 0, lastDragTs = 0, dragVx = 0;
  var hoveredDropEl = null, walkieActive = false, walkieRec = null, highFiveCtx = null;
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
      '.eaa-luna-drop-hover{outline:3.5px dashed #1F8A8A!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(244,184,96,.36)!important;transition:outline .14s ease,box-shadow .14s ease}',
      '.eaa-luna-spotlight{position:relative!important;z-index:25!important;outline:4px solid #F4B860!important;outline-offset:2px!important;box-shadow:0 0 0 8px rgba(244,184,96,.44),0 14px 30px rgba(244,184,96,.52)!important;transform:translateY(-3px) scale(1.03)!important;transition:box-shadow .22s ease,transform .22s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaWrap.asleep{opacity:0;pointer-events:none;transform:translate3d(var(--lx,92vw),130%,0)!important;transition:transform .32s ease,opacity .22s ease}',
      '#eaaLunaStage{position:relative;display:flex;flex-direction:column;align-items:center;pointer-events:none;user-select:none;-webkit-user-select:none}',
      '#eaaLunaStage.highfive-ready #eaaLunaSprite{width:204px!important;height:204px!important}',
      /* Live 4-Meter Audio-Reactive State Halo (Listening / Thinking / Speaking) */
      '#eaaLunaStateHalo{position:absolute;bottom:6%;left:50%;width:128px;height:128px;border-radius:50%;transform:translateX(-50%) scale(var(--halo-scale,1));opacity:0;pointer-events:none;z-index:1;will-change:transform,opacity;transition:opacity .22s ease,width .24s ease,height .24s ease}',
      '#eaaLunaStage.expanded #eaaLunaStateHalo{width:194px;height:194px}',
      '#eaaLunaStage.highfive-ready #eaaLunaStateHalo{width:220px;height:220px}',
      '#eaaLunaStateHalo.state-listening{opacity:1;border:3.5px solid #1F8A8A;box-shadow:0 0 0 5px rgba(31,138,138,.18),0 0 24px rgba(31,138,138,.45);animation:lunaHaloListen 1.25s ease-in-out infinite}',
      '@keyframes lunaHaloListen{0%,100%{transform:translateX(-50%) scale(calc(var(--halo-scale,1) * .96));opacity:.78}50%{transform:translateX(-50%) scale(calc(var(--halo-scale,1) * 1.08));opacity:1}}',
      '#eaaLunaStateHalo.state-speaking{opacity:1;border:3px solid rgba(244,184,96,.88);box-shadow:0 0 0 6px rgba(255,212,110,.22),0 0 28px rgba(244,184,96,.52);animation:lunaHaloSpeak 1.1s ease-in-out infinite alternate}',
      '@keyframes lunaHaloSpeak{from{transform:translateX(-50%) scale(.95);opacity:.72}to{transform:translateX(-50%) scale(1.07);opacity:1}}',
      '#eaaLunaStateHalo.state-thinking{opacity:1;border:2px dashed rgba(244,184,96,.68)}',
      '#eaaLunaStateHalo .halo-orbit{position:absolute;inset:-6px;display:none;pointer-events:none;will-change:transform;animation:lunaHaloOrbit 1.7s linear infinite}',
      '#eaaLunaStateHalo.state-thinking .halo-orbit{display:block}',
      '#eaaLunaStateHalo .halo-orbit i{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#FFFDF0 0%,#FFD23E 60%,#D9912A 100%);box-shadow:0 0 10px rgba(255,210,62,.9)}',
      '#eaaLunaStateHalo .halo-orbit i:nth-child(1){top:-4px;left:50%;margin-left:-5px}',
      '#eaaLunaStateHalo .halo-orbit i:nth-child(2){bottom:16%;left:4%;margin-left:-4px}',
      '#eaaLunaStateHalo .halo-orbit i:nth-child(3){bottom:16%;right:4%;margin-right:-4px}',
      '@keyframes lunaHaloOrbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      /* Mini Carry Whisper Pill while dragging */
      '#eaaLunaCarry{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;white-space:nowrap;padding:5px 12px;border-radius:999px;background:#FAF6EE;color:#0F5257;border:2px solid #1F8A8A;border-bottom:4px solid #0F5257;font:900 .78rem "Nunito",system-ui,sans-serif;box-shadow:0 8px 20px rgba(20,14,8,.22);z-index:16;transition:opacity .16s ease,transform .18s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaCarry.on{opacity:1;transform:translateX(-50%) scale(1)}',
      /* High-Five Luna Interactive Target Ring */
      '#eaaLunaHighFiveTarget{position:absolute;top:14%;left:50%;transform:translateX(-50%) scale(.9);z-index:18;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:auto;cursor:pointer;border:0;background:transparent;padding:0;font-family:"Nunito",system-ui,sans-serif}',
      '#eaaLunaHighFiveTarget.on{display:flex;animation:lunaHfPop .26s cubic-bezier(.175,.885,.32,1.275) forwards}',
      '@keyframes lunaHfPop{from{opacity:0;transform:translateX(-50%) scale(.72)}to{opacity:1;transform:translateX(-50%) scale(1)}}',
      '.luna-hf-ring{width:76px;height:76px;border-radius:50%;background:radial-gradient(circle,rgba(255,248,225,.96) 0%,rgba(255,213,107,.92) 72%,rgba(244,184,96,.98) 100%);border:4px solid #FFFFFF;box-shadow:0 0 0 5px rgba(244,184,96,.55),0 10px 26px rgba(182,118,27,.45);display:flex;align-items:center;justify-content:center;animation:lunaHfPulse 1.05s ease-in-out infinite alternate;transition:transform .12s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaHighFiveTarget:active .luna-hf-ring{transform:scale(.9)}',
      '@keyframes lunaHfPulse{from{transform:scale(.95);box-shadow:0 0 0 4px rgba(244,184,96,.48),0 8px 20px rgba(182,118,27,.38)}to{transform:scale(1.08);box-shadow:0 0 0 11px rgba(255,210,62,.35),0 14px 32px rgba(182,118,27,.55)}}',
      '.luna-hf-label{padding:4px 12px;border-radius:999px;background:#FAF6EE;color:#3B2A1A;border:2px solid #C99A3B;border-bottom:4px solid #965D10;font:900 .82rem "Nunito",sans-serif;white-space:nowrap;box-shadow:0 6px 16px rgba(20,14,8,.22)}',
      /* Predictive Next-Step Follow-Up Chips */
      '.luna-follow-row{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin-top:7px}',
      '.luna-chip-btn{border:1.5px solid #167272;border-bottom:3.5px solid #0F5257;background:#E5F5F5;color:#0F5257;border-radius:999px;padding:4px 10px;font:900 .75rem "Nunito",system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .1s ease,background .14s ease}',
      '.luna-chip-btn:hover{background:#1F8A8A;color:#FFF}',
      '.luna-chip-btn:active{transform:translateY(2px)}',
      '.luna-chip-btn.gold{background:#FFF4D6;border-color:#C9862A;border-bottom-color:#965D10;color:#3B2400}',
      '.luna-chip-btn.gold:hover{background:#F4B860}',
      /* Luna 6.1 Quick Type/Speak Command Bar inside Menu */
      '#eaaLunaCmdBar{display:none;gap:5px;margin-top:7px;padding-top:7px;border-top:1.5px solid #E4D6BA}',
      '#eaaLunaCmdBar.on{display:flex}',
      '#eaaLunaCmdInput{flex:1;min-width:0;border:2px solid #D4BF96;border-radius:12px;padding:6px 10px;background:#FFF;color:#3B2A1A;font:800 .8rem "Nunito",system-ui,sans-serif;outline:none}',
      '#eaaLunaCmdInput:focus{border-color:#1F8A8A}',
      '#eaaLunaCmdGo{border:1.5px solid #167272;border-bottom:3.5px solid #0F5257;background:#1F8A8A;color:#FFF;border-radius:12px;padding:5px 11px;font:900 .78rem "Nunito",sans-serif;cursor:pointer;white-space:nowrap}',
      /* Luna 6.1 Written Board Cards (4-Meter Smartboard Readable, Zero Overlap) */
      '#eaaLunaBoardCards{position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:99980;display:flex;flex-direction:column;align-items:center;gap:10px;width:min(760px,calc(100vw - 32px));max-height:calc(100vh - 280px);pointer-events:none}',
      '.eaa-luna-written-card{pointer-events:auto;width:100%;background:rgba(250,246,238,.98);color:#3B2A1A;border:3px solid #1F8A8A;border-bottom:7px solid #0F5257;border-radius:24px;padding:14px 20px 16px;box-shadow:0 16px 36px rgba(20,14,8,.22);font-family:"Nunito","Segoe UI",system-ui,sans-serif;opacity:0;transform:translateY(-10px) scale(.95);transition:transform .24s cubic-bezier(.175,.885,.32,1.275),opacity .2s ease}',
      '.eaa-luna-written-card.on{opacity:1;transform:translateY(0) scale(1)}',
      '.eaa-luna-written-card.poof{opacity:0;transform:scale(.82) translateY(-14px);pointer-events:none}',
      '.lwc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}',
      '.lwc-tag{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:#E5F5F5;color:#0F5257;font-size:.76rem;font-weight:900;letter-spacing:.03em;text-transform:uppercase}',
      '.lwc-acts{display:flex;align-items:center;gap:6px}',
      '.lwc-btn{border:1.5px solid #D4BF96;border-bottom:3px solid #B89F72;background:#FFF;color:#3B2A1A;border-radius:999px;padding:4px 10px;font:900 .78rem "Nunito",sans-serif;cursor:pointer}',
      '.lwc-btn.read{background:#FFF4D6;border-color:#C9862A;border-bottom-color:#965D10;color:#3B2400}',
      '.lwc-text{font-size:clamp(1.45rem,2.5vw,2.2rem);font-weight:900;line-height:1.24;color:#3B2A1A;text-align:center;word-break:break-word}',
      '.eaa-luna-written-card.style-word .lwc-text,.eaa-luna-written-card.style-big .lwc-text{font-size:clamp(1.9rem,3.4vw,2.85rem);color:#0F5257}',
      '#eaaLunaShadow{position:absolute;bottom:3px;left:50%;width:66px;height:13px;border-radius:50%;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(28,20,12,.30) 0%,rgba(28,20,12,.09) 60%,transparent 78%);pointer-events:none;transition:width .24s ease,transform .26s ease,opacity .26s ease}',
      '#eaaLunaStage.expanded #eaaLunaShadow{width:96px;height:16px}',
      '#eaaLunaStage.jumping #eaaLunaShadow{transform:translateX(-50%) scale(.56);opacity:.42}',
      '#eaaLunaStage.focus-mode #eaaLunaAura{opacity:.38}',
      '#eaaLunaAura{position:absolute;bottom:22%;left:50%;width:96px;height:96px;border-radius:50%;transform:translateX(-50%);background:radial-gradient(circle,rgba(255,212,110,.24) 0%,rgba(31,138,138,.08) 55%,transparent 76%);pointer-events:none;transition:width .24s ease,height .24s ease,opacity .24s ease}',
      '#eaaLunaStage.expanded #eaaLunaAura{width:142px;height:142px}',
      '#eaaLunaStage.angry-glow #eaaLunaAura{background:radial-gradient(circle,rgba(255,107,107,.38) 0%,rgba(245,158,11,.15) 55%,transparent 76%)}',
      '#eaaLunaStage.talking #eaaLunaAura{background:radial-gradient(circle,rgba(255,218,118,.44) 0%,rgba(244,184,96,.16) 56%,transparent 78%);animation:lunaTalkHalo 1.15s ease-in-out infinite alternate}',
      '@keyframes lunaTalkHalo{from{transform:translateX(-50%) scale(.92);opacity:.78}to{transform:translateX(-50%) scale(1.14);opacity:1}}',
      '#eaaLunaSprite{position:relative;width:clamp(104px,14vh,124px);height:clamp(104px,14vh,124px);pointer-events:auto;cursor:pointer;touch-action:none;transform-origin:50% 100%;will-change:transform;transition:width .24s cubic-bezier(.175,.885,.32,1.275),height .24s cubic-bezier(.175,.885,.32,1.275)}',
      '#eaaLunaStage.expanded #eaaLunaSprite{width:clamp(146px,20vh,184px);height:clamp(146px,20vh,184px)}',
      /* 4-Layer Decoupled Physics Stack: Sprite(jump) -> Juice(crouch/squash/bob) -> Tilt(lean) -> Layer(dir) */
      '#eaaLunaJuice{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform;pointer-events:none}',
      '#eaaLunaJuice.crouch{transform:scale(1.07,.91);transition:transform 78ms cubic-bezier(.4,0,.2,1)}',
      '#eaaLunaJuice.squash{animation:lunaLandSquash 150ms cubic-bezier(.22,1,.36,1) 1}',
      '@keyframes lunaLandSquash{0%{transform:scale(1,1)}38%{transform:scale(1.09,.90)}74%{transform:scale(.97,1.03)}100%{transform:scale(1,1)}}',
      '#eaaLunaJuice.move-dance{animation:lunaGroove .56s ease-in-out infinite}',
      '@keyframes lunaGroove{0%,100%{transform:translate3d(0,0,0) rotate(-3.5deg) scale(1,1)}25%{transform:translate3d(0,-7px,0) rotate(0deg) scale(.97,1.04)}50%{transform:translate3d(0,0,0) rotate(3.5deg) scale(1.04,.96)}75%{transform:translate3d(0,-6px,0) rotate(0deg) scale(.98,1.03)}}',
      '#eaaLunaJuice.move-spin{animation:lunaSpinMove .78s cubic-bezier(.22,1,.36,1) 1}',
      '@keyframes lunaSpinMove{0%{transform:scale(1,1) rotate(0deg)}35%{transform:translate3d(0,-16px,0) scale(.94,1.06) rotate(180deg)}100%{transform:translate3d(0,0,0) scale(1,1) rotate(360deg)}}',
      '#eaaLunaJuice.move-bow{animation:lunaBowMove 1.15s ease-in-out 1}',
      '@keyframes lunaBowMove{0%,100%{transform:rotate(0deg) scale(1,1)}40%,60%{transform:translate3d(0,5px,0) rotate(14deg) scale(1.03,.95)}}',
      '#eaaLunaJuice.move-stretch{animation:lunaStretchMove 1.3s ease-in-out 2}',
      '@keyframes lunaStretchMove{0%,100%{transform:scale(1,1) translate3d(0,0,0)}50%{transform:scale(.92,1.11) translate3d(0,-12px,0)}}',
      '#eaaLunaTilt{position:absolute;inset:0;transform-origin:50% 92%;transform:rotate(var(--lean,0deg));transition:transform .14s ease;pointer-events:none}',
      '.eaa-luna-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom center;display:block;filter:drop-shadow(0 7px 14px rgba(24,18,12,.22));pointer-events:none;opacity:0;transform:scaleX(var(--dir,1));transition:opacity .16s ease}',
      '.eaa-luna-layer.on{opacity:1}',
      /* Ambient Lantern Fireflies (Sky: Children of the Light chest warmth) */
      '#eaaLunaEmbers{position:absolute;inset:0;pointer-events:none;overflow:visible;transition:opacity .25s ease}',
      '#eaaLunaStage.angry-glow #eaaLunaEmbers,#eaaLunaStage.is-running #eaaLunaEmbers,#eaaLunaWrap.asleep #eaaLunaEmbers{opacity:0}',
      '#eaaLunaEmbers span{position:absolute;bottom:48%;left:50%;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#FFFDF0 0%,#FFD56B 58%,rgba(244,184,96,0) 100%);box-shadow:0 0 6px rgba(255,213,107,.85);opacity:0;pointer-events:none;will-change:transform,opacity}',
      '#eaaLunaEmbers span:nth-child(1){margin-left:-7px;animation:lunaEmberA 3.1s ease-in-out infinite}',
      '#eaaLunaEmbers span:nth-child(2){margin-left:4px;width:5px;height:5px;animation:lunaEmberB 3.7s ease-in-out 1.1s infinite}',
      '#eaaLunaEmbers span:nth-child(3){margin-left:-1px;width:3.5px;height:3.5px;animation:lunaEmberC 4.2s ease-in-out 2.0s infinite}',
      '@keyframes lunaEmberA{0%{opacity:0;transform:translate3d(0,0,0) scale(.5)}22%{opacity:.9}78%{opacity:.65}100%{opacity:0;transform:translate3d(-11px,-34px,0) scale(1.1)}}',
      '@keyframes lunaEmberB{0%{opacity:0;transform:translate3d(0,0,0) scale(.5)}25%{opacity:.85}80%{opacity:.55}100%{opacity:0;transform:translate3d(12px,-40px,0) scale(1.15)}}',
      '@keyframes lunaEmberC{0%{opacity:0;transform:translate3d(0,0,0) scale(.5)}20%{opacity:.8}75%{opacity:.5}100%{opacity:0;transform:translate3d(4px,-28px,0) scale(.95)}}',
      /* Dedicated Crisp Geometric SVG Mood VFX Layer (Zero OS Emojis!) */
      '#eaaLunaFx{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:6}',
      '.fx-anger-mark{position:absolute;top:2%;right:8%;width:28px;height:28px;pointer-events:none;animation:lunaAngerPulse .46s cubic-bezier(.175,.885,.32,1.275) infinite alternate;filter:drop-shadow(0 2px 5px rgba(153,27,27,.35))}',
      '@keyframes lunaAngerPulse{from{transform:scale(.9) rotate(-6deg)}to{transform:scale(1.16) rotate(6deg)}}',
      '.fx-steam-wisp{position:absolute;top:8%;width:22px;height:26px;opacity:0;pointer-events:none}',
      '.fx-steam-wisp.s1{left:10%;animation:lunaSteamRise 1.15s ease-out infinite}',
      '.fx-steam-wisp.s2{right:14%;animation:lunaSteamRise 1.15s ease-out .48s infinite}',
      '@keyframes lunaSteamRise{0%{opacity:0;transform:translate3d(0,6px,0) scale(.55)}25%{opacity:.92}100%{opacity:0;transform:translate3d(0,-24px,0) scale(1.25)}}',
      '.fx-stomp-ring{position:absolute;bottom:1px;left:50%;width:44px;height:14px;margin-left:-22px;border-radius:50%;border:3px solid #E63946;box-shadow:0 0 12px rgba(230,57,70,.55);pointer-events:none;animation:lunaStompRing .58s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaStompRing{0%{opacity:.95;transform:scale(.45)}100%{opacity:0;transform:scale(2.8)}}',
      '.fx-hush-ring{position:absolute;top:42%;left:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2.5px solid rgba(31,138,138,.68);background:radial-gradient(circle,rgba(31,138,138,.12),transparent 70%);pointer-events:none;opacity:0;animation:lunaHushRipple 1.75s cubic-bezier(.16,1,.3,1) infinite}',
      '.fx-hush-ring.r2{animation-delay:.78s}',
      '@keyframes lunaHushRipple{0%{opacity:0;transform:scale(.55)}22%{opacity:.85}100%{opacity:0;transform:scale(2.75)}}',
      '.fx-think-wrap{position:absolute;top:10%;right:-12%;width:48px;height:48px;pointer-events:none}',
      '#eaaLunaStage.near-right .fx-think-wrap{right:auto;left:-12%}',
      '.fx-think-dot{position:absolute;border-radius:50%;background:#FAF6EE;border:2px solid #1F8A8A;box-shadow:0 2px 6px rgba(15,82,87,.18)}',
      '.fx-think-dot.d1{width:7px;height:7px;bottom:2px;left:4px;animation:lunaThinkFloat 1.6s ease-in-out infinite}',
      '.fx-think-dot.d2{width:10px;height:10px;bottom:12px;left:12px;animation:lunaThinkFloat 1.6s ease-in-out .22s infinite}',
      '.fx-think-bulb{position:absolute;top:0;right:0;width:28px;height:28px;border-radius:50%;background:#FFF8E1;border:2px solid #D9912A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(244,184,96,.78);animation:lunaBulbGlow 1.3s ease-in-out infinite alternate}',
      '#eaaLunaStage.near-right .fx-think-dot.d1{left:auto;right:4px}',
      '#eaaLunaStage.near-right .fx-think-dot.d2{left:auto;right:12px}',
      '#eaaLunaStage.near-right .fx-think-bulb{right:auto;left:0}',
      '@keyframes lunaThinkFloat{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-4px,0)}}',
      '@keyframes lunaBulbGlow{from{transform:scale(.94);box-shadow:0 0 8px rgba(244,184,96,.55)}to{transform:scale(1.09);box-shadow:0 0 20px rgba(255,210,62,.95)}}',
      '.fx-listen-wrap{position:absolute;top:16%;left:-10%;width:30px;height:36px;pointer-events:none;animation:lunaListenPulse 1.1s ease-in-out infinite}',
      '@keyframes lunaListenPulse{0%,100%{opacity:.55;transform:translate3d(2px,0,0) scale(.92)}50%{opacity:1;transform:translate3d(-3px,0,0) scale(1.12)}}',
      '#eaaLunaNoise{display:none;width:74px;height:7px;border-radius:99px;background:rgba(59,42,26,.14);border:1px solid rgba(255,255,255,.8);overflow:hidden;margin-top:2px;pointer-events:none}',
      '#eaaLunaNoise.on{display:block}',
      '#eaaLunaNoise i{display:block;height:100%;width:12%;border-radius:99px;background:#2FC58A;transition:width .1s linear,background .15s ease}',
      '#eaaLunaSprite.anim-jump{animation:lunaJumpArc .92s cubic-bezier(.22,1,.36,1) 1}',
      '@keyframes lunaJumpArc{0%,18%{transform:translate3d(0,0,0)}48%{transform:translate3d(0,-30px,0)}76%{transform:translate3d(0,-24px,0)}100%{transform:translate3d(0,0,0)}}',
      /* Footstep Dust Puffs & Anime Run Wind-Streak Ribbons */
      '#eaaLunaDust{position:absolute;inset:0;pointer-events:none;overflow:visible}',
      '.luna-dust{position:absolute;bottom:6px;left:50%;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle,#FFF4D4 0%,#E8BC76 62%,rgba(232,188,118,0) 100%);opacity:.92;pointer-events:none;will-change:transform,opacity;animation:lunaDust .44s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaDust{0%{opacity:.92;transform:translate3d(0,0,0) scale(.55)}100%{opacity:0;transform:translate3d(var(--ddx,-24px),var(--ddy,-10px),0) scale(1.7)}}',
      '.luna-streak{position:absolute;left:50%;height:3.5px;border-radius:99px;background:linear-gradient(90deg,rgba(244,184,96,0),rgba(217,145,42,.86),rgba(31,138,138,.72));box-shadow:0 1px 4px rgba(15,82,87,.22);pointer-events:none;will-change:transform,opacity;animation:lunaStreak .36s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaStreak{0%{opacity:.94;transform:translate3d(0,0,0) scaleX(.55)}100%{opacity:0;transform:translate3d(var(--sdx,-56px),0,0) scaleX(1.38)}}',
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
      '#eaaLunaBubble:has(.luna-answer.is-long){min-width:min(max(420px,30vw),78vw);max-width:min(max(460px,32vw),78vw);text-align:left}',
      '#eaaLunaBubble .luna-answer.is-long{font-size:clamp(1rem,1.25vw,1.6rem);line-height:1.42;max-height:46vh;overflow-y:auto}',
      '#eaaLunaBubble:has(.luna-answer.is-long) #eaaLunaMenu [data-lm]:not([data-lm="ask"]):not([data-lm="talk"]):not([data-lm="live"]):not([data-lm="type"]){display:none}',
      '#eaaLunaMenu button{border:1.5px solid #D4BF96;border-bottom:3px solid #B89F72;background:#FFF;color:#3B2A1A;border-radius:999px;padding:4px 8px;font:800 0.72rem "Nunito",system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .1s ease,background .14s ease}',
      '#eaaLunaMenu button:active{transform:translateY(2px)}',
      '#eaaLunaMenu button:hover,#eaaLunaMenu button.on{background:#1F8A8A;border-color:#0F5257;color:#FFF}',
      '#eaaLunaMenu button.mic-main{background:#E5F5F5;border-color:#1F8A8A;color:#0F5257;font-weight:900}',
      '#eaaLunaMenu button.mic-main.live{background:#FFE4EC;border-color:#E11D48;color:#9F1239}',
      '#eaaLunaMenu button.live-btn{background:#FFF4D6;border-color:#C9862A;border-bottom-color:#965D10;color:#3B2400;font-weight:900}',
      '#eaaLunaMenu button.live-btn.live-on{background:#E11D48;border-color:#9F1239;border-bottom-color:#881337;color:#FFF;animation:lunaLivePulse 1.1s ease-in-out infinite alternate}',
      '@keyframes lunaLivePulse{from{box-shadow:0 0 0 0 rgba(225,29,72,.35)}to{box-shadow:0 0 0 6px rgba(225,29,72,0)}}',
      '.luna-note{position:absolute;left:50%;top:28%;width:22px;height:22px;pointer-events:none;will-change:transform,opacity;animation:lunaNoteFloat 1.25s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaNoteFloat{0%{opacity:0;transform:translate3d(0,6px,0) scale(.55) rotate(-10deg)}20%{opacity:1}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) scale(1.18) rotate(var(--rot,16deg))}}',
      '#eaaLunaWake{position:fixed;right:10px;bottom:' + (BOTTOM_OFFSET + 12) + 'px;z-index:99960;display:none;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:#FAF6EE;border:2px solid #1F8A8A;border-bottom:4px solid #0F5257;color:#0F5257;font:900 0.78rem "Nunito",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(20,14,8,.18)}',
      '#eaaLunaWake.on{display:inline-flex}',
      '#eaaLunaSparks{position:absolute;inset:-36px -20px 0 -20px;pointer-events:none;overflow:visible}',
      '.luna-sp{position:absolute;left:50%;top:42%;width:11px;height:11px;border-radius:50%;pointer-events:none;will-change:transform,opacity;animation:lunaSpark .76s cubic-bezier(.16,1,.3,1) forwards}',
      '.luna-sp.star4{width:15px;height:15px;border-radius:0;clip-path:polygon(50% 0%,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0% 50%,37% 37%);animation:lunaStarBurst .82s cubic-bezier(.16,1,.3,1) forwards}',
      '@keyframes lunaSpark{0%{opacity:1;transform:translate3d(0,0,0) scale(.4)}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) scale(1.18)}}',
      '@keyframes lunaStarBurst{0%{opacity:1;transform:translate3d(0,0,0) scale(.35) rotate(0deg)}65%{opacity:1}100%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) scale(1.25) rotate(var(--rot,135deg))}}',
      /* Tactile Target Press Animation & Staggered Double-Ring + 4-Point Star Burst */
      '.eaa-luna-pressed{animation:lunaTargetPress .38s cubic-bezier(.175,.885,.32,1.275) 1!important}',
      '@keyframes lunaTargetPress{0%{transform:scale(1)}30%{transform:scale(.95)}68%{transform:scale(1.04)}100%{transform:scale(1)}}',
      '.eaa-luna-tap-ring{position:fixed;z-index:99994;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:4px solid var(--rc,#F4B860);box-shadow:0 0 0 3px rgba(255,255,255,.78),0 0 18px var(--rc,#F4B860);pointer-events:none;will-change:transform,opacity;animation:lunaTapRing .62s cubic-bezier(.16,1,.3,1) forwards}',
      '.eaa-luna-tap-ring.ring-2{border-width:3px;opacity:.85;animation:lunaTapRingOuter .68s cubic-bezier(.16,1,.3,1) 90ms both}',
      '@keyframes lunaTapRing{0%{opacity:1;transform:scale(.45)}100%{opacity:0;transform:scale(3.4)}}',
      '@keyframes lunaTapRingOuter{0%{opacity:.9;transform:scale(.55)}100%{opacity:0;transform:scale(4.5)}}',
      '.eaa-luna-tap-sp{position:fixed;z-index:99995;width:12px;height:12px;margin:-6px 0 0 -6px;clip-path:polygon(50% 0%,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0% 50%,37% 37%);pointer-events:none;will-change:transform,opacity;animation:lunaStarBurst .66s cubic-bezier(.16,1,.3,1) forwards}',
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

  function renderPx(arcLiftY, bobY) {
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
    var lift = Number(arcLiftY) || 0;
    var visualPy = Math.round(Math.max(0, Math.min(maxPy, py + lift)));
    curPx = px;
    curPy = py;
    wrap.style.setProperty('--lx', px + 'px');
    wrap.style.setProperty('--ly', (-visualPy) + 'px');
    wrap.style.transform = 'translate3d(' + (px - halfW) + 'px, ' + (-visualPy) + 'px, 0)';
    wrap.classList.toggle('interacting', py > 6 || !!pupilStripEl);
    if (stageEl) stageEl.classList.toggle('near-right', px > vw - 160);

    if (shadowEl) {
      var totalLift = lift + (Number(bobY) || 0);
      if (totalLift > 1.2) {
        var sScale = Math.max(0.46, 1 - totalLift * 0.008);
        var sOp = Math.max(0.35, 1 - totalLift * 0.012);
        shadowEl.style.transform = 'translateX(-50%) scale(' + sScale.toFixed(3) + ')';
        shadowEl.style.opacity = sOp.toFixed(2);
      } else {
        shadowEl.style.transform = '';
        shadowEl.style.opacity = '';
      }
    }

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

  /* ---- Crisp Geometric SVG Mood VFX Layer (Zero OS Emoji VFX!) ---- */
  var ANGER_SVG = '<svg viewBox="0 0 32 32" width="28" height="28" fill="none">' +
    '<path d="M5 13C10 13 13 10 13 5M27 13C22 13 19 10 19 5M5 19C10 19 13 22 13 27M27 19C22 19 19 22 19 27" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>' +
    '<path d="M5 13C10 13 13 10 13 5M27 13C22 13 19 10 19 5M5 19C10 19 13 22 13 27M27 19C22 19 19 22 19 27" stroke="#E63946" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';
  var STEAM_SVG = '<svg viewBox="0 0 24 28" width="22" height="26" fill="none">' +
    '<path d="M12 24C6 22 4 16 8 12C6 8 10 4 15 6C20 7 20 14 16 17C19 20 16 25 12 24Z" fill="rgba(255,255,255,.92)" stroke="#E5B8B8" stroke-width="1.6"/>' +
    '</svg>';
  var BULB_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none">' +
    '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.1 1.4 1.2 2.4h5.2c.1-1 .5-1.8 1.2-2.4A6 6 0 0 0 12 3Z" fill="#FFD54F" stroke="#B6761B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  var LISTEN_SVG = '<svg viewBox="0 0 28 36" width="28" height="36" fill="none">' +
    '<path d="M22 12a8 8 0 0 0 0 12" stroke="#1F8A8A" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M16 8a14 14 0 0 0 0 20" stroke="#1F8A8A" stroke-width="2.3" stroke-linecap="round" opacity=".78"/>' +
    '<path d="M10 4a20 20 0 0 0 0 28" stroke="#2FC58A" stroke-width="2" stroke-linecap="round" opacity=".52"/>' +
    '</svg>';
  var HAND_SVG = '<svg viewBox="0 0 36 36" width="40" height="40" fill="none">' +
    '<path d="M14 18V7.5a2 2 0 1 1 4 0V16m0-9.5a2 2 0 1 1 4 0V16m0-7.5a2 2 0 1 1 4 0V18m0-6a2 2 0 1 1 4 0v9.5c0 5.8-4.2 10.5-10 10.5h-1.8c-3.7 0-7-2.2-8.5-5.6l-3-6.6a2.1 2.1 0 0 1 3.6-2l3.7 4.2V18Z" fill="#FFFDF7" stroke="#965D10" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  var NOTE_SVG_1 = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none">' +
    '<path d="M9 18V6l10-2v12" stroke="#1F8A8A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="6.5" cy="18" r="2.8" fill="#F4B860" stroke="#965D10" stroke-width="1.8"/>' +
    '<circle cx="16.5" cy="16" r="2.8" fill="#FF5FA2" stroke="#9F1239" stroke-width="1.8"/>' +
    '</svg>';
  var NOTE_SVG_2 = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none">' +
    '<path d="M11 18V5l7 2.2" stroke="#0F5257" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="8.5" cy="18" r="3" fill="#2FC58A" stroke="#0F5257" stroke-width="1.8"/>' +
    '</svg>';

  function setVisualState(stateName) {
    var st = String(stateName || 'idle').toLowerCase();
    if (st !== 'listening' && st !== 'thinking' && st !== 'speaking') st = 'idle';
    visualState = st;
    if (haloEl) {
      haloEl.classList.remove('state-listening', 'state-thinking', 'state-speaking');
      if (st !== 'idle') haloEl.classList.add('state-' + st);
      if (st !== 'listening') haloEl.style.setProperty('--halo-scale', '1');
    }
    return visualState;
  }

  function spawnStompRing() {
    if (!fxLayer) return;
    if (fxLayer.querySelectorAll('.fx-stomp-ring').length >= 3) return;
    var r = document.createElement('span');
    r.className = 'fx-stomp-ring';
    fxLayer.appendChild(r);
    var clean = function () { if (r.parentNode) r.parentNode.removeChild(r); };
    r.addEventListener('animationend', clean, { once: true });
    setTimeout(clean, 660);
  }

  function renderPoseFx(pose) {
    if (!fxLayer) return;
    clearTimeout(fxClearTimer);
    if (pose === 'angry') {
      fxLayer.innerHTML =
        '<div class="fx-anger-mark">' + ANGER_SVG + '</div>' +
        '<div class="fx-steam-wisp s1">' + STEAM_SVG + '</div>' +
        '<div class="fx-steam-wisp s2">' + STEAM_SVG + '</div>';
      spawnStompRing();
      return;
    }
    if (pose === 'shh') {
      fxLayer.innerHTML = '<span class="fx-hush-ring r1"></span><span class="fx-hush-ring r2"></span>';
      return;
    }
    if (pose === 'think') {
      fxLayer.innerHTML =
        '<div class="fx-think-wrap">' +
          '<span class="fx-think-dot d1"></span>' +
          '<span class="fx-think-dot d2"></span>' +
          '<span class="fx-think-bulb">' + BULB_SVG + '</span>' +
        '</div>';
      return;
    }
    if (pose === 'listen') {
      fxLayer.innerHTML = '<div class="fx-listen-wrap">' + LISTEN_SVG + '</div>';
      return;
    }
    fxLayer.innerHTML = '';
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
          nxtEl.onerror = function () {
            nxtEl.onerror = null;
            if (pose === 'dance') {
              nxtEl.setAttribute('data-pose', 'cheer');
              nxtEl.src = BASE + 'cheer.webm';
              try { nxtEl.load(); nxtEl.play().catch(function () {}); } catch (e) {}
            } else {
              USE_WEBM = false;
            }
          };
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
    var prevPose = curPose;
    curPose = pose;
    var isJumpAnim = (animName || pose) === 'jump';
    if (spriteWrap) spriteWrap.className = 'anim-' + (animName || pose);
    if (stageEl) {
      stageEl.classList.toggle('jumping', isJumpAnim);
      stageEl.classList.toggle('angry-glow', pose === 'angry');
      stageEl.classList.toggle('talking', pose === 'talk');
      stageEl.classList.toggle('is-running', motionMode === 'run');
    }
    if (bubble) bubble.classList.toggle('angry-b', pose === 'angry');
    if (prevPose !== pose || (fxLayer && !fxLayer.childElementCount && (pose === 'angry' || pose === 'shh' || pose === 'think' || pose === 'listen'))) {
      renderPoseFx(pose);
    }
    if (pose === 'listen') setVisualState('listening');
    else if (pose === 'think') setVisualState('thinking');
    else if (pose === 'talk') setVisualState('speaking');
    else if (pose === 'idle' || pose === 'calm') setVisualState('idle');
    clearTimeout(jumpLandTimer);
    if (isJumpAnim) {
      jumpLandTimer = setTimeout(function () { playLandingSquash(); }, 860);
    }
  }

  /* ---- Footstep Dust, Anime Speed Streaks & Landing Squash ---- */
  function autoRemoveNode(node, maxMs) {
    var done = false;
    var kill = function () {
      if (done) return;
      done = true;
      if (node && node.parentNode) node.parentNode.removeChild(node);
    };
    try { node.addEventListener('animationend', kill, { once: true }); } catch (e) {}
    setTimeout(kill, maxMs || 520);
  }

  function spawnDustPuff(explicitDriftX) {
    if (!dustLayer) return;
    if (dustLayer.childElementCount >= 8) return;
    var p = document.createElement('span');
    p.className = 'luna-dust';
    var drift = typeof explicitDriftX === 'number'
      ? explicitDriftX
      : ((facing > 0 ? -1 : 1) * (18 + Math.round(Math.random() * 14)));
    p.style.setProperty('--ddx', drift + 'px');
    p.style.setProperty('--ddy', (-6 - Math.round(Math.random() * 9)) + 'px');
    p.style.left = typeof explicitDriftX === 'number' ? '50%' : (facing > 0 ? '42%' : '58%');
    dustLayer.appendChild(p);
    autoRemoveNode(p, 480);
  }

  function spawnSpeedStreak() {
    if (!dustLayer) return;
    if (dustLayer.childElementCount >= 8) return;
    var s = document.createElement('span');
    s.className = 'luna-streak';
    var widthPx = 24 + Math.round(Math.random() * 18);
    var bottomPct = 24 + Math.round(Math.random() * 44);
    var drift = (facing > 0 ? -1 : 1) * (42 + Math.round(Math.random() * 24));
    s.style.width = widthPx + 'px';
    s.style.bottom = bottomPct + '%';
    s.style.left = facing > 0 ? '30%' : '70%';
    s.style.setProperty('--sdx', drift + 'px');
    dustLayer.appendChild(s);
    autoRemoveNode(s, 390);
  }

  function playLandingSquash() {
    if (juiceWrap) {
      juiceWrap.style.transform = '';
      juiceWrap.classList.remove('crouch', 'squash');
      void juiceWrap.offsetWidth;
      juiceWrap.classList.add('squash');
      clearTimeout(squashTimer);
      squashTimer = setTimeout(function () {
        if (juiceWrap) juiceWrap.classList.remove('squash');
      }, 170);
    }
    // Dual-side symmetrical landing dust puffs beneath her boots
    spawnDustPuff(-22);
    spawnDustPuff(22);
  }

  /* ---- True 2D Physics-Driven Walk & Run Engine (moveToPoint) ---- */
  function stopWalking() {
    moveToken++;
    clearTimeout(crouchTimer);
    if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    motionMode = 'idle';
    if (stageEl) stageEl.classList.remove('is-running');
    if (juiceWrap) {
      juiceWrap.classList.remove('crouch');
      juiceWrap.style.transform = '';
    }
    setLeanAngle(0);
    setVideoPlaybackRate(1.0);
  }

  function moveToPoint(targetX, targetY, opts) {
    opts = opts || {};
    if (sleeping && !opts.allowAsleep) return;
    stopWalking();
    clearTimeout(busyTimer);
    clearTimeout(homeTimer);
    var myMoveToken = ++moveToken;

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
      renderPx(0, 0);
      if (!opts.keepPose) setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      if (typeof onArrive === 'function') onArrive();
      return;
    }

    var isRun = opts.mode === 'run';
    motionMode = isRun ? 'run' : 'walk';
    // walk.webm faces RIGHT (+1); flip (-1) when moving LEFT
    if (Math.abs(dx0) > 6) facing = dx0 < 0 ? -1 : 1;

    var baseSpeed = isRun ? 340 : 185; // px/s
    var durationMs = Math.max(240, Math.min(1450, (dist0 / baseSpeed) * 1000));
    var arcAmp = (Math.abs(dy0) > 26 && dist0 > 70) ? Math.min(26, Math.round(dist0 * 0.06)) : 0;
    var maxLean = isRun ? 6.5 : 2.0;

    var beginMotion = function () {
      if (myMoveToken !== moveToken) return;
      if (juiceWrap) juiceWrap.classList.remove('crouch');
      setPose('walk', 'walk', true);
      if (stageEl) stageEl.classList.toggle('is-running', isRun);
      setVideoPlaybackRate(isRun ? 1.55 : 1.0);
      setLeanAngle(facing * maxLean);
      if (isRun) spawnDustPuff();

      var startTs = performance.now();
      lastDustAt = 0;

      function step(now) {
        if (myMoveToken !== moveToken) return;
        var elapsed = Math.max(0, now - startTs);
        var t = Math.min(1, elapsed / durationMs);
        // Smooth ease-in -> cruise -> ease-out curve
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

        var leanFactor = t > 0.84 ? Math.max(0, (1 - t) / 0.16) : (t < 0.12 ? (t / 0.12) : 1);
        setLeanAngle(Math.round(facing * maxLean * leanFactor * 10) / 10);

        // Rhythmic footstep stride bob (composite translate3d on #eaaLunaJuice)
        var traveled = dist0 * ease;
        var bobTaper = t > 0.88 ? Math.max(0, (1 - t) / 0.12) : 1;
        var bobPx = Math.abs(Math.sin(traveled / 26)) * (isRun ? 5.5 : 2.5) * bobTaper;
        if (juiceWrap) juiceWrap.style.transform = 'translate3d(0,' + (-bobPx.toFixed(1)) + 'px,0)';

        var arcLift = arcAmp ? Math.sin(Math.PI * t) * arcAmp : 0;
        if (isRun && now - lastDustAt > 85 && t > 0.05 && t < 0.88) {
          lastDustAt = now;
          spawnDustPuff();
          spawnSpeedStreak();
        }

        if (t >= 1) {
          curPx = destX;
          curPy = destY;
          posX = curPx / vw;
          if (curPy <= 4 && !opts.preserveEdge) {
            edgeSide = posX < 0.5 ? 'left' : 'right';
            try { localStorage.setItem(SIDE_KEY, edgeSide); } catch (e) {}
          }
          moveRaf = 0;
          motionMode = 'idle';
          if (stageEl) stageEl.classList.remove('is-running');
          if (juiceWrap) juiceWrap.style.transform = '';
          setLeanAngle(0);
          setVideoPlaybackRate(1.0);
          renderPx(0, 0);
          facing = typeof opts.endFacing === 'number' ? opts.endFacing : 1;
          if (isRun || arcAmp > 0) playLandingSquash();
          if (!opts.keepPose) setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
          if (typeof onArrive === 'function') onArrive();
          return;
        }

        renderPx(arcLift, bobPx);
        moveRaf = requestAnimationFrame(step);
      }

      moveRaf = requestAnimationFrame(step);
    };

    // Brief 85ms anticipation crouch before high-speed run sprints
    if (isRun && dist0 >= 55 && juiceWrap && !opts.skipCrouch) {
      var act = getActiveMediaEl();
      if (act) act.style.setProperty('--dir', String(facing));
      juiceWrap.classList.remove('squash');
      juiceWrap.classList.add('crouch');
      crouchTimer = setTimeout(beginMotion, 85);
    } else {
      beginMotion();
    }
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
    // 2 staggered concentric shockwave rings (0ms and 90ms delay)
    for (var ri = 0; ri < 2; ri++) {
      var ring = document.createElement('span');
      ring.className = 'eaa-luna-tap-ring' + (ri === 1 ? ' ring-2' : '');
      ring.style.left = Math.round(cx) + 'px';
      ring.style.top = Math.round(cy) + 'px';
      ring.style.setProperty('--rc', col);
      document.body.appendChild(ring);
      autoRemoveNode(ring, ri === 1 ? 820 : 680);
    }

    // 6 crisp radiating 4-point star sparks centered on the tapped target
    var cols = [col, '#FFD23E', '#FFFFFF'];
    for (var i = 0; i < 6; i++) {
      var sp = document.createElement('span');
      sp.className = 'eaa-luna-tap-sp';
      var ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.25;
      var dist = 28 + Math.random() * 26;
      sp.style.left = Math.round(cx) + 'px';
      sp.style.top = Math.round(cy) + 'px';
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist) + 'px');
      sp.style.setProperty('--rot', Math.round(90 + Math.random() * 140) + 'deg');
      sp.style.background = cols[i % cols.length];
      document.body.appendChild(sp);
      autoRemoveNode(sp, 720);
    }
  }

  function tapEffectOnElement(elOrSel, optsOrColor) {
    var el = resolveElement(elOrSel);
    if (!el) return null;
    var opts = typeof optsOrColor === 'string' ? { color: optsOrColor } : (optsOrColor || {});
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

  function burstSparks(color, count) {
    if (!sparkLayer) return;
    var room = Math.max(0, 14 - sparkLayer.childElementCount);
    var n = Math.min(room, Math.min(14, count || 12));
    if (n <= 0) return;
    var cols = color ? [color, '#FFD23E', '#FFFFFF'] : ['#FFD23E', '#F4B860', '#2FC58A', '#4F9DFF'];
    for (var i = 0; i < n; i++) {
      var sp = document.createElement('span');
      var isStar = (i % 2 === 0);
      sp.className = isStar ? 'luna-sp star4' : 'luna-sp';
      var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.36;
      var dist = 44 + Math.random() * 68;
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 26) + 'px');
      if (isStar) sp.style.setProperty('--rot', Math.round(90 + Math.random() * 150) + 'deg');
      sp.style.background = cols[i % cols.length];
      sparkLayer.appendChild(sp);
      autoRemoveNode(sp, 860);
    }
  }

  function spawnSparkles(color, count) {
    burstSparks(color, count);
  }

  function triggerEffect(kind, opts) {
    opts = opts || {};
    var k = String(kind || '').toLowerCase();
    if (k === 'stars') {
      burstSparks(opts.color || '#FFD23E', opts.count || 18);
      return true;
    }
    if (k === 'stomp') {
      renderPoseFx('angry');
      clearTimeout(fxClearTimer);
      if (curPose !== 'angry') {
        fxClearTimer = setTimeout(function () { if (curPose !== 'angry') renderPoseFx(curPose); }, opts.duration || 1600);
      }
      return true;
    }
    if (k === 'hush') {
      renderPoseFx('shh');
      clearTimeout(fxClearTimer);
      if (curPose !== 'shh') {
        fxClearTimer = setTimeout(function () { if (curPose !== 'shh') renderPoseFx(curPose); }, opts.duration || 2200);
      }
      return true;
    }
    if (k === 'think') {
      renderPoseFx('think');
      clearTimeout(fxClearTimer);
      if (curPose !== 'think') {
        fxClearTimer = setTimeout(function () { if (curPose !== 'think') renderPoseFx(curPose); }, opts.duration || 2200);
      }
      return true;
    }
    if (k === 'listen') {
      renderPoseFx('listen');
      clearTimeout(fxClearTimer);
      if (curPose !== 'listen') {
        fxClearTimer = setTimeout(function () { if (curPose !== 'listen') renderPoseFx(curPose); }, opts.duration || 2200);
      }
      return true;
    }
    if (k === 'land') {
      playLandingSquash();
      return true;
    }
    return false;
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

  var VOICE_CLIPS = {
    greet:      { line: "Hello explorers! Let's speak bright, full English sentences today!", mood: 'cheerful' },
    laugh:      { line: "Haha, that was awesome! Keep up the great energy!", mood: 'excited' },
    sentence:   { line: "Steal from the question! Say a full, three-point sentence!", mood: 'cheerful' },
    writing:    { line: "Pencil ready! Remember capitals, finger spaces, and a full stop!", mood: 'cheerful' },
    star:       { line: "Woohoo! Star author power! You did an amazing job!", mood: 'excited' },
    xp:         { line: "Yay! Bonus XP earned! Way to go, team!", mood: 'excited' },
    think:      { line: "Hmm, let's think carefully! Look closely for the clue!", mood: 'cheerful' },
    timeup:     { line: "Time is up! Pencils down, eyes on me!", mood: 'excited' },
    listen:     { line: "I'm listening closely! Speak nice and clear!", mood: 'gentle' },
    shh:        { line: "Shhh, gentle whisper voices please, explorers!", mood: 'gentle' },
    angry:      { line: "Hey! Whoa, way too loud in here! Quiet voices now please!", mood: 'angry' },
    quiet_win:  { line: "Amazing calm focus! You won the quiet challenge!", mood: 'excited' },
    pick_kid:   { line: "Ooh, who is next? Let's pick our next superstar!", mood: 'excited' },
    beat_clock: { line: "Ready, set, go! Can you beat the clock?", mood: 'excited' },
    dance:      { line: "Dance party time! Let's celebrate together!", mood: 'excited' },
    highfive:   { line: "Up high! Awesome high five, superstar!", mood: 'excited' }
  };

  function playLocalVoiceClip(voiceKey, fallbackText) {
    if (voiceKey) {
      try {
        var au = new Audio(BASE + 'voice/' + voiceKey + '.mp3');
        au.volume = 0.92;
        voiceAudio = au;
        var p = au.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () { if (fallbackText) speakBrowserFallback(fallbackText); });
        }
        return;
      } catch (e) {}
    }
    if (fallbackText) speakBrowserFallback(fallbackText);
  }

  function playVoice(voiceKey, fallbackText, moodOverride) {
    if (isBoardLocked() || isExternalMediaPlaying()) return;
    if (voiceAudio) {
      try { voiceAudio.pause(); voiceAudio.currentTime = 0; } catch (e) {}
      voiceAudio = null;
    }
    var mySpeak = ++speakSeq;
    try { if (root.EAALunaLiveVoice && root.EAALunaLiveVoice.stopTts) root.EAALunaLiveVoice.stopTts(); } catch (e) {}
    if (root.speechSynthesis) { try { root.speechSynthesis.cancel(); } catch (e) {} }
    if (root.EAALunaLiveVoice && typeof root.EAALunaLiveVoice.isLiveActive === 'function' && root.EAALunaLiveVoice.isLiveActive()) {
      return; // Live Gemini session owns audio output
    }

    var clipMeta = voiceKey && VOICE_CLIPS[voiceKey] ? VOICE_CLIPS[voiceKey] : null;
    var spokenLine = String(fallbackText || (clipMeta && clipMeta.line) || '').trim();
    var clipMood = moodOverride || (clipMeta && clipMeta.mood) || 'cheerful';

    // Luna 7.1: Prefer real youthful anime Gemini voice (Leda, cached in memory after 1st play)
    // while NEVER sending a child's name to cloud TTS; fall back seamlessly to local MP3 / browser TTS.
    try {
      var lv = root.EAALunaLiveVoice;
      var canCloud = lv && ((typeof lv.canUseCloudVoice === 'function' && lv.canUseCloudVoice())
        || (typeof lv.hasVoiceCredentials === 'function' && lv.hasVoiceCredentials()));
      if (canCloud && spokenLine && !hasPupilName(spokenLine)) {
        lv.speakExpressive(spokenLine, {
          mood: clipMood,
          stillWanted: function () { return mySpeak === speakSeq; }
        }).then(function (played) {
          if (!played && mySpeak === speakSeq) playLocalVoiceClip(voiceKey, spokenLine);
        }).catch(function () {
          if (mySpeak === speakSeq) playLocalVoiceClip(voiceKey, spokenLine);
        });
        return;
      }
    } catch (e) {}

    playLocalVoiceClip(voiceKey, fallbackText);
  }

  function speakBrowserFallback(text, rateVal) {
    if (!text || !root.speechSynthesis || isBoardLocked() || isExternalMediaPlaying()) return;
    try {
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = typeof rateVal === 'number' ? rateVal : 0.88;
      u.pitch = 1.05;
      var vs = root.speechSynthesis.getVoices() || [];
      var pick = vs.find(function (v) { return /Ava|Samantha|Aria|Google US English/i.test(v.name) && /^en/i.test(v.lang); })
        || vs.find(function (v) { return /^en-US/i.test(v.lang); });
      if (pick) u.voice = pick;
      root.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* A line with a child's name is never sent to an AI voice: the browser's own voice says it. */
  var speakSeq = 0, nameLines = {};
  function hasPupilName(text) {
    var s = String(text || '');
    if (nameLines[s]) return true;
    try {
      var st = root.schoolStore || root.SchoolStore;
      var list = (st && st.state && st.state.students) || [];
      var words = s.toLocaleLowerCase('tr').split(/[^\p{L}]+/u).concat(s.toLowerCase().split(/[^\p{L}]+/u));
      return list.some(function (x) {
        return [x.firstName, x.lastName, x.name].join(' ').split(/[^\p{L}]+/u).some(function (n) {
          return n.length > 1 && !/^(?:pupil|student)$/i.test(n) && (words.indexOf(n.toLocaleLowerCase('tr')) >= 0 || words.indexOf(n.toLowerCase()) >= 0);
        });
      });
    } catch (e) { return true; }
  }
  /** Say a line that holds a child's name. */
  function speakName(text) { nameLines[String(text)] = 1; speakDynamic(text); }

  function speakDynamic(text, customRateOrOpts) {
    if (text) lastSpokenText = String(text);
    if (!text || isBoardLocked() || isExternalMediaPlaying()) return;
    var mySpeak = ++speakSeq;
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e0) {}
    try { if (root.EAALunaLiveVoice && root.EAALunaLiveVoice.stopTts) root.EAALunaLiveVoice.stopTts(); } catch (e1) {}
    if (root.EAALunaLiveVoice && typeof root.EAALunaLiveVoice.isLiveActive === 'function' && root.EAALunaLiveVoice.isLiveActive()) {
      return; // Live Gemini session owns audio output
    }
    var rateVal = typeof customRateOrOpts === 'number'
      ? customRateOrOpts
      : (customRateOrOpts && typeof customRateOrOpts.rate === 'number' ? customRateOrOpts.rate : 0.88);
    var slowFlag = (typeof customRateOrOpts === 'number' && customRateOrOpts <= 0.78)
      || !!(customRateOrOpts && customRateOrOpts.slow);
    var mood = (customRateOrOpts && customRateOrOpts.mood) || (slowFlag ? 'slow' : 'cheerful');

    // Luna 7.0: Try natural expressive Gemini 3.8 TTS first when credentials exist, seamless fallback to browser TTS
    try {
      if (root.EAALunaLiveVoice && typeof root.EAALunaLiveVoice.hasVoiceCredentials === 'function' && root.EAALunaLiveVoice.hasVoiceCredentials() && !hasPupilName(text)) {
        root.EAALunaLiveVoice.speakExpressive(String(text), {
          mood: mood, slow: slowFlag, stillWanted: function () { return mySpeak === speakSeq; }
        }).then(function (played) {
          if (!played && mySpeak === speakSeq) speakBrowserFallback(text, rateVal);
        }).catch(function () {
          if (mySpeak === speakSeq) speakBrowserFallback(text, rateVal);
        });
        return;
      }
    } catch (e) {}
    speakBrowserFallback(text, rateVal);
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
    cancelHighFive();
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
            speakName(chosen.name + ', your turn!');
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
      speakName(chosen.name + ', your turn!');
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
        cancelHighFive();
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
    if (haloEl && visualState === 'listening') {
      var dynScale = 0.94 + Math.min(0.28, (pct / 100) * 0.28);
      haloEl.style.setProperty('--halo-scale', dynScale.toFixed(2));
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
      if (heard) hearAndAct(heard);
      else returnToIdle(800);
    };
    try { rec.start(); } catch (e) { if (micBtn) micBtn.classList.remove('live'); }
  }

  /* ---- Luna 7.0: Dance & Choreography Engine + Gemini Live Voice ---- */
  var moveAnimTimer = 0;

  function clearMoveClasses() {
    clearTimeout(moveAnimTimer);
    if (juiceWrap) {
      juiceWrap.classList.remove('move-dance', 'move-spin', 'move-bow', 'move-stretch');
    }
  }

  function spawnMusicNotes(count) {
    if (!sparkLayer) return;
    var room = Math.max(0, 14 - sparkLayer.childElementCount);
    var n = Math.min(room, Math.min(6, count || 5));
    for (var i = 0; i < n; i++) {
      var el = document.createElement('span');
      el.className = 'luna-note';
      el.innerHTML = (i % 2 === 0) ? NOTE_SVG_1 : NOTE_SVG_2;
      var spread = (i - (n - 1) / 2) * 26 + (Math.random() - 0.5) * 14;
      el.style.setProperty('--dx', Math.round(spread) + 'px');
      el.style.setProperty('--dy', (-52 - Math.round(Math.random() * 34)) + 'px');
      el.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 34) + 'deg');
      el.style.animationDelay = (i * 110) + 'ms';
      sparkLayer.appendChild(el);
      autoRemoveNode(el, 1450);
    }
  }

  function playDanceRiff() {
    if (isBoardLocked() || isExternalMediaPlaying() || focusMode) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!tapActx) tapActx = new AC();
      if (tapActx.state === 'suspended') tapActx.resume().catch(function () {});
      var now = tapActx.currentTime;
      var riff = [[523.25, 0, .13], [659.25, .14, .13], [783.99, .28, .13], [880.0, .42, .13], [783.99, .56, .12], [1046.5, .70, .28]];
      riff.forEach(function (n) {
        var o = tapActx.createOscillator(), g = tapActx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(n[0], now + n[1]);
        g.gain.setValueAtTime(0.001, now + n[1]);
        g.gain.exponentialRampToValueAtTime(0.11, now + n[1] + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + n[1] + n[2]);
        o.connect(g); g.connect(tapActx.destination);
        o.start(now + n[1]); o.stop(now + n[1] + n[2] + 0.03);
      });
    } catch (e) {}
  }

  function performMove(moveName, opts) {
    opts = opts || {};
    if (isBoardLocked()) return false;
    if (sleeping) wake(true);
    closePupilStrip(false);
    clearMoveClasses();
    stopWalking();
    clearTimeout(busyTimer);
    if (!opts.keepSpot) groundIfFloating();

    var mv = String(moveName || 'dance').trim().toLowerCase();
    actionSeq++;
    var mySeq = actionSeq;

    if (mv === 'dance' || mv === 'party') {
      setPose('dance', 'dance', true);
      if (juiceWrap) juiceWrap.classList.add('move-dance');
      spawnMusicNotes(5);
      burstSparks(mv === 'party' ? '#FF5FA2' : '#FFD23E', 8);
      playDanceRiff();
      var dMsg = opts.text || (mv === 'party' ? 'Party time! You earned a celebration dance!' : 'Dance party! Move and groove, explorers!');
      showBubble(dMsg, 4000, false);
      moveAnimTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        clearMoveClasses();
        playLandingSquash();
        setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      }, 3600);
      return true;
    }

    if (mv === 'spin' || mv === 'victory') {
      setPose('cheer', 'cheer', true);
      if (juiceWrap) juiceWrap.classList.add('move-spin');
      burstSparks('#FFD23E', 12);
      playChime('fanfare');
      showBubble(opts.text || 'Wheee! Super victory spin!', 3200, false);
      moveAnimTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        clearMoveClasses();
        playLandingSquash();
        setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      }, 1500);
      return true;
    }

    if (mv === 'bow') {
      setPose('wave', 'wave', true);
      if (juiceWrap) juiceWrap.classList.add('move-bow');
      burstSparks('#F4B860', 8);
      playChime('applause');
      showBubble(opts.text || 'Thank you, thank you, wonderful class!', 3400, false);
      moveAnimTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        clearMoveClasses();
        setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      }, 1600);
      return true;
    }

    if (mv === 'stretch') {
      setPose('jump', 'jump', false);
      if (juiceWrap) juiceWrap.classList.add('move-stretch');
      burstSparks('#2FC58A', 10);
      playChime('bell');
      showBubble(opts.text || 'Hands up high! Big stretch, then one deep breath!', 3800, false);
      moveAnimTimer = setTimeout(function () {
        if (mySeq !== actionSeq) return;
        setPose('wave', 'wave', true);
        moveAnimTimer = setTimeout(function () {
          if (mySeq !== actionSeq) return;
          clearMoveClasses();
          setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
        }, 1600);
      }, 1400);
      return true;
    }

    if (mv === 'march') {
      var vw = Math.max(360, root.innerWidth || 1366);
      var origX = curPx || (posX * vw);
      var delta = origX > vw * 0.5 ? -160 : 160;
      showBubble(opts.text || 'Left, right, left, right! Great marching!', 3400, false);
      playDanceRiff();
      moveToPoint(origX + delta, 0, {
        mode: 'walk',
        preserveEdge: true,
        onArrive: function () {
          if (mySeq !== actionSeq) return;
          moveToPoint(origX, 0, {
            mode: 'walk',
            preserveEdge: true,
            onArrive: function () {
              playLandingSquash();
              setPose('wave', 'wave', true);
              returnToIdle(1200);
            }
          });
        }
      });
      return true;
    }

    if (mv === 'tiptoe') {
      var vw2 = Math.max(360, root.innerWidth || 1366);
      var origX2 = curPx || (posX * vw2);
      var step2 = origX2 > vw2 * 0.5 ? -110 : 110;
      setPose('shh', 'shh', true);
      showBubble(opts.text || 'Tiptoe… super quiet explorers!', 3400, false);
      moveToPoint(origX2 + step2, 0, {
        mode: 'walk',
        preserveEdge: true,
        keepPose: true,
        onArrive: function () {
          if (mySeq !== actionSeq) return;
          setPose('shh', 'shh', true);
          returnHomeEdge(2200);
        }
      });
      return true;
    }

    return performMove('dance', opts);
  }

  function syncLiveVoiceButton() {
    if (!menuRow) return;
    var lb = menuRow.querySelector('[data-lm="live"]');
    if (!lb) return;
    var on = !!(root.EAALunaLiveVoice && typeof root.EAALunaLiveVoice.isLiveActive === 'function' && root.EAALunaLiveVoice.isLiveActive());
    lb.classList.toggle('live-on', on);
    lb.textContent = on ? 'Stop live' : 'Live AI';
  }

  function toggleLiveVoice(force) {
    if (isBoardLocked()) return Promise.resolve({ ok: false, blocked: true });
    if (sleeping) wake(true);
    var lv = root.EAALunaLiveVoice;
    if (!lv) {
      wave('Live AI voice module is loading… try again in a second!', '', true);
      return Promise.resolve({ ok: false, message: 'unavailable' });
    }
    var active = typeof lv.isLiveActive === 'function' && lv.isLiveActive();
    var wantOn = typeof force === 'boolean' ? force : !active;

    if (!wantOn) {
      lv.stopLiveSession();
      syncLiveVoiceButton();
      setVisualState('idle');
      setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
      showBubble('Gemini Live voice ended. Tap Live AI anytime!', 2800, true);
      return Promise.resolve({ ok: true, active: false });
    }

    // No PIN on this device yet: ask for it here, then start by itself
    if (typeof lv.hasVoiceCredentials === 'function' && !lv.hasVoiceCredentials() && root.EAAAiPass && root.EAAAiPass.ask) {
      return root.EAAAiPass.ask().then(function (ok) {
        return ok ? toggleLiveVoice(true) : { ok: false, message: 'no-pin' };
      });
    }

    setPose('listen', 'listen', true);
    setVisualState('listening');
    showBubble('Connecting Gemini Live natural voice…', 8000, true);

    var liveCaption = '';
    return lv.startLiveSession({
      context: buildLiveContextSummary() + (root.EAALunaMind ? '. ' + root.EAALunaMind.knowledge(root.EAALunaBrain && root.EAALunaBrain.getClassroomContext ? root.EAALunaBrain.getClassroomContext() : {}).replace(/\n/g, '. ').slice(0, 1100) : ''),
      onStatus: function (st) {
        syncLiveVoiceButton();
        if (st === 'live' || st === 'connected') {
          setPose('listen', 'listen', true);
          setVisualState('listening');
          showBubble('Live voice is on. Speak to Luna!', 6000, true);
        } else if (st === 'stopped') {
          setVisualState('idle');
          setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
        }
      },
      onSpeaking: function (speaking) {
        if (speaking) {
          setPose('talk', 'talk', true);
          setVisualState('speaking');
        } else if (lv.isLiveActive()) {
          setPose('listen', 'listen', true);
          setVisualState('listening');
        }
      },
      onAudioLevel: function (lvl) {
        if (haloEl && lv.isLiveActive()) {
          var sc = 0.94 + Math.min(0.36, (Number(lvl) || 0) * 0.36);
          haloEl.style.setProperty('--halo-scale', sc.toFixed(2));
        }
      },
      onTranscript: function (src, txt, isFinal) {
        if (src === 'luna' && txt) {
          liveCaption = isFinal ? txt : (liveCaption + txt).slice(-140);
          showBubble(liveCaption, 7000, true);
          if (isFinal) liveCaption = '';
        }
      },
      onToolCall: function (name, args) {
        // Only yes or no goes back to Google: never who was picked, or what is on the screen.
        var done = executeVoiceActions([{ tool: name, args: args || {} }], 'gemini-live:' + name);
        return { ok: !!(done && done.ok) };
      },
      onEnded: function (msg) { syncLiveVoiceButton(); showBubble(msg, 4200, true); },
      onError: function (msg) {
        syncLiveVoiceButton();
        setVisualState('idle');
        setPose('wave', 'wave', true);
        showBubble(msg || 'Live talk did not start. Tap Live AI to try again.', 5200, true);
      }
    }).then(function (res) {
      syncLiveVoiceButton();
      return res;
    });
  }

  /* ---- Luna 6.1: Safe Voice Action Executor (Open, Write, Draw, Remove, Switch Class) ---- */
  var SAFE_VOICE_TOOLS = [
    'write_board', 'draw_board', 'open_tool', 'remove_item', 'open_view', 'switch_class',
    'set_timer', 'pick_pupil', 'high_five', 'look_board', 'celebrate_team',
    'fast_finisher', 'exit_wrap', 'quiet_check', 'focus_mode', 'restless_reset',
    'stuck_sentence', 'class_memory', 'perform_move', 'toggle_live_voice'
  ];
  var lastNavigation = null;

  function isSafeToolName(tool) {
    var t = String(tool || '').trim().toLowerCase();
    if (!t) return false;
    if (root.EAALunaBrain && Array.isArray(root.EAALunaBrain.SAFE_ACTION_TOOLS)) {
      if (root.EAALunaBrain.SAFE_ACTION_TOOLS.indexOf(t) >= 0) return true;
    }
    return SAFE_VOICE_TOOLS.indexOf(t) >= 0;
  }

  function ensureBoardCardsHost() {
    var host = document.getElementById('eaaLunaBoardCards');
    if (!host) {
      host = document.createElement('div');
      host.id = 'eaaLunaBoardCards';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    return host;
  }

  function createWrittenBoardCard(text, styleName) {
    var clean = String(text || '').trim();
    if (!clean) return null;
    var host = ensureBoardCardsHost();
    // Cap visible written cards at 3 so the board stays crisp and zero-overflow
    while (host.children.length >= 3) {
      host.removeChild(host.firstElementChild);
    }
    var card = document.createElement('div');
    var stCls = styleName === 'word' ? ' style-word' : (styleName === 'big' ? ' style-big' : '');
    card.className = 'eaa-luna-written-card' + stCls;
    card.setAttribute('data-luna-card', '1');
    card.innerHTML =
      '<div class="lwc-head">' +
        '<span class="lwc-tag">✏️ Luna Board Card</span>' +
        '<div class="lwc-acts">' +
          '<button type="button" class="lwc-btn read" data-lwc="read">🔊 Read</button>' +
          '<button type="button" class="lwc-btn" data-lwc="close" aria-label="Remove card">✕ Remove</button>' +
        '</div>' +
      '</div>' +
      '<div class="lwc-text">' + esc(clean) + '</div>';
    host.appendChild(card);
    requestAnimationFrame(function () { card.classList.add('on'); });
    var rb = card.querySelector('[data-lwc="read"]');
    if (rb) {
      rb.onclick = function (ev) {
        ev.stopPropagation();
        lastSpokenText = clean;
        setPose('talk', 'talk', true);
        speakDynamic(clean, 0.84);
        returnToIdle(3200);
      };
    }
    var cb = card.querySelector('[data-lwc="close"]');
    if (cb) {
      cb.onclick = function (ev) {
        ev.stopPropagation();
        poofRemoveEl(card);
      };
    }
    return card;
  }

  function poofRemoveEl(el) {
    if (!el || !el.parentNode) return false;
    el.classList.add('poof');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 230);
    return true;
  }

  function submitSmartBoardCommand(cmdText) {
    var inp = document.getElementById('cmdInput');
    var form = document.getElementById('cmdForm');
    var go = document.getElementById('cmdGo');
    if (!inp) return false;
    inp.value = String(cmdText || '').trim();
    if (form && typeof form.requestSubmit === 'function') {
      try { form.requestSubmit(); return true; } catch (e) {}
    }
    if (form) {
      try {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        return true;
      } catch (e) {}
    }
    if (go && typeof go.click === 'function') {
      go.click();
      return true;
    }
    return false;
  }

  function findSmartBoardChip(toolName) {
    var map = {
      question_words: /question\s*words/i,
      three_point: /3-?point|steal/i,
      exit_sentence: /exit\s*sentence/i,
      word_card: /word\s*card|\bword\b/i,
      quiz: /\bquiz\b/i,
      board_race: /board\s*race|\brace\b/i,
      timer: /\btimer\b/i,
      pick: /\bpick\b/i
    };
    var re = map[toolName];
    if (!re) return null;
    var chips = document.querySelectorAll('#quickChips button, .quick-chips button, header button');
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i];
      if (!isElementVisible(b)) continue;
      if (re.test(String(b.textContent || '') + ' ' + String(b.title || ''))) return b;
    }
    return null;
  }

  function executeRemoveItem(target, rawNeedsConfirm) {
    var tgt = String(target || 'card').toLowerCase();
    // Safety rule: clear_board ALWAYS asks 1-tap teacher confirmation!
    if (tgt === 'clear_board' || rawNeedsConfirm === true) {
      groundIfFloating();
      setPose('think', 'think', true);
      var confirmHtml =
        '<div style="font-size:.94rem;font-weight:900;color:#991B1B">Clear the whole board?</div>' +
        '<div style="font-size:.8rem;margin:3px 0 6px">Your drawing and cards will be wiped.</div>' +
        '<div class="luna-act-row">' +
          '<button type="button" class="luna-xp-btn gold" id="lunaConfirmClearBtn">🗑️ Confirm Clear Board</button>' +
          '<button type="button" class="luna-xp-btn ghost" id="lunaKeepBoardBtn">Keep</button>' +
        '</div>';
      showBubbleHtml(confirmHtml, 9000, false);
      var ok = document.getElementById('lunaConfirmClearBtn');
      if (ok) {
        ok.onclick = function (ev) {
          ev.stopPropagation();
          var host = document.getElementById('eaaLunaBoardCards');
          if (host) host.innerHTML = '';
          var clearBtn = document.getElementById('btnClear') || document.getElementById('clearBtn');
          if (clearBtn && typeof clearBtn.click === 'function') clearBtn.click();
          cheer('Board cleared and ready for fresh ideas!', '#2FC58A');
        };
      }
      var keep = document.getElementById('lunaKeepBoardBtn');
      if (keep) {
        keep.onclick = function (ev) {
          ev.stopPropagation();
          wave('Keeping your board safe!', '', false);
        };
      }
      return { ok: true, target: 'clear_board', awaitingConfirm: true };
    }

    if (tgt === 'timer') {
      var stopBtn = document.getElementById('eptStop');
      if (stopBtn && typeof stopBtn.click === 'function') stopBtn.click();
      var pill = document.getElementById('timerPill');
      if (pill && pill.classList && pill.classList.contains('running')) {
        var tog = document.getElementById('tpToggle');
        if (tog && typeof tog.click === 'function') tog.click();
      }
      var rst = document.getElementById('tpReset');
      if (rst && typeof rst.click === 'function') rst.click();
      try { if (root.EAALunaBrain && root.EAALunaBrain.notifyEvent) root.EAALunaBrain.notifyEvent('timer_stop', {}); } catch (e) {}
      wave('Timer stopped!', '', false);
      return { ok: true, target: 'timer', removed: true };
    }

    if (tgt === 'undo') {
      var undoBtn = document.getElementById('btnUndo') || document.getElementById('undoBtn');
      if (undoBtn && !undoBtn.disabled && typeof undoBtn.click === 'function') {
        undoBtn.click();
        wave('Undone!', '', false);
        return { ok: true, target: 'undo', removed: true };
      }
      // Fallback: remove latest Luna written card
      tgt = 'card';
    }

    if (tgt === 'overlay') {
      closePupilStrip(false);
      cancelHighFive();
      var beam = document.getElementById('eaaPartnerBeam');
      if (beam) beam.classList.remove('on');
      ['settings', 'lessonPanel', 'boardsPanel', 'stampPal'].forEach(function (id) {
        var p = document.getElementById(id);
        if (p && p.classList) p.classList.add('hidden');
      });
      wave('Closed!', '', false);
      return { ok: true, target: 'overlay', removed: true };
    }

    // Default: 'card' / 'last_card'
    var host = document.getElementById('eaaLunaBoardCards');
    if (host && host.lastElementChild) {
      poofRemoveEl(host.lastElementChild);
      cheer('Removed the card!', '#2FC58A');
      return { ok: true, target: 'card', removed: true };
    }
    var sbCards = IS_SMARTBOARD ? document.querySelectorAll('#objLayer .obj, .anchor-card, .words-card, .quiz-card') : [];
    if (sbCards.length) {
      var newest = sbCards[sbCards.length - 1];
      var closeX = newest.querySelector && newest.querySelector('.obj-x, .card-x, .close, [aria-label="Close"]');
      if (closeX && typeof closeX.click === 'function') closeX.click();
      else poofRemoveEl(newest);
      cheer('Removed the card!', '#2FC58A');
      return { ok: true, target: 'card', removed: true };
    }
    if (pupilStripEl) {
      closePupilStrip(true);
      return { ok: true, target: 'card', removed: true };
    }
    var beamEl = document.getElementById('eaaPartnerBeam');
    if (beamEl && beamEl.classList.contains('on')) {
      beamEl.classList.remove('on');
      wave('Closed!', '', false);
      return { ok: true, target: 'card', removed: true };
    }
    wave('No cards left to remove!', '', false);
    return { ok: true, target: 'card', removed: false };
  }

  function executeOpenView(target, opts) {
    opts = opts || {};
    var tgt = String(target || '').toLowerCase();
    var viewMap = {
      give_xp: { view: 'board', label: 'Give XP' },
      island: { view: 'home', label: 'Class Island' },
      today: { view: 'today', label: 'Today' },
      games: { view: 'shelf', label: 'Games' },
      shop: { view: 'store-pupil', label: 'Avatar Shop' }
    };
    var urlMap = {
      smart_board: { url: PREFIX + 'smart-board/index.html', label: 'Smart Board' },
      studio: { url: PREFIX + 'studio/index.html', label: 'Lesson Studio' },
      calm_lessons: { url: PREFIX + 'calm-lessons/index.html', label: 'Calm Lessons' },
      lantern_floor: { url: PREFIX + 'season2/floor.html', label: 'Lantern Floor' },
      partner: { url: PREFIX + 'partner/index.html', label: 'Gemini Partner' }
    };

    if (viewMap[tgt]) {
      var vm = viewMap[tgt];
      lastNavigation = { type: 'view', target: tgt, viewId: vm.view };
      if (typeof root.switchView === 'function') {
        root.switchView(vm.view);
        wave('Opened ' + vm.label + '!', '', false);
        return { ok: true, target: tgt, viewId: vm.view };
      }
      var dockBtn = document.querySelector('#eaa-dock button[data-v="' + vm.view + '"]');
      if (dockBtn && typeof dockBtn.click === 'function') {
        dockBtn.click();
        wave('Opened ' + vm.label + '!', '', false);
        return { ok: true, target: tgt, viewId: vm.view };
      }
      var fallbackUrl = PREFIX + 'index.html#' + vm.view;
      lastNavigation = { type: 'url', target: tgt, url: fallbackUrl };
      wave('Opening ' + vm.label + '!', '', false);
      if (!opts.dryRunNav && root.location) {
        setTimeout(function () { root.location.href = fallbackUrl; }, 320);
      }
      return { ok: true, target: tgt, url: fallbackUrl };
    }

    if (urlMap[tgt]) {
      var um = urlMap[tgt];
      lastNavigation = { type: 'url', target: tgt, url: um.url };
      wave('Opening ' + um.label + '!', '', false);
      if (!opts.dryRunNav) {
        setTimeout(function () {
          if (root.PlatformNav && typeof root.PlatformNav.openUrl === 'function') root.PlatformNav.openUrl(um.url);
          else if (root.location) root.location.href = um.url;
        }, 320);
      }
      return { ok: true, target: tgt, url: um.url };
    }
    return { ok: false, target: tgt };
  }

  function executeSwitchClass(classId) {
    var clean = String(classId || '').trim().toUpperCase();
    if (!/^(3A|3B|4A|4B)$/.test(clean)) return { ok: false, classId: clean };
    var matchedId = clean;
    try {
      if (root.schoolStore && typeof root.schoolStore.getClasses === 'function') {
        var classes = root.schoolStore.getClasses() || [];
        var found = classes.find(function (c) {
          var s = String((c && (c.name || c.id)) || '').toUpperCase();
          return s === clean || s.indexOf(clean) >= 0;
        });
        if (found && found.id) {
          matchedId = found.id;
          if (typeof root.schoolStore.setActiveClass === 'function') root.schoolStore.setActiveClass(found.id);
        }
      }
    } catch (e) {}
    try { localStorage.setItem('adventure_active_class', matchedId); } catch (e) {}
    // Sync platform top select or lesson class switcher if present
    var topSel = document.querySelector('#eaa-top select');
    if (topSel && topSel.options) {
      for (var i = 0; i < topSel.options.length; i++) {
        var opt = topSel.options[i];
        if (opt.value === matchedId || String(opt.textContent || '').toUpperCase().indexOf(clean) >= 0) {
          topSel.value = opt.value;
          try { topSel.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
          break;
        }
      }
    }
    var lessonSw = document.querySelector('#class-sw button[data-c="' + clean.toLowerCase() + '"]');
    if (lessonSw && typeof lessonSw.click === 'function') lessonSw.click();
    try {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.notifyEvent === 'function') {
        root.EAALunaBrain.notifyEvent('lesson_phase', { activeClass: clean });
      }
    } catch (e) {}
    if (!showClassMemoryWhisper(clean)) {
      wave('Switched to Class ' + clean + '!', '', false);
    }
    return { ok: true, classId: clean, storeId: matchedId };
  }

  function executeVoiceActions(actions, rawUtterance, opts) {
    opts = opts || {};
    if (isBoardLocked()) return { ok: false, blocked: true, executed: [] };
    if (!Array.isArray(actions) || !actions.length) return { ok: false, executed: [] };

    var valid = [];
    for (var i = 0; i < actions.length; i++) {
      var a = actions[i];
      if (!a || !isSafeToolName(a.tool)) continue;
      var args = (a.args && typeof a.args === 'object') ? Object.assign({}, a, a.args) : Object.assign({}, a);
      valid.push({ tool: String(a.tool).toLowerCase(), args: args });
    }
    if (!valid.length) return { ok: false, executed: [] };

    var hasWriteBoard = valid.some(function (x) { return x.tool === 'write_board'; });
    var hasPerformMove = valid.some(function (x) { return x.tool === 'perform_move'; });
    var executed = [];

    for (var k = 0; k < valid.length; k++) {
      var item = valid[k];
      var t = item.tool;
      var p = item.args;

      if (t === 'write_board') {
        var cardText = String(p.text || '').trim();
        var card = createWrittenBoardCard(cardText, p.style || 'sentence');
        if (card) {
          lastSpokenText = cardText;
          if (!hasPerformMove) {
            interactWithElement(card, {
              mode: 'run',
              color: '#F4B860',
              pose: 'talk',
              sparks: 12,
              chime: 'bell',
              html: '<div>✏️ Written on the board!</div>' + renderFollowUpChipsHtml('answer', { text: cardText }),
              duration: 6500,
              onTap: function () {
                wireFollowUpChips('answer', { text: cardText });
                speakDynamic(cardText);
              },
              returnDelay: 6700
            });
          } else {
            tapEffectOnElement(card, '#F4B860');
          }
          executed.push({ tool: t, ok: true, text: cardText });
        }
      } else if (t === 'draw_board') {
        var subj = String(p.subject || p.text || '').trim();
        if (subj) {
          var did = submitSmartBoardCommand('/draw ' + subj);
          cheer(did ? ('Drawing ' + subj + '!') : ('Open Smart Board to draw ' + subj + '!'), '#F4B860');
          executed.push({ tool: t, ok: true, subject: subj, submitted: did });
        }
      } else if (t === 'open_tool') {
        var toolKey = String(p.tool_name || p.target || p.subtool || (typeof p.tool === 'string' && p.tool !== 'open_tool' ? p.tool : '') || '').toLowerCase();
        var topic = String(p.topic || '').trim();
        if (toolKey === 'pick') {
          pickAndTapPupil();
          executed.push({ tool: t, ok: true, subtool: 'pick' });
        } else if (topic && (toolKey === 'word_card' || toolKey === 'quiz')) {
          var prefixCmd = toolKey === 'quiz' ? '/quiz ' : '/word ';
          var okSub = submitSmartBoardCommand(prefixCmd + topic);
          wave('Opening ' + toolKey.replace('_', ' ') + ' for ' + topic + '!', '', false);
          executed.push({ tool: t, ok: true, subtool: toolKey, topic: topic, submitted: okSub });
        } else {
          var chipBtn = findSmartBoardChip(toolKey);
          if (chipBtn) {
            interactWithElement(chipBtn, {
              mode: 'run',
              color: '#1F8A8A',
              pose: 'wave',
              chime: 'bell',
              text: 'Opening ' + (chipBtn.textContent || toolKey).trim() + '!',
              duration: 3400,
              onTap: function () {
                if (typeof chipBtn.click === 'function') chipBtn.click();
              },
              returnDelay: 3600
            });
            executed.push({ tool: t, ok: true, subtool: toolKey, clicked: true });
          } else {
            wave('Opening ' + (toolKey || 'board tool').replace(/_/g, ' ') + '!', '', false);
            executed.push({ tool: t, ok: true, subtool: toolKey, clicked: false });
          }
        }
      } else if (t === 'remove_item') {
        var remRes = executeRemoveItem(p.target, p.needsConfirm);
        executed.push(Object.assign({ tool: t }, remRes));
      } else if (t === 'open_view') {
        var viewRes = executeOpenView(p.target, opts);
        executed.push(Object.assign({ tool: t }, viewRes));
      } else if (t === 'switch_class') {
        var clsRes = executeSwitchClass(p.classId || p.target);
        executed.push(Object.assign({ tool: t }, clsRes));
      } else if (t === 'set_timer') {
        var secs = Math.max(5, Math.min(1800, Number(p.seconds) || 300));
        var tLbl = p.label || (formatDurationLabel(secs) + ' Timer');
        if (hasWriteBoard) {
          // Compound write_board + set_timer: start the real timer cleanly without hijacking Luna away from the written card!
          lastTimerStartAt = Date.now();
        }
        var started = false;
        try {
          if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.handleIncoming === 'function') {
            root.EAAPartnerBridge.handleIncoming({ msgId: 'vtimer_' + Date.now() + '_' + k, type: 'timer', seconds: secs, label: tLbl });
            started = true;
          }
        } catch (e) {}
        if (!started) {
          try {
            if (root.EAALunaBrain && typeof root.EAALunaBrain.onTimerSet === 'function') {
              root.EAALunaBrain.onTimerSet(secs, tLbl, findVisibleTimerElement());
              started = true;
            }
          } catch (e) {}
        }
        if (!started && !hasWriteBoard) checkTimer(secs, 'start');
        executed.push({ tool: t, ok: true, seconds: secs });
      } else if (t === 'pick_pupil') {
        pickAndTapPupil();
        executed.push({ tool: t, ok: true });
      } else if (t === 'high_five') {
        startHighFive(p.pupilName || p.name || '');
        executed.push({ tool: t, ok: true });
      } else if (t === 'look_board') {
        lookAtBoard();
        executed.push({ tool: t, ok: true });
      } else if (t === 'celebrate_team') {
        celebrateTeam(p.team || 'blue', 0); // a cheer only: voice never gives points
        executed.push({ tool: t, ok: true, team: p.team || 'blue' });
      } else if (t === 'fast_finisher') {
        showFastFinisher(p.grade);
        executed.push({ tool: t, ok: true });
      } else if (t === 'exit_wrap') {
        triggerSituation('exit_wrap', p);
        executed.push({ tool: t, ok: true });
      } else if (t === 'quiet_check') {
        shh(p.text || 'Shhh… soft voices please, explorers!');
        executed.push({ tool: t, ok: true });
      } else if (t === 'focus_mode') {
        setFocusMode(typeof p.on === 'boolean' ? p.on : true);
        executed.push({ tool: t, ok: true });
      } else if (t === 'restless_reset') {
        triggerSituation('restless_reset', p);
        executed.push({ tool: t, ok: true });
      } else if (t === 'stuck_sentence') {
        triggerSituation('stuck_sentence', p);
        executed.push({ tool: t, ok: true });
      } else if (t === 'class_memory') {
        showClassMemoryWhisper(p.classId);
        executed.push({ tool: t, ok: true });
      } else if (t === 'perform_move') {
        performMove(p.move || 'dance', { text: p.text, keepSpot: hasWriteBoard });
        executed.push({ tool: t, ok: true, move: p.move || 'dance' });
      } else if (t === 'toggle_live_voice') {
        toggleLiveVoice(typeof p.on === 'boolean' ? p.on : undefined);
        executed.push({ tool: t, ok: true, on: p.on });
      }
    }

    return { ok: executed.length > 0, executed: executed };
  }

  /* ---- Local Adaptive Intent Dispatch (thinkAndAct) + Unified hearAndAct + Gemini 4 Tool-Calling ---- */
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

  /* The AI needs Luna's mind, the PIN and the internet */
  function canThink() {
    if (!root.EAALunaMind || !(root.SUPABASE_CONFIG || {}).url || (root.navigator && root.navigator.onLine === false)) return false;
    var pin = '';
    try { pin = (localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) {}
    if (!pin && root.EAAAiPass && root.EAAAiPass.pin) pin = root.EAAAiPass.pin();
    return !!pin && !/^(AIza|AQ\.)/.test(pin);
  }

  async function hearAndAct(utterance, opts) {
    if (isBoardLocked()) return { ok: false, blocked: true };
    var text = String(utterance || '').trim();
    if (!text) return { ok: false, intent: 'empty' };
    opts = opts || {};

    // A real question goes to the real AI, with memory. Quick orders stay instant. No internet or no answer: the old way below.
    if (canThink() && root.EAALunaMind.isTalk(text)) {
      var smart = await answerWithGemini(text, Object.assign({}, opts, { skipLocal: true, quietFail: true }));
      if (smart && smart.ok) return smart;
      opts = Object.assign({}, opts, { noNet: true }); // already tried: do not make the teacher wait twice
    }

    // 1) Try local zero-latency Voice Action Planner first (compound + open/write/draw/remove)
    if (root.EAALunaBrain && typeof root.EAALunaBrain.planVoiceActions === 'function') {
      try {
        var ctx = typeof root.EAALunaBrain.getClassroomContext === 'function' ? root.EAALunaBrain.getClassroomContext() : {};
        var plan = root.EAALunaBrain.planVoiceActions(text, ctx);
        if (plan && plan.matched && Array.isArray(plan.actions) && plan.actions.length) {
          var exec = executeVoiceActions(plan.actions, text, opts);
          if (root.EAALunaMind) { root.EAALunaMind.remember('teacher', text); root.EAALunaMind.remember('luna', plan.summary || 'Done.'); }
          return { ok: true, source: 'local_plan', intent: plan.actions[0].tool, actions: plan.actions, executed: exec.executed, summary: plan.summary || '' };
        }
      } catch (e) {}
    }

    // 2) Try local single-intent classifier
    var localAct = thinkAndAct(text, opts);
    if (localAct && localAct.intent && localAct.intent !== 'gemini_ask' && localAct.handled !== false) {
      return Object.assign({ ok: true, source: 'local_intent' }, localAct);
    }

    // 3) Fall back to Gemini 4 Structured Tool-Action Partner + Q&A
    return answerWithGemini(text, opts);
  }

  async function answerWithGemini(question, opts) {
    if (isBoardLocked()) return;
    opts = opts || {};
    var mind = canThink() ? root.EAALunaMind : null;
    if (mind && !opts.skipLocal && mind.isTalk(question)) opts = Object.assign({}, opts, { skipLocal: true });
    setPose('think', 'think', true);

    // Try instant zero-latency local plan & intent first if called directly
    if (!opts.skipLocal) {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.planVoiceActions === 'function') {
        try {
          var p0 = root.EAALunaBrain.planVoiceActions(question, typeof root.EAALunaBrain.getClassroomContext === 'function' ? root.EAALunaBrain.getClassroomContext() : {});
          if (p0 && p0.matched && Array.isArray(p0.actions) && p0.actions.length) {
            var e0 = executeVoiceActions(p0.actions, question, opts);
            return { ok: true, source: 'local_plan', intent: p0.actions[0].tool, actions: p0.actions, executed: e0.executed };
          }
        } catch (e) {}
      }
      var localAct = thinkAndAct(question, opts);
      if (localAct && localAct.intent && localAct.intent !== 'gemini_ask' && localAct.handled !== false) {
        return localAct;
      }
    }

    showBubble('🤔 Thinking about “' + question.slice(0, 46) + '”…', 10000, false);

    var liveCtx = buildLiveContextSummary();
    var pin = '';
    try { pin = (localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) {}
    if (!pin && root.EAAAiPass && root.EAAAiPass.pin) pin = root.EAAAiPass.pin();
    var isDirectKey = /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(pin);
    var cfg = root.SUPABASE_CONFIG || {};
    var replyText = '', sayText = '';
    var plannedActions = [];

    if (isDirectKey) {
      var models = ['gemini-4-neon', 'gemini-helium', 'gemini-3.5-flash-lite'];
      var sysToolPrompt = 'You are Luna, a warm anime English co-teacher for 8-10 year old A1 learners. ' +
        'Live classroom context: [' + liveCtx + ']. ' +
        'Return ONLY JSON: {"reply":"max 2 short simple sentences","speakLine":"short warm spoken line","actions":[{"tool":"...","args":{}}]}. ' +
        'Allowed tools ONLY (leave actions:[] if pure Q&A): ' + SAFE_VOICE_TOOLS.join(', ') + '. ' +
        'User said: "' + question + '"';
      for (var mi = 0; mi < models.length && !replyText; mi++) {
        var ctl = root.AbortController ? new root.AbortController() : null;
        var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
        try {
          var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[mi] + ':generateContent', {
            method: 'POST',
            signal: ctl ? ctl.signal : undefined,
            headers: { 'x-goog-api-key': pin, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: sysToolPrompt }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
            })
          });
          if (r.ok) {
            var j = await r.json();
            var rawOut = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('').trim();
            try {
              var parsed = JSON.parse(rawOut.replace(/^```json\s*|\s*```$/g, ''));
              replyText = parsed.speakLine || parsed.reply || '';
              if (Array.isArray(parsed.actions)) plannedActions = parsed.actions;
            } catch (parseErr) {
              replyText = rawOut;
            }
          }
        } catch (e) {}
        clearTimeout(tm);
      }
    }
    if (!replyText && cfg.url && pin && !opts.noNet) {
      var ctl2 = root.AbortController ? new root.AbortController() : null, tm2 = setTimeout(function () { if (ctl2) ctl2.abort(); }, 25000);
      try {
        var hdr = { 'Content-Type': 'application/json', 'x-board-pin': pin };
        if (cfg.anonKey) hdr.apikey = cfg.anonKey;
        var callAi = function (payload) {
          return fetch(cfg.url.replace(/\/$/, '') + '/functions/v1/smartboard-ai', { method: 'POST', headers: hdr, signal: ctl2 ? ctl2.signal : undefined, body: JSON.stringify(payload) });
        };
        var simple = { task: 'partner_ask', text: root.EAALunaMind ? root.EAALunaMind.hideNames(question) : question, context: liveCtx };
        var r2 = await callAi(mind
            ? { task: 'luna_chat', text: mind.hideNames(question), context: liveCtx, history: mind.history(), know: mind.knowledge(root.EAALunaBrain && root.EAALunaBrain.getClassroomContext ? root.EAALunaBrain.getClassroomContext() : {}) }
            : simple);
        var j2 = await r2.json().catch(function () { return {}; });
        if (mind && j2 && j2.error === 'bad_task') { // the server is still the older one
          r2 = await callAi(simple);
          j2 = await r2.json().catch(function () { return {}; });
          if (j2 && j2.data) j2.data = { reply: j2.data.speakLine || j2.data.reply, say: '' };
        }
        if (r2.ok && j2 && j2.data) {
          replyText = (mind ? j2.data.reply || j2.data.say : j2.data.speakLine || j2.data.reply) || '';
          sayText = mind ? j2.data.say || '' : '';
          if (Array.isArray(j2.data.actions)) plannedActions = j2.data.actions;
        }
      } catch (e) {}
      clearTimeout(tm2);
    }

    // Validate & execute any safe Gemini-returned actions (strict allowlist!)
    if (plannedActions.length) {
      var safeList = plannedActions.filter(function (a) { return a && isSafeToolName(a.tool); }).map(function (a) {
        if (a.tool === 'remove_item' && ((a.args && a.args.target) || a.target) === 'clear_board') {
          a.args = Object.assign({}, a.args, { target: 'clear_board', needsConfirm: true });
        }
        return a;
      });
      if (safeList.length) {
        executeVoiceActions(safeList, question, opts);
      }
    }

    if (!replyText && opts.quietFail) { showBubble(''); return { ok: false, source: 'none', actions: [] }; }
    if (!replyText && opts.fromPhone) { // the phone shows the teacher that nothing happened; the class sees nothing
      showBubble('');
      setPose('idle', 'idle', true);
      return { ok: false, source: 'none', actions: [] };
    }
    var failed = !replyText;
    if (!replyText) {
      replyText = pin ? 'Sorry, I cannot think right now. Please ask me again in a minute.' : 'I need the Board PIN to answer questions.';
    }
    var reply = replyText.trim();
    if (mind && !failed) { mind.remember('teacher', question); mind.remember('luna', reply); }
    lastSpokenText = sayText || reply;
    // "Clear the whole board?" waits for the teacher's tap: her answer must not cover it
    if (plannedActions.some(function (a) { return a && a.tool === 'remove_item' && ((a.args && a.args.target) || a.target) === 'clear_board'; })) {
      playVoice('', sayText || reply);
      return { ok: true, source: 'gemini', reply: reply, actions: plannedActions };
    }
    setPose('talk', 'talk', true);
    showBubbleHtml(
      '<div class="luna-answer' + (reply.length > 110 ? ' is-long' : '') + '">' + esc(reply).replace(/\n+/g, '<br>') + '</div>' + renderFollowUpChipsHtml('answer', { text: reply }),
      Math.min(45000, Math.max(5800, reply.length * 95)),
      true
    );
    wireFollowUpChips('answer', { text: reply });
    playVoice('', sayText || reply);
    returnToIdle(Math.max(3200, Math.min(6800, reply.length * 60)));
    return { ok: true, source: 'gemini', reply: reply, actions: plannedActions };
  }

  /* ---- 1. Predictive Next-Step Follow-Up Chips ---- */
  function getFollowUpChipsList(kind, ctx) {
    if (root.EAALunaBrain && typeof root.EAALunaBrain.getFollowUpChips === 'function') {
      try {
        var fromBrain = root.EAALunaBrain.getFollowUpChips(kind, ctx || {});
        if (Array.isArray(fromBrain) && fromBrain.length) return fromBrain.slice(0, 3);
      } catch (e) {}
    }
    if (kind === 'drop_timer') {
      return [
        { id: 'add1m', label: '⏱ +1 Min' },
        { id: 'set5m', label: '⏱ Reset 5m' },
        { id: 'check', label: '✓ Check' }
      ];
    }
    if (kind === 'drop_pupil') {
      return [
        { id: 'xp5', label: '⭐ +5 XP' },
        { id: 'high5', label: '🙌 High-5' },
        { id: 'pick', label: '🎯 Next Kid' }
      ];
    }
    if (kind === 'high_five') {
      return [
        { id: 'xp5', label: '⭐ +5 XP' },
        { id: 'pick', label: '🎯 Next Kid' }
      ];
    }
    if (kind === 'board_look') {
      return [
        { id: 'slower', label: '🔊 Slower' },
        { id: 'xp', label: '⭐ +5 XP' },
        { id: 'high5', label: '🙌 High-5' }
      ];
    }
    if (kind === 'drop_card') {
      return [
        { id: 'slower', label: '🔊 Slower' },
        { id: 'high5', label: '🙌 High-5' },
        { id: 'pick', label: '🎯 Next Kid' }
      ];
    }
    return [
      { id: 'slower', label: '🔊 Slower' },
      { id: 'xp', label: '⭐ +5 XP' },
      { id: 'pick', label: '🎯 Next Kid' }
    ];
  }

  function renderFollowUpChipsHtml(kind, ctx) {
    var chips = getFollowUpChipsList(kind, ctx);
    if (!chips.length) return '';
    return '<div class="luna-follow-row">' + chips.map(function (c) {
      var goldCls = (c.id === 'xp' || c.id === 'xp5' || c.id === 'high5') ? ' gold' : '';
      return '<button type="button" class="luna-chip-btn' + goldCls + '" data-lchip="' + esc(c.id) + '">' + esc(c.label) + '</button>';
    }).join('') + '</div>';
  }

  function wireFollowUpChips(kind, ctx) {
    ctx = ctx || {};
    if (!bubbleBody) return;
    var btns = bubbleBody.querySelectorAll('button[data-lchip]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function (ev) {
        ev.stopPropagation();
        var cid = this.getAttribute('data-lchip');
        if (cid === 'slower') {
          var line = ctx.text || lastSpokenText || 'Great job, explorers!';
          setPose('talk', 'talk', true);
          speakDynamic(line, 0.72);
          returnToIdle(3200);
          return;
        }
        if (cid === 'xp' || cid === 'xp5') {
          if (ctx.pupil && ctx.pupil.id) {
            var how = awardKidXp(ctx.pupil);
            this.textContent = how === 'given' ? '✓ +5 XP given' : how === 'waiting' ? '✓ +5 XP saved' : how === 'cheer' ? '✓ Well done!' : 'No XP given';
            this.disabled = !!how;
            try { if (isGiveXpPage() && root.ClassBoard && typeof root.ClassBoard.render === 'function') root.ClassBoard.render(); } catch (e) {}
          } else {
            jump('⭐ Awesome job, class! Keep shining!', '#2FC58A', 'star');
          }
          return;
        }
        if (cid === 'high5') {
          startHighFive(ctx.pupilName || (ctx.pupil && ctx.pupil.name) || '');
          return;
        }
        if (cid === 'pick') {
          pickAndTapPupil();
          return;
        }
        if (cid === 'add1m' || cid === 'set5m') {
          var secs = cid === 'set5m' ? 300 : 60;
          var lbl = cid === 'set5m' ? '5-Minute Focus' : '1-Minute Boost';
          try {
            if (root.EAAPartnerBridge && typeof root.EAAPartnerBridge.handleIncoming === 'function') {
              root.EAAPartnerBridge.handleIncoming({ msgId: 'chip_' + Date.now(), type: 'timer', seconds: secs, label: lbl });
            } else if (root.EAALunaBrain && typeof root.EAALunaBrain.onTimerSet === 'function') {
              root.EAALunaBrain.onTimerSet(secs, lbl, findVisibleTimerElement());
            } else {
              checkTimer(secs, 'start');
            }
          } catch (e) { checkTimer(secs, 'start'); }
          return;
        }
        if (cid === 'check') {
          var tEl = findVisibleTimerElement();
          var tTxt = tEl ? String(tEl.textContent || '').trim() : '';
          var rem = (root.EAALunaBrain && typeof root.EAALunaBrain.parseClockSeconds === 'function')
            ? root.EAALunaBrain.parseClockSeconds(tTxt)
            : 0;
          checkTimer(rem || 0, 'start', tEl);
        }
      };
    }
  }

  /* ---- 2. Drag & Drop Context Magic (Pupil / Timer / Team / Card / Inertia Flick) ---- */
  function clearDropHover() {
    if (hoveredDropEl) {
      try { hoveredDropEl.classList.remove('eaa-luna-drop-hover'); } catch (e) {}
      hoveredDropEl = null;
    }
  }

  function classifyDropTarget(clientX, clientY) {
    if (typeof document.elementsFromPoint !== 'function') return null;
    var prevPe = spriteWrap ? spriteWrap.style.pointerEvents : '';
    if (spriteWrap) spriteWrap.style.pointerEvents = 'none';
    var stack = [];
    try { stack = document.elementsFromPoint(clientX, clientY) || []; } catch (e) {}
    if (spriteWrap) spriteWrap.style.pointerEvents = prevPe || 'auto';

    for (var i = 0; i < stack.length; i++) {
      var node = stack[i];
      if (!node || node.nodeType !== 1) continue;
      if (wrap && wrap.contains && wrap.contains(node)) continue;

      // 1) Pupil tile
      var pupilEl = node.closest && node.closest('.gb-tile[data-id], .cb-st[data-id], .cb-kid[data-id], .cb-student[data-id], .classroom-student-card[data-student-id], .student-card[data-student-id], [data-student-id]');
      if (pupilEl && isElementVisible(pupilEl)) {
        var pid = pupilEl.getAttribute('data-id') || pupilEl.getAttribute('data-student-id') || (pupilEl.id && pupilEl.id.indexOf('cb-') === 0 ? pupilEl.id.slice(3) : '');
        var nmEl = pupilEl.querySelector && pupilEl.querySelector('b.n, .cb-hero-name, .gb-name, .student-card-name, b, .name');
        var nm = (nmEl && nmEl.textContent) ? nmEl.textContent.trim().split(/\s+/)[0] : '';
        var roster = readActiveClassPupils();
        var match = roster.list.find(function (k) { return k.id === pid; });
        var pupilObj = match || { id: pid || 'demo-drop', name: nm || 'Explorer', classId: roster.clsId };
        return { kind: 'pupil', el: pupilEl, pupil: pupilObj };
      }

      // 2) Timer
      var timerEl = node.closest && node.closest('#timerPill, #btnTimer, #tpClock, #timerDisplay, #timerBtn, #eaaPartnerTimer, #btn-timer');
      if (timerEl && isElementVisible(timerEl)) {
        return { kind: 'timer', el: timerEl };
      }

      // 3) Team Pill
      var teamEl = node.closest && node.closest('.sb-tpill[data-sb-team], .team-pill[data-ti], .cb-team-pod, [data-team]');
      if (teamEl && isElementVisible(teamEl)) {
        var rawTeam = teamEl.getAttribute('data-sb-team') || teamEl.getAttribute('data-ti') || teamEl.getAttribute('data-team') || teamEl.className || 'blue';
        var tk = 'blue';
        if (/pink|0|ember/i.test(rawTeam)) tk = 'pink';
        else if (/yellow|2|spark/i.test(rawTeam)) tk = 'yellow';
        else if (/green|3|flora/i.test(rawTeam)) tk = 'green';
        return { kind: 'team', el: teamEl, teamKey: tk };
      }

      // 4) Smart Board Card / Word / Text
      var cardEl = node.closest && node.closest('.anchor-card, .words-card, .sb-card, [data-word]');
      if (cardEl && isElementVisible(cardEl)) {
        var cText = (cardEl.getAttribute('data-word') || cardEl.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140);
        return { kind: 'card', el: cardEl, text: cText };
      }
    }
    return null;
  }

  function updateDropHover(clientX, clientY) {
    var hit = classifyDropTarget(clientX, clientY);
    var nextEl = hit ? hit.el : null;
    if (nextEl !== hoveredDropEl) {
      clearDropHover();
      if (nextEl) {
        hoveredDropEl = nextEl;
        hoveredDropEl.classList.add('eaa-luna-drop-hover');
      }
    }
    return hit;
  }

  function handleDropOnTarget(clientX, clientY) {
    clearDropHover();
    if (carryEl) carryEl.classList.remove('on');
    var hit = classifyDropTarget(clientX, clientY);
    if (!hit) return null;

    actionSeq++;
    var mySeq = actionSeq;
    clearTileHighlights();

    if (hit.kind === 'pupil') {
      var p = hit.pupil;
      var spot = computeStandPointForElement(hit.el, true, true);
      curPx = spot.x;
      curPy = spot.y;
      if (spot.placedBeside) {
        bubbleSideForce = spot.x >= (spot.rect.left + spot.rect.width / 2) ? 'side-right' : 'side-left';
      } else {
        bubbleSideForce = spot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
      }
      renderPx(0, 0);
      playLandingSquash();
      hit.el.classList.add('eaa-luna-spotlight');
      tapEffectOnElement(hit.el, '#F4B860');
      setPose('jump', 'jump', false);
      playChime('fanfare');
      burstSparks('#FFD23E', 14);
      var cheerLine = p.name + ', awesome job!';
      lastSpokenText = cheerLine;
      speakName(cheerLine);
      var html =
        '<div style="font-size:.74rem;color:#0F5257;text-transform:uppercase;letter-spacing:.03em">Luna Landed On</div>' +
        '<div style="font-size:1.06rem;font-weight:900;margin:3px 0">' + esc(cheerLine) + '</div>' +
        renderFollowUpChipsHtml('drop_pupil', { pupil: p, pupilName: p.name, text: cheerLine });
      showBubbleHtml(html, 8200, false);
      wireFollowUpChips('drop_pupil', { pupil: p, pupilName: p.name, text: cheerLine });
      setTimeout(function () { if (mySeq === actionSeq) clearTileHighlights(); }, 8200);
      returnHomeEdge(8400);
      return hit;
    }

    if (hit.kind === 'timer') {
      var tSpot = computeStandPointForElement(hit.el, true, false);
      curPx = tSpot.x;
      curPy = tSpot.y;
      bubbleSideForce = tSpot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
      renderPx(0, 0);
      playLandingSquash();
      tapEffectOnElement(hit.el, '#F4B860');
      var rawClock = String(hit.el.textContent || '').trim();
      var parsedSec = (root.EAALunaBrain && typeof root.EAALunaBrain.parseClockSeconds === 'function')
        ? root.EAALunaBrain.parseClockSeconds(rawClock)
        : null;
      var tLine = parsedSec != null
        ? (formatDurationLabel(parsedSec) + ' on the clock! Keep going!')
        : 'Classroom timer ready! Pick a preset below!';
      lastSpokenText = tLine;
      setPose('talk', 'talk', true);
      speakDynamic(tLine);
      showBubbleHtml(
        '<div style="font-size:.92rem;font-weight:900;color:#0F5257">⏱ ' + esc(tLine) + '</div>' +
        renderFollowUpChipsHtml('drop_timer', { text: tLine }),
        7600,
        false
      );
      wireFollowUpChips('drop_timer', { text: tLine });
      returnHomeEdge(7800);
      return hit;
    }

    if (hit.kind === 'team') {
      playLandingSquash();
      var info = TEAM_BY_KEY[hit.teamKey] || TEAM_BY_KEY.blue;
      celebrateTeam(info.key, 0, hit.el, info.name + ' — Go team!');
      return hit;
    }

    if (hit.kind === 'card') {
      var cSpot = computeStandPointForElement(hit.el, true, false);
      curPx = cSpot.x;
      curPy = cSpot.y;
      bubbleSideForce = cSpot.x > (root.innerWidth || 1366) * 0.52 ? 'side-left' : 'side-right';
      renderPx(0, 0);
      playLandingSquash();
      tapEffectOnElement(hit.el, '#1F8A8A');
      var readLine = hit.text || 'Let\'s read this card together!';
      lastSpokenText = readLine;
      setPose('talk', 'talk', true);
      speakDynamic(readLine, 0.80);
      showBubbleHtml(
        '<div style="font-size:.74rem;color:#0F5257;text-transform:uppercase">Reading Aloud</div>' +
        '<div style="margin:3px 0">' + esc(readLine) + '</div>' +
        renderFollowUpChipsHtml('drop_card', { text: readLine }),
        8200,
        false
      );
      wireFollowUpChips('drop_card', { text: readLine });
      returnHomeEdge(8400);
      return hit;
    }
    return null;
  }

  /* ---- 3. Press & Hold Walkie-Talkie Mic (450ms Long-Press) ---- */
  function startWalkieTalkie() {
    if (isBoardLocked()) return;
    if (sleeping) wake(true);
    walkieActive = true;
    dragging = false;
    clearDropHover();
    if (carryEl) carryEl.classList.remove('on');
    stopWalking();
    clearTimeout(busyTimer);
    setPose('listen', 'listen', true);
    setVisualState('listening');
    playChime('bell');
    showBubble('🎙️ Walkie-Talkie ON — hold & speak, release to send!', 9500, false);

    var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) return;
    try {
      var rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.continuous = false;
      var heard = '';
      rec.onresult = function (ev) {
        if (ev.results && ev.results[0] && ev.results[0][0]) heard = ev.results[0][0].transcript.trim();
      };
      rec.onerror = function () {
        walkieActive = false;
        walkieRec = null;
        setVisualState('idle');
      };
      rec.onend = function () {
        walkieActive = false;
        walkieRec = null;
        if (heard) hearAndAct(heard);
        else {
          setVisualState('idle');
          returnToIdle(800);
        }
      };
      walkieRec = rec;
      rec.start();
    } catch (e) {
      walkieRec = null;
    }
  }

  function stopWalkieTalkie() {
    if (!walkieActive) return;
    walkieActive = false;
    if (walkieRec) {
      try { walkieRec.stop(); } catch (e) {}
      walkieRec = null;
    } else {
      setVisualState('idle');
    }
  }

  /* ---- 4. High-Five Luna Kid Reward Mode ---- */
  function cancelHighFive() {
    highFiveCtx = null;
    if (highFiveEl) highFiveEl.classList.remove('on');
    if (stageEl) stageEl.classList.remove('highfive-ready');
  }

  function startHighFive(pupilName, onAward) {
    if (isBoardLocked()) return false;
    if (sleeping) wake(true);
    closePupilStrip(false);
    cancelHighFive();
    stopWalking();
    clearTimeout(busyTimer);
    clearTimeout(homeTimer);
    actionSeq++;
    var mySeq = actionSeq;

    var cleanName = String(pupilName || '').trim();
    highFiveCtx = { name: cleanName, onAward: typeof onAward === 'function' ? onAward : null };

    var vw = Math.max(360, root.innerWidth || 1366);
    showBubble('');
    moveToPoint(vw * 0.5, 40, {
      mode: 'run',
      preserveEdge: true,
      keepPose: true,
      onArrive: function () {
        if (mySeq !== actionSeq || !highFiveCtx) return;
        setExpanded(true, 0);
        if (stageEl) stageEl.classList.add('highfive-ready');
        setPose('wave', 'wave', true);
        setVisualState('speaking');
        playChime('bell');
        if (highFiveEl) {
          var lbl = highFiveEl.querySelector('.luna-hf-label');
          if (lbl) lbl.textContent = cleanName ? ('Tap for ' + cleanName + '\'s High-Five!') : 'Tap Luna for a High-Five!';
          highFiveEl.classList.add('on');
        }
        renderPx(0, 0);
      }
    });
    return true;
  }

  function completeHighFive() {
    if (!highFiveCtx && !(highFiveEl && highFiveEl.classList.contains('on'))) {
      highFiveCtx = { name: '', onAward: null };
    }
    var ctx = highFiveCtx || { name: '', onAward: null };
    cancelHighFive();
    actionSeq++;

    if (spriteWrap) {
      var r = spriteWrap.getBoundingClientRect();
      spawnTapRingAt(r.left + r.width / 2, r.top + r.height * 0.42, '#FFD23E');
    }
    burstSparks('#FFD23E', 14);
    playChime('fanfare');
    playVoice('star');
    setPose('jump', 'jump', false);
    playLandingSquash();

    var line = ctx.name ? ('HIGH FIVE, ' + ctx.name + '! Amazing job!') : 'HIGH FIVE! Amazing job!';
    lastSpokenText = line;
    bubbleSideForce = 'top';
    showBubbleHtml(
      '<div style="font-size:1.05rem;font-weight:900;color:#965D10">🙌 ' + esc(line) + '</div>' +
      renderFollowUpChipsHtml('high_five', { pupilName: ctx.name, text: line }),
      7600,
      false
    );
    wireFollowUpChips('high_five', { pupilName: ctx.name, text: line });

    if (typeof ctx.onAward === 'function') {
      try { ctx.onAward(); } catch (e) {}
    }
    try {
      if (root.EAALunaBrain && typeof root.EAALunaBrain.notifyEvent === 'function') {
        root.EAALunaBrain.notifyEvent('high_five', { name: ctx.name || '' });
      }
    } catch (e) {}
    returnHomeEdge(7800);
    return true;
  }

  /* ---- 5. Look at Board Canvas Vision (lookAtBoard) ---- */
  function snapshotBoardCanvas() {
    var cv = document.getElementById('inkCanvas');
    if (!cv || !cv.width || !cv.height) return { hasCanvas: false, hasInk: false, b64: '' };
    var hasInk = false;
    try {
      var ctx2 = cv.getContext('2d');
      if (ctx2) {
        var img = ctx2.getImageData(0, 0, cv.width, cv.height).data;
        // Sample every 16th pixel for fast zero-jank ink detection
        for (var i = 3; i < img.length; i += 64) {
          if (img[i] > 18) { hasInk = true; break; }
        }
      }
    } catch (e) { hasInk = true; }
    if (!hasInk) return { hasCanvas: true, hasInk: false, b64: '' };

    try {
      var off = document.createElement('canvas');
      var scale = Math.min(1, 960 / Math.max(cv.width, cv.height));
      off.width = Math.max(1, Math.round(cv.width * scale));
      off.height = Math.max(1, Math.round(cv.height * scale));
      var oc = off.getContext('2d');
      oc.fillStyle = '#FAF6EE';
      oc.fillRect(0, 0, off.width, off.height);
      oc.drawImage(cv, 0, 0, off.width, off.height);
      var url = off.toDataURL('image/jpeg', 0.82);
      return { hasCanvas: true, hasInk: true, b64: url.replace(/^data:image\/jpeg;base64,/, '') };
    } catch (e) {
      return { hasCanvas: true, hasInk: true, b64: '' };
    }
  }

  async function lookAtBoard() {
    if (isBoardLocked()) return null;
    if (sleeping) wake(true);
    closePupilStrip(false);
    groundIfFloating();
    setPose('think', 'think', true);
    setVisualState('thinking');
    showBubble('👀 Looking closely at the board…', 10000, false);

    var snap = snapshotBoardCanvas();
    if (!snap.hasCanvas || !snap.hasInk) {
      var emptyMsg = snap.hasCanvas
        ? 'The board is clean and ready! Write a word or sentence, then tap Look!'
        : 'Open the Smart Board canvas so I can read our class writing together!';
      lastSpokenText = emptyMsg;
      setPose('wave', 'wave', true);
      setVisualState('speaking');
      showBubbleHtml(
        '<div>' + esc(emptyMsg) + '</div>' + renderFollowUpChipsHtml('board_look', { text: emptyMsg }),
        7200,
        true
      );
      wireFollowUpChips('board_look', { text: emptyMsg });
      speakDynamic(emptyMsg);
      returnToIdle(3200);
      return { ok: true, hasInk: false, reply: emptyMsg };
    }

    var pin = '';
    try { pin = (localStorage.getItem(PIN_KEY) || '').trim(); } catch (e) {}
    if (!pin && root.EAAAiPass && root.EAAAiPass.pin) pin = root.EAAAiPass.pin();
    var isDirectKey = /^(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(pin);
    var cfg = root.SUPABASE_CONFIG || {};
    var replyText = '';

    if (isDirectKey && snap.b64) {
      var visionModels = ['gemini-4-neon', 'gemini-helium', 'gemini-3.6-flash'];
      for (var mi = 0; mi < visionModels.length && !replyText; mi++) {
        var ctl = root.AbortController ? new root.AbortController() : null;
        var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
        try {
          var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + visionModels[mi] + ':generateContent', {
            method: 'POST',
            signal: ctl ? ctl.signal : undefined,
            headers: { 'x-goog-api-key': pin, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                role: 'user',
                parts: [
                  { text: 'You are Luna, a warm anime English teacher for 8-10 year old A1 students. Read what is written or drawn on this classroom smartboard in max 2 short, cheerful sentences: give warm praise + 1 gentle check (capital letter, finger spaces, or full stop).' },
                  { inlineData: { mimeType: 'image/jpeg', data: snap.b64 } }
                ]
              }]
            })
          });
          if (r.ok) {
            var j = await r.json();
            replyText = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('').trim();
          }
        } catch (e) {}
        clearTimeout(tm);
      }
    }

    if (!replyText && cfg.url && pin && snap.b64) {
      try {
        var hdr = { 'Content-Type': 'application/json', 'x-board-pin': pin };
        if (cfg.anonKey) hdr.apikey = cfg.anonKey;
        var r2 = await fetch(cfg.url.replace(/\/$/, '') + '/functions/v1/smartboard-ai', {
          method: 'POST',
          headers: hdr,
          body: JSON.stringify({ task: 'partner_notebook', image: snap.b64, mime: 'image/jpeg', context: buildLiveContextSummary() })
        });
        var j2 = await r2.json().catch(function () { return {}; });
        if (r2.ok && j2 && j2.data) {
          replyText = j2.data.speakLine || [j2.data.praise, j2.data.fix].filter(Boolean).join(' ') || '';
        }
      } catch (e) {}
    }

    var sawBoard = !!replyText;
    if (!replyText) replyText = 'I could not read the board this time. Please try again in a minute.';

    lastSpokenText = replyText;
    setPose('talk', 'talk', true);
    setVisualState('speaking');
    showBubbleHtml(
      '<div style="font-size:.74rem;color:#0F5257;text-transform:uppercase;letter-spacing:.03em">' + (sawBoard ? '👀 Luna read the board' : '👀 Not this time') + '</div>' +
      '<div style="margin:3px 0">' + esc(replyText) + '</div>' +
      renderFollowUpChipsHtml('board_look', { text: replyText }),
      9000,
      true
    );
    wireFollowUpChips('board_look', { text: replyText });
    speakDynamic(replyText);
    returnToIdle(4000);
    return { ok: sawBoard, hasInk: true, reply: replyText };
  }

  /* ---- 6. Class Memory Greeting (showClassMemoryWhisper) ---- */
  function readLocalMemoryWhisper(classId) {
    if (root.EAALunaBrain && typeof root.EAALunaBrain.getClassMemoryWhisper === 'function') {
      try {
        var w = root.EAALunaBrain.getClassMemoryWhisper(classId);
        if (w && w.text) return w;
      } catch (e) {}
    }
    try {
      var raw = JSON.parse(localStorage.getItem('eaa_partner_notes_v1') || 'null');
      if (!raw || typeof raw !== 'object') return null;
      var cid = String(classId || getActiveClass() || '').trim().toUpperCase();
      var keys = Object.keys(raw);
      var key = cid && raw[cid] ? cid : keys.find(function (k) { return k.toUpperCase() === cid; });
      if (!key && !cid && keys.length) key = keys[0];
      var list = key && Array.isArray(raw[key]) ? raw[key] : [];
      if (!list.length) return null;
      var note = list[0];
      var words = Array.isArray(note.reviewNext) ? note.reviewNext.slice(0, 2) : [];
      var snippet = words.length ? ("'" + words.join("' & '") + "'") : ''; // never the private note itself
      if (!snippet) return null;
      return {
        classId: key,
        text: 'Last lesson ' + key + ' practiced ' + snippet + ' — quick 1-min warm-up?',
        warmupPrompt: note.nextWarmup || ('Quick 1-minute warm-up with ' + snippet + '!'),
        reviewWords: words
      };
    } catch (e) { return null; }
  }

  function showClassMemoryWhisper(classId, opts) {
    opts = opts || {};
    if (isBoardLocked() || (sleeping && !opts.force) || (focusMode && !opts.force)) return null;
    var mem = readLocalMemoryWhisper(classId);
    if (!mem || !mem.text) return null;
    var html =
      '<div style="font-size:.72rem;color:#0F5257;text-transform:uppercase;letter-spacing:.03em">✨ Class Memory · ' + esc(mem.classId || '') + '</div>' +
      '<div style="margin:3px 0 6px;font-size:.86rem">' + esc(mem.text) + '</div>' +
      '<div class="luna-act-row">' +
        '<button type="button" class="luna-xp-btn" id="lunaMemWarmupBtn">▶ Quick Warm-Up</button>' +
        '<button type="button" class="luna-xp-btn ghost" id="lunaMemDismissBtn">✕</button>' +
      '</div>';
    showBubbleHtml(html, 9500, false);
    var wb = document.getElementById('lunaMemWarmupBtn');
    if (wb) {
      wb.onclick = function (ev) {
        ev.stopPropagation();
        talk(mem.warmupPrompt || 'Quick 1-minute warm-up! Can you use one of our review words in a 3-point sentence?', '', true);
      };
    }
    var db = document.getElementById('lunaMemDismissBtn');
    if (db) {
      db.onclick = function (ev) {
        ev.stopPropagation();
        showBubble('');
      };
    }
    return mem;
  }

  /* ---- 7. Spatial Awareness Glance (Silent Idle Look Toward Clicks) ---- */
  function attachSpatialGlance() {
    document.addEventListener('pointerdown', function (e) {
      if (!e || typeof e.clientX !== 'number') return;
      if (sleeping || dragging || moveRaf || curPy > 4 || pupilStripEl || highFiveCtx || isBoardLocked()) return;
      if (curPose !== 'idle' && curPose !== 'calm') return;
      if (wrap && wrap.contains && wrap.contains(e.target)) return;
      var now = Date.now();
      if (now - lastGlanceAt < 260) return;
      if (Math.abs(e.clientX - curPx) <= 140) return;
      lastGlanceAt = now;
      var nextFace = e.clientX < curPx ? -1 : 1;
      if (nextFace !== facing) {
        facing = nextFace;
        var act = getActiveMediaEl();
        if (act) act.style.setProperty('--dir', String(facing));
      }
    }, true);
  }

  function syncMenuActiveStates() {
    if (!menuRow) return;
    var qb = menuRow.querySelector('[data-lm="quiet"]');
    if (qb) qb.classList.toggle('on', quietWatchOn);
    var fb = menuRow.querySelector('[data-lm="focus"]');
    if (fb) fb.classList.toggle('on', focusMode);
    syncLiveVoiceButton();
  }

  function sleep() {
    sleeping = true;
    actionSeq++;
    closePupilStrip(false);
    cancelHighFive();
    clearMoveClasses();
    stopWalkieTalkie();
    clearDropHover();
    clearTimeout(longPressTimer);
    clearTimeout(memoryTimer);
    stopWalking();
    if (quietWatchOn) toggleQuietWatch(false);
    try { if (root.EAALunaLiveVoice && root.EAALunaLiveVoice.stopLiveSession) root.EAALunaLiveVoice.stopLiveSession(); } catch (e) {}
    try { if (root.EAALunaLiveVoice && root.EAALunaLiveVoice.stopTts) root.EAALunaLiveVoice.stopTts(); } catch (e) {}
    setVisualState('idle');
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
        startHighFive: startHighFive,
        completeHighFive: completeHighFive,
        lookAtBoard: lookAtBoard,
        executeVoiceActions: executeVoiceActions,
        hearAndAct: hearAndAct,
        performMove: performMove,
        toggleLiveVoice: toggleLiveVoice,
        showClassMemoryWhisper: showClassMemoryWhisper,
        setVisualState: setVisualState,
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
    if (type === 'luna_high_five') return startHighFive(msg.pupilName || msg.name || '');
    if (type === 'luna_look_board') return lookAtBoard();
    if (type === 'luna_move') return performMove(msg.move || 'dance', msg);
    if (type === 'luna_live_voice') return toggleLiveVoice(typeof msg.on === 'boolean' ? msg.on : undefined);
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
      visualState: visualState,
      facing: facing,
      expanded: expanded,
      sleeping: sleeping,
      focusMode: focusMode,
      hasPupilStrip: !!pupilStripEl,
      highFiveActive: !!highFiveCtx
    };
  }

  function mount() {
    if (document.getElementById('eaaLunaWrap')) return;
    if (/\/(partner|season2\/floor)\b/i.test(PATH)) return;
    injectStyles();

    var hasInkCanvas = !!(IS_SMARTBOARD || document.getElementById('inkCanvas'));
    wrap = document.createElement('div');
    wrap.id = 'eaaLunaWrap';
    wrap.innerHTML =
      '<div id="eaaLunaStage">' +
        '<div id="eaaLunaCarry" aria-hidden="true">Wheee! Drop me on a kid, timer, or card!</div>' +
        '<div id="eaaLunaBubble" aria-live="polite">' +
          '<div id="eaaLunaBubbleTxt"></div>' +
          '<div id="eaaLunaMenu">' +
            '<button type="button" class="mic-main" data-lm="ask">🎙️ Talk</button>' +
            '<button type="button" class="live-btn" data-lm="live">Live AI</button>' +
            '<button type="button" data-lm="type">💬 Type</button>' +
            '<button type="button" data-lm="kid">🎯 Pick Kid</button>' +
            '<button type="button" data-lm="high5">🙌 High-5</button>' +
            (hasInkCanvas ? '<button type="button" data-lm="look">👀 Look</button>' : '') +
            '<button type="button" data-lm="team">🎲 Team</button>' +
            '<button type="button" data-lm="fast">⭐ Fast</button>' +
            '<button type="button" data-lm="quiet">👂 Quiet</button>' +
            '<button type="button" data-lm="focus">🔕 Focus</button>' +
            '<button type="button" data-lm="clock">⏱ 20s</button>' +
            '<button type="button" data-lm="shh">🤫 Shh</button>' +
            '<button type="button" data-lm="phone">📱 Phone</button>' +
            '<button type="button" data-lm="sleep">😴</button>' +
          '</div>' +
          '<form id="eaaLunaCmdBar" autocomplete="off">' +
            '<input id="eaaLunaCmdInput" type="text" placeholder="Tell Luna: write…, open…, set 5m">' +
            '<button type="submit" id="eaaLunaCmdGo">Go</button>' +
          '</form>' +
        '</div>' +
        '<div id="eaaLunaStateHalo" aria-hidden="true"><span class="halo-orbit"><i></i><i></i><i></i></span></div>' +
        '<div id="eaaLunaAura"></div>' +
        '<div id="eaaLunaShadow"></div>' +
        '<div id="eaaLunaDust"></div>' +
        '<div id="eaaLunaSparks"></div>' +
        '<button type="button" id="eaaLunaHighFiveTarget" aria-label="Tap Luna for a High-Five">' +
          '<span class="luna-hf-ring">' + HAND_SVG + '</span>' +
          '<span class="luna-hf-label">Tap Luna for a High-Five!</span>' +
        '</button>' +
        '<div id="eaaLunaSprite" class="anim-idle" title="Tap Luna · Hold 0.5s for Walkie-Talkie · Double-tap for stars · Drag & drop on anything">' +
          '<div id="eaaLunaJuice">' +
            '<div id="eaaLunaTilt"></div>' +
          '</div>' +
          '<div id="eaaLunaEmbers" aria-hidden="true"><span></span><span></span><span></span></div>' +
          '<div id="eaaLunaFx" aria-hidden="true"></div>' +
        '</div>' +
        '<div id="eaaLunaNoise"><i></i></div>' +
      '</div>';
    document.body.appendChild(wrap);

    spriteWrap = document.getElementById('eaaLunaSprite');
    juiceWrap = document.getElementById('eaaLunaJuice');
    tiltWrap = document.getElementById('eaaLunaTilt');
    shadowEl = document.getElementById('eaaLunaShadow');
    embersLayer = document.getElementById('eaaLunaEmbers');
    fxLayer = document.getElementById('eaaLunaFx');
    haloEl = document.getElementById('eaaLunaStateHalo');
    carryEl = document.getElementById('eaaLunaCarry');
    highFiveEl = document.getElementById('eaaLunaHighFiveTarget');
    if (highFiveEl) {
      highFiveEl.onclick = function (ev) {
        ev.stopPropagation();
        completeHighFive();
      };
    }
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
      else if (m === 'live') toggleLiveVoice();
      else if (m === 'type') {
        var bar = document.getElementById('eaaLunaCmdBar');
        var inp = document.getElementById('eaaLunaCmdInput');
        if (bar) {
          bar.classList.toggle('on');
          clearTimeout(bubble._t);
          if (bar.classList.contains('on') && inp) {
            try { inp.focus(); } catch (err) {}
          }
        }
      }
      else if (m === 'kid') pickAndTapPupil();
      else if (m === 'high5') startHighFive();
      else if (m === 'look') lookAtBoard();
      else if (m === 'team') pickRandomTeam();
      else if (m === 'fast') showFastFinisher();
      else if (m === 'quiet') toggleQuietWatch();
      else if (m === 'focus') setFocusMode();
      else if (m === 'clock') startBeatClock(20);
      else if (m === 'shh') shh();
      else if (m === 'phone') { showBubble(''); if (root.EAAPartnerBridge && root.EAAPartnerBridge.openPairing) root.EAAPartnerBridge.openPairing(); }
      else if (m === 'sleep') sleep();
    };

    var cmdBar = document.getElementById('eaaLunaCmdBar');
    if (cmdBar) {
      cmdBar.addEventListener('click', function (ev) { ev.stopPropagation(); });
      cmdBar.addEventListener('submit', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var inp = document.getElementById('eaaLunaCmdInput');
        var val = inp ? inp.value.trim() : '';
        if (!val) return;
        inp.value = '';
        cmdBar.classList.remove('on');
        hearAndAct(val);
      });
    }

    spriteWrap.addEventListener('pointerdown', function (e) {
      if (highFiveCtx) {
        completeHighFive();
        return;
      }
      stopWalking();
      clearTimeout(homeTimer);
      clearTimeout(longPressTimer);
      dragging = true;
      dragMoved = false;
      walkieActive = false;
      dragVx = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      lastDragTs = performance.now();
      dragOrigPx = curPx || (posX * (root.innerWidth || 1366));
      dragOrigPy = curPy;
      try { spriteWrap.setPointerCapture(e.pointerId); } catch (err) {}
      // 450ms press & hold without dragging -> Walkie-Talkie Mic!
      longPressTimer = setTimeout(function () {
        if (dragging && !dragMoved) {
          startWalkieTalkie();
        }
      }, 450);
    });
    spriteWrap.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragStartX;
      var dy = dragStartY - e.clientY;
      if (Math.hypot(dx, dy) > 8) {
        clearTimeout(longPressTimer);
        dragMoved = true;
        if (carryEl) carryEl.classList.add('on');
        var now = performance.now();
        var dt = Math.max(8, now - lastDragTs);
        var vx = ((e.clientX - lastDragX) / dt) * 16;
        dragVx = vx;
        lastDragX = e.clientX;
        lastDragTs = now;
        var pendulumDeg = Math.max(-12, Math.min(12, Math.round(vx * 0.6 * 10) / 10));
        setLeanAngle(pendulumDeg);
        if (Math.abs(dx) > 4) facing = dx < 0 ? -1 : 1;
        setPose('walk', 'walk', true);
        var vw = root.innerWidth || 1366;
        curPx = Math.max(48, Math.min(vw - 48, dragOrigPx + dx));
        curPy = Math.max(0, dragOrigPy + dy);
        posX = curPx / vw;
        renderPx(0, 0);
        updateDropHover(e.clientX, e.clientY);
      }
    });
    var finishPointer = function (e) {
      clearTimeout(longPressTimer);
      if (walkieActive) {
        stopWalkieTalkie();
        return;
      }
      if (!dragging) return;
      dragging = false;
      setLeanAngle(0);
      if (carryEl) carryEl.classList.remove('on');
      if (dragMoved) {
        var dropped = e && typeof e.clientX === 'number' ? handleDropOnTarget(e.clientX, e.clientY) : null;
        if (dropped) return;

        // Edge-toss momentum inertia glide on fast flick (Math.abs(dragVx) > 14)
        var vw = Math.max(360, root.innerWidth || 1366);
        if (Math.abs(dragVx) > 14) {
          var halfW = Math.round(currentSpriteSize() / 2);
          var inertiaX = Math.max(halfW + 6, Math.min(vw - halfW - 6, curPx + dragVx * 8));
          curPx = inertiaX;
          curPy = 0;
          posX = curPx / vw;
          edgeSide = posX < 0.5 ? 'left' : 'right';
          try { localStorage.setItem(SIDE_KEY, edgeSide); } catch (err) {}
          if (wrap) {
            wrap.classList.add('grounding');
            renderPx(0, 0);
            setTimeout(function () {
              if (wrap) wrap.classList.remove('grounding');
              playLandingSquash();
              setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
            }, 200);
          } else {
            renderPx(0, 0);
            playLandingSquash();
          }
          return;
        }

        if (curPy > 24 || posX < 0.18 || posX > 0.82) {
          var destEdge = posX < 0.5 ? 0.055 : 0.95;
          edgeSide = destEdge < 0.5 ? 'left' : 'right';
          try { localStorage.setItem(SIDE_KEY, edgeSide); } catch (err) {}
          moveToPoint(destEdge * vw, 0, { mode: 'walk', onArrive: playLandingSquash });
        } else {
          curPy = 0;
          facing = 1;
          renderPx(0, 0);
          playLandingSquash();
          setPose(quietWatchOn ? 'calm' : 'idle', 'idle', true);
        }
        return;
      }
      var now = Date.now();
      if (now - lastTapAt < 340) {
        lastTapAt = 0;
        laugh('Hehe! Super Star Sparkle!', true);
        if (spriteWrap) spriteWrap.className = 'anim-jump';
        if (stageEl) stageEl.classList.add('jumping');
        burstSparks('#FFD23E', 14);
        clearTimeout(jumpLandTimer);
        jumpLandTimer = setTimeout(function () {
          if (stageEl) stageEl.classList.remove('jumping');
          playLandingSquash();
        }, 860);
      } else {
        lastTapAt = now;
        if (bubble.classList.contains('on') && bubble.classList.contains('with-menu')) {
          showBubble('');
        } else {
          wave('Hi! Need a pupil picker, High-5, or quiet watch?', '', true);
        }
      }
    };
    spriteWrap.addEventListener('pointerup', finishPointer);
    spriteWrap.addEventListener('pointercancel', finishPointer);

    if (sleeping) {
      wrap.classList.add('asleep');
      wakeBtn.classList.add('on');
    } else {
      syncPosFromNorm();
    }
    root.addEventListener('resize', syncPosFromNorm);
    if (typeof MutationObserver === 'function' && document.body) {
      try {
        var bodyClassObs = new MutationObserver(function () { renderPx(); });
        bodyClassObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
    attachSpatialGlance();
    schedulePatrol();
    if (!wireClassroomBrain()) {
      setTimeout(wireClassroomBrain, 400);
    }
    // Calm Class Memory Greeting after 3s settle (only when unlocked, awake, not Focus Mode, and a note exists)
    memoryTimer = setTimeout(function () {
      if (!sleeping && !focusMode && !isBoardLocked() && (!bubble || !bubble.classList.contains('on'))) {
        showClassMemoryWhisper();
      }
    }, 3000);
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
    triggerEffect: triggerEffect,
    burstSparks: burstSparks,
    playLandingSquash: playLandingSquash,
    handleDropOnTarget: handleDropOnTarget,
    classifyDropTarget: classifyDropTarget,
    startWalkieTalkie: startWalkieTalkie,
    stopWalkieTalkie: stopWalkieTalkie,
    startHighFive: startHighFive,
    completeHighFive: completeHighFive,
    setVisualState: setVisualState,
    lookAtBoard: lookAtBoard,
    executeVoiceActions: executeVoiceActions,
    hearAndAct: hearAndAct,
    performMove: performMove,
    toggleLiveVoice: toggleLiveVoice,
    getLastNavigation: function () { return lastNavigation; },
    showClassMemoryWhisper: showClassMemoryWhisper,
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
