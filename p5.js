/* P5 (user 15-16 Dec 2026, "publikoje bismilah"): the blue look like ahmadalsayed.net.
   Only active with the palette 'qielli' (the new default). Adds on Kreu: live clock, the favourite hoxha
   (clean cut-out from img/profil, rings behind), "Ndrysho hoxhën" sheet, quick buttons in one scrolling row,
   the three dhikr lists under the numbers; on each profile: book card + "Ligjëratat" card + "Hoxha im i preferuar".
   Light: one 1-second timer only while Kreu is on screen, nothing on scroll except a passive listener. */
(function () {
  'use strict';
  var R = document.documentElement, D = document;
  var on = function () { return true; }; // user 15 Dec: the new look stays in every colour
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var mk = function () { return (window.HX && window.HX.lang) === 'mk'; };
  var T = function (sq, m) { return mk() ? m : sq; };
  var PR = function () { return window.PROFILES || {}; };
  var NO = { arif: 1 };   // user 15 Dec: "arif hoxhen hiqe" (not in the designs)

  function list() {
    var P = PR(), o = window.HOXORD || [];
    return Object.keys(P).filter(function (k) { return !NO[k]; }).sort(function (a, b) {
      var i = o.indexOf(a), j = o.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
    });
  }
  function dayNo() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function favKey() {
    var L = list(), P = PR();
    if (get('hx-favauto') && L.length) return L[dayNo() % L.length];
    var f = get('hx-fav'); return f && P[f] && !NO[f] ? f : (P.bekir ? 'bekir' : L[0]);
  }
  var md = function (src) { return String(src).replace(/^img\/profil\//, 'img/profil/md/'); };
  var sm = function (src) { return String(src).replace(/^img\/profil\//, 'img/profil/sm/'); };
  var nm = function (k) { var p = PR()[k]; return p ? (p.pre || 'Hoxhë') + ' ' + p.name : ''; };   // scholars: "Shejh …"
  var plain = function (s) { s = String(s).toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; };

  /* ---------- Kreu ---------- */
  var built = false;
  function buildHero() {
    var paper = $('#hero .paper'), board = $('#hero .board'); if (!paper || !board) return;
    if (!built) {
      built = true;
      var t = $('#hero .hero-time');
      var c = D.createElement('div'); c.className = 'p5-clock'; c.id = 'p5Clock'; c.setAttribute('aria-hidden', 'true');
      t.parentNode.insertBefore(c, t.nextSibling);
      var h = D.createElement('div'); h.className = 'p5-hox'; h.id = 'p5Hox'; h.setAttribute('aria-hidden', 'true');
      board.insertBefore(h, board.firstChild);
      var b = D.createElement('button'); b.type = 'button'; b.className = 'p5-chg'; b.id = 'p5Chg';
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><span></span>';
      b.onclick = openSheet;
      paper.insertBefore(b, $('#hero .hero-cta'));
      // YouTube + TikTok as two more buttons at the end of the row (the round icons are hidden in this look)
      var row = $('#hero .hero-cta');
      var seen = {};
      [].forEach.call(D.querySelectorAll('#hero .socials a'), function (a) {
        var kind = /youtube/.test(a.href) ? 'yt' : /tiktok/.test(a.href) ? 'tt' : ''; if (!kind || seen[kind]) return; seen[kind] = 1;
        var x = D.createElement('a'); x.className = 'btn btn-glass p5-soc'; x.href = a.href; x.target = '_blank'; x.rel = 'noopener';
        var yt = /youtube/.test(a.href);
        x.innerHTML = (yt ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 6.5v11l9.5-5.5z"/></svg>YouTube'
          : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>TikTok');
        row.appendChild(x);
      });
      var dots = D.createElement('div'); dots.className = 'p5-dots'; dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i class="on"></i><i></i><i></i>';
      paper.insertBefore(dots, row.nextSibling);
      row.addEventListener('scroll', function () {
        var m = row.scrollWidth - row.clientWidth, p = m > 0 ? row.scrollLeft / m : 0, n = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
        [].forEach.call(dots.children, function (d, i) { d.className = i === n ? 'on' : ''; });
      }, { passive: true });
      // user 15 Dec 01:40: "hiqi hoxhallarët nga këtu, vendos dhikret … të jetë sa më praktike" → no hoxhas behind the
      // numbers; right under them the three dhikr lists, one tap opens the list (same as the Dhikri cards lower on Kreu)
      var st = $('#heroStats');
      if (st) { var dk = D.createElement('div'); dk.className = 'p5-dk'; dk.id = 'p5Dk'; st.parentNode.insertBefore(dk, st.nextSibling);
        // user: "shënoje Dhikret e ditës, pastaj poshtë ajo" → the title first, the three buttons under it
        var dh = D.createElement('h2'); dh.className = 'p5-dkh'; dh.id = 'p5Dkh'; st.parentNode.insertBefore(dh, dk);
        dk.onclick = function (e) { var b = e.target.closest('[data-p5dm]'); if (!b) return; var t = D.querySelector('#tDhikr [data-dm="' + b.getAttribute('data-p5dm') + '"]');
          if (t) t.click(); else location.hash = '#dhikri'; }; }
    }
    paintHox(); paintDk();
  }
  var hd = function (k) { var p = PR()[k]; return HEAD[k] || (p && p.hd) || [50, 22]; };   // new profiles carry their own head centre
  var HEAD = {"abdyl":[49.2,28.2],"agim":[61.0,21.3],"ahmed":[46.7,22.8],"amir":[52.8,20.2],"arif":[53.0,20.5],"bajram":[62.0,22.3],"bedri":[44.4,28.6],"bekir":[50.2,20.9],"bexhet":[45.5,23.5],"blerim":[51.7,35.6],"dauti":[39.1,24.6],"ekrem":[46.8,29.3],"enis":[50.9,18.4],"enver":[45.5,18.6],"erald":[44,24],"ernes":[41.7,21.1],"fatmir":[50.5,24.5],"ferid":[50.1,24.9],"fitim":[46.9,23.3],"hajredin":[46.9,23.1],"hasan":[49.0,26.1],"ismail":[47.1,19.1],"jusuf":[51.1,29.5],"kujtim":[42.5,16.4],"lukman":[49.8,21.0],"mazllam":[45.4,24.8],"metush":[44.5,24.4],"mirel":[53.6,18.2],"muharem":[51.9,18.6],"nehat":[52.2,28.3],"omer":[50.3,22.3],"ramadan":[62,30],"refat":[58.9,28.4],"remzi":[49.3,28.4],"sabahudin":[46.4,18.9],"sabit":[45.4,26.1],"sadullah":[42.2,25.0],"selman":[46.7,26.7],"shefqet":[34.4,28.1],"talha":[49.9,25.7],"ubejd":[54.9,20.7],"uvejs":[44.3,22.8],"vedat":[59.8,20.8],"xheladin":[51.9,27.5],"zekerija":[48.4,22.4],"zeki":[48.8,27.0]};
  // the whole head always shows: if a photo puts the head too far right (cut by the screen edge), slide it left
  function fitHox() {
    var w = $('#p5Hox .p5-hw'), im = w && w.firstChild, bd = $('#hero .board'); if (!im || !im.naturalWidth || !bd) return;
    var c = hd($('#p5Hox').getAttribute('data-k'));
    w.style.transform = '';
    var r = im.getBoundingClientRect(), B = bd.getBoundingClientRect(); if (!r.width) return;
    var dx = Math.min(0, (B.left + B.width * 0.72) - (r.left + r.width * c[0] / 100));
    if (dx) w.style.transform = 'translateX(' + Math.round(dx) + 'px)';
  }
  addEventListener('resize', function () { requestAnimationFrame(fitHox); }, { passive: true });
  function paintHox() {
    var k = favKey(), P = PR()[k], h = $('#p5Hox'), b = $('#p5Chg'); if (!P || !h) return;
    // user 15 Dec 05:50: the rings sit exactly behind the hoxha's head (head centre of every cut-out, % of the photo)
    if (h.getAttribute('data-k') !== k) { var c = hd(k); h.setAttribute('data-k', k); h.innerHTML = '<span class="p5-hw" style="--hx:' + c[0] + '%;--hy:' + c[1] + '%"><img decoding="async" src="' + esc(md(P.img)) + '" alt=""></span>'; h.firstChild.firstChild.onload = fitHox; }
    fitHox();
    if (b) b.lastChild.textContent = T('Ndrysho hoxhën', 'Смени го оџата');
  }
  var IC = { m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    e: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/></svg>' };
  function paintDk() {
    var dk = $('#p5Dk'); if (!dk) return;
    var dh = $('#p5Dkh'); if (dh) dh.innerHTML = T('<b>Dhikret</b> <span>e ditës</span>', '<b>Зикрови</b> <span>за денот</span>');
    var nmK = { m: T('Mëngjesi', 'Утро'), e: T('Mbrëmja', 'Вечер'), s: T('Para gjumit', 'Пред спиење') };
    var h = ['m', 'e', 's'].map(function (m) {
      var t = D.querySelector('#tDhikr [data-dm="' + m + '"]'), sm2 = t && t.querySelector('small'), now = t && t.classList.contains('now');
      return '<button type="button" data-p5dm="' + m + '"' + (now ? ' class="now"' : '') + '><span class="ic">' + IC[m] + '</span><span class="tx"><b>' + nmK[m] + '</b><small>' + esc(sm2 ? sm2.textContent : '') + '</small></span></button>';
    }).join('');
    if (dk.innerHTML !== h) dk.innerHTML = h;
  }
  var tick = 0;
  function clock() {
    var c = $('#p5Clock'); if (!c) return;
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var s = p(d.getHours()) + ':' + p(d.getMinutes());
    if (c.getAttribute('data-s') !== s) { c.setAttribute('data-s', s); c.innerHTML = s + '<small></small>'; }
    c.lastChild.textContent = ':' + p(d.getSeconds());
  }
  setInterval(function () {
    if (D.hidden || !on()) return;
    if (location.hash && location.hash !== '#kreu') return;   // only while Kreu is on screen
    clock();
  }, 1000);

  /* ---------- "Hoxha yt i preferuar" sheet ---------- */
  // user 24 Dec 2026: all the hoxhas (Audionur, PeaceTV, Kosovo) + the scholars, each with name, surname, clean photo.
  // browse = "Të gjithë hoxhallarët": a tap opens the profile; otherwise a tap makes him the favourite.
  function openSheet(browse) {
    browse = browse === true;
    var L = list(), P = PR(), cur = browse || get('hx-favauto') ? '' : favKey(), auto = !!get('hx-favauto'), tab = cur && P[cur] && P[cur].dij ? 1 : 0;
    var dim = D.createElement('div'); dim.className = 'p5-dim';
    var sh = D.createElement('div'); sh.className = 'p5-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = '<i class="p5-grab"></i><h2>' + (browse ? T('Të gjithë hoxhallarët', 'Сите оџи') : T('Hoxha yt i preferuar', 'Твојот омилен оџа')) + '</h2><p>' +
      (browse ? T('Prek një hoxhë dhe hapet profili i tij.', 'Допри оџа и се отвора неговиот профил.') : T('Ai shfaqet në krye të Kreut. Mund ta ndryshosh kur të duash, edhe nga profili i hoxhës.', 'Се појавува на врвот на почетната. Можеш да го смениш кога сакаш, и од профилот на оџата.')) + '</p>' +
      '<div class="p5-find"><input type="search" class="hx-keep" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="' + T('Kërko me emër', 'Барај по име') + '" aria-label="' + T('Kërko me emër', 'Барај по име') + '">' +
      '<div class="setseg p5-seg" role="group"><button type="button" data-t="0">' + T('Hoxhallarët', 'Оџи') + '</button><button type="button" data-t="1">' + T('Dijetarët', 'Учењаци') + '</button></div></div>' +
      '<div class="p5-gr">' + L.map(function (k) {
        return '<button type="button" data-k="' + k + '"' + (k === cur ? ' class="on"' : '') + (P[k].dij ? ' data-d="1"' : '') + ' data-n="' + esc(plain(P[k].name + ' ' + (P[k].tag || ''))) + '"><span><img loading="lazy" decoding="async" style="transform:translateX(-' + hd(k)[0] + '%)" src="' + esc(sm(P[k].img)) + '" alt=""></span><b>' + esc(nm(k)) + '</b></button>';
      }).join('') + '</div><p class="p5-none" hidden>' + T('Nuk u gjet asnjë emër.', 'Не е најдено име.') + '</p>' + (browse ? '' : '<label class="p5-auto"><span>' + T('Ndërroje vetë çdo ditë', 'Менувај сам секој ден') + '</span><input type="checkbox"' + (auto ? ' checked' : '') + '><i></i></label>') +
      '<button type="button" class="p5-close">' + T('Mbyll', 'Затвори') + '</button>';
    var close = function () { dim.remove(); sh.remove(); D.removeEventListener('keydown', esc1); };
    var esc1 = function (e) { if (e.key === 'Escape') close(); };
    dim.onclick = close; sh.querySelector('.p5-close').onclick = close; D.addEventListener('keydown', esc1);
    var bs = [].slice.call(sh.querySelectorAll('.p5-gr button')), inp = sh.querySelector('.p5-find input'), seg = sh.querySelectorAll('.p5-seg button'), none = sh.querySelector('.p5-none');
    var show = function () {
      var q = plain(inp.value.trim()), n = 0;
      bs.forEach(function (b) { var ok = q ? b.getAttribute('data-n').indexOf(q) >= 0 : (b.hasAttribute('data-d') ? 1 : 0) === tab; b.hidden = !ok; if (ok) n++; });
      [].forEach.call(seg, function (s, i) { s.setAttribute('aria-pressed', String(!q && i === tab)); });
      none.hidden = n > 0;
    };
    inp.oninput = show; show();
    sh.querySelector('.p5-seg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tab = +b.getAttribute('data-t'); inp.value = ''; show(); };
    sh.querySelector('.p5-gr').onclick = function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      if (browse) { close(); location.hash = '#hoxha-' + b.getAttribute('data-k'); return; }
      put('hx-fav', b.getAttribute('data-k')); put('hx-favauto', false);
      paintHox(); close();
    };
    if (!browse) sh.querySelector('.p5-auto input').onchange = function () { put('hx-favauto', this.checked); paintHox(); };
    D.body.appendChild(dim); D.body.appendChild(sh);
  }

  /* ---------- hoxha profile: book card + lectures card + favourite button ---------- */
  function profile() {
    var pf = $('#hoxhaPage .pf'); if (!pf || pf.getAttribute('data-p5')) return;
    var m = location.hash.match(/^#hoxha-([\w-]+)/), k = m && m[1], P = k && PR()[k]; if (!P) return;
    pf.setAttribute('data-p5', '1');
    var vid = $('#hoxhaPage .pf-acts a'), vh = vid ? vid.getAttribute('href') : '', ext = vid && vid.target === '_blank';
    var cnt = $('#hoxhaPage .pf-acts em'), n = cnt ? cnt.textContent : '';
    var box = D.createElement('div'); box.className = 'p5-pf' + (vh ? '' : ' p5-solo');
    box.innerHTML = '<div class="p5-book"><span class="tg">' + T('PROFILI', 'ПРОФИЛ') + '</span><h1>' + esc(P.name) + '</h1><p>' + esc(P.t1 || '') + ' ' + esc(P.t2 || '') + '</p>' +
      '<span class="im"><img decoding="async"' + (vh ? '' : ' style="transform:translateX(-' + hd(k)[0] + '%)"') + ' src="' + esc(md(P.img)) + '" alt="' + esc(nm(k)) + '"></span></div>' +
      (vh ? '<a class="p5-vid" href="' + esc(vh) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '><b>' + T('Ligjëratat', 'Предавања') + '</b><small>' + esc(nm(k)) + (n ? ' · ' + esc(n) + ' video' : '') + '</small>' +
        '<i class="pl"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></i><img decoding="async" src="' + esc(md(P.img)) + '" alt=""></a>' : '');
    pf.insertBefore(box, pf.firstChild);
    var fb = D.createElement('button'); fb.type = 'button'; fb.className = 'p5-fav';
    var paint = function () { var mine = !get('hx-favauto') && favKey() === k;
      fb.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>' +
        (mine ? T('Hoxha yt i preferuar ✓', 'Твојот омилен оџа ✓') : T('Hoxha im i preferuar', 'Мојот омилен оџа'));
      fb.className = 'p5-fav' + (mine ? ' on' : ''); };
    fb.onclick = function () { put('hx-fav', k); put('hx-favauto', false); paint(); paintHox();
      try { window.HX.toast && window.HX.toast(T('U ruajt: ' + nm(k) + ' del në krye të Kreut.', 'Зачувано: ' + nm(k) + ' е на врвот на почетната.')); } catch (e) {} };
    paint();
    var facts = $('#hoxhaPage .pf-facts'); if (facts) facts.parentNode.insertBefore(fb, facts);
  }

  /* the button under the carousel: every hoxha in one list */
  function allBtn() {
    var m = $('#hoxCar') && $('#hoxCar').parentNode.querySelector('.hk-more'); if (!m || m.querySelector('.p5-all')) return;
    var a = D.createElement('a'); a.href = '#kreu'; a.className = 'p5-all'; a.textContent = T('Të gjithë hoxhallarët →', 'Сите оџи →');
    a.onclick = function (e) { e.preventDefault(); openSheet(true); }; m.insertBefore(a, m.firstChild);
  }
  /* the small photos are kept on the phone (lasting store hx-foto in sw.js), so the list opens without internet.
     One by one, long after opening, only while the app is on screen and not on "data saver". */
  function keepPhotos() {
    if (!window.caches || !navigator.serviceWorker || !navigator.serviceWorker.controller || (navigator.connection && navigator.connection.saveData)) return;
    var L = list(), P = PR(), i = 0;
    caches.open('hx-foto').then(function (c) {
      (function next() {
        if (i >= L.length || !navigator.onLine) return;
        if (D.hidden) { setTimeout(next, 5000); return; }
        var u = sm(P[L[i++]].img);
        c.match(u).then(function (m) { return m || fetch(u).then(function (r) { return r.ok ? c.put(u, r) : 0; }); }).then(function (m) { setTimeout(next, m ? 0 : 150); }, function () {});
      })();
    }).catch(function () {});
  }
  window.addEventListener('load', function () { setTimeout(keepPhotos, 12000); });

  function run() { if (!on()) return; buildHero(); clock(); profile(); allBtn(); }
  var hp = D.getElementById('hoxhaPage');
  if (hp && window.MutationObserver) new MutationObserver(function () { if (on()) profile(); }).observe(hp, { childList: true });
  window.addEventListener('hashchange', function () { setTimeout(run, 0); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run); else run();
  // the palette can change in Cilësimet without a reload
  if (window.MutationObserver) new MutationObserver(run).observe(R, { attributes: true, attributeFilter: ['data-pal'] });
  window.HX = window.HX || {}; window.HX.p5Sheet = openSheet;
})();
