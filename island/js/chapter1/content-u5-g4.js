/* Lantern Island · Chapter 1 · GRADE 4 — Global Readings 3, Unit 5 "Make Some Noise" (pp. 72–87)
   Words: knight, swords, realistic, artist, record, voices, studio, composer, eagle, bends, knees, deaf;
   sound words BUZZ / CRUNCH / SQUEAK; ou words (loud, sound, count, outside, house). Written by Claude 27 Nov 2026. */
(function (root) {
  'use strict';
  var DATA = {
    "grade": 4,
    "chapterId": "lantern_ch1_u5",
    "chapterTitle": "Lantern Island · Chapter 1: The Lost Treasure Map",
    "themeTitle": "Global Readings 3 · Unit 5: Make Some Noise",
    "stops": [
      {
        "stopNum": 1,
        "clueId": "u5g4_c1",
        "stopName": "Benbow's Movie Campfire",
        "title": "Map Piece 1: The Movie Knight",
        "bookPage": "Global Readings 3, Unit 5, pp. 74–75",
        "npc": {
          "id": "benbow",
          "name": "Benbow",
          "art": "c_benbow",
          "happy": "c_benbow_happy"
        },
        "companion": {
          "id": "flint",
          "name": "Flint the Parrot",
          "art": "c_flint",
          "happy": "c_flint_happy"
        },
        "introLine": "Welcome, explorer! Benbow loves movies. Let's find out how movie sounds are made!",
        "flintWord": "Listen carefully! Which one is right?",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g4_s1_r1",
            "speaker": "Benbow",
            "promptIcon": "🏰⚔️",
            "promptText": "A knight runs through a castle. What do the two men pull out?",
            "speakText": "What do they pull out?",
            "slowText": "What ... do ... they ... pull ... out?",
            "hint": "They fight with them. Clang!",
            "correct": {
              "text": "swords",
              "icon": "⚔️",
              "speak": "swords"
            },
            "options": [
              {
                "text": "swords",
                "icon": "⚔️",
                "speak": "swords"
              },
              {
                "text": "books",
                "icon": "📚",
                "speak": "books"
              },
              {
                "text": "flowers",
                "icon": "🌸",
                "speak": "flowers"
              }
            ]
          },
          {
            "id": "u5g4_s1_r2",
            "speaker": "Benbow",
            "promptIcon": "🎬",
            "promptText": "But this is not a real castle. What is it?",
            "speakText": "Is it a real castle?",
            "slowText": "Is ... it ... a ... real ... castle?",
            "hint": "People watch it on a big screen.",
            "correct": {
              "text": "It is a movie.",
              "icon": "🎬",
              "speak": "It is a movie."
            },
            "options": [
              {
                "text": "It is a movie.",
                "icon": "🎬",
                "speak": "It is a movie."
              },
              {
                "text": "It is a zoo.",
                "icon": "🦁",
                "speak": "It is a zoo."
              },
              {
                "text": "It is a school.",
                "icon": "🏫",
                "speak": "It is a school."
              }
            ]
          },
          {
            "id": "u5g4_s1_r3",
            "speaker": "Benbow",
            "promptIcon": "🪵",
            "promptText": "What is the castle made of?",
            "speakText": "What is the castle made of?",
            "slowText": "What ... is ... the ... castle ... made ... of?",
            "hint": "It is not stone. It comes from trees.",
            "correct": {
              "text": "wood",
              "icon": "🪵",
              "speak": "wood"
            },
            "options": [
              {
                "text": "wood",
                "icon": "🪵",
                "speak": "wood"
              },
              {
                "text": "gold",
                "icon": "🪙",
                "speak": "gold"
              },
              {
                "text": "ice",
                "icon": "🧊",
                "speak": "ice"
              }
            ]
          },
          {
            "id": "u5g4_s1_r4",
            "speaker": "Benbow",
            "promptIcon": "🎧",
            "promptText": "A Foley artist puts special ___ into movies.",
            "speakText": "A Foley artist puts special sounds into movies.",
            "slowText": "A ... Foley ... artist ... puts ... special ... sounds ... into ... movies.",
            "hint": "You hear them with your ears.",
            "correct": {
              "text": "sounds",
              "icon": "🔊",
              "speak": "sounds"
            },
            "options": [
              {
                "text": "sounds",
                "icon": "🔊",
                "speak": "sounds"
              },
              {
                "text": "pictures",
                "icon": "🖼️",
                "speak": "pictures"
              },
              {
                "text": "sweets",
                "icon": "🍬",
                "speak": "sweets"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g4_s1_star1",
            "promptIcon": "🎧🎬",
            "promptText": "Build the sentence and say it:",
            "speakText": "A Foley artist is a sound artist.",
            "targetSentence": "A Foley artist is a sound artist.",
            "words": [
              "A",
              "Foley",
              "artist",
              "is",
              "a",
              "sound",
              "artist."
            ],
            "distractors": [
              "knight"
            ],
            "allowSpeak": true,
            "hint": "Start with \"A Foley artist\"."
          },
          {
            "id": "u5g4_s1_star2",
            "promptIcon": "⚔️🔊",
            "promptText": "Build the sentence and say it:",
            "speakText": "The swords crash together.",
            "targetSentence": "The swords crash together.",
            "words": [
              "The",
              "swords",
              "crash",
              "together."
            ],
            "distractors": [
              "castle"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The swords\"."
          }
        ]
      },
      {
        "stopNum": 2,
        "clueId": "u5g4_c2",
        "stopName": "Silver's Sound Studio",
        "title": "Map Piece 2: The Foley Studio",
        "bookPage": "Global Readings 3, Unit 5, pp. 76–77",
        "npc": {
          "id": "silver",
          "name": "Silver the Cook",
          "art": "c_silver",
          "happy": "c_silver_happy"
        },
        "companion": {
          "id": "benbow",
          "name": "Benbow",
          "art": "c_benbow",
          "happy": "c_benbow_happy"
        },
        "introLine": "Ahoy! My kitchen is a sound studio today. Can you guess my sound tricks?",
        "flintWord": "Try again, explorer!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g4_s2_r1",
            "speaker": "Silver the Cook",
            "promptIcon": "🥥🥥",
            "promptText": "Two pieces of coconut banged together sound like a...",
            "speakText": "What do two coconuts sound like?",
            "slowText": "What ... do ... two ... coconuts ... sound ... like?",
            "hint": "It has four legs: clip-clop!",
            "correct": {
              "text": "horse walking",
              "icon": "🐴",
              "speak": "horse walking"
            },
            "options": [
              {
                "text": "horse walking",
                "icon": "🐴",
                "speak": "horse walking"
              },
              {
                "text": "bee buzzing",
                "icon": "🐝",
                "speak": "bee buzzing"
              },
              {
                "text": "glass breaking",
                "icon": "🪟",
                "speak": "glass breaking"
              }
            ]
          },
          {
            "id": "u5g4_s2_r2",
            "speaker": "Silver the Cook",
            "promptIcon": "🥬",
            "promptText": "A head of lettuce can make a soft...",
            "speakText": "What sound can lettuce make?",
            "slowText": "What ... sound ... can ... lettuce ... make?",
            "hint": "It is page 77. Crunch, crunch!",
            "correct": {
              "text": "crunch",
              "icon": "🥬",
              "speak": "crunch"
            },
            "options": [
              {
                "text": "crunch",
                "icon": "🥬",
                "speak": "crunch"
              },
              {
                "text": "punch",
                "icon": "👊",
                "speak": "punch"
              },
              {
                "text": "thunder",
                "icon": "⛈️",
                "speak": "thunder"
              }
            ]
          },
          {
            "id": "u5g4_s2_r3",
            "speaker": "Silver the Cook",
            "promptIcon": "🪑",
            "promptText": "An old chair can make a loud...",
            "speakText": "What sound can an old chair make?",
            "slowText": "What ... sound ... can ... an ... old ... chair ... make?",
            "hint": "A mouse makes this sound too.",
            "correct": {
              "text": "squeak",
              "icon": "🐭",
              "speak": "squeak"
            },
            "options": [
              {
                "text": "squeak",
                "icon": "🐭",
                "speak": "squeak"
              },
              {
                "text": "splash",
                "icon": "💦",
                "speak": "splash"
              },
              {
                "text": "roar",
                "icon": "🦁",
                "speak": "roar"
              }
            ]
          },
          {
            "id": "u5g4_s2_r4",
            "speaker": "Silver the Cook",
            "promptIcon": "📖",
            "promptText": "A big book closing quickly can sound like a...",
            "speakText": "What does a big book closing sound like?",
            "slowText": "What ... does ... a ... big ... book ... closing ... sound ... like?",
            "hint": "A boxer does it with a hand.",
            "correct": {
              "text": "punch",
              "icon": "👊",
              "speak": "punch"
            },
            "options": [
              {
                "text": "punch",
                "icon": "👊",
                "speak": "punch"
              },
              {
                "text": "song",
                "icon": "🎵",
                "speak": "song"
              },
              {
                "text": "whisper",
                "icon": "🤫",
                "speak": "whisper"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g4_s2_star1",
            "promptIcon": "🎙️",
            "promptText": "Build the sentence and say it:",
            "speakText": "Foley artists work in a special studio.",
            "targetSentence": "Foley artists work in a special studio.",
            "words": [
              "Foley",
              "artists",
              "work",
              "in",
              "a",
              "special",
              "studio."
            ],
            "distractors": [
              "castle"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Foley artists work\"."
          },
          {
            "id": "u5g4_s2_star2",
            "promptIcon": "🔊",
            "promptText": "Build the sentence and say it:",
            "speakText": "They make new sounds.",
            "targetSentence": "They make new sounds.",
            "words": [
              "They",
              "make",
              "new",
              "sounds."
            ],
            "distractors": [
              "swords"
            ],
            "allowSpeak": true,
            "hint": "Start with \"They make\"."
          }
        ]
      },
      {
        "stopNum": 3,
        "clueId": "u5g4_c3",
        "stopName": "Captain Billy's Noisy Boat",
        "title": "Map Piece 3: Sound Words",
        "bookPage": "Global Readings 3, Unit 5, pp. 78–79",
        "npc": {
          "id": "billy",
          "name": "Captain Billy",
          "art": "c_billy",
          "happy": "c_billy_happy"
        },
        "companion": {
          "id": "silver",
          "name": "Silver the Cook",
          "art": "c_silver",
          "happy": "c_silver_happy"
        },
        "introLine": "Har har! My boat is full of noises. Listen and choose the right sound word!",
        "flintWord": "Listen one more time!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g4_s3_r1",
            "speaker": "Captain Billy",
            "promptIcon": "🐝",
            "promptText": "A bee flies past your ear. What sound does it make?",
            "speakText": "What sound does a bee make?",
            "slowText": "What ... sound ... does ... a ... bee ... make?",
            "hint": "Bzzzzz...",
            "correct": {
              "text": "BUZZ!",
              "icon": "🐝",
              "speak": "BUZZ!"
            },
            "options": [
              {
                "text": "BUZZ!",
                "icon": "🐝",
                "speak": "BUZZ!"
              },
              {
                "text": "CRUNCH!",
                "icon": "🥬",
                "speak": "CRUNCH!"
              },
              {
                "text": "SQUEAK!",
                "icon": "🐭",
                "speak": "SQUEAK!"
              }
            ]
          },
          {
            "id": "u5g4_s3_r2",
            "speaker": "Captain Billy",
            "promptIcon": "🍪",
            "promptText": "You bite a hard biscuit. What sound do you hear?",
            "speakText": "You bite a hard biscuit.",
            "slowText": "You ... bite ... a ... hard ... biscuit.",
            "hint": "Hard and crisp food makes it.",
            "correct": {
              "text": "CRUNCH!",
              "icon": "🍪",
              "speak": "CRUNCH!"
            },
            "options": [
              {
                "text": "CRUNCH!",
                "icon": "🍪",
                "speak": "CRUNCH!"
              },
              {
                "text": "BUZZ!",
                "icon": "🐝",
                "speak": "BUZZ!"
              },
              {
                "text": "SQUEAK!",
                "icon": "🐭",
                "speak": "SQUEAK!"
              }
            ]
          },
          {
            "id": "u5g4_s3_r3",
            "speaker": "Captain Billy",
            "promptIcon": "🐭",
            "promptText": "A little mouse runs on the deck. What sound does it make?",
            "speakText": "What sound does a mouse make?",
            "slowText": "What ... sound ... does ... a ... mouse ... make?",
            "hint": "A short, high sound.",
            "correct": {
              "text": "SQUEAK!",
              "icon": "🐭",
              "speak": "SQUEAK!"
            },
            "options": [
              {
                "text": "SQUEAK!",
                "icon": "🐭",
                "speak": "SQUEAK!"
              },
              {
                "text": "CRUNCH!",
                "icon": "🥬",
                "speak": "CRUNCH!"
              },
              {
                "text": "BUZZ!",
                "icon": "🐝",
                "speak": "BUZZ!"
              }
            ]
          },
          {
            "id": "u5g4_s3_r4",
            "speaker": "Captain Billy",
            "promptIcon": "🔤",
            "promptText": "Which word has the \"ou\" sound like in \"sound\"?",
            "speakText": "Which word has o u, like sound?",
            "slowText": "Which ... word ... has ... o ... u, ... like ... sound?",
            "hint": "Look at page 78: l-o-u-d.",
            "correct": {
              "text": "loud",
              "icon": "📢",
              "speak": "loud"
            },
            "options": [
              {
                "text": "loud",
                "icon": "📢",
                "speak": "loud"
              },
              {
                "text": "quiet",
                "icon": "🤫",
                "speak": "quiet"
              },
              {
                "text": "soft",
                "icon": "🪶",
                "speak": "soft"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g4_s3_star1",
            "promptIcon": "📢",
            "promptText": "Build the sentence and say it:",
            "speakText": "The sound is very loud!",
            "targetSentence": "The sound is very loud!",
            "words": [
              "The",
              "sound",
              "is",
              "very",
              "loud!"
            ],
            "distractors": [
              "buzz"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The sound\"."
          },
          {
            "id": "u5g4_s3_star2",
            "promptIcon": "🏠",
            "promptText": "Build the sentence and say it:",
            "speakText": "Count the birds outside the house.",
            "targetSentence": "Count the birds outside the house.",
            "words": [
              "Count",
              "the",
              "birds",
              "outside",
              "the",
              "house."
            ],
            "distractors": [
              "loud"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Count the birds\"."
          }
        ]
      },
      {
        "stopNum": 4,
        "clueId": "u5g4_c4",
        "stopName": "Flint's Concert Rock",
        "title": "Map Piece 4: Beethoven's 9th",
        "bookPage": "Global Readings 3, Unit 5, pp. 80–83",
        "npc": {
          "id": "flint",
          "name": "Flint the Parrot",
          "art": "c_flint",
          "happy": "c_flint_happy"
        },
        "companion": {
          "id": "billy",
          "name": "Captain Billy",
          "art": "c_billy",
          "happy": "c_billy_happy"
        },
        "introLine": "Squawk! Welcome to the concert! The great composer is coming on stage!",
        "flintWord": "Squawk! Try again!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g4_s4_r1",
            "speaker": "Flint the Parrot",
            "promptIcon": "🎼",
            "promptText": "Beethoven writes music. He is a great...",
            "speakText": "Beethoven writes music. He is a great...",
            "slowText": "Beethoven ... writes ... music. ... He ... is ... a ... great...",
            "hint": "A person who writes music.",
            "correct": {
              "text": "composer",
              "icon": "🎼",
              "speak": "composer"
            },
            "options": [
              {
                "text": "composer",
                "icon": "🎼",
                "speak": "composer"
              },
              {
                "text": "knight",
                "icon": "⚔️",
                "speak": "knight"
              },
              {
                "text": "cook",
                "icon": "👨‍🍳",
                "speak": "cook"
              }
            ]
          },
          {
            "id": "u5g4_s4_r2",
            "speaker": "Flint the Parrot",
            "promptIcon": "🎻🥁",
            "promptText": "Violins, drums and flutes play together. What is it?",
            "speakText": "Violins, drums and flutes play together.",
            "slowText": "Violins, ... drums ... and ... flutes ... play ... together.",
            "hint": "A big group of musicians.",
            "correct": {
              "text": "an orchestra",
              "icon": "🎻",
              "speak": "an orchestra"
            },
            "options": [
              {
                "text": "an orchestra",
                "icon": "🎻",
                "speak": "an orchestra"
              },
              {
                "text": "a studio",
                "icon": "🎙️",
                "speak": "a studio"
              },
              {
                "text": "a castle",
                "icon": "🏰",
                "speak": "a castle"
              }
            ]
          },
          {
            "id": "u5g4_s4_r3",
            "speaker": "Flint the Parrot",
            "promptIcon": "🦅",
            "promptText": "Beethoven lifts his arms high, like an ___ that flies.",
            "speakText": "He lifts his arms like an eagle that flies.",
            "slowText": "He ... lifts ... his ... arms ... like ... an ... eagle ... that ... flies.",
            "hint": "A big, strong bird. Like me, but bigger!",
            "correct": {
              "text": "eagle",
              "icon": "🦅",
              "speak": "eagle"
            },
            "options": [
              {
                "text": "eagle",
                "icon": "🦅",
                "speak": "eagle"
              },
              {
                "text": "horse",
                "icon": "🐴",
                "speak": "horse"
              },
              {
                "text": "fish",
                "icon": "🐟",
                "speak": "fish"
              }
            ]
          },
          {
            "id": "u5g4_s4_r4",
            "speaker": "Flint the Parrot",
            "promptIcon": "🧎",
            "promptText": "First he stands tall, then he bends down on his...",
            "speakText": "Then he bends down on his...",
            "slowText": "Then ... he ... bends ... down ... on ... his...",
            "hint": "The middle of your legs.",
            "correct": {
              "text": "knees",
              "icon": "🦵",
              "speak": "knees"
            },
            "options": [
              {
                "text": "knees",
                "icon": "🦵",
                "speak": "knees"
              },
              {
                "text": "hands",
                "icon": "✋",
                "speak": "hands"
              },
              {
                "text": "ears",
                "icon": "👂",
                "speak": "ears"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g4_s4_star1",
            "promptIcon": "🎹",
            "promptText": "Build the sentence and say it:",
            "speakText": "Beethoven is a famous composer.",
            "targetSentence": "Beethoven is a famous composer.",
            "words": [
              "Beethoven",
              "is",
              "a",
              "famous",
              "composer."
            ],
            "distractors": [
              "eagle"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Beethoven is\"."
          },
          {
            "id": "u5g4_s4_star2",
            "promptIcon": "🦅",
            "promptText": "Build the sentence and say it:",
            "speakText": "He lifts his arms high.",
            "targetSentence": "He lifts his arms high.",
            "words": [
              "He",
              "lifts",
              "his",
              "arms",
              "high."
            ],
            "distractors": [
              "knees"
            ],
            "allowSpeak": true,
            "hint": "Start with \"He lifts\"."
          }
        ]
      },
      {
        "stopNum": 5,
        "clueId": "u5g4_c5",
        "stopName": "The Keeper's Lighthouse",
        "title": "Map Piece 5: The Music in His Head",
        "bookPage": "Global Readings 3, Unit 5, pp. 84–87",
        "npc": {
          "id": "keeper",
          "name": "The Keeper",
          "art": "o_lighthouse_off",
          "happy": "o_lighthouse_on"
        },
        "companion": {
          "id": "flint",
          "name": "Flint the Parrot",
          "art": "c_flint",
          "happy": "c_flint_happy"
        },
        "introLine": "You found four pieces! Answer my questions to get the last piece of the map.",
        "flintWord": "Think about the story. Try again!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g4_s5_r1",
            "speaker": "The Keeper",
            "promptIcon": "👏",
            "promptText": "The music is finished. What do the people do?",
            "speakText": "What do the people do at the end?",
            "slowText": "What ... do ... the ... people ... do ... at ... the ... end?",
            "hint": "They use their hands. Clap clap!",
            "correct": {
              "text": "They clap and cheer.",
              "icon": "👏",
              "speak": "They clap and cheer."
            },
            "options": [
              {
                "text": "They clap and cheer.",
                "icon": "👏",
                "speak": "They clap and cheer."
              },
              {
                "text": "They go to sleep.",
                "icon": "😴",
                "speak": "They go to sleep."
              },
              {
                "text": "They cry and run.",
                "icon": "🏃",
                "speak": "They cry and run."
              }
            ]
          },
          {
            "id": "u5g4_s5_r2",
            "speaker": "The Keeper",
            "promptIcon": "🙉",
            "promptText": "Beethoven cannot hear the people. He is...",
            "speakText": "Beethoven cannot hear. He is...",
            "slowText": "Beethoven ... cannot ... hear. ... He ... is...",
            "hint": "Not able to hear sounds.",
            "correct": {
              "text": "deaf",
              "icon": "🙉",
              "speak": "deaf"
            },
            "options": [
              {
                "text": "deaf",
                "icon": "🙉",
                "speak": "deaf"
              },
              {
                "text": "hungry",
                "icon": "🍽️",
                "speak": "hungry"
              },
              {
                "text": "angry",
                "icon": "😠",
                "speak": "angry"
              }
            ]
          },
          {
            "id": "u5g4_s5_r3",
            "speaker": "The Keeper",
            "promptIcon": "🧠🎶",
            "promptText": "Beethoven is deaf. Where is the music?",
            "speakText": "Where is the music?",
            "slowText": "Where ... is ... the ... music?",
            "hint": "Page 85: \"still alive in his ___\".",
            "correct": {
              "text": "in his head",
              "icon": "🧠",
              "speak": "in his head"
            },
            "options": [
              {
                "text": "in his head",
                "icon": "🧠",
                "speak": "in his head"
              },
              {
                "text": "in his bag",
                "icon": "🎒",
                "speak": "in his bag"
              },
              {
                "text": "in the sea",
                "icon": "🌊",
                "speak": "in the sea"
              }
            ]
          },
          {
            "id": "u5g4_s5_r4",
            "speaker": "The Keeper",
            "promptIcon": "😊",
            "promptText": "The people like his music. How does Beethoven feel?",
            "speakText": "How does Beethoven feel?",
            "slowText": "How ... does ... Beethoven ... feel?",
            "hint": "He smiles and bends down low.",
            "correct": {
              "text": "proud and happy",
              "icon": "😊",
              "speak": "proud and happy"
            },
            "options": [
              {
                "text": "proud and happy",
                "icon": "😊",
                "speak": "proud and happy"
              },
              {
                "text": "bored",
                "icon": "🥱",
                "speak": "bored"
              },
              {
                "text": "frightened",
                "icon": "😨",
                "speak": "frightened"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g4_s5_star1",
            "promptIcon": "🗺️",
            "promptText": "Last map piece! Build and say:",
            "speakText": "Beethoven feels proud and happy.",
            "targetSentence": "Beethoven feels proud and happy.",
            "words": [
              "Beethoven",
              "feels",
              "proud",
              "and",
              "happy."
            ],
            "distractors": [
              "deaf"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Beethoven feels\"."
          },
          {
            "id": "u5g4_s5_star2",
            "promptIcon": "🏮",
            "promptText": "Say it to light the lighthouse:",
            "speakText": "The music is still alive in his head.",
            "targetSentence": "The music is still alive in his head.",
            "words": [
              "The",
              "music",
              "is",
              "still",
              "alive",
              "in",
              "his",
              "head."
            ],
            "distractors": [
              "loud"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The music\"."
          }
        ]
      }
    ]
  };
  /* Lantern Island loads this file INSTEAD of content-g4.js, so Chapter1 + the mini-games read Unit 5. */
  root.CH1_CONTENT_G4 = DATA;
  root.CH1_CONTENT_G4_U5 = DATA;
})(typeof window !== 'undefined' ? window : this);
