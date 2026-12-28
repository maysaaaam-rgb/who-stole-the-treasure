/* What did the child say? "a long blue block", "go!", or only a part of it. Works in Node too, for the tests. */
(root => {
  const LIKE = { size: { small: 'small|smile|little|tiny|mall|smaller', big: 'big|pig|bick|bigger|large|dig', long: 'long|log|lung|wrong|longer|lawn|along' }, colour: { red: 'red|read|rad|bread|rate', blue: 'blue|blew|blow|bloom|glue', green: 'green|grin|queen|cream|greens', yellow: 'yellow|yelow|hello yellow|jello|yell' } };
  const pick = (t, m) => { for (const k in m) if (new RegExp('\\b(' + m[k] + ')\\b').test(t)) return k; return ''; };
  function hear(text) {
    const t = String(text).toLowerCase().replace(/[^a-z ]/g, ' '), size = pick(t, LIKE.size), colour = pick(t, LIKE.colour), block = /\b(block|blocks|black|blog|box|brick|blocked|lock)\b/.test(t);
    if (!size && !colour && /\b(go|goal|walk|cross|run|come|ready|goo|girl)\b/.test(t)) return { go: 1 };
    return size || colour || block ? { size, colour, block } : null;
  }
  const phrase = b => `A ${b.size} ${b.colour} block.`;
  root.RugWords = { hear, phrase };
})(typeof window === 'undefined' ? module.exports : window);
