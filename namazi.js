/* Namazi: takvimi (ezani.app, 15 qytete të Maqedonisë së Veriut), çdo fshat merr qytetin më të afërt, dhe kibla. */
(() => {
'use strict';
const { $, esc, toast, store } = window.HX;
const NAMES = ['Imsaku', 'Lindja e diellit', 'Dreka', 'Ikindia', 'Akshami', 'Jacia'];
const GEN = { shkup: 'Shkupit', tetove: 'Tetovës', gostivar: 'Gostivarit', kercove: 'Kërçovës', diber: 'Dibrës', struge: 'Strugës', oher: 'Ohrit', manastir: 'Manastirit', prilep: 'Prilepit', veles: 'Velesit', kumanove: 'Kumanovës', shtip: 'Shtipit', strumice: 'Strumicës', radovish: 'Radovishit', kavadarci: 'Kavadarit' };
const KAABA = [21.422487, 39.826206];
const P = window.PLACES, TKI = window.TKI;
const norm = s => String(s).toLowerCase().replace(/dž/g, 'xh').replace(/š/g, 'sh').replace(/ž/g, 'zh').replace(/č/g, 'ç').replace(/ć/g, 'q').replace(/đ/g, 'gj')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '');
const idx = P.p.map(r => norm(r[0] + ' ' + r[1]));
let loc = store.get('loc', null);   // {n, lat, lon, c (slug), km, v (is village)}
let tick = null;

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
function bearing(lat, lon) {
  const [la2, lo2] = KAABA.map(rad), la1 = rad(lat), dl = lo2 - rad(lon);
  return (deg(Math.atan2(Math.sin(dl) * Math.cos(la2), Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl))) + 360) % 360;
}
function km(a, b, c, d) { const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
function nearestCity(lat, lon) {
  let best = null; for (const [s, c] of Object.entries(TKI)) { const d = km(lat, lon, c.lat, c.lon); if (!best || d < best.d) best = { s, d }; } return best;
}
const loaded = {};
function loadCity(slug) {
  if (window.TK && window.TK[slug]) return Promise.resolve(window.TK[slug]);
  return loaded[slug] || (loaded[slug] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = `data/takvim/${slug}.js`; s.onload = () => ok(window.TK[slug]); s.onerror = no; document.head.appendChild(s); }));
}
const dir8 = b => ['veriut', 'verilindjes', 'lindjes', 'juglindjes', 'jugut', 'jugperëndimit', 'perëndimit', 'veriperëndimit'][Math.round(b / 45) % 8];
const MO = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);

function setLoc(l) { loc = l; store.set('loc', l); render(); }
function useGPS() {
  if (!navigator.geolocation) { toast('Telefoni nuk e lejon lokacionin'); return; }
  $('#nzGps').textContent = 'Duke kërkuar…';
  navigator.geolocation.getCurrentPosition(p => {
    const { latitude: lat, longitude: lon } = p.coords, n = nearestCity(lat, lon);
    let place = null, pd = 1e9; P.p.forEach(r => { const d = km(lat, lon, r[2], r[3]); if (d < pd) { pd = d; place = r; } });
    setLoc({ n: place && pd < 6 ? place[0] : 'Lokacioni im', lat, lon, c: n.s, km: Math.round(n.d), v: !(place && place[6] === 0 && pd < 6), gps: 1 });
  }, () => { $('#nzGps').textContent = 'Gjej lokacionin tim'; toast('Lokacioni nuk u lejua. Kërko fshatin ose qytetin me emër.'); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 6e5 });
}

