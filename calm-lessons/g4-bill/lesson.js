/* Calm lesson: The $100 Bill (Grade 4, Unit 3). Our own easy retelling.
   One screen = one job. Partners: paper A and paper B are different.
   Film clips: put s1.mp4 ... s8.mp4 in video/. With no clip, the picture is shown. */
window.LESSON = {
  id: 'g4-bill', title: 'The $100 Bill',
  game: '../games/board3d/index.html?set=calm-g4-bill&rounds=3&norev=1&from=lesson&lesson=g4-bill',
  paper: 'pair-paper.html?l=g4-bill',
  parts: ['Start', 'Film', 'Partners', 'Team', 'Write'], partsOf: { 2: ['Start', 'Draw', 'Partners', 'Team', 'Write'] },
  /* the paper: words each partner is missing, and the questions for the partner */
  gaps: { s1: ['rainy', 'laughed'], s2: ['walked', 'found'], s3: ['money', 'pocket'], s4: ['phone', 'wanted'], s5: ['shop', 'buy'], s6: ['tired', 'much'], s7: ['gave', 'dinner'], s8: ['ate', 'happy'] },
  questions: ['Do you help at home?', 'Do you save money?', 'What do you want to buy?', 'What is your favourite food?', 'Who did you help last week?'],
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
      { k: 'job', part: 0, art: 's_find_bill', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Three children? Two share A. Start only when it is quiet. (3 minutes)' },
      { k: 'zoom', part: 0, n: '1 / 4', art: 's_phone_laugh', x: 75, y: 20, z: 7, word: 'an umbrella', guide: 'Every child writes the word. Spelling mistakes are fine. (4 minutes for all four)' },
      { k: 'zoom', part: 0, n: '2 / 4', art: 's_find_bill', x: 38, y: 68, z: 9, word: 'money', guide: 'No calling out. They write first.' },
      { k: 'zoom', part: 0, n: '3 / 4', art: 's_phone_window', x: 32, y: 37, z: 4.2, word: 'a phone', guide: 'Same again.' },
      { k: 'zoom', part: 0, n: '4 / 4', art: 's_pizza_dinner', x: 62, y: 81, z: 8, word: 'a pizza', guide: 'Same again. Then: pencils down.' },
      { k: 'job', part: 1, art: 's_phone_laugh', say: 'Just watch. No talking.', guide: 'The film plays by itself. Stand at the side of the room, not at the board.' },
      { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], guide: 'Let it play to the end. Do not stop it to explain.' },
      { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. It was a rainy day.'], ['B', 'Again, please.'], ['A', 'It was a rainy day.']],
        turns: [{ w: 'A', say: 'A reads. B writes.', sec: 210, words: ['line 1', 'line 3', 'line 5', 'line 7'], todo: 'Write the missing words.' }, { w: 'B', say: 'Change. B reads. A writes.', sec: 210, words: ['line 2', 'line 4', 'line 6', 'line 8'], todo: 'Write the missing words.', model: [['B', 'Line 2. Paige walked in the park.'], ['A', 'Again, please.'], ['B', 'Paige walked in the park.']] }],
        guide: 'Each paper has the words that the partner needs. They read, they do not show. (8 minutes)' },
      { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['s1', 's2', 's3', 's4'], sec: 15, guide: 'Now all the words are on the board. They read in a whisper and correct their spelling.' },
      { k: 'duo', part: 2, say: 'Read and check.', lines: ['s5', 's6', 's7', 's8'], sec: 15, guide: 'Lines 5 to 8. A starts again.' },
      { k: 'fix', part: 3, team: true, n: '1 / 5', scene: 's2', q: 'Paige found a *book* in the park.', right: 'hundred dollars', guide: 'Every child writes the right word. A team gets a star when ALL wrote and ALL are quiet. "Money" is right too.' },
      { k: 'fix', part: 3, team: true, n: '2 / 5', scene: 's3', q: 'She put the money in her *bag*.', right: 'pocket', guide: 'Tap the teams that were ready and quiet.' },
      { k: 'fix', part: 3, team: true, n: '3 / 5', scene: 's5', q: 'Paige went into the *school*.', right: 'shop', guide: 'Tap the teams that were ready and quiet.' },
      { k: 'fix', part: 3, team: true, n: '4 / 5', scene: 's6', q: 'Dad was *angry*.', right: 'tired', guide: 'Tap the teams that were ready and quiet.' },
      { k: 'fix', part: 3, team: true, n: '5 / 5', scene: 's8', q: 'Paige and Dad ate *soup*.', right: 'pizza', guide: 'Last one. Every quiet team is a winner.' },
      { k: 'write', part: 4, art: 's_find_bill', say: 'You find $100. What do you do?', frame: 'I give it to ___ because ___ .', words: ['my mum', 'my teacher', 'the police', 'a poor man'], sec: 330, star: true, guide: 'Two sentences for everybody. Capital letter, finger spaces, full stop. (6 minutes)' },
      { k: 'end', part: 4, art: 's_pizza_dinner', say: 'Read one sentence to me at the door.', guide: 'Keep the papers. Lesson 2 is on the back.' }
    ],
    2: [
      { k: 'job', part: 0, art: 's_pizza_dinner', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
      { k: 'film', part: 0, scenes: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], guide: 'One more time. They will put the story in order after it.' },
      { k: 'order', part: 0, say: 'Put the story in order. Write 1 to 6.', scenes: ['s5', 's8', 's2', 's6', 's1', 's7'], sec: 100, guide: 'They write a number in each box on the paper. Then press the button and they check with a tick.' },
      { k: 'dictate', part: 1, say: 'Listen and draw.', steps: ['Draw a big table.', 'Draw a pizza on the table.', 'Draw a girl on the left.', 'Draw a man on the right.'], art: 's_pizza_dinner', then: 'Is it the same?', after: 'Tell your partner one difference.', sec: 40, guide: 'The voice says each line two times. Fast drawing, no colours. (5 minutes)' },
      { k: 'pair', part: 2, say: 'Ask your partner five questions.', model: [['A', 'Do you save money?'], ['B', 'Yes, I do. I have a box.'], ['A', 'What do you want to buy?'], ['B', 'I want to buy a bike.']],
        turns: [{ w: 'A', say: 'A asks. B answers.', sec: 180, words: ['Yes, I do.', 'No, I don\'t.', 'I want to buy ...'], todo: 'A writes B\'s answers.' }, { w: 'B', say: 'Change. B asks. A answers.', sec: 180, words: ['Yes, I do.', 'No, I don\'t.', 'I helped ...'], todo: 'B writes A\'s answers.', model: [['B', 'Do you help at home?'], ['A', 'Yes, I do.'], ['B', 'Who did you help last week?'], ['A', 'I helped my grandma.']] }],
        guide: 'The questions are on the paper. Real answers, short is fine. (7 minutes)' },
      { k: 'write', part: 2, art: 's_show_money', say: 'Write about your partner.', frame: 'My partner wants to buy ___ . My partner helped ___ .', words: ['a bike', 'a phone', 'a friend'], sec: 150, guide: 'Then two calm children read their sentence from the chair.' },
      { k: 'fix', part: 3, team: true, n: '1 / 4', scene: 's1', q: 'It was yesterday. The girls *laugh* at Paige.', right: 'laughed', guide: 'It is about the past. Every child writes the right word. Star = ALL wrote and ALL quiet.' },
      { k: 'fix', part: 3, team: true, n: '2 / 4', scene: 's2', q: 'Yesterday, Paige *walk* in the park.', right: 'walked', guide: 'Tap the teams that were ready and quiet.' },
      { k: 'fix', part: 3, team: true, n: '3 / 4', scene: 's7', q: 'Then Paige *give* the money to Dad.', right: 'gave', guide: 'Tap the teams that were ready and quiet.' },
      { k: 'fix', part: 3, team: true, n: '4 / 4', scene: 's8', q: 'Last night, they *eat* pizza.', right: 'ate', guide: 'Last one. Every quiet team is a winner.' },
      { k: 'write', part: 4, art: 's_pizza_dinner', say: 'Write the story. 3 sentences.', frame: 'Paige found ___ .  She went ___ .  They ate ___ .', words: ['money', 'home', 'pizza'], sec: 480, star: true, guide: 'Silent writing. The weaker ones copy and fill. The strong ones write their own ending. (8 minutes)' },
      { k: 'end', part: 4, art: 's_pizza_dinner', say: 'Read your story to your partner. Then to me.', guide: 'If there is time left, open the Extra activities.' }
    ]
  }
};
