// quien: seis cartas con monstruos o casas; se da la vuelta a las que no cumplen cada pista.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const RASGOS = {
    monstruo: ['ojos', 'gorro', 'cuernos', 'cola', 'bufanda'],
    casa: ['puerta', 'ventanas', 'chimenea', 'humo', 'estrella', 'tejado', 'gato']
  };
  const sonar = (n, tono) => { if (EP.sonido) EP.sonido.toca(n, tono ? { tono } : undefined); };
  const tocar = (e) => ({ tipo: 'tocar', en: e });
  const rasgosDe = (tipo, c) => Object.fromEntries(RASGOS[tipo].map((r, i) => [r, c[i]]));
  const cumple = (tipo, c, sena) => {
    const r = rasgosDe(tipo, c);
    return sena.cumple.every(([k, op, v]) => (op === '>' ? r[k] > v : op === '<' ? r[k] < v : r[k] === v));
  };

  // el reverso cosido: un aspa de hilo y puntadas alrededor
  function reverso(w, h, semilla) {
    const l = (p) => EP.trazo.linea(EP.trazo.seg(p[0], p[1], 10), semilla, 1.6);
    const cx = w / 2, cy = h / 2;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">` +
      `<path d="${l([[cx - 18, cy - 18], [cx + 18, cy + 18]])}${l([[cx + 18, cy - 18], [cx - 18, cy + 18]])}" fill="none" stroke="#D9C9EC" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="#B79BE0" stroke-width="2.2" stroke-dasharray="6 6"/></svg>`;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, tipo = paso.tipo;
    const guardado = ctx.memoria.quien;
    const vale = guardado && guardado.orden === ctx.orden;
    // la pregunta se guarda: tras cambiar de tamano la carcasa trae la pista como enunciado
    const pregunta = vale ? guardado.pregunta : paso.enunciado;
    let sena = vale ? guardado.sena : 0;
    const vueltas = vale ? guardado.vueltas.slice() : [];
    let acabado = false, cambiando = false;
    const anota = () => { ctx.memoria.quien = { orden: ctx.orden, pregunta, sena, vueltas: vueltas.slice() }; };
    anota();

    const puntos = paso.senas.map(() => el('span', { class: 'm-quien-punto' }));
    const cabeza = el('div', { class: 'm-quien-cabeza', 'data-entra': true },
      el('span', { class: 'm-quien-pregunta', text: pregunta }), el('span', { class: 'm-quien-puntos' }, puntos));
    ctx.zona.append(cabeza);
    const altoCabeza = cabeza.offsetHeight;
    const llena = (k, animado) => {
      const p = el('span');
      puntos[k].append(p);
      if (!animado) return;
      anim.pose(p, { esc: 0.2 });
      anim.a(p, { esc: 1 }, { ms: 500, curva: 'gelatina' });
    };
    for (let k = 0; k < sena; k++) llena(k, false);

    const cw = Math.floor(Math.min(108, (W - 16) / 3));
    const ch = Math.floor(Math.min(140, (H - altoCabeza - 14) / 2));
    const sep = Math.min(12, (W - 3 * cw) / 2);
    const libre = H - altoCabeza - 2 * ch - 8;
    const y0 = altoCabeza + Math.max(4, Math.min(64, libre * 0.34));
    const x0 = (W - 3 * cw - 2 * sep) / 2;

    const orden = ctx.azar.baraja(paso.candidatos.map((_, i) => i));
    const cartas = orden.map((i, k) => {
      const c = paso.candidatos[i];
      const cara = el('div', { class: 'm-quien-cara' });
      cara.append(EP.ui.parche({ ancho: cw, alto: ch, semilla: 51 + k * 3, costura: null, borde: 3 }));
      const dentro = el('div', { class: 'm-quien-dibujo' });
      const tam = Math.round(Math.min(cw - 6, ch - 8, 104));
      Object.assign(dentro.style, { width: tam + 'px', height: tam + 'px', left: (cw - tam) / 2 + 'px', top: (ch - tam) / 2 + (tipo === 'monstruo' ? 4 : 1) + 'px' });
      const pinta = () => {
        if (tipo === 'casa') dentro.innerHTML = EP.arte.casita(rasgosDe(tipo, c));
        else dentro.append(EP.monstruo.crear(rasgosDe(tipo, c), { tam: tam * 0.92 }));
      };
      // un dibujo por vez mientras las cartas entran: seis de golpe atascan un movil lento
      anim.espera(k * 45).then(pinta);
      cara.append(dentro);
      const atras = el('div', { class: 'm-quien-cara m-quien-atras' });
      atras.append(EP.ui.parche({ ancho: cw, alto: ch, relleno: 'ciruela', semilla: 52 + k * 3, costura: 'discontinua', borde: 3 }),
        el('div', { class: 'm-quien-aspa', html: reverso(cw, ch, 60 + k) }));
      const giro = el('div', { class: 'm-quien-giro' }, cara, atras);
      const boton = el('button', { type: 'button', class: 'm-quien-carta', style: { width: cw, height: ch } }, giro);
      const sitio = el('div', { class: 'm-quien-sitio', 'data-entra': true, style: { left: x0 + (k % 3) * (cw + sep), top: y0 + Math.floor(k / 3) * (ch + 8), width: cw, height: ch } }, boton);
      ctx.zona.append(sitio);
      const q = { i, c, boton, giro, cara, atras, dentro, sitio, vuelta: false };
      EP.gestos.tocar(boton, () => elige(q), { sonido: null });
      return q;
    });

    const gira = (q, animada) => {
      q.vuelta = true;
      q.boton.classList.add('m-quien-vuelta');
      if (!animada) { q.giro.classList.add('m-quien-dada'); return; }
      if (EP.reducido) {
        anim.claves(q.atras, [{ opacity: 0 }, { opacity: 1 }], {});
        q.giro.classList.add('m-quien-dada');
        return;
      }
      anim.fotogramas(q.boton, [{ y: -12, esc: 1.07, en: 0.45 }, { y: 2, esc: 0.97, en: 0.82 }, { y: 0, esc: 1, en: 1 }], { ms: 520 });
      anim.claves(q.giro, [{ transform: 'perspective(600px) rotateY(0deg)' }, { transform: 'perspective(600px) rotateY(180deg)' }], { ms: 480, curva: 'vaiven' });
    };
    cartas.forEach((q) => { if (vueltas.includes(q.i)) gira(q, false); });

    const sobran = () => cartas.filter((q) => !q.vuelta && !cumple(tipo, q.c, paso.senas[sena]));

    function elige(q) {
      if (acabado || cambiando || q.vuelta) return;
      ctx.toca();
      if (cumple(tipo, q.c, paso.senas[sena])) {
        sonar('toque', 0.7);
        anim.fotogramas(q.boton, [{ x: -8, giro: -6, en: 0.16 }, { x: 8, giro: 6, en: 0.34 }, { x: -6, giro: -4, en: 0.52 }, { x: 4, giro: 2, en: 0.72 }, { x: 0, giro: 0, en: 1 }], { ms: 560 });
        ctx.fallo(tipo === 'casa' ? 'cumple_casa' : 'cumple_monstruo', { origen: q.boton });
        return;
      }
      sonar('pagina');
      vueltas.push(q.i);
      gira(q, true);
      anota();
      if (!sobran().length) pasa(q);
    }

    // ninguna carta en pie rompe la pista: a por la siguiente
    function pasa(ultima) {
      llena(sena, true);
      if (sena === paso.senas.length - 1) { gana(); return; }
      cambiando = true;
      sena++;
      anota();
      anim.espera(380).then(() => ctx.siguienteOrden({ origen: ultima.boton, enunciado: paso.senas[sena].texto })).then(() => {
        cambiando = false;
      });
    }

    function gana() {
      acabado = true;
      const q = cartas.find((c) => !c.vuelta);
      q.sitio.style.zIndex = '10';
      q.boton.style.pointerEvents = 'none';
      const [x, y] = ctx.punto(q.sitio);
      anim.espera(250).then(() => {
        cartas.filter((c) => c !== q).forEach((c, k) => anim.a(c.sitio, { esc: 0.88, op: 0.5 }, { ms: 350, curva: 'entrada', espera: k * 30 }));
        anim.a(q.sitio, { x: W / 2 - x, y: y0 + ch + 4 - y, esc: Math.min(1.7, (H - altoCabeza) / ch) }, { ms: 550, curva: 'gelatina' });
        sonar('brillo');
        if (tipo === 'casa') {
          anim.espera(380).then(() => {
            q.dentro.innerHTML = EP.arte.casita(Object.assign(rasgosDe(tipo, q.c), { abierta: true }));
            EP.ui.estrellas(q.dentro, { n: 8, color: 'amarillo' });
          });
        } else {
          anim.fotogramas(q.dentro, [{ y: 6, escY: 0.85, escX: 1.1, en: 0.14 }, { y: -18, escY: 1.1, escX: 0.94, giro: -7, en: 0.38 }, { y: 0, escY: 0.9, escX: 1.07, giro: 0, en: 0.58 }, { y: -12, escY: 1.06, giro: 7, en: 0.78 }, { y: 0, escY: 1, escX: 1, giro: 0, en: 1 }], { ms: 800, espera: 350 });
          anim.espera(550).then(() => EP.ui.estrellas(q.dentro, { n: 8, color: 'violeta' }));
        }
      });
      anim.espera(1450).then(() => ctx.acierto({ origen: q.boton }));
    }

    // la primera pista esta desde el principio
    if (!vale) ctx.enunciado(paso.senas[0].texto);
    else if (sena === paso.senas.length - 1 && !sobran().length) anim.espera(500).then(gana);
    else if (!sobran().length) pasa(cartas[0]);

    return {
      jugadas: () => (acabado || cambiando ? [] : sobran().map((q) => tocar(q.boton))),
      jugadaMala() {
        const q = cartas.find((c) => !c.vuelta && cumple(tipo, c.c, paso.senas[sena]));
        return acabado || cambiando || !q ? null : [tocar(q.boton)];
      },
      // la primera carta en pie, cumpla o no
      demo: () => tocar(cartas.find((c) => !c.vuelta).boton)
    };
  }

  EP.mecanica('quien', {
    asignatura: 'castellano',
    fondo: () => 'papel',
    modo: (paso) => paso.tipo,
    enunciados: (paso) => paso.senas.map((s) => s.texto),
    validar(paso, util) {
      const nombres = RASGOS[paso.tipo];
      if (!nombres) return ['tipo desconocido ' + paso.tipo];
      const malo = [], c = paso.candidatos || [];
      if (c.length !== 6 || c.some((x) => x.length !== nombres.length)) return ['seis candidatos con todos sus rasgos'];
      if (!util.distintos(c)) malo.push('candidatos repetidos');
      if (paso.tipo === 'casa' && c.some((x) => x[3] && !x[2])) malo.push('humo sin chimenea');
      if ((paso.senas || []).some((s) => s.cumple.some(([k]) => !nombres.includes(k)))) return ['rasgo desconocido en una pista'];
      let quedan = c;
      paso.senas.forEach((s, k) => {
        const siguen = quedan.filter((x) => cumple(paso.tipo, x, s));
        if (siguen.length === quedan.length) malo.push('la pista ' + (k + 1) + ' no descarta a nadie');
        quedan = siguen;
      });
      if (quedan.length !== 1 || quedan[0] !== c[0]) malo.push('al final debe quedar solo el primero');
      return malo;
    },
    montar
  });
})();
