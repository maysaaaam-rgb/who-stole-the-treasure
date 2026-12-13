/* ==========================================================================
   Voice Actor Showdown — Interactive Smartboard Dubbing & Speaking Engine
   YouTube IFrame API (start/end) + Local MP4 Fallback + MediaRecorder +
   Web Speech API + Live Mic Meter + Solo/Duet Character Spotlight + Podium
   ========================================================================== */

(function () {
  'use strict';

  const CLIPS = window.VAS_CLIPS || [];
  const CAST = window.VAS_CHARACTERS || [];
  if (!CLIPS.length || !CAST.length) return;

  let roundIdx = 0;
  let subSceneIdx = 0;
  let activeActorIdx = 0;
  let isDuetMode = false;
  let slowMode = false;
  let showTrHint = false;
  let usingLocalVideo = false;

  let actorState = 'ready'; // 'ready' | 'speaking' | 'cheering'
  let currentRoundScore = 0;
  let lastRecordingUrl = null;
  let playbackAudio = null;

  /* Media / Timers for clean teardown between turns */
  let ytPlayer = null;
  let ytReady = false;
  let ytPollTimer = null;
  let countdownTimer = null;
  let karaokeTimer = null;
  let recordStopTimer = null;

  let mediaStream = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let speechRec = null;
  let finalTranscript = '';
  let peakVolume = 0;

  let micTestActive = false;
  let micCtx = null;
  let micAnalyser = null;
  let micRaf = null;
  let isRecording = false;

  /* ---------------- POLYPHONIC WEB AUDIO (NEVER OVERLAPS VIDEO/MIC) ---------------- */
  let sfxCtx = null;
  function getSfxCtx() {
    if (!sfxCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      sfxCtx = new AC();
    }
    if (sfxCtx && sfxCtx.state === 'suspended') sfxCtx.resume();
    return sfxCtx;
  }

  function playTone(freq, delay, dur, gainVal, type) {
    if (isRecording) return;
    const ctx = getSfxCtx();
    if (!ctx) return;
    const t = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.13, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playCountdownTick(high) {
    playTone(high ? 880 : 523.25, 0, high ? 0.24 : 0.14, 0.13, 'triangle');
  }

  function playWinChord() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => playTone(f, i * 0.065, 0.34, 0.14, 'triangle'));
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => playTone(f, i * 0.08, 0.48, 0.16, 'triangle'));
  }

  /* ---------------- 60FPS CONFETTI CANVAS ---------------- */
  const confCanvas = document.getElementById('confettiCanvas');
  const confCtx = confCanvas.getContext('2d');
  let particles = [];
  function fireConfetti(count) {
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
    const cols = ['#ff5fa2', '#4f9dff', '#ffb320', '#2fc58a', '#f4b860'];
    const n = count || 70;
    for (let i = 0; i < n; i++) {
      particles.push({
        x: confCanvas.width * (0.2 + Math.random() * 0.6),
        y: confCanvas.height * 0.35,
        vx: (Math.random() - 0.5) * 13,
        vy: -5 - Math.random() * 9,
        size: 6 + Math.random() * 6,
        col: cols[i % cols.length],
        life: 65 + Math.random() * 30
      });
    }
    if (particles.length <= n) requestAnimationFrame(stepConfetti);
  }

  function stepConfetti() {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.life -= 1;
      confCtx.fillStyle = p.col;
      confCtx.fillRect(p.x, p.y, p.size, p.size * 0.65);
    });
    if (particles.length > 0) requestAnimationFrame(stepConfetti);
  }

  /* ---------------- HELPERS ---------------- */
  function getActiveClip() {
    const base = CLIPS[roundIdx] || CLIPS[0];
    if (base.scenes && base.scenes.length) {
      const sc = base.scenes[subSceneIdx] || base.scenes[0];
      return Object.assign({}, base, sc, { baseTitle: base.title, roles: base.roles });
    }
    return base;
  }

  function cleanWords(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  function cleanupTurnTimers() {
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    if (karaokeTimer) { clearInterval(karaokeTimer); karaokeTimer = null; }
    if (recordStopTimer) { clearTimeout(recordStopTimer); recordStopTimer = null; }
    if (playbackAudio) { playbackAudio.pause(); playbackAudio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.getElementById('countdownOverlay').classList.remove('show');
  }

  /* ---------------- YOUTUBE IFRAME API + LOCAL MP4 FALLBACK ---------------- */
  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) { initYouTubePlayer(); return; }
    window.onYouTubeIframeAPIReady = initYouTubePlayer;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  function initYouTubePlayer() {
    const clip = getActiveClip();
    ytPlayer = new window.YT.Player('ytPlayerWrap', {
      videoId: clip.ytId,
      playerVars: {
        autoplay: 0,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        start: clip.start || 0,
        end: clip.end || undefined
      },
      events: {
        onReady: () => {
          ytReady = true;
          startYtEndWatcher();
        }
      }
    });
  }

  function startYtEndWatcher() {
    if (ytPollTimer) clearInterval(ytPollTimer);
    ytPollTimer = setInterval(() => {
      if (usingLocalVideo || !ytReady || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      const clip = getActiveClip();
      if (clip.end && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1) {
        if (ytPlayer.getCurrentTime() >= clip.end) {
          ytPlayer.pauseVideo();
        }
      }
    }, 250);
  }

  function loadClipIntoPlayer(autoPlay, muted) {
    const clip = getActiveClip();
    const localEl = document.getElementById('localVideoEl');
    if (usingLocalVideo) {
      localEl.currentTime = clip.start || 0;
      localEl.playbackRate = slowMode ? 0.8 : 1.0;
      localEl.muted = !!muted;
      if (autoPlay) localEl.play().catch(() => {});
      else localEl.pause();
      return;
    }
    if (!ytReady || !ytPlayer) return;
    if (muted) ytPlayer.mute(); else ytPlayer.unMute();
    if (typeof ytPlayer.setPlaybackRate === 'function') {
      ytPlayer.setPlaybackRate(slowMode ? 0.8 : 1.0);
    }
    if (autoPlay && typeof ytPlayer.loadVideoById === 'function') {
      ytPlayer.loadVideoById({ videoId: clip.ytId, startSeconds: clip.start || 0, endSeconds: clip.end || undefined });
    } else if (typeof ytPlayer.cueVideoById === 'function') {
      ytPlayer.cueVideoById({ videoId: clip.ytId, startSeconds: clip.start || 0, endSeconds: clip.end || undefined });
    }
  }

  function pauseVideo() {
    const localEl = document.getElementById('localVideoEl');
    if (usingLocalVideo) { localEl.pause(); return; }
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo();
  }

  /* ---------------- MICROPHONE TEST & LIVE VOLUME ANALYSER ---------------- */
  async function ensureMicStream() {
    if (mediaStream) return mediaStream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AC = window.AudioContext || window.webkitAudioContext;
    micCtx = new AC();
    const src = micCtx.createMediaStreamSource(mediaStream);
    micAnalyser = micCtx.createAnalyser();
    micAnalyser.fftSize = 256;
    src.connect(micAnalyser);
    return mediaStream;
  }

  function startMeterLoop() {
    if (micRaf) cancelAnimationFrame(micRaf);
    const fill = document.getElementById('micMeterFill');
    const data = new Uint8Array(micAnalyser ? micAnalyser.frequencyBinCount : 128);
    function tick() {
      if (!micAnalyser || (!micTestActive && !isRecording)) {
        fill.style.width = '0%';
        return;
      }
      micAnalyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const pct = Math.min(100, Math.round(rms * 380));
      if (isRecording && pct > peakVolume) peakVolume = pct;
      fill.style.width = pct + '%';
      micRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  function stopMicStream() {
    micTestActive = false;
    if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
    if (mediaStream) {
      mediaStream.getTracks().forEach(t => t.stop());
      mediaStream = null;
    }
    if (micCtx) { micCtx.close().catch(() => {}); micCtx = null; micAnalyser = null; }
    document.getElementById('micMeterFill').style.width = '0%';
    document.getElementById('micTestLabel').textContent = 'Mic Test';
  }

  /* ---------------- RENDER UI ---------------- */
  function renderRoundPills() {
    const el = document.getElementById('roundPills');
    el.innerHTML = CLIPS.map((c, i) => `
      <button type="button" class="${i === roundIdx ? 'active' : ''}" data-r="${i}">R${c.round}: ${c.short || c.title.split(' ')[0]}</button>
    `).join('');
    el.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => selectRound(parseInt(btn.getAttribute('data-r'), 10)));
    });
  }

  function renderSubtitles(matchedSet, activeWordIdx) {
    const clip = getActiveClip();
    const words = clip.en.split(/\s+/);
    document.getElementById('subEn').innerHTML = words.map((w, i) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9']/g, '');
      const cls = ['sub-word'];
      if (i === activeWordIdx) cls.push('active-w');
      if (matchedSet && matchedSet.has(clean)) cls.push('matched-w');
      return `<span class="${cls.join(' ')}">${w}</span>`;
    }).join(' ');
    const trEl = document.getElementById('subTr');
    trEl.textContent = clip.tr;
    trEl.classList.toggle('show', showTrHint);
    document.getElementById('actingTip').textContent = `Acting Tip: ${clip.tip}`;
  }

  function renderSpotlight() {
    const clip = getActiveClip();
    const stage = document.getElementById('spotlightStage');
    const a1 = CAST[activeActorIdx % CAST.length];
    const a2 = CAST[(activeActorIdx + 1) % CAST.length];
    const roles = clip.roles || ['Lead Voice', 'Co-Star'];
    const stateLabel = actorState === 'speaking' ? 'Speaking Live!' : (actorState === 'cheering' ? 'Cheering!' : 'Ready on Stage');

    document.getElementById('turnModeBadge').textContent = isDuetMode ? '2-Student Duet Mode' : 'Solo Spotlight';

    const card = (actor, roleName) => `
      <div class="actor-card state-${actorState}">
        <span class="role-pill" style="background:${actor.color};">${roleName}</span>
        <img src="${actor.img}" alt="${actor.name}" />
        <div class="actor-name">${actor.name} · ${actor.score} pts</div>
        <span class="actor-state-tag">${stateLabel}</span>
      </div>`;

    stage.innerHTML = isDuetMode
      ? card(a1, roles[0]) + card(a2, roles[1])
      : card(a1, 'Solo Voice Actor');
  }

  function renderCastFooter() {
    const strip = document.getElementById('castStrip');
    strip.innerHTML = CAST.map((c, idx) => {
      const isTurn = idx === activeActorIdx || (isDuetMode && idx === (activeActorIdx + 1) % CAST.length);
      return `
        <div class="cast-chip ${isTurn ? 'active-turn' : ''}" style="border-color:${c.color};" data-cidx="${idx}">
          <div style="display:flex;align-items:center;gap:7px;">
            <img src="${c.img}" alt="${c.name}" />
            <div class="cast-chip-name">${c.name}</div>
          </div>
          <div class="cast-chip-pts">${c.score} pts</div>
        </div>`;
    }).join('');
    strip.querySelectorAll('[data-cidx]').forEach(chip => {
      chip.addEventListener('click', () => {
        activeActorIdx = parseInt(chip.getAttribute('data-cidx'), 10);
        actorState = 'ready';
        renderSpotlight();
        renderCastFooter();
      });
    });
  }

  function renderRoundView() {
    cleanupTurnTimers();
    const clip = getActiveClip();
    const base = CLIPS[roundIdx];

    document.getElementById('roundBadge').textContent = `${clip.badge} · Up to ${clip.maxPts} pts`;
    document.getElementById('roundTitle').textContent = clip.baseTitle || clip.title;

    const subBar = document.getElementById('subsceneBar');
    if (base.scenes && base.scenes.length) {
      subBar.innerHTML = base.scenes.map((sc, i) => `
        <button type="button" class="${i === subSceneIdx ? 'active' : ''}" data-sc="${i}">${sc.code}</button>
      `).join('');
      subBar.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          subSceneIdx = parseInt(btn.getAttribute('data-sc'), 10);
          isDuetMode = getActiveClip().mode === 'duet';
          renderRoundView();
          loadClipIntoPlayer(false, false);
        });
      });
    } else {
      subBar.innerHTML = '';
    }

    currentRoundScore = 0;
    document.getElementById('roundScoreText').textContent = `0 / ${clip.maxPts} pts`;
    document.getElementById('heardText').textContent = 'Watch the clip, then tap “GO!” for the 3-2-1 recording countdown!';
    document.getElementById('btnPlayBack').disabled = !lastRecordingUrl;
    document.getElementById('btnDubVideo').disabled = !lastRecordingUrl;

    renderRoundPills();
    renderSubtitles(null, -1);
    renderSpotlight();
    renderCastFooter();
  }

  function selectRound(idx) {
    if (isRecording) stopRecordingNow();
    roundIdx = Math.max(0, Math.min(CLIPS.length - 1, idx));
    subSceneIdx = 0;
    isDuetMode = getActiveClip().mode === 'duet';
    actorState = 'ready';
    lastRecordingUrl = null;
    renderRoundView();
    loadClipIntoPlayer(false, false);
  }

  /* ---------------- 3-2-1 COUNTDOWN + RECORDING + SCORING ---------------- */
  function startGoSequence() {
    if (isRecording) {
      stopRecordingNow();
      return;
    }
    cleanupTurnTimers();
    pauseVideo();

    const overlay = document.getElementById('countdownOverlay');
    const numEl = document.getElementById('countdownNum');
    let count = 3;
    overlay.classList.add('show');
    numEl.textContent = String(count);
    playCountdownTick(false);

    countdownTimer = setInterval(() => {
      count--;
      if (count > 0) {
        numEl.textContent = String(count);
        playCountdownTick(false);
      } else {
        clearInterval(countdownTimer);
        countdownTimer = null;
        numEl.textContent = 'ACT!';
        playCountdownTick(true);
        setTimeout(() => {
          overlay.classList.remove('show');
          beginRecording();
        }, 320);
      }
    }, 820);
  }

  async function beginRecording() {
    const clip = getActiveClip();
    isRecording = true;
    actorState = 'speaking';
    peakVolume = 0;
    finalTranscript = '';
    recordedChunks = [];
    renderSpotlight();

    const goBtn = document.getElementById('btnGoRecord');
    goBtn.classList.remove('green');
    goBtn.classList.add('pink');
    document.getElementById('goBtnText').textContent = 'STOP Recording & Score!';
    document.getElementById('heardText').textContent = 'Microphone LIVE — speak your line with big acting energy!';

    /* Karaoke word-highlight progression */
    const words = clip.en.split(/\s+/);
    let wIdx = 0;
    renderSubtitles(null, 0);
    karaokeTimer = setInterval(() => {
      wIdx = (wIdx + 1) % words.length;
      renderSubtitles(null, wIdx);
    }, 520);

    try {
      const stream = await ensureMicStream();
      if (stream) {
        startMeterLoop();
        if (window.MediaRecorder) {
          mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.ondataavailable = e => { if (e.data && e.data.size > 0) recordedChunks.push(e.data); };
          mediaRecorder.onstop = () => {
            if (recordedChunks.length) {
              if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
              const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
              lastRecordingUrl = URL.createObjectURL(blob);
              document.getElementById('btnPlayBack').disabled = false;
              document.getElementById('btnDubVideo').disabled = false;
            }
          };
          mediaRecorder.start();
        }
      }
    } catch (_) {
      document.getElementById('heardText').textContent = 'Mic permission blocked — teacher can still score with Bonus / +10 buttons!';
    }

    /* Web Speech API word-matching */
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        speechRec = new SR();
        speechRec.lang = 'en-US';
        speechRec.continuous = true;
        speechRec.interimResults = true;
        speechRec.onresult = ev => {
          let combined = '';
          for (let i = 0; i < ev.results.length; i++) combined += ' ' + ev.results[i][0].transcript;
          finalTranscript = combined.trim();
          const spokenSet = new Set(cleanWords(finalTranscript));
          renderSubtitles(spokenSet, -1);
          document.getElementById('heardText').textContent = `Heard: “${finalTranscript}”`;
        };
        speechRec.start();
      } catch (_) {}
    }

    /* Auto-stop safety cap at 10 seconds */
    recordStopTimer = setTimeout(() => { if (isRecording) stopRecordingNow(); }, 10000);
  }

  function stopRecordingNow() {
    isRecording = false;
    if (karaokeTimer) { clearInterval(karaokeTimer); karaokeTimer = null; }
    if (recordStopTimer) { clearTimeout(recordStopTimer); recordStopTimer = null; }

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (_) {}
    }
    if (speechRec) {
      try { speechRec.stop(); } catch (_) {}
      speechRec = null;
    }

    const goBtn = document.getElementById('btnGoRecord');
    goBtn.classList.remove('pink');
    goBtn.classList.add('green');
    document.getElementById('goBtnText').textContent = 'GO! 3-2-1 Record Voice';

    /* Friendly non-punitive score calculation (min 40% floor for trying!) */
    const clip = getActiveClip();
    const targetWords = cleanWords(clip.en);
    const spokenSet = new Set(cleanWords(finalTranscript));
    let matched = 0;
    targetWords.forEach(w => { if (spokenSet.has(w)) matched++; });
    const matchRatio = targetWords.length ? (matched / targetWords.length) : 0;
    const energyBonus = Math.min(20, Math.round(peakVolume * 0.25));
    const rawPct = Math.max(40, Math.min(100, Math.round(40 + matchRatio * 45 + energyBonus)));
    const pts = Math.round((rawPct / 100) * clip.maxPts);

    applyPointsDelta(pts - currentRoundScore, finalTranscript
      ? `Heard: “${finalTranscript}” — Awesome try! (${rawPct}% energy & match)`
      : `Great acting energy! Minimum floor awarded — tap Teacher Bonus for extra laughs!`);

    actorState = 'cheering';
    renderSubtitles(spokenSet, -1);
    renderSpotlight();
    playWinChord();
    fireConfetti(48);
  }

  function applyPointsDelta(delta, statusMsg) {
    const clip = getActiveClip();
    const nextScore = Math.max(0, currentRoundScore + delta);
    const diff = nextScore - currentRoundScore;
    currentRoundScore = nextScore;

    CAST[activeActorIdx % CAST.length].score = Math.max(0, CAST[activeActorIdx % CAST.length].score + diff);
    if (isDuetMode) {
      CAST[(activeActorIdx + 1) % CAST.length].score = Math.max(0, CAST[(activeActorIdx + 1) % CAST.length].score + diff);
    }
    document.getElementById('roundScoreText').textContent = `${currentRoundScore} / ${clip.maxPts} pts`;
    if (statusMsg) document.getElementById('heardText').textContent = statusMsg;
    renderSpotlight();
    renderCastFooter();
  }

  /* ---------------- PODIUM MODAL ---------------- */
  function openPodium() {
    const sorted = CAST.slice().sort((a, b) => b.score - a.score);
    const order = [
      { rank: '2nd Place', actor: sorted[1], cls: '' },
      { rank: '1st Place · Champion!', actor: sorted[0], cls: 'first' },
      { rank: '3rd Place', actor: sorted[2], cls: '' }
    ];
    document.getElementById('podiumColumns').innerHTML = order.map(o => `
      <div class="pod-col ${o.cls}">
        <span class="role-pill" style="background:${o.actor.color};">${o.rank}</span>
        <img src="${o.actor.img}" alt="${o.actor.name}" />
        <div style="font-size:1.15rem;font-weight:900;">${o.actor.name}</div>
        <div style="font-size:1.35rem;font-weight:900;color:var(--teal-deep);font-variant-numeric:tabular-nums;">${o.actor.score} pts</div>
      </div>`).join('');
    document.getElementById('podiumModal').classList.add('open');
    playFanfare();
    fireConfetti(110);
  }

  /* ---------------- WIRE ALL BUTTONS ---------------- */
  document.getElementById('btnReplay').addEventListener('click', () => loadClipIntoPlayer(true, false));

  document.getElementById('btnSlow').addEventListener('click', function () {
    slowMode = !slowMode;
    this.classList.toggle('active-on', slowMode);
    if (usingLocalVideo) document.getElementById('localVideoEl').playbackRate = slowMode ? 0.8 : 1.0;
    else if (ytReady && ytPlayer && typeof ytPlayer.setPlaybackRate === 'function') ytPlayer.setPlaybackRate(slowMode ? 0.8 : 1.0);
  });

  document.getElementById('btnTrHint').addEventListener('click', function () {
    showTrHint = !showTrHint;
    this.classList.toggle('active-on', showTrHint);
    renderSubtitles(null, -1);
  });

  document.getElementById('btnHearModel').addEventListener('click', () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(getActiveClip().en);
    u.lang = 'en-US';
    u.rate = slowMode ? 0.78 : 0.88;
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
  });

  document.getElementById('btnLocalVideo').addEventListener('click', () => {
    document.getElementById('localVideoInput').click();
  });

  document.getElementById('localVideoInput').addEventListener('change', function () {
    const file = this.files && this.files[0];
    if (!file) return;
    usingLocalVideo = true;
    const ytWrap = document.getElementById('ytPlayerWrap');
    const localEl = document.getElementById('localVideoEl');
    ytWrap.style.display = 'none';
    localEl.style.display = 'block';
    localEl.src = URL.createObjectURL(file);
    localEl.play().catch(() => {});
  });

  document.getElementById('btnMicTest').addEventListener('click', async () => {
    if (micTestActive) {
      stopMicStream();
      return;
    }
    try {
      await ensureMicStream();
      micTestActive = true;
      document.getElementById('micTestLabel').textContent = 'Mic ON';
      startMeterLoop();
    } catch (_) {
      document.getElementById('micTestLabel').textContent = 'No Mic';
    }
  });

  document.getElementById('btnToggleDuet').addEventListener('click', () => {
    isDuetMode = !isDuetMode;
    renderSpotlight();
    renderCastFooter();
  });

  document.getElementById('btnGoRecord').addEventListener('click', startGoSequence);

  document.getElementById('btnPlayBack').addEventListener('click', () => {
    if (!lastRecordingUrl) return;
    pauseVideo();
    if (playbackAudio) playbackAudio.pause();
    playbackAudio = new Audio(lastRecordingUrl);
    playbackAudio.play().catch(() => {});
  });

  document.getElementById('btnDubVideo').addEventListener('click', () => {
    if (!lastRecordingUrl) return;
    loadClipIntoPlayer(true, true); // Replay MUTED video synced with kid's voice!
    if (playbackAudio) playbackAudio.pause();
    playbackAudio = new Audio(lastRecordingUrl);
    playbackAudio.play().catch(() => {});
  });

  document.getElementById('btnManualPlus').addEventListener('click', () => {
    applyPointsDelta(10, 'Teacher manual override (+10 pts)!');
    playWinChord();
  });

  document.getElementById('btnManualMinus').addEventListener('click', () => {
    applyPointsDelta(-10, 'Teacher score adjusted (-10 pts).');
  });

  document.getElementById('btnRetry').addEventListener('click', () => {
    applyPointsDelta(-currentRoundScore, 'Fresh try! Tap “GO!” whenever ready.');
    actorState = 'ready';
    renderSpotlight();
    renderSubtitles(null, -1);
  });

  document.querySelectorAll('[data-bonus]').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-bonus');
      applyPointsDelta(10, `Teacher Bonus: +10 ${label}`);
      actorState = 'cheering';
      renderSpotlight();
      playWinChord();
      fireConfetti(35);
    });
  });

  document.getElementById('btnNextActor').addEventListener('click', () => {
    if (isRecording) stopRecordingNow();
    activeActorIdx = (activeActorIdx + (isDuetMode ? 2 : 1)) % CAST.length;
    actorState = 'ready';
    currentRoundScore = 0;
    lastRecordingUrl = null;
    renderRoundView();
  });

  document.getElementById('btnNextRound').addEventListener('click', () => {
    if (roundIdx < CLIPS.length - 1) selectRound(roundIdx + 1);
    else openPodium();
  });

  document.getElementById('btnPodium').addEventListener('click', openPodium);
  document.getElementById('btnClosePodium').addEventListener('click', () => document.getElementById('podiumModal').classList.remove('open'));
  document.getElementById('btnEncoreConfetti').addEventListener('click', () => { playFanfare(); fireConfetti(100); });

  document.getElementById('btnFs').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });

  window.addEventListener('beforeunload', stopMicStream);

  renderRoundView();
  loadYouTubeApi();
})();
