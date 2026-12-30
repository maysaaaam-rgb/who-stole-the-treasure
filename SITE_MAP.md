# 🗺️ English Adventure Academy — Master Site Map

> **Auto-Generated & Verified** by [build-site-map.js](file:///C:/Users/maysa/Desktop/DV/tools/build-site-map.js)  
> **Interactive Visual Hub (Local Browser):** `http://localhost:8155/site-map/index.html` ([site-map/index.html](file:///C:/Users/maysa/Desktop/DV/site-map/index.html))  
> **Refresh Map Anytime:** `node tools/build-site-map.js`

---

## ⚡ 1. Platform At-a-Glance

| Metric | Count | Primary Source |
| :--- | :---: | :--- |
| **Top-Level Navigation Places** | **7** | [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11-L28) |
| **Dynamic `switchView()` Views** | **43** | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10109-L10168) |
| **Reusable Modals in `index.html`** | **65** | [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L480-L4390) |
| **Platform JS Modules (`js/*.js`)** | **103** (80 in `index.html`) | [02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md) |
| **Platform Stylesheets (`css/*.css`)** | **10** (8 in `index.html`) | [01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md) |
| **Game Maker 2.0 Arcade Modes** | **3 modes** + **112 question sets** | [04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md) |
| **Registered `GAMES_DATA` Modules** | **160** | [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) |
| **Printable Lesson Plans (Word/PDF)** | **89 lessons** | [05-lessons-island-and-curriculum.md](file:///C:/Users/maysa/Desktop/DV/docs/map/05-lessons-island-and-curriculum.md) |
| **Supabase Cloud Tables / Storage Keys** | **21 tables** / **33 keys** | [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md) |

---

## 📂 2. Modular Deep-Dive Map Index (`docs/map/`)

1. **[01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md)** — Entry HTML pages, 7-place sidebar/rail, all 43 `switchView` routes, all 65 modals, toolkit tabs, and exact CSS/JS load order.
2. **[02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md)** — All 103 `js/*.js` & 10 `css/*.css` files, plus full line-range chapters inside `school-app.js` (16033 lines) and `school-store.js` (17030 lines).
3. **[03-avatars-monsters-and-store.md](file:///C:/Users/maysa/Desktop/DV/docs/map/03-avatars-monsters-and-store.md)** — `PupilAvatars` (2D + 3D extruded rig), Unified `ClassroomStore`, `MonsterRenderer` 8-layer stage, Mystery Boxes, and `assets/avatars/` layout.
4. **[04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md)** — All 3 Game Maker arcade modes (including 3D Penalty Shootout), 112 question sets, engine & audio architecture.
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

  Lib --> GM["🎮 Game Maker 2.0 (3 Modes + 112 Sets)"]
  Lib --> Lessons["📚 160 Curriculum Modules & Worksheets"]
  More --> Island["🏝️ Lantern Island (island/lantern.html)"]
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
| Add or tweak a Game Maker arcade mode (3 modes) | [game-maker/js/mode-*.js](file:///C:/Users/maysa/Desktop/DV/game-maker/js/mode-*.js) | `See 04-game-maker.md` | `GM.modes.<id>` |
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

### A. [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) (16033 lines · 985.1 KB)
| Line Range | Chapter / Section |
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
| [L5275–L6489](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5275-L6489) | let libraryActiveCatalogTab = 'games'; // 'games' | 'worksheets' |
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

### B. [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) (17030 lines · 736.5 KB)
| Line Range | Chapter / Section |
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

---

## 🛡️ 6. Non-Negotiable Safety & Operating Rules

1. **Mirror Every Edit (`AGENTS.md` §2.1):** Copy every modified/created file to `monster day/story/mouse/pokemon/firefighter/NH/<same-path>` and run `node --check` on both copies.
2. **Never Use `git add -A` or `git add .` (`AGENTS.md` §2.3):** **0 published folders** are intentionally absent on local disk (see [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md)). Stage ONLY the exact files you changed, and push to `main` + `gh-pages` ONLY when the teacher explicitly says **"push"**.
3. **Pupil Privacy (`AGENTS.md` §8):** Never commit real pupil names, photos, survey answers, or non-`student-*` files in `assets/avatars/` (0 local untracked file(s) currently flagged & redacted by privacy guard).
4. **Safe Local Testing:** Always test `index.html` via `_tmp/safe-cdp.js` (blocks live Supabase writes). `site-map/index.html` is 100% standalone & cloud-free.
