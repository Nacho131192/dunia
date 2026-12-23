/* Programaciones: calendario por meses con lo que se ha mandado a cada cliente, y la semana de cada uno.
   Lo pasado y lo ya hecho solo se mira. Quien lo impide de verdad es la base de datos. */
window.WR_PROGRAMA = ({ N, D, V, A, X, ui, raiz, e, ic, num, tag, cli, marco, cabecera, guarda, pinta, ve, di, DIAS, suma, nDia, lunesDe, fch, diaLargo, nuevaEd, estado, ESF }) => {
  Object.assign(ui, { mes: '', dia: '', progC: '', progL: '', quitaE: '', abre: '' });
  const hoy = () => D.hoy.iso, ymDe = f => f.slice(0, 7), semana = l => DIAS.map((_, i) => suma(l, i));
  const mesMas = (ym, n) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
  const rejilla = ym => { const a = lunesDe(`${ym}-01`), z = suma(lunesDe(suma(`${mesMas(ym, 1)}-01`, -1)), 6), l = []; for (let f = a; f <= z; f = suma(f, 1)) l.push(f); return l; };
  const rango = l => { const z = suma(l, 6); return `Del ${ymDe(l) === ymDe(z) ? +l.slice(8) : fch(l, { day: 'numeric', month: 'long' })} al ${fch(z, { day: 'numeric', month: 'long' })}`; };
  const nEj = x => `${x.plan.length} ${x.plan.length === 1 ? 'ejercicio' : 'ejercicios'}, ${x.minutos} minutos`;

  /* Sin base de datos: repite la semana de ejemplo en las anteriores */
  const mesDemo = ym => {
    const l = lunesDe(hoy()), g = rejilla(ym), filas = [];
    for (const c of D.clientes) for (const x of c.semana) for (const f of g) {
      if (f >= l && f <= suma(l, 6) ? f === x.fecha : f < l && nDia(f) === nDia(x.fecha) && x.id.startsWith(c.id)) filas.push({ ...x, id: f === x.fecha ? x.id : `${x.id}-${f}`, fecha: f, cid: c.id, hecho: f < l || x.hecho });
    }
    return { ym, filas };
  };
  /* Pide un mes si no está. Mientras llega, el calendario sale vacío */
  let pidiendo = '';
  const filasDe = ym => {
    if (D.mes && D.mes.ym === ym) return D.mes.filas;
    if (!N) { D.mes = mesDemo(ym); return D.mes.filas; }
    if (pidiendo !== ym) {
      const g = rejilla(ym); pidiendo = ym;
      N.mes(ym, g[0], g.at(-1)).catch(x => { D.mes = { ym, filas: [] }; di(x.message, 1); }).then(() => { pidiendo = ''; pinta(); });
    }
    return null;
  };

  /* ---------- calendario ---------- */
  const botones = x => {
    if (ui.quitaE === x.id) return `<div class="aviso grave seg" role="alert"><div><p><strong>¿Quitar «${e(x.nombre)}» del ${e(fch(x.fecha, { weekday: 'long', day: 'numeric' }))}?</strong></p><div class="acc"><button class="bot p" data-a="prog-quita" data-id="${e(x.id)}">Sí, quitar</button><button class="bot s" data-a="prog-duda" data-id="">No</button></div></div></div>`;
    return `<div class="acc">${x.fecha >= hoy() && !x.hecho ? `<button class="enl" data-a="prog-edita" data-id="${e(x.id)}">Ajustar</button><button class="enl" data-a="prog-duda" data-id="${e(x.id)}">Quitar</button>` : `<button class="enl" data-a="prog-otra" data-id="${e(x.id)}">Usar otra vez</button>`}${location.hash === '#d-programa' ? `<a class="enl" href="#d-cliente" data-a="abre" data-id="${e(x.cid)}">Ver ficha</a>` : ''}</div>`;
  };
  const marca = x => { const t = estado(x); return `<span class="est ${{ Hecho: 'si', 'Sin hacer': 'no' }[t] || ''}">${t === 'Hecho' ? ic('ok') : ''}${t}</span>`; };
  /* cada persona del día se despliega con su entrenamiento. Solo una abierta a la vez */
  const comoFue = x => { const r = x.hecho && cli(x.cid).informes.findLast(y => y.fecha === x.fecha); return r ? `<div class="en-r"><h4>Cómo le fue</h4><p>Esfuerzo ${r.e}, ${ESF[r.e]}. ${r.m ? `Molestia ${r.m} en ${e((r.z || 'zona sin indicar').toLowerCase())}${r.en ? `, con «${e(r.en)}»` : ''}` : 'Sin molestias'}</p>${r.n ? `<blockquote>${e(r.n)}</blockquote>` : ''}</div>` : ''; };
  /* «Con pesa rusa» sobra si el material ya dice «Pesa rusa de 16 kg» */
  const como = p => { const m = p.mat && p.mat !== 'Sin material' ? p.mat : '', sobra = { pesa: /pesa/i, cajon: /caj/i }[p.base]; return [sobra && sobra.test(m) ? '' : D.bases[p.base], m, p.des ? `descanso ${p.des} s` : ''].filter(Boolean).map(e).join(' · '); };
  const detalle = x => `<div class="en-d" id="en-${e(x.id)}"><ol>${x.plan.map(p => `<li><strong>${e((D.ejercicios[p.ej] || { n: 'Ejercicio' }).n)}</strong><b>${p.series} × ${e(p.reps)}</b><small>${como(p)}</small>${p.nota ? `<small>${e(p.nota)}</small>` : ''}</li>`).join('')}</ol>
      ${x.frase ? `<p class="en-f"><strong>Frase final:</strong> ${e(x.frase)}</p>` : ''}${comoFue(x)}${botones(x)}</div>`;
  const persona = x => { const ab = ui.abre === x.id, c = cli(x.cid); return `<li class="${ab ? 'ab' : ''}"><button class="en-b" data-a="prog-abre" data-id="${e(x.id)}" aria-expanded="${ab}" aria-controls="en-${e(x.id)}"><span><strong>${e(c.nombre)} ${e(c.apellidos)}</strong>${marca(x)}</span><span>${e(x.nombre)}. ${nEj(x)}</span>${ic(ab ? 'sube' : 'baja')}</button>${ab ? detalle(x) : ''}</li>`; };

  V['d-programa'] = () => {
    if (!ui.mes) { ui.mes = ymDe(hoy()); ui.dia = hoy(); }
    const filas = filasDe(ui.mes), l = filas || [], g = rejilla(ui.mes), del = f => l.filter(x => x.fecha === f && cli(x.cid)).sort((a, b) => cli(a.cid).nombre.localeCompare(cli(b.cid).nombre, 'es'));
    const celda = f => { const x = del(f), k = x.length; return `<td class="${ymDe(f) === ui.mes ? '' : 'fuera'}${f === hoy() ? ' hoy' : ''}"><button data-a="dia" data-f="${f}" aria-pressed="${ui.dia === f}" aria-label="${diaLargo(f)}, ${k ? `${k} ${k === 1 ? 'entrenamiento' : 'entrenamientos'}` : 'sin entrenamientos'}"><b>${+f.slice(8)}</b>${x.slice(0, k > 3 ? 2 : 3).map(q => `<span class="q ${q.hecho ? 'si' : f < hoy() ? 'no' : ''}">${e(cli(q.cid).nombre)}</span>`).join('')}${k > 3 ? `<span class="mas">y ${k - 2} más</span>` : ''}${k ? `<i>${k}</i>` : ''}</button></td>`; };
    const sel = ui.dia ? del(ui.dia) : [], t = fch(`${ui.mes}-01`, { month: 'long' }), hechos = sel.filter(x => x.hecho).length;
    return marco('d-programa', `${cabecera('Programaciones', 'Lo que has mandado a cada cliente, día a día', `<button class="bot" data-a="prog-nueva">${ic('mas')}Programar una semana</button>`)}
      <div class="prog"><section class="cal" aria-label="Calendario"${filas ? '' : ' aria-busy="true"'}>
        <header><h2 aria-live="polite">${t[0].toUpperCase() + t.slice(1)} de ${ui.mes.slice(0, 4)}</h2>${ui.mes === ymDe(hoy()) ? '' : '<button class="enl" data-a="mes" data-d="0">Volver a hoy</button>'}<div><button data-a="mes" data-d="-1" aria-label="Mes anterior">${ic('izq')}</button><button data-a="mes" data-d="1" aria-label="Mes siguiente">${ic('der')}</button></div></header>
        <table><thead><tr>${DIAS.map(d => `<th scope="col"><abbr title="${d}">${d.slice(0, 3)}</abbr></th>`).join('')}</tr></thead><tbody>${Array.from({ length: g.length / 7 }, (_, i) => `<tr>${g.slice(i * 7, i * 7 + 7).map(celda).join('')}</tr>`).join('')}</tbody></table></section>
      <section class="diap" aria-live="polite">${!ui.dia ? '<p class="vacio">Pulsa un día para ver sus entrenamientos.</p>' : `<h2>${diaLargo(ui.dia)}</h2>${sel.length ? `<p class="res">${sel.length} ${sel.length === 1 ? 'entrenamiento' : 'entrenamientos'}${ui.dia <= hoy() ? `, ${hechos} ${hechos === 1 ? 'hecho' : 'hechos'}` : ''}</p><ul>${sel.map(persona).join('')}</ul>` : `<p class="vacio">${filas ? 'No hay ningún entrenamiento este día.' : 'Cargando…'}</p>`}${ui.dia >= hoy() ? `<button class="bot s" data-a="prog-nueva">Programar esta semana</button>` : ''}`}</section></div>`, 1);
  };
  A.mes = b => { const d = +b.dataset.d; ui.mes = d ? mesMas(ui.mes, d) : ymDe(hoy()); ui.dia = ui.mes === ymDe(hoy()) ? hoy() : ''; ui.quitaE = ''; pinta(d ? `[data-a=mes][data-d="${d}"]` : ''); };
  A.dia = b => { ui.dia = b.dataset.f; ui.mes = ymDe(ui.dia); ui.quitaE = ''; pinta(`[data-a=dia][data-f="${ui.dia}"]`); const p = raiz.querySelector('.diap'); if (p.getBoundingClientRect().top > innerHeight - 160) p.scrollIntoView({ block: 'center' }); };
  A['prog-abre'] = b => { ui.abre = ui.abre === b.dataset.id ? '' : b.dataset.id; ui.quitaE = ''; pinta(`[data-a="prog-abre"][data-id="${b.dataset.id}"]`); };
  A['prog-duda'] = b => { ui.quitaE = b.dataset.id; pinta(); };
  const fila = id => D.mes.filas.find(x => x.id === id);
  A['prog-quita'] = b => { const x = fila(b.dataset.id); ui.quitaE = ''; if (N) return guarda(() => N.quitaEntreno(x.id), 'Entrenamiento quitado'); const c = cli(x.cid); c.semana = c.semana.filter(y => y.id !== x.id); D.mes = null; di('Entrenamiento quitado'); pinta(); };
  const alEditor = (c, o) => { ui.ver = c.id; ui.catBusca = ''; ui.edit = nuevaEd(c, { vuelve: location.hash.slice(1), ...o }); ve('d-editor'); };
  const copia = x => ({ plan: x.plan.map(p => ({ ...p })), sesion: x.nombre, frase: x.frase || '' });
  A['prog-edita'] = b => { const x = fila(b.dataset.id); alEditor(cli(x.cid), { ...copia(x), uid: x.uid, dias: [x.fecha], lunes: lunesDe(x.fecha) }); };
  A['prog-otra'] = b => { const x = fila(b.dataset.id); alEditor(cli(x.cid), { ...copia(x), uid: '', dias: [], lunes: lunesDe(hoy()) }); };

  /* ---------- la semana de un cliente ---------- */
  A['prog-nueva'] = () => { ui.progL = lunesDe(ui.dia > hoy() ? ui.dia : hoy()); ve('d-semana'); };
  A['prog-de'] = b => { ui.progC = b.dataset.id; ui.progL = lunesDe(hoy()); ve('d-semana'); };
  A['prog-sem'] = b => { ui.progL = suma(ui.progL, 7 * +b.dataset.d); ui.quitaE = ''; pinta(`[data-a="prog-sem"][data-d="${b.dataset.d}"]`); };
  A['prog-pon'] = b => { const c = cli(ui.progC); alEditor(c, { uid: '', dias: [b.dataset.f], lunes: ui.progL }); };
  raiz.addEventListener('change', ev => { if (ev.target.id === 'pc') { ui.progC = ev.target.value; ui.quitaE = ''; pinta('#pc'); } });
  const pasaSem = (accion, l) => `<div class="sn"><button type="button" data-a="${accion}" data-d="-1" aria-label="Semana anterior" ${l <= lunesDe(hoy()) ? 'disabled' : ''}>${ic('izq')}</button><span>${rango(l)}</span><button type="button" data-a="${accion}" data-d="1" aria-label="Semana siguiente">${ic('der')}</button></div>`;

  V['d-semana'] = () => {
    if (!ui.progL || ui.progL < lunesDe(hoy())) ui.progL = lunesDe(hoy());
    const pueden = D.clientes.filter(c => c.medico.ok === 1).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), c = pueden.find(x => x.id === ui.progC), todas = filasDe(ymDe(ui.progL)), l = (todas || []).filter(x => c && x.cid === c.id);
    return marco('d-semana', `<a class="enl vuelve" href="#d-programa">${ic('izq')}Programaciones</a>${cabecera('Programar una semana', c ? `${num(c.id)} ${tag(c)} <span>${e(c.detalle)}</span>` : 'Elige a quién y pon un entrenamiento en cada día que toque')}
      <div class="psem"><label class="campo" for="pc"><span>Cliente</span><select id="pc"><option value="">Elige un cliente</option>${pueden.map(x => `<option value="${e(x.id)}" ${c === x ? 'selected' : ''}>${e(x.nombre)} ${e(x.apellidos)}</option>`).join('')}</select></label>${pasaSem('prog-sem', ui.progL)}</div>
      ${pueden.length < D.clientes.length ? '<p class="nota pri">Solo salen los clientes con la ficha revisada.</p>' : ''}
      ${c ? `<ol class="pdias"${todas ? '' : ' aria-busy="true"'}>${semana(ui.progL).map(f => { const x = l.find(y => y.fecha === f), pasado = f < hoy(); return `<li class="${f === hoy() ? 'es-hoy' : ''}${pasado ? ' pasado' : ''}"><h3>${diaLargo(f)}</h3>${x ? `<div><div class="en-t"><strong>${e(x.nombre)}</strong>${marca(x)}</div><p>${nEj(x)}</p><p class="ej">${x.plan.map(p => e((D.ejercicios[p.ej] || { n: 'Ejercicio' }).n)).join(', ')}</p>${botones(x)}</div>` : `<div class="desc">${pasado ? 'Sin entrenamiento' : `<span>Descanso</span><button class="bot s" data-a="prog-pon" data-f="${f}">Poner entrenamiento</button>`}</div>`}</li>`; }).join('')}</ol>
      ${c.cuenta.length ? `<section class="cuenta-c"><h2>${ic('ojo')}No olvidar</h2><ul>${c.cuenta.map(x => `<li>${e(x)}</li>`).join('')}</ul></section>` : ''}` : ''}`, 1);
  };

  /* ---------- días dentro del editor de la sesión ---------- */
  X.dias = c => {
    const E = ui.edit, l = (filasDe(ymDe(E.lunes)) || []).filter(x => x.cid === c.id), choca = l.filter(x => E.dias.includes(x.fecha) && x.uid !== E.uid && !x.hecho);
    return `<fieldset class="ed-dias"><legend>Qué días</legend>${pasaSem('ed-sem', E.lunes)}<div class="ops">${semana(E.lunes).map((f, i) => { const x = l.find(y => y.fecha === f), no = f < hoy() || (x && x.hecho); return `<button type="button" class="op-b" data-a="ed-dia" data-f="${f}" aria-pressed="${E.dias.includes(f)}" aria-label="${diaLargo(f)}" ${no ? 'disabled' : ''}><small>${DIAS[i].slice(0, 3)}</small>${+f.slice(8)}</button>`; }).join('')}</div>${choca.length ? `<p class="aviso">${ic('ojo')}<span>${choca.map(x => `El ${DIAS[nDia(x.fecha) - 1]} ya tiene «${e(x.nombre)}»`).join('. ')}. Se cambiará por esta sesión.</span></p>` : ''}</fieldset>`;
  };
  A['ed-sem'] = b => { ui.edit.lunes = suma(ui.edit.lunes, 7 * +b.dataset.d); ui.edit.dias = []; pinta(`[data-a="ed-sem"][data-d="${b.dataset.d}"]`); };
  A['ed-dia'] = b => { const E = ui.edit, f = b.dataset.f; E.dias = E.dias.includes(f) ? E.dias.filter(x => x !== f) : [...E.dias, f].sort(); pinta(`[data-a="ed-dia"][data-f="${f}"]`); };
};
