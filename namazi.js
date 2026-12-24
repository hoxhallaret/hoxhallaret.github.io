/* Kohët e namazit për Maqedoninë e Veriut: tabelat e ezani.app 2026–2027 (të njëjtat si te aplikacioni "Kohët" që përdor përdoruesi).
   Asgjë nuk llogaritet, përveç Sabahut = 30 minuta para lindjes së diellit (si te ai aplikacion). Ditët që mungojnë shfaqen "Mungon". */
(() => {
const { $, esc, store } = window.HX;
const IDX = window.TKI || {};
const NAMES = [['imsak', 'Imsaku'], ['sabah', 'Sabahu'], ['lindja', 'Lindja e diellit'], ['dreka', 'Dreka'], ['ikindia', 'Ikindia'], ['akshami', 'Akshami'], ['jacia', 'Jacia']];
const PRAY = ['sabah', 'dreka', 'ikindia', 'akshami', 'jacia'];
const IC = {
  // own icons (29 Nov): night with stars, dawn glow, sunrise, noon sun, stick + long shadow (Asr), sunset, dome under stars
  imsak: '<path d="M15.5 15.8A6.5 6.5 0 0 1 9.2 6.5a6.5 6.5 0 1 0 6.3 9.3Z"/><path d="M17 4.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="currentColor"/><circle cx="20" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14" cy="3.2" r=".7" fill="currentColor" stroke="none"/>',
  sabah: '<path d="M2.5 17.5h19"/><path d="M7.5 17.5a4.5 4.5 0 0 1 9 0" stroke-dasharray="1.6 2.2"/><path d="M5 21h14" opacity=".6"/><circle cx="6" cy="6" r=".9" fill="currentColor" stroke="none"/><circle cx="18" cy="5" r=".9" fill="currentColor" stroke="none"/>',
  lindja: '<path d="M5 16a7 7 0 0 1 14 0"/><path d="M3 19h18M7 21.5h10M12 4v2M4.9 8.9l1.4 1.4M19.1 8.9l-1.4 1.4"/>',
  dreka: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ikindia: '<circle cx="5.5" cy="6" r="2.6" fill="currentColor" stroke="none"/><path d="M2.5 20h19"/><path d="M9 20V10.5"/><path d="M9 20l11-2.2" stroke-width="3.2" opacity=".45"/>',
  akshami: '<path d="M5 16a7 7 0 0 1 14 0"/><path d="M3 19h18M7 21.5h10"/><path d="M12 3.5v5m0 0-2-2m2 2 2-2"/>',
  jacia: '<path d="M4 20.5h16"/><path d="M6.5 20.5v-4.5a5.5 5.5 0 0 1 11 0v4.5"/><path d="M12 10.5V8.5"/><circle cx="12" cy="7.6" r=".9" fill="currentColor" stroke="none"/><path d="M5 4.5l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z" fill="currentColor"/><circle cx="19" cy="4" r=".8" fill="currentColor" stroke="none"/><circle cx="16" cy="2.6" r=".6" fill="currentColor" stroke="none"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const MO = ['Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor', 'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'];
const DY = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'];
const loaded = {};
let city = store.get('tkCity', null), day = new Date(), built = false, timer = null;

const pad = n => String(n).padStart(2, '0');
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fromMin = m => `${pad(Math.floor(((m % 1440) + 1440) % 1440 / 60))}:${pad(((m % 60) + 60) % 60)}`;
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
/* user 24 Dec 2026: Mekë, Medinë, Amerikë (tools/build_meke_amerike.py). These cities have "z" (time zone): somebody who looks at them
   from another country sees the right "sa ka deri në…" and gets the notifications at the right moment. Cities without "z" work as before (shift 0). */
const zc = {};
function zShift(k) {   // ms: clock in the city minus clock of this phone
  const z = (IDX[k] || {}).z; if (!z) return 0;
  const mi = Math.floor(Date.now() / 60000), o = zc[z]; if (o && o[0] === mi) return o[1];
  let v = 0;
  try { const d = new Date(mi * 60000), p = {}; new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).forEach(x => { p[x.type] = +x.value; });
    v = new Date(p.year, p.month - 1, p.day, p.hour % 24, p.minute).getTime() - d.getTime(); } catch (e) {}
  zc[z] = [mi, v]; return v;
}
const cityNow = k => new Date(Date.now() + zShift(k));
const NOTE = { saudi: ['Kohët sipas metodës së kalendarit Umm el-Kura. Imsaku dhe Sabahu hyjnë në të njëjtën kohë. Në Ramazan, Jacia hyn 2 orë pas Akshamit.', 'Времињата се според методот на календарот Ум ел-Кура. Имсак и Сабах влегуваат во исто време. Во Рамазан, Јација влегува 2 часа по Акшам.'],
  usa: ['Kohët sipas Këshillit të Fikhut të Amerikës së Veriut (15°). Imsaku dhe Sabahu hyjnë në të njëjtën kohë.', 'Времињата се според Советот за фикх на Северна Америка (15°). Имсак и Сабах влегуваат во исто време.'] };
let note0 = null;
function nearestCity(lat, lon) { let best = null, bd = 1e9; for (const [k, c] of Object.entries(IDX)) { const d = km(lat, lon, c.lat, c.lon); if (d < bd) { bd = d; best = k; } } return best; }
function defaultCity() {
  const l = store.get('loc', null); if (l && l.lat) return nearestCity(l.lat, l.lon);
  return IDX.struge ? 'struge' : Object.keys(IDX)[0];
}
function loadCity(k) {
  if (window.TK && window.TK[k]) return Promise.resolve(window.TK[k]);
  if (loaded[k]) return loaded[k];
  return loaded[k] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = `data/takvim/${k}.js?v=2`; s.onload = () => ok(window.TK[k]); s.onerror = no; document.head.appendChild(s); });
}
// user 5 Dec: on refresh the times came ~2 s late (the city table is a separate script) -> this month + next month of the
// chosen city are kept on the phone and used at once; the full table still loads for other months
const tkc = () => store.get('tkc', null);
function tkcSave(k, tk) { try { const d = new Date(), a = ym(d), d2 = new Date(d.getFullYear(), d.getMonth() + 1, 1), b = ym(d2), o = tkc();
  if (o && o.k === k && o.m[a] && (o.m[b] || !tk[b])) return; store.set('tkc', { k, m: { [a]: tk[a], [b]: tk[b] } }); } catch (e) {} }
