/* A small QR code maker (island/js/qr.js). It works on this computer only: a private link never goes to a QR website.
   Text up to 106 letters, error level M (still reads when a part is dirty). EAAQr.svg(text) gives the picture. */
(function (root) {
  'use strict';
  var V = { 3: [44, 26, 1, 22], 4: [32, 18, 2, 26], 5: [43, 24, 2, 30], 6: [27, 16, 4, 34] };   // version: letters in one block, check letters, blocks, small square
  var EXP = [], LOG = [], x = 1, i;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  function mul(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
  function check(data, n) {
    var g = [1], r = data.slice(), a, b;
    for (a = 0; a < n; a++) { var h = g.concat(0); for (b = 0; b < g.length; b++) h[b + 1] ^= mul(g[b], EXP[a]); g = h; }
    for (a = 0; a < n; a++) r.push(0);
    for (a = 0; a < data.length; a++) { var f = r[a]; if (f) for (b = 0; b < g.length; b++) r[a + b] ^= mul(g[b], f); }
    return r.slice(data.length);
  }
  function words(text, ver) {
    var v = V[ver], all = v[0] * v[2], bits = [], put = function (n, len) { for (var k = len - 1; k >= 0; k--) bits.push(n >> k & 1); };
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(text));
    put(4, 4); put(bytes.length, 8); bytes.forEach(function (b) { put(b, 8); });
    for (var k = 0; k < 4 && bits.length < all * 8; k++) bits.push(0); while (bits.length % 8) bits.push(0);
    var d = []; for (k = 0; k < bits.length; k += 8) d.push(parseInt(bits.slice(k, k + 8).join(''), 2));
    for (k = 0; d.length < all; k++) d.push(k % 2 ? 17 : 236);
    var B = [], C = [], out = [], j; for (k = 0; k < v[2]; k++) { B.push(d.slice(k * v[0], (k + 1) * v[0])); C.push(check(B[k], v[1])); }
    for (j = 0; j < v[0]; j++) for (k = 0; k < v[2]; k++) out.push(B[k][j]); for (j = 0; j < v[1]; j++) for (k = 0; k < v[2]; k++) out.push(C[k][j]);
    return out;
  }
  var MASK = [function (r, c) { return (r + c) % 2; }, function (r) { return r % 2; }, function (r, c) { return c % 3; }, function (r, c) { return (r + c) % 3; }, function (r, c) { return ((r >> 1) + Math.floor(c / 3)) % 2; }, function (r, c) { return r * c % 2 + r * c % 3; }, function (r, c) { return (r * c % 2 + r * c % 3) % 2; }, function (r, c) { return (r * c % 3 + (r + c) % 2) % 2; }];
  function build(text, ver, mask) {
    var n = 17 + 4 * ver, m = [], r, c, k; for (r = 0; r < n; r++) m.push(new Array(n).fill(null));
    var eye = function (R, C) { for (var a = -1; a < 8; a++) for (var b = -1; b < 8; b++) if (R + a >= 0 && R + a < n && C + b >= 0 && C + b < n) { var q = Math.max(Math.abs(a - 3), Math.abs(b - 3)); m[R + a][C + b] = q === 3 || q < 2 ? 1 : 0; } };
    eye(0, 0); eye(0, n - 7); eye(n - 7, 0); var p = V[ver][3];
    for (r = -2; r < 3; r++) for (c = -2; c < 3; c++) m[p + r][p + c] = Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1;
    for (k = 8; k < n - 8; k++) m[6][k] = m[k][6] = k % 2 ? 0 : 1;
    var f = mask << 10; for (k = 14; k >= 10; k--) if (f >> k & 1) f ^= 0x537 << (k - 10); f = ((mask << 10) | f) ^ 0x5412;   // level M = 00
    for (k = 0; k < 15; k++) { var bit = f >> k & 1; if (k < 6) m[k][8] = bit; else if (k < 8) m[k + 1][8] = bit; else m[n - 15 + k][8] = bit; if (k < 8) m[8][n - 1 - k] = bit; else if (k < 9) m[8][7] = bit; else m[8][14 - k] = bit; }
    m[n - 8][8] = 1;
    var W = words(text, ver), at = 0, up = true;
    for (c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (k = 0; k < n; k++) { r = up ? n - 1 - k : k; for (var s = 0; s < 2; s++) if (m[r][c - s] === null) { var b = at < W.length * 8 ? W[at >> 3] >> (7 - at % 8) & 1 : 0; at++; m[r][c - s] = MASK[mask](r, c - s) ? b : b ^ 1; } } up = !up; }
    return m;
  }
  function ugly(m) {   // the usual rules: long lines, 2x2 blocks, false eyes, too dark or too light
    var n = m.length, s = 0, dark = 0, line = function (get) { for (var a = 0; a < n; a++) { var run = 1, t = '' + get(a, 0); for (var b = 1; b < n; b++) { t += get(a, b); if (get(a, b) === get(a, b - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; } for (var q = 0; q <= n - 11; q++) { var z = t.substr(q, 11); if (z === '10111010000' || z === '00001011101') s += 40; } } };
    line(function (a, b) { return m[a][b]; }); line(function (a, b) { return m[b][a]; });
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) s += 3; }
    return s + Math.floor(Math.abs(dark / (n * n) - .5) * 20) * 10;
  }
  function make(text) {
    var len = new TextEncoder().encode(text).length, ver = [3, 4, 5, 6].filter(function (v) { return V[v][0] * V[v][2] - 2 >= len; })[0]; if (!ver) throw new Error('too long for this QR maker');
    var best = null, low = 1e9; for (var k = 0; k < 8; k++) { var m = build(text, ver, k), u = ugly(m); if (u < low) { low = u; best = m; } } return best;
  }
  function svg(text) {
    var m = make(text), n = m.length + 8, d = ''; m.forEach(function (row, r) { row.forEach(function (v, c) { if (v) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; }); });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + n + 'v' + n + 'H0z"/><path fill="#1c1430" d="' + d + '"/></svg>';
  }
  root.EAAQr = { make: make, svg: svg, build: build, sizes: V };
})(typeof window !== 'undefined' ? window : globalThis);
