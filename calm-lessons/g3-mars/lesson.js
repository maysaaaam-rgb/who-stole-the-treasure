/* Calm lesson: First Harvest on Mars (Grade 3 · Unit 2: Thank You). One screen = one job.
   Partners: paper A and paper B are different. Film clips: g3-mars/video/s1.mp4 .. s6.mp4. */
(function () {
  var U2 = '../unit2-g3-lessons/art/';
  window.LESSON = {
    id: 'g3-mars', title: 'First Harvest on Mars', cover: 's2',
    names: { 1: 'Lesson 1', 2: 'Lesson 2' },
    game: '../games/board3d/index.html?set=calm-g3-mars&rounds=3&norev=1&from=lesson&lesson=g3-mars',
    paper: 'pair-paper.html?l=g3-mars',
    star1: 'Draw your own Mars dome. Write three words about it.',
    star2: 'What will Ruth grow next? Write one more sentence.',
    parts: ['Start', 'Film', 'Partners', 'Game', 'Write'],
    partsOf: { 2: ['Start', 'Draw', 'Partners', 'Team', 'Write'] },
    gaps: {
      s1: ['Mars', 'red'],
      s2: ['glass', 'crops'],
      s3: ['worried', 'grow'],
      s4: ['water', 'light'],
      s5: ['tomatoes', 'carrots'],
      s6: ['feast', 'thankful']
    },
    questions: [
      'Did you eat vegetables?',
      'Did you help your family?',
      'Did you see the moon?',
      'Did you grow a plant?',
      'What food are you thankful for?'
    ],
    src: {
      mars: U2 + 'planet_mars.webp',
      dome: U2 + 'dome_greenhouse.webp',
      worried: U2 + 'dad_worried.webp',
      seedling: U2 + 'seedling_sun.webp',
      tomatoes: U2 + 'striped_tomatoes.webp',
      feast: U2 + 'feast_table.webp',
      ruth: U2 + 'ruth_happy.webp',
      festival: U2 + 'bg_festival_yard.webp'
    },
    teams: [
      { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
      { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
    ],
    scenes: {
      s1: { art: 'mars', pos: '50% 50%', text: 'Ruth and August lived on Mars. The ground was red.' },
      s2: { art: 'dome', pos: '50% 55%', text: 'They built a glass dome. They planted green crops.' },
      s3: { art: 'worried', pos: '50% 42%', text: 'At first, everyone was worried. Will the plants grow?' },
      s4: { art: 'seedling', pos: '50% 55%', text: 'They gave the seeds water and warm light every day.' },
      s5: { art: 'tomatoes', pos: '50% 52%', text: 'Soon, striped tomatoes and purple carrots grew fast!' },
      s6: { art: 'feast', pos: '50% 55%', text: 'They shared a big harvest feast. Everyone was thankful.' }
    },
    lessons: {
      1: [
        { k: 'job', part: 0, art: 'mars', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Three children? Two share A. Start only when it is quiet. (3 minutes)' },
        { k: 'zoom', part: 0, n: '1 / 4', art: 'mars', x: 50, y: 48, z: 6, word: 'Mars', guide: 'Every child writes the word. Spelling mistakes are fine. (4 minutes for all four)' },
        { k: 'zoom', part: 0, n: '2 / 4', art: 'dome', x: 50, y: 52, z: 6, word: 'a dome', guide: 'No calling out. They write first.' },
        { k: 'zoom', part: 0, n: '3 / 4', art: 'tomatoes', x: 50, y: 50, z: 7, word: 'tomatoes', guide: 'Same again.' },
        { k: 'zoom', part: 0, n: '4 / 4', art: 'feast', x: 52, y: 56, z: 6, word: 'a feast', guide: 'Same again. Then: pencils down.' },
        { k: 'job', part: 1, art: 'dome', say: 'Just watch. No talking.', guide: 'The film plays by itself with voice and motion. Stand at the side of the room.' },
        { k: 'film', part: 1, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Let it play to the end. Do not stop it to explain.' },
        { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. Ruth and August lived on Mars.'], ['B', 'Again, please.'], ['A', 'Ruth and August lived on Mars.']],
          turns: [
            { w: 'A', say: 'A reads. B writes.', sec: 170, words: ['line 1', 'line 3', 'line 5'], todo: 'Write the missing words.' },
            { w: 'B', say: 'Change. B reads. A writes.', sec: 170, words: ['line 2', 'line 4', 'line 6'], todo: 'Write the missing words.', model: [['B', 'Line 2. They built a glass dome.'], ['A', 'Again, please.'], ['B', 'They built a glass dome.']] }
          ],
          guide: 'Each paper has the words that the partner needs. They read, they do not show. (7 minutes)' },
        { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['s1', 's2', 's3', 's4', 's5', 's6'], sec: 14, guide: 'Now all the words are on the board. They read in a whisper and check spelling.' },
        { k: 'game', part: 3, art: 'feast', say: 'Quiet board game. Everybody writes.', guide: 'The 3D board game opens with questions about First Harvest on Mars. 3 rounds, about 10 minutes. Close when done and press Go on.' },
        { k: 'write', part: 4, art: 'dome', say: 'Write about the picture.', frame: 'They grew ___ on Mars. They shared a ___ .', words: ['crops', 'tomatoes', 'feast', 'thankful'], sec: 270, star: true, guide: 'Two sentences for everybody. Capital letter, finger spaces, full stop. (5 minutes)' },
        { k: 'end', part: 4, art: 'festival', say: 'Read one sentence to me at the door.', guide: 'Keep the papers. Lesson 2 is on the back.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'festival', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
        { k: 'film', part: 0, scenes: ['s1', 's2', 's3', 's4', 's5', 's6'], guide: 'Watch once more before putting the 6 scenes in order.' },
        { k: 'order', part: 0, say: 'Put the story in order. Write 1 to 6.', scenes: ['s4', 's1', 's6', 's3', 's5', 's2'], sec: 100, guide: 'They write 1 to 6 in the boxes on the paper. Then check together.' },
        { k: 'dictate', part: 1, say: 'Listen and draw.', steps: ['Draw a big round dome in the middle.', 'Draw red rocks on the left.', 'Draw green tomatoes inside the dome.', 'Draw a bright star in the sky.'], art: 'dome', then: 'Is it the same?', after: 'Tell your partner one difference.', sec: 45, guide: 'The voice says each line two times. Fast drawing, no colours. (5 minutes)' },
        { k: 'pair', part: 2, say: 'Ask your partner five questions.', model: [['A', 'Did you eat vegetables?'], ['B', 'Yes, I did.'], ['A', 'Did you grow a plant?'], ['B', 'No, I didn\'t.']],
          turns: [
            { w: 'A', say: 'A asks. B answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'A writes B\'s answers.' },
            { w: 'B', say: 'Change. B asks. A answers.', sec: 170, words: ['Yes, I did.', 'No, I didn\'t.'], todo: 'B writes A\'s answers.', model: [['B', 'Did you help your family?'], ['A', 'Yes, I did.'], ['B', 'What food are you thankful for?'], ['A', 'I am thankful for apples.']] }
          ],
          guide: 'The questions are on the paper. Real answers from their own life. (7 minutes)' },
        { k: 'write', part: 2, art: 'ruth', say: 'Write about your partner.', frame: 'My partner is thankful for ___ . My partner helped ___ .', words: ['soup', 'apples', 'family', 'Mum'], sec: 150, guide: 'Two calm children read their sentence from the Star Chair.' },
        { k: 'fix', part: 3, team: true, n: '1 / 4', scene: 's1', q: 'Ruth and August lived on *Earth*.', right: 'Mars', guide: 'Every child writes the right word. Quiet ready teams earn a star!' },
        { k: 'fix', part: 3, team: true, n: '2 / 4', scene: 's2', q: 'They built a *wooden* dome.', right: 'glass', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '3 / 4', scene: 's5', q: 'Soon, striped *bananas* grew fast!', right: 'tomatoes', guide: 'Tap the teams that were ready and quiet.' },
        { k: 'fix', part: 3, team: true, n: '4 / 4', scene: 's6', q: 'They shared a big harvest *nap*.', right: 'feast', guide: 'Last one! Every quiet team is a winner.' },
        { k: 'write', part: 4, art: 'feast', say: 'Write the story. 3 sentences.', frame: 'They lived on ___ .  They grew ___ .  They shared ___ .', words: ['Mars', 'crops', 'a harvest feast', 'thankful'], sec: 480, star: true, guide: 'Silent writing. Stronger pupils write their own ending. (8 minutes)' },
        { k: 'end', part: 4, art: 'festival', say: 'Read your story to your partner. Then to me.', guide: 'Time left? Open Quiet Extra Time or The Harvest Gazette.' }
      ]
    }
  };
})();
