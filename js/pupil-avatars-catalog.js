/**
 * ENGLISH ADVENTURE ACADEMY — PUPIL AVATARS CATALOG & WEAR RULES (js/pupil-avatars-catalog.js)
 *
 * Pure static metadata extracted from js/pupil-avatars.js so wearable catalogs, Storybook sets,
 * rarities, free starter sets, monster->avatar equivalents, and fitting rules live in one
 * Node-testable module with zero DOM dependencies.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PupilAvatarsCatalog = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var TONES = [
    { id: 'auto', label: 'Match Face ✨' },
    { id: 'light', label: 'Light' }, { id: 'medium', label: 'Medium' },
    { id: 'tan', label: 'Tan' }, { id: 'dark', label: 'Dark' }
  ];
  var TONE_PRESET_RGB = {
    light: [225, 169, 142],
    medium: [208, 142, 102],
    tan: [182, 118, 76],
    dark: [132, 80, 54]
  };
  var STANCES = [
    { id: 'stand', label: '🧍 Stand' },
    { id: 'wave',  label: '👋 Wave' },
    { id: 'cheer', label: '🎉 Cheer' }
  ];
  var TEES = ['#ffffff', '#ef4444', '#f59e0b', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#1f2937'];
  var HEAD_SIZE_FIX = { 'student-3a-207': 0.88, 'student-4a-314': 0.88 };

  var PIXAR_SKINS = [
    { id: 'skin-explorer',   name: 'Sky Explorer',        price: 55,  rarity: 'rare',      reqLevel: 1, theme: 'Adventure Trail',       badge: 'Explorer Skin',  bg: 'season2/art/bg_northern_lights.webp' },
    { id: 'skin-hoodie',     name: 'Cozy Wave Hoodie',    price: 70,  rarity: 'rare',      reqLevel: 1, theme: 'Ocean Breeze',          badge: 'Cozy Skin',      bg: 'season2/art/bg_great_lantern.webp' },
    { id: 'skin-pirate',     name: 'Sky Pirate Captain',  price: 85,  rarity: 'epic',      reqLevel: 2, theme: 'High Seas',             badge: 'Epic Skin',      bg: 'season2/art/bg_great_lantern.webp' },
    { id: 'skin-astronaut',  name: 'Starlight Astronaut', price: 95,  rarity: 'epic',      reqLevel: 2, theme: 'Galaxy Mission',        badge: 'Epic Skin',      bg: 'season2/art/bg_northern_lights.webp' },
    { id: 'skin-wonderland', name: 'Wonderland Royal',    price: 130, rarity: 'legendary', reqLevel: 4, theme: 'Grade 4 Wonderland',    badge: 'Legendary Skin', bg: 'season2/art/bg_tv_studio.webp' },
    { id: 'skin-knight',     name: 'Starlight Knight',    price: 145, rarity: 'legendary', reqLevel: 5, theme: 'Castle Quest',          badge: 'Legendary Skin', bg: 'season2/art/bg_lantern_colosseum.webp' },
    { id: 'skin-pharaoh',    name: 'Sun Pharaoh',         price: 165, rarity: 'mythic',    reqLevel: 6, theme: 'Grade 3 Ancient Egypt', badge: 'Mythic Skin',    bg: 'season2/art/bg_lantern_colosseum.webp' },
    { id: 'skin-lantern',    name: 'Lantern Guardian',    price: 185, rarity: 'mythic',    reqLevel: 7, theme: 'Lantern Island',        badge: 'Mythic Skin',    bg: 'season2/art/bg_great_lantern.webp' }
  ];
  var PIXAR_SKIN_BY_ID = {};
  PIXAR_SKINS.forEach(function (sk) { PIXAR_SKIN_BY_ID[sk.id] = sk; });
  var ACTIVE_SHOP_SLOTS = { clothing: 1, legs: 1, shoes: 1, hat: 1, wig: 1, glasses: 1, backpack: 1, neck: 1, aura: 1, accessory: 1, pet: 1, skin: 1 };

  var CATALOG = [
    { key: 'skin', label: '✨ Pixar Skins', items: PIXAR_SKINS.map(function (sk) { return sk.id; }) },
    { key: 'clothing', label: '👕 Tops & Outfits', items: [
      'clothing-hoodie', 'clothing-school-jacket', 'clothing-winter', 'clothing-robe',
      'clothing-space', 'clothing-hero', 'clothing-knight-armor', 'cs-sport-shirt',
      'clothing-scarf', 'clothing-vest', 'clothing-travel-coat', 'cs-pyjamas',
      'cs-ninja-gi', 'clothing-adv-jacket', 'clothing-scholar', 'clothing-royal-robe',
      'clothing-royal', 'clothing-magic-robe', 'clothing-dragon-armor', 'cs-hanbok',
      'cs-space-suit', 'cs-trench', 'cs-apron', 'cs-hero-suit',
      'cs-wiz-robe', 'cs-knight-armor', 'cs-scarf', 'cs-mummy-wrap', 'cs-skeleton-hoodie',
      'cs-my-lantern-robe', 'cs-my-pharaoh-robe', 'cs-leg-wonder-tunic'
    ]},
    { key: 'legs', label: '👖 Bottoms & Skirts', items: [
      'av-legs-skirt', 'av-legs-jeans', 'av-legs-shorts', 'av-legs-denim-shorts', 'av-legs-tutu',
      'av-legs-joggers', 'av-legs-cargo', 'av-legs-black', 'av-legs-rainbow',
      'av-legs-explorer', 'av-legs-starlight'
    ]},
    { key: 'shoes', label: '👟 Shoes & Boots', items: [
      'av-shoes-red', 'av-shoes-boots', 'av-shoes-wellies', 'av-shoes-football',
      'av-shoes-sparkle', 'av-shoes-gold', 'av-shoes-light', 'av-shoes-slippers',
      'av-shoes-explorer', 'av-shoes-starlight', 'av-shoes-royal'
    ]},
    { key: 'hat', label: '🎩 Hats & Helmets', items: [
      'hat-crown', 'hat-wizard', 'cs-chef-hat', 'cs-pirate-hat', 'cs-beanie',
      'hat-flower', 'hat-star-clip', 'hat-bow', 'hat-scholar', 'cs-ninja-band',
      'cs-gat', 'cs-night-cap', 'cs-detective-cap', 'hat-explorer', 'hat-headband',
      'cs-space-helmet', 'cs-ranger-hat', 'cs-headband', 'cs-wiz-hat', 'cs-knight-helm',
      'cs-robot-antenna', 'cs-rock-bandana', 'cs-big-crown', 'cs-witch-hat', 'cs-vamp-hair',
      'cs-pumpkin-cap', 'cs-my-rainbow-crown',
      'cs-my-lantern-crown', 'cs-my-pharaoh-crown', 'cs-leg-heart-crown'
    ]},
    { key: 'wig', label: '💇 Fun Wigs', items: [
      'av-wig-rainbow', 'av-wig-blue-spikes', 'av-wig-pink-bob'
    ]},
    { key: 'glasses', label: '🕶️ Glasses & Masks', items: [
      'glasses-round', 'glasses-goggles', 'cs-ninja-mask', 'cs-binoculars',
      'cs-hero-mask', 'cs-pirate-patch', 'cs-robot-visor', 'cs-diver-mask', 'cs-rock-shades'
    ]},
    { key: 'backpack', label: '🎒 Backpacks & Wings', items: [
      'bp-adv-bag', 'bp-explorer', 'bp-mini-wings', 'bp-book', 'clothing-cape',
      'cs-jetpack', 'cs-leaf-cape', 'cs-hero-cape', 'cs-robot-pack', 'cs-scuba-tank',
      'cs-fairy-wings', 'cs-witch-cape', 'cs-vamp-cape', 'cs-my-phoenix-wings', 'cs-my-galaxy-cape',
      'cs-my-firefly-wings', 'cs-my-scarab-wings'
    ]},
    { key: 'neck', label: '🏅 Necklaces & Medals', items: [
      'neck-star', 'neck-badge', 'neck-medal', 'neck-pendant', 'cs-medal',
      'neck-explorer', 'neck-pharaoh-collar'
    ]},
    { key: 'aura', label: '✨ Auras', items: [
      'aura-sparkle', 'aura-star', 'aura-blossom', 'aura-flame', 'aura-ice', 'cs-aura-hearts', 'cs-bubbles', 'cs-snowflakes',
      'cs-pumpkin-aura', 'cs-ghost-aura', 'aura-rainbow', 'aura-lightning', 'cs-aura-fire', 'cs-lantern',
      'aura-cosmic', 'aura-dragon', 'aura-royal', 'cs-my-aurora',
      'cs-my-lantern-aura'
    ]},
    { key: 'accessory', label: '🪄 Held & Buddies', items: [
      'cs-teddy', 'acc-compass', 'acc-wand', 'acc-book', 'cs-magnifier',
      'acc-confetti', 'acc-companion', 'accessory-crown', 'acc-trophy', 'acc-microphone',
      'acc-floating-stars', 'cs-ladle', 'cs-parrot', 'cs-wiz-staff', 'cs-knight-shield',
      'cs-guitar', 'cs-witch-broom', 'cs-vamp-bat', 'cs-spider-friend', 'cs-my-comet',
      'cs-my-lantern-staff', 'cs-my-scarab-staff', 'cs-leg-pocket-watch'
    ]}
  ];

  var AVATAR_SETS = [
    { id: 'lantern-guardian', name: 'Lantern Guardian', theme: 'Lantern Island', tier: 'mythic', reqLevel: 9, title: 'Lantern Guardian', badge: 'Mythic Set', accent: '#1F8A8A', items: ['cs-my-lantern-robe', 'cs-my-lantern-crown', 'cs-my-firefly-wings', 'cs-my-lantern-staff', 'cs-my-lantern-aura', 'pet-lantern-fox'] },
    { id: 'sun-pharaoh', name: 'Sun Pharaoh', theme: 'Grade 3 Ancient Egypt', tier: 'mythic', reqLevel: 9, title: 'Sun Pharaoh', badge: 'Mythic Set', accent: '#D97706', items: ['cs-my-pharaoh-robe', 'cs-my-pharaoh-crown', 'cs-my-scarab-wings', 'cs-my-scarab-staff'] },
    { id: 'wonderland-royal', name: 'Wonderland Royal', theme: 'Grade 4 Wonderland', tier: 'legendary', reqLevel: 7, title: 'Wonderland Champion', badge: 'Legend Set', accent: '#E11D48', items: ['cs-leg-wonder-tunic', 'cs-leg-heart-crown', 'cs-leg-pocket-watch', 'av-shoes-royal'] },
    { id: 'sky-explorer', name: 'Sky Explorer', theme: 'High-Tier Gear', tier: 'rare', reqLevel: 3, title: 'Sky Explorer', badge: 'Explorer & Adventurer', accent: '#0F766E', items: ['av-legs-explorer', 'av-shoes-explorer', 'neck-explorer', 'av-legs-starlight', 'av-shoes-starlight', 'neck-pharaoh-collar'] }
  ];

  var NEW_ITEM_IDS = {};
  var SET_BY_ITEM = {};
  AVATAR_SETS.forEach(function (set) {
    (set.items || []).forEach(function (itemId) {
      NEW_ITEM_IDS[itemId] = true;
      SET_BY_ITEM[itemId] = set;
    });
  });

  var EXPLICIT_RARITY = {
    'skin-explorer': 'rare', 'skin-hoodie': 'rare', 'skin-pirate': 'epic', 'skin-astronaut': 'epic',
    'skin-wonderland': 'legendary', 'skin-knight': 'legendary', 'skin-pharaoh': 'mythic', 'skin-lantern': 'mythic',
    'cs-my-lantern-robe': 'mythic', 'cs-my-lantern-crown': 'mythic', 'cs-my-firefly-wings': 'mythic',
    'cs-my-lantern-staff': 'mythic', 'cs-my-lantern-aura': 'mythic', 'pet-lantern-fox': 'mythic',
    'cs-my-pharaoh-robe': 'mythic', 'cs-my-pharaoh-crown': 'mythic', 'cs-my-scarab-wings': 'mythic',
    'cs-my-scarab-staff': 'mythic',
    'cs-leg-wonder-tunic': 'legendary', 'cs-leg-heart-crown': 'legendary',
    'cs-leg-pocket-watch': 'legendary', 'av-shoes-royal': 'legendary',
    'av-legs-starlight': 'epic', 'av-shoes-starlight': 'epic', 'neck-pharaoh-collar': 'epic',
    'av-legs-explorer': 'rare', 'av-shoes-explorer': 'rare', 'neck-explorer': 'rare'
  };

  var WIG_LIKE = { 'av-wig-rainbow': 1, 'av-wig-blue-spikes': 1, 'av-wig-pink-bob': 1, 'cs-vamp-hair': 1 };
  var FITTED_HATS = {
    'cs-beanie': 1, 'cs-pumpkin-cap': 1, 'cs-night-cap': 1, 'cs-detective-cap': 1,
    'cs-chef-hat': 1, 'hat-scholar': 1, 'cs-pirate-hat': 1,
    'cs-wiz-hat': 1, 'cs-witch-hat': 1, 'hat-explorer': 1, 'cs-ranger-hat': 1
  };
  var EYE_ALIGNED_WEAR = {
    'glasses-round': 1, 'glasses-goggles': 1, 'cs-binoculars': 1,
    'cs-hero-mask': 1, 'cs-pirate-patch': 1, 'cs-robot-visor': 1,
    'cs-diver-mask': 1, 'cs-rock-shades': 1
  };
  var CROWN_PERCHED_HATS = {
    'hat-crown': 1, 'cs-big-crown': 1, 'cs-my-rainbow-crown': 1,
    'cs-my-lantern-crown': 1, 'cs-leg-heart-crown': 1,
    'hat-bow': 1, 'hat-flower': 1, 'hat-star-clip': 1,
    'cs-robot-antenna': 1, 'hat-wizard': 1
  };
  var FOREHEAD_BANDS = { 'hat-headband': 1, 'cs-headband': 1, 'cs-ninja-band': 1, 'cs-rock-bandana': 1 };
  var VNECK_TOPS = {
    'cs-hanbok': 1, 'cs-ninja-gi': 1, 'cs-wiz-robe': 1, 'cs-pyjamas': 1,
    'cs-trench': 1, 'clothing-adv-jacket': 1, 'clothing-travel-coat': 1, 'clothing-vest': 1
  };
  var CHEST_SHADOW_ITEMS = {
    'neck-star': 1, 'neck-badge': 1, 'neck-medal': 1, 'neck-pendant': 1, 'cs-medal': 1, 'accessory-crown': 1,
    'neck-explorer': 1, 'neck-pharaoh-collar': 1
  };
  var FULL_BODY_SUITS = {
    'clothing-space': 1, 'clothing-hero': 1, 'clothing-knight-armor': 1, 'cs-pyjamas': 1,
    'cs-ninja-gi': 1, 'clothing-robe': 1, 'clothing-royal': 1, 'clothing-magic-robe': 1,
    'clothing-dragon-armor': 1, 'cs-hanbok': 1, 'cs-space-suit': 1, 'cs-hero-suit': 1,
    'cs-wiz-robe': 1, 'cs-knight-armor': 1, 'cs-mummy-wrap': 1, 'cs-skeleton-hoodie': 1,
    'cs-my-lantern-robe': 1, 'cs-my-pharaoh-robe': 1
  };
  var DRAPED_ROBES = {
    'clothing-royal-robe': 1, 'clothing-robe': 1, 'clothing-magic-robe': 1, 'cs-wiz-robe': 1, 'clothing-hero': 1,
    'clothing-winter': 1, 'clothing-space': 1, 'clothing-scholar': 1, 'cs-hanbok': 1,
    'cs-my-lantern-robe': 1, 'cs-my-pharaoh-robe': 1
  };
  var TORSO_ONLY_TOPS = { 'clothing-scarf': 1, 'clothing-vest': 1, 'cs-scarf': 1, 'clothing-royal-robe': 1 };
  var OPEN_FRONT_TOPS = {
    'clothing-scarf': 1, 'cs-scarf': 1, 'clothing-vest': 1,
    'clothing-school-jacket': 1, 'clothing-travel-coat': 1, 'clothing-scholar': 1, 'cs-apron': 1
  };
  var GLOVED_SUITS = { 'clothing-space': 1, 'clothing-hero': 1, 'cs-hero-suit': 1, 'cs-knight-armor': 1, 'cs-mummy-wrap': 1 };
  var SHORT_SLEEVES = { 'cs-apron': 1, 'clothing-dragon-armor': 1 };
  var THREE_QUARTER_SLEEVES = { 'clothing-travel-coat': 1, 'clothing-adv-jacket': 1, 'cs-trench': 1, 'cs-hanbok': 1 };
  var POSED_FULL_HANDS = { 'cs-mummy-wrap': 1, 'clothing-dragon-armor': 1 };
  var WAVE_LEFT_BAKED_HAND = { 'clothing-robe': 1, 'clothing-space': 1, 'clothing-knight-armor': 1, 'cs-hero-suit': 1, 'cs-mummy-wrap': 1 };
  var WAVE_LEFT_STAND_BARE = { 'cs-wiz-robe': 1, 'clothing-travel-coat': 1, 'clothing-adv-jacket': 1, 'cs-trench': 1, 'clothing-winter': 1 };
  var NO_ARM_SKIN_GRADE = {
    'cs-trench': 1, 'clothing-travel-coat': 1, 'clothing-adv-jacket': 1, 'clothing-winter': 1,
    'cs-hanbok': 1, 'clothing-vest': 1, 'clothing-scholar': 1, 'cs-apron': 1,
    'cs-knight-armor': 1, 'clothing-knight-armor': 1, 'clothing-royal': 1, 'clothing-royal-robe': 1,
    'cs-my-lantern-robe': 1, 'cs-my-pharaoh-robe': 1, 'cs-leg-wonder-tunic': 1
  };
  var RIGHT_HAND_PROPS = {
    'cs-teddy': 1, 'acc-compass': 1, 'acc-wand': 1, 'acc-book': 1, 'cs-magnifier': 1,
    'acc-trophy': 1, 'acc-microphone': 1, 'cs-ladle': 1, 'cs-wiz-staff': 1, 'cs-knight-shield': 1, 'cs-witch-broom': 1,
    'cs-my-lantern-staff': 1, 'cs-my-scarab-staff': 1, 'cs-leg-pocket-watch': 1
  };
  var STAFF_PROPS = { 'cs-wiz-staff': 1, 'cs-witch-broom': 1, 'cs-my-lantern-staff': 1, 'cs-my-scarab-staff': 1 };
  var ARM_CUTOUT_ARMORS = { 'cs-knight-armor': 1, 'clothing-knight-armor': 1, 'clothing-dragon-armor': 1 };
  var UPRIGHT_PROPS = { 'acc-trophy': 1, 'acc-book': 1, 'cs-teddy': 1, 'cs-knight-shield': 1 };
  var FREE_STARTER_ITEMS = {
    'clothing-hoodie': 1, 'clothing-school-jacket': 1, 'cs-sport-shirt': 1, 'clothing-scarf': 1,
    'av-legs-jeans': 1, 'av-legs-shorts': 1, 'av-legs-denim-shorts': 1, 'av-legs-skirt': 1, 'av-legs-joggers': 1,
    'av-shoes-red': 1, 'av-shoes-boots': 1, 'hat-star-clip': 1, 'hat-bow': 1, 'hat-headband': 1,
    'glasses-round': 1, 'bp-adv-bag': 1
  };

  var SLOT_BY_ITEM = {};
  var POSED_TOPS = {};
  CATALOG.forEach(function (cat) {
    cat.items.forEach(function (id) {
      SLOT_BY_ITEM[id] = cat.key;
      if (cat.key === 'clothing') POSED_TOPS[id] = 1;
    });
  });

  var HAND_HELD_PROPS = {
    'cs-teddy': 1, 'acc-compass': 1, 'acc-wand': 1, 'acc-book': 1, 'cs-magnifier': 1,
    'acc-trophy': 1, 'acc-microphone': 1, 'cs-ladle': 1, 'cs-wiz-staff': 1, 'cs-knight-shield': 1,
    'cs-witch-broom': 1, 'cs-guitar': 1,
    'cs-my-lantern-staff': 1, 'cs-my-scarab-staff': 1, 'cs-leg-pocket-watch': 1
  };
  var SHOULDER_COMPANIONS = {
    'acc-companion': 1, 'cs-parrot': 1, 'cs-vamp-bat': 1, 'cs-spider-friend': 1, 'cs-my-comet': 1, 'acc-floating-stars': 1
  };
  var CAPE_CLASP_ITEMS = {
    'clothing-cape': 1, 'cs-vamp-cape': 1, 'cs-hero-cape': 1, 'cs-witch-cape': 1, 'cs-leaf-cape': 1, 'cs-my-galaxy-cape': 1
  };
  var STAND_CUTOUT_BACK_ITEMS = {
    'cs-fairy-wings': 1, 'cs-my-phoenix-wings': 1, 'clothing-cape': 1,
    'cs-vamp-cape': 1, 'cs-hero-cape': 1, 'cs-witch-cape': 1, 'cs-leaf-cape': 1, 'cs-my-galaxy-cape': 1,
    'cs-my-firefly-wings': 1, 'cs-my-scarab-wings': 1
  };
  var MONSTER_TO_AVATAR_EQUIV = {
    'wings-starter':   'bp-mini-wings',
    'wings-fairy':     'cs-fairy-wings',
    'wings-bat':       'cs-vamp-cape',
    'wings-dragon':    'cs-my-phoenix-wings',
    'wings-celestial': 'cs-my-phoenix-wings'
  };
  var AVATAR_TO_MONSTER_EQUIV = {
    'bp-mini-wings':       ['wings-starter'],
    'cs-fairy-wings':      ['wings-fairy'],
    'cs-vamp-cape':        ['wings-bat'],
    'cs-my-phoenix-wings': ['wings-dragon', 'wings-celestial']
  };
  var AURA_ART = {
    'cs-snowflakes': 'aura-ice', 'cs-aura-fire': 'aura-flame', 'cs-my-aurora': 'aura-cosmic', 'cs-lantern': 'aura-star',
    'cs-pumpkin-aura': 'aura-flame', 'cs-ghost-aura': 'aura-sparkle'
  };

  var ITEM_NAMES = {
    'clothing-hoodie': 'Zip Hoodie', 'clothing-school-jacket': 'School Jacket', 'clothing-winter': 'Winter Puffer',
    'clothing-robe': 'Star Robe', 'clothing-space': 'Astronaut Suit', 'clothing-hero': 'Superhero Suit',
    'clothing-knight-armor': 'Knight Armor', 'cs-sport-shirt': 'Sport Jersey', 'clothing-scarf': 'Cozy Scarf',
    'clothing-vest': 'Explorer Vest', 'clothing-travel-coat': 'Travel Coat', 'cs-pyjamas': 'Star Pyjamas',
    'cs-ninja-gi': 'Ninja Suit', 'clothing-adv-jacket': 'Safari Jacket', 'clothing-scholar': 'Scholar Jacket',
    'clothing-royal-robe': 'Royal Mantle', 'clothing-royal': 'Royal Tunic', 'clothing-magic-robe': 'Mystic Robe',
    'clothing-dragon-armor': 'Dragon Armor', 'cs-hanbok': 'Royal Hanbok', 'cs-space-suit': 'Galaxy Suit',
    'cs-trench': 'Detective Trench', 'cs-apron': 'Chef Apron', 'cs-hero-suit': 'Mega Hero Suit',
    'cs-wiz-robe': 'Wizard Robe', 'cs-knight-armor': 'Silver Armor', 'cs-scarf': 'Striped Scarf',
    'cs-mummy-wrap': 'Mummy Wrap', 'cs-skeleton-hoodie': 'Skeleton Hoodie',
    'av-legs-skirt': 'Pleated Skirt', 'av-legs-jeans': 'Classic Jeans', 'av-legs-shorts': 'Sport Shorts',
    'av-legs-denim-shorts': 'Denim Shorts', 'av-legs-tutu': 'Ballet Tutu', 'av-legs-joggers': 'Cozy Joggers',
    'av-legs-cargo': 'Cargo Trousers', 'av-legs-black': 'Black Jeans', 'av-legs-rainbow': 'Rainbow Leggings',
    'av-shoes-red': 'Red Sneakers', 'av-shoes-boots': 'Adventure Boots', 'av-shoes-wellies': 'Rain Wellies',
    'av-shoes-football': 'Football Boots', 'av-shoes-sparkle': 'Sparkle Shoes', 'av-shoes-gold': 'Golden Sneakers',
    'av-shoes-light': 'Light-Up Sneakers', 'av-shoes-slippers': 'Bunny Slippers',
    'hat-crown': 'Gold Crown', 'hat-wizard': 'Star Wizard Hat', 'hat-flower': 'Flower Crown',
    'hat-star-clip': 'Star Hair Clip', 'hat-bow': 'Ribbon Bow', 'hat-scholar': 'Graduation Cap',
    'cs-gat': 'Korean Hat', 'hat-explorer': 'Safari Hat', 'hat-headband': 'Sport Headband',
    'cs-wiz-hat': 'Wizard Hat', 'cs-knight-helm': 'Knight Helmet', 'cs-vamp-hair': 'Vampire Hair',
    'cs-big-crown': 'Grand Crown', 'cs-my-rainbow-crown': 'Rainbow Crown',
    'av-wig-rainbow': 'Rainbow Wig', 'av-wig-blue-spikes': 'Blue Spikes Wig', 'av-wig-pink-bob': 'Pink Bob Wig',
    'glasses-round': 'Round Glasses', 'glasses-goggles': 'Inventor Goggles',
    'bp-adv-bag': 'Adventure Bag', 'bp-explorer': 'Explorer Pack', 'bp-mini-wings': 'Mini Wings',
    'bp-book': 'Book Pack', 'clothing-cape': 'Royal Cape', 'cs-vamp-cape': 'Vampire Cape',
    'cs-my-phoenix-wings': 'Phoenix Wings', 'cs-my-galaxy-cape': 'Galaxy Cape',
    'neck-star': 'Star Necklace', 'neck-badge': 'Hero Badge', 'neck-medal': 'Gold Medal',
    'neck-pendant': 'Gem Pendant', 'cs-medal': 'Champion Medal',
    'cs-teddy': 'Teddy Bear', 'acc-compass': 'Golden Compass', 'acc-wand': 'Star Wand',
    'acc-book': 'Spell Book', 'cs-magnifier': 'Magnifying Glass', 'acc-confetti': 'Party Confetti',
    'acc-companion': 'Star Sprite', 'accessory-crown': 'Crown Necklace', 'acc-trophy': 'Gold Trophy',
    'acc-microphone': 'Pop Microphone', 'acc-floating-stars': 'Floating Stars', 'cs-ladle': 'Chef Ladle',
    'cs-parrot': 'Pirate Parrot', 'cs-wiz-staff': 'Wizard Staff', 'cs-knight-shield': 'Knight Shield',
    'cs-vamp-bat': 'Bat Buddy', 'cs-my-comet': 'Comet Orb',
    'aura-sparkle': 'Sparkle Aura', 'aura-star': 'Starlight Aura', 'aura-blossom': 'Blossom Aura',
    'aura-flame': 'Flame Aura', 'aura-ice': 'Frost Aura', 'cs-aura-hearts': 'Heart Aura',
    'cs-bubbles': 'Bubble Aura', 'cs-snowflakes': 'Snowflake Aura', 'cs-pumpkin-aura': 'Pumpkin Glow',
    'cs-ghost-aura': 'Friendly Ghost Glow', 'aura-rainbow': 'Rainbow Aura', 'aura-lightning': 'Lightning Aura',
    'cs-aura-fire': 'Blaze Aura', 'cs-lantern': 'Lantern Glow', 'aura-cosmic': 'Cosmic Aura',
    'aura-dragon': 'Dragon Aura', 'aura-royal': 'Royal Aura', 'cs-my-aurora': 'Aurora Borealis',
    'cs-my-lantern-robe': 'Lantern Guardian Robe', 'cs-my-pharaoh-robe': 'Sun Pharaoh Robe',
    'cs-leg-wonder-tunic': 'Wonderland Knight Tunic',
    'av-legs-explorer': 'Sky Explorer Trousers', 'av-legs-starlight': 'Starlight Trousers',
    'av-shoes-explorer': 'Sky Explorer Boots', 'av-shoes-starlight': 'Starlight Boots',
    'av-shoes-royal': 'Wonderland Royal Boots',
    'cs-my-lantern-crown': 'Lantern Crown', 'cs-my-pharaoh-crown': 'Sun Pharaoh Headdress',
    'cs-leg-heart-crown': 'Wonderland Heart Crown',
    'cs-my-firefly-wings': 'Firefly Lantern Wings', 'cs-my-scarab-wings': 'Golden Scarab Wings',
    'neck-explorer': 'Explorer Compass Amulet', 'neck-pharaoh-collar': 'Sun Pharaoh Medallion',
    'cs-my-lantern-aura': 'Lantern Sanctuary Aura',
    'cs-my-lantern-staff': 'Lantern Guardian Staff', 'cs-my-scarab-staff': 'Sun Pharaoh Staff',
    'cs-leg-pocket-watch': 'Wonderland Pocket Watch'
  };

  var BUILTIN_HEADS = [
    'student-3a-206', 'student-3a-209', 'student-3a-211', 'student-3a-219', 'student-3a-224', 'student-3a-229', 'student-3a-354',
    'student-3b-220', 'student-3b-352', 'student-3b-353',
    'student-4b-208', 'student-4b-306', 'student-4b-322', 'student-4b-338'
  ];
  var BUILTIN_EMOTIONS = {
    'student-3a-206-laugh': 1, 'student-3a-206-wink': 1,
    'student-3a-209-laugh': 1, 'student-3a-209-wink': 1,
    'student-3a-211-laugh': 1, 'student-3a-211-wink': 1,
    'student-3a-219-laugh': 1, 'student-3a-219-wink': 1,
    'student-3a-224-laugh': 1, 'student-3a-224-wink': 1,
    'student-3a-229-laugh': 1, 'student-3a-229-wink': 1,
    'student-3a-354-laugh': 1, 'student-3a-354-wink': 1,
    'student-3b-220-laugh': 1, 'student-3b-220-wink': 1,
    'student-3b-352-laugh': 1, 'student-3b-352-wink': 1,
    'student-3b-353-laugh': 1, 'student-3b-353-wink': 1,
    'student-4b-208-laugh': 1, 'student-4b-208-wink': 1,
    'student-4b-306-laugh': 1, 'student-4b-306-wink': 1,
    'student-4b-322-laugh': 1, 'student-4b-322-wink': 1,
    'student-4b-338-laugh': 1, 'student-4b-338-wink': 1
  };

  function prettyName(id, petLookup) {
    if (PIXAR_SKIN_BY_ID[id]) return PIXAR_SKIN_BY_ID[id].name;
    if (ITEM_NAMES[id]) return ITEM_NAMES[id];
    var p = typeof petLookup === 'function' ? petLookup(id) : null;
    if (p && p.name) return p.name;
    return String(id || '')
      .replace(/^(clothing-|av-legs-|av-shoes-|av-wig-|hat-|glasses-|bp-|neck-|acc-|accessory-|cs-my-|cs-|pet-crew-|pet-hal-|pet-hero-|pet-)/, '')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  return {
    TONES: TONES,
    TONE_PRESET_RGB: TONE_PRESET_RGB,
    STANCES: STANCES,
    TEES: TEES,
    HEAD_SIZE_FIX: HEAD_SIZE_FIX,
    CATALOG: CATALOG,
    PIXAR_SKINS: PIXAR_SKINS,
    PIXAR_SKIN_BY_ID: PIXAR_SKIN_BY_ID,
    ACTIVE_SHOP_SLOTS: ACTIVE_SHOP_SLOTS,
    AVATAR_SETS: AVATAR_SETS,
    NEW_ITEM_IDS: NEW_ITEM_IDS,
    SET_BY_ITEM: SET_BY_ITEM,
    EXPLICIT_RARITY: EXPLICIT_RARITY,
    WIG_LIKE: WIG_LIKE,
    FITTED_HATS: FITTED_HATS,
    EYE_ALIGNED_WEAR: EYE_ALIGNED_WEAR,
    CROWN_PERCHED_HATS: CROWN_PERCHED_HATS,
    FOREHEAD_BANDS: FOREHEAD_BANDS,
    VNECK_TOPS: VNECK_TOPS,
    CHEST_SHADOW_ITEMS: CHEST_SHADOW_ITEMS,
    FULL_BODY_SUITS: FULL_BODY_SUITS,
    DRAPED_ROBES: DRAPED_ROBES,
    TORSO_ONLY_TOPS: TORSO_ONLY_TOPS,
    OPEN_FRONT_TOPS: OPEN_FRONT_TOPS,
    GLOVED_SUITS: GLOVED_SUITS,
    SHORT_SLEEVES: SHORT_SLEEVES,
    THREE_QUARTER_SLEEVES: THREE_QUARTER_SLEEVES,
    POSED_FULL_HANDS: POSED_FULL_HANDS,
    WAVE_LEFT_BAKED_HAND: WAVE_LEFT_BAKED_HAND,
    WAVE_LEFT_STAND_BARE: WAVE_LEFT_STAND_BARE,
    NO_ARM_SKIN_GRADE: NO_ARM_SKIN_GRADE,
    RIGHT_HAND_PROPS: RIGHT_HAND_PROPS,
    STAFF_PROPS: STAFF_PROPS,
    ARM_CUTOUT_ARMORS: ARM_CUTOUT_ARMORS,
    UPRIGHT_PROPS: UPRIGHT_PROPS,
    FREE_STARTER_ITEMS: FREE_STARTER_ITEMS,
    SLOT_BY_ITEM: SLOT_BY_ITEM,
    POSED_TOPS: POSED_TOPS,
    HAND_HELD_PROPS: HAND_HELD_PROPS,
    SHOULDER_COMPANIONS: SHOULDER_COMPANIONS,
    CAPE_CLASP_ITEMS: CAPE_CLASP_ITEMS,
    STAND_CUTOUT_BACK_ITEMS: STAND_CUTOUT_BACK_ITEMS,
    MONSTER_TO_AVATAR_EQUIV: MONSTER_TO_AVATAR_EQUIV,
    AVATAR_TO_MONSTER_EQUIV: AVATAR_TO_MONSTER_EQUIV,
    AURA_ART: AURA_ART,
    ITEM_NAMES: ITEM_NAMES,
    BUILTIN_HEADS: BUILTIN_HEADS,
    BUILTIN_EMOTIONS: BUILTIN_EMOTIONS,
    prettyName: prettyName
  };
});
