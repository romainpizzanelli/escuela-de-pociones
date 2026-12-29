// Copia privada de la partida en la nube de la pagina (plan 7.12). Sin ella, o si algo falla, el juego no lo nota.
// El nombre de la aprendiz nunca sale del dispositivo.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  let ref = null, remoto = null, ocupado = false, pendiente = null;

  const n = (s) => (s && s.hechas ? Object.keys(s.hechas).length : 0);
  // gana la que se empezo de cero mas tarde; entre iguales, la que tiene mas pociones hechas
  const gana = (a, b) => (a.desde || 0) - (b.desde || 0) || n(a) - n(b);
  const copia = (s) => JSON.parse(JSON.stringify({ v: 1, hechas: s.hechas, actual: s.actual, espera: s.espera, fin: s.fin, desde: s.desde || 0, trimestre: s.trimestre || '', aparte: s.aparte || {}, repasa: !!s.repasa }));

  async function lee() {
    const usa = window.claude && window.claude.use;
    if (!usa) return null;
    const [db, usuario] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && usuario ? await usuario.id() : null;
    if (!id) return null;
    const r = db.doc(`data/users/${id}/progreso`);
    const foto = await r.get();
    // sin una lectura de verdad no se escribe nunca
    if (!foto.metadata || foto.metadata.fromCache !== false) return null;
    const datos = foto.exists ? foto.data() : null;
    return { r, datos: datos && datos.v === 1 && datos.hechas && typeof datos.hechas === 'object' ? datos : null };
  }

  function empezar() {
    return new Promise((ok) => {
      let fuera = false;
      const tope = EP.anim.grupo();
      const fin = (x) => { if (fuera) return; fuera = true; tope.cancelar(); ok(x); };
      tope.espera(10000, { vivo: true }).then(() => fin(null));
      lee().then((x) => {
        if (fuera || !x) { fin(null); return; }
        ref = x.r; remoto = x.datos; EP.nube.tipo = 'con';
        fin(remoto ? JSON.parse(JSON.stringify(remoto)) : null);
      }).catch(() => fin(null));
    });
  }

  // una escritura cada vez; si llega otra mientras tanto, se manda la ultima
  function escribe() {
    if (ocupado || !pendiente) return;
    const d = pendiente;
    pendiente = null;
    ocupado = true;
    let p;
    try { p = Promise.resolve(ref.set(d)); } catch (e) { p = Promise.reject(e); }
    p.then(() => { remoto = d; ocupado = false; escribe(); }, () => { ocupado = false; });
  }
  function enviar(estado) {
    if (!ref || !estado) return;
    if (remoto && gana(estado, remoto) < 0) return;
    const d = copia(estado);
    if (remoto && JSON.stringify(d) === JSON.stringify(copia(remoto))) return;
    pendiente = d;
    escribe();
  }

  EP.nube = { tipo: 'sin', empezar, enviar, gana };
})();
