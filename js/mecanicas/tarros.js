// tarros: cada cosa a su tarro (o a su contenedor de la calle). Se comprueba al caer.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };
  const nombreDe = (paso, d) => (paso.nombres && paso.nombres[d]) || EP.datos.nombres[d] || d;
  const CHICA = 32;

  const lienzo = (w, h, clase) => el('svg', { class: 'ep-suelta ' + (clase || ''), width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  const trazo = (puntos, semilla, amp = 2.2) => {
    const p = [];
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1], b = puntos[i];
      p.push(...EP.trazo.seg(a, b, Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6))));
    }
    return EP.trazo.linea(p, semilla, amp);
  };
  const pinta = (svg, d, relleno, ancho = 3.4, color = '#0A070C', extra = {}) => {
    const c = el('path', Object.assign({ d, fill: relleno, stroke: ancho ? color : 'none', 'stroke-width': ancho, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, extra));
    svg.append(c);
    return c;
  };

  // tarro de cristal: detras el vidrio, delante el brillo y el borde; el corcho aparte
  function tarroCristal(w, h, semilla) {
    const boca = w * 0.56, x0 = (w - boca) / 2, x1 = w - x0, hombro = 30, y = 8;
    const silueta = [[x0, y + 6], [x0, y + 14], [x0 - 4, y + 18], [8, hombro + 8], [4, hombro + 22], [4, h - 16], [8, h - 6], [20, h - 3], [w - 20, h - 3], [w - 8, h - 6], [w - 4, h - 16], [w - 4, hombro + 22], [w - 8, hombro + 8], [x1 + 4, y + 18], [x1, y + 14], [x1, y + 6]];
    const d = trazo(silueta, semilla);
    const atras = lienzo(w, h), delante = lienzo(w, h, 'm-tarros-frente');
    pinta(atras, d + 'Z', '#EFE7F7', 0);
    pinta(atras, trazo([[x0, y + 6], [x1, y + 6]], semilla + 1), 'none', 2, '#8F7C99');
    pinta(delante, d, 'none', 3.8);
    pinta(delante, trazo([[x0 - 5, y + 3], [x1 + 5, y + 2], [x1 + 5, y + 10], [x0 - 5, y + 11], [x0 - 5, y + 3]], semilla + 2, 1.6), '#FBFAFC', 3.2);
    pinta(delante, trazo([[11, hombro + 24], [11, h - 30]], semilla + 3), 'none', 3, '#FBFAFC');
    pinta(delante, trazo([[11, hombro + 24], [11, h - 30]], semilla + 3), 'none', 1.2, '#8E68CF');
    pinta(delante, trazo([[w - 11, h - 42], [w - 12, h - 18]], semilla + 4), 'none', 2.4, '#B79BE0');
    const cw = Math.round(boca * 0.66);
    const corcho = lienzo(cw, 28, 'm-tarros-corcho');
    pinta(corcho, trazo([[3, 4], [cw * 0.5, 2], [cw - 3, 4], [cw - 9, 25], [cw * 0.5, 26], [9, 25], [3, 4]], semilla + 5, 1.6), '#B79BE0', 3.4);
    pinta(corcho, trazo([[5, 9], [cw - 5, 9]], semilla + 6, 1.4), 'none', 2);
    for (let i = 0; i < 4; i++) corcho.append(el('circle', { cx: 13 + i * (cw - 26) / 3, cy: 15 + (i % 2) * 5, r: 1.8, fill: '#40264F' }));
    Object.assign(corcho.style, { left: (w - cw) / 2 + 'px', top: '-14px' });
    return { atras, delante, corcho };
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, n = paso.tarros.length;

    // ---- medidas: rejilla 4 x 2 arriba, tarros abajo
    const col = W / 4;
    const altoTarro = Math.max(110, Math.min(150, Math.round(H * 0.4)));
    const tam = Math.max(44, Math.min(64, Math.floor((H - altoTarro - 8) / 2 - 40), Math.floor(col - 12)));
    const fila = tam + 39;
    const aire = Math.max(0, H - 2 * fila - altoTarro);
    const y0 = aire * 0.25;
    const yTarro = Math.min(H - altoTarro - 2, y0 + 2 * fila + Math.max(8, aire * 0.45));
    const anchoTarro = Math.min(n === 2 ? 150 : 106, Math.floor(W / n) - 4);

    const guardado = ctx.memoria.tarros;
    let orden = ctx.orden;
    const puestas = guardado && guardado.paso === orden ? guardado.puestas.slice() : [];
    const anota = () => { ctx.memoria.tarros = { paso: orden, puestas }; };
    let acabado = false;

    // ---- tarros
    const tarros = paso.tarros.map((t, i) => {
      const cx = W * (i + 0.5) / n, x = cx - anchoTarro / 2;
      const todo = el('div', { class: 'm-tarros-todo', style: { width: anchoTarro, height: altoTarro } });
      const dentro = el('div', { class: 'm-tarros-dentro' });
      const caja = el('div', { class: 'm-tarros-tarro', 'data-tarro': t.id, style: { left: x, top: yTarro, width: anchoTarro, height: altoTarro } }, todo);
      const tarro = { t, i, cx, caja, todo, dentro, dentroN: 0, x };
      if (t.color) {
        const lado = Math.min(anchoTarro + 8, altoTarro + 2);
        const d = EP.ui.dibujo('contenedor', { tam: lado, color: t.color });
        d.classList.add('m-tarros-cubo');
        Object.assign(d.style, { left: (anchoTarro - lado) / 2 + 'px', top: (altoTarro - lado) + 'px' });
        todo.append(dentro, d);
        // la tapa va en su propio svg: girar un grupo de dentro obliga a recolocar la pagina en cada cuadro
        const grupo = d.querySelector('[data-capa="tapa"]');
        if (grupo) {
          const hojaTapa = d.cloneNode(false);
          hojaTapa.append(grupo);
          const [vx, vy, vw, vh] = d.getAttribute('viewBox').split(' ').map(Number), k = Math.min(lado / vw, lado / vh);
          hojaTapa.style.transformOrigin = `${(lado - vw * k) / 2 + (92 - vx) * k}px ${(lado - vh * k) / 2 + (36 - vy) * k}px`;
          todo.append(hojaTapa);
          tarro.tapa = hojaTapa;
        }
        tarro.bocaY = yTarro + altoTarro - lado * 0.78;
      } else {
        const v = tarroCristal(anchoTarro, altoTarro, 7 + i * 13);
        tarro.corcho = v.corcho;
        todo.append(v.atras, dentro, v.delante, v.corcho);
        anim.pose(v.corcho, { x: anchoTarro * 0.2, y: -2, giro: 24 });
        tarro.bocaY = yTarro + 4;
      }
      // el cartel: dibujo pequeno y texto, sobre el vidrio
      const rot = el('div', { class: 'm-tarros-cartel' });
      if (t.dibujo) rot.append(EP.ui.dibujo(t.dibujo, { tam: 24 }));
      rot.append(el('span', { text: t.texto }));
      todo.append(rot);
      tarro.rot = rot;
      caja.setAttribute('aria-label', t.texto);
      ctx.zona.append(el('div', { class: 'm-tarros-entra', 'data-entra': true }, caja));
      // el cartel se mide ya en la pagina
      const rw = Math.min(anchoTarro - (t.color ? -2 : 6), 144);
      rot.style.width = rw + 'px';
      const rh = rot.offsetHeight;
      rot.prepend(EP.ui.parche({ ancho: rw, alto: rh, semilla: 21 + i * 5, costura: null, borde: 2.6 }));
      rot.style.left = (anchoTarro - rw) / 2 + 'px';
      // en el tarro, arriba (lo de dentro cae al fondo); en el contenedor, delante del cuerpo
      rot.style.top = (t.color ? altoTarro - rh - 6 : Math.max(20, Math.min(30, altoTarro - CHICA - 10 - rh))) + 'px';
      return tarro;
    });

    // sitio de la cosa k dentro del tarro: en el fondo, sin amontonarse fuera
    function hueco(tarro, k) {
      const porFila = 4, paso_ = Math.min(CHICA - 2, (anchoTarro - CHICA - 12) / (porFila - 1));
      const c = k % porFila, f = Math.floor(k / porFila);
      return { x: anchoTarro / 2 + (c - 1.5) * paso_ - CHICA / 2, y: altoTarro - CHICA - 7 - f * 16 - (c % 2) * 3, giro: (c - 1.5) * 9 + (f ? 7 : 0) };
    }
    function guarda(tarro, d) {
      const k = tarro.dentroN++, s = hueco(tarro, k);
      const c = el('div', { class: 'm-tarros-chica', 'data-cosa': d, style: { left: s.x, top: s.y } }, el('div', {}, EP.ui.dibujo(d, { tam: CHICA })));
      tarro.dentro.append(c);
      anim.pose(c, { giro: s.giro });
      return { c, s };
    }
    function abre(tarro, si) {
      if (tarro.tapa) anim.a(tarro.tapa, { giro: si ? 42 : 0 }, { ms: si ? 420 : 500, curva: 'gelatina' });
      else if (tarro.corcho) anim.a(tarro.corcho, si ? { x: anchoTarro * 0.36, y: -12, giro: 48 } : { x: anchoTarro * 0.2, y: -1, giro: 24 }, { ms: 380, curva: 'gelatina' });
    }
    let cerca = null;
    function acerca(tarro) {
      if (tarro === cerca) return;
      if (cerca) abre(cerca, false);
      cerca = tarro;
      if (tarro) abre(tarro, true);
    }

    // ---- las ocho cosas
    const cosas = paso.cosas.map(([d, va], i) => {
      const f = Math.floor(i / 4), c = i % 4;
      const nombre = nombreDe(paso, d);
      const dib = el('span', { class: 'm-tarros-dib' }, EP.ui.dibujo(d, { tam }));
      const b = el('button', { type: 'button', class: 'm-tarros-cosa', 'data-cosa': d, 'aria-label': nombre, style: { width: col - 2, height: fila - 1 } },
        dib, el('span', { class: 'm-tarros-nombre', text: nombre }));
      const sitio = el('div', { class: 'm-tarros-sitio', 'data-entra': true, style: { left: c * col + 1, top: y0 + f * fila } }, b);
      ctx.zona.append(sitio);
      return { d, va, i, b, dib };
    });

    cosas.forEach((cosa) => {
      if (puestas.includes(cosa.i)) return;
      EP.gestos.arrastrable(cosa.b, {
        destinos: () => (acabado ? [] : tarros.map((t) => t.caja)),
        alcance: 20,
        alMover: ({ destino }) => acerca(tarros.find((t) => t.caja === destino) || null),
        alSoltar: () => acerca(null),
        al: (destino) => {
          const tarro = tarros.find((t) => t.caja === destino);
          if (!tarro || acabado) return false;
          return cosa.va === tarro.t.id ? acierta(cosa, tarro) : rebota(cosa, tarro);
        }
      });
    });
    puestas.forEach((i) => {
      const cosa = cosas[i];
      cosa.b.style.visibility = 'hidden';
      guarda(tarros.find((t) => t.t.id === cosa.va), cosa.d);
    });

    // donde esta ahora el dibujo de una cosa, en la zona
    function donde(cosa) { return ctx.punto(cosa.dib); }

    function acierta(cosa, tarro) {
      const [x, y] = donde(cosa);
      cosa.b.style.visibility = 'hidden';
      puestas.push(cosa.i);
      anota();
      const ultimo = puestas.length === cosas.length;
      if (ultimo) acabado = true;
      const viaja = el('div', { class: 'm-tarros-viaja', style: { left: x - tam / 2, top: y - tam / 2, width: tam, height: tam } }, EP.ui.dibujo(cosa.d, { tam }));
      ctx.zona.append(viaja);
      abre(tarro, true);
      const boca = tarro.bocaY - 16;
      anim.volar(viaja, { x: tarro.cx - x, y: boca - y, esc: CHICA / tam }, { ms: 340, alto: 34, curva: 'vaiven' }).then(() => {
        viaja.remove();
        const { c, s } = guarda(tarro, cosa.d);
        // cae desde la boca y bota en el fondo
        const x1 = anchoTarro / 2 - CHICA / 2 - s.x, y1 = boca - yTarro - CHICA / 2 - s.y;
        anim.pose(c, { x: x1, y: y1, giro: 0 });
        anim.espera(330).then(() => {
          sonar('tin');
          EP.ui.estrellas(tarro.rot, { n: 6, color: 'violeta' });
          if (cerca !== tarro) abre(tarro, false);
          anim.fotogramas(tarro.todo, [{ escX: 1.04, escY: 0.96, en: 0.3 }, { escX: 0.98, escY: 1.02, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 360 });
          if (tarro.corcho) anim.fotogramas(tarro.corcho, [{ y: -20, giro: -8, en: 0.4 }, { x: anchoTarro * 0.2, y: -1, giro: 24, en: 1 }], { ms: 480 });
        });
        return anim.fotogramas(c, [
          { x: x1 * 0.4, y: 0, giro: s.giro * 2, escX: 1.18, escY: 0.82, en: 0.56, curva: 'vaiven' },
          { x: 0, y: -13, escX: 0.95, escY: 1.06, en: 0.77 }, { x: 0, y: 0, giro: s.giro, escX: 1, escY: 1, en: 1 }
        ], { ms: 600 });
      });
      // el final empieza con la ultima ya dentro, sin esperar a que acabe de botar (todo cabe en 1,5 s)
      if (ultimo) anim.espera(640).then(final);
      return true;
    }

    // equivocado: pega en el borde, salta a un lado y vuelve a casa
    function rebota(cosa, tarro) {
      const p = EP.anim.leer(cosa.b);
      const [x, y] = donde(cosa);
      const bx = p.x + tarro.cx - x, by = p.y + tarro.bocaY - 8 - y;
      const lado = tarro.cx > W / 2 ? -1 : 1;
      sonar('soltar');
      ctx.fallo(undefined, { origen: tarro.caja });
      anim.fotogramas(tarro.todo, [{ giro: -4 * lado, en: 0.45 }, { giro: 3 * lado, en: 0.65 }, { giro: -1.5 * lado, en: 0.83 }, { giro: 0, en: 1 }], { ms: 620 });
      return anim.fotogramas(cosa.b, [
        { x: bx, y: by, giro: 0, esc: 0.85, en: 0.3, curva: 'salida' },
        { x: bx, y: by + 9, escX: 1.15, escY: 0.85, en: 0.46, curva: 'entrada' },
        { x: bx + lado * 34, y: by - 30, escX: 1, escY: 1, giro: lado * 70, en: 1 }
      ], { ms: 520 }).then(() => false);
    }

    // ---- final: corchos puestos (o tapas cerradas), saltan uno tras otro y lo vivo se mueve
    function final() {
      tarros.forEach((t, i) => {
        anim.espera(i * 80).then(() => {
          if (t.tapa) return anim.a(t.tapa, { giro: 0 }, { ms: 260, curva: 'salida' });
          return anim.fotogramas(t.corcho, [{ x: 0, y: -30, giro: 0, en: 0.5 }, { x: 0, y: 5, giro: 0, en: 0.85, curva: 'salida' }, { x: 0, y: 5, giro: 0, en: 1 }], { ms: 360 });
        }).then(() => {
          sonar('tin');
          anim.fotogramas(t.todo, [{ escX: 1.07, escY: 0.92, en: 0.18 }, { y: -24, escX: 0.96, escY: 1.05, en: 0.45 }, { y: 0, escX: 1.08, escY: 0.92, en: 0.72 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 520 });
          if (i === 0) {
            t.dentro.querySelectorAll('.m-tarros-chica > div').forEach((c, k) => anim.fotogramas(c, [{ y: -9, giro: -14, en: 0.25 }, { y: 0, giro: 12, en: 0.5 }, { y: -5, giro: -8, en: 0.75 }, { y: 0, giro: 0, en: 1 }], { ms: 700, espera: k * 60 }));
          }
        });
      });
      anim.espera(820).then(() => ctx.acierto({ origen: tarros[n - 1].rot }));
    }

    const gesto = (cosa, id) => ({ tipo: 'arrastrar', de: cosa.b, a: tarros.find((t) => t.t.id === id).caja });
    const libres = () => cosas.filter((c) => !puestas.includes(c.i));
    return {
      jugadas: () => libres().map((c) => gesto(c, c.va)),
      jugadaMala() {
        const c = libres()[0];
        return c ? [gesto(c, paso.tarros.find((t) => t.id !== c.va).id)] : null;
      },
      demo() {
        const c = libres()[0];
        // hacia el medio de los tarros: ensena el gesto sin decir cual
        return c ? { tipo: 'arrastrar', de: c.b, a: [ctx.medidas.ancho / 2, ctx.zona.getBoundingClientRect().top - document.getElementById('juego').getBoundingClientRect().top + yTarro + 10] } : null;
      }
    };
  }

  EP.mecanica('tarros', {
    asignatura: 'medio',
    fondo: () => 'papel',
    validar(paso, util) {
      const malo = [];
      if (!Array.isArray(paso.tarros) || paso.tarros.length < 2 || paso.tarros.length > 3) return ['tienen que ser dos o tres tarros'];
      if (!Array.isArray(paso.cosas) || paso.cosas.length !== 8) return ['tienen que ser ocho cosas'];
      const ids = paso.tarros.map((t) => t.id);
      if (new Set(ids).size !== ids.length) malo.push('tarros repetidos');
      if (new Set(paso.cosas.map((c) => c[0])).size !== paso.cosas.length) malo.push('cosas repetidas');
      for (const [d, id] of paso.cosas) {
        if (!ids.includes(id)) malo.push(d + ' va a un tarro que no existe');
        if (!util.dibujo(d)) malo.push('falta el dibujo ' + d);
        if (!nombreDe(paso, d)) malo.push('falta el nombre de ' + d);
      }
      for (const t of paso.tarros) {
        if (!paso.cosas.some((c) => c[1] === t.id)) malo.push('tarro vacio: ' + t.id);
        if (t.dibujo && !util.dibujo(t.dibujo)) malo.push('falta el dibujo ' + t.dibujo);
        if (t.color && !EP.colores[t.color]) malo.push('color desconocido: ' + t.color);
      }
      return malo;
    },
    montar
  });
})();
