// Gag "pum": tiembla cada vez mas, "Puf.", alivio, EXPLOSION, hollin, dos ojos que parpadean y un aro de humo.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const cuerpo = (e, escX, escY, ms, curva = 'suave') => e.a(e.actor.cuerpo, { escX, escY }, { ms, curva });

  // estrella de explosion: la de fuera con puntas desiguales y la roja dentro
  function estrella(e, ancho, x, y, donde) {
    const pico = (n, r0, r1) => {
      let d = '';
      for (let i = 0; i < n; i++) {
        const a = i / n * 2 * Math.PI - Math.PI / 2, r = i % 2 ? r0 : r1(i);
        d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
      }
      return d + 'Z';
    };
    const tinta = (grosor) => `stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round"`;
    const s = el('div', { class: 'tea-pieza', style: { left: x - ancho / 2, top: y - ancho / 2, width: ancho, height: ancho } },
      el('svg', { width: ancho, height: ancho, viewBox: '-100 -100 200 200', html: `<path d="${pico(28, 58, (i) => 84 + (i * 7) % 17)}" fill="#F4B92E" ${tinta(4 * 200 / ancho)}/><path d="${pico(24, 34, () => 54)}" fill="#E2483D" ${tinta(3 * 200 / ancho)}/>` }));
    donde.append(s);
    return s;
  }

  const centro = (e) => { const v = e.actor.visto(); return [(v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2]; };

  L.gag('pum', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // tres temblores, cada uno peor
      a.cara('medio');
      e.suena('tambor', { tono: 0.8 });
      e.dice(0, { tam: 30, ms: 2000 });
      await a.vibra(2 * u, 460);
      cuerpo(e, 1.12, 1.08, 400, 'gelatina');
      e.dice(1, { tam: 40, ms: 2000 });
      e.suena('tambor', { tono: 0.9 });
      e.espera(200).then(() => e.suena('tambor', { tono: 0.9 }));
      e.brinca(e.frasco, 4, 3, 500);
      await a.vibra(4 * u, 520);
      cuerpo(e, 1.26, 1.16, 500, 'gelatina');
      e.dice(2, { tam: 50, ms: 2400 });
      for (const t of [0, 190, 380]) e.espera(t).then(() => e.suena('tambor', { tono: 1 }));
      e.tiembla(3, 640);
      e.brinca(e.frasco, 9, 7, 640);
      await a.vibra(7 * u, 640);
      // se para en seco
      a.cara(null);
      await e.espera(640);
      // puf
      e.suena('pop', { tono: 0.6 });
      e.dice(3, { tam: 28, desde: 0.8, giro: 0, ms: 1250 });
      const copa = a.ancla('copa');
      e.humo(copa[0], copa[1], { n: 1, tam: 20, abre: 2, sube: 46, ms: 700 });
      await cuerpo(e, 1, 1, 420, 'vaiven');
      // sonrisa de alivio
      a.cara('feliz');
      await e.espera(820);
      // PUM
      const [x, y] = centro(e);
      const s = estrella(e, e.segun(1, 1.3, 1.6) * e.W, x, y, e.delante);
      e.pose(s, { esc: 0.2 });
      e.suena('pum');
      e.destello();
      e.tiembla(14, 640);
      e.brinca(e.mesa, 40, 12);
      e.brinca(e.frasco, 90, 40, 820);
      e.dice(4, { tam: 104, giro: -8, desde: 0.4, ms: 1150 });
      await e.a(s, { esc: 1.05, giro: 10 }, { ms: 190, curva: 'entrada' });
      // tapada del todo: ahora es de hollin
      a.cara(null);
      a.pinta('hollin');
      a.vibra(2, 200);
      e.humo(x, y + e.tam * 0.05, { n: 9, tam: e.segun(100, 120, 130), abre: 0.36 * e.W, sube: 24, ms: 1100, desde: 0.5 });
      e.a(s, { esc: 1.4, op: 0 }, { ms: 240, curva: 'salida' }).then(() => s.remove());
      // el humo se va
      await e.espera(1110);
      // una estatua de hollin que parpadea, y humea (en los oscuros es lo que mas se ve)
      const humea = a.ancla('copa');
      e.humo(humea[0], humea[1], { n: 3, tam: 20, abre: 40, sube: 44, color: '#8E7FA0', ms: 1500 });
      await e.calma(async () => {
        await a.parpadea(2);
      });
      await e.espera(500);
      // cof: un aro de humo
      const boca = a.ancla('boca');
      cuerpo(e, 1.05, 0.94, 120, 'entrada').then(() => cuerpo(e, 1, 1, 140, 'suave'));
      e.suena('soplido', { tono: 0.6 });
      e.dice(5, { tam: 30, en: 'boca', ms: 900 });
      e.aro(boca[0], boca[1] - 6 * u);
      if (e.nivel > 2) {
        await e.espera(400);
        const s2 = estrella(e, 60, e.mx, e.pie - 168, e.delante);
        e.suena('pop');
        e.pose(s2, { esc: 0.1 });
        e.brinca(e.frasco, 14, -10, 400);
        e.a(s2, { esc: 1 }, { ms: 200, curva: 'gelatina' }).then(() => e.espera(150)).then(() => e.a(s2, { esc: 1.3, op: 0 }, { ms: 200 })).then(() => s2.remove());
        await e.espera(680);
      } else await e.espera(1080);
      // se sacude como un perro mojado y recupera los colores
      e.suena('maraca');
      const temblor = a.vibra(9 * u, 620);
      e.fotogramas(a.vuelo, [{ giro: -9, en: 0.15 }, { giro: 9, en: 0.32 }, { giro: -8, en: 0.5 }, { giro: 6, en: 0.66 }, { giro: -3, en: 0.82 }, { giro: 0, en: 1 }], { ms: 620 });
      await e.espera(300);
      const [bx, by] = centro(e);
      e.humo(bx, by, { n: 8, tam: 26, abre: e.tam * 0.55, sube: 10, color: '#2A2230', ms: 520 });
      a.pinta(null);
      await temblor;
      e.pose(a.vuelo, { giro: 0 });
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, v = a.visto();
      const x = Math.min(e.W - 42, v.x1 + 6), y = v.y0 + e.tam * 0.2;
      const s = estrella(e, 70, x, y, e.delante);
      e.pose(s, { esc: 0.1 });
      e.suena('pop');
      e.palabra(EP.datos.labo.finales.pum.coda, { tam: 34, en: [x, y - 36], ms: 320 });
      e.a(s, { esc: 1, giro: 14 }, { ms: 180, curva: 'gelatina' }).then(() => e.espera(220)).then(() => e.a(s, { esc: 1.3, op: 0 }, { ms: 200, curva: 'salida' })).then(() => s.remove());
      await a.salta(12 * e.u, { ms: 200 });
      await a.parpadea(1);
    },

    vinetas: [
      (e) => {
        e.actor.cara('medio');
        e.pose(e.actor.cuerpo, { escX: 1.26, escY: 1.16 });
        e.dice(2, { tam: 50 });
      },
      (e) => {
        e.actor.cara('feliz');
        e.dice(3, { tam: 28, giro: 0 });
      },
      (e) => {
        const [x, y] = centro(e);
        const s = estrella(e, 1.1 * e.W, x, y, e.medio);
        e.medio.insertBefore(s, e.actor.sombra);
        e.dice(4, { tam: 80 });
      },
      (e) => {
        const a = e.actor;
        a.pinta('hollin');
        const boca = a.ancla('boca');
        e.aro(boca[0], boca[1] - 6 * e.u);
        e.dice(5, { tam: 30, en: 'boca' });
      }
    ]
  });
})();
