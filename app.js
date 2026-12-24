/* Hoxhallarët Tanë — app */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = window.C, V = window.VID, Q = window.QUOTES || [];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`"“”]/g, '');
const plain = h => String(h).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
const store = {
  get(k, d) { try { const v = localStorage.getItem('hx-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('hx-' + k, JSON.stringify(v)); } catch (e) {} }
};
// user 2 Dec: the order of the hoxhas everywhere (video chips, carousel, lists); the rest follow by number of videos
window.HOXORD = ['bekir', 'sadullah', 'omer', 'zekerija', 'ekrem', 'kujtim', 'sabahudin', 'ferid', 'ahmed', 'jusuf'];
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
let toastT;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); };
window.HX = { $, esc, plain, toast, store, C };

const ICON = {
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M8 5.5v13l11-6.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
  yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3z"/></svg>'
};

/* ---------- theme ---------- */
const root = document.documentElement;
const th = store.get('theme', null); if (th) root.dataset.theme = th;
/* app colour (palettes.css, user 30 Nov). '' = the default look (black with brown), unchanged. */
/* 16 Dec 2026 (P5, user "publikoje"): 'qielli' = the new blue look like ahmadalsayed.net, now the DEFAULT for everyone.
   The old default "E zezë me kafe" is kept as a choice: it is stored as 'kafe' (no palette rules = the old look). */
/* P6 (user 22 Dec 2026): 'zeze' = "E zezë tamam": really black, only white letters (p5.css PUREBLACK block), offered at the first start. */
/* P6b (user 22 Dec 2026, Pinterest gradient cards): every colour except the black = his exact pairs (first, second hex). */
const PALS = [['qielli', 'Blu e natës', '#061722', '#5D9DC1'], ['zeze', 'E zezë tamam', '#000000', '#ffffff'],
  ['jeshile', 'Jeshile', '#0C5051', '#92FD6F'], ['verdhe', 'E verdhë', '#FFAE00', '#F9E866'], ['mesnate', 'Blu mesnate', '#02060E', '#0356C5'],
  ['kuqe', 'E kuqe Ferrari', '#500B28', '#E21C34'], ['bordo', 'Bordo', '#47001C', '#971132'], ['kuqezi', 'E kuqe me të zezë', '#000000', '#FF0000'],
  ['ari', 'Ari', '#57370D', '#FFE998'], ['portok', 'Portokalli', '#FEB42F', '#FFFDCD']];
function setPal(k) {
  const pal = k === 'bardhe' || k === '' ? 'kafe' : k;
  root.dataset.pal = pal;
  store.set('pal', pal); store.set('palBack', null);
  root.dataset.theme = k === 'bardhe' ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
}
const curPal = () => { const p = root.dataset.pal; return p && p !== 'kafe' ? p : (root.dataset.theme === 'light' ? 'bardhe' : ''); };
const palHTML = () => `<div class="pals" role="group" aria-label="Ngjyra e aplikacionit">${PALS.map(([k, n, a, b]) =>
  `<button type="button" class="palsw" data-pal="${k}" aria-pressed="${curPal() === k}" aria-label="${n}" title="${n}" style="background:linear-gradient(135deg,${a} 0 50%,${b} 50% 100%)"></button>`).join('')}</div>
  <p class="palname">${(PALS.find(p => p[0] === curPal()) || PALS[0])[1]}</p>`;
document.addEventListener('click', e => {
  const b = e.target.closest('.palsw'); if (!b) return;
  setPal(b.dataset.pal);
  const box = b.closest('.pals');
  box.querySelectorAll('.palsw').forEach(x => x.setAttribute('aria-pressed', x === b));
  const nm = box.nextElementSibling; if (nm && nm.classList.contains('palname')) nm.textContent = (PALS.find(p => p[0] === b.dataset.pal) || PALS[0])[1];
});
window.HX.palHTML = palHTML; window.HX.setPal = setPal; window.HX.curPal = curPal;
$('#btnTheme').onclick = () => {
  if (root.dataset.pal === 'zeze') { setPal('qielli'); root.dataset.theme = 'light'; store.set('theme', 'light'); store.set('palBack', 'zeze'); return; }   // the pure black look has no light variant: the moon goes to the light blue look
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  // user 22 Dec 2026: black -> moon (light) -> moon again must give the BLACK look back, not the blue one
  if (!dark && store.get('palBack', null) === 'zeze') return setPal('zeze');
  root.dataset.theme = dark ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
};

/* ---------- time of day: the sky follows the hour ---------- */
const PH = [
  { from: 0, k: 'nate', l: 'Natë', s: ['#070b1a', '#141a3a', '#2a2f5c'], sun: '#c9d4ff', ink: '#0b0f22' },
  { from: 4, k: 'agim', l: 'Agim', s: ['#1b1d44', '#5b4a86', '#e59aa6'], sun: '#ffc3b4', ink: '#2a1020' },
  { from: 6.5, k: 'mengjes', l: 'Mëngjes', s: ['#4e2f0d', '#a36a2c', '#cba178'], sun: '#ffd27a', ink: '#1a1306' },
  { from: 12, k: 'dite', l: 'Mesditë', s: ['#653b0c', '#a86e2f', '#e0b88f'], sun: '#ffe08a', ink: '#1a1306' },
  { from: 15, k: 'ikindi', l: 'Pasdite', s: ['#2e2a3f', '#a0613a', '#f0b37a'], sun: '#ffc285', ink: '#24120a' },
  { from: 18, k: 'aksham', l: 'Mbrëmje', s: ['#1d1230', '#7a2f5c', '#e3787d'], sun: '#ffa8a0', ink: '#2a0d14' },
  { from: 20.5, k: 'nate', l: 'Natë', s: ['#070b1a', '#141a3a', '#2a2f5c'], sun: '#c9d4ff', ink: '#0b0f22' }
];
const now = new Date(), hr = now.getHours() + now.getMinutes() / 60;
const phase = PH.filter(p => p.from <= hr).pop();
const mode = (hr >= 3 && hr < 14) ? 'm' : 'e';

window.HX.phase = phase; window.HX.hr = hr;

function drawSky() {
  const cv = $('#sky'); if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#060402'); g.addColorStop(.55, '#241406'); g.addColorStop(1, '#4c290b');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W * .78, H * .3, 0, W * .78, H * .3, W * .55); glow.addColorStop(0, 'rgba(243,135,46,.34)'); glow.addColorStop(1, 'rgba(243,135,46,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.save(); x.globalCompositeOperation = 'screen'; x.filter = `blur(${40 * dpr}px)`;
  x.fillStyle = 'rgba(255,152,68,.10)'; x.beginPath(); x.moveTo(W * .55, 0); x.lineTo(W * .72, 0); x.lineTo(W * .4, H); x.lineTo(W * .25, H); x.fill(); x.restore();
  const big = x.createRadialGradient(-W * .05, -H * .3, 0, -W * .05, -H * .3, H * 1.1); big.addColorStop(0, 'rgba(255,255,255,.07)'); big.addColorStop(.6, 'rgba(255,255,255,.02)'); big.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = big; x.fillRect(0, 0, W, H);
  const n = x.createImageData(256, 256); for (let i = 0; i < n.data.length; i += 4) { const v = Math.random() * 255; n.data[i] = n.data[i + 1] = n.data[i + 2] = v; n.data[i + 3] = 30; }
  const tile = document.createElement('canvas'); tile.width = tile.height = 256; tile.getContext('2d').putImageData(n, 0, 0);
  x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(0, 0, W, H);
}

/* ---------- Qur'an QCF fonts (one subset per Mushaf page) ----------
   Loaded with the FontFace API, so we know when a page font is ready or has failed.
   If it fails (blocked fonts, very slow internet), the same ayat are shown in plain Arabic (Uthmani text). */
const qcfP = {};
function qcfFace(p) {
  if (qcfP[p]) return qcfP[p];
  const f = new FontFace('qcf' + p, `url(fonts/qcf/p${p}.woff) format("woff")`, { display: 'block' });
  document.fonts.add(f);
  return (qcfP[p] = f.load().then(() => true, () => false));
}
// verses = [[ [glyph, page], … ], …]; ref = "2:201", "94:5-6" or "El-Bekare 201" (for the plain-text fallback)
function qcfHTML(verses, ref) {
  const pages = new Set();
  const html = verses.map(ws => ws.map(([c, p]) => { pages.add(p); return `<span style="font-family:qcf${p}">${c}</span>`; }).join(' ')).join(' ');
  return `<span class="qx" data-qp="${[...pages].join(',')}" data-qk="${esc(ref || '')}">${html}</span>`;
}
let uthP = null;
const uthmani = () => uthP || (uthP = fetch('data/quran/uthmani.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { uthP = null; throw e; }));
const arDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
// "2:285-286" / "El-Bekare 201" → ['2:285', '2:286']
function verseKeys(ref) {
  ref = String(ref || '').trim();
  let m = ref.match(/^(\d+):(\d+)(?:-(\d+))?$/);
  if (!m) {
    const n = ref.match(/^(.+?)\s+(\d+)(?:-(\d+))?$/);
    const norm = s => s.toLowerCase().replace(/[^a-zëç]/g, '');
    const s = n && window.QM && window.QM.s.find(x => norm(x.sq) === norm(n[1]));
    if (!s) return [];
    m = [0, s.n, n[2], n[3]];
  }
  const out = []; for (let v = +m[2]; v <= +(m[3] || m[2]); v++) out.push(m[1] + ':' + v);
  return out;
}
async function qcfUnicode(keys) {
  const U = await uthmani();
  return keys.map(k => `${esc(U[k] || '')}&nbsp;<span class="qn">﴿${arDigits(k.split(':')[1])}﴾</span>`).join(' ');
}
// keep QCF text invisible until its fonts are ready; if they fail, switch to plain Arabic.
// Fonts load only when the ayah comes near the screen (a list of 100 ayat no longer asks ~90 fonts at once,
// which on a slow iPad/iPhone connection ran past the time limit and left half the cards in plain Arabic).
// If the plain-Arabic fallback was shown only because the fonts were slow, the Mushaf text comes back when they arrive.
function qcfStart(el) {
  if (el.dataset.qs) return; el.dataset.qs = '1';
  const pp = el.dataset.qp.split(',').filter(Boolean).map(Number);
  const orig = el.innerHTML;
  let done = false, fell = false;
  const fallback = async () => {
    if (done) return; done = true; fell = true;
    const keys = verseKeys(el.dataset.qk);
    try { if (keys.length) { el.innerHTML = await qcfUnicode(keys); el.classList.add('qu'); } } catch (e) {}
    el.classList.remove('qwait');
  };
  const t = setTimeout(fallback, 20000);
  Promise.all(pp.map(qcfFace)).then(ok => {
    clearTimeout(t);
    if (!ok.every(Boolean)) return fallback();
    if (fell) { el.innerHTML = orig; el.classList.remove('qu'); }   // fonts came late: back to the Mushaf text
    done = true; el.classList.remove('qwait');
  });
}
const qIO = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { qIO.unobserve(e.target); qcfStart(e.target); } }), { rootMargin: '1500px 0px' })
  : null;
function qcfGuard(el) {
  if (el.dataset.qg) return; el.dataset.qg = '1';
  el.classList.add('qwait');
  if (qIO) qIO.observe(el); else qcfStart(el);
}
let qScan = 0;
new MutationObserver(() => { if (qScan) return; qScan = requestAnimationFrame(() => { qScan = 0; document.querySelectorAll('.qx:not([data-qg])').forEach(qcfGuard); }); })
  .observe(document.documentElement, { childList: true, subtree: true });
Object.assign(window.HX, { qcfFace, qcfHTML, qcfUnicode, verseKeys, uthmani, arDigits });

/* ---------- copy / share ---------- */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('U kopjua'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('U kopjua'); } catch (_) { toast('Kopjimi nuk u lejua'); } ta.remove(); }
}
async function shareText(t) {
  if (navigator.share) { try { await navigator.share({ text: t + '\n\n' + location.href.split('#')[0] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copyText(t);
}
Object.assign(window.HX, { copyText, shareText });
const hText = h => `I Dërguari i Allahut ﷺ ${h.in}\n«${plain(h.t)}»\n${h.src.join(' · ')} · ${h.gr}`;
const aText = a => `${plain(a.t)}\nSurja ${a.s}, ${a.v.includes('-') ? 'ajetet' : 'ajeti'} ${a.v}`;

/* ---------- cards ---------- */
const TOPN = C.TOPN;
function hadithCard(h, i) {   // 1 Dec 2026, user rule 5: white story card, Islamic photo (Qur'an / mosque, no people), pill + script + big topic, black quote box
  const tp = TOPN[h.tp] || 'Hadith', ph = `img/hadith/h${String((i * 7) % 13 + 1).padStart(2, '0')}.webp`;
  return `<article class="card hdc">
    <div class="hc-ph"><img decoding="async" src="${ph}" alt="" width="560" height="350"></div>
    <div class="hc-mid"><span class="hc-pill"><b>Hadith</b><small>${esc(h.src[0] || '')}</small><small class="hc-gr">${esc(h.gr)}</small></span>
      <span class="hc-tt"><i>Rreth</i><b>${esc(tp)}</b></span></div>
    <div class="hc-box"><span class="hc-lead">I Dërguari i Allahut ﷺ ${esc(h.in)}</span><p class="t">“${h.t}”</p>
      <div class="ref">${h.src.map(s => `<span class="chip">${ICON.book}${esc(s)}</span>`).join('')}<span class="chip ok">${ICON.check}${esc(h.gr)}</span></div></div>
    <div class="row-actions"><button class="act" data-copy="h${i}">${ICON.copy}Kopjo</button><button class="act" data-share="h${i}">${ICON.share}Shpërndaj</button><a class="act" href="#studio" data-poster="h${i}">${ICON.img}Bëje foto</a></div>
  </article>`;
}
// Macedonian: surah name + translation of the same ayat (data/quran/mk, "Превод на значењето на благородниот Куран" 2024; filled after render)
const LANG = store.get('lang', 'sq');
// user 8 Dec: in Macedonian the dua count is the Macedonian book's (data/mk_dua.js)
const nDua = () => LANG === 'mk' && window.MK_DUA ? window.MK_DUA.c.reduce((a, c) => a + c.p.length, 0) : (window.DUAS || []).length;
const mkSura = n => (window.QMK || [])[n - 1] || '';
const ayahText = a => LANG === 'mk' ? `<p class="ayah-sq mkfill hx-keep" data-n="${a.n}" data-v="${esc(a.v)}">…</p>` : `<p class="ayah-sq">${a.t}</p>`;
const mkC = {};
let mkScan = 0;
if (LANG === 'mk') new MutationObserver(() => { if (mkScan) return; mkScan = requestAnimationFrame(() => { mkScan = 0;
  document.querySelectorAll('.mkfill:not([data-done])').forEach(async el => {
    el.dataset.done = '1';
    const n = +el.dataset.n, [a, b] = el.dataset.v.split('-').map(Number);
    try { const t = await (mkC[n] || (mkC[n] = fetch(`data/quran/mk/${n}.json?v=2`).then(r => r.json())));
      el.textContent = t.slice(a - 1, (b || a)).join(' '); } catch (e) { el.textContent = ''; }
  }); }); }).observe(document.documentElement, { childList: true, subtree: true });
function ayahCard(a, i) {
  return `<article class="card">
    <div class="lead"><span class="sura-tag">${LANG === 'mk' ? 'Сура ' + esc(mkSura(a.n)) : 'Surja ' + esc(a.s)}</span> · ${LANG === 'mk' ? (a.v.includes('-') ? 'Ајети' : 'Ајет') : (a.v.includes('-') ? 'Ajetet' : 'Ajeti')} ${esc(a.v)}</div>
    <div class="qcf">${qcfHTML(a.q, a.n + ':' + a.v)}</div>
    ${ayahText(a)}
    <div class="row-actions"><button class="act" data-copy="a${i}">${ICON.copy}Kopjo</button><button class="act" data-share="a${i}">${ICON.share}Shpërndaj</button><a class="act" href="#studio" data-poster="a${i}">${ICON.img}Bëje foto</a></div>
  </article>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy],[data-share],[data-poster]'); if (!b) return;
  const key = b.dataset.copy || b.dataset.share || b.dataset.poster, it = key[0] === 'h' ? C.H[+key.slice(1)] : C.A[+key.slice(1)];
  const txt = key[0] === 'h' ? hText(it) : aText(it);
  if (b.dataset.copy) copyText(txt); else if (b.dataset.share) shareText(txt); else window.HX.posterSel = key;
});

