// Los momentos entre dos ejercicios (brief 03): abrir, echar, remover, embotellar, noche, amanecer y luna llena.
// Se dibujan en EP.capas.ritual, sobre la escena. Todo el tiempo sale de EP.anim.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const TAU = Math.PI * 2;
  // borde delantero del caldero (pixeles de la imagen): lo que cae dentro se esconde detras
  const BORDE = [[668, 1064], [610, 1077], [560, 1082], [500, 1083], [440, 1080], [390, 1074], [355, 1066]];
  const BOCA = [495, 1060];
  // altura de la boca de cada frasco en su dibujo de 150x192
  const CUELLO = { estrella: 58, cono: 54, redondo: 34, gotero: 72, alto: 40 };

  let actual = null;
  let oscurecido = false;

  const sonar = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const escena = () => EP.escena;
  const extra = () => (EP.escena && EP.escena.tipo === 'webgl' && EP.escenaViva && EP.escenaViva.extra) || null;
  const ritmo = (v) => { if (EP.escenaViva) EP.escenaViva.ritmo = v; };
  const svg = (ancho, alto, dentro, clase) => el('svg', { class: clase || 'ep-rit-svg', width: ancho, height: alto, viewBox: `0 0 ${ancho} ${alto}`, 'aria-hidden': 'true', html: dentro });
  const tono = (color) => {
    const c = EP.colores[color] || EP.colores.morado;
    return c.lista ? { base: c.lista[0], oscuro: c.lista[5], claro: c.claro, lista: c.lista } : c;
  };

  // ---------------------------------------------------------------- lo comun
  function limpiar() {
    const R = actual;
    actual = null;
    if (R) {
      R.g.cancelar();
      R.paradas.forEach((f) => f());
      R.raiz.remove();
      ritmo(1);
      if (EP.escena) EP.escena.remover(null);
    }
    if (oscurecido && EP.escena) EP.escena.noche(0, { ms: 600 });
    oscurecido = false;
  }

  function empieza() {
    limpiar();
    const m = EP.medidas();
    const raiz = el('div', { class: 'ep-rit' });
    EP.capas.ritual.append(raiz);
    const techo = m.corta ? 84 : 104;
    const R = actual = {
      m, raiz, techo, g: EP.anim.grupo(), paradas: [], prisa: 1, jugadas: () => [], alTocar: null,
      ms: (v) => v / R.prisa,
      espera: (v) => R.g.espera(v / R.prisa),
      // un toque durante una pelicula la acelera (plan 6.1)
      apresura() {
        if (R.prisa > 1) return;
        R.prisa = 4;
        ritmo(4);
        EP.anim.prisa();
      }
    };
    R.fondo = el('div', { class: 'ep-rit-toque', style: { top: techo } });
    R.fondo.addEventListener('pointerdown', () => { if (!R.alTocar) R.apresura(); });
    raiz.append(R.fondo);
    if (EP.escena) EP.escena.pausa(false);
    return R;
  }
  // deja de atender al dedo y se quita del todo (salvo embotellar)
  function acaba(R) {
    if (actual !== R) return;
    R.paradas.forEach((f) => f());
    R.paradas = [];
    R.raiz.remove();
    ritmo(1);
    actual = null;
  }

  // reloj continuo: con movimiento reducido no hay bucles "vivos", se mira con esperas
  function reloj(R, fn) {
    if (!EP.reducido) { const parar = R.g.bucle((t, dt) => fn(dt), { vivo: true }); R.paradas.push(parar); return parar; }
    let sigue = true;
    const tic = () => { if (!sigue || actual !== R) return; fn(100); R.g.espera(100, { vivo: true }).then(tic); };
    R.g.espera(100, { vivo: true }).then(tic);
    const parar = () => { sigue = false; };
    R.paradas.push(parar);
    return parar;
  }

  function rotulo(R, html) {
    const { ancho: W, alto: H, corta, abajo } = R.m;
    // si el texto va en dos lineas, el parche crece y la letra baja un poco para no pisar las puntadas
    const w = Math.min(W - 28, 358), largo = html.replace(/<[^>]*>/g, '').length > 28;
    const cont = el('div', { class: 'ep-rit-texto', html, style: { fontSize: (corta ? 21 : 24) - (largo ? 2 : 0), lineHeight: largo ? 1.2 : 1.3 } });
    const caja = el('div', { class: 'ep-rit-rotulo', style: { left: (W - w) / 2, width: w } }, cont);
    R.raiz.append(caja);
    // el mismo aire que el enunciado de una etapa: la letra nunca pisa las puntadas
    const h = Math.max(corta ? 70 : 82, Math.ceil(cont.offsetHeight) + (corta ? 30 : 36));
    cont.remove();
    caja.style.top = (H - abajo - h - 14) + 'px';
    caja.append(EP.ui.parche({ ancho: w, alto: h, relleno: 'papel', semilla: 31, costura: 'cruz', contenido: cont }));
    R.g.pose(caja, { op: 0 });
    R.g.a(caja, { op: 1 }, { ms: 260, curva: 'entrada' });
    return { el: caja, alto: h + 28 + abajo };
  }

  // la camara se acerca al caldero, entre la viga y el rotulo; devuelve la boca en la pantalla
  function alCaldero(R, altoRotulo) {
    const ventana = { y: R.techo, alto: R.m.alto - R.techo - altoRotulo };
    escena().camara('cerca', { ms: 700, ventana });
    const [bx, by] = escena().aPantalla(BOCA);
    const s = (escena().aPantalla([BOCA[0] + 100, BOCA[1]])[0] - bx) / 100;
    return { bx, by, s };
  }

  // la mano fantasma si pasan 6 s sin tocar
  function ayuda(R, gesto) {
    let quieta = 0, mano = null;
    const calla = () => { quieta = 0; if (mano) mano.parar(); mano = null; };
    reloj(R, (dt) => {
      quieta += dt;
      if (quieta < 6000) return;
      quieta = 1500;
      if (mano) mano.parar();
      mano = EP.ui.mano();
      mano.hacer(gesto());
    });
    R.paradas.push(calla);
    return calla;
  }

  // ---------------------------------------------------------------- abrir
  function abrir({ corto = false } = {}) {
    const R = empieza();
    const ms = corto ? 900 : 1800;
    R.fondo.style.top = '0px';
    escena().abrir({ ms });
    return new Promise((ok) => {
      R.espera(ms * 0.2).then(() => { sonar('gota'); return R.espera(ms * 0.8); }).then(() => { acaba(R); ok(); });
    });
  }

  // ---------------------------------------------------------------- echar
  // el circulo de papel del que cuelga el ingrediente, con su ojal
  function medallon(r) {
    const pts = [];
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * TAU;
      pts.push(EP.trazo.tinta(r + 6 + Math.cos(a) * r, r + 10 + Math.sin(a) * r, 17, 2.2));
    }
    const d = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
    return svg(2 * r + 12, 2 * r + 18, `<path d="${d}" fill="#FBFAFC" stroke="#0A070C" stroke-width="3.6" stroke-linejoin="round"/><circle cx="${r + 6}" cy="10" r="6.5" fill="#FBFAFC" stroke="#0A070C" stroke-width="3.2"/>`);
  }

  function echar({ dibujo, nombre, color = 'morado', k = 0.25 } = {}) {
    const R = empieza();
    const receta = EP.params.get('receta') || 'hipo';
    const dato = (EP.datos.mates && (EP.datos.mates[receta] || EP.datos.mates.hipo)) || {};
    dibujo = dibujo || dato.dibujo;
    nombre = nombre || dato.nombre;
    const { ancho: W } = R.m;
    const texto = rotulo(R, EP.texto(EP.datos.textos.ritual.echa, { cosa: nombre }));
    const { bx, by, s } = alCaldero(R, texto.alto);
    const radio = R.m.corta ? 68 : 72;
    const ancla = [bx, R.techo - 14];
    // cuelga bajo, cerca de la boca, para no taparle la cara
    const casa = [bx, Math.max(R.techo + radio + 30, by - (R.m.corta ? 96 : 112))];

    const mundo = el('div', { class: 'ep-rit-mundo' });
    const hilo = el('div', { class: 'ep-rit-hilo', style: { left: ancla[0] - 1.5, top: ancla[1] } });
    const cosa = el('div', { class: 'ep-rit-cosa', style: { left: -radio - 6, top: -radio - 10, width: 2 * radio + 12, height: 2 * radio + 18 } }, medallon(radio),
      el('div', { class: 'ep-rit-dibujo', style: { left: radio + 6 - 60, top: radio + 10 - 60 } }, EP.ui.dibujo(dibujo, { tam: 120 })));
    cosa.style.transformOrigin = `${radio + 6}px ${radio + 10}px`;
    mundo.append(hilo, cosa);
    R.raiz.append(mundo);

    // el ingrediente es un pendulo con peso: baja, rebota y se mece
    const p = { x: ancla[0] + 26, y: -radio - 40, vx: 0, vy: 0, esc: 1 };
    let t = 0, cogido = null, cayendo = false;
    const coloca = () => {
      const dx = p.x - ancla[0], dy = p.y - ancla[1], ang = Math.atan2(dx, Math.max(30, dy));
      const giro = EP.reducido ? 0 : -ang * 180 / Math.PI * 0.8;
      R.g.pose(cosa, { x: p.x, y: p.y, giro, esc: p.esc });
      R.g.pose(hilo, { giro: -Math.atan2(dx, dy) * 180 / Math.PI, escY: Math.max(0, Math.hypot(dx, dy) - radio - 2) / 100 });
    };
    const paso = (dt) => {
      if (cayendo) return;
      t += dt / 1000;
      p.esc += ((cogido ? 1.07 : 1) - p.esc) * Math.min(1, dt / 70);
      if (!cogido) {
        const mx = casa[0] + 15 * Math.sin(t * 1.7), my = casa[1] + 3 * Math.cos(t * 3.4);
        let resta = dt / 1000;
        while (resta > 0) {
          const h = Math.min(resta, 1 / 120);
          p.vx += ((mx - p.x) * 42 - p.vx * 4.6) * h;
          p.vy += ((my - p.y) * 90 - p.vy * 10) * h;
          p.x += p.vx * h; p.y += p.vy * h;
          resta -= h;
        }
      }
      coloca();
    };
    if (EP.reducido) { p.x = casa[0]; p.y = casa[1]; coloca(); R.g.pose(mundo, { op: 0 }); R.g.a(mundo, { op: 1 }, { ms: 200 }); } else { coloca(); reloj(R, paso); }

    const calla = ayuda(R, () => ({ tipo: 'arrastrar', de: cosa, a: [bx, by] }));
    // vale soltarlo en cualquier sitio, menos si se aparta claramente: muy arriba o muy a un lado del caldero
    const enBoca = () => p.y > casa[1] - 60 && Math.abs(p.x - bx) < Math.max(130, 150 * s + 80);

    return new Promise((ok) => {
      function lanza() {
        cayendo = true;
        R.alTocar = null;
        R.jugadas = () => [];
        quitar();
        calla();
        sonar('soltar');
        R.g.a(hilo, { escY: 0.04, op: 0 }, { ms: R.ms(260), curva: 'salida' });
        const dur = 720, x0 = p.x, y0 = p.y, x1 = bx, y1 = by + 46 * s + 30;
        const cima = Math.max(R.techo + 40, Math.min(y0, by) - 120 * s - 20), ta = 0.4;
        const lista = [];
        let entra = 1;
        for (let i = 0; i <= 18; i++) {
          const q = i / 18;
          const y = q < ta ? y0 + (cima - y0) * (1 - (1 - q / ta) ** 2) : cima + (y1 - cima) * ((q - ta) / (1 - ta)) ** 2;
          const x = x0 + (x1 - x0) * (1 - (1 - q) ** 1.7);
          if (q > ta && y > by - 12 && entra === 1) entra = q;
          lista.push({ x, y, esc: 1.07 - (1.07 - 0.3) * Math.pow(q, 1.5), giro: 400 * q * q, en: q, curva: 'linear' });
        }
        R.g.fotogramas(cosa, lista, { ms: R.ms(dur) });
        // lo que baja queda detras del borde del caldero. Si se suelta por encima del borde, el recorte va desde ya
        // (asi no depende de que el reloj llegue a tiempo); si se suelta por debajo, desde la cima
        const borde = BORDE.map((q) => escena().aPantalla(q));
        const tapa = () => {
          const pts = [[-200, -200], [W + 200, -200], [W + 200, borde[0][1]], ...borde, [-200, borde[borde.length - 1][1]]];
          mundo.style.clipPath = `polygon(${pts.map((q) => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',')})`;
        };
        if (y0 + radio * 1.1 < Math.min(...borde.map((q) => q[1]))) tapa();
        R.espera(dur * ta).then(() => {
          tapa();
          return R.espera(dur * (entra - ta));
        }).then(() => {
          sonar('gota');
          escena().salpicar({ color, fuerza: 1.25 });
          escena().tinte(color, k, { ms: R.ms(900) });
          escena().impulso('caldero', 0.8);
          if (EP.reducido) R.g.a(cosa, { op: 0 }, { ms: 200 });
          R.espera(140).then(() => { sonar('burbuja'); escena().impulso('sapo', 0.7); });
          return R.espera(dur * (1 - entra) + 80);
        }).then(() => {
          cosa.style.visibility = 'hidden';
          return R.espera(380);
        }).then(() => R.g.a(texto.el, { op: 0 }, { ms: R.ms(220), curva: 'salida' })).then(() => { acaba(R); ok(); });
      }

      let inicio = null, desde = 0;
      const quitar = EP.gestos.trazo(R.raiz, {
        alEmpezar(q) {
          calla();
          inicio = q; desde = 0;
          if (Math.hypot(q[0] - p.x, q[1] - p.y) <= radio + 44) { cogido = [p.x - q[0], p.y - q[1]]; p.vx = p.vy = 0; sonar('coger'); }
        },
        alMover(q) {
          desde = Math.max(desde, Math.hypot(q[0] - inicio[0], q[1] - inicio[1]));
          if (!cogido) return;
          const x = q[0] + cogido[0], y = q[1] + cogido[1];
          p.vx = (x - p.x) * 14; p.vy = (y - p.y) * 14;
          p.x = x; p.y = y;
          coloca();
        },
        alTerminar() {
          calla();
          if (!cogido) return;
          cogido = null;
          if (desde < 24 || enBoca()) { lanza(); return; }
          sonar('soltar', { tono: 0.8 });
          p.vx = Math.max(-600, Math.min(600, p.vx)); p.vy = Math.max(-600, Math.min(600, p.vy));
          if (EP.reducido) { p.x = casa[0]; p.y = casa[1]; p.esc = 1; coloca(); }
        }
      });
      R.paradas.push(quitar);
      R.alTocar = true;
      R.jugadas = () => [{ tipo: 'arrastrar', de: cosa, a: [bx, by] }];
    });
  }

  // ---------------------------------------------------------------- remover
  function remover({ vueltas = 2, color = 'morado', k = 0.5, texto } = {}) {
    const R = empieza();
    const T = EP.datos.textos.ritual;
    const cartel = rotulo(R, EP.texto(T[texto] || texto || T.remueve));
    const { bx, by, s } = alCaldero(R, cartel.alto);
    const cy = by + 6 * s;
    const rx = Math.min(155 * s + 34, R.m.ancho / 2 - 14, Math.min(bx, R.m.ancho - bx) - 12), ry = 62 * s + 40;
    const color1 = tono(color);
    const N = 24;
    const punto = (a, fx = 1, fy = 1) => [bx + rx * fx * Math.cos(a), cy + ry * fy * Math.sin(a)];
    const anillo = el('div', { class: 'ep-rit-mundo' });
    const cuentas = Array.from({ length: N }, (_, i) => {
      const [x, y] = punto(Math.PI / 2 + (i / N) * TAU);
      const c = el('div', { class: 'ep-rit-cuenta', style: { left: x - 9, top: y - 9 } },
        svg(18, 18, '<circle cx="9" cy="9" r="6" fill="#FBFAFC" stroke="#0A070C" stroke-width="2.4"/>'),
        el('div', { class: 'ep-rit-llena' }, svg(18, 18, `<circle cx="9" cy="9" r="6.6" fill="${color1.lista ? color1.lista[Math.floor(i / 4) % 6] : color1.base}" stroke="#0A070C" stroke-width="2.6"/><circle cx="7" cy="7" r="1.6" fill="#FBFAFC"/>`)));
      anillo.append(c);
      R.g.pose(c.lastChild, { esc: 0.2, op: 0 });
      R.g.pose(c, { esc: 0.1, op: 0 });
      R.g.a(c, { esc: 1, op: 1 }, { ms: 420, curva: 'gelatina', espera: 250 + i * 18 });
      return c;
    });
    R.raiz.insertBefore(anillo, cartel.el);

    const meta = vueltas * TAU;
    let total = 0, llenas = 0, hechas = 0, t = 0, previo = null, origen = null, movido = 0, ultimo = -9999, chapuzon = -9999, sonido = -9999, rapido = 0, tenido = false, fin = false;
    let recientes = [];
    const circulo = () => ({ tipo: 'trazo', puntos: Array.from({ length: 37 }, (_, i) => punto(Math.PI / 2 + (i / 36) * TAU * 1.04, 0.92, 0.92)) });
    const calla = ayuda(R, circulo);

    return new Promise((ok) => {
      function rellena() {
        const n = Math.min(N, Math.floor((total / meta) * N + 0.02));
        for (; llenas < n; llenas++) {
          R.g.a(cuentas[llenas].lastChild, { esc: 1, op: 1 }, { ms: 380, curva: 'gelatina' });
          R.g.fotogramas(cuentas[llenas], [{ esc: 1.45, en: 0.35 }, { esc: 1, en: 1 }], { ms: 360 });
        }
        const v = Math.floor(total / TAU + 0.01);
        if (v > hechas && total < meta - 0.01) {
          sonar('burbuja', { tono: 1 + v * 0.12 });
          if (extra()) extra().brilla();
        }
        hechas = Math.max(hechas, v);
        if (!tenido && total > 1) { tenido = true; escena().tinte(color, k, { ms: 2200 }); }
        if (total >= meta - 0.02 && !fin) termina();
      }
      function termina() {
        fin = true;
        R.alTocar = null;
        R.jugadas = () => [];
        quitar();
        calla();
        if (!tenido) escena().tinte(color, k, { ms: 900 });
        escena().remover(null);
        sonar('campanita');
        sonar('brillo');
        if (extra()) { extra().brilla(); extra().burbuja(); }
        EP.ui.estrellas([bx, cy - ry], { n: 8, color: color === 'arcoiris' ? 'amarillo' : color });
        cuentas.forEach((c, i) => R.g.fotogramas(c, [{ esc: 1.5, en: 0.3 }, { esc: 0.1, op: 0, en: 1, curva: 'salida' }], { ms: R.ms(520), espera: R.ms(150 + i * 14) }));
        R.espera(750).then(() => R.g.a(cartel.el, { op: 0 }, { ms: R.ms(260), curva: 'salida' })).then(() => R.espera(120)).then(() => { acaba(R); ok(); });
      }
      const angulo = (q) => Math.atan2((q[1] - cy) / ry, (q[0] - bx) / rx);
      // el palo esta pintado de (575,730) a (500,1050)
      function enPalo(q) {
        const a = escena().aPantalla([578, 730]), b = escena().aPantalla([505, 1045]);
        const vx = b[0] - a[0], vy = b[1] - a[1];
        const u = Math.max(0, Math.min(1, ((q[0] - a[0]) * vx + (q[1] - a[1]) * vy) / (vx * vx + vy * vy)));
        return Math.hypot(q[0] - a[0] - u * vx, q[1] - a[1] - u * vy) < 30;
      }
      const quitar = EP.gestos.trazo(R.raiz, {
        alEmpezar(q) { calla(); origen = q; movido = 0; previo = angulo(q); recientes = []; },
        alMover(q) {
          if (fin) return;
          calla();
          movido = Math.max(movido, Math.hypot(q[0] - origen[0], q[1] - origen[1]));
          if (Math.hypot(q[0] - bx, q[1] - cy) < 14) return;
          const a = angulo(q);
          let d = a - previo;
          if (d > Math.PI) d -= TAU;
          if (d < -Math.PI) d += TAU;
          previo = a;
          ultimo = t;
          escena().remover(a);
          recientes = recientes.filter((r) => t - r[0] < 500);
          const suma = recientes.reduce((n, r) => n + r[1], 0) + Math.abs(d);
          // mas de dos vueltas por segundo (media de medio segundo): salpica y no cuenta
          if (suma > 2 * TAU * 0.5) {
            rapido = t;
            cartel.el.classList.add('ep-rit-rapido');
            if (t - chapuzon > 450) { chapuzon = t; escena().salpicar({ color: tenido ? color : null, fuerza: 0.7 }); sonar('gota'); }
          }
          const vale = suma <= 2 * TAU * 0.5;
          recientes.push([t, Math.abs(d)]);
          if (vale) total += Math.abs(d);
          if (t - sonido > 330 && Math.abs(d) > 0.02) { sonido = t; sonar('remover', { volumen: Math.min(1, 0.35 + suma / TAU) }); }
          rellena();
        },
        alTerminar() {
          calla();
          if (fin || movido >= 10 || !enPalo(origen)) return;
          // un toque en el palo vale un cuarto de vuelta, para quien no sabe hacer circulos
          total += TAU / 4;
          ultimo = t;
          escena().remover((previo = (previo === null ? Math.PI / 2 : previo) + Math.PI / 2));
          sonar('remover', { volumen: 0.8 });
          rellena();
        }
      });
      R.paradas.push(quitar);
      R.alTocar = true;
      reloj(R, (dt) => {
        t += dt;
        if (rapido && t - rapido > 1000) { rapido = 0; cartel.el.classList.remove('ep-rit-rapido'); }
        if (!fin && t - ultimo > 900 && t - ultimo < 900 + dt + 1) escena().remover(null);
      });
      R.jugadas = () => Array.from({ length: Math.max(1, Math.ceil((meta - total) / TAU - 0.02)) }, circulo);
    });
  }

  // ---------------------------------------------------------------- embotellar
  // una mancha de tinta irregular, como una flor
  function mancha(cx, cy, rx, ry, semilla) {
    const d = EP.azar(semilla), pts = [];
    const n = 19;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, r = i % 2 ? 0.76 + 0.1 * d.azar() : 0.94 + 0.18 * d.azar();
      pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
    }
    const medio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let s = 'M' + medio(pts[n - 1], pts[0]).map((v) => v.toFixed(1)).join(' ');
    for (let i = 0; i < n; i++) s += 'Q' + pts[i].map((v) => v.toFixed(1)).join(' ') + ' ' + medio(pts[i], pts[(i + 1) % n]).map((v) => v.toFixed(1)).join(' ');
    return s + 'Z';
  }
  const estrellita = (r) => {
    let s = '';
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * 0.45 : r; s += (i ? 'L' : 'M') + (r + 2 + q * Math.cos(a)).toFixed(1) + ' ' + (r + 2 + q * Math.sin(a)).toFixed(1); }
    return svg(2 * r + 4, 2 * r + 4, `<path d="${s}Z" fill="#0A070C" stroke="#FBFAFC" stroke-width="1.6" stroke-linejoin="round"/>`);
  };

  function embotellar({ frasco = 'redondo', color = 'morado' } = {}) {
    const R = empieza();
    const { ancho: W, alto: H, corta } = R.m;
    const tam = corta ? 140 : 174, alto = tam * 192 / 150, arriba = R.m.arriba + (corta ? 92 : 116);
    const izq = (W - tam) / 2, cx = W / 2, medio = arriba + alto * 0.55;
    const c = tono(color);
    oscurecido = true;
    escena().noche(0.55, { ms: 600 });
    escena().vela(1, { ms: 300 });
    const w = 700, s = W / w;
    const vx = Math.max(0, Math.min(864 - w, BOCA[0] - W / 2 / s));
    escena().camara({ x: vx, y: BOCA[1] - H * 0.68 / s, w }, { ms: 800 });
    const [bx, by] = escena().aPantalla(BOCA);

    // detras del frasco: la flor de tinta, sus motas y las estrellas
    const flor = el('div', { class: 'ep-rit-flor', style: { left: cx - 200, top: medio - 180, width: 400, height: 360 } },
      svg(400, 360, `<path d="${mancha(200, 180, Math.min(172, W / 2 - 24), 148, 8)}" fill="${c.claro}"/>` +
        [[30, 74, 14], [58, 312, 8], [362, 60, 12], [384, 118, 6], [352, 318, 15], [30, 244, 6]].map(([x, y, r], i) => `<circle cx="${200 + (x - 200) * Math.min(1, W / 410)}" cy="${y}" r="${r}" fill="${c.lista ? c.lista[i] : c.claro}"/>`).join('')));
    const estrellas = [[-138, -62, 15], [132, -30, 19], [-112, 96, 11], [116, 108, 12], [118, -128, 10]].map(([dx, dy, r]) => el('div', { class: 'ep-rit-cuenta', style: { left: cx + dx * Math.min(1, W / 390) - r, top: medio + dy - r } }, estrellita(r)));
    const b = EP.frascos.crear(frasco, { tam, color, lleno: 0 });
    Object.assign(b.el.style, { position: 'absolute', left: izq + 'px', top: arriba + 'px' });
    R.raiz.append(flor, ...estrellas, b.el);
    for (const e of [flor, ...estrellas]) R.g.pose(e, { esc: 0.05, op: 0 });

    // el liquido sube del caldero en un chorro que se afina hasta la boca del frasco: dos curvas seguidas, sin codos
    const ny = arriba + tam / 150 * (CUELLO[frasco] || 50);
    const tramos = [
      // por la derecha del caldero, que esta libre: por la izquierda cruzaba la cara de la bruja
      [[bx + tam * 0.2, by + 6], [bx + tam * 0.24, by - tam * 0.5], [cx + tam * 1.12, ny - 20], [cx + tam * 0.42, ny - 62]],
      [[cx + tam * 0.42, ny - 62], [cx + tam * 0.07, ny - 83], [cx, ny - 46], [cx, ny + 14]]
    ];
    const curva = (tr, u) => [0, 1].map((i) => (1 - u) ** 3 * tr[0][i] + 3 * u * (1 - u) ** 2 * tr[1][i] + 3 * u * u * (1 - u) * tr[2][i] + u ** 3 * tr[3][i]);
    const finas = [];
    tramos.forEach((tr, n) => { for (let i = n; i <= 40; i++) finas.push(curva(tr, i / 40)); });
    const largo = [0];
    for (let i = 1; i < finas.length; i++) largo.push(largo[i - 1] + Math.hypot(finas[i][0] - finas[i - 1][0], finas[i][1] - finas[i - 1][1]));
    const total = largo[largo.length - 1];
    // punto y normal a una fraccion s del recorrido
    const en = (s) => {
      const d = Math.max(0, Math.min(1, s)) * total;
      let i = 1;
      while (i < finas.length - 1 && largo[i] < d) i++;
      const q = (d - largo[i - 1]) / (largo[i] - largo[i - 1] || 1), a = finas[i - 1], z = finas[i];
      const dx = z[0] - a[0], dy = z[1] - a[1], m = Math.hypot(dx, dy) || 1;
      return { x: a[0] + dx * q, y: a[1] + dy * q, nx: -dy / m, ny: dx / m };
    };
    let tc = 0;
    // medio grosor: ancho en el caldero, fino en el cuello, con bultos que suben
    const grueso = (s) => 3.6 + 10.4 * Math.pow(1 - s, 1.5) + 7 * Math.pow(Math.max(0, 1 - s / 0.09), 2) + 2.1 * Math.sin(s * 24 - tc * 0.013) * (1 - s * 0.7);
    const relleno = c.lista ? 'url(#ep-rit-iris)' : c.base;
    const paradas = c.lista ? c.lista.map((x, i) => `<stop offset="${i / 5}" stop-color="${x}"/>`).join('') : '';
    const charco = c.lista ? c.lista[0] : c.base;
    const defs = `<defs>${c.lista ? `<linearGradient id="ep-rit-iris" gradientUnits="userSpaceOnUse" x1="0" y1="${by}" x2="0" y2="${ny - 80}">${paradas}</linearGradient>` : ''}<radialGradient id="ep-rit-charco"><stop offset="0.3" stop-color="${charco}" stop-opacity="0.95"/><stop offset="1" stop-color="${charco}" stop-opacity="0"/></radialGradient></defs>`;
    const pozo = `<ellipse cx="${bx + tam * 0.2}" cy="${by + 6}" rx="0" ry="0" fill="url(#ep-rit-charco)"/>`;
    const cinta = svg(W, H, defs + `<path fill="${relleno}" stroke="#0A070C" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path fill="none" stroke="#0A070C" stroke-opacity="0.2" stroke-linecap="round"/><path fill="none" stroke="#FBFAFC" stroke-width="2.6" stroke-linecap="round"/><path fill="#FBFAFC"/>` + pozo);
    const [elPozo] = cinta.getElementsByTagName('ellipse');
    const [cuerpo, sombra, brillos, burbujitas] = Array.from(cinta.getElementsByTagName('path'));
    cinta.style.visibility = 'hidden';
    R.raiz.append(cinta);
    const f = (v) => v.toFixed(1);
    const chorro = { cabeza: 0, cola: 0, corre: false, sale: false };
    const dibujaChorro = () => {
      const a = suaviza(chorro.cola), z = suaviza(chorro.cabeza);
      const abre = Math.min(1, chorro.cabeza * 3) * (1 - a);
      elPozo.setAttribute('rx', f(40 * abre * (1 + 0.07 * Math.sin(tc * 0.012))));
      elPozo.setAttribute('ry', f(14 * abre));
      if (z - a < 0.004) { for (const e of [cuerpo, sombra, brillos, burbujitas]) e.setAttribute('d', ''); return; }
      const izq = [], der = [], osc = [];
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, s = a + (z - a) * u, q = en(s);
        // la punta y la cola se redondean
        const punta = Math.min(1, ((1 - u) * (z - a) * total) / 14 + 0.25), rabo = a > 0 ? Math.min(1, (u * (z - a) * total) / 14 + 0.25) : 1;
        const h = grueso(s) * Math.sqrt(Math.min(punta, rabo));
        izq.push(f(q.x + q.nx * h) + ' ' + f(q.y + q.ny * h));
        der.push(f(q.x - q.nx * h) + ' ' + f(q.y - q.ny * h));
        if (s > 0.05) osc.push(f(q.x - q.nx * h * 0.55) + ' ' + f(q.y - q.ny * h * 0.55));
      }
      const hz = grueso(z) * 0.5;
      cuerpo.setAttribute('d', `M${izq.join('L')}A${f(hz)} ${f(hz)} 0 0 1 ${der[44]}L${der.slice(0, 44).reverse().join('L')}`);
      sombra.setAttribute('d', osc.length > 1 ? 'M' + osc.join('L') : '');
      sombra.setAttribute('stroke-width', '3.4');
      let luz = '', bur = '';
      for (let i = 0; i < 6; i++) {
        const s0 = (i / 6 + tc * 0.00062) % 1;
        if (s0 > a + 0.02 && s0 + 0.06 < z) {
          const pts = [0, 1, 2, 3].map((k) => { const s = s0 + k * 0.018, q = en(s), h = grueso(s) * 0.42; return f(q.x + q.nx * h) + ' ' + f(q.y + q.ny * h); });
          luz += 'M' + pts.join('L');
        }
        const s1 = (i / 6 + 0.09 + tc * 0.00048) % 1;
        if (s1 > Math.max(a + 0.03, 0.08) && s1 < z - 0.03) {
          const q = en(s1), h = grueso(s1), r = h * (0.16 + 0.05 * (i % 3));
          const x = q.x - q.nx * h * 0.1, y = q.y - q.ny * h * 0.1;
          bur += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
        }
      }
      brillos.setAttribute('d', luz);
      burbujitas.setAttribute('d', bur);
    };
    const suaviza = (p) => p * p * (3 - 2 * p);
    if (!EP.reducido) {
      reloj(R, (dt) => {
        if (!chorro.corre) return;
        tc += dt;
        chorro.cabeza = Math.min(1, chorro.cabeza + dt / Math.max(1, R.ms(470)));
        if (chorro.sale) chorro.cola = Math.min(1, chorro.cola + dt / Math.max(1, R.ms(340)));
        dibujaChorro();
      });
    }

    // el frasco sube vacio desde el caldero
    R.g.pose(b.el, { x: bx - cx, y: by - (arriba + alto / 2), esc: 0.16, giro: -14, op: 0 });
    R.g.volar(b.el, { x: 0, y: 0, esc: 1, giro: 0, op: 1 }, { ms: R.ms(720), alto: 46, curva: 'suave' });
    sonar('viento', { volumen: 0.6 });

    return new Promise((ok) => {
      R.espera(620).then(() => {
        cinta.style.visibility = '';
        chorro.corre = true;
        escena().tinte(color, 1, { ms: R.ms(500) });
        escena().impulso('caldero', 0.5);
        if (extra()) extra().brilla();
        sonar('remover');
        return R.espera(330);
      }).then(() => {
        b.llenar(1, { ms: R.ms(1150) });
        sonar('burbuja');
        R.g.fotogramas(b.el, [{ escX: 1.05, escY: 0.96, en: 0.2 }, { escX: 0.97, escY: 1.03, en: 0.45 }, { escX: 1.02, escY: 0.98, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: R.ms(1000) });
        return R.espera(380);
      }).then(() => { sonar('burbuja', { tono: 1.25 }); return R.espera(380); })
        .then(() => { sonar('burbuja', { tono: 1.5 }); return R.espera(240); })
        .then(() => {
          // la cola del chorro se mete en el frasco
          chorro.sale = true;
          return R.espera(350);
        }).then(() => {
          cinta.remove();
          b.tapar();
          return R.espera(230);
        }).then(() => {
          sonar('corcho');
          R.g.fotogramas(b.el, [{ escX: 1.1, escY: 0.9, en: 0.25, curva: 'entrada' }, { escX: 0.95, escY: 1.07, y: -12, en: 0.55 }, { escX: 1, escY: 1, y: 0, en: 1 }], { ms: R.ms(520) });
          return R.espera(150);
        }).then(() => {
          sonar('brillo');
          sonar('muybien');
          R.g.pose(flor, { esc: 0.15, giro: -26 });
          R.g.a(flor, { esc: 1, giro: 0, op: 1 }, { ms: R.ms(700), curva: 'gelatina' });
          estrellas.forEach((e, i) => R.g.a(e, { esc: 1, op: 1, giro: 72 }, { ms: R.ms(520), curva: 'gelatina', espera: R.ms(90 + i * 70) }));
          EP.ui.estrellas([cx, ny], { n: 8, color: color === 'arcoiris' ? 'amarillo' : color });
          return R.espera(720);
        }).then(() => {
          ritmo(1);
          R.fondo.remove();
          ok(b);
        });
    });
  }

  // ---------------------------------------------------------------- noche, amanecer, luna llena
  function pelicula(prepara) {
    const R = empieza();
    R.fondo.style.top = '0px';
    return new Promise((ok) => { prepara(R).then(() => { acaba(R); ok(); }); });
  }
  const noche = () => pelicula((R) => {
    sonar('viento');
    escena().vela(0, { ms: R.ms(800) });
    escena().noche(1, { ms: R.ms(1500) });
    return R.espera(900).then(() => { sonar('campanita', { volumen: 0.5 }); return R.espera(700); });
  });

  const amanecer = () => pelicula((R) => {
    const mecha = [735, 1318];
    const [x, y] = escena().aPantalla(mecha);
    const cerilla = el('div', { class: 'ep-rit-cerilla', style: { left: x, top: y - 8 } },
      svg(70, 18, '<path d="M8 9L66 8" stroke="#0A070C" stroke-width="7" stroke-linecap="round"/><path d="M10 9L65 8" stroke="#D9C9EC" stroke-width="3" stroke-linecap="round"/><ellipse cx="8" cy="9" rx="7" ry="6" fill="#40264F" stroke="#0A070C" stroke-width="2.4"/>'));
    R.raiz.append(cerilla);
    R.g.pose(cerilla, { x: 90, y: 34, giro: 34, op: 0 });
    R.g.a(cerilla, { x: -4, y: -4, giro: 14, op: 1 }, { ms: R.ms(380), curva: 'entrada' });
    return R.espera(380).then(() => {
      sonar('tijera', { tono: 0.6 });
      if (extra()) extra().chispa(mecha[0], mecha[1]);
      escena().vela(1, { ms: R.ms(550) });
      return R.espera(160);
    }).then(() => {
      R.g.a(cerilla, { x: 80, y: 46, giro: 40, op: 0 }, { ms: R.ms(420), curva: 'salida' });
      escena().noche(0, { ms: R.ms(650) });
      return R.espera(220);
    }).then(() => { sonar('brillo'); return R.espera(440); });
  });

  const lunaLlena = () => pelicula((R) => {
    escena().camara('ventana', { ms: R.ms(1300) });
    escena().noche(0.72, { ms: R.ms(1100) });
    sonar('viento');
    return R.espera(900).then(() => {
      escena().luna(1, { ms: R.ms(1600) });
      sonar('brillo');
      return R.espera(900);
    }).then(() => { sonar('campanita'); return R.espera(800); }).then(() => {
      // se aleja y baja la mirada: abajo quedan la sala y sitio para los clientes
      escena().camara({ x: 0, y: 300, w: 864 }, { ms: R.ms(1300) });
      return R.espera(500);
    }).then(() => { sonar('muybien'); return R.espera(900); });
  });

  EP.rituales = {
    abrir, echar, remover, embotellar, noche, amanecer, lunaLlena,
    luna: lunaLlena,   // nombre del banco: ?ritual=luna
    limpiar,
    jugadas: () => (actual ? actual.jugadas() : [])
  };
})();
