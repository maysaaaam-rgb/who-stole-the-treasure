/* ============================================================================
   MONSTER & ANIMAL SLINGSHOT 2D (V2 MATTER.JS) — 5 PRO FORTRESSES
   Coordinates: ground surface at y = 0 (positive Y goes UP; engine maps to
   Matter.js Y-down). Slingshot at x = 250. Fortress zone: x = 860 .. 1460.
   Supports: wood, glass, stone, tnt, boulder (round rolling stone),
             imp tiers ('normal' | 'helmet' | 'boss'), and stage wind!
   ============================================================================ */
window.SLING_LEVELS = [
  {
    id: 'timber-outpost',
    name: '1. Timber Outpost',
    meta: 'Wood, Glass, Treasure Chest & Bouncy Mushroom · 3 Imps',
    wind: 0,
    ammo: 6,
    parShots: 3,
    bumpers: [
      { x: 750, y: 26, r: 34 }
    ],
    chests: [
      { x: 1132, y: 26, w: 50, h: 42 }
    ],
    blocks: [
      // Left timber bay
      { x: 960,  y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1080, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1020, y: 122, w: 158, h: 24, mat: 'wood' },
      // Right timber bay
      { x: 1185, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1305, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1245, y: 122, w: 158, h: 24, mat: 'wood' },
      // Center glass loft
      { x: 1068, y: 184, w: 22, h: 100, mat: 'glass' },
      { x: 1197, y: 184, w: 22, h: 100, mat: 'glass' },
      { x: 1132, y: 246, w: 170, h: 22, mat: 'wood' },
      // Decorative top glass spire
      { x: 1132, y: 278, w: 42, h: 42, mat: 'glass' }
    ],
    imps: [
      { x: 1020, y: 28, r: 27, tier: 'normal' },
      { x: 1245, y: 28, r: 27, tier: 'normal' },
      { x: 1132, y: 162, r: 29, tier: 'helmet' }
    ]
  },
  {
    id: 'crystal-conservatory',
    name: '2. Crystal Conservatory',
    meta: 'Bouncy Mushroom + Glass Dome + Boulder · 4 Imps',
    wind: 0,
    ammo: 6,
    parShots: 4,
    bumpers: [
      { x: 760, y: 26, r: 34 }
    ],
    chests: [
      { x: 1110, y: 156, w: 50, h: 42 }
    ],
    blocks: [
      // Base frame
      { x: 930,  y: 56,  w: 26, h: 112, mat: 'stone' },
      { x: 1050, y: 56,  w: 22, h: 112, mat: 'glass' },
      { x: 1170, y: 56,  w: 22, h: 112, mat: 'glass' },
      { x: 1290, y: 56,  w: 26, h: 112, mat: 'stone' },
      { x: 990,  y: 124, w: 152, h: 22, mat: 'glass' },
      { x: 1110, y: 124, w: 124, h: 22, mat: 'wood' },
      { x: 1230, y: 124, w: 152, h: 22, mat: 'glass' },
      // Center TNT
      { x: 1110, y: 28,  w: 54, h: 54, mat: 'tnt' },
      // Glass upper atrium
      { x: 980,  y: 184, w: 22, h: 98, mat: 'glass' },
      { x: 1110, y: 184, w: 22, h: 98, mat: 'glass' },
      { x: 1240, y: 184, w: 22, h: 98, mat: 'glass' },
      { x: 1045, y: 244, w: 154, h: 22, mat: 'glass' },
      { x: 1175, y: 244, w: 154, h: 22, mat: 'glass' },
      // Perched heavy stone boulder on roof!
      { x: 1110, y: 284, r: 28, mat: 'boulder' }
    ],
    imps: [
      { x: 990,  y: 28, r: 26, tier: 'normal' },
      { x: 1230, y: 28, r: 26, tier: 'normal' },
      { x: 1045, y: 162, r: 27, tier: 'normal' },
      { x: 1175, y: 162, r: 27, tier: 'helmet' }
    ]
  },
  {
    id: 'windy-stone-towers',
    name: '3. Windy Stone Towers',
    meta: 'Swinging Wrecking Ball · Wind → · 4 Imps',
    wind: 1.8,
    ammo: 6,
    parShots: 4,
    pendulums: [
      { ax: 1140, ay: 455, len: 165, r: 30 }
    ],
    chests: [
      { x: 1140, y: 84, w: 50, h: 42 }
    ],
    blocks: [
      // Left tower
      { x: 940,  y: 58,  w: 28, h: 116, mat: 'stone' },
      { x: 1060, y: 58,  w: 28, h: 116, mat: 'stone' },
      { x: 1000, y: 128, w: 158, h: 24, mat: 'stone' },
      { x: 952,  y: 192, w: 24, h: 104, mat: 'wood' },
      { x: 1048, y: 192, w: 24, h: 104, mat: 'wood' },
      { x: 1000, y: 256, w: 142, h: 24, mat: 'wood' },
      // Right tower
      { x: 1220, y: 58,  w: 28, h: 116, mat: 'stone' },
      { x: 1340, y: 58,  w: 28, h: 116, mat: 'stone' },
      { x: 1280, y: 128, w: 158, h: 24, mat: 'stone' },
      { x: 1232, y: 192, w: 24, h: 104, mat: 'wood' },
      { x: 1328, y: 192, w: 24, h: 104, mat: 'wood' },
      { x: 1280, y: 256, w: 142, h: 24, mat: 'wood' },
      // Center TNT + sky boulder
      { x: 1140, y: 28,  w: 56, h: 56, mat: 'tnt' },
      { x: 1000, y: 296, r: 26, mat: 'boulder' },
      { x: 1280, y: 296, r: 26, mat: 'boulder' }
    ],
    imps: [
      { x: 1000, y: 28, r: 27, tier: 'helmet' },
      { x: 1000, y: 168, r: 26, tier: 'normal' },
      { x: 1280, y: 28, r: 35, tier: 'boss' },
      { x: 1280, y: 168, r: 26, tier: 'normal' }
    ]
  },
  {
    id: 'tnt-citadel',
    name: '4. TNT Barrel Citadel',
    meta: 'Mushroom Jump + Headwind ← · 5 Imps',
    wind: -2.2,
    ammo: 7,
    parShots: 4,
    bumpers: [
      { x: 755, y: 26, r: 34 }
    ],
    chests: [
      { x: 1095, y: 154, w: 50, h: 42 },
      { x: 1335, y: 154, w: 50, h: 42 }
    ],
    blocks: [
      // Outer bunker shield
      { x: 895,  y: 65,  w: 28, h: 130, mat: 'stone' },
      { x: 965,  y: 28,  w: 54, h: 54, mat: 'tnt' },
      // Triple keep
      { x: 1035, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1155, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1275, y: 55,  w: 24, h: 110, mat: 'wood' },
      { x: 1395, y: 55,  w: 28, h: 110, mat: 'stone' },
      { x: 1095, y: 122, w: 148, h: 24, mat: 'wood' },
      { x: 1215, y: 122, w: 148, h: 24, mat: 'wood' },
      { x: 1335, y: 122, w: 148, h: 24, mat: 'wood' },
      // Upper TNT & glass gallery
      { x: 1215, y: 162, w: 54, h: 54, mat: 'tnt' },
      { x: 1075, y: 184, w: 22, h: 100, mat: 'glass' },
      { x: 1355, y: 184, w: 22, h: 100, mat: 'glass' },
      { x: 1145, y: 246, w: 162, h: 22, mat: 'glass' },
      { x: 1285, y: 246, w: 162, h: 22, mat: 'glass' },
      { x: 1215, y: 286, r: 28, mat: 'boulder' }
    ],
    imps: [
      { x: 1095, y: 28, r: 26, tier: 'normal' },
      { x: 1215, y: 28, r: 26, tier: 'helmet' },
      { x: 1335, y: 28, r: 26, tier: 'normal' },
      { x: 1130, y: 162, r: 26, tier: 'normal' },
      { x: 1300, y: 162, r: 26, tier: 'helmet' }
    ]
  },
  {
    id: 'grand-lantern-castle',
    name: '5. King Imp’s Grand Castle',
    meta: 'BOSS + Wrecking Ball + Mushroom + Wind →',
    wind: 2.5,
    ammo: 8,
    parShots: 5,
    bumpers: [
      { x: 745, y: 26, r: 34 }
    ],
    pendulums: [
      { ax: 1128, ay: 485, len: 150, r: 28 }
    ],
    chests: [
      { x: 980, y: 288, w: 50, h: 42 },
      { x: 1344, y: 164, w: 50, h: 42 }
    ],
    blocks: [
      // Front stone gate
      { x: 920,  y: 60,  w: 28, h: 120, mat: 'stone' },
      { x: 1040, y: 60,  w: 28, h: 120, mat: 'stone' },
      { x: 980,  y: 132, w: 158, h: 24, mat: 'stone' },
      // Center vault
      { x: 1160, y: 60,  w: 24, h: 120, mat: 'wood' },
      { x: 1285, y: 60,  w: 24, h: 120, mat: 'wood' },
      { x: 1222, y: 132, w: 162, h: 24, mat: 'wood' },
      // Rear citadel
      { x: 1400, y: 60,  w: 28, h: 120, mat: 'stone' },
      { x: 1342, y: 132, w: 144, h: 24, mat: 'stone' },
      // Second floor
      { x: 960,  y: 196, w: 22, h: 104, mat: 'glass' },
      { x: 1080, y: 196, w: 22, h: 104, mat: 'glass' },
      { x: 1020, y: 260, w: 152, h: 22, mat: 'wood' },
      { x: 1175, y: 196, w: 24, h: 104, mat: 'wood' },
      { x: 1320, y: 196, w: 24, h: 104, mat: 'wood' },
      { x: 1248, y: 260, w: 180, h: 24, mat: 'stone' },
      // Royal Boss Throne Spire
      { x: 1190, y: 326, w: 22, h: 106, mat: 'glass' },
      { x: 1306, y: 326, w: 22, h: 106, mat: 'glass' },
      { x: 1248, y: 390, w: 152, h: 22, mat: 'wood' },
      // 2 TNT Barrels + Roof Boulder
      { x: 1100, y: 28,  w: 54, h: 54, mat: 'tnt' },
      { x: 1248, y: 170, w: 54, h: 54, mat: 'tnt' },
      { x: 1020, y: 298, r: 27, mat: 'boulder' }
    ],
    imps: [
      { x: 980,  y: 28,  r: 26, tier: 'helmet' },
      { x: 1222, y: 28,  r: 26, tier: 'normal' },
      { x: 1344, y: 28,  r: 26, tier: 'helmet' },
      { x: 1020, y: 172, r: 26, tier: 'normal' },
      { x: 1248, y: 312, r: 39, tier: 'boss' }
    ]
  }
];
