// formula (pantalla aprobada 5): echar al caldero la cantidad justa de cosas, con su color y su talla.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const TALLA = { g: 70, p: 38, '': 56 };
  // sitios a flote, desde el centro de la boca hacia los lados
  const FLOTE = [-1, 1, 0, -2, 2, -1.5, 1.5, -0.5, 0.5];
  const bloque = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, hijos);

  // proporcion alto/ancho de un dibujo: las plumas van mas altas, como en la pantalla aprobada
  function alargado(nombre) {
    const d = EP.arte.dibujos[nombre];
    const [, , w, h] = d.v.split(/\s+/).map(Number);
    return h / w > 1.3 ? 1.4 : 1;
  }

  // reparte las cajas en filas holgadas sin que se toquen
  function colocar(cajas, W, H, azar) {
    // en pantallas altas las cosas crecen, como las plumas de la pantalla aprobada
    for (let f = H > 340 ? 1.65 : H > 260 ? 1.45 : 1.25; f > 0.5; f -= 0.04) {
      const filas = [[]];
      let largo = 0;
      for (const c of cajas) {
        const w = Math.max(48, c.w * f);
        if (filas[filas.length - 1].length && largo + w + 10 > W) { filas.push([]); largo = 0; }
        filas[filas.length - 1].push(c);
        largo += w + 10;
      }
      // las filas, parejas
      const n = filas.length, por = Math.ceil(cajas.length / n);
      const parejas = Array.from({ length: n }, (_, i) => cajas.slice(i * por, (i + 1) * por)).filter((x) => x.length);
      if (parejas.some((fila) => fila.reduce((s, c) => s + Math.max(48, c.w * f) + 6, 0) > W)) continue;
      const altos = parejas.map((fila) => Math.max(...fila.map((c) => Math.max(48, c.h * f))));
      const total = altos.reduce((a, b) => a + b, 0);
      if (total + 8 * (parejas.length - 1) > H && f > 0.56) continue;
      // juntas y mas cerca del caldero que de la frase, no repartidas por toda la zona
      const aire = Math.max(0, Math.min(26, (H - total) / (parejas.length + 0.4)));
      let y = Math.max(0, H - total - aire * (parejas.length - 1)) * 0.6;
      parejas.forEach((fila, i) => {
        const celda = Math.min(W / fila.length, Math.max(...fila.map((c) => Math.max(48, c.w * f))) + 34);
        const x0 = (W - celda * fila.length) / 2;
        fila.forEach((c, j) => {
          const w = c.w * f, h = c.h * f;
          const holgura = Math.max(0, celda - Math.max(48, w) - 6), sube = Math.min(aire * 0.8, 26);
          c.cx = x0 + celda * (j + 0.5) + (azar.azar() - 0.5) * holgura * 0.7;
          c.cy = y + altos[i] / 2 + (azar.azar() - 0.5) * sube;
          c.tw = w; c.th = h;
        });
        y += altos[i] + Math.max(6, aire);
      });
      return f;
    }
    return 1;
  }

  const vale = (c, p) => (p.de ? p.de.includes(c.dibujo) : c.dibujo === p.dibujo && (!p.color || c.color === p.color) && (!p.tam || c.tam === p.tam));

  // primer problema de lo que hay dentro, y las cosas que sobran
  function juzga(dentro, pide) {
    const de = pide.find((p) => p.de);
    const admite = (c) => pide.some((p) => (p.de ? p.de.includes(c.dibujo) : p.dibujo === c.dibujo));
    const ajenas = dentro.filter((c) => !admite(c));
    if (ajenas.length) return { clave: 'cosa', fuera: ajenas };
    if (!de) {
      const color = dentro.filter((c) => !pide.some((p) => p.dibujo === c.dibujo && (!p.color || p.color === c.color)));
      if (color.length) return { clave: 'color', fuera: color };
      const tam = dentro.filter((c) => !pide.some((p) => vale(c, p)));
      if (tam.length) return { clave: 'tam', fuera: tam };
    }
    const sobran = [];
    let mal = false;
    if (de) {
      const vistos = new Set();
      for (const c of dentro) if (vistos.has(c.dibujo) || vistos.size >= de.n) sobran.push(c); else vistos.add(c.dibujo);
      mal = vistos.size !== de.n || sobran.length > 0;
    } else {
      for (const p of pide) {
        const suyas = dentro.filter((c) => vale(c, p));
        sobran.push(...suyas.slice(p.n));
        if (suyas.length !== p.n) mal = true;
      }
    }
    return mal ? { clave: 'numero', fuera: sobran } : null;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim;
    const [bx, by, bw] = ctx.boca;
    const guardado = ctx.memoria.formula && ctx.memoria.formula.paso === ctx.orden ? ctx.memoria.formula.dentro : [];

    let cosas = [];
    paso.cosas.forEach(([dibujo, color, tam, n]) => {
      for (let i = 0; i < n; i++) cosas.push({ dibujo, color, tam, w: TALLA[tam || ''], h: TALLA[tam || ''] * alargado(dibujo) });
    });
    cosas = ctx.azar.baraja(cosas);
    const altoLibre = Math.max(100, by - 34);
    colocar(cosas, ctx.ancho, altoLibre, ctx.azar);

    let acabado = false, juzgando = false, enVuelo = 0;
    const flote = new Array(FLOTE.length).fill(null);
    const pasoX = Math.min(48, bw * 0.19);
    const capaHuecos = el('div', { class: 'm-formula-capa' }), capaPuestos = el('div', { class: 'm-formula-capa' });

    // ---- las cosas
    cosas.forEach((c, i) => {
      const w = Math.max(48, c.tw), h = Math.max(48, c.th);
      const s = EP.ui.dibujo(c.dibujo, { tam: c.tw, color: c.color || undefined });
      s.setAttribute('width', '100%');
      s.setAttribute('height', '100%');
      // las plumas se ponen de pie, como en la pantalla aprobada
      const gira = (c.dibujo === 'pluma' ? -32 : 0) + ctx.azar.entero(-9, 9);
      const giro = el('div', { class: 'm-formula-giro', style: { left: (w - c.tw) / 2 / w * 100 + '%', top: (h - c.th) / 2 / h * 100 + '%', width: c.tw / w * 100 + '%', height: c.th / h * 100 + '%', transform: `rotate(${gira}deg)` } }, s);
      const meneo = el('div', { class: 'm-formula-meneo' + (i < 8 ? ' m-formula-mece' : ''), style: { animationDelay: -ctx.azar.azar() * 4 + 's' } }, giro);
      const cuerpo = el('div', { class: 'm-formula-cuerpo' }, meneo);
      const cosa = el('div', { class: 'm-formula-cosa', style: { width: '100%', height: '100%' }, data: { d: c.dibujo } }, cuerpo);
      const casa = bloque('m-formula-casa', c.cx - w / 2, c.cy - h / 2, w, h, cosa);
      const env = el('div', { 'data-entra': true, class: 'm-formula-capa' }, casa);
      capaPuestos.append(env);
      Object.assign(c, { i, w, h, env, cosa, cuerpo, casa, meneo, sitio: -1, hueco: null });
    });
    ctx.zona.append(capaPuestos, capaHuecos);

    const dentro = () => cosas.filter((c) => c.sitio >= 0);
    const anota = () => { ctx.memoria.formula = { paso: ctx.orden, dentro: dentro().map((c) => [c.i, c.sitio]) }; };

    // hueco a flote k para la cosa c: la linea del caldo corta su tercio de abajo
    function hueco(c, k) {
      const talla = Math.min(1.25, Math.max(0.94, c.tw / c.w)), w = c.w * talla, h = c.h * talla, fila = [1, 1, 0, 0, 0, 1, 1, 1, 0][k];
      const x = bx + FLOTE[k] * pasoX, y = by + (fila ? 7 : -5);
      const d = bloque('m-formula-hueco', x - w / 2, y - h * 0.68, w, h);
      d.style.zIndex = fila ? 2 : 1;
      return d;
    }
    const libre = () => flote.findIndex((x) => !x);
    // el hueco donde caera: se prepara antes, para que un toque lo mande derecho alli
    function preparar(c) {
      const k = libre();
      if (c.marca) c.marca.remove();
      c.marca = hueco(c, k);
      c.marca.epSitio = k;
      capaHuecos.append(c.marca);
      return c.marca;
    }

    function entra(c, { ms = 520, alto = 70 } = {}) {
      if (acabado || juzgando || c.sitio >= 0 || c.cosa.epMudando) return;
      ctx.toca();
      const marca = c.marca && flote[c.marca.epSitio] === null ? c.marca : preparar(c);
      c.marca = null;
      c.hueco = marca;
      c.sitio = marca.epSitio;
      flote[c.sitio] = c;
      anota();
      c.meneo.classList.add('m-formula-flota');
      enVuelo++;
      anim.mudar(c.cosa, marca, { ms, alto }).then(() => {
        enVuelo--;
        if (c.sitio < 0) return;
        ctx.salpicar(c.color || undefined);
        if (EP.sonido) EP.sonido.toca('gota');
        anim.fotogramas(c.cuerpo, [{ y: 11, escY: 0.94, en: 0.3 }, { y: -5, en: 0.62 }, { y: 0, escY: 1, en: 1 }], { ms: 520 });
      });
    }
    function sale(c, { ms = 560, alto = 60, espera = 0 } = {}) {
      if (c.sitio < 0) return Promise.resolve();
      flote[c.sitio] = null;
      c.sitio = -1;
      anota();
      const viejo = c.hueco;
      c.hueco = null;
      enVuelo++;
      c.env.style.zIndex = 40;
      return anim.espera(espera).then(() => {
        c.meneo.classList.remove('m-formula-flota');
        return anim.mudar(c.cosa, c.casa, { ms, alto });
      }).then(() => { enVuelo--; viejo.remove(); c.env.style.zIndex = ''; });
    }

    cosas.forEach((c) => {
      EP.gestos.arrastrable(c.cosa, {
        destinos: () => {
          if (acabado || juzgando) return [];
          return [c.sitio >= 0 ? c.casa : preparar(c)];
        },
        alCoger: () => { c.env.style.zIndex = 40; ctx.toca(); },
        alSoltar: () => { c.env.style.zIndex = ''; },
        al: (destino, { x, y }) => {
          if (acabado || juzgando) return false;
          const [, zy] = ctx.punto([x, y]);
          if (c.sitio >= 0) {
            // fuera del caldero: vuelve a su sitio
            if (!destino && zy > by - 40) return false;
            sale(c, { alto: 30 });
            return true;
          }
          if (!destino && zy < by - 60) return false;
          entra(c, { ms: 420, alto: 24 });
          return true;
        }
      });
    });

    // lo que ya estaba dentro (la pantalla cambio de tamano)
    for (const [i, k] of guardado) {
      const c = cosas[i];
      if (!c || flote[k]) continue;
      c.hueco = hueco(c, k);
      capaHuecos.append(c.hueco);
      c.hueco.append(c.cosa);
      c.sitio = k;
      flote[k] = c;
      c.meneo.classList.add('m-formula-flota');
    }

    const origen = bloque('m-formula-origen', bx - 4, by - 30, 8, 8);
    ctx.zona.append(origen);
    const listo = ctx.listo(comprobar);

    function comprobar() {
      if (acabado || juzgando) return;
      juzgando = true;
      const asienta = () => (enVuelo ? anim.espera(80).then(asienta) : Promise.resolve());
      asienta().then(() => {
        const lista = dentro();
        const problema = juzga(lista, paso.pide);
        if (!problema) { celebrar(lista); return; }
        const salen = problema.fuera.map((c, i) => sale(c, { alto: 90, espera: i * 80 }));
        if (!problema.fuera.length) {
          lista.forEach((c) => anim.fotogramas(c.cuerpo, [{ y: -10, giro: -6, en: 0.3 }, { y: 4, giro: 5, en: 0.65 }, { y: 0, giro: 0, en: 1 }], { ms: 500 }));
        }
        Promise.all(salen).then(() => ctx.fallo(problema.clave, { origen })).then(() => { juzgando = false; });
      });
    }

    function celebrar(lista) {
      acabado = true;
      const cada = Math.min(110, 560 / Math.max(1, lista.length));
      lista.forEach((c, i) => {
        anim.espera(i * cada).then(() => {
          c.meneo.classList.remove('m-formula-flota');
          anim.fotogramas(c.cuerpo, [{ y: -12, escY: 1.06, en: 0.3, curva: 'salida' }, { y: c.h * 0.85, escY: 0.9, op: 0, en: 1 }], { ms: 480 });
          return anim.espera(250);
        }).then(() => { ctx.salpicar(c.color || 'violeta'); if (EP.sonido) EP.sonido.toca('gota'); });
      });
      anim.espera(lista.length * cada + 520).then(() => ctx.acierto({ origen }));
    }

    const tocar = (e) => ({ tipo: 'tocar', en: e });
    // lo que hay que quitar y echar desde el estado actual
    function faltan() {
      const lista = dentro();
      const quitar = [], quedan = [];
      const vistos = new Set();
      const cuenta = paso.pide.map(() => 0);
      for (const c of lista) {
        const j = paso.pide.findIndex((p, n) => vale(c, p) && cuenta[n] < p.n && !(p.de && vistos.has(c.dibujo)));
        if (j < 0) quitar.push(c); else { cuenta[j]++; vistos.add(c.dibujo); quedan.push(c); }
      }
      const poner = [];
      paso.pide.forEach((p, j) => {
        for (const c of cosas) {
          if (cuenta[j] >= p.n) break;
          if (c.sitio >= 0 || poner.includes(c) || !vale(c, p) || (p.de && vistos.has(c.dibujo))) continue;
          poner.push(c); cuenta[j]++; vistos.add(c.dibujo);
        }
      });
      return { quitar, poner };
    }

    return {
      jugadas() {
        if (acabado) return [];
        const { quitar, poner } = faltan();
        return [...quitar.map((c) => tocar(c.cosa)), ...poner.map((c) => tocar(c.cosa)), tocar(listo.el)];
      },
      jugadaMala() {
        if (acabado) return null;
        const lista = dentro();
        if (juzga(lista, paso.pide)) return [tocar(listo.el)];
        return [tocar(lista[0].cosa), tocar(listo.el)];
      },
      demo: () => tocar(cosas[0].cosa)
    };
  }

  EP.mecanica('formula', {
    asignatura: 'ingles',
    fondo: () => 'caldero',
    validar(paso, util) {
      const malo = [];
      const todas = [];
      for (const [dibujo, color, tam, n] of paso.cosas) {
        if (!util.dibujo(dibujo)) malo.push('no hay dibujo de ' + dibujo);
        if (tam && tam !== 'g' && tam !== 'p') malo.push('talla desconocida ' + tam);
        for (let i = 0; i < n; i++) todas.push({ dibujo, color, tam });
      }
      if (todas.length > 9) malo.push('mas de nueve cosas');
      for (const p of paso.pide) {
        const hay = todas.filter((c) => vale(c, p));
        const distintas = p.de ? new Set(hay.map((c) => c.dibujo)).size : hay.length;
        if (distintas < p.n) malo.push('no hay bastantes para ' + (p.dibujo || p.de.join('/')));
        if (p.de && p.de.length < p.n) malo.push('de: pocos dibujos distintos');
      }
      return malo;
    },
    montar
  });
})();
