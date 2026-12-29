// Gag "iglu": tirita, se congela en un cubo, se va resbalando, vuelve como un tren, el matraz acaba encima, crac y revienta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const AZUL = '#1F5F8F', HIELO = '#BFE3FB';

  // ------------------------------------------------------------ medidas del cubo, en la caja del visitante (sitio)
  function medidas(e) {
    const a = e.actor, c = EP.datos.labo.anclas[e.quien].caja, u = a.u;
    const x = (c[0] + c[2]) / 2 * u, y = (c[1] + c[3]) / 2 * u, r = (c[2] - c[0]) / 2 * u, s = (c[3] - c[1]) / 2 * u;
    const reposo = a.reposo(), mitad = (reposo.x0 + reposo.x1) / 2;
    return {
      x, y, r, s,
      // en la pantalla
      centro: mitad, cima: reposo.y0 + (reposo.y1 - reposo.y0) / 2 - s - 26, medio: reposo.y0 + (reposo.y1 - reposo.y0) / 2,
      // cuanto se corre hasta quedar a 8 px dentro de la mesa
      choque: (e.mx - 44 + 8) - (mitad + r + 26), sale: -(mitad + r + 30)
    };
  }

  const trazo = (d, ancho = 4, extra = '') => `<path d="${d}" fill="none" stroke="${AZUL}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  function quitaCubo(e) { for (const c of e.actor.el.querySelectorAll(':scope > .tea-cubo')) c.remove(); }
  function cubo(e) {
    quitaCubo(e);
    const { x, y, r, s } = medidas(e);
    const x0 = x - r - 14, y0 = y - s - 26, ancho = 2 * r + 40, alto = 2 * s + 34;
    const atras = `M${x - r - 14} ${y - s - 6}L${x - r + 6} ${y - s - 26}H${x + r + 26}L${x + r + 26} ${y + s - 10}L${x + r + 8} ${y + s + 8}H${x - r - 14}Z`;
    const cantos = `M${x - r - 14} ${y - s - 6}H${x + r + 8}V${y + s + 8}M${x + r + 8} ${y - s - 6}L${x + r + 26} ${y - s - 26}`;
    const brillos = `<path d="M${x - r - 4} ${y - s + 20}V${y - s + 8}H${x - r + 10}M${x - r - 4} ${y - s + 34}v6" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const grieta = (lado, clase) => trazo(`M${x + lado * 8} ${y - s - 6}l${lado * 14} 26l${-lado * 20} 22l${lado * 16} 24l${-lado * 9} 18`, 4, `class="${clase}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"`);
    const c = el('div', { class: 'tea-pieza tea-cubo', style: { left: 0, top: 0, width: 1, height: 1 } },
      el('svg', { width: 1, height: 1, html: `<path d="${atras}" fill="${HIELO}" fill-opacity=".45" stroke="${AZUL}" stroke-width="4" stroke-linejoin="round"/>${trazo(cantos)}${brillos}${grieta(1, 'g1')}${grieta(-1, 'g2')}` }));
    c.style.transformOrigin = `${x}px ${y}px`;
    e.actor.el.append(c);
    return { el: c, x0, y0, ancho, alto, abajo: `${x}px ${y + s + 8}px`, medio: `${x}px ${y}px`, grieta: (n) => c.querySelector('.g' + n) };
  }

  // ------------------------------------------------------------ piezas sueltas de hielo y copos
  function trozo(e, x, y, t, i) {
    const formas = ['M2 6L20 2L24 18L8 24Z', 'M4 2L24 10L14 24Z', 'M2 14L12 2L24 8L18 22L6 24Z'];
    const p = el('div', { class: 'tea-pieza', style: { left: x - t / 2, top: y - t / 2, width: t, height: t } },
      el('svg', { width: t, height: t, viewBox: '0 0 26 26', html: `<path d="${formas[i % 3]}" fill="${HIELO}" stroke="${AZUL}" stroke-width="2.6" stroke-linejoin="round"/>` }));
    e.delante.append(p);
    return p;
  }
  function copo(e, x, y, t = 18) {
    let d = '';
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3, c = Math.cos(a) * 9, s = Math.sin(a) * 9;
      d += `M${(10 - c).toFixed(1)} ${(10 - s).toFixed(1)}L${(10 + c).toFixed(1)} ${(10 + s).toFixed(1)}`;
    }
    const p = el('div', { class: 'tea-pieza', style: { left: x - t / 2, top: y - t / 2, width: t, height: t } },
      el('svg', { width: t, height: t, viewBox: '0 0 20 20', html: `<path d="${d}" fill="none" stroke="#4FB3F0" stroke-width="2.6" stroke-linecap="round"/>` }));
    e.delante.append(p);
    return p;
  }
  function nevada(e, n = 6) {
    const r = e.actor.reposo(), w = r.x1 - r.x0;
    for (let i = 0; i < n; i++) {
      const x = r.x0 - 14 + (w + 28) * ((i * 0.618 + 0.1) % 1), p = copo(e, x, r.y0 - 30, 18);
      e.pose(p, { op: 0 });
      e.fotogramas(p, [{ op: 1, en: 0.1 }, { y: (r.y1 - r.y0) * 0.5, x: i % 2 ? 12 : -12, giro: 90, op: 1, en: 0.6 }, { y: r.y1 - r.y0 + 10, x: 0, giro: 180, op: 0, en: 1 }], { ms: 820, espera: i * 90 })
        .then(() => p.remove());
    }
  }

  // ------------------------------------------------------------ colores
  const recorte = (e) => {
    const c = EP.datos.labo.anclas[e.quien].caja;
    return { arriba: Math.max(0, c[1] / 2 - 3), abajo: Math.min(100, c[3] / 2 + 2) };
  };
  const corte = (v) => ({ clipPath: `inset(${v}% -20% -20% -20%)` });

  // ------------------------------------------------------------ el matraz encima del cubo
  // donde tiene que ir el matraz para quedarse de pie sobre el cubo, con el cubo corrido dx
  const encima = (e, dx) => {
    const m = medidas(e);
    return { x: m.centro + 6 + dx - e.mx, y: m.cima + 12 - (e.pie - 156 + 77) };
  };

  // un cubito que se queda en la cabeza
  const alturaGorro = (e) => {
    const an = EP.datos.labo.anclas[e.quien];
    return e.quien === 'caracol' ? an.ojos[1] - 12 - an.copa[1] : 0;
  };
  function cubitos(e) {
    const n = e.nivel > 2 ? 2 : 1;
    return Array.from({ length: n }, (_, i) => ({
      p: e.recuerda(e.actor.pon('hielo', { color: 'cielo' })),
      x: (i - (n - 1) / 2) * 34, y: alturaGorro(e) - (n > 1 && i ? 4 : 0), giro: n > 1 ? (i ? 12 : -10) : -6
    }));
  }

  L.gag('frio', {
    async actuar(e) {
      const a = e.actor, u = e.u, m = medidas(e);
      const gorros = cubitos(e);
      for (const g of gorros) e.pose(g.p, { x: g.x, y: -200, op: 0 });
      // tirita
      a.cara('medio');
      e.dice(0, { tam: 34, ms: 700 });
      for (let i = 0; i < 3; i++) e.espera(i * 290).then(() => e.suena('dientes'));
      await a.vibra(1.8 * u, 900);
      // el hielo sube
      const fria = a.capa('hielo'), r = recorte(e);
      nevada(e);
      e.a(e.frasco, { giro: -8 }, { ms: 600, curva: 'vaiven' });
      const sube = e.claves(fria, [corte(r.abajo), corte(r.arriba)], { ms: 950, curva: 'linear' });
      await a.vibra(1.4 * u, 400);
      await a.vibra(0.7 * u, 300);
      await sube;
      // CLINC
      const c = cubo(e);
      c.el.style.transformOrigin = c.abajo;
      e.pose(c.el, { esc: 1.15 });
      e.a(c.el, { esc: 1 }, { ms: 120, curva: 'entrada' });
      e.suena('clinc');
      e.dice(1, { tam: 48, en: [m.centro, m.cima - 6], ms: 640 });
      e.tiembla(3, 160);
      e.a(e.frasco, { giro: 0 }, { ms: 200 });
      await e.espera(240);
      // silencio con un parpadeo en medio
      a.cara(null);
      await e.espera(160);
      await e.calma(() => a.parpadea(1));
      await e.espera(100);
      c.el.style.transformOrigin = c.medio;
      const mueve = (x, ms, curva) => {
        e.a(a.sombra, { x }, { ms, curva });
        return e.a(a.sitio, { x }, { ms, curva });
      };
      const vueltas = e.nivel > 2;
      if (e.nivel > 1) {
        // se va resbalando
        e.suena('viento', { tono: 1.3 });
        a.mira(1, 0, 200);
        e.a(a.sitio, { giro: -5 }, { ms: 200 }).then(() => e.a(a.sitio, { giro: 5 }, { ms: 200 })).then(() => e.a(a.sitio, { giro: 0 }, { ms: 120 }));
        await mueve(m.sale, 520, 'salida');
        // nadie. Un golpe a lo lejos
        await e.a(e.frasco, { giro: -14 }, { ms: 200, curva: 'vaiven' });
        await e.espera(60);
        e.suena('golpe', { volumen: 0.45, tono: 0.8 });
        e.tiembla(5, 200);
        await e.espera(200);
        await e.espera(160);
        e.a(e.frasco, { giro: 0 }, { ms: 200 });
      }
      // vuelve como un tren
      a.mira(1, 0, 0);
      a.ojos(1.25, 0);
      if (e.nivel > 1) e.suena('viento', { tono: 1.7, volumen: 0.8 });
      if (vueltas) {
        e.a(c.el, { giro: -360 }, { ms: 420, curva: 'linear' });
        e.a(a.vuelo, { giro: -360 }, { ms: 420, curva: 'linear' });
      }
      await mueve(m.choque, 420, 'linear');
      if (vueltas) { e.pose(c.el, { giro: 0 }); e.pose(a.vuelo, { giro: 0 }); }
      // PUMBA: la mesa salta y el matraz vuela hasta el cubo
      e.suena('golpe');
      e.tiembla(e.segun(4, 6, 8), 260);
      e.humo(e.mx - 40, e.pie - 14, { n: 6, tam: 26, abre: 40, sube: 16, ms: 460 });
      e.brinca(e.mesa, 14, 6, 520);
      a.ojos(1, 0);
      a.cara('cerrado');
      e.a(c.el, { escX: 0.94, escY: 1.04 }, { ms: 60 }).then(() => e.a(c.el, { escX: 1, escY: 1 }, { ms: 180, curva: 'gelatina' }));
      e.medio.append(e.frasco);
      await e.volar(e.frasco, { ...encima(e, m.choque), giro: 0 }, { ms: 380, alto: 70 });
      e.suena('clinc', { tono: 1.4, volumen: 0.6 });
      // vuelve a su sitio con el matraz de sombrero
      a.cara(null);
      a.mira(0, 0, 200);
      e.a(e.frasco, encima(e, 0), { ms: 420, curva: 'pluma' });
      await mueve(0, 420, 'pluma');
      // lo mira
      a.ojos(1.2, 160);
      await a.mira(0, -1, 180);
      await e.espera(160);
      // crac... crac
      e.suena('crac');
      e.claves(c.grieta(1), [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], { ms: 200, curva: 'linear' });
      e.dice(2, { tam: 32, en: [e.mx - 4, e.pie - 116], ms: 560 });
      await e.espera(200);
      a.mira(0.3, -0.8, 80);
      e.a(e.frasco, { giro: -9 }, { ms: 80 }).then(() => e.a(e.frasco, { giro: 0 }, { ms: 140, curva: 'gelatina' }));
      await e.espera(260);
      e.suena('crac', { tono: 1.3 });
      e.claves(c.grieta(2), [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], { ms: 140, curva: 'linear' });
      a.ojos(1.35, 100);
      e.a(e.frasco, { giro: 11 }, { ms: 80 }).then(() => e.a(e.frasco, { giro: 0 }, { ms: 140, curva: 'gelatina' }));
      await e.fotogramas(c.el, [{ x: -3, en: 0.25 }, { x: 3, en: 0.5 }, { x: -3, en: 0.75 }, { x: 0, en: 1 }], { ms: 140 });
      // CRAS
      const cx = m.centro, cy = m.medio;
      c.el.remove();
      e.suena('crac', { tono: 0.6 });
      e.suena('clinc', { tono: 0.8 });
      e.tiembla(e.segun(6, 8, 11), 340);
      e.dice(3, { tam: 72, en: 'pies', ms: 640 });
      const n = e.segun(8, 8, 12);
      for (let i = 0; i < n; i++) {
        const ang = i / n * 2 * Math.PI + 0.3, p = trozo(e, cx, cy, 22 + (i % 3) * 8, i);
        const dx = Math.cos(ang) * (m.r + 50 + (i % 3) * 18), dy = Math.sin(ang) * (m.s + 30 + (i % 2) * 24);
        e.pose(p, { esc: 0.8 });
        e.fotogramas(p, [{ x: dx * 0.8, y: dy * 0.8, esc: 1.2, giro: 80, en: 0.45, curva: 'salida' }, { x: dx * 1.15, y: dy + 60, esc: 0.6, giro: 200, op: 0, en: 1 }], { ms: 500 }).then(() => p.remove());
      }
      for (let i = 0; i < 6; i++) {
        const p = copo(e, cx, cy, 18), ang = i / 6 * 2 * Math.PI;
        e.fotogramas(p, [{ x: Math.cos(ang) * m.r, y: Math.sin(ang) * m.s * 0.8, giro: 90, en: 0.5, curva: 'salida' }, { x: Math.cos(ang) * (m.r + 30), y: Math.sin(ang) * m.s + 30, giro: 180, op: 0, en: 1 }], { ms: 560 }).then(() => p.remove());
      }
      a.cara('cerrado');
      e.a(a.cuerpo, { escX: 1.14, escY: 0.88 }, { ms: 70, curva: 'entrada' }).then(() => e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 260, curva: 'gelatina' }));
      // el matraz se queda en el aire, mira abajo, y vuelve a su mesa
      await e.espera(200);
      a.cara(null);
      a.ojos(1, 100);
      a.mira(0.8, -0.6, 160);
      await e.a(e.frasco, { giro: -26, y: encima(e, 0).y + 8 }, { ms: 180, curva: 'vaiven' });
      await e.volar(e.frasco, { x: 0, y: 0, giro: 0 }, { ms: 420, alto: 50, curva: 'salida' });
      e.medio.insertBefore(e.frasco, e.medio.firstChild);
      e.suena('toque');
      // vuelven los colores, de la cabeza a los pies
      a.mira(0, 0);
      const tibia = a.capa('hielo');
      a.pinta(null);
      await e.claves(tibia, [corte(r.arriba), corte(r.abajo)], { ms: 260, curva: 'linear' });
      a.quieto();
      for (const g of gorros) e.pose(g.p, { x: g.x, y: -200, op: 0 });
      await a.vibra(5 * u, 340);
      // y el ultimo cubito
      for (const g of gorros) {
        e.pose(g.p, { op: 1 });
        e.a(g.p, { y: g.y, giro: g.giro }, { ms: 220, curva: 'salida' });
      }
      await e.espera(220);
      e.suena('clinc', { tono: 1.4 });
      e.dice(4, { tam: 28, en: 'pies', ms: 420 });
      await e.a(a.cuerpo, { escX: 1.05, escY: 0.95 }, { ms: 80, curva: 'entrada' });
      e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 140, curva: 'gelatina' });
      a.ojos(1.15, 120);
      await a.mira(0, -1, 120);
      await e.espera(120);
      a.mira(0, 0, 100);
      await a.ojos(1, 100);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, p = a.pon('copo');
      e.pose(p, { y: -90, op: 0 });
      a.bizquea(120);
      await e.a(p, { y: 0, op: 1 }, { ms: 200, curva: 'salida' });
      e.suena('clinc', { tono: 1.5, volumen: 0.7 });
      e.palabra(EP.datos.labo.finales.frio.coda, { tam: 34, ms: 520 });
      await a.vibra(2 * e.u, 400);
      e.a(p, { y: -60, x: 40, giro: 90, op: 0 }, { ms: 220, curva: 'entrada' });
      a.mira(0, 0, 120);
      await e.espera(340);
      a.quita(p);
    },

    vinetas: [
      (e) => {
        quitaCubo(e);
        e.actor.pinta('hielo');
        e.actor.cara('medio');
        const r = e.actor.reposo();
        for (let i = 0; i < 6; i++) copo(e, r.x0 - 14 + (r.x1 - r.x0 + 28) * ((i * 0.618 + 0.1) % 1), r.y0 - 24 + (i % 3) * 30);
        e.dice(0, { tam: 34 });
      },
      (e) => {
        e.actor.pinta('hielo');
        cubo(e);
        const m = medidas(e);
        e.dice(1, { tam: 48, en: [m.centro, m.cima - 6] });
      },
      (e) => {
        e.actor.pinta('hielo');
        const c = cubo(e);
        c.grieta(1).style.strokeDashoffset = '0';
        c.grieta(2).style.strokeDashoffset = '0';
        e.actor.mira(0, -1, 0);
        e.medio.append(e.frasco);
        e.pose(e.frasco, encima(e, 0));
        e.dice(2, { tam: 32, en: [e.mx - 4, e.pie - 116] });
      },
      (e) => {
        quitaCubo(e);
        for (const g of cubitos(e)) e.pose(g.p, { x: g.x, y: g.y, giro: g.giro });
        e.actor.cara('feliz');
        e.dice(4, { tam: 28, en: 'pies' });
      }
    ]
  });
})();
