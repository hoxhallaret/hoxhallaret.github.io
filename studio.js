/* Studio "Bëje foto" (rewritten 1 Dec 2026, user rules):
   - hadith / ayah posters in a MODERN look (dark spotlight, big Poppins ExtraBold, accent words, glass chips, notebook paper with handwriting);
   - "Thënie e hoxhës": the user picks a hoxha and writes a saying he heard (long text allowed, auto size); the hoxha in the
     thumbnail look (grey wall, colour panels, B&W photo, torn name tag), empty space for the text;
   - the Hoxhallarët Tanë logo is ALWAYS drawn and cannot be switched off. */
(() => {
'use strict';
const { $, esc, plain, toast, C } = window.HX;
const cv = $('#poster'), ctx = cv.getContext('2d');
const SIZES = [['4:5', 1080, 1350], ['9:16', 1080, 1920], ['1:1', 1080, 1080]];
let size = 0, style = 0, qstyle = 0, sel = 'h0', seed = 1, mode = 'h', hox = '', qtext = '';
const logo = new Image(); logo.src = 'logo.png';
const FONT = 'Poppins, "Segoe UI", sans-serif', HAND = 'Hand, "Segoe Print", cursive';

const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const GR = {};
function grain(x, W, H, a = 18) {
  if (GR[a]) { x.fillStyle = x.createPattern(GR[a], 'repeat'); x.fillRect(0, 0, W, H); return; }
  const t = GR[a] = document.createElement('canvas'); t.width = t.height = 256; const tc = t.getContext('2d'), d = tc.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = a; }
  tc.putImageData(d, 0, 0); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, W, H);
}
/* the logo: always on every picture, on its own dark plate so it is readable on any background */
function drawLogo(x, X, Y, w) {
  if (!logo.complete || !logo.naturalWidth) return;
  const h = w * logo.naturalHeight / logo.naturalWidth, p = h * .3;
  x.save(); x.fillStyle = 'rgba(12,10,9,.78)'; x.beginPath(); x.roundRect ? x.roundRect(X - p, Y - p * .8, w + 2 * p, h + 1.6 * p, h * .34) : x.rect(X - p, Y - p * .8, w + 2 * p, h + 1.6 * p); x.fill();
  x.drawImage(logo, X, Y, w, h); x.restore();
}

/* ---- rich text: <b> words get the accent ---- */
function tokens(html) {
  const out = []; let bold = false;
  String(html).replace(/<br\s*\/?>/g, ' \n ').split(/(<\/?b>)/).forEach(part => {
    if (part === '<b>') bold = true; else if (part === '</b>') bold = false;
    else part.replace(/<[^>]+>/g, '').split(/(\s+)/).forEach(w => { if (w.includes('\n')) out.push({ br: 1 }); else if (w.trim()) out.push({ w, b: bold }); });
  });
  return out;
}
function layout(x, toks, fs, maxW, wReg, wBold, fam = FONT) {
  const lines = [[]]; let lw = 0; const sp = fs * .26;
  toks.forEach(t => {
    if (t.br) { lines.push([]); lw = 0; return; }
    x.font = `${t.b ? wBold : wReg} ${fs}px ${fam}`; const w = x.measureText(t.w).width;
    if (lw && lw + sp + w > maxW) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push({ ...t, wd: w }); lw += (lw ? sp : 0) + w;
  });
  return lines.filter(l => l.length);
}
function fitText(x, html, box, o) {
  const toks = tokens(html); let fs = o.max || 76;
  for (; fs > (o.min || 24); fs -= 2) { const L = layout(x, toks, fs, box.w, o.wr, o.wb, o.fam); if (L.length * fs * o.lh <= box.h) return { L, fs }; }
  return { L: layout(x, toks, fs, box.w, o.wr, o.wb, o.fam), fs };
}
function drawText(x, fit, X, Y, W, o) {
  const { L, fs } = fit, sp = fs * .26;
  L.forEach((line, i) => {
    const total = line.reduce((s, t) => s + t.wd, 0) + sp * (line.length - 1);
    let px = o.align === 'center' ? X + (W - total) / 2 : X;
    const py = Y + i * fs * o.lh + fs;
    line.forEach(t => { x.font = `${t.b ? o.wb : o.wr} ${fs}px ${o.fam || FONT}`; x.fillStyle = t.b ? o.accent : o.color; x.fillText(t.w, px, py); px += t.wd + sp; });
  });
  return Y + L.length * fs * o.lh;
}
function intro(x, text, X, Y, fs, color, fam = FONT, wt = 300, italic = true) {
  const parts = text.split('ﷺ'); const segs = [];
  parts.forEach((p, i) => { segs.push([p, `${italic ? 'italic ' : ''}${wt} ${fs}px ${fam}`]); if (i < parts.length - 1) segs.push(['ﷺ', `${fs * 1.15}px AmiriW, serif`]); });
  let px = X; x.fillStyle = color;
  segs.forEach(s => { x.font = s[1]; x.fillText(s[0], px, Y); px += x.measureText(s[0]).width; });
}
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
const chips = it => it.k === 'h' ? [[it.src[0], 'burimi'], [it.gr, 'grada']] : [[`Surja ${it.s}`, `${it.v.includes('-') ? 'ajetet' : 'ajeti'} ${it.v}`], ['H. E. Nahi', 'përkthimi']];
const useArabic = it => it.k === 'a' && it.q.flat().length <= 26;

