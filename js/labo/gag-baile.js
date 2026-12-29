// Gag "bailona": se apaga la luz, baja la bola, ocho tiempos de baile, la pose, y el matraz que no se entera de que ha acabado.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const ROSA = '#F07BB0', TURQUESA = '#25C2C9';
  const TIEMPO = 420;
  // en lo oscuro, notas claras
  const CLARAS = ['amarillo', 'rosa', 'turquesa', 'lima'];
  const talle = (e) => { const r = e.actor.reposo(); return { w: r.x1 - r.x0, h: r.y1 - r.y0 }; };

  // ------------------------------------------------------------ la sala
  const bolaEn = (e) => [e.cx + 20, e.techo + 44];
  // un foco: un triangulo que cuelga de la bola, apuntado y estirado con la pose
  function foco(e, color) {
    const [x, y] = bolaEn(e), largo = e.pie + 14 - y, media = 0.21 * e.W;
    const f = el('div', { class: 'tea-pieza', style: { left: x - media, top: y, width: 2 * media, height: largo, transformOrigin: '50% 0' } },
      el('svg', { width: 2 * media, height: largo, viewBox: `0 0 ${2 * media} ${largo}`, html: `<path d="M${media} 0L${2 * media} ${largo}H0Z" fill="${color}" fill-opacity=".55"/>` }));
    e.medio.insertBefore(f, e.medio.firstChild);
    return f;
  }
  // como tiene que ir el foco para que su pie caiga en (px, py) con ese ancho
  function apunta(e, px, py, ancho) {
    const [x, y] = bolaEn(e), largo = e.pie + 14 - y, media = 0.21 * e.W;
    return { giro: Math.atan2(x - px, py - y) * 180 / Math.PI, escX: ancho / 2 / media, escY: Math.hypot(px - x, py - y) / largo };
  }
  const focoRosa = (e) => apunta(e, 0.25 * e.W, e.pie + 14, 0.42 * e.W);
  const focoAzul = (e) => apunta(e, 0.735 * e.W, e.pie + 14, 0.43 * e.W);
  const focoMatraz = (e) => apunta(e, e.mx, e.pie - 76, 72);

  function bola(e) {
    const [x, y] = bolaEn(e), hilo = y - e.techo - 24;
    const lineas = [-12, 0, 12].map((d) => `M${30 + d} ${hilo + 24 - Math.sqrt(576 - d * d)}Q${30 + d * 1.5} ${hilo + 24} ${30 + d} ${hilo + 24 + Math.sqrt(576 - d * d)}`).join('') +
      [-11, 3, 15].map((d) => `M${30 - Math.sqrt(576 - d * d)} ${hilo + 24 + d}H${30 + Math.sqrt(576 - d * d)}`).join('');
    const b = el('div', { class: 'tea-pieza', style: { left: x - 30, top: e.techo, width: 60, height: hilo + 52, transformOrigin: '50% 0' } },
      el('svg', { width: 60, height: hilo + 52, viewBox: `0 0 60 ${hilo + 52}`, html:
        `<path d="M30 0V${hilo}" stroke="#0A070C" stroke-width="3"/><circle cx="30" cy="${hilo + 24}" r="24" fill="#D9C9EC"/><path d="M17 ${hilo + 12}h9v9h-9zM34 ${hilo + 27}h10v9h-10z" fill="#FFFFFF"/><path d="M32 ${hilo + 8}h9v9h-9zM18 ${hilo + 29}h9v9h-9z" fill="#B79BE0"/><path d="${lineas}" fill="none" stroke="#7B6489" stroke-width="1.6"/><circle cx="30" cy="${hilo + 24}" r="24" fill="none" stroke="#0A070C" stroke-width="4"/>` }));
    e.medio.insertBefore(b, e.actor.sombra);
    return b;
  }
  // ocho lunares de luz que resbalan todos a la vez por la pared y el suelo
  function lunares(e) {
    const hueco = e.pie + 30 - e.techo;
    const html = Array.from({ length: 8 }, (_, i) => `<ellipse cx="${20 + (e.W - 40) * ((i * 0.618 + 0.11) % 1)}" cy="${30 + (hueco - 40) * ((i * 0.39 + 0.07) % 1)}" rx="${7 + (i % 3) * 3}" ry="${5 + (i % 2) * 3}" fill="#FBFAFC" fill-opacity=".6"/>`).join('');
    const l = el('div', { class: 'tea-pieza', style: { left: 0, top: e.techo, width: e.W, height: hueco } },
      el('svg', { width: e.W, height: hueco, viewBox: `0 0 ${e.W} ${hueco}`, html }));
    e.medio.insertBefore(l, e.medio.firstChild);
    return l;
  }
  function sala(e) {
    const l = lunares(e), rosa = foco(e, ROSA), azul = foco(e, TURQUESA), b = bola(e);
    e.pose(rosa, focoRosa(e));
    e.pose(azul, focoAzul(e));
    return { l, rosa, azul, b };
  }

  // ------------------------------------------------------------ nivel 3: dos iguales detras, a media talla
  function coro(e) {
    // detras de una figura ancha no se verian: se apartan a los lados y se suben a la pared del fondo
    const { w, h } = talle(e), x0 = Math.max(w / 4 + 4, Math.min(e.cx - 0.26 * e.W, e.cx - 0.5 * w));
    const x1 = Math.min(e.W - w / 4 - 4, Math.max(e.cx + 0.2 * e.W, e.cx + 0.5 * w));
    return [x0, x1].map((x) => {
      const o = e.nuevoActor(e.quien, { tam: Math.round(e.tam / 2), x, y: e.pie - Math.max(20, 0.62 * h), sombra: false });
      o.vivo(false);
      e.medio.insertBefore(o.el, e.actor.sombra);
      o.cara('feliz');
      return o;
    });
  }

  // ------------------------------------------------------------ los ocho tiempos
  const inclina = (e, a, giro, ms = 140) => {
    const r = a.reposo();
    e.a(a.sitio, { y: -Math.abs(Math.sin(giro * Math.PI / 180)) * (r.x1 - r.x0) * 0.3 }, { ms, curva: 'entrada' });
    return e.a(a.cuerpo, { escX: 1.04, escY: 0.97, giro }, { ms, curva: 'entrada' });
  };
  const derecho = (e, a) => {
    e.a(a.sitio, { y: 0 }, { ms: 110 });
    e.a(a.cuerpo, { escX: 1, escY: 1, giro: 0 }, { ms: 110 });
  };
  async function tiempo(e, a, n, jefe) {
    const u = a.u, w = 0.8 * (a.reposo().x1 - a.reposo().x0);
    if (n === 1 || n === 2) inclina(e, a, n === 1 ? -14 : 14);
    else if (n === 3) {
      derecho(e, a);
      a.salta(40 * u, { ms: 180 });
    } else if (n === 4) {
      derecho(e, a);
      await e.a(a.cuerpo, { escX: 0.05, escY: 1.05 }, { ms: 90, curva: 'linear' });
      await e.a(a.cuerpo, { escX: -1, escY: 1 }, { ms: 90, curva: 'linear' });
      await e.a(a.cuerpo, { escX: 0.05, escY: 1.05 }, { ms: 90, curva: 'linear' });
      await e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 90, curva: 'linear' });
    } else if (n === 5 || n === 6) {
      // dos pasitos por tiempo
      for (const [i, lado] of (n === 5 ? [-1, 1] : [-1, 1]).entries()) {
        const x = lado * 0.11 * w * (jefe ? 1.3 : 1);
        e.a(a.sitio, { x }, { ms: 140, curva: 'entrada' });
        e.a(a.cuerpo, { giro: lado * (n === 5 ? 7 : -7), escY: i ? 0.95 : 1.05 }, { ms: 120, curva: 'entrada' });
        await e.espera(TIEMPO / 2);
      }
    } else if (n === 7) {
      e.a(a.sitio, { x: 0 }, { ms: 120 });
      derecho(e, a);
      a.salta(30 * u, { ms: 180 });
      if (jefe) {
        e.espera(80).then(() => e.brinca(e.mesa, 16, 4, 360));
        e.espera(160).then(() => e.brinca(e.frasco, 24, 14, 380));
      }
    } else if (n === 8) a.salta(60 * u, { ms: 180, aplasta: 0.28 });
  }

  L.gag('baile', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // el pie empieza solo
      for (const giro of [5, -5]) {
        e.suena('maraca', { volumen: 0.6 });
        await inclina(e, a, giro, 110);
        await e.espera(120);
      }
      derecho(e, a);
      a.ojos(1.15, 100);
      await a.mira(0, -1, 160);
      // se apaga la luz y baja la bola
      const s = sala(e);
      for (const x of [s.rosa, s.azul, s.l]) e.pose(x, { op: 0 });
      const bajada = -(bolaEn(e)[1] - e.techo + 40);
      e.pose(s.b, { y: bajada });
      e.oscuro(0.55, 380);
      e.a(s.b, { y: 0 }, { ms: 380, curva: 'gelatina' });
      for (const x of [s.rosa, s.azul, s.l]) e.a(x, { op: 1 }, { ms: 380, curva: 'vaiven' });
      e.suena('brillo');
      await e.espera(380);
      a.mira(0, 0, 100);
      a.ojos(1, 100);
      a.cara('feliz');
      // ocho tiempos
      const tiempos = e.segun([1, 2, 3, 4, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8]);
      const otros = e.nivel > 2 ? coro(e) : [];
      const rosa = focoRosa(e), azul = focoAzul(e);
      for (const [i, n] of tiempos.entries()) {
        e.suena('tambor', { tono: n === 8 ? 0.8 : 1 });
        e.espera(TIEMPO / 2).then(() => e.suena('maraca', { volumen: 0.6 }));
        // las luces se mecen: dos tiempos de ida y dos de vuelta
        const lado = i % 4 < 2 ? 1 : -1;
        if (i % 2 === 0) {
          e.a(s.rosa, { giro: rosa.giro + 6 * lado }, { ms: 2 * TIEMPO, curva: 'vaiven' });
          e.a(s.azul, { giro: azul.giro - 6 * lado }, { ms: 2 * TIEMPO, curva: 'vaiven' });
          e.a(s.l, { x: 26 * lado }, { ms: 2 * TIEMPO, curva: 'vaiven' });
          const v = a.visto();
          e.notas(i % 4 ? v.x1 + 4 : v.x0 - 4, v.y0 + (v.y1 - v.y0) * 0.25, { n: 1, colores: [CLARAS[(i / 2) % 4]] });
        }
        tiempo(e, a, n, true);
        for (const o of otros) e.espera(80).then(() => tiempo(e, o, n, false));
        await e.espera(TIEMPO);
      }
      // la pose
      e.a(a.sitio, { x: 0, y: -2 * u }, { ms: 100 });
      e.a(a.cuerpo, { escX: 1.03, escY: 1.04, giro: -11 }, { ms: 110, curva: 'entrada' });
      e.suena('muybien');
      e.confeti(14);
      e.dice(0, { tam: 60, ms: 660 });
      for (const o of otros) e.espera(80).then(() => inclina(e, o, -11));
      await e.espera(780);
      // vuelve la luz: un foco se queda con el matraz
      derecho(e, a);
      for (const o of otros) e.a(o.el, { op: 0 }, { ms: 260 }).then(() => o.fuera());
      a.cara(null);
      // a media luz: el foco del matraz tiene que verse
      e.oscuro(0.4, 320);
      e.a(s.rosa, { op: 0 }, { ms: 260 });
      e.a(s.l, { op: 0 }, { ms: 260 });
      e.a(s.azul, focoMatraz(e), { ms: 320, curva: 'vaiven' });
      await e.espera(320);
      // el matraz baila solo
      for (let i = 0; i < 3; i++) {
        const lado = i % 2 ? 1 : -1;
        e.suena('maraca', { tono: 1.3, volumen: 0.5 });
        e.notas(e.mx - lado * 30, e.pie - 150, { n: 1, colores: [CLARAS[i]] });
        e.fotogramas(e.frasco, [{ y: -22, giro: 0, en: 0.4, curva: 'salida' }, { y: 0, giro: lado * 24, escX: 1.1, escY: 0.9, en: 0.8 }, { y: 0, giro: lado * 24, escX: 1, escY: 1, en: 1 }], { ms: 380 });
        if (i === 1) { a.mira(1, -0.1, 180); }
        await e.espera(400);
      }
      // se miran: se para en seco, todavia torcido
      a.ojos(1.18, 100);
      await e.espera(420);
      // uy
      e.dice(1, { tam: 30, en: 'mesa', ms: 460 });
      e.a(s.azul, { op: 0 }, { ms: 200 });
      e.oscuro(0, 300);
      e.a(s.b, { y: bajada }, { ms: 300, curva: 'salida' });
      e.a(e.frasco, { giro: 0, escX: 1.08, escY: 0.84 }, { ms: 160, curva: 'vaiven' });
      await e.espera(160);
      await e.a(e.frasco, { escX: 1, escY: 1 }, { ms: 300, curva: 'vaiven' });
      for (const x of [s.b, s.rosa, s.azul, s.l]) x.remove();
      a.mira(0, 0, 0);
      a.ojos(1, 0);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      e.suena('tambor');
      e.palabra(EP.datos.labo.finales.baile.coda, { tam: 36, ms: 660 });
      for (const giro of [-11, 11]) {
        e.suena('maraca');
        await inclina(e, a, giro, 140);
        await e.espera(80);
      }
      e.brinca(e.frasco, 10, 14, 380);
      derecho(e, a);
      await e.espera(440);
    },

    vinetas: [
      (e) => {
        sala(e);
        e.pose(e.negro, { op: 0.55 });
        e.actor.cara('feliz');
        e.pose(e.actor.cuerpo, { escX: 1.04, escY: 0.97, giro: -14 });
        const v = e.actor.visto();
        [[v.x0 - 6, v.y0 + 30], [v.x1 + 8, v.y0 + 6], [v.x1 + 20, v.y0 + 70]].forEach(([x, y], i) => e.cosa('nota', { tam: 24, x, y, capa: 'delante', color: CLARAS[i] }));
      },
      (e) => {
        sala(e);
        e.pose(e.negro, { op: 0.55 });
        e.actor.cara('feliz');
        e.pose(e.actor.vuelo, { y: -40 * e.u });
        e.pose(e.actor.cuerpo, { giro: 14 });
        e.pose(e.actor.sombra, { esc: 0.72, op: 0.22 });
      },
      (e) => {
        sala(e);
        e.pose(e.negro, { op: 0.55 });
        e.actor.cara('feliz');
        e.pose(e.actor.cuerpo, { escX: 1.03, escY: 1.04, giro: -11 });
        for (let i = 0; i < 14; i++) {
          const x = 16 + (e.W - 32) * ((i * 0.618 + 0.2) % 1), y = e.techo + 14 + ((i * 53) % Math.round((e.pie - e.techo) * 0.5));
          const papel = e.papelito(x, y, i);
          if (papel) e.pose(papel, { giro: i * 47 });
        }
        e.dice(0, { tam: 60 });
      },
      (e) => {
        const s = sala(e);
        s.rosa.remove();
        s.l.remove();
        e.pose(e.negro, { op: 0.4 });
        e.pose(s.azul, focoMatraz(e));
        e.pose(e.frasco, { giro: 22 });
        e.actor.mira(1, -0.1, 0);
        e.actor.ojos(1.15, 0);
        e.dice(1, { tam: 30, en: 'mesa' });
      }
    ]
  });
})();
