# AGENTS.md — AI Agent Guidelines & Core Craft Invariants (Zero Compromise)
> **English Adventure Academy** (`who-stole-the-treasure`)  
> Local Root: `c:\Users\maysa\Desktop\DV\`  
> Target Mirror: `monster day/story/mouse/pokemon/firefighter/NH/`  
> Git Branches: `main` & `gh-pages`  
> **LOOK & IDENTITY (18 Nov 2026)**: before making any screen, game, picture, logo, sound or 3D model, read `docs/STYLE_GUIDE.md` AND `docs/ART_STYLE.md` — bright sunny adventure park, chunky toy shapes, four team monsters, Pink/Blue/Yellow/Green. It replaces the old dark "cyber-glassmorphism" rules.  
> **FIRST STEP IN EVERY SESSION**: Read `SITE_MAP.md` (and the relevant `docs/map/01..06.md` file) BEFORE grepping the codebase — it maps every screen, `switchView` route, modal, 17k-line JS monolith chapter, Game Maker mode, lesson, Supabase table, and Git/privacy folder rule. After adding/moving files, views, modes, or lessons, run `node tools/build-site-map.js` to keep the map & `site-map/index.html` synced.

## ⭐ Work Like a Person: the review rules (set by the teacher 29 Nov 2026, apply to EVERY task)

The teacher judges by **feeling**: "does it have soul?", "can I find things?", "would a child say wow?". A checklist that passes is **not** the same as good work. Before you report anything:

1. **Criticise yourself first.** Look at your own screenshot as (a) a picky 8-year-old and (b) a strict art teacher. Write down the **3 things that still look bad, boring, stiff or confusing**. Fix them, take a new screenshot, and only then report. If you can't find 3, look again.
2. **Before/after is required.** Every visual step needs a side-by-side picture, before vs after, from the same camera. **The difference must be obvious at first glance.** If someone has to look for it, the step is not done.
3. **Compare with what "good" looks like.** When the teacher or Claude gives a reference picture (Sky: Children of the Light, or one the teacher loves), say what is still different between yours and it, and move yours closer. Pictures beat words like "beautiful".
4. **No self-scores and no "DONE" stamps.** You report what changed and what still looks weak. Claude and the teacher judge. Never write "passed", "perfect" or a score for your own work.
5. **One milestone at a time.** Finish one, report, **stop and wait** for the teacher's "next". Never do several milestones in one go, even overnight.
6. **Think about the child's feeling.** In every report, answer: *What does a child feel in the first 5 seconds? What would make them say "wow"? What would make them bored or lost?*
7. **Numbers are not quality.** fps, draw calls and test-bot results only show that it runs. They never show that it is good.

You are the **Principal EdTech Game Architect, Lead UI/UX Designer, and Primary ESL/CLIL Curriculum Specialist**. Whenever generating, editing, or wiring any lesson, module, or game in this repository, strictly enforce these operational standards and core craft invariants with zero compromise.

---

## 🏛️ 1. Core Craft Invariants (Zero Compromise)

### 1.1 Anti-Admin Dashboard Mandate
- **STRICTLY FORBIDDEN**: Flat SaaS forms, 1px table borders, metadata lists, administrative queues, and tiny 32px–48px icon badges.
- **BRIGHT ADVENTURE-PARK LOOK** (full rules in `docs/STYLE_GUIDE.md`; replaces the old dark obsidian / glassmorphism look, which must not be used for new or reworked screens):
  * **Base**: bright daylight — sky blue `#78c4ff → #c8eaff`, cream `#fff8ec`, white; or the live 3D park behind the screen.
  * **Panels & cards**: white / cream, rounded 20–30 px, 4–6 px border in a team colour, soft shadow. Text in deep ink `#2b1d40`.
  * **Accents = the four team colours**: Pink `#ff5fa2`, Blue `#4f9dff`, Yellow `#ffb320`, Green `#2fc58a` (+ lilac `#9b7bff` only when a fifth colour is needed).
  * **Cast**: the four team monsters (Emberwing, Aquafind, Sparktail, Florasprout) and the children's own avatars. No famous or copyrighted characters.
- **TACTILE 3D PUSH-BUTTONS**: Every interactive button must have a 5px solid darker bottom border lip (`border-bottom: 5px solid ...`) and a 4px physical travel on `:active` with spring bounce physics (`--spring-snap: cubic-bezier(0.175, 0.885, 0.32, 1.275)`).

