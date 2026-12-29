// coser: palabras de tela que se ordenan en una cinta y una aguja que las cose; y los signos de una frase.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const SIGNOS = { '¿?': ['¿', '?'], '¡!': ['¡', '!'], '.': ['', '.'] };

  const sonar = (n, tono) => { if (EP.sonido) EP.sonido.toca(n, tono ? { tono } : undefined); };
  const tocar = (e) => ({ tipo: 'tocar', en: e });
  const ordenes = (paso) => [paso.palabras].concat(paso.tambien || []);
  // cuantas palabras van bien desde el principio, segun el orden que mas se le parece
  function prefijo(lista, paso) {
    let mejor = 0, orden = paso.palabras;
    for (const o of ordenes(paso)) {
      let k = 0;
      while (k < lista.length && lista[k] === o[k]) k++;
      if (k > mejor) { mejor = k; orden = o; }
    }
    return { k: mejor, orden };
  }

  // ---------------------------------------------------------------- la cinta
  function cinta(ancho, alto, semilla) {
    const s = EP.trazo.linea, q = EP.trazo.seg;
    const borde = q([2, 4], [ancho - 2, 3], 24).concat([[ancho - 14, alto / 2]], q([ancho - 2, alto - 3], [2, alto - 4], 24), [[14, alto / 2]]);
    const punto = (y, k) => `<path d="${s(q([18, y], [ancho - 18, y], 30), semilla + k, 1.4)}" fill="none" stroke="#8F7C99" stroke-width="1.8" stroke-dasharray="6 6" stroke-linecap="round"/>`;
    return `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" aria-hidden="true"><path d="${s(borde, semilla, 2)}Z" fill="#EFE7F7" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/>${punto(10, 1)}${punto(alto - 9, 2)}</svg>`;
  }

  // la aguja enhebrada: la punta esta en (46, 10)
  const AGUJA = '<svg width="50" height="30" viewBox="0 0 50 30" aria-hidden="true"><path d="M8 10C-2 12 0 26 12 24S26 18 30 27" fill="none" stroke="#8E68CF" stroke-width="2.8" stroke-linecap="round"/><path d="M48 10L10 5C4 4.6 2 7.4 2 10S4 15.4 10 15Z" fill="#FBFAFC" stroke="#0A070C" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 10H14" stroke="#0A070C" stroke-width="3" stroke-linecap="round"/></svg>';
  const punteada = (ancho, semilla) => `<svg width="${ancho + 8}" height="10" viewBox="0 0 ${ancho + 8} 10" aria-hidden="true"><path d="${EP.trazo.linea(EP.trazo.seg([1, 5], [ancho + 7, 5], Math.ceil(ancho / 5)), semilla, 1.6)}" fill="none" stroke="#40264F" stroke-width="3.4" stroke-dasharray="8 5" stroke-linecap="round"/></svg>`;
  const NUDO = '<svg width="28" height="28" viewBox="-14 -14 28 28" aria-hidden="true"><path d="M-2 0C-12 -12 -14 4 -3 3C-9 12 -2 13 0 3C3 13 10 11 4 2C14 3 12 -11 2 -3" fill="none" stroke="#40264F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle r="4" fill="#40264F" stroke="#0A070C" stroke-width="2"/></svg>';

  // ---------------------------------------------------------------- ordenar
  // reparte anchos en filas, de izquierda a derecha
  function filas(anchos, max, sep) {
    const r = [[]];
    let x = 0;
    anchos.forEach((w, i) => {
      if (x && x + sep + w > max) { r.push([]); x = 0; }
      x += (x ? sep : 0) + w;
      r[r.length - 1].push(i);
    });
    return r;
  }
  // las filas que pueden hacer falta en el peor de los ordenes (por conjuntos puestos y ancho de la ultima fila)
  function peorCaso(anchos, max, sep) {
    const vistos = new Map(), todas = (1 << anchos.length) - 1;
    const desde = (puestas, x) => {
      const clave = puestas * 1024 + x;
      if (puestas === todas) return 0;
      let peor = vistos.get(clave);
      if (peor !== undefined) return peor;
      peor = 0;
      anchos.forEach((w, i) => {
        if (puestas & (1 << i)) return;
        const salta = x && x + sep + w > max;
        peor = Math.max(peor, (salta ? 1 : 0) + desde(puestas | (1 << i), salta || !x ? w : x + sep + w));
      });
      vistos.set(clave, peor);
      return peor;
    };
    return 1 + desde(0, 0);
  }

  function montarOrden(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, n = paso.palabras.length;
    const SEP = 4, DENTRO = W - 30;

    // ---- etiquetas de tela
    const regla = el('span', { class: 'm-coser-regla' });
    ctx.zona.append(regla);
    const anchos = paso.palabras.map((t) => { regla.textContent = t; return Math.max(46, Math.ceil(regla.offsetWidth) + 20); });
    regla.remove();

    // orden de la cesta: nunca el bueno por casualidad
    let cesta = ctx.azar.baraja(paso.palabras.map((_, i) => i));
    while (ordenes(paso).some((o) => cesta.every((id, k) => paso.palabras[id] === o[k]))) cesta = cesta.slice(1).concat(cesta[0]);
    const filasCesta = filas(cesta.map((id) => anchos[id]), W, 10);

    const nCinta = peorCaso(anchos, DENTRO, SEP);
    let paso1 = 60, paso2 = 58;
    if (nCinta * paso1 + filasCesta.length * paso2 + 24 > H) { paso1 = 54; paso2 = 52; }
    const altoCinta = paso1 + 2;
    // abajo se deja, si cabe, el sitio de la frase de como se juega
    const libre = Math.max(0, H - nCinta * paso1 - filasCesta.length * paso2);
    const util = Math.max(0, libre - 52);
    const y0 = Math.min(64, util * 0.3);
    const yCesta = y0 + nCinta * paso1 + Math.max(Math.min(8, libre), Math.min(72, util * 0.45));

    const sitios = [];     // sitio de cada palabra en la cesta
    filasCesta.forEach((fila, f) => {
      const total = fila.reduce((s, k) => s + anchos[cesta[k]] + 10, -10);
      let x = (W - total) / 2;
      for (const k of fila) {
        const id = cesta[k];
        sitios[id] = { x, y: yCesta + f * paso2 };
        x += anchos[id] + 10;
      }
    });

    for (let f = 0; f < nCinta; f++) {
      ctx.zona.append(el('div', { class: 'm-coser-cinta', 'data-entra': true, style: { top: y0 + f * paso1 - 1 }, html: cinta(W, altoCinta, 5 + f * 3) }));
    }
    const lienzo = el('div', { class: 'm-coser-cinta-sitio', style: { top: y0, width: W, height: nCinta * paso1 } });
    ctx.zona.append(lienzo);
    const huecos = el('div', { class: 'm-coser-huecos' },
      sitios.map((s, i) => el('div', { class: 'm-coser-hueco', style: { left: s.x, top: s.y, width: anchos[i] } })));
    ctx.zona.append(el('div', { class: 'm-coser-huecos', 'data-entra': true }, huecos));

    // ---- estado
    const guardado = ctx.memoria.coser;
    const vale = guardado && guardado.orden === ctx.orden;
    const lista = vale ? guardado.lista.slice() : [];
    let cosidas = vale ? guardado.cosidas : 0, juzgando = false, acabado = false;
    const anota = () => { ctx.memoria.coser = { orden: ctx.orden, lista: lista.slice(), cosidas }; };
    const palabra = (id) => paso.palabras[id];

    // sitio de cada palabra de una lista puesta en la cinta
    function enCinta(l) {
      const r = [];
      filas(l.map((id) => anchos[id]), DENTRO, SEP).forEach((fila, f) => {
        let x = 17;
        for (const k of fila) {
          r[k] = { x, y: y0 + f * paso1 + (paso1 - 48) / 2, f };
          x += anchos[l[k]] + SEP;
        }
      });
      return r;
    }

    const piezas = paso.palabras.map((t, id) => {
      const w = anchos[id];
      const tela = EP.ui.parche({ ancho: w, alto: 48, relleno: 'lila', semilla: 41 + id * 5, costura: null, contenido: t });
      const et = el('div', { class: 'm-coser-etiqueta', style: { width: w } }, tela);
      const sobre = el('div', { class: 'm-coser-entra', 'data-entra': true }, et);
      ctx.zona.append(sobre);
      // la marca: donde va a quedar si se toca
      const marca = el('div', { class: 'm-coser-marca', style: { width: w } });
      ctx.zona.append(marca);
      return { id, w, t, tela, et, sobre, marca, gesto: null };
    });

    function coloca(animada, fuera, ms = 420) {
      const r = enCinta(lista);
      piezas.forEach((p) => {
        if (p === fuera) return;
        const k = lista.indexOf(p.id), s = k < 0 ? sitios[p.id] : r[k];
        p.cinta = k >= 0;
        if (animada) anim.a(p.et, { x: s.x, y: s.y, giro: 0, esc: 1 }, { ms, curva: 'gelatina' });
        else anim.pose(p.et, { x: s.x, y: s.y });
      });
    }
    const puntadas = [];
    function puntada(k, s, w) {
      const d = el('div', { class: 'm-coser-puntada', style: { left: s.x - 4, top: s.y + 39, width: w + 8 }, html: punteada(w, 60 + k) });
      ctx.zona.append(d);
      puntadas[k] = d;
      return d;
    }

    coloca(false);
    if (cosidas) { const r = enCinta(lista); for (let k = 0; k < cosidas; k++) puntada(k, r[k], anchos[lista[k]]); }

    const listo = ctx.listo(comprobar);
    listo.activo(lista.length === n);
    // con la cinta llena, los huecos vacios de abajo se borran
    let llena = false;
    const huecosSegun = () => {
      if ((lista.length === n) === llena) return;
      llena = !llena;
      anim.a(huecos, { op: llena ? 0 : 1 }, { ms: 300 });
    };
    huecosSegun();
    const revisa = () => { listo.activo(lista.length === n && !juzgando); huecosSegun(); anota(); };

    // ---- gestos
    piezas.forEach((p) => {
      let x0 = 0, yy0 = 0, movido = false, antes = null, puesto = -1;
      p.et.addEventListener('pointerdown', (ev) => {
        x0 = ev.clientX; yy0 = ev.clientY; movido = false;
        const mueve = (e) => { if (Math.hypot(e.clientX - x0, e.clientY - yy0) > 8) movido = true; };
        const fin = () => { window.removeEventListener('pointermove', mueve, true); window.removeEventListener('pointerup', fin, true); window.removeEventListener('pointercancel', fin, true); };
        window.addEventListener('pointermove', mueve, true);
        window.addEventListener('pointerup', fin, true);
        window.addEventListener('pointercancel', fin, true);
      });
      // donde caeria en la cinta si se suelta en (x, y) de la zona
      function indice(x, y, resto) {
        const r = enCinta(resto), fila = Math.max(0, Math.floor((y - y0) / paso1));
        let k = resto.findIndex((id, i) => r[i].f > fila || (r[i].f === fila && r[i].x + anchos[id] / 2 > x));
        if (k < 0) k = resto.length;
        return Math.max(cosidas, k);
      }
      p.gesto = EP.gestos.arrastrable(p.et, {
        alcance: 16,
        destinos() {
          if (juzgando || acabado) return [];
          if (movido) return [lienzo, p.marca];
          // toque: de la cesta al final de la cinta, o de la cinta a su sitio
          let s = sitios[p.id];
          if (!lista.includes(p.id)) { const r = enCinta(lista.concat(p.id)); s = r[r.length - 1]; }
          Object.assign(p.marca.style, { left: s.x + 'px', top: s.y + 'px' });
          return [p.marca];
        },
        alCoger() {
          antes = lista.slice();
          puesto = -1;
          p.sobre.style.zIndex = '20';
          if (!movido) {
            // toque: se apunta ya, para que un segundo toque rapido cuente con ella
            const k = lista.indexOf(p.id);
            if (k < 0) lista.push(p.id); else lista.splice(k, 1);
            coloca(true, p);
            revisa();
          }
        },
        alMover({ x, y, destino }) {
          if (!movido) return;
          const [zx, zy] = ctx.punto([x, y]);
          const resto = antes.filter((id) => id !== p.id);
          const k = destino === lienzo || (zy > y0 - 20 && zy < y0 + nCinta * paso1 + 6) ? indice(zx, zy, resto) : -1;
          if (k === puesto) return;
          puesto = k;
          const nueva = resto.slice();
          if (k >= 0) nueva.splice(k, 0, p.id); else if (antes.includes(p.id) && zy <= y0) nueva.splice(antes.indexOf(p.id), 0, p.id);
          lista.length = 0;
          lista.push(...nueva);
          coloca(true, p, 300);
        },
        al(destino) {
          if (!ctx.zona.isConnected) return true;
          p.sobre.style.zIndex = '';
          const enLaCinta = puesto >= 0;
          if (movido) {
            if (!destino && !enLaCinta) {
              // al vacio: todo como estaba
              lista.length = 0;
              lista.push(...antes);
              coloca(true, p);
              revisa();
              return false;
            }
            const k = lista.indexOf(p.id);
            if (destino === p.marca || !enLaCinta) { if (k >= 0) lista.splice(k, 1); }
          }
          ctx.toca();
          sonar('soltar');
          coloca(true);
          revisa();
          return true;
        },
        alSoltar() { p.sobre.style.zIndex = '20'; anim.espera(500).then(() => { p.sobre.style.zIndex = ''; }); }
      });
    });
    const bloquea = () => piezas.forEach((p) => p.gesto.activo(!juzgando && !acabado && !(lista.indexOf(p.id) >= 0 && lista.indexOf(p.id) < cosidas)));
    bloquea();

    // ---- listo: la aguja cose
    function comprobar() {
      if (juzgando || acabado || lista.length !== n) return;
      juzgando = true;
      listo.activo(false);
      bloquea();
      const { k } = prefijo(lista.map(palabra), paso);
      const r = enCinta(lista);
      const aguja = el('div', { class: 'm-coser-aguja', html: AGUJA });
      ctx.zona.append(aguja);
      // de "Listo" al acierto, menos de 1,5 s aunque sean siete palabras
      const cada = Math.min(180, Math.floor(620 / Math.max(1, k - cosidas)));
      const punta = (x, y) => ({ x: x - 46, y: y - 10 });
      const inicio = r[Math.min(cosidas, n - 1)];
      anim.pose(aguja, { ...punta(inicio.x - 6, inicio.y + 30), op: 0 });
      let turno = anim.a(aguja, { ...punta(inicio.x, inicio.y + 44), op: 1 }, { ms: 140, curva: 'entrada' });
      for (let i = cosidas; i < k; i++) {
        turno = turno.then(() => {
          const s = r[i], w = anchos[lista[i]], y = s.y + 44;
          const d = puntada(i, s, w);
          anim.claves(d, [{ clipPath: 'inset(-6px 100% -6px 0)' }, { clipPath: 'inset(-6px 0% -6px 0)' }], { ms: cada, curva: 'linear' });
          sonar('puntada', 1 + i * 0.05);
          anim.fotogramas(piezas[lista[i]].tela, [{ y: 4, en: 0.5 }, { y: 0, en: 1 }], { ms: cada + 90 });
          const vaiven = [1, 2, 3, 4].map((j) => ({ ...punta(s.x + w * j / 4, y + (j % 2 ? -13 : 2)), giro: j % 2 ? -22 : 20, en: j / 4 }));
          return anim.fotogramas(aguja, vaiven, { ms: cada });
        });
      }
      turno.then(() => {
        cosidas = k;
        anota();
        if (k === n) termina(aguja, r); else suelta(aguja, r, k);
      });
    }

    function termina(aguja, r) {
      acabado = true;
      const fin = r[n - 1], x = Math.min(W - 12, fin.x + anchos[lista[n - 1]] + 6), y = fin.y + 44;
      const nudo = el('div', { class: 'm-coser-nudo', style: { left: x - 14, top: y - 14 }, html: NUDO });
      anim.a(aguja, { x: x - 30, y: y - 34, giro: -55, op: 0 }, { ms: 260, curva: 'salida' }).then(() => aguja.remove());
      ctx.zona.append(nudo);
      anim.pose(nudo, { esc: 0.1, giro: -120 });
      anim.a(nudo, { esc: 1, giro: 0 }, { ms: 420, curva: 'gelatina' });
      // la cinta ondea de izquierda a derecha
      const ola = (nodo, x2, f) => anim.fotogramas(nodo, [{ y: -9, en: 0.35 }, { y: 4, en: 0.7 }, { y: 0, en: 1 }], { ms: 420, espera: 80 + x2 * 0.7 + f * 60 });
      lista.forEach((id, i) => { ola(piezas[id].tela, r[i].x, r[i].f); ola(puntadas[i].firstChild, r[i].x, r[i].f); });
      anim.espera(300).then(() => ctx.acierto({ origen: nudo }));
    }

    function suelta(aguja, r, k) {
      const primera = piezas[lista[k]];
      anim.fotogramas(primera.tela, [{ x: -5, giro: -8, en: 0.2 }, { x: 5, giro: 8, en: 0.45 }, { x: -3, giro: -5, en: 0.7 }, { x: 0, giro: 0, en: 1 }], { ms: 420 });
      anim.a(aguja, { x: EP.anim.leer(aguja).x + 8, y: EP.anim.leer(aguja).y + 18, giro: 40, op: 0 }, { ms: 380, curva: 'salida', espera: 220 }).then(() => aguja.remove());
      anim.espera(420).then(() => {
        const caen = lista.splice(k);
        caen.forEach((id, i) => {
          const s = sitios[id];
          piezas[id].cinta = false;
          anim.volar(piezas[id].et, { x: s.x, y: s.y }, { ms: 560, alto: 26, curva: 'vaiven', espera: i * 55 });
          anim.fotogramas(piezas[id].tela, [{ giro: i % 2 ? 14 : -14, en: 0.45 }, { giro: 0, escY: 0.9, en: 0.85 }, { escY: 1, en: 1 }], { ms: 640, espera: i * 55 });
        });
        anota();
        anim.espera(520 + caen.length * 55).then(() => {
          ctx.fallo(k === 0 ? 'primera' : 'orden', { origen: primera.et }).then(() => {
            juzgando = false;
            bloquea();
            revisa();
          });
        });
      });
    }

    const alFinal = () => [lienzo.getBoundingClientRect().right - 3, lienzo.getBoundingClientRect().bottom - 3];
    const aLaCinta = (id) => {
      const j = EP.capas.etapa.getBoundingClientRect(), [x, y] = alFinal();
      return { tipo: 'arrastrar', de: piezas[id].et, a: [x - j.left, y - j.top] };
    };
    // los gestos que faltan para que la cinta diga `quiero`, dejando `quedan` del principio
    function completa(quiero, quedan) {
      const g = lista.slice(quedan).reverse().map((id) => tocar(piezas[id].et));
      const libres = paso.palabras.map((_, i) => i).filter((i) => !lista.slice(0, quedan).includes(i));
      for (let k = quedan; k < n; k++) {
        const i = libres.findIndex((id) => palabra(id) === quiero[k]);
        g.push(aLaCinta(libres.splice(i, 1)[0]));
      }
      g.push(tocar(listo.el));
      return g;
    }

    return {
      jugadas() {
        if (acabado || juzgando) return [];
        const { k, orden } = prefijo(lista.map(palabra), paso);
        return completa(orden, Math.max(k, cosidas));
      },
      jugadaMala() {
        if (acabado || juzgando) return null;
        const resto = paso.palabras.map((_, i) => i).filter((i) => !lista.includes(i));
        if (!resto.length) return prefijo(lista.map(palabra), paso).k < n ? [tocar(listo.el)] : null;
        // lo que falta, al reves; si saliera bien, girado una vez
        let cola = resto.slice().reverse();
        const bien = (c) => prefijo(lista.concat(c).map(palabra), paso).k === n;
        if (bien(cola)) cola = cola.slice(1).concat(cola[0]);
        return bien(cola) ? null : cola.map(aLaCinta).concat(tocar(listo.el));
      },
      demo() {
        const libres = cesta.filter((id) => !lista.includes(id));
        return libres.length ? aLaCinta(libres[libres.length - 1]) : tocar(listo.el);
      }
    };
  }

  // ---------------------------------------------------------------- signos
  function montarSignos(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto;
    let juzgando = false, acabado = false;

    const hueco = () => el('span', { class: 'm-coser-signo' });
    const a = hueco(), z = hueco();
    const palabras = paso.frase.split(' ').map((t) => el('span', { class: 'm-coser-palabra', text: t }));
    const frase = el('p', { class: 'm-coser-frase', style: { width: W - 30 } });
    palabras.forEach((p, i) => {
      const junta = el('span', { class: 'm-coser-junta' }, i === 0 ? a : null, p, i === palabras.length - 1 ? z : null);
      if (i) frase.append(' ');
      frase.append(junta);
    });
    const banda = el('div', { class: 'm-coser-banda', 'data-entra': true }, el('div', { class: 'm-coser-fondo' }), frase);
    ctx.zona.append(banda);
    const altoBanda = Math.max(96, frase.offsetHeight + 40);
    const yBanda = Math.max(4, Math.min(H * 0.22, H - altoBanda - 96));
    Object.assign(banda.style, { top: yBanda + 'px', height: altoBanda + 'px' });
    const fondo = banda.firstChild;
    fondo.innerHTML = cinta(W, altoBanda, 9);

    const anchoB = Math.min(104, (W - 24) / 3), yBotones = Math.min(H - 76, yBanda + altoBanda + Math.max(20, (H - yBanda - altoBanda) * 0.3));
    const botones = ['¿?', '¡!', '.'].map((s, i) => {
      const [x, y] = SIGNOS[s];
      const tela = EP.ui.parche({ ancho: anchoB, alto: 72, relleno: 'lila', semilla: 71 + i * 4, contenido: x ? x + '\u2009' + y : y });
      const b = el('button', { type: 'button', class: 'm-coser-boton', 'aria-label': s, style: { width: anchoB, height: 72 } }, tela);
      ctx.zona.append(el('div', { class: 'm-coser-sitio', 'data-entra': true, style: { left: i * (anchoB + 12) + (W - 3 * anchoB - 24) / 2, top: yBotones } }, b));
      EP.gestos.tocar(b, () => elige(s, b));
      return { s, b };
    });

    function elige(signo, boton) {
      if (juzgando || acabado) return;
      juzgando = true;
      ctx.toca();
      const [x0, y0] = ctx.punto(boton);
      const lista = SIGNOS[signo].map((t, i) => ({ t, h: i ? z : a })).filter((q) => q.t);
      const vuelan = lista.map((q, i) => {
        const [x, y] = ctx.punto(q.h);
        const s = el('div', { class: 'm-coser-vuela', style: { left: x - 14, top: y - 24 } }, el('span', { text: q.t }));
        ctx.zona.append(s);
        anim.pose(s, { x: x0 - x + (i ? 10 : -10) * (lista.length - 1), y: y0 - y, esc: 1.1 });
        return { s, x, y, fin: anim.volar(s, { x: 0, y: 0, esc: 1 }, { ms: 500, alto: 60 + i * 20, curva: 'vaiven', espera: i * 70 }) };
      });
      Promise.all(vuelan.map((v) => v.fin)).then(() => {
        sonar('puntada');
        const hilos = vuelan.map((v, i) => {
          const d = el('div', { class: 'm-coser-puntada', style: { left: v.x - 15, top: v.y + 19, width: 30 }, html: punteada(22, 80 + i) });
          ctx.zona.append(d);
          anim.claves(d, [{ clipPath: 'inset(-6px 100% -6px 0)' }, { clipPath: 'inset(-6px 0% -6px 0)' }], { ms: 220, curva: 'linear', espera: i * 80 });
          return d;
        });
        anim.espera(320).then(() => { if (signo === paso.signo) bien(vuelan, hilos); else mal(vuelan, hilos, boton); });
      });
    }

    // el signo se descose y se cae
    function mal(vuelan, hilos, boton) {
      hilos.forEach((d, i) => anim.a(d, { x: i ? 16 : -16, y: 34, giro: i ? 50 : -50, op: 0 }, { ms: 420, curva: 'salida', espera: i * 60 }).then(() => d.remove()));
      const caen = vuelan.map((v, i) => anim.fotogramas(v.s, [
        { y: -6, giro: i ? 14 : -14, en: 0.2 }, { y: -2, giro: i ? -12 : 12, en: 0.4 }, { y: H - v.y - 10, x: i ? 14 : -14, giro: i ? 110 : -110, op: 0, en: 1, curva: 'salida' }
      ], { ms: 700, espera: i * 80 }).then(() => v.s.remove()));
      Promise.all(caen).then(() => ctx.fallo(undefined, { origen: boton }).then(() => { juzgando = false; }));
    }

    // la frase se dice con su forma
    function bien(vuelan) {
      acabado = true;
      const n = palabras.length;
      const todo = palabras.map((p, i) => ({ nodo: p, k: i + 0.5 })).concat(vuelan.map((v) => ({ nodo: v.s.firstChild, k: v.x < W / 2 && vuelan.length > 1 ? 0 : n })));
      todo.sort((p, q) => p.k - q.k);
      todo.forEach(({ nodo, k }) => {
        const t = k / n;
        if (paso.signo === '¿?') anim.a(nodo, { y: -16 * t * t, giro: -9 * t }, { ms: 650, curva: 'gelatina', espera: k * 70 });
        else if (paso.signo === '¡!') anim.fotogramas(nodo, [{ escY: 0.8, en: 0.15 }, { y: -20, escY: 1.15, en: 0.42 }, { y: 0, escY: 0.85, en: 0.66 }, { y: -6, escY: 1.04, en: 0.82 }, { y: 0, escY: 1, en: 1 }], { ms: 720, espera: k * 40 });
        else anim.fotogramas(nodo, [{ y: -8, giro: k % 2 ? 4 : -4, en: 0.3 }, { y: 3, giro: 0, escY: 0.86, en: 0.68 }, { y: 0, escY: 1, en: 1 }], { ms: 650, espera: k * 80 });
      });
      anim.espera(950).then(() => ctx.acierto({ origen: banda }));
    }

    return {
      jugadas: () => (acabado || juzgando ? [] : [tocar(botones.find((q) => q.s === paso.signo).b)]),
      jugadaMala: () => (acabado || juzgando ? null : [tocar(botones.find((q) => q.s !== paso.signo).b)]),
      demo: () => tocar(botones[0].b)
    };
  }

  EP.mecanica('coser', {
    asignatura: 'castellano',
    fondo: () => 'papel',
    validar(paso) {
      const malo = [];
      if (paso.modo === 'orden') {
        const p = paso.palabras;
        if (!Array.isArray(p) || p.length < 3 || p.length > 7) return ['de 3 a 7 palabras'];
        const firma = (o) => JSON.stringify(o.slice().sort());
        for (const o of paso.tambien || []) if (firma(o) !== firma(p)) malo.push('tambien no usa las mismas palabras');
        if (new Set(p).size < 2) malo.push('palabras todas iguales');
      } else if (paso.modo === 'signos') {
        if (!SIGNOS[paso.signo]) malo.push('signo desconocido ' + paso.signo);
        if (!paso.frase || /[¿?¡!.]/.test(paso.frase)) malo.push('la frase va sin signos');
      } else malo.push('modo desconocido ' + paso.modo);
      return malo;
    },
    montar: (ctx, paso) => (paso.modo === 'signos' ? montarSignos(ctx, paso) : montarOrden(ctx, paso))
  });
})();
