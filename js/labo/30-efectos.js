// Los efectos del escenario (plan 8.3): humo, gotas, lluvia, estrellas, temblor y demas. Todo se quita solo al acabar.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const HUMO = 'M14 42C2 40 2 24 14 23C14 8 36 4 41 17C54 14 60 32 49 39C47 50 24 54 14 42Z';
  const GOTA = 'M5 1C8 6 9 8 9 10A4 4 0 0 1 1 10C1 8 2 6 5 1Z';
  const MAX_PIEZAS = 30;
  const CONFETI = ['#E2483D', '#F4B92E', '#25C2C9', '#F07BB0', '#7FC34B', '#8E68CF'];

  L.efectos = (e, g) => {
    const hex = L.hex;
    const vivas = new Set();
    let destellado = false;

    // una pieza nueva centrada en (x,y); null si ya hay demasiadas
    function pieza(x, y, w, h, html, vb, donde = e.delante, clase = '') {
      if (vivas.size >= MAX_PIEZAS) return null;
      const p = el('div', { class: 'tea-pieza ' + clase, style: { left: x - w / 2, top: y - h / 2, width: w, height: h } });
      if (html) p.append(el('svg', { width: w, height: h, viewBox: vb, 'aria-hidden': 'true', html }));
      donde.append(p);
      vivas.add(p);
      return p;
    }
    const quita = (p) => { p.remove(); vivas.delete(p); };
    const volar = (p, pasos, ms, o = {}) => g.fotogramas(p, pasos, { ms, ...o }).then(() => quita(p));

    e.humo = (x, y, { n = 6, tam = 40, abre = 46, sube = 30, ms = 620, color = 'papel', desde = 0.2 } = {}) => {
      const todas = [];
      for (let i = 0; i < Math.min(9, n); i++) {
        const s = tam * (0.75 + 0.5 * ((i * 5) % 7) / 6), a = (i / n * 360 + 23) * Math.PI / 180;
        const p = pieza(x, y, s, s, `<path d="${HUMO}" fill="${hex(color)}" stroke="#0A070C" stroke-width="${(3.4 * 60 / s).toFixed(1)}" stroke-linejoin="round" transform="rotate(${i * 40} 30 30)"/>`, '0 0 60 60');
        if (!p) break;
        const dx = Math.cos(a) * abre, dy = Math.sin(a) * abre * 0.5;
        g.pose(p, { esc: desde, op: 1 });
        // en las vinetas se quedan quietas a medio abrir
        if (e.fija) { g.pose(p, { x: dx * 0.8, y: dy * 0.8 - sube * 0.4, esc: 1 }); continue; }
        todas.push(volar(p, [
          { x: 0, y: 0, esc: desde, en: 0, curva: 'entrada' },
          { x: dx * 0.8, y: dy * 0.8 - sube * 0.4, esc: 1.15, en: 0.45, curva: 'salida' },
          { x: dx * 1.15, y: dy * 1.15 - sube, esc: 0.2, op: 0, en: 1 }
        ], ms));
      }
      return Promise.all(todas);
    };

    e.gotas = (x, y, { n = 8, tam = 9, abre = 90, sube = 60, ms = 620, color = 'cielo' } = {}) => {
      const todas = [];
      for (let i = 0; i < n; i++) {
        const p = pieza(x, y, tam, tam * 1.4, `<path d="${GOTA}" fill="${hex(color)}" stroke="#0A070C" stroke-width="${(2.6 * 10 / tam).toFixed(1)}"/>`, '0 0 10 14');
        if (!p) break;
        const lado = n > 1 ? i / (n - 1) * 2 - 1 : 0, dx = lado * abre, alto = sube * (1 - 0.35 * Math.abs(lado) + ((i * 3) % 4) * 0.08);
        const giro = Math.atan2(dx, alto) * 180 / Math.PI;
        g.pose(p, { giro });
        todas.push(volar(p, [
          { x: 0, y: 0, giro, en: 0, curva: 'entrada' },
          { x: dx * 0.55, y: -alto, giro: lado * 90, esc: 0.9, en: 0.45, curva: 'salida' },
          { x: dx, y: -alto + sube + 40, giro: lado * 170 || 180, esc: 0.6, en: 1 }
        ], ms));
      }
      return Promise.all(todas);
    };

    // caen del techo, rebotan una vez y se quedan hasta recoge()
    e.lluvia = (dibujo, { n = 10, tam = 26, ms = 900, x0 = 20, x1 = e.W - 20, colores = [] } = {}) => {
      const todas = [];
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * ((i * 0.618 + 0.13) % 1), yFin = e.pie + e.azar.entero(0, 18) - tam / 2;
        const p = pieza(x, yFin, tam, tam, '', '', e.delante, 'tea-lluvia');
        if (!p) break;
        p.append(EP.ui.dibujo(dibujo, { tam, color: colores[i % (colores.length || 1)] }));
        const alto = yFin - e.techo - tam / 2, giro = e.azar.entero(-40, 40);
        g.pose(p, { y: -alto, giro: -giro, op: 0 });
        todas.push(e.espera(i * 40).then(() => g.fotogramas(p, [
          { y: -alto, giro: -giro, op: 1, en: 0, curva: 'salida' }, { y: 0, giro, en: 0.78, curva: 'entrada' },
          { y: -10, giro: giro * 1.2, en: 0.89, curva: 'salida' }, { y: 0, giro: giro * 1.3, en: 1 }
        ], { ms })));
      }
      return Promise.all(todas);
    };

    // saltan en abanico, se quedan un momento y se apagan
    function abanico(dibujo, x, y, n, colores, meneo) {
      const todas = [];
      for (let i = 0; i < n; i++) {
        const tam = 14 + ((i * 3) % 5) * 2, a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7, R = 34 + (i % 3) * 12;
        const p = pieza(x, y, tam, tam, '', '');
        if (!p) break;
        p.append(EP.ui.dibujo(dibujo, { tam, color: colores[i % colores.length] }));
        const dx = Math.cos(a) * R, dy = Math.sin(a) * R;
        g.pose(p, { esc: 0.2 });
        todas.push(volar(p, meneo ? [
          { x: 0, y: 0, esc: 0.2, en: 0, curva: 'entrada' }, { x: dx * 0.6, y: dy * 0.7, esc: 1.2, giro: -14, en: 0.3 },
          { x: dx + 10, y: dy - 16, esc: 1, giro: 14, en: 0.62 }, { x: dx - 6, y: dy - 34, op: 0, giro: -10, en: 1 }
        ] : [
          { x: 0, y: 0, esc: 0.2, en: 0, curva: 'entrada' }, { x: dx, y: dy, esc: 1.25, giro: 40, en: 0.32 },
          { x: dx * 1.05, y: dy - 4, esc: 1, giro: 55, en: 0.7, curva: 'salida' }, { x: dx * 1.1, y: dy + 6, esc: 0.2, op: 0, giro: 90, en: 1 }
        ], 800));
      }
      return Promise.all(todas);
    }
    e.estrellas = (x, y, { n = 5, color = 'amarillo' } = {}) => abanico('estrella', x, y, n, [color], false);
    e.notas = (x, y, { n = 3, colores = e.colores } = {}) => abanico('nota', x, y, n, colores.length ? colores : ['morado'], true);

    // papelitos grandes, por todo lo ancho y siempre de colores alegres
    e.papelito = (x, y, i) => pieza(x, y, 10, 16, `<path d="M1 1H9V15H1Z" fill="${CONFETI[i % CONFETI.length]}" stroke="#0A070C" stroke-width="1.4"/>`, '0 0 10 16');
    e.confeti = (n = 14) => {
      const todas = [];
      for (let i = 0; i < n; i++) {
        const x = 14 + (e.W - 28) * ((i * 0.618 + 0.09) % 1);
        const p = e.papelito(x, e.techo + 14, i);
        if (!p) break;
        const dx = Math.max(12 - x, Math.min(e.W - 12 - x, ((i * 47) % 70) - 35)), baja = e.suelo - e.techo - ((i * 31) % 90);
        todas.push(volar(p, [
          { x: 0, y: 0, giro: 0, en: 0, curva: 'entrada' }, { x: dx * 0.7, y: baja * 0.25, giro: 180, escX: 0.3, en: 0.35, curva: 'salida' },
          { x: dx, y: baja, giro: 420 + i * 20, escX: 1, en: 0.9 }, { x: dx, y: baja + 6, giro: 440 + i * 20, op: 0, en: 1 }
        ], 900));
      }
      return Promise.all(todas);
    };

    e.aro = (x, y) => {
      const p = pieza(x, y, 40, 30, '<ellipse cx="20" cy="15" rx="11" ry="5.5" fill="none" stroke="#0A070C" stroke-width="13"/><ellipse cx="20" cy="15" rx="11" ry="5.5" fill="none" stroke="#8F7C99" stroke-width="7"/>', '0 0 40 30');
      if (!p) return Promise.resolve();
      if (e.fija) { g.pose(p, { esc: 1.3, x: 18, y: -46 }); return Promise.resolve(); }
      g.pose(p, { esc: 0.3 });
      return volar(p, [{ esc: 0.3, x: 0, y: 0, en: 0, curva: 'entrada' }, { esc: 1.6, x: 25, y: -68, op: 0.9, en: 0.7 }, { esc: 1.8, x: 30, y: -80, op: 0, en: 1 }], 1000);
    };

    // todo el mundo tiembla y se va calmando
    e.tiembla = (px, ms) => {
      if (EP.reducido) return Promise.resolve();
      const n = Math.max(2, Math.round(ms / 45)), pasos = [];
      for (let i = 1; i <= n; i++) {
        const q = i === n ? 0 : px * (1 - i / n) * (i % 2 ? 1 : -1);
        pasos.push({ en: i / n, x: q, y: q / 2, curva: 'linear' });
      }
      return g.fotogramas(e.mundo, pasos, { ms });
    };

    // lanza hacia arriba algo que esta apoyado y lo deja posarse
    e.brinca = (cosa, alto, giro, ms = 640) => {
      const b = EP.anim.leer(cosa);
      return g.fotogramas(cosa, [
        { x: b.x, y: b.y, giro: b.giro, en: 0, curva: 'entrada' }, { y: b.y - alto, giro: b.giro + giro, en: 0.3, curva: 'salida' },
        { y: b.y, giro: b.giro - giro / 3, en: 0.62, curva: 'entrada' }, { y: b.y - alto * 0.18, giro: b.giro + giro / 10, en: 0.82, curva: 'salida' },
        { y: b.y, giro: b.giro, en: 1 }
      ], { ms });
    };

    // un solo fogonazo palido por gag
    e.destello = () => {
      if (destellado || EP.reducido) return Promise.resolve();
      destellado = true;
      const p = el('div', { class: 'tea-destello', style: { width: e.W, height: e.H } });
      e.delante.append(p);
      g.pose(p, { op: 0 });
      return g.fotogramas(p, [{ op: 0.92, en: 0.17 }, { op: 0.9, en: 0.34, curva: 'salida' }, { op: 0, en: 1 }], { ms: 180 }).then(() => p.remove());
    };

    e.sombra = ({ esc = 1, op = 0.32, ms = 300 } = {}) => (ms <= 0 || EP.reducido ? (g.pose(e.actor.sombra, { esc, op }), Promise.resolve()) : g.a(e.actor.sombra, { esc, op }, { ms, curva: 'vaiven' }));
    e.oscuro = (k, ms = 300) => g.a(e.negro, { op: Math.max(0, Math.min(0.6, k)) }, { ms, curva: 'vaiven' });

    e.cosa = (dibujo, { tam = 60, x = e.W / 2, y = e.H / 2, capa = 'medio', color, eje = '50% 50%' } = {}) => {
      const p = el('div', { class: 'tea-pieza tea-objeto', style: { left: x - tam / 2, top: y - tam / 2, width: tam, height: tam, transformOrigin: eje } });
      p.append(EP.ui.dibujo(dibujo, { tam, color }));
      (e[capa] || e.medio).append(p);
      return p;
    };

    e.efectos = { limpia() { vivas.clear(); destellado = false; } };
    return e;
  };
})();
