# PLATFORM_BRAIN.md — English Adventure Academy Living Brain & Pro Blueprint

> **MANDATORY FIRST READ EVERY SESSION (Auto-Linked from `AGENTS.md`):**  
> This is the **permanent engineering, design, and teaching brain** of English Adventure Academy.  
> Think like a **Principal EdTech Architect + Pixar Creative Director + Master Primary ESL Teacher (Grades 3 & 4)**. Never make the teacher repeat a preference or remind you of a rule recorded here.

---

## 1. Non-Negotiable Teacher Red Lines (NEVER Violate)

1. **VOICE & AUDIO LAW (NO SQUEAKY KID VOICES EVER):**
   - **APPROVED NEURAL VOICES (`edge-tts`):**
     - Primary Narrator / Host: **`en-US-AvaMultilingualNeural`** (warm, expressive, caring adult host; `pitch="+0Hz"`, `rate="-6%"` for narration, `"+2%"` for upbeat song chants).
     - Co-Host / Character Contrast: **`en-US-AndrewMultilingualNeural`** (warm, confident, authentic male narrator; `pitch="+0Hz"`).
   - **STRICTLY BANNED:** `en-US-AnaNeural` (artificial squeaky kid voice), positive pitch-shifting (`+6Hz`, `+8Hz`), harsh buzzers, and robotic browser `speechSynthesis` whenever MP3s can be pre-generated.
   - **MUSIC & VIDEO REALITY:** The local shell `$env:GEMINI_API_KEY` returns `401 UNAUTHENTICATED` for `lyria-3.5` and `gemini-omni-1.2-flash`. Real Gemini Ultra Lyria tracks already live in `season2/audio/music/` (`lf_song.mp3`, `lf_song_instrumental.mp3`, `lf_theme_loop.mp3`, `lf_walkout_loop.mp3`) and `game-maker/audio/` (`music_garden.mp3`, `music_arcade.mp3`). For offline builds, mix `AvaMultilingualNeural` + `AndrewMultilingualNeural` over those real studio tracks with `imageio_ffmpeg` (`-3 dB` peak, `< 3 MB`), and provide ready-to-paste Gemini Ultra prompts whenever the teacher wants a custom sung Lyria or Veo clip.
2. **ZERO WORKSHEETS ON THE SMARTBOARD:**
   - NEVER put fill-in-the-blank sentence boxes (`I see ___ / I think ___ / I wonder ___`) or text-heavy multiple-choice cards on interactive lesson screens.
   - Every smartboard activity MUST be **creative, tactile, and picture-first**: Flashlight Polaroid Discovery, Real Touch-Finger Dragging, 2-Team Hear & Slap Race, Cinema Filmstrip Sequencing, Blueprint Portals, Camera AR Hand-Slicing, and funny zero-shame gag animations (soap bubbles, mud splats, sleepy Zzz).
3. **FULL-WIDTH PLATFORM LAYOUT LAW:**
   - Always open platform pages **edge-to-edge Full Width** (`js/island-shell.js` uses `eaa_sheet_full_v2`, default `true`). NEVER revert to the cramped right-hand floating split window.
4. **REAL PIXAR-3D ART LAW:**
   - NEVER draw flat Canvas shapes, stick figures, or SVG character blobs. Every scene, object, and card uses consistent Pixar-3D `.webp` art (`80%` picture + `1–2` bold words).
5. **TOUCH SMARTBOARD ENGINEERING LAW:**
   - NEVER rely on HTML5 `dragstart`/`drop` alone (it fails with fingers on touch smartboards & tablets!). Always implement **`pointerdown / pointermove / pointerup`** live floating-card drag with `touch-action: none`, `280 ms` palm-brush debounce, locked resolved targets, and 1-tap fly fallback.
6. **CALENDAR & TODAY UNITY LAW ("NEVER LET THE TEACHER GET LOST"):**
   - Every unit's Video, Song, 35-Min Show, Pixar Game, 3D Games (`?set=`), Camera AR (`?unit=`), Printable Newspaper Homework, and Home Link MUST be wired directly into **BOTH** the **Today** page AND the exact **Calendar** day slots before finishing.

---

## 2. Exact Real Weekly K12 Timetable (Check BEFORE Planning Any Day!)

