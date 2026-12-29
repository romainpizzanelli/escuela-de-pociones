// El cuaderno del laboratorio: dieciseis sellos y la tarjeta de cada uno.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;
  const C = () => EP.curso;
  const D = () => EP.datos.labo;
  const T = () => EP.datos.labo.textos;
  let S = null;
  let banco = false;

  // hallados del banco de pruebas: un numero (los primeros) o una lista de finales
  function rellena() {
    const v = EP.params.get('hallados');
    if (banco || !v || !EP.banco || !EP.banco.pide()) return;
    banco = true;
    const finales = Object.keys(D().finales);
    const lista = /^\d+$/.test(v) ? finales.slice(0, +v) : v.split(',').filter((f) => D().finales[f]);
    const quienes = Object.keys(D().visitantes);
    EP.almacen.guardar((s) => {
      lista.forEach((f, i) => { s.labo.hallados[f] = { con: L.ejemplo(f), quien: quienes[i % quienes.length], nombre: i % 3 }; });
    });
  }

  function tarjeta(capa, final) {
    if (S.carta) return;
    const m = EP.medidas(), W = m.ancho, H = m.alto, baja = H - m.arriba - m.abajo < 600;
    const s = S, g = s.g;
    const h = L.hallados()[final];
    const velo = el('div', { class: 'p-velo' });
    capa.append(velo);
    g.pose(velo, { op: 0 });
    g.a(velo, { op: 1 }, { ms: 300, curva: 'entrada' });
    const ancho = Math.min(W - 24, 400);
    const cerrar = C().boton(T().cerrar, { tipo: 'suave', ancho: ancho - 44, alto: h ? (baja ? 46 : 50) : 54, semilla: 19, al: () => cierra() });
    let dentro, repetir = null;
    if (h) {
      const matraz = L.matraz({ tam: baja ? 88 : 116, con: h.con, vivo: false });
      const cosas = el('div', { class: 'lab-carta-cosas' });
      h.con.forEach((id, i) => {
        const c = D().ingredientes[id];
        if (i) cosas.append(el('span', { class: 'lab-mas', text: '+' }));
        cosas.append(el('div', { class: 'lab-carta-cosa', data: { cosa: id } }, EP.ui.dibujo(c.dibujo, { tam: 40, color: c.color === 'arcoiris' ? undefined : c.color }), el('p', { text: c.corto })));
      });
      repetir = C().boton(T().repetir, {
        ancho: ancho - 44, alto: baja ? 50 : 56, al: () => {
          if (!EP.pantallas.teatro) { cierra(); return; }
          C().ir('teatro', { con: h.con.slice(), quien: h.quien, repetir: true }, 'fundido');
        }
      });
      dentro = [el('h2', { class: 'lab-carta-titulo', text: D().finales[final].nombres[h.nombre] }), matraz.el, cosas,
        el('p', { class: 'lab-carta-probo', html: EP.texto(T().probo, { cliente: L.enFrase(L.quien(h.quien)) }) }), repetir, cerrar];
    } else {
      let pista = EP.texto(D().finales[final].pista);
      if (!L.alcanzables().includes(final)) {
        const receta = EP.datos.recetas.find((r) => { const id = L.regaloDe(r.id); return id && D().ingredientes[id].fuerza === final; });
        if (receta) pista = EP.texto(T().falta, { cliente: L.enFrase(EP.datos.clientes[receta.cliente].nombre) });
      }
      dentro = [L.sello(final, { tam: 84, hallado: false }), el('h2', { class: 'lab-carta-escondida', text: T().escondida }), el('p', { class: 'lab-carta-pista', html: pista }), cerrar];
    }
    const carta = C().panel(capa, { ancho, x: (W - ancho) / 2, arriba: 0, semilla: 33, clase: 'p-carta lab-carta' }, ...dentro);
    carta.style.top = Math.max(m.arriba + 6, (H - carta.alto) / 2) + 'px';
    C().sube(carta, { dy: 60, g, ms: 420 });
    C().sonar('pagina');
    s.carta = { cerrar, velo, carta };
    function cierra() {
      if (!s.carta) return;
      s.carta = null;
      carta.style.pointerEvents = 'none';
      velo.style.pointerEvents = 'none';
      g.a(carta, { y: 40, op: 0 }, { ms: 220, curva: 'salida' }).then(() => carta.remove());
      g.a(velo, { op: 0 }, { ms: 260, curva: 'salida' }).then(() => velo.remove());
    }
  }

  EP.pantalla('cuaderno', {
    remontable: true,
    entrar(capa) {
      rellena();
      const m = EP.medidas(), W = m.ancho, H = m.alto, a = m.arriba, b = m.abajo;
      const baja = H - a - b < 600;
      const g = EP.anim.grupo();
      const s = S = { g, carta: null };
      capa.classList.add('lab-cuaderno');
      C().tapada(capa);
      capa.append(el('div', { class: 'p-papel' }));

      const vuelve = () => C().ir('labo', {}, 'hoja');
      const atras = el('button', { type: 'button', class: 'lab-icono', aria: { label: T().seguir }, style: { left: 8, top: a + 4 } });
      const mini = L.matraz({ tam: 30, con: ['hielo', 'guindilla'], vivo: false }).el;
      mini.querySelectorAll('.lab-m-flota').forEach((x) => x.remove());
      atras.append(EP.ui.parche({ ancho: 48, alto: 48, semilla: 13, costura: null, borde: 3 }), el('span', { class: 'lab-icono-matraz' }, mini));
      EP.gestos.tocar(atras, vuelve);
      capa.append(atras, el('h1', { class: 'lab-titulo', text: T().cuaderno, style: { top: a + 10, fontSize: m.corta ? 27 : 30 } }));
      C().campana(capa);

      const hallados = L.hallados(), finales = Object.keys(D().finales);
      const n = finales.filter((f) => hallados[f]).length;
      const alto = m.corta ? 54 : 62, arribaBoton = H - b - 10 - alto;
      let y0 = a + 88;
      if (n >= finales.length) {
        const cabeza = el('div', { class: 'lab-completo', style: { top: a + 58, width: W } },
          el('div', { class: 'lab-completo-sapo' }, C().retrato('sapo', 56)),
          el('div', { class: 'lab-completo-texto' }, el('p', { class: 'lab-completo-titulo', text: T().completo }),
            el('p', { html: EP.texto(T().completo_texto, { total: finales.length }) }), el('p', { class: 'lab-firma', text: T().firma })));
        capa.append(cabeza);
        y0 = a + 58 + Math.ceil(cabeza.offsetHeight) + 6;
        C().sube(cabeza, { dy: -12, g });
      } else {
        capa.append(el('p', { class: 'lab-contador', html: EP.texto(T().cuenta, { n, total: finales.length }), style: { top: a + 58, width: W } }));
      }
      const w = (Math.min(W, 460) - 16) / 4;
      const h = Math.min(122, Math.floor((arribaBoton - 10 - y0) / 4));
      const tam = Math.floor(Math.min(84, h - 8, w - 10, baja ? 70 : 84));
      const x0 = (W - 4 * w) / 2;
      const gy = y0 + Math.max(0, (arribaBoton - 10 - y0 - 4 * h) / 2);
      const sellos = finales.map((f, i) => {
        const d = hallados[f];
        const caja = el('button', { type: 'button', class: 'lab-sello-boton', data: { final: f }, aria: { label: d ? D().finales[f].nombres[d.nombre] : T().escondida }, style: { left: x0 + (i % 4) * w, top: gy + Math.floor(i / 4) * h, width: w, height: h } });
        const sello = L.sello(f, { tam, hallado: !!d });
        const giro = el('span', { class: 'lab-sello-giro', style: { width: tam, height: tam } }, el('span', { class: 'lab-sello-pop' }, sello));
        giro.style.transform = `rotate(${(((7 * i) % 5) - 2) * 2.2}deg)`;
        caja.append(giro);
        EP.gestos.tocar(caja, () => tarjeta(capa, f));
        capa.append(caja);
        return giro.firstChild;
      });
      sellos.forEach((x, i) => {
        g.pose(x, { esc: 0.3, op: 0 });
        g.a(x, { esc: 1, op: 1 }, { ms: 250, espera: i * 30, curva: 'gelatina' });
      });

      const seguir = C().boton(T().seguir, { ancho: Math.min(W - 44, 346), alto, al: () => { if (!s.carta) vuelve(); } });
      C().situa(seguir, (W - Math.min(W - 44, 346)) / 2, arribaBoton);
      capa.append(seguir);
      C().sube(seguir, { dy: 24, g, espera: 250 });
    },
    salir() { S.g.cancelar(); return Promise.resolve(); },
    jugadas: () => []
  });
})();
