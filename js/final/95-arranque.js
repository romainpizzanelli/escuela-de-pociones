// Arranque (plan 7.13).
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  async function arrancar() {
    const raiz = document.documentElement;
    if (EP.reducido) raiz.classList.add('ep-reducido');
    for (const k of ['sat', 'sab', 'sar', 'sal']) if (EP.params.get(k)) raiz.style.setProperty('--' + k, (+EP.params.get(k)) + 'px');

    const banco = EP.banco && EP.banco.pide();
    if (banco) EP.almacen.soloMemoria(); else EP.almacen.cargar();

    // los telefonos solo dejan sonar al soltar, no al apoyar
    // nunca durante la mancha de tinta: abrir el sonido cuesta una tarea larga
    const desbloquea = () => { if (!EP.sonido.espera) EP.sonido.desbloquear(); };
    document.addEventListener('pointerup', desbloquea, true);
    document.addEventListener('click', desbloquea, true);
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    const oculta = (si) => {
      EP.anim.pausa(si);
      EP.sonido.dormir(si);
      document.documentElement.classList.toggle('ep-oculta', si);
      if (EP.escena) EP.escena.pausa(si || !!document.querySelector('.ep-fondo-papel, .ep-fondo-pagina, .ep-fondo-caldero, .p-papel:not([style*="opacity: 0"])'));
    };
    document.addEventListener('visibilitychange', () => oculta(document.hidden));
    window.addEventListener('pagehide', () => oculta(true));
    window.addEventListener('pageshow', () => { if (!document.hidden) oculta(false); });

    if (document.fonts) {
      await Promise.all(["700 24px Andika", "400 24px Andika", "700 40px Almendra"].map((f) => document.fonts.load(f).catch(() => null)));
    }
    await EP.escena.montar();
    if (EP.banco) EP.banco.preparar();
    if (!banco) nube();
    if (EP.curso) EP.curso.empezar();
    if (banco) EP.banco.abrir();
    else await EP.ir('inicio', (window.claude && window.claude.hot && window.claude.hot.data) || {}, { transicion: 'ninguna' });

    const portada = document.getElementById('portada');
    if (portada && banco) portada.remove();
    else if (portada) { portada.style.pointerEvents = 'none'; EP.anim.a(portada, { op: 0 }, { ms: 300, curva: 'vaiven' }).then(() => portada.remove()); }
  }

  // la copia de la nube llega cuando llega: solo se toma si va por delante, y el nombre y el sonido son los de aqui
  function nube() {
    EP.nube.empezar().then((r) => {
      const e = EP.almacen.estado;
      if (r && EP.nube.gana(r, e) > 0) {
        EP.almacen.guardar((s) => {
          s.hechas = r.hechas; s.actual = r.actual || null; s.espera = r.espera || null;
          s.fin = !!r.fin; s.desde = r.desde || 0; s.dormido = false;
          s.trimestre = r.trimestre || ''; s.aparte = r.aparte || {}; s.repasa = !!r.repasa;
        });
        const p = EP.pantallaActual();
        if (p && (p.id === 'encargo' || p.id === 'estanteria')) EP.curso.ir(p.id, {}, 'fundido');
      } else EP.nube.enviar(e);
      EP.almacen.alCambiar((s) => EP.nube.enviar(s));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
