---
name: eaa-3d-game-builder
description: Build, extend, or review a 3D Three.js game for English Adventure Academy (Lantern Island, Treasure Island, classroom 3D games) for A1 young learners on phones, tablets and smart boards.
---

# EAA 3D Game Builder

For building or reviewing any 3D game in the English Adventure Academy project (`C:\Users\maysa\Desktop\DV`). The players are **8-year-old A1 English learners** (Grades 3 and 4) playing on home phones and tablets, and on the classroom smart board. English practice comes first; the 3D world is there to make it fun.

Adapted from the MIT-licensed threejs-game-skills package (director, gameplay, UI, QA, profiler), rewritten for this project.

## ⭐ Review Rules

Follow the 8 **"Work Like a Person"** review rules in `AGENTS.md §1` (self-criticise 3 real flaws first, before/after screenshots from the same camera, real references, no self-scores, one milestone at a time, 5-second child feeling, numbers ≠ quality, dedicated full-craft pass).

## 0. EAA Game Quality Standard (the rule for every game)

**Reference bar:** the feeling of *Sky: Children of the Light*, judged by the teacher (Lantern Island v1 is retired as a reference; see `docs/TRIPO_STEP1_KID.md`).

**Style reference: Sky: Children of the Light** (thatgamecompany, free on Android/iOS). Aim for its *feeling*: lighting candles/lanterns that visibly bring light back to the world, soft glowing dusk light, calm music, gentle flowing motion, friendly emotes-only social moments, no pressure or timers, very simple touch controls. Copy the feeling, never its assets, characters, logos or music. Keep first load light enough for cheap homework phones (`≤ 8 MB`, `30+ fps`).

**Ship rule:** a game reaches pupils only after code, English content, and before/after screenshots pass every area of the readiness checklist below and the teacher explicitly approves it. Never lower the bar to meet a date.

### Sky look checklist (part of readiness checklist areas 2, 3, 4 and 5)
Every 3D world should have these, in cheap-phone form (no heavy post-processing; glow sprites, additive planes, fog, instancing and vertex sway instead):
- **Light:** soft glow sprites on every light source; a few fake god-ray beams (lighthouse, sun); warm light pools against cool purple-blue shadows.
- **Depth:** layered distance fog (near clear, sea hazy, far islands as soft silhouettes); one far-off landmark silhouette on the horizon that is the next goal.
- **The world changes with progress:** each success brings light and life back (dark corners gain colour, flowers open, fireflies/moths appear).
- **Everything is alive:** floating light motes drifting up from lights; swaying grass; a few wind ribbons; birds or glowing moths; the avatar leans into running and lands softly; a small scarf/cape that sways.
- **Camera:** short cinematic pull-back reveals (start, each big reward, finale); never blocks the child or the next goal — objects between camera and child fade or the camera moves.
- **Sound:** calm music that adds a layer with each success; rising chimes (each light one note higher so the set makes a melody).
- **UI and story:** almost no UI — guide with light trails and the guide character, not text; soft fades between scenes, no hard cuts; story shown by glowing figures acting out the scene with one short narrated sentence (instead of text pages).
- **English inside the magic:** speaking makes light — the child says the word into the microphone and a ring of light bursts out (accept close tries; skip after 2 tries).
- Copy the feeling only: never Sky's characters, cape designs, music or other assets.

### Required in every finished game
- **Sound for every action:** taps, steps, right/wrong, rewards, plus ambience or music.
- **Character voices are real audio files made by Gemini** (one consistent voice per character). The browser voice is only a fallback while a file is missing, never in a shipped game.
- **Real rigged animation** for every character (Tripo model + Mixamo rig): idle, walk, wave, cheer, talk at minimum. No code-only puppets, no A-pose, no standing still.
- **The pupil plays as their own avatar.**
- **Celebration ending + badge.**
- **XP to the Class Board** through the ledger (with a history entry) **and a teacher report** (who played, score, words they got wrong).
- **Length:** homework about 20 minutes; class games about 10 minutes.
- **Runs smoothly on a cheap phone:** first load ≤ 8 MB, 30+ fps on a low-end phone, tested.

