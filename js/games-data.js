/**
 * English Adventure Academy — Curriculum & Games Registry
 * Cleanly curated & ordered:
 *  - Lessons, Stories & Songs (Units 4 -> 1 in strict teaching order)
 *  - Standalone Smartboard Games (ordered by gameOrder)
 *  - Quizzes, Printables, Homework & Textbooks
 */
const GAMES_REGISTRY = [
  {
    "id": "darts3d",
    "title": "🎯 Monster Darts Club 3D · Clubhouse, Mars & Theatre Arena",
    "description": "Flagship 3D wooden dartboard cabinet with live chalkboard scoreboard, upgradeable 3D team darts, Swipe Flick & Easy 1-Tap aim, Hit-the-Word Target mode, and Pro 3-Dart English Showdowns.",
    "type": "game",
    "gameKind": "game",
    "gameOrder": 0,
    "category": "Flagship 3D Smartboard Games",
    "categoryLabel": "🎯 3D Arcade",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grades 3 & 4",
    "grades": ["Grade 3", "Grade 4"],
    "duration": 20,
    "durationText": "15–20 min",
    "estimatedMinutes": 20,
    "xp": 150,
    "skills": ["Speaking", "Listening", "Vocabulary", "Reading"],
    "topic": "All Units · Monster Darts Club 3D",
    "topics": ["All Units", "Unit 2 Mars", "Unit 4 Show"],
    "route": "games/darts3d/index.html",
    "url": "games/darts3d/index.html",
    "featured": true,
    "categoryGroup": "Standalone Games",
    "status": "active",
    "thumbnailIcon": "🎯",
    "gradient": "linear-gradient(135deg, #c9862a 0%, #1f8a8a 100%)"
  },
  {
    "id": "tue29-darts-lessons",
    "title": "📅 Tue 29 Dec · Monster Darts Club Lessons (3A Mars & 4A/4B Theatre)",
    "description": "Complete 5-stage smartboard show for Tuesday 29 December: Question Words Sprint, 3-Point Full Sentences, Hear & Slap, Monster Darts Club 3D Arena, and Calm Exit Writing.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🎯 Pro Lesson",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grades 3 & 4",
    "grades": ["Grade 3", "Grade 4"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Listening", "Writing", "Reading"],
    "topic": "Tuesday 29 Dec · Unit 2 Mars & Unit 4 Show",
    "topics": ["Unit 2 Mars", "Unit 4 Show"],
    "route": "tuesday-29dec-lessons/index.html",
    "url": "tuesday-29dec-lessons/index.html",
    "worksheet": "lesson-plans/Tuesday-29-Dec-2026-Lesson-Plan.html",
    "worksheetRoute": "lesson-plans/Tuesday-29-Dec-2026-Lesson-Plan.html",
    "worksheetUrl": "lesson-plans/Tuesday-29-Dec-2026-Lesson-Plan.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "🎯",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "calm-clay-cup",
    "title": "🏺 The Missing Blue Cup · Partner mystery (Grades 3 & 4)",
    "description": "A clay mystery for two lessons. Children work in pairs with different papers: ask, listen, draw, find the changes, write.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🏺 Calm lesson",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 40,
    "durationText": "2 × 40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": [
      "Speaking",
      "Listening",
      "Writing",
      "Reading"
    ],
    "topic": "The Missing Blue Cup",
    "topics": [
      "The Missing Blue Cup"
    ],
    "route": "calm-lessons/index.html?l=clay-cup",
    "url": "calm-lessons/index.html?l=clay-cup",
    "worksheet": "calm-lessons/clay-cup/paper.html",
    "worksheetRoute": "calm-lessons/clay-cup/paper.html",
    "worksheetUrl": "calm-lessons/clay-cup/paper.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "🏺",
    "gradient": "linear-gradient(135deg, #b9573a 0%, #ead6b4 100%)"
  },
  {
    "id": "calm-g3-snow",
    "title": "⛄ The Snow Day · Calm lesson (Grade 3)",
    "description": "Two calm lessons with a partner: film, reading for each other, 3D board game, listen and draw, questions, writing.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "⛄ Calm lesson",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Writing"
    ],
    "topic": "The Snow Day",
    "topics": [
      "The Snow Day"
    ],
    "route": "calm-lessons/index.html?l=g3-snow",
    "url": "calm-lessons/index.html?l=g3-snow",
    "worksheet": "calm-lessons/g3-snow/paper.html",
    "worksheetRoute": "calm-lessons/g3-snow/paper.html",
    "worksheetUrl": "calm-lessons/g3-snow/paper.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "⛄",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "calm-g4-bill",
    "title": "💵 The $100 Bill · Calm lesson (Grade 4)",
    "description": "Two calm lessons with a partner: film, reading for each other, one word is wrong, listen and draw, questions, writing.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "💵 Calm lesson",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Writing"
    ],
    "topic": "The $100 Bill",
    "topics": [
      "The $100 Bill"
    ],
    "route": "calm-lessons/index.html?l=g4-bill",
    "url": "calm-lessons/index.html?l=g4-bill",
    "worksheet": "calm-lessons/paper.html",
    "worksheetRoute": "calm-lessons/paper.html",
    "worksheetUrl": "calm-lessons/paper.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "💵",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "calm-extra",
    "title": "✏️ Quiet extra time (Grades 3 & 4)",
    "description": "Six quiet activities, 5 to 8 minutes each, for when a lesson finishes early.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "✏️ Calm lesson",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grades 3 & 4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Writing"
    ],
    "topic": "Quiet extra time",
    "topics": [
      "Quiet extra time"
    ],
    "route": "calm-lessons/index.html?l=extra",
    "url": "calm-lessons/index.html?l=extra",
    "worksheet": "calm-lessons/extra/paper.html",
    "worksheetRoute": "calm-lessons/extra/paper.html",
    "worksheetUrl": "calm-lessons/extra/paper.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "✏️",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "wed23-3b-cafe",
    "aliases": ["wednesday-3b-cafe", "winter-street-cafe-3b"],
    "title": "☕ Wed 23 Dec L1 · Pop-Up Winter Street Café (3B · Real-Context Mission)",
    "description": "40-minute Grade 3B real-context speaking mission: Pop-Up Winter Street Café with polite requests, 3 tactile choices, live role-play prompts, and Exit Studio.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "☕ Wed Live Mission",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": ["Grade 3"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Role-Play", "Listening", "Writing"],
    "topic": "Pop-Up Winter Street Café",
    "topics": ["Café Ordering", "Prices", "Polite Requests", "Exit Studio"],
    "route": "wednesday-live-missions/index.html?class=3b",
    "url": "wednesday-live-missions/index.html?class=3b",
    "worksheet": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetRoute": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetUrl": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "☕",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "wed23-4b-market",
    "aliases": ["wednesday-4b-market", "barter-to-money-4b"],
    "title": "🪙 Wed 23 Dec L1 · Barter-to-Money Market & Detective (4B · Real-Context Mission)",
    "description": "40-minute Grade 4B real-context speaking mission: trade in a Barter-to-Money Market, crack detective price clues across 3 choices, and wrap up in Exit Studio.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🪙 Wed Live Mission",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Role-Play", "Problem Solving", "Writing"],
    "topic": "Grade 4 Unit 3 · Barter-to-Money Market",
    "topics": ["Barter", "Money", "Market Detective", "Exit Studio"],
    "route": "wednesday-live-missions/index.html?class=4b",
    "url": "wednesday-live-missions/index.html?class=4b",
    "worksheet": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetRoute": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetUrl": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "🪙",
    "gradient": "linear-gradient(135deg, #c99a3b 0%, #1f8a8a 100%)"
  },
  {
    "id": "wed23-4a-vet",
    "aliases": ["wednesday-4a-vet", "animal-rescue-vet-4a"],
    "title": "🏥 Wed 23 Dec L1 · Animal Rescue Vet Clinic & Channel 4 News (4A · Unit 2 L2)",
    "description": "40-minute Grade 4A real-context speaking mission upgrading Unit 2 L2 (The Swallow's Gift & 'ai' Phonics): Animal Rescue Vet Clinic role-play, Channel 4 News desk, 3 choices, and Exit Studio.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🏥 Wed Live Mission",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Role-Play", "Phonics", "Writing"],
    "topic": "Grade 4 Unit 2 L2 · Swallow's Gift & Vet Clinic",
    "topics": ["Animal Rescue", "Vet Clinic", "Channel 4 News", "ai Phonics"],
    "route": "wednesday-live-missions/index.html?class=4a",
    "url": "wednesday-live-missions/index.html?class=4a",
    "worksheet": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetRoute": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "worksheetUrl": "lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories",
    "status": "active",
    "thumbnailIcon": "🏥",
    "gradient": "linear-gradient(135deg, #0f5257 0%, #2fc58a 100%)"
  },
  {
    "id": "u2-g4-tomorrow-l1",
    "aliases": ["g4-u2-forests-tomorrow", "unit2-g4-l1"],
    "title": "🌲 Grade 4 Unit 2 Lesson 1 · Forests (40-Min Pro Smartboard Pack)",
    "description": "40-minute Grade 4 smartboard pack: Magic Spotlight winter forest hook, 3-Tier Table Build (Core -> Twist -> Boss), 12-tile Forest Mystery Grid + 3D Cannon/Bowling/Bomb (?set=u2-g4-pro), Live Camera Desk Spotlight, and Guided Exit Sentence Hub Drop.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🌲 Grade 4 Unit 2",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Reading", "Writing", "Teamwork"],
    "topic": "Grade 4 Unit 2 · Forests",
    "topics": ["Deciduous", "Coniferous", "Hibernate", "Adapt", "Survive"],
    "route": "unit2-g4-tomorrow/index.html?lesson=1",
    "url": "unit2-g4-tomorrow/index.html?lesson=1",
    "worksheet": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "worksheetRoute": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "worksheetUrl": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories"
  },
  {
    "id": "u2-g4-tomorrow-l2",
    "aliases": ["g4-u2-swallow-tomorrow", "unit2-g4-l2"],
    "title": "🕊️ Grade 4 Unit 2 Lesson 2 · The Swallow's Gift (40-Min Pro Smartboard Pack)",
    "description": "40-minute Grade 4 smartboard pack: Freeze-Frame Pixar Story Trailer hook, 3-Tier Story & 'ai' Phonics Table Build, 12-tile Swallow's Gift Mystery Grid + 3D Bomb/Cannon (?set=u2-g4-pro), 60-Second Camera Group Dubbing, and Guided Exit Sentence Hub Drop.",
    "type": "lesson",
    "gameKind": "lesson",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🕊️ Grade 4 Unit 2",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 150,
    "skills": ["Speaking", "Story Sequence", "Phonics", "Writing"],
    "topic": "Grade 4 Unit 2 · The Swallow's Gift",
    "topics": ["Swallow", "Go Ne", "Wen Shu", "ai Phonics", "Kindness"],
    "route": "unit2-g4-tomorrow/index.html?lesson=2",
    "url": "unit2-g4-tomorrow/index.html?lesson=2",
    "worksheet": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "worksheetRoute": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "worksheetUrl": "lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html",
    "featured": true,
    "categoryGroup": "Lessons & Stories"
  },
  {
    "id": "unit1-studio",
    "aliases": ["clara-pixar", "brain-hub", "g3-u1-studio", "g4-u1-studio"],
    "title": "✨ Unit 1 Pixar Living Studio · Clara's Workshop & Brain Hub (G3 & G4)",
    "description": "Manifesto-compliant Pixar-3D Unit 1 interactive adventure for Grade 3 (The After-School Inventor) & Grade 4 (Learning and Your Brain / Wonderland): glowing clue hotspots, funny curious-glitch frames, music ducking, palm-brush debounce & instant replay!",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 0,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "✨ Pixar Living Studio",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "All Grades",
    "grades": ["Grade 3", "Grade 4"],
    "duration": 15,
    "durationText": "10–20 min",
    "estimatedMinutes": 15,
    "xp": 120,
    "skills": ["Sequence", "Main Idea", "Speaking", "Teamwork"],
    "topic": "Grade 3 & Grade 4 Unit 1",
    "topics": ["Clara Doodle", "Brain Observatory", "Wonderland"],
    "route": "games/unit1-studio/index.html",
    "url": "games/unit1-studio/index.html",
    "featured": true,
    "categoryGroup": "Real Unit Games",
    "status": "active",
    "thumbnailIcon": "✨",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #9333ea 100%)"
  },
  {
    "id": "gaudi-studio",
    "aliases": ["gaudi", "gaudi-architect", "statue-sculptor", "g3-u6-game"],
    "title": "🏛️ Gaudí Mosaic Architect & Statue Sculptor (Grade 3 · Unit 6)",
    "description": "Hands-on Barcelona building & clay sculpting studio for Grade 3 Unit 6 (Look What I Made): snap Fact vs. Opinion nature blueprints onto Casa Batlló, Park Güell & Casa Milà, or physically sculpt Mateo Martinez's statue in Pablo's workshop!",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 1,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🏛️ Build & Sculpt Game",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": ["Grade 3"],
    "duration": 15,
    "durationText": "10–20 min",
    "estimatedMinutes": 15,
    "xp": 120,
    "skills": ["Fact vs. Opinion", "Reading", "Speaking", "Teamwork"],
    "topic": "Grade 3 Unit 6 · Look What I Made",
    "topics": ["Antoni Gaudí", "Barcelona", "Fact vs Opinion", "The Superstar"],
    "route": "games/gaudi-studio/index.html",
    "url": "games/gaudi-studio/index.html",
    "featured": true,
    "categoryGroup": "Real Unit Games",
    "status": "active",
    "thumbnailIcon": "🏛️",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #ea580c 100%)"
  },
  {
    "id": "little-chef",
    "aliases": ["little-chef-kitchen", "kitchen-rush", "g4-u6-game"],
    "title": "👨‍🍳 Little Chef's Kitchen Rush (Grade 4 · Unit 6)",
    "description": "Blooket Café / Overcooked-style playable cooking game for Grade 4 Unit 6 (That Looks Good): scan live order tickets for Marisa's Lemonade rescue, Amy's Frozen Tree, Carlo's Chocolate Cake, Mikaila's Me & the Bees Lemonade & Fraser's SuperJam!",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 2,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "👨‍🍳 Cooking Rush Game",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 15,
    "durationText": "10–20 min",
    "estimatedMinutes": 15,
    "xp": 120,
    "skills": ["Scanning", "Reading", "Speaking", "Teamwork"],
    "topic": "Grade 4 Unit 6 · That Looks Good",
    "topics": ["Little Chef", "Too Young to Cook", "Scanning"],
    "route": "games/little-chef/index.html",
    "url": "games/little-chef/index.html",
    "featured": true,
    "categoryGroup": "Real Unit Games",
    "status": "active",
    "thumbnailIcon": "👨‍🍳",
    "gradient": "linear-gradient(135deg, #e11d48 0%, #ffb320 100%)"
  },
  {
    "id": "unit-lab",
    "aliases": ["units-1-5-lab", "foley-desk", "real-unit-lab"],
    "title": "🛠️ Units 1–5 Real Game Lab & Live Foley Desk (Grades 3 & 4)",
    "description": "10 tactile hands-on workbench games across Units 1–5 (Invention Builder, Chuseok Hanbok Table, Clean Car Garage, Louvre Clue Board, Time Capsule, Brain Lab, Forest Restorer, Money Stall, Show Rush & Live Foley Sound Mixing Desk!).",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 3,
    "category": "Flagship Real Unit Games",
    "categoryLabel": "🛠️ 10 Unit Builders",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "All Grades",
    "grades": ["Grade 3", "Grade 4"],
    "duration": 15,
    "durationText": "10–20 min",
    "estimatedMinutes": 15,
    "xp": 120,
    "skills": ["Reading", "Vocabulary", "Listening", "Teamwork"],
    "topic": "Units 1–5 Real Functional Games",
    "topics": ["Inventions", "Chuseok", "Clean Cars", "Louvre", "Foley Sound"],
    "route": "games/unit-lab/index.html",
    "url": "games/unit-lab/index.html",
    "featured": true,
    "categoryGroup": "Real Unit Games",
    "status": "active",
    "thumbnailIcon": "🛠️",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #4f9dff 100%)"
  },
  {
    "id": "slingshot2d",
    "aliases": ["monster-slingshot", "slingshot", "lantern-towers", "angry-monsters"],
    "title": "🏹 Monster Slingshot 2D: Lantern Towers • Flagship Physics Arcade",
    "description": "Original Flagship Grade-A 2D physics slingshot game starring Emberwing (Fire Dash), Aquafind (Triple Split), Sparktail (Spark Bomb), and Florasprout (Meteor Slam). Topple 5 multi-story Wood, Glass, Stone & TNT fortresses across 99 curriculum speaking sets or Free Arcade mode!",
    "type": "game",
    "category": "Flagship 2D Arcade Games",
    "categoryLabel": "🏹 Flagship 2D Physics",
    "level": "A1 / A1+",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "All Grades",
    "grades": ["Grade 3", "Grade 4"],
    "duration": 15,
    "durationText": "10–25 min",
    "estimatedMinutes": 15,
    "xp": 120,
    "skills": ["Speaking", "Vocabulary", "Grammar", "Teamwork"],
    "topic": "All 99 Curriculum Sets + Free Arcade",
    "topics": ["Physics Slingshot", "4 Monster Powers", "Team Competition"],
    "languageFocus": "Pre-loaded with all 99 curriculum sets (Units 1–5, Speaking & Winter Shows) or Free Arcade Play.",
    "activityMode": "2D Rigid-Body Physics Slingshot + Speaking Gate + Victory Podium",
    "interactionType": "Elastic Slingshot Drag, Mid-Air Tap Powers & 4-Team Scoreboard",
    "difficulty": "Grade 3 & Grade 4",
    "tags": ["slingshot", "2d", "physics", "flagship", "monsters", "all-grades"],
    "route": "games/slingshot2d/index.html",
    "url": "games/slingshot2d/index.html",
    "featured": true,
    "categoryGroup": "Arcade Games",
    "status": "active",
    "thumbnailIcon": "🏹",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #ff5fa2 55%, #ffb320 100%)"
  },
  {
    "id": "s2-g3-winter-speaking",
    "aliases": ["winter-speaking-g3", "winter-market-cafe"],
    "title": "☕ Winter Market & Café Adventure • 60-Min Speaking Show (Grade 3)",
    "description": "Zero-printing 60-minute Season 2 smartboard speaking show for Grade 3 (3A/3B): Question Words Sprint, Pixar Winter Market Stalls & 3-Point Sentences, Live Café Order Spinner pair role-play, Winter Charades Hot Seat, embedded Cannon Island 3D, Spot 5 Differences, and Exit Sentence Writing XP.",
    "type": "lesson",
    "category": "Season 2 Speaking Shows",
    "categoryLabel": "🗣️ 60-Min Speaking Show",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": ["Grade 3"],
    "duration": 60,
    "durationText": "60 min",
    "estimatedMinutes": 60,
    "xp": 150,
    "skills": ["Speaking", "Role-Play", "Question Words", "Vocabulary"],
    "topic": "Winter Market & Café",
    "topics": ["Winter", "Café Ordering", "Spot the Difference", "Charades"],
    "languageFocus": "Can I have..., please? How much is...? I want... because... In Picture A..., but in Picture B...",
    "activityMode": "Smartboard 60-Min Speaking Show (Zero Printing) + Embedded Cannon Island 3D",
    "interactionType": "Pair Spinner, Movement Charades, 3D Physics Game & Spot the Difference",
    "difficulty": "Grade 3 (A1)",
    "tags": ["winter", "speaking", "cafe", "grade3", "season2"],
    "route": "season2-winter-speaking/index.html?grade=g3",
    "url": "season2-winter-speaking/index.html?grade=g3",
    "featured": true,
    "categoryGroup": "Speaking Shows",
    "status": "active",
    "thumbnailIcon": "☕",
    "gradient": "linear-gradient(135deg, #1f8a8a 0%, #f4b860 100%)"
  },
  {
    "id": "s2-g4-winter-speaking",
    "aliases": ["winter-speaking-g4", "dream-winter-weekend", "snow-globe-mystery"],
    "title": "❄️ My Dream Winter Weekend & Snow Mystery • 60-Min Speaking Show (Grade 4)",
    "description": "Zero-printing 60-minute Season 2 smartboard speaking show for Grade 4 (4A/4B): Question Words Detective Sprint, Dream Weekend Planner, Stand-Up Find a Weekend Buddy interviews, Golden Snow Globe 4-Team Info-Gap Mystery, embedded Strike Club Bowling 3D, Scene-Card Role-Play Showdown, and Exit Sentence Writing XP.",
    "type": "lesson",
    "category": "Season 2 Speaking Shows",
    "categoryLabel": "🗣️ 60-Min Speaking Show",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": ["Grade 4"],
    "duration": 60,
    "durationText": "60 min",
    "estimatedMinutes": 60,
    "xp": 150,
    "skills": ["Speaking", "Interviews", "Mystery Deduction", "Role-Play"],
    "topic": "Dream Winter Weekend & Snow Mystery",
    "topics": ["Winter", "Weekend Plans", "Mystery", "Role-Play"],
    "languageFocus": "On Saturday morning, I want to... [Name] wants to... because... 3-Finger Story (Who · Where · What happened)",
    "activityMode": "Smartboard 60-Min Speaking Show (Zero Printing) + Embedded Strike Club Bowling 3D",
    "interactionType": "Stand-Up Interviews, Info-Gap Detective Board, 3D Bowling & Scene-Card Theatre",
    "difficulty": "Grade 4 (A1+)",
    "tags": ["winter", "speaking", "mystery", "grade4", "season2"],
    "route": "season2-winter-speaking/index.html?grade=g4",
    "url": "season2-winter-speaking/index.html?grade=g4",
    "featured": true,
    "categoryGroup": "Speaking Shows",
    "status": "active",
    "thumbnailIcon": "❄️",
    "gradient": "linear-gradient(135deg, #0f5257 0%, #55b3f3 100%)"
  },
  {
    "id": "pharaoh-living-book",
    "aliases": [
      "pharaoh",
      "living-book",
      "ancient-egypt-book",
      "pharaoh-kingdom"
    ],
    "title": "👑 The Pharaoh's Kingdom • 3D Living Pop-Up Book (Lessons 1–8)",
    "description": "Interactive 3D Pop-Up Living Book covering all 8 Ancient Egypt lessons for Grade 3 & 4 (A1): Nile crossing with rowing boat, pyramid measuring station (10, 15, 20 cm Bigger vs Taller), royal scribe cartouche with authentic hieroglyphs, palace roles & kingdom map (next to / behind + Senet), and the 7-Round Royal Star Challenge.",
    "type": "lesson",
    "category": "Interactive Living Books",
    "categoryLabel": "📖 3D Living Pop-Up Book",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 180,
    "skills": [
      "Reading",
      "Speaking",
      "Measurement & Comparative Adjectives",
      "Vocabulary"
    ],
    "topic": "Ancient Egypt & The Pharaoh's Kingdom",
    "topics": [
      "Ancient Egypt",
      "Pyramids",
      "Scribes & Hieroglyphs",
      "Comparative Adjectives"
    ],
    "languageFocus": "We cross the river to build our kingdom. Bigger vs Taller. I wear a crown. I carry a shield. The palace is next to the pyramid. It's my turn / your turn.",
    "activityMode": "3D Pop-Up Book with Responsive Desktop/Tablet Spreads, Audio Synthesis & Smartboard Teacher Mode",
    "interactionType": "Interactive 3D Fold-Out Stages, Measurement Rulers, Scribe Typewriter & Star Quiz",
    "difficulty": "Grade 3 (A1)",
    "tags": [
      "pharaoh",
      "egypt",
      "living-book",
      "pop-up",
      "grade3",
      "grade4",
      "pyramids"
    ],
    "route": "pharaoh-living-book.html",
    "url": "pharaoh-living-book.html",
    "featured": true,
    "categoryGroup": "Living Books",
    "status": "active",
    "thumbnailIcon": "👑",
    "gradient": "linear-gradient(135deg, #7c3a21 0%, #b45309 60%, #f59e0b 100%)"
  },
  {
    "id": "unit4-g3-case1",
    "aliases": [
      "unit4-g3-lessons",
      "case-file-1",
      "who-stole-the-mona-lisa"
    ],
    "title": "🕵️ Unit 4 · Case File 1: What Happened? & Who Stole the Mona Lisa? (Grade 3)",
    "description": "Smartboard detective investigation for Grade 3 Unit 4 (Global Readings 2 pp. 56–60). Open the case & Think-Pair-Share, Spot the 5 Museum Changes (interactive picture task), Case Words + Sneak to the Mona Lisa, Past-Tense Machine (+ed & 3 irregular cards) + Past-Tense Game, Read the Case File, and Timeline + Case Closed.",
    "type": "lesson",
    "category": "Unit 4 Detective Case Files",
    "categoryLabel": "🕵️ Unit 4: Detective Case File",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "xp": 150,
    "skills": [
      "Reading",
      "Speaking",
      "Past Simple Grammar",
      "Vocabulary"
    ],
    "topic": "Museum Mysteries & Simple Past Tense",
    "topics": [
      "Mysteries",
      "Past Simple",
      "Museums"
    ],
    "languageFocus": "What happened? Somebody stole the painting! Past Simple regular (+ed: walked, lifted, arrested) & irregular (took, hid, found).",
    "activityMode": "Whole-Class Smartboard Investigation & Physical Classroom Games",
    "interactionType": "Interactive Hotspot Diff, Past-Tense Machine, Red-Light/Green-Light Sneak, Story Reader & Timeline",
    "difficulty": "Grade 3 (A1)",
    "tags": [
      "unit4",
      "grade3",
      "mona-lisa",
      "detective",
      "past-tense",
      "Lesson"
    ],
    "teacherInstructions": "Follow the 6-step case strip on the smartboard. Use the printable PDF/Word Lesson Plan in Curriculum for timing, teacher prompts, and physical movement rules.",
    "studentInstructions": "Join the Detective Agency! Collect 20 clues across 6 steps to solve the case of the missing Mona Lisa!",
    "route": "unit4-g3-lessons/index.html?lesson=1",
    "url": "unit4-g3-lessons/index.html?lesson=1",
    "worksheetRoute": "lesson-plans/Grade3-Unit4-Case-File-1-and-2-Lesson-Plan.pdf",
    "worksheetUrl": "lesson-plans/Grade3-Unit4-Case-File-1-and-2-Lesson-Plan.pdf",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 4 Lessons",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕵️",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e293b 50%, #f59e0b 100%)",
    "unit": 4,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 1
  },
  {
    "id": "unit4-g4-team-players",
    "aliases": [
      "unit4-g4-lessons",
      "team-players",
      "dream-team-league"
    ],
    "title": "🏀 Unit 4 · Team Players: Dream Team League Match Day 1 (Grade 4)",
    "description": "Smartboard sports & teamwork lesson for Grade 4 Unit 4 (Global Readings 3 pp. 56–60). Big Question & Think-Pair-Share, 8 Word Cards + Mime It, Court Shootout (paper ball in bin + 3D hoop), Read 'Team Players' + Freeze Frame, Story Detective (Beginning/Middle/End + Coach's Playbook), Four Corners Debate, and Teamwork Meter + Podium.",
    "type": "lesson",
    "category": "Unit 4 Sports & Teamwork",
    "categoryLabel": "🏀 Unit 4: Team Players",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "xp": 150,
    "skills": [
      "Reading",
      "Speaking",
      "Story Structure",
      "Teamwork"
    ],
    "topic": "Sports, Basketball & Teamwork",
    "topics": [
      "Sports",
      "Teamwork",
      "Story Plot"
    ],
    "languageFocus": "We can do it together! He passed the ball to Luke. Beginning / Middle / End story plot.",
    "activityMode": "Whole-Class Smartboard & Physical Court Shootout",
    "interactionType": "Word Cards, Paper-Ball Court Shootout, Story Reader, Plot Sorter, Four Corners Debate",
    "difficulty": "Grade 4 (A1+)",
    "tags": [
      "unit4",
      "grade4",
      "basketball",
      "teamwork",
      "sports",
      "Lesson"
    ],
    "teacherInstructions": "Follow the 8-step Match Day arc on the smartboard. Prepare 1 crumpled paper ball and 1 clean bin for Step 3 Court Shootout.",
    "studentInstructions": "Step onto the court! Work together to light all 5 Teamwork Badges and win the Match Day trophy!",
    "route": "unit4-g4-lessons/index.html",
    "url": "unit4-g4-lessons/index.html",
    "worksheetRoute": "lesson-plans/Grade4-Unit4-Team-Players-Lesson-Plan.pdf",
    "worksheetUrl": "lesson-plans/Grade4-Unit4-Team-Players-Lesson-Plan.pdf",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 4 Lessons",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🏀",
    "gradient": "linear-gradient(135deg, #060911 0%, #7c2d12 50%, #f59e0b 100%)",
    "unit": 4,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 2
  },
  {
    "id": "unit4-g3-case2",
    "aliases": [
      "case-file-2",
      "real-art-thief",
      "vincenzo-peruggia"
    ],
    "title": "🗞️ Unit 4 · Case File 2: The Real Art Thief — Vincenzo Peruggia (Grade 3)",
    "description": "Smartboard non-fiction history & newspaper lesson for Grade 3 Unit 4 (Global Readings 2 pp. 61–65). Compare Story vs Real Life, practice -ed endings (/t/, /d/, /ɪd/), read the true 1911 Louvre heist, sort Fact vs Opinion, and build a 1911 Newspaper Front Page!",
    "type": "lesson",
    "category": "Unit 4 Detective Case Files",
    "categoryLabel": "🗞️ Unit 4: Case File 2",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "xp": 150,
    "skills": [
      "Non-Fiction Reading",
      "Fact vs Opinion",
      "Phonics (-ed)",
      "Writing"
    ],
    "topic": "True History & Newspaper Headlines",
    "topics": [
      "History",
      "Fact vs Opinion",
      "Newspapers"
    ],
    "languageFocus": "Fact vs Opinion; -ed pronunciation (/t/ looked, /d/ lived, /ɪd/ lifted); 5W1H Reporter Questions.",
    "activityMode": "Whole-Class Smartboard & Press Room Workshop",
    "interactionType": "Fact/Opinion Sorter, -ed Ear Train, 5W1H Wheel, Front-Page Headline Builder",
    "difficulty": "Grade 3 (A1)",
    "tags": [
      "unit4",
      "grade3",
      "history",
      "newspaper",
      "fact-opinion",
      "Lesson"
    ],
    "teacherInstructions": "Switch to Case 2 in the top header bar or launch directly. Includes printable Lesson Plan in Curriculum.",
    "studentInstructions": "Uncover the true 1911 Louvre story and print your own newspaper front page!",
    "route": "unit4-g3-lessons/index.html?lesson=2",
    "url": "unit4-g3-lessons/index.html?lesson=2",
    "worksheetRoute": "lesson-plans/Grade3-Unit4-Case-File-1-and-2-Lesson-Plan.pdf",
    "worksheetUrl": "lesson-plans/Grade3-Unit4-Case-File-1-and-2-Lesson-Plan.pdf",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 4 Lessons",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🗞️",
    "gradient": "linear-gradient(135deg, #060911 0%, #0f172a 50%, #38bdf8 100%)",
    "unit": 4,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 3
  },
  {
    "id": "rev-g4-teamwork",
    "title": "🏀 Grade 4 Unit 4 Review 1: Teamwork",
    "subtitle": "Unit 4 Review · Story, Listening & Present Continuous",
    "type": "lesson",
    "track": "English",
    "unit": 4,
    "lessonOrder": 2,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "30 min",
    "PlayableURL": "review-g4-teamwork/index.html",
    "route": "review-g4-teamwork/index.html",
    "description": "Interactive Unit 4 review lesson for Grade 4 focusing on teamwork vocabulary, story comprehension, and Present Continuous.",
    "grammarTarget": "Present Continuous & Adverbs of Frequency",
    "clilTopic": "Teamwork & Sports Review",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Lesson",
      "Review",
      "Featured"
    ],
    "sectionOrder": 4
  },
  {
    "id": "rev-g3-museum",
    "title": "🖼️ Grade 3 Unit 4 Review 1: The Mona Lisa Mystery",
    "subtitle": "Unit 4 Lessons 1 & 2 Review · Story, Listening & Grammar",
    "type": "lesson",
    "track": "English",
    "unit": 4,
    "lessonOrder": 3,
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "cefr": "A1",
    "duration": "30 min",
    "PlayableURL": "review-g3-museum/index.html",
    "route": "review-g3-museum/index.html",
    "description": "Interactive Unit 4 review lesson for Grade 3 covering Lessons 1 and 2 with museum detective story, listening, and grammar.",
    "grammarTarget": "Comparative Adjectives & Past Simple",
    "clilTopic": "Art History & Museum Detective Review",
    "tags": [
      "Grade 3",
      "Unit 4",
      "Lesson",
      "Review",
      "Featured"
    ],
    "sectionOrder": 5
  },
  {
    "id": "rev-g4-show",
    "title": "🎭 Grade 4 Unit 4 Review 2: Late for the Show",
    "subtitle": "Unit 4 Review · Theater Story, Listening & Grammar",
    "type": "lesson",
    "track": "English",
    "unit": 4,
    "lessonOrder": 3,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "30 min",
    "PlayableURL": "review-g4-show/index.html",
    "route": "review-g4-show/index.html",
    "description": "Interactive Unit 4 review lesson for Grade 4 with a backstage theater story, listening tasks, and grammar practice.",
    "grammarTarget": "Present Continuous & Time Expressions",
    "clilTopic": "Performing Arts & Teamwork",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Lesson",
      "Review",
      "Featured"
    ],
    "sectionOrder": 6
  },
  {
    "id": "wind-and-sun",
    "aliases": [
      "wind-sun",
      "the-wind-and-the-sun",
      "jacket-contest",
      "weather-powers"
    ],
    "title": "☀️ The Wind and the Sun: Weather Powers & The Jacket Contest",
    "description": "Interactive 4-stage fable cinema and arcade module. Watch the Aesop fable with auto-pausing video checkpoints, manipulate wind and sun sliders to observe reactive weather physics, test rapid sorting reflexes in the 20-second Jacket Reaction Race, and deliver oral karaoke teleprompter graduation!",
    "category": "Language & Quests",
    "categoryGroup": "Communication & Literature",
    "cefrLevel": "A1–A1+",
    "level": "A1+",
    "ageGroup": "7–11",
    "grade": "Grade 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "xp": 150,
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "type": "story",
    "topics": [
      "Aesop's Fable & Video Checkpoints",
      "Weather Powers & Wind vs Sun Physics",
      "Cause & Action: Jacket Reaction Race",
      "Comparative Language & Speaking Ceiling",
      "Live Karaoke Teleprompter Graduation"
    ],
    "learningObjectives": [
      "Compare elemental strength: 'I can [blow / shine]! I am [stronger / hotter] than you!'",
      "Express cause and action: 'It is cold and windy, so he [zips up] his jacket.'",
      "Express warmth and contrast: 'The sun shines gently, so he [takes off] his jacket.'",
      "Reflect on moral resolution: 'Gentle warmth is stronger than cold force — kindness wins!'"
    ],
    "teacherInstructions": "Launch Stage 1 for full-screen YouTube fable cinema with auto-pausing checkpoints at 00:55, 01:24, and 02:36. Transition to Stage 2 Weather Powers Lab for slider-based wind/sun physics. Move to Stage 3 for the 20-second Jacket Reaction Race drill, and graduate in Stage 4 Fable Teleprompter Studio with word-by-word karaoke highlight.",
    "route": "wind-and-sun/index.html",
    "worksheet": "wind-and-sun/worksheet.html",
    "worksheetRoute": "wind-and-sun/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "☀️",
    "gradient": "linear-gradient(135deg, #060911 0%, #0284c7 50%, #f59e0b 100%)",
    "tags": [
      "fable",
      "aesop",
      "weather",
      "wind",
      "sun",
      "jacket",
      "youtube",
      "cinema",
      "karaoke",
      "teleprompter",
      "science",
      "Story",
      "Unit 4"
    ],
    "vocabulary": {
      "core": [
        "wind",
        "sun",
        "jacket",
        "blow",
        "shine",
        "cold",
        "warm",
        "zip up",
        "take off",
        "stronger"
      ],
      "supporting": [
        "hood",
        "snow",
        "storm",
        "gale",
        "breeze",
        "traveler",
        "kindness",
        "force",
        "contest",
        "heat"
      ]
    },
    "grammar": {
      "focusPattern": "I am [stronger/hotter] than you / It is [cold/warm], so he [zips up/takes off] his jacket",
      "formula": "I am [comparative] than you / It is [weather], so [subject] [verb] [object]",
      "formulas": [
        "I can blow! I am stronger than you!",
        "It is cold and windy, so he zips up his jacket.",
        "The sun shines gently, so he takes off his jacket.",
        "Gentle warmth is stronger than cold force — kindness wins!"
      ]
    },
    "clilDomain": "Literature & Earth/Weather Science",
    "clilTheme": "Aesop's Fables, Weather Dynamics & Moral Reasoning",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "trackOrder": 5,
    "formula": "I am [stronger/hotter] than you / It is [weather], so he [zips up/takes off]",
    "status": "active",
    "worksheetUrl": "wind-and-sun/worksheet.html",
    "url": "wind-and-sun/index.html",
    "unit": 4,
    "track": "Reader",
    "lessonOrder": 3,
    "sectionOrder": 7
  },
  {
    "id": "u4-g3-l3-mountain",
    "title": "🌋 Unit 4 Lesson 3: The Angry Mountain (Book pp. 65–69)",
    "description": "Hybrid Pro 5-station smartboard lesson with animated 3D monster hosts (Nova, Blaze, Bubbles, Rosie, Sprout): Island Explorer Map (thunder, bark, ash, dream, sunrise), Cause & Effect Gear Machine (BECAUSE / SO), 5-Scene Interactive Story Theater (Mount Tambora 1815), and Sail to the Rescue Ship!",
    "type": "lesson",
    "category": "Story & Literature",
    "categoryLabel": "🌋 Unit 4 Reading & Cause-Effect",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 120,
    "skills": [
      "Reading",
      "Vocabulary",
      "Cause & Effect",
      "Speaking",
      "TPR"
    ],
    "topic": "Unit 4 What Happened? — Reading 2: The Angry Mountain (pp. 65–69)",
    "topics": [
      "Volcanoes",
      "Cause and Effect",
      "Historical Fiction (1815)"
    ],
    "languageFocus": "thunder, bark, ash, dream, sunrise; Cause & Effect with 'because' and 'so'; Past Simple story events",
    "route": "unit4-g3-angry-mountain/index.html",
    "url": "unit4-g3-angry-mountain/index.html",
    "worksheet": "unit4-g3-angry-mountain/worksheet.html",
    "worksheetRoute": "unit4-g3-angry-mountain/worksheet.html",
    "worksheetUrl": "unit4-g3-angry-mountain/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🌋",
    "status": "active",
    "unit": 4,
    "track": "English",
    "lessonOrder": 4,
    "tags": [
      "Lesson",
      "Unit 4"
    ],
    "sectionOrder": 8
  },
  {
    "id": "rev-u4-g4",
    "title": "🏆 Grade 4 Unit 4 Full Review: Team Players",
    "subtitle": "Unit 4 Complete Review · Vocabulary, Grammar, Story & Quiz",
    "type": "lesson",
    "track": "English",
    "unit": 4,
    "lessonOrder": 4,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "35 min",
    "PlayableURL": "review-unit4/index.html?grade=4",
    "route": "review-unit4/index.html?grade=4",
    "description": "Complete Unit 4 interactive review lesson for Grade 4 covering all sports, teamwork, Present Continuous, and adverbs of frequency.",
    "grammarTarget": "Present Continuous & Adverbs of Frequency",
    "clilTopic": "Team Players Complete Review",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Lesson",
      "Review",
      "Featured"
    ],
    "sectionOrder": 9
  },
  {
    "id": "u4-g3-l4-phonics",
    "title": "🔤 Unit 4 Lesson 4: Phonics (-nd) & Think Together (Book pp. 70–71)",
    "description": "Hybrid Pro 5-station smartboard lesson with animated 3D monster hosts: Explore the Reading Check (p. 70 A–B), Volcano Freeze & 4 Feeling Corners (Scared, Safe, Thankful, Happy + excited/surprised/upset), The -nd Phonics Letter Factory (wind, hand, stand, send, find, end), Pop the -nd Balloons Arcade, and Two-Story Train & 3-Step Interview (p. 71).",
    "type": "lesson",
    "category": "Phonics & Speaking",
    "categoryLabel": "🔤 Unit 4 Phonics & Think Together",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 120,
    "skills": [
      "Phonics (-nd)",
      "Speaking",
      "Reading Comprehension",
      "Compare & Contrast"
    ],
    "topic": "Unit 4 What Happened? — Explore the Reading, -nd Blend & Think Together (pp. 70–71)",
    "topics": [
      "Final Blend -nd",
      "Feelings & Reasons",
      "Comparing Unit Readings"
    ],
    "languageFocus": "-nd blend (end, stand, wind, send, find, hand); 'In 1815, I felt [feeling] because...'; 'I liked [story] because...'",
    "route": "unit4-g3-phonics-think/index.html",
    "url": "unit4-g3-phonics-think/index.html",
    "worksheet": "unit4-g3-phonics-think/worksheet.html",
    "worksheetRoute": "unit4-g3-phonics-think/worksheet.html",
    "worksheetUrl": "unit4-g3-phonics-think/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🔤",
    "status": "active",
    "unit": 4,
    "track": "English",
    "lessonOrder": 5,
    "tags": [
      "Lesson",
      "Unit 4"
    ],
    "sectionOrder": 10
  },
  {
    "id": "rev-g3-mountain",
    "title": "🌋 Grade 3 Reading 2: The Angry Mountain (Book pp. 64–71)",
    "description": "35-minute whole-class smartboard review for Mount Tambora (pp. 64–71): Volcano Words (thunder, bark, ash, dream, sunrise), Escape the Island Cause & Effect Relay, Phonics -nd Spotlight (end, stand, wind, send, find, hand), and Feelings Spinner.",
    "type": "lesson",
    "category": "Story & Literature",
    "categoryLabel": "🌋 Unit 4 Review: The Angry Mountain",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 120,
    "skills": [
      "Reading",
      "Vocabulary",
      "Cause & Effect",
      "Phonics (-nd)",
      "Speaking"
    ],
    "topic": "Unit 4 What Happened? — Reading 2 Review: The Angry Mountain (pp. 64–71)",
    "topics": [
      "Volcanoes",
      "Cause and Effect",
      "Final Blend -nd"
    ],
    "languageFocus": "thunder, bark, ash, dream, sunrise; end, stand, wind, send, find, hand; 'I felt ... because ...'",
    "route": "review-g3-mountain/index.html",
    "url": "review-g3-mountain/index.html",
    "worksheet": "unit4-g3-lessons/quiz-grade3.html",
    "worksheetRoute": "unit4-g3-lessons/quiz-grade3.html",
    "worksheetUrl": "unit4-g3-lessons/quiz-grade3.html",
    "featured": true,
    "thumbnailIcon": "🌋",
    "status": "active",
    "unit": 4,
    "track": "English",
    "lessonOrder": 6,
    "tags": [
      "Lesson",
      "Unit 4"
    ],
    "sectionOrder": 11
  },
  {
    "id": "rev-u4-g3",
    "title": "🌋 Grade 3 Unit 4 Full Review: Nature Adventures",
    "subtitle": "Unit 4 Complete Review · Vocabulary, Grammar, Story & Quiz",
    "type": "lesson",
    "track": "English",
    "unit": 4,
    "lessonOrder": 7,
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "cefr": "A1",
    "duration": "35 min",
    "PlayableURL": "review-unit4/index.html?grade=3",
    "route": "review-unit4/index.html?grade=3",
    "description": "Complete Unit 4 interactive review lesson for Grade 3 covering all nature, weather, comparatives, and phonics targets.",
    "grammarTarget": "Unit 4 Comparatives, Past Simple & Phonics",
    "clilTopic": "Nature Adventures Unit Review",
    "tags": [
      "Grade 3",
      "Unit 4",
      "Lesson",
      "Review",
      "Featured"
    ],
    "sectionOrder": 12
  },
  {
    "id": "money-l1-g3",
    "title": "💰 How Much Is It?: Unit 3 Lesson 1 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils look at two money jars, walk to BUY or GO, act out the two farmers who cannot agree on a price, run the Class Shop with \"How much is it? It’s … dollars.\", make jar labels, and play the team game Super Shopper (stay under your budget). Book pages 40-41.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 3: How Much Is It? (Grade 3)",
      "Money & Saving",
      "Prices & Shopping"
    ],
    "languageFocus": "How much is it? It’s … dollars. / You can buy … / You can go … / That’s expensive!",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "money",
      "how much is it",
      "prices",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Ask and answer \"How much is it? It’s … dollars.\"",
      "Say what we can buy and where we can go (You can buy … / You can go …)",
      "Explain why people need money (the farmers’ problem)",
      "Say \"Do you want a label for …? Of course I do! We both want …\""
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the BUY / GO signs and the price cards. Work through the 7 steps: each shows a mode (Think, Move, Act, Talk, Create, Race). Press Teacher for tips on each step. Pupils use mini whiteboards in the race.",
    "studentInstructions": "Stand up, act, walk to the right corner, ask \"How much is it?\" and make your own jar labels!",
    "route": "unit3-g3-lessons/index.html?lesson=1",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "money",
        "dollar",
        "buy",
        "price",
        "expensive",
        "save",
        "jar",
        "label"
      ],
      "supporting": [
        "goat",
        "grain",
        "farmer",
        "cookie",
        "balloon"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "How much is it? / It’s … dollars. / You can buy … / You can go …",
      "formula": "How much is it? It’s five dollars.",
      "formulas": [
        "You can buy bread.",
        "That’s expensive!",
        "We both want a label for college."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "💰",
    "formula": "How much is it? It’s five dollars.",
    "url": "unit3-g3-lessons/index.html?lesson=1",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 13
  },
  {
    "id": "changing-l1-g4",
    "title": "🧊 It Keeps Changing: Unit 3 Lesson 1 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. The pink river (See, Think, Wonder), good and bad changes in nature, comparing the Arctic with our town, a visit to the Arctic where the ice bar melts, and the team game Arctic Memory (match a picture to its word). Book pages 40-41.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 3: It Keeps Changing (Grade 4)",
      "Climate Change",
      "Arctic Habitat"
    ],
    "languageFocus": "I see / I think / I wonder; In the Arctic there is …, but where I live there is …; Good and bad changes with because",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "climate change",
      "arctic",
      "compare and contrast",
      "memory game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Describe a picture with I see / I think / I wonder",
      "Say if a change in nature is good or bad and give a reason with because",
      "Compare and contrast the Arctic with where we live (In the Arctic … but where I live …)",
      "Know the words polar bear, ice, hole, melting, thin, crack"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the GOOD / BAD signs. Work through the 6 steps: each shows a mode (Think, Move, Talk, Act, Game). Press Teacher for tips on each step. The game is played by four teams in turns.",
    "studentInstructions": "Look, think and wonder. Walk to GOOD or BAD. Compare the Arctic with your town. Act out a visit to the Arctic and win the memory game!",
    "route": "unit3-g4-lessons/index.html?lesson=1",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "change",
        "ice",
        "melting",
        "polar bear",
        "Arctic"
      ],
      "supporting": [
        "good",
        "bad",
        "snow",
        "cold",
        "warm"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "I see … / I think … / In the Arctic there is …, but where I live there is …",
      "formula": "It is very cold in the Arctic, but it is warm where I live.",
      "formulas": [
        "The ice is melting.",
        "It is a bad change because …"
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🧊",
    "formula": "In the Arctic there is ice, but where I live there is grass.",
    "url": "unit3-g4-lessons/index.html?lesson=1",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #bae6fd 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 14
  },
  {
    "id": "money-l2-g3",
    "title": "⏳ Before Money Was Money: Unit 3 Lesson 2 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Mystery money boxes, travel back in time from barter to cowrie shells, metal money and the first coins (a timeline fills as pupils act), five Words in Context, putting the money in order, problem or solution corners, and the team game Money Catcher (tap the things that are or were money). Book pages 42-43.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 2: Thank You (Grade 4)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "money",
      "history of money",
      "barter",
      "timeline",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Say how people paid long ago (bartered, cowrie shells, metal money, first coins)",
      "Put four kinds of money in time order",
      "Use the new words: bartered, metal, valuable, credit card, plastic",
      "Say whether a sentence is a problem or a solution"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the PROBLEM / SOLUTION signs. Work through the 7 steps: each shows a mode (Think, Act, Detective, Move, Race). Press Teacher for tips on each step. Pupils use mini whiteboards to order the money and in the race.",
    "studentInstructions": "Guess the mystery money, travel back in time, find word meanings and walk to PROBLEM or SOLUTION!",
    "route": "unit3-g3-lessons/index.html?lesson=2",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "bartered",
        "metal",
        "valuable",
        "credit card",
        "plastic"
      ],
      "supporting": [
        "cowrie shells",
        "coin",
        "paper money",
        "carry",
        "worth"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "People bartered. / … is easier to carry than …",
      "formula": "Shells are easier to carry than goats.",
      "formulas": [
        "People bartered long ago.",
        "Gold is valuable.",
        "It is a problem because …"
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "⏳",
    "formula": "Shells are easier to carry than goats.",
    "url": "unit3-g3-lessons/index.html?lesson=2",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #1e3a5f 55%, #fcd34d 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 15
  },
  {
    "id": "bear-l2-g4",
    "title": "🐻‍❄️ The Bear and I (part 1): Unit 3 Lesson 2 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils act out the first four stanzas of the poem The Bear and I, learn six Words in Context (hole, twice, enemy, thin, trap, melting), put the story in order, sort what is true for the man, the bear or both, and play the team game Ice Escape. Book pages 42-43.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 3)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "poem",
      "polar bear",
      "vocabulary",
      "ice escape game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Retell stanzas 1-4 of the poem in simple sentences",
      "Use the words hole, twice, enemy, thin, trap, melting",
      "Put events in order with First / Next / Then / Last",
      "Compare the man and the bear (The man …, the bear …, both …)"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the MAN / BOTH / BEAR signs. Work through the 7 steps: each shows a mode (Think, Act, Detective, Move, Game). Press Teacher for tips on each step. The game is played by four teams in turns.",
    "studentInstructions": "Act out the poem, find the word meanings, put the story in order and escape across the ice!",
    "route": "unit3-g4-lessons/index.html?lesson=2",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "hole",
        "twice",
        "enemy",
        "thin",
        "trap",
        "melting"
      ],
      "supporting": [
        "polar bear",
        "fishing",
        "hungry",
        "giant",
        "fur"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "The bear was twice my size. / First … Next … Then … Last …",
      "formula": "The bear was twice my size.",
      "formulas": [
        "The man has a fishing rod.",
        "Both the man and the bear are hungry."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🐻‍❄️",
    "formula": "The bear was twice my size.",
    "url": "unit3-g4-lessons/index.html?lesson=2",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #1e3a5f 55%, #e0f2fe 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 16
  },
  {
    "id": "money-l3-g3",
    "title": "🚂 Money Changes: Unit 3 Lesson 3 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils act out how money changed from coins to paper money to credit cards to phones (a timeline fills as they go), learn six money words, say \"easier to carry than\", ride the team game Time Train through seven stations of money history, and vote for the next type of money. Book pages 44-45.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 2: Thank You (Grade 4)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "money",
      "history of money",
      "timeline",
      "train game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Say how money changed: coins, paper money, credit cards, electronic money",
      "Use \"… is easier to carry than …\"",
      "Know the words coin, paper money, credit card, electronic money, internet, century",
      "Say \"I think the next money will be …\""
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps (Think, Act, Detective, Talk, Game, Talk). Press Teacher for tips on each step. The game Time Train is played by four teams in turns.",
    "studentInstructions": "Travel forward in time, learn the money words and ride the Time Train!",
    "route": "unit3-g3-lessons/index.html?lesson=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "coin",
        "paper money",
        "credit card",
        "electronic money",
        "internet",
        "century"
      ],
      "supporting": [
        "carry",
        "silver",
        "gold",
        "worth"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "… is easier to carry than … / I think the next money will be …",
      "formula": "Paper money is easier to carry than metal coins.",
      "formulas": [
        "The first credit card was in 1958.",
        "I think the next money will be phones."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🚂",
    "formula": "Paper money is easier to carry than metal coins.",
    "url": "unit3-g3-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 17
  },
  {
    "id": "ice-l3-g4",
    "title": "💥 The Ice Cracks: Unit 3 Lesson 3 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils act out stanzas 5-8 of the poem The Bear and I (the ICE bar melts), learn six poem words, put cause and effect in order, play the team game Cause and Effect Pairs, and vote on how we can help. Book pages 44-45.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 3)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "poem",
      "cause and effect",
      "climate change",
      "pairs game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Retell stanzas 5-8 of the poem in simple sentences",
      "Use cause and effect: …, so … / … because …",
      "Know the words crack, swim, together, danger, hope, once more",
      "Say \"I can … because …\" about helping the world"
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps (Think, Act, Detective, Think, Game, Talk). Press Teacher for tips on each step. Pupils use mini whiteboards to order the events. The game is played by four teams in turns.",
    "studentInstructions": "Act out the poem, find the cause and the effect, and say how you can help the Arctic!",
    "route": "unit3-g4-lessons/index.html?lesson=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "crack",
        "swim",
        "together",
        "danger",
        "hope",
        "once more"
      ],
      "supporting": [
        "thin",
        "trap",
        "melting",
        "enemy"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "…, so … / … because … / I can … because …",
      "formula": "The ice is thin, so it cracks.",
      "formulas": [
        "The ice cracks because it is thin.",
        "I can ride a bike because bikes do not make the air dirty."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "💥",
    "formula": "The ice is thin, so it cracks.",
    "url": "unit3-g4-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #bae6fd 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 18
  },
  {
    "id": "money-l4-g3",
    "title": "🎰 Design the Next Money: Unit 3 Lesson 4 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Is it or was it money? (walk to a corner), fill the money chart, find the problem and the solution in a short story, play the team game Problem and Solution Pairs, and design the next type of money with the Money Machine. Book pages 46-47.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 2: Thank You (Grade 4)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "money",
      "problem and solution",
      "design",
      "pairs game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Say which things are or were money",
      "Say what each money was made from and when it was used",
      "Find a problem and its solution",
      "Design the next money and say \"I think the next type of money will be …\""
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the MONEY / NOT MONEY signs. Work through the 6 steps (Move, Think, Act, Game, Create). Pupils use mini whiteboards for the chart and the design.",
    "studentInstructions": "Walk to MONEY or NOT MONEY, fill the chart, find problems and solutions, and design your own money!",
    "route": "unit3-g3-lessons/index.html?lesson=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "problem",
        "solution",
        "metal",
        "paper",
        "plastic",
        "design"
      ],
      "supporting": [
        "shells",
        "card",
        "wallet",
        "worth"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "was / were used in … / made from … / The problem is … The solution is …",
      "formula": "I think the next type of money will be a glass ring.",
      "formulas": [
        "Cowrie shells were used in 1200 BCE.",
        "Credit cards are made from plastic."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎰",
    "formula": "I think the next type of money will be a glass ring.",
    "url": "unit3-g3-lessons/index.html?lesson=4",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 4,
    "sectionOrder": 19
  },
  {
    "id": "poem-l4-g4",
    "title": "🎤 Explore the Poem: Unit 3 Lesson 4 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. True or false (walk to a corner), the -ng sound, the team game Stanza Detective (which stanza has the answer?), are the man and the bear friends (vote with a reason), compare two cars, and perform the whole poem in eight groups. Book pages 46-47.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 3)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "poem",
      "phonics -ng",
      "compare and contrast",
      "stanza game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Decide if a sentence about the poem is true or false and correct it",
      "Say words that end with the -ng sound",
      "Find the stanza that has the answer",
      "Compare and contrast two things: …, but … / Both …"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the TRUE / FALSE signs. Pupils keep their books open at pp.42-47. Work through the 7 steps (Move, Listen, Game, Talk, Create). The game is played by four teams in turns.",
    "studentInstructions": "Walk to TRUE or FALSE, say the -ng sound, find the stanza, and perform the poem!",
    "route": "unit3-g4-lessons/index.html?lesson=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "stanza",
        "sing",
        "long",
        "spring",
        "young",
        "fishing",
        "friends"
      ],
      "supporting": [
        "compare",
        "contrast",
        "both",
        "different"
      ],
      "phonics": [
        "-ng"
      ]
    },
    "grammar": {
      "focusPattern": "I think … because … / …, but … / Both … and …",
      "formula": "The red car is big, but the white car is small.",
      "formulas": [
        "Both cars have four wheels.",
        "I think they are not friends because the bear takes his fish."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎤",
    "formula": "I think they are friends because they helped each other.",
    "url": "unit3-g4-lessons/index.html?lesson=4",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #bae6fd 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 4,
    "sectionOrder": 20
  },
  {
    "id": "city-mouse",
    "title": "The City Mouse & The Country Mouse",
    "description": "Interactive Aesop's fable contrasting urban skyscrapers with calm country fields and comparative adjectives.",
    "type": "story",
    "category": "Story & Literature",
    "categoryLabel": "📖 Interactive Stories",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 7–10",
    "ageGroup": "7-8",
    "grade": "Grades 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 60,
    "skills": [
      "Reading",
      "Speaking",
      "Vocabulary"
    ],
    "topic": "Town vs Country & Comparatives",
    "topics": [
      "Aesop's Fables",
      "City vs Country Life",
      "Comparative Adjectives"
    ],
    "languageFocus": "Comparative adjectives: bigger, quieter, faster, cleaner",
    "activityMode": "Classroom / Whole Group",
    "interactionType": "Interactive Fable & Contrast Hotspots",
    "difficulty": "Beginner",
    "tags": [
      "fable",
      "city-mouse",
      "country-mouse",
      "reading",
      "comparatives",
      "story",
      "Story",
      "Unit 3"
    ],
    "learningObjectives": [
      "Read and analyze Aesop's classic fable 'The City Mouse and the Country Mouse'",
      "Compare and contrast urban and rural environments using comparative adjectives",
      "Identify the moral lesson of the fable (peace and safety vs luxury and danger)",
      "Retell the fable from the perspective of either the city mouse or the country mouse"
    ],
    "teacherInstructions": "Engage students in a Venn diagram activity comparing the two mice's houses and food.",
    "studentInstructions": "Follow the mice to town and country, tap on hidden items, and compare city life with country life!",
    "route": "city-mouse/index.html",
    "worksheet": "city-mouse/worksheet.html",
    "worksheetRoute": "city-mouse/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <rect width=\"200\" height=\"140\" fill=\"#fef3c7\"/>\n        <rect x=\"105\" y=\"20\" width=\"28\" height=\"100\" fill=\"#94a3b8\"/>\n        <rect x=\"138\" y=\"35\" width=\"26\" height=\"85\" fill=\"#64748b\"/>\n        <path d=\"M 0 120 Q 50 80 100 120 Z\" fill=\"#86efac\"/>\n        <rect x=\"35\" y=\"80\" width=\"28\" height=\"22\" rx=\"2\" fill=\"#f59e0b\"/>\n        <polygon points=\"49,68 30,80 68,80\" fill=\"#b45309\"/>\n        <line x1=\"100\" y1=\"10\" x2=\"100\" y2=\"130\" stroke=\"#d97706\" stroke-dasharray=\"3 3\" stroke-width=\"1.5\"/>\n      </svg>",
    "categoryGroup": "Aesop's Fables",
    "vocabulary": {
      "core": [
        "city",
        "country",
        "mouse",
        "quiet",
        "noisy",
        "danger",
        "feast"
      ],
      "supporting": [
        "luxurious",
        "simple",
        "frightened",
        "pantry",
        "meadow",
        "barn"
      ],
      "phonics": [
        "/s/ in city",
        "/m/ in mouse"
      ]
    },
    "grammar": {
      "focusPattern": "The city is [more dangerous] than the country, but the food is [fresher]",
      "formula": "The city has more delicious food than the country, but the country is safer.",
      "formulas": [
        "Comparative Adjectives: Noun 1 + is + Comparative + than + Noun 2",
        "Preference: Subject + prefers + Noun + because + Clause"
      ]
    },
    "clilDomain": "Fable Analysis & Environmental Comparison",
    "clilTheme": "Fable Analysis & Environmental Comparison",
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🐭",
    "formula": "The city has more delicious food than the country, but the country is safer.",
    "url": "city-mouse/index.html",
    "worksheetUrl": "city-mouse/worksheet.html",
    "unit": 3,
    "track": "Reader",
    "lessonOrder": 4,
    "sectionOrder": 21
  },
  {
    "id": "cars-l5-g4",
    "title": "🚗 Clean Cars: Unit 3 Lesson 5 (Grade 3)",
    "description": "A 40-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils name the five kinds of cars (gasoline, biofuel, electric, air, solar), match each car with its energy symbol, open five doors by reading clues, and play the energy game. Then a call from the city: the air is dirty! Pupils find the cars that make the air dirty, and trees and flowers grow when the city gets clean.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 3)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "clean cars",
      "energy",
      "pollution",
      "doors game",
      "city game",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Name five kinds of cars: gasoline, biofuel, electric, air and solar",
      "Say what each car uses: An electric car uses electricity.",
      "Use fast, slow, noisy, quiet, clean, dirty and expensive to describe cars",
      "Say which cars make the air dirty and give one solution: clean cars",
      "Give an opinion with because: I like the solar car because it is quiet."
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps: each shows a mode (Think, Talk, Detective, Game, Move). Press Teacher for tips on each step. Steps 3 (the five doors) and 5 (the city) are played at the board with the whole class. The lesson follows the reading Clean Cars on pp.48-55 of the book.",
    "studentInstructions": "Name the cars, match each car with its energy, open the five doors, and clean up the city!",
    "route": "unit3-g4-lessons/index.html?lesson=5",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "gasoline",
        "energy",
        "electricity",
        "solar",
        "biofuel",
        "noisy",
        "quiet",
        "clean",
        "dirty",
        "expensive"
      ],
      "supporting": [
        "oil",
        "air",
        "wheels",
        "fast",
        "slow"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "A … car uses … / … cars are …, but … / I like the … car because …",
      "formula": "A solar car uses energy from the sun.",
      "formulas": [
        "An electric car uses electricity.",
        "Gasoline cars are fast, but they are noisy.",
        "I like the solar car because it is quiet."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🚗",
    "formula": "An electric car uses electricity. Gasoline cars make the air dirty.",
    "url": "unit3-g4-lessons/index.html?lesson=5",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #bbf7d0 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 5,
    "sectionOrder": 22
  },
  {
    "id": "week4-g4-captain",
    "title": "🐧 Captain Quiet’s Space Mission: Classroom Rules (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 1 Classroom Rules, not a quiz. Pupils follow Captain Quiet (act only when he says please), count to fifty with a rocket, ask for permission at the door (green door yes, red door no), make polite requests and race four rockets in the Rule Race. Four team games.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 4)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "classroom rules",
      "permission",
      "requests",
      "numbers 1-50",
      "team games",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Follow and give simple classroom instructions with please",
      "Ask for and give permission: Can/May I come in/go out?",
      "Make polite requests: Give me the book, please.",
      "Count to fifty"
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps (Think, Act, Game, Talk, Game, Race). Press Teacher for tips on each step. Teams earn points in the four games. Book page numbers are placeholders (p. ___) in the tips.",
    "studentInstructions": "Join Captain Quiet on his space ship, count with the rocket and win the Rule Race!",
    "route": "week4-g4-captain-quiet/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "please",
        "come in",
        "go out",
        "open",
        "close",
        "quiet",
        "board",
        "window",
        "door"
      ],
      "supporting": [
        "pencil",
        "book",
        "ruler",
        "eraser",
        "place"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "Can/May I …? · Give me …, please. · Open/Close …, please.",
      "formula": "Can I come in?",
      "formulas": [
        "Give me the book, please.",
        "Be quiet, please."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🐧",
    "formula": "Can I come in? - Yes, you can.",
    "url": "week4-g4-captain-quiet/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #bae6fd 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 5,
    "sectionOrder": 23
  },
  {
    "id": "u3-g3-arctic-words",
    "title": "🐻‍❄️ Arctic Words: The Bear and I (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Pupils match Arctic words to pictures, understand sentences from context, build sentences so the bear walks to the fish, walk to MAN, BEAR or BOTH, and feed the hungry bear with words that end with -ng.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "arctic",
      "poem",
      "phonics -ng",
      "team games",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Match the words ice, hole, enemy and crack to pictures",
      "Understand a word from the sentence (thin, hungry)",
      "Put words in order to make a sentence",
      "Compare the man and the bear",
      "Say words that end with the -ng sound"
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps. Press Teacher for tips on each step. Four teams earn points in the games. Book page numbers are placeholders (p. ___) in the tips.",
    "studentInstructions": "Match the words, build sentences and feed the hungry bear!",
    "route": "unit3-g3-arctic-words/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "ice",
        "polar bear",
        "fish",
        "hole",
        "thin",
        "enemy",
        "crack"
      ],
      "supporting": [
        "hungry",
        "fishing",
        "sing",
        "long",
        "spring"
      ],
      "phonics": [
        "-ng"
      ]
    },
    "grammar": {
      "focusPattern": "The … is … / There is a … in the …",
      "formula": "There is a hole in the ice.",
      "formulas": [
        "The ice is thin.",
        "The bear eats fish."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🐻‍❄️",
    "formula": "The ice is thin. There is a hole in the ice.",
    "url": "unit3-g3-arctic-words/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 6,
    "sectionOrder": 24
  },
  {
    "id": "u3-g3-word-city",
    "title": "🏙️ Word City: Find, Build and Open the Gate (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Unit 3, not a quiz. Teams explore a city to find hidden words (hole, trap, enemy, thin), fix the letter factory (sing, long, spring), catch the -ng balloons, load the word trains, and build sentences to open the magic gate.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "word city",
      "phonics -ng",
      "sentences",
      "team games",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Say and use the words hole, trap, enemy and thin",
      "Build words with the -ng ending: sing, long, spring",
      "Sort words by type: things and places, people, describing words",
      "Build short sentences with the new words"
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps. Press Teacher for tips on each step. Four teams earn points in the games. Book page numbers are placeholders (p. ___) in the tips.",
    "studentInstructions": "Explore Word City, fix the factory and open the magic gate!",
    "route": "unit3-g3-word-city/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "hole",
        "trap",
        "enemy",
        "thin",
        "sing",
        "long",
        "spring"
      ],
      "supporting": [
        "king",
        "ring",
        "bang"
      ],
      "phonics": [
        "-ng"
      ]
    },
    "grammar": {
      "focusPattern": "There is a … in the … / The … is …",
      "formula": "There is a hole in the ground.",
      "formulas": [
        "The road is long.",
        "Flowers grow in spring."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🏙️",
    "formula": "There is a hole in the ground.",
    "url": "unit3-g3-word-city/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 7,
    "sectionOrder": 25
  },
  {
    "id": "week4-g3-daphne",
    "title": "🕵️ Daphne the School Detective: School Life (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson for Theme 1 School Life, not a quiz. Daphne lost her notebook, so pupils meet the people at school, place them on a school map (She’s in the library), play hide and seek (Is she in the gym?), practise Is there …? How many …?, and solve clues in the team game School Detective.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "school life",
      "people at school",
      "places at school",
      "there is / there are",
      "team games",
      "Lesson",
      "Unit 3"
    ],
    "learningObjectives": [
      "Name people at school: headteacher, librarian, school nurse, caretaker, classmate",
      "Name places at school and say where a person is",
      "Ask and answer: Is there a …? How many … are there?",
      "Greet and respond: How are you? I’m good, thanks!"
    ],
    "teacherInstructions": "Open on the smartboard. Work through the 7 steps (Think, Detective, Explore, Game, Talk, Game). Press Teacher for tips on each step. Four teams earn points in the games. Book page numbers are placeholders (p. ___) in the tips.",
    "studentInstructions": "Help Daphne find her notebook: meet the people, visit the places and play the detective games!",
    "route": "week4-g3-daphne/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "headteacher",
        "librarian",
        "school nurse",
        "caretaker",
        "classmate",
        "library",
        "gym",
        "art room",
        "music room",
        "office",
        "corridor",
        "sports field",
        "meeting room"
      ],
      "supporting": [
        "hide",
        "clue",
        "notebook"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "Where is …? She’s in … · Is there a …? Yes, there is. · How many … are there? There are …",
      "formula": "Where is Daphne? She’s in the library.",
      "formulas": [
        "Is there a nurse at school? Yes, there is.",
        "How many caretakers are there? There are two."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕵️",
    "formula": "Where is Daphne? She’s in the library.",
    "url": "week4-g3-daphne/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 8,
    "sectionOrder": 26
  },
  {
    "id": "lingo-g3-u3-review",
    "aliases": [
      "monster-cast-review",
      "it-keeps-changing-review"
    ],
    "title": "🐲 It Keeps Changing: Monster Cast Journey Review (Unit 3)",
    "description": "Voiced interactive 5-station journey map hosted by the animated 3D Monster Cast (Bubbles, Blaze, Sprout, Nova, Rosie — blinking and talking!). Covers Ice Words, The Bear and I, the -ng sound, Clean Cars, and Good Changes.",
    "type": "lesson",
    "category": "Unit 3 Monster Cast Review",
    "categoryLabel": "🐲 Unit 3: Monster Cast Review",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 150,
    "skills": [
      "Listening & Speaking",
      "Vocabulary & Reading",
      "-ng Phonics"
    ],
    "topic": "It Keeps Changing: The Bear and I & Clean Cars (Unit 3, pp. 40–55)",
    "topics": [
      "Ice Words",
      "The Bear and I",
      "-ng Sound",
      "Clean Cars"
    ],
    "languageFocus": "hole, twice, enemy, thin, trap, melting, gasoline, energy, electricity, expensive.",
    "activityMode": "Smartboard Interactive Journey with Talking Monster Cast",
    "interactionType": "5-Station Journey Map, Picture Choices, Voiced Monster Dialogue",
    "difficulty": "Grade 3–4 (A1)",
    "tags": [
      "unit3",
      "lesson",
      "review",
      "monster-cast",
      "arctic",
      "clean-cars",
      "Lesson"
    ],
    "learningObjectives": [
      "Review Unit 3 vocabulary and story comprehension with the animated Monster Cast",
      "Practice the -ng phonics sound and clean energy concepts"
    ],
    "teacherInstructions": "Launch on the Smartboard and tap '▶ Let's go!' to travel through the 5 stations with Bubbles, Blaze, Sprout, Nova, and Rosie.",
    "studentInstructions": "Listen to the monsters, tap the right pictures, and earn stars at every station!",
    "route": "lingo-g3-u3-review/index.html",
    "url": "lingo-g3-u3-review/index.html",
    "worksheetUrl": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🐲",
    "gradient": "linear-gradient(135deg, #060911 0%, #38bdf8 50%, #10b981 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 9,
    "sectionOrder": 27
  },
  {
    "id": "forest-rangers-g4",
    "title": "🌲 Forest Rangers: Unit 2 Lesson 1 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson, not a quiz. Rangers get a letter from Ranger Rosa, act out one year in the forest with a gesture for \"so they can\", walk to the deciduous or coniferous side of the room, interview each other as winter animals (info-gap pairs), invent a survivor on mini whiteboards and race in teams to beat the blizzard. Four teams score all lesson. Printable cut-out cards included.",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🌲 Unit 2 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 2: What Lives Here? (Grade 4)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 4)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "forests",
      "so they can",
      "instead of",
      "headings",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Compare deciduous and coniferous forests",
      "Explain how animals and trees adapt with \"so they can\"",
      "Contrast with \"instead of\"",
      "Use headings and author’s purpose to understand a text"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the floor signs and animal cards. Work through the 7 steps: each step shows a mode (Think, Act, Move, Talk, Create, Team race), what the pupils do, a timer where needed and teacher tips behind the Teacher button. Pupils use mini whiteboards. Tap a team to give a point at any time. Works offline.",
    "studentInstructions": "Stand up, act it out, walk, talk and draw!",
    "route": "unit2-forest-lessons/index.html?lesson=1",
    "worksheet": "unit2-forest-lessons/worksheet.html",
    "worksheetRoute": "unit2-forest-lessons/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "deciduous",
        "coniferous",
        "hibernate",
        "survive",
        "adapt",
        "needles",
        "cones"
      ],
      "supporting": [
        "biome",
        "evergreen",
        "heading",
        "author’s purpose",
        "inform",
        "entertain",
        "persuade"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "so they can… / instead of…",
      "formula": "The hare turns white so it can hide in the snow.",
      "formulas": [
        "Trees drop their leaves so they can save water.",
        "Coniferous trees have needles instead of leaves."
      ]
    },
    "clilDomain": "Unit 2: What Lives Here?",
    "clilTheme": "Unit 2: What Lives Here?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🌲",
    "formula": "The hare turns white so it can hide in the snow.",
    "url": "unit2-forest-lessons/index.html?lesson=1",
    "worksheetUrl": "unit2-forest-lessons/worksheet.html",
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #10b981 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 28
  },
  {
    "id": "chuseok-moon-g3",
    "title": "🌕 Chuseok Moon Feast: Unit 2 Lesson 1 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson, not a quiz. Pupils get a moon invitation from Korea, act out the legend of the weaving contest while the moon grows, walk to the FOOD, DANCE or FAMILY corner, mingle to ask \"What are you thankful for?\", make thank-you lanterns for a class Moon Wall and race in teams (There is / There are). Four teams score all lesson. Printable signs, mingle sheet and lanterns included.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🌕 Unit 2 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 2: Thank You (Grade 3)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "chuseok",
      "thankful",
      "there is there are",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Retell the Chuseok legend with key words (weave, cloth, contest, feast, harvest, ancestors)",
      "Say \"I am thankful for my … because …\"",
      "Use There is / There are with numbers",
      "Talk about festivals and gratitude"
    ],
    "teacherInstructions": "Open on the smartboard and press Cards (top) to print the corner signs, the mingle sheet and the lanterns. Work through the 7 steps: each shows a mode (Think, Act, Move, Talk, Create, Team race), what the pupils do, a timer where needed and teacher tips behind the Teacher button. Pupils use mini whiteboards. Tap a team to give a point at any time. Works offline.",
    "studentInstructions": "Stand up, act, walk, ask your friends and make a lantern!",
    "route": "unit2-g3-lessons/index.html?lesson=1",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "weave",
        "cloth",
        "contest",
        "festival",
        "harvest",
        "ancestors",
        "feast",
        "songpyeon"
      ],
      "supporting": [
        "full moon",
        "thankful",
        "family",
        "dance",
        "bow"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "I am thankful for… / There is… There are…",
      "formula": "I am thankful for my family because I love them.",
      "formulas": [
        "They weave cloth for a month.",
        "There are five songpyeon."
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🌕",
    "formula": "I am thankful for my family because I love them.",
    "url": "unit2-g3-lessons/index.html?lesson=1",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #312e81 55%, #fde68a 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 29
  },
  {
    "id": "swallow-gift-g4",
    "title": "🕊️ The Swallow’s Gift: Unit 2 Lesson 2 (Grade 4)",
    "description": "A 35-minute teacher-led smartboard lesson on A New Friend, not a quiz. Pupils shout the missing past verb and do an action for each (built, fell, gave, grew, hit, paid), plan freeze-frame scenes in groups, solve the Roof Mystery from witness clues (past tense speaking), ride the Rain Train for the ai sound, question Wen Shu in the hot seat, vote on kindness and retell the story. Four teams score all lesson. Printable witness and scene cards included.",
    "type": "lesson",
    "category": "Story & Literature",
    "categoryLabel": "🕊️ Unit 2 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Grammar",
      "Reading",
      "Speaking"
    ],
    "topic": "Unit 2: What Lives Here? (Grade 4)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 4)"
    ],
    "languageFocus": "irregular past verbs; ai sound; First, Then, At the end",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with drama, detective talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "story",
      "past tense",
      "phonics",
      "kindness",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Use the irregular past verbs built, fell, gave, grew, hit, paid",
      "Hear and read the ai sound (rain, tail, paid)",
      "Put a story in order and retell it in three sentences",
      "Talk about kindness and saying sorry"
    ],
    "teacherInstructions": "Open on the smartboard after the pupils have read A New Friend. Press Cards (top) to print the witness cards and scene cards. Work through the 7 steps: pupils shout the verbs, act in groups, solve the case, listen for the ai sound, question Wen Shu and retell. Teacher tips are behind the Teacher button. Tap a team to give a point at any time. Works offline.",
    "studentInstructions": "Shout the verb, act the scene, solve the case!",
    "route": "unit2-forest-lessons/index.html?lesson=2",
    "worksheet": "unit2-forest-lessons/worksheet.html",
    "worksheetRoute": "unit2-forest-lessons/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "swallow",
        "nest",
        "roof",
        "slingshot",
        "vet",
        "paid",
        "gave",
        "grew"
      ],
      "supporting": [
        "coins",
        "seed",
        "sorry",
        "friends",
        "kind"
      ],
      "phonics": [
        "ai (rain, train, tail, mail, paid, snail)"
      ]
    },
    "grammar": {
      "focusPattern": "irregular past verbs",
      "formula": "The mother swallow gave Go Ne a gold seed.",
      "formulas": [
        "A baby bird fell out of the nest.",
        "Go Ne paid the vet with his gold coins."
      ]
    },
    "clilDomain": "Unit 2: What Lives Here?",
    "clilTheme": "Unit 2: What Lives Here?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕊️",
    "formula": "The mother swallow gave Go Ne a gold seed.",
    "url": "unit2-forest-lessons/index.html?lesson=2",
    "worksheetUrl": "unit2-forest-lessons/worksheet.html",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e3a8a 55%, #f59e0b 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 30
  },
  {
    "id": "first-harvest-g3",
    "title": "🚀 First Harvest: Unit 2 Lesson 2 (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson on First Harvest, not a quiz. A strange farm with pink potatoes and purple carrots: where is it? Pupils act out the story and keep the secret until the Mars reveal, walk to EARTH, MARS or BOTH to find the setting, stop their hands at the -st sound, describe and draw farm cards in pairs (There are three pink potatoes) and win the Mars mission race. Four teams score all lesson. Printable signs and farm cards included.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🚀 Unit 2 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Reading",
      "Phonics"
    ],
    "topic": "Unit 2: Thank You (Grade 3)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "There is / There are; Can we go outside?; setting; -st sound (fast, last, best, first)",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "mars",
      "setting",
      "st sound",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Understand setting (time and place) and find clues for Earth or Mars",
      "Describe things with There is / There are and colours",
      "Hear and say the final -st sound (fast, last, best, first, harvest)",
      "Use \"Can we …?\" for permission"
    ],
    "teacherInstructions": "Open on the smartboard after the pupils have read First Harvest. Press Cards (top) to print the signs and farm cards. Do NOT tell pupils the farm is on Mars: the reveal is part of the story. Work through the 7 steps. Teacher tips are behind the Teacher button. Tap a team to give a point at any time. Works offline.",
    "studentInstructions": "Listen, act, find the setting and draw the farm!",
    "route": "unit2-g3-lessons/index.html?lesson=2",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "harvest",
        "pick",
        "worried",
        "grow",
        "believe",
        "stripes",
        "space suit",
        "setting"
      ],
      "supporting": [
        "farm",
        "Mars",
        "Earth",
        "water",
        "air",
        "helmet"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "There is / There are; Can we…?",
      "formula": "There are purple carrots. Can we go outside?",
      "formulas": [
        "There are pink potatoes.",
        "Can we go outside?"
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🚀",
    "formula": "There are purple carrots. Can we go outside?",
    "url": "unit2-g3-lessons/index.html?lesson=2",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #7c2d12 55%, #fb923c 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 31
  },
  {
    "id": "chuseok-arcade-g3",
    "title": "🎮 Chuseok Games Arcade Day: Unit 2 Lesson (Grade 3)",
    "description": "A 35-minute teacher-led smartboard lesson to check the Chuseok folk games the pupils made at home (Ddakji, Paengi, Gonggi, Jegichagi, Yut Nori). Pupils host classmates at their stations in English, visit three stations, cheer in English and sign visitor logs. The board runs three 9-minute rounds with a 3-minute rotation timer and a host and visitor guide, then a favourite-game vote. Four teams score all lesson.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🌕 Unit 2 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Speaking",
      "Listening",
      "Vocabulary"
    ],
    "topic": "Unit 2: Thank You (Grade 3)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "Game rules; Can I play?; cheering phrases (Great job!, Try again!); My favourite game was … because …",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "chuseok",
      "arcade",
      "speaking",
      "homework check",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Host classmates and explain the rules of a game in English",
      "Use polite requests and cheering phrases (Can I play? Great job!)",
      "Say a favourite game with a reason (because …)"
    ],
    "teacherInstructions": "Pupils bring the game and rulebook they made at home. Open the lesson on the smartboard, enter the number of pupils present, and work through the 6 steps: set up, three 9-minute rounds (host, swap, open arcade) with the 3-minute rotation timer, then the favourite-game vote and the door pass. Walk around and listen; give team points for good hosting and cheering. Works offline.",
    "studentInstructions": "Host your game, visit three stations, cheer and sign the logs!",
    "route": "unit2-g3-lessons/index.html?lesson=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "host",
        "visitor",
        "rules",
        "game",
        "cheer",
        "win"
      ],
      "supporting": [
        "Ddakji",
        "Paengi",
        "Gonggi",
        "Jegichagi",
        "Yut Nori"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "Can I…? / game rules / because",
      "formula": "Can I play? Great job! My favourite game was Yut Nori because it is fun.",
      "formulas": [
        "Welcome to my game.",
        "Throw the sticks. Move your piece."
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎮",
    "formula": "Can I play? Great job!",
    "url": "unit2-g3-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #581c87 55%, #fde047 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 32
  },
  {
    "id": "chuseok-cooking-g3",
    "title": "🍡 Chuseok Cooking and Treats: Week 2 Lessons (Grade 3)",
    "description": "Two 35-minute teacher-led smartboard lessons. Lesson 1: mystery treats, the Chuseok Snack Song video, Chef Says kitchen actions, a muted songpyeon cooking video with steps, and the Mix and Make team game. Lesson 2: Kitchen Freeze, Recipe Race, Junior Chef Show and the Home Cooking Mission (recipe cards, parent letter in English and Turkish, and a local presentation page for the photos).",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🌕 Unit 2 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "2 × 35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Speaking",
      "Listening",
      "Vocabulary"
    ],
    "topic": "Unit 2 Week 2: Chuseok Cooking and Treats (Grade 3)",
    "topics": [
      "Unit 2 Week 2: Chuseok Cooking and Treats (Grade 3)"
    ],
    "languageFocus": "Treat and food words; kitchen verbs mix, pour, roll, fill, press, steam, add, cut; First, Then, Finally; Add the ___, please!; It is sweet / yummy.",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "chuseok",
      "cooking",
      "video",
      "home project",
      "Lesson",
      "Unit 2"
    ],
    "learningObjectives": [
      "Name four Chuseok treats and say what they are like (sweet, crispy)",
      "Understand and act out eight kitchen verbs",
      "Tell a simple recipe with First, Then, Finally"
    ],
    "teacherInstructions": "Lesson 1 (35 min): mystery treats, Snack Song video, Chef Says, muted songpyeon video with steps, Mix and Make. Lesson 2 (35 min): Kitchen Freeze, Recipe Race, Junior Chef Show, Home Cooking Mission. Print the recipe cards and parent letter (Cards). When photos arrive on K12, use the Cooking Show page for presentations.",
    "studentInstructions": "Watch, act, cook in the game, then cook a real treat at home with your family!",
    "route": "unit2-g3-cooking/index.html",
    "worksheet": "unit2-g3-cooking/cards.html",
    "worksheetRoute": "unit2-g3-cooking/cards.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "mix",
        "pour",
        "roll",
        "fill",
        "press",
        "steam",
        "add",
        "cut"
      ],
      "supporting": [
        "songpyeon",
        "gangjeong",
        "yakgwa",
        "sikhye",
        "honey",
        "rice flour",
        "sweet",
        "crispy"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "First, … Then, … Finally, … / Add the ___, please!",
      "formula": "Can I play? Great job! My favourite game was Yut Nori because it is fun.",
      "formulas": [
        "Welcome to my game.",
        "Throw the sticks. Move your piece."
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎮",
    "formula": "Can I play? Great job!",
    "url": "unit2-g3-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #581c87 55%, #fde047 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 4,
    "sectionOrder": 33
  },
  {
    "id": "watch-answer-bad-guys",
    "title": "🦊 Movie Lesson: The Bad Guys — A Very Bad Holiday",
    "description": "35-minute interactive movie lesson with 10 auto-pausing checkpoints, clean English subtitles, 6-card Story Retell, and a printable Circle & Say worksheet.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🎬 Video Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grades 3 & 4",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Class 3A",
      "Class 3B",
      "Class 4A",
      "Class 4B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 50,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary"
    ],
    "topic": "Holiday actions, feelings (sad/happy), presents and snow",
    "topics": [
      "Movies",
      "Holiday",
      "Feelings",
      "Present Continuous"
    ],
    "languageFocus": "Piranha loves stinky cheese. They are giving presents. They are making white snow.",
    "activityMode": "Whole class smartboard + individual Circle & Say worksheet",
    "interactionType": "Auto-pausing movie cinema",
    "difficulty": "Easy",
    "tags": [
      "movie",
      "video",
      "bad guys",
      "holiday",
      "Lesson",
      "Featured"
    ],
    "learningObjectives": [
      "Answer 10 picture-choice questions as the movie pauses",
      "Say what the Bad Guys are doing in simple sentences",
      "Order and retell the 6 story steps"
    ],
    "route": "watch-answer/index.html?lesson=bad-guys-holiday",
    "url": "watch-answer/index.html?lesson=bad-guys-holiday",
    "worksheet": "watch-answer/worksheet.html?lesson=bad-guys-holiday",
    "worksheetRoute": "watch-answer/worksheet.html?lesson=bad-guys-holiday",
    "worksheetUrl": "watch-answer/worksheet.html?lesson=bad-guys-holiday",
    "teacherGuide": true,
    "featured": true,
    "thumbnailIcon": "🦊",
    "status": "archived",
    "gradient": "linear-gradient(135deg, #060911 0%, #9a3412 55%, #f59e0b 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 6,
    "sectionOrder": 34
  },
  {
    "id": "revision-quest-g4-u12",
    "title": "🧠 Revision Quest: Units 1 and 2 (Grade 4)",
    "description": "A 25-minute teacher-led smartboard revision lesson for Grade 4. Pupils memorise the key sentences and words of Unit 1 (Alice, butterflies, the brain) and Unit 2 (forests, the swallow's gift) with vanishing sentences, picture-and-gesture Word Gym, and a team Memory Boss Battle. Four teams, timers, goals ticked at the end.",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "🧠 Revision",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 4A",
      "Class 4B"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Speaking",
      "Listening",
      "Vocabulary"
    ],
    "topic": "Units 1 and 2 revision (Grade 4)",
    "topics": [
      "Units 1 and 2 revision (Grade 4)"
    ],
    "languageFocus": "Past simple (chased, fell, gave, grew, built, hit, paid); Who/Where/Why; so it can / so they can; deciduous, coniferous, hibernate, survive",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "revision",
      "memory",
      "unit 1",
      "unit 2",
      "Lesson"
    ],
    "learningObjectives": [
      "Say the key Unit 1 and Unit 2 sentences from memory",
      "Say six irregular past verbs with their gestures",
      "Use so it can / so they can and Who, Where, Why questions"
    ],
    "teacherInstructions": "Run the 7 steps on the smartboard in 25 minutes: goals (2), Unit 1 vanishing sentences (5), Unit 1 Word Gym (4), Unit 2 vanishing sentences (5), Unit 2 Word Gym (4), Memory Boss Battle (4), goals and scores (1). Press Say it, then Hide more; pupils say the sentence again each time. Use the Teacher button for tips. Next lesson: worksheet and Class Store.",
    "studentInstructions": "Say it, hide it, say it from memory!",
    "route": "unit12-revision-g4/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Grade 4 Revision",
    "vocabulary": {
      "core": [
        "freeze",
        "journey",
        "visualize",
        "predator",
        "deciduous",
        "coniferous",
        "hibernate",
        "survive"
      ],
      "supporting": [
        "built",
        "fell",
        "gave",
        "grew",
        "hit",
        "paid"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "Past simple / so it can / Who-Where-Why",
      "formula": "Can I play? Great job! My favourite game was Yut Nori because it is fun.",
      "formulas": [
        "Welcome to my game.",
        "Throw the sticks. Move your piece."
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎮",
    "formula": "Can I play? Great job!",
    "url": "unit2-g3-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #581c87 55%, #fde047 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 5,
    "sectionOrder": 35
  },
  {
    "id": "week-song-g4",
    "title": "🎵 Week Song: Learn, Move, Sing (Grade 4)",
    "description": "The song of the week for Grade 4 on the smartboard. The video plays on the board; the main words get an action; the chorus is learned line by line (listen, echo, hide words); the lyrics follow the video (hand or auto after a one-time sync); and four teams sing in a team show with stars. The teacher pastes the lyrics once; they stay in that browser only and are not stored in the project.",
    "type": "song",
    "category": "Literature & Stories",
    "categoryLabel": "🎵 Song of the Week",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 4A",
      "Class 4B"
    ],
    "duration": 35,
    "durationText": "2 to 4 × 35 min",
    "estimatedMinutes": 35,
    "xp": 20,
    "skills": [
      "Speaking",
      "Listening",
      "Pronunciation"
    ],
    "topic": "Song of the week: learn, move, sing",
    "topics": [
      "Song of the week",
      "Pronunciation and rhythm",
      "Action words"
    ],
    "languageFocus": "Singing and saying a chorus with clear words and steady rhythm; action words.",
    "activityMode": "Whole class, one smartboard",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Practise",
    "tags": [
      "song",
      "video",
      "speaking",
      "smartboard",
      "week song",
      "Song",
      "Unit 2"
    ],
    "learningObjectives": [
      "Say the lines of the chorus clearly",
      "Do the actions for the main words",
      "Sing the chorus with a team"
    ],
    "teacherInstructions": "First time only: press the gear, paste the lyrics (put [Chorus] style headings before each part) and choose the parts to teach. Then use the four steps: Move, Learn, Sing, Show. In Sing, press Sync it once and tap Space when each line starts; after that the lyrics follow the video by themselves. The lyrics stay on this computer only.",
    "studentInstructions": "Watch, move, learn the lines, and sing with your team!",
    "route": "week-song-g4/index.html",
    "url": "week-song-g4/index.html",
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 2 Lessons (Grade 4)",
    "thumbnailIcon": "🎵",
    "status": "active",
    "gradient": "linear-gradient(135deg, #060911 0%, #831843 55%, #f59e0b 100%)",
    "unit": 2,
    "track": "English",
    "lessonOrder": 31,
    "sectionOrder": 37
  },
  {
    "id": "good-ideas-lab",
    "aliases": [
      "inventors-odyssey",
      "my-good-ideas-lab",
      "the-inventors-odyssey",
      "ideas-lab"
    ],
    "title": "💡 The Inventor’s Odyssey: My Good Ideas Lab",
    "description": "High-engagement 4-stage interactive design thinking adventure (Global Readings pp. 18–21). Solve the rolling pencil physics puzzle with 6-sided hexagons, match nature's biomimicry secrets, test Leonardo da Vinci's parachute canopy prototype, and iterate Karl Benz's motorcar to unlock the Master Inventor Diploma!",
    "type": "lesson",
    "category": "Engineering & Inventions",
    "categoryLabel": "💡 Design Thinking & Inventions",
    "level": "A1 / A2",
    "cefrLevel": "A1–A2",
    "age": "Ages 7–12",
    "ageGroup": "7-12",
    "grade": "Grade 3–5",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5"
    ],
    "duration": 30,
    "durationText": "30 min",
    "estimatedMinutes": 30,
    "xp": 150,
    "skills": [
      "Design Thinking Cycle",
      "Biomimicry Innovation",
      "Problem & Solution Vocabulary",
      "Prototype Testing",
      "Iterative Engineering"
    ],
    "topic": "Problem Solving, Biomimicry, Prototyping & Iteration",
    "topics": [
      "Problems & Solutions",
      "Biomimicry in Nature",
      "Shapes (Hexagon)",
      "Aviation (Parachute)",
      "Engineering Iteration"
    ],
    "languageFocus": "Target Vocabulary: problem, solution, hexagon, parachute, improve. 'When you have a problem, look for a solution!' 'Don't give up! Try again and improve.'",
    "activityMode": "Interactive Multi-Stage Lab / Classroom Smart Board Challenge",
    "interactionType": "Canvas Physics Simulation, Biomimicry Matcher, Canopy Drag Tester, Iteration Engine, Printable Diploma",
    "difficulty": "Grade 3–5 (A1–A2)",
    "tags": [
      "inventions",
      "design-thinking",
      "biomimicry",
      "clil",
      "stem",
      "problem-solving",
      "hexagon",
      "parachute",
      "improve",
      "edison",
      "leonardo",
      "benz",
      "Lesson",
      "Unit 1"
    ],
    "learningObjectives": [
      "Identify and use the 5 core target words: problem, solution, hexagon, parachute, improve",
      "Apply the Design Thinking cycle: identify a problem, design a prototype, test, and iterate",
      "Understand biomimicry principles by connecting natural adaptations (burrs, kingfishers) to human engineering (Velcro, bullet trains)",
      "Explore historical inventors (Thomas Edison, Leonardo da Vinci, Karl Benz) and model resilient growth mindsets ('Try again... and again!')",
      "Create and print a personal Good Ideas Card proposing a creative solution to an everyday problem"
    ],
    "teacherInstructions": "Launch on classroom Smart Board or assign individually. Guide students through Quest 1 (Pencil shape & Biomimicry), Quest 2 (Leonardo's canopy drop test), and Quest 3 (Karl Benz's 3-step iteration loop). Students enter their name on the final screen to print their Master Inventor Diploma & Good Ideas Card.",
    "studentInstructions": "Enter the Good Ideas Lab! Solve the rolling pencil puzzle, match nature's secrets, test Leonardo's parachute, and upgrade Karl Benz's motorcar to collect all 5 vocabulary badges!",
    "route": "good-ideas-lab/index.html",
    "featured": true,
    "thumbnailIcon": "💡",
    "gradient": "linear-gradient(135deg, #0d1527 0%, #1e1b4b 50%, #f59e0b 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"ideasGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#0d1527\"/>\n          <stop offset=\"50%\" stop-color=\"#1e1b4b\"/>\n          <stop offset=\"100%\" stop-color=\"#f59e0b\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#ideasGrad)\"/>\n      <circle cx=\"100\" cy=\"70\" r=\"44\" fill=\"#f59e0b\" opacity=\"0.25\"/>\n      <circle cx=\"100\" cy=\"70\" r=\"28\" fill=\"#38bdf8\" opacity=\"0.6\"/>\n      <text x=\"100\" y=\"80\" font-size=\"36\" text-anchor=\"middle\">💡</text>\n    </svg>",
    "categoryGroup": "Design Thinking & Biomimicry",
    "vocabulary": {
      "core": [
        "problem",
        "solution",
        "hexagon",
        "parachute",
        "improve"
      ],
      "supporting": [
        "biomimicry",
        "inventor",
        "prototype",
        "iterate",
        "canopy"
      ],
      "phonics": [
        "/h/ in hexagon",
        "/pr/ in problem",
        "/ch/ in parachute"
      ]
    },
    "grammar": {
      "focusPattern": "When you have a [problem], look for a [solution]!",
      "formula": "People need [solution] when they have a [problem]. Karl Benz improved the motorcar by adding [gear].",
      "formulas": [
        "When + Subject + Verb, Imperative + Object",
        "Subject + can improve + Object + by + Gerund"
      ]
    },
    "clilDomain": "Engineering Design Process & Biomimicry",
    "clilTheme": "Engineering Design Process & Biomimicry",
    "status": "active",
    "trackId": "track-2",
    "trackTitle": "🛠️ Applied STEM & Creative Engineering",
    "formula": "People need [solution] when they have a [problem]. Karl Benz improved the motorcar by adding [gear].",
    "url": "good-ideas-lab/index.html",
    "worksheetUrl": null,
    "worksheetRoute": null,
    "unit": 1,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 38
  },
  {
    "id": "inventor-lab",
    "title": "Inventor Lab: What Does It Take to Be an Inventor?",
    "description": "Interactive classroom ESL lesson based on Global Readings Unit 1. Students become junior inventors, investigate a mystery room with clickable hotspots, practice See/Think/Wonder, read Clara Doodle's story with evidence highlighting, test inventor mindsets, and engineer their own invention.",
    "type": "lesson",
    "category": "Engineering & Inventions",
    "categoryLabel": "🗣️ Speaking Games",
    "level": "A1+",
    "cefrLevel": "A1+/A2",
    "age": "Ages 8–12",
    "ageGroup": "8-12",
    "grade": "Grades 3–6",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5",
      "Grade 6"
    ],
    "duration": 50,
    "durationText": "45–50 min",
    "estimatedMinutes": 50,
    "xp": 150,
    "skills": [
      "Speaking",
      "Reading",
      "Vocabulary",
      "Prediction",
      "Critical Thinking",
      "Reasoning"
    ],
    "topic": "Invention, Problem Solving & Clara Doodle",
    "topics": [
      "Invention History",
      "Character Traits of Inventors",
      "Classroom Debate"
    ],
    "languageFocus": "I see..., I think..., Maybe..., I think [X] because [Y], It can [verb], It helps [noun]",
    "activityMode": "Interactive Whole Group / Team Lab",
    "interactionType": "Interactive Smartboard Lesson with Dual-Team Scoreboard & Studio Builder",
    "difficulty": "Scaffolded (A1+ to A2)",
    "tags": [
      "inventor",
      "reading",
      "speaking",
      "global-readings",
      "clara-doodle",
      "see-think-wonder",
      "problem-solving",
      "stem",
      "Lesson",
      "Unit 1"
    ],
    "learningObjectives": [
      "Examine what traits and habits define great historical inventors (curiosity, perseverance, creativity)",
      "Express opinions and agree/disagree politely about which inventions changed the world most",
      "Match everyday problems with inventive mechanical solutions",
      "Draft a personal inventor profile card specifying a target invention"
    ],
    "teacherInstructions": "Launch on the smartboard for whole-class engagement. Use the dual-team scoreboard to reward speaking participation. Guide students to discover the core concept: inventors make changes and try again!",
    "studentInstructions": "Welcome to the Inventor Lab! Inspect clues, help Clara Doodle test her inventions, and design your own machine!",
    "route": "inventor-lab/index.html",
    "worksheet": "inventor-lab/worksheet.html",
    "worksheetRoute": "inventor-lab/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"invThumbBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#0b1329\"/>\n            <stop offset=\"100%\" stop-color=\"#152754\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#invThumbBg)\"/>\n        <rect x=\"15\" y=\"15\" width=\"170\" height=\"110\" rx=\"12\" fill=\"#132247\" stroke=\"#06b6d4\" stroke-width=\"2\" stroke-dasharray=\"5,3\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"26\" fill=\"#06b6d4\" opacity=\"0.2\"/>\n        <text x=\"100\" y=\"66\" font-size=\"34\" text-anchor=\"middle\">💡</text>\n        <rect x=\"25\" y=\"90\" width=\"150\" height=\"22\" rx=\"11\" fill=\"#f59e0b\"/>\n        <text x=\"100\" y=\"105\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"10\" fill=\"#0b1329\" text-anchor=\"middle\" letter-spacing=\"0.5\">INVENTOR LAB ⚙️</text>\n      </svg>",
    "categoryGroup": "Inventor Workshop",
    "vocabulary": {
      "core": [
        "inventor",
        "curiosity",
        "laboratory",
        "gadget",
        "create",
        "experiment"
      ],
      "supporting": [
        "persistence",
        "patent",
        "innovation",
        "discovery",
        "tinker"
      ],
      "phonics": [
        "/l/ in laboratory",
        "/k/ in curiosity"
      ]
    },
    "grammar": {
      "focusPattern": "To be an inventor, you must be [adjective] and [verb]",
      "formula": "To be an inventor, you must be curious, observe problems, and never give up.",
      "formulas": [
        "Modal of Obligation: You must / need to + Base Verb",
        "Opinion: In my opinion, [Invention] is the most important because..."
      ]
    },
    "clilDomain": "Traits of Innovators & Growth Mindset",
    "clilTheme": "Traits of Innovators & Growth Mindset",
    "status": "active",
    "trackId": "track-2",
    "trackTitle": "🛠️ Applied STEM & Creative Engineering",
    "thumbnailIcon": "⚙️",
    "formula": "To be an inventor, you must be curious, observe problems, and never give up.",
    "url": "inventor-lab/index.html",
    "worksheetUrl": "inventor-lab/worksheet.html",
    "unit": 1,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 39
  },
  {
    "id": "clara-inventor",
    "title": "Clara's Inventor Mystery & The Inventor Challenge",
    "description": "Two energetic, interactive 35-minute ESL lessons based on Global Readings 2 (pp. 10–17). Lesson 1 explores Clara's workshop, 5 bizarre inventions, 6 reading detective missions, and 4-Corners True/False. Lesson 2 teaches SEQUENCE (First, Second, Third, Last), the Human Tablet game, and the 4-Stage Inventor Process.",
    "type": "lesson",
    "category": "Engineering & Inventions",
    "categoryLabel": "🗣️ Speaking Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 8–12",
    "ageGroup": "8-12",
    "grade": "Grades 3–6",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5",
      "Grade 6"
    ],
    "duration": 70,
    "durationText": "2 × 35 min",
    "estimatedMinutes": 70,
    "xp": 250,
    "skills": [
      "Reading",
      "Speaking",
      "Vocabulary",
      "Sequencing",
      "Deduction",
      "Phonics"
    ],
    "topic": "Inventions, Sequence & Problem Solving",
    "topics": [
      "After-School Inventions",
      "Growth Mindset",
      "Household Solutions"
    ],
    "languageFocus": "First, Second, Third, Last, It can [verb], This invention is for [noun], What does it do?",
    "activityMode": "Interactive Whole Group / Pair Investigation / Kinesthetic 4-Corners",
    "interactionType": "Interactive Game-Based Lessons with Dual-Team Scoreboard, Tablet Simulator & Pitch Stage",
    "difficulty": "Scaffolded (A1+ to Hard Mode)",
    "tags": [
      "clara-doodle",
      "inventions",
      "sequence",
      "first-second-third-last",
      "reading-detective",
      "four-corners",
      "phonics-cl",
      "stem",
      "Lesson",
      "Unit 1"
    ],
    "learningObjectives": [
      "Read and comprehend Clara's After-School Inventor Workshop storyline (Global Readings 2 Unit 1)",
      "Identify Clara's quirky inventions: pen umbrella, special mirror, smart eraser, clean-up machine",
      "Sequence Clara's inventing workflow: idea -> sketch -> assemble -> test -> fix",
      "Design a custom quirky invention to solve a humorous household challenge"
    ],
    "teacherInstructions": "Launch on the smartboard for whole-class engagement. Switch between Lesson 1 (35m) and Lesson 2 (35m) using the top HUD tabs. Utilize the dual-team scoreboard and printable companion worksheet.",
    "studentInstructions": "Join Clara Doodle's workshop! Crack 6 reading mysteries, test the Human Tablet, arrange the 4-stage sequence, and build your own wacky invention!",
    "route": "clara-inventor/index.html",
    "worksheet": "clara-inventor/worksheet.html",
    "worksheetRoute": "clara-inventor/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"claraThumbBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#0a1124\"/>\n            <stop offset=\"100%\" stop-color=\"#1e293b\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#claraThumbBg)\"/>\n        <rect x=\"15\" y=\"15\" width=\"170\" height=\"110\" rx=\"12\" fill=\"#0f1c38\" stroke=\"#38bdf8\" stroke-width=\"2.5\" stroke-dasharray=\"5,3\"/>\n        <circle cx=\"70\" cy=\"52\" r=\"22\" fill=\"#38bdf8\" opacity=\"0.2\"/>\n        <text x=\"70\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">💡</text>\n        <circle cx=\"130\" cy=\"52\" r=\"22\" fill=\"#fbbf24\" opacity=\"0.2\"/>\n        <text x=\"130\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">📱</text>\n        <rect x=\"25\" y=\"90\" width=\"150\" height=\"22\" rx=\"11\" fill=\"#38bdf8\"/>\n        <text x=\"100\" y=\"105\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"9\" fill=\"#041226\" text-anchor=\"middle\" letter-spacing=\"0.5\">CLARA'S INVENTOR MYSTERY 🚀</text>\n      </svg>",
    "categoryGroup": "After-School Inventions",
    "vocabulary": {
      "core": [
        "mess",
        "machine",
        "mirror",
        "umbrella",
        "change",
        "try again"
      ],
      "supporting": [
        "workshop",
        "tidy",
        "doodle",
        "special",
        "gadget"
      ],
      "phonics": [
        "/m/ in mess",
        "/m/ in mirror",
        "/ch/ in change"
      ]
    },
    "grammar": {
      "focusPattern": "When Clara has an idea, she makes a [plan]",
      "formula": "When Clara has an idea, she makes a sketch and tests it in her workshop.",
      "formulas": [
        "Zero Conditional: When + Subject + Present Simple, Subject + Present Simple",
        "Clara used her [Invention] to + Base Verb"
      ]
    },
    "clilDomain": "Household Engineering & Practical Inventions",
    "clilTheme": "Household Engineering & Practical Inventions",
    "status": "active",
    "trackId": "track-2",
    "trackTitle": "🛠️ Applied STEM & Creative Engineering",
    "thumbnailIcon": "💡",
    "formula": "When Clara has an idea, she makes a sketch and tests it in her workshop.",
    "url": "clara-inventor/index.html",
    "worksheetUrl": "clara-inventor/worksheet.html",
    "unit": 1,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 40
  },
  {
    "id": "inventor-forge",
    "aliases": [
      "inventors-forge",
      "rpg-invention-lab",
      "forge-game",
      "apprentice-quest"
    ],
    "title": "🛠️ Inventor's Forge: The Apprentice Quest",
    "description": "Playable classroom RPG loop. Reconnect historical inventor relics, craft prototypes with the 'Try Again' buff, fuse modern relics in the forge, and deliver a 60-second invention pitch!",
    "type": "lesson",
    "category": "Engineering & Inventions",
    "categoryLabel": "🛠️ CLIL & Inventions",
    "level": "A1 / A2",
    "cefrLevel": "A1+",
    "age": "Ages 7–11",
    "ageGroup": "7-11",
    "grade": "Grade 3–5",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Invention Vocabulary",
      "Infinitive of Purpose (to + verb)",
      "Compound Problem Solving",
      "60-Second Timed Pitching"
    ],
    "topic": "Inventors, Engineering Design Loop & Creative Pitches",
    "languageFocus": "People invented [item] to [verb]. My invention solves [problem] by [mechanic].",
    "route": "inventor-forge/index.html",
    "worksheet": "inventor-forge/worksheet.html",
    "worksheetRoute": "inventor-forge/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🛠️",
    "gradient": "linear-gradient(135deg, #070b14 0%, #1e1b4b 50%, #f59e0b 100%)",
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"forgeThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#070b14\"/>\n          <stop offset=\"50%\" stop-color=\"#1e1b4b\"/>\n          <stop offset=\"100%\" stop-color=\"#f59e0b\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#forgeThumbGrad)\"/>\n      <circle cx=\"100\" cy=\"55\" r=\"28\" fill=\"#38bdf8\" opacity=\"0.25\"/>\n      <text x=\"100\" y=\"66\" font-size=\"34\" text-anchor=\"middle\">🛠️</text>\n      <rect x=\"18\" y=\"104\" width=\"164\" height=\"22\" rx=\"11\" fill=\"#f59e0b\"/>\n      <text x=\"100\" y=\"119\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"8.5\" fill=\"#070b14\" text-anchor=\"middle\" letter-spacing=\"0.5\">INVENTOR'S FORGE ⚡</text>\n    </svg>",
    "categoryGroup": "Historical Relics & Prototyping",
    "learningObjectives": [
      "Identify historical inventions and their inventors (Karl Benz, Bell, Edison, Wright Brothers)",
      "Formulate purpose statements using the infinitive of purpose (to + verb)",
      "Engage in iterative engineering: retest broken components to earn the Try Again buff",
      "Synthesize and pitch a novel dual-relic invention using a structured 60-second elevator pitch framework"
    ],
    "vocabulary": {
      "core": [
        "gear",
        "spring",
        "patent",
        "prototype",
        "forge",
        "invent"
      ],
      "supporting": [
        "blueprint",
        "assembly",
        "relic",
        "fuse",
        "iteration"
      ],
      "phonics": [
        "/pr/ in prototype",
        "/sp/ in spring"
      ]
    },
    "grammar": {
      "focusPattern": "People invented [item] to [verb]",
      "formula": "People invented [item] to [verb]. My invention solves [problem] by [gerund].",
      "formulas": [
        "Subject + invented + Object + to + Base Verb",
        "My invention solves [problem] by [gerund/action]"
      ]
    },
    "topics": [
      "Inventions & Engineering",
      "Design Thinking",
      "Timed Oral Pitching"
    ],
    "clilDomain": "Mechanical Prototyping & Pitching",
    "clilTheme": "Mechanical Prototyping & Pitching",
    "status": "active",
    "trackId": "track-2",
    "trackTitle": "🛠️ Applied STEM & Creative Engineering",
    "formula": "People invented [item] to [verb]. My invention solves [problem] by [gerund].",
    "url": "inventor-forge/index.html",
    "worksheetUrl": "inventor-forge/worksheet.html",
    "unit": 1,
    "track": "Science",
    "lessonOrder": 4,
    "tags": [
      "Lesson",
      "Unit 1"
    ],
    "sectionOrder": 41
  },
  {
    "id": "brain-quit",
    "title": "🧠 The Day Your Brain Quit! — Can You Save Your Brain?",
    "description": "Premium 10-screen interactive reading & skimming adventure for Grade 4 (A1–A1+) based on Unit 1 p17 RG2 ('How Your Brain Learns'). Students receive an urgent letter from their tired brain, race against a 30-second skimming clock, unlock 4 sci-fi doors, gather evidence on the detective corkboard, fill out the Brain's Job Application, test life without a brain, and record their speech to save their brain!",
    "type": "lesson",
    "category": "CLIL & Science",
    "categoryLabel": "📖 Reading & Stories",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 100,
    "skills": [
      "Reading",
      "Speaking",
      "Vocabulary",
      "Critical Thinking"
    ],
    "topic": "Reading – Skimming & The Human Brain",
    "topics": [
      "Brain Metabolism",
      "Reading Comprehension & Skimming",
      "Wellness & Rest"
    ],
    "languageFocus": "Skimming rules (title, pictures, important words), Can / Can't, Function verbs (think, learn, remember, imagine), Body & mind vocabulary",
    "activityMode": "Whole Class Smart Board Interactive / Team Detective Challenge",
    "interactionType": "30-Second Timed Skimming Challenge, 4 Sci-Fi Doors, Interactive Evidence Board, Brain Job Application Form, Humorous Reaction Comics, Microphone Voice Recorder",
    "difficulty": "Grade 4 A1–A1+",
    "tags": [
      "brain",
      "brain-quit",
      "skimming",
      "reading",
      "grade-4",
      "unit-1",
      "rg2",
      "detective",
      "memory",
      "learning",
      "Lesson",
      "Unit 1"
    ],
    "learningObjectives": [
      "Apply rapid skimming and scanning strategies to retrieve key factual information from text",
      "Explain the energetic needs of the human brain (oxygen, glucose, 20% resting metabolic energy)",
      "Identify the consequences of mental fatigue and effective brain recovery strategies (sleep, hydration, nutrition)",
      "Construct cause-and-effect sentences describing brain functioning"
    ],
    "teacherInstructions": "Project on Smart Board. Guide student detectives through the 10-screen mission: urgent letter, 30s skimming countdown, four doors check, evidence board, job application, humorous comic test, and voice speech recording.",
    "studentInstructions": "Your brain is tired and wants to quit! Use your detective eyes to skim the textbook page in 30 seconds, collect 5 evidence clues, and convince your brain to stay!",
    "route": "brain/index.html",
    "worksheet": "brain/worksheets.html",
    "worksheetRoute": "brain/worksheets.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"bqGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#1e1b4b\"/>\n          <stop offset=\"50%\" stop-color=\"#312e81\"/>\n          <stop offset=\"100%\" stop-color=\"#0f172a\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#bqGrad)\"/>\n      <circle cx=\"100\" cy=\"55\" r=\"32\" fill=\"#ec4899\" opacity=\"0.25\"/>\n      <circle cx=\"100\" cy=\"55\" r=\"24\" fill=\"#f472b6\"/>\n      <path d=\"M 88 50 Q 100 42 112 50 Q 100 62 88 50\" fill=\"none\" stroke=\"#be185d\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>\n      <circle cx=\"94\" cy=\"53\" r=\"3\" fill=\"#0f172a\"/>\n      <circle cx=\"106\" cy=\"53\" r=\"3\" fill=\"#0f172a\"/>\n      <circle cx=\"130\" cy=\"40\" r=\"14\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"3\"/>\n      <line x1=\"140\" y1=\"50\" x2=\"152\" y2=\"62\" stroke=\"#d97706\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n      <rect x=\"14\" y=\"94\" width=\"172\" height=\"26\" rx=\"13\" fill=\"#ec4899\"/>\n      <text x=\"100\" y=\"111\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"10\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">THE DAY YOUR BRAIN QUIT! 🧠</text>\n    </svg>",
    "categoryGroup": "Neuroscience & Health",
    "vocabulary": {
      "core": [
        "energy",
        "fuel",
        "oxygen",
        "glucose",
        "rest",
        "focus"
      ],
      "supporting": [
        "metabolism",
        "fatigue",
        "hydrate",
        "nutrition",
        "recover"
      ],
      "phonics": [
        "/kw/ in quit",
        "/gl/ in glucose"
      ]
    },
    "grammar": {
      "focusPattern": "If your brain doesn't get [Need], it cannot [Function]",
      "formula": "If the brain does not get [glucose/sleep], it cannot focus or learn.",
      "formulas": [
        "If + Present Simple, Modal (can/cannot) + Base Verb",
        "The brain consumes [Percentage] of energy even when resting"
      ]
    },
    "clilDomain": "Brain Metabolism & Active Reading",
    "clilTheme": "Brain Metabolism & Active Reading",
    "status": "active",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "thumbnailIcon": "🧠",
    "formula": "If the brain does not get [glucose/sleep], it cannot focus or learn.",
    "url": "brain/index.html",
    "worksheetUrl": "brain/worksheets.html",
    "unit": 1,
    "track": "English",
    "lessonOrder": 5,
    "sectionOrder": 42
  },
  {
    "id": "brain-explorers",
    "title": "🧠 Brain Explorers: How Your Brain Reads",
    "description": "Interactive CLIL neuro-quest where students map the 4 brain lobes, link neural pathways during reading challenges, and deliver a live teleprompter broadcast on how the brain learns.",
    "type": "lesson",
    "category": "CLIL & Science",
    "categoryLabel": "🧠 CLIL & Neuroscience",
    "level": "A1 / A2",
    "cefrLevel": "A1+",
    "age": "Ages 7–11",
    "ageGroup": "7-11",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 100,
    "skills": [
      "CLIL Human Biology",
      "Reading Comprehension",
      "Speaking & Presentation",
      "Functional Modals (helps us / use to)"
    ],
    "topic": "CLIL Human Biology & Neuroscience",
    "topics": [
      "The Science of Reading",
      "Brain Plasticity",
      "Phonics & Literacy"
    ],
    "languageFocus": "The [lobe] helps us [verb]. We use our [lobe] to [verb]. Reading is a whole-team effort.",
    "activityMode": "Whole Class Smart Board Interactive / Team Neuro-Lab Challenge",
    "interactionType": "Interactive 4-Lobe SVG Map, Sensory Token Connector, 0.3s Reading Circuit Simulation, Habit Battery Charger, Live Speaking Teleprompter",
    "difficulty": "Scaffolded A1 / A2",
    "tags": [
      "brain",
      "brain-explorers",
      "neuroscience",
      "clil",
      "stem",
      "teleprompter",
      "reading-relay",
      "speaking",
      "Lesson",
      "Unit 1"
    ],
    "learningObjectives": [
      "Trace the neurological pathway of reading: eyes -> visual cortex -> phonological processor -> meaning",
      "Differentiate how the brain decodes graphemes into phonemes and blends them into words",
      "Explain why regular reading practice strengthens neural pathways (neuroplasticity)",
      "Complete phonemic awareness and sound-to-symbol matching puzzles"
    ],
    "teacherInstructions": "Project on Smart Board. Guide student cadets through 4 interactive phases: 4-Lobe Anatomical Mapping, 0.3-Second Reading Teamwork Relay, Brain Battery Habit Balancer, and the capstone Live Teleprompter News Broadcast.",
    "studentInstructions": "Embark on an interactive neuro-quest! Map the 4 brain lobes, test the 0.3-second reading relay, power up your brain battery, and step up to the studio teleprompter to broadcast live to the class!",
    "route": "brain-explorers/index.html",
    "worksheet": "brain-explorers/worksheet.html",
    "worksheetRoute": "brain-explorers/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "🧠",
    "gradient": "linear-gradient(135deg, #090d16 0%, #3b0764 50%, #0284c7 100%)",
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"beThumbBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#090d16\"/>\n          <stop offset=\"50%\" stop-color=\"#3b0764\"/>\n          <stop offset=\"100%\" stop-color=\"#0284c7\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#beThumbBg)\"/>\n      <rect x=\"10\" y=\"10\" width=\"180\" height=\"120\" rx=\"12\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.5\" stroke-dasharray=\"4,3\" opacity=\"0.6\"/>\n      <path d=\"M 65 38 C 50 38 40 52 40 68 C 40 82 52 92 68 92 C 75 92 80 88 84 82 C 80 70 80 50 84 42 C 78 39 72 38 65 38 Z\" fill=\"#f59e0b\" opacity=\"0.85\"/>\n      <path d=\"M 86 40 C 96 38 114 38 126 46 C 132 50 134 56 132 64 C 118 64 102 62 86 66 Z\" fill=\"#10b981\" opacity=\"0.85\"/>\n      <path d=\"M 134 66 C 146 72 152 82 148 94 C 144 102 134 104 124 100 C 122 92 122 80 132 68 Z\" fill=\"#ef4444\" opacity=\"0.85\"/>\n      <path d=\"M 86 70 C 102 66 118 68 120 78 C 122 88 114 96 98 98 C 86 98 84 88 86 70 Z\" fill=\"#a855f7\" opacity=\"0.85\"/>\n      <text x=\"100\" y=\"70\" font-size=\"24\" text-anchor=\"middle\">⚡</text>\n      <rect x=\"18\" y=\"106\" width=\"164\" height=\"20\" rx=\"10\" fill=\"#0284c7\"/>\n      <text x=\"100\" y=\"120\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"8.5\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">BRAIN EXPLORERS 🧠</text>\n    </svg>",
    "categoryGroup": "Neuroscience & Reading Science",
    "vocabulary": {
      "core": [
        "pathway",
        "decode",
        "sound",
        "letter",
        "cortex",
        "connection"
      ],
      "supporting": [
        "visual",
        "auditory",
        "neuroplasticity",
        "processor",
        "comprehend"
      ],
      "phonics": [
        "/p/ in pathway",
        "/d/ in decode"
      ]
    },
    "grammar": {
      "focusPattern": "First the eye sees [letters], then the brain decodes [sounds]",
      "formula": "First the visual cortex sees [letters], then the brain decodes [sounds].",
      "formulas": [
        "First + Clause, then + Clause, finally + Clause",
        "The more you read, the stronger your brain connections become"
      ]
    },
    "clilDomain": "Cognitive Linguistics & Neuroplasticity",
    "clilTheme": "Cognitive Linguistics & Neuroplasticity",
    "status": "active",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "formula": "First the visual cortex sees [letters], then the brain decodes [sounds].",
    "url": "brain-explorers/index.html",
    "worksheetUrl": "brain-explorers/worksheet.html",
    "unit": 1,
    "track": "Science",
    "lessonOrder": 6,
    "sectionOrder": 43
  },
  {
    "id": "wizard-of-oz",
    "title": "🌪️ The Wizard of Oz Interactive Stage",
    "description": "Classroom reader's theatre & story quest along the Yellow Brick Road. Help Dorothy, Scarecrow, Tin Man, and Lion solve dilemmas.",
    "category": "Story & Literature",
    "categoryGroup": "The Wizard of Oz",
    "level": "A1+ / A2",
    "cefrLevel": "A1+",
    "age": "Ages 7–11",
    "ageGroup": "7-11",
    "grade": "Grade 3–5",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5"
    ],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 160,
    "skills": [
      "Reading",
      "Speaking",
      "Dialogue Roleplay",
      "Character Needs"
    ],
    "topic": "Classic American Literature, Character Goals & Desires",
    "topics": [
      "Classic American Literature",
      "Character Motivations",
      "Story Sequencing"
    ],
    "languageFocus": "I don't have [noun], but I want to [verb] because [reason].",
    "learningObjectives": [
      "Follow Dorothy along the Yellow Brick Road across 5 story scenes",
      "Identify character needs (brain, heart, courage, home)",
      "Roleplay dialogues between Dorothy, Scarecrow, Tin Man, and Lion"
    ],
    "teacherInstructions": "Assign student character roles. Perform the interactive stage dialogues with choral reading and sound effects.",
    "studentInstructions": "Travel to the Emerald City with Dorothy! Choose lines for your character and help your friends find what they are looking for.",
    "route": "wizard-of-oz/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "🌪️",
    "gradient": "linear-gradient(135deg, #14532d 0%, #15803d 50%, #eab308 100%)",
    "tags": [
      "oz",
      "literature",
      "theatre",
      "wants-to",
      "roleplay",
      "Story"
    ],
    "vocabulary": {
      "core": [
        "tornado",
        "brick road",
        "scarecrow",
        "courage",
        "heart"
      ],
      "supporting": [
        "emerald",
        "slippers",
        "journey",
        "wizard",
        "cunning"
      ]
    },
    "grammar": {
      "focusPattern": "Need / Want to + Verb (The Scarecrow wants to have a brain)",
      "formula": "I don't have [noun], but I want to [verb] because [reason].",
      "formulas": [
        "The Scarecrow wants to have a brain so he can think.",
        "The Tin Woodman needs a warm heart to feel love.",
        "The Cowardly Lion wishes to find true courage."
      ]
    },
    "clilDomain": "Children's Literature & Theatre",
    "clilTheme": "Narrative Journey & Character Values",
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "formula": "I don't have [noun], but I want to [verb] because [reason].",
    "url": "wizard-of-oz/index.html",
    "worksheetUrl": null,
    "type": "story",
    "unit": 0,
    "track": "Reader",
    "lessonOrder": 5,
    "sectionOrder": 45
  },
  {
    "id": "class-reset",
    "title": "🤝 Class Reset & Promise Lesson (Grade 4)",
    "subtitle": "Interactive Classroom Expectations & Kindness Lesson",
    "type": "lesson",
    "track": "Featured",
    "unit": 0,
    "lessonOrder": 6,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "25 min",
    "PlayableURL": "class-reset/index.html",
    "route": "class-reset/index.html",
    "description": "Interactive smartboard lesson for classroom reset, team agreements, and positive behavior promises.",
    "grammarTarget": "I will... / We promise to...",
    "clilTopic": "Social-Emotional Learning & Classroom Community",
    "tags": [
      "Grade 4",
      "Lesson",
      "Classroom"
    ],
    "sectionOrder": 46
  },
  {
    "id": "creature-cafe",
    "aliases": [
      "creature-cafe",
      "mythical-cafe",
      "likes-dislikes",
      "mythical-creatures-cafe"
    ],
    "title": "🧁 Creature Café: Mythical Likes & Dislikes",
    "description": "5-Layer EdTech CLIL & ESL arcade module (Grade 3–4 | CEFR A1+ | 200 XP). Phase 1: Menu Scanner inspecting 5 legendary creatures and their taste/activity preferences with 65% full-bleed 3D cards; Phase 2: Café Kitchen Workbench with interactive treat serving, target sentence slots, stamp slam feedback, and soft-wobble hints; Phase 3: Live Café Review Teleprompter with real-time word-by-word karaoke highlighting and printable A4 Café Menu & Review Log.",
    "type": "lesson",
    "category": "Language & Quests",
    "categoryLabel": "🧁 Mythical Likes & Dislikes",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 7–10",
    "ageGroup": "7-10",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 200,
    "skills": [
      "Likes & Dislikes Sentence Construction",
      "Food & Treat Vocabulary",
      "Mythical Creature Trait Association",
      "Interactive Kitchen Workbench Order Serving",
      "3-Sentence Oral Teleprompter Presentation"
    ],
    "topic": "Food Preferences, Likes & Dislikes, Hobbies",
    "topics": [
      "Food & Drink",
      "Likes & Dislikes",
      "Mythical Creatures",
      "Hobbies & Actions",
      "Speaking & Presentation"
    ],
    "languageFocus": "Positive: [Creature] likes [Item / Verb-ing]. Negative: [Creature] doesn't like [Item / Verb-ing]. Question: What does it like?",
    "activityMode": "3-Phase Interactive CLIL Café & Teleprompter Studio",
    "interactionType": "65% Full-Bleed 3D Cards, Kitchen Workbench Order Matching, Rubber Stamp Impact, Live Word-by-Word Karaoke Teleprompter, A4 Printable Field Dossier",
    "difficulty": "Grade 3–4 (A1+)",
    "tags": [
      "creature-cafe",
      "likes-dislikes",
      "food",
      "creatures",
      "clil",
      "speaking",
      "speech-teleprompter",
      "audio-synthesis",
      "Lesson"
    ],
    "learningObjectives": [
      "Express creature food and hobby preferences using 'likes' and 'doesn't like'.",
      "Ask and answer: 'What does [creature] like?'",
      "Serve correct items in the kitchen workbench based on sensory clues.",
      "Deliver a 3-sentence speaking review using the live teleprompter."
    ],
    "teacherInstructions": "Guide students through the 3-phase arc: 1. Menu Scanner (explore the 5 creatures and listen to their preferences), 2. Kitchen Workbench (serve the right food tokens to earn XP and boost customer happiness), 3. Live Teleprompter (deliver a 3-sentence customer review and complete the companion worksheet).",
    "studentInstructions": "Welcome to Creature Café! Explore the menu to learn what dragons, mermaids, and yetis love to eat. Serve their orders in the kitchen and read your review on the live teleprompter!",
    "route": "creature-cafe/index.html",
    "worksheetRoute": "creature-cafe/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🧁",
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 50%, #0284c7 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"cafeThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#060911\"/>\n          <stop offset=\"50%\" stop-color=\"#0c4a6e\"/>\n          <stop offset=\"100%\" stop-color=\"#0284c7\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#cafeThumbGrad)\"/>\n      <circle cx=\"100\" cy=\"70\" r=\"42\" fill=\"rgba(56, 189, 248, 0.2)\" stroke=\"#38bdf8\" stroke-width=\"2\" stroke-dasharray=\"4 3\"/>\n      <text x=\"100\" y=\"82\" font-size=\"48\" text-anchor=\"middle\">🧁</text>\n    </svg>",
    "categoryGroup": "Language & Quests",
    "vocabulary": {
      "core": [
        "spicy peppers",
        "sweet honey",
        "cold ice berries",
        "golden nuts",
        "crunchy crystals"
      ],
      "supporting": [
        "flying",
        "swimming",
        "sleeping",
        "roaring"
      ],
      "phonics": [
        "/p/ in peppers",
        "/h/ in honey",
        "/b/ in berries"
      ]
    },
    "grammar": {
      "focusPattern": "[Creature] likes [Item] / It doesn't like [Item]",
      "formula": "[Creature] likes [Item / Verb-ing]. It doesn't like [Item / Verb-ing].",
      "formulas": [
        "Ember Dragon likes spicy peppers.",
        "Coral Mermaid doesn't like spicy peppers.",
        "Thunder Yeti likes cold ice berries."
      ]
    },
    "clilDomain": "Mythical Preferences & Diets",
    "clilTheme": "Food, Flavors & Hobbies",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "trackOrder": 5,
    "formula": "[Creature] likes [Item / Verb-ing]. It doesn't like [Item / Verb-ing].",
    "status": "active",
    "worksheetUrl": "creature-cafe/worksheet.html",
    "url": "creature-cafe/index.html",
    "unit": 0,
    "track": "English",
    "lessonOrder": 15,
    "sectionOrder": 47
  },
  {
    "id": "dino-expedition",
    "aliases": [
      "dino-expedition",
      "prehistoric-habitats",
      "dino-habitats",
      "paleo-expedition"
    ],
    "title": "🦖 Dino Expedition: Prehistoric Habitats",
    "description": "High-craft 3-phase CLIL & ESL paleontology expedition (CEFR A1+ | 150 XP). Phase 1: 3D Discovery Radar with 360° flip cards and authentic 3D raster fossils; Phase 2: Tactile Adaptation Workbench with comparative syntax engine, energy gauge, and rubber stamp slam; Phase 3: Live Karaoke Teleprompter broadcast studio with speech synthesis and A4 Field Passport.",
    "type": "lesson",
    "category": "CLIL & Science",
    "categoryLabel": "🦖 Prehistoric Habitats & Comparatives",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 8–11",
    "ageGroup": "8–11",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "3D Prehistoric Fossil Scanning",
      "Comparative Adjective Formulation (-er than)",
      "CLIL Diet & Habitat Classification (Carnivore vs. Herbivore)",
      "Survival Feature Mechanics & Rubber Stamp Verification",
      "3-Sentence Oral Teleprompter Broadcast"
    ],
    "topic": "Dinosaurs, Habitats, Diets & Comparative Adjectives",
    "topics": [
      "Paleontology",
      "Comparative Adjectives",
      "Habitats",
      "Animal Adaptations",
      "Herbivore vs Carnivore"
    ],
    "languageFocus": "Comparative Adjectives: [Dino A] was [bigger / faster / heavier] than [Dino B]. Habitat & Diet: It lived in the [habitat] to find [food/plants].",
    "activityMode": "3-Phase Interactive CLIL Arcade & Teleprompter Studio",
    "interactionType": "3D Radar Flip Cards, Tactile Adaptation Workbench, Dynamic Energy Reactor, Rubber Stamp Slam, Live Karaoke Teleprompter, A4 Printable Field Passport",
    "difficulty": "Grade 3–4 (A1+)",
    "tags": [
      "dino-expedition",
      "dinosaurs",
      "comparatives",
      "habitats",
      "clil",
      "science",
      "paleontology",
      "speech-teleprompter",
      "audio-synthesis",
      "Lesson"
    ],
    "learningObjectives": [
      "Compare physical dinosaur traits using comparative adjectives (bigger, faster, heavier).",
      "Classify prehistoric creatures by diet and environmental habitat requirements.",
      "Deliver a 3-part oral paleontologist field report via the live teleprompter."
    ],
    "teacherInstructions": "Guide students through the 3-phase arc: 1. Discovery Radar (flip 3D fossil cards to inspect height, weight, and habitat), 2. Tactile Workbench (build comparative sentences and slam the rubber stamp to fill energy to 100%), 3. Live Teleprompter (deliver 3-sentence broadcast with audio accompaniment and print the A4 Field Passport).",
    "studentInstructions": "Enter the Prehistoric Dino Expedition! Scan all 6 fossil specimens, master comparative sentences at the workbench, and deliver your live teleprompter field debrief to earn your Senior Paleontologist Diploma!",
    "route": "dino-expedition/index.html",
    "worksheetRoute": "dino-expedition/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🦖",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e1b4b 50%, #059669 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"dinoExpThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#060911\"/>\n          <stop offset=\"50%\" stop-color=\"#064e3b\"/>\n          <stop offset=\"100%\" stop-color=\"#10b981\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#dinoExpThumbGrad)\"/>\n      <circle cx=\"100\" cy=\"70\" r=\"42\" fill=\"rgba(16, 185, 129, 0.2)\" stroke=\"#10b981\" stroke-width=\"2\" stroke-dasharray=\"4 3\"/>\n      <text x=\"100\" y=\"82\" font-size=\"48\" text-anchor=\"middle\">🦖</text>\n    </svg>",
    "categoryGroup": "Science & Paleontology",
    "vocabulary": {
      "core": [
        "carnivore",
        "herbivore",
        "claws",
        "horns",
        "armor",
        "forest",
        "swamp",
        "plains"
      ],
      "supporting": [
        "heavier",
        "faster",
        "fossil",
        "predator",
        "extinct"
      ],
      "phonics": [
        "/k/ in carnivore",
        "/h/ in herbivore",
        "/kl/ in claws"
      ]
    },
    "grammar": {
      "focusPattern": "[Dino A] was [comparative] than [Dino B] / It lived in [habitat]",
      "formula": "[Dino A] was [bigger / faster / heavier] than [Dino B] / It lived in [habitat] to find [food/plants]",
      "formulas": [
        "T-Rex was faster than Triceratops.",
        "Brachiosaurus was heavier than Stegosaurus.",
        "It lived in the prehistoric forest to find food."
      ]
    },
    "clilDomain": "Paleontology & Animal Biology",
    "clilTheme": "Prehistoric Fauna, Diets & Habitats",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "trackOrder": 3,
    "formula": "[Dino A] was [bigger / faster / heavier] than [Dino B] / It lived in [habitat] to find [food/plants]",
    "status": "active",
    "worksheetUrl": "dino-expedition/worksheet.html",
    "url": "dino-expedition/index.html",
    "unit": 0,
    "track": "Science",
    "lessonOrder": 23,
    "sectionOrder": 48
  },
  {
    "id": "monster-evolution",
    "aliases": [
      "monster-evolution",
      "creature-evolution",
      "evolution-lab",
      "elemental-monsters"
    ],
    "title": "🐉 Monster Evolution: Elemental Growth Cycles",
    "description": "5-Layer EdTech CLIL & ESL arcade module (Grade 3–4 | CEFR A1+ | 180 XP). Phase 1: Specimen Growth Scanner with 3D flip cards inspecting Baby, Growing, and Ultimate elemental stages; Phase 2: Evolution Chamber Workbench with interactive socket docking, comparative stat bars, energy reactor, and rubber stamp slam (STAMP: EVOLVED!); Phase 3: Teleprompter Studio with real-time word-by-word karaoke highlighting and printable A4 Evolution Dossier.",
    "type": "lesson",
    "category": "CLIL & Science",
    "categoryLabel": "🐉 Elemental Biology & Life Cycles",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 8–11",
    "ageGroup": "8–11",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 40,
    "durationText": "40 min",
    "estimatedMinutes": 40,
    "xp": 180,
    "skills": [
      "3D Elemental Specimen Reconnaissance",
      "Life Cycle Progression Stems (Baby to Ultimate)",
      "Physical Purpose Formulas (has wings to fly / has armor to protect)",
      "Evolution Chamber Socket Docking & Rubber Stamp Verification",
      "3-Sentence Oral Teleprompter Broadcast"
    ],
    "topic": "Elemental Biology, Growth Stages & Physical Purpose",
    "topics": [
      "Life Cycles",
      "Evolution",
      "Physical Adaptations",
      "Elemental Habitats",
      "Animals & Biology"
    ],
    "languageFocus": "Growth Cycle: The [creature] grows from a [baby] into an [ultimate] [titan]. Physical Purpose: It has [feature] to [action verb].",
    "activityMode": "3-Phase Interactive CLIL Evolution Lab & Teleprompter Studio",
    "interactionType": "3D Perspective Flip Cards, Socket Docking Target, Growth Energy Reactor, Rubber Stamp Impact, Live Word-by-Word Karaoke Teleprompter, A4 Printable Field Dossier",
    "difficulty": "Grade 3–4 (A1+)",
    "tags": [
      "monster-evolution",
      "creature-evolution",
      "life-cycles",
      "adaptations",
      "clil",
      "science",
      "biology",
      "speech-teleprompter",
      "audio-synthesis",
      "Lesson"
    ],
    "learningObjectives": [
      "Identify the three growth stages of elemental creatures (Baby, Growing, Ultimate).",
      "Formulate life cycle sentences: 'The creature grows from a baby into an ultimate titan.'",
      "Express physical purpose: 'It has wings/armor/fins to fly/protect/swim.'",
      "Broadcast a 3-sentence live field debrief in the teleprompter studio."
    ],
    "teacherInstructions": "Lead cadets through the 3-phase arc: 1. Growth Scanner (flip 3D cards to examine stats and life stages from hatchling to ultimate), 2. Evolution Workbench (dock comparative and purpose traits to charge energy to 100% and slam the stamp), 3. Live Teleprompter (deliver 3-sentence broadcast with audio accompaniment and print the A4 Evolution Dossier).",
    "studentInstructions": "Welcome to the Evolution Lab! Scan 5 elemental species, dock target adaptations in the chamber to trigger evolution, and broadcast your research debrief to earn your Senior Evolutionist Diploma!",
    "route": "monster-evolution/index.html",
    "worksheetRoute": "monster-evolution/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🐉",
    "gradient": "linear-gradient(135deg, #060911 0%, #3b0764 50%, #a855f7 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"monsterEvolThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#060911\"/>\n          <stop offset=\"50%\" stop-color=\"#3b0764\"/>\n          <stop offset=\"100%\" stop-color=\"#a855f7\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#monsterEvolThumbGrad)\"/>\n      <circle cx=\"100\" cy=\"70\" r=\"42\" fill=\"rgba(168, 85, 247, 0.2)\" stroke=\"#a855f7\" stroke-width=\"2\" stroke-dasharray=\"4 3\"/>\n      <text x=\"100\" y=\"82\" font-size=\"48\" text-anchor=\"middle\">🐉</text>\n    </svg>",
    "categoryGroup": "Science & Paleontology",
    "vocabulary": {
      "core": [
        "evolve",
        "baby",
        "growing",
        "ultimate",
        "wings",
        "horns",
        "fins",
        "armor"
      ],
      "supporting": [
        "hatchling",
        "crest",
        "protect",
        "harness",
        "charge"
      ],
      "phonics": [
        "/v/ in evolve",
        "/w/ in wings",
        "/kw/ in aqua"
      ]
    },
    "grammar": {
      "focusPattern": "The [creature] grows into a [titan] / It has [feature] to [action]",
      "formula": "The [creature] grows from a [baby] into a [titan] / It has [feature] to [action]",
      "formulas": [
        "The Emberwing grows from a baby into an ultimate titan.",
        "It has fiery wings to fly above magma peaks.",
        "It has tough bark armor to protect forest life."
      ]
    },
    "clilDomain": "Elemental Biology & Life Cycles",
    "clilTheme": "Growth Stages & Physical Purpose",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "trackOrder": 4,
    "formula": "The [creature] grows from a [baby] into a [titan] / It has [feature] to [action]",
    "status": "active",
    "worksheetUrl": "monster-evolution/worksheet.html",
    "url": "monster-evolution/index.html",
    "unit": 0,
    "track": "Science",
    "lessonOrder": 28,
    "sectionOrder": 49
  },
  {
    "id": "karaoke-stage",
    "title": "🎤 Karaoke Stage: Read It One by One (Grades 3 and 4)",
    "description": "A smartboard reading show. A drum roll picks the next pupil, the model voice reads the lines with a bouncing ball, then the ball follows the pupil at a slow, steady pace while they read into the teacher's microphone. The teacher gives 1, 2 or 3 stars. Hide some or all words for a memory challenge. Packs: Unit 2 readings for both grades (Grade 3: Chuseok and First Harvest; Grade 4: A Year in the Forest and The Swallow's Gift, read in story order), Alice Tea Party role lines (each pupil reads their own role), Grade 4 Unit 1 and Unit 2 revision sentences, Grade 3 songpyeon steps, recipes and treat clues. Optional 👂 Ears (Chrome or Edge): voice recognition moves the ball with the pupil's voice, heard words turn green, missed words orange, and it suggests a star; the teacher decides. No recordings are kept.",
    "type": "song",
    "category": "Literature & Stories",
    "categoryLabel": "🎤 Speaking",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Class 3A",
      "Class 3B",
      "Class 4A",
      "Class 4B"
    ],
    "duration": 15,
    "durationText": "10–20 min",
    "estimatedMinutes": 15,
    "xp": 15,
    "skills": [
      "Speaking",
      "Reading",
      "Pronunciation"
    ],
    "topic": "Reading aloud: the sentences of Units 1 and 2",
    "topics": [
      "Reading aloud",
      "Alice Tea Party",
      "Unit 1 and Unit 2 revision",
      "Chuseok cooking"
    ],
    "languageFocus": "Reading the unit sentences aloud with a clear voice and steady pace.",
    "activityMode": "Whole class, one smartboard, one reader at a time",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Practise",
    "tags": [
      "speaking",
      "reading aloud",
      "karaoke",
      "smartboard",
      "alice",
      "revision",
      "cooking",
      "Song"
    ],
    "learningObjectives": [
      "Read short unit sentences aloud with a clear voice",
      "Follow the words at a steady pace",
      "Say the sentences from memory when words are hidden"
    ],
    "teacherInstructions": "Choose the class (tap pupils who are away), choose a pack, press Start. For each reader: 🔊 Listen (model voice), 🎤 Your turn (the ball moves at the chosen speed; Space moves it word by word), then give 1, 2 or 3 stars (keys 1, 2, 3). 🙈 hides words for a memory challenge. At the end you see everybody's stars; give XP on the Class Board if you like (⭐⭐⭐ +15, ⭐⭐ +10, ⭐ +5).",
    "studentInstructions": "Listen, then read the words when the ball jumps on them. Big, clear voice!",
    "route": "karaoke-stage/index.html",
    "url": "karaoke-stage/index.html",
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Speaking",
    "thumbnailIcon": "🎤",
    "status": "active",
    "gradient": "linear-gradient(135deg, #060911 0%, #78350f 55%, #38bdf8 100%)",
    "unit": 0,
    "track": "English",
    "lessonOrder": 32,
    "sectionOrder": 50
  },
  {
    "id": "games-collection",
    "aliases": [
      "games",
      "hidden-pictures",
      "reveal-games",
      "games-collection"
    ],
    "title": "✦ EasyPeasy & 3D Adventure Park Collection (30 Games)",
    "subtitle": "3D Park Stadiums, Hidden Pictures, Time Train & Live Shows",
    "type": "game",
    "track": "English",
    "unit": 5,
    "gameKind": "team",
    "gameOrder": 3,
    "grade": "Grade 3 & 4",
    "grades": [
      3,
      4
    ],
    "cefr": "A1",
    "duration": "5-15 min",
    "PlayableURL": "games/index.html",
    "route": "games/index.html",
    "description": "Pastel kawaii smartboard games collection! Play 7 Hidden Picture games plus Time Train (Past Simple), choose curriculum packs or build your own in the Studio, and send team points straight to the Class Board.",
    "grammarTarget": "Vocabulary review, Past Simple & speaking",
    "clilTopic": "Classroom Picture & Grammar Games",
    "tags": [
      "Grade 3",
      "Grade 4",
      "Game",
      "Games Collection",
      "Featured"
    ],
    "featured": true,
    "thumbnailIcon": "✦",
    "status": "active",
    "sectionOrder": 50,
    "thumbnail": "games/posters/doors.webp",
    "thumbnailUrl": "games/posters/doors.webp"
  },
  {
    "id": "time-train",
    "aliases": [
      "past-train",
      "past-simple-train",
      "time-train"
    ],
    "title": "🚂 Time Train: Past Simple Journey (Grade 3 Unit 5)",
    "subtitle": "3 Stations · Past Gate, Didn't Bridge (⏪ Rewind), Did Tower + Ancient Egypt Finale",
    "type": "game",
    "track": "English",
    "unit": 5,
    "gameKind": "team",
    "gameOrder": 13,
    "grade": "Grade 3 & 4",
    "grades": [
      3,
      4
    ],
    "cefr": "A1",
    "duration": "8-15 min",
    "PlayableURL": "games/past/index.html",
    "route": "games/past/index.html",
    "thumbnail": "games/posters/time-train.webp",
    "thumbnailUrl": "games/posters/time-train.webp",
    "description": "Board the friendly Time Train with the Owl Conductor! Station 1 (Past Gate): pick the golden past-tense ticket. Station 2 (Didn't Bridge): snap didn't in and watch the verb rewind to base form. Station 3 (Did Tower): build Did…? questions and ride through the time tunnel to Ancient Egypt!",
    "grammarTarget": "Past Simple: regular +ed, irregular (saw/went/was/ran/said/put), didn't + base verb, Did … + base verb?",
    "clilTopic": "History & Time Travel (Unit 5 Let's Go Back!)",
    "tags": [
      "Grade 3",
      "Unit 5",
      "Game",
      "Past Simple",
      "Games Collection",
      "Featured"
    ],
    "featured": true,
    "thumbnailIcon": "🚂",
    "status": "active",
    "sectionOrder": 50
  },
  {
    "id": "gamemaker-g3",
    "title": "🎮 Game Maker · Smartboard Arcade (Grade 3)",
    "subtitle": "Unit 1–5 Question Packs · Interactive Team Game Modes",
    "type": "game",
    "track": "English",
    "unit": 5,
    "gameKind": "team",
    "gameOrder": 1,
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "cefr": "A1",
    "duration": "15-30 min",
    "PlayableURL": "game-maker/index.html?grade=3",
    "route": "game-maker/index.html?class=class-3a&set=g3-u5-mega",
    "description": "Pick any Unit 1–5 question pack and play smartboard team game modes (Tower, Baseball, Jigsaw) with live team scoring and audio.",
    "grammarTarget": "Units 1–3 Vocabulary & Grammar Review",
    "clilTopic": "Classroom Team Game Show",
    "tags": [
      "Grade 3",
      "Game",
      "Game Maker",
      "Bamboozle",
      "Board Game",
      "Featured"
    ],
    "sectionOrder": 51,
    "url": "game-maker/index.html?class=class-3a&set=g3-u5-mega",
    "status": "active",
    "thumbnail": "platform-art/m_games.webp",
    "thumbnailUrl": "platform-art/m_games.webp"
  },
  {
    "id": "gamemaker-g4",
    "title": "🎮 Game Maker · Smartboard Arcade (Grade 4)",
    "subtitle": "Unit 1–5 Question Packs · Interactive Team Game Modes",
    "type": "game",
    "track": "English",
    "unit": 5,
    "gameKind": "team",
    "gameOrder": 2,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "15-30 min",
    "PlayableURL": "game-maker/index.html?grade=4",
    "route": "game-maker/index.html?class=class-4a&set=g4-u5-mega",
    "description": "Pick any Unit 1–5 question pack and play smartboard team game modes (Tower, Baseball, Jigsaw) with live team scoring and audio.",
    "grammarTarget": "Units 1–3 Vocabulary & Grammar Review",
    "clilTopic": "Classroom Team Game Show",
    "tags": [
      "Grade 4",
      "Game",
      "Game Maker",
      "Bamboozle",
      "Board Game",
      "Featured"
    ],
    "sectionOrder": 52,
    "url": "game-maker/index.html?class=class-4a&set=g4-u5-mega",
    "status": "active",
    "thumbnail": "platform-art/m_games.webp",
    "thumbnailUrl": "platform-art/m_games.webp"
  },
  {
    "id": "rev-u14-g3",
    "title": "🏆 Units 1–4 Revision Game (Grade 3)",
    "subtitle": "All 4 Units · 6 Smartboard Modes: Board, Bamboozle, Jeopardy, Wheel, Millionaire, Speed",
    "type": "game",
    "track": "English",
    "unit": 4,
    "gameKind": "team",
    "gameOrder": 3,
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "cefr": "A1",
    "duration": "20-30 min",
    "PlayableURL": "game-maker/index.html?set=u14-g3&game=cannon",
    "route": "games/cannon3d/index.html?set=u14-g3",
    "description": "Full Units 1–4 team revision game show for Grade 3 with 6 playable smartboard modes.",
    "grammarTarget": "Units 1–4 Full Review",
    "clilTopic": "Cumulative Smartboard Game Show",
    "tags": [
      "Grade 3",
      "Unit 4",
      "Game",
      "Review Game",
      "Bamboozle",
      "Featured"
    ],
    "sectionOrder": 53,
    "status": "archived",
    "url": "games/cannon3d/index.html?set=u14-g3"
  },
  {
    "id": "rev-u14-g4",
    "title": "🏆 Units 1–4 Revision Game (Grade 4)",
    "subtitle": "All 4 Units · 6 Smartboard Modes: Board, Bamboozle, Jeopardy, Wheel, Millionaire, Speed",
    "type": "game",
    "track": "English",
    "unit": 4,
    "gameKind": "team",
    "gameOrder": 4,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "20-30 min",
    "PlayableURL": "game-maker/index.html?set=smart-g4&game=cannon",
    "route": "games/cannon3d/index.html?set=u14-g4",
    "description": "Full Units 1–4 team revision game show for Grade 4 with 6 playable smartboard modes.",
    "grammarTarget": "Units 1–4 Full Review",
    "clilTopic": "Cumulative Smartboard Game Show",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Game",
      "Review Game",
      "Bamboozle",
      "Featured"
    ],
    "sectionOrder": 54,
    "status": "archived",
    "url": "games/cannon3d/index.html?set=u14-g4"
  },
  {
    "id": "board-u3-g3-bear",
    "title": "Arctic Board Game (Unit 3, The Bear and I)",
    "description": "A question-to-buy board game for 3 or 4 teams. Roll the dice, move, answer a word question to buy the square, collect rent, draw Chance cards. About 25 minutes with a podium and XP at the end.",
    "type": "game",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Speaking",
      "Vocabulary",
      "Listening"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I)",
    "topics": [
      "Unit 3: The Bear and I (Grade 3)"
    ],
    "languageFocus": "hole, trap, thin, enemy, twice, melting, crack, swim, danger, hope; -ng words",
    "activityMode": "Whole class, 3 or 4 teams, one smartboard",
    "interactionType": "Team board game",
    "difficulty": "Review and play",
    "tags": [
      "board game",
      "smartboard",
      "team game",
      "unit 3",
      "the bear and i",
      "review",
      "Game"
    ],
    "learningObjectives": [
      "Say and recognise the Bear and I words",
      "Choose the right word or meaning",
      "Practise -ng words and short sentences"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 3 or 4 teams and the number of rounds (7 rounds is about 25 minutes). A team rolls, moves, and answers a question to buy the square. Other teams pay rent when they land on it (answer right to pay half). At the end, give the team XP shown on the podium.",
    "studentInstructions": "Roll, move, answer right to buy the word. Collect the most valuable words!",
    "route": "unit3-board-game/index.html?grade=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Games (Grade 3)",
    "vocabulary": {
      "core": [
        "hole",
        "trap",
        "thin",
        "enemy",
        "twice",
        "melting",
        "crack",
        "swim",
        "danger",
        "hope"
      ],
      "supporting": [
        "together",
        "once more"
      ],
      "phonics": [
        "-ng"
      ]
    },
    "grammar": {
      "focusPattern": "The … is …",
      "formula": "The ice is thin.",
      "formulas": [
        "The bear is hungry."
      ]
    },
    "clilDomain": "Unit 3: The Bear and I",
    "clilTheme": "Unit 3: The Bear and I",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎲",
    "formula": "The ice is thin.",
    "url": "unit3-board-game/index.html?grade=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #38bdf8 100%)",
    "unit": 3,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 6,
    "sectionOrder": 56
  },
  {
    "id": "board-u3-g4-money",
    "title": "Money Board Game (Unit 3, How Much Is It?)",
    "description": "A question-to-buy board game for 3 or 4 teams about money: coins, paper money, credit cards, bartering. Roll, move, answer to buy, collect rent. About 25 minutes with a podium and XP at the end.",
    "type": "game",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 3",
      "Class 3A",
      "Class 3B"
    ],
    "duration": 35,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Speaking",
      "Vocabulary",
      "Listening"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 3: How Much Is It? (Grade 4)"
    ],
    "languageFocus": "bartered, metal, valuable, coin, paper money, credit card, plastic, electronic money, belong to; easier than",
    "activityMode": "Whole class, 3 or 4 teams, one smartboard",
    "interactionType": "Team board game",
    "difficulty": "Review and play",
    "tags": [
      "board game",
      "smartboard",
      "team game",
      "unit 3",
      "money",
      "review",
      "Game"
    ],
    "learningObjectives": [
      "Say and recognise the money words",
      "Choose the right word or meaning",
      "Use easier than and belongs to"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 3 or 4 teams and the number of rounds (7 rounds is about 25 minutes). A team rolls, moves, and answers a question to buy the square. Other teams pay rent when they land on it (answer right to pay half). At the end, give the team XP shown on the podium.",
    "studentInstructions": "Roll, move, answer right to buy the word. Collect the most valuable words!",
    "route": "unit3-board-game/index.html?grade=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Games (Grade 4)",
    "vocabulary": {
      "core": [
        "bartered",
        "metal",
        "valuable",
        "coin",
        "paper money",
        "credit card",
        "plastic",
        "electronic money",
        "belong to"
      ],
      "supporting": [
        "problem",
        "solution",
        "century"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "… is easier to … than …",
      "formula": "Paper money is easier to carry than coins.",
      "formulas": [
        "This wallet belongs to Paige."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎲",
    "formula": "Paper money is easier to carry than coins.",
    "url": "unit3-board-game/index.html?grade=4",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #92400e 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 7,
    "sectionOrder": 57
  },
  {
    "id": "bamboozle-g4-u3",
    "title": "🎲 Bamboozle: Unit 3 Mystery Cards (Grade 3)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 3: It Keeps Changing or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
    "topics": [
      "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
      "Team quiz review"
    ],
    "languageFocus": "was / is melting; because / but; not very; use … for energy",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-4",
      "unit-3",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: It Keeps Changing (ice, melting, gasoline, electricity, solar)",
      "Answer listening, word, sentence, sound and reading questions about the Arctic poem and Clean Cars",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=4&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "gasoline",
        "energy",
        "electricity",
        "solar",
        "noisy",
        "quiet",
        "expensive",
        "melting"
      ],
      "supporting": [
        "oil",
        "biofuel",
        "wheels",
        "climate",
        "thin",
        "trap",
        "enemy",
        "danger"
      ],
      "phonics": [
        "-ng (sing, long, spring, young, fishing, morning)"
      ]
    },
    "grammar": {
      "focusPattern": "was / is melting; because / but; not very; use … for energy",
      "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
      "formulas": [
        "but: They are clean, but they are expensive.",
        "because: I like the solar car because it is quiet.",
        "use … for energy: A solar car uses energy from the sun."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "clilTheme": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🧊",
    "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
    "url": "bamboozle/index.html?grade=4&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 8,
    "sectionOrder": 58
  },
  {
    "id": "bamboozle-g3-u3",
    "title": "🎲 Bamboozle: Unit 3 Mystery Cards (Grade 4)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 3: How Much Is It? or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
    "topics": [
      "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
      "Team quiz review"
    ],
    "languageFocus": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-3",
      "unit-3",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: How Much Is It? (money, bartered, coin, bill, credit card)",
      "Answer listening, word, sentence, sound and reading questions about money and The $100 Bill",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=3&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "bartered",
        "coin",
        "bill",
        "credit card",
        "valuable",
        "pocket",
        "restaurant",
        "expensive"
      ],
      "supporting": [
        "metal",
        "plastic",
        "cashier",
        "store",
        "internet",
        "goat",
        "grain",
        "shell"
      ],
      "phonics": [
        "ar (park, card, car, hard, farm)"
      ]
    },
    "grammar": {
      "focusPattern": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
      "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
      "formulas": [
        "Past simple: Paige walked through the park. She saw a bill.",
        "easier than: Paper money is easier to carry than coins.",
        "should: I should save the money."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It? (money)",
    "clilTheme": "Unit 3: How Much Is It? (money)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "💰",
    "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
    "url": "bamboozle/index.html?grade=3&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 9,
    "sectionOrder": 59
  },
  {
    "id": "bamboozle-g3-u2",
    "title": "🎲 Bamboozle: Unit 2 Mystery Cards (Grade 3)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 2: Thank You or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "topics": [
      "Unit 2: Thank You (Chuseok, First Harvest, setting)",
      "Team quiz review"
    ],
    "languageFocus": "thankful for…; There is / There are; Why / Because",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-3",
      "unit-2",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=3&unit=2",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🌾",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "bamboozle/index.html?grade=3&unit=2",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 10,
    "sectionOrder": 60
  },
  {
    "id": "bamboozle-g4-u2",
    "title": "🎲 Bamboozle: Unit 2 Mystery Cards (Grade 4)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 2: What Lives Here? or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 2: What Lives Here? (forests, animal adaptations, A New Friend)",
    "topics": [
      "Unit 2: What Lives Here? (forests, animal adaptations, A New Friend)",
      "Team quiz review"
    ],
    "languageFocus": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-4",
      "unit-2",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: What Lives Here?",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=4&unit=2",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "deciduous",
        "coniferous",
        "hibernate",
        "survive",
        "adapt",
        "swallow",
        "slingshot",
        "vet"
      ],
      "supporting": [
        "roof",
        "needles",
        "biome",
        "author's purpose",
        "headings",
        "evergreen"
      ],
      "phonics": [
        "ai (rain, tail, mail, sail, paint, wait, train)"
      ]
    },
    "grammar": {
      "focusPattern": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
      "formula": "Coniferous trees have needles instead of leaves.",
      "formulas": [
        "so they can…; instead of…; irregular past (built, fell, grew, paid)"
      ]
    },
    "clilDomain": "Unit 2: What Lives Here? (forests, animal adaptations, A New Friend)",
    "clilTheme": "Unit 2: What Lives Here? (forests, animal adaptations, A New Friend)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🌲",
    "formula": "Coniferous trees have needles instead of leaves.",
    "url": "bamboozle/index.html?grade=4&unit=2",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 11,
    "sectionOrder": 61
  },
  {
    "id": "bamboozle-g3-u1",
    "title": "🎲 Bamboozle: Unit 1 Mystery Cards (Grade 3)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 1: What Does It Do? or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 1: What Does It Do? (inventions, sequence words, phonics review)",
    "topics": [
      "Unit 1: What Does It Do? (inventions, sequence words, phonics review)",
      "Team quiz review"
    ],
    "languageFocus": "has got / have got; What does it do? It cleans…; First, Second, Third, Last",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-3",
      "unit-1",
      "Game",
      "Unit 1"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 1: What Does It Do?",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=3&unit=1",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "invent",
        "plan",
        "build",
        "test",
        "try again",
        "mess",
        "tidy",
        "machine"
      ],
      "supporting": [
        "mirror",
        "parachute",
        "problem",
        "solution",
        "First, Second, Third, Last"
      ],
      "phonics": [
        "sh, ch, fr, magic e (ship, frog, kite, bone)"
      ]
    },
    "grammar": {
      "focusPattern": "has got / have got; What does it do? It cleans…; First, Second, Third, Last",
      "formula": "What does the machine do? It cleans the paper.",
      "formulas": [
        "has got / have got; What does it do? It cleans…; First, Second, Third, Last"
      ]
    },
    "clilDomain": "Unit 1: What Does It Do? (inventions, sequence words, phonics review)",
    "clilTheme": "Unit 1: What Does It Do? (inventions, sequence words, phonics review)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🔧",
    "formula": "What does the machine do? It cleans the paper.",
    "url": "bamboozle/index.html?grade=3&unit=1",
    "worksheetUrl": null,
    "unit": 1,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 12,
    "sectionOrder": 62
  },
  {
    "id": "bamboozle-g4-u1",
    "title": "🎲 Bamboozle: Unit 1 Mystery Cards (Grade 4)",
    "description": "Whole-class smartboard Bamboozle. Teams take turns to pick a numbered mystery card. Each card hides a question from Unit 1: I Love Reading or a surprise: gift, double power, extra turn, jackpot, steal or swap. Right answer = 10 stars, a second try = 5, and nothing is ever taken away for a wrong answer. At the end it shows what the class found hard.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 1: I Love Reading (Alice in Wonderland, the brain, skimming)",
    "topics": [
      "Unit 1: I Love Reading (Alice in Wonderland, the brain, skimming)",
      "Team quiz review"
    ],
    "languageFocus": "Who / Where / Why questions; past simple (chased, fell)",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "bamboozle",
      "team-quiz",
      "review",
      "smartboard",
      "grade-4",
      "unit-1",
      "Game",
      "Unit 1"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 1: I Love Reading",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 6 teams and the number of cards. Teams take turns to pick a number. Everyone writes the answer on a mini whiteboard before the team taps it. Use \"Friendly\" to remove steal and swap cards. The end screen shows which skills need more practice.",
    "studentInstructions": "Pick a card. Answer the question to win stars. Surprise cards can help you or trick you!",
    "route": "bamboozle/index.html?grade=4&unit=1",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "fall",
        "chase",
        "sleepy",
        "visualize",
        "skim",
        "freeze",
        "journey",
        "creative"
      ],
      "supporting": [
        "predator",
        "monarch",
        "caterpillar",
        "shelves",
        "cells",
        "lobes"
      ],
      "phonics": [
        "-st, -nd, -ng, tr-, -er"
      ]
    },
    "grammar": {
      "focusPattern": "Who / Where / Why questions; past simple (chased, fell)",
      "formula": "Why was Alice sleepy? Because she was bored.",
      "formulas": [
        "Who / Where / Why questions; past simple (chased, fell)"
      ]
    },
    "clilDomain": "Unit 1: I Love Reading (Alice in Wonderland, the brain, skimming)",
    "clilTheme": "Unit 1: I Love Reading (Alice in Wonderland, the brain, skimming)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "📖",
    "formula": "Why was Alice sleepy? Because she was bored.",
    "url": "bamboozle/index.html?grade=4&unit=1",
    "worksheetUrl": null,
    "unit": 1,
    "track": "English",
    "gameKind": "team",
    "gameOrder": 13,
    "sectionOrder": 63
  },
  {
    "id": "u1-rev",
    "title": "🎲 Unit 1 Revision Game: Inventors & Brain Power",
    "subtitle": "Smartboard Team Revision Game · Grade 3 & Grade 4",
    "type": "game",
    "track": "English",
    "unit": 1,
    "gameKind": "team",
    "gameOrder": 14,
    "grade": "Grade 3-4",
    "grades": [
      3,
      4
    ],
    "cefr": "A1",
    "duration": "20 min",
    "PlayableURL": "unit1-revision/index.html",
    "route": "unit1-revision/index.html",
    "description": "Interactive smartboard revision game covering Unit 1 Young Inventors (Grade 3) and Brain Power (Grade 4).",
    "grammarTarget": "Can / Cannot & Past Simple Questions",
    "clilTopic": "Unit 1 Team Revision",
    "tags": [
      "Grade 3",
      "Grade 4",
      "Unit 1",
      "Game",
      "Review Game"
    ],
    "sectionOrder": 64,
    "status": "archived"
  },
  {
    "id": "arcade-g4-u3",
    "title": "🕹️ Unit 3 Arcade: Memory, Sentences, Letters & Wheel (Grade 3)",
    "description": "Four whole-class smartboard mini games for Unit 3: Memory Match (picture and word), Sentence Relay (put the words in order), Hangman (guess the letters and save the balloons), and the Speaking Wheel (spin a word and say a sentence). Three levels, a Champions Cup that plays all four, a second try is always allowed, and funny reaction stickers pop up.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "10–20 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Spelling",
      "Sentence building",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
    "topics": [
      "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
      "Team quiz review"
    ],
    "languageFocus": "was / is melting; because / but; not very; use … for energy",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "arcade",
      "memory",
      "sentence-builder",
      "speaking",
      "smartboard",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: It Keeps Changing (ice, melting, gasoline, electricity, solar)",
      "Answer listening, word, sentence, sound and reading questions about the Arctic poem and Clean Cars",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard, choose teams, then pick a game. Everyone answers on mini whiteboards. In the Speaking Wheel the teacher awards stars for the sentence.",
    "studentInstructions": "Take turns. Match, build, spell and speak!",
    "route": "unit2-arcade/index.html?grade=4&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "gasoline",
        "energy",
        "electricity",
        "solar",
        "noisy",
        "quiet",
        "expensive",
        "melting"
      ],
      "supporting": [
        "oil",
        "biofuel",
        "wheels",
        "climate",
        "thin",
        "trap",
        "enemy",
        "danger"
      ],
      "phonics": [
        "-ng (sing, long, spring, young, fishing, morning)"
      ]
    },
    "grammar": {
      "focusPattern": "was / is melting; because / but; not very; use … for energy",
      "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
      "formulas": [
        "but: They are clean, but they are expensive.",
        "because: I like the solar car because it is quiet.",
        "use … for energy: A solar car uses energy from the sun."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "clilTheme": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🧊",
    "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
    "url": "unit2-arcade/index.html?grade=4&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 20,
    "sectionOrder": 65
  },
  {
    "id": "arcade-g3-u3",
    "title": "🕹️ Unit 3 Arcade: Memory, Sentences, Letters & Wheel (Grade 4)",
    "description": "Four whole-class smartboard mini games for Unit 3: Memory Match (picture and word), Sentence Relay (put the words in order), Hangman (guess the letters and save the balloons), and the Speaking Wheel (spin a word and say a sentence). Three levels, a Champions Cup that plays all four, a second try is always allowed, and funny reaction stickers pop up.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "10–20 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Spelling",
      "Sentence building",
      "Speaking"
    ],
    "topic": "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
    "topics": [
      "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
      "Team quiz review"
    ],
    "languageFocus": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "arcade",
      "memory",
      "sentence-builder",
      "speaking",
      "smartboard",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: How Much Is It? (money, bartered, coin, bill, credit card)",
      "Answer listening, word, sentence, sound and reading questions about money and The $100 Bill",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard, choose teams, then pick a game. Everyone answers on mini whiteboards. In the Speaking Wheel the teacher awards stars for the sentence.",
    "studentInstructions": "Take turns. Match, build, spell and speak!",
    "route": "unit2-arcade/index.html?grade=3&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "bartered",
        "coin",
        "bill",
        "credit card",
        "valuable",
        "pocket",
        "restaurant",
        "expensive"
      ],
      "supporting": [
        "metal",
        "plastic",
        "cashier",
        "store",
        "internet",
        "goat",
        "grain",
        "shell"
      ],
      "phonics": [
        "ar (park, card, car, hard, farm)"
      ]
    },
    "grammar": {
      "focusPattern": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
      "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
      "formulas": [
        "Past simple: Paige walked through the park. She saw a bill.",
        "easier than: Paper money is easier to carry than coins.",
        "should: I should save the money."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It? (money)",
    "clilTheme": "Unit 3: How Much Is It? (money)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "💰",
    "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
    "url": "unit2-arcade/index.html?grade=3&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 21,
    "sectionOrder": 66
  },
  {
    "id": "race-g4-u3",
    "title": "🏔️ Mountain Race: Unit 3 Revision (Grade 3)",
    "description": "Team quiz race for the smartboard with 56 Unit 3 questions: words, sentences, sounds, reading and listening. Animal teams climb a mountain, with double-star power-ups, streaks and mystery boxes. The end screen shows which skills need more practice.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "15–25 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
    "topics": [
      "Unit 3: It Keeps Changing (The Bear and I, Clean Cars)",
      "Team quiz review"
    ],
    "languageFocus": "was / is melting; because / but; not very; use … for energy",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "quiz",
      "race",
      "revision",
      "smartboard",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: It Keeps Changing (ice, melting, gasoline, electricity, solar)",
      "Answer listening, word, sentence, sound and reading questions about the Arctic poem and Clean Cars",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard and press Let's play. Teams take turns, everyone writes the answer on a mini whiteboard first, and the team taps it.",
    "studentInstructions": "Answer to climb the mountain first!",
    "route": "unit2-revision/index.html?grade=4&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "gasoline",
        "energy",
        "electricity",
        "solar",
        "noisy",
        "quiet",
        "expensive",
        "melting"
      ],
      "supporting": [
        "oil",
        "biofuel",
        "wheels",
        "climate",
        "thin",
        "trap",
        "enemy",
        "danger"
      ],
      "phonics": [
        "-ng (sing, long, spring, young, fishing, morning)"
      ]
    },
    "grammar": {
      "focusPattern": "was / is melting; because / but; not very; use … for energy",
      "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
      "formulas": [
        "but: They are clean, but they are expensive.",
        "because: I like the solar car because it is quiet.",
        "use … for energy: A solar car uses energy from the sun."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "clilTheme": "Unit 3: It Keeps Changing (climate change and clean cars)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🧊",
    "formula": "Electric cars are clean, but they are expensive. I like the solar car because it is quiet.",
    "url": "unit2-revision/index.html?grade=4&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 22,
    "sectionOrder": 67
  },
  {
    "id": "race-g3-u3",
    "title": "🏔️ Mountain Race: Unit 3 Revision (Grade 4)",
    "description": "Team quiz race for the smartboard with 55 Unit 3 questions: words, sentences, sounds, reading and listening. Animal teams climb a mountain, with double-star power-ups, streaks and mystery boxes. The end screen shows which skills need more practice.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "15–25 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
    "topics": [
      "Unit 3: How Much Is It? (the history of money, The $100 Bill)",
      "Team quiz review"
    ],
    "languageFocus": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "quiz",
      "race",
      "revision",
      "smartboard",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Recall and use the key words of Unit 3: How Much Is It? (money, bartered, coin, bill, credit card)",
      "Answer listening, word, sentence, sound and reading questions about money and The $100 Bill",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard and press Let's play. Teams take turns, everyone writes the answer on a mini whiteboard first, and the team taps it.",
    "studentInstructions": "Answer to climb the mountain first!",
    "route": "unit2-revision/index.html?grade=3&unit=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "bartered",
        "coin",
        "bill",
        "credit card",
        "valuable",
        "pocket",
        "restaurant",
        "expensive"
      ],
      "supporting": [
        "metal",
        "plastic",
        "cashier",
        "store",
        "internet",
        "goat",
        "grain",
        "shell"
      ],
      "phonics": [
        "ar (park, card, car, hard, farm)"
      ]
    },
    "grammar": {
      "focusPattern": "Past simple (walked, saw, paid, did not); easier than; should / could; Let’s…",
      "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
      "formulas": [
        "Past simple: Paige walked through the park. She saw a bill.",
        "easier than: Paper money is easier to carry than coins.",
        "should: I should save the money."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It? (money)",
    "clilTheme": "Unit 3: How Much Is It? (money)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "💰",
    "formula": "Paige put the money in her pocket. Coins are easier to carry than goats.",
    "url": "unit2-revision/index.html?grade=3&unit=3",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 23,
    "sectionOrder": 68
  },
  {
    "id": "arcade-g3-u2",
    "title": "🕹️ Unit 2 Arcade: Memory, Sentences, Letters & Wheel (Grade 3)",
    "description": "Four whole-class smartboard mini games for Unit 2: Memory Match (picture and word), Sentence Relay (put the words in order), Hangman (guess the letters and save the balloons), and the Speaking Wheel (spin a word and say a sentence). Three levels, a Champions Cup that plays all four, a second try is always allowed, and funny reaction stickers pop up.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "10–20 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Spelling",
      "Sentence building",
      "Speaking"
    ],
    "topic": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "topics": [
      "Unit 2: Thank You (Chuseok, First Harvest, setting)"
    ],
    "languageFocus": "thankful for…; There is / There are; Why / Because",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "arcade",
      "memory",
      "sentence-builder",
      "speaking",
      "smartboard",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard, choose teams, then pick a game. Everyone answers on mini whiteboards. In the Speaking Wheel the teacher awards stars for the sentence.",
    "studentInstructions": "Take turns. Match, build, spell and speak!",
    "route": "unit2-arcade/index.html?grade=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕹️",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "unit2-arcade/index.html?grade=3",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 25,
    "sectionOrder": 70
  },
  {
    "id": "arcade-g4-u2",
    "title": "🕹️ Unit 2 Arcade: Memory, Sentences, Letters & Wheel (Grade 4)",
    "description": "Four whole-class smartboard mini games for Unit 2: Memory Match (picture and word), Sentence Relay (put the words in order), Hangman (guess the letters and save the balloons), and the Speaking Wheel (spin a word and say a sentence). Three levels, a Champions Cup that plays all four, a second try is always allowed, and funny reaction stickers pop up.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "10–20 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Spelling",
      "Sentence building",
      "Speaking"
    ],
    "topic": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "topics": [
      "Unit 2: What Lives Here? (forests, adaptations, A New Friend)"
    ],
    "languageFocus": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "arcade",
      "memory",
      "sentence-builder",
      "speaking",
      "smartboard",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard, choose teams, then pick a game. Everyone answers on mini whiteboards. In the Speaking Wheel the teacher awards stars for the sentence.",
    "studentInstructions": "Take turns. Match, build, spell and speak!",
    "route": "unit2-arcade/index.html?grade=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "deciduous",
        "coniferous",
        "hibernate",
        "survive",
        "adapt",
        "swallow",
        "slingshot",
        "vet"
      ],
      "supporting": [
        "roof",
        "needles",
        "biome",
        "author's purpose",
        "headings",
        "evergreen"
      ],
      "phonics": [
        "ai (rain, tail, mail, sail, paint, wait, train)"
      ]
    },
    "grammar": {
      "focusPattern": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
      "formula": "Coniferous trees have needles instead of leaves.",
      "formulas": [
        "so they can…; instead of…; irregular past (built, fell, grew, paid)"
      ]
    },
    "clilDomain": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "clilTheme": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕹️",
    "formula": "Coniferous trees have needles instead of leaves.",
    "url": "unit2-arcade/index.html?grade=4",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 26,
    "sectionOrder": 71
  },
  {
    "id": "race-g3-u2",
    "title": "🏔️ Mountain Race: Unit 2 Revision (Grade 3)",
    "description": "Team quiz race for the smartboard with 55 Unit 2 questions: words, sentences, sounds, reading and listening. Animal teams climb a mountain, with double-star power-ups, streaks and mystery boxes. The end screen shows which skills need more practice.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "15–25 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "topics": [
      "Unit 2: Thank You (Chuseok, First Harvest, setting)"
    ],
    "languageFocus": "thankful for…; There is / There are; Why / Because",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "quiz",
      "race",
      "revision",
      "smartboard",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard and press Let's play. Teams take turns, everyone writes the answer on a mini whiteboard first, and the team taps it.",
    "studentInstructions": "Answer to climb the mountain first!",
    "route": "unit2-revision/index.html?grade=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🏔️",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "unit2-revision/index.html?grade=3",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 27,
    "sectionOrder": 72
  },
  {
    "id": "race-g4-u2",
    "title": "🏔️ Mountain Race: Unit 2 Revision (Grade 4)",
    "description": "Team quiz race for the smartboard with 56 Unit 2 questions: words, sentences, sounds, reading and listening. Animal teams climb a mountain, with double-star power-ups, streaks and mystery boxes. The end screen shows which skills need more practice.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "15–25 min",
    "estimatedMinutes": 20,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Grammar",
      "Phonics",
      "Reading",
      "Listening"
    ],
    "topic": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "topics": [
      "Unit 2: What Lives Here? (forests, adaptations, A New Friend)"
    ],
    "languageFocus": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "quiz",
      "race",
      "revision",
      "smartboard",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Open on the smartboard and press Let's play. Teams take turns, everyone writes the answer on a mini whiteboard first, and the team taps it.",
    "studentInstructions": "Answer to climb the mountain first!",
    "route": "unit2-revision/index.html?grade=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "deciduous",
        "coniferous",
        "hibernate",
        "survive",
        "adapt",
        "swallow",
        "slingshot",
        "vet"
      ],
      "supporting": [
        "roof",
        "needles",
        "biome",
        "author's purpose",
        "headings",
        "evergreen"
      ],
      "phonics": [
        "ai (rain, tail, mail, sail, paint, wait, train)"
      ]
    },
    "grammar": {
      "focusPattern": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
      "formula": "Coniferous trees have needles instead of leaves.",
      "formulas": [
        "so they can…; instead of…; irregular past (built, fell, grew, paid)"
      ]
    },
    "clilDomain": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "clilTheme": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🏔️",
    "formula": "Coniferous trees have needles instead of leaves.",
    "url": "unit2-revision/index.html?grade=4",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 28,
    "sectionOrder": 73
  },
  {
    "id": "alley-fling",
    "title": "🐱🐶 Alley Fling: Cats vs Dogs (Unit 2, Grades 3 and 4)",
    "description": "A whole-class aim-and-throw game on the smartboard. Teams earn each throw by answering Unit 2 English questions (listening, words, sentence builder, spelling, speaking, grammar, reading). Then a pupil pulls back and lets go like a slingshot. Choose rock, fish, yarn, bone or ball, and watch the wind. Team Battle, Friendly Co-op against the Bin Boss, Quick Quiz and Practice, with a skill report and words to practise at the end.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Listening",
      "Vocabulary",
      "Sentence building",
      "Spelling",
      "Speaking",
      "Grammar",
      "Reading"
    ],
    "topic": "Unit 2 review (Grade 3: Thank You; Grade 4: What Lives Here?)",
    "topics": [
      "Unit 2 review"
    ],
    "languageFocus": "Unit 2 vocabulary, sentences and grammar",
    "activityMode": "Two teams, whole class",
    "interactionType": "Team quiz game on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "game",
      "teams",
      "smartboard",
      "review",
      "speaking",
      "spelling",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall Unit 2 words and sentence patterns",
      "Practise all skills: listening, speaking, reading and writing",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard. Choose the grade, mode and arena. The class is split into Cats and Dogs. You can tap a name to move a pupil, press the cross if someone is absent, or press \"I pick the teams\". Each turn a pupil answers a question; for Speak It, you tap Good English or Try Again. Then the pupil touches the scene, pulls back and lets go to throw. Wrong answers only mean a second try. At the end, review the skill report and the words to practise.",
    "studentInstructions": "Answer the question, then pull back and let go to throw!",
    "route": "unit2-throw/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕹️",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "unit2-throw/index.html",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 29,
    "sectionOrder": 74
  },
  {
    "id": "cat-vs-dog",
    "aliases": [
      "preposition-catapult",
      "catapult",
      "cat-dog",
      "dog-vs-cat",
      "fleabag",
      "mutt",
      "fleabag-vs-mutt"
    ],
    "title": "🐱 Cat vs. Dog: Preposition Catapult",
    "description": "Real-time 60FPS parabolic physics catapult clash (CEFR A1 | 130 XP). Launch fish bones over the tall wooden fence, calculate wind vectors, and solve preposition linguistic gates to unlock tactical Double Shot, Super Power, and Grammar Medic power-ups!",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryGroup": "Grammar & Speaking Quests",
    "categoryLabel": "🐱 Arcade Physics & Prepositions",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 7–10",
    "ageGroup": "7–10",
    "grade": "Grade 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 30,
    "durationText": "30 min",
    "estimatedMinutes": 30,
    "xp": 130,
    "skills": [
      "Prepositions of Place (over, into, behind, under, on top of)",
      "Directional Prepositions & Movement (across, through)",
      "Trajectory & Wind Vector Physics",
      "Oral Teleprompter Victory Recitation"
    ],
    "topic": "Prepositions of Place & Movement, Trajectory Physics & Turn-Based Strategy",
    "topics": [
      "Prepositions of Place",
      "Action Verbs",
      "Trajectory Physics"
    ],
    "learningObjectives": [
      "Identify and apply spatial prepositions (over, into, on top of, behind).",
      "Calculate projectile trajectory angles and force against dynamic wind meters.",
      "Express spatial actions orally using 'The cat threw the projectile OVER the fence'."
    ],
    "vocabulary": {
      "core": [
        "over",
        "into",
        "on top of",
        "behind",
        "throw",
        "hit",
        "fence",
        "yard"
      ],
      "supporting": [
        "wind",
        "angle",
        "power",
        "catapult",
        "trajectory"
      ]
    },
    "grammar": {
      "focusPattern": "Prepositions of Place: over / into / on top of / behind",
      "formula": "[Noun] + [Verb] + [Preposition] + [Noun Phrase]",
      "formulas": [
        "The cat throws the fish over the fence.",
        "The bone lands into the dog's bowl.",
        "The cat sits on top of the trash bin."
      ]
    },
    "path": "cat-vs-dog/index.html",
    "url": "cat-vs-dog/index.html",
    "route": "cat-vs-dog/index.html",
    "worksheetRoute": "cat-vs-dog/worksheet.html",
    "icon": "🐱",
    "thumbnailIcon": "🐱",
    "gradient": "linear-gradient(135deg, #070b14 0%, #1e1b4b 50%, #0284c7 100%)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "trackOrder": 1,
    "formula": "[Noun] + [Verb] + [Preposition] + [Noun Phrase]",
    "worksheetUrl": "cat-vs-dog/worksheet.html",
    "unit": 0,
    "track": "English",
    "gameKind": "arcade",
    "gameOrder": 30,
    "tags": [
      "Game"
    ],
    "sectionOrder": 75
  },
  {
    "id": "shop-counter-g3-u3",
    "title": "🛒 Shop Counter: How Much Is It? (Unit 3, Grade 4)",
    "description": "A whole-class smartboard shop game for Unit 3. A customer asks “How much is it?”. The team in turn pays the exact price by tapping $1, $2, $5 and $10 money, then the class says the sentence: It is … dollars. Three levels (up to $9, $20 and $30), teams take turns, a wrong try only means try again, and the board says the numbers aloud.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "15–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Numbers",
      "Speaking",
      "Listening",
      "Vocabulary",
      "Money"
    ],
    "topic": "Unit 3: How Much Is It? (money, prices, buying and paying)",
    "topics": [
      "Unit 3: How Much Is It? (money, prices, buying and paying)",
      "Numbers to 30"
    ],
    "languageFocus": "How much is it? It is … dollars. buy, pay, expensive",
    "activityMode": "Whole class / teams",
    "interactionType": "Team game on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "shop",
      "money",
      "numbers",
      "team-game",
      "smartboard",
      "grade-3",
      "unit-3",
      "Game",
      "Unit 3"
    ],
    "learningObjectives": [
      "Ask and answer: How much is it? It is … dollars.",
      "Say numbers to 30 in English",
      "Use the words buy, pay, money, expensive and coin",
      "Cooperate in teams and take turns"
    ],
    "teacherInstructions": "Open on the smartboard. Choose 2 to 4 teams, the level and the number of customers. Each customer shows an item and its price. The team in turn taps the money to pay the exact price and presses Pay. Everyone then says the sentence with the board. First try = 2 points, later tries = 1 point. A wrong try gives a hint (a little more / too much) and never takes points away.",
    "studentInstructions": "Look at the price. Tap the money to pay the right amount. Say: It is … dollars!",
    "route": "unit3-shop/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "money",
        "coin",
        "bill",
        "buy",
        "pay",
        "expensive",
        "dollars",
        "price"
      ],
      "supporting": [
        "shop",
        "customer",
        "change",
        "cost"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "How much is it? It is … dollars.",
      "formula": "How much is the book? It is five dollars.",
      "formulas": [
        "How much is it? It is seven dollars.",
        "That is expensive."
      ]
    },
    "clilDomain": "Unit 3: How Much Is It? (money)",
    "clilTheme": "Unit 3: How Much Is It? (money)",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🛒",
    "formula": "How much is the book? It is five dollars.",
    "url": "unit3-shop/index.html",
    "worksheetUrl": null,
    "unit": 3,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 40,
    "sectionOrder": 77
  },
  {
    "id": "telephone-pictionary",
    "title": "📞 Telephone Pictionary: Draw & Pass (Grades 3 and 4)",
    "description": "A paper and smartboard group game: write a sentence, draw it, fold and pass, write what you see, and so on. The smartboard shows sentence ideas from Units 1 and 2, a timer for every turn, the groups, and a funny reveal. A printable folding sheet is included.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "20–25 min",
    "estimatedMinutes": 25,
    "xp": 30,
    "skills": [
      "Writing",
      "Vocabulary",
      "Speaking",
      "Teamwork"
    ],
    "topic": "Unit 1 and Unit 2 sentences",
    "topics": [
      "Unit 1 and Unit 2 sentences"
    ],
    "languageFocus": "Short sentences from Units 1 and 2; describing a picture",
    "activityMode": "Small groups of 4 to 6",
    "interactionType": "Paper game with a smartboard timer",
    "difficulty": "Mixed (review)",
    "tags": [
      "drawing",
      "writing",
      "group",
      "paper",
      "smartboard",
      "Game"
    ],
    "learningObjectives": [
      "Write a short correct sentence from the unit",
      "Describe what a picture shows",
      "Work together and enjoy the funny changes"
    ],
    "teacherInstructions": "Print the sheet (one per pupil in each group). Open the helper on the smartboard, make groups, and press start. Pupil 1 writes, Pupil 2 draws, Pupil 3 writes what they see, and so on. After each turn the paper is folded and passed. At the end each group opens the paper and reads the first sentence and what the last picture shows.",
    "studentInstructions": "Write or draw. Fold the paper. Pass it on. Open it at the end and laugh!",
    "route": "telephone-pictionary/index.html",
    "worksheet": "telephone-pictionary/sheet.html",
    "worksheetRoute": "telephone-pictionary/sheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🕹️",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "telephone-pictionary/index.html",
    "worksheetUrl": "telephone-pictionary/sheet.html",
    "unit": 0,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 18,
    "sectionOrder": 78,
    "thumbnail": "platform-art/h_pencil.webp",
    "thumbnailUrl": "platform-art/h_pencil.webp"
  },
  {
    "id": "simon-says-grade3",
    "title": "⚓ Simon Says: Units 1–5 & MEB Classroom (Grade 3)",
    "description": "Whole-class smartboard Simon Says with Captain Coral for Grade 3. Commands come from Units 1–5 (Inventor's Lab, Harvest Festival, Melting Ice, Museum Robbery, Time Capsule) and MEB Themes 1–2. Pupils who slip are out and tap back in as helpers. The game gets harder with sneaky tricks and First… Then… combos. Uses your class list.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🗣️ Speaking Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "15–20 min",
    "estimatedMinutes": 20,
    "xp": 25,
    "skills": [
      "Listening",
      "Physical Response",
      "Vocabulary",
      "Focus",
      "Action Verbs"
    ],
    "topic": "Units 1–5 (Inventor's Lab, Harvest, Melting Ice, Museum, Time Capsule) & MEB Classroom",
    "topics": [
      "Units 1–2: invent, machine, problem, mirror, tidy, harvest, festival, feast, grow, thankful, pick",
      "Units 3–5: change, clean, protect, nature, ice, museum, painting, stole, found, past, went, saw, memory, time capsule",
      "MEB Themes 1–2: classmate, nurse, library, office, birthday, Maths, Music, desk, board, winter & classroom instructions"
    ],
    "languageFocus": "Imperatives with Units 1–5 and MEB words; First… Then… combos; Simon says rules",
    "activityMode": "Classroom / Physical Whole Group",
    "interactionType": "Teacher-Led Smartboard Physical Activity",
    "difficulty": "All Levels (Adaptive Speed)",
    "tags": [
      "simon-says",
      "tpr",
      "listening",
      "smartboard",
      "grade-3",
      "unit-1",
      "unit-2",
      "names-elimination",
      "Game"
    ],
    "learningObjectives": [
      "Respond to spoken imperatives using Unit 1 and Unit 2 vocabulary",
      "Tell a real Simon command from a sneaky one (no Simon, or a different name)",
      "Follow a two- or four-step command with First, Second, Third, Last",
      "Practise -st, sh, fl and fr sounds in context"
    ],
    "teacherInstructions": "Open from the library on the smartboard. Choose your class and tap away any absent pupils. During the game tap the name of any pupil who moves by mistake: they are out and can become a helper who reads the next command. The game gets harder every few rounds. The last pupil standing wins, and you can give them +25 XP when you open the game from the platform.",
    "studentInstructions": "Listen carefully! Only do the action if Simon says! If Simon does not say it, freeze!",
    "route": "simon-says/index.html?grade=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "TPR Action Quests",
    "vocabulary": {
      "core": [
        "plan",
        "build",
        "test",
        "try again",
        "tidy",
        "mess",
        "machine",
        "invent",
        "pick",
        "harvest",
        "bow",
        "celebrate"
      ],
      "supporting": [
        "mirror",
        "parachute",
        "tail",
        "claws",
        "fangs",
        "wings",
        "horns",
        "space suit",
        "helmet",
        "weave",
        "songpyeon"
      ],
      "phonics": [
        "-st: stand, stamp, stir, stretch",
        "sh: shake, shut",
        "fl / fr: flap, freeze, frog"
      ]
    },
    "grammar": {
      "focusPattern": "Simon says + [imperative]!",
      "formula": "Simon says: Build a machine! / Pick the fruit!",
      "formulas": [
        "Simon says + imperative: do it",
        "No Simon says: do not move",
        "First…, Second…, Third…, Last…"
      ]
    },
    "clilDomain": "Kinesiology & Auditory Processing",
    "clilTheme": "Kinesiology & Auditory Processing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "👑",
    "formula": "Simon says: Touch your [body part] and jump [number] times!",
    "url": "simon-says/index.html?grade=3",
    "worksheetUrl": null,
    "unit": 0,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 19,
    "sectionOrder": 79,
    "thumbnail": "assets/shelf/simon-says-grade3.webp",
    "thumbnailUrl": "assets/shelf/simon-says-grade3.webp"
  },
  {
    "id": "simon-says-grade3-cooking",
    "title": "👩‍🍳 Simon Says: Chuseok Kitchen (Grade 3)",
    "description": "Whole-class smartboard Simon Says with kitchen actions for Grade 3: wash, mix, pour, roll, press, fill, steam, taste. Songpyeon, gangjeong, yakgwa and sikhye too. Pupils who slip are out and tap back in as helpers. The game gets harder with sneaky tricks and First, Then, Finally commands. Uses your class list.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🗣️ Speaking Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 20,
    "durationText": "15–20 min",
    "estimatedMinutes": 20,
    "xp": 25,
    "skills": [
      "Listening",
      "Physical Response",
      "Vocabulary",
      "Focus",
      "Action Verbs"
    ],
    "topic": "Unit 2 Chuseok Cooking and Treats",
    "topics": [
      "Kitchen actions: wash, mix, pour, add, roll, fill, press, steam, taste",
      "Chuseok foods: songpyeon, gangjeong, yakgwa, sikhye",
      "First, Then, Finally"
    ],
    "languageFocus": "Kitchen imperatives (mix, pour, roll, fill, press, steam, add); First, Then, Finally; Simon says rules",
    "activityMode": "Classroom / Physical Whole Group",
    "interactionType": "Teacher-Led Smartboard Physical Activity",
    "difficulty": "All Levels (Adaptive Speed)",
    "tags": [
      "simon-says",
      "tpr",
      "listening",
      "smartboard",
      "grade-3",
      "unit-2",
      "cooking",
      "chuseok",
      "names-elimination",
      "Game",
      "Unit 2"
    ],
    "learningObjectives": [
      "Respond to spoken kitchen imperatives (wash, mix, pour, roll, press, steam)",
      "Tell a real Simon command from a sneaky one (no Simon, or a different name)",
      "Follow a three-step command with First, Then, Finally",
      "Name Chuseok foods: songpyeon, gangjeong, yakgwa, sikhye"
    ],
    "teacherInstructions": "Open from the library on the smartboard: it starts with only the Chuseok kitchen topic. Choose your class and tap away any absent pupils. During the game tap the name of any pupil who moves by mistake: they are out and can become a helper who reads the next command. Pupils only MIME the actions (no real knives or heat). The last pupil standing wins, and you can give them +25 XP when you open the game from the platform.",
    "studentInstructions": "Listen carefully! Only do the action if Simon says! If Simon does not say it, freeze!",
    "route": "simon-says/index.html?grade=3&cat=cook",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "TPR Action Quests",
    "vocabulary": {
      "core": [
        "wash",
        "mix",
        "pour",
        "add",
        "roll",
        "fill",
        "press",
        "steam",
        "taste"
      ],
      "supporting": [
        "apron",
        "dough",
        "rice flour",
        "honey",
        "sesame",
        "songpyeon",
        "gangjeong",
        "yakgwa",
        "sikhye"
      ],
      "phonics": [
        "-ow: pour",
        "sh: wash",
        "st: stir, steam"
      ]
    },
    "grammar": {
      "focusPattern": "Simon says + [imperative]!",
      "formula": "Simon says: Mix the flour! / Roll small balls!",
      "formulas": [
        "Simon says + kitchen action: do it",
        "No Simon says: do not move",
        "First…, Then…, Finally…"
      ]
    },
    "clilDomain": "Kinesiology & Auditory Processing",
    "clilTheme": "Kinesiology & Auditory Processing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "👩‍🍳",
    "formula": "Simon says: Pour the juice! Then stir!",
    "url": "simon-says/index.html?grade=3&cat=cook",
    "worksheetUrl": null,
    "unit": 2,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 20,
    "sectionOrder": 80,
    "thumbnail": "assets/shelf/simon-says-grade3.webp",
    "thumbnailUrl": "assets/shelf/simon-says-grade3.webp"
  },
  {
    "id": "simon-says-grade4",
    "title": "⚓ Simon Says: Units 1–5 & MEB Classroom (Grade 4)",
    "description": "Whole-class smartboard Simon Says with Captain Coral for Grade 4. Commands come from Units 1–5 (Rabbit Hole, Secret Burrow, Old Market, Big Match, Sound Studio) and MEB Units 1–2. Pupils who slip are out and can become helpers. The game adds sneaky tricks and First… Then… combos. Uses your class list.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🗣️ Speaking Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "15–20 min",
    "estimatedMinutes": 20,
    "xp": 25,
    "skills": [
      "Listening",
      "Physical Response",
      "Vocabulary",
      "Focus",
      "Action Verbs"
    ],
    "topic": "Units 1–5 (Rabbit Hole, Secret Burrow, Old Market, Big Match, Sound Studio) & MEB Classroom",
    "topics": [
      "Units 1–2: rabbit, fell, chased, sleepy, brain, shelves, swallow, paid, grew, survive, evergreen, hibernate",
      "Units 3–5: market, money, coins, trade, barter, team, court, basket, coach, captain, score, practise, sound, noise, loud, quiet, rhythm, melody",
      "MEB Units 1–2: Turkey/Turkish, Japan/Japanese, German, window, door, forty & classroom instructions"
    ],
    "languageFocus": "Imperatives with Units 1–5 and MEB words; First… Then… combos; Simon says rules",
    "activityMode": "Classroom / Physical Whole Group",
    "interactionType": "Teacher-Led Smartboard Physical Activity",
    "difficulty": "All Levels (Adaptive Speed)",
    "tags": [
      "simon-says",
      "tpr",
      "listening",
      "smartboard",
      "grade-4",
      "unit-1",
      "unit-2",
      "names-elimination",
      "Game"
    ],
    "learningObjectives": [
      "Respond to spoken imperatives using Unit 1 and Unit 2 vocabulary",
      "Tell a real Simon command from a sneaky one (no Simon, or a different name)",
      "Follow two-step and past-tense story commands",
      "Practise the ai spelling pattern words in context"
    ],
    "teacherInstructions": "Open from the library on the smartboard. Choose your class and tap away any absent pupils. During the game tap the name of any pupil who moves by mistake: they are out and can become a helper who reads the next command. The game gets harder every few rounds. The last pupil standing wins, and you can give them +25 XP when you open the game from the platform.",
    "studentInstructions": "Listen carefully! Only do the action if Simon says! If Simon does not say it, freeze!",
    "route": "simon-says/index.html?grade=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"simonCardBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#064e3b\"/>\n            <stop offset=\"100%\" stop-color=\"#022c22\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#simonCardBg)\"/>\n        <rect x=\"20\" y=\"20\" width=\"160\" height=\"100\" rx=\"14\" fill=\"#042f2e\" stroke=\"#10b981\" stroke-width=\"2.5\"/>\n        <circle cx=\"100\" cy=\"55\" r=\"22\" fill=\"#10b981\" opacity=\"0.25\"/>\n        <text x=\"100\" y=\"62\" font-size=\"28\" text-anchor=\"middle\">🗣️</text>\n        <rect x=\"35\" y=\"86\" width=\"130\" height=\"22\" rx=\"11\" fill=\"#059669\"/>\n        <text x=\"100\" y=\"101\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">SIMON SAYS 🏆</text>\n      </svg>",
    "categoryGroup": "TPR Action Quests",
    "vocabulary": {
      "core": [
        "fall",
        "chase",
        "visualize",
        "skim",
        "hibernate",
        "survive",
        "adapt",
        "nest",
        "roof",
        "vet"
      ],
      "supporting": [
        "shelves",
        "sleepy",
        "creative",
        "shiver",
        "tiptoe",
        "howl",
        "hoot",
        "pine tree",
        "gold coins",
        "predator"
      ],
      "phonics": [
        "ai: sail, wait, paint, train, tail"
      ]
    },
    "grammar": {
      "focusPattern": "Simon says + [imperative]!",
      "formula": "Simon says: Hibernate like a bear!",
      "formulas": [
        "Simon says + imperative: do it",
        "Two-step commands: First…, then…",
        "Hide so the wolf cannot see you (so…can)",
        "Wave with your feet instead of your hands (instead of)"
      ]
    },
    "clilDomain": "Kinesiology & Auditory Processing",
    "clilTheme": "Kinesiology & Auditory Processing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "👑",
    "formula": "Simon says: Touch your [body part] and jump [number] times!",
    "url": "simon-says/index.html?grade=4",
    "worksheetUrl": null,
    "unit": 0,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 21,
    "sectionOrder": 81,
    "thumbnail": "assets/shelf/simon-says-grade4.webp",
    "thumbnailUrl": "assets/shelf/simon-says-grade4.webp"
  },
  {
    "id": "freeze-game",
    "aliases": [
      "the-20-energy-freeze-game",
      "energy-freeze",
      "brain-power-check"
    ],
    "title": "⚡ The 20% Energy Freeze Game",
    "description": "High-energy CLIL science and movement game demonstrating human metabolic energy. Kids dance and freeze to compare muscle stillness with the 20% fuel their brain burns while thinking!",
    "type": "game",
    "category": "CLIL & Science",
    "categoryLabel": "⚡ Biology & Neuroscience",
    "level": "A1 / A2",
    "cefrLevel": "A1+",
    "age": "Ages 7–11",
    "ageGroup": "7-11",
    "grade": "Grade 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 150,
    "skills": [
      "CLIL Human Biology",
      "Mental Arithmetic",
      "Sensory & Lobe Vocabulary",
      "Listening & Kinesthetic Response"
    ],
    "topic": "Brain Energy, Neurons, and the 4 Lobes",
    "topics": [
      "Physiology & Movement",
      "Muscle vs Brain Energy",
      "Sensory Awareness"
    ],
    "languageFocus": "My muscles stopped, but my brain burned energy! The frontal lobe thinks. The occipital lobe sees.",
    "activityMode": "Interactive Classroom Movement & Neuro-Science Challenge",
    "interactionType": "Dual Live Energy Gauges, Dancing vs Frozen Statue Stage, 528Hz Neuron Hum, Closed-Eyes Prompt Solver, Printable A4 Diploma",
    "difficulty": "Scaffolded A1 / A2",
    "tags": [
      "freeze-game",
      "brain-energy",
      "clil",
      "stem",
      "biology",
      "kinesthetic",
      "movement",
      "science",
      "Game"
    ],
    "learningObjectives": [
      "Contrast physical muscular kinetic energy (0% during complete stillness) with continuous cerebral metabolic energy (~20% fuel consumption at rest)",
      "Respond to rapid physical auditory cues by freezing immediately with eyes closed",
      "Execute cognitive mental arithmetic and visualization challenges during physical immobility",
      "Articulate how the brain remains active and alert even when the body is completely still"
    ],
    "teacherInstructions": "Launch on Smart Board. Lead the class in 120 BPM dancing, call FREEZE to drop muscle fuel to 0%, have students close eyes for the 528Hz neuron hum task, and call UNFREEZE for the physical answer reveal!",
    "studentInstructions": "Dance to the beat! When the music cuts, freeze like an ice statue with eyes closed, solve the secret brain task, and unfreeze to shout your answer!",
    "route": "freeze-game/index.html",
    "worksheet": "freeze-game/worksheet.html",
    "worksheetRoute": "freeze-game/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "⚡",
    "gradient": "linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #f97316 100%)",
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"freezeThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#090d16\"/>\n          <stop offset=\"50%\" stop-color=\"#1e1b4b\"/>\n          <stop offset=\"100%\" stop-color=\"#f97316\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#freezeThumbGrad)\"/>\n      <circle cx=\"100\" cy=\"65\" r=\"40\" fill=\"none\" stroke=\"#f97316\" stroke-width=\"2\" stroke-dasharray=\"6,4\"/>\n      <circle cx=\"100\" cy=\"65\" r=\"26\" fill=\"#38bdf8\" opacity=\"0.85\"/>\n      <text x=\"100\" y=\"73\" font-size=\"24\" text-anchor=\"middle\">❄️</text>\n      <rect x=\"18\" y=\"106\" width=\"164\" height=\"20\" rx=\"10\" fill=\"#ea580c\"/>\n      <text x=\"100\" y=\"120\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"8.5\" fill=\"#ffffff\" text-anchor=\"middle\" letter-spacing=\"0.5\">20% FREEZE GAME ⚡</text>\n    </svg>",
    "categoryGroup": "Exercise Physiology",
    "vocabulary": {
      "core": [
        "freeze",
        "muscle",
        "energy",
        "fuel",
        "stillness",
        "metabolism"
      ],
      "supporting": [
        "continuous",
        "synaptic",
        "kinetic",
        "cerebral",
        "immobility"
      ],
      "phonics": [
        "/fr/ in freeze",
        "/m/ in muscle"
      ]
    },
    "grammar": {
      "focusPattern": "While the body is [still], the brain uses [20%] of your energy",
      "formula": "While the body is frozen at 0% muscle energy, the brain uses 20% of resting fuel.",
      "formulas": [
        "While + Subject + is + Adjective, Subject + Verb + Object",
        "Muscle energy drops to 0%, but brain energy stays at 20%"
      ]
    },
    "clilDomain": "Muscle Kinetic Energy vs Cerebral Metabolism",
    "clilTheme": "Muscle Kinetic Energy vs Cerebral Metabolism",
    "status": "archived",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "formula": "While the body is frozen at 0% muscle energy, the brain uses 20% of resting fuel.",
    "url": "freeze-game/index.html",
    "worksheetUrl": "freeze-game/worksheet.html",
    "unit": 0,
    "track": "English",
    "gameKind": "speaking",
    "gameOrder": 45,
    "sectionOrder": 82
  },
  {
    "id": "dino-arena",
    "aliases": [
      "dino-clash",
      "top-trumps-dino",
      "paleo-clash",
      "dino-battle"
    ],
    "title": "🦖 Dino Arena: Cretaceous Adaptations & Clash",
    "description": "Commercial 70-Minute (2-Lesson) 7-Stage CLIL arcade module (Grade 3–4 | CEFR A1+–A2 | 200 XP). Lesson 1 (Prehistoric Anatomy & Comparison): 1. Mystery Silhouette & Roar Chamber, 2. 3D Hologram Anatomy Scanner, 3. Diet Airlock Sorter, 4. Comparative Balance Scale Gym; Lesson 2 (Arena Clash & Field Report): 5. 1v1 Cretaceous Showdown Arena, 6. Paleontologist Teleprompter Studio, 7. Exit Diagnostic & Printable Field Passport.",
    "type": "game",
    "category": "CLIL & Science",
    "categoryLabel": "🦖 Paleontology & Top Trumps",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 7–11",
    "ageGroup": "7–11",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 70,
    "durationText": "70 min (2 Lessons)",
    "estimatedMinutes": 70,
    "xp": 200,
    "skills": [
      "Silhouette & Prehistoric Roar Deduction",
      "CLIL Diet Classification & Anatomical Adaptations",
      "Comparative Adjective Sentence Building (-er than)",
      "Top Trumps 1v1 Stat Clash Analysis",
      "Spoken Teleprompter Karaoke Presentation",
      "Diagnostic Exit Assessment"
    ],
    "topic": "Dinosaurs, Comparative Adjectives, Animal Adaptations & Paleontology",
    "topics": [
      "Paleontology",
      "Comparative Adjectives",
      "Animal Adaptations",
      "Cretaceous Period",
      "Diet Classification"
    ],
    "languageFocus": "Comparative Adjectives: [Dino A] is [bigger / faster / heavier / longer] than [Dino B]. Classification & Function: [Dino] is a [carnivore / herbivore]. It has [sharp claws / horns / armor] to [hunt / protect itself].",
    "activityMode": "6-Stage Interactive CLIL Master Arcade / Smart Board Challenge",
    "interactionType": "Silhouette Mystery Chamber, Drag & Drop Diet Crates, Digital Balance Scale Beam, Top Trumps 65/35 Cards, Slap Winner Stamps, Teleprompter Karaoke, Diagnostic Exit Passport",
    "difficulty": "Grade 3–5 (A1+–A2)",
    "tags": [
      "dino-arena",
      "dinosaurs",
      "top-trumps",
      "comparatives",
      "clil",
      "science",
      "paleontology",
      "speech-karaoke",
      "guessing-game",
      "sentence-builder",
      "Game",
      "Unit 4"
    ],
    "learningObjectives": [
      "Identify dinosaurs by silhouette, roar, and anatomical clues.",
      "Classify dinosaurs by diet (carnivore vs. herbivore) based on teeth and adaptations.",
      "Construct comparative adjective sentences using physical digital balance mechanics.",
      "Compare dinosaur physical stats in 1v1 Top Trumps showdown battles.",
      "Deliver a 3-part oral teleprompter report with calibrated speech synthesis.",
      "Demonstrate mastery in a 3-question diagnostic checkpoint and export a printable Field Passport."
    ],
    "teacherInstructions": "Run through all 6 sequential stages: 1. Silhouette Guessing Hook (audio cues + 3 clues), 2. CLIL Diet Sorter (teeth inspection + drag/drop crates), 3. Grammar Gym (interactive balance scale + sentence formula builder), 4. 1v1 Battle Arena (8 Top Trumps clash rounds), 5. Teleprompter Studio (karaoke speech presentation), 6. Exit Checkpoint (diagnostic quiz + A4 printable passport).",
    "studentInstructions": "Enter the 6-stage Dino Arena! Solve the silhouette mysteries, sort dinosaur diets, balance giant prehistoric titans, clash in 1v1 showdowns, broadcast your discovery, and earn your Certified Field Passport!",
    "route": "dino-arena/index.html",
    "worksheetRoute": "dino-arena/worksheet.html",
    "featured": true,
    "thumbnailIcon": "🦕",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e1b4b 50%, #059669 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"dinoArenaThumbGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#070a14\"/>\n          <stop offset=\"50%\" stop-color=\"#151f38\"/>\n          <stop offset=\"100%\" stop-color=\"#f59e0b\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#dinoArenaThumbGrad)\"/>\n      <ellipse cx=\"100\" cy=\"105\" rx=\"55\" ry=\"18\" fill=\"#f59e0b\" opacity=\"0.3\"/>\n      <ellipse cx=\"100\" cy=\"102\" rx=\"42\" ry=\"12\" fill=\"#0c1222\" stroke=\"#f59e0b\" stroke-width=\"2\"/>\n      <text x=\"100\" y=\"72\" font-size=\"44\" text-anchor=\"middle\">🦖</text>\n    </svg>",
    "categoryGroup": "Science & Paleontology",
    "vocabulary": {
      "core": [
        "carnivore",
        "herbivore",
        "claws",
        "horns",
        "armor",
        "heavy",
        "fast"
      ],
      "supporting": [
        "predator",
        "tail club",
        "protect",
        "weight",
        "extinct"
      ],
      "phonics": [
        "/k/ in carnivore",
        "/h/ in herbivore",
        "/kl/ in claws"
      ]
    },
    "grammar": {
      "focusPattern": "[Dino A] is [comparative] than [Dino B] / It has [feature] to [action]",
      "formula": "[Dino A] is [bigger / faster / heavier] than [Dino B] / It has [feature] to [action]",
      "formulas": [
        "T-Rex is bigger than Velociraptor.",
        "Velociraptor is faster than T-Rex.",
        "Triceratops has three horns to fight predators."
      ]
    },
    "clilDomain": "Paleontology & Animal Biology",
    "clilTheme": "Prehistoric Fauna & Physical Adaptations",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "trackOrder": 2,
    "formula": "[Dino A] is [bigger / faster / heavier] than [Dino B] / It has [feature] to [action]",
    "status": "archived",
    "worksheetUrl": "dino-arena/worksheet.html",
    "url": "dino-arena/index.html",
    "unit": 4,
    "track": "Science",
    "gameKind": "quest",
    "gameOrder": 50,
    "sectionOrder": 84
  },
  {
    "id": "dino-dig",
    "aliases": [
      "dino",
      "dinosaurs",
      "prehistoric-lab",
      "past-tense-dino"
    ],
    "title": "🦕 Dino Dig: Prehistoric Past Tense Lab",
    "description": "Commercial-grade arcade paleontology showdown (CEFR A1–A2 | 200 XP). Excavate ancient fossils, master regular (-ed) vs. irregular past simple verbs, stamp classifications with 3D physical tactile feedback, and present museum exhibits with calibrated karaoke speech synthesis!",
    "type": "game",
    "category": "CLIL & Science",
    "categoryLabel": "🦕 Paleontology & Past Tense",
    "level": "A1 / A2",
    "cefrLevel": "A1–A2",
    "age": "Ages 8–12",
    "ageGroup": "8-12",
    "grade": "Grade 3–6",
    "grades": [
      "Grade 3",
      "Grade 4",
      "Grade 5",
      "Grade 6"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 200,
    "skills": [
      "Regular Past Simple Verbs (-ed)",
      "Irregular Past Simple Verbs",
      "Paleontology & Fossil Classification",
      "Interactive Speech Presentation",
      "Tactile Arcade Decision Making"
    ],
    "topic": "Prehistoric Life, Dinosaurs, Excavation & Past Simple Grammar",
    "topics": [
      "Dinosaurs & Prehistoric World",
      "Fossils & Excavation",
      "Regular vs Irregular Past Verbs",
      "Museum Presentations",
      "Scientific Inquiry"
    ],
    "languageFocus": "Regular Past Simple: discovered, hunted, roared, protected, lived, climbed, walked, escaped. Irregular Past Simple: dug, found, ate, flew, ran, saw, swam. Formula: Subject + Past Verb + Object.",
    "activityMode": "Tactile Single-Focus Arena / Classroom Smart Board Challenge",
    "interactionType": "65/35 Full-Bleed Arena Cards, 3D Push Buttons, Tactile Rubber-Stamp Slam, Calibrated Speech Karaoke, Printable Dossier",
    "difficulty": "Grade 3–6 (A1–A2)",
    "tags": [
      "dinosaur",
      "fossils",
      "past-tense",
      "regular-verbs",
      "irregular-verbs",
      "paleontology",
      "clil",
      "science",
      "grammar",
      "speech-karaoke",
      "Game",
      "Unit 4"
    ],
    "learningObjectives": [
      "Identify and classify regular past tense verbs with -ed ending versus irregular vowel-change verbs",
      "Accurately use 10+ target prehistoric verbs in descriptive past simple sentences",
      "Explore 5 iconic dinosaur species and their unique prehistoric adaptations",
      "Deliver a guided museum teleprompter exhibit report with calibrated pronunciation support",
      "Complete and print an A4 Fossil Excavation Field Dossier with blueprint diagram"
    ],
    "teacherInstructions": "Launch on interactive display or assign as independent practice. In Phase 1, students scan specimens and listen to native pronunciation. In Phase 2, students use 3D buttons or keyboard hotkeys [R] and [I] to sort 15 fossils into Regular and Irregular verbs. In Phase 3, students read aloud with the karaoke teleprompter before printing their Field Dossier.",
    "studentInstructions": "Grab your paleontology hammer! Identify whether excavated dinosaur verbs are Regular (-ed) or Irregular to build a massive score streak. Then step up to the museum teleprompter to present your discoveries!",
    "route": "dino-dig/index.html",
    "featured": true,
    "thumbnailIcon": "🦕",
    "gradient": "linear-gradient(135deg, #090d16 0%, #1e293b 50%, #f59e0b 100%)",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "thumbnailSvg": "<svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n      <defs>\n        <linearGradient id=\"dinoGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"#090d16\"/>\n          <stop offset=\"50%\" stop-color=\"#1e293b\"/>\n          <stop offset=\"100%\" stop-color=\"#f59e0b\"/>\n        </linearGradient>\n      </defs>\n      <rect width=\"200\" height=\"140\" fill=\"url(#dinoGrad)\"/>\n      <ellipse cx=\"100\" cy=\"105\" rx=\"55\" ry=\"18\" fill=\"#f59e0b\" opacity=\"0.3\"/>\n      <ellipse cx=\"100\" cy=\"102\" rx=\"42\" ry=\"12\" fill=\"#0f172a\" stroke=\"#38bdf8\" stroke-width=\"2\"/>\n      <text x=\"100\" y=\"72\" font-size=\"44\" text-anchor=\"middle\">🦕</text>\n    </svg>",
    "categoryGroup": "Paleontology & CLIL Science",
    "vocabulary": {
      "core": [
        "fossil",
        "excavate",
        "skeleton",
        "discovered",
        "dug",
        "found",
        "hunted",
        "roared"
      ],
      "supporting": [
        "claws",
        "amber",
        "herbivore",
        "carnivore",
        "footprint",
        "prehistoric",
        "specimen"
      ],
      "phonics": [
        "/-ed/ voiced /d/ in roared, lived",
        "/-ed/ unvoiced /t/ in walked, hunted",
        "/-ed/ syllable /ɪd/ in protected"
      ]
    },
    "grammar": {
      "focusPattern": "Subject + Past Simple Verb + Prepositional Phrase",
      "formula": "Regular: Base + -ed (discover ➔ discovered). Irregular: Vowel / Form Change (dig ➔ dug, find ➔ found).",
      "formulas": [
        "Regular Past Simple: Base + -ed / -d",
        "Irregular Past Simple: Unique Past Form (dig -> dug, fly -> flew)"
      ]
    },
    "clilDomain": "Paleontology & Earth History",
    "clilTheme": "Prehistoric Life & Fossil Evidence",
    "status": "archived",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "formula": "Regular: Base + -ed (discover ➔ discovered). Irregular: Vowel / Form Change (dig ➔ dug, find ➔ found).",
    "url": "dino-dig/index.html",
    "worksheetUrl": "dino-dig/worksheet.html",
    "worksheetRoute": "dino-dig/worksheet.html",
    "unit": 4,
    "track": "Science",
    "gameKind": "quest",
    "gameOrder": 51,
    "sectionOrder": 85
  },
  {
    "id": "biome-crafter",
    "aliases": [
      "minecraft-survival",
      "night-survival",
      "voxel-crafter",
      "biome-survival"
    ],
    "title": "⛏️ Biome Crafter: The Night Survival (70-Min Master Arc)",
    "description": "8-Stage interactive voxel survival & CLIL science arcade module. Explore 4 biomes, harvest timber and cobblestone in the mining airlock, craft tier-upgraded pickaxes, sort emergency supplies during sunset, assemble a 3x3 tactical shelter forge, repel midnight creepers, and broadcast a 3-sentence teleprompter report!",
    "category": "CLIL & Science",
    "categoryGroup": "Earth, Space & Natural Science",
    "cefrLevel": "A1–A1+",
    "level": "A1+",
    "ageGroup": "7–11",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4",
      "Grade 5"
    ],
    "xp": 200,
    "duration": 70,
    "durationText": "70 min (2 Lessons)",
    "estimatedMinutes": 70,
    "type": "game",
    "topics": [
      "Earth Science & Biomes",
      "Materials & Tools",
      "Infinitives of Purpose",
      "Nocturnal Animal Adaptations",
      "3x3 Tactical Crafting"
    ],
    "learningObjectives": [
      "Express quantities and materials using: 'I need [number] [material] to make a [tool/item].'",
      "Formulate infinitives of purpose: 'We use [item] to [verb] the [object].'",
      "Recognize environmental survival conditions: 'When the sun sets, we must build a shelter to survive!'",
      "Classify survival gear vs. luxury items under timed sunset pressure.",
      "Execute modular recipe patterns on an interactive 3x3 crafting grid."
    ],
    "teacherInstructions": "Run through 8 sequential stages across 2 35-minute lessons: Lesson 1 (Biome Scanner, Mining Airlock, Tool Smithing, Sunset Drill), Lesson 2 (3x3 Shelter Forge, Creeper Defense, Teleprompter Studio, Diagnostic Checkpoint & Field Manual).",
    "route": "biome-crafter/index.html",
    "worksheet": "biome-crafter/worksheet.html",
    "worksheetRoute": "biome-crafter/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "⛏️",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e1b4b 50%, #10b981 100%)",
    "tags": [
      "biome",
      "minecraft",
      "voxel",
      "crafting",
      "materials",
      "clil",
      "science",
      "survival",
      "night",
      "Game",
      "Unit 3"
    ],
    "vocabulary": {
      "core": [
        "wood",
        "stone",
        "iron",
        "coal",
        "stick",
        "torch",
        "door",
        "pickaxe",
        "sword",
        "shelter"
      ],
      "supporting": [
        "chop",
        "mine",
        "craft",
        "light",
        "block",
        "protect",
        "survive",
        "workbench",
        "bedrock",
        "sunset"
      ]
    },
    "grammar": {
      "focusPattern": "I need [number] [material] to make / We use [item] to [verb]",
      "formula": "I need [number] [material] to make a [item]. / We use [item] to [verb].",
      "formulas": [
        "I need 3 wood to make a door.",
        "We use torches to light the shelter.",
        "When the sun sets, we must build a shelter to survive!"
      ]
    },
    "clilDomain": "Earth Science, Materials & Environmental Engineering",
    "clilTheme": "Ecosystem Resources & Structural Defense",
    "trackId": "track-1",
    "trackTitle": "🌍 Earth, Space & Natural Science",
    "trackOrder": 5,
    "formula": "I need [materials] to make / We use [item] to [verb]",
    "status": "archived",
    "worksheetUrl": "biome-crafter/worksheet.html",
    "url": "biome-crafter/index.html",
    "unit": 3,
    "track": "Science",
    "gameKind": "quest",
    "gameOrder": 52,
    "sectionOrder": 86
  },
  {
    "id": "twin-gates",
    "aliases": [
      "crystal-citadel",
      "twin-doors",
      "citadel-escape",
      "the-twin-gates"
    ],
    "title": "🚪 Mystery of the Twin Gates: Escape the Sky Castle",
    "description": "5-Scene narrative interactive story quest for primary ESL learners. The Sky Castle is shaking! Solve hazards in each room using inventory tools (light dark cellars with torches, feed hungry beasts bread, cross abyss bridges with stones), choose colossal 3D doors, unlock the Grand Sky Gate, and broadcast a 3-sentence teleprompter report to launch the Golden Airship!",
    "category": "Language & Quests",
    "categoryGroup": "Communication & Interactive Storytelling",
    "cefrLevel": "A1",
    "level": "A1",
    "ageGroup": "7–10",
    "grade": "Grade 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "xp": 150,
    "duration": 35,
    "durationText": "35–40 min",
    "estimatedMinutes": 35,
    "type": "game",
    "topics": [
      "Room Hazards & Solutions",
      "Direction & Door Choices",
      "Tool Purpose Formulas",
      "3-Layer Scene Architecture",
      "Live Karaoke Teleprompter"
    ],
    "learningObjectives": [
      "Describe environmental conditions: 'It is [dark / cold / hungry / broken].'",
      "Formulate action and solution sentences: 'I use the [torch / bread / key] to [see / feed / open].'",
      "Express directional choices: 'Let's go through the [left / right] door!'",
      "Perform a 3-sentence speaking ceiling broadcast with calibrated karaoke teleprompter timing."
    ],
    "teacherInstructions": "Guide students through 5 cinematic scenes: Scene 1 (Dark Cellar & Wall Sconce), Scene 2 (Hungry Beast Den & Warm Bread), Scene 3 (Abyss Bridge & Stepping Stones), Scene 4 (Grand Sky Gate & Golden Key), and Scene 5 (Golden Airship Launch & Teleprompter).",
    "route": "twin-gates/index.html",
    "worksheet": "twin-gates/worksheet.html",
    "worksheetRoute": "twin-gates/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "🚪",
    "gradient": "linear-gradient(135deg, #060911 0%, #0369a1 50%, #f59e0b 100%)",
    "tags": [
      "story",
      "interactive",
      "citadel",
      "gates",
      "directions",
      "teleprompter",
      "clil",
      "speaking",
      "riddle",
      "airship",
      "Game"
    ],
    "vocabulary": {
      "core": [
        "gate",
        "door",
        "shield",
        "torch",
        "gear",
        "crystal",
        "left",
        "right",
        "behind",
        "airship"
      ],
      "supporting": [
        "freeze",
        "melt",
        "power",
        "launch",
        "citadel",
        "guardian",
        "riddle",
        "bridge",
        "chasm",
        "sunrise"
      ]
    },
    "grammar": {
      "focusPattern": "Go through the [left/right] door! / I need [item] to [verb]",
      "formula": "Go through the [left / right] door! / I need a [tool] to [verb] the [object].",
      "formulas": [
        "Go through the left door! I hear cold wind.",
        "I need a torch to melt the ice for the Yeti.",
        "We use a bronze gear to power the lift.",
        "We launched the Golden Airship — mission complete!"
      ]
    },
    "clilDomain": "Interactive Storytelling & Spatial Navigation",
    "clilTheme": "Fantasy Quests & Cause-and-Effect Decisions",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "trackOrder": 4,
    "formula": "Go through the [direction] door / I need [tool] to [verb]",
    "status": "archived",
    "worksheetUrl": "twin-gates/worksheet.html",
    "url": "twin-gates/index.html",
    "unit": 0,
    "track": "English",
    "gameKind": "quest",
    "gameOrder": 53,
    "sectionOrder": 87
  },
  {
    "id": "firefighter",
    "title": "Fire Station Adventure",
    "description": "Interactive story about firefighters, emergency equipment, siren audio, and a tap-to-extinguish water hose simulation.",
    "type": "game",
    "category": "CLIL & Science",
    "categoryLabel": "📖 Interactive Stories",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 7–9",
    "ageGroup": "7-8",
    "grade": "Grades 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 60,
    "skills": [
      "Speaking",
      "Listening",
      "Vocabulary"
    ],
    "topic": "Community Helpers & Emergencies",
    "topics": [
      "Community Helpers",
      "Fire Safety & Prevention",
      "Emergency Protocols"
    ],
    "languageFocus": "Action verbs & Community Helper vocabulary (hose, helmet, alarm, rescue)",
    "activityMode": "Classroom / Whole Group",
    "interactionType": "Interactive Story & Hose Drill",
    "difficulty": "Beginner",
    "tags": [
      "firefighter",
      "emergency",
      "community",
      "story",
      "listening",
      "safety",
      "Game"
    ],
    "learningObjectives": [
      "Describe the duties, protective equipment, and rescue vehicles of municipal firefighters",
      "Practice emergency communication formulas: reporting location, hazards, and emergency status",
      "Sequence fire safety protocol procedures (Stop, Drop, and Roll / Evacuation Drills)",
      "Roleplay emergency dispatcher and firefighter radio conversations"
    ],
    "teacherInstructions": "Lead whole-class choral drill of emergency action verbs. Let students take turns operating the interactive water hose simulator.",
    "studentInstructions": "Sound the fire alarm, put on your gear, and work with your squad to put out the fire!",
    "route": "firefighter/index.html",
    "worksheet": "firefighter/worksheet.html",
    "worksheetRoute": "firefighter/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <rect width=\"200\" height=\"140\" fill=\"#fee2e2\"/>\n        <rect x=\"25\" y=\"30\" width=\"150\" height=\"110\" rx=\"4\" fill=\"#fca5a5\"/>\n        <rect x=\"50\" y=\"65\" width=\"100\" height=\"75\" rx=\"3\" fill=\"#ef4444\"/>\n        <line x1=\"50\" y1=\"85\" x2=\"150\" y2=\"85\" stroke=\"#dc2626\" stroke-width=\"2\"/>\n        <line x1=\"50\" y1=\"105\" x2=\"150\" y2=\"105\" stroke=\"#dc2626\" stroke-width=\"2\"/>\n        <line x1=\"50\" y1=\"125\" x2=\"150\" y2=\"125\" stroke=\"#dc2626\" stroke-width=\"2\"/>\n        <rect x=\"68\" y=\"85\" width=\"64\" height=\"42\" rx=\"4\" fill=\"#b91c1c\"/>\n        <rect x=\"74\" y=\"90\" width=\"52\" height=\"16\" rx=\"2\" fill=\"#bae6fd\"/>\n        <circle cx=\"80\" cy=\"122\" r=\"6\" fill=\"#1e293b\"/>\n        <circle cx=\"120\" cy=\"122\" r=\"6\" fill=\"#1e293b\"/>\n        <rect x=\"94\" y=\"80\" width=\"12\" height=\"5\" rx=\"1\" fill=\"#38bdf8\"/>\n      </svg>",
    "categoryGroup": "Community Civics & Safety",
    "vocabulary": {
      "core": [
        "firefighter",
        "hose",
        "helmet",
        "ladder",
        "engine",
        "rescue",
        "emergency"
      ],
      "supporting": [
        "hydrant",
        "smoke detector",
        "siren",
        "extinguisher",
        "dispatcher"
      ],
      "phonics": [
        "/f/ in firefighter",
        "/h/ in hose"
      ]
    },
    "grammar": {
      "focusPattern": "Firefighters use a [tool] to [verb] and protect people",
      "formula": "Firefighters use high-pressure hoses and ladders to rescue citizens from fires.",
      "formulas": [
        "Purpose: Subject + uses + Tool + to + Base Verb",
        "Emergency Imperative: In case of fire, do not [Verb], always [Verb]!"
      ]
    },
    "clilDomain": "Fire Safety & Municipal Emergency Services",
    "clilTheme": "Fire Safety & Municipal Emergency Services",
    "status": "archived",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "thumbnailIcon": "🚒",
    "formula": "Firefighters use high-pressure hoses and ladders to rescue citizens from fires.",
    "url": "firefighter/index.html",
    "worksheetUrl": "firefighter/worksheet.html",
    "unit": 0,
    "track": "English",
    "gameKind": "quest",
    "gameOrder": 57,
    "sectionOrder": 89
  },
  {
    "id": "monster-day",
    "title": "Build Your Own Monster!",
    "description": "Interactive real-time SVG monster creator workshop practicing body parts, colors, numbers, and 'It has got / I have got...' with speaking, listening, and secret monster modes.",
    "type": "game",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎮 Classroom Games",
    "level": "Pre-A1–A1+",
    "cefrLevel": "A1",
    "age": "Ages 5–9",
    "ageGroup": "5-8",
    "grade": "Grades 1–4",
    "grades": [
      "Grade 1",
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 30,
    "durationText": "25–35 min",
    "estimatedMinutes": 30,
    "xp": 60,
    "skills": [
      "Speaking",
      "Vocabulary",
      "Listening",
      "Writing"
    ],
    "topic": "Body Parts & Descriptive Adjectives",
    "topics": [
      "Body Parts & Anatomy",
      "Adjective Order & Describing Monsters",
      "Have got / Has got"
    ],
    "languageFocus": "It has got [number] [color] [body parts] / I have got...",
    "activityMode": "Interactive Creator Wizard / Whiteboard / Partner Challenges",
    "interactionType": "Real-Time SVG Monster Builder with 12-Step Customizer & Speech Engine",
    "difficulty": "Scaffolded (Pre-A1 to A1+)",
    "tags": [
      "monster",
      "body-parts",
      "colors",
      "have-got",
      "adjectives",
      "creative",
      "speaking",
      "listening",
      "Game"
    ],
    "learningObjectives": [
      "Use body part vocabulary (horns, claws, tentacles, wings, fangs) in creative descriptions",
      "Apply 'have got' and 'has got' in affirmative, negative, and interrogative sentences",
      "Follow color and quantity adjective order (e.g., 'three sharp purple horns')",
      "Build a custom digital monster and recite its morphological profile to the class"
    ],
    "teacherInstructions": "Have students dictate monster features to a student operator at the whiteboard, then have everyone write a 3-sentence description in their notebooks.",
    "studentInstructions": "Choose body, eyes, horns, colors, and accessories to build your custom monster, then describe what it has got!",
    "route": "monster-day/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <defs>\n          <linearGradient id=\"monsterThumbBg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#4c1d95\"/>\n            <stop offset=\"50%\" stop-color=\"#7c3aed\"/>\n            <stop offset=\"100%\" stop-color=\"#db2777\"/>\n          </linearGradient>\n        </defs>\n        <rect width=\"200\" height=\"140\" fill=\"url(#monsterThumbBg)\"/>\n        <!-- Horns -->\n        <polygon points=\"68,38 52,14 80,28\" fill=\"#fbbf24\"/>\n        <polygon points=\"132,38 148,14 120,28\" fill=\"#fbbf24\"/>\n        <!-- Monster Body -->\n        <rect x=\"55\" y=\"30\" width=\"90\" height=\"74\" rx=\"36\" fill=\"#a855f7\" stroke=\"#ffffff\" stroke-width=\"2.5\"/>\n        <!-- 3 Eyes -->\n        <circle cx=\"76\" cy=\"52\" r=\"10\" fill=\"#ffffff\"/><circle cx=\"76\" cy=\"52\" r=\"4.5\" fill=\"#0f172a\"/><circle cx=\"74\" cy=\"50\" r=\"1.5\" fill=\"#ffffff\"/>\n        <circle cx=\"100\" cy=\"46\" r=\"13\" fill=\"#ffffff\"/><circle cx=\"100\" cy=\"46\" r=\"6\" fill=\"#0f172a\"/><circle cx=\"98\" cy=\"43\" r=\"2\" fill=\"#ffffff\"/>\n        <circle cx=\"124\" cy=\"52\" r=\"10\" fill=\"#ffffff\"/><circle cx=\"124\" cy=\"52\" r=\"4.5\" fill=\"#0f172a\"/><circle cx=\"122\" cy=\"50\" r=\"1.5\" fill=\"#ffffff\"/>\n        <!-- Smile & Teeth -->\n        <path d=\"M 76 76 Q 100 96 124 76\" fill=\"#4c1d95\" stroke=\"#ffffff\" stroke-width=\"2\"/>\n        <polygon points=\"86,77 92,86 98,78\" fill=\"#ffffff\"/>\n        <polygon points=\"102,78 108,86 114,77\" fill=\"#ffffff\"/>\n        <!-- Label Badge -->\n        <rect x=\"25\" y=\"112\" width=\"150\" height=\"20\" rx=\"10\" fill=\"#fde047\"/>\n        <text x=\"100\" y=\"126\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"9.5\" fill=\"#581c87\" text-anchor=\"middle\" letter-spacing=\"0.5\">BUILD YOUR MONSTER! 👾</text>\n      </svg>",
    "categoryGroup": "Monster Morphology",
    "vocabulary": {
      "core": [
        "horn",
        "tail",
        "wing",
        "claw",
        "eye",
        "fang",
        "fur",
        "monster"
      ],
      "supporting": [
        "tentacle",
        "scale",
        "spooky",
        "fuzzy",
        "gigantic",
        "slimy"
      ],
      "phonics": [
        "/h/ in horn",
        "/w/ in wing",
        "/cl/ in claw"
      ]
    },
    "grammar": {
      "focusPattern": "My monster has got [number] [adjective] [body parts]",
      "formula": "My monster has got [three] [sharp] [purple horns] and [two big wings].",
      "formulas": [
        "Subject + have/has got + [Number] + [Adjective] + [Plural Noun]",
        "Has it got [Body Part]? Yes, it has. / No, it hasn't."
      ]
    },
    "clilDomain": "Anatomy Description & Attribute Formulas",
    "clilTheme": "Anatomy Description & Attribute Formulas",
    "status": "archived",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "👾",
    "formula": "My monster has got [three] [sharp] [purple horns] and [two big wings].",
    "url": "monster-day/index.html",
    "worksheetUrl": null,
    "unit": 0,
    "track": "English",
    "gameKind": "quest",
    "gameOrder": 58,
    "sectionOrder": 90
  },
  {
    "id": "quiz-g3-u14",
    "title": "📝 Units 1–4 Diagnostic Quiz (Grade 3, Forms A/B): Listening, Words, Reading & Writing",
    "subtitle": "Grade 3 • Units 1–4 Assessment • Version A, Version B, Listening Script, Answer Key & Class Record",
    "description": "Printable and interactive Smartboard Units 1–4 assessment for Grade 3 (Forms A & B) covering Young Inventors, Chuseok & Mars Harvest, It Keeps Changing / The Bear and I, and The Mona Lisa & The Angry Mountain.",
    "type": "quiz",
    "track": "Quizzes",
    "unit": 4,
    "lessonOrder": 8,
    "category": "Assessment & Quizzes",
    "categoryLabel": "📝 Unit Quizzes & Progress Checks",
    "categoryGroup": "Unit 4: What Happened?",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "level": "A1",
    "cefrLevel": "A1",
    "duration": 40,
    "durationText": "40 min",
    "xp": 150,
    "skills": [
      "Listening",
      "Vocabulary",
      "Reading",
      "Writing"
    ],
    "topic": "Units 1–4 Cumulative Check (Grade 3)",
    "topics": [
      "Units 1–4 Assessment",
      "Forms A & B",
      "Listening & Reading"
    ],
    "languageFocus": "Units 1–4 vocabulary, grammar, phonics (-st, -nd), and reading comprehension",
    "tags": [
      "Quiz",
      "Unit 4",
      "Grade 3",
      "Forms A/B",
      "Printable"
    ],
    "route": "quiz-g3-units1-4/index.html",
    "PlayableURL": "quiz-g3-units1-4/index.html",
    "url": "quiz-g3-units1-4/index.html",
    "thumbnailIcon": "📝",
    "status": "active",
    "featured": true,
    "sectionOrder": 91
  },
  {
    "id": "rev-g3-1",
    "title": "✍️ Unit 4 Printable Revision 1 (Grade 3): Words, Star-Level Writing, Exit Tickets & Key",
    "subtitle": "Grade 3 • Printable Revision Pack 1 • Words, Writing Sheet, Exit Tickets & Teacher Key",
    "description": "Printable Grade 3 revision worksheet pack with star-level writing scaffolds, vocabulary practice, exit tickets, and teacher answer key.",
    "type": "worksheet",
    "track": "Worksheets",
    "isWorksheet": true,
    "unit": 4,
    "lessonOrder": 9,
    "category": "Revision & Printables",
    "categoryLabel": "🖨️ Printable Worksheets & Packs",
    "categoryGroup": "Unit 4: What Happened?",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "level": "A1",
    "cefrLevel": "A1",
    "duration": 35,
    "durationText": "35 min",
    "xp": 100,
    "skills": [
      "Vocabulary",
      "Writing",
      "Grammar"
    ],
    "topic": "Grade 3 Revision 1: Words & Writing",
    "topics": [
      "Printable Revision",
      "Writing Scaffolds",
      "Exit Tickets"
    ],
    "languageFocus": "Target vocabulary and scaffolded sentence/paragraph writing",
    "tags": [
      "Worksheet",
      "Printable",
      "Unit 4",
      "Grade 3",
      "Revision"
    ],
    "route": "revision-pack/g3-revision-1.html",
    "PlayableURL": "revision-pack/g3-revision-1.html",
    "url": "revision-pack/g3-revision-1.html",
    "worksheet": "revision-pack/g3-revision-1.html",
    "worksheetRoute": "revision-pack/g3-revision-1.html",
    "worksheetUrl": "revision-pack/g3-revision-1.html",
    "thumbnailIcon": "✍️",
    "status": "active",
    "featured": true,
    "sectionOrder": 92
  },
  {
    "id": "rev-g3-2",
    "title": "📖 Unit 4 Printable Revision 2 (Grade 3): Reading Texts, Fact Cards, Writing & Key",
    "subtitle": "Grade 3 • Printable Revision Pack 2 • Story, Fact Cards, Writing Page, Exit Tickets & Key",
    "description": "Printable Grade 3 reading and writing revision pack featuring a story, fact cards, guided writing page, exit tickets, and teacher answer key.",
    "type": "worksheet",
    "track": "Worksheets",
    "isWorksheet": true,
    "unit": 4,
    "lessonOrder": 10,
    "category": "Revision & Printables",
    "categoryLabel": "🖨️ Printable Worksheets & Packs",
    "categoryGroup": "Unit 4: What Happened?",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "level": "A1",
    "cefrLevel": "A1",
    "duration": 35,
    "durationText": "35 min",
    "xp": 100,
    "skills": [
      "Reading",
      "Writing",
      "Vocabulary"
    ],
    "topic": "Grade 3 Revision 2: Reading & Writing",
    "topics": [
      "Reading Comprehension",
      "Fact Cards",
      "Guided Writing"
    ],
    "languageFocus": "Story comprehension, fact extraction, and guided writing",
    "tags": [
      "Worksheet",
      "Printable",
      "Unit 4",
      "Grade 3",
      "Revision"
    ],
    "route": "revision-pack/g3-revision-2.html",
    "PlayableURL": "revision-pack/g3-revision-2.html",
    "url": "revision-pack/g3-revision-2.html",
    "worksheet": "revision-pack/g3-revision-2.html",
    "worksheetRoute": "revision-pack/g3-revision-2.html",
    "worksheetUrl": "revision-pack/g3-revision-2.html",
    "thumbnailIcon": "📖",
    "status": "active",
    "featured": true,
    "sectionOrder": 93
  },
  {
    "id": "rev-g4a-1",
    "title": "📖 Unit 4 Printable Revision 1 (Grade 4A): Two Reading Texts, Writing Page, Exit Tickets & Key",
    "subtitle": "Grade 4A • Printable Revision Pack • Reading Texts, Writing Sheet, Exit Tickets & Teacher Key",
    "description": "Printable Grade 4A reading and writing revision pack with two reading passages, structured writing page, exit tickets, and teacher key.",
    "type": "worksheet",
    "track": "Worksheets",
    "isWorksheet": true,
    "unit": 4,
    "lessonOrder": 18,
    "category": "Revision & Printables",
    "categoryLabel": "🖨️ Printable Worksheets & Packs",
    "categoryGroup": "Unit 4: Team Players & Stage",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "level": "A1+",
    "cefrLevel": "A1+",
    "duration": 40,
    "durationText": "40 min",
    "xp": 100,
    "skills": [
      "Reading",
      "Writing",
      "Grammar"
    ],
    "topic": "Grade 4A Revision 1: Reading & Writing",
    "topics": [
      "Reading Texts",
      "Writing Sheet",
      "Exit Tickets"
    ],
    "languageFocus": "Reading comprehension across two passages and structured paragraph writing",
    "tags": [
      "Worksheet",
      "Printable",
      "Unit 4",
      "Grade 4",
      "Revision"
    ],
    "route": "revision-pack/g4a-revision-1.html",
    "PlayableURL": "revision-pack/g4a-revision-1.html",
    "url": "revision-pack/g4a-revision-1.html",
    "worksheet": "revision-pack/g4a-revision-1.html",
    "worksheetRoute": "revision-pack/g4a-revision-1.html",
    "worksheetUrl": "revision-pack/g4a-revision-1.html",
    "thumbnailIcon": "📖",
    "status": "active",
    "featured": true,
    "sectionOrder": 94
  },
  {
    "id": "quiz-g4-u14",
    "title": "📝 Grade 4 Units 1–4 Printable Quiz & Answer Key",
    "subtitle": "Printable Assessment · Vocabulary, Grammar & Reading",
    "type": "quiz",
    "track": "Worksheets",
    "unit": 4,
    "lessonOrder": 70,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "25 min",
    "isWorksheet": true,
    "PlayableURL": "quiz-g4-units1-4/index.html",
    "route": "quiz-g4-units1-4/index.html",
    "description": "Printable assessment and answer key covering Grade 4 Units 1 to 4.",
    "grammarTarget": "Units 1–4 Cumulative Grammar & Vocabulary",
    "clilTopic": "Assessment & Evaluation",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Quiz",
      "Worksheet",
      "Printable"
    ],
    "sectionOrder": 95
  },
  {
    "id": "speak-g4-u4",
    "title": "🗣️ Grade 4 Unit 4 Speaking Cards (Printable)",
    "subtitle": "Cut-Out Partner Speaking Prompts · Team Players",
    "type": "worksheet",
    "track": "Worksheets",
    "unit": 4,
    "lessonOrder": 80,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "15 min",
    "isWorksheet": true,
    "PlayableURL": "speaking-g4/index.html",
    "route": "speaking-g4/index.html",
    "description": "Printable partner speaking cards for Grade 4 Unit 4 Team Players.",
    "grammarTarget": "Present Continuous & Sports Speaking Prompts",
    "clilTopic": "Partner Speaking Practice",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Worksheet",
      "Printable",
      "Speaking"
    ],
    "sectionOrder": 96
  },
  {
    "id": "rev-g4-1",
    "title": "📄 Grade 4 Unit 4 Revision Sheet 1 (Printable)",
    "subtitle": "Printable Review Worksheet · Team Players",
    "type": "worksheet",
    "track": "Worksheets",
    "unit": 4,
    "lessonOrder": 81,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "20 min",
    "isWorksheet": true,
    "PlayableURL": "revision-pack/g4-revision-1.html",
    "route": "revision-pack/g4-revision-1.html",
    "description": "Printable revision worksheet for Grade 4 Unit 4.",
    "grammarTarget": "Present Continuous & Adverbs of Frequency",
    "clilTopic": "Written Revision",
    "tags": [
      "Grade 4",
      "Unit 4",
      "Worksheet",
      "Printable"
    ],
    "sectionOrder": 97
  },
  {
    "id": "unit3-g3-quiz",
    "aliases": [
      "unit3-quiz-g3",
      "it-keeps-changing-quiz",
      "polar-bear-quiz"
    ],
    "title": "📄 Unit 3 Paper Quiz: It Keeps Changing (Forms A and B, 2 pages, 100 points)",
    "description": "Printable 2-page A4 quiz for Grade 3 with 3 games (Ice-Bridge Stones, Changing-World Maze and Word Match, Snake and -ng Sound), listening with recorded teacher voice, poem and Clean Cars comparison tables, reading summary, teacher-station speaking and a bonus. Form B has a different maze exit, snake path and answer order so neighbours cannot copy. Includes answer keys and a teacher page.",
    "type": "quiz",
    "category": "Unit 3 Printable Quiz & Paper Game",
    "categoryLabel": "📄 Unit 3: Paper Quiz",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Vocabulary",
      "-ng Phonics",
      "Speaking"
    ],
    "topic": "It Keeps Changing: The Bear and I & Clean Cars (Unit 3, pp. 40–55)",
    "topics": [
      "The Bear and I",
      "Compare and Contrast",
      "Clean Cars",
      "-ng Sound"
    ],
    "languageFocus": "hole, twice, enemy, thin, trap, melting, gasoline, energy, electricity, expensive, noisy, quiet, clean, dirty.",
    "activityMode": "Printable A4 quiz (2 pages) + recorded listening + teacher station speaking",
    "interactionType": "Paper quiz with 3 games",
    "difficulty": "Grade 3 (A1)",
    "tags": [
      "unit3",
      "quiz",
      "worksheet",
      "printable",
      "it-keeps-changing",
      "grade3",
      "Quiz"
    ],
    "learningObjectives": [
      "Show knowledge of the poem The Bear and I and the text Clean Cars",
      "Compare and contrast the bear and the man, and five kinds of cars",
      "Hear and say the -ng sound"
    ],
    "teacherInstructions": "Print Form A and Form B (A4, both pages, margins none, background graphics on) and give them to neighbours alternately. Use the orange Play listening button for Part 4. Mark with the Teacher page.",
    "studentInstructions": "Read, think and circle. Work alone. You can try again.",
    "route": "unit3-g3-quiz/index.html",
    "url": "unit3-g3-quiz/index.html",
    "worksheetUrl": "unit3-g3-quiz/quiz-a.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": false,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "📄",
    "gradient": "linear-gradient(135deg, #060911 0%, #38bdf8 50%, #10b981 100%)",
    "unit": 3,
    "track": "Worksheets",
    "lessonOrder": 70,
    "isWorksheet": true,
    "sectionOrder": 98
  },
  {
    "id": "unit3-g3-quiz-results",
    "aliases": [
      "unit3-quiz-results",
      "quiz-results-g3"
    ],
    "title": "📄 Unit 3 Quiz Results: tap to show each pupil's score and give XP (Grade 3)",
    "description": "Teacher results board for the Grade 3 Unit 3 paper quiz. Scores stay hidden until you tap a pupil's card, then press Give to add XP through the normal platform XP path. No pupil names are stored in the code; they come from the class roster.",
    "type": "quiz",
    "category": "Unit 3 Printable Quiz & Paper Game",
    "categoryLabel": "📄 Unit 3: Paper Quiz",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 0,
    "skills": [
      "Reading"
    ],
    "topic": "Unit 3 quiz results",
    "topics": [
      "Results"
    ],
    "languageFocus": "It Keeps Changing",
    "activityMode": "Teacher-led results and XP",
    "interactionType": "Tap to reveal",
    "difficulty": "Grade 3 (A1)",
    "tags": [
      "unit3",
      "quiz",
      "results",
      "grade3",
      "Quiz"
    ],
    "teacherInstructions": "Open in class, choose 3-A or 3-B, tap a card to show the result, press Give to add the XP.",
    "studentInstructions": "Wait for your teacher.",
    "route": "#quiz-results",
    "url": "#quiz-results",
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": false,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "📄",
    "gradient": "linear-gradient(135deg, #060911 0%, #f59e0b 50%, #10b981 100%)",
    "unit": 3,
    "track": "Worksheets",
    "lessonOrder": 71,
    "sectionOrder": 99
  },
  {
    "id": "unit3-g4-money-quiz-4skills",
    "aliases": [
      "unit3-money-quiz",
      "quiz-4skills",
      "how-much-is-it-quiz"
    ],
    "title": "🪙 Unit 3 4-Skills Paper Game Quiz: How Much Is It? (25 Min • 2 Pages)",
    "description": "Funny 2-page printable 25-minute 4-Skills Paper Game Quiz for Grade 4 Unit 3 ('How Much Is It?', pp. 40–55) hosted by the 3D Monster Cast (Bubbles, Blaze, Sprout, Nova, Rosie) with textbook illustrations! Includes Skill 1 Listening ('Blaze's Broken Time-Machine Market' + Detective Ear quotes with Smartboard TTS audio), Skill 2 Reading ('Nova's Silly Fake-News Buster' + Problem & Solution Coin Dominoes), Skill 3 Writing ('Sprout's Magic Money Jars', 2099 Money Inventor doodle & Comic Strip speech bubbles), and Skill 4 Speaking ('Rosie's Rock-Paper-Scissors Market Quest' 2-player tabletop board game).",
    "type": "quiz",
    "category": "Unit 3 Printable Quiz & Paper Game",
    "categoryLabel": "🪙 Unit 3: 4-Skills Paper Quiz",
    "level": "A1 / A2",
    "cefrLevel": "A1–A2",
    "age": "Ages 9–10",
    "ageGroup": "8-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 150,
    "skills": [
      "Listening & -ar Phonics",
      "Reading Fake-News Buster & Dominoes",
      "Creative Writing (Jars & Comic Strip)",
      "Speaking (Rock-Paper-Scissors Board Game)"
    ],
    "topic": "The History of Money & The $100 Bill (Unit 3, pp. 40–55)",
    "topics": [
      "History of Money (6000 BCE to 2099)",
      "The $100 Bill Story & Quotes",
      "Identifying Problems & Solutions",
      "-ar Spelling Pattern"
    ],
    "languageFocus": "bartered, hard, card, park, valuable, worth, belong to, return, pocket, expensive, restaurant, money is tight, save, donate.",
    "activityMode": "2-Page Printable A4 Quiz + Smartboard Audio, Timer & Green-Pen Key",
    "interactionType": "Time-Machine Listening, Fake-News Buster, Coin Dominoes, Comic Writing, Rock-Paper-Scissors Speaking Board Game",
    "difficulty": "Grade 4 (A1–A2)",
    "tags": [
      "unit3",
      "lesson",
      "quiz",
      "worksheet",
      "printable",
      "money",
      "how-much-is-it",
      "4-skills",
      "board-game",
      "grade4",
      "Quiz"
    ],
    "learningObjectives": [
      "Listen and identify key historical money facts, character quotes, and spell -ar words (bartered, hard, card, park)",
      "Spot and correct silly reading comprehension lies and match problems to solutions from Unit 3",
      "Write purposeful sentences for Saving/Donating money jars, invent 2099 money, and complete comic strip speech bubbles",
      "Play a 2-player Rock-Paper-Scissors speaking board game in pairs using target Unit 3 questions and answers"
    ],
    "teacherInstructions": "Click '🖨️ Print 2 Student Pages' to print Page 1 and Page 2 on A4 (double-sided or 2 pages). Use the top Smartboard dock in class to play the Listening audio ('🔊 Play All Listening'), start the 25:00 countdown timer, and click '👁️ Reveal Answers (Green Pen)' at the end for peer checking!",
    "studentInstructions": "Complete Page 1 (Listening & Reading Detective) and Page 2 (Writing Jars, Comic Strip & Rock-Paper-Scissors Speaking Board Game with your partner) to collect up to 25 Gold Coins!",
    "route": "unit3-money-mission/quiz-4skills.html",
    "url": "unit3-money-mission/quiz-4skills.html",
    "worksheet": "unit3-money-mission/worksheet.html",
    "worksheetUrl": "unit3-money-mission/worksheet.html",
    "worksheetRoute": "unit3-money-mission/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "vocabulary": {
      "core": [
        "bartered",
        "metal",
        "valuable",
        "credit card",
        "plastic",
        "belong to",
        "return",
        "pocket",
        "restaurant",
        "money is tight"
      ],
      "supporting": [
        "cowrie shells",
        "knives and spades",
        "worth",
        "expensive",
        "save",
        "donate"
      ],
      "phonics": [
        "-ar pattern: bartered, hard, card, park, jar"
      ]
    },
    "grammar": {
      "focusPattern": "Past Simple, Comparatives (easier to carry) & Advice/Imagining (should / would)",
      "formula": "If I found a $100 bill in the park, I would... / We should save our money!",
      "formulas": [
        "How much is the black phone? It's $95! That's expensive!",
        "Who does the $100 bill belong to? There is no way to return it!"
      ]
    },
    "clilDomain": "History & Financial Literacy",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🪙",
    "gradient": "linear-gradient(135deg, #060911 0%, #f59e0b 50%, #10b981 100%)",
    "unit": 3,
    "track": "Worksheets",
    "lessonOrder": 72,
    "isWorksheet": true,
    "sectionOrder": 100
  },
  {
    "id": "unit3-g4-quiz-results",
    "aliases": [
      "unit3-g4-results",
      "quiz-results-g4",
      "money-quiz-results"
    ],
    "title": "📄 Unit 3 Money Quiz Results: tap to show each pupil's score and give XP (Grade 4)",
    "description": "Teacher results board for the Grade 4 Unit 3 money quiz. Scores stay hidden until you tap a pupil's card, then press Give to add XP through the normal platform XP path. No pupil names are stored in the code; they come from the class roster.",
    "type": "quiz",
    "category": "Unit 3 Printable Quiz & Paper Game",
    "categoryLabel": "📄 Unit 3: Paper Quiz",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 0,
    "skills": [
      "Reading"
    ],
    "topic": "Unit 3 quiz results",
    "topics": [
      "Results"
    ],
    "languageFocus": "It Keeps Changing",
    "activityMode": "Teacher-led results and XP",
    "interactionType": "Tap to reveal",
    "difficulty": "Grade 4 (A1)",
    "tags": [
      "unit3",
      "quiz",
      "results",
      "grade4",
      "Quiz"
    ],
    "teacherInstructions": "Open in class, tap a card to show the result, press Give to add the XP.",
    "studentInstructions": "Wait for your teacher.",
    "route": "#quiz-results-g4",
    "url": "#quiz-results-g4",
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": false,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "📄",
    "gradient": "linear-gradient(135deg, #060911 0%, #f59e0b 50%, #10b981 100%)",
    "unit": 3,
    "track": "Worksheets",
    "lessonOrder": 73,
    "sectionOrder": 101
  },
  {
    "id": "unit3-arctic-homework",
    "aliases": [
      "arctic-rescue",
      "unit3-homework",
      "arctic-homework"
    ],
    "title": "🏔️ Unit 3 Homework: The Arctic Rescue (No-Fail Story Adventure)",
    "description": "Branching, no-fail homework adventure for Unit 3. Students log in (3A/3B/4A/4B), choose to play as the Explorer or help the Polar Bear, then explore 3 open Arctic zones in any order with their own monster companion: Footprints & Buried Artifacts, the Frozen Lagoon, and the Obstacle Pass. Wrong choices lead to a gentle Snowy Dead End with a hint. Covers both 'The Bear and I' / 'Clean Cars' and 'The History of Money' / 'The $100 Bill' with real textbook artwork. XP and completion sync to the student profile.",
    "type": "homework",
    "category": "Unit 3 Homework",
    "categoryLabel": "🏔️ Unit 3 Homework",
    "level": "A1 / A2",
    "cefrLevel": "A1–A2",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3–4",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 25,
    "durationText": "25 min",
    "estimatedMinutes": 25,
    "xp": 200,
    "skills": [
      "Reading Comprehension",
      "Compare & Contrast",
      "Vocabulary in Context",
      "-ar / -ng Phonics",
      "Problem & Solution"
    ],
    "topic": "The Bear and I, Clean Cars, The History of Money & The $100 Bill (Unit 3, pp. 40–55)",
    "topics": [
      "Man vs. Polar Bear traits",
      "Changing Arctic ice & clean energy",
      "History of Money timeline",
      "Responsible money decisions"
    ],
    "languageFocus": "hole, twice, enemy, thin, trap, melting, gasoline, energy, electricity, expensive; bartered, valuable, credit card, belong to, return, pocket, money is tight.",
    "activityMode": "Individual Homework (home device or smartboard)",
    "interactionType": "Non-linear 3-zone hub map, branching choices, useful/useless sorting, story decisions",
    "difficulty": "Grade 3–4 (A1–A2)",
    "tags": [
      "unit3",
      "homework",
      "arctic",
      "bear-and-i",
      "money",
      "no-fail",
      "story",
      "Homework"
    ],
    "learningObjectives": [
      "Compare and contrast the Man and the Polar Bear using text evidence",
      "Use location and reading clues to solve problems in the story",
      "Sort useful vs. useless items and choose responsible solutions",
      "Review Unit 3 vocabulary, the History of Money timeline, and -ar / -ng spelling"
    ],
    "teacherInstructions": "Assign as homework. Students pick their class and name, choose a perspective, and solve the 3 zones in any order. Use the HUD book toggle to limit content to one book ('The Bear and I' or 'How Much Is It?'). Completion adds the 'Arctic Explorer' badge and XP to the student profile.",
    "studentInstructions": "Choose your class and name, pick the Explorer or the Polar Bear, and explore all 3 zones to reach the Safe Place. You can't lose — if you hit a Snowy Dead End, turn back and try another trail!",
    "route": "unit3-arctic-homework/index.html",
    "url": "unit3-arctic-homework/index.html",
    "worksheet": "unit3-arctic-homework/worksheet.html",
    "worksheetUrl": "unit3-arctic-homework/worksheet.html",
    "worksheetRoute": "unit3-arctic-homework/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Games",
    "vocabulary": {
      "core": [
        "hole",
        "twice",
        "enemy",
        "thin",
        "trap",
        "melting",
        "bartered",
        "valuable",
        "belong to",
        "return",
        "pocket",
        "money is tight"
      ],
      "supporting": [
        "gasoline",
        "energy",
        "electricity",
        "expensive",
        "credit card",
        "restaurant"
      ],
      "phonics": [
        "-ar pattern: bartered, card, park, hard, started",
        "-ng pattern: sing, long, reading, bang, spring"
      ]
    },
    "grammar": {
      "focusPattern": "Past Simple & Compare/Contrast",
      "formula": "The bear was twice my size. / Both the Man and the Bear eat fish.",
      "formulas": [
        "The bear was not my enemy.",
        "Paige gave the money to her dad."
      ]
    },
    "clilDomain": "Science (Climate & Habitats) + Financial Literacy",
    "clilTheme": "Unit 3: It Keeps Changing / How Much Is It?",
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🏔️",
    "gradient": "linear-gradient(135deg, #060911 0%, #0ea5e9 50%, #a855f7 100%)",
    "unit": 3,
    "track": "Worksheets",
    "lessonOrder": 90,
    "isWorksheet": true,
    "sectionOrder": 102
  },
  {
    "id": "print-g3-u2",
    "title": "🖨️ Unit 2 Print & Play: Worksheets & Check Paper (Grade 3)",
    "description": "Printable Unit 2 pack: four worksheets (vocabulary, reading, phonics, grammar and writing), a 50-mark check paper with listening script and speaking rubric, answer keys, and quick links to all the Unit 2 smartboard games.",
    "type": "worksheet",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      "Grade 3"
    ],
    "duration": 30,
    "durationText": "15–40 min",
    "estimatedMinutes": 30,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Reading",
      "Phonics",
      "Grammar",
      "Writing"
    ],
    "topic": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "topics": [
      "Unit 2: Thank You (Chuseok, First Harvest, setting)"
    ],
    "languageFocus": "thankful for…; There is / There are; Why / Because",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "printable",
      "worksheet",
      "check",
      "assessment",
      "Worksheet",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Choose a worksheet, open it and print. Teacher answers are on the answer pages.",
    "studentInstructions": "Do your best and write full sentences!",
    "route": "unit2-print/index.html?grade=3",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "harvest",
        "festival",
        "ancestors",
        "feast",
        "weave",
        "cloth",
        "contest",
        "setting"
      ],
      "supporting": [
        "songpyeon",
        "space suit",
        "helmet",
        "worried",
        "stripes",
        "limited"
      ],
      "phonics": [
        "-st (fast, last, lost, best, test, first, harvest)"
      ]
    },
    "grammar": {
      "focusPattern": "thankful for…; There is / There are; Why / Because",
      "formula": "I am thankful for my family. There are pink potatoes.",
      "formulas": [
        "thankful for…; There is / There are; Why / Because"
      ]
    },
    "clilDomain": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "clilTheme": "Unit 2: Thank You (Chuseok, First Harvest, setting)",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🖨️",
    "formula": "I am thankful for my family. There are pink potatoes.",
    "url": "unit2-print/index.html?grade=3",
    "worksheetUrl": null,
    "unit": 2,
    "track": "Worksheets",
    "lessonOrder": 80,
    "isWorksheet": true,
    "sectionOrder": 103
  },
  {
    "id": "print-g4-u2",
    "title": "🖨️ Unit 2 Print & Play: Worksheets & Check Paper (Grade 4)",
    "description": "Printable Unit 2 pack: four worksheets (vocabulary, reading, phonics, grammar and writing), a 50-mark check paper with listening script and speaking rubric, answer keys, and quick links to all the Unit 2 smartboard games.",
    "type": "worksheet",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4"
    ],
    "duration": 30,
    "durationText": "15–40 min",
    "estimatedMinutes": 30,
    "xp": 30,
    "skills": [
      "Vocabulary",
      "Reading",
      "Phonics",
      "Grammar",
      "Writing"
    ],
    "topic": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "topics": [
      "Unit 2: What Lives Here? (forests, adaptations, A New Friend)"
    ],
    "languageFocus": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
    "activityMode": "Whole class / teams",
    "interactionType": "Team quiz on the smartboard",
    "difficulty": "Mixed (review)",
    "tags": [
      "printable",
      "worksheet",
      "check",
      "assessment",
      "Worksheet",
      "Unit 2"
    ],
    "learningObjectives": [
      "Recall and use the key words and sentence patterns of Unit 2: Thank You",
      "Answer listening, word, sentence, sound and reading questions",
      "Cooperate in teams and show good sportsmanship with surprise cards"
    ],
    "teacherInstructions": "Choose a worksheet, open it and print. Teacher answers are on the answer pages.",
    "studentInstructions": "Do your best and write full sentences!",
    "route": "unit2-print/index.html?grade=4",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": false,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "deciduous",
        "coniferous",
        "hibernate",
        "survive",
        "adapt",
        "swallow",
        "slingshot",
        "vet"
      ],
      "supporting": [
        "roof",
        "needles",
        "biome",
        "author's purpose",
        "headings",
        "evergreen"
      ],
      "phonics": [
        "ai (rain, tail, mail, sail, paint, wait, train)"
      ]
    },
    "grammar": {
      "focusPattern": "so they can…; instead of…; irregular past (built, fell, grew, paid)",
      "formula": "Coniferous trees have needles instead of leaves.",
      "formulas": [
        "so they can…; instead of…; irregular past (built, fell, grew, paid)"
      ]
    },
    "clilDomain": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "clilTheme": "Unit 2: What Lives Here? (forests, adaptations, A New Friend)",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🖨️",
    "formula": "Coniferous trees have needles instead of leaves.",
    "url": "unit2-print/index.html?grade=4",
    "worksheetUrl": null,
    "unit": 2,
    "track": "Worksheets",
    "lessonOrder": 81,
    "isWorksheet": true,
    "sectionOrder": 104
  },
  {
    "id": "worksheet-store-g4-u12",
    "title": "📝 Worksheet and Class Store: Units 1 and 2 (Grade 4)",
    "description": "A 35-minute teacher-led lesson after the revision lesson. Pupils do a 10-question worksheet (versions A and B) on paper for up to 10 coins, mark it together on the board with a fix-it round, then see how the Class Store works in a demo (coins, rewards, mystery boxes). Printable worksheet with answer key included.",
    "type": "worksheet",
    "category": "Literature & Stories",
    "categoryLabel": "🧠 Revision",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Class 4A",
      "Class 4B"
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Writing",
      "Reading",
      "Vocabulary"
    ],
    "topic": "Units 1 and 2 revision (Grade 4)",
    "topics": [
      "Units 1 and 2 revision (Grade 4)"
    ],
    "languageFocus": "Past simple (chased, fell, gave, grew, built, hit, paid); Who/Where/Why; so it can / so they can; deciduous, coniferous, hibernate, survive",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "worksheet",
      "class store",
      "unit 1",
      "unit 2",
      "Worksheet"
    ],
    "learningObjectives": [
      "Show what they remember from Units 1 and 2 in writing",
      "Check and correct their own work",
      "Talk about wants, prices and coins: I want … It costs … coins"
    ],
    "teacherInstructions": "Print worksheet.html (A and B on alternate desks). Run the 5 steps: mission (3), worksheet time with the timer (17), mark it together and fix-it (4), Class Store tour demo (9), wish list and door pass (2). Then enter each pupil's coins: Classroom Store, Worksheet coins.",
    "studentInstructions": "Do the worksheet, mark it, fix your mistakes, then learn how the Class Store works!",
    "route": "unit12-worksheet-g4/index.html",
    "worksheet": "unit12-worksheet-g4/worksheet.html",
    "worksheetRoute": "unit12-worksheet-g4/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Grade 4 Revision",
    "vocabulary": {
      "core": [
        "coins",
        "price",
        "cost",
        "save",
        "buy",
        "reward"
      ],
      "supporting": [
        "worksheet",
        "correct",
        "mistake"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "I want … It costs … coins. I have … coins.",
      "formula": "Can I play? Great job! My favourite game was Yut Nori because it is fun.",
      "formulas": [
        "Welcome to my game.",
        "Throw the sticks. Move your piece."
      ]
    },
    "clilDomain": "Unit 2: Thank You",
    "clilTheme": "Unit 2: Thank You",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🎮",
    "formula": "Can I play? Great job!",
    "url": "unit2-g3-lessons/index.html?lesson=3",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #581c87 55%, #fde047 100%)",
    "unit": 2,
    "track": "Worksheets",
    "lessonOrder": 82,
    "isWorksheet": true,
    "sectionOrder": 105
  },
  {
    "id": "class-promise-paper",
    "title": "📜 Class Promise Signing Sheet (Printable)",
    "subtitle": "Printable Classroom Agreement & Student Signatures",
    "type": "worksheet",
    "track": "Worksheets",
    "unit": 0,
    "lessonOrder": 90,
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "cefr": "A1+",
    "duration": "10 min",
    "isWorksheet": true,
    "PlayableURL": "class-reset/promise-paper.html",
    "route": "class-reset/promise-paper.html",
    "description": "Printable classroom promise poster and signature sheet for Grade 4.",
    "grammarTarget": "Classroom Promises",
    "clilTopic": "Classroom Management",
    "tags": [
      "Grade 4",
      "Worksheet",
      "Printable"
    ],
    "sectionOrder": 107
  },
  {
    "id": "cat-meme-posters",
    "aliases": [
      "cat-meme-posters",
      "cat-meme-grammar-posters",
      "cat-memes",
      "pronoun-posters",
      "demonstrative-posters"
    ],
    "title": "🐱 2×2 Cat Meme Pronoun Posters: I, Me, You, He, Him, She, Her, It, We, Us, They, Them",
    "description": "Printable 4-page A4 classroom grammar wall posters starring real viral internet cat memes! Page 1: Singular Pronouns (HE = Sheikh Cat in shemagh, SHE = Flower Crown Princess Cat, IT = Cat in a Box). Page 2: Direct Address & Groups (YOU = Pointing Cat, THEY = Subject doing action, THEM = Object receiving treats). Page 3: Singular Pointing (THIS = 1 close in hand vs. THAT = 1 far on roof). Page 4: Plural Pointing (THESE = 2+ close on desk vs. THOSE = 2+ far across yard).",
    "type": "worksheet",
    "category": "Phonics & Language Quests",
    "categoryGroup": "Grammar & Communication",
    "categoryLabel": "🐱 Printable Grammar Wall Posters",
    "level": "A1–A1+",
    "cefrLevel": "A1",
    "age": "Ages 6–11",
    "ageGroup": "6-11",
    "grade": "Grade 2–4",
    "grades": [
      "Grade 2",
      "Grade 3",
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "4× A4 Print",
    "estimatedMinutes": 20,
    "xp": 100,
    "skills": [
      "Personal Pronouns (He, She, It, You, They, Them)",
      "Demonstrative Pronouns (This, That, These, Those)",
      "Singular vs. Plural & Near vs. Far Visual Anchor",
      "Classroom Wall Reference & Choral Drilling"
    ],
    "topic": "Pronouns (He/She/It/You/They/Them) & Demonstratives (This/That/These/Those)",
    "topics": [
      "Pronouns",
      "Demonstratives",
      "Grammar Posters",
      "Classroom Printables"
    ],
    "languageFocus": "He is wearing a shemagh. / She is a lovely princess. / IT is a box! / Yes, YOU! / THEY are planning a secret. / Give the treats to THEM! / THIS kitten (1 close) vs. THAT cat (1 far) / THESE kittens (2+ close) vs. THOSE cats (2+ far).",
    "activityMode": "4× A4 Full-Color Printable Classroom Wall Posters & Smartboard Visual Reference",
    "interactionType": "1-Click A4 Print Engine, Downloadable PDF & Real Cat Meme Visual Anchors",
    "difficulty": "Grade 2–4 (A1)",
    "tags": [
      "cat-memes",
      "grammar-posters",
      "pronouns",
      "this-that-these-those",
      "he-she-it",
      "they-them",
      "printable",
      "a4-posters",
      "Worksheet"
    ],
    "learningObjectives": [
      "Distinguish singular personal pronouns: HE (male), SHE (female), and IT (1 object/thing).",
      "Use direct address YOU, subject pronoun THEY (doing the action), and object pronoun THEM (receiving the action).",
      "Point to singular and plural items near and far using THIS (1 close), THAT (1 far), THESE (2+ close), and THOSE (2+ far)."
    ],
    "teacherInstructions": "Display on the smartboard for choral grammar warm-ups or click 'Print 4× A4' / 'Open PDF' to print full-color A4 wall posters for the classroom.",
    "studentInstructions": "Meet the 10 viral grammar cats! Check the badges and arrows to master HE, SHE, IT, YOU, THEY, THEM, THIS, THAT, THESE, and THOSE!",
    "route": "cat-meme-posters/index.html",
    "url": "cat-meme-posters/index.html",
    "path": "cat-meme-posters/index.html",
    "worksheet": "cat-meme-posters/worksheet.html",
    "worksheetUrl": "cat-meme-posters/worksheet.html",
    "worksheetRoute": "cat-meme-posters/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailIcon": "🐱",
    "thumbnailUrl": "cat-meme-posters/art/upload-me-you-hug.jpg",
    "gradient": "linear-gradient(135deg, #2b70e4 0%, #7950f2 50%, #f59f00 100%)",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "trackOrder": 0,
    "formula": "HE / SHE / IT • YOU / THEY / THEM • THIS / THAT / THESE / THOSE",
    "grammar": {
      "focusPattern": "Personal & Demonstrative Pronouns",
      "formula": "HE / SHE / IT • YOU / THEY / THEM • THIS / THAT / THESE / THOSE",
      "formulas": [
        "He is wearing a shemagh. / She is a lovely princess. / IT is a box!",
        "Yes, YOU! / THEY are planning a secret. / Give the treats to THEM!",
        "THIS kitten is in my hand! / THAT grumpy cat is on the roof!",
        "THESE kittens are right on my desk! / THOSE cats are across the yard!"
      ]
    },
    "vocabulary": {
      "core": [
        "he",
        "she",
        "it",
        "you",
        "they",
        "them",
        "this",
        "that",
        "these",
        "those"
      ],
      "supporting": [
        "shemagh",
        "princess",
        "box",
        "secret",
        "treats",
        "kitten",
        "roof",
        "desk",
        "yard"
      ]
    },
    "unit": 0,
    "track": "Worksheets",
    "lessonOrder": 94,
    "isWorksheet": true,
    "sectionOrder": 111
  },
  {
    "id": "res-global-readings-2",
    "title": "Global Readings 2: Student's Book",
    "description": "Macmillan Primary Literacy Anthology featuring 10 thematic units, phonics review, sequencing, Clara Doodle's inventions, Chuseok festival, and science connections.",
    "type": "textbook",
    "category": "CLIL & Science",
    "categoryLabel": "📖 Curriculum Textbook",
    "level": "Level 2",
    "cefrLevel": "A1+",
    "age": "Ages 7–10",
    "ageGroup": "7-8",
    "grade": "Grade 2-3",
    "grades": [
      "Grade 2",
      "Grade 3"
    ],
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "xp": 60,
    "skills": [
      "Reading",
      "Vocabulary",
      "Speaking",
      "Phonics",
      "Writing"
    ],
    "topic": "Inventions, Technology & Culture",
    "topics": [
      "Macmillan Literacy Curriculum",
      "Level 2 Scope & Sequence",
      "Primary Anthology"
    ],
    "languageFocus": "Identifying sequence of events, Long vowels & blends, Action verbs in context",
    "activityMode": "Whole Class Reading & Anthologies",
    "interactionType": "Digital Textbook Reader & Interactive Annotator",
    "difficulty": "Elementary",
    "tags": [
      "textbook",
      "macmillan",
      "reading",
      "inventions",
      "phonics",
      "anthology"
    ],
    "learningObjectives": [
      "Master the Macmillan Global Readings 2 Level 2 primary syllabus (Units 1 to 10)",
      "Practice phonics reviews (long vowels a, e, i, o, u, consonant blends sh, ch, st, pl, fl, pr, fr)",
      "Engage with CLIL inquiry units: inventions, animal habitats, weather, community helpers, traditions",
      "Track student reading fluency, journal reflections, and workbook exercises"
    ],
    "teacherInstructions": "Launch the textbook reader to display authentic high-resolution page scans, accompanying phonics drills, and discussion questions.",
    "studentInstructions": "Turn the pages, read about real-life inventors and celebrations, and solve the reading comprehension challenges!",
    "route": "javascript:openTextbookViewer(1, 'book-global-readings-2')",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <rect width=\"200\" height=\"140\" fill=\"#fef3c7\"/>\n        <rect x=\"45\" y=\"20\" width=\"110\" height=\"95\" rx=\"6\" fill=\"#3b82f6\" stroke=\"#1d4ed8\" stroke-width=\"2\"/>\n        <path d=\"M 100 20 L 100 115\" stroke=\"#ffffff\" stroke-width=\"3\"/>\n        <rect x=\"55\" y=\"32\" width=\"36\" height=\"6\" rx=\"2\" fill=\"#ffffff\" opacity=\"0.9\"/>\n        <rect x=\"55\" y=\"44\" width=\"30\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"55\" y=\"52\" width=\"32\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"110\" y=\"32\" width=\"36\" height=\"6\" rx=\"2\" fill=\"#facc15\"/>\n        <rect x=\"110\" y=\"44\" width=\"30\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"110\" y=\"52\" width=\"32\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"25\" y=\"116\" width=\"150\" height=\"18\" rx=\"4\" fill=\"#1d4ed8\"/>\n        <text x=\"100\" y=\"129\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"10\" fill=\"#ffffff\" text-anchor=\"middle\">GLOBAL READINGS 2 📚</text>\n      </svg>",
    "categoryGroup": "Curriculum Anthologies",
    "vocabulary": {
      "core": [
        "invent",
        "problem",
        "solution",
        "habitat",
        "community",
        "tradition",
        "explore"
      ],
      "supporting": [
        "after-school",
        "biomimicry",
        "da Vinci",
        "Edison",
        "comprehension",
        "anthology"
      ],
      "phonics": [
        "long vowels (a_e, e_e, i_e, o_e, u_e)",
        "blends: sh, ch, st, pl, fl, pr, fr"
      ]
    },
    "grammar": {
      "focusPattern": "Primary Stage 2 English Scope & Sequence grammar patterns",
      "formula": "Students apply Phonics reviews, Infinitive of Purpose, and CLIL inquiry units.",
      "formulas": [
        "Present Simple & Past Simple narratives",
        "Infinitive of Purpose: to + Base Verb",
        "Adjective comparisons & sequencing markers (first, next, then, finally)"
      ]
    },
    "clilDomain": "Macmillan Primary Literacy Syllabus (Level 2)",
    "clilTheme": "Macmillan Primary Literacy Syllabus (Level 2)",
    "status": "active",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "thumbnailIcon": "📚",
    "formula": "Students apply Phonics reviews, Infinitive of Purpose, and CLIL inquiry units.",
    "url": "javascript:openTextbookViewer(1, 'book-global-readings-2')",
    "worksheetUrl": null,
    "unit": 0,
    "track": "Worksheets",
    "lessonOrder": 98,
    "sectionOrder": 114
  },
  {
    "id": "res-global-readings-3",
    "title": "Global Readings 3: Student's Book",
    "description": "Macmillan Primary Literacy Anthology featuring 10 advanced units on neuroscience, wildlife habitats, teamwork, ecology, and literature.",
    "type": "textbook",
    "category": "CLIL & Science",
    "categoryLabel": "📖 Curriculum Textbook",
    "level": "Level 3",
    "cefrLevel": "A2",
    "age": "Ages 9–11",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      "Grade 4",
      "Grade 5"
    ],
    "duration": 45,
    "durationText": "45 min",
    "estimatedMinutes": 45,
    "xp": 75,
    "skills": [
      "Reading",
      "Vocabulary",
      "Speaking",
      "Neuroscience",
      "Writing"
    ],
    "topic": "Literature, Brain Science & Ecology",
    "topics": [
      "Macmillan Literacy Curriculum",
      "Level 3 Scope & Sequence",
      "Advanced Primary Anthology"
    ],
    "languageFocus": "Skimming, Scanning, Chronological order, Cause and effect, Character analysis",
    "activityMode": "Whole Class Reading & Anthologies",
    "interactionType": "Digital Textbook Reader & Interactive Annotator",
    "difficulty": "Intermediate",
    "tags": [
      "textbook",
      "macmillan",
      "brain",
      "habitats",
      "literature",
      "advanced"
    ],
    "learningObjectives": [
      "Master the Macmillan Global Readings 3 Level 3 primary syllabus (Units 1 to 10)",
      "Deepen CLIL science reading comprehension: engineering design, neuroscience, space, ecosystems",
      "Develop paragraph-level expository writing and structured debate argumentation",
      "Synthesize multi-chapter fiction and non-fiction text structures"
    ],
    "teacherInstructions": "Open the digital anthology viewer for Grade 4 units. Use reading check exercises for collaborative literature circles.",
    "studentInstructions": "Explore advanced stories, discover how your brain learns new languages, and answer the reading comprehension challenges!",
    "route": "javascript:openTextbookViewer(1, 'book-global-readings-3')",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "thumbnailSvg": "\n      <svg viewBox=\"0 0 200 140\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">\n        <rect width=\"200\" height=\"140\" fill=\"#f0fdf4\"/>\n        <rect x=\"45\" y=\"20\" width=\"110\" height=\"95\" rx=\"6\" fill=\"#10b981\" stroke=\"#047857\" stroke-width=\"2\"/>\n        <path d=\"M 100 20 L 100 115\" stroke=\"#ffffff\" stroke-width=\"3\"/>\n        <circle cx=\"75\" cy=\"50\" r=\"14\" fill=\"#d1fae5\"/>\n        <rect x=\"110\" y=\"32\" width=\"36\" height=\"6\" rx=\"2\" fill=\"#fbbf24\"/>\n        <rect x=\"110\" y=\"44\" width=\"30\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"110\" y=\"52\" width=\"32\" height=\"4\" rx=\"1\" fill=\"#ffffff\" opacity=\"0.7\"/>\n        <rect x=\"25\" y=\"116\" width=\"150\" height=\"18\" rx=\"4\" fill=\"#047857\"/>\n        <text x=\"100\" y=\"129\" font-family=\"sans-serif\" font-weight=\"900\" font-size=\"10\" fill=\"#ffffff\" text-anchor=\"middle\">GLOBAL READINGS 3 📚</text>\n      </svg>",
    "categoryGroup": "Curriculum Anthologies",
    "vocabulary": {
      "core": [
        "engineering",
        "neuroscience",
        "ecosystem",
        "expository",
        "argument",
        "evidence"
      ],
      "supporting": [
        "prototype",
        "metabolism",
        "exoplanet",
        "biodiversity",
        "thesis",
        "anthology"
      ],
      "phonics": [
        "multisyllabic word decoding",
        "prefix & suffix morphological patterns (un-, re-, -tion, -ment)"
      ]
    },
    "grammar": {
      "focusPattern": "Primary Stage 3 English Scope & Sequence grammar patterns",
      "formula": "Students synthesize non-fiction text structures, neuroscience passages, and debates.",
      "formulas": [
        "Complex sentences with subordinating conjunctions (because, although, since)",
        "Conditionals (Zero, First, Second)",
        "Modal verbs of obligation, probability, and ability"
      ]
    },
    "clilDomain": "Macmillan Primary Literacy Syllabus (Level 3)",
    "clilTheme": "Macmillan Primary Literacy Syllabus (Level 3)",
    "status": "active",
    "trackId": "track-1",
    "trackTitle": "🚀 Science & Space Exploration",
    "thumbnailIcon": "📚",
    "formula": "Students synthesize non-fiction text structures, neuroscience passages, and debates.",
    "url": "javascript:openTextbookViewer(1, 'book-global-readings-3')",
    "worksheetUrl": null,
    "unit": 0,
    "track": "Worksheets",
    "lessonOrder": 99,
    "sectionOrder": 115
  },
  {
    "id": "print-all-about-me",
    "title": "🌟 All About Me: Get to Know Your Pupils (printable)",
    "description": "A two-sided paper for every pupil: what they like and don't like, favourite character, movie and game, hobbies, what they do at home, how they feel about English, ideas for the class, friends they like to work with (secret) and a note to the teacher. Doubles as A1 writing practice.",
    "type": "worksheet",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🎲 Team Quiz Games",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3",
    "grades": [
      "Grade 3",
      "Grade 4"
    ],
    "duration": 20,
    "durationText": "15–25 min",
    "estimatedMinutes": 20,
    "xp": 0,
    "skills": [
      "Writing",
      "Vocabulary",
      "Speaking"
    ],
    "topic": "All about me (likes, hobbies, home, my English class)",
    "topics": [
      "All about me (likes, hobbies, home, my English class)"
    ],
    "languageFocus": "I like / I don't like; My favourite … is …; At home I …; I want …",
    "activityMode": "Individual, on paper",
    "interactionType": "Printable survey",
    "difficulty": "Easy",
    "tags": [
      "printable",
      "worksheet",
      "survey",
      "all about me",
      "get to know you",
      "Worksheet"
    ],
    "learningObjectives": [
      "Tell the teacher about likes, dislikes, favourites, hobbies and home life with simple sentences",
      "Say how English is for me and what would help me learn",
      "Choose friends to work with and write a note to the teacher"
    ],
    "teacherInstructions": "Print two-sided on A4 for each pupil. Questions 5 and 11 are private: do not read them out loud or show them. The page 'How to use it' has the teaching notes. Nothing is saved on the platform.",
    "studentInstructions": "Write, draw or tick. You do not need to answer every question.",
    "route": "all-about-me/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": false,
    "featured": true,
    "categoryGroup": "Review Games",
    "vocabulary": {
      "core": [
        "like",
        "favourite",
        "hobby",
        "at home",
        "partner"
      ],
      "supporting": [
        "character",
        "movie",
        "game",
        "hard",
        "easy"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "I like … / My favourite … is …",
      "formula": "I like football. My favourite game is Minecraft.",
      "formulas": [
        "I like … / I don't like …",
        "My favourite … is …"
      ]
    },
    "clilDomain": "Social skills and getting to know each other",
    "clilTheme": "All about me",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🌟",
    "formula": "I like football. My favourite game is Minecraft.",
    "url": "all-about-me/index.html",
    "worksheetUrl": null,
    "unit": 0,
    "track": "Worksheets",
    "lessonOrder": 1,
    "isWorksheet": true,
    "sectionOrder": 99
  },
  {
    "id": "school-subjects-challenge",
    "title": "🔬 Mystery Subject Lab: Group Challenge (Maths · Art · Science · Music)",
    "description": "Interactive 4-Group Smartboard Challenge! Each group completes a hands-on & smartboard challenge (Maths number sorting & sums, Art geometric shape picture builder, Science float-or-sink water lab, Music rhythm clapping), presents to the class, guesses the school subject, and speaks full sentences (\"We made a picture. It's Art!\", \"We solved a problem. It's Maths!\").",
    "type": "lesson",
    "category": "Literature & Stories",
    "categoryLabel": "💰 Unit 3 Lessons",
    "level": "A1",
    "cefrLevel": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": 3,
    "grades": [
      3,
      4
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Listening",
      "Speaking",
      "Vocabulary",
      "Writing"
    ],
    "topic": "Unit 3: How Much Is It? (money)",
    "topics": [
      "Unit 2: Thank You (Grade 3)"
    ],
    "languageFocus": "I am thankful for my…; There is / There are; weave, cloth, contest, feast, harvest, ancestors",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led smartboard lesson",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "school subjects",
      "maths",
      "art",
      "science",
      "music",
      "group work",
      "speaking"
    ],
    "learningObjectives": [
      "Complete a collaborative group task linked to a school subject (Maths, Art, Science, Music)",
      "Present group findings and guess the matching school subject in English",
      "Say full English sentences: \"We made a picture. It's Art!\" and \"We solved a problem. It's Maths!\""
    ],
    "teacherInstructions": "Divide the class into 4 groups. In Phase 1, each group completes their Mystery Challenge (Maths, Art, Science, Music). In Phase 2, each group presents and the class guesses the subject. In Phase 3, students practice saying the full speaking sentences with neural audio.",
    "studentInstructions": "Complete your group challenge, show the class what you made, and guess the school subject!",
    "route": "school-subjects-challenge/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 3)",
    "vocabulary": {
      "core": [
        "Maths",
        "Art",
        "Science",
        "Music",
        "numbers",
        "problem",
        "picture",
        "shapes",
        "float",
        "sink",
        "rhythm"
      ],
      "supporting": [
        "triangle",
        "square",
        "circle",
        "clap",
        "drum",
        "solve",
        "test"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "We [verb] a [noun]. It's [Subject]!",
      "formula": "We made a picture. It's Art!",
      "formulas": [
        "We solved a problem. It's Maths!",
        "We tested float and sink. It's Science!",
        "We clapped a rhythm. It's Music!"
      ]
    },
    "clilDomain": "Unit 3: How Much Is It?",
    "clilTheme": "Unit 3: How Much Is It?",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🔬",
    "formula": "We made a picture. It's Art! · We solved a problem. It's Maths!",
    "url": "school-subjects-challenge/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #14532d 55%, #fde047 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 8,
    "sectionOrder": 26,
    "shelfThumb": "assets/shelf/school-subjects-challenge.webp"
  },
  {
    "id": "classroom-instructions-challenge",
    "title": "📢 Classroom Instructions Challenge (Normal ➔ Turbo ➔ Double Combos ➔ Student Leader)",
    "description": "Progressive 4-Stage TPR Smartboard Challenge! Stage 1: Follow sequential classroom instructions (Open your book, Close your book, Raise your hand, Stand up, Sit down, Look at the board, Take your pencil, Write your name). Stage 2: Fast Turbo reaction round. Stage 3: Two instructions in order (\"Open your book and write your name\", \"Take your pencil and draw a circle\"). Stage 4: Student Leader Console!",
    "type": "lesson",
    "category": "Phonics & Language Quests",
    "categoryLabel": "🧊 Unit 3 Lessons",
    "level": "A1+",
    "cefrLevel": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": 3,
    "grades": [
      3,
      4
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": [
      "Reading",
      "Vocabulary",
      "Grammar",
      "Speaking"
    ],
    "topic": "Unit 3: It Keeps Changing (climate change)",
    "topics": [
      "Unit 2: What Lives Here? (Grade 4)"
    ],
    "languageFocus": "so they can…; instead of…; headings; author’s purpose",
    "activityMode": "Whole class, one smartboard + mini whiteboards",
    "interactionType": "Teacher-led lesson with movement, pair talk and team points",
    "difficulty": "Teach and practise",
    "tags": [
      "lesson",
      "smartboard",
      "classroom instructions",
      "TPR",
      "imperatives",
      "student leader",
      "team games"
    ],
    "learningObjectives": [
      "Understand and immediately perform 8 core classroom instructions in English",
      "React quickly to fast-paced classroom imperatives in Stage 2 Turbo Mode",
      "Follow two-step compound classroom instructions in the correct sequence (\"Open your book and write your name\")",
      "Lead the class at the smartboard by selecting and giving classroom commands"
    ],
    "teacherInstructions": "Start in Stage 1 to introduce and perform each instruction. Switch to Stage 2 for the fast-paced Turbo Round. Move to Stage 3 for two-step ordered instructions, and finish in Stage 4 by choosing a Student Leader to run the board!",
    "studentInstructions": "Watch the smartboard, listen carefully, and perform each classroom instruction right away!",
    "route": "classroom-instructions-challenge/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "teacherGuide": true,
    "supportsAssignment": true,
    "supportsProgress": true,
    "featured": true,
    "categoryGroup": "Unit 3 Lessons (Grade 4)",
    "vocabulary": {
      "core": [
        "open your book",
        "close your book",
        "raise your hand",
        "stand up",
        "sit down",
        "look at the board",
        "take your pencil",
        "write your name",
        "draw a circle"
      ],
      "supporting": [
        "first",
        "second",
        "fast",
        "leader",
        "board",
        "desk"
      ],
      "phonics": []
    },
    "grammar": {
      "focusPattern": "[Imperative 1] and [Imperative 2].",
      "formula": "Open your book and write your name.",
      "formulas": [
        "Take your pencil and draw a circle.",
        "Stand up and raise your hand."
      ]
    },
    "clilDomain": "Unit 3: It Keeps Changing",
    "clilTheme": "Unit 3: It Keeps Changing",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "📢",
    "formula": "Open your book and write your name. · Take your pencil and draw a circle.",
    "url": "classroom-instructions-challenge/index.html",
    "worksheetUrl": null,
    "gradient": "linear-gradient(135deg, #060911 0%, #0c4a6e 55%, #bae6fd 100%)",
    "unit": 3,
    "track": "English",
    "lessonOrder": 5,
    "sectionOrder": 23,
    "shelfThumb": "assets/shelf/classroom-instructions-challenge.webp"
  },
  {
    "id": "smart-board",
    "title": "🪄 Smart Board (AI): neat handwriting, /draw, word cards, quizzes",
    "description": "A smartboard with an AI helper. Write a word with the pen: it becomes neat letters and spelling mistakes are fixed. Type /draw bird for a picture (our own library first, the AI draws anything else), /word, /sentences, /quiz, /story, /tr (Turkish ⇄ English), /check, /ask, plus /spell, /timer, /pick and /dice that work without the AI.",
    "type": "game",
    "category": "Classroom Tools",
    "categoryLabel": "🪄 Teacher Tools",
    "level": "Pre-A1–A1",
    "cefrLevel": "A1",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": 3,
    "grades": [
      3,
      4
    ],
    "duration": 35,
    "durationText": "Any time",
    "estimatedMinutes": 10,
    "xp": 0,
    "skills": [
      "Writing",
      "Spelling",
      "Vocabulary",
      "Speaking",
      "Listening"
    ],
    "topic": "Any lesson",
    "topics": [
      "Any lesson"
    ],
    "languageFocus": "Whatever the class needs: spelling, words, example sentences",
    "activityMode": "Whole class, one smartboard",
    "interactionType": "Teacher-led board with an AI helper",
    "difficulty": "Any",
    "tags": [
      "smartboard",
      "AI",
      "whiteboard",
      "handwriting",
      "spelling",
      "draw",
      "quiz",
      "story",
      "translate",
      "teacher tool"
    ],
    "learningObjectives": [
      "See handwriting turned into neat, correct spelling with the mistake shown kindly",
      "Get an instant picture, word card or example sentences for any word",
      "Answer quick whole-class quizzes made on the spot"
    ],
    "teacherInstructions": "Open the board on the smartboard. Write with the pen and wait 2 seconds, or type a command such as /draw bird. Switch on the AI once in ⚙️ with your PIN (setup guide: supabase/functions/smartboard-ai/README.md).",
    "studentInstructions": "Write a word on the board and watch it become neat!",
    "route": "smart-board/index.html",
    "worksheet": "smart-board/worksheet.html",
    "worksheetRoute": "smart-board/worksheet.html",
    "teacherGuide": true,
    "supportsAssignment": false,
    "supportsProgress": false,
    "featured": true,
    "categoryGroup": "Teacher Tools",
    "status": "active",
    "trackId": "track-3",
    "trackTitle": "🗣️ Language Mechanics & Communication Quests",
    "thumbnailIcon": "🪄",
    "url": "smart-board/index.html",
    "worksheetUrl": "smart-board/worksheet.html",
    "gradient": "linear-gradient(135deg, #060911 0%, #312e81 55%, #a855f7 100%)",
    "track": "English",
    "sectionOrder": 1,
    "gameKind": "speaking",
    "gameOrder": 17,
    "thumbnail": "platform-art/m_lesson.webp",
    "thumbnailUrl": "platform-art/m_lesson.webp"
  },
  {
    "id": "magic-book",
    "title": "📖 The Magic Book: Unit 5 Interactive 3D Storybook (Grade 3 & Grade 4)",
    "description": "Interactive smartboard and tablet storybook for Unit 5 (Grade 3: Let's Go Back pp. 72–87 · Grade 4: Make Some Noise pp. 72–87). Turn curling 3D pages, open layered 3D pop-out scenes, tap vocabulary cutouts, play hook videos and sound effects, write with the pen/highlighter per class, solve exercises, and reveal answers!",
    "type": "game",
    "category": "Interactive Stories",
    "categoryLabel": "📖 Unit 5 Magic Book",
    "level": "A1–A1+",
    "cefrLevel": "A1+",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3–4",
    "grades": [
      3,
      4
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Vocabulary",
      "Speaking",
      "Comprehension"
    ],
    "topic": "Unit 5: Let's Go Back (G3) & Make Some Noise (G4)",
    "topics": [
      "Ancient Egypt",
      "The Time Book",
      "Time Capsules",
      "Foley Sound Studio",
      "Beethoven's 9th Symphony"
    ],
    "languageFocus": "Past Simple · Present Simple · Main Idea & Details · Making Inferences",
    "route": "magic-book/index.html",
    "url": "magic-book/index.html",
    "worksheet": null,
    "worksheetRoute": null,
    "worksheetUrl": null,
    "teacherGuide": true,
    "featured": true,
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "📖",
    "thumbnail": "magic-book/g3_cover.png",
    "thumbnailUrl": "magic-book/g3_cover.png",
    "gradient": "linear-gradient(135deg, #060911 0%, #1f4fa8 50%, #f59e0b 100%)",
    "unit": 5,
    "track": "English",
    "lessonOrder": 1,
    "sectionOrder": 1,
    "gameKind": "quest",
    "gameOrder": 16
  },
  {
    "id": "talk-show",
    "title": "🎤 Talk Show Studio: Speaking Battles (Grade 3 Time Show / Time Capsule TV · Grade 4 Make Some Noise / Concert Night)",
    "description": "A 35-minute speaking lesson. The smartboard becomes a TV studio with an ON AIR light and Applause and Quiet signs. Four teams battle in Quick Questions, Picture Talk, the Guest Chair interview and Fast Talk 30. The teacher judges with one tap; no microphone. Two episodes per grade on Unit 5.",
    "type": "game",
    "category": "Speaking",
    "categoryLabel": "🎤 Speaking",
    "level": "A1–A1+",
    "cefrLevel": "A1+",
    "age": "Ages 8–10",
    "ageGroup": "8-10",
    "grade": "Grade 3–4",
    "grades": [
      3,
      4
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Speaking",
      "Listening",
      "Vocabulary"
    ],
    "topic": "Unit 5 speaking: Let's Go Back (G3) & Make Some Noise (G4)",
    "topics": [
      "Speaking",
      "Past simple",
      "Sounds and music",
      "Interviews"
    ],
    "languageFocus": "Full-sentence answers · Asking and answering questions · Describing pictures",
    "route": "talk-show/index.html",
    "url": "talk-show/index.html",
    "worksheet": "talk-show/worksheet.html",
    "worksheetRoute": "talk-show/worksheet.html",
    "worksheetUrl": "talk-show/worksheet.html",
    "teacherGuide": true,
    "featured": true,
    "status": "archived",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🎤",
    "gradient": "linear-gradient(135deg, #060911 0%, #b91c1c 50%, #f59e0b 100%)",
    "unit": 5,
    "track": "English",
    "lessonOrder": 2,
    "sectionOrder": 1
  },
  {
    "id": "rev-g4-sound-detectives",
    "title": "🦊 Sound Detectives: Grade 4 Unit 5 Revision (Foley Sound Studio & Beethoven’s 9th)",
    "subtitle": "Unit 5 Revision · 7 Interactive Detective Missions + Certificate",
    "description": "7-mission smartboard revision game for Grade 4 Unit 5 'Make Some Noise' (Global Readings 3 pp. 72–87). Investigate Foley sound props (coconuts, metal sheet, lettuce, keys, old chair, big book), add sound effects to silent movie scenes, sort Loud vs Quiet sounds, label the Concert Hall, sort The Two Doors (Foley World vs Beethoven's World), order the 6 events of Beethoven's 9th Symphony, and identify musical feelings to earn your Master Sound Detective Certificate!",
    "type": "lesson",
    "category": "Unit 5 Revision",
    "categoryLabel": "🦊 Unit 5 Revision",
    "level": "A1–A1+",
    "cefrLevel": "A1+",
    "cefr": "A1+",
    "age": "Ages 9–10",
    "ageGroup": "9-10",
    "grade": "Grade 4",
    "grades": [
      4
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Listening",
      "Reading",
      "Vocabulary",
      "Speaking",
      "Sequencing"
    ],
    "topic": "Unit 5: Make Some Noise — The Art of Sound & Beethoven's 9th",
    "topics": [
      "Foley Sound Studio",
      "Beethoven's 9th Symphony",
      "Loud and Quiet Sounds",
      "Concert Hall Vocabulary",
      "Story Sequencing"
    ],
    "grammarTarget": "Present Simple for Facts & Past Simple Story Sequence",
    "clilTopic": "Film Sound Engineering (Foley) & Classical Music History (Beethoven)",
    "PlayableURL": "review-g4-sound-detectives/index.html",
    "route": "review-g4-sound-detectives/index.html",
    "url": "review-g4-sound-detectives/index.html",
    "worksheet": "review-g4-sound-detectives/worksheet.html",
    "worksheetRoute": "review-g4-sound-detectives/worksheet.html",
    "worksheetUrl": "review-g4-sound-detectives/worksheet.html",
    "teacherGuide": true,
    "featured": true,
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🦊",
    "thumbnail": "review-g4-sound-detectives/img/fox-detective.webp",
    "thumbnailUrl": "review-g4-sound-detectives/img/fox-detective.webp",
    "gradient": "linear-gradient(135deg, #060911 0%, #0284c7 50%, #f59e0b 100%)",
    "tags": [
      "Grade 4",
      "Unit 5",
      "Lesson",
      "Review",
      "Featured"
    ],
    "unit": 5,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 1
  },
  {
    "id": "rev-g3-time-book",
    "title": "📖 The Time Book – Help Jannah! (Grade 3 Unit 5 Lesson 1)",
    "subtitle": "Unit 5 Lesson 1 · 5 Ancient Egypt Activities + Maze & Printable Worksheet",
    "description": "35-minute smartboard lesson & revision game for Grade 3 Unit 5 Reading 1 'The Time Book' (Global Readings 2 pp. 72–81). Guide Jannah through the Ancient Egyptian City Maze by unlocking 5 Story Gates, unscramble the 6 target words (ancient, strange, pharaoh, chariot, surprised, scared), order the 6 story events, sort Main Idea vs Detail, and solve 7 Egyptian riddles! Includes A4 printable worksheet + separate teacher answer key.",
    "type": "lesson",
    "category": "Unit 5 Revision",
    "categoryLabel": "📖 Unit 5 Lesson 1",
    "level": "Pre-A1–A1",
    "cefrLevel": "A1",
    "cefr": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Listening",
      "Vocabulary",
      "Spelling",
      "Sequencing"
    ],
    "topic": "Unit 5: Let's Go Back — The Time Book (Ancient Egypt)",
    "topics": [
      "Ancient Egypt",
      "The Time Book",
      "Main Idea & Details",
      "Past Simple Story Sequence"
    ],
    "grammarTarget": "Past Simple Narrative Verbs & Main Idea vs. Detail",
    "clilTopic": "Ancient Egyptian History & Daily Life (Cairo Past & Present)",
    "PlayableURL": "review-g3-time-book/index.html",
    "route": "review-g3-time-book/index.html",
    "url": "review-g3-time-book/index.html",
    "worksheet": "review-g3-time-book/worksheet.html",
    "worksheetRoute": "review-g3-time-book/worksheet.html",
    "worksheetUrl": "review-g3-time-book/worksheet.html",
    "teacherGuide": true,
    "featured": true,
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "📖",
    "thumbnail": "review-g3-time-book/img/jannah.webp",
    "thumbnailUrl": "review-g3-time-book/img/jannah.webp",
    "gradient": "linear-gradient(135deg, #060911 0%, #b45309 50%, #f59e0b 100%)",
    "tags": [
      "Grade 3",
      "Unit 5",
      "Lesson",
      "Review",
      "Featured"
    ],
    "unit": 5,
    "track": "English",
    "lessonOrder": 3,
    "sectionOrder": 1
  },
  {
    "id": "rev-g3-time-capsule",
    "title": "🚀 Time Capsule Mission (Grade 3 Unit 5 Lesson 2)",
    "subtitle": "Unit 5 Lesson 2 · 5 Space & Time Capsule Missions + Printable Worksheet",
    "description": "35-minute smartboard lesson & revision game for Grade 3 Unit 5 Reading 2 'Time Capsules' (Global Readings 2 pp. 81–87). Pack the 6 book capsule objects (1795 coins, newspapers, letter, photo, toy, Voyager gold disc) and write a message to the future, solve the 10×10 Unit 5 Word Search, unscramble 6 sentences, sort words into Places / Sounds / Things We Touch, and match 8 pairs of opposites! Includes A4 printable worksheet + separate teacher answer key.",
    "type": "lesson",
    "category": "Unit 5 Revision",
    "categoryLabel": "🚀 Unit 5 Lesson 2",
    "level": "Pre-A1–A1",
    "cefrLevel": "A1",
    "cefr": "A1",
    "age": "Ages 8–9",
    "ageGroup": "8-9",
    "grade": "Grade 3",
    "grades": [
      3
    ],
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 150,
    "skills": [
      "Reading",
      "Writing",
      "Vocabulary",
      "Phonics",
      "Grammar"
    ],
    "topic": "Unit 5: Let's Go Back — Time Capsules & Voyager Spacecraft",
    "topics": [
      "Time Capsules",
      "1795 Massachusetts Capsule",
      "Voyager 1 & 2 Gold Disc",
      "Places, Sounds & Objects",
      "Opposites"
    ],
    "grammarTarget": "Present & Past Simple · Opposites · Word Categories",
    "clilTopic": "History & Space Exploration (Time Capsules & Voyager Golden Record)",
    "PlayableURL": "review-g3-time-capsule/index.html",
    "route": "review-g3-time-capsule/index.html",
    "url": "review-g3-time-capsule/index.html",
    "worksheet": "review-g3-time-capsule/worksheet.html",
    "worksheetRoute": "review-g3-time-capsule/worksheet.html",
    "worksheetUrl": "review-g3-time-capsule/worksheet.html",
    "teacherGuide": true,
    "featured": true,
    "status": "active",
    "trackId": "track-4",
    "trackTitle": "📖 Literature, Story Quests & Diagnostic Tests",
    "thumbnailIcon": "🚀",
    "thumbnail": "review-g3-time-capsule/img/capsule.webp",
    "thumbnailUrl": "review-g3-time-capsule/img/capsule.webp",
    "gradient": "linear-gradient(135deg, #060911 0%, #1e1b4b 50%, #38bdf8 100%)",
    "tags": [
      "Grade 3",
      "Unit 5",
      "Lesson",
      "Review",
      "Featured"
    ],
    "unit": 5,
    "track": "English",
    "lessonOrder": 4,
    "sectionOrder": 1
  },
  {
    "id": "sprint-race-3d",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 5,
    "title": "🏁 3D Sprint Race · Adventure Park",
    "subtitle": "4-Lane 3D Track · Jump Hurdles · Any Question Pack",
    "description": "Four team avatars sprint down the sunny 3D Adventure Park track, leap hurdles on right answers, and burst through the finish tape!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/race3d/index.html",
    "url": "games/race3d/index.html",
    "thumbnailIcon": "🏁",
    "thumbnail": "games/posters/race3d.jpg",
    "thumbnailUrl": "games/posters/race3d.jpg",
    "categoryLabel": "3D Team Arcade",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Race",
      "Arcade",
      "Smartboard",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "monster-cannon-3d",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 6,
    "title": "🎯 3D Monster Cannon · Adventure Park",
    "subtitle": "3D Brass Cannon · Launch Into Bullseyes · Any Pack",
    "description": "Answer a curriculum question to load the 3D brass cannon, aim at the spinning bullseye rings in the park, and blast for bonus stars!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/cannon3d/index.html",
    "url": "games/cannon3d/index.html",
    "thumbnailIcon": "🎯",
    "thumbnail": "games/posters/cannon3d.jpg",
    "thumbnailUrl": "games/posters/cannon3d.jpg",
    "categoryLabel": "3D Team Arcade",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Cannon",
      "Arcade",
      "Smartboard",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "penalty-shootout-3d",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 7,
    "title": "⚽ 3D Penalty Shootout · Adventure Park",
    "subtitle": "3D Stadium Goal · Pick a Corner · Beat the Keeper!",
    "description": "Answer right to step up to the 3D penalty spot, pick one of 5 goal corners on the smartboard, and curve the ball past the diving keeper!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/penalty3d/index.html",
    "url": "games/penalty3d/index.html",
    "thumbnailIcon": "⚽",
    "thumbnail": "games/posters/penalty3d.jpg",
    "thumbnailUrl": "games/posters/penalty3d.jpg",
    "categoryLabel": "3D Team Sports",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Football",
      "Soccer",
      "Penalty",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "bomb-or-bonus-3d",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 8,
    "title": "💣 3D Bomb or Bonus · Mystery Chests",
    "subtitle": "16 3D Treasure Chests · Gold, Stars, Swaps & Cartoon Bombs!",
    "description": "The ultimate smartboard crowd-pleaser in full 3D: pick a numbered chest, answer the question, and reveal coins, shields, swaps, or a silly cartoon bomb!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/bomb3d/index.html",
    "url": "games/bomb3d/index.html",
    "thumbnailIcon": "💣",
    "thumbnail": "games/posters/bomb3d.jpg",
    "thumbnailUrl": "games/posters/bomb3d.jpg",
    "categoryLabel": "3D Game Show",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Bamboozle",
      "Chests",
      "Team Show",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "keep-or-give-3d",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 9,
    "title": "🎁 3D Keep or Give · Bluff Show",
    "subtitle": "Secret 3D Mystery Box · KEEP It or GIVE It Away!",
    "description": "Peek at the mystery reward value—is it +300 gold or a −150 cartoon bomb? Decide whether to KEEP the 3D chest or GIVE it to another team!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/bomb3d/index.html?mode=keepgive",
    "url": "games/bomb3d/index.html?mode=keepgive",
    "thumbnailIcon": "🎁",
    "thumbnail": "games/posters/keepgive.webp",
    "thumbnailUrl": "games/posters/keepgive.webp",
    "categoryLabel": "3D Bluff Show",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Keep or Give",
      "Team Show",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "tug-of-war-3d",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 10,
    "title": "🪢 3D Tug of War · Class Pull",
    "subtitle": "Two 3D Teams on the Rope · Pull Across the Splash Pit!",
    "description": "Pink vs Blue 3D avatars heave on the thick braided rope with every right answer until the ribbon crosses the line!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/tug3d/index.html",
    "url": "games/tug3d/index.html",
    "thumbnailIcon": "🪢",
    "thumbnail": "games/posters/tug3d.jpg",
    "thumbnailUrl": "games/posters/tug3d.jpg",
    "categoryLabel": "3D Team Battle",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Tug of War",
      "Team Battle",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "bowling-3d",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 11,
    "title": "🎳 3D Monster Bowling · Park Alley",
    "subtitle": "Sunny 3D Wooden Lane · Pick Aim & Spin · Smash 10 Pins!",
    "description": "Answer a curriculum question to step onto the sunny 3D park lane, choose straight or curve spin, and send 10 glossy pins flying!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/bowling3d/index.html",
    "url": "games/bowling3d/index.html",
    "thumbnailIcon": "🎳",
    "thumbnail": "games/posters/bowling3d.jpg",
    "thumbnailUrl": "games/posters/bowling3d.jpg",
    "categoryLabel": "3D Team Sports",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Bowling",
      "Arcade",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "board-game-3d",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 12,
    "title": "🎲 3D Park Board Game · 30 Squares",
    "subtitle": "Roll the die · Climb ladders · Everybody writes!",
    "description": "Four 3D team avatars hop tile-by-tile along 30 picture squares with ladders, slides, stars and mystery squares where the whole class writes!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "games/board3d/index.html",
    "url": "games/board3d/index.html",
    "thumbnailIcon": "🎲",
    "thumbnail": "games/posters/board3d.jpg",
    "thumbnailUrl": "games/posters/board3d.jpg",
    "categoryLabel": "3D Board Game",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Board Game",
      "Dice",
      "Grade 3",
      "Grade 4",
      "Unit 5"
    ]
  },
  {
    "id": "speaking-quiz-u15",
    "type": "quiz",
    "gameKind": "speaking",
    "gameOrder": 13,
    "title": "🎤 Units 1–5 Speaking Quiz Studio (Grades 3 & 4)",
    "subtitle": "5 Short Picture Tasks (1 per Unit) · 0–2 Tap Rubric · Printable Pair Cards",
    "description": "Teacher-led 1-on-1 Units 1–5 Speaking Quiz with 3 randomized prompt versions per unit, 45s timer, sentence starters, support mode, private TSV scorecard, XP rewards, and printable A4 pair practice cards.",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "speaking-quiz/index.html",
    "url": "speaking-quiz/index.html",
    "worksheetUrl": "speaking-quiz/worksheet.html",
    "thumbnailIcon": "🎤",
    "categoryLabel": "Speaking Quiz",
    "featured": true,
    "status": "active",
    "tags": [
      "Speaking",
      "Quiz",
      "Assessment",
      "Units 1-5",
      "Grade 3",
      "Grade 4"
    ]
  },
  {
    "id": "foley-studio",
    "type": "lesson",
    "gameKind": "team",
    "gameOrder": 14,
    "title": "🎬 Foley Sound Engineer Studio (Interactive 35-Min Lesson)",
    "subtitle": "Touch, Shake & Drag 8 Sound Tools · Live Oscilloscope · Movie Dubbing & Speaking Show",
    "description": "Full 35-minute teacher-led CLIL & Speaking smartboard lesson where pupils become Foley Sound Engineers! Tap, shake, and drag 8 custom 3D studio props to synthesize realistic horse hooves, thunder, knight armor, rain, and creaky doors, play 4 team games, dub 4 movies live, and perform ON AIR.",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "foley-studio/index.html",
    "url": "foley-studio/index.html",
    "worksheetUrl": "foley-studio/worksheet.html",
    "thumbnailIcon": "🎬",
    "thumbnail": "foley-studio/art/studio-backdrop.webp",
    "thumbnailUrl": "foley-studio/art/studio-backdrop.webp",
    "categoryLabel": "Interactive Studio Lesson",
    "featured": true,
    "status": "active",
    "tags": [
      "Foley",
      "Sound Lab",
      "Speaking",
      "CLIL",
      "Unit 5",
      "Grade 3",
      "Grade 4"
    ]
  },
  {
    "id": "build-the-bridge",
    "type": "lesson",
    "gameKind": "team",
    "gameOrder": 15,
    "title": "🌉 Build the Bridge 3D (Full-Sentence Speaking Game)",
    "subtitle": "Real 3D Three.js Island · Shaking/Cracking Planks · Comical 3D Ocean Splash!",
    "description": "Commercial 3D smartboard speaking game powered by Three.js & GameQualityCore! Picture + 1-2 tiny cue words only (zero pre-written sentences to read). Students build 4-5 word sentences across a real 3D tropical canyon; stop at 1-3 words and the plank shakes, cracks, and splashes the 3D monster into a lifesaver ring!",
    "grades": [
      3,
      4
    ],
    "grade": "Grades 3 & 4",
    "unit": 5,
    "route": "build-the-bridge/index.html",
    "url": "build-the-bridge/index.html",
    "worksheetUrl": "build-the-bridge/worksheet.html",
    "thumbnailIcon": "🌉",
    "thumbnail": "speak-review/art/describe/g3-u1-bridge.webp",
    "thumbnailUrl": "speak-review/art/describe/g3-u1-bridge.webp",
    "categoryLabel": "3D Speaking Game",
    "featured": true,
    "status": "active",
    "tags": [
      "3D",
      "Speaking",
      "Full Sentences",
      "Team Game",
      "Units 1-5",
      "Grade 3",
      "Grade 4"
    ]
  },
  {
    "id": "courtside-to-curtain",
    "type": "lesson",
    "gameKind": "team",
    "gameOrder": 16,
    "title": "🎭 Courtside to Curtain Call 3D: The Festival Adventure",
    "subtitle": "Full 3-Zone 3D World · Sunny Basketball Court → Express Train Park → Grand Theatre",
    "description": "Commercial Three.js 3D classroom adventure across 3 connected sunlit park zones & 9 physical stages: 3D Court Explorer, Free-Throw Spell & Shoot, Twin-Hoop OR-Phonics Showdown, Red Festival Express Train, Broken-Track Bridge, 3D Spot What Is Strange, Animated Velvet Curtain Grand Theatre Casting, Story Sequence & Curtain Call Finale — with 32 custom Pixar illustrations & 65 studio neural voiceovers.",
    "grades": [
      4
    ],
    "grade": "Grade 4",
    "unit": 4,
    "route": "courtside-to-curtain/index.html",
    "url": "courtside-to-curtain/index.html",
    "worksheetUrl": "courtside-to-curtain/worksheet.html",
    "thumbnailIcon": "🎭",
    "thumbnail": "courtside-to-curtain/assets/art/card_theatre.webp",
    "thumbnailUrl": "courtside-to-curtain/assets/art/card_theatre.webp",
    "categoryLabel": "3D Adventure Lesson",
    "featured": true,
    "status": "active",
    "tags": [
      "Unit 4",
      "Grade 4",
      "Basketball",
      "Theatre",
      "Phonics",
      "Speaking",
      "Adventure Map"
    ]
  },
  {
    "id": "season2-lantern-floor",
    "type": "game",
    "gameKind": "team",
    "gameOrder": 1,
    "title": "🏆 Lantern Floor: Picture-Word Duels",
    "subtitle": "Season 2 Class Duel Arena · Who Will Be Class Champion?",
    "description": "Every pupil owns one glowing square with a book-unit picture category. Two neighbours duel head-to-head on the smart board to capture squares until one Class Champion stands!",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "route": "season2/floor.html",
    "url": "season2/floor.html",
    "thumbnailIcon": "🏆",
    "thumbnail": "season2/art/bg_floor_arena.webp",
    "thumbnailUrl": "season2/art/bg_floor_arena.webp",
    "categoryLabel": "Season 2 Competition",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Speaking", "Vocabulary", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-missing-light",
    "type": "lesson",
    "gameKind": "team",
    "gameOrder": 2,
    "title": "🔦 The Missing Light: 4-Class Weekly Mystery",
    "subtitle": "Season 2 Chapter 1 · Weeks 1–4 Clues, Question Words & Detective Writing",
    "description": "The lighthouse light is out! All 4 classes investigate Hoot, Gull, Frosty, Fen and Bell across 4 weekly clue boards with a 2-minute Question-Words warm-up, past-tense clues, 4-class voting, and a 5-minute Exit Sentence finisher.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "route": "season2/mystery.html",
    "url": "season2/mystery.html",
    "thumbnailIcon": "🔦",
    "thumbnail": "season2/art/s_four_suspects.webp",
    "thumbnailUrl": "season2/art/s_four_suspects.webp",
    "categoryLabel": "Season 2 Mystery",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Mystery", "Past Tense", "Question Words", "Writing", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-lantern-show",
    "type": "lesson",
    "gameKind": "team",
    "gameOrder": 3,
    "title": "🎤 The Lantern Show: Weekly TV Studio",
    "subtitle": "Season 2 Weekly Broadcast · Weather, Jokes, Market Adverts, Star Chair & Spelling Tiles",
    "description": "Our weekly 35-minute classroom TV show inside the lighthouse studio: Question-Word warm-up, 3-sentence Weather Desk, Joke Corner, Market Stall Advert, Star Chair VIP Interview, 5-word Spelling Tiles, and 5-minute Exit Sentence writing.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "route": "season2/show.html",
    "url": "season2/show.html",
    "thumbnailIcon": "🎤",
    "thumbnail": "season2/art/bg_tv_studio.webp",
    "thumbnailUrl": "season2/art/bg_tv_studio.webp",
    "categoryLabel": "Season 2 Weekly Show",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Speaking", "Spelling", "Writing", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-lesson1-rescue",
    "gameOrder": 4,
    "title": "🏝️ Lantern Rescue: 3D World Lesson (Exam Recovery)",
    "subtitle": "Season 2 Week 1 · Full 3D Island World · Grade 3 (3A/3B) & Grade 4 (4A/4B)",
    "description": "35-minute full-3D Lantern Island lesson targeting missed December exam words (valuable, thankful, museum, feast, Turkish · protect, evergreen, grew, chased, hoop) with 4 Mixamo team kids, 4 3D team monsters, live Veo Beach Cinema, 3D stone letter tiles, Golden Treasure Chests, and a 5-minute Exit Sentence.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "route": "season2-lesson1-rescue/index.html",
    "url": "season2-lesson1-rescue/index.html",
    "thumbnailIcon": "🏝️",
    "thumbnail": "season2-lesson1-rescue/art/g3_valuable.jpg",
    "thumbnailUrl": "season2-lesson1-rescue/art/g3_valuable.jpg",
    "categoryLabel": "Season 2 3D World Lesson",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "3D World", "Exam Recovery", "Spelling", "Writing", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-lesson2-adventure",
    "gameOrder": 5,
    "title": "📖 Season 2 Lesson 2: Unit 5 Adventure (Egypt & Wonderland)",
    "subtitle": "35-Min Storybook + Penalty 3D, Race 3D & Board 3D · Grade 3 & Grade 4",
    "description": "Season 2 Unit 5 launch lesson: Grade 3 Ancient Egypt (The Time Book, pp. 72–75) & Grade 4 Wonderland Sound Studio (Make Some Noise, pp. 72–75) with 3 real 3D physics games (Penalty 3D, Race 3D, Board 3D), Veo video, hands-on scramble, and 5-minute Exit Sentence.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "route": "season2-lesson2-adventure/index.html",
    "url": "season2-lesson2-adventure/index.html",
    "thumbnailIcon": "📖",
    "thumbnail": "season2-lesson1-rescue/art/bg_egypt.jpg",
    "thumbnailUrl": "season2-lesson1-rescue/art/bg_egypt.jpg",
    "categoryLabel": "Season 2 3D World Lesson",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Unit 5", "3D Games", "Writing", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-makeup1-words",
    "type": "lesson",
    "gameOrder": 6,
    "title": "🔦 Make-Up 1: Lantern Treasure Vault (Picture & Missing-Letter Rescue)",
    "subtitle": "35-Min Creative Lesson · Mystery Spotlight, 2D Lantern Word Catcher, 1v1 Word Duel & 3D Cannon/Bowling",
    "description": "Targeted 35-minute Season 2 Make-Up lesson closing December exam Parts B1 & B2 gaps (G3: mirror, problem, harvest, classmate, memory, coins; G4: shelves, swallow, electric, survive, sleepy, rhythm) with Mystery Spotlight, 2D Lantern Word Catcher arcade, 1v1 Word Duel, 3D Cannon/Bowling Arena, pair Back-Writing, and 4-minute Exit Sentence + printable Exit Slip & Worksheet.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": ["Vocabulary", "Spelling", "Speaking", "Writing"],
    "route": "season2-makeup1-words/index.html",
    "url": "season2-makeup1-words/index.html",
    "worksheet": "season2-makeup1-words/worksheet.html",
    "worksheetRoute": "season2-makeup1-words/worksheet.html",
    "worksheetUrl": "season2-makeup1-words/worksheet.html",
    "teacherGuide": true,
    "thumbnailIcon": "🔦",
    "thumbnail": "magic-book/art/bg_g3_egypt_street.webp",
    "thumbnailUrl": "magic-book/art/bg_g3_egypt_street.webp",
    "categoryLabel": "Season 2 Exam Make-Up",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Exam Make-Up", "Lantern Treasure Vault", "2D Arcade", "Bowling 3D", "Cannon 3D", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-makeup2-sentences",
    "type": "lesson",
    "gameOrder": 7,
    "title": "🚂 Make-Up 2: Express Sentence Train & Sky Bridge",
    "subtitle": "35-Min Creative Lesson · Animated Train-Car Coupler, 2D Bridge Builder, 1v1 Sentence Clash & 3D Tug/Penalty",
    "description": "Targeted 35-minute Season 2 Make-Up lesson closing December exam Part C Grammar & Part D1 Sentence Order gaps (3B 4-chunk rescue, Past Tense, and \"so\" vs \"but\") with Animated Train-Car Coupler, 2D Sky Bridge Builder arcade, 1v1 Sentence Clash, 3D Tug/Penalty Arena, 4-Child Living Line-Up, and 4-minute Exit Sentence + printable Exit Slip & Worksheet.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 30,
    "skills": ["Grammar", "Sentence Order", "Speaking", "Writing"],
    "route": "season2-makeup2-sentences/index.html",
    "url": "season2-makeup2-sentences/index.html",
    "worksheet": "season2-makeup2-sentences/worksheet.html",
    "worksheetRoute": "season2-makeup2-sentences/worksheet.html",
    "worksheetUrl": "season2-makeup2-sentences/worksheet.html",
    "teacherGuide": true,
    "thumbnailIcon": "🚂",
    "thumbnail": "magic-book/art/bg_g4_studio.webp",
    "thumbnailUrl": "magic-book/art/bg_g4_studio.webp",
    "categoryLabel": "Season 2 Exam Make-Up",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Exam Make-Up", "Sentence Train", "2D Arcade", "Tug of War 3D", "Penalty 3D", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-makeup3-stories",
    "type": "lesson",
    "gameOrder": 8,
    "title": "🎭 Make-Up 3: Lantern Mystery Theatre & Detective Board",
    "subtitle": "35-Min Creative Finale · Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner, Author Star Chair & 3D Sprint Race",
    "description": "Targeted 35-minute Season 2 Make-Up finale closing December exam Part D2 3-Point Full-Sentence Q&A & Part F Picture Story gaps with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner arcade, \"Steal From the Question!\" Q&A, Author's Star Chair, 3D Sprint Race Arena, and 4-minute Exit Story Strip + printable Exit Slip & Worksheet.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 35,
    "skills": ["Writing", "Reading", "Speaking", "Storytelling"],
    "route": "season2-makeup3-stories/index.html",
    "url": "season2-makeup3-stories/index.html",
    "worksheet": "season2-makeup3-stories/worksheet.html",
    "worksheetRoute": "season2-makeup3-stories/worksheet.html",
    "worksheetUrl": "season2-makeup3-stories/worksheet.html",
    "teacherGuide": true,
    "thumbnailIcon": "🎭",
    "thumbnail": "magic-book/art/bg_g4_stage.webp",
    "thumbnailUrl": "magic-book/art/bg_g4_stage.webp",
    "categoryLabel": "Season 2 Exam Make-Up",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Exam Make-Up", "Mystery Theatre", "2D Arcade", "Sprint Race 3D", "Storytelling", "Grade 3", "Grade 4"]
  },
  {
    "id": "lantern-motion-arena",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 1,
    "title": "🖐️ Lantern Motion Arena 2 · Lantern Keepers & Camera Arcade",
    "subtitle": "5 Pixar-3D Lantern Worlds · Hand-Slice, Word Bridge, Two Paths, Act It Out & Talk to Grumble · Units 1–6 + Blue Cup",
    "description": "Stand in front of the smartboard webcam (or tap/drag on screen!) across 5 Pixar-3D Lantern Island worlds with Grumble, covering Grades 3 & 4 Units 1–6 + The Missing Blue Cup. Features Cloud Cutter, Word Bridge, Two Paths, Act It Out, Talk to Grumble, and 4 Free Play modes. Runs 100% locally in Chrome with zero video or audio saved.",
    "grades": [3, 4],
    "grade": "Grades 3 & 4",
    "unit": 6,
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 30,
    "skills": ["Vocabulary", "Listening", "Speaking", "Question Words", "TPR Actions"],
    "route": "games/motion-arena/index.html",
    "url": "games/motion-arena/index.html",
    "thumbnailIcon": "🖐️",
    "thumbnail": "games/motion-arena/art/world_beach.webp",
    "thumbnailUrl": "games/motion-arena/art/world_beach.webp",
    "categoryLabel": "AR Camera & Motion Arcade",
    "featured": true,
    "status": "active",
    "tags": ["Camera", "AR", "Motion", "Lantern Keepers", "Hand-Slice", "Body Pose", "2-Player", "Smartboard", "Grade 3", "Grade 4", "Units 1-6", "Missing Blue Cup"]
  },
  {
    "id": "arcade2d-lantern-catch",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 2,
    "title": "🏮 Lantern Word Catcher (2D Arcade)",
    "subtitle": "Season 2 2D Smartboard Arcade · Catch Falling Lanterns & Rescue Missing Letters",
    "description": "Fast, juicy 2D classroom smartboard arcade game for Grade 3 & Grade 4: tap falling glowing lanterns with the right missing letters & words to fill the Lantern Treasure Vault, build team streaks, and speak every rescued word aloud!",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 20,
    "skills": ["Vocabulary", "Spelling", "Speaking"],
    "route": "games/arcade2d/lantern-catch.html",
    "url": "games/arcade2d/lantern-catch.html",
    "thumbnailIcon": "🏮",
    "thumbnail": "magic-book/art/bg_g3_egypt_street.webp",
    "thumbnailUrl": "magic-book/art/bg_g3_egypt_street.webp",
    "categoryLabel": "Season 2 2D Arcade",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "2D Arcade", "Vocabulary", "Spelling", "Lantern", "Grade 3", "Grade 4"]
  },
  {
    "id": "arcade2d-bridge-builder",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 3,
    "title": "🌉 Sky Bridge Builder (2D Arcade)",
    "subtitle": "Season 2 2D Smartboard Arcade · Snap 4-Chunk & Past-Tense Planks Across the River",
    "description": "Tactile 2D classroom smartboard arcade game for Grade 3 & Grade 4: snap glowing word planks in the right order (4-chunk sentences, past tense, and \"so\" vs \"but\") so the Express Train and team mascots cross the Sky Bridge!",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 20,
    "skills": ["Grammar", "Sentence Order", "Speaking"],
    "route": "games/arcade2d/bridge-builder.html",
    "url": "games/arcade2d/bridge-builder.html",
    "thumbnailIcon": "🌉",
    "thumbnail": "magic-book/art/bg_g4_studio.webp",
    "thumbnailUrl": "magic-book/art/bg_g4_studio.webp",
    "categoryLabel": "Season 2 2D Arcade",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "2D Arcade", "Sentence Order", "Past Tense", "Bridge", "Grade 3", "Grade 4"]
  },
  {
    "id": "arcade2d-clue-spinner",
    "type": "game",
    "gameKind": "arcade",
    "gameOrder": 4,
    "title": "🔍 Detective Clue Spinner (2D Arcade)",
    "subtitle": "Season 2 2D Smartboard Arcade · Spin WHO / WHERE / WHAT HAPPENED & Tell Stories",
    "description": "High-energy 2D detective wheel game for Grade 3 & Grade 4: spin the giant Mystery Theatre wheel to land on WHO, WHERE, and WHAT HAPPENED clue cards, then speak a full 3-Finger Story for team XP!",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 10,
    "durationText": "10 min",
    "estimatedMinutes": 10,
    "xp": 20,
    "skills": ["Speaking", "Storytelling", "Full Sentences"],
    "route": "games/arcade2d/clue-spinner.html",
    "url": "games/arcade2d/clue-spinner.html",
    "thumbnailIcon": "🔍",
    "thumbnail": "season2/art/s_four_suspects.webp",
    "thumbnailUrl": "season2/art/s_four_suspects.webp",
    "categoryLabel": "Season 2 2D Arcade",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "2D Arcade", "Mystery", "Storytelling", "Speaking", "Grade 3", "Grade 4"]
  },
  {
    "id": "season2-storybook-theater",
    "type": "lesson",
    "title": "📖 The Golden Time Capsule · Living Storybook Theater (Grade 3 Unit 5)",
    "subtitle": "Season 2 Pro Storybook Theater · Smooth Transitions, Hotspots, Neural Read-Along & 3D Cannon",
    "description": "Connected 35-minute PBS-KIDS & Genially-inspired Living Storybook Theater lesson for Grade 3 Unit 5 (Ancient Egypt & Time Capsules, Book pp. 72–75): 4 Golden Question-Word Locks, clickable hotspot illustrations with word-by-word read-along voice, 65% art cards & letter-tile spelling, 3D Monster Cannon, Scribe's Desk sentence chunks, 3-sentence Speaking Showdown, and calm Exit Sentence.",
    "grades": [3],
    "grade": "Grade 3",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 50,
    "skills": ["Vocabulary", "Reading", "Speaking", "Writing", "Question Words"],
    "route": "season2-storybook-theater/index.html",
    "url": "season2-storybook-theater/index.html",
    "worksheet": "season2-storybook-theater/worksheet.html",
    "worksheetUrl": "season2-storybook-theater/worksheet.html",
    "thumbnailIcon": "📖",
    "thumbnail": "season2-storybook-theater/art/scene_theater_stage.webp",
    "thumbnailUrl": "season2-storybook-theater/art/scene_theater_stage.webp",
    "categoryLabel": "Season 2 Pro Storybook",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Storybook Theater", "Unit 5", "Ancient Egypt", "Time Capsule", "Grade 3"]
  },
  {
    "id": "s2-g3-anime-mystery",
    "type": "lesson",
    "title": "🕵️ Pharaoh Tuti & the Runaway Scarab · Anime Mystery & Smartboard (3A / 3B)",
    "subtitle": "Folded A5 Anime Mystery Booklet + 35-Min Smartboard Role-Play, Suspect Board & 3D Cannon",
    "description": "4-Chapter Ancient Egypt Anime Mystery for Classes 3A (Sun Edition) & 3B (Moon Edition): broken wax seal, Detective Conan shadow silhouette, cross-class & cross-grade clues, 7 showcase speaking roles, letter-tile spelling duel, 3D Monster Cannon, live Suspect Eliminator Board, and 5-min Exit Sentence.",
    "grades": [3],
    "grade": "Grade 3",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 50,
    "skills": ["Reading", "Speaking", "Vocabulary", "Writing", "Question Words"],
    "route": "portfolio-pack/smartboard.html?class=3A",
    "url": "portfolio-pack/smartboard.html?class=3A",
    "worksheet": "portfolio-pack/index.html?book=g3&ed=3A",
    "worksheetUrl": "portfolio-pack/index.html?book=g3&ed=3A",
    "thumbnailIcon": "🪲",
    "thumbnail": "portfolio-pack/assets/g3-cover.jpg",
    "thumbnailUrl": "portfolio-pack/assets/g3-cover.jpg",
    "categoryLabel": "Season 2 Anime Mystery",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Anime Mystery", "Smartboard", "Booklet", "Ancient Egypt", "Grade 3", "3A", "3B"]
  },
  {
    "id": "s2-g4-anime-mystery",
    "type": "lesson",
    "title": "🪞 Alice in 2027: Mirror Portal Mystery · Anime Booklet & Smartboard (4A / 4B)",
    "subtitle": "Folded A5 Anime Mystery Booklet + 35-Min Smartboard Role-Play, Suspect Board & 3D Cannon",
    "description": "4-Chapter Wonderland × 2027 Anime Whodunit for Classes 4A (Sun Edition) & 4B (Moon Edition): hacked Golden Lotus Mirror, deleted security cameras, cross-class & cross-grade clues, 7 showcase speaking roles, letter-tile spelling duel, 3D Monster Cannon, live Suspect Eliminator Board, and 5-min Exit Sentence.",
    "grades": [4],
    "grade": "Grade 4",
    "unit": 5,
    "duration": 35,
    "durationText": "35 min",
    "estimatedMinutes": 35,
    "xp": 50,
    "skills": ["Reading", "Speaking", "Vocabulary", "Writing", "Question Words"],
    "route": "portfolio-pack/smartboard.html?class=4A",
    "url": "portfolio-pack/smartboard.html?class=4A",
    "worksheet": "portfolio-pack/index.html?book=g4&ed=4A",
    "worksheetUrl": "portfolio-pack/index.html?book=g4&ed=4A",
    "thumbnailIcon": "🪞",
    "thumbnail": "portfolio-pack/assets/g4-cover.jpg",
    "thumbnailUrl": "portfolio-pack/assets/g4-cover.jpg",
    "categoryLabel": "Season 2 Anime Mystery",
    "featured": true,
    "status": "active",
    "tags": ["Season 2", "Anime Mystery", "Smartboard", "Booklet", "Wonderland", "Grade 4", "4A", "4B"]
  },
  {
    "id": "voice-actor-showdown",
    "type": "game",
    "gameKind": "speaking",
    "title": "🎙️ Voice Actor Showdown · Viral Video Dubbing Arena (G3 & G4)",
    "subtitle": "Smartboard Speaking & Dubbing Competition · Solo & Duet Modes, Live Mic, Playback & Podium",
    "description": "Hilarious viral-video dubbing and speaking showdown for Grade 3 & Grade 4 A1/A1+ learners: 6 preloaded rounds (Can I Pet That Dog?, Oh No Our Table!, Kazoo Kid, It's Corn!, Apparently Kid, and 4-scene Big Sister & Little Brother Duet), Slow 0.8x toggle, optional TR Hint, local MP4 fallback, live Mic Test meter, MediaRecorder playback + Muted Video Dubbing, Teacher Bonus buttons, and 1st/2nd/3rd Character Podium.",
    "grades": [3, 4],
    "grade": "Grade 3 & 4",
    "unit": 5,
    "duration": 20,
    "durationText": "20 min",
    "estimatedMinutes": 20,
    "xp": 40,
    "skills": ["Speaking", "Listening", "Pronunciation", "Reading"],
    "route": "voice-actor-showdown/index.html",
    "url": "voice-actor-showdown/index.html",
    "thumbnailIcon": "🎙️",
    "thumbnail": "assets/monsters/art/emberwing_growing_cheer.webp",
    "thumbnailUrl": "assets/monsters/art/emberwing_growing_cheer.webp",
    "categoryLabel": "Season 2 Speaking Arena",
    "featured": true,
    "status": "active",
    "tags": ["Speaking", "Dubbing", "Smartboard", "Voice Actor", "YouTube", "Duet", "Grade 3", "Grade 4"]
  }
];

if (typeof window !== 'undefined') {
  window.GAMES_DATA = GAMES_REGISTRY;
}
