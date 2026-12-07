// Paste into the DevTools Console (or run via Puppeteer's page.evaluate) on the page under test.
// Prints total element count, max depth, widest parent and the deepest path, matching
// Lighthouse's "Avoid an excessive DOM size" inputs (elements, depth, max children).
(() => {
  const all = document.querySelectorAll('*');
  let maxDepth = 0;
  let deepest = document.documentElement;
  let widest = document.documentElement;
  for (const el of all) {
    let depth = 0;
    for (let n = el; n.parentElement; n = n.parentElement) depth++;
    if (depth > maxDepth) {
      maxDepth = depth;
      deepest = el;
    }
    if (el.childElementCount > widest.childElementCount) widest = el;
  }
  const label = (el) =>
    el.tagName.toLowerCase() +
    (el.id ? `#${el.id}` : '') +
    (typeof el.className === 'string' && el.className.trim()
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '');
  const path = [];
  for (let n = deepest; n; n = n.parentElement) path.unshift(label(n));
  const stats = {
    url: location.href,
    elements: all.length,
    maxDepth,
    maxChildren: widest.childElementCount,
    widestParent: label(widest),
    deepestPath: path.join(' > '),
  };
  console.table([{ ...stats, deepestPath: undefined }]);
  console.log('Deepest path:', stats.deepestPath);
  return stats;
})();