### Never in a shipped game
- Placeholder, stand-in or primitive-shape art.
- Words that aren't in the book units.
- Stiff characters (A-pose, frozen, sliding without walk animation).
- Text-only screens or worksheet-style quizzes.

### Readiness Checklist (Evidence-Only — Never Self-Score)
Report concrete evidence (file, screenshot, or test) and honest weak spots for each area; only the teacher judges ship readiness:
| # | Area | Minimum Ship Bar | Stretch Craft Target |
|---|---|---|---|
| 1 | **English learning** | Only book-unit words; every question answerable from what the child saw or heard; 3 picture choices; hints; listening, reading, speaking and spelling all practised | Words recycled in new contexts; the story itself teaches the words |
| 2 | **Art and look** | No placeholders; one consistent cute cartoon style; readable at phone size | Every view looks like a screenshot you'd show parents |
| 3 | **Characters and animation** | All characters rigged with idle, walk, wave, cheer and talk; smooth blends; feet don't slide | Characters react to the child (look at them, celebrate, gesture while talking) |
| 4 | **Sound and voice** | Studio MP3s for every action; Gemini voice files for every line; ambience or music; mute works | Layered soundscape that changes with progress |
| 5 | **Game feel** | Every success has sound + visual + character reaction within 0.2 s; camera smooth, never clips | Rewards visibly change the world (glow, unlocks, finale) |
| 6 | **Controls and UI** | Joystick + tap + keys work; touch targets ≥ 48 px; at most 2 top counters; no overlaps at 390×844 | A child can play with no explanation |
| 7 | **Performance** | ≤ 8 MB first load; 30+ fps on a cheap phone; no stutter when things load | 60 fps on a mid tablet; loads in under 5 s |
| 8 | **Flow and length** | First reward within 1 minute; homework ~20 min / class ~10 min; clear goal guide; celebration ending + badge | The child wants to replay |
| 9 | **Pupil and progress** | Own avatar; progress saved; XP to Class Board via `EAAGameXpInbox` with history; teacher report | Teacher report shows exactly which words to reteach |
| 10 | **Stability and QA** | Zero console errors and failed requests; both grades played end to end with real input; 3 screen sizes; replay works | Also tested on the real smart board and a real cheap phone |

## 1. Project rules (never break)

- **Stack:** plain Three.js from the local vendor files (`game-maker/js/vendor/three.min.js`, `GLTFLoader.js`, `BufferGeometryUtils.js`), loaded with normal `<script>` tags. No CDN, no bundler, no npm runtime packages, no TypeScript build.
- **No git commands.** The teacher says "push"; only Claude publishes.
- **No real pupil data** in code or the public repo. Use demo mode (`?demo=1`, `&grade=3`, `&girl=1`, `&team=pink`).
- **Teams:** only Pink, Blue, Yellow, Green. Never invent team names or a 5th team.
- **Look:** bright cartoon style matching the platform (or the dusk style chosen for Lantern Island); cute rounded characters; the pupils' own avatars.
- **Reuse before making:** models in `island/planet/models/`, sounds in `island/planet/sfx/`, art in `island/art/flat/`, `magic-book/art/`, `foley-studio/art/`, `assets/store/items/`. Check the file exists before referencing it.

## 2. File ownership (multi-agent work)

- Each worker edits **only its own files**; other changes are requested, not made.
- **Claude owns:** question banks (`GRADE_CLUES` in quest files, `island/js/chapter1/content-*.js`), progress saving, login codes, XP/coins to the Class Board, Supabase, teacher reports, publishing.
- **Never write XP or coins** straight into `eaa_master_school_v6` or any platform store. Standalone games award XP through `EAAGameXpInbox` / `EAAGameHost.awardClassXp`; platform views award XP through `schoolStore` (`giveXP` / `setStudentXP` via `EAAXpLedger`) so every change gets a history entry.
- Before saving over a file someone else may have changed, re-read it; never save an older copy over newer work.

## 3. Learning rules (A1, age 8)

