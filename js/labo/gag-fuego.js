// Gag "volcan": rojo como un termometro, pitido de vapor, una llamarada a la mazorca, silencio... y llueven palomitas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const talle = (e) => { const r = e.actor.reposo(); return { w: r.x1 - r.x0, h: r.y1 - r.y0 }; };
  // al inclinarse, una figura ancha se levanta un poco para no hundir una esquina en el suelo
  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => {
    e.a(e.actor.sitio, { y: -Math.abs(Math.sin(giro * Math.PI / 180)) * talle(e).w * 0.3 }, { ms, curva });
    return e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });
  };

  // ------------------------------------------------------------ la mazorca, sobre la mesa
  const MAZ = (e) => [e.mx - 26, e.pie - 102];
  function mazorca(e) {
    const [x, y] = MAZ(e);
    e.pose(e.frasco, { x: 14 });
    return e.cosa('mazorca', { tam: 44, x, y, color: 'amarillo' });
  }

  // ------------------------------------------------------------ el rojo que sube
  const recorte = (e) => {
    const c = EP.datos.labo.anclas[e.quien].caja;
    return { arriba: Math.max(0, c[1] / 2 - 3), abajo: Math.min(100, c[3] / 2 + 2) };
  };
  const corte = (v) => ({ clipPath: `inset(${v}% -20% -20% -20%)` });
  // una copia roja cortada: sube de los pies a la cabeza
  function sube(e, copia, ms) {
    const r = recorte(e);
    return e.claves(copia, [corte(r.abajo), corte(r.arriba)], { ms, curva: 'linear' });
  }

  // ------------------------------------------------------------ la llama, desde la boca hacia la mazorca
  const FUERA = 'M0 0C20 -14 44 -30 78 -26C104 -23 118 -12 140 -2C122 0 118 6 128 14C108 12 100 18 104 28C74 28 26 18 0 0Z';
  const DENTRO = 'M14 0C34 -8 56 -14 80 -11C96 -9 104 -4 112 0C98 2 92 8 94 14C66 14 32 8 14 0Z';
  function llama(e, donde = e.delante) {
    const b = e.actor.ancla('boca'), [mx, my] = MAZ(e);
    const lejos = Math.max(90, Math.hypot(mx - b[0], my - b[1]) + 42);
    const sx = lejos / 140, sy = Math.max(0.8, sx) * e.segun(1.1, 1.4, 1.7);
    const w = Math.round(150 * sx), h = Math.round(70 * sy);
    const trazo = (d, color, g) => `<path d="${d}" fill="${color}" stroke="#0A070C" stroke-width="${g}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    const f = el('div', { class: 'tea-pieza', style: { left: b[0] - 5 * sx, top: b[1] - 35 * sy, width: w, height: h, transformOrigin: `${5 * sx}px ${35 * sy}px` } },
      el('svg', { width: w, height: h, viewBox: '-5 -35 150 70', preserveAspectRatio: 'none', html: trazo(FUERA, '#F28A2E', 4) + trazo(DENTRO, '#F4B92E', 3) }));
    donde.append(f);
    return { el: f, giro: Math.atan2(my - b[1], mx - b[0]) * 180 / Math.PI };
  }

  // ------------------------------------------------------------ vapor por las dos orejas
  function vapor(e) {
    const a = e.actor, u = e.u;
    for (const [n, lado] of [['oidoI', -1], ['oidoD', 1]]) {
      const [x, y] = a.ancla(n);
      e.humo(x + lado * 16 * u, y - 4 * u, { n: 2, tam: 26, abre: 20, sube: 40, ms: 420 });
    }
  }

  // ------------------------------------------------------------ palomitas
  const CUANTAS = (e) => e.segun(10, 18, 28);
  const palomita = (e, x, y, tam = 26) => e.recuerda(e.cosa('palomita', { tam, x, y, capa: 'delante' }));
  // donde cae cada una: repartidas por la alfombra, sin tapar la cara
  const caida = (e, i) => [24 + (e.W - 48) * ((i * 0.618 + 0.07) % 1), e.pie + 2 + ((i * 7) % 22)];
  // las de la cabeza, puestas una al lado de otra
  function enLaCabeza(e) {
    const n = e.segun(1, 2, 3);
    // el caracol lleva los ojos mas altos que la cabeza
    const an = EP.datos.labo.anclas[e.quien], sube = e.quien === 'caracol' ? an.ojos[1] - 12 - an.copa[1] : 0;
    return Array.from({ length: n }, (_, i) => {
      const p = e.recuerda(e.actor.pon('palomita'));
      const x = (i - (n - 1) / 2) * 26;
      return { p, x, y: sube + (i === 1 && n === 3 ? -8 : 0), giro: (i - 1) * 14 };
    });
  }

  L.gag('fuego', {
    prepara(e) { e.maz = mazorca(e); },

    async actuar(e) {
      const a = e.actor, u = e.u, maz = e.maz || mazorca(e), [zx, zy] = MAZ(e);
      const gorros = enLaCabeza(e);
      for (const g of gorros) e.pose(g.p, { x: g.x, y: -200, op: 0 });
      // que rica
      a.cara('feliz');
      for (let i = 0; i < 2; i++) {
        await cuerpo(e, 1.03, 0.98, 0, 120, 'vaiven');
        await cuerpo(e, 1, 1, 0, 120, 'vaiven');
      }
      // ...uy
      a.cara(null);
      a.ojos(1.35, 120);
      await e.espera(360);
      // el rojo sube como en un termometro
      const roja = a.capa('rojo');
      const subida = sube(e, roja, 1150);
      for (const [i, tono] of [0.6, 0.9, 1.3].entries()) e.espera(i * 370).then(() => e.suena('silbido', { tono, volumen: 0.6 }));
      await a.vibra(1 * u, 380);
      await a.vibra(3 * u, 380);
      await a.vibra(6 * u, 390);
      await subida;
      // pitido: vapor por las orejas
      a.cara('cerrado');
      e.dice(0, { tam: 44, ms: 560 });
      for (let i = 0; i < 3; i++) {
        e.suena('soplido', { tono: 1.6, volumen: 0.7 });
        vapor(e);
        e.a(a.cuerpo, { escX: 0.96, escY: 1.06 }, { ms: 80, curva: 'entrada' }).then(() => e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 100 }));
        await e.espera(200);
      }
      // quema, quema: corre sin moverse del sitio
      a.cara(null);
      e.dice(1, { tam: 36, en: 'pies', ms: 620 });
      const w = talle(e).w;
      for (const [x, giro] of [[-0.09 * w, -10], [0.09 * w, 10], [0, 0]]) {
        e.suena('toque', { tono: 0.8, volumen: 0.8 });
        e.a(a.sitio, { x }, { ms: 170, curva: 'vaiven' });
        e.a(a.cuerpo, { giro }, { ms: 150, curva: 'vaiven' });
        const p = a.ancla('pies');
        e.humo(p[0] - giro * 3 * u, e.pie - 6, { n: 2, tam: 14, abre: 22, sube: 4, ms: 340 });
        await e.fotogramas(a.vuelo, [{ y: -18 * u, en: 0.5, curva: 'salida' }, { y: 0, en: 1 }], { ms: 170 });
      }
      // coge aire
      e.suena('inflar', { tono: 1.3 });
      a.cara('cerrado');
      e.a(e.frasco, { giro: 5 }, { ms: 300 });
      await cuerpo(e, 0.92, 1.16, -12, 360, 'entrada');
      await e.espera(120);
      // FUUU
      a.cara(null);
      cuerpo(e, 1.14, 0.9, 6, 90, 'entrada');
      const f = llama(e);
      e.pose(f.el, { giro: f.giro, esc: 0.3 });
      e.suena('soplido', { tono: 0.7 });
      e.espera(200).then(() => e.suena('soplido', { tono: 0.7 }));
      e.dice(2, { tam: 66, ms: 620 });
      e.espera(100).then(() => e.fotogramas(maz, [-5, 5, -5, 5, -4, 3, 0].map((x, i) => ({ x, giro: x * 1.5, en: (i + 1) / 7 })), { ms: 460 }));
      e.espera(120).then(() => e.a(e.frasco, { giro: 16 }, { ms: 200, curva: 'gelatina' }));
      await e.a(f.el, { esc: 1 }, { ms: 140, curva: 'entrada' });
      await e.fotogramas(f.el, [{ escY: 0.93, esc: 0.95, en: 0.25 }, { escY: 1.04, esc: 1, en: 0.5 }, { escY: 0.93, esc: 0.94, en: 0.75 }, { escY: 1, esc: 1, en: 1 }], { ms: 420 });
      // se apaga y el rojo baja
      e.a(f.el, { esc: 0.1, op: 0 }, { ms: 120, curva: 'salida' }).then(() => f.el.remove());
      cuerpo(e, 1, 1, 0, 300, 'vaiven');
      e.a(e.frasco, { giro: 0 }, { ms: 300 });
      const r = recorte(e);
      await e.claves(roja, [corte(r.arriba), corte(r.abajo)], { ms: 300, curva: 'linear' });
      a.quieto();
      for (const g of gorros) e.pose(g.p, { x: g.x, y: -200, op: 0 });
      // silencio: miran la mazorca los dos
      a.mira(1, -0.15, 160);
      await e.a(e.frasco, { giro: -12 }, { ms: 260, curva: 'vaiven' });
      await e.espera(260);
      // pop... una sola
      const una = palomita(e, zx, zy - 14, 22);
      e.suena('pop', { tono: 1.6 });
      e.dice(3, { tam: 26, en: [e.mx - 10, e.pie - 158], ms: 520, desde: 0.6 });
      e.a(maz, { y: -6 }, { ms: 60 }).then(() => e.a(maz, { y: 0 }, { ms: 100 }));
      await e.volar(una, { x: -34, y: 32, giro: -190 }, { ms: 400, alto: 74 });
      // ojos como platos... y la mazorca entera
      a.ojos(1.3, 80);
      await a.mira(1, -0.3, 80);
      const n = CUANTAS(e);
      // la cuarta parte de las veces que suena, sube el tono
      for (let i = 0; i < 6; i++) e.espera(i * 130).then(() => e.suena('pop', { tono: 1 + i * 0.14 }));
      e.dice(4, { tam: 46, en: 'pies', ms: 620 });
      e.humo(zx, zy, { n: 6, tam: 30, abre: 60, sube: 30, ms: 520 });
      e.tiembla(e.segun(3, 5, 7), 500);
      e.espera(60).then(() => e.brinca(e.mesa, 16, 5, 480));
      maz.remove();
      e.maz = null;
      e.a(e.frasco, { x: 0, giro: 0 }, { ms: 500, curva: 'gelatina', espera: 400 });
      const lluvia = [];
      for (let i = 1; i < n; i++) {
        const [fx, fy] = caida(e, i);
        if (i <= 6) {
          const p = palomita(e, zx, zy);
          lluvia.push(e.volar(p, { x: fx - zx, y: fy - zy, giro: (i % 2 ? 1 : -1) * (120 + i * 20) }, { ms: 820, alto: 90 + (i % 3) * 50, espera: i * 20 }));
        } else {
          const p = palomita(e, fx, fy), alto = fy - e.techo - 14, espera = ((i * 5) % 11) * 26;
          e.pose(p, { y: -alto, op: 0 });
          lluvia.push(e.fotogramas(p, [{ y: -alto, op: 1, giro: -40, en: 0.01, curva: 'salida' }, { y: 0, giro: 30, en: 0.8, curva: 'entrada' },
            { y: -12, giro: 44, en: 0.9, curva: 'salida' }, { y: 0, op: 1, giro: 50, en: 1 }], { ms: 690, espera }));
        }
      }
      a.ojos(1.3, 80);
      e.espera(300).then(() => a.mira(0, -1, 160));
      // una va derecha a la boca
      await e.espera(690);
      const boca = a.ancla('boca');
      const golosa = e.cosa('palomita', { tam: 26, x: boca[0], y: boca[1], capa: 'delante' });
      e.pose(golosa, { x: e.W * 0.2, y: e.techo - boca[1] + 20 });
      a.mira(0.6, -0.8, 80);
      // las de la cabeza
      e.espera(160).then(() => {
        e.suena('toque');
        for (const g of gorros) {
          e.pose(g.p, { op: 1 });
          e.a(g.p, { y: g.y, giro: g.giro }, { ms: 240, curva: 'salida' });
        }
      });
      await e.volar(golosa, { x: 0, y: 0, giro: 300 }, { ms: 360, alto: 30, curva: 'linear' });
      // la mastica con gusto
      e.a(golosa, { esc: 0, op: 0 }, { ms: 90 }).then(() => golosa.remove());
      a.ojos(1, 0);
      a.mira(0, 0, 0);
      a.cara('feliz');
      e.suena('soltar', { tono: 0.9 });
      await Promise.all(lluvia);
      for (let i = 0; i < 2; i++) {
        await cuerpo(e, 1.07, 0.93, 0, 140, 'vaiven');
        await cuerpo(e, 1, 1, 0, 140, 'vaiven');
      }
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      a.cara('cerrado');
      await cuerpo(e, 0.95, 1.08, -9, 180, 'entrada');
      cuerpo(e, 1.1, 0.92, 6, 90, 'entrada');
      a.cara(null);
      const b = a.ancla('boca');
      e.suena('soplido', { tono: 1.4 });
      e.palabra(EP.datos.labo.finales.fuego.coda, { tam: 34, ms: 460 });
      e.aro(b[0] + 14 * e.u, b[1]);
      e.brinca(e.frasco, 8, 6, 400);
      await e.espera(320);
      await cuerpo(e, 1, 1, 0, 300, 'gelatina');
      await e.espera(420);
    },

    vinetas: [
      (e) => {
        mazorca(e);
        const roja = e.actor.capa('rojo'), r = recorte(e);
        roja.style.clipPath = `inset(${(r.arriba + r.abajo) / 2 - 8}% -20% -20% -20%)`;
        e.actor.cara('cerrado');
        vapor(e);
        e.dice(0, { tam: 44 });
      },
      (e) => {
        mazorca(e);
        e.actor.pinta('rojo');
        e.pose(e.actor.cuerpo, { escX: 1.14, escY: 0.9, giro: 6 });
        const f = llama(e);
        e.pose(f.el, { giro: f.giro });
        e.pose(e.frasco, { giro: 16 });
        e.dice(2, { tam: 66 });
      },
      (e) => {
        const n = CUANTAS(e);
        for (let i = 1; i < n; i++) palomita(e, ...caida(e, i));
        for (const g of enLaCabeza(e)) e.pose(g.p, { x: g.x, y: g.y, giro: g.giro });
        e.actor.cara('feliz');
        e.dice(4, { tam: 46 });
      }
    ]
  });
})();
