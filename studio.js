/* Studio: hadith / ayah posters drawn in the browser. Six generative looks, none of them templates from earlier work. */
(() => {
'use strict';
const { $, esc, plain, toast, C } = window.HX;
const cv = $('#poster'), ctx = cv.getContext('2d');
const SIZES = [['4:5', 1080, 1350], ['9:16', 1080, 1920], ['1:1', 1080, 1080]];
let size = 0, style = 0, sel = 'h0', seed = 1;
const logo = new Image(); logo.src = 'logo.png';
const FONT = 'Brico, "Segoe UI", sans-serif';

/* deterministic random */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* value noise for contours */
function noise2(seed) {
  const r = rng(seed * 7919 + 13), N = 64, g = Array.from({ length: N * N }, r);
  const at = (x, y) => g[((y % N + N) % N) * N + ((x % N + N) % N)];
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
}
function grain(x, W, H, a = 18) {
  const t = document.createElement('canvas'); t.width = t.height = 256; const tc = t.getContext('2d'), d = tc.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = a; }
  tc.putImageData(d, 0, 0); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, W, H);
}
function drawLogo(x, X, Y, w, dark) {
  if (!logo.complete || !logo.naturalWidth) return;
  const h = w * logo.naturalHeight / logo.naturalWidth;
  if (dark) { const p = h * .28; x.fillStyle = dark; x.beginPath(); x.roundRect(X - p, Y - p * .8, w + 2 * p, h + 1.6 * p, h * .32); x.fill(); }
  x.drawImage(logo, X, Y, w, h);
}

/* ---- rich text: <b> words get the accent ---- */
function tokens(html) {
  const out = []; let bold = false;
  String(html).replace(/<br\s*\/?>/g, ' \n ').split(/(<\/?b>)/).forEach(part => {
    if (part === '<b>') bold = true; else if (part === '</b>') bold = false;
    else part.replace(/<[^>]+>/g, '').split(/(\s+)/).forEach(w => { if (w === '\n' || w.includes('\n')) out.push({ br: 1 }); else if (w.trim()) out.push({ w, b: bold }); });
  });
  return out;
}
function layout(x, toks, fs, maxW, wReg, wBold) {
  const lines = [[]]; let lw = 0; const sp = fs * .26;
  toks.forEach(t => {
    if (t.br) { lines.push([]); lw = 0; return; }
    x.font = `${t.b ? wBold : wReg} ${fs}px ${FONT}`; const w = x.measureText(t.w).width;
    if (lw && lw + sp + w > maxW) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push({ ...t, wd: w }); lw += (lw ? sp : 0) + w;
  });
  return lines.filter(l => l.length);
}
function fitText(x, html, box, o) {
  const toks = tokens(html); let fs = o.max || 76;
  for (; fs > (o.min || 26); fs -= 2) { const L = layout(x, toks, fs, box.w, o.wr, o.wb); if (L.length * fs * o.lh <= box.h) return { L, fs }; }
  return { L: layout(x, toks, fs, box.w, o.wr, o.wb), fs };
}
function drawText(x, fit, X, Y, W, o) {
  const { L, fs } = fit, sp = fs * .26;
  L.forEach((line, i) => {
    const total = line.reduce((s, t) => s + t.wd, 0) + sp * (line.length - 1);
    let px = o.align === 'center' ? X + (W - total) / 2 : X;
    const py = Y + i * fs * o.lh + fs;
    line.forEach(t => {
      x.font = `${t.b ? o.wb : o.wr} ${fs}px ${FONT}`;
      if (t.b && o.mark) { x.fillStyle = o.mark; x.fillRect(px - fs * .08, py - fs * .78, t.wd + fs * .16, fs * 1.0); }
      x.fillStyle = t.b ? o.accent : o.color; x.fillText(t.w, px, py); px += t.wd + sp;
    });
  });
  return Y + L.length * fs * o.lh;
}
/* intro line with ﷺ drawn in the Arabic face */
function intro(x, text, X, Y, fs, color, align, W) {
  const parts = text.split('ﷺ'); const segs = [];
  parts.forEach((p, i) => { segs.push([p, `600 ${fs}px ${FONT}`]); if (i < parts.length - 1) segs.push(['ﷺ', `${fs * 1.15}px AmiriW, serif`]); });
  let tw = 0; segs.forEach(s => { x.font = s[1]; s.w = x.measureText(s[0]).width; tw += s.w; });
  let px = align === 'center' ? X + (W - tw) / 2 : X; x.fillStyle = color;
  segs.forEach(s => { x.font = s[1]; x.fillText(s[0], px, Y); px += s.w; });
}
/* Qur'an words in QCF, right to left, wrapped */
function qcfLines(x, item, fs, maxW) {
  const words = item.q.flat(); const lines = [[]]; let lw = 0; const sp = fs * .18;
  words.forEach(([c, p]) => { x.font = `${fs}px qcf${p}`; const w = x.measureText(c).width;
    if (lw && lw + sp + w > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ c, p, w }); lw += (lw ? sp : 0) + w; });
  return lines;
}
function drawQcf(x, lines, fs, cx, Y, color) {
  const sp = fs * .18; x.fillStyle = color;
  lines.forEach((l, i) => { const tw = l.reduce((s, t) => s + t.w, 0) + sp * (l.length - 1); let px = cx + tw / 2; const py = Y + i * fs * 1.75 + fs;
    l.forEach(t => { x.font = `${fs}px qcf${t.p}`; px -= t.w; x.fillText(t.c, px, py); px -= sp; }); });
  return Y + lines.length * fs * 1.75;
}

