/* Calm lesson: The Snow Day (Grade 3). One screen = one job. Partners: paper A and paper B are different.
   Film clips: put s1.mp4 ... s6.mp4 in g3-snow/video/. With no clip, the picture is shown. */
(function () {
  var W = '../season2-winter-speaking/art/';
  window.LESSON = {
    id: 'g3-snow', title: 'The Snow Day', cover: 's2',
    names: { 1: 'Lesson 1', 2: 'Lesson 2' },
    game: '../games/board3d/index.html?set=calm-g3-snow&rounds=3&norev=1&from=lesson&lesson=g3-snow', paper: 'pair-paper.html?l=g3-snow',
    parts: ['Start', 'Film', 'Partners', 'Game', 'Write'], partsOf: { 2: ['Start', 'Draw', 'Partners', 'Team', 'Write'] },
    /* the paper: words each partner is missing, and the questions for the partner */
    gaps: { s1: ['cold', 'house'], s2: ['outside', 'snowman'], s3: ['hat', 'cat'], s4: ['town', 'people'], s5: ['soup', 'cookies'], s6: ['night', 'happy'] },
    questions: ['Did you play outside?', 'Did you make a cake?', 'Did you eat soup?', 'Did you see a cat?', 'What did you do on Sunday?'],
    src: {
      house: W + 'g4_hero_weekend.webp', pond: W + 'g3_charades_scene.webp', sam: W + 'g3_spot_a.webp', sam2: W + 'g3_spot_b.webp',
      town: W + 'g3_hero_market.webp', food: W + 'g3_cafe_menu.webp', lantern: W + 'g3_lantern_finish.webp'
    },
    teams: [
      { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
      { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
    ],
    scenes: {
      s1: { art: 'house', pos: '40% 60%', text: 'It was a cold day. There was snow on the house.' },
      s2: { art: 'pond', pos: '58% 70%', text: 'The children played outside. They made a snowman.' },
      s3: { art: 'sam', pos: '58% 60%', text: 'Sam had a red hat. A cat sat next to him.' },
      s4: { art: 'town', pos: '35% 60%', text: 'They walked to the town. They saw many people.' },
      s5: { art: 'food', pos: '30% 70%', text: 'They were cold. They ate soup and cookies.' },
      s6: { art: 'lantern', pos: '50% 50%', text: 'At night, they saw a big lantern. They were happy.' }
    },
    lessons: {
      1: [
        { k: 'job', part: 0, art: 'house', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Three children? Two share A. Start only when it is quiet. (3 minutes)' },
        { k: 'zoom', part: 0, n: '1 / 4', art: 'sam', x: 18, y: 50, z: 9, word: 'a snowman', guide: 'Every child writes the word. Spelling mistakes are fine. (4 minutes for all four)' },
        { k: 'zoom', part: 0, n: '2 / 4', art: 'sam', x: 64, y: 47, z: 11, word: 'a hat', guide: 'No calling out. They write first.' },
        { k: 'zoom', part: 0, n: '3 / 4', art: 'sam', x: 42, y: 52, z: 10, word: 'a cat', guide: 'Same again.' },
        { k: 'zoom', part: 0, n: '4 / 4', art: 'food', x: 40, y: 66, z: 6, word: 'soup', guide: 'Same again. Then: pencils down.' },
        { k: 'job', part: 1, art: 'pond', say: 'Just watch. No talking.', guide: 'The film plays by itself. Stand at the side of the room.' },
        { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Let it play to the end. Do not stop it to explain.' },
        { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. It was a cold day.'], ['B', 'Again, please.'], ['A', 'It was a cold day.']],
          turns: [{ w: 'A', say: 'A reads. B writes.', sec: 170, words: ['line 1', 'line 3', 'line 5'], todo: 'Write the missing words.' }, { w: 'B', say: 'Change. B reads. A writes.', sec: 170, words: ['line 2', 'line 4', 'line 6'], todo: 'Write the missing words.', model: [['B', 'Line 2. The children played outside.'], ['A', 'Again, please.'], ['B', 'The children played outside.']] }],
          guide: 'Each paper has the words that the partner needs. They read, they do not show. Weak readers can say one word at a time. (7 minutes)' },
        { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['s1', 's2', 's3', 's4', 's5', 's6'], sec: 14, guide: 'Now all the words are on the board. They read in a whisper and correct their spelling.' },
        { k: 'game', part: 3, art: 'town', say: 'Quiet board game. Everybody writes.', guide: 'The 3D board game opens with questions about this story. 3 rounds, about 10 minutes. When it ends, close the game and press Go on.' },
        { k: 'write', part: 4, art: 'pond', say: 'Write about the picture.', frame: 'They made a ___ . They played ___ .', words: ['snowman', 'outside', 'happy'], sec: 270, star: true, guide: 'Two sentences for everybody. Capital letter, finger spaces, full stop. (5 minutes)' },
        { k: 'end', part: 4, art: 'lantern', say: 'Read one sentence to me at the door.', guide: 'Keep the papers. Lesson 2 is on the back.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'lantern', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
        { k: 'film', part: 0, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'One more time. They will put the story in order after it.' },
        { k: 'order', part: 0, say: 'Put the story in order. Write 1 to 6.', scenes: ['s4', 's1', 's6', 's3', 's5', 's2'], sec: 100, guide: 'They write a number in each box on the paper. Then press the button and they check with a tick.' },
        { k: 'dictate', part: 1, say: 'Listen and draw.', steps: ['Draw a big snowman on the left.', 'Draw a cat in the middle.', 'Draw a boy on the right.', 'The boy has a hat.'], art: 'sam', then: 'Is it the same?', after: 'Tell your partner one difference.', sec: 45, guide: 'The voice says each line two times. Fast drawing, no colours. (5 minutes)' },
        { k: 'pair', part: 2, say: 'Ask your partner five questions.', model: [['A', 'Did you play outside?'], ['B', 'Yes, I did.'], ['A', 'Did you make a cake?'], ['B', 'No, I didn\'t.']],
          turns: [{ w: 'A', say: 'A asks. B answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'A writes B\'s answers.' }, { w: 'B', say: 'Change. B asks. A answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'B writes A\'s answers.', model: [['B', 'Did you play outside?'], ['A', 'No, I didn\'t.'], ['B', 'What did you do on Sunday?'], ['A', 'I played football.']] }],
          guide: 'The questions are on the paper. Real answers about last week. (7 minutes)' },
        { k: 'write', part: 2, art: 'pond', say: 'Write about your partner.', frame: 'My partner played ___ . My partner ate ___ .', words: ['outside', 'football', 'soup', 'pizza'], sec: 150, guide: 'Then two calm children read their sentence from the chair.' },
        { k: 'fix', part: 3, team: true, n: '1 / 4', scene: 's2', q: 'The children made a *cake*.', right: 'snowman', guide: 'Every child writes the right word. A team gets a star when ALL wrote and ALL are quiet.' },
        { k: 'fix', part: 3, team: true, n: '2 / 4', scene: 's3', q: 'A *dog* sat next to Sam.', right: 'cat', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '3 / 4', scene: 's5', q: 'They ate *pizza* and cookies.', right: 'soup', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '4 / 4', scene: 's6', q: 'At night, they saw a big *car*.', right: 'lantern', guide: 'Last one. Every quiet team is a winner.' },
        { k: 'write', part: 4, art: 'sam', say: 'Write the story. 3 sentences.', frame: 'They made ___ .  They ate ___ .  They saw ___ .', words: ['a snowman', 'soup', 'a lantern'], sec: 480, star: true, guide: 'Silent writing. The weaker ones copy and fill. The strong ones write their own ending. (8 minutes)' },
        { k: 'end', part: 4, art: 'lantern', say: 'Read your story to your partner. Then to me.', guide: 'If there is time left, open the Extra activities.' }
      ]
    }
  };
})();
