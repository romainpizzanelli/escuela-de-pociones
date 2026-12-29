// Gag "muelle": salta cada vez mas alto, intenta sujetarse, sale disparada, silencio, tortilla, y vuelve con un sombrero de las alturas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const VUELTAS = 6;
  const sombrero = (e) => e.segun('pluma', 'nube', 'estrella');
  // el caracol lleva los ojos mas altos que la cabeza: el sombrero va encima de ellos
  const altoGorro = (e) => {
    if (e.quien !== 'caracol') return 0;
    const an = EP.datos.labo.anclas.caracol;
    return an.ojos[1] - 14 - an.copa[1];
  };
  const talle = (e) => { const r = e.actor.reposo(); return { w: r.x1 - r.x0, h: r.y1 - r.y0 }; };
  // ningun salto pasa del techo
  const tope = (e, alto) => Math.min(alto, e.actor.reposo().y0 - e.techo - 8);

  // el muelle que le sale por debajo: vueltas sueltas, que solo se trasladan para que la linea siga limpia
  function muelle(e) {
    const ancho = Math.round(Math.max(60, Math.min(150, talle(e).w * 0.56)));
    const vueltas = Array.from({ length: VUELTAS }, (_, i) => {
      const elipse = `cx="${ancho / 2 + 6}" cy="14" rx="${ancho / 2 - (i % 2) * 5}" ry="9" fill="none" transform="rotate(${i % 2 ? 6 : -6} ${ancho / 2 + 6} 14)"`;
      const v = el('div', { class: 'tea-cosa', style: { left: e.cx - ancho / 2 - 6, top: e.pie - 20, width: ancho + 12, height: 28 } },
        el('svg', { width: ancho + 12, height: 28, viewBox: `0 0 ${ancho + 12} 28`, html: `<ellipse ${elipse} stroke="#0A070C" stroke-width="9"/><ellipse ${elipse} stroke="#B79BE0" stroke-width="3.6"/>` }));
      e.medio.insertBefore(v, e.actor.el);
      e.pose(v, { op: 0 });
      return v;
    });
    const en = (h, i) => ({ y: -h * (i + 0.4) / VUELTAS, op: h > 4 ? 1 : 0 });
    return {
      pon: (h) => vueltas.forEach((v, i) => e.pose(v, en(h, i))),
      a: (h, ms, curva = 'vaiven') => Promise.all(vueltas.map((v, i) => e.a(v, en(h, i), { ms, curva }))),
      salto: (alto, ms) => vueltas.forEach((v, i) => e.fotogramas(v, [
        { ...en(0, i), en: 0, curva: 'entrada' }, { ...en(alto, i), en: 0.5, curva: 'salida' }, { ...en(0, i), en: 1 }
      ], { ms })),
      quita: () => vueltas.forEach((v) => v.remove())
    };
  }

  // un salto de resorte: se encoge, vuela con el muelle debajo y cae aplastada
  async function brinco(e, m, alto, ms, aplasta = 0.16) {
    const a = e.actor;
    await e.a(a.cuerpo, { escX: 1 + aplasta * 0.8, escY: 1 - aplasta }, { ms: 100, curva: 'vaiven' });
    e.a(a.cuerpo, { escX: 1 - aplasta * 0.6, escY: 1 + aplasta * 0.8 }, { ms: ms * 0.28, curva: 'entrada' })
      .then(() => e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: ms * 0.4, curva: 'vaiven' }));
    m.salto(alto, ms);
    e.fotogramas(a.sombra, [{ esc: 0.6, op: 0.18, en: 0.5, curva: 'salida' }, { esc: 1, op: 0.32, en: 1 }], { ms });
    await e.fotogramas(a.vuelo, [{ y: 0, en: 0, curva: 'entrada' }, { y: -alto, en: 0.5, curva: 'salida' }, { y: 0, en: 1 }], { ms });
    await e.a(a.cuerpo, { escX: 1 + aplasta, escY: 1 - aplasta }, { ms: 70, curva: 'entrada' });
    await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 90, curva: 'suave' });
  }

  const polvo = (e, n = 3) => { const r = e.actor.reposo(); for (const x of [r.x0 + 8, r.x1 - 8]) e.humo(x, e.pie - 6, { n, tam: 18, abre: 34, sube: 6, ms: 440 }); };

  // la tortilla: cuanto se puede ensanchar sin salirse por los lados
  function tortilla(e) {
    const { w } = talle(e), escX = Math.min(1.5, (e.W - 16) / w);
    return { escX, escY: 0.13, x: Math.max(w * escX / 2 + 6, e.cx) - e.cx };
  }
  // los ojos de la tortilla son los de otro igual, del que solo se ven los ojos
  function ojosSueltos(e, dx) {
    const a = e.actor, r = a.reposo(), ojosY = EP.datos.labo.anclas[e.quien].ojos[1];
    const sobre = r.y1 - (r.y0 + (ojosY - EP.datos.labo.anclas[e.quien].caja[1]) * a.u);
    const o = e.nuevoActor(e.quien, { x: e.cx + dx, y: e.pie - 13 * e.u + sobre, sombra: false });
    o.vivo(false);
    o.soloOjos(true);
    return o;
  }

  // la pluma que baja meciendose
  const meceo = (x, y0, y1, ancho) => [0.25, 0.5, 0.75, 1].map((k, i) => ({ x: x + (i % 2 ? -ancho : ancho) * (i === 3 ? 0 : 1), y: y0 + (y1 - y0) * k, giro: i % 2 ? -34 : 28, en: k }));

  L.gag('salto', {
    async actuar(e) {
      const a = e.actor, u = e.u, { h } = talle(e), pies = e.cx;
      const m = muelle(e);
      // el sombrero de las alturas espera arriba, sin verse
      const gorro = e.recuerda(a.pon(sombrero(e)));
      e.pose(gorro, { y: -200, op: 0 });
      // tres saltos: cada uno mucho mas alto
      e.suena('muelle');
      e.dice(0, { tam: 34, en: 'pies' });
      await brinco(e, m, tope(e, e.segun(25, 30, 35) * u), 320, 0.14);
      a.mira(0, 0);
      await a.ojos(1.15, 260);
      e.suena('muelle', { tono: 1.15 });
      e.dice(0, { tam: 46, en: 'pies' });
      e.espera(480).then(() => e.brinca(e.mesa, 5, 1.5, 420));
      await brinco(e, m, tope(e, e.segun(60, 70, 80) * u), 440, 0.2);
      e.suena('muelle', { tono: 1.3 });
      a.ojos(1.3, 200);
      e.espera(620).then(() => {
        polvo(e);
        e.brinca(e.mesa, 10, 3, 520);
        e.espera(70).then(() => e.brinca(e.frasco, 14, 8, 520));
      });
      await brinco(e, m, tope(e, e.segun(120, 140, 160) * u), 560, 0.3);
      // intenta sujetar el muelle sentandose encima: tres empujones
      a.cara('cerrado');
      a.ojos(1, 0);
      const aprietos = [[44, 1.12, 0.86, 0.8], [28, 1.2, 0.74, 0.7], [14, 1.28, 0.62, 0.6]];
      for (const [alto, x, y, tono] of aprietos) {
        e.suena('muelle', { tono, volumen: 0.5 });
        m.a(alto * u, 160, 'entrada');
        e.a(a.vuelo, { y: -alto * u }, { ms: 160, curva: 'entrada' });
        e.a(a.cuerpo, { escX: x, escY: y }, { ms: 190, curva: 'gelatina' });
        await a.vibra(2 * u, 220);
      }
      // silencio: ya esta... abre los ojos y mira arriba
      await e.espera(160);
      a.cara(null);
      a.ojos(1.35, 120);
      await a.mira(0, -1, 160);
      // disparada
      const fuera = e.pie + 0.4 * e.tam;
      await e.a(a.cuerpo, { escX: 0.7, escY: 1.5 }, { ms: 80, curva: 'entrada' });
      e.suena('muelle', { tono: 1.7 });
      e.suena('silbido');
      e.dice(1, { tam: 84, en: [e.cx, e.pie - 60], desde: 0.5, ms: 520 });
      e.humo(pies, e.pie - 10, { n: 6, tam: 32, abre: 90, sube: 14, ms: 500 });
      e.a(a.sombra, { esc: 0.15, op: 0.1 }, { ms: 220, curva: 'linear' });
      e.espera(60).then(() => e.brinca(e.mesa, 20, 6, 500));
      e.a(a.vuelo, { y: 0 }, { ms: 220, curva: 'linear' });
      m.a(Math.min(300 * u, e.pie - e.techo - 20), 200, 'linear').then(() => m.a(0, 240, 'entrada')).then(() => m.quita());
      await e.a(a.sitio, { y: -fuera }, { ms: 220, curva: 'linear' });
      a.mira(0, 0, 0);
      a.ojos(1, 0);
      await e.espera(30);
      // nadie. El matraz se echa atras y mira arriba
      await e.a(e.frasco, { giro: -18 }, { ms: 240, curva: 'gelatina' });
      await e.espera(260);
      // una pluma baja meciendose
      e.suena('caida');
      e.a(a.sombra, { esc: 1, op: 0.32 }, { ms: 800, curva: 'salida' });
      const pluma = e.cosa('pluma', { tam: Math.round(30 * Math.max(1, u)), x: e.cx, y: e.techo + 18, capa: 'delante' });
      e.fotogramas(pluma, meceo(0, 0, (e.pie - e.techo) * 0.5, 34 * u), { ms: 800 });
      await e.espera(340);
      a.cara(null);
      e.pose(a.cuerpo, { escX: 0.86, escY: 1.2 });
      await e.espera(160);
      const t = tortilla(e);
      e.a(a.sitio, { x: t.x }, { ms: 180, curva: 'linear' });
      await e.a(a.sitio, { y: 0 }, { ms: 180, curva: 'linear' });
      // PLAF
      e.suena('golpe');
      e.a(a.cuerpo, { escX: t.escX, escY: t.escY }, { ms: 60, curva: 'entrada' });
      e.pose(a.sombra, { x: t.x, esc: t.escX * 1.1 });
      const ojos = ojosSueltos(e, t.x);
      ojos.cara('cerrado');
      e.dice(2, { tam: 84, en: [e.cx, e.pie - Math.max(h * 0.66, 100)], ms: 620 });
      e.tiembla(12, 420);
      e.humo(e.cx + t.x, e.pie - 8, { n: 8, tam: 30, abre: 110, sube: 10, ms: 560 });
      e.espera(50).then(() => e.brinca(e.mesa, 26, 7, 560));
      e.espera(110).then(() => e.brinca(e.frasco, 34, 18, 680));
      // la pluma sale soplada hacia arriba
      const arriba = (e.pie - e.techo) * 0.08, abajo = e.pie - 13 * u - e.techo - 18;
      e.fotogramas(pluma, [{ x: 40 * u, y: arriba, giro: 200, en: 0.4, curva: 'salida' }, { x: -22 * u, y: arriba + 40, giro: -30, en: 1 }], { ms: 760 })
        .then(() => e.fotogramas(pluma, meceo(0, arriba + 40, abajo, 40 * u), { ms: 1000 }));
      await e.espera(100);
      // silencio: dos ojos en el suelo
      await e.calma(async () => {
        ojos.cara(null);
        await ojos.parpadea(1);
      });
      await ojos.mira(-1, 0, 120);
      await e.espera(100);
      await ojos.mira(1, 0, 140);
      await e.espera(120);
      await ojos.mira(0, -1, 100);
      // la pluma le hace cosquillas
      ojos.ojos(1.25, 80);
      await e.espera(60);
      // plop: se rehace como un resorte
      ojos.fuera();
      e.a(pluma, { x: 70 * u, y: abajo - 120, giro: 160, op: 0 }, { ms: 320, curva: 'pluma' }).then(() => pluma.remove());
      e.suena('pop', { tono: 1.2 });
      e.dice(3, { tam: 40, en: 'pies' });
      e.espera(60).then(() => e.brinca(e.frasco, 8, -6, 420));
      e.a(a.sitio, { x: 0 }, { ms: 200, curva: 'vaiven' });
      e.a(a.sombra, { x: 0, esc: 1 }, { ms: 200, curva: 'vaiven' });
      await e.a(a.cuerpo, { escX: 0.8, escY: 1.35 }, { ms: 180, curva: 'entrada' });
      await e.a(a.cuerpo, { escX: 1.1, escY: 0.9 }, { ms: 160, curva: 'vaiven' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 220, curva: 'gelatina' });
      // y un sombrero de alla arriba
      e.pose(gorro, { op: 1 });
      await e.a(gorro, { y: altoGorro(e) }, { ms: 300, curva: 'salida' });
      e.suena('toque');
      await e.a(a.cuerpo, { escX: 1.06, escY: 0.94 }, { ms: 80, curva: 'entrada' });
      e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 150, curva: 'gelatina' });
      a.ojos(1.15, 100);
      await a.mira(0, -1, 100);
      await e.espera(80);
      a.mira(0, 0, 100);
      a.ojos(1, 100);
      e.a(e.frasco, { giro: 0 }, { ms: 100 });
      await e.espera(100);
      await a.alegria();
    },

    async coda(e) {
      const m = muelle(e);
      e.suena('muelle');
      e.palabra(EP.datos.labo.finales.salto.coda, { tam: 44, en: 'pies', ms: 620 });
      e.espera(560).then(() => e.brinca(e.frasco, 10, 8, 380));
      await brinco(e, m, tope(e, 50 * e.u), 420, 0.18);
      m.quita();
      await e.espera(160);
    },

    vinetas: [
      (e) => {
        const a = e.actor, alto = tope(e, 70 * e.u), m = muelle(e);
        m.pon(alto);
        e.pose(a.vuelo, { y: -alto });
        e.pose(a.cuerpo, { escX: 0.92, escY: 1.1 });
        e.pose(a.sombra, { esc: 0.6, op: 0.18 });
        e.dice(0, { tam: 46, en: 'pies' });
      },
      (e) => {
        const a = e.actor, { h } = talle(e), m = muelle(e);
        m.pon(Math.min(300 * e.u, e.pie - e.techo - 20));
        // solo asoman los pies por arriba
        e.pose(a.sitio, { y: -(e.pie - e.techo - Math.min(70, h * 0.3)) });
        e.pose(a.cuerpo, { escX: 0.9, escY: 1.1 });
        e.pose(a.sombra, { esc: 0.2, op: 0.12 });
        e.pose(e.frasco, { giro: -18 });
        e.dice(1, { tam: 84, en: [e.cx, e.pie - 40] });
      },
      (e) => {
        const a = e.actor, t = tortilla(e);
        e.pose(a.sitio, { x: t.x });
        e.pose(a.cuerpo, { escX: t.escX, escY: t.escY });
        e.pose(a.sombra, { x: t.x, esc: t.escX * 1.1 });
        ojosSueltos(e, t.x);
        e.dice(2, { tam: 84, en: [e.cx, e.pie - Math.max(talle(e).h * 0.66, 100)] });
      },
      (e) => {
        e.pose(e.recuerda(e.actor.pon(sombrero(e))), { y: altoGorro(e) });
        e.actor.cara('feliz');
        e.dice(3, { tam: 40, en: 'pies' });
      }
    ]
  });
})();