/* ---------- list views with filters ---------- */
function listView({ items, card, listEl, filterEl, searchEl, key }) {
  let tp = '', q = '';
  const counts = {}; items.forEach(x => counts[x.tp] = (counts[x.tp] || 0) + 1);
  const keys = Object.keys(TOPN).filter(k => counts[k]);
  filterEl.innerHTML = `<button class="fchip" data-tp="" aria-pressed="true">Të gjitha<small>${items.length}</small></button>` +
    keys.map(k => `<button class="fchip" data-tp="${k}" aria-pressed="false">${esc(TOPN[k])}<small>${counts[k]}</small></button>`).join('');
  const idx = items.map(x => norm(plain(x.t) + ' ' + (x.src ? x.src.join(' ') : 'surja ' + x.s + ' ' + x.v)));
  const render = () => {
    const nq = norm(q.trim());
    // user 2 Dec (stutter): draw 16 cards first, the next 16 when the reader gets near the end, not all 202 at once
    const all = []; items.forEach((x, i) => { if ((!tp || x.tp === tp) && (!nq || nq.split(/\s+/).every(w => idx[i].includes(w)))) all.push(i); });
    let shown = 0; const more = () => { const n = shown ? 16 : 8; const part = all.slice(shown, shown + n).map(i => card(items[i], i)).join(''); shown += n;
      const sen = listEl.querySelector('.lv-more'); if (sen) sen.remove(); listEl.insertAdjacentHTML('beforeend', part + (shown < all.length ? '<i class="lv-more"></i>' : ''));
      const ns = listEl.querySelector('.lv-more'); if (ns && window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); more(); } }, { rootMargin: '900px' }); io.observe(ns); } };
    listEl.innerHTML = all.length ? '' : '<p class="empty">Nuk u gjet asgjë. Provo një fjalë tjetër.</p>'; if (all.length) more();
  };
  filterEl.onclick = e => { const b = e.target.closest('[data-tp]'); if (!b) return; tp = b.dataset.tp; $$('[data-tp]', filterEl).forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
  searchEl.oninput = () => { q = searchEl.value; render(); };
  render();
}


const TICON = {  // simple line icons, white, drawn on a glossy tile (no people, no faces)
  namazi: '<path d="M12 3c-2.5 2-4 3.6-4 5.8V20h8V8.8C16 6.6 14.5 5 12 3z"/><path d="M5 20V12.5a2 2 0 0 1 4 0M15 12.5a2 2 0 0 1 4 0V20M3 20h18M12 3V1.5"/>',
  ramazani: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 11.8A7 7 0 1 1 15.5 3.5z"/><path d="M18 3l.6 1.4L20 5l-1.4.6L18 7l-.6-1.4L16 5l1.4-.6z"/>',
  pendimi: '<path d="M12 21s-7-4.6-7-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7 2.8C19 16.4 12 21 12 21z"/><path d="M9.5 12.5 11.5 14.5 15 11"/>',
  durimi: '<path d="M3 20 9.5 8l4 7 2.5-4L21 20z"/><path d="m7.6 11.4 1.9 1.6 1.6-1.4"/>',
  lutja: '<path d="M8 21v-6.5L5.5 10a1.6 1.6 0 0 1 2.7-1.6L10 11V5.5a1.5 1.5 0 0 1 3 0V11l1.8-2.6a1.6 1.6 0 0 1 2.7 1.6L15 14.5V21"/>',
  ahireti: '<path d="M6 21V10a6 6 0 0 1 12 0v11"/><path d="M3 21h18M10 21v-5a2 2 0 0 1 4 0v5"/>',
  familja: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M12 17.5s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z"/>',
  morali: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="M12 15.5s-2.6-1.5-2.6-3.4a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 1.9-2.6 3.4-2.6 3.4z"/>',
  besimi: '<path d="M12 2.5 14.4 8l6 .5-4.6 3.9 1.4 5.9L12 15.2l-5.2 3.1 1.4-5.9L3.6 8.5l6-.5z"/>',
  profeti: '<path d="M4 21V13a8 8 0 0 1 16 0v8"/><path d="M2.5 21h19M12 5V2.5M9 21v-4a3 3 0 0 1 6 0v4"/>',
  dija: '<path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z"/><path d="M12 6.5v14"/>',
  rinia: '<path d="M7 3h10M7 21h10M8 3v3.5a4 4 0 0 0 8 0V3M8 21v-3.5a4 4 0 0 1 8 0V21"/>'
};
const TCOL = { namazi: ['#f3872e', '#92490c'], ramazani: ['#ffd27a', '#c7801a'], pendimi: ['#ff9ab0', '#c2335a'], durimi: ['#ffba62', '#ae7225'],
  lutja: ['#c7a8ff', '#6b3fc7'], ahireti: ['#ee9e4d', '#945413'], familja: ['#ffb38a', '#c75a1f'], morali: ['#ef7f48', '#9d4417'],
  besimi: ['#ffe58a', '#b58a0f'], profeti: ['#db8645', '#7d3f0f'], dija: ['#ffb257', '#ab691c'], rinia: ['#f0a6ff', '#9a2fb3'] };
const ticon = k => { const [c1, c2] = TCOL[k] || ['#f3872e', '#92490c']; return `<span class="ticon" style="--t1:${c1};--t2:${c2}"><svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${TICON[k] || ''}</svg></span>`; };

