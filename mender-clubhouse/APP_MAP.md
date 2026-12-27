# Mender Clubhouse — Whole-App Map

> **Root:** `mender-clubhouse/living/` (33 JS modules · 6 HTML entry pages · 12 asset folders · 2,322 voice MP3s · ~46 MB total)  
> **Live Demo URL:** `mender-clubhouse/living/index.html` (no `#CODE` = offline demo; `#CODE` = real pupil cloud purse & saves)  
> **Platform-Wide Map:** [SITE_MAP.md](../SITE_MAP.md)

---

## 1. World & Navigation Map (How a Child Moves Through the App)

```mermaid
flowchart TB
  Street["Snowy Tokyo Street (index.html + street.js)\n20 Windows · Postbox · Cat · Snowman · Lanterns · Roof Bell"]

  Street -->|"Left Cottage (HOME sign)\nPreserves #CODE"| Home["His Home — 3D Boy (home/index.html)\nBedroom ↔ Kitchen · Soft Blanket · Cooking\nVoice & Word-Card English (ears.js)\nSyncs Clubhouse Tee Colour & Sky"]

  Street -->|"Window #9 (My Room)\nor Friends' Lit Windows"| Room["My Room (room.js + mate.js)\nTalking Emberwing · Decorate & Colours\nMagic Window Weather · Saved Word-Blocks Toy"]

  Room -->|"Desk Book"| HW["Homework Book (homework.js)\nGrade 3 Unit 1 & Grade 4 Unit 1\n1. Words (Frost Wipe) · 2. Word Train · 3. Draw & Photo"]
  Room -->|"Old TV"| TV["Friday Story TV (stories.js)\nPaper-Theatre Story"]
  Room -->|"Puzzle Box"| Puzzle["12-Piece Story Puzzle (stories.js)"]

  Street -->|"SHOP Door"| Shop["Winter Shop (shop.js)\n16 Room Toys & Lamps · Coins Purse"]
  Shop -->|"Mirror"| Closet["Avatar Closet (dress.js)\n10 Outfit Categories · Shared Platform Clothes"]
  Shop -->|"Golden Ticket"| Prizes["Real Prizes (dress.js)\nWeekly Prize Requests -> Teacher Shop Queue"]

  Street -->|"MENDER Door"| Hall["Class Hall (hall.js)\nSeason 2 & This Week Lantern Wall (Nicknames Only)\nStairs -> My Room"]
  Hall -->|"Left Door"| Library["Library (hall.js + craft.js)\nStories · Grade 3 & Grade 4 Lesson Books\nMy Books (Arctic & Lantern Homework Links)"]

  Street -->|"MUSEUM Door"| Museum["Museum of Fridge Art (stories.js)\n6 Crayon Drawings · Serious Adult Guide · Tour"]

  Street -->|"GAMES Door"| GamesRoom["5-Booth Games Room (gamesroom.js)\nEmberwing Runs Between 5 Painted Stations"]
  GamesRoom --> G1["1. Goldfish Scoop (games.js)\nListen & Catch"]
  GamesRoom --> G2["2. Crazy Machine (machine.js)\nPhysics Workshop & English Notes"]
  GamesRoom --> G3["3. Monster Cafe (kitchen.html)\nRapier Physics + WebGL Sparktail Puppet"]
  GamesRoom --> G4["4. Word Blocks (blocks-real.html)\n3D Rope, Buoyancy, Axles -> Save Toy to My Room"]
  GamesRoom --> G5["5. Lantern River (games.js)\nSpell Unit Words"]
```

---

## 2. Data, Auth (`#CODE`) & Cloud Sync Architecture

```mermaid
flowchart LR
  URL["URL Hash (#CODE)\nPreserved across Street ↔ Home ↔ Games ↔ Library"] --> Mode{"Has #CODE?"}
  Mode -->|"No (Demo)"| Local["localStorage Only\nZero Network Calls"]
  Mode -->|"Yes (Real Pupil)"| Cloud["cloud.js -> Supabase RPCs\nclub_open · club_buy · club_wear\nclub_ask · club_homework · club_save"]

  Cloud --> Ledger["Supabase Tables\nclub_lines · club_rooms · club_items"]
  Ledger <--> Platform["Main Teacher Platform\njs/club-lines.js · js/store-wallet.js\njs/classroom-store.js · js/pupil-avatars.js"]

  Local --> RoomSave["mender_room / mender_living_v1\nLook, Sky, Toys, Stars, Homework"]
  RoomSave -->|"Syncs Tee Colour & Sky"| HomeSave["home1_<CODE|demo>\n3D Boy Room & Items"]
  RoomSave <-->|"mender_block_toy"| BuildToy["Word Blocks -> O.mybuild in My Room"]
```

---

## 3. All Entry Pages (`*.html`)

