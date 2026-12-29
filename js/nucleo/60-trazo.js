// Tinta temblorosa y parches cosidos, con el temblor ya en los puntos (ningun filtro en el juego).
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  const hash = (x, y, s) => {
    let h = Math.imul((x * 374761393 + y * 668265263 + s * 1442695040) | 0, 1274126177);
    h = (h ^ (h >>> 13)) | 0; h = Math.imul(h, 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const val = (x, y, s) => {
    const X = Math.floor(x), Y = Math.floor(y), f = x - X, k = y - Y, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k);
    const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, s) => (2 * val(x, y, s) + val(x * 2, y * 2, s + 9)) / 3;
  // desplaza un punto (unidades = px css)
  const tinta = (x, y, s = 7, A = 2.8) => [
    x + A * (fbm(x * 0.03, y * 0.03, s) - 0.5) + 0.45 * A * (val(x * 0.21, y * 0.21, s + 3) - 0.5),
    y + A * (fbm(x * 0.03 + 40, y * 0.03 + 40, s + 1) - 0.5) + 0.45 * A * (val(x * 0.21 + 9, y * 0.21 + 9, s + 5) - 0.5)
  ];
  const rnd = (s) => () => {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const linea = (p, s, A) => 'M' + p.map((q) => { const r = tinta(q[0], q[1], s, A); return r[0].toFixed(1) + ' ' + r[1].toFixed(1); }).join('L');
  const seg = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const quad = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  });

  function parche(w, h, o = {}) {
    const { relleno = '#FBFAFC', semilla = 1, costura = 'cruz', grosor = 2.6, linea: L = '#0A070C' } = o;
    const r = rnd(semilla * 7919), j = () => r() * 5, R = 9;
    const c = [[4 + j(), 4 + j()], [w - 4 - j(), 4 + j()], [w - 4 - j(), h - 4 - j()], [4 + j(), h - 4 - j()]];
    const P = [], lados = [];
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const p = [a[0] + u[0] * R, a[1] + u[1] * R], q = [b[0] - u[0] * R, b[1] - u[1] * R], bow = r() * 5 - 2.5;
      const m = [(p[0] + q[0]) / 2 - u[1] * bow, (p[1] + q[1]) / 2 + u[0] * bow];
      const nb = c[(i + 2) % 4], l2 = Math.hypot(nb[0] - b[0], nb[1] - b[1]);
      const e = [b[0] + (nb[0] - b[0]) / l2 * R, b[1] + (nb[1] - b[1]) / l2 * R];
      P.push(...quad(p, m, q, Math.max(6, Math.round(l / 5))), ...quad(q, b, e, 5));
      lados.push([a, b, u, l]);
    }
    let s = `<path d="${linea(P, semilla)}Z" fill="${relleno}" stroke="${L}" stroke-width="${grosor}" stroke-linejoin="round"/>`;
    if (costura === 'cruz') {
      let d = '';
      for (const [a, , u, l] of lados) {
        const k = Math.max(2, Math.round(l / 31));
        for (let i = 0; i < k; i++) {
          const t = (i + 0.5) / k * l + r() * 6 - 3, x = a[0] + u[0] * t, y = a[1] + u[1] * t, g = Math.atan2(u[0], -u[1]) + r() * 0.56 - 0.28, z = 6.2;
          d += linea([[x - Math.cos(g) * z, y - Math.sin(g) * z], [x, y], [x + Math.cos(g) * z, y + Math.sin(g) * z]], semilla);
        }
      }
      s += `<path d="${d}" fill="none" stroke="${L}" stroke-width="2.3" stroke-linecap="round"/>`;
    } else if (costura) {
      // pespunte: un color
      const i = 9, q = [[i + 4, i + 1], [w - i - 3, i + 1], [w - i - 1, i + 5], [w - i - 1, h - i - 4], [w - i - 5, h - i - 1], [i + 4, h - i - 1], [i + 1, h - i - 5], [i + 1, i + 5], [i + 4, i + 1]];
      const p = [];
      for (let k = 0; k < 8; k++) p.push(...seg(q[k], q[k + 1], Math.max(1, Math.round(Math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]) / 6))));
      s += `<path d="${linea(p, semilla + 1)}" fill="none" stroke="${costura}" stroke-width="2" stroke-dasharray="7 5.5" stroke-linecap="round"/>`;
    }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">${s}</svg>`;
  }

  EP.trazo = { tinta, parche, linea, seg, quad, rnd };
})();
