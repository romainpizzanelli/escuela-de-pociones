// La pocion lista (pantalla aprobada 6): el frasco, las gracias y su sitio en el estante.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  let L = null;

  // las medidas de la pantalla, desde abajo: botones, tabla, frascos, rotulo y parche
  function sitios(m) {
    const H = m.alto - m.abajo, baja = m.alto - m.arriba - m.abajo < 600;
    const h1 = m.corta ? 54 : 56, h2 = m.corta ? 46 : 48;
    const b2 = baja ? H - 62 : H - h2 - 14;
    const b1 = baja ? b2 : b2 - h1 - 12;
    const tabla = b1 - (m.corta ? (baja ? 30 : 28) : 54);
    const tam = m.corta ? (baja ? 42 : 50) : 66, altoF = tam * 1.28;
    const rotulo = tabla - altoF - (baja ? 26 : 32);
    // el frasco grande queda donde lo deja el embotellado
    const tg = m.corta ? 140 : 174, arriba = m.arriba + (m.corta ? 92 : 116);
    const pie = arriba + tg * 1.28;
    const parche = Math.min(rotulo - (baja ? 92 : 112), Math.max(pie + 6, m.alto >= 800 ? m.alto - 440 : 0));
    return { baja, h1, h2, b1, b2, tabla, tam, altoF, rotulo, tg, arriba, parche };
  }

  EP.pantalla('lista', {
    entrar(capa, { rec, frasco, completada } = {}) {
      const m = EP.medidas(), s = sitios(m), W = m.ancho;
      const e = EP.almacen.estado;
      if (!rec) rec = EP.datos.recetas.filter((r) => e.hechas[r.id]).pop() || EP.datos.recetas[0];
      const cliente = EP.datos.clientes[rec.cliente];
      capa.classList.add('p-lista');
      C().tapada(capa, 900);
      const g = EP.anim.grupo();
      L = { g, botones: [] };
      const papel = el('div', { class: 'p-papel' });
      capa.append(papel);
      g.pose(papel, { op: 0 });
      g.a(papel, { op: 1 }, { ms: 520, curva: 'vaiven' });

      // lo que ha dejado el ritual pasa a ser de la pantalla
      const rit = EP.capas.ritual.querySelector('.ep-rit');
      const conjunto = el('div', { class: 'p-conjunto' });
      capa.append(conjunto);
      let grande = frasco && frasco.el;
      if (rit) { for (const h of Array.from(rit.children)) if (!h.classList.contains('ep-rit-toque')) conjunto.append(h); EP.rituales.limpiar(); }
      if (!grande) {
        grande = EP.frascos.crear(rec.frasco, { tam: s.tg, color: rec.color }).el;
        C().situa(grande, (W - s.tg) / 2, s.arriba);
        conjunto.append(grande);
      }

      capa.append(C().letras(T().final.lista, 'p-lista-titulo', { g, espera: 200, paso: 55 }));
      const titulo = capa.lastChild;
      Object.assign(titulo.style, { top: (m.arriba + (m.corta ? 22 : 26)) + 'px', fontSize: (m.corta ? 42 : 50) + 'px' });

      // gracias
      const ancho = Math.min(W - 32, 400), tamR = s.baja ? 56 : 72;
      const esSapo = cliente.dibujo === 'sapo';
      const retrato = C().retrato(cliente.dibujo, tamR);
      const caja = C().panel(capa, { ancho, x: (W - ancho) / 2, arriba: s.parche, clase: 'p-gracias', semilla: 15 },
        el('div', { class: 'p-habla-fila' }, retrato, el('p', { class: 'p-gracias-texto', text: rec.gracias })));
      // el parche se mide: nunca pisa el rotulo del estante
      const arribaP = Math.min(s.parche, s.rotulo - caja.alto - 4);
      caja.style.top = arribaP + 'px';
      // si queda poco sitio, el frasco y su salpicadura se encogen bajo el titulo
      const desde = m.arriba + (m.corta ? 22 : 26) + (m.corta ? 46 : 55) + 2;
      const escala = Math.min(1, (arribaP + 12 - desde) / (s.tg * 1.28));
      const subido = escala < 1 ? desde - s.arriba : 0;
      if (escala < 1) Object.assign(conjunto.style, { transformOrigin: `${W / 2}px ${s.arriba}px`, transform: `translate(0px, ${subido}px) scale(${escala})` });
      let bicho = null, sitio = null;
      if (!esSapo) {
        const tam = s.baja ? 84 : 108;
        bicho = EP.clientes.crear(cliente.dibujo, { tam });
        sitio = el('div', { class: 'p-asoma', style: { left: W - tam - 12, top: arribaP - tam + 16, width: tam, height: tam } }, bicho.el);
        capa.insertBefore(sitio, caja);
        g.pose(sitio, { y: tam, op: 0 });
      }
      C().sube(caja, { dy: 40, g, espera: 500, ms: 560 });

      // el estante de su estacion
      const fila = EP.datos.recetas.filter((r) => r.estacion === rec.estacion);
      const completa = fila.every((r) => e.hechas[r.id]);
      const estante = el('div', { class: 'p-estante' });
      const rotulo = el('p', { class: 'p-rotulo', text: completa ? T().estanteria.completa[rec.estacion] : T().final.estanteria });
      Object.assign(rotulo.style, { top: s.rotulo + 'px' });
      const tabla = C().tabla(W, 4);
      C().situa(tabla, 0, s.tabla - 3);
      estante.append(tabla);
      const hueco = (W - 24) / 5;
      const frascos = fila.map((r, i) => {
        const hecha = e.hechas[r.id] && r.id !== rec.id;
        const f = EP.frascos.crear(r.frasco, { tam: s.tam, color: r.color, fantasma: !hecha });
        C().situa(f.el, 12 + hueco * i + (hueco - s.tam) / 2, s.tabla - s.altoF + 3);
        estante.append(f.el);
        return f;
      });
      capa.append(rotulo, estante);
      g.pose(estante, { x: W, op: 1 });
      g.pose(rotulo, { op: 0 });
      g.a(estante, { x: 0 }, { ms: 800, curva: 'suave', espera: 650 });
      g.a(rotulo, { op: 1 }, { ms: 300, curva: 'entrada', espera: 900 });

      // los botones, al final
      const ult = C().todas() && !e.fin;
      const segunda = e.hoy.dia === C().hoy() && e.hoy.n >= 2;
      const botones = [];
      const otro = ult ? C().boton(T().encargo.seguir, { ancho: Math.min(W - 44, 346), alto: s.h1, al: () => C().ir('fiesta', {}, 'fundido') })
        : C().boton(C().porElegir() ? T().trimestres.otro : T().final.otro, { tipo: segunda ? 'suave' : 'principal', ancho: s.baja ? (W - 44) / 2 : Math.min(W - 44, 346), alto: s.h1, al: () => C().ir(C().taller(), {}, 'hoja') });
      botones.push(otro);
      if (!ult) {
        const manana = C().boton(T().final.manana, { tipo: segunda ? 'principal' : 'suave', semilla: 19, ancho: s.baja ? (W - 44) / 2 : Math.min(W - 44, 346), alto: s.baja ? s.h1 : s.h2, al: () => { EP.almacen.guardar((x) => { x.dormido = true; }); C().ir('noche', { buenas: true }, 'fundido'); } });
        botones.push(manana);
      }
      const anchoB = Math.min(W - 44, 346);
      if (s.baja && !ult) botones.forEach((b, i) => { b.classList.add('p-juntos'); C().situa(b, 16 + i * ((W - 44) / 2 + 12), s.b1); });
      else botones.forEach((b, i) => C().situa(b, (W - anchoB) / 2, i ? s.b2 : ult ? s.b2 - (s.h1 - s.h2) : s.b1));
      botones.forEach((b) => { capa.append(b); g.pose(b, { y: 30, op: 0 }); });

      (async () => {
        await g.espera(900);
        if (bicho) { await g.a(sitio, { y: 0, op: 1 }, { ms: 520, curva: 'gelatina' }); bicho.alegria(); }
        else { await g.espera(300); g.fotogramas(retrato, [{ y: -10, escX: 0.94, escY: 1.1, en: 0.3 }, { y: 0, escX: 1.1, escY: 0.9, en: 0.55 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 600 }); EP.ui.estrellas(retrato, { color: 'violeta' }); }
        await g.espera(500);
        // una copia del frasco vuela en arco a su hueco
        const i = fila.findIndex((r) => r.id === rec.id);
        const destino = frascos[i];
        const vuela = EP.frascos.crear(rec.frasco, { tam: s.tg, color: rec.color }).el;
        const tv = s.tg * escala, x0 = (W - tv) / 2, y0 = s.arriba + subido;
        C().situa(vuela, (W - s.tg) / 2, y0);
        vuela.style.zIndex = 5;
        capa.append(vuela);
        vuela.style.transformOrigin = '50% 0';
        const esc = s.tam / s.tg;
        const dx = parseFloat(destino.el.style.left) + s.tam / 2 - x0 - tv / 2;
        const dy = parseFloat(destino.el.style.top) - y0;
        vuela.getBoundingClientRect();
        EP.anim.pose(vuela, { esc: escala });
        C().sonar('viento', { volumen: 0.5 });
        await g.volar(vuela, { x: dx, y: dy, esc }, { ms: 900, alto: 70, curva: 'vaiven' });
        const lleno = EP.frascos.crear(rec.frasco, { tam: s.tam, color: rec.color });
        C().situa(lleno.el, parseFloat(destino.el.style.left), parseFloat(destino.el.style.top));
        destino.el.replaceWith(lleno.el);
        frascos[i] = lleno;
        vuela.remove();
        lleno.el.style.transformOrigin = '50% 100%';
        g.fotogramas(lleno.el, [{ escX: 1.16, escY: 0.84, en: 0.2 }, { escX: 0.92, escY: 1.1, en: 0.5 }, { escX: 1, escY: 1, en: 1 }], { ms: 520 });
        C().sonar('corcho');
        EP.ui.estrellas(lleno.el, { color: rec.color === 'arcoiris' ? 'amarillo' : rec.color });
        [frascos[i - 1], frascos[i + 1], frascos[i - 2], frascos[i + 2]].forEach((f, k) => {
          if (!f || f.el.classList.contains('f-fantasma')) return;
          g.espera(k < 2 ? 80 : 180).then(() => { f.inclinar(k % 2 ? 8 : -8); g.espera(180).then(() => f.inclinar(0)); });
        });
        if (completa) {
          await g.espera(500);
          for (let k = 0; k < frascos.length; k++) {
            const f = frascos[k].el;
            f.style.transformOrigin = '50% 100%';
            g.fotogramas(f, [{ y: -18, escX: 0.94, escY: 1.08, en: 0.4 }, { y: 0, escX: 1.08, escY: 0.92, en: 0.75 }, { y: 0, escX: 1, escY: 1, en: 1 }], { ms: 520 });
            EP.ui.estrellas(f, { color: fila[k].color === 'arcoiris' ? 'amarillo' : fila[k].color });
            C().sonar('bien', { tono: 1 + k * 0.12 });
            await g.espera(220);
          }
          if (completada) C().sonar('muybien');
          await g.espera(300);
        } else await g.espera(250);
        L.botones = botones;
        g.cascada(botones, (b) => g.a(b, { y: 0, op: 1 }, { ms: 500, curva: 'gelatina' }), { paso: 90 });
        if (EP.labo && EP.labo.avisoRegalo && e.hechas[rec.id] && e.hechas[rec.id].veces === 1) EP.labo.avisoRegalo(capa, rec, g);
      })();
    },
    jugadas: () => (L && L.botones.length && L.botones[0].isConnected ? [{ tipo: 'tocar', en: L.botones[0] }] : [])
  });
})();
