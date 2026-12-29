// buscar (pantalla aprobada 3): una estanteria que se recorre con el dedo, dos baldas, un jardin, un tanque de agua y el mar.
// Rodear con tinta violeta lo que se busca; en el agua y en el mar, probar y ver que pasa.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const nombreDe = (paso, d) => (paso.nombres && paso.nombres[d]) || EP.datos.nombres[d] || d;
  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };
  const tocar = (en) => ({ tipo: 'tocar', en });
  const lista = (p) => p.join(',');

  // anillo a mano alzada: una vuelta y un poco mas, con las puntas cruzadas
  function anillo(cx, cy, rx, ry, semilla, desde = -1.9, vuelta = 6.75) {
    const n = 46, p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = desde + t * vuelta, k = 1 + 0.035 * (t - 0.5) * 2;
      const q = EP.trazo.tinta(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, semilla, 3.4);
      p.push(q[0].toFixed(1) + ' ' + q[1].toFixed(1));
    }
    return el('path', { d: 'M' + p.join('L'), pathLength: 1, fill: 'none', stroke: '#8E68CF', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  function traza(anim, camino, ms = 300) {
    camino.style.strokeDasharray = '1 2';
    return anim.claves(camino, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms, curva: 'vaiven' });
  }
  // el anillo se deshace: se destiende desde la cola y se cae un poco
  function deshace(anim, camino) {
    camino.style.strokeDasharray = '1 2';
    anim.claves(camino, [{ strokeDashoffset: '0', opacity: 1 }, { strokeDashoffset: '-.55', opacity: 1 }, { strokeDashoffset: '-1', opacity: 0 }], { ms: 420, curva: 'vaiven' })
      .then(() => camino.remove());
  }
  const lienzo = (w, h, clase) => el('svg', { class: 'ep-suelta ' + (clase || ''), width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  const hoja = (svg, d, relleno, ancho = 3.4, color = '#0A070C') => svg.append(el('path', { d, fill: relleno, stroke: ancho ? color : 'none', 'stroke-width': ancho, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  const tabla = (puntos, semilla) => {
    const p = [];
    puntos.forEach((a, i) => { p.push(...EP.trazo.seg(a, puntos[(i + 1) % puntos.length], Math.max(2, Math.round(Math.hypot(puntos[(i + 1) % puntos.length][0] - a[0], puntos[(i + 1) % puntos.length][1] - a[1]) / 10)))); });
    return EP.trazo.linea(p, semilla, 3) + 'Z';
  };
  const raya = (a, b, semilla) => EP.trazo.linea(EP.trazo.seg(a, b, Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9))), semilla, 2.6);

  // ---------------------------------------------------------------- comun a las escenas de rodear
  // cosas: { id, centro() en px del lienzo, rx, ry, salta() }; devuelve el control de anillos, boton y final
  function rodeos(ctx, paso, cosas, capa, { unico, rotulo, alMarcar }) {
    const anim = ctx.anim;
    let bien = paso.bien, acabado = false, juzgando = false, orden = ctx.orden;
    const marcas = new Map();   // id -> path
    const guardado = ctx.memoria.buscar;
    const anota = () => { ctx.memoria.buscar = Object.assign(ctx.memoria.buscar || {}, { paso: orden, marcas: Array.from(marcas.keys()) }); };
    let boton = null;
    const pone = () => { if (boton) boton.activo(marcas.size > 0 && !acabado); };

    function marca(id, animado = true) {
      const c = cosas.get(id), [cx, y] = c.centro(), x = c.anilloX || cx;
      const camino = anillo(x, y, c.rx, c.ry, 3 + marcas.size * 7 + id.length);
      capa.append(camino);
      marcas.set(id, camino);
      if (animado) traza(anim, camino);
      if (alMarcar) alMarcar(id, true);
      anota(); pone();
    }
    function quita(id) {
      const camino = marcas.get(id);
      if (!camino) return;
      marcas.delete(id);
      deshace(anim, camino);
      if (alMarcar) alMarcar(id, false);
      anota(); pone();
    }
    function elige(id) {
      if (acabado || juzgando) return;
      ctx.toca();
      const c = cosas.get(id);
      if (unico) {
        if (marcas.has(id)) { c.salta(); return; }
        Array.from(marcas.keys()).forEach(quita);
      } else if (marcas.has(id)) { quita(id); sonar('soltar'); return; }
      marca(id);
      c.salta();
    }
    function comprobar() {
      if (acabado || juzgando || !marcas.size) return;
      juzgando = true;
      const malas = Array.from(marcas.keys()).filter((id) => !bien.includes(id));
      if (malas.length) {
        const origen = cosas.get(malas[0]).origen;
        malas.forEach(quita);
        ctx.fallo(undefined, { origen }).then(() => { juzgando = false; });
        return;
      }
      if (marcas.size < bien.length) {
        ctx.fallo('faltan', { origen: boton.el }).then(() => { juzgando = false; });
        return;
      }
      acabado = true;
      pone();
      // el anillo se cierra con una segunda pasada y la cosa brilla
      const ids = Array.from(marcas.keys());
      ids.forEach((id, i) => {
        const c = cosas.get(id), [cx, y] = c.centro(), x = c.anilloX || cx;
        const segunda = anillo(x, y, c.rx + 4, c.ry + 4, 71 + i, 1.2, 6.45);
        segunda.setAttribute('stroke-width', 2.6);
        capa.append(segunda);
        marcas.set(id + '|2', segunda);
        traza(anim, segunda, 320);
        anim.espera(220 + i * 120).then(() => { sonar('brillo'); c.brilla(); });
      });
      anim.espera(520 + ids.length * 160).then(() => ctx.acierto({ origen: cosas.get(ids[ids.length - 1]).origen }));
    }
    boton = ctx.listo(comprobar, rotulo);
    if (guardado && guardado.paso === orden) guardado.marcas.filter((id) => cosas.has(id)).forEach((id) => marca(id, false));
    pone();

    return {
      elige,
      marcadas: marcas,
      get acabado() { return acabado; },
      boton: () => boton.el,
      // que ids hay que tocar para dejar bien los anillos
      faltan() {
        const quitar = unico ? [] : Array.from(marcas.keys()).filter((id) => !bien.includes(id));
        return quitar.concat(bien.filter((id) => !marcas.has(id)));
      },
      mala() {
        if (acabado) return null;
        const hayMala = Array.from(marcas.keys()).some((id) => !bien.includes(id));
        if (hayMala) return { toques: [] };
        const mala = Array.from(cosas.keys()).find((id) => !bien.includes(id) && cosas.get(id).visible());
        const otra = mala || Array.from(cosas.keys()).find((id) => !bien.includes(id));
        return otra ? { toques: [otra] } : (marcas.size && marcas.size < bien.length ? { toques: [] } : null);
      },
      siguiente(nuevo) {
        Array.from(marcas.keys()).forEach(quita);
        bien = nuevo.bien; acabado = false; juzgando = false; orden++;
        anota(); pone();
      }
    };
  }

  // ---------------------------------------------------------------- estanteria
  function estante(ctx, paso) {
    const E = EP.datos.estante, anim = ctx.anim, m = ctx.medidas;
    const W = m.ancho, k = W / E.ancho;
    const viga = m.arriba + (m.corta ? 84 : 104);
    const off = Math.max(0, parseFloat(ctx.zona.style.top) - viga);
    const alto = off + ctx.alto + 8, altoImg = E.alto * k;
    const minimo = Math.min(0, E.zonas[0].caja[1] * k - off - 4), maximo = Math.max(minimo, altoImg - alto + 6);

    const ventana = el('div', { class: 'm-buscar-estante', style: { left: -16, top: -off, width: W, height: alto } });
    const dentro = el('div', { class: 'm-buscar-dentro', style: { width: W, height: altoImg } });
    const img = el('img', { src: 'img/estante.webp', alt: '', width: W, height: altoImg, draggable: 'false' });
    const rotulos = new Map();
    const anillos = lienzo(W, altoImg);
    dentro.append(img);
    for (const z of E.zonas) {
      if (!z.etiqueta) continue;
      const [x, y, w, giro] = z.etiqueta;
      const r = EP.ui.etiqueta(z.nombre, { ancho: Math.round(w * k), giro, semilla: 5 + rotulos.size * 4 });
      Object.assign(r.style, { position: 'absolute', left: x * k + 'px', top: y * k + 'px' });
      rotulos.set(z.id, r);
      dentro.append(r);
    }
    dentro.append(anillos);
    ventana.append(el('div', { class: 'm-buscar-entra', 'data-entra': true }, dentro));
    // el suelo lila bajo la estanteria, donde van los botones
    const hb = m.alto - (viga + (parseFloat(ctx.zona.style.top) - viga) + ctx.alto + 8);
    const suelo = lienzo(W, hb + 10, 'm-buscar-suelo');
    hoja(suelo, `M-6 5L${W * 0.5} 3L${W + 6} 1V${hb + 20}H-6Z`, '#EFE7F7', 4);
    hoja(suelo, raya([-6, 16], [W + 6, 12], 9), 'none', 1.8);
    Object.assign(suelo.style, { left: '-16px', top: (ctx.alto + 6) + 'px' });
    ctx.zona.append(ventana, suelo);

    // ---- recorrido: arrastre con inercia y topes blandos
    const guardado = ctx.memoria.buscar;
    let s = guardado && guardado.s !== undefined ? Math.max(minimo, Math.min(maximo, guardado.s)) : minimo;
    let v = 0, parar = null, dedo = null;
    // si un rotulo queda al principio partido por las botoneras, se empieza un poco mas abajo (como en la aprobada)
    if (!guardado || guardado.s === undefined) {
      const borde = off + ctx.alto + 2;
      let falta = 0;
      for (const r of rotulos.values()) {
        const arriba = parseFloat(r.style.top) - s, sobra = arriba + r.offsetHeight - borde;
        if (arriba < borde && sobra > 0 && sobra <= 40) falta = Math.max(falta, sobra);
      }
      s = Math.min(maximo, s + falta);
    }
    const pinta = () => anim.pose(dentro, { y: -s });
    pinta();
    const anota = () => { ctx.memoria.buscar = Object.assign(ctx.memoria.buscar || {}, { s }); };
    function detiene() { if (parar) { parar(); parar = null; } }
    function inercia() {
      detiene();
      parar = anim.bucle((_, dt) => {
        const tope = s < minimo ? minimo : s > maximo ? maximo : null;
        if (tope !== null) {
          // pasado el tope: la inercia que empuja hacia fuera se apaga y se vuelve sin rebotar al otro lado
          if (v * (s - tope) > 0) { s += v * Math.min(dt, 32) * 0.5; v *= Math.exp(-dt / 40); } else v = 0;
          s = tope + (s - tope) * Math.exp(-dt / 90);
        } else {
          s += v * 300 * (1 - Math.exp(-dt / 300));
          v *= Math.exp(-dt / 300);
        }
        pinta();
        const fuera = s < minimo - 0.4 || s > maximo + 0.4;
        if (!fuera && Math.abs(v) < 0.02) { s = Math.max(minimo, Math.min(maximo, s)); v = 0; pinta(); anota(); detiene(); }
      });
    }

    // ---- cosas
    const cosas = new Map();
    const area = (z) => z.caja[2] * z.caja[3];
    for (const z of E.zonas) {
      const [x, y, w, h] = z.caja;
      const c = {
        z,
        origen: el('div', { class: 'm-buscar-punto', style: { left: (x + w / 2) * k, top: (y + h / 2) * k } }),
        centro: () => [(x + w / 2) * k, (y + h / 2) * k],
        rx: Math.max(26, w * k / 2 + 4), ry: Math.max(26, h * k / 2 + 3),
        // las cosas pegadas al borde de la pantalla: el anillo entra entero
        anilloX: Math.max((x + w / 2) * k, Math.max(26, w * k / 2 + 4) + 2),
        visible: () => { const p = (y + h / 2) * k - s; return p > off + 16 && p < alto - 24; },
        // un recorte ovalado del dibujo, que se alza y vuelve
        salta() { recorte(z, [{ esc: 1.07, y: -5, en: 0.35 }, { esc: 0.99, y: 1, en: 0.7 }, { esc: 1, y: 0, en: 1 }], 420); },
        brilla() {
          recorte(z, [{ esc: 1.14, y: -10, giro: -2, en: 0.4 }, { esc: 1.1, y: -9, giro: 2, en: 0.7 }, { esc: 1, y: 0, giro: 0, en: 1 }], 700);
          const r = c.origen.getBoundingClientRect(), j = EP.capas.mano.getBoundingClientRect();
          const px = r.left - j.left, py = r.top - j.top;
          EP.ui.estrellas([px - w * k * 0.34, py - h * k * 0.3], { n: 5, color: 'violeta' });
          EP.ui.estrellas([px + w * k * 0.34, py + h * k * 0.18], { n: 5, color: 'violeta' });
        }
      };
      dentro.append(c.origen);
      cosas.set(z.id, c);
    }
    function recorte(z, cuadros, ms) {
      const [x, y, w, h] = z.caja;
      const r = el('div', {
        class: 'm-buscar-recorte',
        style: { left: x * k, top: y * k, width: w * k, height: h * k, backgroundImage: 'url(img/estante.webp)', backgroundSize: `${W}px ${altoImg}px`, backgroundPosition: `${-x * k}px ${-y * k}px` }
      });
      dentro.insertBefore(r, anillos);
      anim.fotogramas(r, cuadros, { ms }).then(() => r.remove());
    }

    const control = rodeos(ctx, paso, cosas, anillos, {
      unico: true, rotulo: EP.datos.textos.etapa.echar,
      alMarcar: (id, si) => { const r = rotulos.get(id); if (r) r.encender(si); }
    });

    // que cosa hay en un punto de la ventana: la mas pequena de las que lo contienen (con su etiqueta)
    function enPunto(px, py) {
      const u = px / k, w2 = (py + s) / k;
      const cabe = (x, y, w, h) => {
        const ex = Math.max(0, 46 / k - w) / 2, ey = Math.max(0, 46 / k - h) / 2;
        return u >= x - ex && u <= x + w + ex && w2 >= y - ey && w2 <= y + h + ey;
      };
      return E.zonas.filter((z) => cabe(...z.caja) || (z.etiqueta && cabe(z.etiqueta[0], z.etiqueta[1], z.etiqueta[2], 35 / k))).sort((a, b) => area(a) - area(b))[0];
    }
    EP.gestos.trazo(ventana, {
      alEmpezar(p) {
        dedo = { x0: p[0], y0: p[1], s0: s, y: p[1], t: ahora(), arrastra: false, frena: Math.abs(v) > 0.25 };
        detiene(); v = 0;
      },
      alMover(p) {
        if (!dedo) return;
        if (!dedo.arrastra && Math.hypot(p[0] - dedo.x0, p[1] - dedo.y0) < 9) return;
        if (!dedo.arrastra) { dedo.arrastra = true; ctx.toca(); }
        let q = dedo.s0 - (p[1] - dedo.y0);
        if (q < minimo) q = minimo - (minimo - q) * 0.35;
        if (q > maximo) q = maximo + (q - maximo) * 0.35;
        const t = ahora(), dt = Math.max(8, t - dedo.t);
        v = v * 0.55 + ((dedo.y - p[1]) / dt) * 0.45;
        v = Math.max(-2.2, Math.min(2.2, v));
        dedo.y = p[1]; dedo.t = t;
        s = q; pinta();
      },
      alTerminar() {
        const d = dedo;
        dedo = null;
        if (!d) return;
        if (d.arrastra) { if (ahora() - d.t > 90) v = 0; inercia(); return; }
        if (s < minimo || s > maximo) inercia();
        if (d.frena || d.y0 < off - 8) return;
        const z = enPunto(d.x0, d.y0);
        if (z) { sonar('toque'); control.elige(z.id); }
      }
    });

    // ---- gestos para el sapo y las pruebas
    const juego = () => document.getElementById('juego').getBoundingClientRect();
    function enJuego(x, y) { const r = ventana.getBoundingClientRect(), j = juego(); return [r.left - j.left + x, r.top - j.top + y]; }
    const medio = () => (off + alto) / 2;
    const arrastre = (dy) => {
      const a = enJuego(W * 0.93, medio() + dy / 2), b = enJuego(W * 0.93, medio() - dy / 2);
      // un trazo (no una pieza): vale igual jugando a toques; las puntas repetidas frenan la inercia
      return { tipo: 'trazo', puntos: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, b, b] };
    };
    // lo que falta por tocar y no se ve: hacia donde hay que ir (1 abajo, -1 arriba, 0 ya se ve)
    const haciaDonde = () => {
      const id = !control.acabado && control.faltan().find((i) => !cosas.get(i).visible());
      return id ? (cosas.get(id).centro()[1] - s > medio() ? 1 : -1) : 0;
    };
    function toque(id) {
      const [x, y] = cosas.get(id).centro(), py = y - s;
      if (cosas.get(id).visible()) return [tocar(enJuego(x, py))];
      const paso2 = (alto - off) * 0.6, dy = Math.max(-paso2, Math.min(paso2, py - medio()));
      const despues = Math.max(minimo, Math.min(maximo, s + dy));
      return [arrastre(dy), tocar(enJuego(x, y - despues))];
    }
    return {
      jugadas() {
        if (control.acabado) return [];
        return control.faltan().flatMap(toque).concat([tocar(control.boton())]);
      },
      jugadaMala() {
        const m2 = control.mala();
        return m2 && m2.toques.flatMap(toque).concat([tocar(control.boton())]);
      },
      demo: () => arrastre((alto - off) * 0.45 * (haciaDonde() || 1)),
      oculta: () => !dedo && haciaDonde() !== 0,
      // un tiron corto y de vuelta: la estanteria se mueve
      asoma() {
        const d = 60 * haciaDonde();
        anim.fotogramas(dentro, [{ y: -s - d, en: 0.4 }, { y: -s + 6 * Math.sign(d), en: 0.8 }, { y: -s, en: 1 }], { ms: 1000 });
      },
      siguiente(nuevo) {
        if (nuevo.escenario !== 'estante') return false;
        control.siguiente(nuevo);
        return true;
      }
    };
  }
  // el reloj de la linea de tiempo del documento
  const ahora = () => document.timeline.currentTime || 0;

  // ---------------------------------------------------------------- cosas con su nombre
  function botonCosa(d, nombre, tam, ancho, clase) {
    const vivo = el('span', { class: 'm-buscar-vivo' }, EP.ui.dibujo(d, { tam }));
    const cuerpo = el('span', { class: 'm-buscar-cuerpo' }, vivo);
    const b = el('button', { type: 'button', class: 'm-buscar-cosa ' + (clase || ''), 'aria-label': nombre, 'data-cosa': d, style: { width: ancho } },
      cuerpo, el('span', { class: 'm-buscar-nombre', text: nombre }));
    return { b, cuerpo, vivo };
  }
  const salto = (anim, e) => anim.fotogramas(e, [{ y: -12, escX: 0.94, escY: 1.08, en: 0.35 }, { y: 0, escX: 1.1, escY: 0.9, en: 0.68 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 420 });

  // una balda de madera con sus dos escuadras
  function balda(svg, x, y, w, semilla) {
    for (const px of [x + 22, x + w - 22]) {
      const lado = px < x + w / 2 ? 1 : -1;
      hoja(svg, tabla([[px - 7, y + 12], [px + 7, y + 12], [px + 7, y + 18], [px - 7 + 4 * lado, y + 40], [px - 7, y + 38]], semilla + 3), '#7B6489', 3);
    }
    hoja(svg, tabla([[x, y], [x + w, y + 1], [x + w - 2, y + 14], [x + 3, y + 13]], semilla), '#8F7C99', 4);
    hoja(svg, raya([x + 14, y + 6], [x + w * 0.38, y + 7], semilla + 1), 'none', 2);
    hoja(svg, raya([x + w * 0.55, y + 8], [x + w - 24, y + 7], semilla + 2), 'none', 2);
  }

  function baldas(ctx, paso, esJardin) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto;
    const col = (W) / 4, altoCosa = (tam) => tam + 26;
    const fondo = lienzo(W + 32, H + 8, 'm-buscar-fondo');
    fondo.style.left = '-16px';
    let filas, tam;
    if (!esJardin) {
      tam = Math.max(48, Math.min(72, Math.floor((H - 2 * 62) / 2), Math.floor(col - 8)));
      const bloque = tam + 58, aire = Math.max(4, (H - 2 * bloque) / 3);
      filas = [aire, aire * 2 + bloque];
      filas.forEach((y, i) => balda(fondo, 6, y + tam - 2, W + 20, 11 + i * 9));
    } else {
      tam = Math.max(46, Math.min(68, Math.floor((H - 100) / 2 - 24), Math.floor(col - 10)));
      const libre = H - 2 * altoCosa(tam);
      filas = [libre * 0.52, libre * 0.82 + altoCosa(tam)];
      jardinFondo(fondo, W + 32, H + 8, filas[0] + tam * 0.45);
    }
    ctx.zona.append(el('div', { class: 'm-buscar-entra', 'data-entra': true }, fondo));
    const capa = el('div', { class: 'm-buscar-capa', style: { width: W, height: H } });
    ctx.zona.append(capa);
    const anillos = lienzo(W, H, 'm-buscar-anillos');

    const cosas = new Map();
    paso.cosas.forEach((d, i) => {
      const f = i < 4 ? 0 : 1, c = i % 4;
      const x = c * col, y = filas[f] + (esJardin && c % 2 ? 7 : 0);
      const t = botonCosa(d, nombreDe(paso, d), tam, col, esJardin ? 'm-buscar-bicho m-buscar-anda' + (i % 4) : 'm-buscar-enbalda');
      if (esJardin) t.vivo.style.animationDelay = (-i * 0.63) + 's';
      const caja = el('div', { class: 'm-buscar-sitio', 'data-entra': true, style: { left: x, top: y } }, t.b);
      capa.append(caja);
      const cx = x + col / 2, cy = y + (esJardin ? (tam + 22) / 2 + 3 : tam / 2);
      cosas.set(d, {
        origen: t.cuerpo, el: t.b,
        centro: () => [cx, cy],
        rx: Math.min(col / 2 + 1, tam / 2 + 12), ry: esJardin ? (tam + 22) / 2 + 17 : tam / 2 + 7,
        visible: () => true,
        salta: () => salto(anim, t.cuerpo),
        brilla() { salto(anim, t.cuerpo); EP.ui.estrellas(t.cuerpo, { n: 7, color: 'violeta' }); }
      });
    });
    capa.append(anillos);
    const control = rodeos(ctx, paso, cosas, anillos, { unico: false, rotulo: esJardin ? undefined : EP.datos.textos.etapa.echar });
    for (const [id, c] of cosas) EP.gestos.tocar(c.el, () => control.elige(id), { apretar: false });

    const toques = (ids) => ids.map((id) => tocar(cosas.get(id).el)).concat([tocar(control.boton())]);
    return {
      jugadas: () => (control.acabado ? [] : toques(control.faltan())),
      jugadaMala() { const m2 = control.mala(); return m2 && toques(m2.toques); },
      demo: () => tocar(cosas.get(paso.cosas.find((d) => !paso.bien.includes(d))).el),
      siguiente(nuevo) {
        if (nuevo.escenario !== paso.escenario || lista(nuevo.cosas) !== lista(paso.cosas)) return false;
        paso = nuevo;
        control.siguiente(nuevo);
        return true;
      }
    };
  }

  // hierba, una valla y unas flores
  function jardinFondo(svg, W, H, linea) {
    const y0 = Math.max(34, linea - 30);
    for (let x = 8; x < W; x += 34) {
      hoja(svg, tabla([[x, y0 - 10], [x + 7, y0 - 20], [x + 14, y0 - 10], [x + 14, y0 + 34], [x, y0 + 34]], 5 + x), '#FBFAFC', 2.6, '#8F7C99');
    }
    for (const dy of [-2, 20]) hoja(svg, raya([0, y0 + dy], [W, y0 + dy + 1], 8 + dy), 'none', 3, '#8F7C99');
    const borde = [];
    for (let x = -8; x <= W + 8; x += 22) borde.push([x, y0 + 30 + 5 * Math.sin(x / 37)]);
    hoja(svg, EP.trazo.linea(borde, 4, 4) + `L${W + 10} ${H + 10}L-10 ${H + 10}Z`, '#EFE7F7', 3.4);
    const r = EP.trazo.rnd(77);
    for (let i = 0; i < 24; i++) {
      const x = 10 + r() * (W - 20), y = y0 + 46 + r() * Math.max(10, H - y0 - 60);
      hoja(svg, `M${x - 7} ${y - 6}Q${x - 3} ${y - 3} ${x} ${y}Q${x} ${y - 7} ${x + 1} ${y - 11}M${x} ${y}Q${x + 4} ${y - 5} ${x + 8} ${y - 7}`, 'none', 2, '#7B6489');
    }
    for (const [x, y] of [[20, y0 + 44], [W - 22, y0 + 40], [W * 0.5, H - 16], [26, H - 26], [W - 30, H - 34]]) {
      for (let i = 0; i < 5; i++) { const a = i * 1.257; svg.append(el('circle', { cx: x + Math.cos(a) * 6, cy: y + Math.sin(a) * 6, r: 4.6, fill: '#B79BE0', stroke: '#0A070C', 'stroke-width': 1.8 })); }
      svg.append(el('circle', { cx: x, cy: y, r: 3.6, fill: '#40264F' }));
    }
  }

  // ---------------------------------------------------------------- salpicaduras y burbujas
  function salpica(ctx, capa, x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const g = el('div', { class: 'm-buscar-gota', style: { left: x - 4, top: y - 5 } });
      capa.append(g);
      ctx.anim.volar(g, { x: (i - (n - 1) / 2) * 11, y: 6 + (i % 2) * 5, esc: 0.4, op: 0 }, { ms: 480 + (i % 3) * 50, alto: 30 + (i % 3) * 14, curva: 'vaiven' }).then(() => g.remove());
    }
    const onda = el('div', { class: 'm-buscar-onda', style: { left: x - 40, top: y - 10 } });
    capa.append(onda);
    ctx.anim.pose(onda, { esc: 0.3 });
    ctx.anim.a(onda, { esc: 1.3, op: 0 }, { ms: 560, curva: 'entrada' }).then(() => onda.remove());
  }
  function burbujas(ctx, capa, x, y, arriba, n = 6) {
    for (let i = 0; i < n; i++) {
      const tam = 7 + (i % 3) * 3;
      const b = el('div', { class: 'm-buscar-burbuja', style: { left: x - tam / 2 + ((i % 2) * 2 - 1) * (6 + i * 2), top: y - i * 4, width: tam, height: tam } });
      capa.append(b);
      ctx.anim.pose(b, { op: 0, esc: 0.4 });
      const sube = Math.max(20, y - arriba - i * 4);
      ctx.anim.fotogramas(b, [{ y: -10, op: 1, esc: 1, en: 0.15 }, { y: -sube * 0.55, x: 6, en: 0.6 }, { y: -sube, x: -3, op: 0, esc: 1.2, en: 1 }], { ms: 900 + i * 90, espera: 250 + i * 150 }).then(() => b.remove());
    }
  }
  function ola(y, desde, hasta, semilla, alto = 5, paso = 34) {
    const p = [];
    for (let x = desde; x < hasta + 5.9; x += 6) { const q = Math.min(x, hasta); p.push([q, y + Math.sin(q / paso * Math.PI * 2 + semilla) * alto / 2]); }
    return EP.trazo.linea(p, semilla, 2.4);
  }

  // ---------------------------------------------------------------- agua
  function agua(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, avisos = EP.datos.avisos.buscar;
    const tanque = el('div', { class: 'm-buscar-tanque', style: { width: W, height: H } });
    const sup = Math.round(Math.max(52, H * 0.3)), tam = Math.max(40, Math.min(58, Math.floor((H - sup) * 0.3)));
    const x0 = 10, x1 = W - 10, fondoY = H - 10;
    const atras = lienzo(W, H), delante = lienzo(W, H, 'm-buscar-frente');
    hoja(atras, ola(sup, x0, x1, 1) + `L${x1} ${fondoY - 8}Q${x1} ${fondoY} ${x1 - 10} ${fondoY}L${x0 + 10} ${fondoY}Q${x0} ${fondoY} ${x0} ${fondoY - 8}Z`, '#E6DBF3', 0);
    for (const [px, rx] of [[W * 0.2, 20], [W * 0.55, 34], [W * 0.82, 16]]) hoja(atras, tabla([[px - rx, fondoY - 3], [px - rx * 0.5, fondoY - 12], [px + rx * 0.4, fondoY - 10], [px + rx, fondoY - 3]], 3), '#B79BE0', 2.4);
    hoja(delante, ola(sup, x0, x1, 1) + `L${x1} ${fondoY}L${x0} ${fondoY}Z`, '#8E68CF', 0);
    delante.lastChild.setAttribute('opacity', '.14');
    hoja(delante, ola(sup, x0, x1, 1), 'none', 3.4);
    // el cristal
    const vidrio = lienzo(W, H, 'm-buscar-frente');
    hoja(vidrio, EP.trazo.linea([...EP.trazo.seg([x0, 8], [x0, fondoY - 10], 24), ...EP.trazo.quad([x0, fondoY - 10], [x0, fondoY], [x0 + 12, fondoY], 6), ...EP.trazo.seg([x0 + 12, fondoY], [x1 - 12, fondoY], 30), ...EP.trazo.quad([x1 - 12, fondoY], [x1, fondoY], [x1, fondoY - 10], 6), ...EP.trazo.seg([x1, fondoY - 10], [x1, 8], 24)], 12, 2.4), 'none', 4.4);
    for (const x of [x0, x1]) hoja(vidrio, raya([x - 7, 8], [x + 7, 8], 4), 'none', 5);
    hoja(vidrio, raya([x0 + 9, 22], [x0 + 9, H * 0.66], 6), 'none', 3, '#B79BE0');
    hoja(vidrio, raya([x0 + 17, 30], [x0 + 17, H * 0.4], 7), 'none', 2, '#B79BE0');
    const cosasCapa = el('div', { class: 'm-buscar-capa', style: { width: W, height: H } });
    const rotCapa = el('div', { class: 'm-buscar-capa', style: { width: W, height: H } });
    tanque.append(el('div', { class: 'm-buscar-entra', 'data-entra': true }, atras), cosasCapa,
      el('div', { class: 'm-buscar-entra', 'data-entra': true }, delante, vidrio), rotCapa);
    // donde se suelta: el aire y la superficie; con el alcance, todo el tanque
    const boca = el('div', { class: 'm-buscar-boca', style: { left: x0, top: 0, width: x1 - x0, height: sup } });
    tanque.append(boca);
    ctx.zona.append(tanque);

    // bandeja: dos filas de tres
    const n = paso.cosas.length, porFila = Math.ceil(n / 2), anchoT = ctx.medidas.ancho / porFila, filaT = ctx.altoBandeja / 2;
    const tamB = Math.max(36, Math.min(52, Math.floor(filaT - 24)));
    const guardado = ctx.memoria.agua;
    const echadas = guardado && guardado.paso === ctx.orden ? guardado.echadas.slice() : [];
    const anota = () => { ctx.memoria.agua = { paso: ctx.orden, echadas }; };
    let acabado = false, flotan = 0, hundidas = 0, viejo = null;
    const piezas = new Map();

    function rotulo(texto, x, y, clase) {
      const e = el('div', { class: 'm-buscar-rotulo ' + clase, style: { maxWidth: Math.min(190, W - 40) } }, el('span', { text: texto }));
      rotCapa.append(e);
      const w = e.offsetWidth, h = e.offsetHeight;
      e.prepend(EP.ui.parche({ ancho: w, alto: h, semilla: clase.length + texto.length, costura: null, borde: 2.4, relleno: clase === 'm-buscar-flota' ? 'lila' : 'papel' }));
      e.style.left = Math.max(x0 + 4, Math.min(x1 - 4 - w, x - w / 2)) + 'px';
      e.style.top = (y - h) + 'px';
      return e;
    }
    function echa(d, desde) {
      const flota = paso.bien.includes(d);
      const cosa = el('div', { class: 'm-buscar-enagua', style: { left: -tam / 2, top: -tam / 2, width: tam, height: tam } });
      const vivo = el('div', {}, EP.ui.dibujo(d, { tam }));
      cosa.append(vivo);
      cosasCapa.append(cosa);
      const ranura = (i) => x0 + 14 + (x1 - x0 - 28) * [0.5, 0.16, 0.84][i % 3];
      if (flota) {
        const i = flotan++, x = ranura(i), y = sup + 2;
        const acaba = () => {
          vivo.classList.add('m-buscar-mece');
          vivo.style.animationDelay = (-i * 0.9) + 's';
          const r = rotulo(avisos.flota, x, sup - tam / 2 - 6 - (i % 3 === 0 ? 0 : 2), 'm-buscar-flota');
          if (desde) { anim.pose(r, { esc: 0.3, op: 0 }); anim.a(r, { esc: 1, op: 1 }, { ms: 450, curva: 'gelatina' }); }
        };
        if (!desde) { anim.pose(cosa, { x, y }); acaba(); return Promise.resolve(); }
        anim.pose(cosa, { x: desde[0], y: desde[1] });
        const entra = desde[1] < sup ? 0.24 : 0.05;
        anim.espera(1000 * entra).then(() => { sonar('gota'); salpica(ctx, rotCapa, (desde[0] + x) / 2, sup); });
        return anim.fotogramas(cosa, [
          { x: (desde[0] + x) / 2, y: sup, en: entra, curva: 'entrada' },
          { x, y: sup + tam * 1.15, giro: 24, en: 0.5, curva: 'vaiven' },
          { x, y: sup - tam * 0.34, giro: -12, en: 0.74, curva: 'vaiven' },
          { x, y: sup + 10, giro: 6, en: 0.9 }, { x, y, giro: 0, en: 1 }
        ], { ms: 1000 }).then(acaba);
      }
      const i = hundidas++, x = ranura(i + 1), y = fondoY - tam / 2 - 3, giro = [-16, 12, -8][i % 3];
      const acaba = (conRotulo) => {
        if (!conRotulo) return;
        if (viejo) { const v = viejo; anim.a(v, { op: 0, y: -10 }, { ms: 220, curva: 'salida' }).then(() => v.remove()); }
        const r = rotulo(avisos.hunde, x, y - tam / 2 - 6, 'm-buscar-hunde');
        viejo = r;
        anim.pose(r, { esc: 0.6, op: 0 }); anim.a(r, { esc: 1, op: 1 }, { ms: 400 });
      };
      if (!desde) { anim.pose(cosa, { x, y, giro }); return Promise.resolve(); }
      anim.pose(cosa, { x: desde[0], y: desde[1] });
      const entra = desde[1] < sup ? 0.14 : 0.04, baja = y - sup;
      anim.espera(1500 * entra).then(() => { sonar('gota'); salpica(ctx, rotCapa, (desde[0] + x) / 2, sup, 6); });
      burbujas(ctx, cosasCapa, (desde[0] + x) / 2, sup + baja * 0.6, sup + 4);
      return anim.fotogramas(cosa, [
        { x: (desde[0] + x) / 2, y: sup, en: entra, curva: 'entrada' },
        { x: x - 16, y: sup + baja * 0.35, giro: -26, en: 0.4, curva: 'vaiven' },
        { x: x + 15, y: sup + baja * 0.68, giro: 24, en: 0.66, curva: 'vaiven' },
        { x: x - 4, y: y + 2, giro: giro * 1.5, en: 0.9 }, { x, y: y - 3, giro, en: 0.95 }, { x, y, giro, en: 1 }
      ], { ms: 1500 }).then(() => acaba(true));
    }

    paso.cosas.forEach((d, i) => {
      const fila = i < porFila ? 0 : 1, c = i % porFila;
      const t = botonCosa(d, nombreDe(paso, d), tamB, anchoT - 4, 'm-buscar-enbandeja');
      const sitio = el('div', { class: 'm-buscar-sitio', 'data-entra': true, style: { left: c * anchoT + 2, top: fila * filaT + Math.max(0, (filaT - tamB - 22) / 2), width: anchoT - 4 } }, t.b);
      ctx.bandeja.append(sitio);
      const p = { d, t, sitio };
      piezas.set(d, p);
      if (echadas.includes(d)) return;
      p.arr = EP.gestos.arrastrable(t.b, {
        destinos: () => (acabado ? [] : [boca]), alcance: H - sup,
        al: (destino) => {
          if (!destino || acabado) return false;
          const r = t.b.querySelector('svg').getBoundingClientRect(), z = tanque.getBoundingClientRect();
          const desde = [r.left + r.width / 2 - z.left, Math.max(16, r.top + r.height / 2 - z.top)];
          t.b.style.visibility = 'hidden';
          echadas.push(d); anota();
          const cae = echa(d, desde);
          if (paso.bien.every((b) => echadas.includes(b))) {
            acabado = true;
            cae.then(() => { sonar('brillo'); return anim.espera(350); }).then(() => ctx.acierto({ origen: tanque }));
          }
          return true;
        }
      });
    });
    echadas.forEach((d) => { piezas.get(d).t.b.style.visibility = 'hidden'; echa(d, null); });

    const gestoDe = (d) => ({ tipo: 'arrastrar', de: piezas.get(d).t.b, a: boca });
    return {
      jugadas: () => (acabado ? [] : paso.bien.filter((d) => !echadas.includes(d)).map(gestoDe)),
      jugadaMala: () => null,
      demo() { const d = paso.cosas.find((c) => !paso.bien.includes(c) && !echadas.includes(c)); return d ? gestoDe(d) : null; }
    };
  }

  // ---------------------------------------------------------------- mar
  function mar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto;
    const tam = Math.max(46, Math.min(64, Math.floor((H * 0.46) / 2 - 22)));
    const altoCosa = tam + 22;
    const orilla = Math.round(H - 2 * altoCosa - 16);
    const fondo = lienzo(W + 32, H + 8);
    fondo.style.left = '-16px';
    const A = W + 32;
    hoja(fondo, ola(14, -10, A + 10, 2, 8, 60) + `L${A + 10} ${orilla}L-10 ${orilla}Z`, '#E6DBF3', 3.4);
    for (let y = 40, i = 0; y < orilla - 14; y += 30, i++) {
      for (let x = 18 + (i % 2) * 50; x < A - 30; x += 104) hoja(fondo, `M${x} ${y}q9 -8 18 0t18 0`, 'none', 2.2, '#8E68CF');
    }
    const arena = [];
    for (let x = -10; x <= A + 10; x += 8) arena.push([x, orilla - 4 + Math.sin(x / 26) * 5]);
    hoja(fondo, EP.trazo.linea(arena, 7, 3) + `L${A + 10} ${H + 20}L-10 ${H + 20}Z`, '#FBFAFC', 3.4);
    hoja(fondo, EP.trazo.linea(arena.map(([x, y]) => [x, y + 9]), 8, 3), 'none', 2, '#B79BE0');
    const r = EP.trazo.rnd(5);
    for (let i = 0; i < 40; i++) fondo.append(el('circle', { cx: 8 + r() * (A - 16), cy: orilla + 16 + r() * Math.max(4, H - orilla - 20), r: 1.3 + r(), fill: '#8F7C99' }));
    ctx.zona.append(el('div', { class: 'm-buscar-entra', 'data-entra': true }, fondo));
    const capa = el('div', { class: 'm-buscar-capa', style: { width: W, height: H } });
    ctx.zona.append(capa);

    const guardado = ctx.memoria.mar;
    const nadan = guardado && guardado.paso === ctx.orden ? guardado.nadan.slice() : [];
    const anota = () => { ctx.memoria.mar = { paso: ctx.orden, nadan }; };
    let acabado = false, juzgando = false;
    const piezas = new Map();
    // en la playa: tres arriba y dos abajo; en el mar: a los lados, alternando altura
    const playa = paso.cosas.map((_, i) => (i < 3 ? [W * (i + 0.5) / 3, orilla + 10] : [W * (i - 3 + 1) / 3, orilla + 14 + altoCosa]));
    const hueco = Math.max(20, orilla - 22 - altoCosa);
    const enMar = (i) => [W * [0.28, 0.72, 0.5][i % 3], 22 + hueco * [0.25, 0.75, 0.5][i % 3]];
    const ancho = Math.min(104, W / 3);
    const nadar = (t, i) => { t.b.classList.add('m-buscar-nadando'); t.vivo.classList.add('m-buscar-nada'); t.vivo.style.animationDelay = (-i * 1.1) + 's'; };

    paso.cosas.forEach((d, i) => {
      const t = botonCosa(d, nombreDe(paso, d), tam, ancho, 'm-buscar-enplaya');
      const sitio = el('div', { class: 'm-buscar-sitio', 'data-entra': true, style: { left: playa[i][0] - ancho / 2, top: playa[i][1] } }, t.b);
      capa.append(sitio);
      const p = { d, t };
      piezas.set(d, p);
      const yaNada = nadan.indexOf(d);
      if (yaNada >= 0) {
        const [x, y] = enMar(yaNada);
        anim.pose(t.b, { x: x - playa[i][0], y: y - playa[i][1] });
        nadar(t, yaNada);
      }
      EP.gestos.tocar(t.b, () => {
        if (acabado || juzgando || nadan.includes(d)) return;
        ctx.toca();
        if (!paso.bien.includes(d)) {
          juzgando = true;
          anim.fotogramas(t.cuerpo, [{ x: -8, giro: -14, en: 0.18 }, { x: 8, giro: 14, en: 0.4 }, { x: -6, giro: -10, en: 0.62 }, { x: 4, giro: 6, en: 0.82 }, { x: 0, giro: 0, en: 1 }], { ms: 560 });
          anim.espera(380).then(() => ctx.fallo(undefined, { origen: t.cuerpo })).then(() => { juzgando = false; });
          return;
        }
        const k = nadan.length, [x, y] = enMar(k);
        nadan.push(d); anota();
        const ultimo = paso.bien.every((b) => nadan.includes(b));
        if (ultimo) acabado = true;
        salto(anim, t.cuerpo);
        const vuela = anim.volar(t.b, { x: x - playa[i][0], y: y - playa[i][1] }, { ms: 700, alto: 80, curva: 'vaiven' }).then(() => {
          sonar('gota');
          salpica(ctx, capa, x, y + tam * 0.75, 9);
          nadar(t, k);
          return anim.fotogramas(t.cuerpo, [{ y: 16, escY: 0.9, en: 0.3 }, { y: -5, escY: 1.04, en: 0.65 }, { y: 0, escY: 1, en: 1 }], { ms: 450 });
        });
        if (ultimo) vuela.then(() => ctx.acierto({ origen: t.cuerpo }));
      }, { apretar: false });
    });

    const g = (d) => tocar(piezas.get(d).t.b);
    return {
      jugadas: () => (acabado ? [] : paso.bien.filter((d) => !nadan.includes(d)).map(g)),
      jugadaMala: () => (acabado ? null : [g(paso.cosas.find((d) => !paso.bien.includes(d)))]),
      demo: () => g(paso.cosas.find((d) => !paso.bien.includes(d)))
    };
  }

  EP.mecanica('buscar', {
    asignatura: 'medio',
    fondo: () => 'papel',
    bandeja: (paso, medidas) => (paso.escenario === 'agua' ? (medidas.alto < 600 ? 124 : medidas.corta ? 144 : 160) : 0),
    modo: (paso) => paso.escenario,
    validar(paso, util) {
      const malo = [];
      const esc = paso.escenario;
      if (!['estante', 'baldas', 'jardin', 'agua', 'mar'].includes(esc)) return ['escenario desconocido: ' + esc];
      if (!Array.isArray(paso.bien) || !paso.bien.length) return ['falta bien'];
      const hay = esc === 'estante' ? EP.datos.estante.zonas.map((z) => z.id) : paso.cosas || [];
      for (const b of paso.bien) if (!hay.includes(b)) malo.push('bien no esta entre las cosas: ' + b);
      if (new Set(paso.bien).size !== paso.bien.length) malo.push('bien repetido');
      if (esc === 'estante') {
        if (paso.bien.length !== 1) malo.push('en la estanteria se busca una sola cosa');
      } else {
        const n = { baldas: 8, jardin: 8, agua: 6, mar: 5 }[esc];
        if (hay.length !== n) malo.push(`${esc} necesita ${n} cosas`);
        if (new Set(hay).size !== hay.length) malo.push('cosas repetidas');
        if (paso.bien.length >= hay.length) malo.push('todas las cosas son buenas');
        if (esc === 'mar' && paso.bien.length > 3) malo.push('en el mar, tres como mucho');
        if (esc === 'agua' && paso.bien.length > 3) malo.push('en el agua, tres como mucho');
        for (const d of hay) {
          if (!util.dibujo(d)) malo.push('falta el dibujo ' + d);
          if (!nombreDe(paso, d)) malo.push('falta el nombre de ' + d);
        }
      }
      return malo;
    },
    montar(ctx, paso) {
      if (paso.escenario === 'estante') return estante(ctx, paso);
      if (paso.escenario === 'agua') return agua(ctx, paso);
      if (paso.escenario === 'mar') return mar(ctx, paso);
      return baldas(ctx, paso, paso.escenario === 'jardin');
    }
  });
})();
