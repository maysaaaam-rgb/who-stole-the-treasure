/**
 * ENGLISH ADVENTURE ACADEMY — GAUDÍ MOSAIC ARCHITECT & STATUE SCULPTOR (games/gaudi-studio/app.js)
 *
 * Grade 3 Unit 6 ("Look What I Made", Global Readings 2 pp. 88–103)
 * Real hands-on architectural building + clay sculpting game (zero fake quiz-then-shoot!):
 *   - Mode A: Gaudí's Barcelona Architect (Casa Batlló, Park Güell, Casa Milà — Fact vs. Opinion blueprints!)
 *   - Mode B: Pablo's Statue Sculptor ("The Superstar" — physically sculpt Mateo's statue to match Whitney, Brother, Mother & Mateo!)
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

  /* Mode A: 3 Real Barcelona Landmarks from "Visit Gaudí's World" (9 physical build steps) */
  var LANDMARKS = [
    {
      id: 'batllo', name: 'Casa Batlló (1904)', subtitle: 'Nature shapes from bones, sea coral & flowers on water',
      steps: [
        {
          slot: 'facade',
          blueprint: 'Pick the TRUE FACT blueprint to build the front walls of Casa Batlló:',
          options: [
            { text: 'Fact: Bright mosaic tiles that look like flowers on water & sea coral', ok: true, part: 'coral_wall' },
            { text: 'Opinion: It is the most boring gray office tower in the world!', ok: false, hint: 'Watch out! "Most boring" is an OPINION — pick the nature FACT!' },
            { text: 'Opinion: Everyone thinks plain square windows are prettier.', ok: false, hint: '"Everyone thinks... prettier" is an OPINION! Look for Gaudí\'s nature FACT.' }
          ]
        },
        {
          slot: 'balcony',
          blueprint: 'Pick the real Casa Batlló balcony design inspired by nature:',
          options: [
            { text: 'Fact: Curved balconies shaped like smooth white bones', ok: true, part: 'bone_balcony' },
            { text: 'Opinion: Metal stairs are way cooler than curved balconies.', ok: false, hint: '"Way cooler" is an OPINION! Gaudí shaped Casa Batlló\'s balconies like bones.' },
            { text: 'Fact: Giant steel cranes holding up neon TV screens', ok: false, hint: 'Check the story! Casa Batlló (1904) used nature shapes like bones & coral.' }
          ]
        },
        {
          slot: 'roof',
          blueprint: 'Crown Casa Batlló with Gaudí\'s shimmering roof:',
          options: [
            { text: 'Fact: Wavy, colorful ceramic tiles shimmering like dragon scales & ocean waves', ok: true, part: 'wave_roof' },
            { text: 'Opinion: Flat black roofs are always the best kind of roof!', ok: false, hint: '"Always the best" is an OPINION! Pick the colorful wavy tiles.' }
          ]
        }
      ]
    },
    {
      id: 'guell', name: 'Park Güell · Barcelona', subtitle: 'Mosaic lizard, tree-trunk stone walls & sea-snake bench',
      steps: [
        {
          slot: 'columns',
          blueprint: 'Build the park walkway pillars from "Visit Gaudí\'s World":',
          options: [
            { text: 'Fact: Leaning stone pillars shaped like real tree trunks', ok: true, part: 'tree_pillars' },
            { text: 'Opinion: Plastic poles are much funnier than stone pillars.', ok: false, hint: '"Much funnier" is an OPINION! Pick the tree-trunk stone pillars.' }
          ]
        },
        {
          slot: 'bench',
          blueprint: 'Add the famous curving seating area overlooking Barcelona:',
          options: [
            { text: 'Fact: A long curving mosaic bench shaped like a colorful sea snake', ok: true, part: 'snake_bench' },
            { text: 'Opinion: Sitting on a snake bench is definitely scary!', ok: false, hint: '"Definitely scary" is an OPINION — choose the FACT about the sea-snake bench.' }
          ]
        },
        {
          slot: 'lizard',
          blueprint: 'Place the famous Park Güell mosaic fountain guardian:',
          options: [
            { text: 'Fact: A bright broken-tile mosaic lizard welcoming visitors', ok: true, part: 'mosaic_lizard' },
            { text: 'Opinion: Lizards are the cutest animals on Earth!', ok: false, hint: '"Cutest" is an OPINION! Pick the FACT about the mosaic lizard.' }
          ]
        }
      ]
    },
    {
      id: 'mila', name: 'Casa Milà ("The Quarry")', subtitle: 'Wavy stone quarry front & cool cave inside',
      steps: [
        {
          slot: 'quarry',
          blueprint: 'Shape the outside of Casa Milà (nicknamed "The Quarry"):',
          options: [
            { text: 'Fact: Rolling wavy limestone walls carved like a rocky stone quarry', ok: true, part: 'quarry_wall' },
            { text: 'Opinion: People should only paint houses bright neon pink!', ok: false, hint: '"Should only" is an OPINION! Casa Milà looks like a wavy stone quarry.' }
          ]
        },
        {
          slot: 'cave',
          blueprint: 'Design the cool entrance archway & rooms inside Casa Milà:',
          options: [
            { text: 'Fact: Rounded open spaces that feel like stepping inside a natural cave', ok: true, part: 'cave_arch' },
            { text: 'Opinion: Caves are the spookiest places to live!', ok: false, hint: '"Spookiest" is an OPINION! Pick the FACT about the natural cave feel.' }
          ]
        },
        {
          slot: 'chimneys',
          blueprint: 'Finish the famous UNESCO rooftop of Casa Milà:',
          options: [
            { text: 'Fact: Swirling stone chimneys sculpted like ancient helmeted guardians', ok: true, part: 'mila_chimneys' },
            { text: 'Opinion: Those rooftop statues are super weird and silly!', ok: false, hint: '"Super weird" is an OPINION! Choose the FACT to finish Barcelona!' }
          ]
        }
      ]
    }
  ];

  /* Mode B: Pablo's Statue Sculptor ("The Superstar") */
  var SCULPT_ORDERS = [
    {
      who: 'Whitney (Pablo\'s Assistant)',
      quote: '"Let\'s start with Pablo\'s real workshop plan for Mateo Martinez: Medium height, neat short hair, and normal arms!"',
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

  var state = {
    screen: 'lobby', // 'lobby' | 'play' | 'podium'
    mode: 'architect', // 'architect' | 'sculptor'
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    lmIdx: 0,
    stepIdx: 0,
    builtParts: [],
    toast: 'Pick a Fact blueprint from Gaudí\'s nature designs to build!',
    wobbleIdx: -1,
    /* Sculptor state */
    orderIdx: 0,
    clay: { height: 0, beard: 0, arms: 0 },
    clayBounce: 0,
    particles: [],
    xpSent: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function spawnBurst(x, y, count) {
    var cols = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#FFF4D4'];
    for (var i = 0; i < (count || 26); i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2 + Math.random() * 6;
      state.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2,
        size: 5 + Math.random() * 7,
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

    document.getElementById('gs-m-arch').addEventListener('click', function () {
      startMode('architect');
    });
    document.getElementById('gs-m-sculpt').addEventListener('click', function () {
      startMode('sculptor');
    });
    document.getElementById('gs-mute').addEventListener('click', function () {
      audio.setMuted(!audio.isMuted());
      renderHud();
    });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('gs-fs'));
    }
  }

  function startMode(m) {
    audio.play(SFX.tap, 0.55);
    state.mode = m;
    state.screen = 'play';
    state.lmIdx = 0;
    state.stepIdx = 0;
    state.builtParts = [];
    state.orderIdx = 0;
    state.clay = { height: 0, beard: 0, arms: 0 };
    state.wobbleIdx = -1;
    state.toast = m === 'architect'
      ? 'Read the Fact/Opinion blueprint and snap Gaudí\'s real nature pieces onto Barcelona!'
      : 'Read the visitor\'s request and sculpt Mateo\'s clay statue!';
    renderAll();
  }

  function renderLobby() {
    document.getElementById('gs-stage').innerHTML =
      '<section class="gs-lobby">' +
        '<div class="gs-hero-img"><img src="../../studio/art/u6_g3_gaudi.webp" alt="Gaudí Barcelona Mosaic Studio"></div>' +
        '<div style="display:flex;flex-direction:column;gap:14px">' +
          '<span style="align-self:flex-start;background:#FFF4D4;border:1.5px solid #E4C068;border-radius:999px;padding:4px 12px;font-size:.8rem;font-weight:900;color:#8A5A1E;text-transform:uppercase">Grade 3 · Unit 6 · Look What I Made</span>' +
          '<h1 style="margin:0;font-size:clamp(1.5rem,2.5vw,2.2rem);font-weight:900;line-height:1.15">Build Barcelona &amp; Sculpt the Superstar!</h1>' +
          '<p style="margin:0;font-size:1.02rem;color:var(--muted);font-weight:700;line-height:1.45">Two real creative workshops! Snap Gaudí\'s coral walls, bone balconies, and mosaic lizard onto live landmarks using <b>Fact vs. Opinion</b> clues — or sculpt Mateo\'s statue in Pablo\'s workshop!</p>' +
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
        '<p style="margin:0;font-size:1.1rem;font-weight:800;color:var(--muted)">' + esc(top.t.name) + ' leads with ' + top.xp + ' XP! Every team built something unforgettable.</p>' +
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
      var st = lm.steps[state.stepIdx];
      stage.innerHTML =
        '<section class="gs-shell">' +
          '<div class="gs-canvas-wrap">' +
            '<canvas id="gs-canvas"></canvas>' +
            '<div class="gs-badge">' + esc(lm.name) + ' · Piece ' + (state.stepIdx + 1) + ' / ' + lm.steps.length + '</div>' +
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

      [].forEach.call(stage.querySelectorAll('[data-opt]'), function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-opt'));
          var opt = st.options[idx];
          if (opt.ok) {
            state.wobbleIdx = -1;
            state.builtParts.push(opt.part);
            state.scores[state.activeTeam] += 20;
            state.toast = 'Brilliant FACT! Snapped onto ' + lm.name + ' (+20 XP)!';
            audio.play(SFX.land, 0.78);
            audio.play(SFX.sparkle, 0.65);
            spawnBurst(360, 220, 32);
            state.activeTeam = (state.activeTeam + 1) % 4;
            if (state.stepIdx < lm.steps.length - 1) {
              state.stepIdx++;
              renderPlay();
              renderDock();
            } else if (state.lmIdx < LANDMARKS.length - 1) {
              setTimeout(function () {
                state.lmIdx++;
                state.stepIdx = 0;
                state.builtParts = [];
                state.toast = 'Next UNESCO landmark: ' + LANDMARKS[state.lmIdx].name + '!';
                renderPlay();
                renderDock();
              }, 750);
            } else {
              audio.play(SFX.fanfare, 0.88);
              setTimeout(function () { state.screen = 'podium'; renderAll(); }, 900);
            }
          } else {
            state.wobbleIdx = idx;
            state.toast = opt.hint || 'Try again! Look for a real FACT from Gaudí\'s nature designs.';
            audio.play(SFX.soft, 0.7);
            renderPlay();
          }
        });
      });
    } else {
      var ord = SCULPT_ORDERS[state.orderIdx];
      var hLbl = ['Short', 'Medium (Original)', 'Tall Superstar'][state.clay.height];
      var bLbl = ['No Beard (Clean)', 'Small Chin Beard', 'Long Curly Beard'][state.clay.beard];
      var aLbl = ['Small Arms', 'Normal Arms', 'Big Strong Arms & Hands'][state.clay.arms];

      stage.innerHTML =
        '<section class="gs-shell">' +
          '<div class="gs-canvas-wrap">' +
            '<canvas id="gs-canvas"></canvas>' +
            '<div class="gs-badge">Pablo\'s Clay Workshop · Order ' + (state.orderIdx + 1) + ' / ' + SCULPT_ORDERS.length + '</div>' +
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
              '<button type="button" class="btn green sculpt-btn" id="sc-check"><span>Check Statue!</span><small>Does it match the request?</small></button>' +
            '</div>' +
            '<div class="gs-toast">' + esc(state.toast) + '</div>' +
          '</div>' +
        '</section>';

      document.getElementById('sc-h').addEventListener('click', function () {
        state.clay.height = (state.clay.height + 1) % 3;
        state.clayBounce = 1;
        audio.play(SFX.tap, 0.55);
        renderPlay();
      });
      document.getElementById('sc-b').addEventListener('click', function () {
        state.clay.beard = (state.clay.beard + 1) % 3;
        state.clayBounce = 1;
        audio.play(SFX.tap, 0.55);
        renderPlay();
      });
      document.getElementById('sc-a').addEventListener('click', function () {
        state.clay.arms = (state.clay.arms + 1) % 3;
        state.clayBounce = 1;
        audio.play(SFX.tap, 0.55);
        renderPlay();
      });
      document.getElementById('sc-check').addEventListener('click', function () {
        var t = ord.target;
        if (state.clay.height === t.height && state.clay.beard === t.beard && state.clay.arms === t.arms) {
          state.scores[state.activeTeam] += 25;
          audio.play(SFX.right, 0.8);
          spawnBurst(340, 220, 36);
          state.activeTeam = (state.activeTeam + 1) % 4;
          if (state.orderIdx < SCULPT_ORDERS.length - 1) {
            state.orderIdx++;
            state.toast = 'Spot-on sculpture! +25 XP! Next visitor is here!';
            renderPlay();
            renderDock();
          } else {
            audio.play(SFX.fanfare, 0.88);
            state.screen = 'podium';
            renderAll();
          }
        } else {
          audio.play(SFX.soft, 0.72);
          var hints = [];
          if (state.clay.height !== t.height) hints.push('check the HEIGHT');
          if (state.clay.beard !== t.beard) hints.push('check the BEARD');
          if (state.clay.arms !== t.arms) hints.push('check the ARMS & HANDS');
          state.toast = 'Almost! Re-read the quote and ' + hints.join(' & ') + '!';
          renderPlay();
        }
      });
    }
    bindCanvas();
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

  /* Live Animated HTML5 Canvas Stage (Barcelona Architecture & Clay Workshop) */
  var rafId = 0;
  function bindCanvas() {
    var canvas = document.getElementById('gs-canvas');
    if (!canvas) return;
    if (rafId) cancelAnimationFrame(rafId);
    var ctx = canvas.getContext('2d');

    function drawFrame(now) {
      var rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
        canvas.width = Math.max(320, Math.round(rect.width));
        canvas.height = Math.max(240, Math.round(rect.height));
      }
      var W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      /* Mediterranean Sunlit Sky & Plaza Ground */
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#6BC5FF');
      sky.addColorStop(0.66, '#DDF4FF');
      sky.addColorStop(1, '#F8E3BA');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      /* Warm Golden Sun + Drifting Mediterranean Clouds */
      var sunX = W * 0.86, sunY = H * 0.16;
      var glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 82);
      glow.addColorStop(0, 'rgba(255, 236, 153, 0.95)');
      glow.addColorStop(1, 'rgba(255, 236, 153, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sunX, sunY, 82, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(sunX, sunY, 32 + Math.sin(now / 700) * 2.5, 0, Math.PI * 2); ctx.fill();

      /* Soft Clouds */
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      var drift = (now / 45) % (W + 160);
      [[drift - 80, H * 0.18, 26], [((drift + W * 0.48) % (W + 160)) - 80, H * 0.25, 22]].forEach(function (cl) {
        ctx.beginPath();
        ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2);
        ctx.arc(cl[0] + cl[2] * 0.9, cl[1] - 6, cl[2] * 1.1, 0, Math.PI * 2);
        ctx.arc(cl[0] + cl[2] * 1.9, cl[1], cl[2] * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      /* Rolling Barcelona Hills & Mediterranean Cypresses */
      ctx.fillStyle = '#A8DCA8';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.78);
      ctx.quadraticCurveTo(W * 0.22, H * 0.56, W * 0.5, H * 0.72);
      ctx.quadraticCurveTo(W * 0.8, H * 0.58, W, H * 0.74);
      ctx.lineTo(W, H * 0.78);
      ctx.closePath();
      ctx.fill();

      /* Cypress trees framing left & right */
      [[W * 0.1, H * 0.78, 16, 68], [W * 0.15, H * 0.78, 13, 52], [W * 0.88, H * 0.78, 16, 66], [W * 0.93, H * 0.78, 12, 48]].forEach(function (tr) {
        ctx.fillStyle = '#52796F';
        ctx.beginPath(); ctx.ellipse(tr[0], tr[1] - tr[3] * 0.55, tr[2], tr[3] * 0.52, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6B4226';
        ctx.fillRect(tr[0] - 3, tr[1] - 14, 6, 14);
      });

      /* Sunlit Stone Plaza Courtyard */
      var grd = ctx.createLinearGradient(0, H * 0.78, 0, H);
      grd.addColorStop(0, '#F0D5A8');
      grd.addColorStop(1, '#DFB980');
      ctx.fillStyle = grd;
      ctx.fillRect(0, H * 0.78, W, H * 0.22);
      ctx.fillStyle = '#C99A3B';
      ctx.fillRect(0, H * 0.78, W, 5);
      /* Warm ground drop shadow under building */
      ctx.fillStyle = 'rgba(59,42,26,0.16)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.81, W * 0.3, 14, 0, 0, Math.PI * 2); ctx.fill();

      if (state.mode === 'architect') {
        drawLandmark(ctx, W, H, now);
      } else {
        drawSculpture(ctx, W, H, now);
      }

      /* Mosaic / Clay Sparkle Particles */
      for (var i = state.particles.length - 1; i >= 0; i--) {
        var p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.life -= 0.024;
        if (p.life <= 0) { state.particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(drawFrame);
    }
    rafId = requestAnimationFrame(drawFrame);
  }

  function hasPart(p) { return state.builtParts.indexOf(p) >= 0; }

  function drawLandmark(ctx, W, H, now) {
    var cx = W * 0.5, baseY = H * 0.78;
    var bw = Math.min(W * 0.56, 340), bh = Math.min(H * 0.5, 250);
    var bx = cx - bw / 2, by = baseY - bh;

    /* Blueprint Ghost Outline */
    ctx.save();
    ctx.strokeStyle = 'rgba(15,82,87,0.35)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.restore();

    var lm = LANDMARKS[state.lmIdx].id;
    if (lm === 'batllo') {
      if (hasPart('coral_wall')) {
        var grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
        grad.addColorStop(0, '#4ECDC4');
        grad.addColorStop(0.52, '#78D5E3');
        grad.addColorStop(1, '#FFE082');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#3B2A1A';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx, by + 16);
        ctx.quadraticCurveTo(bx + bw * 0.5, by - 12, bx + bw, by + 16);
        ctx.lineTo(bx + bw, baseY);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        /* Arched Catalan stained-glass doorway & upper windows */
        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath(); ctx.arc(cx, baseY, 26, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B4C7E';
        for (var w = 0; w < 3; w++) {
          var wx = bx + 44 + w * (bw - 88) / 2;
          ctx.beginPath(); ctx.roundRect(wx - 16, by + 36, 32, 44, [16, 16, 4, 4]); ctx.fill(); ctx.stroke();
        }
        /* Shimmering Gaudí mosaic floral tiles */
        var cols = ['#FF5FA2', '#FFB320', '#2FC58A', '#4F9DFF', '#FFFFFF'];
        for (var r = 0; r < 5; r++) {
          for (var c = 0; c < 8; c++) {
            var tx = bx + 20 + c * (bw - 40) / 7;
            var ty = by + 22 + r * (bh - 42) / 4;
            ctx.fillStyle = cols[(r * 3 + c) % cols.length];
            ctx.beginPath();
            ctx.ellipse(tx, ty, 7, 5, (r + c) * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (hasPart('bone_balcony')) {
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = '#3B2A1A';
        ctx.lineWidth = 3;
        for (var j = 0; j < 3; j++) {
          var ox = bx + 34 + j * (bw - 68) / 2;
          ctx.beginPath();
          ctx.ellipse(ox, by + bh * 0.42, 34, 18, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(ox, by + bh * 0.72, 34, 18, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      }
      if (hasPart('wave_roof')) {
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + 6);
        ctx.bezierCurveTo(bx + bw * 0.3, by - 64, bx + bw * 0.7, by - 48, bx + bw + 12, by + 6);
        ctx.closePath();
        var rg = ctx.createLinearGradient(bx, by - 60, bx + bw, by);
        rg.addColorStop(0, '#FF5FA2'); rg.addColorStop(0.5, '#FFB320'); rg.addColorStop(1, '#1F8A8A');
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 3; ctx.stroke();
      }
    } else if (lm === 'guell') {
      if (hasPart('tree_pillars')) {
        ctx.fillStyle = '#B08968';
        ctx.strokeStyle = '#5C4A38'; ctx.lineWidth = 3;
        for (var p = 0; p < 4; p++) {
          var px = bx + 28 + p * (bw - 56) / 3;
          ctx.beginPath();
          ctx.moveTo(px - 14, baseY);
          ctx.lineTo(px - 8, by + 40);
          ctx.lineTo(px + 14, by + 40);
          ctx.lineTo(px + 18, baseY);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#E6CCB2';
        ctx.fillRect(bx - 10, by + 24, bw + 20, 24);
      }
      if (hasPart('snake_bench')) {
        ctx.beginPath();
        ctx.moveTo(bx - 14, by + 26);
        for (var s = 0; s <= 6; s++) {
          ctx.lineTo(bx - 14 + s * (bw + 28) / 6, by + 16 + (s % 2 === 0 ? -12 : 10));
        }
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#4F9DFF';
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#FFB320';
        ctx.stroke();
      }
      if (hasPart('mosaic_lizard')) {
        var lx = cx, ly = baseY - 24;
        ctx.fillStyle = '#1F8A8A';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 62, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFB320';
        for (var d = -40; d <= 40; d += 16) {
          ctx.beginPath(); ctx.arc(lx + d, ly - 2, 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(lx + 42, ly - 8, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2B1D40';
        ctx.beginPath(); ctx.arc(lx + 44, ly - 8, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      if (hasPart('quarry_wall')) {
        ctx.fillStyle = '#F3DFC1';
        ctx.strokeStyle = '#9C7E54'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx, by + 20);
        ctx.bezierCurveTo(bx + bw * 0.25, by - 14, bx + bw * 0.75, by + 34, bx + bw, by + 10);
        ctx.lineTo(bx + bw, baseY);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      if (hasPart('cave_arch')) {
        ctx.fillStyle = '#3B2A1A';
        ctx.beginPath();
        ctx.arc(cx, baseY, 44, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#FFE4A3';
        ctx.beginPath();
        ctx.arc(cx, baseY, 26, Math.PI, 0);
        ctx.fill();
      }
      if (hasPart('mila_chimneys')) {
        ctx.fillStyle = '#DFC39B';
        ctx.strokeStyle = '#6B5335'; ctx.lineWidth = 3;
        for (var k = 0; k < 3; k++) {
          var kx = bx + 60 + k * (bw - 120) / 2;
          ctx.beginPath();
          ctx.roundRect(kx - 16, by - 44, 32, 56, 14);
          ctx.fill(); ctx.stroke();
        }
      }
    }
    void now;
  }

  function drawSculpture(ctx, W, H, now) {
    var cx = W * 0.5, pedY = H * 0.78;
    if (state.clayBounce > 0.01) state.clayBounce *= 0.86;
    var squash = 1 + Math.sin(now / 50) * 0.08 * state.clayBounce;

    /* Sculptor Pedestal */
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(cx - 75, pedY - 26, 150, 26);
    ctx.fillStyle = '#D7CCC8';
    ctx.fillRect(cx - 88, pedY - 36, 176, 14);

    /* Clay Statue Body (Height + Arms + Beard morph live!) */
    var hScale = [0.76, 1.0, 1.24][state.clay.height];
    var armW = [16, 24, 38][state.clay.arms];
    var handR = [10, 14, 24][state.clay.arms];

    ctx.save();
    ctx.translate(cx, pedY - 36);
    ctx.scale(1 / squash, squash);

    var torsoH = 110 * hScale;
    var torsoW = 72;

    /* Legs & Torso */
    ctx.fillStyle = '#D8A47F';
    ctx.strokeStyle = '#6B4226';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-torsoW / 2, -torsoH, torsoW, torsoH, 18);
    ctx.fill(); ctx.stroke();

    /* Arms & Hands */
    ctx.beginPath();
    ctx.roundRect(-torsoW / 2 - armW - 4, -torsoH + 14, armW, torsoH * 0.65, 12);
    ctx.roundRect(torsoW / 2 + 4, -torsoH + 14, armW, torsoH * 0.65, 12);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.arc(-torsoW / 2 - armW / 2 - 4, -torsoH + 14 + torsoH * 0.68, handR, 0, Math.PI * 2);
    ctx.arc(torsoW / 2 + armW / 2 + 4, -torsoH + 14 + torsoH * 0.68, handR, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    /* Head */
    var headY = -torsoH - 36;
    ctx.beginPath();
    ctx.arc(0, headY, 34, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    /* Eyes & Smile */
    ctx.fillStyle = '#3B2A1A';
    ctx.beginPath(); ctx.arc(-11, headY - 6, 4, 0, Math.PI * 2); ctx.arc(11, headY - 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, headY + 4, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    /* Beard (0: none, 1: small, 2: long curly beard!) */
    if (state.clay.beard > 0) {
      ctx.fillStyle = '#8B5A3C';
      var bLen = state.clay.beard === 2 ? 54 : 22;
      ctx.beginPath();
      ctx.moveTo(-26, headY + 8);
      ctx.quadraticCurveTo(-28, headY + 14 + bLen, 0, headY + 18 + bLen);
      ctx.quadraticCurveTo(28, headY + 14 + bLen, 26, headY + 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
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
