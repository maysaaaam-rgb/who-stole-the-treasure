/* Weekly timetable: the teacher sets it once (per class, Monday to Friday) and the dashboard and the Class Board
   show TODAY's lessons automatically, each with a launch button. Saved with the Classroom Store settings (synced to the cloud). */
(function (root) {
  'use strict';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* Ordered by Unit (Unit 4 -> Unit 3 -> Unit 2 -> Unit 1 -> Classroom/Extras -> Games),
     and within each unit & grade in strict teaching sequence (Lesson 1 -> Lesson 2 -> ... -> Review -> Quiz/Printable/Homework). */
  var CATALOG = [
    // =========================================================================
    // FLAGSHIP 3D SMARTBOARD GAMES & SMART BOARD (Upgraded Dec 2026)
    // =========================================================================
    { id: 'wed30-3b-cinema', icon: '🎬', title: 'Wed 30 Dec · Class 3B Mars Harvest Cinema & Living Motion Show (PPP Double Block)', route: 'wednesday-30dec-lessons/index.html?class=3b', g: 3, unit: 2, kind: 'lesson', order: 0, added: '2026-12-30' },
    { id: 'wed30-4b-cinema', icon: '☕', title: 'Wed 30 Dec · Class 4B Pop-Up Market Cinema & Living Café Show (Outdoor Speaking #3)', route: 'wednesday-30dec-lessons/index.html?class=4b', g: 4, unit: 4, kind: 'lesson', order: 0, added: '2026-12-30' },
    { id: 'wed30-4a-cinema', icon: '🎭', title: 'Wed 30 Dec · Class 4A Backstage Show & Pop-Up Market Cinema (PPP Double Block)', route: 'wednesday-30dec-lessons/index.html?class=4a', g: 4, unit: 4, kind: 'lesson', order: 0, added: '2026-12-30' },
    { id: 'wed30-print-pack', icon: '🖨️', title: 'Wed 30 Dec · Printable A4 Run Sheet & 4-Up Pop-Up Market Menu / Exit Slips', route: 'lesson-plans/Wednesday-30-Dec-2026-Lesson-Plan.html', g: 0, unit: 0, kind: 'printable', order: 0, added: '2026-12-30' },
    { id: 'darts3d', icon: '🎯', title: 'Monster Darts Club 3D · 3D Wooden Cabinet, Swipe & 1-Tap Aim, Hit-the-Word & Pro 3-Dart Arena (Clubhouse · Mars · Theatre)', route: 'games/darts3d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-29' },
    { id: 'tue29-g3-darts', icon: '🚀', title: 'Tue 29 Dec · Grade 3A Mars Harvest & Monster Darts Club 3D (Unit 2 Double Lesson Show)', route: 'tuesday-29dec-lessons/index.html?grade=g3', g: 3, unit: 2, kind: 'lesson', order: 0, added: '2026-12-29' },
    { id: 'tue29-g4-darts', icon: '🎭', title: 'Tue 29 Dec · Grade 4B & 4A Grand Theatre & Monster Darts Club 3D (Unit 4 Show)', route: 'tuesday-29dec-lessons/index.html?grade=g4', g: 4, unit: 4, kind: 'lesson', order: 0, added: '2026-12-29' },
    { id: 'tue29-print-pack', icon: '🖨️', title: 'Tue 29 Dec · Printable Teacher Run Sheet & 4-Up Calm Exit Sentence Slips (A4)', route: 'lesson-plans/Tuesday-29-Dec-2026-Lesson-Plan.html', g: 0, unit: 0, kind: 'printable', order: 0, added: '2026-12-29' },
    { id: 'calm-g3-change', icon: '🐻‍❄️', title: 'It Keeps Changing · The Bear and I + Clean Cars (Grade 3 Unit 3 · 2 calm lessons)', route: 'calm-lessons/index.html?l=g3-change', g: 3, unit: 3, kind: 'lesson', order: 0, added: '2026-12-31' },
    { id: 'calm-g3-change-paper', icon: '🖨️', title: 'It Keeps Changing · Papers A and B + teacher page (Grade 3 Unit 3)', route: 'calm-lessons/g3-change/It-Keeps-Changing-Papers.pdf', g: 3, unit: 3, kind: 'printable', order: 0, added: '2026-12-31' },
    { id: 'calm-g4-noise', icon: '🎧', title: 'Make Some Noise · The Sound Makers + Beethoven\'s Big Night (Grade 4 Unit 5 · 2 calm lessons)', route: 'calm-lessons/index.html?l=g4-noise', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-31' },
    { id: 'calm-g4-noise-paper', icon: '🖨️', title: 'Make Some Noise · Papers A and B + teacher page (Grade 4 Unit 5)', route: 'calm-lessons/g4-noise/Make-Some-Noise-Papers.pdf', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-31' },
    { id: 'calm-g3-mars', icon: '🚀', title: 'First Harvest on Mars · Pro Calm Lesson (Grade 3 Unit 2 · 6 Story Videos, Partner A/B Mission, 3D Board & Writing)', route: 'calm-lessons/index.html?l=g3-mars', g: 3, unit: 2, kind: 'lesson', order: 0, added: '2026-12-28' },
    { id: 'calm-g3-mars-paper', icon: '🖨️', title: 'First Harvest on Mars · Printable Partner Papers A & B + Teacher Page (Grade 3 Unit 2)', route: 'calm-lessons/g3-mars/First-Harvest-on-Mars-Papers.pdf', g: 3, unit: 2, kind: 'printable', order: 0, added: '2026-12-28' },
    { id: 'calm-g4-show', icon: '🎭', title: 'Late for the Show! · Pro Calm Lesson (Grade 4 Unit 4 · 6 Story Videos, Partner A/B Mission, 3D Board & Writing)', route: 'calm-lessons/index.html?l=g4-show', g: 4, unit: 4, kind: 'lesson', order: 0, added: '2026-12-28' },
    { id: 'calm-g4-show-paper', icon: '🖨️', title: 'Late for the Show! · Printable Partner Papers A & B + Teacher Page (Grade 4 Unit 4)', route: 'calm-lessons/g4-show/Late-for-the-Show-Papers.pdf', g: 4, unit: 4, kind: 'printable', order: 0, added: '2026-12-28' },
    { id: 'weekly-report-dec21-26', icon: '📊', title: 'Weekly Teaching & Platform Report · 21–26 Dec 2026 (Print / Coordinator View)', route: 'lesson-plans/Weekly-Report-21-26-Dec-2026.html', g: 0, unit: 0, kind: 'printable', order: 0, added: '2026-12-27' },
    { id: 'u2-g3-studio-dec28', icon: '🌕', title: 'Unit 2 Pro Show · Thank You (Grade 3 · Chuseok & First Harvest on Mars, -st Phonics & Harvest Lab)', route: 'studio/index.html?unit=g3-u2', g: 3, unit: 2, kind: 'lesson', order: 0, added: '2026-12-27' },
    { id: 'u2-g3-newspaper', icon: '📰', title: 'The Harvest Gazette · Unit 2 Kids Newspaper Homework (Grade 3 · A4 Double-Sided)', route: 'lesson-plans/Unit2-Grade3-Kids-Newspaper.html', g: 3, unit: 2, kind: 'printable', order: 0, added: '2026-12-27' },
    { id: 'u3-g4-studio-dec28', icon: '🪙', title: 'Unit 3 Pro Show · How Much Is It? (Grade 4 · History of Money, $100 Bill, ar Phonics & Money Lab)', route: 'studio/index.html?unit=g4-u3', g: 4, unit: 3, kind: 'lesson', order: 0, added: '2026-12-27' },
    { id: 'u3-g4-newspaper', icon: '📰', title: 'The Market Times · Unit 3 Kids Newspaper Homework (Grade 4 · A4 Double-Sided)', route: 'lesson-plans/Unit3-Grade4-Kids-Newspaper.html', g: 4, unit: 3, kind: 'printable', order: 0, added: '2026-12-27' },
    { id: 'wed23-3b-cafe', icon: '☕', title: 'Wed 23 Dec L1 · Pop-Up Winter Street Café (3B · Real-Context Speaking, 3 Choices & Exit Studio)', route: 'wednesday-live-missions/index.html?class=3b', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-23' },
    { id: 'wed23-4b-market', icon: '🪙', title: 'Wed 23 Dec L1 · Barter-to-Money Market & Detective (4B · Real-Context Mission, 3 Choices & Exit Studio)', route: 'wednesday-live-missions/index.html?class=4b', g: 4, unit: 3, kind: 'lesson', order: 0, added: '2026-12-23' },
    { id: 'wed23-4a-vet', icon: '🏥', title: "Wed 23 Dec L1 · Animal Rescue Vet Clinic & Channel 4 News (4A · Unit 2 L2 Swallow's Gift & 'ai' Phonics)", route: 'wednesday-live-missions/index.html?class=4a', g: 4, unit: 2, kind: 'lesson', order: 0, added: '2026-12-23' },
    { id: 'wed23-print-kits', icon: '🖨️', title: 'Wed 23 Dec · Printable Zero-Cut Role-Play Kits & Exit Slips (3B Café · 4B Market · 4A Vet/News)', route: 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html', g: 0, unit: 5, kind: 'printable', order: 0, added: '2026-12-23' },
    { id: 'u2-g4-tomorrow-l1', icon: '🌲', title: 'Unit 2 Lesson 1 · Forests (Grade 4 · 40-Min Pro Smartboard: Magic Spotlight, 3-Tier Build, 3D Game & Camera)', route: 'unit2-g4-tomorrow/index.html?lesson=1', g: 4, unit: 2, kind: 'lesson', order: 0, added: '2026-12-22' },
    { id: 'u2-g4-tomorrow-l2', icon: '🕊️', title: "Unit 2 Lesson 2 · The Swallow's Gift (Grade 4 · 40-Min Pro Smartboard: Freeze-Frame Trailer, 'ai' Build, 3D Game & Dubbing)", route: 'unit2-g4-tomorrow/index.html?lesson=2', g: 4, unit: 2, kind: 'lesson', order: 0, added: '2026-12-22' },
    { id: 'u2-g4-desk-cards', icon: '🖨️', title: "Unit 2 Tomorrow · Printable A4 Desk Cards, Slips & Teacher Run Sheet (Grade 4)", route: 'lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html', g: 4, unit: 2, kind: 'printable', order: 0, added: '2026-12-22' },
    { id: 'slingshot2d', icon: '🏹', title: 'Monster Slingshot 2D · Lantern Towers (Flagship 2D Physics, 4 Monster Powers, 5 Fortresses & 99 Sets)', route: 'games/slingshot2d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-18' },
    { id: 's2-g3-winter-speaking', icon: '☕', title: 'Winter Market & Café Adventure (Grade 3 · 60-Min Speaking Show: Pair Spinner, Charades, 3D Cannon & Spot 5)', route: 'season2-winter-speaking/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-18' },
    { id: 's2-g4-winter-speaking', icon: '❄️', title: 'My Dream Winter Weekend & Snow Mystery (Grade 4 · 60-Min Speaking Show: Mingle Interview, Mystery, 3D Bowling & Scenes)', route: 'season2-winter-speaking/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-18' },
    { id: 'motion-arena', icon: '🖐️', title: 'Lantern Motion Arena 2 · Lantern Keepers (5 Worlds) & Camera Arcade (Units 1–6)', route: 'games/motion-arena/index.html', g: 0, unit: 6, kind: 'game', order: 0, added: '2026-12-25' },
    { id: 'smart-board', icon: '🧭', title: 'Smart Board · Live Whiteboard, Timer, Question Words & Speaking Tools', route: 'smart-board/index.html', g: 0, unit: 0, kind: 'lesson', order: 0, added: '2026-12-15' },
    { id: 'bomb3d', icon: '💥', title: 'Bomb or Bonus 3D · Pirate Island Risk-Reward Team Showdown', route: 'games/bomb3d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-15' },
    { id: 'bowling3d', icon: '🎳', title: 'Strike Club Bowling 3D · 4-Team Alley Physics & Speaking Showdown', route: 'games/bowling3d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-15' },
    { id: 'cannon3d', icon: '🏴‍☠️', title: 'Cannon Island 3D · Pirate Ship Target Blast & Speaking Arena', route: 'games/cannon3d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-15' },
    { id: 'board3d', icon: '🎲', title: 'Treasure Island Board 3D · 3D Dice Adventure & Team Challenge', route: 'games/board3d/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-15' },

    // =========================================================================
    // SEASON 2 — PORTFOLIO ANIME MYSTERY (Parked for Sem 2), VOICE SHOWDOWN & LANTERN FLOOR (Dec 2026)
    // =========================================================================
    { id: 's2-g3a-anime-mystery', icon: '📺', title: 'Anime Mystery Smartboard (3A Sun) · Pharaoh Tuti & the Runaway Scarab (Ch. 1–4, 3D Cannon, Suspects & Exit Sentence)', route: 'portfolio-pack/smartboard.html?class=3A', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-14' },
    { id: 's2-g3b-anime-mystery', icon: '📺', title: 'Anime Mystery Smartboard (3B Moon) · Pharaoh Tuti & the Runaway Scarab (Ch. 1–4, 3D Cannon, Suspects & Exit Sentence)', route: 'portfolio-pack/smartboard.html?class=3B', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-14' },
    { id: 's2-g4a-anime-mystery', icon: '📺', title: 'Anime Mystery Smartboard (4A Sun) · Alice in 2027: Mirror Portal Mystery (Ch. 1–4, 3D Bowling, Suspects & Exit Sentence)', route: 'portfolio-pack/smartboard.html?class=4A', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-14' },
    { id: 's2-g4b-anime-mystery', icon: '📺', title: 'Anime Mystery Smartboard (4B Moon) · Alice in 2027: Mirror Portal Mystery (Ch. 1–4, 3D Bowling, Suspects & Exit Sentence)', route: 'portfolio-pack/smartboard.html?class=4B', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-14' },
    { id: 's2-g3-booklet', icon: '📖', title: 'Folded A5 Anime Mystery Booklet · Grade 3 (3A Sun & 3B Moon · Print Saddle-Stitch)', route: 'portfolio-pack/index.html?book=g3&ed=3A', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-14' },
    { id: 's2-g4-booklet', icon: '📖', title: 'Folded A5 Anime Mystery Booklet · Grade 4 (4A Sun & 4B Moon · Print Saddle-Stitch)', route: 'portfolio-pack/index.html?book=g4&ed=4A', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-14' },
    { id: 'voice-actor-showdown', icon: '🎬', title: 'Voice Actor Showdown · Smartboard Viral-Video Dubbing & Speaking Game (6 Rounds + Duet)', route: 'voice-actor-showdown/index.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-14' },
    { id: 's2-launch', icon: '🏮', title: 'Season 2 Launch Show · The Lantern Festival: Voyage, Star Walkouts, Great Lantern & Score Switch', route: 'season2/launch.html', g: 0, unit: 0, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-g3-storybook-theater', icon: '📖', title: 'The Golden Time Capsule · Living Storybook Theater (G3 Unit 5, pp. 72–75): 4 Golden Locks, Clickable Hotspots, Read-Along Voice, 3D Cannon & Exit Sentence', route: 'season2-storybook-theater/index.html', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-12' },
    { id: 's2-g3-m1', icon: '🔦', title: 'Lantern Treasure Vault (G3 Ancient Egypt · Make-Up 1) · Mystery Spotlight, 2D Lantern Word Catcher, 1v1 Word Duel & 3D Cannon/Bowling', route: 'season2-makeup1-words/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m1', icon: '🔦', title: 'Lantern Treasure Vault (G4 Wonderland · Make-Up 1) · Mystery Spotlight, 2D Lantern Word Catcher, 1v1 Word Duel & 3D Cannon/Bowling', route: 'season2-makeup1-words/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g3-m1-ws', icon: '🖨️', title: 'Lantern Treasure Vault Printable Worksheet & 4-Up Exit Slip (Grade 3 Ancient Egypt)', route: 'season2-makeup1-words/worksheet.html?grade=g3', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m1-ws', icon: '🖨️', title: 'Lantern Treasure Vault Printable Worksheet & 4-Up Exit Slip (Grade 4 Wonderland)', route: 'season2-makeup1-words/worksheet.html?grade=g4', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g3-m2', icon: '🚂', title: 'Express Sentence Train & Sky Bridge (G3 Ancient Egypt · Make-Up 2) · Train-Car Coupler, 2D Bridge Builder, 1v1 Sentence Clash & 3D Tug/Penalty', route: 'season2-makeup2-sentences/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m2', icon: '🚂', title: 'Express Sentence Train & Sky Bridge (G4 Wonderland · Make-Up 2) · Train-Car Coupler, 2D Bridge Builder, 1v1 Sentence Clash & 3D Tug/Penalty', route: 'season2-makeup2-sentences/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g3-m2-ws', icon: '🖨️', title: 'Express Sentence Train & Sky Bridge Printable Worksheet & 4-Up Exit Slip (Grade 3 Ancient Egypt)', route: 'season2-makeup2-sentences/worksheet.html?grade=g3', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m2-ws', icon: '🖨️', title: 'Express Sentence Train & Sky Bridge Printable Worksheet & 4-Up Exit Slip (Grade 4 Wonderland)', route: 'season2-makeup2-sentences/worksheet.html?grade=g4', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g3-m3', icon: '🎭', title: 'Lantern Mystery Theatre & Detective Board (G3 Ancient Egypt · Make-Up 3) · 3-Finger Story Wheel, 2D Clue Spinner, Star Chair & 3D Sprint Race', route: 'season2-makeup3-stories/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m3', icon: '🎭', title: 'Lantern Mystery Theatre & Detective Board (G4 Wonderland · Make-Up 3) · 3-Finger Story Wheel, 2D Clue Spinner, Star Chair & 3D Sprint Race', route: 'season2-makeup3-stories/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-08' },
    { id: 's2-g3-m3-ws', icon: '🖨️', title: 'Lantern Mystery Theatre Printable Worksheet & 3-Finger Story Strip (Grade 3 Ancient Egypt)', route: 'season2-makeup3-stories/worksheet.html?grade=g3', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g4-m3-ws', icon: '🖨️', title: 'Lantern Mystery Theatre Printable Worksheet & 3-Finger Story Strip (Grade 4 Wonderland)', route: 'season2-makeup3-stories/worksheet.html?grade=g4', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g3-mystery-ch1', icon: '🕵️', title: 'Mystery of the Missing Light — Chapter 1 Story Booklet PDF (Grade 3 Ancient Egypt)', route: 'lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g4-mystery-ch1', icon: '🕵️', title: 'Mystery of the Missing Light — Chapter 1 Story Booklet PDF (Grade 4 Wonderland)', route: 'lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g3-mystery-ch1-html', icon: '📖', title: 'Mystery of the Missing Light — Chapter 1 Story Booklet HTML View (Grade 3)', route: 'lesson-plans/Mystery-Missing-Light-Ch1-Grade3.html', g: 3, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 's2-g4-mystery-ch1-html', icon: '📖', title: 'Mystery of the Missing Light — Chapter 1 Story Booklet HTML View (Grade 4)', route: 'lesson-plans/Mystery-Missing-Light-Ch1-Grade4.html', g: 4, unit: 5, kind: 'printable', order: 0, added: '2026-12-08' },
    { id: 'arcade2d-lantern-catch', icon: '🏮', title: '2D Arcade · Lantern Word Catcher (Catch Glowing Lanterns & Build Words)', route: 'games/arcade2d/lantern-catch.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-08' },
    { id: 'arcade2d-bridge-builder', icon: '🌉', title: '2D Arcade · Sky Bridge Builder (Snap 4-Chunk & Past-Tense Planks)', route: 'games/arcade2d/bridge-builder.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-08' },
    { id: 'arcade2d-clue-spinner', icon: '🔍', title: '2D Arcade · Detective Clue Spinner (Spin WHO / WHERE / WHAT HAPPENED)', route: 'games/arcade2d/clue-spinner.html', g: 0, unit: 5, kind: 'game', order: 0, added: '2026-12-08' },
    { id: 's2-g3-l1', icon: '🏺', title: 'Season 2 Lesson 1 (G3 Ancient Egypt) · Exam Recovery: Bowling 3D, Cannon 3D, Tug-of-War 3D & Exit Sentence', route: 'season2-lesson1-rescue/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-g3-l2', icon: '📖', title: 'Season 2 Lesson 2 (G3 Ancient Egypt) · The Time Book Adventure: Penalty 3D, Race 3D, Board 3D & Exit Sentence', route: 'season2-lesson2-adventure/index.html?grade=g3', g: 3, unit: 5, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-g4-l1', icon: '🌲', title: 'Season 2 Lesson 1 (G4 Wonderland) · Exam Recovery: Bowling 3D, Cannon 3D, Tug-of-War 3D & Exit Sentence', route: 'season2-lesson1-rescue/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-g4-l2', icon: '🎬', title: 'Season 2 Lesson 2 (G4 Wonderland) · Make Some Noise Studio: Penalty 3D, Race 3D, Board 3D & Exit Sentence', route: 'season2-lesson2-adventure/index.html?grade=g4', g: 4, unit: 5, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-certs', icon: '🏅', title: 'Season 1 Certificates · Champions & Crew Printable A4 Awards', route: 'season2/certificates.html', g: 0, unit: 0, kind: 'printable', order: 0, added: '2026-12-06' },
    { id: 's2-floor', icon: '🏆', title: 'The Lantern Floor · Picture-Word Timed Duels & Class Champion Arena', route: 'season2/floor.html', g: 0, unit: 0, kind: 'game', order: 0, added: '2026-12-06' },
    { id: 's2-floor-hw', icon: '💌', title: 'Lantern Floor Tournament Prep · All-Units Warm-Up & Pick Your Top 3 Categories (Google Sheet Sync)', route: 'season2/floor-homework.html', g: 0, unit: 0, kind: 'game', order: 0, added: '2026-12-11' },
    { id: 's2-floor-sheet', icon: '🖨️', title: 'Lantern Floor Printable Study Sheet · 13 Categories Picture & Word Guide (Grade 3 & 4)', route: 'season2/floor-study-sheet.html', g: 0, unit: 0, kind: 'printable', order: 0, added: '2026-12-11' },
    { id: 's2-mystery', icon: '🔦', title: 'The Missing Light · 4-Class Weekly Mystery, Question Words & 5m Exit Sentence', route: 'season2/mystery.html', g: 0, unit: 0, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 's2-show', icon: '🎤', title: 'The Lantern Show · Weekly Live TV Studio: Weather, Jokes, Market & Star Chair', route: 'season2/show.html', g: 0, unit: 0, kind: 'lesson', order: 0, added: '2026-12-06' },
    { id: 'g3-subjects-challenge', icon: '🔬', title: 'Mystery Subject Lab: Group Challenge (Maths · Art · Science · Music)', route: 'school-subjects-challenge/index.html', g: 3, added: '2026-11-06' },
    { id: 'g3-instructions-challenge', icon: '📢', title: 'Classroom Instructions Challenge (Normal ➔ Turbo ➔ Combos ➔ Leader)', route: 'classroom-instructions-challenge/index.html', g: 3, added: '2026-11-06' },
    { id: 'g4-subjects-challenge', icon: '🔬', title: 'Mystery Subject Lab: Group Challenge (Maths · Art · Science · Music)', route: 'school-subjects-challenge/index.html', g: 4, added: '2026-11-06' },
    { id: 'g4-instructions-challenge', icon: '📢', title: 'Classroom Instructions Challenge (Normal ➔ Turbo ➔ Combos ➔ Leader)', route: 'classroom-instructions-challenge/index.html', g: 4, added: '2026-11-06' },
    // =========================================================================
    // UNIT 5 — GRADE 3 (Let's Go Back: The Time Book & Time Capsules, pp. 72–87)
    // =========================================================================
    { id: 'magic-book-g3', icon: '📖', title: "Unit 5 Magic Book · Let's Go Back (pp. 72–87): 3D Pop-Out Scenes, Words, Read-Aloud, Exercises & Answers", route: 'magic-book/index.html?grade=3', g: 3, unit: 5, kind: 'lesson', order: 1, added: '2026-11-08' },
    { id: 'talk-show-g3', icon: '🎤', title: 'Talk Show Studio · Speaking Battles (Episode 1: The Time Show · Episode 2: Time Capsule TV)', route: 'talk-show/index.html?grade=3&ep=1', g: 3, unit: 5, kind: 'lesson', order: 2, added: '2026-11-09' },
    { id: 'rev-g3-time-book', icon: '🏺', title: 'Unit 5 Lesson 1 · The Time Book – Help Jannah! (pp. 72–81): Escape Maze, Unscramble, Story Order, Main Idea & Riddles + Worksheet', route: 'review-g3-time-book/index.html', g: 3, unit: 5, kind: 'review', order: 3, added: '2026-11-11' },
    { id: 'rev-g3-time-capsule', icon: '🚀', title: 'Unit 5 Lesson 2 · Time Capsule Mission (pp. 81–87): Capsule Message, 10×10 Word Search, Sentence Scramble, 3 Baskets & Opposites + Worksheet', route: 'review-g3-time-capsule/index.html', g: 3, unit: 5, kind: 'review', order: 4, added: '2026-11-11' },
    { id: 'gm-u5-g3', icon: '🎮', title: "Unit 5 Game Maker · Let's Go Back (40 Questions: Words, Time Book, Time Capsules & Mega Mix)", route: 'game-maker/index.html?set=g3-u5-mega&game=cannon', g: 3, unit: 5, kind: 'game', order: 5, added: '2026-11-08' },
    { id: 'talk-review-g3-l1', icon: '🗣️', title: 'Talk Time Review · Lesson 1 (Units 1–3): Describe & Guess + Spot the Difference', route: 'speak-review/index.html?grade=3&lesson=1', g: 3, unit: 5, kind: 'review', order: 6, added: '2026-11-25' },
    { id: 'talk-review-g3-l2', icon: '🔍', title: 'Talk Time Review · Lesson 2 (Units 4–5 + mix): Describe & Guess + Spot the Difference', route: 'speak-review/index.html?grade=3&lesson=2', g: 3, unit: 5, kind: 'review', order: 7, added: '2026-11-25' },
    { id: 'build-bridge-g3', icon: '🌉', title: 'Build the Bridge! · Full-Sentence Speaking Game (Grade 3 · Units 1–5 · 30 Picture Cards + Sheet)', route: 'build-the-bridge/index.html?grade=3', g: 3, unit: 5, kind: 'review', order: 8, added: '2026-11-26' },

    // =========================================================================
    // UNIT 5 — GRADE 4 (Make Some Noise: Foley Sound Studio & Beethoven, pp. 72–87)
    // =========================================================================
    { id: 'magic-book-g4', icon: '📖', title: 'Unit 5 Magic Book · Make Some Noise (pp. 72–87): 3D Pop-Out Scenes, Words, Read-Aloud, Exercises & Answers', route: 'magic-book/index.html?grade=4', g: 4, unit: 5, kind: 'lesson', order: 1, added: '2026-11-08' },
    { id: 'talk-show-g4', icon: '🎤', title: 'Talk Show Studio · Speaking Battles (Episode 1: Make Some Noise · Episode 2: Concert Night)', route: 'talk-show/index.html?grade=4&ep=1', g: 4, unit: 5, kind: 'lesson', order: 2, added: '2026-11-09' },
    { id: 'rev-g4-sound-detectives', icon: '🦊', title: 'Unit 5 Revision · Sound Detectives (7 Missions: Foley Clues, Studio SFX, Loud/Quiet, Concert Hall, Two Doors, Beethoven Order & Feelings)', route: 'review-g4-sound-detectives/index.html', g: 4, unit: 5, kind: 'review', order: 3, added: '2026-11-11' },
    { id: 'gm-u5-g4', icon: '🎮', title: 'Unit 5 Game Maker · Make Some Noise (40 Questions: Words, Foley Studio, Beethoven & Mega Mix)', route: 'game-maker/index.html?set=g4-u5-mega&game=cannon', g: 4, unit: 5, kind: 'game', order: 4, added: '2026-11-08' },
    { id: 'talk-review-g4-l1', icon: '🗣️', title: 'Talk Time Review · Lesson 1 (Units 1–3): Describe & Guess + Spot the Difference', route: 'speak-review/index.html?grade=4&lesson=1', g: 4, unit: 5, kind: 'review', order: 5, added: '2026-11-25' },
    { id: 'talk-review-g4-l2', icon: '🔍', title: 'Talk Time Review · Lesson 2 (Units 4–5 + mix): Describe & Guess + Spot the Difference', route: 'speak-review/index.html?grade=4&lesson=2', g: 4, unit: 5, kind: 'review', order: 6, added: '2026-11-25' },
    { id: 'build-bridge-g4', icon: '🌉', title: 'Build the Bridge! · Full-Sentence Speaking Game (Grade 4 · Units 1–5 · 30 Picture Cards + Sheet)', route: 'build-the-bridge/index.html?grade=4', g: 4, unit: 5, kind: 'review', order: 7, added: '2026-11-26' },

    // =========================================================================
    // UNIT 4 — GRADE 3 (What Happened? / The Mona Lisa & The Angry Mountain)
    // =========================================================================
    { id: 'u4-g3-l1', icon: '🕵️', title: 'Unit 4 Lesson 1 · Case File 1: A Picture on the Wall (What Happened?)', route: 'unit4-g3-lessons/index.html?lesson=1', g: 3, unit: 4, kind: 'lesson', order: 1, added: '2026-10-19' },
    { id: 'u4-g3-l2', icon: '🖼️', title: 'Unit 4 Lesson 2 · Case File 2: Where Is She? (The Real Art Thief)', route: 'unit4-g3-lessons/index.html?lesson=2', g: 3, unit: 4, kind: 'lesson', order: 2, added: '2026-10-19' },
    { id: 'rev-g3-museum', icon: '🔍', title: 'Unit 4 Review 1 · The Mona Lisa Mystery (pp. 56–59): Look Say Act, Sneak & Painting Jigsaw', route: 'review-g3-museum/index.html', g: 3, unit: 4, kind: 'review', order: 3, added: '2026-10-19' },
    { id: 'u4-g3-l3-mountain', icon: '🌋', title: 'Unit 4 Lesson 3 · The Angry Mountain (pp. 65–69): Volcano Words, Cause & Effect, Story Theater', route: 'unit4-g3-angry-mountain/index.html', g: 3, unit: 4, kind: 'lesson', order: 4, added: '2026-10-21' },
    { id: 'u4-g3-l4-phonics', icon: '🔤', title: 'Unit 4 Lesson 4 · Phonics -nd & Think Together (pp. 70–71): 4 Feeling Corners, Letter Factory & Story Train', route: 'unit4-g3-phonics-think/index.html', g: 3, unit: 4, kind: 'lesson', order: 5, added: '2026-10-21' },
    { id: 'rev-g3-mountain', icon: '🌋', title: 'Unit 4 Review 2 · Reading 2: The Angry Mountain (pp. 64–71): Volcano Words, Sail to Safety & -nd Blends', route: 'review-g3-mountain/index.html', g: 3, unit: 4, kind: 'review', order: 6, added: '2026-10-21' },
    { id: 'rev-u4-g3', icon: '🏆', title: 'Unit 4 Full Review (Grade 3): Words, Story Order, Cause & Effect, Quiz & Speaking Check', route: 'review-unit4/index.html?grade=3', g: 3, unit: 4, kind: 'review', order: 7, added: '2026-10-22' },
    { id: 'gm-speak-g3', icon: '🎤', title: 'Units 1–4 Speaking & Acting Tournament (Grade 3): Penalty, Baseball, Tower & Arcade Show', route: 'game-maker/index.html?set=speak-g3&game=penalty', g: 3, unit: 4, kind: 'review', order: 8, added: '2026-11-01' },
    { id: 'quiz-g3-u14', icon: '📝', title: 'Units 1–4 Quiz (Grade 3, Forms A/B): Listening, Words, Reading, Writing, Key & Class Record', route: 'quiz-g3-units1-4/index.html', g: 3, unit: 4, kind: 'quiz', order: 10, added: '2026-10-25' },
    { id: 'rev-g3-1', icon: '✍️', title: 'Unit 4 Printable Revision 1 (Grade 3): Words, Star-Level Writing Sheet, Exit Tickets & Key', route: 'revision-pack/g3-revision-1.html', g: 3, unit: 4, kind: 'printable', order: 11, added: '2026-10-25' },
    { id: 'rev-g3-2', icon: '📖', title: 'Unit 4 Printable Revision 2 (Grade 3): Story, Fact Cards, Writing Page, Exit Tickets & Key', route: 'revision-pack/g3-revision-2.html', g: 3, unit: 4, kind: 'printable', order: 12, added: '2026-10-25' },

    // =========================================================================
    // UNIT 4 — GRADE 4 (Team Players & Late for the Show)
    // =========================================================================
    { id: 'u4-g4-l1', icon: '🏀', title: 'Unit 4 Lesson 1 · Team Players (We Can Do It, Match Day 1)', route: 'unit4-g4-lessons/index.html', g: 4, unit: 4, kind: 'lesson', order: 1, added: '2026-10-19' },
    { id: 'rev-g4-teamwork', icon: '🏀', title: 'Unit 4 Review 1 · Teamwork (pp. 56–61): Quiz, Word Shoot & Story Order', route: 'review-g4-teamwork/index.html', g: 4, unit: 4, kind: 'review', order: 2, added: '2026-10-19' },
    { id: 'rev-g4-show', icon: '🎭', title: 'Unit 4 Review 2 · Late for the Show (pp. 62–70): Curtain Up, Stage Run, Spotlight & Excuse Round', route: 'review-g4-show/index.html', g: 4, unit: 4, kind: 'review', order: 3, added: '2026-10-20' },
    { id: 'rev-u4-g4', icon: '🏆', title: 'Unit 4 Full Review (Grade 4): Words, Story Order, Cause & Effect, Quiz & Speaking Check', route: 'review-unit4/index.html?grade=4', g: 4, unit: 4, kind: 'review', order: 4, added: '2026-10-22' },
    { id: 'courtside-curtain-g4', icon: '🎭', title: 'Courtside to Curtain Call 3D · Full 3-Zone Adventure (Court → Train Park → Grand Theatre + Sheet)', route: 'courtside-to-curtain/index.html', g: 4, unit: 4, kind: 'review', order: 5, added: '2026-11-26' },
    { id: 'gm-speak-g4', icon: '🎤', title: 'Units 1–4 Speaking & Acting Tournament (Grade 4): Penalty, Baseball, Tower & Arcade Show', route: 'game-maker/index.html?set=speak-g4&game=baseball', g: 4, unit: 4, kind: 'review', order: 5, added: '2026-11-01' },
    { id: 'speak-g4-u4', icon: '🎤', title: 'Unit 4 Speaking Check (Units 1–4): One Pupil at a Time', route: 'speaking-g4/index.html', g: 4, unit: 4, kind: 'quiz', order: 10, added: '2026-10-23' },
    { id: 'quiz-g4-u14', icon: '📝', title: 'Units 1–4 Quiz (Forms A/B): Listening, Words, Reading & Writing', route: 'quiz-g4-units1-4/index.html', g: 4, unit: 4, kind: 'quiz', order: 11, added: '2026-10-23' },
    { id: 'rev-g4-1', icon: '✍️', title: 'Unit 4 Printable Revision 1: Words, Writing Sheet, Answer Cards & Exit Tickets', route: 'revision-pack/g4-revision-1.html', g: 4, unit: 4, kind: 'printable', order: 12, added: '2026-10-24' },
    { id: 'rev-g4a-1', icon: '📖', title: 'Unit 4 Printable Revision 1 (Grade 4A): Two Reading Texts, Writing Page, Exit Tickets & Key', route: 'revision-pack/g4a-revision-1.html', g: 4, unit: 4, kind: 'printable', order: 13, added: '2026-10-25' },

    // =========================================================================
    // UNIT 3 — GRADE 3 (It Keeps Changing & The Bear and I)
    // =========================================================================
    { id: 'g4-change1', icon: '🧊', title: 'Unit 3 Lesson 1 · It Keeps Changing', route: 'unit3-g4-lessons/index.html?lesson=1', g: 3, unit: 3, kind: 'lesson', order: 1, added: '2026-10-08' },
    { id: 'g4-bear2', icon: '🐻‍❄️', title: 'Unit 3 Lesson 2 · The Bear and I (Part 1)', route: 'unit3-g4-lessons/index.html?lesson=2', g: 3, unit: 3, kind: 'lesson', order: 2, added: '2026-10-08' },
    { id: 'g4-ice3', icon: '💥', title: 'Unit 3 Lesson 3 · The Ice Cracks', route: 'unit3-g4-lessons/index.html?lesson=3', g: 3, unit: 3, kind: 'lesson', order: 3, added: '2026-10-09' },
    { id: 'g4-poem4', icon: '🎤', title: 'Unit 3 Lesson 4 · Explore the Poem', route: 'unit3-g4-lessons/index.html?lesson=4', g: 3, unit: 3, kind: 'lesson', order: 4, added: '2026-10-09' },
    { id: 'g4-cars5', icon: '🚗', title: 'Unit 3 Lesson 5 · Clean Cars', route: 'unit3-g4-lessons/index.html?lesson=5', g: 3, unit: 3, kind: 'lesson', order: 5, added: '2026-10-09' },
    { id: 'g3-arctic', icon: '🐻‍❄️', title: 'Unit 3 Vocabulary Lab · Arctic Words (The Bear and I)', route: 'unit3-g3-arctic-words/index.html', g: 3, unit: 3, kind: 'lesson', order: 6, added: '2026-10-12' },
    { id: 'g3-wordcity', icon: '🏙️', title: 'Unit 3 Word Builder · Word City: Find, Build & Open the Gate', route: 'unit3-g3-word-city/index.html', g: 3, unit: 3, kind: 'lesson', order: 7, added: '2026-10-12' },
    { id: 'g3-daphne', icon: '🕵️', title: 'Unit 3 Week 4 · Daphne the School Detective (School Life)', route: 'week4-g3-daphne/index.html', g: 3, unit: 3, kind: 'lesson', order: 8, added: '2026-10-09' },
    { id: 'lingo-g3-u3-review', icon: '🐲', title: 'Unit 3 Review · It Keeps Changing: Monster Cast Journey Review', route: 'lingo-g3-u3-review/index.html', g: 3, unit: 3, kind: 'review', order: 9, added: '2026-10-14' },
    { id: 'u3-g3-quiz', icon: '📄', title: 'Unit 3 Paper Quiz: It Keeps Changing (Forms A & B, 100 pts)', route: 'unit3-g3-quiz/index.html', g: 3, unit: 3, kind: 'quiz', order: 10, added: '2026-10-15' },
    { id: 'u3-arctic-hw', icon: '🏔️', title: 'Unit 3 Homework: The Arctic Rescue (No-Fail Story Adventure)', route: 'unit3-arctic-homework/index.html', g: 0, unit: 3, kind: 'homework', order: 11, added: '2026-10-13' },

    // =========================================================================
    // UNIT 3 — GRADE 4 (How Much Is It? & Money)
    // =========================================================================
    { id: 'g3-money1', icon: '💰', title: 'Unit 3 Lesson 1 · How Much Is It?', route: 'unit3-g3-lessons/index.html?lesson=1', g: 4, unit: 3, kind: 'lesson', order: 1, added: '2026-10-08' },
    { id: 'g3-money2', icon: '⏳', title: 'Unit 3 Lesson 2 · Before Money Was Money', route: 'unit3-g3-lessons/index.html?lesson=2', g: 4, unit: 3, kind: 'lesson', order: 2, added: '2026-10-08' },
    { id: 'g3-money3', icon: '🚂', title: 'Unit 3 Lesson 3 · Money Changes', route: 'unit3-g3-lessons/index.html?lesson=3', g: 4, unit: 3, kind: 'lesson', order: 3, added: '2026-10-09' },
    { id: 'g3-money4', icon: '🎰', title: 'Unit 3 Lesson 4 · Design the Next Money', route: 'unit3-g3-lessons/index.html?lesson=4', g: 4, unit: 3, kind: 'lesson', order: 4, added: '2026-10-09' },
    { id: 'g4-captain', icon: '🐧', title: 'Unit 3 Week 4 · Captain Quiet’s Space Mission (Classroom Rules)', route: 'week4-g4-captain-quiet/index.html', g: 4, unit: 3, kind: 'lesson', order: 5, added: '2026-10-09' },
    { id: 'u3-money-quiz-4skills', icon: '🪙', title: 'Unit 3 4-Skills Paper Game Quiz: How Much Is It? (25 Min • 2 Pages)', route: 'unit3-money-mission/quiz-4skills.html', g: 4, unit: 3, kind: 'quiz', order: 10, added: '2026-10-14' },

    // UNIT 2 — GRADE 3 (Mr Bean Video Lesson)
    { id: 'watch-bean-g3', icon: '🎬', title: 'Unit 2 Video Lesson · Mr Bean: Super Trolley (Watch & Answer)', route: 'watch-answer/index.html', g: 3, unit: 2, kind: 'lesson', order: 7, added: '2026-10-07' },

    // =========================================================================
    // UNIT 2 — GRADE 4 (Forest Rangers & The Swallow's Gift)
    // =========================================================================
    { id: 'g4-forest', icon: '🌲', title: 'Unit 2 Lesson 1 · Forest Rangers', route: 'unit2-forest-lessons/index.html?lesson=1', g: 4, unit: 2, kind: 'lesson', order: 1, added: '2026-10-05' },
    { id: 'g4-swallow', icon: '🕊️', title: 'Unit 2 Lesson 2 · The Swallow’s Gift', route: 'unit2-forest-lessons/index.html?lesson=2', g: 4, unit: 2, kind: 'lesson', order: 2, added: '2026-10-05' },
    { id: 'g4-rev', icon: '🧠', title: 'Units 1 & 2 Review · Revision Quest (Grade 4)', route: 'unit12-revision-g4/index.html', g: 4, unit: 2, kind: 'review', order: 3, added: '2026-10-06' },
    { id: 'weeksong-g4', icon: '🎵', title: 'Unit 2 Song · Week Song: Learn, Move, Sing', route: 'week-song-g4/index.html', g: 4, unit: 2, kind: 'song', order: 4, added: '2026-10-07' },
    { id: 'g4-ws', icon: '📝', title: 'Units 1 & 2 Printable · Worksheet and Class Store', route: 'unit12-worksheet-g4/index.html', g: 4, unit: 2, kind: 'printable', order: 10, added: '2026-10-06' },

    // =========================================================================
    // UNIT 1 — GRADE 3 (Young Inventors) & GRADE 4 (Brain Power)
    // =========================================================================
    { id: 'u1-g3-inventor2', icon: '💡', title: 'Unit 1 Lesson 1 · The Inventor’s Odyssey: My Good Ideas Lab', route: 'good-ideas-lab/index.html', g: 3, unit: 1, kind: 'lesson', order: 1, added: '2026-09-22' },
    { id: 'u1-g3-inventor3', icon: '🔬', title: 'Unit 1 Lesson 2 · Inventor Lab: What Does It Take to Be an Inventor?', route: 'inventor-lab/index.html', g: 3, unit: 1, kind: 'lesson', order: 2, added: '2026-09-25' },
    { id: 'u1-g3-clara4', icon: '🕵️‍♀️', title: 'Unit 1 Lesson 3 · Clara’s Inventor Mystery & Challenge', route: 'clara-inventor/index.html', g: 3, unit: 1, kind: 'lesson', order: 3, added: '2026-09-28' },
    { id: 'u1-g3-forge', icon: '⚙️', title: 'Unit 1 Lesson 4 · Inventor’s Forge: Build, Test & Improve', route: 'inventor-forge/index.html', g: 3, unit: 1, kind: 'lesson', order: 4, added: '2026-09-30' },
    { id: 'u1-g4-brain2', icon: '⚡', title: 'Unit 1 Lesson 1 · The Day Your Brain Quit! — Can You Save Your Brain?', route: 'brain/index.html', g: 4, unit: 1, kind: 'lesson', order: 1, added: '2026-09-24' },
    { id: 'u1-g4-brain3', icon: '📖', title: 'Unit 1 Lesson 2 · Brain Explorers: How Your Brain Reads', route: 'brain-explorers/index.html', g: 4, unit: 1, kind: 'lesson', order: 2, added: '2026-09-27' },

    // =========================================================================
    // CLASSROOM, DRAMA & SONGS (Unit 0)
    // =========================================================================
    { id: 'class-reset', icon: '🚦', title: 'Our Class Plan (Monday Reset): 3 Rules, Traffic Light, Practice & Promise', route: 'class-reset/index.html', g: 0, unit: 0, kind: 'lesson', order: 1, added: '2026-10-24' },
    { id: 'class-promise-paper', icon: '✍️', title: 'My Class Promise: Printable Signing Sheet (2 per A4) & Poster', route: 'class-reset/promise-paper.html', g: 0, unit: 0, kind: 'printable', order: 5, added: '2026-10-24' },
    { id: 'karaoke-g3', icon: '🎤', title: 'Karaoke Stage: Read & Sing One by One (Grade 3)', route: 'karaoke-stage/index.html', g: 3, unit: 0, kind: 'song', order: 6, added: '2026-10-07' },
    { id: 'karaoke-g4', icon: '🎤', title: 'Karaoke Stage: Read & Sing One by One (Grade 4)', route: 'karaoke-stage/index.html', g: 4, unit: 0, kind: 'song', order: 7, added: '2026-10-07' },

    // =========================================================================
    // SMARTBOARD GAMES (Kept in CATALOG for Timetable lookup, filtered out of Lessons)
    // =========================================================================
    { id: 'gamemaker-g3', icon: '🎮', title: 'Game Maker (Grade 3): Tile Board, Plink-oh & Class Monsters', route: 'game-maker/index.html', g: 3, unit: 0, kind: 'game', order: 1, added: '2026-10-20' },
    { id: 'gamemaker-g4', icon: '🎮', title: 'Game Maker (Grade 4): Tile Board, Plink-oh & Class Monsters', route: 'game-maker/index.html', g: 4, unit: 0, kind: 'game', order: 2, added: '2026-10-20' },
    { id: 'rev-u14-g3', icon: '🔁', title: 'Units 1–4 Revision Game (Grade 3): Mixed Games in Game Maker', route: 'game-maker/index.html?set=u14-g3&game=cannon', g: 3, unit: 4, kind: 'game', order: 3, added: '2026-10-24' },
    { id: 'rev-u14-g4', icon: '🔁', title: 'Units 1–4 Revision Game (Grade 4): Smart Mix in Game Maker', route: 'game-maker/index.html?set=smart-g4&game=cannon', g: 4, unit: 4, kind: 'game', order: 4, added: '2026-10-24' },
    { id: 'u3-money-mission', icon: '🚀', title: 'Unit 3 Smartboard Game: How Much Is It? (Among Us + 2P Tug-of-War)', route: 'unit3-money-mission/index.html', g: 0, unit: 3, kind: 'game', order: 5, added: '2026-10-13' },
    { id: 'g3-board', icon: '🎲', title: 'Unit 3 Arctic Board Game (The Bear and I)', route: 'unit3-board-game/index.html?grade=3', g: 3, unit: 3, kind: 'game', order: 6, added: '2026-10-12' },
    { id: 'g4-board', icon: '🎲', title: 'Unit 3 Money Board Game (How Much Is It?)', route: 'unit3-board-game/index.html?grade=4', g: 4, unit: 3, kind: 'game', order: 7, added: '2026-10-12' },
    { id: 'u1-rev', icon: '🎯', title: 'Unit 1 Revision Game', route: 'unit1-revision/index.html', g: 0, unit: 1, kind: 'game', order: 8, added: '2026-10-04' },
    { id: 'library', icon: '📚', title: 'Lessons & Curriculum Library', view: 'library', g: 0, unit: 0, kind: 'nav', order: 99 },
    { id: 'watch-bad-guys', icon: '🦊', title: 'Movie Cinema · The Bad Guys: A Very Bad Holiday (10 Auto-Pauses, Subtitles, Retell & Circle & Say Sheet)', route: 'watch-answer/index.html?lesson=bad-guys-holiday', unit: 0, kind: 'lesson', order: 2, added: '2026-11-03' },
    { id: 'watch-spider-verse', icon: '🕷️', title: 'Movie Cinema · Spider-Man: Into the Spider-Verse (10 Auto-Pauses, Retell & Circle & Say Sheet)', route: 'watch-answer/index.html?lesson=spider-verse', unit: 0, kind: 'lesson', order: 3, added: '2026-11-03' },
    { id: 'all-about-me', icon: '🌟', title: 'All About Me: get to know your pupils (printable paper)', route: 'all-about-me/index.html', unit: 0, kind: 'printable', order: 1, added: '2026-11-01' },
  ];

  function S() { return root.schoolStore || root.store; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function find(id) { return CATALOG.filter(function (c) { return c.id === id; })[0] || null; }
  function all() { try { return (root.ClassroomStore && root.ClassroomStore.getTimetable && root.ClassroomStore.getTimetable()) || {}; } catch (e) { return {}; } }
  function gradeOf(cls) { return /4/.test((cls && cls.name) || '') ? 4 : (/3/.test((cls && cls.name) || '') ? 3 : 0); }
  function sortEntries(a) { return a.slice().sort(function (x, y) { return String(x.t || '').localeCompare(String(y.t || '')); }); }

  /** Lessons for a class today (or the next school day when it is a weekend). */
  function today(clsId) {
    try { if (root.CalendarView && root.CalendarView.ensureSeeded) root.CalendarView.ensureSeeded(); } catch (e) { /* ignore */ }
    if (root.EAASchedule && typeof root.EAASchedule.mergeDayForCohort === 'function') {
      var calList = [];
      try { calList = (root.ClassroomStore && root.ClassroomStore.getCalendar && root.ClassroomStore.getCalendar()) || []; } catch (e) { calList = []; }
      return root.EAASchedule.mergeDayForCohort({
        cohortId: clsId,
        date: new Date(),
        timetable: all(),
        fallbackTimetable: (root.CalendarView && root.CalendarView.WEEK_TT) || {},
        calendarEvents: calList,
        findCatalog: find,
        linksOf: (root.CalendarView && root.CalendarView.linksOf) ? root.CalendarView.linksOf : function () { return []; }
      });
    }
    var d = new Date(), wd = d.getDay(), label = 'Today', ref = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (wd === 6) { wd = 1; label = 'Monday'; ref.setDate(ref.getDate() + 2); }
    else if (wd === 0) { wd = 1; label = 'Monday'; ref.setDate(ref.getDate() + 1); }
    var ymdKey = ref.getFullYear() + '-' + ('0' + (ref.getMonth() + 1)).slice(-2) + '-' + ('0' + ref.getDate()).slice(-2);
    var calEvs = [];
    try {
      var allCal = (root.ClassroomStore && root.ClassroomStore.getCalendar && root.ClassroomStore.getCalendar()) || [];
      calEvs = allCal.filter(function (ev) { return ev && ev.date === ymdKey && ev.classId === clsId; });
    } catch (e) { calEvs = []; }
    var calByTime = {};
    calEvs.forEach(function (ev) { if (ev.time) calByTime[ev.time] = ev; });

    var fallbackTT = (root.CalendarView && root.CalendarView.WEEK_TT && root.CalendarView.WEEK_TT[clsId]) || {};
    var tt = all()[clsId] || fallbackTT;
    var rawSlots = (tt[wd] && tt[wd].length) ? tt[wd] : (fallbackTT[wd] || []);
    var usedTimes = {};
    var list = sortEntries(rawSlots).map(function (e) {
      var c = e.l ? find(e.l) : null;
      var ev = e.t ? calByTime[e.t] : null;
      if (e.t) usedTimes[e.t] = 1;
      var evRoute = null, evIcon = null;
      if (ev && root.CalendarView && root.CalendarView.linksOf) {
        var links = root.CalendarView.linksOf(ev);
        if (links && links.length) evRoute = links[0][1];
        evIcon = ev.type === 'quiz' ? '📝' : ev.type === 'alice' ? '🫖' : (c ? c.icon : '🎤');
      }
      return {
        time: e.t || '',
        icon: evIcon || (c ? c.icon : '📖'),
        title: (ev && ev.title) ? ev.title : (c ? c.title : (e.x || 'Lesson')),
        route: evRoute || (c ? c.route : null),
        view: c ? c.view : null
      };
    });
    calEvs.forEach(function (ev) {
      if (ev.time && usedTimes[ev.time]) return;
      var links = (root.CalendarView && root.CalendarView.linksOf) ? root.CalendarView.linksOf(ev) : [];
      list.push({
        time: ev.time || '',
        icon: ev.type === 'quiz' ? '📝' : ev.type === 'alice' ? '🫖' : '🎤',
        title: ev.title || 'Lesson',
        route: (links && links.length) ? links[0][1] : null,
        view: null
      });
    });
    list.sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });
    var hasAny = Object.keys(tt).some(function (k) { return (tt[k] || []).length; }) || list.length > 0;
    return { label: label, day: DAYS[wd], list: list, set: hasAny };
  }
  function launchHtml(e, clsId) {
    var inner = '<span>' + e.icon + '</span><b>' + (e.time ? '<em>' + esc(e.time) + '</em> ' : '') + esc(e.title) + '</b><i>' + (e.route || e.view ? '▶' : '') + '</i>';
    if (e.route && /^season2\//i.test(e.route)) {
      return '<a class="lesson-launch" href="#" onclick="if(window.PlatformNav){PlatformNav.go(\'url\',\'' + esc(e.route) + '\',\'' + esc(clsId || '') + '\');}else{location.href=\'' + esc(e.route) + '\';} return false;">' + inner + '</a>';
    }
    if (e.route) return '<a class="lesson-launch" href="' + esc(e.route) + '">' + inner + '</a>';
    if (e.view) return '<a class="lesson-launch" href="#" onclick="switchView(\'' + esc(e.view) + '\'); return false;">' + inner + '</a>';
    return '<div class="lesson-launch plain">' + inner + '</div>';
  }
  /** Small HTML block with today's lessons for a class (used by the dashboard and the Class Board). */
  function todayHtml(cls) {
    var t = today(cls.id);
    if (!t.set) return '<div class="tt-empty">No timetable yet.<br><button type="button" class="tt-btn" onclick="Timetable.edit()">📅 Set my weekly timetable</button></div>';
    if (!t.list.length) return '<div class="tt-empty">No lessons for ' + esc(cls.name) + ' ' + (t.label === 'Today' ? 'today' : 'on Monday') + '.<br><button type="button" class="tt-btn" onclick="Timetable.edit()">📅 Edit timetable</button></div>';
    return '<div class="lesson-launch-list">' + t.list.map(function (x) { return launchHtml(x, cls.id); }).join('') + '</div><button type="button" class="tt-btn small" onclick="Timetable.edit()">📅 Edit timetable</button>';
  }

  /** Ordered lessons & reviews for this class's grade (Unit 4 -> Unit 1, Lesson 1 -> Review).
      Standalone games, quizzes, printables, and homework are filtered out of the Lessons panel. */
  function lessonsHtml(cls) {
    var g = gradeOf(cls), now = Date.now();
    var list = CATALOG.filter(function (c) {
      return c.route && (c.kind === 'lesson' || c.kind === 'review') && (!c.g || !g || c.g === g);
    });
    var units = [
      { u: 5, label: '📘 Unit 5 — Current Unit (The Magic Book & Games)' },
      { u: 4, label: '📘 Unit 4 — Complete Unit Arc (Lessons & Reviews in Order)' },
      { u: 3, label: '📘 Unit 3 — Complete Unit Arc' },
      { u: 2, label: '📘 Unit 2 — Complete Unit Arc' },
      { u: 1, label: '📘 Unit 1 — Complete Unit Arc' },
      { u: 0, label: '🌟 Classroom Reset & Drama Lessons' }
    ];
    var html = units.map(function (sec) {
      var items = list.filter(function (c) { return (c.unit || 0) === sec.u; }).sort(function (a, b) {
        return (a.order || 99) - (b.order || 99);
      });
      if (!items.length) return '';
      var cards = items.map(function (c) {
        var isNew = c.added && (now - new Date(c.added).getTime() < 7 * 86400000);
        var badge = c.kind === 'review' ? '<em style="background:#f59e0b;color:#060911">REVIEW</em>' : (isNew ? '<em>NEW</em>' : '');
        return '<a class="ol-card" href="' + esc(c.route) + '"><span class="ol-ic">' + c.icon + '</span><b>' + esc(c.title) + '</b>' + badge + '<i>▶</i></a>';
      }).join('');
      return '<div class="ol-unit-group" style="margin-bottom:14px">' +
        '<div style="font-size:.78rem;font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:#38bdf8;margin:6px 0 8px">' + esc(sec.label) + '</div>' +
        '<div class="our-lessons">' + cards + '</div></div>';
    }).join('');
    return html;
  }

  // ------------------------------------------------------------------ editor
  var ed = null;
  function onTtEsc(ev) { if (ev.key === 'Escape' && ed) api.close(); }
  function classes() { return (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; }); }
  function modal() {
    var m = document.getElementById('tt-modal');
    if (!m) { m = document.createElement('div'); m.id = 'tt-modal'; document.body.appendChild(m); }
    return m;
  }
  function paint() {
    var m = modal(), cl = classes(), cur = ed.classId, tt = ed.tt[cur] || (ed.tt[cur] = {});
    var cls = cl.filter(function (c) { return c.id === cur; })[0], g = gradeOf(cls);
    var opts = CATALOG.filter(function (c) { return !c.g || !g || c.g === g; });
    function sel(v) {
      var groups = [
        { label: '📘 Unit 5 Magic Book & Lessons', filter: function (c) { return c.unit === 5 && c.kind !== 'game'; } },
        { label: '📘 Unit 4 Lessons & Reviews', filter: function (c) { return c.unit === 4 && c.kind !== 'game'; } },
        { label: '📘 Unit 3 Lessons & Reviews', filter: function (c) { return c.unit === 3 && c.kind !== 'game'; } },
        { label: '📘 Unit 2 Lessons & Reviews', filter: function (c) { return c.unit === 2 && c.kind !== 'game'; } },
        { label: '📘 Unit 1 Lessons & Reviews', filter: function (c) { return c.unit === 1 && c.kind !== 'game'; } },
        { label: '🌟 Classroom, Drama & Songs', filter: function (c) { return (c.unit || 0) === 0 && c.kind !== 'game'; } },
        { label: '🎮 Smartboard Games', filter: function (c) { return c.kind === 'game'; } }
      ];
      return '<option value="">Other (type below)</option>' + groups.map(function (grp) {
        var items = opts.filter(grp.filter);
        if (!items.length) return '';
        return '<optgroup label="' + esc(grp.label) + '">' + items.map(function (c) {
          return '<option value="' + c.id + '"' + (v === c.id ? ' selected' : '') + '>' + c.icon + ' ' + esc(c.title) + '</option>';
        }).join('') + '</optgroup>';
      }).join('');
    }
    var cols = [1, 2, 3, 4, 5].map(function (d) {
      var rows = (tt[d] || []).map(function (e, i) {
        return '<div class="tt-row"><input type="text" class="tt-time" value="' + esc(e.t || '') + '" placeholder="08:30" onchange="Timetable.set(' + d + ',' + i + ',\'t\',this.value)">' +
          '<select onchange="Timetable.set(' + d + ',' + i + ',\'l\',this.value);Timetable.repaint()">' + sel(e.l || '') + '</select>' +
          (e.l ? '' : '<input type="text" class="tt-x" value="' + esc(e.x || '') + '" placeholder="What is the lesson?" onchange="Timetable.set(' + d + ',' + i + ',\'x\',this.value)">') +
          '<button type="button" class="tt-del" title="Remove" onclick="Timetable.del(' + d + ',' + i + ')">✕</button></div>';
      }).join('');
      return '<div class="tt-col"><div class="tt-day">' + DAYS[d] + '</div>' + rows + '<button type="button" class="tt-add" onclick="Timetable.add(' + d + ')">+ Add lesson</button></div>';
    }).join('');
    m.innerHTML = '<div class="tt-back" onclick="if(event.target===this)Timetable.close()"><div class="tt-box"><div class="tt-head"><h2>📅 My weekly timetable</h2><button type="button" class="tt-x-btn" onclick="Timetable.close()">✕</button></div>' +
      '<p class="tt-hint">Set it once. The dashboard and the Class Board then show today’s lessons for each class with a start button. Add one row per lesson.</p>' +
      '<div class="tt-tabs">' + cl.map(function (c) { return '<button type="button" class="' + (c.id === cur ? 'on' : '') + '" onclick="Timetable.tab(\'' + esc(c.id) + '\')">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
      '<div class="tt-grid">' + cols + '</div>' +
      '<div class="tt-foot"><button type="button" class="tt-save" onclick="Timetable.save()">💾 Save timetable</button><button type="button" class="tt-copy" onclick="Timetable.copyTo()">Copy this class to the other classes of the same grade</button></div></div></div>';
  }
  function injectCss() {
    if (document.getElementById('tt-css')) return;
    var st = document.createElement('style'); st.id = 'tt-css';
    st.textContent = '' +
      '.tt-empty{color:#cbd5e1;font-size:.88rem;line-height:1.5;margin-top:8px}.tt-btn{font:inherit;font-weight:800;font-size:.82rem;margin-top:8px;padding:8px 14px;border-radius:12px;cursor:pointer;color:#fff;background:#2563eb;border:0;border-bottom:4px solid #1e3a8a;transition:transform .15s cubic-bezier(.175,.885,.32,1.275)}.tt-btn:active{transform:translateY(3px);border-bottom-width:1px}.tt-btn.small{background:rgba(255,255,255,.1);border-bottom-color:rgba(0,0,0,.35);margin-top:10px;font-size:.75rem}' +
      '.lesson-launch em{font-style:normal;color:#7dd3fc;font-weight:900;margin-right:4px}.lesson-launch.plain{cursor:default}' +
      '#tt-modal .tt-back{position:fixed;inset:0;z-index:100000;background:rgba(2,6,23,.75);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}' +
      '#tt-modal .tt-box{background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:20px;max-width:1280px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
      '#tt-modal .tt-head{display:flex;justify-content:space-between;align-items:center}#tt-modal h2{margin:0;font-size:1.3rem}.tt-x-btn{background:none;border:0;color:#cbd5e1;font-size:1.3rem;cursor:pointer}.tt-hint{color:#94a3b8;font-size:.85rem;margin:6px 0 12px}' +
      '.tt-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.tt-tabs button{font:inherit;font-weight:800;padding:8px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#f8fafc;cursor:pointer}.tt-tabs button.on{background:#2563eb;border-color:#60a5fa}' +
      '.tt-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.tt-col{background:rgba(255,255,255,.05);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}.tt-day{font-weight:900;color:#7dd3fc}' +
      '.tt-row{display:flex;flex-direction:column;gap:5px;background:rgba(0,0,0,.25);padding:8px;border-radius:10px;position:relative}.tt-row input,.tt-row select{font:inherit;font-size:.82rem;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:#1e293b;color:#f8fafc;width:100%}.tt-time{max-width:90px}' +
      '.tt-del{position:absolute;right:6px;top:6px;border:0;background:none;color:#fda4af;cursor:pointer;font-size:.9rem}.tt-add{font:inherit;font-weight:800;font-size:.8rem;padding:7px;border-radius:10px;border:1px dashed rgba(255,255,255,.3);background:none;color:#cbd5e1;cursor:pointer}' +
      '.tt-foot{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.tt-save{font:inherit;font-weight:900;padding:10px 20px;border-radius:12px;border:0;border-bottom:5px solid #166534;background:#16a34a;color:#fff;cursor:pointer}.tt-copy{font:inherit;font-weight:700;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:none;color:#cbd5e1;cursor:pointer}' +
      '@media(max-width:900px){.tt-grid{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }
  var api = {
    catalog: CATALOG, today: today, todayHtml: todayHtml, lessonsHtml: lessonsHtml,
    edit: function () {
      injectCss();
      var cl = classes(), act = S().getActiveClass ? S().getActiveClass() : cl[0];
      ed = { classId: (act && act.id) || (cl[0] && cl[0].id), tt: JSON.parse(JSON.stringify(all())) };
      document.removeEventListener('keydown', onTtEsc);
      document.addEventListener('keydown', onTtEsc);
      paint();
    },
    repaint: function () { if (ed) paint(); },
    close: function () { document.removeEventListener('keydown', onTtEsc); var m = document.getElementById('tt-modal'); if (m) m.remove(); ed = null; },
    tab: function (id) { ed.classId = id; paint(); },
    add: function (d) { var t = ed.tt[ed.classId] || (ed.tt[ed.classId] = {}); (t[d] = t[d] || []).push({ t: '', l: '' }); paint(); },
    del: function (d, i) { ed.tt[ed.classId][d].splice(i, 1); paint(); },
    set: function (d, i, f, v) { ed.tt[ed.classId][d][i][f] = v; },
    copyTo: function () {
      var cl = classes(), src = cl.filter(function (c) { return c.id === ed.classId; })[0], g = gradeOf(src), n = 0;
      cl.forEach(function (c) { if (c.id !== ed.classId && g && gradeOf(c) === g) { ed.tt[c.id] = JSON.parse(JSON.stringify(ed.tt[ed.classId] || {})); n++; } });
      var msg = n ? 'Copied to ' + n + ' other class(es) of the same grade. Press Save.' : 'No other class of the same grade found.';
      if (root.showNotification) root.showNotification(msg, n ? 'success' : 'info'); else if (root.alert) root.alert(msg);
    },
    save: function (sure) {
      if (sure !== true && root.EAAXpGuard) { root.EAAXpGuard.withCode('Changing the timetable on the board needs your phone code.', function () { api.save(true); }); return; }
      try { root.ClassroomStore.setTimetable(ed.tt); } catch (e) { if (root.showNotification) root.showNotification('Could not save the timetable.', 'error'); else if (root.alert) root.alert('Could not save the timetable.'); return; }
      api.close(); if (root.showNotification) root.showNotification('Timetable saved.', 'success');
      if (root.renderCurrentView) root.renderCurrentView();
    }
  };
  api.titleOf = function (id) { var c = find(id); return c ? c.icon + ' ' + c.title : ''; };
  api.entry = function (id) { return find(id); }; // used by the Smart Board to find today's lesson words
  root.Timetable = api;
})(typeof window !== 'undefined' ? window : this);
