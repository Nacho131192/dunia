/* Conexión con la base de datos. Carga los datos en window.WR con la misma forma que la maqueta,
   así area.js funciona igual con datos de ejemplo o con datos reales. */
window.NUBE = (() => {
  const D = window.WR, { url, clave } = window.WR_NUBE;
  const sb = window.supabase.createClient(url, clave, { auth: { storageKey: 'womray' } });
  const TZ = 'Europe/Madrid';
  const fmt = (d, o) => new Date(d).toLocaleDateString('es-ES', { timeZone: TZ, ...o }).replace(/[.,]/g, '');
  const hora = d => new Date(d).toLocaleTimeString('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const dia = d => new Date(d).toLocaleDateString('sv-SE', { timeZone: TZ });
  const mayus = s => s[0].toUpperCase() + s.slice(1);
  const corta = d => fmt(d, { day: 'numeric', month: 'short' });
  const E = { rol: null, nombre: '', uid: null, bloqueada: false }, BASE = { ...D.ejercicios };
  D.dibujos = BASE;

  /* fechas "AAAA-MM-DD" al mediodía, para que el huso no las mueva */
  const f12 = s => new Date(s + 'T12:00:00Z');
  function pondHoy() {
    const h = f12(dia(new Date())), n = h.getUTCDay() || 7, l = new Date(h); l.setUTCDate(h.getUTCDate() - n + 1);
    D.hoy = { dia: mayus(fmt(h, { weekday: 'long', day: 'numeric', month: 'long' })), n, iso: dia(h), lunes: l, corta: corta(h), larga: fmt(h, { day: 'numeric', month: 'long' }) };
  }
  const cuando = d => dia(d) === dia(new Date()) ? 'Hoy' : mayus(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }));
  const hace = d => dia(d) === dia(new Date()) ? `Hoy ${hora(d)}` : `${corta(d)} ${hora(d)}`;

  const FALLO = { network: 'No hay conexión. Prueba otra vez en un momento.' };
  function comprueba({ data, error }) {
    if (error) { console.error(error); throw new Error(/fetch|network/i.test(error.message || '') ? FALLO.network : 'Algo ha fallado. Prueba otra vez en un momento.'); }
    return data;
  }
  /* fallos que devuelve la base de datos y que se pueden explicar */
  const PORQUE = { repetido: 'Ya hay un servicio con ese nombre.', en_uso: 'Hay clientes o códigos con este servicio. Retíralo en vez de borrarlo.', nombre: 'El nombre tiene que tener entre 2 y 60 letras.', fechas: 'Elige días de hoy en adelante.', semana: 'Los días tienen que ser de la misma semana.', hecho: 'Ese entrenamiento ya está hecho o ya ha pasado, y no se puede cambiar.', ficha: 'Antes hay que revisar su ficha.', ocupado: 'Ese día ya tienes otro entrenamiento.', muchos: 'Hay demasiados servicios. Borra alguno que no uses.' };
  const avisa = r => { if (r.error && PORQUE[r.error.message]) throw new Error(PORQUE[r.error.message]); return comprueba(r); };
  const T = async (...p) => (await Promise.all(p)).map(comprueba);

  const ENTRENO = 'id,cliente_id,fecha,planes(id,nombre,ejercicios,nota,frase,minutos)';
  const entreno = x => ({ id: x.id, fecha: x.fecha, uid: x.planes.id, nombre: x.planes.nombre, plan: x.planes.ejercicios, nota: x.planes.nota, frase: x.planes.frase, minutos: x.planes.minutos });
  let mes = null;
  async function cargaMes() {
    const m = mes, [pr, inf] = await T(sb.from('programa').select(ENTRENO).gte('fecha', m.a).lte('fecha', m.z).order('fecha').limit(1000), sb.from('informes').select('cliente_id,fecha').gte('fecha', m.a).lte('fecha', m.z).limit(1000));
    if (m !== mes) return;
    const hecho = new Set(inf.map(x => x.cliente_id + x.fecha)), cid = Object.fromEntries(D.clientes.map(c => [c.uuid, c.id]));
    D.mes = { ym: m.ym, filas: pr.filter(x => cid[x.cliente_id]).map(x => ({ ...entreno(x), cid: cid[x.cliente_id], hecho: hecho.has(x.cliente_id + x.fecha) })) };
  }

  async function carga() {
    pondHoy();
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { E.rol = null; D.clientes = []; return null; }
    E.uid = session.user.id;
    const p = comprueba(await sb.from('perfiles').select('rol,nombre,bloqueado').eq('id', E.uid).maybeSingle());
    E.bloqueada = !!(p && p.bloqueado);
    if (!p || p.bloqueado) { await sb.auth.signOut(); E.rol = null; return null; }
    E.rol = p.rol; E.nombre = p.nombre;
    const jefa = p.rol !== 'cliente', ayer = new Date(Date.now() - 3 * 36e5).toISOString();
    const [cl, fi, pl, inf, me, ci, se, ej] = await T(
      sb.from('clientes').select('*').order('creado', { ascending: false }), sb.from('fichas').select('*'),
      sb.from('planes').select('*').order('creado', { ascending: false }).limit(400), sb.from('informes').select('*').order('creado', { ascending: false }).limit(600),
      sb.from('mensajes').select('*').order('creado', { ascending: false }).limit(600), sb.from('citas').select('*').gte('cuando', ayer).order('cuando').limit(200),
      sb.from('servicios').select('*').order('orden'), sb.from('ejercicios').select('*').order('nombre'));
    D.ejercicios = { ...BASE };
    for (const x of ej) { const b = BASE[x.dibujo] || BASE.remo; D.ejercicios[x.clave] = { ...b, fig: b.fig || (BASE[x.dibujo] ? x.dibujo : 'remo'), n: x.nombre, zona: x.zona, bases: x.bases, pasos: x.pasos, dibujo: x.dibujo, oculto: !x.visible, propio: !BASE[x.clave] }; }
    /* entrenamientos con fecha: los de esta semana para todos, y el mes abierto en el calendario */
    const prog = comprueba(await sb.from('programa').select(ENTRENO).gte('fecha', dia(D.hoy.lunes)).lte('fecha', dia(new Date(+D.hoy.lunes + 6 * 864e5))).order('fecha'));
    D.situaciones = Object.fromEntries(se.map(x => [x.servicio, x.nombre]));
    const lun = dia(D.hoy.lunes);
    D.clientes = cl.map(c => {
      const f = fi.find(x => x.cliente_id === c.id) || {}, q = pl.find(x => x.cliente_id === c.id), i = inf.filter(x => x.cliente_id === c.id).reverse(), m = me.filter(x => x.cliente_id === c.id).reverse(), ct = ci.filter(x => x.cliente_id === c.id);
      return {
        uuid: c.id, usuario: c.usuario_id, creado: c.creado, id: c.numero, nombre: c.nombre, apellidos: c.apellidos, lleva: c.lleva || undefined, simple: !!c.lleva, silla: c.en_silla, sits: c.servicios, sit: D.principal(c.servicios), detalle: c.detalle, modo: c.modo || 'Sin decidir',
        tripa: c.servicios.includes('embarazo'), pelo: c.pelo, medico: { ok: { activa: 1, por_revisar: 2, sin_informe: 0 }[c.estado], t: c.salud_texto }, rojo: c.alarma, cuenta: c.notas, ejemplo: c.ejemplo,
        resp: Array.isArray(f.respuestas) ? f.respuestas : [], ficha: f,
        plan: q ? q.ejercicios : [], sesion: q ? q.nombre : '', notaPlan: q ? q.nota : '', frase: q ? q.frase : '', minutos: q ? q.minutos : 0, planUid: q ? q.id : '',
        semana: prog.filter(x => x.cliente_id === c.id).map(x => ({ ...entreno(x), hecho: i.some(y => y.fecha === x.fecha) })),
        informes: i.map(x => ({ fecha: x.fecha, f: corta(f12(x.fecha)), e: x.esfuerzo, m: x.molestia, z: x.zona, n: x.texto, en: x.ejercicio, uid: x.id })),
        mensajes: m.map(x => ({ d: x.de === 'entrenadora' ? 1 : 0, t: x.texto, h: hace(x.creado), ts: x.creado, uid: x.id })),
        planes: pl.filter(x => x.cliente_id === c.id).map(x => ({ uid: x.id, f: corta(x.creado), n: x.nombre, k: x.ejercicios.length })),
        citas: ct.map(x => ({ id: x.id, dia: cuando(x.cuando), hora: hora(x.cuando), t: x.titulo, enlace: x.enlace })),
        proxima: ct[0] ? { dia: cuando(ct[0].cuando), hora: hora(ct[0].cuando), t: ct[0].titulo, enlace: ct[0].enlace } : null,
      };
    });
    D.servicios = se.map(s => ({ sit: s.servicio, nombre: s.nombre, informe: s.informe, activo: s.activo, plan: +s.plan, directo: +s.directo, presencial: +s.presencial }));
    const num = u => (cl.find(c => c.id === u) || {}).numero;
    D.agenda = ci.filter(x => dia(x.cuando) === dia(new Date()) && num(x.cliente_id)).map(x => ({ h: hora(x.cuando), id: num(x.cliente_id), t: x.titulo, enlace: x.enlace, hecho: new Date(x.cuando).getTime() + 36e5 < Date.now() ? 1 : 0 }));
    D.avisos = []; D.codigos = []; D.llamadas = []; D.sinLeer = []; D.nuevos = 0;
    if (!jefa) { const v = comprueba(await sb.from('lecturas').select('visto').maybeSingle()); D.nuevos = me.filter(x => x.de === 'entrenadora' && (!v || new Date(x.creado) > new Date(v.visto))).length; }
    if (jefa) {
      const [av, co, ll] = await T(sb.from('avisos').select('*').is('atendido', null).order('creado', { ascending: false }).limit(60), sb.from('codigos').select('*').order('creado', { ascending: false }).limit(30), sb.from('llamadas').select('*').eq('estado', 'pendiente').gte('cuando', ayer).order('cuando').limit(40));
      const acc = { molestia: 'Ajustar sesión', facil: 'Ajustar sesión', medico: 'Ver ficha', nuevo: 'Ver ficha', informe: 'Ver informe', mensaje: 'Contestar', ausencia: 'Visto', baja: 'Visto' };
      D.sinLeer = [...new Set(av.filter(a => a.tipo === 'mensaje').map(a => num(a.cliente_id)).filter(Boolean))];
      D.avisos = av.filter(a => a.tipo !== 'mensaje' && num(a.cliente_id)).map(a => ({ uid: a.id, id: num(a.cliente_id), tipo: a.tipo, t: a.titulo, s: a.detalle, acc: acc[a.tipo] }));
      D.codigos = co.map(k => ({ c: k.codigo, para: k.para, sits: k.servicios, tipo: k.tipo, caduca: fmt(k.caduca, { day: 'numeric', month: 'long' }), f: dia(k.creado) === dia(new Date()) ? 'Creado hoy' : `Creado el ${fmt(k.creado, { day: 'numeric', month: 'long' })}`, e: k.usado ? 'Usado' : new Date(k.caduca) < new Date() ? 'Caducado' : 'Sin usar', id: num(k.cliente_id) }));
      D.llamadas = ll.map(x => ({ id: x.id, nombre: x.nombre, tel: x.telefono, dia: cuando(x.cuando), hora: hora(x.cuando) }));
    }
    if (jefa) D.guardados = comprueba(await sb.from('guardados').select('*').order('nombre')).map(g => ({ id: g.id, tipo: g.tipo, eti: g.etiqueta, nombre: g.nombre, plan: g.ejercicios, frase: g.frase, minutos: g.minutos, usos: [...new Set(pl.filter(p => p.guardado_id === g.id).map(p => num(p.cliente_id)).filter(Boolean))] }));
    if (jefa && mes) await cargaMes();
    if (E.rol === 'admin') await cargaAdmin(inf, me);
    return E.rol;
  }

  /* lo que solo ve administración */
  const A = { cuentas: [], registro: [], web: {}, llamadas: [], cifras: {}, abierto: null };
  async function cargaAdmin(inf, me) {
    const [cu, re, we, ll] = await T(sb.rpc('cuentas'), sb.from('registro').select('*').order('id', { ascending: false }).limit(300), sb.from('web').select('*'), sb.from('llamadas').select('*').order('cuando', { ascending: false }).limit(100));
    const semana = Date.now() - 7 * 864e5, ultimos = l => l.filter(x => new Date(x.creado) > semana).length;
    A.cuentas = cu.map(x => ({ id: x.id, correo: x.correo, rol: x.rol, nombre: x.nombre, bloqueado: x.bloqueado, creada: fmt(x.creada, { day: 'numeric', month: 'long', year: 'numeric' }), entro: x.entro ? hace(x.entro) : 'Nunca', numero: x.numero, yo: x.id === E.uid }));
    A.registro = re.map(x => ({ cuando: hace(x.cuando), nombre: x.nombre, rol: x.rol, accion: x.accion, tabla: x.tabla, numero: x.numero, detalle: x.detalle }));
    A.web = Object.fromEntries(we.map(x => [x.clave, x.valor]));
    A.llamadas = ll.map(x => ({ id: x.id, nombre: x.nombre, tel: x.telefono, cuando: `${cuando(x.cuando)}, ${hora(x.cuando)}`, estado: x.estado }));
    A.cifras = { informes: ultimos(inf), mensajes: ultimos(me) };
    if (A.abierto === null) await fetch(`${url}/auth/v1/settings`, { headers: { apikey: clave } }).then(r => r.json()).then(x => { A.abierto = x.disable_signup === false; }).catch(() => {});
  }

  const yo = () => D.clientes[0];
  const ERR = {
    no_existe: 'No encuentro ese código. Revisa que esté bien escrito.', usado: 'Ese código ya se ha usado. Si eres tú, entra con tu correo.', caducado: 'Ese código ha caducado. Pídele a Dunia uno nuevo.',
    espera: 'Demasiados intentos. Prueba dentro de una hora.', correo: 'Ya hay una cuenta con ese correo. Entra con ella o usa otro.', correo_mal: 'Revisa el correo electrónico.',
    clave: 'La contraseña tiene que tener entre 10 y 72 caracteres, y no ser de las fáciles de adivinar.', nombre: 'Falta el nombre.', permisos: 'Hay que aceptar los dos primeros permisos.', permiso: 'Tu cuenta no tiene permiso para esto.', propia: 'Tu propia cuenta no se puede cambiar desde aquí.', cuenta: 'Esa cuenta ya no existe.', sesion: 'Tu sesión ha caducado. Vuelve a entrar.', entrenadora: 'Esta cuenta no se puede borrar desde aquí.',
  };
  async function funcion(n, cuerpo) {
    const { data: { session } } = await sb.auth.getSession();
    let r, d;
    try { r = await fetch(`${url}/functions/v1/${n}`, { method: 'POST', headers: { apikey: clave, 'Content-Type': 'application/json', ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}) }, body: JSON.stringify(cuerpo) }); d = await r.json(); } catch { throw new Error(FALLO.network); }
    if (d.error) { const x = new Error(ERR[d.error] || 'Algo ha fallado. Prueba otra vez en un momento.'); x.codigo = d.error; throw x; }
    return d;
  }

  return {
    estado: E, carga,
    async entrar(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error(/fetch/i.test(error.message) ? FALLO.network : error.code === 'user_banned' ? 'Esta cuenta está bloqueada. Habla con Dunia.' : 'El correo o la contraseña no coinciden.');
      return carga();
    },
    async clave(nueva) {
      const { error } = await sb.auth.updateUser({ password: nueva });
      if (error) throw new Error(error.code === 'same_password' ? 'Es la misma que ya tenías. Escribe otra.' : error.code === 'weak_password' ? ERR.clave : /reauth|session/i.test(error.code || '') ? 'Sal, vuelve a entrar y cámbiala entonces.' : /fetch/i.test(error.message) ? FALLO.network : 'No se ha podido cambiar. Prueba otra vez en un momento.');
    },
    async salir() { await sb.auth.signOut(); E.rol = null; D.clientes = []; D.avisos = []; D.codigos = []; D.llamadas = []; D.sinLeer = []; D.nuevos = 0; D.mes = null; mes = null; D.guardados = []; },
    comprobar: codigo => funcion('alta', { accion: 'comprobar', codigo }),
    async alta(a, ficha, archivo) {
      await funcion('alta', { codigo: a.cod, email: a.email, clave: a.pass, ficha });
      await this.entrar(a.email, a.pass);
      if (archivo) { try { await this.subir(archivo); } catch (x) { return x.message; } }
    },
    async subir(archivo) {
      if (archivo.size > 8388608) throw new Error('El archivo pesa demasiado. El máximo son 8 MB.');
      const ext = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' }[archivo.type];
      if (!ext) throw new Error('Sube un PDF o una foto.');
      const ruta = `${E.uid}/informe-${Date.now()}.${ext}`;
      comprueba(await sb.storage.from('informes').upload(ruta, archivo, { contentType: archivo.type }));
      comprueba(await sb.rpc('informe_subido', { p_ruta: ruta })); await carga();
    },
    async verInforme(ruta) { return comprueba(await sb.storage.from('informes').createSignedUrl(ruta, 120)).signedUrl; },
    async informe(r) { comprueba(await sb.from('informes').insert({ cliente_id: yo().uuid, esfuerzo: r.e, molestia: r.m, zona: r.z, ejercicio: r.en, animo: r.s || '', texto: r.n || '' })); await carga(); },
    async mensaje(c, texto) { comprueba(await sb.from('mensajes').insert({ cliente_id: c.uuid, de: E.rol === 'cliente' ? 'cliente' : 'entrenadora', texto })); if (E.rol !== 'cliente') await this.leido(c); await carga(); },
    /* quien contesta, o la entrenadora al abrir, deja la conversación como leída */
    async leido(c) { comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('cliente_id', c.uuid).eq('tipo', 'mensaje').is('atendido', null)); },
    async leidos() { comprueba(await sb.rpc('mensajes_leidos')); },
    async mueve(id, fecha) { avisa(await sb.rpc('mover_entreno', { p_id: id, p_fecha: fecha })); await carga(); },
    async hoyNo() { comprueba(await sb.rpc('hoy_no_puedo')); },
    async copia() { const [a, b, c, d, f, g] = await T(sb.from('clientes').select('*'), sb.from('fichas').select('*'), sb.from('planes').select('*'), sb.from('informes').select('*'), sb.from('mensajes').select('*'), sb.from('programa').select('*')); return { cliente: a, ficha: b, planes: c, calendario: g, informes: d, mensajes: f }; },
    async baja() { await funcion('baja', { confirmo: true }); await sb.auth.signOut({ scope: 'local' }); E.rol = null; D.clientes = []; },
    /* panel */
    async mes(ym, a, z) { mes = { ym, a, z }; await cargaMes(); },
    async programar(c, fechas, p) { avisa(await sb.rpc('programar', { p_cliente: c.uuid, p_fechas: fechas, p_nombre: p.sesion, p_ejercicios: p.plan, p_nota: p.nota, p_frase: p.frase, p_minutos: p.minutos, p_guardado: p.guardado || null })); await carga(); },
    async guarda(id, g) { const x = { tipo: g.tipo, etiqueta: g.eti, nombre: g.nombre, ejercicios: g.plan, frase: g.frase, minutos: g.minutos }; comprueba(await (id ? sb.from('guardados').update(x).eq('id', id) : sb.from('guardados').insert(x))); await carga(); },
    async borraGuardado(id) { comprueba(await sb.from('guardados').delete().eq('id', id)); await carga(); },
    async quitaEntreno(id) { const r = comprueba(await sb.from('programa').delete().eq('id', id).select('id')); await carga(); if (!r.length) throw new Error(PORQUE.hecho); },
    async valida(c, t, notas) { comprueba(await sb.from('clientes').update({ estado: 'activa', salud_texto: t, notas }).eq('id', c.uuid)); comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('cliente_id', c.uuid).in('tipo', ['nuevo', 'medico']).is('atendido', null)); await carga(); },
    async notas(c, notas) { comprueba(await sb.from('clientes').update({ notas }).eq('id', c.uuid)); await carga(); },
    async atender(uid) { comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('id', uid)); await carga(); },
    async codigo(k) { comprueba(await sb.from('codigos').insert({ codigo: k.c, para: k.para, servicios: k.sits, ...(k.tipo === 'entrenadora' ? { tipo: 'entrenadora' } : {}) })); await carga(); },
    async anula(c) { comprueba(await sb.from('codigos').delete().eq('codigo', c)); await carga(); },
    async modalidad(s) { comprueba(await sb.from('servicios').update({ plan: !!s.plan, directo: !!s.directo, presencial: !!s.presencial }).eq('servicio', s.sit)); },
    async cita(c, cuandoIso, titulo, enlace) { comprueba(await sb.from('citas').insert({ cliente_id: c.uuid, cuando: cuandoIso, titulo, enlace: enlace || null })); await carga(); },
    async borraCita(id) { comprueba(await sb.from('citas').delete().eq('id', id)); await carga(); },
    async llamada(id, estado) { comprueba(await sb.from('llamadas').update({ estado }).eq('id', id)); await carga(); },
    /* administración */
    admin: {
      datos: A,
      fotoUrl: r => `${url}/storage/v1/object/public/web/${r}`,
      async cuenta(accion, id, mas = {}) { await funcion('admin', { accion, id, ...mas }); await carga(); },
      async rol(id, rol) { comprueba(await sb.rpc('cambiar_rol', { p_id: id, p_rol: rol })); await carga(); },
      async cliente(c, datos, ficha) {
        comprueba(await sb.from('clientes').update(datos).eq('id', c.uuid));
        comprueba(await sb.from('fichas').update(ficha).eq('cliente_id', c.uuid)); await carga();
      },
      async borraCliente(c) { if (c.usuario) return this.cuenta('borrar', c.usuario, { confirmo: true }); comprueba(await sb.from('clientes').delete().eq('id', c.uuid)); await carga(); },
      async quita(tabla, id) { if (!['informes', 'mensajes', 'planes', 'llamadas'].includes(tabla)) return; comprueba(await sb.from(tabla).delete().eq('id', id)); await carga(); },
      async quitaArchivo(c) { comprueba(await sb.storage.from('informes').remove([c.ficha.informe_ruta])); comprueba(await sb.from('fichas').update({ informe_ruta: null }).eq('cliente_id', c.uuid)); await carga(); },
      async web(pon, quita) {
        if (pon.length) comprueba(await sb.from('web').upsert(pon));
        if (quita.length) comprueba(await sb.from('web').delete().in('clave', quita));
        await carga();
      },
      async foto(archivo) {
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[archivo.type];
        if (!ext) throw new Error('La foto tiene que ser JPG, PNG o WebP.');
        if (archivo.size > 5242880) throw new Error('La foto pesa demasiado. El máximo son 5 MB.');
        const vieja = A.web.foto, ruta = `dunia-${Date.now()}.${ext}`;
        comprueba(await sb.storage.from('web').upload(ruta, archivo, { contentType: archivo.type }));
        await this.web([{ clave: 'foto', valor: ruta }], []);
        if (vieja) await sb.storage.from('web').remove([vieja]);
      },
      async quitaFoto() { const v = A.web.foto; await this.web([], ['foto']); if (v) await sb.storage.from('web').remove([v]); },
      async servicio(clave, nombre, informe, activo = true) { const k = avisa(await sb.rpc('guardar_servicio', { p_clave: clave, p_nombre: nombre, p_informe: informe, p_activo: activo })); await carga(); return k; },
      async quitaServicio(clave) { avisa(await sb.rpc('borrar_servicio', { p_clave: clave })); await carga(); },
      async ejercicio(x) { comprueba(await sb.from('ejercicios').upsert(x)); await carga(); },
      async copia() { const t = ['perfiles', 'clientes', 'fichas', 'planes', 'programa', 'guardados', 'informes', 'mensajes', 'citas', 'avisos', 'codigos', 'llamadas', 'servicios', 'ejercicios', 'web', 'registro'], r = await T(...t.map(x => sb.from(x).select('*').limit(10000))); return { fecha: new Date().toISOString(), cuentas: A.cuentas, ...Object.fromEntries(t.map((x, i) => [x, r[i]])) }; },
    },
    async borraEjemplos() { comprueba(await sb.from('clientes').delete().eq('ejemplo', true)); await carga(); },
  };
})();
