// colocar: un cuartito con uno o dos muebles y siluetas punteadas; la cosa espera en la bandeja y va donde dice la formula.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const RELACIONES = ['on', 'in', 'under', 'next to', 'behind', 'in front of', 'between'];
    const bloque = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, hijos);
  const cosaSvg = (nombre, estado) => {
    const s = EP.ui.dibujo(nombre, { tam: 64, estado });
    s.setAttribute('width', '100%');
    s.setAttribute('height', '100%');
    return s;
  };

  // todo en unidades del cuarto: x desde la izquierda del primer mueble, y = altura sobre el suelo
  function plano(paso) {
    const A = EP.arte.muebles, S = A.S;
    const nombres = paso.muebles;
    const hayEntre = paso.huecos.some((h) => h[0] === 'between');
    const separacion = hayEntre ? S + 30 : 14;
    const muebles = [];
    let x = 0;
    nombres.forEach((n) => {
      const t = A.talla(n);
      muebles.push({ nombre: n, x, w: t.w, h: t.h });
      x += t.w + separacion;
    });
    const huecos = paso.huecos.map(([rel, i, j]) => {
      const m = muebles[i];
      if (rel === 'between') {
        const a = muebles[Math.min(i, j)], b = muebles[Math.max(i, j)];
        return { rel, i, x: (a.x + a.w + b.x) / 2, y: 0, t: S };
      }
      const lado = muebles.length > 1 && i === 0 ? -1 : 1;
      const [dx, dy] = A.sitio(m.nombre, rel, lado);
      return { rel, i, x: m.x + dx, y: dy, t: rel === 'in front of' ? S * 1.1 : S, entrada: A.entrada(m.nombre, rel) };
    });
    let x0 = 0, x1 = x - separacion, y0 = 0, y1 = Math.max(...muebles.map((m) => m.h));
    for (const h of huecos) {
      x0 = Math.min(x0, h.x - h.t / 2); x1 = Math.max(x1, h.x + h.t / 2);
      y0 = Math.min(y0, h.y); y1 = Math.max(y1, h.y + h.t);
    }
    return { muebles, huecos, x0, x1, y0, y1 };
  }

  function montar(ctx, paso) {
    const A = EP.arte.muebles, anim = ctx.anim;
    const P = plano(paso);
    const margen = 4;
    const k = Math.min((ctx.ancho - margen * 2) / (P.x1 - P.x0), (ctx.alto - 14) / (P.y1 - P.y0), 1.8);
    // si el ancho manda y sobra alto, los muebles crecen hacia arriba (hasta un tercio mas); las cosas no se deforman
    const ky = k * Math.max(1, Math.min(1.32, (ctx.alto - 14) / ((P.y1 - P.y0) * k)));
    const ox = (ctx.ancho - (P.x1 - P.x0) * k) / 2 - P.x0 * k;
    // el cuarto se sienta en la parte baja de la zona, sin quedar pegado al borde
    const libre = ctx.alto - (P.y1 - P.y0) * ky;
    const suelo = ctx.alto - Math.max(6, libre * 0.34) + P.y0 * ky;

    let acabado = false, juzgando = false, puesto = -1;

    // ---- el cuarto
    const linea = el('svg', { class: 'm-colocar-suelo', width: ctx.ancho + 32, height: 14, viewBox: `0 0 ${ctx.ancho + 32} 14`, style: { left: -16, top: suelo - 7 }, 'aria-hidden': 'true' },
      el('path', { d: EP.trazo.linea(EP.trazo.seg([-4, 7], [ctx.ancho + 36, 7], 60), 9, 2.4), fill: 'none', stroke: '#0A070C', 'stroke-width': 3.4, 'stroke-linecap': 'round' }));
    ctx.zona.append(el('div', { class: 'm-colocar-raya', 'data-entra': true }, linea));

    const capaAtras = el('div', { class: 'm-colocar-capa' }), capaMuebles = el('div', { class: 'm-colocar-capa' }),
      capaDentro = el('div', { class: 'm-colocar-capa' }),   // dentro de la caja: delante del fondo y detras de la cara
      capaMedio = el('div', { class: 'm-colocar-capa' }), capaDelante = el('div', { class: 'm-colocar-capa' }),
      capaFrente = el('div', { class: 'm-colocar-capa' });
    ctx.zona.append(capaAtras, capaMuebles, capaDentro, capaMedio, capaDelante, capaFrente);

    const muebles = P.muebles.map((m, i) => {
      const x = ox + m.x * k, y = suelo - m.h * ky, w = m.w * k, h = m.h * ky;
      const partes = [];
      const capa = (donde, cual) => {
        const html = A.svg(m.nombre, cual);
        if (!html) return;
        const mueve = el('div', { class: 'm-colocar-mueve', html });
        // la segunda silla mira a la primera
        const giro = el('div', { class: 'm-colocar-giro' + (m.nombre === 'silla' && i === 1 && paso.muebles[0] === 'silla' ? ' m-colocar-espejo' : '') }, mueve);
        donde.append(el('div', { 'data-entra': true, class: 'm-colocar-capa' }, bloque('m-colocar-mueble', x, y, w, h, giro)));
        partes.push(mueve);
      };
      capa(capaMuebles, 'atras');
      capa(capaMedio, 'delante');
      return { ...m, x, y, w, h, partes };
    });

    // ---- siluetas y blancos de toque
    const huecos = P.huecos.map((h) => {
      const t = h.t * k, x = ox + h.x * k - t / 2, y = suelo - h.y * ky - t;
      const capa = h.rel === 'behind' ? capaAtras : h.rel === 'in' ? capaDentro : capaDelante;
      const sombra = bloque('m-colocar-sombra', x, y, t, t, cosaSvg(paso.cosa, 'sombra'));
      capa.append(el('div', { 'data-entra': true, class: 'm-colocar-capa' }, sombra));
      return { ...h, x, y, t, capa, sombra, blanco: null };
    });
    // los blancos van encima de todo; el de una silueta escondida se centra en lo que se ve de ella
    huecos.forEach((h) => {
      const lado = Math.max(56, h.t * 0.9);
      let cx = h.x + h.t / 2, cy = h.y + h.t / 2;
      if (h.rel === 'in') cy = h.y + h.t * 0.3;
      if (h.rel === 'behind') cx = h.x + h.t * 0.72;
      cx = Math.max(lado / 2, Math.min(ctx.ancho - lado / 2, cx));
      h.blanco = el('button', { type: 'button', class: 'm-colocar-blanco', 'aria-label': h.rel, style: { left: cx - lado / 2, top: cy - lado / 2, width: lado, height: lado } });
      capaFrente.append(h.blanco);
    });

    // ---- la cosa en la bandeja
    const bx = ctx.punto(ctx.bandeja);
    const tamBandeja = Math.min(76, ctx.altoBandeja - 12);
    const cuerpo = el('div', { class: 'm-colocar-cuerpo' }, cosaSvg(paso.cosa));
    const cosa = el('div', { class: 'm-colocar-cosa', style: { width: '100%', height: '100%' } }, cuerpo);
    const casa = bloque('m-colocar-casa', bx[0] - tamBandeja / 2, bx[1] - tamBandeja / 2, tamBandeja, tamBandeja, cosa);
    ctx.zona.append(el('div', { 'data-entra': true, class: 'm-colocar-capa m-colocar-arriba' }, casa));
    // en vuelo pasa por una capa propia, por encima de los muebles
    const aire = el('div', { class: 'm-colocar-capa m-colocar-arriba' });
    ctx.zona.append(aire);

    huecos.forEach((h, i) => EP.gestos.tocar(h.blanco, () => poner(i), { apretar: false, sonido: null }));
    const arrastre = EP.gestos.arrastrable(cosa, {
      destinos: () => (acabado || juzgando ? [] : huecos.map((h) => h.blanco)),
      alcance: 22,
      alCoger: () => { ctx.zona.classList.add('m-colocar-buscando'); ctx.toca(); },
      alSoltar: () => ctx.zona.classList.remove('m-colocar-buscando'),
      al: (destino, { x, y }) => {
        const i = elegido(destino, ctx.punto([x, y]));
        if (i < 0 || acabado || juzgando) return false;
        poner(i);
        return true;
      }
    });

    // el hueco mas cercano al dedo, para que dos blancos pegados no se confundan
    function elegido(destino, p) {
      if (!destino) return -1;
      const cerca = huecos.map((h, i) => [Math.hypot(p[0] - (h.x + h.t / 2), p[1] - (h.y + h.t / 2)), i]).sort((a, b) => a[0] - b[0]);
      const marcado = huecos.findIndex((h) => h.blanco === destino);
      const d = Math.hypot(p[0] - (huecos[marcado].x + huecos[marcado].t / 2), p[1] - (huecos[marcado].y + huecos[marcado].t / 2));
      return d <= cerca[0][0] + 14 ? marcado : cerca[0][1];
    }

    function aterriza() {
      if (EP.sonido) EP.sonido.toca('soltar');
      return anim.fotogramas(cuerpo, [{ escX: 1.14, escY: 0.84, en: 0.22 }, { escX: 0.94, escY: 1.07, en: 0.55 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 });
    }

    function poner(i) {
      if (acabado || juzgando || cosa.epMudando) return;
      juzgando = true;
      arrastre.activo(false);
      ctx.toca();
      const h = huecos[i];
      puesto = i;
      h.sombra.classList.add('m-colocar-llena');
      // punto de paso: a donde llega volando antes de meterse (detras del arbol se entra por un lado)
      const [ex, ey] = h.entrada ? [h.entrada[0] * k, h.entrada[1] * ky] : h.rel === 'in' ? [0, h.t * 1.05] : [0, 0];
      const paso1 = bloque('m-colocar-casa', h.x + ex, h.y - ey, h.t, h.t);
      aire.append(paso1);
      // el arco depende de lo lejos que este: soltada encima de su sitio, no vuelve a saltar
      const [ax, ay] = ctx.punto(cosa);
      const lejos = Math.hypot(ax - (h.x + h.t / 2 + ex), ay - (h.y + h.t / 2 - ey));
      // soltada casi en su sitio llega enseguida
      const vuelo = anim.mudar(cosa, paso1, { ms: lejos < 60 ? 300 : 420, alto: Math.min(h.rel === 'under' || h.rel === 'in front of' ? 24 : 70, lejos * 0.4) });
      const llegada = vuelo.then(() => {
        const destino = bloque('m-colocar-casa', h.x, h.y, h.t, h.t);
        h.capa.append(destino);
        h.destino = destino;
        destino.append(cosa);
        paso1.remove();
        // si no es el sitio, resbala sin esperar a que termine de posarse: la respuesta llega en seguida
        const posa = () => (i === paso.bien ? aterriza() : (aterriza(), undefined));
        if (!ex && !ey) return posa();
        anim.pose(cosa, { x: ex, y: -ey });
        return anim.a(cosa, { x: 0, y: 0 }, { ms: i === paso.bien ? 320 : 220, curva: h.rel === 'in' ? 'vaiven' : 'suave' }).then(posa);
      });
      llegada.then(() => (i === paso.bien ? bien(h) : mal(h)));
    }

    function reacciona(h) {
      const m = muebles[h.i];
      if (!m) return;
      const golpe = {
        cama: [{ escY: 0.9, escX: 1.03, en: 0.25 }, { escY: 1.06, escX: 0.98, en: 0.55 }, { escY: 0.98, en: 0.78 }, { escY: 1, escX: 1, en: 1 }],
        silla: [{ giro: -3, en: 0.2 }, { giro: 2.4, en: 0.45 }, { giro: -1.2, en: 0.7 }, { giro: 0, en: 1 }],
        arbol: [{ giro: 1.8, en: 0.25 }, { giro: -1.4, en: 0.55 }, { giro: 0.7, en: 0.8 }, { giro: 0, en: 1 }]
      }[m.nombre] || [{ escY: 0.95, escX: 1.02, en: 0.25 }, { escY: 1.03, escX: 0.99, en: 0.55 }, { escY: 1, escX: 1, en: 1 }];
      m.partes.forEach((p) => anim.fotogramas(p, golpe, { ms: 620 }));
      if (m.nombre === 'arbol') cae(m);
    }
    function cae(m) {
      const hoja = bloque('m-colocar-hoja', m.x + m.w * 0.72, m.y + m.h * 0.45, 22, 22, EP.ui.dibujo('hoja', { tam: 22 }));
      ctx.zona.append(hoja);
      const d = suelo - (m.y + m.h * 0.45) - 20;
      anim.fotogramas(hoja, [{ x: 14, y: d * 0.3, giro: 60, en: 0.3 }, { x: -6, y: d * 0.62, giro: -30, en: 0.62 }, { x: 10, y: d, giro: 50, en: 1 }], { ms: 1100 });
    }

    function bien(h) {
      acabado = true;
      reacciona(h);
      EP.ui.estrellas(cosa, { color: 'violeta' });
      anim.fotogramas(cuerpo, [{ y: -14, escY: 1.05, en: 0.4 }, { y: 0, escY: 0.95, en: 0.75 }, { escY: 1, en: 1 }], { ms: 560, espera: 120 });
      anim.espera(720).then(() => ctx.acierto({ origen: cosa }));
    }

    // resbala y vuelve a casa
    function mal(h) {
      const lado = h.x + h.t / 2 < ctx.ancho / 2 ? -1 : 1;
      const resbala = h.rel === 'in' ? [{ y: -h.t * 0.5, giro: 14 * lado, en: 0.5 }, { y: -h.t * 0.3, giro: 24 * lado, en: 1 }]
        : [{ x: -5 * lado, giro: -8 * lado, en: 0.25 }, { x: 8 * lado, y: 6, giro: 18 * lado, en: 0.65 }, { x: 14 * lado, y: 10, giro: 30 * lado, en: 1 }];
      anim.fotogramas(cosa, resbala, { ms: 220 }).then(() => {
        // el eructo suena al resbalar; la cosa vuelve a casa mientras tanto
        aire.append(h.destino);
        const vuelta = anim.mudar(cosa, casa, { ms: 600, alto: 60, curva: 'pluma' }).then(() => {
          h.destino.remove();
          h.sombra.classList.remove('m-colocar-llena');
          puesto = -1;
        });
        const es = EP.datos.avisos.colocar.es;
        return Promise.all([vuelta, ctx.fallo('sitio', { origen: h.blanco, valores: { es: es[h.rel], en: es[paso.huecos[paso.bien][0]] } })]);
      }).then(() => { juzgando = false; arrastre.activo(true); });
    }

    const arrastrar = (i) => ({ tipo: 'arrastrar', de: cosa, a: huecos[i].blanco });
    return {
      jugadas: () => (acabado || puesto === paso.bien ? [] : [arrastrar(paso.bien)]),
      jugadaMala: () => (acabado ? null : [arrastrar(paso.bien === 0 ? 1 : 0)]),
      demo: () => ({ tipo: 'arrastrar', de: cosa, a: [ctx.medidas.ancho / 2, ctx.medidas.alto * 0.5] })
    };
  }

  EP.mecanica('colocar', {
    asignatura: 'ingles',
    fondo: () => 'papel',
    bandeja: (paso, medidas) => (medidas.alto < 620 ? 84 : 96),
    validar(paso, util) {
      const malo = [];
      if (!util.dibujo(paso.cosa)) malo.push('no hay dibujo de ' + paso.cosa);
      const MUEBLES = ['mesa', 'silla', 'cama', 'caja', 'caja_abierta', 'arbol', 'puerta', 'flor'];
      if (!paso.muebles || !paso.muebles.length || paso.muebles.length > 2) malo.push('uno o dos muebles');
      for (const m of paso.muebles) if (!MUEBLES.includes(m)) malo.push('mueble desconocido ' + m);
      const vistos = new Set();
      paso.huecos.forEach(([rel, i, j]) => {
        if (!RELACIONES.includes(rel)) malo.push('relacion desconocida ' + rel);
        if (!(i >= 0 && i < paso.muebles.length)) malo.push('mueble fuera de la lista');
        if (rel === 'in' && paso.muebles[i] !== 'caja_abierta') malo.push('in solo en la caja abierta');
        if (rel === 'between' && !(j >= 0 && j < paso.muebles.length && j !== i)) malo.push('between pide dos muebles');
        vistos.add(rel + i + (j === undefined ? '' : j));
      });
      if (vistos.size !== paso.huecos.length) malo.push('hay dos huecos iguales');
      if (!(paso.bien >= 0 && paso.bien < paso.huecos.length)) malo.push('bien fuera de los huecos');
      else {
        const rel = paso.huecos[paso.bien][0];
        if (!paso.en.includes(' ' + rel + ' ')) malo.push('la frase no dice ' + rel);
      }
      return malo;
    },
    montar
  });
})();