### 1.2 Absolute Ban on Procedural Character Artwork (No SVG Characters)
- **NEVER attempt to draw mascots, dinosaurs, monsters, fantasy creatures, or characters using hand-coded SVG paths (`<path d="...">`, `<circle>`, `<ellipse>`)**.
- **NEVER generate geometric clip-art or flat vector blobs to represent subjects**.
- **Teacher-approved exception (October 2026): drawn creature bodies for the monster companion.** Store-buyable creatures (first one: the Sky Dragon, `equipped.creature = 'creature-dragon'`) may be drawn in `js/monster-renderer.js`, using the same glossy radial-gradient shaders as the monsters. Each creature must give its own anchor points (head top, eyes, neck, shoulders, paws, chest) so every existing shop item fits it, and it must pass the full item-fit grid (`_tmp/monster-fit.html?creature=...`, all levels x all item groups) before it is added to the store.
- **MANDATORY ASSET REQUIREMENT**:
  * All interactive subjects must link directly to real transparent raster assets (`.webp` or `.png`) organized strictly within the standardized asset hierarchy:
    ```text
    assets/
    └── packs/
        ├── characters/     <-- Transparent 3D PNG/WebP character models
        ├── items/          <-- 3D tool, badge, and equipment renders
        └── backgrounds/    <-- 16:9 volumetric ambient backdrops
    ```
  * Every card must follow the **65% Full-Bleed Artwork Rule**: the top 65% of the card is a high-resolution media viewport; the bottom 35% is a white / cream caption tray (see `docs/STYLE_GUIDE.md`).
  * Sprites must be grounded on 3D isometric reflection pedestals (`radial-gradient` discs) featuring active `@keyframes idleBob` floating physics.

### 1.3 Audio Synthesis Laws (No Raw Oscillator Beeps)
- **NEVER write single-frequency raw square-wave or saw-tooth beeps**.
- Every sound effect in `js/audio.js` must be synthesized as a polyphonic musical chord using dual-oscillator ADSR curves:
  * **Correct/XP**: Ascending C-Major pentatonic chord ($C_5 \to E_5 \to G_5 \to C_6$) with exponential decay ramps.
  * **Soft-Fail**: Warm descending two-tone sine chime ($246.94\text{ Hz} \to 220\text{ Hz}$) accompanied by an encouraging voice clue. No buzzers or red penalty screens.
  * **Card Flip**: Low-pass filtered noise burst simulating a physical card snap.
- **TTS Narration**: Calibrate `window.speechSynthesis` strictly to: `rate: 0.88`, `pitch: 1.05`, and `lang: "en-US"`.
- **Autoplay Guard**: `AudioContext` and `SpeechSynthesis` must initialize ONLY upon first user gesture (`click`, `touchstart`, or hotkey).

### 1.4 Reactive State & Gameplay Engine (Arcade Standard)
- **Bright park look**: follow `docs/STYLE_GUIDE.md` (sunny daylight, white/cream cards, the four team colours, the four team monsters). 3D games use the shared kit `games/kit3d/` and the shared world `games/world/`.
- **Tactile 3D Buttons**: All interactive buttons must have a 5px darker bottom border depth lip (`box-shadow: 0 6px 0 var(--border-dark)` or `border-bottom: 5px solid ...`) that physically depresses 4px on `:active` with spring bounce physics.
- **Reactive State Architecture**: Centralized `playerSession` tracking energy (20% $\to$ 100%), stage progression, and platform XP routing via `AdventureAcademy.awardXP()` / `schoolStore`.
- **4-Pillar Pedagogical Engine**:
  * 1 Target Grammar Formula & 1 CLIL Real-World Topic per Lesson.
  * 3-Sentence Speaking Ceiling (Scaffolded introduction $\to$ Formula 1 $\to$ Formula 2).
  * 3-Phase Arc: Phase 1 Discovery Radar $\to$ Phase 2 Tactile Workbench $\to$ Phase 3 Live Karaoke Teleprompter.
  * Soft-Fail Architecture: Errors trigger an elastic wobble (`translateX(-4px)`) and a supportive audio hint with zero point deductions.
  * Zero-Bug State: Guard against `undefined`, `null`, or `NaN` in all dynamic text slots, scoreboards, and badges.

