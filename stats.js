/* Numërues anonim i vizitave, vetëm për web faqen (GoatCounter: pa cookies, pa të dhëna personale).
   Nuk punon brenda aplikacionit iPhone/Android dhe as në kopjet lokale. Numrat i sheh vetëm pronari. */
(() => {
  if (window.HX_APP || location.hostname !== 'hoxhallaret.github.io') return;
  window.goatcounter = { no_onload: true };
  let last = '';
  const send = () => {
    if (!window.goatcounter.count) return;
    let h = location.hash.replace('#', '') || 'kreu';
    h = h.replace(/^mushaf-\d+$/, 'mushaf').replace(/^video-.*$/, 'video');   // only the section, never more
    const path = '/' + h;
    if (path === last) return;
    last = path;
    window.goatcounter.count({ path, title: document.title });
  };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://hoxhallaret.goatcounter.com/count';
  s.onload = send;
  document.head.appendChild(s);
  addEventListener('hashchange', send);
})();
