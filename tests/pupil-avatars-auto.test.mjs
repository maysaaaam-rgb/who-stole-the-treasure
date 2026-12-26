import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadAvatarsSandbox(initialState = {}) {
  const storage = new Map();
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Date,
    JSON,
    Math,
    Promise,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    WeakMap,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    location: { hostname: 'localhost', pathname: '/index.html', search: '' },
    document: {
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => ({ style: {}, getContext: () => ({}) }),
      head: { appendChild: () => {} },
      body: { appendChild: () => {} }
    },
    navigator: {},
    schoolStore: {
      state: { students: initialState.students || [] },
      getStudents: () => initialState.students || [],
      getStudentById: (id) => (initialState.students || []).find((s) => s.id === id) || null,
      getMonsterProfile: (id) => (initialState.profiles && initialState.profiles[id]) || { equipped: {} },
      getActiveClass: () => ({ id: 'class-4a' })
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const catCode = fs.readFileSync(new URL('../js/pupil-avatars-catalog.js', import.meta.url), 'utf8');
  vm.runInContext(catCode, sandbox, { filename: 'js/pupil-avatars-catalog.js' });
  const avCode = fs.readFileSync(new URL('../js/pupil-avatars.js', import.meta.url), 'utf8');
  vm.runInContext(avCode, sandbox, { filename: 'js/pupil-avatars.js' });
  return sandbox;
}

test('pictureTodo adds new-pet, pet-changed, clothes-changed, studio-order, and ignores shoes/legs/auras/useBasePixar', () => {
  const sb = loadAvatarsSandbox();
  const PA = sb.PupilAvatars;
  assert.equal(typeof PA._computePictureTodoFromSnapshot, 'function');

  const items = PA._computePictureTodoFromSnapshot({
    studentIds: ['student-4a-319', 'student-4a-341', 'student-4a-311', 'student-3b-215', 'student-3a-227', 'student-4a-300', 'student-3b-216'],
    approved: {
      // Matches painted pet & clothes -> NOT in list
      'student-4a-319': { petPic: { pet: 'pet-hal-cat', wear: 'cs-fairy-wings,hat-star-clip', at: '2026-12-24T12:00:00Z' } },
      // Changed pet -> IN list (pet-changed)
      'student-4a-341': { petPic: { pet: 'pet-crew-black', wear: 'cs-vamp-cape,cs-wiz-staff', at: '2026-12-24T12:00:00Z' } },
      // Matches painted pet, only added shoes/legs -> NOT in list
      'student-4a-311': { petPic: { pet: 'pet-hero-cinnamoroll', wear: 'hat-flower', at: '2026-12-24T12:00:00Z' } },
      // useBasePixar is ON -> SKIPPED
      'student-3b-215': { useBasePixar: true },
      // No pet and no above-waist clothes -> SKIPPED
      'student-3a-227': {},
      // No pet, above-waist clothes changed from customWear -> IN list (clothes-changed)
      'student-4a-300': { customPortrait: true, customWear: 'hat-star-clip' },
      // Pending Avatar Studio order -> IN list (studio-order)
      'student-3b-216': {}
    },
    orders: [
      { id: 'pxo-1', studentId: 'student-3b-216', status: 'pending', items: { hat: 'hat-crown' }, note: 'sparkly', at: 1700000000000 }
    ],
    prevItems: [],
    getPet: (id) => ({
      'student-4a-319': 'pet-hal-cat',
      'student-4a-341': 'pet-crew-orange',
      'student-4a-311': 'pet-hero-cinnamoroll',
      'student-3b-215': 'pet-baby-black',
      'student-3a-227': '',
      'student-4a-300': '',
      'student-3b-216': ''
    }[id] || ''),
    getWear: (id) => ({
      'student-4a-319': 'cs-fairy-wings,hat-star-clip',
      'student-4a-341': 'cs-vamp-cape,cs-wiz-staff',
      'student-4a-311': 'av-legs-jeans,av-shoes-sneakers,hat-flower',
      'student-3b-215': 'hat-flower',
      'student-3a-227': 'av-shoes-sneakers',
      'student-4a-300': 'clothing-scarf,hat-star-clip',
      'student-3b-216': ''
    }[id] || ''),
    hasCustom: (id) => id === 'student-4a-300',
    nowIso: '2026-12-24T12:30:00.000Z'
  });

  const byId = Object.fromEntries(items.map((x) => [x.studentId, x]));
  assert.equal(byId['student-4a-319'], undefined, 'matching petPic must not join todo');
  assert.equal(byId['student-4a-311'], undefined, 'shoes/legs alone must not join todo');
  assert.equal(byId['student-3b-215'], undefined, 'useBasePixar must skip todo');
  assert.equal(byId['student-3a-227'], undefined, 'no pet + only shoes must skip todo');

  assert.equal(byId['student-4a-341'].reason, 'pet-changed');
  assert.equal(byId['student-4a-341'].petId, 'pet-crew-orange');
  assert.equal(byId['student-4a-300'].reason, 'clothes-changed');
  assert.equal(byId['student-3b-216'].reason, 'studio-order');
  assert.equal(byId['student-3b-216'].orderId, 'pxo-1');

  // Verify zero pupil names or personal info leak into entries
  for (const entry of items) {
    assert.equal('name' in entry, false);
    assert.equal('studentName' in entry, false);
  }
});

test('pictureTodo removes pupil when they change back to a look that already matches petPic', () => {
  const sb = loadAvatarsSandbox();
  const PA = sb.PupilAvatars;

  const prev = [{
    studentId: 'student-4a-319',
    petId: 'pet-crew-orange',
    clothesIds: ['cs-fairy-wings', 'hat-star-clip'],
    reason: 'pet-changed',
    since: '2026-12-24T12:00:00Z',
    lookKey: 'pet-crew-orange|cs-fairy-wings,hat-star-clip'
  }];

  const afterBack = PA._computePictureTodoFromSnapshot({
    studentIds: ['student-4a-319'],
    approved: {
      'student-4a-319': { petPic: { pet: 'pet-hal-cat', wear: 'cs-fairy-wings,hat-star-clip', at: '2026-12-24T11:00:00Z' } }
    },
    prevItems: prev,
    getPet: () => 'pet-hal-cat',
    getWear: () => 'cs-fairy-wings,hat-star-clip',
    hasCustom: () => true
  });

  assert.equal(afterBack.length, 0, 'changing back to matching petPic removes pupil from todo');
});

test('petPainted follows the picture on the screen, and the todo list still sees every change', async () => {
  const sb = loadAvatarsSandbox({
    students: [{ id: 'student-4a-319', firstName: 'Pupil 319', classId: 'class-4a' }],
    profiles: {
      'student-4a-319': { equipped: { pet: 'pet-hal-cat', hat: 'hat-star-clip', aura: 'aura-gold' } }
    }
  });
  const PA = sb.PupilAvatars;
  const fakeImg = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';

  // Before approval, petPainted is false
  assert.equal(PA.petPainted('student-4a-319'), false);

  // Mock writable cloudDocuments so approveReadyPicture succeeds in memory
  const savedRows = {};
  sb.cloudDocuments = {
    isAvailable: () => true,
    load: async () => null,
    save: async (id, payload) => { savedRows[id] = payload; return { saved: true }; },
    saveRawBatch: async (arr) => { arr.forEach((e) => { savedRows[e.id] = e.raw; }); return { saved: true }; },
    loadRawBatch: async () => ({})
  };

  const lk = PA.currentLookKey('student-4a-319');
  const res = await PA.approveReadyPicture({
    studentId: 'student-4a-319',
    petId: 'pet-hal-cat',
    clothesIds: ['hat-star-clip'],
    lookKey: lk,
    dataUrl: fakeImg
  });
  assert.equal(res.ok, true);
  assert.ok(savedRows['class-pupil-pixar-pet-student-4a-319'], 'writes to separate pet row');
  assert.equal(savedRows['class-pupil-avatar-custom-student-4a-319'], undefined, 'never overwrites custom row');
  assert.equal(PA.petPainted('student-4a-319'), true);
  assert.equal(PA.pixarFor('student-4a-319'), fakeImg);

  // Shop preview option skips painted pet so preview never shows two pets
  assert.notEqual(PA.pixarFor('student-4a-319', { skipPetPainted: true }), fakeImg);

  // Changing aura only keeps petPainted true
  sb.schoolStore.state.students[0].aura = 'aura-fire';
  assert.equal(PA.petPainted('student-4a-319'), true);

  // Changing pet: the picture without a pet is fetched, petPainted turns false, and the pupil is back in todo
  const baseImg = fakeImg + 'BASE';
  sb.cloudDocuments.loadRawBatch = async (ids) => Object.fromEntries(ids.filter((i) => i === 'class-pupil-pixar-student-4a-319').map((i) => [i, baseImg]));
  sb.schoolStore.getMonsterProfile = () => ({ equipped: { pet: 'pet-crew-orange', hat: 'hat-star-clip' } });
  assert.equal(PA.pixarFor('student-4a-319'), fakeImg, 'never an empty picture while the other one loads');
  await PA.ensurePicture('student-4a-319');
  assert.equal(PA.pixarFor('student-4a-319'), baseImg, 'still a finished picture');
  assert.equal(PA.petPainted('student-4a-319'), false);
  assert.equal(PA.pictureTodo().some((x) => x.studentId === 'student-4a-319'), true);

  // Changing back restores petPainted true and removes pupil from todo
  sb.schoolStore.getMonsterProfile = () => ({ equipped: { pet: 'pet-hal-cat', hat: 'hat-star-clip' } });
  assert.equal(PA.petPainted('student-4a-319'), true);
  assert.equal(PA.pictureTodo().some((x) => x.studentId === 'student-4a-319'), false);

  // Approve rejects mismatched lookKey and keeps pupil on list
  const mismatch = await PA.approveReadyPicture({
    studentId: 'student-4a-319',
    petId: 'pet-crew-orange',
    clothesIds: ['hat-star-clip'],
    lookKey: 'pet-crew-orange|hat-star-clip',
    dataUrl: fakeImg
  });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.mismatch, true);
});

