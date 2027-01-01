/* ==========================================================================
   English Adventure Academy — Unified Schedule Module (js/schedule.js)
   Single source of truth for:
     1) Authoritative K12 weekly Cohort slot table (`3A`, `3B`, `4A`, `4B`)
     2) Ship Week slot projection (`shipSlots()`) eliminating 4B drift
     3) Weekend-to-Monday rollover (`defaultSchoolDay`)
     4) Recurring Timetable + dated Calendar event merging (`mergeDayForCohort`)
     5) Dedicated Cloud Document schedule store adapter (`createScheduleStore`)
        decoupled from Boutique configuration
   ========================================================================== */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.EAASchedule = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var CLOUD_ID = 'class-schedule-sync';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DOW_SHORT = { 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri' };

  /* Authoritative K12 weekly Cohort timetable (classId -> weekday 1=Mon..5=Fri -> start times) */
  var K12 = Object.freeze({
    'class-3a': { 1: ['13:30', '14:15'], 2: ['10:30', '11:15'], 4: ['09:45'], 5: ['10:30', '11:15'] },
    'class-3b': { 1: ['16:05'], 3: ['10:30', '11:15'], 4: ['10:30', '11:15'], 5: ['09:00', '09:45'] },
    'class-4a': { 1: ['10:30', '11:15'], 2: ['15:20'], 3: ['14:15', '15:20'], 4: ['16:05', '16:55'] },
    'class-4b': { 2: ['16:05', '16:55'], 3: ['12:45', '13:30'], 4: ['09:00'], 5: ['14:15', '15:20'] }
  });

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function shipSlots() {
    var out = {};
    Object.keys(K12).forEach(function (cid) {
      var slots = [];
      [1, 2, 3, 4, 5].forEach(function (wd) {
        var times = K12[cid][wd] || [];
        times.forEach(function (t) { slots.push(DOW_SHORT[wd] + ' ' + t); });
      });
      out[cid] = slots;
    });
    return out;
  }

  function defaultSchoolDay(now) {
    var d = now instanceof Date ? now : new Date();
    var wd = d.getDay();
    var ref = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var label = 'Today';
    if (wd === 6) {
      wd = 1;
      label = 'Monday';
      ref.setDate(ref.getDate() + 2);
    } else if (wd === 0) {
      wd = 1;
      label = 'Monday';
      ref.setDate(ref.getDate() + 1);
    }
    return { date: ref, wd: wd, day: DAYS[wd], label: label, ymd: ymd(ref) };
  }

  function mergeDayForCohort(opts) {
    opts = opts || {};
    var cohortId = opts.cohortId || '';
    var info = defaultSchoolDay(opts.date || new Date());
    var wd = info.wd;
    var ymdKey = info.ymd;
    var findCatalog = typeof opts.findCatalog === 'function' ? opts.findCatalog : function () { return null; };
    var linksOf = typeof opts.linksOf === 'function' ? opts.linksOf : function () { return []; };

    var calAll = Array.isArray(opts.calendarEvents) ? opts.calendarEvents : [];
    var calEvs = calAll.filter(function (ev) { return ev && ev.date === ymdKey && ev.classId === cohortId; });
    var calByTime = {};
    calEvs.forEach(function (ev) { if (ev.time) calByTime[ev.time] = ev; });

    var ttAll = opts.timetable || {};
    var fbAll = opts.fallbackTimetable || {};
    var tt = ttAll[cohortId] || fbAll[cohortId] || {};
    var rawSlots = (tt[wd] && tt[wd].length) ? tt[wd] : ((fbAll[cohortId] && fbAll[cohortId][wd]) || []);
    var sortedSlots = rawSlots.slice().sort(function (x, y) { return String(x.t || '').localeCompare(String(y.t || '')); });

    var usedTimes = {};
    var list = sortedSlots.map(function (e) {
      var c = e.l ? findCatalog(e.l) : null;
      var ev = e.t ? calByTime[e.t] : null;
      if (e.t) usedTimes[e.t] = 1;
      var evRoute = null, evIcon = null;
      if (ev) {
        var links = linksOf(ev);
        if (links && links.length) evRoute = links[0][1];
        evIcon = ev.type === 'quiz' ? '📝' : ev.type === 'alice' ? '🫖' : (c ? c.icon : '🎤');
      }
      return {
        time: e.t || '',
        icon: evIcon || (c ? c.icon : '📖'),
        title: (ev && ev.title) ? ev.title : (c ? c.title : (e.x || 'Lesson')),
        route: evRoute || (c ? c.route : null),
        view: c ? c.view : null
      };
    });

    calEvs.forEach(function (ev) {
      if (ev.time && usedTimes[ev.time]) return;
      var links = linksOf(ev);
      list.push({
        time: ev.time || '',
        icon: ev.type === 'quiz' ? '📝' : ev.type === 'alice' ? '🫖' : '🎤',
        title: ev.title || 'Lesson',
        route: (links && links.length) ? links[0][1] : null,
        view: null
      });
    });

    list.sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });
    var hasAny = Object.keys(tt).some(function (k) { return (tt[k] || []).length; }) || list.length > 0;
    return { label: info.label, day: info.day, ymd: ymdKey, list: list, set: hasAny };
  }

  /**
   * Independent schedule store backed by its own CloudDocument adapter so
   * schedule edits stop colliding with Boutique config timestamps.
   */
  function createScheduleStore(cloudDocAdapter, fallbackStore) {
    function readDoc() {
      if (cloudDocAdapter && typeof cloudDocAdapter.read === 'function') {
        var d = cloudDocAdapter.read();
        if (d && typeof d === 'object') return d;
      }
      return null;
    }
    function writeDoc(next) {
      if (cloudDocAdapter && typeof cloudDocAdapter.write === 'function') {
        cloudDocAdapter.write(next);
        return true;
      }
      return false;
    }
    return {
      CLOUD_ID: CLOUD_ID,
      getTimetable: function () {
        var d = readDoc();
        if (d && d.timetable) return d.timetable;
        return (fallbackStore && fallbackStore.getTimetable) ? fallbackStore.getTimetable() : {};
      },
      setTimetable: function (tt) {
        var d = readDoc();
        if (d) { writeDoc(Object.assign({}, d, { timetable: tt || {}, updatedAt: Date.now() })); return; }
        if (fallbackStore && fallbackStore.setTimetable) fallbackStore.setTimetable(tt);
      },
      getCalendar: function () {
        var d = readDoc();
        if (d && Array.isArray(d.calendar)) return d.calendar;
        return (fallbackStore && fallbackStore.getCalendar) ? fallbackStore.getCalendar() : [];
      },
      setCalendar: function (list) {
        var d = readDoc();
        if (d) { writeDoc(Object.assign({}, d, { calendar: Array.isArray(list) ? list : [], updatedAt: Date.now() })); return; }
        if (fallbackStore && fallbackStore.setCalendar) fallbackStore.setCalendar(list);
      }
    };
  }

  return {
    CLOUD_ID: CLOUD_ID,
    DAYS: DAYS,
    K12: K12,
    shipSlots: shipSlots,
    ymd: ymd,
    defaultSchoolDay: defaultSchoolDay,
    mergeDayForCohort: mergeDayForCohort,
    createScheduleStore: createScheduleStore
  };
});
