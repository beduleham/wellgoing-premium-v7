/* Keep the page, inquiry preset and section when changing language. */
(() => {
  'use strict';
  document.querySelectorAll('a[data-language]').forEach(link => {
    const target = new URL(link.getAttribute('href'), location.origin);
    target.search = location.search;
    target.hash = location.hash;
    link.href = target.pathname + target.search + target.hash;
  });
})();
