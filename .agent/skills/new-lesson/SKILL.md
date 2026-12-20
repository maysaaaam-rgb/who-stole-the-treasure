---
name: new-lesson
description: 'Build a Season 2 35-minute Pro Smartboard Lesson for English Adventure Academy (Grade 3 Ancient Egypt or Grade 4 Wonderland): Veo/YouTube video hook, high-res JPEG/WebP 3D art, created audio/voices, 1 flagship 3D mini-game + fast team games, hands-on activities, 2-min Question Words sprint, 5-min Exit Sentence, and a Full-Pack Pro Teacher Lesson Plan Guide (Word + PDF + Exit Slip + Lantern Floor homework link).'
---

# New Season 2 Pro Smartboard Lesson

The teacher teaches Turkish pupils, Grades 3 and 4 (classes `3A`, `3B`, `4A`, `4B`), level A1/A1+, **35-minute lessons**, ONE smartboard (`1920×1080`), four teams. Build every lesson like a flagship kids' adventure studio — **Lantern Identity** look, real video/images/audio, 1 flagship 3D game, real hands-on classroom moments, and a Pro Teacher Guide.

---

## Core Rules (Never Break)
1. **100% English on every screen.** No Turkish, no translation, no copied textbook text/art, no copyrighted song lyrics.
2. **Lantern Identity & Paul Fey UI Craft (`paulfey.me` reference):** Warm parchment `#FFF9EE` / `#F3E2C0`, gold `#D4A23E` / `#F4B860`, deep ink `#2D2014`, sea teal `#187A7A`. **Never use raw OS emojis as UI chrome icons** — use a unified `1.8px–2px` stroke SVG icon set on all buttons and pills. Group controls into calm floating glass pills with crisp `1px–1.5px` hairlines, inner top highlight, layered shadows, `tabular-nums` on timers/scores, and short clean labels. Smartboard touch targets ≥ 48–56 px, body text ≥ 18 px.
3. **Mandatory Pro Tools & Smooth Motion Pipeline (Zero Programmer Art):**
   - **Themed Storybook World + Real Ready 3D Physics Games (ZERO Generic Green Hills, ZERO Fake Tap-a-Chest Quizzes!):**
     - NEVER build a generic green island with random buildings dropped on it, NEVER paste floating white word rectangles over 3D, and NEVER make boring click-a-chest multiple-choice "3D games".
     - Every lesson MUST match its **real unit storybook theme** (**Ancient Egypt** for Grade 3 · **Wonderland** for Grade 4) using bespoke Pixar/Veo storybook scenes, videos, and characters.
     - Embed & launch our **REAL playable 3D physics/action games** (`games/bowling3d/`, `games/cannon3d/`, `games/tug3d/`, `games/penalty3d/`, `games/race3d/`) directly inside the lesson via `?teams=4&rounds=2&board=1&set=<lesson-set-id>`, pre-loaded with the exact lesson vocabulary & grammar in `game-maker/js/sets-unit5.js`!
   - **Google Veo Videos:** Mix our created **Google Veo Pixar intro/story videos** (`season2/video/*.mp4` or newly created Veo clips) + optional **curated YouTube clip (1–2 min)** with a clean **offline fallback** (high-res JPEG/WebP poster + created voice audio).
   - **High-Res Created JPEGs/WebPs:** Every vocabulary card, story scene, and visual uses real created high-res **JPEG/WebP** Pixar-style 3D artwork (`art/manifest.json`). Never hand-code SVG characters or use flat emoji-only placeholders.
   - **Created Sounds, Music & Voices:** Always use real **Gemini/Lyria created music & SFX** (`season2/audio/music/` or newly generated SFX) + **created neural/Gemini character voice MP3s** for every prompt/word + polyphonic Web Audio chords for tactile taps (never raw oscillator beeps; browser TTS `0.88 / 1.05` is emergency fallback only, after first user gesture).
   - **Smooth 60fps Movement & Animation Physics:** Follow `.agent/skills/animate/SKILL.md` and `animation-performance` — smooth GPU-composited transitions (`transform`, `opacity`), spring bounce curves, staggered card entrances, damped 3D camera choreography, `squashStretch`, `40ms` hitstop, idle floating/breathing motion, and celebratory confetti/particle bursts. No stiff snapping or frozen screens.
