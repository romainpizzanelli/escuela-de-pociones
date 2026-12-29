// Gag "estiron": crece hasta que no cabe, se agacha a mirarla, encoge, y su sombra en la pared sigue siendo de gigante.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  const alto = (e) => { const r = e.actor.reposo(); return r.y1 - r.y0; };
  const grande = (e) => e.segun(2.5, 3, 3.4);
  // la palabra va encima de la cabeza que va a tener
  // si el techo la empujaria hasta los ojos que va a tener, va a los pies
  const sobreCabeza = (e, h, k) => {
    const an = EP.datos.labo.anclas[e.quien], ojos = e.pie - k * (an.caja[3] - an.ojos[1]) * e.u;
    return ojos - an.ojos[2] * e.u * k / 2 < e.techo + 74 ? [e.cx, e.pie + 46] : [e.cx, e.pie - k * h - 8];
  };

  // de talla en talla: crece el cuerpo y al llegar se dibuja otra vez a ese tamano
  async function talla(e, k, ms, curva = 'gelatina') {
    const a = e.actor, antes = a.tam / e.tam;
    e.sombra({ esc: k / antes, ms });
    await e.a(a.cuerpo, { escX: k / antes, escY: k / antes }, { ms, curva });
    a.talla(k);
    e.pose(a.sombra, { esc: 1 });
  }

  // cuanto hay que mover al gigante para que sus ojos queden en medio de la pantalla
  const agachada = (e) => {
    const p = e.actor.ancla('ojos');
    return { x: e.W / 2 - p[0], y: e.H * 0.42 - p[1] };
  };

  // su sombra en la pared: otro igual, plano, detras de todo, con los ojos cerrados no se sabe que es alguien
  function deLaPared(e) {
    // a la talla de siempre, aunque el visitante ya sea un gigante
    const c = EP.datos.labo.anclas[e.quien].caja, h = (c[3] - c[1]) * e.u, k = Math.min(2.3, (e.pie - e.techo - 10) / h);
    const s = e.nuevoActor(e.quien, { tam: Math.round(e.tam * k), capa: e.detras, sombra: false });
    s.vivo(false);
    s.pinta('sombra');
    s.cara('cerrado');
    e.detras.insertBefore(s.el, e.alfombra);
    return s;
  }

  L.gag('gigante', {
    async actuar(e) {
      const a = e.actor, u = e.u, h = alto(e), K = grande(e);
      await a.vibra(3 * u, 300);
      // tres estirones: cada vez mas
      const estiron = async (i, k, ms, cuerpo, tono, mesa, frasco, en) => {
        e.suena('estira', { tono });
        e.dice(i, { tam: cuerpo, en, ms: i === 2 ? 440 : 560 });
        e.espera(70).then(() => e.brinca(e.mesa, mesa, 3, 460));
        if (frasco) e.espera(130).then(() => e.brinca(e.frasco, frasco, 9, 500));
        await talla(e, k, ms);
      };
      await estiron(0, 1.35, 260, 36, 1, 6, 0, sobreCabeza(e, h, 1.35));
      await e.espera(220);
      a.ojos(1.1, 120);
      await estiron(1, 1.9, 280, 50, 0.85, 14, 16, sobreCabeza(e, h, 1.9));
      await e.espera(260);
      a.ojos(1, 120);
      e.tiembla(8, 400);
      await estiron(2, K, 380, 66, 0.7, 26, 30, [e.W / 2, e.H * 0.5]);
      // ya no cabe
      await e.a(e.frasco, { giro: 16 }, { ms: 220, curva: 'vaiven' });
      await e.calma(() => a.parpadea(1));
      // se agacha a mirarla: la cara llena la pantalla
      const d = agachada(e);
      e.suena('silbido', { tono: 0.5, volumen: 0.6 });
      a.mira(0, 0.4, 400);
      e.a(e.frasco, { giro: 0 }, { ms: 500 });
      e.sombra({ esc: 0.8, op: 0.2, ms: 520 });
      await e.a(a.sitio, { x: d.x, y: d.y }, { ms: 520, curva: 'vaiven' });
      a.mira(0, 0, 200);
      await e.calma(async () => {
        a.cara('cerrado');
        await e.espera(240);
        a.cara(null);
      });
      await e.espera(160);
      // sonrie
      a.cara('feliz');
      const boca = a.ancla('boca');
      e.dice(3, { tam: 34, en: [e.W / 2, Math.min(e.H - e.b - 60, boca[1] + 84)], papel: true, giro: -3, ms: 1300 });
      // y lo dice muy de cerca
      e.a(a.cuerpo, { escX: 1.03, escY: 1.03 }, { ms: 700, curva: 'vaiven' }).then(() => e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 700, curva: 'vaiven' }));
      await e.espera(1340);
      // se levanta: la sombra ya esta en la pared
      a.cara(null);
      e.sombra({ ms: 340 });
      // aparece mientras el la tapa: nadie la ve llegar
      const pared = deLaPared(e);
      e.pose(pared.el, { op: 0 });
      e.a(pared.el, { op: 1 }, { ms: 340, curva: 'salida' });
      await e.a(a.sitio, { x: 0, y: 0 }, { ms: 340, curva: 'vaiven' });
      // encoge a sacudidas
      for (const [k, tono] of [[2.2, 0.8], [1.5, 1], [1, 1.3]]) {
        e.suena('pop', { tono });
        const antes = a.tam / e.tam;
        e.sombra({ esc: k / antes, ms: 180 });
        await e.a(a.cuerpo, { escX: k / antes * 0.94, escY: k / antes * 1.08 }, { ms: 90, curva: 'entrada' });
        await e.a(a.cuerpo, { escX: k / antes, escY: k / antes }, { ms: 90, curva: 'vaiven' });
        a.talla(k);
        e.pose(a.sombra, { esc: 1 });
        await e.espera(60);
      }
      // su tamano de siempre... y la sombra no
      e.brinca(e.frasco, 8, -5, 360);
      await e.espera(400);
      // se nota mirada
      await a.mira(0, -1, 180);
      await e.espera(160);
      pared.cara(null);
      pared.ojos(1.2, 120);
      await pared.mira(0, 1, 260);
      await e.espera(160);
      // parpadea: en una sombra plana basta con que los ojos se apaguen (los parpados quedarian mal con ojos tan grandes)
      await e.calma(async () => {
        await pared.ojos(0, 0);
        await e.espera(130);
        await pared.ojos(1.2, 0);
        await e.espera(130);
      });
      // ejem
      await e.a(a.cuerpo, { escX: 1.05, escY: 0.95 }, { ms: 100, curva: 'vaiven' });
      e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 100, curva: 'vaiven' });
      e.dice(4, { tam: 34, en: 'pies', ms: 620 });
      pared.ojos(1.4, 80);
      await e.espera(100);
      // pillada: se mete corriendo en sus pies
      e.suena('pop', { tono: 1.7 });
      await e.a(pared.cuerpo, { escX: 0.4, escY: 0.1 }, { ms: 200, curva: 'salida' });
      pared.fuera();
      a.mira(0, 0.8, 100);
      await e.a(a.cuerpo, { escX: 1.08, escY: 0.93 }, { ms: 70, curva: 'entrada' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 130, curva: 'gelatina' });
      a.mira(0, 0, 0);
      a.ojos(1, 0);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      e.suena('estira', { tono: 1.3 });
      e.palabra(EP.datos.labo.finales.gigante.coda, { tam: 36, en: sobreCabeza(e, alto(e), 1.25), ms: 560 });
      await e.a(a.cuerpo, { escX: 1.25, escY: 1.25 }, { ms: 200, curva: 'gelatina' });
      e.brinca(e.frasco, 10, 6, 400);
      await e.espera(300);
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 200, curva: 'vaiven' });
      await e.espera(100);
    },

    vinetas: [
      (e) => {
        const h = alto(e);
        e.actor.talla(1.9);
        e.dice(1, { tam: 50, en: sobreCabeza(e, h, 1.9) });
      },
      (e) => {
        const a = e.actor;
        a.talla(grande(e));
        const d = agachada(e);
        e.pose(a.sitio, d);
        e.pose(a.sombra, { op: 0.2 });
        a.cara('feliz');
        const boca = a.ancla('boca');
        e.dice(3, { tam: 34, en: [e.W / 2, Math.min(e.H - e.b - 60, boca[1] + 84)], papel: true, giro: -3 });
      },
      (e) => {
        const pared = deLaPared(e);
        pared.cara(null);
        pared.mira(0, 1, 0);
        pared.ojos(1.2, 0);
        e.actor.mira(0, -1, 0);
        e.dice(4, { tam: 34, en: 'pies' });
      }
    ]
  });
})();
