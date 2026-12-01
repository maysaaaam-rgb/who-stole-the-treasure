# Simon Says Upgrade — Report

## 1. What Changed in Each Milestone

### Milestone A — Units 1–5 + MEB Command Banks (`simon-says/data.js` & `js/games-data.js`)
- Replaced the October Units 1–2 command banks with **Units 1–5 + MEB book** commands matching this week's Ship Week plan (`exam-week/data.js`), using book vocabulary in short present-tense classroom actions:
  - **Grade 3 (`SIMON[3]`):** `U1 Inventor's Lab` (9), `U2 Harvest Festival` (9), `U3 Melting Ice` (9), `U4 Museum Robbery` (9), `U5 Time Capsule` (9), `MEB classroom` (12), `Class moves` (10), plus `Chuseok kitchen` (`cook`, 31 commands kept verbatim for `?grade=3&cat=cook`).
  - **Grade 4 (`SIMON[4]`):** `U1 Rabbit Hole` (9), `U2 Secret Burrow` (9), `U3 Old Market` (9), `U4 Big Match` (9), `U5 Sound Studio` (9), `MEB classroom` (12), `Class moves` (10).
- Every new category has **9–12 commands** and **2 Level-3 `"First … Then …"` combo commands**.
- Updated `SIMON[3].sub` and `SIMON[4].sub` to list the new unit names, and updated the Grade 3 & Grade 4 Simon Says library card titles/descriptions in `js/games-data.js` so the library shelf no longer advertises only October topics.
- Updated `?grade=3&cat=cook` topic filtering so opening the Chuseok Kitchen card displays only the `👩‍🍳 Chuseok kitchen` topic chip, while opening normal `?grade=3` selects Units 1–5 + MEB + Class moves by default.

### Milestone B — Pictures & Captain Coral Voices (`simon-says/media/` & `simon-says/index.html`)
- **Pictures (`simon-says/media/cmd/*.webp`):** Created **120** transparent `512×512` `.webp` illustrations (one unique file per command across all 14 Units 1–5 / MEB / Class moves categories, including two-step `[ Action 1 ➜ Action 2 ]` visual cards for all 26 Level-3 `"First … Then …"` combos), in the warm stylized 3D toy/island look with zero text, numbers, logos, or famous characters.
- **Captain Coral Voices (`simon-says/media/voice/*.mp3`):** Created **128** voice files using the exact same warm female voice and pacing as `exam-week/media/voice/*-captain.mp3` (`en-US-EmmaNeural` at `-8%`, 24 kHz mono MP3): all 120 command clips, `"Simon says!"`, all 5 `SIMON_FAKE` leads (`Teacher says`, `Simon asks you to`, `Monkey says`, `Please`, `Simone says`), `"Great listening, crew!"`, and `"Well done!"`.
- **Lazy Loading & Controls (`simon-says/index.html`):** `#icon` loads `c.img` only when that command comes up (falling back to `c.i` emoji when `img` is absent, such as in `cook`). `speakCmd()` and `end()` stream Captain Coral's `.mp3` clips on demand (falling back to browser `speechSynthesis` if absent/unavailable), strictly obeying first-tap autoplay rules, the top-right `🔊` mute button, `🗣️ Voice: ON/OFF`, `⏸ Pause`, and `🏁 Finish`.
- **Media Size:**
  - `simon-says/media/cmd/` (120 `.webp` files): **2.89 MB** (largest single image: `45.1 KB`, all `≤ 60 KB`; `0` preloaded at setup).
  - `simon-says/media/voice/` (128 `.mp3` files): **1.76 MB**.
  - **Total new media:** **4.65 MB** (under the `8 MB` cap).

### Milestone C — `1920×1080` Stage Layout Fix & 3-Flaw Self-Critique Fixes (`simon-says/index.html`)
- Closed the empty vertical band between the `#status` banner (`✅ Simon says: DO IT!` / `🧊 Not Simon! FREEZE!`) and `#scene` (`#simon` + `#bubble`) on `1920×1080`: lifted `#stage` (`padding-top: 5.4vh`), stretched `#bubble` cleanly to fill `#scene` right below `#status`, and enlarged Captain Coral's porthole (`44vh`, up to `480px`) and the command artwork (`29vh`, up to `324px`).
- **Self-critique fixes applied after inspecting initial screenshots:**
  1. *Setup card overflow on `1920×1080`:* With 8 Grade 3 topic chips, `.setupbox` initially showed a scrollbar and clipped `🗣️ Voice: ON` / `▶ Set sail!` at the bottom; tightened `.setupbox` vertical rhythm so the entire setup screen fits cleanly without scrolling.
  2. *Cropped sleeve on `press-the-button.webp` & multi-prop cutouts:* Replaced the corner-cropped arm on `press-the-button.webp` with a full-body 3D child inventor pressing a red button on a brass stand, and re-cut multi-prop quadrants (`clap-birthday-in-winter`, `look-at-the-board`, `shoot-into-the-basket`, `dance-at-the-festival`) so secondary props (cake, snowflakes, whiteboard, hoop, lanterns) stay intact on dark backgrounds.
  3. *Small Level-3 combo figures & emoji in end report:* Rebuilt all 26 `512×512` combo `.webp`s at `90%` frame height for 4-metre smartboard legibility, and rendered mini 3D `.webp` thumbnails in the end-screen `🎯 Practise these again` and `💪 Actions we practised today` lists.

