/* ═══════════════════════════════════════════════════════════════════════════
   English Adventure Academy — Pre-Push & Working-Tree Safety Check
   tools/pre-push-check.mjs
   Run before every commit/push: node tools/pre-push-check.mjs
   Checks:
   1. Duplicate element IDs in index.html
   2. Malformed HTML closing tags (e.g. </script></script>)
   3. Double-encoded UTF-8 mojibake in staged & modified files
   4. node --check on all staged/modified JS/MJS files (+ mirror copy)
   5. Mirror parity in monster day/story/mouse/pokemon/firefighter/NH/
   6. Working-tree + staged .wav or oversized (> 3 MB) files (GitHub Pages 1 GB guard)
   7. Scans staged/modified files for accidental API keys / secrets
   ═══════════════════════════════════════════════════════════════════════════ */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MIRROR_ROOT = path.join('monster day', 'story', 'mouse', 'pokemon', 'firefighter', 'NH');
const HAS_MIRROR = fs.existsSync(MIRROR_ROOT);

let failures = 0;
let warnings = 0;

function fail(msg) { console.error('❌ FAIL:', msg); failures++; }
function warn(msg) { console.warn('⚠️  WARN:', msg); warnings++; }
function pass(msg) { console.log('✅ PASS:', msg); }

// 1. Duplicate ID check in index.html
const idxHtml = fs.readFileSync('index.html', 'utf8');
const idRe = /\bid="([^"]+)"/g;
const seen = new Map();
let m;
while ((m = idRe.exec(idxHtml))) {
  seen.set(m[1], (seen.get(m[1]) || 0) + 1);
}
const dups = [...seen.entries()].filter(([, n]) => n > 1);
if (dups.length) fail('Duplicate IDs in index.html: ' + dups.map(([k, n]) => `${k} (x${n})`).join(', '));
else pass('Zero duplicate IDs in index.html');

// Collect staged + working-tree changed files (excluding gitignored & intentionally missing local folders)
const stagedRaw = execSync('git diff --cached --name-only --diff-filter=ACMR').toString('utf8').trim();
const stagedFiles = stagedRaw ? stagedRaw.split(/\r?\n/).filter(Boolean) : [];

const statusRaw = execSync('git status --porcelain').toString('utf8');
const workingModified = [];
const workingUntracked = [];
const workingDeleted = [];
for (const line of statusRaw.split(/\r?\n/)) {
  if (!line || line.length < 4) continue;
  const xy = line.slice(0, 2);
  let file = line.slice(3).trim().replace(/^"|"$/g, '');
  if (file.includes(' -> ')) file = file.split(' -> ').pop().trim();
  if (xy === '??') workingUntracked.push(file);
  else if (xy.includes('D')) workingDeleted.push(file);
  else workingModified.push(file);
}

const activeFiles = [...new Set([...stagedFiles, ...workingModified, ...workingUntracked])];
console.log(`Checking ${stagedFiles.length} staged, ${workingModified.length} modified, ${workingUntracked.length} untracked file(s)...`);

// 2. Malformed HTML check (</script></script> etc.)
const doubleCloseRe = /<\/script>\s*<\/script>/i;
const htmlCheckSet = new Set(['index.html', 'home-view/index.html', '404.html', ...activeFiles.filter((f) => /\.html?$/i.test(f))]);
let malformedCount = 0;
for (const f of htmlCheckSet) {
  if (!fs.existsSync(f)) continue;
  const txt = fs.readFileSync(f, 'utf8');
  if (doubleCloseRe.test(txt)) {
    fail(`Malformed </script></script> found in ${f}`);
    malformedCount++;
  }
}
if (malformedCount === 0) pass(`No malformed </script></script> in ${htmlCheckSet.size} checked HTML file(s)`);

