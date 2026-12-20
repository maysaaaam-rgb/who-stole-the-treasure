/**
 * ENGLISH ADVENTURE ACADEMY — LITTLE CHEF'S KITCHEN RUSH (games/little-chef/app.js)
 *
 * Grade 4 Unit 6 ("That Looks Good", Global Readings 3 pp. 88–103)
 * Real playable kitchen rush (Blooket Café / Overcooked style):
 *   Scan real story order tickets (Marisa, Amy, Carlo, Mikaila Ulmer, Fraser Doherty),
 *   drop exact ingredients into the animated bowl/plate, and ring the Serve Bell!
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
    drop: '../../game-maker/audio/block_drop.mp3',
    pop: '../../game-maker/audio/bubble_pop.mp3',
    bell: '../../magic-book/extras/sounds/g4_bell.mp3',
    right: '../../game-maker/audio/answer_right.mp3',
    soft: '../../game-maker/audio/answer_soft.mp3',
    fanfare: '../../game-maker/audio/win_fanfare.mp3',
    cheer: '../../game-maker/audio/cheer_kids.mp3'
  };

  var audio = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  var ORDERS = [
    {
      chef: 'Amy · Little Chef TV Show (60-Min Challenge)',
      dish: 'The Frozen Tree',
      storyNote: 'Scan fast! Amy built a frosty dessert tower using pineapple ice cream, fresh strawberries, and tangy lemon juice.',
      need: ['pineapple', 'strawberry', 'lemon_juice'],
      hint: 'Check Amy\'s dessert! She used pineapple ice cream, strawberries, and lemon juice (no hot chili or garlic!).',
      pantry: [
        { id: 'pineapple',   name: 'Pineapple Ice Cream', color: '#FFE066' },
        { id: 'strawberry',  name: 'Fresh Strawberries',  color: '#FF4D6D' },
        { id: 'lemon_juice', name: 'Tangy Lemon Juice',   color: '#D9ED92' },
        { id: 'garlic',      name: 'Spicy Garlic Sauce',  color: '#E9ECEF' },
        { id: 'peanut',      name: 'Salty Peanuts',       color: '#C68B59' },
        { id: 'onion',       name: 'Chopped Onions',      color: '#B5838D' }
      ]
    },
    {
      chef: 'Carlo · Little Chef TV Show',
      dish: 'Too Much Chocolate Cake',
      storyNote: 'Scan Carlo\'s recipe! He baked a towering chocolate cake with a rich dark chocolate middle and a creamy white chocolate top.',
      need: ['cocoa_cake', 'dark_choc', 'white_choc'],
      hint: 'Carlo\'s cake is ALL about chocolate: cocoa sponge, dark chocolate middle, and white chocolate top!',
      pantry: [
        { id: 'cocoa_cake', name: 'Cocoa Cake Layers',    color: '#6F4E37' },
        { id: 'dark_choc',  name: 'Dark Chocolate Middle', color: '#3E2723' },
        { id: 'white_choc', name: 'White Chocolate Top',   color: '#FFF8E7' },
        { id: 'pickles',    name: 'Sour Green Pickles',    color: '#52B788' },
        { id: 'mustard',    name: 'Yellow Mustard',        color: '#E9C46A' },
        { id: 'carrots',    name: 'Grated Carrots',        color: '#F4A261' }
      ]
    },
    {
      chef: 'Marisa · 20 Minutes Left Rescue!',
      dish: 'Winning "Lemonade" Dessert',
      storyNote: 'Oh no! Marisa\'s Caramel Tower crashed! Remembering Grandpa\'s advice ("When life gives you lemons, make lemonade!"), she adds more caramel, a pinch of salt, and lemon to WIN!',
      need: ['caramel', 'pinch_salt', 'fresh_lemon'],
      hint: 'Remember Marisa\'s comeback! She turned her broken caramel tower into "Lemonade" using caramel, a pinch of salt, and lemon!',
      pantry: [
        { id: 'caramel',     name: 'Golden Caramel Sauce', color: '#D97706' },
        { id: 'pinch_salt',  name: 'Pinch of Sea Salt',    color: '#E0F2FE' },
        { id: 'fresh_lemon', name: 'Fresh Zesty Lemon',    color: '#FDE047' },
        { id: 'ketchup',     name: 'Tomato Ketchup',       color: '#DC2626' },
        { id: 'broccoli',    name: 'Steamed Broccoli',     color: '#16A34A' },
        { id: 'pepper',      name: 'Black Pepper',         color: '#4B5563' }
      ]
    },
    {
      chef: 'Mikaila Ulmer · Age 4 · Austin, Texas',
      dish: 'Me & the Bees Lemonade',
      storyNote: 'Scan "Too Young to Cook?"! Mikaila used her great-grandmother\'s cookbook recipe: lemons, healthy flaxseed, and sweet local honey to help save honeybees!',
      need: ['lemons', 'flaxseed', 'local_honey'],
      hint: 'Look at Mikaila\'s famous bee-saving recipe: lemons, flaxseed, and local honey!',
      pantry: [
        { id: 'lemons',      name: 'Fresh Pressed Lemons', color: '#FACC15' },
        { id: 'flaxseed',    name: 'Healthy Flaxseed',     color: '#A16207' },
        { id: 'local_honey', name: 'Local Bee Honey',      color: '#F59E0B' },
        { id: 'soda',        name: 'Fizzy Cola Soda',      color: '#451A03' },
        { id: 'vinegar',     name: 'Sour Vinegar',         color: '#CBD5E1' },
        { id: 'butter',      name: 'Melted Butter',        color: '#FEF08A' }
      ]
    },
    {
      chef: 'Fraser Doherty · Age 14 · Edinburgh, Scotland',
      dish: '100% Fruit SuperJam',
      storyNote: 'Scan Fraser\'s experiment! Using his grandmother\'s jam idea, he discovered how to make delicious SuperJam using ripe fruit, grape juice, and ZERO extra sugar!',
      need: ['ripe_berries', 'grape_juice', 'no_sugar'],
      hint: 'Watch out! Fraser\'s SuperJam is healthy because it uses ripe berries, fruit juice, and ZERO extra sugar!',
      pantry: [
        { id: 'ripe_berries', name: 'Ripe Red Berries',     color: '#E11D48' },
        { id: 'grape_juice',  name: 'Sweet Fruit Juice',    color: '#7C3AED' },
        { id: 'no_sugar',     name: 'No Extra Sugar Seal',  color: '#2FC58A' },
        { id: 'white_sugar',  name: 'Mountain of Sugar',    color: '#F8FAFC' },
        { id: 'cheese',       name: 'Cheddar Cheese',       color: '#FB923C' },
        { id: 'soy_sauce',    name: 'Salty Soy Sauce',      color: '#1E293B' }
      ]
    },
    {
      chef: 'Fraser\'s Kindness Mission · Community',
      dish: 'SuperJam Tea Party for Elderly Guests',
      storyNote: 'Final Order! Fraser hosts free SuperJam Tea Parties to help elderly neighbors feel happy and connected. Plate warm tea, jam scones, and community kindness!',
      need: ['warm_tea', 'jam_scones', 'kindness'],
      hint: 'Serve Fraser\'s free tea party for elderly people: warm tea, jam scones, and kindness!',
      pantry: [
        { id: 'warm_tea',   name: 'Warm Tea Pot',         color: '#0D9488' },
        { id: 'jam_scones', name: 'SuperJam Scones',      color: '#F4B860' },
        { id: 'kindness',   name: 'Elderly Guest Invite', color: '#FF5FA2' },
        { id: 'alarm',      name: 'Loud Alarm Clock',     color: '#EF4444' },
        { id: 'ice_cube',   name: 'Giant Ice Block',      color: '#38BDF8' },
        { id: 'cabbage',    name: 'Raw Cabbage',          color: '#4ADE80' }
      ]
    }
  ];

  var state = {
    screen: 'lobby',
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    orderIdx: 0,
    bowl: [],
    toast: 'Scan the order ticket and tap the 3 exact ingredients to mix!',
    foamTimer: 0,
    particles: [],
    xpSent: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function spawnSparkles(x, y) {
    var cols = ['#FF5FA2', '#4F9DFF', '#FFB320', '#2FC58A', '#FFF4D4'];
    for (var i = 0; i < 28; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * 5.5;
      state.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.2, r: 4 + Math.random() * 5, col: cols[i % cols.length], life: 1 });
    }
  }

  function renderHud() {
    var muted = audio.isMuted && audio.isMuted();
    document.getElementById('lc-hud').innerHTML =
      '<div style="display:flex;align-items:center;gap:8px">' +
        '<a class="btn sm" href="../../studio/index.html?unit=g4-u6">← Studio</a>' +
        '<b style="font-size:1.05rem">Little Chef\'s Kitchen Rush · Grade 4 Unit 6</b>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px">' +
        '<span class="tabular" style="background:#FFF4D4;border:1.5px solid #E4C068;border-radius:999px;padding:4px 12px;font-weight:900;font-size:.86rem">Order ' + (state.orderIdx + 1) + ' / ' + ORDERS.length + '</span>' +
        '<button type="button" class="btn sm" id="lc-mute">' + (muted ? 'Sound Off' : 'Sound On') + '</button>' +
        '<button type="button" class="btn sm" id="lc-fs">⛶</button>' +
      '</div>';

    document.getElementById('lc-mute').addEventListener('click', function () {
      audio.setMuted(!audio.isMuted());
      renderHud();
    });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('lc-fs'));
    }
  }

  function startGame() {
    audio.play(SFX.bell, 0.78);
    state.screen = 'play';
    state.orderIdx = 0;
    state.bowl = [];
    state.foamTimer = 0;
    state.toast = 'Scan the order ticket and tap the 3 exact ingredients, then ring Serve!';
    renderAll();
  }

  function renderLobby() {
    document.getElementById('lc-stage').innerHTML =
      '<section class="lc-lobby">' +
        '<div class="lc-hero-img"><img src="../../studio/art/u6_g4_chef.webp" alt="Little Chef Sunny Kitchen"></div>' +
        '<div style="display:flex;flex-direction:column;gap:14px">' +
          '<span style="align-self:flex-start;background:#FFF4D4;border:1.5px solid #E4C068;border-radius:999px;padding:4px 12px;font-size:.8rem;font-weight:900;color:#8A5A1E;text-transform:uppercase">Grade 4 · Unit 6 · That Looks Good</span>' +
          '<h1 style="margin:0;font-size:clamp(1.55rem,2.6vw,2.25rem);font-weight:900;line-height:1.15">Little Chef\'s Kitchen Rush!</h1>' +
          '<p style="margin:0;font-size:1.02rem;color:var(--muted);font-weight:700;line-height:1.45">Step behind the counter! <b>Scan</b> live order tickets from <i>Little Chef</i> &amp; <i>Too Young to Cook?</i> — mix Marisa\'s winning Lemonade, Amy\'s Frozen Tree, Carlo\'s Chocolate Cake, Mikaila\'s Bee Lemonade, and Fraser\'s SuperJam!</p>' +
          '<button type="button" class="btn pink" id="lc-start" style="min-height:58px;font-size:1.14rem">Open the Kitchen &amp; Start Cooking!</button>' +
        '</div>' +
      '</section>';
    document.getElementById('lc-start').addEventListener('click', startGame);
  }

  function renderPodium() {
    var ranked = TEAMS.map(function (t, i) { return { t: t, xp: state.scores[i] }; })
      .sort(function (a, b) { return b.xp - a.xp; });
    var top = ranked[0];
    document.getElementById('lc-stage').innerHTML =
      '<section class="lc-lobby" style="grid-template-columns:1fr;text-align:center;justify-items:center">' +
        '<img src="' + top.t.cheer + '" alt="" style="width:140px;height:140px;object-fit:contain">' +
        '<h1 style="margin:0;font-size:clamp(1.6rem,2.6vw,2.3rem);font-weight:900">Golden Little Chef Champions!</h1>' +
        '<p style="margin:0;font-size:1.1rem;font-weight:800;color:var(--muted)">' + esc(top.t.name) + ' leads with ' + top.xp + ' XP! Every order served fresh &amp; fast!</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
          '<button type="button" class="btn ' + (state.xpSent ? 'green' : 'gold') + '" id="lc-xp">' + (state.xpSent ? 'Class XP Sent!' : 'Send +20 XP to Class Board') + '</button>' +
          '<button type="button" class="btn teal" id="lc-again">Play Kitchen Rush Again</button>' +
        '</div>' +
      '</section>';
    document.getElementById('lc-xp').addEventListener('click', function () {
      if (state.xpSent) return;
      state.xpSent = true;
      audio.play(SFX.cheer, 0.85);
      if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
        root.EAAGameXpInbox.awardActiveClass({
          runId: 'little-chef-' + Date.now(),
          amount: 20,
          reason: 'Little Chef\'s Kitchen Rush (G4 U6)',
          gameTitle: 'Little Chef Kitchen Rush',
          icon: '👨‍🍳'
        });
      }
      renderPodium();
    });
    document.getElementById('lc-again').addEventListener('click', startGame);
  }

  function renderPlay() {
    var ord = ORDERS[state.orderIdx];
    var stage = document.getElementById('lc-stage');
    stage.innerHTML =
      '<section class="lc-shell">' +
        '<div class="lc-left">' +
          '<div class="lc-ticket">' +
            '<small>' + esc(ord.chef) + ' · ' + esc(TEAMS[state.activeTeam].name) + '\'s Shift</small>' +
            '<h2>Order: ' + esc(ord.dish) + '</h2>' +
            '<p>' + esc(ord.storyNote) + '</p>' +
          '</div>' +
          '<div class="lc-canvas-wrap"><canvas id="lc-canvas"></canvas></div>' +
        '</div>' +
        '<div class="lc-right">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<b style="font-size:.94rem;color:var(--muted);text-transform:uppercase">Pantry Shelf (Pick 3 Ingredients)</b>' +
            '<span class="tabular" style="background:#E3F5F2;color:var(--teal-d);border:1.5px solid #86CFC5;border-radius:999px;padding:3px 11px;font-weight:900;font-size:.86rem">In Bowl: ' + state.bowl.length + ' / 3</span>' +
          '</div>' +
          '<div style="background:#FFF8E8;border:2px solid #E4D6BA;border-radius:14px;padding:9px 12px;font-weight:800;font-size:.88rem;color:#8A5A1E">' +
            'Scanning Tip: Look for the <b>exact ingredients</b> inside the order ticket above — skip silly distractors!' +
          '</div>' +
          '<div class="lc-pantry">' +
            ord.pantry.map(function (ing) {
              var inBowl = state.bowl.some(function (b) { return b.id === ing.id; });
              return '<button type="button" class="lc-ing' + (inBowl ? ' in' : '') + '" data-ing="' + esc(ing.id) + '">' +
                '<span class="lc-dot" style="background:' + esc(ing.color) + '"></span>' +
                '<span>' + esc(ing.name) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn" id="lc-clear" style="flex:1">Clear Bowl</button>' +
            '<button type="button" class="btn green" id="lc-serve" style="flex:2;min-height:54px;font-size:1.06rem">Ring Serve Bell!</button>' +
          '</div>' +
          '<div class="lc-toast">' + esc(state.toast) + '</div>' +
        '</div>' +
      '</section>';

    [].forEach.call(stage.querySelectorAll('[data-ing]'), function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ing');
        var idx = -1;
        for (var i = 0; i < state.bowl.length; i++) if (state.bowl[i].id === id) { idx = i; break; }
        if (idx >= 0) {
          state.bowl.splice(idx, 1);
          audio.play(SFX.pop, 0.55);
        } else if (state.bowl.length < 3) {
          var found = ord.pantry.filter(function (p) { return p.id === id; })[0];
          if (found) {
            state.bowl.push(found);
            audio.play(SFX.drop, 0.7);
          }
        }
        renderPlay();
      });
    });

    document.getElementById('lc-clear').addEventListener('click', function () {
      state.bowl = [];
      audio.play(SFX.tap, 0.45);
      renderPlay();
    });

    document.getElementById('lc-serve').addEventListener('click', function () {
      if (state.bowl.length < 3) {
        audio.play(SFX.soft, 0.6);
        state.toast = 'Add all 3 ingredients from the order ticket before ringing the Serve Bell!';
        renderPlay();
        return;
      }
      var picked = state.bowl.map(function (b) { return b.id; });
      var ok = ord.need.every(function (n) { return picked.indexOf(n) >= 0; });
      if (ok) {
        audio.play(SFX.bell, 0.8);
        audio.play(SFX.right, 0.72);
        state.scores[state.activeTeam] += 25;
        spawnSparkles(260, 150);
        state.activeTeam = (state.activeTeam + 1) % 4;
        if (state.orderIdx < ORDERS.length - 1) {
          state.orderIdx++;
          state.bowl = [];
          state.toast = 'Delicious! +25 XP! Fresh order ticket just arrived!';
          renderAll();
        } else {
          audio.play(SFX.fanfare, 0.9);
          state.screen = 'podium';
          renderAll();
        }
      } else {
        audio.play(SFX.soft, 0.75);
        state.foamTimer = 60;
        state.toast = 'Oops, foamy bubble-over! ' + ord.hint;
        renderPlay();
      }
    });

    bindCanvas();
  }

  function renderDock() {
    document.getElementById('lc-dock').innerHTML = TEAMS.map(function (t, i) {
      return '<div class="lc-team' + (state.activeTeam === i ? ' on' : '') + '" style="--tc:' + t.c + ';--td:' + t.d + ';--tb:' + t.b + '" data-t="' + i + '">' +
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

  var raf = 0;
  function bindCanvas() {
    var canvas = document.getElementById('lc-canvas');
    if (!canvas) return;
    if (raf) cancelAnimationFrame(raf);
    var ctx = canvas.getContext('2d');

    function frame(now) {
      var rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
        canvas.width = Math.max(280, Math.round(rect.width));
        canvas.height = Math.max(180, Math.round(rect.height));
      }
      var W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      /* Sunlit Kitchen Window & Warm Backsplash + Wooden Counter */
      ctx.fillStyle = '#FFF9EA';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(228,214,186,0.52)';
      ctx.lineWidth = 1.5;
      for (var gx = 0; gx < W; gx += 42) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H * 0.68); ctx.stroke(); }
      for (var gy = 0; gy < H * 0.68; gy += 42) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      /* Sunlit Kitchen Window on left wall */
      ctx.fillStyle = '#C9EEFF';
      ctx.strokeStyle = '#C99A3B'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(22, 16, 118, 92, 14); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(81, 16); ctx.lineTo(81, 108); ctx.moveTo(22, 62); ctx.lineTo(140, 62); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(54, 42, 14, 0, Math.PI * 2); ctx.fill();

      /* Wooden Wall Shelf with Jars on right wall */
      ctx.fillStyle = '#BC6C25';
      ctx.fillRect(W - 148, 74, 126, 10);
      [['#FFB320', W - 134], ['#FF5FA2', W - 96], ['#2FC58A', W - 58]].forEach(function (jar) {
        ctx.fillStyle = jar[0]; ctx.strokeStyle = '#3B2A1A'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(jar[1], 44, 24, 30, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E4D6BA'; ctx.fillRect(jar[1] + 2, 39, 20, 6);
      });

      var wgrd = ctx.createLinearGradient(0, H * 0.68, 0, H);
      wgrd.addColorStop(0, '#E3A96B'); wgrd.addColorStop(1, '#C68240');
      ctx.fillStyle = wgrd;
      ctx.fillRect(0, H * 0.68, W, H * 0.32);
      ctx.fillStyle = '#9C5A21';
      ctx.fillRect(0, H * 0.68, W, 6);

      /* Serving Plate & Animated Mixing Bowl with Rich Illustrated Dessert Scoops */
      var cx = W * 0.5, cy = H * 0.72;
      ctx.fillStyle = 'rgba(59,42,26,0.18)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 20, 142, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#C99A3B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 134, 26, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      /* Stacked Dessert Layers with Fluffy Scoops & Highlights */
      for (var k = 0; k < state.bowl.length; k++) {
        var b = state.bowl[k];
        var ly = cy - 26 - k * 38 + Math.sin(now / 360 + k) * 2.5;
        var lw = 180 - k * 18;
        ctx.fillStyle = b.color;
        ctx.strokeStyle = '#3B2A1A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx - lw / 2, ly - 26, lw, 36, 18);
        ctx.fill(); ctx.stroke();
        /* Glossy top shine */
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath(); ctx.roundRect(cx - lw / 2 + 14, ly - 22, lw - 28, 9, 5); ctx.fill();
        ctx.fillStyle = '#2B1D40';
        ctx.font = '900 13.5px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.name, cx, ly - 2);
      }

      /* Bowl Front Rim */
      ctx.fillStyle = '#1F8A8A';
      ctx.strokeStyle = '#0F5257';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 98, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      /* Gentle Steam Puffs */
      if (state.bowl.length > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 4;
        for (var s = -1; s <= 1; s++) {
          var sy = cy - 110 - ((now / 18 + s * 30) % 40);
          ctx.beginPath();
          ctx.arc(cx + s * 36, sy, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      /* Funny Foam Bubble-Over on Soft Fail */
      if (state.foamTimer > 0) {
        state.foamTimer--;
        ctx.fillStyle = 'rgba(255, 244, 212, 0.92)';
        for (var f = -3; f <= 3; f++) {
          ctx.beginPath();
          ctx.arc(cx + f * 26, cy - 22 - Math.abs(Math.sin(now / 90 + f)) * 24, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* Sparkles */
      for (var p = state.particles.length - 1; p >= 0; p--) {
        var pt = state.particles[p];
        pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.14; pt.life -= 0.024;
        if (pt.life <= 0) { state.particles.splice(p, 1); continue; }
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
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
