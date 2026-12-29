// Lo comun de las pantallas y el recorrido de una pocion: que toca ahora, guardar, rituales entre etapas, codigo de recuperacion.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const estado = () => EP.almacen.estado;
  const sonar = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };

  // ---------------------------------------------------------------- datos
  const receta = (id) => EP.datos.recetas.find((r) => r.id === id);
  const hoy = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const hechas = (e = estado()) => EP.datos.recetas.filter((r) => e.hechas[r.id]).length;
  const todas = () => hechas() >= EP.datos.recetas.length;
  // ---------------------------------------------------------------- trimestres: cada uno es una estacion de las recetas
  const TRIMESTRES = ['otono', 'invierno', 'primavera', 'verano'];
  const deTrimestre = (est) => EP.datos.recetas.filter((r) => r.estacion === est);
  const hechasDe = (est) => deTrimestre(est).filter((r) => estado().hechas[r.id]).length;
  const completo = (est) => hechasDe(est) >= deTrimestre(est).length;
  // una partida de antes de los trimestres sigue donde estaba
  function trimestre() {
    const e = estado();
    if (TRIMESTRES.includes(e.trimestre)) return e.trimestre;
    const r = (e.actual && receta(e.actual.receta)) || EP.datos.recetas.find((x) => !e.hechas[x.id]);
    return r ? r.estacion : TRIMESTRES[0];
  }
  // el del calendario escolar, para senalarlo; no obliga a nada
  function deHoy(mes = new Date().getMonth()) { return mes >= 8 ? 'otono' : mes <= 2 ? 'invierno' : mes <= 5 ? 'primavera' : 'verano'; }
  // cambiar de trimestre guarda aparte la pocion a medias de cada uno
  function elegir(est) {
    EP.almacen.guardar((s) => {
      const suya = s.actual && receta(s.actual.receta);
      if (!suya || suya.estacion !== est) {
        for (const x of [s.actual, s.espera]) {
          const r = x && receta(x.receta);
          if (r && x.etapa > 0 && !s.hechas[r.id]) s.aparte[r.estacion] = x;
        }
        const a = s.aparte[est], r = a && receta(a.receta);
        s.actual = r && r.estacion === est && !s.hechas[r.id] ? a : null;
        s.espera = null;
      }
      delete s.aparte[est];
      s.trimestre = est;
      s.repasa = completo(est);
      s.dormido = false;
    });
  }
  // hay que elegir al empezar y al completar un trimestre, salvo si se ha vuelto a el para repasar
  function porElegir() {
    const e = estado();
    if (e.actual || todas()) return false;
    return e.trimestre ? completo(e.trimestre) && !e.repasa : !hechas();
  }
  const taller = () => (porElegir() ? 'trimestres' : 'encargo');
  // la siguiente sin hacer del trimestre; si esta completo, la menos preparada y mas antigua
  function proxima() {
    const e = estado(), suyas = deTrimestre(trimestre());
    const nueva = suyas.find((r) => !e.hechas[r.id]);
    if (nueva) return nueva;
    return suyas.sort((a, b) => e.hechas[a.id].veces - e.hechas[b.id].veces || String(e.hechas[a.id].dia).localeCompare(String(e.hechas[b.id].dia)))[0];
  }
  const vecesDe = (id) => (estado().hechas[id] ? estado().hechas[id].veces : 0);
  // la pocion que esta encima de la mesa, este empezada o no
  function actual() {
    const a = estado().actual;
    const r = a && receta(a.receta);
    if (r) return { rec: r, variante: a.variante || 0, etapa: Math.max(0, Math.min(4, a.etapa || 0)) };
    const p = proxima();
    return { rec: p, variante: vecesDe(p.id), etapa: 0 };
  }
  const entrada = (rec, asig, variante) => {
    const e = EP.datos[asig][rec.id], v = e.variantes[variante % e.variantes.length];
    return { e, v, dibujo: v.dibujo || e.dibujo, nombre: v.nombre || e.nombre };
  };
  const lineas = (rec, variante) => rec.orden.map((a) => { const x = entrada(rec, a, variante); return { dibujo: x.dibujo, texto: x.v.linea, en: a === 'ingles' }; });
  function fondoDe(rec, asig, variante) {
    const x = entrada(rec, asig, variante), m = EP.mecanicas[x.e.mecanica], p = x.v.pasos[0];
    const paso = Object.assign({}, p, { pistas: p.pistas || x.v.pistas || x.e.pistas, dibujo: p.dibujo || x.dibujo, nombre: p.nombre || x.nombre });
    return m.fondo ? m.fondo(paso) : 'papel';
  }

  // "Preparar otra vez": la pocion a medias se guarda aparte y vuelve despues
  function repetir(id) {
    EP.almacen.guardar((s) => {
      if (s.actual && s.actual.receta === id) return;
      if (s.actual && s.actual.etapa > 0 && !s.hechas[s.actual.receta]) s.espera = s.actual;
      s.actual = { receta: id, variante: vecesDe(id), etapa: 0 };
    });
  }

  // ---------------------------------------------------------------- codigo de recuperacion (plan 7.12)
  const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const suma = (v) => (Math.imul(v + 0x2F1, 0x9E3779B1) ^ Math.imul(v ^ 0x155, 0x85EBCA6B)) >>> 12;
  // nueve letras: 20 pociones, trimestre, etapa y fin (25 bits) y su suma (20 bits). Las de seis, de antes, se siguen leyendo.
  function codigo() {
    const e = estado(), sig = proxima();
    const a = !e.hechas[sig.id] && [e.actual, e.espera].find((x) => x && x.receta === sig.id);
    let cabeza = 0;
    EP.datos.recetas.forEach((r, i) => { if (e.hechas[r.id]) cabeza |= 1 << i; });
    cabeza |= (TRIMESTRES.indexOf(trimestre()) << 20) | ((a ? Math.min(3, a.etapa) : 0) << 22) | ((e.fin ? 1 : 0) << 24);
    const v = cabeza * 1048576 + suma(cabeza);
    let s = '';
    for (let i = 8; i >= 0; i--) s += LETRAS[Math.floor(v / 32 ** i) % 32];
    return s.match(/.../g).join('-');
  }
  function leeCodigo(texto) {
    const s = String(texto).toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if ((s.length !== 6 && s.length !== 9) || [...s].some((c) => !LETRAS.includes(c))) return null;
    const v = [...s].reduce((t, c) => t * 32 + LETRAS.indexOf(c), 0), R = EP.datos.recetas;
    const cabeza = Math.floor(v / 1048576);
    if (v % 1048576 !== suma(cabeza)) return null;
    if (s.length === 9) {
      const ids = R.filter((r, i) => cabeza >> i & 1).map((r) => r.id);
      return { ids, n: ids.length, trimestre: TRIMESTRES[cabeza >> 20 & 3], etapa: cabeza >> 22 & 3, fin: !!(cabeza >> 24 & 1) };
    }
    const n = (cabeza >> 3) & 31;
    if (cabeza >> 8 !== 1 || n > R.length) return null;
    return { ids: R.slice(0, n).map((r) => r.id), n, trimestre: n && n < R.length ? R[n].estacion : '', etapa: (cabeza >> 1) & 3, fin: !!(cabeza & 1) };
  }
  function recupera(c) {
    EP.almacen.guardar((s) => {
      s.hechas = {};
      for (const id of c.ids) s.hechas[id] = { veces: 1, dia: hoy() };
      s.actual = null; s.espera = null; s.aparte = {}; s.trimestre = c.trimestre; s.repasa = false;
      const sig = proxima();
      if (c.etapa && !s.hechas[sig.id]) s.actual = { receta: sig.id, variante: 0, etapa: c.etapa };
      s.dormido = false; s.fin = c.fin; s.desde = Date.now();
    });
  }

  // borra la partida; el sonido se queda como estaba
  function deCero() {
    const sonido = estado().sonido !== false, musica = estado().musica !== false;
    EP.almacen.borrar();
    EP.almacen.guardar((s) => { s.sonido = sonido; s.musica = musica; s.desde = Date.now(); });
  }

  // ---------------------------------------------------------------- piezas de pantalla
  // un parche cosido que toma el alto de lo que lleva dentro
  function panel(padre, { ancho, x, arriba, abajo, relleno = 'papel', semilla = 5, costura = 'cruz', clase = '', alto } = {}, ...hijos) {
    const caja = el('div', { class: 'p-panel ' + clase, style: { left: x, width: ancho } });
    const cont = el('div', { class: 'p-panel-cont' }, ...hijos);
    caja.append(cont);
    padre.append(caja);
    const h = alto || Math.ceil(cont.offsetHeight);
    caja.style.height = h + 'px';
    if (abajo !== undefined) caja.style.bottom = abajo + 'px'; else caja.style.top = arriba + 'px';
    caja.prepend(EP.ui.parche({ ancho, alto: h, relleno, semilla, costura }));
    caja.alto = h;
    return caja;
  }
  const boton = (texto, { tipo = 'principal', ancho, alto, al, semilla = 7 } = {}) => {
    const m = EP.medidas();
    return EP.ui.boton(texto, { tipo, ancho: ancho || Math.min(m.ancho - 68, 322), alto: alto || (m.corta ? 56 : 64), semilla, al });
  };
  function situa(e, x, y) { Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px' }); return e; }
  // entra desde abajo con un pequeno rebote
  function sube(e, { espera = 0, dy = 36, ms = 500, curva = 'suave', g = EP.anim } = {}) {
    g.pose(e, { y: dy, op: 0 });
    return g.a(e, { y: 0, op: 1 }, { ms, espera, curva });
  }
  // letra a letra: suben 8 px, separadas 40 ms
  function letras(texto, clase, { paso = 40, espera = 0, g = EP.anim, quieto = false, etiqueta = 'h1' } = {}) {
    const h = el(etiqueta, { class: clase, aria: { label: texto } });
    let i = 0;
    texto.split(' ').forEach((palabra, k) => {
      if (k) h.append(' ');
      const w = el('span', { class: 'p-palabra', aria: { hidden: 'true' } });
      for (const c of palabra) {
        const s = el('span', { class: 'p-letra', text: c });
        w.append(s);
        if (!quieto) { g.pose(s, { y: 8, op: 0 }); g.a(s, { y: 0, op: 1 }, { ms: 380, espera: espera + i++ * paso, curva: 'gelatina' }); }
      }
      h.append(w);
    });
    return h;
  }
  // el titulo de la pantalla aprobada 1, arriba a la derecha del cuadro
  function titulo(capa, opciones) {
    const m = EP.medidas();
    const h = letras(T().titulo, 'p-titulo', opciones);
    // dos renglones, como en la aprobada: se corta antes de la ultima palabra
    const ultima = h.lastChild;
    h.insertBefore(el('br'), ultima);
    Object.assign(h.style, { left: Math.round(m.ancho * 0.405) + 'px', top: (m.arriba + (m.corta ? 8 : 14)) + 'px', fontSize: (m.corta ? 31 : 38) + 'px' });
    capa.append(h);
    return h;
  }
  // el busto de un cliente para el parche; el sapo es el del cuadro
  function retrato(dibujo, tam) {
    const caja = el('div', { class: 'p-retrato', style: { width: tam, height: tam } });
    if (dibujo === 'sapo') caja.append(el('span', { class: 'p-sapo' }, el('img', { src: 'img/sapo.webp', alt: '' }), el('img', { src: 'img/sapo-ojos.webp', alt: '', class: 'ep-parpado' })));
    else caja.append(EP.clientes.retrato(dibujo, { tam }));
    return caja;
  }
  // la campanilla de las pantallas sin viga
  function campana(capa) {
    const m = EP.medidas();
    const b = el('button', { type: 'button', class: 'ep-campana', aria: { label: T().pausa.titulo }, style: { left: m.ancho - 56, top: m.arriba + 4 } });
    b.innerHTML = '<svg width="48" height="52" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 0C25 5 23 8 24 14" stroke="#0A070C" stroke-width="2" fill="none"/><path d="M24 13C16 13 14 20 13 27C12 33 10 36 7 39H41C38 36 36 33 35 27C34 20 32 13 24 13Z" fill="#D9C9EC" stroke="#0A070C" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="43" r="4" fill="#0A070C"/><path d="M19 22C18 26 17 30 16 33" stroke="#FBFAFC" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
    EP.gestos.tocar(b, () => { EP.anim.fotogramas(b.firstChild, [{ giro: 14, en: 0.2 }, { giro: -10, en: 0.45 }, { giro: 5, en: 0.7 }, { giro: 0, en: 1 }], { ms: 800 }); EP.pausa.abrir(); }, { apretar: false, sonido: 'campanita' });
    capa.append(b);
    return b;
  }
  // una tabla de estante, como en la pantalla aprobada 6
  function tabla(ancho, semilla = 3) {
    const r = EP.trazo.rnd(semilla * 131);
    const l = (y, a, g) => `<path d="${EP.trazo.linea([[-8, y], [ancho / 2, y + 1], [ancho + 8, y - 1]], semilla, 1.6)}" stroke="#0A070C" stroke-width="${g}" fill="none" stroke-linecap="round"${a || ''}/>`;
    let veta = '';
    for (let i = 0; i < 3; i++) veta += `<path d="M${(ancho * (0.06 + i * 0.34) + r() * 20).toFixed(0)} ${9 + (i % 2) * 3}q30 ${(r() * 4 - 2).toFixed(1)} ${(46 + r() * 30).toFixed(0)} 0" stroke="#0A070C" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    return el('svg', { class: 'p-tabla', width: ancho, height: 26, viewBox: `0 0 ${ancho} 26`, 'aria-hidden': 'true',
      html: `<path d="M-8 3H${ancho + 8}V17H-8Z" fill="#8F7C99"/><path d="M-8 17H${ancho + 8}V23H-8Z" fill="#0A070C"/>${l(3, '', 3.2)}${l(17, '', 2.6)}${veta}` });
  }

  // ---------------------------------------------------------------- la escena detras de cada pantalla
  function escena(rec, { camara = 'taller', ms = 900, tinte = 0 } = {}) {
    if (!EP.escena) return;
    EP.escena.pausa(document.hidden);
    if (rec) EP.escena.estacion(rec.estacion);
    EP.escena.camara(camara, { ms });
    EP.escena.tinte(rec ? (rec.color === 'arcoiris' ? 'morado' : rec.color) : 'morado', tinte, { ms });
  }
  // lo que tapa el cuadro entero deja de gastar; `vale` evita parar una escena que ya se vuelve a ver
  function tapada(capa, ms = 700) {
    EP.anim.espera(ms, { vivo: true }).then(() => { if (capa.isConnected && EP.pantallaActual() && EP.pantallaActual().capa === capa && EP.escena) EP.escena.pausa(true); });
  }

  // ---------------------------------------------------------------- el recorrido
  let turno = 0;
  const ir = (id, datos, transicion) => { turno++; EP.musica.nivel(id === 'labo' || id === 'teatro' ? 0.5 : 1); return EP.ir(id, datos, { transicion }); };

  // la linea por hacer se levanta de la pagina y va hasta donde estara el enunciado
  function alzaLinea(fila) {
    if (!fila || EP.reducido) return Promise.resolve();
    const j = EP.capas.transicion.getBoundingClientRect(), r = fila.getBoundingClientRect(), m = EP.medidas();
    const copia = fila.cloneNode(true);
    Object.assign(copia.style, { position: 'absolute', left: (r.left - j.left) + 'px', top: (r.top - j.top) + 'px', width: r.width + 'px', margin: '0' });
    copia.classList.add('p-alzada');
    fila.style.visibility = 'hidden';
    EP.capas.transicion.append(copia);
    const dy = m.arriba + (m.corta ? 84 : 104) + 16 - (r.top - j.top);
    const dx = (m.ancho - r.width) / 2 - (r.left - j.left);
    // espera a que la pagina se haya ido: antes cruzaba el titulo y el dibujo de la receta
    return EP.anim.volar(copia, { x: dx, y: dy, esc: 1.04 }, { ms: 520, alto: 26, curva: 'suave', espera: 260 })
      .then(() => { EP.anim.a(copia, { op: 0, y: dy - 10 }, { ms: 320, espera: 140, curva: 'salida' }).then(() => copia.remove()); });
  }

  // una etapa, sus dos rituales y la vuelta a la receta; o el embotellado
  async function preparar(fila) {
    const mio = ++turno;
    const vivo = () => mio === turno;
    const { rec, variante, etapa: n } = actual();
    const color = rec.color;
    EP.gestos.bloquear(true);
    if (n < 4) {
      const asig = rec.orden[n], x = entrada(rec, asig, variante), fondo = fondoDe(rec, asig, variante);
      const pagina = fondo === 'pagina';
      if (!pagina) { const sube1 = alzaLinea(fila); await Promise.all([sube1, EP.ir('curso', { fondo, rec, k: n / 4 }, { transicion: 'fundido' })]); }
      EP.gestos.bloquear(false);
      if (!vivo()) return;
      EP.musica.nivel(0.5);
      const hecha = EP.etapa.abrir({ receta: rec, asignatura: asig, variante, indice: n });
      // la pagina de la etapa es la de la receta: se funde encima, sin quedarse en blanco, y la receta se cambia debajo
      if (pagina) { await EP.anim.espera(320); if (!vivo()) return; await EP.ir('curso', { fondo: 'papel' }, { transicion: 'ninguna' }); }
      await hecha;
      if (vivo()) EP.musica.nivel(1);
      if (!vivo()) return;
      EP.almacen.guardar((s) => { s.actual = { receta: rec.id, variante, etapa: n + 1 }; });
      await revela(rec, n / 4);
      if (!vivo()) return;
      await EP.rituales.echar({ dibujo: x.dibujo, nombre: x.nombre, color, k: (n + 1) / 4 });
      if (!vivo()) return;
      await remueve(rec, n);
      if (!vivo()) return;
      if (n < 3) await EP.ir('receta', { nueva: n }, { transicion: 'sobre' });
      else await embotella(rec, vivo);
    } else {
      // se dejo el movil con la ultima pocion a medio remover: se remueve otra vez y se embotella
      await EP.ir('curso', { fondo: 'escena', rec, k: 1 }, { transicion: 'fundido' });
      EP.gestos.bloquear(false);
      if (!vivo()) return;
      await remueve(rec, 3);
      if (vivo()) await embotella(rec, vivo);
    }
  }
  const remueve = (rec, n) => EP.rituales.remover({ vueltas: n === 3 ? 4 : 2, color: rec.color, k: (n + 1) / 4, texto: n === 3 ? 'remueve_fin' : 'remueve' });
  // el papel de la etapa se aparta y vuelve el taller
  async function revela(rec, k) {
    const p = EP.pantallaActual();
    escena(rec, { camara: 'cerca', ms: 0, tinte: k });
    const papel = p && p.capa.querySelector('.p-papel');
    if (papel) await EP.anim.a(papel, { op: 0 }, { ms: 450, curva: 'vaiven' });
  }
  async function embotella(rec, vivo) {
    EP.viga.ocultar();
    const antes = hechas();
    EP.almacen.guardar((s) => {
      s.trimestre = trimestre();
      const h = s.hechas[rec.id] || { veces: 0, dia: '' };
      s.hechas[rec.id] = { veces: h.veces + 1, dia: hoy() };
      s.actual = s.espera && s.espera.receta !== rec.id ? s.espera : null;
      s.espera = null;
      s.hoy = { dia: hoy(), n: s.hoy.dia === hoy() ? s.hoy.n + 1 : 1 };
    });
    const b = await EP.rituales.embotellar({ frasco: rec.frasco, color: rec.color });
    if (vivo()) await EP.ir('lista', { rec, frasco: b, completada: antes < EP.datos.recetas.length && todas() }, { transicion: 'ninguna' });
  }

  // "Volver al taller" desde donde sea
  function alTaller() {
    turno++;
    EP.etapa.cerrar();
    if (EP.rituales) EP.rituales.limpiar();
    EP.capas.transicion.replaceChildren();
    EP.capas.aviso.querySelectorAll('.ep-burp, .ep-como, .ep-aviso-pista').forEach((x) => x.remove());
    EP.gestos.liberar();
    return ir(taller(), {}, 'fundido');
  }

  // la pantalla vacia que hay debajo de una etapa y de sus rituales
  EP.pantalla('curso', {
    viga: true,
    entrar(capa, { fondo = 'papel', rec, k = 0 } = {}) {
      capa.classList.add('p-curso');
      if (fondo === 'escena') { escena(rec, { camara: 'cerca', ms: 500, tinte: k }); return; }
      capa.append(el('div', { class: 'p-papel' }));
      tapada(capa);
    }
  });

  // ---------------------------------------------------------------- cambios de talla
  let talla = null, espera = null;
  function alCambiarTalla() {
    if (espera) espera.cancelar();
    espera = EP.anim.grupo();
    espera.espera(300, { vivo: true }).then(() => {
      const m = EP.medidas(), p = EP.pantallaActual();
      if (m.ancho > m.alto && m.alto < 480) return;
      const antes = talla;
      talla = m;
      if (!antes || !p || !p.def.remontable) return;
      // el teclado del telefono cambia el alto: no se rehace mientras se escribe
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (Math.abs(m.ancho - antes.ancho) <= 40 && Math.abs(m.alto - antes.alto) <= 40) return;
      EP.ir(p.id, p.datos, { transicion: 'ninguna' });
    });
  }
  window.addEventListener('resize', alCambiarTalla);

  function empezar() {
    talla = EP.medidas();
    EP.viga.campana(() => EP.pausa.abrir());
    // un toque acelera lo que sea largo (plan 6.1), salvo en las pantallas de escribir o de leer con calma
    document.addEventListener('pointerdown', (ev) => { if (!ev.epSim && EP.gestos.bloqueado) EP.anim.prisa(); }, true);
    const gira = el('div', { class: 'p-gira' }, el('p', { text: T().gira }));
    document.getElementById('juego').append(gira);
  }

  EP.curso = {
    receta, hoy, hechas, todas, TRIMESTRES, deTrimestre, hechasDe, completo, trimestre, deHoy, elegir, porElegir, taller, proxima, actual, vecesDe, entrada, lineas, repetir, codigo, leeCodigo, recupera, deCero,
    panel, boton, situa, sube, letras, titulo, retrato, campana, tabla, escena, tapada, ir, preparar, alTaller, empezar, sonar
  };
})();