/* ---------- hero film: hoxhas + posters ---------- */
// user 4 Dec ("të jetë i shpejtë në çdo telefon"): the small frames use small copies (440 px high) of the photos;
// the full 1100 px photos made weak phones decode ~130 MB of pictures for the Kreu wall
const SM = u => String(u).replace(/^img\/(profil|hox)\//, 'img/$1/sm/');
function heroFilm() {
  const names = Object.fromEntries(V.groups.map(g => [g.k, g.n.replace(/^Hoxhë\s+/, '')]));
  // the user's order: these hoxhas in the first view, Erald Krifca at the very back
  // (row 0 shows its frames 1-4 first, row 1 runs backwards and shows its last frame + 0-2, row 2 shows 0-3)
  const all = (window.HOXIMG || []).filter(k => names[k] && k !== 'arif');   // user 29 Nov: Arif Ramadani not in the Kreu strips
  // visible first around the paper (29 Nov): row 0 frames 1-2 (top), row 2 frames 0-2 (bottom)
  const FRONT = ['bekir', 'sadullah', 'jusuf', 'sabahudin', 'kujtim'];   // Erald Krifca removed from the app (user 1 Dec)
  const rest = all.filter(k => !FRONT.includes(k)), take = n => rest.splice(0, n);
  const rows = [[...take(1), 'bekir', 'sadullah', ...take(7)], [...take(5), ...take(5)], ['jusuf', 'sabahudin', 'kujtim', ...take(99)]]
    .map(r => r.filter(k => all.includes(k)));
  const frame = k => {
    const PF = (window.PROFILES || {})[k] || (window.HOXLOOK || {})[k];
    if (!PF) return `<span class="hf"><img decoding="async" src="img/hox/sm/${k}.webp?v=21" alt=""><b>${esc(names[k])}</b></span>`;
    const tag = PF.tag || 'Hoxhë ' + names[k], ft = (window.FACETOP || {})[k], down = ft && 0.2 + 0.8 * ft.t < 0.25;
    return `<span class="hf pfh${down ? ' tagdown' : ''}" style="--p1:${PF.col[0]};--p2:${PF.col[1]};--p3:${PF.col[2]}"><span class="pc-hero" data-k="${k}"><span class="pc-pn l"></span><span class="pc-pn r"></span><span class="pc-pn m"></span><span class="pc-glow"></span>
      <img decoding="async" src="${esc(SM(PF.img))}" alt=""><span class="pc-tag torn" style="font-size:${Math.min(8.6, (LANG === 'mk' ? 128 : 160) / tag.length).toFixed(2)}cqw">${esc(tag)}</span></span></span>`;
  };
  const ph = $('#paperHox'); if (ph) ph.innerHTML = ['bekir', 'sadullah', 'jusuf'].filter(k => all.includes(k)).map((k, i) => `<img class="p${i}" src="img/hox/${k}.webp?v=21" alt="">`).join('');
  // user 5 Dec: the film moves like a SNAKE and never stops while scrolling: row 1 goes left, row 2 right, row 3 left …
  // A hoxha that leaves one row (fully hidden at the edge) enters the next row, so the hoxhas hidden at the top
  // come down into view one after another. The 5 film rows stay as they were (same height, same look); the hoxhas
  // move on one layer above them with ONE css animation each (transform only, runs off the main thread).
  const wall = $('#heroWall');
  wall.innerHTML = '<div class="hw-row"><div class="hw-track hw-ph"><span class="hf"></span></div></div>'.repeat(5) + '<div class="hw-row hw-snake"></div>';
  heroFilm.d = { all, frame }; heroFilm.w = 0;
  // 11 Dec ("bllokon"): built after Kreu is on screen, not in the same task
  setTimeout(() => (window.requestIdleCallback || setTimeout)(snakeBuild, { timeout: 900 }), 60);
}
function snakeBuild() {
  const wall = $('#heroWall'), D = heroFilm.d; if (!wall || !D) return;
  const rows = [...wall.querySelectorAll('.hw-row:not(.hw-snake)')], R = rows.length, W = wall.clientWidth;
  if (!W || !rows.length) return;                                   // Kreu hidden right now: built when it shows (ResizeObserver)
  if (heroFilm.w === W && wall.querySelector('.hw-it')) return; heroFilm.w = W;
  const ph = rows[0].querySelector('.hf'), w = ph.offsetWidth, h = ph.offsetHeight, s = w + 10;
  const Lr = W + s, S = Math.max(D.all.length, Math.ceil(R * Lr / s)), L = S * s, T = L / 15;   // 15 px per second
  // where each row sits, measured from the middle of the wall (rows are centred, so this never changes with the height)
  const mid = wall.clientHeight / 2, ys = rows.map(r => Math.round(r.offsetTop + (r.offsetHeight - h) / 2 - mid));
  // which hoxha in which place of the snake: the first ones the user sees stay where they were (2nd and 4th row)
  const slot = new Array(S).fill(null), mj = i => Math.floor((i * Lr + Lr / 2) / s);
  const put = (i, ks) => ks.forEach((k, n) => { const j = mj(i) - 1 + n; if (D.all.includes(k) && j < S && !slot[j]) slot[j] = k; });
  put(1, ['bekir', 'sadullah']); put(3, ['jusuf', 'sabahudin', 'kujtim']);
  const used = new Set(slot.filter(Boolean)); let q = D.all.filter(k => !used.has(k)), qi = 0;
  for (let j = 0; j < S; j++) if (!slot[j]) { if (qi >= q.length) { q = D.all.slice(); qi = (j * 7) % q.length; q = q.slice(qi).concat(q.slice(0, qi)); qi = 0; } slot[j] = q[qi++]; }
  // place on the snake at distance u (px): even rows go right → left, odd rows left → right, then the waiting line (hidden)
  const at = u => { const i = Math.floor(u / Lr); if (i >= R) return [-3 * s, ys[R - 1]]; const d = u - i * Lr; return [i % 2 ? d - s : W - d, ys[i]]; };
  const pc = u => (100 * u / L).toFixed(4), tf = ([x, y]) => `transform:translate3d(${Math.round(x)}px,${y}px,0)`;
  let kf = '';
  for (let i = 0; i < R && i * Lr < L; i++) {
    const a = i * Lr, b = Math.min(L, (i + 1) * Lr) - 0.01;
    kf += `${pc(a)}%{${tf(at(a))}}${pc(b)}%{${tf(at(b))}}`;
  }
  if (R * Lr < L) kf += `${pc(R * Lr)}%{${tf(at(R * Lr))}}100%{${tf(at(R * Lr))}}`;
  let st = document.getElementById('hwSnakeKf'); if (!st) { st = document.createElement('style'); st.id = 'hwSnakeKf'; document.head.appendChild(st); }
  st.textContent = `@keyframes hwsnake{${kf}}.hw-it{animation:hwsnake ${T.toFixed(1)}s linear infinite}`;
  wall.querySelector('.hw-snake').innerHTML = slot.map((k, j) => `<span class="hw-it" style="animation-delay:-${(j * s / L * T).toFixed(2)}s;${tf(at(j * s))}">${D.frame(k)}</span>`).join('');
  $$('#heroWall .hw-snake .torn').forEach((e, i) => torn(e, i + 11));
  requestAnimationFrame(() => fixTags(wall));
}
if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(snakeBuild.t); snakeBuild.t = setTimeout(snakeBuild, 120); }).observe(document.getElementById('heroWall'));

/* ---------- home ---------- */
function home() {
  const DY = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'], MO = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
  $('#heroTime').textContent = `${phase.l} · ${DY[now.getDay()]}, ${now.getDate()} ${MO[now.getMonth()]}`;
  const hd = $('#heroDhikr'); hd.querySelector('span').textContent = mode === 'm' ? 'Dhikri i mëngjesit' : 'Dhikri i mbrëmjes';
  hd.querySelector('svg').outerHTML = mode === 'm' ? ICON.sun : ICON.moon;
  const PRF = window.PROFILES || {}, nHox = new Set(V.groups.map(g => g.k).filter(k => !['quran', 'dua', 'komplet', 'others'].includes(k)).concat(Object.keys(PRF).filter(k => !PRF[k].dij))).size;   // 24 Dec: with all the profiles
  $('#heroStats').innerHTML = `<span><b>${C.H.length}</b>hadithe</span><span><b id="statDua">${nDua() || '—'}</b>lutje</span><span><b>${V.videos.length}</b>video</span><span><b>${nHox}</b>hoxhallarë</span>`;
  const d = dayNo(), hi = d % C.H.length, ai = (d * 7 + 3) % C.A.length, h = C.H[hi], a = C.A[ai];
  // user 12 Dec 2026: Hadithi = poster banner + white paper note, the whole text in ONE size (key words in the app colour), nothing repeated
  $('#tHadith').innerHTML = hkBan('Pejgamberi <span class="saw">ﷺ</span>', 'ka thënë', 'Hadithi', 'Hadithi i ditës') + `<div class="hk-note"><div class="note">
    <div class="nl">I Dërguari i Allahut <span class="saw">ﷺ</span> ${esc(h.in)}</div><div class="nd"></div><p class="nt">${h.t}</p>
    <div class="ns">${h.src.map(esc).join(' · ')} · ${esc(h.gr)}</div></div></div>
    <div class="row-actions hk-ra"><button class="act" data-copy="h${hi}">${ICON.copy}Kopjo</button><button class="act" data-share="h${hi}">${ICON.share}Shpërndaj</button><a class="act" href="#studio" data-poster="h${hi}">${ICON.img}Bëje foto</a></div>`;
  // Kur'ani: banner + ONE row "Ajeti i ditës" + the ayah (Arabic + meaning) as a paper note, OPEN at once (user 12 Dec: no tap needed)
  const aRef = (LANG === 'mk' ? 'Сура ' + mkSura(a.n) : 'Surja ' + a.s) + ' ' + a.v;
  $('#tAyah').innerHTML = hkBan('Ajeti', 'i ditës', "Kur'ani", aRef) + `<div class="hk-ay"><a class="hk-ayh" href="#kuran"><span class="ic">${ICON.book}</span><span class="t"><b>Ajeti</b> i ditës</span><span class="s">${esc(aRef)}</span><span class="go">→</span></a>
    <div class="hk-note"><div class="note"><div class="nar qcf">${qcfHTML(a.q, a.n + ':' + a.v)}</div><div class="nd"></div><div class="nt">${ayahText(a)}</div><div class="ns">${esc(aRef)}</div></div></div>
    <div class="row-actions hk-ra"><a class="act" href="#studio" data-poster="a${ai}">${ICON.img}Bëje foto</a><a class="act" href="#kuran">Më shumë ajete →</a></div></div>`;
  const bh = $('#v-kreu [data-b="hox"]'), bt = $('#v-kreu [data-b="tp"]');
  if (bh && !bh.firstChild) bh.innerHTML = hkBan('Njihu me', 'hoxhallarët', 'Hoxhallarët', nHox + (LANG === 'mk' ? ' оџи' : ' hoxhallarë'));
  if (bt && !bt.firstChild) bt.innerHTML = hkBan('Sipas', 'temave', 'Ligjëratat', 'Zgjidh një temë');
  homeDhikrTile(); heroFilm(); heroNext();
  $('#homeTopics').innerHTML = V.topics.filter(t => t.c).map(t => `<a class="tp" href="#video-${t.k}">${ticon(t.k)}<b>${esc(t.n)}</b><small>${t.c} video</small></a>`).join('');
  // user 4 Dec (speed): the carousel is far down the Kreu, so it is built only when the finger comes near it (was ~40% of the start-up work)
  const hc = $('#hoxCar');
  if (hc && !hc.dataset.b && window.IntersectionObserver) { if (!hc.dataset.lz) { hc.dataset.lz = 1; const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); hoxCarousel(); } }, { rootMargin: '900px 0px' }); io.observe(hc); } }
  else hoxCarousel();
}
function hoxList() {
  const PAL = [['#5c310d', '#2b1605'], ['#1d3b6e', '#0b1730'], ['#6b3b1d', '#2a160a'], ['#4a2a6b', '#1c0f2e'], ['#683b0c', '#2d1a05'], ['#6b1d3b', '#2c0a18']];
  const imgs = new Set(window.HOXIMG || []);
  // the user's order (1 Dec 2026): these first, then the rest by photo + number of videos
  const FIRST = window.HOXORD, ord = k => { const i = FIRST.indexOf(k); return i < 0 ? 99 : i; };
  const gs = V.groups.filter(g => (g.pl || (window.PROFILES || {})[g.k]) && !['quran', 'dua', 'komplet', 'others'].includes(g.k)).sort((a, b) => (ord(a.k) - ord(b.k)) || (imgs.has(b.k) - imgs.has(a.k)) || b.c - a.c);
  const extra = V.groups.filter(g => g.pl && ['quran', 'dua', 'komplet', 'others'].includes(g.k));
  const frame = (g, i) => {
    const PF = (window.PROFILES || {})[g.k] || (window.HOXLOOK || {})[g.k], has = imgs.has(g.k) || !!PF, [h1, h2] = PAL[i % PAL.length], nm = g.n.replace(/^Hoxhë\s+/, '');
    const size = g.c >= 100 ? 'big' : g.c >= 20 ? 'mid' : 'sm';
    const ini = nm.replace(/^(Dr\.|Hfz\.)\s+/, '').split(/\s+/).map(w => w[0]).join('').slice(0, 2);
    const isP = !!(window.PROFILES || {})[g.k], href = isP ? `href="#hoxha-${g.k}"` : `href="https://www.youtube.com/playlist?list=${encodeURIComponent(g.pl)}" target="_blank" rel="noopener"`;
    // face too high for the name on top: name goes to the bottom (no title there) or the photo is lowered (title at the bottom)
    const ft = (window.FACETOP || {})[g.k], low = ft && 0.2 + 0.8 * ft.t < 0.25, down = low && !PF.t1, imH = low && PF.t1 ? Math.min(80, 75 / (1 - ft.t)).toFixed(1) + '%' : '';
    if (PF) return `<a class="fr ${size} pfh${down ? ' tagdown' : ''}" style="--p1:${PF.col[0]};--p2:${PF.col[1]};--p3:${PF.col[2]}" ${href}><span class="pc-hero"><span class="pc-pn l"></span><span class="pc-pn r"></span><span class="pc-pn m"></span><span class="pc-glow"></span>
      <img loading="lazy" src="${esc(PF.img)}" alt="${esc(g.n)}"${imH ? ` style="height:${imH}"` : ''}><span class="pc-tag torn" style="font-size:${Math.min(8.6, 160 / (PF.tag || 'Hoxhë ' + nm).length).toFixed(2)}cqw">${esc(PF.tag || 'Hoxhë ' + nm)}</span>${PF.t1 ? `<span class="pc-title"><span class="t1 torn">${esc(PF.t1)}</span><span class="t2">${esc(PF.t2)}</span></span>` : ''}</span>
      <span class="fr-bar">${isP ? 'Profili · ' + g.c + ' video →' : g.c + ' video ↗'}</span></a>`;
    return `<a class="fr ${size}${has ? '' : ' noimg'}" style="--h1:${h1};--h2:${h2}" ${href}>${has ? `<img loading="lazy" src="img/hox/${g.k}.webp?v=22" alt="${esc(g.n)}">` : `<span class="ini">${esc(ini)}</span>`}<span class="hn"><small>Hoxhë</small><b>${esc(nm)}</b><i>${g.c} video ↗</i></span></a>`;
  };
  const half = Math.ceil(gs.length / 2);
  const strip = (list, off, cls) => `<div class="hstrip ${cls}"><div class="hstrip-in">${list.map((g, i) => frame(g, i + off)).join('')}</div></div>`;
  return strip(gs.slice(0, half), 0, 'a') + strip(gs.slice(half), half, 'b') +
    `<div class="hox" style="margin-top:18px">` + extra.map(g => `<a class="hx" href="https://www.youtube.com/playlist?list=${encodeURIComponent(g.pl)}" target="_blank" rel="noopener"><span class="av">${g.k === 'quran' || g.k === 'komplet' ? 'ق' : g.k === 'dua' ? 'د' : '+'}</span><span><b>${esc(g.n)}</b><small>${g.c ? g.c + ' video ↗' : 'Lista ↗'}</small></span></a>`).join('') + `</div>`;
}
const ICON_BED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/></svg>';
function homeDhikrTile() {
  // user 12 Dec 2026: "Dhikret e ditës" = poster banner + three big cards (morning, evening, before sleep); icon in its own row, never over the name
  const one = m => { const items = dItems(m), st = dState(m), done = items.filter(x => (st[x.id] || 0) >= x.x).length;
    const ic = m === 's' ? ICON_BED : m === 'm' ? ICON.sun : ICON.moon, sub = m === 's' ? 'para gjumit' : m === 'm' ? 'i mëngjesit' : 'i mbrëmjes';
    return `<button class="hk-c${m === mode ? ' now' : ''}" type="button" data-dm="${m}"><span class="hk-top"><span class="ic">${ic}</span><span class="ar">→</span></span>
      <span class="tx"><b>Dhikri</b><span class="l">${sub}</span><small>${done === items.length ? 'u krye sot ✓' : done + ' / ' + items.length}</small></span></button>`; };
  $('#tDhikr').innerHTML = hkBan('Lexo', 'çdo ditë', 'Dhikri', 'Mëngjes · Mbrëmje · Gjumë') + `<div class="hk-dh">${one('m')}${one('e')}${one('s')}</div>`;
}
// poster banner (user ref 12 Dec: white paper, dark curved band with a glow + thin arcs in the app colour, big white word with halftone, serif + script above)
function hkBan(k, em, w, sub, idx) {
  const g = 'hkg' + w.replace(/[^a-z]/gi, '') + (idx || '');
  return `<div class="bn" role="presentation"><svg class="band" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>
  <radialGradient id="${g}" cx="50%" cy="22%" r="55%"><stop offset="0" style="stop-color:var(--sun)" stop-opacity=".75"/><stop offset=".45" stop-color="#3a2410" stop-opacity=".5"/><stop offset="1" stop-color="#141110" stop-opacity="0"/></radialGradient>
  <linearGradient id="${g}b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c1815"/><stop offset="1" stop-color="#0d0b0a"/></linearGradient></defs>
  <path d="M0 26 C30 8 70 4 100 14 L100 80 C70 66 30 66 0 80 Z" fill="url(#${g}b)"/><path d="M0 26 C30 8 70 4 100 14 L100 80 C70 66 30 66 0 80 Z" fill="url(#${g})"/>
  <path d="M8 21 C35 6 66 3 92 9" fill="none" style="stroke:var(--sun)" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M10 81 C36 70 64 70 90 79" fill="none" style="stroke:var(--sun)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>
  <div class="in"><div class="k"><span>${k}</span><em>${em}</em></div><h2 class="w">${w}</h2>
  <svg class="sw" viewBox="0 0 300 22" aria-hidden="true"><path d="M6 15 C90 6 200 4 294 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 19 C120 13 200 12 270 14" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg></div>
  <div class="s">${esc(sub)}</div></div>`;
}
$('#tDhikr').addEventListener('click', e => {
  const b = e.target.closest('[data-dm]'); if (!b) return;
  dMode = b.dataset.dm; location.hash = '#dhikri';
  setTimeout(() => { dhikr(); $('#dhGo').click(); }, 350);
});
function homeCountTile() {
  if (!$('#tCount')) return;   // user 12 Dec: not on Kreu any more (Numëruesi is in the menu)
  const t = store.get('cnt-' + today(), 0);
  $('#tCount').innerHTML = `<span class="eyebrow">Numëruesi</span>
    <div style="display:flex;align-items:end;gap:14px;flex-wrap:wrap"><span style="font:800 64px/1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums">${t}</span><span style="color:var(--muted);font-weight:600;padding-bottom:8px">herë dhikër sot me numëruesin</span></div>
    <div class="phrases" style="justify-content:flex-start">${PHR.slice(0, 4).map((p, i) => `<a class="fchip" href="#numeruesi" data-ph="${i}">${esc(p.l)}</a>`).join('')}</div>`;
}

