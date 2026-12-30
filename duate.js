/* Lutjet (1 Dec 2026, user rule 2): ALL duas copied verbatim from Mburoja e Muslimanit (mburoja.al, data/mburoja.js),
   Arabic + Latin + Albanian + source exactly as there, same order. Entrance = envelopes with tickets sticking out,
   each topic with its own photo + light overlay + the topic word. */
(() => {
const { $, esc, toast, store } = window.HX;
// user 8 Dec: in Macedonian the duas come from his book "Секојдневен зикр и дови" (data/mk_dua.js), same envelopes and pages
const MKL = window.HX.lang === 'mk' && window.MK_DUA;
const MB = MKL ? MKL.c : window.MBUROJA || [];
// topic envelopes -> mburoja category indexes (every one of the 131 used exactly once; shown in mburoja's order)
const GR = MKL ? MKL.gr : [
  ['gjumi', 'Gjumi dhe zgjimi', 'GJUMI', [0, 27, 28, 29]],
  ['veshja', 'Veshja', 'VESHJA', [1, 2, 3, 4]],
  ['pastertia', 'Tualeti dhe abdesi', 'ABDESI', [5, 6, 7, 8]],
  ['shtepia', 'Shtëpia', 'SHTËPIA', [9, 10]],
  ['xhamia', 'Xhamia dhe ezani', 'XHAMIA', [11, 12, 13, 14]],
  ['namazi', 'Namazi', 'NAMAZI', [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 30, 31]],
  ['mengjesi', 'Dhikri i mëngjesit dhe i mbrëmjes', 'MËNGJESI', [26]],
  ['brenga', 'Brenga, frika dhe vështirësitë', 'BRENGA', [32, 33, 34, 35, 36, 37, 38, 41, 44, 80, 104, 123, 124]],
  ['shoqeria', 'Njerëzit dhe sjellja', 'NJERËZIT', [39, 75, 76, 82, 84, 85, 86, 87, 88, 89, 91, 92, 106, 107, 110, 111, 112, 120, 121]],
  ['gjynahu', 'Kur bëjmë gjynah', 'GJYNAHU', [40, 42, 43, 83, 90, 126, 127]],
  ['familja', 'Fëmijët, familja dhe martesa', 'FAMILJA', [45, 46, 77, 78, 79]],
  ['semundja', 'Sëmundja dhe vdekja', 'SËMUNDJA', [47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 81, 122]],
  ['natyra', 'Shiu, era dhe natyra', 'SHIU', [59, 60, 61, 62, 63, 64, 65, 108, 109]],
  ['ushqimi', 'Ushqimi dhe agjërimi', 'USHQIMI', [66, 67, 68, 69, 70, 71, 72, 73, 74]],
  ['udhetimi', 'Udhëtimi', 'UDHËTIMI', [93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103]],
  ['dhikri', 'Dhikri, salavati dhe istigfari', 'DHIKRI', [105, 128, 129, 130]],
  ['haxhi', 'Haxhi, umreja dhe kurbani', 'HAXHI', [113, 114, 115, 116, 117, 118, 119, 125]],
];
const PAL = { gjumi: '#1f3a6b', veshja: '#7a5a3a', pastertia: '#2f6f7a', shtepia: '#8a4a22', xhamia: '#a8732a', namazi: '#6b3a1d', mengjesi: '#c9701e',
  brenga: '#2b3f55', shoqeria: '#5a6b2a', gjynahu: '#4a2a2a', familja: '#a0523a', semundja: '#5e5e6e', natyra: '#2f5a6b', ushqimi: '#8a3a1a',
  udhetimi: '#24406e', dhikri: '#8a6a1a', haxhi: '#2a2a2a' };
// user 5 Dec: quick duas on the Dhikri wall (travel, WC, leaving / entering home, joy … all of them), each opens its own page
window.HX.duaImgs = ['brenga', 'dhikri', 'familja', 'gjumi', 'gjynahu', 'haxhi', 'mengjesi', 'namazi', 'natyra', 'pastertia', 'semundja', 'shoqeria', 'shtepia', 'udhetimi', 'ushqimi', 'veshja', 'xhamia'];
// [key, label, photo (img/dua/<photo>.webp), mburoja category indexes]
const QK = MKL ? MKL.qk : [
  ['udhetimi', 'Udhëtimi', 'udhetimi', [93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103]],
  ['tualeti', 'Tualeti (WC)', 'pastertia', [5, 6]],
  ['dalja', 'Dalja nga shtëpia', 'shtepia', [9]],
  ['hyrja', 'Hyrja në shtëpi', 'shtepia', [10]],
  ['gezimi', 'Gëzimi', 'natyra', [104, 120, 121]],
  ['gjumi', 'Gjumi', 'gjumi', [0, 27, 28, 29]],
  ['ushqimi', 'Ushqimi', 'ushqimi', [66, 67, 68]],
  ['abdesi', 'Abdesi', 'pastertia', [7, 8]],
  ['xhamia', 'Xhamia', 'xhamia', [11, 12, 13]],
  ['veshja', 'Veshja', 'veshja', [1, 2, 4]],
  ['brenga', 'Brenga', 'brenga', [32, 33, 41, 44]],
  ['frika', 'Frika', 'brenga', [28, 37, 124]],
  ['semundja', 'Sëmundja', 'semundja', [47, 122]],
  ['borxhi', 'Borxhi', 'shoqeria', [39, 89]],
  ['zemerimi', 'Zemërimi', 'shoqeria', [80]],
  ['shiu', 'Shiu dhe era', 'natyra', [59, 60, 62, 63]],
  ['pendimi', 'Pendimi', 'gjynahu', [127]],
  ['teshtima', 'Teshtima', 'shoqeria', [75]],
];
const qk = k => QK.find(x => x[0] === k);
// user 5 Dec: remember the last readings (topic + the dua you stopped at), saved on the phone
const RK = MKL ? 'duRecentMk' : 'duRecent', PK = MKL ? 'duPos2Mk' : 'duPos2';
const recent = () => store.get(RK, []);
function remember(k, n) { store.set(RK, [{ k, n }].concat(recent().filter(r => r.k !== k)).slice(0, 6)); }
let built = false, open = '', q = '';
// titles come in capitals: small letters, but the name of Allah, the Prophet and other names keep the capital (30 Dec 2026); three words split by the scan are joined
const CAPN = /(^|[^a-zçë])(allah(?:u|un|ut)?|pejgamber(?:in|it)?|profet(?:in|it)|i dërguari(?= i allahut)|kuranit|ekberr?(?![a-zçë])|dexhalit|subhân[ae]ll-llâh|barrakell-llâhu|il-lall-llâh|all-llâhu|safa(?= dhe)|merrue|arafatit|jemenit|gurit të zi|ramazanit|haram(?![a-zçë]))/g;
const cap = s => MKL ? s : (s.charAt(0) + s.slice(1).toLowerCase()).replace(/ngac mime/g, 'ngacmime').replace(/nevrik osemi/g, 'nevrikosemi').replace(/pengohe t$/, 'pengohet').replace(CAPN, (m, x, w) => x + (w === 'gurit të zi' ? 'Gurit të Zi' : w === 'i dërguari' ? 'i Dërguari' : w === 'il-lall-llâh' ? 'il-lAll-llâh' : w.charAt(0).toUpperCase() + w.slice(1)));
// user 1 Dec: "(Lavdërimi dhe paqja e Allahut qofshin me të)" -> the Arabic ﷺ (shorter to read); the rest of the text stays as it is
const SAW = /\s*\((?:lavdërimi dhe paqja e allahut qofshin me të|paqja dhe bekimet e allahut qofshin mbi të!?|lavdërimi dhe paqja qoftë për të|lavdërimi dhe paqja qofshin për të|s\.a\.u\.s\.?)\)/gi;
const T = s => esc(window.HX.noGdh(s)).replace(SAW, ' <span class="saw">ﷺ</span>');
const TP = s => window.HX.noGdh(s).replace(SAW, ' ﷺ');
const nP = g => g[3].reduce((a, i) => a + ((MB[i] && MB[i].p.length) || 0), 0);
const text = (c, p) => MKL ? [c.n, p.pre, p.ar, p.tr, p.sq, p.src && 'Извор: ' + p.src].filter(Boolean).join('\n\n') : TP(`${c.n}\n\n${p.ar}\n\n${p.tr}\n\n${p.sq}\n\n${window.HX.vf(p.src)}`);
// user 1 Dec: show / hide the Arabic and the Latin (e.g. keep only Albanian); saved on the phone, same switch on Lutjet + Dhikri
const VIS = { ar: store.get('showAr', true), tr: store.get('showTr', true) };
const visApply = () => { document.documentElement.classList.toggle('no-ar', !VIS.ar); document.documentElement.classList.toggle('no-tr', !VIS.tr);
  document.querySelectorAll('[data-vis]').forEach(b => b.setAttribute('aria-pressed', VIS[b.dataset.vis])); };
const visHTML = `<div class="vis" role="group" aria-label="Çfarë të shfaqet"><span>Shfaq:</span><button class="fchip" data-vis="ar">Arabisht</button><button class="fchip" data-vis="tr">${MKL ? 'Транскрипција' : 'Latinisht'}</button><button class="fchip" aria-pressed="true" disabled>${MKL ? 'Македонски' : 'Shqip'}</button></div>`;
// user 2 Dec: bigger / smaller text (Arabic, Latin, Albanian) on Lutjet + Dhikri, saved on the phone
let TZ = store.get('tz', 1);
const tzApply = () => document.documentElement.style.setProperty('--tz', TZ);
// user 4 Dec: the text size is changed ONLY in Cilësimet (no buttons on the pages, no zoom with fingers)
window.HX.tz = () => TZ;
window.HX.setTz = v => { TZ = Math.max(.85, Math.min(1.75, Math.round(v * 100) / 100)); store.set('tz', TZ); tzApply(); return TZ; };
tzApply();
document.addEventListener('click', e => { const b = e.target.closest('[data-vis]'); if (!b) return; const k = b.dataset.vis; VIS[k] = !VIS[k]; store.set(k === 'ar' ? 'showAr' : 'showTr', VIS[k]); visApply(); });
document.querySelectorAll('#duQ, #dl').forEach(el => { const box = el.closest('label') || el; box.insertAdjacentHTML('beforebegin', visHTML); });
visApply();

// one icon per topic (symbols #ti-… in index.html)
const tIcon = k => document.getElementById('ti-' + k) ? k : 'duart';
function envelope(g) {
  const [k, n, w, ids] = g, t3 = ids.slice(0, 3), ph = g[4] || k;
  return `<button class="gc gt${GR.indexOf(g) % 6}" data-env="${k}" aria-label="${esc(n)}">
    <span class="gc-ph"><img loading="lazy" decoding="async" src="img/dua/${ph}.webp" alt=""></span>${window.HX.gem(tIcon(ph))}
    <span class="gc-tx"><b>${esc(n)}</b><em>${ids.length} tema · ${nP(g)} lutje</em>${t3.map(i => `<small>${T(cap(MB[i].n))}</small>`).join('')}</span>
  </button>`;
}
function ticket(i, openIt, no) {
  const c = MB[i];
  return `<article class="dtk gt${i % 6} open" data-tk="${i}">
    <div class="dtk-b">${prayers(i)}</div>
  </article>`;
}
// user 30 Dec 2026: every dua is ONE square card (1:1), one page: the letters zoom out until all of it is inside; "Afro" = big letters
const ZT = MKL ? ['Намали', 'Зголеми'] : ['Largo', 'Afro'];
const ZI = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.8 10.5h5.4${p ? 'M10.5 7.8v5.4' : ''}"/></svg>`;
const ZB = () => `<button class="mb-z o" data-z="-1" disabled>${ZI(0)}${ZT[0]}</button><button class="mb-z i" data-z="1">${ZT[1]}${ZI(1)}</button>`;
const ZS = [0, 1.2, 1.5, 1.85];   // 0 = all of it inside the square, then three steps nearer
const fit = m => { const n = m.querySelector('.mb-in'); if (!n || !n.offsetWidth) return; if (window.HXOLD) m.style.height = m.offsetWidth + 'px'; if (!n.clientHeight) return; const lv = +m.dataset.zl || 0; m.classList.remove('w1', 'w2', 'sc', 'end'); n.scrollTop = 0;
  const go = zs => zs.some(z => { m.style.setProperty('--mz', z); return n.scrollHeight <= n.clientHeight + 1; });
  const wide = innerWidth > 759;
  if (lv) { if (wide) m.classList.add('w2'); if (go([ZS[lv]])) return; }
  else {
    if (go([1, .94, .88, .84])) return;
    if (wide) { m.classList.add('w1'); if (go([1, .94])) return; m.classList.replace('w1', 'w2'); if (go([1, .92])) return; }
    m.style.setProperty('--mz', .94);
  }
  m.classList.add('sc'); if (!n.onscroll) n.onscroll = () => m.classList.toggle('end', n.scrollTop + n.clientHeight > n.scrollHeight - 8); };   // too much for readable letters: still one square, the text moves inside it
const fitIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fitIO.unobserve(e.target); fit(e.target); } }), { rootMargin: '500px 0px' }) : null;
const fitAll = () => document.querySelectorAll('#duList .mbp').forEach(m => { if (fitIO) { fitIO.unobserve(m); fitIO.observe(m); } else fit(m); });
const zoom = (m, d) => { const z = Math.max(0, Math.min(ZS.length - 1, (+m.dataset.zl || 0) + d)); m.dataset.zl = z; const b = m.querySelectorAll('.mb-z'); b[0].disabled = !z; b[1].disabled = z === ZS.length - 1; fit(m); };
let fitT = 0; const fitSoon = () => { clearTimeout(fitT); fitT = setTimeout(fitAll, 160); }; let fitW = innerWidth;
addEventListener('resize', () => { if (innerWidth !== fitW) { fitW = innerWidth; fitSoon(); } }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('[data-vis]')) fitSoon(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (built) fitSoon(); });
// the title of the topic stands inside its first square, with the icon over the top edge
const tHead = i => `<div class="mb-t"><b>${T(cap(MB[i].n))}</b><small>${MB[i].p.length} lutje</small></div>`;
const tGem = i => window.HX.gem(tIcon((G => G ? G[4] || G[0] : 'duart')(GR.find(x => x[3].includes(i)))));
function prayers(i) {
  const c = MB[i];
  if (MKL) return c.p.map((p, j) => { const guide = !p.ar, B = t => T(t).replace(/\n/g, '<br>');
    return `<div class="mbp${guide ? ' guide' : ''}${j ? '' : ' hd'}">${j ? '' : tGem(i)}<div class="mb-in">${j ? '' : tHead(i)}
      ${c.p.length === 1 && !guide ? '' : `<span class="eyebrow">${guide ? 'Упатство' : esc(p.ti)}</span>`}
      ${p.pre ? `<p class="sq mk-pre">${B(p.pre)}</p>` : ''}${p.ar ? `<p class="ar" lang="ar" dir="rtl">${window.HX.arHTML(p.ar)}</p>` : ''}
      ${p.tr ? `<p class="tr">${B(p.tr)}</p>` : ''}${p.sq ? `<p class="sq">${B(p.sq)}</p>` : ''}
      ${p.src ? `<p class="src"><b>Извор:</b> ${T(p.src)}</p>` : ''}
      </div>${ZB()}<div class="row-actions"><button class="act" data-mbc="${i}.${j}">Kopjo</button><button class="act" data-mbs="${i}.${j}">Shpërndaj</button></div>
    </div>`; }).join('');
  return c.p.map((p0, j) => { const F = (window.MB_FULL || {})[p0.id], p = F ? Object.assign({}, p0, F) : p0, guide = p.ar.trim() === '(Tekst udhëzimi)';
    return `<div class="mbp${guide ? ' guide' : ''}${j ? '' : ' hd'}">${j ? '' : tGem(i)}<div class="mb-in">${j ? '' : tHead(i)}
      ${c.p.length === 1 && !guide && /^Lutja Nr\. \d+$/.test(p.ti.trim()) ? '' : `<span class="eyebrow">${esc(p.ti.replace(/^Lutja Nr\. \d+/, 'Lutja ' + (j + 1)))}${guide ? ' · Udhëzim' : ''}</span>`}
      ${F && F.parts ? window.HX.duaBody(p, T, x => x) : `${guide ? '' : /[ء-ي]/.test(p.ar) ? `<p class="ar" lang="ar" dir="rtl">${window.HX.arHTML(p.ar)}</p>` : `<p class="tr">${esc(p.ar)}</p>`}
      ${p.tr ? `<p class="tr">${esc(p.tr)}</p>` : ''}
      <p class="sq">${T(p.sq)}</p>`}
      <p class="src"><b>Burimi:</b> ${T(window.HX.vf(p.src))}</p>
      </div>${ZB()}<div class="row-actions"><button class="act" data-mbc="${i}.${j}">Kopjo</button><button class="act" data-mbs="${i}.${j}">Shpërndaj</button></div>
    </div>`; }).join('');
}
const credit = '';
function render() { draw(); fitAll(); }
function draw() {
  const el = $('#duList'), nq = q.trim().toLowerCase();
  if (nq) {   // search over every topic and dua text
    const hit = MB.map((c, i) => i).filter(i => (MB[i].n + ' ' + MB[i].p.map(p => p.sq + ' ' + p.tr + ' ' + p.src).join(' ')).toLowerCase().includes(nq));
    el.innerHTML = `<div class="tk-list">${hit.map((i, k) => ticket(i, true, k + 1)).join('') || '<p class="tkmiss">Nuk u gjet asnjë lutje.</p>'}</div>` + credit;
    return;
  }
  if (open) {
    const C1 = open.startsWith('c:') && +open.slice(2), G1 = C1 !== false && GR.find(x => x[3].includes(C1));
    const Q = open.startsWith('q:') ? qk(open.slice(2)) : G1 ? [open, cap(MB[C1].n), G1[4] || G1[0], [C1]] : null;
    const g = Q ? [Q[0], Q[1], G1 ? G1[2] : Q[1].toUpperCase(), Q[3]] : GR.find(x => x[0] === open), ph = Q ? Q[2] : g[4] || g[0];
    if (g[0] === 'mengjesi') { location.hash = '#dhikri'; return; }
    el.innerHTML = `<div class="env-open" style="--ec:${PAL[ph]}"><a class="act env-back" href="#duate">← Të gjitha temat</a>
      <div class="env-ban"><img src="img/dua/${ph}.webp" alt=""><i class="env-ov"></i><b class="env-w">${esc(g[2])}</b><span><b>${esc(g[1])}</b><small>${g[3].length} tema · ${nP(g)} lutje</small></span></div>
      <div class="tk-list">${g[3].map((i, k) => ticket(i, true, k + 1)).join('')}</div></div>` + credit;
    return;
  }
  const R = recent();
  el.innerHTML = (R.length ? `<div class="du-recent"><small>LEXUAT SË FUNDI</small><div class="dq-row one">${R.map((r, i) => `<a class="fchip${i ? '' : ' dq-last'}" href="#duate-r-${r.k}">${i ? '' : '↺ '}${esc(r.n)}</a>`).join('')}</div></div>` : '')
    + `<div class="envs">${GR.slice().sort((a, b) => Math.min(...a[3]) - Math.min(...b[3])).map(envelope).join('')}</div>` + credit;
}
function build() {
  built = true;
  $('#duCats').innerHTML = '';
  $('#duQ').oninput = e => { q = e.target.value; render(); };
  $('#duList').onclick = async e => {
    const zb = e.target.closest('.mb-z'); if (zb) { zoom(zb.closest('.mbp'), +zb.dataset.z); return; }
    const en = e.target.closest('[data-env]'); if (en) { location.hash = '#duate-g-' + en.dataset.env; return; }
    const c = e.target.closest('[data-mbc]'), s = e.target.closest('[data-mbs]'); if (!c && !s) return;
    const [i, j] = (c || s).dataset[c ? 'mbc' : 'mbs'].split('.').map(Number), p0 = MB[i].p[j], F = (window.MB_FULL || {})[p0.id], t = text(MB[i], F ? Object.assign({}, p0, F) : p0);
    if (c || !navigator.share) { try { await navigator.clipboard.writeText(t); toast(c ? 'U kopjua' : 'U kopjua, ngjite ku të duash'); } catch (_) { toast('Kopjimi nuk u lejua'); } }
    else { try { await navigator.share({ text: t }); } catch (_) {} }
  };
  render();
}
// #duate = all envelopes · #duate-<quick> · #duate-g-<envelope> · #duate-c-<topic> · #duate-r-<any of these> = continue where you stopped
const keyOpen = k => k.startsWith('g-') ? (GR.some(x => x[0] === k.slice(2)) ? k.slice(2) : '') : k.startsWith('c-') ? (MB[+k.slice(2)] ? 'c:' + (+k.slice(2)) : '') : qk(k) ? 'q:' + k : '';
const keyName = k => k.startsWith('g-') ? GR.find(x => x[0] === k.slice(2))[1] : k.startsWith('c-') ? cap(MB[+k.slice(2)].n) : qk(k)[1];
let curKey = '';
window.HX.duateOpen = sub => {
  if (!built) build();
  sub = sub || ''; const resume = sub.startsWith('r-'); if (resume) sub = sub.slice(2);
  const o = sub === 'g-mengjesi' ? 'mengjesi' : keyOpen(sub); curKey = o ? sub : '';
  if (o && q) { q = ''; $('#duQ').value = ''; open = ''; }
  if (o !== open || !o) { open = o; if (!q.trim()) render(); }
  fitSoon(); if (!o || o === 'mengjesi') return;
  remember(sub, keyName(sub));
  const tk = store.get(PK, {})[sub];
  if (resume && tk != null) setTimeout(() => { const t = document.querySelector(`#duList .dtk[data-tk="${tk}"]`); if (t) t.scrollIntoView({ block: 'start', behavior: 'instant' }); }, 60);
};
// the dua you stopped at inside a topic (checked a moment after scrolling stops, passive: scrolling never waits for it)
let posT = 0;
addEventListener('scroll', () => { if (!curKey) return; clearTimeout(posT); posT = setTimeout(() => {
  if (!curKey || !location.hash.startsWith('#duate-')) return;
  for (const t of document.querySelectorAll('#duList .dtk')) { if (t.getBoundingClientRect().bottom > 150) { const P = store.get(PK, {}); P[curKey] = t.dataset.tk; store.set(PK, P); break; } }
}, 400); }, { passive: true });
// quick duas on the Dhikri wall (the red box in the user's photo); the topic read last comes first, in orange
function quickPaint() {
  const el = document.getElementById('dhQuick'); if (!el) return;
  const r = recent()[0];
  el.innerHTML = `<small>LUTJET E SHPEJTA</small><div class="dq-row">${r ? `<a class="fchip dq-last" href="#duate-r-${r.k}">↺ ${esc(r.n)}</a>` : ''}${QK.map(x => `<a class="fchip" href="#duate-${x[0]}">${esc(x[1])}</a>`).join('')}<a class="fchip dq-all" href="#duate">Të gjitha →</a></div>`;
}
window.HX.duQuickPaint = quickPaint;
quickPaint();
window.HX.duaCount = () => MB.reduce((a, c) => a + c.p.length, 0);
if (MKL) { const h = document.querySelector('#v-duate .page-head p'); if (h) { h.classList.add('hx-keep'); h.textContent = `${window.HX.duaCount()} дови во ${MB.length} теми, со арапски, транскрипција и македонски. Избери тема.`; }
  const qi = $('#duQ'); if (qi) qi.placeholder = 'Барај: сон, патување, страв, заем…'; }
if (location.hash === '#duate' || location.hash.startsWith('#duate-')) window.HX.duateOpen(location.hash.slice(7));
})();
