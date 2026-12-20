import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const StoreWallet = require('../js/store-wallet.js');

test('StoreWallet enforces high-water earnedHigh coin protection when XP drops and clamps negative grants at 0', () => {
  let xp = 250; // 25 coins at 10 XP/coin
  const state = {};
  let saves = 0;
  const svc = StoreWallet.createWalletService({
    getState: () => state,
    getStudentTotalXP: () => xp,
    onSave: () => { saves++; }
  });

  assert.equal(svc.balance('s1'), 25);

  // Lowering XP later must NOT take away already-earned coins
  xp = 100;
  assert.equal(svc.balance('s1'), 25);

  // Grant +10 coins -> 35
  const g1 = svc.grant('s1', 10, 'Great teamwork');
  assert.equal(g1.success, true);
  assert.equal(g1.balance, 35);
  assert.equal(saves, 1);
  assert.equal(svc.hasGrant('s1', 'teamwork'), true);

  // Spend 15 -> 20, then refund 15 -> 35
  svc.spend('s1', 15, 'item', 'Bought hat', 'hat-1');
  assert.equal(svc.balance('s1'), 20);
  svc.refund('s1', 15, 'Refunded hat', 'hat-1');
  assert.equal(svc.balance('s1'), 35);

  // Taking more coins than balance clamps cleanly at 0 (never negative)
  const gNeg = svc.grant('s1', -999, 'Reset');
  assert.equal(gNeg.success, true);
  assert.equal(gNeg.amount, -35);
  assert.equal(gNeg.balance, 0);
  assert.equal(svc.grant('s1', -5, 'Empty').success, false);
});

test('StoreWallet boxTierInfo maps display aliases and ensureStoreData preserves canonical prices', () => {
  assert.equal(StoreWallet.boxTierInfo('SILVER').name, 'Silver Box');
  assert.equal(StoreWallet.boxTierInfo('GOLD').name, 'Gold Box');
  assert.equal(StoreWallet.boxTierInfo('DIAMOND').name, 'Diamond Box');

  const state = {};
  const d = StoreWallet.ensureStoreData(state);
  assert.deepEqual(d.config.itemPrices, { common: 15, rare: 30, epic: 55, legendary: 85, mythic: 120 });
  assert.deepEqual(d.config.boxPrices, { BRONZE: 14, WOODEN: 25, GILDED: 50, CELESTIAL: 85 });
});
