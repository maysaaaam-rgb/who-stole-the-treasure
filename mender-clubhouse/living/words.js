/* The words of our lessons, in our own easy sentences: for the library books and for all four games.
   Each word: w = the word, s = a sentence, q = a clue question. Its picture is craft/<unit>_<0-5>.webp (painted by Gemini). */
window.LivingWords = (() => {
  const MANY = new Set(['wheels', 'footprints', 'leaves', 'coins', 'shells', 'solar panels', 'lights']); // Where ARE the ...?
  const U = (id, title, list) => ({ id, g: +id[1], u: +id[3], title, words: list.map(([w, s, q, pic], i) => ({ w, s, q, pic: pic || id + '_' + i, many: MANY.has(w), not: NOT[w] || [] })) });
  const NOT = { machine: ['broom'], broom: ['machine'], battery: ['solar panels'], scroll: ['newspaper'], newspaper: ['scroll'], cave: ['forest', 'nest'], museum: ['volcano'], coins: ['shells'], shells: ['coins'] }; // this one could be right too, so it never stands next to the answer
  const UNITS = [
    U('g3u1', 'What does it do?', [
      ['machine', 'This machine cleans the room.', 'What can clean your room for you?'],
      ['mirror', 'I can see my face in the mirror.', 'Where can you see your face?'],
      ['broom', 'I use a broom to clean the floor.', 'What do you use to clean the floor?'],
      ['wheels', 'The robot moves on wheels.', 'What does a car move on?'],
      ['plan', 'First, I draw a plan.', 'What do you draw before you make something?'],
      ['toolbox', 'My tools are in the toolbox.', 'Where do you keep your tools?']]),
    U('g3u2', 'Thank you', [
      ['farmer', 'The farmer grows our food.', 'Who grows our food?'],
      ['harvest', 'The harvest is in autumn.', 'What do we call it when farmers pick their fruit?'],
      ['moon', 'The moon is big and round tonight.', 'What is round and bright at night?'],
      ['basket', 'The basket is full of fruit.', 'What can you carry fruit in?'],
      ['feast', 'We eat a big feast with our family.', 'What is a very big dinner?'],
      ['card', 'I made a thank you card.', 'What can you make to say thank you?']]),
    U('g3u3', 'It keeps changing', [
      ['polar bear', 'The polar bear lives on the ice.', 'Which white animal lives on the ice?'],
      ['ice', 'The ice is melting in the sun.', 'What is very cold and melts in the sun?'],
      ['smoke', 'The smoke is dark and dirty.', 'What is dark and comes from a chimney?'],
      ['battery', 'The battery gives the toy power.', 'What gives a toy its power?'],
      ['solar panels', 'Solar panels get power from the sun.', 'What gets power from the sun?'],
      ['electric car', 'An electric car makes no smoke.', 'Which car makes no smoke?']]),
    U('g3u4', 'What happened?', [
      ['museum', 'We saw old things in the museum.', 'Where can you see very old things?'],
      ['painting', 'The painting was on the wall.', 'What does an artist make with paint?'],
      ['detective', 'The detective looked for clues.', 'Who looks for clues?'],
      ['volcano', 'The volcano was hot and loud.', 'Which mountain can be very hot inside?'],
      ['boat', 'They went home by boat.', 'What can you ride on the sea?'],
      ['footprints', 'There were footprints on the floor.', 'What do wet shoes leave on the floor?']]),
    U('g3u5', 'Let\'s go back', [
      ['pyramid', 'The pyramid is very, very old.', 'What did people build in old Egypt?'],
      ['pharaoh', 'The pharaoh was the king of Egypt.', 'Who was the king of old Egypt?'],
      ['chariot', 'A horse pulled the chariot.', 'What did a horse pull long ago?'],
      ['scroll', 'Long ago, people wrote on a scroll.', 'What did people write on long ago?'],
      ['time capsule', 'We put a letter in the time capsule.', 'What do you open after many years?'],
      ['newspaper', 'My grandfather kept an old newspaper.', 'What can you read news in?']]),
    U('g3u0', 'Homework words', [
      ['parachute', 'The parachute falls slowly.', 'What helps you fall slowly from the sky?', 'hw/w_parachute'],
      ['hexagon', 'A hexagon has six sides.', 'Which shape has six sides?', 'hw/w_hexagon'],
      ['mess', 'There is a big mess on the floor.', 'What do you see when toys are everywhere?', 'hw/w_mess'],
      ['tidy room', 'I like my tidy room.', 'Which room is clean and has no mess?', 'hw/w_tidy'],
      ['eraser', 'I need an eraser for my drawing.', 'What do you use when you draw something wrong?', 'hw/w_eraser'],
      ['mirror', 'The mirror is on the wall.', 'Where can you see your face?', 'hw/w_mirror']]),
    U('g4u1', 'I love reading', [
      ['brain', 'Your brain works when you read.', 'Which part of your body thinks?'],
      ['eye', 'Your eye sees the letters first.', 'Which part of your body sees?'],
      ['muscle', 'Your brain gets strong, like a muscle.', 'What gets stronger when you do sport?'],
      ['library', 'The library is quiet and full of books.', 'Where can you borrow books?'],
      ['notebook', 'I write new words in my notebook.', 'Where can you write new words?'],
      ['key', 'The small key opens the door.', 'What do you need to open a locked door?']]),
    U('g4u2', 'What lives here?', [
      ['forest', 'Many animals live in the forest.', 'Which place is full of trees?'],
      ['bear', 'The bear sleeps all winter.', 'Which big animal sleeps all winter?'],
      ['swallow', 'The swallow flies to warm places in winter.', 'Which bird flies away before winter?'],
      ['nest', 'There are three eggs in the nest.', 'Where does a bird put its eggs?'],
      ['leaves', 'The leaves change colour in autumn.', 'What falls from the trees in autumn?'],
      ['cave', 'The cave is dark and warm.', 'Where can a bear sleep in winter?']]),
    U('g4u3', 'How much is it?', [
      ['coins', 'The coins are small and heavy.', 'Which money is round and made of metal?'],
      ['banknote', 'A banknote is lighter than a coin.', 'Which money is made of paper?'],
      ['shells', 'Long ago, people paid with shells.', 'What did people pay with before coins?'],
      ['market', 'We bought apples at the market.', 'Where can you buy fresh fruit?'],
      ['wallet', 'He keeps his money in a wallet.', 'Where do people keep their money?'],
      ['price tag', 'The price tag shows how much it is.', 'What shows how much something is?']]),
    U('g4u4', 'Team players', [
      ['team', 'Our team works together.', 'What do we call people who play together?'],
      ['stage', 'The actors are standing on the stage.', 'Where do actors stand?'],
      ['train', 'The train was late for the show.', 'What travels on tracks?'],
      ['costume', 'He wore a costume in the show.', 'What does an actor wear?'],
      ['whistle', 'The coach blew the whistle.', 'What does a coach blow?'],
      ['lights', 'The lights on the stage are very bright.', 'What makes the stage bright?']]),
    U('g4u5', 'Make some noise', [
      ['piano', 'She plays the piano every evening.', 'Which instrument has black and white keys?'],
      ['thunder', 'The thunder was louder than the rain.', 'What do you hear after lightning?'],
      ['microphone', 'The singer is holding a microphone.', 'What does a singer hold?'],
      ['coconut', 'A coconut can sound like a horse.', 'Which fruit can sound like a horse?'],
      ['concert hall', 'The concert hall was full of people.', 'Where can you listen to an orchestra?'],
      ['bell', 'The bell rings at nine o\'clock.', 'What rings at school?']])];
  const PICS = p => [0, 1, 2, 3, 4, 5].map(i => p + '_' + i);
  // stories: each page has a picture and two short sentences; act = what the paper crane does
  const CRANE = { id: 'crane', title: 'The Little Paper Crane', cover: 0, wide: 1, pages: [
    ['c_1', 'Mio makes a little paper crane.', '“Fly, little crane!”', 'sit'],
    ['c_2', 'The crane flies over the snowy town.', 'It is cold and very windy.', 'fly'],
    ['c_3', 'It sees a sad little lantern.', '“I have no light,” says the lantern.', 'low'],
    ['c_4', 'The crane flies up to the moon.', '“Can I have some light, please?”', 'up'],
    ['c_5', 'It carries the light home very slowly.', '“Thank you!” says the lantern.', 'light'],
    ['c_6', 'Now every window is bright.', '“Good night, little crane.”', 'home']].map(p => ({ pic: p[0], a: p[1], b: p[2], act: p[3] })) };
  const STORY = { id: 'ours', title: 'Our Story', cover: 3, pages: [
    ['In September, every child had an egg.', 'What was inside?'],
    ['The eggs opened.', 'Our four monsters were born!'],
    ['We played on a treasure island.', 'We learned new words every week.'],
    ['We finished five units.', 'We got many gold stars.'],
    ['In December, Season Two started.', 'Our ship went to Lantern Island.'],
    ['Now we have a clubhouse.', 'What will we do next?']].map((p, i) => ({ pic: 'ours_' + i, a: p[0], b: p[1] })) };
  const byId = id => UNITS.find(u => u.id === id) || UNITS[0], cap = s => s[0].toUpperCase() + s.slice(1);
  const lines = () => [...UNITS.flatMap(u => [cap(u.title) + (u.title.endsWith('?') ? '' : '.'), ...u.words.flatMap(w => [cap(w.w) + '.', w.s, w.q])]), ...[CRANE, STORY].flatMap(b => [b.title + '.', ...b.pages.flatMap(p => [p.a, p.b])])];
  return { UNITS, CRANE, STORY, PICS, byId, cap, lines };
})();