/* pieces of the modern look */
function ribbons(x, W, H, r, col) {
  x.save(); x.lineCap = 'round';
  for (let k = 0; k < 3; k++) { x.strokeStyle = col; x.globalAlpha = .55 - k * .13; x.lineWidth = W * (.05 - k * .012);
    x.beginPath(); x.moveTo(-W * .2, H * (.15 + r() * .5)); x.bezierCurveTo(W * (.3 + r() * .3), H * (r() * .4), W * (.4 + r() * .3), H * (.6 + r() * .4), W * 1.2, H * (.3 + r() * .5)); x.stroke(); }
  x.restore();
}
function spotlight(x, W, H, cx, cy, R, a = .16) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function glassChip(x, X, Y, big, small, accent) {
  x.font = `800 34px ${FONT}`; const w1 = x.measureText(big).width; x.font = `300 22px ${FONT}`; const w2 = x.measureText(small).width;
  const w = Math.max(w1, w2) + 56, h = 104;
  x.save(); x.fillStyle = 'rgba(255,255,255,.08)'; x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; x.beginPath(); x.roundRect(X, Y, w, h, 18); x.fill(); x.stroke();
  if (accent) { x.fillStyle = accent; x.beginPath(); x.arc(X + w - 6, Y + 6, 9, 0, 7); x.fill(); }
  x.fillStyle = '#fff'; x.font = `800 34px ${FONT}`; x.fillText(big, X + 28, Y + 50); x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `300 22px ${FONT}`; x.fillText(small, X + 28, Y + 82);
  x.restore(); return w;
}
function notebook(x, X, Y, w, h, rot, rings = true) {
  x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(rot); x.translate(-w / 2, -h / 2);
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = '#f5f6f8'; x.fillRect(0, 0, w, h); x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(70,110,170,.22)'; x.lineWidth = 1.5; for (let gx = 36; gx < w; gx += 36) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, h); x.stroke(); } for (let gy = 36; gy < h; gy += 36) { x.beginPath(); x.moveTo(0, gy); x.lineTo(w, gy); x.stroke(); }
  if (rings) for (let ry = 40; ry < h - 20; ry += 62) { x.strokeStyle = '#9a8f86'; x.lineWidth = 6; x.beginPath(); x.ellipse(-4, ry, 16, 10, 0, Math.PI * .5, Math.PI * 1.5); x.stroke(); x.fillStyle = '#2b2b2b'; x.beginPath(); x.arc(14, ry, 6, 0, 7); x.fill(); }
  const shade = x.createLinearGradient(0, 0, w, h); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = shade; x.fillRect(0, 0, w, h);
  return () => x.restore();
}
function star(x, cx, cy, R, col) { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * .45 : R, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); x.fill(); }

