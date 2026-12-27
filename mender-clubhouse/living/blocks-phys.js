/*
 * BlocksPhys — Headless 3D Rapier physics for Word Blocks (Stage 2: Moving Things).
 * Pure force-based simulation: no DOM, no page globals, no UI text.
 * Runs identically in the browser or in Node.js with Rapier 0.14.0.
 * Zero setTranslation / setRotation / setLinvel / setAngvel on living bodies.
 *
 * Small API:
 *   BlocksPhys.STEP                  // 1 / 120 s fixed physics step
 *   BlocksPhys.GRAVITY               // -19.6 (1 unit = 0.5 m)
 *   BlocksPhys.DEPTH                 // 1.1 block/roof depth along Z
 *   BlocksPhys.WHEEL_HALF_DEPTH      // 0.22 wheel half-thickness along Z
 *   BlocksPhys.SIZE                  // { block, wheel, roof } dimensions [sx, sy]
 *   BlocksPhys.MAT                   // { wood, wooden, metal, ice, rubber, stone } -> { d, f, e, sound, rate }
 *   BlocksPhys.parseSpec(spec)       // -> [size, color, material, kind]
 *   BlocksPhys.dims(spec)            // -> [sx, sy, sz]
 *
 *   const sim = BlocksPhys.create(RAPIER?, opts?)
 *     // RAPIER defaults to globalThis.RAPIER (already initialized via await RAPIER.init()).
 *     // opts: {
 *     //   ground?: boolean | object,
 *     //   bounds?: { minY, maxX, maxZ },
 *     //   onHit?: (hit) => void,
 *     //   onOut?: (b) => void,
 *     //   onWheel?: (wheel, block, attached) => void,
 *     //   onSplash?: (info) => void
 *     // }
 *
 *   sim.world                        // RAPIER.World
 *   sim.time                         // simulated time in seconds
 *   sim.blocks                       // active dynamic block/wheel/roof entries (each wheel has wheel.axle = { block, joint } | null)
 *   sim.grounds                      // static/kinematic ground & wall entries
 *   sim.ropes                        // active or retracting delivery ropes
 *   sim.held                         // active hand state or null
 *   sim.water                        // active water config { level, x, w, waves } or null
 *   sim.monster                      // active monster entry m or null
 *
 *   // Stage 1 calls:
 *   sim.addGround(opts?)             // { x=0, y=-7, z=0, w=30, h=14, d=20, angle=0, friction=0.75, restitution=0.05 }
 *   sim.addSlope(angleRad, opts?)    // tilted ground whose top surface passes through (x=0, y=0, z=0)
 *   sim.addBlock(spec, x, y, z?, rot?)
 *   sim.deliverBlock(spec, x, viewTop, opts?)
 *   sim.grab(b, point?, target?)     // spring-damper hand at exact point touched (max force capped)
 *   sim.moveHand(x, y, z?)           // move unseen hand target; z omitted -> gentle depth-0 guide
 *   sim.release()                    // let go (keeps 100% real velocity; wheel near a block auto-attaches)
 *   sim.turn(dir, b?)                // request +/- 30 deg (dir = +1 | -1) from the torque spring
 *   sim.push(b, force, point?)       // apply continuous force {x,y,z} for one step at point
 *   sim.impulse(b, imp, point?)      // apply impulse {x,y,z} at point
 *   sim.step(n = 1)                  // advance n fixed 1/120 s steps; returns array of impact hits
 *   sim.advance(dt, maxSteps = 6)    // frame accumulator helper (no catch-up); returns { alpha, hits, steps }
 *   sim.pose(bOrM, alpha = 1)        // interpolated { x, y, z, qx, qy, qz, qw } for any block or monster
 *   sim.ropeState(r, alpha = 1)      // interpolated rope & hook endpoints
 *   sim.top()                        // highest top Y of settled/free placed blocks
 *   sim.removeBlock(b)               // remove one block/wheel (detaching axles) and its rope
 *   sim.clear(allGrounds = false)    // remove blocks, ropes, monster (and grounds + water if allGrounds)
 *   sim.destroy()                    // free Rapier world & event queue
 *
 *   // Stage 2 calls (wheels, motor, water, monster):
 *   sim.attachWheel(wheel, block?)   // -> boolean. Finds nearest low side of block (or nearest block if omitted),
 *                                    //    pulls wheel there by spring force for at most 0.4 s (instant if already aligned),
 *                                    //    then creates revolute joint around Z where the bodies really are (zero jerk)
 *                                    //    and sets wheel.axle = { block, joint }.
 *   sim.detachWheel(wheel)           // -> boolean. Removes revolute joint (or cancels pull) and sets wheel.axle = null.
 *                                    //    A strong hand pull on an attached wheel also detaches it.
 *   sim.startMotor(speed = -6, strength = 3)
 *                                    // Powers all wheel revolute axles with a 0.4 s soft start.
 *                                    // With revolute axis +Z (bodyA = block, bodyB = wheel), negative speed (-6)
 *                                    // spins wheels clockwise so the car drives right (+X); positive drives left (-X).
 *   sim.stopMotor()                  // Turns motor off; wheels roll freely with light axle friction.
 *   sim.addWater({ level = 0, x = 0, w = 40, waves = 0.05 })
 *                                    // Adds/replaces water volume (water density = 1.0). Subdivides blocks, wheels,
 *                                    // roofs and the monster into >= 8 volume parts for Archimedes buoyancy + drag.
 *   sim.wet(target)                  // -> 0..1 submerged fraction of any block, wheel, roof or monster.
 *   sim.waterLevel(x?)               // -> current surface Y at world x including waves (or null if no water).
 *   sim.addMonster({ x = 0, y = 0.7, mass = 0.36, jump = 1.0, ropeTop?: number })
 *                                    // -> m with { body, col, state, lean, onBlock, wet, ... }.
 *                                    //    m.state is 'stand' | 'walk' | 'slip' | 'jump' | 'fall' | 'ride' | 'swim'.
 *                                    //    Dynamic upright-balanced capsule (no locked rotations).
 *   sim.walk(dir)                    // dir in -1, 0, 1. Foot push is capped by surface grip (mu * N), with the exact
 *                                    // equal-and-opposite push applied to the block under its feet. Automatically
 *                                    // jumps with a single foot push (kick felt by block) when a step <= jump stops it.
 *   sim.removeMonster()              // Removes active monster body (used when resetting monster to start).
 */
