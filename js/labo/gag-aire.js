// Gag "globo": se hincha, sube hasta el techo, se da dos coscorrones, pierde el aire y sale disparada como un globo suelto.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  // medidas de la figura en reposo
  const talle = (e) => { const r = e.actor.reposo(); return { w: r.x1 - r.x0, h: r.y1 - r.y0 }; };
  // cuerpo a esa anchura y altura, aunque la figura este redibujada mas grande
  const forma = (e, k, x, y, ms, curva = 'suave') => e.a(e.actor.cuerpo, { escX: x / k, escY: y / k }, { ms, curva });
  // cuanto hay que correrse para que, asi de gorda, no se salga por los lados
  const centrada = (e, ancho) => Math.max(ancho / 2 + 4, Math.min(e.W - ancho / 2 - 4, e.cx)) - e.cx;
  const polvo = (e, y, n = 3) => { const v = e.actor.visto(); for (const x of [v.x0 + 10, v.x1 - 10]) e.humo(x, y, { n, tam: 16, abre: 30, sube: 4, ms: 420 }); };
  const medioX = (e) => { const v = e.actor.visto(); return (v.x0 + v.x1) / 2; };

  L.gag('aire', {
    async actuar(e) {
      const a = e.actor, u = e.u, { w, h } = talle(e);
      // cosquillas
      a.mira(0, 1);
      await a.vibra(3 * u, 400);
      a.mira(0, 0);
      // se hincha a bombazos
      const bombas = e.segun([[1.14, 1.06], [1.3, 1.12]], [[1.14, 1.06], [1.3, 1.12], [1.7, 1.2]], [[1.14, 1.06], [1.3, 1.12], [1.5, 1.2], [1.72, 1.34]]);
      const ms = bombas.length > 3 ? 230 : 300;
      let X = 1, Y = 1;
      for (let i = 0; i < bombas.length; i++) {
        [X, Y] = bombas[i];
        e.suena('inflar', { tono: [1, 1.2, 1.45, 1.7][i] });
        e.a(a.sitio, { x: centrada(e, w * X) }, { ms, curva: 'gelatina' });
        e.a(a.sombra, { x: centrada(e, w * X), esc: X }, { ms, curva: 'gelatina' });
        if (i === bombas.length - 1) a.ojos(1.08, ms);
        await forma(e, 1, X, Y, ms, 'gelatina');
        polvo(e, e.pie - 4, 2);
        await e.espera(bombas.length > 3 ? 70 : 90);
      }
      const k = X > 1.35 ? X : 1;
      if (k > 1) {
        a.talla(k);
        e.pose(a.cuerpo, { escY: Y / k });
      }
      // sube, sube, sube
      const techo = -(e.pie - h * Y - e.techo - 2);
      e.suena('silbido', { tono: 0.6 });
      a.mira(0, -1, 300);
      a.ojos(1.15, 300);
      e.a(a.sombra, { esc: 0.45, op: 0.14 }, { ms: 1000, curva: 'vaiven' });
      e.a(e.frasco, { giro: 14 }, { ms: 700, espera: 200, curva: 'vaiven' });
      e.fotogramas(a.vuelo, [{ giro: 6, en: 0.3 }, { giro: -6, en: 0.65 }, { giro: 3, en: 0.88 }, { giro: 0, en: 1 }], { ms: 1100 });
      await e.a(a.sitio, { y: techo }, { ms: 1000, curva: 'vaiven' });
      // coscorron: se aplasta contra el techo, no contra los pies
      const choque = async (fx, fy, t, curva) => {
        e.a(a.sitio, { y: techo - h * (Y - fy * Y) }, { ms: t, curva });
        await forma(e, k, fx * X, fy * Y, t, curva);
      };
      const debajo = () => [medioX(e), a.visto().y1 + 72];
      e.suena('golpe', { tono: 1.6 });
      e.tiembla(3, 220);
      e.humo(medioX(e) - w * 0.3, e.techo + 6, { n: 3, tam: 18, abre: 34, sube: -14 });
      e.humo(medioX(e) + w * 0.3, e.techo + 6, { n: 3, tam: 18, abre: 34, sube: -14 });
      a.cara('cerrado');
      await choque(1.08, 0.85, 80, 'entrada');
      e.dice(0, { tam: 40, en: debajo(), ms: 1400 });
      a.cara(null);
      await choque(0.97, 1.03, 130, 'vaiven');
      await choque(1, 1, 170, 'suave');
      // silencio: mira abajo y parpadea
      a.mira(0, 1, 200);
      await e.espera(200);
      await a.parpadea(1);
      await e.espera(100);
      // dos coscorrones mas pequenos
      const sitioTecho = [medioX(e), a.visto().y1 + 64];
      for (let i = 0; i < 2; i++) {
        e.suena('golpe', { tono: 1.8 });
        e.humo(medioX(e), e.techo + 4, { n: 2, tam: 13, abre: 26, sube: -10, ms: 360 });
        if (!i) e.dice(1, { tam: 34, en: sitioTecho, ms: 900 });
        await choque(1.04, 0.92, 70, 'entrada');
        await choque(1, 1, 90, 'suave');
      }
      // pierde el aire
      e.dice(2, { tam: 30, en: sitioTecho, ms: 640 });
      e.suena('soplido', { tono: 0.9 });
      a.mira(0, 0);
      a.ojos(1.3, 200);
      a.vibra(2 * u, 380);
      await forma(e, k, 1.42, 1.16, 380, 'vaiven');
      // y sale disparada
      if (k !== 1) {
        a.talla(1);
        e.pose(a.cuerpo, { escX: 1.42, escY: 1.16 });
      }
      e.dice(3, { tam: 66, en: [e.W / 2, e.pie + 58], ms: e.segun(900, 1000, 1000) });
      e.suena('pedorreta');
      a.cara('feliz');
      const tramos = e.segun(3, 5, 6), dura = tramos > 5 ? 175 : 210;
      const alturas = [0.3, 0.75, 0.1, 0.45, 0.62, 0.2];
      let V = EP.anim.leer(a.vuelo).giro;
      let x = EP.anim.leer(a.sitio).x;
      for (let i = 0; i < tramos; i++) {
        const s = 1.42 - (1.42 - 1.05) * (i + 1) / tramos;
        const R = Math.max(w, h) * s * 0.56;
        const fin = i === tramos - 1;
        const derecha = i % 2 === 0;
        const nx = fin ? -e.cx - R - 30 : (derecha ? e.W - R - 2 : R + 2) - e.cx;
        const cy = e.techo + R + alturas[i] * Math.max(0, e.pie - e.techo - 2 * R);
        const ny = cy - (e.pie - h / 2 * s);
        V += 90 + ((i * 47) % 90);
        const p = a.visto();
        e.humo((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, { n: 2, tam: 24, abre: 24, sube: 14, ms: 520 });
        e.a(a.cuerpo, { escX: s, escY: s * 0.97 }, { ms: dura, curva: 'vaiven' });
        e.a(a.vuelo, { giro: V }, { ms: dura, curva: 'linear' });
        e.a(a.sombra, { x: fin ? nx : x + (nx - x) * 0.8, esc: 0.5, op: 0.14 }, { ms: dura, curva: 'vaiven' });
        e.a(e.frasco, { giro: nx > e.mx - e.cx - 40 ? 12 : -12 }, { ms: dura, espera: 60, curva: 'vaiven' });
        await e.a(a.sitio, { x: nx, y: ny }, { ms: dura, curva: 'vaiven' });
        x = nx;
      }
      e.pose(a.sombra, { op: 0 });
      e.a(e.frasco, { giro: 0 }, { ms: 300, curva: 'vaiven' });
      // el escenario vacio
      await e.espera(320);
      // cae dando volteretas
      a.cara(null);
      a.ojos(1, 0);
      a.mira(0, 0, 0);
      e.pose(a.cuerpo, { escX: 1, escY: 1 });
      e.pose(a.sitio, { x: e.W - e.cx + 0.4 * w, y: -(e.pie - e.techo - h * 0.4) });
      e.pose(a.vuelo, { giro: 360 });
      e.pose(a.sombra, { x: 0, esc: 0.3, op: 0.05 });
      e.suena('caida', { tono: 1.4 });
      e.a(a.sombra, { esc: 1, op: 0.32 }, { ms: 520, curva: 'salida' });
      e.a(a.vuelo, { giro: 0 }, { ms: 520, curva: 'linear' });
      await e.volar(a.sitio, { x: 0, y: 0 }, { ms: 520, alto: 40, curva: 'salida' });
      // aterriza
      e.suena('golpe');
      const pies = a.ancla('pies');
      e.humo(pies[0], pies[1] - 8, { n: 8, tam: 34, abre: e.tam * 0.6, sube: 8, ms: 620 });
      e.tiembla(e.segun(4, 6, 9), 300);
      e.brinca(e.mesa, 14, 4, 500);
      e.brinca(e.frasco, 26, 10, 600);
      a.cara('cerrado');
      await e.a(a.cuerpo, { escX: 1.34, escY: 0.62 }, { ms: 80, curva: 'entrada' });
      await e.a(a.cuerpo, { escX: 0.9, escY: 1.12 }, { ms: 160, curva: 'vaiven' });
      a.cara(null);
      await e.a(a.cuerpo, { escX: 1.06, escY: 0.95 }, { ms: 140, curva: 'vaiven' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 180, curva: 'suave' });
      await a.parpadea(1);
      await e.espera(200);
      // le quedaba un poquito
      e.dice(4, { tam: 28, en: 'pies', ms: 900 });
      e.suena('pedorreta', { tono: 2, volumen: 0.4 });
      const p = a.ancla('pies');
      e.humo(p[0] - e.tam * 0.25, p[1] - 8, { n: 3, tam: 14, abre: 24, sube: 6, ms: 420 });
      await a.salta(14 * u, { ms: 160 });
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, alto = 30 * e.u;
      e.suena('inflar', { tono: 1.3 });
      await e.a(a.cuerpo, { escX: 1.12, escY: 1.06 }, { ms: 200, curva: 'gelatina' });
      e.sombra({ esc: 0.75, op: 0.2, ms: 300 });
      await e.a(a.sitio, { y: -alto }, { ms: 280, curva: 'vaiven' });
      a.mira(0, 1, 100);
      e.palabra(EP.datos.labo.finales.aire.coda, { tam: 34, ms: 420 });
      await e.espera(260);
      a.mira(0, 0, 100);
      e.sombra({ ms: 180 });
      await e.a(a.sitio, { y: 0 }, { ms: 180, curva: 'salida' });
      e.suena('golpe', { tono: 2, volumen: 0.5 });
      await e.a(a.cuerpo, { escX: 1.08, escY: 0.9 }, { ms: 70, curva: 'entrada' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 140, curva: 'suave' });
    },

    vinetas: [
      (e) => {
        const { w } = talle(e);
        e.actor.ojos(1.08, 0);
        e.pose(e.actor.sitio, { x: centrada(e, w * 1.5) });
        e.pose(e.actor.cuerpo, { escX: 1.5, escY: 1.2 });
      },
      (e) => {
        const a = e.actor, { w, h } = talle(e);
        a.ojos(1.15, 0);
        e.pose(a.sitio, { x: centrada(e, w * 1.4), y: -(e.pie - h * 1.2 - e.techo - 2) });
        e.pose(a.cuerpo, { escX: 1.4, escY: 1.2 });
        e.pose(a.sombra, { esc: 0.45, op: 0.14 });
        e.dice(0, { tam: 40, en: [medioX(e), a.visto().y1 + 52] });
      },
      (e) => {
        const a = e.actor, { h } = talle(e);
        e.pose(a.sitio, { x: e.W / 2 - e.cx, y: -(e.pie - e.techo) * 0.35 });
        e.pose(a.vuelo, { giro: 180 });
        e.pose(a.sombra, { esc: 0.5, op: 0.14 });
        const y = e.pie - h / 2 - (e.pie - e.techo) * 0.35;
        for (const dx of [-0.34, 0.34]) e.humo(e.W / 2 + dx * e.W, y + dx * 90, { n: 2, tam: 26, abre: 30, sube: 6 });
        e.dice(3, { tam: 60, en: [e.W / 2, e.pie + 58] });
      },
      (e) => {
        e.actor.cara('feliz');
        e.pose(e.actor.cuerpo, { escX: 1.2, escY: 0.8 });
        e.dice(4, { tam: 28, en: 'pies' });
      }
    ]
  });
})();
