/* Vetëm në aplikacionin Android (APK nga lidhja): kur ka version më të ri, del shiriti "Ka version të ri — Shkarko".
   Numri i versionit të instaluar vjen nga aplikacioni (window.HX_ANDROID_VER = numri i ndërtimit në GitHub);
   numri i fundit është te app/android.json, që përditësohet VETËM pasi APK-ja e re është ngarkuar plotësisht.
   Kopja nga Google Play (HX_ANDROID_SRC = "play") është e nënshkruar me çelësin e Google-it: APK-ja nga lidhja nuk e
   përditëson dot ("App not installed"). Asaj i del shiriti vetëm kur android.json "play" ka version më të ri, dhe të çon te Play.
   android.json: "apk" = APK-ja e fundit (aplikacionet e reja), "play" = versioni i fundit në Google Play,
   "code" = vetëm për aplikacionet e vjetra (≤ 92, pa HX_ANDROID_SRC), që e lexojnë vetëm atë. */
(() => {
  /* user 5 Dec: the Android app takes every change of the site by itself (LiveWeb.kt). When the new page is saved
     on the phone: right after opening it just reloads; later (the user is reading) a small bar with one button. */
  const t0 = Date.now(); let touched = false;
  addEventListener('pointerdown', () => { touched = true; }, { once: true, passive: true });
  window.HX.liveNew = () => {
    if (!touched && Date.now() - t0 < 8000) { location.reload(); return; }
    if (document.getElementById('updLive')) return;
    const M = window.HX.lang === 'mk', el = document.createElement('div');
    el.id = 'updLive'; el.className = 'upd'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="upd-t"><b>${M ? 'Апликацијата е ажурирана' : 'Aplikacioni u përditësua'}</b><span>${M ? 'Притисни за да ги видиш новостите.' : 'Shtyp për t’i parë të rejat.'}</span></div>` +
      `<div class="upd-b"><button type="button" class="upd-go">${M ? 'Освежи' : 'Rifresko'}</button><button type="button" class="upd-no">${M ? 'Подоцна' : 'Më vonë'}</button></div>`;
    el.querySelector('.upd-go').onclick = () => location.reload();
    el.querySelector('.upd-no').onclick = () => el.remove();
    document.body.appendChild(el);
  };
})();
(() => {
  const have = Number(window.HX_ANDROID_VER || 0);
  if (!have) return;
  const { store } = window.HX;
  const PLAY = window.HX_ANDROID_SRC === 'play';
  const APK = PLAY ? 'https://play.google.com/store/apps/details?id=com.hoxhallarettane.app'
                   : 'https://github.com/hoxhallaret/app-android/releases/download/test-1/Hoxhallaret.apk';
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
      `<span>${PLAY ? (M ? 'Ажурирај ја од Google Play.' : 'Përditësoje nga Google Play.')
                    : (M ? 'Преземи ја и притисни Install. Не треба да ја бришеш старата.' : 'Shkarkoje dhe shtyp Install. Nuk ka nevojë ta fshish të vjetrin.')}</span></div>` +
      `<div class="upd-b"><a class="upd-go" href="${APK}">${PLAY ? (M ? 'Ажурирај' : 'Përditëso') : (M ? 'Преземи' : 'Shkarko')}</a>` +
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
        const code = j && Number(PLAY ? j.play : (j.apk || j.code));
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
