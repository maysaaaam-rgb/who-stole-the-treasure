# 02 — Core JavaScript Modules, CSS & Giant Monolith Maps

> Back to [SITE_MAP.md](file:///C:/Users/maysa/Desktop/DV/SITE_MAP.md)

---

## 1. All `css/*.css` Stylesheets (10 files)

| File | Size | Lines | Loaded in `index.html`? |
| :--- | :---: | :---: | :---: |
| [class-mode-pages.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode-pages.css) | 16.8 KB | 119 | Yes (#6, `?v=20261216audit1`) |
| [class-mode.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode.css) | 30.5 KB | 408 | Yes (#5, `?v=20261216audit1`) |
| [eaa-theme.css](file:///C:/Users/maysa/Desktop/DV/css/eaa-theme.css) | 5.3 KB | 104 | Yes (#2, `?v=20261216audit1`) |
| [glass-theme.css](file:///C:/Users/maysa/Desktop/DV/css/glass-theme.css) | 9.6 KB | 101 | Module / Legacy |
| [lantern-platform.css](file:///C:/Users/maysa/Desktop/DV/css/lantern-platform.css) | 209.7 KB | 4748 | Yes (#8, `?v=20261216shop4`) |
| [school-platform.css](file:///C:/Users/maysa/Desktop/DV/css/school-platform.css) | 239.6 KB | 9883 | Yes (#1, `?v=20261216audit1`) |
| [style.css](file:///C:/Users/maysa/Desktop/DV/css/style.css) | 34 KB | 1205 | Yes (#3, `?v=20261216audit1`) |
| [styles.css](file:///C:/Users/maysa/Desktop/DV/css/styles.css) | 48.2 KB | 2346 | Module / Legacy |
| [tines-theme.css](file:///C:/Users/maysa/Desktop/DV/css/tines-theme.css) | 46.8 KB | 1467 | Yes (#7, `?v=20261216audit1`) |
| [ui-polish.css](file:///C:/Users/maysa/Desktop/DV/css/ui-polish.css) | 41.8 KB | 919 | Yes (#4, `?v=20261216audit1`) |

---

## 2. All `js/*.js` Modules Grouped by Subsystem (93 files)

### Utilities & Helpers (24)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | 4.2 KB | 121 | #42 (`v=20261216audit1`) | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio) |
| [app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js) | 58.7 KB | 1580 | Standalone | `app`, `addQuickXP`, `syncSingleStudentXP`, `openDirectXPEdit` | Main Application Engine: State, Transitions, Interactions, Responsive Stage Scaling |
| [audio.js](file:///C:/Users/maysa/Desktop/DV/js/audio.js) | 11.6 KB | 402 | Standalone | `soundEngine` | Audio Engine for "Who Stole the Treasure?" |
| [avatar-3d-engine.js](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js) | 78.9 KB | 1847 | Standalone | `Avatar3DEngine` | ENGLISH ADVENTURE ACADEMY — 3D .GLB AVATAR, AUTO-RIGGER & BONE-SOCKET ENGINE (v2) |
| [catalog-index.js](file:///C:/Users/maysa/Desktop/DV/js/catalog-index.js) | 13.8 KB | 250 | #2 (`v=20261220u7`) | `CatalogIndex` | ENGLISH ADVENTURE ACADEMY — DEEP CATALOG INDEX MODULE (js/catalog-index.js) |
| [classroom-toolkit.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-toolkit.js) | 43.5 KB | 696 | #67 (`v=20261220m7`) | `ClassroomToolkit`, `showNotification`, `renderToolkitRandomView`, `openClassroomToolkitModal` | ENGLISH ADVENTURE ACADEMY — CLASSROOM TEACHER TOOLKIT (js/classroom-toolkit.js) |
| [cloud-document.js](file:///C:/Users/maysa/Desktop/DV/js/cloud-document.js) | 14 KB | 336 | #8 (`v=20261220m7`) | `CloudDocument`, `cloudDocuments` | ENGLISH ADVENTURE ACADEMY — DEEP CLOUD DOCUMENT ADAPTER (js/cloud-document.js) |
| [data.js](file:///C:/Users/maysa/Desktop/DV/js/data.js) | 36.4 KB | 965 | Standalone | — | Game Data for "Who Stole the Treasure?" & "Detective Preparation" |
| [doc-camera.js](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js) | 67.9 KB | 1391 | Standalone | `DocCamera` | ═══════════════════════════════════════════════════════════════════════════ |
| [eaa-game-host.js](file:///C:/Users/maysa/Desktop/DV/js/eaa-game-host.js) | 6.9 KB | 199 | Standalone | `EAAGameHost` | ENGLISH ADVENTURE ACADEMY — UNIVERSAL THREE.JS-FREE GAME HOST (js/eaa-game-host.js) |
| [game-xp-inbox.js](file:///C:/Users/maysa/Desktop/DV/js/game-xp-inbox.js) | 13.3 KB | 390 | #68 (`v=20261220m1`) | `EAAGameXpInbox` | ENGLISH ADVENTURE ACADEMY — GAME XP INBOX & ACTIVE ROSTER MODULE |
| [games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | 5.5 KB | 145 | #69 (`v=20261220m1`) | `GamesPointsBridge` | ENGLISH ADVENTURE ACADEMY — GAMES COLLECTION XP BRIDGE (js/games-points-bridge.js) |
| [journey-library.js](file:///C:/Users/maysa/Desktop/DV/js/journey-library.js) | 23.7 KB | 398 | #49 (`v=20261220u1`) | `PlatformViews`, `EAAJourneyLibrary` | ENGLISH ADVENTURE ACADEMY — UNITS 1–6 JOURNEY LIBRARY (js/journey-library.js) |
| [platform-router.js](file:///C:/Users/maysa/Desktop/DV/js/platform-router.js) | 3.1 KB | 104 | #13 (`v=20261220_1257`) | `PlatformRouter`, `platformRouter` | ENGLISH ADVENTURE ACADEMY — DEEP PLATFORM ROUTER (js/platform-router.js) |
| [pupil-progression.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-progression.js) | 6.6 KB | 170 | #14 (`v=20261220_1257`) | `PupilProgression` | ENGLISH ADVENTURE ACADEMY — DEEP PUPIL PROGRESSION & OWNERSHIP MODULE (js/pupil-progression.js) |
| [pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | 23.9 KB | 395 | #21 (`v=20261220m3`) | `EAAPupilName`, `PupilRanks` | ═══════════════════════════════════════════════════════════════ |
| [season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | 19.9 KB | 310 | #22 (`v=20261220m6`) | `EAASeason` | ═══════════════════════════════════════════════════════════════ |
| [season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | 19.6 KB | 227 | #58 (`v=20261216audit1`) | `Season1Report` | ═══════════════════════════════════════════════════════════════ |
| [sound-engine.js](file:///C:/Users/maysa/Desktop/DV/js/sound-engine.js) | 17 KB | 537 | Standalone | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio Engine) |
| [store-wallet.js](file:///C:/Users/maysa/Desktop/DV/js/store-wallet.js) | 14.9 KB | 261 | #23 (`v=20261220m7`) | `StoreWallet`, `boxTierInfo` | ENGLISH ADVENTURE ACADEMY — DEEP STORE WALLET & ECONOMY ENGINE (js/store-wallet.js) |
| [today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) | 72.2 KB | 1293 | #62 (`v=20261220u9`) | `TodayTrends` | LANTERN KIDS DAILY — LIVING INTERACTIVE CLASSROOM MAGAZINE (A1 · G3–G4) |
| [voice.js](file:///C:/Users/maysa/Desktop/DV/js/voice.js) | 5.9 KB | 128 | Standalone | `EAAVoice` | EAA shared voice module (window.EAAVoice) |
| [weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | 12.5 KB | 187 | #37 (`v=20261220m6`) | `WeeklyCheck` | js/weekly-check.js — 5-minute Weekly Check (teacher request, 25 Nov 2026) |
| [xp-ledger.js](file:///C:/Users/maysa/Desktop/DV/js/xp-ledger.js) | 18.5 KB | 499 | #4 (`v=20261220m1`) | `EAAXpLedger`, `EAAXpIntents`, `markXpIntent` | ENGLISH ADVENTURE ACADEMY — DEEP XP LEDGER & CLOUD RECONCILIATION MODULE |

### Assessments, Quizzes & Reports (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | 6.2 KB | 250 | #51 (`v=20261216audit1`) | `ALL_ABOUT_ME_TEAMS`, `AllAboutMeData` | ALL ABOUT ME: classroom teams (public, ids and team names only) + survey answers. |
| [all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | 16.3 KB | 422 | #52 (`v=20261216audit1`) | `AllAboutMeProfile` | All About Me (AAM) Student Profile View Component |
| [gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | 24.9 KB | 552 | #43 (`v=20261216audit1`) | `playHarmonicChime`, `renderCurrentView`, `EVOLUTION_TIERS`, `getStageFromXP` | ENGLISH ADVENTURE ACADEMY — GAMIFICATION & EVOLUTION MILESTONES ENGINE |
| [milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | 26.8 KB | 350 | #70 (`v=20261216audit1`) | `openMonsterLevelUpModal`, `updateHeaderBadges`, `openStudentDetail`, `MilestoneCeremony` | 1,000 XP Grand Ceremony: a big full-screen celebration for a pupil who reaches Level 5 (Adventurer), |
| [parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | 46.6 KB | 425 | #57 (`v=20261220m6`) | `ParentReport` | Parent report cards. One clean A4 card per pupil: parents' names, the 4 skills, Unit 3 quiz in words, homework, XP, attendance and a short teacher comment in En |
| [progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) | 108.2 KB | 1595 | Standalone | `setProgressCheckViewMode`, `triggerManualCloudSync`, `switchProgressCheckSelection`, `switchProgressCheckClass` | ENGLISH ADVENTURE ACADEMY — FOUR-SKILL WHOLE-CLASS PROGRESS CHECK |
| [quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | 18.7 KB | 521 | #73 (`v=20261216audit1`) | `ClassroomSoundboard`, `classSoundboard`, `playCoinChime`, `playPartyHorn` | Adventure Academy - Quiz & Task-by-Task Worksheet Grading Engine |
| [quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | 22.1 KB | 177 | #55 (`v=20261216audit1`) | `QuizResults` | Unit 3 paper quiz results (Grade 3, Form B, 15 Oct 2026). Opens from the library card "Unit 3 Quiz Results". |
| [quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | 11 KB | 133 | #56 (`v=20261216audit1`) | `QuizSkills` | Unit 3 quiz -> the pupil's 4 skills (listening, reading, writing, speaking) -> saved as an assessment, so the report generator, the Progress & CEFR page and the |
| [sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | 15 KB | 172 | #53 (`v=20261216audit1`) | `SheetSync` | Google Sheet sync for the Assignments page. |
| [worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | 10.1 KB | 100 | #54 (`v=20261216audit1`) | `WorksheetSync` | Worksheet sync: shows this grade's worksheets at the top of the Assignments page, checks that each worksheet file opens, |

### Live Classroom & Smartboard (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [bathroom-pass.js](file:///C:/Users/maysa/Desktop/DV/js/bathroom-pass.js) | 12.2 KB | 109 | Standalone | `BathroomPass` | Bathroom pass: a pupil signs out and back in on the Class Board, the teacher gets the times. |
| [birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | 17.5 KB | 192 | #41 (`v=20261216audit1`) | `Birthday` | Birthday Star: press a birthday pupil's monster or name (roster card or Class Board) and a full-screen birthday |
| [board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | 9.6 KB | 76 | #33 (`v=20261216audit1`) | `BoardScenes` | Class Board scenes: the roster becomes a place where the monsters live. The scene changes with the class and the date |
| [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | 189.7 KB | 2055 | #36 (`v=20261216audit1`) | `ClassBoard`, `renderClassBoardView` | Class Board: a full-screen projector view. Every monster with its points and quick +1/+5/+10, |
| [class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | 22.9 KB | 249 | #30 (`v=20261220m6`) | `ClassJourney` | Where we are (teacher only): for each class the last lesson (done or not), what the class still finds hard, the next lesson with what to print, |
| [class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | 28 KB | 481 | #39 (`v=20261220u1`) | `openGameMaker`, `ClassMode`, `renderGameShelf` | Class Mode: a bright, picture-first skin for the whole platform, used on the smartboard. |
| [class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | 14.8 KB | 119 | #38 (`v=20261216audit1`) | `EAA_ILLUSTRATED_MONSTERS`, `ClassRewards`, `renderRewardsHall` | Rewards Hall: the smartboard Podium & Badges view inside the unified Store & Podium Hub. |
| [class-view.js](file:///C:/Users/maysa/Desktop/DV/js/class-view.js) | 20.1 KB | 203 | Standalone | `ClassView`, `renderClassView` | Class view: one simple smartboard screen for the classroom. Big 3D picture buttons only. |
| [classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | 35.4 KB | 577 | #72 (`v=20261216audit1`) | `EaaAudioBus`, `ClassroomSoundboard`, `ClassroomSoundList`, `classSoundboard` | English Adventure Academy - Classroom Soundboard Engine v2 |
| [simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | 58.1 KB | 1223 | #71 (`v=20261216audit1`) | `renderMonsterAvatar`, `closeModal`, `SimonSaysController`, `simonGame` | ENGLISH ADVENTURE ACADEMY — SIMON SAYS CLASSROOM GAME |
| [voice-fx.js](file:///C:/Users/maysa/Desktop/DV/js/voice-fx.js) | 35.1 KB | 436 | Standalone | `VoiceFX` | Voice Changer (teacher toolkit): speak into the microphone and the speakers play your voice as a character. |

### Curriculum, Library & Island (13)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | 165.5 KB | 1239 | #28 (`v=20261220u8`) | `renderCalendarView`, `CalendarView` | Teacher calendar (sidebar: 📅 Calendar). Month and Week views of: the lessons of every class (from the weekly timetable, or the k12 timetable until it is set), |
| [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | 424.6 KB | 10893 | #1 (`v=20261220u1`) | `GAMES_DATA` | English Adventure Academy — Curriculum & Games Registry |
| [homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | 15.3 KB | 392 | #11 (`v=20261216audit1`) | `ALICE_HOMEWORK_ASSIGNMENTS`, `ALICE_WONDERLAND_XP_QUEST`, `AdventureAcademy`, `openMonsterLevelUpModal` | ADVENTURE ACADEMY — DISCRETE HOMEWORK XP TASKS DATA |
| [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | 14.2 KB | 340 | #16 (`v=20261220m7`) | `IslandApply` | Practice Island — Platform XP & Monster Look Auto-Applier (js/island-apply.js) |
| [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | 39.8 KB | 609 | #64 (`v=20261220u5`) | `IslandShell`, `lockPlatformSession`, `switchView` | ═══════════════════════════════════════════════════════════════ |
| [library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | 9.7 KB | 103 | #32 (`v=20261216audit1`) | `LibraryCurate` | Library clean-up: hide the lessons and games you do not want, star the best ones. |
| [library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js) | 19.6 KB | 333 | #47 (`v=20261216audit1`) | `LibraryShelf` | Library shelf: Unified Hub 2 ("Lessons & Games"). |
| [library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | 26.4 KB | 657 | #46 (`v=20261216audit1`) | `getFilteredLibraryLessons`, `launchGame`, `LibraryController`, `CurriculumLibraryController` | ENGLISH ADVENTURE ACADEMY — LESSON LIBRARY ARCHITECTURE (V3.0) |
| [retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | 1.6 KB | 32 | #25 (`v=20261216audit1`) | `RetiredThemes` | Retired themes (2 Nov 2026): Alice in Wonderland and the Chuseok / Korean festival are gone from the platform. |
| [revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | 10.3 KB | 107 | #29 (`v=20261220m6`) | `RevisionBoard` | Revision board (teacher only): what the class missed, each pupil's level, suggested groups and pairs, and the cloud copy. |
| [theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | 1.9 KB | 38 | #50 (`v=20261216audit1`) | `updateClassroomTheme`, `resolveStudentCompanion`, `getStudentBadge`, `renderStudentThemeBadge` | ENGLISH ADVENTURE ACADEMY: class themes and companion badges (neutral version, 2 Nov 2026) |
| [timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | 50.8 KB | 395 | #26 (`v=20261219t1`) | `Timetable` | Weekly timetable: the teacher sets it once (per class, Monday to Friday) and the dashboard and the Class Board |
| [unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | 53.1 KB | 128 | #27 (`v=20261216audit1`) | `Unit2Content` | Unit 2 content for Grade 3 (Global Readings 2, Thank You) and Grade 4 (Global Readings 3, What Lives Here?). |

### Avatars, Monsters & Store (22)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | 13.2 KB | 141 | #19 (`v=20261216audit1`) | `ClassroomCosmetics` | Classroom Store extras: the catalog and the sounds. |
| [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | 253.1 KB | 3675 | #24 (`v=20261220m7`) | `EAA_ILLUSTRATED_MONSTERS`, `renderBoxTierCardsHtml`, `ClassroomStore`, `renderClassroomStoreView` | Classroom Store: coins, buying monster items and mystery boxes, and classroom privileges. |
| [evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | 0.8 KB | 12 | #12 (`v=20261216audit1`) | `EAA_EVOLUTION_XP`, `EAA_RANK_NAMES`, `EAA_NEAR_EVOLVE_XP` | The XP needed for each of the 10 pupil ranks / progression tiers, in ONE place. |
| [monster-anchors.js](file:///C:/Users/maysa/Desktop/DV/js/monster-anchors.js) | 17.3 KB | 7 | Standalone | `MONSTER_ANCHORS`, `MONSTER_ITEM_BOX` | Generated: positions of the head, eyes, neck, body and paw on every illustrated monster (1024px space), |
| [monster-closet.js](file:///C:/Users/maysa/Desktop/DV/js/monster-closet.js) | 18.5 KB | 191 | Standalone | `EAA_ILLUSTRATED_MONSTERS`, `MonsterCloset`, `renderMonsterCloset` | Monster Closet: pick a pupil, try things on the 3D monster, save. |
| [monster-costumes-meta.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes-meta.js) | 27.2 KB | 53 | #17 (`v=20261220_1257`) | `MonsterCostumes` | ENGLISH ADVENTURE ACADEMY — LIGHTWEIGHT COSTUME METADATA CATALOG (js/monster-costumes-meta.js) |
| [monster-costumes.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes.js) | 30.8 KB | 303 | Standalone | `MonsterCostumes` | Monster Costumes: 8 themed sets x 3 pieces (24 new drawn items). |
| [monster-costumes2.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes2.js) | 29.6 KB | 209 | Standalone | — | Monster Costumes, batch 2: 8 more themed sets (24 pieces) and 4 standalone legendary pieces. |
| [monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js) | 13 KB | 97 | Standalone | — | Monster Costumes, batch 3: Halloween. 4 themed sets and 3 standalone pieces (12 pieces), all friendly and funny. |
| [monster-costumes4.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes4.js) | 8.4 KB | 89 | Standalone | — | Monster Costumes, batch 4: the Mythic shelf (5 animated pieces, the top of the store) and trails (6 effects that follow the monster in the Island's walking worl |
| [monster-dressup.js](file:///C:/Users/maysa/Desktop/DV/js/monster-dressup.js) | 22.2 KB | 322 | Standalone | `MonsterDressUp`, `EAA_ILLUSTRATED_MONSTERS` | Monster Dress-Up: puts accessory pictures on the illustrated monsters. |
| [monster-outfits.js](file:///C:/Users/maysa/Desktop/DV/js/monster-outfits.js) | 19.8 KB | 211 | Standalone | `MonsterOutfits` | Monster outfits, redrawn 10 Nov 2026 to match the 3D shop pictures (colour, collar, buttons, belts, emblems). |
| [monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | 271.6 KB | 1211 | #18 (`v=20261216shop3`) | `MonsterPets` | Monster Pets & 3D Character Buddies Pack |
| [monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | 272.8 KB | 4614 | Standalone | `currentEvolutionBannerSpecies`, `switchEvolutionBannerSpecies`, `MonsterRenderer`, `getMonsterAsset` | ENGLISH ADVENTURE ACADEMY — PROCEDURAL MONSTER RENDERER |
| [mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | 46.4 KB | 995 | #44 (`v=20261216audit1`) | `MysteryBoxModal`, `TradingCabinet`, `openMysteryBoxModal`, `openTradingCabinet` | ENGLISH ADVENTURE ACADEMY — MYSTERY BOX UNBOXING & TRADING ENGINE |
| [mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | 21 KB | 223 | #45 (`v=20261216audit1`) | `MysteryBoxArt` | Mystery box opening, version 2 (9 Nov 2026). Replaces the drawn chest and the "energy surge" texts. |
| [no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | 10.1 KB | 176 | #20 (`v=20261220m3`) | `EAA_HIDE_MONSTERS`, `MonsterRenderer`, `renderMonsterSVG`, `renderMonsterLiveStage` | Monsters hidden (11 Nov 2026). |
| [pupil-avatars-catalog.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars-catalog.js) | 21.5 KB | 378 | #34 (`v=20261220m7`) | `PupilAvatarsCatalog` | ENGLISH ADVENTURE ACADEMY — PUPIL AVATARS CATALOG & WEAR RULES (js/pupil-avatars-catalog.js) |
| [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | 222.3 KB | 4437 | #35 (`v=20261220m7`) | `PupilAvatars` | Pupil avatars (v2) |
| [pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | 17.9 KB | 156 | #61 (`v=20261216audit1`) | `PupilCard` | Pupil trading card, laid out like a real Yu-Gi-Oh monster card: a name banner with an attribute orb, level stars, the monster picture in a framed art box |
| [pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | 19.9 KB | 173 | #60 (`v=20261216audit1`) | `PupilProfile` | Pupil profile: one dark page for the teacher (no tabs). Top: who, status + reason, quick actions. Then the numbers that matter (XP, quiz, homework, |
| [sleepy-monster.js](file:///C:/Users/maysa/Desktop/DV/js/sleepy-monster.js) | 33.8 KB | 633 | Standalone | `SleepyMonster`, `openSleepyMonster` | Sleepy Monster: a full-screen noise game for the class. |

### Core Platform & State (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | 132.6 KB | 1243 | #31 (`v=20261216audit1`) | `EAAOpenExamReport`, `CommandCenter`, `renderCommandCenterView` | Command Center: a dense, calm teacher overview (class stats, the XP each pupil earned day by day, homework of the last two weeks from the Google Sheets, activit |
| [daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | 11.9 KB | 171 | #65 (`v=20261216audit1`) | `DailyBackup` | Daily backup of the classroom data (XP, coins, shop, attendance) on this device. |
| [daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | 4.2 KB | 38 | #59 (`v=20261216audit1`) | `DailyReport` | Daily report page. The 18:00 school-day check (a scheduled task that reads the school's k12 site and the platform in the teacher's own Chrome) writes its summar |
| [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | 91.7 KB | 1033 | #63 (`v=20261220u7`) | `loadScriptOnce`, `VoiceFX`, `openProgressCheckForClass`, `renderProgressCheckView` | Platform layout (29 Nov 2026, docs/PLATFORM_REPLAN.md): ONE menu = the Dock (js/island-shell.js). |
| [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | 984.9 KB | 16027 | #66 (`v=20261220m7`) | `escapeHtml`, `showNotification`, `updateClassroomTheme`, `prevTextbookPage` | ENGLISH ADVENTURE ACADEMY — MASTER APPLICATION CONTROLLER & ROUTER |
| [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | 735.8 KB | 17017 | #15 (`v=20261220m1`) | `renderStudentRoster`, `renderCurrentView`, `safeBackgroundSupabaseSync`, `AdventureAcademy` | ENGLISH ADVENTURE ACADEMY — RELATIONAL PERSISTENT SCHOOL DATA ENGINE |

### Cloud, Auth & Privacy (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | 2.7 KB | 62 | #3 (`v=20261216audit1`) | `EAAOffline` | Turns on the offline safety net (sw.js) and shows a small note when the internet is down. |
| [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | 123.2 KB | 80 | #40 (`v=20261216audit1`) | `EAAPrivate` | PRIVATE DATA BUNDLE (encrypted). |
| [school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | 0.6 KB | 14 | #10 (`v=20261220m1`) | `SchoolCloudSync` | ENGLISH ADVENTURE ACADEMY — CLOUD SYNC COMPATIBILITY ALIAS (js/school-cloud-sync.js) |
| [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | 91.7 KB | 2059 | #7 (`v=20261220m7`) | `createClient`, `supabaseClient`, `addEventListener`, `pushStudentXPBatch` | ENGLISH ADVENTURE ACADEMY — SUPABASE POSTGRESQL DATABASE CLIENT (v2.0) |
| [supabase-config.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-config.js) | 1.1 KB | 28 | #6 (`v=20261216audit1`) | `SUPABASE_CONFIG` | ENGLISH ADVENTURE ACADEMY — PRODUCTION SUPABASE CONFIGURATION |
| [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) | 77.5 KB | 1690 | #9 (`v=20261216audit1`) | `lockPlatformSession`, `openSecurityCenterModal`, `openSmartboardCodeModal`, `TeacherAuth` | ENGLISH ADVENTURE ACADEMY — UNIFIED TEACHER VERIFICATION & SECURITY ENGINE (v2.1) |


---

## 3. Deep Chapter & Function Landmarks Inside Large Monoliths (900+ Lines)

### 📦 [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) — 17017 lines (735.8 KB)

#### Section Banners (31)
| Lines | Section Title |
| :---: | :--- |
| [L958–L961](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L958-L961) | GLOBAL READINGS 2 — LEVEL 2 STUDENT'S BOOK (MACMILLAN EDUCATION) |
| [L962–L1571](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L962-L1571) | const GLOBAL_READINGS_2_PAGES = [ |
| [L1572–L1575](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L1572-L1575) | GLOBAL READINGS 3 — LEVEL 3 STUDENT'S BOOK (MACMILLAN EDUCATION) |
| [L1576–L2153](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L1576-L2153) | const GLOBAL_READINGS_3_PAGES = [ |
| [L2154–L2237](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2154-L2237) | MONSTER EVOLUTION SYSTEM — STANDARDIZED EVOLUTION & THRESHOLDS (7 STAGES) |
| [L2238–L2243](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2238-L2243) | 4 DISTINCT SPECIES ARCHETYPES (SINGLE SOURCE OF TRUTH) |
| [L2244–L2490](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2244-L2490) | const ELEMENTAL_AVATARS = { |
| [L2491–L2494](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2491-L2494) | TERM 2 RESET CANCELLED — ARCHIVED XP RESTORATION (IDEMPOTENT, SAFE TO RE-RUN) |
| [L2495–L9740](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2495-L9740) | const LEGACY_MIGRATION_KEYS = [ |
| [L9741–L10741](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L9741-L10741) | CORE STORE ENGINE CLASS |
| [L10742–L10900](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10742-L10900) | 2. STUDENTS & ENROLLMENT (18 METHODS) |
| [L10901–L11756](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10901-L11756) | TRANSACTION-BASED XP ARCHITECTURE & AUDIT LEDGER |
| [L11757–L11997](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11757-L11997) | 2. CLASS CRUD & ATTENDANCE CALCULATIONS |
| [L11998–L12252](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11998-L12252) | 3. CURRICULUM HIERARCHY CRUD |
| [L12253–L12570](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12253-L12570) | 4. RESOURCE / GAME CRUD |
| [L12571–L12780](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12571-L12780) | 5. ASSIGNMENTS & HOMEWORK CRUD |
| [L12781–L13611](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12781-L13611) | 6. QUIZZES & ASSESSMENTS CRUD |
| [L13612–L13694](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13612-L13694) | getClassStory(classId = null, includeArchived = false) { |
| [L13695–L14570](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13695-L14570) | 8. UNIVERSAL ACTIVITY COMPLETION HOOK |
| [L14571–L14627](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14571-L14627) | CALENDAR EVENTS CRUD |
| [L14628–L14805](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14628-L14805) | UNIVERSAL RESTORE & ARCHIVE AUDIT ENGINE |
| [L14806–L14823](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14806-L14823) | STUDENT MOVEMENTS & ENROLLMENT |
| [L14824–L14928](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14824-L14928) | ENHANCED ENTITY EDITS (Assessments, Portfolios, Books, Objectives, Groups) |
| [L14929–L15011](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14929-L15011) | XP SKILLS MANAGEMENT (ClassDojo-style Positive & Needs Work Skills) |
| [L15012–L15127](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15012-L15127) | CLASSROOM REWARDS & REDEMPTION SYSTEM |
| [L15128–L15204](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15128-L15204) | BIG IDEAS CLASSROOM BOARD (ClassDojo-style Brainstorming & Projects) |
| [L15205–L15233](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15205-L15233) | ORIGINAL ADVENTURE AVATAR SYSTEM (6 Categories) |
| [L15234–L15334](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15234-L15334) | GROUP TOTAL XP & MONTHLY TEAM RACE XP |
| [L15335–L15391](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15335-L15391) | STUDENT AWARDS (SEPARATE FROM BADGE DEFINITIONS) |
| [L15392–L16669](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15392-L16669) | PROGRESS CHECK ENGINE CRUD & PERSISTENCE METHODS |
| [L16670–L17017](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L16670-L17017) | MYSTERY BOXES, STUDENT INVENTORY & TRADING ENGINE |


#### Key Functions & Methods (showing 60 of 329)
| Line | Function / Method |
| :---: | :--- |
| [L2179](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2179) | `getStudentStage` |
| [L2230](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2230) | `getStageFromXP` |
| [L2274](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2274) | `getStudentMascot` |
| [L2296](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2296) | `getStudentSpeciesData` |
| [L2306](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2306) | `getStudentArchetype` |
| [L2319](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2319) | `resolveLedgerType` |
| [L2334](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2334) | `mergeDuplicateStudents` |
| [L2348](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2348) | `evaluateMonsterStage` |
| [L2382](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2382) | `updateStudentEvolution` |
| [L2386](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2386) | `syncAllStudentLevels` |
| [L2410](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2410) | `recalculateAllStudents` |
| [L2503](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2503) | `restoreStudentArchivedXP` |
| [L2520](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2520) | `restoreArchivedXP` |
| [L2549](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2549) | `archiveAndResetXP` |
| [L2560](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L2560) | `promptDirectXPEdit` |
| [L6653](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L6653) | `getInitialState` |
| [L9745](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L9745) | `store.constructor()` |
| [L9794](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L9794) | `store.syncAllStudentLevels()` |
| [L9821](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L9821) | `store.loadState()` |
| [L10588](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10588) | `store.saveState()` |
| [L10606](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10606) | `store.flushSaveState()` |
| [L10663](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10663) | `store.getStorageKey()` |
| [L10667](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10667) | `store.resetToDefaults()` |
| [L10673](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10673) | `store.resetAllStudentProgress()` |
| [L10704](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10704) | `store.subscribe()` |
| [L10711](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10711) | `store.notify()` |
| [L10719](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10719) | `store.setRole()` |
| [L10724](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10724) | `store.getActiveClass()` |
| [L10728](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10728) | `store.setActiveClass()` |
| [L10733](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10733) | `store.getActiveStudent()` |
| [L10737](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10737) | `store.setActiveStudent()` |
| [L10745](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10745) | `store.getStudents()` |
| [L10763](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10763) | `store.getStudentsByClass()` |
| [L10767](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10767) | `store.getStudent()` |
| [L10779](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10779) | `store.addStudent()` |
| [L10821](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10821) | `store.updateStudent()` |
| [L10841](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10841) | `store.archiveStudent()` |
| [L10861](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10861) | `store.removeStudentFromClass()` |
| [L10881](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10881) | `store.deleteStudent()` |
| [L10904](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10904) | `store.getStudentTotalXP()` |
| [L10911](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10911) | `store.getStudentLifetimeXP()` |
| [L10920](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10920) | `store.getXPTransactions()` |
| [L10930](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10930) | `store.getStudentXPTransactions()` |
| [L10934](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10934) | `store.getStudentXPHistory()` |
| [L10949](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10949) | `store.getAllXPTransactions()` |
| [L10984](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10984) | `store.giveXP()` |
| [L11190](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11190) | `store.getStudentById()` |
| [L11194](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11194) | `store.awardXP()` |
| [L11212](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11212) | `store.awardStudentXP()` |
| [L11225](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11225) | `store.recordManualXPEdit()` |
| [L11277](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11277) | `store.setStudentXP()` |
| [L11314](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11314) | `store.giveBatchFeedback()` |
| [L11368](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11368) | `store.getStudentClassroomSkillsTally()` |
| [L11392](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11392) | `store.adjustStudentXP()` |
| [L11437](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11437) | `store.voidXPTransaction()` |
| [L11483](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11483) | `store.restoreXPTransaction()` |
| [L11530](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11530) | `store.pushXPChange()` |
| [L11538](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11538) | `store.updateXPTransaction()` |
| [L11566](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11566) | `store.getXPReport()` |
| [L11622](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11622) | `store.getStudentSkills()` |

---

### 📦 [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) — 16027 lines (984.9 KB)

#### Section Banners (50)
| Lines | Section Title |
| :---: | :--- |
| [L127–L411](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L127-L411) | 1. INITIALIZATION & GLOBAL EVENT LISTENERS |
| [L412–L958](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L412-L958) | SUPABASE CLOUD DATABASE CONFIGURATION & MANAGEMENT MODAL CONTROLLER |
| [L959–L1154](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L959-L1154) | GLOBAL GAME LAUNCHER ROUTING |
| [L1155–L1235](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1155-L1235) | 4 ELEMENTAL SPECIES ARCHETYPES (LOCAL 3D RASTER MASCOTS) |
| [L1236–L1579](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1236-L1579) | CANONICAL STUDENT MONSTER AVATAR & STAGE RENDERER (3D RASTER MASCOTS) |
| [L1580–L1799](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1580-L1799) | 2. MODAL & CONFIRMATION CONTROLLERS |
| [L1800–L2802](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1800-L2802) | 3. ENTITY CRUD HANDLERS (STUDENTS, CLASSES, GAMES, CURRICULUM, ETC.) |
| [L2803–L3489](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L2803-L3489) | 4. STUDENT PROFILE MANAGEMENT CENTER (8 SUB-TABS) |
| [L3490–L3881](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3490-L3881) | 5. VIEW CONTROLLERS (STUDENTS, CLASSES, CURRICULUM, LIBRARY, ETC.) |
| [L3882–L4779](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3882-L4779) | CLASSROOM HUB (Heart of the Class: Visual Avatars, Groups, Points, Toolkit) |
| [L4780–L5268](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L4780-L5268) | CURRICULUM MANAGEMENT (Reordering, Units, Lessons, Objectives) |
| [L5269–L6483](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5269-L6483) | let libraryActiveCatalogTab = 'games'; // 'games' · 'worksheets' |
| [L6484–L6673](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6484-L6673) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6674–L6842](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6674-L6842) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6843–L7025](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6843-L7025) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L7026–L7222](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7026-L7222) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7223–L7485](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7223-L7485) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7486–L7651](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7486-L7651) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7652–L7805](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7652-L7805) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7806–L8022](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7806-L8022) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8023–L8130](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8023-L8130) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8131–L8200](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8131-L8200) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8201–L9771](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8201-L9771) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9772–L9932](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9772-L9932) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L9933–L10761](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9933-L10761) | function renderCurrentView() { |
| [L10762–L10817](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10762-L10817) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10818–L10949](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10818-L10949) | WORKSHEET CRUD HANDLERS |
| [L10950–L11107](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10950-L11107) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11108–L11201](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11108-L11201) | RUBRICS & CRITERIA HANDLERS |
| [L11202–L11331](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11202-L11331) | GAMIFICATION & BADGES HANDLERS |
| [L11332–L11467](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11332-L11467) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11468–L11471](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11468-L11471) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11472–L11584](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11472-L11584) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11585–L11788](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11585-L11788) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11789–L11812](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11789-L11812) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11813–L11956](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11813-L11956) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L11957–L12038](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11957-L12038) | CALENDAR EVENT HANDLERS |
| [L12039–L12117](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12039-L12117) | PORTFOLIO ARTIFACT HANDLERS |
| [L12118–L12175](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12118-L12175) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12176–L12205](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12176-L12205) | MOVE STUDENT HANDLERS |
| [L12206–L12218](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12206-L12218) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12219–L12242](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12219-L12242) | MESSAGE THREAD HANDLERS |
| [L12243–L12305](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12243-L12305) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12306–L12678](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12306-L12678) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12679–L14765](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12679-L14765) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L14766–L14950](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L14766-L14950) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L14951–L15582](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L14951-L15582) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L15583–L15634](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15583-L15634) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L15635–L15729](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15635-L15729) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L15730–L16027](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15730-L16027) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |


#### Key Functions & Methods (showing 60 of 500)
| Line | Function / Method |
| :---: | :--- |
| [L10](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10) | `escapeHtml` |
| [L19](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L19) | `showNotification` |
| [L130](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L130) | `initApp` |
| [L255](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L255) | `window.toggleRoleDropdown` |
| [L262](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L262) | `setupRoleSwitcher` |
| [L286](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L286) | `setupHeaderControls` |
| [L319](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L319) | `setupGlobalCloudSyncUI` |
| [L324](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L324) | `updateBadge` |
| [L374](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L374) | `window.triggerGlobalCloudSync` |
| [L401](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L401) | `window.handleCloudSyncButtonClick` |
| [L415](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L415) | `window.toggleCloudKeyVisibility` |
| [L421](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L421) | `window.openCloudDatabaseModal` |
| [L479](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L479) | `window.handleTestCloudConnection` |
| [L564](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L564) | `window.handleSaveCloudConfig` |
| [L662](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L662) | `window.handleCopyQuickConnectUrl` |
| [L690](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L690) | `window.handleManualCloudSync` |
| [L786](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L786) | `window.handleClearCloudCredentials` |
| [L795](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L795) | `populateHeaderClassSelect` |
| [L805](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L805) | `studentMiniAvatarHtml` |
| [L813](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L813) | `setHeaderPicture` |
| [L826](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L826) | `updateHeaderBadges` |
| [L858](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L858) | `populateHeaderStudentSelect` |
| [L888](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L888) | `window.triggerQuickSearch` |
| [L903](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L903) | `setupGlobalShortcuts` |
| [L917](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L917) | `handleHashRouting` |
| [L962](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L962) | `window.launchGame` |
| [L1063](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1063) | `closeTransientPopups` |
| [L1074](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1074) | `performSwitchView` |
| [L1101](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1101) | `window.switchView` |
| [L1113](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1113) | `window.switchCurriculumBook` |
| [L1120](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1120) | `window.switchLibraryCatalogTab` |
| [L1125](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1125) | `window.switchAssessmentsSubTab` |
| [L1130](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1130) | `window.switchLibraryTab` |
| [L1136](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1136) | `window.openClass` |
| [L1146](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1146) | `getStudentAvatarEmoji` |
| [L1187](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1187) | `getStudentMascot` |
| [L1208](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1208) | `getStudentSpeciesData` |
| [L1217](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1217) | `getStudentArchetype` |
| [L1239](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1239) | `window.renderMonsterAvatar` |
| [L1261](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1261) | `window.renderMonsterStageBadge` |
| [L1298](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1298) | `getMonsterAsset` |
| [L1340](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1340) | `getIllustratedMonsterUrl` |
| [L1353](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1353) | `heroMonsterHtml` |
| [L1373](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1373) | `getStudentMonsterAvatarUrl` |
| [L1379](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1379) | `getStudentMonsterAvatarUrlCore` |
| [L1438](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1438) | `window.renderStudentMonsterCard` |
| [L1539](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1539) | `window.openAvatarSelector` |
| [L1544](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1544) | `calculateStudentProgressPct` |
| [L1553](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1553) | `determineStudentStatus` |
| [L1564](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1564) | `window.switchClassTab` |
| [L1575](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1575) | `window.switchStudentProfileTab` |
| [L1583](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1583) | `window.toggleCreateDropdown` |
| [L1592](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1592) | `window.toggleCardDropdown` |
| [L1613](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1613) | `closeAllCardMenus` |
| [L1618](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1618) | `window.toggleLibraryManageMode` |
| [L1680](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1680) | `window.openModal` |
| [L1709](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1709) | `window.closeModal` |
| [L1733](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1733) | `window.closeAllModals` |
| [L1746](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1746) | `window.confirmAction` |
| [L1767](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1767) | `window.handleExecuteConfirmedAction` |

---

### 📦 [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) — 10893 lines (424.6 KB)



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

### 📦 [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) — 4437 lines (222.3 KB)

#### Section Banners (3)
| Lines | Section Title |
| :---: | :--- |
| [L539–L2717](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L539-L2717) | picture cache (IndexedDB): finished avatar pictures survive a page reload ---------- |
| [L2718–L3387](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L2718-L3387) | Game Maker & 3D Stadium Avatar Bridge ---------- |
| [L3388–L4437](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L3388-L4437) | for the shop & unified studio: item facts, try-on, style and wearing ---------- |


#### Key Functions & Methods (showing 60 of 156)
| Line | Function / Method |
| :---: | :--- |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L20) | `withVer` |
| [L33](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L33) | `headFix` |
| [L79](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L79) | `auraUrl` |
| [L81](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L81) | `petById` |
| [L86](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L86) | `petImageUrl` |
| [L106](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L106) | `pickerCategories` |
| [L120](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L120) | `allItemCount` |
| [L123](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L123) | `inClassMode` |
| [L127](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L127) | `prettyName` |
| [L150](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L150) | `client` |
| [L151](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L151) | `store` |
| [L152](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L152) | `esc` |
| [L153](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L153) | `firstName` |
| [L156](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L156) | `monstersHidden` |
| [L157](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L157) | `mode` |
| [L159](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L159) | `setMode` |
| [L164](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L164) | `lockMode` |
| [L170](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L170) | `rerender` |
| [L175](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L175) | `loadImg` |
| [L184](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L184) | `seedBuiltinDefaults` |
| [L229](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L229) | `cleanApprovedForSave` |
| [L236](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L236) | `saveLocal` |
| [L247](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L247) | `nowIso` |
| [L249](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L249) | `mergeDocs` |
| [L272](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L272) | `markRemoved` |
| [L283](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L283) | `docs` |
| [L289](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L289) | `readSyncRow` |
| [L300](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L300) | `hiddenRow` |
| [L303](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L303) | `writeHeadRows` |
| [L328](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L328) | `readHeadRows` |
| [L355](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L355) | `decodeDataUrlToArrayBuffer` |
| [L367](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L367) | `fetchLocal3dHead` |
| [L375](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L375) | `getHead3d` |
| [L399](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L399) | `preloadHeads3d` |
| [L453](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L453) | `writeSyncRow` |
| [L481](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L481) | `readJson` |
| [L492](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L492) | `writeJson` |
| [L496](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L496) | `fetchHead` |
| [L500](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L500) | `fromLocalDev` |
| [L506](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L506) | `fromCloud` |
| [L516](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L516) | `fetchEmotionHead` |
| [L534](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L534) | `fetchWear` |
| [L542](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L542) | `picCacheOpen` |
| [L555](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L555) | `headKey` |
| [L561](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L561) | `picSig` |
| [L564](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L564) | `picCacheGet` |
| [L574](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L574) | `picCachePut` |
| [L582](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L582) | `equipSignature` |
| [L585](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L585) | `load` |
| [L694](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L694) | `studentRecord` |
| [L707](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L707) | `equippedOf` |
| [L719](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L719) | `avatarEquipFromMonster` |
| [L741](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L741) | `effectiveWear` |
| [L760](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L760) | `studentOwnsItem` |
| [L811](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L811) | `levelMap` |
| [L816](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L816) | `effectMinLevel` |
| [L821](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L821) | `reqLevelForItem` |
| [L829](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L829) | `pupilLevel` |
| [L840](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L840) | `itemLockInfo` |
| [L857](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L857) | `medianOf` |

---

### 📦 [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) — 3675 lines (253.1 KB)



#### Key Functions & Methods (showing 60 of 180)
| Line | Function / Method |
| :---: | :--- |
| [L25](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L25) | `clone` |
| [L26](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L26) | `esc` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L27) | `uid` |
| [L28](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L28) | `notify` |
| [L29](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L29) | `rerender` |
| [L33](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L33) | `flushSave` |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L34) | `save` |
| [L53](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L53) | `allItems` |
| [L54](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L54) | `findItem` |
| [L55](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L55) | `levelOf` |
| [L56](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L56) | `reqLevel` |
| [L60](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L60) | `isLevelReward` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L61) | `shopLevel` |
| [L68](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L68) | `isOwned` |
| [L74](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L74) | `isAvailable` |
| [L81](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L81) | `inSeason` |
| [L88](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L88) | `canSell` |
| [L97](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L97) | `isOff` |
| [L98](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L98) | `shopItems` |
| [L104](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L104) | `buyItem` |
| [L132](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L132) | `boxesBoughtThisWeek` |
| [L136](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L136) | `boxesLeftThisWeek` |
| [L137](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L137) | `buyBox` |
| [L153](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L153) | `weekStart` |
| [L155](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L155) | `isRealPrizePriv` |
| [L159](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L159) | `realPrizesUsedThisWeek` |
| [L168](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L168) | `usedThisWeek` |
| [L172](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L172) | `privilege` |
| [L173](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L173) | `requestPrivilege` |
| [L186](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L186) | `decide` |
| [L197](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L197) | `isRealPrizeReq` |
| [L201](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L201) | `handOutCount` |
| [L202](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L202) | `undoPurchase` |
| [L242](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L242) | `CCo` |
| [L243](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L243) | `cosEntry` |
| [L250](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L250) | `ownedMonsterIds` |
| [L257](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L257) | `setTitleFor` |
| [L269](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L269) | `setTitleItems` |
| [L287](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L287) | `findExtra` |
| [L292](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L292) | `extraOwned` |
| [L296](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L296) | `extraPrice` |
| [L297](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L297) | `touchCos` |
| [L298](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L298) | `buyExtra` |
| [L314](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L314) | `giveExtra` |
| [L322](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L322) | `equipExtra` |
| [L332](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L332) | `equippedExtras` |
| [L358](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L358) | `challengeEntry` |
| [L365](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L365) | `xpLogFor` |
| [L376](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L376) | `challengeProgress` |
| [L401](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L401) | `challengeForItem` |
| [L405](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L405) | `challengeForExtra` |
| [L408](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L408) | `toggleChallengeAward` |
| [L416](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L416) | `claimChallengeTrophy` |
| [L449](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L449) | `avatarSets` |
| [L453](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L453) | `getSetById` |
| [L458](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L458) | `setOfItem` |
| [L465](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L465) | `isNewAvItem` |
| [L474](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L474) | `isNotForSaleItem` |
| [L489](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L489) | `studentOwnsAvItem` |
| [L498](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L498) | `setProgressFor` |

---

### 📦 [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) — 2059 lines (91.7 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L339–L473](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L339-L473) | 1. STUDENTS CRUD (Full student roster & attributes in PostgreSQL) |
| [L474–L532](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L474-L532) | 2. TEACHER NOTES TABLE (PostgreSQL) |
| [L533–L612](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L533-L612) | 3. ASSESSMENT RESULTS TABLE (PostgreSQL) |
| [L613–L719](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L613-L719) | 4. XP AUDIT LEDGER (PostgreSQL) |
| [L720–L740](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L720-L740) | 5. ATTENDANCE (PostgreSQL) |
| [L741–L798](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L741-L798) | 5B. CLASSES COHORT TABLE (PostgreSQL) |
| [L799–L1112](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L799-L1112) | 6. EDUCATIONAL RESOURCES & LIBRARY (PostgreSQL / Supabase) |
| [L1113–L1178](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1113-L1178) | 7. REALTIME MULTI-DEVICE SUBSCRIPTIONS |
| [L1179–L2059](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1179-L2059) | 7. TWO-WAY STORE SYNCHRONIZATION (Authoritative Supabase -> Store) |


#### Key Functions & Methods (showing 11 of 11)
| Line | Function / Method |
| :---: | :--- |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L34) | `canWriteTeacherCloud` |
| [L1577](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1577) | `toSupabaseRecord` |
| [L1625](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1625) | `fromSupabaseRecord` |
| [L1681](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1681) | `syncWithSupabaseCloud` |
| [L1757](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1757) | `forcePushToSupabase` |
| [L1831](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1831) | `safeSyncStudentToSupabase` |
| [L1881](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1881) | `safeBackgroundSupabaseSync` |
| [L1932](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1932) | `pushStudentXPBatch` |
| [L1973](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1973) | `markXpIntent` |
| [L2016](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L2016) | `forcePushTerm2ResetToCloud` |
| [L2027](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L2027) | `syncSingleStudentXP` |

---

### 📦 [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) — 2055 lines (189.7 KB)



#### Key Functions & Methods (showing 60 of 62)
| Line | Function / Method |
| :---: | :--- |
| [L7](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L7) | `monMove` |
| [L11](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L11) | `esc` |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L20) | `lastTxFor` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L27) | `paintUndoBtn` |
| [L31](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L31) | `showBoardToast` |
| [L39](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L39) | `inlineConfirm` |
| [L53](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L53) | `inlineCustomAmt` |
| [L75](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L75) | `applyVal` |
| [L91](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L91) | `weekStartMs` |
| [L99](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L99) | `goalKey` |
| [L100](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L100) | `loadGoal` |
| [L109](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L109) | `isDaily` |
| [L110](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L110) | `bonusOf` |
| [L111](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L111) | `todayKey` |
| [L112](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L112) | `goalLockKey` |
| [L113](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L113) | `isWon` |
| [L114](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L114) | `isPaid` |
| [L120](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L120) | `saveGoal` |
| [L124](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L124) | `loadAbsent` |
| [L128](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L128) | `saveAbsent` |
| [L130](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L130) | `students` |
| [L152](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L152) | `goalProgress` |
| [L265](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L265) | `discOn` |
| [L267](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L267) | `flagOf` |
| [L268](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L268) | `stages` |
| [L269](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L269) | `stageBadge` |
| [L270](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L270) | `stageStrip` |
| [L425](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L425) | `getTeamThemeMeta` |
| [L448](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L448) | `whyNow` |
| [L453](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L453) | `amtNow` |
| [L458](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L458) | `lessonModeOn` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L461) | `setLessonMode` |
| [L465](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L465) | `customLabel` |
| [L466](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L466) | `whyBar` |
| [L483](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L483) | `addLabel` |
| [L862](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L862) | `ensureCss` |
| [L867](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L867) | `fmt` |
| [L868](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L868) | `paintClock` |
| [L874](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L874) | `stopTimer` |
| [L875](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L875) | `tick` |
| [L896](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L896) | `goalIcon` |
| [L913](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L913) | `paintGoal` |
| [L956](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L956) | `confettiBurst` |
| [L962](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L962) | `payBonus` |
| [L984](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L984) | `celebrate` |
| [L1007](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1007) | `resetBar` |
| [L1012](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1012) | `goalEditor` |
| [L1016](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1016) | `opt` |
| [L1025](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1025) | `pick` |
| [L1058](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1058) | `todayChips` |
| [L1077](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1077) | `closeMenus` |
| [L1080](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1080) | `hatFor` |
| [L1085](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1085) | `paintHat` |
| [L1117](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1117) | `hashStr` |
| [L1122](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1122) | `petImgForHero` |
| [L1126](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1126) | `resolvedSquads` |
| [L1167](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1167) | `quadWant` |
| [L1197](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1197) | `renderCampsBoard` |
| [L1335](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1335) | `render` |
| [L1416](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1416) | `paintTeamScores` |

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

### 📦 [js/teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) — 1690 lines (77.5 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L208–L243](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L208-L243) | BRUTE-FORCE RATE LIMITER |
| [L244–L363](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L244-L363) | CRYPTOGRAPHY: SHA-256, AES-256-GCM PAIRING & PBKDF2 OFFLINE RESCUE |
| [L364–L768](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L364-L768) | CYBER-GLASS LOCK SCREEN STYLES & UI RENDERER (AGENTS.md §1.1) |
| [L769–L926](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L769-L926) | 1-TAP PHONE CODE GENERATOR (ON SIGNED-IN PHONE / LAPTOP) |
| [L927–L1176](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L927-L1176) | VERIFICATION HANDLERS (6-DIGIT PHONE CODE, EMAIL LINK, PASSWORD, OFFLINE) |
| [L1177–L1322](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1177-L1322) | UNLOCK / LOCK TRANSITIONS & HEADER STATUS |
| [L1323–L1400](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1323-L1400) | SMARTBOARD IDLE AUTO-LOCK ENGINE |
| [L1401–L1569](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1401-L1569) | SECURITY, PASSWORD & PLATFORM REFRESH MODAL |
| [L1570–L1690](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1570-L1690) | SUBPAGE GUARD & INITIAL BOOTSTRAP |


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
| [L1038](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1038) | `handleSendEmailLink` |
| [L1091](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1091) | `handlePasswordSignIn` |
| [L1143](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1143) | `handleOfflineUnlock` |
| [L1180](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1180) | `completeOnlineUnlock` |
| [L1198](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1198) | `finishUnlockTransition` |
| [L1240](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1240) | `updateSyncIndicatorForMode` |
| [L1262](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1262) | `lockPlatform` |
| [L1309](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1309) | `signOutDevice` |
| [L1326](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1326) | `getIdleMinutes` |
| [L1334](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1334) | `setIdleMinutes` |
| [L1340](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1340) | `touchActivity` |
| [L1345](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1345) | `showIdleWarning` |
| [L1359](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1359) | `hideIdleWarning` |
| [L1365](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1365) | `startIdleMonitor` |
| [L1404](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1404) | `openSecurityModal` |
| [L1492](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1492) | `flashSecMsg` |
| [L1565](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1565) | `closeSecurityModal` |
| [L1573](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1573) | `getRelativePageFromRoot` |
| [L1581](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1581) | `redirectToMainGate` |

---

### 📦 [js/progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) — 1595 lines (108.2 KB)

#### Section Banners (14)
| Lines | Section Title |
| :---: | :--- |
| [L33–L140](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L33-L140) | VIEW MODE ROUTER |
| [L141–L190](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L141-L190) | 1. MAIN PROGRESS CHECK VIEW |
| [L191–L322](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L191-L322) | 2. HOME VIEW (THE OVERVIEW & ACTION CARDS) |
| [L323–L679](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L323-L679) | 3. ENTER RESULTS VIEW (AUTHENTIC FOUR-SKILL GRADEBOOK TABLE) |
| [L680–L784](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L680-L784) | 4. VIEW CLASS RESULTS VIEW (CLEAN READ-ONLY SUMMARY) |
| [L785–L944](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L785-L944) | 5. INTERACTIVE SPEAKING RUBRIC MODAL / DRAWER |
| [L945–L1050](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L945-L1050) | 6. PRINTABLE PROGRESS CHECK (STUDENT WORKSHEET & TEACHER SHEET) |
| [L1051–L1128](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1051-L1128) | PART A — READING COMPREHENSION (/10) |
| [L1129–L1132](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1129-L1132) | PART B — LISTENING COMPREHENSION (/10) |
| [L1133–L1224](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1133-L1224) | '<div style="margin-bottom:22px; page-break-before:auto;">' + |
| [L1225–L1260](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1225-L1260) | PART C — WRITING (/10) |
| [L1261–L1473](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1261-L1473) | PART D — SPEAKING & OBSERVATION (/10) |
| [L1474–L1504](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1474-L1504) | 7. CLEAN VECTOR SVG ILLUSTRATIONS FOR STUDENT WORKSHEETS |
| [L1505–L1595](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1505-L1595) | 8. SMARTBOARD SCREEN TEST RUNNER MODAL |


#### Key Functions & Methods (showing 24 of 24)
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
| [L887](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L887) | `getStudentRubricScores` |
| [L895](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L895) | `window.selectRubricPoint` |
| [L930](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L930) | `window.applySpeakingRubricScore` |
| [L950](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L950) | `window.openPrintableProgressCheck` |
| [L1021](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1021) | `renderStudentWorksheetPrintableHTML` |
| [L1286](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1286) | `renderTeacherSheetPrintableHTML` |
| [L1477](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1477) | `renderVectorSVG` |
| [L1509](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1509) | `window.openClassGameModal` |
| [L1527](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js#L1527) | `renderSmartboardModalBody` |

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

### 📦 [js/today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) — 1293 lines (72.2 KB)



#### Key Functions & Methods (showing 47 of 47)
| Line | Function / Method |
| :---: | :--- |
| [L469](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L469) | `playTone` |
| [L491](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L491) | `sfxWin` |
| [L492](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L492) | `sfxSoft` |
| [L493](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L493) | `sfxPop` |
| [L494](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L494) | `sfxTick` |
| [L496](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L496) | `esc` |
| [L502](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L502) | `speakText` |
| [L512](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L512) | `stopSpeak` |
| [L517](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L517) | `loadCustomItems` |
| [L524](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L524) | `saveCustomItems` |
| [L527](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L527) | `allItems` |
| [L530](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L530) | `parseVideoLink` |
| [L542](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L542) | `featuredList` |
| [L546](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L546) | `findItem` |
| [L552](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L552) | `reactState` |
| [L557](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L557) | `addStars` |
| [L568](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L568) | `iconSvg` |
| [L584](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L584) | `renderCoverHtml` |
| [L643](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L643) | `renderWidgetsHtml` |
| [L702](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L702) | `renderCardsHtml` |
| [L736](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L736) | `renderCinemaHtml` |
| [L750](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L750) | `openReader` |
| [L806](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L806) | `loadLocalVideo` |
| [L815](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L815) | `openDriveModal` |
| [L841](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L841) | `saveDriveVideo` |
| [L878](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L878) | `removeDriveVideo` |
| [L885](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L885) | `onModalEsc` |
| [L887](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L887) | `closeReader` |
| [L896](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L896) | `css` |
| [L1037](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1037) | `renderJukeboxHtml` |
| [L1054](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1054) | `playSong` |
| [L1079](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1079) | `renderHtml` |
| [L1117](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1117) | `refreshCover` |
| [L1121](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1121) | `refreshWidgets` |
| [L1126](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1126) | `setCat` |
| [L1137](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1137) | `nextCover` |
| [L1144](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1144) | `defineWord` |
| [L1152](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1152) | `react` |
| [L1162](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1162) | `answerQuiz` |
| [L1182](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1182) | `vote` |
| [L1188](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1188) | `resetPoll` |
| [L1189](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1189) | `nextPoll` |
| [L1196](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1196) | `spinBreak` |
| [L1201](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1201) | `stepSpin` |
| [L1218](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1218) | `toggleTimer` |
| [L1250](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1250) | `resetTimer` |
| [L1258](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1258) | `speakItem` |

---

### 📦 [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) — 1243 lines (132.6 KB)

#### Section Banners (1)
| Lines | Section Title |
| :---: | :--- |
| [L719–L1243](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L719-L1243) | one-page class report (print, A4 landscape) |


#### Key Functions & Methods (showing 60 of 90)
| Line | Function / Method |
| :---: | :--- |
| [L10](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L10) | `esc` |
| [L15](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L15) | `window.EAAOpenExamReport` |
| [L26](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L26) | `dayStart` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L27) | `txOf` |
| [L42](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L42) | `dayKey` |
| [L43](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L43) | `setPaused` |
| [L49](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L49) | `analyse` |
| [L81](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L81) | `readJsonStorage` |
| [L89](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L89) | `floorRecordsMap` |
| [L110](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L110) | `studyHomeMap` |
| [L113](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L113) | `hwTxForStudent` |
| [L126](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L126) | `gradeOfClass` |
| [L127](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L127) | `hwList` |
| [L154](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L154) | `hwState` |
| [L196](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L196) | `recOf` |
| [L197](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L197) | `worksheetsOf` |
| [L203](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L203) | `duplicatesMap` |
| [L214](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L214) | `overdue` |
| [L219](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L219) | `diagnose` |
| [L246](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L246) | `supportAll` |
| [L247](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L247) | `supportOn` |
| [L248](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L248) | `supportGet` |
| [L249](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L249) | `supportSet` |
| [L259](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L259) | `awayAll` |
| [L260](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L260) | `awayOn` |
| [L261](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L261) | `awaySet` |
| [L264](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L264) | `ladderAll` |
| [L274](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L274) | `stageOf` |
| [L276](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L276) | `ladderGet` |
| [L277](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L277) | `ladderAdd` |
| [L281](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L281) | `skillsOf` |
| [L283](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L283) | `skLevel` |
| [L285](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L285) | `skillChips` |
| [L293](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L293) | `classSkills` |
| [L302](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L302) | `quizOf` |
| [L304](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L304) | `rediagnose` |
| [L310](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L310) | `rowsFor` |
| [L343](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L343) | `ago` |
| [L347](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L347) | `feedFor` |
| [L359](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L359) | `xpBanner` |
| [L462](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L462) | `ensureCss` |
| [L469](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L469) | `sum` |
| [L470](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L470) | `dayLabels` |
| [L475](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L475) | `xpCell` |
| [L481](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L481) | `hwCell` |
| [L485](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L485) | `tableHtml` |
| [L489](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L489) | `tot` |
| [L523](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L523) | `refreshTable` |
| [L526](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L526) | `homeworkHtml` |
| [L544](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L544) | `perDayHtml` |
| [L551](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L551) | `dataChecksHtml` |
| [L566](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L566) | `drawer` |
| [L604](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L604) | `quietBanner` |
| [L609](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L609) | `kpiHtml` |
| [L624](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L624) | `panelsHtml` |
| [L631](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L631) | `refreshAll` |
| [L636](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L636) | `loadSheet` |
| [L650](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L650) | `reportsTabHtml` |
| [L660](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L660) | `homeworkTabHtml` |
| [L668](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L668) | `toolsTabHtml` |

---

### 📦 [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) — 1239 lines (165.5 KB)



#### Key Functions & Methods (showing 60 of 70)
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
| [L874](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L874) | `weekDec14to18PortfolioOnce` |
| [L929](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L929) | `dec15OutdoorPlanOnce` |
| [L987](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L987) | `weekDec21to23WinterAndSlingshotOnce` |
| [L1029](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1029) | `weekDec21Unit1ReviewOnce` |
| [L1055](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1055) | `ensureSeeded` |
| [L1058](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1058) | `lessonsOn` |
| [L1068](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1068) | `eventsOn` |
| [L1095](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1095) | `css` |
| [L1096](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1096) | `evHtml` |
| [L1100](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1100) | `head` |
| [L1112](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1112) | `monthHtml` |
| [L1122](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1122) | `weekHtml` |
| [L1131](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1131) | `linksOf` |
| [L1137](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1137) | `k12TextOf` |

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

### 📦 [js/monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) — 1211 lines (271.6 KB)



#### Key Functions & Methods (showing 8 of 8)
| Line | Function / Method |
| :---: | :--- |
| [L1072](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1072) | `byId` |
| [L1077](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1077) | `getDataUri` |
| [L1087](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1087) | `setPose` |
| [L1103](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1103) | `cyclePose` |
| [L1112](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1112) | `install` |
| [L1144](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1144) | `renderSvg` |
| [L1168](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1168) | `renderHtml` |
| [L1182](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js#L1182) | `thumbnailHtml` |

---

### 📦 [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) — 1033 lines (91.7 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L76–L208](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L76-L208) | actions |
| [L209–L242](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L209-L242) | sidebar |
| [L243–L457](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L243-L457) | shared bits |
| [L458–L830](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L458-L830) | Today |
| [L831–L838](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L831-L838) | 3D Island Home (owned by js/island-shell.js) |
| [L839–L859](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L839-L859) | Board & Book |
| [L860–L884](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L860-L884) | More |
| [L885–L900](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L885-L900) | Old lessons |
| [L901–L1033](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L901-L1033) | Search everywhere |


#### Key Functions & Methods (showing 53 of 53)
| Line | Function / Method |
| :---: | :--- |
| [L11](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11) | `esc` |
| [L12](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L12) | `jsq` |
| [L15](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L15) | `svgIcon` |
| [L71](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L71) | `placeOf` |
| [L78](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L78) | `loadScriptOnce` |
| [L108](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L108) | `window.openProgressCheckForClass` |
| [L116](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L116) | `window.renderProgressCheckView` |
| [L126](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L126) | `openSeasonUrl` |
| [L136](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L136) | `openUrl` |
| [L140](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L140) | `activeGrade` |
| [L210](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L210) | `sidebarHtml` |
| [L235](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L235) | `railHtml` |
| [L425](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L425) | `card` |
| [L429](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L429) | `splitTitle` |
| [L450](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L450) | `window.EAAShortTitle` |
| [L451](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L451) | `tile` |
| [L459](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L459) | `pad` |
| [L460](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L460) | `ymd` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L461) | `mins` |
| [L462](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L462) | `classes` |
| [L463](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L463) | `className` |
| [L464](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L464) | `eventsOn` |
| [L469](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L469) | `birthdaysOn` |
| [L470](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L470) | `gradeOf` |
| [L474](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L474) | `firstPage` |
| [L490](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L490) | `shipWeekify` |
| [L506](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L506) | `openShipWeek` |
| [L517](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L517) | `actionItems` |
| [L520](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L520) | `add` |
| [L557](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L557) | `actions` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L563) | `shortCls` |
| [L564](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L564) | `classColor` |
| [L572](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L572) | `artFor` |
| [L581](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L581) | `sceneFor` |
| [L587](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L587) | `unitPagesOf` |
| [L593](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L593) | `summaryFor` |
| [L605](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L605) | `dayName` |
| [L614](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L614) | `todayNowPlayingTitle` |
| [L619](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L619) | `todayStageHtml` |
| [L667](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L667) | `pickToday` |
| [L685](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L685) | `renderToday` |
| [L832](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L832) | `renderHome` |
| [L840](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L840) | `renderTools` |
| [L863](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L863) | `renderMore` |
| [L887](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L887) | `renderLessonArchive` |
| [L907](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L907) | `norm` |
| [L908](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L908) | `index` |
| [L936](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L936) | `score` |
| [L947](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L947) | `openSearch` |
| [L969](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L969) | `paint` |
| [L991](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L991) | `paintSel` |
| [L998](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L998) | `closeSearch` |
| [L999](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L999) | `pickResult` |

---

### 📦 [js/mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) — 995 lines (46.4 KB)

#### Section Banners (6)
| Lines | Section Title |
| :---: | :--- |
| [L19–L146](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L19-L146) | RARITY DESIGN SYSTEM & SOUND SYNTHESIS |
| [L147–L225](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L147-L225) | CANVAS 2D CONFETTI & STAR BURST ENGINE |
| [L226–L347](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L226-L347) | 3D ISOMETRIC CHEST SVG RENDERER |
| [L348–L629](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L348-L629) | UNBOXING MODAL CONTROLLER (4-STEP CINEMATIC FLOW) |
| [L630–L973](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L630-L973) | INTERACTIVE GIFTING & TRADING CABINET CONTROLLER |
| [L974–L995](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L974-L995) | EXPORT SINGLETONS & GLOBAL BINDINGS |


#### Key Functions & Methods (showing 6 of 6)
| Line | Function / Method |
| :---: | :--- |
| [L54](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L54) | `playUnboxingAudioSequence` |
| [L150](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L150) | `launchConfettiBurst` |
| [L179](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L179) | `render` |
| [L229](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L229) | `render3DChestSVG` |
| [L986](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L986) | `window.openMysteryBoxModal` |
| [L989](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js#L989) | `window.openTradingCabinet` |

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