| Day | Class Slots (40 min each) | Single vs. Double Blocks |
| :--- | :--- | :--- |
| **Monday (6 lessons)** | **4B** `09:45` · **4A** `10:30, 11:15` · **3A** `13:30, 14:15` · **3B** `16:05` | 4B (1), 3B (1) = **L1 Pack** · 4A (2), 3A (2) = **L1 + L2** |
| **Tuesday (5 lessons)** | **4B** `09:00, 09:45` · **3A** `10:30, 11:15` · **4A** `15:20` | 4B (2), 3A (2) = **Double** · 4A (1) = **Single** |
| **Wednesday (6 lessons)** | **3B** `10:30, 11:15` · **4B** `12:45, 13:30` · **4A** `14:15, 15:20` | All 3 classes = **Double** |
| **Thursday (5 lessons)** | **3A** `09:45` · **3B** `10:30, 11:15` · **4A** `16:05, 16:55` | 3A (1) = **Single** · 3B (2), 4A (2) = **Double** |
| **Friday (6 lessons)** | **3B** `09:00, 09:45` · **3A** `10:30, 11:15` · **4B** `14:15, 15:20` | All 3 classes = **Double** |

- **Double-Block Rule:** NEVER make a teacher repeat the exact same 40-min lesson twice on a double block. Split every unit cleanly into **Lesson 1 (Hook + Discovery + Build + Camera AR)** and **Lesson 2 (Song Encore + Filmstrip/Blueprint + 3D Game + Newspaper Homework)**.

---

## 3. The 8-Part Pro Unit Production Blueprint (Mandatory for Units 1–6)

Whenever building or upgrading ANY Semester-1 Review Unit (Grade 3 *Global Readings 2* & Grade 4 *Global Readings 3*), ship ALL 8 pieces together as one system:

1. **Pixar Story Trailer Video** (`video/u<N>_g<3|4>_intro.mp4`, `< 2.5 MB`, synced warm adult narration + captions + music).
2. **Sing-Along Theme Song + Instrumental BGM** (`audio/u<N>_g<3|4>_song.mp3` + `u<N>_bgm.mp3`, using `AvaMultilingualNeural` & `AndrewMultilingualNeural` or Gemini Lyria vocals — NEVER `AnaNeural`!).
3. **Studio Neural Voiceover Pack** (`audio/vo_*.mp3` & `audio/w_*.mp3`, warm adult host — zero robotic browser TTS).
4. **Zero-Worksheet 35-Min Interactive Show** (`studio/index.html?unit=g<3|4>-u<N>`):
   - Stage 1: Lantern Flashlight + 3 Pixar Polaroids + Video/Song/Newspaper quick buttons
   - Stage 2: Touch-Drag Living Story + 2-Team *Hear & Slap Race!* (shuffled grids + `Hide Words`)
   - Stage 3: Visual Pixar Monster Fab Four reveals
   - Stage 4: Direct launch to Unit Pixar Game + Camera AR + 3D Games
   - Stage 5: Avatar Comic with tappable Pixar Word Stickers + Class Board XP
5. **Multi-Round Touch-Drag Pixar Studio Game** covering **BOTH** textbook readings (`Video & Song` → `1 · Build` → `2 · Order` Filmstrip → `3 · Match` Blueprint Detective).
6. **Pre-Loaded 3D Games** (`game-maker/js/sets-units14.js` → `u<N>-g3-pro` & `u<N>-g4-pro`, 18 Qs each, launched via `?set=u<N>-g<3|4>-pro` in `Cannon 3D`, `Bowling 3D`, and `Bomb 3D`).
7. **Pre-Loaded Camera & Body AR** (`games/motion-arena/js/decks.js` → real Unit Pixar art across Hand-Slice, Catch & Sort, and Body Tilt Gates, launched via `?unit=g<3|4>-u<N>`).
8. **Kids Newspaper Printable Homework** (`lesson-plans/Unit<N>-Grade<3|4>-Kids-Newspaper.html` + A4 `.pdf`):
   - Authentic 2-page A4 newspaper masthead, Breaking News Pixar scoop, Phonics Path Maze, Pixar Picture Wire-Match, verified 8×8 Word Search, Secret Code Cracker, Creative Drawing Blueprint, 3-Min Home Voice Mission, and Parent Star Stamp (`+20 Home XP`).

---

