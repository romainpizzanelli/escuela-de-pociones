// balanza: algo tiene que llegar justo a una cantidad. pesas (una balanza que pesa de verdad),
// dinero (billetes y monedas de juguete sobre el mostrador) y hielo (bolsas que llenan un cubo).
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  // ---------------------------------------------------------------- tinta
  const svg = (w, h, html, clase = '') => el('svg', { class: 'm-balanza-svg ' + clase, width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const camino = (puntos, semilla, cerrado, relleno = 'none', grosor = 3, extra = '') =>
    `<path d="${EP.trazo.linea(puntos, semilla, 2)}${cerrado ? 'Z' : ''}" fill="${relleno}" stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const poligono = (v, semilla, relleno, grosor, extra) => {
    const p = [];
    v.forEach((a, i) => p.push(...EP.trazo.seg(a, v[(i + 1) % v.length], 6)));
    return camino(p, semilla, true, relleno, grosor, extra);
  };
  const linea = (a, b, semilla, grosor, extra) => camino(EP.trazo.seg(a, b, 12), semilla, false, 'none', grosor, extra);
  const oval = (cx, cy, rx, ry, semilla, relleno, grosor = 3, extra = '') =>
    camino(Array.from({ length: 24 }, (_, i) => [cx + rx * Math.cos(i * Math.PI / 12), cy + ry * Math.sin(i * Math.PI / 12)]), semilla, true, relleno, grosor, extra);
  const caja = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, ...hijos);
  const suena = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const suma = (lista) => lista.reduce((a, b) => a + b, 0);

  // ---------------------------------------------------------------- que piezas hacen falta
  // subconjunto de piezas que suma justo `falta` cambiando lo menos posible lo que ya esta puesto
  function reparto(piezas, puestas, falta) {
    let mejor = null, nota = -1;
    for (let m = 0; m < (1 << piezas.length); m++) {
      let s = 0, n = 0, quedan = 0, grande = 0;
      piezas.forEach((v, i) => {
        if (!(m & (1 << i))) return;
        s += v; n++; grande += v * v;
        if (puestas.includes(i)) quedan++;
      });
      if (s !== falta) continue;
      const k = quedan * 1e7 - (puestas.length - quedan) * 1e3 + grande - n * 50;
      if (mejor === null || k > nota) { mejor = m; nota = k; }
    }
    return mejor === null ? null : piezas.map((_, i) => i).filter((i) => mejor & (1 << i));
  }
  // gestos para llegar a la meta: primero quitar lo que sobra, despues poner de mayor a menor
  function camino2(piezas, puestas, falta, quitar, poner) {
    const bien = reparto(piezas, puestas, falta);
    if (!bien) return [];
    const fuera = puestas.filter((i) => !bien.includes(i)).map(quitar);
    const dentro = bien.filter((i) => !puestas.includes(i)).sort((a, b) => piezas[b] - piezas[a]).map(poner);
    return fuera.concat(dentro);
  }
  // los indices mas grandes que faltan por poner, hasta pasarse
  function hastaPasarse(piezas, puestas, falta) {
    let s = suma(puestas.map((i) => piezas[i]));
    const g = [], quedan = piezas.map((_, i) => i).filter((i) => !puestas.includes(i)).sort((a, b) => piezas[b] - piezas[a]);
    while (s <= falta) {
      // sin pasar por la cantidad justa: acabaria el paso antes de equivocarse
      const k = quedan.findIndex((i) => s + piezas[i] !== falta);
      if (k < 0) return null;
      const [i] = quedan.splice(k, 1);
      g.push(i); s += piezas[i];
    }
    return g;
  }

  // la memoria del paso: lo puesto, en orden
  function memoria(ctx) {
    const g = ctx.memoria.balanza;
    let orden = ctx.orden;
    const m = {
      puestas: g && g.paso === orden ? g.puestas.slice() : [],
      anota() { ctx.memoria.balanza = { paso: orden, puestas: m.puestas.slice() }; },
      nuevo() { orden++; m.puestas = []; m.anota(); }
    };
    m.anota();
    return m;
  }

  // una ranura de la bandeja: mientras su pieza vuela, va por delante de todo
  function ranura(x, y, w, h) {
    const hueco = caja('m-balanza-ranura', 0, 0, w, h);
    const sobre = caja('m-balanza-sobre', x, y, w, h, hueco);
    sobre.setAttribute('data-entra', '');
    return { sobre, hueco };
  }
  function eleva(ctx, nodo, ms = 800) {
    nodo.epAlto = (nodo.epAlto || 0) + 1;
    nodo.style.zIndex = 40;
    ctx.anim.espera(ms).then(() => { if (!--nodo.epAlto) nodo.style.zIndex = ''; });
  }
  const enBandeja = (ctx, p) => {
    const t = ctx.bandeja.getBoundingClientRect(), j = EP.capas.mano.getBoundingClientRect();
    return p.y >= t.top - j.top - 10;
  };

  // ================================================================ pesas
  const TALLAS = { 1: [42, 48], 2: [44, 50], 5: [48, 55], 10: [52, 59], 20: [56, 64] };

  function pesa(valor, k) {
    const [w0, h0] = TALLAS[valor] || TALLAS[10];
    const w = Math.round(w0 * k), h = Math.round(h0 * k), aw = Math.min(46, Math.round(w * 0.95)), ah = Math.round(h * 0.93);
    const cuerpo = svg(w, h,
      oval(w / 2, h * 0.19, w * 0.19, h * 0.14, valor + 3, 'none', Math.max(4, w * 0.11)) +
      poligono([[w * 0.24, h * 0.3], [w * 0.76, h * 0.3], [w - 3, h - 3], [3, h - 3]], valor, '#0A070C', 3) +
      `<path d="M${w * 0.27} ${h * 0.42}L${w * 0.18} ${h * 0.82}" stroke="#8E68CF" stroke-width="3" stroke-linecap="round" fill="none"/>`);
    cuerpo.setAttribute('preserveAspectRatio', 'none');
    const arte = el('span', { class: 'm-balanza-arte' }, cuerpo, el('span', { class: 'm-balanza-num', text: valor }));
    const b = el('button', { type: 'button', class: 'm-balanza-pesa', 'aria-label': valor + ' kg' }, arte);
    const vars = { '--w': Math.max(44, w), '--h': Math.max(44, h), '--aw': w, '--ah': h, '--wp': 44, '--hp': Math.max(44, ah), '--awp': aw, '--ahp': ah };
    Object.entries(vars).forEach(([n, v]) => b.style.setProperty(n, v + 'px'));
    b.epAncho = Math.max(44, w);
    return b;
  }

  function montarPesas(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, Wb = ctx.medidas.ancho;
    const ancho = Math.min(168, Math.floor(W / 2) - 2);      // ancho de un plato
    const R = Math.min(150, W / 2 - ancho / 2 - 1);          // del eje al gancho
    const sube = R * Math.sin(12 * Math.PI / 180);
    const L = Math.round(Math.max(98, Math.min(196, H - 2 * sube - 70)));
    // en pantallas altas la balanza queda centrada en la zona
    const P = Math.round(sube + 30 + Math.max(0, (H - L - 2 * sube - 74) * 0.45));
    const cx = W / 2, plato = P + L;
    const mem = memoria(ctx);
    let meta = paso.meta, piezas = paso.piezas, sacos = paso.sacos;
    let posadas = mem.puestas.slice(), acabado = false, juzgando = false, pasado = false, quieto = 0, ultima = null;
    let bolsas = [];

    // ---- columna, fiel y marca
    const pie = Math.min(H - 4, plato + sube + 14);
    const columna = svg(W, H,
      poligono([[cx - 7, P], [cx + 7, P], [cx + 10, pie - 10], [cx - 10, pie - 10]], 31, '#B79BE0', 3) +
      poligono([[cx - 40, pie - 12], [cx + 40, pie - 12], [cx + 50, pie + 1], [cx - 50, pie + 1]], 33, '#40264F', 3), 'm-balanza-fija');
    const marca = caja('m-balanza-marca', cx - 11, P - 30 - 14, 22, 16);
    const pintaMarca = (si) => marca.replaceChildren(svg(22, 16, poligono([[2, 2], [20, 2], [11, 14]], 5, si ? '#8E68CF' : '#D9C9EC', 2.6)));
    pintaMarca(false);
    const brazo = caja('m-balanza-brazo', cx - R - 14, P - 34, 2 * R + 28, 46);
    brazo.style.transformOrigin = `${R + 14}px 34px`;
    brazo.append(svg(2 * R + 28, 46,
      poligono([[R + 9, 33], [R + 14, 6], [R + 19, 33]], 8, '#8E68CF', 2.6) +
      poligono([[4, 30], [R + 14, 27], [2 * R + 24, 30], [2 * R + 24, 38], [R + 14, 42], [4, 38]], 12, '#8E68CF', 3) +
      oval(14, 34, 5, 5, 2, '#FBFAFC') + oval(2 * R + 14, 34, 5, 5, 3, '#FBFAFC') + oval(R + 14, 34, 8, 8, 4, '#FBFAFC')));
    const armazon = el('div', { class: 'm-balanza-quieto', 'data-entra': true }, columna, marca, brazo);
    ctx.zona.append(armazon);

    // ---- platos: cuelgan de su gancho (arriba en el centro)
    function platillo(lado) {
      const p = caja('m-balanza-colgado', cx + lado * R - ancho / 2, P, ancho, L + 16);
      p.style.transformOrigin = '50% 0';
      const cadenas = svg(ancho, L + 16,
        linea([ancho / 2, 2], [7, L], 41 + lado, 2.4, 'stroke-dasharray="7 3"') +
        linea([ancho / 2, 2], [ancho - 7, L], 43 + lado, 2.4, 'stroke-dasharray="7 3"'));
      const base = caja('m-balanza-plato', 0, L - 96, ancho, 110);
      base.append(svg(ancho, 110, camino(EP.trazo.quad([2, 96], [ancho / 2, 122], [ancho - 2, 96], 16).concat(EP.trazo.seg([ancho - 2, 96], [2, 96], 14)), 47 + lado, true, '#D9C9EC', 3), 'm-balanza-fija'));
      const sobre = el('div', { class: 'm-balanza-quieto', 'data-entra': true }, cadenas, base);
      p.append(sobre);
      ctx.zona.append(p);
      return { p, base };
    }
    const izq = platillo(-1), der = platillo(1);

    function ponSacos(entrando) {
      const grupo = caja('m-balanza-sacos', 0, 0, ancho, 96);
      const n = sacos.length, tam = Math.round(Math.min(n > 1 ? ancho / 2 + 6 : 104, L - 6, 104));
      sacos.forEach((kg, i) => {
        const centro = ancho / 2 + (i - (n - 1) / 2) * Math.min(tam - 2, ancho / 2);
        const s = caja('m-balanza-saco', centro - tam / 2, 96 - tam + 2, tam, tam, EP.ui.dibujo('saco', { tam }));
        s.append(el('span', { class: 'm-balanza-kg', text: kg + ' kg', style: { left: tam / 2 - 28, top: tam * 0.56 } }));
        grupo.append(s);
      });
      izq.base.append(grupo);
      if (entrando) {
        anim.pose(grupo, { y: -34, op: 0 });
        anim.a(grupo, { y: 0, op: 1 }, { ms: 500, curva: 'gelatina', espera: 260 }).then(() => empuja(-14));
      }
      bolsas = grupo;
    }
    ponSacos(false);

    // carga del plato derecho: dos filas, se llena desde el centro
    const paso4 = (ancho - 2) / 4;
    const carga = caja('m-balanza-carga', 0, 0, ancho, 96);
    const sitios = [1, 2, 0, 3, 5, 6, 4, 7].map((n) => {
      const s = caja('m-balanza-sitio', 1 + (n % 4) * paso4 + (paso4 - 44) / 2, n < 4 ? 46 : 0, 44, 50);
      carga.append(s);
      return s;
    });
    der.base.append(carga);

    // lo sumado hasta ahora, nunca el resultado
    const cuentaX = Math.min(W - ancho - 16, cx + R - ancho / 2 - 8);
    const cuenta = el('p', { class: 'm-balanza-cuenta' });
    const bajo = caja('m-balanza-quieto', cuentaX, Math.min(H - 22, plato + sube + 17), W - cuentaX, 44, cuenta);
    bajo.setAttribute('data-entra', '');
    ctx.zona.append(bajo);
    const escribe = () => { cuenta.textContent = mem.puestas.filter((i) => posadas.includes(i)).map((i) => piezas[i]).join(' + '); };

    // ---- la balanza: un muelle para el brazo y otro para el vaiven de los platos
    const brazoM = EP.anim.muelle({ rigidez: 62, roce: 7 }), vaiven = EP.anim.muelle({ rigidez: 40, roce: 3.4 });
    const peso = () => suma(posadas.map((i) => piezas[i]));
    const angulo = () => { const d = peso() - meta; return d ? Math.sign(d) * Math.min(12, 2 + Math.abs(d) * 0.7) : 0; };
    let parar = null;
    function pinta() {
      const a = brazoM.x * Math.PI / 180, dx = R * (Math.cos(a) - 1), dy = R * Math.sin(a);
      brazo.style.transform = `rotate(${brazoM.x.toFixed(2)}deg)`;
      izq.p.style.transform = `translate(${(-dx).toFixed(1)}px, ${(-dy).toFixed(1)}px) rotate(${vaiven.x.toFixed(2)}deg)`;
      der.p.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(vaiven.x * 0.8).toFixed(2)}deg)`;
    }
    function anda() {
      if (parar) return;
      parar = anim.bucle((t, dt) => {
        brazoM.meta = angulo();
        brazoM.paso(dt); vaiven.paso(dt);
        pinta();
        const calma = Math.abs(brazoM.meta - brazoM.x) < 0.6 && Math.abs(brazoM.v) < 4;
        const enVuelo = mem.puestas.length - posadas.length;
        if (!acabado && !enVuelo && peso() === meta) {
          quieto = calma ? quieto + dt : 0;
          if (quieto >= 600) nivel();
          return;
        }
        quieto = 0;
        if (pasado && !juzgando && !enVuelo && calma) {
          pasado = false;
          juzgando = true;
          ctx.fallo('pasa', { origen: ultima || der.base }).then(() => { juzgando = false; });
        }
        if (!pasado && Math.abs(brazoM.meta - brazoM.x) < 0.05 && Math.abs(brazoM.v) < 0.3 && Math.abs(vaiven.x) < 0.1 && Math.abs(vaiven.v) < 0.5) {
          brazoM.x = brazoM.meta; vaiven.x = 0; vaiven.v = 0;
          pinta();
          parar(); parar = null;
        }
      });
    }
    function empuja(v) { brazoM.v += v; vaiven.v += v * 0.55; anda(); }

    function nivel() {
      acabado = true;
      brazoM.x = 0; vaiven.x = 0; pinta();
      parar(); parar = null;
      pintaMarca(true);
      suena('campanita');
      anim.fotogramas(marca, [{ y: 9, esc: 1.35, en: 0.35 }, { y: -2, esc: 0.95, en: 0.65 }, { y: 0, esc: 1, en: 1 }], { ms: 480 });
      EP.ui.estrellas(marca, { n: 7, color: 'violeta' });
      anim.espera(420).then(() => ctx.acierto({ origen: ultima || marca }));
    }

    // ---- las pesas
    let fichas = [];       // { boton, sobre, casa, gestos }
    function ponBandeja(entrando) {
      const anchos = piezas.map((v) => Math.max(44, TALLAS[v][0]));
      const k = Math.min(1, (Wb - 8) / suma(anchos));
      const medidos = anchos.map((a) => Math.max(44, Math.round(a * k)));
      const hueco = Math.min(12, (Wb - suma(medidos)) / (piezas.length + 1));
      let x = (Wb - suma(medidos) - hueco * (piezas.length - 1)) / 2;
      fichas = piezas.map((v, i) => {
        const boton = pesa(v, k);
        const w = medidos[i];
        const r = ranura(x, 10, w, 74);
        x += w + hueco;
        r.hueco.append(boton);
        ctx.bandeja.append(r.sobre);
        const f = { boton, sobre: r.sobre, casa: r.hueco };
        f.gestos = EP.gestos.arrastrable(boton, {
          destinos: () => (mem.puestas.includes(i) ? [f.casa] : [der.base]),
          alcance: 34,
          alCoger: () => { eleva(ctx, f.sobre, 1500); ctx.toca(); },
          al: (destino, punto) => {
            if (acabado || juzgando) return false;
            if (!mem.puestas.includes(i)) { if (destino !== der.base) return false; poner(i); return true; }
            if (destino !== f.casa && !enBandeja(ctx, punto)) return false;
            quitar(i);
            return true;
          }
        });
        if (entrando) {
          anim.pose(r.sobre, { y: 40, op: 0 });
          anim.a(r.sobre, { y: 0, op: 1 }, { ms: 450, espera: 420 + i * 50 });
        }
        return f;
      });
    }
    ponBandeja(false);

    const libre = () => sitios.find((s) => !s.firstChild) || sitios[sitios.length - 1];
    function poner(i, ya) {
      const f = fichas[i];
      eleva(ctx, f.sobre);
      ultima = f.boton;
      if (!ya) {
        const antes = suma(mem.puestas.map((k) => piezas[k]));
        mem.puestas.push(i);
        mem.anota();
        if (antes <= meta && antes + piezas[i] > meta) pasado = true;
        anim.mudar(f.boton, libre(), { ms: 420, alto: 26 }).then(() => {
          if (!mem.puestas.includes(i) || fichas[i] !== f) return;
          posadas.push(i);
          suena('soltar');
          escribe();
          anim.fotogramas(f.boton, [{ escX: 1.12, escY: 0.86, en: 0.35 }, { escX: 1, escY: 1, en: 1 }], { ms: 300 });
          empuja(10 + piezas[i]);
        });
        anda();
      } else libre().append(f.boton);
    }
    function quitar(i) {
      const f = fichas[i];
      eleva(ctx, f.sobre);
      mem.puestas.splice(mem.puestas.indexOf(i), 1);
      mem.anota();
      posadas = posadas.filter((k) => k !== i);
      if (suma(mem.puestas.map((k) => piezas[k])) <= meta) pasado = false;
      escribe();
      anim.mudar(f.boton, f.casa, { ms: 500, alto: 44 });
      empuja(-8 - piezas[i]);
    }

    // lo que ya estaba puesto al volver a montar
    mem.puestas.forEach((i) => poner(i, true));
    brazoM.x = angulo();
    pinta();
    escribe();
    anda();

    const tocar = (i) => ({ tipo: 'tocar', en: fichas[i].boton });
    const llevar = (i) => ({ tipo: 'arrastrar', de: fichas[i].boton, a: der.base });
    return {
      jugadas: () => (acabado ? [] : camino2(piezas, mem.puestas, meta, tocar, llevar)),
      jugadaMala() {
        if (acabado || suma(mem.puestas.map((i) => piezas[i])) > meta) return null;
        const g = hastaPasarse(piezas, mem.puestas, meta);
        return g ? g.map(llevar) : null;
      },
      demo: () => llevar(piezas.lastIndexOf(Math.min(...piezas))),
      siguiente(nuevo) {
        if (nuevo.modo !== 'pesas') return false;
        const viejas = fichas, sacosViejos = bolsas;
        mem.puestas.slice().forEach((i) => { eleva(ctx, viejas[i].sobre); anim.mudar(viejas[i].boton, viejas[i].casa, { ms: 420, alto: 44 }); });
        viejas.forEach((f) => {
          f.gestos.quitar();
          f.sobre.style.pointerEvents = 'none';
          f.sobre.removeAttribute('data-entra');
          anim.a(f.sobre, { y: 50, op: 0 }, { ms: 260, curva: 'salida', espera: 420 }).then(() => f.sobre.remove());
        });
        anim.a(sacosViejos, { y: -44, op: 0 }, { ms: 260, curva: 'salida' }).then(() => sacosViejos.remove());
        meta = nuevo.meta; piezas = nuevo.piezas; sacos = nuevo.sacos;
        mem.nuevo();
        posadas = []; acabado = false; juzgando = false; pasado = false; quieto = 0; ultima = null;
        pintaMarca(false);
        escribe();
        ponSacos(true);
        ponBandeja(true);
        anda();
        return true;
      }
    };
  }

  // ================================================================ dinero
  const TONO = { 20: '#B79BE0', 10: '#D9C9EC', 5: '#FBFAFC' };

  function dineroPieza(v, nw, nh, mw, mh) {
    const billete = v >= 5;
    let dib;
    if (billete) {
      dib = svg(nw, nh,
        poligono([[2, 2], [nw - 2, 2], [nw - 2, nh - 2], [2, nh - 2]], v, TONO[v], 3) +
        poligono([[7, 7], [nw - 7, 7], [nw - 7, nh - 7], [7, nh - 7]], v + 1, 'none', 1.4) +
        `<path d="M10 16q0 -6 6 -6q5 1 2 5M${nw - 10} ${nh - 16}q0 6 -6 6q-5 -1 -2 -5M10 ${nh - 16}q0 6 6 6M${nw - 10} 16q0 -6 -6 -6" fill="none" stroke="#40264F" stroke-width="2" stroke-linecap="round"/>`);
    } else {
      const d = v === 2 ? 48 : 44;
      dib = svg(48, 48, oval(24, 24, d / 2 - 2, d / 2 - 2, v + 9, v === 2 ? '#D9C9EC' : '#B79BE0', 3) + oval(24, 24, d / 2 - 8, d / 2 - 8, v + 11, v === 2 ? '#B79BE0' : '#D9C9EC', 1.6));
    }
    const b = el('button', { type: 'button', class: 'm-balanza-dinero' + (billete ? ' m-balanza-billete' : ' m-balanza-moneda'), 'aria-label': v + ' €' },
      el('span', { class: 'm-balanza-arte' }, dib, el('span', { class: 'm-balanza-num', text: billete ? v + ' €' : v })));
    const vars = billete ? { '--w': nw, '--h': nh, '--aw': nw, '--ah': nh, '--wp': mw, '--hp': mh, '--awp': mw, '--ahp': Math.round(mw * nh / nw) }
      : { '--w': 48, '--h': 48, '--aw': 48, '--ah': 48, '--wp': 48, '--hp': 46, '--awp': 44, '--ahp': 44 };
    Object.entries(vars).forEach(([n, x]) => b.style.setProperty(n, x + 'px'));
    return b;
  }

  function montarDinero(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, Wb = ctx.medidas.ancho;
    const mem = memoria(ctx);
    let meta = paso.meta, piezas = paso.piezas, acabado = false, juzgando = false;

    const col = Math.floor((W - 10) / 4);
    const nw = Math.min(88, Math.floor((Wb - 30) / 4)), nh = Math.max(44, Math.round(nw * 0.52));
    const mw = Math.min(nw, col - 4), mh = 46;
    const altoMesa = 2 * mh + 16;
    const libreArriba = Math.max(0, H - altoMesa - 26 - 172);
    const mesaY = Math.max(56, H - altoMesa - 26 - Math.round(libreArriba * 0.5));

    // ---- la tienda: la cosa, su precio y el cajon
    const tienda = caja('m-balanza-quieto', 0, 0, W, mesaY);
    tienda.setAttribute('data-entra', '');
    ctx.zona.append(tienda);
    const mesa = caja('m-balanza-mesa', 0, mesaY, W, altoMesa);
    mesa.append(svg(W, altoMesa, poligono([[2, 3], [W - 2, 2], [W - 3, altoMesa - 3], [3, altoMesa - 2]], 61, '#EFE7F7', 3) + linea([3, 9], [W - 3, 8], 62, 1.6), 'm-balanza-fija'));
    const huecos = Array.from({ length: 8 }, (_, k) => {
      const s = caja('m-balanza-sitio', 5 + (k % 4) * col, 12 + Math.floor(k / 4) * mh, col, mh);
      mesa.append(s);
      return s;
    });
    const sobreMesa = el('div', { class: 'm-balanza-quieto', 'data-entra': true }, mesa);
    ctx.zona.append(sobreMesa);
    const cuenta = el('p', { class: 'm-balanza-cuenta' });
    const bajo = caja('m-balanza-quieto', 0, mesaY + altoMesa + 3, W, 24, cuenta);
    bajo.setAttribute('data-entra', '');
    ctx.zona.append(bajo);
    const escribe = () => { cuenta.textContent = mem.puestas.map((i) => piezas[i]).join(' + '); };

    let escaparate, cosa, bolsa, cajon, etiqueta;
    function ponTienda(nuevo, entrando) {
      escaparate = caja('m-balanza-quieto', 0, 0, W, mesaY);
      const tam = Math.round(Math.max(48, Math.min(146, mesaY - 4)));
      const x = W * 0.24;
      cosa = caja('m-balanza-cosa', x - tam / 2, mesaY - tam + 2, tam, tam, EP.ui.dibujo(nuevo.dibujo, { tam }));
      // etiqueta del precio, colgada de un cordel
      const ex = x + tam / 2 - 6, ey = Math.max(4, mesaY - Math.max(76, tam * 0.85));
      etiqueta = caja('m-balanza-precio', ex, ey, 90, 56);
      etiqueta.append(svg(90, 56, linea([1, 3], [18, 30], 71, 1.8) + poligono([[14, 30], [28, 12], [86, 12], [86, 50], [28, 50]], 72, '#FBFAFC', 3) + oval(26, 31, 3.2, 3.2, 73, '#40264F', 1.6)),
        el('span', { class: 'm-balanza-euros', text: nuevo.meta + ' €' }));
      // el cajon de la tienda
      const cw = Math.min(78, W - ex - 96), alto = Math.min(52, mesaY - 2);
      cajon = null;
      if (cw >= 44) {
        const gaveta = caja('m-balanza-gaveta', 5, alto * 0.42, cw - 10, alto * 0.42);
        gaveta.append(svg(cw - 10, alto * 0.42, poligono([[2, 2], [cw - 12, 2], [cw - 12, alto * 0.42 - 2], [2, alto * 0.42 - 2]], 75, '#B79BE0', 2.6) + oval((cw - 10) / 2, alto * 0.21, 5, 3, 76, '#0A070C', 2)));
        cajon = caja('m-balanza-cajon', W - cw - 2, mesaY - alto + 2, cw, alto,
          svg(cw, alto, poligono([[2, 8], [cw - 2, 8], [cw - 2, alto - 2], [2, alto - 2]], 74, '#40264F', 3) + oval(cw / 2, 8, 7, 6, 77, '#D9C9EC', 2.6)), gaveta);
        cajon.gaveta = gaveta;
        escaparate.append(cajon);
      }
      const tb = Math.round(Math.min(tam * 1.25, mesaY));
      bolsa = caja('m-balanza-bolsa', x - tb / 2, mesaY - tb + 8, tb, tb, EP.ui.dibujo('bolsa', { tam: tb }));
      escaparate.append(cosa, etiqueta, bolsa);
      anim.pose(bolsa, { op: 0, esc: 0.6 });
      tienda.append(escaparate);
      if (entrando) {
        anim.pose(escaparate, { x: 60, op: 0 });
        anim.a(escaparate, { x: 0, op: 1 }, { ms: 500, espera: 260 });
      }
    }
    ponTienda(paso, false);

    let fichas = [];
    function ponBandeja(entrando) {
      const billetes = piezas.map((v, i) => i).filter((i) => piezas[i] >= 5);
      const monedas = piezas.map((v, i) => i).filter((i) => piezas[i] < 5);
      const alto = ctx.altoBandeja, sobra = Math.max(2, (alto - nh - 48 - 6) / 2);
      const donde = [];
      const fila = (lista, w, y, h) => {
        const hueco = Math.min(14, (Wb - w * lista.length) / (lista.length + 1));
        let x = (Wb - w * lista.length - hueco * (lista.length - 1)) / 2;
        lista.forEach((i) => { donde[i] = [x, y, w, h]; x += w + hueco; });
      };
      fila(billetes, nw, sobra, nh);
      fila(monedas, 48, sobra + nh + 6, 48);
      fichas = piezas.map((v, i) => {
        const boton = dineroPieza(v, nw, nh, mw, mh);
        const r = ranura(...donde[i]);
        r.hueco.append(boton);
        ctx.bandeja.append(r.sobre);
        const f = { boton, sobre: r.sobre, casa: r.hueco };
        f.gestos = EP.gestos.arrastrable(boton, {
          destinos: () => (mem.puestas.includes(i) ? [f.casa] : [mesa]),
          alcance: 34,
          alCoger: () => { eleva(ctx, f.sobre, 1500); ctx.toca(); },
          al: (destino, punto) => {
            if (acabado || juzgando) return false;
            if (!mem.puestas.includes(i)) { if (destino !== mesa) return false; poner(i); return true; }
            if (destino !== f.casa && !enBandeja(ctx, punto)) return false;
            quitar(i);
            return true;
          }
        });
        if (entrando) {
          anim.pose(r.sobre, { y: 40, op: 0 });
          anim.a(r.sobre, { y: 0, op: 1 }, { ms: 450, espera: 420 + i * 50 });
        }
        return f;
      });
    }
    ponBandeja(false);

    const libre = () => huecos.find((s) => !s.firstChild) || huecos[7];
    function poner(i) {
      const f = fichas[i];
      eleva(ctx, f.sobre);
      mem.puestas.push(i);
      mem.anota();
      anim.mudar(f.boton, libre(), { ms: 420, alto: 30 }).then(() => {
        if (fichas[i] !== f || !mem.puestas.includes(i)) return;
        suena('moneda');
        anim.fotogramas(f.boton, [{ escX: 1.1, escY: 0.88, en: 0.35 }, { escX: 1, escY: 1, en: 1 }], { ms: 300 });
      });
      escribe();
    }
    function quitar(i) {
      const f = fichas[i];
      eleva(ctx, f.sobre);
      mem.puestas.splice(mem.puestas.indexOf(i), 1);
      mem.anota();
      anim.mudar(f.boton, f.casa, { ms: 500, alto: 44 });
      escribe();
    }
    mem.puestas.forEach((i) => libre().append(fichas[i].boton));
    escribe();

    const listo = ctx.listo(pagar, EP.datos.avisos.balanza.pagar);

    function pagar() {
      if (acabado || juzgando) return;
      juzgando = true;
      const total = suma(mem.puestas.map((i) => piezas[i]));
      if (total !== meta) {
        anim.fotogramas(etiqueta, [{ giro: -14, en: 0.2 }, { giro: 11, en: 0.45 }, { giro: -6, en: 0.7 }, { giro: 0, en: 1 }], { ms: 560 });
        ctx.fallo(total > meta ? 'mucho' : 'poco', { origen: etiqueta }).then(() => { juzgando = false; });
        return;
      }
      acabado = true;
      suena('campanita');
      if (cajon) {
        anim.a(cajon.gaveta, { y: cajon.gaveta.offsetHeight * 0.55, esc: 1.08 }, { ms: 360, curva: 'gelatina' });
        anim.fotogramas(cajon, [{ giro: -4, en: 0.2 }, { giro: 3, en: 0.45 }, { giro: 0, en: 1 }], { ms: 420 });
        EP.ui.estrellas(cajon, { n: 6, color: 'violeta' });
      }
      // la cosa salta dentro de la bolsa
      anim.a(bolsa, { op: 1, esc: 1 }, { ms: 380, curva: 'gelatina' });
      anim.volar(cosa, { y: cosa.offsetHeight * 0.18, esc: 0.42 }, { ms: 560, alto: Math.min(90, mesaY * 0.7), curva: 'vaiven', espera: 140 }).then(() => {
        anim.a(cosa, { op: 0 }, { ms: 120 });
        suena('soltar');
        anim.fotogramas(bolsa, [{ escX: 1.16, escY: 0.86, en: 0.3 }, { escX: 0.95, escY: 1.06, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 });
      });
      anim.espera(1200).then(() => ctx.acierto({ origen: bolsa }));
    }

    const tocar = (i) => ({ tipo: 'tocar', en: fichas[i].boton });
    const llevar = (i) => ({ tipo: 'arrastrar', de: fichas[i].boton, a: mesa });
    const bien = () => suma(mem.puestas.map((i) => piezas[i])) === meta;
    return {
      jugadas() {
        if (acabado) return [];
        return camino2(piezas, mem.puestas, meta, tocar, llevar).concat({ tipo: 'tocar', en: listo.el });
      },
      jugadaMala() {
        if (acabado) return null;
        const g = bien() ? [tocar(mem.puestas[mem.puestas.length - 1])] : [];
        return g.concat({ tipo: 'tocar', en: listo.el });
      },
      demo: () => llevar(piezas.lastIndexOf(Math.min(...piezas))),
      siguiente(nuevo) {
        if (nuevo.modo !== 'dinero') return false;
        const viejas = fichas, antiguo = escaparate;
        viejas.forEach((f, i) => {
          f.gestos.quitar();
          f.sobre.style.pointerEvents = 'none';
          f.sobre.removeAttribute('data-entra');
          if (mem.puestas.includes(i)) anim.a(f.boton, { y: -30, op: 0 }, { ms: 300, curva: 'salida', espera: i * 30 });
          anim.a(f.sobre, { op: 0 }, { ms: 260, curva: 'salida', espera: 200 }).then(() => { f.boton.remove(); f.sobre.remove(); });
        });
        // los huecos de la mesa quedan libres desde ya
        huecos.forEach((h) => { while (h.firstChild) { const b = h.firstChild; mesa.append(b); b.style.cssText += `;position:absolute;left:${h.style.left};top:${h.style.top}`; } });
        anim.a(antiguo, { x: -70, op: 0 }, { ms: 300, curva: 'salida' }).then(() => antiguo.remove());
        meta = nuevo.meta; piezas = nuevo.piezas;
        mem.nuevo();
        acabado = false; juzgando = false;
        escribe();
        ponTienda(nuevo, true);
        ponBandeja(true);
        return true;
      }
    };
  }

  // ================================================================ hielo
  const cubito = (x, y, l, s, relleno) => {
    const g = ((s * 7919) % 9 - 4) / 4 * l * 0.16;
    return poligono([[x + 3, y + g + 2], [x + l - 2 + g, y], [x + l, y + l - 3 - g], [x + 2 - g, y + l]], s, relleno, 2.4) +
      `<path d="M${x + l * 0.22} ${y + l * 0.55}L${x + l * 0.24} ${y + l * 0.27}L${x + l * 0.52} ${y + l * 0.22}" fill="none" stroke="${relleno === '#FBFAFC' ? '#B79BE0' : '#FBFAFC'}" stroke-width="2.4" stroke-linecap="round"/>`;
  };

  function bolsaHielo(v, w, h, vacia) {
    const cuello = h * 0.2;
    let s = '';
    if (vacia) {
      s = poligono([[w * 0.12, h * 0.56], [w * 0.88, h * 0.54], [w - 3, h - 3], [3, h - 4]], v + 2, '#FBFAFC', 2.4, 'stroke-dasharray="5 4"') +
        linea([w * 0.3, h * 0.55], [w * 0.22, h * 0.42], v, 2.4) + linea([w * 0.7, h * 0.54], [w * 0.8, h * 0.43], v + 1, 2.4);
    } else {
      s = poligono([[w * 0.28, 3], [w * 0.5, cuello * 0.5], [w * 0.72, 3], [w * 0.62, cuello], [w * 0.9, h * 0.34], [w - 3, h - 8], [w * 0.8, h - 3], [w * 0.2, h - 3], [3, h - 8], [w * 0.1, h * 0.34], [w * 0.38, cuello]], v + 5, '#D9C9EC', 3) +
        cubito(w * 0.18, h * 0.3, 12, 4, '#FBFAFC') + cubito(w * 0.55, h * 0.27, 11, 6, '#B79BE0') + cubito(w * 0.62, h * 0.72, 11, 7, '#FBFAFC') + cubito(w * 0.14, h * 0.74, 10, 8, '#B79BE0') +
        linea([w * 0.34, cuello + 1], [w * 0.66, cuello + 1], 9, 4);
    }
    const g = svg(w, h, s);
    return g;
  }

  function montarHielo(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = Math.max(180, ctx.alto), Wb = ctx.medidas.ancho;
    const mem = memoria(ctx);
    let meta = paso.meta, ya = paso.ya, piezas = paso.piezas;
    let acabado = false, juzgando = false, vertiendo = 0, ultima = null, visto = 0;
    const total = () => ya + suma(mem.puestas.map((i) => piezas[i]));

    const bw = Math.min(164, Math.round(W * 0.46)), cx = W / 2;
    const altoCubo = Math.min(320, H - 30 - Math.max(34, Math.round(H * 0.16)));
    const yB = Math.round((H - 30 + altoCubo + Math.max(34, Math.round(H * 0.16))) / 2), yT = yB - altoCubo, hi = yB - 6 - yT - 6;
    const nivelY = (n) => yB - 6 - hi * Math.min(n, meta) / meta;

    const cuenta = el('p', { class: 'm-balanza-cuenta' });
    const bajo = caja('m-balanza-quieto', 0, yB + 5, W, 24, cuenta);
    bajo.setAttribute('data-entra', '');
    const boca = caja('m-balanza-boca', cx - bw / 2, Math.max(0, yT - 40), bw, 56);
    let cubo, hielo, sobreCubo;

    function ponCubo(entrando) {
      sobreCubo = el('div', { class: 'm-balanza-quieto', 'data-entra': true });
      cubo = el('div', { class: 'm-balanza-quieto' });
      const x0 = cx - bw / 2, x1 = cx + bw / 2, a = bw * 0.1;
      const forma = [[x0, yT], [x1, yT], [x1 - a, yB], [x0 + a, yB]];
      cubo.append(svg(W, H, poligono(forma, 81, '#FBFAFC', 3.4), 'm-balanza-fija'));
      const dentro = caja('m-balanza-dentro', x0, yT + 3, bw, yB - yT - 7);
      dentro.style.clipPath = `polygon(3px 0, ${bw - 3}px 0, ${bw - a - 2}px 100%, ${a + 2}px 100%)`;
      hielo = caja('m-balanza-hielo', 0, 0, bw, yB - yT);
      let s = `<rect x="0" y="10" width="${bw}" height="${yB - yT}" fill="#D9C9EC"/>`;
      const az = EP.azar(meta * 31 + ya);
      // cubitos amontonados, fila sobre fila; la de arriba asoma
      const tonos = ['#FBFAFC', '#EFE7F7', '#D9C9EC', '#FBFAFC', '#B79BE0'];
      for (let fila = Math.ceil((yB - yT) / 21); fila >= 0; fila--) {
        for (let x = (fila % 2) * -13 - 2; x < bw; x += 26) s += cubito(x + az.entero(-2, 3), fila * 21 + az.entero(0, 5), 25, fila * 13 + x + 40, az.uno(tonos));
      }
      hielo.append(svg(bw, yB - yT, s));
      dentro.append(hielo);
      cubo.append(dentro);
      cubo.append(svg(W, H,
        poligono(forma, 81, 'none', 3.4) + oval(cx, yT, bw / 2 + 3, 5, 82, 'none', 3) +
        `<path d="M${x0 + 12} ${yT + 16}L${x0 + 12 + a * 0.6} ${yB - 24}" stroke="#8E68CF" stroke-width="3.4" stroke-linecap="round" fill="none"/>` +
        linea([x0 - 4, nivelY(ya)], [x1 - a * (nivelY(ya) - yT) / (yB - yT) - 2, nivelY(ya)], 83, 2.4, 'stroke-dasharray="6 6"') +
        linea([x0 - 14, yT], [x0 - 2, yT], 84, 3), 'm-balanza-fija'));
      cubo.append(el('span', { class: 'm-balanza-raya', text: meta, style: { left: x0 - 58, top: yT - 13 } }),
        el('span', { class: 'm-balanza-raya', text: ya, style: { left: x0 - 50, top: nivelY(ya) - 13 } }));
      sobreCubo.append(cubo);
      ctx.zona.prepend(sobreCubo);
      visto = total();
      anim.pose(hielo, { y: nivelY(visto) - yT - 12 });
      if (entrando) {
        anim.pose(cubo, { x: W * 0.7, op: 0 });
        anim.a(cubo, { x: 0, op: 1 }, { ms: 560, espera: 220 });
      }
    }
    ctx.zona.append(boca, bajo);
    ponCubo(false);

    const escribe = () => { cuenta.textContent = [ya].concat(mem.puestas.map((i) => piezas[i])).join(' + '); };
    const sube = (n, ms = 520) => { visto = n; return anim.a(hielo, { y: nivelY(n) - yT - 12 }, { ms, curva: 'gelatina' }); };

    function cubitos(n, desde, hasta, { alto = 20, espera = 0, fin } = {}) {
      return Promise.all(Array.from({ length: n }, (_, k) => {
        const [x1, y1] = hasta(k);
        const c = caja('m-balanza-cubito', desde[0] - 8, desde[1] - 8, 16, 16, svg(16, 16, cubito(1, 1, 14, k + 3, k % 2 ? '#B79BE0' : '#FBFAFC')));
        ctx.zona.append(c);
        anim.pose(c, { op: 0 });
        return anim.espera(espera + k * 40).then(() => {
          anim.pose(c, { op: 1 });
          return anim.volar(c, { x: x1 - desde[0], y: y1 - desde[1], giro: (k % 2 ? 1 : -1) * 140 }, { ms: 380, alto, curva: 'salida' });
        }).then(() => { if (fin) return anim.a(c, { op: 0 }, { ms: 140 }).then(() => c.remove()); c.remove(); return undefined; });
      }));
    }

    let fichas = [];
    function llena(f, v, si) {
      f.boton.classList.toggle('m-balanza-vacia', !si);
      f.arte.replaceChildren(bolsaHielo(v, f.w, 70, !si), el('span', { class: 'm-balanza-num', text: v }));
    }
    function ponBandeja(entrando) {
      const w = Math.min(56, Math.floor((Wb - 10) / piezas.length) - 2);
      const hueco = Math.min(14, (Wb - w * piezas.length) / (piezas.length + 1));
      let x = (Wb - w * piezas.length - hueco * (piezas.length - 1)) / 2;
      fichas = piezas.map((v, i) => {
        const arte = el('span', { class: 'm-balanza-arte' });
        const boton = el('button', { type: 'button', class: 'm-balanza-bolsahielo', 'aria-label': String(v), style: { width: w, height: 70 } }, arte);
        const r = ranura(x, (ctx.altoBandeja - 70) / 2 + 3, w, 70);
        x += w + hueco;
        r.hueco.append(boton);
        ctx.bandeja.append(r.sobre);
        const f = { boton, arte, w, sobre: r.sobre, casa: r.hueco };
        llena(f, v, !mem.puestas.includes(i));
        f.gestos = EP.gestos.arrastrable(boton, {
          destinos: () => (mem.puestas.includes(i) ? [f.casa] : [boca]),
          alcance: 50,
          alCoger: () => { eleva(ctx, f.sobre, 1800); ctx.toca(); },
          al: (destino) => {
            if (acabado || juzgando) return false;
            if (!mem.puestas.includes(i)) { if (destino !== boca) return false; verter(i); return true; }
            if (destino !== f.casa) return false;
            recoger(i);
            return true;
          }
        });
        if (entrando) {
          anim.pose(r.sobre, { y: 40, op: 0 });
          anim.a(r.sobre, { y: 0, op: 1 }, { ms: 450, espera: 420 + i * 50 });
        }
        return f;
      });
    }
    ponBandeja(false);
    escribe();

    function verter(i) {
      const f = fichas[i], v = piezas[i];
      mem.puestas.push(i);
      mem.anota();
      ultima = f.boton;
      eleva(ctx, f.sobre, 1200);
      vertiendo++;
      const meta0 = meta;
      // la bolsa va a la boca, se vuelca y vuelve vacia
      const p = EP.anim.leer(f.boton), [bx, by] = ctx.punto(boca), [px, py] = ctx.punto(f.boton);
      const x = p.x + bx - px - f.w * 0.45, y = p.y + by - py - 10;
      anim.fotogramas(f.boton, [{ x, y, giro: 70, en: 0.24 }, { x: x + 3, y: y - 4, giro: 122, en: 0.42 }, { x: x - 2, y, giro: 112, en: 0.56 }, { x: 0, y: 0, giro: 0, en: 1 }], { ms: 1000 });
      anim.espera(240).then(() => {
        if (meta !== meta0 || !mem.puestas.includes(i)) { vertiendo--; return; }
        suena('gota');
        const n = Math.min(10, v + 1);
        cubitos(n, [cx - 4, Math.max(8, yT - 26)], (k) => [cx + ((k * 37) % (bw * 0.6)) - bw * 0.3, Math.min(yB - 14, nivelY(total()) + 6)], { alto: 6 }).then(() => {
          vertiendo--;
          if (meta !== meta0) return;
          escribe();
          sube(total()).then(juzga);
        });
      });
      anim.espera(430).then(() => { if (mem.puestas.includes(i) && fichas[i] === f) llena(f, v, false); });
    }
    function recoger(i) {
      const f = fichas[i], v = piezas[i];
      mem.puestas.splice(mem.puestas.indexOf(i), 1);
      mem.anota();
      eleva(ctx, f.sobre, 900);
      escribe();
      const [px, py] = ctx.punto(f.casa);
      suena('soltar');
      cubitos(Math.min(8, v + 1), [cx, nivelY(visto)], () => [px, py], { alto: 70, fin: true });
      sube(total()).then(() => { if (total() === meta) juzga(); });
      anim.espera(360).then(() => {
        if (mem.puestas.includes(i) || fichas[i] !== f) return;
        llena(f, v, true);
        anim.fotogramas(f.boton, [{ escX: 1.14, escY: 0.86, en: 0.3 }, { escX: 0.96, escY: 1.05, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 380 });
      });
    }

    function juzga() {
      if (vertiendo || acabado || juzgando) return;
      const n = total();
      if (n === meta) {
        acabado = true;
        suena('brillo');
        const z = EP.capas.mano.getBoundingClientRect(), r = boca.getBoundingClientRect();
        for (let k = 0; k < 3; k++) anim.espera(k * 170).then(() => EP.ui.estrellas([r.left - z.left + bw * (0.2 + 0.3 * k), r.top - z.top + 60 + k * 34], { n: 5, color: 'violeta' }));
        anim.fotogramas(cubo, [{ escY: 0.97, y: 6, en: 0.2 }, { escY: 1.02, y: -5, en: 0.5 }, { escY: 1, y: 0, en: 1 }], { ms: 560 });
        anim.espera(800).then(() => ctx.acierto({ origen: ultima }));
      } else if (n > meta) {
        juzgando = true;
        suena('soltar');
        cubitos(8, [cx, yT - 2], (k) => [cx + (k % 2 ? 1 : -1) * (bw / 2 + 14 + (k % 3) * 9), yB - 8 - (k % 4) * 5], { alto: 46, fin: true });
        anim.fotogramas(cubo, [{ giro: -2.4, en: 0.2 }, { giro: 2, en: 0.45 }, { giro: -1, en: 0.7 }, { giro: 0, en: 1 }], { ms: 500 });
        anim.espera(380).then(() => ctx.fallo('derrama', { origen: ultima })).then(() => { juzgando = false; });
      }
    }
    // al volver a montar con la meta ya alcanzada o pasada
    if (mem.puestas.length && total() === meta) anim.espera(500).then(juzga);

    const tocar = (i) => ({ tipo: 'tocar', en: fichas[i].boton });
    const llevar = (i) => ({ tipo: 'arrastrar', de: fichas[i].boton, a: boca });
    return {
      jugadas: () => (acabado ? [] : camino2(piezas, mem.puestas, meta - ya, tocar, llevar)),
      jugadaMala() {
        if (acabado) return null;
        const g = hastaPasarse(piezas, mem.puestas, meta - ya);
        return g && g.length ? g.map(llevar) : null;
      },
      demo: () => llevar(piezas.lastIndexOf(Math.min(...piezas))),
      siguiente(nuevo) {
        if (nuevo.modo !== 'hielo') return false;
        const viejas = fichas, antiguo = sobreCubo, viejo = cubo;
        viejas.forEach((f) => {
          f.gestos.quitar();
          f.sobre.style.pointerEvents = 'none';
          f.sobre.removeAttribute('data-entra');
          anim.a(f.sobre, { y: 50, op: 0 }, { ms: 260, curva: 'salida' }).then(() => f.sobre.remove());
        });
        antiguo.removeAttribute('data-entra');
        anim.a(viejo, { x: -W * 0.8, op: 0 }, { ms: 380, curva: 'salida' }).then(() => antiguo.remove());
        meta = nuevo.meta; ya = nuevo.ya; piezas = nuevo.piezas;
        mem.nuevo();
        acabado = false; juzgando = false; ultima = null;
        ponCubo(true);
        ponBandeja(true);
        escribe();
        return true;
      }
    };
  }

  const MONTA = { pesas: montarPesas, dinero: montarDinero, hielo: montarHielo };

  EP.mecanica('balanza', {
    asignatura: 'mates',
    fondo: () => 'papel',
    bandeja: (paso, medidas) => (paso.modo === 'dinero' ? (medidas.corta ? 116 : 128) : paso.modo === 'hielo' ? 96 : 96),
    validar(paso) {
      const malo = [];
      if (!MONTA[paso.modo]) return ['modo desconocido'];
      if (!Array.isArray(paso.piezas) || paso.piezas.length > 8) return ['piezas: de 1 a 8'];
      const valen = paso.modo === 'pesas' ? [1, 2, 5, 10, 20] : paso.modo === 'dinero' ? [1, 2, 5, 10, 20] : [1, 2, 5, 10];
      if (paso.piezas.some((v) => !valen.includes(v))) malo.push('pieza de valor desconocido');
      let falta = paso.meta;
      if (paso.modo === 'pesas' && suma(paso.sacos) !== paso.meta) malo.push('los sacos no suman la meta');
      if (paso.modo === 'pesas' && suma(paso.piezas) <= paso.meta) malo.push('no hay pesas para pasarse');
      if (paso.modo === 'hielo') {
        falta = paso.meta - paso.ya;
        if (!(paso.ya > 0 && falta > 0)) malo.push('ya debe ser menor que meta');
      }
      if (!reparto(paso.piezas, [], falta)) malo.push('las piezas no llegan justo a la meta');
      return malo;
    },
    montar: (ctx, paso) => MONTA[paso.modo](ctx, paso)
  });
})();
