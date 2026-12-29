// La pausa, sobre todo lo demas: seguir, sonido, volver al taller.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos.pausa;
  const C = () => EP.curso;
  let P = null;

  function cerrar(ya) {
    if (!P) return;
    const p = P;
    P = null;
    if (ya) { p.raiz.remove(); return; }
    p.raiz.style.pointerEvents = 'none';
    EP.anim.a(p.caja, { y: 24, op: 0 }, { ms: 220, curva: 'salida' });
    EP.anim.a(p.velo, { op: 0 }, { ms: 260, curva: 'salida' }).then(() => p.raiz.remove());
  }
  function abrir() {
    if (P) return;
    const m = EP.medidas(), ancho = Math.min(m.ancho - 48, 340);
    const raiz = el('div', { class: 'p-pausa' });
    const velo = el('div', { class: 'p-velo' });
    raiz.append(velo);
    EP.capas.aviso.append(raiz);
    const rotuloM = () => (EP.musica.activa() ? T().musica_si : T().musica_no);
    const pinta = () => {
      sonido.texto(rotulo()); musica.texto(rotuloM());
      document.querySelectorAll('.ep-viga .ep-campana').forEach((b) => b.classList.toggle('ep-muda', !EP.sonido.activo()));
    };
    const rotulo = () => (EP.sonido.activo() ? T().sonido_si : T().sonido_no);
    const bot = (texto, tipo, al, semilla) => C().boton(texto, { tipo, ancho: ancho - 44, alto: m.corta ? 54 : 58, al, semilla });
    const seguir = bot(T().seguir, 'principal', () => cerrar(), 7);
    const sonido = bot(rotulo(), 'suave', () => {
      EP.sonido.activo(!EP.sonido.activo());
      pinta();
      EP.sonido.desbloquear();
      EP.sonido.toca('bien');
    }, 13);
    const musica = bot(rotuloM(), 'suave', () => { EP.sonido.desbloquear(); EP.musica.activa(!EP.musica.activa()); pinta(); }, 29);
    const taller = bot(T().taller, 'suave', () => {
      const id = EP.pantallaActual() && EP.pantallaActual().id;
      cerrar();
      if (id !== 'encargo') C().alTaller();
    }, 19);
    const caja = C().panel(raiz, { ancho, x: (m.ancho - ancho) / 2, arriba: 0, semilla: 45, clase: 'p-pausa-caja' }, el('h2', { class: 'p-pregunta', text: T().titulo }), seguir, sonido, musica, taller);
    caja.style.top = Math.round((m.alto - caja.alto) / 2) + 'px';
    P = { raiz, velo, caja, seguir };
    EP.anim.pose(velo, { op: 0 });
    EP.anim.a(velo, { op: 1 }, { ms: 240, curva: 'entrada' });
    C().sube(caja, { dy: 46, ms: 420 });
  }
  // el boton "atras" del telefono (solo en la aplicacion): dice si hay que salir
  EP.atras = () => {
    if (P) { cerrar(); return false; }
    const p = EP.pantallaActual();
    if (!p || p.id === 'inicio' || p.id === 'nombre') return true;
    if (p.id === 'mayores') C().ir('estanteria', {}, 'fundido'); else abrir();
    return false;
  };
  EP.pausa = { abrir, cerrar, get abierta() { return !!P; } };
})();
