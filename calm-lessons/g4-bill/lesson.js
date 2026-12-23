/* Calm lesson: The $100 Bill (Grade 4, Unit 3). Our own easy retelling.
   One screen = one job. Children answer on paper, then show 1, 2 or 3 fingers.
   Film clips: put s1.mp4 ... s8.mp4 in video/. With no clip, the picture is shown. */
window.LESSON = {
  id: 'g4-bill', title: 'The $100 Bill',
  game: '../games/board3d/index.html?set=calm-g4-bill&rounds=3&norev=1&from=lesson&lesson=g4-bill',
  parts: ['Start', 'Film', 'Read', 'Team game', 'Write'],
  teams: [
    { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
    { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
  ],
  scenes: {
    s1: { art: 's_phone_laugh', pos: '50% 55%', text: 'It was a rainy day. Paige had no phone. The girls laughed at her.' },
    s2: { art: 's_find_bill', pos: '50% 72%', text: 'Paige walked in the park. She found one hundred dollars!' },
    s3: { art: 's_pocket_it', pos: '50% 30%', text: 'Jodie came. Paige put the money in her pocket.' },
    s4: { art: 's_phone_window', pos: '50% 50%', text: 'Paige saw a black phone in a shop. She wanted it.' },
    s5: { art: 's_cashier_no', pos: '50% 35%', text: 'Paige went into the shop. But she did not buy the phone.' },
    s6: { art: 's_dad_kitchen', pos: '50% 40%', text: 'Paige went home. Dad was tired. He did not have much money.' },
    s7: { art: 's_show_money', pos: '50% 40%', text: 'Paige gave the money to Dad. "Let\'s go out for dinner!"' },
    s8: { art: 's_pizza_dinner', pos: '50% 60%', text: 'Paige and Dad ate pizza. They were very happy.' }
  },
  lessons: {
    1: [
      { k: 'job', part: 0, art: 's_find_bill', say: 'Paper and pencil. Sit. No talking.', guide: 'Give out the paper. Wait until every pencil is ready. Do not start before it is quiet.' },
      { k: 'ask', part: 0, card: 'w_park', q: 'Where is it?', o: ['a shop', 'a park', 'a kitchen'], a: 1, first: true, guide: 'Do this one WITH them. Say: "I write 2. Now I show two fingers." This teaches the rule for the whole lesson.' },
      { k: 'ask', part: 0, card: 'w_bill', q: 'What is it?', o: ['money', 'a phone', 'a book'], a: 0, guide: 'They write, then show fingers. Praise a quiet table by name of the team.' },
      { k: 'ask', part: 0, card: 'w_pocket', q: 'Where is the money?', o: ['in a bag', 'in a box', 'in a pocket'], a: 2, guide: 'New word: pocket. Point to your own pocket.' },

      { k: 'job', part: 1, art: 's_phone_laugh', say: 'Just watch. No talking.', guide: 'The film plays by itself. Stand at the side of the room, not at the board.' },
      { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], guide: 'Let it play to the end. Do not stop it to explain.' },
      { k: 'job', part: 1, art: 's_pocket_it', say: 'Watch again. Write 1, 2 or 3.', guide: 'Now the film stops five times. Each time: write, then show fingers.' },
      { k: 'ask', part: 1, scene: 's1', q: 'Why is Paige sad?', o: ['She is hungry.', 'She has no phone.', 'She is late.'], a: 1, guide: 'After the answer, ask one quiet child: "Why?" They read the answer.' },
      { k: 'ask', part: 1, scene: 's2', q: 'What did she find?', o: ['a phone', 'a leaf', 'money'], a: 2, guide: 'After the answer, one child says: She found money.' },
      { k: 'ask', part: 1, scene: 's3', q: 'Where did she put it?', o: ['in her pocket', 'in her bag', 'in a tree'], a: 0, guide: 'After the answer, one child says: She put it in her pocket.' },
      { k: 'ask', part: 1, scene: 's5', q: 'Did she buy the phone?', o: ['Yes, she did.', 'No, she didn\'t.', 'She bought two.'], a: 1, guide: 'Many children choose 1. That is fine. Show the picture again: she has no phone in her hand.' },
      { k: 'ask', part: 1, scene: 's8', q: 'What did they eat?', o: ['pizza', 'soup', 'cake'], a: 0, guide: 'Easy one. Everybody should be right.' },

      { k: 'job', part: 2, art: 's_dad_kitchen', say: 'Finger on line 1. Listen.', guide: 'Walk around. Check the fingers on the paper. The voice reads and the line lights up.' },
      { k: 'read', part: 2, lines: ['s1', 's2', 's3', 's4'], guide: 'Fingers follow the lines. Nobody reads aloud yet.' },
      { k: 'read', part: 2, lines: ['s5', 's6', 's7', 's8'], guide: 'Then choose 2 or 3 quiet children. Each reads ONE line from their chair.' },
      { k: 'write', part: 2, art: 's_dad_kitchen', say: 'Find 3 words. Underline them.', words: ['park', 'pocket', 'tired'], sec: 90, guide: 'Walk around and look. A tick from you on the paper is enough reward.' },
      { k: 'ask', part: 2, scene: 's6', q: 'How was Dad?', o: ['happy', 'tired', 'angry'], a: 1, guide: 'They may look back at the text. That is good reading.' },

      { k: 'job', part: 3, art: 's_show_money', say: 'Quiet team game. Noise = no star.', guide: 'A team gets a star only when ALL of them wrote an answer AND they are quiet. Be strict with the first question.' },
      { k: 'ask', part: 3, team: true, scene: 's4', q: 'What did Paige want?', o: ['a dog', 'a phone', 'a hat'], a: 1, guide: 'After the answer, tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, scene: 's2', q: 'Paige ___ in the park.', o: ['walked', 'walk', 'walking'], a: 0, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, scene: 's7', q: 'Who gave the money?', o: ['Dad', 'Jodie', 'Paige'], a: 2, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, scene: 's3', q: 'She ___ the money in her pocket.', o: ['eat', 'put', 'read'], a: 1, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, scene: 's8', q: 'How did they feel?', o: ['sad', 'tired', 'happy'], a: 2, guide: 'Last question. Every team that was quiet the whole game is a winner.' },

      { k: 'write', part: 4, art: 's_find_bill', say: 'You find $100. What do you do?', frame: 'I give it to ______ .', words: ['my mum', 'my teacher', 'the police', 'a poor man'], sec: 240, guide: 'Silent writing. Capital letter, finger spaces, full stop. Fast children add: because ...' },
      { k: 'end', part: 4, art: 's_pizza_dinner', say: 'Show your paper at the door.', guide: 'They show you the sentence when they leave. Collect the papers: lesson 2 is on the back.' }
    ],
    2: [
      { k: 'job', part: 0, art: 's_pizza_dinner', say: 'Turn your paper over. Sit. No talking.', guide: 'Page 2 is on the back of the same paper.' },
      { k: 'ask', part: 0, scene: 's2', q: 'Paige found the money in...', o: ['the school', 'the shop', 'the park'], a: 2, guide: 'Remember the story. Write, then show fingers.' },
      { k: 'ask', part: 0, scene: 's5', q: 'She bought a phone.', o: ['Yes', 'No', 'I don\'t know'], a: 1, guide: 'Write, then show fingers.' },

      { k: 'job', part: 1, art: 's_phone_window', say: 'Watch the film. No talking.', guide: 'One more time. They will put the story in order after it.' },
      { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], guide: 'Let it play to the end.' },
      { k: 'order', part: 1, say: 'Put the story in order. Write 1 to 6.', scenes: ['s5', 's8', 's2', 's6', 's1', 's7'], sec: 120, guide: 'They write a number in each box on the paper. Then press the button and they check with a tick.' },

      { k: 'job', part: 2, art: 's_cashier_no', say: 'Listen. Choose picture 1, 2 or 3.', guide: 'Listening. The voice says one sentence two times. They write the number.' },
      { k: 'listen', part: 2, line: 's6', pics: ['s4', 's6', 's8'], a: 1, guide: 'Tap the main button again only after everybody wrote.' },
      { k: 'listen', part: 2, line: 's3', pics: ['s3', 's7', 's5'], a: 0, guide: 'Same again.' },
      { k: 'listen', part: 2, line: 's4', pics: ['s1', 's2', 's4'], a: 2, guide: 'Same again.' },

      { k: 'job', part: 3, art: 's_show_money', say: 'Quiet team game. Noise = no star.', guide: 'Same rule as before. Start again from zero with the small round button if you like.' },
      { k: 'ask', part: 3, team: true, card: 'w_restaurant', q: 'We eat dinner in a...', o: ['pocket', 'park', 'restaurant'], a: 2, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, card: 'w_save', q: 'I ___ my money.', o: ['save', 'eat', 'read'], a: 0, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, scene: 's1', q: 'The girls ___ at Paige.', o: ['laugh', 'laughed', 'laughing'], a: 1, guide: 'Tap the teams that were ready and quiet.' },
      { k: 'ask', part: 3, team: true, card: 'w_return', q: 'The wallet is not mine. I...', o: ['give it back', 'keep it', 'throw it'], a: 0, guide: 'A good moment for one calm question: Why?' },
      { k: 'ask', part: 3, team: true, scene: 's7', q: 'Paige is a ___ girl.', o: ['bad', 'lazy', 'kind'], a: 2, guide: 'Last question.' },

      { k: 'write', part: 4, art: 's_pizza_dinner', say: 'Write the story. 3 sentences.', frame: 'Paige found ___ .  She went ___ .  They ate ___ .', words: ['money', 'home', 'pizza'], sec: 420, guide: 'Silent writing. The weaker ones copy and fill. The strong ones write their own ending.' },
      { k: 'end', part: 4, art: 's_pizza_dinner', say: 'Read your story to me at the door.', guide: 'If there are 10 minutes left, open a 3D game with calm mode ON.' }
    ]
  }
};
