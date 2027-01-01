/* Teacher calendar (sidebar: 📅 Calendar). Month and Week views of: the lessons of every class (from the weekly timetable, or the k12 timetable until it is set),
   the plan of the week (Unit 4, Alice, quizzes), birthdays (first names only), meetings and anything the teacher adds.
   Events are kept in the Classroom Store settings, so they sync to the cloud like the timetable. No pupil names are stored in events. */
(function (root) {
  'use strict';
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var TYPES = {
    lesson: ['📖', 'Lesson', '#94a3b8'], unit4: ['📘', 'Unit 4', '#38bdf8'], alice: ['🫖', 'Alice', '#f472b6'], quiz: ['📝', 'Quiz', '#f59e0b'],
    book: ['📗', 'Gov book', '#10b981'], unit5: ['📙', 'Unit 5', '#a855f7'], speaking: ['🎤', 'Speaking', '#ef4444'], halloween: ['🎃', 'Halloween', '#f97316'], birthday: ['🎂', 'Birthday', '#34d399'], meeting: ['👥', 'Meeting', '#a78bfa'], task: ['✅', 'To do', '#fb923c'], chuseok: ['🌕', 'Chuseok', '#fbbf24'], other: ['📌', 'Other', '#cbd5e1']
  };
  // k12 timetable (authoritative copy lives in js/schedule.js when loaded)
  var K12 = (root.EAASchedule && root.EAASchedule.K12) || {
    'class-3a': { 1: ['13:30', '14:15'], 2: ['10:30', '11:15'], 4: ['09:45'], 5: ['10:30', '11:15'] },
    'class-3b': { 1: ['16:05'], 3: ['10:30', '11:15'], 4: ['10:30', '11:15'], 5: ['09:00', '09:45'] },
    'class-4a': { 1: ['10:30', '11:15'], 2: ['15:20'], 3: ['14:15', '15:20'], 4: ['16:05', '16:55'] },
    'class-4b': { 2: ['16:05', '16:55'], 3: ['12:45', '13:30'], 4: ['09:00'], 5: ['14:15', '15:20'] }
  };
  // the plan of the week 19-23 Oct (added once to the calendar; every entry can be edited or deleted)
  var SEED = [
    ['2026-10-19', '13:30', 'class-3a', 'unit4', 'U4-1 Case File 1: Picture on the Wall'], ['2026-10-19', '14:15', 'class-3a', 'unit4', 'U4-2 Case File 2: Where Is She?'], ['2026-10-20', '10:30', 'class-3a', 'unit4', 'Unit 4 · lesson 3'], ['2026-10-20', '11:15', 'class-3a', 'chuseok', 'Chuseok Moon Song (Week 3)'],
    ['2026-10-22', '09:45', 'class-3a', 'unit4', 'Unit 4 · lesson 5'], ['2026-10-23', '10:30', 'class-3a', 'unit4', 'Unit 4 · review game'], ['2026-10-23', '11:15', 'class-3a', 'quiz', 'Unit 4 QUIZ (print the sheets)'],
    ['2026-10-19', '16:05', 'class-3b', 'unit4', 'U4-1 Case File 1: Picture on the Wall'], ['2026-10-21', '10:30', 'class-3b', 'unit4', 'Unit 4 · lesson 2'], ['2026-10-21', '11:15', 'class-3b', 'chuseok', 'Chuseok Moon Song (Week 3)'], ['2026-10-22', '10:30', 'class-3b', 'unit4', 'Unit 4 · lesson 4'],
    ['2026-10-22', '11:15', 'class-3b', 'unit4', 'Unit 4 · lesson 5'], ['2026-10-23', '09:00', 'class-3b', 'unit4', 'Unit 4 · review game'], ['2026-10-23', '09:45', 'class-3b', 'quiz', 'Unit 4 QUIZ (print the sheets)'],
    ['2026-10-19', '10:30', 'class-4a', 'unit4', 'U4-1 Team Players'], ['2026-10-19', '11:15', 'class-4a', 'alice', 'Alice 1 · phrases'], ['2026-10-20', '15:20', 'class-4a', 'unit4', 'U4-2 Reading 1: Dream Work'], ['2026-10-21', '14:15', 'class-4a', 'alice', 'Alice 2 · pairs by heart'],
    ['2026-10-21', '15:20', 'class-4a', 'unit4', 'U4-3 Reading 2: Late for the Show'], ['2026-10-22', '16:05', 'class-4a', 'alice', 'Alice 3 · dress rehearsal'], ['2026-10-22', '16:55', 'class-4a', 'quiz', 'U4-4 Think Together + QUIZ'],
    ['2026-10-19', '09:45', 'class-4b', 'alice', 'Alice 1 · phrases'], ['2026-10-20', '09:00', 'class-4b', 'unit4', 'U4-1 Team Players'], ['2026-10-20', '09:45', 'class-4b', 'unit4', 'U4-2 Reading 1: Dream Work'], ['2026-10-21', '12:45', 'class-4b', 'alice', 'Alice 2 · pairs by heart'],
    ['2026-10-21', '13:30', 'class-4b', 'unit4', 'U4-3 Reading 2: Late for the Show'], ['2026-10-23', '14:15', 'class-4b', 'alice', 'Alice 3 · dress rehearsal'], ['2026-10-23', '15:20', 'class-4b', 'quiz', 'U4-4 Think Together + QUIZ'],
    ['2026-10-19', '', '', 'task', 'Post Alice practice 3 on k12 and print the parent note'], ['2026-10-22', '', '', 'chuseok', 'Moon Song homework due (3/A and 3/B): send the link chuseok-moon-homework'], ['2026-10-24', '', '', 'meeting', 'English parent meeting (individual, 10 minutes each)'], ['2026-10-25', '', '', 'alice', 'Alice Tea Party (date to be confirmed)']
  ];
  var st = { y: 0, m: 0, mode: 'week', cls: 'all', sel: '', wk: '' };
  function S() { return root.schoolStore || root.store; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function classes() { return (S().getClasses ? S().getClasses() : []).filter(function (c) { return !c.archived; }); }
  function shortName(id) { var c = (S().getClass ? S().getClass(id) : null); return c ? String(c.name || id).replace(/^Grade\s*/i, '') : String(id).replace('class-', '').toUpperCase(); }

  // ---------------------------------------------------------------- data
  function store() { return root.ClassroomStore; }
  function customEvents() { try { return (store() && store().getCalendar && store().getCalendar()) || []; } catch (e) { return []; } }
  function saveEvents(list) { try { store().setCalendar(list); } catch (e) { alert('Could not save the calendar.'); } }
  function seedOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed1')) return;
      var list = customEvents().slice();
      SEED.forEach(function (r, i) { list.push({ id: 'seed1-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: '' }); });
      saveEvents(list); store().setCalendarFlag('seed1');
    } catch (e) { /* the calendar still works without the seed */ }
  }
  function retitleOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed2')) return;
      var M = {'class-4a|2026-10-19|10:30': 'U4-1 Team Players', 'class-4a|2026-10-20|15:20': 'U4-2 Reading 1: Dream Work', 'class-4a|2026-10-21|15:20': 'U4-3 Reading 2: Late for the Show', 'class-4a|2026-10-22|16:55': 'U4-4 Think Together + QUIZ', 'class-4b|2026-10-20|09:00': 'U4-1 Team Players', 'class-4b|2026-10-20|09:45': 'U4-2 Reading 1: Dream Work', 'class-4b|2026-10-21|13:30': 'U4-3 Reading 2: Late for the Show', 'class-4b|2026-10-23|15:20': 'U4-4 Think Together + QUIZ'}, list = customEvents().slice(), n = 0;
      list.forEach(function (e) { var k = e.classId + '|' + e.date + '|' + e.time; if (/^seed1-/.test(e.id) && M[k] && /^Unit 4 /.test(e.title)) { e.title = M[k]; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed2');
    } catch (e) { /* ignore */ }
  }
  function shortenOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed3')) return;
      var LONG = {'U4-1 Team Players: Think-Pair-Share, sports words, Sparks story (book pp. 56-61)': 'U4-1 Team Players', 'U4-2 Reading 1: Teamwork Makes the Dream Work + spelling or (pp. 58-60)': 'U4-2 Reading 1: Dream Work', 'U4-3 Reading 2: Late for the Show, the play (pp. 61-70)': 'U4-3 Reading 2: Late for the Show', 'U4-4 Think Together (p. 71) + review + QUIZ': 'U4-4 Think Together + QUIZ'}, N = {'U4-1 Team Players': 'Book pp. 56-61: Think-Pair-Share, sports words, the Sparks story', 'U4-2 Reading 1: Dream Work': 'Book pp. 58-60: Teamwork Makes the Dream Work + spelling pattern or', 'U4-3 Reading 2: Late for the Show': 'Book pp. 61-70: the play, sequence of events, story map', 'U4-4 Think Together + QUIZ': 'Book p. 71: Venn diagram and speaking, then review and the 20-mark quiz'}, list = customEvents().slice(), n = 0;
      list.forEach(function (e) { if (/^seed1-/.test(e.id) && LONG[e.title]) { e.note = N[LONG[e.title]]; e.title = LONG[e.title]; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed3');
    } catch (e) { /* ignore */ }
  }
  function g3Titles() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed4')) return;
      var M = {'class-3a|2026-10-19|13:30': ['U4-1 Case File 1: Picture on the Wall', 'Book pp. 56-57, 59: Think-Pair-Share, spot the changes, case words, sneak game, past tense, timeline'], 'class-3a|2026-10-19|14:15': ['U4-2 Case File 2: Where Is She?', 'Book pp. 58-64: act out the robbery, newspaper race, quiz show, four corners debate, draw two faces'], 'class-3b|2026-10-19|16:05': ['U4-1 Case File 1: Picture on the Wall', 'Book pp. 56-57, 59: Think-Pair-Share, spot the changes, case words, sneak game, past tense, timeline']}, list = customEvents().slice(), n = 0;
      list.forEach(function (e) { var v = M[e.classId + '|' + e.date + '|' + e.time]; if (v && /^seed1-/.test(e.id) && /^Unit 4 /.test(e.title)) { e.title = v[0]; e.note = v[1]; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed4');
    } catch (e) { /* ignore */ }
  }
  function moonOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed5')) return;
      var list = customEvents().slice(), n = 0, note = 'Week 3 of the Chuseok festival: learn the video song (11 lines: right/left, in/out, tall/low, fast/slow, done, sit, rest + Ganggangsullae), sing it with a drummer, a leader and circles, then sing and move. Lesson: chuseok-moon-song. Homework due Thu 22.';
      var M = { 'class-3a|2026-10-20|11:15': 1, 'class-3b|2026-10-21|11:15': 1 };
      list.forEach(function (e) { if (M[e.classId + '|' + e.date + '|' + e.time] && /^seed1-/.test(e.id) && e.type === 'unit4') { e.type = 'chuseok'; e.title = 'Chuseok Moon Song (Week 3)'; e.note = note; n++; } });
      if (!list.some(function (e) { return e.id === 'seed5-hw'; })) { list.push({ id: 'seed5-hw', date: '2026-10-22', time: '', classId: '', type: 'chuseok', title: 'Moon Song homework due (3/A and 3/B): send the link chuseok-moon-homework', note: '' }); n++; }
      if (n) saveEvents(list); store().setCalendarFlag('seed5');
    } catch (e) { /* ignore */ }
  }
  /* Moon Song v2 (the video song's 11 lines): refresh the note of the two lessons and the homework reminder once */
  function moonNoteOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed6')) return;
      var list = customEvents().slice(), n = 0, note = 'Week 3 of the Chuseok festival: learn the video song (11 lines: right/left, in/out, tall/low, fast/slow, done, sit, rest + Ganggangsullae), sing it with a drummer, a leader and circles, then sing and move. Lesson: chuseok-moon-song. Homework due Thu 22.';
      list.forEach(function (e) {
        if (e.type === 'chuseok' && e.title === 'Chuseok Moon Song (Week 3)') { e.note = note; n++; }
        if (e.id === 'seed5-hw') { e.note = 'Quick 5-minute homework: listen to the 11 song lines, choose the word (opposites), sing it at home, choose 3 moves. Link: chuseok-moon-homework/index.html'; n++; }
      });
      if (n) saveEvents(list); store().setCalendarFlag('seed6');
    } catch (e) { /* ignore */ }
  }
  /* Grade 3 Mona Lisa review lesson (after the book pages): title and note on the 3/A and 3/B lesson once */
  function monaOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed7')) return;
      var list = customEvents().slice(), n = 0;
      var M = { 'class-3a|2026-10-20|10:30': 1, 'class-3b|2026-10-21|10:30': 1 };
      var note = 'Review after the book pages pp. 56-59. Games: Look Say Act (case words), Sneak to the Mona Lisa, Painting Race (two teams build a Mona Lisa jigsaw by answering past tense and word questions; wrong answers can be stolen), story order bonus. Lesson: review-g3-museum.';
      list.forEach(function (e) { if (M[e.classId + '|' + e.date + '|' + e.time] && /^seed1-/.test(e.id)) { e.title = 'U4 Review: Mona Lisa Mystery (Painting Race)'; e.type = 'unit4'; e.note = note; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed7');
    } catch (e) { /* ignore */ }
  }
  /* Grade 4 Reading 2 review lesson (after the book pages 62-70): title and note on the 4/B and 4/A lesson once */
  function showOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed8')) return;
      var list = customEvents().slice(), n = 0;
      var M = { 'class-4b|2026-10-21|13:30': 1, 'class-4a|2026-10-21|15:20': 1 };
      var note = 'Review after the book pages 62-70 (Late for the Show). Games: Curtain Up (show, calm, platform, sank, alive), Get Harry to the Stage (put the events in order, the train moves), Spotlight (who said it?), Excuse Round (I was late because...). Lesson: review-g4-show.';
      list.forEach(function (e) { if (M[e.classId + '|' + e.date + '|' + e.time] && /^seed1-/.test(e.id)) { e.title = 'U4-3 Review: Late for the Show'; e.note = note; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed8');
    } catch (e) { /* ignore */ }
  }
  /* Grade 3 Reading 2 & Think Together (The Angry Mountain, book pp. 64-71) + Friday review/quiz notes */
  function mountainOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed9')) return;
      var list = customEvents().slice(), n = 0;
      var M = {
        'class-3a|2026-10-22|09:45': ['U4-3 Reading 2: The Angry Mountain (pp. 64-71)', 'Book pp. 64-71: Explore the Reading (p. 64), Cause & Effect (p. 65), Reading 2 The Angry Mountain (pp. 66-69: thunder, bark, ash, dream, sunrise), -nd blends & feelings (p. 70), Think Together (p. 71). Lesson: review-g3-mountain.'],
        'class-3b|2026-10-22|10:30': ['U4-2 Case File 2: Where Is She? (pp. 58-64)', 'Book pp. 58-64: act out the robbery, newspaper race, detective quiz show, four corners debate, draw two faces. Lesson: unit4-g3-lessons?lesson=2 & review-g3-mona.'],
        'class-3b|2026-10-22|11:15': ['U4-3 Reading 2: The Angry Mountain (pp. 64-71)', 'Book pp. 64-71: Explore the Reading (p. 64), Cause & Effect (p. 65), Reading 2 The Angry Mountain (pp. 66-69: thunder, bark, ash, dream, sunrise), -nd blends & feelings (p. 70), Think Together (p. 71). Lesson: review-g3-mountain.'],
        'class-3a|2026-10-23|10:30': ['U4-4 Think Together + Game Maker Review', 'Book pp. 70-71 (-nd words, excited/surprised/upset, compare the two readings) + Game Maker set: Grade 3 · The Angry Mountain (angry-g3).'],
        'class-3a|2026-10-23|11:15': ['Unit 4 QUIZ: What Happened? (20 pts)', 'Print unit4-g3-lessons/quiz-grade3.html (Mona Lisa + The Angry Mountain + Past Tense + Cause & Effect + -nd words).'],
        'class-3b|2026-10-23|09:00': ['U4-4 Think Together + Game Maker Review', 'Book pp. 70-71 (-nd words, excited/surprised/upset, compare the two readings) + Game Maker set: Grade 3 · The Angry Mountain (angry-g3).'],
        'class-3b|2026-10-23|09:45': ['Unit 4 QUIZ: What Happened? (20 pts)', 'Print unit4-g3-lessons/quiz-grade3.html (Mona Lisa + The Angry Mountain + Past Tense + Cause & Effect + -nd words).']
      };
      list.forEach(function (e) { var v = M[e.classId + '|' + e.date + '|' + e.time]; if (v && /^seed1-/.test(e.id)) { e.title = v[0]; e.note = v[1]; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed9');
    } catch (e) { /* ignore */ }
  }
  /* Grade 3 standalone Lesson 3 (unit4-g3-angry-mountain) & Lesson 4 (unit4-g3-phonics-think) */
  function mountainSplitOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed10')) return;
      var list = customEvents().slice(), n = 0;
      var M = {
        'class-3a|2026-10-22|09:45': ['U4-3 Reading 2: The Angry Mountain (pp. 65-69)', 'Standalone Pro Lesson 3 (unit4-g3-angry-mountain): Island Explorer Map (thunder, bark, ash, dream, sunrise), Cause & Effect Gear Machine (BECAUSE/SO), 5-Scene Story Theater, Sail to the Rescue Ship!'],
        'class-3b|2026-10-22|11:15': ['U4-3 Reading 2: The Angry Mountain (pp. 65-69)', 'Standalone Pro Lesson 3 (unit4-g3-angry-mountain): Island Explorer Map (thunder, bark, ash, dream, sunrise), Cause & Effect Gear Machine (BECAUSE/SO), 5-Scene Story Theater, Sail to the Rescue Ship!'],
        'class-3a|2026-10-23|10:30': ['U4-4 Phonics (-nd) & Think Together (pp. 70-71)', 'Standalone Pro Lesson 4 (unit4-g3-phonics-think): Explore the Reading Check, Volcano Freeze & 4 Feeling Corners, -nd Phonics Letter Factory, Pop the -nd Balloons, Two-Story Train & 3-Step Interview + Game Maker (angry-g3).'],
        'class-3b|2026-10-23|09:00': ['U4-4 Phonics (-nd) & Think Together (pp. 70-71)', 'Standalone Pro Lesson 4 (unit4-g3-phonics-think): Explore the Reading Check, Volcano Freeze & 4 Feeling Corners, -nd Phonics Letter Factory, Pop the -nd Balloons, Two-Story Train & 3-Step Interview + Game Maker (angry-g3).']
      };
      list.forEach(function (e) { var v = M[e.classId + '|' + e.date + '|' + e.time]; if (v && /^seed1-/.test(e.id)) { e.title = v[0]; e.note = v[1]; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed10');
    } catch (e) { /* ignore */ }
  }
  /* Unit 4 review lesson on Fri 23 Oct (the 'review game' slots of 3/A and 3/B): title and note once */
  function u4ReviewOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed11')) return;
      var list = customEvents().slice(), n = 0, M = { 'class-3a|2026-10-23|10:30': 1, 'class-3b|2026-10-23|09:00': 1 };
      var note = 'Lesson 1 (remember it, 35 min): story cards, words and acting, put the events in order, cause and effect, reading quiz. Lesson 2 (play, 30 min): games in Game Maker with the Unit 4 questions (race, cannon, tiles, penalty, balloons, snakes, memory). Lesson: review-unit4 (?grade=3).';
      list.forEach(function (e) { if (M[e.classId + '|' + e.date + '|' + e.time]) { e.title = 'U4 Review: remember it, then play'; e.note = note; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed11');
    } catch (e) { /* ignore */ }
  }
  /* 4A on Mon 26 Oct: the Units 1-4 quiz (10:30) and the one-by-one speaking check (11:15); added once, then editable in the calendar */
  function quizSpeakOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed12')) return;
      var list = customEvents().slice();
      list = list.filter(function (e) { return !(e.classId === 'class-4a' && e.date === '2026-10-26' && (e.time === '10:30' || e.time === '11:15')); });
      list.push({ id: 'seed12-quiz', date: '2026-10-26', time: '10:30', classId: 'class-4a', type: 'quiz', title: 'Units 1-4 QUIZ (A/B): listening, words, reading, writing', note: '25 minutes, 32 marks, print quiz-g4-units1-4 (Version A and B, double-sided). Listening: quiz-g4-units1-4/listening.html. Answers and bands: key.html. Class record: record.html. Lesson plan: Grade4-Units1-4-Quiz-Lesson-Plan.' });
      list.push({ id: 'seed12-speak', date: '2026-10-26', time: '11:15', classId: 'class-4a', type: 'unit4', title: 'Speaking check, one by one (Units 1-4)', note: 'Open speaking-g4/index.html on your laptop; print the practice cards (speaking-g4/cards.html) for pairs. 4 tasks per pupil, scored 0-2 on accuracy. Lesson plan: Grade4-Speaking-Check-Lesson-Plan.' });
      saveEvents(list); store().setCalendarFlag('seed12');
    } catch (e) { /* ignore */ }
  }
  function weekPlanOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed13')) return;
      var list = customEvents().slice();
      list = list.filter(function (e) { return !(e.id === 'seed12-quiz' || e.id === 'seed12-speak' || (e.type === 'alice' && e.date === '2026-10-25')); });
      var cp = 'Our Class Plan: rules, class traffic light, Voice Box (open class-reset/index.html; print poster.html)';
      var tea = 'Alice Tea Party in the garden (archived October event). Bell and traffic light rules apply';
      var rows = [
        ['2026-10-26', '10:30', 'class-4a', 'unit4', 'Our Class Plan lesson', cp], ['2026-10-26', '11:15', 'class-4a', 'alice', 'Alice rehearsal in class (last run before the party)', ''],
        ['2026-10-26', '09:45', 'class-4b', 'unit4', 'Our Class Plan lesson', cp],
        ['2026-10-27', '15:20', 'class-4a', 'alice', 'Alice Tea Party (garden, includes the 10 minute break)', tea],
        ['2026-10-27', '09:00', 'class-4b', 'alice', 'Alice Tea Party (garden, 2 lessons)', tea], ['2026-10-27', '09:45', 'class-4b', 'alice', 'Alice Tea Party (garden, 2 lessons)', tea],
        ['2026-10-30', '14:15', 'class-4b', 'unit4', 'Revision skill lesson 1: words and writing (no new content)', 'Groups: Support, Core, Challenge. Everyone writes on an answer card at the same time.'],
        ['2026-10-30', '15:20', 'class-4b', 'lesson', 'Book lesson (revise the book, no new pages)', '']
      ];
      rows.forEach(function (r, i) { list.push({ id: 'seed13-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      saveEvents(list); store().setCalendarFlag('seed13');
    } catch (e) { /* ignore */ }
  }
  function mondayG3Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed15')) return;
      var list = customEvents().slice();
      list = list.filter(function (e) { return !(e.date === '2026-10-26' && (e.classId === 'class-3a' || e.classId === 'class-3b')); });
      var cp = 'Our Class Plan: 3 rules, then the class traffic light, moving, helping, Voice Box, practice, promise (35 minutes). Open class-reset/index.html; print poster.html. Teach the rules first, switch the light on after the rules scene.';
      var g = 'Play, no new content: Game Maker games with mixed questions from Units 1-4 (31 questions: words and sentences). Open game-maker/index.html?set=u14-g3&game=cannon (also race, tiles, memory). Everybody answers on a card. Ordinary cartoon skin, no Halloween.';
      [['13:30', 'class-3a', 'unit4', 'Our Class Plan lesson', cp], ['14:15', 'class-3a', 'unit4', 'Units 1-4 revision games (play)', g], ['16:05', 'class-3b', 'unit4', 'Our Class Plan lesson', cp]].forEach(function (r, i) {
        list.push({ id: 'seed15-' + i, date: '2026-10-26', time: r[0], classId: r[1], type: r[2], title: r[3], note: r[4] });
      });
      saveEvents(list); store().setCalendarFlag('seed15');
    } catch (e) { /* ignore */ }
  }
  function rev1NoteOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed16')) return;
      var list = customEvents().slice(), n = 0;
      list.forEach(function (e) { if (e.id === 'seed13-6') { e.title = 'Revision 1: words and writing (no new content)'; e.note = 'Print revision-pack/Grade4-Revision-1-Words-and-Writing-Pack.pdf (writing sheet, answer cards, exit tickets). Remember first, write it on paper, answer-card game, exit ticket. Plan: lesson-plans/Grade4-Revision-1-Words-and-Writing-Lesson-Plan. Open the Command Center, Revision board for groups and pairs.'; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed16');
    } catch (e) { /* ignore */ }
  }
  function rev1aOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed17')) return;
      var list = customEvents().slice();
      list = list.filter(function (e) { return !(e.classId === 'class-4a' && e.date === '2026-11-02' && e.time === '10:30'); });
      list.push({ id: 'seed17-0', date: '2026-11-02', time: '10:30', classId: 'class-4a', type: 'unit4', title: 'Revision 1: reading and writing (no new content)', note: 'Print revision-pack/Grade4A-Revision-1-Reading-and-Writing-Pack.pdf (2 reading texts, writing page, exit tickets, teacher key). Remember first in Game Maker (Smart mix, Monsters = 4A, Answer cards = On), read, write, exit ticket. Plan: lesson-plans/Grade4A-Revision-1-Reading-and-Writing-Lesson-Plan.' });
      saveEvents(list); store().setCalendarFlag('seed17');
    } catch (e) { /* ignore */ }
  }
  function g3QuizOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed18')) return;
      var list = customEvents().slice(), q = 'Print quiz-g3-units1-4 (Version A and B, 2 pages each, double-sided). Listening: quiz-g3-units1-4/listening.html (same for A and B). Marks into the class record page. Plan: lesson-plans/Grade3-Units1-4-Diagnostic-Quiz-Lesson-Plan.';
      var g = 'Calm revision games after the quiz: game-maker/index.html?set=u14-g3 (Monsters = your class, Answer cards = On).';
      var rows = [['2026-10-27', '10:30', 'class-3a', 'quiz', 'Units 1-4 diagnostic QUIZ (A/B)', q], ['2026-10-27', '11:15', 'class-3a', 'unit4', 'Units 1-4 revision games (play)', g],
        ['2026-10-28', '10:30', 'class-3b', 'quiz', 'Units 1-4 diagnostic QUIZ (A/B)', q], ['2026-10-28', '11:15', 'class-3b', 'unit4', 'Units 1-4 revision games (play)', g]];
      list = list.filter(function (e) { return !rows.some(function (r) { return e.date === r[0] && e.time === r[1] && e.classId === r[2]; }); });
      rows.forEach(function (r, i) { list.push({ id: 'seed18-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      saveEvents(list); store().setCalendarFlag('seed18');
    } catch (e) { /* ignore */ }
  }
  function g3RevOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed19')) return;
      var list = customEvents().slice();
      var r1 = 'Print revision-pack/Grade3-Revision-1-Words-and-Writing-Pack.pdf. Remember first (Game Maker, Smart mix Grade 3, Answer cards = On), write it, answer-card game, exit ticket. Plan: lesson-plans/Grade3-Revision-1-Words-and-Writing-Lesson-Plan.';
      var r2 = 'Print revision-pack/Grade3-Revision-2-Reading-and-Writing-Pack.pdf. Remember first, read the story and the fact cards, write it, exit ticket. Plan: lesson-plans/Grade3-Revision-2-Reading-and-Writing-Lesson-Plan.';
      var rows = [['2026-10-30', '10:30', 'class-3a', 'Revision 1: words and writing (no new content)', r1], ['2026-10-30', '09:00', 'class-3b', 'Revision 1: words and writing (no new content)', r1],
        ['2026-11-02', '13:30', 'class-3a', 'Revision 2: reading and writing (no new content)', r2], ['2026-11-02', '16:05', 'class-3b', 'Revision 2: reading and writing (no new content)', r2]];
      list = list.filter(function (e) { return !rows.some(function (r) { return e.date === r[0] && e.time === r[1] && e.classId === r[2]; }); });
      rows.forEach(function (r, i) { list.push({ id: 'seed19-' + i, date: r[0], time: r[1], classId: r[2], type: 'unit4', title: r[3], note: r[4] }); });
      saveEvents(list); store().setCalendarFlag('seed19');
    } catch (e) { /* ignore */ }
  }
  /* Tea Party moved to another day (27 Oct): 4B and 4A get revision on Wed 28 Oct, 3A's missed games go to Fri 30 Oct */
  function wed28Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed20')) return;
      var list = customEvents().slice();
      var games4 = 'Calm revision games, no new content: game-maker/index.html?set=u14-g4&game=bowling (also cannon, race). Monsters = your class, Answer cards = On.';
      var book = 'Revise Unit 4 in the book, no new pages: Team Players and Late for the Show (pp. 56-71). Words first, then read aloud in pairs, then 3 questions in the notebook.';
      var r1a = 'Print revision-pack/Grade4A-Revision-1-Reading-and-Writing-Pack.pdf (2 reading texts, writing page, exit tickets, teacher key). Remember first in Game Maker (Smart mix, Monsters = 4A, Answer cards = On), read, write, exit ticket. Plan: lesson-plans/Grade4A-Revision-1-Reading-and-Writing-Lesson-Plan.';
      var g3 = 'The games 3A missed on Tue 27 Oct: game-maker/index.html?set=u14-g3 (Monsters = 3A, Answer cards = On).';
      var r1 = 'Print revision-pack/Grade3-Revision-1-Words-and-Writing-Pack.pdf. Remember first (Game Maker, Smart mix Grade 3, Answer cards = On), write it, answer-card game, exit ticket. Plan: lesson-plans/Grade3-Revision-1-Words-and-Writing-Lesson-Plan.';
      /* what really happened on Tue 27 Oct: no Tea Party, 4B had one revision lesson, 3A only the quiz */
      list = list.filter(function (e) {
        if (e.date === '2026-10-27' && e.type === 'alice') return false;
        if (e.date === '2026-10-27' && e.classId === 'class-3a' && e.time === '11:15') return false;
        if (e.classId === 'class-4a' && e.date === '2026-11-02' && e.time === '10:30') return false; // 4A Revision 1 moves to Wed 28
        if (e.classId === 'class-3a' && e.date === '2026-10-30') return false;
        if (e.date === '2026-10-28' && (e.classId === 'class-4a' || e.classId === 'class-4b')) return false;
        return true;
      });
      var rows = [
        ['2026-10-27', '09:00', 'class-4b', 'unit4', 'Revision lesson (Tea Party moved to another day)', ''],
        ['2026-10-28', '12:45', 'class-4b', 'lesson', 'Book lesson: revise Unit 4 (no new pages)', book],
        ['2026-10-28', '13:30', 'class-4b', 'unit4', 'Units 1-4 revision games (play)', games4],
        ['2026-10-28', '14:15', 'class-4a', 'unit4', 'Revision 1: reading and writing (no new content)', r1a],
        ['2026-10-28', '15:20', 'class-4a', 'unit4', 'Units 1-4 revision games (play)', games4],
        ['2026-10-30', '10:30', 'class-3a', 'unit4', 'Units 1-4 revision games (missed on Tuesday)', g3],
        ['2026-10-30', '11:15', 'class-3a', 'unit4', 'Revision 1: words and writing (no new content)', r1]
      ];
      rows.forEach(function (r, i) { list.push({ id: 'seed20-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      saveEvents(list); store().setCalendarFlag('seed20');
    } catch (e) { /* ignore */ }
  }
  /* Fri 30 Oct: Grade 3 revision in the morning, the Grade 4 Tea Party in the afternoon (4B decorates in lesson 1, 4A after 4B in the other teacher's lesson) */
  function fri30Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed22')) return;
      var list = customEvents().slice();
      var r1 = 'Print revision-pack/Grade3-Revision-1-Words-and-Writing-Pack.pdf. Remember first (Game Maker, Smart mix Grade 3, Answer cards = On), write it, answer-card game, exit ticket. Plan: lesson-plans/Grade3-Revision-1-Words-and-Writing-Lesson-Plan.';
      var games = function (c) { return 'game-maker/index.html?set=smart-g3&game=balloon (Monsters = ' + c + ', Remember first = On, Answer cards = On), then Penalty Kick. Answer sheet: game-maker/Game-Answer-Sheet.pdf. Plan: lesson-plans/Grade3-Friday-Revision-Games-Lesson-Plan.'; };
      var tea = function (k) { return 'Alice Tea Party (archived October event). Plan: lesson-plans/Grade' + k + '-Alice-Tea-Party-Lesson-Plan. Order of the day: lesson-plans/Friday-30-October-Order.'; };
      var rows = [
        ['09:00', 'class-3b', 'unit4', 'Revision 1: words and writing (no new content)', r1],
        ['09:45', 'class-3b', 'unit4', 'Units 1-4 revision games: play, write, review', games('3B')],
        ['10:30', 'class-3a', 'unit4', 'Units 1-4 revision games (missed on Tuesday)', games('3A')],
        ['11:15', 'class-3a', 'unit4', 'Revision 1: words and writing (no new content)', r1],
        ['14:15', 'class-4b', 'alice', 'Alice Tea Party · lesson 1: decorate the garden, make props, warm up', tea('4B')],
        ['15:20', 'class-4b', 'alice', 'Alice Tea Party · lesson 2: the show, cupcakes, photos, awards', tea('4B')],
        ['16:05', 'class-4a', 'alice', 'Alice Tea Party (the other teacher’s lesson, after 4B)', tea('4A')]
      ];
      list = list.filter(function (e) { return !(e.date === '2026-10-30' && rows.some(function (r) { return e.time === r[0] && e.classId === r[1]; })); });
      rows.forEach(function (r, i) { list.push({ id: 'seed22-' + i, date: '2026-10-30', time: r[0], classId: r[1], type: r[2], title: r[3], note: r[4] }); });
      saveEvents(list); store().setCalendarFlag('seed22');
    } catch (e) { /* ignore */ }
  }
  /* Wed 28 Oct: point the 4B and 4A lessons at their new lesson plans */
  function wed28PlansOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed21')) return;
      var P = { 'seed20-1': 'Grade4B-Unit4-Book-Revision-Lesson-Plan', 'seed20-2': 'Grade4-Units1-4-Revision-Games-Lesson-Plan', 'seed20-4': 'Grade4-Units1-4-Revision-Games-Lesson-Plan' };
      var list = customEvents().slice(), n = 0;
      list.forEach(function (e) { if (P[e.id] && String(e.note || '').indexOf(P[e.id]) < 0) { e.note = (e.note ? e.note + ' ' : '') + 'Plan: lesson-plans/' + P[e.id] + '.'; n++; } });
      if (n) saveEvents(list); store().setCalendarFlag('seed21');
    } catch (e) { /* ignore */ }
  }
  /* Default weekly program mapping K12 times to Season 2 Speaking-First Make-Up, Mystery & Lantern Floor */
  var WEEK_TT = {
    'class-3a': {
      1: [{ t: '13:30', l: 's2-g3-m3' }, { t: '14:15', l: 's2-show' }],
      2: [{ t: '10:30', l: 's2-mystery' }, { t: '11:15', l: 's2-floor' }],
      4: [{ t: '09:45', l: 's2-g3-m2' }],
      5: [{ t: '10:30', l: 's2-g3-m2' }, { t: '11:15', l: 's2-floor' }]
    },
    'class-3b': {
      1: [{ t: '16:05', l: 's2-g3-m3' }],
      3: [{ t: '10:30', l: 's2-show' }, { t: '11:15', l: 's2-mystery' }],
      4: [{ t: '10:30', l: 'build-bridge-g3' }, { t: '11:15', l: 's2-floor' }],
      5: [{ t: '09:00', l: 's2-g3-m1' }, { t: '09:45', l: 's2-g3-m2' }]
    },
    'class-4a': {
      1: [{ t: '10:30', l: 's2-g4-m2' }, { t: '11:15', l: 's2-floor' }],
      2: [{ t: '15:20', l: 's2-g4-m3' }],
      3: [{ t: '14:15', l: 's2-show' }, { t: '15:20', l: 's2-mystery' }],
      4: [{ t: '16:05', l: 's2-g4-m3' }, { t: '16:55', l: 's2-show' }]
    },
    'class-4b': {
      2: [{ t: '16:05', l: 's2-show' }, { t: '16:55', l: 's2-mystery' }],   // times from the teacher's own timetable, 30 Dec 2026
      3: [{ t: '12:45', l: 's2-g4-m2' }, { t: '13:30', l: 's2-floor' }],
      4: [{ t: '09:00', l: 's2-g4-m3' }],
      5: [{ t: '14:15', l: 's2-g4-m2' }, { t: '15:20', l: 's2-floor' }]
    }
  };
  /* Retired themes: the Alice and Chuseok events of October leave the calendar (once per device). */
  function retireThemesOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('themes-retired1')) return;
      var list = customEvents().filter(function (e) { return e && e.type !== 'alice' && e.type !== 'chuseok'; });
      saveEvents(list); store().setCalendarFlag('themes-retired1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Week of Mon 2 Nov - Fri 6 Nov 2026: Units 1-4 Speaking & Acting Tournament, Story & Drama, Smart Mix & Revision 2 */
  function weekNov2Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed23')) return;
      var list = customEvents().slice();
      var rows = [
        // Monday 2 Nov 2026
        ['2026-11-02', '09:45', 'class-4b', 'unit4', 'Units 1–4 Speaking & Acting Tournament: Penalty, Baseball & Tower', '64 new Speaking & Acting prompts with live teleprompter frame and 1-tap Teacher Speaking Judge. Open game-maker/index.html?set=speak-g4&game=baseball (also penalty, tower, balloon, snakes).'],
        ['2026-11-02', '10:30', 'class-4a', 'unit4', 'Units 1–4 Speaking & Acting Tournament · Round 1: Balloon, Whack & Penalty', 'Warm-up team chorus and pair speaking shootout with the new Speaking & Acting bank. Open game-maker/index.html?set=speak-g4&game=penalty (Monsters = 4A).'],
        ['2026-11-02', '11:15', 'class-4a', 'unit4', 'Units 1–4 Speaking & Acting Tournament · Round 2: Baseball, Tower & Snakes', 'Story and cause/effect 2-sentence speaking challenge in Home Run Baseball and Sky Tower. Open game-maker/index.html?set=speak-g4&game=baseball (also tower, snakes).'],
        ['2026-11-02', '13:30', 'class-3a', 'unit4', 'Revision 2: Reading & Writing + Speaking Warm-Up', 'Print revision-pack/Grade3-Revision-2-Reading-and-Writing-Pack.pdf (or open revision-pack/g3-revision-2.html) + warm-up round in game-maker/index.html?set=speak-g3&game=balloon. Plan: lesson-plans/Grade3-Revision-2-Reading-and-Writing-Lesson-Plan.'],
        ['2026-11-02', '14:15', 'class-3a', 'unit4', 'Units 1–4 Speaking & Acting Tournament: Penalty, Baseball & Tower', 'Grade 3 Speaking & Acting Showdown across Units 1–4 (Inventions, Chuseok, Mona Lisa, Mount Tambora). Open game-maker/index.html?set=speak-g3&game=penalty (also baseball, tower, snakes).'],
        ['2026-11-02', '16:05', 'class-3b', 'unit4', 'Units 1–4 Speaking & Acting Tournament: Penalty, Baseball & Tower', 'Speaking & Acting Showdown across Units 1–4 (Inventions, Chuseok, Mona Lisa, Mount Tambora). Open game-maker/index.html?set=speak-g3&game=penalty (also baseball, tower, balloon, snakes).'],
        // Tuesday 3 Nov 2026
        ['2026-11-03', '09:00', 'class-4b', 'unit4', 'Units 1–4 Speaking & Acting · Round 2: Tower, Jigsaw & Fling', 'Team acting & 2-sentence speaking prompts in Sky Tower, Jigsaw and Pirate Fling. Open game-maker/index.html?set=speak-g4&game=tower (New Space / Pirates / Egypt themes).'],
        ['2026-11-03', '09:45', 'class-4b', 'unit4', 'Speaking Check & Story Dice Showdown (Units 1–4)', 'Pair & individual speaking check (speaking-g4/index.html) + Story Dice creative speaking in game-maker/index.html?set=speak-g4&game=storydice.'],
        ['2026-11-03', '10:30', 'class-3a', 'unit4', 'Units 1–4 Speaking & Acting · Story Dice & Guess-eroo', 'Act out and build 2-sentence answers in Story Dice, Guess-eroo and Memory. Open game-maker/index.html?set=speak-g3&game=storydice.'],
        ['2026-11-03', '11:15', 'class-3a', 'unit4', 'Unit 4 Full Review & Speaking Show', 'Story order, cause & effect, and speaking check. Open review-unit4/index.html?grade=3 and game-maker/index.html?set=speak-g3&game=baseball.'],
        ['2026-11-03', '15:20', 'class-4a', 'unit4', 'Speaking Check & Story Dice Showdown (Units 1–4)', 'Pair & individual speaking check (speaking-g4/index.html) + Story Dice creative speaking in game-maker/index.html?set=speak-g4&game=storydice.'],
        // Wednesday 4 Nov 2026
        ['2026-11-04', '10:30', 'class-3b', 'unit4', 'Revision 2: Reading & Writing (Story & Fact Cards)', 'Print revision-pack/Grade3-Revision-2-Reading-and-Writing-Pack.pdf (open revision-pack/g3-revision-2.html). Plan: lesson-plans/Grade3-Revision-2-Reading-and-Writing-Lesson-Plan.'],
        ['2026-11-04', '11:15', 'class-3b', 'unit4', 'Units 1–4 Speaking & Acting · Baseball, Tower & Story Dice', 'Team speaking & acting tournament Round 2. Open game-maker/index.html?set=speak-g3&game=baseball (also tower, storydice).'],
        ['2026-11-04', '12:45', 'class-4b', 'unit4', 'Unit 4 Full Review: Teamwork & Late for the Show', 'Story order, cause & effect, and excuse round. Open review-unit4/index.html?grade=4 and review-g4-show/index.html.'],
        ['2026-11-04', '13:30', 'class-4b', 'unit4', 'Units 1–4 Smart Mix · 3D Board Game & Pirate Fling', 'Full Units 1–4 Smart Mix on the new Space / Pirates / Ancient Egypt boards. Open game-maker/index.html?set=smart-g4&game=boardgame.'],
        ['2026-11-04', '14:15', 'class-4a', 'unit4', 'Unit 4 Full Review: Teamwork & Late for the Show', 'Story order, cause & effect, and excuse round. Open review-unit4/index.html?grade=4 and review-g4-show/index.html.'],
        ['2026-11-04', '15:20', 'class-4a', 'unit4', 'Units 1–4 Smart Mix · 3D Board Game & Pirate Fling', 'Full Units 1–4 Smart Mix on the new Space / Pirates / Ancient Egypt boards. Open game-maker/index.html?set=smart-g4&game=boardgame.'],
        // Thursday 5 Nov 2026
        ['2026-11-05', '09:45', 'class-3a', 'unit4', 'Units 1–4 Smart Mix · 3D Board Game & Snakes', 'Full Units 1–4 Smart Mix on the new Space / Pirates / Ancient Egypt boards. Open game-maker/index.html?set=smart-g3&game=boardgame.'],
        ['2026-11-05', '10:30', 'class-3b', 'unit4', 'Unit 4 Full Review & Speaking Show', 'Story order, cause & effect, and speaking check. Open review-unit4/index.html?grade=3.'],
        ['2026-11-05', '11:15', 'class-3b', 'unit4', 'Units 1–4 Smart Mix · 3D Board Game & Snakes', 'Full Units 1–4 Smart Mix on the new Space / Pirates / Ancient Egypt boards. Open game-maker/index.html?set=smart-g3&game=boardgame.'],
        ['2026-11-05', '16:05', 'class-4a', 'unit4', 'Units 1–4 Grand Tournament Finale: Bingo & Guess-eroo', 'Whole-class speaking & acting Bingo and Guess-eroo showdown. Open game-maker/index.html?set=speak-g4&game=bingo.'],
        ['2026-11-05', '16:55', 'class-4a', 'lesson', 'Karaoke Stage & Friday Eve Celebration', 'Read, sing and celebrate the week. Open karaoke-stage/index.html.'],
        // Friday 6 Nov 2026
        ['2026-11-06', '09:00', 'class-3b', 'unit4', 'Units 1–4 Grand Tournament Finale: Bingo & Guess-eroo', 'Whole-class speaking & acting Bingo and Guess-eroo showdown. Open game-maker/index.html?set=speak-g3&game=bingo.'],
        ['2026-11-06', '09:45', 'class-3b', 'lesson', 'Karaoke Stage & Friday Celebration', 'Read, sing and celebrate the week. Open karaoke-stage/index.html.'],
        ['2026-11-06', '10:30', 'class-3a', 'unit4', 'Units 1–4 Grand Tournament Finale: Bingo & Guess-eroo', 'Whole-class speaking & acting Bingo and Guess-eroo showdown. Open game-maker/index.html?set=speak-g3&game=bingo.'],
        ['2026-11-06', '11:15', 'class-3a', 'lesson', 'Karaoke Stage & Friday Celebration', 'Read, sing and celebrate the week. Open karaoke-stage/index.html.'],
        ['2026-11-06', '14:15', 'class-4b', 'unit4', 'Units 1–4 Grand Tournament Finale: Bingo & Guess-eroo', 'Whole-class speaking & acting Bingo and Guess-eroo showdown. Open game-maker/index.html?set=speak-g4&game=bingo.'],
        ['2026-11-06', '15:20', 'class-4b', 'lesson', 'Karaoke Stage & Friday Celebration', 'Read, sing and celebrate the week. Open karaoke-stage/index.html.']
      ];
      list = list.filter(function (e) { return !rows.some(function (r) { return e.date === r[0] && e.time === r[1] && e.classId === r[2]; }); });
      rows.forEach(function (r, i) { list.push({ id: 'seed23-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      saveEvents(list);
      // Also seed/upgrade the weekly timetable so Today's lessons on Dashboard & Class Board have live launch links
      if (store().getTimetable && store().setTimetable) {
        var curTT = store().getTimetable() || {}, nextTT = JSON.parse(JSON.stringify(curTT));
        Object.keys(WEEK_TT).forEach(function (cid) {
          if (!nextTT[cid]) nextTT[cid] = {};
          Object.keys(WEEK_TT[cid]).forEach(function (d) {
            var existing = nextTT[cid][d] || [];
            if (!existing.length || existing.every(function (x) { return !x.l; })) {
              nextTT[cid][d] = JSON.parse(JSON.stringify(WEEK_TT[cid][d]));
            }
          });
        });
        store().setTimetable(nextTT);
      }
      store().setCalendarFlag('seed23');
    } catch (e) { /* ignore */ }
  }
  /* Week of 2-6 Nov 2026, the teacher's plan (replaces the tournament week above): 4 government-book lessons per class
     and 2 Halloween team lessons built on the All About Me survey. Every class has 7 English lessons a week. */
  function bookWeekNov2Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed24')) return;
      var B = 'Government book lesson. Last 10 minutes: a short team game with the day\'s book words (pages to be added).';
      var PET = 'Teams of 4-5 with jobs (Artist, Speaker, Writer, Timer boss). Each team draws a Halloween pet and sells it in English: It\'s a... It has got... It can... (lesson being built).';
      var SHOW = 'Week finale: each team shows its Halloween monster or costume and says 3 sentences together, then a short chant and team awards (lesson being built).';
      var rows = [
        ['2026-11-02', '13:30', 'class-3a', 'book', 'Done: Book lesson 1 + All About Me survey', 'One government-book lesson and the survey (the order of the two lessons may be the other way round).'],
        ['2026-11-02', '14:15', 'class-3a', 'book', 'Done: Book lesson 1 + All About Me survey', 'One government-book lesson and the survey.'],
        ['2026-11-02', '10:30', 'class-4a', 'book', 'Done: Book lesson 1 + All About Me survey', 'One government-book lesson and the survey (the order of the two lessons may be the other way round).'],
        ['2026-11-02', '11:15', 'class-4a', 'book', 'Done: Book lesson 1 + All About Me survey', 'One government-book lesson and the survey.'],
        ['2026-11-02', '16:05', 'class-3b', 'lesson', 'Done: All About Me survey', 'No book lesson today (the class has no books yet).'],
        ['2026-11-02', '09:45', 'class-4b', 'lesson', 'Done: All About Me survey', 'No book lesson today (the class has no books yet).'],
        // 3A: 3 book lessons left
        ['2026-11-03', '10:30', 'class-3a', 'book', 'Book lesson 2', B],
        ['2026-11-03', '11:15', 'class-3a', 'halloween', 'Halloween: Monster Pet Shop (teams)', PET],
        ['2026-11-05', '09:45', 'class-3a', 'book', 'Book lesson 3', B],
        ['2026-11-06', '10:30', 'class-3a', 'book', 'Book lesson 4', B],
        ['2026-11-06', '11:15', 'class-3a', 'halloween', 'Halloween Team Show + awards', SHOW],
        // 3B: 4 book lessons left
        ['2026-11-04', '10:30', 'class-3b', 'book', 'Book lesson 1 (hand out the books)', B],
        ['2026-11-04', '11:15', 'class-3b', 'halloween', 'Halloween: Monster Pet Shop (teams)', PET],
        ['2026-11-05', '10:30', 'class-3b', 'book', 'Book lesson 2', B],
        ['2026-11-05', '11:15', 'class-3b', 'book', 'Book lesson 3', B],
        ['2026-11-06', '09:00', 'class-3b', 'book', 'Book lesson 4', B],
        ['2026-11-06', '09:45', 'class-3b', 'halloween', 'Halloween Team Show + awards', SHOW],
        // 4A: 3 book lessons left (no Friday lesson)
        ['2026-11-03', '15:20', 'class-4a', 'book', 'Book lesson 2', B],
        ['2026-11-04', '14:15', 'class-4a', 'book', 'Book lesson 3', B],
        ['2026-11-04', '15:20', 'class-4a', 'halloween', 'Halloween: Monster Pet Shop (teams)', PET],
        ['2026-11-05', '16:05', 'class-4a', 'book', 'Book lesson 4', B],
        ['2026-11-05', '16:55', 'class-4a', 'halloween', 'Halloween Team Show + awards', SHOW],
        // 4B: 4 book lessons left
        ['2026-11-03', '09:00', 'class-4b', 'book', 'Book lesson 1 (hand out the books)', B],
        ['2026-11-03', '09:45', 'class-4b', 'halloween', 'Halloween: Monster Pet Shop (teams)', PET],
        ['2026-11-04', '12:45', 'class-4b', 'book', 'Book lesson 2', B],
        ['2026-11-04', '13:30', 'class-4b', 'book', 'Book lesson 3', B],
        ['2026-11-06', '14:15', 'class-4b', 'book', 'Book lesson 4', B],
        ['2026-11-06', '15:20', 'class-4b', 'halloween', 'Halloween Team Show + awards', SHOW]
      ];
      var list = customEvents().filter(function (e) {
        if (e && /^seed23-/.test(String(e.id || ''))) return false; // the old tournament week
        return !rows.some(function (r) { return e && e.date === r[0] && e.time === r[1] && e.classId === r[2]; });
      });
      rows.forEach(function (r, i) { list.push({ id: 'seed24-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      saveEvents(list);
      store().setCalendarFlag('seed24');
    } catch (e) { /* the calendar still works */ }
  }
  /* The Monster Pet Shop lesson is built: its calendar slots open it for the right class. */
  function petShopLinkOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed25')) return;
      var list = customEvents().slice(), n = 0;
      list.forEach(function (e) {
        if (!e || !/^seed24-/.test(String(e.id || '')) || !/Monster Pet Shop/.test(e.title || '')) return;
        var cls = String(e.classId || '').replace('class-', '');
        e.note = 'Teams of 4-5 with jobs (Artist, Writer, Speaker, Timer Boss): each team draws a Halloween pet and sells it in English. Open halloween-pet-shop/index.html?class=' + cls + ' and print halloween-pet-shop/worksheet.html?class=' + cls + ' (1 card per team).';
        n++;
      });
      if (n) saveEvents(list);
      store().setCalendarFlag('seed25');
    } catch (e) { /* the calendar still works */ }
  }
  /* The week's lesson plans (PDF + Word) are written: every slot of 3-6 Nov links its plan. */
  function weekPlansOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed26')) return;
      var P = { pet: 'Grade3-Grade4-Halloween-Monster-Pet-Shop-Lesson-Plan', show: 'Grade3-Grade4-Halloween-Team-Show-Lesson-Plan', book: 'Grade3-Grade4-Book-Lesson-Routine-Plan' };
      var list = customEvents().slice(), n = 0;
      list.forEach(function (e) {
        if (!e || !/^seed24-/.test(String(e.id || '')) || /^Done:/.test(e.title || '')) return;
        var k = /Pet Shop/.test(e.title) ? 'pet' : /Team Show/.test(e.title) ? 'show' : /Book lesson/.test(e.title) ? 'book' : '';
        if (!k || String(e.note || '').indexOf(P[k]) >= 0) return;
        e.note = (e.note ? e.note + ' ' : '') + 'Plan: lesson-plans/' + P[k] + '.';
        n++;
      });
      if (n) saveEvents(list);
      store().setCalendarFlag('seed26');
    } catch (e) { /* the calendar still works */ }
  }
  /* Update 3-6 Nov 2026 slots with the simplified 35-min Monster Pet Vet Clinic (no group work) and the two online Movie Cinema lessons (Bad Guys & Spider-Verse). */
  function movieAndEzPetWeekOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed27')) return;
      var list = customEvents().slice(), n = 0;
      list.forEach(function (e) {
        if (!e || !/^seed24-/.test(String(e.id || '')) || /^Done:/.test(e.title || '')) return;
        var cls = String(e.classId || '').replace('class-', '');
        var isG4 = /^4/.test(cls);
        if (/Pet Shop/i.test(e.title || '')) {
          e.title = '🎃 Monster Pet Vet Clinic (35-Min Individual PPP)';
          e.note = 'Easy 35-min whole-class + individual Circle & Say lesson (zero group work). Open halloween-pet-shop/index.html?class=' + cls + ' and print halloween-pet-shop/worksheet.html?class=' + cls + ' (1 page per pupil). Plan: lesson-plans/Grade3-Grade4-Halloween-Monster-Pet-Shop-Lesson-Plan.';
          n++;
        } else if (/Team Show/i.test(e.title || '')) {
          if (isG4) {
            e.title = '🕷️ Movie Cinema: Spider-Man & The Bad Guys';
            e.note = 'Watch & Answer online movie lesson (streams directly in the site with 10 auto-pause questions). Open watch-answer/index.html?lesson=spider-verse or watch-answer/index.html?lesson=bad-guys-holiday and print watch-answer/worksheet.html?lesson=spider-verse. Plan: lesson-plans/Grade3-Grade4-Spider-Man-Spider-Verse-Movie-Lesson-Plan.';
          } else {
            e.title = '🦊 Movie Cinema: The Bad Guys & Spider-Man';
            e.note = 'Watch & Answer online movie lesson (streams directly in the site with subtitles & 10 auto-pause questions). Open watch-answer/index.html?lesson=bad-guys-holiday or watch-answer/index.html?lesson=spider-verse and print watch-answer/worksheet.html?lesson=bad-guys-holiday. Plan: lesson-plans/Grade3-Grade4-Bad-Guys-Holiday-Movie-Lesson-Plan.';
          }
          n++;
        }
      });
      if (n) saveEvents(list);
      store().setCalendarFlag('seed27');
    } catch (e) { /* the calendar still works */ }
  }
  /* Week of 9-13 Nov 2026 (MEB week 9): Unit 5 in every class with the Magic Book + Game Maker (5 lessons), and
     2 government-book lessons per class (pages to fill in from the MEB week-9 plan). */
  function weekNov9Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed30')) return;
      var list = customEvents().slice();
      var rows = [
        ["2026-11-09", "09:45", "class-4b", "unit5", "Unit 5 · Lesson 1: Opener: Make Some Noise (pp. 72–73)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 72–73. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 1)."],
        ["2026-11-09", "10:30", "class-4a", "unit5", "Unit 5 · Lesson 1: Opener: Make Some Noise (pp. 72–73)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 72–73. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 1)."],
        ["2026-11-09", "11:15", "class-4a", "unit5", "Unit 5 · Lesson 2: Reading 1: The Art of Sound (pp. 74–77)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 74–77. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 2)."],
        ["2026-11-09", "13:30", "class-3a", "unit5", "Unit 5 · Lesson 1: Opener: Let’s Go Back (pp. 72–73)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 72–73. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 1)."],
        ["2026-11-09", "14:15", "class-3a", "unit5", "Unit 5 · Lesson 2: Reading 1: The Time Book (1) (pp. 74–77)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 74–77. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 2)."],
        ["2026-11-09", "16:05", "class-3b", "unit5", "Unit 5 · Lesson 1: Opener: Let’s Go Back (pp. 72–73)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 72–73. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 1)."],
        ["2026-11-10", "09:00", "class-4b", "unit5", "Unit 5 · Lesson 2: Reading 1: The Art of Sound (pp. 74–77)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 74–77. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 2)."],
        ["2026-11-10", "09:45", "class-4b", "book", "Government book lesson 1 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-10", "10:30", "class-3a", "book", "Government book lesson 1 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-10", "11:15", "class-3a", "unit5", "Unit 5 · Lesson 3: Reading 1: The Time Book (2) + Explore (pp. 78–80)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 78–80. Game: game-maker/index.html?set=g3-u5-timebook&game=cannon. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 3)."],
        ["2026-11-10", "15:20", "class-4a", "book", "Government book lesson 1 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-11", "10:30", "class-3b", "unit5", "Unit 5 · Lesson 2: Reading 1: The Time Book (1) (pp. 74–77)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 74–77. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 2)."],
        ["2026-11-11", "11:15", "class-3b", "book", "Government book lesson 1 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-11", "12:45", "class-4b", "unit5", "Unit 5 · Lesson 3: Explore Reading 1 + spelling ou + Cause and effect (pp. 78–79)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 78–79. Game: game-maker/index.html?set=g4-u5-foley&game=cannon. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 3)."],
        ["2026-11-11", "13:30", "class-4b", "unit5", "Unit 5 · Lesson 4: Reading 2: Beethoven’s 9th (pp. 80–85)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 80–85. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 4)."],
        ["2026-11-11", "14:15", "class-4a", "unit5", "Unit 5 · Lesson 3: Explore Reading 1 + spelling ou + Cause and effect (pp. 78–79)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 78–79. Game: game-maker/index.html?set=g4-u5-foley&game=cannon. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 3)."],
        ["2026-11-11", "15:20", "class-4a", "unit5", "Unit 5 · Lesson 4: Reading 2: Beethoven’s 9th (pp. 80–85)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 80–85. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 4)."],
        ["2026-11-12", "09:45", "class-3a", "unit5", "Unit 5 · Lesson 4: Main idea + Reading 2: Time Capsules (pp. 81–85)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 81–85. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 4)."],
        ["2026-11-12", "10:30", "class-3b", "unit5", "Unit 5 · Lesson 3: Reading 1: The Time Book (2) + Explore (pp. 78–80)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 78–80. Game: game-maker/index.html?set=g3-u5-timebook&game=cannon. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 3)."],
        ["2026-11-12", "11:15", "class-3b", "unit5", "Unit 5 · Lesson 4: Main idea + Reading 2: Time Capsules (pp. 81–85)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 81–85. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 4)."],
        ["2026-11-12", "16:05", "class-4a", "book", "Government book lesson 2 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-12", "16:55", "class-4a", "unit5", "Unit 5 · Lesson 5: Explore Reading 2, Think Together + Review (pp. 86–87)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 86–87. Game: game-maker/index.html?set=g4-u5-mega&game=cannon. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 5)."],
        ["2026-11-13", "09:00", "class-3b", "book", "Government book lesson 2 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-13", "09:45", "class-3b", "unit5", "Unit 5 · Lesson 5: Explore Reading 2, Phonics -nt, Think Together + Review (pp. 86–87)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 86–87. Game: game-maker/index.html?set=g3-u5-mega&game=cannon. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 5)."],
        ["2026-11-13", "10:30", "class-3a", "book", "Government book lesson 2 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-13", "11:15", "class-3a", "unit5", "Unit 5 · Lesson 5: Explore Reading 2, Phonics -nt, Think Together + Review (pp. 86–87)", "Open the Magic Book (magic-book/index.html?grade=3), pp. 86–87. Game: game-maker/index.html?set=g3-u5-mega&game=cannon. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 5)."],
        ["2026-11-13", "14:15", "class-4b", "book", "Government book lesson 2 (MEB week 9) · p. ___", "MEB book, the 35-minute routine: warm-up, the book pages, a short team game with the new words. Fill in the pages from the MEB week-9 plan. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan."],
        ["2026-11-13", "15:20", "class-4b", "unit5", "Unit 5 · Lesson 5: Explore Reading 2, Think Together + Review (pp. 86–87)", "Open the Magic Book (magic-book/index.html?grade=4), pp. 86–87. Game: game-maker/index.html?set=g4-u5-mega&game=cannon. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 5)."]
      ];
      list = list.filter(function (e) { return !rows.some(function (r) { return e.date === r[0] && e.time === r[1] && e.classId === r[2]; }); });
      rows.forEach(function (r, i) { list.push({ id: 'seed30-' + i, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] }); });
      list.push({ id: 'seed30-break', date: '2026-11-16', time: '', classId: '', type: 'other', title: 'Mid-term break (16-20 November)', note: '' });
      saveEvents(list);
      store().setCalendarFlag('seed30');
    } catch (e) { /* the calendar still works */ }
  }
  /* 9 Nov 2026: Tuesday 10 November is speaking day. Every lesson is the Talk Show (two episodes per grade). */
  function talkShowOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed31')) return;
      var SHOW = { 'class-4b|09:00': [4, 1, 'Make Some Noise!'], 'class-4b|09:45': [4, 2, 'Concert Night'], 'class-3a|10:30': [3, 1, 'The Time Show'], 'class-3a|11:15': [3, 2, 'Time Capsule TV'], 'class-4a|15:20': [4, 1, 'Make Some Noise!'] };
      var list = customEvents().slice(), plan = ' Plan: lesson-plans/Grade3-Grade4-Talk-Show-Speaking-Lesson-Plan';
      list.forEach(function (e) {
        var k = SHOW[e.classId + '|' + e.time]; if (e.date !== '2026-11-10' || !k) return;
        var was = e.title;
        e.title = 'Talk Show: ' + k[2] + ' (speaking battles)';
        e.note = 'Open talk-show/index.html?grade=' + k[0] + '&ep=' + k[1] + ' (Episode ' + k[1] + '). Four teams, the teacher judges.' + plan + '. Moved to a later lesson: ' + was.replace(/\(pp?\.[^)]*\)/g, '').trim() + '.';
        e.type = 'speaking';
      });
      saveEvents(list);
      store().setCalendarFlag('seed31');
    } catch (e) { /* the calendar still works */ }
  }
  /* 12 Nov 2026: Update all 28 Week 9 (9–13 Nov) K12 lesson entries with the complete English descriptions, wire the three Unit 5 smartboard revision games & printable worksheets (The Time Book, Time Capsule Mission, Sound Detectives), and sync WEEK_TT. */
  function unit5RevisionGamesOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed32')) return;
      var list = customEvents().slice(), changed = 0;
      var PLAN = {
        '2026-11-09|09:45|class-4b': ['unit5', 'Unit 5 Lesson 1 — Opener: Make Some Noise (pp. 72–73)', 'Introduced Unit 5 theme with the 3D Magic Book (magic-book/index.html?grade=4), loud vs. quiet sounds, and key vocabulary (Foley artist, studio, record, realistic, composer, orchestra). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 1).'],
        '2026-11-09|10:30|class-4a': ['unit5', 'Unit 5 Lesson 1 — Opener: Make Some Noise (pp. 72–73)', 'Introduced Unit 5 theme with the 3D Magic Book (magic-book/index.html?grade=4), loud vs. quiet sounds, and key vocabulary (Foley artist, studio, record, realistic, composer, orchestra). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 1).'],
        '2026-11-09|11:15|class-4a': ['unit5', 'Unit 5 Lesson 2 — Reading 1: The Art of Sound (pp. 74–77)', 'Read and discussed how Foley artists create movie sound effects in a studio (coconuts for horse hooves, metal sheet for thunder, lettuce for birds). Open magic-book/index.html?grade=4. Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 2).'],
        '2026-11-09|13:30|class-3a': ['unit5', "Unit 5 Lesson 1 — Opener: Let's Go Back (pp. 72–73)", 'Introduced Unit 5 theme with the 3D Magic Book (magic-book/index.html?grade=3), comparing past and present, and key vocabulary (ancient, strange, pharaoh, chariot, surprised, scared, coins, objects). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 1).'],
        '2026-11-09|14:15|class-3a': ['unit5', 'Unit 5 Lesson 2 — Reading 1: The Time Book Part 1 (pp. 74–77)', 'Read the story of Jannah finding the strange magic book in Cairo, travelling back to Ancient Egypt, and meeting the old woman. Open magic-book/index.html?grade=3. Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 2).'],
        '2026-11-09|16:05|class-3b': ['unit5', "Unit 5 Lesson 1 — Opener: Let's Go Back (pp. 72–73)", 'Introduced Unit 5 theme with the 3D Magic Book (magic-book/index.html?grade=3), comparing past and present, and key vocabulary (ancient, strange, pharaoh, chariot, surprised, scared, coins, objects). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 1).'],
        '2026-11-10|09:00|class-4b': ['speaking', 'Unit 5 Lesson 2 — Reading 1: The Art of Sound (pp. 74–77) & Talk Show Ep. 1', 'Read about Foley studio sound effects (magic-book/index.html?grade=4) and practised live speaking battles in Make Some Noise! Talk Show (talk-show/index.html?grade=4&ep=1). Plan: lesson-plans/Grade3-Grade4-Talk-Show-Speaking-Lesson-Plan.'],
        '2026-11-10|09:45|class-4b': ['speaking', 'MEB Government Book (Lesson 1) & Talk Show Ep. 2: Concert Night', 'Completed Week 9 MEB book vocabulary and listening exercises, followed by Concert Night Talk Show speaking practice (talk-show/index.html?grade=4&ep=2). Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-10|10:30|class-3a': ['speaking', 'MEB Government Book (Lesson 1) & Talk Show Ep. 1: The Time Show', 'Completed Week 9 MEB book vocabulary and listening activities, followed by The Time Show live speaking battles (talk-show/index.html?grade=3&ep=1). Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-10|11:15|class-3a': ['speaking', 'Unit 5 Lesson 3 — The Time Book Part 2 & Explore (pp. 78–80) + Talk Show Ep. 2', "Finished Jannah's escape from the Pharaoh's guards (magic-book/index.html?grade=3), answered comprehension questions, and practised speaking in Time Capsule TV (talk-show/index.html?grade=3&ep=2). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 3)."],
        '2026-11-10|15:20|class-4a': ['speaking', 'MEB Government Book (Lesson 1) & Talk Show Ep. 1–2: Make Some Noise!', 'Completed Week 9 MEB book activities and practised full-sentence speaking in Make Some Noise! & Concert Night Talk Show (talk-show/index.html?grade=4&ep=1). Plan: lesson-plans/Grade3-Grade4-Talk-Show-Speaking-Lesson-Plan.'],
        '2026-11-11|10:30|class-3b': ['unit5', 'Unit 5 Lesson 2 — Reading 1: The Time Book Part 1 (pp. 74–77) & Talk Show Ep. 1', "Read Jannah's journey to Ancient Egypt (magic-book/index.html?grade=3) and practised story Q&A in The Time Show (talk-show/index.html?grade=3&ep=1). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 2)."],
        '2026-11-11|11:15|class-3b': ['book', 'MEB Government Book (Lesson 1) & Talk Show Ep. 2: Time Capsule TV', 'Completed Week 9 MEB book vocabulary and listening activities, followed by Time Capsule TV speaking practice (talk-show/index.html?grade=3&ep=2). Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-11|12:45|class-4b': ['unit5', 'Unit 5 Lesson 3 — Explore Reading 1, Spelling "ou" & Cause/Effect (pp. 78–79)', 'Practised "ou" phonics words (sound, loud, cloud, count), cause-and-effect sentences (magic-book/index.html?grade=4), and the interactive Foley Sound Studio activity (game-maker/index.html?set=g4-u5-foley&game=cannon). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 3).'],
        '2026-11-11|13:30|class-4b': ['unit5', "Unit 5 Lesson 4 — Reading 2: Beethoven's 9th (pp. 80–85)", 'Read the biography of Ludwig van Beethoven composing and conducting his 9th Symphony while deaf; learned concert hall vocabulary (magic-book/index.html?grade=4). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 4).'],
        '2026-11-11|14:15|class-4a': ['unit5', 'Unit 5 Lesson 3 — Explore Reading 1, Spelling "ou" & Cause/Effect (pp. 78–79)', 'Practised "ou" phonics words (sound, loud, cloud, count), cause-and-effect sentences (magic-book/index.html?grade=4), and the interactive Foley Sound Studio activity (game-maker/index.html?set=g4-u5-foley&game=cannon). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 3).'],
        '2026-11-11|15:20|class-4a': ['unit5', "Unit 5 Lesson 4 — Reading 2: Beethoven's 9th (pp. 80–85)", 'Read the biography of Ludwig van Beethoven composing and conducting his 9th Symphony while deaf; sequenced life events and concert hall labels (magic-book/index.html?grade=4). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 4).'],
        '2026-11-12|09:45|class-3a': ['unit5', 'Unit 5 Lesson 4 — Reading 2: Time Capsules (pp. 81–85) & "The Time Book – Help Jannah!" Game/Worksheet', 'Identified Main Idea vs. Details, read about time capsules & Voyager 1–2 (magic-book/index.html?grade=3), and completed The Time Book smartboard revision (review-g3-time-book/index.html: escape maze, unscramble, story order, riddles) and worksheet (review-g3-time-book/worksheet.html). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 4).'],
        '2026-11-12|10:30|class-3b': ['unit5', 'Unit 5 Lesson 3 — The Time Book Part 2 (pp. 78–80) & "The Time Book – Help Jannah!" Game/Worksheet', "Finished Jannah's story (magic-book/index.html?grade=3) and completed the 5-activity smartboard revision (review-g3-time-book/index.html: Help Jannah Escape maze, letter unscramble, event order, main idea vs. detail, riddles) and worksheet (review-g3-time-book/worksheet.html). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 3)."],
        '2026-11-12|11:15|class-3b': ['unit5', 'Unit 5 Lesson 4 — Main Idea vs. Details & Reading 2: Time Capsules (pp. 81–85)', 'Practised finding the main idea and supporting details; read about time capsules and the Voyager 1 & 2 space missions (magic-book/index.html?grade=3). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 4).'],
        '2026-11-12|16:05|class-4a': ['book', 'MEB Government Book (Lesson 2)', 'Completed Week 9 MEB student book and workbook reading, listening, and pair speaking exercises. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-12|16:55|class-4a': ['unit5', 'Unit 5 Lesson 5 — Explore Reading 2, Think Together & "Sound Detectives" Revision/Worksheet (pp. 86–87)', 'Completed the 7-mission Sound Detectives smartboard revision (review-g4-sound-detectives/index.html: Foley clues, sound effects, loud/quiet, concert hall labels, Two Doors sorting, Beethoven timeline, feelings) and worksheet (review-g4-sound-detectives/worksheet.html). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 5).'],
        '2026-11-13|09:00|class-3b': ['book', 'MEB Government Book (Lesson 2)', 'Completed Week 9 MEB student book and workbook reading, listening, and pair speaking exercises. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-13|09:45|class-3b': ['unit5', 'Unit 5 Lesson 5 — Explore Reading 2, Phonics "-nt" & "Time Capsule Mission" Revision/Worksheet (pp. 86–87)', 'Completed the Time Capsule Mission smartboard revision (review-g3-time-capsule/index.html: capsule objects, 10x10 word search, sentence builder, 3 baskets sorting, opposites) and worksheet (review-g3-time-capsule/worksheet.html). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 5).'],
        '2026-11-13|10:30|class-3a': ['book', 'MEB Government Book (Lesson 2)', 'Completed Week 9 MEB student book and workbook reading, listening, and pair speaking exercises. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-13|11:15|class-3a': ['unit5', 'Unit 5 Lesson 5 — Explore Reading 2, Phonics "-nt" & "Time Capsule Mission" Revision/Worksheet (pp. 86–87)', 'Completed the Time Capsule Mission smartboard revision (review-g3-time-capsule/index.html: capsule objects, 10x10 word search, sentence builder, 3 baskets sorting, opposites) and worksheet (review-g3-time-capsule/worksheet.html). Plan: lesson-plans/Grade3-Unit5-Lets-Go-Back-Lesson-Plans (Lesson 5).'],
        '2026-11-13|14:15|class-4b': ['book', 'MEB Government Book (Lesson 2)', 'Completed Week 9 MEB student book and workbook reading, listening, and pair speaking exercises. Plan: lesson-plans/Grade3-Grade4-Book-Lesson-Routine-Plan.'],
        '2026-11-13|15:20|class-4b': ['unit5', 'Unit 5 Lesson 5 — Explore Reading 2, Think Together & "Sound Detectives" Revision/Worksheet (pp. 86–87)', 'Completed the 7-mission Sound Detectives smartboard revision (review-g4-sound-detectives/index.html: Foley clues, sound effects, loud/quiet, concert hall labels, Two Doors sorting, Beethoven timeline, feelings) and worksheet (review-g4-sound-detectives/worksheet.html). Plan: lesson-plans/Grade4-Unit5-Make-Some-Noise-Lesson-Plans (Lesson 5).']
      };
      list.forEach(function (e) {
        if (!e) return;
        var k = e.date + '|' + e.time + '|' + e.classId;
        if (PLAN[k]) {
          e.type = PLAN[k][0];
          e.title = PLAN[k][1];
          e.note = PLAN[k][2];
          changed++;
        }
      });
      if (changed) saveEvents(list);
      if (store().getTimetable && store().setTimetable) {
        var nextTT = {};
        Object.keys(WEEK_TT).forEach(function (cid) { nextTT[cid] = JSON.parse(JSON.stringify(WEEK_TT[cid])); });
        store().setTimetable(nextTT);
      }
      store().setCalendarFlag('seed32');
    } catch (e) { /* the calendar still works */ }
  }
  /* 22 Nov 2026: Seed Week 10 (Mon 23–Fri 27 Nov) — Speaking-Only Units 1–5 Review + Quizzes + Thu–Fri Speaking Quiz (28 lessons across 3A, 3B, 4A, 4B). */
  function weekNov23Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed33')) return;
      var list = customEvents().slice();
      var W10 = [
        /* Monday 23 Nov — Foley Sound Engineer Studio Launch + Units 1–2 Speaking Review */
        ['2026-11-23', '09:45', 'class-4b', 'speaking', 'Foley Sound Engineer Studio (35-Min Interactive Lesson) + Speaking Review', 'Launch Foley Sound Engineer Studio (foley-studio/index.html + foley-studio/worksheet.html): tap, shake & drag 8 sound tools live, dub 4 movies, and speak ON AIR! Bonus: Penalty 3D Slingshot (games/penalty3d/index.html?set=speak-choice-g4-u1).'],
        ['2026-11-23', '10:30', 'class-4a', 'speaking', 'Foley Sound Engineer Studio (35-Min Interactive Lesson)', 'Launch Foley Sound Engineer Studio (foley-studio/index.html + foley-studio/worksheet.html): touch/shake 8 sound props on the smartboard, solve Mystery Sounds, dub 4 movies live, and perform ON AIR!'],
        ['2026-11-23', '11:15', 'class-4a', 'speaking', 'Speaking Review · Units 1–2: Flashcards + Penalty 3D & Tug 3D', 'Warm up with Remember First flashcards, then play Penalty 3D Slingshot (games/penalty3d/index.html?set=speak-choice-g4-u1) and Tug 3D Acting (games/tug3d/index.html?set=speak-g4-u2).'],
        ['2026-11-23', '13:30', 'class-3a', 'speaking', 'Foley Sound Engineer Studio (35-Min Interactive CLIL & Speaking Lesson)', 'Launch Foley Sound Engineer Studio (foley-studio/index.html + foley-studio/worksheet.html): pupils touch, shake & drag 8 Foley tools to create realistic sounds, dub movies, and speak full sentences!'],
        ['2026-11-23', '14:15', 'class-3a', 'speaking', 'Speaking Review · Units 1–2: Flashcards + Penalty 3D & Tug 3D', 'Warm up with Remember First flashcards, then practise Units 1–2 speaking cards in Penalty 3D Slingshot (games/penalty3d/index.html?set=speak-choice-g3-u1) and Tug 3D (games/tug3d/index.html?set=speak-g3-u2).'],
        ['2026-11-23', '16:05', 'class-3b', 'speaking', 'Foley Sound Engineer Studio (35-Min Interactive Lesson) + Speaking Review', 'Launch Foley Sound Engineer Studio (foley-studio/index.html + foley-studio/worksheet.html): interactive 8-tool Foley workbench, live movie dubbing & ON AIR speaking show!'],

        /* Tuesday 24 Nov — Units 3–4 Speaking Review + MEB Lesson 1 */
        ['2026-11-24', '09:00', 'class-4b', 'speaking', 'Speaking Review · Units 3–4: Sprint Race 3D & Bowling 3D', 'Review Arctic & Clean Cars + Teamwork speaking sentences with Remember First flashcards in Sprint Race 3D (games/race3d/index.html?set=speak-choice-g4-u3) and Bowling 3D (games/bowling3d/index.html?set=speak-choice-g4-u4).'],
        ['2026-11-24', '09:45', 'class-4b', 'book', 'MEB Government Book (Lesson 1) + Speaking Warm-Up', 'Week 10 MEB student book speaking & listening activities + 5-min pair speaking warm-up (speaking-quiz/worksheet.html?grade=4).'],
        ['2026-11-24', '10:30', 'class-3a', 'book', 'MEB Government Book (Lesson 1) + Speaking Warm-Up', 'Week 10 MEB student book speaking & listening activities + 5-min pair speaking warm-up (speaking-quiz/worksheet.html?grade=3).'],
        ['2026-11-24', '11:15', 'class-3a', 'speaking', 'Speaking Review · Units 3–4: Money & Mystery Race / Bowling 3D', 'Practise How Much Is It? & Mona Lisa / Volcano speaking cards with Remember First flashcards in Sprint Race 3D (games/race3d/index.html?set=speak-choice-g3-u3) and Bowling 3D (games/bowling3d/index.html?set=speak-choice-g3-u4).'],
        ['2026-11-24', '15:20', 'class-4a', 'book', 'MEB Government Book (Lesson 1) + Speaking Warm-Up', 'Week 10 MEB student book speaking & listening activities + 5-min pair speaking warm-up (speaking-quiz/worksheet.html?grade=4).'],

        /* Wednesday 25 Nov — Unit 5 & All-Units (1–5) Mega Speaking Review + Smart Mix Quiz */
        ['2026-11-25', '10:30', 'class-3b', 'speaking', 'Speaking Review · Units 3–4: Money & Mystery Race / Bowling 3D', 'Practise Units 3–4 speaking choice & acting with Remember First flashcards in Sprint Race 3D (games/race3d/index.html?set=speak-choice-g3-u3) and Bowling 3D (games/bowling3d/index.html?set=speak-choice-g3-u4).'],
        ['2026-11-25', '11:15', 'class-3b', 'book', 'MEB Government Book (Lesson 1) + Speaking Warm-Up', 'Week 10 MEB student book speaking & listening activities + 5-min pair speaking warm-up (speaking-quiz/worksheet.html?grade=3).'],
        ['2026-11-25', '12:45', 'class-4b', 'speaking', 'Speaking Review · Unit 5: Make Some Noise + Board Game 3D', 'Warm up with Remember First flashcards on Foley Studio & Beethoven, then play Board Game 3D (games/board3d/index.html?set=speak-choice-g4-u5) and Talk Show (talk-show/index.html?grade=4).'],
        ['2026-11-25', '13:30', 'class-4b', 'quiz', 'Units 1–5 Speaking Choice Mega Quiz · Bomb/Cannon 3D + Exit Ticket', 'All-Units Speaking Choice review in Bomb or Bonus 3D (games/bomb3d/index.html?set=speak-choice-g4) with Smart Mix & 3-question Exit Ticket.'],
        ['2026-11-25', '14:15', 'class-4a', 'speaking', 'Speaking Review · Units 3–5: Arctic, Teamwork & Noise (Board 3D)', 'Warm up with Remember First flashcards, then play Board Game 3D (games/board3d/index.html?set=speak-choice-g4-u5) and Bowling 3D (games/bowling3d/index.html?set=speak-choice-g4-u3).'],
        ['2026-11-25', '15:20', 'class-4a', 'quiz', 'Units 1–5 Speaking Choice Mega Quiz · Bomb/Cannon 3D + Exit Ticket', 'All-Units Speaking Choice review in Bomb or Bonus 3D (games/bomb3d/index.html?set=speak-choice-g4) with Smart Mix & 3-question Exit Ticket.'],

        /* Thursday 26 Nov — Speaking Quiz Day 1 (1-on-1 Units 1–5 Check + Pair Practice Cards) & MEB Lesson 2 */
        ['2026-11-26', '09:45', 'class-3a', 'quiz', 'Units 1–5 Speaking Quiz · Day 1 (Group A) + Pair Practice Cards', 'Run 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3) while pairs practise with printed cards (speaking-quiz/worksheet.html?grade=3).'],
        ['2026-11-26', '10:30', 'class-3b', 'speaking', 'Speaking Review · Unit 5 & All-Units (1–5) Mega Quiz (Board/Bomb 3D)', 'Warm up with Remember First flashcards, then play Units 1–5 Speaking Choice in Board Game 3D (games/board3d/index.html?set=speak-choice-g3) and Bomb 3D (games/bomb3d/index.html?set=speak-g3-u5).'],
        ['2026-11-26', '11:15', 'class-3b', 'quiz', 'Units 1–5 Speaking Quiz · Day 1 (Group A) + Pair Practice Cards', 'Run 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3) while pairs practise with printed cards (speaking-quiz/worksheet.html?grade=3).'],
        ['2026-11-26', '16:05', 'class-4a', 'book', 'MEB Government Book (Lesson 2) + Pair Speaking Warm-Up', 'Week 10 MEB Lesson 2 + printed pair speaking cards warm-up (speaking-quiz/worksheet.html?grade=4).'],
        ['2026-11-26', '16:55', 'class-4a', 'quiz', 'Units 1–5 Speaking Quiz · Day 1 & 2 (Full Class Check)', 'Run 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=4) while pairs practise with cards (speaking-quiz/worksheet.html?grade=4) + Penalty 3D celebration!'],

        /* Friday 27 Nov — Speaking Quiz Day 2 (Finish Full Class + 3D Speaking Celebration) & MEB Lesson 2 */
        ['2026-11-27', '09:00', 'class-3b', 'book', 'MEB Government Book (Lesson 2)', 'Completed Week 10 MEB student book and workbook listening & speaking practice.'],
        ['2026-11-27', '09:45', 'class-3b', 'quiz', 'Units 1–5 Speaking Quiz · Day 2 (Group B) + 3D Speaking Celebration', 'Finish 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3), award XP, and celebrate with Cannon 3D (games/cannon3d/index.html?set=speak-choice-g3).'],
        ['2026-11-27', '10:30', 'class-3a', 'book', 'MEB Government Book (Lesson 2)', 'Completed Week 10 MEB student book and workbook listening & speaking practice.'],
        ['2026-11-27', '11:15', 'class-3a', 'quiz', 'Units 1–5 Speaking Quiz · Day 2 (Group B) + 3D Speaking Celebration', 'Finish 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3), award XP, and celebrate with Cannon 3D (games/cannon3d/index.html?set=speak-choice-g3).'],
        ['2026-11-27', '14:15', 'class-4b', 'book', 'MEB Government Book (Lesson 2)', 'Completed Week 10 MEB student book and workbook listening & speaking practice.'],
        ['2026-11-27', '15:20', 'class-4b', 'quiz', 'Units 1–5 Speaking Quiz · Day 1 & 2 + 3D Speaking Celebration', 'Run 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=4), award XP, and celebrate with Cannon 3D (games/cannon3d/index.html?set=speak-choice-g4).']
      ];
      W10.forEach(function (r, idx) {
        var exists = list.some(function (e) { return e && e.date === r[0] && e.time === r[1] && e.classId === r[2]; });
        if (!exists) {
          list.push({ id: 'seed33-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
        }
      });
      saveEvents(list);
      store().setCalendarFlag('seed33');
    } catch (e) { /* the calendar still works */ }
  }
  /* 26 Nov 2026: Place Build the Bridge 3D & Courtside to Curtain Call 3D into Friday 27 Nov 2026 lesson slots (3B, 3A, 4B). */
  function friNov27Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed34')) return;
      var list = customEvents().slice();
      var FRI = {
        '2026-11-27|09:00|class-3b': ['speaking', 'MEB Lesson 2 + 🌉 Build the Bridge 3D (Full-Sentence Warm-Up)', 'Week 10 MEB Lesson 2 listening & speaking + 10-min full-sentence challenge in Build the Bridge 3D (build-the-bridge/index.html?grade=3) with printable sheet (build-the-bridge/worksheet.html).'],
        '2026-11-27|09:45|class-3b': ['speaking', '🌉 Build the Bridge 3D (Full-Sentence Speaking) & Speaking Quiz Day 2', 'Push full-sentence speaking in Build the Bridge 3D (build-the-bridge/index.html?grade=3 + build-the-bridge/worksheet.html), then finish 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3).'],
        '2026-11-27|10:30|class-3a': ['speaking', 'MEB Lesson 2 + 🌉 Build the Bridge 3D (Full-Sentence Warm-Up)', 'Week 10 MEB Lesson 2 listening & speaking + 10-min full-sentence challenge in Build the Bridge 3D (build-the-bridge/index.html?grade=3) with printable sheet (build-the-bridge/worksheet.html).'],
        '2026-11-27|11:15|class-3a': ['speaking', '🌉 Build the Bridge 3D (Full-Sentence Speaking) & Speaking Quiz Day 2', 'Push full-sentence speaking in Build the Bridge 3D (build-the-bridge/index.html?grade=3 + build-the-bridge/worksheet.html), then finish 1-on-1 Units 1–5 Speaking Quiz (speaking-quiz/index.html?grade=3).'],
        '2026-11-27|14:15|class-4b': ['speaking', '🎭 Courtside to Curtain Call 3D (3-Zone Adventure) + MEB Lesson 2', 'Launch the 3-Zone 3D Adventure (courtside-to-curtain/index.html + courtside-to-curtain/worksheet.html): Sunny Basketball Court, Red Festival Train Park & Grand Theatre Stage Show with Speak-to-Act Lock!'],
        '2026-11-27|15:20|class-4b': ['speaking', '🌉 Build the Bridge 3D + 🎭 Courtside 3D & Units 1–5 Speaking Quiz', 'Full-sentence speaking showdown in Build the Bridge 3D (build-the-bridge/index.html?grade=4 + build-the-bridge/worksheet.html), Grand Theatre Finale (courtside-to-curtain/index.html), and Speaking Quiz (speaking-quiz/index.html?grade=4).']
      };
      var seen = {};
      list.forEach(function (e) {
        if (!e) return;
        var k = e.date + '|' + e.time + '|' + e.classId;
        if (FRI[k]) {
          e.type = FRI[k][0];
          e.title = FRI[k][1];
          e.note = FRI[k][2];
          seen[k] = 1;
        }
      });
      Object.keys(FRI).forEach(function (k, idx) {
        if (seen[k]) return;
        var p = k.split('|');
        list.push({ id: 'seed34-' + idx, date: p[0], time: p[1], classId: p[2], type: FRI[k][0], title: FRI[k][1], note: FRI[k][2] });
      });
      saveEvents(list);
      store().setCalendarFlag('seed34');
    } catch (e) { /* the calendar still works */ }
  }
  /* 6 Dec 2026: Seed Monday 7 Dec 2026 (Season 2 Launch Day ONLY) across all 6 Monday slots (4B, 4A x2, 3A x2, 3B). */
  function monDec7Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed35c')) return;
      var list = customEvents().filter(function (e) { return !/^seed35/.test(String(e && e.id || '')); });
      var MON7 = [
        ['2026-12-07', '09:45', 'class-4b', 'speaking', 'Season 2 Launch Show + Lesson 1 & 2 (G4 Wonderland 3D)', 'Open season2/launch.html (choose Live mode in 4B), hand out season2/certificates.html, then run Lesson 1 season2-lesson1-rescue/index.html?grade=g4 (Bowling 3D, Cannon 3D, Tug 3D) or Lesson 2 season2-lesson2-adventure/index.html?grade=g4 (Penalty 3D, Race 3D, Board 3D). Plans: lesson-plans/Season2-Week1-Monday-Exam-Rescue-Guide.pdf and lesson-plans/Season2-Week1-Lesson2-Unit5-Adventure-Guide.pdf'],
        ['2026-12-07', '10:30', 'class-4a', 'speaking', 'Season 2 Launch Show + Lesson 1 (G4 Wonderland Exam Recovery 3D)', 'Open season2/launch.html & season2/certificates.html, then launch Lesson 1 season2-lesson1-rescue/index.html?grade=g4 (Bowling 3D, Cannon 3D, Tug 3D + 5m Exit Sentence). Plan: lesson-plans/Season2-Week1-Monday-Exam-Rescue-Guide.pdf'],
        ['2026-12-07', '11:15', 'class-4a', 'speaking', 'Lesson 2 (G4 Wonderland Make Some Noise 3D) + Lantern Floor', 'Run Lesson 2 season2-lesson2-adventure/index.html?grade=g4 (Penalty 3D, Race 3D, Board 3D + 5m Exit Sentence), or duels in season2/floor.html & season2/mystery.html. Plan: lesson-plans/Season2-Week1-Lesson2-Unit5-Adventure-Guide.pdf'],
        ['2026-12-07', '13:30', 'class-3a', 'speaking', 'Season 2 Launch Show + Lesson 1 (G3 Ancient Egypt Exam Recovery 3D)', 'Open season2/launch.html & season2/certificates.html, then launch Lesson 1 season2-lesson1-rescue/index.html?grade=g3 (Bowling 3D, Cannon 3D, Tug 3D + 5m Exit Sentence). Plan: lesson-plans/Season2-Week1-Monday-Exam-Rescue-Guide.pdf'],
        ['2026-12-07', '14:15', 'class-3a', 'speaking', 'Lesson 2 (G3 Ancient Egypt The Time Book 3D) + Lantern Floor', 'Run Lesson 2 season2-lesson2-adventure/index.html?grade=g3 (Penalty 3D, Race 3D, Board 3D + 5m Exit Sentence), or duels in season2/floor.html & season2/mystery.html. Plan: lesson-plans/Season2-Week1-Lesson2-Unit5-Adventure-Guide.pdf'],
        ['2026-12-07', '16:05', 'class-3b', 'speaking', 'Season 2 Launch Show + Lesson 1 & 2 (G3 Ancient Egypt 3D)', 'Open season2/launch.html & season2/certificates.html, then run Lesson 1 season2-lesson1-rescue/index.html?grade=g3 (Bowling 3D, Cannon 3D, Tug 3D) or Lesson 2 season2-lesson2-adventure/index.html?grade=g3 (Penalty 3D, Race 3D, Board 3D). Plans: lesson-plans/Season2-Week1-Monday-Exam-Rescue-Guide.pdf and lesson-plans/Season2-Week1-Lesson2-Unit5-Adventure-Guide.pdf'],
        ['2026-12-07', '', '', 'task', 'Launch Day Note: Switch 09:45 (4B) Lantern Festival to 🌟 Live · Hand out Season 1 Certificates · 2 Ready 3D Lessons per Grade + 5-min Exit Sentence!', '']
      ];
      list = list.filter(function (e) {
        return !MON7.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      MON7.forEach(function (r, idx) {
        list.push({ id: 'seed35b-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seed35c');
    } catch (e) { /* the calendar still works */ }
  }
  /* 6 Dec 2026: Replace any saved "FIFA walkouts" brand text with "Star Walkouts" in seed35b-* events. */
  function monDec7StarNameOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed35c')) return;
      var list = customEvents().slice(), changed = 0;
      list.forEach(function (e) {
        if (!e || !/^seed35b-/.test(String(e.id || ''))) return;
        if (/FIFA\s+walkouts/i.test(e.title || '')) { e.title = String(e.title).replace(/FIFA\s+walkouts/gi, 'Star Walkouts'); changed++; }
        if (/FIFA\s+walkouts/i.test(e.note || '')) { e.note = String(e.note).replace(/FIFA\s+walkouts/gi, 'Star Walkouts'); changed++; }
      });
      if (changed) saveEvents(list);
      store().setCalendarFlag('seed35c');
    } catch (e) { /* ignore */ }
  }
  /* 8 Dec 2026: Seed Tuesday 8 Dec – Friday 11 Dec 2026 (22 periods across 3A, 3B, 4A, 4B) — Season 2 Lantern Island Week 1 (ZERO MEB books): 3 Distinct Creative Make-Up Lessons + 2D Arcade Activities + Mystery of the Missing Light Ch.1 Story Booklet + The Lantern Floor + Weekly Class XP Target. */
  function tueFriDec8to11MakeupOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed38a')) return;
      var list = customEvents().filter(function (e) { return !/^seed3[678]/.test(String(e && e.id || '')); });
      var MAKEUP = [
        /* Tuesday 8 Dec 2026 (5 periods: 4B x2, 3A x2, 4A x1) */
        ['2026-12-08', '09:00', 'class-4b', 'speaking', '🔦 Lantern Treasure Vault (G4 Wonderland · Make-Up 1)', '35-min Speaking-First vault mission with Mystery Spotlight, 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=4), 1v1 Word Duel, 3D Cannon/Bowling Arena, and 4-min Exit Sentence in season2-makeup1-words/index.html?grade=g4. Earns +10 XP toward our Weekly Class XP Target (Terrace / Speaking Room / Movie Day). Printables: season2-makeup1-words/printable-exit-slip.html?grade=g4 and season2-makeup1-words/worksheet.html?grade=g4. Plan: lesson-plans/Season2-MakeUp1-Guide.pdf'],
        ['2026-12-08', '09:45', 'class-4b', 'unit5', '🕵️ Mystery of the Missing Light Ch.1 Booklet & 3D Penalty Arena (G4)', 'Hand out Mystery of the Missing Light — Chapter 1 Story Booklet (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf, lesson-plans/Mystery-Missing-Light-Ch1-Grade4.html) for between-class Speaking XP clues, unlock Clue #1 in season2/mystery.html, then play 3D Penalty Shootout (games/penalty3d/index.html?teams=4&set=s2-g4-makeup1) toward our Weekly Class XP Target!'],
        ['2026-12-08', '10:30', 'class-3a', 'speaking', '🔦 Lantern Treasure Vault (G3 Ancient Egypt · Make-Up 1)', '35-min Speaking-First vault mission with Mystery Spotlight, 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=3), 1v1 Word Duel, 3D Cannon/Bowling Arena, and 4-min Exit Sentence in season2-makeup1-words/index.html?grade=g3. Earns +10 XP toward our Weekly Class XP Target (Terrace / Speaking Room / Movie Day). Printables: season2-makeup1-words/printable-exit-slip.html?grade=g3 and season2-makeup1-words/worksheet.html?grade=g3. Plan: lesson-plans/Season2-MakeUp1-Guide.pdf'],
        ['2026-12-08', '11:15', 'class-3a', 'unit5', '🕵️ Mystery of the Missing Light Ch.1 Booklet & 3D Penalty Arena (G3)', 'Hand out Mystery of the Missing Light — Chapter 1 Story Booklet (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf, lesson-plans/Mystery-Missing-Light-Ch1-Grade3.html) for between-class Speaking XP clues, unlock Clue #1 in season2/mystery.html, then play 3D Penalty Shootout (games/penalty3d/index.html?teams=4&set=s2-g3-makeup1) toward our Weekly Class XP Target!'],
        ['2026-12-08', '15:20', 'class-4a', 'speaking', '🔦 Lantern Treasure Vault (G4 Wonderland · Make-Up 1) + Mystery Ch.1 Booklet', '35-min Speaking-First vault mission with Mystery Spotlight, 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=4), 1v1 Word Duel, 3D Cannon/Bowling Arena, and 4-min Exit Sentence in season2-makeup1-words/index.html?grade=g4. Hand out Mystery of the Missing Light — Chapter 1 Story Booklet (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf, lesson-plans/Mystery-Missing-Light-Ch1-Grade4.html). Printables: season2-makeup1-words/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp1-Guide.pdf'],

        /* Wednesday 9 Dec 2026 (6 periods: 3B x2, 4B x2, 4A x2) */
        ['2026-12-09', '10:30', 'class-3b', 'speaking', '🔦 Lantern Treasure Vault (G3 Ancient Egypt · Make-Up 1) + Mystery Ch.1 Booklet', '35-min Speaking-First vault mission with Mystery Spotlight, 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=3), 1v1 Word Duel, 3D Cannon/Bowling Arena, and 4-min Exit Sentence in season2-makeup1-words/index.html?grade=g3. Hand out Mystery of the Missing Light — Chapter 1 Story Booklet (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf, lesson-plans/Mystery-Missing-Light-Ch1-Grade3.html). Printables: season2-makeup1-words/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp1-Guide.pdf'],
        ['2026-12-09', '11:15', 'class-3b', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G3 · 3B 4-Chunk Rescue · Make-Up 2)', 'High-priority 3B 4-Chunk Sentence Train & Past-Tense speaking rescue with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3), 1v1 Sentence Clash, 3D Tug/Penalty Arena, 4-Child Living Line-Up, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g3. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-09', '12:45', 'class-4b', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G4 Wonderland · Make-Up 2)', '35-min Speaking-First railway mission covering Past Tense and "so" vs "but" with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g4. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-09', '13:30', 'class-4b', 'unit5', '🏆 The Lantern Floor Competition Launch & Mystery Ch.1 Clues (G4)', 'Check Mystery of the Missing Light Ch.1 speaking clues (+10 Speaking XP!), kick off The Lantern Floor Season 2 duels in season2/floor.html, and play 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4) + 3D Cannon Arena (games/cannon3d/index.html?teams=4&set=s2-g4-makeup2) toward our Weekly Class XP Target!'],
        ['2026-12-09', '14:15', 'class-4a', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G4 Wonderland · Make-Up 2)', '35-min Speaking-First railway mission covering Past Tense and "so" vs "but" with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g4. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-09', '15:20', 'class-4a', 'unit5', '🏆 The Lantern Floor Competition Launch & Mystery Ch.1 Clues (G4)', 'Check Mystery of the Missing Light Ch.1 speaking clues (+10 Speaking XP!), kick off The Lantern Floor Season 2 duels in season2/floor.html, and play 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4) + 3D Cannon Arena (games/cannon3d/index.html?teams=4&set=s2-g4-makeup2) toward our Weekly Class XP Target!'],

        /* Thursday 10 Dec 2026 (5 periods: 3A x1, 3B x2, 4A x2) */
        ['2026-12-10', '09:45', 'class-3a', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G3 Ancient Egypt · Make-Up 2)', '35-min Speaking-First railway mission covering 4-Chunk Order and Past Tense with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g3. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-10', '10:30', 'class-3b', 'unit5', '🌉 Sky Bridge Speaking Workshop & Mystery Ch.1 Clues (G3)', 'Check Mystery of the Missing Light Ch.1 clues (+10 Speaking XP!), build full spoken sentences in 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3) and Build the Bridge 3D (build-the-bridge/index.html?grade=3), plus 3D Monster Bowling (games/bowling3d/index.html?teams=4&set=s2-g3-makeup2) toward our Weekly Class XP Target!'],
        ['2026-12-10', '11:15', 'class-3b', 'unit5', '🏆 The Lantern Floor Competition Launch & 2D Lantern Word Catcher (G3)', 'Launch The Lantern Floor Season 2 timed picture-word duels in season2/floor.html, warm up with 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=3) and Talk Show Studio (talk-show/index.html?grade=3&ep=1), plus 4-min Exit Sentence for +10 Writing XP!'],
        ['2026-12-10', '16:05', 'class-4a', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G4 Wonderland · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=4), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g4. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-10', '16:55', 'class-4a', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G4)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],

        /* Friday 11 Dec 2026 (6 periods: 3B x2, 3A x2, 4B x2) */
        ['2026-12-11', '09:00', 'class-3b', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G3 Ancient Egypt · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=3), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g3. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-11', '09:45', 'class-3b', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G3)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-11', '10:30', 'class-3a', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G3 Ancient Egypt · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=3), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g3. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-11', '11:15', 'class-3a', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G3)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-11', '14:15', 'class-4b', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G4 Wonderland · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=4), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g4. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-11', '15:20', 'class-4b', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G4)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-08', '', '', 'task', 'Season 2 Lantern Island Week 1: 3 Creative Make-Up Lessons (Lantern Treasure Vault, Express Sentence Train & Sky Bridge, Lantern Mystery Theatre) + 2D Arcade Games + Mystery of the Missing Light Ch.1 Story Booklet + The Lantern Floor + Weekly Class XP Target!', '']
      ];
      list = list.filter(function (e) {
        return !MAKEUP.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      MAKEUP.forEach(function (r, idx) {
        list.push({ id: 'seed38a-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      if (store().getTimetable && store().setTimetable) {
        var nextTT = {};
        Object.keys(WEEK_TT).forEach(function (cid) { nextTT[cid] = JSON.parse(JSON.stringify(WEEK_TT[cid])); });
        store().setTimetable(nextTT);
      }
      store().setCalendarFlag('seed38a');
    } catch (e) { /* the calendar still works */ }
  }
  /* 10 Dec 2026: Record Wed 9 Dec (Global Readings Book Day) & Thu 10 Dec (Inspection / Exam-Review / Book Day — no Make-Up lessons taught), shift missed Make-Up lessons forward to Fri 11 Dec (3B, 3A, 4B), and push Make-Up 3 + Season 2 Week 1 Finale to Mon 14 – Wed 16 Dec 2026. */
  function shiftDec10to16Once() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed39a')) return;
      var list = customEvents().filter(function (e) { return !/^seed39/.test(String(e && e.id || '')); });
      var SHIFT = [
        /* Wednesday 9 Dec 2026 — Global Readings Book Day (Make-Up lessons shifted forward) */
        ['2026-12-09', '10:30', 'class-3b', 'book', '📖 Global Readings Book Lesson (Reading & Workbook)', 'Worked in the Global Readings student book and workbook. Make-Up 1 & 2 shifted to Friday 11 Dec.'],
        ['2026-12-09', '11:15', 'class-3b', 'book', '📖 Global Readings Book Lesson (Reading & Speaking)', 'Continued Global Readings book exercises and reading aloud. Make-Up 1 & 2 shifted to Friday 11 Dec.'],
        ['2026-12-09', '12:45', 'class-4b', 'book', '📖 Global Readings Book Lesson (Reading & Workbook)', 'Worked in the Global Readings student book and workbook. Make-Up 2 & Lantern Floor shifted to Friday 11 Dec.'],
        ['2026-12-09', '13:30', 'class-4b', 'book', '📖 Global Readings Book Lesson (Reading & Speaking)', 'Continued Global Readings book exercises and comprehension. Make-Up 2 & Lantern Floor shifted to Friday 11 Dec.'],
        ['2026-12-09', '14:15', 'class-4a', 'book', '📖 Global Readings Book Lesson (Reading & Workbook)', 'Worked in the Global Readings student book and workbook. Make-Up 2 & Lantern Floor shifted to Monday 14 Dec.'],
        ['2026-12-09', '15:20', 'class-4a', 'book', '📖 Global Readings Book Lesson (Reading & Speaking)', 'Continued Global Readings book exercises and comprehension. Make-Up 2 & Lantern Floor shifted to Monday 14 Dec.'],

        /* Thursday 10 Dec 2026 — Inspection / Exam-Review / Book Day (No Make-Up Lesson Taught) */
        ['2026-12-10', '09:45', 'class-3a', 'other', '📋 Inspection / Exam-Review & Book Day (No Make-Up Taught)', 'School inspection & exam-review / book day. Make-Up 2 (Express Sentence Train) shifted to Friday 11 Dec.'],
        ['2026-12-10', '10:30', 'class-3b', 'other', '📋 Inspection / Exam-Review & Book Day (No Make-Up Taught)', 'School inspection & exam-review / book day. Make-Up 1 & 2 shifted to Friday 11 Dec.'],
        ['2026-12-10', '11:15', 'class-3b', 'other', '📋 Inspection / Exam-Review & Book Day (No Make-Up Taught)', 'School inspection & exam-review / book day. Lantern Floor & Make-Up 3 shifted to Mon 14 – Wed 16 Dec.'],
        ['2026-12-10', '16:05', 'class-4a', 'other', '📋 Inspection / Exam-Review & Book Day (No Make-Up Taught)', 'School inspection & exam-review / book day. Make-Up 2 shifted to Mon 14 Dec; Make-Up 3 shifted to Tue 15 Dec.'],
        ['2026-12-10', '16:55', 'class-4a', 'other', '📋 Inspection / Exam-Review & Book Day (No Make-Up Taught)', 'School inspection & exam-review / book day. Week 1 Finale shifted to Wed 16 Dec.'],

        /* Friday 11 Dec 2026 — Shifted Missed Make-Up Lessons (6 periods: 3B x2, 3A x2, 4B x2) */
        ['2026-12-11', '09:00', 'class-3b', 'speaking', '🔦 Lantern Treasure Vault (G3 Ancient Egypt · Make-Up 1) + Mystery Ch.1 Booklet', 'Shifted from Wed 9 Dec: 35-min Speaking-First vault mission with Mystery Spotlight, 2D Lantern Word Catcher (games/arcade2d/lantern-catch.html?grade=3), 1v1 Word Duel, 3D Cannon/Bowling Arena, and 4-min Exit Sentence in season2-makeup1-words/index.html?grade=g3. Hand out Mystery of the Missing Light — Chapter 1 Story Booklet (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf). Printables: season2-makeup1-words/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp1-Guide.pdf'],
        ['2026-12-11', '09:45', 'class-3b', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G3 · 3B 4-Chunk Rescue · Make-Up 2)', 'Shifted from Wed 9 Dec: High-priority 3B 4-Chunk Sentence Train & Past-Tense speaking rescue with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3), 1v1 Sentence Clash, 3D Tug/Penalty Arena, 4-Child Living Line-Up, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g3. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-11', '10:30', 'class-3a', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G3 Ancient Egypt · Make-Up 2)', 'Shifted from Thu 10 Dec: 35-min Speaking-First railway mission covering 4-Chunk Order and Past Tense with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g3. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-11', '11:15', 'class-3a', 'unit5', '🏆 The Lantern Floor Competition Launch & Mystery Ch.1 Clues (G3)', 'Check Mystery of the Missing Light Ch.1 clues (+10 Speaking XP!), kick off The Lantern Floor Season 2 timed duels in season2/floor.html, and play 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=3) + 3D Monster Bowling (games/bowling3d/index.html?teams=4&set=s2-g3-makeup2) toward our Weekly Class XP Target!'],
        ['2026-12-11', '14:15', 'class-4b', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G4 Wonderland · Make-Up 2)', 'Shifted from Wed 9 Dec: 35-min Speaking-First railway mission covering Past Tense and "so" vs "but" with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g4. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-11', '15:20', 'class-4b', 'unit5', '🏆 The Lantern Floor Competition Launch & Mystery Ch.1 Clues (G4)', 'Shifted from Wed 9 Dec: Check Mystery of the Missing Light Ch.1 speaking clues (+10 Speaking XP!), kick off The Lantern Floor Season 2 duels in season2/floor.html, and play 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4) + 3D Cannon Arena (games/cannon3d/index.html?teams=4&set=s2-g4-makeup2) toward our Weekly Class XP Target!'],

        /* Monday 14 Dec 2026 — Make-Up 3 + Finale (and 4A Make-Up 2 + Lantern Floor) */
        ['2026-12-14', '09:45', 'class-4b', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G4 Wonderland · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=4), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g4. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-14', '10:30', 'class-4a', 'speaking', '🚂 Express Sentence Train & Sky Bridge (G4 Wonderland · Make-Up 2)', 'Shifted from last week: 35-min Speaking-First railway mission covering Past Tense and "so" vs "but" with Animated Train-Car Coupler, 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4), 1v1 Sentence Clash, 3D Tug/Penalty Arena, and 4-min Exit Sentence in season2-makeup2-sentences/index.html?grade=g4. Printables: season2-makeup2-sentences/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp2-Guide.pdf'],
        ['2026-12-14', '11:15', 'class-4a', 'unit5', '🏆 The Lantern Floor Competition Launch & Mystery Ch.1 Clues (G4)', 'Check Mystery of the Missing Light Ch.1 speaking clues (+10 Speaking XP!), kick off The Lantern Floor Season 2 duels in season2/floor.html, and play 2D Bridge Builder (games/arcade2d/bridge-builder.html?grade=4) + 3D Cannon Arena (games/cannon3d/index.html?teams=4&set=s2-g4-makeup2) toward our Weekly Class XP Target!'],
        ['2026-12-14', '13:30', 'class-3a', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G3 Ancient Egypt · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=3), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g3. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],
        ['2026-12-14', '14:15', 'class-3a', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G3)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-14', '16:05', 'class-3b', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G3 Ancient Egypt · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=3), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g3. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g3. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],

        /* Tuesday 15 Dec 2026 — 4B Finale + 4A Make-Up 3 */
        ['2026-12-15', '09:00', 'class-4b', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G4)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-15', '09:45', 'class-4b', 'speaking', '🔦 Missing Light Mystery Clues & 3D Sprint Race Arena (G4)', 'Review Mystery of the Missing Light Ch.1 cross-class clues in season2/mystery.html and play 3D Sprint Race (games/race3d/index.html?teams=4&set=s2-g4-makeup3) & Lantern Floor duels in season2/floor.html.'],
        ['2026-12-15', '15:20', 'class-4a', 'speaking', '🎭 Lantern Mystery Theatre & Detective Board (G4 Wonderland · Make-Up 3)', '35-min Speaking-First theatre finale with Spinning 3-Finger Story Wheel, 2D Detective Clue Spinner (games/arcade2d/clue-spinner.html?grade=4), "Steal From the Question!" 3-Pt Q&A, Author Star Chair, and 3D Sprint Race Arena in season2-makeup3-stories/index.html?grade=g4. Printables: season2-makeup3-stories/printable-exit-slip.html?grade=g4. Plan: lesson-plans/Season2-MakeUp3-Guide.pdf'],

        /* Wednesday 16 Dec 2026 — 3B & 4A Season 2 Week 1 Finales */
        ['2026-12-16', '10:30', 'class-3b', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G3)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade3.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-16', '11:15', 'class-3b', 'speaking', '🔦 Missing Light Mystery Clues & 3D Sprint Race Arena (G3)', 'Review Mystery of the Missing Light Ch.1 cross-class clues in season2/mystery.html and play 3D Sprint Race (games/race3d/index.html?teams=4&set=s2-g3-makeup3) & 2D Clue Spinner (games/arcade2d/clue-spinner.html?grade=3).'],
        ['2026-12-16', '14:15', 'class-4a', 'unit5', '🌟 Season 2 Week 1 Finale: Author Star Chair, Lantern Floor & XP Target Celebration (G4)', 'Author Star Chair in season2/show.html, Lantern Floor Season 2 Competition round in season2/floor.html, Mystery of the Missing Light Ch.1 wrap-up in season2/mystery.html (lesson-plans/Mystery-Missing-Light-Ch1-Grade4.pdf), and Weekly Class XP Target celebration (Terrace / Speaking Room / Movie Day)!'],
        ['2026-12-16', '15:20', 'class-4a', 'speaking', '🔦 Missing Light Mystery Clues & 3D Sprint Race Arena (G4)', 'Review Mystery of the Missing Light Ch.1 cross-class clues in season2/mystery.html and play 3D Sprint Race (games/race3d/index.html?teams=4&set=s2-g4-makeup3) & 2D Clue Spinner (games/arcade2d/clue-spinner.html?grade=4).']
      ];
      list = list.filter(function (e) {
        return !SHIFT.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      SHIFT.forEach(function (r, idx) {
        list.push({ id: 'seed39a-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      if (store().getTimetable && store().setTimetable) {
        var nextTT = {};
        Object.keys(WEEK_TT).forEach(function (cid) { nextTT[cid] = JSON.parse(JSON.stringify(WEEK_TT[cid])); });
        store().setTimetable(nextTT);
      }
      store().setCalendarFlag('seed39a');
    } catch (e) { /* the calendar still works */ }
  }
  /* 14 Dec 2026: Seed Week of Mon 14 Dec – Fri 18 Dec 2026 — Anime Mystery Folded A5 Booklet Launch, Voice Actor Showdown & Lantern Floor Championship across 3A, 3B, 4A, 4B. */
  function weekDec14to18PortfolioOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seed40a')) return;
      var list = customEvents().filter(function (e) { return !/^seed40/.test(String(e && e.id || '')); });
      var W14 = [
        /* Monday 14 Dec 2026 (6 periods: 4B x1, 4A x2, 3A x2, 3B x1) */
        ['2026-12-14', '09:45', 'class-4b', 'speaking', '📺 Anime Mystery Launch: Alice in 2027 (4B Moon) + A5 Booklet', 'Hand out Folded A5 Booklet (portfolio-pack/index.html?book=g4&ed=4B) and run the 35-min Smartboard Lesson (portfolio-pack/smartboard.html?class=4B): 2-min Question Words, Ch. 1–4 role-reading, Spelling Challenge, 3D Bowling Arena, Suspect Eliminator & 5-min Exit Sentence. Sync 4B Homework XP in season2/floor.html?class=4B!'],
        ['2026-12-14', '10:30', 'class-4a', 'speaking', '📺 L1 · Anime Mystery Launch: Alice in 2027 (4A Sun) + A5 Booklet', 'Hand out Folded A5 Booklet (portfolio-pack/index.html?book=g4&ed=4A) and run the 35-min Smartboard Lesson (portfolio-pack/smartboard.html?class=4A): Question Words, Ch. 1–4 read-aloud, Spelling, 3D Bowling Arena, Suspect Board & Exit Sentence.'],
        ['2026-12-14', '11:15', 'class-4a', 'speaking', '🎬 L2 · Voice Actor Showdown + 🏆 Lantern Floor Championship (4A)', 'Kick off Voice Actor Showdown (voice-actor-showdown/index.html) viral dubbing & duet rounds (Can I Pet That Dog?, Oh No Our Table!, Kazoo Kid, Big Sister Duet), then sync 4A Homework XP & run live duels in season2/floor.html?class=4A!'],
        ['2026-12-14', '13:30', 'class-3a', 'speaking', '📺 L1 · Anime Mystery Launch: Pharaoh Tuti (3A Sun) + A5 Booklet', 'Hand out Folded A5 Booklet (portfolio-pack/index.html?book=g3&ed=3A) and run the 35-min Smartboard Lesson (portfolio-pack/smartboard.html?class=3A): Question Words, Ch. 1–4 read-aloud, Spelling, 3D Cannon Arena, Suspect Board & Exit Sentence.'],
        ['2026-12-14', '14:15', 'class-3a', 'speaking', '🎬 L2 · Voice Actor Showdown + 🏆 Lantern Floor Championship (3A)', 'Play Voice Actor Showdown (voice-actor-showdown/index.html) viral dubbing & duet rounds, then celebrate our top 3A Homework Champions & sync Homework XP for live duels in season2/floor.html?class=3A!'],
        ['2026-12-14', '16:05', 'class-3b', 'speaking', '📺 Anime Mystery Launch: Pharaoh Tuti (3B Moon) + A5 Booklet', 'Hand out Folded A5 Booklet (portfolio-pack/index.html?book=g3&ed=3B) and run the 35-min Smartboard Lesson (portfolio-pack/smartboard.html?class=3B): Question Words, Ch. 1–4 read-aloud, Spelling, 3D Cannon Arena, Suspect Board & Exit Sentence. Celebrate our top 3B Homework Champions & sync 3B XP in season2/floor.html?class=3B!'],

        /* Tuesday 15 Dec 2026 (5 periods: 4B x2, 3A x2, 4A x1) */
        ['2026-12-15', '09:00', 'class-4b', 'speaking', '🎬 Voice Actor Showdown (4B Dubbing & Duet Speaking)', 'Run 6 viral-video dubbing rounds + Big Sister Duet in voice-actor-showdown/index.html with live mic playback and 1st/2nd/3rd podium!'],
        ['2026-12-15', '09:45', 'class-4b', 'unit5', '🏆 Lantern Floor Championship (4B) + Cross-Class Clue Check', 'Sync 4B Homework XP & run live duels in season2/floor.html?class=4B, plus check 4B ↔ 4A hallway mystery clues in portfolio-pack/smartboard.html?class=4B&beat=4.'],
        ['2026-12-15', '10:30', 'class-3a', 'speaking', '🕵️ Anime Mystery Ch. 2–3 Role-Play & Cross-Class Clues (3A)', 'Act out Pharaoh Tuti Ch. 2–3 dialogue in teams (portfolio-pack/smartboard.html?class=3A&beat=1), collect 3B hallway clues on the Suspect Board, and play 3D Cannon!'],
        ['2026-12-15', '11:15', 'class-3a', 'unit5', '🏆 Lantern Floor Championship Round 2 (3A)', 'Continue saved Season Floor territory duels in season2/floor.html?class=3A + 5-min Exit Sentence!'],
        ['2026-12-15', '15:20', 'class-4a', 'speaking', '🕵️ Anime Mystery Ch. 2–3 Role-Play & Hallway Clue Swap (4A)', 'Act out Alice in 2027 Ch. 2–3 dialogue (portfolio-pack/smartboard.html?class=4A&beat=1) and compare 4A Sun vs. 4B Moon suspect clues!'],

        /* Wednesday 16 Dec 2026 (6 periods: 3B x2, 4B x2, 4A x2) */
        ['2026-12-16', '10:30', 'class-3b', 'speaking', '🎬 Voice Actor Showdown (3B Dubbing & Duet Speaking)', 'Run Voice Actor Showdown (voice-actor-showdown/index.html) with 3B teams, mic recording playback, and confetti podium!'],
        ['2026-12-16', '11:15', 'class-3b', 'unit5', '🏆 Lantern Floor Championship (3B) + Hallway Clue Check', 'Sync 3B Homework XP & run live Lantern Floor duels in season2/floor.html?class=3B, then check 3A ↔ 3B clues in portfolio-pack/smartboard.html?class=3B&beat=4.'],
        ['2026-12-16', '12:45', 'class-4b', 'speaking', '🕵️ Anime Mystery Ch. 3–4 Role-Play & Suspect Elimination (4B)', 'Rehearse speaking lines for Show Day (portfolio-pack/smartboard.html?class=4B&beat=4) and narrow suspects down with 4A clues!'],
        ['2026-12-16', '13:30', 'class-4b', 'unit5', '🏆 Lantern Floor Semi-Finals (4B)', 'Continue saved 4B Season Floor in season2/floor.html?class=4B!'],
        ['2026-12-16', '14:15', 'class-4a', 'speaking', '🕵️ Anime Mystery Ch. 3–4 Role-Play & Suspect Elimination (4A)', 'Rehearse speaking lines for Show Day (portfolio-pack/smartboard.html?class=4A&beat=4) and narrow suspects down with 4B clues!'],
        ['2026-12-16', '15:20', 'class-4a', 'unit5', '🏆 Lantern Floor Semi-Finals (4A)', 'Continue saved 4A Season Floor in season2/floor.html?class=4A!'],

        /* Thursday 17 Dec 2026 (5 periods: 3A x1, 3B x2, 4A x2) */
        ['2026-12-17', '09:45', 'class-3a', 'speaking', '🎭 Portfolio Show Rehearsal · Pharaoh Tuti Stage Lines (3A)', 'Practice 3A character lines & Author Star Chair (portfolio-pack/smartboard.html?class=3A) + Exit Sentence writing!'],
        ['2026-12-17', '10:30', 'class-3b', 'speaking', '🕵️ Anime Mystery Ch. 3–4 Role-Play & Suspect Board (3B)', 'Rehearse Pharaoh Tuti Ch. 3–4 lines & eliminate suspects (portfolio-pack/smartboard.html?class=3B&beat=4).'],
        ['2026-12-17', '11:15', 'class-3b', 'unit5', '🏆 Lantern Floor Semi-Finals (3B)', 'Continue saved 3B Season Floor territory battles in season2/floor.html?class=3B!'],
        ['2026-12-17', '16:05', 'class-4a', 'speaking', '🎭 Portfolio Show Rehearsal · Alice in 2027 Stage Lines (4A)', 'Practice 4A stage lines, voice acting expression (voice-actor-showdown/index.html) & Exit Sentence!'],
        ['2026-12-17', '16:55', 'class-4a', 'unit5', '🏆 Lantern Floor Finals & Weekly XP Celebration (4A)', 'Crown the 4A Lantern Floor Champion in season2/floor.html?class=4A!'],

        /* Friday 18 Dec 2026 (6 periods: 3B x2, 3A x2, 4B x2) */
        ['2026-12-18', '09:00', 'class-3b', 'speaking', '🎭 Portfolio Show Rehearsal · Pharaoh Tuti Stage Lines (3B)', 'Practice 3B character lines & Author Star Chair in portfolio-pack/smartboard.html?class=3B.'],
        ['2026-12-18', '09:45', 'class-3b', 'unit5', '🏆 Lantern Floor Finals & Weekly XP Celebration (3B)', 'Crown the 3B Lantern Floor Champion in season2/floor.html?class=3B!'],
        ['2026-12-18', '10:30', 'class-3a', 'speaking', '🎬 Voice Actor Showdown Round 2 & Story Rehearsal (3A)', 'Play fresh Voice Actor Showdown dubbing rounds (voice-actor-showdown/index.html) + Pharaoh Tuti rehearsal!'],
        ['2026-12-18', '11:15', 'class-3a', 'unit5', '🏆 Lantern Floor Finals & Weekly XP Celebration (3A)', 'Crown the 3A Lantern Floor Champion in season2/floor.html?class=3A!'],
        ['2026-12-18', '14:15', 'class-4b', 'speaking', '🎭 Portfolio Show Rehearsal · Alice in 2027 Stage Lines (4B)', 'Practice 4B character lines & Author Star Chair in portfolio-pack/smartboard.html?class=4B.'],
        ['2026-12-18', '15:20', 'class-4b', 'unit5', '🏆 Lantern Floor Finals & Weekly XP Celebration (4B)', 'Crown the 4B Lantern Floor Champion in season2/floor.html?class=4B!'],
        ['2026-12-14', '', '', 'task', 'Portfolio Week 1 (14–18 Dec): Hand out Folded A5 Anime Mystery Booklets (3A/3B Sun & Moon · 4A/4B Sun & Moon), run Smartboard Lessons, play Voice Actor Showdown, and sync 30+ Homework XP submissions in Lantern Floor!', '']
      ];
      list = list.filter(function (e) {
        return !W14.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      W14.forEach(function (r, idx) {
        list.push({ id: 'seed40a-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seed40a');
    } catch (e) { /* the calendar still works */ }
  }
  /* 15 Dec 2026: Teacher's confirmed plan change — Tue 15 Dec upgraded 3D Games & Smart Board schedule + 5-Week Outdoor Garden / Speaking Room Weekly Plan (1 lesson/week/class; Anime Mystery Portfolio Show parked for Semester 2). */
  function dec15OutdoorPlanOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec15OutdoorPlan')) return;
      var list = customEvents().filter(function (e) {
        return !/^seedDec15OutdoorPlan-/.test(String(e && e.id || ''));
      });
      var PLAN = [
        /* Plan Change Milestone */
        ['2026-12-15', '', '', 'task', '📌 Plan Update: 5-Week Outdoor Speaking Plan Active · Anime Mystery Portfolio Show Parked for Semester 2', 'Anime Mystery Portfolio Show & Folded A5 Booklets are saved and parked for Semester 2. For the remaining 5 weeks of Semester 1, every class gets 1 Outdoor Garden / Speaking Room lesson per week (W1 Street Reporter · W2 Garden Clue Hunt · W3 Pop-Up Market & Café · W4 Freeze-Frame Action Theatre · W5 Outdoor Speaking Olympics).'],

        /* Tuesday 15 Dec 2026 — Real K12 Schedule (4B: 09:00, 09:45 · 3A: 10:30, 11:15 · 4A: 15:20) */
        ['2026-12-15', '09:00', 'class-4b', 'speaking', '💥 Bomb or Bonus 3D + 🧭 Smart Board Warm-Up (4B)', 'Launch Smart Board (smart-board/index.html) for 2-min Question Words warm-up, then run upgraded Bomb or Bonus 3D (games/bomb3d/index.html?set=speak-choice-g4&teams=4) + quick dubbing round in Voice Actor Showdown (voice-actor-showdown/index.html).'],
        ['2026-12-15', '09:45', 'class-4b', 'unit5', '🎳 Strike Club Bowling 3D + 🏆 Lantern Floor Championship (4B)', 'Play upgraded Strike Club Bowling 3D (games/bowling3d/index.html?set=speak-choice-g4&teams=4), then sync 4B Homework XP & run live timed duels in Lantern Floor (season2/floor.html?class=4B) + 5-min Exit Sentence!'],
        ['2026-12-15', '10:30', 'class-3a', 'speaking', '💥 Bomb or Bonus 3D + 🧭 Smart Board Warm-Up (3A)', 'Launch Smart Board (smart-board/index.html) for 2-min Question Words warm-up, then run upgraded Bomb or Bonus 3D (games/bomb3d/index.html?set=speak-choice-g3&teams=4) + Voice Actor Showdown (voice-actor-showdown/index.html).'],
        ['2026-12-15', '11:15', 'class-3a', 'unit5', '🎳 Strike Club Bowling 3D + 🏆 Lantern Floor Championship (3A)', 'Play upgraded Strike Club Bowling 3D (games/bowling3d/index.html?set=speak-choice-g3&teams=4), then run live territory duels in Lantern Floor (season2/floor.html?class=3A) + 5-min Exit Sentence!'],
        ['2026-12-15', '15:20', 'class-4a', 'speaking', '💥 Bomb or Bonus 3D, 🎳 Strike Club Bowling 3D & 🎬 Voice Showdown (4A)', 'Warm up on Smart Board (smart-board/index.html), battle in Bomb or Bonus 3D (games/bomb3d/index.html?set=speak-choice-g4&teams=4) & Strike Club Bowling 3D (games/bowling3d/index.html?set=speak-choice-g4&teams=4), plus Voice Actor Showdown (voice-actor-showdown/index.html) & Lantern Floor (season2/floor.html?class=4A).'],

        /* Week 1 (Thu 17 / Fri 18 Dec 2026): Outdoor Speaking #1 — Street Reporter */
        ['2026-12-17', '09:45', 'class-3a', 'speaking', '🌿 Outdoor Speaking #1 — Street Reporter (3A)', 'Outdoor Garden / Speaking Room: Live interviews using What / Where / Who / When with full 3-point answers. Prep prompts on Smart Board (smart-board/index.html) & award Speaking XP in Lantern Floor (season2/floor.html?class=3A).'],
        ['2026-12-17', '10:30', 'class-3b', 'speaking', '🌿 Outdoor Speaking #1 — Street Reporter (3B)', 'Outdoor Garden / Speaking Room: Live interviews using What / Where / Who / When with full 3-point answers. Prep prompts on Smart Board (smart-board/index.html) & award Speaking XP in Lantern Floor (season2/floor.html?class=3B).'],
        ['2026-12-17', '16:05', 'class-4a', 'speaking', '🌿 Outdoor Speaking #1 — Street Reporter (4A)', 'Outdoor Garden / Speaking Room: Live interviews using What / Where / Who / When with full 3-point answers. Prep prompts on Smart Board (smart-board/index.html) & award Speaking XP in Lantern Floor (season2/floor.html?class=4A).'],
        ['2026-12-18', '14:15', 'class-4b', 'speaking', '🌿 Outdoor Speaking #1 — Street Reporter (4B)', 'Outdoor Garden / Speaking Room: Live interviews using What / Where / Who / When with full 3-point answers. Prep prompts on Smart Board (smart-board/index.html) & award Speaking XP in Lantern Floor (season2/floor.html?class=4B).'],

        /* Week 2 (21–25 Dec 2026): Outdoor Speaking #2 — Garden Clue Hunt */
        ['2026-12-24', '09:45', 'class-3a', 'speaking', '🌿 Outdoor Speaking #2 — Garden Clue Hunt (3A)', 'Outdoor Garden / Speaking Room: Teams find hidden clue cards outdoors, describe locations with prepositions, and build a 3-Finger Story (What · Where · What happened). Recap on Smart Board (smart-board/index.html).'],
        ['2026-12-24', '10:30', 'class-3b', 'speaking', '🌿 Outdoor Speaking #2 — Garden Clue Hunt (3B)', 'Outdoor Garden / Speaking Room: Teams find hidden clue cards outdoors, describe locations with prepositions, and build a 3-Finger Story (What · Where · What happened). Recap on Smart Board (smart-board/index.html).'],
        ['2026-12-24', '16:05', 'class-4a', 'speaking', '🌿 Outdoor Speaking #2 — Garden Clue Hunt (4A)', 'Outdoor Garden / Speaking Room: Teams find hidden clue cards outdoors, describe locations with prepositions, and build a 3-Finger Story (What · Where · What happened). Recap on Smart Board (smart-board/index.html).'],
        ['2026-12-25', '14:15', 'class-4b', 'speaking', '🌿 Outdoor Speaking #2 — Garden Clue Hunt (4B)', 'Outdoor Garden / Speaking Room: Teams find hidden clue cards outdoors, describe locations with prepositions, and build a 3-Finger Story (What · Where · What happened). Recap on Smart Board (smart-board/index.html).'],

        /* Week 3 (28 Dec 2026 – 1 Jan 2027): Outdoor Speaking #3 — Pop-Up Market & Café (4B on Wed 30 Dec to avoid 1 Jan holiday) */
        ['2026-12-30', '12:45', 'class-4b', 'speaking', '🌿 Outdoor Speaking #3 — Pop-Up Market & Café (4B)', 'Outdoor Garden / Speaking Room: Real-life shopping, prices ("How much is it?") & polite café requests ("Can I have..., please?"). Display menus & timer on Smart Board (smart-board/index.html).'],
        ['2026-12-31', '09:45', 'class-3a', 'speaking', '🌿 Outdoor Speaking #3 — Pop-Up Market & Café (3A)', 'Outdoor Garden / Speaking Room: Real-life shopping, prices ("How much is it?") & polite café requests ("Can I have..., please?"). Display menus & timer on Smart Board (smart-board/index.html).'],
        ['2026-12-31', '10:30', 'class-3b', 'speaking', '🌿 Outdoor Speaking #3 — Pop-Up Market & Café (3B)', 'Outdoor Garden / Speaking Room: Real-life shopping, prices ("How much is it?") & polite café requests ("Can I have..., please?"). Display menus & timer on Smart Board (smart-board/index.html).'],
        ['2026-12-31', '16:05', 'class-4a', 'speaking', '🌿 Outdoor Speaking #3 — Pop-Up Market & Café (4A)', 'Outdoor Garden / Speaking Room: Real-life shopping, prices ("How much is it?") & polite café requests ("Can I have..., please?"). Display menus & timer on Smart Board (smart-board/index.html).'],

        /* Week 4 (4–8 Jan 2027): Outdoor Speaking #4 — Freeze-Frame Action Theatre */
        ['2027-01-07', '09:45', 'class-3a', 'speaking', '🎭 Outdoor Speaking #4 — Freeze-Frame Action Theatre (3A)', 'Speaking Room / Garden: Teams strike a freeze-frame pose and narrate past-tense scenes aloud ("He dropped the box!", "They ran to the gate!"). Score scenes on Smart Board (smart-board/index.html) & Voice Actor Showdown (voice-actor-showdown/index.html).'],
        ['2027-01-07', '10:30', 'class-3b', 'speaking', '🎭 Outdoor Speaking #4 — Freeze-Frame Action Theatre (3B)', 'Speaking Room / Garden: Teams strike a freeze-frame pose and narrate past-tense scenes aloud ("He dropped the box!", "They ran to the gate!"). Score scenes on Smart Board (smart-board/index.html) & Voice Actor Showdown (voice-actor-showdown/index.html).'],
        ['2027-01-07', '16:05', 'class-4a', 'speaking', '🎭 Outdoor Speaking #4 — Freeze-Frame Action Theatre (4A)', 'Speaking Room / Garden: Teams strike a freeze-frame pose and narrate past-tense scenes aloud ("She found the key!", "We heard a loud noise!"). Score scenes on Smart Board (smart-board/index.html) & Voice Actor Showdown (voice-actor-showdown/index.html).'],
        ['2027-01-08', '14:15', 'class-4b', 'speaking', '🎭 Outdoor Speaking #4 — Freeze-Frame Action Theatre (4B)', 'Speaking Room / Garden: Teams strike a freeze-frame pose and narrate past-tense scenes aloud ("She found the key!", "We heard a loud noise!"). Score scenes on Smart Board (smart-board/index.html) & Voice Actor Showdown (voice-actor-showdown/index.html).'],

        /* Week 5 (11–15 Jan 2027): Outdoor Speaking #5 — Outdoor Speaking Olympics */
        ['2027-01-14', '09:45', 'class-3a', 'speaking', '🏅 Outdoor Speaking #5 — Outdoor Speaking Olympics (3A)', 'End-of-Semester Finale outdoors: 4-Team speaking relay challenges (Question Sprint, Clue Pass, Act & Say, Sentence Bridge) + Lantern Floor celebration (season2/floor.html?class=3A)!'],
        ['2027-01-14', '10:30', 'class-3b', 'speaking', '🏅 Outdoor Speaking #5 — Outdoor Speaking Olympics (3B)', 'End-of-Semester Finale outdoors: 4-Team speaking relay challenges (Question Sprint, Clue Pass, Act & Say, Sentence Bridge) + Lantern Floor celebration (season2/floor.html?class=3B)!'],
        ['2027-01-14', '16:05', 'class-4a', 'speaking', '🏅 Outdoor Speaking #5 — Outdoor Speaking Olympics (4A)', 'End-of-Semester Finale outdoors: 4-Team speaking relay challenges (Question Sprint, Clue Pass, Act & Say, Sentence Bridge) + Lantern Floor celebration (season2/floor.html?class=4A)!'],
        ['2027-01-15', '14:15', 'class-4b', 'speaking', '🏅 Outdoor Speaking #5 — Outdoor Speaking Olympics (4B)', 'End-of-Semester Finale outdoors: 4-Team speaking relay challenges (Question Sprint, Clue Pass, Act & Say, Sentence Bridge) + Lantern Floor celebration (season2/floor.html?class=4B)!']
      ];
      list = list.filter(function (e) {
        return !PLAN.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      PLAN.forEach(function (r, idx) {
        list.push({ id: 'seedDec15OutdoorPlan-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec15OutdoorPlan');
    } catch (e) { /* the calendar still works */ }
  }
  /* 19 Dec 2026: Seed Mon 21 Dec – Wed 23 Dec 2026 with Hard Winter Speaking Shows (G3/G4), Flagship Lantern Slingshot Pro (4-Fortress Race) & Motion Arena across 4B, 4A, 3A, 3B (Thu 24 / Fri 25 Dec Outdoor Speaking #2 preserved). */
  function weekDec21to23WinterAndSlingshotOnce() {
    try {
      if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec21WinterSlingshot')) return;
      var list = customEvents().filter(function (e) {
        return !/^seedDec21WinterSlingshot-/.test(String(e && e.id || ''));
      });
      var W21 = [
        ['2026-12-21', '', '', 'task', '❄️ Week of 21–25 Dec: Hard Winter Speaking Shows (G3/G4) + 🏹 Lantern Slingshot Pro (4-Team Fortress Race) + 🌿 Outdoor Clue Hunt (Thu/Fri)', 'Every class runs their 60-min Hard Mode Winter Speaking Show (season2-winter-speaking/index.html) and battles in Lantern Slingshot Pro (games/slingshot2d/index.html) with Full-Body Pupil Avatars & Shop Gear!'],

        /* Monday 21 Dec 2026 — Real K12 Schedule (4B: 09:45 · 4A: 10:30, 11:15 · 3A: 13:30, 14:15 · 3B: 16:05) */
        ['2026-12-21', '09:45', 'class-4b', 'speaking', '❄️ My Dream Winter Weekend & Snow Mystery (G4 Hard Mode · 4B)', '60-min Hard Speaking Show in season2-winter-speaking/index.html?grade=g4: 2-min Question Words, Mingle Interview, Hard Spot-7 Detective, Suspect Logic Trap, 3D Bowling & Exit Sentence. Finish with 🏹 Lantern Slingshot Pro (games/slingshot2d/index.html?set=s2-g4-winter-mystery)!'],
        ['2026-12-21', '10:30', 'class-4a', 'speaking', '❄️ L1 · My Dream Winter Weekend & Snow Mystery (G4 Hard Mode · 4A)', '60-min Hard Speaking Show in season2-winter-speaking/index.html?grade=g4: Question Words sprint, Mingle Interview, Hard Spot-7 Snow Lodge, Suspect Logic Mystery, 3D Bowling & 5-min Exit Sentence.'],
        ['2026-12-21', '11:15', 'class-4a', 'unit5', '🏹 L2 · Lantern Slingshot Pro (4-Fortress Race) + 🖐️ Motion Arena (4A)', 'Play Flagship Lantern Slingshot Pro (games/slingshot2d/index.html?set=s2-g4-winter-mystery) with 4 Independent Team Fortresses, Full-Body Pupil Avatars & Shop Gear, plus 🖐️ Lantern Motion Arena (games/motion-arena/index.html)!'],
        ['2026-12-21', '13:30', 'class-3a', 'speaking', '☕ L1 · Winter Market & Café Adventure (G3 Hard Mode · 3A)', '60-min Hard Speaking Show in season2-winter-speaking/index.html?grade=g3: Question Words sprint, Pair Spinner Café Role-Play, Hard Spot-7 Winter Market, Charades, 3D Cannon & 5-min Exit Sentence.'],
        ['2026-12-21', '14:15', 'class-3a', 'unit5', '🏹 L2 · Lantern Slingshot Pro (4-Fortress Race) + 🖐️ Motion Arena (3A)', 'Play Flagship Lantern Slingshot Pro (games/slingshot2d/index.html?set=s2-g3-winter-market) with 4 Independent Team Fortresses, Full-Body Pupil Avatars & Shop Gear, plus 🖐️ Lantern Motion Arena (games/motion-arena/index.html)!'],
        ['2026-12-21', '16:05', 'class-3b', 'speaking', '☕ Winter Market & Café Adventure (G3 Hard Mode · 3B)', '60-min Hard Speaking Show in season2-winter-speaking/index.html?grade=g3: Question Words sprint, Café Ordering Role-Play, Hard Spot-7 Winter Market, Charades & Exit Sentence. Bonus round in 🏹 Lantern Slingshot Pro (games/slingshot2d/index.html?set=s2-g3-winter-market)!'],

        /* Tuesday 22 Dec 2026 — Real K12 Schedule (4B: 09:00, 09:45 · 3A: 10:30, 11:15 · 4A: 15:20) */
        ['2026-12-22', '09:00', 'class-4b', 'speaking', '❄️ Winter Mystery Part 2 · Hard Spot-7 & Suspect Trial (4B)', 'Complete the Snow Globe Mystery & Hard Spot-7 rounds in season2-winter-speaking/index.html?grade=g4 with full 3-point sentences & Author Star Chair!'],
        ['2026-12-22', '09:45', 'class-4b', 'unit5', '🏹 Lantern Slingshot Pro (4-Fortress Race) + 🖐️ Motion Arena (4B)', 'Battle across 4 Independent Team Fortresses in games/slingshot2d/index.html?set=s2-g4-winter-mystery, plus 🖐️ Lantern Motion Arena (games/motion-arena/index.html)!'],
        ['2026-12-22', '10:30', 'class-3a', 'speaking', '☕ Winter Market Part 2 · Live Café Showdown & Spot-7 (3A)', 'Run live café ordering dialogues & Hard Spot-7 Detective in season2-winter-speaking/index.html?grade=g3 + 5-min Exit Sentence!'],
        ['2026-12-22', '11:15', 'class-3a', 'unit5', '🏹 Lantern Slingshot Pro + 🏆 Lantern Floor Championship (3A)', '4-Fortress Slingshot Race (games/slingshot2d/index.html?set=s2-g3-winter-market) and Lantern Floor timed duels (season2/floor.html?class=3A)!'],
        ['2026-12-22', '15:20', 'class-4a', 'speaking', '❄️ Winter Mystery Finale + 🏹 Lantern Slingshot Pro (4A)', 'Wrap up Snow Mystery speaking challenges in season2-winter-speaking/index.html?grade=g4 and crown the 4A Fortress Champion in games/slingshot2d/index.html?set=s2-g4-winter-mystery!'],

        /* Wednesday 23 Dec 2026 — Real K12 Schedule (3B: 10:30, 11:15 · 4B: 12:45, 13:30 · 4A: 14:15, 15:20) */
        ['2026-12-23', '10:30', 'class-3b', 'speaking', '☕ Winter Market Part 2 · Live Café Showdown & Spot-7 (3B)', 'Finish Winter Market speaking rounds & Hard Spot-7 Detective in season2-winter-speaking/index.html?grade=g3!'],
        ['2026-12-23', '11:15', 'class-3b', 'unit5', '🏹 Lantern Slingshot Pro (4-Fortress Race) + 🖐️ Motion Arena (3B)', '4-Team Fortress Race in games/slingshot2d/index.html?set=s2-g3-winter-market + 🖐️ Lantern Motion Arena (games/motion-arena/index.html)!'],
        ['2026-12-23', '12:45', 'class-4b', 'speaking', '🎬 Voice Actor Showdown + ❄️ Winter Speaking Review (4B)', 'Dubbing speaking rounds in voice-actor-showdown/index.html + 5-min Exit Sentence from season2-winter-speaking/index.html?grade=g4.'],
        ['2026-12-23', '13:30', 'class-4b', 'unit5', '🏹 Lantern Slingshot Pro Finals + 🏆 Lantern Floor (4B)', 'Crown the 4B Slingshot Fortress Champion (games/slingshot2d/index.html?set=s2-g4-winter-mystery) + Lantern Floor duels (season2/floor.html?class=4B)!'],
        ['2026-12-23', '14:15', 'class-4a', 'speaking', '🎬 Voice Actor Showdown + 🖐️ Motion Arena (4A)', 'Speaking dubbing rounds (voice-actor-showdown/index.html) + full-body English challenges in games/motion-arena/index.html!'],
        ['2026-12-23', '15:20', 'class-4a', 'unit5', '🏹 Lantern Slingshot Pro Finals + 🏆 Lantern Floor (4A)', '4A Slingshot Championship (games/slingshot2d/index.html?set=s2-g4-winter-mystery) + Lantern Floor (season2/floor.html?class=4A)!']
      ];
      list = list.filter(function (e) {
        return !W21.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      W21.forEach(function (r, idx) {
        list.push({ id: 'seedDec21WinterSlingshot-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec21WinterSlingshot');
    } catch (e) { /* the calendar still works */ }
  }
  function weekDec21Unit1ReviewOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec21Unit1ReviewV3')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !/^seedDec21Unit1Review-/.test(String(e && e.id || '')) &&
               !(e && e.date === '2026-12-21' && /^seedDec21WinterSlingshot-/.test(String(e.id || '')));
      });
      var U1 = [
        ['2026-12-21', '', '', 'task', 'Monday 21 Dec · 6 Lessons (Unit 1 Complete Pack): 4B (1) · 4A (2) · 3A (2) · 3B (1) — Video, Song, Camera AR, 3D Games & Kids Newspaper HW!', 'Print lesson-plans/Unit1-Grade3-Kids-Newspaper.html & lesson-plans/Unit1-Grade4-Kids-Newspaper.html before class! Every slot below has 1-tap buttons for Video/Song, Show, Camera AR & 3D Games.'],
        ['2026-12-21', '09:45', 'class-4b', 'lesson', 'L1 (1-Lesson Pack) · Unit 1 Brain, Camera AR & Bowling 3D (4B)', '1) Video + Song + Build: games/unit1-studio/index.html?grade=4 · 2) Spotlight/Slap: studio/index.html?unit=g4-u1 · 3) Camera AR: games/motion-arena/index.html?unit=g4-u1 · 4) 3D Finale: games/bowling3d/index.html?set=u1-g4-pro · 5) HW: lesson-plans/Unit1-Grade4-Kids-Newspaper.html'],
        ['2026-12-21', '10:30', 'class-4a', 'lesson', 'L1 of 2 · Unit 1 Video, Song, Show & Camera AR (4A)', 'First 40m: 1) Video + Song + Round 1 Build (games/unit1-studio/index.html?grade=4) · 2) Polaroid Spotlight & Hear-Slap (studio/index.html?unit=g4-u1) · 3) Stand-Up Camera AR (games/motion-arena/index.html?unit=g4-u1)!'],
        ['2026-12-21', '11:15', 'class-4a', 'lesson', 'L2 of 2 · Filmstrip, Bowling 3D, Bomb 3D & Newspaper HW (4A)', 'Second 40m: 1) Round 2 Filmstrip + Round 3 Blueprint (games/unit1-studio/index.html?grade=4&lesson=2) · 2) Unit 1 3D Games (games/bowling3d/index.html?set=u1-g4-pro & games/bomb3d/index.html?set=u1-g4-pro) · 3) Hand out Newspaper HW (lesson-plans/Unit1-Grade4-Kids-Newspaper.html) & Home Link (studio/home.html?unit=g4-u1)!'],
        ['2026-12-21', '13:30', 'class-3a', 'lesson', 'L1 of 2 · Unit 1 Video, Song, Show & Camera AR (3A)', 'First 40m: 1) Video + Song + Round 1 Robot Build (games/unit1-studio/index.html?grade=3) · 2) Polaroid Spotlight & Hear-Slap (studio/index.html?unit=g3-u1) · 3) Stand-Up Camera AR (games/motion-arena/index.html?unit=g3-u1)!'],
        ['2026-12-21', '14:15', 'class-3a', 'lesson', 'L2 of 2 · Filmstrip, Cannon 3D, Bomb 3D & Newspaper HW (3A)', 'Second 40m: 1) Round 2 Filmstrip + Round 3 Good Ideas Blueprint (games/unit1-studio/index.html?grade=3&lesson=2) · 2) Unit 1 3D Games (games/cannon3d/index.html?set=u1-g3-pro & games/bomb3d/index.html?set=u1-g3-pro) · 3) Hand out Newspaper HW (lesson-plans/Unit1-Grade3-Kids-Newspaper.html) & Home Link (studio/home.html?unit=g3-u1)!'],
        ['2026-12-21', '16:05', 'class-3b', 'lesson', 'L1 (1-Lesson Pack) · Unit 1 Clara, Camera AR & Cannon 3D (3B)', '1) Video + Song + Build: games/unit1-studio/index.html?grade=3 · 2) Spotlight/Slap: studio/index.html?unit=g3-u1 · 3) Camera AR: games/motion-arena/index.html?unit=g3-u1 · 4) 3D Finale: games/cannon3d/index.html?set=u1-g3-pro · 5) HW: lesson-plans/Unit1-Grade3-Kids-Newspaper.html']
      ];
      list = list.filter(function (e) {
        return !U1.some(function (r) { return e && e.date === r[0] && (e.time || '') === r[1] && (e.classId || '') === r[2]; });
      });
      U1.forEach(function (r, idx) {
        list.push({ id: 'seedDec21Unit1Review-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec21Unit1ReviewV3');
    } catch (e) { /* the calendar still works */ }
  }
  function weekDec22Unit2G4TomorrowOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec22Unit2G4Tomorrow')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !/^seedDec22Unit2G4-/.test(String(e && e.id || '')) &&
               !(e && e.date === '2026-12-22' && (e.classId === 'class-4b' || e.classId === 'class-4a'));
      });
      var U2 = [
        ['2026-12-22', '', '', 'task', 'Tuesday 22 Dec · Grade 4 Unit 2 Pro Pack (4B Double Block 09:00+09:45 · 4A 15:20): Forests & The Swallow\'s Gift!', 'Print lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html (or .pdf) before class! 1-tap Smartboard pack: unit2-g4-tomorrow/index.html?lesson=1 & ?lesson=2 + 3D games (?set=u2-g4-pro).'],
        ['2026-12-22', '09:00', 'class-4b', 'lesson', 'L1 of 2 · Unit 2 Forests: Magic Spotlight, 3-Tier Build, 3D Cannon/Bowling & Camera (4B)', '40m Pro Pack: unit2-g4-tomorrow/index.html?lesson=1 · Desk Cards: lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html · 3D Games: games/cannon3d/index.html?set=u2-g4-pro & games/bowling3d/index.html?set=u2-g4-pro'],
        ['2026-12-22', '09:45', 'class-4b', 'lesson', 'L2 of 2 · The Swallow\'s Gift: Freeze-Frame Trailer, "ai" Build, Bomb 3D & 60s Dubbing (4B)', '40m Pro Pack: unit2-g4-tomorrow/index.html?lesson=2 · Desk Cards: lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html · 3D Game: games/bomb3d/index.html?set=u2-g4-pro'],
        ['2026-12-22', '15:20', 'class-4a', 'lesson', 'L1 · Unit 2 Forests: Magic Spotlight, 3-Tier Build, 3D Cannon/Bomb & Camera Spotlight (4A)', '40m Pro Pack: unit2-g4-tomorrow/index.html?lesson=1 · Desk Cards: lesson-plans/Grade4-Unit2-Tomorrow-Desk-Cards.html · 3D Games: games/cannon3d/index.html?set=u2-g4-pro & games/bomb3d/index.html?set=u2-g4-pro']
      ];
      U2.forEach(function (r, idx) {
        list.push({ id: 'seedDec22Unit2G4-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec22Unit2G4Tomorrow');
    } catch (e) { /* the calendar still works */ }
  }
  function weekDec23WednesdayLiveMissionsOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec23WedMissionsV1')) return;
    try {
      var list = customEvents().filter(function (e) {
        // replace only the planned lessons of that day; notes the teacher added stay
        return !(e && e.date === '2026-12-23' && /^seed/.test(String(e.id || '')));
      });
      var W23 = [
        {
          date: '2026-12-23', time: '', classId: '', type: 'task',
          title: '🌟 Wednesday 23 Dec · Real-Context Live Missions (L1) + NEW Slingshot Pro EASY (L2) across 3B, 4B & 4A!',
          note: 'Print lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html (and lesson-plans/Wednesday-23-Dec-RolePlay-Kits.pdf) before class! L1 launches the Real-Context Live Missions Studio (3B Café · 4B Barter Market · 4A Vet Clinic & News). L2 plays NEW Monster Slingshot Pro (EASY mode) + class floor duels.',
          links: [
            ['🖨️ Print Role-Play Kits (HTML)', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html'],
            ['📄 Print Role-Play Kits (PDF)', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.pdf']
          ]
        },
        {
          date: '2026-12-23', time: '10:30', classId: 'class-3b', type: 'speaking',
          title: '☕ L1 · Pop-Up Winter Street Café (3B Real-Context Mission)',
          note: '40m Real-Context Speaking, 3 Choices & Exit Studio: wednesday-live-missions/index.html?class=3b · Print Role-Play Kit & Exit Slip: lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html',
          links: [
            ['☕ Open 3B Café Mission', 'wednesday-live-missions/index.html?class=3b'],
            ['🖨️ Print Role-Play Kit', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html']
          ]
        },
        {
          date: '2026-12-23', time: '11:15', classId: 'class-3b', type: 'unit5',
          title: '🏹 L2 · NEW Monster Slingshot Pro (EASY) + 4-Corner / Lantern Floor (3B)',
          note: 'NEW Monster Slingshot Pro (EASY mode): games/slingshot2d/index.html?set=s2-g3-winter-market · 4-Corner / Lantern Floor duels: season2/floor.html?class=3B',
          links: [
            ['🏹 Slingshot Pro (EASY)', 'games/slingshot2d/index.html?set=s2-g3-winter-market'],
            ['🏆 Lantern Floor (3B)', 'season2/floor.html?class=3B']
          ]
        },
        {
          date: '2026-12-23', time: '12:45', classId: 'class-4b', type: 'speaking',
          title: '🪙 L1 · Real Barter-to-Money Market & Detective (4B Real-Context Mission)',
          note: '40m Real-Context Mission, 3 Choices & Exit Studio: wednesday-live-missions/index.html?class=4b · Print Role-Play Kit & Exit Slip: lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html',
          links: [
            ['🪙 Open 4B Market Mission', 'wednesday-live-missions/index.html?class=4b'],
            ['🖨️ Print Role-Play Kit', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html']
          ]
        },
        {
          date: '2026-12-23', time: '13:30', classId: 'class-4b', type: 'unit5',
          title: '🏹 L2 · NEW Monster Slingshot Pro (EASY) + Lantern Floor (4B)',
          note: 'NEW Monster Slingshot Pro (EASY mode): games/slingshot2d/index.html?set=s2-g4-winter-mystery · Lantern Floor duels: season2/floor.html?class=4B',
          links: [
            ['🏹 Slingshot Pro (EASY)', 'games/slingshot2d/index.html?set=s2-g4-winter-mystery'],
            ['🏆 Lantern Floor (4B)', 'season2/floor.html?class=4B']
          ]
        },
        {
          date: '2026-12-23', time: '14:15', classId: 'class-4a', type: 'speaking',
          title: '🏥 L1 · Animal Rescue Vet Clinic & Channel 4 News (4A Unit 2 L2 Upgraded)',
          note: "40m Real-Context Mission (Unit 2 L2 Swallow's Gift & 'ai' Phonics): wednesday-live-missions/index.html?class=4a · Print Role-Play Kit & Exit Slip: lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html",
          links: [
            ['🏥 Open 4A Vet & News', 'wednesday-live-missions/index.html?class=4a'],
            ['🖨️ Print Role-Play Kit', 'lesson-plans/Wednesday-23-Dec-RolePlay-Kits.html']
          ]
        },
        {
          date: '2026-12-23', time: '15:20', classId: 'class-4a', type: 'unit5',
          title: '🏹 L2 · NEW Monster Slingshot Pro (EASY) + Lantern Floor (4A)',
          note: 'NEW Monster Slingshot Pro (EASY mode): games/slingshot2d/index.html?set=s2-g4-winter-mystery · Lantern Floor duels: season2/floor.html?class=4A',
          links: [
            ['🏹 Slingshot Pro (EASY)', 'games/slingshot2d/index.html?set=s2-g4-winter-mystery'],
            ['🏆 Lantern Floor (4A)', 'season2/floor.html?class=4A']
          ]
        }
      ];
      W23.forEach(function (ev, idx) {
        list.push({
          id: 'seedDec23WedMissions-' + idx,
          date: ev.date,
          time: ev.time,
          classId: ev.classId,
          type: ev.type,
          title: ev.title,
          note: ev.note,
          links: ev.links
        });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec23WedMissionsV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Thu 24 Dec 2026: calm lessons, the picture board game and quiet extras (instead of the outdoor hunt) */
  function weekDec24CalmLessonsOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec24CalmV1')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !(e && e.date === '2026-12-24' && /^seed/.test(String(e.id || '')));   // notes the teacher added stay
      });
      var SNOW = ['⛄ Open the lesson', 'calm-lessons/index.html?l=g3-snow'], BILL = ['💵 Open the lesson', 'calm-lessons/index.html?l=g4-bill'];
      var EXTRA = ['✏️ Quiet extra time', 'calm-lessons/index.html?l=extra'];
      var SNOWP = ['🖨️ Print the paper', 'calm-lessons/g3-snow/The-Snow-Day-Paper.pdf'], BILLP = ['🖨️ Print the paper', 'calm-lessons/g4-bill/The-100-Dollar-Bill-Paper.pdf'];
      var G3 = ['🎲 3D board game', 'games/board3d/index.html?set=calm-g3-snow&rounds=3&norev=1'], G4 = ['🎲 3D board game', 'games/board3d/index.html?set=calm-g4-bill&rounds=3&norev=1'];
      [
        ['', '', 'task', '🖨️ Print for today: The Snow Day (3A, 3B) and The $100 Bill (4A)', 'Print both sides, one paper for each child. The last page is for you. Extra paper for children who finish early: Quiet extra time.', [SNOWP, BILLP, ['🖨️ Extra paper', 'calm-lessons/extra/Quiet-Extra-Paper.pdf']]],
        ['09:45', 'class-3a', 'lesson', '⛄ The Snow Day · Lesson 1 + 3D board game (3A)', 'Start, film, read, board game (3 rounds), write one sentence. Press the big button for the next step. Time left? Quiet extra time.', [SNOW, G3, EXTRA, SNOWP]],
        ['10:30', 'class-3b', 'lesson', '⛄ The Snow Day · Lesson 1 + 3D board game (3B)', 'Start, film, read, board game (3 rounds), write one sentence. Keep the papers for the next lesson.', [SNOW, G3, EXTRA, SNOWP]],
        ['11:15', 'class-3b', 'lesson', '⛄ The Snow Day · Lesson 2 (3B)', 'Back of the paper: story in order, listening, quiet team game, three sentences. Time left? Quiet extra time.', [SNOW, EXTRA, SNOWP]],
        ['16:05', 'class-4a', 'lesson', '💵 The $100 Bill · Lesson 1 (4A)', 'Start, film, read, quiet team game, one sentence. Everybody writes, then shows fingers. Keep the papers.', [BILL, EXTRA, BILLP]],
        ['16:55', 'class-4a', 'lesson', '💵 The $100 Bill · Lesson 2 + 3D board game (4A)', 'Back of the paper. In the last 10 minutes: the 3D board game, 3 rounds, Calm Mode on. Noisy class? Use Quiet extra time instead.', [BILL, G4, EXTRA, BILLP]]
      ].forEach(function (r, i) {
        list.push({ id: 'seedDec24Calm-' + i, date: '2026-12-24', time: r[0], classId: r[1], type: r[2], title: r[3], note: r[4], links: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec24CalmV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Fri 25 Dec 2026: the clay mystery, two double lessons for 3B, 3A and 4B (instead of the outdoor hunt) */
  function friDec25ClayOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec25ClayV1')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !(e && e.date === '2026-12-25' && /^seed/.test(String(e.id || '')));   // notes the teacher added stay
      });
      var D = 'calm-lessons/clay-cup/', G3 = ['🏺 Open the lesson', 'calm-lessons/index.html?l=clay-cup&g=3'], G4 = ['🏺 Open the lesson', 'calm-lessons/index.html?l=clay-cup&g=4'];
      var P3 = ['🖨️ Papers A and B', D + 'Grade-3-Papers-A-and-B.pdf'], P4 = ['🖨️ Papers A and B', D + 'Grade-4-Papers-A-and-B.pdf'];
      var T = ['📄 My page', D + 'Teacher-Page.pdf'], EXTRA = ['✏️ Quiet extra time', 'calm-lessons/index.html?l=extra'];
      var ONE = 'Partners: one child has paper A, one has paper B. Words, film, reading in pairs, listening, partner mission, detective notes. Keep the papers.';
      var TWO = 'Back of the paper. Partner mission, find 8 changes, two clues to draw, the secret answer, the end of the film, draw and write about a cup.';
      [
        ['', '', 'task', '🖨️ Print for today: The Missing Blue Cup, paper A and paper B', 'Colour, both sides, ONE copy for each PAIR: sheet 1 is paper A, sheet 2 is paper B. Grade 3 papers for 3A and 3B, Grade 4 papers for 4B. My page has the minutes and the answers.', [['🖨️ Grade 3 papers', P3[1]], ['🖨️ Grade 4 papers', P4[1]], T]],
        ['09:00', 'class-3b', 'lesson', '🏺 The Missing Blue Cup · Lesson 1 (3B)', ONE, [G3, P3, T]],
        ['09:45', 'class-3b', 'lesson', '🏺 The Missing Blue Cup · Lesson 2 (3B)', TWO, [G3, EXTRA, P3, T]],
        ['10:30', 'class-3a', 'lesson', '🏺 The Missing Blue Cup · Lesson 1 (3A)', ONE, [G3, P3, T]],
        ['11:15', 'class-3a', 'lesson', '🏺 The Missing Blue Cup · Lesson 2 (3A)', TWO, [G3, EXTRA, P3, T]],
        ['14:15', 'class-4b', 'lesson', '🏺 The Missing Blue Cup · Lesson 1 (4B)', ONE, [G4, P4, T]],
        ['15:20', 'class-4b', 'lesson', '🏺 The Missing Blue Cup · Lesson 2 (4B)', TWO, [G4, EXTRA, P4, T]]
      ].forEach(function (r, i) {
        list.push({ id: 'seedDec25Clay-' + i, date: '2026-12-25', time: r[0], classId: r[1], type: r[2], title: r[3], note: r[4], links: r[5] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec25ClayV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Sat 26 Dec 2026: four 30-minute speaking lessons for the Saturday course (times not known, so none are set) */
  function satDec26SpeakingOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec26SpeakingV1')) return;
    try {
      var D = 'saturday-speaking/', GUIDE = ['📄 My guides', D + 'TEACHER-GUIDES.pdf'];
      var list = customEvents().filter(function (e) { return !/^seedDec26Speaking-/.test(String((e && e.id) || '')); });
      [
        ['Grade 3 · Lesson 1: Superheroes', 'Guess the hero, then draw a hero. 30 minutes. Print one paper for each child.', 'heroes', 'Grade-3-Lesson-1-Superheroes-PAPER.pdf'],
        ['Grade 3 · Lesson 2: Pirates and Treasure', 'Find the treasure, then draw the same island. 30 minutes. Print one paper for each child.', 'pirates', 'Grade-3-Lesson-2-Pirates-PAPER.pdf'],
        ['Grade 4 · Lesson 1: Be a YouTuber', 'Plan a channel, then make a paper plane. 30 minutes. Print one paper and take 2 empty papers for each child.', 'youtuber', 'Grade-4-Lesson-1-YouTuber-PAPER.pdf'],
        ['Grade 4 · Lesson 2: Lost on an Island', 'Choose 5 things together, then draw a home. 30 minutes. Print one paper for each child.', 'island', 'Grade-4-Lesson-2-Island-PAPER.pdf']
      ].forEach(function (r, i) {
        list.push({ id: 'seedDec26Speaking-' + i, date: '2026-12-26', time: '', classId: '', type: 'lesson', title: '💬 ' + r[0], note: r[1], links: [['▶ Open the lesson', D + 'index.html?lesson=' + r[2]], ['🖨️ Children\'s paper', D + r[3]], GUIDE] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec26SpeakingV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Mon 28 Dec – Thu 31 Dec 2026 (+ Fri 1 Jan Holiday): Pro Sequenced Calm-Style Lessons with Videos & Partner Papers — Grade 3 Unit 2 (First Harvest on Mars) & Grade 4 Unit 4 (Late for the Show! — NOT Unit 3 Money) + Outdoor Speaking #3 */
  function weekDec28to31PlanOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec28WeekPlanV2')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !/^seedDec28Week-/.test(String((e && e.id) || '')) &&
               !(e && (e.date === '2026-12-28' || e.date === '2026-12-29') && /^seed/.test(String(e.id || '')));
      });
      var G3_CALM = ['🚀 Open Mars Lesson', 'calm-lessons/index.html?l=g3-mars'];
      var G3_PDF  = ['🖨️ Mars Papers A&B', 'calm-lessons/g3-mars/First-Harvest-on-Mars-Papers.pdf'];
      var G3_B3D  = ['🎲 Mars 3D Board', 'games/board3d/index.html?set=calm-g3-mars&rounds=3&norev=1'];
      var G3_LAB  = ['🎎 Harvest Lab', 'games/unit-lab/index.html?unit=g3-u2'];
      var G3_SLG  = ['🏹 Slingshot Pro', 'games/slingshot2d/index.html?set=u2-g3-pro'];
      var G3_NEW  = ['📰 G3 Newspaper', 'lesson-plans/Unit2-Grade3-Kids-Newspaper.html'];

      var G4_CALM = ['🎭 Open Show Lesson', 'calm-lessons/index.html?l=g4-show'];
      var G4_PDF  = ['🖨️ Show Papers A&B', 'calm-lessons/g4-show/Late-for-the-Show-Papers.pdf'];
      var G4_B3D  = ['🎲 Show 3D Board', 'games/board3d/index.html?set=calm-g4-show&rounds=3&norev=1'];
      var G4_LAB  = ['🏀 Team Players Lab', 'games/unit-lab/index.html?unit=g4-u4'];
      var G4_SLG  = ['🏹 Slingshot Pro', 'games/slingshot2d/index.html?set=u4-g4'];
      var G4_AR   = ['🖐️ Camera AR', 'games/motion-arena/index.html?unit=g4_u4'];

      var EXTRA   = ['✏️ Quiet Extra Time', 'calm-lessons/index.html?l=extra'];
      var REP     = ['📊 Last Week Report', 'lesson-plans/Weekly-Report-21-26-Dec-2026.html'];
      var SB      = ['🧭 Smart Board', 'smart-board/index.html'];

      var W28 = [
        /* Monday 28 Dec 2026 (6 lessons: 4B 1L, 4A 2L, 3A 2L, 3B 1L) */
        ['2026-12-28', '', '', 'task', '🖨️ Mon 28 Dec · Print Partner Papers A&B: First Harvest on Mars (3A, 3B) & Late for the Show! (4A, 4B)', 'Print pages 1–4 double-sided (1 set per pair: Sheet 1 = Paper A, Sheet 2 = Paper B; Page 5 = Teacher Guide). Both lessons include 6 narrated story videos, contextual partner missions, 3D Board Game & writing!', [G3_PDF, G4_PDF, REP]],
        ['2026-12-28', '09:45', 'class-4b', 'lesson', '🎭 Late for the Show! · Lesson 1 + 3D Board Game (4B · Unit 4)', 'Sequenced 40m: Mystery Zoom Words → 6-Scene Story Film → Partner A/B Missing-Words Mission → Whisper Check → 3D Board Game (calm-g4-show) → Guided Writing. Keep papers for Lesson 2!', [G4_CALM, G4_B3D, G4_PDF, EXTRA]],
        ['2026-12-28', '10:30', 'class-4a', 'lesson', '🎭 Late for the Show! · Lesson 1 + 3D Board Game (4A · Unit 4)', 'First 40m: Mystery Zoom Words → 6-Scene Story Film → Partner A/B Missing-Words Mission → Whisper Check → 3D Board Game (calm-g4-show) → Guided Writing. Keep papers for Lesson 2!', [G4_CALM, G4_B3D, G4_PDF]],
        ['2026-12-28', '11:15', 'class-4a', 'unit5', '🎭 Late for the Show! · Lesson 2: Order, Draw, Interview & Team Fix (4A · Unit 4)', 'Second 40m (back of paper): Re-watch Film → Story Order 1–6 → Listen & Draw → 5 Partner Questions → Quiet Team Fix-the-Word Game (4-Team Stars) → 3-Sentence Story!', [G4_CALM, EXTRA, G4_PDF]],
        ['2026-12-28', '13:30', 'class-3a', 'lesson', '🚀 First Harvest on Mars · Lesson 1 + 3D Board Game (3A · Unit 2)', 'First 40m: Mystery Zoom Words → 6-Scene Story Film → Partner A/B Missing-Words Mission → Whisper Check → 3D Board Game (calm-g3-mars) → Guided Writing. Keep papers for Lesson 2!', [G3_CALM, G3_B3D, G3_PDF]],
        ['2026-12-28', '14:15', 'class-3a', 'unit5', '🚀 First Harvest on Mars · Lesson 2: Order, Draw, Interview & Team Fix (3A · Unit 2)', 'Second 40m (back of paper): Re-watch Film → Story Order 1–6 → Listen & Draw → 5 Partner Questions → Quiet Team Fix-the-Word Game (4-Team Stars) → 3-Sentence Story!', [G3_CALM, EXTRA, G3_PDF, G3_NEW]],
        ['2026-12-28', '16:05', 'class-3b', 'lesson', '🚀 First Harvest on Mars · Lesson 1 + 3D Board Game (3B · Unit 2)', 'Sequenced 40m: Mystery Zoom Words → 6-Scene Story Film → Partner A/B Missing-Words Mission → Whisper Check → 3D Board Game (calm-g3-mars) → Guided Writing. Keep papers for Lesson 2!', [G3_CALM, G3_B3D, G3_PDF, EXTRA]],

        /* Tuesday 29 Dec 2026 (5 lessons: 4B 2L, 3A 2L, 4A 1L) */
        ['2026-12-29', '09:00', 'class-4b', 'lesson', '🎭 Late for the Show! · Lesson 2: Order, Draw, Interview & Team Fix (4B · Unit 4)', 'Back of Paper A & B: Story Order 1–6 → Listen & Draw → 5 Partner Questions → Quiet Team Fix-the-Word Game → 3-Sentence Story!', [G4_CALM, G4_PDF, EXTRA]],
        ['2026-12-29', '09:45', 'class-4b', 'unit5', '🏀 Unit 4 Team Players Lab, Camera AR & Slingshot Pro (4B)', 'Gamified extension: Team Players Studio Lab + Motion Arena Camera AR (g4_u4) + Slingshot Pro + Lantern Floor duels!', [G4_LAB, G4_AR, G4_SLG, ['🏆 Lantern Floor (4B)', 'season2/floor.html?class=4B']]],
        ['2026-12-29', '10:30', 'class-3a', 'lesson', '🎎 Unit 2 Harvest Festival & Hanbok Lab + Camera AR (3A)', 'Gamified extension: Harvest Festival & Hanbok Studio Lab + Motion Arena Camera AR (g3_u2) + The Harvest Gazette check!', [G3_LAB, ['🖐️ Camera AR', 'games/motion-arena/index.html?unit=g3_u2'], G3_NEW]],
        ['2026-12-29', '11:15', 'class-3a', 'unit5', '🏹 Unit 2 Slingshot Pro & Lantern Floor Duels (3A)', '4-Team Slingshot Pro (u2-g3-pro) + Lantern Floor championship duels (3A) + 5-min Exit Sentence!', [G3_SLG, ['🏆 Lantern Floor (3A)', 'season2/floor.html?class=3A']]],
        ['2026-12-29', '15:20', 'class-4a', 'speaking', '🏀 Unit 4 Team Players Lab, Camera AR & Voice Showdown (4A)', 'Team Players Studio Lab + Motion Arena AR (g4_u4) + Voice Actor Showdown dubbing rounds!', [G4_LAB, G4_AR, ['🎬 Voice Showdown', 'voice-actor-showdown/index.html']]],

        /* Wednesday 30 Dec 2026 (6 lessons: 3B 2L, 4B 2L [12:45 Outdoor already seeded], 4A 2L) */
        ['2026-12-30', '10:30', 'class-3b', 'lesson', '🚀 First Harvest on Mars · Lesson 2: Order, Draw, Interview & Team Fix (3B · Unit 2)', 'Back of Paper A & B: Story Order 1–6 → Listen & Draw → 5 Partner Questions → Quiet Team Fix-the-Word Game → 3-Sentence Story!', [G3_CALM, G3_PDF, EXTRA]],
        ['2026-12-30', '11:15', 'class-3b', 'unit5', '🏹 Unit 2 Harvest Lab, Slingshot Pro & Lantern Floor (3B)', 'Harvest Festival Lab + 4-Team Slingshot Pro (u2-g3-pro) + Lantern Floor duels (3B)!', [G3_LAB, G3_SLG, ['🏆 Lantern Floor (3B)', 'season2/floor.html?class=3B']]],
        ['2026-12-30', '13:30', 'class-4b', 'unit5', '🏆 L2 of 2 · 2026 Finale: Lantern Floor & Mender Clubhouse Showcase (4B)', 'Follow up Outdoor Pop-Up Market with 4B Lantern Floor finals, Writing XP awards, and Mender Clubhouse homework check-in!', [['🏆 Lantern Floor (4B)', 'season2/floor.html?class=4B'], G4_SLG]],
        ['2026-12-30', '14:15', 'class-4a', 'speaking', '🎬 Unit 4 Backstage Speaking Showdown & Slingshot Pro (4A)', 'Prep polite market & café requests for tomorrow\'s Outdoor Speaking #3 + Voice Actor Showdown & Slingshot Pro!', [G4_SLG, ['🎬 Voice Showdown', 'voice-actor-showdown/index.html'], SB]],
        ['2026-12-30', '15:20', 'class-4a', 'unit5', '🏆 Unit 4 Bowling 3D & Lantern Floor (4A)', 'Unit 4 Bowling 3D + Lantern Floor duels (4A) + 5-min Exit Sentence!', [['🎳 Bowling 3D', 'games/bowling3d/index.html?set=u4-g4'], ['🏆 Lantern Floor (4A)', 'season2/floor.html?class=4A']]],

        /* Thursday 31 Dec 2026 (5 lessons: 3A 09:45, 3B 10:30, 4A 16:05 Outdoor #3 already seeded; add L2 blocks for 3B 11:15 & 4A 16:55) */
        ['2026-12-31', '11:15', 'class-3b', 'unit5', '🎉 L2 of 2 · 2026 Finale: Lantern Floor Celebration & 3D Game Choice (3B)', 'Celebrate the last school day of 2026! 3B picks their favorite 3D game with Unit 2 Mars words + Lantern Floor Finale!', [['🏆 Lantern Floor (3B)', 'season2/floor.html?class=3B'], G3_B3D, G3_SLG]],
        ['2026-12-31', '16:55', 'class-4a', 'unit5', '🎉 L2 of 2 · 2026 Finale: Lantern Floor Celebration & 3D Game Choice (4A)', 'Celebrate the last school day of 2026! 4A picks their favorite 3D game with Unit 4 Show words + Lantern Floor Finale!', [['🏆 Lantern Floor (4A)', 'season2/floor.html?class=4A'], G4_B3D, G4_SLG]],

        /* Friday 1 Jan 2027 Holiday */
        ['2027-01-01', '', '', 'task', '🎆 New Year\'s Day Holiday — No School (Welcome 2027!)', 'Official holiday. Next school week begins Monday 4 January 2027 (Outdoor Speaking #4: Freeze-Frame Action Theatre).', []]
      ];

      W28.forEach(function (r, idx) {
        list.push({ id: 'seedDec28Week-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5], links: r[6] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec28WeekPlanV2');
    } catch (e) { /* the calendar still works */ }
  }
  /* Tue 29 Dec 2026: Monster Darts Club 3D Launch Day — upgraded 5-lesson plan (4B ×2, 3A ×2, 4A ×1) */
  function tueDec29DartsClubOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec29DartsV1')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !(e && e.date === '2026-12-29' && /^seed/.test(String(e.id || '')));
      });
      var G4_CALM  = ['🎭 4B L1 Partner Story', 'calm-lessons/index.html?l=g4-show'];
      var G4_SHOW  = ['🎯 Open G4 Darts Lesson', 'tuesday-29dec-lessons/index.html?grade=g4'];
      var G4_DARTS = ['🎯 Darts 3D (Theatre)', 'games/darts3d/index.html?set=calm-g4-show&arena=theatre&mode=targets'];
      var G4_PRO   = ['🏆 Darts 3D Pro (Unit 4)', 'games/darts3d/index.html?set=u4-g4&arena=theatre&mode=english'];
      var G3_SHOW  = ['🚀 Open G3 Darts Lesson', 'tuesday-29dec-lessons/index.html?grade=g3'];
      var G3_DARTS = ['🎯 Darts 3D (Mars Hit Word)', 'games/darts3d/index.html?set=calm-g3-mars&arena=mars&mode=targets'];
      var G3_PRO   = ['🏆 Darts 3D Pro (Mars 3-Dart)', 'games/darts3d/index.html?set=u2-g3-pro&arena=mars&mode=english'];
      var PRINT    = ['🖨️ Print Run Sheet & Slips', 'lesson-plans/Tuesday-29-Dec-2026-Lesson-Plan.html'];

      var T29 = [
        ['2026-12-29', '', '', 'task', '🖨️ Tue 29 Dec · Monster Darts Club 3D Day: Print Run Sheet & 4-Up Exit Slips', 'All 5 Tuesday lessons upgraded with Monster Darts Club 3D (Mars Space Dome for 3A · Grand Theatre for 4B & 4A). Print the 2-page A4 pack if you want paper exit slips.', [PRINT, G3_SHOW, G4_SHOW]],
        ['2026-12-29', '09:00', 'class-4b', 'lesson', '🎭 Late for the Show! · L1 of 2: Partner Papers A&B (4B · Unit 4)', 'Finish back of Partner Papers A & B: Story Order 1–6 → Listen & Draw → 5 Partner Questions → Quiet Team Fix-the-Word!', [G4_CALM, ['🖨️ Show Papers A&B', 'calm-lessons/g4-show/Late-for-the-Show-Papers.pdf']]],
        ['2026-12-29', '09:45', 'class-4b', 'unit5', '🎯 L2 of 2 · NEW Monster Darts Club 3D: Grand Theatre Showdown (4B · Unit 4)', '40m Pro Show: 2m Q-Words → 5m 3-Pt Sentences → 8m Backstage Hear & Slap → 20m Monster Darts Club 3D (Theatre Arena) → 5m Exit Writing XP!', [G4_SHOW, G4_DARTS, G4_PRO, PRINT]],
        ['2026-12-29', '10:30', 'class-3a', 'lesson', '🚀 L1 of 2 · Mars Harvest Discovery & Darts 3D Hit-the-Word (3A · Unit 2)', '40m Pro Show: 2m Q-Words → 8m -st Blend Hear & Slap → 12m Partner Speaking (Thank You on Mars) → 18m Monster Darts Club 3D (Mars Target-Wedge Mode)!', [G3_SHOW, G3_DARTS, ['🎎 Harvest Lab', 'games/unit-lab/index.html?unit=g3-u2']]],
        ['2026-12-29', '11:15', 'class-3a', 'unit5', '🏆 L2 of 2 · NEW Monster Darts Club 3D: Mars Championship & Exit Writing (3A · Unit 2)', '40m Finale: 5m Steal From the Question → 20m Monster Darts Club 3D (Mars Pro 3-Dart Match) → 8m Lantern Floor 3A → 7m Calm Exit Sentence + Writing XP!', [G3_PRO, ['🏆 Lantern Floor (3A)', 'season2/floor.html?class=3A'], G3_SHOW, PRINT]],
        ['2026-12-29', '15:20', 'class-4a', 'speaking', '🎯 NEW Monster Darts Club 3D: Grand Theatre Showdown (4A · Unit 4 Single)', 'Complete 40m Show: 2m Q-Words → 5m 3-Pt Sentences → 8m Backstage Hear & Slap → 20m Monster Darts Club 3D (Theatre: Hit Word + Pro 3-Dart) → 5m Exit Writing XP!', [G4_SHOW, G4_DARTS, G4_PRO, PRINT]]
      ];
      T29.forEach(function (r, idx) {
        list.push({ id: 'seedDec29Darts-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5], links: r[6] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec29DartsV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Thu 31 Dec 2026: the next units. Grade 3 Unit 3 (The Bear and I, Clean Cars), Grade 4 Unit 5 (The Sound Makers, Beethoven). 6 lessons, 4B at 09:00 too. */
  function thuDec31ForwardOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec31ForwardV1')) return;
    try {
      var list = customEvents().filter(function (e) { return !(e && e.date === '2026-12-31' && /^seed/.test(String(e.id || ''))); });
      var G3 = ['▶ Open the lesson', 'calm-lessons/index.html?l=g3-change'], G4 = ['▶ Open the lesson', 'calm-lessons/index.html?l=g4-noise'];
      var P3 = ['🖨️ Grade 3 papers A and B', 'calm-lessons/g3-change/It-Keeps-Changing-Papers.pdf'], P4 = ['🖨️ Grade 4 papers A and B', 'calm-lessons/g4-noise/Make-Some-Noise-Papers.pdf'];
      var EX = ['✏️ Quiet extra time', 'calm-lessons/index.html?l=extra'];
      [
        ['', '', 'task', '🖨️ Print for today: Grade 3 and Grade 4 papers', 'Pages 1 to 4, both sides, once for each pair. Page 5 is for you.', [P3, P4]],
        ['09:00', 'class-4b', 'lesson', '🎧 The Sound Makers (4B · Unit 5)', 'Choose The Sound Makers. Mystery sounds, film, sound secrets with a partner, a sound plan. Collect the papers: Beethoven is on the back for next time.', [G4, P4, EX]],
        ['09:45', 'class-3a', 'lesson', '🐻‍❄️ The Bear and I (3A · Unit 3)', 'Choose The Bear and I. Film, partner reading, the man, the bear or both, draw, write the ending. Collect the papers: Clean Cars is on the back for next time.', [G3, P3, EX]],
        ['10:30', 'class-3b', 'lesson', '🐻‍❄️ L1 of 2 · The Bear and I (3B · Unit 3)', 'Choose The Bear and I. Film, partner reading, the man, the bear or both, draw, write the ending. Keep the papers for the next lesson.', [G3, P3, EX]],
        ['11:15', 'class-3b', 'lesson', '🚗 L2 of 2 · Clean Cars (3B · Unit 3)', 'Choose Clean Cars. Car chart: ask your partner. Which car is it? Then every child designs a clean car.', [G3, EX]],
        ['16:05', 'class-4a', 'lesson', '🎧 L1 of 2 · The Sound Makers (4A · Unit 5)', 'Choose The Sound Makers. Mystery sounds, film, sound secrets with a partner, a sound plan. Keep the papers for the next lesson.', [G4, P4, EX]],
        ['16:55', 'class-4a', 'lesson', '🎼 L2 of 2 · Beethoven\'s Big Night (4A · Unit 5)', 'Choose Beethoven\'s Big Night. Loud or quiet, story order, partner reading, a letter to Beethoven.', [G4, EX]]
      ].forEach(function (r, i) { list.push({ id: 'seedDec31Forward-' + i, date: '2026-12-31', time: r[0], classId: r[1], type: r[2], title: r[3], note: r[4], links: r[5] }); });
      saveEvents(list);
      store().setCalendarFlag('seedDec31ForwardV1');
    } catch (e) { /* the calendar still works */ }
  }
  /* Wed 30 Dec 2026: Cinema Video & Living Motion Picture PPP Day (6 lessons: 3B x2, 4B x2, 4A x2) */
  function wedDec30CinemaOnce() {
    if (!store() || !store().getCalendarFlag || store().getCalendarFlag('seedDec30CinemaV1')) return;
    try {
      var list = customEvents().filter(function (e) {
        return !(e && e.date === '2026-12-30' && /^seed/.test(String(e.id || '')));
      });
      var S3B   = ['🎬 3B Mars Cinema Show', 'wednesday-30dec-lessons/index.html?class=3b'];
      var S4B   = ['☕ 4B Market Cinema Show', 'wednesday-30dec-lessons/index.html?class=4b'];
      var S4A   = ['🎭 4A Show & Market Cinema', 'wednesday-30dec-lessons/index.html?class=4a'];
      var PRINT = ['🖨️ Wed 30 Print Pack (A4)', 'lesson-plans/Wednesday-30-Dec-2026-Lesson-Plan.html'];
      var CAFE  = ['🍳 Monster Café 3D', 'mender-clubhouse/living/toyk.html'];
      var CLUB  = ['🏠 Mender Clubhouse', 'mender-clubhouse/living/index.html'];

      var W30 = [
        ['2026-12-30', '', '', 'task', '🖨️ Wed 30 Dec · Cinema & Living Motion Picture Day: Print Run Sheet & 4-Up Market/Exit Slips', 'Brand-new narrated Pixar MP4 movies + living interactive motion pictures for 3B (Mars Harvest), 4B (Pop-Up Market & Café), and 4A (Backstage & Market Prep).', [PRINT, S3B, S4B, S4A]],
        ['2026-12-30', '10:30', 'class-3b', 'lesson', '🎬 L1 of 2 · Mars Harvest Cinema Trailer & Living Motion Picture (3B · Unit 2)', 'P1 Cinema Video (g3_mars_cinema.mp4) → P1/P2 Living Mars Dome Hotspots → Touch-Drag 3-Finger Story + Partner Papers A&B!', [S3B, ['🚀 Calm Lesson (3B)', 'calm-lessons/index.html?l=g3-mars'], PRINT]],
        ['2026-12-30', '11:15', 'class-3b', 'unit5', '🏹 L2 of 2 · Mars Slingshot 2D, Darts 3D & Lantern Floor (3B · Unit 2)', 'P3 Production: Slingshot 2D (u2-g3-pro) / Monster Darts 3D → Lantern Floor Duels (3B) → 5-min Exit Sentence!', [S3B, ['🏹 Slingshot 2D', 'games/slingshot2d/index.html?set=u2-g3-pro'], ['🏆 Lantern Floor (3B)', 'season2/floor.html?class=3B']]],
        ['2026-12-30', '12:45', 'class-4b', 'speaking', '☕ L1 of 2 · Outdoor Speaking #3: Pop-Up Market Cinema & Living Café (4B)', 'P1 Narrated Market Dialogue Movie (g4_market_cinema.mp4) → Living Winter Café Hotspots → Touch-Drag Tray → Outdoor Pop-Up Market Role-Play!', [S4B, CAFE, PRINT, ['🧭 Smart Board Timer', 'smart-board/index.html']]],
        ['2026-12-30', '13:30', 'class-4b', 'unit5', '🏆 L2 of 2 · Monster Café 3D, Mender Clubhouse & Lantern Floor Finale (4B)', 'Live Monster Café 3D ordering + Mender Clubhouse street/museum tour + 4B Lantern Floor Finals & Writing XP!', [CAFE, CLUB, ['🏆 Lantern Floor (4B)', 'season2/floor.html?class=4B'], S4B]],
        ['2026-12-30', '14:15', 'class-4a', 'speaking', '🎭 L1 of 2 · Backstage Show & Pop-Up Market Cinema Prep (4A · Unit 4)', 'P1 Market Movie + Living Café Picture → Touch-Drag Polite Tray → Late for the Show Video Clips & Voice Showdown!', [S4A, ['🎭 Calm Show Clips', 'calm-lessons/index.html?l=g4-show'], ['🎬 Voice Showdown', 'voice-actor-showdown/index.html'], PRINT]],
        ['2026-12-30', '15:20', 'class-4a', 'unit5', '🎳 L2 of 2 · Unit 4 Bowling 3D, Monster Café & Lantern Floor (4A)', 'P3 Production: Bowling 3D (u4-g4) + Monster Café 3D + Lantern Floor Duels (4A) + 5-min Exit Sentence!', [['🎳 Bowling 3D', 'games/bowling3d/index.html?set=u4-g4'], CAFE, ['🏆 Lantern Floor (4A)', 'season2/floor.html?class=4A'], S4A]]
      ];
      W30.forEach(function (r, idx) {
        list.push({ id: 'seedDec30Cinema-' + idx, date: r[0], time: r[1], classId: r[2], type: r[3], title: r[4], note: r[5], links: r[6] });
      });
      saveEvents(list);
      store().setCalendarFlag('seedDec30CinemaV1');
    } catch (e) { /* the calendar still works */ }
  }
  function ensureSeeded() {
    seedOnce(); retitleOnce(); shortenOnce(); g3Titles(); moonOnce(); moonNoteOnce(); monaOnce(); showOnce(); mountainOnce(); mountainSplitOnce(); u4ReviewOnce(); quizSpeakOnce(); weekPlanOnce(); mondayG3Once(); rev1NoteOnce(); rev1aOnce(); g3QuizOnce(); g3RevOnce(); wed28Once(); wed28PlansOnce(); fri30Once(); weekNov2Once(); retireThemesOnce(); bookWeekNov2Once(); petShopLinkOnce(); weekPlansOnce(); movieAndEzPetWeekOnce(); weekNov9Once(); talkShowOnce(); unit5RevisionGamesOnce(); weekNov23Once(); friNov27Once(); monDec7Once(); monDec7StarNameOnce(); tueFriDec8to11MakeupOnce(); shiftDec10to16Once(); weekDec14to18PortfolioOnce(); dec15OutdoorPlanOnce(); weekDec21to23WinterAndSlingshotOnce(); weekDec21Unit1ReviewOnce(); weekDec22Unit2G4TomorrowOnce(); weekDec23WednesdayLiveMissionsOnce(); weekDec24CalmLessonsOnce(); friDec25ClayOnce(); satDec26SpeakingOnce(); weekDec28to31PlanOnce(); tueDec29DartsClubOnce(); wedDec30CinemaOnce(); thuDec31ForwardOnce();
  }
  function lessonsOn(date, classId) {
    var wd = date.getDay(); if (wd < 1 || wd > 5) return [];
    var out = [], tt = (store() && store().getTimetable && store().getTimetable()) || {}, hasTT = Object.keys(tt).some(function (k) { return Object.keys(tt[k] || {}).some(function (d) { return (tt[k][d] || []).length; }); });
    classes().forEach(function (c) {
      if (classId !== 'all' && c.id !== classId) return;
      if (hasTT && tt[c.id]) (tt[c.id][wd] || []).forEach(function (e) { out.push({ type: 'lesson', time: e.t || '', classId: c.id, title: (e.x || (e.l && root.Timetable && root.Timetable.titleOf ? root.Timetable.titleOf(e.l) : '') || 'English') }); });
      else (K12[c.id] && K12[c.id][wd] || []).forEach(function (t) { out.push({ type: 'lesson', time: t, classId: c.id, title: 'English' }); });
    });
    return out;
  }
  function eventsOn(date, clsOverride) {
    var clsFilter = clsOverride !== undefined ? clsOverride : st.cls;
    var key = ymd(date), out = [], seen = {};
    customEvents().forEach(function (e) { if (e.date === key && (clsFilter === 'all' || !e.classId || e.classId === clsFilter)) { out.push(e); if (e.classId && e.time) seen[e.classId + '|' + e.time] = 1; } });
    lessonsOn(date, clsFilter).forEach(function (l) { if (!seen[l.classId + '|' + l.time]) out.push(l); });
    try {
      if (root.Birthday && root.Birthday.known) root.Birthday.known().forEach(function (x) {
        var p = String(x.md).split('-'); if (+p[0] === date.getMonth() + 1 && +p[1] === date.getDate() && (clsFilter === 'all' || x.s.classId === clsFilter)) out.push({ type: 'birthday', time: '', classId: x.s.classId, title: (x.s.firstName || x.s.name || 'Pupil') + '’s birthday' });
      });
    } catch (e) { /* no birthdays */ }
    return out.sort(function (a, b) { return String(a.time || '99').localeCompare(String(b.time || '99')) || String(a.title).localeCompare(String(b.title)); });
  }

  // ---------------------------------------------------------------- drawing
  var CSS = '' +
    '.cal{color:#3B2A1A;max-width:1200px;margin:0 auto;padding:6px 8px 130px}.cal h1{margin:0;font-size:1.65rem;color:#3B2A1A}.cal .sub{color:#5A4330;font-size:.92rem;margin-top:2px}' +
    '.cal-top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0 12px}.cal-b{border:2px solid #C99A3B;border-bottom:4px solid #A87A22;background:#FFF8E8;color:#3B2A1A;font:800 .88rem inherit;border-radius:12px;padding:8px 14px;cursor:pointer}.cal-b:active{transform:translateY(3px);border-bottom-width:1px}' +
    '.cal-b.g{background:#FFF8E8;border-color:#C99A3B;border-bottom-color:#A87A22;color:#3B2A1A}.cal-b.on{background:#F4B860;border-color:#A87A22;border-bottom-color:#8A5A1E;color:#3B2A1A}.cal-b.ok{background:#1F8A8A;border-color:#0F5257;border-bottom-color:#0F5257;color:#FFFFFF}' +
    '.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.cal-dow{color:#5A4330;font-weight:800;font-size:.8rem;text-align:center;padding:4px}' +
    '.cal-cell{min-height:106px;background:#FFFDF7;border:2px solid #DCC596;border-bottom:3px solid #C99A3B;border-radius:14px;padding:8px;cursor:pointer;overflow:hidden;color:#3B2A1A;box-shadow:0 2px 6px rgba(37,36,43,.03)}.cal-cell:hover{border-color:#C99A3B}' +
    '.cal-cell.off{opacity:.52;background:#F6EAD1}.cal-cell.today{border-color:#d97706;border-bottom-color:#b45309;background:#FFF3D1;box-shadow:0 0 0 2px rgba(217,119,6,.22)}.cal-cell.sel{border-color:#1F8A8A;border-bottom-color:#0F5257;background:#E6F4F2}.cal-cell b{font-size:.88rem;color:#3B2A1A}' +
    '.cal-ev{display:block;font-size:.73rem;line-height:1.25;border-radius:6px;padding:2px 6px;margin-top:4px;color:#0b0d13;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cal-more{font-size:.72rem;color:#7A6248;font-weight:700;margin-top:4px}' +
    '.cal-side{background:#FFF8E8;border:2px solid #DCC596;border-bottom:4px solid #C99A3B;border-radius:18px;padding:16px;margin-top:16px;color:#3B2A1A;box-shadow:0 4px 14px rgba(37,36,43,.04)}.cal-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #E5D1A8;font-size:.92rem;color:#3B2A1A}' +
    '.cal-tag{flex:none;border-radius:8px;padding:2px 8px;font-size:.75rem;font-weight:800;color:#0b0d13}.cal-t{flex:none;width:50px;color:#5A4330;font-weight:800}.cal-x{margin-left:auto;background:none;border:0;color:#7A6248;cursor:pointer;font-size:1rem}' +
    '.cal-wk{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.cal-wk .cal-cell{min-height:260px}.cal-wk .cal-ev{white-space:normal;font-size:.76rem}' +
    '.cal-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:.8rem;color:#3B2A1A;font-weight:700;margin:6px 0 12px;background:#FFF8E8;border:2px solid #DCC596;border-radius:12px;padding:8px 14px}.cal-legend span i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}' +
    '.cal-form{display:grid;gap:8px;grid-template-columns:1fr 1fr}.cal-form label{font-size:.8rem;color:#5A4330;font-weight:700;display:block}.cal-form input,.cal-form select,.cal-form textarea{width:100%;background:#FFFDF7;color:#3B2A1A;border:2px solid #C99A3B;border-radius:10px;padding:8px;font:inherit}' +
    '.cal-wk .cal-cell>b{display:block;font-size:20px;margin:2px 4px 8px}.cal-ls{display:block;margin-top:8px;padding:9px 12px 10px;border-radius:16px;background:#fff;border-left:8px solid var(--c);box-shadow:0 2px 6px rgba(59,42,26,.12);color:#3B2A1A}.cal-ls>span{display:flex;justify-content:space-between;font-size:19px;font-weight:800;line-height:1.2}.cal-ls i,.cal-ls em{font-style:normal}.cal-ls i{font-variant-numeric:tabular-nums;color:#5C4A38}.cal-ls em{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:16px;font-weight:700;line-height:1.25;margin-top:3px}.cal-nt{display:block;margin-top:8px;padding:8px 12px;border-radius:14px;background:#FFE9BE;color:#3B2A1A;font-size:15px;font-weight:700;line-height:1.25}' +
    '@media(max-width:800px){.cal-grid{gap:3px}.cal-cell{min-height:70px;padding:3px}.cal-ev{font-size:.62rem}.cal-wk{grid-template-columns:1fr}}';
  function css() { if (!document.getElementById('cal-css')) { var s = document.createElement('style'); s.id = 'cal-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function evHtml(e) {
    var T = TYPES[e.type] || TYPES.other, cl = e.classId ? shortName(e.classId) + ' ' : '';
    return '<span class="cal-ev" style="background:' + T[2] + '" title="' + esc((e.time ? e.time + ' ' : '') + cl + e.title) + '">' + T[0] + ' ' + (e.time ? esc(e.time) + ' ' : '') + esc(cl) + esc(e.title) + '</span>';
  }
  /* one lesson in the week: class colour, class, time, short name (31 Dec) */
  var CLS_COL = { 'class-3a': '#ffb320', 'class-3b': '#2fc58a', 'class-4a': '#4f9dff', 'class-4b': '#ff5fa2' };
  function wkHtml(e) {
    var T = TYPES[e.type] || TYPES.other, name = root.EAAShortTitle ? root.EAAShortTitle(e.title) : String(e.title || '');
    name = name.replace(/^L(?:esson )?\d( of \d)?\s*(?:\([^)]*\))?\s*[·:\-–]\s*/i, '');
    if (!e.time) return '<span class="cal-nt" title="' + esc(e.title) + '">' + esc(name) + '</span>';
    return '<span class="cal-ls" style="--c:' + (CLS_COL[e.classId] || T[2]) + '" title="' + esc(e.time + ' ' + e.title) + '"><span><b>' + esc(e.classId ? shortName(e.classId) : 'All') + '</b><i>' + esc(e.time) + '</i></span><em>' + esc(name) + '</em></span>';
  }
  function head(box) {
    var cl = classes();
    var label = st.mode === 'month' ? MON[st.m] + ' ' + st.y : (function () { var a = parse(st.wk), b = new Date(a); b.setDate(b.getDate() + 4); return a.getDate() + ' ' + MON[a.getMonth()].slice(0, 3) + ' – ' + b.getDate() + ' ' + MON[b.getMonth()].slice(0, 3) + ' ' + b.getFullYear(); })();
    return       '<div class="cal-top"><button class="cal-b g" onclick="CalendarView.step(-1)">◀</button><b style="font-size:1.15rem;min-width:170px;text-align:center;color:#3B2A1A;font-family:\'Fraunces\',Georgia,serif">' + label + '</b><button class="cal-b g" onclick="CalendarView.step(1)">▶</button>' +
      '<button class="cal-b g" onclick="CalendarView.today()">Today</button>' +
      '<button class="cal-b ' + (st.mode === 'month' ? 'on' : 'g') + '" onclick="CalendarView.mode(\'month\')">Month</button><button class="cal-b ' + (st.mode === 'week' ? 'on' : 'g') + '" onclick="CalendarView.mode(\'week\')">Week</button>' +
      '<span style="flex:1"></span><button class="cal-b ok" onclick="CalendarView.edit(\'\')">+ Add event</button></div>' +
      '<div class="cal-top" style="margin-top:0"><button class="cal-b ' + (st.cls === 'all' ? 'on' : 'g') + '" onclick="CalendarView.cls(\'all\')">All classes</button>' +
      cl.map(function (c) { return '<button class="cal-b ' + (st.cls === c.id ? 'on' : 'g') + '" onclick="CalendarView.cls(\'' + esc(c.id) + '\')">' + esc(shortName(c.id)) + '</button>'; }).join('') + '</div>' +
      (st.mode === 'week' ? '' : '<div class="cal-legend">' + Object.keys(TYPES).filter(function (k) { return k !== 'alice' && k !== 'chuseok'; }).map(function (k) { return '<span><i style="background:' + TYPES[k][2] + '"></i>' + TYPES[k][1] + '</span>'; }).join('') + '</div>');
  }
  function monthHtml() {
    var first = new Date(st.y, st.m, 1), start = monday(first), todayKey = ymd(new Date()), cells = '';
    for (var i = 0; i < 42; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      if (i >= 35 && d.getMonth() !== st.m) break;
      var evs = eventsOn(d), key = ymd(d);
      cells += '<div class="cal-cell' + (d.getMonth() !== st.m ? ' off' : '') + (key === todayKey ? ' today' : '') + (key === st.sel ? ' sel' : '') + '" onclick="CalendarView.pick(\'' + key + '\')"><b>' + d.getDate() + '</b>' + evs.slice(0, 3).map(evHtml).join('') + (evs.length > 3 ? '<div class="cal-more">+' + (evs.length - 3) + ' more</div>' : '') + '</div>';
    }
    return '<div class="cal-grid">' + DOW.map(function (x) { return '<div class="cal-dow">' + x + '</div>'; }).join('') + cells + '</div>';
  }
  function weekHtml() {
    var a = parse(st.wk), todayKey = ymd(new Date()), cells = '';
    for (var i = 0; i < 5; i++) {
      var d = new Date(a); d.setDate(a.getDate() + i); var key = ymd(d);
      cells += '<div class="cal-cell' + (key === todayKey ? ' today' : '') + (key === st.sel ? ' sel' : '') + '" onclick="CalendarView.pick(\'' + key + '\')"><b>' + DOW[i] + ' ' + d.getDate() + '</b>' + eventsOn(d).map(wkHtml).join('') + '</div>';
    }
    return '<div class="cal-wk">' + cells + '</div>';
  }
  /* links found in an event's structured catalogIds/links or legacy title/note (single source: js/catalog-index.js) */
  function linksOf(e) {
    if (root.CatalogIndex && typeof root.CatalogIndex.resolveEventLinks === 'function') {
      return root.CatalogIndex.resolveEventLinks(e);
    }
    var out = [], seen = {};
    function push(lab, u) { if (u && !seen[u]) { seen[u] = 1; out.push([lab, u]); } }
    if (e && Array.isArray(e.links)) {
      e.links.forEach(function (lk) {
        if (Array.isArray(lk) && lk[1]) push(lk[0], lk[1]);
        else if (lk && lk.url) push(lk.label || '▶ Open', lk.url);
      });
    }
    var txt = ((e && e.title) || '') + ' ' + ((e && e.note) || '') + ' ' + ((e && e.url) || '');
    var re = /(?:^|[\s(:,])((?:wednesday-live-missions|lesson-plans|games|season2)\/[A-Za-z0-9_.\/-]*(?:\.(?:html|pdf))?(?:\?[A-Za-z0-9_=&.-]*)?)/g;
    var m;
    while ((m = re.exec(txt))) {
      var u = m[1].replace(/[.,;]+$/, '');
      var lab = /^wednesday-live-missions\//i.test(u) ? '▶ Live Mission Studio' : /^lesson-plans\//i.test(u) ? '🖨️ Print Kit' : /^season2\/floor/i.test(u) ? '🏆 Lantern Floor' : '▶ Open';
      push(lab, u);
    }
    return out;
  }
  function k12TextOf(e) {
    if (root.CatalogIndex && typeof root.CatalogIndex.cleanK12Text === 'function') {
      return root.CatalogIndex.cleanK12Text(e);
    }
    return String((e && e.title) || '').trim();
  }
  function linkBtns(e) {
    var L = linksOf(e);
    var copyBtn = '<button type="button" class="cal-b g" style="padding:5px 10px;font-size:.82rem" data-k12="' + esc(k12TextOf(e)) + '" onclick="CalendarView.copyK12(this)">📋 Copy K12</button>';
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + L.map(function (l, i) {
      var u = l[1], lab = l[0];
      if (/^season2\//i.test(u)) {
        var sLab = /launch\.html/i.test(u) ? '🏮 Lantern Festival' : /certificates\.html/i.test(u) ? '🏅 Certificates' : /floor\.html/i.test(u) ? '🏆 Lantern Floor' : /mystery\.html/i.test(u) ? '🔦 Missing Light' : /show\.html/i.test(u) ? '🎤 Lantern Show' : lab;
        return '<button type="button" class="cal-b' + (i === 0 ? ' ok' : '') + '" style="padding:5px 10px;font-size:.85rem" onclick="if(window.PlatformNav){PlatformNav.go(\'url\',\'' + esc(u) + '\',\'' + esc(e.classId || '') + '\');}else{window.open(\'' + esc(u) + '\',\'_blank\');}">' + esc(sLab) + '</button>';
      }
      return '<a class="cal-b' + (i === 0 ? ' ok' : '') + '" style="text-decoration:none;padding:5px 10px;font-size:.85rem" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(lab) + '</a>';
    }).join('') + copyBtn + '</div>';
  }
  function sideHtml() {
    if (!st.sel) return '<div class="cal-side" style="color:#5A4330">Tap a day to see everything on it, add an event, or open a lesson.</div>';
    var d = parse(st.sel), evs = eventsOn(d);
    return '<div class="cal-side"><div style="display:flex;align-items:center;gap:10px"><b style="font-size:1.12rem;color:#3B2A1A;font-family:\'Fraunces\',Georgia,serif">' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</b><span style="flex:1"></span><button class="cal-b ok" onclick="CalendarView.edit(\'\',\'' + st.sel + '\')">+ Add event</button></div>' +
      (evs.length ? evs.map(function (e) {
        var T = TYPES[e.type] || TYPES.other, mine = !!e.id;
        return '<div class="cal-row"><span class="cal-t" style="color:#5A4330;font-weight:800">' + esc(e.time || '') + '</span><span class="cal-tag" style="background:' + T[2] + ';color:#fff">' + T[0] + ' ' + T[1] + '</span><span><b style="color:#3B2A1A">' + (e.classId ? esc(shortName(e.classId)) + ' · ' : '') + esc(e.title) + '</b>' + (e.note ? '<div style="color:#5A4330;font-size:.84rem;margin-top:2px">' + esc(e.note) + '</div>' : '') + linkBtns(e) + '</span>' +
          (mine ? '<button class="cal-x" title="Edit" onclick="CalendarView.edit(\'' + esc(e.id) + '\')">✏️</button><button class="cal-x" style="margin-left:0" title="Delete" onclick="CalendarView.del(\'' + esc(e.id) + '\')">🗑️</button>' : '') + '</div>';
      }).join('') : '<div style="color:#7A6248;padding:10px 0">Nothing on this day.</div>') + '</div>';
  }
  function draw() {
    var box = document.getElementById('cal-root'); if (!box) return;
    var noTT = !(store() && store().getTimetable && Object.keys(store().getTimetable() || {}).some(function (k) { return Object.keys(store().getTimetable()[k] || {}).some(function (d) { return (store().getTimetable()[k][d] || []).length; }); }));
    box.innerHTML = head() + (noTT ? '<div class="cal-side" style="margin:0 0 10px;color:#3B2A1A;background:#FFF3D1;border-color:#C99A3B">Your lessons come from the k12 timetable. <button class="cal-b" onclick="CalendarView.saveTimetable()">Save it as my weekly timetable</button> <span style="color:#5A4330;font-size:.85rem">(the Class Board and the dashboard then show today’s lessons)</span></div>' : '') +
      (st.mode === 'month' ? monthHtml() : weekHtml()) + sideHtml();
  }

  // ---------------------------------------------------------------- actions
  function edit(id, date) {
    var list = customEvents(), e = id ? list.filter(function (x) { return x.id === id; })[0] : null; e = e || { date: date || st.sel || ymd(new Date()), time: '', classId: st.cls === 'all' ? '' : st.cls, type: 'task', title: '', note: '' };
    var old = document.getElementById('cal-modal'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'cal-modal'; m.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(15,82,87,.45);display:flex;align-items:center;justify-content:center;padding:14px';
    m.innerHTML = '<div class="cal" style="background:#FFF8E8;color:#3B2A1A;border:4px solid #C99A3B;border-radius:22px;padding:20px;width:min(560px,96vw);max-height:92vh;overflow:auto;box-shadow:0 24px 60px rgba(59,42,26,.45)"><h2 style="margin:0 0 10px;font-size:1.25rem;color:#3B2A1A;font-family:\'Fraunces\',Georgia,serif">' + (id ? 'Edit event' : 'New event') + '</h2><div class="cal-form">' +
      '<div style="grid-column:1/3"><label>What</label><input id="cal-f-title" value="' + esc(e.title) + '" placeholder="Quiz for 4/A, parent meeting, bring props…"></div>' +
      '<div><label>Day</label><input id="cal-f-date" type="date" value="' + esc(e.date) + '"></div><div><label>Time (optional)</label><input id="cal-f-time" type="time" value="' + esc(e.time) + '"></div>' +
      '<div><label>Class</label><select id="cal-f-cls"><option value="">All / none</option>' + classes().map(function (c) { return '<option value="' + esc(c.id) + '"' + (e.classId === c.id ? ' selected' : '') + '>' + esc(shortName(c.id)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Type</label><select id="cal-f-type">' + Object.keys(TYPES).filter(function (k) { return k !== 'birthday' && k !== 'alice' && k !== 'chuseok'; }).map(function (k) { return '<option value="' + k + '"' + (e.type === k ? ' selected' : '') + '>' + TYPES[k][0] + ' ' + TYPES[k][1] + '</option>'; }).join('') + '</select></div>' +
      '<div style="grid-column:1/3"><label>Note (optional)</label><textarea id="cal-f-note" rows="3">' + esc(e.note) + '</textarea></div></div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:12px"><button class="cal-b g" id="cal-f-no">Cancel</button><button class="cal-b ok" id="cal-f-ok">Save</button></div></div>';
    document.body.appendChild(m);
    function closeCalModal() { document.removeEventListener('keydown', onCalEsc); m.remove(); }
    function onCalEsc(ev) { if (ev.key === 'Escape') closeCalModal(); }
    document.addEventListener('keydown', onCalEsc);
    m.addEventListener('mousedown', function (ev) { if (ev.target === m) closeCalModal(); });
    m.querySelector('#cal-f-no').onclick = closeCalModal;
    m.querySelector('#cal-f-ok').onclick = function () {
      var t = m.querySelector('#cal-f-title').value.trim(), dt = m.querySelector('#cal-f-date').value; if (!t || !dt) { m.querySelector('#cal-f-title').style.borderColor = '#f87171'; return; }
      var rec = { id: e.id || ('ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)), date: dt, time: m.querySelector('#cal-f-time').value, classId: m.querySelector('#cal-f-cls').value, type: m.querySelector('#cal-f-type').value, title: t, note: m.querySelector('#cal-f-note').value.trim() };
      var all = customEvents().filter(function (x) { return x.id !== rec.id; }); all.push(rec); saveEvents(all); st.sel = dt; closeCalModal(); draw();
    };
  }
  function del(id) { if (!confirm('Delete this event?')) return; saveEvents(customEvents().filter(function (x) { return x.id !== id; })); draw(); }
  function saveTimetable() {
    try {
      var tt = {}; classes().forEach(function (c) {
        if (WEEK_TT[c.id]) { tt[c.id] = JSON.parse(JSON.stringify(WEEK_TT[c.id])); return; }
        if (!K12[c.id]) return; tt[c.id] = {}; Object.keys(K12[c.id]).forEach(function (d) { tt[c.id][d] = K12[c.id][d].map(function (t) { return { t: t, x: 'English' }; }); });
      });
      store().setTimetable(tt); draw();
    } catch (e) { alert('Could not save the timetable.'); }
  }
  function defaultSchoolDay(now) {
    if (root.EAASchedule && typeof root.EAASchedule.defaultSchoolDay === 'function') {
      return root.EAASchedule.defaultSchoolDay(now).date;
    }
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate()), wd = d.getDay();
    if (wd === 6) d.setDate(d.getDate() + 2);
    else if (wd === 0) d.setDate(d.getDate() + 1);
    return d;
  }
  function render(container) {
    css(); var now = new Date(), ref = defaultSchoolDay(now);
    if (!st.y) { st.y = ref.getFullYear(); st.m = ref.getMonth(); st.wk = ymd(monday(ref)); st.sel = ymd(ref); }
    ensureSeeded();
    container.innerHTML = '<div class="cal" id="cal-root"></div>'; draw();
  }
  root.renderCalendarView = render;
  root.CalendarView = {
    step: function (n) { if (st.mode === 'month') { var d = new Date(st.y, st.m + n, 1); st.y = d.getFullYear(); st.m = d.getMonth(); } else { var w = parse(st.wk); w.setDate(w.getDate() + 7 * n); st.wk = ymd(w); } draw(); },
    today: function () { var ref = defaultSchoolDay(new Date()); st.y = ref.getFullYear(); st.m = ref.getMonth(); st.wk = ymd(monday(ref)); st.sel = ymd(ref); draw(); },
    mode: function (m) { st.mode = m; if (m === 'week' && st.sel) st.wk = ymd(monday(parse(st.sel))); draw(); },
    cls: function (c) { st.cls = c; draw(); },
    pick: function (k) { st.sel = k; draw(); },
    edit: edit, del: del, saveTimetable: saveTimetable, ensureSeeded: ensureSeeded, linksOf: linksOf, K12: K12, WEEK_TT: WEEK_TT,
    copyK12: function (btn) {
      var txt = (btn && btn.getAttribute('data-k12')) || '';
      if (!txt || !navigator.clipboard) return;
      navigator.clipboard.writeText(txt).then(function () {
        var old = btn.textContent;
        btn.textContent = '✓ Copied!';
        setTimeout(function () { btn.textContent = old; }, 1400);
      });
    },
    eventsFor: function (date) { return eventsOn(date, 'all'); }
  };
  if (typeof setTimeout === 'function') setTimeout(ensureSeeded, 60);
})(typeof window !== 'undefined' ? window : this);
