/* Textos de la web cambiados desde el panel de administración.
   Lo que lleva data-w se sustituye si hay un valor guardado. Siempre como texto, nunca como HTML. */
window.WR_TEXTOS = (() => {
  const C = window.WR_NUBE, K = 'womray-web', orig = new Map(); let T = {};
  try { T = JSON.parse(localStorage.getItem(K)) || {}; } catch { T = {}; }
  const lineas = t => t.split('\n').flatMap((l, i) => (i ? [document.createElement('br'), l] : [l]));
  function pon() {
    document.querySelectorAll('[data-w]').forEach(el => {
      const k = el.dataset.w, v = T[k];
      if (el.dataset.tipo === 'foto') {
        el.querySelector('img')?.remove();
        const hay = /^[\w.-]+$/.test(v || ''); el.querySelector('figcaption').hidden = hay;
        if (hay) { const i = new Image(); i.alt = 'Dunia'; i.src = `${C.url}/storage/v1/object/public/web/${v}`; el.prepend(i); }
        return;
      }
      if ('d' in el.dataset) return;
      if (!orig.has(el)) orig.set(el, el.innerHTML);
      if (v === undefined) el.innerHTML = orig.get(el); else el.replaceChildren(...lineas(v));
      el.classList.toggle('puesto', v !== undefined);
      const vacio = !el.textContent.trim();
      if ('fila' in el.dataset) el.closest('li,.fila').hidden = vacio; else el.hidden = vacio;
      if (k === 'tel') { const n = el.textContent.replace(/[^0-9+]/g, ''); el.href = `tel:${/^[6-9]\d{8}$/.test(n) ? '+34' : ''}${n}`; }
    });
    document.dispatchEvent(new Event('wr-textos'));
  }
  const listo = { de: k => T[k] }; window.WR_TEXTOS = listo; pon();
  if (C) fetch(`${C.url}/rest/v1/web?select=clave,valor`, { headers: { apikey: C.clave } }).then(r => r.json()).then(l => {
    if (!Array.isArray(l)) return;
    const n = Object.fromEntries(l.map(x => [x.clave, x.valor])), a = JSON.stringify(n);
    if (a === JSON.stringify(T)) return;
    T = n; try { localStorage.setItem(K, a); } catch { /* sin guardar también funciona */ } pon();
  }).catch(() => {});
  return listo;
})();
