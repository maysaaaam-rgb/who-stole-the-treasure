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
| [lantern-platform.css](file:///C:/Users/maysa/Desktop/DV/css/lantern-platform.css) | 614 KB | 14746 | Yes (#8, `?v=20261231s`) |
| [school-platform.css](file:///C:/Users/maysa/Desktop/DV/css/school-platform.css) | 239.6 KB | 9883 | Yes (#1, `?v=20261216audit1`) |
| [style.css](file:///C:/Users/maysa/Desktop/DV/css/style.css) | 34 KB | 1205 | Yes (#3, `?v=20261216audit1`) |
| [styles.css](file:///C:/Users/maysa/Desktop/DV/css/styles.css) | 48.2 KB | 2346 | Module / Legacy |
| [tines-theme.css](file:///C:/Users/maysa/Desktop/DV/css/tines-theme.css) | 46.8 KB | 1467 | Yes (#7, `?v=20261216audit1`) |
| [ui-polish.css](file:///C:/Users/maysa/Desktop/DV/css/ui-polish.css) | 41.8 KB | 919 | Yes (#4, `?v=20261216audit1`) |

---

## 2. All `js/*.js` Modules Grouped by Subsystem (105 files)

### Utilities & Helpers (36)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | 4.2 KB | 121 | #47 (`v=20261216audit1`) | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio) |
| [ai-pass.js](file:///C:/Users/maysa/Desktop/DV/js/ai-pass.js) | 22.4 KB | 539 | #45 (`v=20270101b`) | `dispatchEvent`, `CustomEvent`, `fetch`, `EAAAiPass` | AI PASS & GEMINI GATEWAY. |
| [app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js) | 58.7 KB | 1580 | Standalone | `app`, `addQuickXP`, `syncSingleStudentXP`, `openDirectXPEdit` | Main Application Engine: State, Transitions, Interactions, Responsive Stage Scaling |
| [audio.js](file:///C:/Users/maysa/Desktop/DV/js/audio.js) | 11.6 KB | 402 | Standalone | `soundEngine` | Audio Engine for "Who Stole the Treasure?" |
| [avatar-3d-engine.js](file:///C:/Users/maysa/Desktop/DV/js/avatar-3d-engine.js) | 78.9 KB | 1847 | Standalone | `Avatar3DEngine` | ENGLISH ADVENTURE ACADEMY — 3D .GLB AVATAR, AUTO-RIGGER & BONE-SOCKET ENGINE (v2) |
| [catalog-index.js](file:///C:/Users/maysa/Desktop/DV/js/catalog-index.js) | 14.7 KB | 259 | #2 (`v=20261231a`) | `CatalogIndex` | ENGLISH ADVENTURE ACADEMY — DEEP CATALOG INDEX MODULE (js/catalog-index.js) |
| [classroom-toolkit.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-toolkit.js) | 43.5 KB | 696 | #71 (`v=20261220m7`) | `ClassroomToolkit`, `showNotification`, `renderToolkitRandomView`, `openClassroomToolkitModal` | ENGLISH ADVENTURE ACADEMY — CLASSROOM TEACHER TOOLKIT (js/classroom-toolkit.js) |
| [cloud-document.js](file:///C:/Users/maysa/Desktop/DV/js/cloud-document.js) | 14 KB | 336 | #8 (`v=20261220m7`) | `CloudDocument`, `cloudDocuments` | ENGLISH ADVENTURE ACADEMY — DEEP CLOUD DOCUMENT ADAPTER (js/cloud-document.js) |
| [club-lines.js](file:///C:/Users/maysa/Desktop/DV/js/club-lines.js) | 8.5 KB | 102 | #24 (`v=20261230xp`) | `ClubLines` | Mender Clubhouse lines (js/club-lines.js) |
| [data.js](file:///C:/Users/maysa/Desktop/DV/js/data.js) | 36.4 KB | 965 | Standalone | — | Game Data for "Who Stole the Treasure?" & "Detective Preparation" |
| [doc-camera.js](file:///C:/Users/maysa/Desktop/DV/js/doc-camera.js) | 67.9 KB | 1391 | Standalone | `DocCamera` | ═══════════════════════════════════════════════════════════════════════════ |
| [eaa-game-host.js](file:///C:/Users/maysa/Desktop/DV/js/eaa-game-host.js) | 6.9 KB | 199 | Standalone | `EAAGameHost` | ENGLISH ADVENTURE ACADEMY — UNIVERSAL THREE.JS-FREE GAME HOST (js/eaa-game-host.js) |
| [game-xp-inbox.js](file:///C:/Users/maysa/Desktop/DV/js/game-xp-inbox.js) | 13.3 KB | 392 | #72 (`v=20261230xp`) | `EAAGameXpInbox` | ENGLISH ADVENTURE ACADEMY — GAME XP INBOX & ACTIVE ROSTER MODULE |
| [games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | 5.9 KB | 152 | #73 (`v=20261230xp`) | `GamesPointsBridge` | ENGLISH ADVENTURE ACADEMY — GAMES COLLECTION XP BRIDGE (js/games-points-bridge.js) |
| [gemini-partner-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/gemini-partner-bridge.js) | 38.6 KB | 887 | #77 (`v=20270101b`) | `switchView`, `BroadcastChannel`, `EAAPartnerBridge`, `addEventListener` | Gemini Partner Bridge — Phone <-> Smartboard Link Module |
| [journey-library.js](file:///C:/Users/maysa/Desktop/DV/js/journey-library.js) | 23.7 KB | 398 | Standalone | `PlatformViews`, `EAAJourneyLibrary` | ENGLISH ADVENTURE ACADEMY — UNITS 1–6 JOURNEY LIBRARY (js/journey-library.js) |
| [lesson-writing-xp.js](file:///C:/Users/maysa/Desktop/DV/js/lesson-writing-xp.js) | 4.7 KB | 106 | Standalone | `EAALessonXp` | LESSON WRITING XP: one shared way for every lesson page to save "+10 Writing XP". |
| [luna-classroom-brain.js](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js) | 135.2 KB | 3424 | #78 (`v=20261231h`) | `EAALunaBrain` | Luna 7.0 — Adaptive Classroom Situation, Memory, Choreography & Live Voice Brain |
| [luna-live-voice.js](file:///C:/Users/maysa/Desktop/DV/js/luna-live-voice.js) | 34.2 KB | 844 | #79 (`v=20270101a`) | `EAALunaLiveVoice` | Luna 7.0 — Real Gemini Live Voice (gemini-live-1 WebRTC) + Expressive TTS |
| [luna-mind.js](file:///C:/Users/maysa/Desktop/DV/js/luna-mind.js) | 10.8 KB | 228 | #80 (`v=20270101c`) | `EAALunaMind` | LUNA'S MIND & CANONICAL TOOL CONTRACT: |
| [one-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/one-shelf.js) | 25.2 KB | 244 | #67 (`v=20261231a`) | `PlatformViews`, `renderGameShelf`, `LibraryShelf`, `EAAJourneyLibrary` | ONE SHELF — the Games & Library page. One page, one search, one place. |
| [partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js) | 208.5 KB | 4604 | #81 (`v=20270101c`) | `switchView`, `EAAPartnerBuddy` | Luna 5.0 — Physical Interactive 2D Choreographer & Adaptive Classroom Guide |
| [platform-router.js](file:///C:/Users/maysa/Desktop/DV/js/platform-router.js) | 8.7 KB | 201 | #13 (`v=20270101c`) | `PlatformRouter`, `platformRouter` | ENGLISH ADVENTURE ACADEMY — DEEP PLATFORM ROUTER (js/platform-router.js) |
| [pupil-progression.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-progression.js) | 6.6 KB | 170 | #14 (`v=20261220_1257`) | `PupilProgression` | ENGLISH ADVENTURE ACADEMY — DEEP PUPIL PROGRESSION & OWNERSHIP MODULE (js/pupil-progression.js) |
| [pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | 25.3 KB | 421 | #22 (`v=20261221v2old`) | `EAAPupilName`, `PupilRanks` | ═══════════════════════════════════════════════════════════════ |
| [schedule.js](file:///C:/Users/maysa/Desktop/DV/js/schedule.js) | 7 KB | 178 | #28 (`v=20270101d`) | `EAASchedule` | English Adventure Academy — Unified Schedule Module (js/schedule.js) |
| [season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | 19.9 KB | 310 | #23 (`v=20261231k`) | `EAASeason` | ═══════════════════════════════════════════════════════════════ |
| [season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | 19.6 KB | 227 | #61 (`v=20261216audit1`) | `Season1Report` | ═══════════════════════════════════════════════════════════════ |
| [shelf-catalog.js](file:///C:/Users/maysa/Desktop/DV/js/shelf-catalog.js) | 22.7 KB | 252 | #35 (`v=20261230rules`) | `ShelfCatalog` | ONE SHELF — the single list behind the Games & Library page (js/one-shelf.js). |
| [sound-engine.js](file:///C:/Users/maysa/Desktop/DV/js/sound-engine.js) | 17 KB | 537 | Standalone | `AcademySoundEngine`, `academyAudio` | Adventure Academy - Global Sound System (Harmonic Web Audio Engine) |
| [store-wallet.js](file:///C:/Users/maysa/Desktop/DV/js/store-wallet.js) | 16.6 KB | 283 | #25 (`v=20261226c1`) | `StoreWallet`, `boxTierInfo` | ENGLISH ADVENTURE ACADEMY — DEEP STORE WALLET & ECONOMY ENGINE (js/store-wallet.js) |
| [today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) | 74.5 KB | 1302 | #65 (`v=20261220np1`) | `TodayTrends` | LANTERN KIDS DAILY — LIVING INTERACTIVE CLASSROOM MAGAZINE (A1 · G3–G4) |
| [voice.js](file:///C:/Users/maysa/Desktop/DV/js/voice.js) | 5.9 KB | 128 | Standalone | `EAAVoice` | EAA shared voice module (window.EAAVoice) |
| [weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | 12.5 KB | 187 | #41 (`v=20261220m6`) | `WeeklyCheck` | js/weekly-check.js — 5-minute Weekly Check (teacher request, 25 Nov 2026) |
| [xp-guard.js](file:///C:/Users/maysa/Desktop/DV/js/xp-guard.js) | 29.5 KB | 369 | #16 (`v=20261230xp`) | `EAAXpGuard` | ═══════════════════════════════════════════════════════════════ |
| [xp-ledger.js](file:///C:/Users/maysa/Desktop/DV/js/xp-ledger.js) | 18.5 KB | 499 | #4 (`v=20261230xp`) | `EAAXpLedger`, `EAAXpIntents`, `markXpIntent` | ENGLISH ADVENTURE ACADEMY — DEEP XP LEDGER & CLOUD RECONCILIATION MODULE |

### Assessments, Quizzes & Reports (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | 6.2 KB | 250 | #54 (`v=20261216audit1`) | `ALL_ABOUT_ME_TEAMS`, `AllAboutMeData` | ALL ABOUT ME: classroom teams (public, ids and team names only) + survey answers. |
| [all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | 16.3 KB | 422 | #55 (`v=20261216audit1`) | `AllAboutMeProfile` | All About Me (AAM) Student Profile View Component |
| [gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | 24.9 KB | 552 | #48 (`v=20261216audit1`) | `playHarmonicChime`, `renderCurrentView`, `EVOLUTION_TIERS`, `getStageFromXP` | ENGLISH ADVENTURE ACADEMY — GAMIFICATION & EVOLUTION MILESTONES ENGINE |
| [milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | 26.8 KB | 350 | #74 (`v=20261216audit1`) | `openMonsterLevelUpModal`, `updateHeaderBadges`, `openStudentDetail`, `MilestoneCeremony` | 1,000 XP Grand Ceremony: a big full-screen celebration for a pupil who reaches Level 5 (Adventurer), |
| [parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | 46.6 KB | 425 | #60 (`v=20261220m6`) | `ParentReport` | Parent report cards. One clean A4 card per pupil: parents' names, the 4 skills, Unit 3 quiz in words, homework, XP, attendance and a short teacher comment in En |
| [progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) | 108.2 KB | 1595 | Standalone | `setProgressCheckViewMode`, `triggerManualCloudSync`, `switchProgressCheckSelection`, `switchProgressCheckClass` | ENGLISH ADVENTURE ACADEMY — FOUR-SKILL WHOLE-CLASS PROGRESS CHECK |
| [quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | 18.7 KB | 521 | #82 (`v=20261216audit1`) | `ClassroomSoundboard`, `classSoundboard`, `playCoinChime`, `playPartyHorn` | Adventure Academy - Quiz & Task-by-Task Worksheet Grading Engine |
| [quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | 22.2 KB | 178 | #58 (`v=20261230xp`) | `QuizResults` | Unit 3 paper quiz results (Grade 3, Form B, 15 Oct 2026). Opens from the library card "Unit 3 Quiz Results". |
| [quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | 11 KB | 133 | #59 (`v=20261216audit1`) | `QuizSkills` | Unit 3 quiz -> the pupil's 4 skills (listening, reading, writing, speaking) -> saved as an assessment, so the report generator, the Progress & CEFR page and the |
| [sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | 15 KB | 172 | #56 (`v=20261216audit1`) | `SheetSync` | Google Sheet sync for the Assignments page. |
| [worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | 10.1 KB | 100 | #57 (`v=20261216audit1`) | `WorksheetSync` | Worksheet sync: shows this grade's worksheets at the top of the Assignments page, checks that each worksheet file opens, |

### Live Classroom & Smartboard (11)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [bathroom-pass.js](file:///C:/Users/maysa/Desktop/DV/js/bathroom-pass.js) | 12.2 KB | 109 | Standalone | `BathroomPass` | Bathroom pass: a pupil signs out and back in on the Class Board, the teacher gets the times. |
| [birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | 17.6 KB | 193 | #46 (`v=20261230xp`) | `Birthday` | Birthday Star: press a birthday pupil's monster or name (roster card or Class Board) and a full-screen birthday |
| [board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | 9.6 KB | 76 | #37 (`v=20261216audit1`) | `BoardScenes` | Class Board scenes: the roster becomes a place where the monsters live. The scene changes with the class and the date |
| [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | 273.7 KB | 2917 | #40 (`v=20261231a`) | `ClassBoard`, `renderClassBoardView` | Class Board: a full-screen projector view. Every monster with its points and quick +1/+5/+10, |
| [class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | 22.9 KB | 249 | #33 (`v=20261230xp`) | `ClassJourney` | Where we are (teacher only): for each class the last lesson (done or not), what the class still finds hard, the next lesson with what to print, |
| [class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | 28.2 KB | 483 | #43 (`v=20261225shelf`) | `openGameMaker`, `ClassMode`, `renderGameShelf` | Class Mode: a bright, picture-first skin for the whole platform, used on the smartboard. |
| [class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | 19.6 KB | 156 | #42 (`v=20261222px2`) | `EAA_ILLUSTRATED_MONSTERS`, `ClassRewards`, `renderRewardsHall` | Rewards Hall: the smartboard Podium & Badges view inside the unified Store & Podium Hub. |
| [class-view.js](file:///C:/Users/maysa/Desktop/DV/js/class-view.js) | 20.1 KB | 203 | Standalone | `ClassView`, `renderClassView` | Class view: one simple smartboard screen for the classroom. Big 3D picture buttons only. |
| [classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | 35.4 KB | 577 | #76 (`v=20261216audit1`) | `EaaAudioBus`, `ClassroomSoundboard`, `ClassroomSoundList`, `classSoundboard` | English Adventure Academy - Classroom Soundboard Engine v2 |
| [simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | 58.1 KB | 1223 | #75 (`v=20261216audit1`) | `renderMonsterAvatar`, `closeModal`, `SimonSaysController`, `simonGame` | ENGLISH ADVENTURE ACADEMY — SIMON SAYS CLASSROOM GAME |
| [voice-fx.js](file:///C:/Users/maysa/Desktop/DV/js/voice-fx.js) | 35.1 KB | 436 | Standalone | `VoiceFX` | Voice Changer (teacher toolkit): speak into the microphone and the speakers play your voice as a character. |

### Curriculum, Library & Island (13)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | 200.9 KB | 1592 | #31 (`v=20270101d`) | `renderCalendarView`, `CalendarView` | Teacher calendar (sidebar: 📅 Calendar). Month and Week views of: the lessons of every class (from the weekly timetable, or the k12 timetable until it is set), |
| [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | 439.7 KB | 11287 | #1 (`v=20261229d1`) | `GAMES_DATA` | English Adventure Academy — Curriculum & Games Registry |
| [homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | 15.3 KB | 392 | #11 (`v=20261216audit1`) | `ALICE_HOMEWORK_ASSIGNMENTS`, `ALICE_WONDERLAND_XP_QUEST`, `AdventureAcademy`, `openMonsterLevelUpModal` | ADVENTURE ACADEMY — DISCRETE HOMEWORK XP TASKS DATA |
| [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | 14.4 KB | 343 | #17 (`v=20261230xp`) | `IslandApply` | Practice Island — Platform XP & Monster Look Auto-Applier (js/island-apply.js) |
| [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | 42.3 KB | 637 | #68 (`v=20270101c`) | `IslandShell`, `lockPlatformSession`, `switchView` | ═══════════════════════════════════════════════════════════════ |
| [library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | 7.6 KB | 82 | #36 (`v=20261225shelf`) | `LibraryCurate` | Library clean-up: hide the lessons and games you do not want, star the best ones. |
| [library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js) | 19.6 KB | 333 | Standalone | `LibraryShelf` | Library shelf: Unified Hub 2 ("Lessons & Games"). |
| [library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | 26.4 KB | 657 | #51 (`v=20261216audit1`) | `getFilteredLibraryLessons`, `launchGame`, `LibraryController`, `CurriculumLibraryController` | ENGLISH ADVENTURE ACADEMY — LESSON LIBRARY ARCHITECTURE (V3.0) |
| [retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | 1.6 KB | 32 | #27 (`v=20261216audit1`) | `RetiredThemes` | Retired themes (2 Nov 2026): Alice in Wonderland and the Chuseok / Korean festival are gone from the platform. |
| [revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | 10.3 KB | 107 | #32 (`v=20261220m6`) | `RevisionBoard` | Revision board (teacher only): what the class missed, each pupil's level, suggested groups and pairs, and the cloud copy. |
| [theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | 1.9 KB | 38 | #53 (`v=20261216audit1`) | `updateClassroomTheme`, `resolveStudentCompanion`, `getStudentBadge`, `renderStudentThemeBadge` | ENGLISH ADVENTURE ACADEMY: class themes and companion badges (neutral version, 2 Nov 2026) |
| [timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | 58.9 KB | 437 | #29 (`v=20270101d`) | `Timetable` | Weekly timetable: the teacher sets it once (per class, Monday to Friday) and the dashboard and the Class Board |
| [unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | 53.1 KB | 128 | #30 (`v=20261216audit1`) | `Unit2Content` | Unit 2 content for Grade 3 (Global Readings 2, Thank You) and Grade 4 (Global Readings 3, What Lives Here?). |

### Avatars, Monsters & Store (22)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | 13 KB | 140 | #20 (`v=20261220np5`) | `ClassroomCosmetics` | Classroom Store extras: the catalog and the sounds. |
| [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | 336.6 KB | 4843 | #26 (`v=20261230xp`) | `EAA_ILLUSTRATED_MONSTERS`, `renderBoxTierCardsHtml`, `ClassroomStore`, `renderClassroomStoreView` | Classroom Store: coins, buying monster items and mystery boxes, and classroom privileges. |
| [evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | 0.8 KB | 12 | #12 (`v=20261216audit1`) | `EAA_EVOLUTION_XP`, `EAA_RANK_NAMES`, `EAA_NEAR_EVOLVE_XP` | The XP needed for each of the 10 pupil ranks / progression tiers, in ONE place. |
| [monster-anchors.js](file:///C:/Users/maysa/Desktop/DV/js/monster-anchors.js) | 17.3 KB | 7 | Standalone | `MONSTER_ANCHORS`, `MONSTER_ITEM_BOX` | Generated: positions of the head, eyes, neck, body and paw on every illustrated monster (1024px space), |
| [monster-closet.js](file:///C:/Users/maysa/Desktop/DV/js/monster-closet.js) | 18.5 KB | 191 | Standalone | `EAA_ILLUSTRATED_MONSTERS`, `MonsterCloset`, `renderMonsterCloset` | Monster Closet: pick a pupil, try things on the 3D monster, save. |
| [monster-costumes-meta.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes-meta.js) | 27.2 KB | 53 | #18 (`v=20261220_1257`) | `MonsterCostumes` | ENGLISH ADVENTURE ACADEMY — LIGHTWEIGHT COSTUME METADATA CATALOG (js/monster-costumes-meta.js) |
| [monster-costumes.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes.js) | 30.8 KB | 303 | Standalone | `MonsterCostumes` | Monster Costumes: 8 themed sets x 3 pieces (24 new drawn items). |
| [monster-costumes2.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes2.js) | 29.6 KB | 209 | Standalone | — | Monster Costumes, batch 2: 8 more themed sets (24 pieces) and 4 standalone legendary pieces. |
| [monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js) | 13 KB | 97 | Standalone | — | Monster Costumes, batch 3: Halloween. 4 themed sets and 3 standalone pieces (12 pieces), all friendly and funny. |
| [monster-costumes4.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes4.js) | 8.4 KB | 89 | Standalone | — | Monster Costumes, batch 4: the Mythic shelf (5 animated pieces, the top of the store) and trails (6 effects that follow the monster in the Island's walking worl |
| [monster-dressup.js](file:///C:/Users/maysa/Desktop/DV/js/monster-dressup.js) | 22.2 KB | 322 | Standalone | `MonsterDressUp`, `EAA_ILLUSTRATED_MONSTERS` | Monster Dress-Up: puts accessory pictures on the illustrated monsters. |
| [monster-outfits.js](file:///C:/Users/maysa/Desktop/DV/js/monster-outfits.js) | 19.8 KB | 211 | Standalone | `MonsterOutfits` | Monster outfits, redrawn 10 Nov 2026 to match the 3D shop pictures (colour, collar, buttons, belts, emblems). |
| [monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | 271.6 KB | 1211 | #19 (`v=20261216shop3`) | `MonsterPets` | Monster Pets & 3D Character Buddies Pack |
| [monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | 272.8 KB | 4614 | Standalone | `currentEvolutionBannerSpecies`, `switchEvolutionBannerSpecies`, `MonsterRenderer`, `getMonsterAsset` | ENGLISH ADVENTURE ACADEMY — PROCEDURAL MONSTER RENDERER |
| [mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | 46.4 KB | 995 | #49 (`v=20261216audit1`) | `MysteryBoxModal`, `TradingCabinet`, `openMysteryBoxModal`, `openTradingCabinet` | ENGLISH ADVENTURE ACADEMY — MYSTERY BOX UNBOXING & TRADING ENGINE |
| [mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | 21 KB | 223 | #50 (`v=20261216audit1`) | `MysteryBoxArt` | Mystery box opening, version 2 (9 Nov 2026). Replaces the drawn chest and the "energy surge" texts. |
| [no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | 10.1 KB | 176 | #21 (`v=20261220m3`) | `EAA_HIDE_MONSTERS`, `MonsterRenderer`, `renderMonsterSVG`, `renderMonsterLiveStage` | Monsters hidden (11 Nov 2026). |
| [pupil-avatars-catalog.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars-catalog.js) | 21.5 KB | 378 | #38 (`v=20261222v8`) | `PupilAvatarsCatalog` | ENGLISH ADVENTURE ACADEMY — PUPIL AVATARS CATALOG & WEAR RULES (js/pupil-avatars-catalog.js) |
| [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | 301.3 KB | 6062 | #39 (`v=20261226c1`) | `PupilAvatars` | Pupil avatars (v2) |
| [pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | 17.9 KB | 156 | #64 (`v=20261216audit1`) | `PupilCard` | Pupil trading card, laid out like a real Yu-Gi-Oh monster card: a name banner with an attribute orb, level stars, the monster picture in a framed art box |
| [pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | 19.9 KB | 173 | #63 (`v=20261216audit1`) | `PupilProfile` | Pupil profile: one dark page for the teacher (no tabs). Top: who, status + reason, quick actions. Then the numbers that matter (XP, quiz, homework, |
| [sleepy-monster.js](file:///C:/Users/maysa/Desktop/DV/js/sleepy-monster.js) | 33.9 KB | 634 | Standalone | `SleepyMonster`, `openSleepyMonster` | Sleepy Monster: a full-screen noise game for the class. |

### Core Platform & State (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | 133 KB | 1246 | #34 (`v=20261222td1`) | `EAAOpenExamReport`, `CommandCenter`, `renderCommandCenterView` | Command Center: a dense, calm teacher overview (class stats, the XP each pupil earned day by day, homework of the last two weeks from the Google Sheets, activit |
| [daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | 11.9 KB | 171 | #69 (`v=20261216audit1`) | `DailyBackup` | Daily backup of the classroom data (XP, coins, shop, attendance) on this device. |
| [daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | 4.2 KB | 38 | #62 (`v=20261216audit1`) | `DailyReport` | Daily report page. The 18:00 school-day check (a scheduled task that reads the school's k12 site and the platform in the teacher's own Chrome) writes its summar |
| [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | 109.2 KB | 1291 | #66 (`v=20270101d`) | `loadScriptOnce`, `VoiceFX`, `openProgressCheckForClass`, `renderProgressCheckView` | Platform layout (29 Nov 2026, docs/PLATFORM_REPLAN.md): ONE menu = the Dock (js/island-shell.js). |
| [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | 985.1 KB | 16033 | #70 (`v=20261226c1`) | `escapeHtml`, `showNotification`, `updateClassroomTheme`, `prevTextbookPage` | ENGLISH ADVENTURE ACADEMY — MASTER APPLICATION CONTROLLER & ROUTER |
| [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | 736.5 KB | 17030 | #15 (`v=20261230xp`) | `renderStudentRoster`, `renderCurrentView`, `safeBackgroundSupabaseSync`, `AdventureAcademy` | ENGLISH ADVENTURE ACADEMY — RELATIONAL PERSISTENT SCHOOL DATA ENGINE |

### Cloud, Auth & Privacy (6)
| File | Size | Lines | In `index.html` | `window.*` Exports | Summary |
| :--- | :---: | :---: | :---: | :--- | :--- |
| [offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | 2.7 KB | 62 | #3 (`v=20261216audit1`) | `EAAOffline` | Turns on the offline safety net (sw.js) and shows a small note when the internet is down. |
| [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | 123.2 KB | 80 | #44 (`v=20261216audit1`) | `EAAPrivate` | PRIVATE DATA BUNDLE (encrypted). |
| [school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | 0.6 KB | 14 | #10 (`v=20261220m1`) | `SchoolCloudSync` | ENGLISH ADVENTURE ACADEMY — CLOUD SYNC COMPATIBILITY ALIAS (js/school-cloud-sync.js) |
| [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | 91.9 KB | 2060 | #7 (`v=20261223h1`) | `createClient`, `supabaseClient`, `addEventListener`, `pushStudentXPBatch` | ENGLISH ADVENTURE ACADEMY — SUPABASE POSTGRESQL DATABASE CLIENT (v2.0) |
| [supabase-config.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-config.js) | 1.2 KB | 29 | #6 (`v=20261226c1`) | `SUPABASE_CONFIG` | ENGLISH ADVENTURE ACADEMY — PRODUCTION SUPABASE CONFIGURATION |
| [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) | 81.5 KB | 1753 | #9 (`v=20261231p`) | `lockPlatformSession`, `openSecurityCenterModal`, `openSmartboardCodeModal`, `TeacherAuth` | ENGLISH ADVENTURE ACADEMY — UNIFIED TEACHER VERIFICATION & SECURITY ENGINE (v2.1) |


---

## 3. Deep Chapter & Function Landmarks Inside Large Monoliths (900+ Lines)

### 📦 [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) — 17030 lines (736.5 KB)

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
| [L10901–L11757](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10901-L11757) | TRANSACTION-BASED XP ARCHITECTURE & AUDIT LEDGER |
| [L11758–L11998](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11758-L11998) | 2. CLASS CRUD & ATTENDANCE CALCULATIONS |
| [L11999–L12253](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11999-L12253) | 3. CURRICULUM HIERARCHY CRUD |
| [L12254–L12571](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12254-L12571) | 4. RESOURCE / GAME CRUD |
| [L12572–L12781](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12572-L12781) | 5. ASSIGNMENTS & HOMEWORK CRUD |
| [L12782–L13612](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12782-L13612) | 6. QUIZZES & ASSESSMENTS CRUD |
| [L13613–L13695](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13613-L13695) | getClassStory(classId = null, includeArchived = false) { |
| [L13696–L14571](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13696-L14571) | 8. UNIVERSAL ACTIVITY COMPLETION HOOK |
| [L14572–L14628](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14572-L14628) | CALENDAR EVENTS CRUD |
| [L14629–L14806](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14629-L14806) | UNIVERSAL RESTORE & ARCHIVE AUDIT ENGINE |
| [L14807–L14824](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14807-L14824) | STUDENT MOVEMENTS & ENROLLMENT |
| [L14825–L14929](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14825-L14929) | ENHANCED ENTITY EDITS (Assessments, Portfolios, Books, Objectives, Groups) |
| [L14930–L15012](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14930-L15012) | XP SKILLS MANAGEMENT (ClassDojo-style Positive & Needs Work Skills) |
| [L15013–L15128](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15013-L15128) | CLASSROOM REWARDS & REDEMPTION SYSTEM |
| [L15129–L15205](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15129-L15205) | BIG IDEAS CLASSROOM BOARD (ClassDojo-style Brainstorming & Projects) |
| [L15206–L15234](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15206-L15234) | ORIGINAL ADVENTURE AVATAR SYSTEM (6 Categories) |
| [L15235–L15347](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15235-L15347) | GROUP TOTAL XP & MONTHLY TEAM RACE XP |
| [L15348–L15404](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15348-L15404) | STUDENT AWARDS (SEPARATE FROM BADGE DEFINITIONS) |
| [L15405–L16682](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15405-L16682) | PROGRESS CHECK ENGINE CRUD & PERSISTENCE METHODS |
| [L16683–L17030](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L16683-L17030) | MYSTERY BOXES, STUDENT INVENTORY & TRADING ENGINE |


#### Key Functions & Methods (showing 60 of 331)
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
| [L11315](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11315) | `store.giveBatchFeedback()` |
| [L11369](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11369) | `store.getStudentClassroomSkillsTally()` |
| [L11393](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11393) | `store.adjustStudentXP()` |
| [L11438](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11438) | `store.voidXPTransaction()` |
| [L11484](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11484) | `store.restoreXPTransaction()` |
| [L11531](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11531) | `store.pushXPChange()` |
| [L11539](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11539) | `store.updateXPTransaction()` |
| [L11567](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11567) | `store.getXPReport()` |
| [L11623](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11623) | `store.getStudentSkills()` |

---

### 📦 [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) — 16033 lines (985.1 KB)

#### Section Banners (50)
| Lines | Section Title |
| :---: | :--- |
| [L127–L411](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L127-L411) | 1. INITIALIZATION & GLOBAL EVENT LISTENERS |
| [L412–L958](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L412-L958) | SUPABASE CLOUD DATABASE CONFIGURATION & MANAGEMENT MODAL CONTROLLER |
| [L959–L1154](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L959-L1154) | GLOBAL GAME LAUNCHER ROUTING |
| [L1155–L1235](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1155-L1235) | 4 ELEMENTAL SPECIES ARCHETYPES (LOCAL 3D RASTER MASCOTS) |
| [L1236–L1585](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1236-L1585) | CANONICAL STUDENT MONSTER AVATAR & STAGE RENDERER (3D RASTER MASCOTS) |
| [L1586–L1805](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1586-L1805) | 2. MODAL & CONFIRMATION CONTROLLERS |
| [L1806–L2808](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1806-L2808) | 3. ENTITY CRUD HANDLERS (STUDENTS, CLASSES, GAMES, CURRICULUM, ETC.) |
| [L2809–L3495](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L2809-L3495) | 4. STUDENT PROFILE MANAGEMENT CENTER (8 SUB-TABS) |
| [L3496–L3887](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3496-L3887) | 5. VIEW CONTROLLERS (STUDENTS, CLASSES, CURRICULUM, LIBRARY, ETC.) |
| [L3888–L4785](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3888-L4785) | CLASSROOM HUB (Heart of the Class: Visual Avatars, Groups, Points, Toolkit) |
| [L4786–L5274](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L4786-L5274) | CURRICULUM MANAGEMENT (Reordering, Units, Lessons, Objectives) |
| [L5275–L6489](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5275-L6489) | let libraryActiveCatalogTab = 'games'; // 'games' · 'worksheets' |
| [L6490–L6679](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6490-L6679) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6680–L6848](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6680-L6848) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6849–L7031](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6849-L7031) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L7032–L7228](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7032-L7228) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7229–L7491](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7229-L7491) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7492–L7657](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7492-L7657) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7658–L7811](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7658-L7811) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7812–L8028](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7812-L8028) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8029–L8136](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8029-L8136) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8137–L8206](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8137-L8206) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8207–L9777](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8207-L9777) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9778–L9938](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9778-L9938) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L9939–L10767](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9939-L10767) | function renderCurrentView() { |
| [L10768–L10823](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10768-L10823) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10824–L10955](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10824-L10955) | WORKSHEET CRUD HANDLERS |
| [L10956–L11113](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10956-L11113) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11114–L11207](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11114-L11207) | RUBRICS & CRITERIA HANDLERS |
| [L11208–L11337](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11208-L11337) | GAMIFICATION & BADGES HANDLERS |
| [L11338–L11473](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11338-L11473) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11474–L11477](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11474-L11477) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11478–L11590](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11478-L11590) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11591–L11794](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11591-L11794) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11795–L11818](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11795-L11818) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11819–L11962](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11819-L11962) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L11963–L12044](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11963-L12044) | CALENDAR EVENT HANDLERS |
| [L12045–L12123](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12045-L12123) | PORTFOLIO ARTIFACT HANDLERS |
| [L12124–L12181](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12124-L12181) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12182–L12211](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12182-L12211) | MOVE STUDENT HANDLERS |
| [L12212–L12224](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12212-L12224) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12225–L12248](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12225-L12248) | MESSAGE THREAD HANDLERS |
| [L12249–L12311](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12249-L12311) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12312–L12684](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12312-L12684) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12685–L14771](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12685-L14771) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L14772–L14956](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L14772-L14956) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L14957–L15588](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L14957-L15588) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L15589–L15640](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15589-L15640) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L15641–L15735](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15641-L15735) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L15736–L16033](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15736-L16033) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |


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
| [L1385](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1385) | `getStudentMonsterAvatarUrlCore` |
| [L1444](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1444) | `window.renderStudentMonsterCard` |
| [L1545](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1545) | `window.openAvatarSelector` |
| [L1550](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1550) | `calculateStudentProgressPct` |
| [L1559](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1559) | `determineStudentStatus` |
| [L1570](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1570) | `window.switchClassTab` |
| [L1581](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1581) | `window.switchStudentProfileTab` |
| [L1589](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1589) | `window.toggleCreateDropdown` |
| [L1598](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1598) | `window.toggleCardDropdown` |
| [L1619](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1619) | `closeAllCardMenus` |
| [L1624](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1624) | `window.toggleLibraryManageMode` |
| [L1686](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1686) | `window.openModal` |
| [L1715](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1715) | `window.closeModal` |
| [L1739](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1739) | `window.closeAllModals` |
| [L1752](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1752) | `window.confirmAction` |
| [L1773](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1773) | `window.handleExecuteConfirmedAction` |

---

### 📦 [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) — 11287 lines (439.7 KB)



#### Key Functions & Methods (showing 0 of 0)
| Line | Function / Method |
| :---: | :--- |


---

### 📦 [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) — 6062 lines (301.3 KB)

#### Section Banners (4)
| Lines | Section Title |
| :---: | :--- |
| [L1056–L1302](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1056-L1302) | Pixar 1:1 Waving Rig & 71-Pupil Auto-Fit Anchors ---------- |
| [L1303–L4212](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1303-L4212) | picture cache (IndexedDB): finished avatar pictures survive a page reload ---------- |
| [L4213–L4882](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L4213-L4882) | Game Maker & 3D Stadium Avatar Bridge ---------- |
| [L4883–L6062](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L4883-L6062) | for the shop & unified studio: item facts, try-on, style and wearing ---------- |


#### Key Functions & Methods (showing 60 of 226)
| Line | Function / Method |
| :---: | :--- |
| [L20](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L20) | `withVer` |
| [L33](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L33) | `applyCatalog` |
| [L91](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L91) | `ensureCatalog` |
| [L119](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L119) | `headFix` |
| [L127](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L127) | `auraUrl` |
| [L129](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L129) | `skinUrl` |
| [L137](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L137) | `petById` |
| [L142](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L142) | `petImageUrl` |
| [L162](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L162) | `pickerCategories` |
| [L176](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L176) | `allItemCount` |
| [L179](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L179) | `inClassMode` |
| [L182](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L182) | `prettyName` |
| [L203](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L203) | `client` |
| [L204](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L204) | `store` |
| [L205](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L205) | `esc` |
| [L206](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L206) | `firstName` |
| [L209](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L209) | `monstersHidden` |
| [L210](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L210) | `mode` |
| [L212](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L212) | `setMode` |
| [L217](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L217) | `lockMode` |
| [L223](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L223) | `rerender` |
| [L228](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L228) | `loadImg` |
| [L237](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L237) | `seedBuiltinDefaults` |
| [L282](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L282) | `cleanApprovedForSave` |
| [L289](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L289) | `saveLocal` |
| [L300](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L300) | `nowIso` |
| [L302](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L302) | `mergeDocs` |
| [L325](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L325) | `markRemoved` |
| [L336](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L336) | `docs` |
| [L342](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L342) | `readSyncRow` |
| [L353](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L353) | `hiddenRow` |
| [L356](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L356) | `writeHeadRows` |
| [L381](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L381) | `readHeadRows` |
| [L417](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L417) | `savePixarBaseLocal` |
| [L425](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L425) | `baseVerOf` |
| [L429](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L429) | `readPixarBasePortraits` |
| [L483](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L483) | `writePixarBaseRow` |
| [L497](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L497) | `batchUploadPixarPortraits` |
| [L584](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L584) | `saveCustomLocal` |
| [L592](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L592) | `customVerOf` |
| [L597](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L597) | `readCustomPortraits` |
| [L650](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L650) | `writeCustomPortraitRow` |
| [L670](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L670) | `petAtOf` |
| [L674](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L674) | `readPetPortraits` |
| [L727](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L727) | `writePetPortraitRow` |
| [L747](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L747) | `loadPixarTodo` |
| [L770](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L770) | `persistPixarTodo` |
| [L800](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L800) | `savePixarOrdersLocal` |
| [L803](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L803) | `loadPixarOrders` |
| [L827](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L827) | `persistPixarOrders` |
| [L851](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L851) | `buildPixarStudioPrompt` |
| [L873](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L873) | `decodeDataUrlToArrayBuffer` |
| [L885](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L885) | `fetchLocal3dHead` |
| [L893](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L893) | `getHead3d` |
| [L917](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L917) | `preloadHeads3d` |
| [L971](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L971) | `writeSyncRow` |
| [L999](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L999) | `readJson` |
| [L1010](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1010) | `writeJson` |
| [L1015](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1015) | `basePrefix` |
| [L1019](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js#L1019) | `fetchHead` |

---

### 📦 [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) — 4843 lines (336.6 KB)



#### Key Functions & Methods (showing 60 of 223)
| Line | Function / Method |
| :---: | :--- |
| [L25](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L25) | `clone` |
| [L26](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L26) | `esc` |
| [L27](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L27) | `uid` |
| [L28](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L28) | `notify` |
| [L29](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L29) | `rerender` |
| [L33](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L33) | `flushSave` |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L34) | `save` |
| [L54](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L54) | `allItems` |
| [L55](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L55) | `findItem` |
| [L56](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L56) | `levelOf` |
| [L57](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L57) | `reqLevel` |
| [L61](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L61) | `isLevelReward` |
| [L62](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L62) | `shopLevel` |
| [L69](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L69) | `isOwned` |
| [L75](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L75) | `isAvailable` |
| [L82](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L82) | `inSeason` |
| [L89](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L89) | `canSell` |
| [L98](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L98) | `isOff` |
| [L99](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L99) | `shopItems` |
| [L105](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L105) | `buyItem` |
| [L133](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L133) | `boxesBoughtThisWeek` |
| [L137](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L137) | `boxesLeftThisWeek` |
| [L138](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L138) | `buyBox` |
| [L154](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L154) | `weekStart` |
| [L156](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L156) | `isRealPrizePriv` |
| [L161](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L161) | `allRequests` |
| [L162](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L162) | `allPurchases` |
| [L163](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L163) | `isClub` |
| [L164](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L164) | `realPrizesUsedThisWeek` |
| [L173](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L173) | `usedThisWeek` |
| [L177](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L177) | `privilege` |
| [L178](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L178) | `requestPrivilege` |
| [L191](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L191) | `decide` |
| [L203](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L203) | `undoClub` |
| [L214](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L214) | `isRealPrizeReq` |
| [L218](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L218) | `handOutCount` |
| [L219](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L219) | `undoPurchase` |
| [L260](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L260) | `CCo` |
| [L261](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L261) | `cosEntry` |
| [L268](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L268) | `ownedMonsterIds` |
| [L275](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L275) | `setTitleFor` |
| [L287](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L287) | `setTitleItems` |
| [L305](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L305) | `findExtra` |
| [L310](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L310) | `extraOwned` |
| [L314](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L314) | `extraPrice` |
| [L315](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L315) | `touchCos` |
| [L316](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L316) | `buyExtra` |
| [L332](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L332) | `giveExtra` |
| [L340](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L340) | `equipExtra` |
| [L350](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L350) | `equippedExtras` |
| [L376](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L376) | `challengeEntry` |
| [L383](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L383) | `xpLogFor` |
| [L394](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L394) | `challengeProgress` |
| [L419](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L419) | `challengeForItem` |
| [L423](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L423) | `challengeForExtra` |
| [L426](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L426) | `toggleChallengeAward` |
| [L434](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L434) | `claimChallengeTrophy` |
| [L467](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L467) | `avatarSets` |
| [L471](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L471) | `getSetById` |
| [L476](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js#L476) | `setOfItem` |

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

### 📦 [js/partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js) — 4604 lines (208.5 KB)



#### Key Functions & Methods (showing 60 of 128)
| Line | Function / Method |
| :---: | :--- |
| [L46](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L46) | `depthPrefix` |
| [L60](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L60) | `isGiveXpPage` |
| [L64](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L64) | `getBaselineBottom` |
| [L147](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L147) | `esc` |
| [L153](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L153) | `isBoardLocked` |
| [L161](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L161) | `isExternalMediaPlaying` |
| [L182](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L182) | `isElementVisible` |
| [L195](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L195) | `resolveElement` |
| [L209](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L209) | `injectStyles` |
| [L422](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L422) | `createMediaLayer` |
| [L446](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L446) | `getActiveMediaEl` |
| [L450](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L450) | `setVideoPlaybackRate` |
| [L459](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L459) | `setLeanAngle` |
| [L463](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L463) | `setExpanded` |
| [L478](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L478) | `expandedSpriteSize` |
| [L483](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L483) | `currentSpriteSize` |
| [L491](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L491) | `getSafeMaxPy` |
| [L500](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L500) | `renderPx` |
| [L579](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L579) | `syncPosFromNorm` |
| [L614](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L614) | `setVisualState` |
| [L626](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L626) | `spawnStompRing` |
| [L637](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L637) | `renderPoseFx` |
| [L669](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L669) | `setPose` |
| [L743](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L743) | `autoRemoveNode` |
| [L754](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L754) | `spawnDustPuff` |
| [L769](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L769) | `spawnSpeedStreak` |
| [L785](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L785) | `playLandingSquash` |
| [L802](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L802) | `stopWalking` |
| [L819](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L819) | `moveToPoint` |
| [L964](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L964) | `walkTo` |
| [L970](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L970) | `returnHomeEdge` |
| [L1002](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1002) | `playTapPop` |
| [L1024](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1024) | `spawnTapRingAt` |
| [L1055](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1055) | `tapEffectOnElement` |
| [L1073](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1073) | `groundIfFloating` |
| [L1093](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1093) | `computeStandPointForElement` |
| [L1139](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1139) | `interactWithElement` |
| [L1197](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1197) | `burstSparks` |
| [L1218](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1218) | `spawnSparkles` |
| [L1222](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1222) | `triggerEffect` |
| [L1268](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1268) | `showBubbleHtml` |
| [L1291](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1291) | `showBubble` |
| [L1314](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1314) | `playLocalVoiceClip` |
| [L1330](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1330) | `playVoice` |
| [L1369](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1369) | `speakBrowserFallback` |
| [L1386](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1386) | `hasPupilName` |
| [L1401](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1401) | `speakName` |
| [L1403](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1403) | `speakDynamic` |
| [L1435](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1435) | `playChime` |
| [L1442](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1442) | `returnToIdle` |
| [L1451](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1451) | `wave` |
| [L1464](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1464) | `think` |
| [L1476](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1476) | `shh` |
| [L1488](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1488) | `angry` |
| [L1523](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1523) | `laugh` |
| [L1536](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1536) | `cheer` |
| [L1550](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1550) | `jump` |
| [L1564](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1564) | `talk` |
| [L1578](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1578) | `nudge` |
| [L1611](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js#L1611) | `getActiveClass` |

---

### 📦 [js/luna-classroom-brain.js](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js) — 3424 lines (135.2 KB)

#### Section Banners (23)
| Lines | Section Title |
| :---: | :--- |
| [L23–L533](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L23-L533) | Constants |
| [L534–L605](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L534-L605) | Internal State |
| [L606–L719](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L606-L719) | Storage & Utility Helpers |
| [L720–L764](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L720-L764) | Situation 14: Media Quiet-Respect |
| [L765–L859](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L765-L859) | Cooldowns & Anti-Annoyance |
| [L860–L1121](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L860-L1121) | Page, Class, Lesson Stage & DOM Readers |
| [L1122–L1266](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1122-L1266) | Situation 1: Smart Timer |
| [L1267–L1349](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1267-L1349) | Situation 2: Noise Escalation & Recovery |
| [L1350–L1483](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1350-L1483) | Situation 3: Fair Pupil & Team Balance |
| [L1484–L1593](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1484-L1593) | Situation 13: Give XP Rapid-Tap Batching |
| [L1594–L1615](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1594-L1615) | Situation 4: Zero-Shame Scaffold |
| [L1616–L1707](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1616-L1707) | Situation 5: Streak & Milestone XP |
| [L1708–L1734](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1708-L1734) | Situation 7: Smart Board Tools |
| [L1735–L1765](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1735-L1765) | Situation 8: Idle Dead-Air Rescue |
| [L1766–L1779](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1766-L1779) | Situation 9: Fast Finisher |
| [L1780–L1791](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1780-L1791) | Situation 11: Focus Mode |
| [L1792–L1916](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1792-L1916) | Situation 19 & 20: Class Memory & Predictive Follow-Up Chips |
| [L1917–L2737](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1917-L2737) | Situation 16 & Luna 6.1: Voice Action Planner + Natural Intent Engine |
| [L2738–L3017](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L2738-L3017) | Situation 12: Context & Playbooks |
| [L3018–L3111](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L3018-L3111) | Central Event Router |
| [L3112–L3368](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L3112-L3368) | DOM Observers (Browser Only) |
| [L3369–L3397](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L3369-L3397) | Init & Reset |
| [L3398–L3424](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L3398-L3424) | Public API |


#### Key Functions & Methods (showing 60 of 77)
| Line | Function / Method |
| :---: | :--- |
| [L543](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L543) | `createFreshState` |
| [L607](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L607) | `safeStorageGet` |
| [L614](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L614) | `safeStorageSet` |
| [L620](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L620) | `safeStorageRemove` |
| [L626](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L626) | `getNow` |
| [L630](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L630) | `todayStamp` |
| [L638](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L638) | `shuffleArray` |
| [L649](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L649) | `normalizeTeamKey` |
| [L662](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L662) | `parseClockSeconds` |
| [L695](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L695) | `formatFriendlyDuration` |
| [L709](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L709) | `recordEvent` |
| [L721](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L721) | `isInsideLunaWrap` |
| [L737](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L737) | `isMediaPlaying` |
| [L755](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L755) | `applyMediaDucking` |
| [L766](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L766) | `isCurrentlyDrawing` |
| [L777](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L777) | `canEmit` |
| [L798](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L798) | `markEmitted` |
| [L804](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L804) | `callBuddyNudge` |
| [L823](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L823) | `callBuddyInteract` |
| [L835](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L835) | `callBuddyCheckTimer` |
| [L847](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L847) | `callBuddyCelebrateTeam` |
| [L861](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L861) | `isGiveXpBody` |
| [L866](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L866) | `detectPage` |
| [L893](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L893) | `mapTextToLessonStage` |
| [L904](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L904) | `detectLessonStageFromDom` |
| [L956](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L956) | `syncLessonStage` |
| [L982](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L982) | `detectActiveClassAndGrade` |
| [L1023](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1023) | `findTimerElement` |
| [L1046](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1046) | `findTeamElement` |
| [L1064](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1064) | `readDomTeamScores` |
| [L1123](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1123) | `buildTimerMessage` |
| [L1142](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1142) | `onTimerSet` |
| [L1174](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1174) | `processTimerTick` |
| [L1268](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1268) | `resolveNoiseLevel` |
| [L1282](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1282) | `handleNoiseEvent` |
| [L1351](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1351) | `loadFairBagStore` |
| [L1368](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1368) | `saveFairBagStore` |
| [L1373](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1373) | `pupilKeyOf` |
| [L1379](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1379) | `getNextFairPupil` |
| [L1429](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1429) | `computeTrailingTeam` |
| [L1463](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1463) | `maybeSuggestComeback` |
| [L1485](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1485) | `clearGiveXpBatch` |
| [L1499](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1499) | `flushGiveXpBatch` |
| [L1548](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1548) | `recordGiveXpTap` |
| [L1595](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1595) | `handleScaffoldEvent` |
| [L1617](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1617) | `handleXpAwarded` |
| [L1709](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1709) | `handleToolOpened` |
| [L1736](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1736) | `handleIdleCheck` |
| [L1767](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1767) | `getFastFinisherChallenge` |
| [L1781](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1781) | `setFocusMode` |
| [L1788](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1788) | `isFocusMode` |
| [L1835](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1835) | `getFollowUpChips` |
| [L1848](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1848) | `resolveClassKeyFromNotes` |
| [L1874](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1874) | `getClassMemoryWhisper` |
| [L1920](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1920) | `digitsForNumberWords` |
| [L1928](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1928) | `parseNaturalSeconds` |
| [L1943](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1943) | `stripOuterQuotes` |
| [L1956](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1956) | `cleanLeadingPolite` |
| [L1984](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L1984) | `parseSingleVoiceAction` |
| [L2391](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js#L2391) | `isMoveOrder` |

---

### 📦 [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) — 2917 lines (273.7 KB)



#### Key Functions & Methods (showing 60 of 87)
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
| [L131](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L131) | `wornOnAvatar` |
| [L134](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L134) | `ownedPetFor` |
| [L178](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L178) | `equippedAuraFor` |
| [L190](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L190) | `auraKindFor` |
| [L196](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L196) | `duoHtml` |
| [L203](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L203) | `bigPetHtml` |
| [L207](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L207) | `minusBtnHtml` |
| [L210](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L210) | `auraBackHtml` |
| [L214](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L214) | `auraFrontHtml` |
| [L219](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L219) | `students` |
| [L270](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L270) | `goalProgress` |
| [L383](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L383) | `discOn` |
| [L385](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L385) | `flagOf` |
| [L386](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L386) | `stages` |
| [L387](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L387) | `stageBadge` |
| [L388](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L388) | `stageStrip` |
| [L543](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L543) | `getTeamThemeMeta` |
| [L566](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L566) | `whyNow` |
| [L571](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L571) | `amtNow` |
| [L576](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L576) | `lessonModeOn` |
| [L579](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L579) | `setLessonMode` |
| [L583](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L583) | `customLabel` |
| [L584](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L584) | `whyBar` |
| [L605](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L605) | `addLabel` |
| [L1072](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1072) | `ensureCss` |
| [L1077](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1077) | `fmt` |
| [L1078](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1078) | `paintClock` |
| [L1084](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1084) | `stopTimer` |
| [L1085](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1085) | `tick` |
| [L1106](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1106) | `goalIcon` |
| [L1123](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1123) | `paintGoal` |
| [L1166](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1166) | `confettiBurst` |
| [L1172](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1172) | `payBonus` |
| [L1194](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1194) | `celebrate` |
| [L1217](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1217) | `resetBar` |
| [L1222](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1222) | `goalEditor` |
| [L1226](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1226) | `opt` |
| [L1235](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1235) | `pick` |
| [L1268](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1268) | `todayChips` |
| [L1287](file:///C:/Users/maysa/Desktop/DV/js/class-board.js#L1287) | `closeMenus` |

---

### 📦 [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) — 2060 lines (91.9 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L340–L474](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L340-L474) | 1. STUDENTS CRUD (Full student roster & attributes in PostgreSQL) |
| [L475–L533](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L475-L533) | 2. TEACHER NOTES TABLE (PostgreSQL) |
| [L534–L613](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L534-L613) | 3. ASSESSMENT RESULTS TABLE (PostgreSQL) |
| [L614–L720](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L614-L720) | 4. XP AUDIT LEDGER (PostgreSQL) |
| [L721–L741](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L721-L741) | 5. ATTENDANCE (PostgreSQL) |
| [L742–L799](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L742-L799) | 5B. CLASSES COHORT TABLE (PostgreSQL) |
| [L800–L1113](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L800-L1113) | 6. EDUCATIONAL RESOURCES & LIBRARY (PostgreSQL / Supabase) |
| [L1114–L1179](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1114-L1179) | 7. REALTIME MULTI-DEVICE SUBSCRIPTIONS |
| [L1180–L2060](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1180-L2060) | 7. TWO-WAY STORE SYNCHRONIZATION (Authoritative Supabase -> Store) |


#### Key Functions & Methods (showing 11 of 11)
| Line | Function / Method |
| :---: | :--- |
| [L34](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L34) | `canWriteTeacherCloud` |
| [L1578](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1578) | `toSupabaseRecord` |
| [L1626](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1626) | `fromSupabaseRecord` |
| [L1682](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1682) | `syncWithSupabaseCloud` |
| [L1758](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1758) | `forcePushToSupabase` |
| [L1832](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1832) | `safeSyncStudentToSupabase` |
| [L1882](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1882) | `safeBackgroundSupabaseSync` |
| [L1933](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1933) | `pushStudentXPBatch` |
| [L1974](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L1974) | `markXpIntent` |
| [L2017](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L2017) | `forcePushTerm2ResetToCloud` |
| [L2028](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js#L2028) | `syncSingleStudentXP` |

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

### 📦 [js/teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) — 1753 lines (81.5 KB)

#### Section Banners (9)
| Lines | Section Title |
| :---: | :--- |
| [L241–L276](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L241-L276) | BRUTE-FORCE RATE LIMITER |
| [L277–L396](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L277-L396) | CRYPTOGRAPHY: SHA-256, AES-256-GCM PAIRING & PBKDF2 OFFLINE RESCUE |
| [L397–L801](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L397-L801) | CYBER-GLASS LOCK SCREEN STYLES & UI RENDERER (AGENTS.md §1.1) |
| [L802–L972](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L802-L972) | 1-TAP PHONE CODE GENERATOR (ON SIGNED-IN PHONE / LAPTOP) |
| [L973–L1223](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L973-L1223) | VERIFICATION HANDLERS (6-DIGIT PHONE CODE, EMAIL LINK, PASSWORD, OFFLINE) |
| [L1224–L1371](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1224-L1371) | UNLOCK / LOCK TRANSITIONS & HEADER STATUS |
| [L1372–L1449](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1372-L1449) | SMARTBOARD IDLE AUTO-LOCK ENGINE |
| [L1450–L1631](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1450-L1631) | SECURITY, PASSWORD & PLATFORM REFRESH MODAL |
| [L1632–L1753](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1632-L1753) | SUBPAGE GUARD & INITIAL BOOTSTRAP |


#### Key Functions & Methods (showing 60 of 66)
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
| [L147](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L147) | `setPairedBoard` |
| [L148](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L148) | `isPairedBoard` |
| [L151](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L151) | `confirmTeacher` |
| [L177](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L177) | `signedIn` |
| [L178](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L178) | `isUnlocked` |
| [L180](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L180) | `canSyncCloud` |
| [L186](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L186) | `safeNext` |
| [L196](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L196) | `maskEmail` |
| [L208](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L208) | `getSavedEmail` |
| [L212](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L212) | `saveEmailHint` |
| [L216](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L216) | `isNetworkError` |
| [L221](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L221) | `checkInternetTrulyDown` |
| [L244](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L244) | `getLimiter` |
| [L252](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L252) | `saveLimiter` |
| [L256](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L256) | `clearLimiter` |
| [L260](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L260) | `getCooldownRemainingSec` |
| [L267](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L267) | `recordFailedAttempt` |
| [L280](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L280) | `sha256Hex` |
| [L286](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L286) | `derivePairingAesKey` |
| [L298](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L298) | `encryptPairingPayload` |
| [L315](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L315) | `decryptPairingPayload` |
| [L321](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L321) | `deriveHashHex` |
| [L333](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L333) | `verifyOfflinePassphrase` |
| [L350](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L350) | `saveCustomOfflinePassphrase` |
| [L366](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L366) | `generateRandomRescuePhrase` |
| [L384](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L384) | `shuffleKeypadDigits` |
| [L400](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L400) | `injectAuthStyles` |
| [L458](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L458) | `renderLockUI` |
| [L627](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L627) | `bindLockEvents` |
| [L754](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L754) | `focusActiveInput` |
| [L805](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L805) | `closePhoneCodeModal` |
| [L812](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L812) | `openPhoneCodeModal` |
| [L872](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L872) | `issueNewCodeIntoModal` |
| [L976](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L976) | `handleVerifyPhoneCode` |
| [L1085](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1085) | `handleSendEmailLink` |
| [L1138](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1138) | `handlePasswordSignIn` |
| [L1190](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1190) | `handleOfflineUnlock` |
| [L1227](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1227) | `completeOnlineUnlock` |
| [L1245](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1245) | `finishUnlockTransition` |
| [L1287](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1287) | `updateSyncIndicatorForMode` |
| [L1309](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1309) | `lockPlatform` |
| [L1358](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1358) | `signOutDevice` |
| [L1375](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1375) | `getIdleMinutes` |
| [L1383](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1383) | `setIdleMinutes` |
| [L1389](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1389) | `touchActivity` |
| [L1394](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1394) | `showIdleWarning` |
| [L1408](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1408) | `hideIdleWarning` |
| [L1414](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1414) | `startIdleMonitor` |
| [L1453](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1453) | `openSecurityModal` |
| [L1553](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js#L1553) | `flashSecMsg` |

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

### 📦 [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) — 1592 lines (200.9 KB)



#### Key Functions & Methods (showing 60 of 81)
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
| [L1055](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1055) | `weekDec22Unit2G4TomorrowOnce` |
| [L1075](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1075) | `weekDec23WednesdayLiveMissionsOnce` |
| [L1164](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1164) | `weekDec24CalmLessonsOnce` |
| [L1189](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1189) | `friDec25ClayOnce` |
| [L1216](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1216) | `satDec26SpeakingOnce` |
| [L1234](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1234) | `weekDec28to31PlanOnce` |
| [L1299](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1299) | `tueDec29DartsClubOnce` |
| [L1330](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1330) | `thuDec31ForwardOnce` |
| [L1351](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1351) | `wedDec30CinemaOnce` |
| [L1380](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js#L1380) | `ensureSeeded` |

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

### 📦 [js/today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) — 1302 lines (74.5 KB)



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
| [L1046](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1046) | `renderJukeboxHtml` |
| [L1063](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1063) | `playSong` |
| [L1088](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1088) | `renderHtml` |
| [L1126](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1126) | `refreshCover` |
| [L1130](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1130) | `refreshWidgets` |
| [L1135](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1135) | `setCat` |
| [L1146](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1146) | `nextCover` |
| [L1153](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1153) | `defineWord` |
| [L1161](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1161) | `react` |
| [L1171](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1171) | `answerQuiz` |
| [L1191](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1191) | `vote` |
| [L1197](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1197) | `resetPoll` |
| [L1198](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1198) | `nextPoll` |
| [L1205](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1205) | `spinBreak` |
| [L1210](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1210) | `stepSpin` |
| [L1227](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1227) | `toggleTimer` |
| [L1259](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1259) | `resetTimer` |
| [L1267](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js#L1267) | `speakItem` |

---

### 📦 [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) — 1291 lines (109.2 KB)

#### Section Banners (11)
| Lines | Section Title |
| :---: | :--- |
| [L83–L219](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L83-L219) | actions |
| [L220–L253](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L220-L253) | sidebar |
| [L254–L501](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L254-L501) | shared bits |
| [L502–L686](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L502-L686) | Today |
| [L687–L1069](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L687-L1069) | Neo-Pop Classroom Engagement Hub (Milestones 3 & 4) |
| [L1070–L1079](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1070-L1079) | Kids Daily Buzz (the break-time magazine, js/today-trends.js) |
| [L1080–L1087](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1080-L1087) | 3D Island Home (owned by js/island-shell.js) |
| [L1088–L1108](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1088-L1108) | Board & Book |
| [L1109–L1133](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1109-L1133) | More |
| [L1134–L1149](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1134-L1149) | Old lessons |
| [L1150–L1291](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1150-L1291) | Search everywhere |


#### Key Functions & Methods (showing 60 of 67)
| Line | Function / Method |
| :---: | :--- |
| [L11](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11) | `esc` |
| [L12](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L12) | `jsq` |
| [L15](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L15) | `svgIcon` |
| [L75](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L75) | `placeOf` |
| [L85](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L85) | `loadScriptOnce` |
| [L115](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L115) | `window.openProgressCheckForClass` |
| [L123](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L123) | `window.renderProgressCheckView` |
| [L133](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L133) | `openSeasonUrl` |
| [L143](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L143) | `openUrl` |
| [L147](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L147) | `activeGrade` |
| [L221](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L221) | `sidebarHtml` |
| [L246](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L246) | `railHtml` |
| [L469](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L469) | `card` |
| [L473](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L473) | `splitTitle` |
| [L494](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L494) | `window.EAAShortTitle` |
| [L495](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L495) | `tile` |
| [L503](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L503) | `pad` |
| [L504](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L504) | `ymd` |
| [L505](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L505) | `mins` |
| [L506](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L506) | `classes` |
| [L507](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L507) | `className` |
| [L508](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L508) | `eventsOn` |
| [L513](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L513) | `birthdaysOn` |
| [L514](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L514) | `gradeOf` |
| [L518](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L518) | `firstPage` |
| [L536](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L536) | `shipWeekify` |
| [L552](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L552) | `openShipWeek` |
| [L563](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L563) | `actionItems` |
| [L566](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L566) | `add` |
| [L603](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L603) | `actions` |
| [L609](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L609) | `shortCls` |
| [L610](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L610) | `classColor` |
| [L618](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L618) | `artFor` |
| [L627](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L627) | `sceneFor` |
| [L633](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L633) | `dayName` |
| [L638](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L638) | `plain` |
| [L639](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L639) | `posterHtml` |
| [L658](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L658) | `filmHtml` |
| [L667](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L667) | `pickToday` |
| [L727](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L727) | `playQuestSfx` |
| [L751](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L751) | `questSvg` |
| [L763](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L763) | `doodleArrowSvg` |
| [L768](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L768) | `dailyQuestKey` |
| [L771](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L771) | `readDailyQuests` |
| [L788](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L788) | `writeDailyQuests` |
| [L791](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L791) | `advanceQuest` |
| [L802](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L802) | `resetQuests` |
| [L810](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L810) | `activeHubClassId` |
| [L821](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L821) | `switchHubClass` |
| [L827](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L827) | `hubMascotFor` |
| [L832](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L832) | `renderEngagementHubHtml` |
| [L973](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L973) | `refreshHub` |
| [L984](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L984) | `tellLuna` |
| [L991](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L991) | `renderToday` |
| [L1071](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1071) | `renderBuzz` |
| [L1081](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1081) | `renderHome` |
| [L1089](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1089) | `renderTools` |
| [L1112](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1112) | `renderMore` |
| [L1136](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1136) | `renderLessonArchive` |
| [L1156](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L1156) | `norm` |

---

### 📦 [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) — 1246 lines (133 KB)

#### Section Banners (1)
| Lines | Section Title |
| :---: | :--- |
| [L722–L1246](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L722-L1246) | one-page class report (print, A4 landscape) |


#### Key Functions & Methods (showing 60 of 91)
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
| [L463](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L463) | `ensureCss` |
| [L470](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L470) | `sum` |
| [L471](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L471) | `dayLabels` |
| [L476](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L476) | `xpCell` |
| [L482](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L482) | `hwCell` |
| [L486](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L486) | `tableHtml` |
| [L490](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L490) | `tot` |
| [L524](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L524) | `refreshTable` |
| [L527](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L527) | `homeworkHtml` |
| [L545](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L545) | `perDayHtml` |
| [L552](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L552) | `dataChecksHtml` |
| [L567](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L567) | `drawer` |
| [L605](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L605) | `quietBanner` |
| [L610](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L610) | `kpiHtml` |
| [L625](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L625) | `panelsHtml` |
| [L632](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L632) | `refreshAll` |
| [L638](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L638) | `setSheet` |
| [L639](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L639) | `loadSheet` |
| [L653](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L653) | `reportsTabHtml` |
| [L663](file:///C:/Users/maysa/Desktop/DV/js/command-center.js#L663) | `homeworkTabHtml` |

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


