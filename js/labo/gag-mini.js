// Gag "pulga": encoge hasta ser un punto, una lupa la encuentra, una hormiga de su talla, y vuelve con ella en la cabeza.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const talle = (e) => { const r = e.actor.reposo(); return { w: r.x1 - r.x0, h: r.y1 - r.y0 }; };
  const encogida = (e, k, ms, curva = 'gelatina') => {
    e.sombra({ esc: k, ms });
    return e.a(e.actor.cuerpo, { escX: k, escY: k }, { ms, curva });
  };
  // la segunda palabra, baja: a la altura de lo que va quedando
  const abajo = (e) => [e.cx, e.pie - 0.3 * talle(e).h - 8];

  // la amiga violeta con ojos si ya esta dibujada
  const bicho = () => (EP.arte.dibujos.hormiga_labo ? 'hormiga_labo' : 'hormiga');
  // hecha un punto: un redondel violeta con borde oscuro detras (las palidas no se ven sin el) y rayitas que la senalan
  function punto(e) {
    const { w, h } = talle(e), rx = 0.04 * w + 5, ry = 0.04 * h + 5, R = 46, y = e.pie - 0.04 * h;
    const rayas = [-165, -130, -90, -50, -15].map((g) => {
      const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180);
      return `M${(R + 25 * c).toFixed(1)} ${(R + 25 * s).toFixed(1)}L${(R + 41 * c).toFixed(1)} ${(R + 41 * s).toFixed(1)}`;
    }).join('');
    const p = el('div', { class: 'tea-pieza', style: { left: e.cx - R, top: y - R, width: 2 * R, height: 2 * R } },
      el('svg', { width: 2 * R, height: 2 * R, viewBox: `0 0 ${2 * R} ${2 * R}`, html:
        `<ellipse cx="${R}" cy="${R}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#8E68CF" stroke="#0A070C" stroke-width="3"/><path d="${rayas}" fill="none" stroke="#0A070C" stroke-width="4" stroke-linecap="round"/>` }));
    e.medio.insertBefore(p, e.actor.sombra);
    return p;
  }
  // saluda: se balancea sobre los pies
  const saluda = (e, cosa, esc, ms = 560) => e.fotogramas(cosa, [-16, 14, -12, 0].map((giro, i) => ({ giro, esc, en: (i + 1) / 4 })), { ms });

  // ------------------------------------------------------------ la lupa: un cristal redondo y dentro, ella en grande
  function lupa(e) {
    const d = Math.round(Math.min(190, 0.46 * e.W)), x = e.cx, y = e.pie - 0.2 * d;
    const caja = el('div', { class: 'tea-pieza', style: { left: x - d / 2, top: y - d / 2, width: d, height: d } });
    const mango = `M${0.86 * d} ${0.86 * d}L${1.28 * d} ${1.28 * d}`;
    caja.append(el('svg', { width: d, height: d, viewBox: `0 0 ${d} ${d}`, html:
      `<path d="${mango}" stroke="#0A070C" stroke-width="22" stroke-linecap="round" fill="none"/><path d="${mango}" stroke="#B79BE0" stroke-width="13" stroke-linecap="round" fill="none"/>` }));
    const cristal = el('div', { style: { position: 'absolute', left: 0, top: 0, width: d, height: d, borderRadius: '50%', overflow: 'hidden', background: '#EFE7F7' } });
    const aro = el('div', { style: { position: 'absolute', left: 0, top: 0, width: d, height: d } },
      el('svg', { width: d, height: d, viewBox: `0 0 ${d} ${d}`, html:
        `<circle cx="${d / 2}" cy="${d / 2}" r="${d / 2 - 3}" fill="none" stroke="#0A070C" stroke-width="6"/><path d="M${0.14 * d} ${0.42 * d}A${0.38 * d} ${0.38 * d} 0 0 1 ${0.4 * d} ${0.13 * d}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>` }));
    caja.append(cristal);
    e.delante.append(caja);
    // ella, con el lado mayor a medio cristal
    const c = EP.datos.labo.anclas[e.quien].caja;
    const tam = 0.5 * d * 200 / Math.max(c[2] - c[0], c[3] - c[1]);
    const ella = e.nuevoActor(e.quien, { tam: Math.round(tam), x: 0.31 * d, y: 0.8 * d, capa: cristal, sombra: false });
    ella.vivo(false);
    // la hormiga, tan grande como ella
    const th = Math.round(0.38 * d);
    const hormiga = el('div', { class: 'tea-pieza', style: { left: 0.69 * d - th / 2, top: 0.79 * d - th * 0.93, width: th, height: th, transformOrigin: '50% 90%' } },
      EP.ui.dibujo(bicho(), { tam: th }));
    cristal.append(hormiga);
    caja.append(aro);
    return { caja, cristal, ella, hormiga, d, x, y };
  }

  function enLaCabeza(e) {
    const n = e.segun(1, 2, 3);
    const an = EP.datos.labo.anclas[e.quien], sube = e.quien === 'caracol' ? an.ojos[1] - 12 - an.copa[1] : 0;
    return Array.from({ length: n }, (_, i) => {
      // la del medio (o la unica) grande, para que se le vea la cara
      const grande = n === 1 || (n === 3 && i === 1), esc = grande ? 3.4 : n === 2 ? 3 : 2.1;
      return {
        p: e.recuerda(e.actor.pon(bicho(), { esc })), esc,
        x: (i - (n - 1) / 2) * (n === 2 ? 60 : 54), y: sube + (n === 3 && i === 1 ? -6 : 0)
      };
    });
  }

  L.gag('mini', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      const bichos = enLaCabeza(e);
      for (const h of bichos) e.pose(h.p, { x: h.x, y: -200, op: 0, esc: h.esc });
      await a.vibra(2 * u, 260);
      // cuatro sacudidas, cada vez mas pequena
      const tonos = [1, 1.3, 1.7, 2.2];
      a.ojos(1.2, 160);
      for (const [i, k] of [0.7, 0.45, 0.2, 0.08].entries()) {
        e.suena('pop', { tono: tonos[i] });
        if (i === 0) e.dice(0, { tam: 30, ms: 560 });
        if (i === 2) e.dice(1, { tam: 22, en: abajo(e), ms: 560 });
        if (i === 1) e.a(e.frasco, { giro: -7 }, { ms: 200, curva: 'vaiven' });
        await encogida(e, k, 200);
        await e.espera(90);
      }
      // un punto. El matraz se asoma
      const marca = punto(e);
      await e.a(e.frasco, { giro: -16, x: -6 }, { ms: 260, curva: 'vaiven' });
      await e.espera(220);
      // el punto protesta a saltitos
      e.dice(2, { tam: 26, en: 'pies', ms: 900 });
      for (let i = 0; i < 2; i++) {
        e.suena('coger', { tono: 1.9 });
        await e.fotogramas(a.vuelo, [{ y: -14 - 4 * u, en: 0.5, curva: 'salida' }, { y: 0, en: 1 }], { ms: 300 });
      }
      await e.espera(460);
      // la lupa
      const l = lupa(e), lejos = e.W - l.x + l.d;
      e.pose(l.caja, { x: lejos, giro: 14 });
      e.pose(l.hormiga, { x: l.d });
      e.suena('corcho', { tono: 0.8 });
      e.a(e.frasco, { giro: 0, x: 0 }, { ms: 300 });
      await e.a(l.caja, { x: 0, giro: 0 }, { ms: 420, curva: 'pluma' });
      // ahi esta: saluda
      marca.remove();
      const { ella, hormiga, d } = l;
      ella.cara('feliz');
      for (const giro of [-11, 11, 0]) await e.a(ella.cuerpo, { giro }, { ms: 100, curva: 'vaiven' });
      // y llega alguien
      ella.cara(null);
      ella.mira(1, 0, 120);
      ella.ojos(1.2, 160);
      for (let i = 0; i < 2; i++) e.espera(100 + i * 180).then(() => e.suena('toque', { tono: 2, volumen: 0.45 }));
      e.fotogramas(hormiga, [1, 2, 3, 4].map((i) => ({ x: d * (1 - i / 4), y: i % 2 ? -5 : 0, giro: i === 4 ? 0 : i % 2 ? -9 : 9, en: i / 4, curva: 'linear' })), { ms: 440 });
      await e.espera(100);
      e.dice(3, { tam: 42, en: [l.x, l.y - d / 2 - 8], ms: 2000 });
      await e.espera(340);
      // se encuentran
      ella.cara('feliz');
      await saluda(e, hormiga, 1);
      await e.espera(140);
      // saltan los dos a la vez
      for (let i = 0; i < 2; i++) {
        e.suena('coger', { tono: 1.5 + 0.2 * i });
        e.fotogramas(hormiga, [{ y: -0.11 * d, giro: 8, en: 0.5, curva: 'salida' }, { y: 0, giro: -8, en: 1 }], { ms: 300 });
        await e.fotogramas(ella.vuelo, [{ y: -0.11 * d, en: 0.5, curva: 'salida' }, { y: 0, en: 1 }], { ms: 300 });
      }
      await e.espera(680);
      // la lupa se va
      ella.cara(null);
      await e.a(l.caja, { x: lejos, giro: 16 }, { ms: 240, curva: 'salida' });
      ella.fuera();
      l.caja.remove();
      // PLOP
      e.suena('pop', { tono: 0.7 });
      e.suena('golpe', { tono: 1.4 });
      e.dice(4, { tam: 72, ms: 460 });
      const p = a.ancla('pies');
      e.humo(p[0], p[1] - 8, { n: 6, tam: 34, abre: e.tam * 0.55, sube: 14, ms: 560 });
      e.espera(60).then(() => e.brinca(e.mesa, 12, 4, 480));
      e.espera(120).then(() => e.brinca(e.frasco, 16, -10, 520));
      e.sombra({ esc: 1, ms: 200 });
      await e.a(a.cuerpo, { escX: 1.18, escY: 1.3 }, { ms: 160, curva: 'entrada' });
      a.ojos(1, 0);
      a.mira(0, 0, 0);
      await e.a(a.cuerpo, { escX: 1.06, escY: 0.94 }, { ms: 100, curva: 'vaiven' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 120, curva: 'gelatina' });
      // con su amiga en la cabeza
      for (const h of bichos) {
        e.pose(h.p, { op: 1 });
        e.a(h.p, { y: h.y }, { ms: 200, curva: 'salida' });
      }
      await e.espera(200);
      e.suena('toque', { tono: 1.6 });
      a.ojos(1.15, 80);
      await a.mira(0, -1, 100);
      await e.espera(140);
      a.mira(0, 0, 80);
      await a.ojos(1, 80);
      for (const h of bichos) saluda(e, h.p, h.esc);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      e.suena('pop', { tono: 1.7 });
      e.palabra(EP.datos.labo.finales.mini.coda, { tam: 30, en: 'pies', ms: 520 });
      await encogida(e, 0.6, 200);
      await a.parpadea(1);
      e.suena('pop');
      await encogida(e, 1, 240);
      await e.espera(100);
    },

    vinetas: [
      (e) => {
        e.actor.ojos(1.2, 0);
        e.pose(e.actor.cuerpo, { escX: 0.45, escY: 0.45 });
        e.pose(e.actor.sombra, { esc: 0.45 });
        e.dice(1, { tam: 26, en: 'pies' });
      },
      (e) => {
        e.pose(e.actor.cuerpo, { escX: 0.08, escY: 0.08 });
        e.pose(e.actor.sombra, { esc: 0.08 });
        e.pose(e.frasco, { giro: -16 });
        punto(e);
        e.dice(2, { tam: 26, en: 'pies' });
      },
      (e) => {
        e.pose(e.actor.cuerpo, { escX: 0.08, escY: 0.08 });
        e.pose(e.actor.sombra, { esc: 0.08 });
        const l = lupa(e);
        l.ella.cara('feliz');
        e.dice(3, { tam: 42, en: [l.x, l.y - l.d / 2 - 8] });
      },
      (e) => {
        for (const h of enLaCabeza(e)) e.pose(h.p, { x: h.x, y: h.y, esc: h.esc });
        e.actor.cara('feliz');
        e.dice(4, { tam: 72 });
      }
    ]
  });
})();
