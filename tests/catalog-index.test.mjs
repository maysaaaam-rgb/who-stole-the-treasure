import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CatalogIndex = require('../js/catalog-index.js');

const SAMPLE_REGISTRY = [
  { id: 'slingshot2d', aliases: ['lantern-slingshot', 'slingshot'], title: 'Lantern Slingshot Pro', route: 'games/slingshot2d/index.html', icon: '🏹' },
  { id: 'motion-arena', aliases: ['ar-arena'], title: 'Lantern Motion Arena', route: 'games/motion-arena/index.html', icon: '🖐️' },
  { id: 'season2-winter-speaking', title: 'Winter Speaking Show', route: 'season2-winter-speaking/index.html', icon: '❄️' }
];

test('CatalogIndex resolves entries by canonical ID or alias', () => {
  assert.equal(CatalogIndex.findById('slingshot2d', SAMPLE_REGISTRY).route, 'games/slingshot2d/index.html');
  assert.equal(CatalogIndex.findById('lantern-slingshot', SAMPLE_REGISTRY).id, 'slingshot2d');
  assert.equal(CatalogIndex.findById('ar-arena', SAMPLE_REGISTRY).id, 'motion-arena');
  assert.equal(CatalogIndex.findById('nonexistent', SAMPLE_REGISTRY), null);
});

test('CatalogIndex resolves structured catalogIds first and legacy prose URLs cleanly in priority order', () => {
  const structuredEvent = {
    title: 'Monday Speaking Show',
    note: 'Warm-up + team fortress finale.',
    classId: 'class-3a',
    catalogIds: ['season2-winter-speaking', 'slingshot2d']
  };
  const links = CatalogIndex.resolveEventLinks(structuredEvent, SAMPLE_REGISTRY);
  assert.equal(links.length, 2);
  assert.equal(links[0][1], 'season2-winter-speaking/index.html');
  assert.equal(links[1][1], 'games/slingshot2d/index.html');

  // Legacy prose-embedded URL event still extracts and sorts lesson before game before plan
  const legacyEvent = {
    title: 'Winter Speaking & Slingshot',
    note: 'Plan: lesson-plans/G3-Plan.pdf · Open season2-winter-speaking/index.html?grade=g3 and games/slingshot2d/index.html',
    classId: 'class-3a'
  };
  const legacyLinks = CatalogIndex.resolveEventLinks(legacyEvent, SAMPLE_REGISTRY);
  assert.equal(legacyLinks[0][0], '❄️ Winter Speaking Show');
  assert.equal(legacyLinks[1][0], '🏹 Lantern Slingshot Pro');
  assert.equal(legacyLinks[2][0], '📋 Plan');
});

test('CatalogIndex cleans inline paths from K12NET text and picks cover scenes + badges', () => {
  const ev = {
    title: 'Hard Winter Speaking Show',
    note: 'Open season2-winter-speaking/index.html?grade=g4 and practise 3-point sentences (Plan: lesson-plans/G4.pdf).',
    type: 'speaking',
    classId: 'class-4a'
  };
  const k12 = CatalogIndex.cleanK12Text(ev);
  assert.equal(k12.includes('.html'), false);
  assert.equal(k12.includes('.pdf'), false);
  assert.ok(k12.includes('Hard Winter Speaking Show'));

  const scene = CatalogIndex.sceneForEvent(ev, 4);
  assert.equal(scene.src, 'season2-winter-speaking/art/g4_hero_weekend.webp');
  assert.equal(scene.cover, true);

  const badge = CatalogIndex.badgeForEvent(ev, 0, 3);
  assert.equal(badge.lbl, 'Speaking Show');
});
