# Mender Clubhouse — Whole-App Map (Clean 4-Door Edition)

> **Root:** `mender-clubhouse/living/` (3 active HTML entry pages · Lean `<2 MB` lazy Street boot · ~43 MB total after removing ~45 MB of legacy prototypes)  
> **Live Demo URL:** `mender-clubhouse/living/index.html` (no `#CODE` = offline demo; `#CODE` = real pupil cloud purse & saves)  
> **Platform-Wide Map:** [SITE_MAP.md](../SITE_MAP.md)

---

## 1. World & Navigation Map (4 Clean Finished Doors — Zero "Soon" Dead Ends)

```mermaid
flowchart TB
  Street["Snowy Tokyo Street (index.html + street.js)\n20 Windows · Postbox · Cat · Snowman · Daily Surprise · Lanterns · Roof Bell"]

  Street -->|"Window #9 (My Room)\nor Friends' Lit Windows"| Room["1. My Room (room.js + mate.js)\nTalking Emberwing · Decorate & Colours\nMagic Window Weather · Saved Bridge Toy"]

  Room -->|"Desk Book"| HW["Homework Book (homework.js)\nGrade 3 & Grade 4 Units\n1. Words (Frost Wipe) · 2. Word Train · 3. Draw & Photo"]
  Room -->|"Old TV"| TV["Friday Story TV (stories.js)\nPaper-Theatre Story (Kept!)"]

  Street -->|"GAMES Door"| GamesRoom["2. Games Room (gamesroom.js)\n2 Real Finished 3D Games — Zero 'Soon' Booths"]
  GamesRoom --> G1["Monster Café (toyk.html + toyk.js)\n3D Florasprout + Tactile Wooden Toy Kitchen"]
  GamesRoom --> G2["Bridge Builder (rug.html + rug.js)\n3D Florasprout + Toy Blocks Bridge on the Rug"]

  Street -->|"SHOP Door"| Shop["3. Winter Shop (shop.js)\n16 Room Toys & Lamps · Coins Purse"]
  Shop -->|"Mirror"| Closet["Avatar Closet (dress.js)\n10 Outfit Categories · Shared Platform Clothes"]
  Shop -->|"Golden Ticket"| Prizes["Real Prizes (dress.js)\nWeekly Prize Requests -> Teacher Shop Queue"]

  Street -->|"MENDER Door"| Hall["4a. Class Hall (hall.js)\nSeason 2 & This Week Lantern Wall (Nicknames Only)\nStairs -> My Room"]
  Hall -->|"Left Door"| Library["Library (hall.js + craft.js)\nStories · Grade 3 & Grade 4 Lesson Books\nDaily Surprise Sticker Book (Zero External-Tab Leaks)"]

  Street -->|"MUSEUM Door"| Museum["4b. Museum of Fridge Art (stories.js + museum-kids.js)\n3 Examples + Approved Pupil Drawings · Funny Guide · Tour"]
```

---

## 2. Data, Auth (`#CODE`) & Cloud Sync Architecture

```mermaid
flowchart LR
  URL["URL Hash (#CODE)\nPreserved across Street ↔ Monster Café ↔ Bridge Builder"] --> Mode{"Has #CODE?"}
  Mode -->|"No (Demo)"| Local["localStorage Only\nZero Network Calls"]
  Mode -->|"Yes (Real Pupil)"| Cloud["cloud.js -> Supabase RPCs\nclub_open · club_buy · club_wear\nclub_ask · club_homework · club_save · club_art_*"]

  Cloud --> Ledger["Supabase Tables\nclub_lines · club_rooms · club_items · club_art"]
  Ledger <--> Platform["Main Teacher Platform\njs/club-lines.js · js/store-wallet.js\njs/classroom-store.js · island/js/club-art.js"]

  Local --> RoomSave["mender_room / mender_living_v1\nLook, Sky, Toys, Stars, Homework"]
  RoomSave <-->|"mender_block_toy"| BuildToy["Bridge Builder -> O.mybuild in My Room"]
```

---

## 3. All Entry Pages (`*.html`)

| Page | Status | Purpose | Back / Hash Behaviour |
| :--- | :---: | :--- | :--- |
| `living/index.html` | **Active (Main)** | Single-canvas WebGL + 2D FX living painting (Street, Room, Friday Story TV, Shop, Hall, Library, Museum, Games Room, Homework) | Preserves `location.search + location.hash` on all outbound launches |
| `living/toyk.html` | **Active (Wired)** | **Monster Café:** Warm painted room + real 3D Florasprout (`blocks/flora.glb`) behind a wooden toy kitchen (`toyk.js` + `toyk/*.webp`) | Returns to `index.html` Games Room via `sessionStorage.mender_go='games'` preserving `search + hash` |
| `living/rug.html` | **Active (Wired)** | **Bridge Builder:** Real 3D Florasprout & painted toy blocks on the bedroom rug (`rug.js` + `rug/*.webp`) | Returns to `index.html` Games Room via `sessionStorage.mender_go='games'` preserving `search + hash` |