test('approveReadyPicture supports ready-bundle-shirts.json (base and custom shirtRecolor without overwriting pet)', async () => {
  const sb = loadAvatarsSandbox({
    students: [{ id: 'student-4a-313', firstName: 'Pupil 313', classId: 'class-4a' }],
    profiles: {
      'student-4a-313': { equipped: { pet: 'pet-hal-ghost', hat: 'hat-ribbon-bow' } }
    }
  });
  const PA = sb.PupilAvatars;
  const baseImg = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/BASE';
  const customImg = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/CUST';
  const savedRows = {};
  sb.cloudDocuments = {
    isAvailable: () => true,
    load: async () => null,
    save: async (id, payload) => { savedRows[id] = payload; return { saved: true }; },
    saveRawBatch: async (arr) => { arr.forEach((e) => { savedRows[e.id] = e.raw; }); return { saved: true }; },
    loadRawBatch: async () => ({})
  };

  const rBase = await PA.approveReadyPicture({
    studentId: 'student-4a-313',
    kind: 'base',
    shirtRecolor: true,
    shirtColour: 'white (#ffffff)',
    dataUrl: baseImg
  });
  assert.equal(rBase.ok, true);
  assert.equal(rBase.kind, 'base');
  assert.equal(savedRows['class-pupil-pixar-student-4a-313'], baseImg);
  assert.equal(PA.pictureNowFor('student-4a-313', 'base'), baseImg);

  const rCust = await PA.approveReadyPicture({
    studentId: 'student-4a-313',
    kind: 'custom',
    shirtRecolor: true,
    shirtColour: 'white (#ffffff)',
    clothesIds: ['hat-ribbon-bow'],
    dataUrl: customImg
  });
  assert.equal(rCust.ok, true);
  assert.equal(rCust.kind, 'custom');
  assert.equal(savedRows['class-pupil-avatar-custom-student-4a-313'], customImg);
  assert.equal(PA.pictureNowFor('student-4a-313', 'custom'), customImg);
});