/* body text (+ Arabic for short ayat) in a box, returns the end y */
function bodyText(x, it, box, o) {
  let y = box.y;
  if (useArabic(it)) { const L = qcfLines(x, it, 52, box.w); if (L.length <= 3) y = drawQcf(x, L, 52, box.x + box.w / 2, y - 6, o.arabic || o.color) + 14; }
  const fit = fitText(x, it.t, { w: box.w, h: box.y + box.h - y }, { max: o.max || 80, min: 26, lh: o.lh || 1.16, wr: o.wr || 800, wb: 800, fam: o.fam });
  return drawText(x, fit, box.x, y, box.w, { ...o, wr: o.wr || 800, wb: 800, lh: o.lh || 1.16 });
}

/* ---------------- hadith / ayah styles (modern) ---------------- */
const ACC = ['#ff3d6e', '#ff8a1f', '#3df0c2', '#ffd23d', '#7aa2ff'];
const STY = [
 { n: 'Moderne', f(x, W, H, it) {
   const r = rng(seed * 31 + 7), acc = ACC[seed % ACC.length];
   x.fillStyle = '#151517'; x.fillRect(0, 0, W, H); ribbons(x, W, H, r, '#2c2c31'); spotlight(x, W, H, W * .62, H * .78, W * .75, .14);
   const nb = notebook(x, W * .1, H * .64, W * .92, H * .42, -.09); x.font = `700 ${Math.round(W * .06)}px ${HAND}`; x.fillStyle = '#1c1c1c';
   x.fillText(it.k === 'h' ? 'Hadith i saktë' : "Nga Kur'ani", 90, 110); star(x, 56, 98, 18, acc); x.font = `700 ${Math.round(W * .045)}px ${HAND}`; x.fillText(it.k === 'h' ? it.gr : 'Surja ' + it.s, 130, 190); nb();
   drawLogo(x, 80, 70, 230);
   intro(x, head(it), 84, 230, 34, 'rgba(255,255,255,.62)');
   const end = bodyText(x, it, { x: 84, y: 262, w: W - 168, h: H * .36 }, { color: '#ffffff', accent: acc, align: 'left' });
   let cx = 84; chips(it).forEach(([a, b], i) => { cx += glassChip(x, cx, Math.min(end + 30, H * .6), a, b, i ? '' : acc) + 18; });
   grain(x, W, H, 14);
 } },
 { n: 'Fletore', f(x, W, H, it) {
   const acc = ['#e0245e', '#d9480f', '#1c7c54', '#3355cc'][seed % 4];
   x.fillStyle = '#101012'; x.fillRect(0, 0, W, H); spotlight(x, W, H, W * .5, H * .45, W * .9, .1);
   const done = notebook(x, W * .07, H * .1, W * .86, H * .8, -.02);
   x.font = `700 38px ${HAND}`; x.fillStyle = '#3a3a3a'; x.fillText(it.k === 'h' ? 'I Dërguari i Allahut ﷺ ka thënë:' : `Surja ${it.s}, ${it.v}`, 70, 110);
   bodyText(x, it, { x: 70, y: 140, w: W * .86 - 130, h: H * .8 - 300 }, { color: '#161616', accent: acc, align: 'left', fam: HAND, wr: 700, max: 92, lh: 1.12, arabic: '#161616' });
   x.strokeStyle = acc; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(70, H * .8 - 120); x.bezierCurveTo(260, H * .8 - 150, 420, H * .8 - 90, 620, H * .8 - 125); x.stroke();
   x.font = `700 40px ${HAND}`; x.fillStyle = '#2a2a2a'; x.fillText(it.k === 'h' ? `${it.src.join(' · ')} · ${it.gr}` : 'Përkthimi: H. E. Nahi', 70, H * .8 - 50);
   done(); drawLogo(x, W - 330, H - 120, 230); grain(x, W, H, 12);
 } },
 { n: 'Neon', f(x, W, H, it) {
   const acc = ACC[(seed + 2) % ACC.length], r = rng(seed * 13 + 3);
   x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, W, H);
   const g = x.createRadialGradient(W * .85, H * .1, 0, W * .85, H * .1, W * .9); g.addColorStop(0, acc + '55'); g.addColorStop(1, acc + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
   ribbons(x, W, H, r, '#1d1d22');
   x.save(); x.font = `800 ${Math.round(W * .3)}px ${FONT}`; x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 3; x.strokeText(it.k === 'h' ? 'HADITH' : "KUR'AN", -20, H * .97); x.restore();
   drawLogo(x, 80, 70, 230);
   x.fillStyle = acc; x.fillRect(84, 230, 70, 8);
   intro(x, head(it), 84, 300, 34, 'rgba(255,255,255,.7)');
   const end = bodyText(x, it, { x: 84, y: 330, w: W - 168, h: H * .5 }, { color: '#ffffff', accent: acc, align: 'left' });
   let cx = 84; chips(it).forEach(([a, b], i) => { cx += glassChip(x, cx, Math.min(end + 34, H - 170), a, b, i ? '' : acc) + 18; });
   grain(x, W, H, 14);
 } },
];

