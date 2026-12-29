// Movimiento (plan 7.4). El unico fichero que usa relojes: WAAPI para las poses y un requestAnimationFrame para el resto.
// Pose: { x, y, esc, escX, escY, giro, op }. El elemento que se mueve no lleva ningun otro transform.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  const POSE0 = { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0, op: 1 };
  const poses = new WeakMap();       // elemento -> { pose, anim, conOp }
  const vivas = new Set();           // animaciones en marcha: { anim, el, quieta, prisa, fin }
  const bucles = new Set();          // { fn, vivo, t, grupo }
  let velocidad = 1, manual = false, pausado = false, raf = 0, previo = 0;
  const marcas = [];                 // tiempo gastado por cuadro
  const vistasCss = new WeakSet();

  // ---------------------------------------------------------------- curvas
  const bezier = (x1, y1, x2, y2) => (p) => {
    const b = (t, a, c) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * c + t * t * t;
    let lo = 0, hi = 1, t = p;
    for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (b(t, x1, x2) < p) lo = t; else hi = t; }
    return b(t, y1, y2);
  };
  const resorte = (z) => (t) => {
    const w = z >= 1 ? 6 : 4.6 / z, wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
    return t >= 1 ? 1 : 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  };
  const lineal = (f) => 'linear(' + Array.from({ length: 29 }, (_, i) => f(i / 28).toFixed(3)).join(',') + ')';
  let conLineal = null;
  const FIJAS = {
    pluma: [0.2, 0.7, 0.2, 1], salida: [0.4, 0, 1, 0.6], entrada: [0, 0.55, 0.45, 1], vaiven: [0.42, 0, 0.58, 1]
  };
  const RESORTES = { suave: { z: 0.85, resto: [0.25, 1.05, 0.4, 1] }, gelatina: { z: 0.55, resto: [0.3, 1.5, 0.5, 1] } };
  const textos = {};
  function curva(nombre) {
    if (textos[nombre]) return textos[nombre];
    if (conLineal === null) conLineal = !!(window.CSS && CSS.supports('animation-timing-function', 'linear(0, 1)'));
    const r = RESORTES[nombre];
    if (r) textos[nombre] = conLineal ? lineal(resorte(r.z)) : `cubic-bezier(${r.resto})`;
    else if (FIJAS[nombre]) textos[nombre] = `cubic-bezier(${FIJAS[nombre]})`;
    else return nombre; // cualquier curva css
    return textos[nombre];
  }
  const funcion = (nombre) => (RESORTES[nombre] ? resorte(RESORTES[nombre].z) : FIJAS[nombre] ? bezier(...FIJAS[nombre]) : typeof nombre === 'function' ? nombre : bezier(0.45, 0.05, 0.3, 1));

  // ---------------------------------------------------------------- poses
  const ficha = (el) => {
    let f = poses.get(el);
    if (!f) { f = { pose: { ...POSE0 }, anim: null, conOp: false }; poses.set(el, f); }
    return f;
  };
  const n = (v) => Math.round(v * 1000) / 1000;
  const cadena = (p) => `translate(${n(p.x)}px, ${n(p.y)}px) rotate(${n(p.giro)}deg) scale(${n(p.esc * p.escX)}, ${n(p.esc * p.escY)})`;
  const cuadro = (p, conOp) => (conOp ? { transform: cadena(p), opacity: p.op } : { transform: cadena(p) });

  function escribe(el, f) {
    el.style.transform = cadena(f.pose);
    if (f.conOp) el.style.opacity = f.pose.op === 1 ? '' : String(f.pose.op);
  }

  // lo que se ve ahora mismo; corta la animacion que hubiera
  function visto(el, f) {
    const p = { ...f.pose };
    if (!f.anim) return p;
    const s = getComputedStyle(el);
    if (s.transform && s.transform !== 'none') {
      const m = new DOMMatrix(s.transform);
      const sx = Math.hypot(m.a, m.b), sy = sx ? (m.a * m.d - m.b * m.c) / sx : 0;
      p.x = m.e; p.y = m.f;
      p.giro = sx ? Math.atan2(m.b, m.a) * 180 / Math.PI : f.pose.giro;
      p.esc = Math.sqrt(Math.abs(sx * sy)) || 0.001;
      p.escX = sx / p.esc; p.escY = sy / p.esc;
    }
    if (f.conOp) p.op = parseFloat(s.opacity);
    f.pose = { ...p };
    escribe(el, f);
    suelta(f.anim);
    f.anim = null;
    return p;
  }
  // el destino: las claves que faltan conservan el valor al que iban (o el que tienen si estaba quieto),
  // asi mover una pieza que aun esta creciendo no la deja pequena
  const destino = (seen, previsto, cambios) => ({ ...seen, ...previsto, ...cambios });

  function poseDe(el, cambios) {
    const f = ficha(el);
    const previsto = f.anim ? f.pose : null;
    const seen = visto(el, f);
    f.pose = destino(seen, previsto || seen, cambios);
    if (cambios.op !== undefined) f.conOp = true;
    escribe(el, f);
  }

  // ---------------------------------------------------------------- animaciones
  function registra(anim, el, quieta) {
    const r = { anim, el, quieta, prisa: 1, fin: null };
    anim.playbackRate = velocidad;
    vivas.add(r);
    if (manual || pausado) anim.pause();
    return r;
  }
  function suelta(r, cortada) {
    if (!vivas.delete(r)) return;
    r.anim.cancel();
    if (r.fin && !cortada) r.fin();
  }
  // promesa que se cumple al acabar (o al ser reemplazada por otra llamada)
  function espero(r, alAcabar) {
    return new Promise((hecho) => {
      r.fin = () => { r.fin = null; hecho(); };
      r.anim.finished.then(() => {
        if (!vivas.has(r)) return;
        if (alAcabar) alAcabar();
        vivas.delete(r);
        r.anim.cancel();
        if (r.fin) r.fin();
      }, () => {});
    });
  }
  function lanza(el, f, cuadros, final, { ms, espera = 0, curvaCss = 'linear' }) {
    f.pose = final;
    escribe(el, f);
    const anim = el.animate(cuadros, { duration: ms, delay: espera, easing: curvaCss, fill: 'both' });
    const r = registra(anim, el, false);
    f.anim = r;
    return espero(r, () => { if (f.anim === r) f.anim = null; });
  }

  function mover(el, cambios, { ms = 450, curva: c = 'suave', espera = 0 } = {}) {
    const f = ficha(el);
    const previsto = f.anim ? f.pose : null;
    const seen = visto(el, f);
    const fin = destino(seen, previsto || seen, cambios);
    if (cambios.op !== undefined) f.conOp = true;
    if (EP.reducido) return directo(el, f, seen, fin, espera);
    if (ms <= 0 && espera <= 0) { f.pose = fin; escribe(el, f); return Promise.resolve(); }
    return lanza(el, f, [cuadro(seen, f.conOp), cuadro(fin, f.conOp)], fin, { ms: Math.max(1, ms), espera, curvaCss: curva(c) });
  }
  // movimiento reducido: cambio directo con un fundido de 200 ms
  function directo(el, f, seen, fin, espera) {
    const salto = Math.abs(fin.x - seen.x) + Math.abs(fin.y - seen.y) > 8 || Math.abs(fin.esc - seen.esc) > 0.15 || Math.abs(fin.giro - seen.giro) > 10;
    const fundido = salto || fin.op !== seen.op;
    if (!fundido) { f.pose = fin; escribe(el, f); return Promise.resolve(); }
    f.conOp = true;
    const desde = salto ? 0 : seen.op;
    return lanza(el, f, [cuadro({ ...fin, op: desde }, true), cuadro(fin, true)], fin, { ms: 200, espera });
  }

  function fotogramas(el, lista, { ms = 600, espera = 0 } = {}) {
    const f = ficha(el);
    const seen = visto(el, f);
    let p = { ...seen };
    const cuadros = [];
    if (lista.some((k) => k.op !== undefined)) f.conOp = true;
    if (!lista.length || lista[0].en > 0) cuadros.push({ ...cuadro(seen, f.conOp), offset: 0, easing: curva('vaiven') });
    for (const k of lista) {
      const { en, curva: c, ...cambios } = k;
      p = { ...p, ...cambios };
      // como en css, la curva de un cuadro vale para el tramo que empieza en el
      cuadros.push({ ...cuadro(p, f.conOp), offset: en, easing: curva(c || 'vaiven') });
    }
    if (cuadros[cuadros.length - 1].offset < 1) cuadros.push({ ...cuadro(p, f.conOp), offset: 1 });
    if (EP.reducido) return directo(el, f, seen, p, espera);
    return lanza(el, f, cuadros, p, { ms, espera });
  }

  // vuelo en arco: la cima queda `alto` px por encima de la linea recta
  function volar(el, meta, { ms = 700, alto = 80, curva: c, espera = 0 } = {}) {
    const f = ficha(el);
    const previsto = f.anim ? f.pose : null;
    const seen = visto(el, f);
    const fin = destino(seen, previsto || seen, meta);
    if (EP.reducido) return directo(el, f, seen, fin, espera);
    const e = funcion(c), N = 16, cuadros = [];
    const sentido = Math.sign(fin.x - seen.x), inclina = Math.min(14, Math.abs(fin.x - seen.x) / 10);
    for (let i = 0; i <= N; i++) {
      const t = i / N, k = i === N ? 1 : e(t), q = {};
      for (const clave of Object.keys(POSE0)) q[clave] = seen[clave] + (fin[clave] - seen[clave]) * k;
      const arco = Math.max(0, Math.min(1, k));
      q.y -= alto * 4 * arco * (1 - arco);
      q.giro += sentido * inclina * Math.sin(Math.PI * arco);
      cuadros.push(cuadro(q, f.conOp));
    }
    return lanza(el, f, cuadros, fin, { ms, espera });
  }

  // cambia de padre sin salto: se ve viajar desde donde estaba
  function mudar(el, padre, { antes = null, ms = 450, curva: c = 'gelatina', alto = 0 } = {}) {
    const escala = (e) => (e && e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1) || 1;
    const talla = (e) => [e.offsetWidth || parseFloat(e.getAttribute('width')) || 1, e.offsetHeight || parseFloat(e.getAttribute('height')) || 1];
    const centro = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const f = ficha(el);
    const seen = visto(el, f);
    const k1 = escala(el.parentElement), [w1, h1] = talla(el), c1 = centro(el);
    padre.insertBefore(el, antes);
    f.pose = { ...POSE0, op: seen.op };
    escribe(el, f);
    const k2 = escala(padre), [w2, h2] = talla(el), c2 = centro(el);
    f.pose = {
      ...f.pose, x: (c1[0] - c2[0]) / k2, y: (c1[1] - c2[1]) / k2, giro: seen.giro,
      escX: (w1 * seen.esc * seen.escX * k1) / (w2 * k2), escY: (h1 * seen.esc * seen.escY * k1) / (h2 * k2)
    };
    escribe(el, f);
    // varias mudanzas seguidas: se guarda el z de antes de la primera y se repone al acabar la ultima
    // si los dedos la tienen alzada, lo que se guarda es como estaba antes de alzarla
    const alzada = el.epAlzada;
    if (!el.epMudando) el.epAntes = alzada ? { z: alzada.z, pos: alzada.puesta ? alzada.pos : el.style.position } : { z: el.style.zIndex, pos: el.style.position };
    el.epMudando = (el.epMudando || 0) + 1;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.zIndex = '30';
    const meta = { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0 };
    const p = alto > 0 ? volar(el, meta, { ms, alto, curva: c === 'gelatina' ? undefined : c }) : mover(el, meta, { ms, curva: c });
    return p.then(() => { if (--el.epMudando) return; el.style.zIndex = el.epAntes.z; el.style.position = el.epAntes.pos; });
  }

  // animaciones de clip-path o stroke-dashoffset (trazos que se dibujan); no esta en el contrato, se anade
  function claves(el, cuadros, { ms = 500, espera = 0, curva: c = 'suave' } = {}) {
    const fin = cuadros[cuadros.length - 1];
    const escribeFin = () => { for (const [p, v] of Object.entries(fin)) if (p !== 'offset' && p !== 'easing') el.style[p] = v; };
    escribeFin();
    const anim = el.animate(cuadros, { duration: EP.reducido ? 200 : ms, delay: espera, easing: EP.reducido ? 'linear' : curva(c), fill: 'both' });
    return espero(registra(anim, el, false));
  }

  function espera(ms, { vivo = false } = {}) {
    const anim = new Animation(new KeyframeEffect(null, null, { duration: Math.max(0, ms) }), document.timeline);
    anim.play();
    return espero(registra(anim, null, vivo));
  }

  const cascada = (lista, fn, { paso = 60 } = {}, pausa = espera) =>
    Promise.all(Array.from(lista, (el, i) => pausa(i * paso).then(() => fn(el, i))));

  // ---------------------------------------------------------------- reloj compartido
  function paso(dt) {
    const t0 = performance.now();
    let trabajo = false;
    for (const b of bucles) {
      if (b.vivo && EP.reducido) continue;
      trabajo = true;
      b.t += dt * velocidad;
      b.fn(b.t, dt * velocidad);
    }
    if (trabajo) { marcas.push(performance.now() - t0); if (marcas.length > 1200) marcas.shift(); }
  }
  function tic(ahora) {
    raf = 0;
    const dt = previo ? Math.min(50, ahora - previo) : 16;
    previo = ahora;
    paso(dt);
    sigue();
  }
  function sigue() {
    if (!raf && !manual && !pausado && bucles.size) raf = requestAnimationFrame(tic);
    if (!bucles.size) previo = 0;
  }
  function para() { if (raf) cancelAnimationFrame(raf); raf = 0; previo = 0; }
  function bucle(fn, { vivo = false } = {}) {
    const b = { fn, vivo, t: 0 };
    bucles.add(b);
    sigue();
    return () => { bucles.delete(b); };
  }

  function muelle({ rigidez = 170, roce = 14 } = {}) {
    const m = {
      x: 0, v: 0, meta: 0,
      paso(dt) {
        let resta = Math.min(64, dt) / 1000;
        while (resta > 0) {
          const h = Math.min(resta, 1 / 120);
          m.v += (rigidez * (m.meta - m.x) - roce * m.v) * h;
          m.x += m.v * h;
          resta -= h;
        }
        if (m.quieto) { m.x = m.meta; m.v = 0; }
        return m.x;
      },
      get quieto() { return Math.abs(m.meta - m.x) < 0.01 && Math.abs(m.v) < 0.05; }
    };
    return m;
  }

  // ---------------------------------------------------------------- control
  const css = () => document.getAnimations().filter((a) => !propias().has(a));
  const propias = () => new Set(Array.from(vivas, (r) => r.anim));
  function ritmo() {
    for (const r of vivas) r.anim.playbackRate = velocidad * r.prisa;
    for (const a of css()) a.playbackRate = velocidad;
  }
  function prisa() {
    for (const r of vivas) if (!r.quieta) { r.prisa = 4; r.anim.playbackRate = velocidad * 4; }
  }
  function ponManual(si) {
    manual = !!si;
    if (manual) {
      para();
      for (const r of vivas) r.anim.pause();
      for (const a of css()) { vistasCss.add(a); a.pause(); }
    } else {
      for (const r of vivas) r.anim.play();
      for (const a of css()) a.play();
      sigue();
    }
  }
  const microtareas = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  const adelanta = (a, ms) => {
    const fin = a.effect.getComputedTiming().endTime;
    const t = (a.currentTime || 0) + ms * a.playbackRate;
    if (t >= fin) a.finish(); else a.currentTime = t;
  };
  async function avanza(ms) {
    let resta = ms;
    while (resta > 0) {
      const dt = Math.min(16, resta);
      resta -= dt;
      for (const r of Array.from(vivas)) adelanta(r.anim, dt);
      for (const a of css()) {
        if (!vistasCss.has(a)) { vistasCss.add(a); a.pause(); a.currentTime = 0; } else if (a.playState !== 'finished') adelanta(a, dt);
      }
      paso(dt);
      await microtareas();
    }
  }
  function pausa(si) {
    if (!!si === pausado) return;
    pausado = !!si;
    if (manual) return;
    for (const r of vivas) if (pausado) r.anim.pause(); else r.anim.play();
    for (const a of css()) if (pausado) a.pause(); else if (a.playState === 'paused') a.play();
    if (pausado) para(); else sigue();
  }
  function coste() {
    const o = marcas.slice().sort((a, b) => a - b), k = o.length;
    return { cuadros: k, media: k ? o.reduce((s, v) => s + v, 0) / k : 0, p95: k ? o[Math.floor(k * 0.95)] : 0, max: k ? o[k - 1] : 0 };
  }
  // hay algo moviendose que no sea un adorno continuo (para las pruebas)
  function ocupado() {
    for (const r of vivas) if (!r.quieta) return true;
    for (const b of bucles) if (!b.vivo) return true;
    return css().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime !== Infinity);
  }

  // ---------------------------------------------------------------- grupos
  // Un grupo cancelado se queda donde esta y sus promesas no se cumplen nunca.
  const nunca = () => new Promise(() => {});
  function grupo() {
    const elementos = new Set(), mios = new Set(), esperas = new Set();
    let muerto = false;
    const guarda = (p) => new Promise((r) => { p.then((v) => { if (!muerto) r(v); }); });
    const sobre = (fn) => (el, ...resto) => {
      if (muerto) return nunca();
      elementos.add(el);
      return guarda(fn(el, ...resto));
    };
    const g = {
      pose: (el, p) => { if (!muerto) { elementos.add(el); poseDe(el, p); } },
      a: sobre(mover),
      fotogramas: sobre(fotogramas),
      volar: sobre(volar),
      mudar: sobre(mudar),
      claves: sobre(claves),
      espera: (ms, o) => {
        if (muerto) return nunca();
        const antes = new Set(vivas);
        const p = espera(ms, o);
        for (const r of vivas) if (!antes.has(r)) esperas.add(r);
        return guarda(p);
      },
      cascada: (lista, fn, o) => (muerto ? nunca() : guarda(cascada(lista, fn, o, g.espera))),
      bucle: (fn, o) => {
        if (muerto) return () => {};
        const parar = bucle(fn, o);
        mios.add(parar);
        return parar;
      },
      muelle,
      grupo,
      cancelar() {
        muerto = true;
        for (const parar of mios) parar();
        for (const r of esperas) suelta(r, true);
        for (const el of elementos) { const f = poses.get(el); if (f && f.anim) { f.anim.fin = null; visto(el, f); } }
        elementos.clear();
      }
    };
    return g;
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('animationstart', () => { if (velocidad !== 1) for (const a of css()) a.playbackRate = velocidad; }, true);
  }

  EP.anim = {
    pose: poseDe, a: mover, fotogramas, volar, mudar, cascada, espera, bucle, muelle, grupo, prisa,
    get velocidad() { return velocidad; },
    set velocidad(v) { velocidad = v || 1; ritmo(); },
    manual: ponManual, avanza, pausa, coste,
    // anadidos fuera del contrato
    claves, ocupado, curva,
    parar: (el) => { visto(el, ficha(el)); },
    leer: (el) => ({ ...ficha(el).pose })
  };
})();
