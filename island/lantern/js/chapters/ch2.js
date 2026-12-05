/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Chapter 2 Definition (Compass Cove · Stone Compass Tower)
   island/lantern/js/chapters/ch2.js
   - Loads Claude's chapters/ch2_clues.js & content-u4-g3/g4.js when present;
     until then cleanly falls back to Chapter 1's Unit 5 questions (documented in PROGRESS.md).
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  root.LanternChapters = root.LanternChapters || {};
  root.LanternChapters[2] = {
    num: 2,
    id: 'ch2',
    title: 'Compass Cove · Chapter 2',
    subtitle: 'The Stone Compass Tower',
    landmark: 'compass-tower',
    pieceIcon: '🧭',
    pieceName: 'Compass Pieces',
    finaleTitle: 'Chapter 2 Complete!',
    finaleSub: 'All 5 Compass Pieces rebuilt the Stone Compass Tower and its golden needle points straight to Treasure Island! You earned the Compass Navigator Badge!',
    badgeIcon: '🧭',
    usesFallbackContent: !root.LanternCh2Clues
  };
})(window);