test('buying clothes or a pet never brings the old avatar back', async () => {
  const id = 'student-4a-319', img = (k) => 'data:image/webp;base64,' + k;
  const worn = { pet: 'pet-hal-cat', hat: 'hat-star-clip' };
  const sb = loadAvatarsSandbox({ students: [{ id, firstName: 'Pupil 319', classId: 'class-4a' }], profiles: { [id]: { equipped: worn } } });
  const PA = sb.PupilAvatars, asked = [];
  sb.cloudDocuments = {
    isAvailable: () => true, load: async () => null, save: async () => ({ saved: true }), saveRawBatch: async () => ({ saved: true }),
    loadRawBatch: async (ids) => { asked.push(...ids); return Object.fromEntries(ids.filter((i) => /pixar-student|custom/.test(i)).map((i) => [i, img(/custom/.test(i) ? 'CUSTOM' : 'BASE')])); }
  };
  await PA.approveReadyPicture({ studentId: id, petId: 'pet-hal-cat', clothesIds: ['hat-star-clip'], lookKey: PA.currentLookKey(id), dataUrl: img('PET') });

  worn.hat = 'cs-pirate-hat';                       // new clothes, same pet
  assert.equal(PA.pixarFor(id), img('PET'));
  assert.equal(PA.petPainted(id), true, 'no second pet');
  assert.deepEqual([...PA.notPaintedYet(id)], ['cs-pirate-hat']);
  await PA.ensurePicture(id);
  assert.equal(asked.length, 0, 'nothing extra is downloaded');
  assert.equal(PA.pictureTodo().some((x) => x.studentId === id), true);

  worn.pet = 'pet-crew-orange';                     // new pet
  await PA.ensurePicture(id);
  assert.equal(PA.pixarFor(id), img('BASE'));
  assert.equal(PA.petPainted(id), false);
  delete worn.pet; await PA.ensurePicture(id);      // pet taken off
  assert.equal(PA.pixarFor(id), img('BASE'));
});

test('when the cloud does not answer, the last finished picture stays', async () => {
  const id = 'student-4a-319', worn = { pet: 'pet-hal-cat' }, pic = 'data:image/webp;base64,PET';
  const sb = loadAvatarsSandbox({ students: [{ id, firstName: 'Pupil 319', classId: 'class-4a' }], profiles: { [id]: { equipped: worn } } });
  const PA = sb.PupilAvatars;
  sb.cloudDocuments = { isAvailable: () => true, load: async () => null, save: async () => ({ saved: true }), saveRawBatch: async () => ({ saved: true }), loadRawBatch: async () => { throw new Error('offline'); } };
  await PA.approveReadyPicture({ studentId: id, petId: 'pet-hal-cat', clothesIds: [], lookKey: PA.currentLookKey(id), dataUrl: pic });
  worn.pet = 'pet-crew-orange';
  await PA.ensurePicture(id);
  assert.equal(PA.pixarFor(id), pic);
  assert.equal(PA.petPainted(id), true, 'one pet only');
});
