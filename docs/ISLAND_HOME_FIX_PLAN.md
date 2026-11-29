# Island-First Platform: Fixing Job Plan

Goal: the 3D island is the teacher's one home. Everything used in a normal week opens **in front of the island**, fast, in 2 taps or fewer, on the **smart board** first. The old look stays only as an emergency "Classic view".

Studied 29 Nov 2026: live site test in a browser (`home3d/`), plus the code in `home3d/` (home3d.js, classroom-hub.js, phase3-mechanics.js), `js/platform-nav.js`, `games/kit3d/kit3d.js`, `js/pupil-avatars.js` and `index.html`.

---

## 1. How it works today (the cause of the confusion)

- The platform (`index.html`: ~280 KB of HTML plus 72 scripts, including school-app.js ~1 MB and school-store.js ~760 KB) shows the 3D island as a **full-screen iframe** (`#pn-home3d-frame`, z-index 2000) on the Home view (`platform-nav.js → renderHome`).
- The island has no teacher tools of its own. Buildings and buttons call `parent.switchView(view)`, which **hides the island and shows the old page** (`classroom-hub.js → goPlatformView`). Outside the platform it reloads the whole of `index.html`. Either way you lose the island and wait for the old page.
- The island reads the teacher's data through `window.parent.schoolStore`, so it only works properly **inside** the platform frame.

## 2. Problems found

| # | Problem | Evidence | Effect for the teacher |
|---|---|---|---|
| P1 | Buildings jump to old pages | `goPlatformView` → `parent.switchView` / `location.href = '../index.html#…'` | "I tap the castle and it takes me back to the old page; slow and confusing" |
| P2 | **After a game, the island opens outside the platform** | `kit3d.js` return links go to `home3d/index.html?island=…` directly | No `parent.schoolStore` → teacher tools vanish, and **XP given there is not saved** (classroom-hub "demo mode: visual only, save nothing") |
| P3 | Quick Award gives a fixed split | `phase3-mechanics.js applySplitAward`: +2 XP to the pupil, +3 to a class balloon, no amount choice | Different from the Class Board (+5/+10/+20/+?), so the teacher goes back to the old look |
| P4 | Quick Award button disappears | Shown only if the island's own `sessionStorage.eaa_auth_unlocked` is set | Gone after a refresh, a new tab, or a game return |
| P5 | Teacher Hub is hidden | ⚙️ needs a **2-second hold**; a tap only shows a toast | Feels like "taps don't work" |
| P6 | Tapping a pupil does nothing | `onTapPupil` only acts in teacher mode, silently otherwise | "Pupils / giving XP don't work" |
| P7 | Bottom bar is camera places, not jobs | Overview, Castle, Pupil Shop, Amphitheater, Race Track | No Give XP, Today, Games, Smart Board |
| P8 | Confusing labels | "Shop · Ship · Pads · Heart", "Windmill and Volcano Mic Meter" | Unclear what a button does |
| P9 | Two "Picture: Auto" buttons | One bottom-left, one top-right overlapping the sound button | Clutter, overlap |
| P10 | Slow start | Measured 18 fps at first load in the live test | Choppy on the smart board |
| P11 | Games live on a separate island you have to know about | `?island=games` | Hard to find a game |

## 3. The fix: architecture

**The island never closes.** The platform keeps the island frame loaded and adds an **Island Overlay**: a page layer **in front of the island** (same tab, no reload). The island stays visible behind it (dimmed) and keeps running.

- Every building, job-bar button and pupil tap sends a message to the platform: "open page X" (`postMessage` from the island → the platform opens the overlay page).
- Overlay pages are **2D, built for the smart board**: big cards, big buttons, pupils' real avatar faces (`PupilAvatars.imgFor / pictureFor`), and a big **"← Island"** button that closes the page instantly.
- Data and saving always go through the platform's own `schoolStore` (`giveXP` with reason and history), never through the island.
- The teacher's signed-in state comes from the platform (`window.__eaa_auth_unlocked`), not from the island's own storage, so teacher tools never disappear.
- Games and big tools (Smart Board, Magic Book, Game Maker) open full-screen and **always return to the platform with the island open** (`index.html#home`), never to the bare island page.

## 4. Jobs, in order (one at a time, each tested before the next)

### Job 0 — Safety and baseline (Claude)
- Back up `home3d/`, `js/platform-nav.js` and the touched platform files to `_tmp/backup-island-home-<date>/`.
- Write a test checklist and run it on the current version (smart board size 1920×1080 and laptop 1366×768, teacher signed in) so every later change can be compared.

