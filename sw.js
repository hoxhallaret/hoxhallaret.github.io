// user 16 Dec 2026: the whole Qur'an is saved by mushaf.js into the lasting store "hx-quran" (never deleted on updates).
// user 24 Dec 2026: the hoxha photos are kept in the lasting store "hx-foto" (p5.js keepPhotos), also never deleted.
// Offline: keeps the pages, data and fonts so dhikr, hadith and ayat open without internet.
// user 8 Dec 2026: Kreu waited 2-3 s on every opening (every file was asked from the internet first, one after another).
// Now everything opens straight from the phone; the internet only refreshes the saved copy in the background.
// A new version still shows at once: a new sw.js (V below) is found on opening, it saves the new files and the page reloads once.
const V='hx-v242';
const CORE=['./','index.html','style.css','palettes.css','rregullat.css','p5.css','p6.css','vjeter.css','logo-dark.png','data/videos_all.js','p5.js','img/kreu-meka.webp','fx.js','recit.js','histori.js','img/histori/udhetimi.webp','data/dua_ayat.js','data/ekran.js','fonts/ajete.woff2','duate.js','data/mburoja.js','data/mburoja_plus.js','data/dhikr_thjeshte.js','data/dhikr_ref.js','data/mk_dua.js','data/profiles_mk.js','app.js','studio.js','kibla.js','mushaf.js','namazi.js','onboarding.js','settings.js','update.js','data/takvim/index.js','data/hixhri.js','kalendari.js','data/quran/meta.js','data/quran/mk/names.js','data/hox.js','data/profiles.js','data/hoxlook.js','data/facetop.js','i18n.js','stats.js','fonts/surah_names.woff','fonts/qcf/bsml.woff','data/places.js','data/content.js','data/videos.js','data/quotes.js','logo.png','icon192.png','icon180.png','icon512.png','icon512m.png','manifest.webmanifest','fonts/poppins-light.woff2','fonts/poppins-regular.woff2','fonts/poppins-bold.woff2','fonts/poppins-extrabold.woff2','fonts/mont-cy-light.woff2','fonts/mont-cy-xb.woff2','fonts/brico-800.woff','fonts/brico-600.woff','fonts/brico-300.woff','fonts/jakarta.woff','fonts/amiri.woff','fonts/saw.woff2'];
// cache:'reload' = take the files from the site itself, never an old copy from the browser's 10-minute cache
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='hx-quran'&&x!=='hx-foto').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const save=(key,r)=>{if(r&&r.ok&&r.type==='basic'){const c=r.clone(),s=typeof key==='string'?key:key.url;caches.open(/\/img\/(profil|histori)\//.test(s)?'hx-foto':/\/data\/(ze|takvim|quran)\//.test(s)&&!/index\.js|meta\.js|names\.js/.test(s)?'hx-quran':V).then(x=>x.put(key,c));}return r};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin)return;
  // the ezan audio is read in pieces (Range): straight from the internet/browser, never through the saved copy
  if(q.headers.has('range')||/\/audio\//.test(u.pathname))return;
  // explicit "fresh" checks (the Android version file): always the internet
  if(q.cache==='no-store'||q.cache==='reload'){e.respondWith(fetch(q).catch(()=>caches.match(q)));return;}
  const home=/\/(index\.html)?$/.test(u.pathname);
  if(q.mode==='navigate'&&!home){e.respondWith(fetch(q).then(r=>save(q,r)).catch(()=>caches.match(q,{ignoreSearch:true})));return;}
  // the main page: open the saved copy at once, refresh it in the background
  const key=home?'index.html':q;
  const net=()=>fetch(home?new Request(u.origin+u.pathname,{cache:'no-cache',credentials:'same-origin'}):q).then(r=>save(key,r));
  // a file asked with ?v= that is not saved yet: the copy saved at install (same version, fetched fresh) is the same file
  const vx=!home&&u.searchParams.has('v');
  e.respondWith(caches.match(key,home?{ignoreSearch:true}:undefined).then(m=>m||(vx?caches.open(V).then(c=>c.match(u.origin+u.pathname)):m)).then(m=>{
    if(!m)return net();
    // files with ?v= (and Qur'an fonts/pages) never change under the same name: no need to ask the internet again
    if(!home&&(u.searchParams.has('v')||/\/fonts\/|\/data\/quran\//.test(u.pathname)))return m;
    e.waitUntil(net().catch(()=>{}));
    return m;
  }).catch(()=>net()));
});