| Page | Status | Purpose | Back / Hash Behaviour |
| :--- | :---: | :--- | :--- |
| `living/index.html` | **Active (Main)** | Single-canvas WebGL + 2D FX living painting (Street, Room, Shop, Hall, Library, Museum, Games Room, Homework, Stories) | Preserves `location.search + location.hash` on all outbound launches |
| `living/home/index.html` | **Active (Linked)** | **His Home (3D Boy):** Three.js rigged boy (`boy.glb`) in painted Bedroom & Kitchen controlled by English voice/word cards | `#back` returns to `../index.html` with `search + hash` |
| `living/kitchen.html` | **Active (Wired)** | **Monster Café (Open Kitchen):** Rapier 2D physics food toy + WebGL-deforming Sparktail puppet (`puppet.js`) | `#back` returns to `index.html?at=games` with `hash`, sets `S.dirty=1` |
| `living/blocks-real.html` | **Active (Wired)** | **Word Blocks (Stage 2 Real Physics):** 3D rope/hook, wheels/axles, Archimedes water buoyancy; saves `mender_block_toy` to My Room | `#back` returns to `index.html?at=games` with `hash`, sets `S.dirty=1` |
| `living/cafe.html` | *Unwired on disk* | Alternate 3D Rapier Monster Café with 10-visit structured Q&A and saved menu book | `#back` preserves `search + hash`, sets `S.dirty=1` |
| `living/blocks.html` | *Unwired on disk* | Alternate Word Blocks where all 9 jobs unlock sequentially with simpler physics | `#back` preserves `search + hash`, sets `S.dirty=1` |
| `mender-clubhouse/index.html` & `teacher.html` | *Legacy v1 (Local)* | Earlier 2D Clubhouse prototype & teacher approval mockup (kept untracked locally) | Standalone legacy demo |

---

## 4. Module-by-Module Code Map (`mender-clubhouse/living/`)

### Core Engine, Audio & Cloud
| File | Size | Responsibility |
| :--- | :---: | :--- |
| `living.js` | 44 KB | WebGL depth-parallax shader, camera flights between windows/doors, scene state machine, HUD & button visibility |
| `load.js` | 2 KB | Priority-aware image/script retry loader (`first=true` for active scene backgrounds on flaky school Wi-Fi) |
| `sound.js` | 5 KB | Web Audio music/SFX/voice playback, mute persistence (`mender_sound`), zero robot TTS |
| `things.js` | 6 KB | Pupil state (`LivingThings`), room furniture/toys catalog, demo/code-scoped `localStorage`, unit switcher |
| `cloud.js` | 8 KB | Real-mode Supabase RPC bridge (`club_open`, `club_buy`, `club_wear`, `club_ask`, `club_homework`, `club_save`) |
| `platform.js` | 11 KB | Shared item catalog, pricing, level gates, and avatar look composer bridging Clubhouse ↔ Main Platform |
| `../../js/club-lines.js` | 9 KB | Main platform bridge merging `club_lines` into teacher purse, closet, reward requests, and Undo |

### Clubhouse Worlds & Pedagogy
| File | Size | Responsibility |
| :--- | :---: | :--- |
| `street.js` | 11 KB | Snowy Tokyo street interactions (20 windows, postbox, cat, snowman, musical lanterns, roof bell, `HOME` cottage sign) |
| `room.js` | 31 KB | Pupil's room, furniture/toy placement & undo, wall/blanket/rug colours, Magic Window weather, toy train, `O.mybuild` display |
| `mate.js` | 42 KB | Talking & acting Emberwing inside My Room (English parser with negation, fridge drawing, lamps, toy carrying/throwing) |
| `homework.js` | 25 KB | 3-part Desk Homework (`g3u1` *What does it do?* + `g4u1` *I love reading*): Frost Wipe, Word Train, Sentence + Draw/Photo (Camera + Gallery) |
| `shop.js` | 9 KB | Winter Shop shelves, paper bag flight home, room toy purchases |
| `dress.js` | 14 KB | Avatar Mirror Closet (`2×5` phone tabs, 10 categories) & Golden Ticket Real Prizes |
| `hall.js` | 14 KB | Class Hall, Season 2 & This Week Nickname Lantern Wall (Top 10, zero shaming), Library shelves & external homework links |
| `stories.js` | 27 KB | Museum of Fridge Art (6 drawings + serious guide + tour), Friday TV paper theatre, 12-piece jigsaw puzzle |
| `craft.js` | 18 KB | Japanese paper-craft pop-up book renderer (`Our lessons`, `Stories`, `My books`) |
| `words.js` | 9 KB | Grade 3 & Grade 4 unit vocabulary banks (Units 1–5) + story scripts |