/* ---------- dhikr (1 Dec 2026, user rules 2+4): morning/evening adhkar copied verbatim from Mburoja e Muslimanit,
   category "DHIKRI I MËNGJESIT DHE I MBRËMJES"; cards in a numbered grid, each opens to Arabic + Latin + Albanian + source + counter ---------- */
const NUMW = [[/njëqind herë/i, 100], [/dhjetë herë/i, 10], [/shtatë herë/i, 7], [/katër herë/i, 4], [/(tri|tre) herë/i, 3], [/\b3x\b/i, 3]];
const MBD = (() => { const c = (window.MBUROJA || [])[26]; if (!c) return [];
  return c.p.map(p0 => { const F = (window.MB_FULL || {})[p0.id], p = F ? Object.assign({}, p0, F) : p0;
    const x = (NUMW.find(([re]) => re.test(p.sq) || re.test(p.ti)) || [0, 1])[1];
    const w = /\([^()]*kur (të )?gdhihemi\)/i.test(p.sq) ? 'm' : /\([^()]*kur ngrysemi\)/i.test(p.sq) ? 'e' : /në ditë\)/i.test(p.sq) ? 'd' : 'me';
    const nm = (p.ti.match(/\(([^)]+)\)/) || [])[1];
    // title = the dua's own name when mburoja gives one (Ajetul Kursij…), else the opening words of the Albanian meaning (short, never the whole text)
    // user 1 Dec: nothing cut in half: title = the dua's name, or its whole Latin text when short, else mburoja's own "Lutja Nr. X";
    // the card text = complete opening sentences of the Albanian meaning (never cut mid-sentence)
    const grp = (p.sq.match(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g) || []).map(g => g.slice(1, -1)).sort((a, b) => b.length - a.length)[0] || p.sq;
    const sents = grp.replace(/^[(\s]+/, '').match(/[^.!?]+[.!?]+\)?|[^.!?]+$/g) || [p.sq]; let lead = '';
    for (const t of sents) { lead += t; if (lead.length >= 45) break; }
    const ttl = nm ? nm.replace(/\s*\d+x$/, '') : p.tr.length <= 80 ? p.tr.replace(/[.!\s]+$/, '') : p.ti;
    return { id: p.id, no: p.ti.replace(/\s*\(.*$/, ''), ti: ttl, lead: (l => l.charAt(0).toUpperCase() + l.slice(1))(lead.trim().replace(/[)\s]+$/, '')), ar: p.ar, tr: p.tr, sq: p.sq, src: p.src, x, w };
  }); })();
const SAW = /\s*\((?:lavdërimi dhe paqja e allahut qofshin me të|paqja dhe bekimet e allahut qofshin mbi të!?|lavdërimi dhe paqja qoftë për të|lavdërimi dhe paqja qofshin për të|s\.a\.u\.s\.?)\)/gi;
// user 2 Dec: never show "u gdhimë / gdhihet …": the simple word "u zgjuam / zgjohet" everywhere (display only)
window.HX.noGdh = s => String(s).replace(/kur gdhin\b/g, 'në mëngjes').replace(/në të gdhirë/g, 'në mëngjes').replace(/në të ngrysur/g, 'në mbrëmje').replace(/derisa të gdhi(het|jë)/g, 'deri në mëngjes').replace(/\b([Uu]) gdhimë/g, '$1 zgjuam').replace(/\bu gdhiva/g, 'u zgjova').replace(/(jam|është|të) gdhirë/g, '$1 zgjuar')
  .replace(/\b(kur|të) gdhihemi/gi, (m, a) => a + ' zgjohemi').replace(/\b(kur|të) gdhihet/g, '$1 zgjohet').replace(/\b(kur|të) gdhi(jë|në)/g, '$1 zgjohet')
  .replace(/([Uu]) ngrysëm/g, (m, u) => u === 'U' ? 'Na erdhi mbrëmja' : 'na erdhi mbrëmja').replace(/[Uu]në u ngrysa/g, 'Mua më erdhi mbrëmja').replace(/u ngrysa/g, 'më erdhi mbrëmja')
  .replace(/unë jam ngrysur/g, 'unë e kam në mbrëmje').replace(/është ngrysur/g, 'e ka në mbrëmje').replace(/jam ngrysur/g, 'e kam në mbrëmje')
  .replace(/(kur të|kur) ngrysemi/gi, 'në mbrëmje').replace(/derisa të ngryset/g, 'deri në mbrëmje').replace(/(kur të|kur) ngryset/g, 'në mbrëmje');
// user 4 Dec: burimet me fjalë, jo me pjerrëz: "4/2071" → "vëllimi 4, faqja 2071", "3/406-407" → "vëllimi 3, faqja 406-407",
// "fq.26" → "faqja 26", "7/1/495" → "vëllimi 7, pjesa 1, faqja 495". Ajetet [2:255] dhe "nr:" mbeten si janë. Kudo (dhikri, lutjet).
window.HX.vf = s => String(s).replace(/(\d+)\/(\d+)\/(\d+(?:-\d+)?)/g, 'vëllimi $1, pjesa $2, faqja $3')
  .replace(/(\d+)\/(\d+(?:-\d+)?)/g, 'vëllimi $1, faqja $2').replace(/\bfq\.\s*(\d+(?:-\d+)?)/g, 'faqja $1');
const TS =s => esc(window.HX.noGdh(s)).replace(SAW, ' <span class="saw">ﷺ</span>');
// user 3 Dec: the MORNING dhikr = his reference app: its order and its words letter by letter (data/dhikr_ref.js);
// entries without text keep mburoja's text; mburoja's other morning items follow in their own order
// user 3 Dec: MORNING and EVENING dhikr = his reference app: its order and its words letter by letter (data/dhikr_ref.js, m + e);
// entries without text keep mburoja's text (evening: mburoja's evening wording)
const REFX = {};
const refList = m => { if (m in REFX) return REFX[m]; const D = window.DH_REF || {}, R = D[m]; if (!R || !MBD.length) return (REFX[m] = null);
  const ids = new Set(R.map(e => e.id)), base = id => MBD.find(x => x.id === id);
  const head = R.map(e => { const b = base(e.id); if (!b && !e.tr) return null;
    return Object.assign({ w: m, x: 1, ti: '' }, b || {}, e, { ref: !!e.tr }); }).filter(Boolean);
  return (REFX[m] = D[m === 'm' ? 'end' : m === 's' ? 'send' : 'eend'] ? head : head.concat(MBD.filter(x => !ids.has(x.id) && (x.w === 'me' || x.w === m || x.w === 'd')))); };
