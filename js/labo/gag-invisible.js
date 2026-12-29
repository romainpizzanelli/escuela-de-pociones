// Gag "nadie": solo quedan los ojos, que aparecen aqui y alla; un gorro y una bufanda bailan solos; la harina la delata.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};

  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => {
    const r = e.actor.reposo();
    e.a(e.actor.sitio, { y: -Math.abs(Math.sin(giro * Math.PI / 180)) * (r.x1 - r.x0) * 0.3 }, { ms, curva });
    return e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });
  };

  // donde va sitio para que los ojos queden en ese punto, siempre enteros dentro del escenario
  function hasta(e, x, y) {
    const a = e.actor, an = EP.datos.labo.anclas[a.quien];
    const q = a.ancla('ojos'), s = EP.anim.leer(a.sitio);
    const ox = q[0] - s.x, oy = q[1] - s.y;
    const medio = (an.ojos[2] + 24) * a.u, alto = 30 * a.u;
    const px = Math.max(medio + 6, Math.min(e.W - medio - 6, x));
    const py = Math.max(e.techo + alto + 8, Math.min(e.H - e.b - alto, y));
    return { x: px - ox, y: py - oy };
  }

  const lugares = (e) => [
    [0.2 * e.W, 0.6 * e.H], [0.66 * e.W, e.techo + 60], [e.mx, e.pie - 190], [0.3 * e.W, e.techo + 90]
  ].slice(0, e.segun(2, 3, 4));

  // las huellas vuelven de la derecha hacia el centro
  function huella(e, i) {
    const x = e.W - 34 - i * (e.W - 34 - e.cx) / 6;
    const p = e.cosa('huella', { tam: 34, x, y: e.pie + (i % 2 ? 2 : -10) - 8, capa: 'medio' });
    e.medio.insertBefore(p, e.actor.sombra);
    // el dibujo anda hacia arriba: se gira para que vaya hacia la izquierda
    p.firstElementChild.style.transform = 'rotate(-115deg)';
    return p;
  }

  const saco = (e, x, y) => e.cosa('harina', { tam: 70, x, y, capa: 'medio', eje: '50% 100%' });

  const gorro = (e) => e.actor.pon('sombrero_bruja');
  const bufanda = (e) => e.actor.pon('bufanda', { color: 'rojo' });

  L.gag('invisible', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // se desvanece: los ojos se quedan (una copia encima que solo tiene ojos)
      const ojos = e.nuevoActor(e.quien, { sombra: false });
      ojos.soloOjos(true);
      await e.calma(async () => {
        e.suena('brillo', { tono: 0.8 });
        await e.a(a.sitio, { op: 0.3 }, { ms: 330, curva: 'vaiven' });
        e.suena('brillo', { tono: 0.9 });
        await e.a(a.sitio, { op: 0.9 }, { ms: 330, curva: 'vaiven' });
        e.suena('brillo', { tono: 1.1 });
        const b = a.ancla('barriga');
        e.dice(0, { tam: 40, ms: 620 });
        e.humo(b[0], b[1], { n: 6, tam: 46, abre: e.tam * 0.34, sube: 34, ms: 620 });
        e.sombra({ op: 0, ms: 330 });
        await e.a(a.sitio, { op: 0 }, { ms: 330, curva: 'vaiven' });
      });
      a.soloOjos(true);
      e.pose(a.sitio, { op: 1 });
      ojos.fuera();
      await a.parpadea(1);
      // donde esta mi cuerpo?
      e.dice(1, { tam: 32, ms: 720 });
      a.ojos(1.15, 120);
      await a.mira(-1, 0, 120);
      await e.espera(120);
      await a.mira(1, 0, 120);
      await e.espera(120);
      await a.mira(0, 1, 120);
      await e.espera(160);
      a.mira(0, 0, 80);
      a.ojos(1, 80);
      // aqui y alla
      const sitios = lugares(e);
      const ritmo = e.segun(620, 460, 350);
      for (let i = 0; i < sitios.length; i++) {
        a.cara('cerrado');
        await e.espera(100);
        const d = hasta(e, sitios[i][0], sitios[i][1]);
        e.pose(a.sitio, d);
        a.cara(null);
        a.ojos(1.3, 0);
        a.ojos(1, 220);
        e.suena('toque', { tono: [1.2, 1.4, 1.6, 1.8][i] });
        const q = a.ancla('ojos');
        e.dice(2, { tam: 26, en: [q[0], Math.max(e.techo + 44, q[1] - 26 * u)], ms: ritmo - 130, giro: i % 2 ? 6 : -6 });
        if (sitios[i][0] > e.W * 0.6 && sitios[i][1] > e.techo + 100) { a.mira(0, 1, 160); e.brinca(e.frasco, 10, -8, 360); }
        await e.espera(ritmo - 100);
        a.mira(0, 0, 0);
      }
      // nada de nada
      a.cara('cerrado');
      await e.espera(100);
      e.pose(a.sitio, { op: 0, x: 0, y: 0 });
      a.cara(null);
      await e.espera(160);
      e.dice(3, { tam: 28, en: [e.cx, e.pie + 60], ms: 700 });
      const huellas = [];
      for (let i = 0; i < 7; i++) {
        huellas.push(huella(e, i));
        e.suena('toque', { tono: 0.7, volumen: 0.6 });
        await e.espera(110);
      }
      await e.espera(160);
      // los ojos, en el centro
      a.cara('cerrado');
      e.pose(a.sitio, { op: 1 });
      await e.espera(70);
      a.cara(null);
      huellas.forEach((h, i) => e.a(h, { op: 0 }, { ms: 240, espera: i * 40 }).then(() => h.remove()));
      // el gorro y la bufanda llegan volando y se ponen solos
      const g = gorro(e), b = bufanda(e);
      e.pose(g, { x: 270, y: -30, giro: 200 });
      e.pose(b, { x: 270, y: 20, giro: -160 });
      a.mira(1, -0.3, 120);
      e.a(g, { x: 0, y: 0, giro: 0 }, { ms: 380, curva: 'entrada' }).then(() => e.suena('pop', { tono: 1.3 }));
      await e.espera(90);
      await e.a(b, { x: 0, y: 0, giro: 0 }, { ms: 380, curva: 'entrada' });
      e.suena('pop', { tono: 1.5 });
      a.mira(0, 0, 120);
      a.cara('feliz');
      // bailan solos
      e.suena('maraca');
      for (let i = 0; i < 4; i++) {
        if (i === 2) e.suena('maraca');
        await cuerpo(e, 1, 1, i % 2 ? -9 : 9, 190, 'vaiven');
      }
      await cuerpo(e, 1, 1, 0, 100, 'vaiven');
      a.cara(null);
      // POF: un saco de harina
      const arriba = a.ancla('copa')[1] - 30 * u;
      const s = saco(e, e.cx, arriba);
      e.pose(s, { y: e.techo - arriba - 40, giro: -12 });
      await e.a(s, { y: 0, giro: 6 }, { ms: 220, curva: 'salida' });
      e.dice(4, { tam: 56, en: 'pies', ms: 620 });
      e.suena('golpe', { tono: 1.3 });
      e.suena('soplido', { tono: 0.7 });
      // blanco del todo, en una postura muy tonta
      a.soloOjos(false);
      a.pinta('harina');
      e.sombra({ op: 0.32, ms: 0 });
      const c = a.visto(), cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
      e.humo(cx, cy, { n: 9, tam: 60, abre: e.tam * 0.6, sube: 26, ms: 700 });
      e.tiembla(6, 260);
      e.brinca(e.frasco, 16, 10, 460);
      a.ojos(1.3, 60);
      cuerpo(e, 1.12, 0.94, -14, 90, 'entrada');
      // el saco resbala por detras
      e.medio.insertBefore(s, a.sombra);
      e.fotogramas(s, [{ x: -e.tam * 0.25, y: -26, giro: -50, en: 0.3, curva: 'salida' }, { x: -e.tam * 0.5, y: e.pie - arriba - 30, giro: -100, en: 0.8 }, { x: -e.tam * 0.55, y: e.pie - arriba - 20, giro: -95, op: 0, en: 1 }], { ms: 760 }).then(() => s.remove());
      // SILENCIO
      await e.espera(720);
      // se sacude
      e.suena('maraca', { tono: 0.8 });
      const temblor = a.vibra(7 * u, 460);
      e.a(a.cuerpo, { escX: 1, escY: 1, giro: 0 }, { ms: 200, curva: 'gelatina' });
      e.a(a.sitio, { y: 0 }, { ms: 200 });
      a.cara('cerrado');
      a.ojos(1, 100);
      await e.espera(230);
      a.pinta(null);
      e.humo(cx, cy, { n: 6, tam: 34, abre: e.tam * 0.62, sube: 16, ms: 440 });
      await temblor;
      a.cara(null);
      e.recuerda(g);
      e.recuerda(b);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      await e.calma(async () => {
        e.suena('brillo', { tono: 0.9 });
        await e.a(a.sitio, { op: 0.15 }, { ms: 220, curva: 'vaiven' });
        const palabra = e.palabra(EP.datos.labo.finales.invisible.coda, { tam: 32, ms: 340 });
        await e.espera(250);
        e.suena('pop', { tono: 1.4 });
        await e.a(a.sitio, { op: 1 }, { ms: 300, curva: 'vaiven' });
        await palabra;
      });
    },

    vinetas: [
      (e) => {
        e.actor.soloOjos(true);
        e.pose(e.actor.sombra, { op: 0 });
        e.dice(0, { tam: 40 });
      },
      (e) => {
        const a = e.actor;
        a.soloOjos(true);
        e.pose(e.actor.sombra, { op: 0 });
        for (let i = 0; i < 5; i++) huella(e, i);
        e.pose(a.sitio, hasta(e, e.mx, e.pie - 190));
        a.mira(0, 1, 0);
        const q = a.ancla('ojos');
        e.dice(2, { tam: 28, en: [q[0], Math.max(e.techo + 44, q[1] - 26 * e.u)] });
      },
      (e) => {
        const a = e.actor;
        a.soloOjos(true);
        e.pose(e.actor.sombra, { op: 0 });
        gorro(e);
        bufanda(e);
        e.pose(a.cuerpo, { giro: 9 });
      },
      (e) => {
        const a = e.actor;
        gorro(e);
        bufanda(e);
        a.pinta('harina');
        a.ojos(1.3, 0);
        e.pose(a.cuerpo, { escX: 1.12, escY: 0.94, giro: -14 });
        const c = a.visto();
        e.humo((c.x0 + c.x1) / 2, c.y1 - 20, { n: 7, tam: 50, abre: e.tam * 0.55, sube: 6 });
        e.dice(4, { tam: 56, en: 'pies' });
      }
    ]
  });
})();
