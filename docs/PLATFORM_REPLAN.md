# Platform Replan: one island, one menu, one look

Decided with the teacher, 29 Nov 2026. This is the map every future change must follow. If a change adds a second way to reach something, or a new colour scheme, it is wrong.

## 1. Why the platform feels lost

The study (29 Nov) found these problems:

1. **Nine ways to reach the same things.** The sidebar, the Class Mode picture rail, the phone tab bar, the header "+ Create" menu, the island buildings, the Today tiles, Board & Book, More, and Search all lead to the same pages, and each one has a *different* list. The Class Mode rail even uses different names ("Store & Podium", "Teacher Hub") from the sidebar ("Shop", "More").
2. **Five worlds.** These were the home island, Practice Island / Harbour Story Quest, Treasure Planet 3D, the Treasure Island chest, and Lantern Island. Nobody can remember which one is for what.
3. **Nine stylesheets stacked on top of each other.** These are school-platform, eaa-theme, style, ui-polish, glass, class-mode, class-mode-pages, tines and bright-platform. Each one repaints the last, so pages mix purple, sky blue, white and dark leftovers.
4. **The island was a door, not a home.** Buildings jumped to old pages, and the island reloaded every time. This was fixed on 29 Nov by `js/island-shell.js`: the island now stays alive, and pages open in front of it.
5. **Leftovers.** These include monster files (monsters are switched off), three shop views (store, closet, monster) besides the real Shop, the "View as Student/Parent" switch (only the teacher uses the platform), and the Cloud Synced pill shouting in the header.

## 2. Who uses it, and where

- **The teacher on the classroom smart board.** This is the main use: give XP, start today's lesson, play a game, open the Smart Board or Magic Book.
- **The teacher on the laptop at home.** Used for planning, reports, settings and the shop prices.
- **Pupils do not use the platform.** They use Lantern Island at home with their codes.

## 3. Two worlds only

| World | For | Where |
|---|---|---|
| **Class Island** | The teacher, in class, on the smart board. This is the platform's home. | `home3d/` inside `index.html` |
| **Lantern Island** | Pupils, at home, for homework. | `island/lantern.html` |

**Retired from every menu** (the files stay, nothing is deleted):
- Practice Island / Harbour Story Quest (`island/index.html`)
- Treasure Planet 3D (`island/planet.html`)
- The Treasure Island chest on the Class Island. It now opens Lantern Island. Treasure Island's content becomes a later Lantern chapter (Lantern IDENTITY §12).

## 4. One menu: the Dock

The same 7 big buttons are always at the bottom of the screen, on the smart board, the laptop and the phone:

| | Button | Opens |
|---|---|---|
| 🏝️ | **Island** | The Class Island (hidden while you are on it) |
| ⭐ | **Give XP** | The Give XP page in front of the island |
| 🏰 | **Today** | Today's lessons + Week Plan |
| 🎮 | **Games** | The Games shelf |
| 🪄 | **Board & Book** | Smart Board, Magic Book, timer, picker, groups, Sleepy Mio, karaoke |
| 🛍️ | **Shop** | The pupil Shop |
| ☰ | **More** | Everything else, in two groups (below) |

**The Dock replaces** the left sidebar, the Class Mode rail, the phone tab bar, and the header "+ Create" menu. They are hidden, not deleted. **"Old layout"** in More brings back the old sidebar for one device if ever needed.

**Top of every page** (one thin parchment bar): `← Island` · page title · class chip · 🔍 Search · 🔒 Lock.

**Island buildings** open the same pages as the Dock (castle → Today, market → Shop, stadium → Games, theatre → Class Board, library tower → Magic Book). The buildings are a second, playful way in, never a different place.

### More, in two groups
- **Planning (laptop at home):** Week Plan, Lesson Plans, Teacher Hub (pupils, XP history, homework), Store settings, Lantern Island (pupils' world), Old lessons.
- **Settings:** School settings, Archived & restore, Backups, Old layout.

## 5. One look: Lantern Island identity everywhere

Taken from `island/lantern/IDENTITY.md`, so the platform and the pupils' world feel like one place:

| Role | Colour |
|---|---|
| Page background | golden-hour sky: pale teal `#BFE3DD` → soft gold `#F7C59F` → peach `#FCD6A8` |
| Cards and panels | parchment `#F3E2C0`, lighter inside `#FFF8E8`, thin gold trim `#C99A3B` |
| Text | ink brown `#3B2A1A`, muted `#7A6248` |
| Main action | gold "wax seal" button `#F4B860`, with a darker lip `#C99A3B` |
| Brand and links | sea teal `#1F8A8A`, deep teal `#0F5257` |
| Accent | coral `#F08A5D` |
| Teams | Pink, Blue, Yellow, Green, used **only** for team badges and pupil cards |

- **Fonts:** Fraunces (storybook serif) for titles, Plus Jakarta Sans for everything else.
- **Smart board first:** buttons are at least 56 px tall, body text is at least 18 px, and pupil names are at least 19 px.
- **No** purple, no dark glass, no sky-blue chrome, and no new stylesheet. All colour lives in `css/lantern-platform.css` (loaded last).

## 6. Phases

**Phase 1 (done 29 Nov, this push)**
- `js/island-shell.js`:
  - Adds the Dock and the one top bar.
  - Every page opens as a sheet in front of the island.
  - Retired views redirect.
  - "Old layout" is a switch saved on this device.
- `home3d`/kit: the island stops drawing while a sheet covers it, so it is faster on the smart board.
- `js/platform-nav.js`:
  - Places = the Dock.
  - More has two groups.
  - The retired worlds are removed from Board & Book, More and Search.
  - Pages use the Lantern palette.
- `css/lantern-platform.css` replaces `bright-platform.css` as the last layer.
- `index.html`:
  - The header Create menu and View-as switch are hidden.
  - The new stylesheet is loaded.

**Phase 2 (Claude, page by page, one page per push)**
1. Class Board.
2. Today.
3. Shop.
4. Games shelf.
5. Teacher Hub.
6. Settings.

Each page is checked on a 1920×1080 smart board and a laptop. After that, the nine old stylesheets are merged into one file, so the platform loads faster.

**Phase 3 (Gemini, art only)** re-paints the Class Island in the Lantern look (golden hour, parchment signs, teal sea) and makes 7 Dock icons. See `LANTERN_CLASS_ISLAND_PROMPT.md`.

**Phase 4.** Connect Lantern Island to the platform: codes, XP, report. This is already on the Lantern plan.

## 7. Rules for every future change
1. A new feature gets **one** home: a Dock button, a More tile, or a tool inside Board & Book. It never gets a new menu.
2. Every page opens as a sheet in front of the island, never as a full-page jump.
3. Only the Lantern palette, and only from `css/lantern-platform.css`.
4. Test on the smart board size (1920×1080) first, then on a laptop and a phone.
5. Retired worlds and views stay retired. If something old is needed, bring its content into Lantern Island or a current page.
