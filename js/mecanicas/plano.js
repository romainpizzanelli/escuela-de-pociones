// plano: un mapa en papel viejo de 5 x 4 casillas. Andar paso a paso, la brujula, el puente, el camino mas corto.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };
  const nombreDe = (paso, d) => (paso.nombres && paso.nombres[d]) || EP.datos.nombres[d] || d;
  const COLS = 5, FILAS = 4, FRANJA = 56;
  const DIR = { derecha: [1, 0], izquierda: [-1, 0], arriba: [0, -1], abajo: [0, 1], este: [1, 0], oeste: [-1, 0], norte: [0, -1], sur: [0, 1] };
  const igual = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
  const vale = (c) => c[0] >= 0 && c[0] < COLS && c[1] >= 0 && c[1] < FILAS;
  const esta = (lista, c) => (lista || []).some((q) => igual(q, c));
  const mojado = (mapa, c) => esta(mapa.agua, c) && !igual(mapa.puente, c);
  const tocar = (en) => ({ tipo: 'tocar', en });
  // las casillas de cada cosa: una o una lista
  const sitiosDe = (v) => (Array.isArray(v[0]) ? v : [v]);
  const porRuta = (paso) => {
    const p = [paso.inicio];
    for (const [d, n] of paso.ruta) for (let i = 0; i < n; i++) { const a = p[p.length - 1]; p.push([a[0] + DIR[d][0], a[1] + DIR[d][1]]); }
    return p;
  };
  // camino mas corto sin mojarse (y sin bosque si se puede)
  function buscaCamino(mapa, de, a, sinBosque) {
    const clave = (c) => c[0] + ',' + c[1];
    const visto = new Map([[clave(de), null]]), cola = [de];
    while (cola.length) {
      const c = cola.shift();
      if (igual(c, a)) break;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const q = [c[0] + dx, c[1] + dy];
        if (!vale(q) || visto.has(clave(q)) || mojado(mapa, q) || (sinBosque && esta(mapa.bosque, q))) continue;
        visto.set(clave(q), c);
        cola.push(q);
      }
    }
    if (!visto.has(clave(a))) return sinBosque ? buscaCamino(mapa, de, a, false) : [];
    const camino = [];
    for (let c = a; c && !igual(c, de); c = visto.get(clave(c))) camino.unshift(c);
    return camino;
  }

  const lienzo = (w, h, clase) => el('svg', { class: 'ep-suelta ' + (clase || ''), width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  const pinta = (svg, d, relleno, ancho = 3, color = '#0A070C', extra = {}) => {
    const c = el('path', Object.assign({ d, fill: relleno, stroke: ancho ? color : 'none', 'stroke-width': ancho, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, extra));
    svg.append(c);
    return c;
  };
  const poli = (puntos, semilla, amp = 2.4) => {
    const p = [];
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1], b = puntos[i];
      p.push(...EP.trazo.seg(a, b, Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7))));
    }
    return EP.trazo.linea(p, semilla, amp);
  };

  // rosa de los vientos: N arriba, S abajo, E a la derecha, O a la izquierda
  function rosa() {
    const s = lienzo(96, FRANJA, 'm-plano-rosa');
    const cx = 48, cy = 28;
    const punta = (dx, dy, l) => `M${cx + dx * l} ${cy + dy * l}L${cx + dy * 4} ${cy - dx * 4}L${cx - dy * 4} ${cy + dx * 4}Z`;
    s.append(el('circle', { cx, cy, r: 9, fill: '#D9C9EC', stroke: '#0A070C', 'stroke-width': 2 }));
    pinta(s, punta(0, 1, 12) + punta(1, 0, 26) + punta(-1, 0, 26), '#FBFAFC', 2);
    pinta(s, punta(0, -1, 13), '#40264F', 2);
    s.append(el('circle', { cx, cy, r: 3, fill: '#0A070C' }));
    for (const [t, x, y] of [['N', cx, 13], ['S', cx, 56], ['E', cx + 38, 34], ['O', cx - 38, 34]]) s.append(el('text', { x, y, class: 'm-plano-letra', 'text-anchor': 'middle', text: t }));
    return s;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, avisos = EP.datos.avisos.plano;
    // el camino corto no lleva brujula ni boton arriba: el mapa aprovecha la franja
    const franja = paso.modo === 'corto' ? 8 : FRANJA;
    // casillas anchas cuando el movil es bajo: asi caben los nombres
    const cw = Math.floor((W - 2) / COLS), ch = Math.min(cw, Math.floor((H - franja - 14) / FILAS)), c = Math.min(cw, ch);
    const ox = (W - COLS * cw) / 2, oy = franja + Math.max(10, (H - franja - FILAS * ch) / 2);
    const centro = (q) => [ox + (q[0] + 0.5) * cw, oy + (q[1] + 0.5) * ch];
    const tamCosa = Math.max(34, Math.min(44, ch - 17)), tamFicha = Math.max(38, Math.min(48, c - 10));

    let orden = ctx.orden;
    const firma = () => JSON.stringify(paso.mapa);
    const guardado = ctx.memoria.plano;
    const mismoPaso = guardado && guardado.paso === orden;
    const mismoMapa = guardado && guardado.mapa === firma();
    // huellas: la estela recorrida, casilla a casilla
    let pos = mismoMapa ? guardado.pos : null;
    let estela = mismoPaso && guardado.estela ? guardado.estela.slice() : [];
    const contados = mismoPaso && guardado.contados ? guardado.contados.slice() : [];
    let andando = false, acabado = false, dedo = null;
    const anota = () => { ctx.memoria.plano = { paso: orden, mapa: firma(), pos, estela, contados }; };

    // ---- la franja de arriba: brujula y "un paso atras"
    const rosaCaja = el('div', { class: 'm-plano-entra', 'data-entra': true }, el('div', { class: 'm-plano-rosacaja' }, rosa()));
    const atras = EP.ui.boton(avisos.atras, { tipo: 'suave', ancho: 164, alto: 46, semilla: 33, al: () => unPasoAtras() });
    atras.classList.add('m-plano-atras');
    Object.assign(atras.style, { position: 'absolute', left: (W - 164) + 'px', top: '2px' });
    const atrasCaja = el('div', { class: 'm-plano-entra', 'data-entra': true }, atras);

    // ---- la hoja del mapa y la ficha
    const hoja = el('div', { class: 'm-plano-hoja', style: { width: W, height: H, transformOrigin: `${W / 2}px ${oy + 2 * ch}px` } });
    const rejilla = el('div', { class: 'm-plano-rejilla', style: { left: ox, top: oy, width: COLS * cw, height: FILAS * ch } });
    const marcas = el('div', { class: 'm-plano-capa' });
    ctx.zona.append(el('div', { class: 'm-plano-entra', 'data-entra': true }, hoja), rejilla, el('div', { class: 'm-plano-entra', 'data-entra': true }, marcas), rosaCaja, atrasCaja);
    let pasos = null, hilos = null, numeros = null;
    const casillas = [];
    for (let y = 0; y < FILAS; y++) {
      for (let x = 0; x < COLS; x++) {
        const b = el('div', { class: 'm-plano-casilla', 'data-casilla': x + ',' + y, style: { left: x * cw, top: y * ch, width: cw, height: ch } });
        rejilla.append(b);
        casillas.push(b);
      }
    }
    const casilla = (q) => casillas[q[1] * COLS + q[0]];

    let ficha = null, fichaVivo = null, fichaDibujo = null;
    function creaFicha() {
      const d = paso.ficha || 'sombrero_bruja';
      if (ficha && fichaDibujo === d) return;
      if (ficha) ficha.remove();
      fichaDibujo = d;
      fichaVivo = el('div', { class: 'm-plano-vivo' }, EP.ui.dibujo(d, { tam: tamFicha }));
      ficha = el('div', { class: 'm-plano-ficha', style: { left: -tamFicha / 2, top: -tamFicha / 2, width: tamFicha, height: tamFicha } }, fichaVivo);
      marcas.append(ficha);
    }
    const cosasEn = (q) => Object.values(paso.mapa.cosas).some((v) => esta(sitiosDe(v), q));
    // encima de una casilla con algo, la ficha se pone en la esquina para no taparlo
    function poseEn(q) {
      const [x, y] = centro(q);
      return cosasEn(q) ? { x: x + cw * 0.2, y: y - ch * 0.24, esc: 0.78 } : { x, y: y - 3, esc: 1 };
    }

    // ---- dibujar la hoja
    function dibuja() {
      const mapa = paso.mapa;
      hoja.replaceChildren();
      const papel = lienzo(W, H);
      const x0 = ox - 7, y0 = oy - 7, x1 = ox + COLS * cw + 7, y1 = oy + FILAS * ch + 7;
      const borde = [];
      const rn = EP.trazo.rnd(19);
      const lado = (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / n, j = i ? rn() * 6 - 3 : 0; borde.push([a[0] + (b[0] - a[0]) * t + (a[0] === b[0] ? j : 0), a[1] + (b[1] - a[1]) * t + (a[1] === b[1] ? j : 0)]); } };
      lado([x0, y0], [x1, y0], 14); lado([x1, y0], [x1, y1], 11); lado([x1, y1], [x0, y1], 14); lado([x0, y1], [x0, y0], 11);
      borde.push(borde[0]);
      pinta(papel, poli(borde, 3) + 'Z', '#F3EEF9', 3.4);
      for (const [fx, fy, r] of [[0.12, 0.1, 9], [0.86, 0.82, 13], [0.62, 0.06, 5], [0.07, 0.72, 6]]) papel.append(el('circle', { cx: x0 + (x1 - x0) * fx, cy: y0 + (y1 - y0) * fy, r, fill: '#E4DAF0' }));
      for (let y = 0; y < FILAS; y++) {
        for (let x = 0; x < COLS; x++) {
          const q = [x, y], px = ox + x * cw, py = oy + y * ch;
          if (esta(mapa.agua, q) || igual(mapa.puente, q)) {
            pinta(papel, poli([[px + 2, py - 1], [px + cw - 2, py - 1], [px + cw - 2, py + ch + 1], [px + 2, py + ch + 1], [px + 2, py - 1]], 5 + x + y, 3) + 'Z', '#D9C9EC', 0);
            for (const lx of [px + 2, px + cw - 2]) pinta(papel, poli([[lx, py], [lx, py + ch]], 8 + x + y, 3), 'none', 2.6, '#8E68CF');
            for (const [dx, dy] of [[0.18, 0.2], [0.42, 0.52], [0.14, 0.84]]) pinta(papel, `M${px + cw * dx} ${py + ch * dy}q${cw * 0.11} -6 ${cw * 0.22} 0t${cw * 0.22} 0`, 'none', 2.2, '#8E68CF');
          }
          if (esta(mapa.bosque, q)) pinta(papel, poli([[px + 3, py + 3], [px + cw - 3, py + 3], [px + cw - 3, py + ch - 3], [px + 3, py + ch - 3], [px + 3, py + 3]], 6 + x * 3 + y, 4) + 'Z', '#D9C9EC', 0);
          pinta(papel, `M${px + 2} ${py + 2}H${px + cw - 2}V${py + ch - 2}H${px + 2}Z`, 'none', 1.5, '#B79BE0', { 'stroke-dasharray': '5 6' });
        }
      }
      hoja.append(papel);
      hilos = lienzo(W, H);
      pasos = lienzo(W, H);
      hoja.append(hilos, pasos);
      const pon = (dib, x, y, tam, clase) => {
        const d = EP.ui.dibujo(dib, { tam });
        d.classList.add(clase);
        Object.assign(d.style, { left: (x - tam / 2) + 'px', top: (y - tam / 2) + 'px' });
        hoja.append(d);
        return d;
      };
      for (const q of mapa.bosque || []) {
        const [x, y] = centro(q), t = Math.round(c * 0.52);
        pon('arbol', x - cw * 0.22, y - ch * 0.14, t, 'm-plano-arbol');
        pon('arbol', x + cw * 0.23, y - ch * 0.05, t, 'm-plano-arbol');
        pon('arbol', x - cw * 0.03, y + ch * 0.21, t, 'm-plano-arbol');
      }
      if (mapa.puente) { const [x, y] = centro(mapa.puente); pon('puente_mapa', x, y - 2, c + 6, 'm-plano-puente'); }
      for (const [d, v] of Object.entries(mapa.cosas)) {
        for (const q of sitiosDe(v)) {
          const [x] = centro(q), top = oy + q[1] * ch;
          pon(d, x, top + (ch - 15) / 2 + 1, tamCosa, 'm-plano-cosa');
          hoja.append(el('span', { class: 'm-plano-nombre', style: { left: x - 45, top: top + ch - 18 } }, el('span', { text: nombreDe(paso, d) })));
        }
      }
      numeros = el('div', { class: 'm-plano-capa' });
      hoja.append(numeros);
    }

    // huellas de un paso: raya punteada y dos pisadas
    function huella(a, b) {
      const [x0, y0] = centro(a), [x1, y1] = centro(b);
      const g = el('g', { class: 'm-plano-huella' });
      const largoPaso = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / largoPaso, uy = (y1 - y0) / largoPaso, giro = Math.atan2(uy, ux) * 180 / Math.PI;
      g.append(el('path', { d: `M${x0 + ux * 8} ${y0 + uy * 8}L${x1 - ux * 8} ${y1 - uy * 8}`, fill: 'none', stroke: '#8F7C99', 'stroke-width': 2, 'stroke-dasharray': '3 6', 'stroke-linecap': 'round' }));
      for (const [t, s] of [[0.38, -1], [0.66, 1]]) {
        const x = x0 + (x1 - x0) * t - uy * 5 * s, y = y0 + (y1 - y0) * t + ux * 5 * s;
        g.append(el('ellipse', { cx: x, cy: y, rx: 5.5, ry: 3.4, fill: '#40264F', transform: `rotate(${giro} ${x} ${y})` }));
      }
      pasos.append(g);
      anim.claves(g, [{ opacity: 0 }, { opacity: 1 }], { ms: 180 });
    }
    function borraHuellas() {
      Array.from(pasos.children).forEach((g) => anim.claves(g, [{ opacity: 1 }, { opacity: 0 }], { ms: 260 }).then(() => g.remove()));
      estela = [];
    }

    const aplasta = () => anim.fotogramas(fichaVivo, [{ escX: 1.18, escY: 0.82, en: 0.25 }, { escX: 0.95, escY: 1.06, en: 0.6 }, { escX: 1, escY: 1, en: 1 }], { ms: 240 });
    function salta(q, ms = 230, alto = c * 0.34) {
      sonar('soltar');
      return anim.volar(ficha, poseEn(q), { ms, alto, curva: 'vaiven' }).then(() => { aplasta(); });
    }
    function chapuzon(q) {
      const [x, y] = centro(q);
      for (let i = 0; i < 7; i++) {
        const g = el('div', { class: 'm-plano-gota', style: { left: x - 4, top: y - 4 } });
        marcas.append(g);
        anim.volar(g, { x: (i - 3) * 10, y: 10 + (i % 2) * 5, op: 0, esc: 0.5 }, { ms: 430, alto: 26 + (i % 3) * 10, curva: 'vaiven' }).then(() => g.remove());
      }
    }
    function bandera(q, sobreFicha) {
      const [x, y] = centro(q);
      const s = lienzo(36, 44, 'm-plano-mastil');
      pinta(s, poli([[8, 42], [8, 4]], 4, 1.4), 'none', 4);
      pinta(s, poli([[9, 5], [33, 12], [9, 22], [9, 5]], 6, 1.6) + 'Z', '#8E68CF', 3);
      const b = el('div', { class: 'm-plano-bandera', style: { left: x - (sobreFicha ? cw * 0.4 : 8), top: y - 36 } }, s);
      marcas.append(b);
      anim.pose(b, { escY: 0.05, escX: 0.6 });
      anim.a(b, { escY: 1, escX: 1 }, { ms: 500, curva: 'gelatina' });
      sonar('brillo');
      EP.ui.estrellas(b, { n: 8, color: 'violeta' });
      return b;
    }

    // ---- andar
    function enLinea(a, b) {
      if (a[0] !== b[0] && a[1] !== b[1]) return [];
      const n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      return Array.from({ length: n }, (_, i) => [a[0] + Math.sign(b[0] - a[0]) * (i + 1), a[1] + Math.sign(b[1] - a[1]) * (i + 1)]);
    }
    const andable = () => paso.modo === 'ruta' || paso.modo === 'ir';
    function anda(camino) {
      if (!camino.length) { andando = false; anota(); if (dedo && dedo.destino && !igual(dedo.destino, pos)) va(dedo.destino); return undefined; }
      andando = true;
      const q = camino[0], de = pos;
      const clave = mojado(paso.mapa, q) ? 'agua' : paso.sin === 'bosque' && esta(paso.mapa.bosque, q) ? 'bosque' : null;
      if (clave) {
        if (dedo) dedo.destino = null;
        salta(q).then(() => {
          if (clave === 'agua') { sonar('gota'); chapuzon(q); anim.fotogramas(fichaVivo, [{ y: 16, giro: -20, en: 0.5 }, { y: 0, giro: 0, en: 1 }], { ms: 320 }); }
          return anim.espera(clave === 'agua' ? 320 : 200);
        }).then(() => salta(de)).then(() => {
          andando = false;
          ctx.fallo(clave, { origen: casilla(q) });
        });
        return undefined;
      }
      pos = q;
      estela.push([de, q]);
      huella(de, q);
      return salta(q).then(() => anda(camino.slice(1)));
    }
    function va(q) {
      if (acabado || andando || !pos) return;
      const camino = enLinea(pos, q);
      if (!camino.length) {
        if (!igual(pos, q)) { anim.fotogramas(fichaVivo, [{ giro: -14, en: 0.25 }, { giro: 12, en: 0.55 }, { giro: -6, en: 0.8 }, { giro: 0, en: 1 }], { ms: 360 }); if (dedo) dedo.destino = null; }
        return;
      }
      ctx.toca();
      anda(camino);
    }
    function unPasoAtras() {
      if (acabado || andando || !andable() || !estela.length) return;
      ctx.toca();
      const [de] = estela.pop();
      pos = de;
      anota();
      const g = pasos.lastElementChild;
      if (g) anim.claves(g, [{ opacity: 1 }, { opacity: 0 }], { ms: 180 }).then(() => g.remove());
      andando = true;
      salta(de).then(() => { andando = false; });
    }

    // ---- "Aqui es"
    function aqui() {
      if (acabado || andando) return;
      if (igual(pos, paso.meta)) {
        acabado = true;
        bandera(pos, true);
        anim.fotogramas(fichaVivo, [{ y: -16, en: 0.3 }, { y: 0, escY: 0.85, escX: 1.15, en: 0.55 }, { y: -8, escY: 1.05, escX: 0.96, en: 0.75 }, { y: 0, escY: 1, escX: 1, en: 1 }], { ms: 700 });
        anim.espera(750).then(() => ctx.acierto({ origen: ficha }));
        return;
      }
      andando = true;
      ctx.fallo(paso.modo === 'ir' ? 'llegada_ir' : 'llegada', { origen: ficha }).then(() => {
        // vuelve andando a la salida por donde vino
        const vuelta = estela.slice().reverse().map(([a]) => a);
        borraHuellas();
        const sigue = (i) => (i >= vuelta.length ? null : salta(vuelta[i], 170).then(() => sigue(i + 1)));
        pos = paso.inicio;
        anota();
        Promise.resolve(sigue(0)).then(() => (vuelta.length ? undefined : salta(pos))).then(() => { andando = false; });
      });
    }

    // ---- tocar una casilla
    function elige(q) {
      if (acabado || andando) return;
      ctx.toca();
      if (!igual(q, paso.bien)) {
        const marco = el('div', { class: 'm-plano-marco', style: { left: ox + q[0] * cw + 3, top: oy + q[1] * ch + 3, width: cw - 6, height: ch - 6 } });
        marcas.append(marco);
        andando = true;
        anim.fotogramas(marco, [{ x: -6, giro: -5, en: 0.2 }, { x: 6, giro: 5, en: 0.45 }, { x: -4, giro: -3, en: 0.7 }, { x: 0, giro: 0, en: 1 }], { ms: 420 })
          .then(() => anim.a(marco, { y: 12, op: 0 }, { ms: 200, curva: 'salida' }))
          .then(() => { marco.remove(); andando = false; ctx.fallo(undefined, { origen: casilla(q) }); });
        return;
      }
      acabado = true;
      sonar('tin');
      if (pos) {
        const camino = buscaCamino(paso.mapa, pos, q, true);
        const corre = (i) => {
          if (i >= camino.length) return Promise.resolve();
          huella(pos, camino[i]);
          pos = camino[i];
          return salta(pos, 150).then(() => corre(i + 1));
        };
        corre(0).then(() => {
          anota();
          EP.ui.estrellas(ficha, { n: 8, color: 'violeta' });
          anim.fotogramas(fichaVivo, [{ y: -14, en: 0.4 }, { y: 0, escY: 0.86, en: 0.7 }, { y: 0, escY: 1, en: 1 }], { ms: 450 });
          return anim.espera(480);
        }).then(() => ctx.acierto({ origen: casilla(q) }));
        return;
      }
      bandera(q, false);
      anim.espera(750).then(() => ctx.acierto({ origen: casilla(q) }));
    }

    // ---- el camino mas corto
    const DESVIO = { rojo: -7, azul: 0, amarillo: 7 };
    const ESQUINA = { rojo: [0.2, 0.22], azul: [0.8, 0.22], amarillo: [0.2, 0.6] };
    const colores = () => Object.keys(paso.caminos || {});
    let botones = new Map(), barra = null;
    function hiloD(color) {
      const d = DESVIO[color] || 0;
      return poli(paso.caminos[color].map((q) => { const [x, y] = centro(q); return [x + d, y + d]; }), 12 + d, 2.2);
    }
    function dibujaHilos() {
      for (const color of colores()) {
        const d = hiloD(color);
        const g = el('g', {});
        pinta(g, d, 'none', 7.5);
        pinta(g, d, 'none', 4, EP.colores[color].base);
        hilos.append(g);
      }
    }
    function numero(color, i, q) {
      const [dx, dy] = ESQUINA[color] || [0.5, 0.5];
      const n = el('span', { class: 'm-plano-numero', text: i, style: { left: ox + (q[0] + dx) * cw - 12, top: oy + (q[1] + dy) * ch - 12, borderColor: EP.colores[color].base } });
      numeros.append(n);
      return n;
    }
    function escoge(color) {
      if (acabado || andando) return;
      ctx.toca();
      andando = true;
      const camino = paso.caminos[color];
      const nuevo = !contados.includes(color);
      if (nuevo) contados.push(color);
      anota();
      numeros.querySelectorAll('[data-color="' + color + '"]').forEach((n) => n.remove());
      const sigue = (i) => {
        if (i >= camino.length) return Promise.resolve();
        return salta(camino[i], 190).then(() => {
          const n = numero(color, i, camino[i]);
          n.dataset.color = color;
          anim.pose(n, { esc: 0.3 });
          anim.a(n, { esc: 1 }, { ms: 300, curva: 'gelatina' });
          sonar('toque');
          return sigue(i + 1);
        });
      };
      const largo = (k) => paso.caminos[k].length;
      sigue(1).then(() => {
        if (colores().every((k) => k === color || largo(color) < largo(k))) {
          acabado = true;
          pos = paso.meta;
          anota();
          bandera(paso.meta, true);
          anim.espera(700).then(() => ctx.acierto({ origen: ficha }));
          return;
        }
        ctx.fallo('largo', { origen: botones.get(color) }).then(() => salta(paso.inicio, 420, c)).then(() => { andando = false; });
      });
    }
    function montaBotones() {
      if (paso.modo !== 'corto' || !ctx.bandeja) return;
      const lista = colores(), aw = ctx.medidas.ancho, w = Math.min(112, Math.floor((aw - 32) / lista.length));
      barra = el('div', { class: 'm-plano-entra', 'data-entra': true });
      lista.forEach((color, i) => {
        const s = lienzo(w - 24, 16);
        const d = EP.trazo.linea(EP.trazo.quad([4, 9], [(w - 24) * 0.3, -2], [(w - 24) / 2, 8], 10).concat(EP.trazo.quad([(w - 24) / 2, 8], [(w - 24) * 0.72, 18], [w - 28, 6], 10)), 3 + i, 1.6);
        pinta(s, d, 'none', 7.5);
        pinta(s, d, 'none', 4, EP.colores[color].base);
        const cont = el('span', { class: 'm-plano-color' }, el('span', { text: color.charAt(0).toUpperCase() + color.slice(1) }), s);
        const b = el('button', { type: 'button', class: 'm-plano-boton', 'data-color': color, style: { left: aw * (i + 0.5) / lista.length - w / 2, top: Math.max(6, (ctx.altoBandeja - 66) / 2 + 4), width: w, height: 66 } },
          EP.ui.parche({ ancho: w, alto: 66, semilla: 51 + i * 7, costura: null, borde: 3, contenido: cont }));
        EP.gestos.tocar(b, () => escoge(color));
        botones.set(color, b);
        barra.append(b);
      });
      ctx.bandeja.append(barra);
    }

    // ---- poner el paso: lo que se ve segun el modo
    let listo = null;
    function ajustaModo() {
      rosaCaja.style.display = paso.brujula ? '' : 'none';
      atrasCaja.style.display = andable() ? '' : 'none';
      if (andable() && !listo) listo = ctx.listo(aqui, avisos.aqui);
      if (!andable() && listo) { listo.quitar(); listo = null; }
    }
    function coloca(animado) {
      if (paso.modo === 'tocar') {
        if (!pos) { if (ficha) ficha.style.display = 'none'; return Promise.resolve(); }
        creaFicha();
        ficha.style.display = '';
        anim.pose(ficha, poseEn(pos));
        return Promise.resolve();
      }
      creaFicha();
      ficha.style.display = '';
      const meta = (mismoPaso && animado === null && pos) || paso.inicio;
      if (pos && igual(pos, meta)) { anim.pose(ficha, poseEn(pos)); return Promise.resolve(); }
      const desde = pos ? poseEn(pos) : Object.assign({}, poseEn(meta), { y: poseEn(meta).y - 70 });
      anim.pose(ficha, desde);
      pos = meta;
      anota();
      andando = true;
      return anim.espera(animado || 250).then(() => salta(meta, 460, 44)).then(() => { andando = false; });
    }

    dibuja();
    if (paso.modo === 'corto') dibujaHilos();
    ajustaModo();
    montaBotones();
    // otra vez el mismo paso (se ha girado el movil): todo como estaba
    estela.forEach(([a, b]) => huella(a, b));
    for (const color of contados) paso.caminos[color].forEach((q, i) => { if (i) numero(color, i, q).dataset.color = color; });
    if (guardado && !mismoMapa) {
      // otro mapa: la hoja nueva se despliega
      anim.pose(hoja, { escX: 0.06 });
      anim.a(hoja, { escX: 1 }, { ms: 480, curva: 'suave', espera: 80 });
    }
    coloca(mismoPaso ? null : 420);

    // ---- el dedo sobre el mapa: tocar una casilla o llevar la ficha
    const casillaEn = (p) => [Math.max(0, Math.min(COLS - 1, Math.floor(p[0] / cw))), Math.max(0, Math.min(FILAS - 1, Math.floor(p[1] / ch)))];
    EP.gestos.trazo(rejilla, {
      alEmpezar(p) {
        const q = casillaEn(p);
        dedo = { p0: p, q, lleva: andable() && igual(q, pos), movido: false, destino: null };
      },
      alMover(p) {
        if (!dedo) return;
        if (Math.hypot(p[0] - dedo.p0[0], p[1] - dedo.p0[1]) > 10) dedo.movido = true;
        if (!dedo.lleva) return;
        const q = casillaEn(p);
        if (!dedo.destino || !igual(q, dedo.destino)) {
          dedo.destino = q;
          // solo a la casilla de al lado o en linea recta: nunca en diagonal
          if (!andando && !igual(q, pos) && (q[0] === pos[0] || q[1] === pos[1])) va(q);
        }
      },
      alTerminar() {
        const d = dedo;
        dedo = null;
        if (!d || d.movido) return;
        if (andable()) va(d.q);
        else if (paso.modo === 'tocar') { sonar('toque'); elige(d.q); }
      }
    });

    // ---- gestos para el sapo y las pruebas
    function ruta() {
      if (paso.modo === 'ruta') {
        const r = porRuta(paso);
        const sigueLa = estela.length < r.length && estela.every(([a, b], i) => igual(a, r[i]) && igual(b, r[i + 1])) && igual(pos, r[estela.length]);
        if (sigueLa) return r.slice(estela.length + 1);
      }
      return buscaCamino(paso.mapa, pos, paso.meta, paso.sin === 'bosque');
    }
    const otra = (q) => {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const p = [q[0] + dx, q[1] + dy];
        if (vale(p) && !mojado(paso.mapa, p) && !(paso.sin === 'bosque' && esta(paso.mapa.bosque, p))) return p;
      }
      return null;
    };
    const api = {
      jugadas() {
        if (acabado) return [];
        if (paso.modo === 'tocar') return [tocar(casilla(paso.bien))];
        if (paso.modo === 'corto') return [tocar(botones.get(paso.bien))];
        return ruta().map((q) => tocar(casilla(q))).concat([tocar(listo.el)]);
      },
      jugadaMala() {
        if (acabado) return null;
        if (paso.modo === 'tocar') return [tocar(casilla(otra(paso.bien) || [0, 0]))];
        if (paso.modo === 'corto') return [tocar(botones.get(colores().find((k) => k !== paso.bien)))];
        if (!igual(pos, paso.meta)) return [tocar(listo.el)];
        return [tocar(casilla(otra(pos))), tocar(listo.el)];
      },
      demo() {
        if (paso.modo === 'tocar') return tocar(casilla(otra(paso.bien) || [0, 0]));
        if (paso.modo === 'corto') return tocar(botones.get(colores().find((k) => k !== paso.bien)));
        // una casilla de al lado que no es la primera del camino
        const primera = ruta()[0];
        const q = [[1, 0], [0, -1], [-1, 0], [0, 1]].map(([dx, dy]) => [pos[0] + dx, pos[1] + dy]).find((p) => vale(p) && !igual(p, primera) && !mojado(paso.mapa, p));
        return tocar(casilla(q || primera));
      },
      siguiente(nuevo) {
        // si cambia la bandeja, la carcasa monta el paso de nuevo (con la memoria)
        if ((nuevo.modo === 'corto') !== (paso.modo === 'corto') || nuevo.modo === 'corto') return false;
        const igualMapa = JSON.stringify(nuevo.mapa) === firma();
        marcas.querySelectorAll('.m-plano-bandera').forEach((b) => anim.a(b, { escY: 0.05, op: 0 }, { ms: 220, curva: 'salida' }).then(() => b.remove()));
        borraHuellas();
        paso = nuevo;
        orden++;
        acabado = false;
        contados.length = 0;
        ajustaModo();
        if (igualMapa) {
          anota();
          coloca(120);
          return true;
        }
        pos = null;
        if (ficha) anim.a(ficha, { op: 0 }, { ms: 180 });
        andando = true;
        anim.a(hoja, { escX: 0.06, op: 0 }, { ms: 240, curva: 'salida' }).then(() => {
          dibuja();
          andando = false;
          anim.a(hoja, { escX: 1, op: 1 }, { ms: 440, curva: 'suave' });
          if (ficha) anim.pose(ficha, { op: 1 });
          anota();
          coloca(300);
        });
        return true;
      }
    };
    return api;
  }

  EP.mecanica('plano', {
    asignatura: 'medio',
    fondo: () => 'papel',
    bandeja: (paso) => (paso.modo === 'corto' ? 84 : 0),
    modo: (paso) => paso.modo,
    validar(paso, util) {
      const malo = [];
      if (!paso.mapa || !paso.mapa.cosas) return ['falta el mapa'];
      if (!['ruta', 'ir', 'tocar', 'corto'].includes(paso.modo)) return ['modo desconocido: ' + paso.modo];
      const mapa = paso.mapa;
      const todas = [...(mapa.agua || []), ...(mapa.bosque || []), ...(mapa.puente ? [mapa.puente] : [])];
      for (const [d, v] of Object.entries(mapa.cosas)) {
        if (!util.dibujo(d)) malo.push('falta el dibujo ' + d);
        if (!nombreDe(paso, d)) malo.push('falta el nombre de ' + d);
        todas.push(...sitiosDe(v));
      }
      for (const k of ['inicio', 'meta', 'bien']) if (Array.isArray(paso[k])) todas.push(paso[k]);
      if (todas.some((q) => !vale(q))) return malo.concat('hay casillas fuera del mapa');
      if (paso.ficha && !util.dibujo(paso.ficha)) malo.push('falta el dibujo ' + paso.ficha);
      if (paso.modo === 'tocar') { if (!paso.bien) malo.push('falta bien'); return malo; }
      if (!paso.inicio || !paso.meta) return malo.concat('faltan inicio o meta');
      if (paso.modo === 'ruta') {
        if (paso.ruta.some(([d, n]) => !DIR[d] || !(n > 0))) return malo.concat('ruta mal escrita');
        const r = porRuta(paso);
        if (r.some((q) => !vale(q) || mojado(mapa, q))) malo.push('la ruta se sale o se moja');
        if (!igual(r[r.length - 1], paso.meta)) malo.push('la ruta no llega a la meta');
      }
      if (paso.modo === 'ir') {
        const camino = buscaCamino(mapa, paso.inicio, paso.meta, paso.sin === 'bosque');
        if (!camino.length) malo.push('no se puede llegar');
        if (paso.sin === 'bosque' && camino.some((q) => esta(mapa.bosque, q))) malo.push('no se puede llegar sin pisar el bosque');
      }
      if (paso.modo === 'corto') {
        const c = paso.caminos || {};
        if (!c[paso.bien]) return malo.concat('bien no es un camino');
        for (const [color, p] of Object.entries(c)) {
          if (!EP.colores[color]) malo.push('color desconocido: ' + color);
          if (!igual(p[0], paso.inicio) || !igual(p[p.length - 1], paso.meta)) malo.push(color + ' no va de inicio a meta');
          if (p.some((q, i) => !vale(q) || (i && Math.abs(q[0] - p[i - 1][0]) + Math.abs(q[1] - p[i - 1][1]) !== 1))) malo.push(color + ' salta casillas');
          if (color !== paso.bien && p.length <= c[paso.bien].length) malo.push(color + ' no es mas largo que ' + paso.bien);
        }
      }
      return malo;
    },
    montar
  });
})();
