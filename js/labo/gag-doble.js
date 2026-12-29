// Gag "gemela": sale una copia, "Yo soy yo!", y mas, una torre que se cae, una que llega tarde y otra vez una sola.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  const COLORES = ['turquesa', 'rosa', 'amarillo'];
  const TORRE = { 3: [0.72, 0.62, 0.54], 4: [0.66, 0.58, 0.5, 0.44], 5: [0.62, 0.54, 0.47, 0.41, 0.36] };
  const CORRE = [0, 7, -6, 5, -3];
  const CHICA = 0.66, FILA = 0.4;

  const medidas = (e) => {
    const r = e.actor.reposo();
    return { pw: r.x1 - r.x0, ph: r.y1 - r.y0 };
  };

  // pone a una con su centro en x, los pies `sube` px por encima del suelo y a tamano k
  const sitio = (e, o, x, sube = 0) => ({ x: x - e.cx, y: -sube });
  function pon(e, o, x, k, sube = 0) {
    e.pose(o.sitio, sitio(e, o, x, sube));
    e.pose(o.cuerpo, { esc: k });
    e.pose(o.sombra, { x: x - e.cx, esc: k, op: sube ? 0 : 0.32 });
  }

  // una nueva, igual que ella (o de otro color), escondida donde esta ella
  function copia(e, color) {
    const o = e.nuevoActor(e.quien);
    if (color) o.pinta(color);
    return o;
  }

  // los dos sitios de la pareja
  const pareja = (e) => {
    const w = CHICA * medidas(e).pw;
    return [0.42 * e.W - 0.44 * w, 0.42 * e.W + 0.44 * w];
  };
  // los sitios de todas cuando salen: las dos primeras y las demas a los lados y por detras
  const corro = (e, n) => {
    const [i, d] = pareja(e), w = CHICA * medidas(e).pw, medio = e.W / 2;
    const lejos = Math.min(medio - w * 0.42, 0.36 * e.W);
    return [[i, 0], [d, 0], [medio - lejos, 46], [medio + lejos, 46], [medio - 0.04 * e.W, 76]].slice(0, n);
  };
  // para no tapar ojos: las dos de delante hablan a sus pies (una mas abajo que otra) y las de atras sobre su cabeza
  const dondeDice = (e, i, sube) => (i < 2 ? e.pie + 34 + 28 * i : e.pie - sube - CHICA * medidas(e).ph - 4);

  const torre = (e, n) => {
    const { ph } = medidas(e);
    let sube = 0;
    return TORRE[n].map((k, i) => {
      const p = { x: 0.42 * e.W + CORRE[i], sube, k };
      sube += 0.68 * ph * k;
      return p;
    });
  };
  const fila = (e, n) => {
    const w = FILA * medidas(e).pw;
    const paso = Math.min(0.82 * w, (0.8 * e.W - w) / (n - 1));
    return Array.from({ length: n }, (_, i) => ({ x: 0.42 * e.W + (i - (n - 1) / 2) * paso, sube: i % 2 ? 14 : 0, giro: (i % 2 ? 9 : -9) + (i % 3) * 3 }));
  };
  const sobreFila = (e) => e.pie - FILA * medidas(e).ph - 30;

  const nube = (e, x, y) => e.humo(x, y, { n: 3, tam: 60, abre: 56, sube: 18, ms: 640 });

  L.gag('doble', {
    async actuar(e) {
      const a = e.actor, u = e.u, n = e.segun(3, 4, 5);
      const { pw, ph } = medidas(e);
      const [xi, xd] = pareja(e);
      // algo se mueve
      a.cara('medio');
      await a.vibra(3 * u, 280);
      a.cara(null);
      // PLOP: otra
      const b = copia(e);
      e.medio.insertBefore(b.sombra, a.sombra);
      e.suena('pop', { tono: 1.1 });
      e.dice(0, { tam: 40, ms: 460 });
      e.humo(e.cx, e.pie - ph * 0.45, { n: 5, tam: 36, abre: pw * 0.55, sube: 20, ms: 520 });
      for (const [o, x] of [[a, xi], [b, xd]]) {
        e.a(o.sitio, sitio(e, o, x), { ms: 360, curva: 'gelatina' });
        e.a(o.sombra, { x: x - e.cx, esc: CHICA }, { ms: 360, curva: 'gelatina' });
      }
      e.a(a.cuerpo, { esc: CHICA }, { ms: 360, curva: 'gelatina' });
      await e.a(b.cuerpo, { esc: CHICA }, { ms: 360, curva: 'gelatina' });
      // se miran, nos miran, parpadean a la vez
      a.mira(1, 0, 110);
      await b.mira(-1, 0, 110);
      await e.espera(150);
      a.mira(0, 0, 110);
      await b.mira(0, 0, 110);
      await Promise.all([a.parpadea(1), b.parpadea(1)]);
      // "Y tu quien eres?"
      e.suena('coger');
      a.mira(1, 0, 140);
      e.dice(1, { de: a, tam: 32, en: [xi, e.pie - ph - 10], ms: 1700 });
      await a.salta(8 * u, { ms: 180 });
      await e.espera(520);
      // "Yo soy yo!"
      b.mira(-1, 0, 140);
      e.suena('coger', { tono: 1.3 });
      e.dice(2, { de: b, tam: 32, en: [xd, e.pie - CHICA * ph - 8], ms: 640, junto: true, giro: 6 });
      await b.salta(10 * u, { ms: 180 });
      await e.espera(240);
      e.callar();
      a.mira(0, 0, 100);
      b.mira(0, 0, 100);
      // salen mas
      const todas = [a, b];
      const sitios = corro(e, n);
      for (let i = 2; i < n; i++) {
        const o = copia(e, COLORES[i - 2]);
        todas.push(o);
        // las de atras, detras de las dos primeras
        e.medio.insertBefore(o.sombra, a.sombra);
        e.medio.insertBefore(o.sitio, a.sombra);
        const de = i % 2 ? xd : xi;
        pon(e, o, de, 0.2);
        const [x, sube] = sitios[i];
        e.suena('pop', { tono: [1.2, 1.35, 1.5][i - 2] });
        e.a(o.sitio, sitio(e, o, x, sube), { ms: 320, curva: 'gelatina' });
        e.a(o.sombra, { x: x - e.cx, y: -sube, esc: CHICA }, { ms: 320, curva: 'gelatina' });
        e.a(o.cuerpo, { esc: CHICA }, { ms: 320, curva: 'gelatina' });
        await e.espera(130);
      }
      // cada una lo dice, en escalera
      const paso = n > 4 ? 80 : 100;
      for (let i = 0; i < n; i++) {
        const [x] = sitios[i];
        e.dice(2, { de: todas[i], tam: 22, en: [x, dondeDice(e, i, sitios[i][1])], ms: 620, junto: i > 0, giro: i % 2 ? 7 : -7, desde: 0.5 });
        todas[i].salta(10 * u, { ms: 160 });
        e.suena('coger', { tono: 1 + 0.12 * i, volumen: 0.6 });
        await e.espera(paso);
      }
      await e.espera(360);
      e.callar();
      // se suben unas encima de otras
      const t = torre(e, n);
      // las de arriba se pintan delante
      for (const o of todas) e.medio.append(o.sitio);
      const saltos = todas.map(async (o, i) => {
        await e.espera(i * 100);
        e.suena('coger', { tono: 1.2 + 0.1 * i });
        const p = t[i];
        e.a(o.cuerpo, { esc: p.k }, { ms: 260, curva: 'vaiven' });
        e.a(o.sombra, { x: p.x - e.cx, y: 0, esc: i ? 0.2 : p.k, op: i ? 0 : 0.32 }, { ms: 260 });
        await e.volar(o.sitio, sitio(e, o, p.x, p.sube), { ms: 260, alto: 36, curva: 'vaiven' });
        await e.fotogramas(o.vuelo, [{ y: 3, en: 0.5 }, { y: 0, en: 1 }], { ms: 90 });
      });
      await Promise.all(saltos);
      // se tambalea
      a.cara(null);
      for (const o of todas) o.ojos(1.3, 120);
      e.suena('silbido', { tono: 0.7 });
      const vaiven = todas.map((o, i) => {
        const p = t[i], x = p.x - e.cx;
        const q = (g) => ({ x: x + Math.sin(g * Math.PI / 180) * p.sube, giro: g });
        return e.fotogramas(o.sitio, [
          { x: q(4).x, en: 0.2 }, { x: q(-4).x, en: 0.48 }, { x: q(7).x, en: 0.76 }, { x: q(-7).x, en: 1 }
        ], { ms: 480 });
      });
      todas.forEach((o) => e.fotogramas(o.vuelo, [{ giro: 4, en: 0.2 }, { giro: -4, en: 0.48 }, { giro: 7, en: 0.76 }, { giro: -7, en: 1 }], { ms: 480 }));
      await Promise.all(vaiven);
      // y se viene abajo, todas a la vez
      const f = fila(e, n);
      for (const o of todas) o.cara('cerrado');
      await Promise.all(todas.map((o, i) => {
        e.a(o.vuelo, { giro: f[i].giro * 2 }, { ms: 220, curva: 'salida' });
        e.a(o.cuerpo, { esc: FILA }, { ms: 220, curva: 'salida' });
        return e.a(o.sitio, sitio(e, o, f[i].x, f[i].sube), { ms: 220, curva: 'salida' });
      }));
      for (const t0 of [0, 70, 140]) e.espera(t0).then(() => e.suena('golpe', { tono: 1 + t0 / 500 }));
      e.tiembla(8, 280);
      e.brinca(e.mesa, 10, 4, 400);
      e.brinca(e.frasco, 22, 14, 500);
      for (let i = 0; i < 3; i++) nube(e, 0.42 * e.W + (i - 1) * 0.24 * e.W, e.pie - 30);
      // detras del polvo, en fila, cada una torcida
      todas.forEach((o, i) => {
        e.pose(o.vuelo, { giro: f[i].giro });
        o.ojos(1, 0);
        o.mira(0, 0, 0);
        e.pose(o.sombra, { x: f[i].x - e.cx, y: -f[i].sube, esc: FILA, op: 0.32 });
      });
      await e.espera(160);
      for (const o of todas) o.cara(null);
      await e.espera(150);
      // "Estamos todos?"
      e.dice(3, { de: a, tam: 32, en: [0.42 * e.W, sobreFila(e)], ms: 700 });
      for (const o of todas) o.mira(-1, 0, 200);
      await e.espera(560);
      // una que llega tarde
      const meta = Math.max(FILA * pw / 2 + 4, f[0].x - 0.6 * FILA * pw);
      const tarde = e.nuevoActor(e.quien, { capa: e.delante });
      tarde.pinta('verde');
      const lado = -0.3 * pw;
      pon(e, tarde, lado, 0.3);
      e.dice(4, { de: tarde, tam: 26, en: [60, sobreFila(e)], ms: 480 });
      for (let i = 0; i < 4; i++) e.espera(i * 100).then(() => e.suena('toque', { tono: 1.6 }));
      e.a(tarde.sombra, { x: meta - e.cx }, { ms: 420, curva: 'pluma' });
      e.fotogramas(tarde.vuelo, [{ y: -12, giro: 12, en: 0.25 }, { y: 0, giro: 6, en: 0.5 }, { y: -12, giro: 12, en: 0.75 }, { y: 0, giro: 0, en: 1 }], { ms: 420 });
      await e.a(tarde.sitio, sitio(e, tarde, meta), { ms: 420, curva: 'pluma' });
      // la toca, y todas se meten en una
      const juntas = [...todas.slice(1), tarde];
      juntas.forEach((o, i) => e.espera(i * 50).then(async () => {
        e.suena('coger', { tono: 1.8 - 0.1 * i, volumen: 0.5 });
        e.a(o.sombra, { x: 0, y: 0, op: 0 }, { ms: 240, curva: 'salida' });
        e.a(o.cuerpo, { esc: 0.25 }, { ms: 240, curva: 'salida' });
        e.a(o.vuelo, { giro: 0 }, { ms: 240 });
        await e.volar(o.sitio, { x: 0, y: -ph * 0.2 }, { ms: 240, alto: 44, curva: 'salida' });
        o.fuera();
      }));
      e.a(a.sombra, { x: 0, y: 0, esc: 1 }, { ms: 300 });
      e.a(a.vuelo, { giro: 0 }, { ms: 240 });
      e.a(a.cuerpo, { esc: 0.7 }, { ms: 260 });
      await e.a(a.sitio, { x: 0, y: 0 }, { ms: 260, curva: 'vaiven' });
      await e.espera(juntas.length * 30);
      a.mira(0, 0, 0);
      // PLOP: otra vez una sola
      e.suena('pop', { tono: 0.6 });
      e.pose(a.cuerpo, { esc: 1, escX: 0.7, escY: 0.7 });
      await e.a(a.cuerpo, { escX: 1.25, escY: 0.8 }, { ms: 90, curva: 'entrada' });
      e.dice(5, { tam: 72, desde: 0.5, ms: 460 });
      e.estrellas(e.cx, e.pie - ph - 6, { n: 5 });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 260, curva: 'gelatina' });
      a.cara('feliz');
      await e.espera(120);
      a.cara(null);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, { pw, ph } = medidas(e);
      const o = copia(e);
      e.medio.insertBefore(o.sombra, a.sombra);
      e.medio.insertBefore(o.sitio, a.sombra);
      pon(e, o, e.cx, 0.5);
      e.pose(o.sombra, { op: 0 });
      const x = Math.max(0.25 * pw + 6, e.cx - 0.56 * pw);
      e.suena('pop', { tono: 1.4 });
      e.a(o.sombra, { x: x - e.cx, op: 0.32 }, { ms: 260 });
      await e.a(o.sitio, sitio(e, o, x, ph * 0.06), { ms: 260, curva: 'gelatina' });
      o.mira(1, 0, 100);
      a.mira(-1, 0, 100);
      const palabra = e.palabra(EP.datos.labo.finales.doble.coda, { de: o, tam: 28, en: [x, e.pie - ph * 0.62], ms: 340 });
      await e.espera(320);
      a.mira(0, 0, 100);
      e.a(o.sombra, { x: 0, op: 0 }, { ms: 200 });
      await e.a(o.sitio, sitio(e, o, e.cx), { ms: 200, curva: 'salida' });
      o.fuera();
      await palabra;
    },

    vinetas: [
      (e) => {
        const a = e.actor, { ph } = medidas(e), [xi, xd] = pareja(e);
        const b = copia(e);
        pon(e, a, xi, CHICA);
        pon(e, b, xd, CHICA);
        a.mira(1, 0, 0);
        b.mira(-1, 0, 0);
        e.dice(1, { tam: 32, en: [xi, e.pie - ph - 10] });
        e.dice(2, { tam: 32, en: [xd, e.pie - CHICA * ph - 8], junto: true, giro: 6 });
      },
      (e) => {
        const n = e.segun(3, 4, 5), t = torre(e, n);
        t.forEach((p, i) => {
          const o = i === 0 ? e.actor : copia(e, i > 1 ? COLORES[i - 2] : null);
          pon(e, o, p.x, p.k, p.sube);
          if (!i) e.pose(o.sombra, { x: p.x - e.cx, esc: p.k, op: 0.32 });
          o.ojos(1.3, 0);
          e.pose(o.vuelo, { giro: 5 });
          e.pose(o.sitio, { x: p.x - e.cx + 0.09 * p.sube });
          e.medio.append(o.sitio);
        });
      },
      (e) => {
        const n = e.segun(3, 4, 5);
        fila(e, n).forEach((p, i) => {
          const o = i === 0 ? e.actor : copia(e, i > 1 ? COLORES[i - 2] : null);
          pon(e, o, p.x, FILA, p.sube);
          e.pose(o.sombra, { x: p.x - e.cx, y: -p.sube, esc: FILA, op: 0.32 });
          e.pose(o.vuelo, { giro: p.giro });
        });
        e.dice(3, { tam: 32, en: [0.42 * e.W, sobreFila(e)] });
      },
      (e) => {
        const { ph } = medidas(e);
        e.actor.cara('feliz');
        e.estrellas(e.cx, e.pie - ph - 6, { n: 5 });
        e.dice(5, { tam: 72 });
      }
    ]
  });
})();
