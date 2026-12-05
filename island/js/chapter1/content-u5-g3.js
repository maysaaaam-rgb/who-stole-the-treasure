/* Lantern Island · Chapter 1 · GRADE 3 — Global Readings 2, Unit 5 "Let's Go Back" (pp. 72–87)
   Words: strange, pharaoh, chariot, surprised, scared, ancient, future, objects, newspapers, spacecraft, disc, Earth.
   Written by Claude 27 Nov 2026. */
(function (root) {
  'use strict';
  var DATA = {
    "grade": 3,
    "chapterId": "lantern_ch1_u5",
    "chapterTitle": "Lantern Island · Chapter 1: The Lost Treasure Map",
    "themeTitle": "Global Readings 2 · Unit 5: Let's Go Back",
    "stops": [
      {
        "stopNum": 1,
        "clueId": "u5g3_c1",
        "stopName": "Benbow's Story Campfire",
        "title": "Map Piece 1: The Time Book",
        "bookPage": "Global Readings 2, Unit 5, pp. 74–75",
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
        "introLine": "Welcome, explorer! Sit by my fire. Let's read the story of Jannah and the Time Book!",
        "flintWord": "Listen again, explorer!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g3_s1_r1",
            "speaker": "Benbow",
            "promptIcon": "🛏️📖",
            "promptText": "It is time for Jannah to go to bed. What does she want?",
            "speakText": "What does Jannah want?",
            "slowText": "What ... does ... Jannah ... want?",
            "hint": "\"Just one more ___\".",
            "correct": {
              "text": "one more story",
              "icon": "📖",
              "speak": "one more story"
            },
            "options": [
              {
                "text": "one more story",
                "icon": "📖",
                "speak": "one more story"
              },
              {
                "text": "one more cake",
                "icon": "🍰",
                "speak": "one more cake"
              },
              {
                "text": "one more game",
                "icon": "🎮",
                "speak": "one more game"
              }
            ]
          },
          {
            "id": "u5g3_s1_r2",
            "speaker": "Benbow",
            "promptIcon": "👧",
            "promptText": "Jannah sees a girl on the book. The girl looks like...",
            "speakText": "The girl looks like...",
            "slowText": "The ... girl ... looks ... like...",
            "hint": "\"That girl looks like ___!\"",
            "correct": {
              "text": "Jannah",
              "icon": "👧",
              "speak": "Jannah"
            },
            "options": [
              {
                "text": "Jannah",
                "icon": "👧",
                "speak": "Jannah"
              },
              {
                "text": "her mom",
                "icon": "👩",
                "speak": "her mom"
              },
              {
                "text": "a pharaoh",
                "icon": "👑",
                "speak": "a pharaoh"
              }
            ]
          },
          {
            "id": "u5g3_s1_r3",
            "speaker": "Benbow",
            "promptIcon": "😮",
            "promptText": "A girl looks like me? How ___!",
            "speakText": "How strange!",
            "slowText": "How ... strange!",
            "hint": "Unusual, not normal.",
            "correct": {
              "text": "strange",
              "icon": "😮",
              "speak": "strange"
            },
            "options": [
              {
                "text": "strange",
                "icon": "😮",
                "speak": "strange"
              },
              {
                "text": "hungry",
                "icon": "🍽️",
                "speak": "hungry"
              },
              {
                "text": "cold",
                "icon": "🥶",
                "speak": "cold"
              }
            ]
          },
          {
            "id": "u5g3_s1_r4",
            "speaker": "Benbow",
            "promptIcon": "🏛️",
            "promptText": "Jannah opens the book. Where is she now?",
            "speakText": "Where is Jannah now?",
            "slowText": "Where ... is ... Jannah ... now?",
            "hint": "Very old, from long ago.",
            "correct": {
              "text": "in a very old city",
              "icon": "🏛️",
              "speak": "in a very old city"
            },
            "options": [
              {
                "text": "in a very old city",
                "icon": "🏛️",
                "speak": "in a very old city"
              },
              {
                "text": "in a big school",
                "icon": "🏫",
                "speak": "in a big school"
              },
              {
                "text": "in a spacecraft",
                "icon": "🚀",
                "speak": "in a spacecraft"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g3_s1_star1",
            "promptIcon": "📖✨",
            "promptText": "Build the sentence and say it:",
            "speakText": "Jannah opened the book.",
            "targetSentence": "Jannah opened the book.",
            "words": [
              "Jannah",
              "opened",
              "the",
              "book."
            ],
            "distractors": [
              "pharaoh"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Jannah opened\"."
          },
          {
            "id": "u5g3_s1_star2",
            "promptIcon": "😮",
            "promptText": "Build the sentence and say it:",
            "speakText": "How strange!",
            "targetSentence": "How strange!",
            "words": [
              "How",
              "strange!"
            ],
            "distractors": [
              "scared"
            ],
            "allowSpeak": true,
            "hint": "Start with \"How\"."
          }
        ]
      },
      {
        "stopNum": 2,
        "clueId": "u5g3_c2",
        "stopName": "Silver's Market Stall",
        "title": "Map Piece 2: The Pharaoh is Coming!",
        "bookPage": "Global Readings 2, Unit 5, pp. 75–77",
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
        "introLine": "Ahoy! My market is in ancient Egypt today. Look, the pharaoh is coming!",
        "flintWord": "Try again, explorer!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g3_s2_r1",
            "speaker": "Silver the Cook",
            "promptIcon": "👑",
            "promptText": "He is a king of ancient Egypt. Who is he?",
            "speakText": "Who is the king of Egypt?",
            "slowText": "Who ... is ... the ... king ... of ... Egypt?",
            "hint": "He sits on a golden throne.",
            "correct": {
              "text": "the pharaoh",
              "icon": "👑",
              "speak": "the pharaoh"
            },
            "options": [
              {
                "text": "the pharaoh",
                "icon": "👑",
                "speak": "the pharaoh"
              },
              {
                "text": "a student",
                "icon": "🧒",
                "speak": "a student"
              },
              {
                "text": "a cook",
                "icon": "👨‍🍳",
                "speak": "a cook"
              }
            ]
          },
          {
            "id": "u5g3_s2_r2",
            "speaker": "Silver the Cook",
            "promptIcon": "🐎",
            "promptText": "It has two wheels. Animals pull it. What is it?",
            "speakText": "It has two wheels. What is it?",
            "slowText": "It ... has ... two ... wheels. ... What ... is ... it?",
            "hint": "The pharaoh comes in it.",
            "correct": {
              "text": "a chariot",
              "icon": "🛞",
              "speak": "a chariot"
            },
            "options": [
              {
                "text": "a chariot",
                "icon": "🛞",
                "speak": "a chariot"
              },
              {
                "text": "a bicycle",
                "icon": "🚲",
                "speak": "a bicycle"
              },
              {
                "text": "a boat",
                "icon": "⛵",
                "speak": "a boat"
              }
            ]
          },
          {
            "id": "u5g3_s2_r3",
            "speaker": "Silver the Cook",
            "promptIcon": "👓",
            "promptText": "The old woman can't see well. What does Jannah give her?",
            "speakText": "What does Jannah give her?",
            "slowText": "What ... does ... Jannah ... give ... her?",
            "hint": "You put them in front of your eyes.",
            "correct": {
              "text": "her glasses",
              "icon": "👓",
              "speak": "her glasses"
            },
            "options": [
              {
                "text": "her glasses",
                "icon": "👓",
                "speak": "her glasses"
              },
              {
                "text": "her shoes",
                "icon": "👟",
                "speak": "her shoes"
              },
              {
                "text": "some bread",
                "icon": "🍞",
                "speak": "some bread"
              }
            ]
          },
          {
            "id": "u5g3_s2_r4",
            "speaker": "Silver the Cook",
            "promptIcon": "😲",
            "promptText": "\"Now I can see everything!\" How does the old woman feel?",
            "speakText": "How does the old woman feel?",
            "slowText": "How ... does ... the ... old ... woman ... feel?",
            "hint": "Something unexpected happened!",
            "correct": {
              "text": "surprised",
              "icon": "😲",
              "speak": "surprised"
            },
            "options": [
              {
                "text": "surprised",
                "icon": "😲",
                "speak": "surprised"
              },
              {
                "text": "sleepy",
                "icon": "😴",
                "speak": "sleepy"
              },
              {
                "text": "bored",
                "icon": "🥱",
                "speak": "bored"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g3_s2_star1",
            "promptIcon": "👑",
            "promptText": "Build the sentence and say it:",
            "speakText": "The pharaoh is coming!",
            "targetSentence": "The pharaoh is coming!",
            "words": [
              "The",
              "pharaoh",
              "is",
              "coming!"
            ],
            "distractors": [
              "glasses"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The pharaoh\"."
          },
          {
            "id": "u5g3_s2_star2",
            "promptIcon": "👓",
            "promptText": "Build the sentence and say it:",
            "speakText": "Try my glasses.",
            "targetSentence": "Try my glasses.",
            "words": [
              "Try",
              "my",
              "glasses."
            ],
            "distractors": [
              "chariot"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Try my\"."
          }
        ]
      },
      {
        "stopNum": 3,
        "clueId": "u5g3_c3",
        "stopName": "Captain Billy's Escape Boat",
        "title": "Map Piece 3: Run, Jannah!",
        "bookPage": "Global Readings 2, Unit 5, pp. 78–79",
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
        "introLine": "Har har! The guards are coming! Help Jannah get home!",
        "flintWord": "Listen one more time!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g3_s3_r1",
            "speaker": "Captain Billy",
            "promptIcon": "😨",
            "promptText": "The guards come. How does Jannah feel?",
            "speakText": "How does Jannah feel?",
            "slowText": "How ... does ... Jannah ... feel?",
            "hint": "Afraid, frightened.",
            "correct": {
              "text": "scared",
              "icon": "😨",
              "speak": "scared"
            },
            "options": [
              {
                "text": "scared",
                "icon": "😨",
                "speak": "scared"
              },
              {
                "text": "happy",
                "icon": "😀",
                "speak": "happy"
              },
              {
                "text": "sleepy",
                "icon": "😴",
                "speak": "sleepy"
              }
            ]
          },
          {
            "id": "u5g3_s3_r2",
            "speaker": "Captain Billy",
            "promptIcon": "🏃‍♀️",
            "promptText": "What does Jannah do?",
            "speakText": "What does Jannah do?",
            "slowText": "What ... does ... Jannah ... do?",
            "hint": "She is fast!",
            "correct": {
              "text": "She runs.",
              "icon": "🏃‍♀️",
              "speak": "She runs."
            },
            "options": [
              {
                "text": "She runs.",
                "icon": "🏃‍♀️",
                "speak": "She runs."
              },
              {
                "text": "She sings.",
                "icon": "🎤",
                "speak": "She sings."
              },
              {
                "text": "She eats.",
                "icon": "🍽️",
                "speak": "She eats."
              }
            ]
          },
          {
            "id": "u5g3_s3_r3",
            "speaker": "Captain Billy",
            "promptIcon": "👩",
            "promptText": "\"Wake up, Jannah.\" Who says this?",
            "speakText": "Who says wake up, Jannah?",
            "slowText": "Who ... says ... wake ... up, ... Jannah?",
            "hint": "She is at home with Jannah.",
            "correct": {
              "text": "her mom",
              "icon": "👩",
              "speak": "her mom"
            },
            "options": [
              {
                "text": "her mom",
                "icon": "👩",
                "speak": "her mom"
              },
              {
                "text": "the pharaoh",
                "icon": "👑",
                "speak": "the pharaoh"
              },
              {
                "text": "a guard",
                "icon": "💂",
                "speak": "a guard"
              }
            ]
          },
          {
            "id": "u5g3_s3_r4",
            "speaker": "Captain Billy",
            "promptIcon": "❓👓",
            "promptText": "Jannah is in bed. What is missing?",
            "speakText": "What is missing?",
            "slowText": "What ... is ... missing?",
            "hint": "The old woman has them now!",
            "correct": {
              "text": "her glasses",
              "icon": "👓",
              "speak": "her glasses"
            },
            "options": [
              {
                "text": "her glasses",
                "icon": "👓",
                "speak": "her glasses"
              },
              {
                "text": "her book",
                "icon": "📖",
                "speak": "her book"
              },
              {
                "text": "her bed",
                "icon": "🛏️",
                "speak": "her bed"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g3_s3_star1",
            "promptIcon": "🏃‍♀️",
            "promptText": "Build the sentence and say it:",
            "speakText": "Jannah ran through the ancient city.",
            "targetSentence": "Jannah ran through the ancient city.",
            "words": [
              "Jannah",
              "ran",
              "through",
              "the",
              "ancient",
              "city."
            ],
            "distractors": [
              "glasses"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Jannah ran\"."
          },
          {
            "id": "u5g3_s3_star2",
            "promptIcon": "👓",
            "promptText": "Build the sentence and say it:",
            "speakText": "Where are my glasses?",
            "targetSentence": "Where are my glasses?",
            "words": [
              "Where",
              "are",
              "my",
              "glasses?"
            ],
            "distractors": [
              "chariot"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Where are\"."
          }
        ]
      },
      {
        "stopNum": 4,
        "clueId": "u5g3_c4",
        "stopName": "Flint's Time Capsule",
        "title": "Map Piece 4: Time Capsules",
        "bookPage": "Global Readings 2, Unit 5, pp. 81–83",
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
        "introLine": "Squawk! I found a box in the sand. It is a time capsule!",
        "flintWord": "Squawk! Try again!",
        "easyEngine": "listenTap",
        "starEngine": "wordOrder",
        "rounds": [
          {
            "id": "u5g3_s4_r1",
            "speaker": "Flint the Parrot",
            "promptIcon": "📦⏳",
            "promptText": "A time capsule is a present for people in the...",
            "speakText": "A time capsule is for people in the...",
            "slowText": "A ... time ... capsule ... is ... for ... people ... in ... the...",
            "hint": "The time after now.",
            "correct": {
              "text": "future",
              "icon": "🔮",
              "speak": "future"
            },
            "options": [
              {
                "text": "future",
                "icon": "🔮",
                "speak": "future"
              },
              {
                "text": "kitchen",
                "icon": "🍳",
                "speak": "kitchen"
              },
              {
                "text": "sea",
                "icon": "🌊",
                "speak": "sea"
              }
            ]
          },
          {
            "id": "u5g3_s4_r2",
            "speaker": "Flint the Parrot",
            "promptIcon": "🧸",
            "promptText": "What can go inside a time capsule?",
            "speakText": "What can go inside?",
            "slowText": "What ... can ... go ... inside?",
            "hint": "Things you can see and touch.",
            "correct": {
              "text": "letters, pictures and objects",
              "icon": "✉️",
              "speak": "letters, pictures and objects"
            },
            "options": [
              {
                "text": "letters, pictures and objects",
                "icon": "✉️",
                "speak": "letters, pictures and objects"
              },
              {
                "text": "a real horse",
                "icon": "🐴",
                "speak": "a real horse"
              },
              {
                "text": "the sea",
                "icon": "🌊",
                "speak": "the sea"
              }
            ]
          },
          {
            "id": "u5g3_s4_r3",
            "speaker": "Flint the Parrot",
            "promptIcon": "⛏️",
            "promptText": "Where do people put time capsules?",
            "speakText": "Where do people put them?",
            "slowText": "Where ... do ... people ... put ... them?",
            "hint": "In the future, people dig to find them.",
            "correct": {
              "text": "in the ground",
              "icon": "⛏️",
              "speak": "in the ground"
            },
            "options": [
              {
                "text": "in the ground",
                "icon": "⛏️",
                "speak": "in the ground"
              },
              {
                "text": "in the sky",
                "icon": "☁️",
                "speak": "in the sky"
              },
              {
                "text": "in a river",
                "icon": "🏞️",
                "speak": "in a river"
              }
            ]
          },
          {
            "id": "u5g3_s4_r4",
            "speaker": "Flint the Parrot",
            "promptIcon": "📰🪙",
            "promptText": "The time capsule from 1795 had coins and...",
            "speakText": "It had coins and...",
            "slowText": "It ... had ... coins ... and...",
            "hint": "Printed papers with news.",
            "correct": {
              "text": "newspapers",
              "icon": "📰",
              "speak": "newspapers"
            },
            "options": [
              {
                "text": "newspapers",
                "icon": "📰",
                "speak": "newspapers"
              },
              {
                "text": "video games",
                "icon": "🎮",
                "speak": "video games"
              },
              {
                "text": "glasses",
                "icon": "👓",
                "speak": "glasses"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g3_s4_star1",
            "promptIcon": "📦",
            "promptText": "Build the sentence and say it:",
            "speakText": "Kids put toys in time capsules.",
            "targetSentence": "Kids put toys in time capsules.",
            "words": [
              "Kids",
              "put",
              "toys",
              "in",
              "time",
              "capsules."
            ],
            "distractors": [
              "pharaoh"
            ],
            "allowSpeak": true,
            "hint": "Start with \"Kids put\"."
          },
          {
            "id": "u5g3_s4_star2",
            "promptIcon": "🔮",
            "promptText": "Build the sentence and say it:",
            "speakText": "It is a present for the future.",
            "targetSentence": "It is a present for the future.",
            "words": [
              "It",
              "is",
              "a",
              "present",
              "for",
              "the",
              "future."
            ],
            "distractors": [
              "scared"
            ],
            "allowSpeak": true,
            "hint": "Start with \"It is a present\"."
          }
        ]
      },
      {
        "stopNum": 5,
        "clueId": "u5g3_c5",
        "stopName": "The Keeper's Lighthouse",
        "title": "Map Piece 5: Hello from Earth",
        "bookPage": "Global Readings 2, Unit 5, pp. 84–87",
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
            "id": "u5g3_s5_r1",
            "speaker": "The Keeper",
            "promptIcon": "🚀",
            "promptText": "Voyager 1 and Voyager 2 travel in space. What are they?",
            "speakText": "What are Voyager 1 and Voyager 2?",
            "slowText": "What ... are ... Voyager ... 1 ... and ... Voyager ... 2?",
            "hint": "A vehicle that travels in space.",
            "correct": {
              "text": "spacecraft",
              "icon": "🚀",
              "speak": "spacecraft"
            },
            "options": [
              {
                "text": "spacecraft",
                "icon": "🚀",
                "speak": "spacecraft"
              },
              {
                "text": "chariots",
                "icon": "🛞",
                "speak": "chariots"
              },
              {
                "text": "newspapers",
                "icon": "📰",
                "speak": "newspapers"
              }
            ]
          },
          {
            "id": "u5g3_s5_r2",
            "speaker": "The Keeper",
            "promptIcon": "💿",
            "promptText": "Each spacecraft has a gold ___. It is a time capsule.",
            "speakText": "Each one has a gold disc.",
            "slowText": "Each ... one ... has ... a ... gold ... disc.",
            "hint": "Flat, round and shiny.",
            "correct": {
              "text": "disc",
              "icon": "💿",
              "speak": "disc"
            },
            "options": [
              {
                "text": "disc",
                "icon": "💿",
                "speak": "disc"
              },
              {
                "text": "cat",
                "icon": "🐱",
                "speak": "cat"
              },
              {
                "text": "chair",
                "icon": "🪑",
                "speak": "chair"
              }
            ]
          },
          {
            "id": "u5g3_s5_r3",
            "speaker": "The Keeper",
            "promptIcon": "👋",
            "promptText": "The disc says \"hello\" in how many languages?",
            "speakText": "How many languages?",
            "slowText": "How ... many ... languages?",
            "hint": "Fifty-five!",
            "correct": {
              "text": "55",
              "icon": "5️⃣",
              "speak": "55"
            },
            "options": [
              {
                "text": "55",
                "icon": "5️⃣",
                "speak": "55"
              },
              {
                "text": "2",
                "icon": "2️⃣",
                "speak": "2"
              },
              {
                "text": "10",
                "icon": "🔟",
                "speak": "10"
              }
            ]
          },
          {
            "id": "u5g3_s5_r4",
            "speaker": "The Keeper",
            "promptIcon": "🌍",
            "promptText": "The disc has photos of people and animals on...",
            "speakText": "The disc has photos of...",
            "slowText": "The ... disc ... has ... photos ... of...",
            "hint": "The planet where we live.",
            "correct": {
              "text": "Earth",
              "icon": "🌍",
              "speak": "Earth"
            },
            "options": [
              {
                "text": "Earth",
                "icon": "🌍",
                "speak": "Earth"
              },
              {
                "text": "the Moon",
                "icon": "🌙",
                "speak": "the Moon"
              },
              {
                "text": "a pizza",
                "icon": "🍕",
                "speak": "a pizza"
              }
            ]
          }
        ],
        "starTasks": [
          {
            "id": "u5g3_s5_star1",
            "promptIcon": "🗺️",
            "promptText": "Last map piece! Build and say:",
            "speakText": "The gold disc says hello.",
            "targetSentence": "The gold disc says hello.",
            "words": [
              "The",
              "gold",
              "disc",
              "says",
              "hello."
            ],
            "distractors": [
              "chariot"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The gold disc\"."
          },
          {
            "id": "u5g3_s5_star2",
            "promptIcon": "🏮",
            "promptText": "Say it to light the lighthouse:",
            "speakText": "The spacecraft are still in space today.",
            "targetSentence": "The spacecraft are still in space today.",
            "words": [
              "The",
              "spacecraft",
              "are",
              "still",
              "in",
              "space",
              "today."
            ],
            "distractors": [
              "Egypt"
            ],
            "allowSpeak": true,
            "hint": "Start with \"The spacecraft\"."
          }
        ]
      }
    ]
  };
  /* Lantern Island loads this file INSTEAD of content-g3.js, so Chapter1 + the mini-games read Unit 5. */
  root.CH1_CONTENT_G3 = DATA;
  root.CH1_CONTENT_G3_U5 = DATA;
})(typeof window !== 'undefined' ? window : this);
