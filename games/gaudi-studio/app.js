/**
 * ENGLISH ADVENTURE ACADEMY — GAUDÍ MOSAIC ARCHITECT & STATUE SCULPTOR (games/gaudi-studio/app.js)
 *
 * Grade 3 Unit 6 ("Look What I Made", Global Readings 2 pp. 88–103)
 * 100% REAL Pixar-3D illustrated architectural reveals & clay sculpture workshop
 * (ZERO flat cartoon Canvas boxes or blobs!):
 *   - Mode A: Gaudí's Barcelona Architect — real Pixar Casa Batlló, Park Güell & Casa Milà
 *     sweeping live from Architect's Blueprint into vibrant sunlit 3D as teams pick FACT blueprints!
 *   - Mode B: Pablo's Statue Sculptor ("The Superstar") — real Pixar clay sculptures inside
 *     Pablo's workshop morphing live (Raw Clay Block -> Original Mateo -> Tall Long Curly Beard
 *     -> Giant Arms & Hands -> Restore Original Plan!).
 */
(function (root) {
  'use strict';

  var TEAMS = [
    { name: 'Emberwing',   c: '#FF5FA2', d: '#C23372', b: '#FFF0F7', img: '../../assets/monsters/art/emberwing_growing.webp',   cheer: '../../assets/monsters/art/emberwing_growing_cheer.webp' },
    { name: 'Aquafind',    c: '#4F9DFF', d: '#256CC7', b: '#EFF6FF', img: '../../assets/monsters/art/aquafind_growing.webp',    cheer: '../../assets/monsters/art/aquafind_growing_cheer.webp' },
    { name: 'Sparktail',   c: '#FFB320', d: '#C97F06', b: '#FFFBEB', img: '../../assets/monsters/art/sparktail_growing.webp',   cheer: '../../assets/monsters/art/sparktail_growing_cheer.webp' },
    { name: 'Florasprout', c: '#2FC58A', d: '#188B5D', b: '#ECFDF5', img: '../../assets/monsters/art/florasprout_growing.webp', cheer: '../../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  var SFX = {
    tap: '../../game-maker/audio/ui_tap.mp3',
    land: '../../game-maker/audio/block_land.mp3',
    sparkle: '../../game-maker/audio/sparkle.mp3',
    right: '../../game-maker/audio/answer_right.mp3',
    soft: '../../game-maker/audio/answer_soft.mp3',
    fanfare: '../../game-maker/audio/win_fanfare.mp3',
    cheer: '../../game-maker/audio/cheer_kids.mp3'
  };

  var audio = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  /* Mode A: 3 Real Pixar-3D Barcelona Landmarks from "Visit Gaudí's World" */
  var LANDMARKS = [
    {
      id: 'batllo',
      name: 'Casa Batlló (1904)',
      art: 'art/casa_batllo.webp',
      chips: ['1. Coral Mosaic Wall', '2. Bone Balconies', '3. Dragon-Scale Roof'],
      steps: [
        {
          blueprint: 'Pick the TRUE FACT blueprint to bring Casa Batlló\'s lower walls to life:',
          options: [
            { text: 'Fact: Bright mosaic tiles that look like flowers on water & sea coral', ok: true },
            { text: 'Opinion: It is the most boring gray office tower in the world!', ok: false, hint: 'Watch out! "Most boring" is an OPINION — pick the nature FACT!' },
            { text: 'Opinion: Everyone thinks plain square windows are prettier.', ok: false, hint: '"Everyone thinks... prettier" is an OPINION! Look for Gaudí\'s nature FACT.' }
          ]
        },
        {
          blueprint: 'Pick the real Casa Batlló balcony design inspired by nature:',
          options: [
            { text: 'Fact: Curved ivory balconies shaped like smooth white bones', ok: true },
            { text: 'Opinion: Metal stairs are way cooler than curved balconies.', ok: false, hint: '"Way cooler" is an OPINION! Gaudí shaped Casa Batlló\'s balconies like bones.' },
            { text: 'Fact: Giant steel cranes holding up neon TV screens', ok: false, hint: 'Check the story! Casa Batlló (1904) used nature shapes like bones & coral.' }
          ]
        },
        {
          blueprint: 'Finish Casa Batlló by unveiling Gaudí\'s famous rooftop:',
          options: [
            { text: 'Fact: Wavy colorful ceramic tiles shimmering like dragon scales & ocean waves', ok: true },
            { text: 'Opinion: Flat black roofs are always the best kind of roof!', ok: false, hint: '"Always the best" is an OPINION! Pick the colorful wavy tiles.' }
          ]
        }
      ]
    },
    {
      id: 'guell',
      name: 'Park Güell · Barcelona',
      art: 'art/park_guell.webp',
      chips: ['1. Tree-Trunk Pillars', '2. Sea-Snake Bench', '3. Mosaic Lizard'],
      steps: [
        {
          blueprint: 'Build the park walkway pillars from "Visit Gaudí\'s World":',
          options: [
            { text: 'Fact: Leaning stone pillars shaped like real tree trunks', ok: true },
            { text: 'Opinion: Plastic poles are much funnier than stone pillars.', ok: false, hint: '"Much funnier" is an OPINION! Pick the tree-trunk stone pillars.' }
          ]
        },
        {
          blueprint: 'Unveil the curving mosaic bench overlooking sunny Barcelona:',
          options: [
            { text: 'Fact: A long curving rainbow mosaic bench shaped like a sea snake', ok: true },
            { text: 'Opinion: Sitting on a snake bench is definitely scary!', ok: false, hint: '"Definitely scary" is an OPINION — choose the FACT about the sea-snake bench.' }
          ]
        },
        {
          blueprint: 'Bring the famous Park Güell mosaic fountain guardian to life:',
          options: [
            { text: 'Fact: A bright broken-tile mosaic lizard welcoming visitors on the stairs', ok: true },
            { text: 'Opinion: Lizards are the cutest animals on Earth!', ok: false, hint: '"Cutest" is an OPINION! Pick the FACT about the mosaic lizard.' }
          ]
        }
      ]
    },
    {
      id: 'mila',
      name: 'Casa Milà ("The Quarry")',
      art: 'art/casa_mila.webp',
      chips: ['1. Wavy Quarry Walls', '2. Natural Cave Arch', '3. Guardian Chimneys'],
      steps: [
        {
          blueprint: 'Shape the rolling exterior of Casa Milà (nicknamed "The Quarry"):',
          options: [
            { text: 'Fact: Rolling wavy limestone walls carved like a rocky stone quarry', ok: true },
            { text: 'Opinion: People should only paint houses bright neon pink!', ok: false, hint: '"Should only" is an OPINION! Casa Milà looks like a wavy stone quarry.' }
          ]
        },
        {
          blueprint: 'Design the cool entrance archway & courtyard inside Casa Milà:',
          options: [
            { text: 'Fact: Rounded open spaces that feel like stepping inside a natural cave', ok: true },
            { text: 'Opinion: Caves are the spookiest places to live!', ok: false, hint: '"Spookiest" is an OPINION! Pick the FACT about the natural cave feel.' }
          ]
        },
        {
          blueprint: 'Unveil the famous UNESCO rooftop of Casa Milà:',
          options: [
            { text: 'Fact: Swirling stone chimneys sculpted like ancient helmeted guardians', ok: true },
            { text: 'Opinion: Those rooftop statues are super weird and silly!', ok: false, hint: '"Super weird" is an OPINION! Choose the FACT to finish Barcelona!' }
          ]
        }
      ]
    }
  ];

  /* Mode B: Pablo's Statue Sculptor ("The Superstar") — Real Pixar Workshop Photos */
  var SCULPT_ORDERS = [
    {
      who: 'Whitney (Pablo\'s Assistant)',
      quote: '"Let\'s carve Pablo\'s real workshop plan for Mateo Martinez: Medium height, NO beard, and normal arms!"',
      target: { height: 1, beard: 0, arms: 1 }
    },
    {
      who: 'Mateo\'s Brother visits the workshop!',
      quote: '"Make Mateo\'s statue TALLER and give him a LONG CURLY BEARD! He\'ll look super brave!"',
      target: { height: 2, beard: 2, arms: 1 }
    },
    {
      who: 'Mateo\'s Mother visits the workshop!',
      quote: '"Oh! Give my son BIGGER ARMS AND BIGGER HANDS so he looks strong on the movie poster!"',
      target: { height: 2, beard: 2, arms: 2 }
    },
    {
      who: 'Mateo Martinez arrives: "WHO IS THAT?!"',
      quote: '"That doesn\'t look like me at all! Please restore Pablo\'s ORIGINAL plan: Medium height, NO beard, and normal arms!"',
      target: { height: 1, beard: 0, arms: 1 }
    }
  ];

  function resolveStatuePhoto(clay) {
    if (clay.height === 0 && clay.beard === 0 && clay.arms === 0) return 'art/statue_block.webp';
    if (clay.arms === 2) return 'art/statue_giant_arms.webp';
    if (clay.beard >= 1 || clay.height === 2) return 'art/statue_beard.webp';
    return 'art/statue_original.webp';
  }

  var state = {
    screen: 'lobby',
    mode: 'architect',
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    lmIdx: 0,
    builtCount: 0,
    toast: 'Pick a Fact blueprint from Gaudí\'s nature designs to unveil each landmark!',
    wobbleIdx: -1,
    popPhoto: false,
    orderIdx: 0,
    clay: { height: 0, beard: 0, arms: 0 },
    particles: [],
    xpSent: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function spawnBurst(count) {
    var cols = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#FFF4D4', '#FFFFFF'];
    for (var i = 0; i < (count || 36); i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2.5 + Math.random() * 6.5;
      state.particles.push({
        x: 0.5, y: 0.5,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.5,
        size: 6 + Math.random() * 7,
        col: cols[i % cols.length],
        life: 1
      });
    }
  }

  function renderHud() {
    var muted = audio.isMuted && audio.isMuted();
    document.getElementById('gs-hud').innerHTML =
      '<div class="gs-hud-grp">' +
        '<a class="btn sm" href="../../studio/index.html?unit=g3-u6">← Studio</a>' +
        '<b style="font-size:1.05rem">Gaudí Architect &amp; Statue Sculptor · G3 U6</b>' +
      '</div>' +
      '<div class="gs-hud-grp">' +
        '<button type="button" class="btn sm ' + (state.mode === 'architect' && state.screen === 'play' ? 'teal' : '') + '" id="gs-m-arch">Barcelona Architect</button>' +
        '<button type="button" class="btn sm ' + (state.mode === 'sculptor' && state.screen === 'play' ? 'pink' : '') + '" id="gs-m-sculpt">Statue Sculptor</button>' +
        '<button type="button" class="btn sm" id="gs-mute">' + (muted ? 'Sound Off' : 'Sound On') + '</button>' +
        '<button type="button" class="btn sm" id="gs-fs">⛶</button>' +
      '</div>';

    document.getElementById('gs-m-arch').addEventListener('click', function () { startMode('architect'); });
    document.getElementById('gs-m-sculpt').addEventListener('click', function () { startMode('sculptor'); });
    document.getElementById('gs-mute').addEventListener('click', function () { audio.setMuted(!audio.isMuted()); renderHud(); });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('gs-fs'));
    }
  }

  function startMode(m) {
    audio.play(SFX.tap, 0.55);
    state.mode = m;
    state.screen = 'play';
    state.lmIdx = 0;
    state.builtCount = 0;
    state.orderIdx = 0;
    state.clay = { height: 0, beard: 0, arms: 0 };
    state.wobbleIdx = -1;
    state.popPhoto = false;
    state.toast = m === 'architect'
      ? 'Read the Fact/Opinion blueprint to transform Gaudí\'s blueprint into vivid sunlit Barcelona!'
      : 'Start from Pablo\'s raw clay block — sculpt Mateo\'s statue to match every visitor\'s request!';
    renderAll();
  }

  function renderLobby() {
    document.getElementById('gs-stage').innerHTML =
      '<section class="gs-lobby">' +
        '<div class="gs-hero-img"><img src="../../studio/art/u6_g3_gaudi.webp" alt="Gaudí Barcelona Mosaic Studio"></div>' +
        '<div style="display:flex;flex-direction:column;gap:14px">' +
          '<span style="align-self:flex-start;background:#FFF4D4;border:1.5px solid #E4C068;border-radius:999px;padding:4px 12px;font-size:.8rem;font-weight:900;color:#8A5A1E;text-transform:uppercase">Grade 3 · Unit 6 · Look What I Made</span>' +
          '<h1 style="margin:0;font-size:clamp(1.5rem,2.5vw,2.2rem);font-weight:900;line-height:1.15">Build Barcelona &amp; Sculpt the Superstar!</h1>' +
          '<p style="margin:0;font-size:1.02rem;color:var(--muted);font-weight:700;line-height:1.45">Two real creative workshops! Unveil sunlit <b>Casa Batlló, Park Güell &amp; Casa Milà</b> piece by piece using <b>Fact vs. Opinion</b> clues — or sculpt Mateo Martinez\'s clay statue inside Pablo\'s Spanish workshop!</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
            '<button type="button" class="btn teal" id="lb-arch" style="flex:1;min-height:56px">Build Gaudí\'s World</button>' +
            '<button type="button" class="btn pink" id="lb-sculpt" style="flex:1;min-height:56px">Sculpt Mateo\'s Statue</button>' +
          '</div>' +
        '</div>' +
      '</section>';
    document.getElementById('lb-arch').addEventListener('click', function () { startMode('architect'); });
    document.getElementById('lb-sculpt').addEventListener('click', function () { startMode('sculptor'); });
  }

  function renderPodium() {
    var ranked = TEAMS.map(function (t, i) { return { t: t, xp: state.scores[i] }; })
      .sort(function (a, b) { return b.xp - a.xp; });
    var top = ranked[0];
    document.getElementById('gs-stage').innerHTML =
      '<section class="gs-lobby" style="grid-template-columns:1fr;text-align:center;justify-items:center">' +
        '<img src="' + top.t.cheer + '" alt="" style="width:140px;height:140px;object-fit:contain">' +
        '<h1 style="margin:0;font-size:clamp(1.6rem,2.6vw,2.3rem);font-weight:900">UNESCO Master Builders!</h1>' +
        '<p style="margin:0;font-size:1.1rem;font-weight:800;color:var(--muted)">' + esc(top.t.name) + ' leads with ' + top.xp + ' XP! Every team created a masterpiece.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
          '<button type="button" class="btn ' + (state.xpSent ? 'green' : 'gold') + '" id="pod-xp">' + (state.xpSent ? 'Class XP Sent!' : 'Send +20 XP to Class Board') + '</button>' +
          '<button type="button" class="btn teal" id="pod-arch">Play Barcelona Architect</button>' +
          '<button type="button" class="btn pink" id="pod-sculpt">Play Statue Sculptor</button>' +
        '</div>' +
      '</section>';
    document.getElementById('pod-xp').addEventListener('click', function () {
      if (state.xpSent) return;
      state.xpSent = true;
      audio.play(SFX.cheer, 0.85);
      if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
        root.EAAGameXpInbox.awardActiveClass({
          runId: 'gaudi-studio-' + Date.now(),
          amount: 20,
          reason: 'Gaudí Architect & Statue Sculptor (G3 U6)',
          gameTitle: 'Gaudí Mosaic Studio',
          icon: '🏛️'
        });
      }
      renderPodium();
    });
    document.getElementById('pod-arch').addEventListener('click', function () { startMode('architect'); });
    document.getElementById('pod-sculpt').addEventListener('click', function () { startMode('sculptor'); });
  }

  function renderPlay() {
    var stage = document.getElementById('gs-stage');
    if (state.mode === 'architect') {
      var lm = LANDMARKS[state.lmIdx];
      var stepIdx = Math.min(state.builtCount, lm.steps.length - 1);
      var st = lm.steps[stepIdx];
      /* Sweep real full-color Pixar landmark from bottom to top as each piece is built! */
      var topClip = [100, 58, 28, 0][Math.min(3, state.builtCount)];
      var gridOpacity = state.builtCount >= 3 ? 0 : 0.72;

      stage.innerHTML =
        '<section class="gs-shell">' +
          '<div class="gs-photo-stage">' +
            '<img class="gs-photo-layer blueprint" src="' + esc(lm.art) + '" alt="' + esc(lm.name) + ' blueprint">' +
            '<div class="gs-photo-grid" style="opacity:' + gridOpacity + '"></div>' +
            '<img class="gs-photo-layer' + (state.popPhoto ? ' pop' : '') + '" src="' + esc(lm.art) + '" alt="' + esc(lm.name) + '" style="clip-path:inset(' + topClip + '% 0 0 0)">' +
            '<canvas id="gs-fx"></canvas>' +
            '<div class="gs-top-bar">' +
              '<span class="gs-badge">' + esc(lm.name) + '</span>' +
              '<span class="gs-badge tabular">' + state.builtCount + ' / 3 Built</span>' +
            '</div>' +
            '<div class="gs-progress-pills">' +
              lm.chips.map(function (c, ci) {
                var cls = ci < state.builtCount ? 'done' : (ci === state.builtCount ? 'live' : '');
                return '<div class="gs-chip ' + cls + '">' + esc(c) + '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="gs-panel">' +
            '<div class="gs-clue">' +
              '<small>' + esc(TEAMS[state.activeTeam].name) + '\'s Turn · Fact vs. Opinion Blueprint</small>' +
              '<h2>' + esc(st.blueprint) + '</h2>' +
            '</div>' +
            '<div class="gs-cards">' +
              st.options.map(function (o, i) {
                return '<button type="button" class="btn gs-opt' + (state.wobbleIdx === i ? ' wobble' : '') + '" data-opt="' + i + '">' + esc(o.text) + '</button>';
              }).join('') +
            '</div>' +
            '<div class="gs-toast">' + esc(state.toast) + '</div>' +
          '</div>' +
        '</section>';

      state.popPhoto = false;
      [].forEach.call(stage.querySelectorAll('[data-opt]'), function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-opt'));
          var opt = st.options[idx];
          if (opt.ok) {
            state.wobbleIdx = -1;
            state.builtCount++;
            state.popPhoto = true;
            state.scores[state.activeTeam] += 20;
            state.toast = 'Brilliant FACT! ' + lm.name + ' comes alive (+20 XP)!';
            audio.play(SFX.land, 0.78);
            audio.play(SFX.sparkle, 0.7);
            spawnBurst(40);
            state.activeTeam = (state.activeTeam + 1) % 4;
            renderPlay();
            renderDock();
            if (state.builtCount >= 3) {
              if (state.lmIdx < LANDMARKS.length - 1) {
                setTimeout(function () {
                  state.lmIdx++;
                  state.builtCount = 0;
                  state.toast = 'UNESCO Masterpiece Complete! Next landmark: ' + LANDMARKS[state.lmIdx].name + '!';
                  renderPlay();
                }, 1300);
              } else {
                audio.play(SFX.fanfare, 0.9);
                setTimeout(function () { state.screen = 'podium'; renderAll(); }, 1400);
              }
            }
          } else {
            state.wobbleIdx = idx;
            state.toast = opt.hint || 'Try again! Look for a real FACT from Gaudí\'s nature designs.';
            audio.play(SFX.soft, 0.72);
            renderPlay();
          }
        });
      });
    } else {
      var ord = SCULPT_ORDERS[state.orderIdx];
      var hLbl = ['Raw Clay Block', 'Medium (Original)', 'Tall Superstar'][state.clay.height];
      var bLbl = ['No Beard (Clean)', 'Small Chin Beard', 'Long Curly Beard'][state.clay.beard];
      var aLbl = ['Uncarved', 'Normal Arms', 'Giant Arms & Hands'][state.clay.arms];
      var photoSrc = resolveStatuePhoto(state.clay);

      stage.innerHTML =
        '<section class="gs-shell">' +
          '<div class="gs-photo-stage">' +
            '<img class="gs-photo-layer' + (state.popPhoto ? ' pop' : '') + '" src="' + esc(photoSrc) + '" alt="Pablo\'s Clay Sculpture Workshop">' +
            '<canvas id="gs-fx"></canvas>' +
            '<div class="gs-top-bar">' +
              '<span class="gs-badge">Pablo\'s Clay Workshop · Order ' + (state.orderIdx + 1) + ' / ' + SCULPT_ORDERS.length + '</span>' +
            '</div>' +
            '<div class="gs-progress-pills">' +
              '<div class="gs-chip live">Height: ' + esc(hLbl) + '</div>' +
              '<div class="gs-chip live">Beard: ' + esc(bLbl) + '</div>' +
              '<div class="gs-chip live">Arms: ' + esc(aLbl) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="gs-panel">' +
            '<div class="gs-clue">' +
              '<small>' + esc(ord.who) + '</small>' +
              '<h2>' + esc(ord.quote) + '</h2>' +
            '</div>' +
            '<div class="sculpt-grid">' +
              '<button type="button" class="btn sculpt-btn" id="sc-h"><span>Sculpt Height</span><small>Now: ' + esc(hLbl) + '</small></button>' +
              '<button type="button" class="btn sculpt-btn" id="sc-b"><span>Sculpt Beard</span><small>Now: ' + esc(bLbl) + '</small></button>' +
              '<button type="button" class="btn sculpt-btn" id="sc-a"><span>Sculpt Arms &amp; Hands</span><small>Now: ' + esc(aLbl) + '</small></button>' +
              '<button type="button" class="btn green sculpt-btn" id="sc-check"><span>Check Statue!</span><small>Does it match the quote?</small></button>' +
            '</div>' +
            '<div class="gs-toast">' + esc(state.toast) + '</div>' +
          '</div>' +
        '</section>';

      state.popPhoto = false;
      function sculptClick(key) {
        state.clay[key] = (state.clay[key] + 1) % 3;
        if (state.clay.height === 0 && (state.clay.beard > 0 || state.clay.arms > 0)) state.clay.height = 1;
        state.popPhoto = true;
        audio.play(SFX.land, 0.55);
        spawnBurst(18);
        renderPlay();
      }
      document.getElementById('sc-h').addEventListener('click', function () { sculptClick('height'); });
      document.getElementById('sc-b').addEventListener('click', function () { sculptClick('beard'); });
      document.getElementById('sc-a').addEventListener('click', function () { sculptClick('arms'); });
      document.getElementById('sc-check').addEventListener('click', function () {
        var t = ord.target;
        if (state.clay.height === t.height && state.clay.beard === t.beard && state.clay.arms === t.arms) {
          state.scores[state.activeTeam] += 25;
          audio.play(SFX.right, 0.82);
          spawnBurst(44);
          state.activeTeam = (state.activeTeam + 1) % 4;
          if (state.orderIdx < SCULPT_ORDERS.length - 1) {
            state.orderIdx++;
            state.toast = 'Spot-on sculpture! +25 XP! Look who just walked into Pablo\'s workshop!';
            renderPlay();
            renderDock();
          } else {
            audio.play(SFX.fanfare, 0.9);
            state.screen = 'podium';
            renderAll();
          }
        } else {
          audio.play(SFX.soft, 0.72);
          var hints = [];
          if (state.clay.height !== t.height) hints.push('HEIGHT');
          if (state.clay.beard !== t.beard) hints.push('BEARD');
          if (state.clay.arms !== t.arms) hints.push('ARMS & HANDS');
          state.toast = 'Almost! Re-read the visitor\'s quote and adjust: ' + hints.join(' + ') + '!';
          renderPlay();
        }
      });
    }
    bindFxCanvas();
  }

  function renderDock() {
    document.getElementById('gs-dock').innerHTML = TEAMS.map(function (t, i) {
      return '<div class="gs-team' + (state.activeTeam === i ? ' on' : '') + '" style="--tc:' + t.c + ';--td:' + t.d + ';--tb:' + t.b + '" data-t="' + i + '">' +
        '<img src="' + t.img + '" alt="">' +
        '<div><b>' + esc(t.name) + '</b><span class="tabular">' + state.scores[i] + ' XP</span></div>' +
      '</div>';
    }).join('');
    [].forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      el.addEventListener('click', function () {
        state.activeTeam = Number(el.getAttribute('data-t'));
        audio.play(SFX.tap, 0.4);
        renderDock();
      });
    });
  }

  /* Lightweight Sparkle & Mosaic Burst Overlay Canvas on top of Real Pixar-3D Art */
  var rafId = 0;
  function bindFxCanvas() {
    var canvas = document.getElementById('gs-fx');
    if (!canvas) return;
    if (rafId) cancelAnimationFrame(rafId);
    var ctx = canvas.getContext('2d');

    function tick() {
      var r = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(r.width) || canvas.height !== Math.round(r.height)) {
        canvas.width = Math.max(200, Math.round(r.width));
        canvas.height = Math.max(160, Math.round(r.height));
      }
      var W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      for (var i = state.particles.length - 1; i >= 0; i--) {
        var p = state.particles[i];
        if (p.px == null) { p.px = p.x * W; p.py = p.y * H; }
        p.px += p.vx;
        p.py += p.vy;
        p.vy += 0.18;
        p.life -= 0.024;
        if (p.life <= 0) { state.particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.px, p.py, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function renderAll() {
    renderHud();
    if (state.screen === 'lobby') renderLobby();
    else if (state.screen === 'play') renderPlay();
    else renderPodium();
    renderDock();
  }

  renderAll();
})(window);
