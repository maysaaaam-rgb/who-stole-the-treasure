/* ONE SHELF — the single list behind the Games & Library page (js/one-shelf.js).
   Audited page by page on 25 Dec 2026. Every item has ONE decision:
     GAMES / LESSONS / PRINT = on the shelf   ·   OLDER = kept, one tap away   ·   REMOVED = off every menu and out of Search.
   HOW TO ADD SOMETHING NEW: add one line to GAMES, LESSONS or PRINT here.
   If you only register it in games-data.js / timetable.js it still shows, under "New", so nothing new can get lost.
   Do not hide things with word searches (a rule like /wonderland|unit [1-4]/ hid all Grade 4 Season 2 lessons for weeks). */
(function (root) {
  'use strict';
  /* q: how the game takes its questions from the unit you choose.
     'kit' = whole unit pack · 'sling' / 'gm' = nearest Game Maker set · 'cam' = camera deck · 'grade' = grade only · '' = has its own words */
  var SECTIONS = [
    ['unit', 'Unit games', 'Each one is built around one unit of the book'],
    ['team', '3D team games', 'Big 3D games for 2 to 4 teams'],
    ['action', 'Action', 'Aim, catch, swipe and move'],
    ['guess', 'Guess and suspense', 'Hidden pictures and lucky picks'],
    ['words', 'Words and sentences', 'Spelling, grammar, word order'],
    ['speak', 'Speaking', 'Everyone talks']
  ];
  var GAMES = [
    // [section, title, minutes, route, question source, options]
    ['unit', "Unit 1 Studio: Clara's Workshop", '15–40', 'games/unit1-studio/index.html?grade=3', '', { g: 3, u: 1 }],
    ['unit', 'Unit 1 Studio: Brain Hub', '15–40', 'games/unit1-studio/index.html?grade=4', '', { g: 4, u: 1 }],
    ['unit', 'Unit 2 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g3-u2', '', { g: 3, u: 2 }],
    ['unit', 'Unit 2 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g4-u2', '', { g: 4, u: 2 }],
    ['unit', 'Unit 3 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g3-u3', '', { g: 3, u: 3 }],
    ['unit', 'Unit 3 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g4-u3', '', { g: 4, u: 3 }],
    ['unit', 'Unit 4 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g3-u4', '', { g: 3, u: 4 }],
    ['unit', 'Unit 4 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g4-u4', '', { g: 4, u: 4 }],
    ['unit', 'Unit 5 Game Lab', '10–15', 'games/unit-lab/index.html?unit=g3-u5', '', { g: 3, u: 5 }],
    ['unit', 'Unit 5 Foley Lab', '10–15', 'games/unit-lab/index.html?unit=g4-u5', '', { g: 4, u: 5 }],
    ['unit', 'Gaudí Architect and Statue Sculptor', '15–20', 'games/gaudi-studio/index.html', '', { g: 3, u: 6 }],
    ['unit', "Little Chef's Kitchen Rush", '15–20', 'games/little-chef/index.html', '', { g: 4, u: 6 }],

    ['team', 'Tug of War 3D', '10–15', 'games/tug3d/index.html', 'kit'],
    ['team', 'Penalty Shootout 3D', '8–12', 'games/penalty3d/index.html', 'kit'],
    ['team', 'Monster Cannon 3D', '8–12', 'games/cannon3d/index.html', 'kit'],
    ['team', 'Sprint Race 3D', '8–12', 'games/race3d/index.html', 'kit'],
    ['team', 'Bowling 3D', '10–15', 'games/bowling3d/index.html', 'kit'],
    ['team', 'Board Game 3D', '15–20', 'games/board3d/index.html', 'kit'],
    ['team', 'Bomb or Bonus 3D', '10–15', 'games/bomb3d/index.html', 'kit'],
    ['team', 'Keep It or Give It 3D', '10–15', 'games/bomb3d/index.html?mode=keepgive', 'kit'],
    ['team', 'Cats vs Dogs: Alley Fling 3D', '8–12', 'games/fling3d/index.html', 'kit'],

    ['action', 'Lantern Slingshot', '10–15', 'games/slingshot2d/index.html', 'sling'],
    ['action', 'Lantern Motion Arena', '8–12', 'games/motion-arena/index.html', 'cam', { tag: 'Camera' }],
    ['action', 'Fruit and Word Slice', '6–10', 'games/live/index.html?game=slice', 'kit'],
    ['action', 'Lantern Word Catcher', '6–10', 'games/arcade2d/lantern-catch.html', 'grade'],
    ['action', 'Tower Stack', '6–10', 'game-maker/index.html?game=tower', 'gm'],
    ['action', 'Baseball', '8–12', 'game-maker/index.html?game=baseball', 'gm'],
    ['action', 'Jigsaw Race', '8–12', 'game-maker/index.html?game=jigsaw', 'gm'],

    ['guess', 'Flashlight Finder', '5–10', 'games/reveal/index.html?game=flashlight', ''],
    ['guess', 'Sneaky Doors', '8–12', 'games/reveal/index.html?game=doors', ''],
    ['guess', 'Pixel Quiz', '5–10', 'games/reveal/index.html?game=pixels', ''],
    ['guess', 'Crocodile Snap', '6–10', 'games/prize/index.html?game=croc', 'kit'],
    ['guess', '3-House Cup Shuffle', '8–12', 'games/prize/index.html?game=cups', 'kit'],

    ['words', 'Time Train: past simple', '8–15', 'games/past/index.html', ''],
    ['words', 'Sentence Builder', '8–12', 'games/words/index.html?game=builder', ''],
    ['words', 'Sentence Train Bridge', '6–10', 'games/arcade2d/bridge-builder.html', 'grade'],
    ['words', 'Bubble Word Garden', '6–10', 'games/words/index.html?game=bubbles', ''],
    ['words', 'Preposition Room', '6–10', 'games/scene/index.html?game=prep', ''],
    ['words', 'Picture Bingo', '6–10', 'games/words/index.html?game=bingo', ''],
    ['words', 'Matching Pairs', '6–10', 'games/words/index.html?game=pairs', ''],

    ['speak', 'Simon Says', '5–10', 'simon-says/index.html', 'grade'],
    ['speak', 'Build the Bridge 3D', '10–15', 'build-the-bridge/index.html', 'grade'],
    ['speak', 'Describe and Guess', '10–12', 'speak-review/index.html?game=describe', 'grade'],
    ['speak', 'Spot the Difference', '12–16', 'speak-review/index.html?game=spot', 'grade'],
    ['speak', 'Detective Story Wheel', '8–12', 'games/arcade2d/clue-spinner.html', 'grade'],
    ['speak', 'Telephone Pictionary', '10–15', 'telephone-pictionary/index.html', ''],
    ['speak', 'Lantern Floor · How to Play Slides', '5–8', 'season2/floor-rules.html', 'grade'],
    ['speak', 'Lantern Floor duels', '15–35', 'season2/floor.html', ''],
    ['speak', 'Voice Actor Showdown', '15–20', 'voice-actor-showdown/index.html', ''],
    ['speak', 'Karaoke Stage', '5–15', 'karaoke-stage/index.html', '']
  ];

  /* [grade (0 = both), unit (0 = any week), title, minutes, route, group] */
  var LESSONS = [
    [4, 2, 'Lesson 1: Forests', '40', 'unit2-g4-tomorrow/index.html?lesson=1', ''],
    [4, 2, "Lesson 2: The Swallow's Gift", '40', 'unit2-g4-tomorrow/index.html?lesson=2', ''],
    [4, 2, "Animal Rescue Vet Clinic (4A role-play)", '40', 'wednesday-live-missions/index.html?class=4a', ''],
    [4, 3, 'The $100 Bill: calm partner lesson', '2 × 40', 'calm-lessons/index.html?l=g4-bill', ''],
    [4, 3, 'Barter-to-Money Market (4B role-play)', '40', 'wednesday-live-missions/index.html?class=4b', ''],
    [4, 4, 'Courtside to Curtain Call 3D', '40', 'courtside-to-curtain/index.html', ''],
    [3, 5, 'Magic Book: pages 72–87', '35+', 'magic-book/index.html?grade=3', ''],
    [3, 5, 'The Golden Time Capsule: storybook theatre', '35', 'season2-storybook-theater/index.html', ''],
    [3, 5, 'The Time Book Adventure', '35', 'season2-lesson2-adventure/index.html?grade=g3', ''],
    [3, 5, "The Pharaoh's Kingdom: pop-up book", '35+', 'pharaoh-living-book.html', ''],
    [4, 5, 'Magic Book: pages 72–87', '35+', 'magic-book/index.html?grade=4', ''],
    [4, 5, 'Foley Sound Engineer Studio', '35', 'foley-studio/index.html', ''],
    [4, 5, 'Make Some Noise Adventure', '35', 'season2-lesson2-adventure/index.html?grade=g4', ''],

    [3, 0, 'Superheroes: speaking lesson 1', '30', 'saturday-speaking/index.html?lesson=heroes', 'Saturday speaking'],
    [3, 0, 'Pirates and Treasure: speaking lesson 2', '30', 'saturday-speaking/index.html?lesson=pirates', 'Saturday speaking'],
    [4, 0, 'Be a YouTuber: speaking lesson 1', '30', 'saturday-speaking/index.html?lesson=youtuber', 'Saturday speaking'],
    [4, 0, 'Lost on an Island: speaking lesson 2', '30', 'saturday-speaking/index.html?lesson=island', 'Saturday speaking'],
    [3, 0, 'The Snow Day: calm partner lesson', '2 × 40', 'calm-lessons/index.html?l=g3-snow', 'Any week'],
    [0, 0, 'The Missing Blue Cup: partner mystery', '2 × 40', 'calm-lessons/index.html?l=clay-cup', 'Any week'],
    [0, 0, 'Quiet extra time: 6 short activities', '5–8 each', 'calm-lessons/index.html?l=extra', 'Any week'],
    [3, 0, 'Winter Market and Café speaking show', '60', 'season2-winter-speaking/index.html?grade=g3', 'Any week'],
    [4, 0, 'Dream Winter Weekend speaking show', '60', 'season2-winter-speaking/index.html?grade=g4', 'Any week'],
    [3, 0, 'Pop-Up Winter Street Café (3B role-play)', '40', 'wednesday-live-missions/index.html?class=3b', 'Any week'],

    [0, 0, 'The Missing Light: 4-class mystery', '35', 'season2/mystery.html', 'Season 2'],
    [0, 0, 'The Lantern Show: weekly TV studio', '35', 'season2/show.html', 'Season 2'],
    [3, 0, 'Lantern Rescue', '35', 'season2-lesson1-rescue/index.html?grade=g3', 'Season 2'],
    [4, 0, 'Lantern Rescue', '35', 'season2-lesson1-rescue/index.html?grade=g4', 'Season 2'],
    [3, 0, 'Pharaoh Tuti and the Runaway Scarab', '35', 'portfolio-pack/smartboard.html?class=3A', 'Season 2'],
    [4, 0, 'Alice in 2027: Mirror Portal Mystery', '35', 'portfolio-pack/smartboard.html?class=4A', 'Season 2'],

    [3, 0, 'Words: Lantern Treasure Vault', '35', 'season2-makeup1-words/index.html?grade=g3', 'Review and checks'],
    [4, 0, 'Words: Lantern Treasure Vault', '35', 'season2-makeup1-words/index.html?grade=g4', 'Review and checks'],
    [3, 0, 'Sentences: Express Sentence Train', '35', 'season2-makeup2-sentences/index.html?grade=g3', 'Review and checks'],
    [4, 0, 'Sentences: Express Sentence Train', '35', 'season2-makeup2-sentences/index.html?grade=g4', 'Review and checks'],
    [3, 0, 'Stories: Lantern Mystery Theatre', '35', 'season2-makeup3-stories/index.html?grade=g3', 'Review and checks'],
    [4, 0, 'Stories: Lantern Mystery Theatre', '35', 'season2-makeup3-stories/index.html?grade=g4', 'Review and checks'],
    [3, 0, 'Talk Time review: Units 1–3', '35', 'speak-review/index.html?grade=3&lesson=1', 'Review and checks'],
    [3, 0, 'Talk Time review: Units 4–5', '35', 'speak-review/index.html?grade=3&lesson=2', 'Review and checks'],
    [4, 0, 'Talk Time review: Units 1–3', '35', 'speak-review/index.html?grade=4&lesson=1', 'Review and checks'],
    [4, 0, 'Talk Time review: Units 4–5', '35', 'speak-review/index.html?grade=4&lesson=2', 'Review and checks'],
    [0, 0, 'Speaking quiz: Units 1–5', '1 per pupil', 'speaking-quiz/index.html', 'Review and checks']
  ];

  /* [grade, unit, title, route, group] */
  var PRINT = [
    [3, 1, 'Kids Newspaper: Unit 1', 'lesson-plans/Unit1-Grade3-Kids-Newspaper.html', 'Homework'],
    [4, 1, 'Kids Newspaper: Unit 1', 'lesson-plans/Unit1-Grade4-Kids-Newspaper.html', 'Homework'],
    [3, 2, 'Worksheets, puzzles and answers', 'unit2-print/index.html?grade=3', 'Worksheets'],
    [4, 2, 'Worksheets, puzzles and answers', 'unit2-print/index.html?grade=4', 'Worksheets'],
    [4, 2, 'Desk cards and run sheet', 'lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html', 'Worksheets'],
    [3, 3, 'It Keeps Changing: paper quiz, forms A and B', 'unit3-g3-quiz/index.html', 'Quizzes'],
    [4, 3, 'How Much Is It?: 4-skills paper quiz', 'unit3-money-mission/quiz-4skills.html', 'Quizzes'],
    [3, 4, 'Revision 1: words and writing', 'revision-pack/g3-revision-1.html', 'Worksheets'],
    [3, 4, 'Revision 2: reading and writing', 'revision-pack/g3-revision-2.html', 'Worksheets'],
    [4, 4, 'Revision 1: words and writing', 'revision-pack/g4-revision-1.html', 'Worksheets'],
    [4, 4, 'Revision 1: reading and writing', 'revision-pack/g4a-revision-1.html', 'Worksheets'],
    [3, 0, 'Units 1–4 quiz, forms A and B, with key', 'quiz-g3-units1-4/index.html', 'Quizzes'],
    [4, 0, 'Units 1–4 quiz, forms A and B, with key', 'quiz-g4-units1-4/index.html', 'Quizzes'],
    [3, 0, 'Words worksheet and exit slips', 'season2-makeup1-words/worksheet.html?grade=g3', 'Worksheets'],
    [4, 0, 'Words worksheet and exit slips', 'season2-makeup1-words/worksheet.html?grade=g4', 'Worksheets'],
    [3, 0, 'Sentences worksheet and exit slips', 'season2-makeup2-sentences/worksheet.html?grade=g3', 'Worksheets'],
    [4, 0, 'Sentences worksheet and exit slips', 'season2-makeup2-sentences/worksheet.html?grade=g4', 'Worksheets'],
    [3, 0, 'Stories worksheet and story strip', 'season2-makeup3-stories/worksheet.html?grade=g3', 'Worksheets'],
    [4, 0, 'Stories worksheet and story strip', 'season2-makeup3-stories/worksheet.html?grade=g4', 'Worksheets'],
    [0, 0, 'Saturday speaking: 4 teacher guides', 'saturday-speaking/TEACHER-GUIDES.pdf', 'Saturday speaking'],
    [3, 0, 'Superheroes: children\'s paper', 'saturday-speaking/Grade-3-Lesson-1-Superheroes-PAPER.pdf', 'Saturday speaking'],
    [3, 0, 'Pirates and Treasure: children\'s paper', 'saturday-speaking/Grade-3-Lesson-2-Pirates-PAPER.pdf', 'Saturday speaking'],
    [4, 0, 'Be a YouTuber: children\'s paper', 'saturday-speaking/Grade-4-Lesson-1-YouTuber-PAPER.pdf', 'Saturday speaking'],
    [4, 0, 'Lost on an Island: children\'s paper', 'saturday-speaking/Grade-4-Lesson-2-Island-PAPER.pdf', 'Saturday speaking'],
    [0, 0, 'Role-play kits: café, market, vet', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html', 'Worksheets'],
    [3, 0, 'Pharaoh Tuti booklet (A5)', 'portfolio-pack/index.html?book=g3&ed=3A', 'Booklets'],
    [4, 0, 'Alice in 2027 booklet (A5)', 'portfolio-pack/index.html?book=g4&ed=4A', 'Booklets'],
    [3, 0, 'The Missing Light, chapter 1', 'lesson-plans/Mystery-Missing-Light-Ch1-Grade3.html', 'Booklets'],
    [4, 0, 'The Missing Light, chapter 1', 'lesson-plans/Mystery-Missing-Light-Ch1-Grade4.html', 'Booklets'],
    [0, 0, 'Lantern Floor study sheet', 'season2/floor-study-sheet.html', 'Homework'],
    [0, 0, 'Season 1 certificates', 'season2/certificates.html', 'Class papers'],
    [0, 0, 'All About Me', 'all-about-me/index.html', 'Class papers'],
    [4, 0, 'Class promise sheet', 'class-reset/promise-paper.html', 'Class papers'],
    [0, 0, 'Cat pronoun posters', 'cat-meme-posters/index.html', 'Class papers']
  ];

  /* Kept, one tap away: they follow the book. Most were moved to the bright look on 25 Dec 2026; a few are still dark (subjects and instructions challenges, Angry Mountain, Phonics -nd, It Keeps Changing review). */
  var OLDER = [
    'unit2-g3-lessons/index.html?lesson=1', 'unit2-g3-lessons/index.html?lesson=2', 'unit2-g3-lessons/index.html?lesson=3', 'unit2-g3-cooking/index.html',
    'unit2-forest-lessons/index.html?lesson=1', 'unit2-forest-lessons/index.html?lesson=2', 'unit12-revision-g4/index.html',
    'unit3-g3-lessons/index.html?lesson=1', 'unit3-g3-lessons/index.html?lesson=2', 'unit3-g3-lessons/index.html?lesson=3', 'unit3-g3-lessons/index.html?lesson=4',
    'unit3-g4-lessons/index.html?lesson=1', 'unit3-g4-lessons/index.html?lesson=2', 'unit3-g4-lessons/index.html?lesson=3', 'unit3-g4-lessons/index.html?lesson=4', 'unit3-g4-lessons/index.html?lesson=5',
    'unit3-g3-arctic-words/index.html', 'unit3-g3-word-city/index.html', 'unit3-arctic-homework/index.html', 'lingo-g3-u3-review/index.html',
    'week4-g3-daphne/index.html', 'week4-g4-captain-quiet/index.html',
    'unit4-g3-lessons/index.html?lesson=1', 'unit4-g3-lessons/index.html?lesson=2', 'unit4-g3-angry-mountain/index.html', 'unit4-g3-phonics-think/index.html', 'unit4-g4-lessons/index.html',
    'review-g3-museum/index.html', 'review-g3-mountain/index.html', 'review-g4-teamwork/index.html', 'review-g4-show/index.html',
    'review-unit4/index.html?grade=3', 'review-unit4/index.html?grade=4', 'speaking-g4/index.html',
    'review-g3-time-book/index.html', 'review-g3-time-capsule/index.html', 'review-g4-sound-detectives/index.html',
    'talk-show/index.html', 'talk-show/index.html?grade=3&ep=1', 'talk-show/index.html?grade=4&ep=1',
    'school-subjects-challenge/index.html', 'classroom-instructions-challenge/index.html', 'class-reset/index.html', 'city-mouse/index.html',
    'watch-answer/index.html', 'watch-answer/index.html?lesson=bad-guys-holiday', 'watch-answer/index.html?lesson=spider-verse',
    'season2/launch.html', 'season2/floor-homework.html', '#quiz-results', '#quiz-results-g4'
  ];

  /* route: reason. Off every menu and out of Search. The folders stay on disk until the teacher deletes them. */
  var REMOVED = {
    'biome-crafter/index.html': 'Broken (script error) and built on a copyrighted game',
    'unit3-money-mission/index.html': 'Built on a copyrighted game, dark look',
    'cat-vs-dog/index.html': 'Replaced by Alley Fling 3D', 'unit2-throw/index.html': 'Replaced by Alley Fling 3D',
    'unit3-board-game/index.html?grade=3': 'Replaced by Board Game 3D', 'unit3-board-game/index.html?grade=4': 'Replaced by Board Game 3D',
    'bamboozle/index.html?grade=3&unit=1': 'Replaced by Bomb or Bonus 3D', 'bamboozle/index.html?grade=3&unit=2': 'Replaced by Bomb or Bonus 3D', 'bamboozle/index.html?grade=3&unit=3': 'Replaced by Bomb or Bonus 3D',
    'bamboozle/index.html?grade=4&unit=1': 'Replaced by Bomb or Bonus 3D', 'bamboozle/index.html?grade=4&unit=2': 'Replaced by Bomb or Bonus 3D', 'bamboozle/index.html?grade=4&unit=3': 'Replaced by Bomb or Bonus 3D',
    'unit1-revision/index.html': 'Replaced by Sprint Race 3D',
    'unit2-revision/index.html?grade=3': 'Replaced by Sprint Race 3D', 'unit2-revision/index.html?grade=4': 'Replaced by Sprint Race 3D', 'unit2-revision/index.html?grade=3&unit=3': 'Replaced by Sprint Race 3D', 'unit2-revision/index.html?grade=4&unit=3': 'Replaced by Sprint Race 3D',
    'unit2-arcade/index.html?grade=3': 'Replaced by Matching Pairs and Sentence Builder', 'unit2-arcade/index.html?grade=4': 'Replaced by Matching Pairs and Sentence Builder', 'unit2-arcade/index.html?grade=3&unit=3': 'Replaced by Matching Pairs and Sentence Builder', 'unit2-arcade/index.html?grade=4&unit=3': 'Replaced by Matching Pairs and Sentence Builder',
    'unit3-shop/index.html': 'Dark look, replaced by the market role-play',
    'freeze-game/index.html': 'Dark look, not in the book', 'dino-arena/index.html': 'Dark look, not in the book', 'dino-dig/index.html': 'Not in the book', 'dino-expedition/index.html': 'Dark look, not in the book',
    'monster-evolution/index.html': 'Dark look, not in the book', 'creature-cafe/index.html': 'Dark look, not in the book', 'twin-gates/index.html': 'Dark look, not in the book',
    'firefighter/index.html': 'Old prototype, not in the book', 'monster-day/index.html': 'Old prototype, replaced by the avatars', 'wizard-of-oz/index.html': 'Text-heavy prototype, not in the book', 'wind-and-sun/index.html': 'Opens on an empty black video',
    'good-ideas-lab/index.html': 'Replaced by the Unit 1 show and studio', 'inventor-lab/index.html': 'Replaced by the Unit 1 show and studio', 'clara-inventor/index.html': 'Replaced by the Unit 1 show and studio', 'inventor-forge/index.html': 'Replaced by the Unit 1 show and studio',
    'brain/index.html': 'Replaced by the Unit 1 show and studio', 'brain-explorers/index.html': 'Replaced by the Unit 1 show and studio',
    'week-song-g4/index.html': 'Needs lyrics pasted in every time', 'unit12-worksheet-g4/index.html': 'Old store rules, replaced by the Shop'
  };

  /* Second links to things already on the shelf (presets, per-class copies, old menus). Hidden, nothing lost. */
  var SAME = [
    'games/index.html', 'game-maker/index.html', 'game-maker/index.html?class=class-3a&set=g3-u5-mega', 'game-maker/index.html?class=class-4a&set=g4-u5-mega',
    'game-maker/index.html?set=g3-u5-mega&game=cannon', 'game-maker/index.html?set=g4-u5-mega&game=cannon', 'game-maker/index.html?set=u14-g3&game=cannon', 'game-maker/index.html?set=smart-g4&game=cannon',
    'game-maker/index.html?set=speak-g3&game=penalty', 'game-maker/index.html?set=speak-g4&game=baseball', 'games/cannon3d/index.html?set=u14-g3', 'games/cannon3d/index.html?set=u14-g4',
    'games/unit1-studio/index.html', 'games/unit-lab/index.html', 'simon-says/index.html?grade=3', 'simon-says/index.html?grade=4', 'simon-says/index.html?grade=3&cat=cook',
    'build-the-bridge/index.html?grade=3', 'build-the-bridge/index.html?grade=4', 'magic-book/index.html', 'smart-board/index.html',
    'season2-lesson1-rescue/index.html', 'season2-lesson2-adventure/index.html', 'season2-makeup1-words/index.html', 'season2-makeup2-sentences/index.html', 'season2-makeup3-stories/index.html',
    'portfolio-pack/smartboard.html?class=3B', 'portfolio-pack/smartboard.html?class=4B',
    'lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf', 'lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf'
  ];

  /* The question pack each unit uses inside the games. Unit 3 is matched by TOPIC:
     the shows teach "It Keeps Changing" in Grade 3 and "How Much Is It?" in Grade 4, but the question bank stores them the other way round. */
  var PACKS = { 3: { 1: 'unit:3:1', 2: 'unit:3:2', 3: 'unit:4:3', 4: 'unit:3:4', 5: 'unit:3:5', 6: 'unit:3:6' }, 4: { 1: 'unit:4:1', 2: 'unit:4:2', 3: 'unit:3:3', 4: 'unit:4:4', 5: 'unit:4:5', 6: 'unit:4:6' } };
  var SETS = {
    3: { 0: 'u14-g3', 1: 'u1-g3-pro', 2: 'speak-choice-g3-u2', 3: 'speak-choice-g4-u3', 4: 'u4-g3', 5: 'g3-u5-mega', 6: 'g3-u6-mega' },
    4: { 0: 'u14-g4', 1: 'u1-g4-pro', 2: 'u2-g4-pro', 3: 'calm-g4-bill', 4: 'u4-g4', 5: 'g4-u5-mega', 6: 'g4-u6-mega' }
  };

  function norm(r) {
    r = String(r || '').trim().replace(/^\.?\//, '');
    var i = r.indexOf('?'), p = i < 0 ? r : r.slice(0, i), q = i < 0 ? '' : r.slice(i);
    if (/\/$/.test(p)) p += 'index.html';
    return p + q;
  }
  /* picture: assets/shelf/covers/<slug>.webp, 480 x 270 */
  function cover(route) { return 'assets/shelf/covers/' + norm(route).toLowerCase().replace('index.html', '').replace('.html', '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.webp'; }
  var S = {};
  function put(list, k, st) { list.forEach(function (x) { S[norm(k == null ? x : x[k])] = st; }); }
  put(SAME, null, 'same'); put(OLDER, null, 'older'); put(Object.keys(REMOVED), null, 'removed');
  put(GAMES, 3, 'shelf'); put(LESSONS, 4, 'shelf'); put(PRINT, 3, 'shelf');

  /* 'shelf' | 'older' | 'removed' | 'same' | 'new' (registered somewhere but not decided here yet) */
  function status(route) { return S[norm(route)] || 'new'; }

  function launch(g, grade, unit) {
    var url = g[3], src = g[4], add = [];
    function a(k, v) { add.push(k + '=' + encodeURIComponent(v)); }
    if (src === 'kit') { var pk = unit ? PACKS[grade][unit] : 'mix:' + grade + ':::20'; a('set', pk); a('pack', pk); }
    else if (src === 'sling' || src === 'gm') a('set', SETS[grade][unit || 0]);
    else if (src === 'cam') a('unit', 'g' + grade + '-u' + (unit || 5));
    else if (src === 'grade') a('grade', grade);
    if (!add.length) return url;
    return url + (url.indexOf('?') < 0 ? '?' : '&') + add.join('&');
  }

  var api = { SECTIONS: SECTIONS, GAMES: GAMES, LESSONS: LESSONS, PRINT: PRINT, OLDER: OLDER, REMOVED: REMOVED, SAME: SAME, PACKS: PACKS, SETS: SETS, norm: norm, cover: cover, status: status, launch: launch };
  root.ShelfCatalog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
