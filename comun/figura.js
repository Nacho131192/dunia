/* Figuras de ejercicio de Wom_Ray.
   Cada ejercicio son dos posturas (a y b). La figura pasa de una a otra.
   Coordenadas: x hacia delante, y hacia arriba, suelo en y = 0. Una persona de pie mide unos 98. */
(() => {
  const L = { tronco: 29, muslo: 24, pierna: 24, brazo: 15.5, ante: 15, cuello: 11.5 };
  const rad = g => (g * Math.PI) / 180;
  const f = n => Math.round(n * 100) / 100;

  /* Articulación intermedia (codo o rodilla) a partir de los dos extremos */
  function medio(p, q, a, b, s) {
    let dx = q[0] - p[0], dy = q[1] - p[1];
    let d = Math.hypot(dx, dy) || 0.001;
    const max = a + b - 0.05;
    if (d > max) { q = [p[0] + (dx / d) * max, p[1] + (dy / d) * max]; dx = q[0] - p[0]; dy = q[1] - p[1]; d = max; }
    const k = (a * a - b * b + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, a * a - k * k));
    return [[p[0] + (dx / d) * k + (dy / d) * h * s, p[1] + (dy / d) * k - (dx / d) * h * s], q];
  }

  function huesos(p) {
    const c = p.cadera, t = rad(p.tronco), dir = [Math.sin(t), Math.cos(t)];
    const hombro = [c[0] + dir[0] * L.tronco, c[1] + dir[1] * L.tronco];
    const n = rad(p.tronco + (p.cabeza || 0));
    const cabeza = [hombro[0] + Math.sin(n) * L.cuello, hombro[1] + Math.cos(n) * L.cuello];
    const brazo = m => { const [codo, mano] = medio(hombro, m, L.brazo, L.ante, 1); return { codo, mano }; };
    const pierna = (o, a) => {
      const [rod, tob] = medio(c, o, L.muslo, L.pierna, -1), g = rad(a);
      return { rod, tob, punta: [tob[0] + Math.sin(g) * 8.5, tob[1] - Math.cos(g) * 8.5], talon: [tob[0] - Math.sin(g) * 2, tob[1] + Math.cos(g) * 2] };
    };
    return { cadera: c, hombro, cabeza, dir, bN: brazo(p.manoN), bF: brazo(p.manoF || p.manoN), pN: pierna(p.pieN, p.aN ?? 84), pF: pierna(p.pieF || p.pieN, p.aF ?? p.aN ?? 84) };
  }

  const mez = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  function entre(a, b, t) {
    const r = {};
    for (const k in a) r[k] = b[k] === undefined ? a[k] : mez(a[k], b[k], t);
    return r;
  }

  /* ---- trazos ---- */
  const P = p => `${f(p[0])} ${f(-p[1])}`;
  function capsula(a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d < Math.abs(ra - rb) + 0.01) { const m = ra > rb ? a : b, r = Math.max(ra, rb); return circulo(m, r); }
    const an = Math.atan2(dy, dx), al = Math.acos((ra - rb) / d);
    const q = (o, r, g) => [o[0] + Math.cos(g) * r, o[1] + Math.sin(g) * r];
    const g = ra > rb ? [1, 0] : [0, 1];
    return `M${P(q(a, ra, an + al))}A${ra} ${ra} 0 ${g[0]} 0 ${P(q(a, ra, an - al))}L${P(q(b, rb, an - al))}A${rb} ${rb} 0 ${g[1]} 0 ${P(q(b, rb, an + al))}Z`;
  }
  const circulo = (c, r) => `M${P([c[0] - r, c[1]])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const linea = (...p) => 'M' + p.map(P).join('L');
  const pt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const lado = (h, t, s) => { const b = pt(h.cadera, h.hombro, t); return [b[0] + h.dir[1] * s, b[1] - h.dir[0] * s]; };

  /* Silueta: cuerpo con volumen, para luz y sombra */
  function silueta(h, o) {
    const brazo = b => capsula(h.hombro, 3.3, b.codo, 2.5) + capsula(b.codo, 2.5, b.mano, 1.7) + circulo(b.mano, 2.1);
    const pierna = p => capsula(h.cadera, 6, p.rod, 3.7) + capsula(p.rod, 3.7, p.tob, 2.2) + capsula(p.talon, 2.3, p.punta, 1.5);
    const tronco = capsula(h.cadera, 6.6, pt(h.cadera, h.hombro, 0.42), 5.4) + capsula(pt(h.cadera, h.hombro, 0.42), 5.4, pt(h.cadera, h.hombro, 0.8), 6.6) + capsula(pt(h.cadera, h.hombro, 0.8), 6.6, h.hombro, 4.4);
    const cuello = capsula(h.hombro, 2.8, h.cabeza, 2.6);
    const pelo = o.pelo === 'mono' ? circulo([h.cabeza[0] - 6 * h.dir[1] - 1, h.cabeza[1] + 3.6], 3) : o.pelo === 'coleta' ? capsula([h.cabeza[0] - 5, h.cabeza[1] + 2.5], 2.4, [h.cabeza[0] - 10.5, h.cabeza[1] - 6], 1.1) : '';
    const tripa = o.tripa ? circulo(lado(h, 0.36, 6.4), 7.4) + capsula(lado(h, 0.36, 5), 7.2, lado(h, 0.72, 3.4), 4.6) : '';
    return [
      { d: pierna(h.pF) + brazo(h.bF), c: 'lejos' },
      { d: tronco + tripa + cuello + circulo(h.cabeza, 6.4) + pelo + pierna(h.pN), c: 'cerca' },
      { d: brazo(h.bN), c: 'brazo' },
    ];
  }

  /* Pictograma: barras de grosor constante separadas por un hueco */
  function pictograma(h, o) {
    const g = 4.1;
    const hom = pt(h.hombro, h.cadera, 0.08);
    const bar = (...p) => linea(...p);
    const out = [
      { d: bar(h.cadera, h.pF.rod, h.pF.tob, h.pF.punta), c: 'lejos', w: g * 1.9 },
      { d: bar(hom, h.bF.codo, h.bF.mano), c: 'lejos', w: g * 1.55 },
      { d: bar(h.cadera, h.pN.rod, h.pN.tob, h.pN.punta), c: 'cerca', w: g * 1.9, hueco: 1 },
      { d: bar(pt(h.cadera, h.hombro, 0.02), pt(h.cadera, h.hombro, 0.94)), c: 'cerca', w: g * 3, hueco: 1 },
    ];
    if (o.tripa) out.push({ d: circulo(lado(h, 0.34, 6.6), 7.6), c: 'cerca', relleno: 1 });
    out.push({ d: bar(hom, h.bN.codo, h.bN.mano), c: 'brazo', w: g * 1.55, hueco: 1 });
    out.push({ d: circulo([h.cabeza[0], h.cabeza[1] + 1.6], 6.7), c: 'cerca', relleno: 1 });
    return out;
  }

  /* Trazo: una sola línea pintada, como en el suelo de una pista */
  function trazo(h, o) {
    const w = 3.6;
    const out = [
      { d: linea(h.cadera, h.pF.rod, h.pF.tob, h.pF.punta), c: 'lejos', w },
      { d: linea(h.hombro, h.bF.codo, h.bF.mano), c: 'lejos', w },
      { d: linea(h.hombro, h.cadera, h.pN.rod, h.pN.tob, h.pN.punta), c: 'cerca', w },
      { d: linea(h.hombro, h.bN.codo, h.bN.mano), c: 'cerca', w },
      { d: circulo([h.cabeza[0], h.cabeza[1] + 1], 6.6), c: 'cerca', w },
    ];
    if (o.tripa) {
      const a = lado(h, 0.66, 0), b = lado(h, 0.02, 0), m = lado(h, 0.32, 14);
      out.push({ d: `M${P(a)}Q${P(m)} ${P(b)}`, c: 'cerca', w });
    }
    return out;
  }
  const ESTILO = { silueta, pictograma, trazo };

  /* ---- objetos ---- */
  const OBJ = {
    silla: x => [{ d: linea([x - 10, 46], [x - 10, 22], [x + 12, 22]), c: 'obj', w: 2.6 }, { d: linea([x - 10, 22], [x - 12, 0]), c: 'obj', w: 2.6 }, { d: linea([x + 10, 22], [x + 12, 0]), c: 'obj', w: 2.6 }],
    ruedas: x => [
      { d: linea([x - 15, 58], [x - 11, 54], [x - 11, 25], [x + 14, 25], [x + 22, 8], [x + 32, 8]), c: 'obj', w: 2.6 },
      { d: circulo([x - 4, 17], 15.7), c: 'obj', w: 2.6 }, { d: circulo([x - 4, 17], 1.6), c: 'obj', relleno: 1 },
      { d: circulo([x + 19, 4], 2.9), c: 'obj', w: 2.2 },
    ],
    pelota: x => [{ d: circulo([x, 13.4], 13.4), c: 'obj', relleno: 1 }],
    pared: x => [{ d: linea([x, 0], [x, 112]), c: 'obj', w: 2.6 }],
    esterilla: (x, a = 40) => [{ d: linea([x - a, -1.6], [x + a, -1.6]), c: 'marca', w: 3.2 }],
    anclaje: x => [{ d: linea([x, 0], [x, 86]), c: 'obj', w: 2.6 }],
    bebe: x => [{ d: linea([x - 13, 1.4], [x + 13, 1.4]), c: 'marca', w: 2.4 }, { d: circulo([x - 6, 6.4], 3.7), c: 'cerca', relleno: 1 }, { d: capsula([x, 5.2], 3, [x + 5, 4.6], 2.5) + capsula([x + 5, 4.8], 1.6, [x + 10, 8], 1.2) + capsula([x, 6], 1.2, [x - 1, 12], 0.9), c: 'cerca', relleno: 1 }],
  };

  /* ---- posturas ---- */
  const DE_PIE = { cadera: [0, 50], tronco: 0, pieN: [2, 2.4], pieF: [-4, 2.4] };
  const SENT = { cadera: [0, 27], tronco: 2, pieN: [23, 2.4], pieF: [19, 2.4] };
  const RUED = { cadera: [0, 31], tronco: 2, pieN: [25, 10.4], pieF: [23, 10.4] };
  const PELO = { cadera: [0, 31], tronco: 2, pieN: [23, 2.4], pieF: [17, 2.4] };
  const remo = (base, alt) => ({
    a: { ...base, manoN: [27, alt - 5], manoF: [28, alt - 4] },
    b: { ...base, tronco: base.tronco - 2, manoN: [6, alt - 14], manoF: [8, alt - 13] },
  });

  const EJ = {
    'remo-pie': { ...remo({ ...DE_PIE, cadera: [0, 48.6], pieN: [7, 2.4], pieF: [-9, 2.4] }, 77), obj: [['anclaje', 62]], banda: [62, 72], caja: [-24, 74] },
    'remo-embarazo': { ...remo(PELO, 60), obj: [['pelota', 0], ['anclaje', 62]], banda: [62, 56], tripa: 1, caja: [-24, 74] },
    'remo-posparto': { ...remo(SENT, 56), obj: [['silla', 0], ['anclaje', 62], ['bebe', -34]], banda: [62, 52], caja: [-52, 74] },
    'remo-ruedas': { ...remo(RUED, 60), obj: [['ruedas', 0], ['anclaje', 66]], banda: [66, 56], caja: [-26, 76] },
    'remo-pareja': { ...remo(SENT, 56), obj: [['silla', 0]], pareja: 84, banda: 'pareja', caja: [-22, 106] },

    'sentarse-pie': { a: { ...SENT, tronco: 16, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [25, 58], manoF: [24, 57] }, b: { cadera: [13, 50], tronco: 1, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [28, 57], manoF: [27, 56] }, obj: [['silla', 0]], caja: [-24, 46] },
    'sentarse-embarazo': { a: { ...SENT, tronco: 16, pieN: [19, 2.4], pieF: [11, 2.4], manoN: [29, 46], manoF: [28, 45] }, b: { cadera: [13, 50], tronco: 1, pieN: [19, 2.4], pieF: [11, 2.4], manoN: [31, 52], manoF: [30, 51] }, obj: [['silla', 0], ['silla2', 41]], tripa: 1, caja: [-24, 56] },
    'sentarse-posparto': { a: { ...SENT, tronco: 14, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [13, 44], manoF: [12, 43] }, b: { cadera: [13, 50], tronco: 0, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [21, 63], manoF: [20, 62] }, obj: [['silla', 0], ['bebe', 44]], caja: [-24, 62] },
    'sentarse-ruedas': { a: { ...RUED, tronco: 6, manoN: [3, 35], manoF: [4, 35] }, b: { ...RUED, cadera: [0, 38], tronco: 6, pieN: [25, 12], pieF: [23, 12], manoN: [3, 35], manoF: [4, 35] }, obj: [['ruedas', 0]], caja: [-26, 48] },
    'sentarse-pareja': { a: { ...SENT, tronco: 14, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [27, 50], manoF: [27, 50] }, b: { cadera: [13, 50], tronco: 1, pieN: [17, 2.4], pieF: [13, 2.4], manoN: [37, 62], manoF: [37, 62] }, obj: [['silla', 0]], pareja: 74, soloA: 1, parejaDe: { cadera: [0, 50], tronco: 4, pieN: [4, 2.4], pieF: [-5, 2.4] }, caja: [-22, 92] },

    'empuje-pie': { a: { cadera: [-14.4, 49.6], tronco: 14, cabeza: -6, pieN: [-26, 3], pieF: [-28, 3], manoN: [21, 76], manoF: [21, 73] }, b: { cadera: [-6.5, 47], tronco: 24, cabeza: -8, pieN: [-26, 3], pieF: [-28, 3], manoN: [21, 76], manoF: [21, 73] }, obj: [['pared', 24]], caja: [-40, 34] },
    'empuje-embarazo': { a: { cadera: [-14.4, 49.6], tronco: 12, cabeza: -6, pieN: [-24, 3], pieF: [-31, 3], manoN: [21, 78], manoF: [21, 74] }, b: { cadera: [-8, 47.5], tronco: 20, cabeza: -8, pieN: [-24, 3], pieF: [-31, 3], manoN: [21, 78], manoF: [21, 74] }, obj: [['pared', 24]], tripa: 1, caja: [-44, 34] },
    'empuje-posparto': { a: { cadera: [0, 27], tronco: 76, cabeza: 4, pieN: [-22, 4], pieF: [-23, 4], aN: 264, aF: 264, manoN: [29, 2.4], manoF: [31, 2.4] }, b: { cadera: [3, 24], tronco: 84, cabeza: 2, pieN: [-22, 4], pieF: [-23, 4], aN: 264, aF: 264, manoN: [29, 2.4], manoF: [31, 2.4] }, obj: [['esterilla', 6, 40], ['bebe', 62]], caja: [-36, 80] },
    'empuje-ruedas': { a: { ...RUED, manoN: [13, 58], manoF: [14, 59] }, b: { ...RUED, manoN: [30, 62], manoF: [30, 62] }, obj: [['ruedas', 0], ['anclajeAtras', -30]], bandaAtras: [-30, 60], caja: [-36, 48] },
    'empuje-pareja': { a: { ...SENT, manoN: [16, 50], manoF: [16, 50] }, b: { ...SENT, manoN: [30, 55], manoF: [30, 55] }, obj: [['silla', 0]], pareja: 72, caja: [-22, 94] },

    puente: { a: { cadera: [2, 7], tronco: -90, cabeza: 6, pieN: [30, 2.4], pieF: [28, 2.4], manoN: [2, 3], manoF: [3, 3] }, b: { cadera: [0, 21], tronco: -117, cabeza: 34, pieN: [30, 2.4], pieF: [28, 2.4], manoN: [2, 3.4], manoF: [3, 3.4] }, obj: [['esterilla', -4, 46]], caja: [-52, 46] },
    contrarios: { a: { cadera: [0, 27], tronco: 78, cabeza: 4, pieN: [-22, 4], pieF: [-23, 4], aN: 264, aF: 264, manoN: [29, 2.4], manoF: [30, 2.4] }, b: { cadera: [0, 27], tronco: 80, cabeza: 2, pieN: [-22, 4], pieF: [-47.6, 32], aN: 264, aF: 258, manoN: [58, 37], manoF: [30, 2.4] }, obj: [['esterilla', 4, 46]], caja: [-58, 64] },
    marcha: { a: { ...SENT, manoN: [10, 34], manoF: [14, 42] }, b: { ...SENT, pieN: [19, 15], manoN: [18, 42], manoF: [8, 34] }, obj: [['silla', 0]], caja: [-24, 42] },
    hombro: { a: { ...SENT, manoN: [11, 62], manoF: [12, 62] }, b: { ...SENT, manoN: [5, 86], manoF: [7, 86] }, obj: [['silla', 0]], pesa: 1, caja: [-24, 42] },
    respira: { a: { ...PELO, manoN: [9, 42], manoF: [10, 41] }, b: { ...PELO, tronco: -1, manoN: [11, 43], manoF: [12, 42] }, obj: [['pelota', 0]], caja: [-26, 42] },
    apoyo: { a: { ...DE_PIE, manoN: [24, 54], manoF: [4, 50] }, b: { ...DE_PIE, pieN: [12, 20], aN: 70, manoN: [24, 54], manoF: [4, 50] }, obj: [['silla2', 30]], caja: [-22, 48] },
  };
  OBJ.tableta = x => [{ d: linea([x - 3, 57], [x + 7, 73]), c: 'obj', w: 2 }];
  EJ.dunia = { a: { ...DE_PIE, cabeza: 8, manoN: [20, 60], manoF: [23, 66] }, b: { ...DE_PIE, cabeza: 5, manoN: [22, 63], manoF: [24, 68] }, obj: [['tableta', 22]], caja: [-30, 40] };
  EJ['brazos-pelota'] = { a: { ...PELO, manoN: [27, 58], manoF: [28, 60] }, b: { ...PELO, manoN: [17, 88], manoF: [20, 87] }, obj: [['pelota', 0]], caja: [-26, 44] };
  EJ.correr = { a: { cadera: [0, 51], tronco: 9, pieN: [17, 24], pieF: [-27, 17], aN: 80, aF: 20, manoN: [-9, 63], manoF: [20, 74] }, b: { cadera: [0, 54], tronco: 7, pieN: [22, 30], pieF: [-31, 22], aN: 88, aF: 8, manoN: [-14, 66], manoF: [23, 79] }, obj: [], caja: [-38, 38], ciclo: 1300 };
  /* ---- entrenamiento funcional ---- */
  /* pesa rusa: sigue a la mano. cajón y barra de apoyo como objetos fijos */
  OBJ.cajon = (x, h = 20, w = 26) => [{ d: `M${P([x, 0])}L${P([x, h])}L${P([x + w, h])}L${P([x + w, 0])}Z`, c: 'obj', w: 2.6 }];
  OBJ.palo = x => [{ d: linea([x, 0], [x, 74]), c: 'obj', w: 2.6 }];
  /* sentadilla */
  EJ['sentadilla-pesa'] = { a: { cadera: [0, 50], tronco: 1, pieN: [4, 2.4], pieF: [-5, 2.4], manoN: [13, 64], manoF: [14, 65] }, b: { cadera: [-13, 21], tronco: 24, cabeza: -14, pieN: [4, 2.4], pieF: [-5, 2.4], manoN: [12, 40], manoF: [13, 41] }, obj: [], rusa: 1, caja: [-34, 32] };
  EJ['sentadilla-silla'] = { ...EJ['sentarse-pie'] };
  EJ['sentadilla-embarazo'] = { a: { cadera: [0, 50], tronco: 1, pieN: [6, 2.4], pieF: [-7, 2.4], manoN: [21, 52], manoF: [22, 53] }, b: { cadera: [-9, 30], tronco: 14, cabeza: -8, pieN: [6, 2.4], pieF: [-7, 2.4], manoN: [21, 52], manoF: [22, 53] }, obj: [['silla2', 28]], tripa: 1, caja: [-30, 46] };
  EJ['sentadilla-posparto'] = EJ['sentarse-posparto'];
  EJ['sentadilla-sentado'] = { a: { ...SENT, pieN: [23, 2.4], pieF: [19, 2.4], manoN: [2, 26], manoF: [3, 26] }, b: { ...SENT, tronco: -4, pieN: [44, 14], aN: 100, pieF: [19, 2.4], manoN: [2, 26], manoF: [3, 26] }, obj: [['silla', 0]], caja: [-24, 56] };
  /* peso muerto: la cadera va atrás */
  EJ['pesomuerto-pesa'] = { a: { cadera: [0, 50], tronco: 0, pieN: [4, 2.4], pieF: [-3, 2.4], manoN: [6, 49], manoF: [8, 49] }, b: { cadera: [-15, 40], tronco: 72, cabeza: -26, pieN: [4, 2.4], pieF: [-3, 2.4], manoN: [13, 20], manoF: [15, 20] }, obj: [], rusa: 1, caja: [-36, 36] };
  EJ['pesomuerto-inicio'] = { a: { cadera: [0, 50], tronco: 0, pieN: [4, 2.4], pieF: [-3, 2.4], manoN: [7, 47], manoF: [8, 47] }, b: { cadera: [-12, 44], tronco: 52, cabeza: -18, pieN: [4, 2.4], pieF: [-3, 2.4], manoN: [11, 33], manoF: [12, 33] }, obj: [], caja: [-34, 32] };
  EJ['pesomuerto-embarazo'] = { a: { cadera: [0, 50], tronco: 0, pieN: [6, 2.4], pieF: [-6, 2.4], manoN: [9, 49], manoF: [11, 49] }, b: { cadera: [-13, 43], tronco: 50, cabeza: -18, pieN: [6, 2.4], pieF: [-6, 2.4], manoN: [15, 33], manoF: [17, 33] }, obj: [['cajon', 5, 20, 24]], rusa: 1, tripa: 1, caja: [-34, 34] };
  EJ['pesomuerto-posparto'] = { ...EJ['pesomuerto-inicio'], obj: [['bebe', 34]], caja: [-34, 50] };
  EJ['pesomuerto-sentado'] = { a: { ...SENT, manoN: [16, 33], manoF: [18, 33] }, b: { ...SENT, tronco: 46, cabeza: -18, manoN: [28, 18], manoF: [30, 18] }, obj: [['silla', 0]], rusa: 1, caja: [-24, 44] };
  /* empuje en el suelo, completo */
  const APOYO = { pieN: [-46, 7], pieF: [-47, 7], aN: 200, aF: 200 };
  EJ['empuje-plancha'] = { a: { cadera: [-1, 20], tronco: 74, cabeza: 2, ...APOYO, manoN: [30, 2.2], manoF: [32, 2.2] }, b: { cadera: [0, 11], tronco: 84, cabeza: 0, ...APOYO, manoN: [30, 2.2], manoF: [32, 2.2] }, obj: [['esterilla', -4, 52]], caja: [-60, 52] };
  EJ['remo-pesa'] = { a: { cadera: [-15, 42], tronco: 60, cabeza: -18, pieN: [4, 2.4], pieF: [-10, 2.4], manoN: [13, 28], manoF: [30, 50] }, b: { cadera: [-15, 42], tronco: 58, cabeza: -18, pieN: [4, 2.4], pieF: [-10, 2.4], manoN: [0, 45], manoF: [30, 50] }, obj: [['silla2', 36]], rusa: 1, caja: [-36, 54] };
  EJ['pesomuerto-pie'] = EJ['pesomuerto-inicio'];
  EJ['pesomuerto-silla'] = EJ['pesomuerto-sentado'];
  /* paseo con pesas y subida al cajón, para la biblioteca */
  EJ['paseo-pesa'] = { a: { cadera: [0, 49], tronco: 2, pieN: [13, 4], pieF: [-12, 6], aN: 96, aF: 60, manoN: [2, 48], manoF: [0, 48] }, b: { cadera: [0, 50], tronco: 2, pieN: [16, 5], pieF: [-15, 8], aN: 100, aF: 52, manoN: [3, 49], manoF: [-1, 49] }, obj: [], rusa: 1, ciclo: 1500, caja: [-30, 34] };
  EJ['cajon-pie'] = { a: { cadera: [-4, 48], tronco: 8, pieN: [12, 22.4], pieF: [-8, 2.4], manoN: [-8, 52], manoF: [14, 62] }, b: { cadera: [10, 70], tronco: 2, pieN: [12, 22.4], pieF: [8, 22.4], manoN: [12, 72], manoF: [6, 72] }, obj: [['cajon', 2, 20, 28]], alto: 124, caja: [-26, 42] };
  const sin = (e, q) => ({ ...e, tripa: 0, obj: e.obj.filter(o => o[0] !== q) });
  EJ['remo-silla'] = { ...sin(EJ['remo-posparto'], 'bebe'), caja: [-24, 74] };
  EJ['empuje-silla'] = { a: { ...SENT, manoN: [13, 54], manoF: [14, 55] }, b: { ...SENT, manoN: [30, 58], manoF: [30, 58] }, obj: [['silla', 0], ['anclajeAtras', -30]], bandaAtras: [-30, 56], caja: [-36, 48] };
  EJ['sentadilla-apoyo'] = { ...EJ['sentadilla-embarazo'], tripa: 0 };
  EJ['pesomuerto-cajon'] = { ...EJ['pesomuerto-embarazo'], tripa: 0 };
  EJ['remo-pelota'] = sin(EJ['remo-embarazo']);
  EJ['sentarse-silla'] = EJ['sentarse-pie'];
  EJ['sentarse-apoyo'] = sin(EJ['sentarse-embarazo']);
  EJ['empuje-suelo'] = { ...sin(EJ['empuje-posparto'], 'bebe'), caja: [-36, 48] };
  EJ['puente-suelo'] = EJ.puente;
  EJ['contrarios-suelo'] = EJ.contrarios;
  EJ['marcha-silla'] = EJ.marcha;
  EJ['hombro-silla'] = EJ.hombro;
  EJ['hombro-ruedas'] = { a: { ...RUED, manoN: [11, 66], manoF: [12, 66] }, b: { ...RUED, manoN: [5, 90], manoF: [7, 90] }, obj: [['ruedas', 0]], pesa: 1, caja: [-26, 46] };
  EJ['respira-pelota'] = EJ.respira;
  EJ['apoyo-pie'] = EJ.apoyo;
  /* sillas de apoyo: respaldo hacia la persona */
  OBJ.silla2 = x => [{ d: linea([x - 6, 50], [x - 6, 22], [x + 14, 22]), c: 'obj', w: 2.6 }, { d: linea([x - 6, 22], [x - 8, 0]), c: 'obj', w: 2.6 }, { d: linea([x + 12, 22], [x + 14, 0]), c: 'obj', w: 2.6 }];
  OBJ.anclajeAtras = OBJ.anclaje;

  function pieza(q, ox, esp) {
    const tr = ox || esp ? ` transform="translate(${f(ox || 0)} 0)${esp ? ' scale(-1 1)' : ''}"` : '';
    if (q.w) return (q.hueco ? `<path class="fg-hueco" d="${q.d}" stroke-width="${q.w + 3.2}"${tr}/>` : '') + `<path class="fg-l fg-${q.c}" d="${q.d}" stroke-width="${q.w}"${tr}/>`;
    return `<path class="fg-r fg-${q.c}" d="${q.d}"${tr}/>`;
  }

  function dibuja(ej, t, o) {
    const e = EJ[ej], st = ESTILO[o.estilo || 'silueta'];
    const h = huesos(entre(e.a, e.b, t));
    let fondo = '', s = '';
    for (const [n, ...a] of e.obj || []) fondo += OBJ[n](...a).map(q => pieza(q)).join('');
    const px = e.pareja;
    let h2 = null;
    if (px) {
      const base = e.parejaDe ? { ...e.parejaDe, manoN: [px - h.bN.mano[0], h.bN.mano[1]], manoF: [px - h.bF.mano[0], h.bF.mano[1]] } : entre(e.a, e.b, t);
      h2 = huesos(base);
      if (!e.soloA) fondo += OBJ.silla(0).map(q => pieza(q, px, 1)).join('');
    }
    const cinta = (a, b) => `<path class="fg-l fg-banda" d="${linea(a, b)}" stroke-width="2"/>`;
    if (e.banda === 'pareja') s += cinta(h.bN.mano, [px - h2.bN.mano[0], h2.bN.mano[1]]);
    else if (e.banda) s += cinta(h.bN.mano, e.banda);
    if (e.bandaAtras) s += `<path class="fg-l fg-banda" d="${linea(e.bandaAtras, pt(h.cadera, h.hombro, 0.86), h.bN.mano)}" stroke-width="2"/>`;
    const cuerpo = st(h, { tripa: e.tripa || o.tripa, pelo: o.pelo }).map(q => pieza(q)).join('');
    if (h2) s += st(h2, { pelo: 'coleta' }).map(q => pieza(q, px, 1)).join('');
    s += cuerpo;
    if (e.rusa) { const [x, y] = h.bN.mano; s += `<path class="fg-l fg-banda" d="M${P([x - 3, y - 5])}L${P([x - 3.4, y])}L${P([x + 3.4, y])}L${P([x + 3, y - 5])}" stroke-width="2.4"/><path class="fg-r fg-banda" d="${circulo([x, y - 9.6], 5.8)}"/>`; }
    if (e.pesa) s += `<path class="fg-r fg-banda" d="${circulo(h.bN.mano, 4.6)}"/>`;
    return { fondo, s };
  }

  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const suave = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const vivos = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const v = e.target.__fig; if (v) { v.visible = e.isIntersecting; arranca(); } }), { rootMargin: '80px' }) : null;
  let raf = 0;
  function tic(ms) {
    raf = 0;
    let hay = false;
    for (const v of vivos) {
      if (!v.el.isConnected) { vivos.delete(v); io?.unobserve(v.el); continue; }
      if (!v.visible || v.pausa) continue;
      hay = true;
      const ciclo = EJ[v.ej].ciclo || v.o.ciclo || 4200, x = ((ms + (v.o.desfase || 0)) % ciclo) / ciclo;
      /* sube, aguanta, baja más despacio, aguanta */
      const t = x < 0.3 ? suave(x / 0.3) : x < 0.42 ? 1 : x < 0.88 ? 1 - suave((x - 0.42) / 0.46) : 0;
      if (Math.abs(t - v.t) > 0.002) { v.t = t; v.pinta(); }
    }
    if (hay && !quieto.matches) raf = requestAnimationFrame(tic);
  }
  function arranca() { if (!raf && !quieto.matches) raf = requestAnimationFrame(tic); }
  quieto.addEventListener?.('change', () => { if (!quieto.matches) arranca(); });

  /* Monta una figura en un <svg>. Devuelve { cambia(ejercicio), pausa(bool) } */
  function monta(svg, ej, o = {}) {
    svg.innerHTML = '<g class="fg-sombra"></g><g class="fg-fondo"></g><g class="fg-persona"></g>';
    const [gs, gf, gp] = svg.children;
    const v = { el: svg, ej, o, t: o.t ?? (EJ[ej].ciclo ? 0 : 0.55), visible: true, pausa: false };
    const encuadra = () => {
      const c = o.caja || EJ[v.ej].caja, alto = Math.max(o.alto || 0, EJ[v.ej].alto || 0) || 112;
      const w = c[1] - c[0], min = o.ancho || 0, extra = Math.max(0, min - w) / 2;
      svg.setAttribute('viewBox', `${f(c[0] - extra)} ${-alto} ${f(w + extra * 2)} ${alto + (o.bajo ?? 5)}`);
    };
    v.pinta = () => {
      const { fondo, s } = dibuja(v.ej, v.t, o);
      gf.innerHTML = fondo; gp.innerHTML = s;
      if (o.sombra) { gs.innerHTML = fondo + s; gs.setAttribute('transform', o.sombra); }
    };
    encuadra(); v.pinta();
    svg.__fig = v; vivos.add(v);
    if (o.fija) v.pausa = true; else { io?.observe(svg); arranca(); }
    return {
      cambia(n) { v.ej = n; encuadra(); v.pinta(); },
      pausa(b) { v.pausa = b; if (!b) arranca(); },
      sombra(s) { o.sombra = s; v.pinta(); },
    };
  }
  /* <svg data-fig="remo-pie" data-estilo="silueta"></svg> */
  function todas(raiz = document, base = {}) {
    raiz.querySelectorAll('svg[data-fig]:not([data-lista])').forEach((s, i) => {
      s.dataset.lista = '1';
      monta(s, s.dataset.fig, { desfase: i * 370, ...base, estilo: s.dataset.estilo || base.estilo, fija: s.hasAttribute('data-fija'), pelo: s.dataset.pelo || base.pelo });
    });
  }
  window.Figura = { monta, todas, dibuja, lista: Object.keys(EJ) };
})();
