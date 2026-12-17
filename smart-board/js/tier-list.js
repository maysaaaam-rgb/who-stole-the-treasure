/* ==========================================================================
   SMART BOARD · TIER LIST DEBATE STUDIO (/tierlist)
   --------------------------------------------------------------------------
   Kid-loved S / A / B / C visual ranking game built for Grade 3 & Grade 4
   A1 ESL smartboards:
   - Tactile Drag-and-Drop AND 1-Tap Select -> Tap Tier (smartboard friendly)
   - Forces genuine 3-Point 'because' sentences ("I put ___ in S-Tier because...")
   - Tap-to-hear A1 adjective/reason chips for zero-shame ★ Explorer support
   - 4 Monster Teams turn tracker + +10 pts speaking award + Pin to Smart Board
   ========================================================================== */
(function (root) {
  'use strict';

  const SB = root.SB;
  if (!SB) return;
  const { $, esc, toast, AU, AI, HANDLERS } = SB;

  const TEAMS = [
    { id: 'ember', name: 'Emberwing',   color: '#ff5fa2', dark: '#c93474', soft: '#ffe4f0', img: '../assets/monsters/art/emberwing_growing_cheer.webp' },
    { id: 'aqua',  name: 'Aquafind',    color: '#4f9dff', dark: '#256fd1', soft: '#e0efff', img: '../assets/monsters/art/aquafind_growing_cheer.webp' },
    { id: 'spark', name: 'Sparktail',   color: '#ffb320', dark: '#c98200', soft: '#fff3d1', img: '../assets/monsters/art/sparktail_growing_cheer.webp' },
    { id: 'flora', name: 'Florasprout', color: '#2fc58a', dark: '#1b9466', soft: '#dcfce7', img: '../assets/monsters/art/florasprout_growing_cheer.webp' }
  ];

  const TIERS = [
    { id: 'S', label: 'S-Tier', sub: 'LEGENDARY!', color: '#ffb320', dark: '#b87400', soft: '#fff6d8' },
    { id: 'A', label: 'A-Tier', sub: 'AWESOME!',   color: '#2fc58a', dark: '#16855a', soft: '#e3f9ef' },
    { id: 'B', label: 'B-Tier', sub: 'GOOD',       color: '#4f9dff', dark: '#2167c7', soft: '#e8f3ff' },
    { id: 'C', label: 'C-Tier', sub: 'HMM...',     color: '#ff5fa2', dark: '#c02d6c', soft: '#ffe8f2' }
  ];

  const REASONS = ['fun', 'cool', 'yummy', 'cute', 'exciting', 'fast', 'magic', 'easy', 'loud', 'tricky'];

  const ITEM_META = {
    music: { label: 'Music', emoji: '🎵' }, art: { label: 'Art', emoji: '🎨' }, math: { label: 'Maths', emoji: '🔢' },
    maths: { label: 'Maths', emoji: '🔢' }, science: { label: 'Science', emoji: '🔬' }, english: { label: 'English', emoji: '🗣️' },
    pe: { label: 'P.E. Sports', emoji: '⚽' }, reading: { label: 'Reading', emoji: '📖' }, drama: { label: 'Drama', emoji: '🎭' },
    pizza: { label: 'Pizza', emoji: '🍕' }, ice_cream: { label: 'Ice cream', emoji: '🍦' }, apple: { label: 'Apple', emoji: '🍎' },
    cake: { label: 'Cake', emoji: '🎂' }, banana: { label: 'Banana', emoji: '🍌' }, carrot: { label: 'Carrot', emoji: '🥕' },
    soup: { label: 'Soup', emoji: '🥣' }, sandwich: { label: 'Sandwich', emoji: '🥪' },
    cat: { label: 'Cat', emoji: '🐱' }, dog: { label: 'Dog', emoji: '🐶' }, dolphin: { label: 'Dolphin', emoji: '🐬' },
    owl: { label: 'Owl', emoji: '🦉' }, lion: { label: 'Lion', emoji: '🦁' }, rabbit: { label: 'Rabbit', emoji: '🐰' },
    turtle: { label: 'Turtle', emoji: '🐢' }, dragon: { label: 'Dragon', emoji: '🐉' },
    pyramid: { label: 'Pyramid', emoji: '🔺' }, crown: { label: 'Pharaoh Crown', emoji: '👑' }, camel: { label: 'Camel', emoji: '🐪' },
    nile_boat: { label: 'Nile Boat', emoji: '⛵' }, scarab: { label: 'Golden Scarab', emoji: '🪲' }, time_capsule: { label: 'Time Capsule', emoji: '🚀' },
    lantern: { label: 'Lantern', emoji: '🏮' }, compass: { label: 'Compass', emoji: '🧭' },
    teacup: { label: 'Magic Teacup', emoji: '☕' }, white_rabbit: { label: 'White Rabbit', emoji: '🐰' }, pocket_watch: { label: 'Pocket Watch', emoji: '🕰️' },
    mushroom: { label: 'Mushroom', emoji: '🍄' }, golden_key: { label: 'Golden Key', emoji: '🔑' }, castle: { label: 'Castle', emoji: '🏰' },
    foley_drums: { label: 'Foley Studio', emoji: '🥁' }, top_hat: { label: 'Tall Hat', emoji: '🎩' }
  };

  const DECKS = [
    { id: 'subjects',   icon: '🔬', name: 'School Subjects', sub: 'Favourite Subjects', items: ['music', 'art', 'maths', 'science', 'english', 'pe', 'reading', 'drama'] },
    { id: 'food',       icon: '🍕', name: 'Food & Treats',   sub: 'Yummy Debate',       items: ['pizza', 'ice_cream', 'apple', 'cake', 'banana', 'carrot', 'soup', 'sandwich'] },
    { id: 'animals',    icon: '🐾', name: 'Animals & Pets',  sub: 'Grade 3 & 4 A1',     items: ['cat', 'dog', 'dolphin', 'owl', 'lion', 'rabbit', 'turtle', 'dragon'] },
    { id: 'egypt',      icon: '🏺', name: 'Ancient Egypt',   sub: 'Grade 3 World',      items: ['pyramid', 'crown', 'camel', 'nile_boat', 'scarab', 'time_capsule', 'lantern', 'compass'] },
    { id: 'wonderland', icon: '🎩', name: 'Wonderland',      sub: 'Grade 4 World',      items: ['teacup', 'white_rabbit', 'pocket_watch', 'mushroom', 'golden_key', 'castle', 'foley_drums', 'top_hat'] },
    { id: 'lesson',     icon: '📚', name: "Today's Lesson",  sub: 'From Lesson Words',  items: [] }
  ];

  function slugId(s) {
    return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  }
  function makeItem(raw) {
    const id = slugId(raw) || 'item';
    if (ITEM_META[id]) {
      const art = SB.findArt ? SB.findArt(ITEM_META[id].label.toLowerCase()) : '';
      return { id, label: ITEM_META[id].label, emoji: ITEM_META[id].emoji, art: art ? ('../' + art) : '' };
    }
    const clean = String(raw || '').replace(/_/g, ' ').trim();
    const label = clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Item';
    const lex = AI && AI.lookup ? AI.lookup(clean) : null;
    const art = SB.findArt ? SB.findArt(clean.toLowerCase()) : '';
    return {
      id,
      label,
      emoji: (lex && lex.emoji) || '✨',
      art: art ? ('../' + art) : ''
    };
  }

  let rootEl = null;
  const S = {
    open: false,
    screen: 'lobby', // 'lobby' | 'stage'
    deckId: 'subjects',
    teamMode: 'teams',
    customItems: [],
    lessonItems: [],
    items: [],
    placements: {}, // itemId -> 'S' | 'A' | 'B' | 'C' | null
    selectedId: null,
    lastPlaced: null, // { item, tierId, reason }
    activeTeam: 0,
    scores: [0, 0, 0, 0],
    selectedReason: 'fun'
  };

  async function refreshLessonItems() {
    try {
      const L = root.SmartLessons;
      if (!L || !L.current) return;
      const cur = await L.current();
      const raw = (cur && Array.isArray(cur.words)) ? cur.words.slice(0, 8) : [];
      S.lessonItems = raw.map((w) => String(w || '').trim()).filter(Boolean);
      DECKS[5].items = S.lessonItems;
      DECKS[5].sub = S.lessonItems.length ? `${S.lessonItems.length} lesson items` : 'Uses Starter Picks';
    } catch (e) {}
  }

  function ensureOverlay() {
    if (rootEl) return rootEl;
    rootEl = document.createElement('div');
    rootEl.id = 'tlOverlay';
    rootEl.className = 'tl-overlay hidden';
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-label', 'Tier List English Debate Studio');
    document.body.appendChild(rootEl);
    return rootEl;
  }

  function openStudio(argString) {
    ensureOverlay();
    const raw = String(argString || '').split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
    S.customItems = raw.slice(0, 10);
    if (S.customItems.length) S.deckId = 'custom';
    S.open = true;
    S.screen = 'lobby';
    rootEl.classList.remove('hidden');
    AU.pop();
    refreshLessonItems().then(() => {
      if (S.open && S.screen === 'lobby') render();
    });
    render();
  }

  function closeStudio() {
    S.open = false;
    if (rootEl) rootEl.classList.add('hidden');
    AU.pop();
  }

  function activeRawItems() {
    if (S.deckId === 'custom' && S.customItems.length) return S.customItems;
    const d = DECKS.find((x) => x.id === S.deckId) || DECKS[0];
    return (d.items && d.items.length >= 4) ? d.items : DECKS[0].items;
  }

  function startStage() {
    AU.sparkle();
    S.items = activeRawItems().slice(0, 8).map(makeItem);
    S.placements = {};
    S.selectedId = S.items[0] ? S.items[0].id : null;
    S.lastPlaced = null;
    S.activeTeam = 0;
    S.scores = [0, 0, 0, 0];
    S.selectedReason = 'fun';
    S.screen = 'stage';
    render();
  }

  function placeItem(itemId, tierId) {
    const item = S.items.find((x) => x.id === itemId);
    if (!item) return;
    S.placements[itemId] = tierId || null;
    if (tierId) {
      AU.pop();
      S.lastPlaced = { item, tierId, reason: S.selectedReason };
      // Auto-select next unplaced item so fast smartboard tapping flows smoothly!
      const next = S.items.find((x) => !S.placements[x.id]);
      S.selectedId = next ? next.id : null;
    } else {
      S.selectedId = itemId;
    }
    render();
  }

  function buildSpokenSentence() {
    const targetItem = (S.lastPlaced && S.lastPlaced.item) || S.items.find((x) => x.id === S.selectedId) || S.items[0];
    const tier = (S.lastPlaced && S.lastPlaced.tierId) || 'S';
    const name = targetItem ? targetItem.label : 'this';
    return `I put ${name} in ${tier}-Tier because it is ${S.selectedReason}!`;
  }

  function awardSpeakingPoint() {
    const idx = S.activeTeam;
    if (S.teamMode === 'teams') {
      S.scores[idx] += 10;
      S.activeTeam = (S.activeTeam + 1) % TEAMS.length;
    }
    AU.correct();
    const sentence = buildSpokenSentence();
    if (SB.opts && SB.opts.speak) AU.speak(sentence, { rate: 0.88 });
    toast(`⭐ +10 pts for a full 'because' sentence!`);
    render();
  }

  /* Register clean Smart Board card builder for pinned Tier Lists */
  if (SB.BUILDERS) {
    SB.BUILDERS.tierlist_card = function (body, o) {
      const d = o.data || {};
      body.className += ' card tl-board-card';
      const rowsHtml = TIERS.map((t) => {
        const list = (d.rows && d.rows[t.id]) || [];
        return `<div class="tl-bc-row">
          <span class="tl-bc-tag" style="background:${t.color}">${t.id}</span>
          <div class="tl-bc-items">${list.length ? list.map((it) => `<span>${esc(it.emoji)} ${esc(it.label)}</span>`).join('') : '<em>—</em>'}</div>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="tl-bc-head"><span>📊</span><b>${esc(d.title || 'Class Tier List')}</b></div><div class="tl-bc-rows">${rowsHtml}</div>`;
    };
  }

  function pinTierListToBoard() {
    const rows = { S: [], A: [], B: [], C: [] };
    S.items.forEach((it) => {
      const t = S.placements[it.id];
      if (t && rows[t]) rows[t].push({ label: it.label, emoji: it.emoji });
    });
    const d = DECKS.find((x) => x.id === S.deckId);
    SB.addObject('tierlist_card', {
      title: d ? `${d.icon} ${d.name} Tier List` : '📊 Class Tier List',
      rows
    }, { x: 140, y: 100 });
    AU.fanfare();
    toast('📌 Class Tier List pinned onto the Smart Board!');
    closeStudio();
  }

  function renderLobby() {
    const decksList = (S.customItems.length
      ? [{ id: 'custom', icon: '✨', name: 'Custom List', sub: `${S.customItems.length} items`, items: S.customItems }].concat(DECKS)
      : DECKS);

    return `
      <div class="tl-shell tl-lobby">
        <header class="tl-topbar">
          <div class="tl-brand">
            <span class="tl-badge-ico">📊</span>
            <div>
              <h1>Tier List Debate Studio</h1>
              <p>Rank items from S-Tier Legendary to C-Tier — and explain WHY with full "because" sentences!</p>
            </div>
          </div>
          <button type="button" class="tl-close-btn" id="tlBtnClose">✕ Board</button>
        </header>

        <div class="tl-lobby-grid">
          <section class="tl-card">
            <h2>1. Choose Topic Deck</h2>
            <div class="tl-decks-grid">
              ${decksList.map((d) => `
                <button type="button" class="tl-deck-btn ${S.deckId === d.id ? 'active' : ''}" data-tldeck="${esc(d.id)}">
                  <span class="tl-di">${d.icon}</span>
                  <span><b>${esc(d.name)}</b><small>${esc(d.sub)}</small></span>
                </button>
              `).join('')}
            </div>
            <div class="tl-custom-box">
              <input id="tlCustomInp" type="text" placeholder="✏️ Or type 4–8 custom items: football, basketball, swimming, chess…" value="${esc(S.deckId === 'custom' ? S.customItems.join(', ') : '')}" autocomplete="off">
              <button type="button" class="tl-mini-btn" id="tlUseCustom">Use List</button>
            </div>
          </section>

          <section class="tl-card">
            <h2>2. Preview &amp; Speaking Rule</h2>
            <div class="tl-preview-box">
              <div class="tl-prev-chips">
                ${activeRawItems().slice(0, 8).map((w) => {
                  const it = makeItem(w);
                  return `<span class="tl-prev-chip">${esc(it.emoji)} ${esc(it.label)}</span>`;
                }).join('')}
              </div>
              <div class="tl-mini-tiers">
                ${TIERS.map((t) => `<span style="--rc:${t.color};--rd:${t.dark}"><b>${t.id}</b> ${t.sub}</span>`).join('')}
              </div>
              <div class="tl-rule-card">
                <div class="tl-trap">❌ 1-Word Trap: <s>"S-Tier!"</s></div>
                <div class="tl-hero">✅ 3-Point Sentence: <b>"I put ___ in S-Tier because it is ___!"</b></div>
              </div>
            </div>
            <div class="tl-team-toggle">
              <button type="button" class="tl-pill ${S.teamMode === 'teams' ? 'active' : ''}" data-tltmode="teams">🏆 4 Monster Teams</button>
              <button type="button" class="tl-pill ${S.teamMode === 'solo' ? 'active' : ''}" data-tltmode="solo">🌟 Whole Class Vote</button>
            </div>
            <button type="button" class="tl-start-btn" id="tlBtnStart">▶ Start Tier List Debate!</button>
          </section>
        </div>
      </div>
    `;
  }

  function renderTile(it, isCompact) {
    const sel = S.selectedId === it.id;
    return `<button type="button" class="tl-tile ${sel ? 'is-selected' : ''} ${isCompact ? 'is-placed' : ''}" draggable="true" data-tile="${esc(it.id)}">
      ${it.art ? `<img src="${esc(it.art)}" alt="" draggable="false">` : `<span class="tl-tile-em">${esc(it.emoji)}</span>`}
      <b>${esc(it.label)}</b>
    </button>`;
  }

  function renderStage() {
    const unplaced = S.items.filter((it) => !S.placements[it.id]);
    const placedCount = S.items.length - unplaced.length;
    const activeTeam = S.teamMode === 'teams' ? TEAMS[S.activeTeam] : null;
    const focusItem = (S.lastPlaced && S.lastPlaced.item) || S.items.find((x) => x.id === S.selectedId) || S.items[0];
    const focusTier = (S.lastPlaced && S.lastPlaced.tierId) || 'S';

    return `
      <div class="tl-shell tl-stage">
        <header class="tl-stage-hud">
          <div class="tl-hud-l">
            <span class="tl-prog-pill">${placedCount} / ${S.items.length} Ranked</span>
            ${activeTeam ? `<span class="tl-turn-pill" style="--tc:${activeTeam.color};--ts:${activeTeam.soft}"><img src="${activeTeam.img}" alt=""><b>${esc(activeTeam.name)}'s Turn!</b></span>` : ''}
          </div>
          <div class="tl-sentence-bar">
            <span>🗣️</span>
            <b>"I put <u>${esc(focusItem ? focusItem.label : '___')}</u> in <u>${esc(focusTier)}-Tier</u> because it is <u>${esc(S.selectedReason)}</u>!"</b>
            <button type="button" class="tl-say-btn" id="tlBtnSpeakSent" title="Hear sentence aloud">🔊</button>
          </div>
          <div class="tl-hud-r">
            <button type="button" class="tl-pin-btn" id="tlBtnPinBoard" ${placedCount === 0 ? 'disabled' : ''}>📌 Pin to Board</button>
            <button type="button" class="tl-close-btn" id="tlBtnLobby" title="Change Deck">⚙️</button>
            <button type="button" class="tl-close-btn" id="tlBtnClose" title="Exit to Board">✕</button>
          </div>
        </header>

        ${S.teamMode === 'teams' ? `
          <div class="tl-team-strip">
            ${TEAMS.map((t, i) => `
              <button type="button" class="tl-team-pill ${i === S.activeTeam ? 'is-turn' : ''}" data-pickteam="${i}" style="--tc:${t.color};--ts:${t.soft}">
                <img src="${t.img}" alt=""><span>${esc(t.name)}</span><b>${S.scores[i]}</b>
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div class="tl-stage-main">
          <div class="tl-tiers-col">
            ${TIERS.map((t) => {
              const tierItems = S.items.filter((it) => S.placements[it.id] === t.id);
              return `
                <div class="tl-row ${S.selectedId ? 'is-drop-ready' : ''}" data-tierdrop="${t.id}" style="--rc:${t.color};--rd:${t.dark};--rs:${t.soft}">
                  <div class="tl-row-label">
                    <strong>${t.id}</strong>
                    <small>${t.sub}</small>
                  </div>
                  <div class="tl-row-items">
                    ${tierItems.length ? tierItems.map((it) => renderTile(it, true)).join('') : `<span class="tl-row-hint">${S.selectedId ? 'Tap here or drop tile!' : 'Drop tile here'}</span>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <aside class="tl-side-panel">
            <div class="tl-dock-box">
              <div class="tl-dock-head">
                <b>🎴 Cards to Rank (${unplaced.length})</b>
                <small>Tap a card, then tap S / A / B / C!</small>
              </div>
              <div class="tl-unplaced-grid" data-tierdrop="">
                ${unplaced.length
                  ? unplaced.map((it) => renderTile(it, false)).join('')
                  : `<div class="tl-all-done">🏆 All cards ranked!<br><small>Debate &amp; tap 📌 Pin to Board!</small></div>`}
              </div>
            </div>

            <div class="tl-reasons-box">
              <b>💬 Reason Words ("because it is…")</b>
              <div class="tl-reason-chips">
                ${REASONS.map((r) => `<button type="button" class="tl-rchip ${S.selectedReason === r ? 'active' : ''}" data-reason="${r}">${r}</button>`).join('')}
              </div>
            </div>

            <button type="button" class="tl-award-btn" id="tlBtnAward">⭐ Great Full Sentence! (+10 pts)</button>
          </aside>
        </div>
      </div>
    `;
  }

  function render() {
    if (!rootEl) return;
    rootEl.innerHTML = S.screen === 'lobby' ? renderLobby() : renderStage();
    wireEvents();
  }

  function wireEvents() {
    if (!rootEl) return;
    const on = (sel, ev, fn) => { const el = rootEl.querySelector(sel); if (el) el.addEventListener(ev, fn); };

    on('#tlBtnClose', 'click', closeStudio);
    on('#tlBtnLobby', 'click', () => { S.screen = 'lobby'; AU.pop(); render(); });

    if (S.screen === 'lobby') {
      rootEl.querySelectorAll('[data-tldeck]').forEach((b) => b.addEventListener('click', () => {
        S.deckId = b.dataset.tldeck; AU.pop(); render();
      }));
      rootEl.querySelectorAll('[data-tltmode]').forEach((b) => b.addEventListener('click', () => {
        S.teamMode = b.dataset.tltmode; AU.pop(); render();
      }));
      const applyCustom = () => {
        const inp = rootEl.querySelector('#tlCustomInp');
        const list = (inp ? inp.value : '').split(/[,\n]+/).map((x) => x.trim()).filter(Boolean).slice(0, 10);
        if (list.length < 2) { toast('Type at least 2 items separated by commas!'); return; }
        S.customItems = list;
        S.deckId = 'custom';
        AU.sparkle();
        render();
      };
      on('#tlUseCustom', 'click', applyCustom);
      on('#tlCustomInp', 'keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyCustom(); } });
      on('#tlBtnStart', 'click', startStage);
      return;
    }

    // Stage events
    on('#tlBtnSpeakSent', 'click', () => AU.speak(buildSpokenSentence(), { rate: 0.86 }));
    on('#tlBtnAward', 'click', awardSpeakingPoint);
    on('#tlBtnPinBoard', 'click', pinTierListToBoard);

    rootEl.querySelectorAll('[data-pickteam]').forEach((b) => b.addEventListener('click', () => {
      S.activeTeam = Number(b.dataset.pickteam) || 0;
      AU.pop();
      render();
    }));

    rootEl.querySelectorAll('[data-reason]').forEach((b) => b.addEventListener('click', () => {
      S.selectedReason = b.dataset.reason;
      AU.speak(S.selectedReason, { rate: 0.88 });
      render();
    }));

    // Tile selection + HTML5 drag
    rootEl.querySelectorAll('[data-tile]').forEach((tile) => {
      tile.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = tile.dataset.tile;
        S.selectedId = (S.selectedId === id) ? null : id;
        const item = S.items.find((x) => x.id === id);
        if (item && S.selectedId) AU.speak(item.label, { rate: 0.9 });
        render();
      });
      tile.addEventListener('dragstart', (e) => {
        S.selectedId = tile.dataset.tile;
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', tile.dataset.tile);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
    });

    // Drop zones (both click-to-place and dragover/drop!)
    rootEl.querySelectorAll('[data-tierdrop]').forEach((zone) => {
      const tid = zone.dataset.tierdrop;
      zone.addEventListener('click', () => {
        if (!S.selectedId) return;
        placeItem(S.selectedId, tid || null);
      });
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('is-dragover');
      });
      zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('is-dragover');
        const id = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || S.selectedId;
        if (id) placeItem(id, tid || null);
      });
    });
  }

  root.addEventListener('keydown', (e) => {
    if (!S.open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeStudio(); }
  }, true);

  HANDLERS.tierlist = function (arg) {
    openStudio(arg);
  };

  root.TierListStudio = { open: openStudio, close: closeStudio, state: () => S };
})(window);
