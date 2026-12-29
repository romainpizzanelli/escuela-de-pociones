// La carcasa de una etapa (plan 5.3, 7.7, 7.8): viga, fondo, enunciado, barra, pistas, errores, aciertos y cambios de paso.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  let E = null;                       // la etapa abierta
  const T = () => EP.datos.textos.etapa;
  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };

  // ---------------------------------------------------------------- datos de un paso
  const entradaDe = (asignatura, id) => EP.datos[asignatura] && EP.datos[asignatura][id];
  const varianteDe = (entrada, k) => entrada.variantes[k % entrada.variantes.length];
  function pasoCompleto(i) {
    const p = E.pasos[i], v = E.var, e = E.entrada;
    return Object.assign({}, p, { pistas: p.pistas || v.pistas || e.pistas, dibujo: p.dibujo || v.dibujo || e.dibujo, nombre: p.nombre || v.nombre || e.nombre });
  }
  function lineasDe(receta, k) {
    return receta.orden.map((a) => {
      const e = entradaDe(a, receta.id);
      if (!e) return { dibujo: a, texto: '', en: a === 'ingles' };
      const v = varianteDe(e, k);
      return { dibujo: v.dibujo || e.dibujo, texto: v.linea, en: a === 'ingles' };
    });
  }
  const semillaDe = (texto) => {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h ^ (Number(EP.params.get('semilla')) || 0)) >>> 0;
  };

  // ---------------------------------------------------------------- abrir y cerrar
  function abrir({ receta, asignatura, variante = 0, paso = 0, indice = 0 }) {
    cerrar();
    const r = typeof receta === 'string' ? EP.datos.recetas.find((x) => x.id === receta) : receta;
    const entrada = entradaDe(asignatura, r.id);
    const mec = entrada && EP.mecanicas[entrada.mecanica];
    if (!mec) return Promise.reject(new Error('falta la mecanica de ' + asignatura + ':' + r.id));
    const v = varianteDe(entrada, variante);
    E = {
      receta: r, asignatura, variante, indice, entrada, mec, mecId: entrada.mecanica, var: v, pasos: v.pasos,
      i: Math.min(paso, v.pasos.length - 1), lineas: lineasDe(r, variante), memoria: {},
      g: EP.anim.grupo(), errores: 0, total: 0, taps: 0, dadas: 0, juzgando: false, hecha: false, ficha: 0,
      reloj: null, desde: 0, medida: null
    };
    const promesa = new Promise((ok) => { E.resolver = ok; });
    E.raiz = el('div', { class: 'ep-etapa' });
    EP.capas.etapa.append(E.raiz);
    document.addEventListener('pointerdown', alPulsar, true);
    window.addEventListener('resize', alRedimensionar);
    EP.viga.mostrar(E.lineas.map((l) => l.dibujo), indice);
    montarPaso(true);
    return promesa;
  }

  function cerrar() {
    if (!E) return;
    const e = E;
    E = null;
    e.g.cancelar();
    if (e.ctxAnim) e.ctxAnim.cancelar();
    if (e.reloj) e.reloj.cancelar();
    quitaAvisos(e, true);
    e.raiz.remove();
    EP.capas.etapa.style.zIndex = '';
    EP.gestos.liberar();
    if (EP.escena) EP.escena.pausa(document.hidden);
    document.removeEventListener('pointerdown', alPulsar, true);
    window.removeEventListener('resize', alRedimensionar);
  }

  function ocupa(si) {
    if (!!si === E.juzgando) return;
    E.juzgando = !!si;
    if (si) E.desde = document.timeline.currentTime || 0;
    EP.gestos.bloquear(si);
  }

  // ---------------------------------------------------------------- montaje
  function montarPaso(primera) {
    const e = E;
    e.ficha++;
    if (e.ctxAnim) e.ctxAnim.cancelar();
    quitaAvisos(e, true);
    ocupa(true);
    e.errores = 0; e.taps = 0; e.dadas = 0; e.listoBoton = null; e.ganado = false;
    const m = EP.medidas(), paso = pasoCompleto(e.i);
    // tras cambiar de tamano vuelven la frase y las pistas que se estaban viendo, no las primeras
    const dicho = e.dicho && e.dicho.i === e.i ? e.dicho : null;
    if (dicho && dicho.texto) paso[paso.en ? 'en' : 'enunciado'] = dicho.texto;
    if (dicho && dicho.pistas) paso.pistas = dicho.pistas;
    e.medida = m; e.paso = paso; e.pistas = paso.pistas;
    const W = m.ancho, H = m.alto, corta = m.corta;
    const fondo = e.fondo = e.mec.fondo ? e.mec.fondo(paso) : 'papel';
    const altoBandeja = e.mec.bandeja ? e.mec.bandeja(paso, m) : 0;
    const bajoViga = m.arriba + (corta ? 84 : 104), altoBarra = corta ? 76 : 88, arribaBarra = H - m.abajo - altoBarra;
    const arribaBandeja = arribaBarra - altoBandeja;

    e.raiz.replaceChildren();
    e.raiz.className = 'ep-etapa ep-fondo-' + fondo;
    if (EP.escena) EP.escena.pausa(fondo !== 'escena');
    if (fondo === 'escena') e.raiz.append(el('div', { class: 'ep-techo', style: { height: bajoViga }, html: `<svg class="ep-suelta" width="${W}" height="8" viewBox="0 0 ${W} 8" style="left:0;bottom:-4px" aria-hidden="true"><path d="M-10 4.5L${W / 2} 3.5L${W + 10} 3" fill="none" stroke="#0A070C" stroke-width="4"/></svg>` }));

    let pag = null, zonaArriba = bajoViga + 8;
    if (fondo === 'pagina') {
      const lineas = e.lineas.slice();
      lineas[e.indice] = Object.assign({}, lineas[e.indice], { dibujo: paso.dibujo });
      pag = e.pag = EP.ui.pagina({ titulo: e.receta.titulo, dibujo: e.lineas[0].dibujo, lineas, indice: e.indice, hojas: 3 + 4 * e.indice });
      e.raiz.append(pag.el);
      pag.tachadas();
    }

    // bandeja
    let bandeja = null;
    if (altoBandeja) {
      const h = H - arribaBandeja;
      const caja = el('div', { class: 'ep-bandeja', style: { top: arribaBandeja, height: h } });
      caja.innerHTML = `<svg class="ep-suelta" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" aria-hidden="true"><path d="M-10 6L${W + 10} 1V${h + 10}H-10Z" fill="#EFE7F7" stroke="#0A070C" stroke-width="4" stroke-linejoin="round"/><path d="M-10 17L${W + 10} 12" stroke="#0A070C" stroke-width="1.8"/></svg>`;
      bandeja = el('div', { class: 'ep-bandeja-cont', style: { height: altoBandeja } });
      caja.append(bandeja);
      e.raiz.append(caja);
    }

    EP.viga.dibujo(e.indice, paso.dibujo);

    // enunciado
    e.enun = el('div', { class: 'ep-enunciado' + (pag ? ' ep-enunciado-pagina' : ''), style: pag ? { left: 36, width: W - 36 - 50 } : { left: 16, width: W - 32 } });
    e.enun.style.top = (pag ? pag.fin() + (corta ? 6 : 18) : zonaArriba) + 'px';
    e.enun.setAttribute('data-entra', '');
    e.raiz.append(e.enun);
    pintaEnunciado(paso, false);
    const altoEnun = e.altoEnun = altoMayor(paso);
    zonaArriba = parseFloat(e.enun.style.top) + altoEnun + 8;

    const zonaAbajo = (altoBandeja ? arribaBandeja : arribaBarra) - 8;
    const zx = 16, ancho = W - 32, alto = Math.max(0, zonaAbajo - zonaArriba);

    // fondo vivo o caldero
    let boca = null, caldero = null;
    if (fondo === 'escena' && EP.escena) {
      EP.escena.camara('cerca', { ms: primera ? 500 : 300, ventana: { y: bajoViga, alto: arribaBandeja - bajoViga } });
      const a = EP.escena.aPantalla([495, 1060]), b = EP.escena.aPantalla([645, 1060]);
      boca = [a[0] - zx, a[1] - zonaArriba, (b[0] - a[0]) * 2];
    } else if (fondo === 'caldero') {
      const cw = Math.min(W, corta ? 300 : 390);
      caldero = EP.ui.caldero({ ancho: cw });
      const top = H - m.abajo - Math.round(236 * cw / 390), left = (W - cw) / 2;
      Object.assign(caldero.el.style, { position: 'absolute', left: left + 'px', top: top + 'px' });
      e.raiz.append(caldero.el);
      boca = [left + caldero.boca[0] - zx, top + caldero.boca[1] - zonaArriba, caldero.boca[2]];
    }

    const zona = el('div', { class: 'ep-zona', style: { left: zx, top: zonaArriba, width: ancho, height: alto } });
    e.raiz.append(zona);
    e.zona = zona; e.boca = boca; e.caldero = caldero;
    montaBarra(arribaBarra, altoBarra, W, corta);

    const ctx = e.ctx = creaCtx({ zona, bandeja, ancho, alto, altoBandeja, m, caldero, boca, pag });
    e.inst = e.mec.montar(ctx, paso);
    // la etapa llega como un fundido sobre la receta, nunca de golpe
    if (primera) { e.g.pose(e.raiz, { op: 0 }); e.g.a(e.raiz, { op: 1 }, { ms: 280, curva: 'vaiven' }); }
    entrada(primera);
  }

  // cascada de entrada; la entrada se abre como tarde a los 700 ms
  function entrada() {
    const e = E, ficha = e.ficha;
    const piezas = e.raiz.querySelectorAll('[data-entra]');
    piezas.forEach((p) => { const y = EP.anim.leer(p).y; e.g.pose(p, { y: y + 14, op: 0 }); p.epY = y; });
    e.g.cascada(piezas, (p) => e.g.a(p, { y: p.epY, op: 1 }, { ms: 450, curva: 'suave' }));
    e.g.espera(Math.min(700, 250 + 60 * piezas.length)).then(() => {
      if (E !== e || e.ficha !== ficha) return;
      ocupa(false);
      como();
      relojes();
    });
  }

  function creaCtx({ zona, bandeja, ancho, alto, altoBandeja, m, caldero, boca, pag }) {
    const e = E, ficha = e.ficha;
    e.ctxAnim = EP.anim.grupo();
    const vivo = () => E === e && e.ficha === ficha;
    const nunca = () => new Promise(() => {});
    const punto = (q) => {
      const z = zona.getBoundingClientRect();
      if (Array.isArray(q)) { const j = EP.capas.etapa.getBoundingClientRect(); return [q[0] + j.left - z.left, q[1] + j.top - z.top]; }
      const r = q.getBoundingClientRect();
      return [r.left + r.width / 2 - z.left, r.top + r.height / 2 - z.top];
    };
    return {
      zona, bandeja, ancho, alto, altoBandeja, medidas: m,
      receta: { id: e.receta.id, titulo: e.receta.titulo, dibujo: e.lineas[0].dibujo, lineas: e.lineas, indice: e.indice, color: e.receta.color },
      orden: e.i, total: e.pasos.length, memoria: e.memoria,
      azar: EP.azar(semillaDe(`${e.receta.id}:${e.asignatura}:${e.variante}:${e.i}`)),
      anim: e.ctxAnim, boca, caldero,
      pagina: pag ? { texto: pag.linea(e.indice) } : null,
      salpicar(color) {
        if (caldero) return caldero.salpicar(color);
        if (e.fondo === 'escena' && EP.escena) return EP.escena.salpicar({ color, fuerza: 1 });
        return Promise.resolve();
      },
      enunciado(texto) { if (vivo()) cambiaFrase(texto); },
      boton(texto, opciones) { return vivo() ? nuevoBoton(texto, opciones) : null; },
      listo(fn, texto) { return vivo() ? nuevoBoton(texto || T().listo, { tipo: 'principal', al: fn, ultimo: true }) : null; },
      punto,
      toca() { if (vivo()) { cierraPista(); quitaComo(); relojes(); } },
      parcial({ origen } = {}) { if (vivo()) celebra(origen || zona, 'bien'); },
      siguienteOrden({ origen, enunciado, pistas } = {}) {
        if (!vivo() || e.ganado) return nunca();
        ocupa(true);
        cierraPista();
        celebra(origen || zona, 'bien');
        return new Promise((ok) => {
          e.g.espera(350).then(() => {
            if (!vivo()) return;
            e.errores = 0; e.taps = 0; e.dadas = 0;
            if (pistas) { e.pistas = pistas; anotaDicho({ pistas }); }
            if (enunciado) cambiaFrase(enunciado);
            ocupa(false);
            ok();
          });
        });
      },
      // conseguido el acierto, lo demas que llegue del mismo paso se ignora
      acierto({ origen } = {}) { if (vivo() && !e.ganado) return acierto(origen || zona); return undefined; },
      fallo(clave, opciones) { return vivo() && !e.ganado ? fallo(clave, opciones || {}) : nunca(); }
    };
  }

  // ---------------------------------------------------------------- enunciado
  const anotaDicho = (cambios) => { E.dicho = Object.assign(E.dicho && E.dicho.i === E.i ? E.dicho : { i: E.i }, cambios); };
  function cambiaFrase(texto) {
    anotaDicho({ texto });
    pintaEnunciado(E.paso.en ? { en: texto } : { enunciado: texto }, true);
  }
  // el hueco que se reserva: la frase mas alta de los pasos de la variante y de las que anuncie enunciados(paso)
  function altoMayor(actual) {
    const e = E, frases = [];
    const pon = (p) => {
      frases.push(p);
      for (const t of (e.mec.enunciados ? e.mec.enunciados(p) : []) || []) frases.push(p.en ? { en: t } : { enunciado: t });
    };
    e.pasos.forEach((_, i) => pon(pasoCompleto(i)));
    pon(actual);
    return Math.max(...frases.map((p) => { const b = componeEnunciado(p); b.hoja.remove(); return b.alto; }));
  }
  // compone el bloque dentro de e.enun; devuelve la hoja y su alto
  function componeEnunciado(paso) {
    const e = E, corta = e.medida.corta, pagina = e.fondo === 'pagina';
    const ancho = parseFloat(e.enun.style.width);
    const cont = el('div', { class: 'ep-enunciado-texto', style: { width: pagina ? ancho : ancho - 42 } });
    let frase = null;
    if (paso.en) {
      frase = el('p', { class: 'ep-formula', lang: 'en', html: EP.texto(paso.en) });
      cont.append(el('p', { class: 'ep-formula-guia', text: T().formula }), frase);
    } else cont.append(el('p', { class: 'ep-frase', html: EP.texto(paso.enunciado || '') }));
    const hoja = el('div', { class: 'ep-enunciado-hoja' });
    hoja.append(cont);
    e.enun.append(hoja);
    if (frase) {
      let tam = corta ? 32 : 41;
      frase.style.fontSize = tam + 'px';
      while (tam > 22 && frase.offsetHeight > tam * 1.05 * 2 + 4) frase.style.fontSize = --tam + 'px';
    }
    // paso sin frase (deletrear la pone con ctx.enunciado): no se ve el parche, pero se le guardan dos lineas
    const vacio = !paso.en && !paso.enunciado;
    if (vacio) hoja.style.visibility = 'hidden';
    const minimo = vacio ? (corta ? 72 : 88) : corta ? 54 : 62;
    const alto = pagina ? cont.offsetHeight : Math.max(minimo, Math.ceil(cont.offsetHeight) + (paso.en ? 36 : corta ? 28 : 34));
    hoja.style.height = alto + 'px';
    return { hoja, alto, ancho, pagina };
  }
  function pintaEnunciado(paso, cambio) {
    const e = E, { hoja, alto, ancho, pagina } = componeEnunciado(paso);
    if (!pagina) hoja.prepend(EP.ui.parche({ ancho, alto, relleno: paso.en ? 'lila' : 'papel', semilla: paso.en ? 17 : 3 }));
    const viejas = Array.from(e.enun.children).filter((h) => h !== hoja);
    if (cambio) {
      for (const v of viejas) e.g.a(v, { y: -12, op: 0 }, { ms: 220, curva: 'salida' }).then(() => v.remove());
      e.g.pose(hoja, { y: 8, op: 0 });
      e.g.a(hoja, { y: 0, op: 1 }, { ms: 350, curva: 'entrada', espera: 190 });
    } else viejas.forEach((v) => v.remove());
  }

  // ---------------------------------------------------------------- barra
  function montaBarra(arriba, alto, W, corta) {
    const e = E;
    const barra = el('div', { class: 'ep-barra', style: { top: arriba, height: alto, width: W } });
    const tam = 58;
    const sapo = el('button', { type: 'button', class: 'ep-pista', style: { left: 14, top: Math.min(alto - tam - 14, 10), width: tam, height: tam } });
    const p = EP.ui.parche({ ancho: tam, alto: tam, semilla: 11, borde: 2.4 });
    sapo.append(p.firstChild,
      el('span', { class: 'ep-pista-sapo' }, el('img', { src: 'img/sapo.webp', alt: '' }), el('img', { src: 'img/sapo-ojos.webp', alt: '', class: 'ep-parpado' })),
      el('span', { class: 'ep-pista-rotulo', text: T().pista }));
    EP.gestos.tocar(sapo, () => { if (E === e) pedirPista(); });
    barra.append(sapo);
    e.raiz.append(barra);
    e.barra = barra; e.sapo = sapo; e.botones = [];
    e.altoBoton = corta ? 54 : 58;
    e.anchoBarra = W;
  }
  function repartir() {
    const e = E, lista = e.botones.slice().sort((a, b) => a.ultimo - b.ultimo);
    const x0 = 84, hueco = e.anchoBarra - x0 - 12, sep = 8;
    const pesos = lista.map((b) => (b.ultimo ? 1.33 : 1)), suma = pesos.reduce((a, b) => a + b, 0);
    let x = x0;
    const unico = lista.length === 1;
    lista.forEach((b, i) => {
      const w = unico ? Math.min(hueco, 282) : Math.floor((hueco - sep * (lista.length - 1)) * pesos[i] / suma);
      b.el.medir(w, e.altoBoton);
      const top = (parseFloat(e.barra.style.height) - e.altoBoton) / 2 + 1;
      b.el.style.left = (unico ? x0 + (hueco - w) / 2 : x) + 'px';
      b.el.style.top = top + 'px';
      x += w + sep;
      e.barra.append(b.el);
    });
  }
  function nuevoBoton(texto, { tipo, al, activo = true, ultimo = false } = {}) {
    const e = E;
    const b = EP.ui.boton(texto, { tipo: tipo || 'suave', ancho: 120, alto: e.altoBoton, semilla: ultimo ? 7 : 6 + e.botones.length * 5, al: () => { if (E === e) { cierraPista(); quitaComo(); relojes(); if (al) al(); } } });
    b.setAttribute('data-entra', '');
    b.activo(activo);
    const reg = { el: b, ultimo: ultimo ? 1 : 0 };
    e.botones.push(reg);
    repartir();
    return {
      el: b,
      activo: (si) => b.activo(si),
      quitar() { b.remove(); e.botones = e.botones.filter((x) => x !== reg); if (e.botones.length) repartir(); }
    };
  }

  // ---------------------------------------------------------------- aciertos
  function celebra(origen, sonido) {
    sonar(sonido);
    EP.ui.estrellas(origen, { color: 'violeta' });
  }
  function asiente() {
    const h = E.enun.lastElementChild;
    if (h) E.g.fotogramas(h, [{ y: 7, escY: 0.95, en: 0.3 }, { y: -3, escY: 1.02, en: 0.65 }, { y: 0, escY: 1, en: 1 }], { ms: 420 });
  }
  function salen() {
    const e = E;
    const piezas = Array.from(e.raiz.querySelectorAll('[data-entra]'));
    return Promise.all(piezas.map((p, i) => e.g.a(p, { y: EP.anim.leer(p).y - 26, op: 0 }, { ms: 220, curva: 'salida', espera: Math.min(i, 6) * 25 })));
  }
  function recordar() {
    const clave = claveComo();
    if (!EP.almacen.estado.vistas.includes(clave)) EP.almacen.guardar((s) => { s.vistas.push(clave); });
  }

  function acierto(origen) {
    const e = E;
    e.ganado = true;
    ocupa(true);
    cierraPista(); quitaComo();
    if (e.reloj) e.reloj.cancelar();
    recordar();
    celebra(origen, 'muybien');
    asiente();
    return e.g.espera(470).then(() => {
      if (e.i + 1 < e.pasos.length) {
        const nuevo = pasoCompleto(e.i + 1);
        e.i++;
        if (e.inst.siguiente && e.inst.siguiente(nuevo)) {
          e.paso = nuevo; e.pistas = nuevo.pistas; e.ctx.orden = e.i;
          e.errores = 0; e.taps = 0; e.dadas = 0; e.ganado = false;
          pintaEnunciado(nuevo, true);
          EP.viga.dibujo(e.indice, nuevo.dibujo);
          ocupa(false);
          if (sinVer()) como();
          relojes();
          return undefined;
        }
        return salen().then(() => montarPaso(false));
      }
      e.hecha = true;
      e.ctxAnim.cancelar();
      return Promise.all([salen(), EP.viga.hecho(e.indice)]).then(() => e.g.a(e.raiz, { op: 0 }, { ms: 300, curva: 'salida' })).then(() => {
        const resolver = e.resolver;
        if (EP.escena) EP.escena.pausa(false);
        e.final = true;
        ultima = estado();
        cerrar();
        resolver();
      });
    });
  }
  let ultima = null;

  // ---------------------------------------------------------------- errores y pistas
  function siguientePista() {
    const e = E, i = Math.min(e.dadas, e.pistas.length - 1);
    e.dadas++;
    return e.pistas[i];
  }
  function fallo(clave, { origen, valores }) {
    const e = E, ficha = e.ficha;
    ocupa(true);
    cierraPista(); quitaComo();
    e.errores++; e.total++;
    const avisos = EP.datos.avisos[e.mecId] || {};
    let texto = clave && avisos[clave];
    if (texto && valores) texto = texto.replace(/\{(\w+)\}/g, (t, k) => (valores[k] !== undefined ? valores[k] : t));
    if (!texto) texto = siguientePista();
    sonar('eructo');
    if (e.fondo === 'escena' && EP.escena) EP.escena.eructo();
    else if (e.caldero) e.caldero.eructo();
    else eructoSapo();
    palabraBurp(origen);
    return new Promise((ok) => {
      e.g.espera(280).then(() => {
        if (E !== e || e.ficha !== ficha) return undefined;
        return muestraPista(texto).then(() => {
          if (E !== e || e.ficha !== ficha) return;
          ocupa(false);
          relojes();
          ok();
        });
      });
    });
  }
  function palabraBurp() {
    const e = E, m = e.medida;
    const y = e.caldero ? parseFloat(e.caldero.el.style.top) - 60 : parseFloat(e.zona.style.top) + Math.min(e.ctx.alto * 0.45, 200);
    const x = e.fondo === 'escena' && e.boca ? parseFloat(e.zona.style.left) + e.boca[0] : m.ancho / 2;
    const w = el('div', { class: 'ep-burp', text: T().burp, style: { left: x - 110, top: y - 34 } });
    EP.capas.aviso.append(w);
    e.g.pose(w, { esc: 0.3, op: 0 });
    e.g.fotogramas(w, [
      { esc: 1.12, op: 1, giro: -5, en: 0.25, curva: 'suave' }, { esc: 1, giro: 3, en: 0.45 },
      { esc: 1.06, giro: 0, en: 0.75, curva: 'salida' }, { esc: 1.7, op: 0, en: 1 }
    ], { ms: 800 }).then(() => w.remove());
  }
  // el sapo de Pista se hincha y suelta una burbuja
  function hinchaSapo() {
    E.g.fotogramas(E.sapo, [{ escX: 1.22, escY: 1.14, en: 0.35 }, { escX: 0.96, escY: 0.98, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 700 });
  }
  function eructoSapo() {
    const e = E;
    hinchaSapo();
    const b = el('div', { class: 'ep-burbuja-suelta', html: EP.ui.burbuja(14), style: { left: 46, top: parseFloat(e.barra.style.top) - 8 } });
    EP.capas.aviso.append(b);
    e.g.pose(b, { esc: 0.2 });
    e.g.fotogramas(b, [{ x: 12, y: -40, esc: 1, en: 0.6, curva: 'entrada' }, { x: 6, y: -62, esc: 1.5, op: 0, en: 1 }], { ms: 750 }).then(() => b.remove());
  }

  function pedirPista() {
    E.taps++;
    cierraPista(); quitaComo();
    muestraPista(siguientePista());
    relojes();
  }

  function muestraPista(texto) {
    const e = E, m = e.medida, W = m.ancho;
    cierraPista();
    const ancho = W - 16, conAyuda = (e.errores >= 3 || e.taps >= 3) && e.inst.jugadas().length > 0;
    // por encima de la bandeja (o de los botones de la barra): sus mandos se siguen pudiendo tocar
    const bandeja = e.raiz.querySelector('.ep-bandeja');
    const techo = bandeja ? parseFloat(bandeja.style.top) : e.botones.length ? parseFloat(e.barra.style.top) : null;
    const pie = techo === null ? m.abajo + 6 : m.alto - techo + 4;
    const caja = el('div', { class: 'ep-aviso-pista', style: { width: ancho, left: 8, bottom: pie } });
    const cont = el('div', { class: 'ep-aviso-cont' });
    if (texto && texto.dic) {
      caja.classList.add('ep-diccionario');
      cont.append(el('p', { class: 'ep-dic-titulo', text: T().diccionario }),
        el('div', { class: 'ep-dic' }, texto.dic.map(([en, es]) => el('p', {}, el('span', { class: 'ep-dic-en', lang: 'en', text: en }), el('span', { class: 'ep-dic-es', text: es })))));
    } else {
      cont.append(el('div', { class: 'ep-aviso-fila' },
        el('span', { class: 'ep-aviso-retrato' }, el('img', { src: 'img/sapo.webp', alt: '' })),
        el('p', { class: 'ep-aviso-texto', html: EP.texto(String(texto)) })));
    }
    let ayuda = null;
    if (conAyuda) {
      ayuda = EP.ui.boton(T().ensename, { tipo: 'lila', ancho: 200, alto: 50, semilla: 23, al: () => ensename() });
      cont.append(ayuda);
    }
    caja.append(cont);
    EP.capas.aviso.append(caja);
    const alto = Math.ceil(cont.offsetHeight) + 8;
    caja.style.height = alto + 'px';
    caja.prepend(EP.ui.parche({ ancho, alto, semilla: 2 }));
    e.pista = { el: caja, ayuda, sube: techo === null ? alto + m.abajo + 20 : 34 };
    e.g.pose(caja, { y: e.pista.sube, op: techo === null ? 1 : 0 });
    return e.g.a(caja, { y: 0, op: 1 }, { ms: 420, curva: 'suave' });
  }
  function cierraPista() {
    const e = E;
    if (!e || !e.pista) return;
    const c = e.pista.el, sube = e.pista.sube;
    e.pista = null;
    c.style.pointerEvents = 'none';
    c.querySelectorAll('button').forEach((b) => { b.style.pointerEvents = 'none'; });
    e.g.a(c, { y: sube, op: sube > 34 ? 1 : 0 }, { ms: 220, curva: 'salida' }).then(() => c.remove());
  }
  function quitaAvisos(e, ya) {
    if (e.pista) { e.pista.el.remove(); e.pista = null; }
    if (e.como) { e.como.remove(); e.como = null; }
    if (e.mano) { e.mano.parar(); e.mano = null; }
    if (ya) EP.capas.aviso.querySelectorAll('.ep-burp, .ep-burbuja-suelta, .ep-aviso-pista, .ep-como').forEach((x) => x.remove());
  }

  function ensename() {
    const e = E;
    cierraPista();
    // bloqueo propio: el gesto simulado pasa, el dedo no; y no estorba si ese gesto lleva a un acierto
    EP.gestos.bloquear(true);
    const libera = () => { if (E === e) { EP.gestos.bloquear(false); relojes(); } };
    e.g.espera(260).then(() => {
      const gesto = e.inst.jugadas()[0];
      if (!gesto) { libera(); return; }
      EP.gestos.simular(gesto, { ms: 800 }).then(libera);
    });
  }

  // ---------------------------------------------------------------- como se juega y esperas
  const modoDe = () => (E.mec.modo ? E.mec.modo(E.paso) : E.paso.modo || null);
  function claveComo() {
    const modo = modoDe();
    return modo ? E.mecId + ':' + modo : E.mecId;
  }
  const sinVer = () => !EP.almacen.estado.vistas.includes(claveComo());
  function como(otraVez) {
    const e = E;
    if (!otraVez && !sinVer()) return;
    if (e.como) { demo(); return; }
    const a = (EP.datos.avisos[e.mecId] || {}).como;
    const texto = a && typeof a === 'object' ? a[modoDe()] : a;
    if (texto) {
      const m = e.medida, ancho = m.ancho - 84;
      const caja = el('div', { class: 'ep-como', style: { left: 78, width: ancho } });
      const t = el('p', { class: 'ep-como-texto', html: EP.texto(texto) });
      caja.append(t);
      EP.capas.aviso.append(caja);
      // siempre sobre la barra, junto a Pista, y nunca encima de la zona: si no cabe, la letra baja hasta 16
      const barra = parseFloat(e.barra.style.top), hueco = parseFloat(e.barra.style.height) - 2;
      let tam = 18;
      while (tam > 16 && t.offsetHeight + 14 > hueco) t.style.fontSize = --tam + 'px';
      if (t.offsetHeight + 14 > hueco) t.style.lineHeight = '1.15';
      const alto = Math.max(46, Math.ceil(t.offsetHeight) + (t.offsetHeight + 14 > hueco ? 8 : 14));
      caja.style.height = alto + 'px';
      // si aun asi no cabe, crece hacia abajo (margen inferior), no hacia la zona
      caja.style.top = (barra + Math.max(0, (hueco - alto) / 2)) + 'px';
      caja.prepend(EP.ui.parche({ ancho, alto, semilla: 29, costura: null, borde: 3, relleno: 'lila' }));
      e.como = caja;
      e.g.pose(caja, { y: 16, op: 0 });
      e.g.a(caja, { y: 0, op: 1 }, { ms: 400 });
    }
    demo();
  }
  function demo() {
    const e = E;
    if (e.mano) e.mano.parar();
    const gesto = e.inst.demo && e.inst.demo();
    if (!gesto) return;
    e.mano = EP.ui.mano();
    e.mano.hacer(gesto, e.como ? parseFloat(e.como.style.top) : undefined);
  }
  function quitaComo() {
    const e = E;
    if (!e) return;
    if (e.mano) { e.mano.parar(); e.mano = null; }
    if (e.como) {
      const c = e.como;
      e.como = null;
      e.g.a(c, { op: 0, y: 10 }, { ms: 180, curva: 'salida' }).then(() => c.remove());
    }
  }
  function relojes() {
    const e = E;
    if (!e || e.hecha) return;
    if (e.reloj) e.reloj.cancelar();
    e.reloj = EP.anim.grupo();
    if (sinVer()) e.reloj.espera(6000, { vivo: true }).then(() => { if (E === e && !e.juzgando && !e.pista) demo(); });
    e.reloj.espera(25000, { vivo: true }).then(() => { if (E === e && !e.juzgando) hinchaSapo(); });
    busca(e, e.reloj);
  }
  // lo que se busca esta fuera de la vista: la mecanica lo dice (oculta) y ensena que la escena se mueve (asoma)
  function busca(e, reloj) {
    const oculta = () => e.inst && e.inst.oculta && e.inst.oculta();
    if (!oculta()) return;
    reloj.espera(e.asomada === e.i ? 6000 : 900, { vivo: true }).then(() => {
      if (E !== e || e.reloj !== reloj) return;
      if (!e.juzgando && !e.pista && oculta()) { e.asomada = e.i; como(true); e.inst.asoma(); }
      busca(e, reloj);
    });
  }

  // ---------------------------------------------------------------- eventos generales
  function alPulsar(ev) {
    const e = E;
    if (!e || ev.epSim) return;
    // un toque acelera las transiciones largas
    if (e.juzgando && (document.timeline.currentTime || 0) - e.desde > 1200) EP.anim.prisa();
    if (e.pista && !(e.pista.ayuda && e.pista.ayuda.contains(ev.target))) cierraPista();
    quitaComo();
    relojes();
  }
  function alRedimensionar() {
    const e = E;
    if (!e || (window.innerWidth > window.innerHeight && window.innerHeight < 480)) return;
    if (e.cambioTalla) e.cambioTalla.cancelar();
    const g = e.cambioTalla = EP.anim.grupo();
    const intenta = () => g.espera(300).then(() => {
      if (E !== e || e.hecha) return;
      const m = EP.medidas();
      if (Math.abs(m.ancho - e.medida.ancho) <= 40 && Math.abs(m.alto - e.medida.alto) <= 40 && (m.ancho > m.alto) === (e.medida.ancho > e.medida.alto)) return;
      if (e.juzgando) { intenta(); return; }
      EP.gestos.liberar();
      e.juzgando = false;
      EP.viga.mostrar(e.lineas.map((l) => l.dibujo), e.indice);
      montarPaso(false);
    });
    intenta();
  }

  function estado() {
    if (!E) return ultima;
    return { receta: E.receta.id, asignatura: E.asignatura, variante: E.variante, paso: E.i, pasos: E.pasos.length, hecha: E.hecha, fallos: E.total };
  }

  EP.etapa = {
    abrir, cerrar,
    // anadidos para el banco de pruebas
    estado,
    jugadas: () => (E && E.inst && !E.hecha ? E.inst.jugadas() : []),
    mala: () => (E && E.inst && !E.hecha && E.inst.jugadaMala ? E.inst.jugadaMala() : null),
    get ocupada() { return !!(E && E.juzgando); }
  };
})();