## 4. Semester-1 Review Progress Tracker (Units 1–6)

| Unit | Grade 3 (*Global Readings 2*) | Grade 4 (*Global Readings 3*) | Status |
| :--- | :--- | :--- | :--- |
| **Unit 1** | *What Does It Do?* (Clara's Robot + Good Ideas, `cl-`) | *I Love Reading* (Alice + Learning & Brain, `-er`) | **COMPLETE 8/8 PACK** (Video, Song, Ava/Andrew Voices, 3-Round Touch Game, Polaroid Show, 3D Pro Sets, Camera AR, A4 Kids Newspapers, Wired in Today & Mon 21 Dec Calendar) |
| **Unit 2** | *Thank You* (Chuseok + First Harvest on Mars, `-st`) | *What Lives Here?* (Forests + Swallow's Gift) | Studio Show & Unit Lab ready; needs full 8-part Pixar/Media/Newspaper upgrade next |
| **Unit 3** | *It Keeps Changing* (Polar Bear + Clean Cars, `-ng`) | *Changing World* | Studio Show & Unit Lab ready; upgrade after Unit 2 |
| **Unit 4** | *What Happened?* (Mona Lisa + Volcano, `-nd`) | *Team Players* (Dream Work + Late for the Show) | Studio Show & Unit Lab ready; upgrade after Unit 3 |
| **Unit 5** | *Let's Go Back* (Ancient Egypt + Time Capsule) | *Make Some Noise* (Foley Studio + Music) | Season 2 flagship assets already rich; align to 8-part pack |
| **Unit 6** | *Art & Food* (Gaudí Architect + Little Chef) | *Art & Food* (Pablo Statue Sculptor + Little Chef) | Pixar Gaudí/Sculptor & Little Chef live; add media & newspaper when reached |

---

## 5. Lessons-Learned Engineering Log (Mistakes We Never Repeat)

- **2026-12-20 — Squeaky Kid TTS (`en-US-AnaNeural`):** Teacher caught and rejected the artificial kid voice immediately. **Fix:** Permanently banned `AnaNeural` and `+Hz` helium shifts; standardized on `en-US-AvaMultilingualNeural` + `en-US-AndrewMultilingualNeural` (matching `season2/audio/PROGRESS.txt`).
- **2026-12-20 — Text Worksheet Boxes in Stage 1:** Putting `I see ___ / I think ___ / I wonder ___` boxes felt like a worksheet and created broken grammar (`"I see INVENT"`). **Fix:** Replaced with a 3-Slot Pixar Polaroid Detective Board (zero fill-in-the-blank boxes).
- **2026-12-20 — HTML5 Drag Fails on Smartboard Touch:** `draggable="true"` / `dragstart` does not work with fingers on touch smartboards. **Fix:** Always use `pointerdown / pointermove / pointerup` with a live floating card ghost + 1-tap fallback.
- **2026-12-20 — Stale Split Window (`eaa_sheet_full='0'`):** Flipping the default didn't clear browsers that already had `'0'` cached. **Fix:** Migrated to `eaa_sheet_full_v2` (default `true` = edge-to-edge Full Width).
- **2026-12-20 — Forgetting Daily Lesson Counts:** Planned Unit 1 as a single lesson before checking Monday's K12 timetable (`6` lessons: `4B:1`, `4A:2`, `3A:2`, `3B:1`). **Fix:** Always check Section 2 timetable first and provide explicit **Lesson 1 + Lesson 2** pacing.
- **2026-12-20 — Flat Canvas Drawings Rejected:** Teacher immediately rejected drawn Canvas shapes in Gaudí/Sculptor. **Fix:** Always use real Pixar-3D `.webp` renders across every game and newspaper.
- **2026-12-20 — `pre-push-check.mjs` & Mirror Law:** Every created/edited file MUST be mirrored to `monster day\story\mouse\pokemon\firefighter\NH\`, every MP4/PDF kept `< 3 MB` (tracked repo `< 1 GB`), zero `git add -A`, and NEVER push without explicit `"push"` in the current turn.
- **2026-12-20 — Calendar Seeder Method Name (`getCalendarFlag`):** `ClassroomStore` uses **`getCalendarFlag` / `setCalendarFlag`** (NEVER `hasCalendarFlag`). Always verify exact method names & run a Node smoke test on new calendar seeders before pushing!