// 3. UTF-8 mojibake check (built from code points so this script never matches itself)
const mojibakeRe = new RegExp(
  '(?:' +
    '\\u00f0\\u0178|' +      // double-encoded 4-byte emoji prefix
    '\\u00e2\\u20ac[\\u2018-\\u2026\\u201c\\u201d]|' + // smart quotes/dashes mojibake
    '\\u00e2\\u0153|' +      // checkmark / scissors mojibake
    '\\u00e2\\u0161|' +      // warning / gear mojibake
    '\\u00c3[\\u00a0-\\u00bf]' + // Latin-1 accented UTF-8 double decode
  ')'
);
let mojibakeHits = 0;
for (const f of activeFiles) {
  if (!/\.(html?|js|mjs|css|json)$/i.test(f) || !fs.existsSync(f)) continue;
  if (f === 'tools/pre-push-check.mjs' || f === 'site-map/data.js') continue;
  const st = fs.statSync(f);
  if (st.size > 3 * 1024 * 1024) continue;
  const txt = fs.readFileSync(f, 'utf8');
  if (mojibakeRe.test(txt)) {
    warn(`Possible UTF-8 mojibake detected in ${f}`);
    mojibakeHits++;
  }
}
if (mojibakeHits === 0) pass('Zero UTF-8 mojibake patterns in active files');

// 4. Size (> 3 MB), .wav, JS syntax (+ mirror), secrets, and mirror parity
const secretRe = /(AIza[0-9A-Za-z_-]{30,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{25,}|sb_secret_[0-9A-Za-z_-]{15,})/;
let mirrorMismatches = 0;

for (const f of activeFiles) {
  if (!fs.existsSync(f)) continue;
  const st = fs.statSync(f);
  if (st.isDirectory()) continue;

  const isStaged = stagedFiles.includes(f);
  if (st.size > 3 * 1024 * 1024) {
    const label = isStaged ? 'Large staged file' : 'Large working-tree file';
    warn(`${label} (${(st.size / 1048576).toFixed(2)} MB): ${f}`);
  }
  if (/\.wav$/i.test(f)) {
    const label = isStaged ? 'Uncompressed .wav staged' : 'Uncompressed .wav in working tree';
    warn(`${label} (convert to .mp3 or delete): ${f}`);
  }
  if (/\.(js|mjs)$/i.test(f)) {
    try {
      execSync(`node --check "${f}"`, { stdio: 'pipe' });
    } catch (e) {
      fail(`JS syntax error in ${f}: ${e.stderr?.toString() || e.message}`);
    }
  }
  if (/\.(html?|js|mjs|css|json|md|txt|sql)$/i.test(f) && st.size < 2 * 1024 * 1024) {
    const txt = fs.readFileSync(f, 'utf8');
    if (secretRe.test(txt)) fail(`Possible API key / secret found in ${f}`);
  }

  // Mirror parity for staged & modified tracked files (skip gitignored/untracked-only unless already mirrored)
  if (HAS_MIRROR && (isStaged || workingModified.includes(f)) && !f.startsWith('assets/avatars/')) {
    const mf = path.join(MIRROR_ROOT, f);
    if (!fs.existsSync(mf)) {
      warn(`Mirror copy missing for modified file: ${mf}`);
      mirrorMismatches++;
    } else {
      const a = fs.readFileSync(f);
      const b = fs.readFileSync(mf);
      if (!a.equals(b)) {
        warn(`Mirror copy out of sync: ${f} != ${mf}`);
        mirrorMismatches++;
      } else if (/\.(js|mjs)$/i.test(f)) {
        try {
          execSync(`node --check "${mf}"`, { stdio: 'pipe' });
        } catch (e) {
          fail(`Mirror JS syntax error in ${mf}: ${e.stderr?.toString() || e.message}`);
        }
      }
    }
  }
}

if (HAS_MIRROR && mirrorMismatches === 0) {
  pass('Mirror parity verified for all staged & modified files');
}

// 5. Tracked repo size guard (GitHub Pages 1 GB hard limit)
const tree = execSync('git ls-tree -r -l HEAD', { maxBuffer: 50 * 1024 * 1024 }).toString('utf8');
let totalBytes = 0;
for (const line of tree.split('\n')) {
  const lm = /^\S+\s+\S+\s+\S+\s+(\d+)\t/.exec(line);
  if (lm) totalBytes += Number(lm[1]);
}
const totalMB = totalBytes / 1048576;
if (totalMB > 950) fail(`Tracked size ${totalMB.toFixed(1)} MB is dangerously close to GitHub Pages 1024 MB limit!`);
else if (totalMB > 820) warn(`Tracked size is ${totalMB.toFixed(1)} MB / 1024 MB GitHub Pages limit.`);
else pass(`Tracked size is ${totalMB.toFixed(1)} MB / 1024 MB.`);

console.log(`\nSummary: ${failures} failure(s), ${warnings} warning(s).`);
process.exit(failures > 0 ? 1 : 0);
