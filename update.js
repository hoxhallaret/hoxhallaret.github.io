/* Vetëm në aplikacionin Android (APK nga lidhja): kur ka version më të ri, del shiriti "Ka version të ri — Shkarko".
   Numri i versionit të instaluar vjen nga aplikacioni (window.HX_ANDROID_VER = numri i ndërtimit në GitHub);
   numri i fundit është te app/android.json, që përditësohet VETËM pasi APK-ja e re është ngarkuar plotësisht.
   Kopja nga Google Play (HX_ANDROID_SRC = "play") është e nënshkruar me çelësin e Google-it: APK-ja nga lidhja nuk e
   përditëson dot ("App not installed"). Asaj i del shiriti vetëm kur android.json "play" ka version më të ri, dhe të çon te Play.
   android.json: "apk" = APK-ja e fundit (aplikacionet e reja), "play" = versioni i fundit në Google Play,
   "code" = vetëm për aplikacionet e vjetra (≤ 92, pa HX_ANDROID_SRC), që e lexojnë vetëm atë. */
(() => {
  /* user 5 Dec: the Android app takes every change of the site by itself (LiveWeb.kt).
     user 30 Dec 2026 (HARD): it must reach every Android WITHOUT a "Rifresko" button. When the new page is saved on the phone:
     - right after opening, before any touch: it switches at once;
     - later: it waits until the app has been in the background for 45 s, then switches and comes back to the same place;
     - never while the Qur'an is on (playing or paused), a video is open, or something is being written / made (Foto, welcome screens);
     - in every case the next full opening already uses the new page. */
  const t0 = Date.now(), WAIT = 45e3, KEY = 'hx-back'; let touched = false, ready = false, hid = 0, tm = 0;
  addEventListener('pointerdown', () => { touched = true; }, { once: true, passive: true });
  const busy = () => {
    const z = window.HX.rz, a = document.activeElement;
    try { if (z && ((z.on && z.on()) || (z.state && z.state().now))) return true; } catch (e) {}
    if (window.HX.ezOn && window.HX.ezOn()) return true;
    if (/^#(foto|studio)/.test(location.hash) || document.querySelector('iframe[src*="youtube"]')) return true;
    if ([].some.call(document.querySelectorAll('audio,video'), m => !m.paused)) return true;
    if ([].some.call(document.querySelectorAll('.onb'), o => o.offsetHeight > 0)) return true;
    return !!(a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value);
  };
  const go = () => {
    if (!ready || busy()) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ h: location.hash, y: Math.round(scrollY), t: Date.now() })); } catch (e) {}
    ready = false; location.reload();
  };
  window.HX.liveNew = () => {
    ready = true;
    if (!touched && Date.now() - t0 < 8000) { go(); return; }
    if (document.hidden) { hid = hid || Date.now(); clearTimeout(tm); tm = setTimeout(go, WAIT); }
  };
  document.addEventListener('visibilitychange', () => {
    clearTimeout(tm);
    if (document.hidden) { hid = Date.now(); if (ready) tm = setTimeout(() => { if (document.hidden) go(); }, WAIT); }
    else if (ready && hid && Date.now() - hid >= WAIT) go();
  });
  // after the switch: back to the place where the user was
  try {
    const b = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY);
    if (b && b.y > 0 && b.h === location.hash && Date.now() - b.t < 6e5) {
      let n = 0; const iv = setInterval(() => {
        if (touched || ++n > 20) { clearInterval(iv); return; }
        if (document.documentElement.scrollHeight - innerHeight >= b.y) { scrollTo(0, b.y); if (n > 3 && Math.abs(scrollY - b.y) < 4) clearInterval(iv); }
      }, 150);
    }
  } catch (e) {}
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
