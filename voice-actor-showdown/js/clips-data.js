/* ==========================================================================
   Voice Actor Showdown — Preloaded Viral-Video Dubbing Rounds (JSON Config)
   Add or edit rounds freely; supports YouTube start/end & local MP4 fallback
   ========================================================================== */

window.VAS_CLIPS = [
  {
    id: 'r1-pet-dog',
    round: 1,
    short: 'Dog',
    badge: 'Round 1 · Easy · Solo',
    maxPts: 100,
    mode: 'solo',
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
    badge: 'Round 2 · Easy · Solo',
    maxPts: 100,
    mode: 'solo',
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
    badge: 'Round 3 · Easy · Solo',
    maxPts: 100,
    mode: 'solo',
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
    badge: 'Round 4 · Medium · Solo',
    maxPts: 150,
    mode: 'solo',
    title: "It's Corn!",
    ytId: '1VbZE6YhjKk',
    start: 0,
    end: 15,
    en: "It's corn! A big lump with knobs. It has the juice!",
    tr: 'Bu mısır! Pütürlü kocaman bir parça. Çok sulu!',
    tip: 'Super excited, joyful voice — like corn is the best thing on Earth!'
  },
  {
    id: 'r5-apparently-kid',
    round: 5,
    short: 'TV Kid',
    badge: 'Round 5 · Boss · Solo',
    maxPts: 200,
    mode: 'solo',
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
    badge: 'Round 6 · Special Duet / Multi-Clip',
    maxPts: 200,
    mode: 'duet',
    roles: ['Big Sister', 'Little Brother'],
    title: 'Big Sister Teaches Little Brother',
    ytId: '2JZ5bJgFzT4',
    tip: 'Big Sister speaks clearly first — Little Brother imitates with big expression!',
    scenes: [
      {
        code: '6A',
        label: '6A · Solo / Duet (0:12–0:24)',
        mode: 'duet',
        start: 12,
        end: 24,
        en: 'Your dog is cute. It has a long body and short legs.',
        tr: 'Köpeğin çok tatlı. Uzun bir gövdesi ve kısa bacakları var.'
      },
      {
        code: '6B',
        label: '6B · Duet (0:52–1:12)',
        mode: 'duet',
        start: 52,
        end: 72,
        en: "Yes, that's right.",
        tr: 'Evet, doğru.'
      },
      {
        code: '6C',
        label: '6C · Duet (1:18–1:32)',
        mode: 'duet',
        start: 78,
        end: 92,
        en: 'Do you like dogs?',
        tr: 'Köpekleri sever misin?'
      },
      {
        code: '6D',
        label: '6D · Boss Solo (1:40–1:58)',
        mode: 'solo',
        start: 100,
        end: 118,
        en: 'Yes, I do. Dogs are friendly. They can help us too.',
        tr: 'Evet, severim. Köpekler cana yakındır. Bize yardım da edebilirler.'
      }
    ]
  }
];

window.VAS_CHARACTERS = [
  { id: 'c1', name: 'Emberwing',   color: '#ff5fa2', img: '../assets/monsters/art/emberwing_growing_cheer.webp',   score: 0 },
  { id: 'c2', name: 'Aquafind',    color: '#4f9dff', img: '../assets/monsters/art/aquafind_growing_cheer.webp',    score: 0 },
  { id: 'c3', name: 'Sparktail',   color: '#ffb320', img: '../assets/monsters/art/sparktail_growing_cheer.webp',   score: 0 },
  { id: 'c4', name: 'Florasprout', color: '#2fc58a', img: '../assets/monsters/art/florasprout_growing_cheer.webp', score: 0 }
];
