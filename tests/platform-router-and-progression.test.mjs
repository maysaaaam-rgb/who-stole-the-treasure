import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PlatformRouter = require('../js/platform-router.js');
const PupilProgression = require('../js/pupil-progression.js');

test('PlatformRouter resolves all canonical and retired view aliases in one place', () => {
  const router = PlatformRouter.createRouter();

  assert.equal(router.resolveView('classview'), 'board');
  assert.equal(router.resolveView('shop'), 'store-pupil');
  assert.equal(router.resolveView('monster'), 'store-pupil');
  assert.equal(router.resolveView('closet'), 'store-pupil');
  assert.equal(router.resolveView('store'), 'store');
  assert.equal(router.resolveView('island'), 'home');
  assert.equal(router.resolveView('practice'), 'home');
  assert.equal(router.resolveView('treasure'), 'home');
  assert.equal(router.resolveView('today'), 'today');

  // Custom alias registration works and avoids double-wrapping
  router.registerAlias('legacy-hub', 'more');
  assert.equal(router.resolveView('legacy-hub'), 'more');
});

test('PlatformRouter runs ordered onNavigate hooks without monkey-patching or duplicate registration', () => {
  const router = PlatformRouter.createRouter();
  const events = [];

  const unsub1 = router.onNavigate((v) => events.push('hook1:' + v));
  const hook2 = (v) => events.push('hook2:' + v);
  router.onNavigate(hook2);
  router.onNavigate(hook2); // duplicate listener is ignored

  let rendered = null;
  const finalView = router.dispatch('classview', true, (resolved) => {
    rendered = resolved;
    events.push('render:' + resolved);
  });

  assert.equal(finalView, 'board');
  assert.equal(rendered, 'board');
  assert.deepEqual(events, ['render:board', 'hook1:board', 'hook2:board']);

  unsub1();
  events.length = 0;
  router.dispatch('monster', false, (resolved) => events.push('render:' + resolved));
  assert.deepEqual(events, ['render:store-pupil', 'hook2:store-pupil']);
});

test('PupilProgression enforces canonical 1/3/5/7/9 Rarity Gates and 10-Rank progression', () => {
  assert.deepEqual(PupilProgression.ITEM_LEVEL_BY_RARITY, {
    common: 1,
    rare: 3,
    epic: 5,
    legendary: 7,
    mythic: 9
  });

  assert.equal(PupilProgression.rankFor(0).level, 1);
  assert.equal(PupilProgression.rankFor(250).level, 3);
  assert.equal(PupilProgression.rankFor(700).level, 5);
  assert.equal(PupilProgression.rankFor(1500).level, 7);
  assert.equal(PupilProgression.rankFor(3200).level, 9);
  assert.equal(PupilProgression.rankFor(5000).level, 10);

  // Rarity gate for store items uses 1/3/5/7/9 (fixing classroom-store's drifted 1/3/4/5/6)
  assert.equal(PupilProgression.requiredLevelForItem({ id: 'hat-1', rarity: 'epic', unlockType: 'store' }), 5);
  assert.equal(PupilProgression.requiredLevelForItem({ id: 'hat-2', rarity: 'legendary', unlockType: 'store' }), 7);
  assert.equal(PupilProgression.requiredLevelForItem({ id: 'hat-3', rarity: 'mythic', unlockType: 'store' }), 9);
  // Auras require at least EFFECT_LEVEL (3)
  assert.equal(PupilProgression.requiredLevelForItem({ id: 'aura-1', rarity: 'common', slot: 'aura', unlockType: 'store' }), 3);
  // Free starter items are always Lv 1
  assert.equal(PupilProgression.requiredLevelForItem({ id: 'free-1', rarity: 'mythic', free: true }), 1);

  // nextShopTierFor anchors baseXp to current unlocked shop tier (Lv 1 = 0 XP -> Lv 3 = 250 XP)
  // so hitting Lv 2 (100 XP) reports 40% progress toward Lv 3 rather than dropping back to 0%
  const tierAt100 = PupilProgression.nextShopTierFor(100);
  assert.equal(tierAt100.tier.level, 3);
  assert.equal(tierAt100.xpNeeded, 150);
  assert.equal(tierAt100.pct, 40);
});

