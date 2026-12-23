/* Quiet extra activities, 5 to 8 minutes each. For any class, when a lesson finishes early.
   Every child works on a paper or in the notebook. */
(function () {
  var W = '../season2-winter-speaking/art/', P = 'Paper and pencil. Sit. No talking.';
  var who = ['a fox', 'an owl', 'a penguin', 'a bear'];
  window.LESSON = {
    id: 'extra', title: 'Quiet extra time', cover: 'friends', paper: 'extra/paper.html',
    names: { 1: 'Find 6 changes', 2: 'Look and remember', 3: 'Who am I?', 4: 'Little words', 5: 'Draw and write', 6: 'Find 7 changes' },
    parts: ['Extra'], teams: [], scenes: {},
    src: {
      a1: W + 'g3_spot_a.webp', a2: W + 'g3_spot_b.webp', b1: W + 'g3_spot_hard_a.webp', b2: W + 'g3_spot_hard_b.webp',
      food: W + 'g3_cafe_menu.webp', friends: W + 'g4_suspects_scene.webp', pond: W + 'g3_charades_scene.webp',
      fox: W + 'sus_fox.webp', owl: W + 'sus_owl.webp', penguin: W + 'sus_penguin.webp', bear: W + 'sus_bear.webp'
    },
    lessons: {
      1: [{ k: 'diff', part: 0, a: 'a1', b: 'a2', say: 'Find 6 changes. Write them.', sec: 150, guide: 'They write one or two words for each change, for example: red hat. Then press Answer. They tick what they found.',
        spots: [[18, 61, 'scarf'], [61, 36, 'lamp', 'left'], [42, 53, 'cat, dog'], [63, 49, 'hat', 'right'], [60, 69, 'drink, cookie', 'low'], [85, 66, 'sled']] }],
      2: [{ k: 'memory', part: 0, art: 'food', say: 'Look for 20 seconds. No writing.', look: 20, then: 'Write 7 things you saw.', sec: 100, guide: 'The picture goes away by itself. Then they write. Spelling mistakes are fine.',
        spots: [[20, 72, 'hot chocolate'], [40, 73, 'soup'], [60, 65, 'cake'], [79, 66, 'cookies'], [54, 45, 'scarf'], [69, 48, 'gloves'], [88, 40, 'sled']] }],
      3: [
        { k: 'ask', part: 0, art: 'friends', q: 'I am orange. I have a white hat.', o: who, a: 0, card2: 'fox', four: true, first: true, guide: 'Do the first one together. Write the number, then show fingers.' },
        { k: 'ask', part: 0, art: 'friends', q: 'I have big eyes and a blue scarf.', o: who, a: 1, four: true, guide: 'Write the number, then show fingers.' },
        { k: 'ask', part: 0, art: 'friends', q: 'I am big and brown. I have a spoon.', o: who, a: 3, four: true, guide: 'Write the number, then show fingers.' },
        { k: 'ask', part: 0, art: 'friends', q: 'I have a green jacket. I love fish.', o: who, a: 2, four: true, guide: 'Write the number, then show fingers.' },
        { k: 'write', part: 0, art: 'friends', say: 'Write your own animal riddle.', frame: 'I am ___ . I have ___ . Who am I?', words: ['big', 'small', 'a tail', 'long ears'], sec: 150, guide: 'Silent writing. Then two calm children read their riddle from the chair, and the others write the answer.' }],
      4: [{ k: 'letters', part: 0, word: 'SNOWMAN', say: 'Make little words. Write them.', sec: 150, found: ['snow', 'man', 'now', 'no', 'on', 'was', 'saw', 'won', 'son', 'swam'], guide: 'They use only the letters on the screen. Three words is good. Eight words is great.' },
        { k: 'letters', part: 0, word: 'TEACHER', say: 'Make little words. Write them.', sec: 150, found: ['teach', 'eat', 'tea', 'ear', 'her', 'the', 'hat', 'cat', 'car', 'here'], guide: 'A second word if there is still time.' }],
      5: [{ k: 'write', part: 0, art: 'pond', say: 'Draw a snow friend. Write 3 sentences.', frame: 'It has ___ . It is ___ . It likes ___ .', words: ['a hat', 'two eyes', 'big', 'funny', 'ice cream'], sec: 420, guide: 'First two minutes: draw. Then write. Walk around and look. No talking.' }],
      6: [{ k: 'diff', part: 0, a: 'b1', b: 'b2', say: 'Find 7 changes. Write them.', sec: 200, guide: 'This one is harder. Good for Grade 4. They write one or two words for each change.',
        spots: [[20, 27, 'clock'], [64, 38, 'red bow'], [84, 27, 'penguin, bear'], [32, 75, 'teapot'], [56.5, 67, 'cupcake'], [10, 88, 'boots'], [87, 90, 'cushion']] }]
    }
  };
})();
