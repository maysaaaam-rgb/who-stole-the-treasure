/* ============================================================================
   UNIT 6 QUESTION SETS — GLOBAL READINGS 2 (GRADE 3) & GLOBAL READINGS 3 (GRADE 4)
   Matched directly to Macmillan Digital Student's Books pp. 88–103.
   Compatible with both Game Maker (s.items + w[]) and Slingshot Pro (s.questions).
   ============================================================================ */
(function () {
  'use strict';
  var GM = window.GM = window.GM || {};
  GM.sets = GM.sets || [];

  function q(text, a, w1, w2, w3, pic) {
    var wrongs = [w1, w2, w3].filter(Boolean);
    return {
      q: text,
      a: a,
      w: wrongs,
      choices: [a].concat(wrongs),
      pic: pic || '📘',
      unit: 6,
      skill: 'Reading'
    };
  }

  var u6Sets = [
    {
      id: 'g3-u6-mega',
      grade: 3,
      unit: 6,
      title: 'G3 Unit 6 · Look What I Made (Pablo & Gaudí)',
      icon: '🏛️',
      tag: 'Unit 6 · Fact vs. Opinion & wh-',
      desc: 'The Superstar (Pablo, Whitney, Mateo Martinez) & Visit Gaudí\'s World (Casa Batlló, Park Güell, Casa Milà).',
      questions: [
        q('Who is the sculptor in "The Superstar"?', 'Pablo', 'Mateo', 'Gaudí', 'Josep', '🗿'),
        q('Who is Mateo Martinez\'s assistant?', 'Whitney', 'Clara', 'Jannah', 'Amy', '📋'),
        q('Where does Pablo build and fix his statue?', 'In his workshop', 'At the park', 'In a cave', 'On a boat', '🛠️'),
        q('What did Mateo\'s brother want Pablo to change on the statue?', 'Make the beard longer and curlier', 'Paint it green', 'Make it shorter', 'Add wings', '🧔'),
        q('What did Mateo\'s mother want Pablo to make much bigger?', 'The arms and hands', 'The hat', 'The shoes', 'The nose', '💪'),
        q('Which word starts with the wh- digraph?', 'whisper', 'bench', 'coral', 'cave', '🔤'),
        q('Which word starts with the wh- digraph?', 'whale', 'world', 'workshop', 'wall', '🐳'),
        q('Who was Antoni Gaudí?', 'A famous architect in Barcelona, Spain', 'A movie superstar', 'A chef in Scotland', 'A museum guard', '🏛️'),
        q('Where did Antoni Gaudí look for building ideas?', 'In nature', 'In video games', 'Inside a freezer', 'On Mars', '🌿'),
        q('Which Gaudí building uses sea coral colors and bone shapes?', 'Casa Batlló', 'The Louvre', 'Big Ben', 'A time capsule', '🪸'),
        q('What famous mosaic animal sits in Park Güell?', 'A lizard', 'A polar bear', 'A whale', 'A swallow', '🦎'),
        q('What does the long bench in Park Güell look like?', 'A sea snake', 'A rocket', 'A chariot', 'A tree trunk', '🐍'),
        q('Why is Casa Milà nicknamed "The Quarry"?', 'The front looks like dug stone and part of the inside looks like a cave', 'It is made of chocolate', 'It floats on water', 'It has a roller coaster', '🪨'),
        q('FACT or OPINION: "Antoni Gaudí was born in 1852."', 'Fact', 'Opinion', 'Question', 'Guess', '📅'),
        q('FACT or OPINION: "Park Güell is a wonderful park."', 'Opinion', 'Fact', 'Date', 'Map', '💭'),
        q('FACT or OPINION: "Someone stole the Mona Lisa in 1911."', 'Fact', 'Opinion', 'Dream', 'Story', '🖼️'),
        q('FACT or OPINION: "Casa Milà is an ugly building."', 'Opinion', 'Fact', 'Rule', 'Clue', '💭'),
        q('What is an architect\'s job?', 'To plan and design buildings', 'To bake chocolate cake', 'To drive a chariot', 'To fix bicycles', '📐')
      ]
    },
    {
      id: 'g4-u6-mega',
      grade: 4,
      unit: 6,
      title: 'G4 Unit 6 · That Looks Good (Little Chef & Young Chefs)',
      icon: '👨‍🍳',
      tag: 'Unit 6 · Scanning & final -old',
      desc: 'Little Chef (Marisa, Amy, Carlo) & Too Young to Cook? (Mikaila Ulmer\'s Me & the Bees Lemonade & Fraser Doherty\'s SuperJam).',
      questions: [
        q('How much time do contestants have on "Little Chef"?', 'One hour (60 minutes)', 'Ten minutes', 'Three hours', 'Two days', '⏱️'),
        q('What dessert does Marisa start making first?', 'Caramel Tower', 'The Frozen Tree', 'Too Much Chocolate Cake', 'SuperJam', '🍮'),
        q('What happened to Marisa\'s Caramel Tower with 20 minutes left?', 'It collapsed and fell down', 'It froze into ice', 'It flew out the window', 'A judge ate it early', '💥'),
        q('What wise advice did Marisa\'s grandpa give her?', 'When life gives you lemons, make lemonade', 'Never use caramel', 'Always bake faster', 'Only cook chocolate', '🍋'),
        q('What did Marisa name her winning comeback dessert?', 'Lemonade', 'The Frozen Tree', 'SuperJam', 'Caramel Mountain', '🏆'),
        q('Who made "The Frozen Tree" with pineapple ice cream, strawberries, and lemon juice?', 'Amy', 'Marisa', 'Carlo', 'Fraser', '🍨'),
        q('Who baked "Too Much Chocolate Cake" with dark chocolate inside and white chocolate on top?', 'Carlo', 'Amy', 'Mikaila', 'Pablo', '🍫'),
        q('How old was Mikaila Ulmer when she started her lemonade business?', '4 years old', '14 years old', '10 years old', '20 years old', '🐝'),
        q('What is the name of Mikaila Ulmer\'s lemonade brand?', 'Me & the Bees Lemonade', 'SuperJam Juice', 'Lemon Tower', 'Caramel Bees', '🍯'),
        q('Which healthy seed is inside Mikaila\'s lemonade recipe?', 'Flaxseed', 'Pepper', 'Coffee beans', 'Salt crystals', '🌱'),
        q('What insects does Mikaila\'s lemonade business help protect?', 'Honeybees', 'Polar bears', 'Swallows', 'Lizards', '🐝'),
        q('How old was Fraser Doherty when he started making jam in Edinburgh, Scotland?', '14 years old', '4 years old', '8 years old', '24 years old', '🍓'),
        q('What makes Fraser\'s SuperJam healthier than regular jam?', 'It uses fruit with no extra sugar', 'It uses double white sugar', 'It is made of ice', 'It has melted caramel', '🍇'),
        q('Who does Fraser Doherty invite to his free SuperJam Tea Parties?', 'Elderly people', 'Astronauts', 'Movie stars', 'Pharaohs', '🫖'),
        q('Which word belongs to the final -old spelling family?', 'gold', 'glow', 'glad', 'good', '🔤'),
        q('Which word belongs to the final -old spelling family?', 'sold', 'salt', 'soup', 'soft', '🔤'),
        q('What reading skill helps you find a name, number, or ingredient super fast?', 'Scanning for specific information', 'Guessing with closed eyes', 'Reading backwards', 'Skipping every page', '🔍'),
        q('What did Marisa, Mikaila, and Fraser ALL share in common?', 'They learned cooking ideas or advice from their grandparents', 'They all lived in Barcelona', 'They all built stone towers', 'They all hated fruit', '💛')
      ]
    }
  ];

  u6Sets.forEach(function (s) {
    s.e = s.icon || '📘';
    s.sub = s.tag || s.desc || '';
    s.skill = 'Reading';
    s.showInAll = true;
    s.items = s.questions.map(function (it) { return Object.assign({}, it); });
    var idx = GM.sets.findIndex(function (x) { return x.id === s.id; });
    if (idx >= 0) GM.sets[idx] = s;
    else GM.sets.push(s);
  });
})();
