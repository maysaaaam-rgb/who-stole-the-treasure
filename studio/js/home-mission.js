/**
 * ENGLISH ADVENTURE ACADEMY — PHONE-FIRST HOME READING MISSION (studio/js/home-mission.js)
 *
 * Works for all 12 Semester-1 units (G3 U1-U6 & G4 U1-U6) on phones, tablets & K12NET WebView:
 *   1. Ello-Style Live Read-Along Voice Mirror (real mic karaoke + guaranteed 1-tap Hear/Tap-Along fallback)
 *   2. Functional Vocabulary & Reading-Skill Challenge (zero-shame soft wobble)
 *   3. 1-Panel Avatar Comic + automatic Home XP queue (EAAGameXpInbox) + Tricky-Word Teacher Radar
 */
(function (root) {
  'use strict';

  var TRICKY_KEY = 'eaa_home_tricky_words_v1';
  var AVATARS = [
    { id: 'emberwing',   name: 'Emberwing',   img: '../assets/monsters/art/emberwing_growing.webp',   cheer: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'aquafind',    name: 'Aquafind',    img: '../assets/monsters/art/aquafind_growing.webp',    cheer: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'sparktail',   name: 'Sparktail',   img: '../assets/monsters/art/sparktail_growing.webp',   cheer: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'florasprout', name: 'Florasprout', img: '../assets/monsters/art/florasprout_growing.webp', cheer: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  var ICO = {
    mic: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    game: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="16" cy="11" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  };

  var SFX = {
    tap: '../game-maker/audio/ui_tap.mp3',
    right: '../game-maker/audio/answer_right.mp3',
    soft: '../game-maker/audio/answer_soft.mp3',
    sparkle: '../game-maker/audio/sparkle.mp3',
    fanfare: '../game-maker/audio/win_fanfare.mp3'
  };

  var audio = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 5 })
    : { play: function () {} };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function speak(text, mp3) {
    if (mp3) {
      audio.play('../' + mp3.replace(/^\/+/, ''), 0.85);
      return;
    }
    try {
      if (root.speechSynthesis) {
        root.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'en-US';
        u.rate = 0.86;
        u.pitch = 1.05;
        root.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function recordTrickyWord(word, grade, unitId) {
    if (!word || word.length < 3) return;
    try {
      var list = JSON.parse(localStorage.getItem(TRICKY_KEY) || '[]');
      if (!Array.isArray(list)) list = [];
      var hit = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].word === word && Number(list[i].grade) === Number(grade)) {
          hit = list[i]; break;
        }
      }
      if (hit) { hit.count = (hit.count || 1) + 1; hit.ts = Date.now(); }
      else list.push({ word: word, grade: Number(grade), unit: unitId, count: 1, ts: Date.now() });
      localStorage.setItem(TRICKY_KEY, JSON.stringify(list.slice(-40)));
    } catch (e) {}
  }

  function getUnit() {
    var api = root.EAAStudioUnits;
    var p = new URLSearchParams(root.location.search || '');
    return (api && api.byId(p.get('unit') || 'g4-u6')) || (api && api.UNITS[0]);
  }

  var u = getUnit();
  var sentences = (u && u.readAlong && u.readAlong.sentences) || [];

  function buildSkillItems(unit) {
    var voc = (unit.vocab || []).slice(0, 6);
    if (voc.length < 3) return [];
    return [0, 1, 2].map(function (i) {
      var target = voc[i];
      var distractors = voc.filter(function (x) { return x.w !== target.w; }).slice(0, 2);
      var opts = [target].concat(distractors).sort(function (a, b) { return a.w.localeCompare(b.w); });
      return {
        prompt: 'Which unit word means: "' + target.clue + '"?',
        answer: target.w,
        options: opts.map(function (o) { return o.w; })
      };
    });
  }

  var SpeechRec = root.SpeechRecognition || root.webkitSpeechRecognition || null;
  var rec = null;

  var state = {
    step: 1, // 1: Read-Along, 2: Word Challenge, 3: Comic + Finish
    avatarIdx: 0,
    sentIdx: 0,
    readCursor: 0,
    listening: false,
    trickyWord: '',
    trickyClue: '',
    skillItems: buildSkillItems(u),
    skillIdx: 0,
    skillSolved: false,
    softIdx: -1,
    comicText: (u && u.comicPrompts && u.comicPrompts[2] && u.comicPrompts[2].frame) || 'I learned something awesome today!',
    finished: false
  };

  document.documentElement.style.setProperty('--u-accent', u.accent || '#1F8A8A');
  document.documentElement.style.setProperty('--u-dark', u.accentDark || '#0F5257');

  function findVocab(clean) {
    var list = u.vocab || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].w.toLowerCase().indexOf(clean) === 0 || clean.indexOf(list[i].w.toLowerCase()) === 0) return list[i];
    }
    return null;
  }

  function stopMic() {
    state.listening = false;
    try { if (rec) rec.stop(); } catch (e) {}
  }

  function toggleMic() {
    if (!SpeechRec) {
      state.trickyClue = 'Tap any word to hear it clearly, or press "I Read This Sentence!" when ready.';
      render();
      return;
    }
    if (state.listening) {
      stopMic();
      render();
      return;
    }
    try {
      rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      state.listening = true;
      var tokens = root.EAAStudioUnits.tokenizeReadAlong(sentences[state.sentIdx], u.phonics && u.phonics.pattern);
      rec.onresult = function (ev) {
        var said = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          said += ' ' + ev.results[i][0].transcript.toLowerCase();
        }
        var wordsSaid = said.trim().split(/\s+/);
        while (state.readCursor < tokens.length) {
          var target = tokens[state.readCursor].clean;
          if (wordsSaid.indexOf(target) >= 0 || target.length <= 2) {
            state.readCursor++;
          } else {
            break;
          }
        }
        if (state.readCursor >= tokens.length) {
          audio.play(SFX.right, 0.7);
          stopMic();
        }
        render();
      };
      rec.onerror = function () { stopMic(); render(); };
      rec.onend = function () { state.listening = false; render(); };
      rec.start();
      render();
    } catch (e) {
      state.listening = false;
      render();
    }
  }

  function renderStep1() {
    var sent = sentences[state.sentIdx] || '';
    var tokens = root.EAAStudioUnits.tokenizeReadAlong(sent, u.phonics && u.phonics.pattern);
    var allDone = state.readCursor >= tokens.length;

    return '<section class="hm-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
        '<h2>1 · Live Read-Along Mirror</h2>' +
        '<span class="tabular" style="white-space:nowrap;background:#FFF4D4;border:1.5px solid #E4C068;border-radius:999px;padding:3px 10px;font-weight:900;font-size:.82rem">Sentence ' + (state.sentIdx + 1) + ' / ' + sentences.length + '</span>' +
      '</div>' +
      '<p style="margin:0;color:var(--muted);font-weight:700;font-size:.9rem">Read aloud with your companion! Tap any tricky word to hear it &amp; see a phonics clue.</p>' +
      '<div class="hm-karaoke">' +
        tokens.map(function (t, i) {
          var cls = 'hm-word';
          if (t.isPhonics) cls += ' ph';
          if (i < state.readCursor) cls += ' done';
          else if (i === state.readCursor) cls += ' now';
          if (state.trickyWord === t.clean) cls += ' tricky';
          return '<button type="button" class="' + cls + '" data-widx="' + i + '" data-clean="' + esc(t.clean) + '">' + esc(t.text) + '</button>';
        }).join('') +
      '</div>' +
      (state.trickyClue ? '<div class="hm-hint">' + esc(state.trickyClue) + '</div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="st-btn ' + (state.listening ? 'pink' : 'teal') + '" id="hm-mic" style="flex:1">' + ICO.mic + '<span>' + (state.listening ? 'Listening... (Tap to stop)' : (SpeechRec ? 'Read Aloud With Mic' : 'Tap Words to Read')) + '</span></button>' +
        '<button type="button" class="st-btn gold" id="hm-hear">' + ICO.vol + '<span>Hear It</span></button>' +
      '</div>' +
      '<button type="button" class="st-btn green" id="hm-next-sent" style="width:100%">' + ICO.check + '<span>' + (state.sentIdx < sentences.length - 1 ? (allDone ? 'Awesome! Next Sentence' : 'I Read This Sentence →') : 'Finish Read-Along →') + '</span></button>' +
    '</section>';
  }

  function renderStep2() {
    var item = state.skillItems[state.skillIdx];
    if (!item) { state.step = 3; return renderStep3(); }
    return '<section class="hm-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<h2>2 · Quick Unit Detective</h2>' +
        '<span class="tabular" style="font-weight:900;color:var(--teal-dark)">' + (state.skillIdx + 1) + ' / ' + state.skillItems.length + '</span>' +
      '</div>' +
      '<p style="margin:0;font-size:1.05rem;font-weight:900;line-height:1.35">' + esc(item.prompt) + '</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
        item.options.map(function (opt, idx) {
          var cls = 'st-btn hm-choice';
          if (state.skillSolved && opt === item.answer) cls += ' ok';
          else if (state.softIdx === idx) cls += ' soft';
          return '<button type="button" class="' + cls + '" data-opt="' + esc(opt) + '" data-oidx="' + idx + '">' + esc(opt) + '</button>';
        }).join('') +
      '</div>' +
      (state.skillSolved ? '<button type="button" class="st-btn teal" id="hm-skill-next" style="width:100%">' + (state.skillIdx < state.skillItems.length - 1 ? 'Next Clue →' : 'Go to Avatar Comic →') + '</button>' : '') +
    '</section>';
  }

  function renderStep3() {
    var av = AVATARS[state.avatarIdx];
    var chips = (u.vocab || []).slice(0, 6);
    return '<section class="hm-card">' +
      '<h2>3 · My 1-Panel Avatar Comic</h2>' +
      '<div style="display:flex;align-items:center;gap:12px;background:#FFFBF2;border:2px solid var(--border);border-radius:18px;padding:12px">' +
        '<img src="' + (state.finished ? av.cheer : av.img) + '" alt="' + esc(av.name) + '" style="width:82px;height:82px;object-fit:contain">' +
        '<div style="flex:1"><b style="display:block;font-size:1rem">' + esc(av.name) + ' says:</b>' +
        '<span style="font-size:.84rem;color:var(--muted);font-weight:700">Tap a word chip below to add it to your comic!</span></div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        chips.map(function (v) {
          return '<button type="button" class="ph-word" data-add-word="' + esc(v.w) + '">+ ' + esc(v.w) + '</button>';
        }).join('') +
      '</div>' +
      '<textarea id="hm-comic-ta" class="cp-bubble" rows="3" aria-label="Your comic sentence">' + esc(state.comicText) + '</textarea>' +
      (state.finished
        ? '<div class="hm-hint" style="background:#DCFCE7;border-color:#2FC58A;color:#065F46">' + ICO.star + ' Mission Complete! +20 Home Reading XP queued for Class Board!</div>' +
          '<a class="st-btn pink" href="../' + esc(u.realGame && u.realGame.route || 'games/unit-lab/index.html') + '" style="width:100%">' + ICO.game + '<span>Play ' + esc(u.realGame && u.realGame.title || 'Unit Game') + '!</span></a>'
        : '<button type="button" class="st-btn green" id="hm-finish" style="width:100%">' + ICO.star + '<span>Finish Mission &amp; Earn +20 XP</span></button>') +
    '</section>';
  }

  function render() {
    var av = AVATARS[state.avatarIdx];
    var rootEl = document.getElementById('hm-root');
    rootEl.innerHTML =
      '<header class="hm-top">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<img src="' + av.img + '" alt="" style="width:38px;height:38px;object-fit:contain">' +
          '<div><b style="display:block;font-size:.94rem">Grade ' + u.grade + ' · Unit ' + u.unit + ' Home</b>' +
          '<small style="color:var(--muted);font-weight:800;font-size:.76rem">' + esc(u.title) + '</small></div>' +
        '</div>' +
        '<div style="display:flex;gap:5px">' +
          AVATARS.map(function (a, i) {
            return '<button type="button" class="cp-mini' + (i === state.avatarIdx ? ' on' : '') + '" data-av="' + i + '" title="' + esc(a.name) + '"><img src="' + a.img + '" alt=""></button>';
          }).join('') +
        '</div>' +
      '</header>' +
      '<div class="hm-banner">' +
        '<img src="../studio/art/read_along_guide.webp" alt="Home Read-Along Companion">' +
        '<div class="hm-banner-cap"><h1>' + esc(u.readAlong && u.readAlong.title || u.title) + '</h1><p>' + esc(u.bigQuestion) + ' · Phonics: ' + esc(u.phonics && u.phonics.label || '') + '</p></div>' +
      '</div>' +
      (state.step === 1 ? renderStep1() : (state.step === 2 ? renderStep2() : renderStep3()));

    [].forEach.call(rootEl.querySelectorAll('[data-av]'), function (b) {
      b.addEventListener('click', function () {
        state.avatarIdx = Number(b.getAttribute('data-av'));
        audio.play(SFX.tap, 0.45);
        render();
      });
    });

    if (state.step === 1) {
      [].forEach.call(rootEl.querySelectorAll('[data-widx]'), function (b) {
        b.addEventListener('click', function () {
          var idx = Number(b.getAttribute('data-widx'));
          var clean = b.getAttribute('data-clean');
          var disp = b.textContent.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '') || clean;
          var voc = findVocab(clean);
          speak(disp, voc && voc.mp3);
          state.trickyWord = clean;
          state.trickyClue = voc ? (voc.w + ': ' + voc.clue) : ('Nice try! Listen and repeat: "' + disp + '"');
          if (idx >= state.readCursor) state.readCursor = idx + 1;
          recordTrickyWord(clean, u.grade, u.id);
          render();
        });
      });
      document.getElementById('hm-mic').addEventListener('click', toggleMic);
      document.getElementById('hm-hear').addEventListener('click', function () { speak(sentences[state.sentIdx]); });
      document.getElementById('hm-next-sent').addEventListener('click', function () {
        stopMic();
        audio.play(SFX.right, 0.65);
        if (state.sentIdx < sentences.length - 1) {
          state.sentIdx++;
          state.readCursor = 0;
          state.trickyWord = '';
          state.trickyClue = '';
        } else {
          state.step = 2;
        }
        render();
      });
    } else if (state.step === 2) {
      [].forEach.call(rootEl.querySelectorAll('[data-opt]'), function (b) {
        b.addEventListener('click', function () {
          if (state.skillSolved) return;
          var item = state.skillItems[state.skillIdx];
          var val = b.getAttribute('data-opt');
          if (val === item.answer) {
            state.skillSolved = true;
            state.softIdx = -1;
            audio.play(SFX.right, 0.72);
            render();
          } else {
            state.softIdx = Number(b.getAttribute('data-oidx'));
            audio.play(SFX.soft, 0.65);
            render();
          }
        });
      });
      var sn = document.getElementById('hm-skill-next');
      if (sn) sn.addEventListener('click', function () {
        state.skillSolved = false;
        state.softIdx = -1;
        if (state.skillIdx < state.skillItems.length - 1) state.skillIdx++;
        else state.step = 3;
        render();
      });
    } else {
      var ta = document.getElementById('hm-comic-ta');
      if (ta) ta.addEventListener('input', function () { state.comicText = ta.value; });
      [].forEach.call(rootEl.querySelectorAll('[data-add-word]'), function (b) {
        b.addEventListener('click', function () {
          var w = b.getAttribute('data-add-word');
          if (state.comicText.indexOf('___') >= 0) state.comicText = state.comicText.replace('___', w);
          else state.comicText = (state.comicText.trim() + ' ' + w).trim();
          audio.play(SFX.sparkle, 0.6);
          render();
        });
      });
      var fin = document.getElementById('hm-finish');
      if (fin) fin.addEventListener('click', function () {
        state.finished = true;
        audio.play(SFX.fanfare, 0.85);
        if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
          root.EAAGameXpInbox.awardActiveClass({
            runId: 'home-' + u.id + '-' + Date.now(),
            amount: 20,
            reason: 'Home Read-Along Mission: ' + u.title,
            gameTitle: 'Home Read-Along Studio',
            icon: '🏠'
          });
        }
        render();
      });
    }
  }

  if (u) render();
})(window);
