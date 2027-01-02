/* Stories for the road (user 1 Jan 2027: "tani bëj këta filma në aplikacion me buton, edhe me thumbnail: dëgjo histori të vërteta nga Kurani gjatë udhëtimit …
   me klik të shkojnë direkt në YouTube, ose pa internet të dëgjohen").
   Picture = the film on YouTube. "Dëgjo" = the voice together with the nasheed of the film (user 2 Jan 2027; nasheeds by Nuran Asani, credit at the end of the page), audio/histori/*.m4a from our site; it is saved on the phone (IndexedDB)
   and then plays without internet, with the screen off and with the buttons of the car. Nothing loads before he presses. */
(() => {
const { $, esc, toast, store } = window.HX, MK = store.get('lang', 'sq') === 'mk', L = (a, b) => MK ? b : a;
// key, YouTube, seconds, bytes, titles, one line, source, group (0 = stories, 1 = for the heart)
const S = [
  ['kopshti', 'p06g7XQREB4', 928, 7677324, 'Pronarët e kopshtit', 'Сопствениците на градината', 'Një kopsht plot me fruta, dhe një plan i fshehtë natën.', 'Градина полна со плодови и таен план во ноќта.', "Kur'ani, El-Kalem 17–33", 'Куран, Ел-Калем 17–33', 0],
  ['xhulejbibi', '7GMKK0ElEu0', 1220, 10121540, 'Historia e Xhulejbibit', 'Приказната за Џулејбиб', 'Pejgamberi ﷺ tha: “Mua më mungon Xhulejbibi.”', 'Пратеникот ﷺ рече: „Мене ми недостасува Џулејбиб.“', 'Muslimi · Ahmedi', 'Муслим · Ахмед', 0],
  ['kab', 'iSvtDbbgZBk', 359, 2974208, "Ka'b ibn Maliku", 'Каб ибн Малик', 'E tha të vërtetën, edhe kur ishte e rëndë.', 'Ја кажа вистината, и кога беше тешко.', 'Buhariu · Muslimi', 'Бухари · Муслим', 0],
  ['shpella', 'pWYYTmX5-oA', 263, 2183167, 'Tre njerëzit në shpellë', 'Тројцата во пештерата', 'Një shkëmb ua mbylli daljen. I shpëtoi lutja.', 'Карпа им го затвори излезот. Ги спаси довата.', 'Buhariu', 'Бухари', 0],
  ['dherr', '29UaazgFvq4', 221, 1834690, 'Historia e Ebu Dherrit', 'Приказната за Ебу Дер', 'Një rrugë e gjatë, për ta gjetur të vërtetën.', 'Долг пат за да ја најде вистината.', 'Buhariu', 'Бухари', 0],
  ['tri', 'vhUsSA7zQ-E', 541, 4487982, 'Tri histori të vërteta', 'Три вистински приказни', 'Ai që u pendua. Huaja në det. Tre të sprovuarit.', 'Оној што се покаја. Заемот во морето. Тројцата на искушение.', 'Buhariu · Muslimi', 'Бухари · Муслим', 0],
  ['reja', 'I8j0fl4-kgY', 175, 1447468, 'Zëri nga reja', 'Гласот од облакот', 'Një re që shkoi te kopshti i një njeriu të mirë.', 'Облак што отиде кон градината на еден добар човек.', 'Muslimi', 'Муслим', 0],
  ['bosh', 'izpyeFxMnig', 229, 1904874, 'Kur zemra ndihet bosh', 'Кога срцето е празно', 'Fjalë të qeta, për një zemër të lodhur.', 'Тивки зборови за уморно срце.', '', '', 1],
  ['pendimi', 'u4VleH8_xes', 939, 7777322, 'Sa vite larg Allahut?', 'Колку години далеку од Аллах?', 'Dera e pendimit është e hapur.', 'Вратата на покајанието е отворена.', '', '', 1],
  ['zemrat', 'kPFWJJUe_00', 588, 4868873, 'Allahu e sheh', 'Аллах гледа', 'Askush nuk të falënderoi? Allahu e sheh.', 'Никој не ти се заблагодари? Аллах гледа.', '', '', 1],
  ['meshira', 'tN1lnl6tEWA', 564, 4658974, 'Mëshira e Allahut', 'Милоста на Аллах', 'Ke gabuar përsëri? Mos e humb shpresën.', 'Повторно згреши? Не губи надеж.', '', '', 1],
  ['afer', '9V-COKgz33w', 502, 4153679, 'Allahu është afër teje', 'Аллах е блиску до тебе', 'Kur të gjithë të braktisin, Ai të dëgjon.', 'Кога сите ќе те остават, Тој те слуша.', '', '', 1]
].map(x => ({ k: x[0], yt: x[1], s: x[2], b: x[3], t: L(x[4], x[5]), p: L(x[6], x[7]), src: L(x[8], x[9]), g: x[10] }));
const VER = 2, by = k => S.find(x => x.k === k), isApp = !!window.HX_APP;
const url = k => (isApp ? 'https://hoxhallaret.github.io/' : '') + `audio/histori/${k}.m4a?v=${VER}`, pic = k => `img/histori/${k}.webp?v=1`, tube = x => 'https://www.youtube.com/watch?v=' + x.yt;
const mm = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const mb = b => Math.max(1, Math.round(b / 1048576)) + ' MB';
const sv = d => `<svg viewBox="0 0 24 24" ${d} aria-hidden="true">`, ST = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"', FL = 'fill="currentColor"';
const I = {
  play: sv(FL) + '<path d="M8 5.3c0-1 1.1-1.6 2-1.1l10 6.7c.8.5.8 1.7 0 2.2l-10 6.7c-.9.5-2-.1-2-1.1z"/></svg>',
  pause: sv(FL) + '<rect x="6" y="4.5" width="4.3" height="15" rx="1.5"/><rect x="13.7" y="4.5" width="4.3" height="15" rx="1.5"/></svg>',
  down: sv(ST) + '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>', ok: sv(ST) + '<path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', x: sv(ST) + '<path d="M6 6l12 12M18 6 6 18"/></svg>',
  yt: sv(FL) + '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.9C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.9c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.2V8.8l5.400 3.2z"/></svg>'
};

/* ---------- saved on the phone ---------- */
let dbP = null, all = false; const saved = new Set(), busy = {}, ask = {}, at = {};   // at = an older sound still on the phone (it plays until the new one is saved)
const db = () => dbP || (dbP = new Promise((ok, no) => { const q = indexedDB.open('hx-histori', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
const tx = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('s', m), q = f(t.objectStore('s')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));
const id = k => k + '@' + VER, cell = () => { const c = navigator.connection; return !!(c && (c.type === 'cellular' || c.saveData)); };
if ('indexedDB' in window) tx('readonly', s => s.getAllKeys()).then(a => {
  S.forEach(x => { if (a.includes(id(x.k))) saved.add(x.k); else { const o = a.filter(y => String(y).split('@')[0] === x.k).pop(); if (o) { at[x.k] = o; saved.add(x.k); } } });
  const old = a.filter(y => !S.some(x => id(x.k) === y || at[x.k] === y)); if (old.length) tx('readwrite', s => { let q; old.forEach(y => { q = s.delete(y); }); return q; }).catch(() => {}); paint(); setTimeout(renew, 15000);
}).catch(() => {});
const key0 = k => at[k] || id(k);
async function renew() { for (const k of Object.keys(at)) { if (!navigator.onLine || cell()) return; await keep(k, 1); } }   // quietly, one by one, only on Wi-Fi
async function keep(k, quiet) {   // true = it is on the phone
  if (saved.has(k) && !at[k]) return true; if (busy[k]) return busy[k].p;
  if (!navigator.onLine) { if (!quiet) toast(L('Për ta ruajtur duhet internet vetëm një herë.', 'За зачувување е потребен интернет само еднаш.')); return false; }
  const c = busy[k] = { a: window.AbortController ? new AbortController() : null, t: '0%' }; paint();
  return (c.p = (async () => {
    let good = false;
    try {
      const q = await fetch(url(k), c.a ? { signal: c.a.signal } : {}); if (!q.ok) throw 0;
      const size = +q.headers.get('content-length') || by(k).b, parts = []; let got = 0, sh = 0;
      if (q.body && q.body.getReader) { const rd = q.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (Date.now() - sh > 350) { sh = Date.now(); c.t = Math.min(99, Math.floor(got / size * 100)) + '%'; paint(); } } }
      else { const b0 = await q.blob(); parts.push(b0); got = b0.size; }
      if (got < by(k).b * .98) throw 0;   // never half a story
      const b = new Blob(parts, { type: 'audio/mp4' }); await tx('readwrite', s => { const q = s.put(b, id(k)); if (at[k]) s.delete(at[k]); return q; }); delete at[k]; saved.add(k); good = true;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      new Image().src = pic(k);
      if (!quiet) toast(L('U ruajt. Dëgjohet edhe pa internet.', 'Зачувано. Се слуша и без интернет.'));
    } catch (e) { if (!quiet && !(c.a && c.a.signal.aborted)) toast(L('Nuk u ruajt. Kontrollo internetin ose vendin në telefon.', 'Не се зачува. Провери интернет или простор во телефонот.')); }
    delete busy[k]; paint(); return good;
  })());
}
const again2 = k => { if (Date.now() - (ask[k] || 0) < 4000) { ask[k] = 0; return true; } ask[k] = Date.now(); toast(L('Prek përsëri për ta hequr nga telefoni.', 'Допри повторно за бришење од телефонот.')); return false; };
async function saveOne(k) {
  if (busy[k]) { if (busy[k].a) busy[k].a.abort(); return; }
  if (!saved.has(k)) { keep(k); return; } if (!again2(k)) return;
  try { await tx('readwrite', s => s.delete(key0(k))); delete at[k]; saved.delete(k); toast(L('U hoq nga telefoni.', 'Избришано од телефонот.')); } catch (e) {} paint();
}
async function saveAll() {
  if (all) { all = false; Object.keys(busy).forEach(k => busy[k].a && busy[k].a.abort()); paint(); return; }
  if (S.every(x => saved.has(x.k))) { if (!again2('*')) return; try { await tx('readwrite', s => s.clear()); Object.keys(at).forEach(k => delete at[k]); saved.clear(); toast(L('U hoqën nga telefoni.', 'Избришани од телефонот.')); } catch (e) {} paint(); return; }
  if (!navigator.onLine) { keep(S.find(x => !saved.has(x.k)).k); return; }
  all = true; paint();
  for (const x of S) { if (!all) return; if (!await keep(x.k, 1) && all && !await keep(x.k, 1)) break; }
  if (!all) return; all = false; paint();
  toast(S.every(x => saved.has(x.k)) ? L('Të gjitha u ruajtën. Dëgjohen edhe pa internet.', 'Сите се зачувани. Се слушаат и без интернет.') : L('Ruajtja u ndal. Provo përsëri kur ke internet.', 'Зачувувањето застана. Пробај повторно кога имаш интернет.'));
}

/* ---------- player ---------- */
let cur = null, au = null, want = 0, tok = 0, blobU = '', nx = null, bad = 0, lastS = 0, ez = 0, load = null, drag = false, bar = null;
const pos = () => store.get('hsP', {}) || {}, on = () => !!(cur && au && !au.paused);
function remember(force) {
  if (!cur || !au || (!force && Date.now() - lastS < 4000)) return; lastS = Date.now();
  const p = pos(), t = Math.floor(want || au.currentTime || 0); p[cur.k] = t > cur.s - 6 ? 0 : t; p.last = cur.k; store.set('hsP', p);
}
function audio() {
  if (au) return au; au = new Audio(); au.preload = 'auto';
  au.addEventListener('loadedmetadata', () => { if (want) { try { au.currentTime = Math.min(want, au.duration - 1); } catch (e) {} want = 0; } prog(); tell(1); });
  au.addEventListener('timeupdate', () => { prog(); remember(); if (bad && !au.paused && au.currentTime > want + 3) bad = 0; if (cur && cur.s - au.currentTime < 60) prep(); });
  ['play', 'playing', 'pause', 'seeked'].forEach(e => au.addEventListener(e, () => { if (e === 'pause') remember(true); paint(); tell(1); }));
  au.addEventListener('ended', () => { if (!cur) return; const p = pos(); p[cur.k] = 0; store.set('hsP', p); const n = nx && nx.f === cur.k ? nx.k : nextK(cur.k); if (n) play(n, 0); else stop(); });   // the road goes on: the next story by itself
  au.addEventListener('error', () => { if (!cur || !au.getAttribute('src')) return; want = want || au.currentTime || 0; const my = tok, k = cur.k;
    if (++bad > 4 || !navigator.onLine && !saved.has(k)) { toast(L('Nuk ka internet. Kjo histori nuk është ruajtur ende në telefon.', 'Нема интернет. Оваа приказна сѐ уште не е зачувана во телефонот.')); stop(); return; }
    setTimeout(() => { if (my === tok) play(k, want); }, 1200 * bad); });
  return au;
}
const nextK = k => { const i = S.findIndex(x => x.k === k); for (let j = i + 1; j < S.length; j++) if (navigator.onLine || saved.has(S[j].k)) return S[j].k; return ''; };
function prep() {   // a phone with the screen off lets only an immediate start through: the next one is ready before this one ends
  if (nx && nx.f === cur.k) return; if (nx && nx.u) URL.revokeObjectURL(nx.u); const o = nx = { f: cur.k, k: nextK(cur.k), u: '' }; if (!o.k) return;
  keep(o.k, 1).then(y => (y || saved.has(o.k)) && nx === o && tx('readonly', s => s.get(key0(o.k))).then(b => { if (nx === o && b) o.u = URL.createObjectURL(b); })).catch(() => {});
}
function play(k, t) {
  const a = audio(), my = ++tok, x = by(k); if (!x) return; if (cur && !a.paused) remember(true);
  if (window.HX.rz && window.HX.rz.stop) window.HX.rz.stop(); if (window.HX.ezOn && window.HX.ezOn() && window.HX.ezToggle) window.HX.ezToggle();
  if (!cur || cur.k !== k) bad = 0;
  cur = x; want = t == null ? pos()[k] || 0 : t; const old = blobU; blobU = '';
  const go = src => { if (my !== tok) return; a.src = src; const p = a.play(); if (p) p.catch(() => paint()); media(); paint(); };
  const net = () => { if (!navigator.onLine) { toast(L('Për herën e parë duhet internet. Pastaj dëgjohet pa internet.', 'За првпат е потребен интернет. Потоа се слуша без интернет.')); stop(); return; } go(url(k)); setTimeout(() => { if (my === tok && on() && !cell()) keep(k, 1); }, 9000); };
  if (nx && nx.k === k && nx.u) { blobU = nx.u; nx = null; go(blobU); }
  else if (saved.has(k)) tx('readonly', s => s.get(key0(k))).then(b => { if (my !== tok) return; if (!b) { saved.delete(k); net(); return; } blobU = URL.createObjectURL(b); go(blobU); }).catch(net);
  else net();
  if (old) setTimeout(() => URL.revokeObjectURL(old), 1000);
  remember(true); paint();
}
function toggle() { if (!cur) return; if (!au.getAttribute('src')) { play(cur.k); return; } if (au.paused) { const p = au.play(); if (p) p.catch(() => {}); } else au.pause(); }
const seek = d => { if (cur && isFinite(au.duration)) { au.currentTime = Math.max(0, Math.min(au.duration - 1, au.currentTime + d)); remember(true); } };
function stop() { if (!cur) return; remember(true); tok++; ez = 0; au.pause(); cur = null; au.removeAttribute('src'); au.load(); if (blobU) { URL.revokeObjectURL(blobU); blobU = ''; } if ('mediaSession' in navigator) navigator.mediaSession.metadata = null; tell(1); paint(); if (load) setTimeout(load, 300); }
function media() {
  if (!('mediaSession' in navigator) || !window.MediaMetadata || !cur) return;
  const m = navigator.mediaSession, set = (a, f) => { try { m.setActionHandler(a, f); } catch (e) {} };
  try { m.metadata = new MediaMetadata({ title: cur.t, artist: 'Hoxhallarët Tanë', album: L('Histori të vërteta', 'Вистински приказни'), artwork: [{ src: new URL(pic(cur.k), location.href).href, sizes: '640x360', type: 'image/webp' }] }); } catch (e) {}
  set('play', toggle); set('pause', () => au && au.pause()); set('previoustrack', () => key('prev')); set('nexttrack', () => key('next')); set('seekto', e => { if (e && isFinite(e.seekTime)) { au.currentTime = e.seekTime; remember(true); } });
}
/* phone, car, headphones: the same way as the recitation of the Qur'an (recit.js) */
function tell() {
  const m = navigator.mediaSession; if (m && cur && isFinite(au.duration)) try { m.playbackState = au.paused ? 'paused' : 'playing'; m.setPositionState({ duration: au.duration, position: Math.min(au.currentTime, au.duration), playbackRate: 1 }); } catch (e) {}
  if (window.HX_ANDROID) try { window.webkit.messageHandlers.hx.postMessage(cur ? { t: 'rz', on: on(), title: cur.t, sub: 'Hoxhallarët Tanë', d: Math.round((isFinite(au.duration) ? au.duration : cur.s) * 1000), p: Math.round((want || au.currentTime || 0) * 1000) } : { t: 'rz', stop: 1 }); } catch (e) {}
}
function key(k) { if (!cur) return; const i = S.indexOf(cur); if (k === 'next') { const n = nextK(cur.k); if (n) play(n, 0); } else if (k === 'prev') play(au.currentTime > 6 || !i ? cur.k : S[i - 1].k, 0); else if (k === 'stop') stop(); else if (k === 'play' ? au.paused : k === 'pause' ? !au.paused : 1) toggle(); }
{ const H = window.HX, z = H.rz = H.rz || {}, o = { key: z.key, at: z.at, on: z.on, later: z.later, p: H.rzPause, b: H.rzBack };
  z.key = k => cur ? key(k) : o.key && o.key(k);
  z.at = s => { if (cur) { if (isFinite(au.duration)) { au.currentTime = Math.max(0, Math.min(s, au.duration - 1)); remember(true); } } else if (o.at) o.at(s); };
  z.on = () => !!cur || !!(o.on && o.on()); z.later = f => { if (cur) load = f; else if (o.later) o.later(f); };   // a new version of the app waits until the story is over
  H.rzPause = e => { if (o.p) o.p(e); if (on()) { au.pause(); if (e) ez = 1; } };          // the ezan (or a video) comes first …
  H.rzBack = () => { if (o.b) o.b(); if (ez && cur && au.paused) { const p = au.play(); if (p) p.catch(() => {}); } ez = 0; };   // … and then the story goes on
  H.hsStop = stop; H.hs = { play, toggle, stop, key, S, state: () => ({ k: cur && cur.k, on: on(), t: au && au.currentTime, d: au && au.duration, blob: !!blobU, saved: [...saved], nx: nx && nx.k }) }; }
addEventListener('pagehide', () => remember(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) remember(true); });

/* ---------- the small player above the menu ---------- */
function build() {
  bar = document.createElement('div'); bar.id = 'hsBar'; bar.className = 'rz hs hx-keep'; bar.hidden = true;
  bar.innerHTML = `<div class="rz-top"><button type="button" class="rz-pl" data-h="t"></button><button type="button" class="rz-nm" data-h="o"><b></b><small></small></button><button type="button" class="rz-s" data-h="b" aria-label="${L('15 sekonda mbrapa', '15 секунди назад')}">−15</button><button type="button" class="rz-s" data-h="f" aria-label="${L('15 sekonda përpara', '15 секунди напред')}">+15</button><button type="button" class="rz-b" data-h="x" aria-label="${L('Mbylle', 'Затвори')}">${I.x}</button></div>
  <div class="rz-sk"><span class="hs-a">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="${L('Vendi në histori', 'Место во приказната')}"><span class="hs-d">0:00</span></div>`;
  document.body.append(bar);
  bar.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b && cur) ({ t: toggle, x: stop, b: () => seek(-15), f: () => seek(15), o: () => { location.hash = 'histori'; } })[b.dataset.h](); });
  const i = bar.querySelector('input'); i.addEventListener('input', () => { drag = true; bar.querySelector('.hs-a').textContent = mm(i.value / 1000 * cur.s); i.style.setProperty('--p', i.value / 10 + '%'); });
  i.addEventListener('change', () => { drag = false; if (cur && isFinite(au.duration)) { au.currentTime = i.value / 1000 * au.duration; remember(true); } });
  addEventListener('resize', place);
}
function place() { if (!bar || bar.hidden) return; const t = document.querySelector('.tabs'), b = t && t.getBoundingClientRect(); bar.style.bottom = (b && b.height && getComputedStyle(t).display !== 'none' ? Math.max(8, innerHeight - b.top + 6) : 16) + 'px'; }
function prog() {
  if (!bar || !cur || drag) return; const d = isFinite(au.duration) ? au.duration : cur.s, t = want || au.currentTime || 0, i = bar.querySelector('input'), p = Math.min(1, t / d);
  i.value = Math.round(p * 1000); i.style.setProperty('--p', (p * 100).toFixed(1) + '%'); const a = bar.querySelector('.hs-a'), z = bar.querySelector('.hs-d'); if (a.textContent !== mm(t)) a.textContent = mm(t); if (z.textContent !== mm(d)) z.textContent = mm(d);
}

