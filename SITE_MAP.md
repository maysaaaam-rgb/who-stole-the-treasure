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
| **Reusable Modals in `index.html`** | **65** | [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L480-L4390) |
| **Platform JS Modules (`js/*.js`)** | **81** (66 in `index.html`) | [02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md) |
| **Platform Stylesheets (`css/*.css`)** | **10** (8 in `index.html`) | [01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md) |
| **Game Maker 2.0 Arcade Modes** | **3 modes** + **99 question sets** | [04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md) |
| **Registered `GAMES_DATA` Modules** | **145** | [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) |
| **Printable Lesson Plans (Word/PDF)** | **80 lessons** | [05-lessons-island-and-curriculum.md](file:///C:/Users/maysa/Desktop/DV/docs/map/05-lessons-island-and-curriculum.md) |
| **Supabase Cloud Tables / Storage Keys** | **17 tables** / **31 keys** | [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md) |

---

## 📂 2. Modular Deep-Dive Map Index (`docs/map/`)

1. **[01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md)** — Entry HTML pages, 7-place sidebar/rail, all 42 `switchView` routes, all 65 modals, toolkit tabs, and exact CSS/JS load order.
2. **[02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md)** — All 81 `js/*.js` & 10 `css/*.css` files, plus full line-range chapters inside `school-app.js` (16699 lines) and `school-store.js` (16912 lines).
3. **[03-avatars-monsters-and-store.md](file:///C:/Users/maysa/Desktop/DV/docs/map/03-avatars-monsters-and-store.md)** — `PupilAvatars` (2D + 3D extruded rig), Unified `ClassroomStore`, `MonsterRenderer` 8-layer stage, Mystery Boxes, and `assets/avatars/` layout.
4. **[04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md)** — All 3 Game Maker arcade modes (including 3D Penalty Shootout), 99 question sets, engine & audio architecture.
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

  Lib --> GM["🎮 Game Maker 2.0 (3 Modes + 99 Sets)"]
  Lib --> Lessons["📚 145 Curriculum Modules & Worksheets"]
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

### A. [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) (16699 lines · 1024 KB)
| Line Range | Chapter / Section |
| :---: | :--- |
| [L126–L410](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L126-L410) | 1. INITIALIZATION & GLOBAL EVENT LISTENERS |
| [L411–L955](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L411-L955) | SUPABASE CLOUD DATABASE CONFIGURATION & MANAGEMENT MODAL CONTROLLER |
| [L956–L1145](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L956-L1145) | GLOBAL GAME LAUNCHER ROUTING |
| [L1146–L1226](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1146-L1226) | 4 ELEMENTAL SPECIES ARCHETYPES (LOCAL 3D RASTER MASCOTS) |
| [L1227–L1570](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1227-L1570) | CANONICAL STUDENT MONSTER AVATAR & STAGE RENDERER (3D RASTER MASCOTS) |
| [L1571–L1789](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1571-L1789) | 2. MODAL & CONFIRMATION CONTROLLERS |
| [L1790–L2792](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L1790-L2792) | 3. ENTITY CRUD HANDLERS (STUDENTS, CLASSES, GAMES, CURRICULUM, ETC.) |
| [L2793–L3479](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L2793-L3479) | 4. STUDENT PROFILE MANAGEMENT CENTER (8 SUB-TABS) |
| [L3480–L3871](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3480-L3871) | 5. VIEW CONTROLLERS (STUDENTS, CLASSES, CURRICULUM, LIBRARY, ETC.) |
| [L3872–L4769](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L3872-L4769) | CLASSROOM HUB (Heart of the Class: Visual Avatars, Groups, Points, Toolkit) |
| [L4770–L5258](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L4770-L5258) | CURRICULUM MANAGEMENT (Reordering, Units, Lessons, Objectives) |
| [L5259–L6473](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5259-L6473) | let libraryActiveCatalogTab = 'games'; // 'games' | 'worksheets' |
| [L6474–L6663](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6474-L6663) | DETAILED PEDAGOGICAL RESOURCE PREVIEW MODAL |
| [L6664–L6832](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6664-L6832) | PRINTABLE WORKSHEETS HUB & REAL LIBRARY |
| [L6833–L7015](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L6833-L7015) | /* ---- Weekly Assignments & Homework: one place, grouped by week, with every pupil's status ---- */ |
| [L7016–L7212](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7016-L7212) | HOMEWORK & QUESTS VIEW (Full CRUD, Student Quest & Centralized XP System) |
| [L7213–L7475](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7213-L7475) | 2-COLUMN CREATE / EDIT HOMEWORK MODAL & LIVE PREVIEW |
| [L7476–L7641](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7476-L7641) | 3. STUDENT QUEST VIEW & SUBMISSION CONTROLLER |
| [L7642–L7795](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7642-L7795) | 4. QUEST COMPLETED CELEBRATION MODAL |
| [L7796–L8012](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L7796-L8012) | QUIZZES & QUESTION BUILDER VIEW (Complete CRUD) |
| [L8013–L8120](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8013-L8120) | ASSESSMENTS & RUBRICS VIEW (Complete CRUD) |
| [L8121–L8190](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8121-L8190) | DYNAMIC REPORTS GENERATOR VIEW (Complete CRUD) |
| [L8191–L9761](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L8191-L9761) | GAMIFICATION SETTINGS VIEW (Badges, Levels, Items & XP Skills CRUD) |
| [L9762–L9922](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9762-L9922) | SIDEBAR NAVIGATION (With Admin & Settings) |
| [L9923–L10750](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9923-L10750) | function renderCurrentView() { |
| [L10751–L10806](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10751-L10806) | CURRICULUM REORDERING & CRUD HANDLERS |
| [L10807–L10938](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10807-L10938) | WORKSHEET CRUD HANDLERS |
| [L10939–L11096](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10939-L11096) | QUIZ QUESTIONS MANAGER HANDLERS |
| [L11097–L11190](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11097-L11190) | RUBRICS & CRITERIA HANDLERS |
| [L11191–L11320](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11191-L11320) | GAMIFICATION & BADGES HANDLERS |
| [L11321–L11456](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11321-L11456) | DYNAMIC REPORT GENERATOR HANDLERS |
| [L11457–L11460](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11457-L11460) | SCHOOL SETTINGS MODAL HANDLERS |
| [L11461–L11573](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11461-L11573) | DEDICATED ARCHIVED & RESTORE FULL PAGE VIEW |
| [L11574–L11777](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11574-L11777) | DEDICATED SCHOOL SETTINGS FULL PAGE VIEW |
| [L11778–L11801](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11778-L11801) | GLOBAL ACTION ALIASES FOR COMPLETE ACCESSIBILITY |
| [L11802–L11945](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11802-L11945) | MISSING & UPGRADED CRUD HANDLERS (Assignments, Homework, Quizzes, Badges) |
| [L11946–L12027](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L11946-L12027) | CALENDAR EVENT HANDLERS |
| [L12028–L12106](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12028-L12106) | PORTFOLIO ARTIFACT HANDLERS |
| [L12107–L12164](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12107-L12164) | UNIVERSAL ARCHIVED & RESTORE HANDLERS |
| [L12165–L12194](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12165-L12194) | MOVE STUDENT HANDLERS |
| [L12195–L12207](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12195-L12207) | REAL AVATAR CUSTOMIZER HANDLER |
| [L12208–L12231](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12208-L12231) | MESSAGE THREAD HANDLERS |
| [L12232–L12294](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12232-L12294) | MOBILE NAVIGATION DRAWER TOGGLE |
| [L12295–L12681](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12295-L12681) | CLASSROOM STUDENT MANAGEMENT & ADVANCED TEACHER TOOLKIT ENGINE |
| [L12682–L15436](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L12682-L15436) | DEDICATED "EDIT STUDENT XP" MODAL CONTROLLER (INTERACTIVE 3D ARTIFACT) |
| [L15437–L15621](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15437-L15621) | ORIGINAL TEXTBOOK VIEWER CONTROLLER (GLOBAL READINGS 2) |
| [L15622–L16254](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L15622-L16254) | MONSTER EVOLUTION & COMPANION SYSTEM CONTROLLERS |
| [L16255–L16306](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16255-L16306) | FULLSCREEN MONSTER SHOWCASE CONTROLLER |
| [L16307–L16401](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16307-L16401) | SCOPE & SEQUENCE MODAL CONTROLLER |
| [L16402–L16699](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L16402-L16699) | LESSON ATTACHMENT MODALS (Games, Worksheets, Assignments) |

### B. [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) (16912 lines · 732.1 KB)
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
| [L10901–L11651](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L10901-L11651) | TRANSACTION-BASED XP ARCHITECTURE & AUDIT LEDGER |
| [L11652–L11892](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11652-L11892) | 2. CLASS CRUD & ATTENDANCE CALCULATIONS |
| [L11893–L12147](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L11893-L12147) | 3. CURRICULUM HIERARCHY CRUD |
| [L12148–L12465](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12148-L12465) | 4. RESOURCE / GAME CRUD |
| [L12466–L12675](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12466-L12675) | 5. ASSIGNMENTS & HOMEWORK CRUD |
| [L12676–L13506](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L12676-L13506) | 6. QUIZZES & ASSESSMENTS CRUD |
| [L13507–L13589](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13507-L13589) | getClassStory(classId = null, includeArchived = false) { |
| [L13590–L14465](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L13590-L14465) | 8. UNIVERSAL ACTIVITY COMPLETION HOOK |
| [L14466–L14522](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14466-L14522) | CALENDAR EVENTS CRUD |
| [L14523–L14700](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14523-L14700) | UNIVERSAL RESTORE & ARCHIVE AUDIT ENGINE |
| [L14701–L14718](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14701-L14718) | STUDENT MOVEMENTS & ENROLLMENT |
| [L14719–L14823](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14719-L14823) | ENHANCED ENTITY EDITS (Assessments, Portfolios, Books, Objectives, Groups) |
| [L14824–L14906](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14824-L14906) | XP SKILLS MANAGEMENT (ClassDojo-style Positive & Needs Work Skills) |
| [L14907–L15022](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L14907-L15022) | CLASSROOM REWARDS & REDEMPTION SYSTEM |
| [L15023–L15099](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15023-L15099) | BIG IDEAS CLASSROOM BOARD (ClassDojo-style Brainstorming & Projects) |
| [L15100–L15128](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15100-L15128) | ORIGINAL ADVENTURE AVATAR SYSTEM (6 Categories) |
| [L15129–L15229](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15129-L15229) | GROUP TOTAL XP & MONTHLY TEAM RACE XP |
| [L15230–L15286](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15230-L15286) | STUDENT AWARDS (SEPARATE FROM BADGE DEFINITIONS) |
| [L15287–L16564](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L15287-L16564) | PROGRESS CHECK ENGINE CRUD & PERSISTENCE METHODS |
| [L16565–L16912](file:///C:/Users/maysa/Desktop/DV/js/school-store.js#L16565-L16912) | MYSTERY BOXES, STUDENT INVENTORY & TRADING ENGINE |

---

## 🛡️ 6. Non-Negotiable Safety & Operating Rules

1. **Mirror Every Edit (`AGENTS.md` §2.1):** Copy every modified/created file to `monster day/story/mouse/pokemon/firefighter/NH/<same-path>` and run `node --check` on both copies.
2. **Never Use `git add -A` or `git add .` (`AGENTS.md` §2.3):** **0 published folders** are intentionally absent on local disk (see [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md)). Stage ONLY the exact files you changed, and push to `main` + `gh-pages` ONLY when the teacher explicitly says **"push"**.
3. **Pupil Privacy (`AGENTS.md` §8):** Never commit real pupil names, photos, survey answers, or non-`student-*` files in `assets/avatars/` (0 local untracked file(s) currently flagged & redacted by privacy guard).
4. **Safe Local Testing:** Always test `index.html` via `_tmp/safe-cdp.js` (blocks live Supabase writes). `site-map/index.html` is 100% standalone & cloud-free.
