// Offline: keeps the pages, data and fonts so dhikr, hadith and ayat open without internet.
const V='hx-v165';
const CORE=['./','index.html','style.css','palettes.css','rregullat.css','fx.js','duate.js','data/mburoja.js','data/mburoja_plus.js','data/dhikr_thjeshte.js','data/dhikr_ref.js','data/mk_dua.js','app.js','studio.js','kibla.js','mushaf.js','namazi.js','onboarding.js','settings.js','update.js','data/takvim/index.js','data/hixhri.js','kalendari.js','data/quran/meta.js','fonts/surah_names.woff','fonts/qcf/bsml.woff','data/places.js','data/content.js','data/videos.js','data/quotes.js','logo.png','icon192.png','fonts/poppins-light.woff2','fonts/poppins-regular.woff2','fonts/poppins-bold.woff2','fonts/brico-800.woff','fonts/brico-600.woff','fonts/brico-300.woff','fonts/jakarta.woff','fonts/amiri.woff'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // the page itself: always ask the site if it changed (no 10-minute browser cache), so a new version shows at once
  const fresh=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  const net=()=>(fresh?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request)).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}return r});
  // Qur'an page fonts and page data never change: once saved, open them straight from the phone (fast, no waiting on the internet).
  // If they ever change, raise V above so the old copies are dropped.
  if(/\/fonts\/|\/data\/quran\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(m=>m||net()));return;}
  e.respondWith(net().catch(()=>caches.match(e.request)));
});
