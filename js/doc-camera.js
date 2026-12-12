/* ═══════════════════════════════════════════════════════════════════════════
   English Adventure Academy — Pro Smartboard Document Camera (Visualizer)
   js/doc-camera.js
   100% local in-browser getUserMedia (zero cloud upload, zero disk storage).
   Classroom ESL features:
   - Live USB camera picker + Fit/Fill + Wheel/Button Zoom (1x–4x) + Drag Pan
   - Freeze Frame (Space) + Side-by-Side Split Compare (Frozen Left | Live Right)
   - In-Memory Pin Page Tray (up to 6 pinned pages/notebooks, wiped on close)
   - Paper & Lighting Drawer: Brightness, Contrast, Boost & Crisp Pencil B&W
   - Teaching Focus Overlays: Spotlight Beam, Reading Ruler (line-by-line) & Curtain Reveal
   - Vector Smartboard Tools: Pen (S/M/L), Highlighter, Eraser, Text Callout, Stamps (⭐ ✅ ❓), Undo/Redo
   - Quick Worksheet Countdown Timer (1m / 2m / 3m) + Clean Projector Mode (Z) + Fullscreen (F)
   - Polyphonic Web Audio chimes + instant camera LED-off on close
   Exports: window.DocCamera = { open, close, isOpen }
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var OVERLAY_ID = 'eaa-doccam-overlay';
  var STYLE_ID = 'eaa-doccam-style';

  var state = {
    open: false,
    standalone: false,
    stream: null,
    deviceId: '',
    frozen: false,
    splitMode: false,
    fillMode: false,
    zenMode: false,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    rotate: 0,
    mirror: false,
    brightness: 100,
    contrast: 100,
    grayscale: 0,
    imagePreset: 'normal',
    tool: 'pan', // 'pan' | 'pen' | 'highlight' | 'eraser' | 'stamp' | 'text' | 'spotlight'
    penColor: '#ff5fa2',
    penWidth: 6, // 4 (S) | 7 (M) | 12 (L)
    stampIcon: '⭐',
    strokes: [],
    redoStack: [],
    activeStroke: null,
    spotlight: { active: false, x: 0.5, y: 0.5, r: 150, dragging: false },
    ruler: { active: false, y: 0.44, h: 68, dragging: false },
    curtain: { active: false, y: 0.55, dragging: false },
    pins: [], // up to 6 in-memory dataURLs (wiped on close)
    activePinIdx: -1,
    timer: { running: false, secs: 0, handle: null },
    motion: { active: false, x: 0.5, y: 0.5, energy: 0, trail: [], raf: 0, prevFrame: null, offCanvas: null, offCtx: null, lastTime: 0 },
    panning: false,
    panStartX: 0,
    panStartY: 0,
    panOriginX: 0,
    panOriginY: 0,
    soundOn: true,
    audioCtx: null
  };

  var els = {};

  /* ---------- Polyphonic Web Audio Feedback (AGENTS.md §1.3) ---------- */
  function playChime(kind) {
    if (!state.soundOn) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!state.audioCtx) state.audioCtx = new AC();
      var ctx = state.audioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      var now = ctx.currentTime;
      var notes = kind === 'timer'
        ? [523.25, 659.25, 783.99, 1046.5]
        : (kind === 'stamp' ? [523.25, 659.25, 783.99] : [440, 554.37]);
      for (var i = 0; i < notes.length; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.05);
        gain.gain.setValueAtTime(0.0001, now + i * 0.05);
        gain.gain.linearRampToValueAtTime(0.075, now + i * 0.05 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.30);
      }
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '#' + OVERLAY_ID + '{position:fixed;inset:0;z-index:10050;display:flex;flex-direction:column;',
      'background:linear-gradient(160deg,#78c4ff 0%,#c8eaff 48%,#fff8ec 100%);',
      'font-family:"Nunito","Segoe UI",system-ui,sans-serif;color:#2b1d40;user-select:none;-webkit-user-select:none;}',
      '#' + OVERLAY_ID + '[hidden]{display:none!important;}',

      '.dc-topbar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;',
      'padding:7px 12px;background:#fff8ec;border-bottom:4px solid #ffb320;',
      'box-shadow:0 4px 16px rgba(43,29,64,0.12);z-index:8;}',
      '.dc-brand{display:flex;align-items:center;gap:6px;font-weight:900;font-size:1.02rem;color:#2b1d40;}',
      '.dc-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;',
      'font-size:0.76rem;font-weight:800;background:#e6faf1;color:#147a52;border:2px solid #2fc58a;}',
      '.dc-badge.is-frozen{background:#e8f3ff;color:#1b63c2;border-color:#4f9dff;}',
      '.dc-badge.is-split{background:#fff2d6;color:#9a5d00;border-color:#ffb320;}',
      '.dc-badge.is-err{background:#ffe9f2;color:#b8225d;border-color:#ff5fa2;}',
      '.dc-dot{width:8px;height:8px;border-radius:50%;background:#2fc58a;display:inline-block;}',
      '.dc-badge.is-frozen .dc-dot{background:#4f9dff;}',
      '.dc-badge.is-split .dc-dot{background:#ffb320;}',
      '.dc-badge.is-err .dc-dot{background:#ff5fa2;}',

      '.dc-group{display:flex;align-items:center;gap:5px;flex-wrap:wrap;}',
      '.dc-select{padding:5px 7px;border-radius:13px;border:3px solid #4f9dff;border-bottom:5px solid #2d76d4;',
      'background:#ffffff;color:#2b1d40;font-weight:800;font-size:0.8rem;max-width:125px;cursor:pointer;}',

      '.dc-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:38px;padding:4px 9px;',
      'border-radius:13px;border:3px solid #d9c8a9;border-bottom:5px solid #b8a07a;background:#ffffff;color:#2b1d40;',
      'font-weight:900;font-size:0.82rem;cursor:pointer;transition:transform 0.12s cubic-bezier(0.175,0.885,0.32,1.275),background 0.12s;}',
      '.dc-btn:hover{background:#fffdf8;}',
      '.dc-btn:active{transform:translateY(4px);border-bottom-width:2px;}',
      '.dc-btn.is-on{background:#fff0c7;border-color:#ffb320;border-bottom-color:#c98200;}',
      '.dc-btn-blue{background:#4f9dff;color:#ffffff;border-color:#3582e6;border-bottom-color:#1f5fb5;}',
      '.dc-btn-green{background:#2fc58a;color:#ffffff;border-color:#20a872;border-bottom-color:#157c53;}',
      '.dc-btn-yellow{background:#ffb320;color:#2b1d40;border-color:#e09608;border-bottom-color:#b37200;}',
      '.dc-btn-pink{background:#ff5fa2;color:#ffffff;border-color:#e03f83;border-bottom-color:#ad215d;}',

      /* Workspace row: Main Stage + Optional Pinned Pages Sidebar */
      '.dc-main-row{position:relative;flex:1;display:flex;min-height:0;margin:8px 12px;gap:10px;}',
      '.dc-stage-wrap{position:relative;flex:1;overflow:hidden;display:flex;align-items:center;justify-content:center;',
      'border-radius:24px;border:5px solid #4f9dff;',
      'background-color:#fdf6e7;background-image:radial-gradient(#e4d2b4 1.4px,transparent 1.4px);background-size:22px 22px;',
      'box-shadow:0 12px 32px rgba(43,29,64,0.16);touch-action:none;}',
      '.dc-stage-wrap.is-frozen{border-color:#ffb320;}',
      '.dc-stage-wrap.is-split{border-color:#2fc58a;}',

      /* Pinned Pages Sidebar (in-memory only, wiped on close) */
      '.dc-pin-tray{width:136px;display:flex;flex-direction:column;gap:8px;padding:10px 8px;border-radius:20px;',
      'background:#fff8ec;border:4px solid #ffb320;box-shadow:0 8px 24px rgba(43,29,64,0.12);overflow-y:auto;}',
      '.dc-pin-tray[hidden]{display:none!important;}',
      '.dc-pin-head{font-weight:900;font-size:0.8rem;text-align:center;color:#2b1d40;}',
      '.dc-pin-card{position:relative;border-radius:12px;overflow:hidden;border:3px solid #d9c8a9;background:#fff;cursor:pointer;padding:0;}',
      '.dc-pin-card.is-on{border-color:#4f9dff;box-shadow:0 0 0 2px #4f9dff;}',
      '.dc-pin-card img{width:100%;height:74px;object-fit:cover;display:block;}',
      '.dc-pin-lbl{font-size:0.72rem;font-weight:900;padding:3px 6px;background:#fff8ec;color:#2b1d40;display:flex;justify-content:space-between;}',

      '.dc-media-grid{position:relative;width:100%;height:100%;display:flex;align-items:stretch;justify-content:center;}',
      '.dc-pane{position:relative;flex:1;height:100%;overflow:hidden;display:flex;align-items:center;justify-content:center;}',
      '.dc-pane-frozen{display:none;border-right:4px dashed #ffb320;background:rgba(255,248,236,0.6);}',
      '.dc-stage-wrap.is-split .dc-pane-frozen{display:flex;}',
      '.dc-stage-wrap.is-frozen:not(.is-split) .dc-pane-live{display:none;}',
      '.dc-stage-wrap.is-frozen:not(.is-split) .dc-pane-frozen{display:flex;border-right:none;}',
      '.dc-pane-tag{position:absolute;top:12px;left:12px;z-index:2;padding:4px 11px;border-radius:999px;',
      'font-size:0.76rem;font-weight:900;background:rgba(255,248,236,0.94);color:#2b1d40;border:2px solid #ffb320;',
      'box-shadow:0 3px 10px rgba(43,29,64,0.14);pointer-events:none;display:none;}',
      '.dc-stage-wrap.is-split .dc-pane-tag{display:inline-flex;align-items:center;gap:5px;}',

      '.dc-media-box{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;',
      'transform-origin:center center;will-change:transform;}',
      '.dc-video,.dc-freeze-canvas{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;}',
      '.dc-stage-wrap.is-fill .dc-video,.dc-stage-wrap.is-fill .dc-freeze-canvas{object-fit:cover;}',

      /* Z-order: Spotlight (4) BELOW Annotations (5) so pink marks & stars stay bright! Curtain/Ruler on (6) */
      '.dc-spotlight-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;display:none;}',
      '.dc-spotlight-canvas.is-on{display:block;}',
      '.dc-motion-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;display:none;}',
      '.dc-motion-canvas.is-on{display:block;}',
      '.dc-draw-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:5;touch-action:none;cursor:grab;}',
      '.dc-draw-canvas.is-crosshair{cursor:crosshair;}',
      '.dc-draw-canvas.is-text{cursor:text;}',
      '.dc-draw-canvas.is-panning{cursor:grabbing;}',

      /* Reading Ruler (highlights one line of text for A1 reading aloud) */
      '.dc-ruler{position:absolute;inset:0;z-index:6;pointer-events:none;display:none;}',
      '.dc-ruler.is-on{display:block;}',
      '.dc-ruler-top,.dc-ruler-bot{position:absolute;left:0;right:0;background:rgba(43,29,64,0.44);pointer-events:none;}',
      '.dc-ruler-top{top:0;}',
      '.dc-ruler-bot{bottom:0;}',
      '.dc-ruler-band{position:absolute;left:0;right:0;border-top:4px solid #ffb320;border-bottom:4px solid #ffb320;',
      'background:rgba(255,244,196,0.12);box-shadow:0 0 24px rgba(255,179,32,0.35);pointer-events:auto;cursor:ns-resize;touch-action:none;}',
      '.dc-ruler-grip{position:absolute;right:16px;top:50%;transform:translateY(-50%);padding:4px 12px;border-radius:999px;',
      'background:#fff8ec;border:3px solid #ffb320;color:#2b1d40;font-weight:900;font-size:0.8rem;box-shadow:0 4px 12px rgba(43,29,64,0.2);}',

      /* Sunny Adventure-Park Curtain Reveal */
      '.dc-curtain{position:absolute;left:0;right:0;bottom:0;z-index:6;display:none;flex-direction:column;',
      'background:linear-gradient(180deg,#4f9dff 0%,#2d7be5 100%);border-top:5px solid #ffb320;',
      'box-shadow:0 -8px 24px rgba(43,29,64,0.24);}',
      '.dc-curtain.is-on{display:flex;}',
      '.dc-curtain-handle{height:40px;display:flex;align-items:center;justify-content:center;gap:10px;',
      'background:#fff8ec;color:#2b1d40;font-weight:900;font-size:0.9rem;cursor:ns-resize;touch-action:none;',
      'border-bottom:3px solid #ffb320;}',
      '.dc-curtain-body{flex:1;display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:900;font-size:1.15rem;text-shadow:0 2px 6px rgba(27,60,120,0.28);pointer-events:none;}',

      /* Floating Worksheet Timer Badge inside stage */
      '.dc-timer-pill{position:absolute;top:14px;right:14px;z-index:7;display:none;align-items:center;gap:8px;',
      'padding:7px 14px;border-radius:18px;background:#fff8ec;border:4px solid #ff5fa2;',
      'box-shadow:0 8px 22px rgba(43,29,64,0.2);font-weight:900;font-size:1.25rem;color:#2b1d40;}',
      '.dc-timer-pill.is-on{display:inline-flex;}',

      /* Image Tuning Popover */
      '.dc-tune-pop{position:absolute;top:62px;right:16px;z-index:9;width:288px;padding:14px 16px;border-radius:22px;',
      'background:#fff8ec;border:4px solid #4f9dff;box-shadow:0 14px 36px rgba(43,29,64,0.22);}',
      '.dc-tune-pop[hidden]{display:none!important;}',
      '.dc-tune-title{font-weight:900;font-size:0.98rem;margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;}',
      '.dc-tune-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;}',
      '.dc-tune-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-weight:800;font-size:0.84rem;}',
      '.dc-tune-row input[type=range]{flex:1;accent-color:#4f9dff;cursor:pointer;}',

      /* Inline Text Callout Input Popover */
      '.dc-text-pop{position:absolute;z-index:10;display:flex;gap:6px;padding:8px 10px;border-radius:16px;',
      'background:#fff8ec;border:4px solid #ffb320;box-shadow:0 10px 28px rgba(43,29,64,0.25);}',
      '.dc-text-pop[hidden]{display:none!important;}',
      '.dc-text-input{padding:6px 10px;border-radius:10px;border:2px solid #4f9dff;font-weight:800;font-size:0.95rem;width:190px;color:#2b1d40;}',

      '.dc-empty{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;',
      'text-align:center;padding:28px;background:rgba(255,248,236,0.96);gap:12px;}',
      '.dc-empty[hidden]{display:none!important;}',
      '.dc-empty-icon{font-size:3.2rem;line-height:1;}',
      '.dc-empty-title{font-size:1.35rem;font-weight:900;margin:0;}',
      '.dc-empty-msg{font-size:1rem;font-weight:700;color:#5a4a70;max-width:480px;margin:0;}',

      '.dc-bottombar{display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;',
      'padding:7px 10px 9px;background:#fff8ec;border-top:4px solid #2fc58a;z-index:8;}',
      '.dc-zoom-wrap{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:13px;',
      'background:#ffffff;border:3px solid #d9c8a9;font-weight:900;font-size:0.8rem;}',
      '.dc-zoom-slider{width:64px;accent-color:#4f9dff;cursor:pointer;}',
      '.dc-swatch{width:24px;height:24px;border-radius:50%;border:2.5px solid #ffffff;box-shadow:0 0 0 2px #2b1d40;cursor:pointer;padding:0;}',
      '.dc-swatch.is-on{transform:scale(1.18);box-shadow:0 0 0 3px #ffb320;}',
      '.dc-stamp-btn{min-width:34px;min-height:36px;padding:2px 5px;font-size:1.05rem;}',
      '.dc-sep{width:2px;height:24px;background:#e6d8be;margin:0 1px;}',

      '#' + OVERLAY_ID + '.is-zen .dc-topbar,#' + OVERLAY_ID + '.is-zen .dc-bottombar,#' + OVERLAY_ID + '.is-zen .dc-pin-tray{display:none!important;}',
      '#' + OVERLAY_ID + '.is-zen .dc-main-row{margin:0;}',
      '#' + OVERLAY_ID + '.is-zen .dc-stage-wrap{border-radius:0;border-width:0;}',
      '.dc-zen-pill{position:fixed;top:14px;right:14px;z-index:11;display:none;gap:8px;}',
      '#' + OVERLAY_ID + '.is-zen .dc-zen-pill{display:flex;}',
      '@media(max-width:900px){',
      '.dc-topbar,.dc-bottombar{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;-webkit-overflow-scrolling:touch;scrollbar-width:none;}',
      '.dc-topbar::-webkit-scrollbar,.dc-bottombar::-webkit-scrollbar{display:none;}',
      '.dc-group{flex-wrap:nowrap;flex-shrink:0;}',
      '.dc-btn{flex-shrink:0;white-space:nowrap;}',
      '.dc-main-row{flex-direction:column;margin:6px;gap:6px;}',
      '.dc-pin-tray{width:auto;flex-direction:row;align-items:center;padding:6px;overflow-x:auto;overflow-y:hidden;}',
      '#dc-pin-list{flex-direction:row!important;}',
      '.dc-pin-card{width:88px;flex-shrink:0;}.dc-pin-card img{height:48px;}',
      '.dc-pin-head{display:none;}',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  function buildOverlay() {
    if (document.getElementById(OVERLAY_ID)) return;
    injectStyles();

    var wrap = document.createElement('div');
    wrap.id = OVERLAY_ID;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Live Smartboard Document Camera');
    wrap.hidden = true;

    wrap.innerHTML =
      '<div class="dc-topbar">' +
        '<div class="dc-group">' +
          '<div class="dc-brand"><span>📷</span><span>Doc Cam</span></div>' +
          '<span class="dc-badge" id="dc-status-badge"><span class="dc-dot"></span><span id="dc-status-text">Starting…</span></span>' +
          '<select class="dc-select" id="dc-camera-select" aria-label="Choose Camera"></select>' +
        '</div>' +
        '<div class="dc-group">' +
          '<button type="button" class="dc-btn dc-btn-yellow" id="dc-freeze-btn" title="Freeze or Resume (Space)">❄️ Freeze</button>' +
          '<button type="button" class="dc-btn" id="dc-track-btn" title="Track hand/body movement with Air-Pointer & Auto-Spotlight (M)">👋 Track</button>' +
          '<button type="button" class="dc-btn" id="dc-pin-btn" title="Pin current page to quick-switch tray (max 6, wiped on close)">📌 Pin</button>' +
          '<button type="button" class="dc-btn" id="dc-split-btn" title="Compare frozen model on Left vs live camera on Right">◫ Split</button>' +
          '<button type="button" class="dc-btn" id="dc-ruler-btn" title="Line-by-line Reading Ruler for A1 readers">📏 Ruler</button>' +
          '<button type="button" class="dc-btn" id="dc-spotlight-btn" title="Spotlight beam (scroll wheel resizes)">🔦 Spot</button>' +
          '<button type="button" class="dc-btn" id="dc-curtain-btn" title="Drag curtain down to reveal answers">🪟 Curtain</button>' +
          '<button type="button" class="dc-btn" id="dc-timer-btn" title="Start / cycle 1m / 2m / 3m classroom timer">⏱️ Timer</button>' +
          '<button type="button" class="dc-btn" id="dc-tune-btn" title="Paper Boost, Pencil B&W & Motion Game">🎛️ Light</button>' +
          '<button type="button" class="dc-btn" id="dc-zen-btn" title="Clean 100% Projector View (Z)">👁️</button>' +
          '<button type="button" class="dc-btn" id="dc-fs-btn" title="Fullscreen (F)">⛶</button>' +
          '<button type="button" class="dc-btn dc-btn-pink" id="dc-close-btn" title="Close Camera (Esc)">✕</button>' +
        '</div>' +
      '</div>' +

      '<div class="dc-zen-pill">' +
        '<button type="button" class="dc-btn dc-btn-yellow" id="dc-zen-freeze">❄️ Freeze</button>' +
        '<button type="button" class="dc-btn dc-btn-blue" id="dc-zen-exit">👁️ Show Tools</button>' +
      '</div>' +

      '<div class="dc-tune-pop" id="dc-tune-pop" hidden>' +
        '<div class="dc-tune-title"><span>🎛️ Paper &amp; Lighting</span><button type="button" class="dc-btn" id="dc-tune-close" style="min-height:28px;padding:2px 8px;">✕</button></div>' +
        '<div class="dc-tune-presets">' +
          '<button type="button" class="dc-btn is-on" data-preset="normal" style="min-height:34px;font-size:0.78rem;">Normal</button>' +
          '<button type="button" class="dc-btn" data-preset="boost" style="min-height:34px;font-size:0.78rem;">☀️ Boost</button>' +
          '<button type="button" class="dc-btn" data-preset="pencil" style="min-height:34px;font-size:0.78rem;">📄 Pencil</button>' +
        '</div>' +
        '<div class="dc-tune-row"><span>☀️ Bright</span><input type="range" id="dc-bright-sl" min="70" max="150" value="100"><span id="dc-bright-val">100%</span></div>' +
        '<div class="dc-tune-row"><span>🌗 Contrast</span><input type="range" id="dc-contrast-sl" min="70" max="175" value="100"><span id="dc-contrast-val">100%</span></div>' +
        '<div class="dc-tune-row" style="margin-bottom:8px;">' +
          '<button type="button" class="dc-btn" id="dc-fit-btn" style="flex:1;min-height:34px;font-size:0.8rem;">🖼️ Fit / Fill</button>' +
          '<button type="button" class="dc-btn dc-btn-green" id="dc-snap-btn" style="flex:1;min-height:34px;font-size:0.8rem;">📸 Save PNG</button>' +
        '</div>' +
        '<div class="dc-tune-row" style="margin-bottom:0;">' +
          '<button type="button" class="dc-btn dc-btn-blue" id="dc-motion-game-btn" style="flex:1;min-height:36px;font-size:0.84rem;">🎮 Launch Motion Lantern Catch!</button>' +
        '</div>' +
      '</div>' +

      '<div class="dc-main-row">' +
        '<div class="dc-stage-wrap" id="dc-stage-wrap">' +
          '<div class="dc-media-grid">' +
            '<div class="dc-pane dc-pane-frozen">' +
              '<span class="dc-pane-tag">❄️ Frozen Reference</span>' +
              '<div class="dc-media-box" id="dc-frozen-box"><canvas class="dc-freeze-canvas" id="dc-freeze-canvas"></canvas></div>' +
            '</div>' +
            '<div class="dc-pane dc-pane-live">' +
              '<span class="dc-pane-tag">🟢 Live Camera</span>' +
              '<div class="dc-media-box" id="dc-media-box"><video class="dc-video" id="dc-video" autoplay playsinline muted></video></div>' +
            '</div>' +
          '</div>' +
          '<canvas class="dc-spotlight-canvas" id="dc-spotlight-canvas"></canvas>' +
          '<canvas class="dc-draw-canvas" id="dc-draw-canvas"></canvas>' +
          '<canvas class="dc-motion-canvas" id="dc-motion-canvas"></canvas>' +

          '<div class="dc-ruler" id="dc-ruler">' +
            '<div class="dc-ruler-top" id="dc-ruler-top"></div>' +
            '<div class="dc-ruler-band" id="dc-ruler-band"><span class="dc-ruler-grip">📏 Drag Line</span></div>' +
            '<div class="dc-ruler-bot" id="dc-ruler-bot"></div>' +
          '</div>' +

          '<div class="dc-curtain" id="dc-curtain">' +
            '<div class="dc-curtain-handle" id="dc-curtain-handle">⬆️⬇️ Drag Curtain to Reveal Answers</div>' +
            '<div class="dc-curtain-body">🔒 Hidden Answer Area — Drag bar down to reveal</div>' +
          '</div>' +

          '<div class="dc-timer-pill" id="dc-timer-pill">' +
            '<span>⏱️</span><span id="dc-timer-text">01:00</span>' +
            '<button type="button" class="dc-btn" id="dc-timer-stop" style="min-height:28px;padding:2px 8px;font-size:0.76rem;">✕</button>' +
          '</div>' +

          '<div class="dc-text-pop" id="dc-text-pop" hidden>' +
            '<input type="text" class="dc-text-input" id="dc-text-input" placeholder="Type word (e.g. ancient)…" maxlength="42">' +
            '<button type="button" class="dc-btn dc-btn-green" id="dc-text-ok" style="min-height:34px;">Place</button>' +
          '</div>' +

          '<div class="dc-empty" id="dc-empty">' +
            '<div class="dc-empty-icon">📷</div>' +
            '<h2 class="dc-empty-title" id="dc-empty-title">Connecting to your camera…</h2>' +
            '<p class="dc-empty-msg" id="dc-empty-msg">100% local on this computer — nothing is recorded or uploaded. Point your camera at a textbook, flashcard, or notebook!</p>' +
            '<button type="button" class="dc-btn dc-btn-green" id="dc-retry-btn" hidden>🔄 Try Again</button>' +
          '</div>' +
        '</div>' +

        '<aside class="dc-pin-tray" id="dc-pin-tray" hidden aria-label="Pinned Pages">' +
          '<div class="dc-pin-head">📌 Pinned Pages</div>' +
          '<div id="dc-pin-list" style="display:flex;flex-direction:column;gap:6px;"></div>' +
          '<button type="button" class="dc-btn dc-btn-blue" id="dc-pin-live" style="min-height:34px;font-size:0.78rem;">🟢 Live View</button>' +
        '</aside>' +
      '</div>' +

      '<div class="dc-bottombar">' +
        '<div class="dc-zoom-wrap">' +
          '<button type="button" class="dc-btn" id="dc-zoom-out" style="min-height:28px;padding:1px 7px;">−</button>' +
          '<input type="range" class="dc-zoom-slider" id="dc-zoom-slider" min="1" max="4" step="0.1" value="1" aria-label="Zoom">' +
          '<button type="button" class="dc-btn" id="dc-zoom-in" style="min-height:28px;padding:1px 7px;">+</button>' +
          '<span id="dc-zoom-label">1.0×</span>' +
        '</div>' +
        '<button type="button" class="dc-btn" id="dc-rotate-btn" title="Rotate 90° (R)">↻</button>' +
        '<button type="button" class="dc-btn" id="dc-mirror-btn" title="Flip Left/Right">↔</button>' +
        '<button type="button" class="dc-btn" id="dc-reset-view-btn" title="Reset View">🎯</button>' +
        '<span class="dc-sep"></span>' +
        '<button type="button" class="dc-btn is-on" id="dc-tool-pan" title="Drag zoomed page">✋</button>' +
        '<button type="button" class="dc-btn" id="dc-tool-pen" title="Pen">✏️</button>' +
        '<button type="button" class="dc-btn" id="dc-pen-size" title="Pen thickness (S / M / L)">M</button>' +
        '<button type="button" class="dc-btn" id="dc-tool-hi" title="Highlighter">🖍️</button>' +
        '<button type="button" class="dc-btn" id="dc-tool-text" title="Place English word label">🔤 Word</button>' +
        '<button type="button" class="dc-btn" id="dc-tool-erase" title="Eraser">🧽</button>' +
        '<button type="button" class="dc-swatch is-on" data-color="#ff5fa2" style="background:#ff5fa2;" title="Pink"></button>' +
        '<button type="button" class="dc-swatch" data-color="#4f9dff" style="background:#4f9dff;" title="Blue"></button>' +
        '<button type="button" class="dc-swatch" data-color="#2fc58a" style="background:#2fc58a;" title="Green"></button>' +
        '<button type="button" class="dc-swatch" data-color="#2b1d40" style="background:#2b1d40;" title="Ink"></button>' +
        '<span class="dc-sep"></span>' +
        '<button type="button" class="dc-btn dc-stamp-btn" data-stamp="⭐" title="Stamp Star">⭐</button>' +
        '<button type="button" class="dc-btn dc-stamp-btn" data-stamp="✅" title="Stamp Check">✅</button>' +
        '<button type="button" class="dc-btn dc-stamp-btn" data-stamp="❓" title="Stamp Question">❓</button>' +
        '<span class="dc-sep"></span>' +
        '<button type="button" class="dc-btn" id="dc-undo-btn" title="Undo (Ctrl+Z)">↩</button>' +
        '<button type="button" class="dc-btn" id="dc-redo-btn" title="Redo (Ctrl+Y)">↪</button>' +
        '<button type="button" class="dc-btn" id="dc-clear-draw" title="Clear all marks">🧹 Clear</button>' +
      '</div>';

    document.body.appendChild(wrap);

    els = {
      overlay: wrap,
      statusBadge: wrap.querySelector('#dc-status-badge'),
      statusText: wrap.querySelector('#dc-status-text'),
      camSelect: wrap.querySelector('#dc-camera-select'),
      freezeBtn: wrap.querySelector('#dc-freeze-btn'),
      trackBtn: wrap.querySelector('#dc-track-btn'),
      motionGameBtn: wrap.querySelector('#dc-motion-game-btn'),
      motionCanvas: wrap.querySelector('#dc-motion-canvas'),
      pinBtn: wrap.querySelector('#dc-pin-btn'),
      pinTray: wrap.querySelector('#dc-pin-tray'),
      pinList: wrap.querySelector('#dc-pin-list'),
      pinLive: wrap.querySelector('#dc-pin-live'),
      splitBtn: wrap.querySelector('#dc-split-btn'),
      rulerBtn: wrap.querySelector('#dc-ruler-btn'),
      ruler: wrap.querySelector('#dc-ruler'),
      rulerTop: wrap.querySelector('#dc-ruler-top'),
      rulerBand: wrap.querySelector('#dc-ruler-band'),
      rulerBot: wrap.querySelector('#dc-ruler-bot'),
      spotlightBtn: wrap.querySelector('#dc-spotlight-btn'),
      curtainBtn: wrap.querySelector('#dc-curtain-btn'),
      timerBtn: wrap.querySelector('#dc-timer-btn'),
      timerPill: wrap.querySelector('#dc-timer-pill'),
      timerText: wrap.querySelector('#dc-timer-text'),
      timerStop: wrap.querySelector('#dc-timer-stop'),
      tuneBtn: wrap.querySelector('#dc-tune-btn'),
      tunePop: wrap.querySelector('#dc-tune-pop'),
      tuneClose: wrap.querySelector('#dc-tune-close'),
      presetBtns: wrap.querySelectorAll('[data-preset]'),
      brightSl: wrap.querySelector('#dc-bright-sl'),
      brightVal: wrap.querySelector('#dc-bright-val'),
      contrastSl: wrap.querySelector('#dc-contrast-sl'),
      contrastVal: wrap.querySelector('#dc-contrast-val'),
      fitBtn: wrap.querySelector('#dc-fit-btn'),
      snapBtn: wrap.querySelector('#dc-snap-btn'),
      zenBtn: wrap.querySelector('#dc-zen-btn'),
      zenFreeze: wrap.querySelector('#dc-zen-freeze'),
      zenExit: wrap.querySelector('#dc-zen-exit'),
      fsBtn: wrap.querySelector('#dc-fs-btn'),
      closeBtn: wrap.querySelector('#dc-close-btn'),
      stageWrap: wrap.querySelector('#dc-stage-wrap'),
      mediaBox: wrap.querySelector('#dc-media-box'),
      frozenBox: wrap.querySelector('#dc-frozen-box'),
      video: wrap.querySelector('#dc-video'),
      freezeCanvas: wrap.querySelector('#dc-freeze-canvas'),
      drawCanvas: wrap.querySelector('#dc-draw-canvas'),
      spotCanvas: wrap.querySelector('#dc-spotlight-canvas'),
      curtain: wrap.querySelector('#dc-curtain'),
      curtainHandle: wrap.querySelector('#dc-curtain-handle'),
      textPop: wrap.querySelector('#dc-text-pop'),
      textInput: wrap.querySelector('#dc-text-input'),
      textOk: wrap.querySelector('#dc-text-ok'),
      empty: wrap.querySelector('#dc-empty'),
      emptyTitle: wrap.querySelector('#dc-empty-title'),
      emptyMsg: wrap.querySelector('#dc-empty-msg'),
      retryBtn: wrap.querySelector('#dc-retry-btn'),
      zoomOut: wrap.querySelector('#dc-zoom-out'),
      zoomIn: wrap.querySelector('#dc-zoom-in'),
      zoomSlider: wrap.querySelector('#dc-zoom-slider'),
      zoomLabel: wrap.querySelector('#dc-zoom-label'),
      rotateBtn: wrap.querySelector('#dc-rotate-btn'),
      mirrorBtn: wrap.querySelector('#dc-mirror-btn'),
      resetViewBtn: wrap.querySelector('#dc-reset-view-btn'),
      toolPan: wrap.querySelector('#dc-tool-pan'),
      toolPen: wrap.querySelector('#dc-tool-pen'),
      penSizeBtn: wrap.querySelector('#dc-pen-size'),
      toolHi: wrap.querySelector('#dc-tool-hi'),
      toolText: wrap.querySelector('#dc-tool-text'),
      toolErase: wrap.querySelector('#dc-tool-erase'),
      undoBtn: wrap.querySelector('#dc-undo-btn'),
      redoBtn: wrap.querySelector('#dc-redo-btn'),
      clearDraw: wrap.querySelector('#dc-clear-draw'),
      swatches: wrap.querySelectorAll('.dc-swatch'),
      stampBtns: wrap.querySelectorAll('.dc-stamp-btn')
    };

    bindEvents();
  }

  function setStatus(kind, text) {
    if (!els.statusBadge) return;
    els.statusBadge.classList.remove('is-frozen', 'is-split', 'is-err');
    if (kind === 'frozen') els.statusBadge.classList.add('is-frozen');
    if (kind === 'split') els.statusBadge.classList.add('is-split');
    if (kind === 'err') els.statusBadge.classList.add('is-err');
    els.statusText.textContent = text;
  }

  function applyImageFilters() {
    var f = 'brightness(' + (state.brightness / 100).toFixed(2) + ') contrast(' + (state.contrast / 100).toFixed(2) + ')';
    if (state.grayscale > 0) f += ' grayscale(' + state.grayscale + '%)';
    els.video.style.filter = f;
    els.freezeCanvas.style.filter = f;
    els.brightSl.value = String(state.brightness);
    els.brightVal.textContent = state.brightness + '%';
    els.contrastSl.value = String(state.contrast);
    els.contrastVal.textContent = state.contrast + '%';
  }

  function setPreset(name) {
    state.imagePreset = name;
    if (name === 'boost') { state.brightness = 112; state.contrast = 128; state.grayscale = 0; }
    else if (name === 'pencil') { state.brightness = 118; state.contrast = 160; state.grayscale = 100; }
    else { state.brightness = 100; state.contrast = 100; state.grayscale = 0; }
    for (var i = 0; i < els.presetBtns.length; i++) {
      els.presetBtns[i].classList.toggle('is-on', els.presetBtns[i].getAttribute('data-preset') === name);
    }
    els.tuneBtn.classList.toggle('is-on', name !== 'normal');
    applyImageFilters();
  }

  function applyTransform() {
    if (!els.mediaBox) return;
    var sx = state.mirror ? -state.zoom : state.zoom;
    var sy = state.zoom;
    var tr = 'translate(' + state.panX + 'px,' + state.panY + 'px) rotate(' + state.rotate + 'deg) scale(' + sx + ',' + sy + ')';
    els.mediaBox.style.transform = tr;
    if (els.frozenBox) els.frozenBox.style.transform = tr;
    els.zoomSlider.value = String(state.zoom.toFixed(1));
    els.zoomLabel.textContent = state.zoom.toFixed(1) + '×';
    els.mirrorBtn.classList.toggle('is-on', state.mirror);
  }

  function drawRoundedPill(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderStrokes() {
    var cv = els.drawCanvas;
    if (!cv) return;
    var ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = 0; i < state.strokes.length; i++) {
      var st = state.strokes[i];
      ctx.save();
      if (st.type === 'stamp') {
        ctx.font = 'bold 46px "Segoe UI Emoji","Apple Color Emoji","Nunito",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.icon, st.x * cv.width, st.y * cv.height);
      } else if (st.type === 'text') {
        ctx.font = '900 26px "Nunito","Segoe UI",sans-serif';
        var tw = ctx.measureText(st.text).width;
        var padX = 16, padY = 10, bw = tw + padX * 2, bh = 44;
        var bx = st.x * cv.width - bw / 2;
        var by = st.y * cv.height - bh / 2;
        drawRoundedPill(ctx, bx, by, bw, bh, 14);
        ctx.fillStyle = '#fff8ec';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = st.color || '#ff5fa2';
        ctx.stroke();
        ctx.fillStyle = '#2b1d40';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.text, st.x * cv.width, st.y * cv.height + 1);
      } else if (st.pts && st.pts.length > 0) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (st.type === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.strokeStyle = 'rgba(0,0,0,1)';
          ctx.lineWidth = 32;
        } else if (st.type === 'highlight') {
          ctx.strokeStyle = 'rgba(255, 210, 48, 0.38)';
          ctx.lineWidth = 28;
        } else {
          ctx.strokeStyle = st.color || '#ff5fa2';
          ctx.lineWidth = st.width || 7;
        }
        ctx.beginPath();
        ctx.moveTo(st.pts[0].x * cv.width, st.pts[0].y * cv.height);
        for (var p = 1; p < st.pts.length; p++) ctx.lineTo(st.pts[p].x * cv.width, st.pts[p].y * cv.height);
        if (st.pts.length === 1) ctx.lineTo(st.pts[0].x * cv.width + 0.5, st.pts[0].y * cv.height + 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderSpotlight() {
    var sc = els.spotCanvas;
    if (!sc) return;
    sc.classList.toggle('is-on', state.spotlight.active);
    if (!state.spotlight.active) return;
    var ctx = sc.getContext('2d');
    ctx.clearRect(0, 0, sc.width, sc.height);
    ctx.fillStyle = 'rgba(24, 16, 40, 0.72)';
    ctx.fillRect(0, 0, sc.width, sc.height);
    var cx = state.spotlight.x * sc.width;
    var cy = state.spotlight.y * sc.height;
    var r = state.spotlight.r;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    var grad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#ffb320';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();
  }

  function updateRulerLayout() {
    els.ruler.classList.toggle('is-on', state.ruler.active);
    els.rulerBtn.classList.toggle('is-on', state.ruler.active);
    if (!state.ruler.active) return;
    var rect = els.stageWrap.getBoundingClientRect();
    var h = Math.max(1, rect.height);
    var bandH = Math.max(40, Math.min(180, state.ruler.h));
    var topPx = Math.max(0, Math.min(h - bandH, Math.round(state.ruler.y * h - bandH / 2)));
    els.rulerTop.style.height = topPx + 'px';
    els.rulerBand.style.top = topPx + 'px';
    els.rulerBand.style.height = bandH + 'px';
    els.rulerBot.style.top = (topPx + bandH) + 'px';
  }

  function updateCurtainLayout() {
    els.curtain.classList.toggle('is-on', state.curtain.active);
    els.curtainBtn.classList.toggle('is-on', state.curtain.active);
    if (!state.curtain.active) return;
    els.curtain.style.top = Math.max(8, Math.min(92, Math.round(state.curtain.y * 100))) + '%';
  }

  function resizeCanvases() {
    if (!els.drawCanvas || !els.stageWrap) return;
    var r = els.stageWrap.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width));
    var h = Math.max(1, Math.round(r.height));
    if (els.drawCanvas.width !== w || els.drawCanvas.height !== h) {
      els.drawCanvas.width = w;
      els.drawCanvas.height = h;
      els.spotCanvas.width = w;
      els.spotCanvas.height = h;
      if (els.motionCanvas) { els.motionCanvas.width = w; els.motionCanvas.height = h; }
      renderStrokes();
      renderSpotlight();
      updateRulerLayout();
    }
  }

  function setTool(t) {
    state.tool = t;
    els.toolPan.classList.toggle('is-on', t === 'pan');
    els.toolPen.classList.toggle('is-on', t === 'pen');
    els.toolHi.classList.toggle('is-on', t === 'highlight');
    els.toolText.classList.toggle('is-on', t === 'text');
    els.toolErase.classList.toggle('is-on', t === 'eraser');
    for (var i = 0; i < els.stampBtns.length; i++) {
      els.stampBtns[i].classList.toggle('is-on', t === 'stamp' && els.stampBtns[i].getAttribute('data-stamp') === state.stampIcon);
    }
    els.drawCanvas.classList.toggle('is-crosshair', t !== 'pan' && t !== 'text');
    els.drawCanvas.classList.toggle('is-text', t === 'text');
    if (t !== 'text') els.textPop.hidden = true;
  }

  function captureFreezeFrame() {
    var v = els.video;
    var c = els.freezeCanvas;
    c.width = v.videoWidth || 1280;
    c.height = v.videoHeight || 720;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  }

  function renderPinTray() {
    els.pinTray.hidden = state.pins.length === 0;
    els.pinList.innerHTML = '';
    state.pins.forEach(function (url, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dc-pin-card' + (state.activePinIdx === idx ? ' is-on' : '');
      btn.innerHTML = '<img src="' + url + '" alt="Pinned page ' + (idx + 1) + '"><div class="dc-pin-lbl"><span>Page ' + (idx + 1) + '</span><span>📌</span></div>';
      btn.addEventListener('click', function () {
        var img = new Image();
        img.onload = function () {
          var c = els.freezeCanvas;
          c.width = img.naturalWidth || 1280;
          c.height = img.naturalHeight || 720;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          state.activePinIdx = idx;
          if (!state.splitMode && !state.frozen) {
            state.frozen = true;
            els.stageWrap.classList.add('is-frozen');
            els.freezeBtn.textContent = '▶ Live';
            els.freezeBtn.classList.remove('dc-btn-yellow');
            els.freezeBtn.classList.add('dc-btn-green');
            setStatus('frozen', 'PINNED · Page ' + (idx + 1));
          }
          renderPinTray();
        };
        img.src = url;
      });
      els.pinList.appendChild(btn);
    });
    setTimeout(resizeCanvases, 30);
  }

  function pinCurrentPage() {
    if (!state.stream && !state.frozen) return;
    var url = captureFreezeFrame();
    if (state.pins.length >= 6) state.pins.shift();
    state.pins.push(url);
    state.activePinIdx = state.pins.length - 1;
    playChime('stamp');
    renderPinTray();
  }

  function toggleFreeze() {
    if (!state.stream && !state.frozen) return;
    if (state.splitMode) {
      captureFreezeFrame();
      playChime('freeze');
      setStatus('split', 'SPLIT · Left Updated');
      return;
    }
    state.frozen = !state.frozen;
    state.activePinIdx = -1;
    if (state.frozen) {
      captureFreezeFrame();
      playChime('freeze');
      els.stageWrap.classList.add('is-frozen');
      els.freezeBtn.textContent = '▶ Live';
      els.zenFreeze.textContent = '▶ Live';
      els.freezeBtn.classList.remove('dc-btn-yellow');
      els.freezeBtn.classList.add('dc-btn-green');
      setStatus('frozen', 'FROZEN');
    } else {
      els.stageWrap.classList.remove('is-frozen');
      els.freezeBtn.textContent = '❄️ Freeze';
      els.zenFreeze.textContent = '❄️ Freeze';
      els.freezeBtn.classList.remove('dc-btn-green');
      els.freezeBtn.classList.add('dc-btn-yellow');
      setStatus('live', 'LIVE');
    }
    renderPinTray();
  }

  function toggleSplitMode() {
    if (!state.stream) return;
    state.splitMode = !state.splitMode;
    els.splitBtn.classList.toggle('is-on', state.splitMode);
    els.stageWrap.classList.toggle('is-split', state.splitMode);
    if (state.splitMode) {
      state.frozen = false;
      els.stageWrap.classList.remove('is-frozen');
      captureFreezeFrame();
      playChime('freeze');
      els.freezeBtn.textContent = '📸 Snap Left';
      els.freezeBtn.classList.remove('dc-btn-green');
      els.freezeBtn.classList.add('dc-btn-yellow');
      setStatus('split', 'SPLIT COMPARE');
    } else {
      els.freezeBtn.textContent = '❄️ Freeze';
      setStatus('live', 'LIVE');
    }
  }

  function formatTimer(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function stopTimer() {
    if (state.timer.handle) { clearInterval(state.timer.handle); state.timer.handle = null; }
    state.timer.running = false;
    state.timer.secs = 0;
    els.timerPill.classList.remove('is-on');
    els.timerBtn.classList.remove('is-on');
  }

  function cycleTimer() {
    // Cycles 1:00 -> 2:00 -> 3:00 -> Off
    var nextSecs = state.timer.secs === 0 ? 60 : (state.timer.secs <= 60 ? 120 : (state.timer.secs <= 120 ? 180 : 0));
    if (nextSecs === 0) { stopTimer(); return; }
    if (state.timer.handle) clearInterval(state.timer.handle);
    state.timer.secs = nextSecs;
    state.timer.running = true;
    els.timerText.textContent = formatTimer(state.timer.secs);
    els.timerPill.classList.add('is-on');
    els.timerBtn.classList.add('is-on');
    playChime('freeze');
    state.timer.handle = setInterval(function () {
      state.timer.secs--;
      if (state.timer.secs <= 0) {
        els.timerText.textContent = "Time's up!";
        playChime('timer');
        clearInterval(state.timer.handle);
        state.timer.handle = null;
        state.timer.running = false;
      } else {
        els.timerText.textContent = formatTimer(state.timer.secs);
      }
    }, 1000);
  }

  function saveSnapshotPNG() {
    try {
      var out = document.createElement('canvas');
      var r = els.stageWrap.getBoundingClientRect();
      out.width = Math.max(640, Math.round(r.width));
      out.height = Math.max(360, Math.round(r.height));
      var ctx = out.getContext('2d');
      ctx.fillStyle = '#fdf6e7';
      ctx.fillRect(0, 0, out.width, out.height);
      var src = (state.frozen && !state.splitMode) ? els.freezeCanvas : els.video;
      var sw = src.videoWidth || src.width || 1280;
      var sh = src.videoHeight || src.height || 720;
      var scale = Math.min(out.width / sw, out.height / sh);
      var dw = sw * scale, dh = sh * scale;
      ctx.drawImage(src, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
      ctx.drawImage(els.drawCanvas, 0, 0, out.width, out.height);
      var a = document.createElement('a');
      a.download = 'smartboard-page-' + Date.now() + '.png';
      a.href = out.toDataURL('image/png');
      a.click();
      playChime('stamp');
    } catch (e) {}
  }

  function stopStream() {
    if (state.stream) {
      try { state.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      state.stream = null;
    }
    if (els.video) els.video.srcObject = null;
  }

  function populateCameras(activeId) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (devs) {
      var cams = devs.filter(function (d) { return d.kind === 'videoinput'; });
      els.camSelect.innerHTML = '';
      if (!cams.length) {
        var opt0 = document.createElement('option');
        opt0.value = '';
        opt0.textContent = 'No camera found';
        els.camSelect.appendChild(opt0);
        return;
      }
      cams.forEach(function (c, i) {
        var opt = document.createElement('option');
        opt.value = c.deviceId;
        opt.textContent = c.label || ('Camera ' + (i + 1));
        if (activeId && c.deviceId === activeId) opt.selected = true;
        els.camSelect.appendChild(opt);
      });
    }).catch(function () {});
  }

  function startCamera(preferredDeviceId) {
    stopStream();
    els.empty.hidden = false;
    els.retryBtn.hidden = true;
    els.emptyTitle.textContent = 'Connecting to your camera…';
    els.emptyMsg.textContent = 'Allow camera permission if your browser asks. Everything stays 100% local on this computer.';
    setStatus('live', 'Starting…');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      els.emptyTitle.textContent = 'Camera not available in this browser';
      els.emptyMsg.textContent = 'Open this page in Chrome or Edge on localhost or HTTPS to use your USB Document Camera.';
      els.retryBtn.hidden = false;
      setStatus('err', 'Unavailable');
      return;
    }

    var videoConstraints = { width: { ideal: 1920 }, height: { ideal: 1080 } };
    if (preferredDeviceId) videoConstraints.deviceId = { exact: preferredDeviceId };

    navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false })
      .then(function (stream) {
        if (!state.open) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        state.stream = stream;
        var track = stream.getVideoTracks()[0];
        var settings = track && track.getSettings ? track.getSettings() : {};
        state.deviceId = settings.deviceId || preferredDeviceId || '';
        els.video.srcObject = stream;
        els.video.play().catch(function () {});
        els.empty.hidden = true;
        var resTxt = (settings.width && settings.height) ? ('LIVE · ' + settings.width + '×' + settings.height) : 'LIVE';
        setStatus('live', resTxt);
        populateCameras(state.deviceId);
        resizeCanvases();
      })
      .catch(function (err) {
        els.empty.hidden = false;
        els.retryBtn.hidden = false;
        var name = err && err.name ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          els.emptyTitle.textContent = 'Camera permission blocked';
          els.emptyMsg.textContent = 'Click the camera/lock icon in your browser address bar, allow the camera, then click Try Again.';
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          els.emptyTitle.textContent = 'Camera is busy in another app';
          els.emptyMsg.textContent = 'Close the Windows Camera app (or Zoom/Meet) first, then click Try Again.';
        } else {
          els.emptyTitle.textContent = 'Could not connect to camera';
          els.emptyMsg.textContent = 'Check that your USB camera is plugged in and click Try Again.';
        }
        setStatus('err', 'Not connected');
        populateCameras('');
      });
  }

  var pendingTextPos = { x: 0.5, y: 0.5 };

  function commitTextLabel() {
    var val = (els.textInput.value || '').trim();
    els.textPop.hidden = true;
    els.textInput.value = '';
    if (!val) return;
    state.strokes.push({ type: 'text', text: val, color: state.penColor, x: pendingTextPos.x, y: pendingTextPos.y });
    state.redoStack = [];
    renderStrokes();
    playChime('stamp');
  }

  /* ---------- Real-Time Local Optical Motion Tracker (Zero CDN, 100% Private) ---------- */
  function stopMotionLoop() {
    if (state.motion.raf) {
      cancelAnimationFrame(state.motion.raf);
      state.motion.raf = 0;
    }
    state.motion.prevFrame = null;
    state.motion.trail = [];
    if (els.motionCanvas) {
      els.motionCanvas.classList.remove('is-on');
      var mctx = els.motionCanvas.getContext('2d');
      mctx.clearRect(0, 0, els.motionCanvas.width, els.motionCanvas.height);
    }
  }

  function stepMotionTracker(now) {
    if (!state.motion.active || !state.open) return;
    state.motion.raf = requestAnimationFrame(stepMotionTracker);
    var dt = Math.min(0.06, Math.max(0.008, (now - (state.motion.lastTime || now)) * 0.001));
    state.motion.lastTime = now;

    var v = els.video;
    if (!v || v.readyState < 2 || !v.videoWidth) return;

    var MW = 120, MH = 68;
    if (!state.motion.offCanvas) {
      state.motion.offCanvas = document.createElement('canvas');
      state.motion.offCanvas.width = MW;
      state.motion.offCanvas.height = MH;
      state.motion.offCtx = state.motion.offCanvas.getContext('2d', { willReadFrequently: true });
    }
    var octx = state.motion.offCtx;
    octx.drawImage(v, 0, 0, MW, MH);
    var data = octx.getImageData(0, 0, MW, MH).data;

    if (!state.motion.prevFrame) {
      state.motion.prevFrame = new Uint8ClampedArray(MW * MH);
      for (var p0 = 0, q0 = 0; p0 < data.length; p0 += 4, q0++) {
        state.motion.prevFrame[q0] = (data[p0] * 3 + data[p0 + 1] * 6 + data[p0 + 2]) / 10;
      }
      return;
    }

    var prev = state.motion.prevFrame;
    var sumX = 0, sumY = 0, sumW = 0;
    var THRESH = 24;
    for (var y = 0; y < MH; y++) {
      var rowOff = y * MW;
      for (var x = 0; x < MW; x++) {
        var idx = rowOff + x;
        var p4 = idx * 4;
        var lum = (data[p4] * 3 + data[p4 + 1] * 6 + data[p4 + 2]) / 10;
        var diff = Math.abs(lum - prev[idx]);
        prev[idx] = lum;
        if (diff > THRESH) {
          var w = diff - THRESH;
          sumX += x * w;
          sumY += y * w;
          sumW += w;
        }
      }
    }

    var detected = sumW > 650;
    if (detected) {
      var rawX = (sumX / sumW) / MW;
      var rawY = (sumY / sumW) / MH;
      if (state.mirror) rawX = 1 - rawX;
      var smooth = 1 - Math.exp(-11.0 * dt);
      state.motion.x += (rawX - state.motion.x) * smooth;
      state.motion.y += (rawY - state.motion.y) * smooth;
      state.motion.energy = Math.min(1, state.motion.energy + dt * 5.0);
      state.motion.trail.push({ x: state.motion.x, y: state.motion.y, life: 1.0 });
      if (state.motion.trail.length > 18) state.motion.trail.shift();

      // Auto-drive Spotlight or Reading Ruler with live hand movement!
      if (state.spotlight.active) {
        state.spotlight.x = state.motion.x;
        state.spotlight.y = state.motion.y;
        renderSpotlight();
      }
      if (state.ruler.active) {
        state.ruler.y = Math.max(0.08, Math.min(0.92, state.motion.y));
        updateRulerLayout();
      }
    } else {
      state.motion.energy = Math.max(0, state.motion.energy - dt * 2.2);
    }

    // Draw glowing golden Magic Air-Pointer + sparkle ribbon trail
    var mc = els.motionCanvas;
    if (!mc) return;
    var ctx = mc.getContext('2d');
    ctx.clearRect(0, 0, mc.width, mc.height);
    var trail = state.motion.trail;
    for (var ti = trail.length - 1; ti >= 0; ti--) {
      trail[ti].life -= dt * 2.4;
      if (trail[ti].life <= 0) { trail.splice(ti, 1); continue; }
      var pt = trail[ti];
      ctx.beginPath();
      ctx.arc(pt.x * mc.width, pt.y * mc.height, 6 + pt.life * 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 195, 48, ' + (pt.life * 0.42).toFixed(2) + ')';
      ctx.fill();
    }
    if (state.motion.energy > 0.05) {
      var cx = state.motion.x * mc.width;
      var cy = state.motion.y * mc.height;
      var r = 18 + state.motion.energy * 10;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 232, 140, ' + (0.32 * state.motion.energy).toFixed(2) + ')';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ff5fa2';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }
  }

  function toggleMotionTrack() {
    state.motion.active = !state.motion.active;
    els.trackBtn.classList.toggle('is-on', state.motion.active);
    if (state.motion.active) {
      // Auto-mirror when tracking self/hand so moving right moves the cursor right!
      if (!state.mirror) { state.mirror = true; applyTransform(); }
      els.motionCanvas.classList.add('is-on');
      state.motion.lastTime = performance.now();
      state.motion.raf = requestAnimationFrame(stepMotionTracker);
      playChime('stamp');
      setStatus('live', 'TRACKING');
    } else {
      stopMotionLoop();
      setStatus('live', 'LIVE');
    }
  }

  function bindEvents() {
    els.closeBtn.addEventListener('click', close);
    els.trackBtn.addEventListener('click', toggleMotionTrack);
    if (els.motionGameBtn) {
      els.motionGameBtn.addEventListener('click', function () {
        var gameUrl = state.standalone ? '../games/arcade2d/motion-lantern-catch.html' : 'games/arcade2d/motion-lantern-catch.html';
        stopStream();
        location.href = gameUrl;
      });
    }
    els.retryBtn.addEventListener('click', function () { startCamera(state.deviceId); });
    els.camSelect.addEventListener('change', function () {
      state.deviceId = els.camSelect.value;
      startCamera(state.deviceId);
    });
    els.freezeBtn.addEventListener('click', toggleFreeze);
    els.zenFreeze.addEventListener('click', toggleFreeze);
    els.pinBtn.addEventListener('click', pinCurrentPage);
    els.pinLive.addEventListener('click', function () {
      state.activePinIdx = -1;
      if (state.frozen) toggleFreeze();
      else renderPinTray();
    });
    els.splitBtn.addEventListener('click', toggleSplitMode);
    els.timerBtn.addEventListener('click', cycleTimer);
    els.timerStop.addEventListener('click', stopTimer);

    els.tuneBtn.addEventListener('click', function () { els.tunePop.hidden = !els.tunePop.hidden; });
    els.tuneClose.addEventListener('click', function () { els.tunePop.hidden = true; });
    for (var p = 0; p < els.presetBtns.length; p++) {
      (function (b) { b.addEventListener('click', function () { setPreset(b.getAttribute('data-preset')); }); })(els.presetBtns[p]);
    }
    els.brightSl.addEventListener('input', function () { state.brightness = Number(els.brightSl.value) || 100; applyImageFilters(); });
    els.contrastSl.addEventListener('input', function () { state.contrast = Number(els.contrastSl.value) || 100; applyImageFilters(); });
    els.fitBtn.addEventListener('click', function () {
      state.fillMode = !state.fillMode;
      els.stageWrap.classList.toggle('is-fill', state.fillMode);
      els.fitBtn.classList.toggle('is-on', state.fillMode);
    });
    els.snapBtn.addEventListener('click', saveSnapshotPNG);

    // Focus overlays: Reading Ruler, Spotlight & Curtain
    els.rulerBtn.addEventListener('click', function () {
      state.ruler.active = !state.ruler.active;
      updateRulerLayout();
    });
    els.rulerBand.addEventListener('pointerdown', function (e) {
      state.ruler.dragging = true;
      try { els.rulerBand.setPointerCapture(e.pointerId); } catch (err) {}
    });
    els.rulerBand.addEventListener('pointermove', function (e) {
      if (!state.ruler.dragging) return;
      var rect = els.stageWrap.getBoundingClientRect();
      state.ruler.y = Math.max(0.06, Math.min(0.94, (e.clientY - rect.top) / rect.height));
      updateRulerLayout();
    });
    var endRuler = function () { state.ruler.dragging = false; };
    els.rulerBand.addEventListener('pointerup', endRuler);
    els.rulerBand.addEventListener('pointercancel', endRuler);

    els.spotlightBtn.addEventListener('click', function () {
      state.spotlight.active = !state.spotlight.active;
      els.spotlightBtn.classList.toggle('is-on', state.spotlight.active);
      if (state.spotlight.active) setTool('spotlight');
      else if (state.tool === 'spotlight') setTool('pan');
      renderSpotlight();
    });
    els.curtainBtn.addEventListener('click', function () {
      state.curtain.active = !state.curtain.active;
      updateCurtainLayout();
    });
    els.curtainHandle.addEventListener('pointerdown', function (e) {
      state.curtain.dragging = true;
      try { els.curtainHandle.setPointerCapture(e.pointerId); } catch (err) {}
    });
    els.curtainHandle.addEventListener('pointermove', function (e) {
      if (!state.curtain.dragging) return;
      var rect = els.stageWrap.getBoundingClientRect();
      state.curtain.y = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / rect.height));
      updateCurtainLayout();
    });
    var endCurtain = function () { state.curtain.dragging = false; };
    els.curtainHandle.addEventListener('pointerup', endCurtain);
    els.curtainHandle.addEventListener('pointercancel', endCurtain);

    var toggleZen = function () {
      state.zenMode = !state.zenMode;
      els.overlay.classList.toggle('is-zen', state.zenMode);
      setTimeout(resizeCanvases, 30);
    };
    els.zenBtn.addEventListener('click', toggleZen);
    els.zenExit.addEventListener('click', toggleZen);
    els.fsBtn.addEventListener('click', function () {
      if (!document.fullscreenElement) {
        if (els.overlay.requestFullscreen) els.overlay.requestFullscreen().catch(function () {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    });

    // Zoom / Rotate / Flip / Reset
    els.zoomSlider.addEventListener('input', function () {
      state.zoom = Math.max(1, Math.min(4, parseFloat(els.zoomSlider.value) || 1));
      if (state.zoom <= 1.01) { state.panX = 0; state.panY = 0; }
      applyTransform();
    });
    els.zoomIn.addEventListener('click', function () { state.zoom = Math.min(4, Math.round((state.zoom + 0.25) * 100) / 100); applyTransform(); });
    els.zoomOut.addEventListener('click', function () {
      state.zoom = Math.max(1, Math.round((state.zoom - 0.25) * 100) / 100);
      if (state.zoom <= 1.01) { state.panX = 0; state.panY = 0; }
      applyTransform();
    });
    els.stageWrap.addEventListener('wheel', function (e) {
      if (!state.open) return;
      e.preventDefault();
      if (state.spotlight.active && state.tool === 'spotlight') {
        state.spotlight.r = Math.max(60, Math.min(340, state.spotlight.r - e.deltaY * 0.22));
        renderSpotlight();
      } else if (state.ruler.active) {
        state.ruler.h = Math.max(40, Math.min(180, state.ruler.h - e.deltaY * 0.12));
        updateRulerLayout();
      } else {
        state.zoom = Math.max(1, Math.min(4, Math.round((state.zoom - e.deltaY * 0.0012) * 20) / 20));
        if (state.zoom <= 1.01) { state.panX = 0; state.panY = 0; }
        applyTransform();
      }
    }, { passive: false });

    els.rotateBtn.addEventListener('click', function () { state.rotate = (state.rotate + 90) % 360; applyTransform(); });
    els.mirrorBtn.addEventListener('click', function () { state.mirror = !state.mirror; applyTransform(); });
    els.resetViewBtn.addEventListener('click', function () {
      state.zoom = 1; state.panX = 0; state.panY = 0; state.rotate = 0; state.mirror = false;
      applyTransform();
    });

    // Tools, Pen size S/M/L, Text, Undo/Redo, Clear
    els.toolPan.addEventListener('click', function () { setTool('pan'); });
    els.toolPen.addEventListener('click', function () { setTool('pen'); });
    els.penSizeBtn.addEventListener('click', function () {
      if (state.penWidth <= 4) { state.penWidth = 7; els.penSizeBtn.textContent = 'M'; }
      else if (state.penWidth <= 8) { state.penWidth = 12; els.penSizeBtn.textContent = 'L'; }
      else { state.penWidth = 4; els.penSizeBtn.textContent = 'S'; }
      setTool('pen');
    });
    els.toolHi.addEventListener('click', function () { setTool('highlight'); });
    els.toolText.addEventListener('click', function () { setTool('text'); });
    els.toolErase.addEventListener('click', function () { setTool('eraser'); });
    els.textOk.addEventListener('click', commitTextLabel);
    els.textInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') commitTextLabel(); });

    els.undoBtn.addEventListener('click', function () {
      if (state.strokes.length) { state.redoStack.push(state.strokes.pop()); renderStrokes(); }
    });
    els.redoBtn.addEventListener('click', function () {
      if (state.redoStack.length) { state.strokes.push(state.redoStack.pop()); renderStrokes(); }
    });
    els.clearDraw.addEventListener('click', function () { state.strokes = []; state.redoStack = []; renderStrokes(); });

    for (var i = 0; i < els.swatches.length; i++) {
      (function (sw) {
        sw.addEventListener('click', function () {
          state.penColor = sw.getAttribute('data-color') || '#ff5fa2';
          for (var j = 0; j < els.swatches.length; j++) els.swatches[j].classList.remove('is-on');
          sw.classList.add('is-on');
          if (state.tool === 'pan' || state.tool === 'eraser' || state.tool === 'stamp') setTool('pen');
        });
      })(els.swatches[i]);
    }
    for (var k = 0; k < els.stampBtns.length; k++) {
      (function (sb) {
        sb.addEventListener('click', function () {
          state.stampIcon = sb.getAttribute('data-stamp') || '⭐';
          setTool('stamp');
        });
      })(els.stampBtns[k]);
    }

    var cv = els.drawCanvas;
    cv.addEventListener('pointerdown', function (e) {
      els.tunePop.hidden = true;
      var rect = cv.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;

      if (state.tool === 'text') {
        pendingTextPos = { x: nx, y: ny };
        els.textPop.style.left = Math.max(12, Math.min(rect.width - 290, e.clientX - rect.left - 100)) + 'px';
        els.textPop.style.top = Math.max(12, Math.min(rect.height - 64, e.clientY - rect.top - 24)) + 'px';
        els.textPop.hidden = false;
        els.textInput.focus();
        return;
      }

      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      if (state.tool === 'spotlight' && state.spotlight.active) {
        state.spotlight.dragging = true;
        state.spotlight.x = nx;
        state.spotlight.y = ny;
        renderSpotlight();
      } else if (state.tool === 'stamp') {
        state.strokes.push({ type: 'stamp', icon: state.stampIcon, x: nx, y: ny });
        state.redoStack = [];
        renderStrokes();
        playChime('stamp');
      } else if (state.tool === 'pan') {
        state.panning = true;
        state.panStartX = e.clientX;
        state.panStartY = e.clientY;
        state.panOriginX = state.panX;
        state.panOriginY = state.panY;
        cv.classList.add('is-panning');
      } else {
        state.activeStroke = { type: state.tool, color: state.penColor, width: state.penWidth, pts: [{ x: nx, y: ny }] };
        state.strokes.push(state.activeStroke);
        state.redoStack = [];
        renderStrokes();
      }
    });
    cv.addEventListener('pointermove', function (e) {
      var rect = cv.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      if (state.spotlight.dragging) {
        state.spotlight.x = Math.max(0, Math.min(1, nx));
        state.spotlight.y = Math.max(0, Math.min(1, ny));
        renderSpotlight();
        return;
      }
      if (state.panning) {
        if (state.zoom > 1.01) {
          state.panX = state.panOriginX + (e.clientX - state.panStartX);
          state.panY = state.panOriginY + (e.clientY - state.panStartY);
          applyTransform();
        }
        return;
      }
      if (!state.activeStroke) return;
      state.activeStroke.pts.push({ x: nx, y: ny });
      renderStrokes();
    });
    var endPtr = function () {
      state.panning = false;
      state.spotlight.dragging = false;
      state.activeStroke = null;
      cv.classList.remove('is-panning');
    };
    cv.addEventListener('pointerup', endPtr);
    cv.addEventListener('pointercancel', endPtr);

    root.addEventListener('resize', function () { if (state.open) resizeCanvases(); });
    root.addEventListener('keydown', function (e) {
      if (!state.open || document.activeElement === els.textInput) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        if (state.strokes.length) { state.redoStack.push(state.strokes.pop()); renderStrokes(); }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        if (state.redoStack.length) { state.strokes.push(state.redoStack.pop()); renderStrokes(); }
      } else if (e.key === 'Escape') {
        if (!els.textPop.hidden) els.textPop.hidden = true;
        else if (!els.tunePop.hidden) els.tunePop.hidden = true;
        else if (state.zenMode) toggleZen();
        else if (!state.standalone) { e.preventDefault(); close(); }
      } else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggleFreeze(); }
      else if (e.key === 'r' || e.key === 'R') { state.rotate = (state.rotate + 90) % 360; applyTransform(); }
      else if (e.key === 'f' || e.key === 'F') { els.fsBtn.click(); }
      else if (e.key === 'z' || e.key === 'Z') { toggleZen(); }
    });
    root.addEventListener('beforeunload', stopStream);
  }

  function open(opts) {
    buildOverlay();
    state.standalone = !!(opts && opts.standalone);
    state.open = true;
    els.overlay.hidden = false;
    if (state.standalone) {
      els.closeBtn.textContent = '← Platform';
      els.closeBtn.title = 'Back to English Adventure Academy';
    }
    applyTransform();
    applyImageFilters();
    setTimeout(resizeCanvases, 40);
    startCamera(state.deviceId);
  }

  function close() {
    stopMotionLoop();
    state.motion.active = false;
    stopStream();
    stopTimer();
    state.pins = [];
    state.activePinIdx = -1;
    if (els.pinTray) els.pinTray.hidden = true;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
    if (state.standalone) { location.href = '../index.html'; return; }
    state.open = false;
    if (els.overlay) els.overlay.hidden = true;
  }

  root.DocCamera = {
    open: open,
    close: close,
    isOpen: function () { return state.open; },
    _debug: function () {
      return {
        state: state,
        renderStrokes: renderStrokes,
        renderSpotlight: renderSpotlight,
        updateRuler: updateRulerLayout,
        updateCurtain: updateCurtainLayout,
        pinCurrentPage: pinCurrentPage
      };
    }
  };
})(window);
