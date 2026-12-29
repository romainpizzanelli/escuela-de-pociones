// Gag "eructo": glo, glo... un eructito, "Perdon!", silencio, y el eructo mas grande del mundo mueve los muebles.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  // al inclinarse, una figura ancha se levanta un poco para no hundir una esquina en el suelo
  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => {
    const r = e.actor.reposo();
    e.a(e.actor.sitio, { y: -Math.abs(Math.sin(giro * Math.PI / 180)) * (r.x1 - r.x0) * 0.3 }, { ms, curva });
    return e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });
  };

  function pieza(e, x, y, w, h, html, capa = e.delante) {
    const p = el('div', { class: 'tea-pieza', style: { left: x - w / 2, top: y - h / 2, width: w, height: h } },
      el('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html }));
    capa.append(p);
    return p;
  }

  const burbuja = (e, x, y, r) => pieza(e, x, y, 2 * r + 6, 2 * r + 6,
    `<circle cx="${r + 3}" cy="${r + 3}" r="${r}" fill="#B8F0D9" fill-opacity=".75" stroke="#0A070C" stroke-width="2.8"/>` +
    `<path d="M${r + 3 - 0.55 * r} ${r + 3 - 0.1 * r}Q${r + 3 - 0.5 * r} ${r + 3 - 0.55 * r} ${r + 3 - 0.05 * r} ${r + 3 - 0.6 * r}" fill="none" stroke="#FFF" stroke-width="${Math.max(2, r * 0.22)}" stroke-linecap="round"/>`);

  // una burbuja sale de la boca, sube bailando y revienta
  async function glo(e, r, lado, ms) {
    const q = e.actor.ancla('boca');
    const b = burbuja(e, q[0], q[1], r);
    e.pose(b, { esc: 0.2 });
    await e.fotogramas(b, [
      { x: lado * 0.5, y: 4, esc: 1, en: 0.2, curva: 'entrada' }, { x: lado * 1.3, y: -18 * e.u, en: 0.55 },
      { x: lado * 0.8, y: -40 * e.u, en: 0.9 }, { x: lado, y: -46 * e.u, esc: 1.35, op: 0, en: 1 }
    ], { ms });
    b.remove();
  }

  // hoja de papel con tres rayas grises
  const hoja = (e, x, y) => pieza(e, x, y, 26, 32,
    '<path d="M2 3L23 2L24 29L3 30Z" fill="#FBFAFC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M7 10H19M7 16H19M7 22H15" fill="none" stroke="#8F7C99" stroke-width="2.4" stroke-linecap="round"/>');

  // rayas de viento que salen de la boca
  function viento(e, x, y, giro) {
    const w = 90 * e.u;
    const p = pieza(e, x + w / 2 + 16 * e.u, y, w, 16,
      `<path d="M3 8Q${w * 0.35} 1 ${w * 0.62} 8T${w - 3} 7" fill="none" stroke="#0A070C" stroke-width="3.4" stroke-linecap="round"/>`);
    p.style.transformOrigin = `${-16 * e.u}px 50%`;
    e.pose(p, { giro, escX: 0.2, op: 1 });
    return p;
  }

  // los papeles cruzan el escenario de izquierda a derecha, por debajo de la palabra
  function papeles(e, n) {
    const alto = e.actor.reposo().y1 - e.actor.reposo().y0;
    for (let i = 0; i < n; i++) {
      const y = e.pie - 24 - ((i * 0.618 + 0.1) % 1) * alto * 0.8;
      const p = hoja(e, -24, y);
      const sube = (i % 2 ? 1 : -1) * (18 + i * 4), giro = (i % 2 ? 1 : -1) * (260 + i * 50);
      e.pose(p, { giro: -30 });
      e.espera(i * 70).then(() => e.fotogramas(p, [
        { x: 0, y: 0, giro: -30, en: 0, curva: 'linear' }, { x: e.W * 0.4, y: -sube - 14, giro: giro * 0.4, escX: 0.4, en: 0.35, curva: 'linear' },
        { x: e.W * 0.75, y: sube * 0.4, giro: giro * 0.7, escX: 1, en: 0.65, curva: 'linear' }, { x: e.W + 60, y: -sube, giro, en: 1 }
      ], { ms: 720 })).then(() => p.remove());
    }
  }

  // donde queda la palabra del eructo: una linea por encima de la cabeza estirada, y por encima del matraz que vuela
  const sitioBurp = (e) => {
    const r = e.actor.reposo();
    const cabeza = e.pie - (r.y1 - r.y0) * 1.2 - 16;
    return [e.W * 0.48, Math.min(cabeza, e.pie - 246)];
  };

  L.gag('gas', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // algo se mueve en la barriga
      const tripa = a.ancla('barriga');
      e.suena('remover', { tono: 1.2 });
      e.dice(0, { tam: 28, en: [tripa[0], tripa[1] + 24 * u], ms: 700 });
      const globos = [];
      for (let i = 0; i < 3; i++) {
        globos.push(glo(e, 6 + i, (i % 2 ? 1 : -1) * 24 * u, 620));
        await cuerpo(e, 1.07, 0.93, 0, 130, 'vaiven');
        if (i === 1) globos.push(glo(e, 8, 30 * u, 620));
        await cuerpo(e, 0.96, 1.05, 0, 130, 'vaiven');
      }
      // hincha los mofletes
      e.suena('inflar', { tono: 0.9 });
      a.ojos(1.2, 200);
      await cuerpo(e, 1.14, 1.04, 0, 200, 'entrada');
      await a.vibra(1.5 * u, 420);
      // bup: uno chiquitito
      e.suena('eructo', { tono: 1.9, volumen: 0.45 });
      a.ojos(1, 100);
      e.dice(1, { tam: 20, en: 'boca', ms: 620, desde: 0.6 });
      const boca = a.ancla('boca');
      const chica = burbuja(e, boca[0], boca[1], 5);
      e.a(chica, { x: 24 * u, y: -14 * u }, { ms: 420, curva: 'pluma' }).then(() => e.a(chica, { esc: 1.8, op: 0 }, { ms: 120 })).then(() => chica.remove());
      await cuerpo(e, 1, 1, 0, 120, 'entrada');
      await e.espera(400);
      // perdon, con verguenza
      a.cara('medio');
      a.mira(0, 1, 260);
      cuerpo(e, 0.98, 0.97, -3, 320);
      e.dice(2, { tam: 30, ms: 500, desde: 0.7 });
      await e.espera(720);
      // ya esta. Nos mira, contento: SILENCIO
      a.mira(0, 0, 160);
      a.cara('feliz');
      cuerpo(e, 1, 1, 0, 220);
      await e.espera(700);
      // no estaba
      a.cara(null);
      a.ojos(1.35, 700);
      cuerpo(e, 1.3, 1.2, 0, 700, 'vaiven');
      const redobles = (async () => {
        for (const t of [0, 220, 170, 130]) { await e.espera(t); e.suena('tambor', { tono: 0.7 }); }
      })();
      e.fotogramas(e.frasco, [{ giro: -3, en: 0.2 }, { giro: 4, en: 0.4 }, { giro: -5, en: 0.55 }, { giro: 6, en: 0.7 }, { giro: -7, en: 0.85 }, { giro: 0, en: 1 }], { ms: 700 });
      await a.vibra(2 * u, 230);
      e.tiembla(2, 350);
      await a.vibra(4 * u, 230);
      e.tiembla(5, 350);
      await a.vibra(6 * u, 240);
      await redobles;
      // EL ERUCTO
      const fuerza = e.segun(800, 1000, 1150);
      a.cara('cerrado');
      a.ojos(1, 0);
      const estiron = cuerpo(e, 0.86, 1.18, -8, 90, 'entrada');
      e.suena('eructo', { tono: 0.7 });
      e.espera(260).then(() => e.suena('eructo', { tono: 0.6 }));
      e.espera(560).then(() => e.suena('eructo', { tono: 0.5 }));
      e.tiembla(10, 560);
      e.a(e.mesa, { x: 12, giro: 12 }, { ms: 110, curva: 'entrada' });
      e.a(e.alfombra, { x: 8 }, { ms: 130, curva: 'entrada' });
      e.a(e.frasco, { x: -22, y: -84, giro: 40 }, { ms: 190, curva: 'entrada' });
      await estiron;
      const q = a.ancla('boca');
      // las letras salen de la boca, una detras de otra, cada una mas grande
      e.dice(3, { tam: 84, en: sitioBurp(e), letras: true, giro: -4, ms: 1300, desde: 1 });
      const p = e.letras.lastElementChild;
      const left = parseFloat(p.style.left), top = parseFloat(p.style.top), alto = p.offsetHeight;
      Array.from(p.querySelectorAll('span')).forEach((s, i) => {
        const dx = q[0] - (left + s.offsetLeft + s.offsetWidth / 2), dy = q[1] - (top + alto / 2);
        e.pose(s, { x: dx, y: dy, esc: 0.2, op: 0 });
        e.a(s, { x: 0, y: 0, esc: 1, op: 1 }, { ms: 200, espera: i * 60, curva: 'entrada' });
      });
      // el chorro: nubes, gotas y rayas
      e.humo(q[0] + 92 * u, q[1] + 6 * u, { n: e.segun(5, 6, 7), tam: 30, abre: 44, sube: 4, ms: 520, color: '#B8F0D9' });
      const rayas = [-16, 4, 24].map((g, i) => viento(e, q[0], q[1] + (i - 1) * 8 * u, g));
      rayas.forEach((r, i) => e.fotogramas(r, [{ escX: 1.5, x: 20, en: 0.3 }, { escX: 0.8, x: 40, en: 0.55 }, { escX: 1.4, x: 60, en: 0.8 }, { escX: 1, x: 80, op: 0, en: 1 }], { ms: 520 + i * 80 }).then(() => r.remove()));
      papeles(e, e.segun(3, 5, 7));
      a.vibra(3 * u, fuerza);
      e.sombra({ esc: 0.86, ms: 90 });
      // el matraz se queda flotando
      e.espera(230).then(() => e.fotogramas(e.frasco, [{ y: -94, giro: 30, en: 0.3 }, { y: -76, giro: 46, en: 0.65 }, { y: -84, giro: 40, en: 1 }], { ms: fuerza - 260 }));
      await e.espera(fuerza - 90);
      // todo vuelve a caer
      a.cara(null);
      cuerpo(e, 1, 1, 0, 260, 'gelatina');
      e.sombra({ ms: 260 });
      e.a(e.alfombra, { x: 0 }, { ms: 300, curva: 'gelatina' });
      await e.espera(80);
      e.a(e.mesa, { x: 0, giro: 0 }, { ms: 200, curva: 'salida' }).then(() => { e.suena('golpe', { tono: 1.3 }); e.brinca(e.mesa, 7, -4, 260); });
      await e.espera(80);
      await e.a(e.frasco, { x: 0, y: 0, giro: 0 }, { ms: 240, curva: 'salida' });
      e.suena('clinc', { tono: 0.9 });
      await e.fotogramas(e.frasco, [{ y: -10, giro: -9, en: 0.3, curva: 'salida' }, { y: 0, giro: 6, en: 0.6 }, { giro: -2, en: 0.8 }, { y: 0, giro: 0, en: 1 }], { ms: 260 });
      // SILENCIO: ojos como platos
      a.ojos(1.3, 80);
      await e.espera(60);
      await a.parpadea(1);
      await e.espera(60);
      // la ultima burbuja: sale, se pasea y le aterriza en la nariz
      a.ojos(1, 160);
      const b0 = a.ancla('boca'), ojo = a.ancla('ojos');
      const nariz = [b0[0], b0[1] - 12 * u];
      const ultima = burbuja(e, b0[0], b0[1], 12);
      e.suena('burbuja', { tono: 0.9 });
      e.pose(ultima, { esc: 0.2 });
      const lejos = Math.max(46, (b0[1] - ojo[1]) + 44 * u);
      const vuelo = e.fotogramas(ultima, [
        { x: 30 * u, y: -lejos * 0.45, esc: 1, en: 0.25 }, { x: -14 * u, y: -lejos, en: 0.52 },
        { x: -30 * u, y: -lejos * 0.8, en: 0.68 }, { x: 0, y: nariz[1] - b0[1], en: 1 }
      ], { ms: 720 });
      a.mira(1, -0.6, 200);
      e.espera(260).then(() => a.mira(-0.6, -1, 200));
      e.espera(480).then(() => a.bizquea(200));
      await vuelo;
      await e.fotogramas(ultima, [{ escX: 1.2, escY: 0.8, en: 0.4 }, { escX: 1, escY: 1, en: 1 }], { ms: 160 });
      await e.espera(60);
      // cierra los ojos, los abre... plip
      a.cara('cerrado');
      await e.espera(130);
      a.cara(null);
      await e.espera(160);
      e.suena('pop', { tono: 1.8 });
      ultima.remove();
      e.gotas(nariz[0], nariz[1], { n: 4, tam: 9, abre: 34, sube: 30, ms: 420, color: 'menta' });
      e.dice(4, { tam: 30, en: 'pies', ms: 900 });
      a.cara('cerrado');
      await e.espera(100);
      a.cara(null);
      a.mira(0, 0, 100);
      await e.espera(60);
      await Promise.all(globos);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      await cuerpo(e, 0.93, 1.1, -4, 120, 'entrada');
      e.suena('eructo', { tono: 1.3 });
      const palabra = e.palabra(EP.datos.labo.finales.gas.coda, { tam: 36, en: 'boca', ms: 600 });
      const b = glo(e, 8, 26 * e.u, 560);
      a.cara('medio');
      await cuerpo(e, 1, 1, 0, 300, 'gelatina');
      await e.espera(320);
      a.cara(null);
      await Promise.all([b, palabra]);
    },

    vinetas: [
      (e) => {
        const a = e.actor, q = a.ancla('boca'), t = a.ancla('barriga');
        e.pose(a.cuerpo, { escX: 1.14, escY: 1.04 });
        a.ojos(1.2, 0);
        [[22, -6, 7], [42, -26, 9], [30, -50, 6]].forEach(([x, y, r]) => burbuja(e, q[0] + x * e.u, q[1] + y * e.u, r));
        e.dice(0, { tam: 28, en: [t[0], t[1] + 24 * e.u] });
      },
      (e) => {
        const a = e.actor, q = a.ancla('boca');
        a.cara('medio');
        a.mira(0, 1, 0);
        burbuja(e, q[0] + 24 * e.u, q[1] - 14 * e.u, 6);
        e.dice(1, { tam: 22, en: 'boca' });
        e.dice(2, { tam: 30, junto: true });
      },
      (e) => {
        const a = e.actor;
        a.cara('cerrado');
        e.pose(a.cuerpo, { escX: 0.86, escY: 1.18, giro: -8 });
        e.pose(e.mesa, { x: 12, giro: 12 });
        e.pose(e.frasco, { x: -22, y: -84, giro: 40 });
        const alto = a.reposo().y1 - a.reposo().y0;
        const q = a.ancla('boca');
        for (let i = 0; i < 5; i++) e.pose(hoja(e, e.W * (0.12 + 0.19 * i), e.pie - 30 - ((i * 0.618 + 0.1) % 1) * alto * 0.7), { giro: -40 + i * 33 });
        [-16, 4, 24].forEach((g, i) => e.pose(viento(e, q[0], q[1] + (i - 1) * 8 * e.u, g), { escX: 1.3, x: 14 }));
        e.dice(3, { tam: 84, en: sitioBurp(e), letras: true, giro: -4 });
        const p = e.letras.lastElementChild;
        for (const s of p.querySelectorAll('span')) e.pose(s, { esc: 1, op: 1 });
      },
      (e) => {
        const a = e.actor, q = a.ancla('boca');
        a.bizquea(0);
        burbuja(e, q[0], q[1] - 12 * e.u, 11);
        e.dice(4, { tam: 30, en: 'pies' });
      }
    ]
  });
})();
