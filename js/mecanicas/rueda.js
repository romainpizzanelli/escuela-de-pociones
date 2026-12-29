// rueda: un ciclo de cuatro piezas en corro (o una fila que acaba en un nudo). Se comprueba al caer.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };
  const lienzo = (w, h, clase) => el('svg', { class: 'ep-suelta ' + (clase || ''), width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  const pinta = (svg, d, ancho, color = '#0A070C', relleno = 'none', extra = {}) => {
    const c = el('path', Object.assign({ d, fill: relleno, stroke: ancho ? color : 'none', 'stroke-width': ancho, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, extra));
    svg.append(c);
    return c;
  };
  const puntoD = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, cerrado = paso.ciclo !== false;
    const w = Math.max(104, Math.min(120, Math.floor((ctx.medidas.ancho - 20) / 3)));
    const h = Math.max(84, Math.min(124, Math.floor((H - 8) / 2), ctx.altoBandeja - 6));
    const hueco = Math.min(76, Math.max(8, H - 2 * h - 8));
    const arriba = Math.max(0, (H - 2 * h - hueco) / 2);
    const xi = 4, xd = W - w - 4, y1 = arriba, y2 = arriba + h + hueco;
    const sitios = [[xi, y1], [xd, y1], [xd, y2], [xi, y2]];

    const guardado = ctx.memoria.rueda;
    const puestas = guardado && guardado.paso === ctx.orden ? guardado.puestas.slice() : [];
    const anota = () => { ctx.memoria.rueda = { paso: ctx.orden, puestas }; };
    let acabado = false;
    const vuelos = [];

    // ---- flechas, todas por dentro del corro
    const fondo = lienzo(W, H, 'm-rueda-flechas');
    const a = xi + w + 7, b = xd - 7, medio = (a + b) / 2, sube = Math.min(30, h * 0.28);
    const cy = (y1 + h + y2) / 2, panza = Math.min(34, (b - a) * 0.34);
    const curvas = [
      [[a, y1 + h * 0.42], [medio, y1 + h * 0.42 - sube], [b, y1 + h * 0.42]],
      [[b, y1 + h * 0.74], [b - panza, cy], [b, y2 + h * 0.26]],
      [[b, y2 + h * 0.58], [medio, y2 + h * 0.58 + sube], [a, y2 + h * 0.58]],
      [[a, y2 + h * 0.26], [a + panza, cy], [a, y1 + h * 0.74]]
    ];
    const flechas = curvas.slice(0, cerrado ? 4 : 3).map(([p, c, q], i) => {
      const puntos = EP.trazo.quad(p, c, q, 20);
      const d = EP.trazo.linea(puntos, 4 + i, 2.6);
      const ang = Math.atan2(q[1] - c[1], q[0] - c[0]);
      const ala = (g) => [q[0] - Math.cos(ang + g) * 13, q[1] - Math.sin(ang + g) * 13];
      const punta = `M${puntoD(ala(0.62))}L${puntoD([q[0] + Math.cos(ang) * 2, q[1] + Math.sin(ang) * 2])}L${puntoD(ala(-0.62))}`;
      pinta(fondo, d, 4.6);
      pinta(fondo, punta, 4.6);
      const luz = pinta(fondo, d, 4.6, '#8E68CF', 'none', { pathLength: 1 });
      const luzPunta = pinta(fondo, punta, 4.6, '#8E68CF');
      luz.style.opacity = '0';
      luzPunta.style.opacity = '0';
      return { puntos, luz, luzPunta };
    });
    let nudo = null;
    if (!cerrado) {
      nudo = el('div', { class: 'm-rueda-nudo', style: { left: a - 4, top: y2 - 2, width: 44, height: 44 } });
      const s = lienzo(44, 44);
      pinta(s, EP.trazo.linea([...EP.trazo.quad([0, 30], [12, 34], [22, 26], 8), ...EP.trazo.quad([22, 26], [38, 10], [24, 8], 8), ...EP.trazo.quad([24, 8], [10, 8], [22, 26], 8), ...EP.trazo.quad([22, 26], [30, 38], [40, 36], 8)], 9, 1.6), 4);
      s.append(el('circle', { cx: 22, cy: 25, r: 5.5, fill: '#8E68CF', stroke: '#0A070C', 'stroke-width': 3 }));
      nudo.append(s);
    }

    // ---- huecos
    const lugares = sitios.map(([x, y], i) => {
      const s = lienzo(w, h);
      const borde = [[6, 6], [w - 6, 5], [w - 5, h - 6], [6, h - 5]];
      const p = [];
      borde.forEach((q, k) => p.push(...EP.trazo.seg(q, borde[(k + 1) % 4], 16)));
      pinta(s, EP.trazo.linea(p, 20 + i, 2.6) + 'Z', 2.6, '#8F7C99', '#EFE7F7', { 'stroke-dasharray': '8 7' });
      const lugar = el('div', { class: 'm-rueda-lugar', 'data-lugar': i, style: { left: x, top: y, width: w, height: h } }, s);
      return lugar;
    });
    ctx.zona.append(el('div', { class: 'm-rueda-entra', 'data-entra': true }, fondo, nudo));
    lugares.forEach((l) => ctx.zona.append(el('div', { class: 'm-rueda-entra', 'data-entra': true }, l)));

    // ---- piezas
    function pieza(i) {
      const p = paso.piezas[i];
      const texto = el('span', { class: 'm-rueda-texto' + (p.d ? '' : ' m-rueda-solo'), text: p.t });
      const cont = el('span', { class: 'm-rueda-cont' }, texto);
      const parche = EP.ui.parche({ ancho: w, alto: h, semilla: 31 + i * 6, costura: null, borde: 3.2, contenido: cont });
      const nodo = el('div', { class: 'm-rueda-pieza', 'data-pieza': i, style: { width: w, height: h } }, parche);
      return { i, nodo, cont, texto, p };
    }
    // el dibujo se ajusta a lo que deja el texto: renglones contados por largo (la letra puede no haber llegado aun)
    function viste(pz) {
      if (!pz.p.d) return;
      const renglones = pz.p.t.length > 19 ? 3 : pz.p.t.length > 11 ? 2 : 1;
      const bajo = h < 100;
      if (bajo) pz.cont.classList.add('m-rueda-bajo');
      const tam = Math.max(22, Math.min(56, h - renglones * (bajo ? 18 : 19) - (bajo ? 14 : 23)));
      pz.cont.prepend(EP.ui.dibujo(pz.p.d, { tam }));
    }

    const orden = ctx.azar.baraja([0, 1, 2, 3].filter((i) => i !== paso.fija));
    const ancho = ctx.medidas.ancho, sep = (ancho - 3 * w) / 4;
    const piezas = [];
    [paso.fija, ...puestas].forEach((i) => {
      const pz = pieza(i);
      lugares[i].append(pz.nodo);
      viste(pz);
      pz.puesta = true;
      piezas[i] = pz;
    });
    orden.forEach((i, k) => {
      if (puestas.includes(i)) return;
      const pz = pieza(i);
      const casa = el('div', { class: 'm-rueda-casa', style: { left: sep + k * (w + sep), top: Math.max(4, (ctx.altoBandeja - h) / 2 + 3), width: w, height: h } }, pz.nodo);
      ctx.bandeja.append(el('div', { class: 'm-rueda-entra', 'data-entra': true }, casa));
      viste(pz);
      pz.casa = casa;
      piezas[i] = pz;
      pz.gesto = EP.gestos.arrastrable(pz.nodo, {
        destinos: () => (acabado ? [] : lugares.filter((_, k2) => !piezas[k2].puesta)),
        alcance: 30,
        al: (destino) => {
          if (!destino || acabado) return false;
          const j = lugares.indexOf(destino);
          return j === i ? encaja(pz) : devuelve(pz);
        }
      });
    });

    function encaja(pz) {
      pz.puesta = true;
      puestas.push(pz.i);
      anota();
      const ultimo = [0, 1, 2, 3].every((i) => piezas[i].puesta);
      if (ultimo) acabado = true;
      pz.gesto.quitar();
      const v = anim.mudar(pz.nodo, lugares[pz.i], { ms: 320 });
      v.then(() => {
        sonar('tin');
        EP.ui.estrellas(pz.nodo, { n: 6, color: 'violeta' });
        return anim.fotogramas(pz.nodo, [{ escX: 1.12, escY: 0.88, en: 0.3 }, { escX: 0.96, escY: 1.04, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 330 });
      });
      vuelos.push(v);
      if (ultimo) Promise.all(vuelos).then(final);
      return true;
    }
    // no va ahi: la pieza se da la vuelta y regresa
    function devuelve(pz) {
      const p = EP.anim.leer(pz.nodo);
      sonar('soltar');
      ctx.fallo(undefined, { origen: pz.nodo });
      return anim.fotogramas(pz.nodo, [{ giro: -13, escX: 1, en: 0.2 }, { giro: 10, escX: 0.1, en: 0.55 }, { giro: -4, escX: -0.9, y: p.y - 6, en: 0.78 }, { giro: 0, escX: 1, y: p.y, en: 1 }], { ms: 520 }).then(() => false);
    }

    // ---- final: se encienden las flechas, una gota de tinta da la vuelta, las piezas saltan y el corro gira
    function final() {
      const n = flechas.length, tramo = 130;
      const gota = el('div', { class: 'm-rueda-gota' });
      ctx.zona.append(gota);
      const camino = [];
      flechas.forEach((f) => camino.push(...f.puntos));
      anim.pose(gota, { x: camino[0][0], y: camino[0][1], esc: 0.2 });
      anim.fotogramas(gota, camino.map((q, k) => ({ x: q[0], y: q[1], esc: k < camino.length - 1 ? 1 : 0.2, en: (k + 1) / (camino.length + 1), curva: 'linear' })), { ms: tramo * n + 40 }).then(() => gota.remove());
      flechas.forEach((f, i) => {
        f.luz.style.strokeDasharray = '1 2';
        f.luz.style.opacity = '1';
        anim.claves(f.luz, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms: tramo, espera: i * tramo, curva: 'vaiven' });
        anim.claves(f.luzPunta, [{ opacity: 0 }, { opacity: 1 }], { ms: 80, espera: (i + 1) * tramo - 60 });
      });
      for (let i = 0; i < 4; i++) {
        anim.espera(i * tramo).then(() => {
          sonar('gota');
          anim.fotogramas(piezas[i].nodo, [{ y: -14, escX: 0.95, escY: 1.07, en: 0.4 }, { y: 0, escX: 1.07, escY: 0.93, en: 0.75 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 340 });
        });
      }
      let fin = tramo * 4 + 40;
      if (cerrado) {
        anim.espera(fin).then(() => {
          // el corro da una vuelta entera; los textos siguen derechos. Los huecos se borran para que ninguno tape
          lugares.forEach((l) => anim.claves(l.querySelector('svg'), [{ opacity: 1 }, { opacity: 0 }], { ms: 100 }));
          const N = 24;
          piezas.forEach((pz, i) => {
            const cuadros = [];
            for (let k = 1; k <= N; k++) {
              const t = k / N, s = t * t * (3 - 2 * t) * 4, j = Math.min(3, Math.floor(s)), u = s - j;
              const p = sitios[(i + j) % 4], q = sitios[(i + j + 1) % 4];
              cuadros.push({ x: p[0] + (q[0] - p[0]) * u - sitios[i][0], y: p[1] + (q[1] - p[1]) * u - sitios[i][1], en: t, curva: 'linear' });
            }
            anim.fotogramas(pz.nodo, cuadros, { ms: 600 });
          });
        });
        fin += 620;
      } else {
        anim.espera(fin - 140).then(() => anim.fotogramas(nudo, [{ esc: 1.4, giro: -18, en: 0.4 }, { esc: 0.95, giro: 8, en: 0.7 }, { esc: 1, giro: 0, en: 1 }], { ms: 500 }));
        fin += 250;
      }
      anim.espera(fin).then(() => ctx.acierto({ origen: piezas[3].nodo }));
    }

    const enBandeja = () => orden.filter((i) => !piezas[i].puesta);
    const gesto = (i, j) => ({ tipo: 'arrastrar', de: piezas[i].nodo, a: lugares[j] });
    return {
      jugadas: () => enBandeja().sort((p, q) => p - q).map((i) => gesto(i, i)),
      jugadaMala() {
        const q = enBandeja();
        if (q.length < 2) return null;
        return [gesto(q[0], q[1])];
      },
      demo() {
        const q = enBandeja();
        // del monton al centro del corro: ensena el gesto sin decir el sitio
        if (!q.length) return null;
        const r = ctx.zona.getBoundingClientRect(), j = document.getElementById('juego').getBoundingClientRect();
        return { tipo: 'arrastrar', de: piezas[q[0]].nodo, a: [r.left - j.left + W / 2, r.top - j.top + cy] };
      }
    };
  }

  EP.mecanica('rueda', {
    asignatura: 'medio',
    fondo: () => 'papel',
    bandeja: (paso, medidas) => (medidas.alto < 600 ? 100 : 124),
    validar(paso, util) {
      const malo = [];
      if (!Array.isArray(paso.piezas) || paso.piezas.length !== 4) return ['tienen que ser cuatro piezas'];
      if (!(paso.fija >= 0 && paso.fija <= 3)) malo.push('fija fuera de 0..3');
      if (new Set(paso.piezas.map((p) => p.t)).size !== 4) malo.push('textos repetidos: no habria una sola solucion');
      for (const p of paso.piezas) {
        if (!p.t || p.t.length > 28) malo.push('texto vacio o demasiado largo: ' + p.t);
        if (p.d && !util.dibujo(p.d)) malo.push('falta el dibujo ' + p.d);
      }
      return malo;
    },
    montar
  });
})();
