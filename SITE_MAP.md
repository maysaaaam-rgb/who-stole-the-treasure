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
| **Platform JS Modules (`js/*.js`)** | **93** (73 in `index.html`) | [02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md) |
| **Platform Stylesheets (`css/*.css`)** | **10** (8 in `index.html`) | [01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md) |
| **Game Maker 2.0 Arcade Modes** | **3 modes** + **101 question sets** | [04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md) |
| **Registered `GAMES_DATA` Modules** | **149** | [games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) |
| **Printable Lesson Plans (Word/PDF)** | **80 lessons** | [05-lessons-island-and-curriculum.md](file:///C:/Users/maysa/Desktop/DV/docs/map/05-lessons-island-and-curriculum.md) |
| **Supabase Cloud Tables / Storage Keys** | **17 tables** / **32 keys** | [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md) |

---

## 📂 2. Modular Deep-Dive Map Index (`docs/map/`)

1. **[01-platform-screens-and-dom.md](file:///C:/Users/maysa/Desktop/DV/docs/map/01-platform-screens-and-dom.md)** — Entry HTML pages, 7-place sidebar/rail, all 43 `switchView` routes, all 65 modals, toolkit tabs, and exact CSS/JS load order.
2. **[02-core-js-and-monoliths.md](file:///C:/Users/maysa/Desktop/DV/docs/map/02-core-js-and-monoliths.md)** — All 93 `js/*.js` & 10 `css/*.css` files, plus full line-range chapters inside `school-app.js` (16027 lines) and `school-store.js` (17017 lines).
3. **[03-avatars-monsters-and-store.md](file:///C:/Users/maysa/Desktop/DV/docs/map/03-avatars-monsters-and-store.md)** — `PupilAvatars` (2D + 3D extruded rig), Unified `ClassroomStore`, `MonsterRenderer` 8-layer stage, Mystery Boxes, and `assets/avatars/` layout.
4. **[04-game-maker.md](file:///C:/Users/maysa/Desktop/DV/docs/map/04-game-maker.md)** — All 3 Game Maker arcade modes (including 3D Penalty Shootout), 101 question sets, engine & audio architecture.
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

  Lib --> GM["🎮 Game Maker 2.0 (3 Modes + 101 Sets)"]
  Lib --> Lessons["📚 149 Curriculum Modules & Worksheets"]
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

### A. [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) (16027 lines · 984.9 KB)
| Line Range | Chapter / Section |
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
| [L5269–L6483](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L5269-L6483) | let libraryActiveCatalogTab = 'games'; // 'games' | 'worksheets' |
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

### B. [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) (17017 lines · 735.8 KB)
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

---

## 🛡️ 6. Non-Negotiable Safety & Operating Rules

1. **Mirror Every Edit (`AGENTS.md` §2.1):** Copy every modified/created file to `monster day/story/mouse/pokemon/firefighter/NH/<same-path>` and run `node --check` on both copies.
2. **Never Use `git add -A` or `git add .` (`AGENTS.md` §2.3):** **0 published folders** are intentionally absent on local disk (see [06-cloud-storage-and-privacy.md](file:///C:/Users/maysa/Desktop/DV/docs/map/06-cloud-storage-and-privacy.md)). Stage ONLY the exact files you changed, and push to `main` + `gh-pages` ONLY when the teacher explicitly says **"push"**.
3. **Pupil Privacy (`AGENTS.md` §8):** Never commit real pupil names, photos, survey answers, or non-`student-*` files in `assets/avatars/` (0 local untracked file(s) currently flagged & redacted by privacy guard).
4. **Safe Local Testing:** Always test `index.html` via `_tmp/safe-cdp.js` (blocks live Supabase writes). `site-map/index.html` is 100% standalone & cloud-free.
