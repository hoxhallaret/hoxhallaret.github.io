/* Light parallax ONLY with a real mouse (desktop). On phones it is off: updating it while scrolling made the app stutter
   (user 2 Dec: "kur bëj rolling ka bllokazhe"). Also pauses the Kreu film and the hoxha carousel while they are off screen. */
(() => {
  const io = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '80px' });
  const watch = () => ['heroWall', 'hoxCar'].forEach(id => { const el = document.getElementById(id); if (el && io && !el.dataset.io) { el.dataset.io = 1; io.observe(el); } });
  watch(); addEventListener('hashchange', () => setTimeout(watch, 400)); setTimeout(watch, 1500);
  // while the finger scrolls, the moving film and the carousel stand still (they were what made scrolling stutter); they go on right after
  const H = document.documentElement; let st = 0;
  addEventListener('scroll', () => { if (!st) H.classList.add('is-scrolling'); clearTimeout(st); st = setTimeout(() => { H.classList.remove('is-scrolling'); st = 0; }, 220); }, { passive: true });
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const R = document.documentElement.style;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const step = () => {
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    R.setProperty('--mx', x.toFixed(3)); R.setProperty('--my', y.toFixed(3));
    raf = Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  const clamp = v => Math.max(-1, Math.min(1, v));
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = clamp(e.clientX / innerWidth * 2 - 1); ty = clamp(e.clientY / innerHeight * 2 - 1); kick(); }, { passive: true });
  document.addEventListener('mouseleave', () => { tx = ty = 0; kick(); });
})();