test('MonsterCostumes lightweight metadata keeps MonsterRenderer & store contracts intact', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(process.cwd(), 'js/monster-costumes-meta.js'), 'utf8'), ctx);
  const MC = ctx.window.MonsterCostumes;
  assert.equal(MC.setOf('cs-gat'), 'chuseok');
  assert.deepEqual({ ...MC.foreground() }, { hat: '', glasses: '', accessory: '' });

  let saved = 0;
  const fakeStore = { state: { monsterItems: [] }, saveState() { saved++; } };
  const added = MC.install(fakeStore);
  assert.equal(added, 75);
  assert.equal(saved, 1);
  // Deep-cloned unlockRequirement so mutating store items does not mutate catalog
  fakeStore.state.monsterItems[0].unlockRequirement.label = 'mutated';
  assert.notEqual(MC.items[0].unlockRequirement.label, 'mutated');
});

test('PupilProgression enforces one Halloween seasonal window (Oct 1 - Nov 7) and unified item ownership', () => {
  const oct15 = new Date(2026, 9, 15);
  const nov07 = new Date(2026, 10, 7);
  const nov08 = new Date(2026, 10, 8);
  const dec20 = new Date(2026, 11, 20);

  assert.equal(PupilProgression.isItemInSeason({ id: 'cs-witch-hat' }, oct15), true);
  assert.equal(PupilProgression.isItemInSeason({ id: 'pet-hal-bat' }, nov07), true);
  assert.equal(PupilProgression.isItemInSeason({ id: 'cs-witch-hat' }, nov08), false);
  assert.equal(PupilProgression.isItemInSeason({ id: 'cs-witch-hat' }, dec20), false);
  assert.equal(PupilProgression.isItemInSeason({ id: 'cs-pirate-hat' }, dec20), true);

  // Unified non-circular ownership check across all pupil sources & equivalent IDs
  const sources = {
    avatarOwned: ['av-hat-crown'],
    approvedWear: { top: 'av-top-hero' },
    unlockedItems: ['cs-pirate-hat'],
    inventory: [{ itemId: 'cs-galaxy-cape' }],
    cosmeticsOwned: ['bg-starlight']
  };
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'av-hat-crown'), true);
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'av-top-hero'), true);
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'av-hat-pirate', ['cs-pirate-hat']), true);
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'cs-galaxy-cape'), true);
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'bg-starlight'), true);
  assert.equal(PupilProgression.resolveItemOwnership(sources, 'av-hat-missing'), false);
});

/* ---- Milestone 8 (#8): Unified Dock & View Metadata inside PlatformRouter ---- */
test('PlatformRouter owns canonical Dock place, title, icon, and Class Island stage metadata with zero store-teacher drift', () => {
  const fs = require('node:fs');
  const router = PlatformRouter.createRouter();

  assert.equal(PlatformRouter.DOCK_ITEMS.length, 7);
  assert.equal(router.placeOf('store-teacher'), 'more');
  assert.equal(router.dockIdOf('store-teacher'), 'more');
  assert.equal(router.placeOf('monster'), 'shop');
  assert.equal(router.dockIdOf('monster'), 'store-pupil');
  assert.equal(router.placeOf('classview'), 'givexp');
  assert.equal(router.dockIdOf('classview'), 'givexp');
  assert.equal(router.placeOf('unknown-future-view'), 'more');
  assert.equal(router.dockIdOf('unknown-future-view'), 'more');

  const meta = router.metaOf('store-teacher');
  assert.equal(meta.title, 'Store settings');
  assert.equal(meta.icon, 'platform-art/dock/more/store-settings.webp');
  assert.equal(meta.place, 'more');
  assert.equal(meta.dockId, 'more');
  assert.equal(meta.stage.preset, 'shop');

  assert.equal(router.stageOf('board').preset, 'amphitheater');
  assert.equal(router.stageOf('unknown-view').preset, 'overview');

  const shellSrc = fs.readFileSync('js/island-shell.js', 'utf8');
  const navSrc = fs.readFileSync('js/platform-nav.js', 'utf8');
  assert.match(shellSrc, /platformRouter\.metaOf|platformRouter\.dockIdOf/);
  assert.match(shellSrc, /platformRouter\.stageOf/);
  assert.match(navSrc, /platformRouter\.placeOf/);
  assert.ok(!/views:\s*\[[^\]]*'store-pupil'[^\]]*'store-teacher'/.test(shellSrc), 'island-shell.js fallback must not place store-teacher in Shop');
});
