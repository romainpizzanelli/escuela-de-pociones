// Buenas noches: la vela se apaga, el taller duerme y "Encender la vela" trae la manana.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let N = null;

  EP.pantalla('noche', {
    remontable: true,
    entrar(capa, { buenas } = {}) {
      const m = EP.medidas(), e = EP.almacen.estado;
      capa.classList.add('p-noche');
      const g = EP.anim.grupo();
      N = { boton: null, ido: false };
      const me = N;
      C().escena(C().actual().rec, { ms: buenas ? 900 : 0 });
      capa.addEventListener('pointerdown', (ev) => { if (ev.target !== capa) return; const r = capa.getBoundingClientRect(); EP.escena.tocar(ev.clientX - r.left, ev.clientY - r.top); });
      C().campana(capa);
      const parche = () => {
        const ancho = Math.min(m.ancho - 24, 420);
        const boton = me.boton = C().boton(T().noche.vela, {
          ancho: ancho - 44,
          al: async () => {
            if (me.ido) return;
            me.ido = true;
            EP.gestos.bloquear(true);
            EP.almacen.guardar((s) => { s.dormido = false; });
            await g.a(caja, { y: caja.alto + 30 }, { ms: 280, curva: 'salida' });
            await EP.rituales.amanecer();
            EP.gestos.bloquear(false);
            if (capa.isConnected) C().ir(C().taller(), {}, 'fundido');
          }
        });
        const caja = me.caja = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, abajo: m.abajo + 8, clase: 'p-dialogo p-buenas', semilla: 41 },
          buenas ? el('h2', { class: 'p-pregunta', html: EP.texto(T().noche.buenas, { nombre: e.nombre }) }) : null,
          el('p', { class: 'p-dormido', text: T().noche.dormido }), boton);
        C().sube(caja, { dy: caja.alto + 24, g, ms: 700 });
      };
      if (buenas) {
        EP.gestos.bloquear(true);
        g.espera(350).then(() => EP.rituales.noche()).then(() => { EP.gestos.bloquear(false); if (capa.isConnected) parche(); });
      } else {
        EP.escena.noche(1, { ms: 0 });
        EP.escena.vela(0, { ms: 0 });
        g.espera(250).then(parche);
      }
    },
    salir() { return Promise.resolve(); },
    jugadas: () => (N && N.boton && !N.ido && N.boton.isConnected ? [{ tipo: 'tocar', en: N.boton }] : [])
  });
})();
