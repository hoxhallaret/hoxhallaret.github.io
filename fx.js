/* Pauses the Kreu film and the hoxha carousel while they are off screen or while the page scrolls.
   user 30 Dec 2026 "në rrollim bllokon": NEVER put a class or a variable on <html>/<body> while scrolling or on mouse moves:
   it makes the browser work out the style of the whole page again (25 ms on this computer, ~120 ms on a phone, every time).
   The mouse parallax is gone for the same reason. */
(() => {
  const io = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '80px' });
  const watch = () => ['heroWall', 'hoxCar'].forEach(id => { const el = document.getElementById(id); if (el && io && !el.dataset.io) { el.dataset.io = 1; io.observe(el); } });
  watch(); addEventListener('hashchange', () => setTimeout(watch, 400)); setTimeout(watch, 1500);
  // while the finger scrolls, the moving film and the carousel stand still (they were what made scrolling stutter); they go on right after
  let st = 0; window.HX_SCROLL = false;
  // saving for "without internet" waits while the person touches or scrolls (user 30 Dec 2026: "mos bllokoje"): resolves 1.2 s after the last touch
  let last = 0; const hit = () => { last = performance.now(); }; ['touchstart', 'touchmove', 'wheel', 'keydown', 'scroll'].forEach(t => addEventListener(t, hit, { passive: true }));
  window.HX_CALM = () => new Promise(r => { const f = () => { const w = 1200 - (performance.now() - last); last && w > 0 ? setTimeout(f, w + 20) : r(); }; f(); });
  const pause = on => { window.HX_SCROLL = on; const w = document.getElementById('heroWall'), c = document.getElementById('hoxCar'); [w, c].forEach(e => e && !e.classList.contains('offscreen') && e.classList.toggle('scr', on)); };
  addEventListener('scroll', () => { if (!st) pause(true); clearTimeout(st); st = setTimeout(() => { st = 0; ['heroWall', 'hoxCar'].forEach(id => { const e = document.getElementById(id); if (e) e.classList.remove('scr'); }); window.HX_SCROLL = false; }, 220); }, { passive: true });
})();
