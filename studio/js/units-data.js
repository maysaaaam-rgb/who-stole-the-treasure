/**
 * ENGLISH ADVENTURE ACADEMY — LIVING LITERACY STUDIO UNITS 1–6 DATA (studio/js/units-data.js)
 *
 * Single source of truth for all 12 Semester-1 review units (Grade 3 Global Readings 2 U1–U6
 * and Grade 4 Global Readings 3 U1–U6), matched directly against Macmillan Scope & Sequence
 * and Digital Student's Book pages.
 *
 * Pure UMD module (zero DOM) — verified by tests/studio-units-data.test.mjs.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EAAStudioUnits = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var UNITS = [
    /* =========================================================================
       GRADE 3 — GLOBAL READINGS 2 (UNITS 1–6)
       ========================================================================= */
    {
      id: 'g3-u1', grade: 3, unit: 1, pages: 'pp. 8–23',
      title: 'What Does It Do?',
      theme: 'Invention Workshop',
      accent: '#E11D48', accentDark: '#9F1239', bgTint: '#FFF1F2',
      cover: 'games/unit1-studio/art/u1_g3_story_plan.webp',
      bigQuestion: 'Why do people invent things?',
      readings: [
        { type: 'Fiction', title: 'The After-School Inventor', summary: 'Clara Doodle builds a clever room-cleaning machine, tests it, and improves her plan.' },
        { type: 'Nonfiction', title: 'My Good Ideas Book', summary: 'Real inventors get ideas from nature, make plans, test prototypes, and solve everyday problems.' }
      ],
      skill: 'Identifying a Sequence of Events',
      skillCue: 'First → Next → Then → Last',
      phonics: { pattern: 'cl-', label: 'cl- blend', words: ['clean', 'clever', 'clock', 'clap', 'class', 'cloud'] },
      vocab: [
        { w: 'invent', clue: 'make something brand new for the first time', mp3: 'season2/audio/words/invent.mp3', img: 'games/unit1-studio/art/u1_g3_story_plan.webp' },
        { w: 'machine', clue: 'a tool with moving parts that does a job', mp3: 'season2/audio/words/machine.mp3', img: 'games/unit1-studio/art/part_wheels.webp' },
        { w: 'plan', clue: 'drawings and steps before you build', mp3: 'games/unit1-studio/audio/w_plan.mp3', img: 'games/unit1-studio/art/part_plan.webp' },
        { w: 'problem', clue: 'something difficult you want to fix', mp3: 'games/unit1-studio/audio/w_problem.mp3', img: 'games/unit1-studio/art/u1_g3_messy.webp' },
        { w: 'tidy', clue: 'clean and neat with everything in place', mp3: 'games/unit1-studio/audio/w_tidy.mp3', img: 'games/unit1-studio/art/part_broom.webp' },
        { w: 'mirror', clue: 'shiny glass that reflects light', mp3: 'games/unit1-studio/audio/w_mirror.mp3', img: 'games/unit1-studio/art/part_mirror.webp' },
        { w: 'improve', clue: 'make an idea work even better', mp3: 'games/unit1-studio/audio/vo_g3_win.mp3', img: 'games/unit1-studio/art/u1_g3_tidy.webp' },
        { w: 'clever', clue: 'smart and full of bright ideas', mp3: 'games/unit1-studio/audio/vo_g3_s2.mp3', img: 'games/unit1-studio/art/u1_g3_glitch.webp' }
      ],
      mediaPack: {
        videoMp4: 'games/unit1-studio/video/u1_g3_intro.mp4',
        songMp3: 'games/unit1-studio/audio/u1_g3_song.mp3',
        newspaperUrl: 'lesson-plans/Unit1-Grade3-Kids-Newspaper.html'
      },
      seeThinkWonder: {
        prompt: 'Look at a messy bedroom full of gears, springs, and brooms. Imagine a kid inventor walking in!',
        seeStem: 'I see ___ in the workshop.',
        thinkStem: 'I think the machine will ___ .',
        wonderStem: 'I wonder how it ___ ?'
      },
      dialogicScenes: [
        { title: '1. The Problem', img: 'games/unit1-studio/art/u1_g3_messy.webp', text: 'Clara looks at her messy bedroom. Socks and books are everywhere! She wants a clever way to tidy up fast.', crowd: 'Open-ended: What would YOU invent to tidy your room?' },
        { title: '2. The Plan', img: 'games/unit1-studio/art/u1_g3_story_plan.webp', text: 'First, Clara draws a plan. Next, she connects wheels, springs, and a soft broom to build her machine.', crowd: 'Wh- prompt: What step comes BEFORE building?' },
        { title: '3. Test & Improve', img: 'games/unit1-studio/art/u1_g3_tidy.webp', text: 'Whoa! Her machine throws a pillow! Clara smiles and improves the plan until the room shines clean.', crowd: 'Distancing: Tell us one time you fixed a mistake!' }
      ],
      fabFour: {
        predict: 'What happens if Clara turns the speed switch to FAST?',
        clarify: 'Find the clue for "improve" in: "Her first try wobbled, so she changed the wheels to improve it."',
        question: 'Ask another team 1 Fact question and 1 Why question about Clara\'s invention.',
        summarize: 'Tell the sequence in 3 steps: First Clara..., Next she..., Finally...'
      },
      comicPrompts: [
        { panel: 1, label: 'The Problem', frame: 'Oh no! My problem is ___ .' },
        { panel: 2, label: 'My Invention', frame: 'First, I invent a ___ with ___ !' },
        { panel: 3, label: 'It Works!', frame: 'Look! It helps people ___ because ___ .' }
      ],
      readAlong: {
        title: 'Clara\'s Clever Machine',
        sentences: [
          'Clara wants to invent a clever machine for her messy room.',
          'First, she draws a clear plan on clean white paper.',
          'Next, she builds a wheel and a soft broom to tidy the floor.',
          'The machine claps and sweeps every sock into a basket.',
          'Inventors test their ideas and improve them to solve real problems!'
        ]
      },
      realGame: {
        title: 'Clara\'s Pixar Invention Studio',
        desc: 'Explore Clara\'s sunlit Pixar bedroom, spot messy-room glitches, fix the sequence, and see the room shine clean!',
        route: 'games/unit1-studio/index.html?grade=3'
      },
      extraGames: [
        { title: 'Unit 1 Camera AR', route: 'games/motion-arena/index.html?unit=g3-u1' },
        { title: 'Cannon 3D (Unit 1)', route: 'games/cannon3d/index.html?set=u1-g3-pro' },
        { title: 'Bowling 3D (Unit 1)', route: 'games/bowling3d/index.html?set=u1-g3-pro' },
        { title: 'Newspaper HW', route: 'lesson-plans/Unit1-Grade3-Kids-Newspaper.html' }
      ]
    },

    {
      id: 'g3-u2', grade: 3, unit: 2, pages: 'pp. 24–39',
      title: 'Thank You',
      theme: 'Harvest Festival & Mars Farm',
      accent: '#16A34A', accentDark: '#166534', bgTint: '#F0FDF4',
      cover: 'unit2-g3-cooking/art/bg_festival_yard.webp',
      bigQuestion: 'Why do we celebrate harvests?',
      readings: [
        { type: 'Nonfiction', title: 'Chuseok: Korea\'s Harvest Festival', summary: 'Families gather under the full autumn moon, wear hanbok, make songpyeon, and thank their ancestors.' },
        { type: 'Fiction', title: 'First Harvest', summary: 'Ruth and August grow the very first fresh crops inside a glowing dome on Mars.' }
      ],
      skill: 'Understanding the Setting',
      skillCue: 'Where + When clues in the text & pictures',
      phonics: { pattern: '-st', label: '-st blend', words: ['harvest', 'first', 'feast', 'best', 'fast', 'last'] },
      vocab: [
        { w: 'harvest', clue: 'gathering ripe fruit and vegetables from the field', mp3: 'season2/audio/words/harvest.mp3' },
        { w: 'festival', clue: 'a joyful community celebration with food and music' },
        { w: 'feast', clue: 'a huge special meal shared with family' },
        { w: 'weave', clue: 'cross threads over and under to make cloth' },
        { w: 'cloth', clue: 'soft fabric used to sew clothes like hanbok' },
        { w: 'ancestors', clue: 'family members who lived long before us' },
        { w: 'crops', clue: 'plants grown by farmers for food' },
        { w: 'worried', clue: 'feeling nervous that something might go wrong' }
      ],
      seeThinkWonder: {
        prompt: 'Compare two harvest tables: one under a golden autumn moon in Korea, and one inside a glass dome on red Mars!',
        seeStem: 'I see ___ in this setting.',
        thinkStem: 'I think the people feel ___ because ___ .',
        wonderStem: 'I wonder what food they ___ ?'
      },
      dialogicScenes: [
        { title: '1. Autumn Moon in Korea', text: 'During Chuseok, families wear colorful hanbok, share sweet rice cakes, and give thanks for the autumn harvest.', crowd: 'Distancing: What special family meal do you celebrate?' },
        { title: '2. A Farm on Mars', text: 'Far away on red Mars, Ruth and August are worried. Will their tiny green crops survive in the space dome?', crowd: 'Wh- prompt: Where and when does this story happen?' },
        { title: '3. The First Feast', text: 'At last, bright red tomatoes and crisp lettuce grow! The whole crew celebrates the very first harvest on Mars.', crowd: 'Open-ended: What crop would YOU grow on Mars?' }
      ],
      fabFour: {
        predict: 'If the Mars dome heater stops for one night, what will Ruth and August do?',
        clarify: 'Which words tell us the SETTING of "First Harvest"?',
        question: 'Ask another team 1 Where/When question and 1 Why question about Chuseok or Mars.',
        summarize: 'Compare the two settings in 3 sentences: Chuseok is in..., First Harvest is on..., Both celebrate...'
      },
      comicPrompts: [
        { panel: 1, label: 'The Setting', frame: 'We are at ___ during ___ .' },
        { panel: 2, label: 'The Harvest', frame: 'Look! We harvested ___ and ___ !' },
        { panel: 3, label: 'Thank You!', frame: 'We celebrate because ___ .' }
      ],
      readAlong: {
        title: 'Two Harvest Feasts',
        sentences: [
          'In autumn, families in Korea celebrate the Chuseok harvest festival.',
          'They weave bright cloth, share a big feast, and thank their ancestors.',
          'In a science fiction story, Ruth grows crops on Mars.',
          'She feels worried at first, but her green plants grow fast.',
          'At last, everyone enjoys the very best first harvest feast!'
        ]
      },
      realGame: {
        title: 'Harvest Festival & Hanbok Studio',
        desc: 'Dress festival characters in hanbok and prepare the exact harvest feast dishes from guest clue cards!',
        route: 'games/unit-lab/index.html?unit=g3-u2'
      },
      extraGames: [
        { title: 'Unit 2 Chuseok & Mars Lessons', route: 'unit2-g3-lessons/index.html?lesson=1' },
        { title: 'Lantern Floor Duels', route: 'season2/floor.html' }
      ]
    },

    {
      id: 'g3-u3', grade: 3, unit: 3, pages: 'pp. 40–55',
      title: 'It Keeps Changing',
      theme: 'Arctic Rescue & Clean Car Garage',
      accent: '#7C3AED', accentDark: '#5B21B6', bgTint: '#F5F3FF',
      cover: 'unit3-g4-lessons/art/bg_clean_city.webp',
      bigQuestion: 'How can we make good changes in our world?',
      readings: [
        { type: 'Fiction', title: 'The Bear and I', summary: 'A poem about fishing on thin, melting Arctic ice and meeting a hungry polar bear face to face.' },
        { type: 'Nonfiction', title: 'Clean Cars', summary: 'Why gasoline cars pollute our air, and how electric, solar, and wind cars help keep Earth cool.' }
      ],
      skill: 'Comparing and Contrasting Information',
      skillCue: 'Same (Both...) vs. Different (Gasoline... but Solar...)',
      phonics: { pattern: '-ng', label: '-ng blend', words: ['melting', 'fishing', 'spring', 'strong', 'long', 'morning'] },
      vocab: [
        { w: 'melting', clue: 'turning from solid ice into water when warm' },
        { w: 'thin', clue: 'not thick — easy to crack or break' },
        { w: 'gasoline', clue: 'oil fuel that makes smoke from car engines' },
        { w: 'electricity', clue: 'clean power that charges batteries' },
        { w: 'solar', clue: 'clean energy that comes from sunlight' },
        { w: 'energy', clue: 'power that makes machines and cars move' },
        { w: 'noisy', clue: 'very loud and full of sound' },
        { w: 'polar bear', clue: 'a big white Arctic bear that hunts on sea ice', mp3: 'season2/audio/words/polar-bear.mp3' }
      ],
      seeThinkWonder: {
        prompt: 'Look at a melting Arctic ice floe next to a shiny solar-powered car shining in the sun.',
        seeStem: 'I see ___ changing.',
        thinkStem: 'I think ___ causes the ice to melt.',
        wonderStem: 'I wonder how clean cars ___ ?'
      },
      dialogicScenes: [
        { title: '1. Crack on the Ice', text: 'One cold morning, a fisherman stands on thin ice. Crack! The ice is melting, and a huge polar bear walks closer.', crowd: 'Open-ended: How do BOTH the bear and the fisherman feel?' },
        { title: '2. Why Earth Gets Warm', text: 'Millions of noisy gasoline cars send smoke into the sky. That smoke traps heat and makes Arctic ice melt faster.', crowd: 'Wh- prompt: What makes gasoline cars bad for the air?' },
        { title: '3. Clean Cars Roll In', text: 'Solar cars use sunlight and electric cars use clean electricity! They are quiet, clean, and help protect our planet.', crowd: 'Compare: How is an electric car different from a gasoline car?' }
      ],
      fabFour: {
        predict: 'What will happen to Arctic animals if more families drive clean cars?',
        clarify: 'What does "solar energy" mean? Use the word clues!',
        question: 'Ask another team 1 Compare question (How are they the same or different?).',
        summarize: 'Connect both texts in 3 sentences: In the Arctic..., Gasoline cars..., Clean cars...'
      },
      comicPrompts: [
        { panel: 1, label: 'The Change', frame: 'Oh no! The Arctic ice is ___ because ___ .' },
        { panel: 2, label: 'My Clean Car', frame: 'My clean car uses ___ energy, not ___ !' },
        { panel: 3, label: 'Earth Smiles', frame: 'Now the air is ___ and the polar bear can ___ .' }
      ],
      readAlong: {
        title: 'Saving the Arctic Ice',
        sentences: [
          'One bright morning, a polar bear walks across thin melting ice.',
          'Old gasoline cars are noisy and fill the sky with warm smoke.',
          'Clean cars use strong solar panels and quiet electricity.',
          'Both cars carry families, but clean cars keep our air fresh.',
          'Small good changes every day help keep our whole world cool!'
        ]
      },
      realGame: {
        title: 'Clean Car Garage & Ice Rescue',
        desc: 'Swap smoky gasoline parts for solar panels and electric batteries by reading eco-engineering specs!',
        route: 'games/unit-lab/index.html?unit=g3-u3'
      },
      extraGames: [
        { title: 'Arctic Rescue Adventure', route: 'unit3-arctic-homework/index.html' },
        { title: 'Lantern Floor Duels', route: 'season2/floor.html' }
      ]
    },

    {
      id: 'g3-u4', grade: 3, unit: 4, pages: 'pp. 56–71',
      title: 'What Happened?',
      theme: 'Louvre Detective & Volcano Rescue',
      accent: '#D97706', accentDark: '#92400E', bgTint: '#FFFBEB',
      cover: 'unit4-g3-lessons/art/bg_museum.webp',
      bigQuestion: 'How do events change our lives?',
      readings: [
        { type: 'Nonfiction', title: 'Where Is She?', summary: 'In 1911, Vincenzo Peruggia stole the famous Mona Lisa from the Louvre Museum in Paris — and was caught two years later.' },
        { type: 'Fiction', title: 'The Angry Mountain', summary: 'When Mount Tambora erupts with thunder and dark ash, a brave family sails to safety at sunrise.' }
      ],
      skill: 'Identifying a Cause and Effect',
      skillCue: 'CAUSE (Why it happened) → EFFECT (What happened next)',
      phonics: { pattern: '-nd', label: '-nd blend', words: ['island', 'wind', 'sand', 'find', 'stand', 'behind'] },
      vocab: [
        { w: 'museum', clue: 'a building where famous art and history are shown', mp3: 'season2/audio/words/museum.mp3' },
        { w: 'painting', clue: 'a picture made with paint on canvas' },
        { w: 'steal', clue: 'take something that does not belong to you' },
        { w: 'robbery', clue: 'a crime where a thief steals something valuable' },
        { w: 'arrested', clue: 'caught by police for breaking the law' },
        { w: 'thunder', clue: 'a loud booming roar in the sky', mp3: 'season2/audio/words/thunder.mp3' },
        { w: 'ash', clue: 'soft gray dust falling from a volcano' },
        { w: 'sunrise', clue: 'when the morning sun rises over the sea' }
      ],
      seeThinkWonder: {
        prompt: 'An empty frame hangs on a Paris museum wall, while across the world an orange volcano glows over a sailboat!',
        seeStem: 'I see ___ in the scene.',
        thinkStem: 'I think ___ happened because ___ .',
        wonderStem: 'I wonder where ___ went?'
      },
      dialogicScenes: [
        { title: '1. The Empty Wall (1911)', text: 'Visitors walked into the Louvre Museum and gasped! The famous Mona Lisa painting was gone from the wall.', crowd: 'Wh- prompt: When and where did the robbery happen?' },
        { title: '2. The Clue & Arrest', text: 'Two years later, Vincenzo Peruggia tried to sell the painting in Italy. Police arrested him and returned the Mona Lisa!', crowd: 'Cause & Effect: Because he tried to sell it, what happened?' },
        { title: '3. Sailing Past Ash', text: 'On the island, thunder boomed and gray ash fell from the angry mountain. The family sailed fast until sunrise!', crowd: 'Distancing: What helps you stay calm during a big surprise?' }
      ],
      fabFour: {
        predict: 'If Peruggia had kept the painting hidden forever, how would museums be different today?',
        clarify: 'Find the CAUSE and EFFECT in: "Gray ash covered the island, so the family sailed to a safe ship."',
        question: 'Ask another team 1 Past-Tense question ("What happened when...?") about Unit 4.',
        summarize: 'Tell 1 Cause → Effect from "Where Is She?" and 1 from "The Angry Mountain".'
      },
      comicPrompts: [
        { panel: 1, label: 'The Big Event', frame: 'Suddenly, ___ happened at ___ !' },
        { panel: 2, label: 'Because of That...', frame: 'Because ___ , we had to ___ .' },
        { panel: 3, label: 'Safe at Last', frame: 'In the end, ___ changed our lives!' }
      ],
      readAlong: {
        title: 'Mystery Wall and Angry Mountain',
        sentences: [
          'In 1911, a thief hid inside the famous museum in Paris.',
          'He wanted to steal the Mona Lisa painting from behind the glass.',
          'Police tried to find the robbery clues across the whole land.',
          'On a far island, loud thunder shook the wind and sand.',
          'Gray ash fell, so the family sailed safely toward the bright sunrise!'
        ]
      },
      realGame: {
        title: 'Louvre Clue Board & Island Rescue',
        desc: 'Pin witness clues to solve the 1911 Mona Lisa robbery and steer the rescue boat safely past falling ash!',
        route: 'games/unit-lab/index.html?unit=g3-u4'
      },
      extraGames: [
        { title: 'Mona Lisa Case File 1', route: 'unit4-g3-lessons/index.html?lesson=1' },
        { title: 'The Angry Mountain Pro Lesson', route: 'unit4-g3-angry-mountain/index.html' }
      ]
    },

    {
      id: 'g3-u5', grade: 3, unit: 5, pages: 'pp. 72–87',
      title: 'Let\'s Go Back',
      theme: 'Ancient Egypt & Time Capsule Lab',
      accent: '#0D9488', accentDark: '#115E59', bgTint: '#F0FDFA',
      cover: 'magic-book/art/bg_g3_egypt_street.webp',
      bigQuestion: 'How can we find out about the past?',
      readings: [
        { type: 'Fiction', title: 'The Time Book', summary: 'Jannah opens a glowing book, travels back to Ancient Egypt, helps an old woman with her glasses, and races past the pharaoh\'s chariot.' },
        { type: 'Nonfiction', title: 'Time Capsules', summary: 'People bury boxes of coins, letters, and even send the Voyager Golden Record into space to teach future explorers about today.' }
      ],
      skill: 'Identifying the Main Idea and Details',
      skillCue: '1 Big Umbrella (Main Idea) + 3 Raindrop Details',
      phonics: { pattern: '-nt', label: '-nt blend', words: ['ancient', 'student', 'point', 'front', 'plant', 'invent'] },
      vocab: [
        { w: 'pharaoh', clue: 'the ruler or king of Ancient Egypt', mp3: 'season2/audio/words/pharaoh.mp3' },
        { w: 'chariot', clue: 'a fast ancient cart pulled by horses', mp3: 'season2/audio/words/chariot.mp3' },
        { w: 'ancient', clue: 'from a very long time ago in history' },
        { w: 'time capsule', clue: 'a sealed container of objects saved for the future', mp3: 'season2/audio/words/time-capsule.mp3' },
        { w: 'future', clue: 'the time that has not happened yet' },
        { w: 'spacecraft', clue: 'a vehicle that flies through outer space', mp3: 'season2/audio/words/spacecraft.mp3' },
        { w: 'glasses', clue: 'lenses worn over eyes to see clearly' },
        { w: 'Earth', clue: 'our blue home planet' }
      ],
      seeThinkWonder: {
        prompt: 'A golden time capsule opens after 200 years — inside sit a brass coin, a diary, and a glowing map of Ancient Egypt!',
        seeStem: 'I see ___ inside the capsule.',
        thinkStem: 'I think the main idea is ___ .',
        wonderStem: 'I wonder what people in the future will ___ ?'
      },
      dialogicScenes: [
        { title: '1. Flash to Ancient Egypt', text: 'Jannah turns a page in the Time Book and lands in Ancient Egypt! A golden chariot races right past her.', crowd: 'Open-ended: What would you notice first in Ancient Egypt?' },
        { title: '2. A Kind Clue', text: 'Jannah lends her glasses to a kind old woman so she can see clearly, then jumps back to the present just in time!', crowd: 'Wh- prompt: Who did Jannah help in the past?' },
        { title: '3. Messages to the Future', text: 'In 1977, scientists put music and greetings from Earth onto the Voyager spacecraft — a time capsule flying through space!', crowd: 'Distancing: What ONE object would you put in our class time capsule?' }
      ],
      fabFour: {
        predict: 'In 100 years, what will kids think if they open OUR class time capsule?',
        clarify: 'What is the MAIN IDEA of "Time Capsules", and give 2 supporting details!',
        question: 'Ask another team 1 question starting with "How can we find out..."',
        summarize: 'Summarize Jannah\'s trip OR the Voyager Golden Record in 3 crisp sentences.'
      },
      comicPrompts: [
        { panel: 1, label: 'Time Portal!', frame: 'Whoosh! I travelled back to ___ !' },
        { panel: 2, label: 'My Capsule Item', frame: 'I put a ___ in my time capsule because ___ .' },
        { panel: 3, label: 'Hello Future!', frame: 'Future students will learn that we ___ .' }
      ],
      readAlong: {
        title: 'A Message Across Time',
        sentences: [
          'Jannah is a curious student who opens an ancient glowing book.',
          'Right in front of her, a golden pharaoh chariot races by!',
          'She helps an old woman see, then returns safely home.',
          'People also seal coins and photos inside a real time capsule.',
          'Even a spacecraft carries sounds from Earth into the far future!'
        ]
      },
      realGame: {
        title: 'Golden Time Capsule Packer',
        desc: 'Read real historian clues and pack the exact objects from Ancient Egypt, Boston 1795, and Voyager 1977!',
        route: 'games/unit-lab/index.html?unit=g3-u5'
      },
      extraGames: [
        { title: 'Unit 5 Magic Book 3D Reader', route: 'magic-book/index.html?grade=3' },
        { title: 'Golden Time Capsule Theater', route: 'season2-storybook-theater/index.html' }
      ]
    },

    {
      id: 'g3-u6', grade: 3, unit: 6, pages: 'pp. 88–103',
      title: 'Look What I Made',
      theme: 'Pablo\'s Workshop & Gaudí\'s Barcelona',
      accent: '#0EA5E9', accentDark: '#0369A1', bgTint: '#F0F9FF',
      cover: 'studio/art/u6_g3_gaudi.webp',
      bigQuestion: 'Why do people make things?',
      readings: [
        { type: 'Fiction', title: 'The Superstar', summary: 'Pablo the sculptor changes movie star Mateo\'s statue for Whitney, his brother, and his mother — until Mateo asks "Who is that?"' },
        { type: 'Nonfiction', title: 'Visit Gaudí\'s World', summary: 'Architect Antoni Gaudí (1852–1926) copied nature in Barcelona: Casa Batlló (coral & bones), Park Güell (mosaic lizard & sea-snake bench), and Casa Milà (stone quarry & cave).' }
      ],
      skill: 'Identifying Fact and Opinion',
      skillCue: 'FACT = True & provable (1852, Barcelona) · OPINION = What someone thinks (wonderful, ugly, best)',
      phonics: { pattern: 'wh-', label: 'wh- digraph', words: ['whale', 'whisper', 'wheel', 'where', 'why', 'what'] },
      vocab: [
        { w: 'superstar', clue: 'a very famous movie or music star (like Mateo Martinez)' },
        { w: 'assistant', clue: 'a person whose job is to help someone (like Whitney)' },
        { w: 'workshop', clue: 'a room full of tools where an artist builds things' },
        { w: 'fix', clue: 'repair or change something that is wrong' },
        { w: 'architect', clue: 'a person who plans and designs buildings (like Antoni Gaudí)' },
        { w: 'nature', clue: 'trees, sea coral, flowers, animals, and caves outside' },
        { w: 'coral', clue: 'brightly colored sea reefs that inspired Casa Batlló' },
        { w: 'bench', clue: 'a long seat in a park — Gaudí shaped one like a sea snake!' },
        { w: 'cave', clue: 'a natural hollow rock space — inside Casa Milà looks like one' }
      ],
      seeThinkWonder: {
        prompt: 'Look at Gaudí\'s colorful mosaic house with wavy walls, coral tiles, and a smiling lizard in sunny Barcelona!',
        seeStem: 'I see ___ shapes from nature.',
        thinkStem: 'I think Gaudí used ___ because ___ .',
        wonderStem: 'I wonder why people ___ ?'
      },
      dialogicScenes: [
        { title: '1. Too Many Helpers! (The Superstar)', text: 'Whitney says "Make the statue taller!" Mateo\'s brother wants a longer curly beard, and his mother wants huge arms. Pablo\'s workshop is noisy all week!', crowd: 'Open-ended: Why did Mateo ask "Who is that?" at the celebration?' },
        { title: '2. Nature Blueprints (Casa Batlló & Park Güell)', text: 'Architect Antoni Gaudí was born in 1852 in Spain. Casa Batlló uses sea coral colors and bone shapes, and Park Güell has a famous mosaic lizard and sea-snake bench!', crowd: 'Fact or Opinion: "Antoni Gaudí died in 1926" vs. "Park Güell is a wonderful park!"' },
        { title: '3. The Quarry (Casa Milà)', text: 'Casa Milà was built as a family home. People nickname it The Quarry because the outside looks like dug stone and the inside looks like a cool cave!', crowd: 'Distancing: If YOU were an architect, what in nature would inspire your house?' }
      ],
      fabFour: {
        predict: 'What will Pablo do next after Mateo says "Please fix it"? ("A new plan... or maybe the old one!")',
        clarify: 'Sort FACT vs. OPINION: "Casa Batlló was built in 1904" vs. "Casa Milà is an ugly building."',
        question: 'Ask another team 1 wh- question (Where / Why / What / Who) about Pablo or Gaudí!',
        summarize: 'Name 2 real Gaudí landmarks and the nature shapes that inspired them.'
      },
      comicPrompts: [
        { panel: 1, label: 'In My Workshop', frame: 'Welcome to my workshop! I am making a ___ .' },
        { panel: 2, label: 'Nature Idea', frame: 'My design looks like ___ from nature!' },
        { panel: 3, label: 'Fact & Opinion', frame: 'Fact: It has ___ . Opinion: I think it is ___ !' }
      ],
      readAlong: {
        title: 'Pablo and Gaudí Make Art',
        sentences: [
          'Why do artists like Pablo work hard in a noisy workshop?',
          'Where did architect Antoni Gaudí find ideas for his famous buildings?',
          'He studied nature like sea coral, tree trunks, and cool caves!',
          'In Park Güell, a colorful mosaic lizard sits near a sea-snake bench.',
          'People make art, parks, and homes to share beauty with the world!'
        ]
      },
      realGame: {
        title: 'Gaudí Mosaic Architect & Pablo\'s Statue Sculptor',
        desc: 'Build Casa Batlló, Park Güell & Casa Milà using real Fact/Opinion blueprints — AND sculpt Mateo\'s statue live in Pablo\'s workshop!',
        route: 'games/gaudi-studio/index.html'
      },
      extraGames: [
        { title: 'Lantern Floor (Now with Unit 6!)', route: 'season2/floor.html' },
        { title: 'Slingshot Pro (Unit 6 Set)', route: 'games/slingshot2d/index.html' }
      ]
    },

    /* =========================================================================
       GRADE 4 — GLOBAL READINGS 3 (UNITS 1–6)
       ========================================================================= */
    {
      id: 'g4-u1', grade: 4, unit: 1, pages: 'pp. 8–23',
      title: 'I Love Reading',
      theme: 'Wonderland Portal & Brain Lab',
      accent: '#E11D48', accentDark: '#9F1239', bgTint: '#FFF1F2',
      cover: 'games/unit1-studio/art/u1_g4_story_alice.webp',
      bigQuestion: 'Why is reading important?',
      readings: [
        { type: 'Fiction', title: 'The Beginning of Alice\'s Adventures', summary: 'Sleepy Alice sees a talking White Rabbit with a pocket watch and tumbles down a rabbit hole lined with bookshelves.' },
        { type: 'Nonfiction', title: 'Learning and Your Brain', summary: 'Reading gives your brain a real workout — different brain lobes wake up so you visualize worlds and remember ideas.' }
      ],
      skill: 'Skimming a Text',
      skillCue: 'Look at Title + Headings + Pictures + First Sentences fast!',
      phonics: { pattern: 'final -er', label: 'final -er', words: ['reader', 'thinker', 'writer', 'learner', 'faster', 'wonder'] },
      vocab: [
        { w: 'visualize', clue: 'paint a moving movie inside your imagination while reading', mp3: 'games/unit1-studio/audio/w_vision.mp3', img: 'games/unit1-studio/art/part_vision.webp' },
        { w: 'lobes', clue: 'different working zones inside your brain', mp3: 'games/unit1-studio/audio/w_lobes.mp3', img: 'games/unit1-studio/art/u1_g4_brain_awake.webp' },
        { w: 'shelves', clue: 'wooden rows holding magical storybooks', mp3: 'games/unit1-studio/audio/w_shelves.mp3', img: 'games/unit1-studio/art/part_memory.webp' },
        { w: 'journey', clue: 'an exciting trip through a new magical world', mp3: 'games/unit1-studio/audio/w_key.mp3', img: 'games/unit1-studio/art/part_key.webp' },
        { w: 'potion', clue: 'a glowing bottle in Alice\'s Wonderland hallway', mp3: 'games/unit1-studio/audio/w_potion.mp3', img: 'games/unit1-studio/art/part_potion.webp' },
        { w: 'sleepy', clue: 'tired and ready to fall asleep', mp3: 'games/unit1-studio/audio/vo_g4_s1.mp3', img: 'games/unit1-studio/art/part_sleep.webp' },
        { w: 'workout', clue: 'exercise that makes your brain stronger', mp3: 'games/unit1-studio/audio/vo_g4_s3.mp3', img: 'games/unit1-studio/art/u1_g4_brain_quit.webp' },
        { w: 'chased', clue: 'ran quickly after someone to catch up', mp3: 'games/unit1-studio/audio/vo_g4_s2.mp3', img: 'games/unit1-studio/art/u1_g4_wonderland_door.webp' }
      ],
      mediaPack: {
        videoMp4: 'games/unit1-studio/video/u1_g4_intro.mp4',
        songMp3: 'games/unit1-studio/audio/u1_g4_song.mp3',
        newspaperUrl: 'lesson-plans/Unit1-Grade4-Kids-Newspaper.html'
      },
      seeThinkWonder: {
        prompt: 'A glowing brain lights up like a neon theme park every time Alice opens a door in Wonderland!',
        seeStem: 'I see ___ lighting up.',
        thinkStem: 'I think reading helps my brain ___ .',
        wonderStem: 'I wonder which lobe ___ ?'
      },
      dialogicScenes: [
        { title: '1. Down the Rabbit Hole', img: 'games/unit1-studio/art/u1_g4_story_alice.webp', text: 'Alice felt sleepy until a White Rabbit checked his watch! She chased him down a deep hole lined with book shelves.', crowd: 'Open-ended: What picture did you visualize while listening?' },
        { title: '2. Brain Workout', img: 'games/unit1-studio/art/u1_g4_brain_awake.webp', text: 'When you read a story, your brain does a full workout! One lobe decodes words while another visualizes colors and feelings.', crowd: 'Skimming: What is the big topic of this paragraph in 3 words?' },
        { title: '3. Become a Stronger Reader', img: 'games/unit1-studio/art/u1_g4_wonderland_door.webp', text: 'Every page you read builds faster pathways in your brain — making you a sharper thinker, writer, and storyteller.', crowd: 'Distancing: What book or story made your brain feel alive?' }
      ],
      fabFour: {
        predict: 'What might Alice find behind the tiny golden door at the bottom of the hole?',
        clarify: 'Explain what "visualize" means in your own words with an example.',
        question: 'Ask another team 1 Skimming question and 1 Why question about the brain.',
        summarize: 'Connect Alice and the Brain in 3 sentences.'
      },
      comicPrompts: [
        { panel: 1, label: 'The Portal', frame: 'I chased ___ down a magical ___ !' },
        { panel: 2, label: 'Brain Power', frame: 'My brain lobes light up when I visualize ___ .' },
        { panel: 3, label: 'Why Read?', frame: 'Reading is important because it makes me a better ___ .' }
      ],
      readAlong: {
        title: 'A Workout for Every Reader',
        sentences: [
          'Sleepy Alice chased a busy rabbit into a deep tunnel of shelves.',
          'Every time a reader opens a story, the brain begins a workout.',
          'Your brain lobes work faster so you can visualize a whole journey.',
          'Reading turns every learner into a braver thinker and writer.',
          'Open a book today and let your imagination take flight!'
        ]
      },
      realGame: {
        title: 'Brain Hub & Wonderland Pixar Studio',
        desc: 'Wake up the sleeping Brain Control Observatory and unlock Alice\'s glowing Wonderland door!',
        route: 'games/unit1-studio/index.html?grade=4'
      },
      extraGames: [
        { title: 'Unit 1 Camera AR', route: 'games/motion-arena/index.html?unit=g4-u1' },
        { title: 'Bowling 3D (Unit 1)', route: 'games/bowling3d/index.html?set=u1-g4-pro' },
        { title: 'Cannon 3D (Unit 1)', route: 'games/cannon3d/index.html?set=u1-g4-pro' },
        { title: 'Newspaper HW', route: 'lesson-plans/Unit1-Grade4-Kids-Newspaper.html' }
      ]
    },

    {
      id: 'g4-u2', grade: 4, unit: 2, pages: 'pp. 24–39',
      title: 'What Lives Here?',
      theme: 'Two Forests & Swallow\'s Gift',
      accent: '#16A34A', accentDark: '#166534', bgTint: '#F0FDF4',
      cover: 'unit2-forest-lessons/art/bg_decid_autumn.webp',
      bigQuestion: 'How are plants, animals, and humans connected?',
      readings: [
        { type: 'Nonfiction', title: 'Two Different Forests', summary: 'Compare deciduous forests (leaves change color & fall; bears hibernate) with coniferous evergreen forests (sharp needles stay green all winter).' },
        { type: 'Fiction', title: 'A New Friend', summary: 'A folk tale about kindness to a hurt swallow — helping nature brings unexpected rewards while greed backfires.' }
      ],
      skill: 'Understanding the Author\'s Purpose',
      skillCue: 'PIE: Persuade · Inform (real facts) · Entertain (a story)',
      phonics: { pattern: 'ai', label: 'vowel team ai', words: ['rain', 'train', 'tail', 'paint', 'wait', 'main'] },
      vocab: [
        { w: 'deciduous', clue: 'trees whose leaves change color and drop in autumn' },
        { w: 'coniferous', clue: 'cone-bearing trees with sharp green needles' },
        { w: 'evergreen', clue: 'a tree that stays green all year long', mp3: 'season2/audio/words/evergreen.mp3' },
        { w: 'hibernate', clue: 'sleep deeply through the cold winter', mp3: 'season2/audio/words/hibernate.mp3' },
        { w: 'survive', clue: 'stay alive in tough weather or seasons' },
        { w: 'needle', clue: 'a thin, pointy leaf on a pine tree' },
        { w: 'swallow', clue: 'a swift bird with a forked tail', mp3: 'season2/audio/words/swallow.mp3' },
        { w: 'vet', clue: 'an animal doctor who heals hurt creatures' }
      ],
      seeThinkWonder: {
        prompt: 'Split forest: warm golden autumn leaves falling on the left, snowy green pine needles on the right, and a tiny swallow resting on a branch.',
        seeStem: 'I see ___ in this forest.',
        thinkStem: 'I think the author wrote this to ___ .',
        wonderStem: 'I wonder how animals survive ___ ?'
      },
      dialogicScenes: [
        { title: '1. Two Forests Side by Side', text: 'Deciduous trees drop bright leaves in autumn, while evergreen coniferous trees keep sharp needles through winter snow.', crowd: 'Author\'s Purpose: Did the author write this to INFORM or ENTERTAIN?' },
        { title: '2. Surviving Winter', text: 'When cold rain and snow arrive, bears hibernate in warm dens while birds fly south to survive.', crowd: 'Wh- prompt: How do bears and birds survive winter differently?' },
        { title: '3. Kindness to a Swallow', text: 'A kind helper cares for a hurt swallow with a broken wing. When spring returns, the grateful bird brings a magical seed!', crowd: 'Distancing: How can humans help local birds or trees this winter?' }
      ],
      fabFour: {
        predict: 'What would happen to forest animals if all evergreen trees disappeared?',
        clarify: 'Tell the difference between "deciduous" and "coniferous" in one clear sentence.',
        question: 'Ask another team 1 Author\'s Purpose question about Unit 2.',
        summarize: 'Explain how plants, animals, and humans connect in 3 sentences.'
      },
      comicPrompts: [
        { panel: 1, label: 'Inside the Forest', frame: 'This is a ___ forest with ___ trees.' },
        { panel: 2, label: 'Winter Survival', frame: 'When cold rain falls, animals ___ to survive.' },
        { panel: 3, label: 'Connected!', frame: 'Humans can help nature when we ___ .' }
      ],
      readAlong: {
        title: 'Rain Over Two Forests',
        sentences: [
          'Autumn rain paints deciduous forests in bright gold and red.',
          'Nearby, evergreen coniferous trees hold their sharp green needles.',
          'Bears wait for winter and hibernate safely so they can survive.',
          'A kind boy helps a hurt swallow with a long forked tail.',
          'Plants, animals, and humans all depend on one shared home!'
        ]
      },
      realGame: {
        title: 'Living Forest Ecosystem Restorer',
        desc: 'Drag deciduous trees, evergreen pines, hibernating bears, and swallows into the exact forest zone from field notes!',
        route: 'games/unit-lab/index.html?unit=g4-u2'
      },
      extraGames: [
        { title: 'Forest Rangers Lesson', route: 'unit2-forest-lessons/index.html?lesson=1' },
        { title: 'Lantern Floor Duels', route: 'season2/floor.html' }
      ]
    },

    {
      id: 'g4-u3', grade: 4, unit: 3, pages: 'pp. 40–55',
      title: 'How Much Is It?',
      theme: 'Time-Travel Money Market',
      accent: '#7C3AED', accentDark: '#5B21B6', bgTint: '#F5F3FF',
      cover: 'unit3-g3-lessons/art/bg_ancient_market.webp',
      bigQuestion: 'Why do we need money?',
      readings: [
        { type: 'Nonfiction', title: 'The History of Money', summary: 'From bartering salt and shells to Lydian metal coins, lightweight paper bills, plastic cards, and digital payments.' },
        { type: 'Fiction', title: 'The $100 Bill', summary: 'Finding a $100 bill in the park creates a tough choice: spend it right away, save it, or do the honest right thing?' }
      ],
      skill: 'Identifying Problems and Solutions',
      skillCue: 'PROBLEM (Coins were heavy!) → SOLUTION (People invented paper bills!)',
      phonics: { pattern: 'ar', label: 'r-controlled ar', words: ['market', 'card', 'park', 'hard', 'start', 'jar'] },
      vocab: [
        { w: 'barter', clue: 'trade goods directly without using money', mp3: 'season2/audio/words/barter.mp3' },
        { w: 'valuable', clue: 'worth a lot of money or very important', mp3: 'season2/audio/words/valuable.mp3' },
        { w: 'coin', clue: 'a round piece of metal money' },
        { w: 'bill', clue: 'paper money like a $100 bill' },
        { w: 'plastic', clue: 'material used to make bank and credit cards' },
        { w: 'expensive', clue: 'costing a high amount of money' },
        { w: 'cashier', clue: 'the shop helper you pay at the counter' },
        { w: 'save', clue: 'keep money safely for a bigger goal later' }
      ],
      seeThinkWonder: {
        prompt: 'A bustling market table displays shiny seashells, ancient Lydian gold coins, crisp paper bills, and a glowing tap-to-pay card!',
        seeStem: 'I see ___ used as money.',
        thinkStem: 'I think people changed money because ___ .',
        wonderStem: 'I wonder what money will look like ___ ?'
      },
      dialogicScenes: [
        { title: '1. Before Money Was Money', text: 'Long ago, people used barter — trading fish for grain! Problem: what if the baker didn\'t want your fish?', crowd: 'Problem & Solution: How did coins solve the barter problem?' },
        { title: '2. Lighter & Smarter', text: 'Bags of heavy coins were hard to carry to the market, so people invented paper bills and later plastic cards!', crowd: 'Wh- prompt: Why were paper bills easier than metal coins?' },
        { title: '3. The $100 Bill Choice', text: 'Finding a valuable $100 bill in the park is exciting — should you buy an expensive toy, save it in a jar, or search for the owner?', crowd: 'Distancing: What would YOU do if you found a bill in the park?' }
      ],
      fabFour: {
        predict: 'In 50 years, will people still carry paper bills and metal coins?',
        clarify: 'Explain what "barter" means with a real classroom example.',
        question: 'Ask another team 1 Problem → Solution question about the history of money.',
        summarize: 'Trace how money changed in 3 sentences: First people..., Then they..., Today we...'
      },
      comicPrompts: [
        { panel: 1, label: 'The Problem', frame: 'At the market, my problem is ___ .' },
        { panel: 2, label: 'Smart Trade', frame: 'Instead of barter, I pay the cashier with ___ !' },
        { panel: 3, label: 'Wise Choice', frame: 'I will save ___ in my jar because ___ .' }
      ],
      readAlong: {
        title: 'From Barter to Bank Card',
        sentences: [
          'At the start, people went to the market to barter food and shells.',
          'Trading was hard, so metal coins became a valuable solution.',
          'Heavy coins were not easy to carry far from home.',
          'Soon paper bills and plastic cards made paying the cashier fast.',
          'Whether you spend or save in a jar, smart choices matter most!'
        ]
      },
      realGame: {
        title: 'Time-Travel Money Market Stall',
        desc: 'Run a live market stall across 4 eras — barter goods, count Lydian coins, make paper change, and tap cards for real customers!',
        route: 'games/unit-lab/index.html?unit=g4-u3'
      },
      extraGames: [
        { title: 'Unit 3 Money Lessons', route: 'unit3-g3-lessons/index.html?lesson=1' },
        { title: 'Lantern Floor Duels', route: 'season2/floor.html' }
      ]
    },

    {
      id: 'g4-u4', grade: 4, unit: 4, pages: 'pp. 56–71',
      title: 'We Can Do It',
      theme: 'Championship Court & Backstage Show',
      accent: '#D97706', accentDark: '#92400E', bgTint: '#FFFBEB',
      cover: 'unit4-g4-lessons/art/bg_team_stage.webp',
      bigQuestion: 'How does teamwork help us?',
      readings: [
        { type: 'Nonfiction', title: 'Teamwork Makes the Dream Work', summary: 'How the LA Sparks trusted each other on the basketball court and Chelsea Gray made the championship shot together.' },
        { type: 'Fiction', title: 'Late for the Show', summary: 'A play about young actors stuck on a train platform before curtain call — they team up and perform right on the platform!' }
      ],
      skill: 'Understanding the Sequence of Events',
      skillCue: 'Beginning → Middle (Twist!) → End (Team Win)',
      phonics: { pattern: 'or', label: 'r-controlled or', words: ['sport', 'score', 'perform', 'short', 'storm', 'platform'] },
      vocab: [
        { w: 'teamwork', clue: 'working together toward one shared goal', mp3: 'season2/audio/words/team.mp3' },
        { w: 'court', clue: 'the smooth floor where basketball is played' },
        { w: 'score', clue: 'win points by putting the ball in the hoop' },
        { w: 'championship', clue: 'the big final tournament to win the trophy' },
        { w: 'league', clue: 'a group of sports teams that compete' },
        { w: 'platform', clue: 'the walkway where passengers wait for a train' },
        { w: 'perform', clue: 'act, sing, or play on stage for an audience' },
        { w: 'nervous', clue: 'feeling butterflies in your stomach before a big moment' }
      ],
      seeThinkWonder: {
        prompt: 'A basketball hangs above the hoop with 2 seconds left, while actors in Shakespeare costumes stand on a bustling train platform!',
        seeStem: 'I see ___ getting ready.',
        thinkStem: 'I think teamwork helps them ___ .',
        wonderStem: 'I wonder how they will ___ ?'
      },
      dialogicScenes: [
        { title: '1. Final Seconds on the Court', text: 'One player cannot win a championship alone! On the court, passing and trusting teammates creates the winning score.', crowd: 'Wh- prompt: Why is passing more important than playing alone?' },
        { title: '2. Stuck on the Platform!', text: 'Oh no! The train stops and the young actors feel nervous — they are late for the theatre show!', crowd: 'Open-ended: What creative solution could save their performance?' },
        { title: '3. Showtime Together', text: 'Instead of giving up, the team puts on their costumes and performs right on the platform to huge applause!', crowd: 'Distancing: Tell us one time teamwork saved the day for you!' }
      ],
      fabFour: {
        predict: 'What would happen in "Late for the Show" if the actors argued instead of helping each other?',
        clarify: 'Put the 3 events of "Late for the Show" in exact Beginning → Middle → End order!',
        question: 'Ask another team 1 Sequence question ("What happened right after...?")',
        summarize: 'Connect the basketball team and the theatre cast in 3 sentences.'
      },
      comicPrompts: [
        { panel: 1, label: 'Uh-Oh!', frame: 'We felt nervous because ___ !' },
        { panel: 2, label: 'Team Plan', frame: 'Let\'s work together! You ___ and I will ___ !' },
        { panel: 3, label: 'We Did It!', frame: 'Teamwork helped us ___ and everyone cheered!' }
      ],
      readAlong: {
        title: 'Court and Stage Teamwork',
        sentences: [
          'In every sport league, great teamwork beats playing alone.',
          'Players pass across the court to score the championship shot.',
          'On a train platform, young actors felt nervous before their show.',
          'Time was short, so they teamed up to perform right there!',
          'When friends trust each other, we can do amazing things together!'
        ]
      },
      realGame: {
        title: 'Backstage Show Rush & Team Playbook',
        desc: 'Pack the exact stage costumes, route the train past delays, and run winning team passes from live coach cues!',
        route: 'games/unit-lab/index.html?unit=g4-u4'
      },
      extraGames: [
        { title: 'Courtside to Curtain 3D', route: 'courtside-to-curtain/index.html' },
        { title: 'Lantern Floor Duels', route: 'season2/floor.html' }
      ]
    },

    {
      id: 'g4-u5', grade: 4, unit: 5, pages: 'pp. 72–87',
      title: 'Make Some Noise',
      theme: 'Live Foley Sound Studio & Concert Hall',
      accent: '#0D9488', accentDark: '#115E59', bgTint: '#F0FDFA',
      cover: 'magic-book/art/bg_g4_studio.webp',
      bigQuestion: 'What different types of sounds are in our world?',
      readings: [
        { type: 'Nonfiction', title: 'The Art of Sound', summary: 'Inside a Foley movie studio, sound artists snap lettuce, bang coconuts, and shake metal sheets to record realistic movie effects.' },
        { type: 'Fiction', title: 'Beethoven\'s 9th', summary: 'A moving poem about deaf composer Ludwig van Beethoven feeling the vibrations of his orchestra\'s greatest symphony.' }
      ],
      skill: 'Understanding Cause and Effect',
      skillCue: 'ACTION (Snap lettuce!) → SOUND EFFECT (Sounds like crunching snow/bones!)',
      phonics: { pattern: 'ou', label: 'vowel team ou', words: ['sound', 'loud', 'proud', 'shout', 'count', 'around'] },
      vocab: [
        { w: 'studio', clue: 'a special quiet room where movie sounds and music are recorded' },
        { w: 'realistic', clue: 'sounding or looking just like real life' },
        { w: 'record', clue: 'capture audio onto a microphone and computer' },
        { w: 'composer', clue: 'a musician who writes symphonies and songs', mp3: 'season2/audio/words/composer.mp3' },
        { w: 'orchestra', clue: 'a large group of musicians playing together', mp3: 'season2/audio/words/orchestra.mp3' },
        { w: 'deaf', clue: 'unable to hear sounds with the ears' },
        { w: 'artist', clue: 'a creative maker of sound, music, or visual art' },
        { w: 'knight', clue: 'an armored hero whose footsteps clank in movies' }
      ],
      seeThinkWonder: {
        prompt: 'A movie studio table holds two coconut shells, crisp lettuce, shiny keys, and a giant metal sheet next to a microphone!',
        seeStem: 'I see ___ on the Foley table.',
        thinkStem: 'I think ___ makes the sound of ___ .',
        wonderStem: 'I wonder how Beethoven ___ ?'
      },
      dialogicScenes: [
        { title: '1. Foley Magic Secrets', text: 'Shh! In the studio, Foley artists tap coconut shells for horse hooves, crunch lettuce for footsteps, and shake metal for thunder!', crowd: 'Cause & Effect: What happens when you tap two coconut shells together?' },
        { title: '2. Recording Movie Action', text: 'Why don\'t filmmakers just use real rain or knights? Recording in a quiet studio makes every sound crisp and realistic!', crowd: 'Open-ended: What everyday classroom object could sound like rain?' },
        { title: '3. Beethoven\'s Proud Symphony', text: 'Even after composer Beethoven became deaf, he imagined every note inside his head and led a huge orchestra to thunderous applause!', crowd: 'Distancing: What sound in the world makes you feel happiest?' }
      ],
      fabFour: {
        predict: 'If a movie had ZERO sound effects or music, how would an exciting chase scene feel?',
        clarify: 'Match 2 Foley props to their realistic movie sound (Cause → Effect).',
        question: 'Ask another team 1 "How did..." question about Foley artists or Beethoven.',
        summarize: 'Summarize "The Art of Sound" and "Beethoven\'s 9th" in 3 sentences.'
      },
      comicPrompts: [
        { panel: 1, label: 'In the Studio', frame: 'Shh! We are recording a ___ sound in the studio!' },
        { panel: 2, label: 'Foley Trick', frame: 'When I ___ , it sounds just like ___ !' },
        { panel: 3, label: 'Bravo!', frame: 'The crowd cheered so loud — I felt proud because ___ !' }
      ],
      readAlong: {
        title: 'Magic Sounds All Around',
        sentences: [
          'Inside a quiet studio, Foley artists record realistic movie sounds.',
          'Tap two coconuts for a horse, or shake metal for loud thunder!',
          'Great composer Beethoven could not hear the sound around him.',
          'Still, he felt the beat and led a huge orchestra with a proud heart.',
          'Count the sounds around you — every sound tells a story!'
        ]
      },
      realGame: {
        title: 'Live Foley Movie Sound Mixer',
        desc: 'Watch a live movie script cue roll in and trigger the exact real studio MP3 props (coconuts, lettuce, thunder, swords, keys) right on beat!',
        route: 'games/unit-lab/index.html?unit=g4-u5'
      },
      extraGames: [
        { title: 'Unit 5 Magic Book 3D Reader', route: 'magic-book/index.html?grade=4' },
        { title: 'Foley Studio Interactive', route: 'foley-studio/index.html' }
      ]
    },

    {
      id: 'g4-u6', grade: 4, unit: 6, pages: 'pp. 88–103',
      title: 'That Looks Good',
      theme: 'Little Chef\'s Kitchen & Young Chefs Café',
      accent: '#EA580C', accentDark: '#9A3412', bgTint: '#FFF7ED',
      cover: 'studio/art/u6_g4_chef.webp',
      bigQuestion: 'Why is food important?',
      readings: [
        { type: 'Fiction', title: 'Little Chef', summary: 'Marisa, Carlo, and Amy have 60 minutes to make the best dessert. When Marisa\'s Caramel Tower collapses, grandpa\'s advice inspires her winning "Lemonade"!' },
        { type: 'Nonfiction', title: 'Too Young to Cook? True Stories of Young Chefs', summary: '4-year-old Mikaila Ulmer created Me & the Bees flaxseed lemonade to help bees, and 14-year-old Fraser Doherty created no-extra-sugar SuperJam and Tea Parties for elderly people.' }
      ],
      skill: 'Scanning for Specific Information',
      skillCue: 'Zip your eyes fast for NAMES, NUMBERS, and INGREDIENTS — then read that whole sentence!',
      phonics: { pattern: 'final -old', label: 'final -old', words: ['cold', 'gold', 'sold', 'old', 'told', 'hold', 'fold'] },
      vocab: [
        { w: 'delicious', clue: 'tasting wonderfully yummy' },
        { w: 'frozen', clue: 'turned solid and icy cold (like Amy\'s Frozen Tree)' },
        { w: 'caramel', clue: 'sweet golden-brown melted sugar sauce' },
        { w: 'winner', clue: 'the person who comes in first place' },
        { w: 'advice', clue: 'helpful wise words from someone who cares (like Marisa\'s grandpa)' },
        { w: 'successful', clue: 'doing very well and reaching a big goal' },
        { w: 'flaxseed', clue: 'tiny healthy seeds used in Mikaila\'s lemonade' },
        { w: 'cookbook', clue: 'a book full of recipes and cooking steps' },
        { w: 'experimented', clue: 'tried new mixes to see what worked best' },
        { w: 'discovered', clue: 'found out something new for the first time' },
        { w: 'elderly', clue: 'older people (Fraser hosts free SuperJam Tea Parties for them!)' }
      ],
      seeThinkWonder: {
        prompt: 'A bustling sunny kitchen counter holds melted caramel, pineapple ice cream, fresh lemons, honey jars, and berry jam!',
        seeStem: 'I see ___ on the kitchen counter.',
        thinkStem: 'I think the young chef is making ___ .',
        wonderStem: 'I wonder how a kid can ___ ?'
      },
      dialogicScenes: [
        { title: '1. The 60-Minute Bake-Off (Little Chef)', text: 'Amy builds The Frozen Tree (pineapple ice cream, strawberries, lemon juice). Carlo bakes Too Much Chocolate Cake. Marisa\'s Caramel Tower crashes with 20 minutes left!', crowd: 'Open-ended: What advice did Marisa\'s grandpa give her?' },
        { title: '2. Sweet Comeback!', text: '"When life gives you lemons, make lemonade!" Marisa adds more caramel and a pinch of salt to create a brand-new dessert called Lemonade — and wins Little Chef!', crowd: 'Scan fast: What were all 4 dessert names in the story?' },
        { title: '3. Real Young Chefs Helping Others', text: 'At age 4, Mikaila Ulmer made Me & the Bees flaxseed lemonade to help bees. At age 14, Fraser Doherty discovered no-extra-sugar SuperJam and hosted Tea Parties for elderly neighbors!', crowd: 'Distancing: What recipe does YOUR family love, and who could you share it with?' }
      ],
      fabFour: {
        predict: 'If Marisa had panicked when her Caramel Tower fell, how would the show have ended?',
        clarify: 'Scan fast for 3 numbers: How old was Mikaila? How old was Fraser? How many minutes did the Little Chef show last?',
        question: 'Ask another team 1 Scanning question ("Who made...?" / "What ingredients are in...?")',
        summarize: 'Tell how Marisa, Mikaila, and Fraser ALL learned from grandparents and used food creatively!'
      },
      comicPrompts: [
        { panel: 1, label: 'My Recipe', frame: 'Welcome to my kitchen! Today I am making ___ .' },
        { panel: 2, label: 'The Ingredients', frame: 'I mix ___ , ___ , and ___ (cold/sweet/fresh)!' },
        { panel: 3, label: 'Sharing Food', frame: 'Food is important because it helps us ___ !' }
      ],
      readAlong: {
        title: 'Young Chefs Never Give Up',
        sentences: [
          'Marisa told herself to stay brave when her tall caramel tower fell.',
          'She followed her grandpa\'s wise advice and made a delicious winner.',
          'Young Mikaila used an old cookbook to mix cold honey and flaxseed lemonade.',
          'Fraser experimented with fruit jam and sold SuperJam in stores everywhere.',
          'He even hosted warm tea parties to help elderly people feel happy!'
        ]
      },
      realGame: {
        title: 'Little Chef\'s Kitchen Rush',
        desc: 'Scan live orders for Marisa\'s Caramel Tower & Lemonade, Amy\'s Frozen Tree, Carlo\'s Chocolate Cake, Mikaila\'s Bee Lemonade & Fraser\'s SuperJam — mix, plate, and serve!',
        route: 'games/little-chef/index.html'
      },
      extraGames: [
        { title: 'Lantern Floor (Now with Unit 6!)', route: 'season2/floor.html' },
        { title: 'Slingshot Pro (Unit 6 Set)', route: 'games/slingshot2d/index.html' }
      ]
    }
  ];

  function byGrade(grade) {
    var g = Number(grade) || 3;
    return UNITS.filter(function (u) { return u.grade === g; }).sort(function (a, b) { return a.unit - b.unit; });
  }

  function byId(id) {
    var k = String(id || '').toLowerCase();
    for (var i = 0; i < UNITS.length; i++) {
      if (UNITS[i].id === k) return UNITS[i];
    }
    return null;
  }

  function tokenizeReadAlong(sentence, phonicsPattern) {
    var raw = String(sentence || '').trim();
    if (!raw) return [];
    var pat = String(phonicsPattern || '').replace(/^final\s+/i, '').replace(/^-|-$/g, '').toLowerCase();
    return raw.split(/\s+/).map(function (tok, idx) {
      var clean = tok.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '').toLowerCase();
      var isPhonics = false;
      if (pat && clean.length >= pat.length) {
        if (String(phonicsPattern || '').indexOf('-') === 0 || /^final\s+/i.test(String(phonicsPattern || ''))) {
          isPhonics = clean.endsWith(pat);
        } else if (String(phonicsPattern || '').endsWith('-')) {
          isPhonics = clean.startsWith(pat);
        } else {
          isPhonics = clean.indexOf(pat) >= 0;
        }
      }
      return { index: idx, text: tok, clean: clean, isPhonics: isPhonics };
    });
  }

  return {
    UNITS: UNITS,
    byGrade: byGrade,
    byId: byId,
    tokenizeReadAlong: tokenizeReadAlong
  };
});
