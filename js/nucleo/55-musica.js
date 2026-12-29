// Musica de fondo: un vals lento de caja de musica, compuesto para el juego y calculado aqui, sin ficheros.
// Se escribe una vez fuera de linea (57,6 s) y se repite sin corte. Nunca lanza: sin audio no hay musica.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const PULSO = 0.8, COMPAS = PULSO * 3, COLA = 5, VOLUMEN = 0.22;

  const ACORDES = { Am: [45, 57, 60, 64], F: [41, 57, 60, 65], C: [48, 55, 60, 64], G: [43, 55, 59, 62], Dm: [50, 57, 62, 65], E: [40, 56, 59, 64] };
  // por compas: acorde y melodia [pulso, nota MIDI, ...]
  const PARTITURA = [
    ['Am', 0, 76, 2, 81], ['F', 0, 84, 1.5, 83, 2, 81], ['C', 0, 79, 2, 76], ['G', 0, 74],
    ['Dm', 0, 77, 1, 81, 2, 86], ['Am', 0, 84, 2, 81], ['E', 0, 83, 1.5, 81, 2, 80], ['E', 0, 76],
    ['F', 0, 81, 1, 84, 2, 88], ['G', 0, 86, 2, 83], ['Am', 0, 84, 1, 83, 2, 81], ['C', 0, 79],
    ['F', 0, 81, 1.5, 79, 2, 77], ['Dm', 0, 77, 2, 74], ['E', 0, 76, 1, 80, 2, 83], ['Am', 0, 81],
    ['Am', 0, 76, 1, 81, 2, 84], ['F', 0, 81, 2, 77], ['C', 0, 79, 1, 84, 2, 88], ['G', 0, 86],
    ['Dm', 0, 86, 1, 81, 2, 77], ['Am', 0, 76, 2, 72], ['F', 0, 81, 1.5, 84, 2, 81], ['E', 0, 80]
  ];
  const DURA = PARTITURA.length * COMPAS;
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  function escribe(c) {
    const { tono, filtro } = EP.sonido.piezas;
    const sala = c.createGain();
    sala.connect(c.destination);
    // un eco suave que se va oscureciendo
    const eco = c.createDelay(1), vuelve = c.createGain(), manda = c.createGain();
    eco.delayTime.value = PULSO * 0.75; vuelve.gain.value = 0.32; manda.gain.value = 0.3;
    const oscuro = filtro(c, eco, 'lowpass', 1800);
    manda.connect(oscuro); eco.connect(vuelve); vuelve.connect(oscuro); eco.connect(sala);
    const campanas = c.createGain();
    campanas.connect(sala); campanas.connect(manda);
    const colchon = filtro(c, sala, 'lowpass', 900, 0.5);
    const x = (out) => ({ c, out, k: 1, v: 1 });
    const a = EP.azar(23);
    PARTITURA.forEach(([acorde, ...melodia], i) => {
      const t = i * COMPAS + 0.02, notas = ACORDES[acorde];
      tono(x(sala), t, 2.2, hz(notas[0]), hz(notas[0]), 0.2, { a: 0.03 });
      tono(x(sala), t, 1.1, hz(notas[0] + 12), hz(notas[0] + 12), 0.07, { a: 0.02 });
      // el colchon entra y sale despacio, y se cruza con el del compas siguiente
      for (const n of notas.slice(1)) {
        for (const f of [0.998, 1.002]) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'triangle';
          o.frequency.value = hz(n) * f;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.03, t + 0.9);
          g.gain.setValueAtTime(0.03, t + COMPAS - 0.3);
          g.gain.linearRampToValueAtTime(0, t + COMPAS + 0.9);
          o.connect(g); g.connect(colchon);
          o.start(t); o.stop(t + COMPAS + 1);
        }
      }
      [1, 2, 3, 2, 1].forEach((k, j) => {
        const f = hz(notas[k] + 12), s = t + (j + 1) * PULSO / 2 + a.azar() * 0.012;
        tono(x(campanas), s, 0.9, f, f, 0.045 + a.azar() * 0.012, { a: 0.006 });
      });
      for (let j = 0; j < melodia.length; j += 2) {
        const f = hz(melodia[j + 1]), s = t + melodia[j] * PULSO + a.azar() * 0.015;
        tono(x(campanas), s, 2, f, f, 0.14, { a: 0.005 });
        tono(x(campanas), s, 0.7, f * 2, f * 2, 0.035, { a: 0.004 });
        tono(x(campanas), s, 0.18, f * 4, f * 4, 0.014, { a: 0.002 });
      }
    });
  }

  // lo que suena despues del final se suma al principio: asi la vuelta no se nota
  function cierra(c, entero) {
    const r = entero.sampleRate, largo = Math.round(DURA * r), d = entero.getChannelData(0);
    const b = c.createBuffer(1, largo, r), s = b.getChannelData(0);
    s.set(d.subarray(0, largo));
    for (let i = largo; i < d.length; i++) s[i - largo] += d[i];
    return b;
  }
  function compone(c, listo) {
    const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Fuera) return;
    let f;
    // los iPhone antiguos no aceptan menos de 44100
    try { f = new Fuera(1, Math.ceil((DURA + COLA) * 22050), 22050); } catch (e) { f = new Fuera(1, Math.ceil((DURA + COLA) * 44100), 44100); }
    escribe(f);
    f.oncomplete = (ev) => { try { listo(cierra(c, ev.renderedBuffer)); } catch (e) { /* sin musica */ } };
    const p = f.startRendering();
    if (p && p.catch) p.catch(() => {});
  }

  let ctx = null, bucle = null, pidiendo = false, fuente = null, ganancia = null, nivel = 1;
  const activa = () => EP.sonido.activo() && EP.almacen.estado.musica !== false;

  function sube(g, a, seg) {
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(a, t, seg / 3);
  }
  function ajusta() {
    try {
      if (!ctx) return;
      if (!activa()) {
        if (fuente) { sube(ganancia, 0, 0.5); fuente.stop(ctx.currentTime + 1); fuente = null; }
        return;
      }
      if (!bucle) {
        if (!pidiendo) { pidiendo = true; compone(ctx, (b) => { bucle = b; ajusta(); }); }
        return;
      }
      if (!fuente) {
        ganancia = ctx.createGain();
        ganancia.gain.value = 0;
        ganancia.connect(ctx.destination);
        fuente = ctx.createBufferSource();
        fuente.buffer = bucle;
        fuente.loop = true;
        fuente.connect(ganancia);
        fuente.start();
        sube(ganancia, VOLUMEN * nivel, 4);
      } else sube(ganancia, VOLUMEN * nivel, 1.5);
    } catch (e) { /* el juego sigue sin musica */ }
  }

  EP.musica = {
    activa(si) {
      if (si !== undefined) { EP.almacen.guardar((e) => { e.musica = !!si; if (si) e.sonido = true; }); ajusta(); }
      return activa();
    },
    conecta(c) { if (ctx !== c) { ctx = c; ajusta(); } },
    ajusta,
    // mas baja mientras lee y piensa
    nivel(n) { if (n !== nivel) { nivel = n; if (fuente) ajusta(); } },
    get suena() { return !!fuente; },
    dura: DURA,
    // para las pruebas
    ensayar: (c) => new Promise((ok) => compone(c, ok))
  };
})();
