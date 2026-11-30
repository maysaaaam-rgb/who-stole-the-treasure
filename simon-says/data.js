/* Simon Says: command banks by grade (Units 1–5 + MEB book, Ship Week edition).
   Grade 3 (Global Readings 2): U1 Inventor's Lab, U2 Harvest Festival, U3 Melting Ice, U4 Museum Robbery, U5 Time Capsule, MEB Themes 1–2 + Chuseok kitchen.
   Grade 4 (Global Readings 3): U1 Rabbit Hole, U2 Secret Burrow, U3 Old Market, U4 Big Match, U5 Sound Studio, MEB Units 1–2.
   Fields: c = category, t = the command (what Simon says), i = fallback emoji, l = level (1 easy, 2 medium, 3 combo), img = 512x512 webp, au = Captain Coral mp3. */
var SIMON = {
  3: {
    name: 'Grade 3',
    sub: "U1 Inventor's Lab · U2 Harvest · U3 Melting Ice · U4 Museum · U5 Time Capsule · MEB",
    cats: {
      u1:   {label: "U1 Inventor's Lab",  icon: '💡', color: '#3b82f6'},
      u2:   {label: 'U2 Harvest Festival', icon: '🌾', color: '#16a34a'},
      u3:   {label: 'U3 Melting Ice',      icon: '🧊', color: '#0ea5e9'},
      u4:   {label: 'U4 Museum Robbery',   icon: '🖼️', color: '#8b5cf6'},
      u5:   {label: 'U5 Time Capsule',     icon: '⏳', color: '#f59e0b'},
      meb:  {label: 'MEB classroom',       icon: '📚', color: '#14b8a6'},
      move: {label: 'Class moves',         icon: '🏃', color: '#ec4899'},
      cook: {label: 'Chuseok kitchen',     icon: '👩‍🍳', color: '#ea580c'}
    },
    cmds: [
      /* Unit 1: Inventor's Lab (invent, machine, problem, mirror, tidy, press the button, test, plan) */
      {c:'u1', t:'press the button', i:'🔘', l:1, img:'media/cmd/press-the-button.webp', au:'media/voice/press-the-button.mp3'},
      {c:'u1', t:'test your machine', i:'⚙️', l:1, img:'media/cmd/test-your-machine.webp', au:'media/voice/test-your-machine.mp3'},
      {c:'u1', t:'look in the mirror', i:'🪞', l:1, img:'media/cmd/look-in-the-mirror.webp', au:'media/voice/look-in-the-mirror.mp3'},
      {c:'u1', t:'tidy your desk', i:'🧹', l:1, img:'media/cmd/tidy-your-desk.webp', au:'media/voice/tidy-your-desk.mp3'},
      {c:'u1', t:'draw a plan on your desk', i:'📝', l:1, img:'media/cmd/draw-a-plan.webp', au:'media/voice/draw-a-plan.mp3'},
      {c:'u1', t:'think about the problem', i:'🤔', l:2, img:'media/cmd/think-about-the-problem.webp', au:'media/voice/think-about-the-problem.mp3'},
      {c:'u1', t:'invent a new machine', i:'💡', l:2, img:'media/cmd/invent-a-new-machine.webp', au:'media/voice/invent-a-new-machine.mp3'},
      {c:'u1', t:'First press the button. Then test your machine.', i:'🔘', l:3, img:'media/cmd/g3-u1-combo-1.webp', au:'media/voice/g3-u1-combo-1.mp3'},
      {c:'u1', t:'First tidy your desk. Then look in the mirror.', i:'🪞', l:3, img:'media/cmd/g3-u1-combo-2.webp', au:'media/voice/g3-u1-combo-2.mp3'},

      /* Unit 2: Harvest Festival (harvest, festival, feast, grow, thankful, pick apples) */
      {c:'u2', t:'pick the apples', i:'🍎', l:1, img:'media/cmd/pick-apples.webp', au:'media/voice/pick-apples.mp3'},
      {c:'u2', t:'grow like a small plant', i:'🌱', l:1, img:'media/cmd/grow-like-a-plant.webp', au:'media/voice/grow-like-a-plant.mp3'},
      {c:'u2', t:'eat the big feast', i:'🍽️', l:1, img:'media/cmd/eat-the-feast.webp', au:'media/voice/eat-the-feast.mp3'},
      {c:'u2', t:'dance at the festival', i:'🏮', l:1, img:'media/cmd/dance-at-the-festival.webp', au:'media/voice/dance-at-the-festival.mp3'},
      {c:'u2', t:'carry the harvest basket', i:'🌾', l:1, img:'media/cmd/carry-the-harvest.webp', au:'media/voice/carry-the-harvest.mp3'},
      {c:'u2', t:'put your hands on your heart and be thankful', i:'💛', l:2, img:'media/cmd/feel-thankful.webp', au:'media/voice/feel-thankful.mp3'},
      {c:'u2', t:'wave hello at the harvest festival', i:'🙌', l:2, img:'media/cmd/wave-at-the-festival.webp', au:'media/voice/wave-at-the-festival.mp3'},
      {c:'u2', t:'First grow tall. Then pick the apples.', i:'🍎', l:3, img:'media/cmd/g3-u2-combo-1.webp', au:'media/voice/g3-u2-combo-1.mp3'},
      {c:'u2', t:'First dance at the festival. Then eat the feast.', i:'🍽️', l:3, img:'media/cmd/g3-u2-combo-2.webp', au:'media/voice/g3-u2-combo-2.mp3'},

      /* Unit 3: Melting Ice (change, clean, protect, nature, ice, thin ice, cracked, electric) */
      {c:'u3', t:'freeze like cold ice', i:'🧊', l:1, img:'media/cmd/freeze-like-ice.webp', au:'media/voice/freeze-like-ice.mp3'},
      {c:'u3', t:'clean your desk', i:'🧼', l:1, img:'media/cmd/clean-your-desk.webp', au:'media/voice/clean-your-desk.mp3'},
      {c:'u3', t:'look around at nature', i:'🌿', l:1, img:'media/cmd/look-at-nature.webp', au:'media/voice/look-at-nature.mp3'},
      {c:'u3', t:'protect nature with your arms', i:'🌳', l:1, img:'media/cmd/protect-nature.webp', au:'media/voice/protect-nature.mp3'},
      {c:'u3', t:'drive a clean electric car', i:'🚗', l:1, img:'media/cmd/drive-electric-car.webp', au:'media/voice/drive-electric-car.mp3'},
      {c:'u3', t:'step on the thin cracked ice', i:'❄️', l:2, img:'media/cmd/step-on-thin-ice.webp', au:'media/voice/step-on-thin-ice.mp3'},
      {c:'u3', t:'change from hard ice into water', i:'💧', l:2, img:'media/cmd/change-ice-to-water.webp', au:'media/voice/change-ice-to-water.mp3'},
      {c:'u3', t:'First freeze like ice. Then change into water.', i:'🧊', l:3, img:'media/cmd/g3-u3-combo-1.webp', au:'media/voice/g3-u3-combo-1.mp3'},
      {c:'u3', t:'First clean your desk. Then protect nature.', i:'🌿', l:3, img:'media/cmd/g3-u3-combo-2.webp', au:'media/voice/g3-u3-combo-2.mp3'},

      /* Unit 4: Museum Robbery (museum, painting, stole, found, missing, mountain) */
      {c:'u4', t:'walk in the museum', i:'🏛️', l:1, img:'media/cmd/walk-in-the-museum.webp', au:'media/voice/walk-in-the-museum.mp3'},
      {c:'u4', t:'look at the painting', i:'🖼️', l:1, img:'media/cmd/look-at-the-painting.webp', au:'media/voice/look-at-the-painting.mp3'},
      {c:'u4', t:'point to the painting', i:'👆', l:1, img:'media/cmd/point-to-the-painting.webp', au:'media/voice/point-to-the-painting.mp3'},
      {c:'u4', t:'look for the missing painting', i:'🔎', l:1, img:'media/cmd/look-for-missing-painting.webp', au:'media/voice/look-for-missing-painting.mp3'},
      {c:'u4', t:'stand tall like a big mountain', i:'⛰️', l:1, img:'media/cmd/stand-like-a-mountain.webp', au:'media/voice/stand-like-a-mountain.mp3'},
      {c:'u4', t:'show how he stole the painting', i:'🕵️', l:2, img:'media/cmd/show-how-he-stole.webp', au:'media/voice/show-how-he-stole.mp3'},
      {c:'u4', t:'smile because you found the painting', i:'🎉', l:2, img:'media/cmd/found-the-painting.webp', au:'media/voice/found-the-painting.mp3'},
      {c:'u4', t:'First walk in the museum. Then look at the painting.', i:'🏛️', l:3, img:'media/cmd/g3-u4-combo-1.webp', au:'media/voice/g3-u4-combo-1.mp3'},
      {c:'u4', t:'First look for the painting. Then cheer because you found it.', i:'🖼️', l:3, img:'media/cmd/g3-u4-combo-2.webp', au:'media/voice/g3-u4-combo-2.mp3'},

      /* Unit 5: Time Capsule (past, went, saw, memory, time capsule, history) */
      {c:'u5', t:'open the time capsule', i:'📦', l:1, img:'media/cmd/open-the-time-capsule.webp', au:'media/voice/open-the-time-capsule.mp3'},
      {c:'u5', t:'close the time capsule', i:'🔒', l:1, img:'media/cmd/close-the-time-capsule.webp', au:'media/voice/close-the-time-capsule.mp3'},
      {c:'u5', t:'point back to the past', i:'⏳', l:1, img:'media/cmd/point-to-the-past.webp', au:'media/voice/point-to-the-past.mp3'},
      {c:'u5', t:'open your history book', i:'📜', l:1, img:'media/cmd/read-history-book.webp', au:'media/voice/read-history-book.mp3'},
      {c:'u5', t:'smile at a happy memory', i:'💭', l:1, img:'media/cmd/smile-at-a-memory.webp', au:'media/voice/smile-at-a-memory.mp3'},
      {c:'u5', t:'walk like you went to the past', i:'🚶', l:2, img:'media/cmd/went-to-the-past.webp', au:'media/voice/went-to-the-past.mp3'},
      {c:'u5', t:'point like you saw the time capsule', i:'👀', l:2, img:'media/cmd/saw-the-time-capsule.webp', au:'media/voice/saw-the-time-capsule.mp3'},
      {c:'u5', t:'First open the time capsule. Then smile at a memory.', i:'📦', l:3, img:'media/cmd/g3-u5-combo-1.webp', au:'media/voice/g3-u5-combo-1.mp3'},
      {c:'u5', t:'First point back to the past. Then close the time capsule.', i:'⏳', l:3, img:'media/cmd/g3-u5-combo-2.webp', au:'media/voice/g3-u5-combo-2.mp3'},

      /* MEB Themes 1–2: classmate, nurse, library, office, birthday, Maths, Music, desk, board, winter + classroom instructions */
      {c:'meb', t:'open your book', i:'📖', l:1, img:'media/cmd/open-your-book.webp', au:'media/voice/open-your-book.mp3'},
      {c:'meb', t:'close your book', i:'📕', l:1, img:'media/cmd/close-your-book.webp', au:'media/voice/close-your-book.mp3'},
      {c:'meb', t:'look at the board', i:'🧑‍🏫', l:1, img:'media/cmd/look-at-the-board.webp', au:'media/voice/look-at-the-board.mp3'},
      {c:'meb', t:'raise your hand', i:'🙋', l:1, img:'media/cmd/raise-your-hand.webp', au:'media/voice/raise-your-hand.mp3'},
      {c:'meb', t:'be quiet in the library', i:'🤫', l:1, img:'media/cmd/be-quiet-in-library.webp', au:'media/voice/be-quiet-in-library.mp3'},
      {c:'meb', t:'listen to the Music', i:'🎵', l:1, img:'media/cmd/listen-to-music.webp', au:'media/voice/listen-to-music.mp3'},
      {c:'meb', t:'touch your desk and wave to a classmate', i:'👋', l:1, img:'media/cmd/touch-desk-wave-classmate.webp', au:'media/voice/touch-desk-wave-classmate.mp3'},
      {c:'meb', t:'count to ten for Maths', i:'🔢', l:1, img:'media/cmd/count-for-maths.webp', au:'media/voice/count-for-maths.mp3'},
      {c:'meb', t:'wave to the nurse in the office', i:'🩺', l:2, img:'media/cmd/wave-nurse-in-office.webp', au:'media/voice/wave-nurse-in-office.mp3'},
      {c:'meb', t:'clap for a birthday in winter', i:'🎂', l:2, img:'media/cmd/clap-birthday-in-winter.webp', au:'media/voice/clap-birthday-in-winter.mp3'},
      {c:'meb', t:'First stand up. Then sit down and listen.', i:'🪑', l:3, img:'media/cmd/g3-meb-combo-1.webp', au:'media/voice/g3-meb-combo-1.mp3'},
      {c:'meb', t:'First open your book. Then raise your hand.', i:'🙋', l:3, img:'media/cmd/g3-meb-combo-2.webp', au:'media/voice/g3-meb-combo-2.mp3'},

      /* Class moves */
      {c:'move', t:'stand up', i:'🧍', l:1, img:'media/cmd/stand-up.webp', au:'media/voice/stand-up.mp3'},
      {c:'move', t:'sit down', i:'🪑', l:1, img:'media/cmd/sit-down.webp', au:'media/voice/sit-down.mp3'},
      {c:'move', t:'clap your hands', i:'👏', l:1, img:'media/cmd/clap-your-hands.webp', au:'media/voice/clap-your-hands.mp3'},
      {c:'move', t:'turn around', i:'🔄', l:1, img:'media/cmd/turn-around.webp', au:'media/voice/turn-around.mp3'},
      {c:'move', t:'jump two times', i:'🦘', l:1, img:'media/cmd/jump-two-times.webp', au:'media/voice/jump-two-times.mp3'},
      {c:'move', t:'touch your toes', i:'🦶', l:1, img:'media/cmd/touch-your-toes.webp', au:'media/voice/touch-your-toes.mp3'},
      {c:'move', t:'wave hello', i:'👋', l:1, img:'media/cmd/wave-hello.webp', au:'media/voice/wave-hello.mp3'},
      {c:'move', t:'put your hands up and listen', i:'🙌', l:2, img:'media/cmd/hands-up-and-listen.webp', au:'media/voice/hands-up-and-listen.mp3'},
      {c:'move', t:'First clap your hands. Then be quiet.', i:'👏', l:3, img:'media/cmd/move-combo-1.webp', au:'media/voice/move-combo-1.mp3'},
      {c:'move', t:'First stand up. Then turn around and sit down.', i:'🔄', l:3, img:'media/cmd/move-combo-2.webp', au:'media/voice/move-combo-2.mp3'},

      /* Chuseok kitchen (kept verbatim for ?grade=3&cat=cook) */
      {c:'cook', t:'wash your hands', i:'🧼', l:1},
      {c:'cook', t:'put on your apron', i:'👩‍🍳', l:1},
      {c:'cook', t:'mix the rice flour', i:'🥄', l:1},
      {c:'cook', t:'pour the juice', i:'🫗', l:1},
      {c:'cook', t:'add a little salt', i:'🧂', l:1},
      {c:'cook', t:'add some honey', i:'🍯', l:1},
      {c:'cook', t:'roll small balls', i:'🤲', l:1},
      {c:'cook', t:'press the dough', i:'👇', l:1},
      {c:'cook', t:'fill it with sesame', i:'🫘', l:1},
      {c:'cook', t:'steam the rice cakes', i:'♨️', l:1},
      {c:'cook', t:'stir the pot', i:'🍲', l:1},
      {c:'cook', t:'taste the food. Yum', i:'😋', l:1},
      {c:'cook', t:'smell the rice', i:'👃', l:1},
      {c:'cook', t:'eat a songpyeon. Yum', i:'🍡', l:1},
      {c:'cook', t:'drink some sikhye', i:'🥛', l:1},
      {c:'cook', t:'crunch a gangjeong', i:'🍘', l:1},
      {c:'cook', t:'lick your fingers. Yummy', i:'🍯', l:1},
      {c:'cook', t:'wipe the table', i:'🧽', l:1},
      {c:'cook', t:'knead the dough', i:'🫳', l:2},
      {c:'cook', t:'shape a half moon with your hands', i:'🌙', l:2},
      {c:'cook', t:'carry the big bowl', i:'🥣', l:2},
      {c:'cook', t:'set the table', i:'🍽️', l:2},
      {c:'cook', t:'share the food with a friend', i:'🤝', l:2},
      {c:'cook', t:'ask an adult to cut the fruit', i:'🔪', l:2},
      {c:'cook', t:'ask an adult to steam the songpyeon', i:'♨️', l:2},
      {c:'cook', t:'clap for the cook', i:'👏', l:1},
      {c:'cook', t:'First wash your hands. Then mix the flour.', i:'🧼', l:3},
      {c:'cook', t:'Mix the flour. Roll small balls. Press them flat.', i:'🍡', l:3},
      {c:'cook', t:'First pour the juice. Then stir. Finally taste it.', i:'🍹', l:3},
      {c:'cook', t:'Put on your apron. Wash your hands. Then roll small balls.', i:'👩‍🍳', l:3},
      {c:'cook', t:'First add honey. Then fill the songpyeon. Finally steam it.', i:'🍯', l:3}
    ]
  },
  4: {
    name: 'Grade 4',
    sub: 'U1 Rabbit Hole · U2 Secret Burrow · U3 Old Market · U4 Big Match · U5 Sound Studio · MEB',
    cats: {
      u1:   {label: 'U1 Rabbit Hole',   icon: '🐇', color: '#ec4899'},
      u2:   {label: 'U2 Secret Burrow', icon: '🌲', color: '#16a34a'},
      u3:   {label: 'U3 Old Market',    icon: '🪙', color: '#f59e0b'},
      u4:   {label: 'U4 Big Match',     icon: '🏀', color: '#ea580c'},
      u5:   {label: 'U5 Sound Studio',  icon: '🎵', color: '#8b5cf6'},
      meb:  {label: 'MEB classroom',    icon: '🌍', color: '#14b8a6'},
      move: {label: 'Class moves',      icon: '🏃', color: '#3b82f6'}
    },
    cmds: [
      /* Unit 1: Down the Rabbit Hole (rabbit, fell, chased, sleepy, brain, shelves) */
      {c:'u1', t:'hop like the white rabbit', i:'🐇', l:1, img:'media/cmd/hop-like-rabbit.webp', au:'media/voice/hop-like-rabbit.mp3'},
      {c:'u1', t:'point to your brain', i:'🧠', l:1, img:'media/cmd/point-to-your-brain.webp', au:'media/voice/point-to-your-brain.mp3'},
      {c:'u1', t:'yawn because you are sleepy', i:'🥱', l:1, img:'media/cmd/yawn-feel-sleepy.webp', au:'media/voice/yawn-feel-sleepy.mp3'},
      {c:'u1', t:'look up at the shelves', i:'📚', l:1, img:'media/cmd/look-at-the-shelves.webp', au:'media/voice/look-at-the-shelves.mp3'},
      {c:'u1', t:'take a book from the shelves', i:'📖', l:1, img:'media/cmd/reach-the-shelves.webp', au:'media/voice/reach-the-shelves.mp3'},
      {c:'u1', t:'show how Alice fell down', i:'🕳️', l:2, img:'media/cmd/show-how-alice-fell.webp', au:'media/voice/show-how-alice-fell.mp3'},
      {c:'u1', t:'run in place like you chased the rabbit', i:'🏃', l:2, img:'media/cmd/chased-the-rabbit.webp', au:'media/voice/chased-the-rabbit.mp3'},
      {c:'u1', t:'First yawn like you are sleepy. Then point to your brain.', i:'🧠', l:3, img:'media/cmd/g4-u1-combo-1.webp', au:'media/voice/g4-u1-combo-1.mp3'},
      {c:'u1', t:'First look at the shelves. Then hop like the rabbit.', i:'🐇', l:3, img:'media/cmd/g4-u1-combo-2.webp', au:'media/voice/g4-u1-combo-2.mp3'},

      /* Unit 2: Secret Burrow (swallow, paid, grew, survive, evergreen, hibernate) */
      {c:'u2', t:'fly like a little swallow', i:'🐦', l:1, img:'media/cmd/fly-like-a-swallow.webp', au:'media/voice/fly-like-a-swallow.mp3'},
      {c:'u2', t:'sleep and hibernate like a bear', i:'🐻', l:1, img:'media/cmd/hibernate-like-a-bear.webp', au:'media/voice/hibernate-like-a-bear.mp3'},
      {c:'u2', t:'stand tall like an evergreen tree', i:'🌲', l:1, img:'media/cmd/stand-like-evergreen.webp', au:'media/voice/stand-like-evergreen.mp3'},
      {c:'u2', t:'hug your arms to survive in winter', i:'❄️', l:1, img:'media/cmd/survive-in-winter.webp', au:'media/voice/survive-in-winter.mp3'},
      {c:'u2', t:'close your eyes and hibernate', i:'💤', l:1, img:'media/cmd/sleep-to-hibernate.webp', au:'media/voice/sleep-to-hibernate.mp3'},
      {c:'u2', t:'show how the swallow paid with a seed', i:'🌱', l:2, img:'media/cmd/swallow-paid-seed.webp', au:'media/voice/swallow-paid-seed.mp3'},
      {c:'u2', t:'stretch up like a big plant grew', i:'🌿', l:2, img:'media/cmd/plant-grew-tall.webp', au:'media/voice/plant-grew-tall.mp3'},
      {c:'u2', t:'First fly like a swallow. Then stand like an evergreen tree.', i:'🌲', l:3, img:'media/cmd/g4-u2-combo-1.webp', au:'media/voice/g4-u2-combo-1.mp3'},
      {c:'u2', t:'First sleep and hibernate. Then wake up and survive.', i:'🐻', l:3, img:'media/cmd/g4-u2-combo-2.webp', au:'media/voice/g4-u2-combo-2.mp3'},

      /* Unit 3: Old Market (market, money, coins, trade, barter, valuable) */
      {c:'u3', t:'walk around the old market', i:'🧺', l:1, img:'media/cmd/walk-in-the-market.webp', au:'media/voice/walk-in-the-market.mp3'},
      {c:'u3', t:'count your coins', i:'🪙', l:1, img:'media/cmd/count-your-coins.webp', au:'media/voice/count-your-coins.mp3'},
      {c:'u3', t:'hold up your paper money', i:'💵', l:1, img:'media/cmd/hold-paper-money.webp', au:'media/voice/hold-paper-money.mp3'},
      {c:'u3', t:'hold something valuable', i:'💎', l:1, img:'media/cmd/hold-something-valuable.webp', au:'media/voice/hold-something-valuable.mp3'},
      {c:'u3', t:'trade with a friend', i:'🤝', l:1, img:'media/cmd/trade-with-a-friend.webp', au:'media/voice/trade-with-a-friend.mp3'},
      {c:'u3', t:'barter for food at the market', i:'⚖️', l:2, img:'media/cmd/barter-at-the-market.webp', au:'media/voice/barter-at-the-market.mp3'},
      {c:'u3', t:'carry heavy coins in two hands', i:'🤲', l:2, img:'media/cmd/carry-heavy-coins.webp', au:'media/voice/carry-heavy-coins.mp3'},
      {c:'u3', t:'First walk to the market. Then count your coins.', i:'🪙', l:3, img:'media/cmd/g4-u3-combo-1.webp', au:'media/voice/g4-u3-combo-1.mp3'},
      {c:'u3', t:'First show your money. Then trade with a friend.', i:'💵', l:3, img:'media/cmd/g4-u3-combo-2.webp', au:'media/voice/g4-u3-combo-2.mp3'},

      /* Unit 4: Big Match (team, court, basket, coach, captain, score, practise) */
      {c:'u4', t:'run onto the court', i:'🏀', l:1, img:'media/cmd/run-onto-the-court.webp', au:'media/voice/run-onto-the-court.mp3'},
      {c:'u4', t:'shoot the ball into the basket', i:'⛹️', l:1, img:'media/cmd/shoot-into-the-basket.webp', au:'media/voice/shoot-into-the-basket.mp3'},
      {c:'u4', t:'jump up and score', i:'🏆', l:1, img:'media/cmd/jump-and-score.webp', au:'media/voice/jump-and-score.mp3'},
      {c:'u4', t:'cheer for your team', i:'🙌', l:1, img:'media/cmd/cheer-for-your-team.webp', au:'media/voice/cheer-for-your-team.mp3'},
      {c:'u4', t:'practise bouncing the ball', i:'🤾', l:1, img:'media/cmd/practise-with-the-ball.webp', au:'media/voice/practise-with-the-ball.mp3'},
      {c:'u4', t:'stand tall like the team captain', i:'🎖️', l:2, img:'media/cmd/stand-like-captain.webp', au:'media/voice/stand-like-captain.mp3'},
      {c:'u4', t:'point to the court like the coach', i:'🧢', l:2, img:'media/cmd/point-like-coach.webp', au:'media/voice/point-like-coach.mp3'},
      {c:'u4', t:'First practise on the court. Then shoot into the basket.', i:'🏀', l:3, img:'media/cmd/g4-u4-combo-1.webp', au:'media/voice/g4-u4-combo-1.mp3'},
      {c:'u4', t:'First listen to the coach. Then score for your team.', i:'🏆', l:3, img:'media/cmd/g4-u4-combo-2.webp', au:'media/voice/g4-u4-combo-2.mp3'},

      /* Unit 5: Sound Studio (sound, noise, loud, quiet, rhythm, melody) */
      {c:'u5', t:'touch your ear and listen to a sound', i:'👂', l:1, img:'media/cmd/listen-to-a-sound.webp', au:'media/voice/listen-to-a-sound.mp3'},
      {c:'u5', t:'cover your ears for a loud noise', i:'🙉', l:1, img:'media/cmd/cover-ears-for-noise.webp', au:'media/voice/cover-ears-for-noise.mp3'},
      {c:'u5', t:'put a finger on your lips and be quiet', i:'🤫', l:1, img:'media/cmd/be-very-quiet.webp', au:'media/voice/be-very-quiet.mp3'},
      {c:'u5', t:'clap a rhythm', i:'👏', l:1, img:'media/cmd/clap-a-rhythm.webp', au:'media/voice/clap-a-rhythm.mp3'},
      {c:'u5', t:'hum a soft melody', i:'🎶', l:1, img:'media/cmd/hum-a-melody.webp', au:'media/voice/hum-a-melody.mp3'},
      {c:'u5', t:'clap a loud sound', i:'🥁', l:2, img:'media/cmd/clap-a-loud-sound.webp', au:'media/voice/clap-a-loud-sound.mp3'},
      {c:'u5', t:'tap a quiet rhythm on your desk', i:'🤏', l:2, img:'media/cmd/tap-a-quiet-rhythm.webp', au:'media/voice/tap-a-quiet-rhythm.mp3'},
      {c:'u5', t:'First clap a loud rhythm. Then be quiet.', i:'🥁', l:3, img:'media/cmd/g4-u5-combo-1.webp', au:'media/voice/g4-u5-combo-1.mp3'},
      {c:'u5', t:'First hum a melody. Then listen to the sound.', i:'🎶', l:3, img:'media/cmd/g4-u5-combo-2.webp', au:'media/voice/g4-u5-combo-2.mp3'},

      /* MEB Units 1–2: Turkey/Turkish, Japan/Japanese, German, window, door, forty + classroom instructions */
      {c:'meb', t:'open your book', i:'📖', l:1, img:'media/cmd/open-your-book.webp', au:'media/voice/open-your-book.mp3'},
      {c:'meb', t:'close your book', i:'📕', l:1, img:'media/cmd/close-your-book.webp', au:'media/voice/close-your-book.mp3'},
      {c:'meb', t:'look at the board', i:'🧑‍🏫', l:1, img:'media/cmd/look-at-the-board.webp', au:'media/voice/look-at-the-board.mp3'},
      {c:'meb', t:'raise your hand', i:'🙋', l:1, img:'media/cmd/raise-your-hand.webp', au:'media/voice/raise-your-hand.mp3'},
      {c:'meb', t:'point to the window', i:'🪟', l:1, img:'media/cmd/point-to-the-window.webp', au:'media/voice/point-to-the-window.mp3'},
      {c:'meb', t:'point to the door', i:'🚪', l:1, img:'media/cmd/point-to-the-door.webp', au:'media/voice/point-to-the-door.mp3'},
      {c:'meb', t:'show ten fingers four times for forty', i:'4️⃣', l:1, img:'media/cmd/show-forty.webp', au:'media/voice/show-forty.mp3'},
      {c:'meb', t:'wave the Turkish flag for Turkey', i:'🇹🇷', l:1, img:'media/cmd/wave-flag-turkey.webp', au:'media/voice/wave-flag-turkey.mp3'},
      {c:'meb', t:'smile and wave for Japan and Japanese', i:'🇯🇵', l:2, img:'media/cmd/wave-japan-japanese.webp', au:'media/voice/wave-japan-japanese.mp3'},
      {c:'meb', t:'wave hello to a German friend', i:'🇩🇪', l:2, img:'media/cmd/wave-german-friend.webp', au:'media/voice/wave-german-friend.mp3'},
      {c:'meb', t:'First stand up and listen. Then sit down and be quiet.', i:'🤫', l:3, img:'media/cmd/g4-meb-combo-1.webp', au:'media/voice/g4-meb-combo-1.mp3'},
      {c:'meb', t:'First point to the window. Then point to the door.', i:'🚪', l:3, img:'media/cmd/g4-meb-combo-2.webp', au:'media/voice/g4-meb-combo-2.mp3'},

      /* Class moves */
      {c:'move', t:'stand up', i:'🧍', l:1, img:'media/cmd/stand-up.webp', au:'media/voice/stand-up.mp3'},
      {c:'move', t:'sit down', i:'🪑', l:1, img:'media/cmd/sit-down.webp', au:'media/voice/sit-down.mp3'},
      {c:'move', t:'clap your hands', i:'👏', l:1, img:'media/cmd/clap-your-hands.webp', au:'media/voice/clap-your-hands.mp3'},
      {c:'move', t:'turn around', i:'🔄', l:1, img:'media/cmd/turn-around.webp', au:'media/voice/turn-around.mp3'},
      {c:'move', t:'jump two times', i:'🦘', l:1, img:'media/cmd/jump-two-times.webp', au:'media/voice/jump-two-times.mp3'},
      {c:'move', t:'touch your toes', i:'🦶', l:1, img:'media/cmd/touch-your-toes.webp', au:'media/voice/touch-your-toes.mp3'},
      {c:'move', t:'wave hello', i:'👋', l:1, img:'media/cmd/wave-hello.webp', au:'media/voice/wave-hello.mp3'},
      {c:'move', t:'put your hands up and listen', i:'🙌', l:2, img:'media/cmd/hands-up-and-listen.webp', au:'media/voice/hands-up-and-listen.mp3'},
      {c:'move', t:'First clap your hands. Then be quiet.', i:'👏', l:3, img:'media/cmd/move-combo-1.webp', au:'media/voice/move-combo-1.mp3'},
      {c:'move', t:'First stand up. Then turn around and sit down.', i:'🔄', l:3, img:'media/cmd/move-combo-2.webp', au:'media/voice/move-combo-2.mp3'}
    ]
  }
};
/* Words that sound like Simon but are NOT Simon: the game uses these as sneaky lead-ins (level 2 and up). */
var SIMON_FAKE = ['Teacher says', 'Simon asks you to', 'Monkey says', 'Please', 'Simone says'];
