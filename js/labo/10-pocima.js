// Laboratorio: el matraz que cambia a la vista y los sellos del cuaderno (plan 8.2). Caja de dibujo de 200 x 250.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;
  const D = () => EP.datos.labo;

  const T = '#0A070C', P = '#FBFAFC';
  const CUERPO = 'M82 18V90C52 100 28 128 28 160A72 72 0 0 0 172 160C172 128 148 100 118 90V18Z';
  const DENTRO = 'M89 18V95C59 104 36 130 36 160A64 64 0 0 0 164 160C164 130 141 104 111 95V18Z';
  const PIE = 'M50 228q50 12 100 0q12 0 12 10q0 10 -14 11q-48 6 -96 0q-14 -1 -14 -11q0 -10 12 -10Z';
  const SOMBRA = 'M150 96C186 130 180 214 118 236C196 250 214 110 150 96Z';
  const BRILLO = 'M46 148C50 130 60 118 74 110M92 32V74';
  const MARCAS = 'M152 184h9M160 142h-9M138 102h-8';
  const ola = (y) => `M-60 ${y}` + 'q10 -6 20 0t20 0'.repeat(8);
  const SUPERFICIE = [184, 142, 100], FONDO = 226, SUBE = 42, CENTRO = [70, 122, 88], TAM_COSA = 38;

  const estrella4 = (x, y, a) => {
    const k = a * 0.18;
    return `M${x} ${y - a}Q${x + k} ${y - k} ${x + a} ${y}Q${x + k} ${y + k} ${x} ${y + a}Q${x - k} ${y + k} ${x - a} ${y}Q${x - k} ${y - k} ${x} ${y - a}Z`;
  };

  // las trece texturas: y0 = superficie de la capa, y1 = la de debajo
  const CAPAS = {
    lisa: (y0, y1, c) => `<path d="M58 ${y0 + 18}q16 7 34 0M112 ${y0 + 27}q14 6 30 0" stroke="${c.claro}" stroke-width="4" fill="none"/>`,
    lunares: (y0, y1, c, r) => [44, 66, 88, 110, 132, 154].map((x, i) => `<circle cx="${x + r() * 6}" cy="${y0 + 14 + (i % 2) * 15 + r() * 3}" r="${6 + (i % 3) * 1.8}" fill="${c.claro}"/>`).join(''),
    rayas: (y0, y1, c) => [20, 48, 76, 104, 132, 160].map((x) => `<path d="M${x} ${y1 + 4}L${x + 26} ${y0 - 2}h12L${x + 12} ${y1 + 4}Z" fill="${c.oscuro}" opacity=".6"/>`).join(''),
    burbujas: (y0, y1, c, r) => [46, 62, 80, 98, 116, 134, 150].map((x, i) => `<circle cx="${x + r() * 6}" cy="${y0 + 12 + ((i * 11) % 24)}" r="${4 + (i % 3) * 2.2}" fill="none" stroke="${P}" stroke-width="3"/>`).join(''),
    espuma: (y0, y1, c, r) => {
      let d = `M24 ${y0 + 8}`;
      for (let x = 24; x < 176; x += 19) d += `c-2 -${15 + r() * 5} 21 -${15 + r() * 5} 19 0`;
      return `<path d="${d}q-76 12 -152 0Z" fill="${P}" stroke="${T}" stroke-width="3"/>`;
    },
    purpurina: (y0, y1, c, r) => [44, 58, 74, 90, 106, 122, 138, 154].map((x, i) => `<path d="${estrella4(x + r() * 5, y0 + 12 + ((i * 13) % 26), 5 + (i % 3) * 2.4)}" fill="${P}"/>`).join(''),
    grumos: (y0, y1, c) => [50, 76, 104, 130, 150].map((x, i) => `<path d="M${x - 9} ${y0 + 20 + (i % 2) * 10}c0 -9 7 -11 11 -9s9 4 7 10s-6 8 -11 7s-7 -3 -7 -8Z" fill="${c.oscuro}" stroke="${T}" stroke-width="2.4"/>`).join(''),
    hilos: (y0, y1, c) => [48, 70, 92, 114, 136, 156].map((x) => `<path d="M${x} ${y0}c-6 10 7 14 0 24s5 14 0 22" stroke="${c.claro}" stroke-width="4.5" fill="none"/>`).join(''),
    ondas: (y0, y1, c) => [14, 27].map((d) => `<path d="M20 ${y0 + d}q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" stroke="${c.oscuro}" stroke-width="4" fill="none"/>`).join(''),
    cristales: (y0) => [48, 70, 94, 118, 140].map((x, i) => {
      const y = y0 + 22 + (i % 2) * 6, a = 8 + (i % 3) * 2.5;
      return `<path d="M${x} ${y - a}L${x + a * 0.8} ${y}L${x} ${y + a}L${x - a * 0.8} ${y}Z" fill="${P}" stroke="${T}" stroke-width="2.4"/>`;
    }).join(''),
    cuadros: (y0, y1, c) => {
      let d = '';
      for (let i = 0; i < 8; i++) d += `M${26 + i * 19} ${y0 + 8 + (i % 2) * 15}h19v15h-19Z`;
      return `<path d="${d}" fill="${c.oscuro}" opacity=".7"/>`;
    },
    pelos: (y0, y1, c, r) => {
      let d = '';
      for (let i = 0; i < 16; i++) d += `M${30 + i * 9.4} ${y0 + 6}q${-3 + r() * 6} -9 ${-5 + r() * 10} -${13 + r() * 7}`;
      return `<path d="${d}" stroke="${T}" stroke-width="3" fill="none"/><path d="M52 ${y0 + 20}q3 7 -2 12M84 ${y0 + 16}q4 7 0 13M118 ${y0 + 21}q-3 7 2 12M146 ${y0 + 15}q4 6 0 12" stroke="${c.oscuro}" stroke-width="3" fill="none"/>`;
    },
    huecos: (y0) => [54, 84, 116, 146].map((x, i) => `<circle cx="${x}" cy="${y0 + 21 + (i % 2) * 4}" r="${9 + (i % 2) * 3}" fill="${P}" stroke="${T}" stroke-width="2.4" stroke-dasharray="5 4"/>`).join('')
  };

  // el liquido de la capa i (0 = la primera que entro) en un color
  function liquido(i, cosa, color) {
    const c = EP.colores[color], y0 = SUPERFICIE[i], y1 = i ? SUPERFICIE[i - 1] : FONDO;
    if (color === 'arcoiris') {
      return c.lista.map((tono, k) => `<path d="${ola(y0 + k * 7)}V260H-60Z" fill="${tono}"/>`).join('') +
        (cosa.capa === 'rayas' ? '' : CAPAS[cosa.capa](y0, y1, c, EP.trazo.rnd(97 + i * 13))) +
        `<path d="${ola(y0)}" fill="none" stroke="${T}" stroke-width="3"/>`;
    }
    return `<path d="${ola(y0)}V260H-60Z" fill="${c.base}"/>` + CAPAS[cosa.capa](y0, y1, c, EP.trazo.rnd(97 + i * 13)) +
      `<path d="${ola(y0)}" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // base y oscuro cambiados: el "color" de un matraz con una sola cosa
  const alReves = (i, cosa) => {
    const c = EP.colores[cosa.color];
    if (cosa.color === 'arcoiris') return liquido(i, cosa, 'arcoiris');
    return `<path d="${ola(SUPERFICIE[i])}V260H-60Z" fill="${c.oscuro}"/>` +
      CAPAS[cosa.capa](SUPERFICIE[i], i ? SUPERFICIE[i - 1] : FONDO, { base: c.oscuro, oscuro: c.base, claro: c.claro }, EP.trazo.rnd(97 + i * 13)) +
      `<path d="${ola(SUPERFICIE[i])}" fill="none" stroke="${T}" stroke-width="3"/>`;
  };

  let serie = 0;
  const svg = (clase, w, h, html) => el('svg', { class: clase, width: w, height: h, viewBox: '0 0 200 250', 'aria-hidden': 'true', html: html || '' });

  // ---------------------------------------------------------------- el dibujo del frasco, con sus capas
  function frasco(tam, con) {
    const id = 'lab-clip-' + (++serie);
    const s = svg('lab-m-svg', tam, tam * 1.25);
    s.innerHTML = `<defs><clipPath id="${id}"><path d="${DENTRO}"/></clipPath></defs>` +
      `<path d="${PIE}" fill="#B79BE0" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
      '<g fill="#0A070C"><circle cx="58" cy="240" r="2"/><circle cx="80" cy="244" r="2"/><circle cx="104" cy="243" r="2"/><circle cx="126" cy="245" r="2"/><circle cx="146" cy="239" r="2"/></g>' +
      `<path d="${CUERPO}" fill="${P}"/>`;
    const dentro = el('g', { 'clip-path': `url(#${id})` });
    const sombra = el('path', { d: SOMBRA, fill: '#1B1030', opacity: 0.2 });
    dentro.append(sombra);
    const borde = el('g', { html: `<rect x="71" y="7" width="58" height="14" rx="6" fill="${P}" stroke="${T}" stroke-width="4.4"/>` });
    s.append(dentro, el('g', { html:
      `<path d="${CUERPO}" fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="${BRILLO}" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="${MARCAS}" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>` }), borde);
    const capas = [];
    const anade = (cosaId) => {
      const i = capas.length;
      if (i > 2) return null;
      const cosa = D().ingredientes[cosaId];
      const g = el('g', { data: { capa: cosaId } }), agua = el('g', { class: 'lab-m-agua', html: liquido(i, cosa, cosa.color) }), flota = el('g', { class: 'lab-m-flota' });
      const d = EP.ui.dibujo(cosa.dibujo, { tam: TAM_COSA });
      d.setAttribute('x', CENTRO[i] - TAM_COSA / 2);
      d.setAttribute('y', SUPERFICIE[i] - 6);
      flota.append(d);
      g.append(agua, flota);
      // la ultima en entrar se dibuja la primera: la primera queda encima de todas
      dentro.prepend(g);
      const capa = { i, id: cosaId, cosa, g, agua, flota };
      capas.push(capa);
      return capa;
    };
    con.forEach(anade);
    return { svg: s, capas, anade, borde };
  }

  // ---------------------------------------------------------------- las cosas pequenas que saltan
  const trozo = (tam, html, vista = '-10 -10 20 20') => el('svg', { width: tam, height: tam, viewBox: vista, 'aria-hidden': 'true', html });
  const enTinta = `stroke="${T}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  function bit(tipo, color, tam) {
    const c = EP.colores[color] || EP.colores.morado;
    switch (tipo) {
      case 'chispas': return trozo(tam, `<path d="${estrella4(0, 0, 8.6)}" fill="#F4B92E" ${enTinta}/>`);
      case 'copos': return EP.ui.dibujo('copo', { tam, color: 'cielo' });
      case 'burbujas': return trozo(tam, `<circle r="7.4" fill="${P}" ${enTinta}/><path d="M-4 -1Q-3 -4 0 -4.4" fill="none" stroke="#8F7C99" stroke-width="1.6"/>`);
      case 'polvo': return trozo(tam, `<path d="M-7 3c-4 -5 1 -10 5 -7c1 -6 10 -5 9 1c5 0 5 8 -1 8c-3 4 -10 3 -13 -2Z" fill="#E0C3A8" ${enTinta}/>`);
      case 'gotas': return trozo(tam, `<path d="M0 -8.4C3.5 -3 6 0 6 3a6 6 0 0 1 -12 0C-6 0 -3.5 -3 0 -8.4Z" fill="${c.base}" ${enTinta}/>`);
      case 'humo': return trozo(tam, `<path d="M-7 3c-4 -5 1 -10 5 -7c1 -6 10 -5 9 1c5 0 5 8 -1 8c-3 4 -10 3 -13 -2Z" fill="${P}" ${enTinta}/>`);
      case 'pelos': return trozo(tam, `<path d="M-4 8Q-8 -4 -2 -9Q-2 -3 1 -2Q3 -8 8 -8Q4 -3 4 8Z" fill="${c.base}" ${enTinta}/>`);
      case 'notas': return EP.ui.dibujo('nota', { tam });
      case 'estrellas': return EP.ui.dibujo('estrella', { tam, color: 'amarillo' });
      case 'olor': return trozo(tam * 1.5, '<path d="M0 9q-6 -5 0 -9t0 -9" fill="none" stroke="#6A931B" stroke-width="2.8" stroke-linecap="round"/>');
      case 'brillos': return trozo(tam, `<path d="${estrella4(0, 0, 8.6)}" fill="${P}" ${enTinta}/>`);
      default: return null;
    }
  }

  // ---------------------------------------------------------------- las formas de los sintomas, sobre el cristal
  const MECHAS = [[80, 8, -16], [100, 6, 4], [120, 8, 18], [72, 98, -46], [54, 112, -44], [39, 132, -62], [30, 154, -82], [128, 98, 46], [146, 112, 44], [161, 132, 62], [170, 154, 82]];
  const MECHA = `<path d="M-8 3Q-10 -14 -3 -25Q0 -14 4 -11Q6 -20 12 -23Q11 -8 9 4Z" fill="#9A6236" stroke="${T}" stroke-width="3.4" stroke-linejoin="round"/>`;
  const ASA = 'M80 91C58 99 39 116 31 142q9 2 12 -7q8 3 11 -8q9 2 11 -9q10 0 15 -9Z';
  const NIEVE = `<g fill="${P}" stroke="#1F5F8F" stroke-width="3.4" stroke-linejoin="round"><path d="M70 10Q70 -5 84 -1Q92 -10 104 -4Q118 -10 122 0Q133 0 130 10Z"/><path fill="#DDF1FD" stroke-width="3" d="M73 21l5 25 7 -25M87 21l5 15 5 -15M98 21l7 32 6 -32M114 21l5 18 6 -18"/><path d="${ASA}"/><path transform="matrix(-1 0 0 1 200 0)" d="${ASA}"/></g>`;
  const ARCOS = ['M146 2q8 10 0 20', 'M158 -7q14 19 0 38', 'M170 -16q20 28 0 56'];
  const GOTAS = Array.from({ length: 8 }, (_, i) => {
    const a = (-150 + 17 * i) * Math.PI / 180, d = 44 + (i % 3) * 14;
    return { x: 100 + d * Math.cos(a), y: 4 + d * Math.sin(a), r: 4 + (i % 3) };
  });
  const BURBUJAS_GAS = [[92, -16, 11], [112, -34, 7], [104, -54, 4.5]];
  const CHICLE = `<circle cx="100" cy="-16" r="27" fill="#F07BB0" stroke="${T}" stroke-width="4"/><path d="M84 -22Q88 -34 100 -36" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round"/>`;
  const PUM = `<path d="M20 190q-12 -6 0 -14t0 -14M180 190q12 -6 0 -14t0 -14" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`;
  const CONTORNO = 'M82 18V90C52 100 28 128 28 160A72 72 0 0 0 172 160C172 128 148 100 118 90V18';

  function sonar(nombre, tono, volumen) {
    if (EP.sonido) EP.sonido.toca(nombre, tono === undefined && volumen === undefined ? undefined : { tono, volumen });
  }

  // ---------------------------------------------------------------- el matraz
  function matraz({ tam = 200, con = [], vivo = true } = {}) {
    const u = tam / 200, alto = tam * 1.25;
    const caja = el('div', { class: 'lab-matraz', style: { width: tam, height: alto, '--u': u.toFixed(3) + 'px' } });
    const copias = el('div', { class: 'lab-m-copias' });
    const cuerpo = el('div', { class: 'lab-m-cuerpo' });
    const vida = el('div', { class: 'lab-m-vida' });
    const cristal = el('div', { class: 'lab-m-cristal' });
    const delante = el('div', { class: 'lab-m-delante' });
    const sale = el('div', { class: 'lab-m-sale' });
    let F = frasco(tam, con);
    cristal.append(F.svg);
    vida.append(cristal, delante);
    cuerpo.append(vida);
    caja.append(copias, cuerpo, sale);

    let grupo = EP.anim.grupo();   // lo que se mueve ahora
    let pendiente = [];            // promesas que hay que cumplir si se corta
    let sintomaAhora = null, despierto = !!vivo, idle = null, vueltaColor = 0, deColor = false;
    const listaCon = con.slice();

    const corta = () => {
      grupo.cancelar();
      grupo = EP.anim.grupo();
      for (const f of pendiente.splice(0)) f();
    };
    // una promesa que se cumple al terminar la accion o al cortarla otra
    const accion = (fn) => new Promise((hecho) => {
      let ya = false;
      const fin = () => { if (!ya) { ya = true; hecho(); } };
      pendiente.push(fin);
      fn(grupo, fin);
    });

    // ----- vida en reposo: solo css sobre cajas html
    const IDLES = ['aire', 'salto', 'fuego', 'frio', 'pelo', 'baile', 'chicle', 'pum', 'doble'];
    let colorEspera = null;
    function idleQuita() {
      for (const n of IDLES) caja.classList.remove('lab-i-' + n);
      idle = null;
      if (colorEspera) { colorEspera.cancelar(); colorEspera = null; }
    }
    function idlePon(nombre) {
      idleQuita();
      idle = nombre;
      if (!despierto || EP.reducido || !nombre) return;
      caja.classList.add('lab-i-' + nombre);
      if (nombre === 'gas') particulas();
      if (nombre === 'color') {
        colorEspera = EP.anim.grupo();
        const g = colorEspera;
        const paso = () => g.espera(2000, { vivo: true }).then(() => { if (caja.isConnected) { rota(++vueltaColor); paso(); } });
        paso();
      }
    }
    function particulas() {
      sale.replaceChildren();
      const ultima = listaCon.length && D().ingredientes[listaCon[listaCon.length - 1]];
      const tipo = sintomaAhora === 'gas' ? 'burbujas' : ultima && ultima.sale;
      if (!despierto || EP.reducido || !tipo) return;
      const color = ultima ? ultima.color : 'menta';
      for (let i = 0; i < 4; i++) {
        const b = bit(tipo, color, Math.max(10, (12 + (i % 2) * 3) * u));
        if (!b) return;
        const h = el('div', { class: 'lab-m-particula', style: { left: (100 + (i % 2 ? 9 : -9)) * u - 9 * u, top: -6 * u, animationDelay: (i * 0.9 - 3.6) + 's', animationDuration: (sintomaAhora === 'gas' ? 1.6 : 3.6) + 's' } }, b);
        sale.append(h);
      }
    }
    function vivoSi(si) {
      despierto = !!si;
      caja.classList.toggle('lab-despierto', despierto && !EP.reducido);
      const n = idle;
      idleQuita(); idle = n;
      if (despierto) idlePon(n);
      particulas();
    }

    // ----- colores
    function rota(paso) {
      const n = F.capas.length;
      for (const c of F.capas) {
        const de = F.capas[((c.i - paso) % n + n) % n].cosa;
        c.agua.innerHTML = n === 1 ? (paso % 2 ? alReves(0, c.cosa) : liquido(0, c.cosa, c.cosa.color)) : liquido(c.i, c.cosa, de.color);
      }
      deColor = paso % Math.max(2, n) !== 0;
    }
    const colorNormal = () => { if (deColor) { for (const c of F.capas) c.agua.innerHTML = liquido(c.i, c.cosa, c.cosa.color); deColor = false; } };

    // ----- reposo
    function limpia() {
      delante.replaceChildren();
      copias.replaceChildren();
      colorNormal();
      vueltaColor = 0;
    }
    function descansa(g, ms = 120) {
      g.a(cuerpo, { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0 }, { ms, curva: 'vaiven' });
      g.a(cristal, { op: 1 }, { ms, curva: 'vaiven' });
      g.a(F.borde, { escX: 1, escY: 1 }, { ms, curva: 'vaiven' });
    }
    function quieta() {
      corta(); idleQuita(); sintomaAhora = null; limpia();
      F.borde.style.transformOrigin = '100px 14px';
      particulas();
      return accion((g, fin) => {
        descansa(g);
        g.espera(EP.reducido ? 0 : 125).then(fin);
      });
    }

    // ----- echar una cosa
    const posicion = () => {
      // la caja contra la que se mueve lo que vuela
      const marco = caja.closest('.ep-pantalla') || caja;
      const juego = document.getElementById('juego').getBoundingClientRect();
      const m = marco.getBoundingClientRect(), r = caja.getBoundingClientRect();
      const k = r.width / tam || 1;
      return { marco, dx: juego.left - m.left, dy: juego.top - m.top, x: r.left - m.left, y: r.top - m.top, k };
    };

    function salpica(g, cosa) {
      const tipo = cosa.suelta === 'humo' ? 3 : 7;
      for (let i = 0; i < tipo; i++) {
        const b = bit(cosa.suelta, cosa.color, Math.max(10, (10 + (i % 3) * 4) * Math.max(0.9, u)));
        if (!b) break;
        const lado = (i - (tipo - 1) / 2) / ((tipo - 1) / 2 || 1);
        const h = el('div', { class: 'lab-m-bit', style: { left: 100 * u - 9, top: 7 * u - 9 } }, b);
        sale.append(h);
        g.pose(h, { esc: 0.6 });
        g.volar(h, { x: lado * 68 * u + (i % 2) * 5, y: 14 * u + (i % 3) * 12 * u, esc: 1.1, giro: lado * 70 }, { ms: 520, alto: (34 + (i % 3) * 15) * u, curva: 'linear' }).then(() => h.remove());
        // la opacidad va en la caja de dentro: en la misma cortaria el vuelo
        g.a(b, { op: 0 }, { ms: 140, espera: 380, curva: 'salida' });
      }
    }

    function entraCapa(g, capa) {
      g.pose(capa.agua, { y: SUBE });
      g.pose(capa.flota, { y: SUBE });
      g.a(capa.agua, { y: 0 }, { ms: 600, curva: 'gelatina' });
      g.a(capa.flota, { y: 0 }, { ms: 600, espera: 60, curva: 'gelatina' });
    }

    // el viaje de la cosa hasta el cuello, segun como cae
    async function viaje(g, pieza, cosa, p0, pos) {
      const nx = pos.x + 100 * u * pos.k, borde = pos.y + 7 * u * pos.k;
      const a = [nx, borde - 30];
      const P0 = (x, y, extra) => Object.assign({ x: x - p0[0], y: y - p0[1] }, extra);
      const dentro = (extra) => P0(nx, borde + 10, Object.assign({ esc: 0.3 }, extra));
      const sobre = P0(nx, borde - 20);
      // primero un brinco hasta encima de la boca
      let desde = p0;
      if (Math.hypot(p0[0] - a[0], p0[1] - a[1]) > 40) {
        await g.volar(pieza, P0(a[0], a[1]), { ms: 150, alto: 30, curva: 'linear' });
        desde = a;
      }
      const d = P0(desde[0], desde[1]);
      switch (cosa.cae) {
        case 'bota': {
          await g.a(pieza, sobre, { ms: 110, curva: 'salida' });
          sonar('toque', 1.2);
          await g.fotogramas(pieza, [
            { escX: 1.2, escY: 0.8, y: sobre.y + 6, en: 0.18 },
            { x: sobre.x + 24, y: sobre.y - 26, escX: 0.94, escY: 1.08, en: 0.55, curva: 'salida' },
            { x: sobre.x + 40, y: sobre.y - 16, escX: 1, escY: 1, en: 1 }], { ms: 130 });
          await g.volar(pieza, dentro(), { ms: 150, alto: 22, curva: 'linear' });
          break;
        }
        case 'gotea': {
          await g.a(pieza, { x: d.x + 16, y: d.y - 2, giro: -130 }, { ms: 130, curva: 'vaiven' });
          for (let i = 0; i < 3; i++) {
            const gota = el('div', { class: 'lab-m-bit', style: { left: nx - 7 - 4 * i, top: borde - 30 } }, bit('gotas', cosa.color, 14));
            pos.marco.append(gota);
            g.pose(gota, { op: 0 });
            g.fotogramas(gota, [{ op: 1, en: 0.1 }, { y: 36, x: 4 * i, en: 1, curva: 'salida' }], { ms: 110, espera: i * 30 }).then(() => gota.remove());
          }
          await g.espera(140);
          await g.a(pieza, dentro({ giro: -180 }), { ms: 120, curva: 'salida' });
          break;
        }
        case 'asoma': {
          await g.a(pieza, P0(nx, borde - 22), { ms: 60, curva: 'vaiven' });
          g.claves(pieza, [{ clipPath: 'inset(-20% -20% -20% -20%)' }, { clipPath: 'inset(-20% -20% 50% -20%)' }], { ms: 100, curva: 'vaiven' });
          await g.a(pieza, P0(nx, borde + 1), { ms: 100, curva: 'vaiven' });
          await g.fotogramas(pieza, [{ giro: -9, en: 0.35 }, { giro: 9, en: 0.7 }, { giro: 0, en: 1 }], { ms: 120 });
          await g.a(pieza, P0(nx, borde + 22, { esc: 0.3 }), { ms: 120, curva: 'salida' });
          break;
        }
        case 'flota': {
          const paso = (k) => d.y + (dentro().y - d.y) * k;
          await g.fotogramas(pieza, [
            { x: sobre.x - 14, y: paso(0.2), giro: -24, en: 0.26 },
            { x: sobre.x + 14, y: paso(0.45), giro: 22, en: 0.55 },
            { x: sobre.x - 8, y: paso(0.66), giro: -14, en: 0.8 },
            Object.assign(dentro({ giro: 0 }), { en: 1 })], { ms: 390 });
          break;
        }
        case 'gira':
          await g.a(pieza, dentro({ giro: 540 }), { ms: 360, curva: 'linear' });
          break;
        case 'pesa':
          await g.a(pieza, { x: d.x, y: d.y - 6, escX: 1.12, escY: 1.12 }, { ms: 90, curva: 'entrada' });
          await g.a(pieza, dentro({ escX: 0.9, escY: 1.2 }), { ms: 110, curva: 'salida' });
          break;
        case 'huye':
          await g.volar(pieza, P0(nx - 40, borde - 26, { giro: -18 }), { ms: 140, alto: 24, curva: 'linear' });
          await g.fotogramas(pieza, [{ escX: 1.14, escY: 0.86, en: 0.4 }, { escX: 1, escY: 1, en: 1 }], { ms: 90 });
          await g.volar(pieza, dentro({ giro: 30 }), { ms: 150, alto: 36, curva: 'linear' });
          break;
        default:
          await g.a(pieza, { x: d.x, y: d.y - 8 }, { ms: 80, curva: 'entrada' });
          await g.a(pieza, dentro({ giro: 20 }), { ms: 160, curva: 'salida' });
      }
    }

    function echar(id, { desde, alCaer } = {}) {
      if (F.capas.length >= 3) return Promise.resolve();
      const cosa = D().ingredientes[id];
      corta(); idleQuita(); colorNormal(); vueltaColor = 0;
      // lo que hubiera se queda dibujado: si el resultado no cambia, sigue ahi
      delante.querySelectorAll('.lab-m-fantasma').forEach((x) => x.remove());
      listaCon.push(id);
      return accion(async (g, fin) => {
        descansa(g, 140);
        if (EP.reducido) {
          const capa = F.anade(id);
          g.pose(capa.g, { op: 0 });
          g.a(capa.g, { op: 1 }, { ms: 200 });
          if (alCaer) alCaer();
          await g.espera(240);
          fin();
          return;
        }
        const pos = posicion();
        const p0 = desde ? [desde[0] + pos.dx, desde[1] + pos.dy] : [pos.x + 100 * u * pos.k, pos.y + 7 * u * pos.k - 34];
        const pieza = el('div', { class: 'lab-m-vuela', style: { left: p0[0] - 24, top: p0[1] - 24 } }, EP.ui.dibujo(cosa.dibujo, { tam: 48, color: cosa.color === 'arcoiris' ? undefined : cosa.color }));
        pos.marco.append(pieza);
        // si se corta a medias, la capa queda puesta y la pieza se quita
        let caida = false;
        pendiente.push(() => { pieza.remove(); if (!caida) { caida = true; F.anade(id); } });
        await viaje(g, pieza, cosa, p0, pos);
        pieza.remove();
        await g.espera(40);
        caida = true;
        const capa = F.anade(id);
        entraCapa(g, capa);
        if (alCaer) alCaer();
        salpica(g, cosa);
        const k = cosa.cae === 'pesa' ? 2 : 1;
        g.fotogramas(cuerpo, [
          { escX: 1 + 0.08 * k, escY: 1 - 0.07 * k, y: 0, en: 0.22 },
          { escX: 1 - 0.035 * k, escY: 1 + 0.04 * k, y: k === 2 ? -4 : 0, en: 0.55 },
          { escX: 1, escY: 1, y: 0, en: 1 }], { ms: 320 });
        await g.espera(270);
        particulas();
        fin();
      });
    }

    // ----- sintomas
    const dentroDe = (html) => { const s = svg('lab-m-extra', tam, alto, html); delante.append(s); return s; };
    const trozoDelante = (clase, html) => { const d = el('div', { class: 'lab-m-pieza ' + clase }, svg('', tam, alto, html)); delante.append(d); return d; };
    function llama() {
      const d = EP.ui.dibujo('fuego', { tam: 56 });
      for (const [k, v] of Object.entries({ x: 72, y: -52, width: 56, height: 72 })) d.setAttribute(k, v);
      ['#F28A2E', '#E2483D', '#F4B92E', '#E2483D', '#F4B92E'].forEach((v, i) => d.style.setProperty('--t' + (i + 1), v));
      const caj = el('div', { class: 'lab-m-pieza lab-m-llama', style: { transformOrigin: `${100 * u}px ${20 * u}px` } }, svg('', tam, alto));
      caj.firstChild.append(d);
      const envuelve = el('div', { class: 'lab-m-pieza', style: { transformOrigin: `${100 * u}px ${20 * u}px` } }, caj);
      delante.append(envuelve);
      return envuelve;
    }
    function mechas() {
      const s = dentroDe(MECHAS.map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})"><g class="lab-m-mecha">${MECHA}</g></g>`).join(''));
      s.classList.add('lab-m-pelos');
      return Array.from(s.querySelectorAll('.lab-m-mecha'));
    }
    function copia(k, dx) {
      const c = frasco(tam, listaCon);
      const d = el('div', { class: 'lab-m-copia' }, el('div', { class: 'lab-m-bota' }, c.svg));
      copias.append(d);
      return { el: d, meta: { x: dx * tam, esc: k } };
    }
    const humo = (g, puntos, t = 22, ms = 620) => puntos.forEach(([x, y, dx, dy], i) => {
      const h = el('div', { class: 'lab-m-bit', style: { left: x * u - t / 2, top: y * u - t / 2 } }, bit('humo', 'perla', t));
      sale.append(h);
      g.pose(h, { esc: 0.3, op: 0 });
      g.fotogramas(h, [{ op: 1, esc: 0.9, en: 0.2 }, { x: dx * u * 0.7, y: dy * u * 0.7, esc: 1.2, en: 0.65 }, { x: dx * u, y: dy * u, esc: 0.7, op: 0, en: 1 }], { ms, espera: i * 90 }).then(() => h.remove());
    });

    // cada sintoma: monta su forma quieta; si anima, la hace aparecer moviendose y devuelve cuando acaba
    const bajo = () => { const m = EP.medidas(); return m.alto - m.arriba - m.abajo < 600; };
    const SINTOMA = {
      aire(g, k, anima) {
        const y = -Math.min(bajo() ? 20 : 34, 24 * u * k);
        if (!anima) return g.a(cuerpo, { y, giro: 4 }, { ms: 0 });
        sonar('silbido');
        humo(g, [[74, 250, -30, 14], [126, 250, 30, 14], [100, 254, 0, 20]], Math.max(16, 24 * u));
        return g.fotogramas(cuerpo, [
          { y: 4, escY: 0.96, escX: 1.03, en: 0.1 },
          { y: y * 1.2, escY: 1.04, escX: 0.97, giro: 5 * k, en: 0.4 },
          { y: y * 0.9, escX: 1, escY: 1, giro: -5 * k, en: 0.65 },
          { y: y * 1.06, giro: 3, en: 0.85 }, { y, giro: 0, en: 1 }], { ms: 1150 });
      },
      salto(g, k, anima) {
        const tope = bajo() ? 24 : 60;
        const h = [18, 30, 14].map((v) => Math.min(tope, v * k * Math.max(0.85, u)));
        if (!anima) return g.a(cuerpo, { y: -Math.min(tope, 24 * u), escX: 0.95, escY: 1.06 }, { ms: 0 });
        const lista = [];
        const t = [[0.06, 0.18, 0.3], [0.36, 0.51, 0.66], [0.72, 0.82, 0.92]];
        for (let i = 0; i < 3; i++) {
          lista.push({ y: 0, escX: 1 + 0.1 * k, escY: 1 - 0.12 * k, en: t[i][0] });
          lista.push({ y: -h[i], escX: 0.95, escY: 1.07, en: t[i][1], curva: 'salida' });
          lista.push({ y: 0, escX: 1, escY: 1, en: t[i][2], curva: 'entrada' });
          g.espera(1150 * t[i][0]).then(() => sonar('muelle', 1 + i * 0.12));
        }
        lista.push({ escX: 1.08, escY: 0.9, en: 0.96 }, { escX: 1, escY: 1, en: 1 });
        return g.fotogramas(cuerpo, lista, { ms: 1150 });
      },
      fuego(g, k, anima) {
        const f = llama();
        if (!anima) return null;
        sonar('soplido', 0.8);
        g.pose(f, { esc: 0.3 });
        g.fotogramas(cuerpo, [{ escX: 1.06, escY: 0.94, en: 0.1 }, { escX: 0.96, escY: 1.05, en: 0.25 }, { escX: 1, escY: 1, en: 0.45 }, { escX: 1.05, escY: 0.95, en: 0.6 }, { escX: 1, escY: 1, en: 1 }], { ms: 1100 });
        return g.fotogramas(f, [{ esc: 1.2 * k, en: 0.2 }, { esc: 0.8, en: 0.45 }, { esc: 1.2 * k, en: 0.7 }, { esc: 0.8 * k, en: 0.86 }, { esc: Math.min(1.2, k), en: 1 }], { ms: 1100 });
      },
      frio(g, k, anima) {
        const s = dentroDe(NIEVE);
        if (!anima) return null;
        sonar('dientes');
        g.pose(s, { op: 0 });
        s.style.transformOrigin = '50% 4%';
        g.pose(s, { op: 0, escY: 0.3 });
        g.a(s, { op: 1, escY: 1 }, { ms: 700, curva: 'vaiven' });
        const copos = [[18, 40], [170, 24], [40, -6], [182, 100]];
        copos.forEach(([x, y], i) => {
          const h = el('div', { class: 'lab-m-bit', style: { left: x * u - 9, top: y * u - 9 } }, bit('copos', 'cielo', Math.max(13, 18 * u)));
          sale.append(h);
          g.pose(h, { op: 0 });
          g.fotogramas(h, [{ op: 1, en: 0.15 }, { x: (i % 2 ? -8 : 8), y: 40 * u, giro: 90, op: 1, en: 0.75 }, { x: 0, y: 56 * u, giro: 130, op: 0, en: 1 }], { ms: 800, espera: i * 100 }).then(() => h.remove());
        });
        const d = 2 * k, lista = [];
        for (let i = 1; i < 14; i++) lista.push({ x: i % 2 ? d : -d, en: i * 0.05 });
        lista.push({ x: 0, en: 0.72 }, { x: 0, en: 1 });
        return g.fotogramas(cuerpo, lista, { ms: 1000 });
      },
      pelo(g, k, anima) {
        const m = mechas();
        if (!anima) return null;
        sonar('pop');
        m.forEach((x) => g.pose(x, { esc: 0 }));
        g.fotogramas(cuerpo, [{ escX: 0.95, escY: 1.05, en: 0.15 }, { escX: 1.05, escY: 0.96, en: 0.4 }, { escX: 1, escY: 1, en: 1 }], { ms: 600 });
        return Promise.all(m.map((x, i) => g.fotogramas(x, [{ esc: 1.2 * k, en: 0.55 }, { esc: Math.min(1.18, k), en: 1 }], { ms: 360, espera: i * 25 }).then(() => sonar('pop', 1 + (i % 5) * 0.15, 0.5)))).then(() => g.espera(300));
      },
      gigante(g, k, anima) {
        const s = bajo() ? [1.09, 1.05, 1.12, 1.09] : [1.12, 1.08, k > 1 ? 1.2 : 1.16, k > 1 ? 1.14 : 1.1];
        if (!anima) return g.a(cuerpo, { esc: s[0] }, { ms: 0 });
        sonar('estira');
        return g.fotogramas(cuerpo, [{ esc: 0.94, escY: 0.95, en: 0.1 }, { esc: s[0], escY: 1, en: 0.36 }, { esc: s[1], en: 0.55 }, { esc: s[2], en: 0.8 }, { esc: s[3], en: 1 }], { ms: 1100 });
      },
      mini(g, k, anima) {
        const fin = k > 1 ? 0.76 : 0.86;
        if (!anima) return g.a(cuerpo, { esc: 0.8 }, { ms: 0 });
        sonar('pop', 1.6);
        humo(g, [[40, 110, -20, -12], [160, 110, 20, -12]], Math.max(16, 22 * u));
        return g.fotogramas(cuerpo, [{ esc: 1.08, en: 0.15 }, { esc: fin - 0.06, en: 0.45 }, { esc: fin, en: 0.66 }, { esc: fin - 0.06, en: 0.85 }, { esc: fin, en: 1 }], { ms: 900 });
      },
      estornudo(g, k, anima) {
        const s = dentroDe(GOTAS.map((o) => `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})"><g class="lab-m-gota"><circle r="${o.r}" fill="#9CCB3B" stroke="${T}" stroke-width="2.6"/></g></g>`).join(''));
        if (!anima) return g.a(cuerpo, { escX: 1.12, escY: 0.86 }, { ms: 0 });
        const gotas = Array.from(s.querySelectorAll('.lab-m-gota'));
        gotas.forEach((x) => g.pose(x, { op: 0 }));
        const hop = -12 * k;
        return (async () => {
          await g.a(cuerpo, { escX: 0.96, escY: 1.07 }, { ms: 300, curva: 'vaiven' });
          await g.espera(160);
          sonar('achis', 1.5);
          gotas.forEach((x, i) => {
            const o = GOTAS[i];
            g.pose(x, { x: (100 - o.x), y: (4 - o.y), op: 1 });
            const meta = { x: (o.x - 100) * (k - 1), y: (o.y - 4) * (k - 1) };
            g.fotogramas(x, [Object.assign({ en: 0.36, curva: 'vaiven' }, meta), { op: 1, en: 0.7 }, Object.assign({ op: 0, en: 1 }, meta)], { ms: 720 });
          });
          await g.fotogramas(cuerpo, [{ escX: 1.14 * k - (k - 1), escY: 0.86, y: 0, en: 0.14 }, { escX: 0.95, escY: 1.06, y: hop, en: 0.5 }, { escX: 1.08, escY: 0.93, y: 0, en: 0.75 }, { escX: 1, escY: 1, y: 0, en: 1 }], { ms: 520 });
        })();
      },
      baile(g, k, anima) {
        if (!anima) return g.a(cuerpo, { giro: -9 }, { ms: 0 });
        const a = 8 * k, h = -8 * k;
        const lista = [];
        for (let i = 0; i < 4; i++) {
          lista.push({ giro: i % 2 ? a : -a, y: h, escX: 0.98, escY: 1.03, en: (i + 0.5) / 4.4 });
          lista.push({ y: 0, escX: 1.06, escY: 0.94, en: (i + 1) / 4.4 });
        }
        lista.push({ giro: 0, escX: 1, escY: 1, en: 1 });
        sonar('maraca'); g.espera(440).then(() => sonar('maraca', 1.2));
        [[24, 50], [176, 40], [150, -10]].forEach(([x, y], i) => {
          const h2 = el('div', { class: 'lab-m-bit', style: { left: x * u - 10, top: y * u - 10 } }, bit('notas', 'morado', Math.max(18, 24 * u)));
          sale.append(h2);
          g.pose(h2, { op: 0, esc: 0.4 });
          g.fotogramas(h2, [{ op: 1, esc: 1.1, en: 0.2 }, { y: -24 * u, giro: i % 2 ? 16 : -16, en: 0.75 }, { y: -34 * u, op: 0, en: 1 }], { ms: 560, espera: i * 260 }).then(() => h2.remove());
        });
        return g.fotogramas(cuerpo, lista, { ms: 970 });
      },
      gas(g, k, anima) {
        const s = dentroDe(BURBUJAS_GAS.map(([x, y, r]) => `<g transform="translate(${x} ${y})"><g class="lab-m-gota"><circle r="${r}" fill="${P}" stroke="${T}" stroke-width="3.4"/></g></g>`).join(''));
        if (!anima) return g.a(cuerpo, { escX: 1.1, escY: 0.95 }, { ms: 0 });
        const b = Array.from(s.querySelectorAll('.lab-m-gota'));
        b.forEach((x) => g.pose(x, { op: 0 }));
        return (async () => {
          await g.a(cuerpo, { escX: 1 + 0.1 * k, escY: 1 - 0.05 * k }, { ms: 260, curva: 'vaiven' });
          await g.espera(120);
          sonar('eructo', 1.5);
          g.fotogramas(cuerpo, [{ escX: 0.93, escY: 1.07, en: 0.25 }, { escX: 1.04, escY: 0.97, en: 0.6 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 });
          humo(g, [[88, 2, -30, -24], [112, 2, 30, -24]], Math.max(16, 26 * u * k));
          await Promise.all(b.map((x, i) => {
            g.pose(x, { y: -BURBUJAS_GAS[i][1], esc: 0.3, op: 1 });
            return g.a(x, { y: 0, esc: 1 }, { ms: 430, espera: i * 130, curva: 'entrada' });
          }));
          await g.espera(120);
          await Promise.all(b.map((x) => g.a(x, { esc: 1.5, op: 0 }, { ms: 140, curva: 'salida' })));
        })();
      },
      chicle(g, k, anima) {
        const t = trozoDelante('lab-m-globo', CHICLE);
        t.style.transformOrigin = `${100 * u}px ${11 * u}px`;
        if (!anima) return null;
        g.pose(t, { esc: 0.05 });
        sonar('burbuja', 0.6);
        return (async () => {
          await g.fotogramas(t, [{ esc: 0.6, en: 0.3 }, { esc: 0.52, en: 0.45 }, { esc: Math.min(1.45, 1.15 * k), en: 0.92 }, { esc: Math.min(1.5, 1.2 * k), en: 1 }], { ms: 800 });
          sonar('pop');
          await g.a(t, { esc: Math.min(1.8, 1.55 * k), op: 0 }, { ms: 80, curva: 'linear' });
          g.pose(t, { esc: 0.1, op: 1 });
          g.fotogramas(cuerpo, [{ escX: 1.07, escY: 0.94, en: 0.3 }, { escX: 1, escY: 1, en: 1 }], { ms: 300 });
          await g.a(t, { esc: 0.55 }, { ms: 300, curva: 'gelatina' });
        })();
      },
      pum(g, k, anima) {
        dentroDe(PUM);
        if (!anima) return g.a(cuerpo, { x: 2 }, { ms: 0 });
        const lista = [];
        for (let i = 1; i < 18; i++) {
          const d = Math.min(3, 1 + i * 0.17) * k;
          lista.push({ x: i % 2 ? d : -d, giro: i % 2 ? 1.2 : -1.2, en: i * 0.042 });
        }
        lista.push({ x: 0, giro: 0, en: 0.8 }, { x: 0, escX: 1.08, escY: 0.93, en: 0.88 }, { x: 0, escX: 1, escY: 1, en: 1 });
        [0, 300, 520].forEach((t, i) => g.espera(t).then(() => sonar('tambor', 1 + i * 0.2)));
        g.espera(640).then(() => humo(g, [[92, 4, -34, -34], [112, 4, 30, -46]], Math.max(20, 30 * u * k), 560));
        return g.fotogramas(cuerpo, lista, { ms: 900 });
      },
      voz(g, k, anima) {
        const s = dentroDe(ARCOS.map((d) => `<path class="lab-m-arco" d="${d}" fill="none" stroke="${T}" stroke-width="4.6" stroke-linecap="round"/>`).join(''));
        F.borde.style.transformOrigin = '100px 14px';
        const arcos = Array.from(s.children);
        if (!anima) return g.a(F.borde, { escX: 1.25, escY: 0.8 }, { ms: 0 });
        arcos.forEach((a) => g.pose(a, { op: 0 }));
        sonar(k > 1 ? 'gallo' : 'mu');
        g.fotogramas(cuerpo, [{ escX: 0.96, escY: 1.05, en: 0.1 }, { escX: 1.05, escY: 0.96, en: 0.3 }, { escX: 0.97, escY: 1.03, en: 0.55 }, { escX: 1.04, escY: 0.97, en: 0.75 }, { escX: 1, escY: 1, en: 1 }], { ms: 1100 });
        g.fotogramas(F.borde, [{ escX: 1.25 * k, escY: 0.8, en: 0.14 }, { escX: 1, escY: 1, en: 0.3 }, { escX: 1.25 * k, escY: 0.8, en: 0.46 }, { escX: 1, escY: 1, en: 0.62 }, { escX: 1.3 * k, escY: 0.75, en: 0.8 }, { escX: 1, escY: 1, en: 1 }], { ms: 1100 });
        return Promise.all(arcos.map((a, i) => {
          a.style.transformOrigin = '130px 12px';
          g.pose(a, { esc: 0.6, op: 0 });
          return g.fotogramas(a, [{ esc: 1, op: 1, en: 0.3 }, { esc: 1.02, op: 1, en: 0.8 }, { esc: 1, op: 1, en: 1 }], { ms: 500, espera: 80 + i * 250 });
        }));
      },
      invisible(g, k, anima) {
        const s = dentroDe(`<path d="${CONTORNO}" fill="none" stroke="#8F7C99" stroke-width="4" stroke-dasharray="9 8"/>`);
        s.classList.add('lab-m-fantasma');
        if (!anima) return g.a(cristal, { op: 0.16 }, { ms: 0 });
        g.pose(s, { op: 0 });
        g.a(s, { op: 1 }, { ms: 300, espera: 600 });
        sonar('brillo');
        return g.fotogramas(cristal, [{ op: 0.12, en: 0.3 }, { op: 0.6, en: 0.55 }, { op: 0.12, en: 0.78 }, { op: k > 1 ? 0.2 : 0.35, en: 1 }], { ms: 1150 });
      },
      color(g, k, anima) {
        if (!anima) { rota(1); return null; }
        return (async () => {
          for (let i = 1; i <= 4; i++) {
            rota(++vueltaColor);
            sonar('coger', 0.9 + i * 0.18);
            g.fotogramas(cuerpo, [{ escX: 1 + 0.06 * k, escY: 1 - 0.05 * k, en: 0.3 }, { escX: 1, escY: 1, en: 1 }], { ms: 240 });
            await g.espera(280);
          }
          // con las capas como al principio no se veria nada: se quedan corridas un sitio
          rota(++vueltaColor);
          await g.espera(40);
        })();
      },
      doble(g, k, anima) {
        const c = [copia(0.62, -0.42)];
        if (k > 1) c.push(copia(0.5, 0.4));
        if (!anima) { c.forEach((x) => g.pose(x.el, x.meta)); return null; }
        sonar('pop');
        g.fotogramas(cuerpo, [{ escX: 1.14, escY: 0.92, en: 0.2 }, { escX: 0.94, escY: 1.05, en: 0.5 }, { escX: 1, escY: 1, en: 1 }], { ms: 520 });
        return Promise.all(c.map((x, i) => {
          g.pose(x.el, { x: 0, esc: x.meta.esc * 0.8 });
          return g.a(x.el, x.meta, { ms: 800, espera: 120 + i * 200, curva: 'gelatina' });
        })).then(() => g.espera(150));
      }
    };

    function sintoma(final, repetido) {
      const igual = !!repetido && final === sintomaAhora;
      const k = repetido ? 1.25 : 1;
      corta(); idleQuita();
      const habia = !!sintomaAhora;
      sintomaAhora = null;
      return accion(async (g, fin) => {
        if (!igual && habia) {
          descansa(g);
          limpia();
          await g.espera(EP.reducido ? 0 : 120);
        } else {
          // se queda lo dibujado y vuelve a montarse, mas grande
          limpia();
        }
        sintomaAhora = final;
        particulas();
        const hecho = SINTOMA[final] && SINTOMA[final](g, k, !EP.reducido);
        if (EP.reducido) { await g.espera(900); fin(); return; }
        await (hecho || g.espera(600));
        idlePon(final);
        fin();
      });
    }

    function vaciar() {
      corta(); idleQuita(); sintomaAhora = null; limpia(); sale.replaceChildren();
      listaCon.length = 0;
      return accion(async (g, fin) => {
        descansa(g, 100);
        sonar('remover');
        if (EP.reducido) {
          F.capas.forEach((c) => g.a(c.g, { op: 0 }, { ms: 200 }));
          await g.espera(220);
        } else {
          F.capas.forEach((c) => g.fotogramas(c.g, [{ y: 34, en: 0.3 }, { y: 80, en: 0.62 }, { y: 142, en: 1 }], { ms: 700 }));
          // estos cuadros sustituyen a los de descansa: tienen que bajar y enderezar el matraz ellos tambien
          g.fotogramas(cuerpo, [{ x: 0, y: 0, giro: 0, esc: 1, escX: 1.05, escY: 0.95, en: 0.16 }, { escX: 1, escY: 1, en: 0.33 }, { escX: 1.05, escY: 0.95, en: 0.5 }, { escX: 1, escY: 1, en: 0.66 }, { escX: 1.05, escY: 0.95, en: 0.82 }, { escX: 1, escY: 1, en: 1 }], { ms: 700 });
          await g.espera(480);
          sonar('burbuja');
          await g.espera(230);
        }
        for (const c of F.capas.splice(0)) c.g.remove();
        fin();
      });
    }

    caja.classList.toggle('lab-despierto', despierto && !EP.reducido);
    particulas();
    return {
      el: caja, tam, boca: [tam / 2, tam * 0.07],
      get con() { return listaCon.slice(); },
      get ocupado() { return pendiente.length > 0; },
      echar, sintoma, vaciar, quieta, vivo: vivoSi,
      // la forma quieta de un sintoma, sin moverse: para volver a la mesa o dar la vuelta al telefono
      muestra(final) {
        corta(); idleQuita(); limpia();
        sintomaAhora = final;
        if (!EP.reducido) {
          // lo que se queda despues de moverse
          if (['aire', 'gigante', 'mini', 'invisible'].includes(final)) SINTOMA[final](grupo, 1, false);
          if (['fuego', 'frio', 'pelo', 'doble', 'chicle'].includes(final)) SINTOMA[final](grupo, 1, false);
          if (final === 'aire') grupo.pose(cuerpo, { giro: 0 });
          if (final === 'mini') grupo.pose(cuerpo, { esc: 0.86 });
          if (final === 'gigante') grupo.pose(cuerpo, { esc: bajo() ? 1.09 : 1.1 });
          if (final === 'invisible') grupo.pose(cristal, { op: 0.35 });
          if (final === 'chicle') { const t = delante.querySelector('.lab-m-globo'); if (t) grupo.pose(t, { esc: 0.55 }); }
        } else if (SINTOMA[final]) SINTOMA[final](grupo, 1, false);
        particulas();
        idlePon(final);
      }
    };
  }

  // ---------------------------------------------------------------- el sello de un final
  function sello(final, { tam = 84, hallado = true } = {}) {
    const s = el('svg', { class: 'lab-sello', width: tam, height: tam, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
    if (!hallado) {
      s.innerHTML = `<circle cx="50" cy="50" r="45" fill="${P}" stroke="#8F7C99" stroke-width="4" stroke-dasharray="9 7"/>`;
      s.append(el('text', { x: 50, y: 68, 'text-anchor': 'middle', 'font-family': 'Almendra', 'font-weight': 700, 'font-size': 52, fill: '#8F7C99', text: '?' }));
      return s;
    }
    const f = D().finales[final], c = EP.colores[f.color];
    s.innerHTML = `<circle cx="50" cy="50" r="46" fill="${c.claro}" stroke="${T}" stroke-width="4"/><circle cx="50" cy="50" r="38" fill="none" stroke="${T}" stroke-width="2" stroke-dasharray="6 5"/>`;
    const d = EP.ui.dibujo(f.sello, { tam: 56, color: f.color === 'arcoiris' ? undefined : f.color });
    d.setAttribute('x', 22); d.setAttribute('y', 22);
    s.append(d);
    return s;
  }

  L.matraz = matraz;
  L.sello = sello;
})();
