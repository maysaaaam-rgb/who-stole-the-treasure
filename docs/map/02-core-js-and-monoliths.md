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

## 2. All `js/*.js` Modules Grouped by Subsystem (89 files)

### Utilities & Helpers (21)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | 4.2 KB | 121 | #40 (`v=20261216audit1`) | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio) |
| [app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js) | 58.7 KB | 1580 | Standalone | `app`, `addQuickXP`, `syncSingleStudentXP`, `openDirectXPEdit` | Main Application Engine: State, Transitions, Interactions, Responsive Stage Scaling |
| [audio.js](file:///C:/Users/maysa/Desktop/DV/js/audio.js) | 11.6 KB | 402 | Standalone | `soundEngine` | Audio Engine for "Who Stole the Treasure?" |
| [avatar-3d-engine.js](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js) | 78.9 KB | 1847 | Standalone | `Avatar3DEngine` | ENGLISH ADVENTURE ACADEMY — 3D .GLB AVATAR, AUTO-RIGGER & BONE-SOCKET ENGINE (v2) |
| [catalog-index.js](file:///C:/Users/maysa/Desktop/DV/js/catalog-index.js) | 12.5 KB | 238 | #2 (`v=20261220m4`) | `CatalogIndex` | ENGLISH ADVENTURE ACADEMY — DEEP CATALOG INDEX MODULE (js/catalog-index.js) |
| [cloud-document.js](file:///C:/Users/maysa/Desktop/DV/js/cloud-document.js) | 5.7 KB | 155 | #8 (`v=20261220m6`) | `CloudDocument`, `cloudDocuments` | ENGLISH ADVENTURE ACADEMY — DEEP CLOUD DOCUMENT ADAPTER (js/cloud-document.js) |
| [data.js](file:///C:/Users/maysa/Desktop/DV/js/data.js) | 36.4 KB | 965 | Standalone | — | Game Data for "Who Stole the Treasure?" & "Detective Preparation" |
| [doc-camera.js](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js) | 67.9 KB | 1391 | Standalone | `DocCamera` | ═══════════════════════════════════════════════════════════════════════════ |
| [eaa-game-host.js](file:///C:/Users/maysa/Desktop/DV/js/eaa-game-host.js) | 6.7 KB | 199 | Standalone | `EAAGameHost` | ENGLISH ADVENTURE ACADEMY — UNIVERSAL THREE.JS-FREE GAME HOST (js/eaa-game-host.js) |
| [game-xp-inbox.js](file:///C:/Users/maysa/Desktop/DV/js/game-xp-inbox.js) | 12.9 KB | 390 | #63 (`v=20261220m1`) | `EAAGameXpInbox` | ENGLISH ADVENTURE ACADEMY — GAME XP INBOX & ACTIVE ROSTER MODULE |
| [games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | 5.3 KB | 145 | #64 (`v=20261220m1`) | `GamesPointsBridge` | ENGLISH ADVENTURE ACADEMY — GAMES COLLECTION XP BRIDGE (js/games-points-bridge.js) |
| [platform-router.js](file:///C:/Users/maysa/Desktop/DV/js/platform-router.js) | 3 KB | 104 | #13 (`v=20261220m3`) | `PlatformRouter`, `platformRouter` | ENGLISH ADVENTURE ACADEMY — DEEP PLATFORM ROUTER (js/platform-router.js) |
| [pupil-progression.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-progression.js) | 6.5 KB | 170 | #14 (`v=20261220m3`) | `PupilProgression` | ENGLISH ADVENTURE ACADEMY — DEEP PUPIL PROGRESSION & OWNERSHIP MODULE (js/pupil-progression.js) |
| [pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | 23.9 KB | 395 | #21 (`v=20261220m3`) | `EAAPupilName`, `PupilRanks` | ═══════════════════════════════════════════════════════════════ |
| [season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | 19.9 KB | 310 | #22 (`v=20261220m6`) | `EAASeason` | ═══════════════════════════════════════════════════════════════ |
| [season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | 19.6 KB | 227 | #54 (`v=20261216audit1`) | `Season1Report` | ═══════════════════════════════════════════════════════════════ |
| [sound-engine.js](file:///C:/Users/maysa/Desktop/DV/js/sound-engine.js) | 17 KB | 537 | Standalone | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio Engine) |
| [today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) | 56.1 KB | 1018 | #58 (`v=20261219mag1`) | `TodayTrends` | LANTERN KIDS DAILY — LIVING INTERACTIVE CLASSROOM MAGAZINE (A1 · G3–G4) |
| [voice.js](file:///C:/Users/maysa/Desktop/DV/js/voice.js) | 5.9 KB | 128 | Standalone | `EAAVoice` | EAA shared voice module (window.EAAVoice) |
| [weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | 12.5 KB | 187 | #35 (`v=20261220m6`) | `WeeklyCheck` | js/weekly-check.js — 5-minute Weekly Check (teacher request, 25 Nov 2026) |
| [xp-ledger.js](file:///C:/Users/maysa/Desktop/DV/js/xp-ledger.js) | 18 KB | 499 | #4 (`v=20261220m1`) | `EAAXpLedger`, `EAAXpIntents`, `markXpIntent` | ENGLISH ADVENTURE ACADEMY — DEEP XP LEDGER & CLOUD RECONCILIATION MODULE |

### Assessments, Quizzes & Reports (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | 6.2 KB | 250 | #47 (`v=20261216audit1`) | `ALL_ABOUT_ME_TEAMS`, `AllAboutMeData` | ALL ABOUT ME: classroom teams (public, ids and team names only) + survey answers. |
| [all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | 16.3 KB | 422 | #48 (`v=20261216audit1`) | `AllAboutMeProfile` | All About Me (AAM) Student Profile View Component |
| [gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | 24.9 KB | 552 | #41 (`v=20261216audit1`) | `playHarmonicChime`, `renderCurrentView`, `EVOLUTION_TIERS`, `getStageFromXP` | ENGLISH ADVENTURE ACADEMY — GAMIFICATION & EVOLUTION MILESTONES ENGINE |
| [milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | 26.8 KB | 350 | #65 (`v=20261216audit1`) | `openMonsterLevelUpModal`, `updateHeaderBadges`, `openStudentDetail`, `MilestoneCeremony` | 1,000 XP Grand Ceremony: a big full-screen celebration for a pupil who reaches Level 5 (Adventurer), |
| [parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | 46.6 KB | 425 | #53 (`v=20261220m6`) | `ParentReport` | Parent report cards. One clean A4 card per pupil: parents' names, the 4 skills, Unit 3 quiz in words, homework, XP, attendance and a short teacher comment in En |
| [progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) | 108.2 KB | 1595 | Standalone | `setProgressCheckViewMode`, `triggerManualCloudSync`, `switchProgressCheckSelection`, `switchProgressCheckClass` | ENGLISH ADVENTURE ACADEMY — FOUR-SKILL WHOLE-CLASS PROGRESS CHECK |
| [quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | 18.7 KB | 521 | #68 (`v=20261216audit1`) | `ClassroomSoundboard`, `classSoundboard`, `playCoinChime`, `playPartyHorn` | Adventure Academy - Quiz & Task-by-Task Worksheet Grading Engine |
| [quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | 22.1 KB | 177 | #51 (`v=20261216audit1`) | `QuizResults` | Unit 3 paper quiz results (Grade 3, Form B, 15 Oct 2026). Opens from the library card "Unit 3 Quiz Results". |
| [quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | 11 KB | 133 | #52 (`v=20261216audit1`) | `QuizSkills` | Unit 3 quiz -> the pupil's 4 skills (listening, reading, writing, speaking) -> saved as an assessment, so the report generator, the Progress & CEFR page and the |
| [sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | 15 KB | 172 | #49 (`v=20261216audit1`) | `SheetSync` | Google Sheet sync for the Assignments page. |
| [worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | 10.1 KB | 100 | #50 (`v=20261216audit1`) | `WorksheetSync` | Worksheet sync: shows this grade's worksheets at the top of the Assignments page, checks that each worksheet file opens, |

### Live Classroom & Smartboard (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [bathroom-pass.js](file:///C:/Users/maysa/Desktop/DV/js/bathroom-pass.js) | 12.2 KB | 109 | Standalone | `BathroomPass` | Bathroom pass: a pupil signs out and back in on the Class Board, the teacher gets the times. |
| [birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | 17.5 KB | 192 | #39 (`v=20261216audit1`) | `Birthday` | Birthday Star: press a birthday pupil's monster or name (roster card or Class Board) and a full-screen birthday |
| [board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | 9.6 KB | 76 | #32 (`v=20261216audit1`) | `BoardScenes` | Class Board scenes: the roster becomes a place where the monsters live. The scene changes with the class and the date |
| [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | 189.7 KB | 2055 | #34 (`v=20261216audit1`) | `ClassBoard`, `renderClassBoardView` | Class Board: a full-screen projector view. Every monster with its points and quick +1/+5/+10, |
| [class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | 22.9 KB | 249 | #29 (`v=20261220m6`) | `ClassJourney` | Where we are (teacher only): for each class the last lesson (done or not), what the class still finds hard, the next lesson with what to print, |
| [class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | 27.8 KB | 477 | #37 (`v=20261220m3`) | `openGameMaker`, `ClassMode`, `renderGameShelf` | Class Mode: a bright, picture-first skin for the whole platform, used on the smartboard. |
| [class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | 14.8 KB | 119 | #36 (`v=20261216audit1`) | `EAA_ILLUSTRATED_MONSTERS`, `ClassRewards`, `renderRewardsHall` | Rewards Hall: the smartboard Podium & Badges view inside the unified Store & Podium Hub. |
| [class-view.js](file:///C:/Users/maysa/Desktop/DV/js/class-view.js) | 20.1 KB | 203 | Standalone | `ClassView`, `renderClassView` | Class view: one simple smartboard screen for the classroom. Big 3D picture buttons only. |
| [classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | 35.4 KB | 577 | #67 (`v=20261216audit1`) | `EaaAudioBus`, `ClassroomSoundboard`, `ClassroomSoundList`, `classSoundboard` | English Adventure Academy - Classroom Soundboard Engine v2 |
| [simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | 58.1 KB | 1223 | #66 (`v=20261216audit1`) | `renderMonsterAvatar`, `closeModal`, `SimonSaysController`, `simonGame` | ENGLISH ADVENTURE ACADEMY — SIMON SAYS CLASSROOM GAME |
| [voice-fx.js](file:///C:/Users/maysa/Desktop/DV/js/voice-fx.js) | 35.1 KB | 436 | Standalone | `VoiceFX` | Voice Changer (teacher toolkit): speak into the microphone and the speakers play your voice as a character. |

### Curriculum, Library & Island (13)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | 161.8 KB | 1213 | #27 (`v=20261220m4`) | `renderCalendarView`, `CalendarView` | Teacher calendar (sidebar: 📅 Calendar). Month and Week views of: the lessons of every class (from the weekly timetable, or the k12 timetable until it is set), |
| [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | 419.3 KB | 10769 | #1 (`v=20261218sl1`) | `GAMES_DATA` | English Adventure Academy — Curriculum & Games Registry |
| [homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | 15.3 KB | 392 | #11 (`v=20261216audit1`) | `ALICE_HOMEWORK_ASSIGNMENTS`, `ALICE_WONDERLAND_XP_QUEST`, `AdventureAcademy`, `openMonsterLevelUpModal` | ADVENTURE ACADEMY — DISCRETE HOMEWORK XP TASKS DATA |
| [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | 13.3 KB | 319 | #16 (`v=20261216audit1`) | `IslandApply` | Practice Island — Platform XP & Monster Look Auto-Applier (js/island-apply.js) |
| [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | 39.3 KB | 605 | #60 (`v=20261220m3`) | `IslandShell`, `lockPlatformSession`, `switchView` | ═══════════════════════════════════════════════════════════════ |
| [library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | 9.7 KB | 103 | #31 (`v=20261216audit1`) | `LibraryCurate` | Library clean-up: hide the lessons and games you do not want, star the best ones. |
| [library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js) | 19.6 KB | 333 | #45 (`v=20261216audit1`) | `LibraryShelf` | Library shelf: Unified Hub 2 ("Lessons & Games"). |
| [library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | 26.4 KB | 657 | #44 (`v=20261216audit1`) | `getFilteredLibraryLessons`, `launchGame`, `LibraryController`, `CurriculumLibraryController` | ENGLISH ADVENTURE ACADEMY — LESSON LIBRARY ARCHITECTURE (V3.0) |
| [retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | 1.6 KB | 32 | #24 (`v=20261216audit1`) | `RetiredThemes` | Retired themes (2 Nov 2026): Alice in Wonderland and the Chuseok / Korean festival are gone from the platform. |
| [revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | 10.2 KB | 107 | #28 (`v=20261220m6`) | `RevisionBoard` | Revision board (teacher only): what the class missed, each pupil's level, suggested groups and pairs, and the cloud copy. |
| [theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | 1.9 KB | 38 | #46 (`v=20261216audit1`) | `updateClassroomTheme`, `resolveStudentCompanion`, `getStudentBadge`, `renderStudentThemeBadge` | ENGLISH ADVENTURE ACADEMY: class themes and companion badges (neutral version, 2 Nov 2026) |
| [timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | 50.8 KB | 395 | #25 (`v=20261219t1`) | `Timetable` | Weekly timetable: the teacher sets it once (per class, Monday to Friday) and the dashboard and the Class Board |
| [unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | 53.1 KB | 128 | #26 (`v=20261216audit1`) | `Unit2Content` | Unit 2 content for Grade 3 (Global Readings 2, Thank You) and Grade 4 (Global Readings 3, What Lives Here?). |

### Avatars, Monsters & Store (21)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | 13.2 KB | 141 | #19 (`v=20261216audit1`) | `ClassroomCosmetics` | Classroom Store extras: the catalog and the sounds. |
| [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | 266.6 KB | 3842 | #23 (`v=20261220m3`) | `boxTierInfo`, `EAA_ILLUSTRATED_MONSTERS`, `renderBoxTierCardsHtml`, `ClassroomStore` | Classroom Store: coins, buying monster items and mystery boxes, and classroom privileges. |
| [evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | 0.8 KB | 12 | #12 (`v=20261216audit1`) | `EAA_EVOLUTION_XP`, `EAA_RANK_NAMES`, `EAA_NEAR_EVOLVE_XP` | The XP needed for each of the 10 pupil ranks / progression tiers, in ONE place. |
| [monster-anchors.js](file:///C:/Users/maysa/Desktop/DV/js/monster-anchors.js) | 17.3 KB | 7 | Standalone | `MONSTER_ANCHORS`, `MONSTER_ITEM_BOX` | Generated: positions of the head, eyes, neck, body and paw on every illustrated monster (1024px space), |
| [monster-closet.js](file:///C:/Users/maysa/Desktop/DV/js/monster-closet.js) | 18.5 KB | 191 | Standalone | `EAA_ILLUSTRATED_MONSTERS`, `MonsterCloset`, `renderMonsterCloset` | Monster Closet: pick a pupil, try things on the 3D monster, save. |
| [monster-costumes-meta.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes-meta.js) | 27.1 KB | 53 | #17 (`v=20261220m3`) | `MonsterCostumes` | ENGLISH ADVENTURE ACADEMY — LIGHTWEIGHT COSTUME METADATA CATALOG (js/monster-costumes-meta.js) |
| [monster-costumes.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes.js) | 30.8 KB | 303 | Standalone | `MonsterCostumes` | Monster Costumes: 8 themed sets x 3 pieces (24 new drawn items). |
| [monster-costumes2.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes2.js) | 29.6 KB | 209 | Standalone | — | Monster Costumes, batch 2: 8 more themed sets (24 pieces) and 4 standalone legendary pieces. |
| [monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js) | 13 KB | 97 | Standalone | — | Monster Costumes, batch 3: Halloween. 4 themed sets and 3 standalone pieces (12 pieces), all friendly and funny. |
| [monster-costumes4.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes4.js) | 8.4 KB | 89 | Standalone | — | Monster Costumes, batch 4: the Mythic shelf (5 animated pieces, the top of the store) and trails (6 effects that follow the monster in the Island's walking worl |
| [monster-dressup.js](file:///C:/Users/maysa/Desktop/DV/js/monster-dressup.js) | 22.2 KB | 322 | Standalone | `MonsterDressUp`, `EAA_ILLUSTRATED_MONSTERS` | Monster Dress-Up: puts accessory pictures on the illustrated monsters. |
| [monster-outfits.js](file:///C:/Users/maysa/Desktop/DV/js/monster-outfits.js) | 19.8 KB | 211 | Standalone | `MonsterOutfits` | Monster outfits, redrawn 10 Nov 2026 to match the 3D shop pictures (colour, collar, buttons, belts, emblems). |
| [monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | 271.6 KB | 1211 | #18 (`v=20261216shop3`) | `MonsterPets` | Monster Pets & 3D Character Buddies Pack |
| [monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | 272.8 KB | 4614 | Standalone | `currentEvolutionBannerSpecies`, `switchEvolutionBannerSpecies`, `MonsterRenderer`, `getMonsterAsset` | ENGLISH ADVENTURE ACADEMY — PROCEDURAL MONSTER RENDERER |
| [mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | 46.4 KB | 995 | #42 (`v=20261216audit1`) | `MysteryBoxModal`, `TradingCabinet`, `openMysteryBoxModal`, `openTradingCabinet` | ENGLISH ADVENTURE ACADEMY — MYSTERY BOX UNBOXING & TRADING ENGINE |
| [mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | 21 KB | 223 | #43 (`v=20261216audit1`) | `MysteryBoxArt` | Mystery box opening, version 2 (9 Nov 2026). Replaces the drawn chest and the "energy surge" texts. |
| [no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | 10.1 KB | 176 | #20 (`v=20261220m3`) | `EAA_HIDE_MONSTERS`, `MonsterRenderer`, `renderMonsterSVG`, `renderMonsterLiveStage` | Monsters hidden (11 Nov 2026). |
| [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | 237.8 KB | 4670 | #33 (`v=20261220m3`) | `PupilAvatars` | Pupil avatars (v2) |
| [pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | 17.9 KB | 156 | #57 (`v=20261216audit1`) | `PupilCard` | Pupil trading card, laid out like a real Yu-Gi-Oh monster card: a name banner with an attribute orb, level stars, the monster picture in a framed art box |
| [pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | 19.9 KB | 173 | #56 (`v=20261216audit1`) | `PupilProfile` | Pupil profile: one dark page for the teacher (no tabs). Top: who, status + reason, quick actions. Then the numbers that matter (XP, quiz, homework, |
| [sleepy-monster.js](file:///C:/Users/maysa/Desktop/DV/js/sleepy-monster.js) | 33.8 KB | 633 | Standalone | `SleepyMonster`, `openSleepyMonster` | Sleepy Monster: a full-screen noise game for the class. |

### Core Platform & State (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | 132.6 KB | 1243 | #30 (`v=20261216audit1`) | `EAAOpenExamReport`, `CommandCenter`, `renderCommandCenterView` | Command Center: a dense, calm teacher overview (class stats, the XP each pupil earned day by day, homework of the last two weeks from the Google Sheets, activit |
| [daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | 11.9 KB | 171 | #61 (`v=20261216audit1`) | `DailyBackup` | Daily backup of the classroom data (XP, coins, shop, attendance) on this device. |
| [daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | 4.2 KB | 38 | #55 (`v=20261216audit1`) | `DailyReport` | Daily report page. The 18:00 school-day check (a scheduled task that reads the school's k12 site and the platform in the teacher's own Chrome) writes its summar |
| [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | 87.1 KB | 985 | #59 (`v=20261220m4`) | `loadScriptOnce`, `VoiceFX`, `openProgressCheckForClass`, `renderProgressCheckView` | Platform layout (29 Nov 2026, docs/PLATFORM_REPLAN.md): ONE menu = the Dock (js/island-shell.js). |
| [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | 1024.5 KB | 16708 | #62 (`v=20261220m4`) | `escapeHtml`, `showNotification`, `updateClassroomTheme`, `prevTextbookPage` | ENGLISH ADVENTURE ACADEMY — MASTER APPLICATION CONTROLLER & ROUTER |
| [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | 735.8 KB | 17017 | #15 (`v=20261220m1`) | `renderStudentRoster`, `renderCurrentView`, `safeBackgroundSupabaseSync`, `AdventureAcademy` | ENGLISH ADVENTURE ACADEMY — RELATIONAL PERSISTENT SCHOOL DATA ENGINE |

### Cloud, Auth & Privacy (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | 2.7 KB | 62 | #3 (`v=20261216audit1`) | `EAAOffline` | Turns on the offline safety net (sw.js) and shows a small note when the internet is down. |
| [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | 123.2 KB | 80 | #38 (`v=20261216audit1`) | `EAAPrivate` | PRIVATE DATA BUNDLE (encrypted). |
| [school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | 0.6 KB | 14 | #10 (`v=20261220m1`) | `SchoolCloudSync` | ENGLISH ADVENTURE ACADEMY — CLOUD SYNC COMPATIBILITY ALIAS (js/school-cloud-sync.js) |
| [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | 89.8 KB | 2022 | #7 (`v=20261220m6`) | `createClient`, `supabaseClient`, `addEventListener`, `pushStudentXPBatch` | ENGLISH ADVENTURE ACADEMY — SUPABASE POSTGRESQL DATABASE CLIENT (v2.0) |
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

### 📦 [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) — 16708 lines (1024.5 KB)

#### Section Banners (50)
| Lines | Section Title |
| :---: | :--- |
| [L126–L410](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L126-L410) | 1. INITIALIZATION & GLOBAL EVENT LISTENERS |
| [L411–L957](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L411-L957) | SUPABASE CLOUD DATABASE CONFIGURATION & MANAGEMENT MODAL CONTROLLER |
| [L958–L1153](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L958-L1153) | GLOBAL GAME LAUNCHER ROUTING |
| [L1154–L1234](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1154-L1234) | 4 ELEMENTAL SPECIES ARCHETYPES (LOCAL 3D RASTER MASCOTS) |
| [L1235–L1578](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1235-L1578) | CANONICAL STUDENT MONSTER AVATAR & STAGE RENDERER (3D RASTER MASCOTS) |
| [L1579–L1797](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1579-L1797) | 2. MODAL & CONFIRMATION CONTROLLERS |
| [L1798–L2800](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1798-L2800) | 3. ENTITY CRUD HANDLERS (STUDENTS, CLASSES, GAMES, CURRICULUM, ETC.) |
| [L2801–L3487](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L2801-L3487) | 4. STUDENT PROFILE MANAGEMENT CENTER (8 SUB-TABS) |
| [L3488–L3879](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3488-L3879) | 5. VIEW CONTROLLERS (STUDENTS, CLASSES, CURRICULUM, LIBRARY, ETC.) |
| [L3880–L4777](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3880-L4777) | CLASSROOM HUB (Heart of the Class: Visual Avatars, Groups, Points, Toolkit) |
| [L4778–L5266](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L4778-L5266) | CURRICULUM MANAGEMENT (Reordering, Units, Lessons, Objectives) |
| [L5267–L6481](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5267-L6481) | let libraryActiveCatalogTab = 'games'; // 'games' · 'worksheets' |
| [L6482–L6671](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6482-L6671) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6672–L6840](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6672-L6840) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6841–L7023](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6841-L7023) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L7024–L7220](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7024-L7220) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7221–L7483](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7221-L7483) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7484–L7649](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7484-L7649) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7650–L7803](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7650-L7803) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7804–L8020](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7804-L8020) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8021–L8128](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8021-L8128) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8129–L8198](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8129-L8198) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8199–L9769](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8199-L9769) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9770–L9930](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9770-L9930) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L9931–L10759](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9931-L10759) | function renderCurrentView() { |
| [L10760–L10815](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10760-L10815) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10816–L10947](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10816-L10947) | WORKSHEET CRUD HANDLERS |
| [L10948–L11105](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10948-L11105) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11106–L11199](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11106-L11199) | RUBRICS & CRITERIA HANDLERS |
| [L11200–L11329](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11200-L11329) | GAMIFICATION & BADGES HANDLERS |
| [L11330–L11465](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11330-L11465) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11466–L11469](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11466-L11469) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11470–L11582](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11470-L11582) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11583–L11786](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11583-L11786) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11787–L11810](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11787-L11810) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11811–L11954](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11811-L11954) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L11955–L12036](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11955-L12036) | CALENDAR EVENT HANDLERS |
| [L12037–L12115](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12037-L12115) | PORTFOLIO ARTIFACT HANDLERS |
| [L12116–L12173](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12116-L12173) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12174–L12203](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12174-L12203) | MOVE STUDENT HANDLERS |
| [L12204–L12216](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12204-L12216) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12217–L12240](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12217-L12240) | MESSAGE THREAD HANDLERS |
| [L12241–L12303](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12241-L12303) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12304–L12690](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12304-L12690) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12691–L15445](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12691-L15445) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L15446–L15630](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15446-L15630) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L15631–L16263](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15631-L16263) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L16264–L16315](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16264-L16315) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L16316–L16410](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16316-L16410) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L16411–L16708](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16411-L16708) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |


#### Key Functions & Methods (showing 60 of 528)
| Line | Function / Method |
| :---: | :--- |
| [L10](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10) | `escapeHtml` |
| [L19](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L19) | `showNotification` |
| [L129](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L129) | `initApp` |
| [L254](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L254) | `window.toggleRoleDropdown` |
| [L261](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L261) | `setupRoleSwitcher` |
| [L285](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L285) | `setupHeaderControls` |
| [L318](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L318) | `setupGlobalCloudSyncUI` |
| [L323](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L323) | `updateBadge` |
| [L373](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L373) | `window.triggerGlobalCloudSync` |
| [L400](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L400) | `window.handleCloudSyncButtonClick` |
| [L414](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L414) | `window.toggleCloudKeyVisibility` |
| [L420](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L420) | `window.openCloudDatabaseModal` |
| [L478](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L478) | `window.handleTestCloudConnection` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L563) | `window.handleSaveCloudConfig` |
| [L661](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L661) | `window.handleCopyQuickConnectUrl` |
| [L689](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L689) | `window.handleManualCloudSync` |
| [L785](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L785) | `window.handleClearCloudCredentials` |
| [L794](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L794) | `populateHeaderClassSelect` |
| [L804](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L804) | `studentMiniAvatarHtml` |
| [L812](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L812) | `setHeaderPicture` |
| [L825](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L825) | `updateHeaderBadges` |
| [L857](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L857) | `populateHeaderStudentSelect` |
| [L887](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L887) | `window.triggerQuickSearch` |
| [L902](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L902) | `setupGlobalShortcuts` |
| [L916](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L916) | `handleHashRouting` |
| [L961](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L961) | `window.launchGame` |
| [L1062](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1062) | `closeTransientPopups` |
| [L1073](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1073) | `performSwitchView` |
| [L1100](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1100) | `window.switchView` |
| [L1112](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1112) | `window.switchCurriculumBook` |
| [L1119](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1119) | `window.switchLibraryCatalogTab` |
| [L1124](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1124) | `window.switchAssessmentsSubTab` |
| [L1129](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1129) | `window.switchLibraryTab` |
| [L1135](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1135) | `window.openClass` |
| [L1145](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1145) | `getStudentAvatarEmoji` |
| [L1186](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1186) | `getStudentMascot` |
| [L1207](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1207) | `getStudentSpeciesData` |
| [L1216](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1216) | `getStudentArchetype` |
| [L1238](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1238) | `window.renderMonsterAvatar` |
| [L1260](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1260) | `window.renderMonsterStageBadge` |
| [L1297](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1297) | `getMonsterAsset` |
| [L1339](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1339) | `getIllustratedMonsterUrl` |
| [L1352](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1352) | `heroMonsterHtml` |
| [L1372](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1372) | `getStudentMonsterAvatarUrl` |
| [L1378](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1378) | `getStudentMonsterAvatarUrlCore` |
| [L1437](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1437) | `window.renderStudentMonsterCard` |
| [L1538](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1538) | `window.openAvatarSelector` |
| [L1543](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1543) | `calculateStudentProgressPct` |
| [L1552](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1552) | `determineStudentStatus` |
| [L1563](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1563) | `window.switchClassTab` |
| [L1574](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1574) | `window.switchStudentProfileTab` |
| [L1582](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1582) | `window.toggleCreateDropdown` |
| [L1591](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1591) | `window.toggleCardDropdown` |
| [L1612](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1612) | `closeAllCardMenus` |
| [L1617](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1617) | `window.toggleLibraryManageMode` |
| [L1678](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1678) | `window.openModal` |
| [L1707](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1707) | `window.closeModal` |
| [L1731](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1731) | `window.closeAllModals` |
| [L1744](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1744) | `window.confirmAction` |
| [L1765](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1765) | `window.handleExecuteConfirmedAction` |

---

### 📦 [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) — 10769 lines (419.3 KB)



#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) — 4670 lines (237.8 KB)

#### Section Banners (3)
| Lines | Section Title |
| :---: | :--- |
| [L781–L2959](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L781-L2959) | picture cache (IndexedDB): finished avatar pictures survive a page reload ---------- |
| [L2960–L3629](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L2960-L3629) | Game Maker & 3D Stadium Avatar Bridge ---------- |
| [L3630–L4670](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L3630-L4670) | for the shop & unified studio: item facts, try-on, style and wearing ---------- |


#### Key Functions & Methods (showing 60 of 155)
| Line | Function / Method |
| :---: | :--- |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L20) | `withVer` |
| [L46](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L46) | `headFix` |
| [L285](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L285) | `auraUrl` |
| [L288](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L288) | `petById` |
| [L293](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L293) | `petImageUrl` |
| [L313](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L313) | `pickerCategories` |
| [L328](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L328) | `allItemCount` |
| [L332](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L332) | `inClassMode` |
| [L389](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L389) | `prettyName` |
| [L440](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L440) | `client` |
| [L441](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L441) | `store` |
| [L442](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L442) | `esc` |
| [L443](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L443) | `firstName` |
| [L446](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L446) | `monstersHidden` |
| [L447](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L447) | `mode` |
| [L449](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L449) | `setMode` |
| [L454](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L454) | `lockMode` |
| [L460](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L460) | `rerender` |
| [L465](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L465) | `loadImg` |
| [L474](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L474) | `seedBuiltinDefaults` |
| [L519](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L519) | `cleanApprovedForSave` |
| [L526](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L526) | `saveLocal` |
| [L537](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L537) | `nowIso` |
| [L539](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L539) | `mergeDocs` |
| [L562](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L562) | `markRemoved` |
| [L573](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L573) | `readSyncRow` |
| [L580](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L580) | `hiddenRow` |
| [L583](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L583) | `writeHeadRows` |
| [L600](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L600) | `readHeadRows` |
| [L616](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L616) | `decodeDataUrlToArrayBuffer` |
| [L628](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L628) | `fetchLocal3dHead` |
| [L636](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L636) | `getHead3d` |
| [L654](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L654) | `preloadHeads3d` |
| [L701](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L701) | `writeSyncRow` |
| [L723](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L723) | `readJson` |
| [L734](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L734) | `writeJson` |
| [L738](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L738) | `fetchHead` |
| [L742](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L742) | `fromLocalDev` |
| [L748](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L748) | `fromCloud` |
| [L758](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L758) | `fetchEmotionHead` |
| [L776](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L776) | `fetchWear` |
| [L784](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L784) | `picCacheOpen` |
| [L797](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L797) | `headKey` |
| [L803](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L803) | `picSig` |
| [L806](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L806) | `picCacheGet` |
| [L816](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L816) | `picCachePut` |
| [L824](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L824) | `equipSignature` |
| [L827](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L827) | `load` |
| [L936](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L936) | `studentRecord` |
| [L949](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L949) | `equippedOf` |
| [L961](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L961) | `avatarEquipFromMonster` |
| [L983](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L983) | `effectiveWear` |
| [L1002](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1002) | `studentOwnsItem` |
| [L1053](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1053) | `levelMap` |
| [L1058](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1058) | `effectMinLevel` |
| [L1063](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1063) | `reqLevelForItem` |
| [L1071](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1071) | `pupilLevel` |
| [L1082](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1082) | `itemLockInfo` |
| [L1099](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1099) | `medianOf` |
| [L1105](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1105) | `analyzeHead` |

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

### 📦 [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) — 3842 lines (266.6 KB)



#### Key Functions & Methods (showing 60 of 190)
| Line | Function / Method |
| :---: | :--- |
| [L51](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L51) | `window.boxTierInfo` |
| [L58](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L58) | `clone` |
| [L59](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L59) | `esc` |
| [L60](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L60) | `uid` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L61) | `notify` |
| [L62](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L62) | `rerender` |
| [L65](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L65) | `data` |
| [L165](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L165) | `flushSave` |
| [L166](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L166) | `save` |
| [L169](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L169) | `wallet` |
| [L178](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L178) | `balance` |
| [L179](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L179) | `log` |
| [L184](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L184) | `hasGrant` |
| [L194](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L194) | `grant` |
| [L205](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L205) | `spend` |
| [L210](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L210) | `refund` |
| [L217](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L217) | `allItems` |
| [L218](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L218) | `findItem` |
| [L219](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L219) | `levelOf` |
| [L220](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L220) | `reqLevel` |
| [L224](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L224) | `isLevelReward` |
| [L225](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L225) | `shopLevel` |
| [L232](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L232) | `isOwned` |
| [L238](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L238) | `isAvailable` |
| [L244](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L244) | `itemPrice` |
| [L248](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L248) | `inSeason` |
| [L255](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L255) | `canSell` |
| [L264](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L264) | `isOff` |
| [L265](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L265) | `shopItems` |
| [L271](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L271) | `buyItem` |
| [L299](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L299) | `boxesBoughtThisWeek` |
| [L303](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L303) | `boxesLeftThisWeek` |
| [L304](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L304) | `buyBox` |
| [L320](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L320) | `weekStart` |
| [L322](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L322) | `isRealPrizePriv` |
| [L326](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L326) | `realPrizesUsedThisWeek` |
| [L335](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L335) | `usedThisWeek` |
| [L339](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L339) | `privilege` |
| [L340](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L340) | `requestPrivilege` |
| [L353](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L353) | `decide` |
| [L364](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L364) | `isRealPrizeReq` |
| [L368](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L368) | `handOutCount` |
| [L369](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L369) | `undoPurchase` |
| [L409](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L409) | `CCo` |
| [L410](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L410) | `cosEntry` |
| [L417](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L417) | `ownedMonsterIds` |
| [L424](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L424) | `setTitleFor` |
| [L436](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L436) | `setTitleItems` |
| [L454](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L454) | `findExtra` |
| [L459](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L459) | `extraOwned` |
| [L463](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L463) | `extraPrice` |
| [L464](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L464) | `touchCos` |
| [L465](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L465) | `buyExtra` |
| [L481](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L481) | `giveExtra` |
| [L489](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L489) | `equipExtra` |
| [L499](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L499) | `equippedExtras` |
| [L525](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L525) | `challengeEntry` |
| [L532](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L532) | `xpLogFor` |
| [L543](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L543) | `challengeProgress` |
| [L568](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L568) | `challengeForItem` |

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

### 📦 [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) — 2022 lines (89.8 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L339–L473](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L339-L473) | 1. STUDENTS CRUD (Full student roster & attributes in PostgreSQL) |
| [L474–L532](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L474-L532) | 2. TEACHER NOTES TABLE (PostgreSQL) |
| [L533–L612](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L533-L612) | 3. ASSESSMENT RESULTS TABLE (PostgreSQL) |
| [L613–L719](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L613-L719) | 4. XP AUDIT LEDGER (PostgreSQL) |
| [L720–L740](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L720-L740) | 5. ATTENDANCE (PostgreSQL) |
| [L741–L798](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L741-L798) | 5B. CLASSES COHORT TABLE (PostgreSQL) |
| [L799–L1075](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L799-L1075) | 6. EDUCATIONAL RESOURCES & LIBRARY (PostgreSQL / Supabase) |
| [L1076–L1141](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1076-L1141) | 7. REALTIME MULTI-DEVICE SUBSCRIPTIONS |
| [L1142–L2022](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1142-L2022) | 7. TWO-WAY STORE SYNCHRONIZATION (Authoritative Supabase -> Store) |


#### Key Functions & Methods (showing 11 of 11)
| Line | Function / Method |
| :---: | :--- |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L34) | `canWriteTeacherCloud` |
| [L1540](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1540) | `toSupabaseRecord` |
| [L1588](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1588) | `fromSupabaseRecord` |
| [L1644](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1644) | `syncWithSupabaseCloud` |
| [L1720](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1720) | `forcePushToSupabase` |
| [L1794](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1794) | `safeSyncStudentToSupabase` |
| [L1844](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1844) | `safeBackgroundSupabaseSync` |
| [L1895](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1895) | `pushStudentXPBatch` |
| [L1936](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1936) | `markXpIntent` |
| [L1979](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1979) | `forcePushTerm2ResetToCloud` |
| [L1990](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1990) | `syncSingleStudentXP` |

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

### 📦 [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) — 1213 lines (161.8 KB)



#### Key Functions & Methods (showing 60 of 69)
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
| [L1029](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1029) | `ensureSeeded` |
| [L1032](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1032) | `lessonsOn` |
| [L1042](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1042) | `eventsOn` |
| [L1069](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1069) | `css` |
| [L1070](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1070) | `evHtml` |
| [L1074](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1074) | `head` |
| [L1086](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1086) | `monthHtml` |
| [L1096](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1096) | `weekHtml` |
| [L1105](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1105) | `linksOf` |
| [L1111](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1111) | `k12TextOf` |
| [L1117](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1117) | `linkBtns` |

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

### 📦 [js/today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) — 1018 lines (56.1 KB)



#### Key Functions & Methods (showing 36 of 36)
| Line | Function / Method |
| :---: | :--- |
| [L389](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L389) | `playTone` |
| [L411](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L411) | `sfxWin` |
| [L412](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L412) | `sfxSoft` |
| [L413](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L413) | `sfxPop` |
| [L414](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L414) | `sfxTick` |
| [L416](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L416) | `esc` |
| [L422](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L422) | `speakText` |
| [L432](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L432) | `stopSpeak` |
| [L436](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L436) | `featuredList` |
| [L440](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L440) | `findItem` |
| [L445](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L445) | `reactState` |
| [L450](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L450) | `addStars` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L461) | `iconSvg` |
| [L477](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L477) | `renderCoverHtml` |
| [L536](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L536) | `renderWidgetsHtml` |
| [L595](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L595) | `renderCardsHtml` |
| [L627](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L627) | `openReader` |
| [L671](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L671) | `onModalEsc` |
| [L673](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L673) | `closeReader` |
| [L682](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L682) | `css` |
| [L814](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L814) | `renderHtml` |
| [L848](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L848) | `refreshCover` |
| [L852](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L852) | `refreshWidgets` |
| [L857](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L857) | `setCat` |
| [L868](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L868) | `nextCover` |
| [L875](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L875) | `defineWord` |
| [L883](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L883) | `react` |
| [L893](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L893) | `answerQuiz` |
| [L913](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L913) | `vote` |
| [L919](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L919) | `resetPoll` |
| [L920](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L920) | `nextPoll` |
| [L927](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L927) | `spinBreak` |
| [L932](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L932) | `stepSpin` |
| [L949](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L949) | `toggleTimer` |
| [L981](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L981) | `resetTimer` |
| [L989](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L989) | `speakItem` |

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

### 📦 [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) — 985 lines (87.1 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L76–L208](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L76-L208) | actions |
| [L209–L242](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L209-L242) | sidebar |
| [L243–L444](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L243-L444) | shared bits |
| [L445–L782](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L445-L782) | Today |
| [L783–L790](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L783-L790) | 3D Island Home (owned by js/island-shell.js) |
| [L791–L811](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L791-L811) | Board & Book |
| [L812–L836](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L812-L836) | More |
| [L837–L852](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L837-L852) | Old lessons |
| [L853–L985](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L853-L985) | Search everywhere |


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
| [L412](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L412) | `card` |
| [L416](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L416) | `splitTitle` |
| [L437](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L437) | `window.EAAShortTitle` |
| [L438](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L438) | `tile` |
| [L446](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L446) | `pad` |
| [L447](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L447) | `ymd` |
| [L448](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L448) | `mins` |
| [L449](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L449) | `classes` |
| [L450](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L450) | `className` |
| [L451](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L451) | `eventsOn` |
| [L456](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L456) | `birthdaysOn` |
| [L457](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L457) | `gradeOf` |
| [L461](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L461) | `firstPage` |
| [L477](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L477) | `shipWeekify` |
| [L493](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L493) | `openShipWeek` |
| [L504](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L504) | `actionItems` |
| [L507](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L507) | `add` |
| [L544](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L544) | `actions` |
| [L550](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L550) | `shortCls` |
| [L551](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L551) | `classColor` |
| [L559](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L559) | `artFor` |
| [L568](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L568) | `sceneFor` |
| [L574](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L574) | `unitPagesOf` |
| [L580](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L580) | `summaryFor` |
| [L592](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L592) | `dayName` |
| [L601](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L601) | `todayNowPlayingTitle` |
| [L606](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L606) | `todayStageHtml` |
| [L654](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L654) | `pickToday` |
| [L672](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L672) | `renderToday` |
| [L784](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L784) | `renderHome` |
| [L792](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L792) | `renderTools` |
| [L815](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L815) | `renderMore` |
| [L839](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L839) | `renderLessonArchive` |
| [L859](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L859) | `norm` |
| [L860](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L860) | `index` |
| [L888](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L888) | `score` |
| [L899](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L899) | `openSearch` |
| [L921](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L921) | `paint` |
| [L943](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L943) | `paintSel` |
| [L950](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L950) | `closeSearch` |
| [L951](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L951) | `pickResult` |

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


