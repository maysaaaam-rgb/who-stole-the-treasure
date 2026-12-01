/* Lantern Floor (Season 2): picture categories for the duels.
   Only book-unit words with clear pictures that already exist on the site.
   w = the word the pupil says, img = picture (relative to season2/).
   Unit 3: Grade 3 = money (How Much Is It?), Grade 4 = the Arctic (It Keeps Changing), as in unit3-data/data.js. */
(function (root) {
  'use strict';
  var E = '../exam-week/media/words/', D = '../speak-review/art/describe/';
  function ew(list) { return list.map(function (w) { return { w: w.replace(/-/g, ' '), img: E + w.toLowerCase() + '.webp' }; }); }
  function dw(list) { return list.map(function (p) { var w = p.replace(/^g\d-u\d-/, '').replace(/-/g, ' '); return { w: w, img: D + p + '.webp' }; }); }
  function fix(arr, map) { arr.forEach(function (x) { if (map[x.w]) x.w = map[x.w]; }); return arr; }

  root.FLOOR_DATA = {
    3: [
      { id: 'g3u1', name: 'Inventors', unit: 'Unit 1', col: '#F4B860', words: ew(['machine', 'mirror', 'tidy']).concat(dw(['g3-u1-bridge', 'g3-u1-inventor', 'g3-u1-toolbox', 'g3-u1-wood', 'g3-u1-messy-room'])) },
      { id: 'g3u2', name: 'Harvest Festival', unit: 'Unit 2', col: '#F08A5D', words: ew(['harvest', 'festival', 'feast', 'grow', 'pick']).concat(dw(['g3-u2-family-dinner', 'g3-u2-farmer', 'g3-u2-full-moon', 'g3-u2-rice-cakes', 'g3-u2-thank-you-card'])) },
      { id: 'g3u3', name: 'Money', unit: 'Unit 3', col: '#2fc58a', words: ew(['market', 'money', 'trade', 'valuable']).concat(fix(dw(['g3-u3-cashier', 'g3-u3-coins', 'g3-u3-piggy-bank', 'g3-u3-price-tag', 'g3-u3-shells', 'g3-u3-wallet']), {})) },
      { id: 'g3u4', name: 'Museum Mystery', unit: 'Unit 4', col: '#9b7bff', words: ew(['museum', 'painting', 'stole', 'mountain', 'missing']).concat(dw(['g3-u4-detective', 'g3-u4-sunrise', 'g3-u4-thunder', 'g3-u4-volcano'])) },
      { id: 'g3u5', name: 'Back in Time', unit: 'Unit 5', col: '#4f9dff', words: ew(['time-capsule']).concat(dw(['g3-u5-chariot', 'g3-u5-old-newspaper', 'g3-u5-pharaoh', 'g3-u5-pyramid', 'g3-u5-spacecraft'])) },
      { id: 'g3meb', name: 'School Life', unit: 'MEB', col: '#ff5fa2', words: fix(ew(['classmate', 'nurse', 'library', 'birthday', 'desk', 'board', 'maths', 'music', 'summer', 'winter']), { maths: 'Maths', music: 'Music' }) }
    ],
    4: [
      { id: 'g4u1', name: 'Books & Alice', unit: 'Unit 1', col: '#F4B860', words: ew(['brain', 'rabbit', 'sleepy', 'shelves']).concat(dw(['g4-u1-book', 'g4-u1-butterfly', 'g4-u1-caterpillar', 'g4-u1-journey', 'g4-u1-library'])) },
      { id: 'g4u2', name: 'Forest Animals', unit: 'Unit 2', col: '#2fc58a', words: ew(['swallow', 'evergreen', 'hibernate']).concat(fix(dw(['g4-u2-birds-nest', 'g4-u2-forest', 'g4-u2-fox', 'g4-u2-owl', 'g4-u2-snake', 'g4-u2-stick-insect']), { 'birds nest': 'nest' })) },
      { id: 'g4u3', name: 'Melting Ice', unit: 'Unit 3', col: '#4f9dff', words: ew(['ice', 'nature']).concat(dw(['g4-u3-arctic-fox', 'g4-u3-electric-car', 'g4-u3-melting-ice', 'g4-u3-polar-bear', 'g4-u3-solar-panel'])) },
      { id: 'g4u4', name: 'Teams & Sport', unit: 'Unit 4', col: '#F08A5D', words: ew(['team', 'coach', 'captain', 'score', 'court', 'basket']).concat(fix(dw(['g4-u4-clock', 'g4-u4-theatre-stage', 'g4-u4-train', 'g4-u4-trophy', 'g4-u4-nervous-child']), { 'theatre stage': 'stage', 'nervous child': 'nervous' })) },
      { id: 'g4u5', name: 'Music & Sound', unit: 'Unit 5', col: '#9b7bff', words: ew(['melody', 'rhythm', 'loud', 'noise']).concat(dw(['g4-u5-drum', 'g4-u5-microphone', 'g4-u5-orchestra', 'g4-u5-composer', 'g4-u5-coconut-shells', 'g4-u5-thunder-sheet'])) },
      { id: 'g4meb', name: 'Countries', unit: 'MEB', col: '#ff5fa2', words: fix(ew(['window', 'door', 'turkey', 'germany', 'japan', 'turkish', 'german', 'japanese', 'forty']), { turkey: 'Turkey', germany: 'Germany', japan: 'Japan', turkish: 'Turkish', german: 'German', japanese: 'Japanese' }) }
    ]
  };
})(window);
