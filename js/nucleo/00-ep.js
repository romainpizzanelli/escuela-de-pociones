// Nucleo: colores, elementos, texto, azar, medidas, capas y pantallas (plan 7.3).
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  const tono = (base, oscuro, claro) => ({ base, oscuro, claro });
  EP.colores = {
    menta: tono('#35D6A0', '#179C72', '#A9F0D6'), cielo: tono('#4FB3F0', '#1F7FBE', '#BFE3FB'),
    azul: tono('#3F7FE0', '#2456A8', '#B5CFF6'), rojo: tono('#E2483D', '#A92B22', '#F7BDB8'),
    naranja: tono('#F28A2E', '#B95F10', '#FBD3AE'), amarillo: tono('#F4B92E', '#B98208', '#FBE3A6'),
    rosa: tono('#F07BB0', '#B94A7E', '#FBCFE1'), lima: tono('#9CCB3B', '#6A931B', '#DCEDB2'),
    turquesa: tono('#25C2C9', '#118389', '#AEEBEE'), granate: tono('#C23B6B', '#8A1F47', '#EFB4C8'),
    perla: tono('#F3EFD9', '#CFC79E', '#FBF8EA'), verde: tono('#3FA65A', '#26753B', '#BFE6C8'),
    morado: tono('#8B3FC6', '#5D2590', '#DDBDF2'), marron: tono('#9A6236', '#6B4020', '#E0C3A8')
  };
  const arco = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado'].map((n) => EP.colores[n].base);
  EP.colores.arcoiris = { base: arco[0], oscuro: arco[5], claro: EP.colores.amarillo.claro, lista: arco };

  EP.params = new URLSearchParams(location.search);
  EP.reducido = EP.params.get('reducido') === '1' || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------------------------------------------------------------- elementos
  const SVG = 'http://www.w3.org/2000/svg';
  const ETIQUETAS_SVG = new Set('svg g path circle ellipse rect line polyline polygon text tspan defs use clipPath stop linearGradient'.split(' '));
  function el(etiqueta, atributos, ...hijos) {
    const e = ETIQUETAS_SVG.has(etiqueta) ? document.createElementNS(SVG, etiqueta) : document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributos || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'style' && typeof v === 'object') {
        for (const [p, x] of Object.entries(v)) {
          if (p.startsWith('--')) e.style.setProperty(p, x); else e.style[p] = typeof x === 'number' && !/^(opacity|zIndex|flex|fontWeight|lineHeight|flexGrow|order)$/.test(p) ? x + 'px' : x;
        }
      } else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'data') for (const [p, x] of Object.entries(v)) e.dataset[p] = x;
      else if (k === 'aria') for (const [p, x] of Object.entries(v)) e.setAttribute('aria-' + p, x);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos.flat()) if (h !== undefined && h !== null && h !== false) e.append(h);
    return e;
  }
  EP.el = el;

  const escapa = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  EP.texto = (cadena, valores) => escapa(cadena)
    .replace(/\*([^*]+)\*/g, '<b>$1</b>')
    .replace(/\{(\w+)\}/g, (todo, k) => (valores && valores[k] !== undefined ? escapa(valores[k]) : todo));

  // ---------------------------------------------------------------- azar con semilla (mulberry32)
  EP.azar = (semilla) => {
    let s = semilla >>> 0;
    const azar = () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const entero = (a, b) => a + Math.floor(azar() * (b - a + 1));
    return {
      azar,
      entero,
      uno: (lista) => lista[entero(0, lista.length - 1)],
      baraja: (lista) => {
        const c = lista.slice();
        for (let i = c.length - 1; i > 0; i--) { const j = entero(0, i); [c[i], c[j]] = [c[j], c[i]]; }
        return c;
      }
    };
  };

  // ---------------------------------------------------------------- pantalla
  const juego = () => document.getElementById('juego');
  EP.medidas = () => {
    const j = juego(), s = getComputedStyle(j);
    const ancho = j.clientWidth, alto = j.clientHeight;
    return { ancho, alto, corta: alto < 740, arriba: parseFloat(s.paddingTop) || 0, abajo: parseFloat(s.paddingBottom) || 0 };
  };

  EP.capas = {};
  for (const n of ['fondo', 'pantalla', 'etapa', 'viga', 'ritual', 'aviso', 'mano', 'transicion']) {
    Object.defineProperty(EP.capas, n, { enumerable: true, get: () => document.getElementById('capa-' + n) });
  }

  EP.mecanicas = {};
  EP.pantallas = {};
  EP.mecanica = (id, def) => { EP.mecanicas[id] = def; };
  EP.pantalla = (id, def) => { EP.pantallas[id] = def; };

  let actual = null; // { id, def, capa, datos }
  EP.pantallaActual = () => actual;
  // transiciones: 'hoja' (la pagina que se va gira sobre el lomo), 'sobre' (la nueva llega girando), 'fundido', 'ninguna'
  const GIRO = (g) => `perspective(1400px) rotateY(${g}deg)`;
  function gira(capa, de, a, ms, curva) {
    const sombra = el('div', { class: 'p-sombra' });
    capa.append(sombra);
    capa.style.transformOrigin = '0 50%';
    EP.anim.claves(sombra, [{ opacity: String(-de / 260) }, { opacity: String(-a / 260) }], { ms, curva });
    return EP.anim.claves(capa, [{ transform: GIRO(de) }, { transform: GIRO(a) }], { ms, curva }).then(() => { sombra.remove(); capa.style.transform = ''; });
  }
  EP.ir = async (id, datos, { transicion = 'fundido' } = {}) => {
    const def = EP.pantallas[id];
    if (!def) throw new Error('pantalla desconocida: ' + id);
    const vieja = actual;
    const capa = el('div', { class: 'ep-pantalla', 'data-pantalla': id });
    const nueva = actual = { id, def, capa, datos };
    const sobre = transicion === 'sobre' && !EP.reducido;
    const bloquea = transicion !== 'ninguna';
    if (bloquea) EP.gestos.bloquear(true);
    try {
      if (vieja && vieja.def.salir && transicion !== 'ninguna') await vieja.def.salir(id);
      if (actual !== nueva) return;
      if (sobre) EP.capas.pantalla.append(capa);
      else EP.capas.pantalla.prepend(capa); // debajo de la que se va
      if (!def.viga && EP.viga) EP.viga.ocultar();
      const entrada = def.entrar(capa, datos || {});
      if (sobre) {
        if (EP.sonido) EP.sonido.toca('pagina');
        await gira(capa, -100, 0, 720, 'suave');
      } else if (vieja && transicion === 'hoja' && !EP.reducido) {
        if (EP.sonido) EP.sonido.toca('pagina');
        await gira(vieja.capa, 0, -100, 750, 'vaiven');
      } else if (vieja && transicion !== 'ninguna') await EP.anim.a(vieja.capa, { op: 0 }, { ms: 300, curva: 'salida' });
      // fuera todas las anteriores, tambien las que dejo una transicion cortada
      for (const c of Array.from(EP.capas.pantalla.children)) if (actual === nueva && c !== capa && c.hasAttribute('data-pantalla')) c.remove();
      await entrada;
    } finally {
      if (bloquea) EP.gestos.bloquear(false);
    }
  };
})();
