/* What did the child say? "a long blue block", "go!", or only a part of it. Works in Node too, for the tests. */
(root => {
  const LIKE = { size: { small: 'small|smile|little|tiny|mall|smaller', big: 'big|pig|bick|bigger|large|dig', long: 'long|log|lung|wrong|longer|lawn|along' }, colour: { red: 'red|read|rad|bread|rate', blue: 'blue|blew|blow|bloom|glue', green: 'green|grin|queen|cream|greens', yellow: 'yellow|yelow|hello yellow|jello|yell' }, stuff: { rubber: 'rubber|rubbers|robber|robbers|ruber|rober|robert|rub', wooden: 'wooden|wood|woods|woden|wooded|would|wouldn' } };
  const pick = (t, m) => { for (const k in m) if (new RegExp('\\b(' + m[k] + ')\\b').test(t)) return k; return ''; };
  function hear(text, stuffs) {
    const t = String(text).toLowerCase().replace(/[^a-z ]/g, ' '), size = pick(t, LIKE.size), colour = pick(t, LIKE.colour), stuff = stuffs ? pick(t, LIKE.stuff) : '', block = /\b(block|blocks|black|blog|box|brick|blocked|lock)\b/.test(t);
    if (!size && !colour && !stuff && /\b(go|goal|walk|cross|run|come|ready|goo|girl)\b/.test(t)) return { go: 1 };
    return size || colour || stuff || block ? { size, colour, block, ...(stuffs ? { stuff } : {}) } : null;
  }
  const phrase = b => `A ${b.size} ${b.colour} ${b.stuff ? b.stuff + ' ' : ''}block.`;
  root.RugWords = { hear, phrase };
})(typeof window === 'undefined' ? module.exports : window);