// user 8 Dec: in Macedonian the dhikr comes from his book "Секојдневен зикр и дови" (data/mk_dua.js: morning, evening, before sleep)
const dItems = m => (LANG === 'mk' && window.DH_MK && window.DH_MK[m]) || refList(m) || MBD.filter(x => x.w === 'me' || x.w === m || x.w === 'd');
const dKey = m => 'dh2-' + today() + '-' + m;
const dState = m => store.get(dKey(m), {});
let dMode = mode;
// user 2 Dec: the adhkar follow one another DOWNWARDS (rolling): every dhikr is a full page in one long column; when its count
// is reached (or "U krye") the page rolls down to the next one by itself. Round counter + round "U krye", same size.
// evening: mburoja's evening wording; reference items (his app's text) take only the evening Arabic, unless they bring their own
const dGet = i => { const d0 = dItems(dMode)[i]; if (!d0) return null; const E = dMode === 'e' && (window.MB_EVE || {})[d0.id];
  if (!E) return d0;
  if (d0.ref) return E.ar && !(((window.DH_REF || {}).e || []).some(r => r.id === d0.id && r.ar)) ? Object.assign({}, d0, { ar: E.ar }) : d0;
  return Object.assign({}, d0, E, { lead: (E.sq.replace(/^[(\s]+/, '').match(/^[^.!?]+[.!?]/) || [E.sq])[0] }); };
const F_ = id => (window.MB_FULL || {})[id];
// text of one dua: surahs (Ihlas, Felek, Nas) each as its own block with the name in extra bold and space after it
window.HX.duaBody = (p, TSf, sqClean) => {
  const F = F_(p.id);
  if (F && F.parts) return (p.sq ? `<p class="sq">${TSf(sqClean(p.sq.split('\n\n')[0]))}</p>` : '') + F.parts.map(s => `<div class="sura-b"><h4 class="sura-h">${esc(s.n)}</h4>
      <p class="ar" lang="ar" dir="rtl">${esc(s.ar)}</p><p class="tr">${esc(s.tr)}</p><p class="sq">${esc(s.sq)}</p></div>`).join('');
  return `<p class="ar" lang="ar" dir="rtl">${esc(p.ar)}</p><p class="tr">${esc(p.tr)}</p><p class="sq">${TSf(sqClean(p.sq))}</p>`;
};
const dClean = s => s.replace(/\s*\((Thuhet katër herë\. )?Kur (të )?ngrysemi, themi:[\s\S]*$/, '');
// user 2 Dec: Albanian in plain, simple words (data/dhikr_thjeshte.js); the full translation stays one tap away
function dBody(d) {
  if (d.ref && /^mk/.test(d.id)) { const B = t => TS(t).replace(/\n/g, '<br>');   // Macedonian book: intro, Arabic, transcription, meaning, surahs, note
    return `${d.pre ? `<p class="dz-note">${B(d.pre)}</p>` : ''}${d.ar ? `<p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p>` : ''}${d.tr ? `<p class="tr">${B(d.tr)}</p>` : ''}${d.sq ? `<p class="sq">${B(d.sq)}</p>` : ''}`
      + (d.parts || []).map(x => `<div class="sura-b"><h4 class="sura-h">${esc(x.n)}</h4><p class="ar" lang="ar" dir="rtl">${esc(x.ar)}</p><p class="sq">${esc(x.sq)}</p></div>`).join('')
      + `${d.note ? `<p class="dz-note">${B(d.note)}</p>` : ''}`; }
  if (d.ref) return `${d.ar ? `<p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p>` : ''}<p class="tr">${esc(d.tr)}</p>${d.sq ? `<p class="sq">${TS(d.sq)}</p>` : ''}${d.note ? `<p class="dz-note">${TS(d.note)}</p>` : ''}`;
  // user 11 Dec: Ihlas, Felek, Nas (Dhikri, page 2): no explaining text above the surahs ("s'ka nevojë"), only the three surahs
  if (F_(d.id) && F_(d.id).parts) return window.HX.duaBody(Object.assign({}, d, { sq: '' }), TS, x => x);
  const S = (window.DH_SIMPLE || {})[d.id], simple = S && (dMode === 'e' && S.e ? S.e : S.m);
  if (!simple) return window.HX.duaBody(d, TS, dClean);
  return `<p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p><p class="tr">${esc(d.tr)}</p><p class="sq sq-simple">${TS(simple)}</p>
    <details class="sq-full"><summary>Përkthimi i plotë</summary><p class="sq">${TS(dClean(d.sq))}</p></details>`;
}
function dhikr() {
  $('#segM').setAttribute('aria-pressed', dMode === 'm'); $('#segE').setAttribute('aria-pressed', dMode === 'e'); $('#segS').setAttribute('aria-pressed', dMode === 's');
  const W = dMode === 'm' ? 'MËNGJESIT' : dMode === 's' ? 'GJUMIT' : 'MBRËMJES';
  $('#dhTitle').textContent = W; $('#dhEcho').textContent = W; $('#v-dhikri .dw-k').textContent = dMode === 's' ? 'Dhikri para' : 'Dhikri i';
  $('#v-dhikri .dw-s').textContent = dMode === 's' ? 'Mburoja jote çdo natë, me latinisht dhe shqip.' : 'Mburoja jote çdo ditë, me arabisht, latinisht dhe shqip.';
  $('#v-dhikri').classList.toggle('eve', dMode !== 'm');
  const items = dItems(dMode), st = dState(dMode);
  $('#dl').innerHTML = `<div class="dkp-dots">${items.map((x, k) => `<i data-dj="${k}" class="${(st[x.id] || 0) >= x.x ? 'ok' : ''}"></i>`).join('')}</div>` +
    items.map((_, i) => { const d = dGet(i), n = st[d.id] || 0, left = Math.max(0, d.x - n), done = left === 0;
      // user 2 Dec: plain, light reading page (like his reference app): number, how many times, Latin light, Albanian bold, source small, wide ✓ button
      const named = !!d.ti && !/^Lutja Nr\./.test(d.ti);
      return `<article class="dk dz${done ? ' done' : ''}" data-i="${i}" id="dk${i}">
      <div class="dz-top"><span class="dz-no">Faqja ${i + 1}</span>${named ? `<span class="dz-name">${esc(d.ti)}</span>` : ''}${d.x > 1 ? `<span class="dz-x dz-xn">${d.x} herë</span>` : ''}</div>
      <div class="dz-body">${dBody(d)}</div>
      ${d.src ? `<p class="src dz-src">${TS(window.HX.vf(d.src))}</p>` : ''}
      <div class="dz-foot">
        <button class="dz-btn dz-sq rdone" data-ddone="${i}" aria-label="U krye"><b>${ICON.check.replace('<svg', '<svg width="22" height="22"')}</b><small>${done ? 'tjetri' : 'u krye'}</small></button>
        <button class="dz-btn dz-wide rtap" data-tap="${i}" ${done ? 'disabled' : ''} aria-label="Lexova, mbeten ${left}"><b class="num">${done || d.x === 1 ? '✓' : n + ' / ' + d.x}</b><small>${done ? 'u lexua' : d.x > 1 ? 'prek pas çdo leximi' : 'prek kur ta lexosh'}</small></button>
      </div>
    </article>`; }).join('');
  dProgress();
}
function dProgress() {
  const items = dItems(dMode), st = dState(dMode), done = items.filter(x => (st[x.id] || 0) >= x.x).length;
  $('#dhCount').textContent = `${done} / ${items.length}`; $('#dhBar').style.width = (items.length ? 100 * done / items.length : 0) + '%';
  $$('#dl .dkp-dots i').forEach((e, k) => e.classList.toggle('ok', (st[items[k].id] || 0) >= items[k].x));
}
const dScroll = i => { const el = document.getElementById('dk' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
function dFinish(i) {
  const d = dGet(i), st = dState(dMode); st[d.id] = d.x; store.set(dKey(dMode), st);
  const card = document.getElementById('dk' + i); if (card) { card.classList.add('done'); const b = card.querySelector('.rtap'); b.disabled = true; b.querySelector('.num').textContent = '✓'; b.querySelector('small').textContent = 'u lexua'; card.querySelector('.rdone small').textContent = 'tjetri'; }
  dProgress(); homeDhikrTile();
  if (i < dItems(dMode).length - 1) setTimeout(() => dScroll(i + 1), 450); else toast('Elhamdulilah, i përfundove të gjitha dhikret!');
}
$('#dl').addEventListener('click', e => {
  const j = e.target.closest('[data-dj]'); if (j) { dScroll(+j.dataset.dj); return; }
  const dn = e.target.closest('[data-ddone]');
  if (dn) { const i = +dn.dataset.ddone, d = dGet(i), st = dState(dMode); if ((st[d.id] || 0) >= d.x) dScroll(i + 1); else { navigator.vibrate && navigator.vibrate([20, 40, 30]); dFinish(i); } return; }
  const b = e.target.closest('[data-tap]'); if (!b) return;
  const i = +b.dataset.tap, d = dGet(i), st = dState(dMode);
  if ((st[d.id] || 0) >= d.x) return;
  st[d.id] = (st[d.id] || 0) + 1; store.set(dKey(dMode), st);
  const left = d.x - st[d.id];
  if (navigator.vibrate) navigator.vibrate(left <= 0 ? [20, 40, 30] : 12);
  if (left <= 0) dFinish(i);
  else { b.querySelector('.num').textContent = st[d.id] + ' / ' + d.x; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); dProgress(); homeDhikrTile(); }
});
$('#segM').onclick = () => { dMode = 'm'; dhikr(); };
$('#segE').onclick = () => { dMode = 'e'; dhikr(); };
$('#segS').onclick = () => { dMode = 's'; dhikr(); };
$('#dhReset').onclick = () => { store.set(dKey(dMode), {}); dhikr(); homeDhikrTile(); };
$('#dhGo').onclick = () => { const items = dItems(dMode), st = dState(dMode); const f = items.findIndex(x => (st[x.id] || 0) < x.x); dScroll(f < 0 ? 0 : f); };

/* ---------- counter (1 Dec 2026, user rule 3): pinned paper notes on a board, one per dhikr word,
   each shows how many times it was said TODAY; saved on the phone (localStorage), stays after leaving the app ---------- */
const PHR = [
  { l: 'Elhamdulilah', a: 'الْحَمْدُ لِلَّهِ' }, { l: 'Subhanallah', a: 'سُبْحَانَ اللَّهِ' }, { l: 'Allahu ekber', a: 'اللَّهُ أَكْبَرُ' },
  { l: 'La ilahe il-lallah', a: 'لَا إِلَهَ إِلَّا اللَّهُ' }, { l: 'Estagfirullah', a: 'أَسْتَغْفِرُ اللَّهَ' },
  { l: 'Subhanallahi ue bihamdihi', a: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ' }, { l: 'Salavat', a: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ' }
];
const PHI = ['<path d="M12 21s-7-4.6-7-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7 2.8C19 16.4 12 21 12 21z"/>',
  '<path d="M12 2.5 14.4 8l6 .5-4.6 3.9 1.4 5.9L12 15.2l-5.2 3.1 1.4-5.9L3.6 8.5l6-.5z"/>',
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  '<path d="M8 21v-6.5L5.5 10a1.6 1.6 0 0 1 2.7-1.6L10 11V5.5a1.5 1.5 0 0 1 3 0V11l1.8-2.6a1.6 1.6 0 0 1 2.7 1.6L15 14.5V21"/>'];
let cPh = store.get('cph', 0), cGoal = store.get('cgoal', 33), cN = store.get('cn', 0);
const cpKey = () => 'cp-' + today();
const cpGet = () => store.get(cpKey(), {});
// user 5 Dec: the counter is one BIG round button (no paper notes); the word is chosen in the chips above,
// the big number counts the round (33 / 100) with a ring, the chips show today's count for every word
const RC = 2 * Math.PI * 46;
function counter() {
  const st = cpGet(), tot = store.get('cnt-' + today(), 0);
  if (!PHR[cPh]) cPh = 0;
  $('#nbTotal').textContent = tot;
  $('#phr').innerHTML = PHR.map((p, i) => `<button class="fchip" data-ph="${i}" aria-pressed="${i === cPh}">${esc(p.l)}<small>${st[i] || 0}</small></button>`).join('');
  $$('[data-goal]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.goal === cGoal));
  tbPaint(st[cPh] || 0);
}
function tbPaint(n) {
  const p = PHR[cPh], big = cGoal ? (n % cGoal || (n ? cGoal : 0)) : n;
  $('#tbW').textContent = p.l; $('#tbA').textContent = p.a; $('#tbN').textContent = big;
  $('#tbBtn').setAttribute('aria-label', `${p.l}: ${n} herë sot. Prek për të numëruar`);
  const c = $(`#phr [data-ph="${cPh}"] small`); if (c) c.textContent = n;
  $('#nbTotal').textContent = store.get('cnt-' + today(), 0);
}
function tick(i) {
  const st = cpGet(); st[i] = (st[i] || 0) + 1; store.set(cpKey(), st);
  store.set('cnt-' + today(), store.get('cnt-' + today(), 0) + 1);
  if (cPh !== i) { cPh = i; store.set('cph', i); }
  const n = st[i];
  if (cGoal && n % cGoal === 0) { navigator.vibrate && navigator.vibrate([40, 60, 40]); toast(`${n} herë ${PHR[i].l}, elhamdulilah`); }
  else navigator.vibrate && navigator.vibrate(10);
  if ($('#tbN')) { tbPaint(n); const b = $('#tbBtn'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
}
function untick() {
  const st = cpGet(); if (!(st[cPh] > 0)) return;
  st[cPh]--; store.set(cpKey(), st); store.set('cnt-' + today(), Math.max(0, store.get('cnt-' + today(), 0) - 1)); tbPaint(st[cPh]);
}
function paintDial() { counter(); }
$('#phr').onclick = e => { const b = e.target.closest('[data-ph]'); if (b) { cPh = +b.dataset.ph; store.set('cph', cPh); counter(); } };
$('#tbBtn').onclick = () => tick(cPh);
$('#tbUndo').onclick = untick;
document.addEventListener('keydown', e => { if (e.code === 'Space' && cur === 'numeruesi' && e.target === document.body) { e.preventDefault(); tick(cPh); } });
$$('[data-goal]').forEach(b => b.onclick = () => { cGoal = +b.dataset.goal; store.set('cgoal', cGoal); counter(); });
let cResetArm = 0;
$('#cReset').onclick = () => { if (Date.now() - cResetArm > 3000) { cResetArm = Date.now(); toast('Prek prapë "Zero sot" për t’i fshirë numrat e sotëm'); return; } cResetArm = 0; store.set(cpKey(), {}); store.set('cnt-' + today(), 0); counter(); homeCountTile(); };
$('#tCount') && $('#tCount').addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) { cPh = +b.dataset.ph; store.set('cph', cPh); } });

/* ---------- videos ---------- */

const G = Object.fromEntries(V.groups.map(g => [g.k, g]));
const vIdx = V.videos.map(v => norm(v.t + ' ' + (G[v.g] ? G[v.g].n : '')));
let vTp = '', vHx = '', vQ = '', vShown = 36;
const fmt = s => { s = +s || 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
function vFiltered() {
  const nq = norm(vQ.trim()).split(/\s+/).filter(Boolean);
  const l = V.videos.filter((v, i) => (!vTp || v.tp.includes(vTp)) && (!vHx || v.g === vHx) && nq.every(w => vIdx[i].includes(w)));
  // user 5 Dec: with "Të gjithë hoxhallarët" the first videos are the newest one of each hoxha in the order
  // Bekir Halimi, Sadullah, Omer, Zekerija … (HOXORD), then all the others by date as before
  // user 5 Dec (later): "Të gjithë hoxhallarët" = ONE video of each hoxha (not all of Jusuf's to the end);
  // with a topic chosen the hoxhas take turns (1 of each, then the next of each …)
  if (!vHx && !nq.length) {
    const by = {}; l.forEach(v => (by[v.g] = by[v.g] || []).push(v));
    const ks = Object.keys(by).sort((a, b) => ((HOXORD.indexOf(a) + 1 || 99) - (HOXORD.indexOf(b) + 1 || 99)) || ((G[b] || {}).c || 0) - ((G[a] || {}).c || 0));
    if (!vTp) return ks.map(k => by[k][0]);
    const out = []; for (let r = 0; out.length < l.length; r++) ks.forEach(k => { if (by[k][r]) out.push(by[k][r]); });
    return out;
  }
  return l;
}
function videoCard(v) {
  const g = G[v.g];
  return `<button class="v" data-vid="${v.id}" data-s="${v.s}"><span class="th"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" onerror="this.remove()"><span class="dur">${fmt(v.d)}</span><span class="play"><span>${ICON.play}</span></span></span>
    <span class="vt">${esc(v.t)}</span><span class="vh">${esc(g ? g.n : '')}</span></button>`;
}
function videos() {
  $('#vtf').innerHTML = `<button class="fchip" data-vtp="" aria-pressed="${!vTp}">Të gjitha temat</button>` + V.topics.filter(t => t.c).map(t => `<button class="fchip" data-vtp="${t.k}" aria-pressed="${vTp === t.k}">${esc(t.n)}<small>${t.c}</small></button>`).join('');
  $('#vhf').innerHTML = `<button class="fchip" data-vhx="" aria-pressed="${!vHx}">Të gjithë hoxhallarët</button>` + V.groups.filter(g => g.c).sort((a, b) => ((HOXORD.indexOf(a.k) + 1 || 99) - (HOXORD.indexOf(b.k) + 1 || 99)) || b.c - a.c).map(g => `<button class="fchip" data-vhx="${g.k}" aria-pressed="${vHx === g.k}">${esc(g.n.replace(/^Hoxhë\s+/, ''))}<small>${g.c}</small></button>`).join('');
  vRender();
}
function vRender() {
  const list = vFiltered();
  $('#vCount').textContent = `${list.length} video`;
  $('#vl').innerHTML = list.slice(0, vShown).map(videoCard).join('') || '<p class="empty">Nuk u gjet asnjë video.</p>';
  $('#vMore').hidden = list.length <= vShown;
}
// user 5 Dec: a hoxha must never show "0 video" -> picking a hoxha clears the topic; a topic this hoxha has nothing on goes back to all hoxhas
const vPress = () => { $$('[data-vtp]').forEach(x => x.setAttribute('aria-pressed', x.dataset.vtp === vTp)); $$('[data-vhx]').forEach(x => x.setAttribute('aria-pressed', x.dataset.vhx === vHx)); };
$('#vtf').onclick = e => { const b = e.target.closest('[data-vtp]'); if (!b) return; vTp = b.dataset.vtp; vShown = 36; if (vHx && vTp && !V.videos.some(v => v.g === vHx && v.tp.includes(vTp))) vHx = ''; vPress(); vRender(); };
$('#vhf').onclick = e => { const b = e.target.closest('[data-vhx]'); if (!b) return; vHx = b.dataset.vhx; vShown = 36; if (vHx) vTp = ''; vPress(); vRender(); };
$('#vq').oninput = e => { vQ = e.target.value; vShown = 36; vRender(); };
$('#vMore').onclick = () => { vShown += 36; vRender(); };
function openVideo(id, short, title) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal-box${short ? ' short' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title || 'Video')}"><div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" title="${esc(title || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div class="mb"><b>${esc(title || '')}</b><a class="btn btn-line" style="color:#eeebe8;border-color:rgba(217,193,170,.2)" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${ICON.yt}Hape në YouTube</a><button class="btn btn-sun" id="mClose">Mbylle</button></div></div>`;
  m.hidden = false; $('#mClose').focus();
}
const closeModal = () => { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vid]'); if (b && !navigator.onLine) { toast('Ligjëratat hapen me internet. Kur\'ani, hadithet dhe dhikri punojnë edhe pa internet.'); return; }
  if (b) { const v = V.videos.find(x => x.id === b.dataset.vid); openVideo(b.dataset.vid, b.dataset.s === '1', v ? v.t : b.dataset.title); return; }
  if (e.target.id === 'mClose' || e.target.id === 'modal') closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
