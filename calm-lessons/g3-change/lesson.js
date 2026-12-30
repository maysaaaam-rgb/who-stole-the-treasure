/* Calm lessons, Grade 3 · Unit 3: It Keeps Changing. Lesson 1 The Bear and I, lesson 2 Clean Cars.
   Own words, not the text of the book. Papers: unit-paper.html?l=g3-change */
(function () {
  var U = '../unit3-g4-lessons/art/', R = '../assets/unit3-arctic/';
  window.LESSON = {
    id: 'g3-change', title: 'It Keeps Changing', cover: 'b3', paper: 'unit-paper.html?l=g3-change',
    names: { 1: 'The Bear and I', 2: 'Clean Cars' },
    parts: ['Start', 'Film', 'Partners', 'Think', 'Write'],
    partsOf: { 2: ['Start', 'Film', 'Partners', 'Teams', 'Design'] },
    src: { fish: R + 'o_fish.png', hole: R + 'o_hole.png', bear: R + 'c_bear.png', man: U + 'c_young_fisherman.webp',
      gas: U + 'car_gasoline.webp', bio: U + 'car_biofuel.webp', ele: U + 'car_electric.webp', air: U + 'car_air.webp', sol: U + 'car_solar.webp' },
    teams: [
      { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
      { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
    ],
    scenes: {
      b1: { art: 'b1', pos: '60% 60%', text: 'A young man lived in a cold land.' },
      b2: { art: 'b2', pos: '50% 60%', text: 'He made a hole in the ice. He caught a fish.' },
      b3: { art: 'b3', pos: '60% 50%', text: 'A giant bear came. It took his fish!' },
      b4: { art: 'b4', pos: '40% 60%', text: 'The man ran away. The bear was his enemy.' },
      b5: { art: 'b5', pos: '50% 60%', text: 'One warm winter, the ice was thin. Crack! They fell in.' },
      b6: { art: 'b6', pos: '40% 50%', text: 'Now the man is old. He hopes to see the bear again.' },
      k1: { art: 'k1', pos: '50% 60%', text: 'Cars are everywhere. Many cars use gasoline.' },
      k2: { art: 'k2', pos: '50% 60%', text: 'Gasoline cars are noisy. They make the air dirty.' },
      k3: { art: 'k3', pos: '50% 60%', text: 'Electric cars are quiet and clean, but they are expensive.' },
      k4: { art: 'k4', pos: '50% 60%', text: 'Air cars are clean, but they are small and slow.' },
      k5: { art: 'k5', pos: '50% 60%', text: 'Solar cars use energy from the sun.' },
      k6: { art: 'k6', pos: '50% 60%', text: 'Clean cars help us have a clean world.' }
    },
    lessons: {
      1: [
        { k: 'job', part: 0, art: 'b1', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Three children? Two share A. Start only when it is quiet. (3 minutes)' },
        { k: 'zoom', part: 0, n: '1 / 4', art: 'b2', x: 62, y: 97, z: 4, word: 'a hole', guide: 'Every child writes the word. Spelling mistakes are fine. (4 minutes for all four)' },
        { k: 'zoom', part: 0, n: '2 / 4', art: 'b2', x: 62, y: 68, z: 7, word: 'a fish', guide: 'No calling out. They write first.' },
        { k: 'zoom', part: 0, n: '3 / 4', art: 'b3', x: 72, y: 20, z: 6, word: 'a bear', guide: 'Same again.' },
        { k: 'zoom', part: 0, n: '4 / 4', art: 'b6', x: 58, y: 88, z: 4, word: 'ice', guide: 'Same again. Then: pencils down.' },
        { k: 'film', part: 1, scenes: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], guide: 'Just watch. Let it play to the end. Do not stop it to explain. (2 minutes)' },
        { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. A young man lived in a cold land.'], ['B', 'Again, please.'], ['A', 'A young man lived in a cold land.']],
          turns: [
            { w: 'A', say: 'A reads. B writes.', sec: 160, words: ['line 1', 'line 3', 'line 5'], todo: 'Write the missing words.' },
            { w: 'B', say: 'Change. B reads. A writes.', sec: 160, words: ['line 2', 'line 4', 'line 6'], todo: 'Write the missing words.', model: [['B', 'Line 2. He made a hole in the ice.'], ['A', 'Again, please.'], ['B', 'He made a hole in the ice.']] }
          ], guide: 'Each paper has the words that the partner needs. They read, they do not show. (7 minutes)' },
        { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], sec: 14, guide: 'All the words are on the board now. They whisper every second line and check the spelling. (3 minutes)' },
        { k: 'sort', part: 3, say: 'Who is it? The man, the bear, or both?', boxes: [['man', 'M', 'the man'], ['bear', 'B', 'the bear'], ['b3', '2', 'both']], sec: 16,
          items: [['Big and white', 1], ['Has a yellow coat', 0], ['Likes fish', 2], ['Took the fish', 1], ['Ran away', 0], ['Fell in the water', 2]],
          after: 'So, are they the same or different?', guide: 'They write M, B or 2 (both). Hands stay down. This is the thinking part of the unit: the same and different. (5 minutes)' },
        { k: 'dictate', part: 3, say: 'Listen and draw.', steps: ['Draw a big bear on the right.', 'Draw a small man on the left.', 'Draw a hole in the ice.', 'Draw one fish. Who has the fish?'], art: 'b3', then: 'Is it the same?', after: 'Tell your partner one difference.', sec: 45, guide: 'The voice says each line two times. Fast drawing, no colours. (5 minutes)' },
        { k: 'write', part: 4, art: 'b6', say: 'The man sees the bear again. What happens?', frame: 'The man sees ___ . He gives the bear ___ . Now they are ___ .', words: ['the bear', 'a fish', 'a hat', 'friends', 'happy', 'old'], sec: 420, star: true, guide: 'Silent writing. The weaker ones copy and fill. The strong ones write their own ending, with because. (7 minutes)' },
        { k: 'end', part: 4, art: 'b5', say: 'Read your ending to me at the door.', guide: '3B: keep the papers, Clean Cars is on the back. 3A: collect the papers for the next lesson.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'k1', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
        { k: 'memory', part: 0, art: 'k1', say: 'Look for 15 seconds. No writing.', look: 15, then: 'Write 5 things you saw.', sec: 80, spots: [[52, 62, 'cars'], [16, 60, 'shops'], [47, 20, 'tall buildings'], [50, 90, 'a street'], [82, 74, 'a yellow taxi', 'up']], guide: 'The picture goes away by itself. Then they write. Another word is good too. (3 minutes)' },
        { k: 'film', part: 1, scenes: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], guide: 'Just watch. Let it play to the end. (2 minutes)' },
        { k: 'duo', part: 1, say: 'Read with your partner.', lines: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], sec: 14, guide: 'They whisper, one line each. (3 minutes)' },
        { k: 'pair', part: 2, say: 'Ask your partner. Fill in the car chart.', model: [['A', 'Is the electric car quiet?'], ['B', 'Yes, it is.'], ['A', 'Is it expensive?'], ['B', 'Yes, it is.']],
          turns: [
            { w: 'A', say: 'A asks. B answers.', sec: 210, words: ['Is it fast?', 'Is it quiet?', 'Is it clean?', 'Is it expensive?'], todo: 'Write yes or no.' },
            { w: 'B', say: 'Change. B asks. A answers.', sec: 210, words: ['Is it fast?', 'Is it quiet?', 'Is it clean?', 'Is it expensive?'], todo: 'Write yes or no.', model: [['B', 'Is the gasoline car quiet?'], ['A', 'No, it isn\'t.'], ['B', 'Is it fast?'], ['A', 'Yes, it is.']] }
          ], guide: 'A knows two cars, B knows two cars. The solar car is free for everybody. They must ask, not look. (8 minutes)' },
        { k: 'sort', part: 3, team: true, say: 'Which car is it? Write the number.', boxes: [['gas', '1', 'gasoline'], ['ele', '2', 'electric'], ['air', '3', 'air'], ['sol', '4', 'solar']], sec: 18,
          items: [['It is noisy and dirty.', 0], ['It uses the sun.', 3], ['It is clean but slow.', 2], ['It has a plug.', 1]],
          after: 'Quiet and ready? Star!', guide: 'Every child writes. Then you tap the teams that were ready and quiet. (4 minutes)' },
        { k: 'fix', part: 3, team: true, n: '1 / 3', scene: 'k2', q: 'Gasoline cars make the air *clean*.', right: 'dirty', guide: 'Every child writes the right word. Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '2 / 3', scene: 'k5', q: 'Solar cars use energy from the *moon*.', right: 'sun', guide: 'Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '3 / 3', scene: 'k3', q: 'Electric cars are *noisy*.', right: 'quiet', guide: 'Last one.' },
        { k: 'write', part: 4, art: 'k5', say: 'Design your own clean car. Draw it and write.', frame: 'My car is ___ and ___ . It uses ___ . I like it because ___ .', words: ['fast', 'quiet', 'clean', 'the sun', 'water'], sec: 600, star: true, guide: 'Five minutes to draw, five minutes to write. Any idea is good: a car that uses juice is fine. (10 minutes)' },
        { k: 'end', part: 4, art: 'k6', say: 'Show your car and read one sentence to me.', guide: 'Time left? Put the cars on the wall, or open Extra.' }
      ]
    },
    answers: { 1: 'Words: a hole, a fish, a bear, ice. Missing words: 1 young, cold · 2 hole, fish · 3 giant, took · 4 ran, enemy · 5 thin, fell · 6 old, bear. Who is it: B, M, 2, B, M, 2.', 2: 'Which car: 1, 4, 3, 2. Wrong word: dirty, sun, quiet. Car chart: gasoline yes no no no · electric yes yes yes yes · air no yes yes no · biofuel yes no no no.' },
    plan: {
      1: [['Pairs, papers', 3], ['What is it? 4 words', 4], ['Film', 2], ['Partner reading', 7], ['Read and check', 3], ['The man, the bear, or both?', 5], ['Listen and draw', 5], ['Write the ending', 7], ['Door', 2]],
      2: [['Turn the paper', 2], ['Look and remember', 3], ['Film', 2], ['Read together', 3], ['Car chart: ask and answer', 8], ['Which car? Wrong word?', 7], ['Design a clean car', 10], ['Door', 3]]
    },
    sheet: {
      1: [
        { t: 'cells', h: 'What is it? Write the words.', n: 4 },
        { t: 'gaps', h: 'Your partner reads. Write the missing words.', lines: [['b1', 'young', 'cold'], ['b2', 'hole', 'fish'], ['b3', 'giant', 'took'], ['b4', 'ran', 'enemy'], ['b5', 'thin', 'fell'], ['b6', 'old', 'bear']] },
        { t: 'cells', h: 'The man (M), the bear (B), or both (2)?', n: 6 },
        { t: 'drawwrite', h: 'Listen and draw.', h2: 'The man sees the bear again. Write.', frame: 'The man sees ____ . He gives the bear ____ . Now they are ____ .', lines: 6 },
        { t: 'star', text: 'What does the bear say? Draw a speech bubble and write it.' }
      ],
      2: [
        { t: 'cells', h: 'Look and remember. Write 5 things.', n: 5 },
        { t: 'chart', h: 'Ask your partner. Write yes or no.', ask: 'Is the … car fast?  Is it quiet?  Is it clean?  Is it expensive?', cols: ['fast?', 'quiet?', 'clean?', 'expensive?'],
          rows: [['gas', 'gasoline', 'A', 'yes', 'no', 'no', 'no'], ['ele', 'electric', 'B', 'yes', 'yes', 'yes', 'yes'], ['bio', 'biofuel', 'A', 'yes', 'no', 'no', 'no'], ['air', 'air', 'B', 'no', 'yes', 'yes', 'no'], ['sol', 'solar', '*', 'yes', 'yes', 'yes', 'yes']] },
        { t: 'cells', h: 'Which car? Write the number. Then write the right word.', n: 7 },
        { t: 'drawwrite', h: 'Design your clean car.', h2: 'Write about your car.', frame: 'My car is ____ and ____ . It uses ____ . I like it because ____ .', lines: 6, tall: true },
        { t: 'star', text: 'Give your car a name. Write why a friend should buy it.' }
      ]
    }
  };
})();
