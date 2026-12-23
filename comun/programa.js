/* Programaciones: calendario por meses con lo que se ha mandado a cada cliente, y la semana de cada uno.
   Lo pasado y lo ya hecho solo se mira. Quien lo impide de verdad es la base de datos. */
window.WR_PROGRAMA = ({ N, D, V, A, X, ui, raiz, e, ic, num, tag, cli, marco, cabecera, guarda, pinta, ve, di, DIAS, suma, nDia, lunesDe, fch, diaLargo, nuevaEd, estado, ESF, minutosDe, sitsDe }) => {
  Object.assign(ui, { mes: '', dia: '', progC: '', progL: '', quitaE: '', abre: '', modo: 'cliente', gF: '', gAbre: '', gDuda: '', gC: '' });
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
  const lista = x => `<ol>${x.plan.map(p => `<li><strong>${e((D.ejercicios[p.ej] || { n: 'Ejercicio' }).n)}</strong><b>${p.series} × ${e(p.reps)}</b><small>${como(p)}</small>${p.nota ? `<small>${e(p.nota)}</small>` : ''}</li>`).join('')}</ol>${x.frase ? `<p class="en-f"><strong>Frase final:</strong> ${e(x.frase)}</p>` : ''}`;
  const detalle = x => `<div class="en-d" id="en-${e(x.id)}">${lista(x)}${comoFue(x)}${botones(x)}</div>`;
  const persona = x => { const ab = ui.abre === x.id, c = cli(x.cid); return `<li class="${ab ? 'ab' : ''}"><button class="en-b" data-a="prog-abre" data-id="${e(x.id)}" aria-expanded="${ab}" aria-controls="en-${e(x.id)}"><span><strong>${e(c.nombre)} ${e(c.apellidos)}</strong>${marca(x)}</span><span>${e(x.nombre)}. ${nEj(x)}</span>${ic(ab ? 'sube' : 'baja')}</button>${ab ? detalle(x) : ''}</li>`; };

  /* pestañas: lo que ya tiene fecha y lo que aún no es de nadie */
  const pest = v => { const k = D.guardados.filter(g => !g.usos.length).length; return `<nav class="tabs" aria-label="Programaciones"><a href="#d-programa"${v ? '' : ' aria-current="page"'}>Calendario</a><a href="#d-guardados"${v ? ' aria-current="page"' : ''}>Guardados${k ? `<b>${k}<span class="oculto"> sin asignar</span></b>` : ''}</a></nav>`; };
  V['d-programa'] = () => {
    if (!ui.mes) { ui.mes = ymDe(hoy()); ui.dia = hoy(); }
    const filas = filasDe(ui.mes), l = filas || [], g = rejilla(ui.mes), del = f => l.filter(x => x.fecha === f && cli(x.cid)).sort((a, b) => cli(a.cid).nombre.localeCompare(cli(b.cid).nombre, 'es'));
    const celda = f => { const x = del(f), k = x.length; return `<td class="${ymDe(f) === ui.mes ? '' : 'fuera'}${f === hoy() ? ' hoy' : ''}"><button data-a="dia" data-f="${f}" aria-pressed="${ui.dia === f}" aria-label="${diaLargo(f)}, ${k ? `${k} ${k === 1 ? 'entrenamiento' : 'entrenamientos'}` : 'sin entrenamientos'}"><b>${+f.slice(8)}</b>${x.slice(0, k > 3 ? 2 : 3).map(q => `<span class="q ${q.hecho ? 'si' : f < hoy() ? 'no' : ''}">${e(cli(q.cid).nombre)}</span>`).join('')}${k > 3 ? `<span class="mas">y ${k - 2} más</span>` : ''}${k ? `<i>${k}</i>` : ''}</button></td>`; };
    const sel = ui.dia ? del(ui.dia) : [], t = fch(`${ui.mes}-01`, { month: 'long' }), hechos = sel.filter(x => x.hecho).length;
    return marco('d-programa', `${cabecera('Programaciones', 'Lo que has mandado a cada cliente, día a día', `<button class="bot" data-a="prog-nueva">${ic('mas')}Programar una semana</button>`)}${pest(0)}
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
  A['prog-nueva'] = () => { ui.modo = 'cliente'; ui.progL = lunesDe(ui.dia > hoy() ? ui.dia : hoy()); ve('d-semana'); };
  A['prog-de'] = b => { ui.modo = 'cliente'; ui.progC = b.dataset.id; ui.progL = lunesDe(hoy()); ve('d-semana'); };
  A['prog-sem'] = b => { ui.progL = suma(ui.progL, 7 * +b.dataset.d); ui.quitaE = ''; pinta(`[data-a="prog-sem"][data-d="${b.dataset.d}"]`); };
  A['prog-pon'] = b => { const c = cli(ui.progC); alEditor(c, { uid: '', dias: [b.dataset.f], lunes: ui.progL }); };
  raiz.addEventListener('change', ev => { if (ev.target.id === 'pc') { ui.progC = ev.target.value; ui.quitaE = ''; pinta('#pc'); } });
  const pasaSem = (accion, l) => `<div class="sn"><button type="button" data-a="${accion}" data-d="-1" aria-label="Semana anterior" ${l <= lunesDe(hoy()) ? 'disabled' : ''}>${ic('izq')}</button><span>${rango(l)}</span><button type="button" data-a="${accion}" data-d="1" aria-label="Semana siguiente">${ic('der')}</button></div>`;

  const modos = () => `<div class="ops modos" role="group" aria-label="Para quién es">${[['cliente', 'Para un cliente'], ['guardar', 'Para guardar y usar después']].map(([k, t]) => `<button class="op-b" data-a="prog-modo" data-k="${k}" aria-pressed="${ui.modo === k}">${t}</button>`).join('')}</div>`;
  A['prog-modo'] = b => { ui.modo = b.dataset.k; pinta(`[data-a="prog-modo"][data-k="${ui.modo}"]`); };
  V['d-semana'] = () => {
    if (ui.modo === 'guardar') return marco('d-semana', `<a class="enl vuelve" href="#d-programa">${ic('izq')}Programaciones</a>${cabecera('Preparar entrenamientos', 'Los creas ahora y se los pones a quien quieras más adelante')}${modos()}
      <section class="tipos"><h2>¿Para qué es?</h2><ul>${tipos().map(t => { const k = D.guardados.filter(g => tipoDe(g) === t.k).length; return `<li><button data-a="gua-nuevo" data-t="${e(t.k)}"><strong>${e(t.n)}</strong><span>${t.k === 'otros' ? 'Escribes tú para qué es' : k ? `${k} ${k === 1 ? 'guardado' : 'guardados'}` : 'Ninguno guardado'}</span>${ic('mas')}</button></li>`; }).join('')}</ul></section>
      ${D.guardados.length ? '<p><a class="enl" href="#d-guardados">Ver los que ya tienes guardados</a></p>' : ''}`, 1);
    if (!ui.progL || ui.progL < lunesDe(hoy())) ui.progL = lunesDe(hoy());
    const pueden = D.clientes.filter(c => c.medico.ok === 1).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), c = pueden.find(x => x.id === ui.progC), todas = filasDe(ymDe(ui.progL)), l = (todas || []).filter(x => c && x.cid === c.id);
    return marco('d-semana', `<a class="enl vuelve" href="#d-programa">${ic('izq')}Programaciones</a>${cabecera('Programar una semana', c ? `${num(c.id)} ${tag(c)} <span>${e(c.detalle)}</span>` : 'Elige a quién y pon un entrenamiento en cada día que toque')}${modos()}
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

  /* ---------- entrenamientos guardados: preparados sin que sean de nadie ---------- */
  const tipos = () => [...D.servicios.filter(x => x.activo !== false).map(x => ({ k: x.sit, n: D.situaciones[x.sit] })), { k: 'otros', n: 'Otros' }];
  const tipoDe = g => tipos().some(t => t.k === g.tipo) ? g.tipo : 'otros';
  const nomTipo = g => g.tipo === 'otros' ? g.eti || 'Otros' : D.situaciones[g.tipo] || g.eti || 'Otros';
  const usos = g => g.usos.map(id => cli(id)).filter(Boolean).map(c => c.nombre);

  V['d-guardados'] = () => {
    const l = D.guardados.filter(g => !ui.gF || tipoDe(g) === ui.gF), libres = l.filter(g => !usos(g).length), usados = l.filter(g => usos(g).length), hay = tipos().filter(t => D.guardados.some(g => tipoDe(g) === t.k));
    const uno = g => { const ab = ui.gAbre === g.id, u = usos(g); return `<li class="${ab ? 'ab' : ''}"><button class="en-b" data-a="gua-abre" data-id="${e(g.id)}" aria-expanded="${ab}" aria-controls="gu-${e(g.id)}"><span><strong>${e(g.nombre)}</strong><span class="tag s-${e(g.tipo)}">${e(nomTipo(g))}</span></span><span>${nEj(g)}${u.length ? `. Usado con ${e(u.join(', ').replace(/, ([^,]*)$/, ' y $1'))}` : ''}</span>${ic(ab ? 'sube' : 'baja')}</button>${ab ? `<div class="en-d" id="gu-${e(g.id)}">${lista(g)}${ponerA(g)}${ui.gDuda === g.id ? `<div class="aviso grave seg" role="alert"><div><p><strong>¿Borrar «${e(g.nombre)}»? A quien ya se lo has puesto no se le quita.</strong></p><div class="acc"><button class="bot p" data-a="gua-borra" data-id="${e(g.id)}">Sí, borrar</button><button class="bot s" data-a="gua-duda" data-id="">No</button></div></div></div>` : `<div class="acc"><button class="enl" data-a="gua-edita" data-id="${e(g.id)}">Cambiar</button><button class="enl" data-a="gua-duda" data-id="${e(g.id)}">Borrar</button></div>`}</div>` : ''}</li>`; };
    return marco('d-guardados', `${cabecera('Programaciones', 'Entrenamientos preparados para usarlos cuando quieras', `<button class="bot" data-a="gua-otro">${ic('mas')}Preparar entrenamiento</button>`)}${pest(1)}
      ${D.guardados.length ? `${hay.length > 1 ? `<div class="filtros"><div class="ops" role="group" aria-label="Tipo">${[{ k: '', n: 'Todos' }, ...hay].map(t => `<button class="op-b" data-a="gua-f" data-k="${e(t.k)}" aria-pressed="${ui.gF === t.k}">${e(t.n)}</button>`).join('')}</div></div>` : ''}
      <div class="diap gua">${libres.length ? `<section><h2>Sin asignar todavía</h2><ul>${libres.map(uno).join('')}</ul></section>` : ''}${usados.length ? `<section><h2>Ya usados</h2><ul>${usados.map(uno).join('')}</ul></section>` : ''}</div>` : '<section class="espera"><h2>Todavía no has guardado ninguno</h2><p>Prepara entrenamientos cuando tengas un rato y pónselos a tus clientes cuando te hagan falta.</p></section>'}`, 1);
  };
  const pueden = g => D.clientes.filter(c => c.medico.ok === 1).sort((a, b) => sitsDe(b).includes(g.tipo) - sitsDe(a).includes(g.tipo) || a.nombre.localeCompare(b.nombre, 'es'));
  const ponerA = g => `<div class="poner"><label class="campo" for="gua-c"><span>Ponérselo a</span><select id="gua-c"><option value="">Elige un cliente</option>${pueden(g).map(c => `<option value="${e(c.id)}" ${ui.gC === c.id ? 'selected' : ''}>${e(c.nombre)} ${e(c.apellidos)}</option>`).join('')}</select></label><button class="bot s" data-a="gua-da" data-id="${e(g.id)}" ${pueden(g).length ? '' : 'disabled'}>Elegir días</button></div>`;
  const gua = id => D.guardados.find(g => g.id === id);
  const deGuardado = g => ({ ...copia(g), uid: '', guardado: g.id });
  const alMolde = o => { ui.catBusca = ''; ui.edit = { tipo: 'personal', eti: '', gid: null, plan: [], sesion: '', frase: '', nota: '', dias: [], vuelve: 'd-guardados', ...o }; ve('d-editor'); };
  A['gua-otro'] = () => { ui.modo = 'guardar'; ve('d-semana'); };
  A['gua-nuevo'] = b => alMolde({ tipo: b.dataset.t });
  A['gua-abre'] = b => { ui.gAbre = ui.gAbre === b.dataset.id ? '' : b.dataset.id; ui.gDuda = ''; ui.gC = ''; pinta(`[data-a="gua-abre"][data-id="${b.dataset.id}"]`); };
  A['gua-f'] = b => { ui.gF = b.dataset.k; ui.gAbre = ''; pinta(`[data-a="gua-f"][data-k="${ui.gF}"]`); };
  A['gua-edita'] = b => { const g = gua(b.dataset.id); alMolde({ ...copia(g), tipo: tipoDe(g), eti: g.eti, gid: g.id }); };
  A['gua-duda'] = b => { ui.gDuda = b.dataset.id; pinta(); };
  A['gua-borra'] = b => { const id = b.dataset.id; ui.gDuda = ''; ui.gAbre = ''; if (N) return guarda(() => N.borraGuardado(id), 'Entrenamiento borrado'); D.guardados = D.guardados.filter(g => g.id !== id); di('Entrenamiento borrado'); pinta(); };
  raiz.addEventListener('change', ev => { if (ev.target.id === 'gua-c') ui.gC = ev.target.value; });
  A['gua-da'] = b => { const c = cli(raiz.querySelector('#gua-c').value); if (!c) { di('Elige un cliente', 1); return pinta('#gua-c'); } ui.gC = ''; ui.progC = c.id; ui.progL = lunesDe(hoy()); ui.modo = 'cliente'; alEditor(c, { ...deGuardado(gua(b.dataset.id)), dias: [], lunes: ui.progL, vuelve: 'd-semana' }); };

  /* en el editor de un cliente: traer uno guardado */
  X.trae = c => D.guardados.length ? `<label class="campo ancho trae" for="ed-g"><span>Empezar con uno guardado</span><select id="ed-g"><option value="">Elige uno</option>${tipos().map(t => ({ ...t, l: D.guardados.filter(g => tipoDe(g) === t.k) })).filter(t => t.l.length).sort((a, b) => sitsDe(c).includes(b.k) - sitsDe(c).includes(a.k)).map(t => `<optgroup label="${e(t.n)}">${t.l.map(g => `<option value="${e(g.id)}" ${ui.edit.guardado === g.id ? 'selected' : ''}>${e(g.nombre)}${g.tipo === 'otros' && g.eti ? ` (${e(g.eti)})` : ''}</option>`).join('')}</optgroup>`).join('')}</select><small>Cambia los ejercicios de abajo por los suyos. Luego puedes retocarlo.</small></label>` : '';
  raiz.addEventListener('change', ev => { if (ev.target.id !== 'ed-g') return; const g = gua(ev.target.value); if (g) { Object.assign(ui.edit, deGuardado(g)); di(`Traído: ${g.nombre}`); } else ui.edit.guardado = ''; pinta('#ed-g'); });

  /* en el editor de uno para guardar: para qué es */
  X.paraQue = () => { const E = ui.edit; return `<fieldset><legend>Para qué es</legend><div class="ops">${tipos().map(t => `<button type="button" class="op-b" data-a="ed-tipo" data-k="${e(t.k)}" aria-pressed="${E.tipo === t.k}">${e(t.n)}</button>`).join('')}</div></fieldset>${E.tipo === 'otros' ? `<label class="campo" for="ed-eti"><span>Escribe para qué es</span><input id="ed-eti" maxlength="60" value="${e(E.eti)}" placeholder="Espalda, adolescentes, vacaciones…"></label>` : ''}`; };
  A['ed-tipo'] = b => { ui.edit.tipo = b.dataset.k; pinta(ui.edit.tipo === 'otros' ? '#ed-eti' : `[data-a="ed-tipo"][data-k="${ui.edit.tipo}"]`); };
  X.guardaMolde = () => {
    const E = ui.edit, g = { tipo: E.tipo, eti: E.tipo === 'otros' ? E.eti.trim() : '', nombre: E.sesion.trim().slice(0, 80), plan: E.plan, frase: E.frase.trim().slice(0, 240), minutos: minutosDe(E.plan) };
    if (!g.nombre) { di('Ponle un nombre a la sesión', 1); return pinta('#ed-n'); } if (E.tipo === 'otros' && !g.eti) { di('Escribe para qué es', 1); return pinta('#ed-eti'); }
    if (N) return guarda(async () => { await N.guarda(E.gid, g); ui.edit = null; ui.gF = ''; }, 'Entrenamiento guardado', 'd-guardados');
    if (E.gid) Object.assign(gua(E.gid), g); else D.guardados.push({ ...g, id: `g${Date.now()}`, usos: [] }); ui.edit = null; ui.gF = ''; di('Entrenamiento guardado'); ve('d-guardados');
  };
};
