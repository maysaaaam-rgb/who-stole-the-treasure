/**
 * ENGLISH ADVENTURE ACADEMY — DEEP CATALOG INDEX MODULE (js/catalog-index.js)
 *
 * Single source of truth for:
 *   1. Resolving Catalog entries by canonical ID or alias (`findById`)
 *   2. Classifying routes into display labels & sort priority (`describeRoute`)
 *   3. Extracting structured (`catalogIds` / `links`) or legacy prose links for Calendar & Today (`resolveEventLinks`)
 *   4. Generating clean K12NET text (`cleanK12Text`), cover scenes (`sceneForEvent`), and unit/page badges (`badgeForEvent`)
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CatalogIndex = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var ROUTE_RULES = [
    { re: /^games\/unit1-studio\//i, label: '🎬 Unit 1 Video, Song & Games', rank: 0 },
    { re: /^studio\/index\.html/i, label: '📺 35-Min Show', rank: 0 },
    { re: /^games\/motion-arena\//i, label: '🎥 Unit 1 Camera AR', rank: 1 },
    { re: /^games\/cannon3d\//i, label: '🏴‍☠️ Cannon 3D (Unit 1)', rank: 1 },
    { re: /^games\/bowling3d\//i, label: '🎳 Bowling 3D (Unit 1)', rank: 1 },
    { re: /^games\/bomb3d\//i, label: '💥 Bomb 3D (Unit 1)', rank: 1 },
    { re: /Kids-Newspaper/i, label: '📰 Newspaper HW', rank: 2 },
    { re: /^studio\/home\.html/i, label: '🏠 Home Link', rank: 2 },
    { re: /^season2-winter-speaking\//i, label: '❄️ Winter Speaking Show', rank: 0 },
    { re: /^portfolio-pack\/smartboard\.html/i, label: '📺 Smartboard Lesson', rank: 0 },
    { re: /^smart-board\//i, label: '🧭 Smart Board', rank: 0 },
    { re: /^games\/slingshot2d\//i, label: '🏹 Lantern Slingshot Pro', rank: 1 },
    { re: /^games\/motion-arena\//i, label: '🖐️ Motion Arena', rank: 1 },
    { re: /^games\/bomb3d\//i, label: '💥 Bomb or Bonus 3D', rank: 1 },
    { re: /^games\/bowling3d\//i, label: '🎳 Strike Club Bowling 3D', rank: 1 },
    { re: /^voice-actor-showdown\//i, label: '🎬 Voice Showdown', rank: 1 },
    { re: /^season2\/launch\.html/i, label: '🏮 Lantern Festival', rank: 1 },
    { re: /^season2\/certificates\.html/i, label: '🏅 Certificates', rank: 1 },
    { re: /^season2\/floor\.html/i, label: '🏆 Lantern Floor', rank: 1 },
    { re: /^season2\/mystery\.html/i, label: '🔦 Missing Light', rank: 1 },
    { re: /^season2\/show\.html/i, label: '🎤 Lantern Show', rank: 1 },
    { re: /^games\/arcade2d\//i, label: '🕹️ 2D Arcade', rank: 1 },
    { re: /^games\/cannon3d\//i, label: '🏴‍☠️ Cannon 3D', rank: 2 },
    { re: /^games\/board3d\//i, label: '🎲 Board Game 3D', rank: 2 },
    { re: /^build-the-bridge\//i, label: '🌉 Bridge 3D', rank: 2 },
    { re: /^games\/[a-z0-9]+3d\//i, label: '🎮 3D Game', rank: 2 },
    { re: /^game-maker\//i, label: '🎮 Game', rank: 2 },
    { re: /Mystery-Booklet|Mystery-Missing-Light/i, labelFn: function (u) { return /\.pdf$/i.test(u) ? '🕵️ Mystery Booklet PDF' : '🕵️ Mystery Booklet HTML'; }, rank: 3 },
    { re: /^portfolio-pack\/index\.html/i, label: '📖 Print A5 Booklet', rank: 4 },
    { re: /exit-slip/i, label: '🖨️ Exit Slip', rank: 4 },
    { re: /worksheet/i, label: '🖨️ Worksheet', rank: 4 },
    { re: /^lesson-plans\//i, label: '📋 Plan', rank: 5 },
    { re: /\.pdf$/i, label: '🖨️ Print', rank: 4 },
    { re: /print|poster|paper|note|cards|sheet/i, label: '🖨️ Open', rank: 4 }
  ];

  var REVISION_PACK_HTML = {
    'Grade4-Revision-1-Words-and-Writing-Pack.pdf': 'g4-revision-1.html',
    'Grade4A-Revision-1-Reading-and-Writing-Pack.pdf': 'g4a-revision-1.html',
    'Grade3-Revision-1-Words-and-Writing-Pack.pdf': 'g3-revision-1.html',
    'Grade3-Revision-2-Reading-and-Writing-Pack.pdf': 'g3-revision-2.html'
  };

  function getRegistry(registry) {
    if (Array.isArray(registry)) return registry;
    if (root && Array.isArray(root.GAMES_REGISTRY)) return root.GAMES_REGISTRY;
    if (root && Array.isArray(root.GAMES_DATA)) return root.GAMES_DATA;
    return [];
  }

  function findById(id, registry) {
    if (!id) return null;
    var key = String(id).trim();
    var list = getRegistry(registry);
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item) continue;
      if (item.id === key) return item;
      if (Array.isArray(item.aliases) && item.aliases.indexOf(key) !== -1) return item;
    }
    return null;
  }

  function describeRoute(url) {
    var u = String(url || '');
    for (var i = 0; i < ROUTE_RULES.length; i++) {
      var rule = ROUTE_RULES[i];
      if (rule.re.test(u)) {
        return {
          label: rule.labelFn ? rule.labelFn(u) : rule.label,
          rank: rule.rank,
          isSeason2: /^season2\//i.test(u)
        };
      }
    }
    return { label: '▶ Open lesson', rank: 0, isSeason2: /^season2\//i.test(u) };
  }

  function resolveEventLinks(event, registry) {
    var e = event || {};
    var out = [];
    var seen = Object.create(null);

    function add(lab, u, explicitRank) {
      if (!u || seen[u]) return;
      seen[u] = 1;
      var info = describeRoute(u);
      out.push({
        label: lab || info.label,
        url: u,
        rank: explicitRank != null ? explicitRank : info.rank
      });
    }

    function hasPrefix(p) {
      var lp = p.toLowerCase();
      return out.some(function (l) { return String(l.url || '').toLowerCase().indexOf(lp) === 0; });
    }

    // 1. Structured catalogIds / links take priority (zero prose smuggling)
    if (Array.isArray(e.catalogIds)) {
      e.catalogIds.forEach(function (cid) {
        var entry = findById(cid, registry);
        if (entry && entry.route) {
          var info = describeRoute(entry.route);
          var lbl = info.label !== '▶ Open lesson' ? info.label : ((entry.icon ? entry.icon + ' ' : '') + (entry.title || entry.id));
          add(lbl, entry.route, info.rank);
        }
      });
    }
    if (Array.isArray(e.links)) {
      e.links.forEach(function (lk) {
        if (Array.isArray(lk) && lk[1]) add(lk[0], lk[1]);
        else if (lk && lk.url) add(lk.label, lk.url, lk.rank);
      });
    }

    // 2. Backward-compatible extraction from legacy prose notes & url fields
    var txt = (e.title || '') + ' ' + (e.note || '') + ' ' + (e.url || '');
    var re = /(?:^|[\s(:,])((?:lesson-plans\/[A-Za-z0-9_.-]+)|(?:[a-z0-9][a-z0-9-]*\/[A-Za-z0-9_.\/-]*\.(?:html|pdf)(?:\?[A-Za-z0-9_=&.-]*)?)|(?:(?:quiz|review|unit|alice|revision|speaking)-[a-z0-9-]+\/?(?=[\s).,;]|$)))/g;
    var m;
    while ((m = re.exec(txt))) {
      var u = m[1].replace(/[.,;]+$/, '');
      if (/^alice-party/i.test(u)) continue;
      if (/^lesson-plans\//.test(u) && !/\.(pdf|docx|html)$/.test(u)) u += '.pdf';
      if (!/\.(html|pdf)/.test(u) && !/\/$/.test(u)) u += '/';
      if (!/\//.test(u) || seen[u]) continue;
      var info = describeRoute(u);
      add(info.label, u, info.rank);
    }

    var g = /class-(\d)/.exec(e.classId || '');
    var ck = (/class-(\w+)/.exec(e.classId || '') || [])[1];
    out.slice().forEach(function (l) {
      var f = l.url.replace('revision-pack/', '');
      if (REVISION_PACK_HTML[f]) add('▶ Open lesson', 'revision-pack/' + REVISION_PACK_HTML[f], 0);
    });
    if (g && /Remember first|Smart mix/i.test(txt)) add('🎮 Game', 'game-maker/index.html?set=smart-g' + g[1] + '&game=cannon', 2);
    if (/\bbomb\s+or\s+bonus\b|\bbomb\s*3d\b/i.test(txt) && !hasPrefix('games/bomb3d/')) add('💥 Bomb or Bonus 3D', 'games/bomb3d/index.html', 1);
    if (/\bstrike\s+club\b|\bbowling\s*3d\b/i.test(txt) && !hasPrefix('games/bowling3d/')) add('🎳 Strike Club Bowling 3D', 'games/bowling3d/index.html', 1);
    if (/\bsmart\s+board\b/i.test(txt) && !hasPrefix('smart-board/')) add('🧭 Smart Board', 'smart-board/index.html', 0);
    if (/\blantern\s+floor\b/i.test(txt) && !hasPrefix('season2/floor.html')) add('🏆 Lantern Floor', 'season2/floor.html' + (ck ? '?class=' + ck.toUpperCase() : ''), 1);
    if (/\bvoice(?:\s+actor)?\s+showdown\b/i.test(txt) && !hasPrefix('voice-actor-showdown/')) add('🎬 Voice Showdown', 'voice-actor-showdown/index.html', 1);

    out.sort(function (a, b) { return a.rank - b.rank; });
    return out.map(function (x) { return [x.label, x.url]; });
  }

  function cleanK12Text(e) {
    var t = String((e && e.title) || '').trim();
    var n = String((e && e.note) || '')
      .replace(/\s*\([^)]*\.(?:html|pdf)[^)]*\)/gi, '')
      .replace(/\s*(?:Printables?|Plan|Game|Open|Booklet):\s*(?:[a-z0-9/._-]+\.(?:html|pdf)(?:\?[a-z0-9_=&-]+)?(?:\s*(?:and|,|\/)\s*)?)+/gi, '')
      .replace(/\s*in\s+[a-z0-9/._-]+\.(?:html|pdf)(?:\?[a-z0-9_=&-]+)?/gi, '')
      .replace(/\s*[a-z0-9/._-]+\.(?:html|pdf)(?:\?[a-z0-9_=&-]+)?/gi, '')
      .replace(/\s+in\s*(?=[.,!?;]|$)/gi, '')
      .replace(/\s*\.\s*\./g, '.')
      .replace(/\s+([.,!?;])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .replace(/[\s.]+$/, '')
      .trim();
    return n ? (t + ': ' + n + (/[!?]$/.test(n) ? '' : '.')) : t;
  }

  function sceneForEvent(e, grade, fallbackSrc) {
    var ev = e || {};
    var ttl = String(ev.title || '');
    var txt = ttl + ' ' + (ev.note || '') + ' ' + (Array.isArray(ev.catalogIds) ? ev.catalogIds.join(' ') : '');
    var g = Number(grade) || (/class-4/i.test(ev.classId || '') ? 4 : 3);

    /* calm lessons: the picture of the lesson itself (a note that says "mystery sounds" is not the Missing Light mystery) */
    var lk = (Array.isArray(ev.links) ? ev.links : []).map(function (l) { return Array.isArray(l) ? l[1] : (l && (l.url || l.route || l.href)) || ''; }).join(' ');
    var calm = /calm-lessons\/index\.html\?l=(g3-change|g4-noise|g3-mars|g4-show)/.exec(lk);
    if (calm) {
      var two = { 'g3-change': [/Clean Cars/i, 'calm-lessons/g3-change/art/k2.webp', 'calm-lessons/g3-change/art/b3.webp'],
        'g4-noise': [/Beethoven/i, 'review-g4-sound-detectives/img/scene-beethoven-conduct.webp', 'review-g4-sound-detectives/img/scene-studio-record.webp'],
        'g3-mars': [/^$/, '', 'wednesday-30dec-lessons/art/mars_veo_bg.webp'], 'g4-show': [/^$/, '', 'review-g4-show/art/bg_stage.webp'] }[calm[1]];
      return { src: two[0].test(ttl) ? two[1] : two[2], cover: true };
    }
    if (/unit1-studio|g3-u1|g4-u1|Clara['’]?s Robot|Awake Your Brain|Alice['’]?s Door|Unit 1 Review/i.test(txt)) {
      return { src: (g === 4 || /g4-u1|grade=4|Brain|Alice/i.test(txt)) ? 'games/unit1-studio/art/u1_g4_wonderland_door.webp' : 'games/unit1-studio/art/u1_g3_story_plan.webp', cover: true };
    }
    if (/Winter Market|Winter Weekend|Winter Mystery|Winter Speaking|season2-winter-speaking/i.test(txt)) {
      return { src: (g === 4 || /Weekend|Snow Mystery|grade=g4/i.test(txt)) ? 'season2-winter-speaking/art/g4_hero_weekend.webp' : 'season2-winter-speaking/art/g3_hero_market.webp', cover: true };
    }
    if (/Slingshot|Fortress Race|slingshot2d/i.test(ttl)) return { src: 'games/slingshot2d/art/bg_valley.webp', cover: true };
    if (/Launch Show|Lantern Festival/i.test(ttl)) return { src: 'season2/art/bg_great_lantern.webp', cover: true };
    if (/Make-Up Mission 1|season2-makeup1-words/i.test(txt)) return { src: g === 4 ? 'magic-book/art/bg_g4_stage.webp' : 'magic-book/art/bg_g3_egypt_street.webp', cover: true };
    if (/Make-Up Mission 2|season2-makeup2-sentences/i.test(txt)) return { src: g === 4 ? 'magic-book/art/bg_g4_studio.webp' : 'magic-book/art/bg_g3_garden_dig.webp', cover: true };
    if (/Make-Up Mission 3|season2-makeup3-stories/i.test(txt)) return { src: g === 4 ? 'magic-book/art/bg_g4_stage.webp' : 'magic-book/art/bg_g3_garden_dig.webp', cover: true };
    if (/Lantern Floor|Floor Duel/i.test(ttl)) return { src: 'season2/art/bg_floor_arena.webp', cover: true };
    if (/Missing Light|Mystery/i.test(ttl)) return { src: 'season2/art/bg_lighthouse_dark.webp', cover: true };
    if (/Lantern Show|TV Show/i.test(ttl)) return { src: 'season2/art/bg_tv_studio.webp', cover: true };
    if (/Missing Light|Lantern Mystery/i.test(txt)) return { src: 'season2/art/bg_lighthouse_dark.webp', cover: true };
    if (/Lantern Floor|Floor Duel/i.test(txt)) return { src: 'season2/art/bg_floor_arena.webp', cover: true };
    if (/Lantern Show|Talk Show|TV Show/i.test(txt)) return { src: 'season2/art/bg_tv_studio.webp', cover: true };
    if (/Season 2|Launch Show/i.test(txt)) return { src: 'season2/art/bg_great_lantern.webp', cover: true };
    if (ev.type === 'unit5' || /Make Some Noise|Let's Go Back|Magic Book/i.test(txt)) {
      if (g === 4 || /Make Some Noise/i.test(txt)) {
        return { src: /studio|foley/i.test(txt) ? 'magic-book/art/bg_g4_studio.webp' : 'magic-book/art/bg_g4_stage.webp', cover: true };
      }
      return { src: /dig|garden|capsule/i.test(txt) ? 'magic-book/art/bg_g3_garden_dig.webp' : 'magic-book/art/bg_g3_egypt_street.webp', cover: true };
    }
    return { src: fallbackSrc || 'platform-art/m_lesson.webp', cover: false };
  }

  function badgeForEvent(e, idx, total) {
    var ev = e || {};
    var txt = (ev.title || '') + ' ' + (ev.note || '') + ' ' + (Array.isArray(ev.catalogIds) ? ev.catalogIds.join(' ') : '');
    if (ev._ship) return { val: 'Lesson ' + ev._ship.lesson + ' of 7', lbl: 'Ship Week' };
    if (/unit1-studio|g3-u1|g4-u1|Unit 1 Review/i.test(txt)) return { val: 'Unit 1 · Pixar Review', lbl: 'Living Studio' };
    if (/Winter Market|Winter Weekend|Winter Mystery|season2-winter-speaking/i.test(txt)) return { val: 'Hard Mode · 60 min', lbl: 'Speaking Show' };
    if (/Slingshot|Fortress Race|slingshot2d/i.test(txt)) return { val: '4-Fortress Race', lbl: '2D Physics' };
    var mm = /Make-Up Mission (\d)/i.exec(txt);
    if (mm) return { val: 'Mission ' + mm[1] + ' of 3', lbl: 'Exam Make-Up' };
    if (/MEB Government Book/i.test(txt)) return { val: 'MEB + 5m Write', lbl: 'Book & Writing' };
    if (/Season 2|Launch Show/i.test(txt)) return { val: 'Season 2 · Launch Day', lbl: 'Event' };
    if (/Lantern Floor|Missing Light|Lantern Show/i.test(txt)) return { val: 'Season 2 · Week 1', lbl: 'Chapter' };
    var um = /Unit\s*\d+/i.exec(txt);
    var pm = /pp?\.\s*\d+(?:\s*[–-]\s*\d+)?/i.exec(txt);
    if (um && pm) return { val: um[0] + ' · ' + pm[0], lbl: 'Unit & Pages' };
    if (pm) return { val: pm[0], lbl: 'Pages' };
    if (um) return { val: um[0], lbl: 'Unit' };
    return { val: 'Lesson ' + ((idx || 0) + 1) + ' of ' + (total || 1), lbl: 'Schedule' };
  }

  return {
    ROUTE_RULES: ROUTE_RULES,
    findById: findById,
    describeRoute: describeRoute,
    resolveEventLinks: resolveEventLinks,
    cleanK12Text: cleanK12Text,
    sceneForEvent: sceneForEvent,
    badgeForEvent: badgeForEvent
  };
});