### Files Touched
- `simon-says/data.js`
- `simon-says/index.html`
- `simon-says/REPORT.md`
- `simon-says/media/cmd/*.webp` (120 files)
- `simon-says/media/voice/*.mp3` (128 files)
- `js/games-data.js` (updated `simon-says-grade3` and `simon-says-grade4` titles, descriptions, and topic summaries)

---

## 2. Visual Comparisons & 3-Size Screenshots

- **Before vs After (`1920×1080` Stage — Gap Closed + 3D Art):** `simon-stage-before-after.png`
- **Before vs After (`1920×1080` Setup — Units 1–5 + MEB Topics):** `simon-setup-before-after.png`
- **`1920×1080` Smartboard:** `simon-after-setup-1920x1080.png`, `simon-after-simon-1920x1080.png`, `simon-after-notsimon-1920x1080.png`, `simon-after-combo-1920x1080.png`, `simon-after-end-1920x1080.png`, `simon-cook-setup-1920x1080.png`
- **`1366×768` Laptop:** `simon-after-setup-1366x768.png`, `simon-after-simon-1366x768.png`, `simon-after-notsimon-1366x768.png`, `simon-after-end-1366x768.png`
- **`390×844` Mobile:** `simon-after-setup-390x844.png`, `simon-after-simon-390x844.png`, `simon-after-notsimon-390x844.png`, `simon-after-end-390x844.png`

---

## 3. Full List of New Commands (for Teacher Word Check)

### Grade 3 (Global Readings 2 + MEB Themes 1–2)

**`u1` — U1 Inventor's Lab (9 commands)**
1. `press the button` *(L1)*
2. `test your machine` *(L1)*
3. `look in the mirror` *(L1)*
4. `tidy your desk` *(L1)*
5. `draw a plan on your desk` *(L1)*
6. `think about the problem` *(L2)*
7. `invent a new machine` *(L2)*
8. `First press the button. Then test your machine.` *(L3)*
9. `First tidy your desk. Then look in the mirror.` *(L3)*

**`u2` — U2 Harvest Festival (9 commands)**
1. `pick the apples` *(L1)*
2. `grow like a small plant` *(L1)*
3. `eat the big feast` *(L1)*
4. `dance at the festival` *(L1)*
5. `carry the harvest basket` *(L1)*
6. `put your hands on your heart and be thankful` *(L2)*
7. `wave hello at the harvest festival` *(L2)*
8. `First grow tall. Then pick the apples.` *(L3)*
9. `First dance at the festival. Then eat the feast.` *(L3)*

**`u3` — U3 Melting Ice (9 commands)**
1. `freeze like cold ice` *(L1)*
2. `clean your desk` *(L1)*
3. `look around at nature` *(L1)*
4. `protect nature with your arms` *(L1)*
5. `drive a clean electric car` *(L1)*
6. `step on the thin cracked ice` *(L2)*
7. `change from hard ice into water` *(L2)*
8. `First freeze like ice. Then change into water.` *(L3)*
9. `First clean your desk. Then protect nature.` *(L3)*

**`u4` — U4 Museum Robbery (9 commands)**
1. `walk in the museum` *(L1)*
2. `look at the painting` *(L1)*
3. `point to the painting` *(L1)*
4. `look for the missing painting` *(L1)*
5. `stand tall like a big mountain` *(L1)*
6. `show how he stole the painting` *(L2)*
7. `smile because you found the painting` *(L2)*
8. `First walk in the museum. Then look at the painting.` *(L3)*
9. `First look for the painting. Then cheer because you found it.` *(L3)*

**`u5` — U5 Time Capsule (9 commands)**
1. `open the time capsule` *(L1)*
2. `close the time capsule` *(L1)*
3. `point back to the past` *(L1)*
4. `open your history book` *(L1)*
5. `smile at a happy memory` *(L1)*
6. `Walk back to the past.` *(L2)*
7. `Point and say: I saw a time capsule!` *(L2)*
8. `First open the time capsule. Then smile at a memory.` *(L3)*
9. `First point back to the past. Then close the time capsule.` *(L3)*

