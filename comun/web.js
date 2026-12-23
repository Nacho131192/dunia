/* Contenido y piezas comunes de las tres webs públicas */
window.SIT = [
  { k: 'objetivo', g: 'Entrenamiento personal', t: 'Con un objetivo', fig: 'pie', que: 'Ganar fuerza, correr 10 km o volver a moverte después de años sin hacerlo.', pido: 'Un cuestionario corto. Si sale algo, te pediré que lo consultes antes con tu médico.', como: 'Plan en casa. Videollamada cuando haya que corregir algo.',
    remo: 'De pie y con una banda fuerte.', sentarse: 'Sin manos y bajando despacio.', empuje: 'En la pared. Cuando te resulte fácil, al suelo.' },
  { k: 'silla', g: 'Entrenamiento personal', t: 'Desde una silla', fig: 'silla', figs: { sentarse: 'sentarse-apoyo' }, que: 'Espalda, brazos y piernas casi sin levantarte. Vale la silla de la cocina o la de ruedas.', pido: 'Que me cuentes qué movimientos haces bien y cuáles te cuestan.', como: 'Plan en casa o sesiones en directo.',
    remo: 'En la silla, con la espalda lejos del respaldo.', sentarse: 'Con apoyo delante y hasta donde llegues.', empuje: 'Con la banda por detrás del respaldo.' },
  { k: 'compania', g: 'Entrenamiento personal', t: 'Con alguien al lado', fig: 'pareja', que: 'Entrenas con tu pareja, con tu hija o con quien te eche una mano. Piernas, equilibrio y fuerza.', pido: 'Que esa persona esté en todas las sesiones. Le explico qué tiene que hacer.', como: 'Sesiones en directo, para los dos a la vez.',
    remo: 'Cara a cara. Cada uno tira de un lado.', sentarse: 'Dándoos las manos, sin tirar.', empuje: 'Palma con palma.' },
  { k: 'embarazo', g: 'Embarazo', t: 'Antes del parto', fig: 'embarazo', que: 'Fuerza, espalda y respiración. El plan cambia a medida que crece la barriga.', pido: 'El visto bueno de tu matrona o de tu ginecóloga.', como: 'Plan en casa y videollamadas de revisión.',
    remo: 'Sentada en la pelota y con una banda suave, para que la espalda baja descanse.', sentarse: 'Con otra silla delante, por si quieres apoyar las manos.', empuje: 'En la pared, con los pies separados.' },
  { k: 'posparto', g: 'Embarazo', t: 'Después del parto', fig: 'posparto', que: 'Abdomen, suelo pélvico y fuerza para volver a coger peso.', pido: 'El visto bueno de tu matrona. Si notas sensación de peso en la vagina o se te escapa la orina, antes te ve una fisioterapeuta.', como: 'Plan en casa, en ratos cortos, y videollamadas de revisión.',
    remo: 'En una silla, con el bebé al lado.', sentarse: 'Soltando el aire al levantarte.', empuje: 'De rodillas y con un recorrido corto.' },
];
window.figDe = (ej, s) => (s.figs && s.figs[ej]) || `${ej}-${s.fig}`;
window.EJS = [['remo', 'Remo con banda'], ['sentarse', 'Sentarse y levantarse'], ['empuje', 'Empuje']];
(() => {
  const dias = [], d = new Date();
  const fiesta = x => (x.getMonth() === 11 && x.getDate() > 23) || (x.getMonth() === 0 && x.getDate() < 7);
  while (dias.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !fiesta(d)) dias.push(new Date(d)); }
  const H0 = ['9:30', '11:00', '13:15', '17:00', '18:30']; let HORAS = H0;
  const lleno = (i, j) => C ? ocupadas.has(exacta(i, HORAS[j])) : (i * 3 + j * 2) % 7 === 0;
  const dia = (x, l) => x.toLocaleDateString('es-ES', l ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }).replace(/[.,]/g, '');
  /* Con config.js la reserva se guarda en la base de datos. Sin él, es una simulación. */
  const C = window.WR_NUBE, ocupadas = new Set();
  const rpc = (f, c) => fetch(`${C.url}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: C.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(c || {}) });
  const exacta = (k, h) => { const x = dias[k], s = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}T${h.padStart(5, '0')}:00`, u = new Date(s + 'Z'), z = new Date(u.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', 'T') + 'Z'); return new Date(2 * u - z).toISOString(); };
  const estrecho = matchMedia('(max-width:760px)');
  const monta = el => {
    if (!HORAS.length) { el.innerHTML = '<p>Ahora mismo no hay horas para reservar desde aquí. Escríbeme por WhatsApp y buscamos una.</p>'; return; }
    let i = 0;
    const horas = () => HORAS.map((h, j) => `<label class="op"><input type="radio" name="hora" value="${h}" ${lleno(i, j) ? 'disabled' : ''} required><span>${h}</span></label>`).join('');
    const tabla = el.dataset.reserva === 'tabla' && !estrecho.matches, frase = el.dataset.reserva === 'frase' && !estrecho.matches;
    const opH = () => HORAS.map((h, j) => (lleno(i, j) ? '' : `<option>${h}</option>`)).join('');
    const huecos = frase ? `<p class="frase">Llámame el <select name="dia" aria-label="Día">${dias.map((x, k) => `<option value="${k}">${dia(x, 1)}</option>`).join('')}</select> a las <select name="hora" data-h aria-label="Hora">${opH()}</select>. Soy <input id="rv-n" name="nombre" autocomplete="given-name" aria-label="Tu nombre" placeholder="tu nombre" required> y mi teléfono es el <input id="rv-t" name="tel" type="tel" autocomplete="tel" aria-label="Tu teléfono" placeholder="tu número" required>.</p>` : tabla ? `<div class="rt"><table><caption>Elige un hueco</caption><thead><tr><td></td>${dias.map(x => `<th scope="col">${dia(x)}</th>`).join('')}</tr></thead><tbody>${HORAS.map((h, j) => `<tr><th scope="row">${h}</th>${dias.map((x, k) => `<td>${lleno(k, j) ? '<span class="no">Ocupado</span>' : `<label class="op"><input type="radio" name="hueco" value="${k}|${h}" required><span><b class="oculto">${dia(x)} a las ${h}</b><i>Libre</i></span></label>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<fieldset><legend>Día</legend>${dias.map((x, k) => `<label class="op"><input type="radio" name="dia" value="${k}" required><span>${dia(x)}</span></label>`).join('')}</fieldset>
      <fieldset data-h><legend>Hora</legend>${horas()}</fieldset>`;
    el.innerHTML = `<form class="reserva">${huecos}
      ${frase ? '' : `<div class="par"><label class="c" for="rv-n">Nombre<input id="rv-n" name="nombre" autocomplete="given-name" required></label><label class="c" for="rv-t">Teléfono<input id="rv-t" name="tel" type="tel" autocomplete="tel" required></label></div>`}
      <p>No hace falta que cuentes aquí nada de tu salud. Lo hablamos en la llamada.</p><p class="av" role="alert"></p><div><button class="bot">Reservar la llamada</button></div></form>`;
    const f = el.firstElementChild;
    f.addEventListener('change', ev => { if (ev.target.name === 'dia') { i = +ev.target.value; f.querySelector('[data-h]').innerHTML = frase ? opH() : `<legend>Hora</legend>${horas()}`; } });
    f.addEventListener('submit', async ev => { ev.preventDefault(); const q = new FormData(f); if (tabla) { const [k, h] = q.get('hueco').split('|'); i = +k; q.set('hora', h); }
      if (C) { const b = f.querySelector('.bot'), av = f.querySelector('.av'); if (b.disabled) return; b.disabled = true; av.textContent = ''; let x = null; try { const r = await rpc('reservar_llamada', { p_nombre: q.get('nombre'), p_telefono: q.get('tel'), p_cuando: exacta(i, q.get('hora')) }); if (!r.ok) x = (await r.json()).message || 'error'; } catch { x = 'red'; } b.disabled = false; if (x) { av.textContent = { ocupada: 'Esa hora se acaba de ocupar. Elige otra.', repetida: 'Ya tienes dos llamadas reservadas con ese teléfono.', espera: 'Ahora mismo hay demasiadas reservas. Prueba dentro de un rato.', fecha: 'Esa hora ya no se puede reservar. Elige otra.' }[x] || (/telefono/.test(x) ? 'Revisa el teléfono.' : 'No se ha podido reservar. Prueba otra vez o escribe por WhatsApp.'); return; } }
      const p = document.createElement('div'); p.className = 'reserva'; p.innerHTML = `<div class="fin" role="status" tabindex="-1"><h3></h3><p></p>${C ? '' : '<p>Esto es una maqueta: no se ha enviado nada.</p>'}</div>`; p.querySelector('h3').textContent = `Hablamos el ${dia(dias[i], 1)} a las ${q.get('hora')}`; p.querySelector('p').textContent = `${q.get('nombre')}, te llamaré al ${q.get('tel')}. Serán unos veinte minutos.`; el.replaceChildren(p); p.firstElementChild.focus(); });
  };
  const todas = () => document.querySelectorAll('[data-reserva]').forEach(monta);
  todas(); estrecho.addEventListener('change', todas);
  /* horas cambiadas desde el panel */
  document.addEventListener('wr-textos', () => { const v = window.WR_TEXTOS.de('horas'), n = v === undefined ? H0 : v.split(',').map(x => x.trim()).filter(Boolean); if (n.join() !== HORAS.join()) { HORAS = n; todas(); } });
  if (C) rpc('horas_ocupadas').then(r => r.json()).then(l => { if (Array.isArray(l) && l.length) { l.forEach(x => ocupadas.add(new Date(x).toISOString())); todas(); } }).catch(() => {});
  const b = document.querySelector('[data-menu]'), n = document.getElementById('nav');
  b?.addEventListener('click', () => { const a = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', a); n.classList.toggle('abierto', a); });
  n?.addEventListener('click', ev => { if (ev.target.closest('a')) { b?.setAttribute('aria-expanded', false); n.classList.remove('abierto'); } });
})();
