/* ============================================================================
   SLINGSHOT — TURNS A QUESTION INTO WORDS TO HEAR AND ONE SENTENCE TO SAY
   Works in the browser and in Node (the voice builder uses the same rules, so
   the recorded voice always matches the text on the board).
   ============================================================================ */
(function (root) {
  'use strict';

  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2191}\u{2193}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '')
      .replace(/\s+/g, ' ').trim();
  }
  function hasWords(s) { return /[a-z]/i.test(clean(s)); }
  function finish(s) {
    s = clean(s);
    if (!s) return '';
    s = s.charAt(0).toUpperCase() + s.slice(1);
    return /[.!?)"”]$/.test(s) ? s : s + '.';
  }

  // Answers that sound strange alone get a better sentence.
  var BETTER = {
    'Any guest who does not carry a brass lodge key.': 'Any guest without a brass key is cleared.',
    'Capital letters, finger spaces, "because", and full stops.': 'I check capital letters, finger spaces and full stops.',
    'Clear past-tense action verbs explaining the main event.': 'Finger three tells us what happened.',
    'freeze → froze · hide → hid · take → took': 'Freeze, froze. Hide, hid. Take, took.'
  };

  // The full sentence the class says before the shot.
  function sayLine(q) {
    if (BETTER[clean(q.a)] || BETTER[q.a]) return BETTER[q.a] || BETTER[clean(q.a)];
    var prompt = clean(q.q || q.prompt || q.question);
    var ans = clean(q.a || q.ans);
    if (typeof q.speak === 'string' && hasWords(q.speak)) return finish(q.speak);
    if (/_{2,}/.test(prompt)) {
      var quoted = prompt.match(/["“]([^"”]*_{2,}[^"”]*)["”]/);
      var base = quoted ? quoted[1] : prompt.replace(/^[^:_]{3,60}:\s*/, '');
      var full = base.replace(/\(Answer:[^)]*\)/i, '');
      full = full.replace(/_{2,}/, function () { return ans.replace(/[.]$/, ''); });
      full = full.replace(/_{2,}/g, '').replace(/\s+([,.!?])/g, '$1');
      return finish(full);
    }
    var word = prompt.match(/^What does ["“]([^"”]+)["”] mean/i);
    if (word) return finish('"' + word[1].charAt(0).toUpperCase() + word[1].slice(1) + '" means ' + ans.charAt(0).toLowerCase() + ans.slice(1));
    if (ans.split(' ').length >= 4) return finish(ans);
    if (/\?$/.test(prompt) && prompt.length <= 90 && hasWords(ans)) return prompt + ' ' + finish(ans);
    return finish(hasWords(ans) ? ans : prompt);
  }

  // What "Listen" reads. Listening questions read the hidden sentence, not the instruction.
  function hearLine(q) {
    if (typeof q.speak === 'string' && hasWords(q.speak)) return finish(q.speak);
    return clean(q.q || q.prompt || q.question).replace(/_{2,}/g, '…').replace(/\(Answer:[^)]*\)/i, '').trim();
  }

  // Last round: each team makes its own sentence.
  var TALK = {
    3: [
      ['What do you like in winter?', 'I like ___ because ___.', ['snow', 'hot chocolate', 'my sled']],
      ['What do you want to buy?', 'I want to buy ___ because ___.', ['a red scarf', 'a toy', 'a cake']],
      ['What is your favourite food?', 'My favourite food is ___ because ___.', ['pizza', 'soup', 'fruit']],
      ['What did you do yesterday?', 'Yesterday I ___.', ['played', 'read a book', 'ate cake']],
      ['What animal do you like?', 'I like ___ because ___.', ['cats', 'birds', 'horses']],
      ['What do you wear when it is cold?', 'I wear ___ and ___ because ___.', ['a coat', 'boots', 'a hat']],
      ['What do you do after school?', 'After school I ___ because ___.', ['play', 'read', 'draw']],
      ['What can you see in the classroom?', 'I can see ___ and ___.', ['a door', 'a book', 'a chair']]
    ],
    4: [
      ['What will you do on Saturday?', 'I will ___ because ___.', ['play outside', 'cook', 'read']],
      ['What did you do last weekend?', 'Last weekend I ___. It was ___.', ['played', 'fun', 'visited']],
      ['Where do you want to go?', 'I want to go to ___ because ___.', ['the beach', 'the mountains', 'a big city']],
      ['Which is better: snow or sun?', 'I think ___ is better because ___.', ['snow', 'sun', 'we can play']],
      ['When are you happy?', 'I am happy when ___ because ___.', ['I play', 'it snows', 'I sing']],
      ['What do you do before school?', 'Before school I ___ and ___.', ['eat breakfast', 'brush my teeth', 'walk']],
      ['Which story do you like?', 'I like the story about ___ because ___.', ['a fox', 'a clever girl', 'a monster']],
      ['What food can you make?', 'I can make ___. First, I ___.', ['a sandwich', 'salad', 'cut the bread']]
    ]
  };

  var api = { TALK: TALK, clean: clean, hasWords: hasWords, sayLine: sayLine, hearLine: hearLine };
  root.SlingSay = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
