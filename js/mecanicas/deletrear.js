// deletrear: mirar la palabra, taparla con una solapa de papel y escribirla con fichas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;

  const bloque = (clase, x, y, w, h, ...hijos) => el('div', { class: clase, style: { left: x, top: y, width: w, height: h } }, hijos);
  const aviso = (k) => EP.datos.avisos.deletrear[k];

  function montar(ctx, paso) {
    const anim = ctx.anim;
    const palabra = paso.palabra;
    const n = palabra.length;
    const letras = ctx.azar.baraja(palabra.split('').concat(paso.extra));
    const memo = ctx.memoria.deletrear && ctx.memoria.deletrear.paso === ctx.orden ? ctx.memoria.deletrear : null;
    let fase = 'mira', fijas = memo ? memo.fijas : 0, juzgando = false, acabado = false, enVuelo = 0;

    // ---- medidas: en pantallas muy bajas el dibujo se pone al lado de la palabra
    const W = ctx.ancho, H = ctx.alto;
    const total = letras.length;
    const porFila = total * 56 <= W ? total : Math.ceil(total / 2);
    const filas = Math.ceil(total / porFila);
    const ficha = Math.max(44, Math.min(H < 330 ? 48 : 56, Math.floor(W / porFila) - 6));
    const hueco = Math.max(44, Math.min(52, Math.floor(W / n) - 6));
    const altoFichas = filas * (ficha + 8);
    const resto = H - altoFichas - (hueco + 8);
    const alLado = resto < 172;
    const tamDibujo = alLado ? Math.min(84, Math.max(64, resto - 4)) : resto >= 230 ? 110 : 84;
    const altoPapel = 76, anchoPapel = Math.min(220, alLado ? W - tamDibujo - 12 : W - 40);
    const bloqueAlto = alLado ? Math.max(tamDibujo, altoPapel) : tamDibujo + 10 + altoPapel;
    const sobra = Math.max(0, H - bloqueAlto - (hueco + 8) - altoFichas);
    const y0 = sobra * 0.28;
    const xDib = alLado ? (W - tamDibujo - 12 - anchoPapel) / 2 : (W - tamDibujo) / 2;
    const xPap = alLado ? xDib + tamDibujo + 12 : (W - anchoPapel) / 2;
    const yPap = alLado ? y0 + (bloqueAlto - altoPapel) / 2 : y0 + tamDibujo + 10;
    const yHuecos = y0 + bloqueAlto + sobra * 0.3 + 8;
    const yFichas = yHuecos + hueco + 8 + sobra * 0.22;

    // ---- dibujo, tira de papel y solapa
    const dib = el('div', { class: 'm-deletrear-dibujo' }, EP.ui.dibujo(paso.dibujo, { tam: tamDibujo }));
    ctx.zona.append(el('div', { 'data-entra': true }, bloque('m-deletrear-sitio', xDib, alLado ? y0 + (bloqueAlto - tamDibujo) / 2 : y0, tamDibujo, tamDibujo, dib)));

    const texto = el('div', { class: 'm-deletrear-palabra', lang: 'en', text: palabra });
    const tira = EP.ui.parche({ ancho: anchoPapel, alto: altoPapel, semilla: 31, costura: null, borde: 3, contenido: texto });
    const sombra = el('div', { class: 'm-deletrear-sombra' });
    const solapa = el('div', { class: 'm-deletrear-solapa' },
      EP.ui.parche({ ancho: anchoPapel + 8, alto: altoPapel + 6, relleno: 'lila', semilla: 33, costura: 'discontinua', borde: 3 }));
    const papel = bloque('m-deletrear-sitio', xPap, yPap, anchoPapel, altoPapel, tira, sombra, solapa);
    ctx.zona.append(el('div', { 'data-entra': true }, papel));

    // ---- huecos y fichas
    const paso1 = hueco + 6, x0 = (W - n * paso1) / 2;
    const huecos = Array.from({ length: n }, (_, i) => {
      const marco = el('svg', { class: 'm-deletrear-raya', width: hueco, height: hueco + 4, viewBox: `0 0 ${hueco} ${hueco + 4}`, 'aria-hidden': 'true' },
        el('rect', { x: 2, y: 2, width: hueco - 4, height: hueco, rx: 9, fill: '#EFE7F7', stroke: '#8F7C99', 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }));
      const h = bloque('m-deletrear-hueco', x0 + i * paso1 + 3, yHuecos, hueco, hueco + 4, marco);
      ctx.zona.append(el('div', { 'data-entra': true }, h));
      return { h, ficha: null };
    });
    const fichas = letras.map((letra, i) => {
      const f = Math.floor(i / porFila), enEsta = f === filas - 1 ? total - porFila * f : porFila;
      const x = W / 2 + (i - porFila * f - (enEsta - 1) / 2) * (ficha + 8) - ficha / 2, y = yFichas + f * (ficha + 8);
      const cara = EP.ui.ficha({ texto: letra, ancho: ficha, alto: ficha + 2, tam: Math.round(ficha * 0.62), semilla: 41 + i * 3 });
      const tinta = EP.ui.ficha({ texto: letra, ancho: ficha, alto: ficha + 2, tam: Math.round(ficha * 0.62), relleno: 'ciruela', semilla: 41 + i * 3 });
      tinta.classList.add('m-deletrear-tinta');
      const cuerpo = el('div', { class: 'm-deletrear-cuerpo' }, cara, tinta);
      const boton = el('div', { class: 'm-deletrear-ficha', role: 'button', 'aria-label': letra, style: { width: '100%', height: '100%' } }, cuerpo);
      const casa = bloque('m-deletrear-sitio', x, y, ficha, ficha + 2, boton);
      ctx.zona.append(el('div', { class: 'm-deletrear-envoltura m-deletrear-escondida' }, casa));
      return { letra, boton, cuerpo, tinta, casa, en: -1 };
    });
    const escondidas = () => fichas.map((f) => f.casa.closest('.m-deletrear-escondida') || f.casa.parentElement);
    const envolturas = escondidas();

    const anota = () => { ctx.memoria.deletrear = { paso: ctx.orden, fase, fijas }; };
    const libre = () => huecos.findIndex((h) => !h.ficha);

    function marcaDe(f) {
      if (f.en >= 0) return f.casa;
      const i = libre();
      return i < 0 ? null : huecos[i].h;
    }
    function alFrente(f, si) { f.casa.parentElement.style.zIndex = si ? 40 : ''; }
    function aHueco(f, i, opciones = {}) {
      huecos[i].ficha = f;
      f.en = i;
      enVuelo++;
      const [ax, ay] = ctx.punto(f.boton), [bx, by] = ctx.punto(huecos[i].h);
      const lejos = Math.hypot(ax - bx, ay - by);
      // la que llena la tira llega sin rebote: la comprobacion no espera a que la gelatina se pare
      const ultima = huecos.every((h) => h.ficha);
      return anim.mudar(f.boton, huecos[i].h, { ms: 420, ...opciones, ...(ultima ? { curva: 'suave', ms: lejos < 8 ? 90 : 340 } : null), alto: Math.min(opciones.alto ?? 50, lejos * 0.4) }).then(() => {
        enVuelo--;
        if (f.en !== i) return;
        if (EP.sonido) EP.sonido.toca('soltar');
        anim.fotogramas(f.cuerpo, [{ escX: 1.12, escY: 0.86, en: 0.3 }, { escX: 0.96, escY: 1.05, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 360 });
        comprobar();
      });
    }
    function aCasa(f, opciones = {}) {
      if (f.en >= 0) huecos[f.en].ficha = null;
      f.en = -1;
      enVuelo++;
      alFrente(f, true);
      return anim.mudar(f.boton, f.casa, { ms: 480, alto: 36, ...opciones }).then(() => { enVuelo--; alFrente(f, false); });
    }
    const puedeTocar = (f) => fase === 'escribe' && !juzgando && !acabado && !f.boton.epMudando && !(f.en >= 0 && f.en < fijas);

    const arrastres = fichas.map((f) => EP.gestos.arrastrable(f.boton, {
      destinos: () => {
        if (!puedeTocar(f)) return [];
        const m = marcaDe(f);
        return m ? [m] : [];
      },
      alcance: 20,
      alCoger: () => { alFrente(f, true); ctx.toca(); },
      alSoltar: () => alFrente(f, false),
      al: (destino, { x, y }) => {
        if (!puedeTocar(f)) return false;
        const [zx, zy] = ctx.punto([x, y]);
        // al soltarla en cualquier hueco va a ese; si no, con un toque va al primero libre
        let k = huecos.findIndex((h, i) => Math.abs(zx - (x0 + i * paso1 + paso1 / 2)) <= paso1 / 2 && Math.abs(zy - (yHuecos + hueco / 2)) <= hueco);
        if (k < 0 && destino && destino !== f.casa) k = huecos.findIndex((h) => h.h === destino);
        if (f.en >= 0) {
          if (k < 0) { aCasa(f, { alto: 20 }); return true; }
          if (k === f.en && destino === f.casa) { aCasa(f); return true; }
          if (k < fijas || k === f.en) return false;
          // cambia de hueco; la que estaba alli pasa al que queda libre
          const otra = huecos[k].ficha, de = f.en;
          huecos[de].ficha = null;
          if (otra) { huecos[k].ficha = null; aHueco(otra, de, { alto: 24 }); }
          aHueco(f, k, { alto: 24 });
          return true;
        }
        if (k < 0 || k < fijas) return false;
        const otra = huecos[k].ficha;
        if (otra) aCasa(otra);
        aHueco(f, k, { alto: 20 });
        return true;
      }
    }));

    // ---- la solapa
    const plegada = 'perspective(500px) rotateX(-96deg)', puesta = 'perspective(500px) rotateX(0deg)';
    function tapa(si, animada) {
      if (!animada) {
        solapa.style.transform = si ? puesta : plegada;
        solapa.style.opacity = sombra.style.opacity = si ? '1' : '0';
        sombra.style.opacity = '0';
        return;
      }
      anim.claves(solapa, si
        ? [{ transform: plegada, opacity: 0 }, { transform: 'perspective(500px) rotateX(-60deg)', opacity: 1, offset: 0.25 }, { transform: 'perspective(500px) rotateX(9deg)', opacity: 1, offset: 0.78 }, { transform: puesta, opacity: 1 }]
        : [{ transform: puesta, opacity: 1 }, { transform: 'perspective(500px) rotateX(-70deg)', opacity: 1, offset: 0.75 }, { transform: plegada, opacity: 0 }],
      { ms: si ? 560 : 420, curva: 'vaiven' });
      anim.claves(sombra, [{ opacity: 0 }, { opacity: 0.22 }, { opacity: 0 }], { ms: si ? 560 : 420, curva: 'vaiven' });
    }

    let principal = null, suave = null, vez = 0;
    function mirar(animada) {
      vez++;
      fase = 'mira';
      anota();
      ctx.enunciado(aviso('mira'));
      if (suave) { suave.quitar(); suave = null; }
      principal = ctx.boton(aviso('la_se'), { tipo: 'principal', al: escribir });
      fichas.forEach((f) => { if (f.en >= 0 && f.en >= fijas) aCasa(f, { ms: 300 }); });
      // las fichas sueltas se esconden; las bien puestas se quedan
      fichas.forEach((f, i) => {
        if (f.en >= 0) return;
        const e = envolturas[i];
        if (animada) anim.a(e.firstChild, { op: 0, esc: 0.6 }, { ms: 220, curva: 'salida', espera: i * 20 }).then(() => e.classList.add('m-deletrear-escondida'));
        else { anim.pose(e.firstChild, { op: 0, esc: 0.6 }); }
      });
      tapa(false, animada);
    }
    function escribir(animada = true) {
      if (acabado || juzgando) return;
      fase = 'escribe';
      anota();
      ctx.toca();
      tapa(true, animada !== false);
      const rotulos = () => {
        ctx.enunciado(aviso('escribe'));
        if (principal) { principal.quitar(); principal = null; }
      };
      const otraVez = () => {
        suave = ctx.boton(aviso('otra_vez'), { tipo: 'suave', al: () => { if (!juzgando && !acabado && !enVuelo) mirar(true); } });
      };
      if (animada === false) { rotulos(); otraVez(); }
      else {
        // la frase y el boton, cada uno en su cuadro, para que el toque no haga una tarea larga
        const turno = ++vez;
        anim.espera(40).then(() => {
          if (turno !== vez) return undefined;
          rotulos();
          return anim.espera(70).then(() => { if (turno === vez && !acabado) otraVez(); });
        });
      }
      // cada ficha se prepara en su momento, no todas en el cuadro del toque
      const turnoFichas = vez;
      fichas.forEach((f, i) => {
        if (f.en >= 0) return;
        const e = envolturas[i];
        const sale = () => {
          e.classList.remove('m-deletrear-escondida');
          anim.pose(e.firstChild, { op: 0, esc: 0.6 });
          anim.a(e.firstChild, { op: 1, esc: 1 }, { ms: 380, curva: 'gelatina' });
        };
        if (animada === false) sale();
        else anim.espera(200 + i * 40).then(() => { if (turnoFichas === vez && f.en < 0) sale(); });
      });
    }

    // ---- al llenarse se comprueba sola
    function comprobar() {
      if (acabado || juzgando || enVuelo || huecos.some((h) => !h.ficha)) return;
      juzgando = true;
      let bien = 0;
      while (bien < n && huecos[bien].ficha.letra === palabra[bien]) bien++;
      const entera = bien === n, paso = entera ? 35 : 90;   // acertada entera, la tinta corre y la solapa no espera
      const entinta = huecos.slice(fijas, bien).map((h, i) => {
        anim.a(h.ficha.tinta, { op: 1 }, { ms: entera ? 180 : 260, espera: i * paso, curva: 'entrada' });
        return anim.fotogramas(h.ficha.cuerpo, [{ y: -9, en: 0.4 }, { y: 0, en: 1 }], { ms: entera ? 260 : 340, espera: i * paso });
      });
      fijas = bien;
      anota();
      if (entera) { celebrar(); return; }
      Promise.all(entinta).then(() => {
        const mal = huecos.slice(bien).map((h) => h.ficha);
        mal.forEach((f) => anim.fotogramas(f.cuerpo, [{ giro: -10, en: 0.25 }, { giro: 9, en: 0.55 }, { giro: 0, en: 1 }], { ms: 360 }));
        return anim.espera(380).then(() => Promise.all(mal.map((f, i) => anim.espera(i * 60).then(() => aCasa(f, { alto: 60 })))))
          .then(() => ctx.fallo(bien === 0 ? 'primera' : 'orden', { origen: papel }))
          .then(() => { juzgando = false; });
      });
    }
    function celebrar() {
      acabado = true;
      if (suave) suave.activo(false);
      tapa(false, true);
      anim.espera(240).then(() => {
        anim.fotogramas(texto, [{ escX: 1.18, escY: 1.18, en: 0.35 }, { escX: 0.96, escY: 0.96, en: 0.7 }, { escX: 1, escY: 1, en: 1 }], { ms: 520 });
        anim.fotogramas(dib, [{ escY: 0.86, escX: 1.1, en: 0.18 }, { y: -30, escY: 1.08, escX: 0.94, en: 0.48 }, { y: 0, escY: 0.9, escX: 1.08, en: 0.76 }, { escX: 1, escY: 1, en: 1 }], { ms: 600 });
        EP.ui.estrellas(dib, { color: 'violeta' });
        return anim.espera(560);
      }).then(() => ctx.acierto({ origen: papel }));
    }

    // ---- arranque (o vuelta tras cambiar de tamano)
    for (let i = 0; i < fijas; i++) {
      const f = fichas.find((x) => x.en < 0 && x.letra === palabra[i]);
      f.en = i;
      huecos[i].ficha = f;
      huecos[i].h.append(f.boton);
      anim.pose(f.tinta, { op: 1 });
    }
    fichas.forEach((f) => anim.pose(f.tinta, { op: f.en >= 0 ? 1 : 0 }));
    tapa(false, false);
    if (memo && memo.fase === 'escribe') escribir(false); else mirar(false);
    anota();

    const tocar = (e) => ({ tipo: 'tocar', en: e });
    const boton = () => (fase === 'mira' ? [tocar(principal.el)] : []);
    return {
      jugadas() {
        if (acabado) return [];
        const g = boton();
        const usadas = new Set();
        huecos.forEach((h, i) => {
          if (h.ficha && i >= fijas && h.ficha.letra !== palabra[i]) g.push(tocar(h.ficha.boton));
        });
        for (let i = 0; i < n; i++) {
          if (huecos[i].ficha && (i < fijas || huecos[i].ficha.letra === palabra[i])) continue;
          const f = fichas.find((x) => !usadas.has(x) && x.letra === palabra[i] && (x.en < 0 || (x.en >= fijas && palabra[x.en] !== x.letra)));
          if (f) { usadas.add(f); g.push(tocar(f.boton)); }
        }
        return g;
      },
      jugadaMala() {
        if (acabado) return null;
        const g = boton();
        const vacios = huecos.map((h, i) => (h.ficha ? -1 : i)).filter((i) => i >= 0);
        if (!vacios.length) return null;
        const sueltas = fichas.filter((f) => f.en < 0);
        const malo = sueltas.find((f) => f.letra !== palabra[vacios[0]]);
        if (!malo) return null;
        const usar = [malo, ...sueltas.filter((f) => f !== malo)].slice(0, vacios.length);
        return g.concat(usar.map((f) => tocar(f.boton)));
      },
      demo: () => (fase === 'mira' ? tocar(principal.el) : tocar((fichas.find((f) => f.en < 0 && f.letra !== palabra[0]) || fichas[0]).boton)),
      quitar: () => arrastres.forEach((a) => a.quitar())
    };
  }

  EP.mecanica('deletrear', {
    asignatura: 'ingles',
    fondo: () => 'papel',
    enunciados: () => [EP.datos.avisos.deletrear.mira, EP.datos.avisos.deletrear.escribe],
    validar(paso, util) {
      const malo = [];
      if (!/^[a-z]{2,7}$/.test(paso.palabra)) malo.push('palabra de 2 a 7 letras minusculas');
      if (!util.dibujo(paso.dibujo)) malo.push('no hay dibujo de ' + paso.dibujo);
      for (const l of paso.extra) {
        if (!/^[a-z]$/.test(l)) malo.push('extra no es una letra: ' + l);
        if (paso.palabra.includes(l)) malo.push('la letra de mas esta en la palabra: ' + l);
      }
      if (paso.palabra.length + paso.extra.length > 10) malo.push('demasiadas fichas');
      return malo;
    },
    montar
  });
})();