async function render() {
  const box = $('#nzMain'); if (!box) return;
  if (!loc) {
    const c = TKI.shkup; loc = { n: 'Shkup', lat: c.lat, lon: c.lon, c: 'shkup', km: 0, v: false, def: 1 };
  }
  const city = TKI[loc.c], data = await loadCity(loc.c), now = new Date(), k = key(now), m = data[k];
  $('#nzWhere').innerHTML = `<b>${esc(loc.n)}</b>${loc.v || loc.n !== city.n ? `<span>Kohët e ${esc(GEN[loc.c])}${loc.km ? ` · qyteti me takvim më i afërt (${loc.km} km)` : ''}</span>` : '<span>Kohët e qytetit</span>'}${loc.def ? '<span>Zgjidh vendin tënd më poshtë</span>' : ''}`;
  if (!m) { box.innerHTML = '<p class="empty">Kohët për këtë muaj ende nuk janë publikuar nga burimi.</p>'; return; }
  const t = m[now.getDate() - 1].split(' ');
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let nx = t.findIndex((x, i) => i !== 1 && toMin(x) > nowMin);
  box.innerHTML = `<div class="nz-times">${t.map((x, i) => `<div class="nz-t${i === nx ? ' next' : ''}${i === 1 ? ' sun' : ''}"><span>${NAMES[i]}</span><b>${x}</b></div>`).join('')}</div>
    <div class="nz-next" id="nzNext"></div>`;
  clearInterval(tick);
  const upd = () => {
    const d = new Date(), s = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    let i = t.findIndex((x, j) => j !== 1 && toMin(x) * 60 > s), target, label;
    if (i < 0) { const nm = data[key(new Date(d.getTime() + 864e5))], tm = new Date(d.getTime() + 864e5); const row = (nm || m)[(nm ? tm.getDate() : d.getDate()) - 1].split(' '); target = toMin(row[0]) * 60 + 86400; label = NAMES[0]; }
    else { target = toMin(t[i]) * 60; label = NAMES[i]; }
    const r = target - s, h = Math.floor(r / 3600), mm = Math.floor(r % 3600 / 60), ss = r % 60;
    const el = $('#nzNext'); if (el) el.innerHTML = `Deri në <b>${label === 'Imsaku' ? 'kohën e Imsakut' : label === 'Jacia' ? 'namazin e Jacisë' : label === 'Dreka' ? 'namazin e Drekës' : label === 'Ikindia' ? 'namazin e Ikindisë' : 'namazin e Akshamit'}</b><span>${h ? h + ':' : ''}${String(mm).padStart(h ? 2 : 1, '0')}:${String(ss).padStart(2, '0')}</span>`;
  };
  upd(); tick = setInterval(upd, 1000);
  // month table
  $('#nzMonth').innerHTML = `<table><thead><tr><th>Dita</th>${NAMES.map(n => `<th>${n === 'Lindja e diellit' ? 'Lindja' : n}</th>`).join('')}</tr></thead><tbody>${m.map((row, i) => `<tr${i === now.getDate() - 1 ? ' class="today"' : ''}><td>${i + 1} ${MO[now.getMonth()]}</td>${row.split(' ').map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  qibla();
}

/* qibla */
let qb = 0, heading = null;
function qibla() {
  qb = bearing(loc.lat, loc.lon);
  $('#qbDeg').textContent = Math.round(qb) + '°';
  $('#qbTxt').innerHTML = `Nga <b>${esc(loc.n)}</b>, kibla është <b>${Math.round(qb)}°</b> nga veriu, drejt <b>${dir8(qb)}</b>. Mbaje telefonin rrafsh dhe ktheje derisa shigjeta të tregojë lart.`;
  paintCompass();
}
function paintCompass() {
  const rose = $('#qbRose'), arrow = $('#qbArrow');
  if (!rose) return;
  const h = heading == null ? 0 : heading;
  rose.style.transform = `rotate(${-h}deg)`; arrow.style.transform = `rotate(${qb - h}deg)`;
  const ok = heading != null && Math.abs(((qb - h + 540) % 360) - 180) < 4;
  $('#qibla').classList.toggle('aligned', ok);
  if (ok && navigator.vibrate && !paintCompass.v) { navigator.vibrate(30); paintCompass.v = 1; } if (!ok) paintCompass.v = 0;
}
function onOri(e) {
  let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (h == null) return; heading = h; paintCompass();
}
async function startCompass() {
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { toast('Busulla nuk u lejua'); return; }
      addEventListener('deviceorientation', onOri);
    } else if ('ondeviceorientationabsolute' in window) addEventListener('deviceorientationabsolute', onOri);
    else addEventListener('deviceorientation', onOri);
    $('#qbStart').textContent = 'Busulla është aktive';
    setTimeout(() => { if (heading == null) toast('Ky pajisje nuk ka busull. Përdor gradët e shkruara.'); }, 2500);
  } catch (e) { toast('Busulla nuk punon në këtë pajisje'); }
}