(() => {
  'use strict';

  const STEP = 1 / 120;
  const GRAVITY = -19.6;
  const DEPTH = 1.1;
  const WHEEL_HALF_DEPTH = 0.22;

  const SIZE = {
    block: { small: [0.8, 0.8], big: [1.5, 1.5], long: [3.2, 0.4], tall: [0.8, 2.4] },
    wheel: { small: [0.8, 0.8], big: [1.3, 1.3] },
    roof:  { small: [1.6, 0.8], big: [3.4, 1.3] }
  };

  /* True proportions (§4.2): water = 1.0 */
  const MAT_WOOD   = { key: 'wooden', d: 0.6,  f: 0.5,  e: 0.15, sound: 'click',  rate: 0.82 };
  const MAT_METAL  = { key: 'metal',  d: 7.8,  f: 0.45, e: 0.08, sound: 'bell',   rate: 0.76 };
  const MAT_ICE    = { key: 'ice',    d: 0.92, f: 0.03, e: 0.05, sound: 'crunch', rate: 1.24 };
  const MAT_RUBBER = { key: 'rubber', d: 0.92, f: 1.0,  e: 0.8,  sound: 'bounce', rate: 1.0  };
  const MAT_STONE  = { key: 'stone',  d: 2.5,  f: 0.7,  e: 0.05, sound: 'drum',   rate: 0.7  };

  const MAT = {
    wood: MAT_WOOD,
    wooden: MAT_WOOD,
    metal: MAT_METAL,
    ice: MAT_ICE,
    rubber: MAT_RUBBER,
    stone: MAT_STONE
  };

  const COLORS = ['red', 'blue', 'yellow', 'green'];

  /* Hand & rope physical constants (Stage 1 tuned values preserved) */
  const HAND_K_XY = 550;
  const HAND_A_MAX = 90;       // strongest pull for each unit of mass
  const HAND_K_Z_GENTLE = 46;
  const HAND_C_Z_GENTLE = 11;
  const HAND_F_Z_GENTLE = 58;
  const HAND_F_MAX = 520;      // lifts heaviest big metal block (weight ~378.4), slowly
  const HAND_ANG_K = 18;
  const HAND_ANG_C = 3.2;
  const HAND_TAU_MAX = 28;

  const ROPE_K = 420;          // for each unit of mass: about 0.05 u of stretch for any block
  const ROPE_C = 26;
  const ROPE_REST = 1.15;
  const ROPE_LOWER_TIME = 0.9;
  const ROPE_SLIDE_X = 0.48;

  /* Collision group masks used only to let a pulling-in wheel pass onto its target block's axle */
  const CG_ALL = 0xffffffff;
  const CG_GROUND = 0x0001ffff;
  const CG_BLOCK = 0x0002ffff;
  const CG_MONSTER = 0x0004ffff;
  const CG_TARGET_BLOCK = 0x0010ffff;
  const CG_PULL_WHEEL = (0x0008 << 16) | (0xffff & ~0x0018); // hits ground & normal blocks, skips target block & other pulling wheels

  /* Precomputed 16 equal-volume cell sample coordinates for blocks, wheels, roofs, and 8 for monster */
  const CUBOID_CELLS = [];
  for (const ix of [-0.375, -0.125, 0.125, 0.375]) {
    for (const iy of [-0.25, 0.25]) {
      for (const iz of [-0.25, 0.25]) {
        CUBOID_CELLS.push([ix, iy, iz]);
      }
    }
  }

  const WHEEL_CELLS = [];
  for (let a = 0; a < 8; a++) {
    const th = (a + 0.5) * (Math.PI / 4);
    const cr = (2 / 3) * Math.cos(th);
    const sr = (2 / 3) * Math.sin(th);
    for (const iz of [-0.25, 0.25]) {
      WHEEL_CELLS.push([cr, sr, iz]);
    }
  }

  /* 4 congruent equal-area sub-triangles of (-0.5,-0.5)-(0.5,-0.5)-(0,0.5), split in 2 halves x 2 Z layers = 16 equal cells */
  const ROOF_TRI4 = [
    [-0.25, -1 / 3],
    [ 0.25, -1 / 3],
    [ 0.0,  -1 / 6],
    [ 0.0,   1 / 6]
  ];
  const ROOF_CELLS = [];
  for (const [tx, ty] of ROOF_TRI4) {
    for (const ox of [-0.06, 0.06]) {
      for (const iz of [-0.25, 0.25]) {
        ROOF_CELLS.push([tx + ox, ty, iz]);
      }
    }
  }

  const MONSTER_CELLS = [];
  for (const iy of [-0.72, -0.24, 0.24, 0.72]) {
    for (const ix of [-0.35, 0.35]) {
      MONSTER_CELLS.push([ix, iy]);
    }
  }

  const MONSTER_R = 0.34;
  const MONSTER_HALF_H = 0.36; // total capsule half-height = 0.70
  const MONSTER_CAP_VOL = Math.PI * MONSTER_R * MONSTER_R * (2 * MONSTER_HALF_H) + (4 / 3) * Math.PI * MONSTER_R * MONSTER_R * MONSTER_R;

  function parseSpec(spec) {
    let arr;
    if (Array.isArray(spec)) {
      arr = spec.slice(0, 4);
    } else if (typeof spec === 'string') {
      const parts = spec.trim().toLowerCase().split(/\s+/).filter(w => w !== 'a' && w !== 'an');
      if (parts.length === 4) arr = parts;
      else {
        const kind = parts.find(p => SIZE[p]) || 'block';
        const mat = parts.find(p => MAT[p]) || 'wooden';
        const col = parts.find(p => COLORS.includes(p)) || 'yellow';
        const sz = parts.find(p => SIZE[kind][p] || SIZE.block[p]) || 'small';
        arr = [sz, col, mat, kind];
      }
    } else if (spec && typeof spec === 'object') {
      arr = [spec.size || 'small', spec.color || 'yellow', spec.mat || spec.material || 'wooden', spec.kind || 'block'];
    } else {
      arr = ['small', 'yellow', 'wooden', 'block'];
    }
    const kind = SIZE[arr[3]] ? arr[3] : 'block';
    const size = SIZE[kind][arr[0]] ? arr[0] : 'big';
    const col = COLORS.includes(arr[1]) ? arr[1] : 'yellow';
    const mInfo = MAT[arr[2]] || MAT_WOOD;
    return [size, col, mInfo.key, kind];
  }

  function dims(spec) {
    const w = parseSpec(spec);
    const [sx, sy] = SIZE[w[3]][w[0]];
    const sz = w[3] === 'wheel' ? WHEEL_HALF_DEPTH * 2 : DEPTH;
    return [sx, sy, sz];
  }

  function quatFromZ(a) {
    return { x: 0, y: 0, z: Math.sin(a * 0.5), w: Math.cos(a * 0.5) };
  }

  function normQuat(q) {
    if (!q || typeof q === 'number') return quatFromZ(typeof q === 'number' ? q : 0);
    const n = Math.hypot(q.x || 0, q.y || 0, q.z || 0, q.w ?? 1) || 1;
    return { x: (q.x || 0) / n, y: (q.y || 0) / n, z: (q.z || 0) / n, w: (q.w ?? 1) / n };
  }

  function rotVec(q, v) {
    const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    const vx = v.x, vy = v.y, vz = v.z;
    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);
    return {
      x: vx + qw * tx + (qy * tz - qz * ty),
      y: vy + qw * ty + (qz * tx - qx * tz),
      z: vz + qw * tz + (qx * ty - qy * tx)
    };
  }

  function invRotVec(q, v) {
    return rotVec({ x: -q.x, y: -q.y, z: -q.z, w: q.w }, v);
  }

  function zAngle(q) {
    const qz = q.qz !== undefined ? q.qz : q.z;
    const qw = q.qw !== undefined ? q.qw : q.w;
    const s = qw < 0 ? -1 : 1;
    return 2 * Math.atan2(qz * s, qw * s);
  }

  function nlerpQuat(a, b, t) {
    let bx = b.x, by = b.y, bz = b.z, bw = b.w;
    if (a.x * bx + a.y * by + a.z * bz + a.w * bw < 0) {
      bx = -bx; by = -by; bz = -bz; bw = -bw;
    }
    const u = 1 - t;
    const x = a.x * u + bx * t;
    const y = a.y * u + by * t;
    const z = a.z * u + bz * t;
    const w = a.w * u + bw * t;
    const n = Math.hypot(x, y, z, w) || 1;
    return { x: x / n, y: y / n, z: z / n, w: w / n };
  }

  /* Shortest-path 3D rotation error vector from current quaternion q to target Z angle */
  function rotErrorToZ(q, targetZ, ignoreTwistZ) {
    let qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    if (qw < 0) { qx = -qx; qy = -qy; qz = -qz; qw = -qw; }
    const tz = ignoreTwistZ ? 2 * Math.atan2(qz, qw) : targetZ;
    const st = Math.sin(tz * 0.5), ct = Math.cos(tz * 0.5);
    let ew = ct * qw + st * qz;
    let ex = -ct * qx + st * qy;
    let ey = -st * qx - ct * qy;
    let ez = ignoreTwistZ ? 0 : (st * qw - ct * qz);
    if (ew < 0) { ew = -ew; ex = -ex; ey = -ey; ez = -ez; }
    const sinHalf = Math.hypot(ex, ey, ez);
    if (sinHalf < 1e-5) return { x: 2 * ex, y: 2 * ey, z: 2 * ez };
    const ang = 2 * Math.atan2(sinHalf, Math.max(0, ew));
    const k = ang / sinHalf;
    return { x: ex * k, y: ey * k, z: ez * k };
  }

  /* Effective inverse mass 1/m + (r x n) . I^-1 (r x n) along unit direction n at world offset r from COM */
  function effInvMass(body, r, nx, ny, nz) {
    const invM = body.invMass();
    const pi = body.principalInertia();
    const iAvg = Math.max(1e-4, (pi.x + pi.y + pi.z) / 3);
    const cx = r.y * nz - r.z * ny;
    const cy = r.z * nx - r.x * nz;
    const cz = r.x * ny - r.y * nx;
    return invM + (cx * cx + cy * cy + cz * cz) / iAvg;
  }

  function create(RA, opts = {}) {
    const R = RA || (typeof globalThis !== 'undefined' ? globalThis.RAPIER : null);
    if (!R) throw new Error('BlocksPhys.create requires an initialized RAPIER instance.');

    const world = new R.World({ x: 0, y: GRAVITY, z: 0 });
    world.timestep = STEP;
    world.numSolverIterations = 10;
    if ('numAdditionalFrictionIterations' in world) world.numAdditionalFrictionIterations = 4;

    const eventQueue = new R.EventQueue(true);
    const blocks = [];
    const grounds = [];
    const ropes = [];
    const byCol = new Map();
    const bounds = Object.assign({ minY: -12, maxX: 25, maxZ: 25 }, opts.bounds || {});

    let time = 0;
    let acc = 0;
    let nextId = 1;
    let held = null;
    let autoGround = null;
    let water = null;
    let monster = null;
    let prevContacts = new Map();
    const pairCooldown = new Map();

    const motor = {
      on: false,
      speed: -6,
      strength: 3,
      age: 0,
      rampTime: 0.42
    };

    function copyPose(body) {
      const p = body.translation(), r = body.rotation();
      return { x: p.x, y: p.y, z: p.z, qx: r.x, qy: r.y, qz: r.z, qw: r.w };
    }

    function freeAxleFriction(wheel) {
      const m = wheel && wheel.body && wheel.body.isValid() ? wheel.body.mass() : 0.3;
      const r = (wheel ? wheel.sx : 0.8) * 0.5;
      return 0.032 + 0.28 * m * r * r;
    }

    function configureJointMotor(wheel) {
      if (!wheel || !wheel.axle || !wheel.axle.joint) return;
      const j = wheel.axle.joint;
      if (motor.on) {
        const u = Math.min(1, motor.age / Math.max(1e-4, motor.rampTime));
        const s = u * u * (3 - 2 * u);
        j.configureMotorModel(R.MotorModel.ForceBased); // a real turning force, the same for light and heavy wheels
        j.configureMotorVelocity(motor.speed * s, motor.strength * (0.28 + 0.72 * s));
      } else {
        j.configureMotorModel(R.MotorModel.AccelerationBased);
        j.configureMotorVelocity(0, freeAxleFriction(wheel));
      }
    }

    function refreshPullCollisionGroups() {
      const targetBlocks = new Set();
      for (const b of blocks) {
        if (b._pull && b._pull.block && blocks.includes(b._pull.block)) {
          targetBlocks.add(b._pull.block);
        }
      }
      for (const b of blocks) {
        if (!b.col) continue;
        if (b._pull) {
          b.col.setCollisionGroups(CG_PULL_WHEEL);
        } else if (targetBlocks.has(b)) {
          b.col.setCollisionGroups(CG_TARGET_BLOCK);
        } else {
          b.col.setCollisionGroups(CG_BLOCK);
        }
      }
    }

    function addGround(gOpts = {}) {
      const x = gOpts.x ?? 0;
      const y = gOpts.y ?? -7;
      const z = gOpts.z ?? 0;
      const w = gOpts.w ?? 30;
      const h = gOpts.h ?? 14;
      const d = gOpts.d ?? 20;
      const friction = gOpts.friction ?? 0.75;
      const restitution = gOpts.restitution ?? 0.05;
      const q = normQuat(gOpts.rot !== undefined ? gOpts.rot : (gOpts.angle || 0));
      const rbDesc = (gOpts.kinematic ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.fixed())
        .setTranslation(x, y, z)
        .setRotation(q);
      const body = world.createRigidBody(rbDesc);
      const cDesc = R.ColliderDesc.cuboid(w * 0.5, h * 0.5, d * 0.5)
        .setFriction(friction)
        .setRestitution(restitution)
        .setCollisionGroups(CG_GROUND)
        .setFrictionCombineRule(R.CoefficientCombineRule.Average)
        .setRestitutionCombineRule(R.CoefficientCombineRule.Average);
      const col = world.createCollider(cDesc, body);
      const g = {
        id: 'g' + (nextId++),
        isGround: true,
        mat: gOpts.mat || 'ground',
        friction,
        restitution,
        body,
        col,
        x, y, z, w, h, d
      };
      grounds.push(g);
      byCol.set(col.handle, g);
      return g;
    }

    function addSlope(angleRad, sOpts = {}) {
      if (autoGround && !sOpts.keepGround && sOpts.y === undefined) {
        const idx = grounds.indexOf(autoGround);
        if (idx >= 0) grounds.splice(idx, 1);
        byCol.delete(autoGround.col.handle);
        if (autoGround.body && autoGround.body.isValid()) world.removeRigidBody(autoGround.body);
        autoGround = null;
      }
      const w = sOpts.w ?? 20;
      const h = sOpts.h ?? 2;
      const d = sOpts.d ?? 12;
      const x0 = sOpts.x ?? 0;
      const y0 = sOpts.y ?? 0;
      const z0 = sOpts.z ?? 0;
      const hy = h * 0.5;
      const s = Math.sin(angleRad), c = Math.cos(angleRad);
      const g = addGround({
        x: x0 + hy * s,
        y: y0 - hy * c,
        z: z0,
        w, h, d,
        angle: angleRad,
        friction: sOpts.friction ?? 0.75,
        restitution: sOpts.restitution ?? 0.05
      });
      g.angle = angleRad;
      g.pointAt = (along = 0, halfH = 0) => ({
        x: x0 + along * c - halfH * s,
        y: y0 + along * s + halfH * c,
        z: z0
      });
      return g;
    }

    function addBlock(spec, x = 0, y = 2, z = 0, rot = 0) {
      const w = parseSpec(spec);
      const [sx, sy] = SIZE[w[3]][w[0]];
      const kind = w[3];
      const m = MAT[w[2]] || MAT_WOOD;
      const q = normQuat(rot);

      const rbDesc = R.RigidBodyDesc.dynamic()
        .setTranslation(x, y, z)
        .setRotation(q)
        .setLinearDamping(0.01)
        .setAngularDamping(0.03)
        .setCanSleep(true)
        .setCcdEnabled(true);
      const body = world.createRigidBody(rbDesc);

      let cd;
      let sz = DEPTH;
      if (kind === 'wheel') {
        sz = WHEEL_HALF_DEPTH * 2;
        cd = R.ColliderDesc.cylinder(WHEEL_HALF_DEPTH, sx * 0.5)
          .setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 });
      } else if (kind === 'roof') {
        const pts = new Float32Array([-1, 1].flatMap(zs => [
          -sx * 0.5, -sy * 0.5, zs * DEPTH * 0.5,
           sx * 0.5, -sy * 0.5, zs * DEPTH * 0.5,
           0,         sy * 0.5, zs * DEPTH * 0.5
        ]));
        cd = R.ColliderDesc.convexHull(pts);
      } else {
        cd = R.ColliderDesc.cuboid(sx * 0.5, sy * 0.5, DEPTH * 0.5);
      }

      cd.setDensity(m.d)
        .setFriction(m.f)
        .setRestitution(m.e)
        .setCollisionGroups(CG_BLOCK)
        .setFrictionCombineRule(m.key === 'ice' ? R.CoefficientCombineRule.Min : R.CoefficientCombineRule.Average)
        .setRestitutionCombineRule(m.key === 'rubber' ? R.CoefficientCombineRule.Max : R.CoefficientCombineRule.Average)
        .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
        .setContactForceEventThreshold(0.5);

      const col = world.createCollider(cd, body);
      const pose0 = copyPose(body);
      const b = {
        id: nextId++,
        w,
        size: w[0],
        color: w[1],
        mat: m.key,
        matInfo: m,
        kind,
        sx,
        sy,
        sz,
        body,
        col,
        axle: null,
        _pull: null,
        _detachTime: -9,
        _detachBlock: null,
        hanging: false,
        rope: null,
        customTurn: false,
        targetAngle: zAngle(q),
        turnTimer: 0,
        wet: 0,
        _prevWet: 0,
        born: time,
        prev: pose0,
        curr: Object.assign({}, pose0),
        _preV: { x: 0, y: 0, z: 0 },
        _preW: { x: 0, y: 0, z: 0 }
      };
      blocks.push(b);
      byCol.set(col.handle, b);
      return b;
    }

    function deliverBlock(spec, x = 0, viewTop = 6.4, dOpts = {}) {
      const w = parseSpec(spec);
      const [sx, sy] = SIZE[w[3]][w[0]];
      const topY = w[3] === 'wheel' ? sx * 0.5 : sy * 0.5;
      const restLen = dOpts.restLen ?? ROPE_REST;
      const slideDir = dOpts.slideDir ?? (x > 0.2 ? 1 : x < -0.2 ? -1 : ((nextId % 2) ? 1 : -1));
      const slideX = (dOpts.slide ?? ROPE_SLIDE_X) * slideDir;
      const parkY = viewTop + (dOpts.parkOffset ?? 0.35);
      const startY = viewTop + sy + restLen + 0.55;
      const startX = x + slideX;
      const blockY = startY - restLen - topY;

      const b = addBlock(w, startX, blockY, 0, 0);
      b.hanging = true;
      const r = {
        id: 'r' + b.id,
        block: b,
        target: b,
        localTop: { x: 0, y: topY, z: 0 },
        startX,
        startY,
        parkX: x,
        parkY,
        restLen,
        age: 0,
        lowerTime: dOpts.lowerTime ?? ROPE_LOWER_TIME,
        autoReleaseAt: dOpts.autoReleaseAt ?? 0,
        attached: true,
        retracting: false,
        viewTop,
        prevA: { x: startX, y: startY, z: 0 },
        currA: { x: startX, y: startY, z: 0 },
        prevH: { x: startX, y: blockY + topY, z: 0 },
        currH: { x: startX, y: blockY + topY, z: 0 }
      };
      b.rope = r;
      ropes.push(r);
      return b;
    }

    function detachRope(target) {
      if (!target || !target.rope) return;
      const r = target.rope;
      target.rope = null;
      target.hanging = false;
      r.block = null;
      r.target = null;
      r.attached = false;
      r.retracting = true;
    }

    /* ---- Wheels, Axles & Revolute Motors (§4.5) ---- */

    function findLowSideTarget(wheel, q) {
      const pq = q.body.translation();
      const qq = q.body.rotation();
      const pw = wheel.body.translation();
      const lw = invRotVec(qq, { x: pw.x - pq.x, y: pw.y - pq.y, z: pw.z - pq.z });
      const hx = q.sx * 0.5;
      const hy = q.sy * 0.5;

      /* Pick whichever of the 4 local faces points most downward in world Y */
      const dirs = [
        { nx: 0, ny: -1, horiz: true, sign: -1 },
        { nx: 0, ny:  1, horiz: true, sign:  1 },
        { nx: -1, ny: 0, horiz: false, sign: -1 },
        { nx:  1, ny: 0, horiz: false, sign:  1 }
      ];
      let bestDir = dirs[0], minWorldY = 2;
      for (const d of dirs) {
        const wy = rotVec(qq, { x: d.nx, y: d.ny, z: 0 }).y;
        if (wy < minWorldY) { minWorldY = wy; bestDir = d; }
      }

      let tx, ty;
      if (bestDir.horiz) {
        const margin = Math.min(0.22, hx * 0.35);
        tx = Math.max(-hx + margin, Math.min(hx - margin, lw.x));
        ty = bestDir.sign * hy;
        /* Keep two wheels on the same block from overlapping on the exact same axle point */
        for (const o of blocks) {
          if (o === wheel || o.kind !== 'wheel') continue;
          const oBlock = (o.axle && o.axle.block) || (o._pull && o._pull.block);
          if (oBlock !== q) continue;
          const ol = o.axle ? o.axle.localAnchor : o._pull.localTarget;
          if (!ol) continue;
          const minSep = (wheel.sx + o.sx) * 0.48;
          if (Math.abs(tx - ol.x) < minSep && hx * 2 >= minSep + margin * 2) {
            const dir = tx >= ol.x ? 1 : -1;
            let cand = ol.x + dir * minSep;
            if (cand > hx - margin || cand < -hx + margin) cand = ol.x - dir * minSep;
            tx = Math.max(-hx + margin, Math.min(hx - margin, cand));
          }
        }
      } else {
        const margin = Math.min(0.22, hy * 0.35);
        tx = bestDir.sign * hx;
        ty = Math.max(-hy + margin, Math.min(hy - margin, lw.y));
      }

      const localTarget = { x: tx, y: ty, z: 0 };
      const relW = rotVec(qq, localTarget);
      const worldTarget = { x: pq.x + relW.x, y: pq.y + relW.y, z: pq.z + relW.z };
      const dist = Math.hypot(pw.x - worldTarget.x, pw.y - worldTarget.y, pw.z - worldTarget.z);
      const boxDist = Math.hypot(Math.max(0, Math.abs(lw.x) - hx), Math.max(0, Math.abs(lw.y) - hy));
      const dzBox = Math.max(0, Math.abs(lw.z) - (q.sz * 0.5 + wheel.sz));
      return { localTarget, worldTarget, dist, boxDist, dzBox };
    }

    function lockWheelJoint(wheel, block) {
      if (!wheel || !block || !blocks.includes(wheel) || !blocks.includes(block)) return false;
      wheel._pull = null;
      refreshPullCollisionGroups();

      const pb = block.body.translation();
      const qb = block.body.rotation();
      const pw = wheel.body.translation();
      /* Anchors match the real positions where the bodies really are, so nothing jerks */
      const realLocalAnchor = invRotVec(qb, {
        x: pw.x - pb.x,
        y: pw.y - pb.y,
        z: pw.z - pb.z
      });
      const jd = R.JointData.revolute(
        realLocalAnchor,
        { x: 0, y: 0, z: 0 },
        { x: 0, y: 0, z: 1 }
      );
      const joint = world.createImpulseJoint(jd, block.body, wheel.body, true);
      joint.setContactsEnabled(false);
      wheel.axle = { block, joint, localAnchor: realLocalAnchor };
      /* A car has wheels on both sides (we see the front ones), so it cannot fall over sideways. Forwards and backwards it is free. */
      block.body.setEnabledRotations(false, false, true, true); // the axle keeps the wheel straight; locking both breaks the joint
      configureJointMotor(wheel);
      block.body.wakeUp();
      wheel.body.wakeUp();
      if (opts.onWheel) opts.onWheel(wheel, block, true);
      return true;
    }

    function detachWheel(wheel) {
      if (!wheel) return false;
      let changed = false;
      let prevBlock = null;
      if (wheel._pull) {
        prevBlock = wheel._pull.block;
        wheel._pull = null;
        refreshPullCollisionGroups();
        changed = true;
      }
      if (wheel.axle) {
        prevBlock = wheel.axle.block;
        const j = wheel.axle.joint;
        wheel.axle = null;
        if (j) {
          try { world.removeImpulseJoint(j, true); } catch (e) {}
        }
        changed = true;
      }
      if (changed) {
        for (const b of [wheel, prevBlock]) if (b && b.body && b.body.isValid() && !blocks.some(o => o !== wheel && o.axle && (o.axle.block === b || o === b))) b.body.setEnabledRotations(true, true, true, true);
        if (wheel.body && wheel.body.isValid()) wheel.body.wakeUp();
        if (prevBlock && prevBlock.body && prevBlock.body.isValid()) prevBlock.body.wakeUp();
        if (opts.onWheel) opts.onWheel(wheel, prevBlock, false);
      }
      return changed;
    }

    function attachWheel(wheel, targetBlock) {
      if (!wheel || !blocks.includes(wheel) || wheel.kind !== 'wheel' || wheel.hanging) return false;
      if (wheel.axle) {
        if (!targetBlock || wheel.axle.block === targetBlock) return false;
        detachWheel(wheel);
      }
      if (wheel._pull) detachWheel(wheel);
      detachRope(wheel);

      let chosen = null;
      let chosenInfo = null;

      if (targetBlock) {
        if (!blocks.includes(targetBlock) || targetBlock === wheel || targetBlock.kind === 'wheel' || targetBlock.hanging) {
          return false;
        }
        const info = findLowSideTarget(wheel, targetBlock);
        const maxReach = wheel.sx + Math.max(targetBlock.sx, targetBlock.sy) + 2.2;
        if (info.boxDist > maxReach || info.dzBox > 2.5) return false;
        chosen = targetBlock;
        chosenInfo = info;
      } else {
        const recentDetach = (time - wheel._detachTime) < 0.35 ? wheel._detachBlock : null;
        let bestScore = Infinity;
        for (const q of blocks) {
          if (q === wheel || q.kind !== 'block' || q.hanging) continue;
          if (q === recentDetach) continue;
          const info = findLowSideTarget(wheel, q);
          const reach = wheel.sx * 0.72 + 0.45;
          if (info.boxDist <= reach && info.dzBox <= 1.25) {
            const score = info.boxDist * 0.7 + info.dist * 0.3;
            if (score < bestScore) {
              bestScore = score;
              chosen = q;
              chosenInfo = info;
            }
          }
        }
      }

      if (!chosen || !chosenInfo) return false;

      /* If already aligned at the low-side axle point, lock the revolute joint immediately */
      if (chosenInfo.dist <= 0.055) {
        return lockWheelJoint(wheel, chosen);
      }

      /* Otherwise pull smoothly by spring force for at most 0.4 s, then lock where it really is */
      wheel._pull = {
        block: chosen,
        localTarget: chosenInfo.localTarget,
        age: 0,
        maxTime: 0.4
      };
      refreshPullCollisionGroups();
      wheel.body.wakeUp();
      chosen.body.wakeUp();
      return true;
    }

    function stepWheelPulls() {
      for (const w of blocks) {
        const pull = w._pull;
        if (!pull) continue;
        const q = pull.block;
        if (!q || !blocks.includes(q) || q.hanging || w.hanging) {
          w._pull = null;
          refreshPullCollisionGroups();
          continue;
        }

        pull.age += STEP;
        const pb = q.body.translation();
        const qb = q.body.rotation();
        const comb = q.body.worldCom();
        const vb = q.body.linvel();
        const wb = q.body.angvel();

        const relT = rotVec(qb, pull.localTarget);
        const ptB = { x: pb.x + relT.x, y: pb.y + relT.y, z: pb.z + relT.z };
        const pw = w.body.translation();
        const vw = w.body.linvel();

        const rB = { x: ptB.x - comb.x, y: ptB.y - comb.y, z: ptB.z - comb.z };
        const vPtB = {
          x: vb.x + (wb.y * rB.z - wb.z * rB.y),
          y: vb.y + (wb.z * rB.x - wb.x * rB.z),
          z: vb.z + (wb.x * rB.y - wb.y * rB.x)
        };

        const dx = ptB.x - pw.x;
        const dy = ptB.y - pw.y;
        const dz = ptB.z - pw.z;
        const dist = Math.hypot(dx, dy, dz);
        const dvx = vPtB.x - vw.x;
        const dvy = vPtB.y - vw.y;
        const dvz = vPtB.z - vw.z;
        const relSpd = Math.hypot(dvx, dvy, dvz);

        if ((dist <= 0.035 && relSpd < 0.55) || pull.age >= pull.maxTime) {
          lockWheelJoint(w, q);
          continue;
        }

        /* Equal and opposite spring-damper attraction between wheel center and block low-side target */
        const mB = q.body.mass();
        const mW = w.body.mass();
        const kPull = 420 + mB * 95;
        const cPull = 2 * 0.9 * Math.sqrt(kPull * Math.max(0.2, Math.min(mW, mB)));
        const kPairX = w.body.invMass() + effInvMass(q.body, rB, 1, 0, 0);
        const kPairY = w.body.invMass() + effInvMass(q.body, rB, 0, 1, 0);
        const kPairZ = w.body.invMass() + effInvMass(q.body, rB, 0, 0, 1);

        let fx = (kPull * dx + cPull * dvx) / (1 + STEP * kPairX * (cPull + STEP * kPull));
        let fy = (kPull * dy + cPull * dvy) / (1 + STEP * kPairY * (cPull + STEP * kPull));
        let fz = (kPull * dz + cPull * dvz) / (1 + STEP * kPairZ * (cPull + STEP * kPull));

        const fMax = 70 + mB * 17;
        const fMag = Math.hypot(fx, fy, fz);
        if (fMag > fMax) {
          const s = fMax / fMag;
          fx *= s; fy *= s; fz *= s;
        }

        w.body.applyImpulse({ x: fx * STEP, y: fy * STEP, z: fz * STEP }, true);
        q.body.applyImpulseAtPoint({ x: -fx * STEP, y: -fy * STEP, z: -fz * STEP }, ptB, true);

        /* Align wheel upright to the Z rotation plane as it seats onto the axle */
        applyTorqueSpring(w, zAngle(qb), 28 + mW * 12, 4.5 + mW * 2, 42, true);
      }
    }

    function startMotor(speed = -6, strength = 3) {
      motor.on = true;
      motor.speed = speed;
      /* A heavy car gets a stronger motor: enough to pull its own weight over a small bump, not enough to flip it */
      let load = 0, wheels = 0, rad = 0.4;
      for (const b of blocks) { if (b.kind === 'wheel' && b.axle) { wheels++; rad = Math.max(rad, b.sx * 0.5); } if (!b.hanging && Math.abs(b.body.linvel().y) < 3) load += b.kind === 'wheel' && !b.axle ? 0 : b.body.mass(); }
      motor.strength = wheels ? (opts.pull || 0.4) * load * 9.81 * Math.min(1, 2 / wheels) / Math.max(1, Math.abs(speed)) : Math.max(0, strength);
      motor.age = 0;
      for (const b of blocks) {
        if (b.kind === 'wheel' && b.axle) {
          configureJointMotor(b);
          b.body.wakeUp();
          if (b.axle.block && b.axle.block.body) b.axle.block.body.wakeUp();
        }
      }
    }

    function stopMotor() {
      motor.on = false;
      motor.age = 0;
      for (const b of blocks) {
        if (b.kind === 'wheel' && b.axle) {
          configureJointMotor(b);
          b.body.wakeUp();
          if (b.axle.block && b.axle.block.body) b.axle.block.body.wakeUp();
        }
      }
    }

    function stepMotor() {
      if (!motor.on) return;
      let anyAxle = false;
      for (const b of blocks) {
        if (b.kind === 'wheel' && b.axle && b.axle.joint) {
          anyAxle = true;
          break;
        }
      }
      if (!anyAxle) return;
      const wasRamping = motor.age < motor.rampTime;
      if (wasRamping) {
        motor.age = Math.min(motor.rampTime, motor.age + STEP);
        for (const b of blocks) {
          if (b.kind === 'wheel' && b.axle && b.axle.joint) {
            configureJointMotor(b);
            b.body.wakeUp();
          }
        }
      }
    }

    /* ---- Hand & Rope (Stage 1 preserved + strong pull wheel detach) ---- */

    function grab(b, point, target) {
      if (!b || !blocks.includes(b)) return null;
      detachRope(b);
      if (b._pull) detachWheel(b);
      b.turnTimer = 0;
      const p = b.body.translation();
      const q = b.body.rotation();
      const defaultPt = { x: p.x, y: p.y + b.sy * 0.22, z: p.z };
      const wp = point ? { x: point.x ?? p.x, y: point.y ?? p.y, z: point.z ?? p.z } : defaultPt;
      const local = invRotVec(q, { x: wp.x - p.x, y: wp.y - p.y, z: wp.z - p.z });
      const curA = zAngle(q);
      const snapStep = b.customTurn ? (Math.PI / 6) : (Math.PI / 2);
      const tgtA = Math.round(curA / snapStep) * snapStep;
      b.targetAngle = tgtA;

      const tx = target && target.x !== undefined ? target.x : wp.x;
      const ty = target && target.y !== undefined ? target.y : wp.y;
      const explicitZ = !!(target && target.z !== undefined);
      const tz = explicitZ ? target.z : 0;

      b.body.wakeUp();
      held = {
        b,
        local,
        to: { x: tx, y: ty, z: tz },
        vel: { x: 0, y: 0, z: 0 },
        explicitZ,
        movedThisStep: false,
        targetAngle: tgtA,
        pullTimer: 0
      };
      return held;
    }

    function moveHand(x, y, z) {
      if (!held) return;
      const prevX = held.to.x, prevY = held.to.y, prevZ = held.to.z;
      const hasZ = z !== undefined && z !== null;
      const nz = hasZ ? z : 0;
      const dx = x - prevX, dy = y - prevY, dz = nz - prevZ;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 0.75) {
        const vx = Math.max(-22, Math.min(22, dx / STEP));
        const vy = Math.max(-22, Math.min(22, dy / STEP));
        const vz = Math.max(-22, Math.min(22, dz / STEP));
        held.vel.x += (vx - held.vel.x) * 0.35;
        held.vel.y += (vy - held.vel.y) * 0.35;
        held.vel.z += (vz - held.vel.z) * 0.35;
      } else {
        held.vel.x = 0;
        held.vel.y = 0;
        held.vel.z = 0;
      }
      held.to.x = x;
      held.to.y = y;
      held.to.z = nz;
      if (hasZ) held.explicitZ = true;
      held.movedThisStep = true;
      held.b.body.wakeUp();
    }

    function release() {
      if (!held) return null;
      const b = held.b;
      b.turnTimer = 0;
      held = null;
      /* Letting a wheel go near a block tries to attach by itself */
      if (b.kind === 'wheel' && !b.axle && !b._pull) {
        attachWheel(b);
      }
      return b;
    }

    function turn(dir, targetBlock) {
      const b = targetBlock || (held && held.b) || null;
      if (!b || !blocks.includes(b)) return false;
      const d = dir >= 0 ? 1 : -1;
      const curA = zAngle(b.body.rotation());
      const base = (held && held.b === b)
        ? held.targetAngle
        : (b.turnTimer > 0 ? b.targetAngle : Math.round(curA / (Math.PI / 6)) * (Math.PI / 6));
      const nextA = base + d * (Math.PI / 6);
      b.targetAngle = nextA;
      b.customTurn = true;
      b.body.wakeUp();
      if (held && held.b === b) {
        held.targetAngle = nextA;
      } else {
        b.turnTimer = 0.55;
      }
      return true;
    }

    function applyTorqueSpring(b, targetA, kAng, cAng, tauMax, ignoreTwistZ) {
      const body = b.body;
      const q = body.rotation();
      const w = body.angvel();
      const err = rotErrorToZ(q, targetA, ignoreTwistZ);
      const pi = body.principalInertia();
      const ix = Math.max(0.004, pi.x), iy = Math.max(0.004, pi.y), iz = Math.max(0.004, pi.z);
      const iPlanar = Math.max(0.004, (ix + iy) * 0.5);
      const dxy = 1 + STEP * (1 / iPlanar) * (cAng + STEP * kAng);
      const dz = 1 + STEP * (1 / iz) * (cAng + STEP * kAng);

      let tx = (kAng * err.x - cAng * w.x) / dxy;
      let ty = (kAng * err.y - cAng * w.y) / dxy;
      let tz = ignoreTwistZ ? 0 : ((kAng * err.z - cAng * w.z) / dz);

      const mag = Math.hypot(tx, ty, tz);
      if (mag > tauMax) {
        const s = tauMax / mag;
        tx *= s; ty *= s; tz *= s;
      }
      if (mag > 1e-5) {
        body.applyTorqueImpulse({ x: tx * STEP, y: ty * STEP, z: tz * STEP }, true);
      }
    }

    function stepHand() {
      if (!held) return;
      const b = held.b;
      if (!blocks.includes(b)) { held = null; return; }
      const body = b.body;
      const p = body.translation();
      const q = body.rotation();
      const com = body.worldCom();
      const v = body.linvel();
      const w = body.angvel();

      const rel = rotVec(q, held.local);
      const pg = { x: p.x + rel.x, y: p.y + rel.y, z: p.z + rel.z };
      const rCom = { x: pg.x - com.x, y: pg.y - com.y, z: pg.z - com.z };
      const vg = {
        x: v.x + (w.y * rCom.z - w.z * rCom.y),
        y: v.y + (w.z * rCom.x - w.x * rCom.z),
        z: v.z + (w.x * rCom.y - w.y * rCom.x)
      };

      const kEffX = effInvMass(body, rCom, 1, 0, 0);
      const kEffY = effInvMass(body, rCom, 0, 1, 0);
      const kEffZ = effInvMass(body, rCom, 0, 0, 1);

      /* The hand is steady with light things and loses the fight with heavy ones.
         A light thing never gets the full strength, so wood cannot push metal away. */
      const mHand = body.mass();
      const handC = 2 * (0.95 - 0.35 * Math.min(1, mHand / 20)) * Math.sqrt(HAND_K_XY * mHand);
      const handF = Math.min(HAND_F_MAX, mHand * HAND_A_MAX);
      const denX = 1 + STEP * kEffX * (handC + STEP * HAND_K_XY);
      const denY = 1 + STEP * kEffY * (handC + STEP * HAND_K_XY);

      let fx = (HAND_K_XY * (held.to.x - pg.x) + handC * (held.vel.x - vg.x)) / denX;
      let fy = (HAND_K_XY * (held.to.y - pg.y) + handC * (held.vel.y - vg.y)) / denY;
      let fz;
      if (held.explicitZ) {
        const denZ = 1 + STEP * kEffZ * (handC + STEP * HAND_K_XY);
        fz = (HAND_K_XY * (held.to.z - pg.z) + handC * (held.vel.z - vg.z)) / denZ;
      } else {
        /* Gentle spring pulling held block toward building line z = 0 */
        const denZ = 1 + STEP * body.invMass() * (HAND_C_Z_GENTLE + STEP * HAND_K_Z_GENTLE);
        fz = (-HAND_K_Z_GENTLE * com.z - HAND_C_Z_GENTLE * v.z) / denZ;
        fz = Math.max(-HAND_F_Z_GENTLE, Math.min(HAND_F_Z_GENTLE, fz));
      }

      /* A quick strong hand pull on an attached wheel pops it off the axle */
      if (b.kind === 'wheel' && b.axle) {
        const stretch = Math.hypot(held.to.x - pg.x, held.to.y - pg.y);
        const rawPull = Math.hypot(fx, fy);
        if (stretch > 0.85 || (stretch > 0.5 && rawPull > handF * 0.7)) {
          held.pullTimer += STEP;
          if (stretch > 0.9 || held.pullTimer >= 0.055) {
            const oldBlock = b.axle.block;
            detachWheel(b);
            b._detachTime = time;
            b._detachBlock = oldBlock;
            held.pullTimer = 0;
          }
        } else {
          held.pullTimer = Math.max(0, held.pullTimer - STEP * 2);
        }
      }

      const fMag = Math.hypot(fx, fy, held.explicitZ ? fz : 0);
      if (fMag > handF) {
        const s = handF / fMag;
        fx *= s;
        fy *= s;
        if (held.explicitZ) fz *= s;
      }

      body.applyImpulseAtPoint({ x: fx * STEP, y: fy * STEP, z: (held.explicitZ ? fz : 0) * STEP }, pg, true);
      if (!held.explicitZ && Math.abs(fz) > 1e-4) {
        body.applyImpulse({ x: 0, y: 0, z: fz * STEP }, true);
      }

      const ignoreWheelZ = b.kind === 'wheel' && (!b.customTurn || !!b.axle);
      applyTorqueSpring(b, held.targetAngle, HAND_ANG_K + mHand * 9, HAND_ANG_C + mHand * 2.4, HAND_TAU_MAX + mHand * 9, ignoreWheelZ);

      if (!held.movedThisStep) {
        held.vel.x *= 0.72;
        held.vel.y *= 0.72;
        held.vel.z *= 0.72;
      }
      held.movedThisStep = false;
    }

    function stepRopes() {
      for (let i = ropes.length - 1; i >= 0; i--) {
        const r = ropes[i];
        r.prevA.x = r.currA.x; r.prevA.y = r.currA.y; r.prevA.z = r.currA.z;
        r.prevH.x = r.currH.x; r.prevH.y = r.currH.y; r.prevH.z = r.currH.z;
        r.age += STEP;

        const tgt = r.target || r.block;
        const alive = tgt && (tgt === monster ? (monster && monster.body && monster.body.isValid()) : blocks.includes(tgt));

        if (r.attached && alive && r.autoReleaseAt > 0 && r.age >= r.autoReleaseAt) {
          detachRope(tgt);
          continue;
        }

        if (r.attached && alive) {
          const u = Math.min(1, r.age / Math.max(1e-4, r.lowerTime));
          const s = u * u * (3 - 2 * u);
          const ds = (u < 1 ? 6 * u * (1 - u) / Math.max(1e-4, r.lowerTime) : 0);
          const ax = r.startX + (r.parkX - r.startX) * s;
          const ay = r.startY + (r.parkY - r.startY) * s;
          const avx = (r.parkX - r.startX) * ds;
          const avy = (r.parkY - r.startY) * ds;
          r.currA.x = ax; r.currA.y = ay; r.currA.z = 0;

          const body = tgt.body;
          const p = body.translation();
          const q = body.rotation();
          const com = body.worldCom();
          const v = body.linvel();
          const w = body.angvel();

          const relTop = rotVec(q, r.localTop);
          const hx = p.x + relTop.x, hy = p.y + relTop.y, hz = p.z + relTop.z;
          r.currH.x = hx; r.currH.y = hy; r.currH.z = hz;

          const dx = ax - hx, dy = ay - hy, dz = -hz;
          const dist = Math.hypot(dx, dy, dz);
          if (dist > r.restLen && dist > 1e-5) {
            const nx = dx / dist, ny = dy / dist, nz = dz / dist;
            const rCom = { x: hx - com.x, y: hy - com.y, z: hz - com.z };
            const vhx = v.x + (w.y * rCom.z - w.z * rCom.y);
            const vhy = v.y + (w.z * rCom.x - w.x * rCom.z);
            const vhz = v.z + (w.x * rCom.y - w.y * rCom.x);
            const relRadV = (avx - vhx) * nx + (avy - vhy) * ny + (-vhz) * nz;
            const mR = body.mass(), ropeK = ROPE_K * mR, ropeC = ROPE_C * mR; // a rope is stiff: it holds, it does not bounce
            const kEff = effInvMass(body, rCom, nx, ny, nz);
            const den = 1 + STEP * kEff * (ropeC + STEP * ropeK);
            const tension = Math.max(0, (ropeK * (dist - r.restLen) + ropeC * relRadV) / den);
            if (tension > 0) {
              body.applyImpulseAtPoint(
                { x: nx * tension * STEP, y: ny * tension * STEP, z: nz * tension * STEP },
                { x: hx, y: hy, z: hz },
                true
              );
            }
          }
          /* Gentle swivel alignment keeps the hook facing the building plane while allowing free swing */
          if ((tgt.turnTimer || 0) <= 0) {
            const m = body.mass();
            const cSwiv = 0.08 * Math.sqrt(m);
            body.applyImpulse({ x: -v.x * 0.35 * m * STEP, y: 0, z: (-com.z * 3.2 - v.z * 1.4) * m * STEP }, false);
            body.applyTorqueImpulse({ x: -w.x * cSwiv * STEP, y: -w.y * cSwiv * STEP, z: 0 }, false);
          }
        } else {
          r.attached = false;
          r.retracting = true;
          r.currH.x += (r.currA.x - r.currH.x) * Math.min(1, STEP * 10);
          r.currH.y += 10.5 * STEP;
          r.currH.z *= 0.88;
          r.currA.y += 6.5 * STEP;
          if (r.currH.y > r.viewTop + 2.6) {
            ropes.splice(i, 1);
          }
        }
      }
    }

    function stepTurns() {
      for (const b of blocks) {
        if (b.turnTimer > 0 && (!held || held.b !== b)) {
          b.turnTimer = Math.max(0, b.turnTimer - STEP);
          const m = b.body.mass();
          const kAng = b.hanging ? 42 : (48 + m * 24);
          const cAng = b.hanging ? 7 : (7.5 + m * 3.6);
          const tauMax = b.hanging ? 85 : Math.min(400, 44 + m * 30);
          applyTorqueSpring(b, b.targetAngle, kAng, cAng, tauMax, false);
        }
      }
    }

    /* ---- Water: Archimedes Buoyancy by >= 8 Volume Parts & Quadratic Drag (§4.7) ---- */

    function waterLevel(wx = 0) {
      if (!water) return null;
      const halfW = water.w * 0.5;
      if (wx < water.x - halfW || wx > water.x + halfW) return null;
      if (!water.waves) return water.level;
      return water.level + water.waves * (
        Math.sin(time * 1.85 + wx * 0.65) * 0.72 +
        Math.sin(time * 2.95 - wx * 1.15) * 0.28
      );
    }

    function addWater(wOpts = {}) {
      const wavesOpt = wOpts.waves;
      const wavesAmp = wavesOpt === undefined ? 0.05 : (wavesOpt === true ? 0.06 : (wavesOpt === false ? 0 : +wavesOpt || 0));
      water = {
        level: wOpts.level ?? 0,
        x: wOpts.x ?? 0,
        w: wOpts.w ?? 40,
        waves: wavesAmp,
        drift: wOpts.drift ?? 0
      };
      for (const b of blocks) {
        if (b.body && b.body.isValid()) b.body.wakeUp();
      }
      if (monster && monster.body && monster.body.isValid()) monster.body.wakeUp();
      return water;
    }

    function removeWater() {
      water = null;
      for (const b of blocks) b.wet = b._prevWet = 0;
      if (monster) monster.wet = monster._prevWet = 0;
    }

    function computeBodyWet(target, applyForces) {
      if (!water || !target || !target.body || !target.body.isValid()) return 0;
      const isMonster = target === monster || target.isMonster;
      if (!isMonster && target.hanging) return 0;

      const body = target.body;
      const p = body.translation();
      const q = body.rotation();
      const halfW = water.w * 0.5;
      const maxExt = isMonster ? 1.0 : Math.max(target.sx, target.sy, target.sz);
      if (p.x + maxExt < water.x - halfW || p.x - maxExt > water.x + halfW) return 0;
      if (p.y - maxExt > water.level + water.waves + 0.2) return 0;

      const com = applyForces ? body.worldCom() : null;
      const v = applyForces ? body.linvel() : null;
      const w = applyForces ? body.angvel() : null;
      const mass = body.mass();
      /* Exact collider volume so rho_water = 1.0 gives exact 0.60 submergence for wood and 0.92 for ice */
      const totalVol = isMonster ? (mass / 0.68) : (mass / target.matInfo.d);
      const areaRef = Math.pow(Math.max(1e-3, totalVol), 2 / 3);

      let wetSum = 0;
      if (isMonster) {
        const n = MONSTER_CELLS.length;
        const cellVol = totalVol / n;
        const fullH = (MONSTER_HALF_H + MONSTER_R);
        const spanY = Math.max(0.16, (fullH * 2) / 4);
        for (let i = 0; i < n; i++) {
          const [ix, iy] = MONSTER_CELLS[i];
          const rel = rotVec(q, { x: ix * MONSTER_R, y: iy * fullH, z: 0 });
          const cx = p.x + rel.x, cy = p.y + rel.y, cz = p.z + rel.z;
          const surf = waterLevel(cx);
          if (surf === null) continue;
          const u = Math.max(0, Math.min(1, (surf - cy) / spanY + 0.5));
          if (u <= 0) continue;
          wetSum += u / n;
          if (applyForces) {
            const rCom = { x: cx - com.x, y: cy - com.y, z: cz - com.z };
            const vcx = v.x + (w.y * rCom.z - w.z * rCom.y) - water.drift;
            const vcy = v.y + (w.z * rCom.x - w.x * rCom.z);
            const vcz = v.z + (w.x * rCom.y - w.y * rCom.x);
            const spd = Math.hypot(vcx, vcy, vcz);
            const share = u / n;
            const maxDrag = (mass * share * 0.62) / STEP;
            const dragC = Math.min(maxDrag, share * (4.2 * totalVol + 4.8 * areaRef * spd));
            const fBuoy = u * cellVol * (-GRAVITY);
            const fx = -dragC * vcx;
            const fy = fBuoy - dragC * vcy;
            const fz = -dragC * vcz;
            body.applyImpulseAtPoint({ x: fx * STEP, y: fy * STEP, z: fz * STEP }, { x: cx, y: cy, z: cz }, true);
          }
        }
        return +wetSum.toFixed(4);
      }

      const cells = target.kind === 'wheel' ? WHEEL_CELLS : (target.kind === 'roof' ? ROOF_CELLS : CUBOID_CELLS);
      const n = cells.length; // 16 parts
      const cellVol = totalVol / n;

      /* Projected vertical thickness of one cell along world Y for exact partial-immersion draft */
      let cellSpanY;
      if (target.kind === 'wheel') {
        const Rw = target.sx * 0.5;
        const axisZ = rotVec(q, { x: 0, y: 0, z: 1 });
        const sinTilt = Math.sqrt(Math.max(0, 1 - axisZ.y * axisZ.y));
        cellSpanY = Math.max(0.12, Rw * 0.55 * sinTilt + target.sz * 0.5 * Math.abs(axisZ.y));
      } else {
        const dx = target.sx * (target.kind === 'roof' ? 0.25 : 0.25);
        const dy = target.sy * 0.5;
        const dz = target.sz * 0.5;
        cellSpanY = Math.max(0.08,
          Math.abs(rotVec(q, { x: dx, y: 0, z: 0 }).y) +
          Math.abs(rotVec(q, { x: 0, y: dy, z: 0 }).y) +
          Math.abs(rotVec(q, { x: 0, y: 0, z: dz }).y)
        );
      }

      const scaleX = target.kind === 'wheel' ? (target.sx * 0.5) : target.sx;
      const scaleY = target.kind === 'wheel' ? (target.sx * 0.5) : target.sy;
      const scaleZ = target.sz;

      for (let i = 0; i < n; i++) {
        const c = cells[i];
        const rel = rotVec(q, { x: c[0] * scaleX, y: c[1] * scaleY, z: c[2] * scaleZ });
        const cx = p.x + rel.x, cy = p.y + rel.y, cz = p.z + rel.z;
        const surf = waterLevel(cx);
        if (surf === null) continue;
        const u = Math.max(0, Math.min(1, (surf - cy) / cellSpanY + 0.5));
        if (u <= 0) continue;
        wetSum += u / n;

        if (applyForces) {
          const rCom = { x: cx - com.x, y: cy - com.y, z: cz - com.z };
          const vcx = v.x + (w.y * rCom.z - w.z * rCom.y) - water.drift;
          const vcy = v.y + (w.z * rCom.x - w.x * rCom.z);
          const vcz = v.z + (w.x * rCom.y - w.y * rCom.x);
          const spd = Math.hypot(vcx, vcy, vcz);
          const share = u / n;
          const maxDrag = (mass * share * 0.62) / STEP;
          const dragC = Math.min(maxDrag, share * (3.4 * totalVol + 4.0 * areaRef * spd));
          const fBuoy = u * cellVol * (-GRAVITY);
          const fx = -dragC * vcx;
          const fy = fBuoy - dragC * vcy;
          const fz = -dragC * vcz;
          const wake = water.waves > 0 || spd > 0.015;
          body.applyImpulseAtPoint({ x: fx * STEP, y: fy * STEP, z: fz * STEP }, { x: cx, y: cy, z: cz }, wake);
        }
      }

      return +wetSum.toFixed(4);
    }

    function wet(target) {
      if (!target || !water) return 0;
      return computeBodyWet(target, false);
    }

    function stepWater() {
      if (!water) return;
      for (const b of blocks) {
        if (b.hanging) { b.wet = b._prevWet = 0; continue; }
        const vyPre = b.body.linvel().y;
        const wNow = computeBodyWet(b, true);
        if (b._prevWet < 0.04 && wNow >= 0.07 && vyPre < -0.75) {
          const p = b.body.translation();
          const surf = waterLevel(p.x) ?? water.level;
          if (opts.onSplash) {
            opts.onSplash({
              target: b,
              x: p.x,
              y: surf,
              z: p.z,
              speed: -vyPre,
              mass: b.body.mass(),
              intensity: Math.min(1, (-vyPre * Math.cbrt(b.body.mass())) / 8.5)
            });
          }
        }
        b._prevWet = b.wet;
        b.wet = wNow;
      }

      if (monster && monster.body && monster.body.isValid()) {
        const vyPre = monster.body.linvel().y;
        const wNow = computeBodyWet(monster, true);
        if (monster._prevWet < 0.04 && wNow >= 0.08 && vyPre < -0.75) {
          const p = monster.body.translation();
          const surf = waterLevel(p.x) ?? water.level;
          if (opts.onSplash) {
            opts.onSplash({
              target: monster,
              x: p.x,
              y: surf,
              z: p.z,
              speed: -vyPre,
              mass: monster.body.mass(),
              intensity: Math.min(1, (-vyPre * Math.cbrt(monster.body.mass())) / 6.5)
            });
          }
        }
        /* Gentle upward swim paddle when submerged so a monster in water swims up to the top and bobs */
        if (wNow > 0.58 && !monster.hanging) {
          const vy = monster.body.linvel().y;
          if (vy < 1.3) {
            const paddle = monster.mass * 8.5 * Math.min(1, (wNow - 0.52) * 2.5);
            monster.body.applyImpulse({ x: 0, y: paddle * STEP, z: 0 }, true);
          }
        }
        monster._prevWet = monster.wet;
        monster.wet = wNow;
      }
    }

    /* ---- Monster: Dynamic Upright Capsule, Grip-Limited Foot Push & Step Jump (§4.6) ---- */

    function removeMonster() {
      if (!monster) return;
      if (monster.rope) {
        const rIdx = ropes.indexOf(monster.rope);
        if (rIdx >= 0) ropes.splice(rIdx, 1);
        monster.rope = null;
      }
      if (monster.col) byCol.delete(monster.col.handle);
      if (monster.body && monster.body.isValid()) world.removeRigidBody(monster.body);
      monster = null;
    }

    function addMonster(mOpts = {}) {
      removeMonster();
      const x = mOpts.x ?? 0;
      const targetY = mOpts.y ?? 0.72;
      const z = mOpts.z ?? 0;
      const mass = Math.max(0.08, mOpts.mass ?? 0.36);
      const jump = mOpts.jump ?? 1.0;

      const hasRope = mOpts.ropeTop !== undefined;
      const restLen = mOpts.restLen ?? 1.12;
      const topLocalY = MONSTER_HALF_H + MONSTER_R;
      const parkY = targetY + topLocalY + restLen;
      const startY = hasRope ? Math.max(parkY + 2.2, mOpts.ropeTop + 0.35) : 0;
      const spawnY = hasRope ? (startY - restLen - topLocalY) : targetY;

      const rbDesc = R.RigidBodyDesc.dynamic()
        .setTranslation(x, spawnY, z)
        .setLinearDamping(0.02)
        .setAngularDamping(0.06)
        .setCanSleep(false)
        .setCcdEnabled(true);
      const body = world.createRigidBody(rbDesc);

      const density = mass / MONSTER_CAP_VOL;
      /* Zero collider friction: all horizontal traction is applied through the grip-limited foot contact
         force (+F on monster, -F on support block at foot point), so loose planks slide back cleanly */
      const cd = R.ColliderDesc.capsule(MONSTER_HALF_H, MONSTER_R)
        .setDensity(density)
        .setFriction(0)
        .setRestitution(0.02)
        .setCollisionGroups(CG_MONSTER)
        .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
        .setContactForceEventThreshold(0.5);
      const col = world.createCollider(cd, body);
      const pose0 = copyPose(body);

      const m = {
        id: 'm' + (nextId++),
        isMonster: true,
        mat: 'rubber',
        matInfo: MAT_RUBBER,
        size: 'small',
        sx: MONSTER_R * 2,
        sy: (MONSTER_HALF_H + MONSTER_R) * 2,
        sz: MONSTER_R * 2,
        mass,
        jump,
        body,
        col,
        state: 'stand',
        lean: 0,
        onBlock: null,
        walkDir: 0,
        wet: 0,
        _prevWet: 0,
        slipTime: 0,
        stuckTime: 0,
        jumps: 0,
        jumpCooldown: 0,
        squash: 0,
        stepPhase: 0,
        hanging: false,
        rope: null,
        prev: pose0,
        curr: Object.assign({}, pose0),
        _preV: { x: 0, y: 0, z: 0 },
        _preW: { x: 0, y: 0, z: 0 },
        _wasGrounded: false
      };
      monster = m;
      byCol.set(col.handle, m);

      /* Optional gentle rope-hook lowering (e.g. lowering onto a boat out on the lake) */
      if (hasRope) {
        m.hanging = true;
        const r = {
          id: 'rm' + m.id,
          block: null,
          target: m,
          localTop: { x: 0, y: topLocalY, z: 0 },
          startX: x,
          startY,
          parkX: x,
          parkY,
          restLen,
          age: 0,
          lowerTime: mOpts.lowerTime ?? 0.82,
          autoReleaseAt: mOpts.releaseTime ?? 0.9,
          attached: true,
          retracting: false,
          viewTop: mOpts.ropeTop,
          prevA: { x, y: startY, z: 0 },
          currA: { x, y: startY, z: 0 },
          prevH: { x, y: spawnY + topLocalY, z: 0 },
          currH: { x, y: spawnY + topLocalY, z: 0 }
        };
        m.rope = r;
        ropes.push(r);
      }

      return m;
    }

    function walk(dir = 0) {
      if (!monster) return;
      monster.walkDir = dir > 0 ? 1 : (dir < 0 ? -1 : 0);
      monster.stuckTime = 0;
      if (monster.body && monster.body.isValid()) monster.body.wakeUp();
    }

    function castWorldRay(ox, oy, oz, dx, dy, dz, maxLen, excludeCol) {
      const ray = new R.Ray({ x: ox, y: oy, z: oz }, { x: dx, y: dy, z: dz });
      return world.castRay(ray, maxLen, true, undefined, undefined, excludeCol);
    }

    function hitObj(hit) {
      if (!hit || !hit.collider) return null;
      const h = hit.collider.handle !== undefined ? hit.collider.handle : hit.collider;
      return byCol.get(h) || null;
    }

    function surfaceAt(wx, maxY = 10) {
      const ex = monster ? monster.col : undefined;
      const h = castWorldRay(wx, maxY, 0, 0, -1, 0, maxY + 8, ex);
      return h ? (maxY - h.timeOfImpact) : 0;
    }

    function stepMonster() {
      if (!monster || !monster.body || !monster.body.isValid()) return;
      const m = monster;
      const body = m.body;
      const p = body.translation();
      const q = body.rotation();
      const v = body.linvel();
      const dir = m.walkDir;
      const footHalf = MONSTER_HALF_H + MONSTER_R; // 0.70

      if (m.jumpCooldown > 0) m.jumpCooldown = Math.max(0, m.jumpCooldown - STEP);

      /* Swimming overrides ground walking */
      if (m.wet >= 0.35 && !m.hanging) {
        m.onBlock = null;
        m.state = 'swim';
        m._wasGrounded = false;
        const swimTarget = Math.sin(time * 2.4) * 0.08 - dir * 0.1;
        applyTorqueSpring(m, swimTarget, 8 * (m.mass / 0.36), 1.6 * (m.mass / 0.36), 4.5 * (m.mass / 0.36), false);
        if (dir !== 0) {
          const fSwim = dir * m.mass * 2.8;
          body.applyImpulse({ x: fSwim * STEP, y: 0, z: (-p.z * 2 - v.z) * m.mass * STEP }, true);
        }
        m.stepPhase += 5.5 * STEP;
        m.lean = zAngle(q);
        return;
      }

      /* 3-ray foot contact probe across the capsule sole */
      const probeY = p.y - 0.28;
      const maxProbe = (footHalf - 0.28) + 0.075; // 0.495
      let bestHit = null, bestObj = null, bestRayX = p.x;
      for (const ox of [0, dir * 0.19 || 0.18, -(dir * 0.19 || 0.18)]) {
        const hit = castWorldRay(p.x + ox, probeY, p.z, 0, -1, 0, maxProbe, m.col);
        if (!hit) continue;
        const obj = hitObj(hit);
        if (!obj) continue;
        if (!bestHit || hit.timeOfImpact < bestHit.timeOfImpact - 0.02 || (!bestObj.isGround && false)) {
          bestHit = hit;
          bestObj = obj;
          bestRayX = p.x + ox;
        } else if (bestObj && bestObj.isGround && !obj.isGround && hit.timeOfImpact < bestHit.timeOfImpact + 0.03) {
          bestHit = hit;
          bestObj = obj;
          bestRayX = p.x + ox;
        }
      }

      let supVx = 0, supVy = 0, supVz = 0;
      let footPt = null;
      let dynSupport = null;
      if (bestHit && bestObj) {
        footPt = { x: bestRayX, y: probeY - bestHit.timeOfImpact, z: p.z };
        if (!bestObj.isGround && bestObj.body && bestObj.body.isValid()) {
          dynSupport = bestObj;
          const sCom = dynSupport.body.worldCom();
          const sv = dynSupport.body.linvel();
          const sw = dynSupport.body.angvel();
          const rx = footPt.x - sCom.x, ry = footPt.y - sCom.y, rz = footPt.z - sCom.z;
          supVx = sv.x + (sw.y * rz - sw.z * ry);
          supVy = sv.y + (sw.z * rx - sw.x * rz);
          supVz = sv.z + (sw.x * ry - sw.y * rx);
        }
      }

      const relVy = v.y - supVy;
      const grounded = !!(bestHit && bestObj && !m.hanging && relVy <= 1.25);
      m.onBlock = grounded ? dynSupport : null;

      if (grounded && !m._wasGrounded && m._preV.y - supVy < -1.4) {
        m.squash = Math.min(0.24, Math.max(m.squash, -(m._preV.y - supVy) * 0.026));
      }
      m._wasGrounded = grounded;

      let targetLeanZ = 0;

      if (grounded) {
        const mu = dynSupport ? dynSupport.matInfo.f : (bestObj.friction ?? 0.75);
        const normalLoad = Math.max(0.15 * m.mass * (-GRAVITY), m.mass * ((-GRAVITY) - Math.max(-8, Math.min(8, relVy * 6))));
        const maxGripF = mu * normalLoad; // push is NEVER bigger than the grip it has

        const walkSpeed = 1.85;
        const targetRelVx = dir * walkSpeed;
        const relVx = v.x - supVx;
        const relVz = v.z - supVz;

        let fx = m.mass * (targetRelVx - relVx) * 14.5;
        let fz = m.mass * ((-p.z * 3.8) - relVz) * 10.5;
        const fWant = Math.hypot(fx, fz);
        const saturated = fWant > maxGripF + 1e-4;
        if (saturated) {
          const s = maxGripF / Math.max(1e-6, fWant);
          fx *= s;
          fz *= s;
        }

        /* Apply foot push slightly below COM (induces real physical lean) and equal-and-opposite push to block */
        const pushPtM = { x: p.x, y: p.y - 0.22, z: p.z };
        body.applyImpulseAtPoint({ x: fx * STEP, y: 0, z: fz * STEP }, pushPtM, true);
        if (dynSupport) {
          dynSupport.body.applyImpulseAtPoint({ x: -fx * STEP, y: 0, z: -fz * STEP }, footPt, true);
        }

        /* Lean forward when pushing forward, lean back when stopping */
        targetLeanZ = Math.max(-0.22, Math.min(0.22, -fx / Math.max(1, m.mass * (-GRAVITY)) * 0.34));

        /* Detect slipping (e.g. ice) vs brisk stride */
        const slipErr = Math.abs(targetRelVx - relVx);
        const isSlipping = (dir !== 0 && (mu < 0.12 || (saturated && slipErr > 0.95))) || (dir === 0 && mu < 0.12 && Math.abs(relVx) > 0.3);
        if (isSlipping) {
          m.slipTime += STEP;
          m.stepPhase += 17.5 * STEP; // feet run fast on ice while body barely creeps
        } else {
          m.slipTime = Math.max(0, m.slipTime - STEP * 2);
          m.stepPhase += Math.abs(relVx) * 5.8 * STEP;
        }

        /* Step obstacle detection & automatic jump up to m.jump (default 1.0 u) */
        if (dir !== 0) {
          if (Math.abs(v.x) < 0.38 && !isSlipping) m.stuckTime += STEP;
          else m.stuckTime = Math.max(0, m.stuckTime - STEP * 1.5);

          /* Pushing but not moving, with a low edge at the toes: lift the feet over it */
          m.blockT = Math.abs(v.x) < 0.2 ? (m.blockT || 0) + STEP : 0;
          if (m.blockT > 0.45 && m.jump > 0.05 && m.jumpCooldown <= 0) {
            const fy = p.y - 0.69, top = castWorldRay(p.x + dir * (MONSTER_R + 0.12), fy + 0.5, p.z, 0, -1, 0, 0.55, m.col);
            const h = top && top.timeOfImpact > 0.02 ? 0.5 - top.timeOfImpact : 0;
            if (h > 0.03 && h < 0.35) {
              const jy = m.mass * Math.max(0, Math.sqrt(2 * (-GRAVITY) * (h + 0.16)) - relVy);
              body.applyImpulse({ x: dir * Math.min(m.mass * 1.1, Math.max(mu, 0.3) * jy), y: jy, z: 0 }, true);
              if (dynSupport) dynSupport.body.applyImpulseAtPoint({ x: 0, y: -jy, z: 0 }, footPt, true);
              m.jumpCooldown = 0.4; m.blockT = 0; m.stuckTime = 0; m.jumps++; m.state = 'jump';
            }
          }

          if (m.jump > 0.05 && m.jumpCooldown <= 0 && (m.stuckTime > 0.075 || Math.abs(relVx) < 0.55)) {
            const feetY = footPt.y;
            const reach = MONSTER_R + 0.46;
            const low1 = castWorldRay(p.x, feetY + 0.14, p.z, dir, 0, 0, reach, m.col);
            const low2 = castWorldRay(p.x, feetY + Math.min(0.46, m.jump * 0.5), p.z, dir, 0, 0, reach, m.col);
            const lowHit = (low1 && low2)
              ? (low1.timeOfImpact <= low2.timeOfImpact ? low1 : low2)
              : (low1 || low2 || castWorldRay(p.x, feetY + 0.05, p.z, dir, 0, 0, reach, m.col)); // a very low step also counts

            if (lowHit) {
              /* Measure actual step top ahead; if origin is inside a tall wall (> m.jump), toi === 0 -> rejected */
              const probeTopY = feetY + m.jump + 0.08;
              const probeStepX = p.x + dir * (lowHit.timeOfImpact + 0.18);
              const topRay = castWorldRay(probeStepX, probeTopY, p.z, 0, -1, 0, m.jump + 0.15, m.col);
              const stepH = (topRay && topRay.timeOfImpact > 0.03)
                ? (probeTopY - topRay.timeOfImpact - feetY)
                : -1;

              if (stepH >= 0.055 && stepH <= m.jump + 0.03) {
                /* Verify capsule body & head clearance above that step's tread */
                const hi1 = castWorldRay(p.x, feetY + stepH + 0.24, p.z, dir, 0, 0, reach + 0.06, m.col);
                const hi2 = castWorldRay(p.x, feetY + stepH + 1.12, p.z, dir, 0, 0, reach + 0.06, m.col);
                const hiClear1 = !hi1 || hi1.timeOfImpact > lowHit.timeOfImpact + 0.28;
                const hiClear2 = !hi2 || hi2.timeOfImpact > lowHit.timeOfImpact + 0.28;

                if (hiClear1 && hiClear2) {
                  const vyNeed = Math.sqrt(2 * (-GRAVITY) * (stepH + 0.26));
                  const impY = m.mass * Math.max(0, vyNeed - relVy);
                  const hopVx = dir * (1.35 * Math.min(1, 0.25 + mu * 1.5));
                  const rawImpX = m.mass * (hopVx - relVx * 0.35);
                  const maxImpX = mu * (impY + normalLoad * 0.08) + 0.06 * m.mass;
                  const impX = Math.max(-maxImpX, Math.min(maxImpX, rawImpX));

                  /* Single push from its feet — equal and opposite kick felt by the block underneath */
                  body.applyImpulse({ x: impX, y: impY, z: 0 }, true);
                  if (dynSupport) {
                    dynSupport.body.applyImpulseAtPoint({ x: -impX, y: -impY, z: 0 }, footPt, true);
                  }
                  m.jumpCooldown = 0.4;
                  m.stuckTime = 0;
                  m.jumps++;
                  m.state = 'jump';
                }
              }
            }
          }
        } else {
          m.stuckTime = 0;
        }

        if (m.state !== 'jump' || m.jumpCooldown < 0.38) {
          if (isSlipping) {
            m.state = 'slip';
          } else if (dir === 0 && dynSupport && Math.hypot(supVx, supVy) > 0.14) {
            m.state = 'ride';
          } else if (dir !== 0) {
            m.state = 'walk';
          } else {
            m.state = 'stand';
          }
        }
      } else {
        /* Airborne: jump vs fall, with tiny forward toe-reach when jumping onto a step */
        m.slipTime = Math.max(0, m.slipTime - STEP);
        if (dir !== 0 && dir * v.x < 1.15 && !m.hanging) {
          const fAir = dir * m.mass * 2.6;
          body.applyImpulse({ x: fAir * STEP, y: 0, z: (-p.z * 2.2 - v.z) * m.mass * STEP }, true);
        }
        m.state = v.y > 0.25 ? 'jump' : 'fall';
        targetLeanZ = -dir * 0.08;
      }

      /* Upright balancing torque spring (can lean and stumble under real impacts/accelerations) */
      const scaleM = m.mass / 0.36;
      applyTorqueSpring(m, targetLeanZ, 10.5 * scaleM, 1.75 * scaleM, 5.8 * scaleM, false);
      m.lean = zAngle(q);
    }

    /* ---- General Force Helpers & Main 1/120 s Step ---- */

    function push(b, force, point) {
      if (!b || (!blocks.includes(b) && b !== monster)) return;
      const imp = { x: (force.x || 0) * STEP, y: (force.y || 0) * STEP, z: (force.z || 0) * STEP };
      if (point) b.body.applyImpulseAtPoint(imp, point, true);
      else b.body.applyImpulse(imp, true);
    }

    function impulse(b, imp, point) {
      if (!b || (!blocks.includes(b) && b !== monster)) return;
      const v = { x: imp.x || 0, y: imp.y || 0, z: imp.z || 0 };
      if (point) b.body.applyImpulseAtPoint(v, point, true);
      else b.body.applyImpulse(v, true);
    }

    function chooseSound(o1, o2, force, impDv) {
      const m1 = o1 && !o1.isGround ? o1.matInfo : null;
      const m2 = o2 && !o2.isGround ? o2.matInfo : null;
      const rank = m => !m ? 0 : m.key === 'rubber' ? 5 : m.key === 'metal' ? 4 : m.key === 'ice' ? 3 : m.key === 'wooden' ? 2 : 1;
      const primary = rank(m1) >= rank(m2) ? (m1 || m2) : (m2 || m1);
      const secondary = (m1 && m2 && m1.key !== m2.key) ? (primary === m1 ? m2 : m1) : null;
      const sizeRef = (o1 && !o1.isGround ? o1 : o2) || { size: 'big' };
      const sizePitch = sizeRef.size === 'small' ? 1.18 : sizeRef.size === 'big' ? 0.88 : 1.0;
      const forceBoost = Math.min(0.25, Math.log10(1 + force * 0.01) * 0.12);
      const vol = Math.max(0.04, Math.min(0.88, (impDv - 0.3) * 0.075 + forceBoost));
      return {
        sound: primary ? primary.sound : 'drum',
        secondarySound: secondary ? secondary.sound : null,
        vol: +vol.toFixed(3),
        rate: +((primary ? primary.rate : 0.8) * sizePitch).toFixed(3)
      };
    }

    function savePreStepPose(e) {
      e.prev.x = e.curr.x; e.prev.y = e.curr.y; e.prev.z = e.curr.z;
      e.prev.qx = e.curr.qx; e.prev.qy = e.curr.qy; e.prev.qz = e.curr.qz; e.prev.qw = e.curr.qw;
      if (!e.body.isSleeping()) {
        const lv = e.body.linvel(), av = e.body.angvel();
        e._preV.x = lv.x; e._preV.y = lv.y; e._preV.z = lv.z;
        e._preW.x = av.x; e._preW.y = av.y; e._preW.z = av.z;
      } else {
        e._preV.x = e._preV.y = e._preV.z = 0;
        e._preW.x = e._preW.y = e._preW.z = 0;
      }
    }

    function savePostStepPose(e) {
      const p = e.body.translation(), r = e.body.rotation();
      e.curr.x = p.x; e.curr.y = p.y; e.curr.z = p.z;
      e.curr.qx = r.x; e.curr.qy = r.y; e.curr.qz = r.z; e.curr.qw = r.w;
    }

    function oneStep(hitsOut) {
      time += STEP;
      stepHand();
      stepRopes();
      stepTurns();
      stepWheelPulls();
      stepMotor();
      stepWater();
      stepMonster();

      for (const b of blocks) savePreStepPose(b);
      if (monster && monster.body && monster.body.isValid()) savePreStepPose(monster);

      world.timestep = STEP;
      world.step(eventQueue);

      for (const b of blocks) savePostStepPose(b);
      if (monster && monster.body && monster.body.isValid()) {
        savePostStepPose(monster);
        monster.lean = zAngle(monster.curr);
      }

      const nextContacts = new Map();
      eventQueue.drainContactForceEvents(ev => {
        const h1 = ev.collider1(), h2 = ev.collider2();
        const o1 = byCol.get(h1), o2 = byCol.get(h2);
        if (!o1 || !o2) return;
        const F = ev.totalForceMagnitude();
        const key = h1 < h2 ? h1 + ':' + h2 : h2 + ':' + h1;
        const prevF = prevContacts.get(key);
        nextContacts.set(key, F);

        const invM1 = o1.isGround ? 0 : o1.body.invMass();
        const invM2 = o2.isGround ? 0 : o2.body.invMass();
        const invSum = invM1 + invM2;
        if (invSum <= 0) return;

        const v1 = o1.isGround ? { x: 0, y: 0, z: 0 } : o1._preV;
        const v2 = o2.isGround ? { x: 0, y: 0, z: 0 } : o2._preV;
        const w1 = o1.isGround ? 0 : Math.hypot(o1._preW.x, o1._preW.y, o1._preW.z) * Math.max(o1.sx, o1.sy) * 0.35;
        const w2 = o2.isGround ? 0 : Math.hypot(o2._preW.x, o2._preW.y, o2._preW.z) * Math.max(o2.sx, o2.sy) * 0.35;
        const relSpeed = Math.hypot(v1.x - v2.x, v1.y - v2.y, v1.z - v2.z) + w1 + w2;

        let spikeF = F;
        if (prevF !== undefined) {
          /* Already in sustained contact: ignore steady resting weight or smooth sliding */
          if (F < prevF * 2.2 + 30 || relSpeed < 0.85) return;
          spikeF = F - prevF;
        } else {
          /* Brand-new contact: require real pre-step approach speed so blocks spawned at rest stay silent */
          if (relSpeed < 0.42) return;
        }

        const imp = spikeF * STEP;
        const impDv = imp * invSum;
        if (impDv < 0.32) return;

        const lastT = pairCooldown.get(key) || -9;
        if (time - lastT < 0.065) return;
        pairCooldown.set(key, time);

        let px, py, pz;
        if (!o1.isGround && !o2.isGround) {
          px = (o1.curr.x + o2.curr.x) * 0.5;
          py = (o1.curr.y + o2.curr.y) * 0.5;
          pz = (o1.curr.z + o2.curr.z) * 0.5;
        } else {
          const dyn = o1.isGround ? o2 : o1;
          px = dyn.curr.x;
          py = dyn.curr.y - Math.min(dyn.sx, dyn.sy) * 0.45;
          pz = dyn.curr.z;
        }

        const sndInfo = chooseSound(o1, o2, spikeF, impDv);
        const hit = {
          a: o1,
          b: o2,
          matA: o1.mat,
          matB: o2.mat,
          speed: +relSpeed.toFixed(3),
          dv: +impDv.toFixed(3),
          force: +spikeF.toFixed(2),
          impulse: +imp.toFixed(3),
          point: { x: px, y: py, z: pz },
          sound: sndInfo.sound,
          secondarySound: sndInfo.secondarySound,
          vol: sndInfo.vol,
          rate: sndInfo.rate,
          time
        };
        hitsOut.push(hit);
        if (opts.onHit) opts.onHit(hit);
      });
      prevContacts = nextContacts;

      /* Out-of-bounds cleanup (one of the two permitted removal cases) */
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i];
        const p = b.curr;
        if (p.y < bounds.minY || Math.abs(p.x) > bounds.maxX || Math.abs(p.z) > bounds.maxZ) {
          removeBlock(b);
          if (opts.onOut) opts.onOut(b);
        }
      }
    }

    function step(n = 1) {
      const hits = [];
      const count = Math.max(0, Math.round(n));
      for (let i = 0; i < count; i++) oneStep(hits);
      return hits;
    }

    function advance(dt, maxSteps = 6) {
      const hits = [];
      if (!(dt > 0) || dt > 0.25) {
        /* If tab was hidden or paused, do not catch up (§4.1) */
        acc = 0;
        oneStep(hits);
        return { alpha: 1, hits, steps: 1 };
      }
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < maxSteps) {
        oneStep(hits);
        acc -= STEP;
        steps++;
      }
      if (steps >= maxSteps && acc >= STEP) acc = 0;
      return { alpha: acc / STEP, hits, steps };
    }

    function pose(b, alpha = 1) {
      const t = Math.max(0, Math.min(1, alpha));
      const u = 1 - t;
      const q = nlerpQuat(
        { x: b.prev.qx, y: b.prev.qy, z: b.prev.qz, w: b.prev.qw },
        { x: b.curr.qx, y: b.curr.qy, z: b.curr.qz, w: b.curr.qw },
        t
      );
      return {
        x: b.prev.x * u + b.curr.x * t,
        y: b.prev.y * u + b.curr.y * t,
        z: b.prev.z * u + b.curr.z * t,
        qx: q.x,
        qy: q.y,
        qz: q.z,
        qw: q.w
      };
    }

    function ropeState(r, alpha = 1) {
      const t = Math.max(0, Math.min(1, alpha));
      const u = 1 - t;
      const ax = r.prevA.x * u + r.currA.x * t;
      const ay = r.prevA.y * u + r.currA.y * t;
      const az = r.prevA.z * u + r.currA.z * t;
      const hx = r.prevH.x * u + r.currH.x * t;
      const hy = r.prevH.y * u + r.currH.y * t;
      const hz = r.prevH.z * u + r.currH.z * t;
      const length = Math.hypot(ax - hx, ay - hy, az - hz);
      return {
        ax, ay, az,
        hx, hy, hz,
        length,
        restLen: r.restLen,
        stretch: Math.max(0, length - r.restLen),
        attached: r.attached,
        retracting: r.retracting
      };
    }

    function top() {
      let best = 0;
      for (const b of blocks) {
        if (b.hanging || (held && held.b === b)) continue;
        const p = b.curr;
        if (b.kind === 'wheel') {
          best = Math.max(best, p.y + b.sx * 0.5);
        } else if (b.kind === 'roof') {
          const q = { x: p.qx, y: p.qy, z: p.qz, qw: p.qw };
          const uz = Math.abs(rotVec(q, { x: 0, y: 0, z: b.sz * 0.5 }).y);
          for (const [vx, vy] of [[-b.sx * 0.5, -b.sy * 0.5], [b.sx * 0.5, -b.sy * 0.5], [0, b.sy * 0.5]]) {
            best = Math.max(best, p.y + rotVec(q, { x: vx, y: vy, z: 0 }).y + uz);
          }
        } else {
          const q = { x: p.qx, y: p.qy, z: p.qz, qw: p.qw };
          const ux = rotVec(q, { x: b.sx * 0.5, y: 0, z: 0 });
          const uy = rotVec(q, { x: 0, y: b.sy * 0.5, z: 0 });
          const uz = rotVec(q, { x: 0, y: 0, z: b.sz * 0.5 });
          const extY = Math.abs(ux.y) + Math.abs(uy.y) + Math.abs(uz.y);
          best = Math.max(best, p.y + extY);
        }
      }
      return best;
    }

    function removeBlock(b) {
      if (!b) return;
      const idx = blocks.indexOf(b);
      if (idx < 0) return;
      if (held && held.b === b) held = null;

      /* Cleanly detach any axle on this wheel or any wheels attached/pulling to this block */
      if (b.kind === 'wheel') {
        detachWheel(b);
      } else {
        for (const w of blocks) {
          if (w.kind === 'wheel' && ((w.axle && w.axle.block === b) || (w._pull && w._pull.block === b))) {
            detachWheel(w);
          }
        }
      }

      if (monster && monster.onBlock === b) monster.onBlock = null;
      if (b.rope) {
        const rIdx = ropes.indexOf(b.rope);
        if (rIdx >= 0) ropes.splice(rIdx, 1);
        b.rope = null;
      }
      byCol.delete(b.col.handle);
      blocks.splice(idx, 1);
      if (b.body && b.body.isValid()) world.removeRigidBody(b.body);
      refreshPullCollisionGroups();
    }

    function clear(allGrounds = false) {
      held = null;
      stopMotor();
      removeMonster();
      for (const b of blocks.slice()) removeBlock(b);
      ropes.length = 0;
      prevContacts.clear();
      pairCooldown.clear();
      if (allGrounds) {
        removeWater();
        for (const g of grounds.slice()) {
          byCol.delete(g.col.handle);
          if (g.body && g.body.isValid()) world.removeRigidBody(g.body);
        }
        grounds.length = 0;
        autoGround = null;
      }
    }

    function destroy() {
      clear(true);
      eventQueue.free();
      world.free();
    }

    if (opts.ground !== false) {
      autoGround = addGround(typeof opts.ground === 'object' ? opts.ground : {});
    }

    return {
      world,
      get time() { return time; },
      get held() { return held; },
      get water() { return water; },
      get monster() { return monster; },
      blocks,
      grounds,
      ropes,
      addGround,
      addSlope,
      addBlock,
      deliverBlock,
      attachWheel,
      detachWheel,
      startMotor,
      stopMotor,
      addWater,
      removeWater,
      waterLevel,
      wet,
      addMonster,
      removeMonster,
      walk,
      surfaceAt,
      grab,
      moveHand,
      release,
      turn,
      push,
      impulse,
      step,
      advance,
      pose,
      ropeState,
      top,
      removeBlock,
      clear,
      destroy
    };
  }

  const BlocksPhys = {
    STEP,
    GRAVITY,
    DEPTH,
    WHEEL_HALF_DEPTH,
    SIZE,
    MAT,
    parseSpec,
    dims,
    zAngle,
    rotVec,
    create
  };

  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : {});
  root.BlocksPhys = BlocksPhys;
  if (typeof module !== 'undefined' && module.exports) module.exports = BlocksPhys;
})();