---

## 4. Module-by-Module Code Map (`mender-clubhouse/living/`)

### Core Engine, Audio & Cloud
| File | Responsibility |
| :--- | :--- |
| `living.js` | WebGL depth-parallax shader (hoisted `WIN_FLAT`), true lazy per-room texture loading (`<2 MB` Street boot), camera flights, scene state machine, HUD |
| `load.js` | Priority-aware image/script retry loader (`first=true` for active scene backgrounds on flaky school Wi-Fi) |
| `sound.js` | Web Audio music/SFX/voice playback, mute persistence (`mender_sound`), zero robotic browser TTS |
| `things.js` | Pupil state (`LivingThings`), room furniture/toys catalog, demo/code-scoped `localStorage`, unit switcher |
| `cloud.js` | Real-mode Supabase RPC bridge (`club_open`, `club_buy`, `club_wear`, `club_ask`, `club_homework`, `club_save`, `club_art_*`) with 58 KB `keepalive` guard |
| `platform.js` | Shared item catalog, pricing, level gates, and avatar look composer bridging Clubhouse ↔ Main Platform |
| `ears-l2.js` | Transplanted L2 phonetic English voice & phrase parser (preserved from retired `home/` for Homework & Games) |
| `../../js/club-lines.js` | Main platform bridge merging `club_lines` into teacher purse, closet, reward requests, and Undo |

### Clubhouse Worlds & Pedagogy
| File | Responsibility |
| :--- | :--- |
| `street.js` | Snowy Tokyo street interactions (20 windows, postbox, cat, snowman, daily surprise, musical lanterns, roof bell, grounded contact shadows) |
| `room.js` | Pupil's room, furniture/toy placement & undo, lazy wall/blanket/rug colours, Magic Window weather, toy train, Friday Story TV glass, `O.mybuild` |
| `mate.js` & `talk.js` | Talking & acting Emberwing inside My Room (English parser, fridge drawing, lamps, toy carrying) |
| `homework.js` | 3-part Desk Homework (`g3u1`/`g3u2` + `g4u1`/`g4u2`): Frost Wipe, Word Train, Sentence + Draw/Photo + Museum send |
| `shop.js` & `dress.js` | Winter Shop shelves, Avatar Mirror Closet (10 categories), Golden Ticket Real Prizes |
| `hall.js` & `craft.js` | Class Hall, Season 2 & This Week Nickname Lantern Wall (Top 10, zero shaming), Library pop-up books & Daily Surprise sticker album |
| `stories.js` & `museum-kids.js` | Museum of Fridge Art (3 examples + approved pupil drawings + serious funny guide + tour) & Friday Story TV paper theatre |
| `words.js` | Grade 3 & Grade 4 unit vocabulary banks (Units 1–5) + story scripts |

### Games Room & 3D Toy Mini-Worlds
| File(s) | Responsibility |
| :--- | :--- |
| `gamesroom.js` | Clean 2-station Games Room (**Monster Café** + **Bridge Builder**) with zero `"Soon"` placeholders and snappy `480ms` launch |
| `toyk.html`, `toyk.js`, `friend3d.js` | **Monster Café:** 3D Florasprout customer + tactile wooden toy kitchen with cooking, voice & tap controls |
| `rug.html`, `rug.js`, `rug-words.js`, `friend3d.js` | **Bridge Builder:** 3D Florasprout & Rapier wooden blocks on the bedroom rug |

---

## 5. Useful URL Parameters for Testing

| URL | What It Opens |
| :--- | :--- |
| `mender-clubhouse/living/index.html` | Demo Street (offline, zero cloud calls) |
| `mender-clubhouse/living/index.html#CODE` | Real pupil account (shared cloud purse, clothes, homework pay, nickname Lantern Wall) |
| `mender-clubhouse/living/index.html?grade=4` | Demo starting in Grade 4 Unit 1 |
| `mender-clubhouse/living/index.html?rich` | Demo with 300 coins for testing Shop & Closet |
| `mender-clubhouse/living/index.html?week=done` | Demo with all 3 homework parts finished (Magic Window unlocked) |
| `mender-clubhouse/living/index.html?at=games` | Jumps straight to the 2-Game Games Room |
| `mender-clubhouse/living/toyk.html` | Opens **Monster Café** directly |
| `mender-clubhouse/living/rug.html` | Opens **Bridge Builder** directly |
