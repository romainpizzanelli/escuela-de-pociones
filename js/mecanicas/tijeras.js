// tijeras: la palabra en una tira de papel y unas tijeras grandes que la cortan en silabas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const sonar = (n, tono) => { if (EP.sonido) EP.sonido.toca(n, tono ? { tono } : undefined); };
  const cortesDe = (silabas) => silabas.slice(0, -1).reduce((r, s) => r.concat((r.length ? r[r.length - 1] : 0) + s.length), []);
  const SEPARA = 10, MARGEN = 13;

  // media tijera: la hoja baja desde el eje (32, 62) y el ojo sube por el otro lado
  const media = (lado) => {
    const s = lado < 0 ? '' : ' transform="translate(64 0) scale(-1 1)"';
    return `<svg width="64" height="116" viewBox="0 0 64 116" aria-hidden="true"><g${s} stroke="#0A070C" stroke-linejoin="round" stroke-linecap="round">` +
      '<path d="M27 60L31 113C31.6 115 34 114 34.4 112L40 62Z" fill="#D9C9EC" stroke-width="2.8"/><path d="M34.6 68L32.8 100" stroke="#FBFAFC" stroke-width="2"/>' +
      '<path d="M36 64L22 38" fill="none" stroke-width="10"/><path d="M36 64L22 38" fill="none" stroke="#8E68CF" stroke-width="5"/>' +
      '<path d="M18 4C7 3 1 13 4 23S16 41 25 38S33 25 31 16S26 5 18 4Z" fill="#8E68CF" stroke-width="3"/><path d="M17.5 13C12 13 11 18 13 23S19 30 22.5 28S24 22 23 18S21 13 17.5 13Z" fill="#FBFAFC" stroke-width="2.6"/></g></svg>';
  };
  const clavo = '<svg width="64" height="116" viewBox="0 0 64 116" aria-hidden="true"><circle cx="32" cy="62" r="5.5" fill="#40264F" stroke="#0A070C" stroke-width="2.6"/><circle cx="30.6" cy="60.6" r="1.4" fill="#FBFAFC"/></svg>';

  // un trozo de tira; los lados cortados quedan en sierra
  function papel(w, h, izq, der, semilla) {
    const q = EP.trazo.seg;
    const sierra = (x, de, a, fuera) => Array.from({ length: 9 }, (_, i) => [x + (i % 2 ? fuera : 0), de + (a - de) * i / 8]);
    let p = q([1, 3], [w - 1, 2], Math.ceil(w / 6));
    p = p.concat(der ? sierra(w - 1, 2, h - 3, -3.4) : q([w - 1, 2], [w - 2, h - 3], 10));
    p = p.concat(q([w - 1, h - 3], [1, h - 2], Math.ceil(w / 6)));
    p = p.concat(izq ? sierra(1, h - 2, 3, 3.4) : q([1, h - 2], [2, 3], 10));
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${EP.trazo.linea(p, semilla, 1.5)}Z" fill="#EFE7F7" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="${EP.trazo.linea(q([7, h - 10], [w - 7, h - 10], Math.ceil(w / 7)), semilla + 2, 1)}" fill="none" stroke="#B79BE0" stroke-width="1.8" stroke-dasharray="6 5" stroke-linecap="round"/></svg>`;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.medidas.ancho, H = ctx.alto;
    const letras = Array.from(paso.palabra), n = letras.length;
    const buenos = cortesDe(paso.silabas), esc = paso.escondida;

    // ---- talla: las letras tan grandes como deje la pantalla (56 como mucho)
    const regla = el('span', { class: 'm-tijeras-regla' });
    ctx.zona.append(regla);
    const a100 = letras.map((c) => { regla.textContent = c; return regla.getBoundingClientRect().width; });
    regla.remove();
    const hueco = (s) => Math.max(8, Math.min(14, s * 0.22));
    const largo = (s) => a100.reduce((t, w) => t + w * s / 100, 0) + (n - 1) * hueco(s) + 2 * MARGEN + SEPARA * buenos.length;
    let tam = 56;
    while (tam > 28 && largo(tam) > W - 4) tam -= 0.5;
    const g = hueco(tam), anchos = a100.map((w) => w * tam / 100);
    const xs = [];
    anchos.reduce((x, w, i) => { xs[i] = x; return x + w + g; }, MARGEN);
    const anchoTira = xs[n - 1] + anchos[n - 1] + MARGEN;
    // tira alta y tijeras grandes si la pantalla da para ello; el conjunto, centrado
    const altoTira = Math.round(Math.max(tam * 1.25 + 30, Math.min(126, H * 0.27)));
    const k = Math.max(1, Math.min(1.45, H / 310, (H - altoTira - 106) / 118));   // talla de las tijeras
    const altoDibujo = Math.max(64, Math.min(150, H - 118 * k - altoTira - 24));
    const gapX = (i) => xs[i] - g / 2;                       // hueco i: entre la letra i-1 y la i
    const x0 = (W - anchoTira) / 2 - 16;                     // en la zona (que tiene 16 de margen)
    const yTira = Math.round(118 * k + Math.max(0, H - 118 * k - altoTira - 16 - altoDibujo) / 2);
    const reposoX = Math.max(-12, x0 - 8), reposoY = Math.round(yTira - 118 * k);

    // ---- estado
    const guardado = ctx.memoria.tijeras;
    const vale = guardado && guardado.orden === ctx.orden;
    const cortes = vale ? guardado.cortes.slice() : [];
    let fase = vale ? guardado.fase : 'cortar';
    let posicion = 0, ocupado = false, acabado = false;   // posicion: hueco sobre el que estan las tijeras (0: ninguno)
    const anota = () => { ctx.memoria.tijeras = { orden: ctx.orden, cortes: cortes.slice(), fase }; };
    anota();

    const tira = el('div', { class: 'm-tijeras-tira', 'data-entra': true, style: { left: x0, top: yTira, width: anchoTira, height: altoTira } });
    ctx.zona.append(tira);
    const glifos = letras.map((c) => el('span', { class: 'm-tijeras-letra', text: c, style: { fontSize: tam, lineHeight: (altoTira - 8) + 'px' } }));
    let trozos = [];

    const limites = () => [0, ...cortes.slice().sort((a, b) => a - b), n];
    const corrido = (k, total) => (k - total / 2) * SEPARA;
    // un trozo por cada tramo entre cortes; nacen donde estaba la tira y se separan
    function pintaTrozos(nuevoCorte) {
      const antes = trozos;
      const lim = limites();
      trozos = lim.slice(0, -1).map((a, k) => {
        const b = lim[k + 1];
        const izq = a === 0 ? 0 : gapX(a), der = b === n ? anchoTira : gapX(b);
        const w = der - izq;
        const hoja = el('div', { class: 'm-tijeras-hoja', html: papel(w, altoTira, a > 0, b < n, 11 + a) });
        const trozo = el('div', { class: 'm-tijeras-trozo', style: { left: izq, width: w, height: altoTira } }, hoja);
        for (let i = a; i < b; i++) {
          glifos[i].style.left = (xs[i] - izq) + 'px';
          glifos[i].style.width = anchos[i] + 'px';
          hoja.append(glifos[i]);
        }
        tira.append(trozo);
        const meta = { x: corrido(k, lim.length - 2), giro: lim.length > 2 ? (k % 2 ? 2.2 : -2.2) : 0 };
        const viejo = antes.find((t) => t.a <= a && t.b >= b);
        if (nuevoCorte && viejo) {
          anim.pose(trozo, { x: EP.anim.leer(viejo.el).x, giro: EP.anim.leer(viejo.el).giro });
          anim.a(trozo, meta, { ms: 560, curva: 'gelatina' });
          if (a === nuevoCorte || b === nuevoCorte) anim.fotogramas(hoja, [{ y: 8, en: 0.3 }, { y: -3, en: 0.65 }, { y: 0, en: 1 }], { ms: 420 });
        } else anim.pose(trozo, meta);
        return { a, b, el: trozo, hoja, silaba: paso.palabra.slice(a, b) };
      });
      antes.forEach((t) => t.el.remove());
    }
    pintaTrozos(0);

    // ---- tijeras
    const hojas = [-1, 1].map((l) => el('div', { class: 'm-tijeras-media', html: media(l) }));
    const talla = el('div', { class: 'm-tijeras-talla', style: { transform: `scale(${k})` } }, hojas, el('div', { class: 'm-tijeras-media', html: clavo }));
    const tij = el('div', { class: 'm-tijeras-tijeras', style: { width: 64 * k, height: 116 * k, transformOrigin: `${32 * k}px ${62 * k}px` } }, talla);
    const sobre = el('div', { class: 'm-tijeras-sobre', 'data-entra': true }, tij);
    ctx.zona.append(sobre);
    const abre = (grados, ms, curva = 'gelatina') => hojas.forEach((h, i) => anim.a(h, { giro: (i ? 1 : -1) * grados }, { ms, curva }));
    anim.pose(tij, { x: reposoX, y: reposoY });
    abre(13, 0);

    // toques y arrastres sobre la tira y las tijeras
    const campo = el('div', { class: 'm-tijeras-campo', style: { left: -16, top: reposoY - 6, width: W, height: yTira + altoTira + 30 - reposoY + 6 } });
    ctx.zona.append(campo);

    const separaLetras = (i) => {
      glifos.forEach((s, k) => {
        const x = i && k === i - 1 ? -2 : i && k === i ? 2 : 0;
        if (EP.anim.leer(s).x !== x) anim.a(s, { x }, { ms: 220, curva: 'gelatina' });
      });
    };
    // de una posicion de la zona, el hueco sin cortar mas cercano
    function cercano(x) {
      const k = posicionEnTira(x);
      let mejor = 0, d = Infinity;
      for (let i = 1; i < n; i++) if (!cortes.includes(i) && Math.abs(gapX(i) - k) < d) { d = Math.abs(gapX(i) - k); mejor = i; }
      return mejor;
    }
    // deshace la separacion de los trozos para saber sobre que punto de la tira se toca
    function posicionEnTira(x) {
      const lim = limites(), local = x - x0;
      for (let k = 0; k < lim.length - 1; k++) {
        const d = corrido(k, lim.length - 2), b = lim[k + 1];
        if (b === n || local < gapX(b) + d + SEPARA / 2) return local - d;
      }
      return local;
    }
    const xTijera = (i) => x0 + gapX(i) + corrido(trozos.findIndex((t) => i > t.a && i < t.b), trozos.length - 1) - 32 * k;
    function ve(i, ms = 420) {
      if (!i) return;
      if (i !== posicion) sonar('toque', 1.4);
      posicion = i;
      separaLetras(i);
      anim.a(tij, { x: xTijera(i), y: reposoY, giro: 0 }, { ms, curva: 'gelatina' });
    }

    let gesto = null;
    const enZona = (p) => [p[0] - 16, p[1] + reposoY - 6];
    EP.gestos.trazo(campo, {
      alEmpezar(p) {
        if (ocupado || fase !== 'cortar') { gesto = null; return; }
        const [x, y] = enZona(p), t = EP.anim.leer(tij);
        const enTijeras = x > t.x - 4 && x < t.x + 64 * k + 4 && y > t.y - 6 && y < t.y + 112 * k;
        gesto = { x0: x, y0: y, enTijeras, movido: false, cortado: false };
        if (enTijeras) anim.a(tij, { esc: 1.07 }, { ms: 160, curva: 'entrada' });
      },
      alMover(p) {
        if (!gesto || gesto.cortado) return;
        const [x, y] = enZona(p);
        if (!gesto.movido && Math.hypot(x - gesto.x0, y - gesto.y0) < 8) return;
        gesto.movido = true;
        if (!gesto.enTijeras) return;
        ctx.toca();
        const i = cercano(x), baja = Math.max(0, y - gesto.y0);
        if (i !== posicion) { sonar('toque', 1.4); posicion = i; separaLetras(i); }
        // imantadas al hueco, pero sin dejar de obedecer al dedo
        const destino = xTijera(i);
        const dedo = Math.max(x0 - 32 * k, Math.min(x0 + anchoTira - 32 * k, x - 32 * k));
        anim.pose(tij, { x: destino + (dedo - destino) * 0.18, y: reposoY + Math.min(44, baja), esc: 1.07, giro: 0 });
        if (baja > 38) { gesto.cortado = true; corta(); }
      },
      alTerminar() {
        const h = gesto;
        gesto = null;
        if (!h || h.cortado || ocupado) return;
        anim.a(tij, { esc: 1 }, { ms: 300, curva: 'gelatina' });
        ctx.toca();
        if (h.enTijeras) {
          if (!h.movido) { if (posicion) corta(); else anim.fotogramas(tij, [{ giro: -9, en: 0.25 }, { giro: 8, en: 0.55 }, { giro: 0, en: 1 }], { ms: 340 }); }
          else ve(posicion, 260);
        } else if (!h.movido) ve(cercano(h.x0));
      }
    });

    function corta() {
      if (ocupado || !posicion) return;
      ocupado = true;
      const i = posicion;
      // bajan hasta el hueco, se cierran y cortan
      anim.a(tij, { x: xTijera(i), y: yTira + altoTira + 10 - 114 * k, esc: 1, giro: 0 }, { ms: 190, curva: 'salida' }).then(() => {
        abre(0, 110, 'salida');
        return anim.espera(120);
      }).then(() => {
        if (buenos.includes(i)) {
          sonar('tijera');
          cortes.push(i);
          anota();
          separaLetras(0);
          pintaTrozos(i);
          EP.ui.estrellas(glifos[i], { n: 5, color: 'violeta' });
          posicion = 0;
          anim.a(tij, { y: reposoY, x: xSuelta(i) }, { ms: 420, curva: 'suave', espera: 120 }).then(() => { ocupado = false; });
          abre(13, 400);
          if (cortes.length === buenos.length) palmas(); else ctx.parcial({ origen: glifos[i] });
          return;
        }
        // las hojas cierran en el aire y rebotan: las letras no se separan
        sonar('toque', 0.7);
        abre(16, 500);
        anim.fotogramas(tij, [{ y: reposoY - 14, giro: -9, en: 0.35 }, { y: reposoY + 6, giro: 6, en: 0.65 }, { y: reposoY, giro: 0, en: 1 }], { ms: 520 }).then(() => {
          separaLetras(0);
          posicion = 0;
          ctx.fallo('corte', { origen: tij }).then(() => { ocupado = false; });
        });
      });
    }
    // donde esperan despues de cortar: a un lado, entre dos huecos
    const xSuelta = (i) => Math.max(-12, Math.min(W - 16 - 64 * k, x0 + gapX(i) - 32 * k + (i > n / 2 ? -26 : 26) * k));

    // ---- las silabas saltan como palmadas y sale el dibujo
    function dibujoDe(nombre, tam2, x, y) {
      const d = el('div', { class: 'm-tijeras-dibujo', style: { left: x - tam2 / 2, top: y, width: tam2, height: tam2 } }, EP.ui.dibujo(nombre, { tam: tam2 }));
      ctx.zona.append(el('div', { class: 'm-tijeras-sobre', 'data-entra': true }, d));
      return d;
    }
    const tamDibujo = Math.round(Math.min(altoDibujo, H - yTira - altoTira - 14));
    const ponDibujo = () => dibujoDe(paso.dibujo, tamDibujo, W / 2 - 16, yTira + altoTira + 12);

    function palmas() {
      acabado = true;
      fase = esc ? 'esconder' : 'fin';
      anota();
      const cada = 190;
      trozos.forEach((t, k) => {
        anim.fotogramas(t.hoja, [{ escY: 0.86, escX: 1.08, en: 0.18 }, { y: -26, escY: 1.08, escX: 0.95, en: 0.5 }, { y: 0, escY: 0.88, escX: 1.07, en: 0.82 }, { y: 0, escY: 1, escX: 1, en: 1 }], { ms: 330, espera: 330 + k * cada });
        anim.espera(330 + k * cada + 140).then(() => sonar('burbuja', 1 + k * 0.17));
      });
      anim.espera(330 + trozos.length * cada).then(() => {
        const d = ponDibujo();
        anim.pose(d, { esc: 0.2, y: -30, op: 0 });
        anim.a(d, { esc: 1, y: 0, op: 1 }, { ms: 420, curva: 'gelatina' });
        sonar('brillo');
        anim.espera(esc ? 480 : 300).then(() => (esc ? esconder() : ctx.acierto({ origen: d })));
      });
    }

    // ---- la silaba de mas: al quitarla aparece un animal
    let botones = [];
    function esconder() {
      anim.a(tij, { x: reposoX - 90, y: reposoY - 60, giro: -40, op: 0 }, { ms: 300, curva: 'salida' }).then(() => sobre.remove());
      campo.remove();
      ctx.siguienteOrden({ origen: tira, enunciado: esc.enunciado, pistas: esc.pistas }).then(tocables);
    }
    function tocables() {
      ocupado = false;
      botones = trozos.map((t, k) => {
        const b = el('button', { type: 'button', class: 'm-tijeras-boton', 'aria-label': t.silaba, style: { left: Math.min(0, (t.el.offsetWidth - 46) / 2), width: Math.max(46, t.el.offsetWidth), height: altoTira } });
        t.el.append(b);
        EP.gestos.tocar(b, () => quita(k), { apretar: false });
        anim.fotogramas(t.hoja, [{ y: -7, en: 0.4 }, { y: 0, en: 1 }], { ms: 420, espera: k * 80 });
        return b;
      });
    }
    function quita(k) {
      if (ocupado || fase !== 'esconder') return;
      ocupado = true;
      ctx.toca();
      const t = trozos[k], base = EP.anim.leer(t.el);
      if (k !== esc.quitar) {
        anim.volar(t.el, { x: base.x, y: -70, giro: k % 2 ? 14 : -14 }, { ms: 380, alto: 10, curva: 'entrada' })
          .then(() => anim.volar(t.el, { x: base.x, y: 0, giro: base.giro }, { ms: 460, alto: -12, curva: 'pluma' }))
          .then(() => ctx.fallo('escondida', { origen: botones[k] }))
          .then(() => { ocupado = false; });
        return;
      }
      fase = 'fin';
      anota();
      botones.forEach((b) => b.remove());
      sonar('viento');
      anim.volar(t.el, { x: (k ? 1 : -1) * W * 0.55, y: -90, giro: (k ? 1 : -1) * 50, op: 0 }, { ms: 520, alto: 70, curva: 'salida' });
      // las otras se juntan
      const quedan = trozos.filter((_, i) => i !== k);
      const ancho = quedan.reduce((s, q) => s + q.el.offsetWidth, 0);
      let x = (anchoTira - ancho) / 2;
      quedan.forEach((q) => {
        anim.a(q.el, { x: x - parseFloat(q.el.style.left), giro: 0 }, { ms: 560, curva: 'gelatina', espera: 220 });
        x += q.el.offsetWidth;
      });
      // el animal asoma por detras del papel
      const tam2 = Math.min(150, yTira - 4);
      const d = dibujoDe(esc.dibujo, tam2, W / 2 - 16, yTira - tam2 + 4);
      anim.pose(d, { y: tam2, esc: 0.7, op: 0 });
      anim.fotogramas(d, [{ op: 1, en: 0.2 }, { y: -14, esc: 1.08, en: 0.7 }, { y: 0, esc: 1, en: 1 }], { ms: 700, espera: 420 });
      anim.espera(1250).then(() => ctx.acierto({ origen: d }));
    }

    // vuelta tras un cambio de tamano
    if (fase !== 'cortar') {
      acabado = true;
      ponDibujo();
      sobre.remove();
      campo.remove();
      if (fase === 'esconder') anim.espera(0).then(tocables);
      else anim.espera(600).then(() => ctx.acierto({ origen: tira }));
    }

    const enJuego = (x, y) => { const [ox, oy] = ctx.punto([0, 0]); return [x - ox, y - oy]; };
    const enHueco = (i) => enJuego(xTijera(i) + 32 * k, yTira + altoTira / 2);
    const enTijeras = () => { const t = EP.anim.leer(tij); return enJuego(t.x + 32 * k, t.y + 22 * k); };
    // hasta el hueco i y hacia abajo, de un tiron
    const tiron = (i) => { const a = enJuego(xTijera(i) + 32 * k, reposoY + 22 * k); return { tipo: 'trazo', puntos: [enTijeras(), a, [a[0], a[1] + 56]] }; };
    const hacia = (i) => {
      if (EP.gestos.bloqueado) return [tiron(i)];          // "Ensename": el corte entero de una vez
      const toque = { tipo: 'tocar', en: enTijeras() };
      if (posicion === i) return [toque];
      return [{ tipo: 'tocar', en: enHueco(i) }, { tipo: 'tocar', en: enJuego(xTijera(i) + 32 * k, reposoY + 22 * k) }];
    };
    return {
      jugadas() {
        if (fase === 'fin' || (fase === 'cortar' && acabado)) return [];
        if (fase === 'esconder') return botones.length ? [{ tipo: 'tocar', en: botones[esc.quitar] }] : [];
        return buenos.filter((i) => !cortes.includes(i)).flatMap((i, k) => (k ? [tiron(i)] : hacia(i)));
      },
      jugadaMala() {
        if (fase === 'esconder') return botones.length ? [{ tipo: 'tocar', en: botones[esc.quitar ? 0 : 1] }] : null;
        if (acabado || fase !== 'cortar') return null;
        const i = letras.map((_, k) => k).find((k) => k && !buenos.includes(k));
        return i === undefined ? null : hacia(i);
      },
      // recorre hasta el primer hueco, que nunca es un corte, sin tirar hacia abajo
      demo: () => ({ tipo: 'trazo', puntos: [enTijeras(), enJuego(xTijera(1) + 32 * k, reposoY + 22 * k)] })
    };
  }

  EP.mecanica('tijeras', {
    asignatura: 'castellano',
    fondo: () => 'papel',
    enunciados: (paso) => (paso.escondida ? [paso.escondida.enunciado] : []),
    validar(paso, util) {
      const malo = [];
      if (!Array.isArray(paso.silabas) || paso.silabas.length < 2 || paso.silabas.join('') !== paso.palabra) return ['las silabas no forman la palabra'];
      if (!util.dibujo(paso.dibujo)) malo.push('falta el dibujo ' + paso.dibujo);
      const e = paso.escondida;
      if (e) {
        if (paso.silabas.filter((_, i) => i !== e.quitar).join('') !== e.queda) malo.push('al quitar la silaba no queda ' + e.queda);
        paso.silabas.forEach((_, i) => { if (i !== e.quitar && paso.silabas.filter((x, k) => k !== i).join('') === e.queda) malo.push('hay dos silabas que se pueden quitar'); });
        if (!util.dibujo(e.dibujo)) malo.push('falta el dibujo ' + e.dibujo);
      }
      return malo;
    },
    montar
  });
})();
