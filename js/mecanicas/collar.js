// collar: un hilo con comba entre dos clavos. Cuentas de una serie, o conchas en orden.
// Al terminar el hilo se anuda, el collar sube, se mece y brilla cuenta a cuenta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const suena = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const caja = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, ...hijos);
  const svg = (w, h, html) => el('svg', { class: 'm-collar-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const camino = (p, s, cerrado, relleno, grosor = 3, extra = '') =>
    `<path d="${EP.trazo.linea(p, s, 2)}${cerrado ? 'Z' : ''}" fill="${relleno}" stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const rueda = (cx, cy, r, s, relleno, grosor, extra) =>
    camino(Array.from({ length: 28 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 14), cy + r * Math.sin(i * Math.PI / 14)]), s, true, relleno, grosor, extra);

  // los valores que le tocan a cada hueco
  function solucion(paso) {
    if (paso.modo === 'serie') {
      const d = paso.serie[1] - paso.serie[0];
      return paso.serie.map((_, i) => paso.serie[0] + i * d);
    }
    return paso.numeros.slice().sort((a, b) => (paso.sentido === 'menor' ? a - b : b - a));
  }
  const huecosDe = (paso) => (paso.modo === 'serie' ? paso.serie.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0) : paso.numeros.map((_, i) => i));
  const sueltasDe = (paso) => (paso.modo === 'serie' ? paso.fichas : paso.numeros);

  function cuenta(valor, tam, clase, concha, semilla) {
    const b = el('button', { type: 'button', class: 'm-collar-cuenta ' + clase + (tam >= 58 ? ' m-collar-grande' : ''), 'aria-label': String(valor) });
    if (concha) b.append(EP.ui.dibujo('concha', { tam: Math.round(tam * 1.08) }));
    else {
      b.append(svg(tam, tam, rueda(tam / 2, tam / 2, tam / 2 - 2, semilla, clase === 'm-collar-puesta' ? '#D9C9EC' : '#FBFAFC', 3.2) +
        (clase === 'm-collar-puesta' ? '' : rueda(tam / 2, tam / 2, tam / 2 - 6.5, semilla + 1, 'none', 2, 'style="stroke:#8E68CF"')) +
        `<path d="M${tam * 0.2} ${tam * 0.42}Q${tam * 0.24} ${tam * 0.24} ${tam * 0.42} ${tam * 0.18}" fill="none" stroke="${clase === 'm-collar-puesta' ? '#FBFAFC' : '#B79BE0'}" stroke-width="3" stroke-linecap="round"/>`));
    }
    b.append(el('span', { class: 'm-collar-num' + (concha ? ' m-collar-enconcha' : ''), text: valor }));
    return b;
  }

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto, Wb = ctx.medidas.ancho;
    let p = paso, orden = ctx.orden;
    let acabado = false, juzgando = false;
    const guardado = ctx.memoria.collar;
    let puestas = guardado && guardado.paso === orden ? Object.assign({}, guardado.puestas) : {};   // hueco -> suelta
    const anota = () => { ctx.memoria.collar = { paso: orden, puestas: Object.assign({}, puestas) }; };

    const comba = Math.round(Math.max(24, Math.min(136, H * 0.3 - 6)));
    const yClavo = Math.round(Math.max(48, (H - comba - 40) * 0.44));
    const enHilo = (x) => { const t = (x - 4) / (W - 8); return yClavo + comba * 4 * t * (1 - t); };
    let grupo, huecos, fichas = [], cuentas, nudos;

    // n sitios a distancias iguales a lo largo del hilo (no en horizontal): asi caben mas grandes
    function sitios(n, max) {
      const trozos = (desde, hasta) => {
        const p = [[desde, enHilo(desde), 0]];
        for (let k = 1; k <= 120; k++) { const x = desde + (hasta - desde) * k / 120, y = enHilo(x), a = p[k - 1]; p.push([x, y, a[2] + Math.hypot(x - a[0], y - a[1])]); }
        return p;
      };
      let tam = max, camino2 = null;
      for (; tam > 40; tam--) {
        camino2 = trozos(tam / 2 + 6, W - tam / 2 - 6);
        if (camino2[120][2] / (n - 1) >= tam + 3) break;
      }
      camino2 = trozos(tam / 2 + 6, W - tam / 2 - 6);
      const largo = camino2[120][2];
      return { tam, donde: Array.from({ length: n }, (_, i) => {
        const s = largo * i / (n - 1), q = camino2.find((c) => c[2] >= s - 0.01) || camino2[120];
        return { x: q[0], y: q[1] };
      }) };
    }

    function ponCollar(entrando) {
      const sol = solucion(p), n = sol.length, concha = p.modo === 'ordenar';
      const tope = Math.round(Math.max(concha ? 62 : 52, Math.min(concha ? 76 : 68, H * 0.2)));
      const { tam, donde } = sitios(n, tope);
      grupo = el('div', { class: 'm-collar-grupo' });
      const hilo = caja('m-collar-hilo', 0, 0, W, H);
      hilo.append(svg(W, H, camino(EP.trazo.quad([4, yClavo], [W / 2, yClavo + comba * 2], [W - 4, yClavo], 40), 7, false, 'none', 3.4)));
      grupo.append(hilo);
      const clavos = caja('m-collar-clavos', 0, 0, W, H);
      clavos.append(svg(W, H, rueda(5, yClavo, 7, 3, '#40264F', 2.6) + rueda(W - 5, yClavo, 7, 5, '#40264F', 2.6)));
      grupo.append(clavos);
      cuentas = [];
      huecos = {};
      donde.forEach((s, i) => {
        const marco = caja('m-collar-sitio', s.x - tam / 2, s.y - tam / 2, tam, tam);
        const mece = el('div', { class: 'm-collar-mece' });
        marco.append(mece);
        grupo.append(marco);
        const c = { i, marco, mece, valor: sol[i] };
        if (p.modo === 'serie' && p.serie[i] !== null) {
          mece.append(cuenta(p.serie[i], tam, 'm-collar-puesta', false, 11 + i));
        } else {
          c.hueco = el('div', { class: 'm-collar-hueco' }, svg(tam, tam, rueda(tam / 2, tam / 2, tam / 2 - 3, 40 + i, '#FBFAFC', 2.8, 'stroke-dasharray="6 6" style="stroke:#8F7C99"')));
          mece.append(c.hueco);
          huecos[i] = c;
        }
        cuentas.push(c);
      });
      // el nudo y el lazo que cierran el collar
      nudos = caja('m-collar-nudo', W / 2 - 32, yClavo + comba - 4, 64, 46);
      nudos.style.top = (Math.max(...donde.map((s) => s.y)) + tam / 2 - 6) + 'px';
      nudos.append(svg(64, 46, camino([[32, 10], [8, 0], [6, 20], [32, 12]], 61, false, '#B79BE0', 3) + camino([[32, 12], [58, 20], [56, 0], [32, 10]], 63, false, '#B79BE0', 3) +
        camino([[29, 13], [21, 30], [24, 43]], 65, false, 'none', 3) + camino([[35, 13], [45, 28], [41, 44]], 67, false, 'none', 3) + rueda(32, 11, 6, 69, '#40264F', 2.6)));
      anim.pose(nudos, { op: 0, esc: 0.3 });
      grupo.append(nudos);
      const entra = el('div', { class: 'm-collar-entra', 'data-entra': true }, grupo);
      ctx.zona.append(entra);
      grupo.epEntra = entra;
      if (entrando) {
        anim.pose(grupo, { y: -50, op: 0 });
        anim.a(grupo, { y: 0, op: 1 }, { ms: 600, curva: 'gelatina', espera: 260 }).then(() => mecer(6));
      }
      ponBandeja(entrando, tam);
    }

    function ponBandeja(entrando, tamHueco) {
      const vals = sueltasDe(p), concha = p.modo === 'ordenar';
      const tam = Math.min(concha ? 74 : 66, Math.floor((Wb - 8) / vals.length), Math.max(56, tamHueco));
      const hueco = Math.min(22, (Wb - vals.length * tam) / (vals.length + 1));
      let x = (Wb - vals.length * tam - (vals.length - 1) * hueco) / 2;
      fichas = vals.map((v, k) => {
        const casa = el('div', { class: 'm-collar-casa' });
        const sobre = caja('m-collar-sobre', x, (ctx.altoBandeja - tam) / 2 + 3, tam, tam, casa);
        x += tam + hueco;
        sobre.setAttribute('data-entra', '');
        const boton = cuenta(v, tam, 'm-collar-suelta', concha, 21 + k);
        casa.append(boton);
        ctx.bandeja.append(sobre);
        const f = { boton, casa, sobre, valor: v, k, puesta: false };
        f.gestos = EP.gestos.arrastrable(boton, {
          destinos: () => (f.puesta ? [] : Object.values(huecos).filter((c) => puestas[c.i] === undefined).map((c) => c.hueco)),
          alcance: 22,
          alCoger: () => { eleva(f, 1600); ctx.toca(); },
          al: (destino) => {
            const c = Object.values(huecos).find((q) => q.hueco === destino);
            if (!c || acabado || juzgando || puestas[c.i] !== undefined) return false;
            enhebra(f, c);
            return true;
          }
        });
        if (entrando) { anim.pose(sobre, { y: 40, op: 0 }); anim.a(sobre, { y: 0, op: 1 }, { ms: 450, espera: 420 + k * 60 }); }
        return f;
      });
    }

    function eleva(f, ms = 900) {
      f.sobre.epAlto = (f.sobre.epAlto || 0) + 1;
      f.sobre.style.zIndex = 40;
      anim.espera(ms).then(() => { if (!--f.sobre.epAlto) f.sobre.style.zIndex = ''; });
    }

    // el hilo se mece cuando cae algo: la onda corre de cuenta en cuenta
    function mecer(fuerza, desde = 0) {
      cuentas.forEach((c) => {
        const d = Math.abs(c.i - desde), k = fuerza / (1 + d * 0.5);
        anim.fotogramas(c.mece, [{ y: k, en: 0.2 }, { y: -k * 0.55, en: 0.45 }, { y: k * 0.25, en: 0.7 }, { y: 0, en: 1 }], { ms: 620, espera: d * 45 });
      });
    }

    function enhebra(f, c, ya) {
      puestas[c.i] = f.k;
      f.puesta = true;
      f.boton.classList.add('m-collar-enhilo');
      if (ya) { c.mece.append(f.boton); c.hueco.style.visibility = 'hidden'; return; }
      const bien = f.valor === c.valor;
      if (bien) anota(); else juzgando = true;
      eleva(f, 1600);
      grupo.epEntra.style.zIndex = 10;
      anim.mudar(f.boton, c.mece, { ms: 380 }).then(() => {
        if (puestas[c.i] !== f.k) return;
        mecer(bien ? 8 : 5, c.i);
        if (bien) {
          c.hueco.style.visibility = 'hidden';
          suena('soltar', { tono: 1.3 });
          anim.fotogramas(f.boton, [{ escX: 1.14, escY: 0.86, en: 0.3 }, { escX: 0.96, escY: 1.05, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 340 });
          if (huecosDe(p).every((i) => puestas[i] !== undefined && fichas[puestas[i]].valor === huecos[i].valor)) cierra(f);
          else ctx.parcial({ origen: f.boton });
          return;
        }
        // resbala por el hilo y se cae
        const hacia = c.i < cuentas.length / 2 ? 1 : -1;
        anim.fotogramas(f.boton, [{ x: hacia * 7, y: 3, giro: hacia * 20, en: 0.4 }, { x: hacia * 15, y: 30, giro: hacia * 70, en: 1, curva: 'salida' }], { ms: 420 }).then(() => {
          delete puestas[c.i];
          f.puesta = false;
          f.boton.classList.remove('m-collar-enhilo');
          anota();
          eleva(f, 900);
          anim.mudar(f.boton, f.casa, { ms: 560, alto: 34 });
          ctx.fallo(p.modo === 'serie' ? 'serie' : 'orden', { origen: c.hueco }).then(() => { juzgando = false; });
        });
      });
    }

    function cierra(ultima) {
      acabado = true;
      anim.a(nudos, { op: 1, esc: 1 }, { ms: 380, curva: 'gelatina', espera: 120 });
      suena('puntada');
      anim.espera(330).then(() => {
        const s = Math.max(10, Math.min(52, yClavo - 42));
        anim.fotogramas(grupo, [{ y: -s - 8, giro: 0, en: 0.3 }, { y: -s, giro: 4.5, en: 0.52 }, { y: -s, giro: -3.4, en: 0.72 }, { y: -s, giro: 1.6, en: 0.88 }, { y: -s, giro: 0, en: 1 }], { ms: 1100 });
        const paso1 = Math.min(110, 600 / cuentas.length);
        cuentas.forEach((c, i) => anim.espera(150 + i * paso1).then(() => {
          anim.fotogramas(c.mece, [{ esc: 1.22, en: 0.4 }, { esc: 1, en: 1 }], { ms: 320 });
          EP.ui.estrellas(c.mece, { n: 4, color: 'violeta' });
          suena('campanita', { tono: 0.9 + i * 0.09 });
        }));
      });
      anim.espera(1300).then(() => ctx.acierto({ origen: ultima.boton }));
    }

    ponCollar(false);
    Object.entries(puestas).forEach(([i, k]) => { delete puestas[i]; if (huecos[i] && fichas[k]) enhebra(fichas[k], huecos[i], true); });
    anota();

    const llevar = (f, c) => ({ tipo: 'arrastrar', de: f.boton, a: c.hueco });
    const vacios = () => huecosDe(p).filter((i) => puestas[i] === undefined).map((i) => huecos[i]);
    return {
      jugadas() {
        if (acabado) return [];
        const usadas = new Set();
        return vacios().map((c) => {
          const f = fichas.find((q) => !q.puesta && q.valor === c.valor && !usadas.has(q));
          if (!f) return null;
          usadas.add(f);
          return llevar(f, c);
        }).filter(Boolean);
      },
      jugadaMala() {
        if (acabado) return null;
        for (const c of vacios()) {
          const f = fichas.find((q) => !q.puesta && q.valor !== c.valor);
          if (f) return [llevar(f, c)];
        }
        return null;
      },
      // enseña el gesto con una cuenta que no va en ese hueco
      demo() {
        const c = vacios()[0];
        const f = c && (fichas.find((q) => !q.puesta && q.valor !== c.valor) || fichas.find((q) => !q.puesta));
        return f ? llevar(f, c) : null;
      },
      siguiente(nuevo) {
        if (nuevo.modo !== p.modo) return false;
        const viejo = grupo, viejas = fichas;
        viejo.epEntra.removeAttribute('data-entra');
        viejas.forEach((f) => {
          f.gestos.quitar();
          f.sobre.removeAttribute('data-entra');
          f.sobre.style.pointerEvents = 'none';
          if (!f.puesta) anim.a(f.sobre, { y: 40, op: 0 }, { ms: 240, curva: 'salida' }).then(() => f.sobre.remove());
          else f.sobre.remove();
          f.boton.style.pointerEvents = 'none';
        });
        viejo.epEntra.style.pointerEvents = 'none';
        anim.a(viejo, { y: -H, op: 0 }, { ms: 420, curva: 'salida' }).then(() => viejo.epEntra.remove());
        p = nuevo; orden++;
        puestas = {};
        anota();
        acabado = false; juzgando = false;
        ponCollar(true);
        return true;
      }
    };
  }

  EP.mecanica('collar', {
    asignatura: 'mates',
    fondo: () => 'papel',
    bandeja: () => 96,
    validar(paso) {
      const malo = [];
      if (paso.modo === 'serie') {
        const sol = solucion(paso);
        if (paso.serie[0] === null || paso.serie[1] === null) return ['los dos primeros numeros de la serie deben verse'];
        if (paso.serie.some((v, i) => v !== null && v !== sol[i])) malo.push('la serie no sube siempre lo mismo');
        if (sol[1] === sol[0]) malo.push('serie sin paso');
        for (const i of huecosDe(paso)) if (paso.fichas.filter((v) => v === sol[i]).length !== 1) malo.push('falta o se repite la ficha ' + sol[i]);
        if (sol.length > 6 || paso.fichas.length > 5) malo.push('demasiadas cuentas');
      } else if (paso.modo === 'ordenar') {
        if (new Set(paso.numeros).size !== paso.numeros.length) malo.push('numeros repetidos');
        if (paso.numeros.length < 2 || paso.numeros.length > 6) malo.push('de 2 a 6 conchas');
        if (paso.sentido !== 'menor' && paso.sentido !== 'mayor') malo.push('sentido no valido');
      } else malo.push('modo desconocido');
      return malo;
    },
    montar
  });
})();
