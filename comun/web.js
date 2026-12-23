/* Web pública: textos cambiados desde el panel, reserva de llamada y menú del móvil. */
(() => {
  const C = window.WR_NUBE;

  /* ---------- menú del móvil ---------- */
  const b = document.querySelector('.menu'), n = document.getElementById('nav');
  const abre = a => { b.setAttribute('aria-expanded', a); b.textContent = a ? 'Cerrar' : 'Menú'; n.classList.toggle('abierto', a); };
  b.addEventListener('click', () => abre(b.getAttribute('aria-expanded') !== 'true'));
  n.addEventListener('click', ev => { if (ev.target.closest('a')) abre(false); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && n.classList.contains('abierto')) { abre(false); b.focus(); } });

  /* ---------- reserva de llamada ----------
     Las horas son siempre las de España, esté donde esté quien reserva. */
  const f = document.getElementById('reserva'), av = f.querySelector('.av'), H0 = f.dataset.d;
  let HORAS = [], ocupadas = new Set();
  const lista = t => t.split(',').map(x => x.trim()).filter(Boolean);
  const rpc = (q, c) => fetch(`${C.url}/rest/v1/rpc/${q}`, { method: 'POST', headers: { apikey: C.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(c || {}) });
  const dias = [], d = new Date();
  const fiesta = x => (x.getMonth() === 11 && x.getDate() > 23) || (x.getMonth() === 0 && x.getDate() < 7);
  while (dias.length < 8) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !fiesta(d)) dias.push(new Date(d)); }
  const dia = x => x.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/[.,]/g, '');
  const dos = x => String(x).padStart(2, '0');
  const exacta = (x, h) => {
    const u = new Date(`${x.getFullYear()}-${dos(x.getMonth() + 1)}-${dos(x.getDate())}T${h.padStart(5, '0')}:00Z`);
    const z = new Date(u.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', 'T') + 'Z');
    return new Date(2 * u - z).toISOString();
  };
  const libres = x => HORAS.filter(h => !ocupadas.has(exacta(x, h)));
  const corta = h => h.replace(/^0/, '');
  function ponHoras() { const q = f.hora.value; f.hora.replaceChildren(...libres(dias[f.dia.value]).map(h => new Option(corta(h), h))); if ([...f.hora.options].some(o => o.value === q)) f.hora.value = q; }
  function monta() {
    const q = f.dia.value, hay = dias.map((x, i) => [x, i]).filter(([x]) => libres(x).length);
    f.querySelector('.frase').hidden = f.querySelector('.fila').hidden = !hay.length;
    av.textContent = hay.length ? '' : 'Ahora mismo no hay horas para reservar desde aquí. Vuelve a mirar en unos días.';
    if (!hay.length) return;
    f.dia.replaceChildren(...hay.map(([x, i]) => new Option(dia(x), i)));
    if (hay.some(([, i]) => String(i) === q)) f.dia.value = q;
    ponHoras();
  }
  const FALLO = { ocupada: 'Esa hora se acaba de ocupar. Elige otra.', repetida: 'Ya tienes dos llamadas reservadas con ese teléfono.', espera: 'Ahora mismo hay demasiadas reservas. Prueba dentro de un rato.', fecha: 'Esa hora ya no se puede reservar. Elige otra.', hora: 'Esa hora ya no se puede reservar. Elige otra.' };
  f.dia.addEventListener('change', ponHoras);
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const bot = f.querySelector('.bot'), x = dias[f.dia.value], h = f.hora.value, nombre = f.nombre.value.trim(), tel = f.tel.value.trim();
    if (bot.disabled) return;
    bot.disabled = true; av.textContent = '';
    let mal = '';
    try { const r = await rpc('reservar_llamada', { p_nombre: nombre, p_telefono: tel, p_cuando: exacta(x, h) }); if (!r.ok) mal = (await r.json()).message || 'error'; } catch { mal = 'red'; }
    bot.disabled = false;
    if (mal) {
      if (mal === 'ocupada') { ocupadas.add(exacta(x, h)); monta(); }
      av.textContent = FALLO[mal] || (/telefono/.test(mal) ? 'Revisa el teléfono.' : 'No se ha podido reservar. Comprueba la conexión y prueba otra vez.');
      return;
    }
    const p = document.createElement('p'), s = document.createElement('small');
    p.className = 'fin'; p.tabIndex = -1; p.setAttribute('role', 'status');
    p.textContent = `${nombre}, te llamo el ${dia(x)} a las ${corta(h)}.`;
    s.textContent = `Será al ${tel} y durará unos veinte minutos.`;
    p.append(s); f.replaceWith(p); p.focus();
  });

  /* ---------- textos del panel ----------
     Lo que lleva data-w se sustituye si hay un valor guardado. Siempre como texto, nunca como HTML. */
  const K = 'womray-web', orig = new Map(); let T = {};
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
      if (!('fila' in el.dataset)) el.hidden = !el.textContent.trim();
      if (k === 'tel') { const t = el.textContent.replace(/\D/g, ''); el.href = `https://wa.me/${/^[67]\d{8}$/.test(t) ? '34' : ''}${t}`; }
    });
    /* una fila se esconde entera mientras le falte un dato */
    document.querySelectorAll('li,.fila-tel').forEach(li => { const x = [...li.querySelectorAll('[data-fila]')]; if ('fila' in li.dataset) x.push(li); if (x.length) li.hidden = x.some(y => !y.textContent.trim()); });
    const h = lista(T.horas ?? H0);
    if (h.join() !== HORAS.join() || !h.length) { HORAS = h; if (f.isConnected) monta(); }
  }
  pon();
  if (!C) return;
  rpc('horas_ocupadas').then(r => r.json()).then(l => { if (Array.isArray(l) && l.length) { ocupadas = new Set(l.map(x => new Date(x).toISOString())); if (f.isConnected) monta(); } }).catch(() => {});
  fetch(`${C.url}/rest/v1/web?select=clave,valor`, { headers: { apikey: C.clave } }).then(r => r.json()).then(l => {
    if (!Array.isArray(l)) return;
    const t = Object.fromEntries(l.map(x => [x.clave, x.valor])), a = JSON.stringify(t);
    if (a === JSON.stringify(T)) return;
    T = t; try { localStorage.setItem(K, a); } catch { /* sin guardar también funciona */ } pon();
  }).catch(() => {});
})();
