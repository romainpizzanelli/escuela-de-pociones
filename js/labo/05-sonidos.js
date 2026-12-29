// Los veinte sonidos del laboratorio, hechos con las piezas de EP.sonido. Cortos y bajos, sin ficheros.
(() => {
  'use strict';
  const EP = window.EP;
  const { tono, soplo, filtro } = EP.sonido.piezas;

  // una voz: un oscilador que se desliza por las notas a traves de una boca (paso bajo) que cambia de forma
  function voz(x, t, dur, notas, bocas, pico, { q = 4, lfo = 0, prof = 0, tipo = 'sawtooth', a = 0.03 } = {}) {
    const recorre = (param, lista) => {
      param.setValueAtTime(lista[0] * x.k, t);
      for (let i = 1; i < lista.length; i++) param.linearRampToValueAtTime(lista[i] * x.k, t + dur * i / (lista.length - 1));
    };
    const g = x.c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pico * x.v, t + a);
    g.gain.setValueAtTime(pico * x.v, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    g.connect(x.out);
    const pb = filtro(x.c, g, 'lowpass', bocas[0] * x.k, q);
    recorre(pb.frequency, bocas);
    const o = x.c.createOscillator();
    o.type = tipo;
    recorre(o.frequency, notas);
    o.connect(pb);
    o.start(t);
    o.stop(t + dur + 0.02);
    if (!lfo) return;
    const tiembla = x.c.createOscillator(), cuanto = x.c.createGain();
    tiembla.frequency.value = lfo;
    cuanto.gain.setValueAtTime(prof, t);
    cuanto.gain.linearRampToValueAtTime(prof / 5, t + dur);
    tiembla.connect(cuanto);
    cuanto.connect(o.frequency);
    tiembla.start(t);
    tiembla.stop(t + dur + 0.02);
  }

  const SONIDOS = {
    soplido: (x, t) => soplo(x, t, 0.34, 0.7, { f: 1500, f2: 3200, q: 0.9, a: 0.03 }),
    clinc: (x, t) => {
      tono(x, t, 0.34, 2093, 2093, 0.32, { a: 0.001 });
      tono(x, t, 0.2, 3322, 3322, 0.16, { a: 0.001 });
      tono(x, t + 0.07, 0.24, 2637, 2637, 0.16, { a: 0.001 });
    },
    maraca: (x, t) => {
      soplo(x, t, 0.05, 0.5, { tipo: 'highpass', f: 5200 });
      soplo(x, t + 0.1, 0.07, 0.7, { tipo: 'highpass', f: 4600, a: 0.006, desde: 0.4 });
    },
    muelle: (x, t) => voz(x, t, 0.5, [170, 330, 240, 260, 250], [900, 1600, 900], 0.5, { tipo: 'triangle', lfo: 17, prof: 70, q: 1, a: 0.005 }),
    silbido: (x, t) => { tono(x, t, 0.42, 720, 1650, 0.4, { a: 0.05 }); soplo(x, t, 0.4, 0.12, { f: 1400, f2: 2800, q: 3, a: 0.05 }); },
    caida: (x, t) => tono(x, t, 0.8, 1750, 320, 0.42, { a: 0.04 }),
    dientes: (x, t) => {
      for (let i = 0; i < 5; i++) {
        tono(x, t + i * 0.07, 0.03, i % 2 ? 1500 : 1850, 1100, 0.5, { a: 0.001 });
        soplo(x, t + i * 0.07, 0.02, 0.3, { f: 2600, q: 2, a: 0.001 });
      }
    },
    golpe: (x, t) => { tono(x, t, 0.24, 150, 46, 1, { a: 0.002 }); soplo(x, t, 0.09, 0.5, { tipo: 'lowpass', f: 420, q: 1, a: 0.001 }); },
    inflar: (x, t) => { soplo(x, t, 0.26, 0.6, { f: 500, f2: 1500, q: 1.4, a: 0.05 }); tono(x, t, 0.26, 150, 290, 0.35, { tipo: 'triangle', a: 0.05 }); },
    pedorreta: (x, t) => voz(x, t, 0.5, [118, 96, 84, 70], [520, 900, 420], 0.55, { lfo: 31, prof: 26, q: 3 }),
    achis: (x, t) => { soplo(x, t, 0.3, 1, { f: 2600, f2: 900, q: 0.7 }); tono(x, t, 0.16, 520, 130, 0.6, { tipo: 'triangle' }); },
    pum: (x, t) => {
      soplo(x, t, 0.9, 1.1, { tipo: 'lowpass', f: 1100, f2: 90, q: 0.8, a: 0.003 });
      tono(x, t, 0.7, 110, 32, 1.1, { a: 0.002 });
      soplo(x, t, 0.05, 0.6, { tipo: 'highpass', f: 1800, a: 0.001, desde: 0.6 });
    },
    pop: (x, t) => { tono(x, t, 0.06, 360, 1150, 0.75, { a: 0.002 }); soplo(x, t, 0.02, 0.3, { f: 1800, q: 1.5, a: 0.001 }); },
    crac: (x, t) => [0, 0.035, 0.06, 0.11].forEach((d, i) => {
      soplo(x, t + d, 0.03, 0.55 - 0.08 * i, { f: 2400 - 260 * i, q: 1.6, a: 0.001, desde: 0.2 * i });
      tono(x, t + d, 0.03, 900 - 120 * i, 500, 0.3, { a: 0.001 });
    }),
    mu: (x, t) => voz(x, t, 0.95, [128, 150, 146, 132, 112], [230, 700, 620, 520, 240], 0.6, { q: 5, lfo: 5.5, prof: 3, a: 0.09 }),
    cuac: (x, t) => voz(x, t, 0.17, [330, 300, 235], [1500, 1900, 900], 0.5, { q: 6, lfo: 44, prof: 34, a: 0.006 }),
    gallo: (x, t) => [[0, 0.13, [430, 520]], [0.15, 0.11, [520, 600]], [0.28, 0.13, [600, 560]], [0.43, 0.46, [560, 780, 740, 480]]]
      .forEach(([d, dur, notas]) => voz(x, t + d, dur, notas, [1300, 2400, 1500], 0.42, { q: 5, a: 0.012 })),
    tambor: (x, t) => { tono(x, t, 0.17, 170, 62, 0.95, { a: 0.002 }); soplo(x, t, 0.03, 0.25, { f: 900, q: 1, a: 0.001 }); },
    estira: (x, t) => voz(x, t, 0.5, [95, 150, 210, 265], [700, 1300, 1700], 0.42, { q: 7, lfo: 24, prof: 14 }),
    pio: (x, t) => [0, 0.11].forEach((d) => tono(x, t + d, 0.08, 2500, 3500, 0.34, { a: 0.012 }))
  };

  for (const [nombre, fn] of Object.entries(SONIDOS)) EP.sonido.anadir(nombre, fn);
})();
