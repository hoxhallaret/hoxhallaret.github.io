/* Cilësimet (ikona ⚙ lart): vendi, njoftimet e namazit, pamja, rreth aplikacionit. */
(() => {
const { $, esc, store, toast } = window.HX;
const root = document.documentElement;
/* easy to use with many options (user 30 Dec 2026): every group is one big row with its icon and what is chosen now; it opens only when touched, one at a time */
const G = (d, f) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FI = { city: G('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'), ntf: G('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>'), scr: G('<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M9.500 7.500h5M9.500 11h5"/>'),
  pal: G('<path d="M12 3a9 9 0 1 0 0 18c1.600 0 2-1.200 1.400-2.200-.8-1.400.1-2.800 1.700-2.800H18a3 3 0 0 0 3-3.200C20.700 7 16.800 3 12 3z"/><circle cx="8" cy="10" r=".9" fill="currentColor"/><circle cx="12" cy="7.500" r=".9" fill="currentColor"/><circle cx="16" cy="10" r=".9" fill="currentColor"/>'),
  hox: G('<circle cx="12" cy="9" r="4"/><path d="M8 7c1.200-3 6.800-3 8 0M4.500 21c.6-4.500 3.600-6.500 7.500-6.500s6.900 2 7.500 6.500"/>'), tz: G('<path d="M3 19 8 6l5 13M4.800 14.500h6.400M15 19l3-8 3 8M16.100 16.500h3.800"/>'), th: G('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>'), inf: G('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.600v.1"/>') };
/* on the phone's screen (user 30 Dec 2026): ayah / hadith + the prayer times */
function scrHTML() {
  const mk = window.HX.lang === 'mk', L = (a, b) => mk ? b : a, ek = window.HX_EKRAN && window.HX.ek && window.EKR, o = ek && window.HX.ek.get(), and = window.HX_ANDROID; if (!ek && !window.HX_WPIN) return '';
  const seg = (k, a) => `<div class="setseg hx-keep" role="group">${a.map(([v, n]) => `<button type="button" data-ek="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${n}</button>`).join('')}</div>`;
  return `<section class="setsec"><h4 class="hx-keep">${L('Në ekranin e telefonit', 'На екранот од телефонот')}</h4>`
    + (ek ? `<div class="ekp hx-keep" id="ekP"></div>${seg('k', [['a', L('Ajete', 'Ајети')], ['h', L('Hadithe', 'Хадиси')], ['b', L('Të dyja', 'Двете')]])}${seg('e', [[1, L('Çdo orë', 'Секој час')], [3, L('Çdo 3 orë', 'На 3 часа')], [24, L('Çdo ditë', 'Секој ден')]])}`
      + (and ? `<label class="ntfrow gl"><span><b class="hx-keep">${L('Në ekranin e mbyllur', 'На заклучен екран')}</b><small class="hx-keep">${L('Kujtesë pa zë', 'Потсетник без звук')}</small></span><input type="checkbox" role="switch" id="ekOn" ${o.on ? 'checked' : ''}><i></i></label><button class="btn btn-sun setbtn hx-keep" id="ekPin" type="button">${L('Vendose ajetin në ekran', 'Стави ајет на екранот')}</button>`
        : `<ol class="ekh hx-keep">${L('<li>Mbaje gishtin te një vend bosh i ekranit dhe prek <b>Edit</b>, pastaj <b>Add Widget</b>.</li><li>Zgjidh <b>Hoxhallarët Tanë</b>.</li><li>Zgjidh <b>Ajet ose hadith</b>.</li>', '<li>Држи го прстот на празно место на екранот и допри <b>Edit</b>, па <b>Add Widget</b>.</li><li>Избери <b>Hoxhallarët Tanë</b>.</li><li>Избери <b>Ajet ose hadith</b>.</li>')}</ol>`) : '')
    + (window.HX_WPIN ? `<button class="btn btn-line setbtn hx-keep" id="setWpin" type="button">${L('Vendos kohët e namazit në ekran', 'Стави ги времињата за намаз на екранот')}</button>` : '') + '</section>';
}
function scrWire(m) {
  const E = window.HX.ek, p = m.querySelector('#ekP'); if (!p) return;
  const pv = () => { const x = E.now(); p.innerHTML = x ? `<small>${esc(x[0])}</small>${x[2] ? `<p class="eka" lang="ar" dir="rtl">${x[2]}</p>` : ''}<p>${esc(x[1])}</p>` : ''; }; pv();
  m.querySelectorAll('button[data-ek]').forEach(b => b.onclick = () => { const k = b.dataset.ek, v = k === 'e' ? +b.dataset.v : b.dataset.v; E.set(k, v); m.querySelectorAll(`button[data-ek="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); pv(); });
  const o = m.querySelector('#ekOn'); if (o) o.onchange = () => { E.set('on', o.checked); if (o.checked) try { window.webkit.messageHandlers.hx.postMessage({ t: 'ntfFix' }); } catch (e) {} };
  const q = m.querySelector('#ekPin'); if (q) q.onclick = () => E.pin();
}
function fold(m, IDX) {
  const mk = window.HX.lang === 'mk', val = { city: () => { const c = IDX[window.HX.prayer ? window.HX.prayer.city() : '']; return c ? c.n : ''; }, ntf: () => (window.HX.ntfOn ? window.HX.ntfOn() : store.get('ntf', { on: true }).on !== false) ? (mk ? 'Вклучени' : 'Ndezur') : (mk ? 'Исклучени' : 'Fikur'),
    pal: () => { const e = m.querySelector('.palname'); return e ? e.textContent : ''; }, hox: () => window.HX.noHox && window.HX.noHox() ? (mk ? 'Скриен' : 'I fshehur') : (mk ? 'Прикажан' : 'Shfaqet'), tz: () => Math.round((window.HX.tz ? window.HX.tz() : 1) * 100) + '%',
    th: () => { const e = m.querySelector('[data-t][aria-pressed="true"]'); return e ? e.textContent.trim() : ''; }, scr: () => { const e = m.querySelector('#ekOn'); return e ? (e.checked ? (mk ? 'Вклучен' : 'Ndezur') : (mk ? 'Исклучен' : 'Fikur')) : ''; }, inf: () => '' };
  const keyOf = s => s.querySelector('#setCity') ? 'city' : s.querySelector('.nswbox') ? 'ntf' : s.querySelector('#setWpin,[data-ek]') ? 'scr' : s.querySelector('.pals') ? 'pal' : s.querySelector('#swHox') ? 'hox' : s.querySelector('[data-tzs]') ? 'tz' : s.querySelector('[data-t]') ? 'th' : s.querySelector('#setOnb') ? 'inf' : '';
  const F = [...m.querySelectorAll('.setsec')].map(s => [s, keyOf(s)]).filter(x => x[1]), ref = () => F.forEach(([s, k]) => { const e = s.querySelector('.sf-v'), v = val[k](); if (e.textContent !== v) e.textContent = v; });
  const show = k => { F.forEach(([s, q]) => { const o = q === k; s.classList.toggle('op', o); s.querySelector('.sf').setAttribute('aria-expanded', o); s.querySelector('.sf-in').hidden = !o; }); };
  F.forEach(([s, k]) => {
    const h = s.querySelector('h4'), b = document.createElement('button'), i = document.createElement('div'); b.type = 'button'; b.className = 'sf'; b.innerHTML = `<i>${FI[k]}</i><span></span><small class="sf-v"></small><em>${G('<path d="m9 6 6 6-6 6"/>')}</em>`;
    b.children[1].textContent = h.textContent; i.className = 'sf-in'; h.remove(); while (s.firstChild) i.append(s.firstChild); s.classList.add('sfs'); s.append(b, i);
    b.onclick = () => { show(s.classList.contains('op') ? '' : k); if (s.classList.contains('op')) requestAnimationFrame(() => { const x = m.querySelector('.setbox'), r = b.getBoundingClientRect(), q = x.getBoundingClientRect(); if (r.top < q.top || s.getBoundingClientRect().bottom > q.bottom) x.scrollTop += r.top - q.top - 14; }); };
  });
  show(''); ref(); m.querySelector('.setbox').addEventListener('click', () => setTimeout(ref, 60)); m.querySelector('.setbox').addEventListener('change', () => setTimeout(ref, 60));
}
function open() {
  const P = window.HX.prayer, m = $('#modal');
  const IDX = P ? P.cities() : {}, TKC = P ? P.countries() : {}, city = P ? P.city() : '';
  const ntf = Object.assign({ on: true, vib: false, dhikr: true }, store.get('ntf', {})), th = store.get('auto', false) ? 'auto' : root.dataset.theme || 'dark';
  const cities = Object.keys(TKC).map(ck => `<optgroup label="${esc((window.HX.t || (x => x))(TKC[ck]))}">` + Object.entries(IDX).filter(([, c]) => (c.c || 'northmacedonia') === ck)
    .sort((a, b) => a[1].n.localeCompare(b[1].n, 'sq')).map(([k, c]) => `<option value="${k}" ${k === city ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + '</optgroup>').join('');
  m.innerHTML = `<div class="sbox setbox" role="dialog" aria-modal="true" aria-label="Cilësimet">
    <div class="sethead"><h3>Cilësimet</h3><button class="setx" id="mClose" aria-label="Mbyll">✕</button></div>
    <section class="setsec"><h4 class="hx-keep">Gjuha · Јазик</h4>
      <div class="setseg" style="grid-template-columns:1fr 1fr" role="group">${[['sq', 'Shqip'], ['mk', 'Македонски']].map(([k, n]) => `<button class="hx-keep" data-lang="${k}" aria-pressed="${(window.HX.lang || 'sq') === k}">${n}</button>`).join('')}</div></section>
    <section class="setsec"><h4>Vendi</h4><p>Për kohët e namazit.</p>
      <label class="tksel"><select id="setCity" aria-label="Qyteti">${cities}</select></label>
      <button class="btn btn-line setbtn" id="setGps">Gjej lokacionin tim</button></section>
    <section class="setsec"><h4>Njoftimet e namazit</h4>
      ${window.HX_APP ? '' : '<p>Njoftimet punojnë në aplikacion (iPhone dhe Android).</p>'}
      <div class="nswbox">${window.HX.ntfSw ? window.HX.ntfSw() : ''}</div>
      <div class="ezprev"><button class="btn btn-sun ezTryBtn" id="setEz" type="button">▶ Dëgjo ezanin</button></div>
      <div class="setnx">${(window.HX.NX || []).map(([k, b, sm]) => `<label class="ntfrow ntfsm"><span><b>${b}</b><small>${sm}</small></span><input type="checkbox" data-nx="${k}" ${ntf[k] !== false ? 'checked' : ''}><i></i></label>`).join('')}</div></section>
    ${scrHTML()}
    <section class="setsec"><h4>Ngjyra e aplikacionit</h4>${window.HX.palHTML ? window.HX.palHTML() : ''}</section>
    ${window.HX.setHox ? `<section class="setsec"><h4>${window.HX.lang === 'mk' ? 'Оџата на почетната' : 'Hoxha në Krye'}</h4>
      <label class="ntfrow gl ic-hox"><span><b class="hx-keep">${window.HX.lang === 'mk' ? 'Прикажи го оџата' : 'Shfaq hoxhën'}</b><small class="hx-keep">${window.HX.lang === 'mk' ? 'Без него: часовник во средина' : 'Pa të: ora në mes'}</small></span><input type="checkbox" role="switch" id="swHox" ${window.HX.noHox() ? '' : 'checked'}><i></i></label>
      <button type="button" class="p5-chg hx-keep" id="setHoxChg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><span>${window.HX.lang === 'mk' ? 'Смени го оџата' : 'Ndrysho hoxhën'}</span></button></section>` : ''}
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
  m.hidden = false; scrWire(m); fold(m, IDX);
  $('#setCity').onchange = e => { P && P.setCity(e.target.value); window.HX.homeTimes && window.HX.homeTimes(); toast('Qyteti: ' + IDX[e.target.value].n); };
  $('#setGps').onclick = () => {
    if (!navigator.geolocation) return toast('Telefoni nuk e lejon lokacionin');
    navigator.geolocation.getCurrentPosition(p => { const k = P.nearest(p.coords.latitude, p.coords.longitude); P.setCity(k); $('#setCity').value = k; window.HX.homeTimes && window.HX.homeTimes(); toast('Qyteti më i afërt: ' + IDX[k].n); },
      () => toast('Lokacioni nuk u lejua'), { timeout: 15000, maximumAge: 6e5 });
  };
  const hs = m.querySelector('#swHox'); if (hs) hs.onchange = () => { window.HX.setHox(!hs.checked); };
  const hc = m.querySelector('#setHoxChg'); if (hc) hc.onclick = () => { $('#mClose').click(); window.HX.hoxSheet && window.HX.hoxSheet(); };
  if ($('#setWpin')) $('#setWpin').onclick = () => window.HX.widgetPin();
  $('#setEz').onclick = () => { window.HX.ezToggle && window.HX.ezToggle(); };
  window.HX.ezSync && window.HX.ezSync();
  m.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang !== (window.HX.lang || 'sq')) window.HX.setLang(b.dataset.lang); });
  m.querySelectorAll('[data-nx]').forEach(c => c.onchange = () => { P && P.setNx && P.setNx(c.dataset.nx, c.checked); toast(c.checked ? 'Kujtesa u ndez' : 'Kujtesa u fik'); });
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const v = b.dataset.t;
    if (v === 'light') window.HX.setPal('bardhe'); else if (v === 'dark') { if (window.HX.curPal() === 'bardhe') window.HX.setPal(store.get('palBack', null) || 'zeze'); else window.HX.setPal(window.HX.curPal()); }
    else window.HX.setPal(matchMedia('(prefers-color-scheme:light)').matches ? 'bardhe' : window.HX.curPal() === 'bardhe' ? store.get('palBack', null) || 'zeze' : window.HX.curPal(), true);
    m.querySelectorAll('.palsw').forEach(x => x.setAttribute('aria-pressed', x.dataset.pal === window.HX.curPal()));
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
