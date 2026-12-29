// repartir: cosas de un monton a unos recipientes. Partes iguales, tantas en cada uno, grupos, el doble,
// y la etiqueta que cuenta grupos iguales (5, 10, 15, 20).
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const suena = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const caja = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, ...hijos);
  const svg = (w, h, html) => el('svg', { class: 'm-repartir-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const camino = (p, s, cerrado, relleno, grosor = 3, extra = '') =>
    `<path d="${EP.trazo.linea(p, s, 2)}${cerrado ? 'Z' : ''}" fill="${relleno}" stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;

  const PASO = 40;                       // separacion en el monton
  const porFila = (medidas) => Math.floor((medidas.ancho - 8) / PASO);

  // columnas por fila segun cuantos recipientes hay
  const FILAS = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4] };

  // cuantas cosas hay que repartir y cuantos recipientes
  const enMonton = (p) => (p.modo === 'doble' ? p.reserva : p.modo === 'cada' ? p.total + p.sobran : p.modo === 'etiqueta' ? 0 : p.total);
  const cuantas = (p) => (p.modo === 'doble' ? 2 : p.modo === 'grupos' ? p.cajas : p.grupos);

  // una de las dos capas del recipiente (lo que va detras y delante de las cosas)
  function capa(nombre, tam, cual) {
    const d = EP.ui.dibujo(nombre, { tam });
    const g = d.querySelector(`[data-capa="${cual === 'atras' ? 'delante' : 'atras'}"]`);
    if (g) g.remove();
    d.classList.add('m-repartir-capa');
    return d;
  }
  // el hueco util del recipiente en px de su caja
  function hueco(nombre, tam) {
    const d = EP.arte && EP.arte.dibujos && EP.arte.dibujos[nombre];
    if (!d || !d.caja) return { x: tam * 0.18, y: tam * 0.3, w: tam * 0.64, h: tam * 0.56 };
    const [vx, vy, vw, vh] = d.v.split(/\s+/).map(Number), [x, y, w, h] = d.caja, k = tam / Math.max(vw, vh);
    return { x: (tam - vw * k) / 2 + (x - vx) * k, y: (tam - vh * k) / 2 + (y - vy) * k, w: w * k, h: h * k };
  }
  // rejilla de n cosas dentro de un hueco: se llena desde abajo y encoge al llenarse, nunca bajo 20 px
  function rejilla(n, h) {
    let mejor = null;
    for (let cols = 1; cols <= 5; cols++) {
      const filas = Math.ceil(n / cols), paso = Math.min(34, h.w / cols, h.h / filas);
      if (!mejor || paso > mejor.paso) mejor = { cols, paso };
    }
    let { cols, paso } = mejor;
    if (paso < 19) { cols = Math.max(cols, Math.floor(h.w / 18)); paso = Math.min(19, h.w / cols + 1); }
    const arte = Math.max(20, Math.min(32, paso));
    return Array.from({ length: n }, (_, k) => {
      const f = Math.floor(k / cols), enFila = Math.min(cols, n - f * cols);
      return { x: h.x + h.w / 2 + ((k % cols) - (enFila - 1) / 2) * paso, y: h.y + h.h - paso * (f + 0.5), t: arte / 0.78 };
    });
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, Wb = ctx.medidas.ancho;
    let p = paso, modo = paso.modo, orden = ctx.orden;
    let acabado = false, juzgando = false;
    const cosaNombre = paso.cosa;

    const guardado = ctx.memoria.repartir;
    const recordado = guardado && guardado.paso === orden ? guardado.en : null;
    let cajas = [];          // { sitio, cuerpo, boton, dentro, cosas: [], tam, hueco, fija, ultimo, halo }
    let monton = [];         // { el, casa, sobre, gestos, donde: null | caja }
    let fichas = [];         // modo etiqueta
    let etiqueta = null;     // { el, sitio }

    function anota() { ctx.memoria.repartir = { paso: orden, en: cajas.map((c) => c.cosas.length) }; }

    // ---------------------------------------------------------------- donde va cada recipiente
    const conEtiqueta = () => modo === 'etiqueta' || modo === 'cada';
    function plano(n) {
      const arriba = conEtiqueta() ? 54 : 0;
      const rotulo = conEtiqueta() ? 22 : 0;
      const talla = (filas) => {
        const nf = filas.length, cols = Math.max(...filas);
        return Math.max(56, Math.floor(Math.min(n <= 2 ? 190 : n === 3 ? 140 : n === 4 ? 156 : 132, (W + 20) / cols - (cols > 3 ? 3 : 8), (H - arriba) / nf - rotulo + 4)));
      };
      // en zonas bajas, una sola fila puede dar recipientes mayores que la rejilla
      const filas = n <= 5 && talla([n]) > talla(FILAS[n]) + 8 ? [n] : FILAS[n];
      const nf = filas.length, cols = Math.max(...filas), tam = talla(filas);
      const sobra = Math.max(0, H - arriba - nf * (tam + rotulo));
      const hx = Math.max(-8, Math.min(24, (W - cols * tam) / (cols + 1)));
      const sitios = [];
      filas.forEach((c, f) => {
        const x0 = (W - c * tam - (c - 1) * hx) / 2;
        for (let i = 0; i < c; i++) sitios.push({ x: x0 + i * (tam + hx), y: arriba + sobra / 2 + f * (tam + rotulo + Math.min(10, sobra / 4)) + rotulo, tam });
      });
      return sitios;
    }

    // ---------------------------------------------------------------- recipientes
    function creaCaja(s, fija) {
      const tam = s.tam, h = hueco(p.caja, tam);
      const c = { tam, hueco: h, cosas: [], fija, ultimo: -1e9 };
      c.halo = el('div', { class: 'm-repartir-halo' });
      // lo que queda del recipiente por encima de las cosas: tocar ahi echa una mas
      c.boca = el('div', { class: 'm-repartir-boca', style: { height: tam } });
      c.boton = el('button', { type: 'button', class: 'm-repartir-boton', 'aria-label': p.caja.replace('_', ' ') });
      c.dentro = el('div', { class: 'm-repartir-dentro' });
      c.cuerpo = el('div', { class: 'm-repartir-cuerpo' }, c.halo, c.boton, capa(p.caja, tam, 'atras'), c.dentro, capa(p.caja, tam, 'delante'), c.boca);
      const vivo = el('div', { class: 'm-repartir-vivo' }, c.cuerpo);
      c.sitio = caja('m-repartir-caja', 0, 0, tam, tam, vivo);
      c.vivo = vivo;
      c.entra = el('div', { class: 'm-repartir-entra', 'data-entra': true }, c.sitio);
      anim.pose(c.sitio, { x: s.x, y: s.y });
      anim.pose(c.halo, { op: 0, esc: 0.5 });
      ctx.zona.append(c.entra);
      EP.gestos.tocar(c.boton, () => echaUna(c), { apretar: false, sonido: null });
      EP.gestos.tocar(c.boca, () => echaUna(c), { apretar: false, sonido: null });
      return c;
    }

    // ---------------------------------------------------------------- cosas
    function creaCosa(fija) {
      const c = el('div', { class: 'm-repartir-cosa' + (fija ? ' m-repartir-fija' : '') }, EP.ui.dibujo(cosaNombre, { tam: 34 }));
      return c;
    }
    const casillaDe = () => el('div', { class: 'm-repartir-casilla' });
    function situa(casilla, s) {
      Object.assign(casilla.style, { left: (s.x - s.t / 2) + 'px', top: (s.y - s.t / 2) + 'px', width: s.t + 'px', height: s.t + 'px' });
      casilla.style.setProperty('--arte', Math.round(s.t * 0.78) + 'px');
    }
    // recoloca lo que hay dentro; las que ya estaban se deslizan a su nuevo sitio
    function acomoda(c, extra = 0) {
      const sitios = rejilla(c.cosas.length + extra, c.hueco);
      c.cosas.forEach((t, k) => {
        const casilla = t.casilla, s = sitios[k];
        const antes = casilla.style.left ? { x: parseFloat(casilla.style.left) + parseFloat(casilla.style.width) / 2, y: parseFloat(casilla.style.top) + parseFloat(casilla.style.height) / 2 } : null;
        situa(casilla, s);
        if (antes && (Math.abs(antes.x - s.x) > 0.5 || Math.abs(antes.y - s.y) > 0.5)) {
          anim.pose(casilla, { x: antes.x - s.x, y: antes.y - s.y });
          anim.a(casilla, { x: 0, y: 0 }, { ms: 300 });
        }
      });
      c.boca.style.height = (sitios.length ? Math.max(0, Math.min(...sitios.map((s) => s.y - s.t * 0.39)) - 2) : c.tam) + 'px';
      return sitios;
    }

    // muda una cosa y hace que el dibujo cambie de talla por el camino, sin saltos
    function mudaCosa(t, padre, opciones) {
      const dibujo = t.el.querySelector('.ep-dibujo'), antes = dibujo.offsetWidth;
      const hecho = anim.mudar(t.el, padre, opciones);
      const ahora = dibujo.offsetWidth;
      if (antes && ahora && antes !== ahora) { anim.pose(dibujo, { esc: antes / ahora }); anim.a(dibujo, { esc: 1 }, { ms: opciones.ms }); }
      return hecho;
    }

    function eleva(t, ms = 900) {
      for (const n of [t.sobre, t.donde && t.donde.entra]) {
        if (!n) continue;
        n.epAlto = (n.epAlto || 0) + 1;
        n.style.zIndex = 40;
        anim.espera(ms).then(() => { if (!--n.epAlto) n.style.zIndex = ''; });
      }
    }

    // del monton a un recipiente
    function meter(t, c, ya) {
      t.donde = c;
      t.casilla = casillaDe();
      c.cosas.push(t);
      c.dentro.append(t.casilla);
      acomoda(c);
      if (ya) { t.casilla.append(t.el); return; }
      anota();
      eleva(t);
      c.ultimo = document.timeline.currentTime || 0;
      mudaCosa(t, t.casilla, { ms: 440, alto: 46 }).then(() => {
        if (t.donde !== c) return;
        suena(p.cosa === 'chispa' ? 'burbuja' : 'soltar');
        anim.fotogramas(c.vivo, [{ escX: 1.05, escY: 0.95, en: 0.3 }, { escX: 0.98, escY: 1.02, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 320 });
      });
    }
    // de un recipiente al monton
    function sacar(t) {
      const c = t.donde;
      if (!c) return;
      eleva(t);
      c.cosas.splice(c.cosas.indexOf(t), 1);
      t.donde = null;
      const casilla = t.casilla;
      mudaCosa(t, t.casa, { ms: 480, alto: 56 });
      casilla.remove();
      acomoda(c);
      anota();
    }
    const enElMonton = () => monton.filter((t) => !t.donde);
    function echaUna(c) {
      if (acabado || juzgando || c.fija || modo === 'etiqueta') return;
      const quedan = enElMonton();
      ctx.toca();
      if (!quedan.length) { anim.fotogramas(c.vivo, [{ giro: -5, en: 0.25 }, { giro: 4, en: 0.55 }, { giro: 0, en: 1 }], { ms: 340 }); return; }
      meter(quedan[quedan.length - 1], c);
    }

    // recipiente bajo un punto de la pantalla (para arrastrar de uno a otro)
    function cajaEn(punto) {
      const j = EP.capas.mano.getBoundingClientRect();
      return cajas.find((c) => {
        const r = c.cuerpo.getBoundingClientRect(), x = punto.x + j.left, y = punto.y + j.top;
        return !c.fija && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
    }

    // el sitio de cada cosa en el monton: en las filas que caben en la bandeja
    function sitioMonton(i, n) {
      const filas = Math.max(1, Math.min(Math.ceil(n / porFila(ctx.medidas)), Math.floor((ctx.altoBandeja - 4) / PASO)));
      const fila = Math.ceil(n / filas), paso = Math.min(PASO, (Wb - 6) / fila);
      const f = Math.floor(i / fila), enFila = Math.min(fila, n - f * fila);
      const y0 = Math.max(2, (ctx.altoBandeja - filas * PASO) / 2 + 2);
      return { x: (Wb - enFila * paso) / 2 + (i % fila) * paso - (44 - paso) / 2, y: y0 + f * PASO - 2 };
    }
    function creaPieza(i, n) {
        const s = sitioMonton(i, n);
        const casa = caja('m-repartir-casa', 0, 0, 44, 44);
        const sobre = caja('m-repartir-sobre', s.x, s.y, 44, 44, casa);
        sobre.setAttribute('data-entra', '');
        const t = { el: creaCosa(false), casa, sobre, donde: null };
        casa.append(t.el);
        ctx.bandeja.append(sobre);
        t.gestos = EP.gestos.arrastrable(t.el, {
          destinos: () => (t.donde ? [t.casa] : cajas.filter((c) => !c.fija).map((c) => c.cuerpo)),
          alcance: 24,
          alCoger: () => { eleva(t, 1500); ctx.toca(); },
          al: (destino, punto) => {
            if (acabado || juzgando) return false;
            if (!t.donde) {
              const c = cajas.find((q) => q.cuerpo === destino) || (destino === null && cajaEn(punto));
              if (!c) return false;
              meter(t, c);
              return true;
            }
            const otra = cajaEn(punto);
            if (destino !== t.casa && otra && otra !== t.donde) { sacar(t); meter(t, otra); return true; }
            if (destino !== t.casa && otra === t.donde) return false;
            sacar(t);
            return true;
          }
        });
        return t;
    }
    function creaMonton(n, entrando) {
      return Array.from({ length: n }, (_, i) => {
        const t = creaPieza(i, n);
        if (entrando) { anim.pose(t.sobre, { y: 30, op: 0 }); anim.a(t.sobre, { y: 0, op: 1 }, { ms: 400, espera: 300 + i * 25 }); }
        return t;
      });
    }

    // ---------------------------------------------------------------- etiqueta y numeros
    function creaEtiqueta(entrando) {
      const w = 122, h = 52;
      const hueco = caja('m-repartir-hueco', 46, 7, 64, 40);
      const dibujo = svg(w, h, camino(EP.trazo.seg([w / 2 - 20, -10], [20, 25], 10), 3, false, 'none', 2) +
        camino([[6, 27], [30, 3], [118, 4], [119, 48], [30, 49], [6, 27]].flatMap((a, i, l) => (i < l.length - 1 ? EP.trazo.seg(a, l[i + 1], 8) : [])), 5, true, '#FBFAFC', 3.2) +
        `<circle cx="28" cy="26" r="4.5" fill="#40264F" stroke="#0A070C" stroke-width="2"/>` +
        `<rect x="48" y="9" width="60" height="36" rx="7" fill="none" stroke="#8F7C99" stroke-width="2.6" stroke-dasharray="6 5"/>`);
      const vivo = el('div', { class: 'm-repartir-vivo' }, dibujo, hueco);
      const sitio = caja('m-repartir-etiqueta', (W - w) / 2, 2, w, h, vivo);
      const entra = el('div', { class: 'm-repartir-entra', 'data-entra': true }, sitio);
      ctx.zona.append(entra);
      etiqueta = { entra, vivo, hueco, destino: vivo };
      if (entrando) { anim.pose(sitio, { y: -50, op: 0 }); anim.a(sitio, { y: 0, op: 1 }, { ms: 500, curva: 'gelatina', espera: 250 }); }
    }
    function creaFichas(entrando) {
      const n = p.fichas.length, w = 76, h = Math.min(62, ctx.altoBandeja - 16);
      const sep = Math.min(30, (Wb - n * w) / (n + 1));
      fichas = p.fichas.map((v, i) => {
        const casa = caja('m-repartir-casa', 0, 0, w, h);
        const sobre = caja('m-repartir-sobre', (Wb - n * w - (n - 1) * sep) / 2 + i * (w + sep), (ctx.altoBandeja - h) / 2 + 2, w, h, casa);
        sobre.setAttribute('data-entra', '');
        const nodo = el('div', { class: 'm-repartir-ficha' }, EP.ui.ficha({ texto: v, ancho: w, alto: h, tam: 30, relleno: 'papel', semilla: 30 + i }));
        casa.append(nodo);
        ctx.bandeja.append(sobre);
        const f = { el: nodo, valor: v, casa, sobre };
        f.gestos = EP.gestos.arrastrable(nodo, {
          destinos: () => [etiqueta.destino],
          alCoger: () => { eleva(f, 1500); ctx.toca(); },
          al: (destino) => {
            if (acabado || juzgando || destino !== etiqueta.destino) return false;
            elegir(f);
            return true;
          }
        });
        if (entrando) { anim.pose(sobre, { y: 40, op: 0 }); anim.a(sobre, { y: 0, op: 1 }, { ms: 450, espera: 350 + i * 70 }); }
        return f;
      });
    }
    function elegir(f) {
      juzgando = true;
      eleva(f, 2600);
      etiqueta.entra.style.zIndex = 20;
      anim.mudar(f.el, etiqueta.hueco, { ms: 340 }).then(() => {
        suena('soltar');
        if (f.valor === p.respuesta) { cuenta(); return; }
        // se cae del hilo
        anim.fotogramas(etiqueta.vivo, [{ giro: -9, en: 0.3 }, { giro: 6, en: 0.6 }, { giro: 0, en: 1 }], { ms: 560 });
        anim.fotogramas(f.el, [{ giro: -10, y: 4, en: 0.3 }, { giro: 24, y: 40, x: 12, en: 1, curva: 'salida' }], { ms: 420 }).then(() => {
          eleva(f, 900);
          anim.mudar(f.el, f.casa, { ms: 520, alto: 20 });
          ctx.fallo('etiqueta', { origen: etiqueta.hueco }).then(() => { juzgando = false; });
        });
      });
    }
    // los recipientes se encienden uno tras otro y van contando: 5, 10, 15...
    function cuenta() {
      acabado = true;
      const cada = Math.min(230, 900 / cajas.length);
      cajas.forEach((c, i) => anim.espera(i * cada).then(() => {
        const n = el('div', { class: 'm-repartir-cuenta', text: (i + 1) * p.cada });
        c.sitio.append(n);
        anim.pose(n, { y: 14, esc: 0.4, op: 0 });
        anim.a(n, { y: 0, esc: 1, op: 1 }, { ms: 340, curva: 'gelatina' });
        enciende(c);
        suena('campanita', { tono: 1 + i * 0.08 });
      }));
      anim.espera(cajas.length * cada + 500).then(() => ctx.acierto({ origen: etiqueta.hueco }));
    }
    function enciende(c) {
      anim.a(c.halo, { op: 1, esc: 1 }, { ms: 380, curva: 'gelatina' });
      anim.fotogramas(c.vivo, [{ y: -10, escX: 0.96, escY: 1.06, en: 0.35 }, { y: 0, escX: 1.06, escY: 0.94, en: 0.65 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 460 });
    }

    // ---------------------------------------------------------------- montar la escena
    const sitios = plano(cuantas(p));
    for (let i = 0; i < sitios.length; i++) cajas.push(creaCaja(sitios[i], modo === 'etiqueta' || (modo === 'doble' && i === 0)));

    if (modo === 'etiqueta') {
      cajas.forEach((c) => { for (let k = 0; k < p.cada; k++) meter({ el: creaCosa(true) }, c, true); });
      creaEtiqueta(false);
      creaFichas(false);
    } else {
      monton = creaMonton(enMonton(p), false);
      if (modo === 'doble') for (let k = 0; k < p.base; k++) meter({ el: creaCosa(true) }, cajas[0], true);
      if (recordado) {
        let i = 0;
        recordado.forEach((n, k) => {
          const c = cajas[k];
          if (!c || c.fija) return;
          for (let j = 0; j < n && i < monton.length; j++) meter(monton[i++], c, true);
        });
      }
    }
    anota();

    // ---------------------------------------------------------------- listo
    let listo = modo === 'etiqueta' ? null : ctx.listo(comprobar);

    function juicio() {
      const dentro = cajas.map((c) => c.cosas.length), fuera = enElMonton().length;
      if (modo === 'partes') return fuera ? { clave: 'fuera', malas: [] } : dentro.every((n) => n === p.cada) ? null : { clave: 'desigual', malas: cajas.filter((c) => c.cosas.length !== p.cada) };
      if (modo === 'cada') return dentro.every((n) => n === p.cada) ? null : { clave: 'cada', malas: cajas.filter((c) => c.cosas.length !== p.cada) };
      if (modo === 'grupos') {
        if (fuera) return { clave: 'fuera', malas: [] };
        const malas = cajas.filter((c) => c.cosas.length && c.cosas.length !== p.cada);
        return malas.length || dentro.filter((n) => n === p.cada).length !== p.grupos ? { clave: 'cada', malas } : null;
      }
      const n = dentro[1];
      return n === p.meta ? null : { clave: n < p.meta ? 'doble_poco' : 'doble_mucho', malas: [cajas[1]] };
    }

    function comprobar() {
      if (acabado || juzgando) return;
      juzgando = true;
      // que aterrice lo que vuele
      anim.espera(monton.some((t) => t.el.epMudando) ? 480 : 0).then(() => {
        const mal = juicio();
        if (mal) {
          mal.malas.forEach((c) => anim.fotogramas(c.vivo, [{ giro: -7, en: 0.2 }, { giro: 6, en: 0.45 }, { giro: -3, en: 0.7 }, { giro: 0, en: 1 }], { ms: 500 }));
          if (mal.clave === 'fuera') enElMonton().forEach((t, i) => anim.fotogramas(t.el, [{ y: -12, en: 0.4 }, { y: 0, en: 1 }], { ms: 380, espera: (i % 8) * 30 }));
          ctx.fallo(mal.clave, { origen: (mal.malas[0] || cajas[0]).cuerpo }).then(() => { juzgando = false; });
          return;
        }
        acabado = true;
        if (modo === 'doble') { vuelan(); return; }
        suena('brillo');
        cajas.filter((c) => c.cosas.length).forEach((c) => { enciende(c); EP.ui.estrellas(c.cuerpo, { n: 5, color: 'violeta' }); });
        anim.espera(750).then(() => ctx.acierto({ origen: cajas[cajas.length - 1].cuerpo }));
      });
    }

    // las mariquitas abren las alas y se van
    function vuelan() {
      const todas = cajas.flatMap((c) => { c.entra.style.zIndex = 30; return c.cosas; });
      const paso1 = Math.min(45, 500 / todas.length);
      cajas.forEach(enciende);
      todas.forEach((t, i) => {
        const alas = el('div', { class: 'm-repartir-alas' });
        const ala = (lado) => {
          const a = el('div', { class: 'm-repartir-ala ' + (lado < 0 ? 'm-repartir-izq' : 'm-repartir-der') }, svg(20, 30, '<path d="M10 2C18 6 19 20 10 28C1 20 2 6 10 2Z" fill="#D9C9EC" stroke="#0A070C" stroke-width="2.2"/>'));
          alas.append(a);
          anim.a(a, { giro: lado * 62 }, { ms: 260, curva: 'gelatina', espera: 150 + i * paso1 });
          return a;
        };
        ala(-1); ala(1);
        t.el.prepend(alas);
        const lado = (i % 2 ? 1 : -1) * (30 + (i * 37) % 110);
        anim.volar(t.el, { x: lado, y: -H * 0.75 - 60, esc: 0.9, giro: lado / 5, op: 0 }, { ms: 850, alto: 20 + (i % 4) * 16, curva: 'salida', espera: 330 + i * paso1 });
      });
      suena('viento');
      anim.espera(1400).then(() => ctx.acierto({ origen: cajas[1].cuerpo }));
    }

    // ---------------------------------------------------------------- jugadas
    const tocarListo = () => ({ tipo: 'tocar', en: listo.el });
    const llevar = (t, c) => ({ tipo: 'arrastrar', de: t.el, a: c.cuerpo });
    const sacarG = (t) => ({ tipo: 'tocar', en: t.el });
    function quiero() {
      if (modo === 'partes' || modo === 'cada') return cajas.map(() => p.cada);
      if (modo === 'doble') return [p.base, p.meta];
      const orden2 = cajas.map((c, i) => i).sort((a, b) => Math.min(p.cada, cajas[b].cosas.length) - Math.min(p.cada, cajas[a].cosas.length) || a - b);
      const q = cajas.map(() => 0);
      orden2.slice(0, p.grupos).forEach((i) => { q[i] = p.cada; });
      return q;
    }
    function jugadasMonton() {
      const q = quiero(), g = [];
      cajas.forEach((c, i) => { if (!c.fija) c.cosas.slice(q[i]).forEach((t) => g.push(sacarG(t))); });
      const libres = enElMonton().slice().reverse();
      let k = 0;
      // si el monton no llega, primero se saca lo que sobra
      cajas.forEach((c, i) => { for (let n = c.cosas.length; !c.fija && n < q[i] && k < libres.length; n++) g.push(llevar(libres[k++], c)); });
      return g.concat(tocarListo());
    }
    const ficha = (ok) => fichas.find((f) => (f.valor === p.respuesta) === ok);

    // lo que sigue igual se queda: las cosas vuelven volando al monton y los recipientes se recolocan
    function muda(nuevo) {
      const sirve = (m) => m === 'partes' || m === 'grupos' || m === 'doble';
      if (!sirve(modo) || !sirve(nuevo.modo) || modo === 'doble' || nuevo.caja !== p.caja || nuevo.cosa !== p.cosa) return false;
      const antes = modo, tam = cajas[0].tam;
      modo = nuevo.modo;
      const sitios = plano(cuantas(nuevo));
      if (sitios[0].tam < tam * 0.97) { modo = antes; return false; }
      p = nuevo; orden++;
      const n = enMonton(nuevo);
      // cada hueco del monton pasa a su sitio nuevo; los que estan a la vista se deslizan
      monton.slice(0, n).forEach((t, i) => {
        const s = sitioMonton(i, n), dx = parseFloat(t.sobre.style.left) - s.x, dy = parseFloat(t.sobre.style.top) - s.y;
        t.sobre.style.left = s.x + 'px';
        t.sobre.style.top = s.y + 'px';
        if (!t.donde && (dx || dy)) { anim.pose(t.sobre, { x: dx, y: dy }); anim.a(t.sobre, { x: 0, y: 0 }, { ms: 420 }); }
      });
      let vuelo = 0;
      monton.forEach((t) => {
        if (!t.donde) return;
        const ms = 460 + (vuelo++ % 10) * 40, casilla = t.casilla;
        eleva(t, ms + 100);
        t.donde = null;
        mudaCosa(t, t.casa, { ms, alto: 70 });
        casilla.remove();
      });
      cajas.forEach((c) => { c.cosas = []; anim.a(c.halo, { op: 0, esc: 0.6 }, { ms: 260 }); });
      // el monton crece o mengua
      monton.splice(n).forEach((t) => {
        t.gestos.quitar();
        t.sobre.removeAttribute('data-entra');
        t.sobre.style.pointerEvents = 'none';
        t.el.style.pointerEvents = 'none';
        anim.a(t.sobre, { y: 36, op: 0 }, { ms: 300, curva: 'salida', espera: 800 }).then(() => t.sobre.remove());
      });
      for (let i = monton.length; i < n; i++) {
        const t = creaPieza(i, n);
        anim.pose(t.sobre, { y: 30, op: 0 });
        anim.a(t.sobre, { y: 0, op: 1 }, { ms: 400, espera: 500 + (i % 8) * 30 });
        monton.push(t);
      }
      // los recipientes que sobran se van; los demas se recolocan sin desaparecer
      cajas.splice(sitios.length).forEach((c) => {
        c.entra.removeAttribute('data-entra');
        c.cuerpo.style.pointerEvents = 'none';
        anim.a(c.entra, { y: -40, op: 0 }, { ms: 320, curva: 'salida', espera: 420 }).then(() => c.entra.remove());
      });
      cajas.forEach((c, i) => {
        const s = sitios[i];
        c.fija = modo === 'doble' && i === 0;
        anim.a(c.sitio, { x: s.x + (s.tam - c.tam) / 2, y: s.y + (s.tam - c.tam) / 2 }, { ms: 560, espera: 380 });
        acomoda(c);
      });
      for (let i = cajas.length; i < sitios.length; i++) cajas.push(creaCaja(sitios[i], false));
      if (modo === 'doble') {
        for (let k = 0; k < p.base; k++) {
          const t = { el: creaCosa(true) };
          meter(t, cajas[0], true);
          anim.pose(t.el, { y: -46, op: 0 });
          anim.a(t.el, { y: 0, op: 1 }, { ms: 420, curva: 'gelatina', espera: 650 + k * 70 });
        }
      }
      acabado = false; juzgando = false;
      anota();
      return true;
    }

    function siguiente(nuevo) {
      if (muda(nuevo)) return true;
      if (nuevo.modo !== 'etiqueta' || (modo !== 'cada' && modo !== 'etiqueta') || nuevo.caja !== p.caja || nuevo.cosa !== p.cosa || nuevo.cada !== p.cada || nuevo.grupos < cajas.length) return false;
      const antes = modo;
      // fuera lo que sobraba y la etiqueta vieja
      monton.forEach((t, i) => {
        t.gestos.quitar();
        t.sobre.removeAttribute('data-entra');
        t.sobre.style.pointerEvents = 'none';
        if (t.donde) { t.el.style.pointerEvents = 'none'; t.el.classList.add('m-repartir-fija'); return; }
        anim.a(t.sobre, { y: 36, op: 0 }, { ms: 260, curva: 'salida', espera: (i % 8) * 25 }).then(() => t.sobre.remove());
      });
      monton = [];
      if (antes === 'etiqueta') {
        const vieja = etiqueta;
        vieja.entra.removeAttribute('data-entra');
        anim.a(vieja.entra, { y: -60, op: 0 }, { ms: 260, curva: 'salida' }).then(() => vieja.entra.remove());
        fichas.forEach((f) => { f.gestos.quitar(); f.sobre.removeAttribute('data-entra'); f.sobre.style.pointerEvents = 'none'; anim.a(f.sobre, { y: 40, op: 0 }, { ms: 240, curva: 'salida' }).then(() => f.sobre.remove()); });
        cajas.forEach((c) => c.sitio.querySelectorAll('.m-repartir-cuenta').forEach((n) => anim.a(n, { y: -16, op: 0 }, { ms: 220, curva: 'salida' }).then(() => n.remove())));
      }
      p = nuevo; modo = 'etiqueta'; orden++;
      acabado = false; juzgando = false;
      if (listo) { listo.quitar(); listo = null; }
      cajas.forEach((c) => { c.fija = true; anim.a(c.halo, { op: 0, esc: 0.5 }, { ms: 240 }); });
      // si traen otro igual, los demas se apartan y llega el nuevo, lleno
      const nuevos = plano(nuevo.grupos);
      cajas.forEach((c, i) => {
        const s = nuevos[i];
        anim.a(c.sitio, { x: s.x + (s.tam - c.tam) / 2, y: s.y + (s.tam - c.tam) / 2, esc: s.tam / c.tam }, { ms: 520 });
      });
      for (let i = cajas.length; i < nuevo.grupos; i++) {
        const c = creaCaja(nuevos[i], true);
        for (let k = 0; k < nuevo.cada; k++) meter({ el: creaCosa(true) }, c, true);
        cajas.push(c);
        anim.pose(c.sitio, { x: W + 10, y: nuevos[i].y - 24 });
        anim.volar(c.sitio, { x: nuevos[i].x, y: nuevos[i].y }, { ms: 650, alto: 40, curva: 'suave', espera: 300 });
      }
      creaEtiqueta(true);
      creaFichas(true);
      anota();
      return true;
    }

    return {
      jugadas() {
        if (acabado) return [];
        if (modo === 'etiqueta') return [{ tipo: 'arrastrar', de: ficha(true).el, a: etiqueta.destino }];
        return jugadasMonton();
      },
      jugadaMala() {
        if (acabado) return null;
        if (modo === 'etiqueta') return [{ tipo: 'arrastrar', de: ficha(false).el, a: etiqueta.destino }];
        if (juicio()) return [tocarListo()];
        const c = cajas.find((q) => !q.fija && q.cosas.length);
        return [sacarG(c.cosas[c.cosas.length - 1]), tocarListo()];
      },
      demo() {
        if (modo === 'etiqueta') return { tipo: 'arrastrar', de: ficha(false).el, a: etiqueta.destino };
        const t = enElMonton().slice(-1)[0], c = cajas.find((q) => !q.fija);
        return t && c ? llevar(t, c) : { tipo: 'tocar', en: c.cuerpo };
      },
      siguiente
    };
  }

  EP.mecanica('repartir', {
    asignatura: 'mates',
    fondo: () => 'papel',
    // la misma altura para repartir chispas y para la etiqueta que viene despues
    bandeja(paso, medidas) {
      if (paso.modo === 'cada' || paso.modo === 'etiqueta') return medidas.corta ? 126 : 136;
      return Math.max(92, Math.ceil(enMonton(paso) / porFila(medidas)) * PASO + 12);
    },
    validar(paso, util) {
      const malo = [], m = paso.modo;
      const hay = (n) => !util || !util.dibujo || util.dibujo(n);
      if (!hay(paso.cosa)) malo.push('falta el dibujo ' + paso.cosa);
      if (!hay(paso.caja)) malo.push('falta el dibujo ' + paso.caja);
      if (m !== 'doble' && !FILAS[cuantas(paso)]) malo.push('demasiados recipientes');
      if (enMonton(paso) > 24) malo.push('demasiadas cosas para el monton');
      if (m === 'partes' && paso.grupos * paso.cada !== paso.total) malo.push('el reparto no es exacto');
      else if (m === 'cada' && !(paso.grupos * paso.cada === paso.total && paso.sobran >= 0)) malo.push('grupos x cada no da el total');
      else if (m === 'grupos' && !(paso.grupos * paso.cada === paso.total && paso.cajas >= paso.grupos)) malo.push('los grupos no cuadran');
      else if (m === 'etiqueta') {
        if (paso.grupos * paso.cada !== paso.respuesta) malo.push('la respuesta no es grupos x cada');
        if (paso.fichas.filter((v) => v === paso.respuesta).length !== 1) malo.push('la respuesta debe estar una vez en las fichas');
        if (util && util.distintos && util.distintos(paso.fichas) === false) malo.push('fichas repetidas');
      } else if (m === 'doble' && !(paso.base * 2 === paso.meta && paso.reserva > paso.meta)) malo.push('la meta es el doble de la base y el monton debe pasar de ella');
      else if (!['partes', 'cada', 'grupos', 'doble'].includes(m)) malo.push('modo desconocido');
      return malo;
    },
    montar
  });
})();