/* ---------------- "Thënie e hoxhës": thumbnail look, the hoxha + empty space for the user's text ---------------- */
const PALQ = [['#d43a2f', '#2f5fa8', '#e0b22e'], ['#1f7a5a', '#c2185b', '#e6a100'], ['#5b3fb8', '#e05a2b', '#1fa0b5'], ['#b5452a', '#3b6ea8', '#7a9a2e'], ['#c0392b', '#16a085', '#f39c12']];
const hoxImgs = {};
function hoxImg(k) {   // black & white copy made once (canvas filter is missing on some phones / Safari)
  if (hoxImgs[k]) return hoxImgs[k]; const PF = (window.PROFILES || {})[k] || (window.HOXLOOK || {})[k], im = new Image(), out = { complete: false, naturalWidth: 0, im }; out.ready = new Promise(r => { out.done = r; });
  im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    try { const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { let v = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2]; v = Math.max(0, Math.min(255, (v - 128) * 1.12 + 128)); a[i] = a[i + 1] = a[i + 2] = v; } g.putImageData(d, 0, 0);
      const N = 72, m = []; for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) m.push(a[((r + .5) * c.height / N | 0) * c.width * 4 + ((q + .5) * c.width / N | 0) * 4 + 3] > 60); out.mask = m; } catch (e) {}
    out.c = c; out.naturalWidth = c.width; out.naturalHeight = c.height; out.complete = true; out.done && out.done(); };
  im.onerror = () => { out.complete = true; out.done && out.done(); };
  im.src = PF ? PF.img : `img/hox/${k}.webp?v=22`; hoxImgs[k] = out; return out;
}
const hoxName = k => { const g = (window.VID && window.VID.groups || []).find(g => g.k === k); return g ? g.n.replace(/^Hoxhë\s+/, '') : k; };
function tornRect(x, X, Y, w, h, seedN, fill) {
  const r = rng(seedN * 977 + 11), j = 6; x.beginPath();
  for (let i = 0; i <= 24; i++) x.lineTo(X + w * i / 24, Y + r() * j);
  for (let i = 0; i <= 6; i++) x.lineTo(X + w - r() * j, Y + h * i / 6);
  for (let i = 24; i >= 0; i--) x.lineTo(X + w * i / 24, Y + h - r() * j);
  for (let i = 6; i >= 0; i--) x.lineTo(X + r() * j, Y + h * i / 6);
  x.closePath(); x.fillStyle = fill; x.fill();
}
function nameTag(x, nm, fig, W, top, bot) {
  const M = 26, two = ['Hoxhë', nm.replace(/^Hoxhë\s+/, '')], w2 = two[1].split(' '), sets = [[nm], two];
  if (w2.length > 1) { const k = Math.ceil(w2.length / 2); sets.push(['Hoxhë ' + w2.slice(0, k).join(' '), w2.slice(k).join(' ')], ['Hoxhë', w2.slice(0, k).join(' '), w2.slice(k).join(' ')]); }
  const hit = (X, Y, w, h) => {      // is any part of the hoxha under this rectangle?
    if (!fig) return false; if (!fig.m) return X < W * .7 && X + w > W * .3;
    const N = 72, c0 = Math.max(0, Math.floor((X - fig.X) / fig.w * N)), c1 = Math.min(N - 1, Math.floor((X + w - fig.X) / fig.w * N)), r0 = Math.max(0, Math.floor((Y - fig.Y) / fig.h * N)), r1 = Math.min(N - 1, Math.floor((Y + h - fig.Y) / fig.h * N));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (fig.m[r * N + c]) return true; return false;
  };
  let best = null;
  for (let fs = 46; fs >= 34 && !best; fs -= 3) for (const L of sets) {
    x.font = `700 ${fs}px ${HAND}`; const lh = fs * 1.12, w = Math.max(...L.map(t => x.measureText(t).width)) + 56, h = L.length * lh + 26;
    for (const dy of [14, 60, 110, 160]) for (const X of [44, W - 44 - w]) if (!best && w < W - 88 && !hit(X - M, top + dy - M, w + 2 * M, h + 2 * M)) best = { L, fs, lh, w, h, X, Y: top + dy };
    if (best) break;
  }
  if (!best) { const fs = 42; x.font = `700 ${fs}px ${HAND}`; const w = x.measureText(nm).width + 60; best = { L: [nm], fs, lh: fs * 1.12, w, h: fs * 1.12 + 26, X: (W - w) / 2, Y: bot - 150 }; }   // no room beside the head: low on the chest
  x.save(); x.translate(best.X + best.w / 2, best.Y + best.h / 2); x.rotate(best.X > W / 2 ? .03 : -.03); x.translate(-best.w / 2, -best.h / 2);
  tornRect(x, 0, 0, best.w, best.h, 3, '#f2ebdf'); x.fillStyle = '#1a1a1a'; x.font = `700 ${best.fs}px ${HAND}`; best.L.forEach((t, i) => x.fillText(t, 28, 13 + best.lh * i + best.fs * .92)); x.restore();
  return best;
}
function wall(x, W, H) {
  const g = x.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .45, W * .95); g.addColorStop(0, '#8d8d8d'); g.addColorStop(1, '#3a3a3a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(seed * 7 + 1); x.strokeStyle = 'rgba(20,20,20,.35)'; x.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI, L = 60 + r() * 240, px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  for (let i = 0; i < 90; i++) { x.fillStyle = r() < .5 ? 'rgba(20,20,20,.5)' : 'rgba(235,235,235,.45)'; x.beginPath(); x.arc(r() * W, r() * H, 1 + r() * 3, 0, 7); x.fill(); }
}
const QSTY = [
 { n: 'Hoxha', f(x, W, H) {
   const P = ((window.PROFILES || {})[hox] && (window.PROFILES || {})[hox].col) || PALQ[seed % PALQ.length];
   wall(x, W, H);
   const top = H * .07, bot = H * .66;
   [[.14, .2, P[0]], [.62, .27, P[2]], [.34, .13, P[1]]].forEach(([l, t, c], i) => { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; x.fillStyle = c; x.fillRect(W * l, top + H * t * .5, W * (i === 2 ? .32 : .24), bot - top - H * t * .5); x.restore(); });
   const gl = x.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, W * .4); gl.addColorStop(0, 'rgba(255,240,215,.55)'); gl.addColorStop(1, 'rgba(255,240,215,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
   const im = hoxImg(hox); let fig = null;
   if (im.complete && im.naturalWidth) {
     const ih = bot - top * .4, iw = ih * im.naturalWidth / im.naturalHeight, cw = Math.min(iw, W * .9), sx = (iw - cw) / 2 * im.naturalWidth / iw;
     x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30;
     x.drawImage(im.c, sx, 0, im.naturalWidth - 2 * sx, im.naturalHeight, (W - cw) / 2, bot - ih, cw, ih); x.restore();
     fig = { X: (W - iw) / 2, Y: bot - ih, w: iw, h: ih, m: im.mask };
   }
   const fade = x.createLinearGradient(0, bot - 140, 0, bot + 40); fade.addColorStop(0, 'rgba(40,40,40,0)'); fade.addColorStop(1, 'rgba(40,40,40,.95)'); x.fillStyle = fade; x.fillRect(0, bot - 140, W, H - bot + 140);
   x.fillStyle = 'rgba(40,40,40,.95)'; x.fillRect(0, bot + 40, W, H);
   // name tag, torn paper, handwritten: always in the free space beside the head, never on the face
   nameTag(x, 'Hoxhë ' + hoxName(hox), fig, W, top, bot);
   // the user's text: black Poppins ExtraBold on white torn strips, auto size; long text gets more room
   const t = qtext.trim();
   if (t) {
     let area = { y: bot - 60, h: H - 150 - (bot - 60) }, fit = fitText(x, t.replace(/</g, '‹'), { w: W - 220, h: area.h }, { max: 74, min: 30, lh: 1.32, wr: 800, wb: 800 });
     if (fit.fs <= 32) { area = { y: H * .4, h: H * .6 - 150 }; fit = fitText(x, t.replace(/</g, '‹'), { w: W - 220, h: area.h }, { max: 60, min: 22, lh: 1.32, wr: 800, wb: 800 }); }
     const { L, fs } = fit, sp = fs * .26, lh = fs * 1.32, startY = area.y + Math.max(0, (area.h - L.length * lh) / 2);
     L.forEach((line, i) => {
       const total = line.reduce((s, q) => s + q.wd, 0) + sp * (line.length - 1), X = (W - total) / 2, Y = startY + i * lh;
       x.save(); x.translate(W / 2, Y + lh / 2); x.rotate((i % 2 ? .6 : -.5) * Math.PI / 180); x.translate(-W / 2, -(Y + lh / 2));
       tornRect(x, X - 26, Y + 4, total + 52, lh - 4, i + 7, i === L.length - 1 && L.length > 1 ? P[1] : '#f4f1ea');
       x.fillStyle = i === L.length - 1 && L.length > 1 ? '#fff' : '#111'; x.font = `800 ${fs}px ${FONT}`; let px = X;
       line.forEach(q => { x.fillText(q.w, px, Y + lh * .5 + fs * .36); px += q.wd + sp; }); x.restore();
     });
   }
   drawLogo(x, W - 290, H - 100, 210); grain(x, W, H, 12);
 } },
];