function item() { const k = sel[0], i = +sel.slice(1); return k === 'h' ? { k, ...C.H[i] } : { k, ...C.A[i] }; }
const head = it => it.k === 'h' ? `I Dërguari i Allahut ﷺ ${it.in}` : `Surja ${it.s} · ${it.v.includes('-') ? 'ajetet' : 'ajeti'} ${it.v}`;
const foot = it => it.k === 'h' ? `${it.src.join(' · ')} · ${it.gr}` : `Kur'ani · Surja ${it.s}, ${it.v} · përkthimi H. E. Nahi`;
const useArabic = it => it.k === 'a' && it.q.flat().length <= 26;

/* common block: header, (Arabic), body, footer inside a box */
function block(x, it, box, o) {
  let y = box.y;
  if (it.k === 'h') { intro(x, head(it), box.x, y + 34, 34, o.sub, o.align, box.w); y += 70; }
  else { x.font = `800 30px ${FONT}`; x.fillStyle = o.sub; const t = head(it).toUpperCase(); const tw = x.measureText(t).width; x.fillText(t, o.align === 'center' ? box.x + (box.w - tw) / 2 : box.x, y + 30); y += 66; }
  if (useArabic(it)) { const L = qcfLines(x, it, 54, box.w); if (L.length <= 3) { y = drawQcf(x, L, 54, box.x + box.w / 2, y - 6, o.arabic || o.color) + 18; } }
  const fit = fitText(x, it.t, { w: box.w, h: box.y + box.h - y - 70 }, { max: o.max || 78, min: 28, lh: 1.24, wr: o.wr || 600, wb: 800 });
  y = drawText(x, fit, box.x, y, box.w, { ...o, wr: o.wr || 600, wb: 800, lh: 1.24 });
  x.font = `600 26px ${FONT}`; x.fillStyle = o.sub; const ft = foot(it), fw = x.measureText(ft).width;
  x.fillText(ft, o.align === 'center' ? box.x + (box.w - fw) / 2 : box.x, Math.min(box.y + box.h, y + 66));
}

