/* Duatë e përditshme: para gjumit, shtëpia, ushqimi, udhëtimi, frika, xhamia… (data/duas.js) */
(() => {
const { $, esc, toast, store } = window.HX;
const DU = window.DUAS || [];
const CATS = [['', 'Të gjitha'], ['gjumi', 'Gjumi dhe nata'], ['shtepia', 'Shtëpia dhe veshja'], ['ushqimi', 'Ushqimi'], ['xhamia', 'Abdesi dhe xhamia'],
  ['namazi', 'Namazi'], ['udhetimi', 'Udhëtimi'], ['natyra', 'Shiu dhe natyra'], ['agjerimi', 'Agjërimi dhe haxhi'], ['frika', 'Frika dhe brenga'],
  ['mbrojtja', 'Mbrojtja'], ['shendeti', 'Sëmundja dhe shërimi'], ['vdekja', 'Vdekja dhe fatkeqësia'], ['familja', 'Familja'],
  ['pendimi', 'Pendimi dhe falja'], ['gjitheperf', 'Lutjet gjithëpërfshirëse'], ['kuran', "Nga Kur'ani"], ['tjera', 'Të tjera']];
let cat = '', q = '', built = false;
const arHTML = d => d.qw ? `<p class="ar qar" lang="ar">${d.qw.map(([c, p]) => { window.HX.qcfFace && window.HX.qcfFace(p); return `<span style="font-family:qcf${p}">${c}</span>`; }).join(' ')}</p>` : `<p class="ar" lang="ar">${esc(d.ar)}</p>`;
const text = d => `${d.ti}\n\n${d.ar}\n\n${d.tl}\n\n${d.sq}\n\n${d.r} · ${d.g}`;
function card(d, i) {
  const tl = store.get('duTl', true);
  return `<article class="dcard du" data-i="${i}">
    <span class="eyebrow">${esc(d.ti)}</span>
    ${arHTML(d)}
    ${tl ? `<p class="tl">${esc(d.tl)}</p>` : ''}
    <p class="sq">${esc(d.sq)}</p>
    ${d.f ? `<p class="fz">${esc(d.f)}</p>` : ''}
    <div class="foot"><div class="ref"><span class="chip">${esc(d.r)}</span><span class="chip ok">✓ ${esc(d.g)}</span></div>
    <div class="row-actions"><button class="act" data-ducopy="${i}">Kopjo</button><button class="act" data-dushare="${i}">Shpërndaj</button></div></div>
  </article>`;
}
function render() {
  document.querySelectorAll('[data-ducat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ducat === cat));
  const qq = q.trim().toLowerCase();
  const html = DU.map((d, i) => (!cat || d.c === cat) && (!qq || (d.ti + ' ' + d.sq + ' ' + d.tl + ' ' + d.r).toLowerCase().includes(qq)) ? card(d, i) : '').join('');
  $('#duList').innerHTML = html || '<p class="tkmiss">Nuk u gjet asnjë dua.</p>';
}
function build() {
  built = true;
  $('#duQ').oninput = e => { q = e.target.value; render(); };
  $('#duCats').innerHTML = CATS.filter(([k]) => !k || DU.some(d => d.c === k)).map(([k, n]) => {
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
