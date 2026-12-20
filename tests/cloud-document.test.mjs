import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CloudDocument = require('../js/cloud-document.js');

test('CloudDocument reads, merges, and writes documents cleanly via in-memory adapter', async () => {
  const adapter = CloudDocument.createMemoryAdapter();
  const docs = CloudDocument.createDocumentStore({ adapter });

  assert.equal(await docs.load('class-weekly-checks'), null);

  await docs.save('class-weekly-checks', { v: 1, checks: { a: 1 } }, { name: 'Weekly Checks Sync' });
  const loaded = await docs.load('class-weekly-checks');
  assert.deepEqual(loaded, { v: 1, checks: { a: 1 } });

  // Merge-on-save preserves remote fields while applying local updates
  const merged = await docs.mergeAndSave(
    'class-weekly-checks',
    (remote) => ({ v: 1, checks: Object.assign({}, (remote && remote.checks) || {}, { b: 2 }) }),
    { name: 'Weekly Checks Sync' }
  );
  assert.deepEqual(merged.data, { v: 1, checks: { a: 1, b: 2 } });
  assert.equal(merged.saved, true);
});

test('CloudDocument respects read-only / paused auth guard without writing', async () => {
  const adapter = CloudDocument.createMemoryAdapter({ canWrite: () => false });
  const docs = CloudDocument.createDocumentStore({ adapter });

  const res = await docs.save('class-season-sync', { v: 1 }, { name: 'Season Sync' });
  assert.equal(res.saved, false);
  assert.equal(res.paused, true);
  assert.equal(await docs.load('class-season-sync'), null);
});

test('CloudDocument isSystemDocumentRow identifies System/Sync rows to suppress Realtime storms', () => {
  assert.equal(CloudDocument.isSystemDocumentRow({ new: { grade: 'System', archived: true } }), true);
  assert.equal(CloudDocument.isSystemDocumentRow({ new: { grade: 'Sync' } }), true);
  assert.equal(CloudDocument.isSystemDocumentRow({ old: { id: 'class-store-sync', grade: 'System' } }), true);
  assert.equal(CloudDocument.isSystemDocumentRow({ old: { id: 'class-classroom-store-sync' } }), true);
  assert.equal(CloudDocument.isSystemDocumentRow({ old: { id: 'island-lantern-v1' } }), true);
  assert.equal(CloudDocument.isSystemDocumentRow({ new: { id: 'class-3a', name: '3A', grade: '3', archived: false } }), false);
});

test('CloudDocument supports raw batches, prefix listing, and optimistic compareAndSave (CAS) conflict detection', async () => {
  const adapter = CloudDocument.createMemoryAdapter();
  const docs = CloudDocument.createDocumentStore({ adapter });

  // Batch raw save & load (used by pupil-avatars 2D/3D head rows)
  const batchRes = await docs.saveRawBatch([
    { id: 'class-pupil-avatar-head-s1', name: 'Head', raw: 'data:image/webp;base64,AAA' },
    { id: 'class-pupil-avatar-head-s2', name: 'Head', raw: 'data:image/webp;base64,BBB' }
  ]);
  assert.equal(batchRes.saved, true);
  assert.equal(batchRes.count, 2);
  const loadedBatch = await docs.loadRawBatch(['class-pupil-avatar-head-s1', 'class-pupil-avatar-head-s2', 'missing']);
  assert.deepEqual(loadedBatch, {
    'class-pupil-avatar-head-s1': 'data:image/webp;base64,AAA',
    'class-pupil-avatar-head-s2': 'data:image/webp;base64,BBB'
  });

  // Prefix listing (used by island-apply island-* rows)
  await docs.save('island-student-3a-201', { studentId: 'student-3a-201', days: { '2026-12-20': { xp: 20 } } });
  await docs.save('island-student-3a-202', { studentId: 'student-3a-202', days: { '2026-12-20': { xp: 15 } } });
  const pref = await docs.listByPrefix('island-');
  assert.equal(pref.length, 2);

  // Optimistic CAS: first insert (expectedUpdatedAt = null) succeeds
  const first = await docs.compareAndSave('class-island-sync', { applied: { s1: 10 } }, null, { name: 'Island Sync' });
  assert.equal(first.saved, true);
  assert.ok(first.updatedAt);

  // Concurrent stale insert or stale stamp is rejected with conflict: true (never double-awards XP)
  const staleInsert = await docs.compareAndSave('class-island-sync', { applied: { s1: 20 } }, null, { name: 'Island Sync' });
  assert.equal(staleInsert.saved, false);
  assert.equal(staleInsert.conflict, true);

  const meta = await docs.loadWithMeta('class-island-sync');
  assert.equal(meta.updatedAt, first.updatedAt);
  const second = await docs.compareAndSave('class-island-sync', { applied: { s1: 25 } }, meta.updatedAt, { name: 'Island Sync' });
  assert.equal(second.saved, true);
  assert.notEqual(second.updatedAt, meta.updatedAt);

  // Re-using the old stamp fails with conflict: true
  const staleUpdate = await docs.compareAndSave('class-island-sync', { applied: { s1: 99 } }, meta.updatedAt, { name: 'Island Sync' });
  assert.equal(staleUpdate.saved, false);
  assert.equal(staleUpdate.conflict, true);
  assert.deepEqual(await docs.load('class-island-sync'), { applied: { s1: 25 } });
});
