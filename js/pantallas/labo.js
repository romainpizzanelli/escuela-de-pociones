// Laboratorio: la mesa con el matraz y los estantes, los regalos, el letrero del taller y el aviso de regalo.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;
  const C = () => EP.curso;
  const D = () => EP.datos.labo;
  const T = () => EP.datos.labo.textos;
  const cosa = (id) => D().ingredientes[id];
  const sonar = (n, tono, volumen) => { if (EP.sonido) EP.sonido.toca(n, tono === undefined && volumen === undefined ? undefined : { tono, volumen }); };
  const colorDe = (c) => (c.color === 'arcoiris' ? undefined : c.color);
  const dibujoDe = (c, tam, estado) => EP.ui.dibujo(c.dibujo, { tam, estado, color: estado === 'sombra' ? undefined : colorDe(c) });
  const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

  let S = null;                 // la pantalla montada
  let estante = 0;              // el ultimo usado
  const nuevos = new Set();     // regalos con estrella hasta que salga por la puerta
  let banco = false;            // las cosas del banco de pruebas, solo la primera vez

  // una estrella de oro pequena
  const oro = (tam, clase) => el('svg', { class: 'lab-oro ' + clase, width: tam, height: tam, viewBox: '-11 -11 22 22', 'aria-hidden': 'true' },
    el('path', { d: EP.ui.estrellaD(9, 5), fill: '#F4B92E', stroke: '#0A070C', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));

  // un parche que es un boton con un dibujo
  function icono(dibujo, etiqueta, x, y, al) {
    const b = el('button', { type: 'button', class: 'lab-icono', aria: { label: etiqueta }, style: { left: x, top: y } },
      EP.ui.parche({ ancho: 48, alto: 48, semilla: 11 + x % 17, costura: null, borde: 3 }), EP.ui.dibujo(dibujo, { tam: 36 }));
    EP.gestos.tocar(b, al);
    return b;
  }

  // ---------------------------------------------------------------- medidas de la mesa (brief 4.1)
  function sitios() {
    const m = EP.medidas(), W = m.ancho, H = m.alto, a = m.arriba, b = m.abajo;
    const corta = m.corta, baja = H - a - b < 600;
    const ficha = baja ? 76 : H >= 800 ? 94 : 86;
    const cabeza = baja ? 40 : 46;
    const hT = cabeza + 2 * ficha + 10 + b, yT = H - hT;
    const parcheY = a + (baja ? 58 : 62), parcheH = baja ? 62 : 66;
    const z0 = parcheY + parcheH + 6, z1 = yT - 8;
    const tam = Math.floor(Math.min((z1 - z0 - (baja ? 30 : 44)) / 1.25, 0.72 * W));
    return { W, H, a, b, corta, baja, ficha, cabeza, hT, yT, parcheY, parcheH, z0, z1, tam, ancho: (W - 24) / 4, dib: baja ? 40 : H >= 800 ? 56 : 48 };
  }

  // ---------------------------------------------------------------- lo que dice el parche
  function dice(html) {
    if (!S || S.texto === html) return;
    S.texto = html;
    const s = S, viejo = s.p;
    const p = s.p = el('div', { class: 'lab-dice-texto' }, el('p', { html }));
    s.dice.append(p);
    s.g.pose(p, { op: 0 });
    if (viejo) s.g.a(viejo, { op: 0 }, { ms: 120, curva: 'salida' }).then(() => viejo.remove());
    s.g.a(p, { op: 1 }, { ms: 200, espera: viejo ? 120 : 0, curva: 'entrada' });
  }
  const textoEchado = (con, igual) => {
    const c = cosa(con[con.length - 1]), f = D().finales[L.regla(con).final];
    return EP.texto(T().echado, { cosa: L.mayus(c.nombre), efecto: f.matraz[igual ? 1 : 0] });
  };

  // ---------------------------------------------------------------- la palabra de comic, a la izquierda del cuello
  function palabra(texto) {
    const s = S;
    if (s.palabra) s.palabra.remove();
    const ancho = Math.floor(s.m.W / 2 - 0.16 * s.m.tam - 10);
    const p = s.palabra = el('p', { class: 'lab-palabra', text: texto, style: { left: 6, top: s.m.z0 + 14 } });
    const giro = el('div', { class: 'lab-palabra-caja', style: { left: 0, top: 0 } }, p);
    s.capa.append(giro);
    let tam = 40;
    p.style.fontSize = tam + 'px';
    while (tam > 26 && p.offsetWidth > ancho) p.style.fontSize = --tam + 'px';
    const coma = texto.indexOf(',');
    if (p.offsetWidth > ancho && coma > 0) {
      p.replaceChildren(texto.slice(0, coma + 1), el('br'), texto.slice(coma + 1).trim());
      tam = 36;
      p.style.fontSize = tam + 'px';
    }
    while (tam > 18 && p.offsetWidth > ancho) p.style.fontSize = --tam + 'px';
    p.style.left = Math.max(4, 6 + (ancho - p.offsetWidth) / 2) + 'px';
    s.palabra = giro;
    p.style.transform = 'rotate(-8deg)';
    giro.style.transformOrigin = `${ancho / 2}px ${s.m.z0 + 14 + p.offsetHeight / 2}px`;
    s.g.pose(giro, { esc: 0.4, op: 0 });
    s.g.a(giro, { esc: 1, op: 1 }, { ms: 260, curva: 'gelatina' });
    s.g.espera(960).then(() => s.g.a(giro, { op: 0, esc: 0.9 }, { ms: 180, curva: 'salida' })).then(() => giro.remove());
  }

  // ---------------------------------------------------------------- los tres circulos y el boton de vaciar
  function llena(i, id, anima) {
    const c = cosa(id), h = S.huecos[i];
    h.classList.add('lab-lleno');
    const d = dibujoDe(c, 23);
    h.replaceChildren(d);
    if (anima) { S.g.pose(h, { esc: 0.4 }); S.g.a(h, { esc: 1 }, { ms: 420, curva: 'gelatina' }); }
  }
  function vaciaHuecos() {
    for (const h of S.huecos) { h.classList.remove('lab-lleno'); h.replaceChildren(); }
  }
  function verVaciar(si, anima = true) {
    const b = S.vaciar;
    if (!!si === S.hayVaciar) return;
    S.hayVaciar = !!si;
    b.style.visibility = si ? '' : 'hidden';
    if (si && anima) { S.g.pose(b, { op: 0, esc: 0.7 }); S.g.a(b, { op: 1, esc: 1 }, { ms: 360, curva: 'gelatina' }); }
  }

  // la mesa tiembla con el matraz: circulos y botones, nunca el texto
  function tiembla() {
    const piezas = [...S.huecos, S.vaciar, ...S.capa.querySelectorAll('.lab-icono, .lab-flecha, .lab-casilla, .lab-timbre, .ep-campana')];
    piezas.forEach((p, i) => {
      const d = i % 2 ? 3 : -3;
      S.g.fotogramas(p, [{ x: d, en: 0.1 }, { x: -d, en: 0.22 }, { x: d, en: 0.34 }, { x: -d, en: 0.46 }, { x: d, en: 0.58 }, { x: -d, en: 0.72 }, { x: 0, en: 1 }], { ms: 700, espera: 100 + (i % 3) * 30 });
    });
  }

  // ---------------------------------------------------------------- los estantes
  function casilla(id, i) {
    const s = S, m = s.m, c = cosa(id), abierto = L.abierto(id);
    const w = m.ancho, h = m.ficha;
    const caja = el('div', { class: 'lab-casilla' + (abierto ? '' : ' lab-cerrada'), data: { ingrediente: id }, style: { left: 6 + (i % 4) * (w + 4), top: m.cabeza + Math.floor(i / 4) * (h + 4), width: w, height: h } });
    const parche = EP.ui.parche({ ancho: Math.floor(w) + 4, alto: h, semilla: 3 + i * 5 + estante * 41, costura: null, borde: 2.4 });
    parche.style.left = '-2px';
    caja.append(parche, el('span', { class: 'lab-rotulo' + (!abierto ? '' : m.W <= 390 && c.corto.length >= 8 ? ' lab-menudo' : c.corto.length > 8 ? ' lab-largo' : ''), text: abierto ? c.corto : T().candado }));
    const y = m.baja ? 7 : 8;
    const pieza = el('div', { class: 'lab-cosa', style: { width: w, height: h, paddingTop: y } }, dibujoDe(c, m.dib, abierto ? undefined : 'sombra'));
    caja.append(pieza);
    if (abierto) {
      if (nuevos.has(id)) caja.append(oro(20, 'lab-estrena'));
      EP.gestos.arrastrable(pieza, {
        copia: true,
        destinos: () => (S !== s || s.volando || s.ocupado || s.carta || EP.labo.mesa.con.length >= 3 ? [] : [s.boca]),
        alCoger: () => { s.volando = true; },
        alSoltar: () => { s.volando = false; },
        al: (destino, { pieza: viaja }) => {
          if (S !== s || !destino || s.ocupado || EP.labo.mesa.con.length >= 3) return false;
          const d = (viaja.querySelector('svg.ep-dibujo') || viaja).getBoundingClientRect();
          const j = document.getElementById('juego').getBoundingClientRect();
          echa(id, [d.left + d.width / 2 - j.left, d.top + d.height / 2 - j.top]);
          return true;
        }
      });
    } else {
      const trazo = parche.querySelector('path');
      trazo.setAttribute('stroke', '#8F7C99');
      trazo.setAttribute('stroke-dasharray', '7 6');
      EP.gestos.tocar(pieza, () => {
        s.g.fotogramas(caja, [{ x: -5, en: 0.18 }, { x: 5, en: 0.4 }, { x: -4, en: 0.62 }, { x: 3, en: 0.82 }, { x: 0, en: 1 }], { ms: 300 });
        const receta = EP.datos.recetas.find((r) => r.id === D().regalos[id][0]);
        dejaRelevo();
        dice(EP.texto(T().cerrado, { pocion: minuscula(receta.titulo), cliente: L.enFrase(L.cliente(id)) }));
      }, { apretar: false });
    }
    return caja;
  }
  // una frase pasajera deja de esperar su relevo
  function dejaRelevo() { if (S.relevo) { S.relevo.cancelar(); S.relevo = null; } }

  function monta(dir) {
    const s = S, viejo = s.fichas;
    const nueva = s.fichas = el('div', { class: 'lab-fichas' });
    const ids = D().estantes[estante].cosas;
    const casillas = ids.map(casilla);
    nueva.append(...casillas);
    s.dentro.append(nueva);
    s.nombreEstante.textContent = D().estantes[estante].nombre;
    s.puntos.forEach((p, i) => p.classList.toggle('lab-aqui', i === estante));
    if (!dir || !viejo) { if (viejo) viejo.remove(); return; }
    Array.from(viejo.children).forEach((c, i) => s.g.a(c, { x: -dir * s.m.W, op: 0 }, { ms: 140, espera: (i % 4) * 14, curva: 'salida' }));
    s.g.espera(190).then(() => viejo.remove());
    casillas.forEach((c, i) => {
      s.g.pose(c, { x: dir * s.m.W, op: 0 });
      s.g.a(c, { x: 0, op: 1 }, { ms: 210, espera: 50 + (dir > 0 ? i % 4 : 3 - (i % 4)) * 30, curva: 'entrada' });
    });
  }
  function gira(dir) {
    estante = (estante + dir + D().estantes.length) % D().estantes.length;
    monta(dir);
  }

  // la bandeja entera: el fondo, la cabeza con las flechas y las fichas
  function bandeja(s) {
    const m = s.m, W = m.W;
    const b = el('div', { class: 'lab-bandeja', style: { top: m.yT, width: W, height: m.hT } });
    const borde = EP.trazo.linea(EP.trazo.seg([-6, 3], [W + 6, 3], 24), 12, 3.2);
    b.append(el('svg', { class: 'lab-bandeja-fondo', width: W, height: m.hT, viewBox: `0 0 ${W} ${m.hT}`, 'aria-hidden': 'true',
      html: `<path d="${borde}L${W + 6} ${m.hT}H-6Z" fill="#EFE7F7"/><path d="${borde}" fill="none" stroke="#0A070C" stroke-width="3" stroke-linecap="round"/>` }));
    const dentro = s.dentro = el('div', { class: 'lab-dentro', style: { width: W, height: m.hT } });
    const cabeza = el('div', { class: 'lab-cabeza', style: { width: W, height: m.cabeza } });
    for (const [dir, x, etiqueta] of [[-1, 4, T().anterior], [1, W - 52, T().siguiente]]) {
      const f = el('button', { type: 'button', class: 'lab-flecha', aria: { label: etiqueta }, style: { left: x, height: 48, top: Math.min(0, m.cabeza - 48) } },
        el('svg', { width: 26, height: 28, viewBox: '0 0 26 28', 'aria-hidden': 'true', html: `<path d="${dir < 0 ? 'M20 3Q10 9 4 14Q11 19 20 25Q18 14 20 3Z' : 'M6 3Q16 9 22 14Q15 19 6 25Q8 14 6 3Z'}" fill="#D9C9EC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/>` }));
      EP.gestos.tocar(f, () => gira(dir), { sonido: 'pagina' });
      cabeza.append(f);
    }
    s.nombreEstante = el('p', { class: 'lab-estante', style: { top: m.baja ? 4 : 8 } });
    const puntos = el('div', { class: 'lab-puntos', style: { top: m.baja ? 29 : 35 } });
    s.puntos = D().estantes.map(() => el('span'));
    puntos.append(...s.puntos);
    cabeza.append(s.nombreEstante, puntos);
    dentro.append(cabeza);
    b.append(dentro);
    return b;
  }

  // ---------------------------------------------------------------- la campanilla, cuando ya hay tres
  function campanilla(anima) {
    const s = S, m = s.m;
    if (s.lista) return;
    const linea = el('p', { class: 'lab-lista', html: EP.texto(T().lista), style: { top: m.yT + 12, width: m.W } });
    const tam = Math.min(140, m.H - m.b - 14 - (m.yT + 46));
    const timbre = el('button', { type: 'button', class: 'lab-timbre', aria: { label: T().campanilla }, style: { left: (m.W - tam) / 2, top: m.yT + 46, width: tam, height: tam } }, EP.ui.dibujo('timbre', { tam, color: 'amarillo' }));
    s.lista = { linea, timbre };
    s.capa.append(linea, timbre);
    if (anima) {
      s.g.a(s.dentro, { y: m.hT, op: 0 }, { ms: 320, curva: 'entrada' }).then(() => { if (s.lista) s.dentro.style.visibility = 'hidden'; });
      s.g.pose(linea, { op: 0 });
      s.g.a(linea, { op: 1 }, { ms: 240, espera: 260 });
      s.g.pose(timbre, { y: tam + 40, op: 0 });
      s.g.a(timbre, { y: 0, op: 1 }, { ms: 500, espera: 220, curva: 'gelatina' });
    } else { s.g.pose(s.dentro, { y: m.hT, op: 0 }); s.dentro.style.visibility = 'hidden'; }
    const mece = () => s.g.espera(3000, { vivo: true }).then(() => {
      if (!s.lista || s.lista.timbre !== timbre) return;
      s.g.fotogramas(timbre, [{ giro: -7, en: 0.2 }, { giro: 6, en: 0.45 }, { giro: -3, en: 0.7 }, { giro: 0, en: 1 }], { ms: 600 });
      mece();
    });
    mece();
    EP.gestos.tocar(timbre, () => {
      if (s.tocado) return;
      sonar('campanita');
      const con = EP.labo.mesa.con.slice();
      s.g.fotogramas(timbre, [{ escX: 1.14, escY: 0.84, y: 6, en: 0.25 }, { escX: 0.94, escY: 1.07, y: -4, en: 0.55 }, { escX: 1, escY: 1, y: 0, en: 1 }], { ms: 420 });
      if (!EP.pantallas.teatro) { vacia(); return; }
      s.tocado = true;
      s.g.espera(220).then(() => { EP.labo.mesa.con = []; C().ir('teatro', { con }, 'fundido'); });
    }, { apretar: false, sonido: null });
  }
  function bandejaVuelve() {
    const s = S;
    if (!s.lista) return;
    const { linea, timbre } = s.lista;
    s.lista = null;
    s.g.a(linea, { op: 0 }, { ms: 140, curva: 'salida' }).then(() => linea.remove());
    s.g.a(timbre, { y: s.m.hT, op: 0 }, { ms: 260, curva: 'salida' }).then(() => timbre.remove());
    s.dentro.style.visibility = '';
    s.g.a(s.dentro, { y: 0, op: 1 }, { ms: 360, espera: 140, curva: 'suave' });
  }

  // ---------------------------------------------------------------- echar y vaciar
  function libera(s) { if (s.ocupado) { s.ocupado = false; EP.gestos.bloquear(false); } }
  function echa(id, desde) {
    const s = S, mesa = EP.labo.mesa, c = cosa(id);
    s.probado = true;
    s.ocupado = true;
    EP.gestos.bloquear(true);
    dejaRelevo();
    const antes = s.final;
    mesa.con.push(id);
    const n = mesa.con.length - 1;
    const r = L.regla(mesa.con), igual = r.final === antes;
    s.final = r.final;
    const turno = ++s.turno;
    s.matraz.echar(id, {
      desde,
      alCaer: () => {
        if (S !== s) return;
        sonar(c.sonido, c.tono);
        palabra(c.voz);
        llena(n, id, true);
        verVaciar(true);
      }
    }).then(() => {
      libera(s);
      if (S !== s || turno !== s.turno) return;
      dice(textoEchado(mesa.con, igual));
      if (r.final === 'pum') tiembla();
      s.matraz.sintoma(r.final, igual).then(() => { if (S === s && turno === s.turno && mesa.con.length >= 3) campanilla(true); });
    });
  }

  function vacia() {
    const s = S;
    if (s.ocupado || !EP.labo.mesa.con.length) return;
    s.ocupado = true;
    s.probado = true;
    EP.gestos.bloquear(true);
    dejaRelevo();
    s.turno++;
    EP.labo.mesa.con = [];
    s.final = null;
    vaciaHuecos();
    verVaciar(false);
    bandejaVuelve();
    dice(EP.texto(T().vaciado));
    s.matraz.vaciar().then(() => {
      libera(s);
      if (S !== s) return;
      s.relevo = EP.anim.grupo();
      s.relevo.espera(L.leer(T().vaciado) - 700).then(() => { if (S === s && !EP.labo.mesa.con.length) dice(EP.texto(T().vacio)); });
    });
  }

  // ---------------------------------------------------------------- los regalos
  function regalos() {
    const s = S, ids = L.pendientes();
    if (!ids.length || !s.capa.isConnected) return;
    L.presenta(ids);
    ids.forEach((id) => nuevos.add(id));
    const m = s.m, W = m.W, H = m.H, g = s.g;
    const velo = el('div', { class: 'p-velo' });
    s.capa.append(velo);
    g.pose(velo, { op: 0 });
    g.a(velo, { op: 1 }, { ms: 300, curva: 'entrada' });
    const ancho = Math.min(W - 24, 400);
    const uno = ids.length === 1;
    const boton = C().boton(T().mezclar, { ancho: ancho - 44, alto: m.baja ? 52 : 58, al: () => cierra() });
    let dentro, regalo = null, foto = null;
    if (uno) {
      const id = ids[0], c = cosa(id);
      foto = el('div', { class: 'lab-regalo-foto' });
      regalo = el('div', { class: 'lab-regalo-cosa', style: { left: 42, top: 0 } }, dibujoDe(c, 96));
      dentro = [el('p', { class: 'lab-regalo-de', html: EP.texto(T().regalo, { de: L.deQuien(L.cliente(id)) }) }), foto,
        el('p', { class: 'lab-regalo-nombre', text: L.mayus(c.nombre) }), el('p', { class: 'lab-regalo-frase', text: D().regalos[id][1] }), boton];
    } else {
      const titulo = el('p', { class: 'lab-regalo-nombre', html: EP.texto(T().regalos, { n: ids.length }) });
      const bloque = el('div', { class: 'lab-regalo-varios' }, ids.slice(0, 10).map((id) => el('span', null, dibujoDe(cosa(id), 46))));
      dentro = [titulo, bloque, el('p', { class: 'lab-regalo-frase', text: T().regalos_donde }), boton];
    }
    const carta = C().panel(s.capa, { ancho, x: (W - ancho) / 2, arriba: 0, semilla: 33, clase: 'p-carta lab-carta' }, ...dentro);
    carta.style.top = Math.max(m.a + 6, (H - carta.alto) / 2) + 'px';
    C().sube(carta, { dy: 60, g, ms: 420 });
    s.carta = { boton, carta, velo };

    if (uno) {
      const caja = el('div', { class: 'lab-regalo-caja', style: { left: 30, top: 72 } }, EP.ui.dibujo('caja', { tam: 120 }));
      foto.append(caja);
      (async () => {
        g.pose(caja, { y: -120, op: 0 });
        await g.a(caja, { y: 0, op: 1 }, { ms: 260, curva: 'salida' });
        sonar('golpe', 1.2);
        await g.fotogramas(caja, [{ escX: 1.14, escY: 0.84, y: 9, en: 0.25 }, { escX: 0.95, escY: 1.06, y: -14, en: 0.6 }, { escX: 1, escY: 1, y: 0, en: 1 }], { ms: 320 });
        for (let i = 0; i < 2; i++) {
          sonar('toque', 0.8 + i * 0.2);
          await g.fotogramas(caja, [{ giro: -8, en: 0.25 }, { giro: 8, en: 0.6 }, { giro: 0, en: 1 }], { ms: 200 });
          await g.espera(80);
        }
        caja.replaceChildren(EP.ui.dibujo('caja_abierta', { tam: 120 }));
        sonar('corcho');
        const corcho = el('div', { class: 'lab-regalo-caja', style: { left: 118, top: 84 } }, EP.ui.dibujo('corcho', { tam: 34 }));
        foto.append(corcho, regalo);
        g.volar(corcho, { x: 30, y: -70, giro: 220 }, { ms: 520, alto: 40, curva: 'linear' });
        g.a(corcho.firstChild, { op: 0 }, { ms: 200, espera: 340 });
        g.pose(regalo, { y: 90, esc: 0.3 });
        g.a(regalo, { y: 0, esc: 1 }, { ms: 520, curva: 'gelatina' });
        EP.ui.estrellas(foto, { color: 'amarillo', n: 8 });
        g.fotogramas(caja, [{ escX: 1.1, escY: 0.9, en: 0.3 }, { escX: 1, escY: 1, en: 1 }], { ms: 300 });
      })();
    } else {
      const piezas = Array.from(carta.querySelectorAll('.lab-regalo-varios span'));
      piezas.forEach((p) => g.pose(p, { op: 0, esc: 0.3 }));
      g.cascada(piezas, (p, i) => { sonar('pop', 0.9 + i * 0.08, 0.6); return g.a(p, { op: 1, esc: 1 }, { ms: 420, curva: 'gelatina' }); }, { paso: 90 });
    }

    function cierra() {
      if (!s.carta) return;
      s.carta = null;
      const primero = ids[0];
      carta.style.pointerEvents = 'none';
      velo.style.pointerEvents = 'none';
      // el regalo sale de la tarjeta y vuela a su sitio
      let vuela = null, de = null;
      if (uno) {
        const r = (regalo.isConnected ? regalo : foto).getBoundingClientRect(), c = s.capa.getBoundingClientRect();
        de = [r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top];
        regalo.remove();
        vuela = el('div', { class: 'lab-vuela-regalo', style: { left: de[0] - 48, top: de[1] - 48 } }, dibujoDe(cosa(primero), 96));
        s.capa.append(vuela);
      }
      const donde = D().estantes.findIndex((e) => e.cosas.includes(primero));
      estante = donde;
      // el estante se monta un instante despues: con el toque (y el primer sonido) pasaba de 50 ms en un telefono lento
      g.espera(40).then(() => { if (S === s) monta(1); });
      g.a(carta, { y: 40, op: 0 }, { ms: 220, curva: 'salida' }).then(() => carta.remove());
      g.a(velo, { op: 0 }, { ms: 260, curva: 'salida' }).then(() => velo.remove());
      if (!vuela) return;
      const i = D().estantes[donde].cosas.indexOf(primero), m2 = s.m;
      const x = 6 + (i % 4) * (m2.ancho + 4) + m2.ancho / 2, y = m2.yT + m2.cabeza + Math.floor(i / 4) * (m2.ficha + 4) + 8 + m2.dib / 2;
      g.volar(vuela, { x: x - de[0], y: y - de[1], esc: m2.dib / 96 }, { ms: 520, alto: 60, curva: 'vaiven' }).then(() => {
        vuela.remove();
        EP.ui.estrellas([x, y], { color: 'amarillo' });
        sonar('brillo');
      });
    }
  }

  // ---------------------------------------------------------------- la primera visita: la mano ensena una vez
  function ensena(s) {
    s.g.espera(5000).then(() => {
      if (S !== s || s.probado || s.carta || EP.labo.mesa.con.length || Object.keys(L.hallados()).length) return;
      const libre = s.fichas.querySelector('.lab-casilla:not(.lab-cerrada) .lab-cosa svg');
      if (!libre) return;
      const r = s.matraz.el.getBoundingClientRect(), j = document.getElementById('juego').getBoundingClientRect();
      const mano = s.mano = EP.ui.mano();
      mano.hacer({ tipo: 'arrastrar', de: libre, a: [r.left + r.width / 2 - j.left, r.top + r.height * 0.12 - j.top] });
    });
  }

  // ---------------------------------------------------------------- la pantalla
  EP.pantalla('labo', {
    remontable: true,
    entrar(capa) {
      const m = sitios(), W = m.W, g = EP.anim.grupo();
      if (!banco && EP.banco && EP.banco.pide() && EP.params.get('con')) {
        EP.labo.mesa.con = EP.params.get('con').split(',').filter((id) => D().ingredientes[id]).slice(0, 3);
      }
      banco = true;
      const con = EP.labo.mesa.con;
      capa.classList.add('lab-pantalla');
      C().tapada(capa);
      const s = S = { capa, g, m, huecos: [], turno: 0, ocupado: false, volando: false, carta: null, lista: null, final: con.length ? L.regla(con).final : null, hayVaciar: true, probado: false, jugada: 0 };
      capa.append(el('div', { class: 'p-papel' }));

      // la barra
      const puerta = icono('puerta', T().salir, 8, m.a + 4, () => { nuevos.clear(); C().ir(EP.destino(), { llegada: true }, 'fundido'); });
      const libro = icono('cuaderno', T().cuaderno, W - 112, m.a + 4, () => C().ir('cuaderno', {}, 'hoja'));
      libro.append(el('span', { class: 'lab-cuenta', text: String(Object.keys(L.hallados()).length) }));
      capa.append(puerta, el('h1', { class: 'lab-titulo', text: T().titulo, style: { top: m.a + 10, fontSize: m.corta ? 27 : 30 } }), libro);
      C().campana(capa);

      // el parche que habla
      const ancho = Math.min(W - 16, 460);
      s.dice = el('div', { class: 'lab-dice', style: { left: (W - ancho) / 2, top: m.parcheY, width: ancho, height: m.parcheH, fontSize: W >= 390 ? 19 : 18 } },
        EP.ui.parche({ ancho, alto: m.parcheH, semilla: 5, costura: m.baja ? null : 'cruz' }));
      capa.append(s.dice);

      // el matraz, de pie sobre el borde de la bandeja
      const matraz = s.matraz = L.matraz({ tam: m.tam, con });
      const mx = (W - m.tam) / 2, my = m.yT - m.tam * 1.25 + 4;
      C().situa(matraz.el, mx, my);
      capa.append(matraz.el);
      // donde se suelta: 30 px por encima del borde, todo el ancho, hasta el pie
      const borde = my + m.tam * 0.035;
      const centro = borde - 30, altoBoca = 2 * (m.yT - centro);
      s.boca = el('div', { class: 'lab-boca', style: { left: 0, top: centro - altoBoca / 2, width: W, height: altoBoca } });
      capa.append(s.boca);
      EP.gestos.tocar(matraz.el, () => {
        if (s.carta) return;
        dejaRelevo();
        dice(EP.texto(T().faltan[3 - EP.labo.mesa.con.length]));
        g.fotogramas(matraz.el, [{ escX: 1.05, escY: 0.95, en: 0.3 }, { escX: 0.98, escY: 1.02, en: 0.65 }, { escX: 1, escY: 1, en: 1 }], { ms: 340 });
      }, { apretar: false, sonido: 'burbuja' });
      matraz.el.style.transformOrigin = '50% 96%';

      // los circulos y vaciar
      // los circulos caben a la izquierda del pie del matraz (empieza en 36 de 200)
      const pie = mx + 0.18 * m.tam;
      const paso = Math.max(30, Math.min(36, Math.floor((pie - 10 - 33) / 2)));
      const x0 = Math.max(2, Math.min(10, Math.floor(pie - 33 - 2 * paso)));
      for (let i = 0; i < 3; i++) {
        const h = el('div', { class: 'lab-hueco', style: { left: x0 + paso * i, top: m.z1 - 40 } });
        s.huecos.push(h);
        capa.append(h);
      }
      s.vaciar = C().boton(T().vaciar, { tipo: 'suave', ancho: 92, alto: 44, semilla: 23, al: () => vacia() });
      s.vaciar.classList.add('lab-vaciar');
      C().situa(s.vaciar, W - 100, m.z1 - 46);
      capa.append(s.vaciar);
      con.forEach((id, i) => llena(i, id, false));
      verVaciar(con.length > 0, false);

      // la bandeja
      capa.append(bandeja(s));
      monta(0);

      // lo que ya habia: su texto, su forma quieta y, con tres, la campanilla
      if (con.length) {
        s.texto = null;
        dice(textoEchado(con, false));
        matraz.muestra(s.final);
        if (con.length >= 3) campanilla(false);
      } else dice(EP.texto(T().vacio));

      // entrada
      g.pose(s.dentro, con.length >= 3 ? { y: m.hT, op: 0 } : { y: 40, op: 0 });
      if (con.length < 3) g.a(s.dentro, { y: 0, op: 1 }, { ms: 420, espera: 120, curva: 'suave' });
      g.pose(matraz.el, { y: -18, op: 0 });
      g.a(matraz.el, { y: 0, op: 1 }, { ms: 520, espera: 60, curva: 'gelatina' });

      capa.addEventListener('pointerdown', () => { s.probado = true; if (s.mano) { s.mano.parar(); s.mano = null; } }, true);
      if (L.pendientes().length) g.espera(500).then(() => { if (S === s) regalos(); });
      else if (!con.length && !Object.keys(L.hallados()).length) ensena(s);
    },
    salir() {
      const s = S;
      libera(s);
      dejaRelevo();
      s.g.cancelar();
      if (s.mano) s.mano.parar();
      s.matraz.vivo(false);
      const piezas = [s.dentro];
      if (s.lista) piezas.push(s.lista.timbre);
      return Promise.all(piezas.map((x) => EP.anim.a(x, { y: s.m.hT, op: 0 }, { ms: 240, curva: 'entrada' })));
    },
    jugadas() {
      const s = S;
      if (!s) return [];
      if (s.carta) return s.carta.boton.isConnected ? [{ tipo: 'tocar', en: s.carta.boton }] : [];
      if (s.lista) return [{ tipo: 'tocar', en: s.lista.timbre }];
      const libres = Array.from(s.fichas.querySelectorAll('.lab-casilla:not(.lab-cerrada) .lab-cosa'));
      return libres.length ? [{ tipo: 'tocar', en: libres[(s.jugada++ * 3 + 1) % libres.length] }] : [];
    }
  });

  // ---------------------------------------------------------------- las puertas desde la historia
  // el letrero del taller, con un matraz pequeno
  function entrada(capa, { arriba, g = EP.anim } = {}) {
    const b = el('button', { type: 'button', class: 'lab-letrero', style: { left: 8, top: arriba } });
    const mini = L.matraz({ tam: 26, con: ['hielo', 'guindilla'], vivo: false }).el;
    mini.querySelectorAll('.lab-m-flota').forEach((x) => x.remove());
    b.append(EP.ui.parche({ ancho: 136, alto: 48, semilla: 29, costura: 'discontinua', borde: 3 }),
      el('span', { class: 'lab-letrero-matraz' }, mini), el('span', { class: 'lab-letrero-texto', text: T().titulo }));
    if (L.pendientes().length) b.append(oro(24, 'lab-letrero-oro'));
    EP.gestos.tocar(b, () => { sonar('campanita'); C().ir('labo', {}, 'fundido'); });
    capa.append(b);
    C().sube(b, { dy: -20, g, espera: 500, curva: 'gelatina' });
    return b;
  }
  // no es un boton: avisa en "pocion lista", la primera vez, de que hay algo nuevo
  function avisoRegalo(capa, receta, g = EP.anim) {
    const id = L.regaloDe(receta.id);
    if (!id) return null;
    const m = EP.medidas();
    const caja = el('div', { class: 'lab-aviso', style: { left: 6, top: m.arriba + (m.corta ? 78 : 104) } },
      dibujoDe(cosa(id), 50), el('p', { text: T().aviso }));
    capa.append(caja);
    g.pose(caja, { op: 0, esc: 0.5 });
    g.a(caja, { op: 1, esc: 1 }, { ms: 480, espera: 420, curva: 'gelatina' });
    return caja;
  }

  L.entrada = entrada;
  L.avisoRegalo = avisoRegalo;
})();
