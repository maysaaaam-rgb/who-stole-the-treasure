# English Adventure Academy

Classroom teaching platform, smartboard game suite, and pupil progression system for Grade 3 and Grade 4 A1 English learners.

## Language

### People & Classrooms

**Cohort**:
A real classroom group of enrolled learners taught together on a shared **Timetable**.
_Avoid_: System class, sync row

**Pupil**:
An enrolled Grade 3 or Grade 4 learner whose classroom progress and **Pupil Avatar** are tracked without exposing real identity in public materials.
_Avoid_: User, account, player

**Team**:
One of the four colour-coded classroom competition squads (`Pink`, `Blue`, `Yellow`, `Green`) fronted by the four **Team Mascots**.
_Avoid_: Faction, tribe

**Team Mascot**:
One of the four original classroom creatures (`Emberwing`, `Aquafind`, `Sparktail`, `Florasprout`) representing a **Team** in **Lessons** and **Games**.
_Avoid_: Monster avatar (when referring to a **Pupil** portrait)

**Pupil Avatar**:
A **Pupil**'s customizable portrait and outfit worn on the **Class Board**, in the **Boutique**, and inside classroom **Games**.
_Avoid_: Monster, hero, custom icon

### Progression & Economy

**XP**:
A **Pupil**'s official classroom experience balance computed from **XP Ledger** entries and synchronized across teacher devices.
_Avoid_: Score, points, training XP

**XP Ledger**:
The auditable history of **XP** additions, deductions, manual edits, and voids that governs every **Pupil**'s balance and cloud reconciliation.
_Avoid_: History array, points log

**XP Intent**:
The teacher's declared meaning for an **XP** change: either a relative change added to cloud truth or an explicit target balance replacing it.
_Avoid_: Sync flag, override

**Game XP Inbox**:
The durable handoff queue through which standalone classroom **Games** submit earned **XP** to the **XP Ledger** without direct cloud writes.
_Avoid_: Award event, XP bridge

**Practice Score**:
An un-ledgered activity tally earned inside a **Game** or homework activity before a teacher converts or awards **XP**.
_Avoid_: Raw XP, training XP

**Coin**:
Spendable **Boutique** currency earned from a **Pupil**'s highest lifetime **XP** milestone plus explicit teacher grants, minus spent purchases.
_Avoid_: Gold, star, token

**Rank**:
A **Pupil**'s 1-to-10 progression title (`Deckhand` through `Island Legend`) derived from **XP** thresholds.
_Avoid_: Evolution stage, monster level

**Rarity Gate**:
The minimum **Rank** required to purchase or wear a **Boutique** item (Common 1, Rare 3, Epic 5, Legendary 7, Mythic 9).
_Avoid_: Stall level, tier override

**Boutique**:
The pupil-facing shop and dressing room where a **Pupil** spends **Coins** on outfits and **Mystery Boxes** and equips their **Pupil Avatar**.
_Avoid_: Closet, monster creator, classroom store

**Mystery Box**:
A tiered reward crate (`Silver`, `Gold`, `Diamond`) purchased with **Coins** in the **Boutique** that unlocks random eligible items.
_Avoid_: Wooden/Gilded/Celestial chest

### Teaching Shell & Curriculum

**Class Island**:
The live 3D home world inside the teacher platform from which all classroom views open as sheets over the island.
_Avoid_: Practice Island, Treasure Planet 3D

**Lantern Island**:
The pupil homework world used outside class.
_Avoid_: Home world, Practice Island

**Dock**:
The single top-level platform menu (`Island · Give XP · Today · Games · Board & Book · Shop · More`).
_Avoid_: Sidebar, rail, header menu

**Class Board**:
The live smartboard roster view where the teacher awards **XP**, runs **Teams**, picks **Pupils**, and celebrates milestones.
_Avoid_: Class View, Class Mode

**Catalog**:
The single authoritative registry of classroom **Lessons**, **Games**, worksheets, and assessments, including their routes, grades, units, and cover art.
_Avoid_: Games data, shelf list, external games

**Lesson**:
A teacher-paced smartboard teaching sequence registered in the **Catalog** and scheduled on the **Timetable**.
_Avoid_: Resource, module (when referring to teaching content)

**Game**:
A playable 2D, 3D, or camera-AR classroom activity registered in the **Catalog** that submits rewards through the **Game XP Inbox**.
_Avoid_: Interactive module, activity card

**Timetable**:
The weekly Monday-to-Friday teaching plan assigning **Lessons** and **Games** to each **Cohort**.
_Avoid_: Seed script, calendar note

**Lantern Floor**:
The Season 2 speaking competition and Champions Showcase pair for classroom duels and homework recognition.
_Avoid_: Phone arena, homework monitor

**Cloud Document**:
A non-cohort configuration or asset record synchronized to cloud storage separately from **Cohort** rosters.
_Avoid_: System class, sync class