/* ---------- the page and the big picture on Kreu ---------- */
const card = x => { const t = pos()[x.k] || 0;
  return `<article class="hs-c" data-k="${x.k}"><a class="hs-im" href="${tube(x)}" target="_blank" rel="noopener" data-yt="1" aria-label="${esc(L('Shiko në YouTube: ', 'Гледај на YouTube: ') + x.t)}"><img src="${pic(x.k)}" width="640" height="360" alt="" loading="lazy" decoding="async"><span class="hs-tm">${mm(x.s)}</span><em class="hs-pg" style="width:${(t / x.s * 100).toFixed(0)}%"></em></a>
  <h3>${esc(x.t)}</h3><p>${esc(x.p)}</p>${x.src ? `<small>${esc(x.src)}</small>` : ''}
  <div class="hs-r"><button type="button" class="hs-go" data-go="1"></button><a class="hs-yt" href="${tube(x)}" target="_blank" rel="noopener" data-yt="1">${I.yt}YouTube</a><button type="button" class="hs-dl" data-dl="1"></button></div></article>`; };
function page() {
  const v = $('#hsPage'); if (!v || v._b) return; v._b = 1;
  v.innerHTML = `<div class="page-head"><span class="eyebrow">${S.length} ${L('histori dhe këshilla', 'приказни и совети')}</span><h1><i>${L('Histori', 'Вистински')}</i> <b>${L('të vërteta', 'приказни')}</b></h1><p>${L('Nga Kurani dhe hadithi, për udhëtimin tënd. Prek foton për ta parë në YouTube, ose dëgjoje këtu, edhe pa internet.', 'Од Куранот и хадисите, за твоето патување. Допри ја сликата за YouTube, или слушај тука, и без интернет. Гласот е на албански јазик.')}</p></div>
  <button type="button" class="rz-in hs-all" data-all="1"></button>
  <div class="hs-l">${S.filter(x => !x.g).map(card).join('')}</div><h2 class="hs-h"><i>${L('Për', 'За')}</i> <b>${L('zemrën', 'срцето')}</b></h2><div class="hs-l">${S.filter(x => x.g).map(card).join('')}</div>
  <p class="hs-cr">${L('Nashidet', 'Нашиди')}: <a href="https://www.youtube.com/@nuranasani1988" target="_blank" rel="noopener">Nuran Asani</a> · Palestina, Jannah, Hope of Paradise, Sadaqah, The Morning Wind</p>`;
  v.addEventListener('click', e => {
    if (e.target.closest('[data-all]')) { saveAll(); return; } const c = e.target.closest('.hs-c'); if (!c) return; const k = c.dataset.k;
    if (e.target.closest('[data-yt]')) { if (!navigator.onLine) { e.preventDefault(); toast(L('YouTube hapet me internet. Pa internet prek “Dëgjo”.', 'YouTube се отвора со интернет. Без интернет допри „Слушај“.')); } else if (on()) au.pause(); return; }
    if (e.target.closest('[data-dl]')) saveOne(k); else if (e.target.closest('[data-go]')) { if (cur && cur.k === k) toggle(); else play(k); }
  });
}
const put = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
function paint() {
  if (cur && !bar) build(); document.documentElement.classList.toggle('hs-on', !!cur);
  if (bar) { bar.hidden = !cur; if (cur) { put(bar.querySelector('.rz-pl'), on() ? I.pause : I.play); bar.querySelector('.rz-pl').setAttribute('aria-label', on() ? L('Ndalo', 'Пауза') : L('Dëgjo', 'Слушај')); put(bar.querySelector('.rz-nm'), `<b>${esc(cur.t)}</b><small>${saved.has(cur.k) ? L('Pa internet', 'Без интернет') : L('Histori të vërteta', 'Вистински приказни')}</small>`); place(); prog(); } }
  const v = $('#hsPage'); if (!v || !v._b || location.hash !== '#histori') return; const P = pos();
  v.querySelectorAll('.hs-c').forEach(c => { const k = c.dataset.k, me = cur && cur.k === k, g = c.querySelector('.hs-go'), d = c.querySelector('.hs-dl'), ok = saved.has(k);
    c.classList.toggle('on', !!me); put(g, me && on() ? I.pause + L('Ndalo', 'Пауза') : I.play + (P[k] > 5 ? L('Vazhdo', 'Продолжи') : L('Dëgjo', 'Слушај')));
    put(d, busy[k] ? `<b>${busy[k].t}</b>` : ok ? I.ok : I.down); d.classList.toggle('ok', ok); d.setAttribute('aria-label', ok ? L('E ruajtur në telefon', 'Зачувано во телефонот') : L('Ruaje për pa internet', 'Зачувај за без интернет'));
    c.querySelector('.hs-pg').style.width = (P[k] || 0) / by(k).s * 100 + '%'; });
  const n = S.filter(x => saved.has(x.k)).length, full = n === S.length, a = v.querySelector('.hs-all'); a.classList.toggle('ok', full);
  put(a, `<i>${full ? I.ok : all ? I.pause : I.down}</i><span><b>${full ? L('Të gjitha janë në telefon', 'Сите се во телефонот') : all ? L('Po ruhen…', 'Се зачувуваат…') : L('Ruaji të gjitha për rrugë', 'Зачувај ги сите за пат')}</b><small>${full ? L('Dëgjohen edhe pa internet', 'Се слушаат и без интернет') : all ? `${n} / ${S.length}` : `${L('Dëgjohen pa internet', 'Се слушаат без интернет')} · ${mb(S.reduce((s, x) => s + (saved.has(x.k) ? 0 : x.b), 0))}`}</small>${all ? `<em style="width:${n / S.length * 100}%"></em>` : ''}</span>`);
}
window.HX.historiOpen = () => { page(); setTimeout(paint, 0); };
if (location.hash === '#histori') window.HX.historiOpen();
if (MK) { const t = $('#tHist'); if (t) { t.querySelector('img').src = pic('udhetimi-mk'); t.querySelector('.hs-t').hidden = false; t.querySelector('.hs-s').innerHTML = '<i>Од Куранот и хадисите.</i> <b>Слушај додека патуваш.</b>'; t.querySelector('.hs-p').innerHTML = I.play + 'Слушај'; t.querySelector('a').setAttribute('aria-label', 'Вистински приказни'); } }
})();