/* ---------------- styles ---------------- */
const STY = [
 { n: 'Agimi', f(x, W, H, it) {
   const P = [['#1b1d44', '#5b4a86', '#e59aa6', '#ffc3b4'], ['#0f3b4c', '#2f86a0', '#9fd5d8', '#ffd27a'], ['#1d1230', '#7a2f5c', '#e3787d', '#ffa8a0'], ['#2e2a3f', '#a0613a', '#f0b37a', '#ffd9a0']][seed % 4];
   const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[0]); g.addColorStop(.6, P[1]); g.addColorStop(1, P[2]); x.fillStyle = g; x.fillRect(0, 0, W, H);
   const cx = W * .78, cy = H * .72, gl = x.createRadialGradient(cx, cy, 0, cx, cy, W * .7); gl.addColorStop(0, P[3] + 'cc'); gl.addColorStop(1, P[3] + '00'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
   x.fillStyle = P[3]; x.beginPath(); x.arc(cx, cy, W * .07, 0, 7); x.fill();
   [[.8, .06, .35], [.87, .05, .55], [.94, .04, .8]].forEach(([y0, a, al], i) => { x.fillStyle = `rgba(5,8,14,${al})`; x.beginPath(); x.moveTo(0, H);
     for (let px = 0; px <= W; px += 6) x.lineTo(px, H * (y0 + a * Math.sin(px / W * (2.4 + i) + seed + i))); x.lineTo(W, H); x.fill(); });
   x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, W, H);
   grain(x, W, H, 16); drawLogo(x, 80, 80, 250);
   block(x, it, { x: 90, y: 230, w: W - 180, h: H * .62 - 120 }, { color: '#fff', accent: P[3], sub: 'rgba(255,255,255,.75)', align: 'left' });
 } },
 { n: 'Topografi', f(x, W, H, it) {
   x.fillStyle = '#0d1426'; x.fillRect(0, 0, W, H);
   const nz = noise2(seed), S = 9, cols = Math.ceil(W / S) + 1, rows = Math.ceil(H / S) + 1, F = 1 / 170;
   const v = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) v.push(nz(i * S * F, j * S * F) * .7 + nz(i * S * F * 2.3 + 9, j * S * F * 2.3) * .3);
   x.lineWidth = 1.6;
   for (let lv = .18; lv < .9; lv += .045) {
     x.strokeStyle = `rgba(120,220,210,${.12 + (lv - .18) * .35})`; x.beginPath();
     for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
       const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
       const px = i * S, py = j * S, pts = [];
       const e = (p, q, x0, y0, x1, y1) => { if ((p < lv) !== (q < lv)) { const t = (lv - p) / (q - p); pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } };
       e(a, b, px, py, px + S, py); e(b, c, px + S, py, px + S, py + S); e(d, c, px, py + S, px + S, py + S); e(a, d, px, py, px, py + S);
       if (pts.length >= 2) { x.moveTo(pts[0][0], pts[0][1]); x.lineTo(pts[1][0], pts[1][1]); }
     }
     x.stroke();
   }
   const vg = x.createRadialGradient(W / 2, H / 2, W * .2, W / 2, H / 2, W * .9); vg.addColorStop(0, 'rgba(13,20,38,.82)'); vg.addColorStop(1, 'rgba(13,20,38,.2)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
   grain(x, W, H, 12); drawLogo(x, (W - 250) / 2, 80, 250);
   block(x, it, { x: 100, y: 250, w: W - 200, h: H - 400 }, { color: '#eef6f5', accent: '#8fe3c8', sub: 'rgba(190,230,226,.7)', align: 'center' });
 } },
 { n: 'Rizograf', f(x, W, H, it) {
   x.fillStyle = '#eef0f2'; x.fillRect(0, 0, W, H);
   const r = rng(seed * 31 + 5), ink = ['#2b4bff', '#ff4f7b'];
   ink.forEach((col, k) => { x.fillStyle = col; x.globalAlpha = .9; x.globalCompositeOperation = 'multiply';
     const cx = W * (k ? .78 : .22) + (r() - .5) * 120, cy = H * (k ? .88 : .07) + (r() - .5) * 120, R = W * (.42 + r() * .1);
     for (let yy = -R; yy < R; yy += 16) for (let xx = -R; xx < R; xx += 16) { const d = Math.hypot(xx, yy) / R; if (d > 1) continue; const s = (1 - d) * 7.5 + .6;
       x.beginPath(); x.arc(cx + xx + (k ? 5 : 0), cy + yy + (k ? 4 : 0), s, 0, 7); x.fill(); } });
   x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
   grain(x, W, H, 22); drawLogo(x, 96, 92, 220, '#141821');
   block(x, it, { x: 90, y: H * .31, w: W - 180, h: H * .56 }, { color: '#141821', accent: '#2b4bff', sub: '#4a5160', arabic: '#141821', align: 'left', wr: 600 });
 } },
 { n: 'Zvicër', f(x, W, H, it) {
   x.fillStyle = '#f4f4f1'; x.fillRect(0, 0, W, H);
   x.strokeStyle = 'rgba(0,0,0,.07)'; x.lineWidth = 1.5; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(W * i / 6, 0); x.lineTo(W * i / 6, H); x.stroke(); }
   const acc = ['#ff4b1f', '#0057ff', '#00a37a', '#ffb400'][seed % 4];
   x.fillStyle = acc; x.fillRect(W * 4 / 6, 0, W * 2 / 6, H * .24);
   const big = it.k === 'h' ? (it.src[0].match(/\d+/) || [''])[0] : it.v;
   x.font = `800 ${big.length > 4 ? 200 : 260}px ${FONT}`; x.fillStyle = 'rgba(0,0,0,.06)'; x.fillText(big, 60, H - 70);
   drawLogo(x, 96, 92, 210, '#111');
   x.font = `800 26px ${FONT}`; x.fillStyle = '#fff'; x.fillText(it.k === 'h' ? 'HADITH' : 'KUR\'AN', W * 4 / 6 + 34, 70);
   block(x, it, { x: 90, y: H * .3, w: W * 5 / 6 - 90, h: H * .56 }, { color: '#111', accent: acc === '#ffb400' ? '#b07800' : acc, sub: '#555', align: 'left', wr: 600 });
 } },
 { n: 'Xham', f(x, W, H, it) {
   const r = rng(seed * 97 + 3); x.fillStyle = '#1a1033'; x.fillRect(0, 0, W, H);
   x.filter = 'blur(90px)'; ['#6c4bff', '#ff7a9a', '#22c3d9', '#ffcf6b'].forEach(c => { x.fillStyle = c; x.beginPath(); x.arc(r() * W, r() * H, W * (.25 + r() * .2), 0, 7); x.fill(); }); x.filter = 'none';
   const m = 70, py = 210, ph = H - py - 120;
   x.save(); x.beginPath(); x.roundRect(m, py, W - 2 * m, ph, 46); x.clip(); x.filter = "blur(30px)"; x.drawImage(x.canvas, 0, 0); x.filter = 'none';
   x.fillStyle = 'rgba(14,10,34,.62)'; x.fillRect(0, 0, W, H); x.restore();
   x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.roundRect(m, py, W - 2 * m, ph, 46); x.stroke();
   grain(x, W, H, 14); drawLogo(x, 80, 70, 240);
   block(x, it, { x: m + 60, y: py + 60, w: W - 2 * m - 120, h: ph - 110 }, { color: '#fff', accent: '#ffe08a', sub: 'rgba(255,255,255,.78)', align: 'left' });
 } },
 { n: 'Yjet', f(x, W, H, it) {
   const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#05070f'); g.addColorStop(1, '#141b38'); x.fillStyle = g; x.fillRect(0, 0, W, H);
   const r = rng(seed * 53 + 11); for (let i = 0; i < 420; i++) { x.globalAlpha = .15 + r() * .8; x.fillStyle = '#fff'; x.beginPath(); x.arc(r() * W, r() * H, r() * 1.9, 0, 7); x.fill(); } x.globalAlpha = 1;
   const pts = Array.from({ length: 7 }, () => [W * (.55 + r() * .4), H * (.04 + r() * .2)]);
   x.strokeStyle = 'rgba(230,214,170,.35)'; x.lineWidth = 1.5; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke();
   pts.forEach(p => { x.fillStyle = '#f1dfae'; x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fill(); });
   const mx = W * .16, my = H * .86, mr = 70; x.fillStyle = '#f1dfae'; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill(); x.fillStyle = '#0c1126'; x.beginPath(); x.arc(mx + 26, my - 14, mr * .9, 0, 7); x.fill();
   grain(x, W, H, 12); drawLogo(x, 80, 80, 250);
   block(x, it, { x: 90, y: 300, w: W - 180, h: H - 520 }, { color: '#f3f1ea', accent: '#f1dfae', sub: 'rgba(243,241,234,.62)', align: 'left', wr: 300 });
 } }
];

