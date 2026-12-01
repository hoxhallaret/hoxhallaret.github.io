/* Very light parallax (1 Dec 2026, user rule 8: "pak, që mos bëhet e bezdisur"): layers shift a few px with the mouse,
   or with the finger / tilt on the phone; eased, and off with reduced motion. CSS reads --mx / --my (-1..1). */
(() => {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const R = document.documentElement.style;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, tilt = false;
  const step = () => {
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    R.setProperty('--mx', x.toFixed(3)); R.setProperty('--my', y.toFixed(3));
    raf = Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  const clamp = v => Math.max(-1, Math.min(1, v));
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = clamp(e.clientX / innerWidth * 2 - 1); ty = clamp(e.clientY / innerHeight * 2 - 1); kick(); }, { passive: true });
  document.addEventListener('mouseleave', () => { tx = ty = 0; kick(); });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tilt = true; tx = clamp(e.gamma / 35); ty = clamp((e.beta - 45) / 35); kick(); }, { passive: true });
  addEventListener('touchmove', e => { if (tilt) return; const t = e.touches[0]; tx = clamp((t.clientX / innerWidth * 2 - 1) * 0.6); ty = clamp((t.clientY / innerHeight * 2 - 1) * 0.6); kick(); }, { passive: true });
  addEventListener('touchend', () => { if (tilt) return; tx = ty = 0; kick(); }, { passive: true });
})();
