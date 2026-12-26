/* Weak internet: 14 pictures at a time, what the child just opened comes first; a picture that does not arrive is asked for again (5 times, slower each time) before we give up.
   livingStop = one paper with one button, when the street itself cannot open. */
(() => {
  const TRIES = 4, later = n => 300 * 2 ** n + Math.random() * 200;
  const Q = []; let busy = 0;
  function next() { while (busy < 14 && Q.length) { const q = Q.shift(), i = new Image(); busy++; const free = () => { busy--; next(); }; i.onload = () => { free(); q.ok(i); }; i.onerror = () => { free(); if (q.n++ < TRIES) setTimeout(() => { Q.unshift(q); next(); }, later(q.n - 1)); else if (q.no) q.no(); }; i.src = q.src; } }
  window.livingPic = (src, ok, no, first) => { Q[first ? 'unshift' : 'push']({ src, ok, no, n: 0 }); next(); };
  window.livingGet = async (u, n = 0) => { try { const r = await fetch(u); if (r.ok) return r; if (r.status < 500) throw 0; } catch (e) { if (e === 0 || n >= 2) throw e; } if (n >= 2) throw 1; await new Promise(r => setTimeout(r, later(n))); return livingGet(u, n + 1); };
  window.livingStop = () => { if (document.getElementById('gate')) return; const g = document.createElement('div'); g.id = 'gate'; g.innerHTML = '<div><p>Try again later.</p><button class="blk gold"><span>Try again</span></button></div>'; g.querySelector('button').onclick = () => location.reload(); document.body.appendChild(g); };
  addEventListener('error', e => { // pictures inside the homework book, and a part of the app that did not arrive
    const t = e.target; if (!t || t === window) return; if (t.tagName === 'IMG' && t.src && !/^(data|blob):/.test(t.src)) { t.tries = (t.tries || 0) + 1; if (t.tries <= TRIES) { const s = t.src; setTimeout(() => { if (t.src === s) t.src = s; }, later(t.tries - 1)); } }
    else if (t.tagName === 'SCRIPT') { let n = 0; try { n = +sessionStorage.getItem('mender_again') || 0; sessionStorage.setItem('mender_again', n + 1); } catch (x) { n = 9; } if (n < 3) setTimeout(() => location.reload(), later(n + 1)); else livingStop(); }
  }, true);
})();