/* search */
function search(q) {
  const w = norm(q.trim()); const out = $('#nzRes');
  if (w.length < 2) { out.innerHTML = ''; return; }
  const res = []; for (let i = 0; i < P.p.length && res.length < 12; i++) if (idx[i].includes(w)) res.push(i);
  res.sort((a, b) => (idx[a].startsWith(w) ? 0 : 1) - (idx[b].startsWith(w) ? 0 : 1));
  out.innerHTML = res.map(i => { const r = P.p[i], c = TKI[P.c[r[4]]]; return `<button class="sitem" data-pl="${i}"><span class="k">${['Qytet', 'Qytet', 'Fshat', 'Lagje', 'Fshat'][r[6]]}</span><span>${esc(r[0])}${r[1] ? ` <small style="color:var(--muted)">${esc(r[1])}</small>` : ''}<br><small style="color:var(--muted)">kohët e ${esc(GEN[P.c[r[4]]])}${r[5] ? ` · ${r[5]} km` : ''}</small></span></button>`; }).join('') || '<p class="empty" style="padding:8px">Nuk u gjet. Provo një shkrim tjetër ose zgjidh qytetin.</p>';
}

window.HX.namaziOpen = () => {
  if (!window.HX.namaziBuilt) {
    window.HX.namaziBuilt = 1;
    $('#nzGps').onclick = useGPS;
    $('#nzQ').oninput = e => search(e.target.value);
    $('#nzRes').onclick = e => { const b = e.target.closest('[data-pl]'); if (!b) return; const r = P.p[+b.dataset.pl]; setLoc({ n: r[0], lat: r[2], lon: r[3], c: P.c[r[4]], km: r[5], v: r[6] !== 0 && r[6] !== 1 }); $('#nzQ').value = ''; $('#nzRes').innerHTML = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('#nzCities').innerHTML = Object.entries(TKI).map(([s, c]) => `<button class="fchip" data-city="${s}">${esc(c.n)}</button>`).join('');
    $('#nzCities').onclick = e => { const b = e.target.closest('[data-city]'); if (!b) return; const c = TKI[b.dataset.city]; setLoc({ n: c.n, lat: c.lat, lon: c.lon, c: b.dataset.city, km: 0, v: false }); };
    $('#qbStart').onclick = startCompass;
    $('#nzToggle').onclick = () => { const t = $('#nzMonth'); t.hidden = !t.hidden; $('#nzToggle').textContent = t.hidden ? 'Shiko gjithë muajin' : 'Fshih muajin'; };
  }
  render();
};
window.HX.nextPrayer = async () => {  // for the home tile
  const l = store.get('loc', null) || { n: 'Shkup', c: 'shkup' }; const data = await loadCity(l.c); const now = new Date(); const m = data[key(now)]; if (!m) return null;
  const t = m[now.getDate() - 1].split(' '), nm = now.getHours() * 60 + now.getMinutes(); const i = t.findIndex((x, j) => j !== 1 && toMin(x) > nm);
  if (i < 0) { const tm = new Date(now.getTime() + 864e5), nm2 = data[key(tm)]; const row = nm2 ? nm2[tm.getDate() - 1].split(' ') : t; return { place: l.n, name: NAMES[0], time: row[0], all: t }; }
  return { place: l.n, name: NAMES[i], time: t[i], all: t };
};
if (location.hash === '#namazi') window.HX.namaziOpen();
})();
