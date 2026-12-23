/* Portada, tabla y preguntas de la versión definitiva */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], quieto = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- la tabla: cuatro ejercicios, cinco maneras de hacerlos ---- */
  const FILAS = [['s', 'Sentadilla'], ['p', 'Peso muerto'], ['r', 'Remo'], ['e', 'Empuje']];
  const COL = [
    { g: 'Embarazo', t: 'Antes del parto', que: 'Fuerza, espalda y respiración. El plan cambia a medida que crece la barriga.', pido: 'El visto bueno de tu matrona o de tu ginecóloga.', como: 'Videollamadas y plan en casa.',
      s: ['sentadilla-embarazo', 'Con una silla delante para apoyarte.'], p: ['pesomuerto-embarazo', 'Con la pesa sobre un cajón, para no bajar tanto.'], r: ['remo-embarazo', 'Sentada en la pelota, con una banda suave.'], e: ['empuje-embarazo', 'En la pared, con los pies separados.'] },
    { g: 'Embarazo', t: 'Después del parto', que: 'Abdomen, suelo pélvico y fuerza para volver a coger peso.', pido: 'El visto bueno de tu matrona. Si notas sensación de peso en la vagina o se te escapa la orina, antes te ve una fisioterapeuta.', como: 'Ratos cortos en casa y videollamadas de revisión.',
      s: ['sentadilla-posparto', 'De la silla, soltando el aire al subir.'], p: ['pesomuerto-posparto', 'Sin peso. Es el gesto de coger al bebé.'], r: ['remo-posparto', 'Sentada, con el bebé al lado.'], e: ['empuje-posparto', 'De rodillas y con poco recorrido.'] },
    { g: 'Funcional y personal', t: 'Empiezo de cero', que: 'Los movimientos básicos bien hechos, antes de meter peso.', pido: 'Un cuestionario corto. Si sale algo, te pediré que lo consultes antes con tu médico.', como: 'Videollamada para aprender la técnica y plan en casa.',
      s: ['sentadilla-silla', 'Te sientas y te levantas, sin prisa.'], p: ['pesomuerto-inicio', 'Sin peso, llevando la cadera atrás.'], r: ['remo-pie', 'De pie, con una banda.'], e: ['empuje-pie', 'En la pared.'] },
    { g: 'Funcional y personal', t: 'Ya entreno', que: 'Fuerza y resistencia con pesas rusas, bandas y tu propio peso. Como en el box, pero en casa.', pido: 'Que me cuentes qué levantas ahora y si arrastras alguna lesión.', como: 'Plan por semanas y revisión de técnica por videollamada.',
      s: ['sentadilla-pesa', 'Con la pesa rusa al pecho.'], p: ['pesomuerto-pesa', 'Con la pesa rusa, desde el suelo.'], r: ['remo-pesa', 'Una mano apoyada y la pesa en la otra.'], e: ['empuje-plancha', 'En el suelo, flexiones completas.'] },
    { g: 'Funcional y personal', t: 'Desde una silla', que: 'Toda la sesión se hace en una silla, sea la de la cocina o la de ruedas.', pido: 'Que me digas qué movimientos haces bien y cuáles te cuestan.', como: 'Plan en casa o sesiones en directo.',
      s: ['sentadilla-sentado', 'Estiras una pierna y luego la otra.'], p: ['pesomuerto-sentado', 'Te inclinas y recoges la pesa.'], r: ['remo-silla', 'La misma banda, sin levantarte.'], e: ['empuje-silla', 'Con la banda por detrás del respaldo.'] },
  ];
  let sel = 0;
  const m = $('.matriz');
  m.innerHTML = `<div class="nom" aria-hidden="true"><span>Toca una columna</span>${FILAS.map(f => `<span>${f[1]}</span>`).join('')}</div>` + COL.map((c, i) => { const ini = !i || COL[i - 1].g !== c.g; return `<button class="col${ini ? ' ini' : ''}" style="--c:var(--k${i})" data-i="${i}" aria-pressed="false"><span class="gru">${ini ? c.g : ''}</span><b>${c.t}</b>${FILAS.map(([k, n]) => `<span><em data-n="${n}">${c[k][1]}</em><svg data-fig="${c[k][0]}" data-estilo="silueta" data-pelo="${i < 2 ? 'mono' : ''}" role="img" aria-label="${n}"></svg></span>`).join('')}</button>`; }).join('');
  const cols = $$('.col'), caso = $('#caso'), corto = matchMedia('(max-width:860px)');
  const coloca = () => { if (corto.matches) cols[sel].after(caso); else $('.tabla').append(caso); };
  const elige = i => {
    sel = i; const c = COL[i];
    m.style.setProperty('--cols', `minmax(clamp(150px,13vw,196px),.62fr) ${COL.map((_, k) => (k === i ? 'minmax(0,1.85fr)' : 'minmax(0,1fr)')).join(' ')}`);
    cols.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    document.documentElement.style.setProperty('--mio', `var(--k${i})`);
    caso.hidden = false; coloca(); caso.innerHTML = `<h3>${c.t}</h3><dl><dt>Qué trabajamos</dt><dd>${c.que}</dd></dl><dl><dt>Qué te pido antes</dt><dd>${c.pido}</dd></dl><dl><dt>Cómo entrenamos</dt><dd>${c.como}</dd></dl><p class="m">Si trabajas a turnos, viajas mucho o solo te quedan libres los domingos, <a href="#contacto">cuéntamelo en la llamada</a>. El plan sale de ahí.</p>`;
    lineas();
  };

  /* ---- la escena ---- */
  const HORA = [
    { f: 'brazos-pelota', tripa: 1, pelo: 'mono', x: .02, inc: .42, som: -.5, an: .52, t: 'Embarazada de seis meses, antes de ir a trabajar.' },
    { f: 'empuje-posparto', pelo: 'mono', x: .16, inc: .12, som: -.12, an: .62, dx: -.035, t: 'Tres meses después del parto, con el bebé delante.' },
    { f: 'sentadilla-pesa', x: .5, inc: -.5, som: .45, an: .46, t: 'Con la pesa rusa, al volver del trabajo.' },
  ];
  const esc = $('#esc'), hero = $('.hero'), P = (...a) => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  let W, H, piso, esq, mv, L = { ...HORA[0] }, h = 0, raf;
  const luz = () => {
    const ancho = mv ? W * .2 : W * .105, sep = ancho * .18, x0 = W * (mv ? .3 : .47) + W * .26 * L.x; let s = '';
    for (const k of [0, 1]) { const a = x0 + k * (ancho + sep) + L.inc * piso * .5, b = a + ancho, d = L.inc * piso; s += `<polygon class="t" fill="var(--luz)" points="${P([a, 0], [b, 0], [b - d, piso], [a - d, piso])}"/><polygon class="t" fill="var(--suelol)" points="${P([a - d, piso], [b - d, piso], [b - d - L.inc * 170, H], [a - d - L.inc * 170, H])}"/>`; }
    $('#luz').innerHTML = s;
  };
  /* líneas de pista: salen de los pies y bajan hasta su columna */
  function lineas() {
    const g = $('#lineas'); if (!g) return;
    const r = hero.getBoundingClientRect(), pie = W * (mv ? .4 : .6);
    g.innerHTML = COL.map((_, i) => { const b = cols[i].getBoundingClientRect(), x = mv || b.width > W * .8 ? W * (.1 + .2 * i) : b.left - r.left + b.width / 2, t = pie + (i - 2) * W * (mv ? .035 : .024), a = i === sel ? 2.4 : 1.2, z = i === sel ? 13 : 6; return `<polygon fill="var(--k${i})" points="${P([t - a, piso], [t + a, piso], [x + z, H], [x - z, H])}"/>`; }).join('');
  }
  function monta() {
    W = hero.clientWidth; H = hero.clientHeight; mv = W <= 1000; piso = H * (mv ? .785 : .75); esq = W * (mv ? .86 : .84);
    const fw = mv ? W * .62 : W * .36, fh = mv ? 236 : Math.min(H * .5, 440), fx = mv ? W * .08 : W * .47, fy = piso + (mv ? 40 : 64);
    const pw = mv ? 74 : 124, ph = mv ? 100 : 164, px = mv ? W * .74 : W * .815, py = fy - 6, sw = pw * 1.02, sh = sw * .66, sy = py - ph;
    esc.setAttribute('viewBox', `0 0 ${W} ${H}`);
    esc.innerHTML = `<rect class="t" width="${W}" height="${H}" fill="var(--muro)"/>
      <polygon class="t" fill="var(--suelo)" points="${P([0, piso], [esq, piso], [W, piso + (W - esq) * .34], [W, H], [0, H])}"/><g id="luz"></g><g id="lineas"></g>
      <polygon class="t" fill="var(--canto)" points="${P([esq, 0], [W, 0], [W, piso + (W - esq) * .34], [esq, piso])}"/>
      ${mv ? '' : `<path class="t" fill="var(--cielo)" d="M${W * .895} ${piso + W * .055 * .34}V${H * .37}A${W * .0325} ${W * .036} -4 0 1 ${W * .96} ${H * .355}V${piso + W * .12 * .34}Z"/>`}
      <polygon id="sm" class="t" fill="var(--sombra)" data-x="${px}" data-y="${py}" data-w="${pw}"/>
      <rect x="${px}" y="${sy}" width="${pw}" height="${ph}" fill="#fff"/><polygon class="t" fill="var(--mueble)" points="${P([px + pw, sy], [px + pw + 22, sy - 10], [px + pw + 22, py - 10], [px + pw, py])}"/><polygon fill="#fff" points="${P([px, sy], [px + 22, sy - 10], [px + pw + 22, sy - 10], [px + pw, sy])}"/>
      <g transform="translate(${px + 8} ${sy - 6 - sh})"><rect width="${sw}" height="${sh}" rx="7" fill="#22124a"/><rect x="6" y="6" width="${sw - 12}" height="${sh - 12}" fill="#8ed0f0"/>
        <path d="M${sw * .26} ${sh - 6}q${sw * .02} ${-sh * .3} ${sw * .24} ${-sh * .3}t${sw * .24} ${sh * .3}z" fill="#c92f5f"/><circle cx="${sw * .5}" cy="${sh * .42}" r="${sh * .17}" fill="#22124a"/><path d="M${sw * .4} ${sh * .34}q${-sw * .1} ${sh * .06} ${-sw * .07} ${sh * .26}q${sw * .07} ${-sh * .1} ${sw * .09} ${-sh * .16}z" fill="#22124a"/></g>
      <ellipse id="pie" class="t" fill="var(--sombra)" ry="${mv ? 7 : 12}" cy="${fy + (mv ? 3 : 5)}"/>
      <svg id="persona" x="${fx}" y="${fy - fh}" width="${fw}" height="${fh}" preserveAspectRatio="xMidYMax meet" overflow="visible"></svg>`;
    luz(); lineas(); persona();
  }
  const sombra = () => { const p = $('#persona'), a = +p.getAttribute('height') * L.an; $('#pie').setAttribute('cx', +p.getAttribute('x') + p.getAttribute('width') / 2 + L.som * a * .3); $('#pie').setAttribute('rx', a * .5); const m = $('#sm').dataset, x = +m.x, y = +m.y, w = +m.w, d = L.som * w * 1.5; $('#sm').setAttribute('points', P([x, y], [x + w, y], [x + w + d, y + 34], [x + d, y + 34])); };
  function persona() { const o = HORA[h], v = $('#persona'); v.innerHTML = ''; v.setAttribute('x', W * (mv ? .08 : .47 + (o.dx || 0))); Figura.monta(v, o.f, { estilo: 'silueta', pelo: o.pelo, tripa: o.tripa, bajo: 0, alto: 100 }); sombra(); }
  function pon(n) {
    h = n; document.body.dataset.hora = n; $('#escena').textContent = HORA[n].t;
    $$('.horas button').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    persona(); cancelAnimationFrame(raf);
    const de = { ...L }, a = HORA[n], t0 = performance.now(), dur = quieto.matches ? 1 : 1100;
    const paso = t => { const k = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 4); for (const c of ['x', 'inc', 'som', 'an']) L[c] = de[c] + (a[c] - de[c]) * e; luz(); sombra(); if (k < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
  }
  elige(0); monta(); pon(0);
  m.addEventListener('click', e => { const b = e.target.closest('.col'); if (!b) return; if (corto.matches && b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', false); caso.hidden = true; } else elige(+b.dataset.i); });
  corto.addEventListener('change', coloca);
  $('.horas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pon(+b.dataset.h); });
  const obs = new ResizeObserver(() => { if (hero.clientWidth !== W || hero.clientHeight !== H) monta(); else lineas(); }); obs.observe(hero); cols.forEach(c => obs.observe(c));
  $('.letra').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; document.documentElement.style.setProperty('--zoom', b.dataset.z); $$('.letra button').forEach(x => x.setAttribute('aria-pressed', x === b)); });

  const Q = [['Embarazo y posparto', [['¿Puedo empezar si nunca he hecho deporte?', 'Pregúntaselo a tu matrona. Si te dice que sí, las primeras semanas son muy suaves.'], ['Doy el pecho y duermo poco. ¿Tiene sentido?', 'Sí, si tu matrona lo ve bien. Las sesiones son cortas y contamos con que algunas no saldrán.']]],
    ['Funcional y personal', [['¿Necesito pesas rusas?', 'Para empezar, no. Con tu peso y una mochila cargada hay para semanas. Cuando toque comprar, te digo cuál.'], ['¿Vale si nunca he pisado un gimnasio?', 'Sí. Empezamos sin peso y lo añadimos cuando el movimiento te salga bien.']]],
    ['Para todo el mundo', [['¿Quién puede ver mi ficha?', 'Tú y yo, y la persona que te ayude si entrenas con alguien. Nunca te pediré datos de salud por WhatsApp.'], ['¿Y si un día no puedo?', 'Lo marcas en tu área y movemos la sesión.'], ['¿Hay permanencia?', 'No. Te das de baja desde tu área cuando quieras.']]]];
  $('#faq').innerHTML = Q.map(([g, l]) => `<div><h3>${g}</h3><dl>${l.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl></div>`).join('');
  Figura.todas();
}
