/* Área privada de la maqueta: alta con código, área de cliente y panel de Dunia.
   Con nube.js trabaja contra la base de datos. Sin ella vive en memoria y, al recargar, vuelve a los datos de ejemplo. */
(() => {
  const N = window.NUBE, D = window.WR, tema = document.body.dataset.tema, raiz = document.getElementById('app');
  /* La página real nunca pasa a datos de ejemplo: si no hay conexión, lo dice y se para. */
  if ('real' in document.body.dataset && !N) { raiz.innerHTML = '<div class="cargando" role="alert"><p>No se ha podido conectar.</p><p><button class="bot" onclick="location.reload()">Probar otra vez</button></p></div>'; return; }
  const estiloFig = { pista: 'trazo', programa: 'pictograma', patio: 'silueta' }[tema];
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cli = id => D.clientes.find(c => c.id === id);
  let hoy = D.hoy.n;
  const esA = () => !!N && N.estado.rol === 'admin';
  /* La web pública está en trabajo y solo existe en local, dentro de web/ */
  const WEB = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'web/' : '';
  const X = {}; /* piezas que añade admin.js */
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  /* fechas siempre como "AAAA-MM-DD" */
  const f12 = f => new Date(f + 'T12:00:00Z'), suma = (f, n) => { const x = f12(f); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const nDia = f => f12(f).getUTCDay() || 7, lunesDe = f => suma(f, 1 - nDia(f));
  const fch = (f, o) => f12(f).toLocaleDateString('es-ES', { timeZone: 'UTC', ...o }).replace(/[.,]/g, '');
  const diaLargo = f => { const t = fch(f, { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); };
  const estado = x => x.hecho ? 'Hecho' : x.fecha < D.hoy.iso ? 'Sin hacer' : 'Pendiente';
  /* semana: los entrenamientos con fecha de la semana en curso. Con datos de ejemplo se saca de los días del plan */
  if (!N) D.clientes.forEach(c => { c.planUid = `p-${c.id}`; c.semana = c.dias.map(d => ({ id: `${c.id}-${d}`, fecha: suma(lunesDe(D.hoy.iso), d - 1), uid: c.planUid, nombre: c.sesion, plan: c.plan, nota: c.notaPlan, frase: c.frase || '', minutos: c.minutos, hecho: c.hechos.includes(d) })); });
  /* lo que le toca al cliente: lo de hoy, aunque ya esté hecho, o lo siguiente de esta semana. Nunca lo pasado */
  const tocaDe = c => c.semana.find(x => x.fecha === D.hoy.iso) || c.semana.find(x => x.fecha > D.hoy.iso && !x.hecho) || null;
  const act = () => { const c = cli(ui.yo), t = tocaDe(c); return t ? { ...c, t, plan: t.plan, sesion: t.nombre, minutos: t.minutos, notaPlan: t.nota, frase: t.frase } : c; };

  const ui = { yo: '4817', ver: '5528', tab: 'plan', busca: '', filtro: '', catBusca: '', ses: null, inf: null, alta: null, nuevo: null, aviso: '', edit: null, baja: false, ocupado: false };
  ui.buscaM = ''; D.sinLeer = []; D.nuevos = 0;
  D.mes = null; D.guardados = [];
  if (N) { ui.ver = ''; D.clientes = []; D.avisos = []; D.codigos = []; D.agenda = []; D.llamadas = []; }

  /* ---------- iconos ---------- */
  const T = {
    casa: 'M4 11 12 4l8 7M6 9.5V20h12V9.5', semana: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8', informe: 'M6 3.5h9l3.5 3.5v13.5H6zM9.5 11h6M9.5 15h6', chat: 'M4 5h16v11.5H11L6.5 20v-3.5H4z',
    persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-4 3.700-6 7.500-6s6.700 2 7.500 6', gente: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 19.500c.6-3.500 3.100-5.200 6.500-5.200s5.900 1.700 6.500 5.200M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .7 3.200 2.300 3.600 4.700',
    llave: 'M14.500 14a5 5 0 1 0-4.600-3L4 17v3h3.500v-2.500H10V15l1.600-1.600A5 5 0 0 0 14.500 14ZM16 8.200v.1', pesa: 'M3 12h18M6.500 7.500v9M17.500 7.500v9M9 6v12M15 6v12', video: 'M3.500 6.500h11v11h-11zM14.500 10.500l6-3v9l-6-3', mas: 'M12 5v14M5 12h14', ok: 'm5 12.500 4.500 4.500L19 7.500', der: 'm9 5 7 7-7 7', izq: 'm15 5-7 7 7 7',
    sube: 'm6 14 6-6 6 6', baja: 'm6 10 6 6 6-6', quita: 'M6 6l12 12M18 6 6 18', busca: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20.500 20.500', ojo: 'M12 4 2.800 20h18.400zM12 10v4.500M12 17.200v.1', archivo: 'M12 16V5M7.500 9.500 12 5l4.500 4.500M5 16v3.500h14V16', copia: 'M8.500 8.500h11v11h-11zM15.500 8.500v-4h-11v11h4', reloj: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2', lista: 'M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.1M4 12h.1M4 17.500h.1', web: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17', mes: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8M8 14h2M14 14h2M8 17h2', candado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${T[n]}"/></svg>`;
  const fig = (ej, base, c, x = '') => {
    const E = D.ejercicios[ej], n = (typeof base === 'object' && base.fig) || `${(E && E.fig) || ej}-${typeof base === 'object' ? base.base : base}`;
    return `<svg class="fig" data-fig="${n}" data-estilo="${estiloFig}" ${c && c.pelo ? `data-pelo="${c.pelo}"` : ''} ${c && c.tripa ? 'data-tripa' : ''} ${x} role="img" aria-label="${e(E ? E.n : ej)}"></svg>`;
  };
  const montaFig = () => raiz.querySelectorAll('svg[data-fig]:not([data-lista])').forEach((s, i) => {
    s.dataset.lista = 1;
    Figura.monta(s, s.dataset.fig, { estilo: estiloFig, pelo: s.dataset.pelo, tripa: 'tripa' in s.dataset, fija: 'fija' in s.dataset, t: 'fija' in s.dataset ? 0.9 : 0.4, desfase: i * 420, alto: s.dataset.alto || 106 });
  });
  /* una persona puede tener varios servicios: sits los lleva todos y sit es el que manda */
  const sitsDe = c => c.sits || [c.sit], SALUD = ['embarazo', 'posparto'];
  const tag = c => `<span class="tags">${sitsDe(c).map(k => `<span class="tag s-${e(k)}">${e(D.situaciones[k] || k)}</span>`).join('')}</span>`;
  const nombres = c => sitsDe(c).map(k => D.situaciones[k] || k).join(', ');
  const num = id => `<span class="num">N.º ${e(id)}</span>`;

  /* ---------- marco ---------- */
  const NAV_C = [['hoy', 'casa', 'Hoy'], ['semana', 'semana', 'Mi semana'], ['informes', 'informe', 'Informes'], ['mensajes', 'chat', 'Mensajes'], ['ficha', 'persona', 'Mi ficha']];
  const NAV_D = [['d-hoy', 'casa', 'Hoy'], ['d-mensajes', 'chat', 'Mensajes'], ['d-programa', 'mes', 'Programaciones'], ['d-clientes', 'gente', 'Clientes'], ['d-ejercicios', 'pesa', 'Ejercicios'], ['d-codigos', 'llave', 'Códigos'], ['d-servicios', 'lista', 'Servicios']];
  const NAV_A = [['a-inicio', 'casa', 'Resumen'], ['d-hoy', 'reloj', 'Hoy'], ['d-mensajes', 'chat', 'Mensajes'], ['d-programa', 'mes', 'Programaciones'], ['d-clientes', 'gente', 'Clientes'], ['d-ejercicios', 'pesa', 'Ejercicios'], ['d-codigos', 'llave', 'Códigos'], ['d-servicios', 'lista', 'Servicios'], ['a-web', 'web', 'Web'], ['a-cuentas', 'persona', 'Cuentas'], ['a-registro', 'informe', 'Actividad']].filter(x => WEB || x[0] !== 'a-web');
  const marca = `<a class="marca" href="${N ? './' : 'index.html'}" aria-label="Wom_Ray, inicio">Wom<i></i>Ray</a>`;

  function marco(v, cuerpo, dunia) {
    const c = cli(ui.yo), nav = (dunia ? (esA() ? NAV_A : NAV_D) : NAV_C).filter(x => x[0] !== 'd-programa' || window.WR_PROGRAMA);
    const activa = { 'd-cliente': 'd-clientes', 'd-editor': ui.edit && ui.edit.vuelve !== 'd-cliente' ? 'd-programa' : 'd-clientes', sesion: 'hoy', informe: 'hoy', 'a-ejercicio': 'd-ejercicios', 'a-servicio': 'd-servicios', 'd-chat': 'd-mensajes', 'd-semana': 'd-programa', 'd-guardados': 'd-programa' }[v] || v;
    const n = dunia ? { 'd-hoy': [D.avisos.length, 'pendientes'], 'd-mensajes': [D.sinLeer.length, 'sin leer'] } : { mensajes: [N ? D.nuevos : c.nuevos || 0, 'sin leer'] };
    return `<div class="app ${dunia ? `es-dunia${esA() ? ' es-admin' : ''}` : 'es-cliente'}${!dunia && c.simple ? ' es-simple' : ''}">
      <header class="cab">${marca}
        <nav aria-label="Secciones">${nav.map(([h, i, t]) => `<a href="#${h}"${activa === h ? ' aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${n[h] && n[h][0] ? `<b class="cuenta">${n[h][0]}<span class="oculto"> ${n[h][1]}</span></b>` : ''}</a>`).join('')}</nav>
        <div class="quien">${dunia ? `<strong>${e(N ? N.estado.nombre : 'Dunia')}</strong><span>${esA() ? 'Administración' : 'Entrenadora'}</span>` : `<strong>${e(c.lleva || c.nombre)}</strong><span>${c.lleva ? `Cuenta de ${e(c.nombre)} · ` : ''}N.º ${c.id}</span>`}${N ? `<div class="q-acc">${dunia ? '<a class="enl" href="#d-cuenta">Contraseña</a>' : ''}<button class="enl" data-a="salir">${ui.como ? 'Volver al panel' : 'Salir'}</button></div>` : ''}</div>
      </header>
      <main id="main" tabindex="-1">${cuerpo}</main></div>`;
  }
  const cabecera = (t, sub, der = '') => `<div class="tit"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${der}</div>`;

  /* ---------- alta ---------- */
  const PREG = {
    todas: ['¿Tienes dolor en el pecho o te falta el aire estando en reposo?*', '¿Te has desmayado o has perdido el equilibrio por un mareo este último año?', '¿Te está viendo un médico por algo ahora mismo?', '¿Tienes dolor o una lesión en huesos, articulaciones o músculos?', '¿Tomas alguna medicación a diario?'],
    embarazo: ['¿Has tenido sangrado, pérdida de líquido o contracciones regulares?*', '¿Te han hablado de placenta previa, preeclampsia o cuello del útero corto?*', '¿Esperas más de un bebé?'],
    posparto: ['¿Sigues sangrando mucho o tienes una pantorrilla hinchada o dolorida?*', '¿Te duele la cicatriz?', '¿Notas sensación de peso en la vagina o se te escapa la orina?'],
    personal: ['¿Tienes alergia al látex? Algunas bandas lo llevan.~', '¿Te has caído en los últimos seis meses?', '¿Te han dicho que evites algún movimiento?'],
  };
  /* * = señal de alarma. ~ = dato útil que no exige informe médico. */
  const limpia = q => q.replace(/[*~]$/, '');
  const preguntas = a => [...new Set([...PREG.todas, ...sitsDe(a).flatMap(k => PREG[k] || PREG.personal)])];
  const pideInforme = a => sitsDe(a).some(k => (a.pide ? a.pide[k] : k !== 'personal')) || preguntas(a).some((q, i) => a.resp['p' + i] === 'si' && !q.endsWith('~'));
  const PASOS = [['alta-cuenta', 'Tu cuenta'], ['alta-datos', 'Tus datos'], ['alta-salud', 'Tu salud'], ['alta-medico', 'Informe y permisos']];
  const altaBase = () => ({ cod: '', nombre: '', apellidos: '', email: '', quien: 'yo', nac: '', tel: '', emer: '', sits: ['personal'], circ: [], modo: 'No lo sé todavía', resp: {}, otros: '', archivo: '', luego: false, p1: false, p2: false, p3: false, p4: false });
  function alta(v, cuerpo) {
    const i = PASOS.findIndex(p => p[0] === v);
    return `<div class="puerta${v === 'entrar' || v === 'codigo' ? ' ini' : ''}"><header>${marca}${v === 'entrar' ? '' : '<a class="enl" href="#entrar">Ya tengo cuenta</a>'}</header>
      <main id="main" tabindex="-1" class="${i < 0 ? 'corta' : ''}">${i >= 0 ? `<ol class="pasos">${PASOS.map((p, k) => `<li class="${k < i ? 'hecho' : ''}"${k === i ? ' aria-current="step"' : ''}>${p[1]}</li>`).join('')}</ol>` : ''}${cuerpo}</main></div>`;
  }
  const campo = (id, t, o = {}) => `<label class="campo${o.ancho ? ' ancho' : ''}" for="${id}"><span>${t}</span><input id="${id}" name="${id}" type="${o.tipo || 'text'}" value="${e(o.v)}" ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.ph ? `placeholder="${e(o.ph)}"` : ''} ${o.req === 0 ? '' : 'required'}>${o.ayuda ? `<small>${o.ayuda}</small>` : ''}</label>`;
  const opcion = (name, val, t, sel, tipo = 'radio') => `<label class="op"><input type="${tipo}" name="${name}" value="${val}" ${sel ? 'checked' : ''}><span>${t}</span></label>`;

  const entraVideo = x => x.enlace ? `<a class="bot s" href="${e(x.enlace)}" target="_blank" rel="noopener noreferrer">${ic('video')}Entrar</a>` : N ? '' : `<button class="bot s" data-a="video">${ic('video')}Entrar</button>`;

  const fClave = `<form data-f="clave" class="fnotas">${campo('cl-n', 'Contraseña nueva', { tipo: 'password', auto: 'new-password', ayuda: 'Diez caracteres o más.' })}<button class="bot s">Cambiar contraseña</button></form>`;

  const V = {
    'd-cuenta': () => marco('d-cuenta', `${cabecera('Tu contraseña', 'Cámbiala si se la has dicho a alguien o si te la ha puesto otra persona.')}${fClave}`, 1),

    entrar: () => alta('entrar', `<form data-f="entrar"><h1>Entra en tu área</h1>
      ${campo('en-email', 'Correo electrónico', { tipo: 'email', v: N ? ui.correo : 'marta@ejemplo.es', auto: 'username' })}
      ${campo('en-pass', 'Contraseña', { tipo: 'password', v: N ? '' : 'maqueta-2027', auto: 'current-password' })}
      <p class="error" role="alert">${e(ui.fallo)}</p><button class="bot g">Entrar</button></form>
      <section class="prim"><h2>¿Es tu primera vez?</h2><p>Regístrate con el código que te ha dado Dunia.</p><a class="bot s g" href="#codigo">Tengo un código</a></section>`),

    codigo: () => alta('codigo', `<form data-f="codigo"><h1>Escribe el código que te ha dado Dunia</h1>
      <p>Lo tienes en el mensaje que te envió después de hablar. Si entraste desde su enlace, ya está puesto.</p>
      <label class="campo codigo" for="al-cod"><span>Código</span><input id="al-cod" name="cod" value="${e(ui.alta.cod)}" placeholder="${N ? 'WR-000000' : 'WR-0000'}" maxlength="27" autocomplete="off" autocapitalize="characters" spellcheck="false" required aria-describedby="cod-e"></label>
      <p class="error" id="cod-e" role="alert">${e(ui.alta.error)}</p>
      <button class="bot">Continuar</button>
      <p class="nota">${N ? '' : `En esta demostración funciona <button type="button" class="enl" data-a="pon-codigo">${D.codigos.find(c => c.e === 'Sin usar')?.c || 'crea uno en el panel de Dunia'}</button>. `}¿No tienes código? ${N ? 'Pídeselo a Dunia.' : '<a href="index.html#contacto">Pide una primera llamada</a>.'}</p></form>`),

    'alta-cuenta': () => { const a = ui.alta; return alta('alta-cuenta', `<form data-f="alta-cuenta"><h1>Hola${a.para ? `, ${e(a.para)}` : ''}. Crea tu cuenta</h1>
      ${a.tipo === 'entrenadora' ? '<p>Es una cuenta de entrenadora: verás el panel con todos los clientes.</p>' : `<fieldset><legend>¿Quién va a usar esta cuenta?</legend><div class="ops">${opcion('quien', 'yo', 'Yo, que soy quien entrena', a.quien === 'yo')}${opcion('quien', 'otra', 'Acompaño a otra persona', a.quien === 'otra')}</div></fieldset>`}
      <div class="rej">${campo('nombre', 'Nombre', { v: a.nombre || a.para, auto: 'given-name' })}${campo('apellidos', 'Apellidos', { v: a.apellidos, auto: 'family-name' })}
      ${campo('email', 'Correo electrónico', { tipo: 'email', v: a.email, auto: 'email', ph: 'nombre@correo.es' })}${campo('pass', 'Contraseña', { tipo: 'password', auto: 'new-password', ayuda: 'Diez caracteres o más.' })}</div>
      <p class="error" role="alert">${e(a.error)}</p>
      <div class="acc"><button class="bot">${a.tipo === 'entrenadora' ? 'Crear cuenta' : 'Siguiente'}</button></div></form>`); },

    'alta-datos': () => { const a = ui.alta; return alta('alta-datos', `<form data-f="alta-datos"><h1>${a.quien === 'otra' ? 'Datos de la persona que entrena' : 'Tus datos'}</h1>
      <div class="rej">${a.quien === 'otra' ? campo('persona', 'Su nombre', { v: a.persona }) : ''}${campo('nac', 'Fecha de nacimiento', { tipo: 'date', v: a.nac, auto: 'bday' })}${campo('tel', 'Teléfono', { tipo: 'tel', v: a.tel, auto: 'tel', ph: '600 000 000' })}
      ${campo('muni', 'Municipio donde vives', { v: a.muni, auto: 'address-level2' })}${campo('emer', 'A quién llamamos si pasa algo en una sesión', { v: a.emer, ph: 'Nombre y teléfono', ancho: 1 })}</div>
      <section class="tuserv"><h2>${sitsDe(a).length > 1 ? 'Tus servicios' : 'Tu servicio'}</h2>${tag(a)}<p>Es lo que hablaste con Dunia. Si hay algún error, díselo.</p></section>
      <fieldset><legend>¿Cómo prefieres entrenar?</legend><div class="ops">${['Con plan', 'En directo', 'Las dos cosas', 'No lo sé todavía'].map(t => opcion('modo', t, t, a.modo === t)).join('')}</div></fieldset>
      <fieldset><legend>¿Qué hay que tener en cuenta?</legend><div class="ops">${D.circunstancias.map(t => opcion('circ', t, t, a.circ.includes(t), 'checkbox')).join('')}</div></fieldset>
      <fieldset><legend>¿Qué tienes en casa?</legend><div class="ops">${['Silla firme', 'Esterilla', 'Bandas elásticas', 'Pelota grande', 'Mancuernas', 'Pesa rusa', 'Cajón o escalón', 'Nada todavía'].map((t, i) => opcion('mat', t, t, i < 2, 'checkbox')).join('')}</div></fieldset>
      <div class="acc"><a class="bot s" href="#alta-cuenta">Atrás</a><button class="bot">Siguiente</button></div></form>`); },

    'alta-salud': () => { const a = ui.alta, pr = preguntas(a); return alta('alta-salud', `<form data-f="alta-salud"><h1>${a.quien === 'otra' ? 'Su salud' : 'Tu salud'}</h1>
      <p>Algunas respuestas obligan a consultar con tu médico antes de entrenar. Si te está pasando ahora, llama al 112.</p>
      <div class="preg">${pr.map((q, i) => `<fieldset><legend>${limpia(q)}</legend><div class="ops">${opcion('p' + i, 'no', 'No', a.resp['p' + i] === 'no')}${opcion('p' + i, 'si', 'Sí', a.resp['p' + i] === 'si')}</div></fieldset>`).join('')}</div>
      <label class="campo ancho" for="otros"><span>Cualquier otra cosa que deba saber</span><textarea id="otros" name="otros" rows="3">${e(a.otros)}</textarea></label>
      <p class="error" role="alert">${e(a.error)}</p>
      <div class="acc"><a class="bot s" href="#alta-datos">Atrás</a><button class="bot">Siguiente</button></div></form>`); },

    'alta-medico': () => { const a = ui.alta; return alta('alta-medico', `<form data-f="alta-medico">${!pideInforme(a) ? '<h1>Permisos</h1><p>Con tus respuestas no hace falta informe médico. Solo quedan los permisos.</p>' : `<h1>Informe médico y permisos</h1>
      <p>Dunia necesita que tu médico${sitsDe(a).some(k => SALUD.includes(k)) ? ' o tu matrona' : ''} confirme que puedes hacer ejercicio. Vale un informe reciente o una nota firmada.</p>
      <label class="sube" for="archivo">${ic('archivo')}<strong>${a.archivo ? e(a.archivo) : 'Sube el informe'}</strong><small>${a.archivo ? 'Toca para cambiarlo' : 'PDF o foto'}</small><input id="archivo" type="file" accept=".pdf,image/*"></label>
      <label class="op larga"><input type="checkbox" name="luego" ${a.luego ? 'checked' : ''}><span>Todavía no lo tengo. Lo subiré después y empezaré cuando Dunia lo revise.</span></label>`}
      <fieldset class="permisos"><legend>Permisos</legend>
        <label class="op larga"><input type="checkbox" name="p1" ${a.p1 ? 'checked' : ''} required><span>Doy permiso a Dunia para usar <strong>mis datos de salud</strong> con el único fin de preparar y ajustar mis entrenamientos.</span></label>
        <label class="op larga"><input type="checkbox" name="p2" ${a.p2 ? 'checked' : ''} required><span>He leído la política de privacidad y las condiciones del servicio.</span></label>
        ${a.quien === 'otra' ? `<label class="op larga"><input type="checkbox" name="p4" ${a.p4 ? 'checked' : ''} required><span>Tengo autorización de la persona que entrena, o la represento legalmente, para dar estos datos.</span></label>` : ''}
        <label class="op larga"><input type="checkbox" name="p3" ${a.p3 ? 'checked' : ''}><span>Opcional: Dunia puede grabar las videollamadas para corregir la técnica.</span></label></fieldset>
      <p class="error" role="alert">${e(a.error)}</p>
      <div class="acc"><a class="bot s" href="#alta-salud">Atrás</a><button class="bot">Terminar</button></div></form>`); },

    'alta-lista': () => { const c = cli(ui.yo); return alta('alta-lista', `<section class="lista-fin"><h1>Ya estás dentro${c.lleva ? '' : `, ${e(c.nombre)}`}</h1>
      <p>Si tienes cualquier duda, escríbele a Dunia desde Mensajes. Lo de tu salud, cuéntaselo siempre ahí.</p>
      ${c.rojo ? `<p class="aviso grave">${ic('ojo')}<span>Una de tus respuestas necesita que la vea un médico antes de hacer ejercicio. Pide cita, y si te encuentras mal ahora, llama al 112. Dunia también ha recibido el aviso.</span></p>` : c.medico.ok === 1 ? '' : `<p class="aviso">${ic('ojo')}<span>${c.medico.ok === 2 ? 'Dunia tiene que revisar tu ficha antes de que empieces.' : 'Falta el informe médico. Puedes entrar, pero el plan se activa cuando lo subas y Dunia lo revise.'}</span></p>`}
      <a class="bot" href="#hoy">Entrar en mi área</a></section>`); },

    /* ---------- cliente ---------- */
    hoy: () => { const c = act();
      if (!c.t && !c.plan.length) return marco('hoy', `${cabecera(`Hola, ${e(c.lleva || c.nombre)}`, D.hoy.dia)}
        <section class="espera"><h2>Dunia está preparando tu plan</h2><ol class="ruta"><li class="hecho">Cuenta creada</li><li class="${c.medico.ok ? 'hecho' : 'ahora'}">${c.medico.ok ? 'Ficha recibida' : 'Falta el informe médico'}</li><li class="${c.medico.ok ? 'ahora' : ''}">Dunia lo revisa</li><li>Recibes tu primera sesión</li></ol>
        ${c.medico.ok ? '<p>Aparecerá aquí en cuanto esté. Mientras, puedes escribirle.</p><a class="bot s" href="#mensajes">Escribir a Dunia</a>' : '<p>Sin él no se puede activar tu plan. Una foto de la nota de tu médico sirve.</p><button class="bot" data-a="sube-informe">Subir el informe</button>'}</section>`);
      const cita = c.proxima ? `<section class="cita">${ic('video')}<div><h2>${e(c.proxima.t)}</h2><p>${e(c.proxima.dia)}, ${e(c.proxima.hora)}</p></div>${c.proxima.dia === 'Hoy' ? entraVideo(c.proxima) : ''}</section>` : '';
      if (!c.t) return marco('hoy', `${cabecera(`Hola, ${e(c.lleva || c.nombre)}`, D.hoy.dia)}<section class="espera"><h2>Esta semana no te queda ningún entrenamiento</h2><p>Cuando Dunia programe los siguientes, los verás aquí.</p><a class="bot s" href="#mensajes">Escribir a Dunia</a>${cita}</section>`);
      const toca = c.t.fecha === D.hoy.iso, hechoHoy = c.t.hecho;
      return marco('hoy', `${cabecera(`Hola, ${e(c.lleva || c.nombre)}`, D.hoy.dia + (c.sit === 'embarazo' || c.sit === 'posparto' ? ` · ${e(c.detalle)}` : ''))}
        <div class="dos"><section class="sesion-hoy">
          <div class="escena">${fig((c.plan[1] || c.plan[0]).ej, c.plan[1] || c.plan[0], c)}</div>
          <div class="sh-t"><h2>${e(c.sesion)}</h2><p>${c.plan.length} ${c.plan.length === 1 ? 'ejercicio' : 'ejercicios'}, ${c.minutos} minutos${toca ? '' : `. Te toca el ${diaLargo(c.t.fecha).toLowerCase()}`}${c.lleva ? `. Ponte delante de ${e(c.nombre)}` : ''}</p>
          ${hechoHoy ? `<p class="hecho-t">${ic('ok')}Hecha. Dunia ya tiene tu informe.</p>${frase(c)}` : `<div class="sh-b">${toca ? '<a class="bot g" href="#sesion" data-a="empieza">Empezar la sesión</a>' : `<button class="bot g" data-a="adelanta" data-id="${e(c.t.id)}">Hacerla hoy</button>`}${toca ? `<button class="enl" data-a="hoyno">${c.lleva ? 'Hoy no puede entrenar' : 'Hoy no puedo entrenar'}</button>` : ''}</div>`}</div>
          <ol class="mini">${c.plan.map(p => `<li>${fig(p.ej, p, c, 'data-fija')}<div><strong>${e(D.ejercicios[p.ej].n)}</strong><span>${p.series} × ${e(p.reps)} · ${e((D.bases[p.base] || '').toLowerCase())}</span></div></li>`).join('')}</ol></section>
        <aside>
          ${c.notaPlan ? `<section class="nota-d"><h2>Qué cambia y por qué</h2><p>${e(c.notaPlan)}</p><footer>Dunia</footer></section>` : ''}
          ${cita}
          <section class="parar"><h2>${ic('ojo')}${!SALUD.includes(c.sit) ? 'Para la sesión si' : 'Para y llama a tu matrona o ve a urgencias si'}</h2><ul>${parar(c).map(x => `<li>${x}</li>`).join('')}</ul><p><strong>Dolor en el pecho o falta de aire que no se pasa: 112.</strong></p></section>
        </aside></div>`); },

    sesion: () => { const c = act(); if (!c.t || c.t.fecha !== D.hoy.iso) return V.hoy();
      const s = ui.ses && ui.ses.i < c.plan.length ? ui.ses : (ui.ses = { i: 0, serie: 1, mol: {} }), p = c.plan[s.i], E = D.ejercicios[p.ej];
      return marco('sesion', `<div class="toca"><div class="barra-s"><a class="enl" href="#hoy">${ic('izq')}Salir</a><ol aria-label="Ejercicio ${s.i + 1} de ${c.plan.length}">${c.plan.map((_, k) => `<li class="${k < s.i ? 'hecho' : k === s.i ? 'ahora' : ''}"></li>`).join('')}</ol><span>${s.i + 1} de ${c.plan.length}</span></div>
        <div class="toca-c"><div class="escena">${fig(p.ej, p, c)}</div>
        <div class="toca-t">${c.simple ? `<h1>${e(p.simple || E.n)}</h1><p class="rep">${e(p.reps)} veces</p><p class="para-a"><strong>Para ${e(c.lleva)}:</strong> ${e(p.nota)}</p>` : `<h1>${e(E.n)}</h1><p class="rep">${e(p.reps)}${/^\d+$/.test(p.reps) ? ' repeticiones' : ''}</p>
          <ol class="pasos-e">${E.pasos.map(x => `<li>${e(x)}</li>`).join('')}</ol>
          <dl><div><dt>Cómo</dt><dd>${e(D.bases[p.base])}</dd></div><div><dt>Con qué</dt><dd>${e(p.mat)}</dd></div><div><dt>Descanso</dt><dd>${p.des} segundos</dd></div></dl>
          ${p.nota ? `<p class="nota-e"><strong>Dunia:</strong> ${e(p.nota)}</p>` : ''}`}
          <div class="series" aria-label="Series">${Array.from({ length: p.series }, (_, k) => `<span class="${k < s.serie - 1 ? 'hecho' : k === s.serie - 1 ? 'ahora' : ''}">Serie ${k + 1}</span>`).join('')}</div>
          <div class="acc"><button class="bot g" data-a="serie">${s.serie < p.series ? `Serie ${s.serie} hecha` : s.i < c.plan.length - 1 ? 'Siguiente ejercicio' : 'Terminar'}</button>
          <button class="bot s${s.mol[s.i] ? ' puesto' : ''}" data-a="molesta" aria-pressed="${!!s.mol[s.i]}">${s.mol[s.i] ? 'Apuntado: me molesta' : 'Me molesta'}</button></div>
          ${c.informes.length && !c.simple ? `<p class="ultv">En la última sesión: esfuerzo ${c.informes.at(-1).e}${c.informes.at(-1).m ? ` y molestia ${c.informes.at(-1).m} en ${e((c.informes.at(-1).z || 'una zona sin indicar').toLowerCase())}${c.informes.at(-1).en ? `, con «${e(c.informes.at(-1).en)}»` : ''}` : ', sin molestias'}. Se guarda automáticamente al acabar cada serie.</p>` : ''}
          ${s.mol[s.i] ? '<p class="aviso">' + ic('ojo') + '<span>Déjalo aquí y pasa al siguiente. Dunia lo verá en el informe y lo cambiará.</span></p>' : ''}
        </div></div>
        <div class="stop${ui.para ? ' abierta' : ''}"><button class="bot p" data-a="para" aria-expanded="${!!ui.para}">${ic('ojo')}${c.lleva ? 'Parar, no se encuentra bien' : 'Parar, no me encuentro bien'}</button>
        ${ui.para ? `<div class="stop-c" role="alert"><h2>Deja el ejercicio y siéntate</h2><p>Llama al <a href="tel:112">112</a> si hay dolor en el pecho, desmayo, falta de aire que no se pasa o sangrado abundante. Dunia no atiende urgencias.</p><p>Si es otra cosa, para por hoy y cuéntaselo en el informe.</p><a class="bot s" href="#informe">Terminar aquí y hacer el informe</a></div>` : ''}</div></div>`); },

    informe: () => { const c = act(), s = ui.ses || { mol: {} }; const f = ui.inf || (ui.inf = { e: 5, m: Object.keys(s.mol).length ? 3 : 0, z: '', n: '', s: 'Bien' });
      const quien = c.lleva ? c.nombre : '';
      return marco('informe', `<form class="inf" data-f="informe">${cabecera(quien ? `¿Cómo le ha ido a ${e(quien)}?` : '¿Cómo ha ido?', 'Con esto Dunia prepara la próxima.')}${s.fin ? frase(c) : ''}
        <fieldset class="esc"><legend>Esfuerzo</legend><div class="reg"><input type="range" name="e" min="0" max="10" value="${f.e}" aria-describedby="e-t" style="--v:${f.e * 10}%"><output id="e-t">${f.e}, ${ESF[f.e]}</output></div></fieldset>
        <fieldset class="esc"><legend>Molestia o dolor</legend><div class="reg"><input type="range" name="m" min="0" max="10" value="${f.m}" aria-describedby="m-t" style="--v:${f.m * 10}%"><output id="m-t">${f.m}, ${mol(f.m)}</output></div>
          ${Object.keys(s.mol).length ? `<p>Marcaste molestia en: ${Object.keys(s.mol).map(i => e(D.ejercicios[c.plan[i].ej].n)).join(', ')}.</p>` : ''}
          <div class="ops" id="zonas" ${f.m > 0 ? '' : 'hidden'}>${['Espalda baja', 'Hombro', 'Rodilla', 'Cadera', 'Abdomen', 'Suelo pélvico', 'Cabeza', 'Otra'].map(z => opcion('z', z, z, f.z === z)).join('')}</div></fieldset>
        <fieldset><legend>${quien ? '¿Cómo estaba hoy?' : '¿Cómo has dormido?'}</legend><div class="ops">${(quien ? ['Tranquila', 'Cansada', 'Inquieta'] : ['Bien', 'Regular', 'Mal']).map((x, i) => opcion('s', x, x, f.s === x || (quien && i === 0))).join('')}</div></fieldset>
        <label class="campo ancho" for="inf-n"><span>Algo que quieras contarle</span><textarea id="inf-n" name="n" rows="3" placeholder="${quien ? 'Se cansó en la última, le gustó la música…' : 'En la tercera serie noté…'}">${e(f.n)}</textarea></label>
        <div class="acc"><button class="bot g">Enviar a Dunia</button></div></form>`); },

    semana: () => { const c = cli(ui.yo), l = Array.from({ length: 8 - nDia(D.hoy.iso) }, (_, i) => suma(D.hoy.iso, i)), queda = c.semana.some(x => x.fecha >= D.hoy.iso);
      return marco('semana', `${cabecera('Mi semana', l.length > 1 ? `De hoy al domingo ${fch(l.at(-1), { day: 'numeric', month: 'long' })}` : diaLargo(l[0]))}
        <ol class="sem" style="--d:${l.length}">${l.map((f, i) => { const t = c.semana.find(x => x.fecha === f); return `<li class="${i ? '' : 'es-hoy '}${t ? (t.hecho ? 'hecho' : 'toca-d') : ''}"><span>${i ? DIAS[nDia(f) - 1] : 'hoy'}<b>${+f.slice(8)}</b></span>${t ? `<div><strong>${e(t.nombre)}</strong><p>${t.minutos} min</p>${t.hecho ? `<p class="hecho-t">${ic('ok')}Hecha</p>` : i ? `<button class="enl" data-a="mueve" data-id="${e(t.id)}">Mover de día</button>` : '<a class="bot" href="#sesion" data-a="empieza">Empezar</a>'}</div>` : '<div class="desc">Descanso</div>'}</li>`; }).join('')}</ol>${queda ? '' : '<p class="vacio">No te quedan entrenamientos esta semana. Los de la próxima saldrán aquí el lunes.</p>'}
        ${c.proxima ? `<section class="cita">${ic('video')}<div><h2>${e(c.proxima.t)} con Dunia</h2><p>${e(c.proxima.dia)}, ${e(c.proxima.hora)}</p></div>${c.proxima.dia === 'Hoy' ? entraVideo(c.proxima) : '<button class="bot s" data-a="cambia-cita">Pedir otro día</button>'}</section>` : ''}`); },

    informes: () => { const c = cli(ui.yo); return marco('informes', `${cabecera('Mis informes', 'Lo que has contado después de cada sesión')}${c.informes.length ? grafico(c) + listaInf(c) : '<p class="vacio">Aquí verás cada informe después de tu primera sesión.</p>'}`); },

    mensajes: () => { const c = cli(ui.yo); return marco('mensajes', `${cabecera('Mensajes', 'Dunia contesta de lunes a viernes. Si es una urgencia, llama al 112.')}${chat(c, 0)}`); },

    ficha: () => { const c = cli(ui.yo); return marco('ficha', `${cabecera(c.lleva ? `Ficha de ${e(c.nombre)}` : 'Mi ficha', '')}
        <div class="dos par"><section class="bloque"><h2>Informe médico</h2><p class="${c.medico.ok === 1 ? 'hecho-t' : 'aviso'}">${ic(c.medico.ok === 1 ? 'ok' : 'ojo')}<span>${e(c.medico.t)}</span></p><button class="bot s" data-a="sube-informe">Subir ${c.ficha && c.ficha.informe_ruta ? 'uno nuevo' : 'informe'}</button></section>
        <section class="bloque"><h2>Lo que Dunia tiene en cuenta</h2><ul>${c.cuenta.map(x => `<li>${e(x)}</li>`).join('')}</ul><p>¿Falta algo o ha cambiado? <a href="#mensajes">Escríbeselo</a>.</p></section>
        ${N ? `<section class="bloque"><h2>Contraseña</h2>${fClave}</section>` : ''}
        <section class="bloque"><h2>Mis datos</h2><p>Solo los veis tú y Dunia${c.lleva ? `, y ${e(c.lleva)}, que lleva la cuenta` : ''}. Puedes pedir una copia, corregirlos o borrarlos cuando quieras.</p><div class="acc"><button class="bot s" data-a="copia-datos">Pedir una copia</button><button class="enl" data-a="borra-datos">Darme de baja</button></div>${ui.baja ? '<div class="aviso grave"><div><p><strong>Se borrarán tu cuenta, tu ficha, tus informes y tus mensajes. No se puede deshacer.</strong></p><div class="acc"><button class="bot p" data-a="baja-si">Sí, borrarlo todo</button><button class="bot s" data-a="borra-datos">No, me quedo</button></div></div></div>' : ''}</section></div>`); },

    /* ---------- Dunia ---------- */
    'd-hoy': () => marco('d-hoy', `${cabecera('Hoy', D.hoy.dia, '<a class="bot" href="#d-codigos">' + ic('mas') + 'Nuevo cliente</a>')}
      <div class="dos"><section><h2>Pendiente de ti</h2>${D.avisos.length ? `<ul class="avisos">${D.avisos.map((a, i) => { const c = cli(a.id); return `<li class="a-${a.tipo}">${ic({ molestia: 'ojo', medico: 'archivo', facil: 'sube', nuevo: 'persona', informe: 'informe', mensaje: 'chat', ausencia: 'reloj', baja: 'quita' }[a.tipo])}<div><strong>${e(a.t)}</strong><p>${e(a.s)}</p><span>${num(a.id)} ${tag(c)}</span></div><button class="bot s" data-a="atiende" data-i="${i}">${e(a.acc)}</button></li>`; }).join('')}</ul>` : '<p class="vacio">Nada pendiente. Los informes nuevos aparecerán aquí.</p>'}</section>
      <aside>${D.llamadas.length ? `<section><h2>Llamadas reservadas</h2><ol class="llam">${D.llamadas.map(x => `<li><div><strong>${e(x.nombre)}</strong><p>${e(x.dia)}, ${e(x.hora)}</p><a href="tel:${e(x.tel.replace(/[^0-9+]/g, ''))}">${e(x.tel)}</a></div><button class="bot s" data-a="llamada" data-id="${e(x.id)}">Hecha</button></li>`).join('')}</ol></section>` : ''}
      <section><h2>Agenda</h2>${D.agenda.length ? '' : '<p class="vacio">Hoy no tienes sesiones en directo.</p>'}<ol class="agenda">${D.agenda.map(a => { const c = cli(a.id); return `<li class="${a.hecho ? 'hecho' : ''}"><time>${a.h}</time><div><strong>${e(c.nombre)}</strong><p>${e(a.t)}</p></div>${a.hecho ? ic('ok') : entraVideo(a)}</li>`; }).join('')}</ol></section>
      <section><h2>Entrenan hoy por su cuenta</h2><ul class="hoyen">${D.clientes.filter(c => c.semana.some(x => x.fecha === D.hoy.iso) && !D.agenda.some(a => a.id === c.id)).map(c => `<li><a href="#d-cliente" data-a="abre" data-id="${c.id}">${e(c.nombre)}</a><span>${c.semana.find(x => x.fecha === D.hoy.iso).hecho ? 'Hecha' : 'Sin empezar'}</span></li>`).join('')}</ul></section></aside></div>`, 1),

    'd-clientes': () => { const q = ui.busca.toLowerCase(), l = D.clientes.filter(c => (!ui.filtro || sitsDe(c).includes(ui.filtro)) && (!q || `${c.nombre} ${c.apellidos} ${c.id}`.toLowerCase().includes(q)));
      return marco('d-clientes', `${cabecera('Clientes', `${D.clientes.length} en total`, '<a class="bot" href="#d-codigos">' + ic('mas') + 'Nuevo cliente</a>')}
      <div class="filtros"><label class="busca" for="q">${ic('busca')}<input id="q" type="search" placeholder="Nombre o número" value="${e(ui.busca)}" aria-label="Buscar por nombre o número"></label><div class="ops">${opcion('filtro', '', 'Todos', !ui.filtro)}${Object.entries(D.situaciones).filter(([k]) => D.clientes.some(c => sitsDe(c).includes(k))).map(([k, t]) => opcion('filtro', k, e(t), ui.filtro === k)).join('')}</div></div>
      <div class="tabla"><table><thead><tr><th>N.º</th><th>Cliente</th><th>Servicio</th><th>Salud</th><th>Último informe</th><th>Esta semana</th></tr></thead><tbody>${l.map(c => { const u = c.informes.at(-1); return `<tr><td data-l="N.º">${c.id}</td><td data-l="Cliente"><a href="#d-cliente" data-a="abre" data-id="${c.id}">${e(c.nombre)} ${e(c.apellidos)}</a>${c.ejemplo ? '<small>Ejemplo inventado</small>' : ''}</td><td data-l="Servicio">${tag(c)}<small>${e(c.detalle)}</small></td><td data-l="Salud" class="${c.medico.ok === 1 ? '' : 'mal'}">${e(c.medico.t)}</td><td data-l="Último informe">${u ? `${u.f}<small>Esfuerzo ${u.e}${u.m ? `, molestia ${u.m}` : ''}</small>` : 'Ninguno'}</td><td data-l="Esta semana">${c.semana.length ? `${c.semana.filter(x => x.hecho).length} de ${c.semana.length}` : 'Sin programar'}</td></tr>`; }).join('')}</tbody></table>${l.length ? '' : '<p class="vacio">Nadie con ese nombre o número. Prueba con otra búsqueda.</p>'}</div>${N && D.clientes.some(c => c.ejemplo) ? `<p class="nota">Hay clientes inventados para que veas cómo funciona el panel. <button class="enl" data-a="borra-ejemplos">${ui.borraEj ? 'Pulsa otra vez para quitarlos' : 'Quitar los ejemplos'}</button></p>` : ''}`, 1); },

    'd-mensajes': () => bandeja(null),
    'd-chat': () => bandeja(cli(ui.ver)),

    'd-cliente': () => { const c = cli(ui.ver), t = ui.tab; return marco('d-cliente', `<a class="enl vuelve" href="#d-clientes">${ic('izq')}Clientes</a>
      ${cabecera(`${e(c.nombre)} ${e(c.apellidos)}`, `${num(c.id)} ${tag(c)} <span>${e(c.detalle)}</span>`, `<div class="acc">${esA() ? '<button class="bot s" data-a="mira">Ver su área</button>' : ''}` + (c.medico.ok === 1 ? `<a class="bot" href="#d-editor" data-a="edita">${c.plan.length ? 'Ajustar sesión' : 'Preparar sesión'}</a>` : `<button class="bot" data-a="valida">${c.medico.ok === 2 ? 'Dar por buena la ficha' : 'Marcar informe como recibido'}</button>`) + '</div>')}
      <section class="cuenta-c"><h2>${ic('ojo')}No olvidar</h2><ul>${c.cuenta.map(x => `<li>${e(x)}</li>`).join('')}</ul></section>
      <div class="tabs" role="tablist">${[['plan', 'Plan'], ['informes', 'Informes'], ['salud', 'Ficha de salud'], ['mensajes', 'Mensajes'], ...(esA() ? [['datos', 'Datos y permisos']] : [])].map(([k, n]) => `<button role="tab" aria-selected="${t === k}" data-a="tab" data-t="${k}">${n}</button>`).join('')}</div>
      <div role="tabpanel">${t === 'plan' ? (c.plan.length ? `<h2>${e(c.sesion)}</h2><p>Última sesión que le has mandado, ${c.minutos} minutos</p><ol class="mini gr">${c.plan.map(p => `<li>${fig(p.ej, p, c, 'data-fija')}<div><strong>${e(D.ejercicios[p.ej].n)}</strong><span>${p.series} × ${e(p.reps)} · ${e((D.bases[p.base] || '').toLowerCase())}</span><span>${e(p.mat)}</span></div></li>`).join('')}</ol>${c.frase ? `<p class="nota"><strong>Frase para el final:</strong> ${e(c.frase)}</p>` : ''}` : `<p class="vacio">${c.medico.ok === 1 ? 'Todavía no tiene plan.' : 'El plan se podrá activar cuando su ficha esté revisada.'}</p>`) + suSemana(c) + (N ? citas(c) : '') + (esA() ? X.planes(c) : '')
        : t === 'datos' && esA() ? X.datos(c)
        : t === 'informes' ? (c.informes.length ? grafico(c) + listaInf(c) : '<p class="vacio">Aún no ha enviado ninguno.</p>')
        : t === 'salud' ? `<dl class="fs"><div><dt>${sitsDe(c).length > 1 ? 'Servicios' : 'Servicio'}</dt><dd>${tag(c)}</dd></div><div><dt>Circunstancias</dt><dd>${e(c.detalle)}</dd></div><div><dt>Informe médico</dt><dd>${e(c.medico.t)}</dd></div><div><dt>Cómo trabajáis</dt><dd>${e(c.modo)}</dd></div>${c.lleva ? `<div><dt>Lleva la cuenta</dt><dd>${e(c.lleva)}</dd></div>` : ''}${c.resp ? `<div><dt>Respuestas con un sí</dt><dd>${c.resp.length ? c.resp.map(e).join('<br>') : 'Ninguna'}</dd></div>` : ''}${datosFicha(c)}<div><dt>No olvidar</dt><dd><form data-f="notas" class="fnotas"><label class="oculto" for="nt">Notas, una por línea</label><textarea id="nt" name="nt" rows="4">${e(c.cuenta.join('\n'))}</textarea><button class="bot s">Guardar notas</button></form></dd></div></dl>` : (esA() ? '<p class="nota pri">Lo que escribas aquí le llega firmado por Dunia.</p>' : '') + chat(c, 1)}</div>`, 1); },

    'd-editor': () => { const c = edC(); if (!c.molde && (!ui.edit || ui.edit.id !== c.id)) ui.edit = nuevaEd(c);
      const E = ui.edit, u = c.informes.at(-1), q = ui.catBusca.toLowerCase();
      return marco('d-editor', `<a class="enl vuelve" href="#${E.vuelve}">${ic('izq')}${E.vuelve === 'd-cliente' ? e(c.nombre) : 'Programaciones'}</a>
      ${c.molde ? cabecera(E.gid ? 'Cambiar entrenamiento' : 'Entrenamiento para guardar', 'No es de nadie todavía. Se lo pondrás a quien quieras.') : cabecera(E.vuelve === 'd-cliente' ? 'Ajustar sesión' : `Entrenamiento de ${e(c.nombre)}`, `${num(c.id)} ${tag(c)} <span>${e(c.detalle)}</span>`)}
      <div class="editor"><section class="cat"><h2>Añadir</h2><label class="busca" for="cq">${ic('busca')}<input id="cq" type="search" placeholder="Remo, piernas…" value="${e(ui.catBusca)}" aria-label="Buscar ejercicio"></label>
        <ul>${Object.entries(D.ejercicios).filter(([, x]) => !x.oculto && (!q || `${x.n} ${x.zona}`.toLowerCase().includes(q))).map(([k, x]) => `<li><button data-a="anade" data-e="${k}">${fig(k, x.bases[0], null, 'data-fija')}<span><strong>${e(x.n)}</strong><small>${e(x.zona)}</small></span>${ic('mas')}</button></li>`).join('')}</ul></section>
      <section class="hoja">${!c.molde && X.trae ? X.trae(c) : ''}<label class="campo ancho" for="ed-n"><span>Nombre de la sesión</span><input id="ed-n" maxlength="80" value="${e(E.sesion)}"></label>
        <ol>${E.plan.map((p, i) => { const x = D.ejercicios[p.ej], al = alerta(c, p); return `<li><div class="h-f">${fig(p.ej, p, c)}</div><div class="h-c"><div class="h-t"><h3>${e(x.n)}</h3><span><button data-a="sube" data-i="${i}" aria-label="Subir ${e(x.n)}" ${i ? '' : 'disabled'}>${ic('sube')}</button><button data-a="baja" data-i="${i}" aria-label="Bajar ${e(x.n)}" ${i < E.plan.length - 1 ? '' : 'disabled'}>${ic('baja')}</button><button data-a="quita" data-i="${i}" aria-label="Quitar ${e(x.n)}">${ic('quita')}</button></span></div>
          <div class="ops bases" role="group" aria-label="Cómo lo hace">${x.bases.map(b => `<button class="op-b" data-a="base" data-i="${i}" data-b="${b}" aria-pressed="${p.base === b}">${D.bases[b]}</button>`).join('')}</div>
          <div class="h-n"><label>Series<span class="paso"><button data-a="menos" data-i="${i}" aria-label="Una serie menos">−</button><b>${p.series}</b><button data-a="mas" data-i="${i}" aria-label="Una serie más">+</button></span></label><label>Repeticiones<input data-k="reps" data-i="${i}" value="${e(p.reps)}"></label><label>Descanso, s<input data-k="des" data-i="${i}" inputmode="numeric" value="${p.des}"></label><label class="mat">Material<input data-k="mat" data-i="${i}" value="${e(p.mat)}"></label></div>
          <label class="h-nota">${c.molde ? 'Nota' : `Nota para ${e(c.lleva || c.nombre)}`}<input data-k="nota" data-i="${i}" value="${e(p.nota)}" placeholder="Opcional"></label>${al ? `<p class="aviso">${ic('ojo')}<span>${al}</span></p>` : ''}</div></li>`; }).join('')}</ol>${E.plan.length ? '' : '<p class="vacio">Añade el primer ejercicio desde la lista.</p>'}</section>
      <aside>${c.cuenta.length ? `<section class="cuenta-c"><h2>${ic('ojo')}No olvidar</h2><ul>${c.cuenta.map(x => `<li>${e(x)}</li>`).join('')}</ul></section>` : ''}
        ${u ? `<section class="ult"><h2>Último informe</h2><p>${u.f}. Esfuerzo ${u.e}${u.m ? `, molestia ${u.m} en ${e((u.z || 'zona sin indicar').toLowerCase())}` : ', sin molestias'}.</p>${u.n ? `<blockquote>${e(u.n)}</blockquote>` : ''}</section>` : ''}
        <section class="envia">${c.molde ? X.paraQue() : `${X.dias ? X.dias(c) : ''}<label class="campo" for="ed-nota"><span>Cuéntale qué cambia y por qué</span><textarea id="ed-nota" rows="4" placeholder="Opcional. Le llega como mensaje">${e(E.nota)}</textarea></label>`}<label class="campo" for="ed-frase"><span>Frase para el final</span><textarea id="ed-frase" rows="2" maxlength="240" placeholder="Opcional">${e(E.frase)}</textarea><small>${c.molde ? 'La verá quien lo haga, al terminar.' : 'La verá al terminar la sesión.'}</small></label><button class="bot g" data-a="envia" ${E.plan.length ? '' : 'disabled'}>${c.molde ? 'Guardar entrenamiento' : `Enviar a ${e(c.lleva || c.nombre)}`}</button></section></aside></div>`, 1); },

    'd-ejercicios': () => { const b = Object.keys(D.bases); return marco('d-ejercicios', `${cabecera('Ejercicios', 'Cada ejercicio, en todas las formas en que lo puedes mandar', esA() ? '<button class="bot" data-a="a-ej">' + ic('mas') + 'Nuevo ejercicio</button>' : '')}
      <div class="tabla matriz"><table><thead><tr><th>Ejercicio</th>${b.map(k => `<th>${D.bases[k]}</th>`).join('')}</tr></thead><tbody>${Object.entries(D.ejercicios).filter(([, x]) => esA() || !x.oculto).map(([k, x]) => `<tr><th scope="row">${esA() ? `<button class="enl" data-a="a-ej" data-e="${e(k)}">${e(x.n)}</button>` : e(x.n)}<small>${e(x.zona)}${x.oculto ? '. Oculto' : ''}</small></th>${b.map(z => `<td data-l="${D.bases[z]}" class="${x.bases.includes(z) ? '' : 'no'}">${x.bases.includes(z) ? fig(k, z, null, 'data-fija') : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="nota">En la web real, cada casilla llevará además un vídeo corto grabado por Dunia.</p>`, 1); },

    'd-servicios': () => marco('d-servicios', `${cabecera('Servicios', 'Decide cómo ofreces cada uno', esA() ? '<button class="bot" data-a="srv-ed">' + ic('mas') + 'Nuevo servicio</button>' : '')}
      <div class="tabla serv"><table><thead><tr><th>Servicio</th>${Object.values(D.modalidades).map(m => `<th>${m}</th>`).join('')}</tr></thead><tbody>${D.servicios.map((s, i) => s.activo === false && !esA() ? '' : `<tr><th scope="row">${esA() ? `<button class="enl" data-a="srv-ed" data-k="${e(s.sit)}">${e(D.situaciones[s.sit])}</button>${s.activo ? s.informe ? '<small>Pide informe médico</small>' : '' : '<small>Retirado</small>'}` : e(D.situaciones[s.sit])}</th>${Object.entries(D.modalidades).map(([k, m]) => `<td data-l="${m}"><button class="inter" role="switch" aria-checked="${!!s[k]}" aria-label="${m} para ${e(D.situaciones[s.sit])}" data-a="modalidad" data-i="${i}" data-m="${k}"><i></i><span>${s[k] ? 'Sí' : 'No'}</span></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="nota">Algunas comunidades piden que la profesional esté presente en ciertos casos, como el embarazo. Si te afecta, apaga aquí el plan a distancia${esA() && WEB ? ' y cambia el texto en <a href="#a-web">Web</a>' : ''}.</p>`, 1),

    'd-codigos': () => { const n = ui.nuevo; return marco('d-codigos', `${cabecera('Códigos', 'Cada código sirve para una sola persona y caduca a los 14 días')}
      <div class="dos"><section><h2>Crear un código</h2><form data-f="nuevo-codigo" class="nc">${campo('nc-n', '¿Para quién es?', { ph: 'Nombre', v: ui.nc && ui.nc.para })}${esA() ? `<fieldset><legend>Tipo de cuenta</legend><div class="ops">${opcion('tipo', 'cliente', 'Cliente', !ui.nc || ui.nc.tipo !== 'entrenadora')}${opcion('tipo', 'entrenadora', 'Entrenadora', ui.nc && ui.nc.tipo === 'entrenadora')}</div></fieldset>` : ''}<fieldset class="srv"><legend>Servicios</legend><p>Puedes marcar varios.</p><div class="ops">${D.servicios.filter(x => x.activo !== false).map(x => opcion('sit', e(x.sit), e(D.situaciones[x.sit]), ui.nc && ui.nc.sits.includes(x.sit), 'checkbox')).join('')}${esA() && !ui.srv ? `<button type="button" class="op-b" data-a="srv-abre">${ic('mas')}Otro servicio</button>` : ''}</div>${esA() && ui.srv ? X.servicioRapido() : ''}</fieldset><p class="error" role="alert">${e(ui.ncE)}</p><button class="bot">Crear código</button></form><form id="fsrv" data-f="srv"></form>
        ${n ? `<div class="carne cod"><span>Código para ${e(n.para)}${n.tipo === 'entrenadora' ? '' : `. ${e(nombres(n))}`}</span><strong>${n.c}</strong><p>${N ? e(enlace(n.c)) : `womray.es/alta/${n.c.toLowerCase()}`}</p><div class="acc"><button class="bot s" data-a="copia" data-t="${n.c}">${ic('copia')}Copiar código</button><button class="bot s" data-a="copia" data-t="Hola, ${e(n.para)}. ${esA() ? '' : 'Soy Dunia. '}Entra en ${N ? e(enlace(n.c)) : `womray.es/alta/${n.c.toLowerCase()}`} ${n.tipo === 'entrenadora' ? 'y crea tu cuenta de entrenadora.' : 'y rellena tu ficha con calma. Tardas unos diez minutos.'}">${ic('chat')}Copiar mensaje</button></div></div>` : ''}</section>
      <aside><h2>Últimos códigos</h2><ul class="cods">${D.codigos.map(k => `<li class="${k.e === 'Sin usar' ? '' : 'gris'}"><code>${k.c}</code><div><strong>${e(k.para)}</strong><p>${k.tipo === 'entrenadora' ? 'Entrenadora' : e(nombres(k))}. ${e(k.f)}${esA() && k.e === 'Sin usar' ? `. Caduca el ${e(k.caduca)}` : ''}</p></div><span>${k.e}${k.id ? `, N.º ${k.id}` : ''}${N && k.e === 'Sin usar' ? ` <button class="enl" data-a="anula" data-c="${e(k.c)}">Anular</button>` : ''}</span></li>`).join('')}</ul></aside></div>`, 1); },
  };


  /* ---------- trozos ---------- */
  const ESF = ['nada', 'muy suave', 'suave', 'cómodo', 'algo de trabajo', 'moderado', 'exigente', 'duro', 'muy duro', 'casi al límite', 'al límite'];
  const mol = n => (n === 0 ? 'ninguna' : n < 3 ? 'ligera' : n < 5 ? 'clara' : n < 8 ? 'fuerte' : 'muy fuerte');
  const PARAR = {
    embarazo: ['Sangras o pierdes líquido', 'Tienes contracciones regulares o dolorosas', 'Te mareas o tienes un dolor de cabeza fuerte', 'Te duele o se te hincha una pantorrilla'],
    posparto: ['Notas peso o bulto en la vagina', 'Vuelve el sangrado', 'Te duele la cicatriz', 'Te mareas'],
  };
  const parar = c => { if (c.simple) return ['Se agobia o dice que no', 'Se queja de dolor', 'Pierde el equilibrio', 'Le falta el aire']; const l = sitsDe(c).flatMap(k => PARAR[k] || []); return l.length ? [...new Set(l)] : ['Te mareas', 'Un dolor va a más', 'Notas un tirón o un chasquido']; };
  const alerta = (c, p) => D.ejercicios[p.ej].bocaArriba && sitsDe(c).includes('embarazo') ? `${c.molde ? 'Es para embarazo.' : `${e(c.nombre)} está embarazada.`} Este ejercicio es tumbada boca arriba.` : c.cuenta.some(x => /látex/i.test(x)) && /banda/i.test(p.mat) && !/sin látex/i.test(p.mat) ? `${e(c.nombre)} tiene alergia al látex. Indica «sin látex» en el material.` : c.silla && p.base !== 'ruedas' ? `${e(c.nombre)} usa silla de ruedas. Revisa cómo lo hace.` : '';

  function grafico(c) {
    const l = c.informes.slice(-10);
    return `<figure class="graf"><figcaption>Esfuerzo de cada sesión, de 0 a 10</figcaption><div class="g-c" style="--n:${l.length}">${l.map(r => `<button class="g-b${r.m ? ' con' : ''}" style="--v:${r.e * 10}%" aria-label="${r.f}: esfuerzo ${r.e}${r.m ? `, molestia ${r.m} en ${e(r.z)}` : ', sin molestia'}"><i></i><span class="g-t">Esfuerzo ${r.e}<br>${r.m ? `Molestia ${r.m}, ${e((r.z || '').toLowerCase())}` : 'Sin molestia'}</span>${r.m ? `<em>${ic('ojo')}${r.m}</em>` : ''}<small>${r.f}</small></button>`).join('')}</div><p class="g-l">${ic('ojo')}Sesión con molestia, también de 0 a 10</p></figure>`;
  }
  const listaInf = c => `<ul class="infs">${[...c.informes].reverse().slice(0, esA() ? 999 : 6).map(r => `<li><time>${r.f}</time><div><p>Esfuerzo ${r.e}, ${ESF[r.e]}${r.m ? `. Molestia ${r.m} en ${e((r.z || 'zona sin indicar').toLowerCase())}` : ''}</p>${r.n ? `<blockquote>${e(r.n)}</blockquote>` : ''}${esA() && !ui.como ? X.quitar('informes', r.uid) : ''}</div></li>`).join('')}</ul>`;
  const datosFicha = c => { const f = c.ficha; if (!f) return ''; const l = [['Nacimiento', f.nacimiento && f.nacimiento.split('-').reverse().join('/')], ['Teléfono', f.telefono], ['Municipio', f.municipio], ['Si pasa algo', f.emergencia], ['Tiene en casa', (f.material || []).join(', ')], ['Ha contado', f.otros]]; return l.filter(x => x[1]).map(([t, v]) => `<div><dt>${t}</dt><dd>${e(v)}</dd></div>`).join('') + (f.informe_ruta ? '<div><dt>Informe subido</dt><dd><button class="bot s" data-a="ver-informe">Abrir el informe</button></dd></div>' : ''); };
  const citas = c => `<section class="citas"><h2>Sesiones en directo</h2>${(c.citas || []).length ? `<ul class="hoyen">${c.citas.map(x => `<li><span>${e(x.dia)}, ${e(x.hora)}. ${e(x.t)}</span><button class="enl" data-a="borra-cita" data-id="${e(x.id)}">Anular</button></li>`).join('')}</ul>` : '<p class="vacio">No hay ninguna fijada.</p>'}<form data-f="cita" class="fcita">${campo('ci-d', 'Día', { tipo: 'date' })}${campo('ci-h', 'Hora', { tipo: 'time' })}${campo('ci-t', 'Qué es', { v: 'Sesión en directo' })}${campo('ci-e', 'Enlace de la videollamada', { tipo: 'url', req: 0, ph: 'https://' })}<button class="bot s">Fijar sesión</button></form></section>`;
  const frase = c => c.frase ? `<figure class="frase"><p>${e(c.frase)}</p><figcaption>Dunia</figcaption></figure>` : '';
  /* borrador de una sesión. Marca solo los días que ya tenían esta misma, para no pisar otras */
  const minutosDe = l => Math.min(240, Math.round(l.reduce((s, q) => s + q.series * (40 + (+q.des || 0)), 0) / 60) + 5);
  /* con quién trabaja el editor: un cliente o, si se prepara para guardar, nadie en concreto */
  const edC = () => ui.edit && ui.edit.tipo ? { molde: true, id: '', nombre: '', sits: [ui.edit.tipo], sit: ui.edit.tipo, tripa: ui.edit.tipo === 'embarazo', pelo: '', cuenta: [], informes: [], detalle: '' } : cli(ui.ver);
  const nuevaEd = (c, o = {}) => ({ id: c.id, uid: c.planUid, plan: c.plan.map(p => ({ ...p })), nota: '', frase: c.frase || '', sesion: c.sesion || 'Primera sesión', lunes: lunesDe(D.hoy.iso), dias: c.semana.filter(x => x.fecha >= D.hoy.iso && !x.hecho && x.uid === c.planUid).map(x => x.fecha), vuelve: 'd-cliente', ...o });
  const suSemana = c => window.WR_PROGRAMA && c.medico.ok === 1 ? `<section class="citas"><h2>Esta semana</h2>${c.semana.length ? `<ul class="hoyen">${c.semana.map(x => `<li><span>${diaLargo(x.fecha)}. ${e(x.nombre)}</span><span>${estado(x)}</span></li>`).join('')}</ul>` : '<p class="vacio">No tiene ningún entrenamiento.</p>'}<p class="arr"><button class="bot s" data-a="prog-de" data-id="${e(c.id)}">Programar su semana</button></p></section>` : '';
  const bandeja = c => {
    const q = ui.buscaM.toLowerCase(), ult = x => x.mensajes.at(-1), k = D.sinLeer.length;
    const l = D.clientes.filter(x => !q || `${x.nombre} ${x.apellidos} ${x.lleva || ''} ${x.id}`.toLowerCase().includes(q)).sort((a, b) => (ult(b)?.ts || '').localeCompare(ult(a)?.ts || '') || !!ult(b) - !!ult(a) || a.nombre.localeCompare(b.nombre, 'es'));
    return marco(c ? 'd-chat' : 'd-mensajes', `${cabecera('Mensajes', k ? `${k} ${k === 1 ? 'conversación' : 'conversaciones'} sin leer` : 'Todo leído')}
      <div class="bandeja${c ? ' abierta' : ''}"><section class="convs" aria-label="Conversaciones">${D.clientes.length > 8 ? `<label class="busca" for="qm">${ic('busca')}<input id="qm" type="search" placeholder="Nombre o número" value="${e(ui.buscaM)}" aria-label="Buscar por nombre o número"></label>` : ''}
        <ul>${l.map(x => { const m = ult(x), nl = D.sinLeer.includes(x.id); return `<li><a href="#d-chat" data-a="conv" data-id="${e(x.id)}" class="${nl ? 'nueva' : ''}"${c && c.id === x.id ? ' aria-current="true"' : ''}><span><strong>${e(x.nombre)} ${e(x.apellidos)}</strong>${m ? `<time>${e(m.h)}</time>` : ''}</span><p>${m ? `${m.d ? 'Dunia: ' : ''}${e(m.t)}` : 'Sin mensajes todavía'}</p>${nl ? '<b class="oculto">Sin leer</b>' : ''}</a></li>`; }).join('')}</ul>${l.length ? '' : '<p class="vacio">Nadie con ese nombre o número.</p>'}</section>
      ${c ? `<section class="conv" aria-label="Conversación con ${e(c.nombre)}"><a class="enl vuelve" href="#d-mensajes">${ic('izq')}Mensajes</a><header><div><h2>${e(c.nombre)} ${e(c.apellidos)}</h2><p>${num(c.id)} ${tag(c)}</p></div><a class="bot s" href="#d-cliente" data-a="abre" data-id="${e(c.id)}">Ver ficha</a></header>${esA() ? `<p class="nota pri">Lo que escribas aquí le llega firmado por Dunia.${D.sinLeer.includes(c.id) ? ' Sigue sin leer para ella hasta que se conteste. <button class="enl" data-a="conv-leida">Marcar como leída</button>' : ''}</p>` : ''}${chat(c, 1)}</section>` : '<section class="conv vacia"><p class="vacio">Elige una conversación.</p></section>'}</div>`, 1);
  };
  const chat = (c, d) => `<div class="chat"><ol role="log" aria-label="Mensajes" tabindex="0">${c.mensajes.map(m => `<li class="${m.d === d ? 'mio' : ''}"><p>${e(m.t)}</p><time>${e(m.d ? 'Dunia' : c.lleva || c.nombre)}, ${m.h}</time>${esA() && !ui.como ? X.quitar('mensajes', m.uid) : ''}</li>`).join('') || '<li class="vacio">Todavía no hay mensajes.</li>'}</ol><form data-f="msg" data-d="${d}"><label class="campo" for="msg"><span>Mensaje</span><input id="msg" name="msg" autocomplete="off" placeholder="Escribe aquí" required></label><button class="bot">Enviar</button></form></div>`;

  /* ---------- pintar ---------- */
  const DEMO = [['4817', 'Marta, embarazo'], ['3946', 'Javi, funcional'], ['7364', 'Pilar, 78 años, con su hija'], ['2093', 'Óscar, en su silla'], ['dunia', 'Dunia']];
  function demo(v) {
    if (ui.como) return `<div class="demo"><span>Estás viendo el área de ${e(cli(ui.como).lleva || cli(ui.como).nombre)} tal y como la ve. Aquí no se guarda nada.</span><button data-a="salir">Volver al panel</button></div>`;
    if (N) return '<div class="demo"><span>Versión de prueba. Por ahora, no escribas datos de salud reales.</span></div>';
    const esD = v.startsWith('d-'), nuevo = cli(ui.yo) && !DEMO.some(d => d[0] === ui.yo) ? [[ui.yo, `${cli(ui.yo).nombre}, recién llegada`]] : [];
    return `<div class="demo"><span>Demostración con datos inventados</span><label for="ver-como">Ver como</label><select id="ver-como">${[...nuevo, ...DEMO].map(([k, t]) => `<option value="${k}" ${(esD ? k === 'dunia' : k === ui.yo) ? 'selected' : ''}>${t}</option>`).join('')}<option value="alta" ${/^(alta|codigo|entrar)/.test(v) ? 'selected' : ''}>Alguien que se registra</option></select></div>`;
  }
  let ultima = '';
  /* Abrir una conversación la da por leída. Administración puede mirar sin quitarle el aviso a Dunia. */
  function lee(v) {
    if (ui.como) return;
    if (v === 'mensajes') { if (N ? D.nuevos : cli(ui.yo).nuevos) { D.nuevos = 0; cli(ui.yo).nuevos = 0; if (N) N.leidos().catch(() => {}); } return; }
    const c = cli(ui.ver);
    if (c && !esA() && D.sinLeer.includes(c.id)) { D.sinLeer = D.sinLeer.filter(x => x !== c.id); if (N) N.leido(c).catch(() => {}); }
  }
  function pinta(foco) {
    let v = location.hash.slice(1) || (N ? 'entrar' : 'codigo');
    if (!V[v]) v = N ? 'entrar' : 'codigo';
    hoy = D.hoy.n;
    if (N) {
      const rol = N.estado.rol, libre = /^(entrar|codigo|alta-)/.test(v);
      if (!rol && !libre) v = 'entrar';
      const deCliente = !libre && !/^(d|a)-/.test(v);
      if (rol !== 'admin' || !deCliente || !cli(ui.como)) ui.como = null; else ui.yo = ui.como;
      if (rol && rol !== 'admin' && v.startsWith('a-')) v = 'd-hoy';
      if (rol === 'entrenadora' && !v.startsWith('d-')) v = 'd-hoy';
      if (rol === 'admin' && !ui.como && (!/^(d|a)-/.test(v) || (v === 'a-web' && !WEB))) v = 'a-inicio';
      if (rol === 'cliente' && (/^(d|a)-/.test(v) || (libre && v !== 'alta-lista'))) v = 'hoy';
      if (rol === 'cliente') ui.yo = D.clientes[0].id;
      const molde = v === 'd-editor' && ui.edit && ui.edit.tipo;
      if (/^d-(cliente|editor)$/.test(v) && !molde && !cli(ui.ver)) v = 'd-clientes';
      if (v === 'd-chat' && !cli(ui.ver)) v = 'd-mensajes';
      if (v === 'd-editor' && !molde && cli(ui.ver).medico.ok !== 1) v = 'd-cliente';
      if (/^alta-(datos|salud|medico)$/.test(v) && !(ui.alta && ui.alta.ok)) v = 'codigo';
      if (v === 'alta-cuenta' && !(ui.alta && ui.alta.ok)) v = 'codigo';
    }
    if (/^(codigo|alta)/.test(v) && !ui.alta) ui.alta = altaBase();
    if (/^alta-(datos|salud|medico)$/.test(v) && !ui.alta.ok) { ui.alta = { ...altaBase(), cod: 'WR-7K4M', para: 'Irene', nombre: 'Irene', sits: ['posparto'], ok: 1 }; }
    const y = v === ultima ? scrollY : 0;
    const enChat = v === 'mensajes' || v === 'd-chat' || (v === 'd-cliente' && ui.tab === 'mensajes'), quien = `${v}${v.startsWith('d-') ? ui.ver : ui.yo}`;
    const m0 = raiz.querySelector('#msg'), l0 = raiz.querySelector('.chat ol'), sigue = enChat && m0 && ui.chatDe === quien;
    const escrito = sigue ? m0.value : '', conFoco = sigue && document.activeElement === m0, subido = sigue && l0.scrollHeight - l0.scrollTop - l0.clientHeight > 40 ? l0.scrollTop : null;
    if (enChat) lee(v);
    raiz.innerHTML = (window.name === 'wr-limpio' ? '' : demo(v)) + V[v]() + (ui.aviso ? `<p class="brindis" role="status">${ic(ui.avisoMal ? 'ojo' : 'ok')}${e(ui.aviso)}</p>` : '');
    if (ui.aviso) { clearTimeout(pinta.t); pinta.t = setTimeout(() => { ui.aviso = ''; raiz.querySelector('.brindis')?.remove(); }, 3800); }
    montaFig();
    scrollTo(0, y);
    ui.chatDe = enChat ? quien : '';
    if (enChat) { const m = raiz.querySelector('#msg'), o = raiz.querySelector('.chat ol'); m.value = escrito; o.scrollTop = subido ?? o.scrollHeight; if (conFoco) m.focus({ preventScroll: true }); }
    if (foco) { const x = raiz.querySelector(foco); if (x) { x.focus(); if (x.setSelectionRange && x.type !== 'email') try { x.setSelectionRange(x.value.length, x.value.length); } catch {} } }
    else if (v !== ultima && ultima && !conFoco) document.getElementById('main')?.focus({ preventScroll: true });
    ultima = v;
    if (/^(d|a)-/.test(v)) raiz.querySelectorAll('.cab nav [aria-current],.secs [aria-current]').forEach(x => { x.parentElement.scrollLeft = x.offsetLeft - 90; });
    document.title = `Wom_Ray, ${esA() && !ui.como ? 'administración' : v.startsWith('d-') ? 'panel de Dunia' : 'área privada'}`;
  }
  const ve = h => { if (location.hash === '#' + h) pinta(); else location.hash = h; };
  const di = (t, mal) => { ui.aviso = t; ui.avisoMal = !!mal; };
  const ahora = () => 'Ahora';

  /* Hace algo contra la base de datos: bloquea la pantalla mientras tanto y cuenta el fallo si lo hay */
  async function guarda(f, bien, despues) {
    if (ui.ocupado) return;
    if (ui.como) { di('Solo estás mirando. Aquí no se guarda nada', 1); return pinta(); }
    ui.ocupado = true; raiz.classList.add('ocupado'); raiz.setAttribute('aria-busy', 'true');
    let ok = true;
    try { await f(); if (bien) di(bien); } catch (x) { ok = false; di(x.message, 1); }
    ui.ocupado = false; raiz.classList.remove('ocupado'); raiz.removeAttribute('aria-busy');
    if (ok && despues) ve(despues); else pinta();
    return ok;
  }
  const eligeArchivo = tipos => new Promise(r => { const i = document.createElement('input'); i.type = 'file'; i.accept = tipos || '.pdf,image/*'; i.onchange = () => r(i.files[0]); i.click(); });

  /* ---------- acciones ---------- */
  const A = {
    'pon-codigo': () => { ui.alta.cod = D.codigos.find(c => c.e === 'Sin usar')?.c || ''; pinta('#al-cod'); },
    empieza: () => { ui.para = false; ui.ses = { i: 0, serie: 1, mol: {} }; ui.inf = null; },
    serie: () => { const c = act(), s = ui.ses, p = c.plan[s.i]; if (s.serie < p.series && !s.mol[s.i]) s.serie++; else if (s.i < c.plan.length - 1) { s.i++; s.serie = 1; } else { s.fin = true; return ve('informe'); } pinta(); },
    molesta: () => { const s = ui.ses; if (s.mol[s.i]) delete s.mol[s.i]; else s.mol[s.i] = 1; pinta(); },
    salir: () => { if (ui.como) { ui.como = null; ui.ses = null; ui.inf = null; return ve('d-cliente'); } guarda(() => N.salir(), '', 'entrar'); },
    'ver-informe': () => { const w = open('', '_blank'); guarda(async () => { const u = await N.verInforme(cli(ui.ver).ficha.informe_ruta); if (w) { w.opener = null; w.location = u; } else location.href = u; }); },
    'borra-cita': b => guarda(() => N.borraCita(b.dataset.id), 'Sesión anulada'),
    llamada: b => { if (N) return guarda(() => N.llamada(b.dataset.id, 'hecha'), 'Llamada hecha'); D.llamadas = D.llamadas.filter(x => x.id !== b.dataset.id); pinta(); },
    anula: b => guarda(() => N.anula(b.dataset.c), 'Código anulado'),
    'borra-ejemplos': () => { if (!ui.borraEj) { ui.borraEj = true; return pinta(); } ui.borraEj = false; guarda(() => N.borraEjemplos(), 'Ejemplos quitados'); },
    'baja-si': () => { ui.baja = false; if (N) return guarda(() => N.baja(), 'Tu cuenta y tus datos se han borrado', 'entrar'); di('En la web real, aquí se borraría todo'); pinta(); },
    hoyno: () => { if (N) return guarda(() => N.hoyNo(), 'Sin problema. Dunia lo sabe'); const c = cli(ui.yo); c.semana = c.semana.filter(x => x.fecha !== D.hoy.iso); aviso({ id: c.id, tipo: 'informe', t: `${c.nombre} no ha podido hacer la sesión de hoy`, s: 'Ha avisado desde su área', acc: 'Ver informe' }); di('Sin problema. Dunia lo sabe'); pinta(); },
    para: () => { ui.para = !ui.para; pinta(); },
    modalidad: b => { const s = D.servicios[+b.dataset.i]; s[b.dataset.m] = s[b.dataset.m] ? 0 : 1; if (N) return guarda(() => N.modalidad(s)); pinta(`[data-m="${b.dataset.m}"][data-i="${b.dataset.i}"]`); },
    video: () => { di('Aquí se abre la videollamada'); pinta(); },
    'cambia-cita': () => { if (N) { const c = cli(ui.yo); return guarda(() => N.mensaje(c, `¿Podemos cambiar la sesión del ${c.proxima.dia.toLowerCase()} a las ${c.proxima.hora}?`), 'Se lo he preguntado a Dunia', 'mensajes'); } di('Dunia verá que pides otro día'); pinta(); },
    mueve: b => { const c = cli(ui.yo), r = c.semana.find(x => x.id === b.dataset.id), l0 = lunesDe(D.hoy.iso), libres = DIAS.map((_, i) => suma(l0, i)).filter(f => f >= D.hoy.iso && f !== r.fecha && !c.semana.some(x => x.fecha === f)), f = libres.find(x => x > r.fecha) || libres.at(-1);
      if (!f) { di('No queda otro día libre esta semana', 1); return pinta(); } const bien = `Pasada al ${DIAS[nDia(f) - 1]}`; if (N) return guarda(() => N.mueve(r.id, f), bien); r.fecha = f; c.semana.sort((x, y) => x.fecha.localeCompare(y.fecha)); di(bien); pinta(); },
    adelanta: b => { ui.para = false; ui.ses = null; ui.inf = null; if (N) return guarda(() => N.mueve(b.dataset.id, D.hoy.iso), '', 'sesion'); cli(ui.yo).semana.find(x => x.id === b.dataset.id).fecha = D.hoy.iso; ve('sesion'); },
    'sube-informe': async () => { if (N) { const a = await eligeArchivo(); return a && guarda(() => N.subir(a), 'Informe enviado a Dunia'); } const c = cli(ui.yo); c.medico = { ok: 2, t: 'Informe recibido, pendiente de revisar' }; aviso({ id: c.id, tipo: 'medico', t: `${c.nombre} ha subido su informe médico`, s: 'Revísalo para activar el plan', acc: 'Ver ficha' }); di('Informe enviado a Dunia'); pinta(); },
    'copia-datos': () => { if (N) return guarda(async () => { const u = URL.createObjectURL(new Blob([JSON.stringify(await N.copia(), null, 2)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'mis-datos-womray.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'Copia descargada'); di('Recibirás la copia en tu correo'); pinta(); },
    'borra-datos': () => { ui.baja = !ui.baja; pinta(); },
    abre: b => { ui.ver = b.dataset.id; ui.tab = 'plan'; },
    conv: b => { ui.ver = b.dataset.id; if (location.hash === '#d-chat') pinta(`[data-a=conv][data-id="${b.dataset.id}"]`); },
    'conv-leida': () => guarda(async () => { await N.leido(cli(ui.ver)); await N.carga(); }, 'Marcada como leída'),
    atiende: b => { const a = D.avisos[+b.dataset.i]; ui.ver = a.id; ui.edit = null; if (N && /ausencia|baja/.test(a.tipo)) return guarda(() => N.atender(a.uid)); if (a.tipo === 'mensaje') { ui.tab = 'mensajes'; if (N) return guarda(() => N.atender(a.uid), '', 'd-cliente'); D.avisos.splice(+b.dataset.i, 1); return ve('d-cliente'); } if (a.acc === 'Ajustar sesión' && cli(a.id).medico.ok === 1) ve('d-editor'); else { ui.tab = a.tipo === 'medico' || a.tipo === 'nuevo' ? 'salud' : 'informes'; if (a.tipo === 'informe') { if (N) return guarda(() => N.atender(a.uid), '', 'd-cliente'); D.avisos.splice(+b.dataset.i, 1); } ve('d-cliente'); } },
    tab: b => { ui.tab = b.dataset.t; pinta(`[data-t="${b.dataset.t}"]`); },
    edita: () => { ui.edit = null; },
    valida: () => { const c = cli(ui.ver); if (N) { const t = `${/^Cuest/.test(c.medico.t) ? 'Cuestionario revisado' : 'Visto bueno'} el ${D.hoy.larga}`, q = c.cuenta.filter(x => !/hasta que suba|pendiente de revisar/.test(x)); return guarda(() => N.valida(c, t, q.length ? q : ['Primera sesión: empezar suave y ver cómo responde.']), 'Ficha revisada. Ya puedes prepararle el plan'); } c.medico = { ok: 1, t: /^Cuest/.test(c.medico.t) ? 'Cuestionario revisado el 13 de enero' : 'Visto bueno del 13 de enero' }; c.cuenta = c.cuenta.filter(x => !/hasta que suba|pendiente de revisar/.test(x)); if (!c.cuenta.length) c.cuenta = ['Primera sesión: empezar suave y ver cómo responde.']; D.avisos = D.avisos.filter(a => a.id !== c.id); di('Ficha revisada. Ya puedes prepararle el plan'); pinta(); },
    anade: b => { const x = D.ejercicios[b.dataset.e], c = edC(), pref = c.silla ? 'ruedas' : c.simple ? 'pareja' : { embarazo: 'pelota', posparto: 'silla' }[c.sit]; ui.edit.plan.push({ ej: b.dataset.e, base: x.bases.includes(pref) ? pref : x.bases[0], series: 3, reps: '10', des: 45, mat: x.bases[0] === 'pesa' ? 'Pesa rusa' : /remo/.test(b.dataset.e) ? (c.cuenta.some(q => /látex/i.test(q)) ? 'Banda sin látex' : 'Banda suave') : 'Sin material', nota: '' }); pinta(); },
    quita: b => { ui.edit.plan.splice(+b.dataset.i, 1); pinta(); },
    sube: b => { const i = +b.dataset.i, l = ui.edit.plan; [l[i - 1], l[i]] = [l[i], l[i - 1]]; pinta(); },
    baja: b => { const i = +b.dataset.i, l = ui.edit.plan; [l[i + 1], l[i]] = [l[i], l[i + 1]]; pinta(); },
    base: b => { const p = ui.edit.plan[+b.dataset.i]; p.base = b.dataset.b; delete p.fig; pinta(`[data-b="${b.dataset.b}"][data-i="${b.dataset.i}"]`); },
    mas: b => { const p = ui.edit.plan[+b.dataset.i]; p.series = Math.min(8, p.series + 1); pinta(`[data-a=mas][data-i="${b.dataset.i}"]`); },
    menos: b => { const p = ui.edit.plan[+b.dataset.i]; p.series = Math.max(1, p.series - 1); pinta(`[data-a=menos][data-i="${b.dataset.i}"]`); },
    envia: () => { if (ui.edit.tipo) return X.guardaMolde(); const c = cli(ui.ver), E = ui.edit, quien = c.lleva || c.nombre; if (E.plan.some(p => /látex/.test(alerta(c, p)))) { di('No se puede enviar: falta material sin látex', 1); return pinta(); }
      if (!E.dias.length) { if (X.dias) { di('Elige al menos un día', 1); return pinta(); } E.dias = [D.hoy.iso]; }
      const p = { sesion: E.sesion.trim() || 'Sesión', plan: E.plan, nota: E.nota.trim(), frase: E.frase.trim().slice(0, 240), minutos: minutosDe(E.plan), guardado: E.guardado }, a = E.vuelve;
      if (N) return guarda(async () => { await N.programar(c, E.dias, p); ui.edit = null; ui.tab = 'plan'; }, `Sesión enviada a ${quien}`, a);
      Object.assign(c, { plan: p.plan, sesion: p.sesion, minutos: p.minutos, notaPlan: p.nota, frase: p.frase, planUid: `p-${Date.now()}` }); c.semana = c.semana.filter(x => !E.dias.includes(x.fecha)).concat(E.dias.map(f => ({ id: `n-${c.id}-${f}`, fecha: f, uid: c.planUid, nombre: p.sesion, plan: p.plan, nota: p.nota, frase: p.frase, minutos: p.minutos, hecho: false }))).sort((x, y) => x.fecha.localeCompare(y.fecha)); D.mes = null; { const g = D.guardados.find(x => x.id === E.guardado); if (g && !g.usos.includes(c.id)) g.usos.push(c.id); }
      if (p.nota) c.mensajes.push({ d: 1, t: p.nota, h: ahora(), ts: new Date().toISOString() }); D.avisos = D.avisos.filter(x => x.id !== c.id); ui.edit = null; ui.tab = 'plan'; di(`Sesión enviada a ${quien}`); ve(a); },
    copia: b => { const ok = () => { di('Copiado'); pinta(); }; navigator.clipboard?.writeText(b.dataset.t).then(ok, () => { di('No se pudo copiar. Selecciónalo a mano'); pinta(); }) ?? ok(); },
  };
  /* día y hora de Madrid, a fecha exacta */
  const madrid = (d, h) => { const u = new Date(`${d}T${h}:00Z`), z = new Date(u.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', 'T') + 'Z'); return new Date(2 * u - z).toISOString(); };
  const enlace = c => `${location.origin}${location.pathname}?c=${c}#codigo`;
  const aviso = a => { D.avisos = D.avisos.filter(x => !(x.id === a.id && x.tipo === a.tipo)); D.avisos.unshift(a); };

  const F = {
    entrar: async d => { if (!N) { ui.yo = '4817'; return ve('hoy'); } ui.correo = d.get('en-email'); ui.fallo = ''; if (ui.ocupado) return; ui.ocupado = true; raiz.classList.add('ocupado');
      let rol = null; try { rol = await N.entrar(ui.correo, d.get('en-pass')); if (!rol) ui.fallo = N.estado.bloqueada ? 'Esta cuenta está bloqueada. Habla con Dunia.' : 'Esa cuenta no tiene ficha. Escribe a Dunia.'; } catch (x) { ui.fallo = x.message; }
      ui.ocupado = false; raiz.classList.remove('ocupado'); if (rol) { ui.fallo = ''; ve(rol === 'admin' ? 'a-inicio' : rol === 'entrenadora' ? 'd-hoy' : 'hoy'); } else pinta(); },
    clave: d => { const c = d.get('cl-n'); if (c.length < 10 || c.length > 72) { di('Tiene que tener entre 10 y 72 caracteres', 1); return pinta(); } guarda(() => N.clave(c), 'Contraseña cambiada'); },
    notas: d => { const c = cli(ui.ver), l = d.get('nt').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20); if (N) return guarda(() => N.notas(c, l), 'Notas guardadas'); c.cuenta = l; di('Notas guardadas'); pinta(); },
    cita: d => guarda(() => N.cita(cli(ui.ver), madrid(d.get('ci-d'), d.get('ci-h')), d.get('ci-t'), d.get('ci-e')), 'Sesión fijada'),
    codigo: async d => { const cod = (d.get('cod') || '').trim().toUpperCase(); ui.alta.cod = cod;
      if (N) { if (ui.ocupado) return; ui.ocupado = true; raiz.classList.add('ocupado'); let k = null; try { k = await N.comprobar(cod); } catch (x) { ui.alta.error = x.message; } ui.ocupado = false; raiz.classList.remove('ocupado'); if (!k) return pinta('#al-cod'); ui.alta = { ...altaBase(), cod, tipo: k.tipo, para: k.para, nombre: k.para, sits: (k.servicios || []).map(x => x.clave), pide: Object.fromEntries((k.servicios || []).map(x => [x.clave, x.informe])), ok: 1 }; for (const x of k.servicios || []) D.situaciones[x.clave] = x.nombre; history.replaceState(null, '', location.pathname + location.hash); return ve('alta-cuenta'); }
      const k = D.codigos.find(x => x.c === cod);
      if (!k) ui.alta.error = 'No encuentro ese código. Revisa que tenga la forma WR-0000.'; else if (k.e === 'Usado') ui.alta.error = 'Ese código ya se ha usado. Si eres tú, entra con tu correo.'; else if (k.e === 'Caducado') ui.alta.error = 'Ese código ha caducado. Pídele a Dunia uno nuevo.';
      else { ui.alta = { ...altaBase(), cod, para: k.para, nombre: k.para, sits: sitsDe(k), ok: 1 }; return ve('alta-cuenta'); } pinta('#al-cod'); },
    'alta-cuenta': d => { const a = ui.alta; if (N) { a.pass = d.get('pass'); a.error = a.pass.length < 10 ? 'La contraseña tiene que tener al menos 10 caracteres.' : ''; Object.assign(a, { nombre: d.get('nombre'), apellidos: d.get('apellidos'), email: d.get('email'), quien: d.get('quien') || 'yo' }); if (a.error) return pinta(); if (a.tipo === 'entrenadora') return guarda(async () => { await N.alta(a, { nombre: a.nombre }); ui.alta = null; }, 'Cuenta creada', 'd-hoy'); return ve('alta-datos'); } Object.assign(ui.alta, { quien: d.get('quien'), nombre: d.get('nombre'), apellidos: d.get('apellidos'), email: d.get('email') }); ve('alta-datos'); },
    'alta-datos': d => { Object.assign(ui.alta, { persona: d.get('persona'), nac: d.get('nac'), tel: d.get('tel'), emer: d.get('emer'), muni: d.get('muni'), circ: d.getAll('circ'), modo: d.get('modo'), mat: d.getAll('mat') }); ve('alta-salud'); },
    'alta-salud': d => { const a = ui.alta, n = preguntas(a).length; a.resp = {}; for (let i = 0; i < n; i++) if (d.get('p' + i)) a.resp['p' + i] = d.get('p' + i); a.otros = d.get('otros'); a.error = Object.keys(a.resp).length < n ? 'Faltan preguntas por contestar.' : ''; if (a.error) return pinta(); ve('alta-medico'); },
    'alta-medico': d => { const a = ui.alta; a.luego = !!d.get('luego'); ['p1', 'p2', 'p3', 'p4'].forEach(k => (a[k] = !!d.get(k)));
      const informe = pideInforme(a); if (informe && !a.archivo && !a.luego) { a.error = 'Sube el informe o marca que lo subirás después.'; return pinta(); }
      if (N) { const pq = preguntas(a), siN = pq.filter((_, i) => a.resp['p' + i] === 'si'); return guarda(async () => { const f = await N.alta(a, { quien: a.quien, nombre: a.nombre, apellidos: a.apellidos, persona: a.persona, nacimiento: a.nac, telefono: a.tel, municipio: a.muni, emergencia: a.emer, modo: a.modo, circunstancias: a.circ, material: a.mat || [], si: siN.map(limpia), alarma: siN.some(q => q.endsWith('*')), latex: siN.some(q => /látex/.test(q)), informe, otros: a.otros, p1: a.p1, p2: a.p2, p3: a.p3, p4: a.p4 }, informe && !a.luego ? a.fichero : null); ui.yo = D.clientes[0].id; ui.alta = null; if (f) throw new Error('Tu cuenta está creada, pero el informe no se ha subido. Súbelo desde tu ficha.'); }, '', 'alta-lista'); }
      let id; do id = String(1000 + Math.floor(Math.random() * 9000)); while (cli(id)); const pr = preguntas(a), si = pr.filter((_, i) => a.resp['p' + i] === 'si').map(limpia), rojo = pr.some((q, i) => q.endsWith('*') && a.resp['p' + i] === 'si');
      const otra = a.quien === 'otra', nom = otra ? a.persona || 'Sin nombre' : a.nombre;
      D.clientes.push({ id, nombre: nom, apellidos: otra ? '' : a.apellidos, lleva: otra ? a.nombre : undefined, simple: otra || undefined, silla: a.circ.includes('Silla de ruedas') || undefined, sits: a.sits, sit: D.principal(a.sits), detalle: a.circ.length ? a.circ.join(', ') : 'Alta de hoy', modo: a.modo, rojo, medico: !informe ? { ok: 2, t: 'Cuestionario sin alertas, pendiente de revisar' } : a.archivo ? { ok: 2, t: 'Informe recibido, pendiente de revisar' } : { ok: 0, t: 'Falta el informe médico' }, cuenta: [!informe ? 'Cuestionario pendiente de revisar.' : a.archivo ? 'Informe médico pendiente de revisar.' : 'No puede empezar hasta que suba el informe médico.', ...a.circ, ...(si.some(q => /látex/.test(q)) ? ['Alergia al látex: solo material sin látex.'] : []), ...(a.otros ? [a.otros] : [])], resp: si, proxima: null, notaPlan: '', sesion: '', minutos: 0, semana: [], planUid: '', plan: [], informes: [], mensajes: [], pelo: '' });
      const k = D.codigos.find(x => x.c === a.cod); if (k) { k.e = 'Usado'; k.id = id; }
      aviso({ id, tipo: 'nuevo', t: `${nom} ha terminado su alta`, s: rojo ? 'Ha marcado una señal de alarma. Llámale antes de nada' : si.length ? `${si.length} ${si.length === 1 ? 'respuesta' : 'respuestas'} de salud que revisar` : 'Cuestionario de salud sin alertas', acc: 'Ver ficha' });
      ui.yo = id; ui.alta = null; ve('alta-lista'); },
    informe: d => { const c = cli(ui.yo), r = { f: D.hoy.corta, e: +d.get('e'), m: +d.get('m'), z: d.get('z') || '', n: d.get('n'), en: ui.ses && Object.keys(ui.ses.mol)[0] !== undefined ? D.ejercicios[act().plan[Object.keys(ui.ses.mol)[0]].ej].n : '', s: d.get('s') }; if (N) return guarda(async () => { await N.informe(r); ui.ses = null; ui.inf = null; }, 'Enviado. Dunia ya lo tiene', 'informes'); c.informes.push(r); { const t = c.semana.find(x => x.fecha === D.hoy.iso); if (t) t.hecho = true; D.mes = null; }
      aviso(r.m >= 2 ? { id: c.id, tipo: 'molestia', t: `${c.nombre} marcó molestia ${r.m}${r.z ? ` en ${r.z.toLowerCase()}` : ''}`, s: r.n || 'Informe de hoy', acc: 'Ajustar sesión' } : { id: c.id, tipo: 'informe', t: `${c.nombre} ha enviado su informe`, s: `Esfuerzo ${r.e}, sin molestias`, acc: 'Ver informe' });
      ui.ses = null; ui.inf = null; di('Enviado. Dunia ya lo tiene'); ve('informes'); },
    msg: (d, f) => { const c = f.dataset.d === '1' ? cli(ui.ver) : cli(ui.yo); const vacia = () => { const i = raiz.querySelector('#msg'); if (i) i.value = ''; }; if (N) return d.get('msg').trim() && guarda(async () => { await N.mensaje(c, d.get('msg').trim().slice(0, 2000)); vacia(); }).then(() => raiz.querySelector('#msg')?.focus({ preventScroll: true })); c.mensajes.push({ d: +f.dataset.d, t: d.get('msg'), h: ahora(), ts: new Date().toISOString() }); if (f.dataset.d === '1') c.nuevos = (c.nuevos || 0) + 1; else if (!D.sinLeer.includes(c.id)) D.sinLeer.push(c.id); vacia(); pinta('#msg'); },
    'nuevo-codigo': d => { const staff = d.get('tipo') === 'entrenadora', sits = staff ? ['personal'] : d.getAll('sit'); leeNc(); ui.ncE = sits.length ? '' : 'Marca al menos un servicio.'; if (ui.ncE) return pinta(); const L = 'ABCDEFGHJKMNPQRTUVWXYZ2346789'; let c; do c = 'WR-' + Array.from(crypto.getRandomValues(new Uint32Array(!N ? 4 : d.get('tipo') === 'entrenadora' ? 12 : 6)), x => L[x % L.length]).join(''); while (D.codigos.some(k => k.c === c)); ui.nuevo = { c, para: d.get('nc-n'), sits, tipo: d.get('tipo') || 'cliente', f: 'Creado hoy', e: 'Sin usar' }; if (N) { const n = ui.nuevo; ui.nuevo = null; return guarda(async () => { await N.codigo(n); ui.nuevo = n; ui.nc = null; }); } ui.nc = null; D.codigos.unshift(ui.nuevo); pinta(); },
  };

  /* lo que ya está escrito al crear un código no se pierde si la pantalla se vuelve a dibujar */
  const leeNc = () => { const f = raiz.querySelector('[data-f=nuevo-codigo]'); if (f) { const q = new FormData(f); ui.nc = { para: q.get('nc-n'), tipo: q.get('tipo') || 'cliente', sits: q.getAll('sit') }; } };
  if (window.WR_PROGRAMA) window.WR_PROGRAMA({ N, D, V, A, X, ui, raiz, e, ic, num, tag, cli, marco, cabecera, guarda, pinta, ve, di, DIAS, suma, nDia, lunesDe, fch, diaLargo, nuevaEd, estado, ESF, minutosDe, sitsDe });
  if (N && window.WR_ADMIN) window.WR_ADMIN({ N, D, V, A, F, X, ui, raiz, sitsDe, leeNc, e, ic, fig, num, tag, cli, marco, cabecera, campo, opcion, guarda, pinta, ve, di, eligeArchivo, WEB });

  raiz.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b); });
  raiz.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target; F[f.dataset.f]?.(new FormData(f), f); });
  raiz.addEventListener('input', ev => { const t = ev.target;
    if (t.closest('[data-f=nuevo-codigo]')) { leeNc(); if (ui.ncE && ui.nc.sits.length) { ui.ncE = ''; raiz.querySelector('.nc .error').textContent = ''; } }
    if (t.id === 'q') { ui.busca = t.value; pinta('#q'); } else if (t.id === 'qm') { ui.buscaM = t.value; pinta('#qm'); } else if (t.id === 'cq') { ui.catBusca = t.value; pinta('#cq'); }
    else if (t.dataset.k) { const p = ui.edit.plan[+t.dataset.i]; p[t.dataset.k] = t.dataset.k === 'des' ? parseInt(t.value) || 0 : t.value; }
    else if (t.id === 'ed-nota') ui.edit.nota = t.value; else if (t.id === 'ed-frase') ui.edit.frase = t.value; else if (t.id === 'ed-eti') ui.edit.eti = t.value; else if (t.id === 'ed-n') ui.edit.sesion = t.value;
    else if (t.type === 'range') { ui.inf[t.name] = +t.value; t.style.setProperty('--v', t.value * 10 + '%'); raiz.querySelector(`#${t.name}-t`).textContent = `${t.value}, ${t.name === 'e' ? ESF[t.value] : mol(+t.value)}`; if (t.name === 'm') raiz.querySelector('#zonas').hidden = +t.value === 0; }
  });
  raiz.addEventListener('change', ev => { const t = ev.target;
    if (t.id === 'ver-como') { if (t.value === 'dunia') ve('d-hoy'); else if (t.value === 'alta') { ui.alta = null; ve('codigo'); } else { ui.yo = t.value; ui.ses = null; ui.inf = null; ve('hoy'); } }
    else if (t.name === 'filtro') { ui.filtro = t.value; pinta(); } else if (t.id === 'archivo') { ui.alta.archivo = t.files[0]?.name || ''; ui.alta.fichero = t.files[0] || null; const z = raiz.querySelector('.sube strong'); if (z && ui.alta.archivo) z.textContent = ui.alta.archivo; }
    else if (t.dataset.k === 'mat') pinta();
  });
  let vista = 0;
  /* en el chat sí se refresca mientras se escribe: el texto se conserva */
  const escribe = () => (document.activeElement?.id !== 'msg' && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) || ui.ocupado || ui.srv || /d-editor|d-cuenta|a-web|a-cuentas|a-ejercicio|a-servicio|sesion|informe$/.test(location.hash) || (ui.tab === 'datos' && /d-cliente/.test(location.hash));
  const refresca = async min => { if (!N.estado.rol || escribe() || document.hidden || Date.now() - vista < min) return; vista = Date.now(); try { await N.carga(); if (!escribe()) pinta(); } catch { /* se intentará otra vez */ } };
  addEventListener('hashchange', () => { ui.baja = false; ui.srv = false; ui.ncE = ''; pinta(); if (N) refresca(8000); });
  if (!N) return pinta();
  const pre = new URLSearchParams(location.search).get('c');
  raiz.innerHTML = '<p class="cargando" role="status">Abriendo…</p>';
  const tarda = setTimeout(() => { raiz.innerHTML = '<div class="cargando" role="alert"><p>Está tardando más de lo normal.</p><p><button class="bot" onclick="location.reload()">Probar otra vez</button></p></div>'; }, 8000);
  N.carga().catch(() => { ui.fallo = 'No hay conexión con el servidor. Recarga la página en un momento.'; }).then(() => { clearTimeout(tarda); if (pre && !N.estado.rol) ui.alta = { ...altaBase(), cod: pre.toUpperCase().slice(0, 27) }; vista = Date.now(); pinta(); });
  setInterval(() => refresca(ui.chatDe ? 7000 : 18000), 4000); addEventListener('focus', () => refresca(3000));
})();