async function timesFor(k, d) {
  const cc = tkc(), cm = cc && cc.k === k && cc.m[ym(d)];
  const tk = cm ? null : await loadCity(k), m = cm || (tk && tk[ym(d)]), row = m && m[d.getDate() - 1];
  if (tk) tkcSave(k, tk);
  else if (!loaded[k]) setTimeout(() => loadCity(k).then(t => t && tkcSave(k, t)).catch(() => {}), 2500);
  if (!row) return null;
  const [imsak, lindja, dreka, ikindia, akshami, jacia] = row.split(' ');
  // Sabahu as in the user's app (screenshots 29 Nov): Maqedonia = 30 min before sunrise, Shqipëria = 30 min after Imsak.
  const c = (IDX[k] && IDX[k].c) || 'northmacedonia';
  const sabah = c === 'saudi' || c === 'usa' ? imsak : c === 'northmacedonia' ? fromMin(toMin(lindja) - 30) : fromMin(toMin(imsak) + 30);   // Shqipëria + Kosova: Imsak + 30 (Prishtina checked 29 Nov); diaspora (7 Dec, ezani tables) also Imsak + 30
  return { imsak, sabah, lindja, dreka, ikindia, akshami, jacia };
}
// next prayer from now (today, else tomorrow's Sabahu)
async function nextPrayer(k = city || defaultCity()) {
  const now = cityNow(k), t = await timesFor(k, now); if (!t) return null;
  const cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  for (const p of PRAY) { if (!t[p]) continue; const m = toMin(t[p]); if (m > cur) return { key: p, name: label(p, now), time: t[p], at: m, day: now, place: IDX[k].n }; }
  const tm = new Date(now); tm.setDate(tm.getDate() + 1); const t2 = await timesFor(k, tm); if (!t2) return null;
  const first = PRAY.find(p => t2[p]); return { key: first, name: label(first, tm), time: t2[first], at: toMin(t2[first]) + 1440, day: tm, place: IDX[k].n };
}
const label = (p, d) => p === 'dreka' && d.getDay() === 5 ? 'Xhumaja' : (NAMES.find(n => n[0] === p) || [, p])[1];
const deriNe = { sabah: 'deri në Sabah', dreka: 'deri në Drekë', ikindia: 'deri në Ikindi', akshami: 'deri në Aksham', jacia: 'deri në Jaci' };

