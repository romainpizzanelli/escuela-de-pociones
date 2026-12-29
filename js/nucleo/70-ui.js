// Piezas de interfaz (plan 7.6). Todo lo devuelto es un bloque position: relative de la talla pedida.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const TINTAS = { tinta: '#0A070C', papel: '#FBFAFC', ciruela: '#40264F', violeta: '#8E68CF', lila: '#D9C9EC', bruma: '#EFE7F7', gris: '#8F7C99', hoja: '#7B6489', suave: '#B79BE0', texto2: '#5E4C69' };
  const hex = (c) => TINTAS[c] || c;
  let semillas = 1;
  const semilla = () => (semillas = (semillas % 97) + 3);

  // ---------------------------------------------------------------- parche
  function parche({ ancho, alto, relleno = 'papel', semilla: s, costura = 'cruz', borde, contenido } = {}) {
    s = s === undefined ? semilla() : s;
    const fondo = hex(relleno);
    const pespunte = fondo === TINTAS.ciruela ? TINTAS.lila : fondo === TINTAS.lila ? TINTAS.ciruela : TINTAS.gris;
    const d = el('div', { class: 'ep-parche', style: { width: ancho, height: alto } });
    d.innerHTML = EP.trazo.parche(ancho, alto, {
      relleno: fondo, semilla: s, costura: costura === 'discontinua' ? pespunte : costura,
      grosor: typeof borde === 'number' ? borde : 2.6, linea: typeof borde === 'string' ? hex(borde) : TINTAS.tinta
    });
    d.cont = el('div', { class: 'ep-parche-cont' }, contenido);
    d.append(d.cont);
    return d;
  }

  // ---------------------------------------------------------------- boton
  const TIPOS = { principal: 'ciruela', suave: 'papel', lila: 'lila' };
  function boton(texto, { tipo = 'principal', ancho = 200, alto = 58, semilla: s, al } = {}) {
    s = s === undefined ? semilla() : s;
    const rotulo = el('span', { class: 'ep-boton-texto', text: texto });
    const b = el('button', { type: 'button', class: 'ep-boton ep-boton-' + tipo });
    let activo = true, w = ancho, h = alto;
    const pinta = () => {
      b.style.width = w + 'px'; b.style.height = h + 'px';
      const p = parche({ ancho: w, alto: h, relleno: TIPOS[tipo] || tipo, semilla: s, costura: 'discontinua' });
      b.replaceChildren(p.firstChild, rotulo);
    };
    pinta();
    EP.gestos.tocar(b, () => {
      if (!activo) { EP.anim.fotogramas(b, [{ x: -6, en: 0.2 }, { x: 5, en: 0.45 }, { x: -3, en: 0.7 }, { x: 0, en: 1 }], { ms: 300 }); return; }
      if (al) al();
    });
    b.activo = (si) => { activo = !!si; b.classList.toggle('ep-inactivo', !activo); return b; };
    b.texto = (t) => { rotulo.textContent = t; return b; };
    b.medir = (nw, nh) => { if (nw !== w || nh !== h) { w = nw; h = nh; pinta(); } return b; };
    return b;
  }

  // ---------------------------------------------------------------- ficha y etiqueta
  function ficha({ texto, contenido, ancho = 56, alto = 60, tam, relleno = 'lila', semilla: s } = {}) {
    const d = parche({ ancho, alto, relleno, semilla: s, costura: Math.min(ancho, alto) >= 72 ? 'cruz' : null, contenido: contenido || String(texto === undefined ? '' : texto) });
    d.classList.add('ep-ficha');
    d.cont.style.fontSize = (tam || Math.round(Math.min(alto * 0.55, 48))) + 'px';
    return d;
  }
  function etiqueta(texto, { ancho = 100, giro = 0, encendida = false, semilla: s } = {}) {
    s = s === undefined ? semilla() : s;
    const d = el('div', { class: 'ep-etiqueta', style: { width: ancho, height: 35 } });
    const giroDiv = el('div', { style: { transform: `rotate(${giro}deg)` } });
    d.append(giroDiv);
    d.encender = (si) => {
      const p = parche({ ancho, alto: 35, relleno: si ? 'lila' : 'papel', semilla: s, costura: null, borde: si ? 3.2 : 2.4, contenido: texto });
      giroDiv.replaceChildren(p);
      return d;
    };
    return d.encender(encendida);
  }

  // ---------------------------------------------------------------- dibujos
  const ESTADOS = ['hecho', 'ahora', 'luego', 'blanco', 'sombra'];
  function dibujo(nombre, { tam = 64, estado = 'normal', color } = {}) {
    const d = EP.arte && EP.arte.dibujos && EP.arte.dibujos[nombre];
    const s = el('svg', { class: 'ep-dibujo' + (ESTADOS.includes(estado) ? ' ep-' + estado : ''), width: tam, height: tam, viewBox: d ? d.v : '0 0 100 100', 'data-dibujo': nombre, 'aria-hidden': 'true' });
    if (d) s.innerHTML = d.s;
    else {
      s.classList.add('ep-falta');
      s.innerHTML = '<rect x="6" y="6" width="88" height="88" rx="8" fill="none" stroke="#8F7C99" stroke-width="3" stroke-dasharray="8 6"/>';
      s.append(el('text', { x: 50, y: 54, 'text-anchor': 'middle', 'font-size': 13, fill: '#5E4C69', text: nombre }));
    }
    const c = color && EP.colores[color];
    if (c) [c.base, c.oscuro, c.claro, c.oscuro, c.base].forEach((v, i) => s.style.setProperty('--t' + (i + 1), v));
    return s;
  }

  // en la viga y en las lineas del libro un dibujo puede tener su version de colgante
  const dije = (nombre) => (EP.arte && EP.arte.dibujos && EP.arte.dibujos[nombre + '_dije'] ? nombre + '_dije' : nombre);

  // ---------------------------------------------------------------- estrellas
  const estrella = (R, puntas) => {
    let d = '';
    for (let i = 0; i < puntas * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / puntas, q = i % 2 ? R * 0.42 : R;
      d += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  };
  const ocupados = new Set();
  function estrellas(donde, { n = 6, color = 'tinta' } = {}) {
    let x, y;
    if (Array.isArray(donde)) [x, y] = donde;
    else {
      const r = donde.getBoundingClientRect(), j = EP.capas.mano.getBoundingClientRect();
      x = r.left + r.width / 2 - j.left; y = r.top + r.height / 2 - j.top;
    }
    const clave = Math.round(x / 24) + ':' + Math.round(y / 24);
    if (ocupados.has(clave)) return Promise.resolve();
    ocupados.add(clave);
    const tono = EP.colores[color] ? EP.colores[color].base : hex(color);
    const piezas = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - 1.2 + (i % 2) * 0.3, R = i % 2 ? 6 : 9, dist = 30 + (i % 3) * 12;
      const s = el('svg', { class: 'ep-estrella', width: 22, height: 22, viewBox: '-11 -11 22 22', style: { left: x - 11, top: y - 11 } },
        el('path', { d: estrella(R, i % 2 ? 4 : 5), fill: tono }));
      EP.capas.mano.append(s);
      EP.anim.pose(s, { esc: 0.3 });
      piezas.push(EP.anim.fotogramas(s, [
        { x: Math.cos(a) * dist * 0.75, y: Math.sin(a) * dist * 0.75, esc: 1.2, giro: 40, en: 0.45, curva: 'entrada' },
        { x: Math.cos(a) * dist, y: Math.sin(a) * dist + 8, esc: 0.2, giro: 90, op: 0, en: 1, curva: 'salida' }
      ], { ms: 500 }).then(() => s.remove()));
    }
    return Promise.all(piezas).then(() => { ocupados.delete(clave); });
  }

  // ---------------------------------------------------------------- mano fantasma
  const MANO = 'M17 5C21 4 23 7 24 11L27 25C29 23 33 23 34 27C36 25 40 25 41 29C43 27 47 28 47 32L49 40C50 48 45 53 37 54C29 55 24 53 20 48L9 36C7 33 10 29 14 31L20 36L13 11C12 8 14 6 17 5Z';
  function mano() {
    const d = el('div', { class: 'ep-mano' });
    d.innerHTML = `<svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><path d="${MANO}" fill="#FBFAFC" stroke="#0A070C" stroke-width="2.8" stroke-linejoin="round"/><path d="M27 26L29 34M34 28L36 35M41 30L42 36" fill="none" stroke="#0A070C" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    let puesta = false, parada = false;
    const g = EP.anim.grupo();
    // la punta se queda por debajo del centro de lo senalado: la mano no lo tapa
    let abajo = 16;
    const sitio = (p) => ({ x: p[0] - 17, y: p[1] - 7 + abajo });
    const dibujo = d.firstChild;
    // si por debajo taparia el parche de "como se juega", senala desde arriba
    const vuelve = (si) => { dibujo.style.transform = si ? 'scaleY(-1)' : ''; dibujo.style.transformOrigin = '17px 7px'; if (si) abajo = -abajo; };
    const m = {
      el: d,
      ir(p) {
        if (!puesta) { puesta = true; EP.capas.mano.append(d); g.pose(d, { ...sitio([p[0] + 24, p[1] + 34]), op: 0 }); }
        return g.a(d, { ...sitio(p), op: 0.9 }, { ms: 450 });
      },
      poner(p) { g.pose(d, sitio(p)); },
      // segun lo que se senale: un elemento, un punto o un trazo (la punta casi sobre la linea)
      apunta(gesto) {
        const q = gesto.tipo === 'tocar' ? gesto.en : gesto.de;
        abajo = gesto.tipo === 'trazo' ? 6 : q && q.getBoundingClientRect ? Math.max(12, Math.min(28, q.getBoundingClientRect().height * 0.32)) : 16;
      },
      pulsar(si) { g.a(d, { esc: si ? 0.86 : 1 }, { ms: 140, curva: 'entrada' }); },
      async hacer(gesto, techo) {
        m.apunta(gesto);
        const juego = document.getElementById('juego').getBoundingClientRect();
        const punto = (q) => {
          if (Array.isArray(q)) return q;
          const r = q.getBoundingClientRect();
          return [r.left + r.width / 2 - juego.left, r.top + r.height / 2 - juego.top];
        };
        const puntos = (gesto.tipo === 'tocar' ? [gesto.en] : gesto.tipo === 'arrastrar' ? [gesto.de, ...(gesto.via || []), gesto.a] : gesto.puntos).map(punto);
        vuelve(techo !== undefined && puntos.some((p) => p[1] + abajo + 49 > techo));
        await m.ir(puntos[0]);
        await g.espera(150);
        m.pulsar(true);
        await g.espera(220);
        for (const p of puntos.slice(1)) await g.a(d, sitio(p), { ms: Math.max(90, 700 / (puntos.length - 1)), curva: 'vaiven' });
        m.pulsar(false);
        await g.espera(550);
        await g.a(d, { op: 0 }, { ms: 250, curva: 'salida' });
        m.parar();
      },
      parar() {
        if (parada) return;
        parada = true;
        g.cancelar();
        d.remove();
      }
    };
    return m;
  }


  // ---------------------------------------------------------------- pagina del libro (pantalla aprobada 2)
  const HOJAS_TONOS = ['#40264F', '#7B6489', '#8E68CF'];
  const hojaD = (L) => `M0 0C${L * 0.25} ${-L * 0.42} ${L * 0.7} ${-L * 0.36} ${L} 0C${L * 0.7} ${L * 0.36} ${L * 0.25} ${L * 0.42} 0 0Z`;
  function enredadera(alto) {
    const r = EP.trazo.rnd(41), x = (y) => 20 + 6 * Math.sin(y / 30);
    const caja = el('div', { class: 'ep-enredadera', style: { width: 40, height: alto } });
    let d = 'M20 0';
    for (let y = 0; y <= alto; y += 12) d += `L${x(y).toFixed(1)} ${y}`;
    caja.append(el('svg', { width: 40, height: alto, viewBox: `0 0 40 ${alto}`, class: 'ep-suelta' }, el('path', { d, fill: 'none', stroke: '#0A070C', 'stroke-width': 3.2 })));
    const hojas = [];
    for (let k = 0, y = 14; y < alto - 8; k++, y += 24 + r() * 7) {
      const s = k % 2 ? 1 : -1, L = 17 + r() * 7, giro = (s > 0 ? -28 : 208) + r() * 28 - 14;
      const h = el('div', { class: 'ep-hoja', style: { left: x(y) - 30, top: y - 30 } });
      const svg = el('svg', { width: 60, height: 60, viewBox: '-30 -30 60 60' });
      svg.innerHTML = `<g transform="rotate(${giro.toFixed(0)})"><path d="${hojaD(L)}" fill="${HOJAS_TONOS[k % 3]}" stroke="#0A070C" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 0L${L * 0.8} 0" stroke="#0A070C" stroke-width="1.5"/></g>` +
        (k % 4 === 2 ? `<circle cx="${-s * 9}" cy="9" r="4" fill="#0A070C"/>` : '');
      h.append(svg);
      caja.append(h);
      hojas.push(h);
    }
    caja.hojas = hojas;
    return caja;
  }

  function pagina({ titulo, dibujo: dib, lineas, indice = 0, hojas } = {}) {
    const m = EP.medidas(), W = m.ancho, H = m.alto, corta = m.corta, baja = H < 600;
    const arriba = m.arriba + (corta ? 84 : 104);
    const d = el('div', { class: 'ep-pagina', style: { width: W, height: H } });
    d.append(el('svg', {
      class: 'ep-pagina-lomo', width: 30, height: H, viewBox: `0 0 30 ${H}`,
      html: `<path d="M0 0H17V${H}H0Z" fill="#40264F"/><path d="M17 0V${H}" stroke="#0A070C" stroke-width="3.4"/>` +
        Array.from({ length: Math.ceil((H - 60) / 62) }, (_, i) => `<path d="M4 ${60 + i * 62}H26" stroke="#0A070C" stroke-width="2.6" stroke-linecap="round"/>`).join('')
    }));
    const altoVid = H - arriba - (corta ? 96 : 24);
    const vid = enredadera(altoVid);
    Object.assign(vid.style, { left: (W - 44) + 'px', top: (arriba + (corta ? 6 : 24)) + 'px' });
    d.append(vid);

    const cuerpo = el('div', { class: 'ep-pagina-cuerpo', style: { paddingTop: arriba + (corta ? 6 : 24) } });
    const tamDib = baja ? 72 : corta ? 96 : 122;
    const cab = el('div', { class: 'ep-pagina-cabeza', style: { minHeight: baja ? 72 : corta ? 100 : 168 } },
      el('h1', { class: 'ep-pagina-titulo', text: titulo, style: { fontSize: baja ? 27 : corta ? 30 : 39, width: Math.min(corta ? 200 : 196, W - 180) } }));
    if (dib) {
      const g = dibujo(dib, { tam: tamDib });
      Object.assign(g.style, { left: (W - 44 - tamDib - (corta ? 8 : 4)) + 'px', top: (corta ? 0 : -16) + 'px' });
      g.classList.add('ep-pagina-dibujo');
      cab.append(g);
    }
    cuerpo.append(cab);
    const filas = lineas.map((l, i) => {
      const activa = i === indice, hecha = i < indice;
      const icono = dibujo(dije(l.dibujo), { tam: activa ? (baja ? 38 : 44) : baja ? 28 : 36, estado: activa ? 'ahora' : hecha ? 'hecho' : 'luego' });
      const texto = el('span', { class: 'ep-pagina-texto', html: EP.texto(l.texto), lang: l.en ? 'en' : null });
      const fila = el('div', { class: 'ep-pagina-linea' + (activa ? ' ep-activa' : '') + (hecha ? ' ep-hecha' : ''), style: { minHeight: activa ? (baja ? 44 : corta ? 60 : 78) : baja ? 28 : corta ? 38 : 56, width: W - 38 - 48 } },
        el('span', { class: 'ep-pagina-icono' }, icono), el('span', { class: 'ep-pagina-caja' }, texto));
      cuerpo.append(fila);
      return { fila, texto, icono, hecha };
    });
    const raya = el('svg', { class: 'ep-pagina-raya', width: W - 90, height: 10, viewBox: '0 0 300 10', preserveAspectRatio: 'none' },
      el('path', { d: 'M2 5Q80 1 150 5T298 4', stroke: '#0A070C', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }));
    cuerpo.append(raya);
    d.append(cuerpo);

    const nHojas = hojas === undefined ? vid.hojas.length : hojas;
    vid.hojas.forEach((h, i) => { if (i >= nHojas) EP.anim.pose(h, { esc: 0, op: 0 }); });
    let puestas = Math.min(nHojas, vid.hojas.length);

    // una raya por cada renglon y el tic tras el ultimo; necesita estar en la pagina
    function tachadura(i, anima) {
      const f = filas[i];
      if (!f) return Promise.resolve();
      const caja = f.texto.parentElement, base = caja.getBoundingClientRect();
      const rango = document.createRange();
      rango.selectNodeContents(f.texto);
      const renglones = [];
      for (const r of rango.getClientRects()) {
        const y = r.top + r.height * 0.55 - base.top, x0 = r.left - base.left, x1 = r.right - base.left;
        const t = renglones.find((q) => Math.abs(q.y - y) < r.height / 2);
        if (t) { t.x0 = Math.min(t.x0, x0); t.x1 = Math.max(t.x1, x1); } else renglones.push({ y, x0, x1 });
      }
      if (!renglones.length) return Promise.resolve();
      const fin = renglones[renglones.length - 1];
      const lineas = renglones.map(({ x0, x1, y }) => `M${x0 - 2} ${y}Q${x0 + (x1 - x0) * 0.3} ${y - 3} ${x0 + (x1 - x0) * 0.6} ${y + 1}T${x1 + 3} ${y - 2}`);
      const tic = `M${fin.x1 + 7} ${fin.y - 2}l6 8l12 -17`;
      const s = el('svg', { class: 'ep-tachadura', width: caja.offsetWidth, height: caja.offsetHeight || 40 });
      const trazos = lineas.concat(tic).map((dd) => el('path', { d: dd, pathLength: 1, fill: 'none', stroke: '#0A070C', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      s.append(...trazos);
      caja.append(s);
      f.fila.classList.add('ep-hecha');
      if (!anima) return Promise.resolve();
      trazos.forEach((t) => { t.style.strokeDasharray = '1 2'; });
      const rayas = trazos.length - 1;
      return Promise.all(trazos.map((t, k) => EP.anim.claves(t, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { ms: k < rayas ? 420 / rayas : 250, espera: k < rayas ? k * 420 / rayas : 420, curva: 'vaiven' })));
    }

    return {
      el: d,
      linea: (i) => filas[i] && filas[i].texto,
      fila: (i) => filas[i] && filas[i].fila,
      tachar: (i) => tachadura(i, true),
      tachadas(salvo) { filas.forEach((f, i) => { if (f.hecha && i !== salvo) tachadura(i, false); }); },
      fin: () => raya.getBoundingClientRect().bottom - d.getBoundingClientRect().top,
      crecer(n) {
        const nuevas = vid.hojas.slice(puestas, n);
        puestas = Math.max(puestas, Math.min(n, vid.hojas.length));
        return EP.anim.cascada(nuevas, (h) => {
          EP.anim.pose(h, { esc: 0, op: 1, giro: -50 });
          return EP.anim.a(h, { esc: 1, giro: 0 }, { ms: 500, curva: 'gelatina' });
        }, { paso: 70 });
      }
    };
  }

  // ---------------------------------------------------------------- caldero 2D (pantalla aprobada 5)
  const estrella4 = (cx, cy) => `M${cx} ${cy - 10}L${cx + 3.2} ${cy - 3.2}L${cx + 10} ${cy}L${cx + 3.2} ${cy + 3.2}L${cx} ${cy + 10}L${cx - 3.2} ${cy + 3.2}L${cx - 10} ${cy}L${cx - 3.2} ${cy - 3.2}Z`;
  const CUERPO = '<path d="M44 40C4 78 -4 170 34 232H356C394 170 386 78 346 40Z" fill="#0A070C" stroke="#0A070C" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M38 88C24 122 24 162 34 196M52 96C40 124 40 156 48 184" stroke="#8F7C99" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 104C54 126 54 148 60 168" stroke="#8F7C99" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    `<path d="M206 78A19 19 0 1 0 214 108A15 15 0 1 1 206 78Z" fill="#8E68CF"/><path d="${estrella4(148, 96)}" fill="#8E68CF"/><path d="${estrella4(248, 96)}" fill="#8E68CF"/>` +
    [[122, 98], [274, 98], [170, 112], [228, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#8E68CF"/>`).join('');
  const BORDE = '<ellipse cx="195" cy="38" rx="166" ry="30" fill="#0A070C" stroke="#0A070C" stroke-width="5"/><ellipse cx="195" cy="34" rx="150" ry="20" fill="#8E68CF"/>' +
    '<path d="M50 40C90 58 300 58 340 40C330 50 270 55 195 55C120 55 60 50 50 40Z" fill="#40264F"/>';
  const BRILLOS = '<ellipse cx="104" cy="33" rx="15" ry="6" fill="#D9C9EC"/><ellipse cx="270" cy="40" rx="20" ry="7" fill="#D9C9EC"/><ellipse cx="304" cy="29" rx="9" ry="4" fill="#D9C9EC"/>';
  const burbuja = (r) => `<svg width="${2 * r + 4}" height="${2 * r + 4}" viewBox="${-r - 2} ${-r - 2} ${2 * r + 4} ${2 * r + 4}" aria-hidden="true"><circle r="${r}" fill="#D9C9EC" stroke="#0A070C" stroke-width="2.4"/><path d="M${-r * 0.45} ${-r * 0.1}A${r * 0.5} ${r * 0.5} 0 0 1 0 ${-r * 0.5}" stroke="#FBFAFC" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

  function caldero({ ancho = 390 } = {}) {
    const k = ancho / 390, alto = Math.round(236 * k);
    const capa = (html, clase) => el('svg', { class: 'ep-suelta ' + (clase || ''), width: ancho, height: alto, viewBox: '0 0 390 236', html });
    const d = el('div', { class: 'ep-caldero', style: { width: ancho, height: alto } });
    const borde = el('div', { class: 'ep-caldero-borde', style: { width: ancho, height: alto, transformOrigin: `${195 * k}px ${36 * k}px` } });
    const tinte = capa('<ellipse cx="195" cy="34" rx="149" ry="19.5" fill="#8E68CF"/>', 'ep-caldero-tinte');
    tinte.style.opacity = '0';
    borde.append(capa(BORDE), tinte, capa(BRILLOS));
    d.append(capa(CUERPO), borde);
    const burbujas = [[150, 30, 9], [222, 34, 12], [128, 20, 6], [262, 26, 8]].map(([x, y, r], i) => {
      const b = el('div', { class: 'ep-burbuja', html: burbuja(Math.max(4, r * k)), style: { left: x * k - r * k - 2, top: y * k - r * k - 2, animationDelay: (-i * 0.7) + 's' } });
      d.append(b);
      return b;
    });
    const boca = [195 * k, 34 * k, 300 * k];
    const g = EP.anim.grupo();
    function salpicar(color) {
      const c = color ? (EP.colores[color] ? EP.colores[color].base : hex(color)) : '#D9C9EC';
      const n = 7, ps = [];
      for (let i = 0; i < n; i++) {
        const s = el('div', { class: 'ep-gotita', style: { left: boca[0] - 4, top: boca[1] - 4, background: c } });
        d.append(s);
        ps.push(g.volar(s, { x: (i - (n - 1) / 2) * 17 * k + (i % 2) * 6, y: 6 - (i % 3) * 3, esc: 0.5 }, { ms: 430 + (i % 3) * 40, alto: 26 + (i % 3) * 12, curva: 'vaiven' }).then(() => s.remove()));
      }
      return Promise.all(ps);
    }
    function eructo() {
      g.fotogramas(borde, [{ esc: 1.06, en: 0.3, curva: 'suave' }, { esc: 0.985, en: 0.65 }, { esc: 1, en: 1 }], { ms: 620 });
      const grande = el('div', { class: 'ep-burbujon', html: burbuja(Math.round(30 * k)), style: { left: boca[0] - 30 * k - 2, top: boca[1] - 30 * k - 2 } });
      d.append(grande);
      g.pose(grande, { esc: 0.2, y: 8 });
      return g.fotogramas(grande, [
        { esc: 1, y: -34 * k, en: 0.55, curva: 'entrada' }, { esc: 1.12, y: -50 * k, en: 0.82 }, { esc: 1.7, y: -52 * k, op: 0, en: 1, curva: 'salida' }
      ], { ms: 700 }).then(() => { grande.remove(); return salpicar(); });
    }
    return {
      el: d, boca, eructo, salpicar,
      tinte(color, k2) {
        tinte.firstChild.setAttribute('fill', EP.colores[color] ? EP.colores[color].base : hex(color));
        return EP.anim.claves(tinte, [{ opacity: tinte.style.opacity || '0' }, { opacity: String(k2) }], { ms: 600 });
      },
      hervir(si) { burbujas.forEach((b) => b.classList.toggle('ep-hierve', !!si)); }
    };
  }

  EP.ui = { pagina, caldero, burbuja, parche, boton, ficha, etiqueta, dibujo, estrellas, mano, estrellaD: estrella, tintas: TINTAS };
})();
