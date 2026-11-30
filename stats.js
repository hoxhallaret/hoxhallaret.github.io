/* Numërues anonim i vizitave (GoatCounter: pa cookies, pa të dhëna personale). Numrat i sheh vetëm pronari.
   Web faqja: çdo seksion. Aplikacioni: vetëm sa telefona e kanë dhe sa e hapin në ditë. */
(() => {
  // Aplikacioni (Android / iPhone): vetëm 2 numra anonimë, pa cookies e pa asnjë të dhënë personale:
  //  /aplikacioni/<os>      = një herë për çdo telefon  → sa telefona e kanë aplikacionin
  //  /aplikacioni/<os>/sot  = një herë në ditë          → sa veta e hapin çdo ditë
  // Provat automatike (emulatorët në GitHub) nuk numërohen.
  if (window.HX_APP) {
    if (/[?&](noonb|ci)\b/.test(location.search)) return;
    const os = window.HX_ANDROID ? 'android' : 'iphone';
    const day = new Date().toISOString().slice(0, 10);
    let st = {};
    try { st = JSON.parse(localStorage.getItem('hx.app.ping')) || {}; } catch (e) {}
    const hit = (p, t) => {
      const i = new Image();
      i.src = 'https://hoxhallaret.goatcounter.com/count?p=' + encodeURIComponent(p) + '&t=' + encodeURIComponent(t) +
        '&rnd=' + Math.random().toString(36).slice(2);
    };
    setTimeout(() => {
      if (!navigator.onLine) return;
      if (!st.have) { hit('/aplikacioni/' + os, 'Telefona me aplikacionin (' + os + ')'); st.have = 1; }
      if (st.day !== day) { hit('/aplikacioni/' + os + '/sot', 'Hapje në ditë (' + os + ')'); st.day = day; }
      try { localStorage.setItem('hx.app.ping', JSON.stringify(st)); } catch (e) {}
    }, 3000);
    return;
  }
  if (location.hostname !== 'hoxhallaret.github.io') return;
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
