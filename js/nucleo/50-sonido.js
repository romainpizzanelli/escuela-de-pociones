// Sonido (plan 7.10): todo calculado con WebAudio, sin ficheros y sin voz (la musica, en 55-musica.js). Bajo y corto.
// Nunca lanza: sin audio, o con el sonido apagado, no pasa nada.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  const MAESTRO = 0.2, REPITE = 0.04;
  let ctx = null, salida = null;
  const ultimos = {};
  const ruidos = new WeakMap();

  // limitador suave y despues la ganancia maestra (asi su compensacion no sube el volumen final)
  function cadena(c) {
    const g = c.createGain();
    g.gain.value = MAESTRO;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -6;
    lim.knee.value = 6;
    lim.ratio.value = 12;
    lim.attack.value = 0.003;
    lim.release.value = 0.2;
    lim.connect(g);
    g.connect(c.destination);
    return lim;
  }
  // un segundo y medio de ruido blanco, siempre el mismo
  function ruido(c) {
    let b = ruidos.get(c);
    if (!b) {
      b = c.createBuffer(1, Math.ceil(c.sampleRate * 1.5), c.sampleRate);
      const d = b.getChannelData(0), a = EP.azar(11);
      for (let i = 0; i < d.length; i++) d[i] = a.azar() * 2 - 1;
      ruidos.set(c, b);
    }
    return b;
  }

  // sube en `a` segundos hasta `pico` y se apaga del todo al final de `dur`
  function sobre(c, destino, t, pico, a, dur) {
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pico, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, pico * 0.002), t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.01);
    g.connect(destino);
    return g;
  }
  function filtro(c, destino, tipo, f, q = 0.7) {
    const n = c.createBiquadFilter();
    n.type = tipo;
    n.frequency.value = f;
    n.Q.value = q;
    n.connect(destino);
    return n;
  }
  // un tono que puede deslizarse de f a f2
  function tono(x, t, dur, f, f2, pico, { tipo = 'sine', a = 0.004, destino = x.out } = {}) {
    const o = x.c.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(f * x.k, t);
    if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2 * x.k, t + dur);
    o.connect(sobre(x.c, destino, t, pico * x.v, a, dur));
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function soplo(x, t, dur, pico, { tipo = 'bandpass', f = 1000, f2 = f, q = 0.8, a = 0.004, desde = 0 } = {}) {
    const s = x.c.createBufferSource();
    s.buffer = ruido(x.c);
    const n = filtro(x.c, sobre(x.c, x.out, t, pico * x.v, a, dur), tipo, f * x.k, q);
    n.frequency.setValueAtTime(f * x.k, t);
    if (f2 !== f) n.frequency.exponentialRampToValueAtTime(f2 * x.k, t + dur);
    s.connect(n);
    s.start(t, desde);
    s.stop(t + dur + 0.02);
  }
  // marimba: la fundamental y un armonico alto que se va enseguida
  function marimba(x, t, f, pico = 0.55, dur = 0.42) {
    tono(x, t, dur, f, f, pico);
    tono(x, t, dur * 0.22, f * 3.93, f * 3.93, pico * 0.22, { a: 0.002 });
  }

  const SONIDOS = {
    toque: (x, t) => { tono(x, t, 0.05, 620, 430, 0.7, { a: 0.001 }); soplo(x, t, 0.025, 0.35, { f: 2200, q: 2, a: 0.001 }); },
    coger: (x, t) => tono(x, t, 0.09, 330, 560, 0.7, { a: 0.008 }),
    soltar: (x, t) => tono(x, t, 0.11, 480, 260, 0.7, { a: 0.008 }),
    bien: (x, t) => { marimba(x, t, 659); marimba(x, t + 0.11, 880); },
    muybien: (x, t) => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => marimba(x, t + i * 0.1, f, 0.45, i === 3 ? 0.7 : 0.4)),
    // redondo y gracioso: sierra muy tapada, que cae y tiembla un poco
    eructo: (x, t) => {
      const pb = filtro(x.c, x.out, 'lowpass', 520 * x.k, 3);
      pb.frequency.setValueAtTime(380, t);
      pb.frequency.linearRampToValueAtTime(720, t + 0.12);
      pb.frequency.exponentialRampToValueAtTime(240, t + 0.38);
      const o = x.c.createOscillator(), lfo = x.c.createOscillator(), prof = x.c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(110 * x.k, t);
      o.frequency.exponentialRampToValueAtTime(70 * x.k, t + 0.38);
      lfo.frequency.value = 24;
      prof.gain.value = 9;
      lfo.connect(prof);
      prof.connect(o.frequency);
      o.connect(sobre(x.c, pb, t, 0.8 * x.v, 0.025, 0.38));
      o.start(t); lfo.start(t);
      o.stop(t + 0.4); lfo.stop(t + 0.4);
    },
    burbuja: (x, t) => tono(x, t, 0.07, 300, 900, 0.7, { a: 0.012 }),
    // gota con su eco corto
    gota: (x, t) => [[0, 0.55], [0.11, 0.2], [0.22, 0.07]].forEach(([d, p]) => tono(x, t + d, 0.09, 900, 500, p)),
    pagina: (x, t) => soplo(x, t, 0.26, 0.8, { f: 800, f2: 3000, q: 1.1, a: 0.09 }),
    puntada: (x, t) => { tono(x, t, 0.05, 190, 120, 0.8, { a: 0.002 }); soplo(x, t + 0.04, 0.14, 0.22, { f: 3200, f2: 2000, q: 2.5, a: 0.04 }); },
    tijera: (x, t) => [0, 0.085].forEach((d, i) => { soplo(x, t + d, 0.03, 0.35, { tipo: 'highpass', f: 3000, a: 0.001, desde: 0.3 * i }); tono(x, t + d, 0.025, 2100, 1600, 0.18, { a: 0.001 }); }),
    // liquido grave: ruido tapado y dos burbujas sordas
    remover: (x, t) => {
      soplo(x, t, 0.4, 0.9, { tipo: 'lowpass', f: 320, f2: 620, q: 5, a: 0.13, desde: 0.5 });
      tono(x, t + 0.07, 0.09, 180, 330, 0.18, { a: 0.02 });
      tono(x, t + 0.21, 0.08, 240, 420, 0.13, { a: 0.02 });
    },
    corcho: (x, t) => { tono(x, t, 0.09, 720, 190, 0.9, { a: 0.002 }); soplo(x, t, 0.035, 0.4, { f: 1400, q: 1.5, a: 0.001 }); },
    brillo: (x, t) => [1568, 1976, 2349, 2637].forEach((f, i) => tono(x, t + i * 0.065, 0.28, f, f, 0.17)),
    viento: (x, t) => soplo(x, t, 1, 0.55, { f: 320, f2: 700, q: 0.9, a: 0.45 }),
    campanita: (x, t) => { tono(x, t, 1.2, 1318, 1318, 0.34); tono(x, t, 0.8, 2637, 2637, 0.12); },
    moneda: (x, t) => [[0, 1760], [0.085, 2349]].forEach(([d, f]) => { tono(x, t + d, 0.2, f, f, 0.3, { a: 0.001 }); tono(x, t + d, 0.1, f * 1.48, f * 1.48, 0.12, { a: 0.001 }); })
  };

  const azar = EP.azar(5);
  function suena(c, destino, nombre, t, { volumen = 1, tono: alto = 1 } = {}) {
    // cada vez un poco distinto (3 %)
    const k = alto * (0.97 + azar.azar() * 0.06);
    SONIDOS[nombre]({ c, out: destino, k, v: 1.4 * Math.max(0, Math.min(1.2, volumen)) }, t);
  }

  function activo(si) {
    if (si !== undefined && EP.almacen) EP.almacen.guardar((e) => { e.sonido = !!si; });
    if (si !== undefined && EP.musica) EP.musica.ajusta();
    return !EP.almacen || !EP.almacen.estado || EP.almacen.estado.sonido !== false;
  }

  EP.sonido = {
    toca(nombre, opciones) {
      try {
        if (!ctx || ctx.state !== 'running' || !SONIDOS[nombre] || !activo()) return;
        const t = ctx.currentTime;
        const clave = nombre + ':' + ((opciones && opciones.tono) || 1);
        if (ultimos[clave] !== undefined && t - ultimos[clave] < REPITE) return;
        ultimos[clave] = t;
        suena(ctx, salida, nombre, t + 0.005, opciones);
      } catch (e) { /* el juego sigue sin sonido */ }
    },
    activo,
    // el codigo de arranque la llama en cada pointerup y click: el telefono solo deja sonar despues de un toque
    desbloquear() {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        if (!ctx) {
          ctx = new Audio();
          salida = cadena(ctx);
        }
        if (ctx.state !== 'running') {
          const r = ctx.resume();
          if (r && r.catch) r.catch(() => {});
          // iOS pide que suene algo dentro del mismo toque
          const s = ctx.createBufferSource();
          s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
          s.connect(ctx.destination);
          s.start(0);
        }
        if (EP.musica) EP.musica.conecta(ctx);
      } catch (e) { ctx = null; }
    },
    // con el juego escondido no suena nada; al volver, si el telefono no deja, lo abre el primer toque
    dormir(si) {
      try { const r = ctx && (si ? ctx.suspend() : ctx.resume()); if (r && r.catch) r.catch(() => {}); } catch (e) { /* nada */ }
    },
    nombres: Object.keys(SONIDOS),
    // el laboratorio anade los suyos con las mismas piezas
    piezas: { tono, soplo, marimba, filtro, sobre },
    anadir(nombre, fn) { if (!SONIDOS[nombre]) EP.sonido.nombres.push(nombre); SONIDOS[nombre] = fn; },
    // para las pruebas: escribe un sonido en un contexto fuera de linea
    ensayar(c, nombre, opciones) { suena(c, cadena(c), nombre, 0.005, opciones); }
  };
})();
