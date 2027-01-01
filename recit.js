/* Recitation of the whole Qur'an (user 30 Dec 2026: "vendos recitues siç ka quran.com: Mishary Rashid Alafasy, Yasser Al-Dosari, Maher Al-Mu'aiqly, Idris Abkar,
   sipas sureve, dhe dëgjimet e fundit të ruhen patjetër").
   Full surahs and word times ONLY from mp3quran.net (it allows developers to use them); never Quran.com data (its terms forbid it). Each surah can be saved on the phone (IndexedDB) and then plays without internet.
   The last listenings (reciter, surah, second) are always saved: localStorage hx-rzl. Nothing loads before he presses play. */
(() => {
const { $, esc, toast, store } = window.HX, MK = store.get('lang', 'sq') === 'mk', L = (a, b) => MK ? b : a;
const R = [['abubakr-shatri', 'Abu Bakr Ash-Shatri', 'Абу Бакр Аш-Шатри'], ['mishary-alafasy', 'Mishary Rashid Alafasy', 'Мишари Рашид Алафаси'], ['yasser-dosari', 'Yasser Al-Dosari', 'Јасер Ал-Досари'], ['maher-muaiqly', "Maher Al-Mu'aiqly", 'Махер Ал-Муајкли'], ['idrees-abkar', 'Idris Abkar', 'Идрис Абкар'],
  ['abdulrahman-sudais', 'Abdur-Rahman As-Sudais', 'Абдурахман Ас-Судејс'],
  ['saud-shuraim', 'Saud Ash-Shuraim', 'Сауд Аш-Шурејм'],
  ['saad-ghamdi', 'Saad Al-Ghamdi', 'Сад Ал-Гамди'],
  ['hani-rifai', 'Hani Ar-Rifai', 'Хани Ар-Рифаи'],
  ['khalifa-tunaiji', 'Khalifa At-Tunaiji', 'Халифа Ат-Тунејџи'],
  ['bandar-baleela', 'Bandar Baleela', 'Бандар Балила'],
  ['ali-jaber', 'Ali Jaber', 'Али Џабир'],
  ['abdulbasit-abdulsamad.r3', 'Abdul Basit Abdus-Samad', 'Абдул Басит Абдус-Самад'],
  ['abdulbasit-abdulsamad', 'Abdul Basit (Mujawwad)', 'Абдул Басит (Муџеввед)'],
  ['mahmoud-husary', 'Mahmoud Khalil Al-Husary', 'Махмуд Халил Ал-Хусари'],
  ['mahmoud-husary.r6', 'Al-Husary (Muallim)', 'Ал-Хусари (Муалим)'],
  ['muhammad-minshawi', 'Mohamed Siddiq Al-Minshawi', 'Мухамед Сидик Ал-Миншави']];   // exact names by the user, 30 Dec 2026
const rName = r => { const x = R.find(v => v[0] === r) || R[0]; return MK ? x[2] : x[1]; };
const sName = n => MK && window.QMK ? window.QMK[n - 1] : window.QM.s[n - 1].sq;
const IN0 = R.slice(0, 5).map(x => x[0]), IN = (r, n) => IN0.includes(r) && (n === 1 || n >= 93), inU = (r, n) => `data/ze/${r}/${String(n).padStart(3, '0')}.m4a`;   // these surahs come inside the app
const MB = {'mishary-alafasy': 1718, 'yasser-dosari': 1440, 'maher-muaiqly': 709, 'idrees-abkar': 1787, 'abdulrahman-sudais': 1222, 'saud-shuraim': 1052, 'saad-ghamdi': 1071, 'abubakr-shatri': 1501, 'hani-rifai': 1481, 'khalifa-tunaiji': 1214, 'bandar-baleela': 1793, 'ali-jaber': 2232, 'abdulbasit-abdulsamad.r3': 448, 'abdulbasit-abdulsamad': 3492, 'mahmoud-husary': 2470, 'mahmoud-husary.r6': 2773, 'muhammad-minshawi': 1670};
// "name.r3" = another recording of the same reciter
const url = (r, n) => `https://cdn.mp3quran.net/audio/${r.split('.')[0]}/${r.split('.')[1] || 'r1'}/${String(n).padStart(3, '0')}.mp3`;
const mm = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
/* user 31 Dec 2026: Abu Bakr Ash-Shatri is the first reciter; everybody can choose another one. Who only ever heard the old first reciter (never chose) gets him once. */
if (!store.get('rzF')) { store.set('rzF', 1); const l0 = [].concat(store.get('rzl', []) || []).filter(Boolean); if (store.get('rzR', '') === 'mishary-alafasy' && l0.every(x => x.r === 'mishary-alafasy')) store.set('rzR', R[0][0]); }
let rec = store.get('rzR', R[0][0]); if (!R.some(x => x[0] === rec)) rec = R[0][0];
let cur = null, au = null, open = false, blobU = '', lastSave = 0, want = 0, tok = 0;
const I = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.3c0-1 1.1-1.6 2-1.1l10 6.7c.8.5.8 1.7 0 2.2l-10 6.7c-.9.5-2-.1-2-1.1z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.3" height="15" rx="1.5"/><rect x="13.7" y="4.5" width="4.3" height="15" rx="1.5"/></svg>',
  av: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 5 7 7-7 7M13.5 5l7 7-7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5.5c0-.9 1-1.4 1.7-.9l8.8 6.5c.6.4.6 1.4 0 1.8l-8.8 6.5c-.7.5-1.7 0-1.7-.9z"/><rect x="16.7" y="4.5" width="2.6" height="15" rx="1.3"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

/* ---------- surahs saved on the phone ---------- */
let dbP = null; const saved = new Set(), busy = {};
const db = () => dbP || (dbP = new Promise((ok, no) => { const q = indexedDB.open('hx-ze', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
const tx = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('s', m), q = f(t.objectStore('s')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));
const loadSaved = () => tx('readonly', s => s.getAllKeys()).then(k => { k.forEach(x => saved.add(x)); paint(); setTimeout(goOn, 6000); }).catch(() => {});
const cell = () => { const c = navigator.connection; return !!(c && (c.type === 'cellular' || c.saveData)); };
async function keep(r, n, q0) {   // q0 = quietly, by itself: 1 = while he listens, 2 = the whole Qur'an
  const k = r + '/' + n;
  if (q0 && (busy[k] || saved.has(k))) return true;
  if (q0 === 1) try { const e = await navigator.storage.estimate(); if (e.quota && e.quota - e.usage < 4e8) return false; } catch (e) {}
  if (busy[k] && q0) return true;
  if (busy[k]) { busy[k].abort(); return; }
  if (saved.has(k)) { try { await tx('readwrite', s => s.delete(k)); saved.delete(k); toast(L('Recitimi u hoq nga telefoni.', 'Рецитацијата е избришана од телефонот.')); } catch (e) {} paint(); return; }
  if (!navigator.onLine) { if (q0) return false; toast(L('Për ta ruajtur duhet internet vetëm një herë.', 'За зачувување е потребен интернет само еднаш.')); return; }
  const c = busy[k] = new AbortController(); c.mb = 0; paint(); times(r); words(r);
  try {
    const q = await fetch(url(r, n), { signal: c.signal }); if (!q.ok) throw 0;
    const all = +q.headers.get('content-length') || 0; if (q0 === 1 && cell() && all > 8e6) { c.abort(); throw 0; } const parts = []; let got = 0, sh = 0;
    if (q.body && q.body.getReader) { const rd = q.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (Date.now() - sh > 400) { sh = Date.now(); c.t = all ? Math.floor(got / all * 100) + '%' : (got / 1048576).toFixed(1) + ' MB'; paint(); } } }
    else parts.push(await q.blob());
    if (all && got && got < all) throw 0;
    const b = new Blob(parts, { type: 'audio/mpeg' });
    await tx('readwrite', s => s.put(b, k)); saved.add(k);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    if (!q0) toast(L('U ruajt: ', 'Зачувано: ') + sName(n) + L('. Punon edhe pa internet.', '. Работи и без интернет.'));
  } catch (e) { delete busy[k]; if (q0) { paint(); return false; } if (!c.signal.aborted) toast(L('Nuk u ruajt. Kontrollo internetin ose vendin në telefon.', 'Не се зачува. Провери интернет или простор во телефонот.')); }
  delete busy[k]; paint(); return true;
}
/* the whole Qur'an of one reciter on the phone (user 30 Dec 2026: "recitimet instaloj në app të dëgjohen edhe pa internet"):
   surah after surah, one at a time; it goes on where it stopped */
let all = null, rmAsk = 0;
const have = r => { let k = 0; for (let n = 1; n <= 114; n++) if (IN(r, n) || saved.has(r + '/' + n)) k++; return k; };
async function install(r) {
  if (all) { const o = all; all = null; store.set('rzAll', ''); Object.keys(busy).forEach(k => k.startsWith(o + '/') && busy[k].abort()); paint(); return; }
  if (have(r) === 114) { if (Date.now() - rmAsk > 4000) { rmAsk = Date.now(); paint(); setTimeout(paint, 4100); return; } rmAsk = 0; try { await tx('readwrite', s => { let q; for (let n = 1; n <= 114; n++) q = s.delete(r + '/' + n); return q; }); [...saved].forEach(k => k.startsWith(r + '/') && saved.delete(k)); } catch (e) {} paint(); return; }
  if (!navigator.onLine) { toast(L('Për instalim duhet internet vetëm një herë.', 'За инсталација е потребен интернет само еднаш.')); return; }
  try { const e = await navigator.storage.estimate(); if (e.quota && e.quota - e.usage < MB[r] * 1e6 * (114 - have(r)) / 114) { toast(L('Në telefon nuk ka vend të mjaftueshëm.', 'Нема доволно простор во телефонот.')); return; } } catch (e) {}
  all = r; store.set('rzAll', r); paint(); let bad = 0;
  for (let n = 1; n <= 114 && all === r; n++) { if (IN(r, n) || saved.has(r + '/' + n)) continue; const ok = await keep(r, n, 2); if (all !== r) return; if (!ok) { if (++bad > 2) break; await new Promise(f => setTimeout(f, 3000)); n--; } else bad = 0; }
  if (all !== r) return; all = null;
  if (have(r) === 114) { store.set('rzAll', ''); toast(L("Krejt Kur'ani u instalua. Punon edhe pa internet.", 'Целиот Куран е инсталиран. Работи и без интернет.')); }
  else toast(L('Instalimi u ndal. Vazhdon vetë kur ka internet.', 'Инсталацијата застана. Продолжува сама кога има интернет.'));
  paint();
}
const goOn = () => { const r = store.get('rzAll', ''); if (r && MB[r] && !all && navigator.onLine && !cell() && have(r) < 114) install(r); };
addEventListener('online', () => setTimeout(goOn, 3000));
const insBtn = () => { const k = have(rec), on = all === rec, full = k === 114, ask = full && Date.now() - rmAsk < 4000;
  return `<button type="button" class="rz-in${full ? ' ok' : ''}" data-in="1"><i>${full && !ask ? I.ok : on ? I.pause : I.down}</i><span><b>${ask ? L('Prek përsëri për ta hequr', 'Допри повторно за бришење') : full ? L("Krejt Kur'ani është në telefon", 'Целиот Куран е во телефонот') : on ? L('Po instalohet…', 'Се инсталира…') : L("Instalo krejt Kur'anin", 'Инсталирај го целиот Куран')}</b><small>${full ? L('Dëgjohet pa internet', 'Се слуша без интернет') : on ? `${k} / 114 ${L('sure', 'сури')}` : `${rName(rec)} · ${MB[rec]} MB · ${L('më mirë me Wi-Fi', 'подобро со Wi-Fi')}`}</small>${on ? `<em style="width:${(k / 1.14).toFixed(0)}%"></em>` : ''}</span></button>`; };

/* ---------- last listenings ---------- */
const list = () => { const l = store.get('rzl', []); return Array.isArray(l) ? l.filter(x => x && x.n >= 1 && x.n <= 114) : []; };
function remember(force) {
  if (!cur || !au) return; const now = Date.now(); if (!force && now - lastSave < 4000) return; lastSave = now;
  const t = want || au.currentTime || 0, d = isFinite(au.duration) ? au.duration : cur.d || 0;
  store.set('rzl', [{ r: cur.r, n: cur.n, t: Math.floor(t), d: Math.floor(d) }].concat(list().filter(x => !(x.r === cur.r && x.n === cur.n))).slice(0, 8));
}

/* ---------- player ---------- */
function audio() {
  if (au) return au;
  au = new Audio(); au.preload = 'auto';
  au.addEventListener('loadedmetadata', () => { if (want) { try { au.currentTime = Math.min(want, au.duration - 1); } catch (e) {} want = 0; } prog(); });
  au.addEventListener('timeupdate', () => { prog(); remember(); sync(); if (bad && !au.paused && Math.abs(au.currentTime - badT) > 3) bad = 0; const d = au.duration; if (isFinite(d) && d - au.currentTime < 180) prep(); });
  ['loadedmetadata', 'seeked', 'playing'].forEach(e => au.addEventListener(e, place2));
  au.addEventListener('waiting', () => { clearTimeout(slow); const my = tok; slow = setTimeout(() => { if (my === tok && cur && !au.paused && au.readyState < 3 && navigator.onLine && !blobU) play(cur.n, cur.r, au.currentTime || want); }, 25000); });
  ['playing', 'pause'].forEach(e => au.addEventListener(e, () => clearTimeout(slow)));
  ['play', 'playing', 'pause', 'waiting'].forEach(e => au.addEventListener(e, () => { if (e === 'pause') remember(true); paint(); awSoon(); }));
  au.addEventListener('ended', () => { if (!cur) return; want = 0; const o = cur; store.set('rzl', list().map(x => x.r === o.r && x.n === o.n ? { ...x, t: 0 } : x)); play(nx && nx.f === o.r + '/' + o.n ? nx.n : nextN(o.r, o.n), o.r, 0); });
  au.addEventListener('error', () => { if (!cur || !au.getAttribute('src')) return; want = want || au.currentTime || 0; badT = want; remember(true); cur.bad = 1; bad++; const net = navigator.onLine;
    if (bad === 1) toast(net ? L('Lidhja u ndërpre. Po provoj përsëri…', 'Врската се прекина. Се обидувам повторно…') : L('Nuk ka internet. Recitimi vazhdon vetë kur të kthehet.', 'Нема интернет. Рецитацијата продолжува сама кога ќе се врати.'));
    const my = tok; if (bad < 60) setTimeout(() => { if (my === tok) again(); }, Math.min(15000, 1500 * bad)); paint(); });
  return au;
}
/* user 30 Dec 2026: "nëse mbaron surja, të fillojë vetë tjetra, edhe me ekran të fikur … Kurani i lëshuar pa ndalë … në makinë me Bluetooth":
   the next surah is made ready before this one ends (a phone with the screen off lets only an immediate start through), after 114 comes 1;
   without internet it goes on with the surahs that are on the phone; when the line breaks it tries again by itself. */
let nx = null, bad = 0, badT = 0, slow = 0, reload = null, ezR = 0;
const inPh = (r, n) => IN(r, n) || saved.has(r + '/' + n);
const nextN = (r, n) => { if (!navigator.onLine) for (let i = 1; i <= 114; i++) { const m = (n - 1 + i) % 114 + 1; if (inPh(r, m)) return m; } return n % 114 + 1; };
const blobOf = (r, n) => saved.has(r + '/' + n) ? tx('readonly', s => s.get(r + '/' + n)) : IN(r, n) ? fetch(inU(r, n)).then(q => q.ok ? q.blob() : Promise.reject()).then(b => b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mp4' })) : Promise.reject();
const drop = () => { if (nx && nx.u) URL.revokeObjectURL(nx.u); nx = null; };
function prep() {
  const f = cur.r + '/' + cur.n; if (nx && nx.f === f) return; drop(); const r = cur.r, o = nx = { f, n: nextN(r, cur.n), u: '' }, k = r + '/' + o.n;
  const get = () => blobOf(r, o.n).then(b => { if (nx === o) { o.u = URL.createObjectURL(b); o.k = k; } }).catch(() => {});
  if (inPh(r, o.n)) get(); else keep(r, o.n, 1).then(() => nx === o && saved.has(k) && get());
}
function again() { if (!cur || !cur.bad) return; if (navigator.onLine || inPh(cur.r, cur.n)) play(cur.n, cur.r, want); else { const m = nextN(cur.r, cur.n); if (bad > 3 && inPh(cur.r, m)) play(m, cur.r, 0); else if (bad < 60) { bad++; const my = tok; setTimeout(() => { if (my === tok) again(); }, 8000); } } }
addEventListener('online', () => setTimeout(again, 500));
document.addEventListener('visibilitychange', () => { if (!document.hidden && cur && au) { if (cur.blk) { cur.blk = 0; const p = au.play(); if (p) p.catch(() => {}); } again(); if (reload && au.paused) reload(); } });
function play(n, r, t) {
  if (window.HX.hsStop) window.HX.hsStop();   // a story (histori.js) never sounds together with the Qur'an
  const a = audio(), my = ++tok; if (cur && !a.paused) remember(true);
  r = r || rec; const k = r + '/' + n; if (t == null) { const l = list().find(x => x.r === r && x.n === n); t = l && l.d && l.t < l.d - 5 ? l.t : 0; }
  cur = { r, n, d: 0 }; rec = r; store.set('rzR', r); want = t || 0;
  const me = cur, go = src => { if (my !== tok) return; a.src = src; const p = a.play(); if (p) p.catch(e => { if (e && e.name === 'NotAllowedError' && document.hidden) me.blk = 1; paint(); }); media(); paint(); };
  const old = blobU; blobU = '';
  if (nx && nx.k === k && nx.u) { blobU = nx.u; nx = null; go(blobU); }
  else if (saved.has(k)) tx('readonly', s => s.get(k)).then(b => { if (my !== tok) return; blobU = URL.createObjectURL(b); go(blobU); }).catch(() => go(url(r, n)));
  else if (IN(r, n)) fetch(inU(r, n)).then(q => q.ok ? q.blob() : Promise.reject()).then(b => { if (my !== tok) return; if (blobU) URL.revokeObjectURL(blobU); blobU = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mp4' })); go(blobU); }).catch(() => go(url(r, n)));
  else { go(url(r, n)); setTimeout(() => { if (my === tok && au && !au.paused && !saved.has(k)) keep(r, n, 1); }, 12000); }
  if (old) setTimeout(() => URL.revokeObjectURL(old), 1000);
  now = ''; times(r).then(() => { if (my === tok) sync(); }); words(r);
  remember(true); paint();
}
/** one ayah forward or back (user 30 Dec 2026). Back = the start of this ayah, and once more = the ayah before */
function step(d) {
  if (!cur) return; const go = () => { const t = TM[cur.r] && TM[cur.r][cur.n - 1], a = at(); if (!t || !a) { seek(d * 10); return; }
    const v = Math.max(1, a.v), x = (want || au.currentTime || 0) - t[v - 1] / 10; let g = d > 0 ? v + 1 : x > 2.5 ? v : v - 1;
    if (g > t.length - 1) { if (cur.n < 114) play(cur.n + 1, cur.r, 0); return; } if (g < 1) g = 1;
    const s = g === 1 && cur.n !== 1 ? 0 : t[g - 1] / 10; if (isFinite(au.duration) && au.readyState) { want = 0; au.currentTime = s; } else want = s;
    remember(true); sync(); prog(); };
  times(cur.r).then(() => cur && go());
}
function toggle() {
  if (!cur) return; tch = Date.now(); const a = audio();
  if (cur.bad || !a.getAttribute('src')) { play(cur.n, cur.r, want || a.currentTime || 0); return; }
  if (a.paused) { const p = a.play(); if (p) p.catch(() => {}); } else a.pause();
}
const seek = d => { if (au && isFinite(au.duration)) { au.currentTime = Math.max(0, Math.min(au.duration - 1, au.currentTime + d)); remember(true); } };
function stop() { if (!cur) return; remember(true); tok++; bad = 0; drop(); au.pause(); cur = null; if (reload) setTimeout(reload, 300); au.removeAttribute('src'); au.load(); if (blobU) { URL.revokeObjectURL(blobU); blobU = ''; } open = false; follow = false; now = ''; light(''); if ('mediaSession' in navigator) navigator.mediaSession.metadata = null; paint(); }
function media() {
  if (!('mediaSession' in navigator) || !window.MediaMetadata || !cur) return;
  const m = navigator.mediaSession, set = (a, f) => { try { m.setActionHandler(a, f); } catch (e) {} };
  try { m.metadata = new MediaMetadata({ title: L('Surja ', 'Сура ') + sName(cur.n), artist: rName(cur.r), album: L("Kur'ani", 'Куранот'), artwork: [{ src: new URL('icon512.png', location.href).href, sizes: '512x512', type: 'image/png' }] }); } catch (e) {}
  set('play', toggle); set('pause', () => au && au.pause()); set('previoustrack', () => key('prev')); set('nexttrack', () => key('next'));   // steering wheel, headphones, screen off: surah back / forward
  set('seekto', e => { if (e && isFinite(e.seekTime)) { au.currentTime = e.seekTime; remember(true); } });
}
/* user 30 Dec 2026 (HARD): "kur të lexoj Kuran në arabisht edhe me zë, mos fiket ekrani por të rrijë ndez".
   On while a Qur'an page is open or the recitation plays with the app on the screen. The power button still switches the screen off
   (the voice goes on). So a forgotten phone does not burn all night: without any touch 30 min of silent reading, 3 hours of recitation. */
let awS = null, awL = null, awT = 0, tch = Date.now();
function awake() {
  const pl = !!(cur && au && !au.paused), rd = /^#mushaf-\d/.test(location.hash), id = Date.now() - tch, on = !document.hidden && (pl ? id < 108e5 : rd && id < 18e5);
  if (on !== awS) { awS = on; if (window.HX_APP) try { window.webkit.messageHandlers.hx.postMessage({ t: 'awake', on }); } catch (e) {} }
  if (!navigator.wakeLock) return;
  if (on && (!awL || awL.released)) { const o = awL = { released: false }; navigator.wakeLock.request('screen').then(l => { if (awL === o && awS) awL = l; else l.release(); }).catch(() => { if (awL === o) awL = null; }); }
  else if (!on && awL) { const l = awL; awL = null; if (l.release) l.release().catch(() => {}); }
}
const awSoon = () => { clearTimeout(awT); awT = setTimeout(awake, 400); };
['pointerdown', 'wheel', 'keydown'].forEach(e => addEventListener(e, () => { tch = Date.now(); if (awS === false && /^#mushaf-\d/.test(location.hash)) awSoon(); }, { passive: true }));
addEventListener('hashchange', () => { tch = Date.now(); awSoon(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) tch = Date.now(); awSoon(); }); setInterval(awake, 30000); awSoon();
function place2() { if (!cur || !isFinite(au.duration)) return; const m = navigator.mediaSession; if (m) try { m.playbackState = au.paused ? 'paused' : 'playing'; m.setPositionState({ duration: au.duration, position: Math.min(au.currentTime, au.duration), playbackRate: 1 }); } catch (e) {} nat(1); }
/* the Android app: its own service keeps the voice alive with the screen off and takes the buttons of the car / headphones */
let nS = ''; const nat = f => { if (!window.HX_ANDROID) return; const on = !!(cur && au && !au.paused), k = cur ? cur.r + '/' + cur.n + on : ''; if (k === nS && !f) return; nS = k; try { window.webkit.messageHandlers.hx.postMessage(cur ? { t: 'rz', on, title: L('Surja ', 'Сура ') + sName(cur.n), sub: rName(cur.r), d: isFinite(au.duration) ? Math.round(au.duration * 1000) : 0, p: Math.round((want || au.currentTime || 0) * 1000) } : { t: 'rz', stop: 1 }); } catch (e) {} };
/** one command from outside: play, pause, toggle, next, prev, stop */
function key(k) { if (!cur || !au) return; if (k === 'next') play(nextN(cur.r, cur.n), cur.r, 0); else if (k === 'prev') play(au.currentTime > 6 || cur.n === 1 ? cur.n : cur.n - 1, cur.r, 0); else if (k === 'stop') stop(); else if (k === 'play' ? au.paused : k === 'pause' ? !au.paused : 1) toggle(); }
window.HX.rzPause = z => { if (au && !au.paused) { au.pause(); if (z) ezR = 1; } };
window.HX.rzBack = () => { if (ezR && cur && au.paused) { const p = au.play(); if (p) p.catch(() => {}); } ezR = 0; };   // after the ezan it goes on by itself
addEventListener('pagehide', () => remember(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) remember(true); });

/* ---------- the ayat follow the voice (user 30 Dec 2026: "si reciton recituesi edhe si ndrohen ajetet") ----------
   data/quran/t/<reciter>.json = start of every ayah in tenths of a second (last number = end); pages.json = first ayah of every page.
   Without the file (old copy, no internet) the recitation simply plays. */
const TM = {}, tLoad = {}; let PG = null, now = '', follow = false;
const times = r => TM[r] ? Promise.resolve(TM[r]) : tLoad[r] || (tLoad[r] = Promise.all([fetch(`data/quran/t/${r}.json?v=7`).then(q => q.ok ? q.json() : Promise.reject()), PG || fetch('data/quran/t/pages.json?v=1').then(q => q.ok ? q.json() : Promise.reject())])
  .then(([t, p]) => { PG = p; return (TM[r] = t); }).catch(() => { tLoad[r] = null; return null; }));
/* word by word (user 30 Dec 2026: "ngjyra rri te fjala arabisht ku është recituesi dhe e ndjek; nëse e mban me texhvid, ngjyra qëndron aty"):
   data/quran/t/w-<reciter>.json = for every ayah the start of every word, tenths of a second after the ayah, base 36. Only the letters change colour. */
const WT = {}, wLoad = {};
/* the exact second of the voice (user 30 Dec 2026: "ngjyra të bjerë saktë në kohën e fjalës"): some phones renew currentTime only a few times a second, so the time between is counted by the clock */
let cT = -1, cP = 0, cL = 0, cR = 0; const clk = () => { if (want) return want; if (!au) return 0; const c = au.currentTime || 0, p = performance.now(); let v = c; if (au.paused || au.seeking || au.readyState < 3) { cT = c; cR = 0; return cL = c; } if (c !== cT) { cR = Math.abs(c - cL) < .6 ? 1 : 0; cT = c; cP = p; } else if (cR) v = c + Math.min(.4, (p - cP) / 1000 * (au.playbackRate || 1)); if (v < cL && cL - v < .3) v = cL; return cL = v; };   // counted on only when the voice really moves (cR); never a hair back: the colour would jump to the word before
let off = Math.max(-5, Math.min(5, +store.get('rzOff', 0) || 0)), LEAD = .8 - off;   // tenths: the colour needs a moment to be seen, so it starts just before the word; off = his own correction (Bluetooth sound comes later than the phone thinks)
const offT = () => (off > 0 ? '+' : off < 0 ? '−' : '') + (Math.abs(off) / 10).toFixed(1).replace('.', ',') + ' s';
const words = r => WT[r] ? Promise.resolve(WT[r]) : wLoad[r] || (wLoad[r] = fetch(`data/quran/t/w-${r}.json?v=9`).then(q => q.ok ? q.json() : Promise.reject()).then(j => (WT[r] = j)).catch(() => { wLoad[r] = null; return null; }));
let wNext = 90;   // milliseconds until the next word
const wAt = v => { const q = cur && WT[cur.r] && WT[cur.r][cur.n - 1], s = q && q[v - 1]; if (!s) return -1; let k = -1; const w = Array.isArray(s) ? s : (q[v - 1] = s.split(' ').map(x => { const y = x.split('.'); k = y[1] ? parseInt(y[0], 36) : k + 1; return [parseInt(y[1] || y[0], 36), k]; })), t = (clk() * 10 - TM[cur.r][cur.n - 1][v - 1] + LEAD) * 10; let i = -1; while (i + 1 < w.length && w[i + 1][0] <= t) i++; wNext = i + 1 < w.length ? (w[i + 1][0] - t) * 10 : 90; return w[Math.max(0, i)][1]; };   // "w.t" = he went back to the word w
/** the Arabic words of an ayah on the page, in order (in "Përkthim" the line is split into words once, when it is recited) */
function wEls(els) {
  if (!els || !els.length) return []; if (!els[0].classList.contains('ay')) return els;
  const ar = els[0].querySelector('.ay-ar'); if (!ar) return [];
  if (!ar.dataset.sp) { ar.dataset.sp = 1; const w = document.createTreeWalker(ar, 4), T = []; while (w.nextNode()) T.push(w.currentNode); T.forEach(n => { const f = document.createDocumentFragment(); n.data.split(/( +)/).forEach(x => { if (!x) return; if (x.trim()) { const e = document.createElement('span'); e.className = 'rw'; e.textContent = x; f.append(e); } else f.append(x); }); n.replaceWith(f); }); }
  return [...ar.querySelectorAll('.rw')];
}
let wOn = null;
function word(els, v) { const i = els && els.length && cur && v ? wAt(v) : -1, w = i >= 0 ? wEls(els)[i] : null; if (w === wOn) return; if (wOn) wOn.classList.remove('rz-c'); if (w) w.classList.add('rz-c'); wOn = w || null; }
const tE = { k: '', e: [] }; let raf = 0; const arm = ms => { clearTimeout(raf); raf = setTimeout(tick, ms); };   // ALWAYS one clock only (30 Dec 2026: during the Bismilah two were started from each one, thousands after a few seconds: the light and the phone got stuck)
const tick = () => { raf = 0; if (!cur || au.paused || document.hidden || !inBook() || !WT[cur.r]) return; const a = at(); if (a && a.v && cur.n + ':' + a.v === now) { if (tE.k !== now || !tE.e.length || !tE.e[0].isConnected) { tE.k = now; tE.e = [...document.querySelectorAll(`#mPage [data-k="${now}"]`)]; } word(tE.e, a.v); move(a, tE.e); } else if (a) sync(); arm(Math.max(12, Math.min(70, wNext + 4))); };
const pageOf = (n, v) => { if (!PG) return window.QM.s[n - 1].p; const k = n * 1000 + v; let a = 0, b = 603; while (a < b) { const m = (a + b + 1) >> 1; if (PG[m] <= k) a = m; else b = m - 1; } return a + 1; };
const at = () => { const t = cur && TM[cur.r] && TM[cur.r][cur.n - 1]; if (!t || !t.length) return null; const x = clk() * 10 + LEAD; let v = 0; while (v < t.length - 1 && t[v] <= x) v++; return { v, p: v ? Math.min(1, Math.max(0, (x - t[v - 1]) / Math.max(1, t[v] - t[v - 1]))) : 0 }; };
const inBook = () => location.hash.startsWith('#mushaf-');
function light(k) {
  const f = $('#mPage'); if (!f) return;
  f.classList.toggle('rz-f', !!k);
  const mine = [...f.querySelectorAll('.rz-w')], want2 = k ? [...f.querySelectorAll(`[data-k="${k}"]`)] : [];
  mine.forEach(e => want2.includes(e) || e.classList.remove('rz-w')); want2.forEach(e => e.classList.add('rz-w'));
  return want2;
}
let lastGo = 0;
function sync() {
  const a = at(); if (!a) { if (now) { now = ''; light(''); } return; }
  const v = Math.max(1, a.v), k = cur.n + ':' + v, moved = k !== now; if (moved) { now = k; sub2(); }
  if (!inBook()) return;
  const el = light(a.v || cur.n === 1 ? k : ''); f0(el, a.v); move(a, el);
}
/* the page goes with the voice by itself: the recited word stays in the upper part of the screen. A touch only waits a few seconds. */
let hold = 0, own = 0;
const goPage = p => { if (location.hash !== '#mushaf-' + p) { own = 1; location.hash = 'mushaf-' + p; } };
function move(a, el) {
  if (!follow || document.hidden || au.paused || Date.now() < hold || Date.now() - lastGo < 900) return;
  const f = $('#mPage'), v = Math.max(1, a.v); if (!f || !f.firstElementChild) return;
  const L2 = el && el.length ? el : [...f.querySelectorAll(`[data-k="${cur.n}:${v}"]`)];
  if (!L2.length) { if (Date.now() - lastGo > 1500) { lastGo = Date.now(); goPage(pageOf(cur.n, v)); } return; }
  const mb = document.querySelector('#v-mushaf .mbar'), top = (mb ? mb.getBoundingClientRect().bottom : 60) + 8, bot = (bar && !bar.hidden ? bar.getBoundingClientRect().top : innerHeight) - 12, view = bot - top;
  let y; if (wOn && a.v && wOn.isConnected) { const r = wOn.getBoundingClientRect(); y = (r.top + r.bottom) / 2; }
  else { const y0 = L2[0].getBoundingClientRect().top, y1 = L2[L2.length - 1].getBoundingClientRect().bottom; y = y0 + 24 + Math.max(0, y1 - y0 - 48) * (a.v ? a.p : 0); }
  if (y > top + view * .08 && y < top + view * .56) return;
  lastGo = Date.now(); scrollBy({ top: y - top - view * .27, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches || Math.abs(y - top) > innerHeight * 3 ? 'instant' : 'smooth' });
}
const f0 = (el, v) => { const p = $('#mPage'); if (p) p.classList.toggle('rz-nw', !(cur && v && WT[cur.r] && WT[cur.r][cur.n - 1] && WT[cur.r][cur.n - 1][v - 1])); word(el, v); if (!raf && au && !au.paused) arm(90); };
const sub2 = () => { const s = bar && bar.querySelector('.rz-nm small'); if (s && cur) s.textContent = rName(cur.r) + (now ? `\n${L('Ajeti', 'Ајет')} ${now.split(':')[1]}` : ''); };
function setFollow(f) { if (follow === f) return; follow = f; const g = $('#mPage'); paint(); if (f) sync(); }
/** opens the page of the ayah that is being recited and follows it */
function show() { if (!cur) return; const go = () => { const a = at(), p = pageOf(cur.n, Math.max(1, a ? a.v : 1)); follow = true; lastGo = 0; hold = 0; goPage(p); paint(); setTimeout(sync, 350); }; times(cur.r).then(() => cur && go()); }
function from(n, v) { times(rec).then(t => { const x = t && t[n - 1] && t[n - 1][v - 1]; play(n, rec, x && v > 1 ? x / 10 : 0); follow = true; paint(); }); }
['touchmove', 'wheel'].forEach(e => addEventListener(e, x => { if (follow && inBook() && !(x.target.closest && x.target.closest('#rzBar'))) hold = Date.now() + 4000; }, { passive: true }));
// he opened another page himself: the voice goes on, the page stays where he reads ("Ndiq ajetin" brings it back)
addEventListener('hashchange', () => { if (!own && follow && inBook()) setFollow(false); own = 0; });

/* ---------- the bar above the tabs ---------- */
// first dot = the colour that suits the look (user 30 Dec 2026: never green in the brown look); the dots that look the same as it, or do not suit, are hidden there
const AUC = { e1: ['#ffe14d', 'v'], e2: ['#4fe9ff', ''], e3: ['#ffe63d', 'v'], e4: ['#ffe63d', 'v'], e5: ['#ffe14d', 'v'], ikona: ['#ffe63d', 'v'], baker: ['#ffb03b', 'go'], qielli: ['#4fe9ff', ''], celik: ['#4fe9ff', ''], roze: ['#ffe63d', 'v'], metal: ['#ffb03b', 'go'], vjollce: ['#ffe14d', 'v'], holo: ['#ffe14d', 'v'], perendim: ['#ffe63d', 'v'], smerald: ['#ffe63d', 'v'], mint: ['#ffe63d', 'v'], tyrkez: ['#ffe63d', 'v'], bardhe: ['#008a47', 'g'] };
const auc = () => AUC[document.documentElement.dataset.ton || document.documentElement.dataset.pal] || ['#3dffa0', 'g'];
const wc = () => { const c = store.get('rzCol', ''); return c && 'gpvo'.includes(c) && !auc()[1].includes(c) ? c : 'a'; };
const wcSet = () => { const D = document.documentElement, A = auc(), w = wc(); D.style.setProperty('--rza', A[0]); if (D.dataset.rzc !== w) D.dataset.rzc = w; if (bar) bar.querySelectorAll('[data-wcol]').forEach(x => { const k = x.dataset.wcol; x.hidden = A[1].includes(k); x.setAttribute('aria-pressed', k === w); }); };
if (window.MutationObserver) new MutationObserver(wcSet).observe(document.documentElement, { attributes: true, attributeFilter: ['data-pal'] });
let bar = null, drag = false; wcSet();
function buildBar() {
  bar = document.createElement('div'); bar.id = 'rzBar'; bar.className = 'rz hx-keep'; bar.hidden = true;
  bar.innerHTML = `<button type="button" class="rz-fw" data-z="w" hidden>${L('Ndiq ajetin', 'Следи го ајетот')}</button><div class="rz-top"><button type="button" class="rz-b rz-pv rz-a" data-z="ap" aria-label="${L('Ajeti para', 'Претходен ајет')}">${I.av}</button><button type="button" class="rz-pl" data-z="t"></button><button type="button" class="rz-b rz-a" data-z="an" aria-label="${L('Ajeti tjetër', 'Следен ајет')}">${I.av}</button><button type="button" class="rz-nm" data-z="o" aria-expanded="false"><b></b><small></small></button><button type="button" class="rz-b" data-z="x" aria-label="${L('Mbylle', 'Затвори')}">${I.x}</button></div>
  <div class="rz-sk"><span id="rzA">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="${L('Vendi në recitim', 'Место во рецитацијата')}"><span id="rzD">0:00</span></div>
  <div class="rz-more"><div class="rz-ctl"><button type="button" class="rz-b rz-pv" data-z="p" aria-label="${L('Surja para', 'Претходна сура')}">${I.next}</button><button type="button" class="rz-s" data-z="b">−15</button><button type="button" class="rz-s" data-z="f">+15</button><button type="button" class="rz-b" data-z="n" aria-label="${L('Surja tjetër', 'Следна сура')}">${I.next}</button><button type="button" class="rz-s rz-dl" data-z="d"></button><button type="button" class="rz-s" data-z="g">${L('Lexo', 'Читај')}</button></div><div class="rz-rs"></div><div class="rz-cs" role="group" aria-label="${L('Ngjyra e fjalës', 'Боја на зборот')}">${[['a', 'var(--rza)', L('Sipas pamjes', 'Според изгледот')], ['g', '#3dffa0', L('Jeshile', 'Зелена')], ['p', '#ff7fc8', L('Pink', 'Розова')], ['v', '#ffe63d', L('E verdhë', 'Жолта')], ['o', '#ffa53d', L('Portokalli', 'Портокалова')]].map(([k, c, n]) => `<button type="button" data-wcol="${k}" style="--d:${c}" aria-label="${n}" aria-pressed="${wc() === k}"></button>`).join('')}</div><div class="rz-tm"><span>${L('Koha e ngjyrës', 'Време на бојата')} <b>${offT()}</b></span><button type="button" class="rz-s" data-tm="-1">${L('Më herët', 'Порано')}</button><button type="button" class="rz-s" data-tm="1">${L('Më vonë', 'Подоцна')}</button></div></div>`; wcSet();
  document.body.append(bar);
  bar.addEventListener('click', e => {
    const tm = e.target.closest('[data-tm]'); if (tm) { off = Math.max(-5, Math.min(5, off + +tm.dataset.tm)); LEAD = .8 - off; store.set('rzOff', off); bar.querySelector('.rz-tm b').textContent = offT(); return; }
    const cc = e.target.closest('[data-wcol]'); if (cc) { store.set('rzCol', cc.dataset.wcol); wcSet(); return; }
    const r = e.target.closest('[data-r]'); if (r) { pick(r.dataset.r); return; }
    const b = e.target.closest('[data-z]'); if (!b || !cur) return;
    ({ ap: () => step(-1), an: () => step(1), t: toggle, x: stop, o: () => { open = !open; paint(); }, n: () => play(cur.n % 114 + 1, cur.r, 0), p: () => cur.n > 1 && play(cur.n - 1, cur.r, 0), b: () => seek(-15), f: () => seek(15), d: () => IN(cur.r, cur.n) ? toast(L('Kjo sure është brenda aplikacionit.', 'Оваа сура е во апликацијата.')) : keep(cur.r, cur.n), g: () => { open = false; show(); }, w: show })[b.dataset.z]();
  });
  const i = bar.querySelector('input');
  i.addEventListener('input', () => { drag = true; if (isFinite(au.duration)) $('#rzA').textContent = mm(i.value / 1000 * au.duration); });
  i.addEventListener('change', () => { drag = false; if (isFinite(au.duration)) { au.currentTime = i.value / 1000 * au.duration; remember(true); } });
  addEventListener('resize', place);
}
function place() {
  if (!bar || bar.hidden) return; const t = document.querySelector('.tabs'), b = t && t.getBoundingClientRect();
  bar.style.bottom = (b && b.height && getComputedStyle(t).display !== 'none' ? Math.max(8, innerHeight - b.top + 6) : 16) + 'px';
}
function prog() {
  if (!bar || !cur || drag) return; const d = isFinite(au.duration) ? au.duration : 0, t = want || au.currentTime || 0, p = d ? t / d : 0, i = bar.querySelector('input');
  i.value = Math.round(p * 1000); i.style.setProperty('--p', (p * 100).toFixed(1) + '%');
  const a = mm(t), z = d ? mm(d) : '…'; if ($('#rzA').textContent !== a) $('#rzA').textContent = a; if ($('#rzD').textContent !== z) $('#rzD').textContent = z;
}
// user 30 Dec 2026: all the reciters (17): one big button with the chosen one, a touch opens the list
let rsO = false;
const chips = () => `<button type="button" class="rz-pk" data-rs="1" aria-expanded="${rsO}"><span><small>${L('Recituesi', 'Рецитатор')}</small><b>${esc(rName(rec))}</b></span><em>${rsO ? L('Mbylle', 'Затвори') : L('Ndërro', 'Смени')}</em></button>`
  + (rsO ? `<div class="rz-gr">${R.map(x => `<button type="button" class="rz-r" data-r="${x[0]}" aria-pressed="${x[0] === rec}">${(MK ? x[2] : x[1]).split(' ').map(w => `<i>${w}</i>`).join(' ')}</button>`).join('')}</div>` : '');
function pick(r) { rsO = false; if (r === rec) { paint(); return; } rec = r; store.set('rzR', r); if (cur) play(cur.n, r, 0); else paint(); }

/* ---------- pages: Kur'ani + list of surahs ---------- */
function paint() {
  if (cur && !bar) buildBar();
  document.documentElement.classList.toggle('rz-on', !!cur); nat();
  const on = !!(cur && au && !au.paused);
  if (bar) {
    bar.hidden = !cur;
    if (cur) {
      bar.classList.toggle('op', open); bar.classList.toggle('ld', !!(on && au.readyState < 3));
      bar.querySelector('.rz-pl').innerHTML = on ? I.pause : I.play; bar.querySelector('.rz-pl').setAttribute('aria-label', on ? L('Ndalo', 'Пауза') : L('Dëgjo', 'Слушај'));
      const nm = bar.querySelector('.rz-nm'); nm.setAttribute('aria-expanded', open); nm.innerHTML = `<b>${esc(sName(cur.n))}</b><small></small>`; sub2(); bar.querySelector('.rz-fw').hidden = follow || !inBook() || !now;
      const rs = bar.querySelector('.rz-rs'), ch = open ? chips() : ''; if (rs._h !== ch) { rs._h = ch; rs.innerHTML = ch; }
      const k = cur.r + '/' + cur.n, d = bar.querySelector('.rz-dl'); const inn = IN(cur.r, cur.n) || saved.has(k); d.classList.toggle('ok', inn);
      d.innerHTML = busy[k] ? (busy[k].t || '…') : inn ? I.ok + L('E ruajtur', 'Зачувана') : I.down + L('Ruaje', 'Зачувај');
      place(); prog();
    }
  }
  const l = list();
  document.querySelectorAll('.rz-box').forEach(b => {
    const v = b.closest('.view'); if (v && !v.classList.contains('on') && b._h) { b._h = '-'; return; }
    const h = `<h2><i>${L('Dëgjo', 'Слушај го')}</i> <b>${L("Kur'anin", 'Куранот')}</b></h2><div class="rz-rs">${chips()}</div>`
      + (l.length ? `<p class="rz-lt">${L('Dëgjimet e fundit', 'Последни слушања')}</p><div class="rz-ls">` + l.slice(0, 4).map(x => { const me = cur && cur.r === x.r && cur.n === x.n, q = x.d ? Math.min(100, x.t / x.d * 100) : 0;
        return `<button type="button" class="rz-it" data-c="${x.r}/${x.n}"><i>${me && on ? I.pause : I.play}</i><span><b>${esc(sName(x.n))}</b><small>${esc(rName(x.r))} · ${mm(x.t)}</small><em style="width:${q.toFixed(0)}%"></em></span></button>`; }).join('') + '</div>' : '')
      + insBtn() + `<p class="rz-src">${L('Recitimet dhe kohët e fjalëve (automatike)', 'Рецитации и времиња на зборовите (автоматски)')}: mp3quran.net</p>`
      + (b.dataset.k === 'ku' ? `<a class="rz-all" href="#mushaf">${L('Zgjidh suren', 'Избери сура')} →</a>` : '');
    if (b._h !== h) { b._h = h; b.innerHTML = h; }
  });
  const ix = $('#mIndex'); if (ix && !ix.hidden && ix.closest('.view.on')) document.querySelectorAll('#mList .sura').forEach(a => {
    const n = +a.dataset.n, me = on && cur.n === n; let s = a.querySelector('.rz-go');
    if (!s) { s = document.createElement('span'); s.className = 'rz-go'; s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', L('Dëgjo ', 'Слушај ') + sName(n)); a.append(s); }
    const w = me ? '1' : '0'; if (s.dataset.w !== w) { s.dataset.w = w; s.innerHTML = me ? I.pause : I.play; s.classList.toggle('on', me); }
    s.classList.toggle('sv', IN(rec, n) || saved.has(rec + '/' + n));
  });
  const m = $('#mRz'); if (m) m.innerHTML = on ? I.pause : I.play;
}
document.addEventListener('click', e => {
  const g = e.target.closest('.rz-go');
  if (g) { e.preventDefault(); e.stopPropagation(); const n = +g.closest('.sura').dataset.n; if (cur && cur.n === n && cur.r === rec) toggle(); else { play(n); show(); } return; }
  const c = e.target.closest('[data-c]');
  if (c && c.classList.contains('rz-it')) { const [r, n] = c.dataset.c.split('/'); if (cur && cur.r === r && cur.n === +n) toggle(); else { play(+n, r); show(); } return; }
  if (e.target.closest('[data-rs]')) { rsO = !rsO; paint(); return; }
  if (e.target.closest('[data-in]')) { install(rec); return; }
  const r = e.target.closest('.rz-box [data-r]'); if (r) { pick(r.dataset.r); return; }
  if (e.target.closest('#mRz')) { const p = parseInt(location.hash.slice(8), 10) || store.get('mPage', 1); let s = window.QM.s[0]; for (const x of window.QM.s) if (x.p <= p) s = x; if (cur && au && !au.paused) au.pause(); else { if (cur && cur.n === s.n) toggle(); else play(s.n); show(); } }
}, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('rz-go')) { e.preventDefault(); e.target.click(); } });
function boxes() {
  const k = document.querySelector('#v-kuran .mcta[href="#mushaf"]'), m = document.querySelector('#mIndex .mtop');
  if (k && !document.querySelector('#v-kuran .rz-box')) k.insertAdjacentHTML('afterend', '<section class="rz-box hx-keep" data-k="ku"></section>');
  if (m && !document.querySelector('#mIndex .rz-box')) m.insertAdjacentHTML('afterend', '<section class="rz-box hx-keep" data-k="mu"></section>');
  const a = $('#mAr'); if (a && !$('#mRz')) a.insertAdjacentHTML('beforebegin', `<button class="mar" id="mRz" type="button" aria-label="${L('Dëgjo suren', 'Слушај ја сурата')}">${I.play}</button>`);
}
boxes();
const on2 = () => { const h = location.hash; if (h === '#kuran' || h.startsWith('#mushaf') || cur) setTimeout(paint, 0); };
addEventListener('hashchange', on2); on2(); [1200, 5000].forEach(t => setTimeout(on2, t));   // a slow phone: the page may be shown after the first painting
if (window.MutationObserver) ['v-kuran', 'v-mushaf'].forEach(id => { const v = document.getElementById(id); if (v) new MutationObserver(() => v.classList.contains('on') && on2()).observe(v, { attributes: true, attributeFilter: ['class'] }); });
if ('indexedDB' in window) (window.requestIdleCallback || (f => setTimeout(f, 800)))(loadSaved);
window.HX.rz = { play, toggle, stop, key, at: s => { if (cur && isFinite(au.duration)) { au.currentTime = Math.max(0, Math.min(s, au.duration - 1)); remember(true); } }, on: () => !!(cur && au && !au.paused), later: f => { reload = f; }, list, from, show, step, install, state: () => ({ now, follow, w: wOn && wOn.textContent, t: au && au.currentTime }) };
})();
