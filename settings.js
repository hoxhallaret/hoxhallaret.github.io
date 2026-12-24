/* Cilësimet (ikona ⚙ lart): vendi, njoftimet e namazit, pamja, rreth aplikacionit. */
(() => {
const { $, esc, store, toast } = window.HX;
const root = document.documentElement;
function open() {
  const P = window.HX.prayer, m = $('#modal');
  const IDX = P ? P.cities() : {}, TKC = P ? P.countries() : {}, city = P ? P.city() : '';
  const ntf = Object.assign({ on: true, vib: false, dhikr: true }, store.get('ntf', {})), th = store.get('theme', null) || 'auto';
  const cities = Object.keys(TKC).map(ck => `<optgroup label="${esc((window.HX.t || (x => x))(TKC[ck]))}">` + Object.entries(IDX).filter(([, c]) => (c.c || 'northmacedonia') === ck)
    .sort((a, b) => a[1].n.localeCompare(b[1].n, 'sq')).map(([k, c]) => `<option value="${k}" ${k === city ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + '</optgroup>').join('');
  m.innerHTML = `<div class="sbox setbox" role="dialog" aria-modal="true" aria-label="Cilësimet">
    <div class="sethead"><h3>Cilësimet</h3><button class="setx" id="mClose" aria-label="Mbyll">✕</button></div>
    <section class="setsec"><h4 class="hx-keep">Gjuha · Јазик</h4>
      <div class="setseg" role="group">${[['sq', 'Shqip'], ['mk', 'Македонски']].map(([k, n]) => `<button class="hx-keep" data-lang="${k}" aria-pressed="${(window.HX.lang || 'sq') === k}">${n}</button>`).join('')}</div></section>
    <section class="setsec"><h4>Vendi</h4><p>Për kohët e namazit.</p>
      <label class="tksel"><select id="setCity" aria-label="Qyteti">${cities}</select></label>
      <button class="btn btn-line setbtn" id="setGps">Gjej lokacionin tim</button></section>
    <section class="setsec"><h4>Njoftimet e namazit</h4>
      ${window.HX_APP ? '' : '<p>Njoftimet punojnë në aplikacion (iPhone dhe Android).</p>'}
      <div class="setseg" role="group">
        <button data-n="silent" aria-pressed="${ntf.on && !ntf.vib}">Pa zë</button>
        <button data-n="vib" aria-pressed="${ntf.on && ntf.vib}">Me ezan e vibrim</button>
        <button data-n="off" aria-pressed="${!ntf.on}">Fikur</button></div>
      <div class="ezprev"><button class="btn btn-sun ezTryBtn" id="setEz" type="button">▶ Dëgjo ezanin</button></div>
      <div class="setnx">${(window.HX.NX || []).map(([k, b, sm]) => `<label class="ntfrow ntfsm"><span><b>${b}</b><small>${sm}</small></span><input type="checkbox" data-nx="${k}" ${ntf[k] !== false ? 'checked' : ''}><i></i></label>`).join('')}</div></section>
    ${window.HX_WPIN ? `<section class="setsec"><h4>${window.HX.lang === 'mk' ? 'Намазот на екранот' : 'Namazi në ekranin e telefonit'}</h4><p>${window.HX.lang === 'mk' ? 'Гледаш колку остана до следниот намаз без да ја отвориш апликацијата.' : 'Shikon sa ka mbetur deri në namazin tjetër, pa e hapur aplikacionin.'}</p>
      <button class="btn btn-sun setbtn" id="setWpin" type="button">${window.HX.lang === 'mk' ? 'Стави на екран' : 'Vendose në ekran'}</button></section>` : ''}
    <section class="setsec"><h4>Ngjyra e aplikacionit</h4>${window.HX.palHTML ? window.HX.palHTML() : ''}</section>
    <section class="setsec"><h4>Madhësia e tekstit</h4><p>Për lutjet dhe dhikrin. Ekrani nuk zmadhohet me prekje.</p>
      <div class="setseg" role="group"><button data-tzs="-1">A−  Më i vogël</button><button data-tzs="0">Normal</button><button data-tzs="1">A+  Më i madh</button></div>
      <p class="tzprev" id="tzPrev"></p></section>
    <section class="setsec"><h4>Pamja</h4>
      <div class="setseg" role="group">
        <button data-t="dark" aria-pressed="${th === 'dark'}">E errët</button>
        <button data-t="light" aria-pressed="${th === 'light'}">E çelët</button>
        <button data-t="auto" aria-pressed="${th === 'auto'}">Si telefoni</button></div></section>
    <section class="setsec"><h4>Rreth aplikacionit</h4>
      <p>Hoxhallarët Tanë · falas, pa reklama. Kohët e namazit: ezani.app. Hadithet dhe lutjet: sunnah.com dhe Kur’ani.</p>
      <p><a href="privatesia.html">Privatësia</a> · <button class="setlink" id="setOnb">Shiko hapat e parë</button></p></section>
  </div>`;
  m.hidden = false;
  $('#setCity').onchange = e => { P && P.setCity(e.target.value); window.HX.homeTimes && window.HX.homeTimes(); toast('Qyteti: ' + IDX[e.target.value].n); };
  $('#setGps').onclick = () => {
    if (!navigator.geolocation) return toast('Telefoni nuk e lejon lokacionin');
    navigator.geolocation.getCurrentPosition(p => { const k = P.nearest(p.coords.latitude, p.coords.longitude); P.setCity(k); $('#setCity').value = k; window.HX.homeTimes && window.HX.homeTimes(); toast('Qyteti më i afërt: ' + IDX[k].n); },
      () => toast('Lokacioni nuk u lejua'), { timeout: 15000, maximumAge: 6e5 });
  };
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
    const v = b.dataset.n; P && P.setNotif(v !== 'off', v === 'vib');
    m.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b));
    toast(v === 'off' ? 'Njoftimet u fikën' : v === 'vib' ? 'Njoftime me ezan dhe vibrim' : 'Njoftime pa zë dhe pa vibrim');
  });
  if ($('#setWpin')) $('#setWpin').onclick = () => window.HX.widgetPin();
  $('#setEz').onclick = () => { window.HX.ezToggle && window.HX.ezToggle(); };
  window.HX.ezSync && window.HX.ezSync();
  m.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang !== (window.HX.lang || 'sq')) window.HX.setLang(b.dataset.lang); });
  m.querySelectorAll('[data-nx]').forEach(c => c.onchange = () => { P && P.setNx && P.setNx(c.dataset.nx, c.checked); toast(c.checked ? 'Kujtesa u ndez' : 'Kujtesa u fik'); });
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const v = b.dataset.t;
    // user 22 Dec 2026: the black look has no light variant -> "light" goes to light blue and "dark" brings the black back (same as the moon button)
    if (v === 'light' && root.dataset.pal === 'zeze' && window.HX.setPal) { window.HX.setPal('qielli'); root.dataset.theme = 'light'; store.set('theme', 'light'); store.set('palBack', 'zeze'); }
    else if (v === 'dark' && store.get('palBack', null) === 'zeze' && window.HX.setPal) window.HX.setPal('zeze');
    else if (v === 'auto') { delete root.dataset.theme; store.set('theme', null); } else { root.dataset.theme = v; store.set('theme', v); }
    m.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  const tzShow = () => { const v = window.HX.tz ? window.HX.tz() : 1; $('#tzPrev').textContent = 'Kështu del teksti · ' + Math.round(v * 100) + '%';
    m.querySelectorAll('[data-tzs]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tzs === '0' ? String(v === 1) : 'false')); };
  m.querySelectorAll('[data-tzs]').forEach(b => b.onclick = () => { if (!window.HX.setTz) return; const d = +b.dataset.tzs;
    window.HX.setTz(d === 0 ? 1 : window.HX.tz() + .15 * d); tzShow(); });
  tzShow();
  $('#setOnb').onclick = () => { store.set('onb', false); store.set('onbS', null); location.href = location.pathname + '?onbtest#kreu'; };
}
const btn = document.getElementById('btnSettings'); if (btn) btn.onclick = open;
window.HX.openSettings = open;
})();
