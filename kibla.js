/* Kibla: drejtimi drejt Qabes nga lokacioni ose nga fshati/qyteti i zgjedhur (vetëm llogaritje gjeometrike, pa takvim). */
(() => {
'use strict';
const { $, esc, toast, store } = window.HX;
const KAABA = [21.422487, 39.826206];
let P = window.PLACES || { p: [] }, idx = [];
const norm = s => String(s).toLowerCase().replace(/dž/g, 'xh').replace(/š/g, 'sh').replace(/ž/g, 'zh').replace(/č/g, 'ç').replace(/ć/g, 'q').replace(/đ/g, 'gj')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '');
const places = () => { P = window.PLACES || P; idx = P.p.map(r => norm(r[0] + ' ' + r[1])); };
places();
// the list of villages did not arrive (seen once on Android 8, first opening): Kibla works without it, and the list is asked for again
if (!window.PLACES) { const t = document.querySelector('script[src*="data/places.js"]'), s = document.createElement('script'); s.onload = places; s.src = t ? t.getAttribute('src') : 'data/places.js'; document.body.appendChild(s); }
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const km = (a, b, c, d) => { const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
function bearing(lat, lon) {
  const [la2, lo2] = KAABA.map(rad), la1 = rad(lat), dl = lo2 - rad(lon);
  return (deg(Math.atan2(Math.sin(dl) * Math.cos(la2), Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl))) + 360) % 360;
}
const dir8 = b => ['veriut', 'verilindjes', 'lindjes', 'juglindjes', 'jugut', 'jugperëndimit', 'perëndimit', 'veriperëndimit'][Math.round(b / 45) % 8];
let loc = store.get('loc', null) || { n: 'Shkup', lat: 41.9981, lon: 21.4254, def: 1 };
let qb = 0, heading = null;

function render() {
  qb = bearing(loc.lat, loc.lon);
  $('#qbWhere').innerHTML = `<b>${esc(loc.n)}</b>${loc.def ? '<span>Zgjidh vendin tënd ose shtyp «Gjej lokacionin tim»</span>' : `<span>${Math.round(km(loc.lat, loc.lon, KAABA[0], KAABA[1])).toLocaleString('sq')} km deri në Qabe</span>`}`;
  $('#qbDeg').textContent = Math.round(qb) + '°';
  $('#qbTxt').innerHTML = `Nga <b>${esc(loc.n)}</b>, kibla është <b>${Math.round(qb)}°</b> nga veriu, drejt <b>${dir8(qb)}</b>. Mbaje telefonin rrafsh dhe ktheje derisa shigjeta të tregojë lart.`;
  paint();
}
function paint() {
  const h = heading == null ? 0 : heading;
  $('#qbRose').style.transform = `rotate(${-h}deg)`; $('#qbArrow').style.transform = `rotate(${qb - h}deg)`;
  const ok = heading != null && Math.abs(((qb - h + 540) % 360) - 180) < 4;
  $('#qibla').classList.toggle('aligned', ok);
  if (ok && navigator.vibrate && !paint.v) { navigator.vibrate(30); paint.v = 1; } if (!ok) paint.v = 0;
}
function onOri(e) {
  const h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (h == null) return; heading = h; paint();
}
async function startCompass() {
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      if (await DeviceOrientationEvent.requestPermission() !== 'granted') { toast('Busulla nuk u lejua'); return; }
      addEventListener('deviceorientation', onOri);
    } else if ('ondeviceorientationabsolute' in window) addEventListener('deviceorientationabsolute', onOri);
    else addEventListener('deviceorientation', onOri);
    $('#qbStart').textContent = 'Busulla është aktive';
    setTimeout(() => { if (heading == null) toast('Kjo pajisje nuk ka busull. Përdor gradët e shkruara.'); }, 2500);
  } catch (e) { toast('Busulla nuk punon në këtë pajisje'); }
}
function setLoc(l) { loc = l; store.set('loc', l); render(); }
function useGPS() {
  if (!navigator.geolocation) { toast('Telefoni nuk e lejon lokacionin'); return; }
  $('#qbGps').textContent = 'Duke kërkuar…';
  navigator.geolocation.getCurrentPosition(p => {
    const { latitude: lat, longitude: lon } = p.coords; let place = null, pd = 1e9;
    P.p.forEach(r => { const d = km(lat, lon, r[2], r[3]); if (d < pd) { pd = d; place = r; } });
    $('#qbGps').textContent = 'Gjej lokacionin tim';
    setLoc({ n: place && pd < 6 ? place[0] : 'Lokacioni im', lat, lon });
  }, () => { $('#qbGps').textContent = 'Gjej lokacionin tim'; toast('Lokacioni nuk u lejua. Kërko fshatin ose qytetin me emër.'); }, { timeout: 15000, maximumAge: 6e5 });
}
function search(q) {
  const w = norm(q.trim()), out = $('#qbRes');
  if (w.length < 2) { out.innerHTML = ''; return; }
  const res = []; for (let i = 0; i < P.p.length; i++) if (idx[i].includes(w)) res.push(i);
  const rk = i => (idx[i].startsWith(w) ? 0 : 10) + [0, 1, 2, 4, 3][P.p[i][6]];
  res.sort((a, b) => rk(a) - rk(b));
  out.innerHTML = res.slice(0, 12).map(i => { const r = P.p[i]; return `<button class="sitem" data-pl="${i}"><span class="k">${['Qytet', 'Qytet', 'Fshat', 'Lagje', 'Fshat'][r[6]]}</span><span>${esc(r[0])}${r[1] ? ` <small style="color:var(--muted)">${esc(r[1])}</small>` : ''}</span></button>`; }).join('') || '<p class="empty" style="padding:8px">Nuk u gjet. Provo një shkrim tjetër.</p>';
}
window.HX.kiblaOpen = () => {
  if (!window.HX.kiblaBuilt) {
    window.HX.kiblaBuilt = 1;
    $('#qbGps').onclick = useGPS; $('#qbStart').onclick = startCompass;
    $('#qbQ').oninput = e => search(e.target.value);
    $('#qbRes').onclick = e => { const b = e.target.closest('[data-pl]'); if (!b) return; const r = P.p[+b.dataset.pl]; setLoc({ n: r[0], lat: r[2], lon: r[3] }); $('#qbQ').value = ''; $('#qbRes').innerHTML = ''; };
  }
  render();
};
if (location.hash === '#kibla') window.HX.kiblaOpen();
})();