4. **1 Flagship 3D Mini-Game (Reuse & Upgrade Ready 3D Games!) + 2–3 Fast Team Games:**
   - Include **1 flagship Tripo+Mixamo `GameQualityCore` 3D mini-game (6–8 min)** per lesson — **prefer plugging in & upgrading our ready 3D games** (`games/cannon3d/`, `race3d/`, `bowling3d/`, `penalty3d/`, `tug3d/`, `bomb3d/`, `board3d/`, `fling3d/`) or a Tripo `.glb` + Mixamo cheering-kids arena!
   - Star our **4 team monsters** + **Mixamo-rigged kid avatars** cheering and celebrating on wins.
   - Pair with **2–3 fast 2D/hands-on team games** targeting our 4-class exam gaps (`B1` picture-word, `B2` letter-tile spelling, `D1` word order / past tense, `D2` question words).
5. **Hands-On + Physical Book Moment (3–4 Min):**
   - Every lesson includes a short **3–4 min physical book moment** with an exact **Book Page Badge** (`📖 Book p. ___` if unknown) right on screen.
   - **Daily low-prep tactile:** TPR movement, mini-whiteboards, partner checks, and the **5-min Exit Sentence** in notebooks.
   - **Weekly printable:** **1 printable craft or portfolio activity per week** (Egypt portfolio for Grade 3, Wonderland portfolio for Grade 4).
6. **Same Opening/Closing Ritual + Full Classroom Bar + Lantern/Writing XP:**
   - **Opening Ritual:** 15s Veo/Music entrance + **2-min Question Words Sprint**.
   - **Closing Ritual:** **5-min Exit Sentence** (quiet Word Bank toggle + Bonus 2nd Sentence + 1-tap **`✏️ Award Writing XP`** button) + **Lyria Victory Fanfare**.
   - **Auto-Charge Shared Lantern:** Completing blocks automatically charges the **4-Class Shared Lantern**.
   - **Full Pinned Classroom Bar:** Timer, 4-Team Scoreboard, Soundboard SFX (`🔔 Bell`, `👏 Applause`, `🎺 Fanfare`), Music toggle, Pro Teacher Guide drawer, and Fullscreen.
7. **Exact 35-Minute Clock, 3-Profile Support & Strict Quality Gate:**
   - Scene minutes must add up to **exactly 35**. Soft-fail only, first names only, zero public blame.
   - **Strict Gate:** Only report a lesson ready after live **`1920×1080` & `1366×768` screenshots**, **0 console errors**, **3-flaw self-critique fixed**, **before/after proof**, and **Word + PDF verified**.
8. **Never push automatically.** Pushing is the `push-live` skill and ONLY after the teacher explicitly says `"push it"`.

---

## Standard 35-Minute Lesson Blueprint (7 Blocks)

| # | Block | Mins | Format & Purpose |
| :-: | :--- | :-: | :--- |
| 1 | **Question Words Sprint** | **2** | Fast 4-team warm-up matching `Who / What / Where / When / How many` to its answer type (fixes universal 46–49% D2 gap). |
| 2 | **Video & Story Hook** | **6** | Created Veo/Pixar intro OR 1–2 min YouTube clip (with offline JPEG+audio fallback) + interactive TPR story beat. |
| 3 | **Picture-to-Word & Letter-Tile Duel** | **6** | Fast 2D team duel: picture → spoken word → chunky letter-tile spelling of 5 core unit words (fixes 3A B1 30% & B2 39–59%). |
| 4 | **Flagship 3D Mini-Game** | **7** | Sunlit Three.js / `GameQualityCore` 3D team game (e.g., Lantern Canyon, Pyramid/Wonderland Gate, Scrambled-Sentence Cannon) practicing target grammar/past tense (`went / was / saw / grew / chased`). |
| 5 | **Hands-On Classroom Activity** | **5** | Off-screen tactile moment: daily low-prep (mini-whiteboard sentence scramble / TPR acting / partner cards) OR the **weekly printable craft/portfolio** step. |
| 6 | **Speaking Showdown** | **4** | 3-sentence speaking ceiling (scaffolded karaoke/teleprompter) — every team speaks aloud to charge the **4-Class Shared Lantern**. |
| 7 | **Exit Sentence + Lantern Floor Link** | **5** | 1 starter on the board (`Yesterday I…`, `It is…`, `He went to…`) + Word Bank toggle + 2-sentence Bonus Challenge. Every child writes 1 complete sentence (capital + period) → rewarded with `✏️ Writing` XP on the Class Board. |

