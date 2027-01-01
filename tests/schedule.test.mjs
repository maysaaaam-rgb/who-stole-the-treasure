import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

test('EAASchedule: single authoritative K12 table fixes Cohort 4B drift across all views', () => {
  const S = require('../js/schedule.js');
  assert.equal(S.CLOUD_ID, 'class-schedule-sync');
  assert.deepEqual(S.K12['class-4b'], {
    2: ['16:05', '16:55'],
    3: ['12:45', '13:30'],
    4: ['09:00'],
    5: ['14:15', '15:20']
  });
  const ship = S.shipSlots();
  assert.deepEqual(ship['class-4b'], [
    'tue 16:05', 'tue 16:55', 'wed 12:45', 'wed 13:30', 'thu 09:00', 'fri 14:15', 'fri 15:20'
  ]);
  assert.equal(ship['class-3a'].length, 7);
  assert.equal(ship['class-3b'].length, 7);
  assert.equal(ship['class-4a'].length, 7);
  assert.equal(ship['class-4b'].length, 7);
});

test('EAASchedule: defaultSchoolDay rolls weekends forward to Monday', () => {
  const S = require('../js/schedule.js');
  const sat = S.defaultSchoolDay(new Date(2027, 0, 2)); // Sat 2 Jan
  assert.equal(sat.label, 'Monday');
  assert.equal(sat.wd, 1);
  assert.equal(sat.ymd, '2027-01-04');

  const sun = S.defaultSchoolDay(new Date(2027, 0, 3)); // Sun 3 Jan
  assert.equal(sun.label, 'Monday');
  assert.equal(sun.ymd, '2027-01-04');

  const wed = S.defaultSchoolDay(new Date(2027, 0, 6)); // Wed 6 Jan
  assert.equal(wed.label, 'Today');
  assert.equal(wed.wd, 3);
  assert.equal(wed.ymd, '2027-01-06');
});

test('EAASchedule: mergeDayForCohort overrides recurring slots with dated events without duplicates', () => {
  const S = require('../js/schedule.js');
  const res = S.mergeDayForCohort({
    cohortId: 'class-4b',
    date: new Date(2027, 0, 5), // Tue
    timetable: { 'class-4b': { 2: [{ t: '16:05', l: 'u1' }, { t: '16:55', l: 'u2' }] } },
    calendarEvents: [
      { date: '2027-01-05', time: '16:05', classId: 'class-4b', type: 'quiz', title: 'Unit 4 Quiz' },
      { date: '2027-01-05', time: '17:40', classId: 'class-4b', type: 'speaking', title: 'Extra Club' },
      { date: '2027-01-05', time: '10:30', classId: 'class-3a', type: 'lesson', title: 'Other Class' }
    ],
    findCatalog: (id) => ({ icon: '📖', title: 'Catalog ' + id, route: id + '.html' }),
    linksOf: (ev) => [['Open', ev.type + '.html']]
  });
  assert.equal(res.list.length, 3);
  assert.equal(res.list[0].time, '16:05');
  assert.equal(res.list[0].title, 'Unit 4 Quiz');
  assert.equal(res.list[0].route, 'quiz.html');
  assert.equal(res.list[1].time, '16:55');
  assert.equal(res.list[1].title, 'Catalog u2');
  assert.equal(res.list[2].time, '17:40');
  assert.equal(res.list[2].title, 'Extra Club');
});

test('EAASchedule: createScheduleStore uses its own CloudDocument adapter instead of Boutique config', () => {
  const S = require('../js/schedule.js');
  let docData = { timetable: {}, calendar: [] };
  let docSaves = 0;
  let boutiqueSaves = 0;
  const cloudDoc = {
    read: () => docData,
    write: (next) => { docData = next; docSaves++; }
  };
  const fallback = {
    getTimetable: () => ({ 'class-3a': { 1: [] } }),
    setTimetable: () => { boutiqueSaves++; },
    getCalendar: () => [],
    setCalendar: () => { boutiqueSaves++; }
  };
  const store = S.createScheduleStore(cloudDoc, fallback);
  store.setTimetable({ 'class-4b': { 4: [{ t: '09:00', x: 'English' }] } });
  store.setCalendar([{ id: 'e1', date: '2027-01-07', title: 'Review' }]);
  assert.equal(docSaves, 2);
  assert.equal(boutiqueSaves, 0, 'schedule writes must not touch Boutique config');
  assert.equal(store.getTimetable()['class-4b'][4][0].t, '09:00');
  assert.equal(store.getCalendar()[0].id, 'e1');
});

test('Regression: platform-nav SHIP_SLOTS fixes 4B drift and CalendarView.eventsFor does not mutate st.cls', () => {
  const nav = fs.readFileSync('js/platform-nav.js', 'utf8');
  assert.ok(!nav.includes("'mon 09:45', 'tue 09:00', 'tue 09:45'"), 'old wrong 4B times must be removed from platform-nav.js');
  assert.match(nav, /EAASchedule\.shipSlots/);

  const cal = fs.readFileSync('js/calendar-view.js', 'utf8');
  assert.ok(!/eventsFor:\s*function\s*\(date\)\s*\{\s*var keep = st\.cls;\s*st\.cls = 'all'/.test(cal), 'eventsFor must not mutate st.cls filter state');
});
