// Gag "pompa": una pompa mas grande que ella, un mosquito que se toma su tiempo, PLAF, y el chicle que no la suelta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const ROSA = '#F07BB0', TINTA = '#0A070C';

  const cuerpo = (e, escX, escY, giro, ms, curva = 'suave') => e.a(e.actor.cuerpo, { escX, escY, giro }, { ms, curva });

  function svg(e, x, y, w, h, html, capa = e.delante, vb) {
    const p = el('div', { class: 'tea-pieza', style: { left: x, top: y, width: w, height: h } },
      el('svg', { width: w, height: h, viewBox: vb || `0 0 ${w} ${h}`, 'aria-hidden': 'true', html }));
    capa.append(p);
    return p;
  }

  // donde cae la boca si el cuerpo se inclina esos grados sobre sus pies
  function bocaCon(e, giro) {
    const q = e.actor.ancla('boca'), r = giro * Math.PI / 180;
    const dx = q[0] - e.cx, dy = q[1] - e.pie;
    return [e.cx + dx * Math.cos(r) - dy * Math.sin(r), e.pie + dx * Math.sin(r) + dy * Math.cos(r)];
  }

  // la pompa: un circulo que toca la boca y crece desde ella. Se dibuja al tamano final y se escala.
  function pompa(e, D) {
    const q = e.actor.ancla('boca');
    const R = D / 2;
    const cx = Math.min(q[0] + 0.72 * R, e.W - 6 - R - 2), cy = Math.max(q[1] - 0.5 * R, e.techo + 40 + R);
    const n = 2 * R + 8, m = R + 4;
    const p = svg(e, cx - m, cy - m, n, n,
      `<circle cx="${m}" cy="${m}" r="${R}" fill="${ROSA}" fill-opacity=".6" stroke="${TINTA}" stroke-width="4"/>` +
      `<path d="M${m - 0.72 * R} ${m - 0.12 * R}Q${m - 0.66 * R} ${m - 0.66 * R} ${m - 0.12 * R} ${m - 0.72 * R}" fill="none" stroke="#FFF" stroke-width="7" stroke-linecap="round"/>` +
      `<circle cx="${m + 0.5 * R}" cy="${m + 0.56 * R}" r="${Math.max(2, 0.06 * R)}" fill="#FFF"/>`);
    p.style.transformOrigin = `${q[0] - cx + m}px ${q[1] - cy + m}px`;
    return { el: p, cx, cy, R, boca: q };
  }

  // la capa de chicle: tapa la figura entera y gotea
  function capaChicle(e, capa) {
    const c = e.actor.reposo();
    const x = (c.x0 + c.x1) / 2, y = (c.y0 + c.y1) / 2, r = (c.x1 - c.x0) / 2, s = (c.y1 - c.y0) / 2;
    const izq = x - r - 6, ancho = 2 * r + 12, paso = ancho / 5;
    let d = `M${izq} ${y - 0.5 * s}C${x - r} ${y - s - 14} ${x + r} ${y - s - 14} ${x + r + 6} ${y - 0.5 * s}`;
    d += `L${x + r + 6} ${y + 0.2 * s}`;
    for (let i = 0; i < 5; i++) {
      const a = x + r + 6 - i * paso, b = a - paso, baja = y + (i % 2 ? 0.55 : 0.95) * s;
      d += `C${a} ${baja + 0.12 * s} ${b} ${baja + 0.12 * s} ${b} ${y + 0.2 * s}`;
    }
    d += 'Z';
    const brillo = `<path d="M${x - 0.78 * r} ${y - 0.45 * s}Q${x - 0.7 * r} ${y - 0.82 * s} ${x - 0.3 * r} ${y - 0.9 * s}" fill="none" stroke="#FFF" stroke-width="7" stroke-linecap="round"/>`;
    const p = svg(e, 0, 0, e.W, e.H, `<path d="${d}" fill="${ROSA}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>${brillo}`, capa);
    p.style.transformOrigin = `${x}px ${e.pie}px`;
    return p;
  }
  // el charco es la misma forma, aplastada contra el suelo
  const CHARCO = { escX: 1.1, escY: 0.16 };

  const bola = (e, x, y) => svg(e, x - 19, y - 19, 38, 38,
    `<circle cx="19" cy="19" r="15" fill="${ROSA}" stroke="${TINTA}" stroke-width="4"/><path d="M10 16Q11 10 17 9" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>`);

  // una copia de la que solo se ven los ojos, por encima del chicle
  function ojosEncima(e) {
    const o = e.nuevoActor(e.quien, { capa: e.delante, sombra: false });
    o.soloOjos(true);
    return o;
  }

  const tallaFinal = (e) => {
    const r = e.actor.reposo(), pw = r.x1 - r.x0;
    return Math.min(e.segun(0.9, 1.2, 1.5) * pw, 0.66 * e.W);
  };

  L.gag('chicle', {
    async actuar(e) {
      const a = e.actor, u = e.u;
      // masca
      e.dice(0, { tam: 28, en: 'boca', ms: 640 });
      for (let i = 0; i < 4; i++) {
        if (i % 2 === 0) e.suena('soltar', { tono: 0.8 });
        await cuerpo(e, 1.05, 0.95, 0, 85, 'vaiven');
        await cuerpo(e, 0.97, 1.03, 0, 85, 'vaiven');
      }
      // cuatro soplidos, echandose atras cada vez mas
      const D = tallaFinal(e);
      const b = pompa(e, D);
      e.pose(b.el, { esc: 0.04 });
      const TALLAS = [1 / 6, 0.42, 0.7, 1];
      for (let i = 0; i < 4; i++) {
        const giro = -3 * (i + 1), q = bocaCon(e, giro);
        e.suena('inflar', { tono: [0.8, 1, 1.2, 1.45][i] });
        a.ojos(1 + 0.075 * (i + 1), 230);
        cuerpo(e, 1 - 0.015 * i, 1 + 0.015 * i, giro, 230, 'entrada');
        await e.a(b.el, { x: q[0] - b.boca[0], y: q[1] - b.boca[1], esc: TALLAS[i] }, { ms: 230, curva: 'gelatina' });
        await e.espera(130);
      }
      // tiembla
      await e.fotogramas(b.el, [{ escX: 1.04, escY: 0.96, en: 0.2 }, { escX: 0.96, escY: 1.04, en: 0.45 }, { escX: 1.03, escY: 0.97, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 200 });
      // llega el mosquito
      const dx0 = EP.anim.leer(b.el);
      const centro = [b.cx + dx0.x, b.cy + dx0.y];
      // el punto mas alto de la pompa, ya echada atras
      const arriba = [centro[0], Math.max(e.techo + 22, centro[1] - b.R - 12)];
      const de = [-24, Math.max(e.techo + 40, arriba[1] + 40)];
      const mosca = e.cosa('mosca', { tam: 34, x: arriba[0], y: arriba[1], capa: 'delante' });
      e.pose(mosca, { x: de[0] - arriba[0], y: de[1] - arriba[1] });
      e.suena('estira', { tono: 2.2, volumen: 0.3 });
      e.dice(1, { tam: 22, en: [centro[0] - 0.45 * b.R, Math.max(e.techo + 40, arriba[1] - 4)], ms: 620, giro: -10 });
      const vuelo = [];
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, amp = Math.sin(Math.PI * t) * 34 * u, ang = 4 * Math.PI * t;
        vuelo.push({
          en: t, curva: 'linear',
          x: (de[0] - arriba[0]) * (1 - t) - Math.sin(ang) * amp, y: (de[1] - arriba[1]) * (1 - t) + (1 - Math.cos(ang)) * amp * 0.6 * (i < 16 ? 1 : 0),
          giro: i < 16 ? Math.cos(ang) * 22 : 0
        });
      }
      const miradas = [[-1, -0.4], [-0.3, -1], [1, -0.6], [0.4, -1], [0.6, -1]];
      miradas.forEach(([x, y], i) => e.espera(i * 160).then(() => a.mira(x, y, 130)));
      await e.fotogramas(mosca, vuelo, { ms: 760 });
      // se posa: la pompa cede un poco
      e.fotogramas(b.el, [{ escX: 1.05, escY: 0.95, en: 0.4 }, { escX: 1, escY: 1, en: 1 }], { ms: 220 });
      // NADIE respira
      await e.espera(280);
      await a.parpadea(1);
      await e.espera(100);
      // se va
      e.suena('estira', { tono: 2.4, volumen: 0.25 });
      a.mira(1, -0.7, 380);
      await e.a(mosca, { x: e.W - arriba[0] + 40, y: -30, giro: 14 }, { ms: 360, curva: 'salida' });
      mosca.remove();
      // que alivio
      e.suena('soplido', { tono: 0.8, volumen: 0.45 });
      a.cara('medio');
      a.mira(0, 0, 200);
      a.ojos(1, 200);
      cuerpo(e, 1.04, 0.97, 0, 300, 'vaiven');
      e.a(b.el, { x: 0, y: 0, esc: 0.98 }, { ms: 300, curva: 'vaiven' });
      await e.espera(340);
      // PLAF
      e.pose(a.cuerpo, { escX: 1, escY: 1, giro: 0 });
      a.cara(null);
      await e.a(b.el, { esc: 1.12 }, { ms: 50, curva: 'entrada' });
      e.suena('golpe', { tono: 1.4 });
      e.suena('pop', { tono: 0.6 });
      await e.a(b.el, { op: 0 }, { ms: 30, curva: 'linear' });
      b.el.remove();
      const goma = capaChicle(e, e.delante);
      const ojos = ojosEncima(e);
      ojos.ojos(1.2, 0);
      e.gotas(b.cx, b.cy, { n: 8, tam: 14, abre: 0.34 * e.W, sube: 70, ms: 620, color: ROSA });
      e.tiembla(8, 300);
      e.brinca(e.mesa, 12, 5, 420);
      e.brinca(e.frasco, 22, 14, 520);
      e.dice(2, { tam: 84, desde: 0.5, ms: 640 });
      e.pose(goma, { escX: 1.06, escY: 1.05 });
      e.a(goma, { escX: 1, escY: 1 }, { ms: 260, curva: 'gelatina' });
      await e.espera(190);
      await ojos.parpadea(1);
      // resbala hasta los pies
      e.suena('soltar', { tono: 0.5 });
      ojos.ojos(1, 120);
      const resbala = e.a(goma, CHARCO, { ms: 220, curva: 'salida' });
      e.espera(120).then(() => ojos.fuera());
      await resbala;
      await e.fotogramas(goma, [{ escX: 1.2, escY: 0.13, en: 0.4 }, { escX: 1.1, escY: 0.16, en: 1 }], { ms: 120 });
      a.mira(0, 1, 100);
      await e.espera(60);
      // quiere andar y no puede
      a.mira(1, 0, 140);
      for (let i = 0; i < 2; i++) {
        const fuerte = i ? 1.65 : 1.5;
        e.suena('estira', { tono: i ? 1.2 : 1 });
        e.a(goma, { x: 15 * u, escX: 1.2 }, { ms: 220, curva: 'entrada' });
        e.a(a.sitio, { x: 30 * u }, { ms: 220, curva: 'entrada' });
        if (i) e.dice(3, { tam: 42, en: [e.cx + 34 * u, e.pie - (a.reposo().y1 - a.reposo().y0) * fuerte - 6], ms: 700 });
        await cuerpo(e, 0.9, fuerte, 10, 220, 'entrada');
        if (i) await a.vibra(2 * u, 120);
        e.suena('toque', { tono: 0.8 });
        e.a(goma, { x: 0, escX: 1.1 }, { ms: 140, curva: 'salida' });
        e.a(a.sitio, { x: 0 }, { ms: 140, curva: 'salida' });
        await cuerpo(e, 1.14, 0.86, -3, 110, 'salida');
        await cuerpo(e, 1, 1, 0, 100, 'gelatina');
      }
      // el chicle la suelta, se hace una bola y vuelve a la boca
      a.mira(0, 0, 120);
      const q = a.ancla('boca');
      await e.a(goma, { escX: 0.16, escY: 0.14 }, { ms: 100, curva: 'salida' });
      goma.remove();
      const ball = bola(e, q[0], q[1]);
      const suelo = e.pie - 16 - q[1];
      e.pose(ball, { y: suelo, esc: 1.4 });
      a.mira(0, 1, 100);
      await e.volar(ball, { y: 0, esc: 1 }, { ms: 300, alto: 70 * u, curva: 'vaiven' });
      ball.remove();
      a.mira(0, 0, 0);
      // plop: otra vez mascando, tan feliz
      e.suena('pop', { tono: 1.2 });
      e.dice(4, { tam: 36, ms: 460 });
      a.cara('feliz');
      await cuerpo(e, 1.12, 0.9, 0, 70, 'entrada');
      await cuerpo(e, 1, 1, 0, 110, 'gelatina');
      for (let i = 0; i < 2; i++) {
        e.suena('soltar', { tono: 0.9 });
        await cuerpo(e, 1.05, 0.95, 0, 65, 'vaiven');
        await cuerpo(e, 1, 1, 0, 65, 'vaiven');
      }
      a.cara(null);
      await a.alegria();
    },

    async coda(e) {
      const a = e.actor, r = 30 * e.u;
      const b = pompa(e, 2 * r);
      e.pose(b.el, { esc: 0.1 });
      e.suena('inflar', { tono: 1.4 });
      await e.a(b.el, { esc: 1 }, { ms: 300, curva: 'gelatina' });
      await e.espera(100);
      e.suena('pop', { tono: 1.4 });
      b.el.remove();
      e.gotas(b.cx, b.cy, { n: 5, tam: 9, abre: r * 2, sube: 30, ms: 360, color: ROSA });
      const palabra = e.palabra(EP.datos.labo.finales.chicle.coda, { tam: 32, ms: 340 });
      a.cara('cerrado');
      await cuerpo(e, 1.07, 0.94, 0, 90, 'entrada');
      a.cara(null);
      await cuerpo(e, 1, 1, 0, 260, 'gelatina');
      await palabra;
    },

    vinetas: [
      (e) => {
        const a = e.actor;
        e.pose(a.cuerpo, { giro: -12 });
        a.ojos(1.3, 0);
        pompa(e, tallaFinal(e));
        e.dice(0, { tam: 28, en: 'pies' });
      },
      (e) => {
        const a = e.actor;
        a.mira(0.3, -1, 0);
        const b = pompa(e, tallaFinal(e) * 0.85);
        const arriba = [b.cx, Math.max(e.techo + 22, b.cy - b.R - 12)];
        e.cosa('mosca', { tam: 34, x: arriba[0], y: arriba[1], capa: 'delante' });
        e.dice(1, { tam: 22, en: [b.cx - 0.5 * b.R, Math.max(e.techo + 40, arriba[1] - 4)], giro: -10 });
      },
      (e) => {
        capaChicle(e, e.delante);
        ojosEncima(e).ojos(1.2, 0);
        e.dice(2, { tam: 84 });
      },
      (e) => {
        e.actor.cara('feliz');
        e.dice(4, { tam: 36 });
      }
    ]
  });
})();
