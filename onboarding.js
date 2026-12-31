/* First start (app / installed): 1 Mirësevini · 2 Shteti · 3 Qyteti · 4 Njoftimet · 5 Gati. Shown once. */
(() => {
const { esc, store } = window.HX;
const standalone = window.HX_APP || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const test = location.search.includes('onbtest');   // 'Shiko hapat e parë' (Settings) / preview in a normal browser
// user 6 Dec: a refresh or leaving the app must never start the steps again -> drop the flag from the address at once
if (test) history.replaceState(null, '', location.pathname + location.hash);
if (store.get('onb', false) || (!test && !standalone) || location.search.includes('noonb')) return;
const P = window.HX.prayer; if (!P) { document.documentElement.classList.remove('onb0'); return; }
// choices are kept at every step: after leaving (or the language reload) it continues where the user was, not from the start
const S = store.get('onbS', null) || {};
let step = S.step || 1, country = S.country || null, chosen = S.chosen || null, notif = S.notif === 'vib' ? 'ez' : S.notif || 'silent';   // default: silent notification; tel = the phone's own sound, ez = ezan (user 30 Dec 2026)
const NI = { tel: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>', ez: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', silent: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', off: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>' };
const keep = () => store.set('onbS', { step, country, chosen, notif });
const FLAG = { northmacedonia: 'MK', albania: 'AL', kosovo: 'KS', germany: 'DE', switzerland: 'CH', austria: 'AT', italy: 'IT', greece: 'GR', uk: 'GB', sweden: 'SE',
  belgium: 'BE', france: 'FR', netherlands: 'NL', croatia: 'HR', slovenia: 'SI', montenegro: 'ME', denmark: 'DK', turkey: 'TR', saudi: 'SA', usa: 'US' };
const HOME = ['northmacedonia', 'albania', 'kosovo'];   // diaspora countries (7 Dec) come below in a small grid
const ov = document.createElement('div'); ov.className = 'onb'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
document.body.appendChild(ov); document.documentElement.classList.add('onb-on');
const dots = () => `<div class="onb-dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>`;
function citiesOf(c) { return Object.entries(P.cities()).filter(([, x]) => (x.c || 'northmacedonia') === c).sort((a, b) => a[1].n.localeCompare(b[1].n, 'sq')); }
function view() {
  let h = '';
  if (step === 1) h = `<img class="onb-logo" src="logo.png" alt="Hoxhallarët Tanë"><h2>Mirësevini!</h2>
    <p>Hadithe, Kur’ani i plotë, dhikri, lutjet dhe kohët e namazit. Falas dhe pa reklama.</p>
    <div class="onb-lang" role="group" aria-label="Gjuha · Јазик">${[['sq', 'Shqip'], ['mk', 'Македонски']].map(([k, n]) => `<button class="onb-opt${(window.HX.lang || 'sq') === k ? ' on' : ''}" data-lang="${k}">${n}</button>`).join('')}</div>
    <p class="onb-small" style="margin-top:14px">Pamja e aplikacionit</p>
    <div class="onb-lang onb-look" role="group" aria-label="Pamja e aplikacionit">${[['ikona', 'Portokalli'], ['qielli', 'Blu'], ['zeze', 'E zezë'], ['bardhe', 'E bardhë']].map(([k, n]) => `<button class="onb-opt${(window.HX.curPal ? window.HX.curPal() : 'ikona') === k ? ' on' : ''}" data-look="${k}"><i class="onb-sw onb-sw-${k}"></i>${n}</button>`).join('')}</div>
    <p class="onb-small">Ngjyra të tjera</p>${window.HX.palHTML ? window.HX.palHTML() : ''}
    <p class="onb-small">Në 4 hapa të shkurtër e rregullojmë për ju.</p><button class="btn btn-sun onb-next" data-go="2">Vazhdo</button>`;
  if (step === 2) h = `<span class="onb-step">Hapi 1 nga 4</span><h2>Ku jetoni?</h2><p>Zgjidhni shtetin për kohët e namazit.</p>
    <div class="onb-list">${Object.entries(P.countries()).filter(([k]) => HOME.includes(k)).map(([k, n]) => `<button class="onb-opt${country === k ? ' on' : ''}" data-country="${k}"><b>${FLAG[k] || ''}</b>${esc(n)}</button>`).join('')}</div>
    <button class="btn btn-line onb-gps" id="onbGps">Gjej lokacionin tim</button>
    ${Object.keys(P.countries()).some(k => !HOME.includes(k)) ? `<p class="onb-small onb-dh">Jashtë vendit</p><div class="onb-dias">${Object.entries(P.countries()).filter(([k]) => !HOME.includes(k)).sort((a, b) => a[1].localeCompare(b[1], 'sq')).map(([k, n]) => `<button class="onb-opt${country === k ? ' on' : ''}" data-country="${k}"><b>${FLAG[k] || ''}</b>${esc(n)}</button>`).join('')}</div>` : ''}`;
  if (step === 3) h = `<span class="onb-step">Hapi 2 nga 4</span><h2>Zgjidhni qytetin</h2><p>${esc(P.countries()[country] || '')}</p>
    <div class="onb-grid">${citiesOf(country).map(([k, c]) => `<button class="onb-city${chosen === k ? ' on' : ''}" data-city="${k}">${esc(c.n)}</button>`).join('')}</div>
    <button class="btn btn-sun onb-next" data-go="4" ${chosen ? '' : 'disabled'}>Vazhdo</button><button class="onb-back" data-go="2">‹ Kthehu</button>`;
  if (step === 4) h = `<span class="onb-step">Hapi 3 nga 4</span><h2>Njoftimet e namazit</h2><p>T’ju njoftojmë kur hyn koha e çdo namazi?</p>
    <div class="onb-list">${[['tel', 'Me zërin e telefonit'], ['ez', 'Me ezan'], ['silent', 'Pa zë'], ['off', 'Pa njoftime']].map(([k, n]) => `<button class="onb-opt onb-nt${notif === k ? ' on' : ''}" data-notif="${k}" aria-pressed="${notif === k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NI[k]}</svg><span>${n}</span></button>`).join('')}</div>
    <p class="onb-small">Mund ta ndryshoni kurdo te Cilësimet.</p>${window.HX_APP ? '' : '<p class="onb-small">Njoftimet punojnë në aplikacion (iPhone dhe Android).</p>'}
    <button class="btn btn-sun onb-next" data-go="5">Vazhdo</button><button class="onb-back" data-go="3">‹ Kthehu</button>`;
  if (step === 5) h = `<span class="onb-step">Hapi 4 nga 4</span><h2>Gati!</h2>
    <p>Kohët e namazit për <b>${esc((P.cities()[chosen] || {}).n || '')}</b>${notif === 'off' ? '.' : ', me njoftim ' + ({ tel: 'me zërin e telefonit.', ez: 'me ezan.' }[notif] || 'pa zë.')}</p>
    <p class="onb-small">Qytetin dhe njoftimet mund t’i ndryshoni kurdo te faqja Namazi.</p><button class="btn btn-sun onb-next" id="onbDone">Fillo</button>`;
  keep();
  ov.innerHTML = `<div class="onb-card">${step > 1 ? dots() : ''}${h}</div>`;
  document.documentElement.classList.remove('onb0');   // the cover of the first opening (index.html)
}
ov.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('palsw')) return setTimeout(view, 0);   // a small colour swatch: refresh the two big choices
  if (b.dataset.look) { if (window.HX.setPal) window.HX.setPal(b.dataset.look); return view(); }   // P6: the look changes at once, behind the card
  if (b.dataset.lang) { if (b.dataset.lang !== (window.HX.lang || 'sq')) { store.set('lang', b.dataset.lang); location.reload(); } return; }
  if (b.dataset.country) { country = b.dataset.country; chosen = null; step = 3; return view(); }
  if (b.dataset.city) { chosen = b.dataset.city; return view(); }
  if (b.dataset.notif) { notif = b.dataset.notif; return view(); }
  if (b.id === 'onbGps') {
    if (!navigator.geolocation) return window.HX.toast('Telefoni nuk e lejon lokacionin');
    b.textContent = 'Duke kërkuar…';
    return navigator.geolocation.getCurrentPosition(p => { chosen = P.nearest(p.coords.latitude, p.coords.longitude); country = P.cities()[chosen].c || 'northmacedonia'; step = 3; view(); },
      () => { b.textContent = 'Gjej lokacionin tim'; window.HX.toast('Lokacioni nuk u lejua. Zgjidhni shtetin.'); }, { timeout: 15000, maximumAge: 6e5 });
  }
  if (b.id === 'onbDone') {
    P.setCity(chosen); P.setNotif(notif !== 'off', notif === 'ez' || notif === 'tel', notif === 'tel' ? 'tel' : 'ez'); store.set('onb', true); store.set('onbS', null);
    ov.classList.add('out'); document.documentElement.classList.remove('onb-on'); setTimeout(() => ov.remove(), 350);
    if (window.HX.homeTimes) window.HX.homeTimes();
    location.hash = 'kreu'; return;
  }
  if (b.dataset.go) { step = +b.dataset.go; view(); }
});
view();
})();