function arc(t, isToday) {
  // the day as the sun's path: Imsaku on the left, Jacia on the right
  const a = toMin(t.imsak), b = toMin(t.jacia), W = 320, H = 170, cx = 160, cy = 160, r = 140;
  const pos = m => { const f = Math.min(1, Math.max(0, (m - a) / (b - a))), ang = Math.PI * (1 - f); return [cx + r * Math.cos(ang), cy - r * Math.sin(ang)]; };
  const now = cityNow(city), nm = now.getHours() * 60 + now.getMinutes();
  const dots = NAMES.filter(([k]) => t[k]).map(([k]) => { const [x, y] = pos(toMin(t[k])); return `<circle class="ad ${PRAY.includes(k) ? '' : 'mi'}" data-k="${k}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${PRAY.includes(k) ? 6.5 : 4}"/>`; }).join('');
  let sun = '';
  if (isToday && nm >= a && nm <= b) { const [x, y] = pos(nm); sun = `<circle class="asun" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11"/>`; }
  const done = isToday ? Math.min(1, Math.max(0, (nm - a) / (b - a))) : 0;
  return `<svg viewBox="0 0 ${W} ${H}" class="tkarc" aria-hidden="true">
    <path class="atrack" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}"/>
    <path class="adone" pathLength="1" style="stroke-dasharray:${done} 1" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}"/>
    <line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" class="ahor"/>${dots}${sun}</svg>`;
}
async function render() {
  if (!city) city = defaultCity();
  { const eb = document.querySelector('#v-namazi .eyebrow'), cc = (IDX[city] || {}).c; if (eb && cc && window.TKC) { const far = zShift(city), n = cityNow(city); eb.textContent = (window.HX.t || (x => x))(window.TKC[cc] || '') + ' · ' + (far ? (window.HX.lang === 'mk' ? 'таму е ' : 'atje ora ') + pad(n.getHours()) + ':' + pad(n.getMinutes()) : day.getFullYear()); }
    const nt = document.querySelector('#v-namazi .tkpaper > .tknote'); if (nt) { if (note0 === null) note0 = nt.textContent; nt.textContent = NOTE[cc] ? NOTE[cc][window.HX.lang === 'mk' ? 1 : 0] : note0; } }   // country of the chosen city (7 Dec: diaspora)
  $('#tkCity').value = city;
  const t = await timesFor(city, day), today = cityNow(city), isToday = day.toDateString() === today.toDateString();
  $('#tkDate').textContent = isToday ? `Sot · ${day.getDate()} ${MO[day.getMonth()]} ${day.getFullYear()}` : `${DY[day.getDay()]}, ${day.getDate()} ${MO[day.getMonth()]} ${day.getFullYear()}`;
  $('#tkToday').hidden = isToday;
  if (!t) { $('#tkArc').innerHTML = ''; $('#tkList').innerHTML = '<p class="tkmiss">Mungon takvimi për këtë ditë.</p>'; return; }
  $('#tkArc').innerHTML = arc(t, isToday);
  const n = isToday ? await nextPrayer(city) : null, nk = n && n.day.toDateString() === day.toDateString() ? n.key : '';
  document.querySelectorAll('#tkArc .ad').forEach(c => c.classList.toggle('on', c.dataset.k === nk));
  $('#tkCount').hidden = !isToday;
  $('#tkList').innerHTML = NAMES.map(([k]) => `<div class="tktile${k === nk ? ' next' : ''}${PRAY.includes(k) ? '' : ' minor'}">
      <span class="tki">${icon(k)}</span><span class="tkn">${esc(label(k, day))}</span><b class="tkt">${t[k] || '—'}</b></div>`).join('');
}
function tick() {
  nextPrayer(city).then(n => {
    const el = $('#tkCount'); if (!el) return;
    if (!n) { el.innerHTML = '<b>—</b><span>Mungon takvimi</span>'; return; }
    const now = cityNow(city), cur = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    let s = Math.max(0, n.at * 60 - cur); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60;
    el.innerHTML = `<b>${pad(h)}:${pad(m)}<sup>${pad(s)}</sup></b><span>${deriNe[n.key] || ''} · ${esc(n.place)}</span>`;
    el.dataset.k = n.key; $('#tkCountIc').innerHTML = icon(n.key);
  });
}
function build() {
  built = true;
  const TKC = window.TKC || { northmacedonia: 'Maqedonia e Veriut' };
  $('#tkCity').innerHTML = Object.keys(TKC).map(ck => `<optgroup label="${esc((window.HX.t || (x => x))(TKC[ck]))}">` + Object.entries(IDX).filter(([, c]) => (c.c || 'northmacedonia') === ck)
    .sort((a, b) => a[1].n.localeCompare(b[1].n, 'sq')).map(([k, c]) => `<option value="${k}">${esc(c.n)}</option>`).join('') + '</optgroup>').join('');
  $('#tkCity').onchange = e => { const was = day.toDateString() === cityNow(city).toDateString(); city = e.target.value; if (was) day = cityNow(city); store.set('tkCity', city); render(); tick(); ntfUI(); scheduleNotifs(); };
  $('#tkPrev').onclick = () => { day.setDate(day.getDate() - 1); render(); };
  $('#tkNext').onclick = () => { day.setDate(day.getDate() + 1); render(); };
  $('#tkToday').onclick = () => { day = cityNow(city); render(); };
  $('#tkGps').onclick = () => {
    if (!navigator.geolocation) return window.HX.toast('Telefoni nuk e lejon lokacionin');
    navigator.geolocation.getCurrentPosition(p => { city = nearestCity(p.coords.latitude, p.coords.longitude); store.set('tkCity', city); render(); tick(); window.HX.toast('Qyteti më i afërt: ' + IDX[city].n); },
      () => window.HX.toast('Lokacioni nuk u lejua. Zgjidhe qytetin nga lista.'), { timeout: 15000, maximumAge: 6e5 });
  };
}
window.HX.nextPrayer = nextPrayer;
/* ---------- prayer-time notifications (iPhone + Android app): scheduled on the phone, works offline ---------- */
const ntf = () => Object.assign({ on: true, vib: false, dhikr: true, d16: true, sal: true, kehf: true }, store.get('ntf', {}));   // ON by default, SILENT (no sound, no vibration) — user 29 Nov
/* user 5 Dec: 3 new reminders. Texts are ONLY Qur'an (Nahi, from the app's own data) and hadiths with their reference
   and grade (no own wording). 16:00 every day: one ayah or hadith about dhikr, a different one each day. */
