// Gag "muuu": muge, canta como un gallo, dice cuac; entra un pato a contestar y se cambian las voces.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  // al inclinarse, una figura ancha se levanta un poco para no hundir una esquina en el suelo
  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => {
    const r = e.actor.reposo();
    e.a(e.actor.sitio, { y: -Math.abs(Math.sin(giro * Math.PI / 180)) * (r.x1 - r.x0) * 0.3 }, { ms, curva });
    return e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });
  };

  // un grito: se estira de golpe, aguanta y se recoge (640 ms en total)
  async function grito(e, escX, escY, giro) {
    await cuerpo(e, escX, escY, giro, 90, 'entrada');
    await e.actor.vibra(1.4 * e.u, 340);
    await cuerpo(e, 1, 1, 0, 210, 'suave');
  }

  // el pato, mirando a la derecha; x = su centro, pies = donde pisa
  function pato(e, x, pies, tam) {
    const p = e.cosa('pato', { tam, x, y: pies - tam * 0.44, capa: 'delante', color: 'amarillo', eje: '50% 92%' });
    // el dibujo mira a la izquierda: se le da la vuelta por dentro, para que el paso no tenga que saberlo
    p.firstElementChild.style.transform = 'scaleX(-1)';
    return p;
  }

  // entra andando: cinco pasos balanceandose
  async function anda(e, p, desde, hasta, pasos, paso, sonar) {
    for (let i = 1; i <= pasos; i++) {
      const lado = i % 2 ? 1 : -1;
      const x = desde + (hasta - desde) * i / pasos;
      if (sonar) e.espera(paso - 30).then(() => e.suena('toque', { tono: 0.6, volumen: 0.35 }));
      await e.fotogramas(p, [{ x: x - (hasta - desde) / pasos / 2, y: -7, giro: 8 * lado, en: 0.5, curva: 'salida' }, { x, y: 0, giro: i === pasos ? 0 : 3 * lado, en: 1, curva: 'salida' }], { ms: paso });
    }
  }

  const bota = (e, p, alto, ms) => {
    const q = EP.anim.leer(p);
    return e.fotogramas(p, [{ x: q.x, y: -alto, escX: 0.92, escY: 1.1, en: 0.4, curva: 'salida' }, { x: q.x, y: 0, escX: 1.14, escY: 0.86, en: 0.8 }, { x: q.x, y: 0, escX: 1, escY: 1, en: 1 }], { ms });
  };

  const sitios = (e) => {
    const x = Math.max(47, 0.13 * e.W);
    return { x, pies: e.pie + 14, voz: e.pie + 64, aparte: 0.08 * e.W, pollo: e.cx + 0.08 * e.W };
  };

  L.gag('voz', {
    async actuar(e) {
      const a = e.actor, u = e.u, S = sitios(e);
      // carraspea y coge aire
      e.suena('soltar', { tono: 0.6 });
      await cuerpo(e, 1.05, 0.96, 0, 120);
      await cuerpo(e, 1, 1, 0, 120);
      await cuerpo(e, 0.95, 1.08, -5, 200, 'entrada');
      // MUUU
      e.suena('mu');
      e.dice(0, { tam: 72, ms: 620 });
      e.tiembla(3, 300);
      await grito(e, 1.12, 0.92, 5);
      // quien ha sido?
      a.ojos(1.35, 120);
      await a.mira(-1, 0, 180);
      await a.mira(1, 0, 180);
      await a.mira(-1, 0, 180);
      await a.mira(0, 0, 160);
      // KIKIRIKI
      a.ojos(1.15, 90);
      e.suena('gallo');
      e.dice(1, { tam: 58, ms: 620 });
      e.espera(60).then(() => e.brinca(e.frasco, 18, 10, 460));
      await grito(e, 0.92, 1.16, -6);
      // boca cerrada
      a.ojos(1, 120);
      a.cara('medio');
      await cuerpo(e, 1.04, 0.96, 0, 120);
      await e.espera(300);
      // prueba otra vez, muy bajito
      a.cara(null);
      await cuerpo(e, 0.98, 1.03, 0, 180);
      e.suena('cuac', { tono: 1.2, volumen: 0.4 });
      e.dice(2, { tam: 24, en: 'boca', ms: 560, desde: 0.8, giro: 0 });
      await cuerpo(e, 1, 1, 0, 100);
      await e.espera(100);
      // mira a la izquierda, se aparta, y entra un pato
      a.mira(-1, 0.6, 180);
      const sombraMueve = (x, ms) => e.a(a.sombra, { x }, { ms, curva: 'vaiven' });
      sombraMueve(S.aparte, 300);
      e.a(a.sitio, { x: S.aparte }, { ms: 300, curva: 'vaiven' });
      e.suena('cuac', { tono: 0.9 });
      e.espera(200).then(() => e.suena('cuac', { tono: 0.9 }));
      e.dice(3, { tam: 38, en: [0.3 * e.W, S.voz], ms: 560 });
      const desde = -50;
      const p = pato(e, S.x, S.pies, 78);
      e.pose(p, { x: desde - S.x });
      // los de la fila: patitos detras
      const crias = [];
      for (let i = 1; i < e.nivel; i++) {
        const meta = S.pollo - 24 + (e.nivel > 2 ? (i - 1) * 46 : 24);
        const c = pato(e, meta, e.pie + 26, 36);
        e.pose(c, { x: desde - meta - i * 56 });
        crias.push({ el: c, meta, i });
      }
      crias.forEach((c) => anda(e, c.el, desde - c.meta - c.i * 56, 0, 6, 140 + 8 * c.i, false));
      await anda(e, p, desde - S.x, 0, 5, 140, true);
      // cuac?
      e.suena('cuac', { tono: 0.85 });
      e.dice(4, { tam: 32, en: [S.x + 36, S.voz], ms: 460 });
      await bota(e, p, 8, 220);
      await e.espera(140);
      // le contesta, meneandose tres veces
      a.mira(-1, 0.6, 100);
      e.dice(5, { tam: 34, ms: 660 });
      for (let i = 0; i < 3; i++) {
        e.suena('cuac', { tono: 1.2 + 0.05 * i });
        await cuerpo(e, 1.07, 0.92, -4, 100, 'entrada');
        await cuerpo(e, 0.97, 1.04, -2, 120, 'vaiven');
      }
      cuerpo(e, 1, 1, 0, 150);
      // el pato dice que si
      await e.fotogramas(p, [{ giro: 14, escY: 0.9, en: 0.5 }, { giro: 0, escY: 1, en: 1 }], { ms: 170 });
      // le vuelve su voz
      a.mira(0, 0, 100);
      a.cara('feliz');
      e.suena('campanita', { tono: 0.9 });
      e.dice(6, { tam: 34, ms: 520 });
      await a.salta(8 * u, { ms: 220 });
      await e.espera(80);
      // y el pato habla
      e.suena('campanita', { tono: 0.7 });
      e.dice(7, { tam: 36, en: [S.x + 50, S.voz], ms: 1060 });
      a.cara(null);
      await bota(e, p, 6, 260);
      await e.espera(270);
      // SILENCIO: se quedan los dos parados
      a.mira(-1, 0.6, 140);
      await e.espera(340);
      a.mira(0, 0, 140);
      a.ojos(1.4, 160);
      await e.espera(380);
      // vuelve a su sitio antes de la alegria (los saltos de los monstruos tambien mueven la sombra)
      a.ojos(1, 120);
      sombraMueve(0, 200);
      await e.a(a.sitio, { x: 0 }, { ms: 200, curva: 'vaiven' });
      // la alegria: el pato salta con ella y se va por la izquierda
      const alegria = a.alegria();
      await e.espera(100);
      for (let i = 0; i < 2; i++) {
        crias.forEach((c) => bota(e, c.el, 14, 280));
        await bota(e, p, 24, 360);
      }
      p.firstElementChild.style.transform = '';
      e.fotogramas(p, [{ x: -S.x * 0.3, y: -10, giro: -9, en: 0.25 }, { x: -S.x * 0.65, y: 0, giro: 8, en: 0.5 }, { x: -S.x - 20, y: -10, giro: -8, en: 0.75 }, { x: -S.x - 70, y: 0, giro: 0, en: 1 }], { ms: 520 }).then(() => p.remove());
      crias.forEach((c) => {
        c.el.firstElementChild.style.transform = '';
        e.a(c.el, { x: -c.meta - 40 }, { ms: 480 + 20 * c.i, curva: 'salida' }).then(() => c.el.remove());
      });
      await alegria;
    },

    async coda(e) {
      const a = e.actor;
      e.suena('mu', { tono: 1.2 });
      const palabra = e.palabra(EP.datos.labo.finales.voz.coda, { tam: 44, en: 'boca', ms: 620 });
      await cuerpo(e, 1.08, 0.95, 0, 140, 'entrada');
      await a.vibra(1.2 * e.u, 300);
      cuerpo(e, 1, 1, 0, 180);
      a.ojos(1.3, 120);
      await e.espera(280);
      await a.ojos(1, 120);
      await palabra;
    },

    vinetas: [
      (e) => {
        e.pose(e.actor.cuerpo, { escX: 1.12, escY: 0.92, giro: 5 });
        e.dice(0, { tam: 72 });
      },
      (e) => {
        e.actor.ojos(1.3, 0);
        e.pose(e.actor.cuerpo, { escX: 0.92, escY: 1.16, giro: -6 });
        e.dice(1, { tam: 58 });
      },
      (e) => {
        const a = e.actor, S = sitios(e);
        e.pose(a.sitio, { x: S.aparte });
        e.pose(a.sombra, { x: S.aparte });
        a.mira(-1, 0.6, 0);
        pato(e, S.x, S.pies, 78);
        for (let i = 1; i < e.nivel; i++) pato(e, S.pollo - 24 + (e.nivel > 2 ? (i - 1) * 46 : 24), e.pie + 26, 36);
        e.dice(4, { tam: 32, en: [S.x + 36, S.voz] });
      },
      (e) => {
        const a = e.actor, S = sitios(e);
        e.pose(a.sitio, { x: S.aparte });
        e.pose(a.sombra, { x: S.aparte });
        a.ojos(1.4, 0);
        pato(e, S.x, S.pies, 78);
        e.dice(6, { tam: 34 });
        e.dice(7, { tam: 36, en: [S.x + 50, S.voz], junto: true });
      }
    ]
  });
})();