**`meb` — MEB classroom (12 commands)**
1. `open your book` *(L1)*
2. `close your book` *(L1)*
3. `look at the board` *(L1)*
4. `raise your hand` *(L1)*
5. `be quiet in the library` *(L1)*
6. `listen to the music` *(L1)*
7. `touch your desk and wave to a classmate` *(L1)*
8. `count to ten for Maths` *(L1)*
9. `wave to the nurse in the office` *(L2)*
10. `clap for a birthday in winter` *(L2)*
11. `First stand up. Then sit down and listen.` *(L3)*
12. `First open your book. Then raise your hand.` *(L3)*

**`move` — Class moves (10 commands)**
1. `stand up` *(L1)*
2. `sit down` *(L1)*
3. `clap your hands` *(L1)*
4. `turn around` *(L1)*
5. `jump two times` *(L1)*
6. `touch your toes` *(L1)*
7. `wave hello` *(L1)*
8. `put your hands up and listen` *(L2)*
9. `First clap your hands. Then be quiet.` *(L3)*
10. `First stand up. Then turn around and sit down.` *(L3)*

*(`cook` — Chuseok kitchen: all 31 existing commands kept unchanged.)*

---

### Grade 4 (Global Readings 3 + MEB Units 1–2)

**`u1` — U1 Rabbit Hole (9 commands)**
1. `hop like the white rabbit` *(L1)*
2. `point to your brain` *(L1)*
3. `yawn because you are sleepy` *(L1)*
4. `look up at the shelves` *(L1)*
5. `take a book from the shelves` *(L1)*
6. `show how Alice fell down` *(L2)*
7. `Run in place and chase the rabbit.` *(L2)*
8. `First yawn like you are sleepy. Then point to your brain.` *(L3)*
9. `First look at the shelves. Then hop like the rabbit.` *(L3)*

**`u2` — U2 Secret Burrow (9 commands)**
1. `fly like a little swallow` *(L1)*
2. `sleep and hibernate like a bear` *(L1)*
3. `stand tall like an evergreen tree` *(L1)*
4. `hug your arms to survive in winter` *(L1)*
5. `close your eyes and hibernate` *(L1)*
6. `show how the swallow paid with a seed` *(L2)*
7. `Show how the plant grew tall.` *(L2)*
8. `First fly like a swallow. Then stand like an evergreen tree.` *(L3)*
9. `First sleep and hibernate. Then wake up and survive.` *(L3)*

**`u3` — U3 Old Market (9 commands)**
1. `walk around the old market` *(L1)*
2. `count your coins` *(L1)*
3. `hold up your paper money` *(L1)*
4. `hold something valuable` *(L1)*
5. `trade with a friend` *(L1)*
6. `barter for food at the market` *(L2)*
7. `carry heavy coins in two hands` *(L2)*
8. `First walk to the market. Then count your coins.` *(L3)*
9. `First show your money. Then trade with a friend.` *(L3)*

**`u4` — U4 Big Match (9 commands)**
1. `run onto the court` *(L1)*
2. `shoot the ball into the basket` *(L1)*
3. `jump up and score` *(L1)*
4. `cheer for your team` *(L1)*
5. `practise bouncing the ball` *(L1)*
6. `stand tall like the team captain` *(L2)*
7. `point to the court like the coach` *(L2)*
8. `First practise on the court. Then shoot into the basket.` *(L3)*
9. `First listen to the coach. Then score for your team.` *(L3)*

**`u5` — U5 Sound Studio (9 commands)**
1. `touch your ear and listen to a sound` *(L1)*
2. `cover your ears for a loud noise` *(L1)*
3. `put a finger on your lips and be quiet` *(L1)*
4. `clap a rhythm` *(L1)*
5. `hum a soft melody` *(L1)*
6. `clap a loud sound` *(L2)*
7. `tap a quiet rhythm on your desk` *(L2)*
8. `First clap a loud rhythm. Then be quiet.` *(L3)*
9. `First hum a melody. Then listen to the sound.` *(L3)*

**`meb` — MEB classroom (12 commands)**
1. `open your book` *(L1)*
2. `close your book` *(L1)*
3. `look at the board` *(L1)*
4. `raise your hand` *(L1)*
5. `point to the window` *(L1)*
6. `point to the door` *(L1)*
7. `Count to forty in tens.` *(L1)*
8. `wave the Turkish flag for Turkey` *(L1)*
9. `Wave and say: Hello from Japan!` *(L2)*
10. `wave hello to a German friend` *(L2)*
11. `First stand up and listen. Then sit down and be quiet.` *(L3)*
12. `First point to the window. Then point to the door.` *(L3)*

