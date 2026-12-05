/* ═══════════════════════════════════════════════════════════════
   Lantern Island — Round 60m Golden-Hour Island Math (Pure JS)
   island/lantern/js/beach_math.js
   Matches island/lantern/IDENTITY.md & island/lantern/LAYOUT.svg:
   - Small round island (radius 30 m, 60 m across) in teal sea
   - Central grassy hill (radius 15 m) with The Lantern Tree at (0, 0)
   - One loop path at radius 21.5 m (from south pier, east first)
   - Climb path from south-west loop (-8.1, 19.9) up to The Keeper (-3.0, 7.4)
   - Classic script global (window.BeachMath) + CommonJS export
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var ISLAND_RADIUS = 30.0;
  var HILL_RADIUS = 15.0;
  var PATH_RADIUS = 21.5;
  var PATH_HALF_W = 1.65;

  var MIN_X = -32;
  var MAX_X = 32;
  var MIN_Z = -32;
  var MAX_Z = 32;
  var WIDTH = 64;
  var DEPTH = 64;

  var WALK_RADIUS = 28.4; // Safe dry-sand margin inside 30 m shoreline
  var WATER_MARGIN = 1.6;
  var OBSTACLE_MARGIN = 0.42;
  var NEAR_WATER_BAND = 2.6;

  // Canonical landmarks matching LAYOUT.svg (10 SVG px = 1.0 m, center (400,400) = (0,0))
  var TREE_POS = Object.freeze({ x: 0.0, z: 0.0 });
  var START_POS = Object.freeze({ x: 0.0, z: 24.5 });
  var KEEPER_POS = Object.freeze({ x: -3.0, z: 7.4 });
  var PIER_POS = Object.freeze({ x: 0.0, z: 31.2 });
  var PLAZA_POS = Object.freeze({ x: -7.9, z: 24.8 });
  // Backwards-compatible alias pointing to the new Hero Landmark (Lantern Tree)
  var LIGHTHOUSE_POS = TREE_POS;

  // 10 Lantern spots (2 beside the loop path before each stop, exact LAYOUT.svg positions)
  var LANTERN_COORDS = Object.freeze([
    Object.freeze({ id: 'lantern-1',  name: 'South Cove Lantern',    x:   7.4, z:  20.2, rotY: -0.35 }),
    Object.freeze({ id: 'lantern-2',  name: 'Dock Path Lantern',     x:  11.4, z:  18.2, rotY: -0.55 }),
    Object.freeze({ id: 'lantern-3',  name: 'East Tide Lantern',     x:  19.2, z:   9.8, rotY: -1.10 }),
    Object.freeze({ id: 'lantern-4',  name: 'Market Breeze Lantern', x:  21.4, z:   1.9, rotY: -1.50 }),
    Object.freeze({ id: 'lantern-5',  name: 'Coral Bend Lantern',    x:  15.2, z: -15.2, rotY: -2.35 }),
    Object.freeze({ id: 'lantern-6',  name: 'North Pine Lantern',    x:   7.4, z: -20.2, rotY: -2.80 }),
    Object.freeze({ id: 'lantern-7',  name: 'Camp Ridge Lantern',    x: -10.7, z: -18.6, rotY:  2.65 }),
    Object.freeze({ id: 'lantern-8',  name: 'Sunset Slope Lantern',  x: -18.2, z: -11.4, rotY:  2.10 }),
    Object.freeze({ id: 'lantern-9',  name: 'West Shore Lantern',    x: -20.2, z:   7.4, rotY:  1.20 }),
    Object.freeze({ id: 'lantern-10', name: 'Hill Climb Lantern',    x: -15.2, z:  15.2, rotY:  0.75 })
  ]);

  // Balanced, uncluttered obstacles — NEVER on the loop path, pier spur, or hill climb path
  var OBSTACLES = Object.freeze([
    Object.freeze({ x:   0.0, z:   0.0, r: 2.8,  kind: 'lantern-tree' }),
    Object.freeze({ x:  17.5, z:  16.8, r: 1.5,  kind: 'dock-prop' }),
    Object.freeze({ x:  23.6, z:  -7.8, r: 1.7,  kind: 'stall-prop' }),
    Object.freeze({ x:  -1.9, z: -24.5, r: 1.5,  kind: 'camp-prop' }),
    Object.freeze({ x: -24.8, z:  -1.9, r: 1.7,  kind: 'rock' }),
    Object.freeze({ x: -11.5, z:  25.2, r: 1.6,  kind: 'plaza' }),
    Object.freeze({ x:  12.5, z:  -2.5, r: 1.2,  kind: 'rock' }),
    Object.freeze({ x:  -9.8, z:  -9.2, r: 1.3,  kind: 'rock' }),
    Object.freeze({ x:   9.2, z:  10.8, r: 1.1,  kind: 'rock' }),
    Object.freeze({ x: -13.2, z:   4.2, r: 1.1,  kind: 'rock' })
  ]);

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /**
   * Shoreline distance helper: returns positive z-coordinate of southern shoreline for x
   * (kept for compatibility with legacy callers; round island shoreline is r = ISLAND_RADIUS).
   */
  function shorelineZ(x) {
    var ax = Math.abs(x);
    if (ax >= ISLAND_RADIUS) return 0;
    return Math.sqrt(ISLAND_RADIUS * ISLAND_RADIUS - ax * ax);
  }

  /**
   * Distance from (x, z) to the sandstone loop path, south pier spur, or hill climb path.
   */
  function pathDistance(x, z) {
    var r = Math.hypot(x, z);
    // 1. Main circular loop path at radius 21.5 m
    var dLoop = Math.abs(r - PATH_RADIUS);

    // 2. South pier spur: x = 0, z in [21.5, 29.8]
    var pz = clamp(z, PATH_RADIUS, 29.8);
    var dPier = Math.hypot(x, z - pz);

    // 3. Hill climb curve from (-8.1, 19.9) -> (-3.5, 13.7) -> (-3.0, 7.4)
    var dClimb = Infinity;
    var pts = [
      [-8.1, 19.9], [-6.2, 17.0], [-4.5, 14.0], [-3.6, 10.7], [-3.0, 7.4]
    ];
    for (var i = 0; i < pts.length - 1; i++) {
      var ax = pts[i][0], az = pts[i][1];
      var bx = pts[i + 1][0], bz = pts[i + 1][1];
      var vx = bx - ax, vz = bz - az;
      var lenSq = vx * vx + vz * vz;
      var t = lenSq > 0 ? clamp(((x - ax) * vx + (z - az) * vz) / lenSq, 0, 1) : 0;
      var d = Math.hypot(x - (ax + vx * t), z - (az + vz * t));
      if (d < dClimb) dClimb = d;
    }

    return Math.min(dLoop, dPier, dClimb);
  }

  function isOnPath(x, z) {
    return pathDistance(x, z) <= PATH_HALF_W;
  }

  /**
   * Smooth C1-continuous height across the round 60m island:
   * - y = 0 at shoreline r = 30 m
   * - Gentle cream-sand shelf around r = 15..30 m (y ≈ 0..1.4 m)
   * - Soft grassy hill in the centre r < 15 m rising smoothly to y ≈ 4.5 m under Lantern Tree
   * - Smooth seabed slope outside r > 30 m
   */
  function heightAt(x, z) {
    var r = Math.hypot(x, z);
    var dIn = ISLAND_RADIUS - r; // > 0 on island, 0 at shore, < 0 in sea

    if (dIn <= 0) {
      var seaOut = -dIn;
      return -0.14 * seaOut - 0.85 * smoothstep(0, 14, seaOut);
    }

    // Gentle sandy beach rise from shore (r=30 -> r=15)
    var beachRise = 0.085 * dIn + 0.35 * smoothstep(0, 8, dIn);

    // Central grassy hill dome (r < 16.5 m)
    var hillFactor = 1.0 - smoothstep(0, 17.0, r);
    var hillHeight = 2.65 * hillFactor * hillFactor * (3 - 2 * hillFactor);

    // Very subtle organic terrain breath (flattened on path for crisp footing)
    var pathFlat = smoothstep(1.2, 3.2, pathDistance(x, z));
    var micro = pathFlat * (0.12 * Math.sin(x * 0.16) * Math.cos(z * 0.16)) * smoothstep(0, 5, dIn);

    return beachRise + hillHeight + micro;
  }

  /**
   * Bounded smooth teal sea wave elevation strictly inside [-0.18, 0.18].
   */
  function waveAt(x, z, t) {
    var time = typeof t === 'number' ? t : 0;
    var w =
      0.075 * Math.sin(z * 0.45 - time * 1.15 + x * 0.12) +
      0.052 * Math.sin(x * 0.28 + z * 0.32 - time * 0.88) +
      0.030 * Math.cos(x * 0.38 - z * 0.22 + time * 1.42);
    return clamp(w, -0.18, 0.18);
  }

  /**
   * Walkable inside the round island (r <= WALK_RADIUS) and outside every obstacle.
   */
  function isWalkable(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    var r = Math.hypot(x, z);
    if (r > WALK_RADIUS) return false;

    for (var i = 0; i < OBSTACLES.length; i++) {
      var o = OBSTACLES[i];
      var dx = x - o.x;
      var dz = z - o.z;
      var minDist = o.r + OBSTACLE_MARGIN;
      if (dx * dx + dz * dz <= minDist * minDist) {
        return false;
      }
    }
    return true;
  }

  function isNearWater(x, z) {
    return Math.hypot(x, z) >= ISLAND_RADIUS - NEAR_WATER_BAND;
  }

  function clampWalkTarget(fromX, fromZ, toX, toZ) {
    var dx = toX - fromX;
    var dz = toZ - fromZ;
    var dist = Math.hypot(dx, dz);

    if (dist < 1e-5) {
      return { x: fromX, z: fromZ, clamped: !isWalkable(fromX, fromZ) };
    }

    var steps = Math.max(60, Math.ceil(dist / 0.15));
    var lastX = fromX;
    var lastZ = fromZ;

    if (!isWalkable(fromX, fromZ)) {
      if (isWalkable(toX, toZ)) return { x: toX, z: toZ, clamped: false };
      return { x: fromX, z: fromZ, clamped: true };
    }

    for (var i = 1; i <= steps; i++) {
      var frac = i / steps;
      var sx = fromX + dx * frac;
      var sz = fromZ + dz * frac;
      if (isWalkable(sx, sz)) {
        lastX = sx;
        lastZ = sz;
      } else {
        var loX = lastX, loZ = lastZ, hiX = sx, hiZ = sz;
        for (var b = 0; b < 6; b++) {
          var midX = 0.5 * (loX + hiX);
          var midZ = 0.5 * (loZ + hiZ);
          if (isWalkable(midX, midZ)) {
            loX = midX; loZ = midZ;
          } else {
            hiX = midX; hiZ = midZ;
          }
        }
        return { x: loX, z: loZ, clamped: true };
      }
    }

    return { x: toX, z: toZ, clamped: false };
  }

  var BeachMath = {
    ISLAND_RADIUS: ISLAND_RADIUS,
    HILL_RADIUS: HILL_RADIUS,
    PATH_RADIUS: PATH_RADIUS,
    WIDTH: WIDTH,
    DEPTH: DEPTH,
    MIN_X: MIN_X,
    MAX_X: MAX_X,
    MIN_Z: MIN_Z,
    MAX_Z: MAX_Z,
    WALK_MIN_X: -WALK_RADIUS,
    WALK_MAX_X: WALK_RADIUS,
    WALK_MIN_Z: -WALK_RADIUS,
    TREE_POS: TREE_POS,
    START_POS: START_POS,
    KEEPER_POS: KEEPER_POS,
    PIER_POS: PIER_POS,
    PLAZA_POS: PLAZA_POS,
    LIGHTHOUSE_POS: LIGHTHOUSE_POS,
    LANTERN_COORDS: LANTERN_COORDS,
    OBSTACLES: OBSTACLES,
    shorelineZ: shorelineZ,
    pathDistance: pathDistance,
    isOnPath: isOnPath,
    heightAt: heightAt,
    waveAt: waveAt,
    isWalkable: isWalkable,
    isNearWater: isNearWater,
    clampWalkTarget: clampWalkTarget
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BeachMath;
  }
  if (root && typeof root === 'object') {
    root.BeachMath = BeachMath;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
