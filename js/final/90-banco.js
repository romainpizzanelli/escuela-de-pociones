// Banco de pruebas (plan 9): abre una etapa, un ritual o una pantalla por la direccion. No toca la partida guardada.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const ASIGNATURAS = ['castellano', 'medio', 'mates', 'ingles'];
  let ultimoFallo = null, pantalla = 'banco';
  window.addEventListener('error', (e) => { ultimoFallo = e.message; });
  window.addEventListener('unhandledrejection', (e) => { ultimoFallo = String(e.reason && e.reason.message || e.reason); });

  const pide = () => ['etapa', 'ritual', 'pantalla', 'banco'].some((k) => EP.params.has(k));

  function lista() {
    const l = [];
    for (const r of EP.datos.recetas) {
      for (const a of ASIGNATURAS) {
        const e = EP.datos[a] && EP.datos[a][r.id];
        if (e) l.push({ receta: r.id, asignatura: a, mecanica: e.mecanica, variantes: e.variantes.length, pasos: e.variantes.map((v) => v.pasos.length), lista: !!EP.mecanicas[e.mecanica] });
      }
    }
    return l;
  }

  function abreEtapa() {
    const [asignatura, id] = (EP.params.get('etapa') || '').split(':');
    const receta = EP.datos.recetas.find((r) => r.id === id);
    const entrada = receta && EP.datos[asignatura] && EP.datos[asignatura][receta.id];
    if (!entrada || !EP.mecanicas[entrada.mecanica]) return false; // direccion mala o mecanica sin hacer: sale la lista
    pantalla = 'etapa';
    const variante = +EP.params.get('var') || 0, paso = +EP.params.get('paso') || 0, indice = receta.orden.indexOf(asignatura);
    EP.etapa.abrir({ receta, asignatura, variante, paso, indice }).then(() => { pantalla = 'hecha'; });
    return true;
  }

  // lista de todas las etapas, con enlaces al banco (tambien es el inicio mientras no haya pantallas)
  function indice() {
    pantalla = 'indice';
    const resto = new URLSearchParams(EP.params);
    ['etapa', 'var', 'paso'].forEach((k) => resto.delete(k));
    const extra = resto.toString() ? '&' + resto : '';
    const caja = el('div', { class: 'ep-pantalla ep-indice', style: { overflow: 'auto', background: '#FBFAFC', padding: '16px', boxSizing: 'border-box', touchAction: 'pan-y' } });
    caja.append(el('h1', { text: EP.datos.textos.titulo, style: { font: "700 34px/1 'Almendra', serif", margin: '0 0 12px' } }));
    let ultima = '', bloque = null;
    for (const e of lista()) {
      if (e.receta !== ultima) {
        ultima = e.receta;
        bloque = el('p', { style: { margin: '0 0 12px' } }, el('b', { text: EP.datos.recetas.find((r) => r.id === ultima).titulo }), el('br'));
        caja.append(bloque);
      }
      const texto = `${e.asignatura} · ${e.mecanica}`;
      if (!e.lista) { bloque.append(el('span', { text: texto + ' ', style: { color: '#8F7C99' } }), el('br')); continue; }
      for (let v = 0; v < e.variantes; v++) {
        bloque.append(el('a', { href: `?etapa=${e.asignatura}:${e.receta}&var=${v}${extra}`, text: v ? ` ${v + 1}` : `${texto} 1`, style: { color: '#40264F', display: 'inline-block', padding: '8px 6px', minHeight: '28px' } }));
      }
      bloque.append(el('br'));
    }
    EP.capas.pantalla.append(caja);
  }

  // puntos de un gesto en coordenadas de la pagina, en el momento de pedirlos
  function enPagina(gesto) {
    const j = document.getElementById('juego').getBoundingClientRect();
    const p = (q) => {
      if (Array.isArray(q)) return [q[0] + j.left, q[1] + j.top];
      const r = q.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
    if (gesto.tipo === 'tocar') return { tipo: 'tocar', en: p(gesto.en) };
    if (gesto.tipo === 'arrastrar') return { tipo: 'arrastrar', de: p(gesto.de), a: p(gesto.a), via: gesto.via ? gesto.via.map(p) : undefined };
    return { tipo: 'trazo', puntos: gesto.puntos.map(p) };
  }
  function jugadas() {
    const r = EP.rituales && EP.rituales.jugadas ? EP.rituales.jugadas() : [];
    if (r && r.length) return r.map(enPagina);
    const e = EP.etapa.jugadas();
    if (e.length) return e.map(enPagina);
    const p = EP.pantallaActual();
    return p && p.def.jugadas ? p.def.jugadas().map(enPagina) : [];
  }

  const enCalma = () => !EP.gestos.bloqueado && !EP.etapa.ocupada && !EP.anim.ocupado();
  // quieto: tres miradas seguidas sin nada moviendose (las esperas de la propia mirada no cuentan)
  function quieto() {
    return new Promise((ok) => {
      let seguidas = 0;
      const canal = new MessageChannel();
      canal.port1.onmessage = () => mira();
      const mira = () => {
        seguidas = enCalma() ? seguidas + 1 : 0;
        // se mira en una tarea aparte: si no, al acabar una animacion y la espera en el mismo cuadro,
        // la mirada llega antes de que la cadena haya creado la siguiente y todo parece quieto
        if (seguidas >= 3) ok(); else EP.anim.espera(30, { vivo: true }).then(() => canal.port2.postMessage(0));
      };
      mira();
    });
  }

  function instalaPrueba() {
    EP.prueba = {
      lista,
      estado: () => ({ pantalla: pantalla === 'banco' && EP.pantallaActual() ? EP.pantallaActual().id : pantalla, ritual: null, etapa: EP.etapa.estado(), ocupado: !enCalma(), errores: (EP.etapa.estado() || {}).fallos || 0, fallo: ultimoFallo }),
      jugadas,
      mala: () => { const m = EP.etapa.mala(); return m ? m.map(enPagina) : null; },
      quieto
    };
  }

  // tambien sin banco: la prueba del recorrido juega la partida de verdad
  function preparar() {
    if (EP.params.get('rapido')) EP.anim.velocidad = +EP.params.get('rapido');
    if (EP.params.get('prueba') === '1') instalaPrueba();
  }
  function abrir() {
    if (EP.params.has('etapa') && abreEtapa()) return;
    const ritual = EP.params.get('ritual');
    if (ritual && EP.rituales && EP.rituales[ritual]) {
      const r = EP.datos.recetas.find((x) => x.id === EP.params.get('receta')) || EP.datos.recetas[0];
      pantalla = 'ritual';
      EP.rituales[ritual]({ color: r.color, frasco: r.frasco, k: 0.25, vueltas: 2 });
      return;
    }
    const p = EP.params.get('pantalla');
    if (p && EP.pantallas[p]) {
      const n = +EP.params.get('hechas') || 0;
      EP.almacen.guardar((s) => { for (const r of EP.datos.recetas.slice(0, n)) s.hechas[r.id] = { veces: 1, dia: '2026-01-01' }; });
      pantalla = p;
      EP.ir(p, {}, { transicion: 'ninguna' });
      return;
    }
    indice();
  }

  EP.banco = { pide, preparar, abrir, indice, lista };
})();
