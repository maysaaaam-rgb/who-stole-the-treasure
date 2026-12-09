# SMARTBOARD 2D INTERACTIVE GAME & LESSON ACTIVITY RULESET
*(Mandatory Studio Standard — Set by Teacher 9 Dec 2026)*

Whenever building, refactoring, or styling an interactive classroom activity, lesson screen, or 2D minigame for young ESL learners (Grades 3–4, A1/A1+), strictly enforce these **8 Studio Game UI & Smartboard Architecture Rules** AND the **Zero Pictureless Pages Rule**. NEVER build flat white worksheet slides, developer-style form cards, or text-heavy teacher dashboards.

## 0. ZERO PICTURELESS PAGES OR ACTIVITIES (HARD RULE)
- Every single lesson screen, slide, vocabulary round, sentence round, speaking duel, and 2D game MUST feature real 3D storybook artwork (`.webp` / `.jpg`) — both a rich diegetic world backdrop AND per-round clue/subject pictures.
- Every lesson Hook (Block 1) must include an engaging, kid-friendly YouTube video (or an animated storybook video clip of equal quality) that students can watch on click.

## 1. DIEGETIC GAME WORLD OVER "WHITE BOX WORKSHEETS"
- **Ban Giant White Containers:** Never wrap an activity inside a giant white rounded card with colored borders and dashed boxes. The entire `100vw × 100vh` viewport IS the game stage.
- **Turn Mechanics into Physical Game Objects:**
  - *Word order / syntax* → Train carriages coupling on a canyon Sky Bridge, glowing rune stones slotting into an ancient door, or lily pads crossing a river.
  - *1v1 Speaking / Grammar transformation* → Illuminated arena pedestals, mystery crystal tiles (`steal → ?`) that flip/shatter into gold on reveal, and framed 3D clue portraits.
  - *Categorization / Matching* → Treasure chests, market stalls, potions, or launcher targets.
- **High-Res 3D Storybook Art & Depth:** Use rich, warm 3D-illustrated backdrops (`.webp` / `.jpg`) with atmospheric depth. Ban flat procedural clip-art SVGs.

## 2. ZERO TEACHER CLUTTER ON THE STUDENT STAGE (`👩‍🏫 Guide` Rule)
- **Hide All Adult Stage Directions:** NEVER render teacher scripts, pedagogical notes (`"Teacher: Call 4 volunteers..."`, `"3-Step Script"`), or dense English instructions directly on the kids' screen.
- **Collapsible Guide Drawer:** Tuck all teacher prompts, off-screen movement steps, and keyboard shortcuts inside a small, discrete **`👩‍🏫 Guide`** button in the corner that opens a dismissible glass popover only when tapped.
- **Visual Icon Rules Over Sentences:** Replace long student instruction sentences with 2–3 word visual anchor pills paired with icons (`👑 Capital = FIRST!`, `🛑 Full Stop = LAST!`, `🎤 Speak FIRST!`).

## 3. STRICT `100vh` ZERO-SCROLL SMARTBOARD ERGONOMICS (KID REACH ZONE)
- **Locked 16:9 Viewport:** Every activity fits inside `100vw × 100vh` (`overflow: hidden`) on `1920×1080` and `1366×768`. Zero vertical or horizontal scrolling.
- **3-Zone Vertical Spatial Hierarchy:**
  1. **Top Game HUD (`0%–14%`):** Activity badge, round/shield progress (`#1–#6`), compact visual grammar clue pills, arcade countdown timer (`30s / 45s / 60s / Reset`).
  2. **Main Playable Stage (`15%–82%`):** Place all tappable/draggable tiles in the **lower-middle canvas (`42%–78%`)** so 8–9-year-old students standing at the board can reach every tile.
  3. **Bottom Ergonomic Action Dock (`84%–98%`):** Chunky 3D tactile buttons (`🔊 Hear Clues`, hero primary CTA, `👁️ Hint`, `Next →`).
- **8-Meter Readability:** Target vocabulary/sentence text on tiles uses `clamp(1.6rem, 2.8vw, 2.8rem)` with `font-weight: 800`, high-contrast WCAG AA+, rounded phonics-friendly typography.

## 4. TACTILE "TOY-LIKE" 3D UI MATERIALS (GLOSS, BEVELS & PEDESTALS)
- **3D Beveled Game Tiles & Buttons:** Layered CSS gradients, specular top rim highlights (`inset 0 2px 3px rgba(255,255,255,0.8)`), thick bottom 3D lip shadows (`0 6px 0 <darker-shade>`), active press (`translateY(4px)`).
- **Color-Coded Gem / Elemental Rims:** Sapphire Blue, Emerald Green, Amber Gold, Rose Pink + miniature visual icons above/beside text.
- **Highlight the Mystery / Target Element:** Animated golden pulse aura, floating sparkles, and distinct `?` emblem on transformation/gap-fill tiles (`steal → ?`).

## 5. DUAL-INPUT SMARTBOARD INTERACTION (TAP-TO-ACT + DRAG)
- **Never Rely on Precision Drag Alone:** Always support **2-Tap Swap / Tap-to-Slot** (1st tap lifts tile with glowing bounce; 2nd tap animates smooth swap) IN ADDITION to pointer drag-and-drop.
- **Generous Hitboxes:** Minimum `80px × 80px` with `12px+` gap spacing.

## 6. MANDATORY 60FPS "GAME JUICE" & AUDIO FEEDBACK LOOP
- **Idle State:** Subtle breathing glow, animated voice waveform bars, gentle floating mystery tiles.
- **Tap / Select:** Crisp pop/click audio + `scale(1.06) translateY(-12px)` spring lift + glowing rim.
- **Wrong Attempt (Safe Failure):** Playful cartoon wobble + gentle *boing* SFX + pulse the specific clue pill (`👑` or `🛑`) without auto-spoiling.
- **Win / Reveal Celebration:** Tile flip (`rotateY`) or bridge-lock coupling animation, confetti/sparkle burst, triumphant C-major chord chime, natural TTS reading of the solved sentence, and instant **`⭐ +10 XP`** trigger.

## 7. BUILT-IN SCAFFOLDING & CLASSROOM FLOW CONTROLS
1. **`🔊 Audio / Hear Words`**
2. **`👁️ Progressive Hint`** (scaffolds first, never dumps full answer immediately)
3. **`⏱ Quick Timer Presets`** (`30s`, `45s`, `60s`, `↻ Reset`, urgent pulse in last 5s)
4. **Multi-Student / Squad Ready** (cooperative or `1v1 / 2-Team Split`)

## 8. CLEAN STATE SEPARATION (DATA-DRIVEN ROUNDS)
- Separate engine/UI strictly from lesson content data (`{ id, clueImage, chunks, targetVerb, solvedSentence, hint, audioText }`).
