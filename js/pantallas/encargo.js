// El encargo (pantalla aprobada 1): el taller vivo, quien llama y lo que le pasa.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let E = null;

  // las frases aparecen por grupos de palabras y ya no se mueven
  function frase(texto, valores, grupos) {
    const p = el('p', { class: 'p-frase', aria: { label: texto.replace('{nombre}', valores.nombre) } });
    const palabras = EP.texto(texto, valores).split(' ');
    for (let i = 0; i < palabras.length; i += 3) {
      const s = el('span', { class: 'p-grupo', aria: { hidden: 'true' }, html: palabras.slice(i, i + 3).join(' ') });
      p.append(s, ' ');
      grupos.push(s);
    }
    return p;
  }

  EP.pantalla('encargo', {
    remontable: true,
    entrar(capa) {
      const m = EP.medidas(), e = EP.almacen.estado;
      const { rec, etapa } = C().actual();
      const cliente = EP.datos.clientes[rec.cliente];
      const vuelta = etapa > 0;
      capa.classList.add('p-encargo');
      E = { g: EP.anim.grupo(), capa };
      const g = E.g;
      C().escena(rec, { ms: 900 });
      EP.escena.noche(0, { ms: 500 }); EP.escena.vela(1, { ms: 500 }); EP.escena.luna(0, { ms: 500 });
      // tocar el cuadro
      capa.addEventListener('pointerdown', (ev) => {
        if (ev.target !== capa) return;
        const r = capa.getBoundingClientRect();
        EP.escena.tocar(ev.clientX - r.left, ev.clientY - r.top);
      });
      const titulo = C().titulo(capa, { quieto: true });
      const campana = C().campana(capa);

      // el trimestre en el que esta; tocarlo lleva a elegir otro
      const tri = C().trimestre(), xT = Math.max(Math.round(m.ancho * 0.405) - 2, 142), anchoT = Math.min(172, m.ancho - xT - 6);
      const chapa = el('button', { type: 'button', class: 'p-chapa', aria: { label: T().trimestres.nombres[tri] + '. ' + T().trimestres.cambiar }, style: { left: xT, top: titulo.offsetTop + titulo.offsetHeight + 4, width: anchoT, height: 44 } },
        EP.ui.parche({ ancho: anchoT, alto: 44, relleno: 'lila', semilla: 23, costura: null, borde: 2.4 }), el('span', { text: T().trimestres.nombres[tri] }));
      EP.gestos.tocar(chapa, () => C().ir('trimestres', {}, 'fundido'));
      capa.append(chapa);

      const ancho = Math.min(m.ancho - 24, 420), dentro = ancho - 44;
      const grupos = [];
      const retrato = C().retrato(cliente.dibujo, m.corta ? 64 : 76);
      const primera = vuelta ? T().encargo.hola : rec.problema[0];
      const boton = E.boton = C().boton(vuelta ? T().encargo.seguir : T().encargo.leer, {
        ancho: dentro,
        al: () => {
          EP.almacen.guardar((s) => { if (!s.actual || s.actual.receta !== rec.id) { s.actual = { receta: rec.id, variante: C().vecesDe(rec.id), etapa: 0 }; } });
          C().ir('receta', {}, 'sobre');
        }
      });
      const caja = E.caja = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, abajo: m.abajo + 8, clase: 'p-dialogo p-habla', semilla: 9 },
        el('div', { class: 'p-habla-fila' }, retrato, el('div', { class: 'p-habla-quien' }, el('p', { class: 'p-quien', text: cliente.nombre }), frase(primera, { nombre: e.nombre }, grupos))),
        vuelta ? null : frase(rec.problema[1], { nombre: e.nombre }, grupos), boton);

      // quien asoma por detras del parche (Simon ya esta en el cuadro)
      let bicho = null;
      if (cliente.dibujo !== 'sapo') {
        const tam = m.corta ? 112 : 128;
        bicho = EP.clientes.crear(cliente.dibujo, { tam });
        const sitio = el('div', { class: 'p-asoma', style: { left: (m.ancho + ancho) / 2 - tam - 6, top: m.alto - m.abajo - 8 - caja.alto - tam + 14, width: tam, height: tam } }, bicho.el);
        capa.insertBefore(sitio, caja);
        E.sitio = sitio; E.bicho = bicho;
      }
      const gesto = () => {
        if (bicho) bicho.gesto(rec.gesto);
        else { EP.escena.impulso('sapo', 1.3); EP.anim.fotogramas(retrato, [{ escX: 1.12, escY: 1.14, y: -5, en: 0.25 }, { escX: 0.97, escY: 0.96, y: 0, en: 0.55 }, { escX: 1, escY: 1, en: 1 }], { ms: 520 }); }
      };
      if (bicho) EP.gestos.tocar(E.sitio, gesto, { apretar: false, sonido: 'burbuja' });
      EP.gestos.tocar(retrato, gesto, { apretar: false, sonido: 'burbuja' });

      // entrada: parche, cliente, gesto, palabras
      g.pose(boton, { op: 0, esc: 0.8 });
      grupos.forEach((s) => g.pose(s, { op: 0 }));
      C().sube(caja, { dy: caja.alto + 24, ms: 520, g, espera: 150 });
      if (bicho) {
        // no se ve hasta que empieza a asomar, con el parche ya puesto delante
        g.pose(E.sitio, { y: E.sitio.offsetHeight, op: 0 });
        g.espera(680).then(() => { g.pose(E.sitio, { op: 1 }); g.a(E.sitio, { y: 0 }, { ms: 700, curva: 'gelatina' }); });
      }
      grupos.forEach((s, i) => g.a(s, { op: 1 }, { ms: 260, curva: 'entrada', espera: 520 + i * Math.min(110, 700 / grupos.length) }));
      g.a(boton, { op: 1, esc: 1 }, { ms: 480, curva: 'gelatina', espera: 950 });
      // el gesto se repite de vez en cuando mientras ella lee
      const repite = (ms) => g.espera(ms, { vivo: true }).then(() => { if (capa.isConnected) { gesto(); repite(8000); } });
      repite(1300);

      // la estanteria, desde la segunda pocion
      if (C().hechas() > 0) {
        const e1 = el('button', { type: 'button', class: 'p-estante-boton', aria: { label: T().final.estanteria }, style: { left: 10, top: m.arriba + 8 } });
        const ult = EP.datos.recetas.filter((r) => e.hechas[r.id]).pop();
        e1.append(EP.ui.parche({ ancho: 56, alto: 60, semilla: 17, costura: null, borde: 3 }), EP.frascos.crear(ult.frasco, { tam: 40, color: ult.color }).el);
        EP.gestos.tocar(e1, () => C().ir('estanteria', {}, 'fundido'));
        capa.append(e1);
        C().sube(e1, { dy: -20, g, espera: 500, curva: 'gelatina' });
      }
      E.fuera = [titulo, campana, chapa];
      if (EP.labo && EP.labo.entrada) E.fuera.push(EP.labo.entrada(capa, { arriba: m.arriba + (C().hechas() > 0 ? 76 : 8), g }));
    },
    salir(a) {
      const s = E, g = s.g;
      g.cancelar();
      EP.capas.pantalla.querySelectorAll('.p-estante-boton').forEach((x) => EP.anim.a(x, { op: 0 }, { ms: 220, curva: 'salida' }));
      if (a === 'receta') EP.escena.camara('caldero', { ms: 900 });
      (s.fuera || []).forEach((x) => EP.anim.a(x, { y: -90, op: 0 }, { ms: 300, curva: 'salida' }));
      if (s.sitio) EP.anim.a(s.sitio, { y: s.sitio.offsetHeight + 20, op: 0 }, { ms: 260, curva: 'salida' });
      return EP.anim.a(s.caja, { y: s.caja.alto + 30 }, { ms: 300, curva: 'salida', espera: s.sitio ? 90 : 0 });
    },
    jugadas: () => (E && E.boton.isConnected ? [{ tipo: 'tocar', en: E.boton }] : [])
  });
})();
