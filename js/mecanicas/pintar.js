// pintar: mojar el pincel en un bote y pintar lo que dice la formula. El color se extiende desde donde se toca.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const bloque = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, hijos);
  const tono = (c, i = 'base') => (EP.colores[c] ? EP.colores[c][i] : '#8E68CF');
  const lleno = (svg) => { svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%'); return svg; };
  const svg = (vb, html, clase) => el('svg', { class: clase, width: '100%', height: '100%', viewBox: vb, 'aria-hidden': 'true', html });

  // un bote de pintura lleno hasta arriba, con un chorreon
  function bote(color) {
    const c = tono(color), o = tono(color, 'oscuro');
    return svg('0 0 56 60',
      `<path d="M8 17C6 30 7 46 10 53C14 58 42 58 46 53C49 46 50 30 48 17Z" fill="#FBFAFC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M9 31C20 28 34 34 47 30C47 40 46 49 44 52C38 56 18 56 12 52C10 47 9 40 9 31Z" fill="${c}" stroke="#0A070C" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<ellipse cx="28" cy="16" rx="23" ry="8" fill="${c}" stroke="#0A070C" stroke-width="3.2"/><ellipse cx="22" cy="14.5" rx="8" ry="2.6" fill="#FBFAFC" opacity=".55"/>` +
      `<path d="M37 21C38 24 37 27 37 31C37 36 44 36 44 30C44 26 43 23 46 19Z" fill="${c}" stroke="#0A070C" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M15 37C15 43 16 47 18 49" fill="none" stroke="${o}" stroke-width="2.4" stroke-linecap="round"/>`);
  }
  // el pincel, de pie, con la punta abajo en (24, 108)
  const PINCEL = '<path d="M19 6C19 1 29 1 29 6L27 58H21Z" fill="#8E68CF" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><path d="M22.5 10L22.5 40" stroke="#D9C9EC" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M17 56H31L33 74H15Z" fill="#D9C9EC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><path d="M16 63H32M16 68H32" stroke="#40264F" stroke-width="2"/>' +
    '<path class="m-pintar-cerdas" d="M15 74H33C37 86 33 98 24 108C22 100 12 90 15 74Z" fill="#FBFAFC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><path d="M21 80C20 88 21 94 24 100M27 80C28 86 27 90 26 94" fill="none" stroke="#0A070C" stroke-width="1.6" stroke-linecap="round"/>';

  function disposicion(n, W, H) {
    const planes = n === 3 ? [[2, 1], [3], [1, 1, 1]] : n === 4 ? [[2, 2], [4]] : [[n]];
    let mejor = null;
    for (const filas of planes) {
      // con el telefono de lado casi no queda alto: nunca un tamano negativo
        const s = Math.max(40, Math.min(150, (W - 16) / Math.max(...filas) - 10, (H - 8) / filas.length - 8));
      if (!mejor || s > mejor.s + 2) mejor = { s, filas };
    }
    return mejor;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim;
    const memoria = ctx.memoria.pintar || (ctx.memoria.pintar = { pintados: {}, pincel: null });
    let actual = paso, acabado = false, juzgando = false;
    let cola = Promise.resolve();   // el pincel hace una cosa detras de otra

    // ---- las cosas sin pintar
    const n = paso.cosas.length;
    const { s, filas } = disposicion(n, ctx.ancho, ctx.alto);
    const sueloFila = ctx.alto / filas.length;
    let i = 0;
    const cosas = [];
    filas.forEach((cuantas, f) => {
      for (let c = 0; c < cuantas; c++, i++) {
        const [id, dibujo, tam] = paso.cosas[i];
        const lado = tam === 'p' ? s * 0.52 : s;
        const cx = ctx.ancho / cuantas * (c + 0.5), cy = sueloFila * (f + 0.5) + (filas.length === 1 && c % 2 ? 14 : 0);
        const fondo = lleno(EP.ui.dibujo(dibujo, { tam: lado, estado: 'blanco' }));
        const capas = el('div', { class: 'm-pintar-capas' }, el('div', { class: 'm-pintar-capa' }, fondo));
        const sobre = el('div', { class: 'm-pintar-capa' });
        const cuerpo = el('div', { class: 'm-pintar-cuerpo' }, capas, sobre);
        const boton = el('button', { type: 'button', class: 'm-pintar-cosa', 'aria-label': id }, cuerpo);
        ctx.zona.append(el('div', { 'data-entra': true }, bloque('m-pintar-sitio', cx - lado / 2, cy - lado / 2, lado, lado, boton)));
        const cosa = { id, dibujo, tam, lado, x: cx - lado / 2, y: cy - lado / 2, cuerpo, capas, sobre, boton };
        cosas.push(cosa);
        if (memoria.pintados[id]) capas.append(pintura(cosa, memoria.pintados[id]));
      }
    });
    function pintura(c, color) {
      return el('div', { class: 'm-pintar-capa', data: { color } }, lleno(EP.ui.dibujo(c.dibujo, { tam: c.lado, color })));
    }

    // ---- la bandeja: botes y pincel
    const base = ctx.punto(ctx.bandeja);
    const W = ctx.medidas.ancho, izq = base[0] - W / 2;
    const huecos = paso.botes.length + 1, anchoHueco = (W - 8) / huecos;
    const altoBote = Math.min(60, ctx.altoBandeja - 20);
    const botes = paso.botes.map((color, k) => {
      const x = izq + 4 + anchoHueco * (k + 0.5), w = Math.min(58, anchoHueco - 4);
      const cuerpo = el('div', { class: 'm-pintar-cuerpo' }, bote(color));
      const boton = el('button', { type: 'button', class: 'm-pintar-bote', 'aria-label': color }, cuerpo);
      ctx.zona.append(el('div', { 'data-entra': true }, bloque('m-pintar-sitio', x - w / 2, base[1] - altoBote / 2 + 4, w, altoBote, boton)));
      EP.gestos.tocar(boton, () => mojar(k), { apretar: false, sonido: null });
      return { color, boton, cuerpo, x, y: base[1] - altoBote / 2 + 4 };
    });

    const altoP = Math.min(104, ctx.altoBandeja + 8), anchoP = 48;
    const casaP = { x: izq + 4 + anchoHueco * (huecos - 0.5) - anchoP / 2, y: base[1] + ctx.altoBandeja / 2 - altoP - 2 };
    const punta = [anchoP / 2, altoP];
    const dibujoPincel = svg('0 0 48 112', PINCEL, 'm-pintar-pincel');
    const cuerpoPincel = el('div', { class: 'm-pintar-cuerpo m-pintar-mango' }, dibujoPincel);
    const pincel = el('div', { class: 'm-pintar-brocha', style: { width: '100%', height: '100%' } }, cuerpoPincel);
    ctx.zona.append(el('div', { 'data-entra': true }, bloque('m-pintar-sitio m-pintar-arriba', casaP.x, casaP.y, anchoP, altoP, pincel)));
    const cerdas = dibujoPincel.querySelector('.m-pintar-cerdas');
    const colorear = (c) => cerdas.setAttribute('fill', c ? tono(c) : '#FBFAFC');
    colorear(memoria.pincel);

    // lleva la punta a un punto de la zona
    const hasta = (p) => ({ x: p[0] - casaP.x - punta[0], y: p[1] - casaP.y - punta[1] });
    const aCasa = () => anim.volar(pincel, { x: 0, y: 0, giro: 0 }, { ms: 480, alto: 30, curva: 'pluma' });
    const encola = (fn) => { cola = cola.then(fn); return cola; };
    const eligiendo = () => { ctx.zona.classList.add('m-pintar-elige'); anim.espera(1100).then(() => ctx.zona.classList.remove('m-pintar-elige')); };

    function mojar(k) {
      if (acabado || juzgando) return;
      ctx.toca();
      const b = botes[k];
      memoria.pincel = b.color;
      encola(() => anim.volar(pincel, { ...hasta([b.x, b.y + 4]), giro: -12 }, { ms: 380, alto: 46 }).then(() => {
        if (EP.sonido) EP.sonido.toca('gota');
        anim.fotogramas(b.cuerpo, [{ escX: 1.12, escY: 0.88, en: 0.35 }, { escX: 0.96, escY: 1.05, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 });
        return anim.fotogramas(pincel, [{ y: hasta([b.x, b.y + 18]).y, giro: 6, en: 0.45 }, { y: hasta([b.x, b.y - 8]).y, giro: 0, en: 1 }], { ms: 300 });
      }).then(() => { colorear(b.color); return aCasa(); }));
    }

    // p = punto de la zona donde se toca la cosa
    function pintar(c, p, desdeDedo) {
      if (acabado || juzgando) return;
      ctx.toca();
      if (!memoria.pincel) {
        eligiendo();
        anim.fotogramas(cuerpoPincel, [{ giro: -14, en: 0.25 }, { giro: 12, en: 0.55 }, { giro: -6, en: 0.8 }, { giro: 0, en: 1 }], { ms: 500 });
        return;
      }
      juzgando = true;
      arrastre.activo(false);
      const color = memoria.pincel;
      const x = Math.max(c.x + c.lado * 0.15, Math.min(c.x + c.lado * 0.85, p[0]));
      const y = Math.max(c.y + c.lado * 0.15, Math.min(c.y + c.lado * 0.85, p[1]));
      encola(() => (desdeDedo
        ? anim.a(pincel, hasta([x, y]), { ms: 140, curva: 'entrada' })
        : anim.volar(pincel, { ...hasta([x, y]), giro: -10 }, { ms: 420, alto: 50 }))
        .then(() => extender(c, color, [x - c.x, y - c.y]))
        .then(() => {
          const bien = c.id === actual.cosa && color === actual.color;
          return bien ? acierta(c, color) : falla(c, color);
        }));
    }

    // el color crece desde el punto tocado, con dos pinceladas
    function extender(c, color, [px, py]) {
      const capa = pintura(c, color);
      capa.classList.add('m-pintar-nueva');
      c.capas.append(capa);
      c.nueva = capa;
      const R = Math.ceil(Math.hypot(Math.max(px, c.lado - px), Math.max(py, c.lado - py))) + 8;
      anim.claves(capa, [{ clipPath: `circle(0px at ${px}px ${py}px)` }, { clipPath: `circle(${R}px at ${px}px ${py}px)` }], { ms: 760, curva: 'vaiven' });
      const L = c.lado, trazos = [
        `M${px - L * 0.34} ${py - L * 0.06}Q${px - L * 0.04} ${py - L * 0.3} ${px + L * 0.3} ${py - L * 0.12}`,
        `M${px + L * 0.3} ${py + L * 0.1}Q${px} ${py + L * 0.32} ${px - L * 0.28} ${py + L * 0.18}`
      ];
      const hoja = svg(`0 0 ${L} ${L}`, trazos.map((d) => `<path d="${d}" pathLength="1" fill="none" stroke="${tono(color, 'claro')}" stroke-width="${Math.max(7, L * 0.08)}" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1"/>`).join(''), 'm-pintar-trazos');
      c.sobre.append(hoja);
      hoja.querySelectorAll('path').forEach((t, k) => anim.claves(t, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms: 300, espera: k * 300, curva: 'vaiven' }));
      if (EP.sonido) EP.sonido.toca('brillo');
      const d = L * 0.22;
      anim.fotogramas(pincel, [
        { ...hasta([c.x + px - d, c.y + py - d * 0.6]), giro: -22, en: 0.25 }, { ...hasta([c.x + px + d, c.y + py - d * 0.8]), giro: 20, en: 0.5 },
        { ...hasta([c.x + px + d * 0.8, c.y + py + d]), giro: 14, en: 0.72 }, { ...hasta([c.x + px - d, c.y + py + d * 0.8]), giro: -16, en: 1 }
      ], { ms: 760 });
      return anim.espera(780).then(() => {
        capa.style.clipPath = '';
        anim.a(hoja, { op: 0 }, { ms: 260, curva: 'salida' }).then(() => hoja.remove());
      });
    }

    function acierta(c, color) {
      // la capa nueva sustituye a la anterior
      c.capas.querySelectorAll('.m-pintar-capa[data-color]').forEach((x) => { if (x !== c.nueva) x.remove(); });
      memoria.pintados[c.id] = color;
      acabado = true;
      aCasa();
      EP.ui.estrellas(c.boton, { color });
      const salto = [{ y: -16, escX: 0.95, escY: 1.07, en: 0.3 }, { y: 0, escX: 1.1, escY: 0.9, en: 0.62 }, { y: -4, escX: 1, escY: 1.02, en: 0.82 }, { y: 0, escY: 1, en: 1 }];
      anim.fotogramas(c.cuerpo, salto, { ms: 560 });
      let espera = 620;
      if (ctx.orden === ctx.total - 1) {
        // al final bailan todas las pintadas
        cosas.filter((o) => memoria.pintados[o.id]).forEach((o, k) => anim.fotogramas(o.cuerpo, [
          { y: -14, giro: -9, en: 0.2 }, { y: 0, giro: 0, escY: 0.93, en: 0.4 }, { y: -14, giro: 9, escY: 1.03, en: 0.6 }, { y: 0, giro: 0, escY: 0.95, en: 0.8 }, { escY: 1, en: 1 }
        ], { ms: 900, espera: 420 + k * 70 }));
        espera = 1480;
      }
      return anim.espera(espera).then(() => { ctx.acierto({ origen: c.boton }); });
    }

    // la pintura chorrea y cae
    function falla(c, color) {
      const capa = c.nueva;
      aCasa();
      capa.style.clipPath = 'inset(0% -10% -10% -10%)';
      const L = c.lado;
      for (let k = 0; k < 5; k++) {
        const g = bloque('m-pintar-gota', L * (0.18 + 0.16 * k) - 6, L * (0.45 + (k % 3) * 0.1), 12, 17,
          svg('0 0 12 17', `<path d="M6 1C8 6 11 8 11 11.5A5 5 0 0 1 1 11.5C1 8 4 6 6 1Z" fill="${tono(color)}" stroke="#0A070C" stroke-width="1.8"/>`));
        c.sobre.append(g);
        anim.pose(g, { esc: 0.4, op: 0 });
        anim.fotogramas(g, [{ esc: 1, op: 1, y: 6, en: 0.3, curva: 'salida' }, { y: L * 0.55, escY: 1.3, op: 1, en: 0.85 }, { y: L * 0.62, escX: 1.5, escY: 0.3, op: 0, en: 1 }], { ms: 720, espera: k * 60 }).then(() => g.remove());
      }
      anim.fotogramas(c.cuerpo, [{ escY: 0.95, escX: 1.03, en: 0.3 }, { giro: -3, en: 0.55 }, { giro: 2, en: 0.75 }, { giro: 0, escX: 1, escY: 1, en: 1 }], { ms: 700 });
      return anim.claves(capa, [{ clipPath: 'inset(0% -10% -10% -10%)' }, { clipPath: 'inset(110% -10% -10% -10%)' }], { ms: 800, curva: 'salida' }).then(() => {
        capa.remove();
        const pedida = cosas.find((o) => o.id === actual.cosa);
        const clave = c === pedida ? 'color' : c.dibujo === pedida.dibujo && c.tam !== pedida.tam ? 'tam' : 'cosa';
        ctx.fallo(clave, { origen: c.boton }).then(() => { juzgando = false; arrastre.activo(true); });
      });
    }

    cosas.forEach((c) => EP.gestos.tocar(c.boton, (ev) => {
      const z = ctx.zona.getBoundingClientRect();
      pintar(c, ev && ev.clientX !== undefined ? [ev.clientX - z.left, ev.clientY - z.top] : [c.x + c.lado / 2, c.y + c.lado / 2]);
    }, { apretar: false, sonido: null }));

    const arrastre = EP.gestos.arrastrable(pincel, {
      destinos: () => (acabado || juzgando ? [] : [...cosas.map((c) => c.boton), ...botes.map((b) => b.boton)]),
      alcance: 14,
      alCoger: () => ctx.toca(),
      al: (destino, { x, y }) => {
        const k = botes.findIndex((b) => b.boton === destino);
        const c = cosas.find((o) => o.boton === destino);
        if (k >= 0) { mojar(k); return true; }
        if (!c) return false;
        if (!memoria.pincel) { pintar(c, [0, 0]); return false; }
        // la punta del pincel manda: se pinta donde esta ella
        const z = ctx.punto([x, y]), pose = EP.anim.leer(pincel);
        const p = [casaP.x + pose.x + punta[0], casaP.y + pose.y + punta[1]];
        const dentro = (q) => q[0] >= c.x && q[0] <= c.x + c.lado && q[1] >= c.y && q[1] <= c.y + c.lado;
        pintar(c, dentro(z) ? z : p, true);
        return true;
      }
    });

    const tocar = (e) => ({ tipo: 'tocar', en: e });
    const boteDe = (color) => botes.find((b) => b.color === color).boton;
    const conPincel = (c) => ({ tipo: 'arrastrar', de: pincel, a: c.boton });
    const objetivo = () => cosas.find((c) => c.id === actual.cosa);
    return {
      jugadas() {
        if (acabado) return [];
        return memoria.pincel === actual.color ? [conPincel(objetivo())] : [tocar(boteDe(actual.color)), conPincel(objetivo())];
      },
      jugadaMala() {
        if (acabado) return null;
        if (memoria.pincel === actual.color) return [conPincel(cosas.find((c) => c.id !== actual.cosa))];
        if (memoria.pincel) return [conPincel(objetivo())];
        return [tocar(boteDe(actual.botes.find((c) => c !== actual.color))), conPincel(objetivo())];
      },
      demo: () => ({ tipo: 'arrastrar', de: pincel, a: botes[0].boton }),
      // los pasos siguientes pintan las mismas cosas: nada se mueve de sitio
      siguiente(nuevo) {
        const misma = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        if (!misma(nuevo.cosas, actual.cosas) || !misma(nuevo.botes, actual.botes)) return false;
        actual = nuevo;
        ctx.orden++;
        acabado = false; juzgando = false;
        arrastre.activo(true);
        return true;
      }
    };
  }

  EP.mecanica('pintar', {
    asignatura: 'ingles',
    fondo: () => 'papel',
    bandeja: () => 96,
    validar(paso, util) {
      const malo = [];
      for (const [, dibujo] of paso.cosas) if (!util.dibujo(dibujo)) malo.push('no hay dibujo de ' + dibujo);
      if (paso.cosas.length < 3 || paso.cosas.length > 4) malo.push('tres o cuatro cosas');
      if (paso.botes.length < 4 || paso.botes.length > 5) malo.push('cuatro o cinco botes');
      if (!util.distintos(paso.botes)) malo.push('botes repetidos');
      if (!util.distintos(paso.cosas.map((c) => c[0]))) malo.push('cosas repetidas');
      if (!paso.botes.includes(paso.color)) malo.push('no hay bote del color pedido');
      if (!paso.cosas.some((c) => c[0] === paso.cosa)) malo.push('no esta la cosa pedida');
      return malo;
    },
    montar
  });
})();
