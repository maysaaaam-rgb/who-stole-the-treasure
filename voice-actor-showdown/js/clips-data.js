/* ==========================================================================
   Voice Actor Showdown — Warm-Theater Dubbing Studio Data
   Preloaded Viral-Video Rounds (1–6 + 6A–6D Duet) & 8 Illustrated 3D Avatars
   ========================================================================== */

window.VAS_AVATARS = [
  { key: 'emberwing',   label: 'Emberwing',   color: '#f43f5e', readyImg: '../assets/monsters/art/emberwing_growing.webp',   cheerImg: '../assets/monsters/art/emberwing_growing_cheer.webp' },
  { key: 'aquafind',    label: 'Aquafind',    color: '#38bdf8', readyImg: '../assets/monsters/art/aquafind_growing.webp',    cheerImg: '../assets/monsters/art/aquafind_growing_cheer.webp' },
  { key: 'sparktail',   label: 'Sparktail',   color: '#fbbf24', readyImg: '../assets/monsters/art/sparktail_growing.webp',   cheerImg: '../assets/monsters/art/sparktail_growing_cheer.webp' },
  { key: 'florasprout', label: 'Florasprout', color: '#10b981', readyImg: '../assets/monsters/art/florasprout_growing.webp', cheerImg: '../assets/monsters/art/florasprout_growing_cheer.webp' },
  { key: 'astralight',  label: 'Astralight',  color: '#a78bfa', readyImg: '../assets/monsters/art/astralight_growing.webp',  cheerImg: '../assets/monsters/art/astralight_growing_cheer.webp' },
  { key: 'frostfluff',  label: 'Frostfluff',  color: '#67e8f9', readyImg: '../assets/monsters/art/frostfluff_growing.webp',  cheerImg: '../assets/monsters/art/frostfluff_growing_cheer.webp' },
  { key: 'breezefin',   label: 'Breezefin',   color: '#2dd4bf', readyImg: '../assets/monsters/art/breezefin_growing.webp',   cheerImg: '../assets/monsters/art/breezefin_growing_cheer.webp' },
  { key: 'terrashell',  label: 'Terrashell',  color: '#fb923c', readyImg: '../assets/monsters/art/terrashell_growing.webp',  cheerImg: '../assets/monsters/art/terrashell_growing_cheer.webp' }
];

window.VAS_DEFAULT_CAST = [
  { id: 'cast-1', name: 'Emberwing',   avatarIdx: 0, score: 0, turns: 0, bonuses: 0 },
  { id: 'cast-2', name: 'Aquafind',    avatarIdx: 1, score: 0, turns: 0, bonuses: 0 },
  { id: 'cast-3', name: 'Sparktail',   avatarIdx: 2, score: 0, turns: 0, bonuses: 0 },
  { id: 'cast-4', name: 'Florasprout', avatarIdx: 3, score: 0, turns: 0, bonuses: 0 },
  { id: 'cast-5', name: 'Astralight',  avatarIdx: 4, score: 0, turns: 0, bonuses: 0 },
  { id: 'cast-6', name: 'Frostfluff',  avatarIdx: 5, score: 0, turns: 0, bonuses: 0 }
];

window.VAS_CLIPS = [
  {
    id: 'r1-pet-dog',
    round: 1,
    short: 'Dog',
    difficulty: 'Easy',
    mode: 'solo',
    maxPts: 100,
    title: 'Can I Pet That Dog?',
    ytId: 'P8JgEAmToC8',
    start: 0,
    end: 10,
    en: 'Can I pet that dog?',
    tr: 'Şu köpeği sevebilir miyim?',
    tip: 'Loud, dramatic voice while looking at a giant bear!'
  },
  {
    id: 'r2-our-table',
    round: 2,
    short: 'Table',
    difficulty: 'Easy',
    mode: 'solo',
    maxPts: 100,
    title: 'Oh No, Our Table!',
    ytId: 'hV3WQW7n2BU',
    start: 0,
    end: 11,
    en: "Oh no! Our table! It's broken!",
    tr: 'Olamaz! Masamız! Kırıldı!',
    tip: 'Over-the-top panic and dramatic pauses!'
  },
  {
    id: 'r3-kazoo-kid',
    round: 3,
    short: 'Kazoo',
    difficulty: 'Easy',
    mode: 'solo',
    maxPts: 100,
    title: 'Kazoo Kid',
    ytId: 'rWudYPAokNY',
    start: 0,
    end: 11,
    en: 'Wait a minute... who are you?',
    tr: 'Bir dakika... sen kimsin?',
    tip: 'Slow dramatic turn and wide surprised eyes!'
  },
  {
    id: 'r4-its-corn',
    round: 4,
    short: 'Corn',
    difficulty: 'Medium',
    mode: 'solo',
    maxPts: 150,
    title: "It's Corn!",
    ytId: '1VbZE6YhjKk',
    start: 0,
    end: 15,
    en: "It's corn! A big lump with knobs. It has the juice!",
    tr: 'Bu mısır! Pütürlü kocaman bir parça. Çok sulu!',
    tip: 'Super excited and happy — like corn is the best thing on Earth!'
  },
  {
    id: 'r5-apparently-kid',
    round: 5,
    short: 'TV Kid',
    difficulty: 'Boss Round',
    mode: 'solo',
    maxPts: 200,
    title: 'Apparently Kid',
    ytId: 'rz5TGN7eUcM',
    start: 0,
    end: 10,
    en: "Apparently, I've never been on live television before!",
    tr: 'Görünüşe göre daha önce hiç canlı yayına çıkmamışım!',
    tip: 'Fast, confident mini TV news reporter!'
  },
  {
    id: 'r6-big-sister',
    round: 6,
    short: 'Duet',
    difficulty: 'Special Duet',
    mode: 'duet',
    roles: ['Big Sister', 'Little Brother'],
    maxPts: 200,
    title: 'Big Sister Teaches Little Brother',
    ytId: '2JZ5bJgFzT4',
    tip: 'Big Sister speaks clearly first — Little Brother imitates with big expression!',
    scenes: [
      {
        code: '6A',
        shortLabel: 'Solo/Duet',
        mode: 'duet',
        start: 12,
        end: 24,
        en: 'Your dog is cute. It has a long body and short legs.',
        tr: 'Köpeğin çok tatlı. Uzun bir gövdesi ve kısa bacakları var.'
      },
      {
        code: '6B',
        shortLabel: 'Duet',
        mode: 'duet',
        start: 52,
        end: 72,
        en: "Yes, that's right.",
        tr: 'Evet, doğru.'
      },
      {
        code: '6C',
        shortLabel: 'Duet',
        mode: 'duet',
        start: 78,
        end: 92,
        en: 'Do you like dogs?',
        tr: 'Köpekleri sever misin?'
      },
      {
        code: '6D',
        shortLabel: 'Boss Solo',
        mode: 'solo',
        start: 100,
        end: 118,
        en: 'Yes, I do. Dogs are friendly. They can help us too.',
        tr: 'Evet, severim. Köpekler cana yakındır. Bize yardım da edebilirler.'
      }
    ]
  }
];
