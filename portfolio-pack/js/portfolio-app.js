(function () {
  'use strict';

  const BOOKS = window.EAA_MYSTERY_BOOKS;
  if (!BOOKS) return;

  const GLYPH_SVGS = {
    /* Grade 3 Egyptian Royal Hieroglyphs */
    waves: '<svg viewBox="0 0 24 24"><path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 5 0"/><path d="M2 15c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 5 0"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    lotus: '<svg viewBox="0 0 24 24"><path d="M12 4c2.5 4 3 8 0 12-3-4-2.5-8 0-12z"/><path d="M12 16c4-2 7-5 7-9-3.5 1-5.5 3.5-7 9z"/><path d="M12 16c-4-2-7-5-7-9 3.5 1 5.5 3.5 7 9z"/><path d="M9 20h6M12 16v4"/></svg>',
    pyramid: '<svg viewBox="0 0 24 24"><polygon points="12 3 22 20 2 20"/><line x1="12" y1="3" x2="15" y2="20"/></svg>',

    /* Grade 4 Wonderland x 2027 Portal Glyphs */
    mirror: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="16" rx="6"/><path d="M10 9l4-3M9 14l6-4"/><path d="M12 2v2"/></svg>',
    boba: '<svg viewBox="0 0 24 24"><path d="M7 8h10l-1.2 12H8.2L7 8z"/><path d="M6 8h12"/><path d="M13 3l-2 5"/><circle cx="10" cy="17" r="1"/><circle cx="14" cy="17" r="1"/></svg>',
    sneaker: '<svg viewBox="0 0 24 24"><path d="M4 18h16v-2.5c0-1.5-1.5-2.5-3.5-2.8L12 11V6H6v9l-2 1v2z"/><path d="M4 15.5h16"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><polyline points="12 7.5 12 12 15.5 12"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7-4.4-7-10A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7 3.2c0 5.6-7 10-7 10z"/></svg>'
  };

  let activeBookId = 'g3';
  let activeSide = 'A'; // 'A' -> 3A / 4A, 'B' -> 3B / 4B
  let currentSpread = 1; // default to Ch. 1 on screen
  let readingSeq = false;

  const stageEl = document.getElementById('stage-spreads');
  const saddleRoot = document.getElementById('saddle-print-root');
  const spreadNavEl = document.getElementById('spread-switch');
  const btnEdA = document.getElementById('btn-ed-a');
  const btnEdB = document.getElementById('btn-ed-b');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const captionEl = document.getElementById('spread-caption');
  const btnRead = document.getElementById('btn-read');
  const readLabel = document.getElementById('read-label');
  const btnPrintSpreads = document.getElementById('btn-print-spreads');
  const printSpreadsLbl = document.getElementById('print-spreads-label');
  const btnPrintSaddle = document.getElementById('btn-print-saddle');

  function escAttr(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;');
  }

  const ASSET_VER = '20261213anime3';
  function verUrl(u) {
    if (!u) return '';
    return u.indexOf('?') >= 0 ? u : `${u}?v=${ASSET_VER}`;
  }

  function renderPanel(p) {
    const cls = ['comic-panel'];
    if (p.wide) cls.push('wide');
    if (p.fitW) cls.push('fit-w');
    const bgStyle = p.bg ? ` style="background: ${p.bg};"` : '';
    const imgStyle = p.imgStyle
      ? ` style="${p.imgStyle}"`
      : (p.pos ? ` style="object-position: ${p.pos};"` : '');

    let inner = `<img class="panel-art" src="${verUrl(p.img)}"${imgStyle} alt="Story panel ${p.num}" />`;

    if (p.narrator) {
      inner += `<div class="narrator-box top-left" data-say="${escAttr(p.narrator.text)}" data-pitch="${p.narrator.pitch || 1.0}">${p.narrator.text}</div>`;
    }

    (p.bubbles || []).forEach(b => {
      inner += `
        <div class="bubble ${b.tail || 'tail-dl'}" style="${b.style}" data-say="${escAttr(b.say || b.text)}" data-pitch="${b.pitch || 1.06}">
          <span class="speaker ${b.role}">${b.name}</span>
          ${b.text}
        </div>`;
    });

    if (p.sfx) {
      inner += `<div class="comic-sfx" style="${p.sfx.style || ''}">${p.sfx.text}</div>`;
    }

    inner += `<span class="p-num">${p.num}</span>`;
    return `<div class="${cls.join(' ')}" data-panel="${p.num}"${bgStyle}>${inner}</div>`;
  }

  function buildCoverSpread(book) {
    const c = book.cover;
    const tocHtml = book.chapters
      .map(ch => `<div><strong>Ch. ${ch.num} (p.${ch.pages[0]}–${ch.pages[1]}):</strong> ${ch.title}</div>`)
      .join('');
    const backPage = `
      <div class="page back-cover" data-phys-page="12">
        <div class="back-cover-frame">
          <div>
            <div class="back-eyebrow">${c.backEyebrow}</div>
            <h2 class="back-lead">${c.backLead}</h2>
            <p class="back-blurb">${c.backBlurb}</p>
            <p class="back-teaser">${c.backTeaser}</p>
            <div class="mystery-callout">
              <strong>CROSS-CLASS DETECTIVE RULE:</strong><br />
              <span class="only-a">${c.ruleA}</span>
              <span class="only-b">${c.ruleB}</span>
            </div>
            <div class="back-toc">${tocHtml}</div>
            <div class="cast-pill-row">${c.castLine}</div>
          </div>
          <div class="publisher-footer">
            <div>
              <div class="pub-name">English Adventure Press</div>
              <div class="pub-sub">${c.pubSub}</div>
            </div>
            <div class="isbn-box">
              <span class="only-a">EDITION ${book.edA} · SUN</span>
              <span class="only-b">EDITION ${book.edB} · MOON</span>
            </div>
          </div>
        </div>
      </div>`;

    const frontPage = `
      <div class="page front-cover" data-phys-page="1">
        <img class="full-art" src="${verUrl(c.img)}" alt="${escAttr(c.alt)}" />
        <div class="cover-title-zone">
          <div class="cover-edition-tag">
            <span class="only-a">Class ${book.edA} · Sun Edition</span>
            <span class="only-b">Class ${book.edB} · Moon Edition</span>
          </div>
          <div class="cover-series">${c.series}</div>
          <h1 class="cover-title">
            ${c.titleMain}
            <em>${c.titleSub}</em>
          </h1>
        </div>
        <div class="cover-bookplate">
          <span class="label">Detective’s Name</span>
          <span class="line"></span>
        </div>
      </div>`;

    return `<section class="book-spread" data-spread-idx="0" aria-label="Book Cover">${backPage}${frontPage}</section>`;
  }

  function buildChapterSpread(book, ch, spreadIdx) {
    const physLeft = ch.pages[0] + 1;  // Story pg 1 -> physical A5 page 2
    const physRight = ch.pages[1] + 1; // Story pg 2 -> physical A5 page 3

    const leftHtml = `
      <div class="page comic-page left-p" data-phys-page="${physLeft}">
        <div class="comic-top-strip">
          <div class="ch-badge"><span>Chapter ${ch.num}</span>${ch.title}</div>
          <div class="tap-tip">${ch.leftTip}</div>
        </div>
        <div class="panel-grid page1-grid">
          ${ch.leftPanels.map(renderPanel).join('')}
        </div>
        <div class="comic-footer">
          <span class="pg">${ch.pages[0]}</span>
          <span>${book.shortTitle}</span>
        </div>
      </div>`;

    let stripHtml = '';
    if (ch.finaleStrip) {
      stripHtml = `
        <div class="clue-strip finale-strip" data-say="${escAttr(ch.finaleStrip.say)}" data-pitch="1.0">
          <span>${ch.finaleStrip.html}</span>
          <span class="ask-tag">${ch.finaleStrip.ask}</span>
        </div>`;
    } else {
      stripHtml = `
        <div class="clue-strip ed-a only-a" data-say="${escAttr(ch.clueA.say)}" data-pitch="1.0">
          <span>${ch.clueA.html}</span>
          <span class="ask-tag">${ch.clueA.ask}</span>
        </div>
        <div class="clue-strip ed-b only-b" data-say="${escAttr(ch.clueB.say)}" data-pitch="1.0">
          <span>${ch.clueB.html}</span>
          <span class="ask-tag">${ch.clueB.ask}</span>
        </div>`;
    }

    const rightHtml = `
      <div class="page comic-page right-p" data-phys-page="${physRight}">
        <div class="comic-top-strip">
          <div class="tap-tip">${ch.rightTip}</div>
          <div class="ch-badge"><span>Scene ${ch.num}</span>${ch.sceneTitle}</div>
        </div>
        <div class="panel-grid page2-grid">
          ${ch.rightPanels.map(renderPanel).join('')}
        </div>
        ${stripHtml}
        <div class="comic-footer">
          <span>${ch.nextTeaser}</span>
          <span class="pg">${ch.pages[1]}</span>
        </div>
      </div>`;

    return `<section class="book-spread" data-spread-idx="${spreadIdx}" aria-label="Chapter ${ch.num}">${leftHtml}${rightHtml}</section>`;
  }

  function buildCasefileSpread(book, spreadIdx) {
    const cf = book.casefile;
    const checksHtml = cf.checkLabels
      .map(lbl => `<div><span class="check-box"></span>${lbl}</div>`)
      .join('');

    const suspectsHtml = cf.suspects.map(s => `
      <div class="suspect-card">
        <div class="suspect-portrait">
          <img src="${verUrl(s.img)}" alt="${escAttr(s.name)}" />
        </div>
        <div class="suspect-name">${s.name}</div>
        <div class="suspect-role">${s.role}</div>
        <div class="suspect-checks">${checksHtml}</div>
      </div>`).join('');

    const interviewsHtml = cf.interviews.map((row, idx) => {
      const targetWho = row.twin
        ? `<strong class="only-a">${book.edB}</strong><strong class="only-b">${book.edA}</strong>`
        : `<strong>${row.otherGrade}</strong>`;
      return `
        <div class="int-row">
          <span>${idx + 1}. Asked ${targetWho} pupil:</span>
          <span class="write-line"></span>
          <span>${row.clueLabel}</span>
          <span class="write-line"></span>
        </div>`;
    }).join('');

    const leftPage = `
      <div class="page casefile-page" data-phys-page="10">
        <div class="case-head">
          <div class="eyebrow">${cf.eyebrow}</div>
          <h2>${cf.heading}</h2>
        </div>
        <div class="suspect-grid">${suspectsHtml}</div>
        <div class="speak-frame-pill">
          <strong>Hallway English Starter:</strong> “Excuse me! What is your Chapter 1 clue?” · “Thank you, detective!”
        </div>
        <div class="interview-box">
          <h3>
            <svg class="inline-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Cross-Class English Detective Interviews
          </h3>
          ${interviewsHtml}
        </div>
        <div class="growth-strip">
          <span>My Speaking Growth:</span>
          <span>Week 1 Out-Loud Words: _______</span>
          <span>Show Week Words: _______</span>
        </div>
        <div class="comic-footer">
          <span class="pg">9</span>
          <span>Speak English with other classes to collect every missing clue!</span>
        </div>
      </div>`;

    const glyphsHtml = cf.glyphs.map(g => `
      <div class="glyph-slot">
        ${GLYPH_SVGS[g] || GLYPH_SVGS.sun}
        <span class="glyph-letter"></span>
      </div>`).join('');

    const hintsHtml = cf.hints.map(h => `<span>${h}</span>`).join('');

    const rightPage = `
      <div class="page casefile-page" data-phys-page="11">
        <div class="case-head">
          <div class="eyebrow">Spoiler-Protected Finale Lock</div>
          <h2>${cf.cipherHeading}</h2>
        </div>
        <div class="cipher-vault">
          <p class="cipher-desc">${cf.cipherDesc}</p>
          <div class="glyph-locks" aria-label="5-Symbol Carved Cipher">${glyphsHtml}</div>
          <div class="glyph-key-hint">${hintsHtml}</div>
          <div class="cross-grade-banner">
            <strong>${cf.crossGradeTitle}</strong><br />
            ${cf.crossGradePrompt}
          </div>
          <div class="seal-stamp">Unlocked Live on the Smartboard in Show Week!</div>
        </div>
        <div class="comic-footer">
          <span>My Final Suspect Guess: ________________________</span>
          <span class="pg">10</span>
        </div>
      </div>`;

    return `<section class="book-spread" data-spread-idx="${spreadIdx}" aria-label="Sealed Detective Casefile">${leftPage}${rightPage}</section>`;
  }

  function clearHighlights() {
    document.querySelectorAll('.speaking, .speaking-panel').forEach(el => {
      el.classList.remove('speaking', 'speaking-panel');
    });
  }

  function stopReading() {
    readingSeq = false;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    clearHighlights();
    btnRead.classList.remove('reading');
    readLabel.textContent = 'Read Spread';
  }

  function speakOne(el, onDone) {
    if (!('speechSynthesis' in window)) return;
    const text = el.getAttribute('data-say');
    if (!text) { if (onDone) onDone(); return; }
    clearHighlights();
    el.classList.add('speaking');
    const panel = el.closest('.comic-panel');
    if (panel) panel.classList.add('speaking-panel');

    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.88;
    u.pitch = parseFloat(el.getAttribute('data-pitch') || '1.05');
    u.onend = function () {
      el.classList.remove('speaking');
      if (panel) panel.classList.remove('speaking-panel');
      if (onDone) onDone();
    };
    u.onerror = u.onend;
    window.speechSynthesis.speak(u);
  }

  function wireSpeechListeners() {
    stageEl.querySelectorAll('[data-say]').forEach(el => {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        stopReading();
        speakOne(el);
      });
    });
  }

  function getSpreadCaptions(book) {
    return [
      'Front & Back Cover',
      `Pages 1–2 · Ch. 1: ${book.chapters[0].title}`,
      `Pages 3–4 · Ch. 2: ${book.chapters[1].title}`,
      `Pages 5–6 · Ch. 3: ${book.chapters[2].title}`,
      `Pages 7–8 · Ch. 4: ${book.chapters[3].title}`,
      'Pages 9–10 · Suspect Casefile & Sealed 5-Glyph Cipher'
    ];
  }

  function updateEditionLabels() {
    const book = BOOKS[activeBookId];
    const edCode = activeSide === 'B' ? book.edB : book.edA;
    document.body.setAttribute('data-book', activeBookId);
    document.body.setAttribute('data-side', activeSide);
    document.title = `${book.shortTitle} (${edCode}) — A5 Graphic Mystery Booklet`;

    btnEdA.textContent = `${book.edA} Sun`;
    btnEdB.textContent = `${book.edB} Moon`;
    btnEdA.classList.toggle('active', activeSide === 'A');
    btnEdB.classList.toggle('active', activeSide === 'B');

    document.querySelectorAll('.book-pill button').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-book') === activeBookId);
    });

    printSpreadsLbl.textContent = `Print ${edCode}`;
    const sbLink = document.getElementById('btn-smartboard');
    if (sbLink) sbLink.href = `smartboard.html?class=${edCode}&beat=1`;
    const captions = getSpreadCaptions(book);
    captionEl.textContent = `${captions[currentSpread]} (${edCode} Edition)`;
  }

  function showSpread(idx) {
    stopReading();
    const spreads = stageEl.querySelectorAll('.book-spread');
    const navBtns = spreadNavEl.querySelectorAll('button');
    currentSpread = Math.max(0, Math.min(spreads.length - 1, idx));

    spreads.forEach((el, i) => el.classList.toggle('active', i === currentSpread));
    navBtns.forEach((b, i) => b.classList.toggle('active', i === currentSpread));

    btnPrev.disabled = currentSpread === 0;
    btnNext.disabled = currentSpread === spreads.length - 1;
    updateEditionLabels();
  }

  function renderBook(bookId, keepSpread) {
    stopReading();
    activeBookId = BOOKS[bookId] ? bookId : 'g3';
    const book = BOOKS[activeBookId];

    const htmlParts = [buildCoverSpread(book)];
    book.chapters.forEach((ch, i) => htmlParts.push(buildChapterSpread(book, ch, i + 1)));
    htmlParts.push(buildCasefileSpread(book, 5));
    stageEl.innerHTML = htmlParts.join('');

    const tabNames = ['Cover', 'Ch. 1', 'Ch. 2', 'Ch. 3', 'Ch. 4', 'Casefile'];
    spreadNavEl.innerHTML = tabNames
      .map((t, i) => `<button type="button" data-spread="${i}">${t}</button>`)
      .join('');
    spreadNavEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => showSpread(parseInt(btn.getAttribute('data-spread'), 10)));
    });

    wireSpeechListeners();
    showSpread(typeof keepSpread === 'number' ? keepSpread : 1);
  }

  /* 12-Page Saddle-Stitch Fold & Staple Imposition:
     3 double-sided A4 sheets (flip on short edge):
     [12|1], [2|11], [10|3], [4|9], [8|5], [6|7] */
  function buildSaddleImposition() {
    const pageMap = {};
    stageEl.querySelectorAll('[data-phys-page]').forEach(el => {
      pageMap[el.getAttribute('data-phys-page')] = el.outerHTML;
    });
    const pairs = [
      [12, 1],
      [2, 11],
      [10, 3],
      [4, 9],
      [8, 5],
      [6, 7]
    ];
    saddleRoot.innerHTML = pairs
      .map(pair => `<div class="saddle-sheet">${pageMap[pair[0]] || ''}${pageMap[pair[1]] || ''}</div>`)
      .join('');
  }

  /* Wire UI Controls */
  document.querySelectorAll('.book-pill button').forEach(btn => {
    btn.addEventListener('click', () => renderBook(btn.getAttribute('data-book'), currentSpread));
  });

  btnEdA.addEventListener('click', () => { activeSide = 'A'; updateEditionLabels(); });
  btnEdB.addEventListener('click', () => { activeSide = 'B'; updateEditionLabels(); });

  btnPrev.addEventListener('click', () => showSpread(currentSpread - 1));
  btnNext.addEventListener('click', () => showSpread(currentSpread + 1));

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showSpread(currentSpread + 1);
    if (e.key === 'ArrowLeft') showSpread(currentSpread - 1);
  });

  btnRead.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) return;
    if (readingSeq) { stopReading(); return; }
    window.speechSynthesis.cancel();
    const activeSpreadEl = stageEl.querySelector('.book-spread.active');
    if (!activeSpreadEl) return;
    const items = Array.from(activeSpreadEl.querySelectorAll('[data-say]')).filter(el => el.offsetParent !== null);
    if (!items.length) return;
    readingSeq = true;
    btnRead.classList.add('reading');
    readLabel.textContent = 'Stop';
    let idx = 0;
    function nextLine() {
      if (!readingSeq || idx >= items.length) { stopReading(); return; }
      speakOne(items[idx++], () => setTimeout(nextLine, 250));
    }
    nextLine();
  });

  btnPrintSpreads.addEventListener('click', () => {
    document.body.removeAttribute('data-print-mode');
    window.print();
  });

  btnPrintSaddle.addEventListener('click', () => {
    buildSaddleImposition();
    document.body.setAttribute('data-print-mode', 'saddle');
    window.print();
    setTimeout(() => document.body.removeAttribute('data-print-mode'), 600);
  });

  /* Deep-link URL query parameters (?book=g4&ed=4B&spread=3) */
  const params = new URLSearchParams(window.location.search);
  const edParam = (params.get('ed') || '').toUpperCase();
  let initBook = (params.get('book') || 'g3').toLowerCase();
  if (edParam === '4A' || edParam === '4B') initBook = 'g4';
  if (edParam === '3A' || edParam === '3B') initBook = 'g3';
  if (edParam.endsWith('B')) activeSide = 'B';
  else activeSide = 'A';

  const initSpread = params.has('spread') ? (parseInt(params.get('spread'), 10) || 0) : 1;
  renderBook(initBook, initSpread);
})();
