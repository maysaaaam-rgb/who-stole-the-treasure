/* ==========================================================================
   LANTERN MOTION ARENA 2 — Adaptive Teaching Engine & Spaced Return
   Guarantees target presence <= 0.5s, spaced mistake return, silent 3-tier
   scaffolding, topic/phonetic confusers, class turn queue & teacher summary.
   ========================================================================== */
(function (root) {
  'use strict';

  function mulberry32(seed) {
    let a = (seed >>> 0) || 1337;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWith(arr, rng) {
    const out = arr.slice();
    const r = rng || Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  /* ------------------------------------------------------------------
     Fix #6: Ensure asked word is ALWAYS on screen (<= 0.5 s missing)
     Either picks from already-flying orbs or immediately spawns it.
     ------------------------------------------------------------------ */
  function ensureTargetAvailable(prevTarget, activeOrbs, deckWords, opts) {
    const o = Object.assign({ maxOrbs: 3, rng: Math.random }, opts || {});
    const orbs = Array.isArray(activeOrbs) ? activeOrbs.slice() : [];
    const words = Array.isArray(deckWords) ? deckWords : [];
    if (!words.length) return { target: null, orbs };

    // 1) Prefer picking a fresh target from orbs ALREADY flying on screen!
    const liveCandidates = orbs
      .map((orb) => orb.word)
      .filter((w) => w && (!prevTarget || words.length <= 1 || w.id !== prevTarget.id));

    let target = liveCandidates.length
      ? liveCandidates[Math.floor(o.rng() * liveCandidates.length)]
      : null;

    // 2) If none flying, choose a word and inject it onto screen immediately!
    if (!target) {
      const pool = words.filter((w) => !prevTarget || words.length <= 1 || w.id !== prevTarget.id);
      target = pool[Math.floor(o.rng() * pool.length)] || words[0];
    }

    if (!orbs.some((orb) => orb.word && orb.word.id === target.id)) {
      if (orbs.length >= o.maxOrbs) orbs.pop();
      orbs.push({ id: 'immediate-' + target.id, word: target, spawnedImmediate: true });
    }

    return { target, orbs };
  }

  /* ------------------------------------------------------------------
     STAGE 3 TEACHING SESSION
     ------------------------------------------------------------------ */
  function createSession(deckWords, opts) {
    const cfg = Object.assign({
      choicesCount: 3,
      difficulty: 'middle', // 'easy' | 'middle' | 'hard'
      seed: 0,
      roster: []
    }, opts || {});

    const rng = cfg.seed ? mulberry32(cfg.seed) : Math.random;
    const words = (deckWords || []).slice();
    const stats = {}; // wordId -> { right, wrong, lastTurn }
    words.forEach((w) => { stats[w.id] = { word: w, right: 0, wrong: 0, lastTurn: -10 }; });

    let turnIndex = 0;
    let lastWordId = '';
    const recentResults = []; // last 6 booleans for silent scaffold adjustment
    const reviewQueue = [];   // { wordId, dueTurn, forcedHelpLevel, phase: 'helped'|'recheck', notPupil }
    let bag = shuffleWith(words, rng);

    // Silent help level (1 = picture+word+sound, 2 = picture+sound, 3 = sound only)
    function computeHelpLevel() {
      if (cfg.difficulty === 'easy') return 1;
      if (recentResults.length < 3) return cfg.difficulty === 'hard' ? 2 : 1;
      const acc = recentResults.filter(Boolean).length / recentResults.length;
      if (acc >= 0.84) return cfg.difficulty === 'hard' ? 3 : 2;
      if (acc <= 0.50) return 1;
      return 2;
    }

    function pickConfusers(target, count) {
      const others = words.filter((w) => w.id !== target.id);
      // Prefer same topic or phonetically similar words (starting letter / ending sound) so guessing fails!
      const scored = others.map((w) => {
        let sim = rng() * 0.6;
        if (target.topic && w.topic && target.topic === w.topic) sim += 2.0;
        if (target.confusers && target.confusers.includes(w.id)) sim += 3.0;
        const a = String(target.label || '').toLowerCase();
        const b = String(w.label || '').toLowerCase();
        if (a[0] && a[0] === b[0]) sim += 0.9;
        if (a.slice(-2) && a.slice(-2) === b.slice(-2)) sim += 0.9;
        return { w, sim };
      }).sort((x, y) => y.sim - x.sim);
      return scored.slice(0, count).map((x) => x.w);
    }

    function nextQuestion(ctx) {
      const pupilId = (ctx && ctx.pupilId) || '';
      turnIndex += 1;

      // 1) Check if a spaced-return missed word is due (NEVER immediately on the same child)
      let chosen = null;
      let forcedHelp = 0;
      const dueIdx = reviewQueue.findIndex((r) =>
        r.dueTurn <= turnIndex &&
        r.wordId !== lastWordId &&
        (!pupilId || r.notPupil !== pupilId)
      );
      if (dueIdx >= 0) {
        const rev = reviewQueue.splice(dueIdx, 1)[0];
        chosen = words.find((w) => w.id === rev.wordId) || null;
        forcedHelp = rev.forcedHelpLevel;
      }

      // 2) Otherwise draw from shuffled deck bag (never immediate repeat)
      if (!chosen) {
        if (!bag.length) bag = shuffleWith(words, rng);
        let pickIdx = bag.findIndex((w) => w.id !== lastWordId);
        if (pickIdx < 0) pickIdx = 0;
        chosen = bag.splice(pickIdx, 1)[0] || words[0];
      }

      lastWordId = chosen.id;
      const helpLevel = forcedHelp || computeHelpLevel();
      const isHardNot = (cfg.difficulty === 'hard' && !!chosen.notClue && rng() < 0.45);
      const distractors = pickConfusers(chosen, Math.max(1, cfg.choicesCount - 1));
      const choices = shuffleWith([chosen].concat(distractors), rng);

      const spokenPrompt = (cfg.difficulty === 'easy')
        ? (chosen.label + '. ' + (chosen.clue || ''))
        : (isHardNot ? chosen.notClue : (chosen.clue || chosen.label));

      return {
        turn: turnIndex,
        pupilId,
        target: chosen,
        choices,
        helpLevel, // silent: 1=pic+word+sound, 2=pic+sound, 3=sound-only/clue
        showWordLabels: helpLevel === 1,
        showPictures: helpLevel <= 2,
        isHardNot,
        spokenPrompt,
        saySentence: chosen.sentence || ('This is ' + chosen.label + '!')
      };
    }

    function recordAnswer(wordId, correct, info) {
      const st = stats[wordId];
      if (st) {
        if (correct) st.right += 1;
        else st.wrong += 1;
        st.lastTurn = turnIndex;
      }
      recentResults.push(!!correct);
      if (recentResults.length > 6) recentResults.shift();

      const pupilId = (info && info.pupilId) || '';
      if (!correct) {
        // Queue mistake to return in 2-3 turns with MORE help (level 1), and again near end with LESS help (level 2)
        if (!reviewQueue.some((r) => r.wordId === wordId && r.phase === 'helped')) {
          reviewQueue.push({ wordId, dueTurn: turnIndex + 2, forcedHelpLevel: 1, phase: 'helped', notPupil: pupilId });
          reviewQueue.push({ wordId, dueTurn: turnIndex + 6, forcedHelpLevel: 2, phase: 'recheck', notPupil: '' });
        }
        const wrongObj = info && info.wrongId ? words.find((w) => w.id === info.wrongId) : null;
        const targetObj = words.find((w) => w.id === wordId);
        return {
          feedback: wrongObj && targetObj
            ? (`This is ${wrongObj.label}. Find ${targetObj.clue ? targetObj.clue.replace(/\.$/, '') : targetObj.label}!`)
            : 'Listen again and try another cloud!'
        };
      }
      return { feedback: 'Great listening!' };
    }

    function getTeacherSummary() {
      const list = Object.values(stats);
      const practiced = list.filter((s) => s.right + s.wrong > 0);
      const mastered = practiced
        .filter((s) => s.right > 0 && s.wrong === 0)
        .sort((a, b) => b.right - a.right)
        .slice(0, 3)
        .map((s) => s.word);

      const toPractise = practiced
        .filter((s) => s.wrong > 0)
        .sort((a, b) => (b.wrong - a.wrong) || (a.right - b.right))
        .slice(0, 3)
        .map((s) => s.word);

      // Fill up to 3 practise suggestions with least-seen words if class had 0 mistakes
      if (toPractise.length < 3) {
        for (const s of list.sort((a, b) => a.right - b.right)) {
          if (toPractise.length >= 3) break;
          if (!toPractise.some((w) => w.id === s.word.id) && !mastered.some((w) => w.id === s.word.id)) {
            toPractise.push(s.word);
          }
        }
      }
      return { mastered, toPractise, turns: turnIndex };
    }

    return {
      nextQuestion,
      recordAnswer,
      getTeacherSummary,
      getStats: () => stats
    };
  }

  root.MotionTeachingEngine = {
    ensureTargetAvailable,
    createSession
  };
})(typeof window !== 'undefined' ? window : globalThis);
