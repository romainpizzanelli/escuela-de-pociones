// reloj: un reloj grande con engranajes de verdad. El estado es un numero (minutos desde las doce);
// la aguja corta avanza con la larga. Al acertar se abre la puertecita y asoma el pajaro.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const suena = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const caja = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, ...hijos);
  const svg = (w, h, html) => el('svg', { class: 'm-reloj-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const camino = (p, s, cerrado, relleno, grosor = 3, extra = '') =>
    `<path d="${EP.trazo.linea(p, s, 2)}${cerrado ? 'Z' : ''}" fill="${relleno}" stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const poligono = (v, s, relleno, grosor, extra) => camino(v.flatMap((a, i) => EP.trazo.seg(a, v[(i + 1) % v.length], 6)), s, true, relleno, grosor, extra);
  const rueda = (cx, cy, r, s, relleno, grosor, extra) =>
    camino(Array.from({ length: 48 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 24), cy + r * Math.sin(i * Math.PI / 24)]), s, true, relleno, grosor, extra);

  const modulo = (a, b) => ((a % b) + b) % b;
  const corto = (d, vuelta) => modulo(d + vuelta / 2, vuelta) - vuelta / 2;       // la diferencia mas corta
  const enMinutos = ([h, m]) => (h % 12) * 60 + m;

  // que error es el que se ha puesto (o null: se da la pista siguiente)
  function errorDe(estado, hora) {
    const [h, m] = hora, ho = h % 12, hp = Math.floor(estado / 60) % 12, mp = estado % 60;
    const larga = mp / 5, corta = modulo(Math.round(estado / 60), 12);
    if (larga === ho && (corta === (m / 5) % 12 || hp === (m / 5) % 12)) return 'cambiadas';
    if (m === 45 && mp === 45 && hp === (ho + 1) % 12) return 'menos';
    if (mp === m) return 'hora';
    if (hp === ho) return 'minutos';
    return null;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto;
    const tejado = 52;                                      // sitio para la puertecita
    const D = Math.max(200, Math.min(320, W - 6, H - tejado - 4));
    const R = D / 2, cx = W / 2;
    const arriba = Math.max(0, (H - D - tejado) * 0.42);
    const cy = arriba + tejado + R;
    const rNum = R - (D < 260 ? 30 : 33), rL = rNum - (D < 260 ? 26 : 28), rC = Math.round(rL * 0.56);

    let p = paso, orden = ctx.orden;
    let meta = enMinutos(paso.hora);
    let acabado = false, juzgando = false;
    const guardado = ctx.memoria.reloj;
    // T: minutos sin vueltas (para que los giros no salten al pasar por las doce)
    let T = guardado ? guardado.T : paso.desde ? enMinutos(paso.desde) : 0;
    const mismoPaso = guardado && guardado.paso === orden;
    const estado = () => modulo(Math.round(T), 720);
    const anota = () => { ctx.memoria.reloj = { paso: orden, T }; };

    // ---- casita del pajaro
    const casa = caja('m-reloj-casa', cx - 48, cy - R - tejado + 4, 96, tejado + 20);
    casa.append(svg(96, tejado + 20,
      poligono([[8, 26], [48, 3], [88, 26], [82, 30], [82, tejado + 18], [14, tejado + 18], [14, 30]], 4, '#B79BE0', 3) +
      poligono([[2, 29], [48, 2], [94, 29], [88, 34], [48, 12], [8, 34]], 6, '#40264F', 3) +
      poligono([[34, 20], [62, 20], [62, 46], [34, 46]], 8, '#40264F', 2.6) + poligono([[37, 23], [59, 23], [59, 44], [37, 44]], 12, '#FBFAFC', 1.4)));
    const pajaro = caja('m-reloj-pajaro', 22, 7, 52, 52, EP.ui.dibujo('pajaro', { tam: 52 }));
    const hojaPuerta = (izq) => caja('m-reloj-hoja ' + (izq ? 'm-reloj-izq' : 'm-reloj-der'), izq ? 33 : 48, 19, 15, 28,
      svg(15, 28, poligono([[1, 1], [14, 1], [14, 27], [1, 27]], izq ? 9 : 11, '#D9C9EC', 2.4) + `<circle cx="${izq ? 10 : 5}" cy="15" r="2" fill="#0A070C"/>`));
    const puertaI = hojaPuerta(true), puertaD = hojaPuerta(false);
    casa.append(pajaro, puertaI, puertaD);
    anim.pose(pajaro, { esc: 0.2, op: 0 });

    // ---- esfera
    let s = rueda(R, R, R - 2, 11, '#D9C9EC', 4) + rueda(R, R, R - 10, 13, '#FBFAFC', 3);
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, cinco = i % 5 === 0, r1 = R - 11.5, r0 = r1 - (cinco ? 7 : 3.5);
      s += `<path d="M${(R + r0 * Math.sin(a)).toFixed(1)} ${(R - r0 * Math.cos(a)).toFixed(1)}L${(R + r1 * Math.sin(a)).toFixed(1)} ${(R - r1 * Math.cos(a)).toFixed(1)}" stroke="${cinco ? '#0A070C' : '#8F7C99'}" stroke-width="${cinco ? 3 : 1.6}" stroke-linecap="round"/>`;
    }
    const cara = caja('m-reloj-cara', cx - R, cy - R, D, D, svg(D, D, s));
    const numeros = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = n * Math.PI / 6;
      const b = el('div', { class: 'm-reloj-numero', data: { n }, text: n, style: { left: R + rNum * Math.sin(a) - 17, top: R - rNum * Math.cos(a) - 17 } });
      cara.append(b);
      return b;
    });
    // agujas fantasma: donde estaban al empezar
    const capaAguja = (clase) => el('div', { class: 'm-reloj-capa ' + clase });
    const fantasmas = capaAguja('m-reloj-fantasmas');
    cara.append(fantasmas);
    function aguja(largo, ancho, relleno, semilla, cola) {
      return svg(D, D, poligono([[R - ancho, R + cola], [R - ancho * 0.7, R - largo + 8], [R, R - largo], [R + ancho * 0.7, R - largo + 8], [R + ancho, R + cola]], semilla, relleno, 2.4));
    }
    function ponFantasmas(desde) {
      const viejos = Array.from(fantasmas.children);
      viejos.forEach((v) => anim.a(v, { op: 0 }, { ms: 200, curva: 'salida' }).then(() => v.remove()));
      if (desde === undefined) return;
      const t = enMinutos(desde);
      const g = capaAguja('m-reloj-sombra');
      const una = (angulo, largo, ancho) => {
        const d = capaAguja('');
        d.append(svg(D, D, `<path d="M${R - ancho} ${R}L${R} ${R - largo}L${R + ancho} ${R}Z" fill="#D9C9EC" stroke="#8F7C99" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round"/>`));
        d.style.transform = `rotate(${angulo}deg)`;
        g.append(d);
      };
      una(t * 0.5, rC + 12, 9);
      una((t % 60) * 6, rL + 12, 6);
      fantasmas.append(g);
      anim.pose(g, { op: 0 });
      anim.a(g, { op: 1 }, { ms: 500, espera: 500 });
    }

    const corta = capaAguja('m-reloj-corta'), larga = capaAguja('m-reloj-larga');
    corta.append(aguja(rC + 8, 8, '#40264F', 17, 12));
    larga.append(aguja(rL + 6, 4.5, '#8E68CF', 19, 18));
    const asa = (r, clase, nombre) => {
      const a = el('button', { type: 'button', class: 'm-reloj-asa ' + clase, 'aria-label': nombre, style: { left: R - 26, top: R - r - 26 } },
        el('span', { class: 'm-reloj-punto' }));
      return a;
    };
    const asaC = asa(rC, 'm-reloj-asac', 'aguja corta'), asaL = asa(rL, 'm-reloj-asal', 'aguja larga');
    corta.append(asaC);
    larga.append(asaL);
    const eje = caja('m-reloj-eje', R - 12, R - 12, 24, 24, svg(24, 24, rueda(12, 12, 10, 23, '#FBFAFC', 3) + '<circle cx="12" cy="12" r="3.5" fill="#0A070C"/>'));
    cara.append(corta, larga, eje);

    const todo = el('div', { class: 'm-reloj-todo', 'data-entra': true }, casa, cara);
    ctx.zona.append(todo);

    // ---- las agujas
    let visto = T;
    function pinta(t = T) {
      visto = t;
      larga.style.transform = `rotate(${(t * 6).toFixed(2)}deg)`;
      corta.style.transform = `rotate(${(t * 0.5).toFixed(2)}deg)`;
    }
    let parar = null, marcaTic = Math.floor(visto / 5);
    function tic(t) {
      const k = Math.round(t / 5);
      if (k !== marcaTic) { marcaTic = k; suena('toque', { volumen: 0.5, tono: 1.6 }); }
    }
    // lleva las agujas hasta T con un pequeno rebote, los dos engranajes a la vez
    function mueve(ms = 600) {
      if (parar) { parar(); parar = null; }
      const de = visto, a = T;
      if (EP.reducido || Math.abs(a - de) < 0.01) { pinta(); return; }
      let t = 0;
      parar = anim.bucle((_, dt) => {
        t = Math.min(1, t + dt / ms);
        const k = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
        const v = t >= 1 ? a : de + (a - de) * k;
        pinta(v);
        tic(v);
        if (t >= 1) { parar(); parar = null; }
      });
    }
    function quietas() { if (parar) { parar(); parar = null; } }

    // ---- poner una aguja
    const ponMinutos = (m) => { T += corto(m - modulo(T, 60), 60); };
    const ponHora = (h) => {
      const nuevo = h * 60 + modulo(Math.round(T), 60);
      T = Math.round(T) + corto(nuevo - modulo(Math.round(T), 720), 720);
    };
    const anguloDe = (q) => modulo(Math.atan2(q[0] - R, R - q[1]) * 180 / Math.PI, 360);
    const horaDe = (angulo) => modulo(Math.round((angulo - modulo(T, 60) * 0.5) / 30), 12);

    let elegida = null;     // 'larga' | 'corta': tocada, espera un numero
    function elige(cual) {
      elegida = cual;
      for (const [a, n] of [[asaL, 'larga'], [asaC, 'corta']]) a.classList.toggle('ep-levantada', n === cual);
    }

    // ---- el dedo
    let gesto = null;
    const centroAsa = (cual) => {
      const t = visto, ang = (cual === 'larga' ? t * 6 : t * 0.5) * Math.PI / 180, r = cual === 'larga' ? rL : rC;
      return [R + r * Math.sin(ang), R - r * Math.cos(ang)];
    };
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    function agarra(q) {
      const dl = dist(q, centroAsa('larga')), dc = dist(q, centroAsa('corta'));
      if (Math.min(dl, dc) <= 27) return dl <= dc ? 'larga' : 'corta';
      return null;
    }
    function sigueDedo(q) {
      const ang = anguloDe(q);
      if (dist(q, [R, R]) < 14) return;
      if (gesto.cual === 'larga') {
        T += corto(ang / 6 - modulo(T, 60), 60);
        pinta();
        tic(T);
      } else {
        const h = horaDe(ang);
        const antes = T;
        ponHora(h);
        if (antes !== T) { mueve(220); }
      }
    }
    EP.gestos.trazo(cara, {
      alEmpezar(q) {
        if (acabado || juzgando) { gesto = null; return; }
        gesto = { cual: agarra(q), q0: q, q, movido: false };
        ctx.toca();
      },
      alMover(q) {
        if (!gesto) return;
        gesto.q = q;
        if (!gesto.movido) {
          if (dist(q, gesto.q0) < 9 || !gesto.cual) return;
          gesto.movido = true;
          quietas();
          if (gesto.cual === 'larga') { T = visto; pinta(); }
          elige(null);
          (gesto.cual === 'larga' ? asaL : asaC).classList.add('m-reloj-cogida');
          suena('coger');
        }
        sigueDedo(q);
      },
      alTerminar() {
        const g = gesto;
        gesto = null;
        if (!g || acabado || juzgando) return;
        asaL.classList.remove('m-reloj-cogida'); asaC.classList.remove('m-reloj-cogida');
        if (g.movido) {
          if (g.cual === 'larga') { T = Math.round(T / 5) * 5; mueve(380); }
          anota();
          return;
        }
        toque(g);
      }
    });
    // tocar: primero una aguja, despues un numero
    function toque(g) {
      const q = g.q0, radio = dist(q, [R, R]);
      const n = numeros.findIndex((e, i) => dist(q, [R + rNum * Math.sin((i + 1) * Math.PI / 6), R - rNum * Math.cos((i + 1) * Math.PI / 6)]) <= 19) + 1;
      if (g.cual && !(elegida && n)) {
        suena('coger');
        elige(elegida === g.cual ? null : g.cual);
        const a = g.cual === 'larga' ? asaL : asaC;
        anim.fotogramas(a.firstChild, [{ esc: 1.4, en: 0.4 }, { esc: 1, en: 1 }], { ms: 320 });
        return;
      }
      if (!elegida) {
        // sin aguja elegida: las dos asas saludan
        if (radio > 20) [asaL, asaC].forEach((a, i) => anim.fotogramas(a.firstChild, [{ esc: 1.45, en: 0.4 }, { esc: 1, en: 1 }], { ms: 420, espera: i * 120 }));
        return;
      }
      if (radio < 14) { elige(null); return; }
      const ang = anguloDe(q);
      if (elegida === 'larga') ponMinutos((n ? n * 5 : Math.round(ang / 30) * 5) % 60);
      else ponHora(n ? n % 12 : horaDe(ang));
      if (n) anim.fotogramas(numeros[n - 1], [{ esc: 1.35, en: 0.35 }, { esc: 1, en: 1 }], { ms: 360 });
      elige(null);
      mueve(620);
      anota();
    }

    // ---- puesta en hora del paso
    function empieza(nuevo, primera) {
      ponFantasmas(nuevo.desde);
      if (nuevo.desde) {
        const d = enMinutos(nuevo.desde) - modulo(Math.round(T), 720);
        T = Math.round(T) + corto(d, 720);
        anim.espera(primera ? 450 : 60).then(() => mueve(700));
      }
      anota();
    }
    if (mismoPaso) { pinta(); if (p.desde) ponFantasmas(p.desde); anota(); } else { pinta(); empieza(p, true); }

    const listo = ctx.listo(comprobar);

    function comprobar() {
      if (acabado || juzgando) return;
      elige(null);
      T = Math.round(T / 5) * 5;
      mueve(200);
      anota();
      if (estado() !== meta) {
        juzgando = true;
        anim.fotogramas(todo.firstChild.nextSibling, [{ giro: -3, en: 0.2 }, { giro: 2.4, en: 0.45 }, { giro: -1.2, en: 0.7 }, { giro: 0, en: 1 }], { ms: 460 });
        const clave = errorDe(estado(), p.hora);
        ctx.fallo(clave || undefined, { origen: eje }).then(() => { juzgando = false; });
        return;
      }
      acabado = true;
      asaL.classList.remove('ep-levantada'); asaC.classList.remove('ep-levantada');
      // se abre la puerta y el pajaro sale una vez
      anim.a(puertaI, { escX: 0.15, x: -2 }, { ms: 220, curva: 'entrada' });
      anim.a(puertaD, { escX: 0.15, x: 2 }, { ms: 220, curva: 'entrada' });
      anim.fotogramas(pajaro, [{ esc: 0.2, x: 0, y: 4, op: 0, en: 0 }, { esc: 0.9, x: 8, y: -4, op: 1, en: 0.2 }, { esc: 1.2, x: 62, y: -14, giro: -12, en: 0.5 }, { esc: 1.2, x: 58, y: -2, giro: 8, en: 0.68 }, { esc: 1.2, x: 60, y: -12, giro: -5, en: 0.84 }, { esc: 1.2, x: 60, y: -4, giro: 0, en: 1 }], { ms: 1000, espera: 180 });
      anim.espera(330).then(() => { suena('campanita', { tono: 1.25 }); EP.ui.estrellas(casa, { n: 7, color: 'violeta' }); });
      anim.espera(620).then(() => suena('campanita', { tono: 1 }));
      anim.espera(1250).then(() => ctx.acierto({ origen: pajaro }));
    }

    // ---- jugadas
    // un punto de #juego para la esfera, a radio r y angulo en grados
    function punto(r, grados) {
      const j = EP.capas.etapa.getBoundingClientRect(), c = eje.getBoundingClientRect(), a = grados * Math.PI / 180;
      return [c.left + c.width / 2 - j.left + r * Math.sin(a), c.top + c.height / 2 - j.top - r * Math.cos(a)];
    }
    function hacia(cual, valor) {
      // valor: minutos para la larga, hora para la corta
      if (cual === 'larga') {
        const de = modulo(visto, 60) * 6, d = corto(valor * 6 - de, 360);
        return { tipo: 'arrastrar', de: asaL, via: [0.34, 0.67].map((k) => punto(rL, de + d * k)), a: numeros[(valor / 5 || 12) - 1] };
      }
      // la meta se apunta por el borde: alli no la tapan ni las asas ni los numeros, por pequeno que sea el reloj
      return { tipo: 'arrastrar', de: asaC, a: punto(R - 7, valor * 30 + modulo(estado(), 60) * 0.5) };
    }
    function jugadasAgujas() {
      const m = meta % 60, h = Math.floor(meta / 60);
      if (estado() % 60 !== m) return [hacia('larga', m)];
      if (estado() !== meta) return [hacia('corta', h)];
      return [];
    }
    const tocarListo = () => ({ tipo: 'tocar', en: listo.el });
    return {
      jugadas: () => (acabado ? [] : jugadasAgujas().concat(tocarListo())),
      jugadaMala() {
        if (acabado) return null;
        if (estado() !== meta) return [tocarListo()];
        return [hacia('larga', (meta + 20) % 60), tocarListo()];
      },
      // las agujas se giran: las dos y diez no se piden nunca
      demo: () => ({ tipo: 'arrastrar', de: asaL, via: [punto(rL, visto * 6 + 30)], a: punto(rL, visto * 6 + 70) }),
      siguiente(nuevo) {
        p = nuevo; orden++;
        meta = enMinutos(nuevo.hora);
        acabado = false; juzgando = false;
        elige(null);
        anim.a(pajaro, { esc: 0.2, x: 0, y: 4, op: 0 }, { ms: 220, curva: 'salida' });
        anim.a(puertaI, { escX: 1, x: 0 }, { ms: 300, espera: 160 });
        anim.a(puertaD, { escX: 1, x: 0 }, { ms: 300, espera: 160 });
        empieza(nuevo, false);
        return true;
      }
    };
  }

  EP.mecanica('reloj', {
    asignatura: 'mates',
    fondo: () => 'papel',
    bandeja: () => 0,
    validar(paso) {
      const malo = [];
      const hora = (v) => Array.isArray(v) && v[0] >= 1 && v[0] <= 12 && v[1] >= 0 && v[1] < 60 && v[1] % 5 === 0;
      if (!hora(paso.hora)) return ['hora no valida (minutos de 5 en 5)'];
      if (paso.desde !== undefined) {
        if (!hora(paso.desde)) malo.push('desde no valido');
        else if (enMinutos(paso.desde) === enMinutos(paso.hora)) malo.push('desde es ya la hora pedida');
        else if (paso.mas !== undefined && modulo(enMinutos(paso.desde) + paso.mas, 720) !== enMinutos(paso.hora)) malo.push('desde + mas no da la hora');
      }
      return malo;
    },
    montar
  });
})();
