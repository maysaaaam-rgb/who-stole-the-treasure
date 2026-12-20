#!/usr/bin/env node
/* tools/bump-cache.js
   1-command cache-busting helper for English Adventure Academy.
   Usage:
     node tools/bump-cache.js                  -> bumps all local ?v= across index.html, season2*, games/*, dynamic loaders & sw.js
     node tools/bump-cache.js js/class-board.js -> bumps only references to js/class-board.js
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MIRROR = path.join(ROOT, 'monster day', 'story', 'mouse', 'pokemon', 'firefighter', 'NH');
const args = process.argv.slice(2);

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;

function discoverHtmlTargets() {
  const targets = new Set([
    'index.html',
    'season2/floor.html',
    'season2/floor-homework.html',
    'season2/mystery.html',
    'season2/show.html'
  ]);
  try {
    for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith('season2-')) {
        const idx = `${entry.name}/index.html`;
        if (fs.existsSync(path.join(ROOT, idx))) targets.add(idx);
      }
    }
    const gamesDir = path.join(ROOT, 'games');
    if (fs.existsSync(gamesDir)) {
      for (const entry of fs.readdirSync(gamesDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          const idx = `games/${entry.name}/index.html`;
          if (fs.existsSync(path.join(ROOT, idx))) targets.add(idx);
        }
      }
    }
  } catch (e) {}
  return Array.from(targets);
}

const DYNAMIC_LOADERS = ['js/platform-nav.js', 'season2/floor-runtime.js'];

function writeAndMirror(rel, content) {
  fs.writeFileSync(path.join(ROOT, rel), content, 'utf8');
  const mirrorPath = path.join(MIRROR, rel);
  if (fs.existsSync(path.dirname(mirrorPath))) {
    fs.writeFileSync(mirrorPath, content, 'utf8');
  }
}

let totalBumps = 0;

for (const rel of discoverHtmlTargets()) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  let html = fs.readFileSync(full, 'utf8');
  let count = 0;

  html = html.replace(/((?:src|href)=["'])([^"':]+?\.(?:js|css))(?:\?v=[^"']*)?(["'])/gi, (m, p1, asset, p3) => {
    if (/^https?:|^\/\//i.test(asset)) return m;
    if (args.length > 0 && !args.some((a) => asset.endsWith(a.replace(/\\/g, '/')))) return m;
    count++;
    return `${p1}${asset}?v=${stamp}${p3}`;
  });

  if (count > 0) {
    writeAndMirror(rel, html);
    console.log(`Updated ${rel}: ${count} asset(s) -> ?v=${stamp}`);
    totalBumps += count;
  }
}

for (const rel of DYNAMIC_LOADERS) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  let src = fs.readFileSync(full, 'utf8');
  let count = 0;

  src = src.replace(/(loadScriptOnce\(\s*['"])([^'":]+?\.js)(?:\?v=[^'"]*)?(['"]\s*\))/gi, (m, p1, asset, p3) => {
    if (/^https?:|^\/\//i.test(asset)) return m;
    if (args.length > 0 && !args.some((a) => asset.endsWith(a.replace(/\\/g, '/')))) return m;
    count++;
    return `${p1}${asset}?v=${stamp}${p3}`;
  });

  if (count > 0) {
    writeAndMirror(rel, src);
    console.log(`Updated dynamic loader ${rel}: ${count} asset(s) -> ?v=${stamp}`);
    totalBumps += count;
  }
}

if (args.length === 0 || args.includes('--sw') || args.includes('sw.js')) {
  const swPath = path.join(ROOT, 'sw.js');
  if (fs.existsSync(swPath)) {
    const sw = fs.readFileSync(swPath, 'utf8');
    const updatedSw = sw.replace(/((?:var|let|const)\s+VERSION\s*=\s*['"])([^'"]+)(['"])/, `$1eaa-offline-${stamp}$3`);
    if (updatedSw !== sw) {
      writeAndMirror('sw.js', updatedSw);
      console.log(`Updated sw.js VERSION -> eaa-offline-${stamp}`);
    }
  }
}

console.log(`Done. Total cache tags updated: ${totalBumps}`);
