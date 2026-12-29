// Gag "peluda": bigote, barba, tupe, una bola de pelo con dos ojos, un pajaro, tijeras y peinado nuevo.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const PEINADOS = ['tupe', 'mono', 'rizos'];
  const MECHON = 'M2 17C5 9 7 4 8 1C10 6 11 9 12 11C14 7 17 5 19 4C18 9 18 13 19 17C13 14 8 14 2 17Z';

  // todo el pelo es del mismo color: el segundo de la pocion (un monstruo, el primero que no sea el suyo)
  function color(e) {
    const def = e.actor.def;
    if (def.tipo === 'monstruo') return e.colores.find((c) => c !== def.color) || 'morado';
    return e.colores[1] || e.colores[0] || 'morado';
  }
  const tonos = (c) => EP.colores[c] || EP.colores.morado;
  // un peinado marron en la cabeza parece otra cosa: nunca marron
  const peinado = (e) => (color(e) === 'marron' ? 'amarillo' : color(e));

  // la bola, sobre la caja pintada en reposo
  function bola(e) {
    const a = e.actor, r = a.reposo(), c = tonos(color(e)), largo = 16 * e.u;
    let rx = (r.x1 - r.x0) / 2 * 0.98, ry = (r.y1 - r.y0) / 2 * 0.98;
    const x = (r.x0 + r.x1) / 2;
    const s = Math.min(e.segun(1, 1.15, 1.3), (e.cx - 4 - 1.24 * largo) / rx, (e.pie - e.techo) / (2 * ry + 2.4 * largo));
    rx *= s; ry *= s;
    const y = (r.y0 + r.y1) / 2 - 4 - (r.y1 - r.y0) / 2 * (s - 1) * 0.6;
    const margen = largo * 1.9 + 6, w = 2 * (rx + margen), h = 2 * (ry + margen), mx = rx + margen, my = ry + margen;
    // un numero revuelto pero siempre igual entre 0 y 1
    const az = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const pt = (ang, k) => `${(mx + (rx + k) * Math.cos(ang)).toFixed(1)} ${(my + (ry + k) * Math.sin(ang)).toFixed(1)}`;
    // el borde: mechones de largos distintos, cada uno peinado hacia un lado
    const N = 34, paso = 2 * Math.PI / N;
    let borde = 'M' + pt(0, 0);
    for (let i = 0; i < N; i++) {
      const de = i * paso, z = largo * (0.35 + 1.25 * az(i + 1)), punta = de + paso * (0.5 + 2.2 * (az(i + 40) - 0.5));
      borde += `Q${pt(de + 0.1 * paso, 0.8 * z)} ${pt(punta, z)}Q${pt(de + 0.8 * paso, 0.45 * z)} ${pt(de + paso, 0)}`;
    }
    // pelos sueltos y curvos por dentro, sin cruzar los ojos
    const o = a.ancla('ojos'), ox = o[0] - (x - mx), oy = o[1] - (y - my), hueco = (EP.datos.labo.anclas[a.quien].ojos[2] + 30) * a.u;
    let pelos = '';
    for (let i = 0, puestos = 0; i < 80 && puestos < 26; i++) {
      const ang = i * 2.39996, d = Math.sqrt(az(i + 7)) * 0.92;
      const px = mx + rx * d * Math.cos(ang), py = my + ry * d * Math.sin(ang);
      if (Math.hypot((px - ox) / 1.25, py - oy) < hueco) continue;
      const rumbo = ang + 2 * (az(i + 90) - 0.5), l = largo * (0.9 + az(i + 20)), lado = i % 2 ? 0.7 : -0.7;
      pelos += `M${px.toFixed(1)} ${py.toFixed(1)}q${(l * 0.6 * Math.cos(rumbo + lado)).toFixed(1)} ${(l * 0.6 * Math.sin(rumbo + lado)).toFixed(1)} ${(l * Math.cos(rumbo)).toFixed(1)} ${(l * Math.sin(rumbo)).toFixed(1)}`;
      puestos++;
    }
    const html = `<path d="${borde}Z" fill="${c.base}" stroke="#0A070C" stroke-width="3.6" stroke-linejoin="round"/>` +
      `<path d="${pelos}" fill="none" stroke="${c.oscuro}" stroke-width="3.2" stroke-linecap="round"/>`;
    const b = el('div', { class: 'tea-pieza tea-bola', style: { left: x - mx, top: y - my, width: w, height: h, transformOrigin: `${mx}px ${r.y1 - (y - my)}px` } },
      el('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, html }));
    b.medidas = { x, y, rx, ry, largo, arriba: y - ry - largo };
    return b;
  }

  function mechon(e, x, y) {
    const c = tonos(color(e)), tam = 17 + 3 * e.u;
    const p = el('div', { class: 'tea-pieza', style: { left: x - tam / 2, top: y - tam / 2, width: tam, height: tam } },
      el('svg', { width: tam, height: tam, viewBox: '0 0 21 19', html: `<path d="${MECHON}" fill="${c.base}" stroke="#0A070C" stroke-width="2" stroke-linejoin="round"/>` }));
    e.delante.append(p);
    return p;
  }
  // mechones cortados: saltan y caen al suelo
  function recorte(e, x, y, n) {
    for (let i = 0; i < n; i++) {
      const p = mechon(e, x, y), dx = (i / Math.max(1, n - 1) * 2 - 1) * (50 + (i * 23) % 40), sube = 24 + (i * 31) % 40, baja = e.pie + 6 - y;
      e.fotogramas(p, [{ x: 0, y: 0, en: 0, curva: 'entrada' }, { x: dx * 0.6, y: -sube, giro: dx * 2, en: 0.3, curva: 'salida' }, { x: dx, y: baja, giro: dx * 4, en: 0.85 }, { x: dx, y: baja, op: 0, en: 1 }], { ms: 800 }).then(() => p.remove());
    }
  }

  // una prenda de pelo que brota: 0 -> 1.25 -> 1
  function brota(e, prop, ms = 260, c = color(e)) {
    const p = e.actor.pon(prop, { color: c, esc: 0.05 });
    e.a(p, { esc: 1 }, { ms, curva: 'gelatina' });
    return p;
  }
  // el bigote siempre por delante de la barba
  const delante = (p) => { const g = p.parentNode; g.parentNode.append(g); };

  // cuanto sube el peinado sobre la coronilla, en unidades del dibujo
  function altoDe(prop, e) {
    const [, , fy, ancho] = EP.datos.labo.atrezo[prop];
    const d = EP.arte.dibujos[prop], v = (d ? d.v : '0 0 100 100').split(/[\s,]+/).map(Number);
    const cabeza = Math.max(56, Math.min(90, EP.datos.labo.anclas[e.quien].copa[2]));
    return fy * ancho * cabeza * v[3] / v[2];
  }

  function pajaro(e, m) {
    const tam = 54 * e.u;
    const p = e.cosa('pajaro', { tam, x: m.x + m.rx * 0.18, y: m.arriba + tam * 0.28, capa: 'delante' });
    return p;
  }

  L.gag('pelo', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // le pica la nariz
      a.mira(0, 1);
      await a.vibra(2 * u, 300);
      e.suena('pop');
      const bigote = brota(e, 'bigote');
      a.bizquea();
      e.dice(0, { tam: 34, en: 'pies', ms: 1100 });
      a.salta(7 * u, { ms: 180 });
      await e.espera(500);
      e.suena('pop', { tono: 0.9 });
      brota(e, 'barba');
      delante(bigote);
      e.a(a.cuerpo, { escY: 0.95, escX: 1.03 }, { ms: 80 }).then(() => e.a(a.cuerpo, { escY: 1, escX: 1 }, { ms: 260, curva: 'gelatina' }));
      await e.espera(400);
      e.suena('pop', { tono: 0.8 });
      brota(e, 'tupe', 260, peinado(e));
      a.mira(0, -1, 200);
      await e.espera(400);
      // aguanta la respiracion
      a.mira(0, 0);
      a.cara('cerrado');
      e.suena('tambor', { tono: 0.9 });
      e.espera(200).then(() => e.suena('tambor'));
      e.a(a.cuerpo, { escX: 1.08, escY: 1.04 }, { ms: 400, curva: 'vaiven' });
      await a.vibra(3 * u, 200);
      await a.vibra(6 * u, 200);
      // FLOF
      const b = bola(e), m = b.medidas;
      e.medio.append(b);
      e.pose(b, { esc: 0.3 });
      e.suena('viento');
      e.suena('soltar', { tono: 0.6 });
      e.dice(1, { tam: 60, en: [m.x, m.arriba - 8], ms: 1300 });
      e.tiembla(e.segun(3, 5, 8), 300);
      e.brinca(e.frasco, 24, 14);
      await e.a(b, { esc: 1.08 }, { ms: 250, curva: 'entrada' });
      // la bola se la traga: quedan dos ojos
      e.medio.insertBefore(b, a.sombra);
      a.quita();
      a.cara(null);
      a.soloOjos(true);
      a.ojos(1.45, 0);
      e.pose(a.cuerpo, { escX: 1, escY: 1 });
      await e.a(b, { esc: 1 }, { ms: 170, curva: 'gelatina' });
      // silencio: parpadea, izquierda, derecha
      await e.espera(100);
      await e.calma(() => a.parpadea(1));
      await e.espera(240);
      a.mira(-1, 0, 90);
      await e.espera(260);
      a.mira(1, 0, 90);
      await e.espera(260);
      // un pajaro
      a.mira(0.4, -1, 140);
      await e.espera(150);
      const p = pajaro(e, m), tp = 54 * u;
      e.pose(p, { y: tp * 0.8, esc: 0.4 });
      e.suena('pio');
      e.a(p, { y: 0, esc: 1 }, { ms: 300, curva: 'gelatina' });
      e.dice(2, { tam: 26, en: [m.x + m.rx * 0.18 + tp * 0.5 + 30, m.arriba + tp * 0.15], ms: 800 });
      await e.espera(760);
      // tijeras
      a.cara('cerrado');
      e.dice(3, { tam: 44, en: 'pies', ms: 900 });
      e.a(p, { y: 14 }, { ms: 140, curva: 'entrada' });
      await e.espera(160);
      const cortes = e.segun([4, 3, 3], [5, 5, 4], [6, 6, 6]);
      const tijeras = e.cosa('tijeras', { tam: 56, x: m.x, y: m.y, capa: 'delante' });
      const donde = [[-0.86, -0.36], [0, -0.9], [0.86, -0.36]];
      for (let i = 0; i < 3; i++) {
        const [qx, qy] = donde[i], x = qx * (m.rx + 4), y = qy * (m.ry + 4);
        e.pose(tijeras, { x, y, giro: 14, escX: i === 2 ? -1 : 1 });
        e.suena('tijera');
        recorte(e, m.x + x * 0.95, m.y + y * 0.95, cortes[i]);
        e.fotogramas(tijeras, [{ giro: -14, esc: 1.15, en: 0.35 }, { giro: 14, esc: 1, en: 0.7 }, { giro: -6, en: 1 }], { ms: 220 });
        e.a(b, { x: -qx * 5, y: -qy * 4 }, { ms: 70 }).then(() => e.a(b, { x: 0, y: 0 }, { ms: 140, curva: 'gelatina' }));
        await e.espera(220);
      }
      tijeras.remove();
      await e.espera(40);
      // la bola se abre en dos
      const otra = b.cloneNode(true);
      b.style.clipPath = 'inset(-20% 50% -20% -20%)';
      otra.style.clipPath = 'inset(-20% -20% -20% 50%)';
      e.delante.append(b, otra);
      a.soloOjos(false);
      a.ojos(1, 0);
      a.cara(null);
      a.mira(0, 0, 0);
      e.suena('soltar');
      e.a(p, { y: -(e.tam * 0.32), x: -m.rx * 0.18 }, { ms: 300, curva: 'entrada' });
      e.a(b, { giro: -74 }, { ms: 360, curva: 'salida' });
      await e.a(otra, { giro: 74 }, { ms: 360, curva: 'salida' });
      b.remove();
      otra.remove();
      for (let i = 0; i < 8; i++) {
        const lado = i < 4 ? -1 : 1;
        if (!(i % 4)) e.humo(m.x + lado * m.rx * 1.05, e.pie - 8, { n: 4, tam: 34, abre: 46, sube: 14 });
        const q = mechon(e, m.x + lado * (m.rx * 0.3 + (i % 4) * m.rx * 0.25), e.pie + 4 + (i * 7) % 16);
        e.pose(q, { giro: lado * (40 + i * 25) });
        e.espera(600).then(() => e.a(q, { op: 0 }, { ms: 250 })).then(() => q.remove());
      }
      // peinado nuevo
      const cual = e.azar.uno(PEINADOS);
      e.recuerda(brota(e, cual, 300, peinado(e)));
      e.suena('brillo');
      const copa = a.ancla('copa');
      e.estrellas(copa[0], copa[1] - altoDe(cual, e) * u * 0.6, { n: 3 });
      a.salta(10 * u, { ms: 200 });
      await e.espera(140);
      // el pajaro se posa encima
      const alto = altoDe(cual, e) * 0.86;
      const posado = e.recuerda(a.pon('pajaro'));
      const vp = p.getBoundingClientRect(), quiero = posado.getBoundingClientRect(), escala = quiero.width / Math.max(1, posado.getBBox().width);
      const desdeX = (vp.left + vp.width / 2 - quiero.left - quiero.width / 2) / escala;
      const desdeY = (vp.bottom - quiero.bottom) / escala;
      e.pose(posado, { x: desdeX, y: desdeY });
      p.remove();
      e.suena('pio', { tono: 1.2 });
      await e.volar(posado, { x: 0, y: -alto }, { ms: 340, alto: 26, curva: 'vaiven' });
      await e.espera(140);
      // posa
      a.cara('feliz');
      await e.a(a.cuerpo, { giro: -8 }, { ms: 260, curva: 'gelatina' });
      await e.espera(440);
      a.cara(null);
      await e.a(a.cuerpo, { giro: 0 }, { ms: 250, curva: 'vaiven' });
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor;
      a.mira(0, 1);
      e.suena('pop');
      e.palabra(EP.datos.labo.finales.pelo.coda, { tam: 34, en: 'pies', ms: 620 });
      const p = brota(e, 'bigote', 240);
      a.bizquea();
      await e.espera(620);
      e.suena('soltar', { volumen: 0.6 });
      await e.a(p, { y: 120, giro: 40, op: 0 }, { ms: 340, curva: 'salida' });
      a.quita(p);
      a.mira(0, 0);
    },

    vinetas: [
      (e) => {
        e.actor.pon('barba', { color: color(e) });
        e.actor.pon('bigote', { color: color(e) });
        e.actor.mira(0, 1, 0);
        e.dice(0, { tam: 34, en: 'pies' });
      },
      (e) => {
        const b = bola(e), m = b.medidas;
        e.medio.insertBefore(b, e.actor.sombra);
        e.actor.soloOjos(true);
        e.actor.ojos(1.45, 0);
        e.dice(1, { tam: 56, en: [m.x, m.arriba - 8] });
      },
      (e) => {
        const b = bola(e), m = b.medidas, tp = 54 * e.u;
        e.medio.insertBefore(b, e.actor.sombra);
        e.actor.soloOjos(true);
        e.actor.ojos(1.45, 0);
        e.actor.mira(0.4, -1, 0);
        pajaro(e, m);
        e.dice(2, { tam: 26, en: [m.x + m.rx * 0.18 + tp * 0.5 + 30, m.arriba + tp * 0.15] });
      },
      (e) => {
        const a = e.actor, cual = PEINADOS[0];
        e.recuerda(a.pon(cual, { color: peinado(e) }));
        e.pose(e.recuerda(a.pon('pajaro')), { y: -altoDe(cual, e) * 0.86 });
        const r = a.reposo();
        for (let i = 0; i < 8; i++) mechon(e, r.x0 + (r.x1 - r.x0) * (i / 7), e.pie + 4 + (i * 7) % 16);
        e.cosa('tijeras', { tam: 56, x: Math.min(e.W - 34, r.x1 + 20), y: e.pie - 6, capa: 'delante' });
        a.cara('feliz');
        e.dice(3, { tam: 40, en: 'pies' });
      }
    ]
  });
})();
