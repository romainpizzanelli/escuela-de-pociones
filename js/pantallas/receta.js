// La receta (pantalla aprobada 2): las cuatro lineas, lo ya hecho tachado y la enredadera que crece.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let R = null;

  EP.pantalla('receta', {
    viga: true,
    remontable: true,
    entrar(capa, { nueva } = {}) {
      const m = EP.medidas();
      const { rec, variante, etapa: n } = C().actual();
      const lineas = C().lineas(rec, variante);
      capa.classList.add('p-receta');
      EP.escena.camara('cerca', { ms: 700 });
      C().tapada(capa, 900);
      const tachar = nueva !== undefined && nueva === n - 1;
      const hojas = 3 + 4 * n;
      const pag = EP.ui.pagina({ titulo: rec.titulo, dibujo: lineas[0].dibujo, lineas, indice: n, hojas: tachar ? hojas - 4 : 0 });
      capa.append(pag.el);
      pag.tachadas(tachar ? n - 1 : undefined);
      EP.viga.mostrar(lineas.map((l) => l.dibujo), Math.min(n, 3));
      const g = EP.anim.grupo();
      const texto = n === 0 ? T().receta.preparar : n >= 3 ? T().receta.ultimo : T().receta.siguiente;
      const boton = C().boton(texto, { ancho: Math.min(m.ancho - 80, 312), al: () => { if (R.ido) return; R.ido = true; C().preparar(n < 4 ? pag.fila(n) : null); } });
      C().situa(boton, 30, m.alto - m.abajo - 24 - (m.corta ? 56 : 64));
      capa.append(boton);
      R = { g, boton, ido: false };

      // las lineas en cascada, las hojas una a una, y por ultimo el boton
      const filas = lineas.map((_, i) => pag.fila(i));
      if (!tachar) filas.forEach((f) => g.pose(f, { x: 26, op: 0 }));
      g.pose(boton, { y: 40, op: 0 });
      (async () => {
        if (!tachar) g.cascada(filas, (f) => g.a(f, { x: 0, op: 1 }, { ms: 460, curva: 'suave' }), { paso: 80 });
        await g.espera(tachar ? 520 : 380);
        if (tachar) {
          C().sonar('tijera', { tono: 0.7 });
          await pag.tachar(n - 1);
          C().sonar('bien');
          EP.viga.hecho(n - 1);
        }
        pag.crecer(hojas);
        await g.espera(tachar ? 200 : 260);
        // la linea que toca se levanta un poco
        const toca = pag.fila(n);
        if (toca) { toca.style.transformOrigin = '0 50%'; g.fotogramas(toca, [{ y: -6, esc: 1.05, en: 0.4 }, { y: 0, esc: 1, en: 1 }], { ms: 620 }); }
        g.a(boton, { y: 0, op: 1 }, { ms: 520, curva: 'gelatina' });
      })();
    },
    jugadas: () => (R && !R.ido && R.boton.isConnected ? [{ tipo: 'tocar', en: R.boton }] : [])
  });
})();
