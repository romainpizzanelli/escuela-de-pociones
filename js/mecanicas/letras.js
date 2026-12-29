// letras (pantalla aprobada 2): las letras que faltan vuelan a la receta, en la propia linea del libro.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const HUECO = /\{([^}]+)\}/g;

  const trozos = (texto) => texto.split(/\{[^}]+\}/);
  const respuestas = (texto) => Array.from(texto.matchAll(HUECO), (m) => m[1]);

  // el recuadro de puntos violeta
  function marco(ancho) {
    return el('svg', { class: 'm-letras-marco', width: ancho, height: 34, viewBox: `0 0 ${ancho} 34`, 'aria-hidden': 'true' },
      el('rect', { x: 1.8, y: 1.8, width: ancho - 3.6, height: 30.4, rx: 7, fill: 'none', stroke: '#8E68CF', 'stroke-width': 3.2, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }));
  }
  // una frase con sus huecos; cada palabra no se parte nunca
  function escribe(texto) {
    const frag = [], huecos = [];
    let palabra = null;
    const nueva = () => { if (!palabra) { palabra = el('span', { class: 'm-letras-palabra' }); frag.push(palabra); } return palabra; };
    const fijos = trozos(texto), letras = respuestas(texto);
    fijos.forEach((t, i) => {
      t.split(/( )/).forEach((s) => {
        if (s === ' ') { palabra = null; frag.push(document.createTextNode(' ')); } else if (s) nueva().append(s);
      });
      if (i >= letras.length) return;
      const ancho = letras[i].length > 1 ? 46 : 30;
      const h = el('span', { class: 'm-letras-hueco', style: { width: ancho } }, marco(ancho));
      h.epLetra = letras[i];
      nueva().append(h);
      huecos.push(h);
    });
    return { nodos: frag, huecos };
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.medidas.ancho, corta = ctx.medidas.corta;
    const linea = ctx.pagina.texto, caja = linea.parentElement, fila = linea.closest('.ep-pagina-linea');
    const raiz = ctx.zona.parentElement;
    let actual = paso, orden = ctx.orden, acabado = false, ocupado = false, escribiendo = false;
    let huecos = [], fichas = [], subraya = null;

    // ---- la linea de la receta: mas grande y con sitio para la frase mas larga de la variante
    const raya = raiz.querySelector('.ep-pagina-raya');
    const antes = raya.getBoundingClientRect().bottom;
    linea.classList.add('m-letras-linea');
    fila.classList.add('m-letras-fila');
    fila.style.width = (W - 38 - 40) + 'px';
    const entrada = EP.datos.castellano[ctx.receta.id];
    const variante = entrada.variantes.find((v) => v.pasos.some((p) => p.texto === paso.texto)) || { pasos: [paso] };
    let alto = 0;
    for (const p of variante.pasos) {
      linea.replaceChildren(...escribe(p.texto).nodos);
      alto = Math.max(alto, fila.offsetHeight);
    }
    fila.style.minHeight = alto + 'px';
    const pon = (p) => {
      const e = escribe(p.texto);
      linea.replaceChildren(...e.nodos);
      huecos = e.huecos;
    };
    pon(paso);
    // si la linea ha crecido, el enunciado y la zona bajan lo mismo
    let baja = raya.getBoundingClientRect().bottom - antes;
    let altoZona = ctx.alto - baja;
    // pantallas muy bajas: las otras lineas se juntan para que quepan las fichas
    if (altoZona < 90) {
      const antesDe = raya.getBoundingClientRect().bottom;
      raiz.querySelector('.ep-pagina').classList.add('m-letras-apretada');
      const gana = antesDe - raya.getBoundingClientRect().bottom;
      baja -= gana; altoZona += gana;
    }
    const enun = raiz.querySelector('.ep-enunciado');
    enun.style.top = (parseFloat(enun.style.top) + baja) + 'px';
    ctx.zona.style.top = (parseFloat(ctx.zona.style.top) + baja) + 'px';
    ctx.zona.style.height = Math.max(0, altoZona) + 'px';

    // ---- lo que ya estaba puesto (tras un cambio de tamano)
    const guardado = ctx.memoria.letras;
    const puestos = guardado && guardado.orden === orden ? guardado.puestos.slice() : [];
    const anota = () => { ctx.memoria.letras = { orden, puestos }; };
    anota();

    function tinta(h, animada) {
      const txt = h.epLetra;
      const negra = el('span', { class: 'm-letras-tinta', text: txt });
      h.classList.add('m-letras-lleno');
      h.classList.remove('m-letras-activo', 'ep-destino', 'ep-cerca');
      h.replaceChildren(negra);
      if (!animada) return;
      const violeta = el('span', { class: 'm-letras-tinta m-letras-violeta', text: txt });
      h.append(violeta);
      anim.pose(h, { esc: 1.45 });
      anim.a(h, { esc: 1 }, { ms: 450, curva: 'gelatina' });
      anim.claves(violeta, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { ms: 700, curva: 'vaiven' }).then(() => violeta.remove());
    }
    const activo = () => huecos.find((h) => !h.classList.contains('m-letras-lleno'));
    function marcaActivo() {
      huecos.forEach((h) => h.classList.remove('m-letras-activo'));
      const h = activo();
      if (h) h.classList.add('m-letras-activo');
    }
    puestos.forEach((i) => tinta(huecos[i], false));
    marcaActivo();

    // ---- fichas
    const mesa = el('div', { class: 'm-letras-mesa' });
    ctx.zona.append(mesa);
    function ponFichas(lista) {
      const n = lista.length, util = ctx.ancho - 26, sep = n > 2 ? 10 : 16;
      const tam = Math.round(Math.max(48, Math.min(corta ? 84 : 104, altoZona - 6, (util - sep * (n - 1)) / n)));
      const total = n * tam + (n - 1) * sep;
      // como en la pantalla aprobada: abajo, a la derecha de Pista; nunca pisando la barra
      const y = Math.max(0, Math.min(altoZona - tam - 2, Math.max(6, (altoZona - tam) * 0.6)));
      const x0 = Math.max(0, (util - total) / 2);
      mesa.replaceChildren();
      fichas = lista.map((letra, i) => {
        const hueco = el('div', { class: 'm-letras-sitio', 'data-entra': true, style: { left: x0 + i * (tam + sep), top: y, width: tam, height: tam } });
        const ficha = EP.ui.ficha({ texto: letra, ancho: tam, alto: tam, tam: Math.round(tam * (letra.length > 1 ? 0.48 : 0.58)), semilla: 31 + i * 7 });
        ficha.classList.add('m-letras-ficha');
        const giro = el('div', { class: 'm-letras-giro' }, ficha);
        giro.style.transform = `rotate(${[-3, 2.5, -1.5][i % 3]}deg)`;
        const boton = el('button', { type: 'button', class: 'm-letras-boton', 'aria-label': letra, style: { width: tam, height: tam } }, el('div', { class: 'm-letras-encoge' }, giro));
        hueco.append(boton);
        mesa.append(hueco);
        arrastra(boton, letra, tam);
        return { letra, boton };
      });
    }

    function arrastra(boton, letra, tam) {
      let x0 = 0, y0 = 0, movido = false, pieza = null;
      // antes que la carcasa: saber si es un toque (va al hueco activo) o un arrastre (a cualquier hueco)
      boton.addEventListener('pointerdown', (ev) => {
        x0 = ev.clientX; y0 = ev.clientY; movido = false;
        const mueve = (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) movido = true; };
        const fin = () => { window.removeEventListener('pointermove', mueve, true); window.removeEventListener('pointerup', fin, true); window.removeEventListener('pointercancel', fin, true); };
        window.addEventListener('pointermove', mueve, true);
        window.addEventListener('pointerup', fin, true);
        window.addEventListener('pointercancel', fin, true);
      });
      EP.gestos.arrastrable(boton, {
        copia: true,
        destinos: () => {
          if (acabado || ocupado || escribiendo) return [];
          const vacios = huecos.filter((h) => !h.classList.contains('m-letras-lleno'));
          return movido ? vacios : vacios.slice(0, 1);
        },
        alCoger() {
          const capa = EP.capas.etapa, tocado = !movido;
          // la copia se crea justo despues de este aviso
          Promise.resolve().then(() => {
            const c = capa.lastElementChild;
            if (!c || !c.classList.contains('m-letras-boton')) return;
            pieza = c;
            if (tocado) { ocupado = true; EP.anim.a(c.firstChild, { esc: Math.min(0.55, 40 / tam) }, { ms: 380, curva: 'vaiven' }); }
          });
        },
        al: (destino, info) => cae(destino, info.pieza || pieza, letra, tam)
      });
    }

    function cae(destino, pieza, letra, tam) {
      // etapa ya cerrada o montada de nuevo: la copia desaparece sin mas
      if (!ctx.zona.isConnected) return true;
      const i = huecos.indexOf(destino);
      if (i < 0 || destino.classList.contains('m-letras-lleno') || acabado) { ocupado = false; return false; }
      ocupado = true;
      const chica = Math.min(0.55, 40 / tam), dentro = pieza.firstChild;
      const encogida = EP.anim.leer(dentro).esc < 0.9 ? Promise.resolve() : EP.anim.a(dentro, { esc: chica }, { ms: 200, curva: 'salida' });
      if (letra === destino.epLetra) {
        return encogida.then(() => {
          ocupado = false;
          if (!ctx.zona.isConnected) return true;
          ctx.toca();
          puestos.push(i);
          anota();
          if (EP.sonido) EP.sonido.toca('gota');
          tinta(destino, true);
          marcaActivo();
          if (activo()) ctx.parcial({ origen: destino }); else termina(destino);
          return true;
        });
      }
      return encogida.then(() => {
        if (!ctx.zona.isConnected) return true;
        const [x, y] = ctx.punto(destino);
        const gota = el('div', { class: 'm-letras-gota', style: { left: x - 6, top: y + 6 }, html: '<svg width="12" height="16" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 3C20 12 27 18 27 26A12 12 0 1 1 3 26C3 18 10 12 15 3Z" fill="#8E68CF" stroke="#0A070C" stroke-width="5"/></svg>' });
        ctx.zona.append(gota);
        anim.pose(gota, { esc: 0.3 });
        anim.fotogramas(gota, [{ esc: 1, y: 6, en: 0.3 }, { y: 46, escX: 0.85, escY: 1.2, en: 0.82, curva: 'salida' }, { y: 50, escX: 1.6, escY: 0.3, op: 0, en: 1 }], { ms: 650 }).then(() => gota.remove());
        ctx.fallo(undefined, { origen: destino });
        const p = EP.anim.leer(pieza);
        return EP.anim.fotogramas(pieza, [{ x: p.x - 5, giro: -9, en: 0.2 }, { x: p.x + 5, giro: 9, en: 0.45 }, { x: p.x - 3, giro: -5, en: 0.7 }, { x: p.x, giro: 0, en: 1 }], { ms: 420 }).then(() => {
          EP.anim.a(dentro, { esc: 1 }, { ms: 500, curva: 'pluma' });
          ocupado = false;
          return false;
        });
      });
    }

    // la linea entera se subraya a mano, de izquierda a derecha
    function termina(ultimo) {
      acabado = true;
      const base = caja.getBoundingClientRect(), renglones = [];
      for (const p of linea.querySelectorAll('.m-letras-palabra')) {
        const r = p.getBoundingClientRect();
        const t = renglones.find((q) => Math.abs(q.y - r.bottom) < 14);
        if (t) { t.x0 = Math.min(t.x0, r.left - base.left); t.x1 = Math.max(t.x1, r.right - base.left); } else renglones.push({ y: r.bottom, x0: r.left - base.left, x1: r.right - base.left });
      }
      subraya = el('svg', { class: 'm-letras-raya', width: caja.offsetWidth, height: caja.offsetHeight + 8 });
      const trazos = renglones.map((t, k) => {
        const y = t.y - base.top - 1, a = t.x0, b = t.x1;
        return el('path', { d: `M${a} ${y}Q${a + (b - a) * 0.3} ${y + 3} ${a + (b - a) * 0.6} ${y + (k % 2 ? 0 : 1)}T${b + 3} ${y - 1}`, pathLength: 1, fill: 'none', stroke: '#8E68CF', 'stroke-width': 3.6, 'stroke-linecap': 'round' });
      });
      subraya.append(...trazos);
      caja.append(subraya);
      const cada = 500 / trazos.length;
      trazos.forEach((t, k) => {
        t.style.strokeDasharray = '1 2';
        anim.claves(t, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms: cada, espera: 250 + k * cada, curva: 'vaiven' });
      });
      anim.espera(850).then(() => ctx.acierto({ origen: ultimo }));
    }

    function cambiaDibujo(nombre) {
      const sitio = fila.querySelector('.ep-pagina-icono'), viejo = sitio.firstElementChild;
      const dibujos = EP.arte.dibujos;
      const n = dibujos[nombre + '_dije'] ? nombre + '_dije' : nombre;
      if (!viejo || viejo.getAttribute('data-dibujo') === n) return;
      const nuevo = EP.ui.dibujo(n, { tam: +viejo.getAttribute('width'), estado: 'ahora' });
      sitio.replaceChildren(nuevo);
      anim.pose(nuevo, { esc: 0.2, giro: -30 });
      anim.a(nuevo, { esc: 1, giro: 0 }, { ms: 600, curva: 'gelatina', espera: 200 });
    }

    ponFichas(paso.fichas);
    const tocar = (e) => ({ tipo: 'tocar', en: e });
    const hacia = (letra, h) => ({ tipo: 'arrastrar', de: fichas.find((f) => f.letra === letra).boton, a: h });
    return {
      jugadas() {
        if (acabado) return [];
        return huecos.filter((h) => !h.classList.contains('m-letras-lleno')).map((h) => hacia(h.epLetra, h));
      },
      jugadaMala() {
        const h = activo();
        if (acabado || !h) return null;
        return [hacia(actual.fichas.find((f) => f !== h.epLetra), h)];
      },
      // siempre la ultima ficha, sea o no la buena: no dice la respuesta
      demo: () => tocar(fichas[fichas.length - 1].boton),
      siguiente(nuevo) {
        const iguales = JSON.stringify(nuevo.fichas) === JSON.stringify(actual.fichas);
        actual = nuevo;
        orden++;
        puestos.length = 0;
        anota();
        acabado = false; escribiendo = true; ocupado = false;
        if (!iguales) ponFichas(nuevo.fichas);
        const raya2 = subraya;
        subraya = null;
        if (raya2) anim.claves(raya2, [{ opacity: 1 }, { opacity: 0 }], { ms: 220 }).then(() => raya2.remove());
        cambiaDibujo(nuevo.dibujo);
        if (EP.sonido) EP.sonido.toca('pagina');
        anim.claves(linea, [{ opacity: 1 }, { opacity: 0 }], { ms: 220, curva: 'salida' }).then(() => {
          pon(nuevo);
          marcaActivo();
          linea.style.opacity = '';
          anim.claves(linea, [{ clipPath: 'inset(-12px 100% -12px -4px)' }, { clipPath: 'inset(-12px -8px -12px -4px)' }], { ms: 650, curva: 'vaiven' }).then(() => {
            linea.style.clipPath = '';
            escribiendo = false;
          });
        });
        return true;
      }
    };
  }

  EP.mecanica('letras', {
    asignatura: 'castellano',
    fondo: () => 'pagina',
    validar(paso) {
      const malo = [], r = respuestas(paso.texto);
      if (!r.length) malo.push('el texto no tiene huecos');
      if (!Array.isArray(paso.fichas) || paso.fichas.length < 2) malo.push('hacen falta dos fichas');
      else {
        if (new Set(paso.fichas).size !== paso.fichas.length) malo.push('fichas repetidas');
        for (const x of r) if (!paso.fichas.includes(x)) malo.push('no hay ficha para ' + x);
      }
      return malo;
    },
    montar
  });
})();
