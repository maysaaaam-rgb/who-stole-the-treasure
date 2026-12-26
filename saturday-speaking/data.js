/* One source for the screen, the papers and the teacher guides. No pupil names, nothing is saved. */
window.LESSONS = [
{ id:'heroes', grade:3, no:1, level:'A1+', title:'Superheroes', cover:['emberwing','aquafind','sparktail','florasprout'], bg:'#dff1ff',
  aim:'Children say what a hero can do.', words:'fly, swim, run, climb, strong, fast, do magic, help',
  print:'"Superheroes" paper: 1 for each child, both sides.',
  video:{ t:"I Am a Superhero! (ABCmouse, 1½ min)", id:'zWKq75VaVJ8' },
  items:[['aquafind','Aquafind','swim','breathe under water'],['emberwing','Emberwing','fly','make fire'],['sparktail','Sparktail','run fast','make light'],['florasprout','Florasprout','climb trees','talk to plants'],['robot','Robo','lift a car','run fast'],['magician','Mr Magic','do magic','fly'],['astronaut','Star Girl','fly','lift a car'],['firefighter','Fire Sam','climb walls','help people']],
  steps:[
   { n:'Look and talk', min:5, say:['Look. This is Emberwing. Emberwing can fly.','Your turn. Choose one hero. Say: "Robo can..."'], act:'One child says one sentence. Then the next child. Everyone speaks 2 times.', ex:'"Sparktail can run fast."', stuck:'Point to the words under the picture. Say the start: "Sparktail can..."', early:'Say what the hero can\'t do: "Robo can\'t fly."' },
   { n:'Watch', min:5, say:['Watch the video. Do not talk.','Now answer my question.'], act:'They watch one time. Then they answer 3 questions, one by one.', ex:'1. Blue. 2. Yes, he can. 3. An old woman.', stuck:'Give two answers: "Blue or red?"', early:'Watch again. Children do the actions quietly.' },
   { n:'Guess my hero', min:8, say:['Sit with your partner. Look at your paper.','Choose one hero. It is a secret.','Ask your partner: "Can your hero fly?"','Say "Yes" or "No". Guess the hero. Then change.'], act:'Child A chooses in secret. Child B asks. Then they change. Play 4 times.', ex:'"Can your hero fly?" "Yes." "Is it Star Girl?" "Yes, it is!"', stuck:'Point to the questions on the paper. They read one.', early:'Choose TWO heroes. Your partner finds both.' },
   { n:'Draw and tell', min:9, say:['Turn your paper over. Your hero has no head!','Draw the head. You have 4 minutes.','Now tell your partner about your hero.'], act:'They draw for 4 minutes. Then they talk for 5 minutes. They use the 4 sentences on the paper.', ex:'"This is Super Cat. She can jump. She is strong. She helps children."', stuck:'Ask: "Can he fly?" The child says: "He can fly."', early:'Find a new partner. Tell them about your hero.' },
   { n:'One sentence, then go', min:3, say:['Tell me one thing: "My hero can..."'], act:'Each child says one sentence to you. Then they pack their bag.', ex:'"My hero can see in the dark."', stuck:'Say it together with the child.', early:'Play "What is missing?"' } ],
  screens:[
   { s:0, k:'cards', h:'What can they do?', d:'Say one sentence.', say:'Robo can lift a car.', n:8, sub:2 },
   { s:1, k:'video', h:'Watch the superheroes', d:'Watch. Do not talk.' },
   { s:1, k:'q', h:'What colour is the first hero?', d:'Tell your teacher.', say:'He is ...', ans:'He is blue.'},
   { s:1, k:'q', h:'Can he fly?', d:'Tell your teacher.', say:'Yes, he can.  /  No, he can\'t.', ans:'Yes, he can.' },
   { s:1, k:'q', h:'Who does the green hero help?', d:'Tell your teacher.', say:'He helps ...', ans:'He helps an old woman.' },
   { s:2, k:'talk', h:'Guess my hero', d:'Choose a secret hero. Your partner asks.', lines:[['A','Can your hero fly?'],['B','Yes.'],['A','Is it Star Girl?'],['B','Yes, it is!']], pics:['emberwing','magician','astronaut'] },
   { s:2, k:'cards', h:'Guess my hero', d:'Ask your partner. Then change.', say:'Can your hero ...?     Is it ...?', n:8, sub:2 },
   { s:3, k:'make', h:'Draw the head!', d:'Draw. You have 4 minutes.', pic:'suit', tall:1, t:240, frames:['Has your hero got big eyes?','Has your hero got a mask?','Has your hero got funny hair?'] },
   { s:3, k:'make', h:'Tell your partner', d:'One child talks. One child listens. Then change.', pic:'suit', tall:1, t:300, frames:['This is ...','He can ...  /  She can ...','He is ...  /  She is ...','He helps ...  /  She helps ...'] },
   { s:4, k:'door', h:'My hero can ...', d:'Tell your teacher one sentence.', pic:'sparktail' } ],
  floorSay:'Say the sentence: "Robo can lift a car."' },

{ id:'pirates', grade:3, no:2, level:'A1+', title:'Pirates and Treasure', cover:['pirate','chest','parrot','map'], bg:'#d8f3f5',
  aim:'Children ask where the treasure is.', words:'treasure, map, boat, tent, rock, bridge, next to, under',
  print:'"Pirates" paper: 1 for each child, both sides.',
  video:{ t:"Leo's Treasure Hunt (Dr. Panda, 3 min)", id:'tXLlYbuxvUo' },
  items:[['palm','tree'],['tent','tent'],['boat','boat'],['bridge','bridge'],['treehouse','tree house'],['fire','fire'],['rock','rock'],['house','house'],['lighthouse','lighthouse'],['volcano','volcano'],['flag','flag'],['barrel','barrels']],
  steps:[
   { n:'Look and talk', min:5, say:['Look at the pirate map. What is this? It is a tent.','The tent is next to the boat.','Your turn. Say: "The ... is next to the ..."'], act:'One child says one sentence. Then the next child. Everyone speaks 2 times.', ex:'"The rock is next to the fire."', stuck:'Point to two pictures. The child says the two words.', early:'Cover the map. Ask: "What is next to the tent?"' },
   { n:'Watch', min:6, say:['Watch the video. Do not talk.','Now answer my question.'], act:'They watch one time. Then they answer 3 questions, one by one.', ex:'1. A map. 2. Birds. 3. A treasure box.', stuck:'Give two answers: "A map or a book?"', early:'Ask: "Do you want to be a pirate? Why?"' },
   { n:'Find my treasure', min:8, say:['Sit with your partner. Do not show your paper.','Put a small X under one picture. Your treasure is there.','Ask: "Is it next to the tent?"','Say "Yes" or "No". Find the treasure. Then change.'], act:'Each child hides an X. Child A asks until they find it. Then child B asks.', ex:'"Is it next to the tent?" "Yes." "Is it under the boat?" "Yes! You win!"', stuck:'Point to the question on the paper. The child only changes the last word.', early:'Rub out the X. Hide it again. Play again.' },
   { n:'Draw the same island', min:8, say:['Turn your paper over. Draw 4 things on MY ISLAND. You have 2 minutes.','Do not show it. Tell your partner: "There is a boat next to the tree."','Partner, listen and draw. Then change.'], act:'They draw 4 easy things. Child A talks and child B draws. They change. Then they look: is it the same?', ex:'"There is a tree. There is a boat next to the tree."', stuck:'Draw only 2 things: a tree and a boat.', early:'Draw one more thing and tell your partner.' },
   { n:'One sentence, then go', min:3, say:['Tell me one thing: "My treasure is under the..."'], act:'Each child says one sentence to you. Then they pack their bag.', ex:'"My treasure is under the volcano."', stuck:'Say it together with the child.', early:'Play "What is missing?"' } ],
  screens:[
   { s:0, k:'map', h:'The pirate map', d:'Say one sentence.', say:'The tent is next to the boat.' },
   { s:1, k:'video', h:'Watch the treasure hunt', d:'Watch. Do not talk.' },
   { s:1, k:'q', h:'What has the pirate got?', d:'Tell your teacher.', say:'He has got ...', ans:'He has got a map.', pic:'map' , hide:1},
   { s:1, k:'q', h:'What animals are in the trees?', d:'Tell your teacher.', say:'There are ...', ans:'There are birds.', pic:'parrot', hide:1 },
   { s:1, k:'q', h:'What does he find?', d:'Tell your teacher.', say:'He finds ...', ans:'He finds a treasure box.', pic:'chest', hide:1 },
   { s:2, k:'talk', h:'Find my treasure', d:'Put a secret X under one picture. Your partner asks.', lines:[['A','Is it next to the tent?'],['B','Yes.'],['A','Is it under the boat?'],['B','Yes! You win!']], pics:['tent','boat','chest'] },
   { s:2, k:'map', h:'Find my treasure', d:'Ask your partner. Then change.', say:'Is it next to the ...?     Is it under the ...?' },
   { s:3, k:'make', h:'Draw 4 things on MY ISLAND', d:'Draw. Do not show your partner.', pic:'jim', t:120, frames:['a tree','a boat','a house','a fish'] },
   { s:3, k:'make', h:'Tell your partner', d:'One child talks. One child draws. Then change.', pic:'jim', t:360, frames:['There is a ...','There is a ... next to the ...','There is a ... under the ...'] },
   { s:4, k:'door', h:'My treasure is under the ...', d:'Tell your teacher one sentence.', pic:'chest' } ],
  floorSay:'Say the sentence: "The treasure is under the rock."' },

{ id:'youtuber', grade:4, no:1, level:'A2', title:'Be a YouTuber', cover:['camera','games','football','cooking'], bg:'#ffe7e2',
  aim:'Children talk about their own channel and show how to make something.', words:'channel, video, first, next, then, fold, half, corner, wings',
  print:'"YouTuber" paper: 1 for each child, both sides. Also 2 empty A4 papers for each child.',
  video:{ t:'How to Make a Paper Airplane (made by a boy, 3 min)', id:'7Cy3lRJGiR4' },
  items:[['football','football'],['cooking','cooking'],['games','video games'],['drawing','drawing'],['dog','pets'],['magician','magic'],['robots','robots'],['dancing','dancing']],
  steps:[
   { n:'Look and talk', min:5, say:['Look. These are 8 YouTube channels.','I would like to watch the cooking channel because I love food.','Which channel would you like to watch? Why?'], act:'Each child chooses one channel and says why.', ex:'"I\'d like to watch the magic channel because it is funny."', stuck:'Give two reasons: "Because it is funny, or because you love it?"', early:'Say which channel is boring, and why.' },
   { n:'Watch', min:5, say:['This boy makes a video. Watch. Do not talk.','Now answer my question.'], act:'They watch one time. Then they answer 3 questions, one by one.', ex:'1. A paper plane. 2. He folds the paper in half. 3. Outside, in the street.', stuck:'Show it with a paper in your hands.', early:'Ask: "Is he a good YouTuber? Why?"' },
   { n:'Plan your channel', min:8, say:['Sit with your partner. Look at your paper.','Ask your partner question 1. Listen. Write one or two words.','Ask all 5 questions. Then change.'], act:'Child A asks 5 questions and writes short answers about B. Then B asks A.', ex:'"What is your channel about?" "It\'s about my dog." (Write: my dog)', stuck:'The child points to a picture on the screen: "It\'s about football."', early:'Tell another child about your partner: "Her channel is about..."' },
   { n:'Make a plane video', min:9, say:['Turn your paper over. Take one empty paper.','Child A, you are the YouTuber. Read the steps. Child B, listen and fold.','Start: "Hi everyone! Welcome to my channel."','Now change. Take a new paper.'], act:'One child talks. One child folds. Then they change. Fly the planes ONE time at the end, when you say "Fly!"', ex:'"First, fold the paper in half. Then open it."', stuck:'Make the plane with them, step by step, on your table.', early:'Say the steps again. Do not look at the paper.' },
   { n:'One sentence, then go', min:3, say:['Tell me: "My channel is about ... because ..."'], act:'Each child says one sentence to you. Then they pack their bag.', ex:'"My channel is about football because I play every day."', stuck:'Ask: "What do you like?"', early:'Play "30-second video".' } ],
  screens:[
   { s:0, k:'cards', h:'Which channel would you like to watch?', d:'Choose one. Say why.', say:'I\'d like to watch the ... channel because ...', n:8 },
   { s:1, k:'video', h:'Watch a real young YouTuber', d:'Watch. Do not talk.' },
   { s:1, k:'q', h:'What does he make?', d:'Tell your teacher.', say:'He makes ...', ans:'He makes a paper plane.', pic:'camera' },
   { s:1, k:'q', h:'What does he do first?', d:'Tell your teacher.', say:'First, he ...', ans:'First, he folds the paper in half.', pic:'camera' },
   { s:1, k:'q', h:'Where does he fly it?', d:'Tell your teacher.', say:'He flies it ...', ans:'He flies it outside, in the street.', pic:'camera' },
   { s:2, k:'talk', h:'Plan your channel', d:'Ask your partner. Write one or two words.', lines:[['A','What is your channel about?'],['B','It\'s about my dog.'],['A','What is your first video?'],['B','My dog plays football!']], pics:['dog','football','camera'] },
   { s:2, k:'list', h:'Ask your partner', d:'Ask 5 questions. Then change.', list:['What is the name of your channel?','What is it about?','How often will you make a video?','Who will watch it?','What is your first video?'] },
   { s:3, k:'plane', h:'Make a plane video', d:'One child talks. One child folds. Then change.', say:'Hi everyone! Welcome to my channel.' },
   { s:4, k:'door', h:'My channel is about ... because ...', d:'Tell your teacher one sentence.', pic:'camera' } ],
  floorSay:'Say the sentence: "I like the cooking channel because..."' },

{ id:'island', grade:4, no:2, level:'A2', title:'Lost on an Island', cover:['ship','palm','fire','tent'], bg:'#e6f4dc',
  aim:'Children choose things together and say why.', words:'island, storm, take, need, sleep, fish, fire, I agree, because',
  print:'"Island" paper: 1 for each child, both sides.',
  video:{ t:'Desert Island Survival: What 3 Things? (ELT Buzz, 1¼ min)', id:'EonnAm98CSo' },
  items:[['tent','tent'],['fishing','fishing rod'],['lantern','lantern'],['blanket','blanket'],['fruit','basket of fruit'],['compass','compass'],['map','map'],['umbrella','umbrella'],['mirror','mirror'],['book','book'],['guitar','guitar'],['boat','small boat']],
  steps:[
   { n:'Look and talk', min:5, say:['Oh no! Our ship is going down. We can take some things.','We need the tent because we have to sleep.','Your turn. Choose one thing. Say why we need it.'], act:'One child says one sentence. Then the next child. Everyone speaks 2 times.', ex:'"We need the fishing rod because we have to eat."', stuck:'Ask: "Can we eat, sleep or play with it?"', early:'Say which thing we do NOT need, and why.' },
   { n:'Watch', min:4, say:['Watch the video. Do not talk.','Now answer my question.'], act:'They watch one time. Then they answer 3 questions, one by one.', ex:'1. There is a storm. 2. To an island. 3. A phone, a rope and a book.', stuck:'Watch again. Stop the video at the answer.', early:'Ask: "Is a phone a good idea on the island? Why not?"' },
   { n:'Choose 5 things together', min:9, say:['Look at your paper. Circle 5 things. Do not talk. You have 1 minute.','Now talk to your partner. You can take only 5 things TOGETHER.','Say: "I think we need the ... because ..."','Write your 5 things.'], act:'First they choose alone. Then they talk and agree on 5 things. Then each pair tells you their 5 things.', ex:'"I think we need the boat because we can go home." "I agree." / "I don\'t agree. We need food."', stuck:'Ask: "Tent or guitar? Why?"', early:'The boat is small. Now take only 3 things!' },
   { n:'My island home', min:9, say:['Turn your paper over. Draw your home on the island. You have 4 minutes.','Now tell your partner about your home.','Partner, ask one question: "Where do you sleep?"'], act:'They draw for 4 minutes. Then each child talks and the partner asks questions.', ex:'"This is my tree house. I sleep here. I eat fish every day. I am not scared because I have a dog."', stuck:'Ask: "Where do you sleep? What do you eat?"', early:'Find a new partner. Ask 2 questions about their home.' },
   { n:'One sentence, then go', min:3, say:['Tell me: "I would take a ... because ..."'], act:'Each child says one sentence to you. Then they pack their bag.', ex:'"I would take a blanket because it is cold at night."', stuck:'Point to one picture. Ask: "Why?"', early:'Play "Oh no! What will you do?"' } ],
  screens:[
   { s:0, k:'cards', h:'Our ship is going down! What do we need?', d:'Choose one thing. Say why.', say:'We need the ... because we have to ...', n:12 },
   { s:1, k:'video', h:'Watch: the desert island', d:'Watch. Do not talk.' },
   { s:1, k:'q', h:'What happens to the ship?', d:'Tell your teacher.', say:'There is a ...', ans:'There is a storm. The ship goes down.', pic:'ship' },
   { s:1, k:'q', h:'Where do they have to go?', d:'Tell your teacher.', say:'They have to swim to ...', ans:'They have to swim to an island.', pic:'palm' },
   { s:1, k:'q', h:'What 3 things did you see?', d:'Tell your teacher.', say:'I saw a ...', ans:'A phone, matches, sheep, a calendar, a pen, a parrot, a book, a rope ...', pic:'parrot' },
   { s:2, k:'talk', h:'Choose 5 things together', d:'Talk to your partner. Agree on 5 things.', lines:[['A','I think we need the boat because we can go home.'],['B','I agree.'],['A','I think we need the guitar.'],['B','I don\'t agree. We need food!']], pics:['boat','guitar','fruit'] },
   { s:2, k:'cards', h:'Take only 5 things', d:'Talk to your partner. Write your 5 things.', say:'I think we need the ... because ...', n:12 },
   { s:3, k:'make', h:'Draw your island home', d:'Draw. You have 4 minutes.', pic:'treehouse', t:240, frames:['Where do you sleep?','What do you eat?','Who is with you?'] },
   { s:3, k:'make', h:'Tell your partner', d:'One child talks. One child asks. Then change.', pic:'treehouse', t:300, frames:['This is my ...','I sleep ...','I eat ...','I am happy because ...'] },
   { s:4, k:'door', h:'I would take a ... because ...', d:'Tell your teacher one sentence.', pic:'compass' } ],
  floorSay:'Say the sentence: "We need the tent because..."' }
];
window.EXTRAS = {
  heroes:[['missing','What is missing?'],['cards','True or false?',['Aquafind can swim.|true','Robo can fly.|false','Mr Magic can do magic.|true','Fire Sam can breathe under water.|false','Emberwing can make fire.|true','Star Girl can talk to plants.|false']]],
  pirates:[['missing','What is missing?'],['cards','True or false?',['The boat is next to the tent.|true','The volcano is next to the tree.|false','The fire is next to the rock.|true','The flag is next to the lighthouse.|false','The house is next to the bridge.|true','The barrels are next to the flag.|true']]],
  youtuber:[['missing','What is missing?'],['cards','30-second video',['Talk about your favourite food.','Talk about your best friend.','Teach us how to brush your teeth.','Talk about a game you like.','Teach us how to make a sandwich.','Talk about your dream room.']]],
  island:[['missing','What is missing?'],['cards','Oh no! What will you do?',['It is raining.','You are hungry.','It is dark and you hear a noise.','You see a big ship!','Your friend is sad.','You find a box in the sand.']]]
};
/* Paper plane steps: simple fold diagrams. White paper, orange = the part you fold, dashes = fold line. */
(function(){var o='fill="#fff" stroke="#2b1d40" stroke-width="4" stroke-linejoin="round"',f='fill="#f7b267" stroke="#2b1d40" stroke-width="4" stroke-linejoin="round"',d='stroke="#c4512d" stroke-width="5" stroke-dasharray="11 9" fill="none"';
function s(x){return '<svg viewBox="0 0 240 230">'+x+'</svg>'}
window.PLANE=[
['Fold the paper in half. Open it.',s('<path d="M45 15H195V215H45Z" '+o+'/><path d="M120 15V215" '+d+'/>')],
['Fold the two top corners to the middle.',s('<path d="M120 15L195 90V215H45V90Z" '+o+'/><path d="M120 15V90H45Z" '+f+'/><path d="M120 15V90H195Z" '+f+'/><path d="M120 90V215" '+d+'/>')],
['Fold the two sides to the middle again.',s('<path d="M120 15L195 196V215H45V196Z" '+o+'/><path d="M120 15V121L45 196Z" '+f+'/><path d="M120 15V121L195 196Z" '+f+'/>')],
['Fold it in half.',s('<path d="M120 15V215H45V196Z" '+o+'/><path d="M120 15V215" '+d+'/>')],
['Fold down one wing on each side. Fly!',s('<path d="M15 110L225 60L215 100Z" '+f+'/><path d="M15 110L215 100L190 150Z" '+o+'/><path d="M15 110L170 175L190 150Z" '+f+'/>')]];})();
