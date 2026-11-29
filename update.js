/* Vetëm në aplikacionin Android (APK nga lidhja): kur ka version më të ri, del shiriti "Ka version të ri — Shkarko".
   Numri i versionit të instaluar vjen nga aplikacioni (window.HX_ANDROID_VER = numri i ndërtimit në GitHub);
   numri i fundit është te app/android.json, që përditësohet VETËM pasi APK-ja e re është ngarkuar plotësisht. */
(() => {
  const have = Number(window.HX_ANDROID_VER || 0);
  if (!have) return;
  const { store } = window.HX;
  const APK = 'https://github.com/hoxhallaret/app-android/releases/download/test-1/Hoxhallaret.apk';
  const DAY = 864e5;
  const mk = () => window.HX.lang === 'mk';

  function show(code) {
    if (document.getElementById('upd')) return;
    const M = mk();
    const el = document.createElement('div');
    el.id = 'upd';
    el.className = 'upd';
    el.setAttribute('role', 'status');
    el.innerHTML =
      `<div class="upd-t"><b>${M ? 'Има нова верзија на апликацијата' : 'Ka version të ri të aplikacionit'}</b>` +
      `<span>${M ? 'Преземи ја и притисни Install. Не треба да ја бришеш старата.' : 'Shkarkoje dhe shtyp Install. Nuk ka nevojë ta fshish të vjetrin.'}</span></div>` +
      `<div class="upd-b"><a class="upd-go" href="${APK}">${M ? 'Преземи' : 'Shkarko'}</a>` +
      `<button type="button" class="upd-no">${M ? 'Подоцна' : 'Më vonë'}</button></div>`;
    el.querySelector('.upd-no').onclick = () => { store.set('updLater', { code, at: Date.now() }); el.remove(); };
    el.querySelector('.upd-go').addEventListener('click', () => setTimeout(() => el.remove(), 400));
    document.body.appendChild(el);
  }

  let busy = false, lastCheck = 0;
  function check() {
    if (busy || !navigator.onLine || Date.now() - lastCheck < 30 * 60e3) return;
    busy = true; lastCheck = Date.now();
    fetch('https://hoxhallaret.github.io/app/android.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        const code = j && Number(j.code);
        if (!code || code <= have) return;
        const later = store.get('updLater', null);
        if (later && later.code === code && Date.now() - later.at < DAY) return;   // "Më vonë" = again after one day
        show(code);
      })
      .catch(() => {})
      .then(() => { busy = false; });
  }
  setTimeout(check, 4000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();
