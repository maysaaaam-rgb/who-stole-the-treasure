/* The Crazy Machine, part 1: how the ball really moves. Pure numbers, no pictures, so it can be tested without a screen.
   The room is 700 x 700. A part is { k, x, y, a }: kind, middle, angle in degrees. */
(root => {
  const R = 20, G = 900, H = 1 / 240, LEN = { plank: 180, spring: 84 }, FLOOR = 690;
  const BALL = { rubber: { e: .45, air: .02, fan: 420, mag: 0 }, metal: { e: .16, air: 0, fan: 0, mag: 1 }, paper: { e: .1, air: 4.4, fan: 3700, mag: 0 } };
  const rad = a => a * Math.PI / 180;
  const FAN = { len: 380, wide: 78 }, MAG = 250;
  /* everything hard is a line with a thickness: [x1, y1, x2, y2, half thickness, name] */
  function lines(L, parts) {
    const o = []; for (const p of parts) if (LEN[p.k]) { const l = LEN[p.k] / 2, c = Math.cos(rad(p.a)) * l, s = Math.sin(rad(p.a)) * l; o.push([p.x - c, p.y - s, p.x + c, p.y + s, p.k === 'plank' ? 9 : 8, p.k, p]); }
    for (const p of parts) if (p.k === 'fan') o.push([p.x, p.y - 26, p.x, p.y + 30, 20, 'body', p]); else if (p.k === 'magnet') o.push([p.x - 22, p.y, p.x + 22, p.y, 26, 'body', p]);
    for (const b of L.boxes || []) { const [x, y, w, h] = b, r = 5; o.push([x + r, y + r, x + w - r, y + r, r, 'box'], [x + r, y + h - r, x + w - r, y + h - r, r, 'box'], [x + r, y + r, x + r, y + h - r, r, 'box'], [x + w - r, y + r, x + w - r, y + h - r, r, 'box']); }
    o.push([-400, FLOOR + 10, 1100, FLOOR + 10, 10, 'floor']); return o;
  }
  function make(L, parts) {
    const S = lines(L, parts), M = BALL[L.ball], b = { x: L.from[0], y: L.from[1], vx: 0, vy: 0, r: 0 }, ev = []; let t = 0, slow = 0, end = ''; const said = {};
    const note = (n, p) => { if (said[n] !== undefined && t - said[n] < .5) { said[n] = t; return; } said[n] = t; const l = ev[ev.length - 1]; if (!l || l.n !== n) ev.push({ n, t, x: b.x, y: b.y, p }); };
    function step() {
      if (end) return; t += H; let ax = 0, ay = G; const v = Math.hypot(b.vx, b.vy);
      for (const p of parts) {
        if (p.k === 'fan' && M.fan) { const c = Math.cos(rad(p.a)), s = Math.sin(rad(p.a)), dx = b.x - p.x, dy = b.y - p.y, d = dx * c + dy * s, w = Math.abs(dy * c - dx * s); if (d > 0 && d < FAN.len && w < FAN.wide) { const f = M.fan * (1 - .55 * d / FAN.len); ax += c * f; ay += s * f; note('fan', p); } }
        if (p.k === 'magnet' && M.mag) { const dx = p.x - b.x, dy = p.y + 26 - b.y, d = Math.hypot(dx, dy); if (d < MAG && d > 1) { const f = 3000 * Math.pow(1 - d / MAG, 1) + 500; ax += dx / d * f; ay += dy / d * f; note('magnet', p); } }
      }
      b.vx += (ax - M.air * b.vx) * H; b.vy += (ay - M.air * b.vy) * H; b.x += b.vx * H; b.y += b.vy * H; b.r += b.vx * H / R;
      for (const s of S) {
        const ex = s[2] - s[0], ey = s[3] - s[1], q = Math.max(0, Math.min(1, ((b.x - s[0]) * ex + (b.y - s[1]) * ey) / (ex * ex + ey * ey))), nx0 = b.x - s[0] - ex * q, ny0 = b.y - s[1] - ey * q, d = Math.hypot(nx0, ny0) || .001, m = R + s[4]; if (d >= m) continue;
        const nx = nx0 / d, ny = ny0 / d; b.x += nx * (m - d); b.y += ny * (m - d); const vn = b.vx * nx + b.vy * ny; if (vn < 0) {
          const up = s[5] === 'spring' && nx * Math.sin(rad(s[6].a)) - ny * Math.cos(rad(s[6].a)) > .75; // the cushion side
          const out = up ? Math.max(880, -vn * 1.05) : -vn > 60 ? -vn * M.e : 0; b.vx += nx * (out - vn); b.vy += ny * (out - vn); const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, f = s[5] === 'floor' ? .004 : .0006; b.vx -= tx * vt * f; b.vy -= ty * vt * f; if (up) { s[6].hit = t; if (M === BALL.paper) { b.vx *= .7; b.vy *= .7; } } if (s[5] !== 'body') note(s[5], s[6]);
        }
      }
      if (Math.hypot(b.x - L.bell[0], b.y - L.bell[1]) < R + 44) { note('bell'); end = 'bell'; } else if (L.cat && Math.hypot((b.x - L.cat[0]) / 1.35, b.y - L.cat[1]) < R + 34) { note('cat'); end = 'cat'; }
      else if (b.x < -40 || b.x > 740) end = 'out'; else { slow = v < 14 ? slow + H : 0; if (slow > .9 || t > 14) end = 'stop'; }
    }
    return { b, ev, step, end: () => end, t: () => t, H };
  }
  const run = (L, parts) => { const m = make(L, parts.map(p => ({ ...p }))); while (!m.end()) m.step(); return { end: m.end(), ev: m.ev.map(e => e.n), t: m.t() }; };
  /* a part may not stand inside a box, on the bell, the cat or under the pipe's mouth */
  const free = (L, p) => { const w = p.k === 'plank' ? 80 : 30, h = 24; if (p.x < w || p.x > 700 - w || p.y < 90 || p.y > 672) return false; for (const [x, y, bw, bh] of L.boxes || []) if (p.x > x - 26 && p.x < x + bw + 26 && p.y > y - h && p.y < y + bh + h) return false; if (Math.hypot(p.x - L.bell[0], p.y - L.bell[1]) < 70) return false; if (L.cat && Math.hypot(p.x - L.cat[0], p.y - L.cat[1]) < 78) return false; return Math.hypot(p.x - L.from[0], p.y - L.from[1]) > 62; };
  const TURN = { plank: [-60, -45, -30, -15, 0, 15, 30, 45, 60], spring: [-30, -15, 0, 15, 30], fan: [0, -90, 180], magnet: [0] };
  /* five machines. from: the pipe, open: the parts in the workshop, need: how many I may use */
  const LEVELS = [
    { id: 'plank', ball: 'rubber', from: [130, 90], bell: [570, 470], boxes: [[330, 600, 90, 90]], open: ['plank', 'plank'] },
    { id: 'jump', ball: 'rubber', from: [150, 90], bell: [500, 290], boxes: [[300, 510, 90, 180]], open: ['plank', 'spring'] },
    { id: 'cat', ball: 'rubber', from: [120, 90], bell: [600, 600], cat: [370, 630], boxes: [], open: ['plank', 'spring', 'spring'], use: 2 },
    { id: 'light', ball: 'paper', hidden: 1, from: [130, 90], bell: [590, 440], boxes: [[300, 560, 90, 130]], open: ['plank', 'fan', 'magnet'], use: 2 },
    { id: 'heavy', ball: 'metal', hidden: 1, from: [130, 90], bell: [590, 440], boxes: [[300, 560, 90, 130]], open: ['plank', 'fan', 'magnet'], use: 2 }
  ];
  const A = { R, LEN, FAN, MAG, BALL, LEVELS, TURN, make, run, free, rad }; root.LivingSim = A; if (typeof module !== 'undefined') module.exports = A;
})(typeof window === 'undefined' ? globalThis : window);
