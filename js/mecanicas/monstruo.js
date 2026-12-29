// monstruo: darle al monstruo las partes que dice la formula. El mismo monstruo sigue de un paso a otro.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const ORDEN = { bufanda: 8, gorro: 7, pelo: 6, ojo: 5, nariz: 4, boca: 3, oreja: 2, cuerno: 2, brazo: 1, pierna: 1, cola: 1 };
  const bloque = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, hijos);
  const maximo = (parte) => EP.monstruo.disposicion(parte, 99).length;
  const chico = (tam) => tam === 'p' || tam === 'c';
  const lista = (piezas) => {
    const out = [];
    for (const [parte, tam, color, n] of piezas || []) for (let i = 0; i < n; i++) out.push({ parte, tam: tam || null, color: color || null });
    return out;
  };
  const igualTam = (a, b) => !b || chico(a) === chico(b);

  // primer problema del monstruo: todas = partes puestas, nuevas = las de este paso
  function juzga(puestas, pide) {
    const de = puestas.filter((p) => p.parte === pide.parte);
    const sobra = puestas.some((p) => !p.fija && p.parte !== pide.parte);
    if (pide.n === 0) return de.length ? 'quitar' : sobra ? 'sobra' : null;
    if (!de.length) return 'parte';
    if (de.some((p) => !igualTam(p.tam, pide.tam))) return 'tam';
    if (pide.color && de.some((p) => p.color !== pide.color)) return 'color';
    if (de.length !== pide.n) return 'numero';
    return sobra ? 'sobra' : null;
  }

  // si se entra por un paso que no es el primero (banco de pruebas), se rehace el monstruo de los pasos de antes
  function deAntes(ctx, paso) {
    const e = EP.datos.ingles && EP.datos.ingles[ctx.receta.id];
    const v = e && e.variantes.find((x) => x.pasos[ctx.orden] && x.pasos[ctx.orden].en === paso.en);
    if (!v) return lista(paso.trae);
    const out = lista(v.pasos[0].trae);
    for (const p of v.pasos.slice(0, ctx.orden)) {
      const { parte, n, tam, color } = p.pide;
      out.push(...lista(p.piezas).filter((q) => q.parte === parte && igualTam(q.tam, tam) && (!color || q.color === color)).slice(0, n));
    }
    return out;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim;
    let actual = paso, orden = ctx.orden, acabado = false, juzgando = false;
    const memoria = ctx.memoria.monstruo;

    // ---- el cuerpo, tan grande como deje la zona (brazos, orejas y piernas sobresalen del cuadro de 200)
    // en la zona cabe de y=14 a y=196 del cuadro: las puntas de orejas y los pies pueden asomar un poco fuera
    const T = Math.round(Math.min(ctx.ancho * 200 / 236, ctx.alto * 200 / 184, 320));
    const k = T / 200;
    const mx = (ctx.ancho - T) / 2, my = (ctx.alto - 182 * k) / 2 - 14 * k;
    const detras = el('div', { class: 'm-monstruo-capa' }), delante = el('div', { class: 'm-monstruo-capa m-monstruo-delante' });
    const cuerpo = EP.monstruo.cuerpo({ tam: T });
    const bicho = el('div', { class: 'm-monstruo-bicho' }, cuerpo);
    const respira = el('div', { class: 'm-monstruo-respira' }, bicho);
    ctx.zona.append(detras, el('div', { 'data-entra': true }, bloque('m-monstruo-sitio', mx, my, T, T, respira)), delante);
    const sobre = (x, y) => x > mx - T * 0.2 && x < mx + T * 1.2 && y > my - T * 0.08 && y < my + T * 1.12;

    // marco de una parte puesta o en bandeja: caja de toque de 44 px como poco, con el ancla en su sitio
    function medidas(p, escala, giro, espejo) {
      const m = EP.monstruo.marcos[p.parte];
      const a = giro * Math.PI / 180;
      const cx = (m.x + m.w / 2) * (espejo ? -1 : 1), cy = m.y + m.h / 2;
      const dx = (cx * Math.cos(a) - cy * Math.sin(a)) * escala, dy = (cx * Math.sin(a) + cy * Math.cos(a)) * escala;
      const W = Math.max(44, m.w * escala * 0.9), H = Math.max(44, m.h * escala * 0.9);
      return { W, H, ax: W / 2 - dx, ay: H / 2 - dy, pw: m.w * escala, ph: m.h * escala, mx: -m.x * escala, my: -m.y * escala };
    }

    function crear(p) {
      const svgCaja = EP.monstruo.pieza(p.parte, { tam: p.tam, color: p.color, alto: EP.monstruo.marcos[p.parte].h });
      const svg = svgCaja.querySelector('svg');
      const meneo = el('div', { class: 'm-monstruo-meneo' });
      svgCaja.style.width = '100%';
      svgCaja.style.height = '100%';
      meneo.append(svgCaja);
      const giro = el('div', { class: 'm-monstruo-giro' }, meneo);
      const caja = el('div', { class: 'm-monstruo-pieza', data: { parte: p.parte } }, giro);
      // los ojos: lo de dentro se mueve solo para mirar
      let iris = null;
      if (p.parte === 'ojo') {
        iris = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        Array.from(svg.children).slice(1).forEach((c) => iris.append(c));
        svg.append(iris);
        meneo.classList.add('m-monstruo-parpadea');
      }
      const q = { ...p, caja, giro, meneo, iris, origen: null };
      q.arrastre = null;
      return q;
    }

    // pone la caja de q con su ancla en (x, y); si ya se veia, viaja hasta alli
    function situar(q, x, y, escala, lugar, { ms = 520, alto = 50, curva = 'gelatina', viaja = true } = {}) {
      const giro = lugar ? lugar.giro : 0, espejo = lugar ? !!lugar.espejo : false;
      const M = medidas(q, escala, giro, espejo);
      const pose = EP.anim.leer(q.caja);
      const antes = q.pos;
      const s = q.caja.style;
      Object.assign(s, { left: (x - M.ax) + 'px', top: (y - M.ay) + 'px', width: M.W + 'px', height: M.H + 'px', transformOrigin: `${M.ax}px ${M.ay}px` });
      Object.assign(q.giro.style, { left: (M.ax - M.mx) + 'px', top: (M.ay - M.my) + 'px', width: M.pw + 'px', height: M.ph + 'px', transformOrigin: `${M.mx}px ${M.my}px`, transform: `rotate(${giro}deg) scaleX(${espejo ? -1 : 1})` });
      q.meneo.style.transformOrigin = `${M.mx}px ${M.my}px`;
      q.pos = { x, y, escala };
      s.zIndex = lugar && lugar.detras ? '' : ORDEN[q.parte];   // detras del cuerpo manda el orden del documento
      if (!antes || !viaja) { anim.pose(q.caja, { x: 0, y: 0, esc: 1, giro: 0 }); return Promise.resolve(); }
      anim.pose(q.caja, { x: antes.x + pose.x - x, y: antes.y + pose.y - y, esc: pose.esc * antes.escala / escala, giro: 0 });
      return alto ? anim.volar(q.caja, { x: 0, y: 0, esc: 1, giro: 0 }, { ms, alto }) : anim.a(q.caja, { x: 0, y: 0, esc: 1, giro: 0 }, { ms, curva });
    }

    // ---- las partes puestas
    let puestas = [];
    const anota = () => {
      ctx.memoria.monstruo = { paso: orden, puestas: puestas.map((q) => ({ parte: q.parte, tam: q.tam, color: q.color, fija: q.fija })) };
    };
    const deClase = (parte) => puestas.filter((q) => q.parte === parte);
    const punto = (lugar) => [mx + lugar.x * k, my + lugar.y * k];
    // recoloca todas las de una clase de forma simetrica
    function recolocar(parte, nueva, opciones) {
      const suyas = deClase(parte);
      if (!suyas.length) return Promise.resolve();
      const lugares = EP.monstruo.disposicion(parte, suyas.length);
      return Promise.all(suyas.map((q, i) => {
        const l = lugares[i], [x, y] = punto(l);
        q.lugar = l;
        // si ya esta casi en su sitio (la solto el dedo alli), se asienta sin dar otro salto
        const lejos = q.pos ? Math.hypot(q.pos.x + EP.anim.leer(q.caja).x - x, q.pos.y + EP.anim.leer(q.caja).y - y) : 0;
        const como = q === nueva ? { ...opciones, alto: Math.min(opciones.alto, lejos * 0.4) } : { ms: 420, alto: 0 };
        return situar(q, x, y, k, l, como).then(() => {
          if (l.detras) detras.append(q.caja); else if (q.caja.parentElement !== delante) delante.append(q.caja);
        });
      }));
    }

    function aplasta(q, fuerte = 1) {
      anim.fotogramas(q.meneo, [{ escX: 1 + 0.22 * fuerte, escY: 1 - 0.2 * fuerte, en: 0.2 }, { escX: 1 - 0.1 * fuerte, escY: 1 + 0.12 * fuerte, en: 0.5 }, { escX: 1, escY: 1, en: 1 }], { ms: 440 });
      anim.fotogramas(bicho, [{ escX: 1.025, escY: 0.975, en: 0.25 }, { escX: 0.99, escY: 1.01, en: 0.6 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 });
    }

    // ---- la bandeja
    const bandeja = ctx.punto(ctx.bandeja);
    const W = ctx.medidas.ancho, izq = bandeja[0] - W / 2;
    let enBandeja = [];
    const marcaMonstruo = bloque('m-monstruo-marca', 0, 0, 10, 10);
    ctx.zona.append(marcaMonstruo);

    function huecosBandeja(n) {
      const porFila = n <= 5 ? n : Math.ceil(n / 2);
      const filas = n <= 5 ? 1 : 2;
      const ancho = Math.min(68, (W - 12) / porFila);
      const lado = Math.min(62, ancho - 2, (ctx.altoBandeja - 6) / 2);
      return Array.from({ length: n }, (_, i) => {
        const f = Math.floor(i / porFila), enEsta = f === filas - 1 ? n - porFila * f : porFila;
        return { x: izq + W / 2 + (i - porFila * f - (enEsta - 1) / 2) * ancho, y: bandeja[1] + (f - (filas - 1) / 2) * (lado + 4) + 3, lado };
      });
    }
    // en la bandeja la pieza grande llena su hueco y la pequena guarda la proporcion
    function sitioBandeja(q) {
      const m = EP.monstruo.marcos[q.parte];
      // las pequenas, algo mayores que en el monstruo para que se vean (siguen claramente menores que las grandes)
      const escala = q.casa.lado / Math.max(m.w, m.h) * (chico(q.tam) ? 1.45 : 1);
      return { x: q.casa.x - (m.x + m.w / 2) * escala, y: q.casa.y - (m.y + m.h / 2) * escala, escala };
    }
    function aLaBandeja(q, opciones) {
      const s = sitioBandeja(q);
      delante.append(q.caja);
      return situar(q, s.x, s.y, s.escala, null, opciones);
    }

    function llenaBandeja(piezas, animada) {
      const nuevas = lista(piezas);
      const huecos = huecosBandeja(nuevas.length || 1);
      enBandeja = nuevas.map((p, i) => {
        const q = crear(p);
        q.casa = huecos[i];
        const envoltura = el('div', { class: 'm-monstruo-capa', 'data-entra': !animada });
        envoltura.append(q.caja);
        delante.append(envoltura);
        const s = sitioBandeja(q);
        situar(q, s.x, s.y, s.escala, null, { viaja: false });
        preparar(q);
        if (animada) {
          anim.pose(q.caja, { esc: 0.3, op: 0 });
          anim.a(q.caja, { esc: 1, op: 1 }, { ms: 420, curva: 'gelatina', espera: 260 + i * 50 });
        }
        return q;
      });
    }

    // sitio libre que tendra la pieza si se pone ahora
    function prepararMarca(q) {
      const n = deClase(q.parte).length;
      if (n >= maximo(q.parte)) return null;
      const l = EP.monstruo.disposicion(q.parte, n + 1)[n], [x, y] = punto(l);
      const M = medidas(q, k, l.giro, l.espejo);
      // el centro de la marca es el centro de la pieza en su bandeja llevado a su sitio
      Object.assign(marcaMonstruo.style, { left: (x - M.ax + M.W / 2 - 5) + 'px', top: (y - M.ay + M.H / 2 - 5) + 'px' });
      return marcaMonstruo;
    }

    function preparar(q) {
      q.arrastre = EP.gestos.arrastrable(q.caja, {
        destinos: () => {
          if (acabado || juzgando) return [];
          if (puestas.includes(q)) {
            if (q.fija && !(actual.pide.n === 0 && actual.pide.parte === q.parte)) return [];
            const s = q.casa ? sitioBandeja(q) : null;
            if (!s) return [ctx.bandeja];
            Object.assign(marcaMonstruo.style, { left: (q.casa.x - 5) + 'px', top: (q.casa.y - 5) + 'px' });
            return [marcaMonstruo];
          }
          const marca = prepararMarca(q);
          return marca ? [marca] : [];
        },
        alCoger: () => { alFrente(q, true); ctx.toca(); },
        alSoltar: () => alFrente(q, false),
        al: (destino, { x, y }) => {
          if (acabado || juzgando) return false;
          const [zx, zy] = ctx.punto([x, y]);
          if (puestas.includes(q)) {
            if (!destino && sobre(zx, zy)) return false;
            quitar(q);
            return true;
          }
          if (!destino && !sobre(zx, zy)) return false;
          if (deClase(q.parte).length >= maximo(q.parte)) return false;
          poner(q);
          return true;
        }
      });
    }

    // la envoltura de entrada crea su propia pila: hay que subirla entera para que lo que se arrastra pase por encima
    function alFrente(q, si) {
      const env = q.caja.parentElement;
      if (env !== delante && env !== detras) env.style.zIndex = si ? 40 : '';
    }

    function poner(q) {
      puestas.push(q);
      enBandeja = enBandeja.filter((x) => x !== q);
      // sale de su envoltura de entrada: ya es del monstruo
      const env = q.caja.parentElement;
      delante.append(q.caja);
      if (env !== delante && !env.children.length) env.remove();
      anota();
      recolocar(q.parte, q, { ms: 500, alto: 56 }).then(() => {
        if (!puestas.includes(q)) return;
        if (EP.sonido) EP.sonido.toca('soltar');
        aplasta(q);
      });
    }

    function quitar(q) {
      const tiron = actual.pide.n === 0 && q.fija;
      puestas = puestas.filter((x) => x !== q);
      anota();
      if (tiron) {
        // tira, se estira, salta y se va rodando
        juzgando = true;
        anim.fotogramas(q.meneo, [{ escY: 1.35, escX: 0.8, en: 0.6 }, { escY: 0.9, escX: 1.1, en: 0.8 }, { escX: 1, escY: 1, en: 1 }], { ms: 420 }).then(() => {
          if (EP.sonido) EP.sonido.toca('toque');
          delante.append(q.caja);
          return anim.volar(q.caja, { x: (q.pos.x < ctx.ancho / 2 ? -1 : 1) * ctx.ancho * 0.6, y: ctx.alto - q.pos.y, giro: 540, op: 0 }, { ms: 700, alto: 70 });
        }).then(() => { q.caja.remove(); juzgando = false; });
        // las que quedan no se mueven: la que hay que quitar despues sigue donde se la veia
        return;
      }
      q.fija = false;
      enBandeja.push(q);
      aLaBandeja(q, { ms: 480, alto: 40 });
      recolocar(q.parte);
    }

    // ---- arrancar: lo que ya tenia (memoria) o lo que trae
    const iniciales = memoria ? memoria.puestas : deAntes(ctx, paso).map((p) => ({ ...p, fija: true }));
    let casas = null;
    if (memoria && memoria.paso === orden) casas = lista(paso.piezas);
    for (const p of iniciales) {
      const q = crear(p);
      q.fija = !!p.fija;
      delante.append(q.caja);
      puestas.push(q);
    }
    // tras cambiar de tamano, las puestas en este paso se descuentan de la bandeja y pueden volver a ella
    let resto = null;
    if (casas) {
      resto = casas.slice();
      const huecos = huecosBandeja(casas.length || 1);
      for (const q of puestas.filter((x) => !x.fija)) {
        const i = resto.findIndex((p) => p && p.parte === q.parte && p.tam === q.tam && p.color === q.color);
        if (i >= 0) { resto[i] = null; q.casa = huecos[i]; }
      }
    }
    for (const parte of new Set(puestas.map((q) => q.parte))) {
      const suyas = deClase(parte), lugares = EP.monstruo.disposicion(parte, suyas.length);
      suyas.forEach((q, i) => {
        const [x, y] = punto(lugares[i]);
        q.lugar = lugares[i];
        situar(q, x, y, k, lugares[i], { viaja: false });
        const env = el('div', { class: 'm-monstruo-capa', 'data-entra': true });
        env.append(q.caja);
        (lugares[i].detras ? detras : delante).append(env);
        preparar(q);
      });
    }
    if (!resto) llenaBandeja(paso.piezas);
    else {
      const huecos = huecosBandeja(casas.length || 1);
      resto.forEach((p, i) => {
        if (!p) return;
        const q = crear(p);
        q.casa = huecos[i];
        delante.append(q.caja);
        const s = sitioBandeja(q);
        situar(q, s.x, s.y, s.escala, null, { viaja: false });
        preparar(q);
        enBandeja.push(q);
      });
    }
    anota();

    // ---- vida: mira el dedo, parpadea, mueve un brazo
    let mira = [0, 0];
    function mirar(ev) {
      if (acabado) return;
      const r = ctx.zona.getBoundingClientRect();
      const dx = ev.clientX - r.left - ctx.ancho / 2, dy = ev.clientY - r.top - (my + 90 * k);
      const d = Math.hypot(dx, dy) || 1;
      const nx = Math.round(dx / d * 4), ny = Math.round(dy / d * 4);
      if (nx === mira[0] && ny === mira[1]) return;
      mira = [nx, ny];
      deClase('ojo').forEach((q) => anim.a(q.iris, { x: nx * (q.lugar.espejo ? -1 : 1), y: ny }, { ms: 200 }));
    }
    ctx.zona.addEventListener('pointerdown', mirar);
    ctx.zona.addEventListener('pointermove', mirar);

    // ---- listo
    const listo = ctx.listo(comprobar);
    function comprobar() {
      if (acabado || juzgando) return;
      juzgando = true;
      const asienta = () => (puestas.concat(enBandeja).some((q) => Math.abs(EP.anim.leer(q.caja).x) + Math.abs(EP.anim.leer(q.caja).y) > 1) ? anim.espera(80).then(asienta) : anim.espera(120));
      asienta().then(() => {
        const clave = juzga(puestas, actual.pide);
        if (!clave) { celebrar(); return; }
        anim.fotogramas(bicho, [{ giro: -5, en: 0.2 }, { giro: 5, en: 0.45 }, { giro: -3, en: 0.7 }, { giro: 0, en: 1 }], { ms: 560 });
        puestas.forEach((q) => anim.fotogramas(q.meneo, [{ giro: -8, en: 0.25 }, { giro: 7, en: 0.55 }, { giro: 0, en: 1 }], { ms: 560 }));
        anim.espera(520).then(() => ctx.fallo(clave, { origen: cuerpo })).then(() => { juzgando = false; });
      });
    }

    // prueba su parte nueva
    function celebrar() {
      acabado = true;
      const parte = actual.pide.parte;
      const suyas = deClase(parte);
      const salto = [{ y: 6, escY: 0.93, escX: 1.05, en: 0.15 }, { y: -20, escY: 1.05, escX: 0.97, en: 0.45 }, { y: 0, escY: 0.94, escX: 1.04, en: 0.75 }, { y: 0, escY: 1, escX: 1, en: 1 }];
      if (parte === 'ojo') {
        suyas.forEach((q) => anim.fotogramas(q.iris, [{ x: -5, y: 0, en: 0.2 }, { x: -5, en: 0.35 }, { x: 5, en: 0.6 }, { x: 5, en: 0.75 }, { x: 0, y: 0, en: 1 }], { ms: 950 }));
      } else if (parte === 'boca' || parte === 'nariz') {
        suyas.forEach((q) => anim.fotogramas(q.meneo, [{ escX: 1.35, escY: 1.2, en: 0.25 }, { escX: 0.9, escY: 0.9, en: 0.45 }, { escX: 1.25, escY: 1.3, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 850 }));
        anim.fotogramas(bicho, salto, { ms: 700, espera: 150 });
      } else if (parte === 'pierna') {
        [bicho].concat(puestas.map((q) => q.meneo)).forEach((e) => anim.fotogramas(e, [{ y: -22, en: 0.25 }, { y: 0, en: 0.5 }, { y: -14, en: 0.72 }, { y: 0, en: 1 }], { ms: 850 }));
      } else {
        suyas.forEach((q, i) => anim.fotogramas(q.meneo, [{ giro: -22, en: 0.22 }, { giro: 18, en: 0.46 }, { giro: -14, en: 0.7 }, { giro: 0, en: 1 }], { ms: 850, espera: i * 60 }));
        anim.fotogramas(bicho, salto, { ms: 700, espera: 100 });
      }
      EP.ui.estrellas(cuerpo, { n: 8, color: 'violeta' });
      anim.espera(1100).then(() => ctx.acierto({ origen: cuerpo }));
    }

    const tocar = (e) => ({ tipo: 'tocar', en: e });
    const vale = (q, pide) => q.parte === pide.parte && igualTam(q.tam, pide.tam) && (!pide.color || q.color === pide.color);
    return {
      jugadas() {
        if (acabado) return [];
        const pide = actual.pide;
        const g = [];
        let cuenta = 0;
        for (const q of puestas) {
          const bien = pide.n > 0 && vale(q, pide) && cuenta < pide.n;
          if (bien) cuenta++;
          else if (!q.fija || q.parte === pide.parte) { if (!(q.fija && pide.n > 0 && vale(q, pide))) g.push(tocar(q.caja)); }
        }
        for (const q of enBandeja) {
          if (cuenta >= pide.n) break;
          if (vale(q, pide)) { g.push(tocar(q.caja)); cuenta++; }
        }
        g.push(tocar(listo.el));
        return g;
      },
      jugadaMala() {
        if (acabado) return null;
        if (juzga(puestas, actual.pide)) return [tocar(listo.el)];
        const q = enBandeja.find((x) => deClase(x.parte).length < maximo(x.parte));
        if (q) return [tocar(q.caja), tocar(listo.el)];
        return [tocar(puestas.find((x) => !x.fija).caja), tocar(listo.el)];
      },
      demo: () => { const q = enBandeja[0] || puestas.find((x) => x.parte === actual.pide.parte) || puestas[0]; return q ? tocar(q.caja) : null; },
      siguiente(nuevo) {
        if (!nuevo.pide) return false;
        actual = nuevo;
        orden++;
        ctx.orden = orden;
        // lo de este paso ya es suyo; lo que no se uso se va
        puestas.forEach((q) => { q.fija = true; q.casa = null; });
        enBandeja.forEach((q, i) => {
          q.arrastre.quitar();
          anim.a(q.caja, { y: EP.anim.leer(q.caja).y - 30, op: 0 }, { ms: 220, curva: 'salida', espera: i * 25 }).then(() => q.caja.remove());
        });
        llenaBandeja(nuevo.piezas, true);
        anota();
        acabado = false; juzgando = false;
        return true;
      }
    };
  }

  EP.mecanica('monstruo', {
    asignatura: 'ingles',
    fondo: () => 'papel',
    // la misma altura en todos los pasos, para que el monstruo no cambie de sitio
    bandeja: (paso, medidas) => (medidas.alto < 620 ? 112 : 130),
    validar(paso) {
      const malo = [];
      const { parte, n } = paso.pide;
      if (!ORDEN[parte]) return ['parte desconocida ' + parte];
      const hay = lista(paso.piezas).concat(lista(paso.trae));
      for (const p of hay) if (!ORDEN[p.parte]) malo.push('parte desconocida ' + p.parte);
      if (lista(paso.piezas).length > 10) malo.push('demasiadas piezas para la bandeja');
      if (n > 0) {
        const valen = hay.filter((p) => p.parte === parte && igualTam(p.tam, paso.pide.tam) && (!paso.pide.color || p.color === paso.pide.color));
        if (valen.length < n) malo.push('no hay bastantes piezas para cumplir');
      }
      const tope = { ojo: 5, boca: 2, nariz: 2, oreja: 5, brazo: 5, pierna: 4, cola: 2, pelo: 1, cuerno: 2, gorro: 1, bufanda: 1 };
      if (n > tope[parte]) malo.push('el monstruo no admite tantas');
      return malo;
    },
    montar
  });
})();