### 5-Booth Games Room & Physics Mini-Worlds
| File(s) | Size | Responsibility |
| :--- | :---: | :--- |
| `gamesroom.js` | 7 KB | Painted 5-booth arcade room where Emberwing walks between stations and shows star progress |
| `games.js` | 15 KB | Solo games: **Goldfish Scoop** (listen & catch) and **Lantern River** (spell words) |
| `machine.js`, `machine-sim.js` | 29 KB | **Crazy Machine:** 5 physics contraption levels built & explained in English |
| `kitchen.js`, `kitchen-words.js`, `puppet.js` | 64 KB | **Monster Café (Wired):** Rapier physics open kitchen + WebGL-deforming Sparktail puppet + plural voice lines |
| `blocks-real.js`, `blocks-phys.js` | 147 KB | **Word Blocks (Wired):** 3D physics rope/hook, wheels/motors, water buoyancy, English description sheet & room toy export |
| `cafe.js`, `cafe-sim.js` | 127 KB | *Alternate unwired* 3D Rapier Monster Café (10 visits + menu book) |
| `blocks.js` | 48 KB | *Alternate unwired* Word Blocks (all 9 jobs sequentially unlockable) |

### 3D Boy ("His Home") — `mender-clubhouse/living/home/`
| File | Size | Responsibility |
| :--- | :---: | :--- |
| `home/home.js` | 86 KB | Three.js bedroom & kitchen scene, cloth blanket heightfield, fridge/pan/sandwich cooking, needs loop, Clubhouse tee & weather sync |
| `home/kid.js` | 19 KB | `boy.glb` skeletal controller, 2-bone leg/arm IK, eye tracking, chewing/talking faces, tee shader tint |
| `home/ears.js` | 14 KB | Natural kid-English voice & word-card parser (negation, social Q&A, multi-clause `and`/`then`/commas, kitchen/bedroom verbs) |
| `home/things.js` | 12 KB | 3D bedroom & kitchen props, bite deformation, fried egg & sandwich stacking |
| `home/rooms.js` | 3 KB | Camera & furniture coordinates for wide (`16:9`) and tall (`9:16` phone) bedroom & kitchen paintings |

---

## 5. Asset & Audio Inventory (`mender-clubhouse/living/`)

| Folder | Files | Size | Contents |
| :--- | :---: | :---: | :--- |
| `voice/` | 1,850 | 26.2 MB | Approved `AvaMultilingualNeural` / `AndrewMultilingualNeural` (`+0Hz`) Clubhouse, Homework, Emberwing & Games voice MP3s |
| `home/voice/` | 472 | 5.4 MB | Approved `AndrewMultilingualNeural` (`h-*.mp3`) & `AvaMultilingualNeural` (`s-*.mp3` / `w-*.mp3`) 3D Boy voice MP3s |
| `home/` (3D + art) | 32 | 2.9 MB | `boy.glb` (1.5 MB), bedroom/kitchen `.webp` paintings, 6 face expressions, food & wool textures |
| `craft/` | 133 | 3.0 MB | Japanese paper-craft unit word cards, story spreads, book covers, Crazy Machine parts |
| `room/` | 64 | 1.7 MB | Separately painted room furniture, toys, colour pots, UI buttons |
| `cafe/` | 47 | 1.7 MB | Monster Café stations, ingredients, Sparktail puppet layers, steam/flame FX |
| `fx/` | 31 | 1.1 MB | Snow, smoke, glow, door overlays, `home_sign.webp` |
| `hw/` | 31 | 0.8 MB | Desk book pages, frost pane, word blocks, Grade 3 Unit 1 art |
| `art/` | 26 | 1.4 MB | Museum drawings, Friday story scenes, window close-up |
| `blocks/` | 24 | 1.0 MB | Word Blocks material textures (`wood`, `metal`, `ice`, `rubber`, `stone`) & scenes |
| `snd/` | 23 | 0.3 MB | Foley SFX (wood steps, crunch, door, bounce, flutter, splash, music notes) |
| `mate/` & `prize/` | 16 | 0.6 MB | Emberwing room poses (`mate/`) & Real Prize illustrations (`prize/`) |

---

## 6. Useful URL Parameters for Testing

| URL | What It Opens |
| :--- | :--- |
| `mender-clubhouse/living/index.html` | Demo Street (offline, zero cloud calls) |
| `mender-clubhouse/living/index.html#CODE` | Real pupil account (shared cloud purse, clothes, homework pay, nickname Lantern Wall) |
| `mender-clubhouse/living/index.html?grade=4` | Demo starting in Grade 4 Unit 1 |
| `mender-clubhouse/living/index.html?rich` | Demo with 300 coins for testing Shop & Closet |
| `mender-clubhouse/living/index.html?week=done` | Demo with all 3 homework parts finished (Magic Window unlocked) |
| `mender-clubhouse/living/index.html?at=games` | Jumps straight to the 5-Booth Games Room |
| `mender-clubhouse/living/home/index.html` | Opens **His Home** (3D Boy Bedroom & Kitchen) directly |