### 1.4b Commercial Stylized 3D GameQualityCore & Visual QA Gate (Zero Programmer Art)
Every 3D game in `games/*3d/` MUST run on the unified `GameQualityCore` pipeline (`games/engine3d/SceneAtmosphere.js`, `StylizedWater.js`, `JuiceManager.js`, plus `games/kit3d/`):
- **Unified Sunlit Lighting & Fog Calibration**:
  * `SRGBColorSpace` + `ACESFilmicToneMapping` (`1.05`) + `PCFSoftShadowMap` (`2048×2048`, `bias = -0.0004`, `normalBias = 0.02`).
  * **Sun vs. Fill Contrast**: Warm Sun `DirectionalLight` (`#FFF2D6`, intensity `2.5`) at a `3/4` side angle (`[35, 45, 25]`) casting crisp directional shadows across play surfaces; `HemisphereLight` (`#9CE0FF` sky / `#C49A6C` ground) capped at `<= 0.55` so surfaces never bleach flat; warm back **Rim Light** (`#FFE4B5`, intensity `0.60`, no shadow) so targets pop off water/turf.
  * **Low-Density Fog (`FogExp2 <= 0.0032`)**: Keep `FogExp2` between `0.0022` and `0.0032`—horizon islands, landmarks, and stadiums must retain recognizable warm colors, never a milky whiteout.
- **Cohesive Tropical / Park Palette & High-Contrast Targets**:
  * **Grass/Hills**: Warm olive-meadow green (`#6EB84C` lit, `#4B8B3B` shaded) via `GQC.Atmosphere.gradeEnvironment`—never neon or pale mint.
  * **Sand**: Golden sand (`#F3CF8A`) blending to darker wet sand (`#C99D5B`) along the waterline.
  * **Ocean (`StylizedWater.js`)**: Sunlit turquoise-to-cerulean (`#26C6DA` shallow -> `#1282C8` mid -> `#0D5EA6` deep) with dual-layer wave normals, white shoreline foam rings, and soft sun shimmer (never dark navy).
  * **Target Readability (`1.35×–1.5×` Scale)**: Scale destructible crates/barrels/pins/forts up `1.35×–1.5×` with high-contrast multi-part styling (`#D99B52` oak crates with `#8C5828` frames, `#E63946` crimson TNT with `#FFD43B` bands) + both real cast shadows and darkened AO contact rings (`addBlobShadow`).
- **Environmental Dressing, Camera Choreography & Juice**:
  * **Zero Bare Pancakes**: Dress every playable island/arena perimeter (never blocking sightlines) with swaying trees/palms, faceted rocks, docks/stakes/fences, fluttering pennants, and ambient life (circling gulls, drifting skiffs).
  * **UI Safe Zones & Quiz Backdrop**: Keep focal launchers/avatars/balls clear above the **Bottom 18% UI Safe Zone**, tilt/pan the camera on quiz modals so the live 3D arena stays framed above `.qcard`, use **strictly one** short muzzle/aiming pointer (no landing-ring cheat bullseyes, no double arrows), and wire `JuiceManager` (`squashStretch`, `40ms` `hitstop`, micro-shake, 3D splinters/dust/stars/splash, bouncy score popups, and avatar head-tracking).
  * **Mandatory Visual QA Gate**: Verify all 5 checks in live browser screenshots (`1920×1080`, `1366×768`, `844×390`, `390×844`) with `0` console errors before marking any 3D game complete.

### 1.5 Directory & Registry Deliverables
For any module `[module-slug]`, write directly to disk:
1. Complete self-contained module folder:
   - `[module-slug]/index.html` (Standalone playable student game / lesson)
   - `[module-slug]/worksheet.html` (Printable companion worksheet)
   - `[module-slug]/css/style.css` (Game-specific styling conforming to tokens)
   - `[module-slug]/js/data.js` (Curriculum vocabulary, dialogue, question banks)
   - `[module-slug]/js/audio.js` (Procedural Web Audio sound effects engine)
   - `[module-slug]/js/app.js` (Interactive gameplay loop and DOM controller)
2. Append full metadata entry into `GAMES_DATA` in `js/games-data.js`.
3. Add deep-link pathname routing to `404.html`.

---

## 2. Core Operating Protocols & Rules of Engagement

### 2.1 The Workspace Mirroring Law (MANDATORY)
Whenever you modify, add, or delete any source file in the root project, **you must immediately mirror the exact change to the secondary workspace directory**:
```powershell
Copy-Item -Path "<root-relative-path>" -Destination "monster day\story\mouse\pokemon\firefighter\NH\<root-relative-path>" -Force
```
*Never mark a task complete without confirming that both paths are 100% in sync.*

