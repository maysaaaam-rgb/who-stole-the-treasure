# Prompt for Gemini: final step (last icons + page check)

Copy everything below the line into Antigravity.

---

Good work on M2–M5: the golden look, 162 fps, and 15 icons that work as one family. This is the **last** step for the platform. Work in this order, and stop after each part.

## ⚠️ First: close files you don't own
Twice tonight your open editor saved **old copies** over Claude's files (`docs/LANTERN_CLASS_ISLAND_PROMPT.md`, `js/island-shell.js`, `index.html`). That undid Claude's work.
- **Close** `js/island-shell.js`, `js/platform-nav.js`, `index.html` and `css/lantern-platform.css` in your editor **without saving**, and don't open them for editing again.
- Before you save any file, make sure it's one you're allowed to edit (`home3d/*.css`, `home3d/home3d.js` colours and art, `home3d/art/`, `platform-art/`).
- Reload the platform with **Ctrl+F5**. The Dock and Board & Book should now show your icons (Claude wired them in). If you still see emoji, your browser has an old copy.

## Part A: the last 14 icons
Same style, light, angle and size as your 15 icons (256×256 transparent `.webp`). Save them in `platform-art/dock/more/`.

Board & Book, still emoji:
- `pair-picker.webp`: two little slime friends
- `karaoke.webp`: a microphone on a small stage
- `bathroom.webp`: a door with a small hall pass tag

The More page:
- `week-plan.webp`: a calendar on parchment
- `library.webp`: a shelf of books
- `lesson-plans.webp`: a clipboard with a plan
- `teacher-hub.webp`: a key with a gold tag
- `store-settings.webp`: a coin purse with scales
- `lantern-island.webp`: a small round island with a glowing lantern tree
- `old-lessons.webp`: a wooden chest of old scrolls
- `school-settings.webp`: a brass gear
- `archived.webp`: a box with a ribbon
- `backups.webp`: a safe or locked chest
- `old-layout.webp`: a compass

Also make one contact sheet with **all 29 icons** together, in `home3d/art/final-all-icons-sheet.png`.

**Stop and report.** Claude wires them in, so don't edit the menus yourself.

## Part B: the page check (M6 report, written down this time)
Open `index.html`, sign in as the teacher, press **Ctrl+F5**, and visit every page **at 1920×1080**:
- Island, Give XP, Today, Games, Board & Book, Shop, More
- from More: Week Plan, Library, Lesson Plans, Teacher Hub (Students), Store settings, School settings, Archived, Backups

For **each page**:
1. Take a screenshot into `home3d/art/check/` named after the page, like `check-today.png`.
2. Write one line in `home3d/art/check/REPORT.md`: what still looks **out of place**. That means old purple or blue, flat emoji, mixed fonts, white boxes that should be parchment, anything hard to read on a smart board, or anything that looks cheap next to the island. Be picky. If a page is fine, write "OK".

**Do not fix the pages yourself.** Claude fixes them from your list.

Then also check:
- every island building opens the right page in front of the island
- tapping a pupil on the island opens Give XP
- the island at 1920×1080 still holds 50+ fps
- no console errors

**End your report with:** what a teacher feels in the first 5 seconds of opening the platform on the smart board, and the 3 things that would still make it feel less than professional.
