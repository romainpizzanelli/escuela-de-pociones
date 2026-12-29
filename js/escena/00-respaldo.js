// El taller sobre la imagen fija (plan 7.9). Lo sustituye la escena viva de 10-escena.js cuando arranca.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const ANCHO = 864, ALTO = 1872;
  const ENCUADRES = {
    taller: { x: 0, y: 137, w: 864 }, cerca: { x: 275, y: 514, w: 560 }, sapo: { x: 640, y: 860, w: 224 },
    vela: { x: 600, y: 1150, w: 264 }, ventana: { x: 560, y: 250, w: 304 }, caldero: { x: 250, y: 900, w: 500 }
  };
  // lo que no puede quedar fuera en cada encuadre: hasta que alto de la imagen y con cuanto ancho minimo
  const FOCO = { cerca: { abajo: 1200, alto: 640 } };
  const BOCA = [495, 1060];
  const ZONAS = [
    ['sapo', 690, 940, 860, 1075], ['vela', 690, 1270, 780, 1430], ['luna', 690, 420, 820, 560],
    ['hierbas', 20, 190, 340, 500], ['caldero', 320, 1030, 690, 1450]
  ];

  let raiz = null, lienzo, tintado, noche, brillo, remolino, efectos, encima;
  const estado = { cual: 'taller', ventana: null, cam: null, tinte: null, k: 0, noche: 0, vela: 1, luna: 0, estacion: 'otono', angulo: null, pausa: false };
  const g = EP.anim.grupo();

  const juego = () => document.getElementById('juego');
  const talla = () => ({ W: juego().clientWidth, H: juego().clientHeight });

  // encuadre -> transformacion de la imagen: css = t + imagen * s
  function calcula(cual, ventana) {
    const { W, H } = talla();
    const c = typeof cual === 'object' ? cual : ENCUADRES[cual] || ENCUADRES.taller;
    const v = ventana || { y: 0, alto: H };
    let s = W / c.w, y = c.y, x = c.x;
    const foco = FOCO[cual];
    if (foco && ventana) {
      s = Math.max(W / ANCHO, Math.min(s, v.alto / foco.alto));
      x = c.x + c.w / 2 - W / s / 2;
      x = Math.max(0, Math.min(ANCHO - W / s, x));
      y = Math.max(c.y, foco.abajo - v.alto / s);
    }
    return { x: -x * s, y: v.y - y * s, s };
  }

  function coloca(ms) {
    const c = estado.cam = calcula(estado.cual, estado.ventana);
    if (!raiz) return Promise.resolve();
    const pose = { x: c.x, y: c.y, esc: c.s };
    if (!ms || EP.reducido) { g.pose(lienzo, pose); return Promise.resolve(); }
    return g.a(lienzo, pose, { ms, curva: 'suave' });
  }
  const aPantalla = ([x, y]) => {
    const c = estado.cam || calcula(estado.cual, estado.ventana);
    return [c.x + x * c.s, c.y + y * c.s];
  };
  const enImagen = (clase, x, y, w, h, html) => el('div', { class: clase, style: { position: 'absolute', left: x, top: y, width: w, height: h }, html: html || null });

  function construye() {
    raiz = el('div', { class: 'ep-escena' });
    lienzo = enImagen('ep-escena-lienzo', 0, 0, ANCHO, ALTO);
    Object.assign(lienzo.style, { transformOrigin: '0 0' });
    lienzo.append(el('img', { src: 'img/escena.webp', width: ANCHO, height: ALTO, alt: '' }));
    tintado = enImagen('ep-escena-tinte', 362, 1036, 268, 46);
    remolino = enImagen('ep-escena-remolino', 415, 1030, 160, 56,
      '<svg width="160" height="56" viewBox="0 0 160 56" aria-hidden="true"><path d="M22 28C24 12 64 8 84 14C98 19 92 30 76 30" fill="none" stroke="#0A070C" stroke-width="3" stroke-linecap="round"/><path d="M138 28C136 44 96 48 76 42C62 37 68 26 84 26" fill="none" stroke="#0A070C" stroke-width="3" stroke-linecap="round"/></svg>');
    efectos = enImagen('ep-escena-efectos', 0, 0, ANCHO, ALTO);
    lienzo.append(tintado, remolino, efectos);
    noche = el('div', { class: 'ep-escena-noche' });
    brillo = el('div', { class: 'ep-escena-luna' });
    encima = el('div', { class: 'ep-escena-velo' });
    raiz.append(lienzo, noche, brillo, encima);
    EP.capas.fondo.append(raiz);
    pinta();
    coloca(0);
  }

  // deja la imagen en el estado guardado (tambien al tomar el relevo de la escena viva)
  function pinta() {
    if (!raiz) return;
    tintado.style.background = estado.tinte || 'transparent';
    tintado.style.opacity = String(0.6 * estado.k);
    noche.style.opacity = String(0.62 * estado.noche + 0.12 * (1 - estado.vela));
    brillo.style.opacity = String(estado.luna);
    const l = aPantalla([755, 490]);
    brillo.style.transform = `translate(${l[0] - 60}px, ${l[1] - 60}px)`;
    remolino.firstChild.classList.toggle('ep-gira', estado.angulo === null);
    remolino.firstChild.style.transform = estado.angulo === null ? '' : `rotate(${estado.angulo}rad)`;
    raiz.dataset.estacion = estado.estacion;
    raiz.classList.toggle('ep-escena-quieta', estado.pausa);
  }
  const fundido = (capa, hasta, ms) => (raiz ? g.claves(capa, [{ opacity: capa.style.opacity || '0' }, { opacity: String(hasta) }], { ms: ms || 600, curva: 'vaiven' }) : Promise.resolve());

  const burbuja = (x, y, r, color) => {
    const b = enImagen('', x - r, y - r, 2 * r, 2 * r, `<svg width="${2 * r}" height="${2 * r}" viewBox="-12 -12 24 24" style="display:block;overflow:visible" aria-hidden="true"><circle r="10" fill="${color || '#D9C9EC'}" stroke="#0A070C" stroke-width="1.8"/><path d="M-5 -1A5 5 0 0 1 0 -6" stroke="#FBFAFC" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`);
    efectos.append(b);
    return b;
  };
  function sube(x, y, r, dy, ms, espera) {
    const b = burbuja(x, y, r);
    g.pose(b, { esc: 0.2, op: 0 });
    return g.fotogramas(b, [
      { esc: 1, op: 1, y: -dy * 0.55, en: 0.55, curva: 'entrada' }, { esc: 1.1, y: -dy * 0.85, en: 0.82 }, { esc: 1.6, y: -dy, op: 0, en: 1 }
    ], { ms, espera }).then(() => b.remove());
  }
  const colorDe = (c) => (c ? (EP.colores[c] ? EP.colores[c].base : c) : estado.tinte && estado.k ? estado.tinte : '#B79BE0');
  function salpicar({ color, fuerza = 1 } = {}) {
    if (!raiz) return Promise.resolve();
    const tono = colorDe(color), n = 7, ps = [];
    for (let i = 0; i < n; i++) {
      const b = burbuja(BOCA[0] + (i - 3) * 8, BOCA[1] - 8, 8 + (i % 3) * 3, tono);
      ps.push(g.volar(b, { x: (i - 3) * 26 * fuerza, y: 10 - (i % 3) * 8, esc: 0.6 }, { ms: 420 + (i % 3) * 50, alto: (50 + (i % 3) * 34) * fuerza, curva: 'vaiven' }).then(() => b.remove()));
    }
    const onda = enImagen('ep-escena-onda', BOCA[0] - 90, BOCA[1] - 20, 180, 40);
    efectos.append(onda);
    g.pose(onda, { esc: 0.3 });
    g.a(onda, { esc: 1.3, op: 0 }, { ms: 500, curva: 'entrada' }).then(() => onda.remove());
    return Promise.all(ps);
  }
  function eructo() {
    if (!raiz) return Promise.resolve();
    sube(BOCA[0] - 60, BOCA[1], 16, 110, 600, 80);
    sube(BOCA[0] + 70, BOCA[1] - 4, 12, 90, 550, 160);
    return sube(BOCA[0] + 6, BOCA[1] - 10, 54, 190, 750, 0);
  }

  const respaldo = {
    tipo: 'imagen',
    montar() {
      if (!raiz) construye();
      return Promise.resolve();
    },
    camara(cual, { ms = 900, ventana } = {}) {
      estado.cual = cual; estado.ventana = ventana || null;
      const p = coloca(ms);
      pinta();
      return p;
    },
    aPantalla,
    impulso(hueso, fuerza = 1) {
      if (!raiz) return;
      const donde = { sapo: [765, 1000], hierbas: [170, 330], lavanda: [70, 330], bayas: [245, 350], colgante: [300, 350], caldero: [495, 1070], cabeza: [420, 700], punta: [290, 560] }[hueso];
      if (donde) sube(donde[0], donde[1] - 30, 14 * Math.min(2, fuerza), 70, 600, 0);
    },
    eructo,
    salpicar,
    tinte(color, k, { ms = 700 } = {}) {
      estado.tinte = colorDe(color); estado.k = k;
      if (raiz) tintado.style.background = estado.tinte;
      return fundido(tintado || null, 0.6 * k, ms);
    },
    remover(angulo) { estado.angulo = angulo === undefined ? null : angulo; pinta(); },
    noche(k, { ms = 1600 } = {}) { estado.noche = k; return fundido(noche, 0.62 * k + 0.12 * (1 - estado.vela), ms); },
    vela(k, { ms = 1200 } = {}) { estado.vela = k; return fundido(noche, 0.62 * estado.noche + 0.12 * (1 - k), ms); },
    luna(k, { ms = 2000 } = {}) { estado.luna = k; return fundido(brillo, k, ms); },
    abrir({ ms = 1800 } = {}) {
      if (!raiz) return Promise.resolve();
      encima.style.opacity = '1';
      return fundido(encima, 0, ms);
    },
    estacion(nombre) { estado.estacion = nombre; if (raiz) raiz.dataset.estacion = nombre; },
    tocar(x, y) {
      if (!raiz || !estado.cam) return null;
      const c = estado.cam, ix = (x - c.x) / c.s, iy = (y - c.y) / c.s;
      const z = ZONAS.find(([, x0, y0, x1, y1]) => ix >= x0 && ix <= x1 && iy >= y0 && iy <= y1);
      if (!z) return null;
      sube(ix, iy, 16, 90, 700, 0);
      sube(ix + 26, iy + 6, 9, 60, 600, 120);
      return z[0];
    },
    pausa(si) {
      estado.pausa = !!si;
      if (raiz) raiz.classList.toggle('ep-escena-quieta', estado.pausa);
    }
  };

  let viva = null;
  // la escena viva perdio su contexto: la imagen sigue desde el mismo estado
  respaldo.relevo = () => {
    viva = null;
    if (!raiz) construye();
    raiz.style.visibility = '';
    coloca(0);
    pinta();
  };

  // cada llamada va a la escena viva si la hay; el estado se guarda siempre aqui
  const escena = { montar: null, get tipo() { return viva ? viva.tipo : 'imagen'; } };
  const GUARDA = {
    camara: (c, o) => { estado.cual = c; estado.ventana = (o && o.ventana) || null; estado.cam = calcula(c, estado.ventana); },
    tinte: (c, k) => { estado.tinte = colorDe(c); estado.k = k; },
    noche: (k) => { estado.noche = k; }, vela: (k) => { estado.vela = k; }, luna: (k) => { estado.luna = k; },
    estacion: (n) => { estado.estacion = n; }, remover: (a) => { estado.angulo = a === undefined ? null : a; }, pausa: (si) => { estado.pausa = !!si; }
  };
  for (const nombre of ['camara', 'aPantalla', 'impulso', 'eructo', 'salpicar', 'tinte', 'remover', 'noche', 'vela', 'luna', 'abrir', 'estacion', 'tocar', 'pausa']) {
    escena[nombre] = (...a) => {
      if (!viva) return respaldo[nombre](...a);
      if (GUARDA[nombre]) GUARDA[nombre](...a);
      return viva[nombre](...a);
    };
  }
  escena.montar = async () => {
    await respaldo.montar();
    if (EP.escenaViva && !viva && EP.params.get('escena') !== 'imagen') {
      try {
        viva = await EP.escenaViva(respaldo);
        if (viva) raiz.style.visibility = 'hidden';
      } catch (e) {
        viva = null;
        console.warn('escena viva: ' + e.message);
      }
    }
  };
  window.addEventListener('resize', () => { if (!viva && raiz) { coloca(0); pinta(); } });
  EP.escena = escena;
})();
