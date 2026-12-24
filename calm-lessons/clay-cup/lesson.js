/* The Missing Blue Cup: a clay mystery for two lessons, Grade 3 (lessons 1, 2) and Grade 4 (lessons 3, 4).
   Children sit in pairs. One has paper A, one has paper B, and each paper has what the other one needs.
   Pictures: art/. Open ?l=clay-cup&g=3 or ?l=clay-cup&g=4 to see one grade only. */
(function () {
  var CAST = [['momo', 'Momo'], ['bobo', 'Bobo'], ['fifi', 'Fifi'], ['pip', 'Pip'], ['dot', 'Dot'], ['kiki', 'Kiki']];
  var PLACE = { momo: 'in the kitchen', bobo: 'in the garden', fifi: 'in the workshop', pip: 'in the workshop', dot: 'in the garden', kiki: 'in the workshop' };
  var DID = { momo: 'made soup', bobo: 'watered the flowers', fifi: 'painted a plate', pip: 'washed the brushes', dot: 'looked at the pond', kiki: 'made a fish' };
  var ORDER = ['momo', 'bobo', 'fifi', 'pip', 'dot', 'kiki'], NEED_A = ['momo', 'fifi', 'dot'], NEED_B = ['bobo', 'pip', 'kiki'];
  function name(k) { return CAST.filter(function (c) { return c[0] === k; })[0][1]; }
  /* what is different on the two tables: [x, y, label, side] in % of the picture */
  var SPOT_A = [[50.5, 22, 'blue cup', 'right'], [15, 46, '3 brushes'], [32, 71, 'red ball', 'up'], [51, 71, 'big fish', 'up'], [68, 71, 'gold paint', 'up'], [84.5, 56, 'plant', 'up'], [33.5, 83, 'rolling pin', 'low']];
  var SPOT_B = [[50.5, 22, 'no cup', 'right'], [15, 46, '2 brushes'], [32, 71, 'green ball', 'up'], [51, 73, 'small fish', 'up'], [68, 71, 'no gold', 'up'], [84.5, 69, 'no plant', 'up'], [59.5, 83, 'rolling pin', 'low'], [22, 85, 'footprints', 'low']];

  function build(g) {                        // g = 3 or 4
    var G4 = g === 4, c = G4 ? 'h' : 't', film = ['1', '2', '3', '4', '5'].map(function (n) { return c + n; }), end = ['6', '7', '8'].map(function (n) { return c + n; });
    var ask1 = G4 ? 'What did Momo do at four o\'clock?' : 'Where was Momo?', ans1 = G4 ? 'Momo made soup in the kitchen.' : 'Momo was in the kitchen.';
    return [[
      { k: 'job', part: 0, art: 'make', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to the child on the left and B to the child on the right. Three children? Two share paper A. Start only when it is quiet. (3 minutes)' },
      { k: 'zoom', part: 0, n: '1 / 5', art: 'shelf', x: 51, y: 27, z: 7, word: 'a cup', guide: 'Every child writes the word. Spelling mistakes are fine. (5 minutes for all five)' },
      { k: 'zoom', part: 0, n: '2 / 5', art: 'cast', x: 30, y: 24, z: 9, word: 'a hat', guide: 'No hands up, no calling out. They write first.' },
      { k: 'zoom', part: 0, n: '3 / 5', art: 'table', x: 15, y: 33, z: 5, word: 'a brush', guide: 'Point to the brush after the answer.' },
      { k: 'zoom', part: 0, n: '4 / 5', art: 'out', x: 59.5, y: 21, z: 6, word: 'a clock', guide: 'Ask one quiet child: What time is it? Four o\'clock. This is important in the story.' },
      { k: 'zoom', part: 0, n: '5 / 5', art: 'empty', x: 35, y: 28, z: 8.5, word: 'glasses', guide: 'New word for many children. Say it once together, quietly.' },
      { k: 'job', part: 1, art: 'table', say: 'Just watch. No talking.', guide: 'The story plays by itself. Stand at the side of the room.' },
      { k: 'film', part: 1, scenes: film, guide: 'Let it play to the end. Do not explain it. (2 minutes)' },
      { k: 'duo', part: 1, say: 'Read with your partner.', lines: film, sec: G4 ? 16 : 13, guide: 'All pairs read at the same time, in a whisper. A reads one line, B reads the next. Walk around and listen.' },
      { k: 'duo', part: 1, say: 'Now change. B starts.', lines: film, swap: true, sec: G4 ? 15 : 12, guide: 'The same text again, so slow readers can do it better the second time.' },
      { k: 'who', part: 2, say: 'Listen. Write the names on your paper.', sec: 28,
        items: G4 ? [['momo', 'Momo is small and grey. He wears a red scarf.'], ['kiki', 'Kiki wears a red hat, but her feet are short.'], ['bobo', 'Bobo is the biggest. He wears a yellow hat.'], ['dot', 'Dot has a white scarf and an orange beak.'], ['fifi', 'Fifi wears a green scarf. She has long feet and a big tail.'], ['pip', 'Pip has long ears, long feet and a red scarf.']]
          : [['momo', 'Momo is small and grey.'], ['bobo', 'Bobo is big and brown.'], ['kiki', 'Kiki is black. She has a red hat.'], ['dot', 'Dot is yellow. She has a white scarf.'], ['fifi', 'Fifi has a green scarf.'], ['pip', 'Pip has long ears and a red scarf.']], guide: 'Each sentence plays two times. They write the name under the picture on the paper. (5 minutes)' },
      { k: 'pair', part: 3, say: G4 ? 'What did they do at four o\'clock?' : 'Where were they at four o\'clock?', model: [['A', ask1], ['B', ans1], ['A', 'Thank you.']],
        turns: [{ w: 'A', say: 'A asks. B answers.', sec: G4 ? 165 : 150, pics: NEED_A }, { w: 'B', say: 'Change. B asks. A answers.', sec: G4 ? 165 : 150, pics: NEED_B, model: [['B', G4 ? 'What did Bobo do at four o\'clock?' : 'Where was Bobo?'], ['A', G4 ? 'Bobo watered the flowers in the garden.' : 'Bobo was in the garden.']] }],
        guide: 'The most important part. Do the first one with a strong pair while the class listens. Then everybody whispers. They must ask, not look. Loud? Press Quiet, wait, go on. (7 minutes)' },
      { k: 'reveal', part: 3, say: 'Check your answers.', items: ORDER.map(function (k) { return ['w_' + k, G4 ? name(k) + ' ' + DID[k] + ' ' + PLACE[k] + '.' : name(k) + ' was ' + PLACE[k] + '.']; }), guide: 'Before you show each one, a quiet child reads the answer from the chair.' },
      { k: 'cross', part: 4, say: 'The cup was in the workshop. Who can we cross out?', was: [], out: [['momo', 'Momo was in the kitchen. It was not Momo.'], ['bobo', 'Bobo was in the garden. It was not Bobo.'], ['dot', 'Dot was in the garden. It was not Dot.']], then: 'Three friends are left. Who was it?', sec: 40, guide: 'They put a cross on the paper first. Then check together. Do not tell them the end!' },
      { k: 'write', part: 4, art: 'empty', say: 'Write your detective notes.', frame: G4 ? 'It was not ___ because ___ was ___ .' : 'It was not ___ . ___ was in the ___ .', words: ['Momo', 'Bobo', 'Dot', 'kitchen', 'garden'], sec: G4 ? 300 : 270, star: true, guide: 'Two sentences for everybody. Fast children do the star box on the paper. (5 minutes)' },
      { k: 'end', part: 4, art: 'cast', say: 'Whisper your answer to me: who was it?', guide: 'At the door each child whispers one name. Say only "Hmm, maybe!" Keep the papers for lesson 2.' }
    ], [
      { k: 'job', part: 0, art: 'cast', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back. Three friends are left: Fifi, Pip and Kiki. (2 minutes)' },
      G4 ? { k: 'pair', part: 0, say: 'Secret friend. Ask and guess.', model: [['A', 'Do you have a scarf?'], ['B', 'Yes, I do.'], ['A', 'Are you Pip?']],
          turns: [{ w: 'A', say: 'B is a secret friend. A asks.', sec: 100, words: ['a hat', 'a scarf', 'long feet', 'red', 'green'], todo: 'Write the name when you know it.' }, { w: 'B', say: 'Change. A is a secret friend. B asks.', sec: 100, words: ['a hat', 'a scarf', 'long feet', 'red', 'green'], todo: 'Write the name when you know it.' }],
          guide: 'Each child chooses one of the six friends and does not say it. The partner asks yes or no questions. It is also practice for the clues later. (5 minutes)' }
        : { k: 'pair', part: 0, say: 'What did they do at four o\'clock?', model: [['A', 'What did Momo do?'], ['B', 'Momo made soup.'], ['A', 'Thank you.']],
          turns: [{ w: 'A', say: 'A asks. B answers.', sec: 130, pics: NEED_A }, { w: 'B', say: 'Change. B asks. A answers.', sec: 130, pics: NEED_B, model: [['B', 'What did Bobo do?'], ['A', 'Bobo watered the flowers.']] }],
          guide: 'Same game as lesson 1, new question. They know the rules now. (6 minutes)' },
      G4 ? { k: 'order', part: 0, say: 'Put the story in order. Write 1 to 5.', scenes: ['h3', 'h1', 'h5', 'h2', 'h4'], sec: 70, guide: 'They write the number next to each letter on the paper.' }
        : { k: 'reveal', part: 0, say: 'Check your answers.', items: ORDER.map(function (k) { return ['w_' + k, name(k) + ' ' + DID[k] + '.']; }), guide: 'A quiet child reads the answer before you show it.' },
      { k: 'pair', part: 1, say: 'Two pictures. Find 8 changes.', model: [['A', 'On my table there is a red ball.'], ['B', 'On my table there is a green ball.'], ['A', 'That is different. Write it.']],
        turns: [{ w: 'A', say: 'A talks first. Find four changes.', sec: 150, words: ['a cup', 'brushes', 'a ball', 'a fish', 'gold paint', 'a plant', 'a rolling pin', 'footprints'], todo: 'Do not show your picture.' }, { w: 'B', say: 'Now B talks first. Find four more.', sec: 150, words: ['a cup', 'brushes', 'a ball', 'a fish', 'gold paint', 'a plant', 'a rolling pin', 'footprints'], todo: 'Do not show your picture.' }],
        guide: 'A has the table in the morning. B has the table in the evening. They tell each other what they see and write each change. Six is good, eight is great. (7 minutes)' },
      { k: 'diff', part: 1, a: 'diffa', b: 'diffb', say: 'Morning and evening. What changed?', spots: SPOT_A, spotsB: SPOT_B, guide: 'Now they put the two papers together and check. Then point to the gold paint and the footprints: two clues!' },
      { k: 'dictate', part: 2, say: 'Clue 1. Listen and draw.', steps: G4 ? ['Draw a long foot in the first box.', 'Draw four small toes on the foot.', 'Draw one more long foot next to it.'] : ['Draw a long foot.', 'Draw four small toes.', 'Draw one more long foot.'], art: 'foot', then: 'The feet are long!', after: 'Who has long feet? Look at page 1.', sec: 26, guide: 'The text is hidden. They listen two times and draw. (3 minutes)' },
      { k: 'cross', part: 2, say: 'Long feet. Who can we cross out?', was: ['momo', 'bobo', 'dot'], out: [['kiki', 'Kiki has short feet. It was not Kiki.']], then: 'Now it is Fifi or Pip.', guide: 'They look at the feet on page 1 of the paper.' },
      { k: 'dictate', part: 2, say: 'Clue 2. Listen and draw.', steps: G4 ? ['Draw a long line, like the sea.', 'It is a thread from a scarf.', 'Write its colour. It is the colour of a tomato.'] : ['Draw a long line, like the sea.', 'It is from a scarf.', 'Write the colour. It is red.'], art: 'thread', then: 'It is a red thread!', after: 'Who has a red scarf? Do not say it!', sec: 24, guide: 'Say nothing now. Let them think. (3 minutes)' },
      { k: 'write', part: 3, art: 'cast', say: 'Who took the cup? Write it in secret.', frame: G4 ? 'I think it was ___ because ___ has ___ .' : 'I think it was ___ . ___ has a ___ .', words: ['long feet', 'a red scarf'], sec: 120, guide: 'Then they fold the corner of the paper over the answer. Nobody says a name.' },
      { k: 'job', part: 3, art: 'table', say: 'Now watch the end. No talking.', guide: 'Wait for real silence. This is the best moment of the lesson.' },
      { k: 'film', part: 3, scenes: end, guide: 'Let it play. Then ask one calm question: Was Pip bad? No. Pip fixed the cup. In Japan people really fix cups with gold.' },
      { k: 'write', part: 4, art: 'gold', say: 'Draw your own cup. Write about it.', frame: G4 ? 'My cup is ___ and ___ . It has ___ . It is for ___ because ___ .' : 'My cup is ___ . It has a gold line. It is for ___ .', words: ['blue', 'big', 'flowers', 'stars', 'my mum', 'my friend'], sec: G4 ? 480 : 420, star: true, guide: 'Two minutes to draw the cup with a gold line, then write. Weaker children copy and fill. Strong children write more. (8 minutes)' },
      { k: 'end', part: 4, art: 'end', say: 'Show your cup to your partner. Then to me.', guide: 'Hang the papers on the wall: The Museum of Fixed Cups. Time left? Open Extra on the first page.' }
    ]];
  }
  var g3 = build(3), g4 = build(4);
  window.LESSON = {
    id: 'clay-cup', title: 'The Missing Blue Cup', cover: 'shelf', theme: 'clay', cast: CAST, paper: 'clay-cup/paper.html',
    names: { 1: 'Grade 3 · Lesson 1', 2: 'Grade 3 · Lesson 2', 3: 'Grade 4 · Lesson 1', 4: 'Grade 4 · Lesson 2' }, grades: { 3: [1, 2], 4: [3, 4] },
    parts: ['Start', 'Story', 'Clues', 'Partners', 'Write'], partsOf: { 2: ['Start', 'Partners', 'Clues', 'The end', 'Write'], 4: ['Start', 'Partners', 'Clues', 'The end', 'Write'] },
    teams: [], place: PLACE, did: DID, order: ORDER, needA: NEED_A, needB: NEED_B,
    scenes: {
      t1: { art: 'make', clip: 'make', pos: '50% 50%', text: 'Olla the owl made a blue cup.' }, t2: { art: 'shelf', clip: 'shelf', pos: '45% 50%', text: 'She put it on the shelf. She loved the cup.' },
      t3: { art: 'out', clip: 'out', pos: '70% 50%', text: 'At four o\'clock, Olla went out.' }, t4: { art: 'empty', clip: 'empty', pos: '30% 50%', text: 'She came back. The cup was not there!' },
      t5: { art: 'cast', clip: 'cast', pos: '50% 50%', text: 'Six friends were near. Who took the cup?' },
      t6: { art: 'crack', clip: 'crack', pos: '50% 50%', text: 'It was Pip! There was a crack in the cup.' }, t7: { art: 'gold', clip: 'gold', pos: '50% 50%', text: 'Pip fixed the cup with gold.' }, t8: { art: 'end', clip: 'end', pos: '50% 50%', text: 'Now the cup was more beautiful. Everybody was happy!' },
      h1: { art: 'make', clip: 'make', pos: '50% 50%', text: 'Olla the owl worked in her clay workshop. She made a beautiful blue cup.' }, h2: { art: 'shelf', clip: 'shelf', pos: '45% 50%', text: 'She put the cup on the shelf. It was her favourite cup.' },
      h3: { art: 'out', clip: 'out', pos: '70% 50%', text: 'At four o\'clock, Olla went out because she wanted some bread.' }, h4: { art: 'empty', clip: 'empty', pos: '30% 50%', text: 'When she came back, the shelf was empty. Her cup was not there!' },
      h5: { art: 'cast', clip: 'cast', pos: '50% 50%', text: 'Six friends were near the workshop that day. Who took the blue cup?' },
      h6: { art: 'crack', clip: 'crack', pos: '50% 50%', text: 'It was Pip! He saw a crack in the cup, and he was worried.' }, h7: { art: 'gold', clip: 'gold', pos: '50% 50%', text: 'He did not steal it. He wanted to fix it, so he used gold paint.' }, h8: { art: 'end', clip: 'end', pos: '50% 50%', text: 'The cup was more beautiful than before. "Thank you, Pip!" said Olla.' }
    },
    lessons: { 1: g3[0], 2: g3[1], 3: g4[0], 4: g4[1] }
  };
})();
