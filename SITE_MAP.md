# 🗺️ English Adventure Academy — Master Site Map

> **Auto-Generated & Verified** by [build-site-map.js](file:///C:/Users/maysa/Desktop/DV/tools/build-site-map.js)  
> **Interactive Visual Hub (Local Browser):** `http://localhost:8155/site-map/index.html` ([site-map/index.html](file:///C:/Users/maysa/Desktop/DV/site-map/index.html))  
> **Refresh Map Anytime:** `node tools/build-site-map.js`

---

## ⚡ 1. Platform At-a-Glance

| Metric | Count | Primary Source |
| :--- | :---: | :--- |
| **Top-Level Navigation Places** | **7** | [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11-L28) |
| **Dynamic `switchView()` Views** | **42** | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10109-L10168) |
| **Reusable Modals in `index.html`** | **69** | [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L480-L4390) |
| **Platform JS Modules (`js/*.js`)** | **95** (74 in `index.html`) | [02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md) |
| **Platform Stylesheets (`css/*.css`)** | **14** (9 in `index.html`) | [01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md) |
| **Game Maker 2.0 Arcade Modes** | **3 modes** + **97 question sets** | [04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md) |
| **Registered `GAMES_DATA` Modules** | **141** | [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) |
| **Printable Lesson Plans (Word/PDF)** | **79 lessons** | [05-lessons-island-and-curriculum.md](file:///C:/Users/maysa/Desktop/DV/docs/map/05-lessons-island-and-curriculum.md) |
| **Supabase Cloud Tables / Storage Keys** | **16 tables** / **30 keys** | [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md) |

---

## 📂 2. Modular Deep-Dive Map Index (`docs/map/`)

1. **[01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md)** — Entry HTML pages, 7-place sidebar/rail, all 42 `switchView` routes, all 69 modals, toolkit tabs, and exact CSS/JS load order.
2. **[02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md)** — All 95 `js/*.js` & 14 `css/*.css` files, plus full line-range chapters inside `school-app.js` (17242 lines) and `school-store.js` (17628 lines).
3. **[03-avatars-monsters-and-store.md](file:///C:/Users/maysa/Desktop/DV/docs/map/03-avatars-monsters-and-store.md)** — `PupilAvatars` (2D + 3D extruded rig), Unified `ClassroomStore`, `MonsterRenderer` 8-layer stage, Mystery Boxes, and `assets/avatars/` layout.
4. **[04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md)** — All 3 Game Maker arcade modes (including 3D Penalty Shootout), 97 question sets, engine & audio architecture.
5. **[05-lessons-island-and-curriculum.md](file:///C:/Users/maysa/Desktop/DV/docs/map/05-lessons-island-and-curriculum.md)** — All Grade 3 & Grade 4 lessons, `GAMES_DATA`, `Timetable` catalog, `lesson-plans/`, `island/`, `passport/`, `home-view/`, and `404.html` routes.
6. **[06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md)** — Supabase tables & SQL schemas, `localStorage` keys, `EAAPrivate` encrypted pupil data, `eaa:*` events, and full **120+ Root Folder Git & Privacy Audit**.

---

## 🧭 3. System Architecture Graph

```mermaid
flowchart TB
  Lock["🔐 index.html Lock Screen (PBKDF2 PIN)"] --> Nav["🧭 PlatformNav (7 Places Rail)"]
  Nav --> Today["▶️ Today (timetable.js)"]
  Nav --> Board["📺 Class Board (class-board.js)"]
  Nav --> Shop["🛍️ Unified Shop & Avatar Studio (classroom-store.js + pupil-avatars.js)"]
  Nav --> Lib["📖 Library & Plans (library-shelf.js + games-data.js)"]
  Nav --> Tools["🪄 Board & Book (smart-board/ + magic-book/ + Toolkit)"]
  Nav --> Plan["📅 Plan (calendar-view.js + timetable.js)"]
  Nav --> More["⚙️ More / Teacher Hub (command-center.js)"]

  Lib --> GM["🎮 Game Maker 2.0 (22 Modes + 75 Sets + 3D Penalty)"]
  Lib --> Lessons["📚 120 Curriculum Lessons & Worksheets"]
  More --> Island["🏝️ Practice Island (island/index.html + world.html)"]
  More --> Passport["🛂 My Passport & Home View"]

  Store["🗄️ schoolStore (js/school-store.js)"] <--> Board
  Store <--> Shop
  Store <--> Today
  Store <--> Cloud["☁️ Supabase Cloud Sync + EAAPrivate AES-256-GCM"]
```

---

## 🎯 4. "Where Do I Edit X?" — Instant Task Cheat-Sheet

| Task / Feature | File | Lines | Key Symbol / Entry |
| :--- | :--- | :---: | :--- |
| Change sidebar / 7-place navigation or Class Mode rail | [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | `L11–L92` | `PLACES, MORE, PlatformNav.go()` |
| Add or edit a main platform view (`switchView`) | [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | `L1046 & L10109–L10168` | `window.switchView, renderCurrentView()` |
| Edit Today view schedule or add lesson to Timetable catalog | [js/timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | `L7–L260` | `CATALOG, Timetable.todayHtml()` |
| Register a new lesson or game in the Library | [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | `L1–end` | `window.GAMES_DATA` |
| Add a friendly URL / deep-link redirect on GitHub Pages | [404.html](file:///C:/Users/maysa/Desktop/DV/404.html) | `L151–L347` | `pathname routing chain` |
| Edit Live Class Board, pupil tiles, Groups, Picker or Karaoke | [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | `L1–end` | `window.ClassBoard, renderClassBoardView` |
| Edit Pupil 3D Avatars, body proportions, outfits or 3D Pitch Rig | [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | `L1–end` | `window.PupilAvatars, composePitchRigParts()` |
| Edit Unified Pupil Shop, Avatar Customizer & try-on drawers | [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | `L1–end` | `window.ClassroomStore, renderClassroomStoreView` |
| Edit Monster 8-layer SVG renderer or Dragon companion | [js/monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | `L1–end` | `MonsterRenderer.renderMonsterLiveStage()` |
| Edit Mystery Box rewards, probabilities & opening animation | [js/mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | `L1–end` | `window.MysteryBoxV2` |
| Edit Student Roster, XP Ledger, Coins, Classes or Level Unlocks | [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | `L1–end` | `window.schoolStore (SchoolPlatformStore)` |
| Edit Teacher Hub (Command Center: XP, logs, bulk actions) | [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | `L1–end` | `window.renderCommandCenterView` |
| Add or tweak a Game Maker arcade mode (22 modes) | [game-maker/js/mode-*.js](file:///C:/Users/maysa/Desktop/DV/game-maker/js/mode-*.js) | `See 04-game-maker.md` | `GM.modes.<id>` |
| Edit 3D Penalty Shootout stadium, physics or Pixar 3D players | [game-maker/js/mode-penalty.js](file:///C:/Users/maysa/Desktop/DV/game-maker/js/mode-penalty.js) | `L1–L960` | `GM.modes.penalty, makeCharacterRig()` |
| Add a new vocabulary / speaking question bank to Game Maker | [game-maker/js/sets-unit5.js](file:///C:/Users/maysa/Desktop/DV/game-maker/js/sets-unit5.js) | `L1–end` | `GM.sets.push(...)` |
| Edit Practice Island home world, chapters or harbour shop | [island/js/app.js](file:///C:/Users/maysa/Desktop/DV/island/js/app.js) | `L1–end` | `island/index.html & island/world.html` |
| Edit Student Passport booklets & class gallery | [passport/index.html](file:///C:/Users/maysa/Desktop/DV/passport/index.html) | `L1–end` | `passport/js/*` |
| Edit Supabase PostgreSQL sync, tables or realtime channels | [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | `L1–end` | `window.supabaseClient + js/school-cloud-sync.js` |
| Check encrypted private pupil bundle (survey, parent notes, birthdays) | [js/private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | `L1–L60` | `EAAPrivate.load(), EAAPrivate.get()` |
| Edit Classroom Soundboard (1–7 hotkeys, Web Audio synthesis) | [js/classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | `L1–end` | `window.classSoundboard` |
| Re-generate this entire Site Map after adding files or lessons | [tools/build-site-map.js](file:///C:/Users/maysa/Desktop/DV/tools/build-site-map.js) | `CLI` | `node tools/build-site-map.js` |

---

## 🏛️ 5. Giant Monolith Quick-Jump (`school-app.js` & `school-store.js`)

### A. [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) (17242 lines · 1050.6 KB)
| Line Range | Chapter / Section |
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
| [L5180–L6394](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5180-L6394) | let libraryActiveCatalogTab = 'games'; // 'games' | 'worksheets' |
| [L6395–L6584](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6395-L6584) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6585–L6753](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6585-L6753) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6754–L6936](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6754-L6936) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L6937–L7168](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6937-L7168) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7169–L7419](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7169-L7419) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7420–L7643](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7420-L7643) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7644–L7795](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7644-L7795) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7796–L8016](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7796-L8016) | ALICE IN WONDERLAND XP QUEST SINGLE-STUDENT GRADER CONTROLLER |
| [L8017–L8233](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8017-L8233) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8234–L8340](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8234-L8340) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8341–L8410](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8341-L8410) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8411–L9958](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8411-L9958) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9959–L10119](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9959-L10119) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L10120–L10931](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10120-L10931) | function renderCurrentView() { |
| [L10932–L10987](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10932-L10987) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10988–L11119](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10988-L11119) | WORKSHEET CRUD HANDLERS |
| [L11120–L11277](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11120-L11277) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11278–L11371](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11278-L11371) | RUBRICS & CRITERIA HANDLERS |
| [L11372–L11501](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11372-L11501) | GAMIFICATION & BADGES HANDLERS |
| [L11502–L11639](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11502-L11639) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11640–L11643](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11640-L11643) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11644–L11756](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11644-L11756) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11757–L11960](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11757-L11960) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11961–L11984](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11961-L11984) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11985–L12200](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11985-L12200) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L12201–L12282](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12201-L12282) | CALENDAR EVENT HANDLERS |
| [L12283–L12361](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12283-L12361) | PORTFOLIO ARTIFACT HANDLERS |
| [L12362–L12419](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12362-L12419) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12420–L12449](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12420-L12449) | MOVE STUDENT HANDLERS |
| [L12450–L12462](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12450-L12462) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12463–L12486](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12463-L12486) | MESSAGE THREAD HANDLERS |
| [L12487–L12549](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12487-L12549) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12550–L12936](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12550-L12936) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12937–L15692](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12937-L15692) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L15693–L15877](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15693-L15877) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L15878–L16526](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15878-L16526) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L16527–L16578](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16527-L16578) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L16579–L16673](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16579-L16673) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L16674–L16834](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16674-L16834) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |
| [L16835–L17242](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16835-L17242) | CURRICULUM AI TEACHER ASSISTANT |

### B. [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) (17628 lines · 763.9 KB)
| Line Range | Chapter / Section |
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

---

## 🛡️ 6. Non-Negotiable Safety & Operating Rules

1. **Mirror Every Edit (`AGENTS.md` §2.1):** Copy every modified/created file to `monster day/story/mouse/pokemon/firefighter/NH/<same-path>` and run `node --check` on both copies.
2. **Never Use `git add -A` or `git add .` (`AGENTS.md` §2.3):** **0 published folders** are intentionally absent on local disk (see [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md)). Stage ONLY the exact files you changed, and push to `main` + `gh-pages` ONLY when the teacher explicitly says **"push"**.
3. **Pupil Privacy (`AGENTS.md` §8):** Never commit real pupil names, photos, survey answers, or non-`student-*` files in `assets/avatars/` (0 local untracked file(s) currently flagged & redacted by privacy guard).
4. **Safe Local Testing:** Always test `index.html` via `_tmp/safe-cdp.js` (blocks live Supabase writes). `site-map/index.html` is 100% standalone & cloud-free.
