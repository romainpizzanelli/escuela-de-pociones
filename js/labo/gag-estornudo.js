// Gag "achis": A... Aaa... AAAA... nada. Sonrie. Y el estornudo la saca del escenario; el matraz se ha resfriado.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  // al inclinarse, una figura ancha se levanta un poco para no hundir una esquina en el suelo
  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => {
    // y al echarse hacia atras se corre a la derecha: la cabeza no sale del escenario
    const r = e.actor.reposo(), s = Math.sin(giro * Math.PI / 180);
    e.a(e.actor.sitio, { x: Math.max(0, -s) * e.tam * 0.42, y: -Math.abs(s) * (r.x1 - r.x0) * 0.3 }, { ms, curva });
    return e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });
  };
  const fuera = (e) => e.cx + 0.85 * e.tam;

  // el golpe: ojos cerrados, coge aire, revienta. Devuelve cuando ya no se la ve.
  async function achis(e) {
    const a = e.actor, boca = a.ancla('boca');
    a.cara('cerrado');
    await cuerpo(e, 0.9, 1.12, -10, 70, 'linear');
    e.suena('achis');
    e.dice(4, { tam: e.segun(70, 84, 84), desde: 0.6, giro: -8, ms: e.segun(1100, 1100, 620) });
    e.humo(boca[0], boca[1], { n: e.segun(6, 8, 9), tam: 48, abre: 110, sube: 24, ms: 700 });
    e.tiembla(e.segun(5, 9, 13), 420);
    if (e.nivel > 1) e.brinca(e.mesa, 26, 8);
    e.brinca(e.frasco, e.segun(20, 46, 60), e.segun(10, 24, 34), 820);
    await cuerpo(e, 1.25, 0.8, 14, 90, 'entrada');
    a.hilo(false, 0);
    e.a(a.sombra, { x: -fuera(e), op: 0 }, { ms: 260, curva: 'linear' });
    await e.a(a.sitio, { x: -fuera(e) }, { ms: 260, curva: 'linear' });
  }

  async function matrazResfriado(e) {
    await e.a(e.frasco, { escX: 0.92, escY: 1.14 }, { ms: 320, curva: 'vaiven' });
    e.suena('achis', { tono: 1.7, volumen: 0.6 });
    e.dice(5, { tam: 30, en: 'mesa', ms: 900, giro: 8 });
    e.humo(e.mx, e.pie - 150, { n: 4, tam: 22, abre: 40, sube: 20, ms: 560 });
    e.fotogramas(e.frasco, [{ y: -24, escX: 1.12, escY: 0.86, en: 0.3, curva: 'salida' }, { y: 0, escX: 1.16, escY: 0.84, en: 0.55 }, { y: 0, escX: 0.97, escY: 1.04, en: 0.8 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 460 });
  }

  L.gag('estornudo', {
    async actuar(e) {
      const a = e.actor;
      // tres veces, cada una mas grande
      const amago = async (i, tam, k, giro, tono) => {
        e.suena('soplido', { tono, volumen: 0.6 });
        e.dice(i, { tam, ms: 2000 });
        await cuerpo(e, 1 + 0.05 * k, 1 + 0.06 * k, -giro, 340, 'entrada');
        await e.espera(140);
        await cuerpo(e, 1 + 0.025 * k, 1 + 0.03 * k, -giro / 2, 160, 'vaiven');
      };
      a.cara('medio');
      await amago(0, 34, 1, 7, 0.7);
      await amago(1, 44, 2, 14, 0.8);
      a.cara('cerrado');
      e.suena('inflar');
      e.dice(2, { tam: 58, ms: 2000 });
      await cuerpo(e, 1.12, 1.2, -24, 420, 'entrada');
      // aguanta, y al final ya no puede mas: le tiembla todo
      await e.espera(260);
      await a.vibra(1.6 * e.u, 260);
      a.cara(null);
      await cuerpo(e, 1, 1, 0, 420, 'vaiven');
      e.dice(3, { tam: 34, desde: 1, giro: 0, ms: 1100 });
      a.cara('feliz');
      await e.espera(900);
      await achis(e);
      // el escenario vacio
      if (e.nivel > 2) {
        await e.espera(320);
        const alto = (e.pie - e.techo) * 0.42;
        e.pose(a.sitio, { x: e.W - e.cx + 0.7 * e.tam, y: -alto });
        e.pose(a.cuerpo, { escX: 1.2, escY: 0.84, giro: -30 });
        e.suena('silbido', { tono: 1.6 });
        e.a(a.sitio, { x: -fuera(e) }, { ms: 240, curva: 'linear' });
        await e.espera(100);
        e.humo(e.W * 0.55, e.pie - alto - e.tam * 0.4, { n: 6, tam: 30, abre: 50, sube: 10 });
        await e.espera(260);
      } else await e.espera(560);
      // vuelve patinando sobre los talones
      a.cara(null);
      a.mira(0, 0, 0);
      e.pose(a.sitio, { x: e.W - e.cx + 0.7 * e.tam, y: -10 * e.u });
      e.pose(a.sombra, { x: e.W - e.cx + 0.7 * e.tam, op: 0.32 });
      e.pose(a.cuerpo, { escX: 1, escY: 1, giro: 16 });
      e.suena('viento', { tono: 1.3 });
      e.a(a.sombra, { x: 0 }, { ms: 900, curva: 'pluma' });
      const polvo = e.espera(330).then(() => { const p = a.visto(); e.humo(Math.min(e.W - 24, p.x1 - 10), e.pie - 10, { n: 6, tam: 30, abre: 46, sube: 14, ms: 560 }); });
      await e.a(a.sitio, { x: 0, y: -10 * e.u }, { ms: 900, curva: 'pluma' });
      e.a(a.sitio, { y: 0 }, { ms: 260, curva: 'vaiven' });
      await polvo;
      await e.fotogramas(a.cuerpo, [{ giro: -7, en: 0.34 }, { giro: 2, en: 0.68 }, { giro: 0, en: 1 }], { ms: 420 });
      e.pose(a.cuerpo, { giro: 0 });
      // nos mira
      await e.espera(140);
      await a.parpadea(1);
      // mira el matraz: se ha resfriado el
      a.mira(1, -0.2);
      await matrazResfriado(e);
      await e.espera(440);
      a.mira(0, 0);
      e.dice(6, { tam: 40, en: 'pies', ms: 1200 });
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, boca = a.ancla('boca');
      a.cara('cerrado');
      await cuerpo(e, 0.94, 1.08, -12, 220, 'entrada');
      await cuerpo(e, 1.16, 0.86, 9, 90, 'entrada');
      e.suena('achis', { tono: 1.2 });
      e.palabra(EP.datos.labo.finales.estornudo.coda, { tam: 44, ms: 400 });
      e.humo(boca[0], boca[1], { n: 4, tam: 24, abre: 60, sube: 16, ms: 480 });
      e.brinca(e.frasco, 16, 12, 480);
      await e.espera(200);
      a.cara(null);
      await cuerpo(e, 1, 1, 0, 420, 'gelatina');
      await e.espera(60);
    },

    vinetas: [
      (e) => {
        e.actor.cara('medio');
        e.pose(e.actor.cuerpo, { escX: 1.1, escY: 1.12, giro: -14 });
        e.dice(1, { tam: 44 });
      },
      (e) => {
        e.actor.cara('feliz');
        e.dice(3, { tam: 34, giro: 0 });
      },
      (e) => {
        const a = e.actor, boca = a.ancla('boca');
        a.cara('cerrado');
        e.humo(boca[0], boca[1], { n: 8, tam: 34, abre: 90, sube: 20 });
        e.pose(a.cuerpo, { escX: 1.2, escY: 0.85, giro: 14 });
        e.pose(e.mesa, { giro: 8 });
        e.pose(e.frasco, { y: -40, giro: 24 });
        e.dice(4, { tam: 80 });
      },
      (e) => { e.dice(6, { tam: 40, en: 'pies' }); e.actor.cara('feliz'); }
    ]
  });
})();
