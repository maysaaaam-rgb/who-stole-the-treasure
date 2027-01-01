# 06 — Cloud Database, Storage Keys, Privacy & Full Git Folder Audit

> Back to [SITE_MAP.md](file:///C:/Users/maysa/Desktop/DV/SITE_MAP.md)

---

## 1. Pupil Privacy Architecture (`AGENTS.md` §8)

1. **Zero Real Pupil Names in Repo:** Public seed data in [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) uses `student-3a-224` / `Pupil 224` placeholders.
2. **Real Names Only in Supabase (`students` table):** Loaded only after authenticated teacher sign-in ([teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) + [school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js)).
3. **AES-256-GCM Encrypted Private Bundle ([private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js)):**
   - Stores `survey` (All About Me), `parentNotes`, and `birthdays` as ciphertext.
   - Decrypted **in memory only** via `EAAPrivate.load()` using the key in Supabase table `private_bundle_key` (protected by RLS `is_teacher()`). Never written to `localStorage`.
4. **Avatar Filename Guard:** Currently **0** untracked non-`student-*` file(s) exist locally in `assets/avatars/` and are redacted by `build-site-map.js`. **Never stage or commit them.**

---

## 2. Supabase PostgreSQL Tables (21 referenced across JS & SQL)

| Table Name | Referenced In |
| :--- | :--- |
| `ai_usage` | [ai_usage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/ai_usage.sql) |
| `assessment_results` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `attendance_records` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `catalog_items` | [supabase-mystery-boxes.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase-mystery-boxes.sql) |
| `classes` | [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js), [cloud-document.js](file:///C:/Users/maysa/Desktop/DV/js/cloud-document.js), [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js), [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js), [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `club_art` | [club_art.sql](file:///C:/Users/maysa/Desktop/DV/sql/club_art.sql) |
| `club_lines` | [club-lines.js](file:///C:/Users/maysa/Desktop/DV/js/club-lines.js) |
| `club_rooms` | [club-lines.js](file:///C:/Users/maysa/Desktop/DV/js/club-lines.js) |
| `island_wall` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `mystery_boxes` | [supabase-mystery-boxes.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase-mystery-boxes.sql) |
| `private_bundle_key` | [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `resources` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [add_resources_table.sql](file:///C:/Users/maysa/Desktop/DV/sql/add_resources_table.sql), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `smartboard_claim_guard` | [smartboard_pairings.sql](file:///C:/Users/maysa/Desktop/DV/supabase/smartboard_pairings.sql) |
| `smartboard_pairings` | [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js), [smartboard_pairings.sql](file:///C:/Users/maysa/Desktop/DV/supabase/smartboard_pairings.sql) |
| `student_inventory` | [supabase-mystery-boxes.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase-mystery-boxes.sql) |
| `students` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `teacher_ai_pass` | [ai-pass.js](file:///C:/Users/maysa/Desktop/DV/js/ai-pass.js), [gemini-partner-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/gemini-partner-bridge.js), [teacher_ai_pass.sql](file:///C:/Users/maysa/Desktop/DV/supabase/teacher_ai_pass.sql) |
| `teacher_notes` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |
| `trades` | [supabase-mystery-boxes.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase-mystery-boxes.sql) |
| `voice_usage` | [voice_usage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/voice_usage.sql) |
| `xp_transactions` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js), [supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) |

### SQL Schema & Migration Files
| SQL File | Size | Tables Created |
| :--- | :---: | :--- |
| [sql/add_resources_table.sql](file:///C:/Users/maysa/Desktop/DV/sql/add_resources_table.sql) | 2.2 KB | `resources` |
| [sql/club_art.sql](file:///C:/Users/maysa/Desktop/DV/sql/club_art.sql) | 6.5 KB | `club_art` |
| [sql/pixar-todo-read.sql](file:///C:/Users/maysa/Desktop/DV/sql/pixar-todo-read.sql) | 2.1 KB | Policies / Storage / Functions |
| [sql/supabase-mystery-boxes.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase-mystery-boxes.sql) | 12.7 KB | `catalog_items`, `student_inventory`, `mystery_boxes`, `trades` |
| [sql/supabase_schema.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_schema.sql) | 11.8 KB | `private_bundle_key`, `classes`, `students`, `xp_transactions`, `teacher_notes`, `assessment_results`, `attendance_records`, `resources` |
| [sql/supabase_term2_migration.sql](file:///C:/Users/maysa/Desktop/DV/sql/supabase_term2_migration.sql) | 1.5 KB | Policies / Storage / Functions |
| [supabase/ai_usage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/ai_usage.sql) | 0.5 KB | `ai_usage` |
| [supabase/magic_book_storage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/magic_book_storage.sql) | 1.1 KB | Policies / Storage / Functions |
| [supabase/pupil_avatars_storage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/pupil_avatars_storage.sql) | 1.4 KB | Policies / Storage / Functions |
| [supabase/smartboard_pairings.sql](file:///C:/Users/maysa/Desktop/DV/supabase/smartboard_pairings.sql) | 4.6 KB | `smartboard_pairings`, `smartboard_claim_guard` |
| [supabase/teacher_ai_pass.sql](file:///C:/Users/maysa/Desktop/DV/supabase/teacher_ai_pass.sql) | 0.8 KB | `teacher_ai_pass` |
| [supabase/voice_usage.sql](file:///C:/Users/maysa/Desktop/DV/supabase/voice_usage.sql) | 0.4 KB | `voice_usage` |

### Supabase RPC Functions
| RPC Name | Called From |
| :--- | :--- |
| `claim_smartboard_pairing` | [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) |


---

## 3. Browser `localStorage` & `sessionStorage` Keys (33 keys)

| Storage Key | Used In |
| :--- | :--- |
| `adventure_active_class` | [library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js), [partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js), [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) |
| `adventure_students` | [app.js](file:///C:/Users/maysa/Desktop/DV/js/app.js), [luna-mind.js](file:///C:/Users/maysa/Desktop/DV/js/luna-mind.js), [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js), [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) |
| `cb_amt` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `cb_disc` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `cb_why` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `eaa_auth_unlocked` | [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) |
| `eaa_bk_restored` | [daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) |
| `eaa_board_absent_` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js), [partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js), [sleepy-monster.js](file:///C:/Users/maysa/Desktop/DV/js/sleepy-monster.js) |
| `eaa_board_view` | [board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) |
| `eaa_cb_rail` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `eaa_device_trust_v2` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) |
| `eaa_gm_v2` | [class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) |
| `eaa_island_weak_v1` | [island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js), [parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) |
| `eaa_karaoke_roster` | [class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) |
| `eaa_layout` | [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) |
| `eaa_master_school_v6` | [gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js), [lesson-writing-xp.js](file:///C:/Users/maysa/Desktop/DV/js/lesson-writing-xp.js), [partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js), [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) |
| `eaa_merge_backup_` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_merge_backup_stale_` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_monthly_race_start` | [school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) |
| `eaa_partner_notes_v1` | [partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js) |
| `eaa_preview_halloween` | [monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js), [monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) |
| `eaa_quickstart_dismissed_v1` | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) |
| `eaa_redate_backup_` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_redate_pending` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_redate_saved` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_sheet_full_v2` | [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) |
| `eaa_supabase_key_v1` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) |
| `eaa_supabase_url_v1` | [supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) |
| `eaa_xp_backup_` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa_xp_rescue_hidden_v2` | [command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) |
| `eaa-nav-sections-collapsed` | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) |
| `eaa-sidebar-collapsed` | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) |
| `qr-speaking-v1` | [quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) |

---

## 4. Custom DOM Events (9 events)

| Event Name | Dispatched / Listened In |
| :--- | :--- |
| `eaa:ai-pass-changed` | [ai-pass.js](file:///C:/Users/maysa/Desktop/DV/js/ai-pass.js) |
| `eaa:avatars-ready` | [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js), [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) |
| `eaa:party-bonus` | [classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) |
| `eaa:private-loaded` | [private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) |
| `eaa:ready` | [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js), [journey-library.js](file:///C:/Users/maysa/Desktop/DV/js/journey-library.js), [library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js), [one-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/one-shelf.js) |
| `eaa:season` | [platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js), [season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) |
| `eaa:store-ready` | [island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) |
| `eaa:teacher-unlocked` | [ai-pass.js](file:///C:/Users/maysa/Desktop/DV/js/ai-pass.js), [games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js), [gemini-partner-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/gemini-partner-bridge.js), [pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js), [teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js), [xp-guard.js](file:///C:/Users/maysa/Desktop/DV/js/xp-guard.js) |
| `monsterProfileUpdated` | [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) |

---

## 5. Complete Root Directory & Git Safety Classification (207 entries)

> **Why `git add -A` is forbidden:** Entries marked `MISSING LOCALLY (GIT DELETED)` exist on the live published site (`main` / `gh-pages`) but were cleaned from this local disk. Running `git add -A` would delete them from the live school website!

| Name | Kind | Local? | `GAMES_DATA` | `404.html` | Git / Privacy Status | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `_archive/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `_tmp/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `.agent/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `.claude/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `.github/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `.gitignore` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `.nojekyll` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `404.html` | HTML Entry Page | ✅ | — | — | **LIVE** | Tracked & safe |
| `adventure-engine/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `advice/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `AGENTS.md` | Documentation / Rule | ✅ | — | — | **LIVE** | Tracked & safe |
| `all-about-me/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `ARCHITECTURE_STANDARDS.md` | Documentation / Rule | ✅ | — | — | **LIVE** | Tracked & safe |
| `assets/` | Folder | ✅ | — | — | **LIVE** | Shared 3D packs, avatars (`student-*`), icons & audio |
| `audit-report/` | Folder | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `bamboozle/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `biome-crafter/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `brain/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `brain-explorers/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `brain-hackers/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `build/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `build-the-bridge/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `calm-lessons/` | Lesson / Game Module | ✅ | ✅ | ✅ | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `camp-mystery/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `cat-meme-posters/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `cat-vs-dog/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `city-mouse/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `clara-inventor/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `class-reset/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `classroom-instructions-challenge/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `courtside-to-curtain/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `creature-cafe/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `css/` | Platform Infrastructure | ✅ | — | — | **LIVE** | Tracked & safe |
| `detectives/` | Lesson / Game Module | ✅ | — | ✅ | **LIVE** | Tracked & safe |
| `dino-arena/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `dino-dig/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `dino-expedition/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `doc-camera/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `docs/` | Platform Infrastructure | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `e-magazine/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `eco-engineers/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `egypt-project/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `exam-report/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `exam-week/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `fantasy-creatures/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `favicon.ico` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `feelings/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `firefighter/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `foley-studio/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `forest-adaptation/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `forest-safari/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `freeze-game/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `game-maker/` | Core App / World | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `games/` | Lesson / Game Module | ✅ | ✅ | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `GLOSSARY.md` | Documentation / Rule | ✅ | — | — | **LIVE** | Tracked & safe |
| `good-ideas-lab/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `halloween-pet-shop/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `harvest-feast/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `home-view/` | Core App / World | ✅ | — | — | **LIVE** | Tracked & safe |
| `home3d/` | Lesson / Game Module | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `hq2.out` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `index.html` | HTML Entry Page | ✅ | — | — | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `inventor-forge/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `inventor-lab/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `inventors-odyssey/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `island/` | Core App / World | ✅ | — | ✅ | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `island-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `js/` | Platform Infrastructure | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `karaoke-stage/` | Core App / World | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `kenney-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `lesson-plans/` | Folder | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `library-audit/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `lingo-g3-u3-review/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `lingo-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `magic-book/` | Core App / World | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `manifest.json` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `meme-rules/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `mender-clubhouse/` | Folder | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `monster day/` | Lesson / Game Module | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Required local mirror clone (`monster day/.../NH`) — gitignored, never push |
| `monster-day/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `monster-evolution/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `monster-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `monsters/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `mystery-of-yesterday/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `nasa-mission/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `neighbourhood/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `ninja-trials/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `ocean-cleaners/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `part6_battle_flat_complete.zip` | Root File | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `partner/` | Lesson / Game Module | ✅ | — | — | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `passport/` | Core App / World | ✅ | — | — | **LIVE** | Tracked & safe |
| `pharaoh-living-book.html` | HTML Entry Page | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `phonics/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `PLATFORM_BRAIN.md` | Documentation / Rule | ✅ | — | — | **LIVE** | Tracked & safe |
| `platform-art/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `platform-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `portfolio-pack/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `predictions/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `preposition-catapult/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `quaternius-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `quiz-briefing/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `quiz-g3-units1-4/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `quiz-g4-units1-4/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `restaurant/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `review-5units-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `review-g3-mountain/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g3-museum/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g3-time-book/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g3-time-capsule/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g4-show/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g4-sound-detectives/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-g4-teamwork/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `review-unit4/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `revision-pack/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `revision-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `robots/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `saturday-speaking/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `school-subjects-challenge/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `scratch/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `season2/` | Lesson / Game Module | ✅ | ✅ | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `season2-lesson1-rescue/` | Lesson / Game Module | ✅ | ✅ | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `season2-lesson2-adventure/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-makeup1-words/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-makeup2-sentences/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-makeup3-stories/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-storybook-theater/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-winter-speaking/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `season2-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `simon-says/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `SITE_MAP.md` | Documentation / Rule | ✅ | — | — | **LIVE** | Tracked & safe |
| `site-map/` | Platform Infrastructure | ✅ | — | — | **LIVE** | Tracked & safe |
| `skills-lock.json` | Root File | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `small-inventor/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `smart-board/` | Core App / World | ✅ | ✅ | — | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `smart-farm/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `solar-system/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `sound-detective/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `space-cadet/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `speak-review/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `speaking-g4/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `speaking-quiz/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `sql/` | Platform Infrastructure | ✅ | — | — | **LIVE** | Tracked & safe |
| `src/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `store-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `story/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `studio/` | Lesson / Game Module | ✅ | — | — | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `study-home/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `supabase/` | Platform Infrastructure | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `sw.js` | Root File | ✅ | — | — | **LIVE** | Tracked & safe |
| `talk-show/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `tea-party-cards/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `teams/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `telephone-pictionary/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `tests/` | Folder | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `time-machine/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `tools/` | Platform Infrastructure | ✅ | — | — | **NEW / UNTRACKED** | New local folder/file (not yet committed to git) |
| `tuesday-29dec-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `twin-gates/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit-1-diagnostic/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `unit1-revision/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit12-revision-g4/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `unit12-worksheet-g4/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `unit2-arcade/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-forest-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-g3-cooking/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `unit2-g3-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-g4-tomorrow/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-print/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-revision/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit2-throw/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-arctic-homework/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-board-game/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-data/` | Folder | ✅ | — | — | **LIVE** | Tracked & safe |
| `unit3-g3-arctic-words/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-g3-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-g3-quiz/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-g3-word-city/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-g4-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-money-mission/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-shop/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit3-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `unit4-g3-angry-mountain/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit4-g3-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit4-g3-phonics-think/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit4-g4-lessons/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `unit4-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `unit5-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `voice-actor-showdown/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `watch-answer/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `we-are-the-story/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wednesday-30dec-lessons/` | Lesson / Game Module | ✅ | — | — | **MODIFIED / UNPUSHED** | Has local modifications not yet pushed |
| `wednesday-live-missions/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `week-song-g4/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `week4-g3-daphne/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `week4-g4-captain-quiet/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `week4-work/` | Folder | ✅ | — | — | **LOCAL-ONLY (NEVER PUSH)** | Local workspace / build / agent scratch folder — never publish |
| `welcome-to-wonderland/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wildlife-detective/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wind-and-sun/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `wizard-of-oz/` | Lesson / Game Module | ✅ | ✅ | — | **LIVE** | Tracked & safe |
| `wonderland/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wonderland-lesson2/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wonderland-lesson3/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wonderland-story/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `wonderland-time-machine/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `yesterday-detectives/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
| `young-inventor/` | Lesson / Game Module | ✅ | — | — | **LIVE** | Tracked & safe |
