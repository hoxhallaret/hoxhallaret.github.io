/* Kur'ani i plotë: 114 sure, 604 faqe si në Mushafin e Medinës (QCF V1), përkthimi i Hasan Efendi Nahit. */
(() => {
const { $, esc, toast, store } = window.HX;
const QM = window.QM;
if (!QM) return;
const pageCache = {}, sqCache = {};
let page = store.get('mPage', 1), mode = store.get('mMode2', 'tr'), showAr = store.get('mAr', true), built = false;

// QCF page fonts (shared loader in app.js): resolves true when ready, false when the font cannot load
const face = p => window.HX.qcfFace(p);
const BSML_U = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const loadPage = p => pageCache[p] || (pageCache[p] = getJSON(`data/quran/p/${p}.json`).catch(e => { delete pageCache[p]; throw e; }));
// user 8 Dec 2026 (the Qur'an waited): the next pages are prepared while the reader reads, so they are ready at once
const warm = (...ps) => ps.forEach(p => { if (p >= 1 && p <= 604) { loadPage(p).catch(() => {}); face(p); } });
// the surah-name and bismillah fonts: wait only for these two, not for every font of the app
let fixedF = null;
const fixedFonts = () => fixedF || (fixedF = Promise.all([document.fonts.load('30px SNames'), document.fonts.load('30px QBsml')]).catch(() => {}));
// translation: Albanian (Hasan Efendi Nahi) or Macedonian ("Превод на значењето на благородниот Куран", 2024, text only) by the chosen language
const MK = store.get('lang', 'sq') === 'mk';
const loadSq = n => sqCache[n] || (sqCache[n] = getJSON(`data/quran/${MK ? 'mk' : 'sq'}/${n}.json${MK ? '?v=2' : ''}`));
const sName = s => (MK && window.QMK ? window.QMK[s.n - 1] : s.sq);
const W_SURJA = MK ? 'Сура' : 'Surja', W_AJETE = MK ? 'ајети' : 'ajete', W_FAQJA = MK ? 'страница' : 'faqja';
const surahOfPage = p => { let s = QM.s[0]; for (const x of QM.s) if (x.p <= p) s = x; return s; };
const glyph = s => `<span class="sname" aria-hidden="true" style="transform:translate(${s.ox || 0}em,${s.oy || 0}em)">&#x${s.cp};</span>`;
const plc = s => s.pl === 'mk' ? (MK ? 'Мека' : 'Mekë') : (MK ? 'Медина' : 'Medinë');

/* ---------- index ---------- */
function buildIndex() {
  $('#mList').innerHTML = QM.s.map(s => `<a class="sura" href="#mushaf-${s.p}" data-n="${s.n}">
    <span class="no">${s.n}</span>
    <span class="nm"><b>${esc(sName(s))}</b><small>${s.a} ${W_AJETE} · ${plc(s)} · ${W_FAQJA} ${s.p}</small></span>
    ${glyph(s)}</a>`).join('');
  $('#mq').oninput = e => {
    const q = e.target.value.trim().toLowerCase().replace(/[-‘'’\s]/g, '');
    $('#mList').querySelectorAll('.sura').forEach(a => {
      const s = QM.s[+a.dataset.n - 1];
      a.hidden = !!q && !(String(s.n) === q || [s.sq, sName(s)].some(x => x.toLowerCase().replace(/[-‘'’\s]/g, '').includes(q)));
    });
  };
  const jz = [...Array(30)].map((_, i) => QM.j.indexOf(i + 1) + 1);
  $('#mJuz').innerHTML = jz.map((p, i) => `<a class="fchip" href="#mushaf-${p}">Xhuzi ${i + 1}</a>`).join('');
}
function resume() {
  setTimeout(offShow, 0);
  const p = store.get('mPage', 0);
  $('#mResume').innerHTML = p ? `<a class="btn btn-sun" href="#mushaf-${p}">${MK ? 'Продолжи со читање' : 'Vazhdo leximin'} · ${esc(sName(surahOfPage(p)))}, ${W_FAQJA} ${p}</a>` : '';
}

/* ---------- reader: one continuous scroll, Fatiha → Nas; pages load by themselves ---------- */
let gen = 0, first = 0, last = 0, busyTop = false, busyBot = false;
function lineHTML(l, p) {
  if (l[0] === 'h') { const s = QM.s[l[1] - 1]; return `<div class="ml mh"><span class="mhbox">${glyph(s)}<small>${W_SURJA} ${s.n} · ${esc(sName(s))}</small></span></div>`; }
  if (l[0] === 'b') return `<div class="ml mb"><span class="bsml">&#xF3;</span></div>`;
  return `<div class="ml" style="font-family:qcf${p}">${l[1].map(([c, k, e]) => `<span${e ? ' class="ae"' : ''} data-k="${k}">${c}</span>`).join('')}</div>`;
}
// build one page block (font loaded first, so its height does not jump after it is placed).
// If the page font cannot load (blocked fonts, bad internet), the page is shown in plain Arabic (Uthmani text).
async function makeBlock(p) {
  const [d, ok] = await Promise.all([loadPage(p), face(p)]);
  let U = null;
  if (!ok) { try { U = await window.HX.uthmani(); } catch (e) {} }
  try { await fixedFonts(); } catch (e) {}
  const uni = k => `${esc(U[k] || '')}&nbsp;<span class="qn">﴿${window.HX.arDigits(k.split(':')[1])}﴾</span>`;
  const head = (s, more) => U ? `<small>${W_SURJA} ${s.n} · ${esc(sName(s))}${more || ''}</small>` : `${glyph(s)}<small>${W_SURJA} ${s.n} · ${esc(sName(s))}${more || ''}</small>`;
  const sec = document.createElement('section');
  sec.dataset.p = p;
  if (mode === 'mushaf') {
    sec.className = 'mblk mpage' + (p <= 2 ? ' first' : '');
    if (U) {
      // plain-Arabic page: surah headers, bismillah and the ayat of this page as flowing text
      let html = '', run = [];
      const flush = () => { if (run.length) html += `<p class="qu-p">${run.map(uni).join(' ')}</p>`; run = []; };
      d.l.forEach(l => {
        if (l[0] === 'h') { flush(); html += `<div class="ml mh"><span class="mhbox">${head(QM.s[l[1] - 1])}</span></div>`; }
        else if (l[0] === 'b') { flush(); html += `<p class="qu-b">${BSML_U}</p>`; }
        else l[1].forEach(([, k]) => { if (!run.includes(k)) run.push(k); });
      });
      flush();
      sec.innerHTML = `<div class="mframe qu">${html}</div><div class="mno">${p}</div>`;
    } else sec.innerHTML = `<div class="mframe">${d.l.map(l => lineHTML(l, p)).join('')}</div><div class="mno">${p}</div>`;
  } else {
    // user 14 Dec 2026: "ajeti arabisht me atë të shqipes, pa border… që ta kenë më lehtë të lexojnë"
    // every ayah on its own: number, the Arabic (QCF V1 page font), right under it ITS translation; no frame.
    // (in the Medina Mushaf every page ends at an ayah end: checked 14 Dec 2026, 6236 ayat, none runs over a page)
    const ay = [];
    const put = (c, k, e, fp) => { let a = ay[ay.length - 1]; if (!a || a.k !== k) ay.push(a = { k, w: [], end: false }); a.w.push([c, fp]); if (e) a.end = true; };
    d.l.forEach(l => { if (l[0] === 'w') l[1].forEach(([c, k, e]) => put(c, k, e, p)); else if (l[0] === 'h') ay.push({ h: l[1] }); });
    const ns = [...new Set(ay.filter(a => a.k).map(a => +a.k.split(':')[0]))];
    const tr = {};
    try { (await Promise.all(ns.map(loadSq))).forEach((t, i) => tr[ns[i]] = t); } catch (e) {}
    // Android 11 / 12 with an old engine (Chrome 83-91) broke an Arabic line one word too late and the first letters ran off the screen: there every word is its own box
    const arHTML = a => {
      if (U) return uni(a.k);
      let out = '', f = 0, run = [];
      const fl = () => { if (run.length) out += `<span style="font-family:qcf${f}">${(OW ? run.map(c => `<span class="rw rwb">${c}</span>`) : run).join(' ')}</span>`; run = []; };
      a.w.forEach(([c, fp]) => { if (fp !== f) { fl(); f = fp; } run.push(c); });
      fl(); return out;
    };
    let html = '';
    ay.forEach(a => {
      if (a.h) {
        const s = QM.s[a.h - 1], b = a.h !== 1 && a.h !== 9;
        html += `<div class="mh tp-h ay-h">${head(s, ` · ${s.a} ${W_AJETE} · ${plc(s)}`)}${b ? (U ? `<span class="qu-b">${BSML_U}</span>` : '<span class="bsml">&#xF3;</span>') : ''}</div>`;
        return;
      }
      const [n, v] = a.k.split(':').map(Number), t = tr[n] && tr[n][v - 1];
      html += `<div class="ay" data-k="${a.k}"><div class="ay-top"><span class="ay-k">${n}:${v}</span><button class="ay-more" type="button" aria-label="${MK ? 'Повеќе' : 'Më shumë'}">&#x2026;</button></div>`
        + `<div class="ay-ar${U ? ' qu' : ''}"${OW && !U ? ' data-sp="1"' : ''}>${arHTML(a)}</div><p class="ay-tr">${t ? esc(t) : ''}</p></div>`;
    });
    sec.className = 'mblk mpage apg';
    sec.innerHTML = `<div class="apg-in">${html}</div><div class="mno">${p}</div>`;
  }
  return sec;
}
/* text size (user 15 Dec 2026): one "+ −" button on the bar opens − / + for the Arabic and − / + for the Albanian, each on its own
   (and, in Përkthim, the Arabic on/off). Saved as mZoomAr / mZoomSq. */
const OW = false;   // word boxes for old engines: OFF 30 Dec, on Android 11 the first word of the page vanished
const ZS = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];
const zIdx = v => { const i = ZS.indexOf(v); return i < 0 ? 2 : i; };
// user 30 Dec 2026 (his picture, El-Fatir): from the first opening Arabic 80 % and translation 90 %; the printed Mushaf page stays full (100 %) until he changes it himself
const zMy = store.get('mZoom', 0), Z = { ar: zIdx(store.get('mZoomAr', zMy || .8)), sq: zIdx(store.get('mZoomSq', zMy || .9)) };
let zOwn = !!(zMy || store.get('mZoomAr', 0)); const zDef = () => { if (!zOwn) Z.ar = zIdx(mode === 'tr' ? .8 : 1); };
const zoomNow = () => { zDef(); return ZS[Z.ar]; };
function zState() {
  zDef();
  const f = $('#mPage'), ar = $('#mZmAr'); if (!f) return;
  f.style.setProperty('--mza', ZS[Z.ar]); f.style.setProperty('--mzs', ZS[Z.sq]); f.toggleAttribute('data-zbig', ZS[Z.ar] > 1);
  document.querySelectorAll('#mZmPop .mzrow').forEach(r => { r.querySelector('b').textContent = Math.round(ZS[Z[r.dataset.zk]] * 100) + '%'; });
  const sq = document.querySelector('#mZmPop [data-zk="sq"]'); if (sq) sq.hidden = mode !== 'tr';
  if (ar) { ar.hidden = mode !== 'tr'; ar.setAttribute('aria-pressed', showAr); ar.textContent = 'ع  ' + (showAr ? (MK ? 'Скриј го арапскиот' : 'Fshihe arabishten') : (MK ? 'Прикажи го арапскиот' : 'Shfaqe arabishten')); }
}
function setZoom(k, d) {
  const nz = Math.max(0, Math.min(ZS.length - 1, Z[k] + d)); if (nz === Z[k]) return;
  // keep the line the reader is looking at in the same place
  const y = $('#v-mushaf .mbar').getBoundingClientRect().bottom + 10;
  const a = [...$('#mPage').querySelectorAll('.ay, .ml')].find(x => x.getBoundingClientRect().bottom > y);
  const before = a ? a.getBoundingClientRect().top : 0;
  if (k === 'ar') zOwn = true; Z[k] = nz; store.set(k === 'ar' ? 'mZoomAr' : 'mZoomSq', ZS[nz]); zState();
  if (k === 'ar' && mode === 'mushaf') $('#mPage').querySelectorAll('.mblk').forEach(fitBlock);
  if (a) scrollBy({ top: a.getBoundingClientRect().top - before, behavior: 'instant' });
}
// make the Mushaf lines fill the width like the printed page (user 15 Dec 2026: "jo kaq larg"):
// measure the real width of the words at a test size, then set the size so the longest line fills the
// line width; the words keep only the small space that is left, not big gaps
const FW = '26025m34i38f38i3eq3bj3ag39v3ba3b83a835s38w38j3dh3fu3b839538r39138x3aw39j38k39b3br37t37x3a338n38t3a238x38z3863e137l38a37u37t3a937s37838u37m3883863843aq38z38y38t3a839n3993913a937u37o39o38m38y38w38g38b38p37u37u3bj3b33am38i39d39339d3a338z37u37n38736y38d37439t39k3ay37r39x3a738k39s38h3ap38q39l38739v38h3bz3b339z39f3aq3cs3az3eh3ak3903bm3bz3ak3al3ag39j3943bs39o39j3b33a139j3b13a33by3903ay39r3an3a737r37z3a83c43dg38j3b83a238c3eq39e38g38u38v38p3aj39437t3aj3cs3a03af3dc3ah38p3cq38p3bd39j37m3cr3c737k3f43e73a839j3az3bx3a43ao3bc3b93dm3d73bd3kv3dm3ax3c739r3933973bu3ce3cu3b23ba3hy3df3bz3bw3ew3ee3at3b13c63fc3bz3b43b339938r39q3b53ac39x39a3f63gk3d039a3e23dn3b33gc39o3as3b73aq3at3b53af3fz3ah3bf37r3at38r3dv3bp39o3af3aj3d238t39i39f3a539x39i3a43913cs3ac3aq3an3943c539s3ck3be3b73e13ce3cc3bb3ba3dp3e33cc3d33cn3dn3dh3d23cs3co3dg3e53aq3d73fh3dy3a23bt3c23cp3a23a63e93by3b63cz3dw3cd3ct3b93d63cy3ft3bi3du3dn3ay3al3cx3ec3b03aj3an39i3ak39i37s38c37r3dk39s3833c23av3d63cp3ba3at3ct3ag3a23cu3ac39m3fc3dd39p3bg3b53ao39h38l3973c03b73a33az3gf3cj3ea3b13913al3db3a43a63fb3cv3dc3bs3di3ao3aw3a23cq3cu3bf39239y3a23b239339l3a63a43bp3c738l3df3dj3ez3bo3b53e13ct3d33cd3de3cw3aw3a539b39639238y3av3a73983af38t39i3a639139i39c36j38z38z38c39439h38z3cb39q3e03cf3bp3a73ed3b23d43cw3by3d43e23a939o3br3c03cu3b83an3a33ak3fl39f3a43br3b839l3ag3cb3cw3ah3eb3c83e43973cr3bu3a63dh3dy3ab3yh3d439o3g03c63b83eg3df3d33e23cj3ev3f43co3ex39k39p39y3bq3ay39m39n3c33a939839i3a439w3ai3ah38z37b39e3b33c639r3ac38n3cj3be3cf3cw3b53c43cp3av3a93ca3bu3cc3ce3a839s3bb3du38i39s3br3ao3a13ar3c139n39v3dm3c53aw39b39l3af3a339k3ag3az3a43c93d53fk3f63dz3dh3ax3cs3gb3ex3dg3d53bi3b63dk3dn3d03et39x3c839437939n38238j3b53ap39b39b39838p3a83863933ap37y39o37q38t36j3cn3ce39h3913a138w39z3d23c23ez3bq3ct3b23a039o3an3az3f63bw3ez3e23cc3c43ct3dj3cq3em3hb3eq3bk3cs3co3bz3dg3bp3an3c43db3893fm3943ck39n3es39q39a37s';   // widest line of every page at 30px (tenths, base 36), measured once for all phones: no page is laid out twice
function fitBlock(sec) {
  const fr = sec.querySelector('.mframe'); if (!fr || fr.classList.contains('qu')) return;
  const lines = fr.querySelectorAll('.ml:not(.mh):not(.mb)'); if (!lines.length) return;
  const T = 30, first = sec.classList.contains('first'), mz = zoomNow();
  let w = first || window.HX.fwOff ? 0 : parseInt(FW.substr((+sec.dataset.p - 1) * 3, 3), 36) / 10 * mz || 0;
  if (!w) { fr.classList.add('meas'); fr.style.setProperty('--fs', T + 'px'); lines.forEach(l => {
    const c = l.children; if (!c.length) return;
    let s = 0;
    if (first) { let lo = 1e9, hi = -1e9; for (const x of c) { const r = x.getBoundingClientRect(); lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } s = hi - lo; }
    else for (const x of c) s += x.getBoundingClientRect().width;
    w = Math.max(w, s);
  }); }
  if (window.HX.fwOff) window.HX.fwOff[sec.dataset.p] = w;
  const avail = lines[0].clientWidth;
  // user 15 Dec 2026 ("buton për ta afruar tekstin ose për ta larguar"): the fit size is multiplied by the chosen text size;
  // bigger than 100% the Mushaf lines may wrap (data-zbig), smaller keeps the page lines
  if (w > 0 && avail > 0) fr.style.setProperty('--fs', Math.min(T * avail / w * (first ? 0.86 : 0.975) * mz, 52) + 'px');
  fr.classList.remove('meas');
}
const feed = () => $('#mPage');
function setCur(p) {
  if (!p) return;
  const s = surahOfPage(p);
  $('#mTitle').innerHTML = `<b>${esc(sName(s))}</b><small>${MK ? 'Страница' : 'Faqja'} ${p} · ${MK ? 'Џуз' : 'Xhuzi'} ${QM.j[p - 1]}</small>`;
  if (p === page) return;
  page = p; store.set('mPage', p); store.set('mLast', { p, n: sName(s) });
  if (location.hash !== '#mushaf-' + p) history.replaceState(null, '', '#mushaf-' + p);
}
// which page is under the reading bar
function track() {
  const y = $('#v-mushaf .mbar').getBoundingClientRect().bottom + 60;
  for (const b of feed().children) { const r = b.getBoundingClientRect(); if (r.bottom > y) { setCur(+b.dataset.p); break; } }
}
async function addBottom() {
  if (busyBot || !last || last >= 604) return;
  busyBot = true; const g = gen, q = last + 1;
  try { const sec = await makeBlock(q); if (g !== gen) return; feed().append(sec); fitBlock(sec); last = q; warm(q + 1, q + 2); }
  catch (e) { if (g === gen) toast(navigator.onLine ? 'Faqja nuk u hap. Kontrollo internetin.' : 'Kjo faqe ende nuk është ruajtur në telefon. Hape aplikacionin një herë me internet që Kur\'ani të ruhet i tëri.'); }
  finally { if (g === gen) { busyBot = false; window.HX.idle(ensure); } }
}
async function addTop() {
  if (busyTop || !first || first <= 1) return;
  busyTop = true; const g = gen, q = first - 1;
  try {
    const sec = await makeBlock(q); if (g !== gen) return;
    const anchor = feed().firstElementChild, before = anchor.getBoundingClientRect().top;
    feed().prepend(sec); fitBlock(sec);
    scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });   // keep what the reader is looking at in place (no smooth scroll)
    first = q; warm(q - 1);
  } catch (e) {}
  finally { if (g === gen) { busyTop = false; window.HX.idle(ensure); } }
}
function ensure() {
  if ($('#mRead').hidden || !feed().firstElementChild || !first) return;
  const r = feed().getBoundingClientRect();
  // one page at a time: the next one first, the one before when that is ready
  if (r.bottom < innerHeight * 3 && last < 604) addBottom(); else if (r.top > -innerHeight * 0.8 && !busyBot) addTop();
  track();
}
// translation mode: the reader can hide the Arabic text and keep only the Albanian
function arState() {
  const b = $('#mAr'); if (!b) return;
  b.hidden = mode !== 'tr';
  b.setAttribute('aria-pressed', showAr);
  b.title = showAr ? 'Fshihe tekstin arabisht' : 'Shfaqe tekstin arabisht';
  feed().classList.toggle('no-ar', mode === 'tr' && !showAr);
  zState();
}
function toggleAr() {
  // keep the ayah the reader is looking at in the same place
  const y = $('#v-mushaf .mbar').getBoundingClientRect().bottom + 10;
  const a = [...feed().querySelectorAll('.ay-tr')].find(x => x.getBoundingClientRect().bottom > y);
  const before = a ? a.getBoundingClientRect().top : 0;
  showAr = !showAr; store.set('mAr', showAr); arState();
  if (a) scrollBy({ top: a.getBoundingClientRect().top - before, behavior: 'instant' });
  toast(showAr ? 'Teksti arabisht u shfaq' : 'Teksti arabisht u fsheh, mbeti vetëm shqip');
}
async function openAt(p) {
  const g = ++gen; busyTop = busyBot = false; first = last = 0;
  const el = feed(); el.className = 'mfeed'; el.innerHTML = '<p class="mmsg">Duke u hapur…</p>';
  document.querySelectorAll('[data-mm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mm === mode));
  arState();
  page = 0; setCur(p);
  let sec; warm(p + 1, p + 2, p - 1);
  try { sec = await makeBlock(p); } catch (e) { if (g === gen) el.innerHTML = navigator.onLine ? '<p class="mmsg">Faqja nuk u hap. Kontrollo internetin dhe provo përsëri.</p>' : '<p class="mmsg">Kjo faqe ende nuk është ruajtur në telefon. Hape aplikacionin një herë me internet dhe Kur\'ani do të ruhet i tëri, që të punojë pa internet.</p>'; return; }
  if (g !== gen) return;
  el.innerHTML = ''; el.append(sec); fitBlock(sec); first = last = p; track();
  requestAnimationFrame(() => window.HX.idle(ensure));
}
let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; if ($('#v-mushaf').classList.contains('on')) ensure(); }); }, { passive: true });

function build() {
  built = true;
  buildIndex();
  document.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { if (mode === b.dataset.mm) return; mode = b.dataset.mm; store.set('mMode2', mode); const p = page; scrollTo(0, 0); openAt(p); });
  $('#mAr').onclick = toggleAr;
  const zb = $('#mZm'), zp = $('#mZmPop');
  if (MK) { zb.setAttribute('aria-label', 'Големина на текстот'); }
  const zOpen = o => { zp.hidden = !o; zb.setAttribute('aria-expanded', o); if (o) zState(); };
  zb.onclick = e => { e.stopPropagation(); zOpen(zp.hidden); };
  zp.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-z]'); if (b) setZoom(b.closest('.mzrow').dataset.zk, +b.dataset.z); });
  $('#mZmAr').onclick = () => { toggleAr(); zState(); };
  document.addEventListener('click', () => { if (!zp.hidden) zOpen(false); });
  addEventListener('hashchange', () => zOpen(false));
  zState();
  // "…" on every ayah: copy / share the translation with its place (user 14 Dec 2026, like his reference)
  feed().addEventListener('click', e => {
    const m = e.target.closest('.ay-menu button'), more = e.target.closest('.ay-more');
    if (m) {
      const box = m.closest('.ay'), [n, v] = box.dataset.k.split(':').map(Number);
      const txt = `${box.querySelector('.ay-tr').textContent}\n(${sName(QM.s[n - 1])}, ${n}:${v})`;
      m.closest('.ay-menu').remove();
      if (m.dataset.a === 'p') { window.HX.rz && window.HX.rz.from(n, v); return; }
      (m.dataset.a === 'c' ? window.HX.copyText : window.HX.shareText)(txt);
      return;
    }
    document.querySelectorAll('.ay-menu').forEach(x => { if (!more || x.parentNode !== more.parentNode) x.remove(); });
    if (!more) return;
    const old = more.parentNode.querySelector('.ay-menu'); if (old) { old.remove(); return; }
    const d = document.createElement('div'); d.className = 'ay-menu';
    d.innerHTML = `<button type="button" data-a="p">${MK ? 'Слушај од тука' : 'Dëgjo nga këtu'}</button><button type="button" data-a="c">${MK ? 'Копирај' : 'Kopjo'}</button><button type="button" data-a="s">${MK ? 'Сподели' : 'Shpërndaj'}</button>`;
    more.parentNode.append(d);
  });
  $('#mGo').onchange = e => { const v = parseInt(e.target.value, 10); if (v >= 1 && v <= 604) location.hash = 'mushaf-' + v; else toast('Shkruaj një faqe nga 1 deri në 604'); e.target.value = ''; };
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (mode === 'mushaf') feed().querySelectorAll('.mblk').forEach(fitBlock); }, 150); });
}

