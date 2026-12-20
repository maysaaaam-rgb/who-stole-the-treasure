import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FloorRuntime = require('../season2/floor-runtime.js');

function createMemoryStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] || null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); }
  };
}

test('FloorScoring calcFairXp scores 2 per spoken word + 1 per clicked-only word', () => {
  assert.equal(FloorRuntime.calcFairXp(10, 15), 25);
  assert.equal(FloorRuntime.calcFairXp(12, 8), 24);
  assert.equal(FloorRuntime.calcFairXp(0, 9), 9);
  assert.equal(FloorRuntime.calcFairXp(-3, 0), 0);
});

test('FloorScoring deduplicates repeat pupil rows, applies Co-Champion lock, and assigns dense ranks', () => {
  const rows = [
    { cls: '3A', studentId: 'student-3a-206', firstName: 'Pupil A', spokenCount: 40, wordsStudied: 50, trainingXp: 90, c1Id: 'animals' },
    { cls: '3A', studentId: 'student-3a-206', firstName: 'Pupil A', spokenCount: 55, wordsStudied: 60, trainingXp: 115, c2Id: 'food' },
    { cls: '3A', studentId: 'student-3a-209', firstName: 'Pupil B', spokenCount: 50, wordsStudied: 58, trainingXp: 108, c1Id: 'sports' },
    { cls: '3B', studentId: 'student-3b-220', firstName: 'Ali D.', spokenCount: 20, wordsStudied: 30, trainingXp: 50 },
    { cls: '3B', studentId: '', firstName: 'Ali D.', spokenCount: 25, wordsStudied: 30, trainingXp: 55 },
    { cls: '4A', studentId: 'student-4a-301', firstName: 'Zeynep K.', spokenCount: 10, wordsStudied: 12, trainingXp: 22 }
  ];

  const deduped = FloorRuntime.deduplicateSubmissions(rows);
  assert.equal(deduped.length, 4);

  const locked = FloorRuntime.applyCoChampionLock(deduped);
  const ranked = FloorRuntime.rankEntries(locked);

  // Co-Champions both tied at #1 with shared peak 115 XP / 55 spoken
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[1].rank, 1);
  assert.equal(ranked[0].trainingXp, 115);
  assert.equal(ranked[1].trainingXp, 115);
  assert.equal(ranked[0].spokenCount, 55);
  assert.equal(ranked[1].spokenCount, 55);

  // Dense rank continues at #2 (Silver) and #3 (Bronze)
  assert.equal(ranked[2].rank, 2);
  assert.equal(ranked[2].studentId, 'student-3b-220');
  assert.equal(ranked[2].trainingXp, 55);
  assert.equal(ranked[3].rank, 3);
  assert.equal(ranked[3].studentId, 'student-4a-301');
});

test('FloorAvatarCache unifies normTr keys and still resolves legacy normSlug cache entries', () => {
  const cache = FloorRuntime.createEmptyAvatarCache();
  FloorRuntime.putAvatarCacheEntry(cache, {
    studentId: 'student-3a-210',
    cls: '3A',
    fullName: 'Şükrü Ç.',
    firstName: 'Şükrü',
    dataUrl: 'data:image/webp;base64,AAA'
  });

  // Exact normTr lookup works across Turkish diacritics & spaces
  assert.equal(
    FloorRuntime.lookupAvatar(cache, { cls: '3A', fullName: 'Şükrü Ç.', firstName: 'Şükrü' }),
    'data:image/webp;base64,AAA'
  );
  // Lookup by studentId works
  assert.equal(
    FloorRuntime.lookupAvatar(cache, { studentId: 'student-3a-210', cls: '3A' }),
    'data:image/webp;base64,AAA'
  );

  // Backward-compatible read of old normSlug key ('3A|alid') written before Milestone 2
  const legacyCache = { byId: {}, byExact: { '3A|alid': 'data:image/webp;base64,LEGACY' }, byFirst: {} };
  assert.equal(
    FloorRuntime.lookupAvatar(legacyCache, { cls: '3A', fullName: 'Ali D.', firstName: 'Ali' }),
    'data:image/webp;base64,LEGACY'
  );
});

test('FloorHost detects teacher session and creates consistent standalone host from storage + cloudMirror', () => {
  const local = createMemoryStorage({
    eaa_device_trust_v2: 'trusted',
    eaa_master_school_v6: JSON.stringify({
      activeClassId: 'class-3a',
      classes: [
        { id: 'class-3a', name: '3A', grade: '3' },
        { id: 'class-store-sync', name: 'System', grade: 'System', archived: true }
      ],
      students: [
        { id: 'student-3a-201', classId: 'class-3a', name: 'Pupil 201', xp: 850 }
      ],
      xpTransactions: []
    })
  });
  const session = createMemoryStorage();

  assert.equal(FloorRuntime.isTeacherSession({ storage: local, sessionStorage: session, search: '' }), true);
  // Unauthenticated ?mod=1 / ?teacher=1 query parameters must NOT grant teacher session
  assert.equal(FloorRuntime.isTeacherSession({ storage: createMemoryStorage(), sessionStorage: session, search: '?mod=1' }), false);
  assert.equal(FloorRuntime.isTeacherSession({ storage: createMemoryStorage(), sessionStorage: session, search: '?teacher=1' }), false);
  assert.equal(FloorRuntime.isTeacherSession({ storage: createMemoryStorage(), sessionStorage: session, search: '' }), false);

  const queuedCalls = [];
  const host = FloorRuntime.createStandaloneHost({
    storage: local,
    cloudMirror: { classes: null, students: null, xpTransactions: null },
    queueXp: (sid, amt, reason) => { queuedCalls.push({ sid, amt, reason }); return { success: true }; }
  });

  assert.equal(host.getActiveClass().id, 'class-3a');
  assert.equal(host.getStudentsByClass('class-3a').length, 1);
  // Consistent clamped level math (not hardcoded 10)
  assert.equal(host.calculateMonsterState('student-3a-201').currentLevel, 9);

  host.giveXP('student-3a-201', 25, 'Lantern Floor');
  assert.equal(queuedCalls.length, 1);
  assert.equal(queuedCalls[0].amt, 25);
});