async function ensureFonts(it) {
  const jobs = [document.fonts.load(`800 40px Poppins`, 'ﷺ'), document.fonts.load(`300 40px Poppins`, 'ﷺ'), document.fonts.load(`800 40px Poppins`), document.fonts.load(`300 40px Poppins`), document.fonts.load(`italic 300 40px Poppins`), document.fonts.load(`700 40px Hand`), document.fonts.load(`40px AmiriW`)];
  if (it && it.k === 'a') [...new Set(it.q.flat().map(w => w[1]))].forEach(p => { jobs.push(window.HX.qcfFace(p)); });
  if (!logo.complete) jobs.push(new Promise(r => { logo.onload = logo.onerror = r; }));
  if (mode === 'q' && hox) jobs.push(hoxImg(hox).ready);
  await Promise.all(jobs).catch(() => {});
}
const list = () => mode === 'q' ? QSTY : STY;
const cur = () => mode === 'q' ? qstyle : style;
async function render() {
  const it = mode === 'q' ? null : item(); await ensureFonts(it);
  const [, W, H] = SIZES[size]; cv.width = W; cv.height = H;
  ctx.textBaseline = 'alphabetic'; list()[cur()].f(ctx, W, H, it);
}
let tGen = 0;
async function thumbs() {
  const it = mode === 'q' ? null : item(); await ensureFonts(it);
  $('#styles').innerHTML = list().map((s, i) => `<button class="sty" data-st="${i}" aria-pressed="${i === cur()}"><canvas width="216" height="270"></canvas>${esc(s.n)}</button>`).join('');
  // one small picture at a time, at the size it is seen (a full 1080 picture for each one stopped the phone)
  const g = ++tGen, L = list(), cs = [...document.querySelectorAll('#styles canvas')]; let i = 0;
  const one = () => { if (g !== tGen || i >= cs.length) return; const c = cs[i], x = c.getContext('2d'); c.width = 324; c.height = 405; x.scale(.3, .3); L[i++].f(x, 1080, 1350, it); requestAnimationFrame(() => window.HX.idle(one)); };
  requestAnimationFrame(() => window.HX.idle(one));
}
function hoxKeys() {
  const P = window.PROFILES || {}, L = window.HOXLOOK || {}, I = new Set(window.HOXIMG || []);
  return ((window.VID && window.VID.groups) || []).filter(g => !['quran', 'dua', 'komplet', 'others', 'fillimi'].includes(g.k) && (P[g.k] || L[g.k] || I.has(g.k)))
    .sort((a, b) => { const O = window.HOXORD || []; return ((O.indexOf(a.k) + 1 || 99) - (O.indexOf(b.k) + 1 || 99)) || b.c - a.c; }).map(g => g.k);   // user 2 Dec: same order as everywhere
}
function fillPick() {
  $('#pick').innerHTML = `<optgroup label="Hadithe">${C.H.map((h, i) => `<option value="h${i}">${esc(plain(h.t).slice(0, 70))}…</option>`).join('')}</optgroup>
    <optgroup label="Ajete">${C.A.map((a, i) => `<option value="a${i}">${esc(a.s + ' ' + a.v + ' · ' + plain(a.t).slice(0, 55))}…</option>`).join('')}</optgroup>`;
  const ks = hoxKeys(); hox = hox || ks[0] || '';
  $('#hoxPick').innerHTML = ks.map(k => `<option value="${k}">Hoxhë ${esc(hoxName(k))}</option>`).join('');
  $('#sizes').innerHTML = SIZES.map((s, i) => `<button class="fchip" data-sz="${i}" aria-pressed="${i === size}">${s[0]}${i === 0 ? ' · postim' : i === 1 ? ' · story' : ''}</button>`).join('');
}
function setMode(m) {
  mode = m; document.querySelectorAll('[data-smode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.smode === m));
  $('#pickBox').hidden = m === 'q'; $('#quoteBox').hidden = m !== 'q'; $('#rnd1').hidden = m === 'q';
  render(); thumbs();
}
let built = false;
window.HX.studioOpen = () => {
  if (!built) { built = true; fillPick(); }
  if (window.HX.posterSel) { sel = window.HX.posterSel; window.HX.posterSel = null; mode = 'h'; }
  $('#pick').value = sel; $('#hoxPick').value = hox; seed = (seed % 97) + 1; setMode(mode);
};
$('#pick').onchange = e => { sel = e.target.value; render(); thumbs(); };
$('#hoxPick').onchange = e => { hox = e.target.value; render(); thumbs(); };
let qT = 0;
$('#qText').oninput = e => { qtext = e.target.value; $('#qCount').textContent = `${qtext.length} / ${e.target.maxLength}`; clearTimeout(qT); qT = setTimeout(render, 120); };
document.querySelectorAll('[data-smode]').forEach(b => b.onclick = () => setMode(b.dataset.smode));
$('#styles').onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; if (mode === 'q') qstyle = +b.dataset.st; else style = +b.dataset.st; document.querySelectorAll('[data-st]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
$('#sizes').onclick = e => { const b = e.target.closest('[data-sz]'); if (!b) return; size = +b.dataset.sz; document.querySelectorAll('[data-sz]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
$('#rnd1').onclick = () => { const all = [...C.H.map((_, i) => 'h' + i), ...C.A.map((_, i) => 'a' + i)]; sel = all[Math.floor(Math.random() * all.length)]; seed++; $('#pick').value = sel; render(); thumbs(); };
const fname = () => mode === 'q' ? `hoxhallaret-thenie-${hox}.png` : `hoxhallaret-${sel}-${STY[style].n.toLowerCase()}.png`;
$('#dl1').onclick = () => cv.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Fotografia u shkarkua'); }, 'image/png');
$('#sh1').onclick = () => cv.toBlob(async b => {
  const f = new File([b], fname(), { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) {} }
  else { $('#dl1').click(); toast('Shkarkoje dhe shpërndaje nga galeria'); }
}, 'image/png');
if (location.hash === '#studio') window.HX.studioOpen();
})();
