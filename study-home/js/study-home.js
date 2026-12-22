/* English Adventure Academy — 40-Day Mobile Home Study Hub (Weeks 1–8 · G3 & G4)
   Polyphonic Web Audio (C-major chime & warm soft-fail) + TTS (rate 0.88, pitch 1.05, en-US) */
(function () {
  'use strict';

  let actx = null;
  function getCtx() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) actx = new C();
    }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  function playChord(notes, dur = 0.28) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.001, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.11, now + i * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + i * 0.055); o.stop(now + i * 0.055 + dur + 0.02);
    });
  }
  function playCorrect() { playChord([523.25, 659.25, 783.99, 1046.5], 0.34); }
  function playSoftFail() { playChord([246.94, 220.0], 0.26); }
  function playTap() { playChord([440, 554.37], 0.14); }

  function speak(text) {
    playTap();
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.88;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  const MASCOTS = [
    '../assets/monsters/art/emberwing_growing_cheer.webp',
    '../assets/monsters/art/aquafind_growing_cheer.webp',
    '../assets/monsters/art/sparktail_growing_cheer.webp',
    '../assets/monsters/art/florasprout_growing_cheer.webp'
  ];

  const WEEKS = {
    g3: [
      {
        w: 1, title: 'Week 1 · My Hero ID Card',
        lines: ['I am from Türkiye. I am Turkish.', 'My favourite subject is Music.', 'I am nine years old.', 'I like drawing and reading.', 'My birthday is in summer.'],
        quiz: [
          { q: 'Where are you from?', opts: ['Türkiye.', 'I am from Türkiye. I am Turkish.', 'Nine years old.'], ans: 1 },
          { q: 'What is your favourite subject?', opts: ['My favourite subject is Music.', 'Music.', 'At the park.'], ans: 0 },
          { q: 'When is your birthday?', opts: ['A big cake.', 'Summer.', 'My birthday is in summer.'], ans: 2 }
        ]
      },
      {
        w: 2, title: 'Week 2 · My Dream School Day',
        lines: ['My favourite day is Friday.', 'In the morning, we read stories.', 'I play with my friends at school.', 'After school, I do my homework.', 'We sing and learn English together!'],
        quiz: [
          { q: 'What is a 3-point full sentence?', opts: ['Friday.', 'My favourite day is Friday.', 'School.'], ans: 1 },
          { q: 'What do you do after school?', opts: ['After school, I do my homework.', 'Homework.', 'Monday.'], ans: 0 },
          { q: 'Who do you play with?', opts: ['I play with my friends.', 'Friends.', 'Yes, I am.'], ans: 0 }
        ]
      },
      {
        w: 3, title: 'Week 3 · Time Detectives (Past Tense)',
        lines: ['Yesterday I saw a valuable painting.', 'She went to the market and museum.', 'DID plus SEE turns into SAW!', 'DID plus GO turns into WENT!', 'They found shiny gold coins.'],
        quiz: [
          { q: 'What did you see yesterday?', opts: ['Painting.', 'Yesterday I see a painting.', 'Yesterday I saw a valuable painting.'], ans: 2 },
          { q: 'Where did Lucy go on Saturday?', opts: ['She went to the market and museum.', 'Market.', 'She go museum.'], ans: 0 },
          { q: 'DID + SEE = ?', opts: ['SEES', 'SAW', 'SEEING'], ans: 1 }
        ]
      },
      {
        w: 4, title: 'Week 4 · 3-Finger Egypt Mystery',
        lines: ['Finger 1: It is a valuable painting.', 'Finger 2: It was in the museum.', 'Finger 3: Yesterday it was missing!', 'Hoot the Owl found a golden clue.', 'At the end, everyone was happy!'],
        quiz: [
          { q: 'How many short sentences make a 3-Finger Story?', opts: ['1 word', '3 short full sentences', '20 pages'], ans: 1 },
          { q: 'Finger 2 tells us...', opts: ['Where it was (It was in the museum.)', 'A single word', 'Nothing'], ans: 0 },
          { q: 'Pick the clean past sentence:', opts: ['Yesterday it was missing!', 'Missing yesterday', 'It is yesterday'], ans: 0 }
        ]
      },
      {
        w: 5, title: 'Week 5 · My Dream Helper Machine',
        lines: ['My machine cleans my room.', 'It helps me with my homework.', 'It can fly, but it can’t swim.', 'My robot makes warm pizza!', 'It is fast, smart, and helpful.'],
        quiz: [
          { q: 'What does your machine do?', opts: ['Clean.', 'My machine cleans my room.', 'In my bag.'], ans: 1 },
          { q: 'Which verb fits "My machine ___"?', opts: ['My machine helps me.', 'My machine help me.', 'My machine helping me.'], ans: 0 },
          { q: 'Pick the sentence with can / can’t:', opts: ['It can fly, but it can’t swim.', 'Fly swim.', 'Can it.'], ans: 0 }
        ]
      },
      {
        w: 6, title: 'Week 6 · My Lantern Island Map',
        lines: ['Welcome to Lantern Island!', 'There is a giant Lantern Tree.', 'You can cross the golden bridge.', 'Visitors love to explore the beach.', 'The secret treasure is near the harbour!'],
        quiz: [
          { q: 'What is on Lantern Island?', opts: ['Tree.', 'There is a giant Lantern Tree.', 'Yesterday.'], ans: 1 },
          { q: 'What can you do on the island?', opts: ['You can explore the beach.', 'Beach.', 'Explore.'], ans: 0 },
          { q: 'Where is the secret treasure?', opts: ['Near.', 'The secret treasure is near the harbour.', 'Gold.'], ans: 1 }
        ]
      },
      {
        w: 7, title: 'Week 7 · Star Chair Story Practice',
        lines: ['First, it is a shiny time capsule.', 'Next, it was hidden in the garden.', 'Yesterday, we found it together!', 'Check: Capital letters, finger spaces, full stops!', 'I am ready for the Author’s Star Chair!'],
        quiz: [
          { q: 'Which 3 things do we check before finishing?', opts: ['Capitals, Finger spaces, Full stops', 'Only 1 word', 'No dots'], ans: 0 },
          { q: 'Pick the best Star Chair opener:', opts: ['Capsule.', 'First, it is a shiny time capsule.', 'In garden.'], ans: 1 },
          { q: 'Which sentence has a capital letter and full stop?', opts: ['yesterday we found it', 'Yesterday we found it.', 'found it'], ans: 1 }
        ]
      },
      {
        w: 8, title: 'Week 8 · Graduation Celebration!',
        lines: ['Now I can speak 3-point full sentences!', 'Now I can tell a 3-Finger Picture Story!', 'My favourite English game was Lantern Island.', 'I am proud of my 40-Day Portfolio!', 'I am ready for Grade 4!'],
        quiz: [
          { q: 'What can you speak now?', opts: ['Now I can speak 3-point full sentences!', 'One word.', 'Nothing.'], ans: 0 },
          { q: 'How do you feel about your Portfolio?', opts: ['Proud.', 'I am proud of my 40-Day Portfolio!', 'Portfolio.'], ans: 1 },
          { q: 'Are you ready for next year?', opts: ['Yes, I am ready for Grade 4!', 'Grade 4.', 'Ready.'], ans: 0 }
        ]
      }
    ],
    g4: [
      {
        w: 1, title: 'Week 1 · My Hero Profile & Strengths',
        lines: ['I am from Türkiye. I am Turkish.', 'My favourite hobby is playing basketball.', 'At school, my favourite subject is Science.', 'I am curious, creative, and friendly.', 'One cool fact is that I love English games!'],
        quiz: [
          { q: 'What is your favourite hobby?', opts: ['Basketball.', 'My favourite hobby is playing basketball.', 'At school.'], ans: 1 },
          { q: 'What is a 3-point full sentence?', opts: ['I am curious and creative.', 'Creative.', 'Curious.'], ans: 0 },
          { q: 'Where are you from?', opts: ['Türkiye.', 'I am from Türkiye. I am Turkish.', 'Ten years old.'], ans: 1 }
        ]
      },
      {
        w: 2, title: 'Week 2 · Everyday Heroes & Coaches',
        lines: ['A coach helps and teaches the team.', 'My teacher encourages us every day.', 'Every week, we practice speaking English.', 'He is patient, kind, and helpful.', 'I feel thankful because they help me grow!'],
        quiz: [
          { q: 'What does a coach do?', opts: ['Helps.', 'A coach helps and teaches the team.', 'Basketball.'], ans: 1 },
          { q: 'Pick the correct -s verb:', opts: ['My teacher encourages us.', 'My teacher encourage us.', 'Teacher encouraging.'], ans: 0 },
          { q: 'Why do you feel thankful?', opts: ['Because.', 'I feel thankful because they help me grow.', 'Thankful.'], ans: 1 }
        ]
      },
      {
        w: 3, title: 'Week 3 · What Happened? (Past Tense)',
        lines: ['The ice melted and changed into water.', 'They played on a sunny basketball court.', 'Suddenly, our team scored in the hoop!', 'Last weekend, I visited my grandparents.', 'Everyone felt surprised and excited!'],
        quiz: [
          { q: 'What happened to the ice?', opts: ['Water.', 'The ice melted and changed into water.', 'The ice melt.'], ans: 1 },
          { q: 'Pick the past tense action:', opts: ['Our team scored in the hoop!', 'Our team score hoop.', 'Hoop!'], ans: 0 },
          { q: 'Where did they play?', opts: ['Sunny court.', 'They played on a sunny basketball court.', 'Basketball.'], ans: 1 }
        ]
      },
      {
        w: 4, title: 'Week 4 · 3-Finger Wonderland Story',
        lines: ['Finger 1: It was a sunny basketball court.', 'Finger 2: Two teams were playing hard.', 'Finger 3: Suddenly, they scored in the hoop!', 'In Wonderland, Alice discovered a glowing key.', 'Everyone cheered because it was an amazing game!'],
        quiz: [
          { q: 'What makes a great 3-Finger Story?', opts: ['3 clear full sentences (Who/Where · Doing · Happened)', '1 word', 'No verbs'], ans: 0 },
          { q: 'Pick the best Finger 3 action:', opts: ['Suddenly, they scored in the hoop!', 'Hoop.', 'Playing.'], ans: 0 },
          { q: 'Which word adds a Star Author reason?', opts: ['because', 'hoop', 'sunny'], ans: 0 }
        ]
      },
      {
        w: 5, title: 'Week 5 · My Smart Invention Blueprint',
        lines: ['My smart robot solves classroom problems.', 'It runs on clean solar power.', 'It can translate languages, and it never gets tired.', 'It helps students study at home.', 'It makes our world better because it is eco-friendly!'],
        quiz: [
          { q: 'What does your invention do?', opts: ['Robot.', 'My smart robot solves classroom problems.', 'Solar.'], ans: 1 },
          { q: 'How does it work?', opts: ['It runs on clean solar power.', 'Power.', 'Clean.'], ans: 0 },
          { q: 'Pick the correct sentence:', opts: ['It can translate languages.', 'It can translates.', 'Translate.'], ans: 0 }
        ]
      },
      {
        w: 6, title: 'Week 6 · Guide to My Adventure Island',
        lines: ['Welcome to Wonderland Lantern Island!', 'First, you can visit the glowing lighthouse.', 'Next, you should explore the hidden cave.', 'You can walk along the sunny boardwalk.', 'Don’t miss the secret Treasure Chest!'],
        quiz: [
          { q: 'What can visitors do first?', opts: ['Lighthouse.', 'First, you can visit the glowing lighthouse.', 'Visit.'], ans: 1 },
          { q: 'Pick the best travel advice:', opts: ['Next, you should explore the hidden cave.', 'Cave.', 'Hidden.'], ans: 0 },
          { q: 'Which word starts a great sequence?', opts: ['First, / Next,', 'Cave', 'Island'], ans: 0 }
        ]
      },
      {
        w: 7, title: 'Week 7 · Star Chair Final Rehearsal',
        lines: ['First, we discovered a mysterious glowing lantern.', 'Next, we followed the footprints to the harbour.', 'Suddenly, the sky lit up with golden stars!', 'Finally, everyone clapped and cheered together.', 'I checked my capitals, finger spaces, and full stops!'],
        quiz: [
          { q: 'What are the 3 writing checks?', opts: ['Capitals, Finger spaces, Full stops', 'Only drawings', 'No spaces'], ans: 0 },
          { q: 'Pick the best story ending:', opts: ['Finally, everyone clapped and cheered together.', 'Clapped.', 'The end.'], ans: 0 },
          { q: 'Which sentence is punctuated cleanly?', opts: ['suddenly the sky lit up', 'Suddenly, the sky lit up!', 'sky lit'], ans: 1 }
        ]
      },
      {
        w: 8, title: 'Week 8 · Ready for Grade 5!',
        lines: ['This term I got much better at speaking English!', 'Now I can write clean 3-to-4 sentence stories.', 'My favourite part was the Author’s Star Chair.', 'I am proud of my 40-Day English Portfolio!', 'I am confident and ready for Grade 5!'],
        quiz: [
          { q: 'How did you grow this term?', opts: ['Speaking.', 'This term I got much better at speaking English!', 'Better.'], ans: 1 },
          { q: 'Pick the full graduation sentence:', opts: ['I am confident and ready for Grade 5!', 'Grade 5.', 'Ready.'], ans: 0 },
          { q: 'What goes home on Day 40?', opts: ['My 8-Page English Adventure Portfolio!', 'Nothing.', '1 word.'], ans: 0 }
        ]
      }
    ]
  };

  const STORE_KEY = 'eaa_study_home_v1';
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { progress = {}; }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) {} }

  const state = { grade: 'g3', week: 1 };
  const key = () => state.grade + '_w' + state.week;
  function getP() {
    const k = key();
    if (!progress[k]) progress[k] = { heard: {}, solved: {} };
    return progress[k];
  }

  function render() {
    const list = WEEKS[state.grade] || WEEKS.g3;
    const item = list.find(x => x.w === state.week) || list[0];
    const p = getP();

    document.getElementById('hero-mascot').src = MASCOTS[(state.week - 1) % MASCOTS.length];
    document.getElementById('week-title').textContent = item.title;
    document.getElementById('link-sheet').href = `../portfolio-pack/index.html?grade=${state.grade === 'g4' ? 4 : 3}&week=${state.week}`;

    /* Week chips */
    const nav = document.getElementById('weeks-nav');
    nav.innerHTML = list.map(wk => {
      const wp = progress[state.grade + '_w' + wk.w];
      const stars = wp ? Object.keys(wp.solved || {}).length : 0;
      const done = stars >= 3;
      return `<button type="button" class="wchip ${wk.w === state.week ? 'active' : ''} ${done ? 'done' : ''}" data-w="${wk.w}">
        <span>W${wk.w}</span>
        <small>${done ? '⭐ Done' : stars + '/3 ★'}</small>
      </button>`;
    }).join('');
    nav.querySelectorAll('.wchip').forEach(b => {
      b.onclick = () => { state.week = Number(b.dataset.w); playTap(); render(); };
    });

    /* Step 1: Listen & Repeat */
    const heardCount = Object.keys(p.heard).length;
    document.getElementById('heard-pill').textContent = `🔊 ${heardCount} / ${item.lines.length} Heard`;
    const sg = document.getElementById('speak-grid');
    sg.innerHTML = item.lines.map((line, i) => `
      <button type="button" class="speak-btn ${p.heard[i] ? 'heard' : ''}" data-i="${i}">
        <span>${line}</span>
        <span class="spk-ico">${p.heard[i] ? '✓' : '🔊'}</span>
      </button>
    `).join('');
    sg.querySelectorAll('.speak-btn').forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.i);
        p.heard[i] = true; save();
        speak(item.lines[i]);
        render();
      };
    });

    /* Step 2: 3-Question Home Check */
    const solvedCount = Object.keys(p.solved).length;
    document.getElementById('quiz-pill').textContent = `${solvedCount} / ${item.quiz.length} Stars`;
    const qw = document.getElementById('quiz-wrap');
    qw.innerHTML = item.quiz.map((qObj, qi) => {
      const isSolved = !!p.solved[qi];
      return `
        <div class="q-box" data-qi="${qi}">
          <p class="q-prompt">${qi + 1}. ${qObj.q}</p>
          <div class="q-opts">
            ${qObj.opts.map((opt, oi) => `
              <button type="button" class="q-opt ${isSolved && oi === qObj.ans ? 'ok' : ''}" data-qi="${qi}" data-oi="${oi}">
                ${opt}
              </button>
            `).join('')}
          </div>
          <div class="q-feedback" id="qfb-${qi}">${isSolved ? '⭐ Great 3-point sentence!' : ''}</div>
        </div>`;
    }).join('');

    qw.querySelectorAll('.q-opt').forEach(b => {
      b.onclick = () => {
        const qi = Number(b.dataset.qi), oi = Number(b.dataset.oi);
        const qObj = item.quiz[qi];
        if (oi === qObj.ans) {
          p.solved[qi] = true; save();
          playCorrect();
          speak(qObj.opts[oi]);
          render();
        } else {
          playSoftFail();
          b.classList.remove('nope');
          void b.offsetWidth;
          b.classList.add('nope');
          const fb = document.getElementById('qfb-' + qi);
          if (fb) { fb.style.color = '#8b4a62'; fb.textContent = 'Almost! Look for the full 3-point sentence and try again!'; }
        }
      };
    });
  }

  document.querySelectorAll('.gbtn').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('.gbtn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.grade = b.dataset.grade;
      playTap();
      render();
    };
  });

  const qs = new URLSearchParams(location.search);
  if (qs.get('grade') === '4' || qs.get('grade') === 'g4') {
    state.grade = 'g4';
    document.querySelectorAll('.gbtn').forEach(b => b.classList.toggle('active', b.dataset.grade === 'g4'));
  }
  const qw = parseInt(qs.get('week') || '1', 10);
  if (qw >= 1 && qw <= 8) state.week = qw;

  render();
})();
