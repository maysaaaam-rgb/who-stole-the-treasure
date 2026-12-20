---
name: claude-memory
description: Complete project memory, classroom context, safety rules, and daily routine migrated from Claude Code (`C:\Users\maysa\.claude\projects\C--Users-maysa-Desktop-DV\memory\`). Read whenever working on the English Adventure Academy platform, lessons, Game Maker, Monster Studio, or pushing live.
---

# English Adventure Academy — Complete Project Memory & Routine

## 1. Classroom Context & Teacher Preferences
- **MANDATORY LIVING BRAIN:** Always read **`PLATFORM_BRAIN.md`** at the repo root first — it holds the teacher's exact K12 weekly timetable (Mon–Fri single vs. double blocks), banned voices (`NO en-US-AnaNeural` squeaky kid TTS — use **`en-US-AvaMultilingualNeural`** & **`en-US-AndrewMultilingualNeural`** at natural `+0Hz` pitch!), the 8-Part Pro Unit Blueprint (Video, Song, Voices, Zero-Worksheet Show, Multi-Round Touch-Drag Game, 3D Games, Camera AR, Printable A4 Kids Newspaper HW), and the Lessons-Learned Log.
- **Classes**: Grades 3 and 4 (`3A`, `3B`, `4A`, `4B`), Turkish pupils (ages 8–10, level A1/A1+), 35–40 minute lessons, ONE classroom smartboard, 4 teams.
- **No Turkish on Screens**: Keep all lesson screens, games, worksheets, and notes 100% English-only.
- **Pupil Privacy & Sensitivity (`feedback-pupil-sensitive-info.md`)**:
  - A few pupils in 3B and 4B have attention or autism-related needs.
  - **Never** write diagnoses or pupil-specific health notes into the repo, reports, parent pages, or cloud data.
  - **No public blame**: Avoid features that single out a pupil in front of the class (e.g., Sleepy Monster "who woke Mio" blame tallies must stay off by default and off the projector). Use whole-class positive framing.
  - Show pupils by **first name only** on kid-facing screens.

## 2. The 4 Core Skills & Routines (Always Follow)
0. **Read the Site Map First (`SITE_MAP.md` & `docs/map/01..06.md`)**:
   - Before grepping `js/school-app.js` (17k lines) or `js/school-store.js` (17.6k lines), read `SITE_MAP.md` and the relevant `docs/map/` file for exact line ranges, connected modules, and Git/privacy status. Run `node tools/build-site-map.js` after adding new lessons, modes, or files.
1. **Safe Platform Testing (`safe-test` / `_tmp/safe-cdp.js`)**:
   - **NEVER** open `index.html` in a test browser without `_tmp/safe-cdp.js` (which allows GETs to `supabase.co` but intercepts/blocks all non-GET writes and WebSockets). On 2026-10-05 an unguarded test browser overwrote live cloud XP for a pupil.
   - **NEVER** type the teacher PIN; instead call `t.removeLock()` and `document.documentElement.classList.remove('platform-locked')`.
   - Between runs, kill leftover headless Chrome processes (`remote-debugging-port`).
   - Local server runs on port `8137` (`python -m http.server 8137` from `C:\Users\maysa\Desktop\DV`).
2. **Pushing Live (`push-live`)**:
   - **NEVER push without an explicit `"push it"` in the latest message.** Approval for one push does not carry over to the next.
   - **NEVER use `git add -A`**. Always add explicit paths only.
   - **NEVER commit or push**: `_tmp/`, `unit3-work/`, `unit4-work/`, `week4-work/`, `platform-work/`, `revision-work/`, `unit2-work/`, `lingo-work/`, `monster-work/`, `monster day/`, raw PNG folders (`art-new/`, `*-new/`), or API keys.
   - Always run `node --check` on every touched `.js` file and bump `?v=` cache query params in `index.html`.
   - Push sequence: `git push origin main` -> `git checkout gh-pages` -> `git merge main -m "merge main into gh-pages: ..."` -> `git push origin gh-pages` -> `git checkout main`.
   - Poll `https://maysaaaam-rgb.github.io/who-stole-the-treasure/<changed-file>` with `curl` until the new content is live before telling the teacher it is live.
3. **Smartboard Lesson Builder (`new-lesson`)**:
   - Follow `.agent/skills/new-lesson/SKILL.md` for Season 2 bespoke smartboard lessons (Ancient Egypt G3, Wonderland G4), 35–60 min teacher-paced flow, studio MP3 audio, soft-fail only, and printable Principal lesson plans in `lesson-plans/`.
   - Register new lessons/games in `js/games-data.js` (`CatalogIndex`), `js/timetable.js` (`CATALOG`), and `404.html`, then run `node tools/build-site-map.js` and `node tools/check-site.js`.
4. **Art & Audio Processing (`art-prompt`)**:
   - Keep image batches around 14–18 images.
   - Cut `#e8e8e8` backgrounds to `512x512` `.webp` (`_tmp/process_cut.py` / `_tmp/process-gamemaker.py`), resize `bg_` to `1920x1080` or `1280` wide, resize `card_` to `800x600`, and write `art/manifest.json`.

## 3. Active Systems & Current Status (Season 2 · Dec 2026)
- **Canonical Domain Glossary**: Read `GLOSSARY.md` for exact platform vocabulary (`Cohort`, `Pupil`, `XP Ledger`, `Game XP Inbox`, `Boutique`, `Rank`, `Rarity Gate`, `Catalog`, `Cloud Document`).
- **Core Platform Modules (Deepened Dec 2026)**:
  - `js/xp-ledger.js` + `js/game-xp-inbox.js` + `js/eaa-game-host.js`: single XP Ledger, persistence seam, Game XP Inbox, and universal 2D/3D/AR host.
  - `js/platform-router.js` + `js/pupil-progression.js` + `js/catalog-index.js` + `js/cloud-document.js`: single view router, canonical `1/3/5/7/9` Rarity Gates, Catalog route/scene resolver, and Cloud Document adapter.
  - `season2/floor-runtime.js`: shared scoring, avatar cache (`normTr`), portrait cropper, and standalone host beneath `season2/floor.html` and `season2/floor-homework.html`.
- **Headless Test Suite**: Run `node --test tests/*.test.mjs` (also invoked automatically by `node tools/check-site.js`).
- **Active Season 2 Highlights**: Hard Winter Speaking Shows (`season2-winter-speaking/`), Lantern Slingshot Pro (`games/slingshot2d/`), Lantern Motion Arena (`games/motion-arena/`), Lantern Kids Daily (`js/today-trends.js`), and the 3D Smartboard Arcade (`games/bomb3d/`, `bowling3d/`, `board3d/`, `cannon3d/`, `tug3d/`, `penalty3d/`).
