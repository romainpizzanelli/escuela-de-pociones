// La viga con los cuatro colgantes (pantallas aprobadas 2 a 5) y la campanilla de pausa.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  let raiz = null, colgantes = [], dibujos = '', actual = 0, hechos = new Set(), alCampana = null, propios = {}, visible = false, ancho = 0, alto = 0;

  function tabla(W, sat) {
    const r = EP.trazo.rnd(5 * 7919);
    let veta = '';
    for (let i = 0; i < 11; i++) {
      const x = (i + r() * 0.8 - 0.2) * (W / 11), y = 6 + ((i * 5) % 4) * 4 + r() * 3, l = 26 + r() * 44;
      veta += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q${(l / 2).toFixed(0)} ${(r() * 6 - 3).toFixed(1)} ${l.toFixed(0)} 0" stroke="#0A070C" stroke-width="${(1 + r() * 0.9).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    }
    const b = `<path d="M-12 -4H${W + 12}V24L-12 28Z" fill="#8F7C99" stroke="#0A070C" stroke-width="3.4"/><path d="M-12 28L${W + 12} 24V31L-12 35Z" fill="#0A070C"/>${veta}`;
    const d = el('div', { class: 'ep-viga-tabla', style: { top: 0, height: sat + 36 } });
    if (sat) d.append(el('div', { class: 'ep-viga-techo', style: { height: sat } }));
    d.append(el('svg', { class: 'ep-suelta', width: W, height: 36, viewBox: `0 0 ${W} 36`, html: b, style: { top: sat } }));
    return d;
  }

  const ESTADO = (i) => (hechos.has(i) ? 'hecho' : i === actual ? 'ahora' : 'luego');

  // cordel + dibujo, colgando de la viga; se mece con el giro del conjunto
  function colgante(i, W, sat, corta) {
    const ahora = i === actual, tam = corta ? 40 : 46, x = (36 + 76 * i + 22) * W / 390;
    const largo = corta ? (ahora ? 12 : 8) : ahora ? 20 : 14;
    const escala = ahora ? 1.2 : 1;
    const c = el('div', { class: 'ep-colgante', style: { left: x - 30, top: sat + (corta ? 27 : 31) } });
    const mece = el('div', { class: 'ep-colgante-mece' + (ahora ? ' ep-vivo' : '') });
    mece.append(el('svg', {
      class: 'ep-suelta', width: 60, height: largo + 8, viewBox: `0 0 60 ${largo + 8}`,
      html: `<path d="M30 0C31 ${largo / 2} 29 ${largo / 2 + 3} 30 ${largo + 7}" stroke="#0A070C" stroke-width="2" fill="none"/><path d="M22 1H38M23 5H37" stroke="#0A070C" stroke-width="2.2" stroke-linecap="round"/>`
    }));
    const nombre = propios[i] || dibujos.split('|')[i], dije = EP.arte && EP.arte.dibujos && EP.arte.dibujos[nombre + '_dije'];
    const icono = EP.ui.dibujo(dije ? nombre + '_dije' : nombre, { tam, estado: ESTADO(i) });
    const caja = el('div', { class: 'ep-colgante-dibujo', style: { left: 30 - tam / 2, top: largo, width: tam, height: tam } }, icono);
    mece.append(caja);
    c.append(mece);
    EP.anim.pose(caja, { esc: escala });
    return { el: c, mece, caja, icono };
  }

  function campanilla(W, sat, corta) {
    const x = W - 34;
    const b = el('button', { type: 'button', class: 'ep-campana', style: { left: x - 24, top: sat + (corta ? 27 : 31) } });
    b.innerHTML = `<svg width="48" height="52" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 0C25 5 23 8 24 14" stroke="#0A070C" stroke-width="2" fill="none"/><path d="M16 1H32M17 5H31" stroke="#0A070C" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M24 13C16 13 14 20 13 27C12 33 10 36 7 39H41C38 36 36 33 35 27C34 20 32 13 24 13Z" fill="#D9C9EC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="43" r="4" fill="#0A070C"/><path d="M19 22C18 26 17 30 16 33" stroke="#FBFAFC" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      '<path class="ep-campana-muda" d="M8 14L40 46" stroke="#0A070C" stroke-width="3.4" stroke-linecap="round"/></svg>';
    b.setAttribute('aria-label', 'Pausa');
    b.classList.toggle('ep-muda', !!EP.sonido && !EP.sonido.activo());
    EP.gestos.tocar(b, () => {
      balancea(b.firstChild, 16);
      if (alCampana) { alCampana(); return; }
      const si = !EP.sonido.activo();
      EP.sonido.activo(si);
      b.classList.toggle('ep-muda', !si);
    }, { apretar: false, sonido: 'campanita' });
    return b;
  }

  // pendulo amortiguado
  function balancea(e, amplitud, espera = 0) {
    const cuadros = [0.85, -0.62, 0.42, -0.26, 0.15, -0.07].map((k, i) => ({ giro: amplitud * k, en: (i + 1) / 7 }));
    cuadros.push({ giro: 0, en: 1 });
    return EP.anim.fotogramas(e, cuadros, { ms: 1800, espera });
  }

  function construye() {
    const m = EP.medidas();
    ancho = m.ancho; alto = m.alto;
    const capa = EP.capas.viga;
    if (raiz) raiz.remove();
    raiz = el('div', { class: 'ep-viga' });
    raiz.append(tabla(m.ancho, m.arriba));
    colgantes = [0, 1, 2, 3].map((i) => colgante(i, m.ancho, m.arriba, m.corta));
    colgantes.forEach((c) => raiz.append(c.el));
    raiz.append(campanilla(m.ancho, m.arriba, m.corta));
    capa.append(raiz);
  }

  function repinta(i) {
    const viejo = colgantes[i];
    if (!viejo) return null;
    const m = EP.medidas();
    const nuevo = colgante(i, m.ancho, m.arriba, m.corta);
    viejo.el.replaceWith(nuevo.el);
    colgantes[i] = nuevo;
    return nuevo;
  }

  EP.viga = {
    mostrar(cuatro, indice = 0) {
      const clave = cuatro.join('|'), m = EP.medidas();
      if (visible && clave === dibujos && m.ancho === ancho && m.alto === alto) return EP.viga.marcar(indice);
      const nueva = !visible || clave !== dibujos;
      if (nueva) propios = {};
      dibujos = clave; actual = indice; visible = true;
      hechos = new Set([0, 1, 2, 3].filter((i) => i < indice));
      construye();
      if (!nueva) return Promise.resolve();
      EP.anim.pose(raiz, { y: -120 });
      return Promise.all([
        EP.anim.a(raiz, { y: 0 }, { ms: 500, curva: 'suave' }),
        ...colgantes.map((c, i) => balancea(c.mece, i % 2 ? -13 : 15, 120 + i * 60))
      ]);
    },
    marcar(indice) {
      if (!visible || indice === actual) return Promise.resolve();
      const antes = actual;
      actual = indice;
      repinta(antes);
      const c = repinta(indice);
      return c ? balancea(c.mece, 16) : Promise.resolve();
    },
    hecho(i) {
      const c = colgantes[i];
      if (!visible || !c) return Promise.resolve();
      hechos.add(i);
      delete propios[i];  // hecho el ingrediente, vuelve el dibujo de su linea
      const esc = EP.anim.leer(c.caja).esc;
      return EP.anim.a(c.caja, { escX: 0.05 }, { ms: 180, curva: 'salida' }).then(() => {
        const nuevo = EP.ui.dibujo(dibujos.split('|')[i], { tam: parseFloat(c.icono.getAttribute('width')), estado: 'hecho' });
        c.icono.replaceWith(nuevo);
        c.icono = nuevo;
        c.mece.classList.remove('ep-vivo');
        EP.ui.estrellas(c.caja, { color: 'violeta' });
        balancea(c.mece, 12);
        return EP.anim.a(c.caja, { escX: 1, esc }, { ms: 500, curva: 'gelatina' });
      });
    },
    // el colgante del ingrediente en curso sigue al dibujo del paso
    dibujo(i, nombre) {
      if (!visible || !nombre || (propios[i] || dibujos.split('|')[i]) === nombre) return;
      propios[i] = nombre;
      const c = repinta(i);
      if (c) balancea(c.mece, 12);
    },
    ocultar() {
      if (!visible || !raiz) return Promise.resolve();
      visible = false;
      const r = raiz;
      raiz = null;
      return EP.anim.a(r, { y: -130 }, { ms: 260, curva: 'salida' }).then(() => r.remove());
    },
    campana(fn) { alCampana = fn; }
  };
})();
