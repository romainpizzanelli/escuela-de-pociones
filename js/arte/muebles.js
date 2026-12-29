// Muebles y sitios para `colocar` (paquete 07). Dibujados por codigo, con la tinta temblorosa de la casa.
// Cada mueble mide w x h (unidades del cuarto; el suelo esta en y = h) y tiene `atras` y, a veces, `delante`.
// `sitios` dice donde queda la cosa: x = centro desde el borde izquierdo, y = altura de su base sobre el suelo.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  EP.arte = EP.arte || {};

  const S = 64;          // lado de la cosa en unidades del cuarto
  const HUECO = 8;       // aire entre la cosa "al lado" y el mueble

  // ---------------------------------------------------------------- trazos
  function puntos(lista, paso = 9) {
    const out = [];
    for (let i = 0; i < lista.length - 1; i++) {
      const a = lista[i], b = lista[i + 1];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso));
      out.push(...EP.trazo.seg(a, b, n).slice(i ? 1 : 0));
    }
    return out;
  }
  const d = (lista, semilla, cerrado) => EP.trazo.linea(puntos(cerrado ? lista.concat([lista[0]]) : lista), semilla, 2.4) + (cerrado ? 'Z' : '');
  const forma = (lista, relleno, semilla, grosor = 4.6) =>
    `<path d="${d(lista, semilla, true)}" fill="${relleno}" stroke="var(--tinta)" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const raya = (lista, color, semilla, grosor = 2.6) =>
    `<path d="${d(lista, semilla, false)}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const caja = (x, y, w, h, relleno, semilla, grosor) => forma([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], relleno, semilla, grosor);
  const ovalo = (cx, cy, rx, ry, semilla, n = 22) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const T1 = 'var(--t1)', T2 = 'var(--t2)', T3 = 'var(--t3)', T4 = 'var(--t4)', T5 = 'var(--t5)', PAPEL = 'var(--papel)';

  // ---------------------------------------------------------------- muebles
  const MUEBLES = {
    mesa: {
      w: 168, h: 130,
      atras: () => caja(16, 16, 17, 114, T4, 3) + caja(135, 16, 17, 114, T4, 4) +
        caja(10, 16, 148, 13, T2, 5) + caja(2, 1, 164, 17, T1, 6) + raya([[14, 7], [70, 6]], PAPEL, 7),
      sitios: { on: [84, 128], under: [84, 0] }
    },
    silla: {
      w: 112, h: 186,
      // de frente: respaldo detras, asiento y patas; la cosa se sienta delante del respaldo
      atras: () => caja(10, 6, 13, 92, T4, 11) + caja(89, 6, 13, 92, T4, 12) + caja(8, 4, 96, 24, T1, 13) + caja(20, 44, 72, 14, T1, 14) +
        raya([[24, 15], [58, 14]], PAPEL, 17) + caja(8, 106, 15, 80, T4, 18) + caja(89, 106, 15, 80, T4, 19) +
        forma([[10, 90], [102, 90], [110, 104], [2, 104]], T3, 15) + caja(2, 104, 108, 13, T1, 16),
      sitios: { on: [56, 90], under: [56, 0] }
    },
    cama: {
      w: 214, h: 162,
      atras: () => caja(2, 6, 17, 156, T2, 21) + caja(196, 44, 16, 118, T2, 22) +
        caja(14, 46, 62, 24, PAPEL, 24) + caja(14, 62, 186, 20, T3, 23) +
        forma([[80, 58], [200, 58], [200, 82], [80, 82]], T1, 25) + raya([[92, 66], [188, 66]], T3, 26) +
        caja(10, 80, 192, 12, T4, 27),
      sitios: { on: [134, 101], under: [108, 0] }
    },
    caja: {
      w: 118, h: 96,
      atras: () => forma([[6, 22], [22, 3], [112, 3], [100, 22]], T3, 31) + forma([[100, 22], [112, 3], [112, 76], [100, 96]], T4, 32) +
        caja(6, 22, 94, 74, T1, 33) + raya([[18, 34], [88, 34]], T2, 34) + caja(40, 46, 28, 17, PAPEL, 35, 3.4) + raya([[46, 55], [62, 55]], T4, 36),
      sitios: { on: [60, 90], under: [60, 0] }
    },
    caja_abierta: {
      w: 132, h: 104,
      // detras: la pared del fondo y las solapas; delante: la cara de fuera, que tapa la mitad de lo que entra
      atras: () => forma([[16, 30], [4, 8], [48, 8], [58, 30]], T3, 41) + forma([[74, 30], [86, 6], [129, 10], [116, 30]], T3, 42) +
        caja(16, 28, 100, 66, T2, 43),
      delante: () => caja(16, 50, 100, 54, T5, 44) + forma([[16, 50], [2, 68], [40, 70], [58, 50]], T3, 45) +
        forma([[74, 50], [92, 70], [130, 67], [116, 50]], T3, 46) + raya([[86, 90], [106, 90]], T2, 47) + raya([[92, 82], [106, 82]], T2, 48),
      sitios: { in: [66, 36], on: [66, 98] }
    },
    arbol: {
      w: 204, h: 262,
      atras: () => forma([[74, 262], [79, 214], [76, 130], [130, 130], [127, 214], [134, 262]], T4, 51) +
        raya([[94, 168], [96, 206]], T2, 52, 3) + raya([[108, 214], [110, 240]], T2, 53, 3) +
        forma([[48, 154], [16, 140], [4, 108], [22, 84], [12, 56], [36, 30], [66, 32], [84, 8], [122, 6], [142, 28], [176, 30], [194, 58], [184, 84], [202, 110], [188, 144], [156, 152], [132, 164], [104, 154], [76, 164]], T1, 54, 5) +
        raya([[34, 60], [46, 48], [62, 50]], PAPEL, 55, 3.4) + raya([[52, 112], [62, 120], [76, 116]], T2, 56, 3) +
        raya([[128, 66], [142, 74], [154, 68]], T2, 57, 3) + raya([[134, 124], [146, 130], [160, 122]], T2, 58, 3),
      sitios: { under: [40, 0], behind: [138, 26], 'in front of': [82, -18], on: [104, 252] },
      entrada: { behind: [70, 0] }
    },
    puerta: {
      w: 108, h: 190,
      atras: () => caja(3, 3, 102, 187, T3, 61) + caja(13, 13, 82, 177, T1, 62) + caja(24, 26, 60, 62, T2, 63) + caja(24, 106, 60, 66, T2, 64) +
        forma(ovalo(84, 98, 6.5, 6.5, 0, 10), PAPEL, 65, 3.6),
      sitios: { on: [54, 188], 'in front of': [50, -16] }
    },
    flor: {
      w: 120, h: 188,
      atras: () => raya([[60, 132], [56, 98], [62, 62]], 'var(--tinta)', 71, 8) +
        forma([[58, 112], [30, 100], [22, 80], [44, 86]], T4, 72) + forma([[60, 98], [88, 90], [98, 68], [74, 72]], T4, 73) +
        forma([[62, 8], [80, 18], [96, 14], [96, 34], [108, 46], [94, 58], [96, 76], [76, 72], [62, 84], [48, 72], [28, 76], [30, 58], [16, 46], [30, 34], [28, 14], [46, 18]], T5, 74) +
        forma(ovalo(62, 46, 15, 15, 0, 14), T2, 75) +
        forma([[30, 130], [90, 130], [80, 188], [40, 188]], T1, 76) + caja(24, 122, 72, 15, T3, 77),
      sitios: { on: [60, 180], 'in front of': [60, -16] }
    }
  };

  // sitio generico de una relacion para un mueble sin sitio propio
  function sitio(nombre, rel, lado) {
    const m = MUEBLES[nombre];
    const propio = m.sitios[rel];
    if (rel === 'next to') return [lado < 0 ? -HUECO - S / 2 : m.w + HUECO + S / 2, 0];
    if (propio) return propio;
    if (rel === 'behind') return [m.w + 4, 18];
    if (rel === 'in front of') return [m.w / 2, -16];
    if (rel === 'under') return [m.w / 2, 0];
    if (rel === 'in') return [m.w / 2, m.h * 0.3];
    return [m.w / 2, m.h];
  }

  const svg = (nombre, capa) => {
    const m = MUEBLES[nombre];
    if (!m[capa]) return '';
    return `<svg class="ep-dibujo" viewBox="0 0 ${m.w} ${m.h}" preserveAspectRatio="none" width="100%" height="100%" style="display:block;overflow:visible" aria-hidden="true">${m[capa]()}</svg>`;
  };

  EP.arte.muebles = {
    S,
    nombres: Object.keys(MUEBLES),
    talla: (nombre) => ({ w: MUEBLES[nombre].w, h: MUEBLES[nombre].h }),
    sitio,
    entrada: (nombre, rel) => (MUEBLES[nombre].entrada || {})[rel] || null,
    svg
  };
})();
