// pescar (con el caldero de la pantalla aprobada 5): burbujas con palabras; las buenas estallan y caen hechas tinta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n, tono) => { if (EP.sonido) EP.sonido.toca(n, tono ? { tono } : undefined); };
  const tocar = (e) => ({ tipo: 'tocar', en: e });
  const GOTA = '<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 3C20 12 27 18 27 26A12 12 0 1 1 3 26C3 18 10 12 15 3Z" fill="#40264F" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><path d="M9 23C9 27 11 29 14 30" stroke="#FBFAFC" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';

  // una burbuja de w x h: contorno de tinta, borde lila por dentro y dos brillos
  function pompa(w, h, semilla) {
    const rx = w / 2 - 2, ry = h / 2 - 2;
    const elipse = (a, b, dx, dy, n) => Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n * Math.PI * 2;
      return [w / 2 + dx + a * Math.cos(t), h / 2 + dy + b * Math.sin(t)];
    });
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">` +
      `<path d="${EP.trazo.linea(elipse(rx, ry, 0, 0, 44), semilla, 1.6)}Z" fill="#D9C9EC" stroke="#0A070C" stroke-width="2.8" stroke-linejoin="round"/>` +
      `<path d="${EP.trazo.linea(elipse(rx - 6, ry - 6, -2, -3, 40), semilla + 3, 1.2)}Z" fill="#FBFAFC"/>` +
      `<path d="M${w * 0.18} ${h * 0.34}Q${w * 0.24} ${h * 0.17} ${w * 0.42} ${h * 0.14}" fill="none" stroke="#B79BE0" stroke-width="3.4" stroke-linecap="round"/>` +
      `<circle cx="${w * 0.79}" cy="${h * 0.74}" r="2.6" fill="#B79BE0"/></svg>`;
  }
  const chispas = (w, h) => {
    let d = '';
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      d += `M${w / 2 + c * w * 0.38} ${h / 2 + s * h * 0.38}L${w / 2 + c * w * 0.5} ${h / 2 + s * h * 0.5}`;
    }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="#0A070C" stroke-width="3" stroke-linecap="round"/></svg>`;
  };

  const aroDe = (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 6}" ry="${h / 2 - 6}" fill="none" stroke="#8E68CF" stroke-width="3.5" stroke-dasharray="22 9" stroke-linecap="round"/></svg>`;

  // reparte las burbujas en filas que quepan a lo ancho y a lo alto, al tresbolillo
  function reparto(orden, anchos, A, alto) {
    let mejor = null;
    const prueba = (lista) => {
      const n = lista.length;
      for (let mascara = 0; mascara < 1 << (n - 1); mascara++) {
        const filas = [[lista[0]]];
        for (let i = 1; i < n; i++) { if (mascara & (1 << (i - 1))) filas.push([]); filas[filas.length - 1].push(lista[i]); }
        if (filas.length > 3 || filas.some((f) => f.length > 3 || f.reduce((s, i) => s + anchos[i] + 10, -10) > A)) continue;
        const h = Math.min(122, Math.floor((alto - (filas.length - 1) * 12) / filas.length));
        const tam = filas.map((f) => f.length);
        // mejor burbujas altas; despues filas parejas y mas filas
        const nota = Math.min(h, 106) * 100 - (Math.max(...tam) - Math.min(...tam)) * 40 + filas.length * 10;
        if (!mejor || nota > mejor.nota) mejor = { filas, h, nota };
      }
    };
    prueba(orden);
    prueba(orden.slice().sort((a, b) => anchos[a] - anchos[b]));
    const zigzag = orden.slice().sort((a, b) => anchos[b] - anchos[a]);
    prueba(zigzag.map((_, i) => zigzag[i % 2 ? zigzag.length - 1 - (i >> 1) : i >> 1]));
    return mejor;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.medidas.ancho;
    const [bx, by] = ctx.boca;
    const alto = Math.min(ctx.alto, by - 30) - 8;
    let orden = ctx.orden, actual = paso, acabado = false;
    let burbujas = [];
    const mesa = el('div', { class: 'm-pescar-mesa' });
    ctx.zona.append(mesa);
    // burbujitas lejanas que suben despacio: solo dan hondura
    const fondo = el('div', { class: 'm-pescar-fondo', 'data-entra': true });
    for (let i = 0; i < 7; i++) {
      const d = 10 + (i * 7) % 17;
      const b = el('span', { style: { left: (i * 53 + 9) % (W - 40), top: (i * 97 + 40) % Math.max(60, alto - 30), width: d, height: d } });
      b.style.animationDuration = (9 + i % 4 * 2) + 's';
      b.style.animationDelay = (-i * 2.3) + 's';
      fondo.append(b);
    }
    mesa.before(fondo);

    function ponBurbujas(p, suben) {
      const palabras = ctx.azar.baraja(p.buenas.concat(p.malas));
      const regla = el('span', { class: 'm-pescar-regla' });
      ctx.zona.append(regla);
      const texto = palabras.map((t) => { regla.textContent = t; return Math.ceil(regla.offsetWidth); });
      regla.remove();
      const A = W - 8;
      // tres tallas: unas parecen mas cerca y otras mas lejos (el texto es siempre de 21 px)
      const lejos = ctx.azar.baraja(palabras.map((_, i) => [1.04, 0.96, 0.9][i % 3]));
      const ancho = (f) => texto.map((t, i) => Math.max(96, t + 24, Math.min(124, Math.round(Math.max(t + 30, 122) * f[i]))));
      let talla = lejos, anchos = ancho(talla);
      let r = reparto(palabras.map((_, i) => i), anchos, A, alto);
      if (!r) { talla = palabras.map(() => 0.84); anchos = ancho(talla); r = reparto(palabras.map((_, i) => i), anchos, A, alto); }
      if (!r) r = { filas: [[0, 1], [2, 3], [4, 5]], h: 72 };
      const h = Math.max(64, r.h), nf = r.filas.length;
      // el hueco que sobra se reparte; las vecinas quedan a distinta altura
      const sobra = Math.max(0, alto - nf * h - (nf - 1) * 12);
      const baile = Math.min(14, sobra / (2 * nf));
      const entre = 12 + 2 * baile + Math.min(14, Math.max(0, sobra - 2 * baile * nf) / nf);
      // el grupo se queda mas cerca del caldero que de la frase
      const y0 = baile + Math.max(0, (alto - nf * h - (nf - 1) * entre - 2 * baile) * 0.58);
      const nuevas = [];
      r.filas.forEach((fila, f) => {
        const ancho = fila.reduce((s, i) => s + anchos[i], 0);
        const libre = A - ancho;
        const sep = Math.max(10, Math.min(64, libre / (fila.length + (f % 2 ? 0 : 1))));
        let x = -12 + (A - ancho - sep * (fila.length - 1)) / 2;
        fila.forEach((i, k) => {
          const y = y0 + f * (h + entre) + ((k + f) % 2 ? baile : -baile) * (fila.length > 1 ? 1 : 0);
          const alta = Math.min(anchos[i], Math.round(h * (talla[i] < 0.92 ? 0.93 : talla[i] < 1 ? 0.97 : 1)));
          nuevas[i] = { t: palabras[i], w: anchos[i], x, y: Math.max(0, y) + (h - alta) / 2, h: alta, lejos: talla[i] < 0.92 };
          x += anchos[i] + sep;
        });
      });
      burbujas = nuevas.map((q, i) => {
        const casco = el('div', { class: 'm-pescar-casco', html: pompa(q.w, q.h, 17 + i * 5) });
        if (q.lejos) casco.classList.add('m-pescar-lejos');
        const letra = el('span', { class: 'm-pescar-palabra', text: q.t });
        const boton = el('button', { type: 'button', class: 'm-pescar-burbuja', 'aria-label': q.t, style: { width: q.w, height: q.h } }, casco, letra);
        const mece = el('div', { class: 'm-pescar-mece' }, boton);
        mece.style.animationDuration = (5 + (i * 7 % 6) * 0.55) + 's';
        mece.style.animationDelay = (-i * 1.3) + 's';
        const sitio = el('div', { class: 'm-pescar-sitio', style: { left: q.x, top: q.y, width: q.w, height: q.h } }, mece);
        if (suben) {
          anim.pose(sitio, { x: bx - q.x - q.w / 2, y: by - q.y - q.h / 2, esc: 0.15, op: 0 });
          anim.a(sitio, { x: 0, y: 0, esc: 1, op: 1 }, { ms: 850, curva: 'suave', espera: 80 + i * 90 });
        } else sitio.setAttribute('data-entra', '');
        mesa.append(sitio);
        const b = { t: q.t, w: q.w, h: q.h, sitio, mece, boton, casco, letra, cogida: false };
        EP.gestos.tocar(boton, () => elige(b), { sonido: null });
        return b;
      });
      if (suben) sonar('burbuja', 0.8);
    }

    const faltan = () => burbujas.filter((b) => !b.cogida && actual.buenas.includes(b.t));
    const anota = () => { ctx.memoria.pescar = { orden, cogidas: burbujas.filter((b) => b.cogida).map((b) => b.t) }; };

    function elige(b) {
      if (acabado || b.cogida) return;
      ctx.toca();
      if (!actual.buenas.includes(b.t)) {
        sonar('toque', 0.7);
        anim.fotogramas(b.boton, [{ escX: 1.16, escY: 0.86, x: -6, en: 0.18 }, { escX: 0.88, escY: 1.12, x: 6, en: 0.38 }, { escX: 1.08, escY: 0.93, x: -3, en: 0.58 }, { escX: 0.96, escY: 1.03, x: 1, en: 0.8 }, { escX: 1, escY: 1, x: 0, en: 1 }], { ms: 620 });
        ctx.fallo(undefined, { origen: b.boton });
        return;
      }
      b.cogida = true;
      anota();
      b.boton.style.pointerEvents = 'none';
      b.mece.style.animationPlayState = 'paused';
      const ultima = !faltan().length;
      if (ultima) acabado = true;
      const vive = actual;
      anim.a(b.boton, { esc: 1.18 }, { ms: 140, curva: 'entrada' }).then(() => {
        // estalla: el casco se abre y la palabra se hace tinta
        sonar('burbuja', 1.2);
        const salpica = el('div', { class: 'm-pescar-chispas', html: chispas(b.w, b.h) });
        const aro = el('div', { class: 'm-pescar-chispas', html: aroDe(b.w, b.h) });
        b.boton.append(aro, salpica);
        anim.pose(salpica, { esc: 0.8 });
        anim.a(salpica, { esc: 1.45, op: 0 }, { ms: 340, curva: 'entrada' }).then(() => salpica.remove());
        anim.a(aro, { esc: 1.6, op: 0 }, { ms: 420, curva: 'entrada' }).then(() => aro.remove());
        // gotitas de la pompa: saltan hacia fuera y caen
        for (let i = 0; i < 8; i++) {
          const ang = i / 8 * Math.PI * 2 + 0.3, d = 7 + (i % 3) * 3, c = Math.cos(ang), n = Math.sin(ang);
          const g = el('span', { class: 'm-pescar-gotita', style: { left: b.w / 2 + c * b.w * 0.4 - d / 2, top: b.h / 2 + n * b.h * 0.4 - d / 2, width: d, height: d } });
          b.boton.append(g);
          anim.fotogramas(g, [{ x: c * 20, y: n * 20 - 6, en: 0.4 }, { x: c * 30, y: n * 24 + 26, esc: 0.3, op: 0, en: 1 }], { ms: 480 });
        }
        anim.a(b.casco, { esc: 1.35, op: 0 }, { ms: 180, curva: 'entrada' });
        anim.a(b.letra, { esc: 0.2, op: 0 }, { ms: 220, curva: 'salida' });
        anim.espera(500).then(() => b.sitio.remove());
        const [x, y] = ctx.punto(b.boton);
        const gota = el('div', { class: 'm-pescar-gota', style: { left: x - 15, top: y - 20 }, html: GOTA });
        ctx.zona.append(gota);
        anim.pose(gota, { esc: 0.2 });
        anim.a(gota, { esc: 1.15 }, { ms: 200, curva: 'gelatina' })
          .then(() => anim.volar(gota, { x: bx - x + ctx.azar.entero(-30, 30), y: by - y - 6, esc: 0.9 }, { ms: 520, alto: Math.min(70, 30 + Math.abs(bx - x) / 3), curva: 'vaiven' }))
          .then(() => {
            sonar('gota');
            ctx.salpicar();
            anim.a(gota, { y: EP.anim.leer(gota).y + 12, escX: 1.6, escY: 0.25, op: 0 }, { ms: 160, curva: 'salida' }).then(() => gota.remove());
            if (ultima && vive === actual) termina();
          });
        if (!ultima) ctx.parcial({ origen: [x + ctx.zona.offsetLeft, y + ctx.zona.offsetTop] });
      });
    }

    // las que sobran suben y se van
    function termina() {
      const quedan = burbujas.filter((b) => !b.cogida);
      quedan.forEach((b, i) => {
        b.boton.style.pointerEvents = 'none';
        anim.fotogramas(b.sitio, [{ y: 10, en: 0.2 }, { y: -40, x: i % 2 ? 14 : -14, esc: 0.9, op: 0, en: 1, curva: 'salida' }], { ms: 600, espera: i * 80 });
      });
      anim.espera(380 + quedan.length * 80).then(() => ctx.acierto({ origen: [ctx.zona.offsetLeft + bx, ctx.zona.offsetTop + by] }));
    }

    ponBurbujas(paso, false);
    // tras un cambio de tamano, las pescadas ya no estan
    const guardado = ctx.memoria.pescar;
    if (guardado && guardado.orden === orden) {
      burbujas.forEach((b) => { if (guardado.cogidas.includes(b.t)) { b.cogida = true; b.sitio.remove(); } });
      if (!faltan().length) { acabado = true; anim.espera(500).then(termina); }
    }
    anota();

    return {
      jugadas: () => (acabado ? [] : faltan().map((b) => tocar(b.boton))),
      jugadaMala() {
        const b = burbujas.find((q) => !q.cogida && actual.malas.includes(q.t));
        return acabado || !b ? null : [tocar(b.boton)];
      },
      // siempre la primera burbuja que quede, sea o no de las buenas
      demo: () => tocar(burbujas.find((b) => !b.cogida).boton),
      siguiente(nuevo) {
        actual = nuevo;
        orden++;
        acabado = false;
        mesa.replaceChildren();
        ponBurbujas(nuevo, true);
        anota();
        return true;
      }
    };
  }

  EP.mecanica('pescar', {
    asignatura: 'castellano',
    fondo: () => 'caldero',
    validar(paso, util) {
      const malo = [];
      const b = paso.buenas || [], m = paso.malas || [];
      if (!b.length || !m.length) malo.push('hacen falta buenas y malas');
      if (b.length + m.length < 5 || b.length + m.length > 6) malo.push('cinco o seis burbujas');
      if (!util.distintos(b.concat(m))) malo.push('palabras repetidas');
      return malo;
    },
    montar
  });
})();
