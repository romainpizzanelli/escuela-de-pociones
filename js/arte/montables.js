// Figuras que se montan (plan, paquete 06): arbol, esqueleto, flor y cara con mano, por partes.
// Cada figura se compone al pedirla (usa EP.trazo), en un espacio de 320 x 300 unidades.
// Parte: { id, s: svg, delante?: svg por encima de todas, sil: [d], caja: [x,y,w,h], muestra?: caja para la bandeja,
//          zonas: [[x,y,w,h]] sin solaparse entre partes, ancla: [x,y] donde se ata el hilo, rotulo: [x,y] centro de la etiqueta }
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  EP.arte = EP.arte || {};

  const f = (n) => Math.round(n * 10) / 10;
  // curva suave por los puntos (Catmull-Rom), muestreada y con el temblor de la tinta
  function curva(p, cerrada = true, semilla = 3, amp = 1.7) {
    const n = p.length, out = [];
    const en = (i) => p[cerrada ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (cerrada ? n : n - 1); i++) {
      const a = en(i - 1), b = en(i), c = en(i + 1), d = en(i + 2);
      const pasos = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
      for (let k = 0; k < pasos; k++) {
        const t = k / pasos, t2 = t * t, t3 = t2 * t;
        const v = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        out.push([v(0), v(1)]);
      }
    }
    if (!cerrada) out.push(p[n - 1]);
    return 'M' + out.map((q) => { const r = EP.trazo.tinta(q[0], q[1], semilla, amp); return f(r[0]) + ' ' + f(r[1]); }).join('L') + (cerrada ? 'Z' : '');
  }
  const forma = (d, relleno = 'var(--papel)', ancho = 3.6, extra = '') => `<path d="${d}" fill="${relleno}" stroke="var(--tinta)" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const raya = (d, ancho = 2.2, color = 'var(--tinta)') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const raso = (d, color) => `<path d="${d}" fill="${color}"/>`;
  const linea = (p, semilla, amp) => curva(p, false, semilla, amp);
  // contorno de una rama que adelgaza: puntos del eje y ancho en cada uno
  function rama(eje, anchos) {
    const izq = [], der = [];
    eje.forEach((q, i) => {
      const a = eje[Math.max(0, i - 1)], b = eje[Math.min(eje.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = anchos[i] / 2;
      izq.push([q[0] + nx * w, q[1] + ny * w]);
      der.push([q[0] - nx * w, q[1] - ny * w]);
    });
    return izq.concat(der.reverse());
  }
  const ovalo = (cx, cy, rx, ry, n = 10, giro = 0) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry, g = giro * Math.PI / 180;
    return [cx + x * Math.cos(g) - y * Math.sin(g), cy + x * Math.sin(g) + y * Math.cos(g)];
  });
  const espejo = (p, eje = 160) => p.map(([x, y]) => [2 * eje - x, y]);
  // una hoja con su nervio, de (x,y) hacia el angulo g
  function hoja(x, y, largo, g, relleno, ancho = 2.4) {
    const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180);
    const m = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const p = [m(0, 0), m(largo * 0.28, -largo * 0.3), m(largo * 0.68, -largo * 0.27), m(largo, 0), m(largo * 0.68, largo * 0.27), m(largo * 0.28, largo * 0.3)];
    return { d: curva(p, true, 5, 1), s: forma(curva(p, true, 5, 1), relleno, ancho) + raya(linea([m(1, 0), m(largo * 0.75, 0)], 6, 0.8), 1.4) };
  }
  // la tierra: banda con su linea y piedrecitas
  function tierra(y) {
    const p = [[8, y], [80, y - 2], [160, y + 1], [240, y - 1], [312, y + 1], [306, y + 30], [310, 296], [160, 299], [12, 296], [15, y + 26]];
    let s = raso(curva(p, true, 9), '#EFE7F7') + raya(linea([[2, y + 1], [80, y - 2], [160, y + 1], [240, y - 1], [318, y + 1]], 9), 4);
    for (const [x, dy] of [[34, 20], [62, 45], [44, 56], [262, 22], [288, 46], [250, 55], [228, 36], [88, 28]]) s += forma(curva(ovalo(x, Math.min(292, y + dy), 3.6, 2.6, 6), true, 2, 0.6), '#D9C9EC', 1.6);
    return s;
  }

  // ---------------------------------------------------------------- arbol
  function arbol() {
    // copa: nube festoneada
    const borde = [[52, 122], [28, 98], [40, 66], [70, 56], [74, 30], [108, 20], [134, 30], [152, 8], [190, 10], [204, 28], [238, 22], [258, 46], [252, 62], [288, 72], [294, 106], [270, 124], [284, 150], [258, 170], [226, 160], [206, 172], [160, 160], [116, 174], [92, 160], [62, 170], [36, 150]];
    const copa = curva(borde, true, 4, 2.4);
    let hojas = forma(copa, 'var(--t1)', 4.4);
    for (const [x, y, g] of [[62, 82, -30], [96, 46, 20], [124, 62, -60], [168, 30, 10], [214, 50, 40], [250, 90, 15], [196, 62, -20], [56, 130, 30], [118, 142, -15], [208, 146, 25], [262, 138, -35], [142, 40, 50], [88, 108, -50], [236, 114, 60]]) {
      hojas += raya(linea([[x, y], [x + 8 * Math.cos(g / 57), y - 6], [x + 17 * Math.cos(g / 57), y + 3]], 3, 0.8), 2.4, 'var(--t3)');
    }
    // hojas sueltas en la punta de las ramas
    let delante = '';
    for (const [x, y, g] of [[112, 84, -150], [112, 84, -80], [160, 58, -125], [160, 58, -55], [210, 84, -100], [210, 84, -25], [128, 112, 165], [194, 112, 10]]) delante += hoja(x, y, 24, g, 'var(--t3)').s;
    const tronco = [[140, 244], [147, 224], [146, 198], [142, 176], [146, 160], [160, 152], [176, 160], [180, 178], [175, 200], [175, 224], [183, 244], [170, 240], [160, 245], [150, 240]];
    const ramas = [
      rama([[153, 170], [140, 140], [126, 112], [112, 84]], [22, 15, 10, 5]),
      rama([[161, 166], [157, 128], [163, 96], [160, 58]], [23, 15, 10, 5]),
      rama([[169, 172], [182, 140], [196, 118], [210, 84]], [22, 15, 10, 5]),
      rama([[138, 136], [132, 122], [128, 112]], [9, 7, 4]),
      rama([[182, 140], [188, 124], [194, 112]], [9, 7, 4])
    ];
    const dr = ramas.map((p, i) => curva(p, true, 11 + i, 1.4));
    const raices = [
      rama([[157, 238], [160, 262], [155, 280], [160, 296]], [22, 13, 8, 3]),
      rama([[150, 240], [132, 252], [112, 254], [92, 270], [80, 286]], [18, 12, 9, 6, 2]),
      rama([[170, 240], [190, 252], [210, 254], [226, 268], [242, 280]], [18, 12, 9, 6, 2]),
      rama([[122, 253], [122, 268], [114, 284]], [8, 5, 2]),
      rama([[196, 253], [192, 270], [198, 288]], [8, 5, 2])
    ];
    const drz = raices.map((p, i) => curva(p, true, 21 + i, 1.4));
    const manzana = (x, y) => {
      const d = curva([[x, y - 9], [x + 9, y - 13], [x + 15, y - 3], [x + 10, y + 11], [x + 2, y + 13], [x - 5, y + 13], [x - 13, y + 5], [x - 13, y - 7], [x - 6, y - 12]], true, 7, 1);
      return { d, s: forma(d, 'var(--t2)', 3) + raya(linea([[x, y - 9], [x + 1, y - 15], [x + 4, y - 19]], 3, 0.5), 2.8) + raya(linea([[x - 8, y - 4], [x - 7, y - 8], [x - 3, y - 9]], 2, 0.4), 2.4, 'var(--papel)') + hoja(x + 3, y - 16, 12, -10, 'var(--t3)', 1.8).s };
    };
    const frutos = [[66, 104], [96, 140], [54, 144], [254, 98], [228, 138], [262, 146]].map(([x, y]) => manzana(x, y));
    return {
      w: 320, h: 300, fondo: tierra(238),
      orden: ['hojas', 'raices', 'ramas', 'tronco', 'frutos'],
      partes: [
        { id: 'raices', s: drz.map((d) => forma(d, 'var(--t5)', 3)).join('') + raya(linea([[140, 248], [120, 256], [106, 262]], 4, 0.6), 1.6), sil: drz, caja: [72, 232, 178, 68], zonas: [[80, 231, 160, 69]], ancla: [112, 262], rotulo: [52, 268] },
        { id: 'tronco', s: forma(curva(tronco, true, 8), 'var(--t4)', 4) + raya(linea([[155, 232], [156, 208], [153, 188], [156, 172]], 5, 0.8)) + raya(linea([[167, 236], [165, 220], [168, 206]], 6, 0.8)) + raya(linea([[171, 190], [169, 176]], 6, 0.6)), sil: [curva(tronco, true, 8)], caja: [136, 148, 50, 100], zonas: [[126, 162, 69, 69]], ancla: [176, 208], rotulo: [262, 212] },
        { id: 'ramas', s: dr.map((d) => forma(d, 'var(--t4)', 3.2)).join(''), sil: dr, caja: [106, 52, 110, 124], zonas: [[116, 80, 88, 82]], ancla: [193, 122], rotulo: [278, 186] },
        { id: 'hojas', s: hojas, delante, sil: [copa], caja: [24, 4, 274, 172], zonas: [[58, 2, 204, 78]], ancla: [108, 38], rotulo: [48, 20] },
        { id: 'frutos', s: frutos.map((m) => m.s).join(''), sil: frutos.map((m) => m.d), caja: [38, 76, 240, 84], muestra: [38, 88, 74, 72], zonas: [[34, 80, 82, 84], [204, 80, 82, 84]], ancla: [58, 154], rotulo: [48, 208] }
      ]
    };
  }

  // ---------------------------------------------------------------- esqueleto (Clac, de frente)
  // un hueso entre a y b: caña y dos cabezas redondeadas
  function hueso(a, b, ancho, semilla) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    const m = (u, v) => [a[0] + ux * u - uy * v, a[1] + uy * u + ux * v], w = ancho / 2, k = ancho * 0.74;
    const p = [m(-2, 0), m(0, -k * 0.85), m(k * 0.8, -k * 0.75), m(k * 1.3, -w * 0.75), m(l / 2, -w * 0.62), m(l - k * 1.3, -w * 0.75), m(l - k * 0.8, -k * 0.75), m(l, -k * 0.85), m(l + 2, 0),
      m(l, k * 0.85), m(l - k * 0.8, k * 0.75), m(l - k * 1.3, w * 0.75), m(l / 2, w * 0.62), m(k * 1.3, w * 0.75), m(k * 0.8, k * 0.75), m(0, k * 0.85)];
    return curva(p, true, semilla, 0.9);
  }
  function esqueleto() {
    const craneoD = curva([[160, 3], [188, 9], [198, 31], [193, 54], [180, 62], [178, 79], [160, 84], [142, 79], [140, 62], [127, 54], [122, 31], [132, 9]], true, 3);
    const craneo = forma(craneoD, 'var(--papel)', 4) +
      forma(curva(ovalo(143.5, 40, 11.5, 12.5, 8), true, 4, 1), 'var(--tinta)', 2) + forma(curva(ovalo(176.5, 40, 11.5, 12.5, 8), true, 5, 1), 'var(--tinta)', 2) +
      '<circle cx="147" cy="36" r="3.6" fill="var(--papel)"/><circle cx="180" cy="36" r="3.6" fill="var(--papel)"/>' +
      raso(curva([[160, 49], [165, 58], [160, 56], [155, 58]], true, 6, 0.5), 'var(--tinta)') +
      raya(linea([[145, 64], [153, 70], [160, 71], [167, 70], [175, 64]], 7, 0.6), 3) +
      raya('M153 67.5V75M160 69V77M167 67.5V75', 2) + raya(linea([[129, 27], [134, 16], [144, 10]], 2, 0.5), 2.4, 'var(--t5)');
    // vertebras
    const vert = [];
    for (let i = 0; i < 9; i++) {
      const y = 92 + i * 11.8, w = 8 + i * 0.5;
      vert.push(curva([[160 - w, y - 3], [160, y - 5], [160 + w, y - 3], [160 + w + 2, y + 2], [160 + w - 1, y + 5], [160, y + 4], [160 - w + 1, y + 5], [160 - w - 2, y + 2]], true, 30 + i, 0.8));
    }
    const columna = raya('M160 80V194', 6) + vert.map((d) => forma(d, 'var(--papel)', 2.8)).join('');
    // costillas: salen de la columna, abren y vuelven al esternon
    const cost = [];
    [[101, 38], [116, 46], [131, 48], [146, 43]].forEach(([y, r], i) => {
      const lado = [[152, y - 3], [152 - r * 0.55, y - 5], [153 - r, y + 5], [156 - r * 0.9, y + 16], [160 - r * 0.45, y + 17], [155, y + 12]];
      const p = rama(lado, [5, 6.6, 7, 6.6, 6, 4.5]);
      cost.push(curva(p, true, 40 + i, 0.8), curva(espejo(p), true, 50 + i, 0.8));
    });
    const esternon = curva([[153, 106], [167, 106], [165, 130], [163, 154], [160, 160], [157, 154], [155, 130]], true, 9, 0.8);
    const costillas = cost.map((d) => forma(d, 'var(--papel)', 2.6)).join('') + forma(esternon, 'var(--papel)', 2.8);
    // brazos con clavicula y mano
    const brazo = [hueso([150, 93], [112, 98], 8, 60), hueso([108, 101], [88, 147], 12, 61), hueso([85, 156], [69, 196], 7, 62), hueso([93, 157], [79, 198], 6, 63)];
    const mano = [[[72, 204], [60, 214], [55, 224]], [[74, 206], [68, 219], [66, 231]], [[78, 207], [76, 220], [77, 232]], [[80, 205], [85, 216], [88, 226]]];
    const dedos = mano.map((p, i) => curva(rama(p, [8, 6, 4]), true, 70 + i, 0.6));
    const brazoD = brazo.concat(dedos);
    const brazos = brazoD.map((d) => forma(d, 'var(--papel)', 2.8)).join('');
    const brazosD = brazoD.map((d, i) => {
      const src = i < 4 ? [[[150, 93], [112, 98]], [[108, 101], [88, 147]], [[85, 156], [69, 196]], [[93, 157], [79, 198]]][i] : null;
      return src ? hueso(espejo(src)[0], espejo(src)[1], [8, 12, 7, 6][i], 64 + i) : curva(espejo(rama(mano[i - 4], [8, 6, 4])), true, 75 + i, 0.6);
    });
    // cadera y piernas
    const cadera = [[154, 190], [144, 184], [128, 182], [122, 192], [130, 206], [144, 214], [156, 210], [160, 204], [164, 210], [176, 214], [190, 206], [198, 192], [192, 182], [176, 184], [166, 190], [160, 192]];
    const caderaD = curva(cadera, true, 80, 1);
    const pierna = [hueso([141, 213], [134, 250], 12, 81), hueso([133, 259], [131, 286], 9, 82), curva([[136, 288], [126, 287], [112, 292], [110, 298], [124, 299], [138, 297]], true, 83, 0.8)];
    const piernaD = [hueso([179, 213], [186, 250], 12, 84), hueso([187, 259], [189, 286], 9, 85), curva(espejo([[136, 288], [126, 287], [112, 292], [110, 298], [124, 299], [138, 297]]), true, 86, 0.8)];
    const piernas = forma(caderaD, 'var(--papel)', 3.2) + raso(curva(ovalo(146, 201, 5, 6, 7), true, 2, 0.5), 'var(--tinta)') + raso(curva(ovalo(174, 201, 5, 6, 7), true, 2, 0.5), 'var(--tinta)') +
      pierna.concat(piernaD).map((d) => forma(d, 'var(--papel)', 2.8)).join('');
    const todos = brazoD.concat(brazosD);
    return {
      w: 320, h: 300,
      fondo: raya(linea([[70, 299], [160, 300], [250, 299]], 4), 2.4, 'var(--t4)'),
      orden: ['columna', 'costillas', 'piernas', 'brazos', 'craneo'],
      partes: [
        { id: 'craneo', s: craneo, sil: [craneoD], caja: [119, 0, 82, 87], zonas: [[116, 0, 88, 84]], ancla: [193, 24], rotulo: [262, 26] },
        { id: 'columna', s: columna, sil: vert, caja: [142, 82, 36, 112], zonas: [[126, 162, 69, 69]], ancla: [163, 176], rotulo: [272, 264] },
        { id: 'costillas', s: costillas, sil: cost.concat(esternon), caja: [100, 92, 120, 76], zonas: [[100, 92, 120, 70]], ancla: [202, 108], rotulo: [268, 76] },
        { id: 'brazos', s: brazos + brazosD.map((d) => forma(d, 'var(--papel)', 2.8)).join(''), sil: todos, caja: [52, 84, 216, 152], muestra: [50, 84, 108, 152], zonas: [[31, 98, 69, 140], [220, 98, 69, 140]], ancla: [88, 142], rotulo: [44, 82] },
        { id: 'piernas', s: piernas, sil: [caderaD].concat(pierna, piernaD), caja: [108, 180, 104, 120], zonas: [[108, 231, 104, 69]], ancla: [136, 248], rotulo: [52, 264] }
      ]
    };
  }

  // ---------------------------------------------------------------- flor
  function flor() {
    const raices = [
      rama([[159, 222], [161, 244], [156, 262], [161, 282], [158, 294]], [12, 9, 6, 4, 2]),
      rama([[158, 232], [140, 244], [124, 246], [108, 262], [100, 276]], [8, 6, 5, 4, 2]),
      rama([[161, 234], [180, 246], [196, 250], [208, 266], [222, 274]], [8, 6, 5, 4, 2]),
      rama([[157, 260], [142, 272], [138, 290]], [6, 4, 2]),
      rama([[159, 264], [174, 274], [180, 290]], [6, 4, 2]),
      rama([[124, 247], [118, 254], [104, 250]], [4, 3, 1.5]),
      rama([[196, 250], [204, 246], [216, 250]], [4, 3, 1.5])
    ];
    const dr = raices.map((p, i) => curva(p, true, 90 + i, 1));
    const talloD = curva(rama([[159, 230], [157, 196], [163, 158], [158, 122], [160, 78]], [13, 12, 11, 10, 9]), true, 12, 1.2);
    const h1 = hoja(159, 196, 82, -152, 'var(--t1)', 3.4), h2 = hoja(162, 166, 80, -30, 'var(--t1)', 3.4);
    const venas = raya('M132 182L124 170M120 176L104 170M136 186L126 194M189 150L190 136M202 143L214 132M188 153L202 157', 1.8);
    const petalos = [];
    let cabeza = '';
    for (let i = 0; i < 8; i++) {
      const g = i * 45 - 90, c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180);
      const d = curva(ovalo(160 + 32 * c, 64 + 32 * s, 27, 16, 10, g), true, 100 + i, 1.2);
      petalos.push(d);
      cabeza += `<g class="m-montar-petalo">${forma(d, i % 2 ? 'var(--t3)' : 'var(--t5)', 3.2)}${raya(linea([[160 + 22 * c, 64 + 22 * s], [160 + 44 * c, 64 + 44 * s]], 4, 0.6), 1.6)}</g>`;
    }
    const centro = curva(ovalo(160, 64, 21, 21, 10), true, 13, 1.2);
    cabeza += forma(centro, 'var(--t2)', 3.6);
    for (const [x, y] of [[154, 56], [167, 58], [160, 66], [150, 69], [170, 71], [160, 76]]) cabeza += `<circle cx="${x}" cy="${y}" r="2.4" fill="var(--t3)"/>`;
    return {
      w: 320, h: 300, fondo: tierra(224),
      orden: ['raiz', 'tallo', 'hojas', 'flor'],
      partes: [
        { id: 'raiz', s: dr.map((d) => forma(d, 'var(--t5)', 2.6)).join(''), sil: dr, caja: [96, 218, 130, 80], zonas: [[92, 228, 136, 72]], ancla: [120, 250], rotulo: [54, 262] },
        { id: 'tallo', s: forma(talloD, 'var(--t4)', 3.4) + raya(linea([[157, 214], [156, 190], [160, 166]], 5, 0.6), 1.8, 'var(--t3)'), sil: [talloD], caja: [150, 74, 20, 160], zonas: [[125, 120, 70, 104]], ancla: [162, 212], rotulo: [252, 208] },
        { id: 'hojas', s: h1.s + h2.s + venas, sil: [h1.d, h2.d], caja: [84, 116, 150, 86], zonas: [[56, 130, 69, 80], [195, 120, 69, 80]], ancla: [112, 166], rotulo: [50, 136] },
        { id: 'flor', s: cabeza, sil: petalos.concat(centro), caja: [101, 5, 118, 118], zonas: [[100, 4, 120, 114]], ancla: [204, 46], rotulo: [264, 34] }
      ]
    };
  }

  // ---------------------------------------------------------------- cara y mano
  function sentidos() {
    const caraD = curva([[120, 36], [168, 48], [196, 88], [201, 140], [190, 196], [160, 236], [120, 252], [80, 236], [50, 196], [39, 140], [44, 88], [72, 48]], true, 14, 1.6);
    const pelo = curva([[40, 132], [30, 92], [38, 56], [68, 26], [112, 14], [160, 18], [196, 42], [212, 82], [204, 130], [194, 108], [192, 84], [168, 70], [150, 82], [138, 64], [112, 80], [96, 66], [74, 84], [56, 82], [48, 102]], true, 15, 2);
    const cuello = curva([[96, 240], [98, 268], [72, 282], [60, 298], [180, 298], [168, 282], [142, 268], [144, 240]], true, 16, 1.2);
    let fondo = forma(cuello, 'var(--papel)', 3.6) + forma(curva([[70, 284], [98, 270], [120, 280], [142, 270], [170, 284], [182, 299], [58, 299]], true, 3, 1), 'var(--t1)', 3.6) +
      forma(caraD, 'var(--papel)', 4.2) + forma(pelo, 'var(--t2)', 4) +
      raya(linea([[60, 56], [88, 36], [124, 28]], 3, 0.8), 2.4, 'var(--t5)') + raya(linea([[150, 34], [176, 46], [190, 66]], 4, 0.8), 2.4, 'var(--t5)') +
      // cejas, boca abierta y mejillas
      raya(linea([[72, 101], [86, 95], [100, 100]], 5, 0.6), 3.4) + raya(linea([[140, 100], [154, 95], [168, 101]], 6, 0.6), 3.4);
    for (const x of [68, 172]) fondo += raya(`M${x - 8} 172l6 -8M${x} 174l6 -8M${x + 8} 176l5 -7`, 2, 'var(--t5)');
    const boca = curva([[88, 194], [104, 197], [120, 194], [136, 197], [152, 194], [142, 214], [120, 221], [98, 214]], true, 17, 1);
    fondo += forma(boca, 'var(--tinta)', 3.4);
    const ojo = (x) => {
      const d = curva(ovalo(x, 122, 19, 13, 10), true, 18, 0.9);
      return { d, s: `<g class="m-montar-ojo" style="transform-origin:${x}px 122px">` + forma(d, 'var(--papel)', 3.2) + forma(curva(ovalo(x, 123, 8.6, 9.4, 8), true, 19, 0.5), 'var(--t1)', 2.4) + `<circle cx="${x}" cy="123" r="4.4" fill="var(--tinta)"/><circle cx="${x + 3}" cy="120" r="2.6" fill="var(--papel)"/></g>` + raya(linea([[x - 20, 118], [x - 10, 108], [x + 4, 106], [x + 18, 114]], 2, 0.5), 3.4) };
    };
    const ojos = [ojo(86), ojo(154)];
    const oreja = [[46, 124], [28, 118], [15, 130], [15, 150], [24, 166], [36, 176], [46, 168], [44, 146]];
    const orejaI = curva(oreja, true, 20, 1), orejaD = curva(espejo(oreja, 120), true, 22, 1);
    const orejas = forma(orejaI, 'var(--papel)', 3.6) + forma(orejaD, 'var(--papel)', 3.6) +
      raya(linea([[38, 132], [28, 130], [23, 140], [30, 148], [28, 158], [36, 162]], 4, 0.5), 2.6) + raya(linea(espejo([[38, 132], [28, 130], [23, 140], [30, 148], [28, 158], [36, 162]], 120), 5, 0.5), 2.6);
    const narizD = curva([[117, 134], [125, 134], [128, 152], [137, 166], [134, 176], [126, 174], [120, 178], [114, 174], [106, 176], [103, 166], [113, 152]], true, 23, 0.8);
    const nariz = forma(narizD, 'var(--t3)', 3.2) + '<circle cx="112" cy="171" r="2.6" fill="var(--tinta)"/><circle cx="128" cy="171" r="2.6" fill="var(--tinta)"/>';
    const lenguaD = curva([[103, 204], [120, 201], [137, 204], [138, 222], [132, 236], [120, 241], [108, 236], [102, 222]], true, 24, 0.8);
    const lengua = forma(lenguaD, 'var(--t5)', 3.2) + raya(linea([[120, 207], [121, 220], [120, 230]], 3, 0.4), 2.2);
    // mano abierta, de frente, con su manga
    const manoD = curva([[250, 262], [247, 236], [234, 220], [222, 204], [224, 195], [233, 195], [248, 211], [247, 180], [246, 158], [253, 152], [260, 158], [262, 196], [265, 196], [266, 152], [268, 142], [276, 141], [280, 150], [278, 196], [281, 197], [286, 158], [291, 151], [298, 154], [299, 162], [293, 201], [297, 203], [304, 178], [310, 174], [315, 179], [313, 196], [304, 232], [293, 250], [291, 264]], true, 25, 0.9);
    const manga = curva([[246, 260], [295, 262], [298, 298], [243, 298]], true, 26, 1);
    const mano = forma(manoD, 'var(--papel)', 3.6) + raya(linea([[256, 234], [270, 224], [288, 228]], 2, 0.5), 2.2) + raya(linea([[252, 246], [256, 236], [252, 222]], 3, 0.5), 2.2) + forma(manga, 'var(--t1)', 3.6) + raya('M246 272H295', 2.6);
    return {
      w: 320, h: 300, fondo,
      orden: ['orejas', 'ojos', 'nariz', 'lengua', 'mano'],
      partes: [
        { id: 'ojos', s: ojos.map((o) => o.s).join(''), sil: ojos.map((o) => o.d), caja: [64, 103, 112, 34], zonas: [[66, 71, 108, 69]], ancla: [168, 116], rotulo: [262, 86] },
        { id: 'orejas', s: orejas, sil: [orejaI, orejaD], caja: [12, 115, 216, 64], muestra: [182, 113, 48, 66], zonas: [[-3, 108, 69, 80], [174, 108, 69, 80]], ancla: [24, 122], rotulo: [42, 62] },
        { id: 'nariz', s: nariz, sil: [narizD], caja: [100, 130, 40, 50], zonas: [[85, 140, 70, 69]], ancla: [106, 168], rotulo: [40, 214] },
        { id: 'lengua', s: lengua, sil: [lenguaD], caja: [98, 198, 44, 46], zonas: [[85, 209, 70, 69]], ancla: [106, 228], rotulo: [42, 266] },
        { id: 'mano', s: mano, sil: [manoD, manga], caja: [219, 139, 100, 162], zonas: [[240, 190, 80, 110]], ancla: [300, 190], rotulo: [268, 124] }
      ]
    };
  }

  EP.arte.montables = { arbol, esqueleto, flor, sentidos };
})();
