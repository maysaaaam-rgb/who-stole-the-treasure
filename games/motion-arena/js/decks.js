/* ==========================================================================
   LANTERN MOTION ARENA 2 — Real Global Readings Units 1-6 + Story Decks
   Grade 3 & Grade 4 (Units 1–6 + The Missing Blue Cup + Free Play Packs)
   ========================================================================== */
(function (root) {
  'use strict';

  const TEAMS = [
    { id: 'ember', name: 'Emberwing',   color: '#ff5fa2', dark: '#c93474', soft: '#ffe4f0', img: '../../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'aqua',  name: 'Aquafind',    color: '#4f9dff', dark: '#256fd1', soft: '#e0efff', img: '../../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'spark', name: 'Sparktail',   color: '#ffb320', dark: '#c98200', soft: '#fff3d1', img: '../../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'flora', name: 'Florasprout', color: '#2fc58a', dark: '#1b9466', soft: '#dcfce7', img: '../../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  const BACKDROPS = {
    lantern:       { name: 'Lantern Colosseum',      img: '../../season2/art/bg_lantern_colosseum.webp', tint: 'rgba(18, 42, 74, 0.22)' },
    egypt:         { name: 'Ancient Egypt',          img: '../../assets/egypt-book/bg_egypt_menu.webp',  tint: 'rgba(42, 22, 6, 0.18)' },
    wonderland:    { name: 'Wonderland Studio',      img: '../../season2/art/bg_floor_arena.webp',       tint: 'rgba(34, 18, 66, 0.22)' },
    u1_workshop:   { name: 'Clara\'s Pixar Workshop',img: '../unit1-studio/art/u1_g3_story_plan.webp',   tint: 'rgba(20, 32, 54, 0.24)' },
    u1_wonderland: { name: 'Wonderland Brain Door',  img: '../unit1-studio/art/u1_g4_wonderland_door.webp', tint: 'rgba(30, 18, 56, 0.22)' }
  };

  /* Verified local 3D .webp / .png paths across the platform (NO emoji as pictures!) */
  const ART_MAP = {
    // Core & Unit 1
    cat: '../../assets/alice-cut/characters/c_cat.webp',
    dog: '../../game-maker/art/c_dog_cheer.webp',
    rabbit: '../../assets/alice-cut/characters/c_rabbit.webp',
    dragon: '../../assets/alice-cut/characters/c_dragon.webp',
    owl: '../../unit2-forest-lessons/art/owl.webp',
    fish: '../../island/art/clean/z2/o_fish.webp',
    bird: '../../island/art/flat/o_bird.webp',
    turtle: '../../island/art/flat/r_turtle.webp',
    frog: '../../island/art/flat/o_frog.webp',
    butterfly: '../../island/art/flat/o_butterfly.webp',
    bear: '../../unit2-forest-lessons/art/bear_awake.webp',
    pizza: '../../unit3-g3-lessons/art/w_pizza.webp',
    carrot: '../../assets/alice-cut/props/prop_carrot.webp',
    book: '../../assets/alice-cut/props/prop_book.webp',
    clock: '../../review-g4-show/art/o_clock.webp',
    key: '../../assets/alice-cut/props/prop_key.webp',
    hat: '../../assets/alice-cut/props/prop_hat_big.webp',
    mushroom: '../../assets/alice-cut/props/prop_mushroom.webp',
    flower: '../../assets/alice-cut/props/prop_flower.webp',
    teacup: '../../assets/alice-cut/props/prop_teacup.webp',
    castle: '../../island/art/flat/h_castle.webp',
    lantern: '../../unit2-g3-lessons/art/lantern.webp',
    compass: '../../island/art/flat/o_compass.webp',
    ship: '../../island/art/z4/w_ship.webp',
    boat: '../../assets/egypt-book/egypt_boat.webp',
    pyramid: '../../assets/egypt-book/egypt_pyramid.webp',
    star: '../../island/art/flat/r_star.webp',
    moon: '../../unit2-g3-lessons/art/moon_full.webp',
    tree: '../../unit2-forest-lessons/art/tree_oak_summer.webp',
    island: '../../island/art/z4/w_island.webp',
    rainbow: '../../island/art/flat/r_rainbow.webp',
    house: '../../island/art/flat/o_house.webp',
    rocket: '../../island/art/clean/z4/o_rocket.webp',
    planet: '../../unit3-g4-lessons/art/w_planet.webp',
    robot: '../../island/art/clean/z1/o_robot.webp',
    bell: '../../assets/alice-cut/props/prop_bell.webp',
    chair: '../../foley-studio/art/prop-chair.webp',
    crown: '../../assets/alice-cut/props/prop_crown_red.webp',
    alice: '../../assets/alice-cut/characters/c_alice.webp',
    hatter: '../../assets/alice-cut/characters/c_hatter.webp',
    guard: '../../assets/egypt-book/egypt_guard.webp',
    cake: '../../assets/alice-cut/props/prop_cake_plate.webp',
    library: '../../week4-g3-daphne/art/p_library.webp',
    gym: '../../week4-g3-daphne/art/p_gym.webp',
    music: '../../week4-g3-daphne/art/p_music_room.webp',
    u1_plan: '../unit1-studio/art/part_plan.webp',
    u1_wheels: '../unit1-studio/art/part_wheels.webp',
    u1_broom: '../unit1-studio/art/part_broom.webp',
    u1_mirror: '../unit1-studio/art/part_mirror.webp',
    u1_bubbles: '../unit1-studio/art/part_bubbles.webp',
    u1_mud: '../unit1-studio/art/part_mud.webp',
    u1_clara: '../unit1-studio/art/u1_g3_story_plan.webp',
    u1_tidy: '../unit1-studio/art/u1_g3_tidy.webp',
    u1_messy: '../unit1-studio/art/u1_g3_messy.webp',
    u1_glitch: '../unit1-studio/art/u1_g3_glitch.webp',
    u1_vision: '../unit1-studio/art/part_vision.webp',
    u1_memory: '../unit1-studio/art/part_memory.webp',
    u1_key: '../unit1-studio/art/part_key.webp',
    u1_potion: '../unit1-studio/art/part_potion.webp',
    u1_sleep: '../unit1-studio/art/part_sleep.webp',
    u1_hammer: '../unit1-studio/art/part_hammer.webp',
    u1_brain: '../unit1-studio/art/u1_g4_brain_awake.webp',
    u1_door: '../unit1-studio/art/u1_g4_wonderland_door.webp',
    // Unit 2 (G3 Chuseok / Mars & G4 Forest)
    u2_moon: '../../unit2-g3-lessons/art/moon_full.webp',
    u2_feast: '../../unit2-g3-lessons/art/feast_table.webp',
    u2_lantern: '../../unit2-g3-lessons/art/lantern.webp',
    u2_potatoes: '../../unit2-g3-lessons/art/pink_potatoes.webp',
    u2_corn: '../../unit2-g3-lessons/art/purple_corn.webp',
    u2_carrots: '../../unit2-g3-lessons/art/purple_carrots.webp',
    u2_mars: '../../unit2-g3-lessons/art/planet_mars.webp',
    u2_spacesuit: '../../unit2-g3-lessons/art/august_spacesuit.webp',
    u2_bear: '../../unit2-forest-lessons/art/bear_sleeping.webp',
    u2_hare: '../../unit2-forest-lessons/art/hare_white.webp',
    u2_wolf: '../../unit2-forest-lessons/art/wolf.webp',
    u2_pine: '../../unit2-forest-lessons/art/tree_pine_snow.webp',
    u2_nest: '../../unit2-forest-lessons/art/nest_eggs.webp',
    u2_swallow: '../../unit2-forest-lessons/art/mother_swallow.webp',
    u2_seed: '../../unit2-forest-lessons/art/seed_gold.webp',
    u2_squirrel: '../../unit2-forest-lessons/art/squirrel.webp',
    // Unit 3 (G3 Money & G4 Arctic)
    u3_bartered: '../../unit3-g3-lessons/art/w_bartered.webp',
    u3_shells: '../../unit3-g3-lessons/art/w_cowrie_shells.webp',
    u3_coin: '../../unit3-g3-lessons/art/w_coin.webp',
    u3_card: '../../unit3-g3-lessons/art/w_credit_card.webp',
    u3_bill: '../../unit3-g3-lessons/art/w_bill.webp',
    u3_cashier: '../../unit3-g3-lessons/art/w_cashier.webp',
    u3_polar: '../../unit3-g4-lessons/art/w_polar_bear.webp',
    u3_ice: '../../unit3-g4-lessons/art/w_ice.webp',
    u3_hole: '../../unit3-g4-lessons/art/w_hole.webp',
    u3_melting: '../../unit3-g4-lessons/art/w_melting.webp',
    u3_rod: '../../unit3-g4-lessons/art/w_fishing_rod.webp',
    u3_crack: '../../unit3-g4-lessons/art/w_crack.webp',
    u3_solar: '../../unit3-g4-lessons/art/w_solar_panel.webp',
    u3_clean_air: '../../unit3-g4-lessons/art/w_clean_air.webp',
    // Unit 4 (G3 Detective & G4 Team Players)
    u4_plan: '../../unit4-g3-lessons/art/o_plan.webp',
    u4_steal: '../../unit4-g3-lessons/art/o_steal.webp',
    u4_lifted: '../../unit4-g3-lessons/art/o_lifted.webp',
    u4_robbery: '../../unit4-g3-lessons/art/o_robbery.webp',
    u4_arrested: '../../unit4-g3-lessons/art/o_arrested.webp',
    u4_painting: '../../unit4-g3-lessons/art/o_mona_frame.webp',
    u4_police: '../../unit4-g3-lessons/art/o_police.webp',
    u4_newspaper: '../../unit4-g3-lessons/art/o_newspaper.webp',
    u4_league: '../../unit4-g4-lessons/art/o_league.webp',
    u4_court: '../../unit4-g4-lessons/art/o_court.webp',
    u4_basket: '../../unit4-g4-lessons/art/o_basket.webp',
    u4_score: '../../unit4-g4-lessons/art/o_score.webp',
    u4_shooting: '../../unit4-g4-lessons/art/o_shooting.webp',
    u4_dancers: '../../unit4-g4-lessons/art/o_dancers.webp',
    u4_orchestra: '../../unit4-g4-lessons/art/o_orchestra.webp',
    u4_team: '../../unit4-g4-lessons/art/o_team_hands.webp',
    // Unit 5 (G3 Let's Go Back & G4 Make Some Noise — Real platform art!)
    u5_timebook: '../../magic-book/art-scenes/o_g3_timebook.png',
    u5_chariot: '../../magic-book/art-scenes/o_g3_chariot.png',
    u5_capsule: '../../magic-book/art-scenes/o_g3_timecapsule.png',
    u5_jannah: '../../magic-book/art-scenes/c_g3_jannah.png',
    u5_oldwoman: '../../magic-book/art-scenes/c_g3_oldwoman.png',
    u5_disc: '../../magic-book/extras/pics/g3_disc.png',
    u5_future: '../../magic-book/extras/pics/g3_future.png',
    u5_newspapers: '../../magic-book/extras/pics/g3_newspapers.png',
    u5_objects: '../../magic-book/extras/pics/g3_objects.png',
    u5_scared: '../../magic-book/extras/pics/g3_scared.png',
    u5_strange: '../../magic-book/extras/pics/g3_strange.png',
    u5_earth: '../../unit2-g3-lessons/art/planet_earth.webp',
    u5_spacecraft: '../../island/art/clean/z4/o_rocket.webp',
    u5_pharaoh: '../../assets/egypt-book/egypt_guard.webp',
    // G4 Unit 5 Make Some Noise
    u5_artist: '../../magic-book/extras/pics/g4_artist.png',
    u5_audience: '../../magic-book/extras/pics/g4_audience.png',
    u5_bends: '../../magic-book/extras/pics/g4_bends.png',
    u5_knees: '../../magic-book/extras/pics/g4_knees.png',
    u5_realistic: '../../magic-book/extras/pics/g4_realistic.png',
    u5_voices: '../../magic-book/extras/pics/g4_voices.png',
    u5_drum: '../../magic-book/art-scenes/o_g4_bigdrum.png',
    u5_props: '../../magic-book/art-scenes/o_g4_soundprops.png',
    u5_coconuts: '../../foley-studio/art/prop-coconuts.webp',
    u5_lettuce: '../../foley-studio/art/prop-lettuce.webp',
    u5_keys: '../../foley-studio/art/prop-keys.webp',
    u5_boots: '../../foley-studio/art/prop-boots.webp',
    u5_metal: '../../foley-studio/art/prop-metal-sheet.webp',
    u5_studio: '../../foley-studio/art/studio-backdrop.webp',
    // Unit 6 (G3 Gaudí Architect & G4 Pablo Statue Sculptor + Little Chef)
    u6_batllo: '../gaudi-studio/art/casa_batllo.webp',
    u6_mila: '../gaudi-studio/art/casa_mila.webp',
    u6_guell: '../gaudi-studio/art/park_guell.webp',
    u6_block: '../gaudi-studio/art/statue_block.webp',
    u6_original: '../gaudi-studio/art/statue_original.webp',
    u6_beard: '../gaudi-studio/art/statue_beard.webp',
    u6_arms: '../gaudi-studio/art/statue_giant_arms.webp',
    // Bonus Story: The Missing Blue Cup (Clay Mystery)
    bc_momo: '../../calm-lessons/clay-cup/art/c_momo.webp',
    bc_bobo: '../../calm-lessons/clay-cup/art/c_bobo.webp',
    bc_fifi: '../../calm-lessons/clay-cup/art/c_fifi.webp',
    bc_pip: '../../calm-lessons/clay-cup/art/c_pip.webp',
    bc_dot: '../../calm-lessons/clay-cup/art/c_dot.webp',
    bc_kiki: '../../calm-lessons/clay-cup/art/c_kiki.webp',
    bc_shelf: '../../calm-lessons/clay-cup/art/shelf.webp',
    bc_crack: '../../calm-lessons/clay-cup/art/crack.webp',
    bc_gold: '../../calm-lessons/clay-cup/art/gold.webp',
    bc_end: '../../calm-lessons/clay-cup/art/end.webp'
  };

  function resolveArt(id) {
    if (ART_MAP[id]) return ART_MAP[id];
    const idx = root.SMART_ART_INDEX;
    if (idx && idx[id] && idx[id][0]) return '../../' + idx[id][0];
    return '';
  }

  /* ------------------------------------------------------------------
     STAGE 3: LANTERN KEEPERS REAL CURRICULUM UNITS (G3 & G4, UNITS 1-6 + STORY)
     ------------------------------------------------------------------ */
  const LANTERN_UNITS = [
    {
      id: 'g3_u6',
      grade: 'G3', unit: 6,
      name: 'G3 Unit 6 · Art & Food (Gaudí & Chef)',
      sub: 'Antoni Gaudí Buildings & Little Chef',
      defaultPlace: 'village',
      words: [
        { id: 'u6_batllo', label: 'Casa Batlló', topic: 'art', confusers: ['u6_mila', 'u6_guell'],
          clue: 'A colourful Gaudí house shaped like a shimmering dragon.',
          sentence: 'Casa Batlló has colourful mosaic tiles like a dragon!' },
        { id: 'u6_mila', label: 'Casa Milà', topic: 'art', confusers: ['u6_batllo', 'u6_guell'],
          clue: 'A wavy stone building designed by Antoni Gaudí with no straight lines.',
          sentence: 'Casa Milà has wavy stone walls inspired by nature.' },
        { id: 'u6_guell', label: 'Park Güell', topic: 'art', confusers: ['u6_batllo', 'u6_mila'],
          clue: 'A bright mosaic park in Barcelona with curving benches and a lizard.',
          sentence: 'Visitors love the colourful mosaic tiles at Park Güell.' },
        { id: 'pizza', label: 'Pizza', topic: 'food', confusers: ['cake', 'carrot'],
          clue: 'A warm round dish baked with cheese and toppings in the kitchen.',
          sentence: 'The little chef bakes a delicious pizza.' },
        { id: 'cake', label: 'Cake', topic: 'food', confusers: ['pizza', 'teacup'],
          clue: 'A sweet dessert baked for birthdays and celebrations.',
          sentence: 'We decorate the sweet cake with fruit.' },
        { id: 'carrot', label: 'Carrot', topic: 'food', confusers: ['pizza', 'cake'],
          clue: 'A crunchy orange vegetable used in soup and salad.',
          sentence: 'The chef chops a fresh orange carrot.' }
      ],
      bridgeSentences: [
        { words: ['Gaudí', 'used', 'shapes', 'from', 'nature'], full: 'Gaudí used shapes from nature.', action: 'sparkle', art: 'u6_batllo' },
        { words: ['The', 'little', 'chef', 'bakes', 'a', 'cake'], full: 'The little chef bakes a cake.', action: 'cheer', art: 'cake' }
      ],
      twoPaths: [
        { q: 'What inspired Antoni Gaudí\'s wavy buildings?', left: { id: 'u6_guell', label: 'Nature' }, right: { id: 'pizza', label: 'Boxes' }, ans: 'left', sentence: 'Gaudí loved curves and shapes from nature!' },
        { q: 'Which one do you bake in a kitchen?', left: { id: 'u6_mila', label: 'Stone Wall' }, right: { id: 'cake', label: 'Sweet Cake' }, ans: 'right', sentence: 'A chef bakes a sweet cake in the kitchen!' }
      ]
    },
    {
      id: 'g4_u6',
      grade: 'G4', unit: 6,
      name: 'G4 Unit 6 · Sculptor & Little Chef',
      sub: 'Pablo\'s Statue Studio & Creative Cooking',
      defaultPlace: 'village',
      words: [
        { id: 'u6_block', label: 'Stone Block', topic: 'art', confusers: ['u6_original', 'u6_beard'],
          clue: 'A big heavy piece of stone before the sculptor starts carving.',
          sentence: 'Pablo starts with a giant block of stone.' },
        { id: 'u6_original', label: 'Statue', topic: 'art', confusers: ['u6_block', 'u6_arms'],
          clue: 'A 3D figure carved carefully from stone or clay by an artist.',
          sentence: 'The sculptor carves a proud statue for the square.' },
        { id: 'u6_beard', label: 'Long Beard', topic: 'art', confusers: ['u6_arms', 'u6_original'],
          clue: 'A curly detail carved on the statue\'s chin.',
          sentence: 'Look at the statue\'s long curly beard!' },
        { id: 'u6_arms', label: 'Giant Arms', topic: 'art', confusers: ['u6_beard', 'u6_block'],
          clue: 'Strong wide arms sculpted to make the statue look brave.',
          sentence: 'The statue has giant strong arms.' },
        { id: 'cake', label: 'Dessert', topic: 'food', confusers: ['pizza', 'teacup'],
          clue: 'A sweet treat served at the end of a special meal.',
          sentence: 'The little chef prepares a creative dessert.' },
        { id: 'teacup', label: 'Teacup', topic: 'food', confusers: ['cake', 'carrot'],
          clue: 'A small cup with a handle for warm tea.',
          sentence: 'Pour the warm tea carefully into the teacup.' }
      ],
      bridgeSentences: [
        { words: ['Pablo', 'carves', 'a', 'stone', 'statue'], full: 'Pablo carves a stone statue.', action: 'sparkle', art: 'u6_original' },
        { words: ['Artists', 'share', 'ideas', 'with', 'everyone'], full: 'Artists share ideas with everyone.', action: 'cheer', art: 'u6_arms' }
      ],
      twoPaths: [
        { q: 'What does a sculptor carve a statue from?', left: { id: 'u6_block', label: 'Stone Block' }, right: { id: 'teacup', label: 'Warm Tea' }, ans: 'left', sentence: 'A sculptor carves a statue from a stone block!' },
        { q: 'Which detail did Pablo carve on the statue?', left: { id: 'u6_arms', label: 'Giant Arms' }, right: { id: 'pizza', label: 'Pepperoni' }, ans: 'left', sentence: 'Pablo carved giant arms on the statue!' }
      ]
    },
    {
      id: 'story_blue_cup',
      grade: 'G3/4', unit: 6,
      name: 'Story · The Missing Blue Cup',
      sub: 'Clay Mystery · Six Friends & Gold Repair',
      defaultPlace: 'beach',
      words: [
        { id: 'bc_pip', label: 'Pip Rabbit', topic: 'friends', confusers: ['bc_momo', 'bc_fifi'],
          clue: 'A cream rabbit with long ears, a red scarf, and long feet.',
          sentence: 'Pip has a red scarf and long feet!' },
        { id: 'bc_momo', label: 'Momo Mouse', topic: 'friends', confusers: ['bc_pip', 'bc_kiki'],
          clue: 'A small grey mouse wearing a red scarf with short feet.',
          sentence: 'Momo made soup in the kitchen.' },
        { id: 'bc_bobo', label: 'Bobo Bear', topic: 'friends', confusers: ['bc_fifi', 'bc_dot'],
          clue: 'A big brown bear with a yellow hat watering garden flowers.',
          sentence: 'Bobo watered flowers in the garden.' },
        { id: 'bc_fifi', label: 'Fifi Fox', topic: 'friends', confusers: ['bc_pip', 'bc_bobo'],
          clue: 'An orange fox with a green scarf painting a plate.',
          sentence: 'Fifi painted a pretty plate at the table.' },
        { id: 'bc_dot', label: 'Dot Duck', topic: 'friends', confusers: ['bc_kiki', 'bc_momo'],
          clue: 'A soft yellow duck with a white scarf sitting by the pond.',
          sentence: 'Dot sat peacefully next to the pond.' },
        { id: 'bc_kiki', label: 'Kiki Cat', topic: 'friends', confusers: ['bc_momo', 'bc_dot'],
          clue: 'A black cat with green eyes and a red hat making a clay fish.',
          sentence: 'Kiki made a little clay fish.' },
        { id: 'bc_gold', label: 'Gold Repair', topic: 'story', confusers: ['bc_crack', 'bc_shelf'],
          clue: 'Pip painted the thin crack with shining gold to fix the blue cup!',
          sentence: 'Pip fixed the blue cup with shining gold!' }
      ],
      bridgeSentences: [
        { words: ['The', 'blue', 'cup', 'was', 'missing'], full: 'The blue cup was missing.', action: 'sparkle', art: 'bc_shelf' },
        { words: ['Pip', 'fixed', 'it', 'with', 'gold'], full: 'Pip fixed it with gold!', action: 'cheer', art: 'bc_gold' }
      ],
      twoPaths: [
        { q: 'Who has a RED scarf AND LONG feet?', left: { id: 'bc_pip', label: 'Pip Rabbit' }, right: { id: 'bc_momo', label: 'Momo Mouse' }, ans: 'left', sentence: 'Pip is the only friend with a red scarf and long feet!' },
        { q: 'How did Pip repair the cracked blue cup?', left: { id: 'bc_crack', label: 'Hid it' }, right: { id: 'bc_gold', label: 'Gold paint' }, ans: 'right', sentence: 'Pip repaired the crack with gleaming gold paint!' }
      ]
    },
    {
      id: 'g3_u5',
      grade: 'G3', unit: 5,
      name: 'G3 Unit 5 · Let\'s Go Back',
      sub: 'The Time Book & Time Capsules (-nt)',
      defaultPlace: 'beach',
      words: [
        { id: 'u5_chariot', label: 'Chariot', topic: 'egypt', confusers: ['u5_pharaoh', 'u5_spacecraft'],
          clue: 'It is a huge wheeled cart in an ancient parade.',
          notClue: 'Cut the one that is NOT from modern space.',
          sentence: 'Jannah saw the huge chariot in the ancient city.' },
        { id: 'u5_timebook', label: 'Time Book', topic: 'egypt', confusers: ['u5_newspapers', 'u5_capsule'],
          clue: 'When Jannah opens it, she travels to the past.',
          notClue: 'Cut the one you CANNOT dig out of the ground.',
          sentence: 'Jannah opened the Time Book and visited ancient Egypt.' },
        { id: 'u5_capsule', label: 'Time Capsule', topic: 'capsule', confusers: ['u5_objects', 'u5_timebook'],
          clue: 'People put letters and objects inside this box for the future.',
          sentence: 'People put a time capsule in the ground for the future.' },
        { id: 'u5_disc', label: 'Gold Disc', topic: 'space', confusers: ['u5_spacecraft', 'u5_earth'],
          clue: 'This round shiny record on Voyager says hello in 55 languages.',
          sentence: 'The gold disc has sounds of the sea, birds, and whales.' },
        { id: 'u5_spacecraft', label: 'Spacecraft', topic: 'space', confusers: ['u5_disc', 'u5_earth'],
          clue: 'Voyager 1 and Voyager 2 are vehicles that travel in space.',
          sentence: 'The spacecraft went into space in 1977.' },
        { id: 'u5_earth', label: 'Earth', topic: 'space', confusers: ['u5_spacecraft', 'u5_future'],
          clue: 'It is the blue and green planet where we all live.',
          sentence: 'The gold disc has photos of people and animals on Earth.' },
        { id: 'u5_newspapers', label: 'Newspapers', topic: 'capsule', confusers: ['u5_objects', 'u5_timebook'],
          clue: 'Printed papers with news found in the 1795 time capsule.',
          sentence: 'The 1795 time capsule had coins and newspapers in it.' },
        { id: 'u5_objects', label: 'Objects', topic: 'capsule', confusers: ['u5_capsule', 'u5_newspapers'],
          clue: 'Everyday things you can see, hold, and put in a box.',
          sentence: 'People put letters, pictures, and objects in time capsules.' },
        { id: 'u5_scared', label: 'Scared', topic: 'feelings', confusers: ['u5_strange', 'u5_oldwoman'],
          clue: 'How Jannah felt when the guards shouted and chased her.',
          sentence: 'Jannah was scared, so she turned and ran.' },
        { id: 'u5_strange', label: 'Strange', topic: 'feelings', confusers: ['u5_scared', 'u5_future'],
          clue: 'Unusual or surprising, like modern pajamas in ancient Egypt.',
          sentence: 'The pharaoh thought Jannah wore strange clothes.' }
      ],
      bridgeSentences: [
        { words: ['Jannah', 'opened', 'the', 'Time', 'Book'], full: 'Jannah opened the Time Book.', action: 'sparkle', art: 'u5_timebook' },
        { words: ['The', 'gold', 'disc', 'says', 'hello'], full: 'The gold disc says hello.', action: 'wave', art: 'u5_disc' },
        { words: ['The', 'old', 'woman', 'was', 'surprised'], full: 'The old woman was surprised.', action: 'cheer', art: 'u5_oldwoman' },
        { words: ['Voyager', 'went', 'into', 'space'], full: 'Voyager went into space.', action: 'fly', art: 'u5_spacecraft' }
      ],
      twoPaths: [
        { q: 'What did ancient Egyptians NOT have yet?', left: { id: 'u5_chariot', label: 'Chariot' }, right: { id: 'u5_oldwoman', label: 'Glasses' }, ans: 'right', sentence: 'Ancient Egyptians did not have eyeglasses yet!' },
        { q: 'What was inside the 1795 time capsule?', left: { id: 'u5_newspapers', label: 'Coins & Newspapers' }, right: { id: 'u5_spacecraft', label: 'Spacecraft' }, ans: 'left', sentence: 'It had coins and newspapers in it!' },
        { q: 'Where are Voyager 1 and Voyager 2 today?', left: { id: 'u5_earth', label: 'Underground' }, right: { id: 'u5_spacecraft', label: 'In space' }, ans: 'right', sentence: 'They are still in space today!' },
        { q: 'Which word ends with the -nt blend?', left: { id: 'u5_future', label: 'Ancient' }, right: { id: 'u5_disc', label: 'Gold Disc' }, ans: 'left', sentence: 'Ancient ends with the -nt blend!' }
      ]
    },
    {
      id: 'g4_u5',
      grade: 'G4', unit: 5,
      name: 'G4 Unit 5 · Make Some Noise',
      sub: 'The Art of Sound & Beethoven\'s 9th (ou)',
      defaultPlace: 'lighthouse',
      words: [
        { id: 'u5_artist', label: 'Foley Artist', topic: 'sound', confusers: ['u5_voices', 'u5_audience'],
          clue: 'A creative person who makes special sound effects for movies.',
          sentence: 'A Foley artist records new sounds that are louder and clearer.' },
        { id: 'u5_coconuts', label: 'Coconuts', topic: 'props', confusers: ['u5_lettuce', 'u5_keys'],
          clue: 'Two pieces banged together make the sound of a horse walking.',
          sentence: 'Two pieces of coconut sound like a horse walking.' },
        { id: 'u5_keys', label: 'Keys', topic: 'props', confusers: ['u5_boots', 'u5_metal'],
          clue: 'Shaking these metal things sounds like a knight marching in armor.',
          sentence: 'Keys can make the sound of a knight marching.' },
        { id: 'u5_lettuce', label: 'Lettuce', topic: 'props', confusers: ['u5_coconuts', 'u5_boots'],
          clue: 'Squeezing this crisp green vegetable makes a soft crunch sound.',
          sentence: 'A head of lettuce can make a soft crunch.' },
        { id: 'u5_metal', label: 'Thin Metal', topic: 'props', confusers: ['u5_keys', 'u5_drum'],
          clue: 'Moving this thin sheet makes the loud sound of thunder.',
          sentence: 'A thin piece of metal makes the sound of thunder.' },
        { id: 'u5_drum', label: 'Big Drum', topic: 'music', confusers: ['u5_audience', 'u5_voices'],
          clue: 'Which orchestra instrument goes boom in Beethoven\'s 9th?',
          sentence: 'Trumpets play loudly and the drums go boom!' },
        { id: 'u5_audience', label: 'Audience', topic: 'music', confusers: ['u5_voices', 'u5_artist'],
          clue: 'The crowd in the theater who clapped, shouted, and cheered.',
          sentence: 'The audience clapped and threw flowers for Beethoven.' },
        { id: 'u5_voices', label: 'Voices', topic: 'music', confusers: ['u5_audience', 'u5_realistic'],
          clue: 'The sounds actors and choir singers make when they speak or sing.',
          sentence: 'Movie crews record the actors\' voices first.' }
      ],
      bridgeSentences: [
        { words: ['Foley', 'artists', 'work', 'in', 'a', 'studio'], full: 'Foley artists work in a studio.', action: 'sparkle', art: 'u5_studio' },
        { words: ['Beethoven', 'lifts', 'his', 'arms', 'high'], full: 'Beethoven lifts his arms high.', action: 'fly', art: 'u5_bends' },
        { words: ['Keys', 'sound', 'like', 'a', 'knight'], full: 'Keys sound like a knight.', action: 'cheer', art: 'u5_keys' }
      ],
      twoPaths: [
        { q: 'What makes a horse walking sound in a Foley studio?', left: { id: 'u5_coconuts', label: 'Coconuts' }, right: { id: 'u5_lettuce', label: 'Lettuce' }, ans: 'left', sentence: 'Two pieces of coconut sound like a horse walking!' },
        { q: 'Which instruments go BOOM in Beethoven\'s 9th?', left: { id: 'u5_voices', label: 'Flutes' }, right: { id: 'u5_drum', label: 'Drums' }, ans: 'right', sentence: 'The drums go boom!' },
        { q: 'Why did the kind singer turn Beethoven around?', left: { id: 'u5_audience', label: 'To see the cheers' }, right: { id: 'u5_knees', label: 'To take a nap' }, ans: 'left', sentence: 'She turned him so he could see the crowd cheering!' }
      ]
    },
    {
      id: 'g3_u4',
      grade: 'G3', unit: 4,
      name: 'G3 Unit 4 · What Happened?',
      sub: 'Detective Academy · Past Tense',
      defaultPlace: 'village',
      words: [
        { id: 'u4_plan', label: 'Plan', topic: 'case', clue: 'An idea of what you will do first, next, and last.', sentence: 'Peruggia had a sneaky plan.' },
        { id: 'u4_steal', label: 'Steal', topic: 'case', clue: 'To take something that does not belong to you.', sentence: 'He wanted to steal the painting.' },
        { id: 'u4_lifted', label: 'Lifted', topic: 'case', clue: 'Took something heavy up off the museum wall.', sentence: 'He lifted the painting off the wall.' },
        { id: 'u4_robbery', label: 'Robbery', topic: 'case', clue: 'When someone steals something valuable from a place.', sentence: 'The robbery was in the newspaper.' },
        { id: 'u4_arrested', label: 'Arrested', topic: 'case', clue: 'When the police catch and take away someone who stole.', sentence: 'In 1913, the police arrested Peruggia.' },
        { id: 'u4_painting', label: 'Painting', topic: 'case', clue: 'The famous Mona Lisa artwork Leonardo painted in 1503.', sentence: 'The police found the painting and brought it home.' }
      ],
      bridgeSentences: [
        { words: ['Leonardo', 'painted', 'the', 'Mona', 'Lisa'], full: 'Leonardo painted the Mona Lisa.', action: 'sparkle', art: 'u4_painting' },
        { words: ['The', 'police', 'found', 'the', 'painting'], full: 'The police found the painting.', action: 'cheer', art: 'u4_police' }
      ],
      twoPaths: [
        { q: 'What is the past tense of FIND?', left: { id: 'u4_painting', label: 'Found' }, right: { id: 'u4_steal', label: 'Finded' }, ans: 'left', sentence: 'In 1913, the police found the painting!' },
        { q: 'Who caught Peruggia in 1913?', left: { id: 'u4_robbery', label: 'A thief' }, right: { id: 'u4_police', label: 'The police' }, ans: 'right', sentence: 'The police arrested Peruggia!' }
      ]
    },
    {
      id: 'g4_u4',
      grade: 'G4', unit: 4,
      name: 'G4 Unit 4 · We Can Do It',
      sub: 'Team Players & Basketball',
      defaultPlace: 'village',
      words: [
        { id: 'u4_league', label: 'League', topic: 'sport', clue: 'A big group of twelve teams that play each other.', sentence: 'Twelve teams play in the league.' },
        { id: 'u4_court', label: 'Court', topic: 'sport', clue: 'The special floor where ten basketball players play.', sentence: 'Ten players are on the court.' },
        { id: 'u4_basket', label: 'Basket', topic: 'sport', clue: 'The hoop and net where players throw the ball.', sentence: 'She throws the ball into the basket.' },
        { id: 'u4_score', label: 'Score', topic: 'sport', clue: 'To earn two or three points for your team.', sentence: 'Our team can score three points!' },
        { id: 'u4_shooting', label: 'Shooting', topic: 'sport', clue: 'Throwing the basketball up toward the hoop.', sentence: 'Chelsea Gray is shooting from far away.' },
        { id: 'u4_orchestra', label: 'Orchestra', topic: 'team', clue: 'A team of musicians playing music together.', sentence: 'The musicians are playing together.' }
      ],
      bridgeSentences: [
        { words: ['Teams', 'work', 'together', 'to', 'score'], full: 'Teams work together to score.', action: 'cheer', art: 'u4_team' },
        { words: ['Ten', 'players', 'are', 'on', 'the', 'court'], full: 'Ten players are on the court.', action: 'sparkle', art: 'u4_court' }
      ],
      twoPaths: [
        { q: 'How many points is a basket from far away?', left: { id: 'u4_score', label: 'Three points' }, right: { id: 'u4_basket', label: 'Four points' }, ans: 'left', sentence: 'A basket from far away is worth three points!' },
        { q: 'How do teams win championships?', left: { id: 'u4_team', label: 'Working together' }, right: { id: 'u4_court', label: 'Playing alone' }, ans: 'left', sentence: 'Working together is part of the game!' }
      ]
    },
    {
      id: 'g3_u3',
      grade: 'G3', unit: 3,
      name: 'G3 Unit 3 · How Much Is It?',
      sub: 'Before Money Was Money',
      defaultPlace: 'mountain',
      words: [
        { id: 'u3_bartered', label: 'Bartered', topic: 'money', clue: 'Swapped a goat for grain without using money.', sentence: 'Long ago, people bartered at the market.' },
        { id: 'u3_shells', label: 'Cowrie Shells', topic: 'money', clue: 'Small sea shells people used as money in 1200 BCE.', sentence: 'Cowrie shells are easier to carry than goats.' },
        { id: 'u3_coin', label: 'First Coin', topic: 'money', clue: 'Round metal money first made in Lydia around 600 BCE.', sentence: 'Coins are made of shiny metal.' },
        { id: 'u3_card', label: 'Credit Card', topic: 'money', clue: 'A small plastic card people use to pay today.', sentence: 'My mom pays with a credit card.' },
        { id: 'u3_bill', label: 'Paper Money', topic: 'money', clue: 'Light paper bills that are easy to carry.', sentence: 'Paper money is easier to carry than metal coins.' },
        { id: 'u3_cashier', label: 'Cashier', topic: 'money', clue: 'The person at the shop who takes your payment.', sentence: 'We ask the cashier: How much is it?' }
      ],
      bridgeSentences: [
        { words: ['Shells', 'are', 'easy', 'to', 'carry'], full: 'Shells are easy to carry.', action: 'sparkle', art: 'u3_shells' },
        { words: ['People', 'bartered', 'long', 'ago'], full: 'People bartered long ago.', action: 'cheer', art: 'u3_bartered' }
      ],
      twoPaths: [
        { q: 'Which money came FIRST in history?', left: { id: 'u3_shells', label: 'Cowrie Shells' }, right: { id: 'u3_coin', label: 'Metal Coins' }, ans: 'left', sentence: 'Shells came first in 1200 BCE!' },
        { q: 'Where were the first true metal coins made?', left: { id: 'u3_coin', label: 'Lydia (Turkey)' }, right: { id: 'u3_card', label: 'On Mars' }, ans: 'left', sentence: 'Lydia is part of modern-day Turkey!' }
      ]
    },
    {
      id: 'g4_u3',
      grade: 'G4', unit: 3,
      name: 'G4 Unit 3 · It Keeps Changing',
      sub: 'The Arctic & The Bear and I',
      defaultPlace: 'mountain',
      words: [
        { id: 'u3_polar', label: 'Polar Bear', topic: 'arctic', clue: 'A huge white animal twice a man\'s size in the Arctic.', sentence: 'The polar bear has thick white fur.' },
        { id: 'u3_melting', label: 'Melting', topic: 'arctic', clue: 'What happens to Arctic ice when winters get warmer.', sentence: 'The Arctic ice is thin and melting.' },
        { id: 'u3_hole', label: 'Fishing Hole', topic: 'arctic', clue: 'An opening in the ice where the man catches fish.', sentence: 'Each morning there were fish at his fishing hole.' },
        { id: 'u3_rod', label: 'Fishing Rod', topic: 'arctic', clue: 'The long pole used to pull fish from icy water.', sentence: 'He catches fish with his fishing rod.' },
        { id: 'u3_solar', label: 'Solar Panel', topic: 'energy', clue: 'It turns warm sunlight into clean electricity.', sentence: 'Solar panels make clean energy!' },
        { id: 'u3_clean_air', label: 'Clean Air', topic: 'energy', clue: 'Fresh sky without dirty factory smoke.', sentence: 'We can plant trees for clean air.' }
      ],
      bridgeSentences: [
        { words: ['The', 'Arctic', 'ice', 'is', 'melting'], full: 'The Arctic ice is melting.', action: 'wave', art: 'u3_melting' },
        { words: ['We', 'can', 'make', 'good', 'changes'], full: 'We can make good changes.', action: 'cheer', art: 'u3_clean_air' }
      ],
      twoPaths: [
        { q: 'Which is a GOOD change for Earth?', left: { id: 'u3_clean_air', label: 'Planting trees' }, right: { id: 'u3_melting', label: 'Melting ice' }, ans: 'left', sentence: 'Planting trees is a good change!' },
        { q: 'What animal lived near the fishing hole?', left: { id: 'u3_polar', label: 'Polar Bear' }, right: { id: 'u3_rod', label: 'Fishing Rod' }, ans: 'left', sentence: 'A giant polar bear lived near the fishing hole!' }
      ]
    },
    {
      id: 'g3_u2',
      grade: 'G3', unit: 2,
      name: 'G3 Unit 2 · Thank You',
      sub: 'Chuseok Moon Feast & First Harvest (-st)',
      defaultPlace: 'forest',
      words: [
        { id: 'u2_moon', label: 'Full Moon', topic: 'chuseok', clue: 'It grows big and round in the night sky at Chuseok.', sentence: 'The moon is big and round tonight.' },
        { id: 'u2_feast', label: 'Harvest Feast', topic: 'chuseok', clue: 'A big happy meal where families say thank you.', sentence: 'There is a big feast for Chuseok!' },
        { id: 'u2_lantern', label: 'Lantern', topic: 'chuseok', clue: 'A glowing light you carry at the autumn festival.', sentence: 'There are three glowing lanterns.' },
        { id: 'u2_potatoes', label: 'Pink Potatoes', topic: 'mars', clue: 'Strange pink vegetables growing on a farm on Mars.', sentence: 'There are pink potatoes on the Mars farm!' },
        { id: 'u2_mars', label: 'Mars', topic: 'mars', clue: 'The red desert planet where children wear space suits.', sentence: 'The strange farm is on Mars!' },
        { id: 'u2_spacesuit', label: 'Space Suit', topic: 'mars', clue: 'You must check this and your air before going outside on Mars.', sentence: 'Check your space suit before you play outside!' }
      ],
      bridgeSentences: [
        { words: ['I', 'am', 'thankful', 'for', 'family'], full: 'I am thankful for family.', action: 'cheer', art: 'u2_feast' },
        { words: ['There', 'are', 'purple', 'carrots'], full: 'There are purple carrots.', action: 'sparkle', art: 'u2_carrots' }
      ],
      twoPaths: [
        { q: 'Where do people wear space suits outside?', left: { id: 'u2_mars', label: 'On Mars' }, right: { id: 'u2_feast', label: 'On Earth' }, ans: 'left', sentence: 'People wear space suits on Mars!' },
        { q: 'Which word ends with the -st sound?', left: { id: 'u2_feast', label: 'Harvest' }, right: { id: 'u2_moon', label: 'Moon' }, ans: 'left', sentence: 'Harvest ends with the -st sound!' }
      ]
    },
    {
      id: 'g4_u2',
      grade: 'G4', unit: 2,
      name: 'G4 Unit 2 · What Lives Here?',
      sub: 'Forest Rangers & The Swallow\'s Gift',
      defaultPlace: 'forest',
      words: [
        { id: 'u2_bear', label: 'Bear', topic: 'forest', clue: 'It eats a lot in autumn so it can sleep all winter.', sentence: 'The bear eats a lot so it can sleep all winter.' },
        { id: 'u2_hare', label: 'White Hare', topic: 'forest', clue: 'It turns white so it can hide in the winter snow.', sentence: 'The hare turns white so it can hide in the snow.' },
        { id: 'u2_pine', label: 'Pine Tree', topic: 'forest', clue: 'It has thin green needles instead of broad leaves.', sentence: 'Pine trees have needles instead of leaves.' },
        { id: 'u2_owl', label: 'Owl', topic: 'forest', clue: 'It has big eyes so it can see clearly at night.', sentence: 'The owl has big eyes so it can see at night.' },
        { id: 'u2_swallow', label: 'Swallow', topic: 'story', clue: 'The kind mother bird who gave Go Ne a gold seed.', sentence: 'The mother swallow gave Go Ne a gold seed.' },
        { id: 'u2_nest', label: 'Nest', topic: 'story', clue: 'The cozy home the swallow built under the roof.', sentence: 'Every spring, a swallow built a nest under the roof.' }
      ],
      bridgeSentences: [
        { words: ['The', 'hare', 'turns', 'white', 'in', 'winter'], full: 'The hare turns white in winter.', action: 'sparkle', art: 'u2_hare' },
        { words: ['Pine', 'trees', 'have', 'green', 'needles'], full: 'Pine trees have green needles.', action: 'cheer', art: 'u2_pine' }
      ],
      twoPaths: [
        { q: 'Why does the hare turn white in winter?', left: { id: 'u2_hare', label: 'To hide in snow' }, right: { id: 'u2_bear', label: 'To swim fast' }, ans: 'left', sentence: 'The hare turns white so it can hide in the snow!' },
        { q: 'What did the mother swallow give Go Ne?', left: { id: 'u2_seed', label: 'A gold seed' }, right: { id: 'u2_wolf', label: 'A big wolf' }, ans: 'left', sentence: 'The swallow gave Go Ne a gold seed!' }
      ]
    },
    {
      id: 'g3_u1',
      grade: 'G3', unit: 1,
      name: 'G3 Unit 1 · Clara\'s Workshop',
      sub: 'Inventions, Sequence & cl-',
      defaultPlace: 'beach',
      words: [
        { id: 'u1_plan', label: 'Plan', topic: 'inv', clue: 'What Clara draws FIRST before building her robot.', sentence: 'First, Clara draws a clever plan.' },
        { id: 'u1_wheels', label: 'Wheels', topic: 'inv', clue: 'Round parts that help heavy machines roll smoothly.', sentence: 'Next, she snaps on rolling wheels.' },
        { id: 'u1_broom', label: 'Broom', topic: 'inv', clue: 'A soft brush part that sweeps messy socks off the floor.', sentence: 'Then, she adds a soft broom to sweep.' },
        { id: 'u1_mirror', label: 'Mirror', topic: 'inv', clue: 'Shiny glass that reflects bright light and shows your face.', sentence: 'The shiny mirror reflects bright light.' },
        { id: 'u1_tidy', label: 'Tidy', topic: 'inv', clue: 'Sparkling clean and neat at the end of Clara\'s story.', sentence: 'Last, her bedroom sparkles clean and tidy!' },
        { id: 'u1_messy', label: 'Problem', topic: 'inv', clue: 'A messy room full of socks that Clara wants to solve.', sentence: 'A messy room is a problem we can solve!' }
      ],
      bridgeSentences: [
        { words: ['First', 'Clara', 'draws', 'a', 'plan'], full: 'First, Clara draws a plan.', action: 'sparkle', art: 'u1_plan' },
        { words: ['Her', 'room', 'is', 'clean', 'and', 'tidy'], full: 'Her room is clean and tidy!', action: 'cheer', art: 'u1_tidy' }
      ],
      twoPaths: [
        { q: 'What does Clara draw FIRST?', left: { id: 'u1_plan', label: 'A Plan' }, right: { id: 'u1_mud', label: 'Mud' }, ans: 'left', sentence: 'First, Clara draws a clever plan!' },
        { q: 'Which word starts with the cl- blend?', left: { id: 'u1_tidy', label: 'Clean' }, right: { id: 'u1_broom', label: 'Broom' }, ans: 'left', sentence: 'Clean starts with the cl- blend!' }
      ]
    },
    {
      id: 'g4_u1',
      grade: 'G4', unit: 1,
      name: 'G4 Unit 1 · Brain & Wonderland',
      sub: 'Reading, Brain Lobes & -er',
      defaultPlace: 'lighthouse',
      words: [
        { id: 'u1_vision', label: 'Visualize', topic: 'brain', clue: 'To picture a movie inside your mind while reading.', sentence: 'When I read, I visualize a movie in my mind!' },
        { id: 'u1_memory', label: 'Memory', topic: 'brain', clue: 'The part of your brain that stores stories and new words.', sentence: 'My memory stores every story and new word.' },
        { id: 'u1_key', label: 'Gold Key', topic: 'alice', clue: 'The tiny shiny object that unlocks Alice\'s Wonderland door.', sentence: 'Alice finds the tiny golden key!' },
        { id: 'u1_potion', label: 'Potion', topic: 'alice', clue: 'A glowing bottle labelled DRINK ME on the glass table.', sentence: 'A glowing potion sits on the glass table.' },
        { id: 'u1_brain', label: 'Brain Lobes', topic: 'brain', clue: 'They wake up and get a workout whenever you read.', sentence: 'Reading gives your brain lobes a workout!' },
        { id: 'u1_door', label: 'Wonderland', topic: 'alice', clue: 'The magical garden behind the tiny locked door.', sentence: 'The golden door opens into Wonderland!' }
      ],
      bridgeSentences: [
        { words: ['Alice', 'finds', 'the', 'gold', 'key'], full: 'Alice finds the gold key.', action: 'sparkle', art: 'u1_key' },
        { words: ['Reading', 'wakes', 'up', 'your', 'brain'], full: 'Reading wakes up your brain!', action: 'cheer', art: 'u1_brain' }
      ],
      twoPaths: [
        { q: 'What unlocks Alice\'s tiny door?', left: { id: 'u1_hammer', label: 'Hammer' }, right: { id: 'u1_key', label: 'Gold Key' }, ans: 'right', sentence: 'The tiny golden key unlocks Wonderland!' },
        { q: 'Which word ends with -er?', left: { id: 'alice', label: 'Reader' }, right: { id: 'u1_sleep', label: 'Sleepy' }, ans: 'left', sentence: 'Reader ends with -er!' }
      ]
    }
  ];

  /* Stage 3 Lantern 4: Act It Out — 8 Real Action Verbs in a Mini Story */
  const ACT_IT_OUT_VERBS = [
    { id: 'climb',  label: 'Climb!',  story: 'Climb the sunny mountain!',      sentence: 'I can climb the mountain!',  cue: 'Move your hands up in turns!' },
    { id: 'row',    label: 'Row!',    story: 'Row the boat across the bay!',   sentence: 'I can row the boat!',        cue: 'Move both arms in big circles!' },
    { id: 'fly',    label: 'Fly!',    story: 'Fly like a bird over the sea!',  sentence: 'I can fly high in the sky!', cue: 'Flap both arms up and down!' },
    { id: 'knock',  label: 'Knock!',  story: 'Knock on the lighthouse door!',  sentence: 'I knock on the door!',       cue: 'Knock near your face: tap, tap!' },
    { id: 'push',   label: 'Push!',   story: 'Push open the big heavy door!',  sentence: 'I push the door open!',      cue: 'Push both hands forward!' },
    { id: 'sleep',  label: 'Sleep!',  story: 'Shh! Sleep peacefully now!',     sentence: 'Shh! It is time to sleep!',  cue: 'Both hands beside your tilted head!' },
    { id: 'jump',   label: 'Jump!',   story: 'Jump over the sparkling wave!',  sentence: 'I can jump very high!',      cue: 'Jump up and land softly!' },
    { id: 'freeze', label: 'Freeze!', story: 'Freeze like a golden statue!',   sentence: 'Freeze! Nobody move!',       cue: 'Stay super still for 2 seconds!' }
  ];

  /* Legacy Free Play Decks (100% preserved so all 4 original modes stay playable!) */
  const SLICE_DECKS = LANTERN_UNITS.map((u) => ({
    id: u.id,
    icon: u.grade,
    name: u.name,
    sub: u.sub,
    backdrop: u.grade === 'G3' ? 'egypt' : 'wonderland',
    words: u.words
  })).concat([
    {
      id: 'animals', icon: 'A1', name: 'Animals & Creatures', sub: 'Grade 3 & 4 A1', backdrop: 'lantern',
      words: [
        { id: 'cat', label: 'Cat', clue: 'A small furry pet that sleeps on a mat.', sentence: 'The friendly cat sleeps on the warm mat.' },
        { id: 'dog', label: 'Dog', clue: 'A happy pet that loves to run and bark.', sentence: 'My happy dog loves to run and jump.' },
        { id: 'rabbit', label: 'Rabbit', clue: 'A white furry animal with long ears.', sentence: 'The white rabbit hops across the garden.' },
        { id: 'dragon', label: 'Dragon', clue: 'A magical creature that flies over Lantern Island.', sentence: 'The brave dragon flies over Lantern Island.' },
        { id: 'owl', label: 'Owl', clue: 'A wise bird that wakes up at night.', sentence: 'The wise owl wakes up at night.' },
        { id: 'fish', label: 'Fish', clue: 'It lives and swims in the blue sea.', sentence: 'The bright fish swims in the blue sea.' },
        { id: 'turtle', label: 'Turtle', clue: 'It walks slowly with a hard shell on its back.', sentence: 'The little turtle walks slowly with its shell.' },
        { id: 'frog', label: 'Frog', clue: 'A green animal that jumps very high.', sentence: 'The green frog jumps very high.' }
      ]
    }
  ]);

  const SORT_PACKS = [
    {
      id: 'u5_g3_sort', icon: 'G3 U5', name: 'G3 Unit 5 · Ancient Egypt vs. Space Capsule', sub: 'Left: Ancient Egypt · Right: Space & Future', backdrop: 'egypt',
      left:  { id: 'left',  label: 'ANCIENT EGYPT', color: '#ffb320', dark: '#b45309', sentenceFrame: 'is from Ancient Egypt!' },
      right: { id: 'right', label: 'TIME CAPSULE',  color: '#4f9dff', dark: '#1d4ed8', sentenceFrame: 'is in the Time Capsules reading!' },
      items: [
        { id: 'u5_chariot', label: 'Chariot', side: 'left' },
        { id: 'u5_timebook', label: 'Time Book', side: 'left' },
        { id: 'u5_oldwoman', label: 'Old Woman', side: 'left' },
        { id: 'u5_pharaoh', label: 'Guard', side: 'left' },
        { id: 'u5_capsule', label: 'Time Capsule', side: 'right' },
        { id: 'u5_disc', label: 'Gold Disc', side: 'right' },
        { id: 'u5_spacecraft', label: 'Spacecraft', side: 'right' },
        { id: 'u5_newspapers', label: 'Newspapers', side: 'right' }
      ]
    },
    {
      id: 'u6_art_food_sort', icon: 'U6', name: 'Unit 6 · Art Studio vs. Kitchen', sub: 'Left: Art & Architecture · Right: Kitchen & Food', backdrop: 'lantern',
      left:  { id: 'left',  label: 'ART STUDIO', color: '#ff5fa2', dark: '#be185d', sentenceFrame: 'belongs in the art studio!' },
      right: { id: 'right', label: 'KITCHEN',    color: '#2fc58a', dark: '#15803d', sentenceFrame: 'belongs in the kitchen!' },
      items: [
        { id: 'u6_batllo', label: 'Casa Batlló', side: 'left' },
        { id: 'u6_mila', label: 'Casa Milà', side: 'left' },
        { id: 'u6_original', label: 'Statue', side: 'left' },
        { id: 'u6_block', label: 'Stone Block', side: 'left' },
        { id: 'pizza', label: 'Pizza', side: 'right' },
        { id: 'cake', label: 'Cake', side: 'right' },
        { id: 'carrot', label: 'Carrot', side: 'right' },
        { id: 'teacup', label: 'Teacup', side: 'right' }
      ]
    },
    {
      id: 'blue_cup_sort', icon: 'STORY', name: 'Missing Blue Cup · Short vs. Long Feet', sub: 'Left: Short Feet · Right: Long Feet', backdrop: 'lantern',
      left:  { id: 'left',  label: 'SHORT FEET', color: '#ffb320', dark: '#b45309', sentenceFrame: 'has short feet!' },
      right: { id: 'right', label: 'LONG FEET',  color: '#39b6e8', dark: '#0e7490', sentenceFrame: 'has long feet!' },
      items: [
        { id: 'bc_momo', label: 'Momo', side: 'left' },
        { id: 'bc_dot', label: 'Dot', side: 'left' },
        { id: 'bc_kiki', label: 'Kiki', side: 'left' },
        { id: 'bc_bobo', label: 'Bobo', side: 'right' },
        { id: 'bc_fifi', label: 'Fifi', side: 'right' },
        { id: 'bc_pip', label: 'Pip', side: 'right' }
      ]
    },
    {
      id: 'animals_vs_things', icon: 'A1', name: 'Animals vs. Magic Objects', sub: 'Left: Animals · Right: Objects', backdrop: 'lantern',
      left:  { id: 'left',  label: 'ANIMALS', color: '#2fc58a', dark: '#15803d', sentenceFrame: 'is an animal!' },
      right: { id: 'right', label: 'OBJECTS', color: '#4f9dff', dark: '#1d4ed8', sentenceFrame: 'is a magic object!' },
      items: [
        { id: 'cat', label: 'Cat', side: 'left' }, { id: 'rabbit', label: 'Rabbit', side: 'left' },
        { id: 'owl', label: 'Owl', side: 'left' }, { id: 'turtle', label: 'Turtle', side: 'left' },
        { id: 'lantern', label: 'Lantern', side: 'right' }, { id: 'compass', label: 'Compass', side: 'right' },
        { id: 'key', label: 'Key', side: 'right' }, { id: 'book', label: 'Book', side: 'right' }
      ]
    }
  ];

  const TILT_DECKS = LANTERN_UNITS.map((u) => ({
    id: u.id + '_tilt', icon: u.grade, name: u.name + ' Gates', sub: u.sub, backdrop: u.grade === 'G3' ? 'egypt' : 'wonderland',
    questions: u.twoPaths
  }));

  const POSE_ACTIONS = [
    { id: 'leftHandUp',  label: 'Left Hand UP!',    command: 'Raise ONLY your own left hand!',  sentence: 'I raise my left hand!',       artId: 'lantern' },
    { id: 'rightHandUp', label: 'Right Hand UP!',   command: 'Raise ONLY your own right hand!', sentence: 'I raise my right hand!',      artId: 'compass' },
    { id: 'bothHandsUp', label: 'Both Hands UP!',   command: 'Raise BOTH hands high!',          sentence: 'I can raise both hands!',     artId: 'star' },
    { id: 'handsOnHead', label: 'Hands on Head!',   command: 'Put both hands on your head!',    sentence: 'I touch my head!',            artId: 'crown' },
    { id: 'leanLeft',    label: 'Lean LEFT!',       command: 'Lean to your own left side!',     sentence: 'I lean to my left!',          artId: 'boat' },
    { id: 'leanRight',   label: 'Lean RIGHT!',      command: 'Lean to your own right side!',    sentence: 'I lean to my right!',         artId: 'ship' }
  ];

  const imgCache = new Map();
  function getImage(url) {
    if (!url) return null;
    if (imgCache.has(url)) return imgCache.get(url);
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
    imgCache.set(url, im);
    return im;
  }

  root.MotionDecks = {
    TEAMS,
    BACKDROPS,
    ART_MAP,
    LANTERN_UNITS,
    ACT_IT_OUT_VERBS,
    SLICE_DECKS,
    SORT_PACKS,
    TILT_DECKS,
    POSE_ACTIONS,
    resolveArt,
    getImage
  };
})(window);
