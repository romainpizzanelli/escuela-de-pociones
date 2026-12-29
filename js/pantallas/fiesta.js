// La fiesta de la luna llena: los clientes, las veinte pociones y el diploma.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let F = null;

  // la huella del sapo, el sello del diploma
  const HUELLA = '<g fill="#8E68CF" stroke="#0A070C" stroke-width="2.6" stroke-linejoin="round"><path d="M30 34C40 33 47 40 46 49C45 57 37 60 30 58C22 60 14 56 14 48C14 40 20 35 30 34Z"/>' +
    [[9, 30, 7], [20, 16, 7.5], [38, 14, 7.5], [51, 27, 7]].map(([x, y, r]) => `<path d="M${x + (30 - x) * 0.3 - 3} ${y + (46 - y) * 0.55}L${x} ${y}L${x + (30 - x) * 0.3 + 4} ${y + (46 - y) * 0.45}Z"/><circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';

  // se cuelga desde abajo (pie), sobre los invitados: arriba quedan la luna y la cara de la bruja
  function diploma(capa, g, m, sitio) {
    const e = EP.almacen.estado, D = T().fiesta, baja = m.alto - m.arriba - m.abajo < 640;
    const ancho = Math.min(m.ancho - 24, 400);
    const tam = Math.floor((ancho - 48) / 10) - 2;
    const frascos = el('div', { class: 'p-veinte' }, EP.datos.recetas.map((r) => {
      const f = EP.frascos.crear(r.frasco, { tam, color: r.color });
      return el('span', {}, f.el);
    }));
    const huella = el('svg', { class: 'p-sello', width: 46, height: 49, viewBox: '0 0 60 64', html: HUELLA, 'aria-hidden': 'true' });
    const contenido = [
      el('h1', { class: 'p-diploma-titulo', text: D.titulo }),
      el('p', { class: 'p-diploma-texto', text: D.diploma }),
      el('p', { class: 'p-diploma-nombre', text: e.nombre }),
      el('p', { class: 'p-diploma-maestra', text: D.maestra }),
      frascos,
      el('div', { class: 'p-firma' }, el('p', { text: D.firma }), huella)];
    const caja = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, arriba: m.arriba + 6, semilla: 51, costura: null, clase: 'p-diploma' + (baja ? ' p-baja' : '') }, ...contenido);
    const { pie } = sitio(caja.alto);
    caja.style.top = Math.max(m.arriba + 6, pie - caja.alto) + 'px';
    // cosido, puntada a puntada
    const W = ancho, H = caja.alto, puntadas = [];
    const punto = (x, y, horizontal) => {
      const s = el('svg', { class: 'p-puntada', width: 16, height: 16, viewBox: '0 0 16 16', style: { left: x - 8, top: y - 8 }, html: `<path d="${horizontal ? 'M8 2L8 14' : 'M2 8L14 8'}" stroke="#40264F" stroke-width="3" stroke-linecap="round"/>`, 'aria-hidden': 'true' });
      caja.append(s);
      puntadas.push(s);
    };
    const nx = Math.floor((W - 30) / 26), ny = Math.floor((H - 30) / 26);
    for (let i = 0; i < nx; i++) punto(20 + i * (W - 40) / (nx - 1), 10, true);
    for (let i = 0; i < ny; i++) punto(W - 10, 22 + i * (H - 44) / (ny - 1), false);
    for (let i = nx - 1; i >= 0; i--) punto(20 + i * (W - 40) / (nx - 1), H - 10, true);
    for (let i = ny - 1; i >= 0; i--) punto(10, 22 + i * (H - 44) / (ny - 1), false);
    // el rodillo que baja mientras se desenrolla
    const rollo = el('div', { class: 'p-rollo', style: { width: ancho + 12, left: (m.ancho - ancho) / 2 - 6, top: parseFloat(caja.style.top) - 9 } });
    capa.append(rollo);
    puntadas.forEach((p) => g.pose(p, { op: 0, esc: 0.2 }));
    g.pose(huella, { op: 0, esc: 2.6, giro: -30 });
    const trozos = frascos.querySelectorAll('span');
    trozos.forEach((f) => g.pose(f, { op: 0, esc: 0.2 }));
    const abre = async () => {
      C().sonar('pagina');
      g.a(rollo, { y: H }, { ms: 1100, curva: 'vaiven' });
      await g.claves(caja, [{ clipPath: 'inset(0px 0px 100% 0px)' }, { clipPath: 'inset(0px 0px 0% 0px)' }], { ms: 1100, curva: 'vaiven' });
      caja.style.clipPath = '';
      g.a(rollo, { op: 0, y: H + 16 }, { ms: 300, curva: 'salida' });
      trozos.forEach((f, i) => g.a(f, { op: 1, esc: 1 }, { ms: 420, curva: 'gelatina', espera: i * 60 }));
      g.espera(200).then(() => { C().sonar('brillo'); });
      await g.espera(900);
      for (let i = 0; i < puntadas.length; i++) {
        g.a(puntadas[i], { op: 1, esc: 1 }, { ms: 200, curva: 'gelatina', espera: i * 18 });
        if (i % 9 === 0) g.espera(i * 18).then(() => C().sonar('puntada'));
      }
      await g.espera(puntadas.length * 18 + 250);
      await g.a(huella, { op: 1, esc: 1, giro: -10 }, { ms: 380, curva: 'salida' });
      C().sonar('corcho');
      g.fotogramas(caja, [{ y: 5, en: 0.25 }, { y: -2, en: 0.6 }, { y: 0, en: 1 }], { ms: 320 });
      EP.ui.estrellas(huella, { n: 8, color: 'violeta' });
    };
    return { caja, abre };
  }

  const botonArriba = (m) => m.alto - m.abajo - 8 - (m.corta ? 52 : 60);

  // donde van los invitados: tres filas grandes si caben bajo el diploma, si no dos
  function reparto(m, altoDiploma) {
    const barbilla = 570 * m.ancho / 864, n = Object.keys(EP.datos.clientes).length;
    const fondo = botonArriba(m) - 8, libre = fondo - (barbilla + 6 + altoDiploma + 6);
    let d = Math.min(76, Math.floor((m.ancho - 8) / 5), Math.floor((libre + 12) / 3)), filas = [4, 4, 5];
    if (d < 64) { d = Math.max(44, Math.min(62, Math.floor((m.ancho - 8) / 7), Math.floor((libre + 6) / 2))); filas = [6, 7]; }
    filas[0] += n - filas.reduce((a, b) => a + b, 0);
    const alto = filas.length * (d - 6) + 6;
    return { d, filas, techo: fondo - alto, pie: fondo - alto - 6 };
  }

  // cada invitado en su redondel claro: se distinguen sobre la sala a oscuras
  function clientes(capa, g, m, conGesto, { d, filas, techo }) {
    const nombres = Object.values(EP.datos.clientes).map((c) => c.dibujo);
    let i = 0;
    const piezas = [];
    filas.forEach((total, fila) => {
      for (let k = 0; k < total; k++, i++) {
        const n = nombres[i];
        // el sapo es el del cuadro: su retrato llena el redondel
        const c = n === 'sapo' ? { el: el('span', { class: 'p-medallon-sapo' }, el('img', { src: 'img/sapo.webp', alt: '' }), el('img', { src: 'img/sapo-ojos.webp', alt: '', class: 'ep-parpado' })), alegria: () => {} }
          : EP.clientes.crear(n, { tam: d - 8 });
        const x = (m.ancho - total * d) / 2 + k * d + 1, y = techo + fila * (d - 6);
        const s = el('div', { class: 'p-asoma p-invitado', style: { left: x, top: y, width: d - 2, height: d - 2 } }, c.el);
        capa.append(s);
        piezas.push({ s, c });
      }
    });
    piezas.forEach(({ s }) => g.pose(s, { esc: 0.1, op: 0, y: 24 }));
    return async () => {
      for (let j = 0; j < piezas.length; j++) {
        const { s, c } = piezas[j];
        g.a(s, { esc: 1, op: 1, y: 0 }, { ms: 520, curva: 'gelatina' }).then(() => { if (conGesto) c.alegria(); });
        C().sonar('burbuja', { tono: 0.8 + (j % 7) * 0.09 });
        await g.espera(140);
      }
    };
  }

  EP.pantalla('fiesta', {
    entrar(capa, { diploma: solo } = {}) {
      const m = EP.medidas();
      capa.classList.add('p-fiesta');
      const g = EP.anim.grupo();
      F = { boton: null };
      const me = F;
      C().escena(C().actual().rec, { camara: solo ? { x: 0, y: 300, w: 864 } : 'taller', ms: 600 });
      C().campana(capa);
      const toque = () => EP.anim.prisa();
      capa.addEventListener('pointerdown', toque);
      if (solo) { EP.escena.noche(0.72, { ms: 600 }); EP.escena.luna(1, { ms: 600 }); }
      (async () => {
        if (!solo) {
          EP.gestos.bloquear(true);
          await g.espera(350);
          await EP.rituales.lunaLlena();
          EP.gestos.bloquear(false);
          EP.almacen.guardar((s) => { s.fin = true; });
        } else await g.espera(300);
        if (!capa.isConnected) return;
        let sitios = null;
        const d = diploma(capa, g, m, (alto) => (sitios = reparto(m, alto)));
        const salen = clientes(capa, g, m, true, sitios);
        d.caja.style.clipPath = 'inset(0px 0px 100% 0px)';
        capa.querySelectorAll('.p-rollo').forEach((r) => g.pose(r, { op: 0 }));
        const boton = C().boton(T().fiesta.seguir, { ancho: Math.min(m.ancho - 24, 346), al: () => C().ir(C().taller(), {}, 'fundido') });
        if (m.ancho < 380) boton.classList.add('p-juntos');
        C().situa(boton, (m.ancho - Math.min(m.ancho - 24, 346)) / 2, botonArriba(m));
        capa.append(boton);
        g.pose(boton, { y: 100, op: 0 });
        await salen();
        await g.espera(500);
        capa.querySelectorAll('.p-rollo').forEach((r) => g.pose(r, { op: 1 }));
        await d.abre();
        me.boton = boton;
        C().sonar('muybien');
        g.a(boton, { y: 0, op: 1 }, { ms: 520, curva: 'gelatina' });
      })();
    },
    salir() {
      EP.escena.noche(0, { ms: 700 });
      EP.escena.luna(0, { ms: 700 });
      return Promise.resolve();
    },
    jugadas: () => (F && F.boton && F.boton.isConnected ? [{ tipo: 'tocar', en: F.boton }] : [])
  });
})();
