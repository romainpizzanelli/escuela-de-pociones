// Partida guardada (plan 7.12). Sin almacenamiento, o roto, se sigue en memoria sin errores.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const CLAVE = 'escuela-pociones:v1';
  const nuevo = () => ({ v: 1, nombre: '', sonido: true, musica: true, hechas: {}, actual: null, vistas: [], hoy: { dia: '', n: 0 }, fin: false,
    espera: null, dormido: false, desde: 0, trimestre: '', aparte: {}, repasa: false, labo: { hallados: {}, vistos: [], ultimos: [] } });
  let estado = nuevo(), tipo = 'memoria', forzado = false, caja = null;
  const oyentes = [];

  const sano = (e) => {
    if (!e || typeof e !== 'object' || e.v !== 1) return nuevo();
    const b = nuevo();
    for (const k of Object.keys(b)) if (e[k] !== undefined) b[k] = e[k];
    if (!b.hechas || typeof b.hechas !== 'object') b.hechas = {};
    if (!Array.isArray(b.vistas)) b.vistas = [];
    if (!b.hoy || typeof b.hoy !== 'object') b.hoy = { dia: '', n: 0 };
    if (!b.aparte || typeof b.aparte !== 'object' || Array.isArray(b.aparte)) b.aparte = {};
    // el laboratorio: un objeto con un objeto y dos listas, se haya guardado lo que se haya guardado
    const objeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
    const l = objeto(b.labo) ? b.labo : {};
    b.labo = { hallados: objeto(l.hallados) ? l.hallados : {}, vistos: Array.isArray(l.vistos) ? l.vistos : [], ultimos: Array.isArray(l.ultimos) ? l.ultimos : [] };
    return b;
  };
  const almacenNavegador = () => {
    try {
      const l = window.localStorage, p = CLAVE + ':prueba';
      l.setItem(p, '1'); l.removeItem(p);
      return l;
    } catch (e) { return null; }
  };

  const almacen = {
    get estado() { return estado; },
    get tipo() { return tipo; },
    cargar() {
      estado = nuevo();
      caja = forzado ? null : almacenNavegador();
      tipo = caja ? 'local' : 'memoria';
      if (caja) {
        try { const t = caja.getItem(CLAVE); if (t) estado = sano(JSON.parse(t)); } catch (e) { estado = nuevo(); }
      }
      return estado;
    },
    guardar(cambio) {
      if (cambio) cambio(estado);
      if (caja) {
        try { caja.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { tipo = 'memoria'; }
      }
      for (const f of oyentes) f(estado);
    },
    borrar() {
      estado = nuevo();
      if (caja) { try { caja.removeItem(CLAVE); } catch (e) { tipo = 'memoria'; } }
      for (const f of oyentes) f(estado);
    },
    alCambiar(f) { oyentes.push(f); },
    // banco de pruebas: nunca toca la partida guardada
    soloMemoria() { forzado = true; caja = null; tipo = 'memoria'; estado = nuevo(); }
  };
  EP.almacen = almacen;
})();
