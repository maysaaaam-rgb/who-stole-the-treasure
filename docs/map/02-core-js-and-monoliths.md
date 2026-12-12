# 02 — Core JavaScript Modules, CSS & Giant Monolith Maps

> Back to [SITE_MAP.md](file:///C:/Users/maysa/Desktop/DV/SITE_MAP.md)

---

## 1. All `css/*.css` Stylesheets (14 files)

| File | Size | Lines | Loaded in `index.html`? |
| :--- | :---: | :---: | :---: |
| [bright-platform.css](file:///C:/Users/maysa/Desktop/DV/css/bright-platform.css) | 47.5 KB | 429 | Module / Legacy |
| [class-mode-pages.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode-pages.css) | 16.8 KB | 119 | Yes (#7, `?v=20261209hd1`) |
| [class-mode.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode.css) | 30.5 KB | 408 | Yes (#6, `?v=20261209hd1`) |
| [clil-styles.css](file:///C:/Users/maysa/Desktop/DV/css/clil-styles.css) | 7.8 KB | 330 | Module / Legacy |
| [eaa-theme.css](file:///C:/Users/maysa/Desktop/DV/css/eaa-theme.css) | 5.3 KB | 104 | Yes (#2, `?v=20261209hd1`) |
| [expedition-styles.css](file:///C:/Users/maysa/Desktop/DV/css/expedition-styles.css) | 6.5 KB | 298 | Module / Legacy |
| [glass-theme.css](file:///C:/Users/maysa/Desktop/DV/css/glass-theme.css) | 9.6 KB | 101 | Yes (#5, `?v=20261209hd1`) |
| [lantern-platform.css](file:///C:/Users/maysa/Desktop/DV/css/lantern-platform.css) | 123.8 KB | 2049 | Yes (#9, `?v=20261209hd1`) |
| [room-styles.css](file:///C:/Users/maysa/Desktop/DV/css/room-styles.css) | 15.3 KB | 689 | Module / Legacy |
| [school-platform.css](file:///C:/Users/maysa/Desktop/DV/css/school-platform.css) | 239.4 KB | 9874 | Yes (#1, `?v=20261213a`) |
| [style.css](file:///C:/Users/maysa/Desktop/DV/css/style.css) | 34 KB | 1205 | Yes (#3, `?v=20261209hd1`) |
| [styles.css](file:///C:/Users/maysa/Desktop/DV/css/styles.css) | 48.2 KB | 2346 | Module / Legacy |
| [tines-theme.css](file:///C:/Users/maysa/Desktop/DV/css/tines-theme.css) | 48.3 KB | 1467 | Yes (#8, `?v=20261209hd1`) |
| [ui-polish.css](file:///C:/Users/maysa/Desktop/DV/css/ui-polish.css) | 41.8 KB | 919 | Yes (#4, `?v=20261209hd1`) |

---

## 2. All `js/*.js` Modules Grouped by Subsystem (98 files)

### Utilities & Helpers (28)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | 4.2 KB | 121 | #41 (`v=3.1`) | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio) |
| [app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js) | 58.7 KB | 1580 | Standalone | `app`, `addQuickXP`, `syncSingleStudentXP`, `openDirectXPEdit` | Main Application Engine: State, Transitions, Interactions, Responsive Stage Scaling |
| [audio.js](file:///C:/Users/maysa/Desktop/DV/js/audio.js) | 11.6 KB | 402 | Standalone | `soundEngine` | Audio Engine for "Who Stole the Treasure?" |
| [avatar-3d-engine.js](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js) | 78.9 KB | 1847 | Standalone | `Avatar3DEngine` | ENGLISH ADVENTURE ACADEMY — 3D .GLB AVATAR, AUTO-RIGGER & BONE-SOCKET ENGINE (v2) |
| [clil-data.js](file:///C:/Users/maysa/Desktop/DV/js/clil-data.js) | 26.3 KB | 546 | Standalone | — | CLIL CRIME LAB: FOUR MYSTERY CASES (4th Grade English & CLIL Revision) |
| [clil-game.js](file:///C:/Users/maysa/Desktop/DV/js/clil-game.js) | 6.8 KB | 205 | Standalone | `clilEngine` | CLIL CRIME LAB: GAME ENGINE |
| [clil-svg.js](file:///C:/Users/maysa/Desktop/DV/js/clil-svg.js) | 27 KB | 432 | Standalone | — | CLIL CRIME LAB: VECTOR SVG ASSET GENERATOR |
| [clil-ui.js](file:///C:/Users/maysa/Desktop/DV/js/clil-ui.js) | 42.3 KB | 881 | Standalone | `clilUI` | CLIL CRIME LAB: UI CONTROLLER |
| [data.js](file:///C:/Users/maysa/Desktop/DV/js/data.js) | 36.4 KB | 965 | Standalone | — | Game Data for "Who Stole the Treasure?" & "Detective Preparation" |
| [doc-camera.js](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js) | 67.9 KB | 1391 | Standalone | `DocCamera` | ═══════════════════════════════════════════════════════════════════════════ |
| [expedition-data.js](file:///C:/Users/maysa/Desktop/DV/js/expedition-data.js) | 23.3 KB | 582 | Standalone | — | THE LAST EXPEDITION: A Grade 4 CLIL Prediction & Problem-Solving Game |
| [expedition-game.js](file:///C:/Users/maysa/Desktop/DV/js/expedition-game.js) | 3.4 KB | 124 | Standalone | `expeditionEngine` | THE LAST EXPEDITION: GAME ENGINE |
| [expedition-svg.js](file:///C:/Users/maysa/Desktop/DV/js/expedition-svg.js) | 18.9 KB | 315 | Standalone | — | THE LAST EXPEDITION: VECTOR SVG ASSET GENERATOR |
| [expedition-ui.js](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js) | 74.1 KB | 1731 | Standalone | `expeditionUI` | THE LAST EXPEDITION: UI CONTROLLER |
| [game.js](file:///C:/Users/maysa/Desktop/DV/js/game.js) | 19.1 KB | 375 | Standalone | `gameEngine` | Core Game Engine for "Who Stole the Treasure?" & "Detective Preparation" |
| [games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | 7.6 KB | 212 | #68 (`v=1`) | `GamesPointsBridge` | ENGLISH ADVENTURE ACADEMY — GAMES COLLECTION XP BRIDGE (js/games-points-bridge.js) |
| [legacy-alice-grader.js](file:///C:/Users/maysa/Desktop/DV/js/legacy-alice-grader.js) | 10.7 KB | 226 | Standalone | `openAliceQuestGraderModal`, `handleAliceGraderStudentChange`, `renderAliceGraderChallenges`, `updateAliceGraderTotals` | Archived legacy module extracted from js/school-app.js (Alice in Wonderland retired 2 Nov 2026) */ |
| [legacy-curriculum-ai.js](file:///C:/Users/maysa/Desktop/DV/js/legacy-curriculum-ai.js) | 18.9 KB | 280 | Standalone | `openCurriculumAIModal`, `renderAIChatConversation`, `handleSendCurriculumAI`, `askCurriculumAI` | Archived legacy module extracted from js/school-app.js (Curriculum AI mock assistant) */ |
| [pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | 18.9 KB | 312 | #19 (`v=20261206s2final`) | `EAAPupilName`, `PupilRanks` | ═══════════════════════════════════════════════════════════════ |
| [room-data.js](file:///C:/Users/maysa/Desktop/DV/js/room-data.js) | 18.4 KB | 339 | Standalone | — | Room Rescue: The Lost Things Mission (4th Grade English Revision Game) |
| [room-game.js](file:///C:/Users/maysa/Desktop/DV/js/room-game.js) | 5.3 KB | 196 | Standalone | `roomGameEngine` | Room Rescue: Core Engine |
| [room-svg.js](file:///C:/Users/maysa/Desktop/DV/js/room-svg.js) | 14.4 KB | 258 | Standalone | — | Room Rescue: Rich Vector/SVG Visual Assets |
| [room-ui.js](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js) | 58.3 KB | 1393 | Standalone | `roomUI` | Room Rescue: UI & Real Drag-and-Drop Controller |
| [season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | 20.5 KB | 314 | #20 (`v=20261211hw4`) | `EAASeason` | ═══════════════════════════════════════════════════════════════ |
| [season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | 19.6 KB | 227 | #60 (`v=20261206a`) | `Season1Report` | ═══════════════════════════════════════════════════════════════ |
| [sound-engine.js](file:///C:/Users/maysa/Desktop/DV/js/sound-engine.js) | 17 KB | 537 | Standalone | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio Engine) |
| [voice.js](file:///C:/Users/maysa/Desktop/DV/js/voice.js) | 5.9 KB | 128 | Standalone | `EAAVoice` | EAA shared voice module (window.EAAVoice) |
| [weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | 13 KB | 195 | #34 (`v=1`) | `WeeklyCheck` | js/weekly-check.js — 5-minute Weekly Check (teacher request, 25 Nov 2026) |

### Assessments, Quizzes & Reports (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | 6.2 KB | 250 | #53 (`v=2.0`) | `ALL_ABOUT_ME_TEAMS`, `AllAboutMeData` | ALL ABOUT ME: classroom teams (public, ids and team names only) + survey answers. |
| [all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | 16.3 KB | 422 | #54 (`v=1.0`) | `AllAboutMeProfile` | All About Me (AAM) Student Profile View Component |
| [gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | 24.9 KB | 552 | #47 (`v=3.4`) | `playHarmonicChime`, `renderCurrentView`, `EVOLUTION_TIERS`, `getStageFromXP` | ENGLISH ADVENTURE ACADEMY — GAMIFICATION & EVOLUTION MILESTONES ENGINE |
| [milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | 26.8 KB | 350 | #69 (`v=13`) | `openMonsterLevelUpModal`, `updateHeaderBadges`, `openStudentDetail`, `MilestoneCeremony` | 1,000 XP Grand Ceremony: a big full-screen celebration for a pupil who reaches Level 5 (Adventurer), |
| [parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | 47 KB | 427 | #59 (`v=21`) | `ParentReport` | Parent report cards. One clean A4 card per pupil: parents' names, the 4 skills, Unit 3 quiz in words, homework, XP, attendance and a short teacher comment in En |
| [progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) | 107.1 KB | 1583 | #46 (`v=3.0`) | `setProgressCheckViewMode`, `triggerManualCloudSync`, `switchProgressCheckSelection`, `switchProgressCheckClass` | ENGLISH ADVENTURE ACADEMY — FOUR-SKILL WHOLE-CLASS PROGRESS CHECK |
| [quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | 18.7 KB | 521 | #72 (`v=1.2`) | `ClassroomSoundboard`, `classSoundboard`, `playCoinChime`, `playPartyHorn` | Adventure Academy - Quiz & Task-by-Task Worksheet Grading Engine |
| [quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | 22.1 KB | 177 | #57 (`v=20261129nm`) | `QuizResults` | Unit 3 paper quiz results (Grade 3, Form B, 15 Oct 2026). Opens from the library card "Unit 3 Quiz Results". |
| [quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | 11 KB | 133 | #58 (`v=5`) | `QuizSkills` | Unit 3 quiz -> the pupil's 4 skills (listening, reading, writing, speaking) -> saved as an assessment, so the report generator, the Progress & CEFR page and the |
| [sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | 15 KB | 172 | #55 (`v=20261125c`) | `SheetSync` | Google Sheet sync for the Assignments page. |
| [worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | 10.1 KB | 100 | #56 (`v=4`) | `WorksheetSync` | Worksheet sync: shows this grade's worksheets at the top of the Assignments page, checks that each worksheet file opens, |

### Live Classroom & Smartboard (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [bathroom-pass.js](file:///C:/Users/maysa/Desktop/DV/js/bathroom-pass.js) | 12.2 KB | 109 | Standalone | `BathroomPass` | Bathroom pass: a pupil signs out and back in on the Class Board, the teacher gets the times. |
| [birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | 17.5 KB | 192 | #40 (`v=20261129nm`) | `Birthday` | Birthday Star: press a birthday pupil's monster or name (roster card or Class Board) and a full-screen birthday |
| [board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | 9.6 KB | 76 | #31 (`v=20261208cb2`) | `BoardScenes` | Class Board scenes: the roster becomes a place where the monsters live. The scene changes with the class and the date |
| [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | 183.8 KB | 1981 | #33 (`v=20261208wk1`) | `ClassBoard`, `renderClassBoardView` | Class Board: a full-screen projector view. Every monster with its points and quick +1/+5/+10, |
| [class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | 23.3 KB | 250 | #27 (`v=2`) | `ClassJourney` | Where we are (teacher only): for each class the last lesson (done or not), what the class still finds hard, the next lesson with what to print, |
| [class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | 27.6 KB | 464 | #38 (`v=20261207p`) | `openGameMaker`, `switchView`, `ClassMode`, `renderGameShelf` | Class Mode: a bright, picture-first skin for the whole platform, used on the smartboard. |
| [class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | 14.8 KB | 119 | #36 (`v=20261129nm`) | `EAA_ILLUSTRATED_MONSTERS`, `ClassRewards`, `renderRewardsHall` | Rewards Hall: the smartboard Podium & Badges view inside the unified Store & Podium Hub. |
| [class-view.js](file:///C:/Users/maysa/Desktop/DV/js/class-view.js) | 20.1 KB | 203 | #35 (`v=14`) | `ClassView`, `renderClassView` | Class view: one simple smartboard screen for the classroom. Big 3D picture buttons only. |
| [classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | 31 KB | 451 | #71 (`v=2`) | `ClassroomSoundboard`, `ClassroomSoundList`, `classSoundboard` | English Adventure Academy - Classroom Soundboard Engine v2 |
| [simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | 58.1 KB | 1223 | #70 (`v=4.1`) | `renderMonsterAvatar`, `closeModal`, `SimonSaysController`, `simonGame` | ENGLISH ADVENTURE ACADEMY — SIMON SAYS CLASSROOM GAME |
| [voice-fx.js](file:///C:/Users/maysa/Desktop/DV/js/voice-fx.js) | 35.1 KB | 436 | #29 (`v=5`) | `VoiceFX` | Voice Changer (teacher toolkit): speak into the microphone and the speakers play your voice as a character. |

### Curriculum, Library & Island (14)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | 138.6 KB | 1091 | #25 (`v=20261210s39a`) | `renderCalendarView`, `CalendarView` | Teacher calendar (sidebar: 📅 Calendar). Month and Week views of: the lessons of every class (from the weekly timetable, or the k12 timetable until it is set), |
| [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | 429.3 KB | 10830 | #1 (`v=20261212_1527`) | `GAMES_DATA` | English Adventure Academy — Curriculum & Games Registry |
| [homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | 15.3 KB | 392 | #8 (`v=3.1`) | `ALICE_HOMEWORK_ASSIGNMENTS`, `ALICE_WONDERLAND_XP_QUEST`, `AdventureAcademy`, `openMonsterLevelUpModal` | ADVENTURE ACADEMY — DISCRETE HOMEWORK XP TASKS DATA |
| [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | 13.3 KB | 319 | #11 (`v=2`) | `IslandApply` | Practice Island — Platform XP & Monster Look Auto-Applier (js/island-apply.js) |
| [island-curriculum-data.js](file:///C:/Users/maysa/Desktop/DV/js/island-curriculum-data.js) | 202.6 KB | 3813 | Standalone | `ISLAND_CURRICULUM_DATA` | ISLAND HOMEWORK REVISION PROJECT — MASTER CURRICULUM DATASET |
| [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | 43.9 KB | 696 | #65 (`v=20261210hd3`) | `IslandShell`, `lockPlatformSession`, `switchView` | ═══════════════════════════════════════════════════════════════ |
| [library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | 9.7 KB | 103 | #30 (`v=20261125c`) | `LibraryCurate` | Library clean-up: hide the lessons and games you do not want, star the best ones. |
| [library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js) | 18.7 KB | 310 | #51 (`v=20261207p`) | `LibraryShelf` | Library shelf: Unified Hub 2 ("Lessons & Games"). |
| [library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | 26.4 KB | 657 | #50 (`v=3.1.3`) | `getFilteredLibraryLessons`, `launchGame`, `LibraryController`, `CurriculumLibraryController` | ENGLISH ADVENTURE ACADEMY — LESSON LIBRARY ARCHITECTURE (V3.0) |
| [retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | 1.6 KB | 32 | #22 (`v=3`) | `RetiredThemes` | Retired themes (2 Nov 2026): Alice in Wonderland and the Chuseok / Korean festival are gone from the platform. |
| [revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | 10.5 KB | 107 | #26 (`v=1`) | `RevisionBoard` | Revision board (teacher only): what the class missed, each pupil's level, suggested groups and pairs, and the cloud copy. |
| [theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | 1.9 KB | 38 | #52 (`v=2.0`) | `updateClassroomTheme`, `resolveStudentCompanion`, `getStudentBadge`, `renderStudentThemeBadge` | ENGLISH ADVENTURE ACADEMY: class themes and companion badges (neutral version, 2 Nov 2026) |
| [timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | 50.8 KB | 426 | #23 (`v=20261212_1527`) | `Timetable` | Weekly timetable: the teacher sets it once (per class, Monday to Friday) and the dashboard and the Class Board |
| [unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | 53.1 KB | 128 | #24 (`v=ti101`) | `Unit2Content` | Unit 2 content for Grade 3 (Global Readings 2, Thank You) and Grade 4 (Global Readings 3, What Lives Here?). |

### Avatars, Monsters & Store (21)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | 13.2 KB | 141 | #17 (`v=20261206s2final`) | `ClassroomCosmetics` | Classroom Store extras: the catalog and the sounds. |
| [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | 204.1 KB | 2572 | #21 (`v=20261208p1`) | `boxTierInfo`, `EAA_ILLUSTRATED_MONSTERS`, `renderBoxTierCardsHtml`, `ClassroomStore` | Classroom Store: coins, buying monster items and mystery boxes, and classroom privileges. |
| [evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | 0.7 KB | 8 | #9 (`v=1`) | `EAA_EVOLUTION_XP`, `EAA_NEAR_EVOLVE_XP` | The XP needed for each of the 7 monster levels, in ONE place. |
| [monster-anchors.js](file:///C:/Users/maysa/Desktop/DV/js/monster-anchors.js) | 17.3 KB | 7 | #44 (`v=2.1`) | `MONSTER_ANCHORS`, `MONSTER_ITEM_BOX` | Generated: positions of the head, eyes, neck, body and paw on every illustrated monster (1024px space), |
| [monster-closet.js](file:///C:/Users/maysa/Desktop/DV/js/monster-closet.js) | 18.5 KB | 191 | #37 (`v=6`) | `EAA_ILLUSTRATED_MONSTERS`, `MonsterCloset`, `renderMonsterCloset` | Monster Closet: pick a pupil, try things on the 3D monster, save. |
| [monster-costumes.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes.js) | 30.8 KB | 303 | #12 (`v=5`) | `MonsterCostumes` | Monster Costumes: 8 themed sets x 3 pieces (24 new drawn items). |
| [monster-costumes2.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes2.js) | 29.6 KB | 209 | #13 (`v=3`) | — | Monster Costumes, batch 2: 8 more themed sets (24 pieces) and 4 standalone legendary pieces. |
| [monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js) | 13 KB | 97 | #14 (`v=2`) | — | Monster Costumes, batch 3: Halloween. 4 themed sets and 3 standalone pieces (12 pieces), all friendly and funny. |
| [monster-costumes4.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes4.js) | 8.4 KB | 89 | #15 (`v=1`) | — | Monster Costumes, batch 4: the Mythic shelf (5 animated pieces, the top of the store) and trails (6 effects that follow the monster in the Island's walking worl |
| [monster-dressup.js](file:///C:/Users/maysa/Desktop/DV/js/monster-dressup.js) | 22.2 KB | 322 | #45 (`v=9`) | `MonsterDressUp`, `EAA_ILLUSTRATED_MONSTERS` | Monster Dress-Up: puts accessory pictures on the illustrated monsters. |
| [monster-fit.js](file:///C:/Users/maysa/Desktop/DV/js/monster-fit.js) | 28.7 KB | 3 | Standalone | `MONSTER_OVERRIDES` | Generated hat fit: per monster and per hat, simulated on the real pixels (see _tmp/autofit2.py). Hats sit on the head with a small seat and never cover the eyes |
| [monster-outfits.js](file:///C:/Users/maysa/Desktop/DV/js/monster-outfits.js) | 19.8 KB | 211 | #42 (`v=3`) | `MonsterOutfits` | Monster outfits, redrawn 10 Nov 2026 to match the 3D shop pictures (colour, collar, buttons, belts, emblems). |
| [monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | 270.6 KB | 1172 | #16 (`v=20261124a`) | `MonsterPets` | Monster Pets & 3D Character Buddies Pack |
| [monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | 272.8 KB | 4614 | #43 (`v=4.17`) | `currentEvolutionBannerSpecies`, `switchEvolutionBannerSpecies`, `MonsterRenderer`, `getMonsterAsset` | ENGLISH ADVENTURE ACADEMY — PROCEDURAL MONSTER RENDERER |
| [mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | 44.5 KB | 967 | #48 (`v=1.4`) | `MysteryBoxModal`, `TradingCabinet`, `openMysteryBoxModal`, `openTradingCabinet` | ENGLISH ADVENTURE ACADEMY — MYSTERY BOX UNBOXING & TRADING ENGINE |
| [mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | 21 KB | 223 | #49 (`v=20261124b`) | `MysteryBoxArt` | Mystery box opening, version 2 (9 Nov 2026). Replaces the drawn chest and the "energy surge" texts. |
| [no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | 7.6 KB | 119 | #18 (`v=2`) | `EAA_HIDE_MONSTERS`, `renderMonsterSVG`, `triggerEvolutionCeremony`, `switchView` | Monsters hidden (11 Nov 2026). |
| [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | 199.1 KB | 3931 | #32 (`v=20261208cb2`) | `PupilAvatars` | Pupil avatars (v2) |
| [pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | 17.9 KB | 156 | #63 (`v=20261129nm`) | `PupilCard` | Pupil trading card, laid out like a real Yu-Gi-Oh monster card: a name banner with an attribute orb, level stars, the monster picture in a framed art box |
| [pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | 19.9 KB | 173 | #62 (`v=10`) | `PupilProfile` | Pupil profile: one dark page for the teacher (no tabs). Top: who, status + reason, quick actions. Then the numbers that matter (XP, quiz, homework, |
| [sleepy-monster.js](file:///C:/Users/maysa/Desktop/DV/js/sleepy-monster.js) | 33.8 KB | 633 | Standalone | `SleepyMonster`, `openSleepyMonster` | Sleepy Monster: a full-screen noise game for the class. |

### Core Platform & State (7)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | 128.6 KB | 1151 | #28 (`v=20261207p`) | `EAAOpenExamReport`, `CommandCenter`, `renderCommandCenterView` | Command Center: a dense, calm teacher overview (class stats, the XP each pupil earned day by day, homework of the last two weeks from the Google Sheets, activit |
| [daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | 11.9 KB | 171 | #66 (`v=1`) | `DailyBackup` | Daily backup of the classroom data (XP, coins, shop, attendance) on this device. |
| [daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | 4.2 KB | 38 | #61 (`v=1`) | `DailyReport` | Daily report page. The 18:00 school-day check (a scheduled task that reads the school's k12 site and the platform in the teacher's own Chrome) writes its summar |
| [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | 83.6 KB | 938 | #64 (`v=20261213b`) | `loadScriptOnce`, `EAAShortTitle`, `PlatformNav`, `PlatformViews` | Platform layout (29 Nov 2026, docs/PLATFORM_REPLAN.md): ONE menu = the Dock (js/island-shell.js). |
| [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | 1028.4 KB | 16751 | #67 (`v=20261212_1453`) | `showNotification`, `updateClassroomTheme`, `prevTextbookPage`, `nextTextbookPage` | ENGLISH ADVENTURE ACADEMY â€” MASTER APPLICATION CONTROLLER & ROUTER |
| [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | 763.9 KB | 17628 | #10 (`v=20261125a`) | `renderStudentRoster`, `renderCurrentView`, `safeBackgroundSupabaseSync`, `AdventureAcademy` | ENGLISH ADVENTURE ACADEMY — RELATIONAL PERSISTENT SCHOOL DATA ENGINE |
| [ui.js](file:///C:/Users/maysa/Desktop/DV/js/ui.js) | 125.4 KB | 2815 | Standalone | `uiController` | UI Controller for "Who Stole the Treasure?" & "Detective Preparation" |

### Cloud, Auth & Privacy (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | 2.7 KB | 62 | #2 (`v=2`) | `EAAOffline` | Turns on the offline safety net (sw.js) and shows a small note when the internet is down. |
| [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | 122.8 KB | 69 | #39 (`v=2`) | `EAAPrivate` | PRIVATE DATA BUNDLE (encrypted). |
| [school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | 12.6 KB | 295 | #7 (`v=20261209egress1`) | `addEventListener`, `SchoolCloudSync` | ENGLISH ADVENTURE ACADEMY — UNIFIED CLOUD PERSISTENCE & CROSS-DEVICE SYNC SERVICE (v2.0) |
| [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | 85.1 KB | 1903 | #5 (`v=20261209egress1`) | `createClient`, `supabaseClient`, `pushStudentXPBatch`, `markXpIntent` | ENGLISH ADVENTURE ACADEMY — SUPABASE POSTGRESQL DATABASE CLIENT (v2.0) |
| [supabase-config.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-config.js) | 1.1 KB | 28 | #4 (`v=2.5`) | `SUPABASE_CONFIG` | ENGLISH ADVENTURE ACADEMY — PRODUCTION SUPABASE CONFIGURATION |
| [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) | 76.2 KB | 1660 | #6 (`v=2.2`) | `lockPlatformSession`, `openSecurityCenterModal`, `openSmartboardCodeModal`, `TeacherAuth` | ENGLISH ADVENTURE ACADEMY — UNIFIED TEACHER VERIFICATION & SECURITY ENGINE (v2.1) |


---

## 3. Deep Chapter & Function Landmarks Inside Large Monoliths (900+ Lines)

### 📦 [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) — 17628 lines (763.9 KB)

#### Section Banners (32)
| Lines | Section Title |
| :---: | :--- |
| [L958–L961](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L958-L961) | GLOBAL READINGS 2 — LEVEL 2 STUDENT'S BOOK (MACMILLAN EDUCATION) |
| [L962–L1571](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L962-L1571) | const GLOBAL_READINGS_2_PAGES = [ |
| [L1572–L1575](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L1572-L1575) | GLOBAL READINGS 3 — LEVEL 3 STUDENT'S BOOK (MACMILLAN EDUCATION) |
| [L1576–L2153](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L1576-L2153) | const GLOBAL_READINGS_3_PAGES = [ |
| [L2154–L2239](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2154-L2239) | MONSTER EVOLUTION SYSTEM — STANDARDIZED EVOLUTION & THRESHOLDS (7 STAGES) |
| [L2240–L2245](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2240-L2245) | 4 DISTINCT SPECIES ARCHETYPES (SINGLE SOURCE OF TRUTH) |
| [L2246–L2491](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2246-L2491) | const ELEMENTAL_AVATARS = { |
| [L2492–L2495](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2492-L2495) | TERM 2 RESET CANCELLED — ARCHIVED XP RESTORATION (IDEMPOTENT, SAFE TO RE-RUN) |
| [L2496–L3073](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2496-L3073) | const LEGACY_MIGRATION_KEYS = [ |
| [L3074–L10422](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L3074-L10422) | 📘 Alice in Wonderland: Discrete Homework XP Tasks |
| [L10423–L11392](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10423-L11392) | CORE STORE ENGINE CLASS |
| [L11393–L11551](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11393-L11551) | 2. STUDENTS & ENROLLMENT (18 METHODS) |
| [L11552–L12339](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11552-L12339) | TRANSACTION-BASED XP ARCHITECTURE & AUDIT LEDGER |
| [L12340–L12586](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12340-L12586) | 2. CLASS CRUD & ATTENDANCE CALCULATIONS |
| [L12587–L12841](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12587-L12841) | 3. CURRICULUM HIERARCHY CRUD |
| [L12842–L13159](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12842-L13159) | 4. RESOURCE / GAME CRUD |
| [L13160–L13381](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13160-L13381) | 5. ASSIGNMENTS & HOMEWORK CRUD |
| [L13382–L14212](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13382-L14212) | 6. QUIZZES & ASSESSMENTS CRUD |
| [L14213–L14295](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14213-L14295) | getClassStory(classId = null, includeArchived = false) { |
| [L14296–L15171](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14296-L15171) | 8. UNIVERSAL ACTIVITY COMPLETION HOOK |
| [L15172–L15228](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15172-L15228) | CALENDAR EVENTS CRUD |
| [L15229–L15406](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15229-L15406) | UNIVERSAL RESTORE & ARCHIVE AUDIT ENGINE |
| [L15407–L15444](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15407-L15444) | STUDENT MOVEMENTS & ENROLLMENT |
| [L15445–L15560](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15445-L15560) | ENHANCED ENTITY EDITS (Assessments, Portfolios, Books, Objectives, Groups) |
| [L15561–L15643](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15561-L15643) | XP SKILLS MANAGEMENT (ClassDojo-style Positive & Needs Work Skills) |
| [L15644–L15738](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15644-L15738) | CLASSROOM REWARDS & REDEMPTION SYSTEM |
| [L15739–L15815](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15739-L15815) | BIG IDEAS CLASSROOM BOARD (ClassDojo-style Brainstorming & Projects) |
| [L15816–L15844](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15816-L15844) | ORIGINAL ADVENTURE AVATAR SYSTEM (6 Categories) |
| [L15845–L15945](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15845-L15945) | GROUP TOTAL XP & MONTHLY TEAM RACE XP |
| [L15946–L16002](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15946-L16002) | STUDENT AWARDS (SEPARATE FROM BADGE DEFINITIONS) |
| [L16003–L17280](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L16003-L17280) | PROGRESS CHECK ENGINE CRUD & PERSISTENCE METHODS |
| [L17281–L17628](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L17281-L17628) | MYSTERY BOXES, STUDENT INVENTORY & TRADING ENGINE |


#### Key Functions & Methods (showing 60 of 333)
| Line | Function / Method |
| :---: | :--- |
| [L2182](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2182) | `getStudentStage` |
| [L2232](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2232) | `getStageFromXP` |
| [L2276](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2276) | `getStudentMascot` |
| [L2298](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2298) | `getStudentSpeciesData` |
| [L2308](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2308) | `getStudentArchetype` |
| [L2321](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2321) | `resolveLedgerType` |
| [L2336](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2336) | `mergeDuplicateStudents` |
| [L2350](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2350) | `evaluateMonsterStage` |
| [L2383](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2383) | `updateStudentEvolution` |
| [L2387](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2387) | `syncAllStudentLevels` |
| [L2411](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2411) | `recalculateAllStudents` |
| [L2504](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2504) | `restoreStudentArchivedXP` |
| [L2521](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2521) | `restoreArchivedXP` |
| [L2550](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2550) | `archiveAndResetXP` |
| [L2561](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2561) | `promptDirectXPEdit` |
| [L7335](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L7335) | `getInitialState` |
| [L10427](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10427) | `store.constructor()` |
| [L10464](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10464) | `store.syncAllStudentLevels()` |
| [L10491](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10491) | `store.loadState()` |
| [L11258](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11258) | `store.saveState()` |
| [L11314](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11314) | `store.getStorageKey()` |
| [L11318](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11318) | `store.resetToDefaults()` |
| [L11324](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11324) | `store.resetAllStudentProgress()` |
| [L11355](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11355) | `store.subscribe()` |
| [L11362](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11362) | `store.notify()` |
| [L11370](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11370) | `store.setRole()` |
| [L11375](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11375) | `store.getActiveClass()` |
| [L11379](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11379) | `store.setActiveClass()` |
| [L11384](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11384) | `store.getActiveStudent()` |
| [L11388](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11388) | `store.setActiveStudent()` |
| [L11396](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11396) | `store.getStudents()` |
| [L11414](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11414) | `store.getStudentsByClass()` |
| [L11418](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11418) | `store.getStudent()` |
| [L11430](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11430) | `store.addStudent()` |
| [L11472](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11472) | `store.updateStudent()` |
| [L11492](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11492) | `store.archiveStudent()` |
| [L11512](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11512) | `store.removeStudentFromClass()` |
| [L11532](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11532) | `store.deleteStudent()` |
| [L11555](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11555) | `store.getStudentTotalXP()` |
| [L11562](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11562) | `store.getStudentLifetimeXP()` |
| [L11571](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11571) | `store.getXPTransactions()` |
| [L11581](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11581) | `store.getStudentXPTransactions()` |
| [L11585](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11585) | `store.getStudentXPHistory()` |
| [L11600](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11600) | `store.getAllXPTransactions()` |
| [L11608](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11608) | `store.giveXP()` |
| [L11809](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11809) | `store.getStudentById()` |
| [L11813](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11813) | `store.awardXP()` |
| [L11829](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11829) | `store.awardStudentXP()` |
| [L11840](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11840) | `store.recordManualXPEdit()` |
| [L11892](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11892) | `store.setStudentXP()` |
| [L11943](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11943) | `store.giveBatchFeedback()` |
| [L11997](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11997) | `store.getStudentClassroomSkillsTally()` |
| [L12021](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12021) | `store.adjustStudentXP()` |
| [L12059](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12059) | `store.voidXPTransaction()` |
| [L12092](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12092) | `store.restoreXPTransaction()` |
| [L12126](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12126) | `store.pushXPChange()` |
| [L12134](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12134) | `store.updateXPTransaction()` |
| [L12149](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12149) | `store.getXPReport()` |
| [L12205](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12205) | `store.getStudentSkills()` |
| [L12249](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12249) | `store.setManualSkillCefr()` |

---

### 📦 [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) — 16751 lines (1028.4 KB)

#### Section Banners (50)
| Lines | Section Title |
| :---: | :--- |
| [L117–L391](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L117-L391) | 1. INITIALIZATION & GLOBAL EVENT LISTENERS |
| [L392–L936](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L392-L936) | SUPABASE CLOUD DATABASE CONFIGURATION & MANAGEMENT MODAL CONTROLLER |
| [L937–L1130](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L937-L1130) | GLOBAL GAME LAUNCHER ROUTING |
| [L1131–L1211](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1131-L1211) | 4 ELEMENTAL SPECIES ARCHETYPES (LOCAL 3D RASTER MASCOTS) |
| [L1212–L1555](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1212-L1555) | CANONICAL STUDENT MONSTER AVATAR & STAGE RENDERER (3D RASTER MASCOTS) |
| [L1556–L1691](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1556-L1691) | 2. MODAL & CONFIRMATION CONTROLLERS |
| [L1692–L2709](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1692-L2709) | 3. ENTITY CRUD HANDLERS (STUDENTS, CLASSES, GAMES, CURRICULUM, ETC.) |
| [L2710–L3396](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L2710-L3396) | 4. STUDENT PROFILE MANAGEMENT CENTER (8 SUB-TABS) |
| [L3397–L3788](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3397-L3788) | 5. VIEW CONTROLLERS (STUDENTS, CLASSES, CURRICULUM, LIBRARY, ETC.) |
| [L3789–L4686](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3789-L4686) | CLASSROOM HUB (Heart of the Class: Visual Avatars, Groups, Points, Toolkit) |
| [L4687–L5179](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L4687-L5179) | CURRICULUM MANAGEMENT (Reordering, Units, Lessons, Objectives) |
| [L5180–L6394](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5180-L6394) | let libraryActiveCatalogTab = 'games'; // 'games' · 'worksheets' |
| [L6395–L6584](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6395-L6584) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6585–L6753](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6585-L6753) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6754–L6936](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6754-L6936) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L6937–L7168](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6937-L7168) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7169–L7419](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7169-L7419) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7420–L7643](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7420-L7643) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7644–L7797](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7644-L7797) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7798–L8014](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7798-L8014) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8015–L8121](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8015-L8121) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8122–L8191](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8122-L8191) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8192–L9739](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8192-L9739) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9740–L9900](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9740-L9900) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L9901–L10712](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9901-L10712) | function renderCurrentView() { |
| [L10713–L10768](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10713-L10768) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10769–L10900](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10769-L10900) | WORKSHEET CRUD HANDLERS |
| [L10901–L11058](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10901-L11058) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11059–L11152](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11059-L11152) | RUBRICS & CRITERIA HANDLERS |
| [L11153–L11282](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11153-L11282) | GAMIFICATION & BADGES HANDLERS |
| [L11283–L11420](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11283-L11420) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11421–L11424](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11421-L11424) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11425–L11537](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11425-L11537) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11538–L11741](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11538-L11741) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11742–L11765](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11742-L11765) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11766–L11981](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11766-L11981) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L11982–L12063](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11982-L12063) | CALENDAR EVENT HANDLERS |
| [L12064–L12142](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12064-L12142) | PORTFOLIO ARTIFACT HANDLERS |
| [L12143–L12200](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12143-L12200) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12201–L12230](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12201-L12230) | MOVE STUDENT HANDLERS |
| [L12231–L12243](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12231-L12243) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12244–L12267](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12244-L12267) | MESSAGE THREAD HANDLERS |
| [L12268–L12330](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12268-L12330) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12331–L12717](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12331-L12717) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12718–L15473](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12718-L15473) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L15474–L15658](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15474-L15658) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L15659–L16307](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15659-L16307) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L16308–L16359](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16308-L16359) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L16360–L16454](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16360-L16454) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L16455–L16751](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16455-L16751) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |


#### Key Functions & Methods (showing 60 of 536)
| Line | Function / Method |
| :---: | :--- |
| [L12](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12) | `showNotification` |
| [L120](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L120) | `initApp` |
| [L235](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L235) | `window.toggleRoleDropdown` |
| [L242](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L242) | `setupRoleSwitcher` |
| [L266](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L266) | `setupHeaderControls` |
| [L299](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L299) | `setupGlobalCloudSyncUI` |
| [L304](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L304) | `updateBadge` |
| [L354](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L354) | `window.triggerGlobalCloudSync` |
| [L381](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L381) | `window.handleCloudSyncButtonClick` |
| [L395](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L395) | `window.toggleCloudKeyVisibility` |
| [L401](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L401) | `window.openCloudDatabaseModal` |
| [L459](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L459) | `window.handleTestCloudConnection` |
| [L544](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L544) | `window.handleSaveCloudConfig` |
| [L642](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L642) | `window.handleCopyQuickConnectUrl` |
| [L670](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L670) | `window.handleManualCloudSync` |
| [L766](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L766) | `window.handleClearCloudCredentials` |
| [L775](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L775) | `populateHeaderClassSelect` |
| [L785](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L785) | `studentMiniAvatarHtml` |
| [L793](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L793) | `setHeaderPicture` |
| [L806](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L806) | `updateHeaderBadges` |
| [L838](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L838) | `populateHeaderStudentSelect` |
| [L868](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L868) | `window.triggerQuickSearch` |
| [L883](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L883) | `setupGlobalShortcuts` |
| [L897](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L897) | `handleHashRouting` |
| [L940](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L940) | `window.launchGame` |
| [L1041](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1041) | `closeTransientPopups` |
| [L1052](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1052) | `window.switchView` |
| [L1085](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1085) | `window.switchCurriculumBook` |
| [L1091](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1091) | `window.toggleLibraryManageMode` |
| [L1096](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1096) | `window.switchLibraryCatalogTab` |
| [L1101](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1101) | `window.switchAssessmentsSubTab` |
| [L1106](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1106) | `window.switchLibraryTab` |
| [L1112](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1112) | `window.openClass` |
| [L1122](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1122) | `getStudentAvatarEmoji` |
| [L1163](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1163) | `getStudentMascot` |
| [L1184](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1184) | `getStudentSpeciesData` |
| [L1193](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1193) | `getStudentArchetype` |
| [L1215](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1215) | `window.renderMonsterAvatar` |
| [L1237](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1237) | `window.renderMonsterStageBadge` |
| [L1274](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1274) | `getMonsterAsset` |
| [L1316](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1316) | `window.getIllustratedMonsterUrl` |
| [L1317](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1317) | `getIllustratedMonsterUrl` |
| [L1329](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1329) | `heroMonsterHtml` |
| [L1349](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1349) | `getStudentMonsterAvatarUrl` |
| [L1355](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1355) | `getStudentMonsterAvatarUrlCore` |
| [L1414](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1414) | `window.renderStudentMonsterCard` |
| [L1515](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1515) | `window.openAvatarSelector` |
| [L1520](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1520) | `calculateStudentProgressPct` |
| [L1529](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1529) | `determineStudentStatus` |
| [L1540](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1540) | `window.switchClassTab` |
| [L1551](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1551) | `window.switchStudentProfileTab` |
| [L1559](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1559) | `window.toggleCreateDropdown` |
| [L1568](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1568) | `window.toggleCardDropdown` |
| [L1589](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1589) | `closeAllCardMenus` |
| [L1594](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1594) | `window.toggleLibraryManageMode` |
| [L1602](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1602) | `window.openModal` |
| [L1617](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1617) | `window.closeModal` |
| [L1631](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1631) | `window.closeAllModals` |
| [L1638](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1638) | `window.confirmAction` |
| [L1659](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1659) | `window.handleExecuteConfirmedAction` |

---

### 📦 [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) — 10830 lines (429.3 KB)



#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) — 4614 lines (272.8 KB)



#### Key Functions & Methods (showing 60 of 97)
| Line | Function / Method |
| :---: | :--- |
| [L113](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L113) | `normalizeStageKey` |
| [L130](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L130) | `getSharedDefs` |
| [L413](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L413) | `renderPedestalDais` |
| [L431](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L431) | `renderContactShadow` |
| [L460](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L460) | `renderMonsterViewport` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L461) | `renderMonsterViewportBase` |
| [L561](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L561) | `wrapLayerSVG` |
| [L587](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L587) | `renderNearEvolveGlow` |
| [L607](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L607) | `renderMonsterSingleSVG` |
| [L608](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L608) | `renderMonsterSingleSVGBase` |
| [L710](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L710) | `renderMonsterImageViewport` |
| [L785](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L785) | `renderMonsterSVG` |
| [L804](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L804) | `renderMonsterLiveStage` |
| [L805](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L805) | `renderMonsterLiveStageBase` |
| [L978](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L978) | `renderBackgroundLayer` |
| [L1182](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1182) | `renderAuraLayer` |
| [L1327](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1327) | `renderEggWhole` |
| [L1354](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1354) | `renderEggCrackingShell` |
| [L1382](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1382) | `renderEggCrackingFace` |
| [L1408](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1408) | `renderEggCracking` |
| [L1413](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1413) | `renderWingsLayer` |
| [L1421](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1421) | `renderWingsLayerBase` |
| [L1516](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1516) | `renderTailLayer` |
| [L1522](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1522) | `renderSpeciesTail` |
| [L1554](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1554) | `renderTailLayerBase` |
| [L1637](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1637) | `isSatchelId` |
| [L1640](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1640) | `renderBackpackLayer` |
| [L1656](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1656) | `strapsFor` |
| [L1657](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1657) | `renderBackpackFrontStraps` |
| [L1669](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1669) | `renderSatchelFront` |
| [L1684](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1684) | `renderBackpackLayerRaw` |
| [L1752](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1752) | `speciesMotif` |
| [L1771](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1771) | `renderSpeciesPattern` |
| [L1783](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1783) | `renderSpeciesCrest` |
| [L1830](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1830) | `renderSpeciesEars` |
| [L1849](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1849) | `speciesCrestFor` |
| [L1857](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1857) | `getStageGeometry` |
| [L1863](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1863) | `getStageGeometryBase` |
| [L1896](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1896) | `creatureOf` |
| [L1900](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1900) | `withCreature` |
| [L1914](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1914) | `paletteKey` |
| [L1926](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1926) | `dragonGeometry` |
| [L1934](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1934) | `dragonHeadPath` |
| [L1943](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1943) | `dragonBodyPath` |
| [L1957](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1957) | `dragonClaws` |
| [L1968](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1968) | `renderDragonFins` |
| [L1978](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1978) | `renderDragonHorns` |
| [L1992](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L1992) | `renderDragonFeet` |
| [L2001](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2001) | `renderDragonArms` |
| [L2009](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2009) | `renderDragonTorso` |
| [L2051](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2051) | `renderDragonSnout` |
| [L2058](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2058) | `renderDragonFangs` |
| [L2066](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2066) | `renderDragonWings` |
| [L2102](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2102) | `renderDragonTail` |
| [L2133](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2133) | `renderDragonEggScales` |
| [L2141](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2141) | `renderDragonEggPeek` |
| [L2157](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2157) | `renderCreatureParts` |
| [L2179](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2179) | `isOwnPart` |
| [L2185](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2185) | `isCapeId` |
| [L2186](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js#L2186) | `renderCapeBack` |

---

### 📦 [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) — 3931 lines (199.1 KB)

#### Section Banners (3)
| Lines | Section Title |
| :---: | :--- |
| [L716–L2262](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L716-L2262) | picture cache (IndexedDB): finished avatar pictures survive a page reload ---------- |
| [L2263–L2932](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L2263-L2932) | Game Maker & 3D Stadium Avatar Bridge ---------- |
| [L2933–L3931](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L2933-L3931) | for the shop & unified studio: item facts, try-on, style and wearing ---------- |


#### Key Functions & Methods (showing 60 of 144)
| Line | Function / Method |
| :---: | :--- |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L20) | `withVer` |
| [L46](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L46) | `headFix` |
| [L235](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L235) | `auraUrl` |
| [L238](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L238) | `petById` |
| [L243](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L243) | `petImageUrl` |
| [L263](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L263) | `pickerCategories` |
| [L278](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L278) | `allItemCount` |
| [L282](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L282) | `inClassMode` |
| [L327](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L327) | `prettyName` |
| [L378](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L378) | `client` |
| [L379](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L379) | `store` |
| [L380](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L380) | `esc` |
| [L381](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L381) | `firstName` |
| [L384](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L384) | `monstersHidden` |
| [L385](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L385) | `mode` |
| [L387](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L387) | `setMode` |
| [L392](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L392) | `lockMode` |
| [L395](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L395) | `rerender` |
| [L400](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L400) | `loadImg` |
| [L409](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L409) | `seedBuiltinDefaults` |
| [L454](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L454) | `cleanApprovedForSave` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L461) | `saveLocal` |
| [L472](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L472) | `nowIso` |
| [L474](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L474) | `mergeDocs` |
| [L497](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L497) | `markRemoved` |
| [L508](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L508) | `readSyncRow` |
| [L515](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L515) | `hiddenRow` |
| [L518](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L518) | `writeHeadRows` |
| [L535](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L535) | `readHeadRows` |
| [L551](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L551) | `decodeDataUrlToArrayBuffer` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L563) | `fetchLocal3dHead` |
| [L571](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L571) | `getHead3d` |
| [L589](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L589) | `preloadHeads3d` |
| [L636](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L636) | `writeSyncRow` |
| [L658](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L658) | `readJson` |
| [L669](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L669) | `writeJson` |
| [L673](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L673) | `fetchHead` |
| [L677](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L677) | `fromLocalDev` |
| [L683](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L683) | `fromCloud` |
| [L693](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L693) | `fetchEmotionHead` |
| [L711](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L711) | `fetchWear` |
| [L719](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L719) | `picCacheOpen` |
| [L732](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L732) | `headKey` |
| [L738](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L738) | `picSig` |
| [L741](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L741) | `picCacheGet` |
| [L751](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L751) | `picCachePut` |
| [L759](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L759) | `equipSignature` |
| [L762](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L762) | `load` |
| [L871](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L871) | `studentRecord` |
| [L884](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L884) | `equippedOf` |
| [L896](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L896) | `avatarEquipFromMonster` |
| [L918](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L918) | `effectiveWear` |
| [L937](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L937) | `studentOwnsItem` |
| [L978](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L978) | `pupilLevel` |
| [L989](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L989) | `itemLockInfo` |
| [L1008](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1008) | `medianOf` |
| [L1014](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1014) | `analyzeHead` |
| [L1022](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1022) | `samplePatch` |
| [L1186](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1186) | `getGradedBody` |
| [L1249](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1249) | `getGradedLeg` |

---

### 📦 [js/island-curriculum-data.js](file:///C:/Users/maysa/Desktop/DV/js/island-curriculum-data.js) — 3813 lines (202.6 KB)

#### Section Banners (2)
| Lines | Section Title |
| :---: | :--- |
| [L63–L1912](file:///C:/Users/maysa/Desktop/DV/js/island-curriculum-data.js#L63-L1912) | GRADE 3 — GLOBAL READINGS 2 (UNITS 1, 2, 3) |
| [L1913–L3813](file:///C:/Users/maysa/Desktop/DV/js/island-curriculum-data.js#L1913-L3813) | GRADE 4 — GLOBAL READINGS 3 (UNITS 1, 2, 3) |


#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/ui.js](file:///C:/Users/maysa/Desktop/DV/js/ui.js) — 2815 lines (125.4 KB)

#### Section Banners (7)
| Lines | Section Title |
| :---: | :--- |
| [L29–L143](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L29-L143) | SCREEN TRANSITIONS & NAVIGATION |
| [L144–L281](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L144-L281) | MAIN HUB SCREEN (SELECT GAME MODE) |
| [L282–L974](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L282-L974) | DETECTIVE PREPARATION (WARM-UP ACTIVITIES) |
| [L975–L1059](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L975-L1059) | PERSISTENT STICKY QUESTION BOARD MODAL |
| [L1060–L1812](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L1060-L1812) | SECTION 2: WHO STOLE THE TREASURE (ORIGINAL INVESTIGATION GAME UNCHANGED) |
| [L1813–L2673](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L1813-L2673) | INVESTIGATION BOARD & SUSPECTS |
| [L2674–L2815](file:///C:/Users/maysa/Desktop/DV/js/ui.js#L2674-L2815) | GLOBAL EVENTS & FULLSCREEN & CONFETTI |


#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) — 2572 lines (204.1 KB)



#### Key Functions & Methods (showing 60 of 160)
| Line | Function / Method |
| :---: | :--- |
| [L51](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L51) | `window.boxTierInfo` |
| [L58](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L58) | `clone` |
| [L59](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L59) | `esc` |
| [L60](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L60) | `uid` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L61) | `notify` |
| [L62](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L62) | `rerender` |
| [L65](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L65) | `data` |
| [L159](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L159) | `flushSave` |
| [L160](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L160) | `save` |
| [L163](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L163) | `wallet` |
| [L172](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L172) | `balance` |
| [L173](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L173) | `log` |
| [L178](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L178) | `hasGrant` |
| [L188](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L188) | `grant` |
| [L199](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L199) | `spend` |
| [L204](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L204) | `refund` |
| [L211](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L211) | `allItems` |
| [L212](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L212) | `findItem` |
| [L213](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L213) | `levelOf` |
| [L214](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L214) | `reqLevel` |
| [L216](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L216) | `isLevelReward` |
| [L217](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L217) | `shopLevel` |
| [L218](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L218) | `isOwned` |
| [L224](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L224) | `isAvailable` |
| [L230](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L230) | `itemPrice` |
| [L235](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L235) | `inSeason` |
| [L241](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L241) | `canSell` |
| [L250](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L250) | `isOff` |
| [L251](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L251) | `shopItems` |
| [L257](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L257) | `buyItem` |
| [L285](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L285) | `boxesBoughtThisWeek` |
| [L289](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L289) | `boxesLeftThisWeek` |
| [L290](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L290) | `buyBox` |
| [L306](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L306) | `weekStart` |
| [L308](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L308) | `isRealPrizePriv` |
| [L312](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L312) | `realPrizesUsedThisWeek` |
| [L321](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L321) | `usedThisWeek` |
| [L325](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L325) | `privilege` |
| [L326](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L326) | `requestPrivilege` |
| [L339](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L339) | `decide` |
| [L350](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L350) | `isRealPrizeReq` |
| [L354](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L354) | `handOutCount` |
| [L355](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L355) | `undoPurchase` |
| [L395](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L395) | `CCo` |
| [L396](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L396) | `cosEntry` |
| [L403](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L403) | `ownedMonsterIds` |
| [L410](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L410) | `setTitleFor` |
| [L415](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L415) | `setTitleItems` |
| [L419](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L419) | `findExtra` |
| [L424](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L424) | `extraOwned` |
| [L428](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L428) | `extraPrice` |
| [L429](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L429) | `touchCos` |
| [L430](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L430) | `buyExtra` |
| [L446](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L446) | `giveExtra` |
| [L454](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L454) | `equipExtra` |
| [L464](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L464) | `equippedExtras` |
| [L490](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L490) | `challengeEntry` |
| [L497](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L497) | `xpLogFor` |
| [L508](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L508) | `challengeProgress` |
| [L533](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L533) | `challengeForItem` |

---

### 📦 [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) — 1981 lines (183.8 KB)



#### Key Functions & Methods (showing 59 of 59)
| Line | Function / Method |
| :---: | :--- |
| [L7](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L7) | `monMove` |
| [L11](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L11) | `esc` |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L20) | `lastTxFor` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L27) | `paintUndoBtn` |
| [L31](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L31) | `showBoardToast` |
| [L40](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L40) | `weekStartMs` |
| [L48](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L48) | `goalKey` |
| [L49](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L49) | `loadGoal` |
| [L58](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L58) | `isDaily` |
| [L59](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L59) | `bonusOf` |
| [L60](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L60) | `todayKey` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L61) | `goalLockKey` |
| [L62](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L62) | `isWon` |
| [L63](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L63) | `isPaid` |
| [L69](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L69) | `saveGoal` |
| [L73](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L73) | `loadAbsent` |
| [L77](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L77) | `saveAbsent` |
| [L79](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L79) | `students` |
| [L101](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L101) | `goalProgress` |
| [L213](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L213) | `discOn` |
| [L215](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L215) | `flagOf` |
| [L216](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L216) | `stages` |
| [L217](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L217) | `stageBadge` |
| [L218](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L218) | `stageStrip` |
| [L373](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L373) | `getTeamThemeMeta` |
| [L396](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L396) | `whyNow` |
| [L401](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L401) | `amtNow` |
| [L406](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L406) | `lessonModeOn` |
| [L409](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L409) | `setLessonMode` |
| [L413](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L413) | `customLabel` |
| [L414](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L414) | `whyBar` |
| [L431](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L431) | `addLabel` |
| [L800](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L800) | `ensureCss` |
| [L805](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L805) | `fmt` |
| [L806](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L806) | `paintClock` |
| [L812](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L812) | `stopTimer` |
| [L813](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L813) | `tick` |
| [L834](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L834) | `goalIcon` |
| [L851](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L851) | `paintGoal` |
| [L894](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L894) | `confettiBurst` |
| [L900](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L900) | `payBonus` |
| [L922](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L922) | `celebrate` |
| [L945](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L945) | `resetBar` |
| [L950](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L950) | `goalEditor` |
| [L954](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L954) | `opt` |
| [L963](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L963) | `pick` |
| [L996](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L996) | `todayChips` |
| [L1015](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1015) | `closeMenus` |
| [L1018](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1018) | `hatFor` |
| [L1023](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1023) | `paintHat` |
| [L1055](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1055) | `hashStr` |
| [L1060](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1060) | `petImgForHero` |
| [L1064](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1064) | `resolvedSquads` |
| [L1105](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1105) | `quadWant` |
| [L1135](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1135) | `renderCampsBoard` |
| [L1270](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1270) | `render` |
| [L1351](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1351) | `paintTeamScores` |
| [L1386](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1386) | `totals` |
| [L1393](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1393) | `pupilSound` |

---

### 📦 [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) — 1903 lines (85.1 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L321–L458](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L321-L458) | 1. STUDENTS CRUD (Full student roster & attributes in PostgreSQL) |
| [L459–L517](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L459-L517) | 2. TEACHER NOTES TABLE (PostgreSQL) |
| [L518–L597](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L518-L597) | 3. ASSESSMENT RESULTS TABLE (PostgreSQL) |
| [L598–L675](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L598-L675) | 4. XP AUDIT LEDGER (PostgreSQL) |
| [L676–L696](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L676-L696) | 5. ATTENDANCE (PostgreSQL) |
| [L697–L753](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L697-L753) | 5B. CLASSES COHORT TABLE (PostgreSQL) |
| [L754–L1029](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L754-L1029) | 6. EDUCATIONAL RESOURCES & LIBRARY (PostgreSQL / Supabase) |
| [L1030–L1088](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1030-L1088) | 7. REALTIME MULTI-DEVICE SUBSCRIPTIONS |
| [L1089–L1903](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1089-L1903) | 7. TWO-WAY STORE SYNCHRONIZATION (Authoritative Supabase -> Store) |


#### Key Functions & Methods (showing 10 of 10)
| Line | Function / Method |
| :---: | :--- |
| [L1428](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1428) | `toSupabaseRecord` |
| [L1476](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1476) | `fromSupabaseRecord` |
| [L1532](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1532) | `syncWithSupabaseCloud` |
| [L1604](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1604) | `forcePushToSupabase` |
| [L1674](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1674) | `safeSyncStudentToSupabase` |
| [L1719](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1719) | `safeBackgroundSupabaseSync` |
| [L1765](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1765) | `pushStudentXPBatch` |
| [L1809](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1809) | `markXpIntent` |
| [L1860](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1860) | `forcePushTerm2ResetToCloud` |
| [L1871](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1871) | `syncSingleStudentXP` |

---

### 📦 [js/avatar-3d-engine.js](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js) — 1847 lines (78.9 KB)



#### Key Functions & Methods (showing 16 of 16)
| Line | Function / Method |
| :---: | :--- |
| [L17](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L17) | `getTHREE` |
| [L21](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L21) | `clamp` |
| [L25](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L25) | `smoothstep` |
| [L35](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L35) | `ensureStandaloneFloatPosition` |
| [L69](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L69) | `fetchGlbBuffer` |
| [L80](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L80) | `parseGlbBuffer` |
| [L89](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L89) | `loadCachedGlb` |
| [L93](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L93) | `normalizeModelToHeight` |
| [L115](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L115) | `normalizeItemToSize` |
| [L137](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L137) | `paintKidGeometryColors` |
| [L258](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L258) | `applyItemFallbackMaterial` |
| [L282](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L282) | `autoRigHumanoidScene` |
| [L568](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L568) | `quatArray` |
| [L582](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L582) | `createBuiltinClips` |
| [L689](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L689) | `exportObjString` |
| [L719](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js#L719) | `findBone` |

---

### 📦 [js/expedition-ui.js](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js) — 1731 lines (74.1 KB)

#### Section Banners (12)
| Lines | Section Title |
| :---: | :--- |
| [L28–L143](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L28-L143) | SECTION 0: EXPEDITION TRAINING RENDERERS |
| [L144–L221](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L144-L221) | MINI-GAME 1: LOOK & FIND |
| [L222–L303](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L222-L303) | MINI-GAME 2: MATCH THE WORD |
| [L304–L385](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L304-L385) | MINI-GAME 3: WHAT AM I? (SHORT RIDDLES) |
| [L386–L496](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L386-L496) | MINI-GAME 4: 8-SECOND VISUAL MEMORY |
| [L497–L600](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L497-L600) | MINI-GAME 5: THE EXPLORER'S BACKPACK |
| [L601–L682](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L601-L682) | MINI-GAME 6: WHICH ONE? |
| [L683–L765](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L683-L765) | MINI-GAME 7: USE THE WORD & PREDICT |
| [L766–L839](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L766-L839) | TRANSITION: EXPEDITION READY! |
| [L840–L1393](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L840-L1393) | MAIN STORY SCENES RENDERER (10 SEQUENTIAL SCENES) |
| [L1394–L1647](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L1394-L1647) | STORY ACTIONS & HANDLERS |
| [L1648–L1731](file:///C:/Users/maysa/Desktop/DV/js/expedition-ui.js#L1648-L1731) | EXPEDITION DEBRIEF & PODIUM |


#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) — 1660 lines (76.2 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L208–L243](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L208-L243) | BRUTE-FORCE RATE LIMITER |
| [L244–L363](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L244-L363) | CRYPTOGRAPHY: SHA-256, AES-256-GCM PAIRING & PBKDF2 OFFLINE RESCUE |
| [L364–L768](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L364-L768) | CYBER-GLASS LOCK SCREEN STYLES & UI RENDERER (AGENTS.md §1.1) |
| [L769–L926](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L769-L926) | 1-TAP PHONE CODE GENERATOR (ON SIGNED-IN PHONE / LAPTOP) |
| [L927–L1146](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L927-L1146) | VERIFICATION HANDLERS (6-DIGIT PHONE CODE, EMAIL LINK, PASSWORD, OFFLINE) |
| [L1147–L1292](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1147-L1292) | UNLOCK / LOCK TRANSITIONS & HEADER STATUS |
| [L1293–L1370](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1293-L1370) | SMARTBOARD IDLE AUTO-LOCK ENGINE |
| [L1371–L1539](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1371-L1539) | SECURITY, PASSWORD & PLATFORM REFRESH MODAL |
| [L1540–L1660](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1540-L1660) | SUBPAGE GUARD & INITIAL BOOTSTRAP |


#### Key Functions & Methods (showing 60 of 62)
| Line | Function / Method |
| :---: | :--- |
| [L68](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L68) | `esc` |
| [L74](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L74) | `bytesToB64` |
| [L80](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L80) | `b64ToBytes` |
| [L86](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L86) | `bytesToHex` |
| [L90](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L90) | `required` |
| [L95](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L95) | `getClient` |
| [L101](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L101) | `isTrustedDevice` |
| [L105](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L105) | `setTrustedDevice` |
| [L122](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L122) | `scrubLocalSupabaseTokens` |
| [L133](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L133) | `scrubSessionSupabaseTokens` |
| [L144](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L144) | `signedIn` |
| [L145](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L145) | `isUnlocked` |
| [L147](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L147) | `canSyncCloud` |
| [L153](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L153) | `safeNext` |
| [L163](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L163) | `maskEmail` |
| [L175](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L175) | `getSavedEmail` |
| [L179](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L179) | `saveEmailHint` |
| [L183](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L183) | `isNetworkError` |
| [L188](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L188) | `checkInternetTrulyDown` |
| [L211](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L211) | `getLimiter` |
| [L219](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L219) | `saveLimiter` |
| [L223](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L223) | `clearLimiter` |
| [L227](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L227) | `getCooldownRemainingSec` |
| [L234](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L234) | `recordFailedAttempt` |
| [L247](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L247) | `sha256Hex` |
| [L253](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L253) | `derivePairingAesKey` |
| [L265](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L265) | `encryptPairingPayload` |
| [L282](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L282) | `decryptPairingPayload` |
| [L288](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L288) | `deriveHashHex` |
| [L300](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L300) | `verifyOfflinePassphrase` |
| [L317](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L317) | `saveCustomOfflinePassphrase` |
| [L333](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L333) | `generateRandomRescuePhrase` |
| [L351](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L351) | `shuffleKeypadDigits` |
| [L367](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L367) | `injectAuthStyles` |
| [L425](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L425) | `renderLockUI` |
| [L594](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L594) | `bindLockEvents` |
| [L721](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L721) | `focusActiveInput` |
| [L772](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L772) | `closePhoneCodeModal` |
| [L779](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L779) | `openPhoneCodeModal` |
| [L827](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L827) | `issueNewCodeIntoModal` |
| [L930](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L930) | `handleVerifyPhoneCode` |
| [L1008](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1008) | `handleSendEmailLink` |
| [L1061](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1061) | `handlePasswordSignIn` |
| [L1113](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1113) | `handleOfflineUnlock` |
| [L1150](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1150) | `completeOnlineUnlock` |
| [L1168](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1168) | `finishUnlockTransition` |
| [L1210](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1210) | `updateSyncIndicatorForMode` |
| [L1232](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1232) | `lockPlatform` |
| [L1279](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1279) | `signOutDevice` |
| [L1296](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1296) | `getIdleMinutes` |
| [L1304](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1304) | `setIdleMinutes` |
| [L1310](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1310) | `touchActivity` |
| [L1315](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1315) | `showIdleWarning` |
| [L1329](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1329) | `hideIdleWarning` |
| [L1335](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1335) | `startIdleMonitor` |
| [L1374](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1374) | `openSecurityModal` |
| [L1462](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1462) | `flashSecMsg` |
| [L1535](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1535) | `closeSecurityModal` |
| [L1543](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1543) | `getRelativePageFromRoot` |
| [L1551](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1551) | `redirectToMainGate` |

---

### 📦 [js/progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) — 1583 lines (107.1 KB)

#### Section Banners (14)
| Lines | Section Title |
| :---: | :--- |
| [L33–L140](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L33-L140) | VIEW MODE ROUTER |
| [L141–L190](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L141-L190) | 1. MAIN PROGRESS CHECK VIEW |
| [L191–L322](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L191-L322) | 2. HOME VIEW (THE OVERVIEW & ACTION CARDS) |
| [L323–L679](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L323-L679) | 3. ENTER RESULTS VIEW (AUTHENTIC FOUR-SKILL GRADEBOOK TABLE) |
| [L680–L784](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L680-L784) | 4. VIEW CLASS RESULTS VIEW (CLEAN READ-ONLY SUMMARY) |
| [L785–L930](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L785-L930) | 5. INTERACTIVE SPEAKING RUBRIC MODAL / DRAWER |
| [L931–L1036](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L931-L1036) | 6. PRINTABLE PROGRESS CHECK (STUDENT WORKSHEET & TEACHER SHEET) |
| [L1037–L1114](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1037-L1114) | PART A — READING COMPREHENSION (/10) |
| [L1115–L1118](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1115-L1118) | PART B — LISTENING COMPREHENSION (/10) |
| [L1119–L1210](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1119-L1210) | '<div style="margin-bottom:22px; page-break-before:auto;">' + |
| [L1211–L1246](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1211-L1246) | PART C — WRITING (/10) |
| [L1247–L1461](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1247-L1461) | PART D — SPEAKING & OBSERVATION (/10) |
| [L1462–L1492](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1462-L1492) | 7. CLEAN VECTOR SVG ILLUSTRATIONS FOR STUDENT WORKSHEETS |
| [L1493–L1583](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1493-L1583) | 8. SMARTBOARD SCREEN TEST RUNNER MODAL |


#### Key Functions & Methods (showing 23 of 23)
| Line | Function / Method |
| :---: | :--- |
| [L37](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L37) | `window.setProgressCheckViewMode` |
| [L54](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L54) | `window.triggerManualCloudSync` |
| [L75](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L75) | `window.switchProgressCheckSelection` |
| [L80](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L80) | `window.switchProgressCheckClass` |
| [L96](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L96) | `window.openProgressCheckForClass` |
| [L127](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L127) | `window.goToProgressCheckStep` |
| [L145](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L145) | `window.renderProgressCheckView` |
| [L195](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L195) | `renderHomeViewHTML` |
| [L327](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L327) | `renderEnterResultsViewHTML` |
| [L494](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L494) | `window.updateRowTotal` |
| [L530](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L530) | `window.getStudentGradebookRowData` |
| [L561](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L561) | `window.saveSingleStudentGradebookRow` |
| [L622](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L622) | `window.saveAllGradebookResults` |
| [L684](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L684) | `renderViewResultsViewHTML` |
| [L789](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L789) | `window.openSpeakingRubricModal` |
| [L882](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L882) | `window.selectRubricPoint` |
| [L916](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L916) | `window.applySpeakingRubricScore` |
| [L936](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L936) | `window.openPrintableProgressCheck` |
| [L1007](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1007) | `renderStudentWorksheetPrintableHTML` |
| [L1272](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1272) | `renderTeacherSheetPrintableHTML` |
| [L1465](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1465) | `renderVectorSVG` |
| [L1497](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1497) | `window.openClassGameModal` |
| [L1515](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1515) | `renderSmartboardModalBody` |

---

### 📦 [js/app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js) — 1580 lines (58.7 KB)

#### Section Banners (2)
| Lines | Section Title |
| :---: | :--- |
| [L1343–L1459](file:///C:/Users/maysa/Desktop/DV/js/app.js#L1343-L1459) | FAILSAFE LOCAL-FIRST QUICK XP HANDLER |
| [L1460–L1580](file:///C:/Users/maysa/Desktop/DV/js/app.js#L1460-L1580) | DIRECT XP EDIT DIALOG CONTROLLER |


#### Key Functions & Methods (showing 3 of 3)
| Line | Function / Method |
| :---: | :--- |
| [L1346](file:///C:/Users/maysa/Desktop/DV/js/app.js#L1346) | `window.addQuickXP` |
| [L1463](file:///C:/Users/maysa/Desktop/DV/js/app.js#L1463) | `window.openDirectXPEdit` |
| [L1548](file:///C:/Users/maysa/Desktop/DV/js/app.js#L1548) | `renderCardHeader` |

---

### 📦 [js/room-ui.js](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js) — 1393 lines (58.3 KB)

#### Section Banners (5)
| Lines | Section Title |
| :---: | :--- |
| [L41–L187](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js#L41-L187) | CARTOON ROOM RENDERING WITH REAL SVG OBJECTS |
| [L188–L303](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js#L188-L303) | POINTER EVENTS DRAG-AND-DROP PHYSICS |
| [L304–L433](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js#L304-L433) | DROP EVALUATION LOGIC |
| [L434–L581](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js#L434-L581) | CONTAINER & SEARCH INTERACTIONS |
| [L582–L1393](file:///C:/Users/maysa/Desktop/DV/js/room-ui.js#L582-L1393) | LEVEL SCREEN ROUTING |


#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/doc-camera.js](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js) — 1391 lines (67.9 KB)

#### Section Banners (2)
| Lines | Section Title |
| :---: | :--- |
| [L65–L931](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L65-L931) | Polyphonic Web Audio Feedback (AGENTS.md §1.3) ---------- |
| [L932–L1391](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L932-L1391) | Real-Time Local Optical Motion Tracker (Zero CDN, 100% Private) ---------- |


#### Key Functions & Methods (showing 33 of 33)
| Line | Function / Method |
| :---: | :--- |
| [L66](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L66) | `playChime` |
| [L94](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L94) | `injectStyles` |
| [L257](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L257) | `buildOverlay` |
| [L478](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L478) | `setStatus` |
| [L487](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L487) | `applyImageFilters` |
| [L498](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L498) | `setPreset` |
| [L510](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L510) | `applyTransform` |
| [L522](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L522) | `drawRoundedPill` |
| [L536](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L536) | `renderStrokes` |
| [L589](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L589) | `renderSpotlight` |
| [L618](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L618) | `updateRulerLayout` |
| [L632](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L632) | `updateCurtainLayout` |
| [L639](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L639) | `resizeCanvases` |
| [L656](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L656) | `setTool` |
| [L671](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L671) | `captureFreezeFrame` |
| [L680](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L680) | `renderPinTray` |
| [L713](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L713) | `pinCurrentPage` |
| [L723](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L723) | `toggleFreeze` |
| [L753](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L753) | `toggleSplitMode` |
| [L773](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L773) | `formatTimer` |
| [L779](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L779) | `stopTimer` |
| [L787](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L787) | `cycleTimer` |
| [L812](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L812) | `saveSnapshotPNG` |
| [L836](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L836) | `stopStream` |
| [L844](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L844) | `populateCameras` |
| [L866](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L866) | `startCamera` |
| [L921](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L921) | `commitTextLabel` |
| [L933](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L933) | `stopMotionLoop` |
| [L947](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L947) | `stepMotionTracker` |
| [L1056](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L1056) | `toggleMotionTrack` |
| [L1073](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L1073) | `bindEvents` |
| [L1344](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L1344) | `open` |
| [L1359](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js#L1359) | `close` |

---

### 📦 [js/simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) — 1223 lines (58.1 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L16–L90](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L16-L90) | 1. COMMAND BANK & PEDAGOGICAL CATEGORIES |
| [L91–L237](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L91-L237) | 2. PROCEDURAL SOUND ENGINE (NO BROKEN ASSETS) |
| [L238–L311](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L238-L311) | 3. PROCEDURAL CONFETTI GENERATOR |
| [L312–L572](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L312-L572) | 4. SIMON SAYS GAME CONTROLLER |
| [L573–L694](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L573-L694) | 5. TEACHER MANUAL ELIMINATION MODAL & ROSTER MANAGEMENT |
| [L695–L1024](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L695-L1024) | 6. PROJECTOR-READY HTML UI RENDERERS |
| [L1025–L1096](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1025-L1096) | 7. ELIMINATION CONFIRMATION DIALOG (TEACHER-CONTROLLED) |
| [L1097–L1154](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1097-L1154) | 8. SETTINGS & CONTROLS |
| [L1155–L1223](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1155-L1223) | 9. TOOLKIT TAB VIEW & PROJECTOR MODAL LAUNCHERS |


#### Key Functions & Methods (showing 4 of 4)
| Line | Function / Method |
| :---: | :--- |
| [L1159](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1159) | `window.renderToolkitSimonView` |
| [L1189](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1189) | `gradeForClass` |
| [L1199](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1199) | `window.openSimonSaysGrade` |
| [L1209](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js#L1209) | `window.openSimonSaysModal` |

---

### 📦 [js/monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) — 1172 lines (270.6 KB)



#### Key Functions & Methods (showing 8 of 8)
| Line | Function / Method |
| :---: | :--- |
| [L1033](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1033) | `byId` |
| [L1038](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1038) | `getDataUri` |
| [L1048](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1048) | `setPose` |
| [L1064](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1064) | `cyclePose` |
| [L1073](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1073) | `install` |
| [L1105](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1105) | `renderSvg` |
| [L1129](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1129) | `renderHtml` |
| [L1143](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1143) | `thumbnailHtml` |

---

### 📦 [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) — 1151 lines (128.6 KB)

#### Section Banners (1)
| Lines | Section Title |
| :---: | :--- |
| [L628–L1151](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L628-L1151) | one-page class report (print, A4 landscape) |


#### Key Functions & Methods (showing 60 of 86)
| Line | Function / Method |
| :---: | :--- |
| [L10](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L10) | `esc` |
| [L15](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L15) | `window.EAAOpenExamReport` |
| [L26](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L26) | `dayStart` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L27) | `txOf` |
| [L42](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L42) | `dayKey` |
| [L43](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L43) | `setPaused` |
| [L49](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L49) | `analyse` |
| [L84](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L84) | `gradeOfClass` |
| [L85](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L85) | `hwList` |
| [L90](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L90) | `hwState` |
| [L106](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L106) | `recOf` |
| [L107](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L107) | `worksheetsOf` |
| [L113](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L113) | `duplicatesMap` |
| [L124](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L124) | `overdue` |
| [L129](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L129) | `diagnose` |
| [L156](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L156) | `supportAll` |
| [L157](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L157) | `supportOn` |
| [L158](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L158) | `supportGet` |
| [L159](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L159) | `supportSet` |
| [L169](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L169) | `awayAll` |
| [L170](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L170) | `awayOn` |
| [L171](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L171) | `awaySet` |
| [L174](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L174) | `ladderAll` |
| [L184](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L184) | `stageOf` |
| [L186](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L186) | `ladderGet` |
| [L187](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L187) | `ladderAdd` |
| [L191](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L191) | `skillsOf` |
| [L193](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L193) | `skLevel` |
| [L195](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L195) | `skillChips` |
| [L203](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L203) | `classSkills` |
| [L212](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L212) | `quizOf` |
| [L214](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L214) | `rediagnose` |
| [L220](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L220) | `rowsFor` |
| [L253](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L253) | `ago` |
| [L257](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L257) | `feedFor` |
| [L269](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L269) | `xpBanner` |
| [L371](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L371) | `ensureCss` |
| [L378](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L378) | `sum` |
| [L379](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L379) | `dayLabels` |
| [L384](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L384) | `xpCell` |
| [L390](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L390) | `hwCell` |
| [L394](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L394) | `tableHtml` |
| [L398](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L398) | `tot` |
| [L432](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L432) | `refreshTable` |
| [L435](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L435) | `homeworkHtml` |
| [L453](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L453) | `perDayHtml` |
| [L460](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L460) | `dataChecksHtml` |
| [L475](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L475) | `drawer` |
| [L513](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L513) | `quietBanner` |
| [L518](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L518) | `kpiHtml` |
| [L533](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L533) | `panelsHtml` |
| [L540](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L540) | `refreshAll` |
| [L545](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L545) | `loadSheet` |
| [L559](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L559) | `reportsTabHtml` |
| [L569](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L569) | `homeworkTabHtml` |
| [L577](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L577) | `toolsTabHtml` |
| [L588](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L588) | `render` |
| [L594](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L594) | `chip` |
| [L595](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L595) | `rng` |
| [L596](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L596) | `htab` |

---

### 📦 [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) — 1091 lines (138.6 KB)



#### Key Functions & Methods (showing 60 of 67)
| Line | Function / Method |
| :---: | :--- |
| [L33](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L33) | `esc` |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L34) | `pad` |
| [L35](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L35) | `ymd` |
| [L36](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L36) | `parse` |
| [L37](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L37) | `monday` |
| [L38](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L38) | `classes` |
| [L39](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L39) | `shortName` |
| [L42](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L42) | `store` |
| [L43](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L43) | `customEvents` |
| [L44](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L44) | `saveEvents` |
| [L45](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L45) | `seedOnce` |
| [L53](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L53) | `retitleOnce` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L61) | `shortenOnce` |
| [L69](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L69) | `g3Titles` |
| [L77](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L77) | `moonOnce` |
| [L88](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L88) | `moonNoteOnce` |
| [L100](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L100) | `monaOnce` |
| [L111](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L111) | `showOnce` |
| [L122](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L122) | `mountainOnce` |
| [L140](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L140) | `mountainSplitOnce` |
| [L155](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L155) | `u4ReviewOnce` |
| [L165](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L165) | `quizSpeakOnce` |
| [L175](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L175) | `weekPlanOnce` |
| [L194](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L194) | `mondayG3Once` |
| [L207](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L207) | `rev1NoteOnce` |
| [L215](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L215) | `rev1aOnce` |
| [L224](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L224) | `g3QuizOnce` |
| [L236](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L236) | `g3RevOnce` |
| [L250](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L250) | `wed28Once` |
| [L282](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L282) | `fri30Once` |
| [L304](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L304) | `wed28PlansOnce` |
| [L341](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L341) | `retireThemesOnce` |
| [L349](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L349) | `weekNov2Once` |
| [L410](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L410) | `bookWeekNov2Once` |
| [L460](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L460) | `petShopLinkOnce` |
| [L475](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L475) | `weekPlansOnce` |
| [L492](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L492) | `movieAndEzPetWeekOnce` |
| [L521](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L521) | `weekNov9Once` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L563) | `talkShowOnce` |
| [L580](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L580) | `unit5RevisionGamesOnce` |
| [L634](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L634) | `weekNov23Once` |
| [L688](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L688) | `friNov27Once` |
| [L721](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L721) | `monDec7Once` |
| [L745](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L745) | `monDec7StarNameOnce` |
| [L759](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L759) | `tueFriDec8to11MakeupOnce` |
| [L811](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L811) | `shiftDec10to16Once` |
| [L873](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L873) | `ensureSeeded` |
| [L876](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L876) | `lessonsOn` |
| [L886](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L886) | `eventsOn` |
| [L913](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L913) | `css` |
| [L914](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L914) | `evHtml` |
| [L918](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L918) | `head` |
| [L930](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L930) | `monthHtml` |
| [L940](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L940) | `weekHtml` |
| [L949](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L949) | `linksOf` |
| [L963](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L963) | `add` |
| [L980](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L980) | `k12TextOf` |
| [L995](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L995) | `linkBtns` |
| [L1007](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1007) | `sideHtml` |
| [L1017](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1017) | `draw` |

---

### 📦 [js/mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) — 967 lines (44.5 KB)

#### Section Banners (6)
| Lines | Section Title |
| :---: | :--- |
| [L19–L146](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L19-L146) | RARITY DESIGN SYSTEM & SOUND SYNTHESIS |
| [L147–L225](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L147-L225) | CANVAS 2D CONFETTI & STAR BURST ENGINE |
| [L226–L347](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L226-L347) | 3D ISOMETRIC CHEST SVG RENDERER |
| [L348–L629](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L348-L629) | UNBOXING MODAL CONTROLLER (4-STEP CINEMATIC FLOW) |
| [L630–L945](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L630-L945) | INTERACTIVE GIFTING & TRADING CABINET CONTROLLER |
| [L946–L967](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L946-L967) | EXPORT SINGLETONS & GLOBAL BINDINGS |


#### Key Functions & Methods (showing 6 of 6)
| Line | Function / Method |
| :---: | :--- |
| [L54](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L54) | `playUnboxingAudioSequence` |
| [L150](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L150) | `launchConfettiBurst` |
| [L179](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L179) | `render` |
| [L229](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L229) | `render3DChestSVG` |
| [L958](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L958) | `window.openMysteryBoxModal` |
| [L961](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L961) | `window.openTradingCabinet` |

---

### 📦 [js/data.js](file:///C:/Users/maysa/Desktop/DV/js/data.js) — 965 lines (36.4 KB)

#### Section Banners (2)
| Lines | Section Title |
| :---: | :--- |
| [L9–L250](file:///C:/Users/maysa/Desktop/DV/js/data.js#L9-L250) | SECTION 1: 🕵️ DETECTIVE PREPARATION (WARM-UP ACTIVITIES) |
| [L251–L965](file:///C:/Users/maysa/Desktop/DV/js/data.js#L251-L965) | SECTION 2: 🏴‍☠️ WHO STOLE THE TREASURE? (EXISTING HARD MODE INVESTIGATION) |


#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) — 938 lines (83.6 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L46–L147](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L46-L147) | actions |
| [L148–L181](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L148-L181) | sidebar |
| [L182–L381](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L182-L381) | shared bits |
| [L382–L734](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L382-L734) | Today |
| [L735–L757](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L735-L757) | 3D Island Home (Front Door) |
| [L758–L778](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L758-L778) | Board & Book |
| [L779–L789](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L779-L789) | More |
| [L790–L805](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L790-L805) | Old lessons |
| [L806–L938](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L806-L938) | Search everywhere |


#### Key Functions & Methods (showing 50 of 50)
| Line | Function / Method |
| :---: | :--- |
| [L11](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11) | `esc` |
| [L12](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L12) | `jsq` |
| [L41](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L41) | `placeOf` |
| [L48](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L48) | `loadScriptOnce` |
| [L65](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L65) | `openSeasonUrl` |
| [L75](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L75) | `openUrl` |
| [L79](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L79) | `activeGrade` |
| [L149](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L149) | `sidebarHtml` |
| [L174](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L174) | `railHtml` |
| [L351](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L351) | `card` |
| [L355](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L355) | `splitTitle` |
| [L376](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L376) | `window.EAAShortTitle` |
| [L377](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L377) | `tile` |
| [L383](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L383) | `pad` |
| [L384](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L384) | `ymd` |
| [L385](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L385) | `mins` |
| [L386](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L386) | `classes` |
| [L387](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L387) | `className` |
| [L388](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L388) | `eventsOn` |
| [L393](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L393) | `birthdaysOn` |
| [L394](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L394) | `gradeOf` |
| [L398](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L398) | `firstPage` |
| [L414](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L414) | `shipWeekify` |
| [L430](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L430) | `openShipWeek` |
| [L441](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L441) | `actionItems` |
| [L444](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L444) | `add` |
| [L483](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L483) | `actions` |
| [L489](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L489) | `shortCls` |
| [L490](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L490) | `classColor` |
| [L498](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L498) | `artFor` |
| [L507](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L507) | `sceneFor` |
| [L528](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L528) | `unitPagesOf` |
| [L542](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L542) | `summaryFor` |
| [L554](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L554) | `dayName` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L563) | `todayNowPlayingTitle` |
| [L568](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L568) | `todayStageHtml` |
| [L616](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L616) | `pickToday` |
| [L634](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L634) | `renderToday` |
| [L736](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L736) | `renderHome` |
| [L759](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L759) | `renderTools` |
| [L781](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L781) | `renderMore` |
| [L792](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L792) | `renderLessonArchive` |
| [L812](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L812) | `norm` |
| [L813](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L813) | `index` |
| [L841](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L841) | `score` |
| [L852](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L852) | `openSearch` |
| [L874](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L874) | `paint` |
| [L896](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L896) | `paintSel` |
| [L903](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L903) | `closeSearch` |
| [L904](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L904) | `pickResult` |

