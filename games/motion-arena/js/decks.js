/* ==========================================================================
   LANTERN MOTION ARENA — Real Pixar-3D Curriculum Decks & Sort Packs
   Grade 3 (Ancient Egypt / Lantern Island) & Grade 4 (Wonderland / Unit 5)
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
    lantern:    { name: 'Lantern Colosseum', img: '../../season2/art/bg_lantern_colosseum.webp', tint: 'rgba(18, 42, 74, 0.22)' },
    egypt:      { name: 'Ancient Egypt',     img: '../../assets/egypt-book/bg_egypt_menu.webp',  tint: 'rgba(42, 22, 6, 0.18)' },
    wonderland: { name: 'Wonderland Studio', img: '../../season2/art/bg_floor_arena.webp',       tint: 'rgba(34, 18, 66, 0.22)' }
  };

  /* Verified local Pixar-3D .webp paths from SMART_ART_INDEX & repo assets */
  const ART_MAP = {
    cat:       '../../assets/alice-cut/characters/c_cat.webp',
    dog:       '../../game-maker/art/c_dog_cheer.webp',
    rabbit:    '../../assets/alice-cut/characters/c_rabbit.webp',
    dragon:    '../../assets/alice-cut/characters/c_dragon.webp',
    owl:       '../../unit2-forest-lessons/art/owl.webp',
    fish:      '../../island/art/clean/z2/o_fish.webp',
    bird:      '../../island/art/flat/o_bird.webp',
    turtle:    '../../island/art/flat/r_turtle.webp',
    frog:      '../../island/art/flat/o_frog.webp',
    butterfly: '../../island/art/flat/o_butterfly.webp',
    bear:      '../../unit3-g3-arctic-words/art/c_bear.webp',
    pizza:     '../../unit3-g3-lessons/art/w_pizza.webp',
    carrot:    '../../assets/alice-cut/props/prop_carrot.webp',
    book:      '../../assets/alice-cut/props/prop_book.webp',
    clock:     '../../review-g4-show/art/o_clock.webp',
    key:       '../../assets/alice-cut/props/prop_key.webp',
    hat:       '../../assets/alice-cut/props/prop_hat_big.webp',
    mushroom:  '../../assets/alice-cut/props/prop_mushroom.webp',
    flower:    '../../assets/alice-cut/props/prop_flower.webp',
    teacup:    '../../assets/alice-cut/props/prop_teacup.webp',
    castle:    '../../island/art/flat/h_castle.webp',
    lantern:   '../../island/art/flat/o_lantern.webp',
    compass:   '../../island/art/flat/o_compass.webp',
    ship:      '../../island/art/z4/w_ship.webp',
    boat:      '../../assets/egypt-book/egypt_boat.webp',
    pyramid:   '../../assets/egypt-book/egypt_pyramid.webp',
    star:      '../../island/art/flat/r_star.webp',
    moon:      '../../island/art/z2/w_moon.webp',
    tree:      '../../island/art/clean/world/forest/o_tree_big.webp',
    island:    '../../island/art/z4/w_island.webp',
    rainbow:   '../../island/art/flat/r_rainbow.webp',
    house:     '../../island/art/flat/o_house.webp',
    rocket:    '../../island/art/clean/z4/o_rocket.webp',
    planet:    '../../unit3-g4-lessons/art/w_planet.webp',
    robot:     '../../island/art/clean/z1/o_robot.webp',
    bell:      '../../assets/alice-cut/props/prop_bell.webp',
    chair:     '../../island/art/flat/f_chair.webp',
    crown:     '../../assets/alice-cut/props/prop_crown_red.webp',
    alice:     '../../assets/alice-cut/characters/c_alice.webp',
    hatter:    '../../assets/alice-cut/characters/c_hatter.webp',
    guard:     '../../assets/egypt-book/egypt_guard.webp',
    cake:      '../../assets/alice-cut/props/prop_cake_plate.webp',
    library:   '../../week4-g3-daphne/art/p_library.webp',
    gym:       '../../week4-g3-daphne/art/p_gym.webp',
    music:     '../../week4-g3-daphne/art/p_music_room.webp'
  };

  function resolveArt(id) {
    if (ART_MAP[id]) return ART_MAP[id];
    const idx = root.SMART_ART_INDEX;
    if (idx && idx[id] && idx[id][0]) return '../../' + idx[id][0];
    return '';
  }

  /* Mode 1 (Hand-Slice Frenzy) Vocabulary & Question Words Decks */
  const SLICE_DECKS = [
    {
      id: 'animals',
      icon: '🐾',
      name: 'Animals & Creatures',
      sub: 'Grade 3 & 4 A1',
      backdrop: 'lantern',
      words: [
        { id: 'cat',       label: 'Cat',       emoji: '🐱', sentence: 'The friendly cat sleeps on the warm mat.' },
        { id: 'dog',       label: 'Dog',       emoji: '🐶', sentence: 'My happy dog loves to run and jump.' },
        { id: 'rabbit',    label: 'Rabbit',    emoji: '🐰', sentence: 'The white rabbit hops across the garden.' },
        { id: 'dragon',    label: 'Dragon',    emoji: '🐉', sentence: 'The brave dragon flies over Lantern Island.' },
        { id: 'owl',       label: 'Owl',       emoji: '🦉', sentence: 'The wise owl wakes up at night.' },
        { id: 'fish',      label: 'Fish',      emoji: '🐟', sentence: 'The bright fish swims in the blue sea.' },
        { id: 'turtle',    label: 'Turtle',    emoji: '🐢', sentence: 'The little turtle walks slowly with its shell.' },
        { id: 'frog',      label: 'Frog',      emoji: '🐸', sentence: 'The green frog jumps very high.' },
        { id: 'butterfly', label: 'Butterfly', emoji: '🦋', sentence: 'A colourful butterfly flies over the flowers.' },
        { id: 'bear',      label: 'Bear',      emoji: '🐻', sentence: 'The big polar bear walks on the white ice.' }
      ]
    },
    {
      id: 'egypt',
      icon: '🏺',
      name: 'Ancient Egypt & Island',
      sub: 'Grade 3 World',
      backdrop: 'egypt',
      words: [
        { id: 'pyramid', label: 'Pyramid', emoji: '🔺', sentence: 'The golden pyramid stands in Ancient Egypt.' },
        { id: 'boat',    label: 'Boat',    emoji: '⛵', sentence: 'The wooden boat sails down the Nile River.' },
        { id: 'crown',   label: 'Crown',   emoji: '👑', sentence: 'The pharaoh wears a shiny golden crown.' },
        { id: 'lantern', label: 'Lantern', emoji: '🏮', sentence: 'Our magic lantern glows in the dark.' },
        { id: 'compass', label: 'Compass', emoji: '🧭', sentence: 'The golden compass points north.' },
        { id: 'book',    label: 'Book',    emoji: '📖', sentence: 'I open the Time Book to read a story.' },
        { id: 'key',     label: 'Key',     emoji: '🔑', sentence: 'This secret key opens the treasure vault.' },
        { id: 'star',    label: 'Star',    emoji: '⭐', sentence: 'A bright gold star shines in the desert sky.' },
        { id: 'ship',    label: 'Ship',    emoji: '🚢', sentence: 'The adventure ship sails to Lantern Island.' },
        { id: 'guard',   label: 'Guard',   emoji: '🛡️', sentence: 'The brave palace guard protects the pyramid.' }
      ]
    },
    {
      id: 'wonderland',
      icon: '🎩',
      name: 'Wonderland Adventure',
      sub: 'Grade 4 World',
      backdrop: 'wonderland',
      words: [
        { id: 'alice',    label: 'Alice',    emoji: '👧', sentence: 'Alice steps through the magic mirror portal.' },
        { id: 'rabbit',   label: 'Rabbit',   emoji: '🐰', sentence: 'The White Rabbit checks his pocket watch!' },
        { id: 'hat',      label: 'Hat',      emoji: '🎩', sentence: 'The Hatter wears a tall green hat.' },
        { id: 'teacup',   label: 'Teacup',   emoji: '☕', sentence: 'Pour warm tea into the tiny teacup.' },
        { id: 'mushroom', label: 'Mushroom', emoji: '🍄', sentence: 'A tall red mushroom grows in Wonderland.' },
        { id: 'clock',    label: 'Clock',    emoji: '🕰️', sentence: 'The clock ticks loudly before the show.' },
        { id: 'castle',   label: 'Castle',   emoji: '🏰', sentence: 'The Queen lives inside the grand castle.' },
        { id: 'flower',   label: 'Flower',   emoji: '🌸', sentence: 'A bright pink flower blooms in the garden.' },
        { id: 'bell',     label: 'Bell',     emoji: '🔔', sentence: 'Ring the golden bell to start the concert!' },
        { id: 'cake',     label: 'Cake',     emoji: '🎂', sentence: 'We share sweet cake at the tea party.' }
      ]
    },
    {
      id: 'qwords',
      icon: '❓',
      name: 'Question Words Sprint',
      sub: 'What · Where · Who · When',
      backdrop: 'lantern',
      isQuestionMode: true,
      words: [
        { id: 'library', label: 'In the library', emoji: '📚', prompt: 'WHERE do we read quiet books?',     sentence: 'We read quiet books in the library.' },
        { id: 'gym',     label: 'In the gym',     emoji: '🏀', prompt: 'WHERE do we play basketball?',      sentence: 'We play basketball in the gym.' },
        { id: 'alice',   label: 'Alice',          emoji: '👧', prompt: 'WHO goes to Wonderland?',           sentence: 'Alice goes to Wonderland.' },
        { id: 'owl',     label: 'The wise owl',   emoji: '🦉', prompt: 'WHO wakes up at night?',            sentence: 'The wise owl wakes up at night.' },
        { id: 'pizza',   label: 'Cheese pizza',   emoji: '🍕', prompt: 'WHAT do we eat for dinner?',        sentence: 'We eat warm cheese pizza for dinner.' },
        { id: 'rocket',  label: 'A space rocket', emoji: '🚀', prompt: 'WHAT flies to the moon?',           sentence: 'A space rocket flies to the moon.' },
        { id: 'moon',    label: 'At night',       emoji: '🌙', prompt: 'WHEN do the stars shine?',          sentence: 'The stars shine brightly at night.' },
        { id: 'castle',  label: 'At the castle',  emoji: '🏰', prompt: 'WHERE does the Queen live?',        sentence: 'The Queen lives at the castle.' }
      ]
    }
  ];

  /* Mode 2 (Magic Catch & Sort) Two-Portal Classification Packs */
  const SORT_PACKS = [
    {
      id: 'animals_vs_things',
      icon: '🐾',
      name: 'Animals vs. Magic Objects',
      sub: 'Left: Animals · Right: Objects',
      backdrop: 'lantern',
      left:  { id: 'left',  label: 'ANIMALS', emoji: '🐾', color: '#2fc58a', dark: '#15803d', sentenceFrame: 'is an animal!' },
      right: { id: 'right', label: 'OBJECTS', emoji: '🗝️', color: '#4f9dff', dark: '#1d4ed8', sentenceFrame: 'is a magic object!' },
      items: [
        { id: 'cat', label: 'Cat', emoji: '🐱', side: 'left' },
        { id: 'rabbit', label: 'Rabbit', emoji: '🐰', side: 'left' },
        { id: 'owl', label: 'Owl', emoji: '🦉', side: 'left' },
        { id: 'turtle', label: 'Turtle', emoji: '🐢', side: 'left' },
        { id: 'frog', label: 'Frog', emoji: '🐸', side: 'left' },
        { id: 'butterfly', label: 'Butterfly', emoji: '🦋', side: 'left' },
        { id: 'lantern', label: 'Lantern', emoji: '🏮', side: 'right' },
        { id: 'compass', label: 'Compass', emoji: '🧭', side: 'right' },
        { id: 'key', label: 'Key', emoji: '🔑', side: 'right' },
        { id: 'book', label: 'Book', emoji: '📖', side: 'right' },
        { id: 'crown', label: 'Crown', emoji: '👑', side: 'right' },
        { id: 'clock', label: 'Clock', emoji: '🕰️', side: 'right' }
      ]
    },
    {
      id: 'who_vs_where',
      icon: '❓',
      name: 'WHO (People/Creatures) vs. WHERE (Places)',
      sub: 'Question Words Mastery',
      backdrop: 'egypt',
      left:  { id: 'left',  label: 'WHO?',   emoji: '👤', color: '#ff5fa2', dark: '#be185d', sentenceFrame: 'answers WHO!' },
      right: { id: 'right', label: 'WHERE?', emoji: '🗺️', color: '#ffb320', dark: '#b45309', sentenceFrame: 'answers WHERE!' },
      items: [
        { id: 'alice', label: 'Alice', emoji: '👧', side: 'left' },
        { id: 'hatter', label: 'The Hatter', emoji: '🎩', side: 'left' },
        { id: 'guard', label: 'Palace Guard', emoji: '🛡️', side: 'left' },
        { id: 'robot', label: 'Helper Robot', emoji: '🤖', side: 'left' },
        { id: 'dragon', label: 'Dragon', emoji: '🐉', side: 'left' },
        { id: 'dog', label: 'Puppy', emoji: '🐶', side: 'left' },
        { id: 'castle', label: 'Castle', emoji: '🏰', side: 'right' },
        { id: 'pyramid', label: 'Pyramid', emoji: '🔺', side: 'right' },
        { id: 'island', label: 'Island', emoji: '🏝️', side: 'right' },
        { id: 'library', label: 'Library', emoji: '📚', side: 'right' },
        { id: 'gym', label: 'School Gym', emoji: '🏀', side: 'right' },
        { id: 'house', label: 'House', emoji: '🏠', side: 'right' }
      ]
    },
    {
      id: 'food_vs_nature',
      icon: '🍕',
      name: 'Food & Treats vs. Sky & Nature',
      sub: 'Grade 3 & 4 Vocabulary',
      backdrop: 'wonderland',
      left:  { id: 'left',  label: 'FOOD',   emoji: '🍕', color: '#ff5fa2', dark: '#be185d', sentenceFrame: 'is delicious food!' },
      right: { id: 'right', label: 'NATURE', emoji: '🌈', color: '#2fc58a', dark: '#15803d', sentenceFrame: 'is in nature!' },
      items: [
        { id: 'pizza', label: 'Pizza', emoji: '🍕', side: 'left' },
        { id: 'cake', label: 'Cake', emoji: '🎂', side: 'left' },
        { id: 'carrot', label: 'Carrot', emoji: '🥕', side: 'left' },
        { id: 'teacup', label: 'Tea', emoji: '☕', side: 'left' },
        { id: 'fish', label: 'Fish', emoji: '🐟', side: 'left' },
        { id: 'mushroom', label: 'Mushroom', emoji: '🍄', side: 'left' },
        { id: 'flower', label: 'Flower', emoji: '🌸', side: 'right' },
        { id: 'tree', label: 'Tree', emoji: '🌳', side: 'right' },
        { id: 'rainbow', label: 'Rainbow', emoji: '🌈', side: 'right' },
        { id: 'star', label: 'Star', emoji: '⭐', side: 'right' },
        { id: 'moon', label: 'Moon', emoji: '🌙', side: 'right' },
        { id: 'planet', label: 'Planet', emoji: '🪐', side: 'right' }
      ]
    }
  ];

  /* Mode 3 (Body Tilt & Jump) Visual Binary Gate Questions */
  const TILT_DECKS = [
    {
      id: 'tilt_mix',
      icon: '🤸',
      name: 'Egypt & Wonderland Gates',
      sub: 'Lean Left or Right to Choose!',
      backdrop: 'egypt',
      questions: [
        { q: 'WHERE do we read quiet books?',           left: { id: 'library', label: 'Library', emoji: '📚' }, right: { id: 'gym', label: 'Gym', emoji: '🏀' }, ans: 'left',  sentence: 'We read quiet books in the library!' },
        { q: 'WHO steps through the magic mirror?',     left: { id: 'guard', label: 'Guard', emoji: '🛡️' },    right: { id: 'alice', label: 'Alice', emoji: '👧' }, ans: 'right', sentence: 'Alice steps through the magic mirror!' },
        { q: 'WHAT stands tall in Ancient Egypt?',      left: { id: 'pyramid', label: 'Pyramid', emoji: '🔺' }, right: { id: 'pizza', label: 'Pizza', emoji: '🍕' }, ans: 'left',  sentence: 'The golden pyramid stands in Ancient Egypt!' },
        { q: 'Which animal can swim fast in the sea?',  left: { id: 'cat', label: 'Cat', emoji: '🐱' },         right: { id: 'fish', label: 'Fish', emoji: '🐟' }, ans: 'right', sentence: 'The bright fish can swim fast in the sea!' },
        { q: 'WHAT wears a royal crown?',               left: { id: 'crown', label: 'Pharaoh Crown', emoji: '👑' }, right: { id: 'chair', label: 'Chair', emoji: '🪑' }, ans: 'left', sentence: 'The pharaoh wears a golden crown!' },
        { q: 'WHO wakes up at night and says hoot?',    left: { id: 'turtle', label: 'Turtle', emoji: '🐢' },   right: { id: 'owl', label: 'Owl', emoji: '🦉' }, ans: 'right', sentence: 'The wise owl wakes up at night!' },
        { q: 'WHAT opens a secret locked vault?',       left: { id: 'key', label: 'Golden Key', emoji: '🔑' },  right: { id: 'carrot', label: 'Carrot', emoji: '🥕' }, ans: 'left', sentence: 'The golden key opens the secret vault!' },
        { q: 'WHAT flies high into outer space?',       left: { id: 'boat', label: 'Boat', emoji: '⛵' },       right: { id: 'rocket', label: 'Rocket', emoji: '🚀' }, ans: 'right', sentence: 'The silver rocket flies into space!' },
        { q: 'WHAT grows bright pink in the garden?',   left: { id: 'flower', label: 'Flower', emoji: '🌸' },   right: { id: 'clock', label: 'Clock', emoji: '🕰️' }, ans: 'left', sentence: 'A bright pink flower blooms in the garden!' },
        { q: 'WHO hops fast in Wonderland?',            left: { id: 'bear', label: 'Polar Bear', emoji: '🐻' }, right: { id: 'rabbit', label: 'White Rabbit', emoji: '🐰' }, ans: 'right', sentence: 'The White Rabbit hops fast in Wonderland!' }
      ]
    },
    {
      id: 'tilt_qwords',
      icon: '❓',
      name: 'Question Words Gate Dash',
      sub: 'WHO · WHERE · WHAT · WHEN',
      backdrop: 'lantern',
      questions: [
        { q: 'Which card answers WHERE?', left: { id: 'castle', label: 'At the castle', emoji: '🏰' }, right: { id: 'hatter', label: 'The Hatter', emoji: '🎩' }, ans: 'left',  sentence: 'At the castle answers WHERE!' },
        { q: 'Which card answers WHO?',   left: { id: 'compass', label: 'A compass', emoji: '🧭' },    right: { id: 'dragon', label: 'A brave dragon', emoji: '🐉' }, ans: 'right', sentence: 'A brave dragon answers WHO!' },
        { q: 'Which card answers WHAT?',  left: { id: 'lantern', label: 'A lantern', emoji: '🏮' },    right: { id: 'island', label: 'On the island', emoji: '🏝️' }, ans: 'left',  sentence: 'A lantern answers WHAT!' },
        { q: 'Which card answers WHEN?',  left: { id: 'book', label: 'A red book', emoji: '📖' },      right: { id: 'moon', label: 'At night', emoji: '🌙' }, ans: 'right', sentence: 'At night answers WHEN!' },
        { q: 'Which card answers WHERE?', left: { id: 'house', label: 'In my house', emoji: '🏠' },    right: { id: 'cake', label: 'Sweet cake', emoji: '🎂' }, ans: 'left',  sentence: 'In my house answers WHERE!' },
        { q: 'Which card answers WHO?',   left: { id: 'teacup', label: 'A teacup', emoji: '☕' },      right: { id: 'alice', label: 'Alice', emoji: '👧' }, ans: 'right', sentence: 'Alice answers WHO!' }
      ]
    }
  ];

  /* Mode 4 (Magic Mirror Action Pose) Classroom Action Verbs */
  const POSE_ACTIONS = [
    { id: 'bothHandsUp',  icon: '🙌', label: 'Hands UP!',       command: 'Raise BOTH hands high!',      sentence: 'I can raise both hands!',       artId: 'star' },
    { id: 'tPose',        icon: '✈️', label: 'Airplane Arms!',  command: 'Stretch your arms out wide!', sentence: 'I can fly like an airplane!',   artId: 'bird' },
    { id: 'leftHandUp',   icon: '✋', label: 'Left Hand UP!',   command: 'Raise ONLY your left hand!',  sentence: 'I raise my left hand!',         artId: 'lantern' },
    { id: 'rightHandUp',  icon: '🤚', label: 'Right Hand UP!',  command: 'Raise ONLY your right hand!', sentence: 'I raise my right hand!',        artId: 'compass' },
    { id: 'handsOnHead',  icon: '🙆', label: 'Touch Your Head!',command: 'Put both hands on your head!',sentence: 'I touch my head!',              artId: 'crown' },
    { id: 'leanLeft',     icon: '⬅️', label: 'Lean LEFT!',      command: 'Lean your body to the LEFT!', sentence: 'I lean to the left!',           artId: 'boat' },
    { id: 'leanRight',    icon: '➡️', label: 'Lean RIGHT!',     command: 'Lean your body to the RIGHT!',sentence: 'I lean to the right!',          artId: 'ship' },
    { id: 'starPose',     icon: '⭐', label: 'Super Star Pose!',command: 'Make a BIG STAR with arms!',  sentence: 'I am a shining star!',          artId: 'rainbow' }
  ];

  /* Preload Image cache for 60fps canvas rendering */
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
    SLICE_DECKS,
    SORT_PACKS,
    TILT_DECKS,
    POSE_ACTIONS,
    resolveArt,
    getImage
  };
})(window);
