# 01 — Platform Screens, DOM, Modals & Load Order

> Back to [SITE_MAP.md](file:///C:/Users/maysa/Desktop/DV/SITE_MAP.md)

---

## 1. Standalone HTML Entry Points

| Entry Page | Size / Lines | Purpose |
| :--- | :---: | :--- |
| [index.html](file:///C:/Users/maysa/Desktop/DV/index.html) | 269.3 KB (4135L) | Main School Platform SPA Host (Class Island, Teacher Hub, Class Mode) |
| [island/lantern.html](file:///C:/Users/maysa/Desktop/DV/island/lantern.html) | 19.8 KB (337L) | Lantern Island Pupil Homework World (Grade 3 & Grade 4) |
| [site-map/index.html](file:///C:/Users/maysa/Desktop/DV/site-map/index.html) | 6.8 KB (149L) | Interactive Visual Site Map & Developer Explorer (Read-Only) |
| [game-maker/index.html](file:///C:/Users/maysa/Desktop/DV/game-maker/index.html) | 3.9 KB (74L) | Game Maker 2.0 Arcade Host (3 Modes + 112 Question Sets) |
| [island/index.html](file:///C:/Users/maysa/Desktop/DV/island/index.html) | 10.8 KB (190L) | Island Entry & Legacy Redirect |
| [island/teacher.html](file:///C:/Users/maysa/Desktop/DV/island/teacher.html) | 14.2 KB (330L) | Island Teacher Live Progress Wall |
| [passport/index.html](file:///C:/Users/maysa/Desktop/DV/passport/index.html) | 1.6 KB (38L) | My Passport Student Booklets & Class Gallery |
| [home-view/index.html](file:///C:/Users/maysa/Desktop/DV/home-view/index.html) | 6.8 KB (221L) | Family & Student Home Study Hub |
| [smart-board/index.html](file:///C:/Users/maysa/Desktop/DV/smart-board/index.html) | 14.6 KB (220L) | AI Classroom Smart Board |
| [magic-book/index.html](file:///C:/Users/maysa/Desktop/DV/magic-book/index.html) | 4.3 KB (95L) | The Magic Book Interactive Unit 5 Textbook Reader |
| [pharaoh-living-book.html](file:///C:/Users/maysa/Desktop/DV/pharaoh-living-book.html) | 116.8 KB (2680L) | The Pharaoh's Kingdom 3D Living Pop-Up Book (Grade 3 Egypt) |
| [404.html](file:///C:/Users/maysa/Desktop/DV/404.html) | 27.2 KB (382L) | GitHub Pages Deep-Link Router & Detective Navigation Hub |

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
| `dashboard` | `index.html#dashboard` | [L9960](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9960) | `renderTeacherDashboard` |
| `classes` | `index.html#classes` | [L9961](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9961) | `renderClassesView` |
| `classroom-hub` | `index.html#classroom-hub` | [L9962](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9962) | `renderClassDetailView` |
| `class-detail` | `index.html#class-detail` | [L9963](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9963) | `renderClassDetailView` |
| `students` | `index.html#students` | [L9964](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9964) | `renderStudentsView` |
| `curriculum` | `index.html#curriculum` | [L9965](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9965) | `renderCurriculumView` |
| `library` | `index.html#library` | [L9966](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9966) | `renderLibraryView` |
| `assignments` | `index.html#assignments` | [L9967](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9967) | `renderAssignmentsView` |
| `homework` | `index.html#homework` | [L9968](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9968) | `renderHomeworkView` |
| `quizzes` | `index.html#quizzes` | [L9969](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9969) | `renderQuizzesView` |
| `assessments` | `index.html#assessments` | [L9970](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9970) | `renderAssessmentsView` |
| `attendance` | `index.html#attendance` | [L9971](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9971) | `renderAttendanceView` |
| `progress` | `index.html#progress` | [L9972](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9972) | `renderProgressView` |
| `analytics` | `index.html#analytics` | [L9973](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9973) | `renderAnalyticsView` |
| `reports` | `index.html#reports` | [L9974](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9974) | `renderReportsView` |
| `progress-check` | `index.html#progress-check` | [L9975](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9975) | `renderProgressCheckView` |
| `story` | `index.html#story` | [L9976](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9976) | `renderClassStoryView` |
| `messages` | `index.html#messages` | [L9977](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9977) | `renderMessagesView` |
| `portfolios` | `index.html#portfolios` | [L9978](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9978) | `renderPortfoliosView` |
| `health` | `index.html#health` | [L9979](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9979) | `case 'system-health': renderSystemHealthView(container); bre` |
| `system-health` | `index.html#system-health` | [L9980](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9980) | `renderSystemHealthView` |
| `worksheets` | `index.html#worksheets` | [L9981](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9981) | `renderWorksheetsView` |
| `archived` | `index.html#archived` | [L9982](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9982) | `renderArchivedManagerView` |
| `settings` | `index.html#settings` | [L9983](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9983) | `renderSchoolSettingsView` |
| `gamification` | `index.html#gamification` | [L9984](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9984) | `renderGamificationView` |
| `monster` | `index.html#monster` | [L9985](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9985) | `renderMonsterStudentView` |
| `adventure` | `index.html#adventure` | [L9986](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9986) | `renderStudentAdventureView` |
| `tasks` | `index.html#tasks` | [L9987](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9987) | `renderStudentTasksView` |
| `badges` | `index.html#badges` | [L9988](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9988) | `renderStudentBadgesView` |
| `leaderboard` | `index.html#leaderboard` | [L9989](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9989) | `renderLeaderboardView` |
| `calendar` | `index.html#calendar` | [L9990](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9990) | `renderCalendarView` |
| `command` | `index.html#command` | [L9991](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9991) | `renderCommandCenterView` |
| `closet` | `index.html#closet` | [L9992](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9992) | `renderMonsterCloset` |
| `rewards` | `index.html#rewards` | [L9993](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9993) | `renderRewardsHall` |
| `shelf` | `index.html#shelf` | [L9994](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9994) | `renderGameShelf` |
| `classview` | `index.html#classview` | [L9995](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9995) | `renderClassBoardView` |
| `board` | `index.html#board` | [L9996](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9996) | `renderClassBoardView` |
| `store-pupil` | `index.html#store-pupil` | [L9997](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9997) | `case 'store': if (window.renderClassroomStoreView) window.re` |
| `store` | `index.html#store` | [L9998](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9998) | `renderClassroomStoreView` |
| `parent-home` | `index.html#parent-home` | [L9999](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L9999) | `renderParentHomeView` |
| `parent-progress` | `index.html#parent-progress` | [L10000](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10000) | `renderParentProgressView` |
| `parent-story` | `index.html#parent-story` | [L10001](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10001) | `renderParentStoryView` |
| `parent-messages` | `index.html#parent-messages` | [L10002](file:///C:/Users/maysa/Desktop/DV/js/school-app.js#L10002) | `renderParentMessagesView` |

---

## 4. All Modals & Overlays in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html) (65 total)

| Modal DOM `#id` | Line | Heading / Purpose |
| :--- | :---: | :--- |
| `#modal-textbook-viewer` | [L351](file:///C:/Users/maysa/Desktop/DV/index.html#L351) | Global Readings 2 — Textbook Page Viewer |
| `#modal-scope-sequence` | [L404](file:///C:/Users/maysa/Desktop/DV/index.html#L404) | Curriculum Scope &amp; Sequence |
| `#modal-attach-game` | [L435](file:///C:/Users/maysa/Desktop/DV/index.html#L435) | 🎮 Connect Game to Lesson |
| `#modal-attach-worksheet` | [L454](file:///C:/Users/maysa/Desktop/DV/index.html#L454) | 📄 Connect Worksheet to Lesson |
| `#modal-resource-editor` | [L470](file:///C:/Users/maysa/Desktop/DV/index.html#L470) | Add New Resource |
| `#modal-student-profile` | [L569](file:///C:/Users/maysa/Desktop/DV/index.html#L569) | Add New Student |
| `#modal-student-editor` | [L574](file:///C:/Users/maysa/Desktop/DV/index.html#L574) | Add New Student |
| `#modal-create-assignment` | [L650](file:///C:/Users/maysa/Desktop/DV/index.html#L650) | Create New Assignment |
| `#modal-homework-editor` | [L686](file:///C:/Users/maysa/Desktop/DV/index.html#L686) | Create Homework Quest |
| `#modal-add-class` | [L834](file:///C:/Users/maysa/Desktop/DV/index.html#L834) | Create New Class |
| `#modal-give-xp` | [L883](file:///C:/Users/maysa/Desktop/DV/index.html#L883) | ⭐ Award XP to Student |
| `#modal-quiz-builder` | [L921](file:///C:/Users/maysa/Desktop/DV/index.html#L921) | Create Quiz &amp; Test |
| `#modal-assessment-rubric` | [L965](file:///C:/Users/maysa/Desktop/DV/index.html#L965) | 🎯 Teacher Rubric Assessment |
| `#modal-story-post` | [L1031](file:///C:/Users/maysa/Desktop/DV/index.html#L1031) | 📸 Post to Class Story |
| `#modal-avatar-customizer` | [L1068](file:///C:/Users/maysa/Desktop/DV/index.html#L1068) | 🎨 Customize Your Avatar |
| `#modal-worksheet-editor` | [L1094](file:///C:/Users/maysa/Desktop/DV/index.html#L1094) | Add New Worksheet |
| `#modal-quiz-questions-manager` | [L1183](file:///C:/Users/maysa/Desktop/DV/index.html#L1183) | Manage Quiz Questions |
| `#modal-rubric-editor` | [L1242](file:///C:/Users/maysa/Desktop/DV/index.html#L1242) | 🎯 Customize Assessment Rubric |
| `#modal-gamification-editor` | [L1285](file:///C:/Users/maysa/Desktop/DV/index.html#L1285) | 🏆 Add Reward Badge |
| `#modal-report-generator` | [L1335](file:///C:/Users/maysa/Desktop/DV/index.html#L1335) | 📄 Generate Student Report Card |
| `#modal-school-settings` | [L1387](file:///C:/Users/maysa/Desktop/DV/index.html#L1387) | ⚙️ School &amp; Classroom Settings |
| `#modal-quick-points` | [L1456](file:///C:/Users/maysa/Desktop/DV/index.html#L1456) | Award Classroom Points |
| `#modal-create-group` | [L1519](file:///C:/Users/maysa/Desktop/DV/index.html#L1519) | 👥 Create Classroom Group |
| `#modal-random-selector` | [L1555](file:///C:/Users/maysa/Desktop/DV/index.html#L1555) | 🎲 Random Student Picker |
| `#modal-fast-attendance` | [L1599](file:///C:/Users/maysa/Desktop/DV/index.html#L1599) | 📋 Daily Attendance Roll Call |
| `#modal-quick-assessment` | [L1627](file:///C:/Users/maysa/Desktop/DV/index.html#L1627) | 📝 Quick Live Assessment |
| `#modal-quick-evidence` | [L1679](file:///C:/Users/maysa/Desktop/DV/index.html#L1679) | 📄 Quick Worksheet &amp; Evidence Entry |
| `#modal-confirm-action` | [L1805](file:///C:/Users/maysa/Desktop/DV/index.html#L1805) | Confirm Action |
| `#modal-calendar-event-editor` | [L1821](file:///C:/Users/maysa/Desktop/DV/index.html#L1821) | 📅 Add Calendar Event |
| `#modal-portfolio-editor` | [L1887](file:///C:/Users/maysa/Desktop/DV/index.html#L1887) | 🎨 Add Portfolio Artifact |
| `#modal-archived-manager` | [L1940](file:///C:/Users/maysa/Desktop/DV/index.html#L1940) | 🗄️ Archived Items &amp; Restore Center |
| `#modal-new-message-thread` | [L1969](file:///C:/Users/maysa/Desktop/DV/index.html#L1969) | 💬 Start Family Conversation |
| `#modal-move-student` | [L1999](file:///C:/Users/maysa/Desktop/DV/index.html#L1999) | 👥 Move Student to Class |
| `#modal-give-xp-skills` | [L2028](file:///C:/Users/maysa/Desktop/DV/index.html#L2028) | Give feedback to 19 students |
| `#modal-xp-skill-editor` | [L2086](file:///C:/Users/maysa/Desktop/DV/index.html#L2086) | ✨ Create Custom XP Skill |
| `#modal-manage-xp-skills` | [L2136](file:///C:/Users/maysa/Desktop/DV/index.html#L2136) | ⚙️ Classroom Feedback Skills |
| `#modal-remove-xp-confirm` | [L2164](file:///C:/Users/maysa/Desktop/DV/index.html#L2164) | Void XP Transaction |
| `#modal-edit-xp-transaction` | [L2201](file:///C:/Users/maysa/Desktop/DV/index.html#L2201) | ✏️ Edit XP Entry |
| `#modal-edit-student-xp` | [L2233](file:///C:/Users/maysa/Desktop/DV/index.html#L2233) | Edit Student XP |
| `#modal-student-xp-history` | [L2303](file:///C:/Users/maysa/Desktop/DV/index.html#L2303) | XP Ledger &amp; Audit Trail |
| `#modal-progression-level-editor` | [L2325](file:///C:/Users/maysa/Desktop/DV/index.html#L2325) | 👾 Edit Progression Level |
| `#modal-monster-item-editor` | [L2396](file:///C:/Users/maysa/Desktop/DV/index.html#L2396) | 🎨 Edit Monster Cosmetic Item |
| `#modal-avatar-selector` | [L2481](file:///C:/Users/maysa/Desktop/DV/index.html#L2481) | Monster Studio &amp; Customizer |
| `#modal-monster-fullscreen` | [L2610](file:///C:/Users/maysa/Desktop/DV/index.html#L2610) | Classroom Teacher Toolkit |
| `#modal-classroom-toolkit` | [L2620](file:///C:/Users/maysa/Desktop/DV/index.html#L2620) | Classroom Teacher Toolkit |
| `#modal-rewards-manager` | [L2656](file:///C:/Users/maysa/Desktop/DV/index.html#L2656) | Classroom Rewards & Redemption |
| `#modal-big-ideas-editor` | [L2708](file:///C:/Users/maysa/Desktop/DV/index.html#L2708) | Post a Big Idea |
| `#modal-cloud-sync` | [L2755](file:///C:/Users/maysa/Desktop/DV/index.html#L2755) | Supabase Cloud Database |
| `#modal-simon-says` | [L2853](file:///C:/Users/maysa/Desktop/DV/index.html#L2853) | Simon Says: Classroom Live |
| `#modal-worksheet-preview` | [L2908](file:///C:/Users/maysa/Desktop/DV/index.html#L2908) | Worksheet Title |
| `#modal-alice-poster` | [L2935](file:///C:/Users/maysa/Desktop/DV/index.html#L2935) | 📘 Alice in Wonderland: XP Challenges Master Reference |
| `#modal-space-cadet-poster` | [L2953](file:///C:/Users/maysa/Desktop/DV/index.html#L2953) | 🚀 Space Cadet Mission: Master Blueprint &amp; Report Card (A2) |
| `#modal-homework-grading` | [L2972](file:///C:/Users/maysa/Desktop/DV/index.html#L2972) | Homework Submissions &amp; Grading |
| `#modal-quiz-results` | [L3000](file:///C:/Users/maysa/Desktop/DV/index.html#L3000) | Diagnostic Quiz Results &amp; Overrides |
| `#modal-monster-levelup` | [L3035](file:///C:/Users/maysa/Desktop/DV/index.html#L3035) | LEVEL UP! |
| `#modal-monster-hatch` | [L3094](file:///C:/Users/maysa/Desktop/DV/index.html#L3094) | YOUR EGG HAS HATCHED! |
| `#modal-evolution-path` | [L3116](file:///C:/Users/maysa/Desktop/DV/index.html#L3116) | 🗺️ The 7 Evolution Stages of Adventure Academy |
| `#modal-progress-check-runner` | [L3142](file:///C:/Users/maysa/Desktop/DV/index.html#L3142) | English Adventure Progress Check |
| `#modal-pc-celebration` | [L3191](file:///C:/Users/maysa/Desktop/DV/index.html#L3191) | PROGRESS CHECK COMPLETE! |
| `#modal-progress-check-builder` | [L3211](file:///C:/Users/maysa/Desktop/DV/index.html#L3211) | Create English Progress Check |
| `#modal-printable-progress-check` | [L3305](file:///C:/Users/maysa/Desktop/DV/index.html#L3305) | Printable A4 Progress Check |
| `#modal-progress-check-override` | [L3327](file:///C:/Users/maysa/Desktop/DV/index.html#L3327) | Teacher Score Adjustment &amp; Evidence |
| `#modal-student-quest` | [L3399](file:///C:/Users/maysa/Desktop/DV/index.html#L3399) | 🐾 Quest: Animal Habitats Explorer |
| `#modal-quest-completed` | [L3490](file:///C:/Users/maysa/Desktop/DV/index.html#L3490) | QUEST COMPLETED! |
| `#edit-student-xp-modal` | [L3948](file:///C:/Users/maysa/Desktop/DV/index.html#L3948) | Student Name |

---

## 5. Classroom Toolkit Modal Tabs (`#modal-classroom-toolkit`)

| Tab DOM `#id` | Line | Label | Trigger |
| :--- | :---: | :--- | :--- |
| `#tab-tool-timer` | [L2633](file:///C:/Users/maysa/Desktop/DV/index.html#L2633) | ⏱️ Timer | `switchToolkitTool(` |
| `#tab-tool-random` | [L2634](file:///C:/Users/maysa/Desktop/DV/index.html#L2634) | 🎲 Random Picker | `switchToolkitTool(` |
| `#tab-tool-groups` | [L2635](file:///C:/Users/maysa/Desktop/DV/index.html#L2635) | 👥 Group Maker | `switchToolkitTool(` |
| `#tab-tool-noise` | [L2636](file:///C:/Users/maysa/Desktop/DV/index.html#L2636) | 🔊 Noise Meter | `switchToolkitTool(` |
| `#tab-tool-dice` | [L2637](file:///C:/Users/maysa/Desktop/DV/index.html#L2637) | 🎲 Dice Roller | `switchToolkitTool(` |
| `#tab-tool-spinner` | [L2638](file:///C:/Users/maysa/Desktop/DV/index.html#L2638) | 🎡 Spinner Wheel | `switchToolkitTool(` |
| `#tab-tool-instructions` | [L2639](file:///C:/Users/maysa/Desktop/DV/index.html#L2639) | 📝 Smartboard Note | `switchToolkitTool(` |
| `#tab-tool-simon` | [L2640](file:///C:/Users/maysa/Desktop/DV/index.html#L2640) | 🗣️ Simon Says | `switchToolkitTool(` |
| `#tab-tool-bamboozle` | [L2641](file:///C:/Users/maysa/Desktop/DV/index.html#L2641) | 🎲 Bamboozle | `switchToolkitTool(` |
| `#tab-tool-ideas` | [L2642](file:///C:/Users/maysa/Desktop/DV/index.html#L2642) | 💡 Good Ideas Lab | `switchToolkitTool(` |
| `#tab-tool-brain` | [L2643](file:///C:/Users/maysa/Desktop/DV/index.html#L2643) | 🧠 Brain Hackers | `switchToolkitTool(` |
| `#tab-tool-sounds` | [L2644](file:///C:/Users/maysa/Desktop/DV/index.html#L2644) | 🎵 Soundboard | `switchToolkitTool(` |
| `#tab-tool-voice` | [L2645](file:///C:/Users/maysa/Desktop/DV/index.html#L2645) | 🎙️ Voice Changer | `switchToolkitTool(` |

---

## 6. Stylesheet Load Order in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L24-L31)

| Order | Stylesheet | `?v=` | Index Line |
| :---: | :--- | :---: | :---: |
| 1 | [css/school-platform.css](file:///C:/Users/maysa/Desktop/DV/css/school-platform.css) | `20261216audit1` | [L24](file:///C:/Users/maysa/Desktop/DV/index.html#L24) |
| 2 | [css/eaa-theme.css](file:///C:/Users/maysa/Desktop/DV/css/eaa-theme.css) | `20261216audit1` | [L25](file:///C:/Users/maysa/Desktop/DV/index.html#L25) |
| 3 | [css/style.css](file:///C:/Users/maysa/Desktop/DV/css/style.css) | `20261216audit1` | [L26](file:///C:/Users/maysa/Desktop/DV/index.html#L26) |
| 4 | [css/ui-polish.css](file:///C:/Users/maysa/Desktop/DV/css/ui-polish.css) | `20261216audit1` | [L27](file:///C:/Users/maysa/Desktop/DV/index.html#L27) |
| 5 | [css/class-mode.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode.css) | `20261216audit1` | [L28](file:///C:/Users/maysa/Desktop/DV/index.html#L28) |
| 6 | [css/class-mode-pages.css](file:///C:/Users/maysa/Desktop/DV/css/class-mode-pages.css) | `20261216audit1` | [L29](file:///C:/Users/maysa/Desktop/DV/index.html#L29) |
| 7 | [css/tines-theme.css](file:///C:/Users/maysa/Desktop/DV/css/tines-theme.css) | `20261216audit1` | [L30](file:///C:/Users/maysa/Desktop/DV/index.html#L30) |
| 8 | [css/lantern-platform.css](file:///C:/Users/maysa/Desktop/DV/css/lantern-platform.css) | `20261231s` | [L31](file:///C:/Users/maysa/Desktop/DV/index.html#L31) |

---

## 7. Exact Script Load Order in [index.html](file:///C:/Users/maysa/Desktop/DV/index.html#L4395-L4424) (82 scripts)

| # | Script | `?v=` | Index Line |
| :---: | :--- | :---: | :---: |
| 1 | [js/games-data.js](file:///C:/Users/maysa/Desktop/DV/js/games-data.js) | `20261229d1` | [L4036](file:///C:/Users/maysa/Desktop/DV/index.html#L4036) |
| 2 | [js/catalog-index.js](file:///C:/Users/maysa/Desktop/DV/js/catalog-index.js) | `20261231a` | [L4037](file:///C:/Users/maysa/Desktop/DV/index.html#L4037) |
| 3 | [js/offline.js](file:///C:/Users/maysa/Desktop/DV/js/offline.js) | `20261216audit1` | [L4040](file:///C:/Users/maysa/Desktop/DV/index.html#L4040) |
| 4 | [js/xp-ledger.js](file:///C:/Users/maysa/Desktop/DV/js/xp-ledger.js) | `20261230xp` | [L4041](file:///C:/Users/maysa/Desktop/DV/index.html#L4041) |
| 5 | `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2` | `—` | [L4042](file:///C:/Users/maysa/Desktop/DV/index.html#L4042) |
| 6 | [js/supabase-config.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-config.js) | `20261226c1` | [L4043](file:///C:/Users/maysa/Desktop/DV/index.html#L4043) |
| 7 | [js/supabase-client.js](file:///C:/Users/maysa/Desktop/DV/js/supabase-client.js) | `20261223h1` | [L4044](file:///C:/Users/maysa/Desktop/DV/index.html#L4044) |
| 8 | [js/cloud-document.js](file:///C:/Users/maysa/Desktop/DV/js/cloud-document.js) | `20261220m7` | [L4045](file:///C:/Users/maysa/Desktop/DV/index.html#L4045) |
| 9 | [js/teacher-auth.js](file:///C:/Users/maysa/Desktop/DV/js/teacher-auth.js) | `20261231p` | [L4046](file:///C:/Users/maysa/Desktop/DV/index.html#L4046) |
| 10 | [js/school-cloud-sync.js](file:///C:/Users/maysa/Desktop/DV/js/school-cloud-sync.js) | `20261220m1` | [L4049](file:///C:/Users/maysa/Desktop/DV/index.html#L4049) |
| 11 | [js/homework-data.js](file:///C:/Users/maysa/Desktop/DV/js/homework-data.js) | `20261216audit1` | [L4052](file:///C:/Users/maysa/Desktop/DV/index.html#L4052) |
| 12 | [js/evolution-levels.js](file:///C:/Users/maysa/Desktop/DV/js/evolution-levels.js) | `20261216audit1` | [L4055](file:///C:/Users/maysa/Desktop/DV/index.html#L4055) |
| 13 | [js/platform-router.js](file:///C:/Users/maysa/Desktop/DV/js/platform-router.js) | `20270101c` | [L4056](file:///C:/Users/maysa/Desktop/DV/index.html#L4056) |
| 14 | [js/pupil-progression.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-progression.js) | `20261220_1257` | [L4057](file:///C:/Users/maysa/Desktop/DV/index.html#L4057) |
| 15 | [js/school-store.js](file:///C:/Users/maysa/Desktop/DV/js/school-store.js) | `20261230xp` | [L4058](file:///C:/Users/maysa/Desktop/DV/index.html#L4058) |
| 16 | [js/xp-guard.js](file:///C:/Users/maysa/Desktop/DV/js/xp-guard.js) | `20261230xp` | [L4059](file:///C:/Users/maysa/Desktop/DV/index.html#L4059) |
| 17 | [js/island-apply.js](file:///C:/Users/maysa/Desktop/DV/js/island-apply.js) | `20261230xp` | [L4060](file:///C:/Users/maysa/Desktop/DV/index.html#L4060) |
| 18 | [js/monster-costumes-meta.js](file:///C:/Users/maysa/Desktop/DV/js/monster-costumes-meta.js) | `20261220_1257` | [L4061](file:///C:/Users/maysa/Desktop/DV/index.html#L4061) |
| 19 | [js/monster-pets.js](file:///C:/Users/maysa/Desktop/DV/js/monster-pets.js) | `20261216shop3` | [L4062](file:///C:/Users/maysa/Desktop/DV/index.html#L4062) |
| 20 | [js/classroom-cosmetics.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-cosmetics.js) | `20261220np5` | [L4063](file:///C:/Users/maysa/Desktop/DV/index.html#L4063) |
| 21 | [js/no-monsters.js](file:///C:/Users/maysa/Desktop/DV/js/no-monsters.js) | `20261220m3` | [L4064](file:///C:/Users/maysa/Desktop/DV/index.html#L4064) |
| 22 | [js/pupil-ranks.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-ranks.js) | `20261221v2old` | [L4065](file:///C:/Users/maysa/Desktop/DV/index.html#L4065) |
| 23 | [js/season.js](file:///C:/Users/maysa/Desktop/DV/js/season.js) | `20261231k` | [L4066](file:///C:/Users/maysa/Desktop/DV/index.html#L4066) |
| 24 | [js/club-lines.js](file:///C:/Users/maysa/Desktop/DV/js/club-lines.js) | `20261230xp` | [L4067](file:///C:/Users/maysa/Desktop/DV/index.html#L4067) |
| 25 | [js/store-wallet.js](file:///C:/Users/maysa/Desktop/DV/js/store-wallet.js) | `20261226c1` | [L4068](file:///C:/Users/maysa/Desktop/DV/index.html#L4068) |
| 26 | [js/classroom-store.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-store.js) | `20261230xp` | [L4069](file:///C:/Users/maysa/Desktop/DV/index.html#L4069) |
| 27 | [js/retired-themes.js](file:///C:/Users/maysa/Desktop/DV/js/retired-themes.js) | `20261216audit1` | [L4070](file:///C:/Users/maysa/Desktop/DV/index.html#L4070) |
| 28 | [js/schedule.js](file:///C:/Users/maysa/Desktop/DV/js/schedule.js) | `20270101d` | [L4071](file:///C:/Users/maysa/Desktop/DV/index.html#L4071) |
| 29 | [js/timetable.js](file:///C:/Users/maysa/Desktop/DV/js/timetable.js) | `20270101d` | [L4072](file:///C:/Users/maysa/Desktop/DV/index.html#L4072) |
| 30 | [js/unit2-content.js](file:///C:/Users/maysa/Desktop/DV/js/unit2-content.js) | `20261216audit1` | [L4073](file:///C:/Users/maysa/Desktop/DV/index.html#L4073) |
| 31 | [js/calendar-view.js](file:///C:/Users/maysa/Desktop/DV/js/calendar-view.js) | `20270101d` | [L4074](file:///C:/Users/maysa/Desktop/DV/index.html#L4074) |
| 32 | [js/revision-board.js](file:///C:/Users/maysa/Desktop/DV/js/revision-board.js) | `20261220m6` | [L4075](file:///C:/Users/maysa/Desktop/DV/index.html#L4075) |
| 33 | [js/class-journey.js](file:///C:/Users/maysa/Desktop/DV/js/class-journey.js) | `20261230xp` | [L4076](file:///C:/Users/maysa/Desktop/DV/index.html#L4076) |
| 34 | [js/command-center.js](file:///C:/Users/maysa/Desktop/DV/js/command-center.js) | `20261222td1` | [L4077](file:///C:/Users/maysa/Desktop/DV/index.html#L4077) |
| 35 | [js/shelf-catalog.js](file:///C:/Users/maysa/Desktop/DV/js/shelf-catalog.js) | `20261230rules` | [L4079](file:///C:/Users/maysa/Desktop/DV/index.html#L4079) |
| 36 | [js/library-curate.js](file:///C:/Users/maysa/Desktop/DV/js/library-curate.js) | `20261225shelf` | [L4080](file:///C:/Users/maysa/Desktop/DV/index.html#L4080) |
| 37 | [js/board-scenes.js](file:///C:/Users/maysa/Desktop/DV/js/board-scenes.js) | `20261216audit1` | [L4081](file:///C:/Users/maysa/Desktop/DV/index.html#L4081) |
| 38 | [js/pupil-avatars-catalog.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars-catalog.js) | `20261222v8` | [L4082](file:///C:/Users/maysa/Desktop/DV/index.html#L4082) |
| 39 | [js/pupil-avatars.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-avatars.js) | `20261226c1` | [L4083](file:///C:/Users/maysa/Desktop/DV/index.html#L4083) |
| 40 | [js/class-board.js](file:///C:/Users/maysa/Desktop/DV/js/class-board.js) | `20261231a` | [L4084](file:///C:/Users/maysa/Desktop/DV/index.html#L4084) |
| 41 | [js/weekly-check.js](file:///C:/Users/maysa/Desktop/DV/js/weekly-check.js) | `20261220m6` | [L4085](file:///C:/Users/maysa/Desktop/DV/index.html#L4085) |
| 42 | [js/class-rewards.js](file:///C:/Users/maysa/Desktop/DV/js/class-rewards.js) | `20261222px2` | [L4086](file:///C:/Users/maysa/Desktop/DV/index.html#L4086) |
| 43 | [js/class-mode.js](file:///C:/Users/maysa/Desktop/DV/js/class-mode.js) | `20261225shelf` | [L4087](file:///C:/Users/maysa/Desktop/DV/index.html#L4087) |
| 44 | [js/private-data.js](file:///C:/Users/maysa/Desktop/DV/js/private-data.js) | `20261216audit1` | [L4088](file:///C:/Users/maysa/Desktop/DV/index.html#L4088) |
| 45 | [js/ai-pass.js](file:///C:/Users/maysa/Desktop/DV/js/ai-pass.js) | `20270101b` | [L4089](file:///C:/Users/maysa/Desktop/DV/index.html#L4089) |
| 46 | [js/birthday.js](file:///C:/Users/maysa/Desktop/DV/js/birthday.js) | `20261230xp` | [L4090](file:///C:/Users/maysa/Desktop/DV/index.html#L4090) |
| 47 | [js/academy-audio.js](file:///C:/Users/maysa/Desktop/DV/js/academy-audio.js) | `20261216audit1` | [L4093](file:///C:/Users/maysa/Desktop/DV/index.html#L4093) |
| 48 | [js/gamification-milestones.js](file:///C:/Users/maysa/Desktop/DV/js/gamification-milestones.js) | `20261216audit1` | [L4096](file:///C:/Users/maysa/Desktop/DV/index.html#L4096) |
| 49 | [js/mystery-box-modal.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-modal.js) | `20261216audit1` | [L4097](file:///C:/Users/maysa/Desktop/DV/index.html#L4097) |
| 50 | [js/mystery-box-v2.js](file:///C:/Users/maysa/Desktop/DV/js/mystery-box-v2.js) | `20261216audit1` | [L4098](file:///C:/Users/maysa/Desktop/DV/index.html#L4098) |
| 51 | [js/library.js](file:///C:/Users/maysa/Desktop/DV/js/library.js) | `20261216audit1` | [L4100](file:///C:/Users/maysa/Desktop/DV/index.html#L4100) |
| 52 | [studio/js/units-data.js](file:///C:/Users/maysa/Desktop/DV/studio/js/units-data.js) | `20261225s` | [L4101](file:///C:/Users/maysa/Desktop/DV/index.html#L4101) |
| 53 | [js/theme-badges.js](file:///C:/Users/maysa/Desktop/DV/js/theme-badges.js) | `20261216audit1` | [L4103](file:///C:/Users/maysa/Desktop/DV/index.html#L4103) |
| 54 | [js/all-about-me-data.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-data.js) | `20261216audit1` | [L4104](file:///C:/Users/maysa/Desktop/DV/index.html#L4104) |
| 55 | [js/all-about-me-profile.js](file:///C:/Users/maysa/Desktop/DV/js/all-about-me-profile.js) | `20261216audit1` | [L4105](file:///C:/Users/maysa/Desktop/DV/index.html#L4105) |
| 56 | [js/sheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/sheet-sync.js) | `20261216audit1` | [L4106](file:///C:/Users/maysa/Desktop/DV/index.html#L4106) |
| 57 | [js/worksheet-sync.js](file:///C:/Users/maysa/Desktop/DV/js/worksheet-sync.js) | `20261216audit1` | [L4107](file:///C:/Users/maysa/Desktop/DV/index.html#L4107) |
| 58 | [js/quiz-results.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-results.js) | `20261230xp` | [L4108](file:///C:/Users/maysa/Desktop/DV/index.html#L4108) |
| 59 | [js/quiz-skills.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-skills.js) | `20261216audit1` | [L4109](file:///C:/Users/maysa/Desktop/DV/index.html#L4109) |
| 60 | [js/parent-report.js](file:///C:/Users/maysa/Desktop/DV/js/parent-report.js) | `20261220m6` | [L4110](file:///C:/Users/maysa/Desktop/DV/index.html#L4110) |
| 61 | [js/season1-report.js](file:///C:/Users/maysa/Desktop/DV/js/season1-report.js) | `20261216audit1` | [L4111](file:///C:/Users/maysa/Desktop/DV/index.html#L4111) |
| 62 | [js/daily-report.js](file:///C:/Users/maysa/Desktop/DV/js/daily-report.js) | `20261216audit1` | [L4112](file:///C:/Users/maysa/Desktop/DV/index.html#L4112) |
| 63 | [js/pupil-profile.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-profile.js) | `20261216audit1` | [L4113](file:///C:/Users/maysa/Desktop/DV/index.html#L4113) |
| 64 | [js/pupil-card.js](file:///C:/Users/maysa/Desktop/DV/js/pupil-card.js) | `20261216audit1` | [L4114](file:///C:/Users/maysa/Desktop/DV/index.html#L4114) |
| 65 | [js/today-trends.js](file:///C:/Users/maysa/Desktop/DV/js/today-trends.js) | `20261220np1` | [L4115](file:///C:/Users/maysa/Desktop/DV/index.html#L4115) |
| 66 | [js/platform-nav.js](file:///C:/Users/maysa/Desktop/DV/js/platform-nav.js) | `20270101d` | [L4116](file:///C:/Users/maysa/Desktop/DV/index.html#L4116) |
| 67 | [js/one-shelf.js](file:///C:/Users/maysa/Desktop/DV/js/one-shelf.js) | `20261231a` | [L4117](file:///C:/Users/maysa/Desktop/DV/index.html#L4117) |
| 68 | [js/island-shell.js](file:///C:/Users/maysa/Desktop/DV/js/island-shell.js) | `20270101c` | [L4118](file:///C:/Users/maysa/Desktop/DV/index.html#L4118) |
| 69 | [js/daily-backup.js](file:///C:/Users/maysa/Desktop/DV/js/daily-backup.js) | `20261216audit1` | [L4119](file:///C:/Users/maysa/Desktop/DV/index.html#L4119) |
| 70 | [js/school-app.js](file:///C:/Users/maysa/Desktop/DV/js/school-app.js) | `20261226c1` | [L4120](file:///C:/Users/maysa/Desktop/DV/index.html#L4120) |
| 71 | [js/classroom-toolkit.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-toolkit.js) | `20261220m7` | [L4121](file:///C:/Users/maysa/Desktop/DV/index.html#L4121) |
| 72 | [js/game-xp-inbox.js](file:///C:/Users/maysa/Desktop/DV/js/game-xp-inbox.js) | `20261230xp` | [L4122](file:///C:/Users/maysa/Desktop/DV/index.html#L4122) |
| 73 | [js/games-points-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/games-points-bridge.js) | `20261230xp` | [L4123](file:///C:/Users/maysa/Desktop/DV/index.html#L4123) |
| 74 | [js/milestone-ceremony.js](file:///C:/Users/maysa/Desktop/DV/js/milestone-ceremony.js) | `20261216audit1` | [L4124](file:///C:/Users/maysa/Desktop/DV/index.html#L4124) |
| 75 | [js/simon-says-game.js](file:///C:/Users/maysa/Desktop/DV/js/simon-says-game.js) | `20261216audit1` | [L4125](file:///C:/Users/maysa/Desktop/DV/index.html#L4125) |
| 76 | [js/classroom-sounds.js](file:///C:/Users/maysa/Desktop/DV/js/classroom-sounds.js) | `20261216audit1` | [L4126](file:///C:/Users/maysa/Desktop/DV/index.html#L4126) |
| 77 | [js/gemini-partner-bridge.js](file:///C:/Users/maysa/Desktop/DV/js/gemini-partner-bridge.js) | `20270101b` | [L4127](file:///C:/Users/maysa/Desktop/DV/index.html#L4127) |
| 78 | [js/luna-classroom-brain.js](file:///C:/Users/maysa/Desktop/DV/js/luna-classroom-brain.js) | `20261231h` | [L4128](file:///C:/Users/maysa/Desktop/DV/index.html#L4128) |
| 79 | [js/luna-live-voice.js](file:///C:/Users/maysa/Desktop/DV/js/luna-live-voice.js) | `20270101a` | [L4129](file:///C:/Users/maysa/Desktop/DV/index.html#L4129) |
| 80 | [js/luna-mind.js](file:///C:/Users/maysa/Desktop/DV/js/luna-mind.js) | `20270101c` | [L4130](file:///C:/Users/maysa/Desktop/DV/index.html#L4130) |
| 81 | [js/partner-buddy.js](file:///C:/Users/maysa/Desktop/DV/js/partner-buddy.js) | `20270101c` | [L4131](file:///C:/Users/maysa/Desktop/DV/index.html#L4131) |
| 82 | [js/quiz-engine.js](file:///C:/Users/maysa/Desktop/DV/js/quiz-engine.js) | `20261216audit1` | [L4132](file:///C:/Users/maysa/Desktop/DV/index.html#L4132) |
