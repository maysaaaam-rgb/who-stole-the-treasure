# 01 — Platform Screens, DOM, Modals & Load Order

> Back to [SITE_MAP.md](file:///C:/Users/maysa/Desktop/DV/SITE_MAP.md)

---

## 1. Standalone HTML Entry Points

| Entry Page | Size / Lines | Purpose |
| :--- | :---: | :--- |
| [index.html](file:///C:/Users/maysa/Desktop/DV/index.html) | 278.7 KB (4263L) | Main School Platform SPA Host (Teacher, Student, Parent, Class Mode) |
| [directory.html](file:///C:/Users/maysa/Desktop/DV/directory.html) | 0.7 KB (15L) | Students Directory & Monster Companions Grid |
| [site-map/index.html](file:///C:/Users/maysa/Desktop/DV/site-map/index.html) | 6.8 KB (149L) | Interactive Visual Site Map & Developer Explorer (Read-Only) |
| [game-maker/index.html](file:///C:/Users/maysa/Desktop/DV/game-maker/index.html) | 3.8 KB (72L) | Game Maker 2.0 Arcade Host (22 Modes + 75 Question Sets) |
| [island/index.html](file:///C:/Users/maysa/Desktop/DV/island/index.html) | 10.9 KB (188L) | Practice Island Student Home App (Chapters, Harbour, Shop) |
| [island/world.html](file:///C:/Users/maysa/Desktop/DV/island/world.html) | 0.7 KB (15L) | Practice Island 2D Walking World |
| [island/teacher.html](file:///C:/Users/maysa/Desktop/DV/island/teacher.html) | 12.2 KB (309L) | Practice Island Teacher Live Progress Wall |
| [passport/index.html](file:///C:/Users/maysa/Desktop/DV/passport/index.html) | 1.6 KB (38L) | My Passport Student Booklets & Class Gallery |
| [home-view/index.html](file:///C:/Users/maysa/Desktop/DV/home-view/index.html) | 0.7 KB (15L) | Parent & Student Home Overview Portal |
| [smart-board/index.html](file:///C:/Users/maysa/Desktop/DV/smart-board/index.html) | 11.2 KB (176L) | AI Classroom Smart Board |
| [magic-book/index.html](file:///C:/Users/maysa/Desktop/DV/magic-book/index.html) | 4.3 KB (95L) | The Magic Book Interactive Unit 5 Textbook Reader |
| [monster-studio/index.html](file:///C:/Users/maysa/Desktop/DV/monster-studio/index.html) | 0.7 KB (15L) | Standalone Monster Studio Preview Host |
| [pharaoh-living-book.html](file:///C:/Users/maysa/Desktop/DV/pharaoh-living-book.html) | 116.8 KB (2680L) | The Pharaoh's Kingdom 3D Living Pop-Up Book (Grade 3 Egypt) |
| [404.html](file:///C:/Users/maysa/Desktop/DV/404.html) | 29 KB (464L) | GitHub Pages Deep-Link Router & Detective Navigation Hub |

---

## 2. Main Platform 7-Place Navigation ([platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js#L11-L61))

| Place ID | Label | Hash Route | Primary Controller(s) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `today` | ▶️ **Today** | `index.html#today` | `js/platform-nav.js + js/timetable.js` | Daily class schedule ribbon, active class hero card, 1-tap launch for today's lesson, Game Maker, and k12 checklist. |
| `board` | 📺 **Class Board** | `index.html#board` | `js/class-board.js + js/board-scenes.js` | Projector classroom scoreboard, pupil avatar cards, +XP awards, Groups, Picker, Karaoke, Bathroom Pass & Sleepy Mio. |
| `shop` | 🛍️ **Unified Shop & Studio** | `index.html#store-pupil` | `js/classroom-store.js + js/pupil-avatars.js` | Single-window Pupil Avatar Customizer, live try-on, wearable shop, Mystery Boxes & real classroom prizes. |
| `library` | 📖 **Library** | `index.html#library` | `js/library-shelf.js + js/school-app.js` | Curated Grade 3 & Grade 4 lessons, Game Maker 2.0 launcher, printable worksheets, and Word/PDF lesson plans. |
| `tools` | 🪄 **Board & Book** | `index.html#tools` | `js/platform-nav.js + smart-board/ + magic-book/` | 1-tap launcher for AI Smart Board, Magic Book (Grade 3/4), Timer, Random Picker, Group Maker, Karaoke & Voice FX. |
| `calendar` | 📅 **Plan (Calendar & Timetable)** | `index.html#calendar` | `js/calendar-view.js + js/timetable.js` | Weekly teaching timetable editor, monthly academic calendar, unit pacing & event planner. |
| `more` | ⚙️ **More & Teacher Hub** | `index.html#more` | `js/command-center.js + js/school-app.js` | Teacher Hub (Command Center), Store Settings, Practice Island, Lesson Archive, School Settings, Restore & Daily Backups. |

---

## 3. All `switchView()` Routes in [school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10109-L10168)

| View ID | URL Hash | Line | Render Function / Delegation |
| :--- | :--- | :---: | :--- |
| `dashboard` | `index.html#dashboard` | [L9916](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9916) | `renderTeacherDashboard` |
| `classes` | `index.html#classes` | [L9917](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9917) | `renderClassesView` |
| `classroom-hub` | `index.html#classroom-hub` | [L9918](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9918) | `renderClassDetailView` |
| `class-detail` | `index.html#class-detail` | [L9919](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9919) | `renderClassDetailView` |
| `students` | `index.html#students` | [L9920](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9920) | `renderStudentsView` |
| `curriculum` | `index.html#curriculum` | [L9921](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9921) | `renderCurriculumView` |
| `library` | `index.html#library` | [L9922](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9922) | `renderLibraryView` |
| `assignments` | `index.html#assignments` | [L9923](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9923) | `renderAssignmentsView` |
| `homework` | `index.html#homework` | [L9924](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9924) | `renderHomeworkView` |
| `quizzes` | `index.html#quizzes` | [L9925](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9925) | `renderQuizzesView` |
| `assessments` | `index.html#assessments` | [L9926](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9926) | `renderAssessmentsView` |
| `attendance` | `index.html#attendance` | [L9927](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9927) | `renderAttendanceView` |
| `progress` | `index.html#progress` | [L9928](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9928) | `renderProgressView` |
| `analytics` | `index.html#analytics` | [L9929](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9929) | `renderAnalyticsView` |
| `reports` | `index.html#reports` | [L9930](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9930) | `renderReportsView` |
| `progress-check` | `index.html#progress-check` | [L9931](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9931) | `renderProgressCheckView` |
| `story` | `index.html#story` | [L9932](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9932) | `renderClassStoryView` |
| `messages` | `index.html#messages` | [L9933](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9933) | `renderMessagesView` |
| `portfolios` | `index.html#portfolios` | [L9934](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9934) | `renderPortfoliosView` |
| `health` | `index.html#health` | [L9935](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9935) | `case 'system-health': renderSystemHealthView(container); bre` |
| `system-health` | `index.html#system-health` | [L9936](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9936) | `renderSystemHealthView` |
| `worksheets` | `index.html#worksheets` | [L9937](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9937) | `renderWorksheetsView` |
| `archived` | `index.html#archived` | [L9938](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9938) | `renderArchivedManagerView` |
| `settings` | `index.html#settings` | [L9939](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9939) | `renderSchoolSettingsView` |
| `gamification` | `index.html#gamification` | [L9940](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9940) | `renderGamificationView` |
| `monster` | `index.html#monster` | [L9941](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9941) | `renderMonsterStudentView` |
| `adventure` | `index.html#adventure` | [L9942](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9942) | `renderStudentAdventureView` |
| `tasks` | `index.html#tasks` | [L9943](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9943) | `renderStudentTasksView` |
| `badges` | `index.html#badges` | [L9944](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9944) | `renderStudentBadgesView` |
| `leaderboard` | `index.html#leaderboard` | [L9945](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9945) | `renderLeaderboardView` |
| `calendar` | `index.html#calendar` | [L9946](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9946) | `renderCalendarView` |
| `command` | `index.html#command` | [L9947](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9947) | `renderCommandCenterView` |
| `closet` | `index.html#closet` | [L9948](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9948) | `renderMonsterCloset` |
| `rewards` | `index.html#rewards` | [L9949](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9949) | `renderRewardsHall` |
| `shelf` | `index.html#shelf` | [L9950](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9950) | `renderGameShelf` |
| `classview` | `index.html#classview` | [L9951](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9951) | `renderClassBoardView` |
| `board` | `index.html#board` | [L9952](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9952) | `renderClassBoardView` |
| `store` | `index.html#store` | [L9953](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9953) | `renderClassroomStoreView` |
| `parent-home` | `index.html#parent-home` | [L9954](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9954) | `renderParentHomeView` |
| `parent-progress` | `index.html#parent-progress` | [L9955](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9955) | `renderParentProgressView` |
| `parent-story` | `index.html#parent-story` | [L9956](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9956) | `renderParentStoryView` |
| `parent-messages` | `index.html#parent-messages` | [L9957](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9957) | `renderParentMessagesView` |

---

## 4. All Modals & Overlays in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html) (67 total)

| Modal DOM `#id` | Line | Heading / Purpose |
| :--- | :---: | :--- |
| `#modal-textbook-viewer` | [L351](file:///C:/Users/maysa/Desktop/DV/index.html#L351) | Global Readings 2 — Textbook Page Viewer |
| `#modal-scope-sequence` | [L404](file:///C:/Users/maysa/Desktop/DV/index.html#L404) | Curriculum Scope &amp; Sequence |
| `#modal-attach-game` | [L435](file:///C:/Users/maysa/Desktop/DV/index.html#L435) | 🎮 Connect Game to Lesson |
| `#modal-attach-worksheet` | [L454](file:///C:/Users/maysa/Desktop/DV/index.html#L454) | 📄 Connect Worksheet to Lesson |
| `#modal-curriculum-ai` | [L470](file:///C:/Users/maysa/Desktop/DV/index.html#L470) | AI Curriculum Teacher Assistant |
| `#modal-resource-editor` | [L508](file:///C:/Users/maysa/Desktop/DV/index.html#L508) | Add New Resource |
| `#modal-student-profile` | [L607](file:///C:/Users/maysa/Desktop/DV/index.html#L607) | Add New Student |
| `#modal-student-editor` | [L612](file:///C:/Users/maysa/Desktop/DV/index.html#L612) | Add New Student |
| `#modal-create-assignment` | [L688](file:///C:/Users/maysa/Desktop/DV/index.html#L688) | Create New Assignment |
| `#modal-homework-editor` | [L724](file:///C:/Users/maysa/Desktop/DV/index.html#L724) | Create Homework Quest |
| `#modal-add-class` | [L872](file:///C:/Users/maysa/Desktop/DV/index.html#L872) | Create New Class |
| `#modal-give-xp` | [L921](file:///C:/Users/maysa/Desktop/DV/index.html#L921) | ⭐ Award XP to Student |
| `#modal-quiz-builder` | [L959](file:///C:/Users/maysa/Desktop/DV/index.html#L959) | Create Quiz &amp; Test |
| `#modal-assessment-rubric` | [L1003](file:///C:/Users/maysa/Desktop/DV/index.html#L1003) | 🎯 Teacher Rubric Assessment |
| `#modal-story-post` | [L1069](file:///C:/Users/maysa/Desktop/DV/index.html#L1069) | 📸 Post to Class Story |
| `#modal-avatar-customizer` | [L1106](file:///C:/Users/maysa/Desktop/DV/index.html#L1106) | 🎨 Customize Your Avatar |
| `#modal-worksheet-editor` | [L1132](file:///C:/Users/maysa/Desktop/DV/index.html#L1132) | Add New Worksheet |
| `#modal-quiz-questions-manager` | [L1221](file:///C:/Users/maysa/Desktop/DV/index.html#L1221) | Manage Quiz Questions |
| `#modal-rubric-editor` | [L1280](file:///C:/Users/maysa/Desktop/DV/index.html#L1280) | 🎯 Customize Assessment Rubric |
| `#modal-gamification-editor` | [L1323](file:///C:/Users/maysa/Desktop/DV/index.html#L1323) | 🏆 Add Reward Badge |
| `#modal-report-generator` | [L1373](file:///C:/Users/maysa/Desktop/DV/index.html#L1373) | 📄 Generate Student Report Card |
| `#modal-school-settings` | [L1425](file:///C:/Users/maysa/Desktop/DV/index.html#L1425) | ⚙️ School &amp; Classroom Settings |
| `#modal-quick-points` | [L1494](file:///C:/Users/maysa/Desktop/DV/index.html#L1494) | Award Classroom Points |
| `#modal-create-group` | [L1557](file:///C:/Users/maysa/Desktop/DV/index.html#L1557) | 👥 Create Classroom Group |
| `#modal-random-selector` | [L1593](file:///C:/Users/maysa/Desktop/DV/index.html#L1593) | 🎲 Random Student Picker |
| `#modal-fast-attendance` | [L1637](file:///C:/Users/maysa/Desktop/DV/index.html#L1637) | 📋 Daily Attendance Roll Call |
| `#modal-quick-assessment` | [L1665](file:///C:/Users/maysa/Desktop/DV/index.html#L1665) | 📝 Quick Live Assessment |
| `#modal-quick-evidence` | [L1717](file:///C:/Users/maysa/Desktop/DV/index.html#L1717) | 📄 Quick Worksheet &amp; Evidence Entry |
| `#modal-confirm-action` | [L1843](file:///C:/Users/maysa/Desktop/DV/index.html#L1843) | Confirm Action |
| `#modal-calendar-event-editor` | [L1859](file:///C:/Users/maysa/Desktop/DV/index.html#L1859) | 📅 Add Calendar Event |
| `#modal-portfolio-editor` | [L1925](file:///C:/Users/maysa/Desktop/DV/index.html#L1925) | 🎨 Add Portfolio Artifact |
| `#modal-archived-manager` | [L1978](file:///C:/Users/maysa/Desktop/DV/index.html#L1978) | 🗄️ Archived Items &amp; Restore Center |
| `#modal-new-message-thread` | [L2007](file:///C:/Users/maysa/Desktop/DV/index.html#L2007) | 💬 Start Family Conversation |
| `#modal-move-student` | [L2037](file:///C:/Users/maysa/Desktop/DV/index.html#L2037) | 👥 Move Student to Class |
| `#modal-give-xp-skills` | [L2066](file:///C:/Users/maysa/Desktop/DV/index.html#L2066) | Give feedback to 19 students |
| `#modal-xp-skill-editor` | [L2124](file:///C:/Users/maysa/Desktop/DV/index.html#L2124) | ✨ Create Custom XP Skill |
| `#modal-manage-xp-skills` | [L2174](file:///C:/Users/maysa/Desktop/DV/index.html#L2174) | ⚙️ Classroom Feedback Skills |
| `#modal-remove-xp-confirm` | [L2202](file:///C:/Users/maysa/Desktop/DV/index.html#L2202) | Void XP Transaction |
| `#modal-edit-xp-transaction` | [L2239](file:///C:/Users/maysa/Desktop/DV/index.html#L2239) | ✏️ Edit XP Entry |
| `#modal-edit-student-xp` | [L2271](file:///C:/Users/maysa/Desktop/DV/index.html#L2271) | Edit Student XP |
| `#modal-student-xp-history` | [L2341](file:///C:/Users/maysa/Desktop/DV/index.html#L2341) | XP Ledger &amp; Audit Trail |
| `#modal-progression-level-editor` | [L2363](file:///C:/Users/maysa/Desktop/DV/index.html#L2363) | 👾 Edit Progression Level |
| `#modal-monster-item-editor` | [L2434](file:///C:/Users/maysa/Desktop/DV/index.html#L2434) | 🎨 Edit Monster Cosmetic Item |
| `#modal-avatar-selector` | [L2519](file:///C:/Users/maysa/Desktop/DV/index.html#L2519) | Monster Studio &amp; Customizer |
| `#modal-monster-fullscreen` | [L2648](file:///C:/Users/maysa/Desktop/DV/index.html#L2648) | Classroom Teacher Toolkit |
| `#modal-classroom-toolkit` | [L2658](file:///C:/Users/maysa/Desktop/DV/index.html#L2658) | Classroom Teacher Toolkit |
| `#modal-rewards-manager` | [L2694](file:///C:/Users/maysa/Desktop/DV/index.html#L2694) | Classroom Rewards & Redemption |
| `#modal-big-ideas-editor` | [L2746](file:///C:/Users/maysa/Desktop/DV/index.html#L2746) | Post a Big Idea |
| `#modal-cloud-sync` | [L2793](file:///C:/Users/maysa/Desktop/DV/index.html#L2793) | Supabase Cloud Database |
| `#modal-simon-says` | [L2981](file:///C:/Users/maysa/Desktop/DV/index.html#L2981) | Simon Says: Classroom Live |
| `#modal-worksheet-preview` | [L3036](file:///C:/Users/maysa/Desktop/DV/index.html#L3036) | Worksheet Title |
| `#modal-alice-poster` | [L3063](file:///C:/Users/maysa/Desktop/DV/index.html#L3063) | 📘 Alice in Wonderland: XP Challenges Master Reference |
| `#modal-space-cadet-poster` | [L3081](file:///C:/Users/maysa/Desktop/DV/index.html#L3081) | 🚀 Space Cadet Mission: Master Blueprint &amp; Report Card (A2) |
| `#modal-alice-quest-grader` | [L3100](file:///C:/Users/maysa/Desktop/DV/index.html#L3100) | modal-alice-quest-grader |
| `#modal-homework-grading` | [L3177](file:///C:/Users/maysa/Desktop/DV/index.html#L3177) | Homework Submissions &amp; Grading |
| `#modal-quiz-results` | [L3206](file:///C:/Users/maysa/Desktop/DV/index.html#L3206) | Diagnostic Quiz Results &amp; Overrides |
| `#modal-monster-levelup` | [L3241](file:///C:/Users/maysa/Desktop/DV/index.html#L3241) | MONSTER EVOLUTION! |
| `#modal-monster-hatch` | [L3302](file:///C:/Users/maysa/Desktop/DV/index.html#L3302) | YOUR EGG HAS HATCHED! |
| `#modal-evolution-path` | [L3324](file:///C:/Users/maysa/Desktop/DV/index.html#L3324) | 🗺️ The 7 Evolution Stages of Adventure Academy |
| `#modal-progress-check-runner` | [L3350](file:///C:/Users/maysa/Desktop/DV/index.html#L3350) | English Adventure Progress Check |
| `#modal-pc-celebration` | [L3399](file:///C:/Users/maysa/Desktop/DV/index.html#L3399) | PROGRESS CHECK COMPLETE! |
| `#modal-progress-check-builder` | [L3419](file:///C:/Users/maysa/Desktop/DV/index.html#L3419) | Create English Progress Check |
| `#modal-printable-progress-check` | [L3513](file:///C:/Users/maysa/Desktop/DV/index.html#L3513) | Printable A4 Progress Check |
| `#modal-progress-check-override` | [L3535](file:///C:/Users/maysa/Desktop/DV/index.html#L3535) | Teacher Score Adjustment &amp; Evidence |
| `#modal-student-quest` | [L3607](file:///C:/Users/maysa/Desktop/DV/index.html#L3607) | 🐾 Quest: Animal Habitats Explorer |
| `#modal-quest-completed` | [L3698](file:///C:/Users/maysa/Desktop/DV/index.html#L3698) | QUEST COMPLETED! |
| `#edit-student-xp-modal` | [L4156](file:///C:/Users/maysa/Desktop/DV/index.html#L4156) | Student Name |

---

## 5. Classroom Toolkit Modal Tabs (`#modal-classroom-toolkit`)

| Tab DOM `#id` | Line | Label | Trigger |
| :--- | :---: | :--- | :--- |
| `#tab-tool-timer` | [L2671](file:///C:/Users/maysa/Desktop/DV/index.html#L2671) | ⏱️ Timer | `switchToolkitTool(` |
| `#tab-tool-random` | [L2672](file:///C:/Users/maysa/Desktop/DV/index.html#L2672) | 🎲 Random Picker | `switchToolkitTool(` |
| `#tab-tool-groups` | [L2673](file:///C:/Users/maysa/Desktop/DV/index.html#L2673) | 👥 Group Maker | `switchToolkitTool(` |
| `#tab-tool-noise` | [L2674](file:///C:/Users/maysa/Desktop/DV/index.html#L2674) | 🔊 Noise Meter | `switchToolkitTool(` |
| `#tab-tool-dice` | [L2675](file:///C:/Users/maysa/Desktop/DV/index.html#L2675) | 🎲 Dice Roller | `switchToolkitTool(` |
| `#tab-tool-spinner` | [L2676](file:///C:/Users/maysa/Desktop/DV/index.html#L2676) | 🎡 Spinner Wheel | `switchToolkitTool(` |
| `#tab-tool-instructions` | [L2677](file:///C:/Users/maysa/Desktop/DV/index.html#L2677) | 📝 Smartboard Note | `switchToolkitTool(` |
| `#tab-tool-simon` | [L2678](file:///C:/Users/maysa/Desktop/DV/index.html#L2678) | 🗣️ Simon Says | `switchToolkitTool(` |
| `#tab-tool-bamboozle` | [L2679](file:///C:/Users/maysa/Desktop/DV/index.html#L2679) | 🎲 Bamboozle | `switchToolkitTool(` |
| `#tab-tool-ideas` | [L2680](file:///C:/Users/maysa/Desktop/DV/index.html#L2680) | 💡 Good Ideas Lab | `switchToolkitTool(` |
| `#tab-tool-brain` | [L2681](file:///C:/Users/maysa/Desktop/DV/index.html#L2681) | 🧠 Brain Hackers | `switchToolkitTool(` |
| `#tab-tool-sounds` | [L2682](file:///C:/Users/maysa/Desktop/DV/index.html#L2682) | 🎵 Soundboard | `switchToolkitTool(` |
| `#tab-tool-voice` | [L2683](file:///C:/Users/maysa/Desktop/DV/index.html#L2683) | 🎙️ Voice Changer | `switchToolkitTool(` |

---

## 6. Stylesheet Load Order in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L24-L31)

| Order | Stylesheet | `?v=` | Index Line |
| :---: | :--- | :---: | :---: |
| 1 | [css/school-platform.css](file:///C:/Users/maysa/Desktop/DV/css/school-platform.css) | `20261213a` | [L24](file:///C:/Users/maysa/Desktop/DV/index.html#L24) |
| 2 | [css/eaa-theme.css](file:///C:/Users/maysa/Desktop/DV/css/eaa-theme.css) | `20261209hd1` | [L25](file:///C:/Users/maysa/Desktop/DV/index.html#L25) |
| 3 | [css/style.css](file:///C:/Users/maysa/Desktop/DV/css/style.css) | `20261209hd1` | [L26](file:///C:/Users/maysa/Desktop/DV/index.html#L26) |
| 4 | [css/ui-polish.css](file:///C:/Users/maysa/Desktop/DV/css/ui-polish.css) | `20261209hd1` | [L27](file:///C:/Users/maysa/Desktop/DV/index.html#L27) |
| 5 | [css/glass-theme.css](file:///C:/Users/maysa/Desktop/DV/css/glass-theme.css) | `20261209hd1` | [L28](file:///C:/Users/maysa/Desktop/DV/index.html#L28) |
| 6 | [css/class-mode.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode.css) | `20261209hd1` | [L29](file:///C:/Users/maysa/Desktop/DV/index.html#L29) |
| 7 | [css/class-mode-pages.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode-pages.css) | `20261209hd1` | [L30](file:///C:/Users/maysa/Desktop/DV/index.html#L30) |
| 8 | [css/tines-theme.css](file:///C:/Users/maysa/Desktop/DV/css/tines-theme.css) | `20261209hd1` | [L31](file:///C:/Users/maysa/Desktop/DV/index.html#L31) |
| 9 | [css/lantern-platform.css](file:///C:/Users/maysa/Desktop/DV/css/lantern-platform.css) | `20261209hd1` | [L32](file:///C:/Users/maysa/Desktop/DV/index.html#L32) |

---

## 7. Exact Script Load Order in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L4395-L4424) (72 scripts)

| # | Script | `?v=` | Index Line |
| :---: | :--- | :---: | :---: |
| 1 | [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | `20261212_1527` | [L2891](file:///C:/Users/maysa/Desktop/DV/index.html#L2891) |
| 2 | [js/offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | `2` | [L2894](file:///C:/Users/maysa/Desktop/DV/index.html#L2894) |
| 3 | `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2` | `—` | [L2895](file:///C:/Users/maysa/Desktop/DV/index.html#L2895) |
| 4 | [js/supabase-config.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-config.js) | `2.5` | [L2896](file:///C:/Users/maysa/Desktop/DV/index.html#L2896) |
| 5 | [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | `20261209egress1` | [L2897](file:///C:/Users/maysa/Desktop/DV/index.html#L2897) |
| 6 | [js/teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) | `2.2` | [L2898](file:///C:/Users/maysa/Desktop/DV/index.html#L2898) |
| 7 | [js/school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | `20261209egress1` | [L2901](file:///C:/Users/maysa/Desktop/DV/index.html#L2901) |
| 8 | [js/homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | `3.1` | [L2904](file:///C:/Users/maysa/Desktop/DV/index.html#L2904) |
| 9 | [js/evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | `1` | [L2907](file:///C:/Users/maysa/Desktop/DV/index.html#L2907) |
| 10 | [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | `20261125a` | [L2908](file:///C:/Users/maysa/Desktop/DV/index.html#L2908) |
| 11 | [js/island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | `2` | [L2909](file:///C:/Users/maysa/Desktop/DV/index.html#L2909) |
| 12 | [js/monster-costumes.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes.js) | `5` | [L2910](file:///C:/Users/maysa/Desktop/DV/index.html#L2910) |
| 13 | [js/monster-costumes2.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes2.js) | `3` | [L2911](file:///C:/Users/maysa/Desktop/DV/index.html#L2911) |
| 14 | [js/monster-costumes3.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes3.js) | `2` | [L2912](file:///C:/Users/maysa/Desktop/DV/index.html#L2912) |
| 15 | [js/monster-costumes4.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes4.js) | `1` | [L2913](file:///C:/Users/maysa/Desktop/DV/index.html#L2913) |
| 16 | [js/monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | `20261124a` | [L2914](file:///C:/Users/maysa/Desktop/DV/index.html#L2914) |
| 17 | [js/classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | `20261206s2final` | [L2915](file:///C:/Users/maysa/Desktop/DV/index.html#L2915) |
| 18 | [js/no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | `2` | [L2916](file:///C:/Users/maysa/Desktop/DV/index.html#L2916) |
| 19 | [js/pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | `20261206s2final` | [L2917](file:///C:/Users/maysa/Desktop/DV/index.html#L2917) |
| 20 | [js/season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | `20261211hw4` | [L2918](file:///C:/Users/maysa/Desktop/DV/index.html#L2918) |
| 21 | [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | `20261208p1` | [L2919](file:///C:/Users/maysa/Desktop/DV/index.html#L2919) |
| 22 | [js/retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | `3` | [L2920](file:///C:/Users/maysa/Desktop/DV/index.html#L2920) |
| 23 | [js/timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | `20261212_1527` | [L2921](file:///C:/Users/maysa/Desktop/DV/index.html#L2921) |
| 24 | [js/unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | `ti101` | [L2922](file:///C:/Users/maysa/Desktop/DV/index.html#L2922) |
| 25 | [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | `20261210s39a` | [L2923](file:///C:/Users/maysa/Desktop/DV/index.html#L2923) |
| 26 | [js/revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | `1` | [L2924](file:///C:/Users/maysa/Desktop/DV/index.html#L2924) |
| 27 | [js/class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | `2` | [L2925](file:///C:/Users/maysa/Desktop/DV/index.html#L2925) |
| 28 | [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | `20261207p` | [L2926](file:///C:/Users/maysa/Desktop/DV/index.html#L2926) |
| 29 | [js/voice-fx.js](file:///C:/Users/maysa/Desktop/DV/js/voice-fx.js) | `5` | [L2927](file:///C:/Users/maysa/Desktop/DV/index.html#L2927) |
| 30 | [js/library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | `20261125c` | [L2928](file:///C:/Users/maysa/Desktop/DV/index.html#L2928) |
| 31 | [js/board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | `20261208cb2` | [L2929](file:///C:/Users/maysa/Desktop/DV/index.html#L2929) |
| 32 | [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | `20261208cb2` | [L2930](file:///C:/Users/maysa/Desktop/DV/index.html#L2930) |
| 33 | [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | `20261208wk1` | [L2931](file:///C:/Users/maysa/Desktop/DV/index.html#L2931) |
| 34 | [js/weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | `1` | [L2932](file:///C:/Users/maysa/Desktop/DV/index.html#L2932) |
| 35 | [js/class-view.js](file:///C:/Users/maysa/Desktop/DV/js/class-view.js) | `14` | [L2933](file:///C:/Users/maysa/Desktop/DV/index.html#L2933) |
| 36 | [js/class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | `20261129nm` | [L2934](file:///C:/Users/maysa/Desktop/DV/index.html#L2934) |
| 37 | [js/monster-closet.js](file:///C:/Users/maysa/Desktop/DV/js/monster-closet.js) | `6` | [L2935](file:///C:/Users/maysa/Desktop/DV/index.html#L2935) |
| 38 | [js/class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | `20261207p` | [L2936](file:///C:/Users/maysa/Desktop/DV/index.html#L2936) |
| 39 | [js/private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | `2` | [L2937](file:///C:/Users/maysa/Desktop/DV/index.html#L2937) |
| 40 | [js/birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | `20261129nm` | [L2938](file:///C:/Users/maysa/Desktop/DV/index.html#L2938) |
| 41 | [js/academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | `3.1` | [L2941](file:///C:/Users/maysa/Desktop/DV/index.html#L2941) |
| 42 | [js/monster-outfits.js](file:///C:/Users/maysa/Desktop/DV/js/monster-outfits.js) | `3` | [L2943](file:///C:/Users/maysa/Desktop/DV/index.html#L2943) |
| 43 | [js/monster-renderer.js](file:///C:/Users/maysa/Desktop/DV/js/monster-renderer.js) | `4.17` | [L2944](file:///C:/Users/maysa/Desktop/DV/index.html#L2944) |
| 44 | [js/monster-anchors.js](file:///C:/Users/maysa/Desktop/DV/js/monster-anchors.js) | `2.1` | [L2945](file:///C:/Users/maysa/Desktop/DV/index.html#L2945) |
| 45 | [js/monster-dressup.js](file:///C:/Users/maysa/Desktop/DV/js/monster-dressup.js) | `9` | [L2946](file:///C:/Users/maysa/Desktop/DV/index.html#L2946) |
| 46 | [js/progress-check.js](file:///C:/Users/maysa/Desktop/DV/js/progress-check.js) | `3.0` | [L2947](file:///C:/Users/maysa/Desktop/DV/index.html#L2947) |
| 47 | [js/gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | `3.4` | [L2948](file:///C:/Users/maysa/Desktop/DV/index.html#L2948) |
| 48 | [js/mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | `1.4` | [L2949](file:///C:/Users/maysa/Desktop/DV/index.html#L2949) |
| 49 | [js/mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | `20261124b` | [L2950](file:///C:/Users/maysa/Desktop/DV/index.html#L2950) |
| 50 | [js/library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | `3.1.3` | [L2952](file:///C:/Users/maysa/Desktop/DV/index.html#L2952) |
| 51 | [js/library-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/library-shelf.js) | `20261207p` | [L2953](file:///C:/Users/maysa/Desktop/DV/index.html#L2953) |
| 52 | [js/theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | `2.0` | [L2955](file:///C:/Users/maysa/Desktop/DV/index.html#L2955) |
| 53 | [js/all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | `2.0` | [L2956](file:///C:/Users/maysa/Desktop/DV/index.html#L2956) |
| 54 | [js/all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | `1.0` | [L2957](file:///C:/Users/maysa/Desktop/DV/index.html#L2957) |
| 55 | [js/sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | `20261125c` | [L2958](file:///C:/Users/maysa/Desktop/DV/index.html#L2958) |
| 56 | [js/worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | `4` | [L2959](file:///C:/Users/maysa/Desktop/DV/index.html#L2959) |
| 57 | [js/quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | `20261129nm` | [L2960](file:///C:/Users/maysa/Desktop/DV/index.html#L2960) |
| 58 | [js/quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | `5` | [L2961](file:///C:/Users/maysa/Desktop/DV/index.html#L2961) |
| 59 | [js/parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | `21` | [L2962](file:///C:/Users/maysa/Desktop/DV/index.html#L2962) |
| 60 | [js/season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | `20261206a` | [L2963](file:///C:/Users/maysa/Desktop/DV/index.html#L2963) |
| 61 | [js/daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | `1` | [L2964](file:///C:/Users/maysa/Desktop/DV/index.html#L2964) |
| 62 | [js/pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | `10` | [L2965](file:///C:/Users/maysa/Desktop/DV/index.html#L2965) |
| 63 | [js/pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | `20261129nm` | [L2966](file:///C:/Users/maysa/Desktop/DV/index.html#L2966) |
| 64 | [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | `20261213b` | [L2967](file:///C:/Users/maysa/Desktop/DV/index.html#L2967) |
| 65 | [js/island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | `20261210hd3` | [L2968](file:///C:/Users/maysa/Desktop/DV/index.html#L2968) |
| 66 | [js/daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | `1` | [L2969](file:///C:/Users/maysa/Desktop/DV/index.html#L2969) |
| 67 | [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | `20261212_1453` | [L2970](file:///C:/Users/maysa/Desktop/DV/index.html#L2970) |
| 68 | [js/games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | `1` | [L2971](file:///C:/Users/maysa/Desktop/DV/index.html#L2971) |
| 69 | [js/milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | `13` | [L2972](file:///C:/Users/maysa/Desktop/DV/index.html#L2972) |
| 70 | [js/simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | `4.1` | [L2973](file:///C:/Users/maysa/Desktop/DV/index.html#L2973) |
| 71 | [js/classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | `2` | [L2974](file:///C:/Users/maysa/Desktop/DV/index.html#L2974) |
| 72 | [js/quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | `1.2` | [L2975](file:///C:/Users/maysa/Desktop/DV/index.html#L2975) |
