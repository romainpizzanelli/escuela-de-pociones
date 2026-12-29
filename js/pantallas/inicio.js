// La llegada (portada, mancha de tinta, titulo, lema) y el nombre de la aprendiz.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;

  // adonde va quien vuelve
  function destino() {
    const e = EP.almacen.estado;
    if (C().todas() && !e.fin) return 'fiesta';
    return e.dormido ? 'noche' : 'encargo';
  }

  let caja = null, boton = null;

  // el parche de abajo; si ya habia otro, se va antes de que suba el nuevo
  function pon(capa, g, hijos) {
    const m = EP.medidas(), ancho = Math.min(m.ancho - 24, 420), vieja = caja && caja.isConnected ? caja : null;
    if (vieja) { vieja.style.pointerEvents = 'none'; EP.anim.a(vieja, { y: vieja.alto + 40 }, { ms: 240, curva: 'salida' }).then(() => vieja.remove()); }
    caja = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, abajo: m.abajo + 8, clase: 'p-dialogo', semilla: 9 }, ...hijos);
    C().sube(caja, { dy: caja.alto + 20, ms: vieja ? 480 : 620, espera: vieja ? 160 : 0, g });
  }
  const bot = (texto, tipo, semilla, al) => C().boton(texto, { tipo, semilla, ancho: Math.min(EP.medidas().ancho - 24, 420) - 44, al: () => { EP.sonido.desbloquear(); al(); } });

  function portada() {
    boton = bot(T().empezar, 'principal', 7, () => { C().sonar('campanita'); C().ir('nombre', {}, 'fundido'); });
    return [el('p', { class: 'p-lema', html: EP.texto(T().lema) }), boton];
  }
  // quien vuelve elige: seguir con su partida o empezar otra
  function menu(capa, g) {
    const V = T().vuelta, n = C().hechas(), total = EP.datos.recetas.length;
    boton = bot(V.continuar, 'principal', 7, () => { C().sonar('campanita'); C().ir(destino(), { llegada: true }, 'fundido'); });
    const nueva = () => pon(capa, g, aviso(capa, g));
    const labo = () => { C().sonar('campanita'); C().ir('labo', {}, 'fundido'); };
    const m = EP.medidas();
    let abajo = [bot(EP.datos.labo.textos.titulo, 'lila', 11, labo), bot(V.nueva, 'suave', 19, nueva)];
    // en un movil bajo los dos comparten fila
    if (m.alto - m.arriba - m.abajo < 600) {
      const ancho = Math.min(m.ancho - 24, 420) - 44 - 8;
      const mitad = (texto, tipo, semilla, parte, al) => C().boton(texto, { tipo, semilla, ancho: Math.floor(ancho * parte), al: () => { EP.sonido.desbloquear(); al(); } });
      abajo = [el('div', { class: 'p-fila p-juntos' }, mitad(EP.datos.labo.textos.titulo, 'lila', 11, 0.47, labo), mitad(V.nueva, 'suave', 19, 0.53, nueva))];
    }
    return [
      el('p', { class: 'p-lema', text: V.hola.replace('{nombre}', EP.almacen.estado.nombre) }),
      el('p', { class: 'p-cuenta', text: (n === 1 ? V.una : V.pociones).replace('{n}', n).replace('{total}', total) }),
      boton,
      ...abajo
    ];
  }
  // borrar pide un segundo toque, y el boton grande es el que no borra
  function aviso(capa, g) {
    const V = T().vuelta, M = T().mayores;
    boton = bot(M.cero_no, 'principal', 7, () => pon(capa, g, menu(capa, g)));
    return [
      el('h2', { class: 'p-pregunta', text: V.pregunta }),
      el('p', { class: 'p-lema', text: M.cero_aviso }),
      boton,
      bot(M.cero_si, 'suave', 11, () => { C().deCero(); EP.escena.noche(0, { ms: 500 }); EP.escena.vela(1, { ms: 500 }); C().ir('nombre', {}, 'fundido'); })
    ];
  }

  EP.pantalla('inicio', {
    entrar(capa) {
      const e = EP.almacen.estado, nueva = !e.nombre;
      const rec = C().actual().rec;
      capa.classList.add('p-inicio');
      boton = null; caja = null;
      C().escena(rec, { ms: 0 });
      if (e.dormido && !nueva) { capa.classList.add('p-oscura'); EP.escena.noche(1, { ms: 0 }); EP.escena.vela(0, { ms: 0 }); }
      const g = EP.anim.grupo();
      EP.sonido.espera = true;
      g.espera(60).then(async () => {
        await EP.rituales.abrir({ corto: !nueva });
        EP.sonido.espera = false;
        if (!capa.isConnected) return;
        C().titulo(capa, {});
        await g.espera(nueva ? 700 : 420);
        if (!capa.isConnected) return;
        pon(capa, g, nueva ? portada() : menu(capa, g));
      });
    },
    salir() { return caja && caja.isConnected ? EP.anim.a(caja, { y: caja.alto + 40 }, { ms: 260, curva: 'salida' }) : Promise.resolve(); },
    jugadas: () => (boton && boton.isConnected ? [{ tipo: 'tocar', en: boton }] : [])
  });

  // ---------------------------------------------------------------- el nombre
  const limpia = (t) => {
    // cualquier letra de cualquier idioma (una letra que la fuente no tenga sale con la del telefono)
    const s = t.normalize('NFC').replace(/[^\p{L} '’-]/gu, '').replace(/^[ '’-]+/, '').replace(/ {2,}/g, ' ').slice(0, 12);
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  let n = null;

  function elige(nombre) {
    const v = limpia(nombre).trim();
    if (!v || !n || n.elegido) return;
    n.elegido = true;
    if (document.activeElement) document.activeElement.blur();
    EP.almacen.guardar((s) => { s.nombre = v; });
    C().sonar('bien');
    EP.ui.estrellas([EP.medidas().ancho / 2, n.caja.offsetTop + 60], { n: 9, color: 'violeta' });
    EP.anim.espera(380).then(() => C().ir(destino(), {}, 'fundido'));
  }

  EP.pantalla('nombre', {
    remontable: true,
    entrar(capa) {
      const m = EP.medidas(), T_ = T().nombre;
      capa.classList.add('p-nombre');
      C().escena(C().actual().rec, { ms: 0 });
      C().titulo(capa, { quieto: true });
      n = { elegido: false, botones: [] };
      const ancho = Math.min(m.ancho - 24, 420), dentro = ancho - 44;
      const cuerpo = el('div', { class: 'p-nombre-opciones' });
      const fila = el('div', { class: 'p-fila' });
      const w = Math.floor((dentro - 16) / 3);
      T_.sugeridos.forEach((s, i) => {
        const b = C().boton(s, { tipo: 'lila', ancho: w, alto: 60, semilla: 13 + i * 4, al: () => elige(s) });
        n.botones.push(b);
        fila.append(b);
      });
      const otro = C().boton(T_.otro, { tipo: 'suave', ancho: dentro, alto: 54, semilla: 31, al: () => escribir() });
      cuerpo.append(fila, otro);
      // arriba de la pantalla: el teclado no tapa el campo
      n.caja = C().panel(capa, { ancho, x: (m.ancho - ancho) / 2, arriba: m.arriba + (m.corta ? 92 : 112), semilla: 21, clase: 'p-dialogo' },
        el('h2', { class: 'p-pregunta', text: T_.pregunta }), cuerpo);
      C().sube(n.caja, { dy: 30, ms: 560 });
      EP.anim.cascada(n.botones.concat(otro), (b, i) => C().sube(b, { dy: 18, ms: 420, curva: 'gelatina', espera: 120 + i * 0 }), { paso: 70 });

      function escribir() {
        const campo = el('input', { type: 'text', class: 'p-campo', maxlength: 12, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done', aria: { label: T_.escribe }, placeholder: T_.escribe });
        const listo = C().boton(T_.listo, { ancho: dentro, alto: 56, al: () => elige(campo.value) });
        listo.activo(false);
        campo.addEventListener('input', () => { const v = limpia(campo.value); if (v !== campo.value) campo.value = v; listo.activo(!!v.trim()); });
        campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') elige(campo.value); });
        const alto = cuerpo.offsetHeight;
        cuerpo.style.minHeight = alto + 'px';
        cuerpo.replaceChildren(campo, listo);
        C().sube(campo, { dy: 14, ms: 380 });
        C().sube(listo, { dy: 14, ms: 380, espera: 80 });
        n.listo = listo;
        campo.focus();
      }
    },
    salir() { return EP.anim.a(n.caja, { y: -24, op: 0 }, { ms: 240, curva: 'salida' }); },
    jugadas: () => (n && !n.elegido ? [{ tipo: 'tocar', en: n.listo || n.botones[0] }] : [])
  });

  EP.destino = destino;
})();