window.HX.mushafOpen = sub => {
  if (!built) build();
  const p = parseInt(sub, 10);
  const reading = p >= 1 && p <= 604;
  $('#mIndex').hidden = reading; $('#mRead').hidden = !reading;
  if (reading) openAt(p); else { gen++; resume(); }
};
/* ---------- the whole Qur'an on the phone, for use without internet (user 16 Dec 2026:
   "çdo gjë në aplikacion të përdoret pa internet") ----------
   In the background, a few files at a time, it saves into its own lasting store ("hx-quran", kept across app updates):
   first the 604 page files, the translation and the plain Arabic (≈5 MB, so every page opens offline at once),
   then the 604 Mushaf page fonts (≈45 MB). Files already saved are skipped; without internet it stops and goes on next time. */
const QC = 'hx-quran';
const offList = () => {
  const a = [], f = [];
  for (let p = 1; p <= 604; p++) a.push(`data/quran/p/${p}.json`);
  for (let n = 1; n <= 114; n++) a.push(MK ? `data/quran/mk/${n}.json?v=2` : `data/quran/sq/${n}.json`);
  a.push('data/quran/uthmani.json');
  for (let p = 1; p <= 604; p++) f.push(`fonts/qcf/p${p}.woff`);
  // recitation: the times of every ayah and word + the surahs that come with the app, of the chosen reciter (user 30 Dec 2026)
  const T0 = ['mishary-alafasy', 'yasser-dosari', 'maher-muaiqly', 'idrees-abkar'], rc = store.get('rzR', T0[0]), T = [...new Set(T0.concat(rc, [].concat(store.get('rzl', []) || []).map(x => x && x.r).filter(Boolean)))]; a.push('data/quran/t/pages.json?v=1');
  T.forEach(r => a.push(`data/quran/t/${r}.json?v=7`, `data/quran/t/w-${r}.json?v=9`));
  if (!window.HX_APP) (window.HX.duaImgs || []).forEach(x => a.push(`img/dua/${x}.webp`)), Array.from({ length: 13 }, (_, i) => a.push(`img/hadith/h${String(i + 1).padStart(2, '0')}.webp`)), a.push('fonts/caveat.woff');
  if (!window.HX_APP && T0.includes(rc)) [1].concat(Array.from({ length: 22 }, (_, i) => 93 + i)).forEach(n => a.push(`data/ze/${rc}/${String(n).padStart(3, '0')}.m4a`));
  // the takvim: first the chosen town, at the end all the others
  const P = window.HX.prayer, me = P && P.city(), tk = P ? Object.keys(P.cities()).map(k => `data/takvim/${k}.js?v=2`) : []; if (me) a.unshift(`data/takvim/${me}.js?v=2`);
  return a.concat(f, tk.filter(u => u !== a[0]));
};
let offDone = 0, offTotal = 0, offRun = false;
function offShow() {
  const el = $('#mOff'); if (!el || !offTotal) return;
  const pc = Math.floor(offDone / offTotal * 100);
  el.hidden = false;
  el.classList.toggle('ok', offDone >= offTotal);
  el.textContent = offDone >= offTotal
    ? (MK ? '✓ Куранот е зачуван во телефонот: работи и без интернет.' : '✓ Kur\'ani është ruajtur në telefon: punon edhe pa internet.')
    : (MK ? `Куранот се зачувува во телефонот за без интернет: ${pc}%` : `Kur'ani po ruhet në telefon për pa internet: ${pc}%`)
      + (navigator.onLine ? '' : (MK ? ' (продолжува кога ќе има интернет)' : ' (vazhdon kur të ketë internet)'));
}
async function offSave() {
  if (offRun || !('caches' in window)) return;
  offRun = true;
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const c = await caches.open(QC), list = offList();
    offTotal = list.length;
    const have = new Set((await c.keys()).map(r => new URL(r.url).pathname + new URL(r.url).search));
    const base = new URL('./', location.href).pathname;
    const todo = list.filter(u => !have.has(base + u));
    offDone = offTotal - todo.length; offShow();
    let i = 0, stop = false;
    const worker = async () => {
      while (!stop && i < todo.length) {
        if (window.HX_CALM) await window.HX_CALM();
        const u = todo[i++]; if (!u) break;
        if (!navigator.onLine) { stop = true; break; }
        try {
          const r = await fetch(u, { cache: 'no-cache' });
          if (r.ok) { await c.put(u, r); offDone++; if (offDone % 12 === 0 || offDone >= offTotal) offShow(); }
        } catch (e) { stop = true; }
        // stay light: a short rest between files, so the app never feels slow while it saves
        await new Promise(r => setTimeout(r, 40));
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    offShow();
  } catch (e) {}
  offRun = false;
}
window.HX.quranOffline = offSave;
// start a little after the app has opened, and again whenever the internet comes back
const offStart = () => setTimeout(() => (window.requestIdleCallback || (f => f()))(offSave), 8000);
if (document.readyState === 'complete') offStart(); else addEventListener('load', offStart, { once: true });
addEventListener('online', () => setTimeout(offSave, 2000));
addEventListener('offline', offShow);

// app.js routed before this file loaded: open the reader now if the page started on it
const h0 = location.hash.replace('#', '');
if (h0 === 'mushaf' || h0.startsWith('mushaf-')) window.HX.mushafOpen(h0.slice(7));
})();
