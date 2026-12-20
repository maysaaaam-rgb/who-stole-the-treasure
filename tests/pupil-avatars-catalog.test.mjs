import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Cat = require('../js/pupil-avatars-catalog.js');

test('PupilAvatarsCatalog has zero duplicate item IDs and valid Storybook set & starter references', () => {
  const seen = new Set();
  for (const group of Cat.CATALOG) {
    assert.ok(group.key && Array.isArray(group.items) && group.items.length > 0);
    for (const id of group.items) {
      assert.equal(seen.has(id), false, `Duplicate wearable item ID: ${id}`);
      seen.add(id);
      assert.equal(Cat.SLOT_BY_ITEM[id], group.key);
    }
  }

  for (const set of Cat.AVATAR_SETS) {
    for (const id of set.items) {
      assert.ok(seen.has(id) || id.startsWith('pet-'), `Set ${set.id} item missing from CATALOG: ${id}`);
    }
  }

  for (const freeId of Object.keys(Cat.FREE_STARTER_ITEMS)) {
    assert.ok(seen.has(freeId), `Free starter item missing from CATALOG: ${freeId}`);
  }
});

test('PupilAvatarsCatalog prettyName resolves named wearables, pets, and fallback slugs cleanly', () => {
  assert.equal(Cat.prettyName('cs-my-lantern-robe'), 'Lantern Guardian Robe');
  assert.equal(Cat.prettyName('pet-lantern-fox', () => ({ name: 'Lantern Fox' })), 'Lantern Fox');
  assert.equal(Cat.prettyName('hat-super-star'), 'Super Star');
});