### Job 1 — Never leave the island (Claude)
1. Add the **Island Overlay** host to the platform (opens/closes in under 200 ms, island dimmed behind, ← Island, Escape key, swipe down to close on touch).
2. Replace every `goPlatformView` / `switchView` / `location.href` exit in the island with "open page in front" messages.
3. **Fix P2:** game return links go back to `index.html#home` (island open inside the platform), keeping the "game complete" celebration.
4. **Fix P4:** the island asks the platform whether the teacher is signed in; teacher buttons stay visible all session.
- **Done when:** tapping every building and button never shows an old page; after playing a game you're back on the island, still signed in, and XP saves.

### Job 2 — The Give XP page (Claude), the most-used job
1. A new 2D page in front of the island (the mockup the teacher approved): **reason → amount (+5 / +10 / +20 / +?) → tap pupils, a team, or the whole class**; undo; current class at the top.
2. Same reasons, amounts and saving as the Class Board (`schoolStore.giveXP`, with a history entry for every award).
3. Big avatar cards for the smart board (5–6 per row, real cartoon faces, team colour, XP).
4. The island reacts behind the page: the pupil's 3D character jumps and cheers in the amphitheater, with confetti.
5. Opens from: the ⭐ job-bar button, tapping the amphitheater, or tapping one pupil (opens with that pupil selected).
6. **Remove the old +2/+3 Quick Award split (P3)** and its floating button.
- **Done when:** giving XP from the island is as fast as the old Class Board, and every award appears in the pupil's history.

### Job 3 — Job bar, buildings and clean-up (Claude; island visuals may go to Gemini)
1. **Job bar** (smart board size, always at the bottom): ⭐ Give XP · 📅 Today · 🎮 Games · 📺 Smart Board · ☰ More.
2. **Buildings = shortcuts:** Castle → Today · Amphitheater → Class Board / Give XP · Market stall → Shop · Stadium / Race Track → Games · Library tower → Lessons and library · Ship → Lantern Island / Treasure Island.
3. Top: current class chip (tap to switch 3A / 3B / 4A / 4B) and a "Teacher ✓" badge.
4. ⚙️ opens the Teacher Hub with **one tap** (P5).
5. Plain labels everywhere (P8); one quality button only (P9); camera presets move into ☰ More.
6. Tapping a pupil always does something visible (P6).

### Job 4 — The other pages, one by one (Claude)
Each is a page in front of the island, smart-board sized, with ← Island:
1. **Games library:** big game cards by unit and grade, tap to start; the game returns to the island.
2. **Today:** today's lessons in order, tap to open.
3. **Class Board:** teams, points, history, edit XP (with the history fix from 27 Nov).
4. **Students and attendance:** class list with faces, one-tap present/absent.
5. **Shop, mystery boxes and gifts:** the existing shop and gift tools, restyled for the overlay.
6. **Smart Board / Magic Book** and **Game Maker:** open full-screen with a fixed "← Island" button.
- **Done when:** a full teaching day (open, take attendance, start a lesson, play a game, give XP, open the shop) never needs the old look.

### Job 5 — Speed (Claude + Gemini)
1. Load the island once and keep it alive; load each page's code only when first opened.
2. Fix the slow start (P10): lower start quality on weak boards, warm up shaders while the loading screen shows, cap the pixel ratio on 4K boards.
3. Measure on the smart board: time to first tap, fps on the island, time to open and close each page.
- **Done when:** 30+ fps on the smart board, pages open in under 0.3 s, back to the island instantly.

### Job 6 — Final QA and publish (Claude)
1. Run the checklist from Job 0 again on the smart board size and the laptop, signed in, for every building, button and page.
2. Confirm XP history for test awards, then remove the test awards.
3. Keep "Classic view" in ☰ More as an emergency exit.
4. The teacher tries it on the real smart board; publish only after she says "push".

## 5. Other open jobs (not part of this plan, still waiting)
- Lantern Island: Gemini's overnight work → Claude's morning review and scorecard; then Claude connects login codes, XP/coins, the scoreboard, wall approval, homework and unlocks.
- Lantern Chapter 2: Claude writes the Unit 4 questions after Gemini lists the Unit 4 words.
- A1 rewrite of the Lantern story-book text.
- Fatih and Gökçe: their missing XP history entries (+42 / +209) still need the teacher's yes or no.
- Not yet published: the Edit XP history fix and the "+?" button (27 Nov), and the Lantern question files.
