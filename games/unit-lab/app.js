/**
 * ENGLISH ADVENTURE ACADEMY — UNITS 1–5 REAL GAME LAB (games/unit-lab/app.js)
 *
 * Tactile hands-on builder, dress-up, eco-garage, detective clue board,
 * time-capsule packer, biome restorer, market stall & LIVE FOLEY SOUND MIXING DESK
 * covering all 10 review units (G3 U1–U5 & G4 U1–U5).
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
    right: '../../game-maker/audio/answer_right.mp3',
    soft: '../../game-maker/audio/answer_soft.mp3',
    fanfare: '../../game-maker/audio/win_fanfare.mp3',
    cheer: '../../game-maker/audio/cheer_kids.mp3'
  };

  var audio = root.EAAGameHost && root.EAAGameHost.createAudioPool
    ? root.EAAGameHost.createAudioPool({ maxChannels: 6 })
    : { play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };

  var LABS = {
    'g3-u1': {
      title: 'Invention Workshop Builder (G3 U1)',
      cover: '../../assets/shelf/clara-inventor.webp',
      actionLabel: 'Test Invention!',
      rounds: [
        {
          mission: 'Build Clara Doodle\'s Room-Cleaning Machine in sequence: Plan + Rolling Wheels + Soft Broom!',
          need: ['plan', 'wheels', 'broom'],
          hint: 'Clara always draws a PLAN first, then adds WHEELS and a SOFT BROOM to tidy her floor!',
          parts: [
            { id: 'plan',   label: 'Blueprint Plan' },
            { id: 'wheels', label: 'Rolling Wheels' },
            { id: 'broom',  label: 'Soft Sweeping Broom' },
            { id: 'mud',    label: 'Bucket of Mud' },
            { id: 'brick',  label: 'Heavy Brick Pile' },
            { id: 'rain',   label: 'Rain Cloud' }
          ]
        },
        {
          mission: 'Upgrade a Nature-Inspired Robot from "My Good Ideas Book": Solar Wings + Gripping Claw + Mirror Sensor!',
          need: ['wings', 'claw', 'mirror'],
          hint: 'Real inventors copy nature: bird wings, crab gripping claws, and shiny mirror sensors!',
          parts: [
            { id: 'wings',  label: 'Bird-Inspired Wings' },
            { id: 'claw',   label: 'Gripping Grabber Claw' },
            { id: 'mirror', label: 'Shiny Mirror Sensor' },
            { id: 'soup',   label: 'Hot Tomato Soup' },
            { id: 'sock',   label: 'Wet Old Sock' },
            { id: 'chalk',  label: 'Broken Chalk' }
          ]
        }
      ]
    },
    'g3-u2': {
      title: 'Chuseok Dress-Up & Harvest Table (G3 U2)',
      cover: '../../unit2-g3-cooking/art/bg_festival_yard.webp',
      actionLabel: 'Celebrate Harvest!',
      rounds: [
        {
          mission: 'Prepare Korea\'s Chuseok Harvest Festival! Dress in Hanbok + Steam Songpyeon + Thank Ancestors under the Full Moon!',
          need: ['hanbok', 'songpyeon', 'moon'],
          hint: 'For Chuseok, families wear colorful Hanbok cloth, make half-moon Songpyeon cakes, and gather under the full autumn moon!',
          parts: [
            { id: 'hanbok',    label: 'Colorful Silk Hanbok' },
            { id: 'songpyeon', label: 'Half-Moon Songpyeon' },
            { id: 'moon',      label: 'Full Autumn Moon' },
            { id: 'snowman',   label: 'Winter Snowman' },
            { id: 'rocket',    label: 'Toy Submarine' },
            { id: 'sand',      label: 'Beach Surfboard' }
          ]
        },
        {
          mission: 'Grow Ruth & August\'s "First Harvest" inside the Mars Dome: Glass Dome + Fresh Water + Green Crops!',
          need: ['dome', 'water', 'crops'],
          hint: 'On red Mars, Ruth and August need a glowing glass dome, fresh water, and healthy green crops!',
          parts: [
            { id: 'dome',  label: 'Warm Glass Mars Dome' },
            { id: 'water', label: 'Fresh Plant Water' },
            { id: 'crops', label: 'Green Salad Crops' },
            { id: 'ice',   label: 'Freezing Blizzard' },
            { id: 'lava',  label: 'Volcano Lava' },
            { id: 'glue',  label: 'Sticky Glue' }
          ]
        }
      ]
    },
    'g3-u3': {
      title: 'Clean Car Eco-Garage (G3 U3)',
      cover: '../../unit3-g4-lessons/art/bg_clean_city.webp',
      actionLabel: 'Start Clean Engine!',
      rounds: [
        {
          mission: 'Upgrade a smoky old car into a Clean Car! Snap on Solar Roof Panels + Electric Battery + Compressed Air Tank!',
          need: ['solar', 'battery', 'air'],
          hint: 'Clean cars skip dirty smoke and use solar panels, rechargeable batteries, or compressed air!',
          parts: [
            { id: 'solar',   label: 'Solar Roof Panels' },
            { id: 'battery', label: 'Electric Battery Pack' },
            { id: 'air',     label: 'Clean Air-Power Tank' },
            { id: 'smoke',   label: 'Dirty Exhaust Smoke' },
            { id: 'coal',    label: 'Burning Coal Furnace' },
            { id: 'oil',     label: 'Leaky Gasoline Can' }
          ]
        },
        {
          mission: 'Protect the Arctic Sea Ice ("The Bear and I"): Cool Clean Air + Thick Sea Ice + Safe Polar Bear Habitat!',
          need: ['clean_air', 'sea_ice', 'habitat'],
          hint: 'Compare & contrast: Polar bears need cool clean air, thick sea ice, and a safe Arctic habitat!',
          parts: [
            { id: 'clean_air', label: 'Cool Clean Sky' },
            { id: 'sea_ice',   label: 'Thick Arctic Sea Ice' },
            { id: 'habitat',   label: 'Safe Polar Bear Ice' },
            { id: 'smog',      label: 'Thick City Smog' },
            { id: 'traffic',   label: 'Idling Traffic Jam' },
            { id: 'trash',     label: 'Plastic Ocean Trash' }
          ]
        }
      ]
    },
    'g3-u4': {
      title: 'Louvre Clue Board & Boat Rescue (G3 U4)',
      cover: '../../unit4-g3-lessons/art/bg_museum.webp',
      actionLabel: 'Solve the Case!',
      rounds: [
        {
          mission: 'Pin the 3 REAL 1911 Louvre Mystery Clues: Empty Wall Hooks + Missing Mona Lisa + Museum Detective Notebook!',
          need: ['hooks', 'mona', 'notes'],
          hint: 'In "Who Stole the Mona Lisa?", detectives found empty wall hooks, a missing painting, and took careful witness clues!',
          parts: [
            { id: 'hooks',  label: 'Empty Wall Hooks (1911)' },
            { id: 'mona',   label: 'Mona Lisa Clue Card' },
            { id: 'notes',  label: 'Detective Notebook' },
            { id: 'dino',   label: 'T-Rex Fossil Bone' },
            { id: 'spaceship', label: 'Alien Spaceship' },
            { id: 'pizza',  label: 'Pepperoni Pizza' }
          ]
        },
        {
          mission: 'Pack Marcus & Pliny\'s Rescue Boat ("Escape from Pompeii"): Strong Oars + Wet Cloth for Ash + Safe Harbor Map!',
          need: ['oars', 'cloth', 'map'],
          hint: 'As Mt. Vesuvius thundered with ash, families used strong boat oars, wet cloths for breathing, and a safe harbor map!',
          parts: [
            { id: 'oars',  label: 'Strong Wooden Oars' },
            { id: 'cloth', label: 'Wet Cloth Against Ash' },
            { id: 'map',   label: 'Safe Harbor Map' },
            { id: 'skis',  label: 'Snow Skis' },
            { id: 'tv',    label: 'Heavy Television' },
            { id: 'kite',  label: 'Paper Kite' }
          ]
        }
      ]
    },
    'g3-u5': {
      title: 'Golden Time Capsule Packer (G3 U5)',
      cover: '../../magic-book/art/bg_g3_egypt_street.webp',
      actionLabel: 'Seal Time Capsule!',
      rounds: [
        {
          mission: 'Pack Tutankhamun\'s Ancient Egypt Discovery Crate: Golden Mask + Royal Chariot + Hieroglyph Scroll!',
          need: ['mask', 'chariot', 'scroll'],
          hint: 'Archaeologists in Ancient Egypt found royal golden masks, wooden chariots, and hieroglyphic scrolls!',
          parts: [
            { id: 'mask',    label: 'Golden Pharaoh Mask' },
            { id: 'chariot', label: 'Ancient Royal Chariot' },
            { id: 'scroll',  label: 'Hieroglyph Papyrus' },
            { id: 'laptop',  label: 'Modern Wi-Fi Laptop' },
            { id: 'scooter', label: 'Electric Scooter' },
            { id: 'burger',  label: 'Fast-Food Burger' }
          ]
        },
        {
          mission: 'Launch the 1977 Voyager Golden Record Time Capsule into Space: Earth Music Record + World Greetings + Star Map!',
          need: ['record', 'greetings', 'starmap'],
          hint: 'Voyager carried a Golden Record of Earth music, greetings in 55 languages, and a star map!',
          parts: [
            { id: 'record',    label: 'Golden Music Record' },
            { id: 'greetings', label: '55-Language Greetings' },
            { id: 'starmap',   label: 'Solar System Star Map' },
            { id: 'icecream',  label: 'Melting Ice Cream' },
            { id: 'muddy',     label: 'Muddy Sneakers' },
            { id: 'balloon',   label: 'Popped Balloon' }
          ]
        }
      ]
    },
    'g4-u1': {
      title: 'Brain Lobe & Wonderland Lab (G4 U1)',
      cover: '../../assets/shelf/brain-explorers.webp',
      actionLabel: 'Power Up Brain!',
      rounds: [
        {
          mission: 'Wire the Human Brain Teamwork Lab ("The Day the Brain Quit"): Vision Center + Memory Bank + Movement Hub!',
          need: ['vision', 'memory', 'move'],
          hint: 'Every part of the brain works together: seeing (vision), remembering (memory), and moving muscles!',
          parts: [
            { id: 'vision', label: 'Vision & Sight Lobe' },
            { id: 'memory', label: 'Memory & Ideas Bank' },
            { id: 'move',   label: 'Muscle Movement Hub' },
            { id: 'brick',  label: 'Solid Concrete Block' },
            { id: 'sand',   label: 'Dry Desert Sand' },
            { id: 'rust',   label: 'Rusty Padlock' }
          ]
        },
        {
          mission: 'Solve Alice\'s Wonderland Door Puzzle: Tiny Golden Key + "Drink Me" Potion + Curious Thinking!',
          need: ['key', 'potion', 'curious'],
          hint: 'In Wonderland, Alice uses the tiny golden key, the Drink Me bottle, and brave curious problem-solving!',
          parts: [
            { id: 'key',     label: 'Tiny Golden Key' },
            { id: 'potion',  label: '"Drink Me" Bottle' },
            { id: 'curious', label: 'Curious Problem Solving' },
            { id: 'sledge',  label: 'Giant Hammer' },
            { id: 'nap',     label: 'Give Up & Quit' },
            { id: 'mud',     label: 'Muddy Boots' }
          ]
        }
      ]
    },
    'g4-u2': {
      title: 'Two-Forest Ecosystem Restorer (G4 U2)',
      cover: '../../assets/shelf/biome-crafter.webp',
      actionLabel: 'Restore Biome!',
      rounds: [
        {
          mission: 'Restore the Winter Forest Biome ("Two Forests"): Green Evergreen Pines + Hibernating Bear Den + Migrating Swallows!',
          need: ['evergreen', 'bear', 'swallow'],
          hint: 'In winter, evergreens stay green all year, bears hibernate in warm dens, and swallows migrate south!',
          parts: [
            { id: 'evergreen', label: 'Evergreen Pine Trees' },
            { id: 'bear',      label: 'Hibernating Bear Den' },
            { id: 'swallow',   label: 'Migrating Swallows' },
            { id: 'cactus',    label: 'Hot Desert Cactus' },
            { id: 'coral',     label: 'Ocean Coral Reef' },
            { id: 'penguin',   label: 'Antarctic Penguin' }
          ]
        },
        {
          mission: 'Build a Spring Deciduous Forest: Colorful New Leaves + Blooming Flowers + Awake Woodland Animals!',
          need: ['leaves', 'flowers', 'awake'],
          hint: 'Deciduous trees drop leaves in autumn and sprout fresh bright green leaves & flowers in spring!',
          parts: [
            { id: 'leaves',  label: 'Fresh Deciduous Leaves' },
            { id: 'flowers', label: 'Blooming Forest Flowers' },
            { id: 'awake',   label: 'Awake Woodland Cubs' },
            { id: 'glacier', label: 'Solid Ice Glacier' },
            { id: 'volcano', label: 'Erupting Volcano' },
            { id: 'asphalt', label: 'Parking Lot Asphalt' }
          ]
        }
      ]
    },
    'g4-u3': {
      title: 'Time-Travel Money Market Stall (G4 U3)',
      cover: '../../unit3-g3-lessons/art/bg_ancient_market.webp',
      actionLabel: 'Complete Trade!',
      rounds: [
        {
          mission: 'Set up the History of Money Timeline Stall (Oldest → Newest): Direct Barter Goods + Metal Coins + Paper Banknotes!',
          need: ['barter', 'coins', 'bills'],
          hint: 'Money solved trading problems step by step: first direct barter, then metal coins, then light paper bills!',
          parts: [
            { id: 'barter', label: 'Ancient Barter Trade' },
            { id: 'coins',  label: 'Stamped Metal Coins' },
            { id: 'bills',  label: 'Light Paper Banknotes' },
            { id: 'rocks',  label: 'Random Heavy Boulders' },
            { id: 'clouds', label: 'Jar of Fog' },
            { id: 'weeds',  label: 'Backyard Weeds' }
          ]
        },
        {
          mission: 'Solve "The $100 Bill" Kindness Problem: Honest Finding + Checking the Owner + Wise Sharing!',
          need: ['honest', 'owner', 'wise'],
          hint: 'Finding $100 teaches honest thinking: check who lost it and make a wise, kind decision!',
          parts: [
            { id: 'honest', label: 'Honest Thinking' },
            { id: 'owner',  label: 'Look for the Owner' },
            { id: 'wise',   label: 'Wise Saving & Sharing' },
            { id: 'hide',   label: 'Hide It & Run' },
            { id: 'rip',    label: 'Rip the Bill in Half' },
            { id: 'lose',   label: 'Throw It Away' }
          ]
        }
      ]
    },
    'g4-u4': {
      title: 'Backstage Show Rush (G4 U4)',
      cover: '../../unit4-g4-lessons/art/bg_team_stage.webp',
      actionLabel: 'Raise the Curtain!',
      rounds: [
        {
          mission: 'Get the School Play Ready ("On With the Show"): Bright Stage Lights + Painted Backdrops + Teamwork Rehearsal!',
          need: ['lights', 'backdrop', 'teamwork'],
          hint: 'Every great show needs backstage teamwork: lights, painted scenery backdrops, and practicing together!',
          parts: [
            { id: 'lights',   label: 'Warm Stage Spotlights' },
            { id: 'backdrop', label: 'Painted Scenery Backdrop' },
            { id: 'teamwork', label: 'Cast & Crew Teamwork' },
            { id: 'locked',   label: 'Locked Theater Doors' },
            { id: 'broken',   label: 'Unplugged Sound Cable' },
            { id: 'sleep',    label: 'Sleeping Stage Crew' }
          ]
        },
        {
          mission: 'Route "Harry\'s Train" Safely to the Show Platform: Clear Track Switch + Ticket Conductor + On-Time Bell!',
          need: ['switch', 'ticket', 'bell'],
          hint: 'Guide Harry\'s train on time with a clear track switch, friendly conductor, and station bell!',
          parts: [
            { id: 'switch', label: 'Clear Track Switch' },
            { id: 'ticket', label: 'Conductor\'s Whistle' },
            { id: 'bell',   label: 'Station Departure Bell', mp3: '../../magic-book/extras/sounds/g4_bell.mp3' },
            { id: 'flat',   label: 'Flat Bicycle Tire' },
            { id: 'anchor', label: 'Ship Anchor' },
            { id: 'snow',   label: 'Blocked Snowy Track' }
          ]
        }
      ]
    },
    'g4-u5': {
      title: 'LIVE Foley Movie Sound Mixing Desk (G4 U5)',
      cover: '../../magic-book/art/bg_g4_studio.webp',
      actionLabel: 'Record Movie Track!',
      rounds: [
        {
          mission: 'LIVE FOLEY CUE 1: "A brave knight rides a galloping horse through a dark thunderstorm with pouring rain!" (Tap to hear REAL Foley props!)',
          need: ['horse', 'thunder', 'rain'],
          hint: 'Listen to the real studio Foley props! Coconut shells = horse hooves, metal sheet = thunder, rainstick = rain!',
          parts: [
            { id: 'horse',   label: 'Coconut Shells (Horse)',  mp3: '../../magic-book/extras/sounds/g4_coconut_horse.mp3' },
            { id: 'thunder', label: 'Metal Sheet (Thunder)',   mp3: '../../magic-book/extras/sounds/g4_thunder.mp3' },
            { id: 'rain',    label: 'Rainstick (Pouring Rain)', mp3: '../../magic-book/extras/sounds/g4_rain.mp3' },
            { id: 'lettuce', label: 'Crunching Lettuce',       mp3: '../../magic-book/extras/sounds/g4_crunch_lettuce.mp3' },
            { id: 'chair',   label: 'Squeaky Old Chair',       mp3: '../../magic-book/extras/sounds/g4_squeak_chair.mp3' },
            { id: 'whistle', label: 'Referee Whistle',         mp3: '../../magic-book/extras/sounds/g4_whistle.mp3' }
          ]
        },
        {
          mission: 'LIVE FOLEY CUE 2: "The hero unlocks the treasure gate with jingling keys, clashes swords, and the crowd bursts into applause!"',
          need: ['keys', 'swords', 'clap'],
          hint: 'Trigger the 3 real Foley sounds in the scene: jingling keys, clashing swords, and happy clapping!',
          parts: [
            { id: 'keys',   label: 'Jingling Keys',         mp3: '../../magic-book/extras/sounds/g4_keys_jingle.mp3' },
            { id: 'swords', label: 'Metal Swords Clash',    mp3: '../../magic-book/extras/sounds/g4_swords_crash.mp3' },
            { id: 'clap',   label: 'Crowd Applause',        mp3: '../../magic-book/extras/sounds/g4_clapping.mp3' },
            { id: 'drum',   label: 'Marching Snare Drum',   mp3: '../../magic-book/extras/sounds/g4_drum.mp3' },
            { id: 'bell',   label: 'School Desk Bell',      mp3: '../../magic-book/extras/sounds/g4_bell.mp3' },
            { id: 'horse2', label: 'Galloping Coconuts',    mp3: '../../magic-book/extras/sounds/g4_coconut_horse.mp3' }
          ]
        }
      ]
    }
  };

  function getUnitId() {
    var p = new URLSearchParams(root.location.search || '');
    var id = (p.get('unit') || 'g4-u5').toLowerCase();
    return LABS[id] ? id : 'g4-u5';
  }

  var state = {
    unitId: getUnitId(),
    roundIdx: 0,
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    picked: [],
    wobbleId: '',
    toast: 'Read the mission and snap 3 matching pieces onto the workbench!',
    done: false,
    xpSent: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function switchUnit(id) {
    if (!LABS[id]) return;
    state.unitId = id;
    state.roundIdx = 0;
    state.picked = [];
    state.done = false;
    state.wobbleId = '';
    state.toast = 'Read the mission and snap 3 matching pieces onto the workbench!';
    try { root.history.replaceState(null, '', '?unit=' + encodeURIComponent(id)); } catch (e) {}
    renderAll();
  }

  function renderHud() {
    var muted = audio.isMuted && audio.isMuted();
    var opts = Object.keys(LABS).map(function (k) {
      return '<option value="' + esc(k) + '"' + (k === state.unitId ? ' selected' : '') + '>' + esc(LABS[k].title) + '</option>';
    }).join('');
    document.getElementById('ul-hud').innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<a class="btn sm" href="../../studio/index.html?unit=' + encodeURIComponent(state.unitId) + '">← Studio</a>' +
        '<select class="ul-sel" id="ul-sel" aria-label="Choose Unit Lab">' + opts + '</select>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px">' +
        '<button type="button" class="btn sm" id="ul-mute">' + (muted ? 'Sound Off' : 'Sound On') + '</button>' +
        '<button type="button" class="btn sm" id="ul-fs">⛶</button>' +
      '</div>';

    document.getElementById('ul-sel').addEventListener('change', function (e) {
      audio.play(SFX.tap, 0.5);
      switchUnit(e.target.value);
    });
    document.getElementById('ul-mute').addEventListener('click', function () {
      audio.setMuted(!audio.isMuted());
      renderHud();
    });
    if (root.EAAGameHost && root.EAAGameHost.bindFullscreenButton) {
      root.EAAGameHost.bindFullscreenButton(document.getElementById('ul-fs'));
    }
  }

  function renderStage() {
    var lab = LABS[state.unitId];
    var stage = document.getElementById('ul-stage');

    if (state.done) {
      var ranked = TEAMS.map(function (t, i) { return { t: t, xp: state.scores[i] }; })
        .sort(function (a, b) { return b.xp - a.xp; });
      var top = ranked[0];
      stage.innerHTML =
        '<section class="ul-shell" style="grid-template-columns:1fr;text-align:center;justify-items:center;align-content:center">' +
          '<img src="' + top.t.cheer + '" alt="" style="width:136px;height:136px;object-fit:contain">' +
          '<h1 style="margin:0;font-size:clamp(1.6rem,2.6vw,2.2rem);font-weight:900">Mission Accomplished!</h1>' +
          '<p style="margin:0;font-size:1.06rem;font-weight:800;color:var(--muted)">' + esc(lab.title) + ' complete! ' + esc(top.t.name) + ' leads with ' + top.xp + ' XP!</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">' +
            '<button type="button" class="btn ' + (state.xpSent ? 'green' : 'gold') + '" id="ul-xp">' + (state.xpSent ? 'Class XP Sent!' : 'Send +20 XP to Class Board') + '</button>' +
            '<button type="button" class="btn teal" id="ul-replay">Play Again</button>' +
            '<a class="btn pink" href="../../index.html#library">Back to Units 1–6 Map</a>' +
          '</div>' +
        '</section>';
      document.getElementById('ul-xp').addEventListener('click', function () {
        if (state.xpSent) return;
        state.xpSent = true;
        audio.play(SFX.cheer, 0.85);
        if (root.EAAGameXpInbox && root.EAAGameXpInbox.awardActiveClass) {
          root.EAAGameXpInbox.awardActiveClass({
            runId: 'unit-lab-' + state.unitId + '-' + Date.now(),
            amount: 20,
            reason: lab.title,
            gameTitle: 'Units 1–5 Real Game Lab',
            icon: '🛠️'
          });
        }
        renderStage();
      });
      document.getElementById('ul-replay').addEventListener('click', function () { switchUnit(state.unitId); });
      return;
    }

    var rd = lab.rounds[state.roundIdx];
    stage.innerHTML =
      '<section class="ul-shell">' +
        '<div class="ul-visual">' +
          '<img class="ul-bg" src="' + esc(lab.cover) + '" alt="' + esc(lab.title) + '">' +
          '<div class="ul-bench">' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<b style="font-size:.96rem">Active Workbench · Round ' + (state.roundIdx + 1) + ' / ' + lab.rounds.length + '</b>' +
              '<span class="tabular" style="font-weight:900;color:var(--teal-d)">' + state.picked.length + ' / 3 Placed</span>' +
            '</div>' +
            '<div class="ul-slots">' +
              [0, 1, 2].map(function (idx) {
                var item = state.picked[idx];
                return '<div class="ul-slot' + (item ? ' filled' : '') + '">' + (item ? esc(item.label) : ('Slot ' + (idx + 1))) + '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ul-right">' +
          '<div class="ul-mission">' +
            '<small>' + esc(TEAMS[state.activeTeam].name) + '\'s Turn · ' + esc(lab.title) + '</small>' +
            '<h2>' + esc(rd.mission) + '</h2>' +
          '</div>' +
          '<div class="ul-tray">' +
            rd.parts.map(function (pt) {
              var on = state.picked.some(function (x) { return x.id === pt.id; });
              return '<button type="button" class="ul-part' + (on ? ' in' : '') + (state.wobbleId === pt.id ? ' wobble' : '') + '" data-part="' + esc(pt.id) + '">' +
                '<span>' + esc(pt.label) + '</span>' +
                (pt.mp3 ? '<small style="color:var(--teal);font-weight:900">♪</small>' : '') +
              '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn" id="ul-clear" style="flex:1">Clear Slots</button>' +
            '<button type="button" class="btn green" id="ul-check" style="flex:2;min-height:52px;font-size:1.02rem">' + esc(lab.actionLabel) + '</button>' +
          '</div>' +
          '<div class="ul-toast">' + esc(state.toast) + '</div>' +
        '</div>' +
      '</section>';

    [].forEach.call(stage.querySelectorAll('[data-part]'), function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-part');
        var found = rd.parts.filter(function (p) { return p.id === pid; })[0];
        if (!found) return;
        if (found.mp3) audio.play(found.mp3, 0.85);
        else audio.play(SFX.land, 0.65);

        var idx = -1;
        for (var i = 0; i < state.picked.length; i++) if (state.picked[i].id === pid) { idx = i; break; }
        if (idx >= 0) state.picked.splice(idx, 1);
        else if (state.picked.length < 3) state.picked.push(found);
        state.wobbleId = '';
        renderStage();
      });
    });

    document.getElementById('ul-clear').addEventListener('click', function () {
      state.picked = [];
      audio.play(SFX.tap, 0.45);
      renderStage();
    });

    document.getElementById('ul-check').addEventListener('click', function () {
      if (state.picked.length < 3) {
        audio.play(SFX.soft, 0.6);
        state.toast = 'Place 3 matching pieces on the workbench first!';
        renderStage();
        return;
      }
      var ids = state.picked.map(function (x) { return x.id; });
      var ok = rd.need.every(function (n) { return ids.indexOf(n) >= 0; });
      if (ok) {
        audio.play(SFX.right, 0.8);
        state.scores[state.activeTeam] += 25;
        state.activeTeam = (state.activeTeam + 1) % 4;
        if (state.roundIdx < lab.rounds.length - 1) {
          state.roundIdx++;
          state.picked = [];
          state.toast = 'Awesome build! +25 XP! Ready for Round ' + (state.roundIdx + 1) + '!';
          renderAll();
        } else {
          audio.play(SFX.fanfare, 0.9);
          state.done = true;
          renderAll();
        }
      } else {
        audio.play(SFX.soft, 0.72);
        state.toast = 'Almost! ' + rd.hint;
        renderStage();
      }
    });
  }

  function renderDock() {
    document.getElementById('ul-dock').innerHTML = TEAMS.map(function (t, i) {
      return '<div class="ul-team' + (state.activeTeam === i ? ' on' : '') + '" style="--tc:' + t.c + ';--td:' + t.d + ';--tb:' + t.b + '" data-t="' + i + '">' +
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

  function renderAll() {
    renderHud();
    renderStage();
    renderDock();
  }

  renderAll();
})(window);