*(Total = `2 + 6 + 6 + 7 + 5 + 4 + 5 = 35 min`)*

---

## Pro Teacher Lesson Plan Guide (Full Pack — Mandatory)
Every lesson delivers BOTH an **in-lesson Teacher Guide drawer** AND a **printable Word (`.docx`) + PDF** pack in `lesson-plans/`:
1. **Header & Outcomes:** Grade/Class, Season 2 Week & Unit, Book Pages (`p. ___` if unknown), exact `"Students will be able to..."` outcomes, and 35-min timing table.
2. **Prep & Materials Box:** Video/offline check, smartboard link, mini-whiteboards/markers, and whether today uses a weekly printable craft/portfolio sheet.
3. **Step-by-Step `"Teacher Says"` Script:** Exact short English prompts, TPR cues, board examples, and transition cues for all 7 blocks.
4. **3-Profile Differentiation Box:** Quick tips for (a) *Oral-strong, paper-blocked*, (b) *New / zero-baseline (Word Bank + buddy)*, and (c) *Strong finishers (2-sentence Bonus Challenge)*.
5. **Printable Exit Slip:** 4-per-page cuttable Exit Sentence slip (with starter + mini word bank + capital/period check).
6. **Lantern Floor Homework / Parent Note:** Short 2-minute follow-up note linking today's 5 words & sentence starter to **Lantern Floor** phone practice.

---

## Build Steps
1. **Ask only what is missing:** Grade (`3` or `4`), Unit/Topic & book pages (if known), whether today is a **daily low-prep** or **weekly printable craft/portfolio** lesson, and whether to include a **YouTube clip** alongside our Veo/Pixar art.
2. **Media First:**
   - Generate/prepare **JPEG/WebP** scenes & cut-out sprites (`art-prompt` skill, `art/manifest.json`), **created voice/SFX MP3s** (`edge-tts` / Gemini audio), and **Veo intro or curated YouTube embed** with offline fallback.
3. **Build the Lesson Module:**
   - Self-contained folder `[lesson-slug]/` (`index.html`, `css/`, `js/data.js`, `js/app.js`, `js/audio.js`, `js/game3d.js`, `art/`, `audio/`, `printable-exit-slip.html`).
   - Mirror every edited root file to `monster day/story/mouse/pokemon/firefighter/NH/`.
4. **Register in Platform:**
   - Add entry to `js/games-data.js`, `js/timetable.js` (`CATALOG`), and Today / `LESSON_PLANS` in `js/school-app.js` (and `season2/` tracklist if applicable). Bump `?v=` cache numbers in `index.html` and run `node tools/build-site-map.js`.
5. **Generate Full-Pack Pro Teacher Guide:**
   - Build `.docx` + `.pdf` in `lesson-plans/` (using `docx` + Chrome headless) including all 6 Pro Guide sections + Printable Exit Slip + Lantern Floor note.
6. **Test & Self-Critique (`safe-test` + Work Like a Person):**
   - Test in the safe local browser harness at `1920×1080` and `1366×768` (`0` console errors, no `undefined`/`NaN`, 3D game runs smoothly, offline video fallback works).
   - Run the 3-flaw self-critique, fix them, take before/after screenshots, and report honestly. Wait for `"push it"`.
