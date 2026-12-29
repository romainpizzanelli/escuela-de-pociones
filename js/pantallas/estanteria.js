// La estanteria: cuatro tablas, una por estacion, todo en una pantalla. Tocar un frasco hecho abre su tarjeta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let S = null;

  function aviso(capa, texto) {
    if (S.aviso) S.aviso.remove();
    const m = EP.medidas(), ancho = Math.min(m.ancho - 40, 340);
    const c = S.aviso = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, abajo: m.abajo + S.pie + 6, relleno: 'lila', semilla: 27, costura: null, clase: 'p-aviso' },
      el('p', { text: texto }));
    C().sube(c, { dy: 18, ms: 320 });
    EP.anim.espera(2600, { vivo: true }).then(() => { if (c.isConnected) EP.anim.a(c, { op: 0, y: 8 }, { ms: 300, curva: 'salida' }).then(() => c.remove()); });
  }

  function tarjeta(capa, rec, hueco) {
    if (S.carta) return;
    const m = EP.medidas(), W = m.ancho, H = m.alto;
    const g = EP.anim.grupo();
    const velo = el('div', { class: 'p-velo' });
    capa.append(velo);
    g.pose(velo, { op: 0 });
    g.a(velo, { op: 1 }, { ms: 300, curva: 'entrada' });
    const cliente = EP.datos.clientes[rec.cliente];
    const ancho = Math.min(W - 24, 380), tam = m.corta ? 92 : 120;
    const sitioFrasco = el('div', { class: 'p-carta-frasco', style: { width: tam, height: tam * 1.28 } });
    const otra = C().boton(T().estanteria.otra_vez, { ancho: ancho - 44, al: () => { if (S.carta.fuera) return; C().repetir(rec.id); C().ir('encargo', {}, 'hoja'); } });
    const cerrar = C().boton(T().estanteria.cerrar, { tipo: 'suave', ancho: ancho - 44, alto: m.corta ? 46 : 50, semilla: 19, al: () => cierra() });
    const carta = C().panel(capa, { ancho, x: (W - ancho) / 2, arriba: 0, semilla: 33, clase: 'p-carta' },
      sitioFrasco, el('h2', { class: 'p-carta-titulo', text: rec.titulo }),
      el('div', { class: 'p-habla-fila' }, C().retrato(cliente.dibujo, 60),
        el('div', { class: 'p-habla-quien' }, el('p', { class: 'p-quien', text: cliente.nombre }), el('p', { class: 'p-carta-gracias', text: rec.gracias }))),
      otra, cerrar);
    carta.style.top = Math.max(m.arriba + 6, (H - carta.alto) / 2) + 'px';
    C().sube(carta, { dy: 60, g, ms: 480 });
    // el frasco sale de su hueco y viene al centro
    const grande = EP.frascos.crear(rec.frasco, { tam, color: rec.color });
    sitioFrasco.append(grande.el);
    const a = hueco.el.getBoundingClientRect(), b = sitioFrasco.getBoundingClientRect(), y = EP.anim.leer(carta).y;
    g.pose(grande.el, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2 + y, esc: a.width / tam });
    hueco.el.style.visibility = 'hidden';
    g.volar(grande.el, { x: 0, y: 0, esc: 1 }, { ms: 620, alto: 50, curva: 'suave' }).then(() => { grande.inclinar(9); g.espera(220).then(() => grande.inclinar(-5)); g.espera(440).then(() => grande.inclinar(0)); });
    C().sonar('viento', { volumen: 0.4 });
    S.carta = { otra, cerrar, fuera: false };
    function cierra() {
      if (S.carta.fuera) return;
      S.carta.fuera = true;
      const r = sitioFrasco.getBoundingClientRect(), h = hueco.el.getBoundingClientRect();
      g.volar(grande.el, { x: h.left + h.width / 2 - r.left - r.width / 2, y: h.top + h.height / 2 - r.top - r.height / 2, esc: h.width / tam }, { ms: 420, alto: 40, curva: 'vaiven' }).then(() => {
        hueco.el.style.visibility = '';
        carta.remove(); velo.remove();
        S.carta = null;
        EP.anim.fotogramas(hueco.el, [{ escY: 0.88, escX: 1.1, en: 0.3 }, { escY: 1, escX: 1, en: 1 }], { ms: 380 });
      });
      g.a(velo, { op: 0 }, { ms: 380, curva: 'vaiven' });
      // la tarjeta se va sin llevarse el frasco, que ya vuela solo
      Array.from(carta.children).forEach((h2) => { const x = h2.querySelector('.p-carta-frasco') ? null : h2; if (x) g.a(x, { op: 0 }, { ms: 200, curva: 'salida' }); });
      Array.from(carta.querySelectorAll('.p-panel-cont > :not(.p-carta-frasco)')).forEach((x) => g.a(x, { op: 0 }, { ms: 200, curva: 'salida' }));
    }
  }

  // "Para mayores": hay que mantenerlo dos segundos
  function mayores(capa, x, y, ancho) {
    const b = el('button', { type: 'button', class: 'p-mayores-boton', style: { left: x, top: y, width: ancho, height: 48 } });
    b.append(EP.ui.parche({ ancho, alto: 48, semilla: 8, costura: null, borde: 2 }),
      el('span', { class: 'p-mayores-texto', text: T().mayores.titulo }),
      el('svg', { class: 'p-anillo', width: 44, height: 44, viewBox: '0 0 44 44', 'aria-hidden': 'true', style: { left: ancho / 2 - 22, top: -46 }, html: '<circle cx="22" cy="22" r="17" fill="#FBFAFC" stroke="#D9C9EC" stroke-width="7"/><circle class="p-anillo-lleno" cx="22" cy="22" r="17" fill="none" stroke="#40264F" stroke-width="7" stroke-linecap="round" pathLength="100" transform="rotate(-90 22 22)"/>' }));
    let g = null, pista = null;
    const suelta = (ev) => {
      if (!g) return;
      g.cancelar(); g = null;
      b.classList.remove('p-pulsado');
      if (ev && ev.type === 'pointerup') aviso(capa, T().mayores.abrir);
    };
    b.addEventListener('pointerdown', () => {
      if (EP.gestos.bloqueado || g) return;
      if (pista) pista.remove();
      b.classList.add('p-pulsado');
      g = EP.anim.grupo();
      g.espera(2000, { vivo: true }).then(() => { suelta(); C().sonar('bien'); C().ir('mayores', {}, 'sobre'); });
    });
    b.addEventListener('pointerup', suelta);
    b.addEventListener('pointercancel', suelta);
    b.addEventListener('pointerleave', suelta);
    capa.append(b);
    return b;
  }

  EP.pantalla('estanteria', {
    remontable: true,
    entrar(capa) {
      const m = EP.medidas(), W = m.ancho, H = m.alto, e = EP.almacen.estado;
      capa.classList.add('p-estanteria');
      C().tapada(capa);
      const g = EP.anim.grupo();
      const papel = el('div', { class: 'p-papel' });
      capa.append(papel);
      g.pose(papel, { op: 0 });
      g.a(papel, { op: 1 }, { ms: 320, curva: 'vaiven' });
      const dos = e.fin;
      const pie = dos ? 118 : 62;
      S = { carta: null, aviso: null, pie };
      const tit = el('h1', { class: 'p-estanteria-titulo', html: EP.texto(T().estanteria.titulo, { nombre: e.nombre }) });
      tit.style.top = (m.arriba + 8) + 'px';
      capa.append(tit);
      let tam = m.corta ? 28 : 34;
      tit.style.fontSize = tam + 'px';
      while (tam > 22 && tit.offsetHeight > tam * 1.3) tit.style.fontSize = --tam + 'px';
      C().sube(tit, { dy: -16, g });

      const desde = m.arriba + 10 + tit.offsetHeight + 4;
      const alto = Math.floor((H - m.abajo - pie - 8 - desde) / 4);
      const apretada = alto < 92;
      const ancho = Math.max(apretada ? 34 : 44, Math.min(60, Math.floor((alto - 34) / 1.28)));
      if (apretada) capa.classList.add('p-apretada');
      const hueco = (W - 16) / 5;
      const filas = C().TRIMESTRES.map((est, k) => {
        const fila = el('div', { class: 'p-tramo', style: { top: desde + k * alto, height: alto, width: W } });
        const base = alto - (apretada ? 13 : 19);
        fila.append(el('p', { class: 'p-estacion', text: T().trimestres.nombres[est] + ' · ' + EP.texto(T().trimestres.cuenta, { n: C().hechasDe(est), total: C().deTrimestre(est).length }), style: { top: Math.max(apretada ? 7 : 0, base - ancho * 1.28 - (apretada ? 18 : 22)) } }));
        fila.append(C().situa(C().tabla(W, 3 + k), 0, base - 3));
        const frascos = [];
        EP.datos.recetas.filter((r) => r.estacion === est).forEach((rec, i) => {
          const hecha = !!e.hechas[rec.id];
          const f = EP.frascos.crear(rec.frasco, { tam: ancho, color: rec.color, fantasma: !hecha });
          const b = el('button', { type: 'button', class: 'p-frasco-boton' + (hecha ? ' p-hecha' : ''), aria: { label: rec.titulo }, style: { left: 8 + hueco * i + (hueco - Math.max(44, ancho)) / 2, top: base - ancho * 1.28 + 3, width: Math.max(44, ancho), height: ancho * 1.28 } }, f.el);
          f.el.style.transformOrigin = '50% 100%';
          EP.gestos.tocar(b, () => {
            if (!hecha) {
              C().sonar('toque', { tono: 0.6 });
              EP.anim.fotogramas(f.el, [{ x: -5, giro: -3, en: 0.18 }, { x: 5, giro: 3, en: 0.4 }, { x: -3, giro: -2, en: 0.62 }, { x: 2, en: 0.82 }, { x: 0, giro: 0, en: 1 }], { ms: 460 });
              aviso(capa, T().estanteria.sin_hacer);
              return;
            }
            f.inclinar(12);
            C().sonar('burbuja');
            EP.anim.espera(160).then(() => { f.inclinar(0); tarjeta(capa, rec, { el: f.el }); });
          }, { apretar: false, sonido: hecha ? 'coger' : null });
          fila.append(b);
          frascos.push({ f, hecha });
        });
        capa.append(fila);
        return { fila, frascos };
      });
      // las tablas entran una tras otra y los liquidos se asientan
      filas.forEach(({ fila, frascos }, k) => {
        g.pose(fila, { x: k % 2 ? -36 : 36, op: 0 });
        g.a(fila, { x: 0, op: 1 }, { ms: 500, curva: 'suave', espera: 80 + k * 80 });
        frascos.forEach(({ f, hecha }, i) => { if (hecha) g.espera(300 + k * 80 + i * 30).then(() => { f.inclinar(k % 2 ? -9 : 9); g.espera(200).then(() => f.inclinar(0)); }); });
      });

      const yb = H - m.abajo - 56;
      const volver = S.volver = C().boton(T().estanteria.volver, { tipo: dos ? 'suave' : 'principal', ancho: W - 32 - 128 - 8, alto: 48, al: () => { if (!S.carta) C().ir(C().taller(), {}, 'fundido'); } });
      C().situa(volver, 14, yb);
      capa.append(volver);
      const may = mayores(capa, W - 14 - 128, yb, 128);
      const abajo = [volver, may];
      if (dos) {
        const d = C().boton(T().fiesta.ver, { ancho: W - 28, alto: 50, semilla: 3, al: () => { if (!S.carta) C().ir('fiesta', { diploma: true }, 'fundido'); } });
        C().situa(d, 14, yb - 58);
        capa.append(d);
        abajo.push(d);
      }
      abajo.forEach((b, i) => C().sube(b, { dy: 24, g, espera: 420 + i * 60 }));
    },
    jugadas: () => (!S ? [] : S.carta ? [{ tipo: 'tocar', en: S.carta.cerrar }] : S.volver.isConnected ? [{ tipo: 'tocar', en: S.volver }] : [])
  });
})();