window.HX.openVideo = openVideo;

/* ---------- quotes (pre-made posters) ---------- */
function quotes(el, n) {
  if (!Q.length) { el.innerHTML = '<p class="empty">Së shpejti.</p>'; return; }
  el.innerHTML = Q.slice(0, n || Q.length).map((q, i) => `<figure class="qp">
      <img loading="lazy" src="${q.img}" alt="${esc(q.hoxha)}: ${esc(q.q)}" width="1080" height="1350">
      <figcaption><span>${esc(q.hoxha)}</span><span class="qa">${q.vid ? `<button class="act" data-vid="${q.vid}" data-s="${q.s || 0}" data-title="${esc(q.title || q.hoxha)}">${ICON.play.replace('width="22" height="22"', 'width="15" height="15"')}Shiko videon</button>` : ''}<a class="act" href="${q.img}" download>${ICON.img}Shkarko</a></span></figcaption></figure>`).join('');
}

/* ---------- global search ---------- */
$('#btnSearch').onclick = () => {
  const m = $('#modal');
  m.innerHTML = `<div class="sbox" role="dialog" aria-modal="true" aria-label="Kërko"><input id="gs" type="search" placeholder="Kërko hadith, ajet ose video" autocomplete="off"><div class="sres" id="gsr"></div><button class="btn btn-line" id="mClose" style="color:#eeebe8;justify-self:end">Mbylle</button></div>`;
  m.hidden = false; const inp = $('#gs'); inp.focus();
  inp.oninput = () => {
    const w = norm(inp.value.trim()).split(/\s+/).filter(Boolean); if (!w.length) { $('#gsr').innerHTML = ''; return; }
    const hit = s => w.every(x => norm(s).includes(x));
    const r = [];
    C.H.forEach((h, i) => hit(plain(h.t) + ' ' + h.src.join(' ')) && r.push(`<a class="sitem" href="#hadithe" data-gs="h"><span class="k">Hadith</span><span>${esc(plain(h.t).slice(0, 150))} <small style="color:var(--muted)">${esc(h.src[0])}</small></span></a>`));
    C.A.forEach((a, i) => hit(plain(a.t) + ' ' + a.s) && r.push(`<a class="sitem" href="#kuran"><span class="k">Ajet</span><span>${esc(plain(a.t).slice(0, 150))} <small style="color:var(--muted)">${esc(a.s)} ${esc(a.v)}</small></span></a>`));
    V.videos.forEach((v, i) => vIdx[i] && w.every(x => vIdx[i].includes(x)) && r.push(`<button class="sitem" data-vid="${v.id}" data-s="${v.s}"><span class="k">Video</span><span>${esc(v.t)}</span></button>`));
    $('#gsr').innerHTML = r.slice(0, 60).join('') || '<p class="empty" style="padding:12px">Asgjë.</p>';
  };
  $('#gsr').onclick = e => { const a = e.target.closest('a.sitem'); if (a) { closeModal(); if (a.dataset.gs === 'h') $('#hq').value = inp.value; else $('#aq').value = inp.value; setTimeout(() => { ($('#hq').value ? $('#hq') : $('#aq')).dispatchEvent(new Event('input')); }, 30); } };
};


