/* Duatë e përditshme: para gjumit, shtëpia, ushqimi, udhëtimi, frika, xhamia… (data/duas.js) */
(() => {
const { $, esc, toast, store } = window.HX;
const DU = window.DUAS || [];
const CATS = [['', 'Të gjitha'], ['gjumi', 'Gjumi'], ['shtepia', 'Shtëpia'], ['ushqimi', 'Ushqimi'], ['udhetimi', 'Udhëtimi'],
  ['frika', 'Frika dhe brenga'], ['xhamia', 'Abdesi dhe xhamia'], ['tjera', 'Të tjera']];
let cat = '', built = false;
const text = d => `${d.ti}\n\n${d.ar}\n\n${d.tl}\n\n${d.sq}\n\n${d.r} · ${d.g}`;
function card(d, i) {
  const tl = store.get('duTl', true);
  return `<article class="dcard du" data-i="${i}">
    <span class="eyebrow">${esc(d.ti)}</span>
    <p class="ar" lang="ar">${esc(d.ar)}</p>
    ${tl ? `<p class="tl">${esc(d.tl)}</p>` : ''}
    <p class="sq">${esc(d.sq)}</p>
    ${d.f ? `<p class="fz">${esc(d.f)}</p>` : ''}
    <div class="foot"><div class="ref"><span class="chip">${esc(d.r)}</span><span class="chip ok">✓ ${esc(d.g)}</span></div>
    <div class="row-actions"><button class="act" data-ducopy="${i}">Kopjo</button><button class="act" data-dushare="${i}">Shpërndaj</button></div></div>
  </article>`;
}
function render() {
  document.querySelectorAll('[data-ducat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ducat === cat));
  $('#duList').innerHTML = DU.map((d, i) => (!cat || d.c === cat) ? card(d, i) : '').join('');
}
function build() {
  built = true;
  $('#duCats').innerHTML = CATS.map(([k, n]) => {
    const c = k ? DU.filter(d => d.c === k).length : DU.length;
    return `<button class="fchip" data-ducat="${k}" aria-pressed="false">${n}<small>${c}</small></button>`;
  }).join('');
  $('#duCats').onclick = e => { const b = e.target.closest('[data-ducat]'); if (!b) return; cat = b.dataset.ducat; render(); };
  $('#duTl').checked = store.get('duTl', true);
  $('#duTl').onchange = e => { store.set('duTl', e.target.checked); render(); };
  $('#duList').onclick = async e => {
    const c = e.target.closest('[data-ducopy]'), s = e.target.closest('[data-dushare]');
    if (c) { const t = text(DU[+c.dataset.ducopy]); try { await navigator.clipboard.writeText(t); toast('U kopjua'); } catch (_) { toast('Kopjimi nuk u lejua'); } }
    if (s) { const t = text(DU[+s.dataset.dushare]); if (navigator.share) { try { await navigator.share({ text: t }); } catch (_) {} } else { try { await navigator.clipboard.writeText(t); toast('U kopjua, ngjite ku të duash'); } catch (_) {} } }
  };
  render();
}
window.HX.duateOpen = () => { if (!built) build(); };
if (location.hash === '#duate') window.HX.duateOpen();
})();
