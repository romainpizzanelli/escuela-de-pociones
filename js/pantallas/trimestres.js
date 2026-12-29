// Elegir trimestre: cuatro parches, uno por estacion, con sus cinco frascos. Ninguno esta cerrado.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos.trimestres;
  const C = () => EP.curso;
  const DIBUJOS = { otono: 'calabaza', invierno: 'copo', primavera: 'flor', verano: 'sol' };
  let R = null;

  EP.pantalla('trimestres', {
    remontable: true,
    entrar(capa) {
      const m = EP.medidas(), W = m.ancho, e = EP.almacen.estado;
      const g = EP.anim.grupo();
      capa.classList.add('p-trimestres');
      C().tapada(capa);
      const papel = el('div', { class: 'p-papel' });
      capa.append(papel);
      g.pose(papel, { op: 0 });
      g.a(papel, { op: 1 }, { ms: 320, curva: 'vaiven' });
      const tit = el('h1', { class: 'p-estanteria-titulo', text: T().titulo, style: { top: m.arriba + (m.corta ? 12 : 22), fontSize: m.corta ? 30 : 36 } });
      capa.append(tit);
      C().sube(tit, { dy: -16, g });

      const ancho = Math.min(W - 24, 440), aire = m.corta ? 8 : 12;
      const desde = tit.offsetTop + tit.offsetHeight + (m.corta ? 10 : 18);
      const hay = m.alto - m.abajo - 12 - desde;
      const alto = Math.min(164, Math.floor((hay - aire * 3) / 4));
      const arriba = desde + Math.max(0, Math.floor((hay - alto * 4 - aire * 3) / 3));
      const icono = Math.min(64, Math.round(alto * 0.44)), x0 = icono + 28;
      const hueco = (ancho - x0 - 16) / 5, tam = Math.floor(Math.min(44, hueco - 6, (alto - 58) / 1.28));
      const suyo = e.trimestre ? C().trimestre() : '', ahora = C().deHoy();
      R = { ido: false, botones: {} };
      const me = R;
      const cartas = C().TRIMESTRES.map((est, k) => {
        const n = C().hechasDe(est), recetas = C().deTrimestre(est);
        const cuenta = EP.texto(T().cuenta, { n, total: recetas.length });
        const b = el('button', { type: 'button', class: 'p-trimestre', data: { trimestre: est }, aria: { label: `${T().nombres[est]}: ${cuenta}` + (est === ahora ? `. ${T().ahora}` : '') },
          style: { left: (W - ancho) / 2, top: arriba + k * (alto + aire), width: ancho, height: alto } },
          EP.ui.parche({ ancho, alto, relleno: est === suyo ? 'lila' : 'papel', semilla: 9 + k * 6 }));
        const dibujo = el('span', { class: 'p-trimestre-dibujo', style: { left: 16, top: (alto - icono - 24) / 2, width: icono, height: icono } }, EP.ui.dibujo(DIBUJOS[est], { tam: icono }));
        const bloque = 26 + 6 + tam * 1.28, y = Math.max(8, (alto - bloque) / 2);
        b.append(dibujo,
          el('span', { class: 'p-trimestre-nombre', text: T().nombres[est], style: { left: x0, top: y } }),
          el('span', { class: 'p-trimestre-cuenta', text: cuenta, style: { left: 4, width: icono + 24, top: (alto + icono - 24) / 2 } }));
        recetas.forEach((r, i) => {
          const f = EP.frascos.crear(r.frasco, { tam, color: r.color, fantasma: !e.hechas[r.id] });
          b.append(C().situa(f.el, x0 + hueco * i + (hueco - tam) / 2 - 4, y + 32));
        });
        if (est === ahora) b.append(el('span', { class: 'p-trimestre-ahora', text: T().ahora }));
        EP.gestos.tocar(b, () => {
          if (me.ido) return;
          me.ido = true;
          C().elegir(est);
          C().sonar('bien');
          EP.escena.estacion(est);
          EP.ui.estrellas(dibujo, { color: 'violeta' });
          EP.anim.espera(420).then(() => { if (capa.isConnected) C().ir('encargo', {}, 'fundido'); });
        });
        capa.append(b);
        me.botones[est] = b;
        return b;
      });
      cartas.forEach((b, k) => C().sube(b, { dy: 34, g, espera: 90 + k * 80 }));
    },
    jugadas() {
      const est = R && !R.ido && C().TRIMESTRES.find((x) => !C().completo(x));
      return est && R.botones[est].isConnected ? [{ tipo: 'tocar', en: R.botones[est] }] : [];
    }
  });
})();
