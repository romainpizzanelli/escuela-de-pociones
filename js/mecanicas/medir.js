// medir: una regla de 0 a 20. Se tira del hilo (o se llevan las tijeras por la cuerda) y se corta.
// Todo encaja en centimetros enteros; ningun numero dice cuanto mide ahora.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const suena = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
  const caja = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, ...hijos);
  const svg = (w, h, html) => el('svg', { class: 'm-medir-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const trozo = (p, s, A = 1.6) => EP.trazo.linea(p, s, A);
  const raya = (p, s, grosor, color = '#0A070C', extra = '') =>
    `<path d="${trozo(p, s)}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const forma = (v, s, relleno, grosor = 3) =>
    `<path d="${trozo(v.flatMap((a, i) => EP.trazo.seg(a, v[(i + 1) % v.length], 8)), s, 2)}Z" fill="${relleno}" stroke="#0A070C" stroke-width="${grosor}" stroke-linejoin="round"/>`;

  // lo que ocupa Hilaria dentro de su cuadro (medido en el dibujo): de lado a lado y hasta las patas
  const HILARIA = { x0: 0.07, ancho: 0.86, arriba: 0.18, abajo: 0.8 };

  function montar(ctx, paso) {
    const anim = ctx.anim, W = ctx.ancho, H = ctx.alto;
    const cuerda = paso.inicio !== undefined;
    const x0 = 28, u = (W - 56) / 20;
    const X = (cm) => x0 + cm * u;
    const k = Math.max(1, Math.min(1.4, H / 320));       // en pantallas altas todo es mayor
    const altoR = Math.round((cuerda ? 52 : 60) * k), gordo = Math.round(13 * k);
    const debajo = altoR + 16 * k + 30 + 56 * k + 4;
    const yR = Math.round(cuerda ? Math.max(104 * k, Math.min(H - altoR - 8, H * 0.52)) : Math.max(116, Math.min(H - debajo, H * 0.42)));
    const yT = cuerda ? yR - Math.round(gordo / 2) - 5 : yR + altoR + Math.round(16 * k);   // donde va la cuerda (encima) o el hilo (debajo)
    const yTij = Math.round(cuerda ? yT - gordo / 2 - 28 * k : yT + 30 + 28 * k);          // el centro de las tijeras

    let p = paso, orden = ctx.orden;
    let acabado = false, juzgando = false;
    const guardado = ctx.memoria.medir;
    const inicial = () => (cuerda ? p.inicio : 1);
    let largo = guardado && guardado.paso === orden ? guardado.largo : inicial();
    const anota = () => { ctx.memoria.medir = { paso: orden, largo }; };
    anota();

    const pista = el('div', { class: 'm-medir-pista', style: { width: W, height: H } });

    // ---- la regla
    const regla = caja('m-medir-regla', 0, yR, W, altoR);
    let s = forma([[x0 - 17, 2], [X(20) + 17, 1], [X(20) + 18, altoR - 2], [x0 - 18, altoR - 1]], 3, '#D9C9EC', 3.2) +
      raya([[x0 - 6, altoR * 0.66], [X(4), altoR * 0.7], [X(8), altoR * 0.65]], 5, 1.6, '#B79BE0') + raya([[X(12), altoR * 0.36], [X(19), altoR * 0.32]], 6, 1.6, '#B79BE0');
    for (let i = 0; i <= 20; i++) {
      const l = Math.round((i % 5 === 0 ? 14 : 8) * k), g = i % 5 === 0 ? 2.8 : 1.8;
      s += `<path d="M${X(i).toFixed(1)} 3v${l}" stroke="#0A070C" stroke-width="${g}" stroke-linecap="round"/>`;
      if (!cuerda) s += `<path d="M${X(i).toFixed(1)} ${altoR - 3}v-${l}" stroke="#0A070C" stroke-width="${g}" stroke-linecap="round"/>`;
    }
    regla.append(svg(W, altoR, s));
    for (let i = 0; i <= 20; i += 5) regla.append(el('span', { class: 'm-medir-num', text: i, style: { left: X(i) - 14, top: cuerda ? Math.round(20 * k) : altoR / 2 - 11, fontSize: Math.round(Math.min(22, 18 * k)) } }));
    pista.append(regla);
    const entra = el('div', { class: 'm-medir-entra', 'data-entra': true }, pista);
    ctx.zona.append(entra);

    // ---- lo que se corta: se hace nuevo en cada paso
    let capa, hilo, carrete, punta, tijeras, hojas, guia, izq, der, hilaria, elegida = false;

    function dibujaTijeras() {
      const caj = el('button', { type: 'button', class: 'm-medir-tijeras', 'aria-label': 'tijeras' });
      const hoja = (lado) => {
        // una mitad: ojo arriba a un lado, filo hacia abajo al otro
        const d = el('div', { class: 'm-medir-hoja' });
        const ox = 28 - lado * 13;
        d.append(svg(56, 56, forma([[28 - lado * 8, 21], [28 - lado * 2, 25], [28 + lado * 6, 52], [28 + lado * 1, 40], [28 - lado * 7, 28]], 9 + lado, '#B79BE0', 2.6) +
          `<circle cx="${ox}" cy="13" r="8" fill="#FBFAFC" stroke="#0A070C" stroke-width="7"/><circle cx="${ox}" cy="13" r="8" fill="none" stroke="#8E68CF" stroke-width="2.6"/>`));
        caj.append(d);
        return d;
      };
      caj.style.scale = k.toFixed(2);
      hojas = [hoja(1), hoja(-1)];
      caj.append(el('span', { class: 'm-medir-clavo' }));
      // en el hilo, las puntas miran hacia arriba
      if (!cuerda) caj.classList.add('m-medir-boca');
      return caj;
    }

    function ponPiezas(entrando) {
      capa = el('div', { class: 'm-medir-capa' });
      elegida = false;
      guia = caja('m-medir-guia', -2, cuerda ? yT - gordo : yR + altoR - 2, 4, cuerda ? gordo * 2 : Math.round(20 * k));
      tijeras = caja('m-medir-mueve', -28, yTij - 28, 56, 56, dibujaTijeras());
      if (cuerda) {
        // la cuerda, en dos mitades recortadas que juntas se ven enteras
        const lc = p.inicio * u;
        const dibujo = () => {
          let c = forma([[2, 5], [lc, 4], [lc, 4 + gordo], [2, 5 + gordo]], 13, '#B79BE0', 3);
          for (let x = 8; x < lc - 4; x += 8) c += `<path d="M${x} 6q4 ${gordo * 0.4} -1 ${gordo - 2}" fill="none" stroke="#40264F" stroke-width="2.2" stroke-linecap="round"/>`;
          return svg(lc + 4, gordo + 9, c);
        };
        const alto = gordo + 17, arriba = yT - Math.round(gordo / 2) - 5;
        izq = caja('m-medir-parte', x0 - 4, arriba, 0, alto, caja('m-medir-dentro', 4, 0, lc + 4, gordo + 9, dibujo()));
        der = caja('m-medir-parte', x0, arriba, 0, alto, caja('m-medir-dentro', 0, 0, lc + 4, gordo + 9, dibujo()));
        capa.append(izq, der, guia, tijeras);
      } else {
        hilo = caja('m-medir-hilo', x0, yT - 4, 20 * u, 18);
        const curva = EP.trazo.quad([0, 4], [10 * u, 20], [20 * u, 4], 40);
        hilo.append(svg(20 * u, 18, raya(curva, 21, 5.6 * k) + raya(curva, 21, 1.8 * k, '#D9C9EC')));
        carrete = caja('m-medir-carrete', x0 - 17, yT - 13, 34, 34,
          svg(34, 34, forma(Array.from({ length: 12 }, (_, i) => [17 + 14 * Math.cos(i * Math.PI / 6), 17 + 14 * Math.sin(i * Math.PI / 6)]), 23, '#8E68CF', 3) +
            `<circle cx="17" cy="17" r="5" fill="#FBFAFC" stroke="#0A070C" stroke-width="2.4"/>` + raya([[17, 3], [17, 10]], 25, 2.6) + raya([[17, 24], [17, 31]], 26, 2.6) + raya([[3, 17], [10, 17]], 27, 2.6)));
        const aguja = el('button', { type: 'button', class: 'm-medir-aguja', 'aria-label': 'aguja' },
          svg(56, 56, forma([[21, 36], [20, 17], [28, 0], [36, 17], [35, 36], [28, 45]], 29, '#8E68CF', 3.4) + `<ellipse cx="28" cy="29" rx="3.4" ry="8" fill="#FBFAFC" stroke="#0A070C" stroke-width="2.4"/>` + raya([[25, 17], [28, 8]], 30, 2.4, '#FBFAFC')));
        aguja.style.scale = k.toFixed(2);
        carrete.style.scale = k.toFixed(2);
        punta = caja('m-medir-mueve', -28, yT - 28, 56, 56, aguja);
        capa.append(hilo, guia, carrete, punta, tijeras);
        if (p.doble) {
          const tam = p.doble * u / HILARIA.ancho;
          const bicho = EP.clientes.crear('arana', { tam: Math.round(tam) });
          const top = yR - tam * HILARIA.abajo + 2;
          hilaria = caja('m-medir-hilaria', x0 - tam * HILARIA.x0, top, tam, tam, bicho.el);
          hilaria.style.clipPath = `inset(${HILARIA.arriba * 100}% -10% -10% -10%)`;
          const yb = Math.max(26, top + tam * HILARIA.arriba - 4), ancho = p.doble * u;
          const llave = caja('m-medir-llave', x0, yb - 14, ancho, 16,
            svg(ancho, 16, raya([[1, 15], [1, 6]], 31, 3) + raya([[1, 6], [ancho / 2 - 1, 6], [ancho / 2, 1], [ancho / 2 + 1, 6], [ancho - 1, 6]], 33, 3) + raya([[ancho - 1, 6], [ancho - 1, 15]], 35, 3)));
          const mide = el('div', { class: 'm-medir-mide', text: p.doble + ' cm', style: { left: x0 + ancho / 2 - 40, top: yb - 40 } });
          capa.append(hilaria, llave, mide);
        }
      }
      pista.append(capa);
      pinta(false);
      if (entrando) {
        anim.pose(capa, { x: 50, op: 0 });
        anim.a(capa, { x: 0, op: 1 }, { ms: 520, espera: 250 });
      }
    }

    // coloca todo segun el largo; suave = deslizando
    function pinta(suave) {
      const x = X(largo), pon = (n, q) => (suave ? anim.a(n, q, { ms: 160, curva: 'entrada' }) : anim.pose(n, q));
      pon(guia, { x });
      pon(tijeras, { x });
      if (cuerda) {
        const lc = p.inicio * u;
        // el corte se hace cambiando los recortes; solo cambian al mover las tijeras
        izq.style.width = (largo * u + 4) + 'px';
        der.style.left = x + 'px';
        der.style.width = Math.max(0, lc - largo * u + 4) + 'px';
        der.firstChild.style.left = (-largo * u) + 'px';
      } else {
        pon(punta, { x });
        pon(hilo, { x: -(20 * u - largo * u) / 2, escX: largo / 20 });
        pon(carrete, { giro: largo * 47 });
      }
    }
    function ponLargo(v) {
      const n = Math.max(1, Math.min(cuerda ? p.inicio : 20, v));
      if (n === largo) return;
      largo = n;
      anota();
      pinta(!gesto);
      suena('toque', { volumen: 0.5, tono: 1.2 + n * 0.03 });
    }
    function elige(si) {
      elegida = si;
      const b = (cuerda ? tijeras : punta).firstChild;
      b.classList.toggle('ep-levantada', si);
      anim.a(b, { esc: si ? 1.18 : 1 }, { ms: 260, curva: 'gelatina' });
    }

    // ---- el dedo
    let gesto = null;
    EP.gestos.trazo(pista, {
      alEmpezar([x, y]) {
        if (acabado || juzgando) { gesto = null; return; }
        ctx.toca();
        const cerca = (cy) => Math.abs(x - X(largo)) <= 30 * k && Math.abs(y - cy) <= 29 * k;
        const en = !cuerda && cerca(yT) ? 'punta' : cerca(yTij) ? 'tijeras' : y > yR - 50 * k && y < (cuerda ? yR + altoR + 14 : yT + 30) ? 'regla' : null;
        gesto = en && { en, x0: x, y0: y, dx: en === 'regla' ? 0 : x - X(largo), movido: false };
      },
      alMover([x, y]) {
        if (!gesto) return;
        if (!gesto.movido) {
          if (Math.hypot(x - gesto.x0, y - gesto.y0) < 7) return;
          gesto.movido = true;
          if (elegida) elige(false);
          suena('coger');
        }
        ponLargo(Math.round((x - gesto.dx - x0) / u));
      },
      alTerminar() {
        const g = gesto;
        gesto = null;
        if (!g || g.movido || acabado || juzgando) return;
        if (!cuerda && g.en === 'tijeras') { cortar(); return; }
        const mango = cuerda ? 'tijeras' : 'punta';
        if (g.en === mango) {
          suena('coger');
          elige(!elegida);
          return;
        }
        if (g.en === 'regla') {
          if (elegida) elige(false);
          ponLargo(Math.round((g.x0 - x0) / u));
        }
      }
    });

    // ---- cortar
    function chas() {
      hojas.forEach((h, i) => {
        const lado = i ? -1 : 1;
        anim.fotogramas(h, [{ giro: lado * 16, en: 0.35 }, { giro: -lado * 9, en: 0.55 }, { giro: 0, en: 1 }], { ms: 420 });
      });
      const hacia = cuerda ? 1 : -1;
      anim.fotogramas(tijeras.firstChild, [{ y: -8 * hacia, en: 0.3 }, { y: 16 * hacia, en: 0.55 }, { y: 0, en: 1 }], { ms: 480 });
      anim.espera(200).then(() => suena('tijera'));
    }

    function cortar() {
      if (acabado || juzgando) return;
      juzgando = true;
      if (elegida) elige(false);
      const bien = largo === p.meta;
      if (bien) acabado = true;
      chas();
      anim.espera(240).then(() => {
        if (bien) { exito(); return; }
        const clave = largo < p.meta ? 'corto' : 'largo';
        const suelto = cuerda ? der : hilo;
        const k = cuerda ? 1 : largo / 20;
        const de = EP.anim.leer(suelto);
        // el trozo cortado se cae y se enrosca
        anim.fotogramas(suelto, cuerda
          ? [{ y: 14, giro: 12, en: 0.35 }, { y: 64, giro: 52, en: 1, curva: 'salida' }]
          : [{ y: 12, giro: 5, en: 0.35 }, { y: 46, giro: -9, escX: k * 0.8, escY: 1.6, en: 1, curva: 'salida' }], { ms: 620 });
        if (cuerda && largo === p.inicio) anim.fotogramas(izq, [{ y: 8, en: 0.3 }, { y: -3, en: 0.65 }, { y: 0, en: 1 }], { ms: 380 });
        anim.espera(520).then(() => ctx.fallo(clave, { origen: tijeras.firstChild })).then(() => {
          if (suelto !== (cuerda ? der : hilo)) return;
          // vuelve a estar entero
          anim.a(suelto, { y: 0, giro: 0, escY: 1, escX: de.escX, x: de.x }, { ms: 520, curva: 'gelatina' });
          juzgando = false;
        });
      });
    }

    function exito() {
      suena('soltar');
      EP.ui.estrellas(tijeras.firstChild, { n: 6, color: 'violeta' });
      if (cuerda) {
        const resto = der;
        anim.fotogramas(resto, [{ y: 16, giro: 16, en: 0.3 }, { y: H - yT + 60, giro: 70, en: 1, curva: 'entrada' }], { ms: 700 }).then(() => resto.remove());
      }
      const L = largo * u, cm = x0 + L / 2, ry = cuerda ? yT - 46 * k : yT + 4, dy = yT - ry;
      // un rollo que va comiendose la cuerda desde el corte hasta el principio
      const rollo = caja('m-medir-rollo', cm - 28, ry - 28, 56, 56);
      let esp = [];
      for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 7, r = 6 + i / 90 * 17; esp.push([28 + r * Math.cos(a), 28 + r * Math.sin(a) * 0.9]); }
      rollo.append(svg(56, 56, raya(esp, 41, 6.4) + raya(esp, 41, 2.6, cuerda ? '#B79BE0' : '#D9C9EC')));
      capa.append(rollo);
      anim.pose(rollo, { x: L / 2, y: dy, esc: 0.3 * k, op: 0 });
      anim.espera(160).then(() => {
        const enrolla = { ms: 620, curva: 'suave' };
        anim.a(rollo, { op: 1 }, { ms: 90 });
        anim.a(rollo, { x: -L / 2, esc: k, giro: -720 }, enrolla);
        anim.a(guia, { op: 0 }, { ms: 200 });
        if (cuerda) {
          // el recorte se corre a la izquierda y el dibujo en sentido contrario: se acorta sin deformarse
          anim.a(izq, { x: -L - 4 }, enrolla);
          anim.a(izq.firstChild, { x: L + 4 }, enrolla);
        } else anim.a(hilo, { x: -10 * u, escX: 0.001 }, enrolla);
      });
      anim.espera(800).then(() => anim.fotogramas(rollo, [{ x: -L / 4, y: dy / 2 - 30, esc: k * 1.1, giro: -900, en: 0.55 }, { x: 0, y: 0, esc: k, giro: -1080, en: 1 }], { ms: 380 }));
      anim.espera(1180).then(() => {
        EP.ui.estrellas(rollo, { n: 7, color: 'violeta' });
        suena('brillo');
      });
      anim.espera(1500).then(() => ctx.acierto({ origen: rollo }));
    }

    ponPiezas(false);
    const boton = ctx.listo(cortar, EP.datos.avisos.medir.cortar);

    // ---- jugadas
    // un punto de la zona en coordenadas de #juego
    function punto(x, y) {
      const j = EP.capas.etapa.getBoundingClientRect(), z = ctx.zona.getBoundingClientRect();
      return [z.left - j.left + x, z.top - j.top + y];
    }
    const mover = (v) => {
      const de = (cuerda ? tijeras : punta).firstChild;
      return { tipo: 'arrastrar', de, a: punto(X(v), cuerda ? yTij : yT) };
    };
    const corta = () => ({ tipo: 'tocar', en: boton.el });
    return {
      jugadas: () => (acabado ? [] : (largo === p.meta ? [] : [mover(p.meta)]).concat(corta())),
      jugadaMala() {
        if (acabado) return null;
        if (largo !== p.meta) return [corta()];
        return [mover(p.meta > 1 ? p.meta - 1 : p.meta + 1), corta()];
      },
      demo: () => mover(cuerda ? p.inicio - 2 : 3),
      siguiente(nuevo) {
        // de hilo a cuerda cambia la escena (y lo que hay que explicar): la monta la carcasa
        if ((nuevo.inicio !== undefined) !== cuerda) return false;
        const vieja = capa;
        vieja.style.pointerEvents = 'none';
        vieja.querySelectorAll('button').forEach((b) => { b.style.pointerEvents = 'none'; });
        anim.a(vieja, { x: -60, op: 0 }, { ms: 300, curva: 'salida' }).then(() => vieja.remove());
        p = nuevo; orden++;
        largo = inicial();
        anota();
        acabado = false; juzgando = false;
        ponPiezas(true);
        return true;
      }
    };
  }

  EP.mecanica('medir', {
    asignatura: 'mates',
    fondo: () => 'papel',
    bandeja: () => 0,
    modo: (paso) => (paso.inicio !== undefined ? 'cuerda' : 'hilo'),
    validar(paso) {
      const malo = [];
      const cm = (v) => Number.isInteger(v) && v >= 1 && v <= 20;
      if (!cm(paso.meta)) return ['meta fuera de 1..20'];
      if (paso.inicio !== undefined && !(cm(paso.inicio) && paso.meta < paso.inicio)) malo.push('inicio debe pasar de la meta y no de 20');
      if (paso.quita !== undefined && paso.inicio - paso.quita !== paso.meta) malo.push('inicio menos quita no da la meta');
      if (paso.mitad && paso.inicio !== paso.meta * 2) malo.push('la meta no es la mitad');
      if (paso.doble !== undefined && paso.doble * 2 !== paso.meta) malo.push('la meta no es el doble');
      if ((paso.quita !== undefined || paso.mitad) && paso.inicio === undefined) malo.push('falta inicio');
      return malo;
    },
    montar
  });
})();