**`move` — Class moves (10 commands)**
1. `stand up` *(L1)*
2. `sit down` *(L1)*
3. `clap your hands` *(L1)*
4. `turn around` *(L1)*
5. `jump two times` *(L1)*
6. `touch your toes` *(L1)*
7. `wave hello` *(L1)*
8. `put your hands up and listen` *(L2)*
9. `First clap your hands. Then be quiet.` *(L3)*
10. `First stand up. Then turn around and sit down.` *(L3)*

---

## 4. Through an 8-Year-Old's Eyes

- **First 5 seconds:** The child immediately spots Captain Coral from Ship Week inside a glowing brass ship porthole, hears the big `3 — 2 — 1 — GO!` chord, and sees a giant teal or coral banner (`✅ Simon says: DO IT!` vs `🧊 Not Simon! FREEZE!`) right above a big storybook-style 3D toy character doing the move. Even an A1 learner at the back of the room knows whether to jump in or freeze before finishing the sentence.
- **What makes them say "wow":** Hearing Captain Coral's real voice try to trick them with `"Monkey says…"` or `"Simone says…"` while her badge flips to `🤫`, watching each round light up another golden lantern along the voyage, and seeing two-step `[ Step 1 ➜ Step 2 ]` pictures pop in on Round 9+.
- **What could bore or frustrate them:** If all 7 categories (`67` commands) are left selected at once, the commands jump randomly between units (e.g. from ancient history to basketball to clean desks) instead of staying inside one story world; also, pupils tapped out early in a 20-round game can sit idle unless the teacher taps `🎤 Helper reads` often.

---

## 5. What Still Looks Weak

1. **Captain Coral's porthole portrait is static:** Captain Coral's porthole bounces and glows teal or coral, and her corner badge swaps between `👍` and `🤫`, but her face inside `captain.webp` keeps the same smiling expression on trick rounds rather than switching to a cheeky/shushing expression.
2. **Some inherited Ship Week word cutouts are circular/square vignettes rather than free-standing characters:** A few scene-based word pictures (such as `went-to-the-past.webp`, `chased-the-rabbit.webp`, and `show-how-alice-fell.webp`) come from circular/rounded story vignettes rather than isolated full-body characters, so their silhouettes feel more like story medallions than standalone figures.
3. **Two-clip voice seam (`lead` + `command`):** Because `"Simon says"` / fake leads and the command clip are stored as separate `.mp3` files to stay well under `8 MB`, there is a tiny ~90 ms pause between `"Simon says"` and the command phrase compared with a single continuous studio recording, and the kept-verbatim `Chuseok kitchen` (`cook`) category still uses emoji and browser TTS fallback unless dedicated kitchen media is added later.

---

## 6. Fix Round

- **Updated 7 commands in `simon-says/data.js`** (everything else kept unchanged):
  - **Grade 4:**
    - `"stretch up like a big plant grew"` → `"Show how the plant grew tall."`
    - `"show ten fingers four times for forty"` → `"Count to forty in tens."`
    - `"smile and wave for Japan and Japanese"` → `"Wave and say: Hello from Japan!"`
    - `"run in place like you chased the rabbit"` → `"Run in place and chase the rabbit."`
  - **Grade 3:**
    - `"walk like you went to the past"` → `"Walk back to the past."`
    - `"point like you saw the time capsule"` → `"Point and say: I saw a time capsule!"`
    - `"listen to the Music"` → `"listen to the music"` *(text only; existing `media/voice/listen-to-music.mp3` kept)*
- **Voices (`simon-says/media/voice/`):** Re-recorded the 6 changed spoken clips (`plant-grew-tall.mp3`, `show-forty.mp3`, `wave-japan-japanese.mp3`, `chased-the-rabbit.mp3`, `went-to-the-past.mp3`, `saw-the-time-capsule.mp3`) under the exact same filenames using Captain Coral's voice (`en-US-EmmaNeural` at `-8%`, 24 kHz mono MP3).
- **Pictures (`simon-says/media/cmd/`):**
  - Kept `plant-grew-tall.webp`, `show-forty.webp`, and `chased-the-rabbit.webp` (each already illustrates the updated action clearly).
  - Redrew `wave-japan-japanese.webp` (child waving and greeting with an intact Japanese flag), `went-to-the-past.webp` (child stepping backward toward a glowing hourglass), and `saw-the-time-capsule.webp` (child pointing and speaking beside an open keepsake time capsule) as `512×512` transparent `.webp` cutouts (`≤ 60 KB`, zero text/numbers).
- **Checks:** Verified `node --check simon-says/data.js` and playtested both Grade 3 and Grade 4 in the browser harness across the updated commands with `0` console errors.