async function ensureFonts(it) {
  const jobs = [document.fonts.load(`800 40px Brico`), document.fonts.load(`600 40px Brico`), document.fonts.load(`300 40px Brico`), document.fonts.load(`40px AmiriW`)];
  if (it.k === 'a') [...new Set(it.q.flat().map(w => w[1]))].forEach(p => { window.HX.qcfFace(p); jobs.push(document.fonts.load(`40px qcf${p}`)); });
  if (!logo.complete) jobs.push(new Promise(r => { logo.onload = logo.onerror = r; }));
  await Promise.all(jobs).catch(() => {});
}
async function render() {
  const it = item(); await ensureFonts(it);
  const [, W, H] = SIZES[size]; cv.width = W; cv.height = H;
  ctx.textBaseline = 'alphabetic'; STY[style].f(ctx, W, H, it);
}
async function thumbs() {
  const it = item(); await ensureFonts(it);
  $('#styles').innerHTML = STY.map((s, i) => `<button class="sty" data-st="${i}" aria-pressed="${i === style}"><canvas width="216" height="270"></canvas>${esc(s.n)}</button>`).join('');
  const off = document.createElement('canvas'); off.width = 1080; off.height = 1350; const ox = off.getContext('2d');
  [...document.querySelectorAll('#styles canvas')].forEach((c, i) => { const bk = cv; ox.clearRect(0, 0, 1080, 1350); STY[i].f(ox, 1080, 1350, it); c.getContext('2d').drawImage(off, 0, 0, 216, 270); });
}
function fillPick() {
  $('#pick').innerHTML = `<optgroup label="Hadithe">${C.H.map((h, i) => `<option value="h${i}">${esc(plain(h.t).slice(0, 70))}…</option>`).join('')}</optgroup>
    <optgroup label="Ajete">${C.A.map((a, i) => `<option value="a${i}">${esc(a.s + ' ' + a.v + ' · ' + plain(a.t).slice(0, 55))}…</option>`).join('')}</optgroup>`;
  $('#sizes').innerHTML = SIZES.map((s, i) => `<button class="fchip" data-sz="${i}" aria-pressed="${i === size}">${s[0]}${i === 0 ? ' · postim' : i === 1 ? ' · story' : ''}</button>`).join('');
}
let built = false;
window.HX.studioOpen = () => {
  if (!built) { built = true; fillPick(); }
  if (window.HX.posterSel) { sel = window.HX.posterSel; window.HX.posterSel = null; }
  $('#pick').value = sel; seed = (seed % 97) + 1; render(); thumbs();
};
$('#pick').onchange = e => { sel = e.target.value; render(); thumbs(); };
$('#styles').onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; style = +b.dataset.st; document.querySelectorAll('[data-st]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
$('#sizes').onclick = e => { const b = e.target.closest('[data-sz]'); if (!b) return; size = +b.dataset.sz; document.querySelectorAll('[data-sz]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
$('#rnd1').onclick = () => { const all = [...C.H.map((_, i) => 'h' + i), ...C.A.map((_, i) => 'a' + i)]; sel = all[Math.floor(Math.random() * all.length)]; seed++; $('#pick').value = sel; render(); thumbs(); };
const fname = () => `hoxhallaret-${sel}-${STY[style].n.toLowerCase()}.png`;
$('#dl1').onclick = () => cv.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Fotografia u shkarkua'); }, 'image/png');
$('#sh1').onclick = () => cv.toBlob(async b => {
  const f = new File([b], fname(), { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) {} }
  else { $('#dl1').click(); toast('Shkarkoje dhe shpërndaje nga galeria'); }
}, 'image/png');
if (location.hash === '#studio') window.HX.studioOpen();
})();
