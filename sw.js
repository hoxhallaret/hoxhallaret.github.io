// Offline: keeps the pages, data and fonts so dhikr, hadith and ayat open without internet.
const V='hx-v53';
const CORE=['./','index.html','style.css','palettes.css','app.js','studio.js','kibla.js','mushaf.js','namazi.js','onboarding.js','settings.js','update.js','data/takvim/index.js','data/quran/meta.js','fonts/surah_names.woff','fonts/qcf/bsml.woff','data/places.js','data/content.js','data/videos.js','data/quotes.js','logo.png','icon192.png','fonts/brico-800.woff','fonts/brico-600.woff','fonts/brico-300.woff','fonts/jakarta.woff','fonts/amiri.woff'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
