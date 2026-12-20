/**
 * ENGLISH ADVENTURE ACADEMY — CLASSROOM TEACHER TOOLKIT (js/classroom-toolkit.js)
 *
 * Extracted from js/school-app.js (~690 lines) into a dedicated, self-contained module:
 *  - Timer, Random Student Picker, Balanced Group Maker, Classroom Noise Meter (with
 *    clean microphone/rAF/simulation teardown on modal close), Dice Roller, Decision
 *    Spinner Wheel, Smartboard Instructions, Soundboard & Lab Launchers.
 *  - Exposes pure helpers (`formatTimer`, `buildBalancedGroups`, `pickSpinnerWinner`)
 *    for headless Node TDD testing.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.ClassroomToolkit = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var TEAM_NAMES = ['🐲 Dragon Wings', '🚀 Space Voyagers', '🤖 Cyber Sparks', '🦊 Clever Foxes', '🐬 Deep Dolphins', '🦄 Starlight Unicorns', '🦁 Safari Lions', '🦅 Golden Phoenixes'];
  var TEAM_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#7c3aed', '#ec4899', '#06b6d4', '#f97316', '#14b8a6'];
  var SPINNER_SLICES = ['🎵 Action Song', '🗣️ Dialogue', '🎮 Quick Game', '📖 Story Quest', '⭐ +5 XP to All', '🎨 Quick Sketch'];
  var SLICE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316'];

  function formatTimer(totalSeconds) {
    var s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var mins = Math.floor(s / 60);
    var secs = s % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function buildBalancedGroups(students, mode, value, randFn) {
    var list = Array.isArray(students) ? students.slice() : [];
    if (!list.length) return [];
    var rng = typeof randFn === 'function' ? randFn : Math.random;
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    var num = Math.max(1, parseInt(value, 10) || 3);
    var numGroups = mode === 'count' ? num : Math.ceil(list.length / num);
    numGroups = Math.max(1, Math.min(numGroups, list.length));
    var groups = [];
    for (var g = 0; g < numGroups; g++) {
      groups.push({
        name: TEAM_NAMES[g % TEAM_NAMES.length],
        color: TEAM_COLORS[g % TEAM_COLORS.length],
        students: []
      });
    }
    list.forEach(function (s, idx) {
      groups[idx % numGroups].students.push(s);
    });
    return groups;
  }

  function pickSpinnerWinner(angle, slices) {
    var list = Array.isArray(slices) && slices.length ? slices : SPINNER_SLICES;
    var numSlices = list.length;
    var normalizedAngle = (angle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    var arrowAngle = (3 * Math.PI / 2 - normalizedAngle + 2 * Math.PI) % (2 * Math.PI);
    var winningIndex = Math.floor(arrowAngle / ((2 * Math.PI) / numSlices)) % numSlices;
    return list[winningIndex];
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Runtime state (scoped strictly inside ClassroomToolkit)
  var activeToolkitTool = 'timer';
  var toolkitTimerInterval = null;
  var toolkitTimerRemaining = 120;
  var toolkitTimerTotal = 120;
  var isToolkitTimerRunning = false;
  var toolkitRandomInterval = null;
  var generatedGroupsCache = [];
  var noiseMeterAudioContext = null;
  var noiseMeterAnalyser = null;
  var noiseMeterStream = null;
  var noiseMeterAnimFrame = null;
  var noiseMeterSimTimer = null;
  var noiseSensitivity = 50;
  var isNoiseMeterActive = false;
  var spinnerCanvasAngle = 0;
  var isWheelSpinning = false;
  var diceHistory = [];

  function getStore() {
    return (root && (root.schoolStore || root.store)) || null;
  }

  function getActiveClass() {
    var st = getStore();
    if (!st) return null;
    if (root && typeof root.__getSelectedClassDetailId === 'function' && st.getClass) {
      var c = st.getClass(root.__getSelectedClassDetailId());
      if (c) return c;
    }
    return st.getActiveClass ? st.getActiveClass() : null;
  }

  function notify(msg) {
    if (root && typeof root.showNotification === 'function') root.showNotification(msg);
  }

  function stopNoiseMeter() {
    isNoiseMeterActive = false;
    if (noiseMeterAnimFrame && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(noiseMeterAnimFrame);
      noiseMeterAnimFrame = null;
    }
    if (noiseMeterSimTimer) {
      clearTimeout(noiseMeterSimTimer);
      noiseMeterSimTimer = null;
    }
    if (noiseMeterStream && typeof noiseMeterStream.getTracks === 'function') {
      try { noiseMeterStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      noiseMeterStream = null;
    }
    if (noiseMeterAudioContext && typeof noiseMeterAudioContext.close === 'function') {
      try { noiseMeterAudioContext.close(); } catch (e) {}
      noiseMeterAudioContext = null;
    }
    noiseMeterAnalyser = null;
  }

  function stopAll() {
    if (toolkitRandomInterval) { clearInterval(toolkitRandomInterval); toolkitRandomInterval = null; }
    if (toolkitTimerInterval) { clearInterval(toolkitTimerInterval); toolkitTimerInterval = null; isToolkitTimerRunning = false; }
    stopNoiseMeter();
  }

  function playClassroomChime() {
    try {
      if (root && root.classSoundboard && typeof root.classSoundboard.playQuietChime === 'function') {
        root.classSoundboard.playQuietChime();
        return;
      }
      var Ctx = root && (root.AudioContext || root.webkitAudioContext);
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  }

  function renderToolkitSoundsView() {
    if (root && root.classSoundboard && root.classSoundboard.renderLabHTML) return root.classSoundboard.renderLabHTML();
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:24px 20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; flex-wrap:wrap; gap:10px;">' +
          '<div>' +
            '<h3 style="font-size:1.25rem; font-weight:900; color:var(--text-main); margin:0;">Classroom Soundboard</h3>' +
            '<p style="font-size:0.84rem; color:var(--text-muted); margin:3px 0 0 0;">Zero-latency Web Audio sound effects for classroom management &amp; celebrations</p>' +
          '</div>' +
          '<div style="font-size:0.8rem; font-weight:800; color:#38bdf8; background:rgba(56,189,248,0.12); padding:5px 12px; border-radius:999px;">⌨️ Keyboard Hotkeys Active</div>' +
        '</div>' +
        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(245,158,11,0.4); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playPartyHorn()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">🥳</span><span style="background:linear-gradient(135deg,#f59e0b,#d97706); color:#000; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px;">HOTKEY: P / 1</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Party Horn</strong><span style="font-size:0.78rem; color:#94a3b8;">18Hz paper flutter noisemaker</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(56,189,248,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playAttentionBell()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">🔔</span><span style="background:#1e293b; color:#38bdf8; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #38bdf8;">HOTKEY: 2</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Attention Bell</strong><span style="font-size:0.78rem; color:#94a3b8;">High-resonance triple-sine bell</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(56,189,248,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playQuietChime()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">🤫</span><span style="background:#1e293b; color:#38bdf8; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #38bdf8;">HOTKEY: 3</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Quiet Chime</strong><span style="font-size:0.78rem; color:#94a3b8;">432 Hz warm singing bowl tone</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(239,68,68,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playCountdownBuzzer()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">⏰</span><span style="background:#1e293b; color:#f87171; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #f87171;">HOTKEY: 4</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Countdown Buzzer</strong><span style="font-size:0.78rem; color:#94a3b8;">3 pips + 140 Hz staccato buzzer</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(16,185,129,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playApplause()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">👏</span><span style="background:#1e293b; color:#34d399; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #34d399;">HOTKEY: 5</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Applause &amp; Cheer</strong><span style="font-size:0.78rem; color:#94a3b8;">Pink-noise crowd claps burst</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(245,158,11,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playCoinChime()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">🪙</span><span style="background:#1e293b; color:#fbbf24; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #fbbf24;">HOTKEY: 6</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">XP Coin Chime</strong><span style="font-size:0.78rem; color:#94a3b8;">987 Hz -&gt; 1318 Hz arpeggio</span>' +
          '</div>' +
          '<div class="sfx-card" style="background:#111a2e; border:1px solid rgba(168,85,247,0.3); border-radius:14px; padding:16px; cursor:pointer;" onclick="window.classSoundboard.playFanfare()">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span style="font-size:2rem;">🎺</span><span style="background:#1e293b; color:#c084fc; font-weight:900; font-size:0.75rem; padding:3px 8px; border-radius:6px; border:1px solid #c084fc;">HOTKEY: 7</span></div>' +
            '<strong style="display:block; font-size:1.05rem; color:#f8fafc;">Victory Fanfare</strong><span style="font-size:0.78rem; color:#94a3b8;">4-note triumphant victory chord</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderToolkitTimerView() {
    var display = formatTimer(toolkitTimerRemaining);
    return '' +
      '<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px 12px; background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light);">' +
        '<div id="toolkit-timer-digits" style="font-size:4.5rem; font-weight:900; font-family:monospace; color:var(--text-main); letter-spacing:2px; margin-bottom:18px;">' +
          display +
        '</div>' +
        '<div style="display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap; justify-content:center;">' +
          '<button class="btn-sm-secondary" onclick="adjustToolkitTimer(30)">+30s</button>' +
          '<button class="btn-sm-secondary" onclick="adjustToolkitTimer(60)">+1 min</button>' +
          '<button class="btn-sm-secondary" onclick="adjustToolkitTimer(120)">+2 min</button>' +
          '<button class="btn-sm-secondary" onclick="adjustToolkitTimer(300)">+5 min</button>' +
          '<button class="btn-sm-secondary" onclick="adjustToolkitTimer(600)">+10 min</button>' +
        '</div>' +
        '<div style="display:flex; gap:12px;">' +
          (isToolkitTimerRunning
            ? '<button class="btn-primary-action" onclick="pauseToolkitTimer()" style="background:#d97706; border-color:#d97706; padding:10px 24px; font-size:1rem;">⏸ Pause</button>'
            : '<button class="btn-primary-action" onclick="startToolkitTimer()" style="background:#059669; border-color:#059669; padding:10px 24px; font-size:1rem;">▶ Start Timer</button>') +
          '<button class="btn-sm-secondary" onclick="resetToolkitTimer()" style="padding:10px 18px; font-size:1rem;">↺ Reset</button>' +
        '</div>' +
      '</div>';
  }

  function updateToolkitTimerDisplay() {
    if (typeof document === 'undefined') return;
    var el = document.getElementById('toolkit-timer-digits');
    if (el) el.innerText = formatTimer(toolkitTimerRemaining);
  }

  function renderToolkitRandomView() {
    var st = getStore();
    var cls = getActiveClass();
    var students = (st && cls && st.getStudentsByClass) ? st.getStudentsByClass(cls.id) : [];
    return '' +
      '<div style="text-align:center; padding:24px 16px; background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light);">' +
        '<div id="random-picker-spotlight" style="min-height:160px; display:flex; flex-direction:column; align-items:center; justify-content:center; margin-bottom:20px;">' +
          '<div style="font-size:60px; margin-bottom:10px;">🎲</div>' +
          '<h3 style="font-size:1.3rem; font-weight:800; color:var(--text-main);">Ready to Pick a Student</h3>' +
          '<p style="font-size:0.84rem; color:var(--text-muted);">' + students.length + ' students in ' + esc(cls ? cls.name : '') + '</p>' +
        '</div>' +
        '<div style="display:flex; justify-content:center; gap:12px;">' +
          '<button class="btn-primary-action" style="font-size:1rem; padding:10px 24px;" onclick="runRandomStudentPicker()">🎲 Pick a Student!</button>' +
        '</div>' +
      '</div>';
  }

  function renderToolkitGroupsView() {
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:10px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<label style="font-size:0.84rem; font-weight:700;">Group By:</label>' +
            '<select id="group-maker-mode" class="filter-select" style="padding:4px 8px;">' +
              '<option value="size">Students per Group</option>' +
              '<option value="count">Number of Groups</option>' +
            '</select>' +
            '<input type="number" id="group-maker-val" class="filter-input" value="3" min="2" max="10" style="width:64px; text-align:center;" />' +
          '</div>' +
          '<button class="btn-primary-action" onclick="runToolkitGroupMaker()">⚡ Generate Teams</button>' +
        '</div>' +
        '<div id="group-maker-results" style="min-height:180px;">' +
          '<p style="color:var(--text-muted); font-size:0.86rem; text-align:center; padding:32px;">Click "Generate Teams" to organize students into balanced groups.</p>' +
        '</div>' +
      '</div>';
  }

  function renderToolkitNoiseView() {
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:24px; text-align:center;">' +
        '<h3 style="font-size:1.2rem; font-weight:800; margin-bottom:6px;">Classroom Noise Level Monitor</h3>' +
        '<p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:20px;">Keep classroom discussion at a comfortable learning level</p>' +
        '<div style="width:100%; max-width:440px; height:36px; background:var(--bg-muted); border-radius:18px; margin:0 auto 16px auto; overflow:hidden; border:2px solid var(--border-light); position:relative;">' +
          '<div id="noise-meter-bar" style="height:100%; width:20%; background:linear-gradient(90deg, #10b981 0%, #f59e0b 60%, #ef4444 100%); transition:width 0.1s ease;"></div>' +
        '</div>' +
        '<div id="noise-meter-label" style="font-size:1.1rem; font-weight:900; color:#059669; margin-bottom:16px;">🟢 Level 1: Quiet Work</div>' +
        '<div style="display:flex; justify-content:center; align-items:center; gap:12px; margin-bottom:14px;">' +
          '<label style="font-size:0.8rem; font-weight:700;">Sensitivity:</label>' +
          '<input type="range" min="10" max="90" value="' + noiseSensitivity + '" oninput="adjustNoiseSensitivity(this.value)" style="width:160px;" />' +
        '</div>' +
        '<div style="font-size:0.75rem; color:var(--text-muted);">Microphone input active. Use the slider to calibrate room acoustics.</div>' +
      '</div>';
  }

  function updateNoiseMeterVisual(pct) {
    if (typeof document === 'undefined') return;
    var bar = document.getElementById('noise-meter-bar');
    var label = document.getElementById('noise-meter-label');
    if (!bar || !label) return;
    bar.style.width = pct + '%';
    if (pct > 75) {
      label.innerHTML = '🔴 Too Loud! 🤫 Shh! Level 1 Please!';
      label.style.color = '#dc2626';
    } else if (pct > 45) {
      label.innerHTML = '🟡 Level 2: Moderate Conversation';
      label.style.color = '#d97706';
    } else {
      label.innerHTML = '🟢 Level 1: Quiet & Focused';
      label.style.color = '#059669';
    }
  }

  function runNoiseMeterLoop() {
    if (!isNoiseMeterActive || !noiseMeterAnalyser) return;
    var dataArray = new Uint8Array(noiseMeterAnalyser.frequencyBinCount);
    noiseMeterAnalyser.getByteFrequencyData(dataArray);
    var sum = 0;
    for (var i = 0; i < dataArray.length; i++) sum += dataArray[i];
    var avg = sum / dataArray.length;
    var scaled = Math.min(100, Math.round((avg / (100 - noiseSensitivity + 10)) * 100));
    updateNoiseMeterVisual(scaled);
    noiseMeterAnimFrame = requestAnimationFrame(runNoiseMeterLoop);
  }

  function runNoiseMeterSimulation() {
    if (!isNoiseMeterActive) return;
    var simulated = Math.min(100, Math.max(10, Math.round(25 + Math.random() * (noiseSensitivity * 0.7))));
    updateNoiseMeterVisual(simulated);
    noiseMeterSimTimer = setTimeout(runNoiseMeterSimulation, 150);
  }

  function renderToolkitDiceView() {
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:24px; text-align:center;">' +
        '<div id="dice-display-box" style="display:flex; justify-content:center; gap:20px; margin-bottom:20px;">' +
          '<div style="width:70px; height:70px; background:#fff; border:2px solid #333; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:2.2rem; font-weight:900; box-shadow:var(--shadow-md); color:#1e293b;">⚅</div>' +
        '</div>' +
        '<div style="display:flex; justify-content:center; gap:12px; margin-bottom:20px;">' +
          '<button class="btn-primary-action" onclick="rollClassroomDice(1)">🎲 Roll 1 Die</button>' +
          '<button class="btn-sm-secondary" onclick="rollClassroomDice(2)">🎲 Roll 2 Dice</button>' +
        '</div>' +
        '<div style="font-size:0.8rem; color:var(--text-muted);">Recent Rolls: ' + (diceHistory.length ? diceHistory.slice(-5).reverse().join(', ') : 'None yet') + '</div>' +
      '</div>';
  }

  function renderToolkitSpinnerView() {
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:20px; text-align:center;">' +
        '<div style="position:relative; width:260px; height:260px; margin:0 auto 16px auto;">' +
          '<div style="position:absolute; top:-12px; left:50%; transform:translateX(-50%); width:0; height:0; border-left:12px solid transparent; border-right:12px solid transparent; border-top:20px solid #dc2626; z-index:10;"></div>' +
          '<canvas id="toolkit-spinner-canvas" width="260" height="260"></canvas>' +
        '</div>' +
        '<button class="btn-primary-action" onclick="spinClassroomWheel()" style="font-size:1rem; padding:10px 24px;">🎡 Spin the Wheel!</button>' +
        '<div id="spinner-result-text" style="font-size:1.1rem; font-weight:900; color:var(--color-primary); margin-top:12px; min-height:24px;"></div>' +
      '</div>';
  }

  function renderToolkitInstructionsView() {
    return '' +
      '<div style="background:var(--bg-canvas); border-radius:var(--radius-lg); border:1px solid var(--border-light); padding:24px;">' +
        '<h3 style="font-size:1.1rem; font-weight:800; margin-bottom:12px;">Smartboard Classroom Instructions</h3>' +
        '<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">' +
          '<input type="text" id="smartboard-note-title" class="filter-input" placeholder="Mission Title (e.g. Activity Station Challenge)" value="Today\'s Learning Quest" style="font-weight:800; font-size:1rem;" />' +
          '<textarea id="smartboard-note-body" class="filter-input" rows="4" style="resize:vertical; font-size:0.92rem;" placeholder="1. Work with your team\n2. Complete worksheet page 4\n3. Be ready for roleplay!">1. Work with your table partner\n2. Complete worksheet questions 1–5\n3. Practice your dialogue aloud!</textarea>' +
        '</div>' +
        '<div style="background:var(--bg-card); border:2px dashed var(--color-primary); border-radius:var(--radius-md); padding:16px; text-align:center;">' +
          '<div id="smartboard-preview-title" style="font-size:1.4rem; font-weight:900; color:var(--color-primary); margin-bottom:8px;">Today\'s Learning Quest</div>' +
          '<div id="smartboard-preview-body" style="font-size:1.05rem; line-height:1.6; color:var(--text-main); white-space:pre-line;">1. Work with your table partner\n2. Complete worksheet questions 1–5\n3. Practice your dialogue aloud!</div>' +
        '</div>' +
      '</div>';
  }

  if (root && typeof document !== 'undefined') {
    root.renderToolkitRandomView = renderToolkitRandomView;
    root.openClassroomToolkitModal = function (initialTool) {
      activeToolkitTool = initialTool || 'timer';
      root.switchToolkitTool(activeToolkitTool);
      if (typeof root.openModal === 'function') root.openModal('modal-classroom-toolkit');
    };

    root.switchToolkitTool = function (toolName) {
      if (activeToolkitTool === 'noise' && toolName !== 'noise') stopNoiseMeter();
      activeToolkitTool = toolName;
      var toolButtons = document.querySelectorAll('#modal-classroom-toolkit .classroom-nav-tab-btn');
      toolButtons.forEach(function (btn) {
        if (btn.id === 'tab-tool-' + toolName) btn.classList.add('is-active');
        else btn.classList.remove('is-active');
      });
      var container = document.getElementById('toolkit-active-tool-container');
      if (!container) return;

      switch (toolName) {
        case 'timer': container.innerHTML = renderToolkitTimerView(); break;
        case 'random': container.innerHTML = renderToolkitRandomView(); break;
        case 'groups': container.innerHTML = renderToolkitGroupsView(); break;
        case 'noise':
          container.innerHTML = renderToolkitNoiseView();
          root.initClassroomNoiseMeter();
          break;
        case 'dice': container.innerHTML = renderToolkitDiceView(); break;
        case 'spinner':
          container.innerHTML = renderToolkitSpinnerView();
          setTimeout(function () { root.initSpinnerWheel(); }, 50);
          break;
        case 'instructions': container.innerHTML = renderToolkitInstructionsView(); break;
        case 'simon':
          if (typeof root.renderToolkitSimonView === 'function') container.innerHTML = root.renderToolkitSimonView();
          break;
        case 'bamboozle':
          container.innerHTML = '' +
            '<div style="padding:20px 12px; text-align:center;">' +
              '<div style="background:linear-gradient(180deg,#a78bfa 0%,#7dd3fc 60%,#fde68a 100%); color:#26215c; border-radius:22px; padding:24px 16px; box-shadow:0 12px 28px rgba(38,33,92,.22);">' +
                '<div style="font-size:3rem;">🎲</div>' +
                '<h3 style="font-size:1.7rem; font-weight:900; margin:4px 0;">Bamboozle: Mystery Cards</h3>' +
                '<p style="font-size:0.95rem; font-weight:600; margin:0 auto 16px auto; max-width:520px; color:#3b2f99;">Team quiz for the smartboard. Pick a number, answer the question, and watch out for surprise cards!</p>' +
                '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:10px; max-width:560px; margin:0 auto;">' +
                  [['3','1','🔧 Grade 3 · Unit 1'],['3','2','🌾 Grade 3 · Unit 2'],['4','1','📖 Grade 4 · Unit 1'],['4','2','🌲 Grade 4 · Unit 2']].map(function (x) {
                    return '<button type="button" class="btn-primary-action" onclick="window.open(\'bamboozle/index.html?grade=' + x[0] + '&unit=' + x[1] + '\',\'_blank\')" style="font-size:1.05rem; font-weight:900; padding:14px 10px; border-radius:18px; background:#22c55e;">' + x[2] + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>';
          break;
        case 'ideas':
          container.innerHTML = '' +
            '<div style="display:flex; justify-content:center; align-items:center; padding:30px 16px;">' +
              '<div class="toolkit-card" style="max-width:540px; width:100%; background: linear-gradient(135deg, #0d1527 0%, #1e1b4b 50%, #f59e0b 100%); border: 2px solid #f59e0b; border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; box-shadow: 0 12px 30px rgba(0,0,0,0.5);" onclick="window.open(\'good-ideas-lab/index.html\', \'_blank\')">' +
                '<div style="display: flex; align-items: center; justify-content: space-between;"><span style="font-size: 2.4rem;">💡</span><span style="background: rgba(245, 158, 11, 0.2); color: #fde68a; font-size: 0.78rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 999px;">DESIGN THINKING LAB</span></div>' +
                '<div style="margin: 1rem 0;"><h3 style="color: #fff; font-size: 1.3rem; font-weight: 800; margin: 0 0 0.35rem 0;">The Inventor’s Odyssey: My Good Ideas Lab</h3><p style="color: #cbd5e1; font-size: 0.88rem; line-height: 1.4; margin: 0;">Rolling pencil hexagon physics, Biomimicry matcher, Leonardo da Vinci parachute canopy drop tester &amp; Karl Benz motorcar iteration.</p></div>' +
                '<button style="background: #f59e0b; color: #000; border: none; border-radius: 8px; font-weight: 800; padding: 0.7rem 1.2rem; cursor: pointer; width: 100%; font-size: 0.95rem;">💡 Launch Good Ideas Lab</button>' +
              '</div>' +
            '</div>';
          break;
        case 'brain':
          container.innerHTML = '' +
            '<div style="display:flex; justify-content:center; align-items:center; padding:30px 16px;">' +
              '<div class="toolkit-card" style="max-width:540px; width:100%; background: linear-gradient(135deg, #0b0f19 0%, #1e1b4b 50%, #8b5cf6 100%); border: 2px solid #8b5cf6; border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; box-shadow: 0 12px 30px rgba(0,0,0,0.5);" onclick="window.open(\'brain-hackers/index.html\', \'_blank\')">' +
                '<div style="display: flex; align-items: center; justify-content: space-between;"><span style="font-size: 2.4rem;">🧠</span><span style="background: rgba(139, 92, 246, 0.2); color: #c4b5fd; font-size: 0.78rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 999px;">CYBER-BIOLOGY LAB</span></div>' +
                '<div style="margin: 1rem 0;"><h3 style="color: #fff; font-size: 1.3rem; font-weight: 800; margin: 0 0 0.35rem 0;">The Brain Hackers: Mission Unlock</h3><p style="color: #cbd5e1; font-size: 0.88rem; line-height: 1.4; margin: 0;">7-Mission neural simulation: 4 cerebrum lobes, activity scanner laser, neuron spark anatomy, synaptic routing, and imagination engine.</p></div>' +
                '<button style="background: #8b5cf6; color: #fff; border: none; border-radius: 8px; font-weight: 800; padding: 0.7rem 1.2rem; cursor: pointer; width: 100%; font-size: 0.95rem;">🧠 Launch Brain Hackers</button>' +
              '</div>' +
            '</div>';
          break;
        case 'sounds': container.innerHTML = renderToolkitSoundsView(); break;
        case 'voice':
          container.innerHTML = '' +
            '<div style="display:flex; justify-content:center; align-items:center; padding:30px 16px;">' +
              '<div class="toolkit-card" style="max-width:560px; width:100%; background: linear-gradient(135deg, #0b0f19 0%, #1e1b4b 50%, #a855f7 100%); border: 2px solid #a855f7; border-radius: 16px; padding: 1.5rem; box-shadow: 0 12px 30px rgba(0,0,0,0.5);">' +
                '<div style="display: flex; align-items: center; justify-content: space-between;"><span style="font-size: 2.4rem;">🎙️</span><span style="background: rgba(168, 85, 247, 0.25); color: #e9d5ff; font-size: 0.78rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 999px;">YOUR MICROPHONE</span></div>' +
                '<div style="margin: 1rem 0;"><h3 style="color: #fff; font-size: 1.3rem; font-weight: 800; margin: 0 0 0.35rem 0;">Voice Changer</h3><p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.45; margin: 0;">Talk into your microphone and sound like a chipmunk, robot, dragon, giant, fairy or ghost. Instant, and it works offline. Hold the button (or Space) to talk.</p></div>' +
                '<button type="button" onclick="closeModal(\'modal-classroom-toolkit\'); VoiceFX.open()" style="width:100%; background:#a855f7; color:#fff; border:none; border-bottom:5px solid #6b21a8; border-radius:12px; font-weight:800; padding:0.8rem 1rem; cursor:pointer; font-size:0.95rem;">🎙️ Open the Voice Changer</button>' +
              '</div>' +
            '</div>';
          break;
        default: container.innerHTML = renderToolkitTimerView(); break;
      }
    };

    root.adjustToolkitTimer = function (secs) {
      toolkitTimerRemaining += secs;
      toolkitTimerTotal = Math.max(toolkitTimerTotal, toolkitTimerRemaining);
      updateToolkitTimerDisplay();
    };

    root.startToolkitTimer = function () {
      if (isToolkitTimerRunning) return;
      isToolkitTimerRunning = true;
      var container = document.getElementById('toolkit-active-tool-container');
      if (container && activeToolkitTool === 'timer') container.innerHTML = renderToolkitTimerView();
      clearInterval(toolkitTimerInterval);
      toolkitTimerInterval = setInterval(function () {
        if (toolkitTimerRemaining > 0) {
          toolkitTimerRemaining--;
          updateToolkitTimerDisplay();
        } else {
          clearInterval(toolkitTimerInterval);
          toolkitTimerInterval = null;
          isToolkitTimerRunning = false;
          playClassroomChime();
          notify('⏰ Time is up!');
          if (container && activeToolkitTool === 'timer') container.innerHTML = renderToolkitTimerView();
        }
      }, 1000);
    };

    root.pauseToolkitTimer = function () {
      isToolkitTimerRunning = false;
      clearInterval(toolkitTimerInterval);
      toolkitTimerInterval = null;
      var container = document.getElementById('toolkit-active-tool-container');
      if (container && activeToolkitTool === 'timer') container.innerHTML = renderToolkitTimerView();
    };

    root.resetToolkitTimer = function () {
      isToolkitTimerRunning = false;
      clearInterval(toolkitTimerInterval);
      toolkitTimerInterval = null;
      toolkitTimerRemaining = 120;
      toolkitTimerTotal = 120;
      var container = document.getElementById('toolkit-active-tool-container');
      if (container && activeToolkitTool === 'timer') container.innerHTML = renderToolkitTimerView();
    };

    root.runRandomStudentPicker = function () {
      var st = getStore();
      var cls = getActiveClass();
      var students = (st && cls && st.getStudentsByClass) ? st.getStudentsByClass(cls.id) : [];
      if (!students.length) return;
      var spotlight = document.getElementById('random-picker-spotlight');
      if (!spotlight) return;
      var shuffles = 0;
      var maxShuffles = 18;
      if (toolkitRandomInterval) clearInterval(toolkitRandomInterval);
      toolkitRandomInterval = setInterval(function () {
        var rand = students[Math.floor(Math.random() * students.length)];
        var avHtml = root.renderStudentMonsterAvatar ? root.renderStudentMonsterAvatar(rand.id, { size: 72, animated: false }) : '';
        spotlight.innerHTML =
          '<div style="width:72px; height:72px; margin:0 auto; animation:bounce 0.15s ease;">' + avHtml + '</div>' +
          '<h2 style="font-size:1.6rem; font-weight:900; color:var(--text-main); margin-top:6px;">' + esc(String(rand.firstName || '').toUpperCase()) + '</h2>' +
          '<p style="font-size:0.84rem; color:var(--text-muted);">' + esc(rand.grade) + '</p>';
        shuffles++;
        if (shuffles >= maxShuffles) {
          clearInterval(toolkitRandomInterval);
          toolkitRandomInterval = null;
          var finalWinner = students[Math.floor(Math.random() * students.length)];
          var mState = st.calculateMonsterState ? st.calculateMonsterState(finalWinner.id) : { currentLevel: 1, stageName: '' };
          var winAv = root.renderStudentMonsterAvatar ? root.renderStudentMonsterAvatar(finalWinner.id, { size: 110, animated: true }) : '';
          spotlight.innerHTML =
            '<div style="width:110px; height:110px; margin:0 auto 10px auto; animation:pulse 0.4s ease;">' + winAv + '</div>' +
            '<h1 style="font-size:2rem; font-weight:900; color:var(--color-primary); margin-top:8px;">' + esc(String(finalWinner.firstName || '').toUpperCase() + ' ' + String(finalWinner.lastName || '').toUpperCase()) + '</h1>' +
            '<div style="font-size:1rem; font-weight:800; color:var(--color-primary); margin-top:4px;">Level ' + mState.currentLevel + ' · ' + esc(mState.stageName) + '</div>' +
            '<div style="font-size:0.82rem; color:var(--text-muted); margin-top:2px;">⭐ ' + (st.getStudentTotalXP ? st.getStudentTotalXP(finalWinner.id) : 0) + ' XP</div>' +
            '<div style="margin-top:14px; display:flex; gap:8px; justify-content:center;">' +
              '<button class="btn-primary-action" onclick="handleQuickAwardXP(\'' + esc(finalWinner.id) + '\', 10); runRandomStudentPicker();">⭐ Award +10 XP & Next</button>' +
              '<button class="btn-sm-secondary" onclick="openStudentDetail(\'' + esc(finalWinner.id) + '\')">View Profile</button>' +
            '</div>';
          playClassroomChime();
        }
      }, 90);
    };

    root.runToolkitGroupMaker = function () {
      var st = getStore();
      var cls = getActiveClass();
      var students = (st && cls && st.getStudentsByClass) ? st.getStudentsByClass(cls.id) : [];
      if (!students.length) return;
      var modeEl = document.getElementById('group-maker-mode');
      var valEl = document.getElementById('group-maker-val');
      var mode = (modeEl && modeEl.value) || 'size';
      var num = parseInt(valEl && valEl.value, 10) || 3;
      var groups = buildBalancedGroups(students, mode, num);
      generatedGroupsCache = groups;
      var res = document.getElementById('group-maker-results');
      if (!res) return;
      res.innerHTML = '' +
        '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:12px; margin-bottom:16px;">' +
          groups.map(function (g) {
            return '' +
              '<div style="background:var(--bg-card); border:1px solid var(--border-light); border-radius:var(--radius-md); padding:12px; border-top:4px solid ' + g.color + ';">' +
                '<div style="font-weight:800; font-size:0.92rem; color:var(--text-main); margin-bottom:8px;">' + g.name + ' (' + g.students.length + ')</div>' +
                '<div style="display:flex; flex-direction:column; gap:4px;">' +
                  g.students.map(function (m) {
                    var av = root.renderMonsterAvatar ? root.renderMonsterAvatar(m.id, { size: 20, animated: false }) : '';
                    return '<div style="font-size:0.8rem; display:flex; align-items:center; gap:6px;"><span style="width:20px; height:20px; display:inline-flex; align-items:center; justify-content:center;">' + av + '</span> <span>' + esc(m.firstName + ' ' + m.lastName) + '</span></div>';
                  }).join('') +
                '</div>' +
              '</div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex; justify-content:flex-end;">' +
          '<button class="btn-primary-action" onclick="applyGeneratedGroupsToClass()">💾 Save as Class Groups</button>' +
        '</div>';
    };

    root.applyGeneratedGroupsToClass = function () {
      var st = getStore();
      var cls = getActiveClass();
      if (!st || !generatedGroupsCache.length || !cls) return;
      var existing = st.getGroups ? st.getGroups(cls.id) : [];
      existing.forEach(function (g) { if (st.deleteGroup) st.deleteGroup(g.id); });
      generatedGroupsCache.forEach(function (g) {
        if (st.addGroup) st.addGroup({ classId: cls.id, name: g.name, color: g.color, studentIds: g.students.map(function (s) { return s.id; }) });
      });
      notify('Saved ' + generatedGroupsCache.length + ' groups to ' + cls.name + '!');
      if (typeof root.closeModal === 'function') root.closeModal('modal-classroom-toolkit');
      if (typeof root.__setClassroomActiveSubTab === 'function') root.__setClassroomActiveSubTab('groups');
      if (typeof root.renderCurrentView === 'function') root.renderCurrentView();
    };

    root.adjustNoiseSensitivity = function (val) {
      noiseSensitivity = parseInt(val, 10) || 50;
    };

    root.initClassroomNoiseMeter = function () {
      stopNoiseMeter();
      isNoiseMeterActive = true;
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          if (!isNoiseMeterActive) {
            try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
            return;
          }
          noiseMeterStream = stream;
          var Ctx = root.AudioContext || root.webkitAudioContext;
          noiseMeterAudioContext = new Ctx();
          var source = noiseMeterAudioContext.createMediaStreamSource(stream);
          noiseMeterAnalyser = noiseMeterAudioContext.createAnalyser();
          noiseMeterAnalyser.fftSize = 256;
          source.connect(noiseMeterAnalyser);
          runNoiseMeterLoop();
        }).catch(function () {
          runNoiseMeterSimulation();
        });
      } else {
        runNoiseMeterSimulation();
      }
    };

    root.rollClassroomDice = function (count) {
      var n = count || 1;
      var box = document.getElementById('dice-display-box');
      if (!box) return;
      var diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      var rolls = [];
      var sum = 0;
      for (var i = 0; i < n; i++) {
        var val = Math.floor(Math.random() * 6) + 1;
        rolls.push(val);
        sum += val;
      }
      diceHistory.push(sum);
      box.innerHTML = rolls.map(function (v) {
        return '<div style="width:70px; height:70px; background:#fff; border:2px solid #333; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:2.4rem; font-weight:900; box-shadow:var(--shadow-md); color:#1e293b; animation:spin 0.2s ease;">' +
          diceFaces[v - 1] +
        '</div>';
      }).join('');
      playClassroomChime();
    };

    root.initSpinnerWheel = function () {
      var canvas = document.getElementById('toolkit-spinner-canvas');
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      var cx = canvas.width / 2;
      var cy = canvas.height / 2;
      var radius = 120;
      var sliceAngle = (2 * Math.PI) / SPINNER_SLICES.length;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < SPINNER_SLICES.length; i++) {
        var angle = spinnerCanvasAngle + i * sliceAngle;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, angle, angle + sliceAngle);
        ctx.fillStyle = SLICE_COLORS[i % SLICE_COLORS.length];
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(SPINNER_SLICES[i], radius - 14, 4);
        ctx.restore();
      }
    };

    root.spinClassroomWheel = function () {
      if (isWheelSpinning) return;
      isWheelSpinning = true;
      var resEl = document.getElementById('spinner-result-text');
      if (resEl) resEl.innerText = 'Spinning...';
      var speed = 0.35 + Math.random() * 0.2;
      var deceleration = 0.985;
      function anim() {
        speed *= deceleration;
        spinnerCanvasAngle += speed;
        root.initSpinnerWheel();
        if (speed > 0.002) {
          requestAnimationFrame(anim);
        } else {
          isWheelSpinning = false;
          playClassroomChime();
          var winner = pickSpinnerWinner(spinnerCanvasAngle, SPINNER_SLICES);
          if (resEl) resEl.innerText = '🎉 Selected: ' + winner + '!';
        }
      }
      anim();
    };
  }

  return {
    TEAM_NAMES: TEAM_NAMES,
    SPINNER_SLICES: SPINNER_SLICES,
    formatTimer: formatTimer,
    buildBalancedGroups: buildBalancedGroups,
    pickSpinnerWinner: pickSpinnerWinner,
    stopNoiseMeter: stopNoiseMeter,
    stopAll: stopAll
  };
});
