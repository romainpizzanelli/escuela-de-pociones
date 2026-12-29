// Gag "pintura": hipos de colores, arcoiris, se le escurren, resbala, pinta la pared y le cae un marco.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const ARCO = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado'];
  const TINTA = '#0A070C';

  const cuerpo = (e, giro, ms, curva = 'vaiven') => e.a(e.actor.cuerpo, { giro }, { ms, curva });

  // los colores de sus tres cosas y, si se repiten, otros para que se note
  function hipos(e) {
    const l = [];
    for (const c of [...e.colores, 'rosa', 'turquesa', 'amarillo', 'verde', 'azul']) if (!l.includes(c)) l.push(c);
    return l.slice(0, e.segun(3, 4, 5));
  }

  function svg(e, x, y, w, h, html, vb, capa) {
    const p = el('div', { class: 'tea-pieza', style: { left: x, top: y, width: w, height: h } },
      el('svg', { width: w, height: h, viewBox: vb || `0 0 ${w} ${h}`, 'aria-hidden': 'true', html }));
    capa.append(p);
    return p;
  }
  // una pieza detras de quien actua
  const detrasDe = (e, p) => { e.medio.insertBefore(p, e.actor.sombra); return p; };

  // seis copias, una por color, cada una recortada a su franja
  function franjas(e) {
    const a = e.actor, [, y0, , y1] = EP.datos.labo.anclas[a.quien].caja, h = y1 - y0;
    return ARCO.map((c, i) => {
      const arriba = i ? (y0 + h * i / 6) / 2 : -30, abajo = i < 5 ? (200 - y0 - h * (i + 1) / 6) / 2 : -30;
      const final = `inset(${arriba}% -30% ${abajo}% -30%)`;
      // vacia, pegada al borde de abajo de su franja
      const vacia = `inset(${100 - abajo}% -30% ${abajo}% -30%)`;
      const copia = a.capa(c);
      copia.style.clipPath = final;
      return { el: copia, final, vacia };
    });
  }

  function charco(e) {
    const r = e.actor.reposo(), w = (r.x1 - r.x0) * 1.15, cx = (r.x0 + r.x1) / 2;
    const gota = (x, y, rx, ry, c) => `<ellipse cx="${x * w}" cy="${y}" rx="${rx * w}" ry="${ry}" fill="${L.hex(c)}" stroke="${TINTA}" stroke-width="3"/>`;
    const [c1, c2, c3] = ['rojo', 'amarillo', 'azul'];
    const p = svg(e, cx - w / 2, e.pie - 16, w, 34, gota(0.3, 15, 0.28, 12, c1) + gota(0.72, 16, 0.26, 11, c3) + gota(0.5, 21, 0.3, 11, c2), null, e.medio);
    return detrasDe(e, p);
  }

  // las manchas de la pared: x (parte del ancho), y bajo el techo, radio
  const MANCHAS = [[0.12, 70, 22], [0.3, 50, 15], [0.66, 64, 26], [0.84, 100, 18], [0.5, 44, 13], [0.2, 120, 12], [0.74, 128, 14], [0.4, 96, 10], [0.92, 40, 11]];
  function mancha(e, i) {
    const [fx, dy, r] = MANCHAS[i], x = fx * e.W, y = e.techo + dy;
    const n = (v) => +(v * r).toFixed(1);
    const d = `M${n(-1)} 0c0 ${n(-1.1)} ${n(1.4)} ${n(-1.5)} ${n(1.5)} ${n(-0.6)}s${n(1.1)} ${n(0.3)} ${n(0.6)} ${n(1)}s${n(-0.6)} ${n(0.9)} ${n(-1)} ${n(0.6)}s${n(-1)} ${n(-0.3)} ${n(-1.1)} ${n(-1)}Z`;
    const c = L.hex(ARCO[(i * 5) % 6]);
    const w = 3.6 * r;
    const p = svg(e, x - w / 2, y - w / 2, w, w,
      `<path d="${d}" fill="${c}" stroke="${TINTA}" stroke-width="3.4" stroke-linejoin="round"/><circle cx="${n(1.45)}" cy="${n(0.75)}" r="${n(0.18)}" fill="${c}" stroke="${TINTA}" stroke-width="2.4"/>`,
      `${-w / 2} ${-w / 2} ${w} ${w}`, e.medio);
    e.medio.insertBefore(p, e.medio.firstChild);
    return p;
  }

  function marco(e) {
    const r = e.actor.reposo();
    const x0 = Math.max(2, r.x0 - 12 - 14), x1 = Math.min(e.W - 2, r.x1 + 12 + 14);
    const y0 = r.y0 - 12 - 14, y1 = r.y1 + 12 + 14;
    const w = x1 - x0, h = y1 - y0;
    const orilla = (k) => `M${k} ${k}H${w - k}V${h - k}H${k}Z`;
    // un caracol pequeno en cada esquina
    const rizo = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M-2 16C-8 4 4 -8 16 -2C24 4 18 16 10 12C5 9 8 3 12 5" fill="none" stroke="${TINTA}" stroke-width="8" stroke-linecap="round"/>` +
      `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M-2 16C-8 4 4 -8 16 -2C24 4 18 16 10 12C5 9 8 3 12 5" fill="none" stroke="#F4B92E" stroke-width="3.4" stroke-linecap="round"/>`;
    const p = svg(e, x0, y0, w, h,
      `<path fill-rule="evenodd" d="${orilla(0)}${orilla(14)}" fill="#F4B92E" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="${orilla(7)}" fill="none" stroke="#9A6C04" stroke-width="2"/>` +
      rizo(7, 7, 1, 1) + rizo(w - 7, 7, -1, 1) + rizo(7, h - 7, 1, -1) + rizo(w - 7, h - 7, -1, -1), null, e.medio);
    p.style.transformOrigin = '50% 0';
    return { el: detrasDe(e, p), x: (x0 + x1) / 2, y0 };
  }

  // tumbada: girada un cuarto y bajada hasta tocar la alfombra
  function tumbada(e) {
    const r = e.actor.reposo(), w = r.x1 - r.x0, h = r.y1 - r.y0;
    return { y: (h - w) / 2, ancho: w };
  }

  L.gag('color', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // hipos: a cada caida, otro color
      const colores = hipos(e);
      await e.calma(async () => {
        for (let i = 0; i < colores.length; i++) {
          e.suena('coger', { tono: 1.4 + 0.1 * i });
          if (i === 0 || i === colores.length - 1) e.dice(0, { tam: 36, ms: 420, giro: i ? 8 : -8 });
          await a.salta(16 * u, { ms: 100, aplasta: 0.16 });
          a.pinta(colores[i]);
        }
        await e.espera(40);
      });
      // el arcoiris sube de los pies a la cabeza
      e.suena('brillo');
      let cintas;
      await e.calma(async () => {
        cintas = franjas(e);
        await Promise.all(cintas.map((c, i) => e.claves(c.el, [{ clipPath: c.vacia }, { clipPath: c.final }], { ms: 130, espera: (5 - i) * 70, curva: 'entrada' })));
        a.pinta(null);
        a.cara('feliz');
        await cuerpo(e, -5, 150);
        await cuerpo(e, 5, 160);
      });
      // se le escurren los colores, una franja detras de otra; debajo se queda blanca
      a.cara(null);
      cuerpo(e, 0, 160);
      a.pinta('harina');
      const ch = charco(e);
      e.pose(ch, { esc: 0.1, op: 0 });
      e.a(ch, { esc: 1, op: 1 }, { ms: 640, espera: 120, curva: 'salida' });
      [1, 0.9, 0.8].forEach((t, i) => e.espera(i * 210).then(() => e.suena('gota', { tono: t })));
      await Promise.all(cintas.map((c, i) => e.claves(c.el, [{ clipPath: c.final }, { clipPath: c.vacia }], { ms: 190, espera: i * 90, curva: 'salida' })));
      // quieto() es la unica manera de que el muneco olvide sus copias; en este momento esta en reposo
      a.quieto();
      a.pinta('harina');
      // se mira... SILENCIO
      a.ojos(1.3, 90);
      a.mira(0, 1, 120);
      e.dice(1, { tam: 30, ms: 480 });
      await e.espera(380);
      // patina en el sitio
      a.ojos(1, 90);
      a.mira(0, 0, 90);
      for (let i = 0; i < 4; i++) {
        e.suena('toque', { tono: 1.4 + 0.1 * i });
        e.a(a.sitio, { y: -6 * u }, { ms: 50 }).then(() => e.a(a.sitio, { y: 0 }, { ms: 50 }));
        await cuerpo(e, i % 2 ? -8 : 8, 100, 'linear');
      }
      await cuerpo(e, 6, 70);
      // PLAS
      const T = tumbada(e);
      a.cara('cerrado');
      e.a(a.cuerpo, { giro: 0 }, { ms: 100 });
      e.a(a.sombra, { esc: 1.2 }, { ms: 150 });
      await e.fotogramas(a.vuelo, [{ giro: 25, y: -22 * u, en: 0.25, curva: 'salida' }, { giro: -90, y: 0, en: 1 }], { ms: 190 });
      e.pose(a.sitio, { y: T.y });
      e.suena('golpe');
      e.tiembla(6, 240);
      e.brinca(e.mesa, 10, 4, 420);
      e.brinca(e.frasco, 20, 14, 520);
      e.dice(2, { tam: 72, en: [e.cx, e.pie - T.ancho - 6], ms: 620 });
      e.fotogramas(a.cuerpo, [{ escX: 1.12, escY: 0.9, en: 0.35 }, { escX: 0.97, escY: 1.03, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 260 });
      e.gotas(e.cx, e.pie - 8, { n: 6, tam: 12, abre: 0.34 * e.W, sube: 70, ms: 560, color: e.colores[0] || 'rosa' });
      // la pared
      const n = e.segun(5, 7, 9);
      const manchas = [];
      for (let i = 0; i < n; i++) {
        const m = mancha(e, i);
        manchas.push(e.recuerda(m));
        e.pose(m, { esc: 0.2, op: 0 });
        e.espera(i * 60).then(() => e.a(m, { esc: 1, op: 1 }, { ms: 180, curva: 'gelatina' }));
        if (i % 3 === 0) e.espera(i * 60).then(() => e.suena('soltar', { tono: 1 + 0.2 * (i / 3) }));
      }
      await e.espera(n * 40 + 60);
      // tumbada: SILENCIO
      a.cara(null);
      await e.espera(100);
      await a.parpadea(1);
      await e.espera(60);
      // se levanta de un salto, con sus colores
      e.suena('pop', { tono: 1.1 });
      a.pinta(null);
      e.a(ch, { esc: 0.4, op: 0 }, { ms: 200 }).then(() => ch.remove());
      e.sombra({ ms: 340 });
      e.a(a.sitio, { y: 0 }, { ms: 340 });
      await e.fotogramas(a.vuelo, [{ giro: -40, y: -70 * u, en: 0.5, curva: 'salida' }, { giro: 0, y: 0, en: 1 }], { ms: 340 });
      e.pose(a.vuelo, { giro: 0, y: 0 });
      await e.fotogramas(a.cuerpo, [{ escX: 1.14, escY: 0.86, en: 0.3 }, { escX: 1, escY: 1, en: 1 }], { ms: 180 });
      // mira su obra
      await a.mira(0.4, -1, 140);
      await e.espera(100);
      await a.mira(-0.6, -1, 140);
      await e.espera(60);
      // y le cae un marco
      a.mira(0, 0, 100);
      const m = marco(e);
      e.recuerda(m.el);
      const alto = m.y0 - e.techo + 60;
      e.pose(m.el, { y: -alto, op: 1 });
      await e.a(m.el, { y: 0 }, { ms: 240, curva: 'salida' });
      e.suena('golpe', { tono: 1.3 });
      e.dice(3, { tam: 38, en: [m.x, m.y0 - 12], ms: 700 });
      a.ojos(1.3, 60);
      e.fotogramas(m.el, [{ giro: 3, en: 0.25 }, { giro: -3, en: 0.6 }, { giro: 1.4, en: 0.82 }, { giro: 0, en: 1 }], { ms: 300 });
      await e.fotogramas(a.cuerpo, [{ escX: 1.08, escY: 0.92, en: 0.35 }, { escX: 1, escY: 1, en: 1 }], { ms: 180 });
      // posa para el retrato
      a.ojos(1, 100);
      a.cara('feliz');
      await cuerpo(e, -6, 180);
      e.suena('brillo', { tono: 1.3 });
      const r = a.reposo();
      e.estrellas(r.x1 - 6, r.y0 + 10, { n: 3 });
      await e.espera(240);
      a.cara(null);
      await cuerpo(e, 0, 120);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, color = hipos(e)[0];
      await e.calma(async () => {
        e.suena('coger', { tono: 1.5 });
        const palabra = e.palabra(EP.datos.labo.finales.color.coda, { tam: 34, ms: 380 });
        const salto = a.salta(10 * e.u, { ms: 140 });
        a.pinta(color);
        await salto;
        await e.espera(180);
        a.pinta(null);
        await palabra;
      });
    },

    vinetas: [
      (e) => {
        franjas(e);
        e.actor.cara('feliz');
        e.dice(0, { tam: 36 });
      },
      (e) => {
        const a = e.actor;
        a.pinta('harina');
        charco(e);
        a.mira(0, 1, 0);
        a.ojos(1.3, 0);
        e.dice(1, { tam: 30 });
      },
      (e) => {
        const a = e.actor, T = tumbada(e);
        a.pinta('harina');
        charco(e);
        e.pose(a.vuelo, { giro: -90 });
        e.pose(a.sitio, { y: T.y });
        for (let i = 0; i < e.segun(5, 7, 9); i++) mancha(e, i);
        e.dice(2, { tam: 72, en: [e.cx, e.pie - T.ancho - 6] });
      },
      (e) => {
        e.actor.cara('feliz');
        for (let i = 0; i < e.segun(5, 7, 9); i++) e.recuerda(mancha(e, i));
        const m = marco(e);
        e.recuerda(m.el);
        e.pose(e.actor.cuerpo, { giro: -6 });
        e.dice(3, { tam: 38, en: [m.x, m.y0 - 12] });
      }
    ]
  });
})();
