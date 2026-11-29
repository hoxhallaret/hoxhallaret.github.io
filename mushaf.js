/* Kur'ani i plotë: 114 sure, 604 faqe si në Mushafin e Medinës (QCF V1), përkthimi i Hasan Efendi Nahit. */
(() => {
const { $, esc, toast, store } = window.HX;
const QM = window.QM;
if (!QM) return;
const pageCache = {}, sqCache = {};
let page = store.get('mPage', 1), mode = store.get('mMode', 'mushaf'), built = false;

const fontOnce = new Set();
function face(p) {
  if (fontOnce.has(p)) return; fontOnce.add(p);
  const st = document.createElement('style');
  st.textContent = `@font-face{font-family:qcf${p};src:url(fonts/qcf/p${p}.woff) format("woff");font-display:block}`;
  document.head.appendChild(st);
}
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const loadPage = p => pageCache[p] || (pageCache[p] = getJSON(`data/quran/p/${p}.json`));
const loadSq = n => sqCache[n] || (sqCache[n] = getJSON(`data/quran/sq/${n}.json`));
const surahOfPage = p => { let s = QM.s[0]; for (const x of QM.s) if (x.p <= p) s = x; return s; };
const glyph = s => `<span class="sname" aria-hidden="true" style="transform:translate(${s.ox || 0}em,${s.oy || 0}em)">&#x${s.cp};</span>`;
const plc = s => s.pl === 'mk' ? 'Mekë' : 'Medinë';

/* ---------- index ---------- */
function buildIndex() {
  $('#mList').innerHTML = QM.s.map(s => `<a class="sura" href="#mushaf-${s.p}" data-n="${s.n}">
    <span class="no">${s.n}</span>
    <span class="nm"><b>${esc(s.sq)}</b><small>${s.a} ajete · ${plc(s)} · faqja ${s.p}</small></span>
    ${glyph(s)}</a>`).join('');
  $('#mq').oninput = e => {
    const q = e.target.value.trim().toLowerCase().replace(/[-‘'’\s]/g, '');
    $('#mList').querySelectorAll('.sura').forEach(a => {
      const s = QM.s[+a.dataset.n - 1];
      a.hidden = !!q && !(String(s.n) === q || s.sq.toLowerCase().replace(/[-‘'’\s]/g, '').includes(q));
    });
  };
  const jz = [...Array(30)].map((_, i) => QM.j.indexOf(i + 1) + 1);
  $('#mJuz').innerHTML = jz.map((p, i) => `<a class="fchip" href="#mushaf-${p}">Xhuzi ${i + 1}</a>`).join('');
}
function resume() {
  const p = store.get('mPage', 0);
  $('#mResume').innerHTML = p ? `<a class="btn btn-sun" href="#mushaf-${p}">Vazhdo leximin · ${esc(surahOfPage(p).sq)}, faqja ${p}</a>` : '';
}

/* ---------- reader ---------- */
function lineHTML(l, p) {
  if (l[0] === 'h') { const s = QM.s[l[1] - 1]; return `<div class="ml mh"><span class="mhbox">${glyph(s)}<small>Surja ${s.n} · ${esc(s.sq)}</small></span></div>`; }
  if (l[0] === 'b') return `<div class="ml mb"><span class="bsml">&#xF3;</span></div>`;
  return `<div class="ml" style="font-family:qcf${p}">${l[1].map(([c, k, e]) => `<span${e ? ' class="ae"' : ''} data-k="${k}">${c}</span>`).join('')}</div>`;
}
async function render() {
  const p = page, el = $('#mPage');
  store.set('mPage', p);
  const s = surahOfPage(p);
  $('#mTitle').innerHTML = `<b>${esc(s.sq)}</b><small>Faqja ${p} · Xhuzi ${QM.j[p - 1]}</small>`;
  $('#mPrev').disabled = p >= 604; $('#mNext').disabled = p <= 1;
  document.querySelectorAll('[data-mm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mm === mode));
  face(p);
  let d;
  try { d = await loadPage(p); } catch (e) { el.innerHTML = '<p class="mmsg">Faqja nuk u hap. Kontrollo internetin dhe provo përsëri.</p>'; return; }
  if (p !== page) return;
  if (mode === 'mushaf') {
    el.className = 'mpage' + (p <= 2 ? ' first' : '');
    el.innerHTML = `<div class="mframe">${d.l.map(l => lineHTML(l, p)).join('')}</div><div class="mno">${p}</div>`;
    fit();
  } else {
    // translation mode: ayah by ayah, Arabic words of this page + Nahi
    const ay = [];
    d.l.forEach(l => { if (l[0] === 'w') l[1].forEach(([c, k, e]) => { let a = ay[ay.length - 1]; if (!a || a.k !== k) ay.push(a = { k, w: [] }); a.w.push(c); }); else if (l[0] === 'h') ay.push({ h: l[1] }); });
    const ns = [...new Set(ay.filter(a => a.k).map(a => +a.k.split(':')[0]))];
    let tr = {};
    try { (await Promise.all(ns.map(loadSq))).forEach((t, i) => tr[ns[i]] = t); } catch (e) { tr = {}; }
    if (p !== page) return;
    el.className = 'mtr';
    el.innerHTML = ay.map(a => {
      if (a.h) { const s = QM.s[a.h - 1]; return `<div class="mh tr">${glyph(s)}<small>Surja ${s.n} · ${esc(s.sq)} · ${s.a} ajete · ${plc(s)}</small>${a.h !== 1 && a.h !== 9 ? '<span class="bsml">&#xF3;</span>' : ''}</div>`; }
      const [n, v] = a.k.split(':').map(Number), t = tr[n] && tr[n][v - 1];
      return `<article class="tra"><div class="trh"><span class="vn">${esc(QM.s[n - 1].sq)} ${n}:${v}</span></div>
        <div class="ar" style="font-family:qcf${p}">${a.w.join(' ')}</div><p>${t ? esc(t) : ''}</p></article>`;
    }).join('') + `<div class="mno">${p}</div>`;
  }
}
// make the longest Mushaf line of this page fit the width (glyph widths differ from page to page)
async function fit() {
  const fr = $('#mPage .mframe'); if (!fr) return;
  const p = page, base = Math.min(34, fr.clientWidth / 15.2);
  fr.style.setProperty('--fs', base + 'px');
  try { await document.fonts.load(`${base}px qcf${p}`); } catch (e) {}
  if (p !== page || !fr.isConnected) return;
  let k = 1;
  fr.querySelectorAll('.ml:not(.mh):not(.mb)').forEach(l => { if (l.scrollWidth > l.clientWidth) k = Math.min(k, l.clientWidth / l.scrollWidth); });
  if (k < 1) fr.style.setProperty('--fs', (base * k * 0.985) + 'px');
}
function go(p) { p = Math.max(1, Math.min(604, p)); if (location.hash !== '#mushaf-' + p) location.hash = 'mushaf-' + p; }

function build() {
  built = true;
  buildIndex();
  $('#mPrev').onclick = () => go(page + 1);   // Arabic order: the next page is on the left
  $('#mNext').onclick = () => go(page - 1);
  document.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { mode = b.dataset.mm; store.set('mMode', mode); render(); });
  $('#mGo').onchange = e => { const v = parseInt(e.target.value, 10); if (v >= 1 && v <= 604) go(v); else toast('Shkruaj një faqe nga 1 deri në 604'); e.target.value = ''; };
  let x0 = null, y0 = 0;
  $('#mPage').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  $('#mPage').addEventListener('touchend', e => {
    if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? page + 1 : page - 1);
  }, { passive: true });
  addEventListener('keydown', e => {
    if (!$('#v-mushaf').classList.contains('on') || $('#mRead').hidden || /input|select|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') go(page + 1); if (e.key === 'ArrowRight') go(page - 1);
  });
  addEventListener('resize', () => { if (mode === 'mushaf') fit(); });
}

window.HX.mushafOpen = sub => {
  if (!built) build();
  const p = parseInt(sub, 10);
  const reading = p >= 1 && p <= 604;
  $('#mIndex').hidden = reading; $('#mRead').hidden = !reading;
  if (reading) { page = p; render(); } else resume();
  // preload the neighbours for fast page turns
  if (reading) [p + 1, p - 1].forEach(q => { if (q >= 1 && q <= 604) { loadPage(q).catch(() => {}); face(q); } });
};
// app.js routed before this file loaded: open the reader now if the page started on it
const h0 = location.hash.replace('#', '');
if (h0 === 'mushaf' || h0.startsWith('mushaf-')) window.HX.mushafOpen(h0.slice(7));
})();
