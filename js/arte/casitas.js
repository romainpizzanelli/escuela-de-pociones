// Las casitas de `quien`: la misma tinta que el resto, en una caja de 200x200.
// Cada rasgo se ve de un vistazo a 100 px: puerta redonda o cuadrada, una a tres ventanas, chimenea, humo,
// estrella en la puerta, tejado liso o a rayas, gato en el tejado.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  EP.arte = EP.arte || {};

  const T = '#0A070C', P = '#FBFAFC', VIOLETA = '#8E68CF', CIRUELA = '#40264F', LILA = '#D9C9EC';

  // puntos de una poligonal cerrada o no, con el temblor de la tinta
  function trazo(puntos, semilla, cerrada) {
    const p = cerrada ? puntos.concat([puntos[0]]) : puntos;
    let todos = [];
    for (let i = 1; i < p.length; i++) {
      const n = Math.max(2, Math.round(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 9));
      todos = todos.concat(EP.trazo.seg(p[i - 1], p[i], n).slice(i > 1 ? 1 : 0));
    }
    return EP.trazo.linea(todos, semilla, 2.4) + (cerrada ? 'Z' : '');
  }
  const forma = (puntos, relleno, semilla, grosor = 5) => `<path d="${trazo(puntos, semilla, true)}" fill="${relleno}" stroke="${T}" stroke-width="${grosor}" stroke-linejoin="round"/>`;
  const circulo = (x, y, r) => Array.from({ length: 24 }, (_, i) => [x + r * Math.cos(i / 24 * Math.PI * 2), y + r * Math.sin(i / 24 * Math.PI * 2)]);
  const estrella = (x, y, R) => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.45 : R;
    return [x + q * Math.cos(a), y + q * Math.sin(a)];
  });

  const TEJADO = [[10, 100], [100, 44], [190, 100]];

  function tejado(rayas) {
    let s = forma(TEJADO, rayas ? P : VIOLETA, 7);
    if (!rayas) return s;
    // franjas inclinadas, recortadas a mano contra los dos faldones
    const izq = (x, y) => y - (100 - (x - 10) * 56 / 90), der = (x, y) => y - (100 - (190 - x) * 56 / 90);
    const recorta = (pol, f) => pol.reduce((r, a, i) => {
      const b = pol[(i + 1) % pol.length], fa = f(a[0], a[1]), fb = f(b[0], b[1]);
      if (fa >= 0) r.push(a);
      if (fa * fb < 0) { const t = fa / (fa - fb); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      return r;
    }, []);
    for (let x = 14; x < 214; x += 38) {
      let pol = [[x, 100], [x + 19, 100], [x - 17, 40], [x - 36, 40]];
      pol = recorta(recorta(pol, (a, b) => izq(a, b)), (a, b) => der(a, b));
      if (pol.length > 2) s += `<path d="M${pol.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}Z" fill="${CIRUELA}"/>`;
    }
    return s + `<path d="${trazo(TEJADO, 7, true)}" fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
  }

  // la chimenea va a la derecha; el humo es un rizo gordo que sale de ella
  const chimenea = () => forma([[136, 40], [164, 40], [164, 90], [136, 74]], P, 13) + forma([[131, 30], [169, 30], [169, 42], [131, 42]], CIRUELA, 14, 4.5);
  const RIZO = 'M150 27C140 20 140 10 150 9C162 8 160 -3 148 -2C132 -1 128 -16 146 -18C166 -20 184 -12 180 2C177 12 164 10 167 3';
  const humo = () => `<g class="m-quien-humo"><path d="${RIZO}" fill="none" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="${RIZO}" fill="none" stroke="${LILA}" stroke-width="8" stroke-linecap="round"/></g>`;

  // un gato negro sentado en el faldon izquierdo
  const gato = () => '<g class="m-quien-gato">' +
    `<path d="M66 68C86 72 94 54 82 48" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M36 79C30 60 36 46 44 42L40 17L51 26Q56 24 61 26L72 17L69 42C77 48 76 60 68 62Z" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
    `<circle cx="50" cy="35" r="3.6" fill="${P}"/><circle cx="63" cy="35" r="3.6" fill="${P}"/></g>`;

  function puerta(redonda, conEstrella, abierta) {
    const pol = redonda ? circulo(100, 162, 30) : [[76, 134], [124, 134], [124, 192], [76, 192]];
    const cx = 100, cy = redonda ? 162 : 163;
    let hoja = forma(pol, CIRUELA, 21);
    if (conEstrella) hoja += forma(estrella(cx, cy, 20), P, 23, 3);
    else hoja += `<circle cx="${redonda ? 116 : 114}" cy="${cy + 2}" r="4.5" fill="${P}" stroke="${T}" stroke-width="2.5"/>`;
    if (!abierta) return hoja;
    // abierta: dentro hay luz y la hoja se ha girado sobre su bisagra
    let rayos = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      rayos += `M${100 - Math.cos(a) * 40} ${cy - Math.sin(a) * 40}L${100 - Math.cos(a) * 58} ${cy - Math.sin(a) * 58}`;
    }
    return forma(pol, '#FBE3A6', 21) + `<path d="${rayos}" fill="none" stroke="#F4B92E" stroke-width="7" stroke-linecap="round"/>` +
      `<g transform="translate(${redonda ? 70 : 76} 0) scale(.3 1) translate(${redonda ? -70 : -76} 0)">${hoja}</g>`;
  }

  function ventanas(n) {
    const xs = { 1: [100], 2: [72, 128], 3: [60, 100, 140] }[n] || [100];
    return xs.map((x, i) => forma([[x - 15, 101], [x + 15, 101], [x + 15, 127], [x - 15, 127]], LILA, 31 + i * 3, 4.5) +
      `<path d="M${x} 102V126M${x - 14} 114H${x + 14}" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`).join('');
  }

  EP.arte.casita = ({ puerta: p = 'c', ventanas: v = 1, chimenea: c = 0, humo: h = 0, estrella: e = 0, tejado: t = 'liso', gato: g = 0, abierta = false } = {}) =>
    '<svg viewBox="-2 -24 204 222" width="100%" height="100%" aria-hidden="true">' +
    forma([[24, 96], [176, 96], [176, 192], [24, 192]], P, 3) +
    `<path d="${trazo([[8, 193], [192, 192]], 5)}" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>` +
    (c ? chimenea() : '') + tejado(t === 'rayas') + (c && h ? humo() : '') + (g ? gato() : '') +
    ventanas(v) + puerta(p === 'r', e, abierta) + '</svg>';
})();
