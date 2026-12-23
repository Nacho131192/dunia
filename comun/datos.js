/* Datos de ejemplo de la maqueta. Todas las personas son inventadas. */
window.WR = {
  hoy: { dia: 'Miércoles 13 de enero', n: 3, iso: '2027-01-13', lunes: new Date(Date.UTC(2027, 0, 11, 12)), corta: '13 ene', larga: '13 de enero' },
  llamadas: [{ id: '1', nombre: 'Lucía', tel: '600 000 000', dia: 'Jueves 14 de enero', hora: '11:00' }],

  bases: { pie: 'De pie', silla: 'En una silla', apoyo: 'Con apoyo delante', pelota: 'En la pelota', suelo: 'En el suelo', ruedas: 'En silla de ruedas', pareja: 'Con acompañante', pesa: 'Con pesa rusa', cajon: 'Con un cajón', plancha: 'En plancha' },

  ejercicios: {
    sentadilla: { n: 'Sentadilla', zona: 'Piernas', bases: ['pesa', 'apoyo'], pasos: ['Pies a la anchura de la cadera.', 'Baja como si te sentaras, con el pecho alto.', 'Sube empujando el suelo.'] },
    pesomuerto: { n: 'Peso muerto', zona: 'Espalda y glúteo', bases: ['pie', 'pesa', 'cajon', 'silla'], pasos: ['La pesa, cerca de los pies.', 'Lleva la cadera atrás con la espalda recta.', 'Sube apretando el glúteo.'] },
    paseo: { n: 'Paseo con pesas', zona: 'Todo el cuerpo', bases: ['pesa'], pasos: ['Coge las pesas con la espalda recta.', 'Camina despacio, sin inclinarte.', 'Déjalas en el suelo con cuidado.'] },
    cajon: { n: 'Subida al cajón', zona: 'Piernas', bases: ['pie'], pasos: ['Apoya el pie entero en el cajón.', 'Sube sin darte impulso.', 'Baja despacio y cambia de pierna.'] },
    remo: { n: 'Remo', zona: 'Espalda', bases: ['pie', 'silla', 'pelota', 'pesa', 'ruedas', 'pareja'], pasos: ['Brazos estirados y hombros abajo.', 'Lleva los codos atrás, pegados al cuerpo.', 'Vuelve despacio, contando tres.'] },
    sentarse: { n: 'Sentarse y levantarse', zona: 'Piernas', bases: ['silla', 'apoyo', 'pareja'], pasos: ['Pies debajo de las rodillas.', 'Inclínate un poco y levántate.', 'Siéntate despacio, sin dejarte caer.'] },
    elevacion: { n: 'Elevación en la silla', zona: 'Brazos', bases: ['ruedas'], fig: 'sentarse', pasos: ['Frenos puestos. Manos en los reposabrazos.', 'Empuja hasta despegarte del asiento.', 'Baja despacio y comprueba el cojín.'] },
    empuje: { n: 'Empuje', zona: 'Pecho y brazos', bases: ['pie', 'suelo', 'plancha', 'silla', 'ruedas', 'pareja'], pasos: ['Coloca las manos a la altura del pecho.', 'Dobla los codos y acércate.', 'Empuja hasta estirar los brazos.'] },
    hombro: { n: 'Press de hombro', zona: 'Hombros', bases: ['silla', 'ruedas'], pasos: ['Pesas a la altura de las orejas.', 'Sube sin arquear la espalda.', 'Baja contando tres.'] },
    marcha: { n: 'Marcha sentada', zona: 'Cadera', bases: ['silla'], pasos: ['Siéntate con la espalda recta.', 'Levanta una rodilla.', 'Cambia de pierna.'] },
    apoyo: { n: 'Equilibrio con apoyo', zona: 'Equilibrio', bases: ['pie'], pasos: ['Una mano en el respaldo.', 'Levanta una rodilla.', 'Aguanta y cambia.'] },
    contrarios: { n: 'Brazo y pierna contrarios', zona: 'Abdomen y espalda', bases: ['suelo'], pasos: ['Manos bajo los hombros, rodillas bajo la cadera.', 'Estira un brazo y la pierna contraria.', 'Vuelve sin mover la cadera.'] },
    puente: { n: 'Puente de glúteo', zona: 'Glúteo', bases: ['suelo'], bocaArriba: 1, pasos: ['Túmbate con las rodillas dobladas.', 'Sube la cadera.', 'Baja despacio.'] },
    respira: { n: 'Respiración en la pelota', zona: 'Suelo pélvico', bases: ['pelota'], pasos: ['Manos en las costillas.', 'Coge aire y nota cómo se abren.', 'Suelta el aire y recoge el suelo pélvico.'] },
  },

  /* Dos servicios: entrenamiento personal y embarazo (con su posparto). Lo demás son circunstancias de cada persona. */
  situaciones: { personal: 'Funcional y personal', embarazo: 'Embarazo', posparto: 'Posparto' },
  /* Con varios servicios, embarazo y posparto mandan en los dibujos y en los avisos de salud */
  principal: l => ['embarazo', 'posparto', 'personal'].find(k => l.includes(k)) || l[0],
  circunstancias: ['Mucho tiempo sin hacer ejercicio', 'Poca movilidad', 'Silla de ruedas', 'Una lesión antigua', 'Entrenar con alguien que ayude', 'Horarios cambiantes', 'Poco espacio en casa'],

  clientes: [
    {
      id: '4817', nombre: 'Marta', apellidos: 'Iglesias', sit: 'embarazo', detalle: 'Semana 24', modo: 'Plan y una videollamada al mes', medico: { ok: 1, t: 'Visto bueno del 3 de diciembre' }, tripa: 1, pelo: 'mono',
      cuenta: ['Embarazo de 24 semanas. Evitar que pase rato tumbada boca arriba.', 'Molestia lumbar en el remo de pie, informe del 11 de enero.'],
      proxima: { dia: 'Jueves 21 de enero', hora: '18:30', t: 'Revisión por videollamada' },
      notaPlan: 'En el informe del lunes marcaste molestia en la espalda baja con el remo de pie. Desde hoy lo haces sentada en la pelota y con una banda más suave. Si sigue molestando, dímelo en el informe y lo quito.',
      sesion: 'Fuerza en casa', minutos: 28, dias: [1, 3, 5], hechos: [1],
      plan: [
        { ej: 'respira', base: 'pelota', series: 2, reps: '6 respiraciones', des: 30, mat: 'Pelota', nota: 'Sin prisa. Sirve para empezar y para bajar pulsaciones.' },
        { ej: 'remo', base: 'pelota', series: 3, reps: '12', des: 45, mat: 'Banda suave', nota: 'Antes lo hacías de pie. Sentada, la espalda baja trabaja menos.' },
        { ej: 'sentadilla', base: 'apoyo', series: 3, reps: '10', des: 60, mat: 'Una silla', nota: 'La silla es para apoyar las manos. Baja solo hasta donde estés cómoda.' },
        { ej: 'pesomuerto', base: 'cajon', series: 3, reps: '8', des: 60, mat: 'Pesa rusa de 6 kg y un cajón', nota: 'Pies algo más separados que el mes pasado, para dejar sitio a la barriga.' },
      ],
      informes: [
        { f: '14 dic', e: 4, m: 0 }, { f: '16 dic', e: 5, m: 0 }, { f: '18 dic', e: 5, m: 0 }, { f: '21 dic', e: 6, m: 0 }, { f: '28 dic', e: 5, m: 0 }, { f: '4 ene', e: 5, m: 0 }, { f: '8 ene', e: 6, m: 2, z: 'Espalda baja' }, { f: '11 ene', e: 7, m: 4, en: 'Remo', z: 'Espalda baja', n: 'Con el remo de pie noto tirantez abajo en la espalda. El resto bien.' },
      ],
      mensajes: [{ d: 0, t: '¿La banda puede ser de las de tela?', h: 'Vie 10:12' }, { d: 1, t: 'Sí, la de tela vale. Usa la más fina de las dos que tienes.', h: 'Vie 11:40' }],
    },
    {
      id: '2093', nombre: 'Óscar', apellidos: 'Rubio', sit: 'personal', silla: 1, detalle: 'Entrena en su silla de ruedas', modo: 'Plan y dos videollamadas al mes', medico: { ok: 1, t: 'Cuestionario sin alertas' }, pelo: '',
      cuenta: ['Alergia al látex: solo material sin látex.', 'Entrena siempre en su silla, con los frenos puestos.', 'Hombro derecho: si chasquea, bajar el peso.'],
      proxima: { dia: 'Hoy', hora: '19:00', t: 'Sesión en directo' },
      notaPlan: 'Cambio la forma de poner la banda en el empuje: pásala por detrás del respaldo. Si te roza, dímelo y lo cambio.',
      sesion: 'Hombros y espalda', minutos: 32, dias: [1, 2, 4], hechos: [1, 2],
      plan: [
        { ej: 'remo', base: 'ruedas', series: 3, reps: '12', des: 60, mat: 'Banda sin látex, media', nota: 'Frenos puestos antes de coger la banda.' },
        { ej: 'empuje', base: 'ruedas', series: 3, reps: '10', des: 60, mat: 'Banda sin látex, media', nota: 'La banda pasa por detrás del respaldo, no por la espalda.' },
        { ej: 'hombro', base: 'ruedas', series: 3, reps: '8', des: 60, mat: 'Mancuernas de 4 kg', nota: 'Si el hombro derecho chasquea, baja a 3 kg.' },
        { ej: 'elevacion', base: 'ruedas', series: 2, reps: '6', des: 60, mat: 'Reposabrazos', nota: 'Sirve también para cambiar de postura.' },
      ],
      informes: [{ f: '21 dic', e: 5, m: 0 }, { f: '22 dic', e: 5, m: 0 }, { f: '28 dic', e: 6, m: 2, z: 'Hombro derecho' }, { f: '4 ene', e: 5, m: 0 }, { f: '5 ene', e: 5, m: 0 }, { f: '7 ene', e: 4, m: 0 }, { f: '11 ene', e: 4, m: 0 }, { f: '12 ene', e: 4, m: 0, n: 'Se me queda corto el remo.' }],
      mensajes: [{ d: 1, t: 'La banda, por detrás del respaldo. Así no te roza la espalda.', h: 'Lun 20:05' }],
    },
    {
      id: '7364', nombre: 'Pilar', apellidos: 'Sanz', sit: 'personal', detalle: '78 años. Entrena con su hija Carmen', lleva: 'Carmen', simple: 1, modo: 'Sesiones en directo', medico: { ok: 1, t: 'Cuestionario revisado el 20 de noviembre' }, pelo: 'mono',
      cuenta: ['La cuenta la lleva su hija Carmen, que está delante en cada sesión.', 'Prefiere una sola indicación cada vez y siempre el mismo orden.', 'No cambiar más de un ejercicio por semana.'],
      proxima: { dia: 'Hoy', hora: '11:00', t: 'Sesión en directo' },
      notaPlan: 'Dejamos el mismo orden de la semana pasada. Carmen, ponte delante de ella y haz tú primero cada movimiento.',
      sesion: 'La rutina de las once', minutos: 20, dias: [1, 3, 5], hechos: [1],
      plan: [
        { ej: 'marcha', base: 'silla', series: 2, reps: '10', des: 60, mat: 'Silla', nota: 'Contad en voz alta las dos.', simple: 'Levanta una rodilla. Ahora la otra.' },
        { ej: 'sentarse', base: 'pareja', series: 2, reps: '5', des: 90, mat: 'Silla', nota: 'Dale las manos, sin tirar de ella.', simple: 'Dame las manos y levántate.' },
        { ej: 'empuje', base: 'pareja', series: 2, reps: '8', des: 60, mat: 'Dos sillas', nota: 'Palma con palma. Con una canción va mejor.', simple: 'Empuja mis manos.' },
      ],
      informes: [{ f: '14 dic', e: 3, m: 0 }, { f: '16 dic', e: 4, m: 0 }, { f: '18 dic', e: 3, m: 0 }, { f: '4 ene', e: 3, m: 0 }, { f: '8 ene', e: 4, m: 0 }, { f: '11 ene', e: 3, m: 0, n: 'Hoy se ha reído con las palmas. Se cansó en la última de levantarse.' }],
      mensajes: [{ d: 0, t: 'Hoy puede que empecemos cinco minutos tarde.', h: 'Hoy 9:20' }],
    },
    {
      id: '5528', nombre: 'Nuria', apellidos: 'Beltrán', sit: 'posparto', detalle: '11 semanas desde el parto', modo: 'Plan', medico: { ok: 1, t: 'Visto bueno del 9 de diciembre' }, pelo: 'coleta',
      cuenta: ['Cesárea. Sin saltos ni carrera hasta la revisión del día 20.', 'Valoración de suelo pélvico hecha por su fisioterapeuta.'],
      proxima: { dia: 'Miércoles 20 de enero', hora: '10:00', t: 'Revisión por videollamada' }, notaPlan: 'Añado el brazo y pierna contrarios. Para si notas presión hacia abajo.', sesion: 'Volver a empezar', minutos: 22, dias: [2, 4], hechos: [2],
      plan: [
        { ej: 'respira', base: 'pelota', series: 2, reps: '8 respiraciones', des: 30, mat: 'Pelota', nota: '' },
        { ej: 'contrarios', base: 'suelo', series: 3, reps: '6 por lado', des: 45, mat: 'Esterilla', nota: 'Movimiento pequeño.' },
        { ej: 'remo', base: 'silla', series: 3, reps: '10', des: 45, mat: 'Banda suave', nota: '' },
      ],
      informes: [{ f: '5 ene', e: 4, m: 0 }, { f: '7 ene', e: 4, m: 0 }, { f: '12 ene', e: 5, m: 3, en: 'Brazo y pierna contrarios', z: 'Suelo pélvico', n: 'En el de brazo y pierna contrarios he notado peso abajo. He parado ahí.' }], mensajes: [],
    },
    {
      id: '3946', nombre: 'Javi', apellidos: 'Moreno', sit: 'personal', detalle: 'Correr 10 km en abril', modo: 'Plan', medico: { ok: 1, t: 'Cuestionario sin alertas' }, pelo: '',
      cuenta: ['Esguince de tobillo izquierdo en 2025.'], proxima: { dia: 'Viernes 22 de enero', hora: '7:30', t: 'Revisión por videollamada' }, notaPlan: 'Dos días de fuerza y dos de carrera suave. Hoy subes a 16 kg en el peso muerto.', sesion: 'Fuerza con pesa rusa', minutos: 40, dias: [1, 3, 4, 6], hechos: [1],
      plan: [
        { ej: 'pesomuerto', base: 'pesa', series: 4, reps: '10', des: 60, mat: 'Pesa rusa de 16 kg', nota: 'La semana pasada redondeabas la espalda al final. Si pasa, para en ocho.' },
        { ej: 'sentadilla', base: 'pesa', series: 4, reps: '10', des: 60, mat: 'Pesa rusa de 12 kg', nota: 'La pesa pegada al pecho.' },
        { ej: 'remo', base: 'pesa', series: 3, reps: '10', des: 45, mat: 'Pesa rusa de 12 kg y una silla', nota: 'Diez por cada brazo.' },
        { ej: 'empuje', base: 'plancha', series: 3, reps: '8', des: 60, mat: 'Esterilla', nota: 'Si no llegas a ocho, termina de rodillas.' },
        { ej: 'paseo', base: 'pesa', series: 3, reps: '1 vuelta a la casa', des: 60, mat: 'Dos pesas de 12 kg', nota: '' },
      ],
      informes: [{ f: '4 ene', e: 6, m: 0 }, { f: '7 ene', e: 7, m: 0 }, { f: '9 ene', e: 8, m: 0 }, { f: '11 ene', e: 7, m: 0, n: 'El peso muerto ya no me cuesta. Las flexiones, sí.' }], mensajes: [],
    },
    {
      id: '6150', nombre: 'Rosa', apellidos: 'Linares', sit: 'personal', detalle: 'Vuelve después de cinco años sin entrenar', modo: 'Plan', medico: { ok: 0, t: 'Falta el informe médico' }, pelo: 'mono',
      cuenta: ['Contestó que sí a una pregunta del cuestionario. No puede empezar hasta que suba el informe médico.'], proxima: null, notaPlan: '', sesion: '', minutos: 0, dias: [], hechos: [], plan: [], informes: [], mensajes: [{ d: 0, t: 'Me dan el informe el lunes.', h: 'Ayer 17:02' }],
    },
  ],

  /* Modalidad por servicio. Dunia la cambia según lo que permita la normativa de su comunidad. */
  modalidades: { plan: 'Plan a distancia', directo: 'Videollamada', presencial: 'Presencial' },
  servicios: [
    { sit: 'personal', plan: 1, directo: 1, presencial: 0 }, { sit: 'embarazo', plan: 1, directo: 1, presencial: 0 }, { sit: 'posparto', plan: 1, directo: 1, presencial: 0 },
  ],

  codigos: [
    { c: 'WR-7K4M', para: 'Irene', sit: 'posparto', f: 'Creado hoy', e: 'Sin usar' },
    { c: 'WR-2QXD', para: 'Rosa', sit: 'personal', f: 'Creado el 11 de enero', e: 'Usado', id: '6150' },
    { c: 'WR-9HTB', para: 'Luis', sit: 'personal', f: 'Creado el 28 de noviembre', e: 'Caducado' },
  ],

  avisos: [
    { id: '5528', tipo: 'molestia', t: 'Nuria marcó molestia 3 en el suelo pélvico', s: 'Brazo y pierna contrarios, informe de ayer', acc: 'Ajustar sesión' },
    { id: '6150', tipo: 'medico', t: 'A Rosa le falta el informe médico', s: 'No puede empezar. Dice que lo tiene el lunes', acc: 'Ver ficha' },
    { id: '2093', tipo: 'facil', t: 'A Óscar se le queda corto el remo', s: 'Tres sesiones seguidas con esfuerzo 4', acc: 'Ajustar sesión' },
  ],

  agenda: [
    { h: '9:00', id: '3946', t: 'Revisión', hecho: 1 }, { h: '11:00', id: '7364', t: 'Sesión en directo' }, { h: '19:00', id: '2093', t: 'Sesión en directo' },
  ],
};
