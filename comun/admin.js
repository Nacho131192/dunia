/* Panel de administración. Se suma al panel de la entrenadora: resumen, web, cuentas, actividad,
   catálogo de ejercicios y edición de cualquier ficha. Lo que se puede hacer lo decide la base de datos, no este archivo. */
window.WR_ADMIN = ({ N, D, V, A, F, X, ui, raiz, sitsDe, leeNc, e, ic, fig, num, cli, marco, cabecera, campo, opcion, guarda, pinta, ve, di, eligeArchivo, WEB }) => {
  const M = N.admin, d = M.datos;
  const PAPEL = { cliente: 'Cliente', entrenadora: 'Entrenadora', admin: 'Administración' };
  Object.assign(ui, { seg: '', cta: '', clv: null, webS: 0, webB: {}, webH: null, regF: '', ejE: null });

  /* Lo que no se puede deshacer se pregunta dos veces */
  const seguro = (clave, texto, aviso, si, attrs, tipo = 'enl') => ui.seg === clave
    ? `<div class="aviso grave seg" role="alert"><div><p><strong>${aviso}</strong></p><div class="acc"><button class="bot p" data-a="${si}" ${attrs}>Sí, borrar</button><button class="bot s" data-a="seg" data-k="">No</button></div></div></div>`
    : `<button class="${tipo}" data-a="seg" data-k="${e(clave)}">${texto}</button>`;
  A.seg = b => { ui.seg = b.dataset.k; pinta(); };
  addEventListener('hashchange', () => { ui.seg = ''; ui.clv = null; });

  /* ---------- resumen ---------- */
  const QUE = { clientes: 'una ficha', fichas: 'los datos de contacto', planes: 'un entrenamiento', programa: 'un día del calendario', guardados: 'un entrenamiento guardado', informes: 'un informe', mensajes: 'un mensaje', codigos: 'un código', citas: 'una sesión en directo', servicios: 'un servicio', llamadas: 'una llamada', web: 'un texto de la web', ejercicios: 'un ejercicio', perfiles: 'el papel de una cuenta', cuenta: 'una cuenta' };
  const CAMPO = { estado: 'estado', salud_texto: 'visto bueno', notas: 'notas', nombre: 'nombre', apellidos: 'apellidos', detalle: 'circunstancias', modo: 'forma de trabajar', servicios: 'servicios', lleva: 'quién lleva la cuenta', en_silla: 'silla de ruedas', nacimiento: 'nacimiento', telefono: 'teléfono', municipio: 'municipio', emergencia: 'contacto de emergencia', material: 'material', otros: 'otros datos', informe_ruta: 'archivo del informe', dias: 'días', fecha: 'fecha', plan_id: 'entrenamiento', creado: '' };
  const ENVIA = { informes: 1, mensajes: 1, planes: 1 };
  function frase(r) {
    if (r.accion === 'CLAVE') return 'Puso una contraseña nueva';
    if (r.accion === 'CORREO') return 'Cambió el correo de una cuenta';
    if (r.accion === 'BLOQUEO') return 'Bloqueó una cuenta';
    if (r.accion === 'DESBLOQUEO') return 'Desbloqueó una cuenta';
    if (r.accion === 'BORRADO') return 'Borró una cuenta y todos sus datos';
    if (r.accion === 'BAJA') return 'Se dio de baja y se borraron sus datos';
    if (r.rol === 'sistema' && r.tabla === 'clientes') return r.accion === 'INSERT' ? 'Alta terminada con un código' : r.accion === 'DELETE' ? 'Ficha borrada' : 'Cambio en una ficha';
    if (r.tabla === 'web') return r.accion === 'DELETE' ? 'Volvió al texto original en la web' : 'Cambió la web';
    return `${r.accion === 'INSERT' ? (ENVIA[r.tabla] ? 'Envió' : 'Creó') : r.accion === 'DELETE' ? 'Borró' : 'Cambió'} ${QUE[r.tabla] || r.tabla}`;
  }
  const detalle = r => r.accion === 'UPDATE' && /^(clientes|fichas|planes)$/.test(r.tabla) ? r.detalle.split(',').filter(k => k !== 'servicio').map(k => CAMPO[k] || k).join(', ') : r.tabla === 'web' ? etiqueta(r.detalle) : r.tabla === 'perfiles' ? r.detalle.replace(/(admin|entrenadora)$/, x => PAPEL[x].toLowerCase()) : /^(ejercicios|servicios|cuenta)$/.test(r.tabla) ? r.detalle : '';
  const movs = l => { if (WEB && !ui.webH && !ui.webP && l.some(r => r.tabla === 'web')) { ui.webP = 1; leeWeb().then(() => pinta()).catch(() => {}); } return lista(l); };
  const lista = l => l.length ? `<ol class="movs">${l.map(r => { const t = detalle(r); return `<li><time>${e(r.cuando)}</time><div><strong>${e(r.nombre)}</strong><p>${e(frase(r))}${t ? `: ${e(t)}` : ''}</p></div>${r.numero ? (cli(r.numero) ? `<a href="#d-cliente" data-a="abre" data-id="${e(r.numero)}">N.º ${e(r.numero)}</a>` : num(r.numero)) : '<span></span>'}</li>`; }).join('')}</ol>` : '<p class="vacio">Todavía no hay nada apuntado.</p>';

  function pendiente() {
    const w = d.web, l = [], ej = D.clientes.filter(c => c.ejemplo).length, jefas = d.cuentas.filter(c => c.rol === 'entrenadora'), falta = [];
    if (D.avisos.length) l.push([`${D.avisos.length} ${D.avisos.length === 1 ? 'aviso' : 'avisos'} de clientes sin atender`, 'Informes, altas y fichas que esperan respuesta', '#d-hoy', 'Ver']);
    if (D.sinLeer.length) l.push([`${D.sinLeer.length} ${D.sinLeer.length === 1 ? 'conversación' : 'conversaciones'} sin leer`, 'Mensajes de clientes que nadie ha contestado', '#d-mensajes', 'Ver']);
    if (!jefas.length) { const k = D.codigos.find(x => x.tipo === 'entrenadora' && x.e === 'Sin usar'); l.push(['Dunia todavía no tiene cuenta', k ? `Su código está sin usar y caduca el ${k.caduca}` : 'Créale un código de entrenadora', '#d-codigos', 'Ver códigos']); }
    if (!w['precio.plan'] || !w['precio.directo']) falta.push('los precios');
    if (!w.tel) falta.push('el teléfono');
    if (!w.foto) falta.push('la foto de Dunia');
    if (![1, 2, 3, 4].every(i => w[`tit.${i}d`] !== undefined)) falta.push('los datos de sus títulos');
    if (WEB && falta.length) l.push(['A la web le faltan datos', `Quedan por poner ${falta.join(', ').replace(/, ([^,]*)$/, ' y $1')}`, '#a-web', 'Completar']);
    if (d.abierto) l.push(['El registro abierto de Supabase sigue encendido', 'Apaga «Allow new users to sign up». Sin código nadie ve nada, pero es mejor cerrarlo', `https://supabase.com/dashboard/project/${new URL(window.WR_NUBE.url).hostname.split('.')[0]}/auth/providers`, 'Abrir ajustes']);
    if (ej) l.push([`${ej} clientes son inventados`, 'Quítalos antes de trabajar con personas reales', '#d-clientes', 'Ver clientes']);
    l.push(['Faltan los textos legales', 'Aviso legal, privacidad y cookies. Los tiene que redactar un abogado antes de meter datos de salud', '', '']);
    return l;
  }
  const llamadas = () => { const l = d.llamadas.slice(0, 12), ES = { pendiente: 'Pendiente', hecha: 'Hecha', anulada: 'Anulada' };
    return l.length ? `<ol class="llam">${l.map(x => `<li><div><strong>${e(x.nombre)}</strong><p>${e(x.cuando)}. ${ES[x.estado]}</p><a href="tel:${e(x.tel.replace(/[^0-9+]/g, ''))}">${e(x.tel)}</a></div>${seguro(`ll-${x.id}`, 'Borrar', '¿Borrar esta llamada?', 'borra-linea', `data-t="llamadas" data-id="${e(x.id)}"`)}</li>`).join('')}</ol>` : '<p class="vacio">Nadie ha reservado todavía.</p>'; };

  V['a-inicio'] = () => { const c = D.clientes, act = c.filter(x => x.medico.ok === 1).length;
    return marco('a-inicio', `${cabecera(`Hola, ${e(N.estado.nombre)}`, D.hoy.dia)}
      <div class="dos"><div class="pila"><section><h2>Por hacer</h2><ul class="porh">${pendiente().map(([t, s, h, b]) => `<li><div><strong>${e(t)}</strong><p>${e(s)}</p></div>${h ? `<a class="bot s" href="${e(h)}"${h[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${b}</a>` : ''}</li>`).join('')}</ul></section>
      <section><h2>Últimos movimientos</h2>${movs(d.registro.slice(0, 6))}<p class="nota pri"><a href="#a-registro">Ver toda la actividad</a></p></section></div>
      <aside><section><h2>En cifras</h2><dl class="cifras">${[['Clientes con la ficha revisada', `${act} de ${c.length}`], ['Informes en siete días', d.cifras.informes], ['Mensajes en siete días', d.cifras.mensajes], ['Cuentas creadas', d.cuentas.length], ['Códigos sin usar', D.codigos.filter(k => k.e === 'Sin usar').length]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
      ${WEB || d.llamadas.length ? `<section><h2>Llamadas desde la web</h2>${llamadas()}</section>` : ''}
      <section><h2>Copia de todo</h2><p>Descarga la base de datos entera en un archivo. Lleva datos de salud: guárdalo en un sitio seguro. Los informes médicos subidos no van dentro.</p><p class="arr"><button class="bot s" data-a="copia-todo">${ic('archivo')}Descargar copia</button></p></section></aside></div>`, 1); };
  A['copia-todo'] = () => guarda(async () => { const u = URL.createObjectURL(new Blob([JSON.stringify(await M.copia(), null, 2)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `womray-copia-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'Copia descargada');

  /* ---------- actividad ---------- */
  V['a-registro'] = () => { const l = d.registro.filter(r => !ui.regF || (ui.regF === 'cliente' ? /cliente|sistema/.test(r.rol) : r.rol === ui.regF));
    return marco('a-registro', `${cabecera('Actividad', 'Quién ha cambiado qué. Se guarda un año y nadie puede editarlo.')}
      <div class="filtros"><div class="ops" role="group" aria-label="De quién">${[['', 'Todo'], ['admin', 'Administración'], ['entrenadora', 'Entrenadora'], ['cliente', 'Clientes']].map(([k, t]) => `<button class="op-b" data-a="regf" data-k="${k}" aria-pressed="${ui.regF === k}">${t}</button>`).join('')}</div></div>${movs(l)}`, 1); };
  A.regf = b => { ui.regF = b.dataset.k; pinta(`[data-a=regf][data-k="${b.dataset.k}"]`); };

  /* ---------- cuentas ---------- */
  const clave = () => { const L = 'abcdefghjkmnpqrstuvwxyz23456789', r = [...crypto.getRandomValues(new Uint32Array(12))].map(x => L[x % L.length]).join(''); return r.match(/.{4}/g).join('-'); };
  V['a-cuentas'] = () => marco('a-cuentas', `${cabecera('Cuentas', `${d.cuentas.length} en total`, '<a class="bot" href="#d-codigos">' + ic('mas') + 'Dar un código</a>')}
    <ul class="ctas">${d.cuentas.map(c => { const ab = ui.cta === c.id;
      return `<li class="${ab ? 'ab' : ''}"><div class="c-l"><div><strong>${e(c.nombre || 'Sin ficha')}${c.yo ? ' (tú)' : ''}</strong><p>${e(c.correo)}</p></div><div><span>${PAPEL[c.rol] || 'Sin papel'}${c.numero ? `, N.º ${e(c.numero)}` : ''}</span><p>${c.bloqueado ? '<b class="mal">Bloqueada</b>' : `Entró: ${e(c.entro)}`}</p></div>${c.yo ? '<a class="bot s" href="#d-cuenta">Mi contraseña</a>' : `<button class="bot s" data-a="cta" data-id="${c.id}" aria-expanded="${ab}">${ab ? 'Cerrar' : 'Gestionar'}</button>`}</div>${ab ? gestion(c) : ''}</li>`; }).join('')}</ul>`, 1);
  const gestion = c => `<div class="gest">
    ${c.rol === 'cliente' ? `<section><h3>Ficha</h3><p>Cuenta creada el ${e(c.creada)}.</p><a class="bot s" href="#d-cliente" data-a="abre" data-id="${e(c.numero)}">Abrir su ficha</a></section>` : `<section><h3>Papel</h3><p>Con «Administración» puede hacer lo mismo que tú.</p><div class="ops">${['entrenadora', 'admin'].map(r => `<button class="op-b" data-a="papel" data-id="${c.id}" data-r="${r}" aria-pressed="${c.rol === r}">${PAPEL[r]}</button>`).join('')}</div></section>`}
    <section><h3>Contraseña</h3>${ui.clv && ui.clv.id === c.id ? `<p>Pásasela en privado. Al cerrar esta pantalla no se vuelve a ver.</p><p class="clv"><code>${ui.clv.k}</code></p><button class="bot s" data-a="copia" data-t="${ui.clv.k}">${ic('copia')}Copiar</button>` : `<p>Si la ha olvidado, ponle una nueva. Se cerrará su sesión en todos sus aparatos.</p><button class="bot s" data-a="clv" data-id="${c.id}">Poner una nueva</button>`}</section>
    <section><h3>Correo</h3><form data-f="correo" data-id="${c.id}" class="fnotas">${campo('co-n', 'Correo con el que entra', { tipo: 'email', v: c.correo, auto: 'off' })}<button class="bot s">Cambiar correo</button></form></section>
    <section><h3>Acceso</h3><p>${c.bloqueado ? 'Ahora mismo no puede entrar.' : 'Si la bloqueas, deja de poder entrar, pero no se borra nada.'}</p><div class="acc"><button class="bot s" data-a="bloq" data-id="${c.id}" data-r="${c.bloqueado ? 'desbloquear' : 'bloquear'}">${c.bloqueado ? 'Desbloquear' : 'Bloquear'}</button></div>${seguro(`cta-${c.id}`, 'Borrar la cuenta', `Se borrará la cuenta de ${e(c.nombre || c.correo)}${c.rol === 'cliente' ? ' con su ficha, sus planes, sus informes y sus mensajes' : ''}. No se puede deshacer.`, 'borra-cta', `data-id="${c.id}"`)}</section></div>`;
  A.cta = b => { ui.cta = ui.cta === b.dataset.id ? '' : b.dataset.id; ui.clv = null; ui.seg = ''; pinta(`[data-a=cta][data-id="${b.dataset.id}"]`); };
  A.papel = b => { const c = d.cuentas.find(x => x.id === b.dataset.id); if (c.rol === b.dataset.r) return; guarda(() => M.rol(c.id, b.dataset.r), `${c.nombre}: ${PAPEL[b.dataset.r].toLowerCase()}`); };
  A.clv = b => { const k = clave(); guarda(async () => { await M.cuenta('clave', b.dataset.id, { clave: k }); ui.clv = { id: b.dataset.id, k }; }, 'Contraseña cambiada'); };
  A.bloq = b => guarda(() => M.cuenta(b.dataset.r, b.dataset.id), b.dataset.r === 'bloquear' ? 'Cuenta bloqueada' : 'Cuenta desbloqueada');
  A['borra-cta'] = b => guarda(async () => { await M.cuenta('borrar', b.dataset.id, { confirmo: true }); ui.seg = ''; ui.cta = ''; }, 'Cuenta borrada');
  F.correo = (q, f) => guarda(() => M.cuenta('correo', f.dataset.id, { correo: q.get('co-n') }), 'Correo cambiado');

  /* ---------- fichas ---------- */
  const fecha = x => x ? new Date(x).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }) : 'No';
  X.quitar = (t, id) => seguro(`${t}-${id}`, 'Borrar', `¿Borrar este ${t === 'planes' ? 'plan' : t.slice(0, -1)}?`, 'borra-linea', `data-t="${t}" data-id="${e(id)}"`);
  A['borra-linea'] = b => guarda(async () => { await M.quita(b.dataset.t, b.dataset.id); ui.seg = ''; }, 'Borrado');
  X.planes = c => c.planes.length ? `<section class="citas"><h2>Todos sus planes</h2><ul class="hoyen">${c.planes.map((p, i) => `<li><span>${e(p.f)}. ${e(p.n)}, ${p.k} ${p.k === 1 ? 'ejercicio' : 'ejercicios'}${i ? '' : '. Es el actual'}</span>${X.quitar('planes', p.uid)}</li>`).join('')}</ul></section>` : '';
  X.datos = c => { const f = c.ficha || {}; return `<form data-f="datos" class="fdat"><fieldset><legend>Persona</legend><div class="rej">${campo('d-nom', 'Nombre', { v: c.nombre })}${campo('d-ape', 'Apellidos', { v: c.apellidos, req: 0 })}${campo('d-nac', 'Fecha de nacimiento', { tipo: 'date', v: f.nacimiento, req: 0 })}${campo('d-tel', 'Teléfono', { tipo: 'tel', v: f.telefono, req: 0 })}${campo('d-mun', 'Municipio', { v: f.municipio, req: 0 })}${campo('d-lle', 'Quién lleva la cuenta', { v: c.lleva, req: 0, ph: 'Solo si la lleva otra persona' })}${campo('d-eme', 'A quién llamar si pasa algo', { v: f.emergencia, req: 0, ancho: 1 })}</div></fieldset>
      <fieldset class="srv"><legend>Servicios</legend><p>Puedes marcar varios.</p><div class="ops">${D.servicios.filter(x => x.activo || sitsDe(c).includes(x.sit)).map(x => opcion('d-ser', e(x.sit), e(x.nombre), sitsDe(c).includes(x.sit), 'checkbox')).join('')}</div></fieldset>
      <fieldset><legend>Ficha</legend><div class="ops">${[['sin_informe', 'Falta el informe médico', 0], ['por_revisar', 'Por revisar', 2], ['activa', 'Revisada, puede entrenar', 1]].map(([k, t, n]) => opcion('d-est', k, t, c.medico.ok === n)).join('')}</div></fieldset>
      <div class="rej">${campo('d-sal', 'Qué pone sobre el informe médico', { v: c.medico.t, req: 0 })}${campo('d-mod', 'Cómo trabajáis', { v: c.modo === 'Sin decidir' ? '' : c.modo, req: 0 })}${campo('d-det', 'Circunstancias', { v: c.detalle, req: 0, ancho: 1 })}${campo('d-mat', 'Qué tiene en casa, separado por comas', { v: (f.material || []).join(', '), req: 0, ancho: 1 })}
      <label class="campo ancho" for="d-otr"><span>Lo que ha contado</span><textarea id="d-otr" name="d-otr" rows="3">${e(f.otros)}</textarea></label></div>
      <label class="op larga"><input type="checkbox" name="d-sil" ${c.silla ? 'checked' : ''}><span>Entrena en su silla de ruedas</span></label>
      <div class="acc"><button class="bot">Guardar datos</button></div></form>
      <section class="citas"><h2>Permisos que ha dado</h2>${c.ejemplo ? '<p class="vacio">Es una persona inventada, no ha firmado nada.</p>' : `<dl class="fs"><div><dt>Usar sus datos de salud</dt><dd>${fecha(f.permiso_salud)}</dd></div><div><dt>Condiciones y privacidad</dt><dd>${fecha(f.permiso_condiciones)}</dd></div><div><dt>Grabar videollamadas</dt><dd>${fecha(f.permiso_grabar)}</dd></div>${c.lleva ? `<div><dt>Representa a la persona</dt><dd>${fecha(f.permiso_representa)}</dd></div>` : ''}</dl><p class="nota pri">Estos no se pueden cambiar: son la prueba de que los dio.</p>`}
      ${f.informe_ruta ? `<p class="arr">${seguro('archivo', 'Borrar el informe médico subido', 'Se borrará el archivo. No se puede deshacer.', 'quita-archivo', '')}</p>` : ''}</section>
      <section class="citas"><h2>Borrar</h2><p>Quita ${c.usuario ? 'su cuenta, ' : ''}su ficha, sus planes, sus informes y sus mensajes.</p>${seguro('cliente', `Borrar a ${e(c.nombre)}`, `Se borrará todo lo de ${e(c.nombre)}. No se puede deshacer.`, 'borra-cliente', '')}</section>`; };
  F.datos = q => { const g = k => (q.get(k) || '').trim(), c = cli(ui.ver), servicios = q.getAll('d-ser'); if (!servicios.length) { di('Marca al menos un servicio', 1); return pinta(); }
    guarda(() => M.cliente(c, { nombre: g('d-nom'), apellidos: g('d-ape'), lleva: g('d-lle') || null, servicios, estado: q.get('d-est'), salud_texto: g('d-sal'), modo: g('d-mod'), detalle: g('d-det'), en_silla: !!q.get('d-sil') },
      { nacimiento: g('d-nac') || null, telefono: g('d-tel') || null, municipio: g('d-mun') || null, emergencia: g('d-eme') || null, material: g('d-mat').split(',').map(x => x.trim()).filter(Boolean).slice(0, 20), otros: g('d-otr') || null }), 'Datos guardados'); };
  A['quita-archivo'] = () => guarda(async () => { await M.quitaArchivo(cli(ui.ver)); ui.seg = ''; }, 'Archivo borrado');
  A['borra-cliente'] = () => guarda(async () => { await M.borraCliente(cli(ui.ver)); ui.seg = ''; ui.tab = 'plan'; }, 'Borrado', 'd-clientes');
  A.mira = () => { ui.como = ui.ver; ui.ses = null; ui.inf = null; ui.para = false; ve('hoy'); };

  /* ---------- ejercicios ---------- */
  A['a-ej'] = b => { const k = b.dataset.e, x = D.ejercicios[k]; ui.ejE = k ? { k, n: x.n, zona: x.zona, dibujo: x.dibujo || k, bases: [...x.bases], pasos: x.pasos.join('\n'), visible: !x.oculto, propio: x.propio } : { k: '', n: '', zona: '', dibujo: 'sentadilla', bases: ['pesa'], pasos: '', visible: true, propio: true }; ve('a-ejercicio'); };
  V['a-ejercicio'] = () => { const E = ui.ejE; if (!E) return V['d-ejercicios'](); const o = D.dibujos[E.dibujo];
    return marco('a-ejercicio', `<a class="enl vuelve" href="#d-ejercicios">${ic('izq')}Ejercicios</a>${cabecera(E.k ? e(E.n) : 'Nuevo ejercicio', 'Lo que cambies aquí lo ven Dunia y todos los clientes que lo tengan en su plan.')}
      <form data-f="ejercicio" class="fdat"><div class="rej">${campo('e-n', 'Nombre', { v: E.n })}${campo('e-z', 'Qué trabaja', { v: E.zona, ph: 'Piernas, espalda…' })}</div>
      ${E.propio ? `<fieldset><legend>Dibujo</legend><div class="ops">${Object.entries(D.dibujos).map(([k, x]) => `<button type="button" class="op-b" data-a="e-dib" data-k="${k}" aria-pressed="${E.dibujo === k}">${e(x.n)}</button>`).join('')}</div></fieldset>` : ''}
      <fieldset><legend>De qué formas se puede mandar</legend><div class="formas">${o.bases.map(b => `<label class="op"><input type="checkbox" name="e-b" value="${b}" ${E.bases.includes(b) ? 'checked' : ''}><span>${fig(o.fig || E.dibujo, b, null, 'data-fija')}${D.bases[b]}</span></label>`).join('')}</div></fieldset>
      <label class="campo ancho" for="e-p"><span>Cómo se hace, un paso por línea</span><textarea id="e-p" name="e-p" rows="4" required>${e(E.pasos)}</textarea></label>
      <label class="op larga"><input type="checkbox" name="e-v" ${E.visible ? 'checked' : ''}><span>Se puede añadir a planes nuevos. Si lo quitas, sigue en los planes que ya lo llevan.</span></label>
      <div class="acc"><button class="bot">Guardar ejercicio</button><a class="bot s" href="#d-ejercicios">Cancelar</a></div></form>`, 1); };
  const recoge = () => { const f = raiz.querySelector('[data-f=ejercicio]'); if (!f) return; const q = new FormData(f); Object.assign(ui.ejE, { n: q.get('e-n'), zona: q.get('e-z'), pasos: q.get('e-p'), visible: !!q.get('e-v') }); };
  A['e-dib'] = b => { recoge(); ui.ejE.dibujo = b.dataset.k; ui.ejE.bases = [...D.dibujos[b.dataset.k].bases]; pinta(`[data-a=e-dib][data-k="${b.dataset.k}"]`); };
  F.ejercicio = q => { recoge(); const E = ui.ejE, bases = q.getAll('e-b'), pasos = E.pasos.split('\n').map(x => x.trim()).filter(Boolean); E.bases = bases;
    if (!bases.length) { di('Marca al menos una forma de hacerlo', 1); return pinta(); } if (!E.n.trim() || !E.zona.trim() || !pasos.length || pasos.length > 8) { di('Faltan datos, o hay más de ocho pasos', 1); return pinta(); }
    const k = E.k || `propio-${[...crypto.getRandomValues(new Uint8Array(4))].map(x => x.toString(16).padStart(2, '0')).join('')}`;
    guarda(() => M.ejercicio({ clave: k, nombre: E.n.trim().slice(0, 60), zona: E.zona.trim().slice(0, 40), dibujo: E.dibujo, bases, pasos, visible: E.visible }), 'Ejercicio guardado', 'd-ejercicios'); };

  /* ---------- servicios ---------- */
  const INF = 'No puede empezar sin informe médico', FIJO = ['embarazo', 'posparto'];
  /* Dentro de la pantalla de códigos. Los campos pertenecen a otro formulario (fsrv) para no enviar el del código */
  X.servicioRapido = () => `<div class="nsrv"><label class="campo" for="sv-n"><span>Nombre del servicio nuevo</span><input id="sv-n" name="sv-n" form="fsrv" minlength="2" maxlength="60" autocomplete="off" required></label>
    <label class="op larga"><input type="checkbox" name="sv-i" form="fsrv"><span>${INF}</span></label>
    <div class="acc"><button class="bot s" form="fsrv">Crear servicio</button><button type="button" class="enl" data-a="srv-abre">Cancelar</button></div></div>`;
  A['srv-abre'] = () => { leeNc(); ui.srv = !ui.srv; pinta(ui.srv ? '#sv-n' : '[data-a=srv-abre]'); };
  F.srv = q => guarda(async () => { const k = await M.servicio(null, q.get('sv-n'), !!q.get('sv-i')); ui.nc = { para: '', tipo: 'cliente', ...ui.nc, sits: [...(ui.nc ? ui.nc.sits : []), k] }; ui.srv = false; ui.ncE = ''; }, 'Servicio creado y marcado');
  A['srv-ed'] = b => { const x = D.servicios.find(s => s.sit === b.dataset.k); ui.svE = x ? { ...x } : { sit: null, nombre: '', informe: false, activo: true }; ve('a-servicio'); };
  V['a-servicio'] = () => { const s = ui.svE; if (!s) return V['d-servicios'](); const fijo = FIJO.includes(s.sit), n = D.clientes.filter(c => sitsDe(c).includes(s.sit)).length;
    return marco('a-servicio', `<a class="enl vuelve" href="#d-servicios">${ic('izq')}Servicios</a>${cabecera(s.sit ? e(s.nombre) : 'Nuevo servicio', s.sit ? `${n} ${n === 1 ? 'cliente lo tiene' : 'clientes lo tienen'}` : 'Podrás marcarlo al crear un código y en la ficha de cualquier cliente.')}
      <form data-f="servicio" class="fdat"><div class="rej">${campo('se-n', 'Nombre', { v: s.nombre })}</div>
      ${fijo ? '<p class="nota pri">En embarazo y posparto siempre hace falta el informe médico.</p>' : `<label class="op larga"><input type="checkbox" name="se-i" ${s.informe ? 'checked' : ''}><span>${INF}</span></label>`}
      ${s.sit ? `<label class="op larga"><input type="checkbox" name="se-a" ${s.activo ? 'checked' : ''}><span>Se puede dar a clientes nuevos. Si lo quitas, quien ya lo tiene lo conserva.</span></label>` : ''}
      <div class="acc"><button class="bot">${s.sit ? 'Guardar servicio' : 'Crear servicio'}</button><a class="bot s" href="#d-servicios">Cancelar</a></div></form>
      ${s.sit && !['personal', ...FIJO].includes(s.sit) ? `<p class="arr">${seguro('servicio', 'Borrar el servicio', `Se borrará «${e(s.nombre)}».`, 'srv-borra', '')}</p>` : ''}`, 1); };
  F.servicio = q => { const s = ui.svE; s.nombre = q.get('se-n'); s.informe = !!q.get('se-i'); s.activo = !s.sit || !!q.get('se-a'); guarda(() => M.servicio(s.sit, s.nombre, s.informe, s.activo), 'Servicio guardado', 'd-servicios'); };
  A['srv-borra'] = () => guarda(async () => { await M.quitaServicio(ui.svE.sit); ui.seg = ''; ui.svE = null; }, 'Servicio borrado', 'd-servicios');

  /* ---------- textos de la web ----------
     Los campos salen de la propia página: todo lo que lleva data-w se puede cambiar. */
  async function leeWeb() {
    if (!window.WR_TABLA) await new Promise((ok, no) => { const x = document.createElement('script'); x.src = `${WEB}comun/tabla.js`; x.onload = ok; x.onerror = no; document.head.append(x); });
    const h = new DOMParser().parseFromString(await (await fetch(`${WEB}index.html`, { cache: 'no-cache' })).text(), 'text/html');
    h.querySelectorAll('[data-w] br').forEach(b => b.replaceWith('\n'));
    const S = [...h.querySelectorAll('[data-ws]')].map(s => ({ t: s.dataset.ws, c: [...s.querySelectorAll('[data-w]')].filter(x => x.closest('[data-ws]') === s).map(x => ({ k: x.dataset.w, l: x.dataset.l, foto: x.dataset.tipo === 'foto', ayuda: x.dataset.ayuda || '', d: 'd' in x.dataset ? x.dataset.d : x.textContent.replace(/[ \t]+/g, ' ').trim() })) }));
    const T = window.WR_TABLA, tab = { t: 'Tabla de ejercicios', c: [] };
    T.COL.forEach((c, i) => [['t', 'Columna'], ['que', 'Qué trabajamos'], ['pido', 'Qué te pido antes'], ['como', 'Cómo entrenamos'], ...T.FILAS].forEach(([k, l]) => tab.c.push({ k: `t${i}.${k}`, l: `${c.t}. ${l}`, d: Array.isArray(c[k]) ? c[k][1] : c[k], ayuda: '' })));
    const i = S.findIndex(x => x.t === 'Tabla de ejercicios'); if (i < 0) S.push(tab); else S[i].c.push(...tab.c); ui.webH = S;
  }
  const etiqueta = k => { const x = (ui.webH || []).flatMap(s => s.c).find(c => c.k === k); return x ? x.l : k; };
  const valor = c => d.web[c.k] ?? c.d;
  const cambiado = s => s.c.some(c => ui.webB[c.k] !== undefined && ui.webB[c.k] !== valor(c));
  V['a-web'] = () => {
    if (!ui.webH) { leeWeb().then(pinta).catch(() => { di('No se ha podido leer la web', 1); pinta(); }); return marco('a-web', `${cabecera('Web', '')}<p class="vacio" role="status">Leyendo los textos…</p>`, 1); }
    const s = ui.webH[ui.webS];
    return marco('a-web', `${cabecera('Web', 'La web está en trabajo y solo se ve en este ordenador.', '<a class="bot s" href="' + WEB + 'index.html" target="_blank" rel="noopener">Ver la web</a>')}
      <div class="webp"><nav class="secs" aria-label="Partes de la web">${ui.webH.map((x, i) => `<button data-a="webs" data-i="${i}"${i === ui.webS ? ' aria-current="true"' : ''}>${e(x.t)}${cambiado(x) ? '<small>Sin guardar</small>' : ''}</button>`).join('')}</nav>
      <form data-f="web" class="fweb"><h2>${e(s.t)}</h2>${s.c.map(c => { const v = ui.webB[c.k] ?? valor(c), id = 'w-' + c.k.replace('.', '-');
        if (c.foto) return `<div class="campo"><span>${e(c.l)}</span>${d.web.foto ? `<img class="wfoto" src="${e(M.fotoUrl(d.web.foto))}" alt="Foto publicada">` : ''}<div class="acc"><button type="button" class="bot s" data-a="wfoto">${d.web.foto ? 'Cambiar la foto' : 'Subir una foto'}</button>${d.web.foto ? '<button type="button" class="enl" data-a="wfoto-no">Quitarla</button>' : ''}</div><small>${e(c.ayuda)}</small></div>`;
        const largo = Math.max(v.length, c.d.length) > 58 || /\n/.test(v + c.d);
        return `<div class="campo"><label for="${id}"><span>${e(c.l)}</span></label>${largo ? `<textarea id="${id}" data-wk="${c.k}" rows="${Math.min(6, Math.ceil(Math.max(v.length, 60) / 62) + (v.match(/\n/g) || []).length)}">${e(v)}</textarea>` : `<input id="${id}" data-wk="${c.k}" value="${e(v)}">`}${c.ayuda ? `<small>${e(c.ayuda)}</small>` : ''}${v !== c.d ? `<button type="button" class="enl" data-a="worig" data-k="${c.k}">Volver al texto original</button>` : ''}</div>`; }).join('')}
      <div class="wpie"><button class="bot">Guardar cambios</button></div></form></div>`, 1); };
  A.webs = b => { ui.webS = +b.dataset.i; pinta(`[data-a=webs][data-i="${b.dataset.i}"]`); };
  A.worig = b => { ui.webB[b.dataset.k] = ui.webH.flatMap(s => s.c).find(c => c.k === b.dataset.k).d; pinta(`[data-wk="${b.dataset.k}"]`); };
  A.wfoto = async () => { const a = await eligeArchivo('image/jpeg,image/png,image/webp'); if (a) guarda(() => M.foto(a), 'Foto publicada'); };
  A['wfoto-no'] = () => guarda(() => M.quitaFoto(), 'Foto quitada');
  raiz.addEventListener('input', ev => { const k = ev.target.dataset.wk; if (k) ui.webB[k] = ev.target.value; });
  F.web = () => { const pon = [], quita = [], s = ui.webH[ui.webS];
    for (const c of s.c) { const b = ui.webB[c.k]; if (b === undefined) continue; const v = b.trim();
      if (c.k === 'horas' && !/^(([01]\d|2[0-3]):[0-5]\d(\s*,\s*([01]\d|2[0-3]):[0-5]\d)*)?$/.test(v)) { di('Escribe las horas así: 09:30, 17:00', 1); return pinta('#w-horas'); }
      if (v.length > 1500) { di(`«${c.l}» es demasiado largo`, 1); return pinta(); }
      if (v === c.d) { if (d.web[c.k] !== undefined) quita.push(c.k); } else if (v !== d.web[c.k]) pon.push({ clave: c.k, valor: v }); }
    if (!pon.length && !quita.length) { s.c.forEach(c => delete ui.webB[c.k]); di('No hay cambios que guardar'); return pinta(); }
    guarda(async () => { await M.web(pon, quita); s.c.forEach(c => delete ui.webB[c.k]); }, 'Guardado'); };
};