/* next prayer pill on the Kreu paper (data from namazi.js) */
// user 5 Dec: the time left to the next prayer, with seconds, on Kreu (paints only while Kreu is on screen)
let npAt = 0;
function npPaint() {
  const c = document.getElementById('npC'); if (!c || !npAt) return;
  let s = Math.floor((npAt - Date.now()) / 1000);
  if (s < 0) { npAt = 0; window.HX.homeTimes && window.HX.homeTimes(); return; }   // the prayer came in: show the next one
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s %= 60;
  const t = (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  if (c.textContent !== t) c.textContent = t;
}
window.HX.npSet = t => { npAt = t; npPaint(); };
setInterval(() => { if (!document.hidden && cur === 'kreu') npPaint(); }, 1000);
function heroNext() {
  // runs once every script has loaded (namazi.js comes after this file): on fast phones a fixed 80 ms was too early
  // and the prayer-times strip on Kreu stayed hidden (Android 13-15, 30 Nov)
  const live = async () => { try { window.HX.homeTimes && await window.HX.homeTimes(); } catch (e) {}   // times first (user 5 Dec: they came 2 s late)
    try { const n = window.HX.nextPrayer && await window.HX.nextPrayer(); const el = $('#heroNext'); if (n && el) {
    el.innerHTML = `<span>${esc(n.name)} · ${esc(n.place)}</span><b>${esc(n.time)}</b>`; el.hidden = false; } } catch (e) {}
    const sd = document.getElementById('statDua'); if (sd && window.DUAS) sd.textContent = nDua(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(live, 0)); else setTimeout(live, 0);
}

/* ---------- hoxha profile (#hoxha-KEY): thumbnail-style hero + identity + one-click lectures ---------- */
function torn(el, k) {   // jagged torn-paper edge (fixed per element, no random flicker)
  const r = n => Math.abs((Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1), pts = [];
  for (let x = 0; x <= 100; x += 4) pts.push(`${x}% ${r(x) * 7}%`);
  for (let y = 0; y <= 100; y += 10) pts.push(`${100 - r(y + 3) * 2}% ${y}%`);
  for (let x = 100; x >= 0; x -= 4) pts.push(`${x}% ${100 - r(x + 7) * 7}%`);
  for (let y = 100; y >= 0; y -= 10) pts.push(`${r(y + 9) * 2}% ${y}%`);
  el.style.clipPath = `polygon(${pts.join(',')})`;
}
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
function hoxhaPage(k) {
  const P = (window.PROFILES || {})[k], el = $('#hoxhaPage');
  const g = V.groups.find(x => x.k === k);
  if (!P) { el.innerHTML = `<div class="wrap"><div class="page-head"><h1>Hoxhallarët</h1><p>Ky profil nuk është gati ende.</p></div><a class="btn btn-line" href="#kreu">← Kreu</a></div>`; return; }
  const n = g ? g.c : 0, [c1, c2, c3] = P.col;
  const sec = s => `<div class="pf-sec"><h2>${esc(s.h)}</h2>${(s.p || []).map(t => `<p>${esc(t)}</p>`).join('')}${s.ul ? `<ul>${s.ul.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${(s.p2 || []).map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
  el.innerHTML = `<div class="pf" style="--p1:${c1};--p2:${c2};--p3:${c3}">
    <div class="pf-hero"><div class="pf-pn l"></div><div class="pf-pn r"></div><div class="pf-pn m"></div><div class="pf-glow"></div><div class="pf-sweep"></div>
      <img class="pf-person" src="${esc(P.img)}" alt="${P.pre || 'Hoxhë'} ${esc(P.name)}">
      <div class="pf-tag torn">${esc(P.tag)}</div>
      <div class="pf-title"><span class="t1 torn">${esc(P.t1)}</span><span class="t2">${esc(P.t2)}</span></div><div class="pf-grain"></div></div>
    <div class="wrap pf-body">
      <a class="pf-back" href="#kreu">← Kreu</a>
      <div class="pf-who"><small>${P.pre || 'Hoxhë'}</small><h1>${esc(P.name)}</h1><p>${esc(P.sub)}</p></div>
      <div class="pf-acts">
        ${n ? `<a class="btn btn-sun" href="#video-hx-${k}">${PLAY}Ligjëratat <em>${n}</em></a>` : ''}
        ${g && g.pl ? `<a class="btn btn-line" href="https://www.youtube.com/playlist?list=${encodeURIComponent(g.pl)}" target="_blank" rel="noopener">${ICON.yt}Në YouTube ↗</a>` : ''}
      </div>
      <div class="pf-facts">${P.facts.map(([a, b]) => `<div class="pf-fact"><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div>
      ${P.sec.map(sec).join('')}
      ${n ? `<a class="btn btn-sun pf-all" href="#video-hx-${k}">${PLAY}Shiko të gjitha ligjëratat (${n})</a>` : ''}
    </div></div>`;
  $$('#hoxhaPage .torn').forEach(torn);
}

/* Kreu: one card per hoxha profile (B&W photo on his own colour, name, who he is) -> #hoxha-KEY */
function homeProfiles() {
  const el = $('#homeProfiles'), P = window.PROFILES || {}; if (!el) return;
  const FIRST = window.HOXORD;
  const keys = Object.keys(P).sort((a, b) => ((FIRST.indexOf(a) + 1 || 99) - (FIRST.indexOf(b) + 1 || 99)));
  el.innerHTML = keys.map(k => { const p = P[k], g = V.groups.find(x => x.k === k);
    return `<a class="pcard" href="#hoxha-${k}" style="--p1:${p.col[0]};--p2:${p.col[1]};--p3:${p.col[2]}"><span class="pc-hero"><span class="pc-pn l"></span><span class="pc-pn r"></span><span class="pc-pn m"></span><span class="pc-glow"></span>
      <img loading="lazy" src="${esc(p.img)}" alt="Hoxhë ${esc(p.name)}"><span class="pc-tag torn">${esc(p.tag)}</span><span class="pc-title"><span class="t1 torn">${esc(p.t1)}</span><span class="t2">${esc(p.t2)}</span></span></span>
      <span class="pc-txt"><small>Hoxhë</small><b>${esc(p.name)}</b><i>${esc(p.sub)}</i><em>Profili${g && g.c ? ' · ' + g.c + ' video' : ''} →</em></span></a>`; }).join('');
  $$('#homeProfiles .torn').forEach(torn);
}

/* ---------- Hoxhallarët: ONE carousel (1 Dec 2026, user rules 6+7). Cover-flow that rolls by itself; the hoxha in the middle
   gets the brown glowing frame + a light beam from above and is clickable; all hoxhas very faint behind the design ---------- */
function hoxCarousel() {
  const el = $('#hoxCar'); if (!el || el.dataset.b) return; el.dataset.b = '1';
  const imgs = new Set(window.HOXIMG || []), P = window.PROFILES || {}, L = window.HOXLOOK || {};
  const FIRST = window.HOXORD, ord = k => { const i = FIRST.indexOf(k); return i < 0 ? 99 : i; };
  const gs = V.groups.filter(g => (g.pl || P[g.k]) && !['quran', 'dua', 'komplet', 'others'].includes(g.k) && (P[g.k] || L[g.k] || imgs.has(g.k)))
    .sort((a, b) => (ord(a.k) - ord(b.k)) || ((!!P[b.k]) - (!!P[a.k])) || b.c - a.c);
  // user 5 Dec: a hoxha with a profile but no video on our channel (Shefqet Krasniqi) is still in the carousel
  Object.keys(P).filter(k => !gs.some(g => g.k === k)).forEach(k => gs.push({ k, n: (P[k].pre || 'Hoxhë') + ' ' + P[k].name, pl: '', c: 0 }));
  const extra = V.groups.filter(g => g.pl && ['quran', 'dua', 'komplet', 'others'].includes(g.k));
  // user 24 Dec 2026: ~140 hoxhas -> first only empty cards; the inside is made when a card comes near the middle (light, never blocks)
  const card = (g, i, shell) => {
    const PF = P[g.k] || L[g.k], nm = (P[g.k] && P[g.k].name) || g.n.replace(/^Hoxhë\s+/, ''), tag = (PF && PF.tag) || 'Hoxhë ' + nm, isP = !!P[g.k];
    const href = isP ? `href="#hoxha-${g.k}"` : `href="https://www.youtube.com/playlist?list=${encodeURIComponent(g.pl)}" target="_blank" rel="noopener"`;
    // user 5 Dec (iPhone: empty cards + stutter with 45 full-size photos): medium photos (760 px) and only for the cards near the middle
    const img = PF ? String(PF.img).replace(/^img\/profil\//, 'img/profil/md/') : SM(`img/hox/${g.k}.webp?v=22`), ft = (window.FACETOP || {})[g.k], down = ft && 0.2 + 0.8 * ft.t < 0.25 && !(PF && PF.t1);
    if (shell) return `<a class="cf${down ? ' tagdown' : ''}" data-cf="${i}" ${href} aria-label="${esc(g.n)}"></a>`;
    return `<span class="cf-fr"><span class="pc-hero brown" data-k="${g.k}"><span class="pc-pn l"></span><span class="pc-pn r"></span><span class="pc-pn m"></span><span class="pc-glow"></span>
      <img decoding="async" data-src="${esc(img)}" alt=""><span class="pc-tag torn" style="font-size:${Math.min(8.6, (LANG === 'mk' ? 128 : 160) / tag.length).toFixed(2)}cqw">${esc(tag)}</span>${PF && PF.t1 ? `<span class="pc-title"><span class="t1 torn">${esc(PF.t1)}</span><span class="t2">${esc(PF.t2)}</span></span>` : ''}</span></span>
      <span class="cf-cap"><b>${esc(nm)}</b><small>${g.c ? `${isP ? 'Profili · ' : ''}${g.c} video ${isP ? '→' : '↗'}` : 'Profili →'}</small></span>`;
  };
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;   // phones hide .cf-bg anyway -> don't download 45 photos for it
  el.innerHTML = `<div class="cf-bg" aria-hidden="true">${(fine ? gs.slice(0, 45) : []).map(g => `<img loading="lazy" decoding="async" src="${esc(SM((P[g.k] || L[g.k] || {}).img || 'img/hox/' + g.k + '.webp?v=22'))}" alt="">`).join('')}</div>
    <span class="cf-echo t" aria-hidden="true">HOXHALLARËT</span><span class="cf-echo b" aria-hidden="true">TANË</span>
    <div class="cf-stage"><i class="cf-beam" aria-hidden="true"></i><div class="cf-track">${gs.map((g, i) => card(g, i, true)).join('')}</div></div>
    <div class="cf-nav"><button class="cf-btn" data-cfm="-1" aria-label="Para">‹</button><span class="cf-cnt"><b id="cfI">1</b> / ${gs.length}</span><button class="cf-btn" data-cfm="1" aria-label="Pas">›</button></div>
    <div class="hox" style="margin-top:18px">` + extra.map(g => `<a class="hx" href="https://www.youtube.com/playlist?list=${encodeURIComponent(g.pl)}" target="_blank" rel="noopener"><span class="av">${g.k === 'quran' || g.k === 'komplet' ? 'ق' : g.k === 'dua' ? 'د' : '+'}</span><span><b>${esc(g.n)}</b><small>${g.c ? g.c + ' video ↗' : 'Lista ↗'}</small></span></a>`).join('') + `</div>`;
  const cards = $$('#hoxCar .cf'), N = cards.length; let cur = 0, pos = 0, timer = 0, drag = null, moved = false;
  // user 2 Dec: the carousel must roll smoothly: only the 7 cards around the middle are drawn, width read once, drag in step with the screen
  let cw = Math.min(300, el.clientWidth * 0.62), dragRaf = 0;
  const place = () => {
    const w = cw;
    cards.forEach((c, i) => { let d = (((i - pos) % N) + N) % N; if (d > N / 2) d -= N;
      const a = Math.abs(d);
      if (a > 3.4) { if (c.dataset.far !== '1') { c.dataset.far = '1'; c.style.visibility = 'hidden'; c.style.opacity = 0; c.classList.remove('on'); } return; }
      if (c.dataset.far === '1') { c.dataset.far = '0'; c.style.visibility = ''; }
      if (!c.dataset.ld) { c.dataset.ld = '1'; c.innerHTML = card(gs[i], i); c.querySelectorAll('.torn').forEach((e, j) => torn(e, i * 2 + j + 3)); ftLater(c); const im = c.querySelector('img[data-src]'); if (im) im.src = im.dataset.src; }
      const sc = d === 0 ? 1 : Math.max(0.55, 0.82 - (a - 1) * 0.1);
      c.style.transform = `translate3d(${(d * w * 0.62 + Math.sign(d) * Math.min(a, 1) * w * 0.12).toFixed(1)}px,0,0) scale(${sc.toFixed(3)}) rotateY(${(-Math.sign(d) * Math.min(a, 3) * 14).toFixed(1)}deg)`;
      c.style.zIndex = 100 - Math.round(a * 10); c.style.opacity = (1 - a * 0.16).toFixed(2); c.classList.toggle('on', Math.round(d) === 0 && Math.abs(d) < 0.5);
      c.tabIndex = Math.round(d) === 0 ? 0 : -1; });
    const ci = $('#cfI'); if (ci) ci.textContent = ((Math.round(pos) % N) + N) % N + 1;
  };
  const go = t => { cur = t; el.classList.add('anim'); pos = cur; place(); };
  const auto = () => { clearInterval(timer); timer = setInterval(() => { if (document.hidden || !el.isConnected || el.classList.contains('offscreen') || document.documentElement.classList.contains('is-scrolling') || !$('#v-kreu').classList.contains('on')) return; go(cur + 1); }, 2800); };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-cfm]'); if (b) { e.preventDefault(); go(cur + +b.dataset.cfm); auto(); return; }
    const c = e.target.closest('.cf'); if (!c) return;
    if (moved) { e.preventDefault(); return; }
    if (!c.classList.contains('on')) { e.preventDefault(); let d = +c.dataset.cf - (((cur % N) + N) % N); if (d > N / 2) d -= N; if (d < -N / 2) d += N; go(cur + d); auto(); }
  });
  const stage = $('#hoxCar .cf-stage');
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, p: pos }; moved = false; el.classList.remove('anim'); clearInterval(timer); });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) moved = true; pos = drag.p - dx / (cw * 0.62); if (!dragRaf) dragRaf = requestAnimationFrame(() => { dragRaf = 0; place(); }); }, { passive: true });
  addEventListener('pointerup', () => { if (!drag) return; drag = null; go(Math.round(pos)); auto(); setTimeout(() => { moved = false; }, 50); });
  stage.addEventListener('mouseenter', () => clearInterval(timer)); stage.addEventListener('mouseleave', auto);
  let cfW = innerWidth; addEventListener('resize', () => { if (innerWidth === cfW) return; cfW = innerWidth; cw = Math.min(300, el.clientWidth * 0.62); place(); });   // phones fire resize while scrolling (toolbar): ignore height-only changes
  place(); auto();
}


/* user 1 Dec: a name tag must NEVER cover a hoxha's head or face. Measured in the real layout (offsets ignore the strip's
   rotation/animation): head box from data/facetop.js (h = top of kufi/hair, t..b face, x0..x1 face columns).
   No title on the card -> tag goes to the bottom; with a title -> the photo is made a little smaller until it is clear. */
// 11 Dec ("bllokon"): photos that finish loading are checked together in one frame (each one alone forced a full layout)
const ftQ = new Set();
function ftLater(el) { ftQ.add(el); clearTimeout(ftLater.r); ftLater.r = setTimeout(() => requestAnimationFrame(() => { const a = [...ftQ]; ftQ.clear(); a.forEach(x => x.isConnected && fixTags(x)); }), 180); }
function fixTags(root) {
  // 11 Dec: all cards are measured together (read all, then write all), so the page is laid out a few times, not once per card
  const FT = window.FACETOP || {}, L = [];
  (root || document).querySelectorAll('.pc-hero[data-k]').forEach(h => {
    const k = h.dataset.k, F = FT[k] || FT['hox:' + k], img = h.querySelector('img'), tag = h.querySelector('.pc-tag');
    if (!F || !img || !tag) return;
    if (!img.complete || !img.naturalWidth) { img.addEventListener('load', () => ftLater(h.parentNode), { once: true }); return; }
    L.push({ h, F, img, tag, card: h.closest('.hf, .cf, .fr') });
  });
  const hit = ({ img, tag, F }) => { const iw = img.offsetWidth, ih = img.offsetHeight, il = img.offsetLeft, it = img.offsetTop;
    if (!iw || !ih) return false;
    const hl = il + F.x0 * iw - 8, hr = il + F.x1 * iw + 8, ht = it + (F.h || F.t) * ih, hb = it + (F.b || F.t + .3) * ih;
    const tl = tag.offsetLeft, tr = tl + tag.offsetWidth, tt = tag.offsetTop, tb = tt + tag.offsetHeight;
    return tb > ht + 2 && tt < hb && tr > hl && tl < hr; };
  let A = L.filter(hit); if (!A.length) return;
  // no title on the card -> try the tag at the bottom first
  const D = new Set(A.filter(o => !o.h.querySelector('.pc-title') && o.card));
  D.forEach(o => o.card.classList.add('tagdown'));
  A = A.filter(o => !D.has(o) || hit(o));
  A.forEach(o => { if (D.has(o)) o.card.classList.remove('tagdown'); });
  // still covering the head -> the photo gets a little smaller until it is clear
  A.forEach(o => { o.pct = 100 * o.img.offsetHeight / o.h.offsetHeight; });
  A = A.filter(o => o.pct > 52 && hit(o));
  while (A.length) {
    A.forEach(o => { o.pct -= 4; o.img.style.height = o.pct.toFixed(1) + '%'; });
    A = A.filter(o => o.pct > 52 && hit(o));
  }
}
window.HX.fixTags = fixTags;
let ftW = innerWidth; addEventListener('resize', () => { if (innerWidth === ftW) return; ftW = innerWidth; clearTimeout(fixTags.t); fixTags.t = setTimeout(() => fixTags(), 300); });

/* user 5 Dec: the last Qur'an reading is kept on the phone; the Kur'an page offers to continue it */
function kuResume() {
  const el = $('#kuResume'); if (!el) return;
  const L = store.get('mLast', null), p = (L && L.p) || store.get('mPage', 0), mk = store.get('lang', 'sq') === 'mk';
  el.innerHTML = p ? `<a class="mcta mcta-go2" href="#mushaf-${p}"><span class="mcta-ic" aria-hidden="true">↺</span><span><b>${mk ? 'Продолжи со читање' : 'Vazhdo leximin'}</b><small>${L && L.n ? esc(L.n) + ' · ' : ''}${mk ? 'страница' : 'faqja'} ${p}</small></span><span class="mcta-go" aria-hidden="true">→</span></a>` : '';
}
/* ---------- router ---------- */
// to the top AT ONCE (html has smooth scrolling, which made the jump slow; 'instant' in window was always false)
function toTop() {
  const de = document.documentElement; de.style.scrollBehavior = 'auto'; void getComputedStyle(de).scrollBehavior;
  try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (_) { window.scrollTo(0, 0); }
  if (window.scrollY > 0) window.scrollTo(0, 0);
  setTimeout(() => { de.style.scrollBehavior = ''; }, 50);
}
const VIEWS = ['kreu', 'namazi', 'kalendari', 'kibla', 'hadithe', 'kuran', 'mushaf', 'duate', 'dhikri', 'numeruesi', 'video', 'thenie', 'studio', 'hoxha'];
const built = {};
let cur = '';
function route() {
  let h = location.hash.replace('#', '') || 'kreu', sub = '';
  if (h.startsWith('video-')) { sub = h.slice(6); h = 'video'; }
  if (h.startsWith('mushaf-')) { sub = h.slice(7); h = 'mushaf'; }
  if (h.startsWith('hoxha-')) { sub = h.slice(6); h = 'hoxha'; }
  if (h.startsWith('duate-')) { sub = h.slice(6); h = 'duate'; }
  if (h === 'numeruesi-salavat') { h = 'numeruesi'; cPh = 6; store.set('cph', 6); if (built.numeruesi) counter(); }
  if (!VIEWS.includes(h)) h = 'kreu';
  cur = h;
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + h));
  const navH = h === 'mushaf' ? 'kuran' : h === 'duate' || h === 'numeruesi' ? 'dhikri' : h === 'kibla' || h === 'kalendari' ? 'namazi' : h === 'hoxha' ? 'video' : h;
  $$('.nav a, .tabs a').forEach(a => a.getAttribute('href') === '#' + navH ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (!built[h]) {
    built[h] = 1;
    if (h === 'kreu') { home(); requestAnimationFrame(drawSky); }
    if (h === 'hadithe') listView({ items: C.H, card: hadithCard, listEl: $('#hl'), filterEl: $('#hf'), searchEl: $('#hq') });
    if (h === 'kuran') { listView({ items: C.A, card: ayahCard, listEl: $('#al'), filterEl: $('#af'), searchEl: $('#aq') });
      const g = k => V.groups.find(x => x.k === k);
      $('#quranLinks').innerHTML = [['komplet', 'Komplet Kur’ani me titra shqip'], ['quran', 'Recitime kur’anore'], ['dua', 'Dua me titra shqip']].map(([k, l]) => g(k) && g(k).pl ? `<a class="btn btn-line" href="https://www.youtube.com/playlist?list=${g(k).pl}" target="_blank" rel="noopener">${ICON.yt}${l} ↗</a>` : '').join(''); }
    if (h === 'dhikri') dhikr();
    if (h === 'numeruesi') counter();
    if (h === 'video') videos();
    if (h === 'thenie') { location.replace('#studio'); return; }
  } else if (h === 'kreu') { homeDhikrTile(); homeCountTile(); heroNext(); }
  else if (h === 'numeruesi') paintDial();
  if (h === 'video' && !sub) { vHx = ''; vTp = ''; }
  if (h === 'video' && sub) { if (sub.startsWith('hx-')) { vHx = sub.slice(3); vTp = ''; } else vTp = V.topics.some(t => t.k === sub) ? sub : ''; vShown = 36; videos();
    const on = $('#vhf [aria-pressed="true"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (h === 'hoxha') hoxhaPage(sub);
  if (h === 'studio' && window.HX.studioOpen) window.HX.studioOpen();
  if (h === 'kibla' && window.HX.kiblaOpen) window.HX.kiblaOpen();
  if (h === 'namazi' && window.HX.namaziOpen) window.HX.namaziOpen();
  if (h === 'kalendari' && window.HX.kalendariOpen) window.HX.kalendariOpen();
  if (h === 'mushaf' && window.HX.mushafOpen) window.HX.mushafOpen(sub);
  if (h === 'duate' && window.HX.duateOpen) window.HX.duateOpen(sub);
  if (h === 'dhikri' && window.HX.duQuickPaint) window.HX.duQuickPaint();
  if (h === 'kuran') kuResume();
  toTop();
}
addEventListener('hashchange', route);
// user 15 Dec 2026: on Kreu, scrolled down, one tap on the logo (or on the tab of the page you are on)
// goes straight back to the top. The hash does not change then, so the router never ran before.
document.addEventListener('click', e => {
  const a = e.target.closest('.brand, .nav a, .tabs a'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey) return;   // same-page tap
  const href = a.getAttribute('href') || '';
  if (href !== '#' + (location.hash.replace('#', '') || 'kreu')) return;
  e.preventDefault();
  toTop();
});
// the prayers (data/duas.js) load after this file: put their number on Kreu as soon as every script has run
document.addEventListener('DOMContentLoaded', () => { const sd = document.getElementById('statDua'); if (sd && window.DUAS) sd.textContent = nDua(); });
let rz, rzW = innerWidth; addEventListener('resize', () => { if (innerWidth === rzW) return; rzW = innerWidth; clearTimeout(rz); rz = setTimeout(() => cur === 'kreu' && drawSky(), 150); });
route();


/* ---------- install as an app (free, from the browser) ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (standalone) $$('[data-install]').forEach(b => b.hidden = true);
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-install]')) return;
  if (deferred) { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const m = $('#modal');
  m.innerHTML = `<div class="sbox" role="dialog" aria-modal="true" aria-label="Instalo aplikacionin">
    <h3 style="font:800 26px/1.1 var(--display)">Instalo aplikacionin</h3>
    <p style="margin:0;color:#c6c0ba">Falas. Ikona del në ekranin e telefonit dhe dhikri, hadithet e ajetet hapen edhe pa internet.</p>
    <div style="display:grid;gap:10px;font:500 15.5px/1.5 var(--body)">
      <div style="${ios ? 'order:-1;' : ''}padding:14px;border:1px solid rgba(217,193,170,.14);border-radius:14px"><b>iPhone (Safari)</b><br>Shtyp butonin Shpërndaj (katrori me shigjetë lart), pastaj «Shto në ekranin bazë» (Add to Home Screen).</div>
      <div style="padding:14px;border:1px solid rgba(217,193,170,.14);border-radius:14px"><b>Android (Chrome)</b><br>Shtyp ⋮ lart djathtas, pastaj «Instalo aplikacionin» ose «Shto në ekranin bazë».</div>
    </div>
    <button class="btn btn-sun" id="mClose" style="justify-self:end">Në rregull</button></div>`;
  m.hidden = false;
});

// user 5 Dec (phone still showed the old card): a new version reloads the app once by itself,
// and the app checks for a new version every time it comes back to the screen
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadSW = !!navigator.serviceWorker.controller; let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !swReloaded) { swReloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(r => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(() => {});
}
})();
