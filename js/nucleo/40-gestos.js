// Dedos (plan 7.5): un solo dedo, tocar en vez de arrastrar, y gestos simulados para "Ensename" y las pruebas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  const UMBRAL_ARRASTRE = 8, UMBRAL_TOQUE = 10, TOQUE_MS = 350;
  let bloqueos = 0;
  let levantada = null;     // pieza alzada con un toque, esperando destino
  let arrastre = null;      // gesto en curso
  const tocables = new WeakMap();

  // con la entrada bloqueada solo pasan los gestos simulados
  const vale = (ev) => ev.isPrimary !== false && ev.button <= 0 && (ev.epSim || !bloqueos);
  const reloj = () => document.timeline.currentTime || 0;
  const captura = (el, id) => { try { el.setPointerCapture(id); } catch (e) { /* punteros sinteticos */ } };

  // escucha global de un puntero hasta que se suelta
  function sigue(ev, alMover, alSoltar) {
    const id = ev.pointerId;
    const mueve = (e) => { if (e.pointerId === id) alMover(e); };
    const fin = (e, cortado) => {
      if (e && e.pointerId !== undefined && e.pointerId !== id) return;
      window.removeEventListener('pointermove', mueve, true);
      window.removeEventListener('pointerup', sube, true);
      window.removeEventListener('pointercancel', corta, true);
      window.removeEventListener('lostpointercapture', corta, true);
      document.removeEventListener('visibilitychange', oculta);
      alSoltar(e, cortado);
    };
    const sube = (e) => fin(e, false);
    const corta = (e) => fin(e, true);
    const oculta = () => { if (document.hidden) fin(null, true); };
    window.addEventListener('pointermove', mueve, true);
    window.addEventListener('pointerup', sube, true);
    window.addEventListener('pointercancel', corta, true);
    window.addEventListener('lostpointercapture', corta, true);
    document.addEventListener('visibilitychange', oculta);
  }

  // ---------------------------------------------------------------- tocar
  function tocar(el, fn, { sonido = 'toque', apretar = true } = {}) {
    const baja = (ev) => {
      if (!vale(ev)) return;
      const x0 = ev.clientX, y0 = ev.clientY;
      let base = null, fuera = false;
      if (apretar) {
        base = EP.anim.leer(el);
        EP.anim.a(el, { y: base.y + 3, esc: base.esc * 0.97 }, { ms: 70, curva: 'entrada' });
      }
      sigue(ev, (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) >= UMBRAL_TOQUE) fuera = true; }, (e, cortado) => {
        if (base && el.isConnected) EP.anim.a(el, { y: base.y, esc: base.esc }, { ms: 500, curva: 'gelatina' });
        if (cortado || fuera || !el.isConnected) return;
        if (sonido && EP.sonido) EP.sonido.toca(sonido);
        fn(e);
      });
    };
    el.addEventListener('pointerdown', baja);
    el.style.touchAction = 'none';
    tocables.set(el, fn);
    return () => el.removeEventListener('pointerdown', baja);
  }

  // ---------------------------------------------------------------- arrastrar
  const dentro = (r, x, y) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  const centroDe = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const local = (x, y) => { const r = EP.capas.mano.getBoundingClientRect(); return [x - r.left, y - r.top]; };

  function capaDe(el) {
    let c = el;
    while (c && !(c.classList && c.classList.contains('ep-capa'))) c = c.parentElement;
    return c;
  }
  // Sube la pieza y su capa. Se cuentan las subidas, y al bajar solo se deshace
  // lo que nadie ha cambiado entretanto (quien recibe la pieza puede haberle puesto su z).
  function subido(nodo, z, conPos) {
    let a = nodo.epAlzada;
    if (!a) {
      a = nodo.epAlzada = { n: 0, z: nodo.style.zIndex, pos: nodo.style.position, puesta: false };
      if (conPos && getComputedStyle(nodo).position === 'static') { nodo.style.position = 'relative'; a.puesta = true; }
    }
    a.n++;
    nodo.style.zIndex = z;
    let hecho = false;
    return () => {
      if (hecho) return;
      hecho = true;
      if (--a.n) return;
      delete nodo.epAlzada;
      if (nodo.style.zIndex !== z) return;
      nodo.style.zIndex = a.z;
      if (a.puesta) nodo.style.position = a.pos;
    };
  }
  function alza(el) {
    const capa = capaDe(el);
    // en la pagina de la receta la capa no puede pasar por encima de la viga: su papel la taparia
    const tapa = capa && capa.querySelector('.ep-pagina');
    const bajaPieza = subido(el, '50', true), bajaCapa = capa ? subido(capa, tapa ? '39' : '60') : () => {};
    return () => { bajaPieza(); bajaCapa(); };
  }
  // sombra plana: una copia en tinta, sin filtros
  function sombrea(el) {
    if (el.tagName.toLowerCase() === 'svg') return () => {};
    const s = el.cloneNode(true);
    s.removeAttribute('style');
    s.removeAttribute('data-entra');
    s.className = (el.getAttribute('class') || '') + ' ep-sombraplana';
    el.append(s);
    return () => s.remove();
  }

  const QUIETA = { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0, op: 1 };

  function arrastrable(el, opciones) {
    const o = Object.assign({ destinos: () => [], al: () => false, copia: false, alcance: 28 }, opciones);
    let activo = true, casa = null, vuelta = false;
    let cogida = false;     // alCoger dado y alSoltar pendiente: siempre van por parejas
    let ocupada = false;    // en camino o esperando la respuesta de al: no se puede coger
    el.style.touchAction = 'none';

    const coger = () => { if (!cogida) { cogida = true; if (o.alCoger) o.alCoger(); } };
    const dejar = () => { if (cogida) { cogida = false; if (o.alSoltar) o.alSoltar(); } };

    function volver(pieza = el, meta = casa) {
      if (!meta || !pieza.isConnected) return Promise.resolve();
      if (pieza === el) vuelta = true;
      const ahora = EP.anim.leer(pieza);
      const lejos = Math.hypot(ahora.x - meta.x, ahora.y - meta.y);
      return EP.anim.volar(pieza, { x: meta.x, y: meta.y, esc: meta.esc, giro: meta.giro }, { ms: 520, alto: Math.min(60, lejos / 4), curva: 'pluma' })
        .then(() => { if (pieza === el) vuelta = false; });
    }
    const escala = () => { const p = el.parentElement; return (p && p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1) || 1; };
    const recordar = () => { if (!vuelta) casa = EP.anim.leer(el); };

    // con copia: viaja un duplicado puesto encima del original, que no se mueve de su sitio
    function copiar() {
      const capa = capaDe(el) || EP.capas.etapa, c = capa.getBoundingClientRect(), r = el.getBoundingClientRect();
      const ancho = el.offsetWidth || r.width, alto = el.offsetHeight || r.height;
      const pieza = el.cloneNode(true);
      pieza.removeAttribute('data-entra');
      pieza.classList.remove('ep-levantada', 'ep-cogida');
      Object.assign(pieza.style, { position: 'absolute', left: (r.left + r.width / 2 - ancho / 2 - c.left) + 'px', top: (r.top + r.height / 2 - alto / 2 - c.top) + 'px', width: ancho + 'px', height: alto + 'px', margin: '0', transform: '' });
      capa.append(pieza);
      return pieza;
    }
    const reposa = () => { if (casa) EP.anim.a(el, { y: casa.y, esc: casa.esc }, { ms: 300 }); };

    // ----- alzada por toque
    function baja() {
      if (!levantada || levantada.el !== el) return;
      const l = levantada;
      levantada = null;
      l.limpia();
    }
    function levanta() {
      const destinos = o.destinos();
      recordar();
      if (!destinos.length) { EP.anim.fotogramas(el, [{ x: casa.x - 5, en: 0.25 }, { x: casa.x + 5, en: 0.55 }, { x: casa.x, en: 1 }], { ms: 260 }); return; }
      if (destinos.length === 1) { enviar(destinos[0]); return; }
      const bajar = alza(el);
      el.classList.add('ep-levantada');
      EP.anim.a(el, { y: casa.y - 8, esc: casa.esc * 1.08 }, { ms: 350, curva: 'gelatina' });
      for (const d of destinos) d.classList.add('ep-destino');
      levantada = {
        el, destinos,
        limpia() {
          el.classList.remove('ep-levantada');
          for (const d of destinos) d.classList.remove('ep-destino');
          bajar();
        },
        olvida: () => { baja(); dejar(); },
        soltar: () => { const bajar = alza(el); baja(); volver().then(bajar); dejar(); },
        enviar: (d) => { baja(); enviar(d); }
      };
      coger();
    }
    // lleva la pieza (o su copia) a un destino y pregunta si vale
    function enviar(destino) {
      coger();
      let pieza = el;
      if (o.copia) { pieza = copiar(); reposa(); } else ocupada = true;
      const [cx, cy] = centroDe(pieza), [dx, dy] = centroDe(destino), k = o.copia ? 1 : escala();
      const p = EP.anim.leer(pieza);
      const bajar = alza(pieza);
      EP.anim.volar(pieza, { x: p.x + (dx - cx) / k, y: p.y + (dy - cy) / k, esc: o.copia ? 1 : casa.esc }, { ms: 380, alto: 40 })
        .then(() => {
          dejar();
          return resolver(pieza, destino, local(dx, dy), bajar);
        });
    }
    // pregunta a al; si no vale, vuelve a casa. La copia la retira siempre la carcasa
    // Una pieza rechazada sigue arriba hasta que esta en casa (plan 7.5).
    async function resolver(pieza, destino, punto, bajar) {
      const copia = pieza !== el;
      if (!copia) ocupada = true;
      let si = false;
      try { si = await o.al(destino, { x: punto[0], y: punto[1], pieza }); } catch (e) { console.error(e); }
      if (!si) await volver(pieza, copia ? QUIETA : casa);
      bajar();
      if (si && !copia && destino) {
        const p = EP.anim.leer(pieza);
        // si quien llama no la ha movido, se queda donde cayo, sin crecer ni inclinarse
        if (pieza.isConnected && (p.giro || Math.abs(p.esc - casa.esc * 1.08) < 0.001)) EP.anim.a(pieza, { giro: 0, esc: casa.esc }, { ms: 400, curva: 'gelatina' });
      }
      if (copia) pieza.remove();
      else ocupada = false;
    }
    function pulsa(ev) {
      if (!activo || arrastre || !vale(ev)) return;
      ev.preventDefault();
      if (!o.copia && (ocupada || vuelta || el.epMudando)) return; // una pieza en vuelo no se atrapa
      const x0 = ev.clientX, y0 = ev.clientY, t0 = reloj();
      const estaba = levantada && levantada.el === el;
      if (levantada && !estaba) levantada.soltar();
      let pieza = el, g = null, lejos = 0, desliz = null, vx = 0, ultimo = { x: x0, t: t0 };
      captura(el, ev.pointerId);
      arrastre = el;

      function empieza() {
        if (estaba) baja();
        EP.anim.parar(el);
        if (!estaba) recordar();
        const base = EP.anim.leer(el);
        const destinos = o.destinos();
        if (o.copia) {
          pieza = copiar();
          if (estaba) reposa();
          desliz = { base: QUIETA, k: 1 };
        } else desliz = { base: estaba ? { ...casa, x: base.x, y: base.y + 8 } : base, k: escala() };
        g = { rects: destinos.map((d) => [d, d.getBoundingClientRect()]), cerca: null, medio: centroDe(pieza), bajar: alza(pieza), sombra: sombrea(pieza) };
        pieza.classList.add('ep-cogida');
        if (EP.sonido) EP.sonido.toca('coger');
        coger();
      }
      function cercano(x, y, dx, dy) {
        let mejor = null, min = o.alcance;
        for (const [d, r] of g.rects) {
          const dist = Math.min(dentro(r, x, y), dentro(r, g.medio[0] + dx, g.medio[1] + dy));
          if (dist <= min) { min = dist; mejor = d; }
        }
        return mejor;
      }
      function mueve(e) {
        const dx = e.clientX - x0, dy = e.clientY - y0;
        lejos = Math.max(lejos, Math.hypot(dx, dy));
        if (!el.isConnected) return;
        if (!g) { if (lejos <= UMBRAL_ARRASTRE) return; empieza(); }
        const t = reloj(), dt = Math.max(8, t - ultimo.t);
        vx = vx * 0.7 + ((e.clientX - ultimo.x) / dt) * 0.3;
        ultimo = { x: e.clientX, t };
        const giro = EP.reducido ? 0 : Math.max(-14, Math.min(14, vx * 14));
        // en el mismo cuadro: la pieza nunca va detras del dedo
        EP.anim.pose(pieza, { x: desliz.base.x + dx / desliz.k, y: desliz.base.y + dy / desliz.k, esc: desliz.base.esc * 1.08, giro });
        const c = cercano(e.clientX, e.clientY, dx, dy);
        if (c !== g.cerca) {
          if (g.cerca) g.cerca.classList.remove('ep-cerca');
          if (c) c.classList.add('ep-cerca');
          g.cerca = c;
        }
        if (o.alMover) o.alMover({ x: local(e.clientX, e.clientY)[0], y: local(e.clientX, e.clientY)[1], destino: c });
      }
      function suelta(e, cortado) {
        arrastre = null;
        if (!g) {
          if (!cortado && lejos < UMBRAL_TOQUE && reloj() - t0 < TOQUE_MS && el.isConnected) {
            if (estaba) levantada.soltar();
            else { if (EP.sonido) EP.sonido.toca('coger'); levanta(); }
          }
          return;
        }
        const h = g;
        h.sombra();
        pieza.classList.remove('ep-cogida');
        if (h.cerca) h.cerca.classList.remove('ep-cerca');
        const fuera = cortado || !el.isConnected;
        const punto = fuera || !e ? [0, 0] : local(e.clientX, e.clientY);
        dejar();
        if (fuera) { volver(pieza, o.copia ? QUIETA : casa).then(() => { h.bajar(); if (pieza !== el) pieza.remove(); }); return; }
        if (h.cerca && EP.sonido) EP.sonido.toca('soltar');
        resolver(pieza, h.cerca, punto, h.bajar); // en el vacio (cerca null) nunca es un error
      }
      sigue(ev, mueve, suelta);
    }
    el.addEventListener('pointerdown', pulsa);

    return {
      activo(si) { activo = !!si; if (!activo) { if (levantada && levantada.el === el) levantada.soltar(); } },
      volver: () => volver(),
      quitar() { if (levantada && levantada.el === el) levantada.olvida(); el.removeEventListener('pointerdown', pulsa); }
    };
  }

  // Con una pieza alzada, tocar un destino solo la deja alli: se intercepta antes que nadie.
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('pointerdown', (ev) => {
      if (!levantada || !vale(ev)) return;
      if (!levantada.el.isConnected) { levantada.olvida(); return; }
      if (levantada.el.contains(ev.target)) return;
      const destino = levantada.destinos.find((d) => d.contains(ev.target));
      if (!destino) { if (!ev.target.closest('.ep-arrastrable')) levantada.soltar(); return; }
      ev.stopPropagation();
      ev.preventDefault();
      const l = levantada, x0 = ev.clientX, y0 = ev.clientY;
      sigue(ev, () => {}, (e, cortado) => {
        if (cortado || !e || Math.hypot(e.clientX - x0, e.clientY - y0) >= UMBRAL_TOQUE || levantada !== l) return;
        l.enviar(destino);
      });
    }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden && levantada) levantada.soltar(); });
  }

  // ---------------------------------------------------------------- trazo libre, girar, deslizar
  const dentroDe = (el, e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function libre(el, { empezar, mover, acabar }) {
    const baja = (ev) => {
      if (!vale(ev)) return;
      ev.preventDefault();
      captura(el, ev.pointerId);
      empezar(dentroDe(el, ev));
      sigue(ev, (e) => { if (el.isConnected) mover(dentroDe(el, e)); }, () => acabar());
    };
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', baja);
    return () => el.removeEventListener('pointerdown', baja);
  }
  function trazo(el, { alEmpezar, alMover, alTerminar } = {}) {
    let puntos = [];
    const quitar = libre(el, {
      empezar: (p) => { puntos = [p]; if (alEmpezar) alEmpezar(p); },
      mover: (p) => { const a = puntos[puntos.length - 1]; puntos.push(p); if (alMover) alMover(p, a); },
      acabar: () => { if (alTerminar) alTerminar(puntos); }
    });
    return quitar;
  }
  // centro: punto en el, como los de trazo
  function girar(el, { centro, alGirar, alSoltar } = {}) {
    let previo = 0, total = 0;
    const angulo = (p) => { const c = centro ? centro() : [el.offsetWidth / 2, el.offsetHeight / 2]; return Math.atan2(p[1] - c[1], p[0] - c[0]); };
    return libre(el, {
      empezar: (p) => { previo = angulo(p); },
      mover: (p) => {
        const a = angulo(p);
        let d = a - previo;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        previo = a; total += d;
        if (alGirar) alGirar(a, total);
      },
      acabar: () => { if (alSoltar) alSoltar(); }
    });
  }
  // el = la pista; el valor va de min a max segun donde este el dedo a lo largo de ella
  function deslizar(el, { eje = 'x', min = 0, max = 1, paso = 0, al, alSoltar } = {}) {
    let valor = min;
    const ajusta = (v) => {
      let s = Math.max(min, Math.min(max, v));
      if (paso) s = Math.min(max, min + Math.round((s - min) / paso) * paso);
      return Math.round(s * 1000) / 1000;
    };
    const poner = (v) => { valor = ajusta(v); if (al) al(valor); };
    const desde = (p) => {
      const largo = eje === 'x' ? el.offsetWidth : el.offsetHeight;
      const v = ajusta(min + (max - min) * (eje === 'x' ? p[0] : p[1]) / (largo || 1));
      if (v !== valor) poner(v);
    };
    const quitar = libre(el, { empezar: desde, mover: desde, acabar: () => { if (alSoltar) alSoltar(valor); } });
    return { poner, quitar };
  }

  // ---------------------------------------------------------------- simular
  // puntos de un gesto: elemento (su centro) o [x, y] de #juego; salen en coordenadas de ventana
  function aVentana(p) {
    if (Array.isArray(p)) {
      const r = document.getElementById('juego').getBoundingClientRect();
      return [r.left + p[0], r.top + p[1]];
    }
    return centroDe(p);
  }
  function puntosDe(g) {
    if (g.tipo === 'tocar') return [aVentana(g.en)];
    if (g.tipo === 'arrastrar') return [g.de, ...(g.via || []), g.a].map(aVentana);
    return g.puntos.map(aVentana);
  }
  function suceso(objetivo, tipo, [x, y]) {
    const e = new PointerEvent(tipo, { bubbles: true, cancelable: true, composed: true, pointerId: 991, isPrimary: true, pointerType: 'touch', button: tipo === 'pointermove' ? -1 : 0, buttons: tipo === 'pointerup' ? 0 : 1, clientX: x, clientY: y });
    if (tipo === 'pointermove') Object.defineProperty(e, 'button', { get: () => 0 });
    e.epSim = true;
    objetivo.dispatchEvent(e);
  }
  function aLoLargo(puntos, ms, fn) {
    const largos = [];
    for (let i = 1; i < puntos.length; i++) largos.push(Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]));
    const total = largos.reduce((a, b) => a + b, 0) || 1;
    return new Promise((hecho) => {
      let t = 0;
      const parar = EP.anim.bucle((_, dt) => {
        t = Math.min(1, t + dt / ms);
        const k = t * t * (3 - 2 * t);
        let d = k * total, i = 0;
        while (i < largos.length - 1 && d > largos[i]) { d -= largos[i]; i++; }
        const f = largos[i] ? d / largos[i] : 1, a = puntos[i], b = puntos[i + 1] || a;
        fn([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        if (t >= 1) { parar(); hecho(); }
      });
    });
  }

  async function simular(gesto, { ms = 700, mano = true } = {}) {
    const puntos = puntosDe(gesto);
    const h = mano && EP.ui ? EP.ui.mano() : null;
    const directo = gesto.tipo === 'tocar' ? gesto.en : gesto.de;
    if (h) { h.apunta(gesto); await h.ir(local(...puntos[0])); }
    let objetivo = document.elementFromPoint(puntos[0][0], puntos[0][1]);
    if (directo && !Array.isArray(directo) && !directo.contains(objetivo)) objetivo = directo;
    if (!objetivo) { if (h) h.parar(); return; }
    suceso(objetivo, 'pointerdown', puntos[0]);
    if (h) h.pulsar(true);
    await EP.anim.espera(110);
    if (gesto.tipo !== 'tocar') {
      await aLoLargo(puntos, ms, (p) => { suceso(objetivo.isConnected ? objetivo : window, 'pointermove', p); if (h) h.poner(local(...p)); });
      await EP.anim.espera(60);
    }
    const fin = puntos[puntos.length - 1];
    suceso(objetivo.isConnected ? objetivo : window, 'pointerup', fin);
    if (h) { h.pulsar(false); EP.anim.espera(250).then(() => h.parar()); }
  }

  EP.gestos = {
    tocar,
    arrastrable(el, o) { el.classList.add('ep-arrastrable'); return arrastrable(el, o); },
    trazo, girar, deslizar, simular,
    // anadidos para la carcasa: bloquear la entrada mientras se juzga
    bloquear(si) { bloqueos = Math.max(0, bloqueos + (si ? 1 : -1)); },
    liberar() { bloqueos = 0; if (levantada) levantada.olvida(); },
    get bloqueado() { return bloqueos > 0; }
  };
})();
