/* Calm lesson: Late for the Show! (Grade 4 · Unit 4: Team Players). One screen = one job.
   Partners: paper A and paper B are different. Film clips: g4-show/video/s1.mp4 .. s6.mp4. */
(function () {
  var R4 = '../review-g4-show/art/';
  window.LESSON = {
    id: 'g4-show', title: 'Late for the Show!', cover: 's6',
    names: { 1: 'Lesson 1', 2: 'Lesson 2' },
    game: '../games/board3d/index.html?set=calm-g4-show&rounds=3&norev=1&from=lesson&lesson=g4-show',
    paper: 'pair-paper.html?l=g4-show',
    star1: 'Design a poster for the school play. Write three words on it.',
    star2: 'What did the audience shout at the end? Write one more sentence.',
    parts: ['Start', 'Film', 'Partners', 'Game', 'Write'],
    partsOf: { 2: ['Start', 'Draw', 'Partners', 'Team', 'Write'] },
    gaps: {
      s1: ['play', 'excited'],
      s2: ['traffic', 'slow'],
      s3: ['platform', 'train'],
      s4: ['clock', 'sank'],
      s5: ['calm', 'together'],
      s6: ['curtain', 'cheered']
    },
    questions: [
      'Were you ever late for school?',
      'Did you ride a train?',
      'Did you act in a school play?',
      'Did you help a friend stay calm?',
      'What happened when you worked as a team?'
    ],
    src: {
      harry: R4 + 'c_harry_tree.webp',
      traffic: R4 + 'o_traffic.webp',
      platform: R4 + 'bg_platform.webp',
      train: R4 + 'o_train.webp',
      clock: R4 + 'o_clock.webp',
      stage: R4 + 'bg_stage.webp',
      curtain: R4 + 'o_curtain.webp',
      teacher: R4 + 'c_mr_williams.webp'
    },
    teams: [
      { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
      { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
    ],
    scenes: {
      s1: { art: 'harry', pos: '50% 45%', text: 'Harry had a big school play. He was excited.' },
      s2: { art: 'traffic', pos: '50% 55%', text: 'The traffic on the road was very slow.' },
      s3: { art: 'platform', pos: '50% 55%', text: 'They ran to the platform to catch the train.' },
      s4: { art: 'clock', pos: '50% 50%', text: 'Harry looked at the clock. His heart sank!' },
      s5: { art: 'teacher', pos: '50% 42%', text: 'His team stayed calm and worked together backstage.' },
      s6: { art: 'stage', pos: '50% 55%', text: 'The red curtain opened and everyone cheered loudly!' }
    },
    lessons: {
      1: [
        { k: 'job', part: 0, art: 'stage', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Start only when it is quiet. (3 minutes)' },
        { k: 'zoom', part: 0, n: '1 / 4', art: 'train', x: 50, y: 52, z: 6, word: 'a train', guide: 'Every child writes the word. Spelling mistakes are fine. (4 minutes for all four)' },
        { k: 'zoom', part: 0, n: '2 / 4', art: 'clock', x: 50, y: 50, z: 6, word: 'a clock', guide: 'No calling out. They write first.' },
        { k: 'zoom', part: 0, n: '3 / 4', art: 'curtain', x: 50, y: 48, z: 6, word: 'a curtain', guide: 'Same again.' },
        { k: 'zoom', part: 0, n: '4 / 4', art: 'traffic', x: 50, y: 56, z: 6, word: 'traffic', guide: 'Same again. Then: pencils down.' },
        { k: 'job', part: 1, art: 'platform', say: 'Just watch. No talking.', guide: 'The film plays by itself with voice and motion. Stand at the side of the room.' },
        { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Let it play to the end. Do not stop it to explain.' },
        { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. Harry had a big school play.'], ['B', 'Again, please.'], ['A', 'Harry had a big school play.']],
          turns: [
            { w: 'A', say: 'A reads. B writes.', sec: 170, words: ['line 1', 'line 3', 'line 5'], todo: 'Write the missing words.' },
            { w: 'B', say: 'Change. B reads. A writes.', sec: 170, words: ['line 2', 'line 4', 'line 6'], todo: 'Write the missing words.', model: [['B', 'Line 2. The traffic on the road was very slow.'], ['A', 'Again, please.'], ['B', 'The traffic on the road was very slow.']] }
          ],
          guide: 'Each paper has the words that the partner needs. They read, they do not show. (7 minutes)' },
        { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['s1', 's2', 's3', 's4', 's5', 's6'], sec: 14, guide: 'Now all the words are on the board. They whisper-read and check spelling.' },
        { k: 'game', part: 3, art: 'stage', say: 'Quiet board game. Everybody writes.', guide: 'The 3D board game opens with questions about Late for the Show. 3 rounds, about 10 minutes. Close when done and press Go on.' },
        { k: 'write', part: 4, art: 'platform', say: 'Write about the picture.', frame: 'Harry was late because of ___ . His team stayed ___ .', words: ['traffic', 'the train', 'calm', 'together'], sec: 270, star: true, guide: 'Two sentences for everybody. Capital letter, finger spaces, full stop. (5 minutes)' },
        { k: 'end', part: 4, art: 'stage', say: 'Read one sentence to me at the door.', guide: 'Keep the papers. Lesson 2 is on the back.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'stage', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
        { k: 'film', part: 0, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Watch once more before putting the 6 scenes in order.' },
        { k: 'order', part: 0, say: 'Put the story in order. Write 1 to 6.', scenes: ['s5', 's2', 's6', 's1', 's4', 's3'], sec: 100, guide: 'They write 1 to 6 in the boxes on the paper. Then check together.' },
        { k: 'dictate', part: 1, say: 'Listen and draw.', steps: ['Draw a big stage with a curtain.', 'Draw a clock on the left wall.', 'Draw a boy dressed as a tree in the middle.', 'Draw two smiling friends next to him.'], art: 'stage', then: 'Is it the same?', after: 'Tell your partner one difference.', sec: 45, guide: 'The voice says each line two times. Fast drawing, no colours. (5 minutes)' },
        { k: 'pair', part: 2, say: 'Ask your partner five questions.', model: [['A', 'Did you ride a train?'], ['B', 'Yes, I did.'], ['A', 'Did you act in a school play?'], ['B', 'No, I didn\'t.']],
          turns: [
            { w: 'A', say: 'A asks. B answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'A writes B\'s answers.' },
            { w: 'B', say: 'Change. B asks. A answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'B writes A\'s answers.', model: [['B', 'Were you ever late for school?'], ['A', 'Yes, once!'], ['B', 'Did you help a friend stay calm?'], ['A', 'Yes, I did.']] }
          ],
          guide: 'The questions are on the paper. Real answers from their own life. (7 minutes)' },
        { k: 'write', part: 2, art: 'teacher', say: 'Write about your partner.', frame: 'My partner ___ . Teamwork helps us because ___ .', words: ['rode a train', 'stayed calm', 'helped a friend', 'we work together'], sec: 150, guide: 'Two calm children read their sentence from the Star Chair.' },
        { k: 'fix', part: 3, team: true, n: '1 / 4', scene: 's2', q: 'The traffic on the road was very *fast*.', right: 'slow', guide: 'Every child writes the right word. Quiet ready teams earn a star!' },
        { k: 'fix', part: 3, team: true, n: '2 / 4', scene: 's3', q: 'They ran to the platform to catch the *boat*.', right: 'train', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '3 / 4', scene: 's5', q: 'His team stayed *angry* backstage.', right: 'calm', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '4 / 4', scene: 's6', q: 'The red curtain opened and everyone *slept*.', right: 'cheered', guide: 'Last one! Every quiet team is a winner.' },
        { k: 'write', part: 4, art: 'stage', say: 'Write the story. 3 sentences.', frame: 'Harry was late because ___ .  His team ___ .  At the end, ___ .', words: ['slow traffic', 'stayed calm', 'the curtain opened', 'everyone cheered'], sec: 480, star: true, guide: 'Silent writing. Stronger pupils write their own ending. (8 minutes)' },
        { k: 'end', part: 4, art: 'stage', say: 'Read your story to your partner. Then to me.', guide: 'Time left? Open Quiet Extra Time or 3D Bowling with Unit 4 Team Players.' }
      ]
    }
  };
})();
