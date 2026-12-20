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
