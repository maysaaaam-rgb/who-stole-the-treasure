/* Sound: soft wind, one small sound for each thing, one voice at a time (wind gets quiet under it). */
window.LivingSound = (() => {
  const FX = ['wind', 'note', 'bell', 'bell_sleepy', 'flump', 'crunch', 'door', 'flutter', 'click', 'whistle', 'strum', 'meow', 'paper', 'bounce', 'robot', 'clock', 'drum', 'bubble', 'coin', 'clap', 'crackle', 'wood', 'thud'];
  let ac = null, master, wind, talk = null, asked = 0, off = false; const B = {}, V = {}, log = [];
  try { off = localStorage.getItem('mender_sound') === 'off'; } catch (e) {}
  const get = u => livingGet(u).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
  function start() { // browsers allow sound only after the first touch
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = off ? 0 : 1; master.connect(ac.destination);
    wind = ac.createGain(); wind.gain.value = 0; wind.connect(master);
    FX.forEach(n => B[n] = get('snd/' + n + '.mp3'));
    B.wind.then(b => { if (!b) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(wind); s.start(); level(); });
  }
  let inside = 0; const level = () => { if (wind) wind.gain.setTargetAtTime((inside ? .07 : .26) * (talk ? .3 : 1), ac.currentTime, .25); };
  function play(n, vol, rate) {
    log.push(n); if (!ac || off || !B[n]) return; const born = ac.currentTime;
    B[n].then(b => { if (!b) B[n] = get('snd/' + n + '.mp3'); if (!b || off || ac.currentTime - born > .6) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = (vol ?? .6) * (talk ? .5 : 1); s.connect(g); g.connect(master); s.start(); });
  }
  const key = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  function speak(t, end) { // a new sentence softly replaces the old one
    const id = ++asked; if (talk) { const o = talk; talk = null; o.g.gain.setTargetAtTime(0, ac.currentTime, .03); o.s.stop(ac.currentTime + .15); level(); }
    log.push('voice:' + key(t)); const guess = () => setTimeout(end, 700 + t.length * 62); if (!ac || off) { if (end) guess(); return; } (V[t] = V[t] || get('voice/' + key(t) + '.mp3')).then(b => {
      if (!b) delete V[t]; if (!b || off || id !== asked) { if (end) id === asked ? guess() : end(); return; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1; const an = ac.createAnalyser(); an.fftSize = 512; s.connect(g); g.connect(an); an.connect(master); talk = { s, g, an }; const me = talk; level(); s.onended = () => { if (talk === me) { talk = null; level(); } if (end) end(); }; s.start(ac.currentTime + .12); });
  }
  function say(t) {
    if (!t) return; const e = document.getElementById('say'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), Math.max(2600, t.length * 95)); speak(t);
  }
  function tell(t) { // shows the words while the voice speaks; ready when the voice is ready
    const e = document.getElementById('say'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); return new Promise(ok => { let done = false; const fin = () => { if (done) return; done = true; clearTimeout(late); if (e.textContent === t) say.t = setTimeout(() => e.classList.remove('on'), 900); ok(); }, late = setTimeout(fin, 3500 + t.length * 130); speak(t, fin); });
  }
  const read = t => new Promise(ok => { let d = 0; const fin = () => { if (!d) { d = 1; clearTimeout(late); ok(); } }, late = setTimeout(fin, 3500 + t.length * 130); speak(t, fin); }); // a voice without the bubble: the words are already on the page
  const wave = new Float32Array(512), mouth = () => { if (!talk || !talk.an) return -1; talk.an.getFloatTimeDomainData(wave); let e = 0; for (const v of wave) e += v * v; return Math.min(1, Math.sqrt(e / 512) * 6.5); }; // how loud the voice is right now: a jaw can follow it
  const quiet = () => { hush(); clearTimeout(say.t); document.getElementById('say').classList.remove('on'); };
  function hush() { asked++; if (talk) { const o = talk; talk = null; o.s.stop(ac.currentTime + .05); level(); } }
  function toggle() { off = !off; try { localStorage.setItem('mender_sound', off ? 'off' : 'on'); } catch (e) {} if (off) asked++; if (off && talk) { talk.s.stop(); talk = null; level(); } if (master) master.gain.setTargetAtTime(off ? 0 : 1, ac.currentTime, .05); return !off; }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener('pointerdown', start, true); addEventListener('keydown', start, true);
  return { mouth, play, say, tell, read, quiet, voice: t => { document.getElementById('say').classList.remove('on'); speak(t); }, hush, toggle, isOn: () => !off, inside: v => { inside = v; level(); }, state: () => ({ on: !off, ctx: ac && ac.state, log: log.slice(-14) }), files: async () => { const r = {}; for (const n of FX) { const b = await B[n]; r[n] = b ? +b.duration.toFixed(2) : 'MISSING'; } return r; } };
})();
