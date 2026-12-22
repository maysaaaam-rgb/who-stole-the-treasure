/* Game Maker — Unit 5 Question Sets (Grades 3 & 4)
   Global Readings 2 (Grade 3) Unit 5: Let's Go Back (pp. 72-87)
     - Reading 1: The Time Book (Jannah in Ancient Egypt, -nt blend)
     - Reading 2: Time Capsules (1795 Boston box & Voyager Golden Record)
     - Grammar: Past Simple (was/were, regular -ed, irregular verbs, didn't + verb)
   Global Readings 3 (Grade 4) Unit 5: Make Some Noise (pp. 72-87)
     - Reading 1: Shh! They're Making a Movie! (The Art of Sound / Foley artists, ou spelling)
     - Reading 2: He Writes It All Down (Beethoven's Ninth Symphony, similes)
     - Grammar: have to / has to, When clauses, Similes with like */
(function () {
  'use strict';
  var GM = window.GM = window.GM || {};
  GM.sets = GM.sets || [];

  // Same item shape as the other Game Maker sets: question, answer, two wrong answers, picture.
  function q(text, a, b, c, ico) {
    return { q: text, a: a, w: [b, c].filter(Boolean), pic: ico || '', unit: 5, skill: 'Reading' };
  }

  /* =====================================================================
     GRADE 3 — UNIT 5: LET'S GO BACK (Global Readings 2, pp. 72-87)
     ===================================================================== */
  var g3Vocab = [
    q('A ____ is a king of ancient Egypt.', 'pharaoh', 'farmer', 'pilot', '👑'),
    q('The pharaoh rode in a big ____ with two wheels.', 'chariot', 'chair', 'camera', '🛞'),
    q('Jannah put her red ____ in front of her eyes to see.', 'glasses', 'gloves', 'games', '👓'),
    q('Egypt is a very old and ____ place.', 'ancient', 'angry', 'animal', '🏺'),
    q('Jannah wore modern pajamas, so her clothes looked ____.', 'strange', 'strong', 'small', '🤔'),
    q('The old woman was ____ when she could see everything!', 'surprised', 'sleepy', 'slow', '😮'),
    q('Jannah was ____ when the guards shouted at her.', 'scared', 'sunny', 'short', '😨'),
    q('People make a ____ to save things for the future.', 'time capsule', 'time clock', 'toy car', '📦'),
    q('Tomorrow and next year are in the ____.', 'future', 'forest', 'family', '🚀'),
    q('People put small ____ like coins and toys inside the box.', 'objects', 'oranges', 'oceans', '🧸'),
    q('People read ____ to learn the news every day.', 'newspapers', 'notebooks', 'necklaces', '📰'),
    q('Voyager 1 and Voyager 2 are two ____ in space.', 'spacecraft', 'schoolbags', 'snowballs', '🛸'),
    q('Each spacecraft carries a shiny gold ____.', 'disc', 'desk', 'duck', '💿'),
    q('We all live on planet ____.', 'Earth', 'East', 'Eight', '🌍'),
    q('In the picture on page 72, I see a huge ____ in the grass!', 'dinosaur', 'dolphin', 'doctor', '🦕')
  ];

  var g3TimeBook = [
    q('Jannah lives in ____ and loves to read.', 'Cairo', 'Canada', 'China', '📖'),
    q('It was time for Jannah to go to ____.', 'bed', 'bus', 'beach', '🛏️'),
    q('On the book, there was a picture of an old ____.', 'street', 'school', 'ship', '🏘️'),
    q('“Look!” said an old ____ next to her.', 'woman', 'window', 'winter', '👵'),
    q('“Oh, thank you,” said the woman. “I can’t ____ very well.”', 'see', 'sing', 'swim', '👀'),
    q('“Try my glasses,” said Jannah. “Put them in front of your ____.”', 'eyes', 'ears', 'eggs', '👓'),
    q('The ancient Egyptians made glass, but they didn’t have ____ yet.', 'eyeglasses', 'elephants', 'envelopes', '🏺'),
    q('“Who’s that girl?” asked the pharaoh. “Stop ____!”', 'her', 'him', 'here', '🛑'),
    q('Jannah ran through the ancient city. The streets were hot and ____.', 'dark', 'deep', 'dry', '🏃‍♀️'),
    q('Suddenly, there was a hand on her ____.', 'shoulder', 'shoes', 'shirt', '✋'),
    q('“Wake up, Jannah,” said her ____.', 'mom', 'moon', 'mouse', '👩')
  ];

  var g3TimeCapsules = [
    q('Making a time capsule is like giving a ____ from the past.', 'present', 'picture', 'pencil', '🎁'),
    q('They put time capsules in the ground so people can ____ and find them.', 'dig', 'draw', 'drink', '⛏️'),
    q('The time capsule from 1795 had ____ and newspapers in it.', 'coins', 'cakes', 'cats', '🪙'),
    q('The gold disc on Voyager says ____ in 55 different languages.', 'hello', 'happy', 'house', '👋'),
    q('Yesterday, Jannah ____ the special book.', 'opened', 'opens', 'opening', '📘'),
    q('Then Jannah ____ the huge chariot in the street.', 'saw', 'see', 'sees', '🛞'),
    q('Voyager 1 and Voyager 2 ____ into space in 1977.', 'went', 'go', 'goes', '🚀'),
    q('People ____ find the 1795 time capsule until 2014.', 'didn’t', 'don’t', 'doesn’t', '🕰️'),
    q('Jannah ____ in a very old city in Egypt.', 'was', 'were', 'are', '🏜️'),
    q('Phonics -nt: You use your finger to ____ at a picture.', 'point', 'paint', 'park', '👉'),
    q('Phonics -nt: A green ____ grows in the garden.', 'plant', 'plate', 'plane', '🌱'),
    q('Phonics -nt: Put the glasses in ____ of your eyes.', 'front', 'fruit', 'frog', '👓'),
    q('Phonics -nt: Clever people ____ new machines.', 'invent', 'invite', 'inside', '💡'),
    q('Phonics -nt: Every ____ in our class loves reading books.', 'student', 'station', 'sister', '🎒')
  ];

  /* =====================================================================
     GRADE 4 — UNIT 5: MAKE SOME NOISE (Global Readings 3, pp. 72-87)
     ===================================================================== */
  var g4Vocab = [
    q('A ____ wears metal armor and fights in a castle.', 'knight', 'kitten', 'kitchen', '🛡️'),
    q('The two knights fight with long ____.', 'swords', 'spoons', 'shoes', '⚔️'),
    q('Movie sounds must be ____ so they sound like real life.', 'realistic', 'reading', 'running', '🎬'),
    q('A Foley ____ is a person who makes special sounds for movies.', 'artist', 'animal', 'apple', '🎧'),
    q('Foley artists use a microphone to ____ new sounds.', 'record', 'ride', 'read', '🎙️'),
    q('When people film a movie, they often only record the actors’ ____.', 'voices', 'villages', 'vegetables', '🗣️'),
    q('Foley artists work inside a special sound ____.', 'studio', 'stadium', 'station', '🎚️'),
    q('Beethoven was a famous ____ who wrote music.', 'composer', 'computer', 'customer', '🎼'),
    q('Beethoven lifts his arms high like an ____ that flies.', 'eagle', 'engine', 'elephant', '🦅'),
    q('First he stands tall, then he ____ down low.', 'bends', 'bakes', 'builds', '🙇'),
    q('Beethoven bends down on his ____ while conducting.', 'knees', 'keys', 'kites', '🦵'),
    q('Beethoven is ____, so he cannot hear the crowd.', 'deaf', 'deep', 'dark', '👂'),
    q('The ____ plays violins, drums, and flutes on stage.', 'orchestra', 'orange', 'octopus', '🎻'),
    q('The ____ claps, cheers, and throws flowers at the end.', 'audience', 'afternoon', 'airplane', '👏'),
    q('Moving a thin piece of metal makes the sound of ____ in a storm.', 'thunder', 'thirsty', 'Thursday', '⛈️')
  ];

  var g4Foley = [
    q('Their heavy boots ____ on the castle floor.', 'thud', 'think', 'throw', '🥾'),
    q('In the movie, the swords are made of ____.', 'plastic', 'paper', 'potato', '⚔️'),
    q('The name “Foley artist” comes from ____ Foley.', 'Jack', 'John', 'Jim', '🎬'),
    q('When the actor walks on a wooden floor, the artist makes the sound of ____.', 'footsteps', 'football', 'feathers', '👣'),
    q('An old chair can make a loud ____.', 'squeak', 'smile', 'splash', '🪑'),
    q('Two pieces of ____ banged together sound like a horse walking.', 'coconut', 'carrot', 'cookie', '🥥'),
    q('Shaking metal ____ can make the sound of a knight marching.', 'keys', 'kites', 'kings', '🔑'),
    q('A head of ____ can make a soft crunch sound.', 'lettuce', 'lemon', 'ladder', '🥬'),
    q('A big ____ closing quickly can sound like a punch!', 'book', 'boat', 'bird', '📕'),
    q('Foley artists ____ to make everything sound realistic.', 'have', 'has', 'having', '🎧'),
    q('____ the actor breaks a window, the artist records glass breaking.', 'When', 'Where', 'Who', '🪟')
  ];

  var g4Beethoven = [
    q('Singers ____—women in dresses, men in suits.', 'hum', 'hop', 'hide', '🎵'),
    q('Beethoven’s new music took him ____ years to write.', 'ten', 'two', 'twenty', '🎹'),
    q('He stands proudly onstage, in his red ____ and coat.', 'scarf', 'shirt', 'shoes', '🧣'),
    q('Trumpets play loudly. ____ boom, voices cry.', 'Drums', 'Doors', 'Ducks', '🥁'),
    q('The crowd gets to their feet. They clap and throw ____.', 'flowers', 'feathers', 'fishes', '🌹'),
    q('A kind ____ turns Beethoven around to look at the cheers.', 'singer', 'soldier', 'sailor', '🎤'),
    q('The crowd shouts Beethoven’s name, ____ he cannot hear them.', 'but', 'because', 'or', '🔇'),
    q('Beethoven bends down like a small ____ sailing on stormy seas.', 'boat', 'bike', 'bus', '⛵'),
    q('Spelling ou: Their swords crash together with a ____ smash.', 'loud', 'load', 'land', '💥'),
    q('Spelling ou: What different types of ____ are in our world?', 'sounds', 'sands', 'sends', '🔊'),
    q('Spelling ou: Please do not ____ the hot stove.', 'touch', 'teach', 'tooth', '✋'),
    q('Spelling ou: Can you ____ from one to ten in English?', 'count', 'catch', 'clean', '🔢'),
    q('Spelling ou: The people like his music, so Beethoven feels ____.', 'proud', 'pond', 'plant', '😊'),
    q('Spelling ou: The audience stands up and ____ Beethoven’s name!', 'shouts', 'shirts', 'shorts', '📣')
  ];

  var u5Sets = [
    {
      id: 'g3-u5-vocab',
      title: "G3 Unit 5 • Let's Go Back: Words",
      grade: 3, unit: 5, icon: '🏺', tag: 'Unit 5 • Words',
      desc: 'Ancient Egypt & Time Capsule words: pharaoh, chariot, glasses, ancient, spacecraft, Earth.',
      questions: g3Vocab
    },
    {
      id: 'g3-u5-timebook',
      title: 'G3 Unit 5 • Reading 1: The Time Book',
      grade: 3, unit: 5, icon: '📘', tag: 'Unit 5 • Reading 1',
      desc: 'Jannah travels back to Ancient Egypt with her special book and helps an old woman see.',
      questions: g3TimeBook
    },
    {
      id: 'g3-u5-capsules',
      title: 'G3 Unit 5 • Time Capsules & Phonics (-nt)',
      grade: 3, unit: 5, icon: '🛸', tag: 'Unit 5 • Reading 2 & -nt',
      desc: 'Time capsules (1795 Boston & Voyager space disc), Past Simple verbs, and -nt words.',
      questions: g3TimeCapsules
    },
    {
      id: 'g3-u5-mega',
      title: "G3 Unit 5 • Let's Go Back (All 40 Qs)",
      grade: 3, unit: 5, icon: '👑', tag: 'Unit 5 • Complete',
      desc: 'All 40 Grade 3 Unit 5 questions from Global Readings 2 (pp. 72–87).',
      questions: g3Vocab.concat(g3TimeBook, g3TimeCapsules)
    },
    {
      id: 'g4-u5-vocab',
      title: 'G4 Unit 5 • Make Some Noise: Words',
      grade: 4, unit: 5, icon: '🎧', tag: 'Unit 5 • Words',
      desc: 'Sound & music words: studio, artist, record, realistic, knight, swords, composer, orchestra, audience.',
      questions: g4Vocab
    },
    {
      id: 'g4-u5-foley',
      title: 'G4 Unit 5 • Reading 1: The Art of Sound (Foley)',
      grade: 4, unit: 5, icon: '🎬', tag: 'Unit 5 • Reading 1',
      desc: 'How Foley artists make movie sounds using coconut shells, keys, lettuce, and books!',
      questions: g4Foley
    },
    {
      id: 'g4-u5-beethoven',
      title: "G4 Unit 5 • Beethoven's 9th & Spelling (ou)",
      grade: 4, unit: 5, icon: '🎼', tag: 'Unit 5 • Reading 2 & ou',
      desc: 'Beethoven conducting his Ninth Symphony while deaf, similes, and ou words (loud, sound, proud, shout).',
      questions: g4Beethoven
    },
    {
      id: 'g4-u5-mega',
      title: 'G4 Unit 5 • Make Some Noise (All 40 Qs)',
      grade: 4, unit: 5, icon: '🥁', tag: 'Unit 5 • Complete',
      desc: 'All 40 Grade 4 Unit 5 questions from Global Readings 3 (pp. 72–87).',
      questions: g4Vocab.concat(g4Foley, g4Beethoven)
    },
    {
      id: 's2-g3-rescue',
      title: 'G3 Season 2 • Ancient Egypt Word Rescue',
      grade: 3, unit: 5, icon: '🏺', tag: 'Season 2 • Word Rescue',
      desc: 'Unit 5 key words & Question Words for Grade 3 (valuable, thankful, museum, feast, Turkish, past tense).',
      questions: [
        q('Yesterday I ____ to the sunny museum.', 'went', 'go', 'going', '🏛️'),
        q('The golden pharaoh crown was very ____.', 'valuable', 'sleepy', 'quiet', '👑'),
        q('We shared a big ____ with our family and friends.', 'feast', 'pencil', 'rain', '🍲'),
        q('I am ____ for my best friends and family.', 'thankful', 'angry', 'cold', '💛'),
        q('I am from Türkiye. I am ____.', 'Turkish', 'museum', 'feast', '🎈'),
        q('A ____ is a place where we see old art and treasures.', 'museum', 'forest', 'kitchen', '🖼️'),
        q('"WHO went to the museum?" — WHO asks about a ____.', 'person', 'place', 'time', '🧑'),
        q('"WHERE is the valuable crown?" — WHERE asks about a ____.', 'place', 'person', 'number', '🗺️'),
        q('"WHEN did we have the feast?" — WHEN asks about a ____.', 'time', 'thing', 'place', '⏰'),
        q('"WHAT HAPPENED yesterday?" asks about a ____.', 'past action', 'place', 'color', '⚡'),
        q('Yesterday I ____ a valuable painting in the museum.', 'saw', 'see', 'seeing', '👀'),
        q('A golden crown worth a lot of money is very ____.', 'valuable', 'tiny', 'ordinary', '✨')
      ]
    },
    {
      id: 's2-g4-rescue',
      title: 'G4 Season 2 • Wonderland Word Rescue',
      grade: 4, unit: 5, icon: '🌲', tag: 'Season 2 • Word Rescue',
      desc: 'Unit 5 key words & Question Words for Grade 4 (protect, evergreen, grew, chased, hoop, past tense).',
      questions: [
        q('We must ____ our forest, rivers, and animals.', 'protect', 'chased', 'hoop', '🌍'),
        q('An ____ tree stays green even in winter.', 'evergreen', 'sleepy', 'broken', '🌲'),
        q('Past tense of GROW: Yesterday the tiny seed ____ tall!', 'grew', 'grow', 'growing', '🌻'),
        q('Past tense of CHASE: The playful puppy ____ a blue butterfly.', 'chased', 'chase', 'chasing', '🐶'),
        q('She threw the orange ball right through the basketball ____!', 'hoop', 'seed', 'book', '🏀'),
        q('"WHO chased the butterfly?" — WHO asks about a ____.', 'person or animal', 'place', 'time', '🐾'),
        q('"WHERE did the evergreen tree grow?" — WHERE asks about a ____.', 'place', 'person', 'time', '🗺️'),
        q('"WHAT HAPPENED to the seed?" asks about a ____.', 'past action', 'place', 'number', '⚡'),
        q('"WHEN did we visit the park?" — WHEN asks about a ____.', 'time', 'thing', 'place', '⏰'),
        q('Yesterday I ____ to the sunny park and saw a tall tree.', 'went', 'go', 'going', '🌳'),
        q('To keep nature, forests, and animals safe is to ____ them.', 'protect', 'forget', 'drop', '🛡️'),
        q('A pine tree stays green all year because it is ____.', 'evergreen', 'sleepy', 'broken', '🍃')
      ]
    },
    {
      id: 's2-g3-makeup1',
      title: 'G3 Make-Up 1 • Picture & Word Rescue',
      grade: 3, unit: 5, icon: '🪞', tag: 'Season 2 • Make-Up 1',
      desc: 'Grade 3 picture & spelling practice (mirror, problem, harvest, classmate, memory, market, coins, time capsule).',
      questions: [
        q('You look in a ____ to see your own face.', 'mirror', 'museum', 'mountain', '🪞'),
        q('Missing letters (pr _ bl _ m): Inventors solve a ____.', 'problem', 'present', 'picture', '💡'),
        q('Missing letters (h _ rv _ st): Farmers pick apples at the autumn ____.', 'harvest', 'holiday', 'history', '🌾'),
        q('Missing letters (cl _ ssm _ te): A friend in your classroom is your ____.', 'classmate', 'classroom', 'calendar', '🧑‍🤝‍🧑'),
        q('Missing letters (m _ m _ ry): A happy photo saves a special ____.', 'memory', 'machine', 'morning', '📸'),
        q('Mum buys fresh apples at the ____.', 'market', 'mirror', 'music', '🍎'),
        q('Lucy paid for the apples with shiny ____.', 'coins', 'clouds', 'chairs', '🪙'),
        q('People bury a ____ in the ground for the future.', 'time capsule', 'toy car', 'tea cup', '📦'),
        q('Inventors work together to solve a hard ____.', 'problem', 'present', 'pencil', '🔤'),
        q('In autumn, farmers pick apples at the ____.', 'harvest', 'holiday', 'museum', '🔤'),
        q('A friend who sits in your class is your ____.', 'classmate', 'teacher', 'pilot', '🔤'),
        q('A happy family photo keeps a special ____.', 'memory', 'morning', 'mirror', '🔤')
      ]
    },
    {
      id: 's2-g4-makeup1',
      title: 'G4 Make-Up 1 • Picture & Word Rescue',
      grade: 4, unit: 5, icon: '⚡', tag: 'Season 2 • Make-Up 1',
      desc: 'Grade 4 picture & spelling practice (shelves, swallow, electric, survive, clean, sleepy, noise, rhythm, Germany, German).',
      questions: [
        q('In the library, the books sit neatly on the ____.', 'shelves', 'swallows', 'seasons', '📚'),
        q('A ____ is a fast bird that flies south before winter.', 'swallow', 'squirrel', 'snowman', '🕊️'),
        q('An ____ car uses a battery and makes no smoke.', 'electric', 'evergreen', 'excited', '🚗'),
        q('Electric cars do not make dirty smoke — they are ____.', 'clean', 'cold', 'cloudy', '🌿'),
        q('Some birds fly to warm places so they can ____ in winter.', 'survive', 'shout', 'score', '❄️'),
        q('Missing letters (sl _ _ py): Yesterday Alice felt very ____.', 'sleepy', 'slippery', 'sunny', '😴'),
        q('Missing letters (n _ _ se): A big drum makes a loud ____!', 'noise', 'nurse', 'nose', '🥁'),
        q('Missing letters (rh _ thm): Clap your hands to the music ____!', 'rhythm', 'river', 'rabbit', '🎵'),
        q('Missing letters (G _ rm _ ny): Berlin is in ____.', 'Germany', 'Garden', 'Grandma', '🇩🇪'),
        q('I’m from Germany. I’m ____.', 'German', 'Germany', 'Japanese', '🌍'),
        q('Clap your hands to the music ____!', 'rhythm', 'river', 'rocket', '🔤'),
        q('Alice felt ____ in the quiet garden, then heard a loud ____!', 'sleepy and noise', 'happy and nose', 'hungry and voice', '🔤')
      ]
    },
    {
      id: 's2-g3-makeup2',
      title: 'G3 Make-Up 2 • Past Tense & 4-Chunk Sentence Order',
      grade: 3, unit: 5, icon: '🧩', tag: 'Season 2 • Make-Up 2',
      desc: 'Grade 3 past tense & 4-chunk sentence order (went, stole, was missing, faster than, Thank you for).',
      questions: [
        q('Last week we ____ to the market.', 'went', 'go', 'goes', '🛒'),
        q('Yesterday the thief ____ the money!', 'stole', 'steal', 'steals', '🕵️'),
        q('My new machine is ____ than your machine.', 'faster', 'fast', 'fastest', '⚙️'),
        q('Yesterday the valuable painting ____ missing.', 'was', 'is', 'are', '🖼️'),
        q('Thank you ____ the lovely present!', 'for', 'at', 'in', '🎁'),
        q('Put in order: money / stole / The thief / the', 'The thief stole the money.', 'The money stole the thief.', 'Stole the thief the money.', '🧩'),
        q('Put in order: at the market / apples / Mum / buys', 'Mum buys apples at the market.', 'Apples buys Mum at the market.', 'At the market buys Mum apples.', '🍎'),
        q('Put in order: for / We are / the food / thankful', 'We are thankful for the food.', 'We are the food thankful for.', 'Thankful we are the food for.', '💛'),
        q('Put in order: went / Last summer / to the sea / we', 'Last summer we went to the sea.', 'We last summer to the sea went.', 'Went we to the sea last summer.', '🏖️'),
        q('Last Saturday Lucy ____ for apples with coins.', 'paid', 'pay', 'paying', '🪙'),
        q('"Where are you from?" → "I am ____ Türkiye. I am Turkish."', 'from', 'for', 'at', '🇹🇷'),
        q('Every full sentence starts with a ____ and ends with a full stop.', 'capital letter', 'small letter', 'comma', '✏️')
      ]
    },
    {
      id: 's2-g4-makeup2',
      title: 'G4 Make-Up 2 • Past Tense, "so" vs "but" & Sentence Order',
      grade: 4, unit: 5, icon: '🔗', tag: 'Season 2 • Make-Up 2',
      desc: 'Grade 4 past tense, "so" vs "but" & sentence order (was sleepy, cold so water changed, louder/bigger than, fell down).',
      questions: [
        q('Yesterday Alice ____ very sleepy under the tree.', 'was', 'is', 'are', '😴'),
        q('It was very cold, ____ the water changed to ice.', 'so', 'but', 'or', '🧊'),
        q('Look up! The swallow is ____ in the sky right now.', 'flying', 'fly', 'flew', '🕊️'),
        q('A big drum is ____ than a small bell.', 'louder', 'loud', 'loudest', '🥁'),
        q('A polar bear is ____ than an Arctic fox.', 'bigger', 'big', 'biggest', '🐻‍❄️'),
        q('Put in order: kind / is / Our coach', 'Our coach is kind.', 'Kind is our coach.', 'Our is kind coach.', '🏀'),
        q('Put in order: Germany / from / I’m', 'I’m from Germany.', 'Germany from I’m.', 'From I’m Germany.', '🇩🇪'),
        q('Put in order: quiet / The library / is', 'The library is quiet.', 'Quiet the library is.', 'The is quiet library.', '📚'),
        q('Put in order: fell / down the hole / Alice', 'Alice fell down the hole.', 'Fell Alice down the hole.', 'Down the hole Alice fell.', '🕳️'),
        q('Kenji is from Japan. He is ____.', 'Japanese', 'Japan', 'German', '🇯🇵'),
        q('Bears sleep in winter ____ they can survive the cold.', 'so', 'but', 'than', '❄️'),
        q('Yesterday the puppy ____ the rabbit across the grass.', 'chased', 'chase', 'chasing', '🐇')
      ]
    },
    {
      id: 's2-g3-makeup3',
      title: 'G3 Make-Up 3 • 3-Point Answers & Missing Painting Story',
      grade: 3, unit: 5, icon: '✍️', tag: 'Season 2 • Make-Up 3',
      desc: 'Grade 3 full-sentence Q&A & 3-sentence picture story.',
      questions: [
        q('3-Point Answer: "What did you see yesterday?"', 'Yesterday I saw a valuable painting.', 'Painting.', 'Yes, I did.', '🖼️'),
        q('3-Point Answer: "What is your favourite subject?"', 'My favourite subject is Music.', 'Music.', 'At school.', '🎵'),
        q('3-Point Answer: "What does your machine do?"', 'My machine cleans my room.', 'Clean.', 'In my bag.', '🤖'),
        q('When a question asks "What DID you SEE?", change SEE to ____!', 'saw', 'sees', 'seeing', '⏳'),
        q('Picture Story Line 1 — "What is it?"', 'It is a valuable painting.', 'In the museum.', 'Eight years old.', '1️⃣'),
        q('Picture Story Line 2 — "Where was it?"', 'It was in the museum.', 'It is a apple.', 'My favourite subject.', '2️⃣'),
        q('Picture Story Line 3 — "What happened to it?"', 'Yesterday it was missing!', 'Blue and gold.', 'On my desk.', '3️⃣'),
        q('3-Point Answer: "Who is your favourite hero?"', 'My favourite hero is my teacher.', 'Teacher.', 'At school.', '⭐'),
        q('3-Point Answer: "Where did Lucy go on Saturday?"', 'She went to the market and the museum.', 'Market.', 'Coins.', '🏛️'),
        q('3-Point Answer: "When is your birthday?"', 'My birthday is in summer.', 'Summer.', 'Cake.', '🎂'),
        q('3-Point Answer: "Where are you from?"', 'I am from Türkiye. I am Turkish.', 'Türkiye.', 'Yes.', '🇹🇷'),
        q('Before you finish writing, check: Capital letter, spaces, and ____!', 'full stop ( . )', 'question mark', 'no spaces', '✅')
      ]
    },
    {
      id: 's2-g4-makeup3',
      title: 'G4 Make-Up 3 • 3-Point Answers & Basketball Court Story',
      grade: 4, unit: 5, icon: '🏀', tag: 'Season 2 • Make-Up 3',
      desc: 'Grade 4 full-sentence Q&A & 3-sentence picture story.',
      questions: [
        q('3-Point Answer: "What does a coach do?"', 'A coach helps and teaches the team.', 'Basketball.', 'At the court.', '🏀'),
        q('3-Point Answer: "What happened to the ice?"', 'The ice melted and changed to water.', 'Winter.', 'Very cold.', '🧊'),
        q('3-Point Answer: "Where are you from?"', 'I’m from Türkiye. I’m Turkish.', 'Turkish.', 'Nine years old.', '🇹🇷'),
        q('"WHAT HAPPENED" always asks for a ____ — never copy a random line!', 'past action (melted / fell / grew)', 'country name', 'person’s age', '⚡'),
        q('Picture Story Line 1 — "What is it?"', 'It is a sunny basketball court.', 'Running fast.', 'In winter.', '1️⃣'),
        q('Picture Story Line 2 — "Who is playing?"', 'Two teams are playing basketball.', 'A loud drum.', 'Germany.', '2️⃣'),
        q('Picture Story Line 3 — "What can they do?"', 'They can run fast and score in the hoop!', 'Shelves in the library.', 'Very sleepy.', '3️⃣'),
        q('3-Point Answer: "What can an electric car do?"', 'An electric car can drive quietly.', 'Drive.', 'In winter.', '🚗'),
        q('3-Point Answer: "What instrument does Kenji play?"', 'Kenji plays a loud drum in a band.', 'Drum.', 'Japan.', '🥁'),
        q('3-Point Answer: "Why do bears hibernate in winter?"', 'They hibernate so they can survive the winter.', 'Winter.', 'Forest.', '🐻'),
        q('3-Point Answer: "Where do Foley artists work?"', 'Foley artists work in a quiet sound studio.', 'Studio.', 'Loud.', '🎙️'),
        q('Before you finish writing, check: Capital letter, spaces, and ____!', 'full stop ( . )', 'no capital', 'missing end mark', '✅')
      ]
    },
    {
      id: 's2-g3-mystery',
      title: 'G3 Mystery • Pharaoh Tuti & the Runaway Scarab',
      grade: 3, unit: 5, icon: '🪲', tag: 'Season 2 • Anime Mystery Booklet',
      desc: 'Chapters 1–4 comprehension, Question Words, and 3-point detective sentences.',
      questions: [
        q('In Chapter 1, what was broken on Pharaoh Tuti’s golden box?', 'The red wax seal was broken.', 'A basketball.', 'The school bus.', '🔐'),
        q('Where did the Golden Scarab fly first?', 'It flew to the Pyramid Market.', 'Under the bed.', 'To the snow.', '🏺'),
        q('3-Point Answer: "What crumbs were on the box latch?"', 'Purple honey-fig crumbs were on the latch.', 'Figs.', 'Yes.', '🍇'),
        q('Which hand did the shadowy figure use to wind the star-key?', 'They used their left hand!', 'Both feet.', 'No hand.', '🖐️'),
        q('Who hates honey-figs in the royal crew?', 'Captain Rami hates honey-figs.', 'Mimi the cat.', 'The River Nile.', '⛵'),
        q('In Chapter 3, who woke up inside the secret pyramid tomb?', 'The Ancient Tomb Mummy woke up!', 'A robot.', 'A snowman.', '🏛️'),
        q('Why couldn’t Merchant Zaki be at the Palace Dock at sunrise?', 'He was baking bread at the market.', 'He was sleeping on the moon.', 'Market.', '🥖'),
        q('What flower pedestal unlocked the hidden Sun Crystal?', 'The Golden Lotus pedestal unlocked it.', 'A cactus.', 'A tomato.', '🪷'),
        q('What did Pharaoh Tuti use to light the Great Festival Lantern?', 'He used the glowing Sun Crystal.', 'A flashlight.', 'Cold water.', '✨'),
        q('Question Word Check: "____ opened the golden box?" asks for a person!', 'Who', 'Where', 'When', '🕵️'),
        q('Question Word Check: "____ did the scarab fly?" asks for a place!', 'Where', 'Who', 'How old', '🗺️'),
        q('How do we ask Class 3B or Grade 4 for a clue in the hallway?', 'Excuse me! What is your clue?', 'Give paper!', 'Clue!', '💬')
      ]
    },
    {
      id: 's2-g4-mystery',
      title: 'G4 Mystery • Alice in 2027 Mirror Portal',
      grade: 4, unit: 5, icon: '🪞', tag: 'Season 2 • Anime Mystery Booklet',
      desc: 'Chapters 1–4 comprehension, Question Words, and 3-point detective sentences.',
      questions: [
        q('At what time did Wonderland’s Clock Tower freeze?', 'Wonderland’s Clock Tower froze at six o’clock.', 'Six.', 'In the kitchen.', '🕕'),
        q('What royal flower is carved on top of Alice’s Magic Mirror?', 'A Golden Lotus crown is carved on top.', 'A banana.', 'A football.', '🪷'),
        q('3-Point Answer: "What spilled beside the Mirror keypad?"', 'Pink strawberry boba spilled beside the keypad.', 'Boba.', 'Yes, it did.', '🧋'),
        q('Why is Dash Rabbit cleared by Clue #1?', 'Dash hates boba and only drinks carrot juice.', 'Carrot.', 'Because he is tall.', '🥕'),
        q('What did the security camera spot in Chapter 2?', 'It spotted red high-top sneakers and no glasses.', 'Blue boots.', 'Purple glasses.', '👟'),
        q('Why is Judge Ruby cleared by the shoe clue?', 'Judge Ruby wears shiny silver sneakers.', 'Silver.', 'At the museum.', '👑'),
        q('Why couldn’t Chesh the Cheshire Cat unlock the Solar Vault?', 'The vault needed a human thumbprint!', 'He forgot his glasses.', 'Cat paws.', '🐾'),
        q('What Egyptian symbol guards the 2027 Solar Battery Vault?', 'A Golden Winged Scarab guards the vault.', 'A penguin.', 'A guitar.', '🪲'),
        q('Why did the secret coder open the 2027 Mirror Portal?', 'They wanted a Solar Battery to fix Wonderland’s clock!', 'To steal boba.', 'For homework.', '🔋'),
        q('Question Word Check: "____ happened to Wonderland’s clock?" asks for a past action!', 'What', 'Who', 'Where', '⚡'),
        q('Question Word Check: "____ did Alice and Dash race?" asks for a place!', 'Where', 'Who', 'When', '🛴'),
        q('How do we ask Class 4B or Grade 3 for a clue in English?', 'Excuse me! What is your mystery clue?', 'Show me!', 'One word.', '💬')
      ]
    },
    {
      id: 's2-g3-winter-market',
      title: 'G3 Speaking (HARD) • Winter Market & Café Adventure',
      grade: 3, unit: 5, icon: '☕', tag: 'Season 2 • Hard Winter Speaking',
      desc: 'Tricky café ordering, How much vs How many, grammar traps, and 2-part comparison sentences.',
      questions: [
        q('Which sentence is 100% polite and grammatically correct?', 'Excuse me, could I have two cups of hot chocolate, please?', 'Excuse me, I want buy two hot chocolate.', 'Give me two hot chocolate please now.', '☕'),
        q('Pick the correct question for a PRICE:', 'How much are these warm wool mittens?', 'How many are these warm wool mittens?', 'How old are these warm wool mittens?', '🧤'),
        q('Pick the correct question for a NUMBER of cookies:', 'How many cinnamon cookies would you like?', 'How much cinnamon cookies would you like?', 'Where cinnamon cookies would you like?', '🍪'),
        q('Complete the sentence: "I want ___ a red scarf because it is freezing."', 'to buy', 'buying', 'buy', '🧣'),
        q('Spot the error! Which sentence is CORRECT?', 'The pumpkin soup smells delicious and tastes warm.', 'The pumpkin soup smell delicious and taste warm.', 'The pumpkin soup smelling delicious.', '🍲'),
        q('Shopkeeper: "Sorry, hot chocolate is sold out!" Best reply:', 'No problem! Could I have warm pumpkin soup instead?', 'No! Hot chocolate!', 'Sold out is yes.', '💬'),
        q('Which Question Word fits? "____ scarf do you like better — the red one or the green one?"', 'Which', 'Who', 'When', '❓'),
        q('Complete the comparison: "In Picture A the sled is blue, ___ in Picture B it is yellow."', 'whereas', 'because', 'when', '🛷'),
        q('You only have 5 coins, and the cake is 8 coins. What do you say?', 'That is too expensive for me. Do you have something cheaper?', 'I have 5 coins, cake is 8, bye.', 'Give me 8 coins please.', '🪙'),
        q('Which sentence uses "because" correctly?', 'We wear thick mittens because our fingers get freezing outside.', 'We wear thick mittens because cold.', 'Because we wear thick mittens.', '❄️'),
        q('Choose the correct past-tense sentence:', 'Yesterday we rode our wooden sled down the snowy hill.', 'Yesterday we ride our wooden sled down the snowy hill.', 'Yesterday we riding our wooden sled.', '⛰️'),
        q('Shopkeeper: "Anything else for your table?" Best polite reply:', 'Yes, please! Could we also have two glasses of warm apple tea?', 'Table is four.', 'Yes, anything else.', '🍵'),
        q('Which Question Word fits? "____ is sitting on the wooden barrel?"', 'What', 'When', 'How much', '🐱'),
        q('Find the correct plural sentence:', 'There are three glowing golden lanterns above the wooden stall.', 'There is three glowing golden lantern above the stall.', 'There are three glowing golden lantern.', '🏮'),
        q('What does "bargain" mean at a winter market?', 'To politely ask for a slightly lower price.', 'To run away with a scarf.', 'To sleep inside the café.', '🛍️'),
        q('Before finishing your 2-sentence Exit challenge, check:', 'Capital letters, finger spaces, "because", and full stops.', 'Only one word and no period.', 'Two words with no spaces.', '✅')
      ]
    },
    {
      id: 's2-g4-winter-mystery',
      title: 'G4 Speaking (HARD) • Dream Winter Weekend & Snow Mystery',
      grade: 4, unit: 5, icon: '❄️', tag: 'Season 2 • Hard Winter Speaking',
      desc: 'Logic deduction, past-tense storytelling, interview reporting, and complex A1+/A2 speaking.',
      questions: [
        q('Report your buddy’s interview answer with CORRECT 3rd-person grammar:', 'My buddy wants to go skiing on Saturday because it is exciting.', 'My buddy want to go skiing on Saturday because exciting.', 'My buddy wanting go skiing Saturday.', '🎿'),
        q('Pick the right Question Word: "____ red wool mitten was found beside the pedestal?"', 'Whose', 'Who', 'Which time', '🧤'),
        q('Pick the right Question Word: "____ did the suspect stay inside the lobby?" (Answer: About 5 minutes)', 'How long', 'How many', 'Whose', '⏱️'),
        q('Combine two ideas smoothly: "It started snowing heavily, ___ we played board games inside."', 'so', 'because', 'who', '🎲'),
        q('Which past-tense mystery sentence is 100% correct?', 'Someone opened the frosted window and left snowy bootprints.', 'Someone open the frosted window and leave snowy bootprints.', 'Someone was open the window and lefting prints.', '👣'),
        q('Logic Check: If Owl Librarian had 3 witnesses at 4:15 PM, what does that prove?', 'Owl Librarian has a solid alibi and could not be in the lobby.', 'Owl Librarian definitely took the snow globe.', 'Owl Librarian forgot their glasses.', '🦉'),
        q('Logic Check: Only a lodge staff member with a brass key could unlock the glass case. Who is cleared?', 'Any guest who does not carry a brass lodge key.', 'Everyone who wears a winter scarf.', 'Anyone who likes hot cocoa.', '🔑'),
        q('Choose the best follow-up question after "I want to visit my grandma":', 'That sounds lovely! What will you do together there?', 'Grandma.', 'When is your dog?', '🗣️'),
        q('Which sentence correctly uses "before" or "after"?', 'After we finish ice skating, we will drink hot cocoa by the fire.', 'After we finished ice skating, we drinking cocoa yesterday.', 'Before hot cocoa, skating.', '⛸️'),
        q('Spot the grammar trap! Which sentence is CORRECT?', 'Neither Chef Fox nor Bear Baker had pine needles on their boots.', 'Neither Chef Fox or Bear Baker have pine needles.', 'Chef Fox no had pine needles.', '🌲'),
        q('How do you explain a mystery deduction politely in a group?', 'Based on Clue 3 and Clue 5, I think Penguin Skier borrowed the globe.', 'Penguin did it, shut up.', 'Because clue.', '🕵️'),
        q('Choose the correct irregular past tense pair:', 'freeze → froze · hide → hid · take → took', 'freeze → freezed · hide → hided · take → taked', 'freeze → frozed · hide → hiddened · take → tooked', '⚡'),
        q('In a 3-Finger Story, what MUST Finger 3 ("What happened") include?', 'Clear past-tense action verbs explaining the main event.', 'Only a list of colors and numbers.', 'Just the character’s name.', '🖐️'),
        q('Improv Twist: The lodge lights suddenly go out! Best English reaction:', 'Don’t panic! Let’s light the golden lanterns and check the hallway!', 'Lights off, finish.', 'I am dark.', '🏮'),
        q('Which sentence is a complete 3-sentence mini-paragraph starter?', 'First, we packed our warm suitcase. Then we rode up the snowy mountain.', 'Suitcase. Mountain.', 'First packed then mountain.', '✍️'),
        q('Why is a 1-word answer like "Skiing." never enough for Grade 4?', 'Full sentences show grammar, time, reason, and real communication.', 'Because skiing is too cold.', 'Because one word is too long.', '🏆')
      ]
    },
    {
      id: 's2-g3-winter-easy',
      title: 'G3 Winter Market (EASY)',
      grade: 3, unit: 5, icon: '🧣', tag: 'Season 2 • Easy Winter Speaking',
      desc: 'Short A1 sentences: ask for food, ask the price, say what you want and why.',
      questions: [
        q('You want hot chocolate. What do you say?', 'Can I have hot chocolate, please?', 'Hot chocolate is brown.', 'I am a cup.', '☕'),
        q('You want to know the price. What do you ask?', 'How much is the hat?', 'Who is the hat?', 'Where is the hat?', '🪙'),
        q('I want ____ a red scarf.', 'to buy', 'buy', 'buying', '🧣'),
        q('How ____ cookies do you want?', 'many', 'much', 'old', '🍪'),
        q('How ____ is the cake?', 'much', 'many', 'long', '🍰'),
        q('I wear gloves because it is ____.', 'cold', 'hot', 'yellow', '🧤'),
        q('The soup ____ good.', 'smells', 'smell', 'smelling', '🍲'),
        q('There are three ____ on the table.', 'apples', 'apple', 'an apple', '🍎'),
        q('Yesterday we ____ in the snow.', 'played', 'play', 'playing', '⛄'),
        q('The seller gives you soup. What do you say?', 'Thank you very much!', 'Good night, soup!', 'No, I am ten.', '🙏'),
        q('____ is the market? It is next to the school.', 'Where', 'Who', 'When', '🏪'),
        q('____ is that man? He is the baker.', 'Who', 'What', 'Where', '🧑‍🍳'),
        q('The cake is too much money. What do you say?', 'It is too expensive for me.', 'It is a very happy cake.', 'I am too expensive.', '💰'),
        q('I like hot chocolate ____ it is sweet.', 'because', 'but', 'who', '🍫'),
        q('She ____ a new hat.', 'has', 'have', 'having', '🎩'),
        q('What do you wear on your hands in winter?', 'I wear gloves on my hands.', 'I wear shoes on my hands.', 'I wear soup on my hands.', '🧤')
      ]
    },
    {
      id: 's2-g4-winter-easy',
      title: 'G4 Winter Mystery (EASY)',
      grade: 4, unit: 5, icon: '🔎', tag: 'Season 2 • Easy Winter Speaking',
      desc: 'Short A1 sentences: past tense, question words, because, and clues.',
      questions: [
        q('____ took the snow globe? The fox took it.', 'Who', 'When', 'Where', '🦊'),
        q('____ did it happen? It happened at night.', 'When', 'Who', 'What', '🌙'),
        q('____ is the key? It is under the chair.', 'Where', 'Who', 'Why', '🔑'),
        q('Yesterday we ____ to the mountain.', 'went', 'go', 'going', '🏔️'),
        q('The fox ____ the window.', 'opened', 'open', 'opening', '🪟'),
        q('I ____ snow on the floor.', 'saw', 'see', 'seeing', '👀'),
        q('It was cold, ____ we stayed inside.', 'so', 'who', 'where', '🏠'),
        q('I think it was the fox ____ I saw his footprints.', 'because', 'but', 'when', '👣'),
        q('What will you do on Saturday?', 'I will play in the snow.', 'I played last year.', 'Saturday is a cat.', '📅'),
        q('The lights go out! What do you say?', 'Let’s find a lamp!', 'I am a lamp.', 'Good morning, lights!', '🏮'),
        q('First, we find a clue. ____, we tell the class.', 'Then', 'Who', 'Because', '🔍'),
        q('My friend ____ to go skiing.', 'wants', 'want', 'wanting', '⛷️'),
        q('____ hat is this? It is the bear’s hat.', 'Whose', 'When', 'Why', '🐻'),
        q('Ask your friend a good question.', 'What did you see?', 'You see what is?', 'Did see you?', '💬'),
        q('____ was he wet? Because he fell in the snow.', 'Why', 'Who', 'Where', '❄️'),
        q('We ____ hot chocolate last night.', 'drank', 'drink', 'drinking', '☕')
      ]
    }
  ];

  u5Sets.forEach(function (s) {
    var words = /vocab/.test(s.id);
    s.e = s.e || s.icon || '📘';
    s.sub = s.sub || s.tag || s.desc || '';
    s.skill = s.skill || '';
    s.showInAll = true;
    s.items = (s.questions || []).map(function (it) { var c = Object.assign({}, it); if (words) c.skill = 'Words'; return c; });
    var idx = GM.sets.findIndex(function (x) { return x.id === s.id; });
    if (idx >= 0) GM.sets[idx] = s;
    else GM.sets.push(s);
  });
})();
