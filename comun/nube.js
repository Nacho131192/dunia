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
  const E = { rol: null, nombre: '', uid: null };

  /* fechas "AAAA-MM-DD" al mediodía, para que el huso no las mueva */
  const f12 = s => new Date(s + 'T12:00:00Z');
  function pondHoy() {
    const h = f12(dia(new Date())), n = h.getUTCDay() || 7, l = new Date(h); l.setUTCDate(h.getUTCDate() - n + 1);
    D.hoy = { dia: mayus(fmt(h, { weekday: 'long', day: 'numeric', month: 'long' })), n, lunes: l, corta: corta(h), larga: fmt(h, { day: 'numeric', month: 'long' }) };
  }
  const cuando = d => dia(d) === dia(new Date()) ? 'Hoy' : mayus(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }));
  const hace = d => dia(d) === dia(new Date()) ? `Hoy ${hora(d)}` : `${corta(d)} ${hora(d)}`;

  const FALLO = { network: 'No hay conexión. Prueba otra vez en un momento.' };
  function comprueba({ data, error }) {
    if (error) { console.error(error); throw new Error(/fetch|network/i.test(error.message || '') ? FALLO.network : 'Algo ha fallado. Prueba otra vez en un momento.'); }
    return data;
  }
  const T = async (...p) => (await Promise.all(p)).map(comprueba);

  async function carga() {
    pondHoy();
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { E.rol = null; D.clientes = []; return null; }
    E.uid = session.user.id;
    const p = comprueba(await sb.from('perfiles').select('rol,nombre').eq('id', E.uid).maybeSingle());
    if (!p) { await sb.auth.signOut(); E.rol = null; return null; }
    E.rol = p.rol; E.nombre = p.nombre;
    const jefa = p.rol === 'entrenadora', ayer = new Date(Date.now() - 3 * 36e5).toISOString();
    const [cl, fi, pl, inf, me, ci, se] = await T(
      sb.from('clientes').select('*').order('creado', { ascending: false }), sb.from('fichas').select('*'),
      sb.from('planes').select('*').order('creado', { ascending: false }).limit(400), sb.from('informes').select('*').order('creado', { ascending: false }).limit(600),
      sb.from('mensajes').select('*').order('creado', { ascending: false }).limit(600), sb.from('citas').select('*').gte('cuando', ayer).order('cuando').limit(200),
      sb.from('servicios').select('*').order('orden'));
    const lun = dia(D.hoy.lunes);
    D.clientes = cl.map(c => {
      const f = fi.find(x => x.cliente_id === c.id) || {}, q = pl.find(x => x.cliente_id === c.id), i = inf.filter(x => x.cliente_id === c.id).reverse(), m = me.filter(x => x.cliente_id === c.id).reverse(), ct = ci.filter(x => x.cliente_id === c.id);
      return {
        uuid: c.id, id: c.numero, nombre: c.nombre, apellidos: c.apellidos, lleva: c.lleva || undefined, simple: !!c.lleva, silla: c.en_silla, sit: c.servicio, detalle: c.detalle, modo: c.modo || 'Sin decidir',
        tripa: c.servicio === 'embarazo', pelo: c.pelo, medico: { ok: { activa: 1, por_revisar: 2, sin_informe: 0 }[c.estado], t: c.salud_texto }, rojo: c.alarma, cuenta: c.notas, ejemplo: c.ejemplo,
        resp: Array.isArray(f.respuestas) ? f.respuestas : [], ficha: f,
        plan: q ? q.ejercicios : [], sesion: q ? q.nombre : '', notaPlan: q ? q.nota : '', minutos: q ? q.minutos : 0, dias: q ? [...q.dias].sort() : [],
        informes: i.map(x => ({ f: corta(f12(x.fecha)), e: x.esfuerzo, m: x.molestia, z: x.zona, n: x.texto, en: x.ejercicio })),
        hechos: [...new Set(i.filter(x => x.fecha >= lun).map(x => f12(x.fecha).getUTCDay() || 7))],
        mensajes: m.map(x => ({ d: x.de === 'entrenadora' ? 1 : 0, t: x.texto, h: hace(x.creado) })),
        citas: ct.map(x => ({ id: x.id, dia: cuando(x.cuando), hora: hora(x.cuando), t: x.titulo, enlace: x.enlace })),
        proxima: ct[0] ? { dia: cuando(ct[0].cuando), hora: hora(ct[0].cuando), t: ct[0].titulo, enlace: ct[0].enlace } : null,
      };
    });
    D.servicios = se.map(s => ({ sit: s.servicio, plan: +s.plan, directo: +s.directo, presencial: +s.presencial }));
    const num = u => (cl.find(c => c.id === u) || {}).numero;
    D.agenda = ci.filter(x => dia(x.cuando) === dia(new Date()) && num(x.cliente_id)).map(x => ({ h: hora(x.cuando), id: num(x.cliente_id), t: x.titulo, enlace: x.enlace, hecho: new Date(x.cuando).getTime() + 36e5 < Date.now() ? 1 : 0 }));
    D.avisos = []; D.codigos = []; D.llamadas = [];
    if (jefa) {
      const [av, co, ll] = await T(sb.from('avisos').select('*').is('atendido', null).order('creado', { ascending: false }).limit(60), sb.from('codigos').select('*').order('creado', { ascending: false }).limit(30), sb.from('llamadas').select('*').eq('estado', 'pendiente').gte('cuando', ayer).order('cuando').limit(40));
      const acc = { molestia: 'Ajustar sesión', facil: 'Ajustar sesión', medico: 'Ver ficha', nuevo: 'Ver ficha', informe: 'Ver informe', mensaje: 'Contestar', ausencia: 'Visto', baja: 'Visto' };
      D.avisos = av.filter(a => num(a.cliente_id)).map(a => ({ uid: a.id, id: num(a.cliente_id), tipo: a.tipo, t: a.titulo, s: a.detalle, acc: acc[a.tipo] }));
      D.codigos = co.map(k => ({ c: k.codigo, para: k.para, sit: k.servicio, f: dia(k.creado) === dia(new Date()) ? 'Creado hoy' : `Creado el ${fmt(k.creado, { day: 'numeric', month: 'long' })}`, e: k.usado ? 'Usado' : new Date(k.caduca) < new Date() ? 'Caducado' : 'Sin usar', id: num(k.cliente_id) }));
      D.llamadas = ll.map(x => ({ id: x.id, nombre: x.nombre, tel: x.telefono, dia: cuando(x.cuando), hora: hora(x.cuando) }));
    }
    return E.rol;
  }

  const yo = () => D.clientes[0];
  const ERR = {
    no_existe: 'No encuentro ese código. Revisa que esté bien escrito.', usado: 'Ese código ya se ha usado. Si eres tú, entra con tu correo.', caducado: 'Ese código ha caducado. Pídele a Dunia uno nuevo.',
    espera: 'Demasiados intentos. Prueba dentro de una hora.', correo: 'Ya hay una cuenta con ese correo. Entra con ella o usa otro.', correo_mal: 'Revisa el correo electrónico.',
    clave: 'La contraseña tiene que tener entre 10 y 72 caracteres, y no ser de las fáciles de adivinar.', nombre: 'Falta el nombre.', permisos: 'Hay que aceptar los dos primeros permisos.', entrenadora: 'Esta cuenta no se puede borrar desde aquí.',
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
      if (error) throw new Error(/fetch/i.test(error.message) ? FALLO.network : 'El correo o la contraseña no coinciden.');
      return carga();
    },
    async salir() { await sb.auth.signOut(); E.rol = null; D.clientes = []; D.avisos = []; D.codigos = []; D.llamadas = []; },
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
    async mensaje(c, texto) { comprueba(await sb.from('mensajes').insert({ cliente_id: c.uuid, de: E.rol === 'entrenadora' ? 'entrenadora' : 'cliente', texto })); await carga(); },
    async moverDias(dias) { comprueba(await sb.rpc('mover_dias', { p_dias: dias })); await carga(); },
    async hoyNo() { comprueba(await sb.rpc('hoy_no_puedo')); },
    async copia() { const [a, b, c, d, f] = await T(sb.from('clientes').select('*'), sb.from('fichas').select('*'), sb.from('planes').select('*'), sb.from('informes').select('*'), sb.from('mensajes').select('*')); return { cliente: a, ficha: b, planes: c, informes: d, mensajes: f }; },
    async baja() { await funcion('baja', { confirmo: true }); await sb.auth.signOut({ scope: 'local' }); E.rol = null; D.clientes = []; },
    /* panel */
    async plan(c, p) {
      comprueba(await sb.from('planes').insert({ cliente_id: c.uuid, nombre: p.sesion, ejercicios: p.plan, nota: p.nota, minutos: p.minutos, dias: p.dias }));
      if (!c.ejemplo) comprueba(await sb.from('mensajes').insert({ cliente_id: c.uuid, de: 'entrenadora', texto: p.nota }));
      comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('cliente_id', c.uuid).is('atendido', null)); await carga();
    },
    async valida(c, t, notas) { comprueba(await sb.from('clientes').update({ estado: 'activa', salud_texto: t, notas }).eq('id', c.uuid)); comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('cliente_id', c.uuid).in('tipo', ['nuevo', 'medico']).is('atendido', null)); await carga(); },
    async notas(c, notas) { comprueba(await sb.from('clientes').update({ notas }).eq('id', c.uuid)); await carga(); },
    async atender(uid) { comprueba(await sb.from('avisos').update({ atendido: new Date().toISOString() }).eq('id', uid)); await carga(); },
    async codigo(k) { comprueba(await sb.from('codigos').insert({ codigo: k.c, para: k.para, servicio: k.sit })); await carga(); },
    async anula(c) { comprueba(await sb.from('codigos').delete().eq('codigo', c)); await carga(); },
    async modalidad(s) { comprueba(await sb.from('servicios').update({ plan: !!s.plan, directo: !!s.directo, presencial: !!s.presencial }).eq('servicio', s.sit)); },
    async cita(c, cuandoIso, titulo, enlace) { comprueba(await sb.from('citas').insert({ cliente_id: c.uuid, cuando: cuandoIso, titulo, enlace: enlace || null })); await carga(); },
    async borraCita(id) { comprueba(await sb.from('citas').delete().eq('id', id)); await carga(); },
    async llamada(id, estado) { comprueba(await sb.from('llamadas').update({ estado }).eq('id', id)); await carga(); },
    async borraEjemplos() { comprueba(await sb.from('clientes').delete().eq('ejemplo', true)); await carga(); },
  };
})();
