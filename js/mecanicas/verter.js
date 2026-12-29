// verter (pantalla aprobada 4): tres frascos de 100, 10 y 1. Diez gotas pequenas se juntan en una mayor.
// Es la mecanica modelo: estado -> montar (DOM y gestos) -> jugadas / demo / siguiente. La carcasa hace el resto.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  // columnas de izquierda a derecha
  const FRASCOS = [
    { valor: 100, dibujo: 'frasco_centenas', rotulo: 'centenas', talla: 108, vuela: 34, cifra: 18 },
    { valor: 10, dibujo: 'frasco_decenas', rotulo: 'decenas', talla: 96, vuela: 27, cifra: 17 },
    { valor: 1, dibujo: 'frasco_unidades', rotulo: 'unidades', talla: 82, vuela: 20, cifra: 17 }
  ];
  const cifras = (n) => [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];

  // una gota: llena (violeta) o el hueco punteado
  function gota(ancho, llena = true) {
    const relleno = llena ? 'fill="#8E68CF" stroke="#0A070C" stroke-width="3"' : 'fill="none" stroke="#8F7C99" stroke-width="2.4" stroke-dasharray="4 4"';
    const brillo = llena ? '<path d="M9 23C9 27 11 29 14 30" stroke="#FBFAFC" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : '';
    return el('svg', { class: 'm-verter-gota', width: ancho, height: ancho * 4 / 3, viewBox: '0 0 30 40', 'aria-hidden': 'true', html: `<path d="M15 3C20 12 27 18 27 26A12 12 0 1 1 3 26C3 18 10 12 15 3Z" ${relleno} stroke-linejoin="round"/>${brillo}` });
  }
  // bloque centrado en (x, y) que se mueve con EP.anim
  const pieza = (clase, x, y, ancho, alto, hijo) => el('div', { class: clase, style: { left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto } }, hijo);

  // el numero del rotulo, colocado sobre la etiqueta en blanco del dibujo
  function frasco(f, tam) {
    const caja = el('div', { class: 'm-verter-dibujo', style: { width: tam, height: tam } }, EP.ui.dibujo(f.dibujo, { tam }));
    const d = EP.arte && EP.arte.dibujos && EP.arte.dibujos[f.dibujo];
    let e = { x: tam / 2, y: tam * 0.74 };
    if (d && d.etiqueta) {
      const [vx, vy, vw, vh] = d.v.split(/\s+/).map(Number), [x, y, w, h] = d.etiqueta, k = tam / Math.max(vw, vh);
      e = { x: (tam - vw * k) / 2 + (x + w / 2 - vx) * k, y: (tam - vh * k) / 2 + (y + h / 2 - vy) * k };
    }
    caja.append(el('span', { class: 'm-verter-cifra' + (f.valor > 99 ? ' m-verter-cifra-larga' : ''), text: f.valor, style: { left: e.x - 24, top: e.y - 11, fontSize: f.cifra } }));
    return caja;
  }

  // el numero "Llevas", cuyas cifras ruedan una a una
  function marcador(rotulo, corta) {
    const ancho = corta ? 112 : 130, alto = corta ? 64 : 76;
    const casillas = [0, 1, 2].map(() => el('span', { class: 'm-verter-casilla' }, el('span', { class: 'm-verter-num' })));
    const caja = EP.ui.parche({
      ancho, alto, semilla: 14, costura: null, borde: 3.2,
      contenido: el('div', {}, el('div', { class: 'm-verter-llevas', text: rotulo }), el('div', { class: 'm-verter-total' }, casillas))
    });
    let visto = null;
    return {
      el: caja, ancho, alto,
      poner(n, anim) {
        const antes = visto === null ? '' : String(visto).padStart(3, ' '), ahora = String(n).padStart(3, ' ');
        const sentido = visto === null || n >= visto ? 1 : -1;
        casillas.forEach((c, i) => {
          c.style.display = ahora[i] === ' ' ? 'none' : '';
          if (ahora[i] === antes[i]) return;
          const viejo = c.lastChild, nuevo = el('span', { class: 'm-verter-num', text: ahora[i] });
          Array.from(c.children).slice(0, -1).forEach((x) => x.remove());
          if (!anim) { c.replaceChildren(nuevo); return; }
          c.append(nuevo);
          anim.pose(nuevo, { y: 36 * sentido });
          anim.a(nuevo, { y: 0 }, { ms: 380, curva: 'gelatina', espera: (2 - i) * 40 });
          anim.a(viejo, { y: -36 * sentido }, { ms: 220, curva: 'salida', espera: (2 - i) * 40 }).then(() => viejo.remove());
        });
        visto = n;
      }
    };
  }

  function montar(ctx, paso) {
    const rotulos = EP.datos.avisos.verter.rotulos;
    const corta = ctx.medidas.corta, anim = ctx.anim;
    const anchoCol = (ctx.medidas.ancho - 12) / 3, suelo = corta ? 76 : 112;
    // en pantallas bajas las gotas son menores y las dos filas van mas juntas, para no pisar la barra
    const tamGota = corta ? 14 : 19, fila = corta ? 13 : 17, arriba = suelo + (corta ? 20 : 23);

    // ---- estado: lo echado (total, al momento) y lo que ya ha caido en el caldero (visto)
    let meta = paso.meta, inicio = paso.inicio || 0;
    let total = inicio, visto = inicio, acabado = false, juzgando = false;
    // cada echada: { valor, i, cayo, anulada }. Se guarda en ctx.memoria: si cambia el tamano de la pantalla,
    // la carcasa vuelve a montar el paso y lo echado sigue en el caldero
    const guardado = ctx.memoria.verter;
    let orden = ctx.orden;              // numero de paso; sube tambien cuando se sigue con siguiente()
    let historia = guardado && guardado.paso === orden ? guardado.historia.filter((h) => !h.anulada) : [];
    historia.forEach((h) => { h.cayo = true; h.g = null; total += h.valor; });
    visto = total;
    const anota = () => { ctx.memoria.verter = { paso: orden, historia }; };
    anota();
    const pendientes = new Set();       // vuelos y fusiones en marcha
    const contadores = [[], [], []];    // gotas puestas en cada columna
    const porLlegar = [0, 0, 0];        // gotas mayores que aun vienen de camino

    // ---- bandeja: frasco, nombre y contador
    const columnas = FRASCOS.map((f, i) => {
      const col = el('div', { class: 'm-verter-col', 'data-entra': true, style: { left: 6 + i * anchoCol, width: anchoCol } });
      const tam = Math.round(f.talla * (corta ? 0.68 : 1));
      const cuerpo = frasco(f, tam);
      cuerpo.style.left = (anchoCol - 6 - tam) / 2 + 'px';
      const boton = el('button', { type: 'button', class: 'm-verter-frasco', 'aria-label': rotulos[f.rotulo] + ' ' + f.valor, style: { left: 3, width: anchoCol - 6, height: suelo + 22 } }, cuerpo);
      const hueco = gota(tamGota, false);
      hueco.classList.add('m-verter-hueco');
      Object.assign(hueco.style, { left: (anchoCol - tamGota) / 2 + 'px', top: arriba + 'px' });
      col.append(boton, el('div', { class: 'm-verter-nombre', text: rotulos[f.rotulo], style: { top: suelo } }), hueco);
      ctx.bandeja.append(col);
      EP.gestos.tocar(boton, () => echar(i), { apretar: false, sonido: null });
      return { f, col, boton, cuerpo, tam, hueco };
    });

    // sitio de la gota k de una columna con n gotas: filas de cinco, centradas
    function sitio(i, k, n) {
      const enFila = Math.min(5, n - (k < 5 ? 0 : 5));
      return { x: anchoCol / 2 + ((k % 5) - (enFila - 1) / 2) * (tamGota + 2), y: arriba + tamGota * 2 / 3 + (k < 5 ? 0 : fila) };
    }
    function ordenar(i) {
      const lista = contadores[i];
      columnas[i].hueco.style.opacity = lista.length || porLlegar[i] ? '0' : '1';
      lista.forEach((g, k) => {
        const s = sitio(i, k, lista.length);
        anim.a(g, { x: s.x - g.epX, y: s.y - g.epY }, { ms: 300 });
      });
    }
    function nuevaGota(i, animada) {
      const n = contadores[i].length + 1, s = sitio(i, n - 1, n);
      const g = pieza('m-verter-cuenta', s.x, s.y, tamGota, tamGota * 4 / 3, gota(tamGota));
      g.epX = s.x; g.epY = s.y;
      columnas[i].col.append(g);
      contadores[i].push(g);
      // animada es la escala de partida: la gota nueva crece; la que llega de fundirse se asienta
      if (animada) { anim.pose(g, { esc: animada }); anim.a(g, { esc: 1 }, { ms: 450, curva: 'gelatina' }); }
      ordenar(i);
      return g;
    }
    function quitaGota(i) {
      const g = contadores[i].pop();
      anim.a(g, { esc: 0.1, op: 0 }, { ms: 200, curva: 'salida' }).then(() => g.remove());
      ordenar(i);
    }
    // iguala los contadores a las cifras de lo que hay en el caldero
    function igualar(animada) {
      cifras(visto).forEach((d, i) => {
        const quiero = Math.max(0, d - porLlegar[i]);
        while (contadores[i].length < quiero) nuevaGota(i, animada ? 0.2 : 0);
        while (contadores[i].length > quiero) quitaGota(i);
        ordenar(i);
      });
    }

    // ---- el caldero: el numero
    const num = marcador(rotulos.llevas, corta);
    const [bx, by] = ctx.boca || [ctx.ancho / 2, ctx.alto * 0.6];
    // va bajo la boca; si no cabe (pantallas muy bajas) se aparta a la izquierda para no tapar el caldero
    const tapa = ctx.alto - num.alto - 2 < by - 6;
    Object.assign(num.el.style, {
      position: 'absolute',
      left: (tapa ? 0 : Math.max(0, Math.min(ctx.ancho - num.ancho, bx - num.ancho / 2))) + 'px',
      top: Math.min(ctx.alto - num.alto - 2, by + (corta ? 10 : 20)) + 'px'
    });
    num.el.setAttribute('data-entra', '');
    ctx.zona.append(num.el);
    num.poner(visto);
    igualar(false);

    // ---- botones
    const quitar = ctx.boton(EP.datos.textos.etapa.quitar, { al: deshacer, activo: historia.length > 0 });
    const listo = ctx.listo(comprobar);

    function sigue(promesa) {
      pendientes.add(promesa);
      promesa.then(() => pendientes.delete(promesa));
    }

    // ---- echar: el frasco se alza e inclina, la gota cae en arco a la boca del caldero
    function echar(i) {
      const { f, cuerpo, tam, boton } = columnas[i];
      if (acabado || juzgando) return;
      ctx.toca();
      if (total + f.valor > 999) { ctx.fallo('lleno', { origen: boton }); return; }
      total += f.valor;
      const echada = { valor: f.valor, i, cayo: false, anulada: false };
      historia.push(echada);
      anota();
      quitar.activo(true);

      const [cx, cy] = ctx.punto(cuerpo);
      const lado = bx >= cx ? 1 : -1, giro = lado * 34;
      anim.fotogramas(cuerpo, [
        { y: -22, giro, esc: 1.06, en: 0.32 },
        { y: -24, giro: giro * 1.12, en: 0.58, curva: 'suave' },
        { y: 0, giro: 0, esc: 1, en: 1 }
      ], { ms: 620 });
      if (EP.sonido) EP.sonido.toca('toque');

      sigue(anim.espera(150).then(() => {
        if (echada.anulada) return undefined;
        const r = giro * Math.PI / 180;
        const x0 = cx + Math.sin(r) * tam * 0.46, y0 = cy - 22 - Math.cos(r) * tam * 0.46;
        const x1 = bx + ctx.azar.entero(-22, 22), y1 = by - 4;
        const g = pieza('m-verter-vuela', x0, y0, f.vuela, f.vuela * 4 / 3, gota(f.vuela));
        echada.g = g;
        ctx.zona.append(g);
        anim.pose(g, { esc: 0.4 });
        return anim.volar(g, { x: x1 - x0, y: y1 - y0, esc: 1 }, { ms: 520, alto: Math.max(50, (y0 - y1) * 0.45 + 30), curva: 'vaiven' })
          .then(() => (echada.anulada ? undefined : caer(echada, g)));
      }));
    }

    // la gota entra en el caldero
    function caer(echada, g) {
      echada.cayo = true;
      visto += echada.valor;
      if (EP.sonido) EP.sonido.toca('gota');
      ctx.salpicar();
      anim.a(g, { y: EP.anim.leer(g).y + 10, escX: 1.5, escY: 0.25, op: 0 }, { ms: 160, curva: 'salida' }).then(() => g.remove());
      num.poner(visto, anim);
      nuevaGota(echada.i, 0.2);
      if (contadores[echada.i].length >= 10) fundir(echada.i);
    }

    // ---- diez gotas se juntan y son una de la columna de al lado (el numero no cambia)
    function fundir(i) {
      const j = i - 1;
      const diez = contadores[i].splice(0, 10);
      porLlegar[j]++;
      columnas[j].hueco.style.opacity = '0';
      ordenar(i);

      const centroCol = (k) => 6 + anchoCol * (k + 0.5) - 16; // en coordenadas de la zona
      const cx = (centroCol(i) + centroCol(j)) / 2, cy = ctx.alto - 40;
      const vueltas = diez.map((g, k) => {
        const [x, y] = ctx.punto(g);
        // pasa a la zona sin moverse de donde se ve
        Object.assign(g.style, { left: (x - tamGota / 2) + 'px', top: (y - tamGota * 2 / 3) + 'px' });
        anim.pose(g, { x: 0, y: 0, esc: 1 });
        ctx.zona.append(g);
        const punto = (angulo, radio, esc) => ({ x: cx + Math.cos(angulo) * radio - x, y: cy + Math.sin(angulo) * radio - y, esc });
        const a = -Math.PI / 2 + k * Math.PI / 5;
        // corro, giro en espiral y centro
        return anim.fotogramas(g, [
          { ...punto(a, 42, 1.45), en: 0.46, curva: 'vaiven' },
          { ...punto(a + 0.9, 46, 1.35), en: 0.66, curva: 'salida' },
          { ...punto(a + 2.4, 3, 0.7), en: 1 }
        ], { ms: 520, espera: k * 12 }).then(() => g.remove());
      });

      sigue(Promise.all(vueltas).then(() => {
        const tam = tamGota * 2.1;
        const grande = pieza('m-verter-vuela', cx, cy, tam, tam * 4 / 3, gota(tam));
        const onda = pieza('m-verter-onda', cx, cy, 96, 96);
        ctx.zona.append(onda, grande);
        anim.pose(onda, { esc: 0.2 });
        anim.a(onda, { esc: 1.25, op: 0 }, { ms: 420, curva: 'entrada' }).then(() => onda.remove());
        anim.pose(grande, { esc: 0.35 });
        EP.ui.estrellas(grande, { n: 8, color: 'violeta' });
        if (EP.sonido) EP.sonido.toca('brillo');
        return anim.a(grande, { esc: 1.25 }, { ms: 200, curva: 'gelatina' }).then(() => {
          const col = columnas[j], n = contadores[j].length + 1, s = sitio(j, n - 1, n);
          const [x, y] = ctx.punto(col.col);
          const llegada = { x: x - col.col.offsetWidth / 2 + s.x - cx, y: y - col.col.offsetHeight / 2 + s.y - cy, esc: tamGota / tam };
          return anim.volar(grande, llegada, { ms: 300, alto: 44, curva: 'vaiven' });
        }).then(() => {
          grande.remove();
          porLlegar[j]--;
          nuevaGota(j, 1.4);
          if (contadores[j].length >= 10) fundir(j); else igualar(true);
        });
      }));
    }

    // ---- quitar la ultima echada
    function deshacer() {
      if (acabado || juzgando || !historia.length) return;
      const echada = historia.pop();
      anota();
      total -= echada.valor;
      if (!echada.cayo) {
        echada.anulada = true;
        const g = echada.g;
        if (g) anim.a(g, { esc: 0.1, op: 0 }, { ms: 180, curva: 'salida' }).then(() => g.remove());
      } else {
        visto -= echada.valor;
        num.poner(visto, anim);
        igualar(true);
      }
      quitar.activo(historia.length > 0);
    }

    // ---- listo
    function comprobar() {
      if (acabado || juzgando) return;
      juzgando = true;
      const asentado = () => (pendientes.size ? Promise.all(Array.from(pendientes)).then(asentado) : Promise.resolve());
      asentado().then(() => {
        if (total === meta) {
          acabado = true;
          anim.fotogramas(num.el, [{ esc: 1.18, y: -8, en: 0.35 }, { esc: 0.96, y: 0, en: 0.65 }, { esc: 1, en: 1 }], { ms: 600 });
          ctx.salpicar();
          anim.espera(450).then(() => ctx.acierto({ origen: num.el }));
          return;
        }
        const [c, d] = cifras(total), [mc, md] = cifras(meta);
        const clave = c === mc && d === md ? 'decenas' : c === mc ? 'centenas' : total > meta ? 'mucho' : 'poco';
        ctx.fallo(clave, { origen: num.el }).then(() => { juzgando = false; });
      });
    }

    const tocar = (e) => ({ tipo: 'tocar', en: e });
    return {
      jugadas() {
        if (acabado) return [];
        const g = [];
        // primero quitar lo que sobre, despues echar de mayor a menor
        let queda = total, k = historia.length;
        while (queda > meta && k > 0) { queda -= historia[--k].valor; g.push(tocar(quitar.el)); }
        FRASCOS.forEach((f, i) => {
          for (; queda + f.valor <= meta; queda += f.valor) g.push(tocar(columnas[i].boton));
        });
        g.push(tocar(listo.el));
        return g;
      },
      jugadaMala: () => (!acabado && total !== meta ? [tocar(listo.el)] : null),
      demo: () => tocar(columnas[meta >= 100 ? 0 : 1].boton),
      // "echa 20 mas": se sigue con lo que ya hay dentro
      siguiente(nuevo) {
        if (nuevo.inicio !== total) return false;
        meta = nuevo.meta; inicio = total; historia = [];
        acabado = false; juzgando = false;
        orden++;
        anota();
        quitar.activo(false);
        return true;
      }
    };
  }

  EP.mecanica('verter', {
    asignatura: 'mates',
    fondo: () => 'escena',
    bandeja: (paso, medidas) => (medidas.corta ? 130 : 162),
    validar(paso) {
      const malo = [];
      const entero = (n) => Number.isInteger(n) && n >= 0 && n <= 999;
      if (!entero(paso.meta) || paso.meta < 1) malo.push('meta fuera de 1..999');
      if (paso.inicio !== undefined && !(entero(paso.inicio) && paso.inicio < paso.meta)) malo.push('inicio debe ser menor que meta');
      if (paso.suma && paso.suma[0] + paso.suma[1] !== paso.meta) malo.push('la suma no da la meta');
      return malo;
    },
    montar
  });
})();
