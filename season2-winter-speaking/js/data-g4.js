/* ============================================================================
   GRADE 4 (4A / 4B) — DREAM WINTER WEEKEND & SNOW MYSTERY (60-MIN HARD SHOW)
   ============================================================================ */
window.WINTER_LESSONS = window.WINTER_LESSONS || {};
window.WINTER_LESSONS.g4 = {
  id: 'g4',
  badge: 'Grade 4 · 60-Min Hard Speaking Show',
  title: 'My Dream Winter Weekend & Snow Mystery',
  subtitle: 'Crack a true 6-clue logic mystery, run follow-up interviews, survive improv twists & bowl in 3D!',
  heroArt: 'art/g4_hero_weekend.webp',
  finishArt: 'art/g4_victory_globe.webp',
  introVideo: '../season2/video/mystery-intro.mp4',
  totalMins: 60,
  blocks: [
    {
      id: 'qwords',
      short: 'Q-Words',
      title: 'Question Words Detective Sprint (10 Hard Challenges)',
      mins: 5,
      kicker: 'Block 1 · 5 Min · Zero-Hint Warm-Up',
      sub: 'No hints! Deduce the exact Question Word from tricky detective & weekend answers!',
      art: 'art/g4_hero_weekend.webp',
      voiceIntro: 'g4_intro',
      questions: [
        { q: '____ red wool mitten was dropped next to the velvet pedestal?', clue: 'Answer: "It was Penguin Skier’s red wool mitten."', ans: 'Whose', opts: ['Whose', 'Who', 'Which', 'What'] },
        { q: '____ did the suspect stay inside the lodge lobby?', clue: 'Answer: "For less than three minutes."', ans: 'How long', opts: ['How long', 'When', 'How often', 'How many'] },
        { q: '____ do you go ice skating in winter?', clue: 'Answer: "Twice a month with my cousins."', ans: 'How often', opts: ['How often', 'How long', 'When', 'How much'] },
        { q: '____ trail leads faster to the summit — the pine trail or the lake trail?', clue: 'Answer: "The pine trail is much faster!"', ans: 'Which', opts: ['Which', 'Where', 'What', 'Who'] },
        { q: '____ happened right after the lobby clock struck 4:15 PM?', clue: 'Answer: "The glass case clicked open and the snow globe vanished!"', ans: 'What', opts: ['What', 'Why', 'When', 'Where'] },
        { q: '____ couldn’t Chef Fox be in the lobby at 4:15 PM?', clue: 'Answer: "Because he was stirring soup in front of four guests!"', ans: 'Why', opts: ['Why', 'Who', 'What', 'When'] },
        { q: '____ witnesses saw Owl Librarian upstairs?', clue: 'Answer: "Three reliable witnesses saw Owl Librarian."', ans: 'How many', opts: ['How many', 'How much', 'Who', 'Which'] },
        { q: '____ did the snowy bootprints suddenly stop?', clue: 'Answer: "Right underneath the frosted side window!"', ans: 'Where', opts: ['Where', 'When', 'Why', 'Whose'] },
        { q: '____ carries a brass master key to the glass display case?', clue: 'Answer: "Only lodge staff members carry a brass key."', ans: 'Who', opts: ['Who', 'Whose', 'Which', 'What'] },
        { q: '____ did Bear Baker finish frosting the cinnamon rolls?', clue: 'Answer: "At four o’clock sharp, fifteen minutes before the theft."', ans: 'When', opts: ['When', 'How long', 'Where', 'Why'] }
      ],
      guide: 'Teacher Says: "Hard mode — 10 tricky Question Words including Whose, How long, How often, and Which! Teams must explain WHY the other choices fail!"'
    },
    {
      id: 'hook',
      short: 'Weekend',
      title: 'Dream Weekend Planner & Memory Sentence Challenge',
      mins: 8,
      kicker: 'Block 2 · 8 Min · Complex Sentences & Memory',
      sub: 'Listen once, then HIDE THE SENTENCE and challenge teams to speak the full 2-clause sentence!',
      art: 'art/g4_weekend_activities.webp',
      items: [
        { word: 'Go Skiing', price: 'Saturday AM', trap: 'Skiing.', star: 'On Saturday morning, I want to go skiing down the pine trail before it gets crowded.', audio: 'g4_act_01' },
        { word: 'Build a Snowman', price: 'Outdoors', trap: 'Snowman.', star: 'My cousin and I want to build a giant snowman so we can take a funny photo.', audio: 'g4_act_02' },
        { word: 'Drink Hot Cocoa', price: 'Cozy Break', trap: 'Hot cocoa.', star: 'After playing outside in the freezing wind, we always drink hot cocoa by the fireplace.', audio: 'g4_act_03' },
        { word: 'Play Board Games', price: 'Sunday PM', trap: 'Board games.', star: 'If it snows too heavily on Sunday afternoon, our family plays board games together.', audio: 'g4_act_04' },
        { word: 'Watch a Movie', price: 'Evening', trap: 'Movie.', star: 'In the evening, we want to watch an adventure movie because we will be tired from skiing.', audio: 'g4_act_05' },
        { word: 'Visit Grandparents', price: 'Family', trap: 'Grandma.', star: 'On Saturday afternoon, I want to visit my grandparents so we can bake cinnamon bread.', audio: 'g4_act_06' },
        { word: 'Go Ice Skating', price: 'Frozen Pond', trap: 'Ice skating.', star: 'I love ice skating on the frozen pond even though I sometimes slip and laugh!', audio: 'g4_act_07' },
        { word: 'Pack a Suitcase', price: 'Trip Prep', trap: 'Suitcase.', star: 'Before we leave for the lodge, I must pack waterproof boots, wool mittens, and a scarf.', audio: 'g4_act_08' }
      ],
      tileSnap: [
        { prompt: 'Weekend plan with "before":', chunks: ['On Saturday morning,', 'I want to', 'go skiing', 'before it gets', 'crowded.'] },
        { prompt: 'Weather condition with "if":', chunks: ['If it snows', 'heavily on Sunday,', 'our family', 'plays board games', 'together.'] },
        { prompt: 'Report your buddy:', chunks: ['My buddy wants', 'to build a snowman', 'because it is', 'exciting and', 'creative!'] },
        { prompt: 'Mystery deduction:', chunks: ['Based on Clue 3,', 'only Penguin Skier', 'had pine needles', 'and ski wax', 'on their boots.'] },
        { prompt: '3-Finger Story ending:', chunks: ['Penguin Skier', 'borrowed the globe', 'to decorate', 'the surprise', 'Lantern Party!'] }
      ],
      guide: 'Teacher Says: "Notice our Grade 4 connectors: BEFORE, AFTER, SO, IF, BECAUSE! Switch to the 2D TILE-SNAP GAME tab so teams race to snap complex sentences in order!"'
    },
    {
      id: 'pair',
      short: 'Interview',
      title: 'Deep Stand-Up Interview · Ask + Follow-Up Challenge!',
      mins: 12,
      kicker: 'Block 3 · 12 Min · 2-Layer Partner Interviews',
      sub: 'Ask 1 main question + its MANDATORY FOLLOW-UP! Interview 3 buddies & report 3 facts in 3rd person!',
      art: 'art/g4_hero_weekend.webp',
      mode: 'interview',
      timerSec: 240,
      questions: [
        { num: 1, q: 'What do you want to do on Saturday?  →  Follow-up: "Who will you go with and why?"', audio: 'g4_int_01' },
        { num: 2, q: 'Where would you travel this winter?  →  Follow-up: "How long would you stay there?"', audio: 'g4_int_02' },
        { num: 3, q: 'What if a blizzard cancels outdoor plans?  →  Follow-up: "What will you do inside instead?"', audio: 'g4_int_03' },
        { num: 4, q: 'What warm winter meal do you love?  →  Follow-up: "Can you cook or make it yourself?"', audio: 'g4_int_04' },
        { num: 5, q: 'Which 3 things MUST you pack for snow?  →  Follow-up: "Which one is most important?"', audio: 'g4_int_05' },
        { num: 6, q: 'Would you rather ski or ice skate?  →  Follow-up: "Why is that one better for you?"', audio: 'g4_int_06' }
      ],
      tiers: [
        { lvl: '★ Explorers', cls: 't1', text: 'Report: "[Name] wants to [activity] with [person]."' },
        { lvl: '★★ Detectives', cls: 't2', text: 'Report: "[Name] would travel to [place] for [time], and if it snows they will [indoor plan]."' },
        { lvl: '★★★ Star Authors', cls: 't3', text: 'Compare TWO buddies: "[Name 1] prefers skiing, whereas [Name 2] prefers ice skating because..."' }
      ],
      guide: 'Teacher Says: "No 1-question interviews! Every buddy MUST ask the Follow-Up arrow question too! When the 4:00 bell rings, Star Authors compare TWO different classmates using \'whereas\'!"'
    },
    {
      id: 'group',
      short: '6-Clue Case',
      title: 'HARD 6-Clue Logic Mystery · Who Took the Golden Snow Globe?',
      mins: 12,
      kicker: 'Block 4 · 12 Min · True Deduction (No Clue Names the Culprit!)',
      sub: 'Combine ALL 6 clues! Cross out 3 innocent suspects with PROOF before tapping Reveal Solution!',
      artPedestal: 'art/g4_mystery_pedestal.webp',
      artSuspects: 'art/g4_suspects_scene.webp',
      mode: 'mystery',
      suspects: [
        { id: 'fox', name: 'Chef Fox', role: 'Oven Mitts · Has Key', img: 'art/sus_fox.webp', isCulprit: false, alibiFail: 'Check Clue 2 & Clue 5! Chef Fox wears oven mitts (not red wool) and was stirring soup with witnesses at 4:15 PM!' },
        { id: 'owl', name: 'Owl Librarian', role: 'Blue Scarf · No Key', img: 'art/sus_owl.webp', isCulprit: false, alibiFail: 'Check Clue 1 & Clue 4! Owl Librarian has NO brass key and was reading aloud upstairs with 3 witnesses!' },
        { id: 'penguin', name: 'Penguin Skier', role: 'Red Mittens · Has Key', img: 'art/sus_penguin.webp', isCulprit: true, alibiFail: '' },
        { id: 'bear', name: 'Bear Baker', role: 'Flour Apron · Has Key', img: 'art/sus_bear.webp', isCulprit: false, alibiFail: 'Check Clue 3 & Clue 5! Zero flour or cinnamon on the footprints, and Bear Baker was frosting cakes at 4:15 PM!' }
      ],
      clues: [
        { id: 1, title: 'Clue 1 · Exact Time (4:15 PM)', text: 'The glass display case was unlocked silently at 4:15 PM — NOT smashed! The culprit MUST carry a brass lodge key.', audio: 'g4_hclue_01' },
        { id: 2, title: 'Clue 2 · The Red Wool Thread', text: 'A single red wool thread snagged on the brass lock. Whoever opened the case wears red wool — NOT oven mitts or flour aprons!', audio: 'g4_hclue_02' },
        { id: 3, title: 'Clue 3 · Fresh Pine & Ski Wax', text: 'The snowy bootprints smelled strongly of pine needles and ski wax — zero kitchen spices, zero cinnamon flour!', audio: 'g4_hclue_03' },
        { id: 4, title: 'Clue 4 · Upstairs Witness', text: 'Three guests confirmed that the library stayed quiet with its keeper reading aloud from 4:00 PM to 4:30 PM.', audio: 'g4_hclue_04' },
        { id: 5, title: 'Clue 5 · Kitchen & Bakery Check', text: 'Both kitchen chefs were seen frosting cakes and stirring soup together when the 4:15 PM chime rang!', audio: 'g4_hclue_05' },
        { id: 6, title: 'Clue 6 · The Secret Party Note', text: 'A note taped under the velvet cushion read: "Look outside at the Ski Deck Lantern Party at 5:00 PM for a glowing surprise!"', audio: 'g4_hclue_06' }
      ],
      solveAudio: 'g4_hsolve',
      threeFinger: 'PROOF & 3-FINGER STORY: Only Penguin Skier has a Brass Key + Red Wool + Pine/Ski Wax + NO 4:15 PM Alibi! They borrowed the globe for the surprise 5:00 PM Lantern Party on the Ski Deck!',
      guide: 'Teacher Says: "HARD LOGIC! Notice NO clue says Penguin Skier’s name! Unlock Clues 1–6 one by one. After EVERY clue, ask: Who does this rule out and WHY? Require \'Because Clue X says...\' before crossing out a suspect!"'
    },
    {
      id: 'game3d',
      short: '3D Bowling',
      title: 'Flagship 3D Arena · Hard Strike Club Bowling Showdown',
      mins: 11,
      kicker: 'Block 5 · 11 Min · 16 Logic & Grammar Questions + 3D Bowling',
      sub: 'Master irregular past tense, 3rd-person reporting, and logic clues to earn your 3D strike!',
      iframeUrl: '../games/bowling3d/index.html?teams=4&rounds=2&board=1&set=s2-g4-winter-mystery',
      gameName: 'Strike Club Bowling 3D',
      guide: 'Teacher Says: "16 harder questions pre-loaded! Teams must explain the grammar or logic rule out loud before bowling their 3D strike!"'
    },
    {
      id: 'showdown',
      short: 'Improv+',
      title: 'Hard Improv Role-Play · 5-Line Scenes + LIVE TWIST BUTTON!',
      mins: 7,
      kicker: 'Block 6 · 7 Min · Live Theatre + Surprise Mid-Scene Twist',
      sub: 'Prep your 4-line scene in 90s — then the teacher drops a LIVE TWIST halfway through!',
      art: 'art/g4_scene_cards.webp',
      mode: 'scene-cards',
      timerSec: 90,
      scenes: [
        {
          title: 'Scene 1 · Stuck on the Snowy Ski Lift',
          setup: 'The ski lift suddenly stops 10 meters above the pine trees and you dropped one glove!',
          lines: [
            '1. "Hold on! Why did the ski lift just stop?!"',
            '2. "Oh no! I dropped my ___ into the deep snow below!"',
            '3. "Don’t panic! Let’s wave to the ski patrol and ___!"',
            '4. Improvise your rescue ending!'
          ],
          twist: 'LIVE TWIST! A friendly snow-owl swoops by carrying your missing glove — talk to it!',
          audio: 'g4_scene_01'
        },
        {
          title: 'Scene 2 · New Year Countdown Glitch',
          setup: 'It is 15 seconds to midnight under the lanterns, and the Giant Clock suddenly freezes!',
          lines: [
            '1. "Wait a second! The giant lantern clock stopped at 11:59!"',
            '2. "Before midnight, what is your biggest wish for next year?"',
            '3. "I want to ___ because ___, so we MUST fix the clock!"',
            '4. Count down together: 5, 4, 3, 2, 1!'
          ],
          twist: 'LIVE TWIST! The clock ONLY restarts if every actor says 1 thing they are thankful for!',
          audio: 'g4_scene_02'
        },
        {
          title: 'Scene 3 · Mountain Chalet Café Mix-Up',
          setup: 'Your hungry ski team ordered warm drinks, but the waiter speaks super fast and mixes up the bill!',
          lines: [
            '1. "Excuse me, we ordered ___ and ___, not cold ice water!"',
            '2. "I am so sorry! How many cups did your table ask for?"',
            '3. "Could you also tell us how much it costs altogether?"',
            '4. Fix the order politely and thank each other!'
          ],
          twist: 'LIVE TWIST! You open your backpack and realize you left your wallet at the lodge!',
          audio: 'g4_scene_03'
        },
        {
          title: 'Scene 4 · The Mystery Crate on the Porch',
          setup: 'Knock, knock! A giant shaking wooden crate sits in the snow outside the lodge door!',
          lines: [
            '1. "Shhh! Listen — something inside that wooden crate is tapping!"',
            '2. "Look at the snowy tracks around it. Who left it here?"',
            '3. "Should we open it now or call the lodge manager first?"',
            '4. Open it together and react to what jumps out!'
          ],
          twist: 'LIVE TWIST! Suddenly ALL the lodge lights go out — finish the scene in the dark!',
          audio: 'g4_scene_04'
        }
      ],
      guide: 'Teacher Says: "Let teams act their first 2 lines, THEN slam the gold DROP LIVE TWIST button! They must react in English on the spot without freezing — huge applause for brave improvisers!"'
    },
    {
      id: 'exit',
      short: 'Exit',
      title: '3-Sentence Mini-Paragraph & Golden Globe Finale',
      mins: 5,
      kicker: 'Block 7 · 5 Min · Independent Writing & Writing XP',
      sub: 'Word Bank starts HIDDEN! Write a 3-sentence weekend story using First, Then, Finally & because!',
      art: 'art/g4_victory_globe.webp',
      voice: 'g4_exit',
      starter: 'First, on Saturday I want to ________.  Then, we will ________ with ________.  Finally, I love winter weekends because ________.',
      wordBank: ['go skiing', 'build a snowman', 'drink hot cocoa', 'play board games', 'watch a movie', 'go ice skating', 'visit my grandparents', 'before it snows', 'it is thrilling', 'whereas'],
      bonus: 'Star Author Bonus: Add a 4th sentence explaining who took the Golden Snow Globe and WHY!',
      guide: 'Teacher Says: "Word Bank starts hidden! Challenge Grade 4 to write 3 full connected sentences independently. Check: Capitals, Spaces, BECAUSE, and 3 Full Stops before awarding Writing XP!"'
    }
  ],
  differentiation: [
    '★ Explorers: Toggle Word Bank ON in Block 7, write 2 clear sentences, and ask 1 main + 1 follow-up question with a buddy.',
    '★★ Detectives: Combine 2+ clues to cross out suspects using "Because Clue X says...", and survive the Mid-Scene Twist!',
    '★★★ Star Authors: Compare 2 buddies with "whereas", rebuild Block 2 sentences with Hide Sentence ON, and write the 4-sentence Bonus Exit!'
  ]
};
