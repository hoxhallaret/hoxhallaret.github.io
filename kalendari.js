/* Kalendari islam (user 5 Dec 2026): data hixhri e sotme, 12 muajt që rrëshqasin anash, Ramazani 2027 me 30 ditët
   (imsaku dhe iftari nga takvimi i qytetit) dhe ditët e rëndësishme. Shënimet e muajve: vetëm Kur'an dhe hadithe
   me referencë (pa Mevlud, Regaib, Miraxh e të ngjashme). */
(() => {
const { $, esc } = window.HX;
const H = window.HIXHRI || { m: [] };
const MON = [
  ['Muharrem', 'المُحَرَّم'], ['Safer', 'صَفَر'], ['Rebiul-evel', 'رَبِيع الأَوَّل'], ['Rebiul-ahir', 'رَبِيع الآخِر'],
  ['Xhumadel-ula', 'جُمَادَى الأُولَى'], ['Xhumadel-ahire', 'جُمَادَى الآخِرَة'], ['Rexheb', 'رَجَب'], ['Shaban', 'شَعْبَان'],
  ['Ramazan', 'رَمَضَان'], ['Sheval', 'شَوَّال'], ['Dhul-ka’de', 'ذُو القَعْدَة'], ['Dhul-hixhe', 'ذُو الحِجَّة']];
const HARAM = 'Muaj i shenjtë · Et-Tevbe 36 · Buhariu 4662';
// [muaji, dita (0 = gjithë muaji), teksti, referenca]
const NOTES = [
  [1, 0, 'Muaj i shenjtë', 'Et-Tevbe 36 · Buhariu 4662'],
  [1, 0, 'Agjërimi më i mirë pas Ramazanit', 'Muslimi 1163 · Sahih'],
  [1, 9, 'Agjërimi i ditës së 9 (Tasua)', 'Muslimi 1134 · Sahih'],
  [1, 10, 'Agjërimi i Ashures', 'Muslimi 1162 · Sahih'],
  [7, 0, 'Muaj i shenjtë', 'Et-Tevbe 36 · Buhariu 4662'],
  [8, 0, 'Agjërimi i shpeshtë në Shaban', 'Buhariu 1969 · Muslimi 1156'],
  [9, 1, 'Fillon agjërimi i Ramazanit', 'El-Bekare 183–185'],
  [9, 21, 'Nata e Kadrit: në netët tek të dhjetë të fundit', 'Buhariu 2017 · Sahih'],
  [10, 1, 'Bajrami i Ramazanit', 'Buhariu 1990 · Muslimi 1137'],
  [10, 0, 'Gjashtë ditë agjërim në Sheval', 'Muslimi 1164 · Sahih'],
  [11, 0, 'Muaj i shenjtë', 'Et-Tevbe 36 · Buhariu 4662'],
  [12, 0, 'Muaj i shenjtë', 'Et-Tevbe 36 · Buhariu 4662'],
  [12, 1, 'Dhjetë ditët e para', 'Buhariu 969 · Sahih'],
  [12, 9, 'Dita e Arafatit: agjërimi', 'Muslimi 1162 · Sahih'],
  [12, 10, 'Kurban Bajrami', 'Buhariu 1990 · Muslimi 1137'],
  [12, 11, 'Ditët e teshrikut (11, 12, 13)', 'Muslimi 1141 · Sahih']];
const DAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'];
const GM = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const day0 = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
const P = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const dd = (a, b) => Math.round((day0(b) - day0(a)) / 864e5);
const add = (d, n) => { const x = day0(d); x.setDate(x.getDate() + n); return x; };
const gs = (d, y) => `${d.getDate()} ${GM[d.getMonth()]}${y ? ' ' + d.getFullYear() : ''}`;
// table of months (from data/hixhri.js), otherwise the phone's Umm al-Qura calendar
const T = H.m.map(([y, m, s]) => ({ y, m, d: P(s) }));
let UQF = null;
function uq(d) {
  try { UQF = UQF || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
    const p = UQF.formatToParts(d), g = k => +((p.find(x => x.type === k) || {}).value || 0);
    return { y: g('year') || g('relatedYear'), m: g('month'), day: g('day') }; } catch (e) { return null; }
}
const uqC = {};
function uqStarts(y) {   // first day of every month of year y in the phone's Umm al-Qura calendar (only when our table has no date)
  if (uqC[y]) return uqC[y]; const r = {}; let d = add(new Date(), -420), u = uq(d); if (!u) return (uqC[y] = r);
  d = add(d, 1 - u.day);   // from first day to first day (months have 29 or 30 days), not day by day
  for (let i = 0; i < 46; i++) { u = uq(d); if (!u || u.y > y) break; if (u.y === y) r[u.m] = d; const n = add(d, 31), v = uq(n); d = add(n, 1 - v.day); }
  return (uqC[y] = r);
}
const startOf = (y, m) => { if (m > 12) { y++; m = 1; } const t = T.find(x => x.y === y && x.m === m); return t ? t.d : uqStarts(y)[m]; };
function monthsOf(y) {
  const out = [];
  for (let m = 1; m <= 12; m++) { const s = startOf(y, m), n = startOf(y, m + 1); if (!s) continue;
    out.push({ y, m, s, e: n ? add(n, -1) : add(s, 29), len: n ? dd(s, n) : 30 }); }
  return out;
}
function hOf(d) {
  d = day0(d);
  for (let i = 0; i < T.length - 1; i++) if (T[i].d <= d && d < T[i + 1].d) return { y: T[i].y, m: T[i].m, day: dd(T[i].d, d) + 1, src: 1 };
  const u = uq(d); return u ? Object.assign(u, { src: 0 }) : null;
}
window.HX.hijri = hOf;
window.HX.hijriText = d => { const h = hOf(d || new Date()); return h ? `${h.day} ${MON[h.m - 1][0]} ${h.y}` : ''; };

let built = false;
async function open() {
  const root = $('#v-kalendari .wrap'); if (!root) return;
  const now = day0(new Date()), h = hOf(now); if (!h) return;
  const ms = monthsOf(h.y), cm = ms.find(x => x.m === h.m) || ms[0];
  const ramY = h.m > 9 ? h.y + 1 : h.y;
  const ram = (ramY === h.y ? ms : monthsOf(ramY)).find(x => x.m === 9), shev = (ramY === h.y ? ms : monthsOf(ramY)).find(x => x.m === 10);
  // hero: today
  $('#klToday').innerHTML = `<span class="kl-k">Sot · ${DAYS[now.getDay()]}, ${gs(now, 1)}</span>
    <b class="kl-big">${h.day} ${esc(MON[h.m - 1][0])}</b><span class="kl-y">${h.y} sipas hixhretit</span>
    <span class="kl-ar" lang="ar">${MON[h.m - 1][1]}</span>
    <span class="kl-bar"><i style="width:${Math.round(100 * h.day / (cm ? cm.len : 30))}%"></i></span>
    <span class="kl-sm">Dita ${h.day} nga ${cm ? cm.len : 30} e muajit</span>`;
  // Ramadan
  if (ram) {
    const left = dd(now, ram.s), inR = now >= ram.s && now <= ram.e, k = window.HX.prayer ? window.HX.prayer.city() : '';
    const cityN = k && window.HX.prayer ? (window.HX.prayer.cities()[k] || {}).n || '' : '';
    $('#klRamHead').innerHTML = inR ? `<span class="kl-k">Ramazani ${ramY}</span><b class="kl-big">Dita ${dd(ram.s, now) + 1}</b><span class="kl-sm">${esc(cityN)} · imsaku dhe iftari për çdo ditë</span>`
      : `<span class="kl-k">Ramazani ${ramY} · ${ram.s.getFullYear()} · In sha' Allah</span>
        <b class="kl-start">Fillon ${DAYS[ram.s.getDay()]}, ${gs(ram.s, 1)}</b>
        <div class="kl-rc" data-rc="box">${[['D', 'ditë'], ['H', 'orë'], ['M', 'minuta'], ['S', 'sekonda']].map(([u, l]) => `<span><b data-u="${u}">--</b><small>${l}</small></span>`).join('')}</div>
        <span class="kl-sm" id="klRamWhen">Nata e parë e Ramazanit hyn më ${gs(add(ram.s, -1), 1)} (${DAYS[add(ram.s, -1).getDay()]}) me akshamin · agjërimi i parë më ${gs(ram.s, 1)} (${DAYS[ram.s.getDay()]}) · Bajrami më ${shev ? gs(shev.s, 1) + ' (' + DAYS[shev.s.getDay()] + ')' : ''}</span>`;
    rcPaint();
    const cards = [];
    for (let i = 0; i < ram.len; i++) {
      const d = add(ram.s, i), t = window.HX.prayer && window.HX.prayer.times ? await window.HX.prayer.times(k, d) : null;
      cards.push(`<div class="kl-rd${dd(now, d) === 0 ? ' now' : ''}"><span class="kl-rn">${i + 1}</span><span class="kl-rg">${DAYS[d.getDay()]}<br>${gs(d)}</span>
        <span class="kl-rt"><small>Imsaku</small><b>${t ? t.imsak : '--:--'}</b></span><span class="kl-rt"><small>Iftari</small><b>${t ? t.akshami : '--:--'}</b></span></div>`);
    }
    $('#klRam').innerHTML = cards.join('');
    const on = $('#klRam .now'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  // 12 months
  $('#klMonths').innerHTML = ms.map(x => {
    const ns = NOTES.filter(n => n[0] === x.m);
    return `<article class="kl-m${ns.length > 2 ? ' wide' : ''}${x.m === h.m ? ' now' : ''}${[1, 7, 11, 12].includes(x.m) ? ' haram' : ''}" data-m="${x.m}">
      <span class="kl-mn">${x.m}</span><span class="kl-ma" lang="ar">${MON[x.m - 1][1]}</span>
      <b class="kl-mt">${esc(MON[x.m - 1][0])}</b>
      <span class="kl-md">${gs(x.s)} – ${gs(x.e, 1)} · ${x.len} ditë</span>
      ${ns.length ? `<ul>${ns.map(n => `<li><b>${n[1] ? n[1] + ' ' + MON[x.m - 1][0] + ': ' : ''}${esc(n[2])}</b><small>${esc(n[3])}</small></li>`).join('')}</ul>` : '<p class="kl-mx">Pa ditë të veçanta në Sunet.</p>'}
    </article>`;
  }).join('');
  // the row is only as high as the months that are seen now (no big empty place under the short ones)
  const mb = $('#klMonths'), see = new Map(); if (window.klIO) window.klIO.disconnect();
  if (window.IntersectionObserver) { const io = window.klIO = new IntersectionObserver(L => { L.forEach(x => x.isIntersecting ? see.set(x.target, x.boundingClientRect.height) : see.delete(x.target)); if (see.size) mb.style.height = Math.ceil(Math.max(...see.values()) + 18) + 'px'; }, { root: mb, rootMargin: '900px 0px', threshold: .15 }); mb.querySelectorAll('.kl-m').forEach(x => io.observe(x)); }
  const cur = $('#klMonths .now'); if (cur) $('#klMonths').scrollLeft = cur.offsetLeft - 16;
  // important days that still come (this year and the next)
  const ev = [];
  [h.y, h.y + 1].forEach(y => { const M = y === h.y ? ms : monthsOf(y);
    NOTES.filter(n => n[1]).forEach(n => { const mo = M.find(x => x.m === n[0]); if (!mo) return; const d = add(mo.s, n[1] - 1), l = dd(now, d);
      if (l >= 0) ev.push({ d, l, t: n[2], r: n[3], h: `${n[1]} ${MON[n[0] - 1][0]} ${y}` }); }); });
  ev.sort((a, b) => a.d - b.d);
  $('#klDays').innerHTML = ev.slice(0, 10).map(e => `<li><span class="kl-dd"><b>${e.d.getDate()}</b>${(window.HX.t || (x => x))(GM[e.d.getMonth()]).slice(0, 3)}</span>
    <span class="kl-dt"><b>${esc(e.t)}</b><small>${esc(e.h)} · ${esc(e.r)}</small></span><span class="kl-dl">${e.l === 0 ? 'sot' : e.l === 1 ? 'nesër' : 'pas ' + e.l + ' ditësh'}</span></li>`).join('');
  $('#klSrc').textContent = H.SRC && H.SRC[0] !== '_' ? H.SRC : '';
  built = true;
}
window.HX.kalendariOpen = open;
// one card on Kreu (user 12 Dec 2026: "mgjit sa ka deri në Ramazan + kalendarin islam vendose mirë"):
// today's hijri date + live countdown to Ramadan (days/hours/min/sec) + link to the full calendar
function kreuCard() {
  const el = document.getElementById('tKl'); if (!el) return;
  const now = day0(new Date()), h = hOf(now); if (!h) return;
  const ry = h.m > 9 ? h.y + 1 : h.y, rs = startOf(ry, 9), re = startOf(ry, 10);
  const inR = rs && re && now >= rs && now < re;
  const box = inR ? `<b class="kk-in">Dita ${dd(rs, now) + 1} e Ramazanit</b>`
    : `<div class="kk-rc" data-rc="box">${[['D', 'ditë'], ['H', 'orë'], ['M', 'min'], ['S', 'sek']].map(([u, l]) => `<span><b data-u="${u}">--</b><small>${l}</small></span>`).join('')}</div>`;
  const when = rs && !inR ? `Agjërimi i parë: ${DAYS[rs.getDay()]}, ${gs(rs, 1)} · In&nbsp;sha'&nbsp;Allah` : '';
  el.innerHTML = `<div class="kk">
    <div class="kk-top"><span class="kk-d"><small>Sot sipas hixhretit</small><b>${h.day} ${esc(MON[h.m - 1][0])} ${h.y}</b></span><span class="kk-ar" lang="ar" dir="rtl">${MON[h.m - 1][1]}</span></div>
    <div class="kk-mid"><div class="kk-h"><span>${inR ? 'Ramazani' : 'Deri në'}</span><em>${inR ? 'Mubarek' : 'Ramazan'}</em></div>${box}${when ? `<p class="kk-w">${when}</p>` : ''}</div>
    <a class="kk-go" href="#kalendari"><span class="kl-eic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M14.6 13.2a2.6 2.6 0 1 0 1.2 4.2 3 3 0 0 1-1.2-4.2z"/></svg></span><span class="kk-gt"><b>Kalendari islam</b><small>12 muajt · ditët e rëndësishme</small></span><span class="kk-arr" aria-hidden="true">→</span></a>
  </div>`;
  rcPaint();
}
kreuCard();
/* user 5 Dec: count down to Ramadan with days, hours, minutes and seconds. Ramadan starts (its first night)
   with the Akshami of the evening before the first fast, in the user's city (takvim). */
var rT = null;
async function rcTarget() {
  const now = day0(new Date()), h = hOf(now); if (!h) return null;
  const ry = h.m > 9 ? h.y + 1 : h.y, rs = startOf(ry, 9); if (!rs) return null;
  const eve = add(rs, -1); let hh = 17, mm = 0;
  try { const t = await window.HX.prayer.times(null, eve); if (t && t.akshami) [hh, mm] = t.akshami.split(':').map(Number); } catch (e) {}
  const at = new Date(eve); at.setHours(hh, mm, 0, 0);
  return { at: at.getTime(), time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` };
}
const p2 = n => String(n).padStart(2, '0');
function rcPaint() {
  if (!rT) return;
  let s = Math.max(0, Math.floor((rT.at - Date.now()) / 1000));
  const D = Math.floor(s / 86400); s %= 86400; const v = { D, H: p2(Math.floor(s / 3600)), M: p2(Math.floor(s % 3600 / 60)), S: p2(s % 60) };
  document.querySelectorAll('[data-rc]').forEach(e => {
    if (!e.closest('.view.on')) return;                        // hidden page: nothing to do (no offsetParent: that forced a full layout every second)
    if (e.dataset.rc === 'box') e.querySelectorAll('[data-u]').forEach(b => { const x = String(v[b.dataset.u]); if (b.textContent !== x) b.textContent = x; });
    else e.textContent = `${D} ditë ${v.H}:${v.M}:${v.S}`;
  });
  const w = document.getElementById('klRamWhen'); if (w && !w.dataset.t) { w.dataset.t = 1; w.textContent = w.textContent.replace('me akshamin', `me akshamin (${rT.time})`); }
}
rcTarget().then(t => { rT = t; rcPaint(); });
setInterval(() => { if (!document.hidden) rcPaint(); }, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') kreuCard(); });
// the page opened directly on the calendar: app.js routed before this file came (30 Dec 2026: the page stayed empty)
if (location.hash === '#kalendari') open();
})();
