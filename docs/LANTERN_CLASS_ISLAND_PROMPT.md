# Prompt for Gemini: Class Island repaint, the rest (M2 fixes → M6)

Copy everything below the line into Antigravity. (M1 light and sky: accepted 29 Nov. M2 materials: accepted, with 3 fixes below.)

---

You are the **art and 3D** helper on English Adventure Academy. Claude checks the code and the teacher judges the look. Work **one milestone at a time**, then **stop and wait** until the teacher says "next".

## Read first
1. `AGENTS.md`: the new section **"Work Like a Person"** at the top, and **"Platform Layout Rules"** at the bottom. Follow both in every report.
2. `docs/PLATFORM_REPLAN.md` and `island/lantern/IDENTITY.md` (palette, golden hour, parchment and gold).

## Every report must have
- A **before/after picture** (same camera, side by side) where the change is obvious at first glance.
- **"3 things that still look weak"**: found by looking at your own shot as a picky 8-year-old and a strict art teacher. Fix them before reporting.
- **"What a child feels in the first 5 seconds."**
- **No scores, no "DONE", no "perfect".**

## You MAY edit
- `home3d/home3d.js`: **only** colours, materials, lights, sky, fog, water, sign art and picture textures.
- `home3d/home3d.css`, `home3d/phase3-mechanics.css`, `home3d/quiet.css`, `home3d/tools.css`: colours, fonts, borders and shadows only.
- New files in `home3d/art/` and `platform-art/icons/`.

## You must NOT edit
- Place ids, links, `openPlace`, `__home3d`, the pupils, XP or teams.
- `js/island-shell.js`, `js/platform-nav.js`, `css/lantern-platform.css`, `index.html`, `js/school-*.js`, `home3d/classroom-hub.js`, `games/kit3d/kit3d.js`, any `island/lantern/` file.
- **No git.** Claude publishes.

---

## M2b: three fixes (small, then stop)
1. **Castle windows have red/orange smears** inside the glass. Your texture recolouring hit the window colour. Windows must be clean warm glass: soft teal-grey with a warm glint.
2. **The grass got too olive and muddy.** Make it fresher sage, from `#7FA36B` on top to `#4E7A4A` in shadow, still warm in the sunlight. It should feel alive, not dry.
3. **Recolouring textures pixel by pixel at start can slow loading** on the smart board. Measure the island's load time before and after your change. If it is more than 0.5 s slower, recolour once and save the result as new `.webp` textures in `home3d/art/`, instead of recolouring at runtime.

Report: before/after of the overview and the castle, plus the load time before and after.

## M3: signs and island UI
- **Building signs** become parchment boards (`#F3E2C0`) with a thin gold trim (`#C99A3B`) and ink-brown (`#3B2A1A`) text in Fraunces, the storybook serif. One sign style for every building. Short names: "Castle · Today", "Market · Shop", "Theatre · Class Board", "Stadium · Games", "Library Tower · Magic Book", "Lantern Island".
- **The island's floating chips** (Class goal, Lesson Focus, Bright Mode, fps pill, sound, fullscreen, close) become small parchment tags with gold trim and ink text: **no purple, no teal or green borders**. Keep them small and calm.
- **Never show the island's own bottom bars** while `html.eaa-docked` is set. The platform Dock lives there. Take your screenshots **inside the platform** (`index.html`, signed in), not only on `home3d/index.html` alone, so you can see the Dock and the island together.
- Screenshots: 1920×1080 (smart board) and 390×844 (phone).

## M4: the Lantern Island gate
- The small island with the chest (place id `island`, already linked to `island/lantern.html`) becomes the **Lantern Island gate**: a small parchment sign that reads "Lantern Island", a little glowing lantern tree, and warm amber light.
- Remove the treasure chest look. Keep it small and calm on the harbour side.

## M5: one set of icons, from the island's own models
The menus still use emoji, and that looks cheap next to the 3D world. Make **one family of icons** from the island's own repainted models. **Render each model into a picture in the same golden light. Do not draw new art.**
- Each icon: **256×256 transparent `.webp`**, the model at a 3/4 angle, a soft warm rim light, a small soft shadow under it, and no background. Every icon uses the same camera angle, light and size.
- **Dock (7), in `platform-art/icons/dock/`:**
  - `island.webp`: the whole island, small
  - `givexp.webp`: a gold star trophy
  - `today.webp`: the castle
  - `games.webp`: the stadium
  - `board.webp`: the theatre, or a slate with an open book
  - `shop.webp`: the market stall
  - `more.webp`: a rolled map
- **Board & Book tools (8), in `platform-art/icons/tools/`:**
  - `class-board.webp`, `smart-board.webp`, `magic-book.webp`, `game-maker.webp`, `timer.webp`, `picker.webp`, `groups.webp`, `sleepy.webp`
  - Use models from `home3d/tools/models/` where they fit.
- Also make **one contact sheet** with all 15 icons side by side, so the teacher can judge them as one family.
- Claude wires them into the Dock, the tool tiles and the game cards. **Do not edit the menus yourself.**

## M6: speed and QA, in the real platform
- Open `index.html`, sign in as the teacher, and go through **every Dock button**: Island, Give XP, Today, Games, Board & Book, Shop, More. Also open **Students / Teacher Hub**: it is behind the teacher lock, so unlock it.
- Also tap **every island building** (it should open the same page as before, in front of the island) and **a pupil on the island** (it should open Give XP).
- On a normal laptop at 1920×1080, the island holds **at least 30 fps**, measured with its own fps pill.
- No console errors. No new file heavier than 1.5 MB.
- Write a list of **anything that still looks out of place** (old purple, old blue, flat emoji, mixed fonts) on any page. Claude fixes the pages; you only list them, with a screenshot each.

## Quality bar
- It should feel like a calm golden evening, and look like it belongs next to Sky: Children of the Light: soft light, few strong shapes, warm colours.
- **No** purple, neon, dark glass or cold sky-blue chrome.
- **Never** leave placeholder art. If something can't be made to match the style, say so.
