/* Lantern Floor (Season 2): picture categories for the duels & phone tournament competition.
   Grade 3 = A1+ · Grade 4 = A2 (harder 5-Unit words + levelled 6 Kids-Love categories built from the 65-pupil All About Me questionnaire).
   w = the word the pupil says, img = picture (relative to season2/). */
(function (root) {
  'use strict';
  var E = '../exam-week/media/words/', D = '../speak-review/art/describe/', W = 'art/words/';
  function ew(list) { return list.map(function (w) { return { w: w.replace(/-/g, ' '), img: E + w.toLowerCase() + '.webp' }; }); }
  function dw(list) { return list.map(function (p) { var w = p.replace(/^g\d-u\d-/, '').replace(/-/g, ' '); return { w: w, img: D + p + '.webp' }; }); }
  function kw(list) { return list.map(function (w) { return { w: w.replace(/-/g, ' '), img: W + w.toLowerCase() + '.webp' }; }); }
  function fix(arr, map) { arr.forEach(function (x) { if (map[x.w]) x.w = map[x.w]; }); return arr; }

  /* Grade 3 Kids Love — A1+ level */
  var KIDS_LOVE_G3 = [
    {
      id: 'kids-balls', name: 'Ball Sports', unit: 'Kids Love · A1+', icon: '⚽', col: '#2fc58a',
      frame: 'Say: "I can play ___!" / "I like ___!"',
      words: kw(['football', 'volleyball', 'basketball', 'tennis', 'badminton', 'table-tennis', 'golf', 'baseball', 'bowling', 'goalkeeper'])
    },
    {
      id: 'kids-dance', name: 'Action & Sports', unit: 'Kids Love · A1+', icon: '🩰', col: '#ff5fa2',
      frame: 'Say: "I love ___!" / "I can do ___!"',
      words: kw(['ballet', 'gymnastics', 'cycling', 'horse-riding', 'skating', 'karate', 'skiing', 'archery', 'surfing', 'trampoline'])
    },
    {
      id: 'kids-animals', name: 'Amazing Animals', unit: 'Kids Love · A1+', icon: '🐬', col: '#38BDF8',
      frame: 'Say: "My favourite animal is a ___!"',
      words: kw(['dolphin', 'penguin', 'panda', 'turtle', 'dinosaur', 'shark', 'horse', 'koala', 'flamingo', 'hedgehog'])
    },
    {
      id: 'kids-foods', name: 'Yummy Foods', unit: 'Kids Love · A1+', icon: '🧇', col: '#ffb320',
      frame: 'Say: "I love eating ___!" / "It is ___!"',
      words: kw(['waffle', 'sushi', 'strawberry', 'ice-cream', 'french-fries', 'hamburger', 'pasta', 'pancake', 'avocado', 'smoothie'])
    },
    {
      id: 'kids-hobbies', name: 'Hobbies & Tech', unit: 'Kids Love · A1+', icon: '🎨', col: '#9b7bff',
      frame: 'Say: "In my free time, I like ___!"',
      words: kw(['painting', 'drawing', 'guitar', 'piano', 'camera', 'camping', 'chess', 'origami', 'telescope', 'robotics'])
    },
    {
      id: 'kids-jobs', name: 'Dream Jobs', unit: 'Kids Love · A1+', icon: '🚀', col: '#4f9dff',
      frame: 'Say: "When I grow up, I want to be a ___!"',
      words: kw(['astronaut', 'firefighter', 'engineer', 'pilot', 'chef', 'vet', 'police-officer', 'artist', 'scientist', 'magician'])
    }
  ];

  /* Grade 4 Kids Love — A2 Challenge level */
  var KIDS_LOVE_G4 = [
    {
      id: 'kids-balls', name: 'Pro Sports Arena', unit: 'Kids Love · A2', icon: '🏟️', col: '#2fc58a',
      frame: 'Say: "In the match, there is a ___!"',
      words: kw(['goalkeeper', 'referee', 'stadium', 'scoreboard', 'badminton', 'table-tennis', 'volleyball', 'skateboard', 'baseball', 'bowling'])
    },
    {
      id: 'kids-dance', name: 'Extreme & Action', unit: 'Kids Love · A2', icon: '🧗', col: '#ff5fa2',
      frame: 'Say: "I want to try ___!"',
      words: kw(['gymnastics', 'ballet', 'karate', 'archery', 'surfing', 'kayaking', 'rock-climbing', 'fencing', 'parachute', 'marathon'])
    },
    {
      id: 'kids-animals', name: 'Wild Creatures', unit: 'Kids Love · A2', icon: '🦎', col: '#38BDF8',
      frame: 'Say: "Look! That wild animal is a ___!"',
      words: kw(['cheetah', 'chameleon', 'octopus', 'peacock', 'platypus', 'dolphin', 'penguin', 'dinosaur', 'flamingo', 'hedgehog'])
    },
    {
      id: 'kids-foods', name: 'World Cuisine', unit: 'Kids Love · A2', icon: '🥐', col: '#ffb320',
      frame: 'Say: "I would like to taste ___!"',
      words: kw(['croissant', 'dumplings', 'tacos', 'lasagna', 'avocado', 'smoothie', 'sushi', 'waffle', 'pancake', 'pasta'])
    },
    {
      id: 'kids-hobbies', name: 'Arts & Discovery', unit: 'Kids Love · A2', icon: '🔭', col: '#9b7bff',
      frame: 'Say: "With this, you can do ___!"',
      words: kw(['origami', 'telescope', 'robotics', 'microscope', 'sculpture', 'compass', 'violin', 'chess', 'camping', 'camera'])
    },
    {
      id: 'kids-jobs', name: 'Future Careers', unit: 'Kids Love · A2', icon: '🏛️', col: '#4f9dff',
      frame: 'Say: "An expert who does this is a ___!"',
      words: kw(['astronaut', 'architect', 'archaeologist', 'scientist', 'surgeon', 'journalist', 'engineer', 'pilot', 'firefighter', 'chef'])
    }
  ];

  root.FLOOR_DATA = {
    3: [
      /* Grade 3 — 5 Units (A1+ focus: rich & challenging unit vocabulary) */
      { id: 'g3u1', name: 'Inventors', unit: 'Unit 1 · A1+', icon: '🛠️', col: '#F4B860', frame: 'Say: "It is a ___!" / "I can ___!"',
        words: ew(['machine', 'mirror', 'invent', 'problem', 'electric', 'tidy', 'plan']).concat(dw(['g3-u1-bridge', 'g3-u1-inventor', 'g3-u1-toolbox', 'g3-u1-wood', 'g3-u1-messy-room'])) },
      { id: 'g3u2', name: 'Harvest Festival', unit: 'Unit 2 · A1+', icon: '🌾', col: '#F08A5D', frame: 'Say: "We celebrate with ___!"',
        words: ew(['harvest', 'festival', 'feast', 'thankful', 'grew', 'grow']).concat(dw(['g3-u2-family-dinner', 'g3-u2-farmer', 'g3-u2-fruit-basket', 'g3-u2-full-moon', 'g3-u2-rice-cakes', 'g3-u2-thank-you-card'])) },
      { id: 'g3u3', name: 'Money & Market', unit: 'Unit 3 · A1+', icon: '🪙', col: '#2fc58a', frame: 'Say: "At the market, I see ___!"',
        words: ew(['market', 'money', 'trade', 'valuable', 'barter', 'paid']).concat(dw(['g3-u3-cashier', 'g3-u3-coins', 'g3-u3-piggy-bank', 'g3-u3-price-tag', 'g3-u3-shells', 'g3-u3-wallet'])) },
      { id: 'g3u4', name: 'Museum Mystery', unit: 'Unit 4 · A1+', icon: '🖼️', col: '#9b7bff', frame: 'Say: "In the mystery, ___!"',
        words: ew(['museum', 'painting', 'stole', 'mountain', 'missing', 'chased', 'found']).concat(dw(['g3-u4-detective', 'g3-u4-sunrise', 'g3-u4-thunder', 'g3-u4-volcano'])) },
      { id: 'g3u5', name: 'Back in Time', unit: 'Unit 5 · A1+', icon: '🏺', col: '#4f9dff', frame: 'Say: "Long ago, there was ___!"',
        words: ew(['time-capsule', 'history', 'memory', 'survive', 'protect', 'change']).concat(dw(['g3-u5-chariot', 'g3-u5-old-newspaper', 'g3-u5-pharaoh', 'g3-u5-pyramid', 'g3-u5-spacecraft'])) },
      { id: 'g3u6', name: 'Look What I Made', unit: 'Unit 6 · A1+', icon: '🏛️', col: '#EA580C', frame: 'Say: "It is a FACT that ___!"',
        words: [{ w: 'Gaudí mosaic', img: '../studio/art/u6_g3_gaudi.webp' }].concat(kw(['architect', 'sculpture', 'artist', 'painting', 'drawing', 'origami', 'camera', 'chameleon'])) },
      { id: 'g3meb', name: 'School Life', unit: 'MEB · A1+', icon: '🏫', col: '#ff5fa2', frame: 'Say: "At school, we have ___!"',
        words: fix(ew(['classmate', 'nurse', 'library', 'birthday', 'maths', 'music', 'summer', 'winter', 'quiet', 'forty']), { maths: 'Maths', music: 'Music' }) },
      { id: 'g3bonus', name: 'Nature & Forest', unit: 'Bonus · A1+', icon: '🦉', col: '#38BDF8', frame: 'Say: "In nature, I see ___!"',
        words: ew(['nature', 'evergreen', 'sound', 'rabbit']).concat(fix(dw(['g4-u2-forest', 'g4-u2-fox', 'g4-u2-owl', 'g4-u2-snake', 'g4-u1-butterfly', 'g4-u3-polar-bear', 'g4-u2-birds-nest']), { 'birds nest': 'nest' })) }
    ].concat(KIDS_LOVE_G3),
    4: [
      /* Grade 4 — 5 Units (A2 focus: hardest & richest unit vocabulary) */
      { id: 'g4u1', name: 'Books & Alice', unit: 'Unit 1 · A2', icon: '📖', col: '#F4B860', frame: 'Say: "In the story, there is ___!"',
        words: ew(['brain', 'shelves', 'memory', 'sleepy', 'problem', 'plan']).concat(dw(['g4-u1-butterfly', 'g4-u1-caterpillar', 'g4-u1-journey', 'g4-u1-library'])) },
      { id: 'g4u2', name: 'Forest Survival', unit: 'Unit 2 · A2', icon: '🌲', col: '#2fc58a', frame: 'Say: "In the forest, animals ___!"',
        words: ew(['swallow', 'evergreen', 'hibernate', 'survive', 'protect', 'nature']).concat(fix(dw(['g4-u2-birds-nest', 'g4-u2-forest', 'g4-u2-fox', 'g4-u2-owl', 'g4-u2-snake', 'g4-u2-stick-insect']), { 'birds nest': 'nest' })) },
      { id: 'g4u3', name: 'Melting Arctic', unit: 'Unit 3 · A2', icon: '❄️', col: '#4f9dff', frame: 'Say: "In the Arctic, ___!"',
        words: ew(['electric', 'protect', 'change', 'nature', 'winter']).concat(dw(['g4-u3-arctic-fox', 'g4-u3-electric-car', 'g4-u3-fish-under-ice', 'g4-u3-melting-ice', 'g4-u3-polar-bear', 'g4-u3-solar-panel'])) },
      { id: 'g4u4', name: 'Teams & Stage', unit: 'Unit 4 · A2', icon: '🏆', col: '#F08A5D', frame: 'Say: "At the championship, ___!"',
        words: ew(['team', 'coach', 'captain', 'score', 'court', 'basket', 'chased']).concat(fix(dw(['g4-u4-clock', 'g4-u4-theatre-stage', 'g4-u4-train', 'g4-u4-trophy', 'g4-u4-nervous-child']), { 'theatre stage': 'stage', 'nervous child': 'nervous' })) },
      { id: 'g4u5', name: 'Music & Sound', unit: 'Unit 5 · A2', icon: '🥁', col: '#9b7bff', frame: 'Say: "I can hear ___!"',
        words: ew(['melody', 'rhythm', 'loud', 'noise', 'festival', 'sound']).concat(dw(['g4-u5-drum', 'g4-u5-microphone', 'g4-u5-orchestra', 'g4-u5-composer', 'g4-u5-coconut-shells', 'g4-u5-thunder-sheet'])) },
      { id: 'g4u6', name: 'That Looks Good', unit: 'Unit 6 · A2', icon: '👨‍🍳', col: '#E11D48', frame: 'Say: "The young chef made ___!"',
        words: [{ w: 'Little Chef', img: '../studio/art/u6_g4_chef.webp' }].concat(kw(['chef', 'strawberry', 'ice-cream', 'smoothie', 'waffle', 'pancake', 'avocado', 'croissant'])) },
      { id: 'g4meb', name: 'World & History', unit: 'MEB · A2', icon: '🌍', col: '#ff5fa2', frame: 'Say: "This is ___!"',
        words: fix(ew(['turkey', 'germany', 'japan', 'turkish', 'german', 'japanese', 'history', 'mountain', 'museum', 'forty']), { turkey: 'Turkey', germany: 'Germany', japan: 'Japan', turkish: 'Turkish', german: 'German', japanese: 'Japanese' }) },
      { id: 'g4bonus', name: 'Mystery & Time', unit: 'Bonus · A2', icon: '🔍', col: '#38BDF8', frame: 'Say: "Look! It is ___!"',
        words: ew(['invent', 'machine', 'valuable', 'barter', 'stole', 'missing', 'time-capsule']).concat(dw(['g3-u4-detective', 'g3-u4-volcano', 'g3-u5-pyramid', 'g3-u5-spacecraft', 'g3-u5-chariot', 'g3-u5-pharaoh'])) }
    ].concat(KIDS_LOVE_G4)
  };
})(window);
