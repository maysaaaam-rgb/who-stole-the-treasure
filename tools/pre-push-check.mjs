/* ═══════════════════════════════════════════════════════════════════════════
   English Adventure Academy — Fast Pre-Push Safety Check
   tools/pre-push-check.mjs
   Run before every push: node tools/pre-push-check.mjs
   Checks:
   1. Duplicate element IDs in index.html
   2. node --check on all staged/modified JS files
   3. Flags raw .wav or oversized (> 3 MB) staged files (GitHub Pages 1 GB guard)
   4. Scans staged files for accidental API keys / secrets
   ═══════════════════════════════════════════════════════════════════════════ */
import { execSync } from 'node:child_process';
import fs from 'node:fs';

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

// 2. Check staged (added/copied/modified/renamed) files — skip deletions
const stagedRaw = execSync('git diff --cached --name-only --diff-filter=ACMR').toString('utf8').trim();
const files = stagedRaw ? stagedRaw.split('\n').filter(Boolean) : [];
console.log(`Checking ${files.length} staged file(s)...`);

const secretRe = /(AIza[0-9A-Za-z_-]{30,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{25,}|sb_secret_[0-9A-Za-z_-]{15,})/;
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  const st = fs.statSync(f);
  if (st.size > 3 * 1024 * 1024) {
    warn(`Large staged file (${(st.size / 1048576).toFixed(2)} MB): ${f}`);
  }
  if (/\.wav$/i.test(f)) {
    warn(`Uncompressed .wav staged (convert to .mp3 to save space): ${f}`);
  }
  if (/\.js$/i.test(f)) {
    try {
      execSync(`node --check "${f}"`, { stdio: 'pipe' });
    } catch (e) {
      fail(`JS syntax error in ${f}: ${e.stderr?.toString() || e.message}`);
    }
  }
  if (/\.(html|js|css|json|md|txt)$/i.test(f) && st.size < 2 * 1024 * 1024) {
    const txt = fs.readFileSync(f, 'utf8');
    if (secretRe.test(txt)) fail(`Possible API key / secret found in ${f}`);
  }
}

// 3. Tracked repo size guard (GitHub Pages 1 GB hard limit)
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
