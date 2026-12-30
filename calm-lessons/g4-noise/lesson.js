/* Calm lessons, Grade 4 · Unit 5: Make Some Noise. Lesson 1 The Sound Makers, lesson 2 Beethoven's Big Night.
   Own words, not the text of the book. Papers: unit-paper.html?l=g4-noise */
(function () {
  var S = '../review-g4-sound-detectives/img/', F = '../foley-studio/art/';
  window.LESSON = {
    id: 'g4-noise', title: 'Make Some Noise', cover: 'n2', paper: 'unit-paper.html?l=g4-noise',
    names: { 1: 'The Sound Makers', 2: 'Beethoven\'s Big Night' },
    parts: ['Listen', 'Film', 'Partners', 'Teams', 'Write'],
    partsOf: { 2: ['Start', 'Film', 'Partners', 'Teams', 'Letter'] },
    sounds: '../review-g4-sound-detectives/sounds/',
    src: { n1: S + 'scene-knights.webp', n2: S + 'scene-studio-record.webp', n3: S + 'scene-foley-tools.webp', n4: F + 'scene-castle.webp', n5: F + 'scene-storm.webp', n6: F + 'scene-onair.webp',
      m3: S + 'scene-beethoven-conduct.webp', m6: S + 'scene-beethoven-turn.webp',
      coco: S + 'coconuts.webp', metal: S + 'metal-sheet.webp', keys: S + 'keys.webp', lett: S + 'lettuce.webp', chair: S + 'old-chair.webp', shoes: S + 'wooden-shoes.webp', drum: S + 'drum.webp', hush: S + 'whisper-girl.webp' },
    teams: [
      { id: 'pink', name: 'Pink', c: '#ff5fa2' }, { id: 'blue', name: 'Blue', c: '#4f9dff' },
      { id: 'yellow', name: 'Yellow', c: '#ffb320' }, { id: 'green', name: 'Green', c: '#2fc58a' }
    ],
    scenes: {
      n1: { art: 'n1', pos: '50% 50%', text: 'Two knights fight in a film. Their swords are plastic.' },
      n2: { art: 'n2', pos: '50% 45%', text: 'Sound artists watch the film in a studio.' },
      n3: { art: 'n3', pos: '50% 60%', text: 'They use shoes, keys, a book and an old chair.' },
      n4: { art: 'n4', pos: '40% 60%', text: 'A horse walks. They bang two pieces of coconut.' },
      n5: { art: 'n5', pos: '50% 50%', text: 'There is thunder. They shake a thin piece of metal.' },
      n6: { art: 'n6', pos: '50% 50%', text: 'They record every sound. Now the film is realistic.' },
      m1: { art: 'm1', pos: '50% 60%', text: 'Beethoven was a great composer. He worked on his new music for ten years.' },
      m2: { art: 'm2', pos: '50% 50%', text: 'One night, many people came to the concert hall.' },
      m3: { art: 'm3', pos: '50% 45%', text: 'The drums boomed. Beethoven lifted his arms like an eagle.' },
      m4: { art: 'm4', pos: '50% 50%', text: 'Then he bent his knees. The music was quiet.' },
      m5: { art: 'm5', pos: '50% 60%', text: 'The people clapped and shouted. Beethoven was deaf. He did not hear them.' },
      m6: { art: 'm6', pos: '50% 45%', text: 'A singer turned him around. He saw the people and felt proud.' }
    },
    lessons: {
      1: [
        { k: 'job', part: 0, art: 'n2', say: 'Find your partner. Paper A, paper B. Sit.', guide: 'Give A to one child and B to the other child in each pair. Three children? Two share A. Start only when it is quiet. (3 minutes)' },
        { k: 'sound', part: 0, say: 'Close your eyes. What is the sound?', q: 'Write what you hear.', items: [
          ['g4_coconut_horse', 'coco', 'It is two pieces of coconut!'], ['g4_thunder', 'metal', 'It is a thin piece of metal!'], ['g4_keys_jingle', 'keys', 'It is keys!'],
          ['g4_crunch_lettuce', 'lett', 'It is lettuce!'], ['g4_squeak_chair', 'chair', 'It is an old chair!']], sec: 20, guide: 'They hear each sound two times and write a guess: a horse, thunder. Then the surprise picture shows what really made the sound. Every guess is good. Check that the board sound is on. (6 minutes)' },
        { k: 'film', part: 1, scenes: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], guide: 'Just watch. Now they learn the secret: film sounds are made by sound artists. (2 minutes)' },
        { k: 'duo', part: 1, say: 'Read with your partner.', lines: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], sec: 14, guide: 'They whisper, one line each. (3 minutes)' },
        { k: 'pair', part: 2, say: 'Ask your partner. How do they make the sound?', model: [['A', 'How do they make thunder?'], ['B', 'They shake some metal.'], ['A', 'How do they make rain?'], ['B', 'They drop some rice.']],
          turns: [
            { w: 'A', say: 'A asks. B answers.', sec: 200, words: ['How do they make …?', 'They …', 'Again, please.'], todo: 'A writes B\'s answers.' },
            { w: 'B', say: 'Change. B asks. A answers.', sec: 200, words: ['How do they make …?', 'They …', 'Again, please.'], todo: 'B writes A\'s answers.', model: [['B', 'How do they make a horse?'], ['A', 'They bang two coconuts.'], ['B', 'Again, please.'], ['A', 'They bang two coconuts.']] }
          ], guide: 'Each paper has four secrets that the partner needs. They must ask, not look. (8 minutes)' },
        { k: 'fix', part: 3, team: true, n: '1 / 4', scene: 'n1', q: 'The swords in the film are *metal*.', right: 'plastic', guide: 'Every child writes the right word. Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '2 / 4', scene: 'n2', q: 'Sound artists work in a *kitchen*.', right: 'studio', guide: 'Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '3 / 4', scene: 'n4', q: 'They bang two pieces of *cake*.', right: 'coconut', guide: 'Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '4 / 4', scene: 'n6', q: 'They *eat* every sound.', right: 'record', guide: 'Last one.' },
        { k: 'write', part: 4, art: 'n3', say: 'Write your sound plan.', frame: 'My film is about ___ . For the ___ , I use ___ .', words: ['a storm', 'footsteps', 'a bag', 'paper', 'a pencil'], sec: 600, star: true, guide: 'They choose a film, draw 3 small pictures and write how they make each sound. Things from their own bag are best. (10 minutes)' },
        { k: 'end', part: 4, art: 'n6', say: 'Tell me one sound from your film at the door.', guide: '4A: keep the papers, Beethoven is on the back. 4B: collect the papers for the next lesson.' }
      ],
      2: [
        { k: 'job', part: 0, art: 'm2', say: 'Same partner. Turn your paper over.', guide: 'Page 2 is on the back of the same paper. (2 minutes)' },
        { k: 'sort', part: 0, say: 'Loud or quiet? Listen and write.', boxes: [['drum', 'L', 'loud'], ['hush', 'Q', 'quiet']], sec: 10,
          items: [['a drum', 0, 'g4_drum'], ['birds', 1, 'g4_birds'], ['clapping', 0, 'g4_clapping'], ['rain', 1, 'g4_rain'], ['a bell', 0, 'g4_bell']], after: 'Now we go to a big concert.', guide: 'They write L or Q. Some answers can be different: ask one child why. (3 minutes)' },
        { k: 'film', part: 1, scenes: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'], guide: 'Just watch. This is a true story about Beethoven and his 9th symphony. (2 minutes)' },
        { k: 'order', part: 1, say: 'Put the story in order. Write 1 to 6.', scenes: ['m4', 'm1', 'm6', 'm3', 'm5', 'm2'], sec: 90, guide: 'They write 1 to 6 in the boxes. Then check together. (4 minutes)' },
        { k: 'pair', part: 2, say: 'Your partner reads. You write the missing words.', model: [['A', 'Line 1. Beethoven was a great composer.'], ['B', 'Again, please.'], ['A', 'Beethoven was a great composer.']],
          turns: [
            { w: 'A', say: 'A reads. B writes.', sec: 180, words: ['line 1', 'line 3', 'line 5'], todo: 'Write the missing words.' },
            { w: 'B', say: 'Change. B reads. A writes.', sec: 180, words: ['line 2', 'line 4', 'line 6'], todo: 'Write the missing words.', model: [['B', 'Line 2. One night, many people came.'], ['A', 'Again, please.'], ['B', 'One night, many people came.']] }
          ], guide: 'They read, they do not show. (7 minutes)' },
        { k: 'duo', part: 2, say: 'Read and check your words.', lines: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'], sec: 15, guide: 'They whisper every second line and check the spelling. (3 minutes)' },
        { k: 'fix', part: 3, team: true, n: '1 / 3', scene: 'm3', q: 'He lifted his arms like a *mouse*.', right: 'eagle', guide: 'If they write "an eagle", good. Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '2 / 3', scene: 'm5', q: 'The people clapped and *slept*.', right: 'shouted', guide: 'Tap the quiet, ready teams.' },
        { k: 'fix', part: 3, team: true, n: '3 / 3', scene: 'm6', q: 'He saw the people and felt *angry*.', right: 'proud', guide: 'Last one.' },
        { k: 'write', part: 4, art: 'm6', say: 'Write a letter to Beethoven.', frame: 'Dear Beethoven,  Your music is ___ .  When I hear it, I feel ___ because ___ .  From ___', words: ['great', 'loud', 'happy', 'calm', 'it is beautiful'], sec: 540, star: true, guide: 'Silent writing. Tell them: he could not hear, but he did not stop. (9 minutes)' },
        { k: 'end', part: 4, art: 'm3', say: 'Read one line of your letter to me at the door.', guide: 'Time left? Two calm children read their letter from the Star Chair, or open Extra.' }
      ]
    },
    answers: { 1: 'Sounds: coconuts (a horse), metal (thunder), keys (a knight walks), lettuce (a crunch), an old chair (a door). Wrong word: plastic, studio, coconut, record.', 2: 'Loud or quiet: L, Q, L, Q, L (talk about it). Story order: A 4, B 1, C 6, D 3, E 5, F 2. Missing words: 1 composer, ten · 2 people, concert · 3 drums, arms · 4 knees, quiet · 5 deaf, hear · 6 singer, proud. Wrong word: eagle, shouted, proud.' },
    plan: {
      1: [['Pairs, papers', 3], ['Mystery sounds', 6], ['Film', 2], ['Read together', 3], ['Sound secrets: ask and answer', 8], ['One word is wrong (teams)', 5], ['Make a sound plan', 10], ['Door', 2]],
      2: [['Turn the paper', 2], ['Loud or quiet?', 3], ['Film', 2], ['Story order', 4], ['Partner reading', 7], ['Read and check', 3], ['One word is wrong (teams)', 4], ['Letter to Beethoven', 9], ['Door', 3]]
    },
    sheet: {
      1: [
        { t: 'cells', h: 'Listen. What is the sound?', n: 5 },
        { t: 'secrets', h: 'Ask your partner. Write the secret.', ask: 'How do they make … ?',
          rows: [['a horse', 'They bang two coconuts.', 'A'], ['thunder', 'They shake some metal.', 'B'], ['a door', 'They move an old chair.', 'A'], ['rain', 'They drop some rice.', 'B'], ['a punch', 'They close a big book.', 'A'], ['a fire', 'They crush a plastic bag.', 'B'], ['a knight', 'They shake some keys.', 'A'], ['a bird', 'They flap two gloves.', 'B']] },
        { t: 'cells', h: 'One word is wrong. Write the right word.', n: 4 },
        { t: 'film', h: 'You are the sound artist. Draw your film. Write each sound.', frame: 'My film is about ____ . For the ____ , I use ____ .', lines: 5 },
        { t: 'star', text: 'Try one sound with your pencil or paper. Can your partner guess it? Whisper.' }
      ],
      2: [
        { t: 'cells', h: 'Loud (L) or quiet (Q)?', n: 5 },
        { t: 'order', h: 'Put the story in order. Write 1 to 6.' },
        { t: 'gaps', h: 'Your partner reads. Write the missing words.', lines: [['m1', 'composer', 'ten'], ['m2', 'people', 'concert'], ['m3', 'drums', 'arms'], ['m4', 'knees', 'quiet'], ['m5', 'deaf', 'hear'], ['m6', 'singer', 'proud']] },
        { t: 'cells', h: 'One word is wrong. Write the right word.', n: 3 },
        { t: 'write', h: 'Write a letter to Beethoven.', frame: 'Dear Beethoven, Your music is ____ . When I hear it, I feel ____ because ____ .', lines: 6 },
        { t: 'star', text: 'Draw the music. Loud music is a big line. Quiet music is a small line.' }
      ]
    }
  };
})();