const D16_AY = [[33, [41, 42]], [13, [28]], [2, [152]], [76, [25]], [7, [205]], [63, [9]], [87, [14, 15]]];
let d16pool = null;
async function d16Pool() {
  if (d16pool) return d16pool;
  const QM = (window.QM && window.QM.s) || [], out = [];
  for (const [n, vs] of D16_AY) {
    try {
      const r = await fetch(`data/quran/sq/${n}.json`); const a = await r.json();
      let t = vs.map(v => a[v - 1]).join(' ').replace(/[”"]\s*$/, '').trim(); t = t[0].toUpperCase() + t.slice(1);
      const sq = (QM.find(x => x.n === n) || {}).sq || '';
      out.push({ t: `«${t}»`, r: `${sq} ${vs.length > 1 ? vs[0] + '–' + vs[vs.length - 1] : vs[0]}`, hash: `mushaf-${(QM.find(x => x.n === n) || {}).p || 1}`, ay: 1 });
    } catch (e) {}
  }
  ((window.C && window.C.H) || []).filter(h => h.tp === 'dhikri' && h.id !== 'buhariu-6410').forEach(h => out.push({
    t: `I Dërguari i Allahut ﷺ ${h.in} «${h.t.replace(/<[^>]+>/g, '')}»`, r: `${h.src.join(', ')} · ${h.gr}`, hash: 'hadithe' }));
  // ayah, hadith, ayah, hadith … so two days in a row are never the same kind
  const ay = out.filter(x => x.ay), ha = out.filter(x => !x.ay), mix = [];
  for (let i = 0; i < Math.max(ay.length, ha.length); i++) { if (ay[i]) mix.push(ay[i]); if (ha[i]) mix.push(ha[i]); }
  return (d16pool = mix);
}
// Thursday night (20 min after Akshami): salavat + El-Ahzab 56 (Nahi). Friday 09:00: El-Kehf + the hadith in Arabic
// (no published Albanian translation found, so no own wording), Albani: Sahih el-Xhami 6470, Irwa 626.
const JUM = window.HX_JUM = {
  sal: { t: '«Vërtet, Allahu e bekon të Dërguarin dhe engjëjt e Tij luten për atë. O besimtarë, lutuni për atë dhe përshëndeteni me “selam”!»', r: 'El-Ahzab 56' },
  kehf: { t: '«مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»', r: 'Hakimi, Bejhakiu · Sahih sipas Albanit, Sahih el-Xhami 6470' },
};
// Android: the sound was switched with the button on a notification -> the app follows it (user 5 Dec)
if (typeof window.HX_NVIB === 'boolean') { const s0 = ntf(); if (s0.vib !== window.HX_NVIB) { s0.vib = window.HX_NVIB; store.set('ntf', s0); } }
async function scheduleNotifs() {
  if (!window.HX_APP || !window.webkit || !window.webkit.messageHandlers || !window.webkit.messageHandlers.hx) return;
  const st = ntf(), k = city || defaultCity();
  scheduleNotifs.last = Date.now();
  if (!st.on) { window.webkit.messageHandlers.hx.postMessage({ t: 'notif', on: false }); return; }
  const items = [], now = Date.now();
  const AND = !!window.HX_ANDROID, DAYS = AND ? 30 : 13, CAP = AND ? 250 : 60;   // Android keeps a month, iPhone at most 64
  for (let i = 0; i < DAYS && items.length < CAP + 20; i++) {
    const d = cityNow(k); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
    let t = null; try { t = await timesFor(k, d); } catch (e) {} if (!t) continue;
    const mk = window.HX.lang === 'mk', dn = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
    const add = (dt, o) => { if (dt.getTime() > now + 30000) items.push(Object.assign({ at: Math.floor(dt.getTime() / 1000) }, o)); };
    if (st.d16 !== false) {
      const pool = await d16Pool();
      if (pool.length) { const x = pool[dn % pool.length], at = new Date(d); at.setHours(16, 0, 0, 0);
        add(at, { title: mk ? 'Спомни го Аллах' : 'Përmende Allahun', body: `${x.t}\n(${x.r})`, hash: x.hash, icon: 'dhikre' }); }
    }
    if (st.sal !== false && d.getDay() === 4 && t.akshami) {
      const [h, m] = t.akshami.split(':').map(Number), at = new Date(d); at.setHours(h, m + 20, 0, 0); at.setTime(at.getTime() - zShift(k));
      add(at, { title: mk ? 'Ноќта на џума: салават' : 'Nata e xhuma: dërgo salavat',
        body: `اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ\nAllahum-me sal-li ala Muhamedin ﷺ\n\n${JUM.sal.t}\n(${JUM.sal.r})`, hash: 'numeruesi-salavat', icon: 'dhikrm' });
    }
    if (st.kehf !== false && d.getDay() === 5) {
      const at = new Date(d); at.setHours(9, 0, 0, 0);
      add(at, { title: mk ? 'Џума: прочитај ја сурата Ел-Кехф' : 'Xhuma: lexo suren El-Kehf',
        body: `${JUM.kehf.t}\n(${JUM.kehf.r})`, hash: 'mushaf-293', icon: 'logo' });
    }
    for (const p of PRAY) {
      if (!t[p]) continue;
      const [h, m] = t[p].split(':').map(Number), at = new Date(d); at.setHours(h, m, 0, 0); at.setTime(at.getTime() - zShift(k));
      const T = window.HX.t || (x => x);
      const fri = d.getDay() === 5;
      const name = (mk ? { sabah: 'Сабах', dreka: fri ? 'Џума' : 'Пладне', ikindia: 'Икиндија', akshami: 'Акшам', jacia: 'Јација' }
        : { sabah: 'Sabahu', dreka: fri ? 'Xhumaja' : 'Dreka', ikindia: 'Ikindia', akshami: 'Akshami', jacia: 'Jacia' })[p];
      const place = T(IDX[k].n);
      // notification (30 Nov, user's design): logo, small "EZANI PO THËRRET", the prayer's name big in the middle,
      // our own prayer icon (img/notif/<icon>.png) instead of emoji
      const title = `${name} ${t[p]}`;
      const kicker = mk ? 'ЕЗАНОТ ПОВИКУВА' : 'EZANI PO THËRRET';
      // morning dhikr reminder right after the Sabah prayer: 15 min after its time (user 30 Nov); opens the morning dhikr
      if (p === 'sabah' && st.dhikr !== false) {
        const b = new Date(at.getTime() + 15 * 60000);
        if (b.getTime() > now + 30000) items.push({ at: Math.floor(b.getTime() / 1000), hash: 'dhikri',
          title: mk ? 'Утрински зикр' : 'Dhikri i mëngjesit', icon: 'dhikrm',
          body: mk ? 'По сабах намазот, време е за утринскиот зикр.' : 'Pas namazit të sabahut, koha për dhikrin e mëngjesit.',
          kicker: mk ? 'ПО САБАХ НАМАЗОТ' : 'PAS NAMAZIT TË SABAHUT', big: mk ? 'Утрински зикр' : 'Dhikri i mëngjesit',
          sub: mk ? 'Време е за утринскиот зикр' : 'Koha për dhikrin e mëngjesit' });
      }
      // evening dhikr reminder 30 minutes before Akshami (user 29 Nov); tapping it opens the evening dhikr
      if (p === 'akshami' && st.dhikr !== false) {
        const b = new Date(at.getTime() - 30 * 60000);
        if (b.getTime() > now + 30000) items.push({ at: Math.floor(b.getTime() / 1000), hash: 'dhikri',
          title: mk ? 'Вечерен зикр' : 'Dhikri i mbrëmjes', icon: 'dhikre',
          body: mk ? `За 30 минути влегува Акшам (${t[p]}). Време е за вечерниот зикр.` : `Pas 30 minutash hyn Akshami (${t[p]}). Koha për dhikrin e mbrëmjes.`,
          kicker: mk ? 'ЗА 30 МИНУТИ АКШАМ' : 'PAS 30 MINUTASH AKSHAMI', big: mk ? 'Вечерен зикр' : 'Dhikri i mbrëmjes',
          sub: mk ? `Акшам влегува во ${t[p]}` : `Akshami hyn në ${t[p]}` });
      }
      if (at.getTime() > now + 30000) items.push({ at: Math.floor(at.getTime() / 1000), title,
        body: `${mk ? 'Езанот повикува' : 'Ezani po thërret'} · ${place}`, kicker, big: name, sub: `${t[p]} · ${place}`, icon: p, ez: 1 });
    }
  }
  if (!items.length) return;   // times not readable now (e.g. no internet, city not saved): keep the alarms already set
  items.sort((a, b) => a.at - b.at);   // the phone keeps at most 64 waiting notifications: the nearest 60 go first
  window.webkit.messageHandlers.hx.postMessage({ t: 'notif', on: true, vib: st.vib, items: items.slice(0, CAP) });
}
const NX = [['dhikr', 'Dhikri i mëngjesit dhe i mbrëmjes', 'Pas Sabahut dhe 30 minuta para Akshamit'],
  ['d16', 'Kujtesë për dhikër në ora 16:00', 'Çdo ditë një ajet ose hadith tjetër'],
  ['sal', 'Salavat natën e xhuma', 'Të enjten, 20 minuta pas Akshamit'],
  ['kehf', 'Sureja El-Kehf ditën e xhuma', 'Të premten në ora 09:00']];
window.HX.NX = NX;
function ntfUI() {
  const box = document.getElementById('tkNtf'); if (!box) return;
  if (!window.HX_APP) {
    const s1 = ntf();
    box.innerHTML = `<label class="ntfrow"><span><b>Thirre ezanin kur hyn koha e namazit</b><small>${esc(IDX[city || defaultCity()].n)} · vetëm kur kjo faqe është e hapur</small></span><input type="checkbox" id="ezWeb" ${s1.webEz ? 'checked' : ''}><i></i></label>
      <div class="ezprev"><button class="btn btn-sun ezTryBtn" id="ezTry" type="button">${ezOn() ? '⏹ Ndal ezanin' : '▶ Dëgjo ezanin'}</button></div>
      <p class="tknote">Njoftimet edhe kur telefoni është i mbyllur punojnë në aplikacion (Android).</p>`;
    box.querySelector('#ezWeb').onchange = e => { const s2 = ntf(); s2.webEz = e.target.checked; store.set('ntf', s2); if (s2.webEz) ezUnlock(); window.HX.toast(s2.webEz ? 'Ezani do të thirret kur hyn koha' : 'Ezani u fik'); };
    box.querySelector('#ezTry').onclick = window.HX.ezToggle;
    return;
  }
  const st = ntf(), S = window.HX_NTFST;
  // Android: something stops the notifications (not allowed, battery saving, alarms) -> one clear button
  const miss = S && window.HX_ANDROID ? [!S.n && 'njoftimet nuk janë lejuar', !S.b && 'kursimi i baterisë mund t’i ndalë', !S.e && 'mund të vonohen disa minuta'].filter(Boolean) : [];
  if (!S && window.HX_ANDROID && !ntfUI.q) { ntfUI.q = 1; try { window.webkit.messageHandlers.hx.postMessage({ t: 'ntfState' }); } catch (e) {} }
  box.innerHTML = (st.on && miss.length ? `<div class="ntfwarn"><b>Njoftimet: ${esc(miss.join(' · '))}</b><button class="btn btn-sun" id="ntfFix">Rregulloji njoftimet</button><small>Shtyp «Lejo» në çdo pyetje që del.</small></div>` : '') + `<label class="ntfrow"><span><b>Më njofto kur hyn koha e namazit</b><small>${esc(IDX[city || defaultCity()].n)} · Sabahu, Dreka, Ikindia, Akshami, Jacia</small></span><input type="checkbox" id="ntfOn" ${st.on ? 'checked' : ''}><i></i></label>
    <div class="seg ntfseg" ${st.on ? '' : 'hidden'}><button data-vib="0" aria-pressed="${!st.vib}">Pa zë, pa vibrim</button><button data-vib="1" aria-pressed="${st.vib}">Me ezan dhe vibrim</button></div>
    <p class="tknote ntfez" ${st.on && st.vib ? '' : 'hidden'}>Kur hyn koha e namazit thirret ezani. Për ta ndalur: «Ndal ezanin» te njoftimi.</p>
    <div class="ezprev"><button class="btn btn-sun ezTryBtn" id="ezTry" type="button">${ezOn() ? '⏹ Ndal ezanin' : '▶ Dëgjo ezanin'}</button></div>
    <div class="ntfmore" ${st.on ? '' : 'hidden'}>${NX.map(([k, b, sm]) => `<label class="ntfrow ntfsm"><span><b>${b}</b><small>${sm}</small></span><input type="checkbox" data-nx="${k}" ${st[k] !== false ? 'checked' : ''}><i></i></label>`).join('')}</div>`;
  if (window.HX_WPIN) { const w = document.createElement('div'); w.className = 'wpin'; const M = window.HX.lang === 'mk';
    w.innerHTML = `<b>${M ? 'Времето на намазот на екранот' : 'Koha e namazit në ekranin e telefonit'}</b><small>${M ? 'Гледаш колку остана до следниот намаз без да ја отвориш апликацијата.' : 'Shikon sa ka mbetur deri në namazin tjetër, pa e hapur aplikacionin.'}</small><button class="btn btn-sun" type="button">${M ? 'Стави на екран' : 'Vendose në ekran'}</button>`;
    w.querySelector('button').onclick = () => window.HX.widgetPin(); box.appendChild(w); }
  box.querySelectorAll('[data-nx]').forEach(c => c.onchange = () => { const s2 = ntf(); s2[c.dataset.nx] = c.checked; store.set('ntf', s2); scheduleNotifs(); });
  box.querySelector('#ezTry').onclick = window.HX.ezToggle;
  const fx = box.querySelector('#ntfFix'); if (fx) fx.onclick = () => { try { window.webkit.messageHandlers.hx.postMessage({ t: 'ntfFix' }); } catch (e) {} };
  box.querySelector('#ntfOn').onchange = e => { const s2 = ntf(); s2.on = e.target.checked; store.set('ntf', s2); ntfUI(); scheduleNotifs(); window.HX.toast(s2.on ? 'Njoftimet u ndezën' : 'Njoftimet u fikën'); };
  box.querySelectorAll('[data-vib]').forEach(b => b.onclick = () => { const s2 = ntf(); s2.vib = b.dataset.vib === '1'; store.set('ntf', s2); ntfUI(); scheduleNotifs(); });
}
window.HX.scheduleNotifs = scheduleNotifs;
/* user 23 Dec 2026: home-screen widget "sa ka deri në Ikindi / Jaci" (Android now, iPhone app ready). The page gives the phone
   the whole table of the chosen city (as "HH:MM" per day), so the widget counts by itself for months, without internet.
   Old apps ignore the message. Sent once after opening and again when city, language or colour changed. */
const wPost = m => { try { window.webkit.messageHandlers.hx.postMessage(m); return true; } catch (e) { return false; } };
async function widgetSend() {
  if (!window.HX_APP) return;
  const k = city || defaultCity(), mk = window.HX.lang === 'mk', R = document.documentElement, pal = R.dataset.pal || 'qielli';
  const d0 = new Date(); d0.setHours(12, 0, 0, 0);
  const sig = [k, mk, pal, ym(d0), d0.getDate()].join('|'); if (widgetSend.sig === sig) return; widgetSend.sig = sig;
  const d = []; try { await loadCity(k); } catch (e) {}
  for (let i = -1; i < 400; i++) {
    const x = new Date(d0); x.setDate(x.getDate() + i);
    let t = null; try { t = await timesFor(k, x); } catch (e) {} if (!t) { if (i > 40) break; continue; }
    d.push([`${ym(x)}-${pad(x.getDate())}`, t.sabah, t.lindja, t.dreka, t.ikindia, t.akshami, t.jacia].join(' '));
  }
  if (d.length < 2) { widgetSend.sig = ''; return; }          // times not readable now: the widget keeps what it has
  const cs = getComputedStyle(R), v = (n, f) => pal === 'zeze' ? f[1] : (cs.getPropertyValue(n).trim() || f[0]);
  wPost({ t: 'widget', city: (window.HX.t || (x => x))(IDX[k].n), bg: v('--p5-0E3A5A', ['#0E3A5A', '#000000']), ac: v('--p5-86BFDF', ['#86BFDF', '#FFFFFF']), d,
    n: mk ? ['Сабах', 'Изгрејсонце', 'Пладне', 'Икиндија', 'Акшам', 'Јација', 'Џума'] : ['Sabahu', 'Lindja', 'Dreka', 'Ikindia', 'Akshami', 'Jacia', 'Xhumaja'],
    to: mk ? ['до Сабах', '', 'до Пладне', 'до Икиндија', 'до Акшам', 'до Јација', 'до Џума'] : [deriNe.sabah, '', deriNe.dreka, deriNe.ikindia, deriNe.akshami, deriNe.jacia, 'deri në Xhuma'] });
}
window.HX.widgetSend = widgetSend;
window.HX.widgetPin = () => { widgetSend.sig = ''; widgetSend().then(() => wPost({ t: 'widgetPin' })); };
setTimeout(() => { widgetSend().catch(() => {}); }, 3000);
// leaving the app (city, language or colour may be new) or coming back on another day
document.addEventListener('visibilitychange', () => { widgetSend().catch(() => {}); });

/* user 9 Dec 2026: "kur të thirret ezani, nëse e bëjnë me zë, të thirret ky ezan" — his chosen recording (audio/ezan.mp3).
   In the Android / iPhone app the phone plays it with the notification. On the website (and the iPhone home-screen
   version) it can only play while the page is open: a 5-second check, once per prayer, with a bar to stop it. */
let ezA = null, ezDay = '', ezT = null;
const ezOn = () => !!(ezA && !ezA.paused);
function ezBar(txt) {
  let b = document.getElementById('ezBar');
  if (!txt) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'ezBar'; b.className = 'upd'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  const mk = window.HX.lang === 'mk';
  b.innerHTML = `<div class="upd-t"><b>${esc(txt)}</b><span>${mk ? 'Езанот повикува' : 'Ezani po thërret'}</span></div><div class="upd-b"><button type="button" class="upd-go">⏹ ${mk ? 'Запри го езанот' : 'Ndal ezanin'}</button></div>`;
  b.querySelector('button').onclick = ezStop;
}
function ezStop() { ezWant = false; if (ezA) { ezA.pause(); try { ezA.currentTime = 0; } catch (e) {} } ezBar(''); ezSync(); }
// the Android app does not carry audio/ (kept small; the phone has its own copy for the notification):
// if the app cannot give the file, it comes from the site (the apps allow sound without a second tap)
const EZ_WEB = 'https://hoxhallaret.github.io/audio/ezan.mp3';
let ezWant = false;
function ezMake() {
  if (ezA) return;
  ezA = new Audio('audio/ezan.mp3'); ezA.preload = 'auto';
  ezA.onended = () => { ezWant = false; ezBar(''); ezSync(); };
  ezA.onerror = () => { if (!window.HX_APP || ezA.src === EZ_WEB) return; ezA.src = EZ_WEB; if (ezWant) { const p = ezA.play(); if (p && p.catch) p.catch(() => {}); } };
}
// every "Dëgjo ezanin" button (Namazi page, Cilësimet) shows the same state
function ezSync() { const mk = window.HX.lang === 'mk', t = ezOn() ? (mk ? '⏹ Запри го езанот' : '⏹ Ndal ezanin') : (mk ? '▶ Слушни го езанот' : '▶ Dëgjo ezanin'); document.querySelectorAll('.ezTryBtn').forEach(b => { b.textContent = t; }); }
window.HX.ezSync = ezSync;
window.HX.ezToggle = () => { if (ezOn()) ezStop(); else ezPlay('', ''); ezSync(); };
function ezPlay(name, time) {
  ezMake(); ezWant = true;
  try { ezA.currentTime = 0; } catch (e) {}
  ezA.muted = false;
  const pr = ezA.play(); if (pr && pr.catch) pr.catch(() => {});
  ezBar(name ? `${name} ${time}` : 'Ezani');
}
// Safari/Chrome play sound only after a tap: the tap on the switch prepares the player for later
function ezUnlock() {
  ezMake();
  ezA.muted = true; const pr = ezA.play(); if (pr && pr.then) pr.then(() => { ezA.pause(); ezA.muted = false; ezA.currentTime = 0; }).catch(() => { ezA.muted = false; });
}
async function ezCheck() {
  if (window.HX_APP || !ntf().webEz) return;
  const now = cityNow(city || defaultCity()), key = now.toDateString() + '|' + (city || defaultCity());
  if (ezDay !== key) { ezDay = key; ezT = await timesFor(city || defaultCity(), new Date(now.getFullYear(), now.getMonth(), now.getDate())); }
  if (!ezT) return;
  const m = now.getHours() * 60 + now.getMinutes();
  for (const p of PRAY) {
    if (!ezT[p] || m < toMin(ezT[p]) || m > toMin(ezT[p]) + 1) continue;
    const id = now.toDateString() + p;
    if (store.get('ezDone', '') === id) return;
    store.set('ezDone', id);
    const mkN = { sabah: 'Сабах', dreka: now.getDay() === 5 ? 'Џума' : 'Пладне', ikindia: 'Икиндија', akshami: 'Акшам', jacia: 'Јација' };
    ezPlay(window.HX.lang === 'mk' ? mkN[p] : label(p, now), ezT[p]); return;
  }
}
setInterval(ezCheck, 5000);
/* user 18 Dec 2026: a friend got the same notification ("Dreka") 3-4 times. Cause: the Android app (APK <= 101) re-arms its
   stored list on every return to the app WITHOUT clearing it first, so the numbers shift and one prayer is armed 2-4 times.
   The app tells the page on every return (ntfState); sending the list again clears every alarm first (cancelAll + arm),
   so one alarm per notification is left. At most once a minute, light, never blocks. */
function ntfRefresh() {
  if (!window.HX_ANDROID || !ntf().on || !store.get('onb', false)) return;
  if (Date.now() - (scheduleNotifs.last || 0) < 60000) return;
  scheduleNotifs.last = Date.now();
  setTimeout(() => { scheduleNotifs().catch(() => {}); }, 700);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ntfRefresh(); });
window.HX.ntfState = () => { ntfRefresh(); const S = window.HX_NTFST; if (S && typeof S.vib === 'boolean') { const s0 = ntf(); if (s0.vib !== S.vib) { s0.vib = S.vib; store.set('ntf', s0); } } if (built) ntfUI(); };
window.HX.prayer = {
  cities: () => IDX, countries: () => window.TKC || {},
  city: () => city || defaultCity(),
  setCity: k => { if (!IDX[k]) return; city = k; store.set('tkCity', k); if (built) { render(); tick(); ntfUI(); } },
  nearest: (lat, lon) => nearestCity(lat, lon),
  times: (k, d) => timesFor(k || city || defaultCity(), d),
  setNotif: (on, vib) => { store.set('ntf', Object.assign(ntf(), { on, vib })); if (built) ntfUI(); return scheduleNotifs(); },
  setDhikr: v => { store.set('ntf', Object.assign(ntf(), { dhikr: v })); return scheduleNotifs(); },
  setNx: (k, v) => { store.set('ntf', Object.assign(ntf(), { [k]: v })); if (built) ntfUI(); return scheduleNotifs(); },
  ntf,
};
// refresh the schedule every time the app opens
setTimeout(() => { if (ntf().on && store.get('onb', false)) scheduleNotifs(); }, 1500);   // after the first-run steps

// user 1 Dec 22:15: keyboard look rejected for the Kreu -> back to the original design
// today's times as sky-coloured cards on the Kreu (29 Nov)
const T = s => (window.HX.t ? window.HX.t(s) : s);
async function homeTimes() {
  const el = document.getElementById('heroTimes'); if (!el) return;
  const k = city || defaultCity(), now = cityNow(k), t = await timesFor(k, now); if (!t) { el.hidden = true; return; }
  const n = await nextPrayer(k), nk = n && n.day.toDateString() === now.toDateString() ? n.key : '';
  // user 5 Dec: "deri në Aksham 08:26" with seconds (app.js npPaint counts it down every second)
  const mk = window.HX.lang === 'mk', fri = n && n.day.getDay() === 5;
  const nm = n ? (mk ? { sabah: 'Сабах', dreka: fri ? 'Џума' : 'Пладне', ikindia: 'Икиндија', akshami: 'Акшам', jacia: 'Јација' }
    : { sabah: 'Sabah', dreka: fri ? 'Xhuma' : 'Drekë', ikindia: 'Ikindi', akshami: 'Aksham', jacia: 'Jaci' })[n.key] : '';
  if (n) { const d0 = cityNow(k); d0.setHours(0, 0, 0, 0); window.HX.npSet && window.HX.npSet(d0.getTime() + n.at * 60000 - zShift(k)); }
  el.innerHTML = (n ? `<a class="hnext hx-keep" href="#namazi"><span class="hn-l"><small>${mk ? 'До' : 'Deri në'}</small><b>${esc(nm)}</b></span><em class="hn-c" id="npC"></em><span class="hn-r"><small>${esc(T(IDX[k].n))}</small><span>${mk ? 'Сите →' : 'Të gjitha →'}</span></span></a>` : '') + `<div class="hgrid">` +
    NAMES.map(([key]) => `<a href="#namazi" class="hcard s-${key}${key === nk ? ' next' : ''}"><span class="hc-i">${icon(key)}</span><span class="hc-n">${esc(key === "lindja" ? "Lindja" : label(key, now))}</span><b class="hc-t">${t[key] || '—'}</b></a>`).join('') + '</div>';
  el.hidden = false;
  try { performance.mark('hx-times'); } catch (e) {}
}
window.HX.homeTimes = homeTimes;

window.HX.namaziOpen = () => { if (!built) build(); day = cityNow(city || defaultCity()); render(); tick(); ntfUI(); clearInterval(timer); timer = setInterval(() => { if ($('#v-namazi').classList.contains('on')) tick(); }, 1000); };
if (location.hash === '#namazi') window.HX.namaziOpen();
})();
