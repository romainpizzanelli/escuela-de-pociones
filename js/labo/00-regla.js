// Laboratorio: la regla de las mezclas, lo que esta abierto, el cuaderno guardado y las frases (plan 4 y 8.1).
// Al cargarse no toca ni la pagina ni el almacen: `validar` lo ejecuta solo, con los datos.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const D = () => EP.datos.labo;
  const cosa = (id) => D().ingredientes[id];
  const tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const EXPLOSIVAS = ['fuego', 'frio', 'gas', 'pum'];
  const TODAS = () => D().estantes.flatMap((e) => e.cosas);

  function regla(ids) {
    const cosas = ids.map(cosa);
    const puntos = {};
    for (const c of cosas) {
      puntos[c.fuerza] = (puntos[c.fuerza] || 0) + 2;
      puntos[c.segunda] = (puntos[c.segunda] || 0) + 1;
    }
    const hay = (f) => cosas.some((c) => c.fuerza === f);
    let final = null, fuera, p;
    if (hay('fuego') && (hay('frio') || hay('gas'))) {
      final = 'pum';
      fuera = EXPLOSIVAS;
      p = 2 * cosas.filter((c) => fuera.includes(c.fuerza)).length - 1;
    } else {
      p = Math.max(...Object.values(puntos));
      for (let i = cosas.length - 1; i >= 0 && !final; i--) if (puntos[cosas[i].fuerza] === p) final = cosas[i].fuerza;
      if (!final) final = Object.keys(puntos).find((f) => puntos[f] === p);
      fuera = [final];
    }
    // el regusto: la mas fuerte de las que pierden; en empate, la ultima que entro
    let regusto = null, mejor = 0, aroma = null;
    for (let i = cosas.length - 1; i >= 0; i--) {
      const f = cosas[i].fuerza;
      if (!fuera.includes(f) && puntos[f] > mejor) { mejor = puntos[f]; regusto = f; aroma = ids[i]; }
    }
    return { final, nivel: p >= 5 ? 3 : p >= 3 ? 2 : 1, regusto, aroma };
  }

  // ---------------------------------------------------------------- lo abierto y los regalos
  const estado = () => EP.almacen.estado;
  const guardado = () => estado().labo || { hallados: {}, vistos: [], ultimos: [] };
  const abierto = (id, hechas = estado().hechas) => !tiene(D().regalos, id) || !!hechas[D().regalos[id][0]];
  const abiertos = () => TODAS().filter((id) => abierto(id));
  const regaloDe = (receta) => Object.keys(D().regalos).find((id) => D().regalos[id][0] === (receta && receta.id ? receta.id : receta)) || null;
  function pendientes() {
    const vistos = guardado().vistos;
    return EP.datos.recetas.filter((r) => estado().hechas[r.id]).map((r) => regaloDe(r.id)).filter((id) => id && !vistos.includes(id));
  }
  function presenta(ids) {
    const nuevos = ids.filter((id) => !guardado().vistos.includes(id));
    if (nuevos.length) EP.almacen.guardar((s) => { s.labo.vistos.push(...nuevos); });
  }
  function alcanzables() {
    const hay = new Set(abiertos().map((id) => cosa(id).fuerza));
    return Object.keys(D().finales).filter((f) => f === 'pum' || hay.has(f));
  }

  // ---------------------------------------------------------------- el cuaderno
  const tresCosas = (con) => Array.isArray(con) && con.length === 3 && con.every((id) => typeof id === 'string' && tiene(D().ingredientes, id));
  function hallados() {
    const bien = {};
    for (const [final, h] of Object.entries(guardado().hallados || {})) {
      if (!tiene(D().finales, final) || !h || !tresCosas(h.con)) continue;
      bien[final] = {
        con: h.con.slice(),
        quien: typeof h.quien === 'string' && tiene(D().visitantes, h.quien) ? h.quien : 'gata',
        nombre: [0, 1, 2].includes(h.nombre) ? h.nombre : 0
      };
    }
    return bien;
  }
  function elige(final, azar) {
    const r = typeof azar === 'function' ? azar : azar && azar.azar ? azar.azar : Math.random;
    const ultimos = guardado().ultimos;
    const pueden = Object.keys(D().visitantes).filter((q) => !(D().visitantes[q].sin || []).includes(final));
    const otros = pueden.filter((q) => !ultimos.includes(q));
    const lista = otros.length ? otros : pueden;
    return lista[Math.floor(r() * lista.length) % lista.length];
  }
  const primeros = new Map();
  function ejemplo(final, nivel) {
    const clave = final + ':' + (nivel || 0);
    if (!primeros.has(clave)) {
      const t = TODAS();
      let hallado = null;
      buscar: for (const a of t) {
        for (const b of t) {
          for (const c of t) {
            const r = regla([a, b, c]);
            if (r.final === final && (!nivel || r.nivel === nivel)) { hallado = [a, b, c]; break buscar; }
          }
        }
      }
      primeros.set(clave, hallado);
    }
    const h = primeros.get(clave);
    return h && h.slice();
  }
  function halla(final, con, quien) {
    const nuevo = !hallados()[final];
    EP.almacen.guardar((s) => {
      if (nuevo) s.labo.hallados[final] = { con: con.slice(), quien, nombre: 0 };
      s.labo.ultimos = [quien, ...s.labo.ultimos.filter((q) => q !== quien)].slice(0, 4);
    });
    return nuevo;
  }
  function nombra(final, i) {
    if (!hallados()[final]) return;
    EP.almacen.guardar((s) => { s.labo.hallados[final].nombre = i; });
  }

  // ---------------------------------------------------------------- nombres y frases
  const quien = (id) => { const v = D().visitantes[id]; return v.cliente ? EP.datos.clientes[v.cliente].nombre : v.nombre; };
  function cliente(ingrediente) {
    const r = D().regalos[ingrediente];
    const receta = r && EP.datos.recetas.find((x) => x.id === r[0]);
    return receta ? EP.datos.clientes[receta.cliente].nombre : '';
  }
  const enFrase = (nombre) => nombre.replace(/^(El|La|Los|Las) /, (a) => a.toLowerCase());
  const deQuien = (nombre) => (/^El /.test(nombre) ? 'del ' + nombre.slice(3) : 'de ' + enFrase(nombre));
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const aroma = (id) => D().aromas[id] || cosa(id).corto;
  const leer = (texto) => 700 + 420 * String(texto).split(/\s+/).filter(Boolean).length;

  Object.assign(L, {
    regla, abierto, abiertos, regaloDe, pendientes, presenta, alcanzables, hallados, elige, ejemplo, halla, nombra,
    quien, cliente, enFrase, deQuien, mayus, aroma, leer
  });
  L.mesa = L.mesa || { con: [] };
})();