- **Words come only from the book units** (Global Readings 2 for Grade 3, Global Readings 3 for Grade 4; files in `unit5-work/` etc.). Check every question word against the unit content file before shipping. No invented novel vocabulary (e.g. "cutlass", "pale").
- **Every question can be answered** from what the child just heard, read or sees. No trick questions, no contradictions, no knowledge from text they never saw.
- 3 answer choices with an icon or picture each; shuffle the order every time; a 50/50 guess is not a question.
- Short lines (1–2 sentences, present tense where possible), always with 🔊 Listen (Gemini-made voice file; browser TTS `en-US` rate ~0.88 only as a fallback during development) and a hint after a wrong try.
- **No timers** for home play. Wrong answers get a gentle wobble + hint, never a punishment.
- Practise all four skills across a chapter: listening, reading, speaking (microphone check, accept close tries, skip after 2 tries), spelling (drag big letter tiles, no keyboard).
- Story/explanation text at A1: no words like "masterpieces", "symphonies", "props".
- Extras (flying, rings, treasure digs, shop) are **rewards unlocked by English**, never the main activity.

## 4. Design before building

Write a short brief first:
- **Core loop:** the child's action (walk → find → answer → reward), the visible goal, the reward that changes the world (lanterns glow, map pieces), and quick retry.
- **Session length** (e.g. ~20 minutes), what repeats every 30–60 seconds, and what changes over the session.
- **Start → first decision → first reward** must happen within the first minute.
- Non-goals (what we are NOT adding this time).

Build in playable steps: input → movement → one stop working end to end with real assets → then add more stops. Don't multiply content before one stop feels right.

## 5. Game feel

- Smooth animation blends (idle, walk, run, wave, cheer, thumbs up); never an A-pose or snapping.
- Every success has feedback within ~0.2 s: sound + visual + character reaction (cheer). Bigger wins get bigger feedback (finale: lighthouse flash, fireworks, badge).
- Camera follows smoothly, shows the next goal, never clips through terrain or objects.
- A guide (parrot, arrow, glowing ring) always points to the next unfinished goal.
- Gameplay events (answer-right, answer-wrong, piece-found, chapter-done) go through one place so sound, VFX and saving all react.

## 6. UI and touch

- Touch targets at least 48 px; joystick bottom-left, action buttons bottom-right, nothing overlapping at 390×844.
- Top bar shows at most 2 counters (e.g. 🏮 lanterns, 🗺️ map pieces); everything else goes in the menu.
- No floating word labels in the world; names appear on tap or on approach.
- Big readable text (body ≥ 16 px on phone), high contrast on cards, safe areas respected, zero horizontal scroll.

## 7. Performance (home phones)

- First load ≤ 8 MB (lazy-load stop characters and mini-game art); ≤ 150 draw calls; 30+ fps on a school laptop and a mid tablet.
- Cap pixel ratio (≤ 2), use `InstancedMesh` for repeats, models ≤ 300 KB each, dispose what you remove.
- If fps stays under 20 for 5 s, lower quality automatically before anything else.
- Audio starts only after the first tap (browser unlock); one render loop only; delta-time based movement.

## 8. QA before saying "done"

Screenshots alone don't prove gameplay. For every change:
1. `node --check` on every JS file; run existing tests.
2. Open the page from a local server; **zero console errors, zero failed requests**.
3. Play with real input on **both grades**: move with joystick, tap and keys; complete one full objective; finish the chapter; replay.
4. Capture **1366×768, 820×1180, 390×844** for: start, a question card, a reward moment, the finale.
5. Check touch sizes, overlaps, text fit, audio unlock and mute.
6. Re-test the exact thing that changed last.
7. Never drop a failing check to get a pass; write it down instead.

## 9. Report

Keep `REPORT.md` in the game folder up to date: the 10-area readiness checklist with evidence, what was built, what changed this round, files touched, budgets measured, screenshots, open defects, and anything waiting for the teacher or Claude. Lead with the result and say plainly what could not be tested.

## 10. Reviewing someone else's work

When asked to check a game:
- List the folder, read the report, then **verify claims in the code** (don't trust the report alone).
- Diff owned files (questions, content) to make sure nothing was overwritten; restore if needed.
- Check every referenced asset exists.
- Check the words against the book unit files.
- Look at the screenshots yourself.
- Reply with: what's confirmed ✅, what's missing ❌, problems ⚠️, and a short copy-paste message for the next worker.
