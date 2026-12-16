/* ═══════════════════════════════════════════════════════════════
   Lantern Island · Main Menu, Avatars & Adventure Shop Module
   island/lantern/js/menu.js
   Exports: window.LanternMenu = { createMenu }
   Bright Adventure Park look (docs/STYLE_GUIDE.md) · Zero Pupil PII
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'eaa_lantern_prefs_v2';

  // Strictly the 4 real platform teams (Pink, Blue, Yellow, Green) — no invented names
  var TEAMS = [
    { id: 'pink',   name: 'Pink',   color: '#ff5fa2', img: '../assets/store/items/body-pink.webp' },
    { id: 'blue',   name: 'Blue',   color: '#4f9dff', img: '../assets/store/items/body-blue.webp' },
    { id: 'yellow', name: 'Yellow', color: '#ffb320', img: '../assets/store/items/body-gold.webp' },
    { id: 'green',  name: 'Green',  color: '#2fc58a', img: '../assets/store/items/body-green.webp' }
  ];

  var SHOP_ITEMS = [
    {
      id: 'hat-explorer',
      slot: 'hat',
      name: 'Explorer Hat',
      price: 40,
      img: '../assets/store/items/cs-ranger-hat.webp',
      tag: '3D Hat'
    },
    {
      id: 'hat-crown',
      slot: 'hat',
      name: 'Golden Crown',
      price: 80,
      img: '../assets/store/items/cs-big-crown.webp',
      tag: '3D Hat'
    },
    {
      id: 'bp-adv-bag',
      slot: 'backpack',
      name: 'Adventure Bag',
      price: 60,
      img: '../assets/store/items/cs-jetpack.webp',
      tag: '3D Gear'
    },
    {
      id: 'pet-parrot',
      slot: 'pet',
      name: 'Island Parrot',
      price: 90,
      img: '../assets/store/items/acc-companion.webp',
      tag: '3D Pet'
    },
    {
      id: 'aura-stars',
      slot: 'aura',
      name: 'Starlight Aura',
      price: 50,
      img: '../assets/store/items/acc-floating-stars.webp',
      tag: '3D Glow'
    },
    {
      id: 'aura-fire',
      slot: 'aura',
      name: 'Ember Aura',
      price: 70,
      img: '../assets/store/items/cs-aura-fire.webp',
      tag: '3D Glow'
    },
    {
      id: 'aura-wings',
      slot: 'aura',
      name: 'Sky Wings Glow',
      price: 100,
      img: '../assets/store/items/cs-fairy-wings.webp',
      tag: '3D Glow'
    },
    {
      id: 'aura-knight',
      slot: 'aura',
      name: 'Hero Shield Aura',
      price: 80,
      img: '../assets/store/items/cs-knight-shield.webp',
      tag: '3D Glow'
    }
  ];

  function loadProfile(defaults) {
    var base = {
      isGirl: !!defaults.isGirl,
      team: defaults.team || 'yellow',
      equipped: { hat: null, backpack: null, pet: null, aura: null }
    };
    try {
      var raw = root.localStorage && (root.localStorage.getItem(STORAGE_KEY) || root.localStorage.getItem('eaa_lantern_profile_v1'));
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.isGirl === 'boolean') base.isGirl = parsed.isGirl;
          if (typeof parsed.team === 'string') base.team = parsed.team;
          if (parsed.equipped && typeof parsed.equipped === 'object') {
            base.equipped = {
              hat: parsed.equipped.hat || null,
              backpack: parsed.equipped.backpack || null,
              pet: parsed.equipped.pet || null,
              aura: parsed.equipped.aura || null
            };
          }
        }
      }
      if (root.localStorage && root.localStorage.getItem('eaa_lantern_profile_v1')) {
        root.localStorage.removeItem('eaa_lantern_profile_v1');
      }
    } catch (e) {}
    return base;
  }

  function saveProfile(profile) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          isGirl: profile.isGirl,
          team: profile.team,
          equipped: profile.equipped
        }));
      }
    } catch (e) {}
  }

  function getWalletCoins() {
    if (root.LanternData && typeof root.LanternData.getCoins === 'function') {
      return root.LanternData.getCoins();
    }
    return 0;
  }

  function getOwnedList() {
    if (root.LanternData && typeof root.LanternData.getOwnedItems === 'function') {
      return root.LanternData.getOwnedItems();
    }
    return [];
  }

  function createMenu(opts) {
    opts = opts || {};
    var profile = loadProfile({ isGirl: opts.isGirl, team: opts.team });
    var activeTab = 'play';
    var isOpen = false;

    var menuEl = document.getElementById('ln-menu');
    var menuBtn = document.getElementById('ln-menu-btn');
    var coinsTextEl = document.getElementById('ln-coins-text');
    var menuCoinsEl = document.getElementById('ln-menu-coins');
    var playBtn = document.getElementById('ln-menu-play-btn');
    var closeBtn = document.getElementById('ln-menu-close-btn');
    var tabBtns = menuEl ? menuEl.querySelectorAll('[data-ln-tab]') : [];
    var tabPanels = menuEl ? menuEl.querySelectorAll('[data-ln-panel]') : [];
    var genderGridEl = document.getElementById('ln-avatar-gender-grid');
    var teamGridEl = document.getElementById('ln-avatar-team-grid');
    var shopGridEl = document.getElementById('ln-shop-grid');
    var menuProgressEl = document.getElementById('ln-menu-progress');
    var gradeBtns = menuEl ? menuEl.querySelectorAll('[data-ln-grade]') : [];
    var storyUnitEl = document.getElementById('ln-story-unit');
    var storyCounterEl = document.getElementById('ln-story-counter');
    var storyBgEl = document.getElementById('ln-story-bg');
    var storyActorEl = document.getElementById('ln-story-actor');
    var storyWordEl = document.getElementById('ln-story-word');
    var storyTextEl = document.getElementById('ln-story-text');
    var storyTipEl = document.getElementById('ln-story-tip');
    var storyPrevBtn = document.getElementById('ln-story-prev');
    var storyNextBtn = document.getElementById('ln-story-next');
    var storyListenBtn = document.getElementById('ln-story-listen');
    var storyPageIdx = 0;
    var storyRewarded = false;
    var curGrade = opts.grade === 3 ? 3 : 4;

    function renderStoryPage() {
      var books = root.LanternExpansion && root.LanternExpansion.STORY_BOOKS;
      var book = (books && books[curGrade]) || (books && books[4]);
      if (!book || !book.pages || !book.pages.length) return;
      var page = book.pages[storyPageIdx % book.pages.length];
      if (storyUnitEl) storyUnitEl.textContent = book.title;
      if (storyCounterEl) storyCounterEl.textContent = 'Page ' + (storyPageIdx + 1) + ' / ' + book.pages.length;
      if (storyBgEl) storyBgEl.src = page.img;
      if (storyActorEl) storyActorEl.src = page.actor;
      if (storyWordEl) storyWordEl.textContent = '✨ ' + page.word;
      if (storyTextEl) storyTextEl.textContent = page.text;
      if (storyTipEl) storyTipEl.textContent = '💡 ' + page.tip;
      if (storyPrevBtn) storyPrevBtn.disabled = storyPageIdx <= 0;
      if (storyNextBtn) {
        storyNextBtn.textContent = (storyPageIdx >= book.pages.length - 1) ? 'Finish (+20 🪙) ✓' : 'Next →';
      }
    }

    for (var g = 0; g < gradeBtns.length; g++) {
      (function (gb) {
        var gNum = Number(gb.getAttribute('data-ln-grade'));
        gb.classList.toggle('active', gNum === curGrade);
        gb.addEventListener('click', function () {
          if (opts.onTapSound) opts.onTapSound();
          if (gNum === curGrade) return;
          var url = new URL(root.location.href);
          url.searchParams.set('grade', String(gNum));
          url.searchParams.set('skipMenu', '0');
          root.location.href = url.toString();
        });
      })(gradeBtns[g]);
    }

    if (storyPrevBtn) {
      storyPrevBtn.addEventListener('click', function () {
        if (opts.onTapSound) opts.onTapSound();
        if (storyPageIdx > 0) {
          storyPageIdx--;
          renderStoryPage();
        }
      });
    }
    if (storyNextBtn) {
      storyNextBtn.addEventListener('click', function () {
        var books = root.LanternExpansion && root.LanternExpansion.STORY_BOOKS;
        var book = (books && books[curGrade]) || (books && books[4]);
        var total = book && book.pages ? book.pages.length : 5;
        if (storyPageIdx < total - 1) {
          if (opts.onTapSound) opts.onTapSound();
          storyPageIdx++;
          renderStoryPage();
        } else {
          if (!storyRewarded) {
            storyRewarded = true;
            addCoins(20);
            if (opts.onBuySound) opts.onBuySound();
            if (opts.onStoryComplete) opts.onStoryComplete();
          }
          close();
        }
      });
    }
    if (storyListenBtn) {
      storyListenBtn.addEventListener('click', function () {
        if (storyTextEl && opts.onSpeak) {
          opts.onSpeak(storyTextEl.textContent);
        }
      });
    }

    function syncCoinsUI() {
      var val = String(getWalletCoins());
      if (coinsTextEl) coinsTextEl.textContent = val;
      if (menuCoinsEl) menuCoinsEl.textContent = val;
    }

    function applyTo3D() {
      if (typeof opts.onAppearanceChange === 'function') {
        opts.onAppearanceChange({ isGirl: profile.isGirl, team: profile.team });
      }
      if (typeof opts.onGearChange === 'function') {
        opts.onGearChange(profile.equipped);
      }
    }

    function setTab(tabName) {
      activeTab = tabName || 'play';
      for (var i = 0; i < tabBtns.length; i++) {
        var b = tabBtns[i];
        var match = b.getAttribute('data-ln-tab') === activeTab;
        b.classList.toggle('active', match);
        b.setAttribute('aria-selected', match ? 'true' : 'false');
      }
      for (var j = 0; j < tabPanels.length; j++) {
        var p = tabPanels[j];
        p.hidden = p.getAttribute('data-ln-panel') !== activeTab;
      }
    }

    function renderAvatars() {
      if (genderGridEl) {
        genderGridEl.innerHTML = '';
        var styles = [
          { isGirl: false, name: 'Boy Explorer', img: '../foley-studio/art/studio-host.webp' },
          { isGirl: true,  name: 'Girl Explorer', img: '../magic-book/art/c_g4_lina.webp' }
        ];
        for (var i = 0; i < styles.length; i++) {
          (function (st) {
            var selected = profile.isGirl === st.isGirl;
            var card = document.createElement('button');
            card.type = 'button';
            card.className = 'ln-card-btn' + (selected ? ' selected' : '');
            card.innerHTML =
              '<div class="ln-card-art"><img src="' + st.img + '" alt="" decoding="async"></div>' +
              '<div class="ln-card-body"><span class="ln-card-title">' + st.name + '</span>' +
              '<span class="ln-card-pill">' + (selected ? '✓ Active' : 'Select') + '</span></div>';
            card.addEventListener('click', function () {
              if (opts.onTapSound) opts.onTapSound();
              profile.isGirl = st.isGirl;
              saveProfile(profile);
              renderAvatars();
              applyTo3D();
            });
            genderGridEl.appendChild(card);
          })(styles[i]);
        }
      }

      if (teamGridEl) {
        teamGridEl.innerHTML = '';
        for (var t = 0; t < TEAMS.length; t++) {
          (function (tm) {
            var selected = profile.team === tm.id;
            var card = document.createElement('button');
            card.type = 'button';
            card.className = 'ln-team-btn' + (selected ? ' selected' : '');
            card.style.borderColor = tm.color;
            card.innerHTML =
              '<img class="ln-team-img" src="' + tm.img + '" alt="" decoding="async">' +
              '<span class="ln-team-name">' + tm.name + '</span>';
            card.addEventListener('click', function () {
              if (opts.onTapSound) opts.onTapSound();
              profile.team = tm.id;
              saveProfile(profile);
              renderAvatars();
              applyTo3D();
            });
            teamGridEl.appendChild(card);
          })(TEAMS[t]);
        }
      }
    }

    function renderShop() {
      if (!shopGridEl) return;
      shopGridEl.innerHTML = '';
      var ownedList = getOwnedList();
      var walletCoins = getWalletCoins();
      for (var i = 0; i < SHOP_ITEMS.length; i++) {
        (function (item) {
          var owned = ownedList.indexOf(item.id) !== -1;
          var equipped = profile.equipped[item.slot] === item.id;
          var canAfford = walletCoins >= item.price;

          var card = document.createElement('div');
          card.className = 'ln-shop-card' + (equipped ? ' equipped' : '');
          var btnLabel = equipped ? '✓ Equipped' : (owned ? 'Equip' : '🪙 ' + item.price);
          var btnClass = equipped ? 'ln-shop-act equipped' : (owned ? 'ln-shop-act owned' : 'ln-shop-act buy');

          card.innerHTML =
            '<div class="ln-shop-art">' +
              '<span class="ln-shop-tag">' + item.tag + '</span>' +
              '<img src="' + item.img + '" alt="" decoding="async">' +
            '</div>' +
            '<div class="ln-shop-foot">' +
              '<span class="ln-shop-name">' + item.name + '</span>' +
              '<button type="button" class="' + btnClass + '"' + (!owned && !canAfford ? ' disabled' : '') + '>' + btnLabel + '</button>' +
            '</div>';

          var actBtn = card.querySelector('button');
          if (actBtn) {
            actBtn.addEventListener('click', function () {
              if (!owned) {
                if (root.LanternData && typeof root.LanternData.buyItem === 'function') {
                  var res = root.LanternData.buyItem(item.id, item);
                  if (!res || !res.ok) return;
                }
                profile.equipped[item.slot] = item.id;
                if (opts.onBuySound) opts.onBuySound();
              } else if (equipped) {
                profile.equipped[item.slot] = null;
                if (opts.onTapSound) opts.onTapSound();
              } else {
                profile.equipped[item.slot] = item.id;
                if (opts.onTapSound) opts.onTapSound();
              }
              saveProfile(profile);
              syncCoinsUI();
              renderShop();
              applyTo3D();
            });
          }
          shopGridEl.appendChild(card);
        })(SHOP_ITEMS[i]);
      }
    }

    function open(tabName) {
      isOpen = true;
      if (typeof opts.onMenuOpen === 'function') opts.onMenuOpen();
      if (tabName) setTab(tabName);
      syncCoinsUI();
      renderAvatars();
      renderShop();
      renderStoryPage();
      if (menuProgressEl && typeof opts.getProgressText === 'function') {
        menuProgressEl.textContent = opts.getProgressText();
      }
      if (menuEl) {
        menuEl.classList.add('open');
        menuEl.setAttribute('aria-hidden', 'false');
      }
      document.body.classList.add('ln-menu-open');
    }

    function close() {
      isOpen = false;
      if (menuEl) {
        menuEl.classList.remove('open');
        menuEl.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.remove('ln-menu-open');
    }

    function addCoins(amount, reason) {
      if (!amount || amount <= 0) return getWalletCoins();
      if (root.LanternData && typeof root.LanternData.addCoins === 'function') {
        root.LanternData.addCoins(amount, reason);
      }
      syncCoinsUI();
      if (isOpen) renderShop();
      return getWalletCoins();
    }

    // Wire buttons & tabs
    for (var k = 0; k < tabBtns.length; k++) {
      (function (b) {
        b.addEventListener('click', function () {
          if (opts.onTapSound) opts.onTapSound();
          setTab(b.getAttribute('data-ln-tab'));
        });
      })(tabBtns[k]);
    }
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        if (opts.onTapSound) opts.onTapSound();
        if (isOpen) close();
        else open('play');
      });
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (opts.onTapSound) opts.onTapSound();
        close();
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        if (opts.onTapSound) opts.onTapSound();
        close();
      });
    }

    syncCoinsUI();
    setTab('play');

    return {
      open: open,
      close: close,
      isOpen: function () { return isOpen; },
      addCoins: addCoins,
      getProfile: function () { return profile; },
      applyTo3D: applyTo3D
    };
  }

  root.LanternMenu = {
    createMenu: createMenu,
    SHOP_ITEMS: SHOP_ITEMS,
    TEAMS: TEAMS
  };
})(window);
