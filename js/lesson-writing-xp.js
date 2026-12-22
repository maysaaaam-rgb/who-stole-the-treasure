/**
 * LESSON WRITING XP: one shared way for every lesson page to save "+10 Writing XP".
 *
 *   EAALessonXp.ask({ grade: 'g3', lesson: 's2-makeup1', title: 'Make-Up 1' })
 *       shows "Which class?" (3A / 3B or 4A / 4B) and saves for that class only.
 *   EAALessonXp.save('3B', 's2-makeup1', 'Make-Up 1')
 *       saves at once -> { ok, already, n }.
 *
 * Every pupil gets it once per lesson per day. It goes through the platform XP inbox
 * (js/game-xp-inbox.js, load it first), so the platform adds it when it is open and signed in.
 */
(function (root) {
  'use strict';

  function pupilsOf(code) {
    try {
      var snap = JSON.parse(localStorage.getItem('eaa_master_school_v6') || 'null');
      var id = 'class-' + String(code).toLowerCase();
      return ((snap && snap.students) || []).filter(function (s) {
        return s && s.id && !s.archived && s.classId === id;
      });
    } catch (e) { return []; }
  }

  function save(code, lesson, title, amount) {
    var box = root.EAAGameXpInbox;
    var list = pupilsOf(code);
    if (!box || !list.length) return { ok: false, already: false, n: 0 };
    var d = new Date();
    var run = lesson + ':' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + ':' + code + ':';
    var res = box.enqueueGameXp(list.map(function (s) {
      return {
        id: run + s.id, studentId: s.id, amount: amount || 10, classId: s.classId,
        reason: 'Writing: exit sentence', gameTitle: title || 'Lesson writing', icon: '✏️'
      };
    }));
    var kept = false;
    try {
      var ids = JSON.parse(localStorage.getItem(box.INBOX_KEY) || '[]').map(function (e) { return e && e.id; })
        .concat(JSON.parse(localStorage.getItem(box.DONE_KEY) || '[]'));
      kept = list.every(function (s) { return ids.indexOf(run + s.id) !== -1; });
    } catch (e) {}
    return { ok: kept, already: kept && res.queued === 0, n: list.length };
  }

  function message(code, r, amount) {
    if (!r.ok) return 'XP not saved. Open the platform, sign in, then try again.';
    if (r.already) return 'Class ' + code + ' already has this Writing XP today.';
    return '+' + (amount || 10) + ' Writing XP saved for ' + r.n + ' pupils in ' + code + '!';
  }

  function button(label, bg, lip) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'min-width:150px;min-height:76px;padding:0 26px;border:0;border-bottom:5px solid ' + lip +
      ';border-radius:22px;background:' + bg + ';color:#fff;font:900 30px Nunito,system-ui,sans-serif;cursor:pointer';
    return b;
  }

  function ask(opts) {
    var o = opts || {};
    var old = document.getElementById('eaa-writing-xp');
    if (old) old.remove();
    var g = String(o.grade || 'g3').replace(/\D/g, '') || '3';
    var wrap = document.createElement('div');
    wrap.id = 'eaa-writing-xp';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Save Writing XP');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:16px;background:rgba(59,42,26,.5)';
    var card = document.createElement('div');
    card.style.cssText = 'max-width:640px;padding:28px 34px;border-radius:28px;background:#fffdf7;border:4px solid #f4b860;color:#3b2a1a;text-align:center;font-family:Nunito,system-ui,sans-serif';
    var h = document.createElement('h2');
    h.textContent = 'Great writing! Which class gets +' + (o.amount || 10) + ' XP?';
    h.style.cssText = 'margin:0 0 20px;font-size:28px;font-weight:900;line-height:1.25;color:#3b2a1a';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center';
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey, true); }
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    [g + 'A', g + 'B'].forEach(function (code, i) {
      var b = button(code, i ? '#4f9dff' : '#1f8a8a', i ? '#256bd1' : '#0f5257');
      b.onclick = function () {
        var r = save(code, o.lesson || 'lesson', o.title, o.amount);
        h.textContent = message(code, r, o.amount);
        row.textContent = '';
        var ok = button('OK', '#2fc58a', '#198d60');
        ok.onclick = close;
        row.appendChild(ok);
        if (r.ok && typeof o.onSaved === 'function') o.onSaved(r, code);
      };
      row.appendChild(b);
    });
    var no = button('Not now', '#8a7a66', '#64563f');
    no.onclick = close;
    row.appendChild(no);
    card.appendChild(h);
    card.appendChild(row);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    document.addEventListener('keydown', onKey, true);
  }

  root.EAALessonXp = { ask: ask, save: save, message: message };
})(window);
