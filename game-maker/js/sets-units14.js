/* Game Maker: Balanced Units 1-4 Revision Packs (Grade 3 & Grade 4).
   Curated ~36-question packs with equal representation across Unit 1, Unit 2, Unit 3, and Unit 4. */
(function (root) {
  'use strict';
  var GM = root.GM = root.GM || {};
  function rows(list, grade, unit) {
    return list.map(function (r) {
      return {
        q: r[0],
        a: r[1],
        w: [r[2], r[3]].filter(Boolean),
        pic: r[4] || '',
        skill: r[5] || 'Words',
        grade: grade,
        unit: unit
      };
    });
  }
  function itemsOf(id) {
    var s = (GM.sets || []).filter(function (x) { return x.id === id; })[0];
    return s ? s.items.slice() : [];
  }
  function takeNonListening(list, n) {
    var clean = list.filter(function (it) { return it.skill !== 'Listening'; });
    var out = [], step = Math.max(1, clean.length / n);
    for (var i = 0; i < n && Math.floor(i * step) < clean.length; i++) {
      out.push(clean[Math.floor(i * step)]);
    }
    return out;
  }

  var R = {
    3: {
      u1: [
        ['My room is a ___. Toys are everywhere!', 'mess', 'plan', 'mirror', '🧸', 'Words'],
        ['Please ___ your room. Put the toys away.', 'tidy', 'invent', 'drop', '🧹', 'Words'],
        ['It doesn’t work yet. Don’t stop — ___ again!', 'try', 'sleep', 'hide', '💪', 'Words'],
        ['Clara builds a ___ to clean her room.', 'machine', 'mountain', 'museum', '🤖', 'Reading'],
        ['What does “invent” mean?', 'make something new', 'eat your lunch', 'sleep all day', '💡', 'Words'],
        ['A beam bridge is ___ and flat.', 'strong', 'hungry', 'sleepy', '🌉', 'Words'],
        ['Which material floats on water?', 'wood', 'heavy stone', 'metal coins', '🪵', 'Reading'],
        ['Does a heavy stone float or sink in water?', 'It sinks.', 'It floats.', 'It flies.', '🪨', 'Sentences']
      ],
      u2: [
        ['Choose the right word: “I am thankful ___ my kind teacher.”', 'for', 'to', 'at', '🙏', 'Sentences'],
        ['Choose the right word: “They are thankful ___ the delicious food.”', 'for', 'with', 'in', '🍎', 'Sentences'],
        ['There ___ a bright full moon in the sky tonight.', 'is', 'are', 'were', '🌕', 'Sentences'],
        ['There ___ pink potatoes under the soil.', 'are', 'is', 'am', '🥔', 'Sentences'],
        ['There ___ a red pineapple on the table.', 'is', 'are', 'were', '🍍', 'Sentences'],
        ['Complete the polite question: “Can we ___ outside, Mom?”', 'go', 'goes', 'going', '🌳', 'Sentences'],
        ['Why are they happy? ___ harvest time is here!', 'Because', 'So', 'Instead', '🌾', 'Sentences'],
        ['The opposite of FAST is ___.', 'slow', 'tall', 'left', '🐢', 'Words']
      ],
      u3: [
        ['Long ago, people ___ for things. They gave a goat for grain.', 'bartered', 'saved', 'painted', '🐐', 'Words'],
        ['A credit card is made of ___.', 'plastic', 'grain', 'shells', '💳', 'Words'],
        ['What does “expensive” mean?', 'costs a lot of money', 'costs no money', 'very small', '💰', 'Words'],
        ['The ___ takes your money in a shop.', 'cashier', 'farmer', 'guard', '🧾', 'Words'],
        ['Paige ___ through the park yesterday.', 'walked', 'walk', 'walking', '🚶‍♀️', 'Sentences'],
        ['Paige ___ buy the phone because she saved her money.', 'did not', 'do not', 'does not', '📱', 'Sentences'],
        ['Paper money is easier to carry ___ metal coins.', 'than', 'then', 'that', '💵', 'Sentences'],
        ['There ___ a beautiful black phone in the store.', 'was', 'were', 'are', '🏬', 'Sentences']
      ]
    },
    4: {
      u1: [
        ['A rabbit sees a fox. It stays very still. It can ___.', 'freeze', 'visualize', 'journey', '🐰', 'Words'],
        ['Every year, monarch butterflies go on a long ___.', 'journey', 'workout', 'platform', '🦋', 'Words'],
        ['When I read, I ___ the story. I make pictures in my head.', 'visualize', 'freeze', 'chase', '💭', 'Words'],
        ['Alice sat by the tree. She felt tired and ___.', 'sleepy', 'noisy', 'electric', '😴', 'Reading'],
        ['___ did Alice chase? — A White Rabbit!', 'Who', 'Where', 'When', '🐇', 'Sentences'],
        ['___ was Alice sleepy? — Because she was bored.', 'Why', 'Who', 'Where', '❓', 'Sentences'],
        ['___ did Alice fall? — Down a deep rabbit hole.', 'Where', 'Who', 'Why', '🕳️', 'Sentences'],
        ['Yesterday Alice ___ the White Rabbit.', 'chased', 'chase', 'chasing', '🏃‍♀️', 'Sentences']
      ],
      u2: [
        ['What is a VET?', 'a doctor who helps sick or hurt animals', 'a person who drives a train', 'a painter in a museum', '🩺', 'Words'],
        ['What is a NEEDLE on a pine tree?', 'a thin, sharp green leaf', 'a big round yellow flower', 'a wooden boat on a lake', '🌲', 'Words'],
        ['Pine trees make cones instead ___ flowers.', 'of', 'to', 'for', '🌲', 'Sentences'],
        ['Animals grow thick winter fur ___ they can stay warm.', 'so', 'instead', 'but', '🐻', 'Sentences'],
        ['What is the past tense of BUILD?', 'built', 'builded', 'building', '🏠', 'Sentences'],
        ['What is the past tense of GROW?', 'grew', 'growed', 'growing', '🌱', 'Sentences'],
        ['What is the past tense of PAY?', 'paid', 'payed', 'paying', '🪙', 'Sentences'],
        ['What is the past tense of GIVE?', 'gave', 'gived', 'giving', '🎁', 'Sentences']
      ],
      u3: [
        ['Gasoline cars are ___. They make a lot of loud sound.', 'noisy', 'quiet', 'tiny', '🚗', 'Words'],
        ['A car uses ___ to move: gasoline, electricity, or solar power.', 'energy', 'shells', 'statues', '⚡', 'Words'],
        ['What does “thin ice” mean?', 'not thick; easy to crack and break', 'very thick and strong', 'hot and dry', '🧊', 'Words'],
        ['What does “trap” mean?', 'a place you cannot get out of', 'a clean electric car', 'a warm winter coat', '🕳️', 'Words'],
        ['After many warm winters, the Arctic ice ___ thin.', 'was', 'were', 'are', '🐻‍❄️', 'Sentences'],
        ['Gasoline cars ___ fast, but they make dirty smoke.', 'are', 'is', 'am', '💨', 'Sentences'],
        ['Electric cars are clean, ___ they can be expensive.', 'but', 'because', 'so', '🔋', 'Sentences'],
        ['I ride my bike ___ bikes do not make the air dirty.', 'because', 'but', 'then', '🚲', 'Sentences']
      ]
    }
  };

  /* Dedicated Tomorrow Unit 1 Pro Packs (18 rich questions each — Grade 3 & Grade 4) for Cannon 3D, Bowling 3D & Bomb 3D! */
  var U1_G3_PRO = [
    ['What does Clara draw FIRST before building her machine?', 'a blueprint plan', 'a mud bucket', 'a pillow', '📐', 'Reading'],
    ['Clara builds a clever ___ to tidy her messy room.', 'machine', 'mountain', 'museum', '🤖', 'Words'],
    ['What does "INVENT" mean?', 'make something brand new', 'go to sleep', 'hide your socks', '💡', 'Words'],
    ['Which part helps Clara\'s robot sweep the floor clean?', 'a soft broom', 'giant bubbles', 'heavy mud', '🧹', 'Reading'],
    ['Which round parts help heavy machines roll easily?', 'wheels', 'pillows', 'mirrors', '🛞', 'Words'],
    ['Which shiny glass part reflects light and helps you see behind?', 'a mirror', 'a broom', 'a sock', '🪞', 'Words'],
    ['My bedroom is so clean and neat! Everything is in place. It is ___.', 'tidy', 'messy', 'sleepy', '✨', 'Words'],
    ['Her first try threw a pillow! Clara fixed it to ___ her invention.', 'improve', 'quit', 'hide', '🔧', 'Reading'],
    ['Which sequence order is correct?', 'First → Next → Then → Last', 'Last → First → Next', 'Next → Last → First', '🎬', 'Reading'],
    ['Which word starts with the cl- blend?', 'clever', 'broom', 'mud', '👏', 'Phonics'],
    ['Which word ALSO starts with the cl- blend?', 'clean', 'wheel', 'plan', '🧼', 'Phonics'],
    ['Pick the cl- blend word: "Look at the big white ___ in the sky!"', 'cloud', 'sock', 'box', '☁️', 'Phonics'],
    ['Pick the cl- blend word: "Check the ___ to see the time!"', 'clock', 'broom', 'mirror', '⏰', 'Phonics'],
    ['Where do real inventors get good ideas in "My Good Ideas Book"?', 'from nature & everyday problems', 'from throwing pillows', 'from never testing', '🌿', 'Reading'],
    ['It didn\'t work on try #1! What does a smart inventor do?', 'test it and try again', 'throw it away forever', 'take a nap', '💪', 'Reading'],
    ['What is a PROBLEM?', 'something difficult you want to fix', 'a shiny gold trophy', 'a clean tidy bed', '❓', 'Words'],
    ['Complete the 3-point sentence: "First, Clara ___ a clever plan."', 'draws', 'eating', 'mud', '✏️', 'Sentences'],
    ['Complete the 3-point sentence: "The robot sweeps socks ___ the floor."', 'off', 'because', 'clever', '🤖', 'Sentences']
  ];

  var U1_G4_PRO = [
    ['Why did the sleepy Brain want to QUIT at the start of the story?', 'It felt tired and wanted to nap.', 'It won a trophy.', 'It drank tea.', '🧠', 'Reading'],
    ['When you read a story, you paint a movie in your mind. That means you ___.', 'visualize', 'freeze', 'yawn', '🔭', 'Words'],
    ['What are the different working zones inside your brain called?', 'lobes', 'wheels', 'pillows', '⚡', 'Words'],
    ['What wakes up your brain lobes and makes pathways faster?', 'reading exciting books', 'taking a nap all day', 'throwing a mallet', '📖', 'Reading'],
    ['WHO did Alice chase down the deep rabbit hole?', 'a busy White Rabbit', 'a polar bear', 'Clara\'s robot', '🐇', 'Reading'],
    ['WHAT lined the walls of the deep rabbit hole?', 'wooden book shelves', 'soap bubbles', 'bowling pins', '📚', 'Reading'],
    ['WHAT tiny shiny object unlocks Alice\'s hidden Wonderland door?', 'a tiny golden key', 'a fluffy pillow', 'a toy mallet', '🗝️', 'Reading'],
    ['WHAT glowing bottle was sitting on the glass table in Wonderland?', 'a "DRINK ME" potion', 'a mud bucket', 'a broom', '🧪', 'Words'],
    ['Reading gives your brain great exercise — a real brain ___!', 'workout', 'nap', 'mistake', '💪', 'Words'],
    ['Which skill means looking fast at Titles, Headings & Pictures first?', 'skimming', 'sleeping', 'shouting', '👀', 'Reading'],
    ['Which word ends with -er (a person who reads)?', 'reader', 'sleepy', 'potion', '📖', 'Phonics'],
    ['Which word ends with -er (a person who thinks)?', 'thinker', 'rabbit', 'shelf', '💭', 'Phonics'],
    ['Which word ends with -er (a person who writes stories)?', 'writer', 'wonderland', 'door', '✍️', 'Phonics'],
    ['Which word ends with -er (means quicker)?', 'faster', 'lobes', 'key', '🚀', 'Phonics'],
    ['What is the past tense of CHASE? "Alice ___ the White Rabbit."', 'chased', 'chase', 'chasing', '🏃‍♀️', 'Sentences'],
    ['Pick the right Question Word: "___ did Alice fall? — Down a rabbit hole."', 'Where', 'Who', 'When', '🕳️', 'Sentences'],
    ['Pick the right Question Word: "___ is reading important? — It grows your brain!"', 'Why', 'Where', 'Who', '❓', 'Sentences'],
    ['Complete the 3-point sentence: "Reading is important ___ it grows my imagination."', 'because', 'sleepy', 'key', '🌟', 'Sentences']
  ];

  var U2_G4_PRO = [
    // 9 Forests questions (Deciduous, Coniferous, Hibernate, Adapt, Survive, Seasons)
    ['Which trees lose their leaves in autumn?', 'deciduous trees', 'coniferous trees', 'palm trees', '🍂', 'Words'],
    ['Which trees keep their green needles and cones all winter?', 'coniferous trees', 'deciduous trees', 'flower trees', '🌲', 'Words'],
    ['What does "hibernate" mean?', 'sleep through the cold winter', 'fly south for summer', 'climb tall trees', '🐻', 'Words'],
    ['Why do bears hibernate in winter?', 'to save energy when food is scarce', 'because they hate rain', 'to find gold seeds', '❄️', 'Reading'],
    ['How does a snowshoe hare adapt in winter?', 'its fur turns white in the snow', 'it grows big wings', 'it builds a brick house', '🐇', 'Reading'],
    ['What does "adapt" mean?', 'change to live in a habitat', 'forget your homework', 'run away fast', '🌿', 'Words'],
    ['What does "survive" mean?', 'stay alive in a tough place', 'sleep until noon', 'paint a picture', '💪', 'Words'],
    ['Complete the 3-point sentence: "Bears hibernate ___ they can survive winter."', 'so', 'under', 'yesterday', '🐻', 'Sentences'],
    ['Pick the right Question Word: "___ do pine trees stay green in winter?"', 'Why', 'Who', 'When', '❓', 'Sentences'],
    // 9 The Swallow's Gift & 'ai' phonics/spelling questions
    ['Where did the mother swallow build her nest?', 'under the village roof', 'inside a dark cave', 'on a snowy mountain', '🏠', 'Reading'],
    ['Who kindly helped the injured baby swallow?', 'Go Ne', 'Wen Shu', 'the wolf', '🐦', 'Reading'],
    ['What magical gift did the swallow bring to Go Ne?', 'a glowing golden seed', 'a silver bicycle', 'a heavy stone', '✨', 'Reading'],
    ['What did jealous Wen Shu use to hurt a bird?', 'a slingshot', 'a telescope', 'a wooden flute', '🪨', 'Words'],
    ['Who cared for the injured baby swallow?', 'the vet', 'the baker', 'the sailor', '🩺', 'Words'],
    ['Which word has the long "ai" sound spelled A-I?', 'paid', 'hat', 'bed', '💰', 'Phonics'],
    ['Choose the correct "ai" spelling: "A slow ___ crawled in the rain."', 'snail', 'snale', 'snel', '🐌', 'Phonics'],
    ['Choose the correct "ai" spelling: "Go Ne ___ the vet to help the bird."', 'paid', 'pade', 'pad', '🩺', 'Phonics'],
    ['Complete the 3-point sentence: "Go Ne got a golden seed ___ he was kind."', 'because', 'under', 'quickly', '🌟', 'Sentences']
  ];

  GM.sets = GM.sets || [];
  GM.sets.unshift({
    id: 'u2-g4-pro',
    title: 'Unit 2 Pro · Grade 4: Forests & The Swallow\'s Gift (18 Qs)',
    sub: 'Deciduous & Coniferous Forests + Adaptation + The Swallow\'s Gift + "ai" Phonics',
    grade: 4,
    unit: 2,
    skill: 'Reading & Words',
    e: '🌲',
    items: rows(U2_G4_PRO, 4, 2)
  });
  /* Dedicated Unit 2 Grade 3 Pro Pack (18 rich questions) & Unit 3 Grade 4 Pro Pack (18 rich questions) for Cannon 3D, Bowling 3D, Bomb 3D & Slingshot Pro! */
  var U2_G3_PRO = [
    ['When do families in Korea celebrate Chuseok?', 'in autumn under the full moon', 'in winter snow', 'on a rainy Monday', '🌕', 'Reading'],
    ['What does "HARVEST" mean?', 'gathering ripe crops from the field', 'going to sleep early', 'painting a wall', '🌾', 'Words'],
    ['What is a "FEAST"?', 'a huge special meal shared with family', 'a tiny snack box', 'a pair of shoes', '🍲', 'Words'],
    ['During Chuseok, families thank their ___.', 'ancestors', 'robots', 'penguins', '🙏', 'Reading'],
    ['To make cloth on a loom, people ___ threads over and under.', 'weave', 'kick', 'drop', '🧵', 'Words'],
    ['What sweet half-moon rice cakes do families make for Chuseok?', 'songpyeon', 'ice cream cones', 'pizza slices', '🥟', 'Reading'],
    ['Where does the story "First Harvest" take place?', 'inside a glass dome on Mars', 'in a deep ocean submarine', 'at a winter ski lodge', '🚀', 'Reading'],
    ['Ruth and August feel ___ that their crops might not grow on Mars.', 'worried', 'sleepy', 'bored', '😟', 'Words'],
    ['What are "CROPS"?', 'plants grown by farmers for food', 'metal coins in a bank', 'heavy wooden chairs', '🍅', 'Words'],
    ['Which word ends with the -st blend?', 'harvest', 'moon', 'cloth', '🔤', 'Phonics'],
    ['Which word ALSO ends with the -st blend?', 'feast', 'weave', 'grain', '✨', 'Phonics'],
    ['What two clues tell us the SETTING of a story?', 'Where and When it happens', 'How fast you run', 'Who has the biggest hat', '🗺️', 'Reading'],
    ['Choose the right sentence: "I am thankful ___ my family."', 'for', 'at', 'under', '💛', 'Sentences'],
    ['Choose the right verb: "There ___ a bright full moon tonight."', 'is', 'are', 'were', '🌙', 'Sentences'],
    ['Choose the right verb: "There ___ fresh green crops in the dome!"', 'are', 'is', 'am', '🌱', 'Sentences'],
    ['What grew at last inside the Mars space dome?', 'fresh red tomatoes and crisp crops', 'giant snowmen', 'wooden boats', '🥗', 'Reading'],
    ['Why do both Chuseok and First Harvest have a big celebration?', 'Because everyone is thankful for the harvest!', 'Because it is bedtime', 'Because school is closed', '🎉', 'Reading'],
    ['Complete the full sentence: "We celebrate Chuseok ___ we are thankful."', 'because', 'under', 'fast', '🗣️', 'Sentences']
  ];

  var U3_G4_PRO = [
    ['What does "BARTER" mean?', 'trade goods directly without money', 'hide coins in a jar', 'draw a picture', '🤝', 'Words'],
    ['Why was bartering fish for grain a PROBLEM?', 'Maybe the baker did not want your fish!', 'Fish are too colorful', 'Grain is invisible', '🐟', 'Reading'],
    ['What SOLUTION fixed the barter problem long ago?', 'round metal coins', 'giant rocks', 'paper planes', '🪙', 'Reading'],
    ['Why were bags of metal coins a PROBLEM for travelers?', 'They were too heavy to carry far!', 'They melted in the rain', 'They flew away', '🎒', 'Reading'],
    ['What lighter SOLUTION did people invent after metal coins?', 'paper bills', 'stone wheels', 'glass jars', '💵', 'Reading'],
    ['What is a bank or credit card made of today?', 'plastic', 'wood', 'shells', '💳', 'Words'],
    ['Who do you pay at the shop counter?', 'the cashier', 'the pilot', 'the gardener', '🧾', 'Words'],
    ['If a gold watch costs a lot of money, it is very ___.', 'expensive', 'sleepy', 'tiny', '💎', 'Words'],
    ['What does "VALUABLE" mean?', 'worth a lot or very important', 'broken and old', 'cold and wet', '⭐', 'Words'],
    ['What does "SAVE" mean?', 'keep money safely for a bigger goal later', 'spend every coin today', 'drop money on the road', '🏦', 'Words'],
    ['Which word has the r-controlled "ar" sound?', 'market', 'coin', 'bill', '🔤', 'Phonics'],
    ['Which word ALSO has the r-controlled "ar" sound?', 'card', 'save', 'shop', '✨', 'Phonics'],
    ['In "The $100 Bill", where did Paige find the bill?', 'in the park', 'on a spaceship', 'under her bed', '🌳', 'Reading'],
    ['What did Paige want to buy in the shop window?', 'a new black phone', 'a red bicycle', 'a giant drum', '📱', 'Reading'],
    ['Did Paige buy the phone with the $100 bill?', 'No, she did not.', 'Yes, she bought two.', 'She threw it away.', '💭', 'Reading'],
    ['Choose the right comparison: "Paper bills are lighter ___ metal coins."', 'than', 'then', 'that', '⚖️', 'Sentences'],
    ['Choose the right past tense: "Paige ___ through the park yesterday."', 'walked', 'walk', 'walking', '🚶‍♀️', 'Sentences'],
    ['Which is a Problem → Solution pair?', 'Heavy coins → Paper bills', 'Red apple → Blue sky', 'Fast train → Loud drum', '💡', 'Reading']
  ];

  GM.sets.unshift({
    id: 'u3-g4-pro',
    title: 'Unit 3 Pro · Grade 4: How Much Is It? Money Market (18 Qs)',
    sub: 'History of Money + The $100 Bill + Problem & Solution + ar Phonics',
    grade: 4,
    unit: 3,
    skill: 'Reading & Words',
    e: '🪙',
    items: rows(U3_G4_PRO, 4, 3)
  });
  GM.sets.unshift({
    id: 'u2-g3-pro',
    title: 'Unit 2 Pro · Grade 3: Thank You! Chuseok & Mars Harvest (18 Qs)',
    sub: 'Chuseok Festival + First Harvest on Mars + Setting + -st Blend',
    grade: 3,
    unit: 2,
    skill: 'Reading & Words',
    e: '🌕',
    items: rows(U2_G3_PRO, 3, 2)
  });

  GM.sets.unshift({
    id: 'u1-g4-pro',
    title: 'Unit 1 Pro · Grade 4: Brain Hub & Wonderland (18 Qs)',
    sub: 'Alice in Wonderland + Learning & Your Brain + -er + Skimming',
    grade: 4,
    unit: 1,
    skill: 'Reading & Words',
    e: '🗝️',
    items: rows(U1_G4_PRO, 4, 1)
  });
  GM.sets.unshift({
    id: 'u1-g3-pro',
    title: 'Unit 1 Pro · Grade 3: Clara\'s Robot Workshop (18 Qs)',
    sub: 'After-School Inventor + Good Ideas Book + cl- Blend + Sequence',
    grade: 3,
    unit: 1,
    skill: 'Reading & Words',
    e: '🤖',
    items: rows(U1_G3_PRO, 3, 1)
  });
  GM.sets.push({
    id: 'u14-g3',
    title: 'Units 1–4 Mix · Grade 3 (All 4 Units)',
    sub: 'Balanced Review: Inventions, Thank You, Money & What Happened',
    grade: 3,
    unit: 0,
    skill: '',
    e: '🔁',
    items: rows(R[3].u1, 3, 1).concat(rows(R[3].u2, 3, 2), rows(R[3].u3, 3, 3), takeNonListening(itemsOf('u4-g3'), 10))
  });
  GM.sets.push({
    id: 'u14-g4',
    title: 'Units 1–4 Mix · Grade 4 (All 4 Units)',
    sub: 'Balanced Review: Reading, Habitats, Changing World & Teamwork',
    grade: 4,
    unit: 0,
    skill: '',
    e: '🔁',
    items: rows(R[4].u1, 4, 1).concat(rows(R[4].u2, 4, 2), rows(R[4].u3, 4, 3), takeNonListening(itemsOf('u4-g4'), 10))
  });

  /* Calm lesson "The $100 Bill" (calm-lessons/): short questions with the story pictures. */
  GM.sets.push({
    id: 'calm-g4-bill',
    title: 'Calm Lesson · The $100 Bill',
    sub: 'Easy story questions with pictures',
    grade: 4,
    unit: 3,
    skill: 'Reading',
    e: '💵',
    items: [
      { q: "What did Paige find?", a: "money", w: ["a dog", "a hat"], img: 'calm-lessons/g4-bill/art/s_find_bill.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "Where was Paige?", a: "in the park", w: ["at school", "in bed"], img: 'calm-lessons/g4-bill/art/s_find_bill.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "She put it in her ___.", a: "pocket", w: ["pizza", "park"], img: 'calm-lessons/g4-bill/art/s_pocket_it.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "What did Paige want?", a: "a phone", w: ["a cake", "a cat"], img: 'calm-lessons/g4-bill/art/s_phone_window.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "Did she buy the phone?", a: "No, she didn't.", w: ["Yes, she did.", "She bought two."], img: 'calm-lessons/g4-bill/art/s_cashier_no.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "How was Dad?", a: "tired", w: ["happy", "angry"], img: 'calm-lessons/g4-bill/art/s_dad_kitchen.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "Who gave the money?", a: "Paige", w: ["Dad", "Jodie"], img: 'calm-lessons/g4-bill/art/s_show_money.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "What did they eat?", a: "pizza", w: ["soup", "cake"], img: 'calm-lessons/g4-bill/art/s_pizza_dinner.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "How did they feel at the end?", a: "happy", w: ["sad", "tired"], img: 'calm-lessons/g4-bill/art/s_pizza_dinner.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "Paige ___ in the park.", a: "walked", w: ["walk", "walking"], img: 'calm-lessons/g4-bill/art/s_find_bill.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "They ___ pizza.", a: "ate", w: ["eat", "eating"], img: 'calm-lessons/g4-bill/art/s_pizza_dinner.webp', skill: 'Reading', g: 4, u: 3 },
      { q: "Dad ___ tired.", a: "was", w: ["were", "are"], img: 'calm-lessons/g4-bill/art/s_dad_kitchen.webp', skill: 'Reading', g: 4, u: 3 }
    ]
  });
  /* Calm Lesson · The Snow Day (Grade 3) */
  GM.sets.push({
    id: 'calm-g3-snow',
    title: 'Calm Lesson · The Snow Day',
    sub: 'Easy story questions with pictures',
    grade: 3,
    unit: 5,
    skill: 'Reading',
    e: '⛄',
    items: [
      { q: "What was on the house?", a: "snow", w: ["soup", "a cat"], sent: "There was snow on the house.", img: 'season2-winter-speaking/art/g4_hero_weekend.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "How was the day?", a: "cold", w: ["hot", "rainy"], sent: "It was a cold day.", img: 'season2-winter-speaking/art/g4_hero_weekend.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "What did they make?", a: "a snowman", w: ["a cake", "a house"], sent: "They made a snowman.", img: 'season2-winter-speaking/art/g3_charades_scene.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "The children ___ outside.", a: "played", w: ["play", "playing"], sent: "The children played outside.", img: 'season2-winter-speaking/art/g3_charades_scene.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "What did Sam have?", a: "a red hat", w: ["a green bag", "a blue dog"], sent: "Sam had a red hat.", img: 'season2-winter-speaking/art/g3_spot_a.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "Who sat next to Sam?", a: "a cat", w: ["a girl", "a bear"], sent: "A cat sat next to Sam.", img: 'season2-winter-speaking/art/g3_spot_a.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "Where did they walk?", a: "to the town", w: ["to school", "to bed"], sent: "They walked to the town.", img: 'season2-winter-speaking/art/g3_hero_market.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "They ___ many people.", a: "saw", w: ["see", "seeing"], sent: "They saw many people.", img: 'season2-winter-speaking/art/g3_hero_market.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "What did they eat?", a: "soup and cookies", w: ["pizza", "apples"], sent: "They ate soup and cookies.", img: 'season2-winter-speaking/art/g3_cafe_menu.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "They ___ cold.", a: "were", w: ["was", "is"], sent: "They were cold.", img: 'season2-winter-speaking/art/g3_cafe_menu.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "What was in the sky?", a: "a big lantern", w: ["a snowman", "a sled"], sent: "There was a big lantern in the sky.", img: 'season2-winter-speaking/art/g3_lantern_finish.webp', skill: 'Reading', g: 3, u: 5 },
      { q: "How did they feel at night?", a: "happy", w: ["sad", "angry"], sent: "They were happy.", img: 'season2-winter-speaking/art/g3_lantern_finish.webp', skill: 'Reading', g: 3, u: 5 }
    ]
  });
  /* Calm Lesson · First Harvest on Mars (Grade 3 Unit 2) */
  GM.sets.push({
    id: 'calm-g3-mars',
    title: 'Calm Lesson · First Harvest on Mars',
    sub: 'Grade 3 Unit 2 story questions with Pixar pictures',
    grade: 3,
    unit: 2,
    skill: 'Reading',
    e: '🚀',
    items: [
      { q: "Where did Ruth and August live?", a: "on Mars", w: ["in a boat", "at a zoo"], sent: "They lived on Mars.", img: 'unit2-g3-lessons/art/planet_mars.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What colour was the ground on Mars?", a: "red", w: ["blue", "green"], sent: "The ground was red.", img: 'unit2-g3-lessons/art/planet_mars.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What did they build to grow plants?", a: "a glass dome", w: ["a snowman", "a train"], sent: "They built a glass dome.", img: 'unit2-g3-lessons/art/dome_greenhouse.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What did they plant inside the dome?", a: "green crops", w: ["gold coins", "red hats"], sent: "They planted green crops.", img: 'unit2-g3-lessons/art/dome_greenhouse.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "How did everyone feel at first?", a: "worried", w: ["bored", "sleepy"], sent: "Everyone was worried.", img: 'unit2-g3-lessons/art/dad_worried.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What did they give the seeds every day?", a: "water and warm light", w: ["ice cream", "heavy rocks"], sent: "They gave the seeds water and warm light.", img: 'unit2-g3-lessons/art/seedling_sun.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What grew fast inside the dome?", a: "tomatoes and carrots", w: ["cookies and soup", "shoes and coats"], sent: "Tomatoes and carrots grew fast.", img: 'unit2-g3-lessons/art/striped_tomatoes.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "What did they share at the end?", a: "a big harvest feast", w: ["a quiet nap", "a broken box"], sent: "They shared a big harvest feast.", img: 'unit2-g3-lessons/art/feast_table.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "How did everyone feel at the feast?", a: "thankful", w: ["angry", "worried"], sent: "Everyone was thankful.", img: 'unit2-g3-lessons/art/feast_table.webp', skill: 'Reading', g: 3, u: 2 },
      { q: "Which word ends with -st?", a: "harvest", w: ["dome", "moon"], sent: "Harvest ends with -st.", img: 'unit2-g3-lessons/art/bg_festival_yard.webp', skill: 'Phonics', g: 3, u: 2 },
      { q: "They ___ green crops on Mars.", a: "planted", w: ["plant", "planting"], sent: "They planted green crops on Mars.", img: 'unit2-g3-lessons/art/dome_greenhouse.webp', skill: 'Sentences', g: 3, u: 2 },
      { q: "Everyone ___ thankful for the feast.", a: "was", w: ["were", "are"], sent: "Everyone was thankful for the feast.", img: 'unit2-g3-lessons/art/feast_table.webp', skill: 'Sentences', g: 3, u: 2 }
    ]
  });
  /* Calm Lesson · Late for the Show! (Grade 4 Unit 4) */
  GM.sets.push({
    id: 'calm-g4-show',
    title: 'Calm Lesson · Late for the Show!',
    sub: 'Grade 4 Unit 4 story questions with Pixar pictures',
    grade: 4,
    unit: 4,
    skill: 'Reading',
    e: '🎭',
    items: [
      { q: "What big event did Harry have?", a: "a school play", w: ["a snow day", "a boat race"], sent: "Harry had a big school play.", img: 'review-g4-show/art/c_harry_tree.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "How did Harry feel at the start?", a: "excited", w: ["sleepy", "angry"], sent: "He was excited.", img: 'review-g4-show/art/c_harry_tree.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "Why was the car stuck on the road?", a: "slow traffic", w: ["heavy snow", "a giant cat"], sent: "The traffic was very slow.", img: 'review-g4-show/art/o_traffic.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "Where did they run next?", a: "to the platform", w: ["to the beach", "to the kitchen"], sent: "They ran to the platform.", img: 'review-g4-show/art/bg_platform.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "What did they want to catch?", a: "the train", w: ["a fish", "a kite"], sent: "They wanted to catch the train.", img: 'review-g4-show/art/o_train.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "What did Harry look at?", a: "the clock", w: ["a menu", "a coin"], sent: "Harry looked at the clock.", img: 'review-g4-show/art/o_clock.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "What happened when Harry saw the time?", a: "His heart sank.", w: ["He fell asleep.", "He ate pizza."], sent: "His heart sank!", img: 'review-g4-show/art/o_clock.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "How did his team act backstage?", a: "calm and together", w: ["loud and angry", "slow and bored"], sent: "His team stayed calm and worked together.", img: 'review-g4-show/art/c_mr_williams.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "What opened on the stage?", a: "the red curtain", w: ["a glass dome", "a wooden door"], sent: "The red curtain opened.", img: 'review-g4-show/art/o_curtain.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "What did everyone do at the end?", a: "cheered loudly", w: ["went home early", "cried"], sent: "Everyone cheered loudly!", img: 'review-g4-show/art/bg_stage.webp', skill: 'Reading', g: 4, u: 4 },
      { q: "They ___ to the platform.", a: "ran", w: ["run", "running"], sent: "They ran to the platform.", img: 'review-g4-show/art/bg_platform.webp', skill: 'Sentences', g: 4, u: 4 },
      { q: "The red curtain ___ and everyone cheered.", a: "opened", w: ["open", "opening"], sent: "The red curtain opened.", img: 'review-g4-show/art/bg_stage.webp', skill: 'Sentences', g: 4, u: 4 }
    ]
  });
})(typeof window !== 'undefined' ? window : this);