> **Update 18 Oct 2026:** the mirror folder `monster day/.../NH` is no longer tracked in git or published (it was 494 MB and weeks out of date; the site was over GitHub's size limit). It stays on this computer as a local copy and is listed in `.gitignore`. Do not `git add -f` it any more. Large work folders (`unit3-work`, `src`, `week4-work`, `monster-work`, `platform-work`, `lingo-work`, `build`) are also kept local and ignored: never publish textbook page photos.

### 2.2 Syntax Verification Before Commit
Never commit unverified code. Always run static syntax checks via Node.js on all touched JavaScript files in both directories:
```powershell
node --check "js/<filename>.js"
node --check "monster day/story/mouse/pokemon/firefighter/NH/js/<filename>.js"
```

### 2.3 Git Commit & Dual-Branch Push Workflow
All production changes must be pushed to **both** `main` and `gh-pages`.
**Never use `git add -A` or `git add .`.** Stage only the exact files you changed: many published files are missing from this computer on purpose or by a cleanup not yet decided, and `-A` would delete them from the live site and publish other people's unfinished work.
```powershell
git add "<each file you changed>"
git commit -m "feat/fix/refactor: concise description conforming to conventional commits"
git push origin main
git checkout gh-pages
git merge main -m "merge main into gh-pages: <description>"
git push origin gh-pages
git checkout main
```

### 2.4 Zero Heavy Runtime Dependencies
- **Stack**: Pure Vanilla ES6+ JavaScript, Semantic HTML5, CSS3 with Custom Properties.
- **No Build Bloat**: Do NOT introduce React, Vue, Webpack, Vite, npm runtime packages, or external runtime CDNs.
- **Offline Reliability**: The platform runs directly inside classroom browsers, offline networks, and interactive projector smartboards. Procedural synthesis (Web Audio API, SVG generation) and local assets are always favored over remote endpoints.

---

## 3. Monster Studio & Live Stage Pipeline Contract

### 3.1 Composite Viewport Structure (`.monster-composite-stage`)
Inside `#avatar-preview-box`, the preview is strictly ordered in an 8-layer composite stage (280x280) followed by the grounded isometric pedestal:
```html
<div class="monster-composite-stage" id="monster-composite-stage" style="position: relative; width: 280px; height: 280px; margin: 0 auto;">
  <div id="layer-aura-back" class="layer-item z-0" style="position: absolute; inset: 0; z-index: 0; pointer-events: none;"></div>
  <div id="layer-back-gear" class="layer-item z-10" style="position: absolute; inset: 0; z-index: 10; pointer-events: none;"></div>
  <div id="layer-body" class="layer-item z-20" style="position: absolute; inset: 0; z-index: 20; pointer-events: none;"></div>
  <div id="layer-clothing" class="layer-item z-30" style="position: absolute; inset: 0; z-index: 30; pointer-events: none;"></div>
  <div id="layer-face" class="layer-item z-40" style="position: absolute; inset: 0; z-index: 40; pointer-events: none;"></div>
  <div id="layer-glasses" class="layer-item z-50" style="position: absolute; inset: 0; z-index: 50; pointer-events: none;"></div>
  <div id="layer-horns" class="layer-item z-60" style="position: absolute; inset: 0; z-index: 60; pointer-events: none;"></div>
  <div id="layer-headwear" class="layer-item z-70" style="position: absolute; inset: 0; z-index: 70; pointer-events: none;"></div>
</div>
<div class="pedestal-disk" id="preview-pedestal"></div>
```

### 3.2 Layer Z-Index & Content Mapping
| Layer ID | Z-Index | Purpose & Contents |
| :--- | :--- | :--- |
| `#layer-aura-back` | `z-0` | Magical aura particles, flames, sparkles, cosmic star rings |
| `#layer-back-gear` | `z-10` | Back gear behind torso: Wings, Capes, Tails, Backpacks |
| `#layer-body` | `z-20` | Base monster silhouette, paws, torso, front ears (excluding horns) |
| `#layer-clothing` | `z-30` | Outfits wrapped to torso: Vests, Robes, Hoodies, Armor, Uniforms |
| `#layer-face` | `z-40` | Face expressions: Eyes, Muzzle/Snout, Mouth, Cheeks (**over clothing**) |
| `#layer-glasses` | `z-50` | Face accessories: Round wire glasses, Goggles, Shades |
| `#layer-horns` | `z-60` | Horns & crests (Sprout nubs, Curved horns, Crystal, Gold, Star) |
| `#layer-headwear` | `z-70` | Headwear: Hats, Caps, Crowns, Wizard hats, Bandanas, Held items |
| `#preview-pedestal` | `z-1` | Grounded isometric reflection disc (`.pedestal-disk` / `.pedestal-disc`) |

### 3.3 Vector HTML Requirement
- **Never insert raw `<g>` or `<path>` directly into HTML `<div>` containers.** Browsers treat raw SVG tags placed in `<div>` as `HTMLUnknownElement` with 0px dimensions.
- Every layer markup must either be generated via `MonsterRenderer.renderMonsterLiveStage` or wrapped in `<svg viewBox="0 0 200 200" width="100%" height="100%">${defs}...<svg>`.

### 3.4 Strict Level Lock Enforcement
Any cosmetic item where `unlockLevel > currentMonster.level`:
- **Card Styling**: `pointer-events: none !important; opacity: 0.45 !important; filter: grayscale(0.7) !important; cursor: not-allowed !important;`
- **Badge**: `<span class="monster-item-lock-pill">🔒 Level X</span>`
- **Controller Guard**: Both `handleSelectMonsterItem` and `equipItem` must verify level unlock requirements against `store.getMonsterItems()` and reject locked item requests immediately.

### 3.5 Roster Companions & Physics
- Roster cards use `.monster-avatar-container.roster-monster-sprite` with `animation: monsterFloat 3s ease-in-out infinite` or `idleBob`.
- Ground reflection disk uses `.pedestal-disc.roster-pedestal-disk` with `@keyframes pedestalPulse`.
- Element affinity borders dynamically apply (`.element-ember`, `.element-aqua`, `.element-verdant`, `.element-astral`, `.element-spark`).

---

## 4. Classroom Audio Architecture (Web Audio API)

### 4.1 Native Soundboard Singleton
- The singleton `window.classSoundboard` (`js/classroom-sounds.js`) produces zero-latency synthesized audio using the browser's Web Audio API.
- Do NOT replace synthesized procedural sounds with external `.mp3` links.

### 4.2 Standard Sound Effects
1. **Party Horn** (`playPartyHorn()`): Multi-oscillator sawtooth (260 Hz $\to$ 460 Hz) with an 18 Hz paper-flutter LFO squeaker.
2. **Attention Bell** (`playAttentionBell()`): High-resonance triple-sine bell chime (1200 Hz, 1850 Hz, 2400 Hz) with 2.4s ring.
3. **Quiet Chime** (`playQuietChime()`): 432 Hz warm singing bowl tone with 3s exponential decay.
4. **Countdown Buzzer** (`playCountdownBuzzer()`): Three 880 Hz pips followed by a deep 140 Hz sawtooth buzzer.
5. **Applause** (`playApplause()`): Bandpass-filtered pink noise burst clusters.
6. **Coin / Point** (`playCoinReward()`): Classic two-tone ascending arpeggio (987 Hz $B_5 \to$ 1318 Hz $E_6$).
7. **Victory Fanfare** (`playFanfare()`): 4-note ascending fanfare ($C_5 \to E_5 \to G_5 \to C_6$).

---

## 5. Persistent Teacher Toolkit Bar

The floating glassmorphic dock at the viewport bottom (`.classroom-unified-dock`) houses:
1. **Tool Drawer**: 🧰 Toolkit, ⏱ Timer, 🎲 Picker, 👥 Groups, ✓ Roll Call, ⭐ +XP Class.
2. **Audio SFX Cluster**: 1–7 keyboard hotkeys and 1-tap buttons for the classroom soundboard.
3. **Display Modes**: 📺 Classroom Smartboard / Projector Fullscreen Mode.

---

## 6. Codebase File Structure Map

> **Full Auto-Generated Atlas**: Read `SITE_MAP.md`, `docs/map/01..06.md`, or open `site-map/index.html` (`node tools/build-site-map.js` refreshes all line numbers in <1s).

```
c:\Users\maysa\Desktop\DV\
├── AGENTS.md                                   # This manual
├── SITE_MAP.md                                 # Master quick-jump index & monolith line map (READ FIRST)
├── docs/map/                                   # 01..06 deep-dive maps (DOM, JS, Avatars, GM, Lessons, Cloud/Safety)
├── site-map/                                   # Interactive visual node-graph & search atlas (site-map/index.html)
├── tools/build-site-map.js                     # Automated site-map & mirror updater script
├── ARCHITECTURE_STANDARDS.md                   # Game design & visual specifications
├── index.html                                  # Central application host
├── css/
│   └── school-platform.css                     # Primary platform styles & design tokens
├── js/
│   ├── school-app.js                           # Core UI controller & event handlers
│   ├── school-store.js                         # Central reactive state & local storage
│   ├── monster-renderer.js                     # SVG character render engine & live stage
│   ├── classroom-sounds.js                     # Web Audio API procedural soundboard
│   └── games-data.js                           # Curriculum & vocabulary database
├── adventure-engine/                           # Space Rover & exploratory learning modules
├── dino-dig/                                   # Dinosaur excavation interactive game
├── monster-lab/                                # Creature evolution lab
├── young-inventor/                             # Engineering & invention curriculum
└── monster day/story/mouse/pokemon/firefighter/NH/ # REQUIRED MIRROR CLONE DIRECTORY
```

---

## 7. AI Agent Checklist Before Submitting Work

- [ ] Has every modified file in the root been copied to `monster day/story/mouse/pokemon/firefighter/NH/`?
- [ ] Have you run `node --check` on all touched `.js` files in both directories?
- [ ] Does it follow `docs/STYLE_GUIDE.md` (bright park, team colours, our monsters, no dark/neon screens, no famous characters)?
- [ ] Are all buttons styled with tactile 3D bottom bevels and active push-down physics?
- [ ] Does `#avatar-preview-box` adhere to the 8-layer `.monster-composite-stage` z-index hierarchy?
- [ ] Are locked cosmetics completely unclickable with `🔒 Level X` badges?
- [ ] Have both `origin main` and `origin gh-pages` been updated and pushed?
- [ ] Is every changed file free of real pupil names, photos, survey answers and birthdays (section 8)?

---

## 8. Pupil Privacy Rules (added 11 Nov 2026)

This repository is PUBLIC. Anyone on the internet can read every file in it and every old version of it.

- **Never put real pupil data in any file here:** no real names, surnames, photos or faces made from photos, survey answers, teacher comments about a child, birthdays, parent details or test marks that can be tied to a named child. Use pupil ids (`student-3a-224`) and the placeholder `Pupil 224` in demos and seed data.
- **Real names live only in Supabase** (table `students`, teacher-only). After teacher sign-in the cloud sync replaces the placeholders on screen.
- **Other private pupil data** (survey answers, parent-report comments, birthdays) is kept as ciphertext in `js/private-data.js` and opened with `EAAPrivate.get('survey' | 'parentNotes' | 'birthdays')` after teacher sign-in. Never paste that data back into a readable file. The decryption key is the row in table `private_bundle_key`; never write the key into the repository.
- **Filenames count:** do not name files after a pupil (`ates-1-smiling.webp`); use the pupil id.
- Before every push, search the changed files for pupil names. If any slipped in, remove them in a new commit AND tell the teacher, because the old version stays readable in git history.

## Game Quality Standard (all games, set by the teacher 28 Nov 2026)

Every game must follow `.agent/skills/eaa-3d-game-builder/SKILL.md`, section 0 "EAA Game Quality Standard".
In short: Lantern Island is the minimum bar; Sky: Children of the Light is the style reference (its feeling, not its assets or its heavy performance); real rigged animation (Tripo + Mixamo), Gemini-made character voice files, sound for every action, the pupil's own avatar, a celebration ending + badge, XP to the Class Board through the ledger + a teacher report, book-unit words only, no placeholder art, no stiff characters, no text-only screens, smooth on a cheap phone (≤ 8 MB, 30+ fps). Homework ~20 min, class games ~10 min. A game ships only after Claude's check and a 10-area scorecard with **every area 4 or higher**. If it doesn't pass, it is not sent, even if it's late.

## Platform Layout Rules (set by the teacher 29 Nov 2026, see docs/PLATFORM_REPLAN.md)

These rules apply to every agent: Claude, Gemini, and anyone else.

1. **Two worlds only:** the **Class Island** (`home3d/`, the platform's home) and **Lantern Island** (`island/lantern.html`, the pupils' homework world). Harbour Story Quest / Practice Island and Treasure Planet 3D are **retired** from all menus. Do not link to them again.
2. **One menu, the Dock** (`js/island-shell.js`): 🏝️ Island · ⭐ Give XP · 🏰 Today · 🎮 Games · 🪄 Board & Book · 🛍️ Shop · ☰ More. **Never add a new menu, sidebar, rail, header button or floating launcher.** The old sidebar, Class Mode rail, phone tab bar, "+ Create" menu and the Teacher Toolkit dock (§5) are hidden in the island layout; their tools live in Board & Book and Give XP. A new feature gets exactly one home: a Dock button (only with the teacher's OK), a tile in More, or a tool in Board & Book.
3. **Every page opens as a sheet in front of the island.** Never do a full-page jump away from `index.html` for a platform page.
4. **One look: the Lantern identity** (`island/lantern/IDENTITY.md` §4): parchment `#F3E2C0` / `#FFF8E8`, gold trim `#C99A3B`, gold main button `#F4B860`, ink `#3B2A1A`, sea teal `#1F8A8A` / `#0F5257`, coral `#F08A5D`. Team colours appear only on team badges and pupil cards. **No purple, no dark glass, no sky-blue chrome.**
5. **All platform colour lives in `css/lantern-platform.css`** (loaded last). **Do not create another theme stylesheet.**
6. **Smart board first:** test at 1920×1080, then laptop (1366×768), then phone (390×844). Buttons are at least 56 px tall, and body text is at least 18 px on the board.
7. The island page must not show its own bottom menus while docked (`html.eaa-docked`). Anything new at the bottom of the island sits above the Dock (bottom ≥ 112 px).

## Season 2 Teaching, Writing & Exam Alignment Rules (set by the teacher 4 Dec 2026)

Apply these rules whenever designing lessons, lesson plans, games, Class Board XP tools, or exams for Grade 3 and Grade 4:

1. **Close the writing gap with a 5-minute daily routine:** Keep the joyful games, listening, reading, and speaking energy, and build a **5-minute "Exit Sentence"** into every lesson (one sentence starter on the board, e.g. `"Yesterday I…"`, `"It is…"`, `"He went to…"`, plus 3–5 unit target words). Reward writing explicitly on the Class Board (e.g. a `✏️ Writing` XP reason) and end games with one short sentence task.
2. **Teach Question Words explicitly (2-minute warm-up):** Regularly drill decoding `What / Where / What happened / Who` by matching each question word to its answer type (`Where? → a place`, `What happened? → a past action`) so pupils answer the actual question instead of copying nearby text.
3. **Repeat 3 core high-leverage routines (protect teacher energy):** Young learners (age 8–9) retain more from repeating stable routines than from constant brand-new formats — anchor every unit around (a) the 5-minute writing finisher, (b) a weekly past-tense mini-game (`went / was / saw / grew / chased`), and (c) 5 key spelling words per unit as a letter-tile game (not a dry test). Also reinforce `"I'm from Türkiye. I'm Turkish."`
4. **Support 3 distinct learner profiles (separate oral ability from paper blocks):**
   - *Oral-strong, paper-blocked pupils*: scaffold with shorter, chunked writing steps and time pacing rather than re-teaching from zero.
   - *New / zero-baseline pupils*: pair with a buddy and picture word-banks for early wins.
   - *Whole-child / cross-subject flags*: flag early to the school counsellor and homeroom teacher rather than carrying support alone.
5. **Test what is taught & fit the 35-minute clock:** Balance future exams around **50% choosing/reading and 50% writing**; keep Grade 3 papers short enough that Page 2 is never left blank from time pressure; use high-contrast pictures that print clearly in black and white; and verify every tested vocabulary word appeared in at least 2–3 lessons beforehand.

## Season 2 Rock Rules for Every Lesson (set by the teacher 6 Dec 2026 — ZERO COMPROMISE)

Every new Grade 3 (Ancient Egypt) and Grade 4 (Wonderland) smartboard lesson MUST obey all **12 Rock Rules** in `.agent/skills/new-lesson/SKILL.md`:
1. **Themed Storybook World + Real Ready 3D Physics Games (ZERO Generic Green Hills, ZERO Fake Tap-a-Chest Quizzes!):**
   - **NEVER** build a generic green island with random buildings dropped on it, **NEVER** paste floating white word rectangles over 3D, and **NEVER** make boring click-a-chest multiple-choice "3D games".
   - Every lesson MUST match its **real unit storybook theme** (**Ancient Egypt** for Grade 3 · **Wonderland** for Grade 4) using bespoke created Pixar/Veo storybook scenes, videos, and characters.
   - For 3D class mini-games inside every lesson, **embed & upgrade our REAL playable 3D physics/action games** (`games/cannon3d/`, `games/bowling3d/`, `games/penalty3d/`, `games/race3d/`, `games/tug3d/`, `games/bomb3d/`, `games/board3d/`, `games/fling3d/`) pre-loaded with the exact lesson vocabulary & grammar — real shooting, bowling, racing, kicking, and tug-of-war physics!
2. **Our 4 Team Monsters + Animated Kid Avatars:** Every lesson stars our 4 team monsters (`Emberwing`, `Aquafind`, `Sparktail`, `Florasprout`) + Mixamo-rigged kid avatars cheering, jumping, and celebrating.
3. **Google Veo Created Videos + Curated YouTube + Offline Fallback:** Open with our **Google Veo** Pixar video (`season2/video/*.mp4` or new Veo clip) + optional 1–2 min curated YouTube clip, always with a high-res JPEG/WebP offline poster fallback.
4. **High-Res Created JPEGs/WebPs:** Every vocabulary card and story scene uses real created Pixar-style 3D JPEG/WebP artwork (no emoji-only placeholders, no hand-coded SVG characters).
5. **Created Sounds, Lyria Music & Neural/Gemini Voices:** Real **Gemini/Lyria music & SFX** + **created neural/Gemini voice MP3s** for prompts/words + polyphonic Web Audio chords for taps (never raw oscillator beeps; browser TTS is emergency fallback only).
6. **Smooth 60fps Movement & Animation Physics:** Always apply our installed motion & 3D skills — `.agent/skills/emil-design-eng/SKILL.md`, `.agent/skills/apple-design/SKILL.md`, `.agent/skills/animate/SKILL.md`, `.agent/skills/animation-performance/SKILL.md`, `.agent/skills/3d-games/SKILL.md`, and `.agent/skills/eaa-3d-game-builder/SKILL.md` — for interruptible springs, purposeful state-change transitions, GPU-composited `transform`/`opacity` motion, damped 3D camera `lerp`, `squashStretch`, `40ms` hitstop, and living idle motion.
7. **Same Opening & Closing Ritual Every Day (35 Min Exact):**
   - **Open:** 15s Veo/Music entrance + **2-min Question Words Sprint** (fixes universal 46–49% D2 gap).
   - **Middle:** Video & Story Hook (6m) → Picture-to-Word & Letter-Tile Spelling (6m) → **1 Flagship 3D Game (7m)** (upgraded ready 3D game or Tripo+Mixamo 3D arena) → **Hands-On + Physical Book Moment (5m)** (`📖 Book p. ___`, 3–4 min physical book check + low-prep tactile daily + 1 printable craft/portfolio per week) → Speaking Showdown (4m).
   - **Close:** **5-min Exit Sentence** (board starter + quiet Word Bank toggle + Bonus 2nd Sentence) + **Lyria Victory Fanfare**.
8. **Auto-Charge Shared Lantern + 1-Tap `✏️ Writing XP`:** Completing blocks automatically charges the **4-Class Shared Lantern**, and the Exit Sentence screen includes a 1-tap **Award `✏️ Writing XP`** action for the Class Board.
9. **Full Pinned Classroom Bar:** Every lesson pins: **Timer**, **4-Team Scoreboard**, **Soundboard SFX** (`🔔 Bell`, `👏 Applause`, `🎺 Fanfare`), **Music toggle**, **Pro Teacher Guide drawer**, and **Fullscreen**.
10. **Lantern Identity & Paul Fey UI Craft (`paulfey.me` reference):** Warm parchment `#FFF9EE` / `#F3E2C0`, gold `#D4A23E` / `#F4B860`, deep ink `#2D2014`, sea teal `#187A7A`. **ZERO raw OS emojis as UI chrome icons** — use a unified `1.8px`–`2px` stroke geometric SVG icon set across all buttons, toolbars, and pills (SVG ban applies only to characters/mascots, never UI icons). Use **calm floating glass pills** with crisp `1px–1.5px` hairlines, subtle top-edge inner highlights (`inset 0 1px 0 rgba(255,255,255,0.7)`), layered shadows, `tabular-nums` for scores/timers, concise labels (no redundant prefixes), and clear visual hierarchy (1 primary action, quiet segmented secondary tools). Buttons ≥ 48–56 px tall on smartboard.
11. **Full-Pack Pro Teacher Lesson Plan Guide:** Principal-ready **Word (`.docx`) + PDF** plan AND in-lesson drawer with exact 35-min timing, `"Teacher Says"` script, Prep box, book pages (`p. ___` if unknown), 3-profile support tips, printable **Exit Slip**, and **Lantern Floor** homework/parent note.
12. **Strict Quality Gate & Privacy:** 100% English on screen, first names only, soft-fail only, zero public blame, zero pupil data in repo. A lesson is ONLY reported ready after live **`1920×1080` & `1366×768` screenshots**, **0 console errors**, **3-flaw self-critique fixed**, **before/after proof**, and **Word+PDF verified**. Never push until the teacher says `"push it"`.


