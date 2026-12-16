/* The XP needed for each of the 10 pupil ranks / progression tiers, in ONE place.
   Aligned with PupilRanks (js/pupil-ranks.js):
   1 Deckhand (0) · 2 Beachcomber (100) · 3 Explorer (250) · 4 Map Reader (450) · 5 Trailblazer (700)
   6 Lantern Keeper (1000) · 7 Navigator (1500) · 8 First Mate (2200) · 9 Captain (3200) · 10 Island Legend (5000) */
window.EAA_EVOLUTION_XP = [0, 100, 250, 450, 700, 1000, 1500, 2200, 3200, 5000];
window.EAA_RANK_NAMES = [
  'Deckhand', 'Beachcomber', 'Explorer', 'Map Reader', 'Trailblazer',
  'Lantern Keeper', 'Navigator', 'First Mate', 'Captain', 'Island Legend'
];
/* A look-only bonus (no level change): an Explorer/Map Reader monster with this much XP glows as it nears Trailblazer. */
window.EAA_NEAR_EVOLVE_XP = window.EAA_NEAR_EVOLVE_XP || 450;
