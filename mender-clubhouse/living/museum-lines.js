/* What the museum guide can say about a pupil's drawing. The joke is always about HIM, never about the child or the drawing.
   Used by the museum (museum-kids.js) and by the teacher's approval page (island/js/club-art.js).
   Every sentence plays living/voice/<key>.mp3. While a sentence has no voice file yet, its words still show on the screen. */
window.MuseumLines = (() => {
  const OPEN = ['Please look at this drawing.', 'Shh. This is a very important drawing.', 'I came to work early to see this.', 'I brushed my moustache for this drawing.', 'Shh. Can you hear this picture? I can.'];
  const TOPICS = {
    'Any drawing': ['Look at these colours! My suit is only green.', 'This colour makes me very happy.', 'I looked at it for one hour. I missed my bus.', 'I showed it to my mother. She clapped.'],
    'Animals': ['This animal is looking at me.', 'I said hello. It did not answer.', 'I think it wants my sandwich.', 'It is faster than me. Everyone is faster than me.', 'I want to take it home. My cat said no.'],
    'People': ['This person looks very kind.', 'I want to be friends with this person.', 'What a good smile! I will practise it tonight.', 'This person is not late. I am always late.'],
    'Houses and places': ['I want to live here.', 'I knocked on the door. Nobody opened it.', 'My house is very small. This one is better.', 'I looked for the kitchen. I am hungry.'],
    'Machines and robots': ['This machine is very clever.', 'I pressed a button. Now I am afraid.', 'It can do my job. Please tell nobody.', 'I need two of these.', 'I need this robot.'],
    'Food': ['I must not eat the drawing.', 'I had breakfast. I am hungry again.', 'The museum smells like cake now.'],
    'Nature and sky': ['The sun is smiling. Now I am smiling, too.', 'I can hear the wind. No, that is my stomach.', 'I brought my umbrella, just in case.', 'I counted the stars. Then I fell asleep.'],
    'Books and cards': ['I love this book. I read it upside down.', 'Is this card for me? No? I can wait.', 'Books are heavy. My arms are very small.']
  };
  const CLOSE = ['The museum is very proud.', 'Thank you, artist. This is wonderful.', 'I will remember this drawing.', 'Please clap. I am clapping, too.'];
  const EMPTY = ['This frame is empty. I am waiting for an artist.', 'Is this your place? I think it is.', 'I looked at this wall all day. It needs you.'];
  const SENT = ['Your drawing is on its way!', 'Your teacher will see it first.'], SIGN = 'All drawings are welcome!', SAFE = 'Your drawing is safe on your fridge.';
  const key = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); // the same rule as sound.js
  const guide = () => [...new Set([...OPEN, ...Object.values(TOPICS).flat(), ...CLOSE])], all = () => [...new Set([...guide(), ...EMPTY, ...SENT, SIGN, SAFE])];
  const any = a => a[Math.floor(Math.random() * a.length)], some = (a, n) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).slice(0, n).map(v => v[1]);
  const suggest = topic => [any(OPEN), ...some(TOPICS[topic] || TOPICS['Any drawing'], 2), any(CLOSE)];
  return { OPEN, TOPICS, CLOSE, EMPTY, SENT, SIGN, SAFE, key, guide, all, any, suggest };
})();
