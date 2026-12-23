/* Calm lesson: The Snow Day (Grade 3). Same rules as The $100 Bill: one screen = one job.
   Film clips: put s1.mp4 ... s6.mp4 in g3-snow/video/. With no clip, the picture is shown. */
(function () {
  var W = '../season2-winter-speaking/art/';
  window.LESSON = {
    id: 'g3-snow', title: 'The Snow Day', cover: 's2',
    names: { 1: 'Lesson 1', 2: 'Lesson 2' },
    game: '../games/board3d/index.html?set=calm-g3-snow&rounds=3&norev=1&from=lesson&lesson=g3-snow', paper: 'g3-snow/paper.html',
    parts: ['Start', 'Film', 'Read', 'Game', 'Write'],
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
        { k: 'job', part: 0, art: 'house', say: 'Paper and pencil. Sit. No talking.', guide: 'Give out the paper. Wait until every pencil is ready. Do not start before it is quiet.' },
        { k: 'ask', part: 0, scene: 's1', q: 'How was the day?', o: ['hot', 'cold', 'rainy'], a: 1, first: true, guide: 'Do this one WITH them. Say: "I write 2. Now I show two fingers." This teaches the rule for the whole lesson.' },
        { k: 'ask', part: 0, scene: 's3', q: 'What is on his head?', o: ['a cat', 'a bag', 'a hat'], a: 2, guide: 'They write, then show fingers. Praise a quiet table.' },
        { k: 'job', part: 1, art: 'pond', say: 'Just watch. No talking.', guide: 'The film plays by itself. Stand at the side of the room.' },
        { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Let it play to the end. Do not stop it to explain.' },
        { k: 'job', part: 1, art: 'town', say: 'Now write 1, 2 or 3.', guide: 'Four questions about the film. Each time: write, then show fingers.' },
        { k: 'ask', part: 1, scene: 's2', q: 'What did they make?', o: ['a snowman', 'a cake', 'a house'], a: 0, guide: 'After the answer, one quiet child says: They made a snowman.' },
        { k: 'ask', part: 1, scene: 's3', q: 'Who sat next to Sam?', o: ['a dog', 'a cat', 'a girl'], a: 1, guide: 'After the answer, one child says: A cat sat next to Sam.' },
        { k: 'ask', part: 1, scene: 's4', q: 'Where did they walk?', o: ['to school', 'to the park', 'to the town'], a: 2, guide: 'After the answer, one child says: They walked to the town.' },
        { k: 'ask', part: 1, scene: 's5', q: 'What did they eat?', o: ['soup and cookies', 'pizza', 'apples'], a: 0, guide: 'Easy one. Everybody should be right.' },
        { k: 'job', part: 2, art: 'sam', say: 'Finger on line 1. Listen.', guide: 'Walk around. Check the fingers on the paper. The voice reads and the line lights up.' },
        { k: 'read', part: 2, lines: ['s1', 's2', 's3'], guide: 'Fingers follow the lines. Nobody reads aloud yet.' },
        { k: 'read', part: 2, lines: ['s4', 's5', 's6'], guide: 'Then choose 2 or 3 quiet children. Each reads ONE line from their chair.' },
        { k: 'write', part: 2, art: 'pond', say: 'Find 3 words. Underline them.', words: ['snow', 'hat', 'town'], sec: 75, guide: 'Walk around and look. A tick from you on the paper is enough reward.' },
        { k: 'game', part: 3, art: 'town', say: 'Quiet board game. Everybody writes.', guide: 'The 3D board game opens with questions about this story. 3 rounds, about 10 minutes. When it ends, close the game and press Go on.' },
        { k: 'write', part: 4, art: 'pond', say: 'Write about the picture.', frame: 'They made a ______ .', words: ['snowman', 'big', 'happy'], sec: 180, guide: 'Silent writing. Capital letter, finger spaces, full stop. Fast children write one more sentence.' },
        { k: 'end', part: 4, art: 'lantern', say: 'Show your paper at the door.', guide: 'They show you the sentence when they leave. 3B: keep the papers, lesson 2 is on the back.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'lantern', say: 'Turn your paper over. Sit. No talking.', guide: 'Page 2 is on the back of the same paper.' },
        { k: 'ask', part: 0, scene: 's1', q: 'There was ___ on the house.', o: ['snow', 'soup', 'a cat'], a: 0, guide: 'Remember the story. Write, then show fingers.' },
        { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'One more time. They will put the story in order after it.' },
        { k: 'order', part: 1, say: 'Put the story in order. Write 1 to 6.', scenes: ['s4', 's1', 's6', 's3', 's5', 's2'], sec: 100, guide: 'They write a number in each box on the paper. Then press the button and they check with a tick.' },
        { k: 'job', part: 2, art: 'food', say: 'Listen. Choose picture 1, 2 or 3.', guide: 'The voice says one sentence two times. They write the number.' },
        { k: 'listen', part: 2, line: 's5', pics: ['s2', 's6', 's5'], a: 2, guide: 'Press the main button only after everybody wrote.' },
        { k: 'listen', part: 2, line: 's3', pics: ['s3', 's1', 's4'], a: 0, guide: 'Same again.' },
        { k: 'listen', part: 2, line: 's6', pics: ['s4', 's6', 's2'], a: 1, guide: 'Same again.' },
        { k: 'job', part: 3, art: 'town', say: 'Quiet team game. Noise = no star.', guide: 'A team gets a star only when ALL of them wrote an answer AND they are quiet. Be strict with the first question.' },
        { k: 'ask', part: 3, team: true, scene: 's2', q: 'The children ___ outside.', o: ['play', 'played', 'playing'], a: 1, guide: 'After the answer, tap the teams that were ready and quiet.' },
        { k: 'ask', part: 3, team: true, scene: 's5', q: 'They ___ soup.', o: ['ate', 'eat', 'eating'], a: 0, guide: 'Tap the teams that were ready and quiet.' },
        { k: 'ask', part: 3, team: true, scene: 's6', q: 'What was in the sky?', o: ['a cat', 'a snowman', 'a lantern'], a: 2, guide: 'Tap the teams that were ready and quiet.' },
        { k: 'ask', part: 3, team: true, scene: 's6', q: 'How did they feel?', o: ['sad', 'happy', 'angry'], a: 1, guide: 'Last question. Every quiet team is a winner.' },
        { k: 'write', part: 4, art: 'sam', say: 'Write the story. 3 sentences.', frame: 'They made ___ .  They ate ___ .  They saw ___ .', words: ['a snowman', 'soup', 'a lantern'], sec: 360, guide: 'Silent writing. The weaker ones copy and fill. The strong ones write their own ending.' },
        { k: 'end', part: 4, art: 'lantern', say: 'Read your story to me at the door.', guide: 'If there is time left, open the Extra activities.' }
      ]
    }
  };
})();
