// montar: un arbol, un esqueleto, una planta y una cara. Poner las piezas, atar los nombres, tocar la de la pista.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n) => { if (EP.sonido) EP.sonido.toca(n); };
  const datos = (fig) => EP.datos.figuras[fig].partes;
  const nombreDe = (fig, id) => datos(fig).find((p) => p.id === id).nombre;
  const svg = (vista, w, h, html, clase) => el('svg', { class: 'ep-dibujo m-montar-svg ' + (clase || ''), width: w, height: h, viewBox: vista, 'aria-hidden': 'true', html });

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, fase = paso.fase, fig = paso.figura;
    const F = EP.arte.montables[fig]();
    const parte = new Map(F.partes.map((p) => [p.id, p]));
    const ids = datos(fig).map((p) => p.id);
    const k = Math.min((W + 8) / F.w, H / F.h);
    const ox = (W - F.w * k) / 2, oy = (H - F.h * k) / 2;
    const aPx = ([x, y]) => [ox + x * k, oy + y * k];
    const lienzo = (html, clase) => {
      const s = svg(`0 0 ${F.w} ${F.h}`, F.w * k, F.h * k, html, clase);
      Object.assign(s.style, { left: ox + 'px', top: oy + 'px' });
      return s;
    };

    const guardado = ctx.memoria.montar;
    const hechas = guardado && guardado.paso === ctx.orden ? guardado.hechas.slice() : [];
    const anota = () => { ctx.memoria.montar = { paso: ctx.orden, hechas }; };
    let acabado = false, juzgando = false;

    // ---- la figura, parte por parte en el orden en que se tapan
    const figura = el('div', { class: 'm-montar-figura', style: { width: W, height: H, transformOrigin: `${aPx([160, 240])[0]}px ${aPx([160, 240])[1]}px` } });
    const capas = new Map(), encima = new Map();
    const capa = (p, delante) => {
      const s = lienzo(delante ? p.delante : p.s, 'm-montar-parte');
      const [cx, cy, cw, ch] = p.caja;
      // cada parte gira y crece alrededor de su propio centro
      s.style.transformOrigin = `${(cx + cw / 2) * k}px ${(cy + ch / 2) * k}px`;
      return s;
    };
    figura.append(lienzo(F.fondo));
    if (fase === 'piezas') {
      // huecos: el contorno punteado de cada parte
      figura.append(lienzo(F.partes.map((p) => `<g data-hueco="${p.id}">${p.sil.map((d) => `<path d="${d}" fill="#EFE7F7" fill-opacity=".55" stroke="#8F7C99" stroke-width="${Math.max(1.6, 2 / k)}" stroke-dasharray="${6 / k} ${5 / k}" stroke-linejoin="round"/>`).join('')}</g>`).join('')));
    }
    for (const id of F.orden) capas.set(id, capa(parte.get(id)));
    for (const s of capas.values()) figura.append(s);
    for (const id of F.orden) if (parte.get(id).delante) { const s = capa(parte.get(id), true); encima.set(id, s); figura.append(s); }
    const pintada = (id) => [capas.get(id), encima.get(id)].filter(Boolean);
    ctx.zona.append(el('div', { class: 'm-montar-entra', 'data-entra': true }, figura));

    // una luz sobre la parte: su silueta en violeta claro
    const luces = new Map();
    function luz(id) {
      let l = luces.get(id);
      if (!l) {
        const p = parte.get(id);
        l = lienzo(p.sil.map((d) => `<path d="${d}" fill="#D9C9EC" fill-opacity=".35" stroke="#8E68CF" stroke-width="${7 / k}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#FBFAFC" stroke-width="${2 / k}" stroke-linejoin="round"/>`).join(''), 'm-montar-luz');
        l.style.opacity = '0';
        figura.append(l);
        luces.set(id, l);
      }
      return l;
    }
    let alumbrada = null;
    function alumbra(id) {
      if (id === alumbrada) return;
      if (alumbrada) anim.a(luz(alumbrada), { op: 0 }, { ms: 160 });
      alumbrada = id;
      if (id) anim.a(luz(id), { op: 1 }, { ms: 120 });
    }
    const destello = (id) => anim.fotogramas(luz(id), [{ op: 1, en: 0.2 }, { op: 1, en: 0.55 }, { op: 0, en: 1 }], { ms: 620 });
    const brinco = (e, espera = 0) => anim.fotogramas(e, [{ esc: 1.09, en: 0.3 }, { esc: 0.97, en: 0.62 }, { esc: 1, en: 1 }], { ms: 420, espera });

    // ---- zonas donde se suelta o se toca: no se solapan
    const zonas = [];
    // las zonas se calcularon para que midan 44 px con la figura a 0,643: en un movil bajo no encogen mas que eso,
    // aunque sobresalgan unos pixeles por arriba y por abajo de la figura
    const kz = Math.max(k, 44 / 68.5);
    for (const id of ids) {
      for (const [x, y, w, h] of parte.get(id).zonas) {
        const px = W / 2 + (x - F.w / 2) * kz, py = H / 2 + (y - F.h / 2) * kz;
        const z = el('button', { type: 'button', class: 'm-montar-zona', 'data-parte': id, 'aria-label': nombreDe(fig, id), style: { left: px, top: py, width: w * kz, height: h * kz } });
        ctx.zona.append(z);
        zonas.push(z);
      }
    }
    const zonaDe = (id) => zonas.find((z) => z.dataset.parte === id);
    const idDe = (destino) => (destino ? destino.dataset.parte : null);
    const tiembla = (id) => pintada(id).forEach((s) => anim.fotogramas(s, [{ x: -7, giro: -3, en: 0.15 }, { x: 7, giro: 3, en: 0.35 }, { x: -5, giro: -2, en: 0.55 }, { x: 4, giro: 1, en: 0.75 }, { x: 0, giro: 0, en: 1 }], { ms: 520 }));

    // ---- la figura cobra vida
    function vive() {
      sonar('brillo');
      EP.ui.estrellas(figura, { n: 9, color: 'violeta' });
      const mece = (s, lista, ms, espera) => s && anim.fotogramas(s, lista, { ms, espera });
      const vaiven = (g) => [{ giro: g, en: 0.25 }, { giro: -g * 0.8, en: 0.55 }, { giro: g * 0.4, en: 0.8 }, { giro: 0, en: 1 }];
      if (fig === 'arbol') {
        mece(figura, vaiven(3.6), 1200);
        for (const id of ['hojas', 'frutos', 'ramas']) pintada(id).forEach((s, i) => mece(s, vaiven(id === 'frutos' ? -4 : 2.5), 1150, 70 + i * 40));
      } else if (fig === 'esqueleto') {
        mece(figura, [{ y: -18, giro: -5, en: 0.18 }, { y: 0, giro: 0, escY: 0.95, en: 0.34 }, { y: -18, giro: 5, escY: 1, en: 0.54 }, { y: 0, giro: 0, escY: 0.95, en: 0.7 }, { y: -8, giro: -3, escY: 1, en: 0.85 }, { y: 0, giro: 0, en: 1 }], 1300);
        mece(capas.get('brazos'), [{ y: -14, escX: 1.12, en: 0.2 }, { y: 4, escX: 0.96, en: 0.42 }, { y: -14, escX: 1.12, en: 0.64 }, { y: 0, escX: 1, en: 1 }], 1300);
        mece(capas.get('craneo'), vaiven(14), 1300, 60);
        mece(capas.get('piernas'), vaiven(-4), 1300);
      } else if (fig === 'flor') {
        capas.get('flor').querySelectorAll('.m-montar-petalo').forEach((g, i) => {
          g.style.transformOrigin = '160px 64px';
          anim.fotogramas(g, [{ esc: 0.45, giro: -30, en: 0.22 }, { esc: 1.14, giro: 6, en: 0.72 }, { esc: 1, giro: 0, en: 1 }], { ms: 1000, espera: i * 30 });
        });
        for (const id of ['flor', 'tallo']) mece(capas.get(id), vaiven(id === 'flor' ? 7 : 2), 1200);
        mece(capas.get('hojas'), [{ escX: 1.12, en: 0.35 }, { escX: 0.96, en: 0.65 }, { escX: 1, en: 1 }], 900, 100);
      } else {
        const ojos = capas.get('ojos').querySelectorAll('.m-montar-ojo');
        ojos.forEach((o) => anim.fotogramas(o, [{ escY: 0.08, en: 0.18 }, { escY: 1, en: 0.34 }, { escY: 1, en: 0.54 }, { escY: 0.08, en: 0.68 }, { escY: 1, en: 1 }], { ms: 800, espera: 150 }));
        mece(capas.get('mano'), [{ giro: -16, en: 0.2 }, { giro: 14, en: 0.45 }, { giro: -12, en: 0.7 }, { giro: 0, en: 1 }], 1100);
        mece(capas.get('orejas'), [{ esc: 1.05, en: 0.5 }, { esc: 1, en: 1 }], 700, 200);
        mece(capas.get('nariz'), vaiven(8), 900, 300);
      }
      return anim.espera(1000);
    }

    // ================================================================ piezas
    function faseDePiezas() {
      for (const id of ids) pintada(id).forEach((s) => { if (!hechas.includes(id)) s.style.visibility = 'hidden'; else figura.querySelector(`[data-hueco="${id}"]`).style.display = 'none'; });
      const orden = ctx.azar.baraja(ids);
      const ancho = ctx.medidas.ancho, col = ancho / ids.length, alto = ctx.altoBandeja;
      const piezas = new Map();
      orden.forEach((id, i) => {
        const p = parte.get(id), [x, y, w, h] = p.muestra || p.caja;
        const hueco = [col - 6, alto - 22], r = Math.min(hueco[0] / (w + 8), hueco[1] / (h + 8));
        const dib = svg(`${x - 4} ${y - 4} ${w + 8} ${h + 8}`, (w + 8) * r, (h + 8) * r, p.s + (p.delante || ''));
        const b = el('button', { type: 'button', class: 'm-montar-pieza', 'data-parte': id, 'aria-label': nombreDe(fig, id), style: { width: col - 2, height: alto - 12 } }, dib);
        ctx.bandeja.append(el('div', { class: 'm-montar-sitio', 'data-entra': true, style: { left: i * col + 1, top: 10 } }, b));
        const pz = { id, b, dib, r, x: x - 4, y: y - 4 };
        piezas.set(id, pz);
        if (hechas.includes(id)) { b.style.visibility = 'hidden'; return; }
        pz.gesto = EP.gestos.arrastrable(b, {
          destinos: () => (acabado ? [] : zonas.filter((z) => !hechas.includes(z.dataset.parte))),
          alcance: 24,
          al: (destino) => {
            if (!destino || acabado) return false;
            if (idDe(destino) === id) return encaja(pz);
            sonar('soltar');
            ctx.fallo('pieza', { origen: destino });
            return anim.fotogramas(b, [{ giro: -12, en: 0.2 }, { giro: 11, en: 0.45 }, { giro: -7, y: EP.anim.leer(b).y + 14, en: 0.75 }, { giro: 25, y: EP.anim.leer(b).y + 30, en: 1 }], { ms: 420 }).then(() => false);
          }
        });
      });
      // la pieza pasa de la bandeja a su hueco creciendo desde donde se solto
      function encaja(pz) {
        const { id } = pz;
        const r = pz.dib.getBoundingClientRect(), f = figura.getBoundingClientRect();
        pz.b.style.visibility = 'hidden';
        pz.gesto.quitar();
        hechas.push(id);
        anota();
        const ultimo = hechas.length === ids.length;
        if (ultimo) acabado = true;
        // desde: la vista pequena (escala pz.r) hasta la parte grande (escala k)
        const s = pz.r / k;
        const vuela = pintada(id).map((c) => {
          const [ox0, oy0] = c.style.transformOrigin.split(' ').map(parseFloat);
          const x0 = r.left - f.left - (ox + ox0 + (pz.x * k - ox0) * s), y0 = r.top - f.top - (oy + oy0 + (pz.y * k - oy0) * s);
          c.style.visibility = '';
          anim.pose(c, { x: x0, y: y0, esc: s });
          return anim.a(c, { x: 0, y: 0, esc: 1 }, { ms: 430, curva: 'gelatina' });
        });
        anim.espera(230).then(() => {
          sonar('tin');
          figura.querySelector(`[data-hueco="${id}"]`).style.display = 'none';
          destello(id);
          EP.ui.estrellas(zonaDe(id), { n: 6, color: 'violeta' });
        });
        if (ultimo) Promise.all(vuela).then(() => vive()).then(() => ctx.acierto({ origen: figura }));
        return true;
      }
      const libres = () => ids.filter((id) => !hechas.includes(id));
      const gesto = (id, a) => ({ tipo: 'arrastrar', de: piezas.get(id).b, a: zonaDe(a) });
      return {
        jugadas: () => libres().map((id) => gesto(id, id)),
        jugadaMala() { const q = libres(); return q.length < 2 ? null : [gesto(q[0], q[1])]; },
        demo() {
          const q = libres();
          return q.length ? { tipo: 'arrastrar', de: piezas.get(q[0]).b, a: figura } : null;
        }
      };
    }

    // ================================================================ nombres
    function faseDeNombres() {
      const altoR = 36;
      // etiquetas puestas: hilo que se dibuja desde la parte hasta su cartel
      const hilos = svg(`0 0 ${W} ${H}`, W, H, '', 'm-montar-hilos');
      const atados = el('div', { class: 'm-montar-capa', style: { width: W, height: H } });
      ctx.zona.append(hilos, atados);
      const anchoDe = (texto) => Math.max(78, 34 + texto.length * 10);
      const sitio = (id) => {
        const p = parte.get(id), w = anchoDe(nombreDe(fig, id)), [x, y] = aPx(p.rotulo);
        return { w, x: Math.max(-12, Math.min(W + 12 - w, x - w / 2)), y: Math.max(0, Math.min(H - altoR, y - altoR / 2)) };
      };
      const rotulo = (id) => {
        const texto = nombreDe(fig, id), w = anchoDe(texto);
        return EP.ui.parche({ ancho: w, alto: altoR, semilla: 41 + id.length * 3, costura: null, borde: 3, contenido: el('span', { class: 'm-montar-nombre', text: texto }) });
      };
      function ata(id, animado) {
        const s = sitio(id), [ax, ay] = aPx(parte.get(id).ancla);
        const bx = s.x + (ax > s.x + s.w / 2 ? s.w - 9 : 9), by = s.y + altoR / 2;
        const cuelga = [(ax + bx) / 2, Math.max(ay, by) + 12];
        const d = EP.trazo.linea(EP.trazo.quad([ax, ay], cuelga, [bx, by], 14), 5, 1.4);
        const hilo = el('path', { d, pathLength: 1, fill: 'none', stroke: '#0A070C', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
        const nudo = el('circle', { cx: ax, cy: ay, r: 4.4, fill: '#8E68CF', stroke: '#0A070C', 'stroke-width': 2.4 });
        hilos.append(hilo, nudo);
        if (animado) {
          hilo.style.strokeDasharray = '1 2';
          anim.claves(hilo, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms: 320, curva: 'vaiven' });
        }
      }
      const orden = ctx.azar.baraja(ids);
      const ancho = ctx.medidas.ancho, alto = ctx.altoBandeja;
      const primera = Math.ceil(ids.length / 2) + (ids.length === 4 ? 0 : 0);
      const piezas = new Map();
      orden.forEach((id, i) => {
        const fila = i < primera ? 0 : 1, en = fila ? ids.length - primera : primera, c = fila ? i - primera : i;
        const w = anchoDe(nombreDe(fig, id));
        const b = el('button', { type: 'button', class: 'm-montar-tag', 'data-parte': id, style: { width: w, height: 44 } }, rotulo(id));
        ctx.bandeja.append(el('div', { class: 'm-montar-sitio', 'data-entra': true, style: { left: ancho * (c + 0.5) / en - w / 2, top: alto / 2 - 46 + fila * 48 + 4 } }, b));
        const pz = { id, b };
        piezas.set(id, pz);
        if (hechas.includes(id)) { b.style.visibility = 'hidden'; return; }
        pz.gesto = EP.gestos.arrastrable(b, {
          destinos: () => (acabado ? [] : zonas),
          alcance: 16,
          alMover: ({ destino }) => alumbra(idDe(destino)),
          alSoltar: () => alumbra(null),
          al: (destino) => {
            if (!destino || acabado) return false;
            if (idDe(destino) === id) return atar(pz);
            sonar('soltar');
            ctx.fallo(undefined, { origen: destino });
            return desata(pz);
          }
        });
      });
      // el nudo se deshace: un hilo suelto se escurre y la etiqueta cuelga y vuelve
      function desata(pz) {
        const p = EP.anim.leer(pz.b), [x, y] = ctx.punto(pz.b);
        const d = EP.trazo.linea([...EP.trazo.quad([x, y], [x - 30, y - 34], [x - 6, y - 30], 10), ...EP.trazo.quad([x - 6, y - 30], [x + 18, y - 26], [x - 14, y + 4], 10)], 8, 2);
        const suelto = el('path', { d, pathLength: 1, fill: 'none', stroke: '#0A070C', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
        hilos.append(suelto);
        suelto.style.strokeDasharray = '1 2';
        anim.claves(suelto, [{ strokeDashoffset: '0', opacity: 1 }, { strokeDashoffset: '-.6', opacity: 1 }, { strokeDashoffset: '-1', opacity: 0 }], { ms: 520, curva: 'vaiven' }).then(() => suelto.remove());
        return anim.fotogramas(pz.b, [{ giro: 16, y: p.y + 8, en: 0.3 }, { giro: -10, y: p.y + 13, en: 0.65 }, { giro: 22, y: p.y + 24, en: 1 }], { ms: 460 }).then(() => false);
      }
      function atar(pz) {
        const { id } = pz, s = sitio(id);
        const [x, y] = ctx.punto(pz.b);
        pz.b.style.visibility = 'hidden';
        pz.gesto.quitar();
        hechas.push(id);
        anota();
        const ultimo = hechas.length === ids.length;
        if (ultimo) acabado = true;
        const puesto = pon(id);
        anim.pose(puesto, { x: x - (s.x + s.w / 2), y: y - (s.y + altoR / 2) });
        const va = anim.volar(puesto, { x: 0, y: 0 }, { ms: 380, alto: 30, curva: 'vaiven' }).then(() => {
          sonar('tin');
          ata(id, true);
          brinco(puesto);
          destello(id);
          EP.ui.estrellas(puesto, { n: 6, color: 'violeta' });
        });
        if (ultimo) va.then(() => anim.espera(100)).then(() => vive()).then(() => ctx.acierto({ origen: puesto }));
        return true;
      }
      function pon(id) {
        const s = sitio(id);
        const e = el('div', { class: 'm-montar-atado', 'data-parte': id, style: { left: s.x, top: s.y } }, rotulo(id));
        atados.append(e);
        return e;
      }
      hechas.forEach((id) => { pon(id); ata(id, false); });
      const libres = () => ids.filter((id) => !hechas.includes(id));
      const gesto = (id, a) => ({ tipo: 'arrastrar', de: piezas.get(id).b, a: zonaDe(a) });
      return {
        jugadas: () => libres().map((id) => gesto(id, id)),
        jugadaMala() { const q = libres(); return q.length ? [gesto(q[0], ids.find((x) => x !== q[0]))] : null; },
        demo() {
          const q = libres();
          return q.length ? { tipo: 'arrastrar', de: piezas.get(q[0]).b, a: figura } : null;
        }
      };
    }

    // ================================================================ pistas
    function faseDePistas() {
      const orden = ctx.azar.baraja(ids);
      const pista = (id) => datos(fig).find((p) => p.id === id).pista;
      let i = hechas.length;
      ctx.enunciado(i === 0 ? paso.enunciado + ' ' + pista(orden[0]) : pista(orden[Math.min(i, orden.length - 1)]));
      zonas.forEach((z) => EP.gestos.tocar(z, () => {
        if (acabado || juzgando) return;
        ctx.toca();
        const id = z.dataset.parte, quiero = orden[i];
        if (id !== quiero) {
          juzgando = true;
          tiembla(id);
          anim.espera(300).then(() => ctx.fallo(undefined, { origen: z })).then(() => { juzgando = false; });
          return;
        }
        i++;
        hechas.push(id);
        anota();
        anim.a(luz(id), { op: 1 }, { ms: 150 }).then(() => anim.espera(260)).then(() => anim.a(luz(id), { op: 0 }, { ms: 250 }));
        pintada(id).forEach((s) => brinco(s));
        if (i === orden.length) {
          acabado = true;
          sonar('tin');
          EP.ui.estrellas(z, { n: 8, color: 'violeta' });
          anim.espera(350).then(() => vive()).then(() => ctx.acierto({ origen: z }));
          return;
        }
        juzgando = true;
        ctx.siguienteOrden({ origen: z, enunciado: pista(orden[i]) }).then(() => { juzgando = false; });
      }, { apretar: false }));
      const toque = (id) => ({ tipo: 'tocar', en: zonaDe(id) });
      return {
        jugadas: () => orden.slice(i).map(toque),
        jugadaMala: () => (i < orden.length ? [toque(ids.find((x) => x !== orden[i]))] : null),
        demo: () => toque(ids.find((x) => x !== orden[i]))
      };
    }

    if (fase === 'piezas') return faseDePiezas();
    if (fase === 'nombres') return faseDeNombres();
    return faseDePistas();
  }

  EP.mecanica('montar', {
    asignatura: 'medio',
    fondo: () => 'papel',
    bandeja: (paso, medidas) => (paso.fase === 'pistas' ? 0 : medidas.alto < 600 ? 100 : 112),
    modo: (paso) => paso.fase,
    enunciados(paso) {
      if (paso.fase !== 'pistas') return [];
      return datos(paso.figura).flatMap((p) => [p.pista, paso.enunciado + ' ' + p.pista]);
    },
    validar(paso) {
      const malo = [];
      if (!['piezas', 'nombres', 'pistas'].includes(paso.fase)) return ['fase desconocida: ' + paso.fase];
      const f = EP.datos.figuras[paso.figura];
      if (!f) return ['figura desconocida: ' + paso.figura];
      const ids = f.partes.map((p) => p.id);
      if (new Set(ids).size !== ids.length) malo.push('partes repetidas');
      if (new Set(f.partes.map((p) => p.pista)).size !== ids.length) malo.push('dos partes con la misma pista');
      // en el navegador (y si la validacion carga las figuras) se comprueba que esten dibujadas
      const M = EP.arte && EP.arte.montables;
      if (M && !M[paso.figura]) malo.push('figura sin dibujar: ' + paso.figura);
      return malo;
    },
    montar
  });
})();
